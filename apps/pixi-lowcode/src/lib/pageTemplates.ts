/**
 * 内置页面版式：封面、议程目录、双栏对比、三步时间线、随堂测验、数据看板、课堂小结与结束页。
 * 版式节点按 1920×1080 设计，再按目标画布宽高比例缩放，适配 1280×720 等不同尺寸且不超出画布。
 */

import { createClipFromPreset } from '@/shared/animationPresets';
import { createNode, createShapeNode } from '@/shared/defaults';
import type { OverrideOf } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import { CHART_PALETTE } from '@/shared/palette';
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
  category: '基础' | '教学' | '汇报';
}

/** 内置页面版式列表（共 8 套） */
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

const LAYOUT_BUILDERS: Record<string, (frame: LayoutFrame) => SceneNode[]> = {
  cover: buildCover,
  agenda: buildAgenda,
  comparison: buildComparison,
  steps: buildSteps,
  quiz: buildQuiz,
  dashboard: buildDashboard,
  summary: buildSummary,
  ending: buildEnding,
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
