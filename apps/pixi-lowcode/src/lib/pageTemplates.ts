/**
 * 内置页面版式（19 套）：封面、议程目录、双栏对比、三步时间线、随堂测验、数据看板、课堂小结、结束页，
 * 以及图文案例、金句引用、活动任务、现场投票、讲师介绍、章节过渡、数据来源、互动讨论、
 * 先承诺后揭示（POE）、两轮投票（Vote–Pair–Revote）与出口条（exitTicket）。
 * 版式节点按 1920×1080 设计，再按目标画布宽高比例缩放，适配 1280×720 等不同尺寸且不超出画布。
 */

import { createClipFromPreset } from '@/shared/animationPresets';
import { DEFAULT_QUIZ_BEHAVIOR, createNode, createShapeNode } from '@/shared/defaults';
import type { OverrideOf } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type {
  ButtonNode,
  ButtonStyle,
  FillStyle,
  IconNode,
  SceneNode,
  ShapeKind,
  ShapeNode,
  TextNode,
  TextStyleProps,
} from '@/shared/types';

/** 页面版式元信息：供模板选择面板展示与筛选 */
export interface PageLayoutMeta {
  id: string;
  name: string;
  description: string;
  category: '基础' | '教学' | '汇报' | '互动';
}

/** 内置页面版式列表（共 16 套） */
export const PAGE_LAYOUTS: PageLayoutMeta[] = [
  {
    id: 'cover',
    name: '封面',
    description: '深色渐变主视觉，包含主标题、副标题、说明信息与开始按钮',
    category: '基础',
  },
  {
    id: 'agenda',
    name: '议程目录',
    description: '四个议题卡片纵向排列，适合开场说明汇报结构',
    category: '基础',
  },
  {
    id: 'comparison',
    name: '双栏对比',
    description: '左右方案卡片对比，右侧深色突出推荐方案与核心优势',
    category: '基础',
  },
  {
    id: 'steps',
    name: '三步时间线',
    description: '三张步骤卡片横向排列，展示推进路径与各阶段说明',
    category: '汇报',
  },
  {
    id: 'quiz',
    name: '随堂测验',
    description: '一道三选项选择题与提交按钮，支持即时判分与解析',
    category: '教学',
  },
  {
    id: 'dashboard',
    name: '数据看板',
    description: '三张指标卡搭配趋势图表与渠道明细表格占位',
    category: '汇报',
  },
  {
    id: 'summary',
    name: '课堂小结',
    description: '三张收获卡片与完成度进度条，收束课堂要点',
    category: '教学',
  },
  {
    id: 'ending',
    name: '结束页',
    description: '深色致谢页，包含重新开始按钮与联系方式占位',
    category: '基础',
  },
  {
    id: 'case',
    name: '图文案例',
    description: '左侧主视觉配图卡，右侧三条案例洞察与行动按钮，适合客户故事与项目复盘',
    category: '汇报',
  },
  {
    id: 'quote',
    name: '金句引用',
    description: '深色沉浸背景配超大引文与作者署名，适合章节开篇或观点强调',
    category: '基础',
  },
  {
    id: 'activity',
    name: '活动任务',
    description: '顶部任务横幅搭配三张分组任务卡与成果提交区，适合课堂小组活动',
    category: '教学',
  },
  {
    id: 'poll',
    name: '现场投票',
    description: '四个选项卡片带示例占比条与字母序号，适合现场举手或扫码投票展示',
    category: '互动',
  },
  {
    id: 'speaker',
    name: '讲师介绍',
    description: '左侧深色头像名片，右侧个人简介、三项资历卡片与联系方式',
    category: '汇报',
  },
  {
    id: 'divider',
    name: '章节过渡',
    description: '超大章节编号配分章进度条，适合长课件或汇报的章节切换',
    category: '基础',
  },
  {
    id: 'sources',
    name: '数据来源',
    description: '三张来源卡片加统计口径说明区，适合调研报告附注数据出处',
    category: '汇报',
  },
  {
    id: 'discussion',
    name: '互动讨论',
    description: '中央讨论问题卡配正反观点双栏、讨论规则与开始按钮，适合课堂辩论',
    category: '教学',
  },
  {
    id: 'poe',
    name: '先承诺后揭示',
    description: '预测锁选择题 + 观察对照卡：先写下预测并提交锁定，再揭示现象对照',
    category: '互动',
  },
  {
    id: 'votePair',
    name: '两轮投票',
    description: '第一轮投票隐藏分布 → 讨论倒计时 → 第二轮对比双系列柱状图',
    category: '互动',
  },
  {
    id: 'exitTicket',
    name: '出口条',
    description: '2 道不计分小题 + 信心自评 1–3 + 课后结果卡，适合章末快速反馈',
    category: '教学',
  },
];

/** 逻辑设计坐标（基于 1920×1080 画布） */
interface LogicalRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 画布缩放映射：分别按宽高轴缩放坐标与尺寸，字号取较小比例并限制下限 */
interface LayoutFrame {
  width: number;
  height: number;
  sx: number;
  sy: number;
  fs: number;
  x: (value: number) => number;
  y: (value: number) => number;
  w: (value: number) => number;
  h: (value: number) => number;
  f: (value: number) => number;
}

/** 建立画布缩放映射；非法尺寸回退到 1920×1080 */
function createFrame(canvas: { width: number; height: number }): LayoutFrame {
  const width = canvas && Number.isFinite(canvas.width) && canvas.width > 0 ? canvas.width : 1920;
  const height = canvas && Number.isFinite(canvas.height) && canvas.height > 0 ? canvas.height : 1080;
  const sx = width / 1920;
  const sy = height / 1080;
  const fs = Math.max(0.48, Math.min(sx, sy));
  return {
    width,
    height,
    sx,
    sy,
    fs,
    x: (value: number) => Math.max(0, Math.min(width, Math.round(value * sx))),
    y: (value: number) => Math.max(0, Math.min(height, Math.round(value * sy))),
    w: (value: number) => Math.max(1, Math.min(width, Math.round(value * sx))),
    h: (value: number) => Math.max(1, Math.min(height, Math.round(value * sy))),
    f: (value: number) => Math.max(12, Math.round(value * fs)),
  };
}

/** 把逻辑矩形换算为缩放后的画布矩形，并夹紧在画布范围内 */
function placeBox(frame: LayoutFrame, rect: LogicalRect): { x: number; y: number; width: number; height: number } {
  const width = Math.max(1, Math.min(frame.w(rect.w), frame.width));
  const height = Math.max(1, Math.min(frame.h(rect.h), frame.height));
  const x = Math.max(0, Math.min(frame.width - width, frame.x(rect.x)));
  const y = Math.max(0, Math.min(frame.height - height, frame.y(rect.y)));
  return { x, y, width, height };
}

/** 创建按画布缩放的文本节点 */
function makeText(
  frame: LayoutFrame,
  rect: LogicalRect,
  name: string,
  text: string,
  fontSize: number,
  color: string,
  style: Partial<TextStyleProps> = {},
  extra: OverrideOf<'text'> = {},
): TextNode {
  const box = placeBox(frame, rect);
  return createNode('text', {
    name,
    text,
    ...box,
    ...extra,
    style: { fontSize: frame.f(fontSize), color, ...style },
  });
}

/** 创建按画布缩放的形状节点 */
function makeShape(
  frame: LayoutFrame,
  kind: ShapeKind,
  rect: LogicalRect,
  name: string,
  fill?: Partial<FillStyle>,
  extra: OverrideOf<'shape'> = {},
): ShapeNode {
  const box = placeBox(frame, rect);
  return createShapeNode(kind, box.x, box.y, {
    name,
    width: box.width,
    height: box.height,
    ...(fill ? { fill } : {}),
    ...extra,
  });
}

/** 创建按画布缩放的图标节点 */
function makeIcon(
  frame: LayoutFrame,
  rect: LogicalRect,
  name: string,
  iconName: string,
  color: string,
  extra: OverrideOf<'icon'> = {},
): IconNode {
  const box = placeBox(frame, rect);
  return createNode('icon', {
    name,
    icon: iconName,
    color,
    ...box,
    ...extra,
  });
}

/** 创建按画布缩放的按钮节点，字号随画布比例调整 */
function makeButton(
  frame: LayoutFrame,
  rect: LogicalRect,
  name: string,
  label: string,
  style: Partial<ButtonStyle>,
  extra: OverrideOf<'button'> = {},
): ButtonNode {
  const box = placeBox(frame, rect);
  return createNode('button', {
    name,
    label,
    ...box,
    ...extra,
    style: {
      ...style,
      fontSize: style.fontSize !== undefined ? frame.f(style.fontSize) : frame.f(24),
    },
  });
}

/** 按节点顺序依次追加入场动画；空项表示该节点不加动画 */
function appendEnterAnimations(nodes: SceneNode[], presetIds: (string | null)[]): void {
  let enterCount = 0;
  nodes.forEach((node, index) => {
    const presetId = presetIds[index];
    if (!presetId) return;
    const clip = createClipFromPreset(presetId, {
      existingEnterCount: enterCount,
      textLength: node.type === 'text' ? node.text.length : 0,
    });
    node.animations.push(clip);
    enterCount += 1;
  });
}

// ---------------------------------------------------------------- 封面
function buildCover(frame: LayoutFrame): SceneNode[] {
  const glow = makeShape(
    frame,
    'ellipse',
    { x: 1250, y: 40, w: 620, h: 620 },
    '光晕装饰',
    { type: 'linear', color: '#F4B740', color2: '#FF7A59', angle: 135, opacity: 0.16 },
  );
  const ring = makeShape(
    frame,
    'ellipse',
    { x: 1390, y: 180, w: 360, h: 360 },
    '圆环装饰',
    { type: 'none', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0 },
    { stroke: { color: '#5FD3C4', width: 2, opacity: 0.45 } },
  );
  const accentIcon = makeIcon(frame, { x: 1480, y: 610, w: 132, h: 132 }, '星光装饰', 'sparkles', '#F4B740', {
    strokeWidth: 1.8,
  });
  const bar = makeShape(
    frame,
    'roundRect',
    { x: 152, y: 282, w: 72, h: 8 },
    '标题引导条',
    { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
    { radius: 4 },
  );
  const kicker = makeText(
    frame,
    { x: 252, y: 258, w: 920, h: 46 },
    '栏目说明',
    '2026 年度汇报 · 演示文稿',
    28,
    '#F4B740',
    { fontWeight: 600, letterSpacing: 4, valign: 'middle' },
  );
  const title = makeText(
    frame,
    { x: 152, y: 332, w: 1240, h: 190 },
    '主标题',
    '在这里输入演示标题',
    112,
    '#F7FAF8',
    { fontWeight: 800, lineHeight: 1.15, letterSpacing: 2 },
  );
  const subtitle = makeText(
    frame,
    { x: 156, y: 546, w: 1000, h: 84 },
    '副标题',
    '一句话讲清你的核心主题与价值',
    36,
    '#C9D8D4',
    { fontWeight: 400, lineHeight: 1.5 },
  );
  const divider = makeShape(
    frame,
    'roundRect',
    { x: 158, y: 664, w: 120, h: 5 },
    '标题分隔线',
    { type: 'solid', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0.9 },
    { radius: 3 },
  );
  const meta = makeText(
    frame,
    { x: 158, y: 696, w: 800, h: 48 },
    '汇报信息',
    '汇报人 / 部门 · 2026 年 12 月',
    24,
    '#A9C7B6',
    { fontWeight: 400, letterSpacing: 1, valign: 'middle' },
  );
  const cta = makeButton(
    frame,
    { x: 158, y: 804, w: 264, h: 72 },
    '开始按钮',
    '开始浏览',
    {
      background: '#F4B740',
      hoverBackground: '#FFD166',
      textColor: '#143224',
      fontSize: 26,
      fontWeight: 700,
      radius: 36,
      borderColor: '#F4B740',
      paddingX: 32,
    },
    { icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift' },
  );

  const nodes: SceneNode[] = [
    glow, ring, accentIcon, bar, kicker, title, subtitle, divider, meta, cta,
  ];
  appendEnterAnimations(nodes, [
    null, null, 'zoomIn', 'wipeIn', 'riseIn', 'riseIn', 'fadeIn', 'wipeIn', 'fadeIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 议程目录
function buildAgenda(frame: LayoutFrame): SceneNode[] {
  const accentBar = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 100, w: 10, h: 92 },
    '标题装饰条',
    { type: 'solid', color: '#1D5C54', color2: '#1D5C54', angle: 0, opacity: 1 },
    { radius: 5 },
  );
  const title = makeText(
    frame,
    { x: 154, y: 88, w: 1000, h: 84 },
    '页面标题',
    '议程目录',
    60,
    '#16211F',
    { fontWeight: 700 },
  );

  const items: { no: string; title: string; desc: string }[] = [
    { no: '01', title: '开场与背景', desc: '明确目标、范围与整体节奏' },
    { no: '02', title: '现状与挑战', desc: '关键数据、核心问题与机会点' },
    { no: '03', title: '方案与计划', desc: '解决思路、实施路径与资源安排' },
    { no: '04', title: '总结与行动', desc: '下一步计划、分工与时间节点' },
  ];

  const nodes: SceneNode[] = [accentBar, title];
  items.forEach((item, index) => {
    const cardY = 260 + index * 180;
    const card = makeShape(
      frame,
      'roundRect',
      { x: 120, y: cardY, w: 1680, h: 146 },
      `议程卡片 ${item.no}`,
      {
        type: 'solid',
        color: index % 2 === 0 ? '#FFFFFF' : '#EEF5F2',
        color2: '#EEF5F2',
        angle: 0,
        opacity: 1,
      },
      {
        radius: 24,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 22, offsetX: 0, offsetY: 8, opacity: 0.08 },
      },
    );
    const text = makeText(
      frame,
      { x: 176, y: cardY, w: 1568, h: 146 },
      `议程说明 ${item.no}`,
      `${item.no}  ${item.title}  ·  ${item.desc}`,
      30,
      '#16211F',
      { fontWeight: 600, letterSpacing: 0.5, valign: 'middle' },
      { padding: 24 },
    );
    nodes.push(card, text);
  });

  appendEnterAnimations(nodes, [
    'wipeIn', 'riseIn',
    'slideInLeft', 'fadeIn', 'slideInLeft', 'fadeIn', 'slideInLeft', 'fadeIn', 'slideInLeft', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 双栏对比
function buildComparison(frame: LayoutFrame): SceneNode[] {
  const title = makeText(
    frame,
    { x: 120, y: 84, w: 1000, h: 84 },
    '页面标题',
    '方案对比',
    58,
    '#16211F',
    { fontWeight: 700 },
  );
  const subtitle = makeText(
    frame,
    { x: 122, y: 170, w: 1200, h: 46 },
    '页面副标题',
    '从核心优势与适用场景两个维度，对比两种方案的差异',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );
  const leftCard = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 270, w: 800, h: 680 },
    '方案 A 卡片',
    { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
    {
      radius: 28,
      stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
      shadow: { enabled: true, color: '#14532D', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.09 },
    },
  );
  const rightCard = makeShape(
    frame,
    'roundRect',
    { x: 1000, y: 270, w: 800, h: 680 },
    '方案 B 卡片',
    { type: 'linear', color: '#163330', color2: '#0E1B1C', angle: 135, opacity: 1 },
    {
      radius: 28,
      shadow: { enabled: true, color: '#0E1B1C', blur: 32, offsetX: 0, offsetY: 16, opacity: 0.22 },
    },
  );
  const leftHeading = makeText(
    frame,
    { x: 168, y: 312, w: 700, h: 68 },
    '方案 A 标题',
    '方案 A · 稳健型',
    38,
    '#1D5C54',
    { fontWeight: 700 },
  );
  const rightHeading = makeText(
    frame,
    { x: 1048, y: 312, w: 700, h: 68 },
    '方案 B 标题',
    '方案 B · 推荐',
    38,
    '#F4B740',
    { fontWeight: 700 },
  );
  const leftDivider = makeShape(
    frame,
    'roundRect',
    { x: 168, y: 400, w: 704, h: 2 },
    '方案 A 分隔线',
    { type: 'solid', color: '#E1EAE7', color2: '#E1EAE7', angle: 0, opacity: 1 },
  );
  const rightDivider = makeShape(
    frame,
    'roundRect',
    { x: 1048, y: 400, w: 704, h: 2 },
    '方案 B 分隔线',
    { type: 'solid', color: '#2C4442', color2: '#2C4442', angle: 0, opacity: 1 },
  );
  const leftPoints = makeText(
    frame,
    { x: 168, y: 444, w: 704, h: 440 },
    '方案 A 要点',
    '•  上手门槛低，团队无需额外培训\n•  成本可控，按需灵活扩展\n•  现有流程迁移简单，落地更快\n•  适合稳步推进的常规业务',
    28,
    '#334155',
    { fontWeight: 400, lineHeight: 1.9 },
  );
  const rightPoints = makeText(
    frame,
    { x: 1048, y: 444, w: 704, h: 440 },
    '方案 B 要点',
    '•  自动化程度高，长期提效明显\n•  支持复杂审批与数据联动\n•  预留扩展接口，适配未来增长\n•  适合快速迭代的成长型团队',
    28,
    '#DCEAE6',
    { fontWeight: 400, lineHeight: 1.9 },
  );

  const nodes: SceneNode[] = [
    title, subtitle, leftCard, rightCard, leftHeading, rightHeading, leftDivider, rightDivider, leftPoints, rightPoints,
  ];
  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn', 'slideInLeft', 'slideInRight', 'fadeIn', 'fadeIn', null, null, 'fadeIn', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 三步时间线
function buildSteps(frame: LayoutFrame): SceneNode[] {
  const title = makeText(
    frame,
    { x: 120, y: 84, w: 1000, h: 84 },
    '页面标题',
    '三步推进路径',
    58,
    '#16211F',
    { fontWeight: 700 },
  );

  const steps = [
    {
      no: '01',
      title: '明确目标',
      desc: '梳理演示对象与核心诉求，确定要达成的共识与预期结果。',
      color: '#1D5C54',
    },
    {
      no: '02',
      title: '拆解方案',
      desc: '把目标拆成可执行的步骤与里程碑，明确分工、资源与时间节点。',
      color: '#257de0',
    },
    {
      no: '03',
      title: '复盘迭代',
      desc: '收集反馈与数据，总结有效做法与待改进项，持续优化后续行动。',
      color: '#FF7A59',
    },
  ];

  const nodes: SceneNode[] = [title];
  steps.forEach((step, index) => {
    const cardX = 120 + index * 600;
    const card = makeShape(
      frame,
      'roundRect',
      { x: cardX, y: 300, w: 480, h: 560 },
      `步骤卡片 ${step.no}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 28,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: step.color, blur: 26, offsetX: 0, offsetY: 12, opacity: 0.1 },
      },
    );
    const heading = makeText(
      frame,
      { x: cardX + 44, y: 370, w: 392, h: 64 },
      `步骤标题 ${step.no}`,
      `${step.no}  ${step.title}`,
      38,
      step.color,
      { fontWeight: 700 },
    );
    const desc = makeText(
      frame,
      { x: cardX + 44, y: 462, w: 392, h: 320 },
      `步骤说明 ${step.no}`,
      step.desc,
      26,
      '#4A5B57',
      { fontWeight: 400, lineHeight: 1.8 },
    );
    nodes.push(card, heading, desc);
  });

  appendEnterAnimations(nodes, [
    'riseIn',
    'riseIn', 'fadeIn', 'fadeIn',
    'riseIn', 'fadeIn', 'fadeIn',
    'riseIn', 'fadeIn', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 随堂测验
function buildQuiz(frame: LayoutFrame): SceneNode[] {
  const decoEllipse = makeShape(
    frame,
    'ellipse',
    { x: 1500, y: 20, w: 360, h: 360 },
    '背景光斑装饰',
    { type: 'linear', color: '#5FD3C4', color2: '#E8F0EC', angle: 135, opacity: 0.45 },
  );
  const decoCircle = makeShape(
    frame,
    'ellipse',
    { x: 1460, y: 150, w: 84, h: 84 },
    '金色圆点装饰',
    { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 0.9 },
  );
  const decoIcon = makeIcon(frame, { x: 1620, y: 108, w: 150, h: 150 }, '灯泡装饰图标', 'lightbulb', '#1D5C54', {
    strokeWidth: 1.8,
  });
  const title = makeText(
    frame,
    { x: 120, y: 88, w: 900, h: 80 },
    '页面标题',
    '随堂测验',
    56,
    '#16211F',
    { fontWeight: 700 },
  );
  const subtitle = makeText(
    frame,
    { x: 122, y: 174, w: 1000, h: 44 },
    '页面副标题',
    '检验一下刚才的学习成果，选择正确答案后提交',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  const quizBox = placeBox(frame, { x: 300, y: 250, w: 1320, h: 540 });
  const quiz = createNode('quizChoice', {
    name: '随堂测验题',
    ...quizBox,
    prefix: '随堂练习',
    question: '下面哪一项最符合本节课的核心结论？',
    options: [
      { id: createId('opt'), text: '选项一：贴合核心概念的正确描述', correct: true },
      { id: createId('opt'), text: '选项二：容易混淆的干扰描述', correct: false },
      { id: createId('opt'), text: '选项三：与主题相关的延伸描述', correct: false },
    ],
    multi: false,
    checkMode: 'submit',
    explanation: '结合本节课的要点，选项一完整概括了核心结论。',
    correctText: '回答正确！',
    wrongText: '再想一想，回顾一下刚才的重点。',
    variableName: '',
    style: {
      questionSize: frame.f(28),
      fontSize: frame.f(22),
    },
  });

  const submit = makeButton(
    frame,
    { x: 780, y: 838, w: 360, h: 72 },
    '提交答案按钮',
    '提交答案',
    {
      background: '#1D5C54',
      hoverBackground: '#26786D',
      textColor: '#FFFFFF',
      fontSize: 28,
      fontWeight: 600,
      radius: 36,
      borderColor: '#1D5C54',
      paddingX: 36,
    },
    { icon: 'check', iconPosition: 'left', hoverEffect: 'lift' },
  );
  const hint = makeText(
    frame,
    { x: 360, y: 930, w: 1200, h: 44 },
    '作答提示',
    '选择你认为正确的选项，点击提交查看解析',
    22,
    '#7A8A86',
    { fontWeight: 400, align: 'center', valign: 'middle' },
  );

  const nodes: SceneNode[] = [decoEllipse, decoCircle, decoIcon, title, subtitle, quiz, submit, hint];
  appendEnterAnimations(nodes, [
    null, null, 'zoomIn', 'riseIn', 'fadeIn', 'riseIn', 'zoomIn', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 数据看板
function buildDashboard(frame: LayoutFrame): SceneNode[] {
  const title = makeText(
    frame,
    { x: 120, y: 72, w: 900, h: 76 },
    '页面标题',
    '数据看板',
    52,
    '#16211F',
    { fontWeight: 700 },
  );
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1000, h: 40 },
    '页面副标题',
    '核心指标 · 趋势与明细一屏掌握',
    24,
    '#5B6B67',
    { fontWeight: 400 },
  );

  const kpis = [
    { value: '1,286', unit: '万元', label: '年度营收', note: '同比增长 18%', bg: '#EAF2EF', border: '#D5E7E1' },
    { value: '92', unit: '%', label: '客户续约率', note: '高于目标 7 个百分点', bg: '#FDF3D9', border: '#F1DFB2' },
    { value: '4.8', unit: '/ 5', label: '客户满意度', note: '较去年提升 0.3', bg: '#FFE9E2', border: '#F7D2C6' },
  ];

  const nodes: SceneNode[] = [title, subtitle];
  kpis.forEach((kpi, index) => {
    const cardX = 120 + index * 580;
    const card = makeShape(
      frame,
      'roundRect',
      { x: cardX, y: 208, w: 520, h: 156 },
      `指标卡 ${kpi.label}`,
      { type: 'solid', color: kpi.bg, color2: kpi.bg, angle: 0, opacity: 1 },
      {
        radius: 24,
        stroke: { color: kpi.border, width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 18, offsetX: 0, offsetY: 8, opacity: 0.07 },
      },
    );
    const text = makeText(
      frame,
      { x: cardX + 40, y: 224, w: 440, h: 124 },
      `指标文本 ${kpi.label}`,
      `${kpi.value} ${kpi.unit}\n${kpi.label} · ${kpi.note}`,
      30,
      '#16211F',
      { fontWeight: 700, lineHeight: 1.7, valign: 'middle' },
    );
    nodes.push(card, text);
  });

  const chartBox = placeBox(frame, { x: 120, y: 396, w: 1080, h: 540 });
  const chart = createNode('chart', {
    name: '月度趋势图表',
    ...chartBox,
    chartType: 'bar',
    title: '月度业务趋势',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [
      { name: '线上渠道', values: [42, 55, 48, 62, 70, 78], color: '' },
      { name: '线下渠道', values: [28, 32, 36, 34, 40, 45], color: '' },
    ],
    options: {
      palette: [...CHART_PALETTE],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
    },
  });

  const tableBox = placeBox(frame, { x: 1230, y: 396, w: 570, h: 540 });
  const table = createNode('table', {
    name: '渠道明细表格',
    ...tableBox,
    columns: ['渠道', '本月', '环比'],
    rows: [
      ['线上商城', '128 万', '+16%'],
      ['线下门店', '96 万', '+8%'],
      ['分销渠道', '74 万', '+12%'],
      ['直播带货', '62 万', '+24%'],
      ['会员复购', '58 万', '+9%'],
      ['其他收入', '31 万', '-3%'],
    ],
    columnWeights: [1.5, 1, 0.9],
  });

  nodes.push(chart, table);
  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn',
    'riseIn', 'fadeIn', 'riseIn', 'fadeIn', 'riseIn', 'fadeIn',
    'chartReveal', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 课堂小结
function buildSummary(frame: LayoutFrame): SceneNode[] {
  const title = makeText(
    frame,
    { x: 120, y: 84, w: 900, h: 84 },
    '页面标题',
    '课堂小结',
    58,
    '#16211F',
    { fontWeight: 700 },
  );
  const subtitle = makeText(
    frame,
    { x: 122, y: 170, w: 1100, h: 44 },
    '页面副标题',
    '回顾本节课的三个关键收获，用自己的话复述一遍',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  const cards = [
    {
      name: '小结卡片 01',
      text: '01  核心概念\n\n理解定义与关键条件，\n能用自己的话复述要点。',
      bg: '#FFFFFF',
    },
    {
      name: '小结卡片 02',
      text: '02  方法步骤\n\n按「观察 → 分析 → 总结」\n三步完成问题拆解。',
      bg: '#F1F7F4',
    },
    {
      name: '小结卡片 03',
      text: '03  实践应用\n\n把知识迁移到新的情境，\n完成课后练习加以巩固。',
      bg: '#FFFFFF',
    },
  ];

  const nodes: SceneNode[] = [title, subtitle];
  cards.forEach((item, index) => {
    const cardX = 120 + index * 580;
    const card = makeShape(
      frame,
      'roundRect',
      { x: cardX, y: 272, w: 520, h: 420 },
      item.name,
      { type: 'solid', color: item.bg, color2: item.bg, angle: 0, opacity: 1 },
      {
        radius: 26,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.08 },
      },
    );
    const text = makeText(
      frame,
      { x: cardX + 44, y: 332, w: 432, h: 300 },
      `${item.name}内容`,
      item.text,
      28,
      '#16211F',
      { fontWeight: 600, lineHeight: 1.75 },
    );
    nodes.push(card, text);
  });

  const progressBox = placeBox(frame, { x: 120, y: 752, w: 1680, h: 36 });
  const progress = createNode('progress', {
    name: '学习完成度进度条',
    ...progressBox,
    value: 100,
    showLabel: true,
    labelPosition: 'right',
    fontSize: frame.f(22),
    trackColor: '#E3EBE8',
    fillColor: '#1D5C54',
    fillColor2: '#5FD3C4',
  });
  const footer = makeText(
    frame,
    { x: 120, y: 826, w: 1560, h: 52 },
    '课后提示',
    '记住要点，完成课后练习，并尝试用自己的话讲给同伴听。',
    28,
    '#5B6B67',
    { fontWeight: 400, valign: 'middle' },
  );

  nodes.push(progress, footer);
  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn',
    'riseIn', 'fadeIn', 'riseIn', 'fadeIn', 'riseIn', 'fadeIn',
    'barFill', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 结束页
function buildEnding(frame: LayoutFrame): SceneNode[] {
  const glow = makeShape(
    frame,
    'ellipse',
    { x: 560, y: 20, w: 800, h: 800 },
    '背景光晕',
    { type: 'linear', color: '#F4B740', color2: '#FF7A59', angle: 135, opacity: 0.12 },
  );
  const ring = makeShape(
    frame,
    'ellipse',
    { x: 740, y: 150, w: 440, h: 440 },
    '圆环装饰',
    { type: 'none', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0 },
    { stroke: { color: '#5FD3C4', width: 2, opacity: 0.35 } },
  );
  const sparkles = makeIcon(frame, { x: 900, y: 310, w: 120, h: 120 }, '中心星光装饰', 'sparkles', '#F4B740', {
    strokeWidth: 1.8,
  });
  const leftStar = makeIcon(frame, { x: 500, y: 430, w: 64, h: 64 }, '左侧星形装饰', 'star', '#F4B740', {
    strokeWidth: 1.6,
    opacity: 0.72,
  });
  const rightStar = makeIcon(frame, { x: 1356, y: 430, w: 64, h: 64 }, '右侧星形装饰', 'star', '#F4B740', {
    strokeWidth: 1.6,
    opacity: 0.72,
  });
  const title = makeText(
    frame,
    { x: 360, y: 470, w: 1200, h: 150 },
    '致谢标题',
    '感谢观看',
    96,
    '#F7FAF8',
    { fontWeight: 800, align: 'center', valign: 'middle', letterSpacing: 4 },
  );
  const subtitle = makeText(
    frame,
    { x: 460, y: 628, w: 1000, h: 58 },
    '致谢副标题',
    '期待与你的下一次分享',
    32,
    '#C9D8D4',
    { fontWeight: 400, align: 'center', valign: 'middle', letterSpacing: 2 },
  );
  const divider = makeShape(
    frame,
    'roundRect',
    { x: 920, y: 710, w: 80, h: 6 },
    '标题分隔线',
    { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
    { radius: 3 },
  );
  const meta = makeText(
    frame,
    { x: 510, y: 744, w: 900, h: 44 },
    '联系方式',
    '汇报人 / 部门 · 联系方式',
    24,
    '#A9C7B6',
    { fontWeight: 400, align: 'center', valign: 'middle' },
  );
  const restart = makeButton(
    frame,
    { x: 810, y: 836, w: 300, h: 72 },
    '重新开始按钮',
    '重新开始',
    {
      background: '#F4B740',
      hoverBackground: '#FFD166',
      textColor: '#143224',
      fontSize: 28,
      fontWeight: 700,
      radius: 36,
      borderColor: '#F4B740',
      paddingX: 36,
    },
    { icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift' },
  );
  // 点击重新开始回到第一页
  restart.interactions.push({
    id: createId('i'),
    event: 'click',
    actions: [{ id: createId('ac'), type: 'gotoPage', mode: 'first' }],
    condition: null,
    enabled: true,
  });

  const nodes: SceneNode[] = [glow, ring, sparkles, leftStar, rightStar, title, subtitle, divider, meta, restart];
  appendEnterAnimations(nodes, [
    null, null, 'zoomIn', 'zoomIn', 'zoomIn', 'riseIn', 'fadeIn', 'wipeIn', 'fadeIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 图文案例
function buildCase(frame: LayoutFrame): SceneNode[] {
  const accentBar = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 84, w: 10, h: 76 },
    '标题装饰条',
    { type: 'solid', color: '#1D5C54', color2: '#1D5C54', angle: 0, opacity: 1 },
    { radius: 5 },
  );
  const title = makeText(frame, { x: 154, y: 72, w: 900, h: 72 }, '页面标题', '图文案例', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 156, y: 146, w: 1100, h: 40 },
    '页面副标题',
    '用一个真实场景讲清问题、做法与结果',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  // 左侧主视觉卡片：渐变背景 + 大图标 + 图片说明占位
  const visual = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 218, w: 760, h: 736 },
    '案例主视觉卡片',
    { type: 'linear', color: '#17594F', color2: '#2F8F7F', angle: 140, opacity: 1 },
    {
      radius: 32,
      stroke: { color: '#3FA391', width: 1.5, opacity: 0.6 },
      shadow: { enabled: true, color: '#0F352F', blur: 30, offsetX: 0, offsetY: 16, opacity: 0.18 },
    },
  );
  const visualRing = makeShape(
    frame,
    'ellipse',
    { x: 360, y: 300, w: 280, h: 280 },
    '主视觉圆环装饰',
    { type: 'none', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 0 },
    { stroke: { color: '#F4B740', width: 2, opacity: 0.4 } },
  );
  const visualIcon = makeIcon(frame, { x: 420, y: 360, w: 160, h: 160 }, '案例主视觉图标', 'briefcase', '#F4B740', {
    strokeWidth: 1.8,
  });
  const visualTag = makeText(
    frame,
    { x: 176, y: 252, w: 300, h: 44 },
    '主视觉标签',
    '客户案例 · 零售行业',
    22,
    '#D4F0E8',
    { fontWeight: 600, letterSpacing: 2 },
  );
  const visualCaption = makeText(
    frame,
    { x: 180, y: 660, w: 640, h: 200 },
    '主视觉说明',
    '在这里替换为项目截图或配图\n配图下方保留一句图片说明，帮助观众快速理解画面重点',
    28,
    '#F2FBF7',
    { fontWeight: 500, lineHeight: 1.7 },
  );

  // 右侧三条案例洞察
  const insights = [
    { no: '01', title: '业务挑战', desc: '一句话描述客户遇到的核心问题与背景', color: '#E4572E', bg: '#FFF1EA' },
    { no: '02', title: '解决方案', desc: '概括采取的关键动作、方法与协作方式', color: '#1D5C54', bg: '#EAF2EF' },
    { no: '03', title: '交付结果', desc: '用一到两个量化指标说明最终成效', color: '#B7791F', bg: '#FDF3D9' },
  ];
  const nodes: SceneNode[] = [accentBar, title, subtitle, visual, visualRing, visualIcon, visualTag, visualCaption];
  insights.forEach((item, index) => {
    const cardY = 218 + index * 210;
    const card = makeShape(
      frame,
      'roundRect',
      { x: 920, y: cardY, w: 880, h: 180 },
      `案例洞察卡片 ${item.no}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 24,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.07 },
      },
    );
    const badge = makeShape(
      frame,
      'roundRect',
      { x: 952, y: cardY + 40, w: 100, h: 100 },
      `案例序号底块 ${item.no}`,
      { type: 'solid', color: item.bg, color2: item.bg, angle: 0, opacity: 1 },
      { radius: 22 },
    );
    const no = makeText(
      frame,
      { x: 952, y: cardY + 40, w: 100, h: 100 },
      `案例序号 ${item.no}`,
      item.no,
      34,
      item.color,
      { fontWeight: 800, align: 'center', valign: 'middle' },
    );
    const content = makeText(
      frame,
      { x: 1084, y: cardY + 30, w: 680, h: 120 },
      `案例洞察文字 ${item.no}`,
      `${item.title}\n${item.desc}`,
      28,
      '#16211F',
      { fontWeight: 600, lineHeight: 1.7, valign: 'middle' },
    );
    nodes.push(card, badge, no, content);
  });

  const cta = makeButton(
    frame,
    { x: 1460, y: 872, w: 340, h: 76 },
    '查看详情按钮',
    '查看完整案例',
    {
      background: '#1D5C54',
      hoverBackground: '#26786D',
      textColor: '#FFFFFF',
      fontSize: 26,
      fontWeight: 600,
      radius: 38,
      borderColor: '#1D5C54',
      paddingX: 32,
    },
    { icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift' },
  );
  nodes.push(cta);

  appendEnterAnimations(nodes, [
    'wipeIn', 'riseIn', 'fadeIn',
    'fadeIn', null, 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 金句引用
function buildQuote(frame: LayoutFrame): SceneNode[] {
  const bg = makeShape(
    frame,
    'rect',
    { x: 0, y: 0, w: 1920, h: 1080 },
    '深色背景',
    { type: 'linear', color: '#10231F', color2: '#1D3B35', angle: 145, opacity: 1 },
  );
  const glow = makeShape(
    frame,
    'ellipse',
    { x: 1180, y: -140, w: 780, h: 780 },
    '暖色光晕装饰',
    { type: 'linear', color: '#F4B740', color2: '#E4572E', angle: 135, opacity: 0.14 },
  );
  const ring = makeShape(
    frame,
    'ellipse',
    { x: 120, y: 620, w: 360, h: 360 },
    '圆环装饰',
    { type: 'none', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0 },
    { stroke: { color: '#5FD3C4', width: 2, opacity: 0.28 } },
  );
  const mark = makeText(
    frame,
    { x: 170, y: 90, w: 320, h: 340 },
    '引号装饰',
    '“',
    280,
    '#F4B740',
    { fontWeight: 800, fontFamily: SERIF_FONT, align: 'center', valign: 'middle' },
    { opacity: 0.32 },
  );
  const quote = makeText(
    frame,
    { x: 300, y: 268, w: 1320, h: 400 },
    '金句正文',
    '把复杂的内容讲简单，\n把重要的观点讲动人。',
    68,
    '#F7FAF8',
    { fontWeight: 700, lineHeight: 1.5, fontFamily: SERIF_FONT, align: 'left', valign: 'middle' },
  );
  const divider = makeShape(
    frame,
    'roundRect',
    { x: 304, y: 706, w: 96, h: 6 },
    '署名分隔线',
    { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
    { radius: 3 },
  );
  const author = makeText(frame, { x: 304, y: 742, w: 900, h: 58 }, '引用作者', '—— 引用作者 / 职位', 30, '#C9D8D4', { fontWeight: 600, valign: 'middle' });
  const source = makeText(frame, { x: 304, y: 806, w: 900, h: 44 }, '出处说明', '出处：《书名或演讲名称》', 24, '#9FB8B0', { fontWeight: 400, valign: 'middle' });
  const star = makeIcon(frame, { x: 1580, y: 836, w: 64, h: 64 }, '星形装饰', 'star', '#F4B740', { strokeWidth: 1.6, opacity: 0.72 });
  const sparkle = makeIcon(frame, { x: 1450, y: 250, w: 76, h: 76 }, '星光装饰', 'sparkles', '#5FD3C4', { strokeWidth: 1.6, opacity: 0.7 });

  const nodes: SceneNode[] = [bg, glow, ring, mark, quote, divider, author, source, star, sparkle];
  appendEnterAnimations(nodes, [
    null, null, null, 'fadeIn', 'riseIn', 'wipeIn', 'fadeIn', 'fadeIn', 'zoomIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 活动任务
function buildActivity(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 900, h: 76 }, '页面标题', '课堂活动', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1100, h: 40 },
    '页面副标题',
    '明确任务、分工与时间，让每位同学都有事可做',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  // 顶部任务横幅
  const banner = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 212, w: 1680, h: 146 },
    '活动任务横幅',
    { type: 'linear', color: '#17594F', color2: '#2B8475', angle: 120, opacity: 1 },
    { radius: 28, shadow: { enabled: true, color: '#0F352F', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.16 } },
  );
  const bannerIcon = makeIcon(frame, { x: 164, y: 250, w: 72, h: 72 }, '活动图标', 'users', '#F4B740', { strokeWidth: 1.8 });
  const bannerTitle = makeText(
    frame,
    { x: 264, y: 230, w: 1460, h: 56 },
    '活动主题',
    '小组合作：用 5 分钟完成一次观点碰撞',
    36,
    '#F7FAF8',
    { fontWeight: 700, valign: 'middle' },
  );
  const bannerDesc = makeText(
    frame,
    { x: 264, y: 286, w: 1460, h: 46 },
    '活动说明',
    '四人一组，阅读材料后围绕核心问题讨论，并在白板上写下小组结论。',
    24,
    '#CFE9E1',
    { fontWeight: 400, valign: 'middle' },
  );

  const tasks = [
    { no: '01', title: '明确任务', desc: '读题并圈出关键词\n确认小组要解决的问题', time: '1 分钟', icon: 'target', color: '#1D5C54', bg: '#EAF2EF' },
    { no: '02', title: '分工讨论', desc: '记录员、发言人、计时员\n每人至少贡献一条观点', time: '3 分钟', icon: 'message', color: '#B7791F', bg: '#FDF3D9' },
    { no: '03', title: '展示成果', desc: '小组代表用 1 分钟汇报\n其他小组补充或提问', time: '1 分钟', icon: 'flag', color: '#C2452D', bg: '#FFF1EA' },
  ];
  const nodes: SceneNode[] = [title, subtitle, banner, bannerIcon, bannerTitle, bannerDesc];
  tasks.forEach((task, index) => {
    const cardX = 120 + index * 580;
    const card = makeShape(
      frame,
      'roundRect',
      { x: cardX, y: 398, w: 520, h: 442 },
      `活动任务卡片 ${task.no}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 26,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 22, offsetX: 0, offsetY: 10, opacity: 0.08 },
      },
    );
    const badge = makeShape(
      frame,
      'roundRect',
      { x: cardX + 36, y: 434, w: 84, h: 84 },
      `活动序号底块 ${task.no}`,
      { type: 'solid', color: task.bg, color2: task.bg, angle: 0, opacity: 1 },
      { radius: 22 },
    );
    const no = makeText(
      frame,
      { x: cardX + 36, y: 434, w: 84, h: 84 },
      `活动序号 ${task.no}`,
      task.no,
      28,
      task.color,
      { fontWeight: 800, align: 'center', valign: 'middle' },
    );
    const icon = makeIcon(frame, { x: cardX + 392, y: 438, w: 72, h: 72 }, `活动图标 ${task.no}`, task.icon, task.color, { strokeWidth: 1.8 });
    const name = makeText(
      frame,
      { x: cardX + 40, y: 544, w: 440, h: 58 },
      `活动标题 ${task.no}`,
      task.title,
      32,
      '#16211F',
      { fontWeight: 700, valign: 'middle' },
    );
    const desc = makeText(
      frame,
      { x: cardX + 40, y: 612, w: 440, h: 120 },
      `活动说明 ${task.no}`,
      task.desc,
      25,
      '#4A5A56',
      { fontWeight: 400, lineHeight: 1.7, valign: 'top' },
    );
    const pill = makeShape(
      frame,
      'roundRect',
      { x: cardX + 40, y: 748, w: 150, h: 48 },
      `活动时间标签底块 ${task.no}`,
      { type: 'solid', color: task.bg, color2: task.bg, angle: 0, opacity: 1 },
      { radius: 24 },
    );
    const time = makeText(
      frame,
      { x: cardX + 40, y: 748, w: 150, h: 48 },
      `活动时间 ${task.no}`,
      task.time,
      22,
      task.color,
      { fontWeight: 600, align: 'center', valign: 'middle' },
    );
    nodes.push(card, badge, no, icon, name, desc, pill, time);
  });

  // 底部成果提交区
  const output = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 872, w: 1680, h: 116 },
    '成果提交区',
    { type: 'solid', color: '#F7F3EA', color2: '#F7F3EA', angle: 0, opacity: 1 },
    { radius: 24, stroke: { color: '#E8DDC7', width: 1.5, opacity: 1 } },
  );
  const outputIcon = makeIcon(frame, { x: 160, y: 898, w: 60, h: 60 }, '成果图标', 'edit', '#B7791F', { strokeWidth: 1.8 });
  const outputText = makeText(
    frame,
    { x: 244, y: 886, w: 1120, h: 88 },
    '成果提交说明',
    '成果提交：每组把结论写在卡片上并贴到白板，注明组名与关键词',
    26,
    '#4A3B1F',
    { fontWeight: 500, valign: 'middle' },
  );
  const startBtn = makeButton(
    frame,
    { x: 1420, y: 890, w: 340, h: 80 },
    '开始活动按钮',
    '开始活动',
    {
      background: '#1D5C54',
      hoverBackground: '#26786D',
      textColor: '#FFFFFF',
      fontSize: 28,
      fontWeight: 600,
      radius: 40,
      borderColor: '#1D5C54',
      paddingX: 36,
    },
    { icon: 'play', iconPosition: 'left', hoverEffect: 'lift' },
  );
  nodes.push(output, outputIcon, outputText, startBtn);

  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn', 'fadeIn', 'zoomIn', 'riseIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'fadeIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 现场投票
function buildPoll(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 900, h: 76 }, '页面标题', '现场投票', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1100, h: 40 },
    '页面副标题',
    '请观众举手或扫码选择，投票结束后替换为真实占比',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );
  const question = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 210, w: 1680, h: 104 },
    '投票问题底块',
    { type: 'linear', color: '#1D5C54', color2: '#2B8475', angle: 120, opacity: 1 },
    { radius: 24 },
  );
  const questionIcon = makeIcon(frame, { x: 160, y: 234, w: 56, h: 56 }, '投票图标', 'thumbsUp', '#F4B740', { strokeWidth: 1.8 });
  const questionText = makeText(
    frame,
    { x: 240, y: 222, w: 1500, h: 80 },
    '投票问题',
    '你最期待下一阶段优先推进哪一项？',
    34,
    '#F7FAF8',
    { fontWeight: 700, valign: 'middle' },
  );

  const options = [
    { key: 'A', text: '选项一：填写你的第一个投票选项', percent: 42, color: '#1D5C54', bg: '#EAF2EF', bar: '#3E8F83' },
    { key: 'B', text: '选项二：填写第二个投票选项', percent: 28, color: '#B7791F', bg: '#FDF3D9', bar: '#E0A62F' },
    { key: 'C', text: '选项三：填写第三个投票选项', percent: 18, color: '#C2452D', bg: '#FFF1EA', bar: '#E46B50' },
    { key: 'D', text: '选项四：填写第四个投票选项', percent: 12, color: '#3A4C8C', bg: '#EEF1FB', bar: '#6173B7' },
  ];
  const nodes: SceneNode[] = [title, subtitle, question, questionIcon, questionText];
  options.forEach((option, index) => {
    const rowY = 346 + index * 132;
    const card = makeShape(
      frame,
      'roundRect',
      { x: 180, y: rowY, w: 1560, h: 108 },
      `投票选项卡片 ${option.key}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 24,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.06 },
      },
    );
    const badge = makeShape(
      frame,
      'ellipse',
      { x: 212, y: rowY + 22, w: 64, h: 64 },
      `选项序号底块 ${option.key}`,
      { type: 'solid', color: option.bg, color2: option.bg, angle: 0, opacity: 1 },
    );
    const keyText = makeText(
      frame,
      { x: 212, y: rowY + 22, w: 64, h: 64 },
      `选项序号 ${option.key}`,
      option.key,
      28,
      option.color,
      { fontWeight: 800, align: 'center', valign: 'middle' },
    );
    const label = makeText(
      frame,
      { x: 304, y: rowY + 16, w: 900, h: 76 },
      `选项文字 ${option.key}`,
      option.text,
      28,
      '#16211F',
      { fontWeight: 600, valign: 'middle' },
    );
    const track = makeShape(
      frame,
      'roundRect',
      { x: 1220, y: rowY + 44, w: 320, h: 20 },
      `占比轨道 ${option.key}`,
      { type: 'solid', color: '#EDF2F0', color2: '#EDF2F0', angle: 0, opacity: 1 },
      { radius: 10 },
    );
    const fill = makeShape(
      frame,
      'roundRect',
      { x: 1220, y: rowY + 44, w: Math.round(320 * (option.percent / 100)), h: 20 },
      `占比填充 ${option.key}`,
      { type: 'solid', color: option.bar, color2: option.bar, angle: 0, opacity: 1 },
      { radius: 10 },
    );
    const percent = makeText(
      frame,
      { x: 1584, y: rowY + 16, w: 120, h: 76 },
      `占比数值 ${option.key}`,
      `${option.percent}%`,
      30,
      option.color,
      { fontWeight: 800, align: 'right', valign: 'middle' },
    );
    nodes.push(card, badge, keyText, label, track, fill, percent);
  });

  const hint = makeText(
    frame,
    { x: 180, y: 886, w: 1120, h: 48 },
    '投票提示',
    '提示：占比为演示数据，可在属性面板中替换；也可使用「选择题」组件实时统计。',
    22,
    '#7A8A86',
    { fontWeight: 400, valign: 'middle' },
  );
  const revealBtn = makeButton(
    frame,
    { x: 1400, y: 868, w: 340, h: 76 },
    '查看结果按钮',
    '查看实时结果',
    {
      background: '#1D5C54',
      hoverBackground: '#26786D',
      textColor: '#FFFFFF',
      fontSize: 26,
      fontWeight: 600,
      radius: 38,
      borderColor: '#1D5C54',
      paddingX: 32,
    },
    { icon: 'chartBar', iconPosition: 'left', hoverEffect: 'lift' },
  );
  nodes.push(hint, revealBtn);

  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn', 'fadeIn', 'zoomIn', 'riseIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'wipeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'wipeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'wipeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn', 'wipeIn', 'fadeIn',
    'fadeIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 讲师介绍
function buildSpeaker(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 900, h: 76 }, '页面标题', '讲师介绍', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1100, h: 40 },
    '页面副标题',
    '用三句话建立信任：他是谁、做过什么、能带来什么',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  // 左侧深色名片
  const card = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 218, w: 720, h: 740 },
    '讲师名片底块',
    { type: 'linear', color: '#143C36', color2: '#286E63', angle: 150, opacity: 1 },
    {
      radius: 32,
      stroke: { color: '#3FA391', width: 1.5, opacity: 0.5 },
      shadow: { enabled: true, color: '#0F352F', blur: 28, offsetX: 0, offsetY: 14, opacity: 0.18 },
    },
  );
  const avatarRing = makeShape(
    frame,
    'ellipse',
    { x: 292, y: 292, w: 376, h: 376 },
    '头像外圈装饰',
    { type: 'none', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 0 },
    { stroke: { color: '#F4B740', width: 3, opacity: 0.5 } },
  );
  const avatarBg = makeShape(
    frame,
    'ellipse',
    { x: 332, y: 332, w: 296, h: 296 },
    '头像底块',
    { type: 'solid', color: '#24685D', color2: '#24685D', angle: 0, opacity: 1 },
  );
  const avatarIcon = makeIcon(frame, { x: 420, y: 412, w: 120, h: 120 }, '头像图标', 'user', '#F4B740', { strokeWidth: 1.6 });
  const name = makeText(frame, { x: 164, y: 704, w: 632, h: 76 }, '讲师姓名', '讲师姓名', 44, '#F7FAF8', { fontWeight: 800, align: 'center', valign: 'middle' });
  const role = makeText(
    frame,
    { x: 164, y: 782, w: 632, h: 48 },
    '讲师职位',
    '职位 / 机构名称',
    26,
    '#C9E4DC',
    { fontWeight: 500, align: 'center', valign: 'middle' },
  );
  const tags = ['课程设计', '项目实战', '教学创新'];
  const nodes: SceneNode[] = [title, subtitle, card, avatarRing, avatarBg, avatarIcon, name, role];
  tags.forEach((tag, index) => {
    const pillW = 170;
    const pillX = 186 + index * 204;
    const pill = makeShape(
      frame,
      'roundRect',
      { x: pillX, y: 864, w: pillW, h: 46 },
      `讲师标签底块 ${index + 1}`,
      { type: 'solid', color: '#2C766A', color2: '#2C766A', angle: 0, opacity: 1 },
      { radius: 23 },
    );
    const text = makeText(
      frame,
      { x: pillX, y: 864, w: pillW, h: 46 },
      `讲师标签 ${index + 1}`,
      tag,
      20,
      '#EAF7F3',
      { fontWeight: 500, align: 'center', valign: 'middle' },
    );
    nodes.push(pill, text);
  });

  // 右侧简介与三项资历
  const intro = makeText(
    frame,
    { x: 900, y: 218, w: 900, h: 140 },
    '讲师简介',
    '用 3～4 行介绍讲师的核心经历、研究方向与教学风格，突出与本次主题相关的专业背景。',
    26,
    '#3D4D49',
    { fontWeight: 400, lineHeight: 1.7, valign: 'top' },
  );
  nodes.push(intro);

  const credentials = [
    { icon: 'trophy', title: '代表成果', desc: '例如：主导完成 X 个项目，获得 Y 项荣誉', color: '#B7791F', bg: '#FDF3D9' },
    { icon: 'book', title: '著作 / 课程', desc: '例如：出版专著或开发课程，覆盖 N 名学员', color: '#1D5C54', bg: '#EAF2EF' },
    { icon: 'users', title: '行业影响', desc: '例如：担任行业协会职务或受邀演讲经历', color: '#C2452D', bg: '#FFF1EA' },
  ];
  credentials.forEach((item, index) => {
    const cardY = 386 + index * 170;
    const c = makeShape(
      frame,
      'roundRect',
      { x: 900, y: cardY, w: 900, h: 146 },
      `资历卡片 ${index + 1}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 24,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.07 },
      },
    );
    const iBg = makeShape(
      frame,
      'roundRect',
      { x: 932, y: cardY + 35, w: 76, h: 76 },
      `资历图标底块 ${index + 1}`,
      { type: 'solid', color: item.bg, color2: item.bg, angle: 0, opacity: 1 },
      { radius: 20 },
    );
    const ic = makeIcon(frame, { x: 950, y: cardY + 53, w: 40, h: 40 }, `资历图标 ${index + 1}`, item.icon, item.color, { strokeWidth: 1.8 });
    const text = makeText(
      frame,
      { x: 1042, y: cardY + 20, w: 720, h: 106 },
      `资历文字 ${index + 1}`,
      `${item.title}\n${item.desc}`,
      25,
      '#16211F',
      { fontWeight: 600, lineHeight: 1.7, valign: 'middle' },
    );
    nodes.push(c, iBg, ic, text);
  });

  const contact = makeText(
    frame,
    { x: 900, y: 896, w: 900, h: 46 },
    '联系方式',
    '联系方式：邮箱 / 微信 / 个人主页（可在属性面板中替换）',
    22,
    '#7A8A86',
    { fontWeight: 400, valign: 'middle' },
  );
  nodes.push(contact);

  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn', 'fadeIn', null, 'zoomIn', 'zoomIn', 'riseIn', 'fadeIn',
    'fadeIn', 'fadeIn', 'fadeIn',
    'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn',
    'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 章节过渡
function buildDivider(frame: LayoutFrame): SceneNode[] {
  const bg = makeShape(
    frame,
    'rect',
    { x: 0, y: 0, w: 1920, h: 1080 },
    '章节背景',
    { type: 'linear', color: '#14211F', color2: '#23443E', angle: 140, opacity: 1 },
  );
  const glow = makeShape(
    frame,
    'ellipse',
    { x: 1320, y: -120, w: 720, h: 720 },
    '章节光晕装饰',
    { type: 'linear', color: '#F4B740', color2: '#E4572E', angle: 135, opacity: 0.16 },
  );
  const ring = makeShape(
    frame,
    'ellipse',
    { x: 1280, y: 250, w: 460, h: 460 },
    '章节圆环装饰',
    { type: 'none', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0 },
    { stroke: { color: '#5FD3C4', width: 2, opacity: 0.35 } },
  );
  const bigNo = makeText(
    frame,
    { x: 110, y: 190, w: 760, h: 360 },
    '章节大编号',
    '02',
    300,
    '#F4B740',
    { fontWeight: 800, lineHeight: 1, letterSpacing: -4 },
    { opacity: 0.26 },
  );
  const kicker = makeText(frame, { x: 132, y: 402, w: 700, h: 50 }, '章节英文标签', 'PART 02 · 关键章节', 26, '#F4B740', { fontWeight: 600, letterSpacing: 4, valign: 'middle' });
  const chapter = makeText(
    frame,
    { x: 128, y: 470, w: 1260, h: 180 },
    '章节标题',
    '章节标题写在\n这里',
    88,
    '#F7FAF8',
    { fontWeight: 800, lineHeight: 1.25, letterSpacing: 1, valign: 'middle' },
  );
  const line = makeShape(
    frame,
    'roundRect',
    { x: 132, y: 676, w: 140, h: 6 },
    '章节分隔线',
    { type: 'solid', color: '#5FD3C4', color2: '#5FD3C4', angle: 0, opacity: 0.9 },
    { radius: 3 },
  );
  const desc = makeText(
    frame,
    { x: 132, y: 706, w: 1000, h: 72 },
    '章节导语',
    '用一句话说明本章要解决的问题，或本部分将展开的内容。',
    28,
    '#C9D8D4',
    { fontWeight: 400, lineHeight: 1.6, valign: 'middle' },
  );

  const nodes: SceneNode[] = [bg, glow, ring, bigNo, kicker, chapter, line, desc];
  // 四个章节进度胶囊：当前第二个高亮
  const sections = ['开场', '现状', '方案', '行动'];
  sections.forEach((section, index) => {
    const active = index === 1;
    const pillX = 132 + index * 240;
    const pill = makeShape(
      frame,
      'roundRect',
      { x: pillX, y: 864, w: 200, h: 64 },
      `章节进度胶囊 ${index + 1}`,
      { type: 'solid', color: active ? '#F4B740' : '#2C4A45', color2: active ? '#F4B740' : '#2C4A45', angle: 0, opacity: 1 },
      { radius: 32, stroke: { color: active ? '#F4B740' : '#3D635C', width: 1.5, opacity: 0.8 } },
    );
    const label = makeText(
      frame,
      { x: pillX, y: 864, w: 200, h: 64 },
      `章节进度文字 ${index + 1}`,
      `0${index + 1}  ${section}`,
      22,
      active ? '#143224' : '#A9C7B6',
      { fontWeight: active ? 700 : 500, align: 'center', valign: 'middle' },
    );
    nodes.push(pill, label);
  });

  appendEnterAnimations(nodes, [
    null, null, null, 'zoomIn', 'wipeIn', 'riseIn', 'wipeIn', 'fadeIn',
    'riseIn', 'fadeIn', 'riseIn', 'fadeIn', 'riseIn', 'fadeIn', 'riseIn', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 数据来源
function buildSources(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 1000, h: 76 }, '页面标题', '数据来源与口径', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1200, h: 40 },
    '页面副标题',
    '注明每项数据的出处、统计范围与更新时间，让结论更可信',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  const sources = [
    { icon: 'database', name: '内部业务系统', scope: '订单、客户与交付台账', note: '统计周期：2026 年 1–12 月', color: '#1D5C54', bg: '#EAF2EF' },
    { icon: 'globe', name: '公开行业报告', scope: '市场规模与增速预测', note: '发布机构：某某研究院（示例）', color: '#B7791F', bg: '#FDF3D9' },
    { icon: 'users', name: '用户调研问卷', scope: 'N=1,024 份有效样本', note: '调研时间：2026 年 10 月', color: '#2B5BA8', bg: '#EAF0FB' },
  ];
  const nodes: SceneNode[] = [title, subtitle];
  sources.forEach((source, index) => {
    const cardX = 120 + index * 580;
    const card = makeShape(
      frame,
      'roundRect',
      { x: cardX, y: 216, w: 520, h: 360 },
      `数据来源卡片 ${index + 1}`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
      {
        radius: 26,
        stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 },
        shadow: { enabled: true, color: '#14532D', blur: 22, offsetX: 0, offsetY: 10, opacity: 0.08 },
      },
    );
    const iconBg = makeShape(
      frame,
      'roundRect',
      { x: cardX + 36, y: 252, w: 84, h: 84 },
      `数据来源图标底块 ${index + 1}`,
      { type: 'solid', color: source.bg, color2: source.bg, angle: 0, opacity: 1 },
      { radius: 22 },
    );
    const ic = makeIcon(frame, { x: cardX + 54, y: 270, w: 48, h: 48 }, `数据来源图标 ${index + 1}`, source.icon, source.color, { strokeWidth: 1.8 });
    const no = makeText(
      frame,
      { x: cardX + 392, y: 264, w: 92, h: 50 },
      `数据来源编号 ${index + 1}`,
      `来源 0${index + 1}`,
      20,
      '#8A9A96',
      { fontWeight: 500, align: 'right', valign: 'middle' },
    );
    const text = makeText(
      frame,
      { x: cardX + 36, y: 362, w: 448, h: 186 },
      `数据来源说明 ${index + 1}`,
      `${source.name}\n${source.scope}\n${source.note}`,
      24,
      '#16211F',
      { fontWeight: 500, lineHeight: 1.75, valign: 'top' },
    );
    nodes.push(card, iconBg, ic, no, text);
  });

  // 口径说明框
  const note = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 624, w: 1680, h: 316 },
    '统计口径说明底块',
    { type: 'solid', color: '#F7F3EA', color2: '#F7F3EA', angle: 0, opacity: 1 },
    { radius: 26, stroke: { color: '#E8DDC7', width: 1.5, opacity: 1 } },
  );
  const noteTitle = makeText(
    frame,
    { x: 164, y: 654, w: 900, h: 52 },
    '口径说明标题',
    '统计口径说明',
    30,
    '#3E2F12',
    { fontWeight: 700, valign: 'middle' },
  );
  const noteBody = makeText(
    frame,
    { x: 164, y: 718, w: 1580, h: 190 },
    '口径说明正文',
    '1. 指标定义：说明每个核心指标的计算公式与包含范围。\n2. 去重规则：说明重复订单、退款与跨期数据的处理方式。\n3. 对比口径：同比 / 环比采用同一统计范围，缺失值不参与计算。\n4. 四舍五入：占比与金额统一保留一位小数，合计可能存在尾差。',
    24,
    '#5C4A28',
    { fontWeight: 400, lineHeight: 1.85, valign: 'top' },
  );
  const footnote = makeText(
    frame,
    { x: 120, y: 964, w: 1680, h: 40 },
    '数据来源脚注',
    '注：以上来源与数据仅为版式示例，正式汇报请替换为真实出处并保留原始链接或附件。',
    21,
    '#8A9A96',
    { fontWeight: 400, valign: 'middle' },
  );
  nodes.push(note, noteTitle, noteBody, footnote);

  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'fadeIn', 'fadeIn', 'fadeIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 互动讨论
function buildDiscussion(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 900, h: 76 }, '页面标题', '互动讨论', 56, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(
    frame,
    { x: 122, y: 150, w: 1200, h: 40 },
    '页面副标题',
    '先独立思考，再小组交流，最后全班分享',
    26,
    '#5B6B67',
    { fontWeight: 400 },
  );

  // 核心讨论问题卡
  const questionCard = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 212, w: 1680, h: 156 },
    '讨论问题底块',
    { type: 'linear', color: '#FDF3D9', color2: '#FFF9EC', angle: 120, opacity: 1 },
    { radius: 26, stroke: { color: '#F1DFB2', width: 1.5, opacity: 1 } },
  );
  const questionIconBg = makeShape(
    frame,
    'roundRect',
    { x: 160, y: 254, w: 76, h: 76 },
    '讨论问题图标底块',
    { type: 'solid', color: '#F4B740', color2: '#F4B740', angle: 0, opacity: 1 },
    { radius: 20 },
  );
  const questionIcon = makeIcon(frame, { x: 178, y: 272, w: 40, h: 40 }, '讨论问题图标', 'message', '#3E2F12', { strokeWidth: 1.8 });
  const questionText = makeText(
    frame,
    { x: 268, y: 228, w: 1480, h: 124 },
    '讨论问题',
    '核心问题：在这里写下值得讨论的开放性问题，引导学生结合材料表达观点并说明理由。',
    32,
    '#3E2F12',
    { fontWeight: 700, lineHeight: 1.5, valign: 'middle' },
  );

  const views = [
    { label: '观点 A', icon: 'thumbsUp', color: '#1D5C54', bg: '#EAF2EF', border: '#CFE3DC', lines: '· 支持理由一：结合材料或数据说明\n· 支持理由二：联系生活经验举例\n· 可能的反驳与回应' },
    { label: '观点 B', icon: 'users', color: '#C2452D', bg: '#FFF1EA', border: '#F7D2C6', lines: '· 反对理由一：指出前提或边界条件\n· 反对理由二：提出替代方案或代价\n· 可能的反驳与回应' },
  ];
  const nodes: SceneNode[] = [title, subtitle, questionCard, questionIconBg, questionIcon, questionText];
  views.forEach((view, index) => {
    const colX = index === 0 ? 120 : 980;
    const card = makeShape(
      frame,
      'roundRect',
      { x: colX, y: 404, w: 820, h: 422 },
      `${view.label}卡片`,
      { type: 'solid', color: view.bg, color2: view.bg, angle: 0, opacity: 1 },
      { radius: 26, stroke: { color: view.border, width: 1.5, opacity: 1 } },
    );
    const badgeBg = makeShape(
      frame,
      'roundRect',
      { x: colX + 36, y: 440, w: 180, h: 56 },
      `${view.label}标签底块`,
      { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 0.85 },
      { radius: 28 },
    );
    const badgeIcon = makeIcon(frame, { x: colX + 54, y: 452, w: 32, h: 32 }, `${view.label}图标`, view.icon, view.color, { strokeWidth: 2 });
    const badgeText = makeText(
      frame,
      { x: colX + 98, y: 440, w: 110, h: 56 },
      `${view.label}文字`,
      view.label,
      24,
      view.color,
      { fontWeight: 700, valign: 'middle' },
    );
    const body = makeText(
      frame,
      { x: colX + 40, y: 528, w: 740, h: 260 },
      `${view.label}内容`,
      view.lines,
      26,
      '#2B3A36',
      { fontWeight: 500, lineHeight: 2, valign: 'top' },
    );
    nodes.push(card, badgeBg, badgeIcon, badgeText, body);
  });

  // 底部讨论规则与开始按钮
  const rules = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 870, w: 1680, h: 118 },
    '讨论规则底块',
    { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, opacity: 1 },
    { radius: 24, stroke: { color: '#E1EAE7', width: 1.5, opacity: 1 }, shadow: { enabled: true, color: '#14532D', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.07 } },
  );
  const ruleIcon = makeIcon(frame, { x: 160, y: 899, w: 60, h: 60 }, '讨论规则图标', 'clock', '#1D5C54', { strokeWidth: 1.8 });
  const ruleText = makeText(
    frame,
    { x: 244, y: 884, w: 1140, h: 90 },
    '讨论规则文字',
    '讨论规则：独立思考 1 分钟 → 组内轮流发言 → 每组派代表用 1 分钟分享\n发言要求：先给观点，再给理由，最后回应不同意见',
    23,
    '#3D4D49',
    { fontWeight: 500, lineHeight: 1.7, valign: 'middle' },
  );
  const startBtn = makeButton(
    frame,
    { x: 1430, y: 891, w: 330, h: 76 },
    '开始讨论按钮',
    '开始计时讨论',
    {
      background: '#1D5C54',
      hoverBackground: '#26786D',
      textColor: '#FFFFFF',
      fontSize: 26,
      fontWeight: 600,
      radius: 38,
      borderColor: '#1D5C54',
      paddingX: 32,
    },
    { icon: 'play', iconPosition: 'left', hoverEffect: 'lift' },
  );
  nodes.push(rules, ruleIcon, ruleText, startBtn);

  appendEnterAnimations(nodes, [
    'riseIn', 'fadeIn', 'fadeIn', 'zoomIn', 'zoomIn', 'riseIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'zoomIn', 'fadeIn', 'fadeIn',
    'riseIn', 'zoomIn', 'fadeIn', 'zoomIn',
  ]);
  return nodes;
}

// ---------------------------------------------------------------- 先承诺后揭示（POE）
function buildPoe(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 900, h: 76 }, '页面标题', '先预测，再观察', 54, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(frame, { x: 122, y: 150, w: 1200, h: 40 }, '页面副标题', '先写下你的预测并提交锁定，再动手验证规律', 25, '#5B6B67', { fontWeight: 400 });
  const predictor = createNode('quizChoice', {
    name: '预测锁选择题',
    ...placeBox(frame, { x: 120, y: 220, w: 820, h: 500 }),
    prefix: '先预测',
    question: '你认为改变条件后，结果会怎样变化？',
    options: [
      { id: createId('opt'), text: '预测 A：写出你的第一个预测', correct: false },
      { id: createId('opt'), text: '预测 B：写出你的第二个预测', correct: false },
      { id: createId('opt'), text: '预测 C：写出你的第三个预测', correct: false },
    ],
    multi: false,
    checkMode: 'submit',
    explanation: '提交后预测锁定，完成观察并回到本页对照实际结果。',
    correctText: '预测已锁定',
    wrongText: '预测已锁定',
    variableName: 'pred',
    behavior: { ...DEFAULT_QUIZ_BEHAVIOR, scored: false, mode: 'predict', required: false, attempts: 1, hints: [], allowRetry: false },
  });
  const observeCard = makeShape(
    frame,
    'roundRect',
    { x: 1000, y: 220, w: 800, h: 500 },
    '观察对照卡',
    { type: 'linear', color: '#1D5C54', color2: '#2B8475', angle: 120, opacity: 1 },
    { radius: 26 },
  );
  const observeTitle = makeText(frame, { x: 1040, y: 250, w: 700, h: 50 }, '对照卡标题', '观察与对照', 32, '#F4B740', { fontWeight: 700 });
  const observeBody = makeText(
    frame,
    { x: 1040, y: 320, w: 720, h: 340 },
    '对照卡正文',
    '① 写下你的预测并提交（锁定）\n② 完成左侧实验或操作，记录现象\n③ 回到本页对照：你的预测与结果一致吗？\n\n提示：可用 {{pred}} 变量在后续页面展示你的预测。',
    25,
    '#F7FAF8',
    { fontWeight: 500, lineHeight: 1.8 },
  );
  const hint = makeText(
    frame,
    { x: 120, y: 760, w: 1680, h: 48 },
    '操作提示',
    '预测不计分、不进错题回顾：先承诺后揭示能让观察更有方向。',
    23,
    '#7A8A86',
    { fontWeight: 400, valign: 'middle' },
  );
  const nodes: SceneNode[] = [title, subtitle, predictor, observeCard, observeTitle, observeBody, hint];
  appendEnterAnimations(nodes, ['riseIn', 'fadeIn', 'riseIn', null, 'fadeIn', 'fadeIn', 'fadeIn']);
  return nodes;
}

// ---------------------------------------------------------------- 两轮投票（Vote–Pair–Revote）
function buildVotePair(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 72, w: 1000, h: 76 }, '页面标题', '两轮投票：先投、讨论、再投', 52, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(frame, { x: 122, y: 150, w: 1300, h: 40 }, '页面副标题', '第一轮独立投票（隐藏分布）→ 小组讨论 → 第二轮重新投票对比', 25, '#5B6B67', { fontWeight: 400 });
  const poll = createNode('quizChoice', {
    name: '两轮投票选择题',
    ...placeBox(frame, { x: 120, y: 230, w: 1680, h: 520 }),
    prefix: '第一轮投票',
    question: '请选择你的观点（匿名，第一轮结果在讨论前隐藏）',
    options: [
      { id: createId('opt'), text: '选项 A：支持该方案', correct: false },
      { id: createId('opt'), text: '选项 B：需要补充条件后支持', correct: false },
      { id: createId('opt'), text: '选项 C：不支持，存在明显风险', correct: false },
      { id: createId('opt'), text: '选项 D：暂时无法判断', correct: false },
    ],
    multi: false,
    checkMode: 'submit',
    explanation: '投票不计对错：讨论后请再投一次，对比两轮变化。',
    correctText: '已记录你的选择',
    wrongText: '已记录你的选择',
    variableName: '',
    poll: { source: 'preset', counts: [6, 4, 3, 2], anonymous: true, revealMode: 'afterSubmit', resetOnEnter: true },
    behavior: { ...DEFAULT_QUIZ_BEHAVIOR, scored: false, required: false, attempts: 1, hints: [], allowRetry: false },
  });
  const ruleCard = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 790, w: 1680, h: 150 },
    '投票规则卡',
    { type: 'solid', color: '#F1F7F4', color2: '#F1F7F4', angle: 0, opacity: 1 },
    { radius: 22, stroke: { color: '#D8E6E0', width: 1.5, opacity: 1 } },
  );
  const ruleText = makeText(
    frame,
    { x: 160, y: 812, w: 1600, h: 110 },
    '投票规则说明',
    '第一轮投完进入讨论倒计时；第二轮使用同一问题，读取第一轮票数做双系列对比。\n票数写入 poll_<前缀>_round1_<选项> 等变量，可用「两轮投票」属性配置前缀与讨论秒数。',
    23,
    '#3D5551',
    { fontWeight: 500, lineHeight: 1.7, valign: 'middle' },
  );
  const nodes: SceneNode[] = [title, subtitle, poll, ruleCard, ruleText];
  appendEnterAnimations(nodes, ['riseIn', 'fadeIn', 'riseIn', null, 'fadeIn']);
  return nodes;
}

// ---------------------------------------------------------------- 出口条（exitTicket）
function buildExitTicket(frame: LayoutFrame): SceneNode[] {
  const title = makeText(frame, { x: 120, y: 64, w: 900, h: 72 }, '页面标题', '出口条：30 秒回顾', 52, '#16211F', { fontWeight: 700 });
  const subtitle = makeText(frame, { x: 122, y: 140, w: 1300, h: 40 }, '页面副标题', '完成 2 道不计分小题并选择你的信心等级，帮老师了解掌握情况', 24, '#5B6B67', { fontWeight: 400 });
  const q1 = createNode('quizChoice', {
    name: '出口条题 1',
    ...placeBox(frame, { x: 120, y: 210, w: 800, h: 360 }),
    prefix: '出口条 1',
    question: '今天最重要的一个概念是什么？',
    options: [
      { id: createId('opt'), text: '选项 A：填写核心概念', correct: true },
      { id: createId('opt'), text: '选项 B：填写易混概念', correct: false },
      { id: createId('opt'), text: '选项 C：填写无关概念', correct: false },
    ],
    multi: false,
    checkMode: 'submit',
    explanation: '回顾今天的关键概念与适用条件。',
    correctText: '答对了！',
    wrongText: '再看看笔记里的概念吧。',
    variableName: '',
    behavior: { ...DEFAULT_QUIZ_BEHAVIOR, scored: false, required: false, attempts: 2, hints: ['想一想本节课的开场问题'] },
  });
  const q2 = createNode('quizChoice', {
    name: '出口条题 2',
    ...placeBox(frame, { x: 1000, y: 210, w: 800, h: 360 }),
    prefix: '出口条 2',
    question: '下面哪一步是你仍然不太确定的？',
    options: [
      { id: createId('opt'), text: '选项 A：写出第一步', correct: true },
      { id: createId('opt'), text: '选项 B：写出第二步', correct: false },
      { id: createId('opt'), text: '选项 C：写出第三步', correct: false },
    ],
    multi: false,
    checkMode: 'submit',
    explanation: '把不确定的步骤记下来，课后重点回看。',
    correctText: '已经记录你的选择。',
    wrongText: '已经记录你的选择。',
    variableName: '',
    behavior: { ...DEFAULT_QUIZ_BEHAVIOR, scored: false, required: false, attempts: 2, hints: ['回忆刚才的步骤顺序'] },
  });
  const confidenceLabel = makeText(frame, { x: 120, y: 610, w: 900, h: 44 }, '信心自评标题', '信心自评：今天的内容你有几分把握？', 27, '#16211F', { fontWeight: 600 });
  const levels = [
    { key: '1', text: '1 分 · 还需要帮助', bg: '#FFE9E2', color: '#C2452D' },
    { key: '2', text: '2 分 · 基本理解', bg: '#FDF3D9', color: '#B7791F' },
    { key: '3', text: '3 分 · 能讲给别人', bg: '#EAF2EF', color: '#1D5C54' },
  ];
  const nodes: SceneNode[] = [title, subtitle, q1, q2, confidenceLabel];
  levels.forEach((level, index) => {
    const x = 120 + index * 580;
    const pill = makeShape(
      frame,
      'roundRect',
      { x, y: 680, w: 520, h: 96 },
      `信心等级 ${level.key}`,
      { type: 'solid', color: level.bg, color2: level.bg, angle: 0, opacity: 1 },
      { radius: 24, stroke: { color: '#DCE8E2', width: 1.5, opacity: 1 } },
    );
    const label = makeText(frame, { x: x + 24, y: 680, w: 472, h: 96 }, `信心等级文字 ${level.key}`, level.text, 27, level.color, { fontWeight: 700, align: 'center', valign: 'middle' });
    nodes.push(pill, label);
  });
  const resultCard = makeShape(
    frame,
    'roundRect',
    { x: 120, y: 812, w: 1680, h: 170 },
    '出口条结果卡',
    { type: 'linear', color: '#1D5C54', color2: '#2B8475', angle: 120, opacity: 1 },
    { radius: 24 },
  );
  const resultText = makeText(
    frame,
    { x: 160, y: 832, w: 1600, h: 130 },
    '出口条结果提示',
    '课后行动：根据两道小题的反馈，整理一条今天最想记住的结论；\n把信心 1 分的知识点写进错题本，下一节课前用 2 分钟回看。',
    24,
    '#F7FAF8',
    { fontWeight: 500, lineHeight: 1.7, valign: 'middle' },
  );
  nodes.push(resultCard, resultText);
  appendEnterAnimations(nodes, ['riseIn', 'fadeIn', 'riseIn', 'riseIn', 'fadeIn', null, 'fadeIn', null, 'fadeIn', null, 'fadeIn', 'fadeIn']);
  return nodes;
}

const LAYOUT_BUILDERS: Record<string, (frame: LayoutFrame) => SceneNode[]> = {
  cover: buildCover,
  agenda: buildAgenda,
  comparison: buildComparison,
  steps: buildSteps,
  quiz: buildQuiz,
  dashboard: buildDashboard,
  summary: buildSummary,
  ending: buildEnding,
  case: buildCase,
  quote: buildQuote,
  activity: buildActivity,
  poll: buildPoll,
  speaker: buildSpeaker,
  divider: buildDivider,
  sources: buildSources,
  discussion: buildDiscussion,
  poe: buildPoe,
  votePair: buildVotePair,
  exitTicket: buildExitTicket,
};

/** 按版式 ID 与画布尺寸生成整套版式节点；未知 ID 返回空数组 */
export function createLayoutNodes(layoutId: string, canvas: { width: number; height: number }): SceneNode[] {
  const builder = LAYOUT_BUILDERS[layoutId];
  if (!builder) return [];
  return builder(createFrame(canvas));
}

/** 按 ID 查找页面版式元信息 */
export function getPageLayoutMeta(id: string): PageLayoutMeta | undefined {
  return PAGE_LAYOUTS.find((item) => item.id === id);
}
