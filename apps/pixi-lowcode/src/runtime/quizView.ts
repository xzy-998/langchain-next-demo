/**
 * 选择题节点视图：支持单选即时判题、多选与提交判题、解析反馈与重做。
 * 判题由 QuestionController 驱动：答错显示剩余次数与提示阶梯、用尽次数揭示答案并锁定、
 * 锁定后可「再做一次」不计分；判题结果写入项目变量供条件交互继续使用。
 */

import { Container, Graphics, Rectangle, Sprite, Text } from 'pixi.js';
import { mixHex } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { QuizChoiceNode } from '@/shared/types';
import { resolveQuizNode } from '@/shared/expressionBindings';
import { clearContainer } from './draw';
import { buildPlayCardSkinSvg, playCardSkinKey, type PlayCardSkinInput } from './playSkin';
import { createQuestionController } from './questionUi';
import { bindSkinSprite, createSkinSlot } from './skinSlot';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const FONT_FAMILY = '"Microsoft YaHei", "PingFang SC", sans-serif';

/** 投票聚合运行时状态：票数、我的选择、柱长动画与讨论倒计时 */
interface PollRuntimeState {
  counts: number[];
  voted: boolean;
  myVote: number;
  animElapsed: number;
  animFrom: number[];
  animTo: number[];
  animating: boolean;
  discussionLeftMs: number;
  discussionRunning: boolean;
}

/** 单个投票选项的柱状图节点引用（tick 中按进度重绘） */
interface PollBarRef {
  bar: Graphics;
  priorBar: Graphics;
  index: number;
  width: number;
  height: number;
  radius: number;
  hasPrior: boolean;
  priorFrac: number;
}

function drawCheckMark(g: Graphics, cx: number, cy: number, color: string): void {
  g.moveTo(cx - 6, cy);
  g.lineTo(cx - 1.5, cy + 4.5);
  g.lineTo(cx + 6.5, cy - 4.5);
  g.stroke({ color, width: 2.6, cap: 'round', join: 'round' });
}

function drawCrossMark(g: Graphics, cx: number, cy: number, color: string): void {
  g.moveTo(cx - 5, cy - 5);
  g.lineTo(cx + 5, cy + 5);
  g.moveTo(cx + 5, cy - 5);
  g.lineTo(cx - 5, cy + 5);
  g.stroke({ color, width: 2.6, cap: 'round' });
}

export function createQuizChoiceView(node: QuizChoiceNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const skinSlot = createSkinSlot(ctx);
  const { width: W, height: H, style } = node;
  // 变量绑定：运行时首帧即按当前变量解析题干与选项文本，变量变化后由 refresh 原地更新
  const readVars = (): Record<string, string> | null => {
    if (ctx.editorMode || typeof ctx.hooks?.getVariables !== 'function') return null;
    try {
      return ctx.hooks.getVariables() ?? null;
    } catch {
      return null;
    }
  };
  const initialVars = readVars();
  let boundNode = initialVars ? resolveQuizNode(node, initialVars) : node;
  const pad = 30;
  const innerW = W - pad * 2;
  const optionCount = Math.max(1, node.options.length);
  const effectiveMulti = node.multi;
  const effectiveSubmit = effectiveMulti || node.checkMode === 'submit';
  // 揭示答案时展示的正确选项字母（如 B、D）
  const answerLetters = node.options
    .map((option, index) => (option.correct ? LETTERS[index] ?? String(index + 1) : ''))
    .filter(Boolean)
    .join('、');

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'quizChoice',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '回答正确！',
    defaultWrongText: '回答错误，再试一次。',
    answerText: answerLetters,
    onChange: (output) => handleStateChange(output),
  });

  const explanationMessage = question.explanationMessage();
  const hasExplanation = explanationMessage.trim().length > 0;
  const hasHints = question.hintTotal > 0;
  const hasSecondary = hasExplanation || hasHints;
  const hasTimeLimit = question.behavior.timeLimitSec > 0 && !ctx.editorMode;
  // 思考窗（thinkSec > 0）：题目出现先显示环形倒计时并置灰选项，到点或点击「我准备好了」后解锁作答
  const hasThink = question.thinkMs() > 0 && !ctx.editorMode;
  const hasTimer = hasTimeLimit || hasThink;
  // 非判题模式：投票聚合 / 理由自解释（reason）/ 预测锁（predict）/ 观点（opinion），均不计分不判对错
  const quizMode = question.behavior.mode ?? 'knowledge';
  const pollConfig = node.poll ?? null;
  const isReasonMode = node.reason === true && !pollConfig;
  const isPredictMode = quizMode === 'predict' && !pollConfig && !isReasonMode;
  const isOpinionMode = quizMode === 'opinion' && !pollConfig && !isReasonMode;
  const isNonScoredMode = !!pollConfig || isReasonMode || isPredictMode || isOpinionMode;

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const card = new Graphics();
  card.roundRect(0, 0, W, H, style.radius);
  card.fill({ color: style.cardBg });
  card.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
  content.addChild(card);

  let topY = pad;
  if (boundNode.prefix) {
    const prefixText = new Text({
      text: boundNode.prefix,
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: 17,
        fontWeight: '600',
        fill: style.accent,
      },
      resolution: 2,
    });
    const pillW = prefixText.width + 24;
    const pillH = 30;
    const pill = new Graphics();
    pill.roundRect(pad, pad, pillW, pillH, 15);
    pill.fill({ color: style.accent, alpha: 0.1 });
    prefixText.position.set(pad + 12, pad + (pillH - prefixText.height) / 2 - 1);
    content.addChild(pill, prefixText);
    topY = pad + pillH + 12;
  }

  const questionText = new Text({
    text: boundNode.question || ' ',
    style: {
      fontFamily: FONT_FAMILY,
      fontSize: style.questionSize,
      fontWeight: '700',
      fill: style.questionColor,
      wordWrap: true,
      wordWrapWidth: innerW,
      breakWords: true,
      lineHeight: Math.round(style.questionSize * 1.45),
      whiteSpace: 'pre-line',
    },
    resolution: 2,
  });
  questionText.position.set(pad, topY);
  content.addChild(questionText);

  const optionsY = topY + questionText.height + 18;
  // 配置了解析或提示时预留两行反馈区（状态行 + 提示/解析行）；非判题模式文案可达两行
  const feedbackHeight = hasSecondary || isNonScoredMode ? 78 : 36;
  const buttonHeight = 46;
  const footerHeight = feedbackHeight + 12 + buttonHeight;
  const footerTop = H - pad - footerHeight;
  const optionGap = 10;
  const optionsAreaHeight = Math.max(40, footerTop - optionsY - 10);
  const rowHeight = Math.max(42, Math.min(74, (optionsAreaHeight - optionGap * (optionCount - 1)) / optionCount));

  const optionsLayer = new Container();
  const footerLayer = new Container();
  content.addChild(optionsLayer, footerLayer);

  const selected: boolean[] = node.options.map(() => false);

  // 限时倒计时（右上角显示剩余秒数，由 tick 刷新）
  let countdownText: Text | null = null;
  if (hasTimeLimit) {
    countdownText = new Text({
      text: '',
      style: { fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: '700', fill: style.accent },
      resolution: 2,
    });
    countdownText.anchor.set(1, 0);
    countdownText.position.set(W - pad, footerTop + 4);
    countdownText.visible = false;
    content.addChild(countdownText);
  }

  // 思考窗覆盖层：环形倒计时 + 文案 + 「我准备好了」提前解锁按钮（置于选项区中央上方）
  let thinkGfx: Graphics | null = null;
  let thinkText: Text | null = null;
  let thinkLabel: Text | null = null;
  let thinkSub: Text | null = null;
  let thinkBtn: Container | null = null;

  /** 刷新思考窗环形倒计时与显隐（非思考阶段全部隐藏） */
  function updateThink(): void {
    if (!thinkGfx || !thinkText || !thinkLabel || !thinkSub || !thinkBtn) return;
    const thinking = question.isThinking();
    thinkGfx.visible = thinking;
    thinkText.visible = thinking;
    thinkLabel.visible = thinking;
    thinkBtn.visible = thinking;
    if (!thinking) {
      thinkSub.visible = false;
      return;
    }
    const boxW = Math.min(innerW, 360);
    const bx = (W - boxW) / 2;
    const bh = 68;
    const cy = optionsY + optionsAreaHeight / 2;
    const by = cy - bh / 2;
    const r = 17;
    const cx = bx + 38;
    const total = Math.max(1, question.thinkMs());
    const remaining = question.thinkRemainingMs();
    const progress = Math.max(0, Math.min(1, remaining / total));
    thinkGfx.clear();
    thinkGfx.roundRect(bx, by, boxW, bh, 16).fill({ color: '#FFFFFF', alpha: 0.96 });
    thinkGfx.roundRect(bx, by, boxW, bh, 16).stroke({ color: style.accent, width: 1.5, alpha: 0.5 });
    thinkGfx.circle(cx, cy, r).stroke({ color: style.accent, alpha: 0.18, width: 4 });
    if (progress > 0.001) {
      thinkGfx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress).stroke({ color: style.accent, width: 4, cap: 'round' });
    }
    const secText = `${Math.ceil(remaining / 1000)}s`;
    if (thinkText.text !== secText) thinkText.text = secText;
    thinkText.position.set(cx, cy);
    thinkLabel.position.set(cx + 26, cy - 13);
    thinkSub.visible = boxW >= 330;
    thinkSub.position.set(cx + 26, cy + 5);
    thinkBtn.position.set(bx + boxW - 146, cy - 19);
  }

  if (hasThink) {
    thinkGfx = new Graphics();
    content.addChild(thinkGfx);
    thinkText = new Text({
      text: '',
      style: { fontFamily: FONT_FAMILY, fontSize: 14, fontWeight: '700', fill: style.accent },
      resolution: 2,
    });
    thinkText.anchor.set(0.5);
    content.addChild(thinkText);
    thinkLabel = new Text({
      text: '思考时间',
      style: { fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: '700', fill: style.textColor },
      resolution: 2,
    });
    content.addChild(thinkLabel);
    thinkSub = new Text({
      text: '先想一想，再作答',
      style: { fontFamily: FONT_FAMILY, fontSize: 13, fontWeight: '500', fill: style.textColor },
      resolution: 2,
    });
    thinkSub.alpha = 0.62;
    content.addChild(thinkSub);
    thinkBtn = new Container();
    thinkBtn.eventMode = 'static';
    thinkBtn.cursor = 'pointer';
    const thinkBtnW = 132;
    const thinkBtnH = 38;
    thinkBtn.hitArea = new Rectangle(0, 0, thinkBtnW, thinkBtnH);
    const thinkBtnBg = new Graphics();
    thinkBtnBg.roundRect(0, 0, thinkBtnW, thinkBtnH, thinkBtnH / 2).fill({ color: style.accent });
    const thinkBtnLabel = new Text({
      text: '我准备好了',
      style: { fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: '700', fill: '#FFFFFF' },
      resolution: 2,
    });
    thinkBtnLabel.anchor.set(0.5);
    thinkBtnLabel.position.set(thinkBtnW / 2, thinkBtnH / 2);
    thinkBtn.addChild(thinkBtnBg, thinkBtnLabel);
    thinkBtn.on('pointertap', (event) => {
      event.stopPropagation();
      if (!question.isThinking()) return;
      // 提前结束思考窗：解锁选项并刷新界面
      question.skipThink();
      updateThink();
      ctx.requestRender();
    });
    content.addChild(thinkBtn);
    updateThink();
  }

  /** 刷新限时倒计时文本与显隐 */
  const updateCountdown = (): void => {
    if (!countdownText) return;
    const timing = question.isTiming();
    countdownText.visible = timing;
    if (!timing) return;
    const seconds = Math.ceil(question.remainingMs() / 1000);
    const text = `剩余 ${seconds}s`;
    if (countdownText.text !== text) countdownText.text = text;
  };

  const optionBadgeGeometry = (rowH: number): { x: number; y: number; radius: number } => ({
    x: 34,
    y: rowH / 2,
    radius: Math.min(15, rowH / 2 - 8),
  });

  // 选项牌写实材质：统一的珐琅牌底图（按尺寸、圆角与样式色缓存），未就绪时退回纯色选项
  const optionSkinInput = (rowH: number): PlayCardSkinInput => ({
    material: 'enamel',
    width: innerW,
    height: rowH,
    radius: Math.min(style.radius, rowH / 2),
    base: style.optionBg,
    border: style.cardBorder,
    accent: style.accent,
    seed: 23,
  });
  const optionSkinGeometry = (rowH: number): { w: number; h: number } => ({
    w: Math.max(4, Math.round(innerW)),
    h: Math.max(4, Math.round(rowH)),
  });

  // ---------------- 非判题模式运行时：投票聚合 / 预测锁 / 观点 / 理由自解释 ----------------
  const voteRound = ctx.page.voteRound ?? null;
  const voteRoundNumber = voteRound ? (voteRound.round ?? 1) : 0;
  const voteVarPrefix = voteRound?.varPrefix ?? '';
  const pollBase = pollConfig
    ? voteVarPrefix
      ? `poll_${voteVarPrefix}_round${voteRoundNumber}`
      : `poll_${node.id}`
    : '';
  const pollPriorBase = voteVarPrefix ? `poll_${voteVarPrefix}_round1` : '';
  const sumCounts = (counts: number[]): number => counts.reduce((sum, value) => sum + value, 0);

  /** 读取当前全部项目变量（投票状态持久化与轮次对比使用） */
  const readPollVars = (): Record<string, string> => {
    try {
      return ctx.hooks?.getVariables?.() ?? {};
    } catch {
      return {};
    }
  };

  /** 投票初始票数：resetOnEnter=false 时沿用会话内已有票数；preset 灌入预置 counts；其余全零 */
  const pollInitialCounts = (): number[] => {
    const zeros = node.options.map(() => 0);
    if (!pollConfig) return zeros;
    if (pollConfig.resetOnEnter === false) {
      const vars = readPollVars();
      const stored = node.options.map((option) => {
        const raw = Number(vars[`${pollBase}_${option.id}`] ?? '');
        return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
      });
      if (stored.some((value) => value > 0)) return stored;
    }
    if (pollConfig.source === 'preset' && Array.isArray(pollConfig.counts)) {
      return node.options.map((_, index) => {
        const raw = pollConfig.counts?.[index];
        return typeof raw === 'number' && Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
      });
    }
    return zeros;
  };

  const pollState: PollRuntimeState | null = pollConfig
    ? {
        counts: pollInitialCounts(),
        voted: false,
        myVote: -1,
        animElapsed: 0,
        animFrom: node.options.map(() => 0),
        animTo: node.options.map(() => 0),
        animating: false,
        discussionLeftMs: (voteRound?.discussionSec ?? 0) * 1000,
        discussionRunning: false,
      }
    : null;
  let pollBars: PollBarRef[] = [];
  let pollCountdownText: Text | null = null;

  /** 当前投票是否揭示分布（revealMode=always 或已投票） */
  const pollRevealed = (): boolean => !!pollConfig && (pollConfig.revealMode === 'always' || !!pollState?.voted);
  /** 当前总票数 */
  const pollTotal = (): number => (pollState ? sumCounts(pollState.counts) : 0);

  /** 第一轮票数（第二轮页面读取同一 varPrefix 的第一轮变量做双系列对比） */
  const pollPriorCounts = (): number[] => {
    if (!voteVarPrefix || voteRoundNumber < 2) return [];
    const vars = readPollVars();
    return boundNode.options.map((option) => {
      const raw = Number(vars[`${pollPriorBase}_${option.id}`] ?? '');
      return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 0;
    });
  };

  /** 当前票数占比 */
  const pollCurrentFractions = (): number[] => {
    if (!pollState) return [];
    const total = sumCounts(pollState.counts);
    return pollState.counts.map((count) => (total > 0 ? count / total : 0));
  };

  /** 当前应显示的柱长占比（未揭示全 0；动画中按 600ms + 每项 60ms 错峰缓出） */
  const pollDisplayFractions = (): number[] => {
    if (!pollState) return [];
    if (!pollRevealed()) return pollState.counts.map(() => 0);
    if (!pollState.animating) return pollCurrentFractions();
    return pollState.counts.map((_, index) => {
      const local = Math.max(0, pollState.animElapsed - index * 60);
      const t = Math.max(0, Math.min(1, local / 600));
      const eased = 1 - Math.pow(1 - t, 3);
      const from = pollState.animFrom[index] ?? 0;
      const to = pollState.animTo[index] ?? 0;
      return from + (to - from) * eased;
    });
  };

  /** 写入投票相关变量：票数 / 总数 / 领先项 / 我的选择 / 轮次投票与 pollRate、voteChanged */
  const writePollVariables = (): void => {
    if (!pollConfig || !pollState) return;
    const setVar = (name: string, value: string): void => {
      ctx.hooks?.setVariable?.(name, value);
    };
    boundNode.options.forEach((option, index) => setVar(`${pollBase}_${option.id}`, String(pollState.counts[index] ?? 0)));
    const total = pollTotal();
    setVar(`${pollBase}_total`, String(total));
    let leadIndex = 0;
    for (let i = 1; i < pollState.counts.length; i += 1) {
      if ((pollState.counts[i] ?? 0) > (pollState.counts[leadIndex] ?? 0)) leadIndex = i;
    }
    const leadId = total > 0 ? boundNode.options[leadIndex]?.id ?? '' : '';
    setVar(`${pollBase}_lead`, leadId);
    const myId = pollState.myVote >= 0 ? boundNode.options[pollState.myVote]?.id ?? '' : '';
    setVar(`${pollBase}_my`, myId);
    if (voteVarPrefix) {
      const leadPct = total > 0 ? Math.round(((pollState.counts[leadIndex] ?? 0) / total) * 100) : 0;
      setVar('pollRate', String(leadPct));
      if (voteRoundNumber === 1) {
        setVar('vote_round1', myId);
      } else if (voteRoundNumber >= 2) {
        setVar(`vote_round${voteRoundNumber}`, myId);
        const round1 = readPollVars()['vote_round1'] ?? '';
        setVar('voteChanged', round1 && myId ? (round1 !== myId ? '1' : '0') : '');
      }
    }
  };

  /** 记录一票（live / preset 每次 +1 票；self 单选可改选）并触发分布生长动画与讨论倒计时 */
  const addPollVote = (index: number): void => {
    if (!pollConfig || !pollState || ctx.editorMode) return;
    if (index < 0 || index >= boundNode.options.length) return;
    const prevDisplay = pollDisplayFractions();
    const firstVote = !pollState.voted;
    if (pollConfig.source === 'self') {
      if (pollState.myVote !== index) {
        if (pollState.myVote >= 0) {
          pollState.counts[pollState.myVote] = Math.max(0, (pollState.counts[pollState.myVote] ?? 0) - 1);
        }
        pollState.myVote = index;
        pollState.counts[index] = (pollState.counts[index] ?? 0) + 1;
      }
      pollState.voted = true;
    } else {
      pollState.counts[index] = (pollState.counts[index] ?? 0) + 1;
      if (pollState.myVote < 0) pollState.myVote = index;
      pollState.voted = true;
    }
    pollState.animFrom = prevDisplay;
    pollState.animTo = pollCurrentFractions();
    pollState.animElapsed = 0;
    pollState.animating = true;
    // 第一轮投完开始小组讨论倒计时（跳过 / 进入下一轮由教师按钮控制，不自动翻页）
    if (firstVote && voteVarPrefix && voteRoundNumber === 1 && (voteRound?.discussionSec ?? 0) > 0) {
      pollState.discussionLeftMs = (voteRound?.discussionSec ?? 0) * 1000;
      pollState.discussionRunning = true;
    }
    writePollVariables();
    if (firstVote) {
      ctx.hooks?.reportOutcome?.({
        nodeId: node.id,
        pageId: ctx.page.id,
        nodeType: 'quizChoice',
        correct: true,
        attempt: 1,
        firstTry: true,
        hintsUsed: 0,
        revealed: false,
        scored: false,
        source: 'poll',
        label: pollConfig.source === 'preset' ? '模拟班级投票' : '课堂投票',
      });
    }
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  /** 重置投票：票数回到预置 / 全零，清空我的选择与分布揭示，重写变量 */
  const resetPoll = (): void => {
    if (!pollState) return;
    pollState.counts = pollInitialCounts();
    pollState.voted = false;
    pollState.myVote = -1;
    pollState.animFrom = node.options.map(() => 0);
    pollState.animTo = node.options.map(() => 0);
    pollState.animElapsed = 0;
    pollState.animating = false;
    pollState.discussionLeftMs = (voteRound?.discussionSec ?? 0) * 1000;
    pollState.discussionRunning = false;
    writePollVariables();
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  /** 重绘全部投票柱（未揭示时清空柱长；第二轮上半条显示第一轮、下半条显示第二轮） */
  const drawPollBars = (): void => {
    if (!pollState || !pollConfig) return;
    const fractions = pollDisplayFractions();
    const revealed = pollRevealed();
    for (const ref of pollBars) {
      ref.bar.clear();
      ref.priorBar.clear();
      if (!revealed) continue;
      const frac = Math.max(0, Math.min(1, fractions[ref.index] ?? 0));
      const width = ref.width * frac;
      if (ref.hasPrior) {
        const half = ref.height / 2;
        const priorWidth = ref.width * Math.max(0, Math.min(1, ref.priorFrac));
        if (priorWidth > 1) ref.priorBar.roundRect(0, 0, priorWidth, half, ref.radius).fill({ color: '#64748B', alpha: 0.32 });
        if (width > 1) ref.bar.roundRect(0, half, width, half, ref.radius).fill({ color: style.accent, alpha: 0.32 });
      } else if (width > 1) {
        ref.bar.roundRect(0, 0, width, ref.height, ref.radius).fill({ color: style.accent, alpha: 0.26 });
      }
    }
  };

  /** 投票选项区：票数条 + 百分比 + 我的一票描边；未揭示时只显示选项文本 */
  const buildPollOptions = (): void => {
    clearContainer(optionsLayer);
    pollBars = [];
    if (!pollConfig || !pollState) return;
    const total = pollTotal();
    const revealed = pollRevealed();
    const prior = pollPriorCounts();
    const priorTotal = sumCounts(prior);
    const interactive = !ctx.editorMode;
    boundNode.options.forEach((option, index) => {
      const row = new Container();
      row.position.set(pad, optionsY + index * (rowHeight + optionGap));
      row.eventMode = interactive ? 'static' : 'passive';
      row.cursor = interactive ? 'pointer' : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, rowHeight);
      const r = Math.min(style.radius, rowHeight / 2);
      const bg = new Graphics();
      bg.roundRect(0, 0, innerW, rowHeight, r).fill({ color: style.optionBg });
      bg.roundRect(0, 0, innerW, rowHeight, r).stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
      row.addChild(bg);
      const priorBar = new Graphics();
      const bar = new Graphics();
      row.addChild(priorBar, bar);
      if (pollState && pollState.voted && pollState.myVote === index) {
        const ring = new Graphics();
        ring.roundRect(1, 1, innerW - 2, rowHeight - 2, Math.max(0, r - 1)).stroke({ color: style.accent, width: 2, alignment: 0.5 });
        row.addChild(ring);
      }
      const label = new Text({
        text: option.text || ' ',
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: style.fontSize,
          fontWeight: pollState?.myVote === index && pollState.voted ? '600' : '500',
          fill: style.textColor,
          wordWrap: true,
          wordWrapWidth: Math.max(60, innerW - 170),
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.4),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      label.position.set(20, (rowHeight - label.height) / 2);
      row.addChild(label);
      if (revealed) {
        const count = pollState?.counts[index] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const countText = new Text({
          text: `${count} 票 · ${pct}%`,
          style: { fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: '700', fill: style.accent },
          resolution: 2,
        });
        countText.anchor.set(1, 0.5);
        countText.position.set(innerW - 16, rowHeight / 2);
        row.addChild(countText);
      }
      pollBars.push({
        bar,
        priorBar,
        index,
        width: innerW,
        height: rowHeight,
        radius: r,
        hasPrior: prior.length > 0,
        priorFrac: priorTotal > 0 ? (prior[index] ?? 0) / priorTotal : 0,
      });
      if (interactive) {
        row.on('pointertap', (event) => {
          event.stopPropagation();
          addPollVote(index);
        });
      }
      optionsLayer.addChild(row);
    });
    drawPollBars();
  };

  /** 投票底部：来源说明（模拟班级 / 课堂代录 / 自选）+ 分布摘要 + 讨论倒计时 + 跳过讨论 / 进入下一轮 / 重置投票 */
  const buildPollFooter = (): void => {
    clearContainer(footerLayer);
    footerLayer.position.set(0, footerTop);
    pollCountdownText = null;
    if (!pollConfig || !pollState) return;
    const interactive = !ctx.editorMode;
    const total = pollTotal();
    const revealed = pollRevealed();
    const isPreset = pollConfig.source === 'preset';
    const line1 = isPreset
      ? '模拟班级（预置票数，离线模拟）'
      : pollConfig.source === 'self'
        ? '自选投票：选择你的观点后查看分布'
        : '课堂投票：点击选项或按数字键代录一票';
    const status = new Text({
      text: line1,
      style: { fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: '700', fill: isPreset ? '#B45309' : style.accent },
      resolution: 2,
    });
    status.position.set(pad, 2);
    footerLayer.addChild(status);
    let line2Text = '';
    if (!revealed) line2Text = '先投票，再查看分布（匿名）';
    else if (total === 0) line2Text = '暂无票数，点击选项开始投票';
    else {
      let leadIndex = 0;
      for (let i = 1; i < pollState.counts.length; i += 1) {
        if ((pollState.counts[i] ?? 0) > (pollState.counts[leadIndex] ?? 0)) leadIndex = i;
      }
      const lead = boundNode.options[leadIndex]?.text ?? '';
      const leadPct = Math.round(((pollState.counts[leadIndex] ?? 0) / total) * 100);
      line2Text = `共 ${total} 票 · 领先：${lead}（${leadPct}%）`;
      if (voteVarPrefix && voteRoundNumber >= 2) {
        const round1 = readPollVars()['vote_round1'] ?? '';
        const myId = pollState.myVote >= 0 ? boundNode.options[pollState.myVote]?.id ?? '' : '';
        if (round1 && myId) line2Text += round1 === myId ? ' · 你两轮选择一致' : ' · 你的选择发生了变化';
      }
    }
    const line2 = new Text({
      text: line2Text,
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: 15,
        fontWeight: '500',
        fill: style.textColor,
        wordWrap: true,
        wordWrapWidth: innerW,
        breakWords: true,
        lineHeight: 21,
      },
      resolution: 2,
    });
    line2.alpha = 0.78;
    line2.position.set(pad, 32);
    footerLayer.addChild(line2);
    // 第一轮讨论倒计时（右上角，由 tick 原地更新文本）
    const discussing = !!voteVarPrefix && voteRoundNumber === 1 && !!voteRound && (voteRound.discussionSec ?? 0) > 0 && pollState.discussionRunning;
    if (discussing) {
      const sec = Math.ceil(pollState.discussionLeftMs / 1000);
      pollCountdownText = new Text({
        text: pollState.discussionLeftMs > 0 ? `小组讨论 ${sec}s` : '讨论结束',
        style: { fontFamily: FONT_FAMILY, fontSize: 16, fontWeight: '700', fill: style.accent },
        resolution: 2,
      });
      pollCountdownText.anchor.set(1, 0);
      pollCountdownText.position.set(pad + innerW, 2);
      footerLayer.addChild(pollCountdownText);
    }
    const btnY = feedbackHeight + 12;
    let cursorX = pad;
    const addPollButton = (label: string, primary: boolean, enabled: boolean, action: () => void): void => {
      const labelText = new Text({
        text: label,
        style: { fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: '700', fill: primary ? '#FFFFFF' : style.accent },
        resolution: 2,
      });
      const btnW = Math.max(primary ? 136 : 112, labelText.width + 52);
      const button = new Container();
      button.position.set(cursorX, btnY);
      cursorX += btnW + 12;
      button.eventMode = interactive && enabled ? 'static' : 'passive';
      button.cursor = interactive && enabled ? 'pointer' : 'default';
      button.hitArea = new Rectangle(0, 0, btnW, buttonHeight);
      const btnBg = new Graphics();
      btnBg.roundRect(0, 0, btnW, buttonHeight, Math.min(style.radius, buttonHeight / 2));
      if (primary) btnBg.fill({ color: style.accent, alpha: enabled ? 1 : 0.42 });
      else {
        btnBg.fill({ color: style.accent, alpha: enabled ? 0.12 : 0.06 });
        btnBg.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
      }
      button.addChild(btnBg);
      labelText.anchor.set(0.5);
      labelText.position.set(btnW / 2, buttonHeight / 2);
      labelText.alpha = enabled ? 1 : 0.55;
      button.addChild(labelText);
      if (interactive) {
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (enabled) action();
        });
      }
      footerLayer.addChild(button);
    };
    if (discussing) {
      if (pollState.discussionLeftMs > 0) {
        addPollButton('跳过讨论', false, true, () => {
          if (!pollState) return;
          pollState.discussionLeftMs = 0;
          pollState.discussionRunning = false;
          rebuild();
          ctx.requestRender();
        });
      } else {
        addPollButton('进入下一轮', true, true, () => {
          const pages = ctx.project.pages;
          const currentIndex = pages.findIndex((item) => item.id === ctx.page.id);
          const nextId = currentIndex >= 0 ? pages[currentIndex + 1]?.id : undefined;
          if (nextId) ctx.hooks?.gotoPage?.(nextId);
        });
      }
    }
    addPollButton('重置投票', false, true, () => resetPoll());
  };

  // —— 预测 / 观点 / 理由自解释模式状态 ——
  let modeSelected = -1;
  let modeSubmitted = false;
  let modeSubmittedIndex = -1;
  let modeExplanation = '';
  let modeReported = false;

  /** 非判题模式选中一项：理由自解释立即展示说明并写 explain_<id>；预测 / 观点仅高亮待提交 */
  const handleModeSelect = (index: number): void => {
    if (ctx.editorMode || index < 0 || index >= boundNode.options.length) return;
    if ((isPredictMode || isOpinionMode) && modeSubmitted) return;
    modeSelected = index;
    const option = boundNode.options[index];
    if (isReasonMode) {
      modeExplanation = option.feedback || option.misconception || node.explanation || '';
      const varName = node.variableName || `explain_${node.id}`;
      ctx.hooks?.setVariable?.(varName, option.id);
      if (!modeReported) {
        modeReported = true;
        ctx.hooks?.reportOutcome?.({
          nodeId: node.id,
          pageId: ctx.page.id,
          nodeType: 'quizChoice',
          correct: true,
          attempt: 1,
          firstTry: true,
          hintsUsed: 0,
          revealed: false,
          scored: false,
          source: 'poll',
          label: '理由自解释',
        });
      }
    }
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  /** 提交预测 / 观点：提交即锁定、写变量（predict 同时写通用 pred 变量），不判对错不计分 */
  const submitMode = (): void => {
    if (ctx.editorMode || modeSubmitted || modeSelected < 0) return;
    if (!isPredictMode && !isOpinionMode) return;
    const option = boundNode.options[modeSelected];
    if (!option) return;
    modeSubmitted = true;
    modeSubmittedIndex = modeSelected;
    const varName = node.variableName || (isPredictMode ? `pred_${node.id}` : `opinion_${node.id}`);
    ctx.hooks?.setVariable?.(varName, option.id);
    if (isPredictMode) ctx.hooks?.setVariable?.('pred', option.id);
    ctx.hooks?.reportOutcome?.({
      nodeId: node.id,
      pageId: ctx.page.id,
      nodeType: 'quizChoice',
      correct: true,
      attempt: 1,
      firstTry: true,
      hintsUsed: 0,
      revealed: false,
      scored: false,
      source: isPredictMode ? 'predict' : 'poll',
      label: isPredictMode ? '预测提交' : '观点提交',
    });
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
    // 预测 / 观点提交后按选项 nextPageId 跳页（scored:false 情景选择）
    const jump = option.nextPageId;
    if (jump && (question.behavior.scored === false || isNonScoredMode)) ctx.hooks?.gotoPage?.(jump);
  };

  /** 非判题模式选项区：选中高亮；提交后锁定且不可更改，不显示对错颜色 */
  const buildModeOptions = (): void => {
    clearContainer(optionsLayer);
    const interactive = !ctx.editorMode;
    const locked = (isPredictMode || isOpinionMode) && modeSubmitted;
    const activeIndex = modeSubmitted ? modeSubmittedIndex : modeSelected;
    boundNode.options.forEach((option, index) => {
      const row = new Container();
      row.position.set(pad, optionsY + index * (rowHeight + optionGap));
      row.eventMode = interactive && !locked ? 'static' : 'passive';
      row.cursor = interactive && !locked ? 'pointer' : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, rowHeight);
      row.alpha = locked && index !== activeIndex ? 0.5 : 1;
      const r = Math.min(style.radius, rowHeight / 2);
      const isActive = index === activeIndex;
      const bg = new Graphics();
      bg.roundRect(0, 0, innerW, rowHeight, r).fill({ color: isActive ? style.optionHoverBg : style.optionBg });
      bg.stroke({ color: isActive ? style.accent : style.cardBorder, width: isActive ? 2 : 1.5, alignment: 0.5 });
      row.addChild(bg);
      const badge = new Graphics();
      badge.circle(28, rowHeight / 2, 13).fill({ color: isActive ? style.accent : style.cardBorder });
      const letter = new Text({
        text: LETTERS[index] ?? String(index + 1),
        style: { fontFamily: FONT_FAMILY, fontSize: 14, fontWeight: '700', fill: isActive ? '#FFFFFF' : style.textColor },
        resolution: 2,
      });
      letter.anchor.set(0.5);
      letter.position.set(28, rowHeight / 2);
      row.addChild(badge, letter);
      const text = new Text({
        text: option.text || ' ',
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: style.fontSize,
          fontWeight: isActive ? '600' : '500',
          fill: style.textColor,
          wordWrap: true,
          wordWrapWidth: Math.max(40, innerW - 76),
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.4),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      text.position.set(56, (rowHeight - text.height) / 2);
      row.addChild(text);
      if (interactive) {
        row.on('pointertap', (event) => {
          event.stopPropagation();
          handleModeSelect(index);
          // 不计分 / 观点模式的选项跳页：选中即按选项 nextPageId 显式跳转
          const jump = boundNode.options[index]?.nextPageId;
          if (jump && option && question.behavior.scored === false) ctx.hooks?.gotoPage?.(jump);
        });
      }
      optionsLayer.addChild(row);
    });
  };

  /** 非判题模式底部：状态说明 + 提交预测 / 提交观点按钮（提交后显示已锁定 / 已记录） */
  const buildModeFooter = (): void => {
    clearContainer(footerLayer);
    footerLayer.position.set(0, footerTop);
    const interactive = !ctx.editorMode;
    const activeOption = modeSelected >= 0 ? boundNode.options[modeSelected] : null;
    let statusText = '';
    let statusColor = style.textColor;
    let emphasized = false;
    if (isReasonMode) {
      if (modeExplanation) {
        statusText = modeExplanation;
        emphasized = true;
        statusColor = style.accent;
      } else {
        statusText = '选择一个最贴近你想法的理由，查看说明';
      }
    } else if (modeSubmitted) {
      statusText = isPredictMode
        ? `预测已锁定：${activeOption?.text ?? ''}。继续学习来验证你的预测吧！`
        : `已记录你的观点：${activeOption?.text ?? ''}`;
      emphasized = true;
      statusColor = style.accent;
    } else if (activeOption) {
      statusText = isPredictMode
        ? `你预测：${activeOption.text} · 提交后锁定，不能修改`
        : `你选择：${activeOption.text} · 提交后记录`;
    } else {
      statusText = isPredictMode ? '先做出预测，提交后锁定' : '选择你的观点后提交';
    }
    const status = new Text({
      text: statusText,
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: emphasized ? 17 : 16,
        fontWeight: emphasized ? '700' : '500',
        fill: statusColor,
        wordWrap: true,
        wordWrapWidth: innerW,
        breakWords: true,
        lineHeight: 23,
      },
      resolution: 2,
    });
    status.position.set(pad, 2);
    if (!emphasized) status.alpha = 0.68;
    footerLayer.addChild(status);
    if (isPredictMode || isOpinionMode) {
      const btnY = feedbackHeight + 12;
      const label = isPredictMode ? (modeSubmitted ? '已锁定' : '提交预测') : modeSubmitted ? '已记录' : '提交观点';
      const enabled = !modeSubmitted && modeSelected >= 0;
      const labelText = new Text({
        text: label,
        style: { fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: '700', fill: '#FFFFFF' },
        resolution: 2,
      });
      const btnW = Math.max(136, labelText.width + 52);
      const button = new Container();
      button.position.set(pad, btnY);
      button.eventMode = interactive && enabled ? 'static' : 'passive';
      button.cursor = interactive && enabled ? 'pointer' : 'default';
      button.hitArea = new Rectangle(0, 0, btnW, buttonHeight);
      const btnBg = new Graphics();
      btnBg.roundRect(0, 0, btnW, buttonHeight, Math.min(style.radius, buttonHeight / 2)).fill({ color: style.accent, alpha: enabled ? 1 : 0.42 });
      button.addChild(btnBg);
      labelText.anchor.set(0.5);
      labelText.position.set(btnW / 2, buttonHeight / 2);
      labelText.alpha = enabled ? 1 : 0.55;
      button.addChild(labelText);
      if (interactive) {
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (enabled) submitMode();
        });
      }
      footerLayer.addChild(button);
    }
  };

  const buildOptions = (): void => {
    clearContainer(optionsLayer);
    // 非判题模式走独立渲染：投票聚合 / 预测 / 观点 / 理由自解释
    if (pollConfig) {
      buildPollOptions();
      return;
    }
    if (isNonScoredMode) {
      buildModeOptions();
      return;
    }
    const interactive = !ctx.editorMode;
    const thinking = question.isThinking();
    const phase = question.state().phase;
    const locked = phase === 'correct' || phase === 'revealed';
    const showFeedback = phase === 'wrong' || locked;
    const skinInput = optionSkinInput(rowHeight);
    const skinSize = optionSkinGeometry(rowHeight);
    const optionTexture = skinSlot.get(
      { key: playCardSkinKey(skinInput), svg: buildPlayCardSkinSvg(skinInput), width: skinSize.w, height: skinSize.h },
      () => {
        rebuild();
        ctx.requestRender();
      },
    );
    node.options.forEach((option, index) => {
      const isSelected = selected[index];
      const showCorrect = showFeedback && option.correct;
      const showWrong = showFeedback && isSelected && !option.correct;

      let bgColor = style.optionBg;
      let borderColor = style.cardBorder;
      let borderWidth = 1.5;
      if (showCorrect) {
        bgColor = style.correctColor;
        borderColor = style.correctColor;
        borderWidth = 2;
      } else if (showWrong) {
        bgColor = style.wrongColor;
        borderColor = style.wrongColor;
        borderWidth = 2;
      } else if (isSelected) {
        bgColor = style.optionHoverBg;
        borderColor = style.accent;
        borderWidth = 2;
      }

      const row = new Container();
      row.position.set(pad, optionsY + index * (rowHeight + optionGap));
      // 思考窗未结束时选项置灰且不可点击
      row.alpha = thinking ? 0.45 : 1;
      row.eventMode = interactive && !thinking ? 'static' : 'passive';
      row.cursor = interactive && !locked && !thinking ? 'pointer' : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, rowHeight);

      const r = Math.min(style.radius, rowHeight / 2);
      const skinSprite = new Sprite();
      skinSprite.visible = false;
      skinSprite.eventMode = 'none';
      const hasSkin = bindSkinSprite(skinSprite, optionTexture, innerW, rowHeight);
      if (hasSkin) row.addChild(skinSprite);

      const bg = new Graphics();
      bg.roundRect(0, 0, innerW, rowHeight, r);
      if (showCorrect || showWrong) {
        bg.fill({ color: bgColor, alpha: 0.14 });
      } else if (hasSkin) {
        // 有材质底图时只用半透明状态色叠加，保留珐琅牌层次
        if (isSelected) bg.fill({ color: bgColor, alpha: 0.42 });
      } else {
        bg.fill({ color: bgColor });
      }
      bg.stroke({ color: borderColor, width: borderWidth, alignment: 0.5 });
      row.addChild(bg);

      const badge = optionBadgeGeometry(rowHeight);
      const badgeColor = showCorrect
        ? style.correctColor
        : showWrong
          ? style.wrongColor
          : isSelected
            ? style.accent
            : style.accent;
      const badgeAlpha = locked && !showCorrect && !showWrong ? 0.35 : 1;
      const badgeBg = new Graphics();
      badgeBg.circle(badge.x, badge.y, badge.radius);
      badgeBg.fill({ color: badgeColor, alpha: badgeAlpha });
      // 珐琅圆徽：外圈深色包边 + 内圈高光 + 左上角光泽点，增强立体感
      badgeBg.circle(badge.x, badge.y, badge.radius + 0.8).stroke({ color: mixHex(badgeColor, '#2A2117', 0.42), alpha: 0.42 * badgeAlpha, width: 1.4 });
      badgeBg.circle(badge.x, badge.y, Math.max(2, badge.radius - 1.2)).stroke({ color: '#FFFFFF', alpha: 0.3 * badgeAlpha, width: 1.1 });
      badgeBg.circle(badge.x - badge.radius * 0.32, badge.y - badge.radius * 0.34, Math.max(1.2, badge.radius * 0.24)).fill({ color: '#FFFFFF', alpha: 0.28 * badgeAlpha });
      if (showCorrect) {
        drawCheckMark(badgeBg, badge.x, badge.y, '#FFFFFF');
      } else if (showWrong) {
        drawCrossMark(badgeBg, badge.x, badge.y, '#FFFFFF');
      } else {
        const letter = new Text({
          text: LETTERS[index] ?? String(index + 1),
          style: {
            fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
            fontSize: 15,
            fontWeight: '700',
            fill: '#FFFFFF',
          },
          resolution: 2,
        });
        letter.anchor.set(0.5);
        letter.position.set(badge.x, badge.y);
        letter.alpha = badgeAlpha;
        row.addChild(badgeBg, letter);
      }
      if (showCorrect || showWrong) row.addChild(badgeBg);

      const text = new Text({
        text: boundNode.options[index]?.text || ' ',
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: style.fontSize,
          fontWeight: isSelected || showCorrect ? '600' : '500',
          fill: style.textColor,
          wordWrap: true,
          wordWrapWidth: Math.max(40, innerW - 76),
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.4),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      text.position.set(62, (rowHeight - text.height) / 2);
      row.addChild(text);

      if (interactive) {
        row.on('pointertap', (event) => {
          event.stopPropagation();
          if (question.isLocked() || question.isThinking()) return;
          if (effectiveMulti) {
            selected[index] = !selected[index];
            rebuild();
            // 选项勾选状态变化后主动重绘，页面闲置时渲染循环已暂停
            ctx.requestRender();
          } else {
            for (let i = 0; i < selected.length; i += 1) selected[i] = i === index;
            if (effectiveSubmit) {
              rebuild();
              ctx.requestRender();
            } else {
              evaluate();
            }
          }
        });
      }
      optionsLayer.addChild(row);
    });
  };

  const calculateCorrect = (): boolean => {
    return node.options.every((option, index) => option.correct === selected[index]);
  };

  /** 按当前判定状态写入项目变量（仅锁定或答错时写，进行中与提示不改写变量） */
  const writeOutcomeVariable = (): void => {
    if (ctx.editorMode || !node.variableName) return;
    const phase = question.state().phase;
    if (phase === 'correct') ctx.hooks?.setVariable(node.variableName, 'correct');
    else if (phase === 'wrong' || phase === 'revealed') ctx.hooks?.setVariable(node.variableName, 'wrong');
  };

  /** 状态机变化后的统一重绘：写变量、重建选项与反馈区、刷新读屏摘要并请求重绘 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    if (output !== null) writeOutcomeVariable();
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  /** 提交当前选择：交由 QuestionController 判定并上报游戏会话 */
  const evaluate = (): void => {
    if (ctx.editorMode) return;
    const correct = calculateCorrect();
    question.submit(correct);
    // 不计分题目的选项跳页：仅 scored:false 时生效（显式 pageId 跳转，不经过继续门禁）
    if (question.behavior.scored === false) {
      const jump = node.options.find((option, index) => selected[index] && option.nextPageId)?.nextPageId;
      if (jump) ctx.hooks?.gotoPage?.(jump);
    }
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 再做一次：清空选择并恢复变量，不计分重试（保留已用次数） */
  const redo = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    for (let i = 0; i < selected.length; i += 1) selected[i] = false;
    if (node.variableName) ctx.hooks?.resetVariable?.(node.variableName);
    question.retry();
  };

  /** 重置为未作答状态：进入页面或重新开始时调用，变量一并恢复 */
  const resetState = (resetVariable = false): void => {
    for (let i = 0; i < selected.length; i += 1) selected[i] = false;
    // 点击“再做一次”时把变量恢复为初始值，避免记录文本与条件交互残留上一轮结果
    if (resetVariable && node.variableName) ctx.hooks?.resetVariable?.(node.variableName);
    if (pollConfig && pollState) {
      // 进入投票页：按 resetOnEnter（缺省 true）重置票数与我的选择；false 时沿用会话内已有投票
      pollState.counts = pollInitialCounts();
      pollState.myVote = -1;
      pollState.voted = false;
      pollState.animElapsed = 0;
      pollState.animating = false;
      pollState.animFrom = node.options.map(() => 0);
      pollState.animTo = node.options.map(() => 0);
      pollState.discussionLeftMs = (voteRound?.discussionSec ?? 0) * 1000;
      pollState.discussionRunning = false;
      if (pollConfig.resetOnEnter === false) {
        const vars = readPollVars();
        const myId = vars[`${pollBase}_my`] ?? '';
        const myIndex = boundNode.options.findIndex((option) => option.id === myId);
        if (myIndex >= 0) {
          pollState.myVote = myIndex;
          pollState.voted = true;
        }
      } else {
        writePollVariables();
      }
    } else if (isNonScoredMode) {
      modeSelected = -1;
      modeSubmitted = false;
      modeSubmittedIndex = -1;
      modeExplanation = '';
      modeReported = false;
    }
    question.reset(true);
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  /** 底部按钮描述：主按钮（提交答案 / 再做一次）与提示按钮（含冷却环信息） */
  interface FooterButtonSpec {
    label: string;
    primary: boolean;
    enabled: boolean;
    action: () => void;
    cooldown?: { remainingMs: number; totalMs: number };
  }

  const buildFooter = (): void => {
    clearContainer(footerLayer);
    footerLayer.position.set(0, footerTop);
    // 非判题模式走独立底部：投票聚合 / 预测 / 观点 / 理由自解释
    if (pollConfig) {
      buildPollFooter();
      return;
    }
    if (isNonScoredMode) {
      buildModeFooter();
      return;
    }
    const interactive = !ctx.editorMode;
    const state = question.state();
    const phase = state.phase;
    const locked = phase === 'correct' || phase === 'revealed';

    let statusText = '';
    let statusColor = style.textColor;
    let emphasized = false;
    if (phase === 'correct') {
      statusText = question.correctMessage();
      statusColor = style.correctColor;
      emphasized = true;
    } else if (phase === 'revealed') {
      statusText = question.revealMessage();
      statusColor = style.accent;
      emphasized = true;
    } else if (phase === 'wrong') {
      statusText = `${question.wrongMessage()}${question.remainingClause()}`;
      statusColor = style.wrongColor;
      emphasized = true;
    } else if (question.isThinking()) {
      statusText = '思考时间：先想一想再作答';
    } else if (effectiveSubmit) {
      statusText = effectiveMulti ? '可选择多个选项，完成后提交答案' : '选择你认为正确的选项后提交';
    } else {
      statusText = '点击选项作答';
    }

    const status = new Text({
      text: statusText || ' ',
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: emphasized ? 21 : 16,
        fontWeight: emphasized ? '700' : '500',
        fill: statusColor,
      },
      resolution: 2,
    });
    status.alpha = emphasized ? 1 : 0.62;
    status.position.set(pad, 2);
    footerLayer.addChild(status);

    // 第二行：反馈阶梯——① 对错色/文案（上方状态行）② 一句「为什么」③ 一句「下一步」
    // 答错时优先展示所选干扰项的专属反馈（option.feedback），留空回落提示或统一解析
    let wrongOptionFeedback = '';
    if (phase === 'wrong') {
      for (let i = 0; i < selected.length; i += 1) {
        if (selected[i] && !node.options[i]?.correct && node.options[i]?.feedback) {
          wrongOptionFeedback = node.options[i].feedback!.trim();
          break;
        }
      }
    }
    const hintMessage = question.hintMessage();
    const showHintLine = !locked && hintMessage !== null;
    const secondaryParts: string[] = [];
    if (showHintLine) {
      secondaryParts.push(`提示（${question.hintKindLabel()}）：${hintMessage}`);
      if (wrongOptionFeedback) secondaryParts.push(`选项反馈：${wrongOptionFeedback}`);
    } else if (phase === 'correct' || phase === 'revealed') {
      if (hasExplanation) secondaryParts.push(explanationMessage);
    } else if (phase === 'wrong') {
      if (wrongOptionFeedback) secondaryParts.push(`选项反馈：${wrongOptionFeedback}`);
      else if (explanationMessage) secondaryParts.push(explanationMessage);
    }
    const nextStep = question.nextStepMessage();
    if (nextStep) secondaryParts.push(nextStep);
    if (secondaryParts.length > 0) {
      const secondarySize = Math.max(14, Math.round(style.fontSize * 0.84));
      const secondary = new Text({
        text: secondaryParts.join(' '),
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: secondarySize,
          fontWeight: showHintLine ? '600' : '400',
          fill: showHintLine ? style.accent : style.textColor,
          wordWrap: true,
          wordWrapWidth: innerW,
          breakWords: true,
          lineHeight: Math.round(secondarySize * 1.18),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      secondary.position.set(pad, 32);
      footerLayer.addChild(secondary);
    }

    const buttons: FooterButtonSpec[] = [];
    if (effectiveSubmit || locked) {
      if (locked) {
        if (question.canRetry()) buttons.push({ label: '再做一次', primary: true, enabled: true, action: redo });
      } else {
        buttons.push({ label: '提交答案', primary: true, enabled: selected.some(Boolean) && !question.isThinking(), action: evaluate });
      }
    }
    if (hasHints && !locked) {
      const cooling = question.isHintCooling();
      const hintLabel = cooling
        ? `${question.hintButtonLabel()} ${Math.ceil(question.hintCooldownLeftMs() / 1000)}s`
        : question.hintButtonLabel();
      buttons.push({
        label: hintLabel,
        primary: false,
        enabled: question.canHint() && !question.isThinking(),
        action: requestHint,
        cooldown: cooling ? { remainingMs: question.hintCooldownLeftMs(), totalMs: question.hintCooldownTotalMs() } : undefined,
      });
    }
    // 回看讲解页：答错或揭示 / 锁定后按 reviewPageId 显示显式跳转入口（不经过继续门禁）
    const reviewPageId = question.behavior.reviewPageId;
    if (reviewPageId && (phase === 'wrong' || locked)) {
      const reviewIndex = ctx.project.pages.findIndex((item) => item.id === reviewPageId);
      if (reviewIndex >= 0) {
        buttons.push({
          label: `回看第 ${reviewIndex + 1} 页`,
          primary: false,
          enabled: true,
          action: () => {
            ctx.hooks?.gotoPage?.(reviewPageId);
          },
        });
      }
    }

    const btnY = feedbackHeight + 12;
    let cursorX = pad;
    buttons.forEach((spec) => {
      const labelText = new Text({
        text: spec.label,
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: 18,
          fontWeight: '700',
          fill: spec.primary ? '#FFFFFF' : style.accent,
        },
        resolution: 2,
      });
      const btnW = Math.max(spec.primary ? 136 : 112, labelText.width + 52);
      const btnH = buttonHeight;
      const button = new Container();
      button.position.set(cursorX, btnY);
      cursorX += btnW + 12;
      button.eventMode = interactive ? 'static' : 'passive';
      button.cursor = interactive && spec.enabled ? 'pointer' : 'default';
      button.hitArea = new Rectangle(0, 0, btnW, btnH);
      const btnBg = new Graphics();
      btnBg.roundRect(0, 0, btnW, btnH, Math.min(style.radius, btnH / 2));
      if (spec.primary) {
        btnBg.fill({ color: style.accent, alpha: spec.enabled ? 1 : 0.42 });
      } else {
        btnBg.fill({ color: style.accent, alpha: spec.enabled ? 0.12 : 0.06 });
        btnBg.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
      }
      button.addChild(btnBg);
      labelText.anchor.set(0.5);
      labelText.position.set(btnW / 2, btnH / 2);
      labelText.alpha = spec.enabled ? 1 : 0.55;
      button.addChild(labelText);
      // 提示冷却环：剩余比例弧线画在按钮右侧
      if (spec.cooldown && spec.cooldown.totalMs > 0) {
        const frac = Math.max(0, Math.min(1, spec.cooldown.remainingMs / spec.cooldown.totalMs));
        const ring = new Graphics();
        const ringX = btnW - 14;
        const ringY = btnH / 2;
        ring.circle(ringX, ringY, 7).stroke({ color: style.accent, alpha: 0.22, width: 3 });
        if (frac > 0.01) {
          ring.arc(ringX, ringY, 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac).stroke({ color: style.accent, width: 3, cap: 'round' });
        }
        button.addChild(ring);
      }
      if (interactive) {
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (!spec.enabled) return;
          spec.action();
        });
      }
      footerLayer.addChild(button);
    });
  };

  const rebuild = (): void => {
    buildOptions();
    buildFooter();
    updateThink();
  };
  rebuild();
  // 变量刷新：题干或选项文本变化时更新题干并重建选项
  view.refresh = () => {
    const vars = readVars();
    if (!vars) return;
    const next = resolveQuizNode(node, vars);
    const changed =
      next.question !== boundNode.question ||
      next.options.some((option, index) => option.text !== (boundNode.options[index]?.text ?? ''));
    if (!changed) return;
    boundNode = next;
    const questionLabel = next.question || ' ';
    if (questionText.text !== questionLabel) questionText.text = questionLabel;
    rebuild();
  };
  view.dispose = () => {
    skinSlot.dispose();
  };

  /** 生成当前题目状态下的读屏文本，包含键盘作答说明、判题反馈、剩余次数、提示与解析 */
  view.accessibleText = (): string[] => {
    const texts: string[] = [];
    if (boundNode.prefix.trim()) texts.push(boundNode.prefix);
    if (boundNode.question.trim()) texts.push(boundNode.question);
    // 投票聚合：播报来源（模拟班级 / 课堂代录 / 自选）、票数与分布揭示状态
    if (pollConfig && pollState) {
      const revealed = pollRevealed();
      const total = pollTotal();
      if (pollConfig.source === 'preset') texts.push('模拟班级（预置票数，离线模拟）');
      boundNode.options.forEach((option, index) => {
        const letter = LETTERS[index] ?? String(index + 1);
        if (revealed) {
          const count = pollState!.counts[index] ?? 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          texts.push(`${letter}. ${option.text}，${count} 票（${pct}%）`);
        } else {
          texts.push(`${letter}. ${option.text}`);
        }
      });
      texts.push(revealed ? `共 ${total} 票，按数字键 1 到 ${optionCount} 继续投票` : `按数字键 1 到 ${optionCount} 或点击选项投票，投票后显示分布`);
      if (voteVarPrefix && voteRoundNumber === 1 && pollState.discussionRunning) {
        texts.push(pollState.discussionLeftMs > 0 ? `小组讨论剩余 ${Math.ceil(pollState.discussionLeftMs / 1000)} 秒` : '讨论结束');
      }
      if (voteVarPrefix && voteRoundNumber >= 2) texts.push('柱状图上半条为第一轮票数，下半条为第二轮票数');
      return texts;
    }
    // 预测 / 观点 / 理由自解释：不出现对错与答案
    if (isNonScoredMode) {
      boundNode.options.forEach((option, index) => {
        const letter = LETTERS[index] ?? String(index + 1);
        texts.push(`${letter}. ${option.text}`);
      });
      if (isReasonMode) {
        texts.push('选择一个最贴近你想法的理由查看说明，不计分');
        if (modeExplanation) texts.push(`说明：${modeExplanation}`);
      } else if (isPredictMode) {
        texts.push(
          modeSubmitted
            ? `预测已锁定：${boundNode.options[modeSubmittedIndex]?.text ?? ''}`
            : '做出预测并提交后锁定，不计分',
        );
      } else {
        texts.push(modeSubmitted ? `已记录观点：${boundNode.options[modeSubmittedIndex]?.text ?? ''}` : '提交你的观点，不计分');
      }
      return texts;
    }
    node.options.forEach((option, index) => {
      const letter = LETTERS[index] ?? String(index + 1);
      texts.push(`${letter}. ${option.text}`);
    });
    const state = question.state();
    const active = state.phase === 'idle' || state.phase === 'answering' || state.phase === 'wrong';
    if (active) {
      if (question.isThinking()) {
        texts.push(`思考时间 ${Math.ceil(question.thinkRemainingMs() / 1000)} 秒，按回车或点击「我准备好了」可提前开始作答`);
      } else {
        texts.push(
          effectiveSubmit
            ? `按数字键 1 到 ${optionCount} 选择答案，按回车提交`
            : `按数字键 1 到 ${optionCount} 直接作答`,
        );
      }
    }
    texts.push(...question.feedbackLines());
    return texts;
  };

  if (!ctx.editorMode) {
    /** 键盘作答：数字键 1-9 选择选项，提交模式下回车提交答案 */
    view.handleKey = (key: string): boolean => {
      // 投票聚合：数字键 1-9 代录一票（self 为改选）
      if (pollConfig && pollState) {
        if (key.length === 1 && key >= '1' && key <= '9') {
          const index = Number(key) - 1;
          if (index < 0 || index >= boundNode.options.length) return false;
          addPollVote(index);
          return true;
        }
        return false;
      }
      // 预测 / 观点 / 理由自解释：数字键选择，回车提交预测 / 观点
      if (isNonScoredMode) {
        if (key.length === 1 && key >= '1' && key <= '9') {
          const index = Number(key) - 1;
          if (index < 0 || index >= boundNode.options.length) return false;
          if ((isPredictMode || isOpinionMode) && modeSubmitted) return true;
          handleModeSelect(index);
          return true;
        }
        if (key === 'Enter' && (isPredictMode || isOpinionMode) && !modeSubmitted && modeSelected >= 0) {
          submitMode();
          return true;
        }
        return false;
      }
      // 思考窗中：回车 / 空格提前解锁（「我准备好了」），数字键等一律不响应
      if (question.isThinking()) {
        if (key === 'Enter' || key === ' ') {
          question.skipThink();
          updateThink();
          ctx.requestRender();
          return true;
        }
        return false;
      }
      const locked = question.isLocked();
      if (key === 'Enter') {
        if (locked || !effectiveSubmit) return false;
        if (!selected.some(Boolean)) return false;
        evaluate();
        return true;
      }
      if (key.length === 1 && key >= '1' && key <= '9') {
        if (locked) return false;
        const index = Number(key) - 1;
        if (index < 0 || index >= node.options.length) return false;
        if (effectiveMulti) {
          selected[index] = !selected[index];
          rebuild();
          ctx.requestRender();
        } else {
          for (let i = 0; i < selected.length; i += 1) selected[i] = i === index;
          if (effectiveSubmit) {
            rebuild();
            ctx.requestRender();
          } else {
            evaluate();
          }
        }
        return true;
      }
      return false;
    };
    /** 推进提示冷却 / 思考窗 / 限时倒计时 / 投票柱生长动画 / 小组讨论倒计时 */
    view.tick = (dtMs: number): void => {
      // 提示冷却倒计时与提示按钮秒数刷新（冷却不依赖思考窗或限时是否开启）
      const wasCooling = question.isHintCooling();
      const prevCooldownSec = Math.ceil(question.hintCooldownLeftMs() / 1000);
      question.tick(dtMs);
      if (hasThink) {
        updateThink();
        // 思考窗倒计时进行中需要逐帧重绘环形进度
        if (question.isThinking()) ctx.requestRender();
      }
      if (hasTimeLimit) updateCountdown();
      if (wasCooling) {
        const sec = Math.ceil(question.hintCooldownLeftMs() / 1000);
        if (sec !== prevCooldownSec && !isNonScoredMode) {
          rebuild();
          ctx.requestRender();
        }
      }
      if (pollState) {
        if (pollState.animating) {
          pollState.animElapsed += dtMs;
          const tail = 600 + Math.max(0, pollState.counts.length - 1) * 60;
          drawPollBars();
          ctx.requestRender();
          if (pollState.animElapsed >= tail) {
            pollState.animating = false;
            drawPollBars();
          }
        }
        if (pollState.discussionRunning && pollState.discussionLeftMs > 0) {
          pollState.discussionLeftMs = Math.max(0, pollState.discussionLeftMs - dtMs);
          if (pollState.discussionLeftMs > 0) {
            const sec = Math.ceil(pollState.discussionLeftMs / 1000);
            if (pollCountdownText) {
              const label = `小组讨论 ${sec}s`;
              if (pollCountdownText.text !== label) pollCountdownText.text = label;
            }
          } else {
            pollState.discussionRunning = false;
            rebuild();
          }
          ctx.requestRender();
        }
      }
    };
    /** 提示冷却、思考窗、限时计时、投票柱生长或讨论倒计时进行中需要逐帧推进 */
    view.isBusy = () =>
      question.isHintCooling() ||
      (hasThink && question.isThinking()) ||
      (hasTimeLimit && question.isTiming()) ||
      !!pollState?.animating ||
      (!!pollState?.discussionRunning && pollState.discussionLeftMs > 0);
    view.onEnter = () => {
      resetState();
    };
    view.restart = () => {
      resetState();
    };
  }

  return view;
}
