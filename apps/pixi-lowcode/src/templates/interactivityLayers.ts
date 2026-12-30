/**
 * 模板互动增强层：在各模板工厂产出项目后，统一叠加互动教学能力（不改变页数与计分题数量）：
 * 继续门禁与检查点、POE 预测锁、理由自解释、多选自查、投票聚合与两轮投票、分支情景、
 * 打地鼠玩法结果上报与结果槽位、选项级错因反馈、限时与思考窗、页面原型与画板 / 游戏壳节点。
 * 新增弹层节点均以隐藏态追加，并在进入页面时通过 pageEnter 以模态显示，避免破坏原有版式；
 * 所有新增题目行为均为不计分、不必答，保证计分题断言与旧项目统计口径不变。
 */

import { flattenNodes } from '@/shared/animation';
import { createId } from '@/shared/ids';
import type {
  Action,
  CheckpointConfig,
  GameShellMode,
  GateConfig,
  Page,
  PageArchetype,
  PollConfig,
  Project,
  QuizChoiceNode,
  ScenarioConfig,
} from '@/shared/types';
import {
  act,
  drawBoardNode,
  gameShellNode,
  interact,
  quiz,
  quizBehavior,
} from './helpers';

/** 按页面 ID 查找页面 */
function pageOf(project: Project, pageId: string): Page | undefined {
  return project.pages.find((item) => item.id === pageId);
}

/** 收集项目内全部节点 ID（含分组子节点），用于生成唯一的新节点 ID */
function collectNodeIds(project: Project): Set<string> {
  const ids = new Set<string>();
  for (const page of project.pages) {
    for (const node of flattenNodes(page.nodes)) ids.add(node.id);
  }
  return ids;
}

/** 截断文本并保留省略号 */
function clipText(text: string, max: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  return normalized.length > max ? `${normalized.slice(0, Math.max(1, max - 1))}…` : normalized;
}

/** 在指定页面追加「进入页面时模态显示」交互，点击画布遮罩或按 Esc 可关闭 */
function addModalShowInteraction(page: Page, nodeId: string): void {
  const action: Action = { id: createId('ac'), type: 'show', nodeId, effect: 'fade', modal: true };
  interact(page, 'pageEnter', [action]);
}

/** 模态选项配置：支持自定义选项 ID（两轮投票需与第二轮选项 ID 一致） */
interface ModalOptionSpec {
  id?: string;
  text: string;
  correct?: boolean;
  feedback?: string;
  misconception?: string;
  nextPageId?: string;
}

/** 模态选择题配置 */
interface ModalQuizSpec {
  idBase: string;
  name: string;
  prefix: string;
  question: string;
  options: ModalOptionSpec[];
  mode?: 'predict' | 'opinion';
  reason?: boolean;
  poll?: PollConfig;
  multi?: boolean;
  checkMode?: 'instant' | 'submit';
  explanation?: string;
  correctText?: string;
  wrongText?: string;
}

/** 追加一张隐藏的模态选择题卡片，并在页面进入时弹出 */
function addModalQuiz(project: Project, pageId: string, spec: ModalQuizSpec): QuizChoiceNode | null {
  const page = pageOf(project, pageId);
  if (!page) return null;
  const used = collectNodeIds(project);
  let id = spec.idBase;
  let suffix = 1;
  while (used.has(id)) {
    suffix += 1;
    id = `${spec.idBase}-${suffix}`;
  }
  const options = spec.options.map((option, index) => ({
    id: option.id ?? `${id}-opt-${String.fromCharCode(97 + index)}`,
    text: option.text,
    correct: option.correct === true,
    ...(option.feedback ? { feedback: option.feedback } : {}),
    ...(option.misconception ? { misconception: option.misconception } : {}),
    ...(option.nextPageId ? { nextPageId: option.nextPageId } : {}),
  }));
  const flat = flattenNodes(page.nodes);
  const siblingQuiz =
    flat.find((node): node is QuizChoiceNode => node.type === 'quizChoice' && node.behavior?.scored !== false) ??
    flat.find((node): node is QuizChoiceNode => node.type === 'quizChoice');
  const behavior = quizBehavior([], {
    scored: false,
    required: false,
    attempts: 1,
    revealAnswer: false,
    allowRetry: true,
    autoHintAfterWrong: true,
    ...(spec.mode ? { mode: spec.mode } : {}),
  });
  const node = quiz({
    id,
    name: spec.name,
    x: 560,
    y: 280,
    width: 800,
    height: 520,
    visible: false,
    prefix: spec.prefix,
    question: spec.question,
    options,
    multi: spec.multi === true,
    checkMode: spec.checkMode ?? 'instant',
    explanation: spec.explanation ?? '',
    correctText: spec.correctText ?? '回答正确！',
    wrongText: spec.wrongText ?? '再想一想，检查一下所选答案。',
    variableName: '',
    behavior,
    ...(spec.reason ? { reason: true } : {}),
    ...(spec.poll ? { poll: spec.poll } : {}),
    ...(siblingQuiz ? { style: { ...siblingQuiz.style } } : {}),
  });
  page.nodes.push(node);
  addModalShowInteraction(page, id);
  return node;
}

/** 追加隐藏的画板模态节点 */
function addDrawBoardModal(
  project: Project,
  pageId: string,
  spec: { idBase: string; name: string; title: string; prompt: string; doneText: string },
): void {
  const page = pageOf(project, pageId);
  if (!page) return;
  const used = collectNodeIds(project);
  let id = spec.idBase;
  let suffix = 1;
  while (used.has(id)) {
    suffix += 1;
    id = `${spec.idBase}-${suffix}`;
  }
  const node = drawBoardNode({
    id,
    name: spec.name,
    x: 560,
    y: 250,
    width: 800,
    height: 560,
    visible: false,
    title: spec.title,
    prompt: spec.prompt,
    variableName: '',
    doneText: spec.doneText,
  });
  page.nodes.push(node);
  addModalShowInteraction(page, id);
}

/** 追加隐藏的游戏壳模态节点 */
function addGameShellModal(
  project: Project,
  pageId: string,
  spec: {
    idBase: string;
    name: string;
    mode: GameShellMode;
    title: string;
    prompt: string;
    rounds: number;
    roundSec: number;
    pointsPerHit: number;
    doneText: string;
    symbols: string[];
  },
): void {
  const page = pageOf(project, pageId);
  if (!page) return;
  const used = collectNodeIds(project);
  let id = spec.idBase;
  let suffix = 1;
  while (used.has(id)) {
    suffix += 1;
    id = `${spec.idBase}-${suffix}`;
  }
  const node = gameShellNode({
    id,
    name: spec.name,
    x: 520,
    y: 240,
    width: 880,
    height: 560,
    visible: false,
    mode: spec.mode,
    title: spec.title,
    prompt: spec.prompt,
    rounds: spec.rounds,
    roundSec: spec.roundSec,
    pointsPerHit: spec.pointsPerHit,
    variableName: '',
    doneText: spec.doneText,
    symbols: spec.symbols,
  });
  page.nodes.push(node);
  addModalShowInteraction(page, id);
}

// ———————————————————— 内容配置 ————————————————————

/** POE 预测锁：探究前先预测，提交后锁定（不计分、不必答） */
const PREDICT_MODALS: Record<string, Omit<ModalQuizSpec, 'mode' | 'idBase'> & { pageId: string; idBase: string }> = {
  'optics-lens': {
    pageId: 'opt-inquiry',
    idBase: 'optics-lens-poe-predict',
    name: '光路预测卡',
    prefix: '动手前先预测 · 提交后锁定',
    question: '探究凸透镜成像前先预测：当物距大于二倍焦距时，光屏上会得到怎样的像？',
    options: [{ text: '倒立、缩小的实像' }, { text: '倒立、放大的实像' }, { text: '正立、放大的虚像' }],
  },
  photosynthesis: {
    pageId: 'photo-pigment',
    idBase: 'photosynthesis-poe-predict',
    name: '色素吸收预测卡',
    prefix: '读光谱前先预测 · 提交后锁定',
    question: '先猜一猜：叶绿体中的叶绿素主要吸收哪一段可见光？',
    options: [{ text: '红光和蓝紫光' }, { text: '绿光和黄光' }, { text: '红外线和紫外线' }],
  },
  'chemistry-neutralization': {
    pageId: 'chem-page-sim',
    idBase: 'chemistry-neutralization-poe-predict',
    name: '中和实验预测卡',
    prefix: '实验前先预测 · 提交后锁定',
    question: '开始虚拟实验前先预测：向滴有酚酞的氢氧化钠溶液中逐滴加入稀盐酸，溶液颜色会怎样变化？',
    options: [{ text: '由红色逐渐变为无色' }, { text: '由无色逐渐变为红色' }, { text: '始终保持红色不变' }],
  },
  'fraction-intro': {
    pageId: 'frac-lab',
    idBase: 'fraction-intro-poe-predict',
    name: '分数预测卡',
    prefix: '拖动前先预测 · 提交后锁定',
    question: '玩转分数演示台前先预测：把同一个圆平均分的份数越多，每一份的大小会怎样变化？',
    options: [{ text: '每一份越来越小' }, { text: '每一份越来越大' }, { text: '每一份大小不变' }],
  },
  'water-cycle': {
    pageId: 'wc-sim',
    idBase: 'water-cycle-poe-predict',
    name: '水循环预测卡',
    prefix: '模拟前先预测 · 提交后锁定',
    question: '启动模拟前先预测：当模拟环境的地表温度升高时，蒸发和降水通常会怎样变化？',
    options: [{ text: '蒸发增强，降水增多' }, { text: '蒸发减弱，降水减少' }, { text: '蒸发和降水都不变化' }],
  },
  flowpilot: {
    pageId: 'fp-metrics',
    idBase: 'flowpilot-poe-predict',
    name: '成效预测卡',
    prefix: '看数据前先预测 · 提交后锁定',
    question: '先按直觉预测：把交付周期从 5.2 天缩短到 2 天，团队整体效率大约能提升多少倍？',
    options: [{ text: '大约 2 倍' }, { text: '大约 5 倍' }, { text: '大约 15 倍' }],
  },
  'delivery-sop': {
    pageId: 'sop-acceptance',
    idBase: 'delivery-sop-poe-predict',
    name: '验收风险预测卡',
    prefix: '看验收标准前先预测 · 提交后锁定',
    question: '开始学验收标准前先预测：项目交付验收最容易卡在哪一步？',
    options: [{ text: '需求范围没有事先确认' }, { text: '交付物清单与标准不清晰' }, { text: '客户联系人临时出差' }],
  },
};

/** 理由自解释：选项是理由而非答案，选中即展示对应说明（不计分） */
const REASON_MODALS: Record<string, Omit<ModalQuizSpec, 'reason' | 'idBase'> & { pageId: string; idBase: string }> = {
  'fire-safety': {
    pageId: 'fire-page-myths',
    idBase: 'fire-safety-reason-card',
    name: '误区理由卡',
    prefix: '先说说你的理由 · 选完即看解析',
    question: '油锅起火时，为什么不能直接端水往上浇？选出最接近你想法的理由。',
    options: [
      {
        text: '水的密度比油大，会沉到底部继续加热',
        misconception: '水的密度确实比油大，但关键不在沉底，而在于水遇到高温油会迅速汽化，把燃烧的油溅到四周。',
      },
      {
        text: '水遇到高温油会瞬间汽化膨胀，把燃烧的油溅开',
        feedback: '说对了：少量水进入高温油层会立刻汽化急剧膨胀，把燃烧的油滴炸溅开来，火势反而扩大。',
      },
      {
        text: '油锅太满，浇水会让油溢出锅外',
        misconception: '油溢出不是主要原因；即便油不多，水汽化膨胀也会带着热油飞溅伤人并扩大火势。',
      },
    ],
  },
  'first-aid-cpr': {
    pageId: 'fa-myths',
    idBase: 'first-aid-cpr-reason-card',
    name: '急救误区理由卡',
    prefix: '先说说你的理由 · 选完即看解析',
    question: '有人突然晕倒，为什么不能先掐人中或喂糖水？选出最接近你想法的理由。',
    options: [
      {
        text: '这些做法会让人很疼，但不解决呼吸心跳停止',
        feedback: '说对了：掐人中只是疼痛刺激，喂糖水还可能呛入气道；真正救命的是判断反应与呼吸，立即呼救并开始心肺复苏。',
      },
      {
        text: '糖水太甜，会升高血糖',
        misconception: '问题不在甜度：昏迷者吞咽反射消失，喂任何液体都可能误吸窒息，耽误黄金 4 分钟。',
      },
      {
        text: '掐人中会导致脸部受伤',
        misconception: '疼痛刺激和面部损伤都不是重点；关键是这些操作不能替代胸外按压与人工呼吸。',
      },
    ],
  },
  'chemistry-neutralization': {
    pageId: 'chem-page-micro',
    idBase: 'chemistry-neutralization-reason-card',
    name: '中和微观理由卡',
    prefix: '先说说你的理解 · 选完即看解析',
    question: '从微观角度看，酸和碱发生中和反应的本质是什么？选出最接近你想法的解释。',
    options: [
      {
        text: '酸电离出的氢离子与碱电离出的氢氧根离子结合生成水',
        feedback: '说对了：H⁺ 与 OH⁻ 结合成水分子，这是中和反应共同的微观本质，伴随放热。',
      },
      {
        text: '酸和碱混合后分子互相交换了颜色',
        misconception: '颜色变化只是指示剂的现象，不是反应本质；本质是离子结合生成水。',
      },
      {
        text: '碱把酸里的氢离子全部吃掉了，不生成其他物质',
        misconception: '氢离子确实与 OH⁻ 结合，但产物是水分子，并不是消失；同时还会留下盐的离子。',
      },
    ],
  },
  'english-airport': {
    pageId: 'air-security',
    idBase: 'english-airport-reason-card',
    name: '安检规则理由卡',
    prefix: 'Think first · 选完即看解析',
    question: '为什么充电宝不能放在托运行李里，而必须随身携带？Choose the reason closest to your idea.',
    options: [
      {
        text: '锂电池在货舱受压或过热时可能起火，客舱能及时发现处置',
        feedback: 'Correct! Lithium batteries can overheat and catch fire; in the cabin crew can spot and handle it quickly.',
      },
      {
        text: '充电宝放在托运行李里占地方，容易压坏衣服',
        misconception: 'Not about space. The real reason is battery safety: a fire in the cargo hold can go unnoticed.',
      },
      {
        text: '因为安检员想检查每个人带了多少充电宝',
        misconception: 'It is a safety rule, not a curiosity check. Lithium batteries are a fire risk in checked baggage.',
      },
    ],
  },
};

/** 多选自查（不计分、提交后统一反馈） */
const MULTI_MODALS: Record<
  string,
  Omit<ModalQuizSpec, 'multi' | 'checkMode' | 'idBase'> & { pageId: string; idBase: string }
> = {
  'contract-review': {
    pageId: 'contract-clauses',
    idBase: 'contract-review-exit-multi',
    name: '条款审查多选卡',
    prefix: '多选自查 · 不计分',
    question: '以下哪些做法符合合同审查的底线要求？请选出全部正确项再提交。',
    options: [
      { text: '先核验对方主体资格与签约授权文件', correct: true },
      { text: '把验收标准、付款节点和违约责任逐条写清楚', correct: true },
      { text: '对方口头承诺后续补条款，就可以先签字', correct: false },
      { text: '空白合同先签字交给对方带回补填', correct: false },
    ],
    explanation: '主体资格与授权、验收付款违约责任必须落到书面；口头承诺和空白合同都难以追责。',
    correctText: '回答正确！把风险挡在签字之前。',
    wrongText: '再核对一遍：哪些是合同审查必须守住的底线？',
  },
  'python-basics': {
    pageId: 'py-x24',
    idBase: 'python-basics-exit-multi',
    name: '循环排查多选卡',
    prefix: '多选自查 · 不计分',
    question: '下列哪些写法会让 Python 循环出现问题或无法按预期结束？',
    options: [
      { text: 'while 条件恒为真，循环体内既不改条件也没有 break', correct: true },
      { text: '想在 for 循环里修改循环变量 i，让 range 提前结束', correct: true },
      { text: 'for i in range(5): 会按顺序执行 5 次循环体', correct: false },
      { text: 'break 语句会立即结束当前所在的那一层循环', correct: false },
    ],
    explanation:
      '死循环要检查条件变量是否更新、是否留有 break 出口；Python 的 for 循环变量由迭代器重新赋值，修改 i 不能提前结束 range。',
    correctText: '回答正确！循环的出口与边界都在掌握中。',
    wrongText: '再逐项想一想：哪些写法会让循环没有出口或误判了迭代机制？',
  },
  'javascript-dom': {
    pageId: 'js30-quality',
    idBase: 'javascript-dom-exit-multi',
    name: '事件处理多选卡',
    prefix: '多选自查 · 不计分',
    question: '关于 DOM 事件处理，以下哪些说法是正确的？',
    options: [
      { text: 'event.stopPropagation() 可以阻止事件继续冒泡', correct: true },
      { text: '事件委托把监听器挂在父元素上，利用冒泡统一处理子元素事件', correct: true },
      { text: '在节点还没创建前，给它绑定监听器也一定能生效', correct: false },
      { text: '表单提交的默认行为只能靠返回字符串阻止', correct: false },
    ],
    explanation:
      '阻止冒泡用 stopPropagation；事件委托依赖冒泡在父元素统一处理；节点需先存在才能绑定，阻止表单默认行为用 event.preventDefault()。',
    correctText: '回答正确！冒泡、委托与默认行为都分清了。',
    wrongText: '再核对：冒泡怎么拦、委托挂在哪、默认行为怎么阻止？',
  },
};

/** 分支情景样板：决策页弹层选出口，直达两个结局页，结局页可重走 */
interface ScenarioSpec {
  decisionPageId: string;
  idBase: string;
  name: string;
  prefix: string;
  question: string;
  options: { text: string; nextPageId: string; correct?: boolean }[];
  endings: Record<string, { endingId: string; endingTitle: string; endingTier: 'best' | 'ok' | 'worst' }>;
}

const SCENARIOS: Record<string, ScenarioSpec> = {
  'contract-review': {
    decisionPageId: 'contract-scenario',
    idBase: 'contract-review-scenario-decision',
    name: '谈判走向决策卡',
    prefix: '情景抉择 · 选择后进入对应结局',
    question: '先货后款的订单摆在面前，作为审查人你会把谈判带向哪个方向？',
    options: [
      { text: '附条件签：先谈预付款、验收与付款节点', nextPageId: 'contract-negotiate', correct: true },
      { text: '直接签：先把订单拿下，付款以后再说', nextPageId: 'contract-penalty' },
    ],
    endings: {
      'contract-negotiate': { endingId: 'contract-negotiate-best', endingTitle: '稳健签约', endingTier: 'best' },
      'contract-penalty': { endingId: 'contract-penalty-worst', endingTitle: '风险自担', endingTier: 'worst' },
    },
  },
  'fire-safety': {
    decisionPageId: 'fire-ext-branch',
    idBase: 'fire-safety-scenario-decision',
    name: '火场逃生决策卡',
    prefix: '情景抉择 · 选择后进入对应结局',
    question: '楼道浓烟弥漫，火场逃生的第一步你会怎么选？',
    options: [
      { text: '用手背试探门把手温度，再决定撤离路线', nextPageId: 'fire-ext-evac', correct: true },
      { text: '立刻乘电梯下楼或直接推门冲出去', nextPageId: 'fire-ext-smoke' },
    ],
    endings: {
      'fire-ext-evac': { endingId: 'fire-ext-evac-best', endingTitle: '安全撤离', endingTier: 'best' },
      'fire-ext-smoke': { endingId: 'fire-ext-smoke-worst', endingTitle: '浓烟围困', endingTier: 'worst' },
    },
  },
  'tour-guide': {
    decisionPageId: 'tour-branch',
    idBase: 'tour-guide-scenario-decision',
    name: '中暑处置决策卡',
    prefix: '情景抉择 · 选择后进入对应结局',
    question: '游客在景区出现中暑症状，作为导游第一步怎么处理？',
    options: [
      { text: '先移到阴凉通风处降温，清醒者少量补充含盐水', nextPageId: 'tour-final', correct: true },
      { text: '背起游客一路跑向停车场，直接送医', nextPageId: 'tour-law' },
    ],
    endings: {
      'tour-final': { endingId: 'tour-final-best', endingTitle: '规范处置', endingTier: 'best' },
      'tour-law': { endingId: 'tour-law-worst', endingTitle: '处置失当', endingTier: 'worst' },
    },
  },
};

/** 两轮投票的第一轮弹层（第二轮复用现有人工投票题并升级为 poll 聚合） */
const VOTE_ROUND1: Record<string, { pageId: string; idBase: string; varPrefix: string; discussionSec: number }> = {
  'contract-review': {
    pageId: 'contract-terms',
    idBase: 'contract-review-vote-round1',
    varPrefix: 'contract_vote',
    discussionSec: 60,
  },
};

/** 需要升级为真实投票聚合的现有人工投票题：节点 ID → 预置票数 */
const POLL_PRESET_COUNTS: Record<string, number[]> = {
  'p27-poll': [10, 5, 4, 7],
  'fa-my-quiz': [5, 12, 4],
};

/** 现有不计分选择题转为预测锁（不改变计分题数量） */
const PREDICT_CONVERT: Record<string, { pageId: string; nodeId: string }> = {
  'sorting-algorithms': { pageId: 'sorting-why', nodeId: 'p04-quiz' },
  'live-commerce': { pageId: 'live30-room', nodeId: 'live30-p07-quiz' },
};

/** 继续门禁试点（5 套）：只拦默认前进，?gate=off 可绕过 */
const GATES: Record<string, Record<string, GateConfig>> = {
  'fraction-intro': {
    'frac-challenge': {
      mode: 'explicit',
      nodeIds: ['frac-ch-q1', 'frac-ch-q2', 'frac-ch-fill', 'frac-ch-match'],
      hint: '完成分数四关挑战后再进入下一章',
    },
  },
  'chemistry-neutralization': {
    'chem-page-review': {
      mode: 'score',
      minScore: 80,
      hint: '全课首次正确率达到 80% 才能进入结课总结',
    },
  },
  photosynthesis: {
    'photo-lab': {
      mode: 'above',
      hint: '先完成探究室的一项操作再进入下一站',
    },
  },
  'fire-safety': {
    'fire-page-challenge': {
      mode: 'allAbove',
      hint: '完成情景闯关演练的五项任务后再前进',
    },
  },
  'python-basics': {
    'py-arena': {
      mode: 'above',
      hint: '至少完成一关代码闯关再继续',
    },
  },
};

/** 自动暂停检查点试点（5 套）：进入页面后按毫秒触发，绑定预置题并给出复习页 */
const CHECKPOINTS: Record<string, Record<string, CheckpointConfig[]>> = {
  'fraction-intro': {
    'frac-compare': [
      {
        id: 'frac-cp-compare',
        atMs: 3500,
        pauseMode: 'hard',
        preCueMs: 1500,
        retries: 1,
        nodeId: 'frac-compare-quiz',
        reviewPageId: 'frac-more',
      },
    ],
  },
  'chemistry-neutralization': {
    'chem-page-quiz': [
      {
        id: 'chem-cp-quiz',
        atMs: 3500,
        pauseMode: 'hard',
        preCueMs: 1500,
        retries: 1,
        nodeId: 'chem-quiz-q1',
        reviewPageId: 'chem-page-salt',
      },
    ],
  },
  photosynthesis: {
    'bio-quiz': [
      {
        id: 'bio-cp-quiz',
        atMs: 3500,
        pauseMode: 'soft',
        preCueMs: 2000,
        retries: 1,
        nodeId: 'quiz-main',
        reviewPageId: 'bio-light',
      },
    ],
  },
  'fire-safety': {
    'fire-page-report': [
      {
        id: 'fire-cp-report',
        atMs: 3500,
        pauseMode: 'soft',
        preCueMs: 2000,
        retries: 1,
        nodeId: 'fire-rp-quiz',
        reviewPageId: 'fire-page-hazards',
      },
    ],
  },
  'python-basics': {
    'py-cond': [
      {
        id: 'py-cp-cond',
        atMs: 3000,
        pauseMode: 'hard',
        preCueMs: 1500,
        retries: 1,
        nodeId: 'py-cd-quiz',
        reviewPageId: 'py-judge',
      },
    ],
  },
};

/** 页面原型显式声明：补齐复盘页并标出按钮驱动的手搓玩法页 */
const EXPLICIT_ROLES: Record<string, Record<string, PageArchetype>> = {
  flowpilot: { 'fp-cta': 'review' },
  'poem-mountain-autumn': { 'poem-jigsaw': 'challenge', 'poem-arena': 'hook', 'poem-feihua': 'challenge' },
  'english-airport': { 'air-summary': 'review' },
  'optics-lens': { 'opt-arcade': 'hook', 'opt-quickfire': 'challenge' },
  'silk-road': { 'silk-ext-market': 'challenge', 'silk-ext-route-game': 'challenge' },
  'water-cycle': { 'wc-ext12': 'branch', 'wc-ext14': 'challenge', 'wc-quiz': 'review' },
  'delivery-sop': { 'sop-summary': 'review' },
  'tea-consumer-insight': { 'tea-review': 'review' },
  'chemistry-neutralization': { 'chem-page-review': 'review' },
  'fraction-intro': { 'frac-summary': 'review' },
  'fire-safety': { 'fire-page-summary': 'review' },
  'flowpilot-quickstart': { 'fpq-page-summary': 'review' },
  'seed-pitch': { 'seed-close': 'review' },
  'python-basics': { 'py-x14': 'challenge', 'py-for': 'explain', 'py-summary': 'review' },
  'editor-onboarding': { 'onb-summary': 'review' },
  'ev-charging-research': { 'ev-summary': 'review' },
  'investment-promotion': { 'inv-summary': 'review' },
  'sql-queries': { 'sql-p30': 'review' },
  'sorting-algorithms': { 'sorting-summary': 'review' },
  'financial-statements': { 'fin-summary': 'review' },
};

const FAST_PAGE_RE = /快问|限时|抢答|速答|速测|检测|擂台|BOSS|闯关|竞技|比拼|挑战/;

// ———————————————————— 增强规则 ————————————————————

/** 去除页面内完全重复的 keyDown 交互（同按键且动作签名一致），避免重复触发全屏等动作 */
function dedupeKeyDown(project: Project): void {
  for (const page of project.pages) {
    const seen = new Set<string>();
    page.interactions = page.interactions.filter((item) => {
      if (item.event !== 'keyDown') return true;
      const key = (item.key ?? '').trim().toLowerCase();
      if (!key) return true;
      const signature = `${key}|${JSON.stringify(
        item.actions.map((action) => ({
          type: action.type,
          exit: action.type === 'fullscreen' ? action.exit : undefined,
        })),
      )}`;
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    });
  }
}

/** 递归判断动作列表是否包含累加变量（打地鼠命中计数） */
function containsAddAction(actions: Action[] | undefined): boolean {
  if (!actions) return false;
  for (const action of actions) {
    if (action.type === 'setVariable' && action.op === 'add') return true;
    if (action.type === 'branch' && (containsAddAction(action.then) || containsAddAction(action.else))) return true;
  }
  return false;
}

/** 根据节点 ID 生成稳定的预置票数（与选项数量一致，总票数约 20–40） */
function presetPollCounts(nodeId: string, optionCount: number): number[] {
  let hash = 0;
  for (const ch of nodeId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return Array.from({ length: optionCount }, (_, index) => 4 + ((hash + index * 11) % 9));
}

/** 为全部模板的打地鼠页面追加 reportOutcome 与结果槽位，接入玩法分与连击 */
function enrichMolePages(project: Project): void {
  const molePattern = /打地鼠|地鼠|沙鼠|鼹鼠|土拨鼠|mole/i;
  for (const page of project.pages) {
    const flat = flattenNodes(page.nodes);
    const evidence = `${page.name} ${flat.map((node) => `${node.id} ${node.name} ${(node as { alt?: string }).alt ?? ''}`).join(' ')}`;
    if (!molePattern.test(evidence)) continue;
    const hits = flat.filter(
      (node) =>
        node.type === 'image' &&
        node.interactions.some((item) => item.enabled && item.event === 'click' && containsAddAction(item.actions)),
    );
    if (hits.length < 3) continue;
    const slotId = `${page.id}-mole-slot`;
    if ((page.outcomeSlots ?? []).some((slot) => slot.id === slotId)) continue;
    page.outcomeSlots = [
      ...(page.outcomeSlots ?? []),
      {
        id: slotId,
        title: clipText(page.name, 32),
        scoreWeight: 0.5,
        targetCount: Math.min(12, hits.length),
      },
    ];
    for (const node of hits) {
      for (const interaction of node.interactions) {
        if (!interaction.enabled || interaction.event !== 'click' || !containsAddAction(interaction.actions)) continue;
        interaction.actions.push(
          act.report('correct', {
            nodeId: node.id,
            slotId,
            label: `${page.id}:${node.id}`,
            source: 'game',
            scoreWeight: 0.5,
          }),
        );
      }
    }
  }
}

/** 为每个模板的第一道高频错题补充干扰项级反馈与错因标签 */
function enrichOptionFeedback(project: Project): void {
  for (const page of project.pages) {
    const node = flattenNodes(page.nodes).find(
      (item): item is QuizChoiceNode =>
        item.type === 'quizChoice' &&
        !!item.behavior &&
        item.behavior.scored !== false &&
        !item.poll &&
        !item.reason &&
        item.behavior.mode !== 'predict' &&
        item.behavior.mode !== 'opinion' &&
        item.options.filter((option) => !option.correct).length >= 2 &&
        item.options
          .filter((option) => !option.correct)
          .some((option) => !(option.feedback ?? '').trim() && !(option.misconception ?? '').trim()) &&
        (item.explanation ?? '').trim().length >= 6,
    );
    if (!node) continue;
    const snippet = clipText(node.explanation, 46);
    for (const option of node.options) {
      if (option.correct) continue;
      if ((option.feedback ?? '').trim() || (option.misconception ?? '').trim()) continue;
      option.feedback = clipText(`「${clipText(option.text, 16)}」没有抓住题干关键：${snippet}`, 120);
    }
    if (node.behavior && !node.behavior.wrongCauseTag) node.behavior.wrongCauseTag = '概念辨析';
    return;
  }
}

/** 为快问快答 / 限时挑战页的首道计分题设置思考窗、限时、提示类型与冷却 */
function enrichFastQuiz(project: Project): boolean {
  for (const page of project.pages) {
    if (!FAST_PAGE_RE.test(page.name)) continue;
    const node = flattenNodes(page.nodes).find(
      (item): item is QuizChoiceNode =>
        item.type === 'quizChoice' &&
        !!item.behavior &&
        item.behavior.scored !== false &&
        !item.poll &&
        !item.reason &&
        item.behavior.mode !== 'predict' &&
        item.behavior.mode !== 'opinion' &&
        item.behavior.hints.length === 3,
    );
    if (!node || !node.behavior) continue;
    if (node.behavior.thinkSec || node.behavior.timeLimitSec > 0) continue;
    const limit = /60|一分钟/.test(page.name) ? 60 : 45;
    node.behavior.timeLimitSec = limit;
    node.behavior.thinkSec = 5;
    node.behavior.hintKinds = ['orient', 'step', 'example'];
    node.behavior.hintCooldownMs = 2000;
    if (!node.behavior.wrongCauseTag) node.behavior.wrongCauseTag = '限时审题';
    return true;
  }
  return false;
}

/** 为多选题开启分量判定 */
function enablePartialCredit(project: Project): void {
  for (const page of project.pages) {
    for (const node of flattenNodes(page.nodes)) {
      if (node.type !== 'quizChoice' || !node.behavior) continue;
      if (node.behavior.scored === false || node.behavior.mode) continue;
      if (node.multi && node.checkMode === 'submit') node.behavior.partialCredit = true;
    }
  }
}

/** 升级现有人工投票题为真实 poll 聚合题型（不改变计分与必答行为） */
function upgradeLegacyPolls(project: Project, templateId: string): void {
  for (const page of project.pages) {
    for (const node of flattenNodes(page.nodes)) {
      if (node.type !== 'quizChoice' || !node.behavior) continue;
      if (node.behavior.scored !== false) continue;
      if (node.poll || node.reason || node.behavior.mode === 'predict' || node.behavior.mode === 'opinion') continue;
      const preset = POLL_PRESET_COUNTS[node.id];
      const counts = preset && preset.length === node.options.length ? preset : presetPollCounts(node.id, node.options.length);
      node.poll = {
        source: 'preset',
        counts: [...counts],
        anonymous: true,
        revealMode: 'afterSubmit',
        resetOnEnter: true,
      };
    }
  }
  void templateId;
}

/** 对指定模板应用预测锁转化、投票升级、模态卡、门禁与检查点、原型与节点补充 */
function applyTemplateLayers(project: Project, templateId: string): void {
  dedupeKeyDown(project);

  // 1) 现有不计分选择题 → 预测锁
  const convert = PREDICT_CONVERT[templateId];
  if (convert) {
    const page = pageOf(project, convert.pageId);
    const node = page ? flattenNodes(page.nodes).find((item): item is QuizChoiceNode => item.id === convert.nodeId && item.type === 'quizChoice') : undefined;
    if (node) {
      node.behavior = quizBehavior([], {
        scored: false,
        required: false,
        attempts: 1,
        revealAnswer: false,
        allowRetry: true,
        autoHintAfterWrong: true,
        mode: 'predict',
      });
    }
  }

  // 2) 现有不计分投票题升级为 poll 聚合
  upgradeLegacyPolls(project, templateId);

  // 3) 两轮投票：第一轮弹层 + 第二轮现有投票题轮次配置
  const round1 = VOTE_ROUND1[templateId];
  if (round1) {
    const addModal = addModalQuiz(project, round1.pageId, {
      idBase: round1.idBase,
      name: '两轮投票第一轮',
      prefix: '两轮投票 · 第 1 轮（先凭直觉投一票）',
      question: '只能先补一项审查重点，采购制造行业应优先盯哪条轴？',
      options: [
        { id: 'p27-opt-a', text: '验收争议（78 分，最高）', correct: true },
        { id: 'p27-opt-b', text: '知识产权（40 分，最低）' },
        { id: 'p27-opt-c', text: '合规监管（45 分，最低）' },
        { id: 'p27-opt-d', text: '付款拖欠（70 分，排第三）' },
      ],
      poll: { source: 'preset', counts: [6, 4, 3, 5], anonymous: true, revealMode: 'afterSubmit', resetOnEnter: true },
    });
    const firstPage = pageOf(project, round1.pageId);
    if (addModal && firstPage) {
      firstPage.voteRound = { varPrefix: round1.varPrefix, round: 1, discussionSec: round1.discussionSec };
    }
    const round2Page = pageOf(project, 'contract-radar');
    if (round2Page) {
      round2Page.voteRound = { varPrefix: round1.varPrefix, round: 2, discussionSec: 0 };
      const pollNode = flattenNodes(round2Page.nodes).find((item): item is QuizChoiceNode => item.type === 'quizChoice' && item.id === 'p27-poll');
      if (pollNode) {
        pollNode.poll = {
          source: 'preset',
          counts: [10, 5, 4, 7],
          anonymous: true,
          revealMode: 'afterSubmit',
          resetOnEnter: true,
        };
      }
    }
  }

  // 4) POE 预测锁弹层
  const predict = PREDICT_MODALS[templateId];
  if (predict) {
    const { pageId, ...spec } = predict;
    addModalQuiz(project, pageId, { ...spec, mode: 'predict' });
  }

  // 5) 理由自解释弹层
  const reason = REASON_MODALS[templateId];
  if (reason) {
    const { pageId, ...spec } = reason;
    addModalQuiz(project, pageId, { ...spec, reason: true });
  }

  // 6) 多选自查弹层
  const multi = MULTI_MODALS[templateId];
  if (multi) {
    const { pageId, ...spec } = multi;
    addModalQuiz(project, pageId, { ...spec, multi: true, checkMode: 'submit' });
  }

  // 7) 分支情景：决策弹层 + 结局页配置
  const scenario = SCENARIOS[templateId];
  if (scenario) {
    const decisionNode = addModalQuiz(project, scenario.decisionPageId, {
      idBase: scenario.idBase,
      name: scenario.name,
      prefix: scenario.prefix,
      question: scenario.question,
      options: scenario.options,
    });
    const decisionPage = pageOf(project, scenario.decisionPageId);
    if (decisionNode && decisionPage) {
      const config: ScenarioConfig = { role: 'decision' };
      decisionPage.scenario = config;
    }
    for (const [endingPageId, ending] of Object.entries(scenario.endings)) {
      const endingPage = pageOf(project, endingPageId);
      if (!endingPage) continue;
      const config: ScenarioConfig = {
        role: 'ending',
        endingId: ending.endingId,
        endingTitle: ending.endingTitle,
        endingTier: ending.endingTier,
        replayToPageId: scenario.decisionPageId,
      };
      endingPage.scenario = config;
    }
  }

  // 8) 画板与游戏壳节点（以模态弹层追加，覆盖 23 类节点）
  if (templateId === 'pythagoras') {
    addDrawBoardModal(project, 'pyth-ext21-tree', {
      idBase: 'pyth-ext21-drawboard',
      name: '勾股树作图板',
      title: '画出下一级勾股树',
      prompt: '先画出主干三角形，再在两条直角边上各接一个正方形，继续向外生长一层。',
      doneText: '完成作图',
    });
    addGameShellModal(project, 'pyth-ext29-review', {
      idBase: 'pyth-ext29-gameshell',
      name: '勾股数记忆翻牌',
      mode: 'memory',
      title: '勾股数记忆翻牌',
      prompt: '翻开卡片，把同一组勾股数卡片两两配对。',
      rounds: 6,
      roundSec: 0,
      pointsPerHit: 10,
      doneText: '记忆挑战完成',
      symbols: ['3', '4', '5', '6', '8', '10'],
    });
  }
  if (templateId === 'fraction-intro') {
    addDrawBoardModal(project, 'frac-fold', {
      idBase: 'fraction-intro-fold-drawboard',
      name: '分数折法画板',
      title: '画一画你的折法',
      prompt: '用画笔画出把长方形纸片平均分成 4 份的折线，并给其中 1 份涂色。',
      doneText: '完成作图',
    });
  }
  if (templateId === 'english-airport') {
    addGameShellModal(project, 'air-ext-memory', {
      idBase: 'english-airport-memory-shell',
      name: '机场词汇记忆翻牌',
      mode: 'memory',
      title: '机场词汇记忆翻牌',
      prompt: '翻开卡片，把代表同一出行环节的卡片两两配对。',
      rounds: 6,
      roundSec: 0,
      pointsPerHit: 10,
      doneText: '记忆挑战完成',
      symbols: ['✈️', '🧳', '🎫', '🛂', '🔔', '🛍️'],
    });
  }

  // 9) 门禁与检查点试点
  for (const [pageId, gate] of Object.entries(GATES[templateId] ?? {})) {
    const page = pageOf(project, pageId);
    if (page) page.gate = { ...gate, ...(gate.nodeIds ? { nodeIds: [...gate.nodeIds] } : {}) };
  }
  for (const [pageId, list] of Object.entries(CHECKPOINTS[templateId] ?? {})) {
    const page = pageOf(project, pageId);
    if (page) page.checkpoints = list.map((item) => ({ ...item }));
  }

  // 10) 页面原型显式声明
  for (const [pageId, role] of Object.entries(EXPLICIT_ROLES[templateId] ?? {})) {
    const page = pageOf(project, pageId);
    if (page) page.role = role;
  }

  // 11) 打地鼠玩法上报、错题反馈、快问快答限时与思考窗、多选分量判定
  enrichMolePages(project);
  enrichOptionFeedback(project);
  enrichFastQuiz(project);
  enablePartialCredit(project);
}

const TEMPLATE_IDS = new Set([
  'photosynthesis', 'flowpilot', 'annual-review', 'pythagoras', 'poem-mountain-autumn', 'english-airport',
  'optics-lens', 'silk-road', 'water-cycle', 'delivery-sop', 'pulse-3-dashboard', 'tea-consumer-insight',
  'chemistry-neutralization', 'fraction-intro', 'fire-safety', 'flowpilot-quickstart', 'seed-pitch',
  'python-basics', 'editor-onboarding', 'component-gallery', 'quarterly-review', 'ev-charging-research',
  'investment-promotion', 'javascript-dom', 'sql-queries', 'sorting-algorithms', 'live-commerce',
  'ecommerce-service', 'first-aid-cpr', 'financial-statements', 'contract-review', 'lean-manufacturing',
  'tour-guide',
]);

/** 模板互动增强层入口：就地增强并返回同一项目 */
export function applyInteractivityLayers(templateId: string, project: Project): Project {
  if (!TEMPLATE_IDS.has(templateId)) return project;
  applyTemplateLayers(project, templateId);
  return project;
}

/** 供测试检查的增强层常量（只读用途） */
export const INTERACTIVITY_LAYER_IDS = {
  gates: Object.keys(GATES),
  checkpoints: Object.keys(CHECKPOINTS),
  predictModals: Object.keys(PREDICT_MODALS),
  reasonModals: Object.keys(REASON_MODALS),
  multiModals: Object.keys(MULTI_MODALS),
  scenarios: Object.keys(SCENARIOS),
  voteRound1: Object.keys(VOTE_ROUND1),
  predictConvert: Object.keys(PREDICT_CONVERT),
  explicitRoles: Object.keys(EXPLICIT_ROLES),
} as const;

