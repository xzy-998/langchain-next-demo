/**
 * 互动节拍体检（interactionRhythm）：根据页面节点证据判定页面原型，统计「动手」互动密度、
 * 被动讲解连续段、原型多样性与可点节点数量，并输出体检报告与告警列表。
 * 纯函数，不读写项目、不依赖 DOM；旧项目未声明 role 时按证据自动推断，不写回项目。
 */
import { flattenNodes } from './animation';
import type { Action, Page, PageArchetype, SceneNode } from './types';

/** 页面原型集合（用于多样性校验与基线统计） */
export const ARCHETYPES: readonly PageArchetype[] = ['hook', 'predict', 'explore', 'manipulate', 'explain', 'branch', 'challenge', 'review'];

/** 原型中文标签 */
export const ARCHETYPE_LABELS: Record<PageArchetype, string> = {
  hook: '导入钩子',
  predict: '预测承诺',
  explore: '探索发现',
  manipulate: '动手调参',
  explain: '讲解说明',
  branch: '分支情景',
  challenge: '挑战练习',
  review: '复盘小结',
};

/** 体检告警类型 */
export type RhythmIssueKind = 'passive-run' | 'archetype-variety' | 'multi-primary' | 'no-review' | 'same-family-run' | 'clickable-soft-limit';

/** 单条体检告警 */
export interface RhythmIssue {
  kind: RhythmIssueKind;
  /** 定位页面 ID；整体性问题为空 */
  pageId?: string;
  message: string;
}

/** 单页节拍画像 */
export interface PageRhythm {
  pageId: string;
  index: number;
  name: string;
  archetype: PageArchetype;
  /** 原型是否来自 Page.role 显式声明 */
  explicit: boolean;
  /** 主交互节点数量（只计认知产出型互动，按压/翻页/提示音不计） */
  primaryCount: number;
  /** 主动作答类节点数量（四类判题节点，无论是否计分） */
  questionCount: number;
  /** 可点节点数量（按钮与带点击交互的节点，软上限 5） */
  clickableCount: number;
  /** 是否被动页（原型为讲解/钩子且无主交互） */
  passive: boolean;
  /** 距上一次动手的页数（自身为动手页则为 0） */
  gapPages: number;
  /** 距上一次动手的预计分钟数（自身为动手页则为 0） */
  gapMinutes: number;
  estMinutes: number;
  /** 已知题型的作答家族：quiz / practice / predict / explore / branch / media */
  family: string;
}

/** 项目级节拍报告 */
export interface RhythmReport {
  pages: PageRhythm[];
  issues: RhythmIssue[];
  archetypesUsed: PageArchetype[];
  /** 动手页数量（primaryCount > 0） */
  activePages: number;
  /** 非判题原型页数量（有主交互但原型不是 challenge 的页面） */
  nonChallengeArchetypePages: number;
  /** 最长连续被动页数 */
  maxPassiveRun: number;
  /** 预计总用时（分钟） */
  totalMinutes: number;
}

/** 页面默认预计用时估算规则：有主交互 2 分钟，纯讲解 1 分钟；显式 estMinutes 优先 */
function defaultMinutes(page: Page, primaryCount: number): number {
  return primaryCount > 0 ? 2 : 1;
}

/** 统计节点树中的主交互与非判题互动证据 */
interface PageEvidence {
  primaryCount: number;
  questionCount: number;
  clickableCount: number;
  hasPredict: boolean;
  hasBranch: boolean;
  hasScenarioDecision: boolean;
  hasExplore: boolean;
  hasManipulate: boolean;
  hasChallenge: boolean;
  hasReview: boolean;
  hasPredictReason: boolean;
}

/** 收集单个节点的交互证据 */
function inspectNode(node: SceneNode, isTopClickable: (node: SceneNode) => boolean): Partial<PageEvidence> & { clicks: number; primary: number } {
  const result: Partial<PageEvidence> & { clicks: number; primary: number } = { clicks: 0, primary: 0 };
  if (isTopClickable(node)) result.clicks = 1;
  switch (node.type) {
    case 'quizChoice': {
      const behavior = node.behavior;
      const poll = !!node.poll;
      const predict = behavior?.mode === 'predict' || behavior?.mode === 'opinion';
      const reason = !!node.reason;
      const scored = behavior ? behavior.scored !== false : true;
      result.primary = 1;
      result.questionCount = scored && !poll && !predict && !reason ? 1 : 0;
      if (poll || predict || reason) result.hasPredict = true;
      if (reason) result.hasPredictReason = true;
      // 投票 / 预测 / 自解释属于非判题原型，不归入 challenge
      if (scored && !poll && !predict && !reason) result.hasChallenge = true;
      break;
    }
    case 'fillBlank':
    case 'sortable':
    case 'matching': {
      const behavior = node.behavior;
      const scored = behavior ? behavior.scored !== false : true;
      result.primary = 1;
      if (scored) {
        result.questionCount = 1;
        result.hasChallenge = true;
      } else {
        result.hasManipulate = true;
      }
      break;
    }
    case 'hotspot':
      // 热点不论提示型还是找一找都属于探索证据，点击即可产出内容
      result.primary = 1;
      result.hasExplore = true;
      break;
    case 'flipCard':
    case 'tabs':
      result.primary = 1;
      result.hasExplore = true;
      break;
    case 'stepper':
      result.primary = 1;
      result.hasManipulate = true;
      break;
    case 'slider':
      result.primary = 1;
      result.hasManipulate = true;
      break;
    case 'gameShell':
      result.primary = 1;
      result.hasChallenge = true;
      break;
    case 'drawBoard':
      result.primary = 1;
      result.hasManipulate = true;
      break;
    default:
      break;
  }
  return result;
}

/** 收集条件分支（branch.then / else）内部 gotoPage page 模式的目标页面 ID，用于识别真正的分支结构 */
function collectBranchTargets(actions: Action[] | undefined, out: Set<string>): void {
  if (!actions) return;
  for (const action of actions) {
    if (action.type !== 'branch') continue;
    for (const branch of [...action.then, ...action.else]) {
      if (branch.type === 'gotoPage' && branch.mode === 'page' && branch.pageId) out.add(branch.pageId);
      if (branch.type === 'branch') collectBranchTargets([branch], out);
    }
  }
}

/** 动作列表（含 branch 子动作）是否包含玩法结果上报，用以识别手搓游戏页 */
function actionsReportOutcome(actions: Action[] | undefined): boolean {
  if (!actions) return false;
  for (const action of actions) {
    if (action.type === 'reportOutcome') return true;
    if (action.type === 'branch' && (actionsReportOutcome(action.then) || actionsReportOutcome(action.else))) return true;
  }
  return false;
}

/** 汇总一页的全部互动证据 */
function collectEvidence(page: Page, index: number): PageEvidence {
  const evidence: PageEvidence = {
    primaryCount: 0,
    questionCount: 0,
    clickableCount: 0,
    hasPredict: false,
    hasBranch: false,
    hasScenarioDecision: page.scenario?.role === 'decision',
    hasExplore: false,
    hasManipulate: false,
    hasChallenge: false,
    hasReview: page.role === 'review',
    hasPredictReason: false,
  };
  const isClickable = (node: SceneNode): boolean => node.type === 'button' || node.interactions.some((item) => item.enabled && (item.event === 'click' || item.event === 'doubleClick'));
  for (const node of flattenNodes(page.nodes ?? [])) {
    const info = inspectNode(node, isClickable);
    evidence.primaryCount += info.primary;
    evidence.questionCount += info.questionCount ?? 0;
    evidence.clickableCount += info.clicks;
    if (info.hasPredict) evidence.hasPredict = true;
    if (info.hasPredictReason) evidence.hasPredictReason = true;
    if (info.hasExplore) evidence.hasExplore = true;
    if (info.hasManipulate) evidence.hasManipulate = true;
    if (info.hasChallenge) evidence.hasChallenge = true;
  }
  // 分支结构证据：条件分支动作或选项跳页导向 2 个及以上不同页面；普通目录导航不算
  const targets = new Set<string>();
  for (const interaction of page.interactions ?? []) {
    if (interaction.enabled) collectBranchTargets(interaction.actions, targets);
  }
  for (const node of flattenNodes(page.nodes ?? [])) {
    for (const interaction of node.interactions) {
      if (interaction.enabled) collectBranchTargets(interaction.actions, targets);
    }
    if (node.type === 'quizChoice') {
      for (const option of node.options) if (option.nextPageId) targets.add(option.nextPageId);
    }
  }
  if (targets.size >= 2) evidence.hasBranch = true;
  // 手搓玩法页（打地鼠 / 翻牌 / 连点 / 投票等以 reportOutcome 收口）计为挑战型主交互
  const hasReport = (page.interactions ?? []).some((item) => item.enabled && actionsReportOutcome(item.actions))
    || flattenNodes(page.nodes ?? []).some((node) => node.interactions.some((item) => item.enabled && actionsReportOutcome(item.actions)));
  if (hasReport) {
    evidence.hasChallenge = true;
    if (evidence.primaryCount === 0) evidence.primaryCount = 1;
  }
  if (evidence.primaryCount === 0 && page.revealSequence?.enabled) evidence.hasExplore = false;
  // 首页或章节过场页视为钩子，不改变主交互统计
  if (index === 0 && evidence.primaryCount === 0) evidence.hasReview = false;
  return evidence;
}

/** 由证据与显式 role 判定页面原型：显式声明优先，否则按证据优先级推断 */
export function classifyPage(page: Page, index = 0): PageArchetype {
  if (page.role) return page.role;
  const evidence = collectEvidence(page, index);
  if (evidence.hasScenarioDecision || evidence.hasBranch) return 'branch';
  if (evidence.hasPredict) return 'predict';
  if (evidence.hasChallenge || evidence.questionCount > 0) return 'challenge';
  if (evidence.hasManipulate) return 'manipulate';
  if (evidence.hasExplore) return 'explore';
  if (evidence.primaryCount === 0 && /(小结|总结|复盘|回顾|回望|收获|盘点|反思|作业)/.test(page.name)) return 'review';
  if (page.revealSequence?.enabled) return 'explain';
  if (index === 0 || page.chapter?.enabled) return 'hook';
  // 其余无主交互页面若带翻页/目录/章节特征按讲解页处理
  return 'explain';
}

/** 原型家族：用于检测连续同家族页超过 2 页 */
function familyOf(page: Page, archetype: PageArchetype, evidence: PageEvidence): string {
  if (archetype === 'predict') return 'predict';
  if (archetype === 'branch') return 'branch';
  if (archetype === 'review') return 'review';
  if (archetype === 'challenge') return 'quiz';
  if (archetype === 'explore' || archetype === 'manipulate') return 'active';
  // hook / explain：含渐进揭示或计时器的讲解页视为媒体讲解，其余为静读
  if (page.revealSequence?.enabled || evidence.hasExplore) return 'media';
  return 'reading';
}

/** 被动页判定：无主交互且原型属于讲解/钩子/复盘 */
function isPassivePage(archetype: PageArchetype, evidence: PageEvidence): boolean {
  return evidence.primaryCount === 0 && (archetype === 'explain' || archetype === 'hook' || archetype === 'review');
}

/**
 * 生成项目互动节拍报告：逐页画像、节拍缺口（距上次互动页数/分钟）与全部体检告警。
 * 不修改项目，可直接供编辑器侧栏、校验与模板测试使用。
 */
export function rhythmReport(project: { pages: Page[] }): RhythmReport {
  const pages = project.pages ?? [];
  const rows: PageRhythm[] = [];
  let lastActiveIndex = -1;
  let passiveRun = 0;
  let maxPassiveRun = 0;
  let gapPages = 0;
  let gapMinutes = 0;
  let sameFamilyRun = 0;
  let lastFamily = '';
  const issues: RhythmIssue[] = [];

  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const evidence = collectEvidence(page, index);
    const archetype = classifyPage(page, index);
    const est = page.estMinutes && page.estMinutes > 0 ? page.estMinutes : defaultMinutes(page, evidence.primaryCount);
    const passive = isPassivePage(archetype, evidence);
    if (passive) {
      passiveRun += 1;
      gapPages += 1;
      gapMinutes += est;
    } else {
      passiveRun = 0;
      lastActiveIndex = index;
      gapPages = 0;
      gapMinutes = 0;
    }
    maxPassiveRun = Math.max(maxPassiveRun, passiveRun);
    const family = familyOf(page, archetype, evidence);
    if (family === lastFamily) sameFamilyRun += 1;
    else {
      sameFamilyRun = 1;
      lastFamily = family;
    }
    if (passiveRun === 3) {
      issues.push({ kind: 'passive-run', pageId: page.id, message: `连续 ${passiveRun} 页为被动讲解（第 ${index - 1}–${index + 1} 页），建议插入一次预测、探索或投票互动。` });
    }
    if (sameFamilyRun === 3 && family !== 'reading') {
      issues.push({ kind: 'same-family-run', pageId: page.id, message: `连续 ${sameFamilyRun} 页属于同一节拍家族（${family}），建议穿插不同原型。` });
    }
    if (evidence.primaryCount > 1) {
      issues.push({ kind: 'multi-primary', pageId: page.id, message: `本页有 ${evidence.primaryCount} 个主交互节点，建议聚焦 1 个核心交互，其余作为辅助。` });
    }
    if (evidence.clickableCount > 5) {
      issues.push({ kind: 'clickable-soft-limit', pageId: page.id, message: `本页可点节点 ${evidence.clickableCount} 个，超过软上限 5，可能分散注意力。` });
    }
    rows.push({
      pageId: page.id,
      index,
      name: page.name,
      archetype,
      explicit: !!page.role,
      primaryCount: evidence.primaryCount,
      questionCount: evidence.questionCount,
      clickableCount: evidence.clickableCount,
      passive,
      gapPages: passive ? gapPages : 0,
      gapMinutes: passive ? Math.round(gapMinutes * 10) / 10 : 0,
      estMinutes: est,
      family,
    });
  }

  const archetypesUsed = [...new Set(rows.map((row) => row.archetype))];
  if (pages.length > 0 && archetypesUsed.length < 5) {
    issues.push({ kind: 'archetype-variety', message: `全项目仅使用了 ${archetypesUsed.length} 种页面原型（${archetypesUsed.map((item) => ARCHETYPE_LABELS[item]).join('、')}），建议至少覆盖 5 种。` });
  }
  if (pages.length > 0 && !rows.some((row) => row.archetype === 'review')) {
    issues.push({ kind: 'no-review', message: '项目没有复盘/review 原型页，建议在章末或末尾加入复盘小结。' });
  }

  const activePages = rows.filter((row) => row.primaryCount > 0).length;
  const nonChallengeArchetypePages = rows.filter((row) => row.primaryCount > 0 && row.archetype !== 'challenge').length;
  const totalMinutes = Math.round(rows.reduce((sum, row) => sum + row.estMinutes, 0) * 10) / 10;
  void lastActiveIndex;
  return {
    pages: rows,
    issues,
    archetypesUsed,
    activePages,
    nonChallengeArchetypePages,
    maxPassiveRun,
    totalMinutes,
  };
}

/** 仅返回告警列表（供编辑器检查面板与校验使用，只告警不阻塞） */
export function detectRhythmIssues(project: { pages: Page[] }): RhythmIssue[] {
  return rhythmReport(project).issues;
}

/** 获取指定页的节拍画像（按页面 ID） */
export function pageRhythm(report: RhythmReport, pageId: string): PageRhythm | undefined {
  return report.pages.find((row) => row.pageId === pageId);
}

/** 距上次互动的中文摘要：动手页显示「本页即互动」，被动页显示「距上次互动 X 页 / 约 X 分钟」 */
export function rhythmDistanceLabel(row: PageRhythm | undefined): string {
  if (!row) return '';
  if (row.gapPages === 0) return '本页即互动';
  return `距上次互动 ${row.gapPages} 页 / 约 ${row.gapMinutes} 分钟`;
}
