/**
 * 内置模板：探究凸透镜成像规律
 * 暗室光学风教学课件：深蓝黑底 + 暖黄光线 + 青蓝玻璃透镜 + 橙色烛火。
 * 8 页结构：
 * 01 封面：暗室光路示意，三条特殊光线依次绘出；
 * 02 器材与目的：6 个热点认识光具座器材，明确实验目的与观察要点；
 * 03 概念图：主光轴、F、2F、u、v 注释，实像 / 虚像翻转卡片与辅助光路显隐；
 * 04 核心探究：4 个物距区间切换光路与结论卡，滑块 + 动态文本 + 条件分支自动判断；
 * 05 数据与规律：示例数据表格、物距与像距折线图、成像公式与易错点；
 * 06 生活应用：照相机 / 投影仪 / 放大镜标签页与相机结构热点导览；
 * 07 易错辨析与检测：翻转卡片、填空题、选择题、60 秒计时器与条件反馈；
 * 08 课堂小结：四条规律卡片、关键数值滚动、彩带特效与返回再探究。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  ButtonNode,
  FillStyle,
  HotspotNode,
  Page,
  Project,
  SceneNode,
  ShapeNode,
  StrokeStyle,
  TextNode,
} from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  chart,
  effect,
  fillBlank,
  flip,
  group,
  hotspot,
  icon,
  interact,
  makeProject,
  notes,
  page,
  quiz,
  shape,
  slider,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式
/** 暗室光学风配色：深蓝黑背景、暖黄光线、青蓝透镜、橙色烛火 */
const C = {
  bgDeep: '#0A1220',
  bg: '#111C30',
  bgSoft: '#0C1628',
  panel: '#101D32',
  panel2: '#132440',
  panelLine: '#27436A',
  lineSoft: '#2B4A73',
  amber: '#FFD166',
  amberLight: '#FFE08A',
  flame: '#FF8A3D',
  flameSoft: '#FF9F5A',
  cyan: '#5FD3C4',
  cyanLight: '#9AF3E8',
  cyanDeep: '#2BA79A',
  text: '#F2F7FF',
  textSoft: '#C4D4E8',
  textMuted: '#8FA6C2',
  textFaint: '#6E88A8',
  green: '#34D399',
  red: '#F87171',
  coldBlue: '#7C99BE',
  ink: '#0A1220',
} as const;

const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

const cardShadow = { enabled: true, color: '#02060D', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.38 };

const cardFill: FillStyle = { type: 'linear', color: '#12213A', color2: '#0C1729', angle: 150, opacity: 1 };
const cardStroke: StrokeStyle = { color: C.panelLine, width: 1.5, opacity: 1 };

const btnPrimary: ButtonNode['style'] = {
  background: C.amber, hoverBackground: C.amberLight, textColor: C.ink,
  fontSize: 25, fontWeight: 700, radius: 32, borderColor: C.amber, borderWidth: 0, paddingX: 26,
};
const btnGhost: ButtonNode['style'] = {
  background: '#1A2D4A', hoverBackground: '#254169', textColor: C.text,
  fontSize: 24, fontWeight: 600, radius: 32, borderColor: '#3B5B86', borderWidth: 2, paddingX: 24,
};
const btnCyan: ButtonNode['style'] = {
  background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD',
  fontSize: 24, fontWeight: 600, radius: 32, borderColor: C.cyan, borderWidth: 2, paddingX: 24,
};

// ---------------------------------------------------------------- 通用辅助函数
/** 右上角页码（01 / 08） */
function pageNum(id: string, text: string): TextNode {
  return t({
    id, name: '页码', x: 1640, y: 70, width: 160, height: 36, text,
    style: { fontSize: 20, fontWeight: 600, color: C.textMuted, align: 'right', valign: 'middle', letterSpacing: 2, lineHeight: 1.3, wrap: false },
  });
}

/** 左上角栏目眉标 */
function kicker(id: string, text: string, color: string = C.cyan): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 70, width: 1200, height: 36, text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
}

/** 页面主标题：宋体 54px */
function pageTitle(id: string, text: string, width = 1500): TextNode {
  return t({
    id, name: '页面标题', x: 120, y: 108, width, height: 80, text,
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.text, lineHeight: 1.25, valign: 'middle', wrap: true },
  });
}

/** 底部通用「上一页」按钮 */
function navPrev(id: string): ButtonNode {
  return btn({
    id, name: '上一页按钮', x: 120, y: 930, width: 180, height: 64, label: '上一页',
    icon: 'arrowLeft', iconPosition: 'left', hoverEffect: 'lift', style: { ...btnGhost },
  });
}

/** 底部通用「下一页」主按钮 */
function navNext(id: string, label: string, x: number, width: number): ButtonNode {
  return btn({
    id, name: `${label}按钮`, x, y: 930, width, height: 64, label,
    icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift', style: { ...btnPrimary },
  });
}

/** 底部操作提示文字 */
function navHint(id: string, x: number, width: number, text: string): TextNode {
  return t({
    id, name: '操作提示', x, y: 946, width, height: 36, text,
    style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });
}

/** 深色卡片底板 */
function panelBg(id: string, name: string, x: number, y: number, width: number, height: number, radius = 24): ShapeNode {
  return shape('roundRect', {
    id, name, x, y, width, height, radius,
    fill: cardFill, stroke: cardStroke, shadow: cardShadow,
  });
}

interface RayBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/** 计算两端点连线的未旋转包围盒（线条沿局部 x 轴从左向右绘制） */
function rayBox(x1: number, y1: number, x2: number, y2: number, height: number): RayBox {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  return {
    x: Math.round(cx - length / 2),
    y: Math.round(cy - height / 2),
    width: Math.max(1, Math.round(length)),
    height,
    rotation: Number(angle.toFixed(2)),
  };
}

/** 普通光线线段 */
function rayLine(id: string, name: string, x1: number, y1: number, x2: number, y2: number, color: string, width = 4, opacity = 1): ShapeNode {
  const box = rayBox(x1, y1, x2, y2, 12);
  return shape('line', {
    id, name, ...box,
    fill: { type: 'none' },
    stroke: { color, width, opacity },
    arrowStart: false,
    arrowEnd: false,
  });
}

/** 带箭头的折射 / 会聚光线 */
function rayArrow(id: string, name: string, x1: number, y1: number, x2: number, y2: number, color: string, width = 4, opacity = 1): ShapeNode {
  const box = rayBox(x1, y1, x2, y2, 26);
  return shape('arrow', {
    id, name, ...box,
    fill: { type: 'none' },
    stroke: { color, width, opacity },
    arrowStart: false,
    arrowEnd: true,
  });
}

/** 双向箭头尺寸线（如物距 u、像距 v） */
function raySpan(id: string, name: string, x1: number, y1: number, x2: number, y2: number, color: string, width = 3): ShapeNode {
  const box = rayBox(x1, y1, x2, y2, 26);
  return shape('line', {
    id, name, ...box,
    fill: { type: 'none' },
    stroke: { color, width, opacity: 1 },
    arrowStart: true,
    arrowEnd: true,
  });
}

/** 器材 / 概念标注热点：56×56 脉冲光点 + 名称标签，点击时带 pop 反馈 */
function spot(
  id: string,
  name: string,
  x: number,
  y: number,
  label: string,
  tip: string,
  position: 'top' | 'bottom' | 'left' | 'right',
  color: string,
  tipWidth = 340,
): HotspotNode {
  const node = hotspot({
    id, name, x, y, width: 56, height: 56, label, tip, color,
    labelColor: C.ink, labelPosition: position, pulse: true, tipWidth,
  });
  animate(node, 'pop', { trigger: 'click', duration: 420 });
  return node;
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'opt-cover', '封面',
    { type: 'gradient', color: '#0A1220', color2: '#111C30', angle: 140 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 底层环境光晕（无入场动画）
  const glowCyan = shape('ellipse', {
    id: 'opt-cv-glow-cyan', name: '青蓝环境光晕', x: 1070, y: 110, width: 660, height: 660,
    fill: { type: 'solid', color: C.cyan, opacity: 0.06 }, filters: { blur: 12 },
  });
  const glowWarm = shape('ellipse', {
    id: 'opt-cv-glow-warm', name: '暖黄环境光晕', x: 60, y: 600, width: 480, height: 480,
    fill: { type: 'solid', color: C.amber, opacity: 0.05 }, filters: { blur: 12 },
  });

  // 左侧标题组
  const heading = group(
    [
      t({ id: 'opt-cv-kicker', name: '栏目眉标', x: 0, y: 0, width: 760, height: 40, text: '物理 · 光学实验 · 教学课件', style: { fontSize: 22, fontWeight: 700, color: C.cyan, letterSpacing: 4, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'opt-cv-title', name: '主标题', x: 0, y: 56, width: 860, height: 92, text: '探究凸透镜成像规律', style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.text, letterSpacing: 2, lineHeight: 1.25, valign: 'middle' } }),
      shape('rect', { id: 'opt-cv-rule', name: '标题强调线', x: 2, y: 164, width: 76, height: 6, radius: 3, fill: { type: 'solid', color: C.amber } }),
      t({ id: 'opt-cv-subtitle', name: '副标题', x: 0, y: 188, width: 840, height: 46, text: '从生活现象出发，用光路找到成像的规律', style: { fontSize: 28, fontWeight: 500, color: C.textSoft, lineHeight: 1.4, valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-cv-heading', name: '标题文字组', x: 120, y: 168, width: 880, height: 250 },
  );

  // 右侧暗室光路示意图（面板内相对坐标）
  const heroNodes: SceneNode[] = [
    shape('roundRect', { id: 'opt-cv-panel', name: '光路面板底板', x: 0, y: 0, width: 880, height: 660, radius: 28, fill: { type: 'linear', color: '#0F1B2F', color2: '#0A1220', angle: 150, opacity: 1 }, stroke: { color: '#26405F', width: 1.5, opacity: 1 }, shadow: cardShadow }),
    rayLine('opt-cv-axis', '主光轴', 60, 336, 820, 336, '#6E8AB0', 2, 0.65),
    t({ id: 'opt-cv-axis-label', name: '主光轴标签', x: 728, y: 300, width: 116, height: 28, text: '主光轴', style: { fontSize: 20, fontWeight: 500, color: '#8FB0D6', align: 'right', valign: 'middle', wrap: false } }),
    shape('roundRect', { id: 'opt-cv-bench', name: '光具座', x: 70, y: 506, width: 740, height: 20, radius: 10, fill: { type: 'linear', color: '#2B3F5C', color2: '#1A2B44', angle: 0, opacity: 1 } }),
    shape('roundRect', { id: 'opt-cv-bench-foot-l', name: '光具座左支脚', x: 130, y: 526, width: 34, height: 20, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
    shape('roundRect', { id: 'opt-cv-bench-foot-r', name: '光具座右支脚', x: 716, y: 526, width: 34, height: 20, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
  ];
  for (let i = 0; i < 12; i += 1) {
    heroNodes.push(shape('rect', { id: `opt-cv-tick-${i}`, name: '刻度线', x: 110 + i * 60, y: 510, width: 2, height: 12, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.5 } }));
  }
  heroNodes.push(
    shape('roundRect', { id: 'opt-cv-candle-dish', name: '蜡烛底座', x: 150, y: 494, width: 60, height: 12, radius: 6, fill: { type: 'solid', color: '#8FA6C2', opacity: 0.6 } }),
    shape('roundRect', { id: 'opt-cv-candle', name: '蜡烛', x: 164, y: 340, width: 32, height: 168, radius: 8, fill: { type: 'linear', color: '#F7EBD2', color2: '#C9AE82', angle: 0, opacity: 1 } }),
    shape('ellipse', { id: 'opt-cv-flame', name: '烛焰', x: 161, y: 252, width: 38, height: 88, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 26, offsetX: 0, offsetY: 0, opacity: 0.75 } }),
    shape('ellipse', { id: 'opt-cv-lens-glow', name: '透镜光晕', x: 404, y: 196, width: 92, height: 280, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 16 }, blendMode: 'screen' }),
    shape('roundRect', { id: 'opt-cv-lens-post', name: '透镜支杆', x: 444, y: 446, width: 12, height: 60, radius: 4, fill: { type: 'solid', color: '#3E5878' } }),
    shape('roundRect', { id: 'opt-cv-lens-base', name: '透镜底座', x: 430, y: 498, width: 40, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    shape('ellipse', { id: 'opt-cv-lens', name: '凸透镜', x: 428, y: 216, width: 44, height: 240, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 26, offsetX: 0, offsetY: 0, opacity: 0.65 } }),
    shape('ellipse', { id: 'opt-cv-lens-glint', name: '透镜高光', x: 438, y: 240, width: 10, height: 140, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
    shape('roundRect', { id: 'opt-cv-screen', name: '光屏', x: 628, y: 240, width: 16, height: 266, radius: 6, fill: { type: 'linear', color: '#EAF2FF', color2: '#A8BDD8', angle: 0, opacity: 0.9 }, stroke: { color: '#F5FAFF', width: 1.5, opacity: 0.8 } }),
    shape('roundRect', { id: 'opt-cv-screen-base', name: '光屏底座', x: 616, y: 498, width: 40, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    shape('ellipse', { id: 'opt-cv-dot-2f1', name: '左侧二倍焦距点', x: 225, y: 331, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
    shape('ellipse', { id: 'opt-cv-dot-f1', name: '左侧焦点', x: 335, y: 331, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    shape('ellipse', { id: 'opt-cv-dot-f2', name: '右侧焦点', x: 555, y: 331, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    shape('ellipse', { id: 'opt-cv-dot-2f2', name: '右侧二倍焦距点', x: 665, y: 331, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
    t({ id: 'opt-cv-lbl-2f1', name: '左侧 2F 标签', x: 212, y: 348, width: 36, height: 26, text: '2F', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-lbl-f1', name: '左侧 F 标签', x: 329, y: 348, width: 26, height: 26, text: 'F', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-lbl-f2', name: '右侧 F 标签', x: 547, y: 348, width: 36, height: 26, text: 'F′', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-lbl-2f2', name: '右侧 2F 标签', x: 645, y: 294, width: 50, height: 26, text: '2F′', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
    rayArrow('opt-cv-img', '倒立缩小的像', 636, 336, 636, 394, C.cyan, 5),
    t({ id: 'opt-cv-img-label', name: '像标签', x: 654, y: 360, width: 40, height: 28, text: '像', style: { fontSize: 20, fontWeight: 600, color: C.cyanLight, valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-label-candle', name: '蜡烛标签', x: 142, y: 536, width: 76, height: 28, text: '蜡烛', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-label-lens', name: '凸透镜标签', x: 396, y: 536, width: 108, height: 28, text: '凸透镜', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'opt-cv-label-screen', name: '光屏标签', x: 606, y: 536, width: 76, height: 28, text: '光屏', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
  );
  const hero = group(heroNodes, { id: 'opt-cv-hero', name: '封面光路示意图', x: 920, y: 186, width: 880, height: 660 });

  const num = pageNum('opt-cv-num', '01 / 08');

  // 左下文字组：简介 + 成像公式
  const body = group(
    [
      t({ id: 'opt-cv-desc', name: '课程简介', x: 0, y: 0, width: 780, height: 112, text: '点亮蜡烛，移动光屏，记录物距 u 与像距 v 的关系：什么时候成实像？什么时候成虚像？放大还是缩小？', style: { fontSize: 23, fontWeight: 400, color: C.textSoft, lineHeight: 1.8, wrap: true } }),
      t({ id: 'opt-cv-formula', name: '成像公式胶囊', x: 0, y: 132, width: 400, height: 60, text: '1/f = 1/u + 1/v', background: { type: 'linear', color: '#15283F', color2: '#1D3352', angle: 145, opacity: 1 }, padding: 10, radius: 16, style: { fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'opt-cv-formula-note', name: '公式说明', x: 422, y: 146, width: 360, height: 32, text: '本实验取 f = 10 cm', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-cv-body', name: '封面文字组', x: 120, y: 584, width: 840, height: 200 },
  );

  // 底部操作区
  const startBtn = btn({
    id: 'opt-cv-start', name: '开始实验按钮', x: 0, y: 0, width: 286, height: 72,
    label: '开始实验', icon: 'play', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 27, radius: 36 },
  });
  interact(startBtn, 'click', [act.next()]);
  const fullBtn = btn({
    id: 'opt-cv-full', name: '全屏演示按钮', x: 318, y: 4, width: 210, height: 64,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 23 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  const coverHint = t({
    id: 'opt-cv-hint', name: '操作提示', x: 556, y: 18, width: 290, height: 36, text: '共 8 页 · 约 15 分钟',
    style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const actions = group([startBtn, fullBtn, coverHint], { id: 'opt-cv-actions', name: '封面按钮组', x: 120, y: 904, width: 860, height: 72 });

  // 三条特殊光线：从烛焰顶点 (180, 252) 出发，经凸透镜会聚于像点 (636, 394)
  const ray1a = rayLine('opt-cv-ray1a', '光线 1 · 平行主光轴', 180, 252, 450, 252, C.amber, 4);
  const ray1b = rayArrow('opt-cv-ray1b', '光线 1 · 折射后过焦点', 450, 252, 636, 394, C.amber, 4);
  const ray2 = rayArrow('opt-cv-ray2', '光线 2 · 过光心方向不变', 180, 252, 636, 394, C.flameSoft, 4);
  const ray3a = rayLine('opt-cv-ray3a', '光线 3 · 过焦点入射', 180, 252, 450, 394, '#7FE3D6', 4);
  const ray3b = rayArrow('opt-cv-ray3b', '光线 3 · 折射后平行射出', 450, 394, 636, 394, '#7FE3D6', 4);
  const rays = group([ray1a, ray1b, ray2, ray3a, ray3b], { id: 'opt-cv-rays', name: '三条特殊光线', x: 920, y: 186, width: 880, height: 660 });

  add(p, glowCyan, glowWarm, heading, hero, num, body, actions, rays);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  // 入场节奏：标题与光路面板同时入场，三条特殊光线随后依次绘制，总时长约 3.2 秒
  animate(heading, 'riseIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(hero, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 560 });
  animate(num, 'fadeIn', { duration: 360 });
  animate(body, 'riseIn', { duration: 440 });
  animate(actions, 'riseIn', { duration: 380 });
  animate(ray1a, 'drawLine', { duration: 220, delay: 20 });
  animate(ray1b, 'drawLine', { duration: 220, delay: 20 });
  animate(ray2, 'drawLine', { duration: 220, delay: 20 });
  animate(ray3a, 'drawLine', { duration: 220, delay: 20 });
  animate(ray3b, 'drawLine', { duration: 220, delay: 20 });

  notes(p, '【开场约 1 分钟】同学们好！先看右侧暗室光路图：烛焰发出的三条特殊光线依次绘出，经凸透镜折射后会聚在光屏上，形成一个倒立、缩小的实像。今天我们就沿着这条光路，探究物距 u 变化时像的虚实、大小和正倒如何变化。本课共 8 页，点击「开始实验」进入下一页；也可点击「全屏演示」或按 F 键全屏播放。');
  return p;
}

// ---------------------------------------------------------------- 02 器材与目的
function buildApparatusPage(): Page {
  const p = page(
    'opt-apparatus', '器材与目的',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-ap-kicker', '实验准备 · APPARATUS');
  const num = pageNum('opt-ap-num', '02 / 08');
  const title = pageTitle('opt-ap-title', '认识光具座上的每一件器材', 1400);
  const lead = t({
    id: 'opt-ap-lead', name: '页面引导语', x: 122, y: 194, width: 1000, height: 34,
    text: '先认清器材，再动手实验——点击图中光点，查看名称与作用',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  // 左侧光具座搭建图（面板内相对坐标）
  const diagram: SceneNode[] = [
    panelBg('opt-ap-bg', '器材面板底板', 0, 0, 1120, 646, 26),
    t({ id: 'opt-ap-hint', name: '面板提示', x: 34, y: 22, width: 560, height: 32, text: '点击图中光点，查看器材名称与作用', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
    rayLine('opt-ap-axis', '主光轴', 60, 360, 1060, 360, '#7C99BE', 2, 0.5),
    shape('roundRect', { id: 'opt-ap-bench', name: '光具座导轨', x: 70, y: 482, width: 980, height: 22, radius: 11, fill: { type: 'linear', color: '#2B3F5C', color2: '#1B2C45', angle: 0, opacity: 1 }, stroke: { color: '#3B5B86', width: 1, opacity: 0.8 } }),
    shape('roundRect', { id: 'opt-ap-leg-l', name: '光具座左支脚', x: 140, y: 504, width: 34, height: 28, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
    shape('roundRect', { id: 'opt-ap-leg-r', name: '光具座右支脚', x: 946, y: 504, width: 34, height: 28, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
  ];
  for (let i = 0; i < 11; i += 1) {
    diagram.push(shape('rect', { id: `opt-ap-tick-${i}`, name: '刻度尺刻度线', x: 110 + i * 86, y: 486, width: 2, height: 12, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.55 } }));
  }
  diagram.push(
    // 平行光源
    shape('roundRect', { id: 'opt-ap-source', name: '平行光源', x: 70, y: 330, width: 72, height: 60, radius: 12, fill: { type: 'linear', color: '#21385A', color2: '#172A46', angle: 145, opacity: 1 }, stroke: { color: '#4D73A3', width: 1.5, opacity: 1 } }),
    shape('ellipse', { id: 'opt-ap-source-lens', name: '平行光源出光口', x: 124, y: 346, width: 16, height: 28, fill: { type: 'solid', color: C.amber, opacity: 0.85 } }),
    rayArrow('opt-ap-beam-1', '平行光束 1', 146, 342, 184, 342, C.amber, 2.5),
    rayArrow('opt-ap-beam-2', '平行光束 2', 146, 372, 184, 372, C.amber, 2.5),
    // 点燃的蜡烛
    shape('roundRect', { id: 'opt-ap-dish', name: '蜡烛底座', x: 170, y: 472, width: 60, height: 12, radius: 6, fill: { type: 'solid', color: '#8FA6C2', opacity: 0.65 } }),
    shape('roundRect', { id: 'opt-ap-candle', name: '蜡烛', x: 184, y: 340, width: 32, height: 134, radius: 8, fill: { type: 'linear', color: '#F7EBD2', color2: '#C9AE82', angle: 0, opacity: 1 } }),
    shape('ellipse', { id: 'opt-ap-flame', name: '烛焰', x: 181, y: 282, width: 38, height: 62, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.7 } }),
    // 凸透镜
    shape('ellipse', { id: 'opt-ap-lens-glow', name: '透镜光晕', x: 550, y: 202, width: 80, height: 296, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 14 }, blendMode: 'screen' }),
    shape('roundRect', { id: 'opt-ap-lens-post', name: '透镜支架', x: 584, y: 440, width: 12, height: 42, radius: 4, fill: { type: 'solid', color: '#3E5878' } }),
    shape('roundRect', { id: 'opt-ap-lens-base', name: '透镜底座', x: 566, y: 474, width: 48, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    shape('ellipse', { id: 'opt-ap-lens', name: '凸透镜', x: 568, y: 238, width: 44, height: 240, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
    // 光屏
    shape('roundRect', { id: 'opt-ap-screen', name: '光屏', x: 892, y: 232, width: 16, height: 250, radius: 6, fill: { type: 'linear', color: '#EAF2FF', color2: '#B6C8DF', angle: 0, opacity: 0.92 }, stroke: { color: '#F5FAFF', width: 1.5, opacity: 0.8 } }),
    shape('roundRect', { id: 'opt-ap-screen-base', name: '光屏底座', x: 880, y: 474, width: 40, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    // 6 个器材热点
    spot('opt-ap-hs-candle', '热点 · 点燃的蜡烛', 182, 392, '点燃的蜡烛', '烛焰是发光物体，也是实验中的「物」。烛焰的高度决定像的大小与正倒；实验中应保持烛焰、凸透镜和光屏的中心大致在同一高度。', 'left', C.flame, 340),
    spot('opt-ap-hs-lens', '热点 · 凸透镜', 562, 322, '凸透镜', '凸透镜对光有会聚作用，是成像的核心元件。本实验取焦距 f = 10 cm 的凸透镜，二倍焦距 2f = 20 cm。', 'left', C.cyan, 340),
    spot('opt-ap-hs-screen', '热点 · 光屏', 864, 324, '光屏', '光屏用来承接实像。沿光具座移动光屏，直到屏上的像最清晰，此时光屏到凸透镜的距离就是像距 v。', 'right', C.amber, 340),
    spot('opt-ap-hs-bench', '热点 · 光具座', 440, 490, '光具座', '光具座用来固定蜡烛、凸透镜和光屏，并能沿导轨移动它们，方便比较物距 u 与像距 v 的变化。', 'bottom', '#6D8BFF', 340),
    spot('opt-ap-hs-ruler', '热点 · 刻度尺', 716, 484, '刻度尺', '光具座上的刻度尺可以读出蜡烛、凸透镜、光屏的位置，从而算出物距 u 和像距 v。读数时注意视线与刻度垂直。', 'bottom', '#9DB9D9', 340),
    spot('opt-ap-hs-source', '热点 · 平行光源', 80, 322, '平行光源', '平行光源发出平行光，经凸透镜折射后会聚于焦点，可用来寻找焦点位置并测量焦距 f。', 'top', '#FFB347', 340),
  );
  const diagramGroup = group(diagram, { id: 'opt-ap-diagram', name: '光具座器材示意图', x: 120, y: 240, width: 1120, height: 646 });

  // 右侧实验目的卡片
  const purpose = group(
    [
      panelBg('opt-ap-purpose-bg', '实验目的底板', 0, 0, 510, 356, 24),
      icon({ id: 'opt-ap-purpose-icon', name: '实验目的图标', x: 26, y: 26, width: 54, height: 54, icon: 'flask', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'opt-ap-purpose-title', name: '实验目的标题', x: 96, y: 30, width: 380, height: 44, text: '实验目的', style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-ap-purpose-body', name: '实验目的正文', x: 28, y: 100, width: 454, height: 232, text: '① 探究凸透镜成像的虚实、大小、正倒与物距 u 的关系；\n② 找出放大与缩小的分界点（u = 2f），以及实像与虚像的分界点（u = f）；\n③ 学会用光路图解释实验现象，并归纳成像规律。', style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'opt-ap-purpose', name: '实验目的卡片', x: 1290, y: 240, width: 510, height: 356 },
  );

  // 右下观察与记录卡片
  const method = group(
    [
      panelBg('opt-ap-method-bg', '观察要点底板', 0, 0, 510, 264, 24),
      icon({ id: 'opt-ap-method-icon', name: '观察要点图标', x: 26, y: 24, width: 50, height: 50, icon: 'search', color: C.cyan, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
      t({ id: 'opt-ap-method-title', name: '观察要点标题', x: 92, y: 28, width: 380, height: 44, text: '观察与记录', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-ap-method-body', name: '观察要点正文', x: 28, y: 94, width: 454, height: 152, text: '· 像的位置：移动光屏到像最清晰处；\n· 像的大小：与烛焰高度作比较；\n· 像的正倒：观察像是正立还是倒立；\n· 像的虚实：光屏能承接的是实像。', style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.72, wrap: true } }),
    ],
    { id: 'opt-ap-method', name: '观察与记录卡片', x: 1290, y: 616, width: 510, height: 264 },
  );

  // 底部导航
  const prev = navPrev('opt-ap-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-ap-next', '进入概念图', 326, 260);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-ap-navhint', 618, 760, '认完器材后，点击「进入概念图」继续学习');

  add(p, kick, num, title, lead, diagramGroup, purpose, method, prev, next, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { duration: 320 });
  animate(diagramGroup, 'slideInLeft', { duration: 520 });
  animate(purpose, 'riseIn', { duration: 380 });
  animate(method, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  notes(p, '【约 2 分钟】请学生对照光具座上的器材，依次点击 6 个热点：点燃的蜡烛是发光物体，凸透镜是会聚元件，光屏用来承接实像，光具座固定器材并便于移动，刻度尺读出物距和像距，平行光源可帮助找到焦点与焦距。强调本实验的两个目的：找出成像规律与分界点，并学会用光路图解释现象。提醒学生实验前要调整烛焰、透镜和光屏的中心大致在同一高度。');
  return p;
}

// ---------------------------------------------------------------- 03 概念图
function buildConceptsPage(): Page {
  const p = page(
    'opt-concepts', '概念图',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'zoom', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c3-kicker', '概念建构 · CONCEPTS');
  const num = pageNum('opt-c3-num', '03 / 08');
  const title = pageTitle('opt-c3-title', '认识主光轴、焦点与两个距离', 1500);

  // 成像光路概念图（面板内相对坐标，f = 140px）
  const auxGroup = group(
    [
      rayArrow('opt-c3-aux-1', '辅助光线 1a · 平行主光轴', 220, 136, 580, 136, C.amber, 3),
      rayArrow('opt-c3-aux-2', '辅助光线 1b · 过焦点', 580, 136, 811, 300, C.amber, 3),
      rayArrow('opt-c3-aux-3', '辅助光线 2 · 过光心', 220, 136, 811, 300, C.flameSoft, 3),
      rayArrow('opt-c3-aux-4', '辅助光线 3a · 过焦点入射', 220, 136, 580, 300, '#7FE3D6', 3),
      rayArrow('opt-c3-aux-5', '辅助光线 3b · 平行射出', 580, 300, 811, 300, '#7FE3D6', 3),
    ],
    { id: 'opt-c3-aux', name: '辅助光路分组（初始隐藏）', x: 0, y: 0, width: 1160, height: 452, visible: false },
  );

  const diagramGroup = group(
    [
      panelBg('opt-c3-bg', '概念图底板', 0, 0, 1160, 452, 26),
      t({ id: 'opt-c3-diagram-label', name: '图题', x: 32, y: 16, width: 420, height: 32, text: '成像光路示意（f = 10 cm）', style: { fontSize: 21, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false } }),
      rayLine('opt-c3-axis', '主光轴', 48, 236, 1112, 236, '#7C99BE', 2, 0.7),
      shape('ellipse', { id: 'opt-c3-lens-glow', name: '透镜光晕', x: 534, y: 106, width: 92, height: 260, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 15 }, blendMode: 'screen' }),
      shape('ellipse', { id: 'opt-c3-lens', name: '凸透镜', x: 558, y: 126, width: 44, height: 220, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
      shape('ellipse', { id: 'opt-c3-lens-glint', name: '透镜高光', x: 568, y: 150, width: 10, height: 130, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
      shape('ellipse', { id: 'opt-c3-dot-f-right', name: '右侧焦点标记', x: 715, y: 231, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
      shape('ellipse', { id: 'opt-c3-dot-2f-right', name: '右侧二倍焦距标记', x: 855, y: 231, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
      rayArrow('opt-c3-obj', '物（蜡烛）', 220, 236, 220, 136, C.flameSoft, 5),
      t({ id: 'opt-c3-obj-label', name: '物标签', x: 160, y: 102, width: 120, height: 30, text: '物（蜡烛）', style: { fontSize: 20, fontWeight: 600, color: '#FFC58A', align: 'center', valign: 'middle', wrap: false } }),
      rayArrow('opt-c3-img', '像（倒立缩小）', 811, 236, 811, 300, C.cyan, 5),
      t({ id: 'opt-c3-img-label', name: '像标签', x: 772, y: 306, width: 130, height: 28, text: '像（实像）', style: { fontSize: 20, fontWeight: 600, color: '#8FF0E4', align: 'center', valign: 'middle', wrap: false } }),
      raySpan('opt-c3-dim-u', '物距尺寸线', 220, 344, 580, 344, C.amber, 3),
      raySpan('opt-c3-dim-v', '像距尺寸线', 580, 344, 811, 344, C.cyan, 3),
      auxGroup,
      spot('opt-c3-hs-axis', '热点 · 主光轴', 960, 208, '主光轴', '通过凸透镜两个球面球心的直线叫做主光轴，简称主轴；透镜的光心 O 就在主光轴上。', 'right', C.cyan, 320),
      spot('opt-c3-hs-f', '热点 · 焦点 F', 412, 208, '焦点 F', '平行于主光轴的光线经凸透镜折射后会聚于主光轴上的一点，叫做焦点 F。焦点到光心的距离叫焦距 f，本实验 f = 10 cm。', 'bottom', C.amber, 340),
      spot('opt-c3-hs-2f', '热点 · 二倍焦距 2F', 272, 208, '二倍焦距 2F', '2F 到光心的距离是焦距的两倍，本实验 2f = 20 cm。u > 2f 与 f < u < 2f 是以 2F 为界的两段，u = 2f 是放大与缩小的分界点。', 'bottom', C.cyan, 340),
      spot('opt-c3-hs-u', '热点 · 物距 u', 392, 308, '物距 u', '物距 u 是物体（烛焰）到凸透镜光心的距离。图中蜡烛在 2F 以外（u > 2f），所以成倒立、缩小的实像。', 'bottom', C.amber, 340),
      spot('opt-c3-hs-v', '热点 · 像距 v', 620, 308, '像距 v', '像距 v 是像到凸透镜光心的距离。成实像时像与物分居透镜两侧；图中像距 f < v < 2f，像比物小并且倒立。', 'bottom', C.cyan, 340),
    ],
    { id: 'opt-c3-diagram', name: '概念光路图卡片', x: 120, y: 210, width: 1160, height: 452 },
  );

  // 两张翻转卡片：实像与虚像
  const realFlip = flip({
    id: 'opt-c3-flip-real', name: '翻转卡片 · 实像', x: 1310, y: 210, width: 490, height: 280, radius: 24,
    titleSize: 28, bodySize: 20, hint: '点击翻转', shadow: cardShadow,
    front: { title: '实像：光会聚成', body: '由实际光线相交而成。\n它能在光屏上出现吗？点击翻面。', background: '#13243D', color: C.text, accent: C.cyan },
    back: { title: '实像 · 能用光屏承接', body: '由实际光线相交形成，\n能用光屏承接，\n像总是倒立的，与物异侧。', background: '#0F3A42', color: '#F1FFFD', accent: C.amber },
  });
  const virtualFlip = flip({
    id: 'opt-c3-flip-virtual', name: '翻转卡片 · 虚像', x: 1310, y: 512, width: 490, height: 280, radius: 24,
    titleSize: 28, bodySize: 20, hint: '点击翻转', shadow: cardShadow,
    front: { title: '虚像：光反向延长', body: '由折射光线的反向延长线相交而成。\n它能在光屏上出现吗？点击翻面。', background: '#13243D', color: C.text, accent: C.flameSoft },
    back: { title: '虚像 · 不能用光屏承接', body: '不是实际光线相交，而是折射光线的\n反向延长线相交，光屏承接不到；\n像总是正立的，与物同侧。', background: '#3B2A1D', color: '#FFF6EC', accent: C.amber },
  });
  const flipHint = t({
    id: 'opt-c3-flip-hint', name: '翻转卡片提示', x: 1310, y: 812, width: 490, height: 40,
    text: '翻面看区别：能否用光屏承接是判断实虚像的关键',
    style: { fontSize: 20, fontWeight: 400, color: C.textMuted, align: 'center', valign: 'middle', wrap: false },
  });

  // 左下：三个距离说明卡
  const explain = group(
    [
      panelBg('opt-c3-explain-bg', '距离说明底板', 0, 0, 780, 200, 22),
      icon({ id: 'opt-c3-explain-icon', name: '距离说明图标', x: 24, y: 18, width: 44, height: 44, icon: 'target', color: C.amber, strokeWidth: 2 }),
      t({ id: 'opt-c3-explain-title', name: '距离说明标题', x: 82, y: 18, width: 440, height: 42, text: '三个距离，别记混', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c3-explain-body', name: '距离说明正文', x: 24, y: 68, width: 732, height: 114, text: '物距 u：物体到透镜光心的距离；\n像距 v：像到透镜光心的距离；\n焦距 f：焦点到光心的距离，本实验 f = 10 cm。', style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'opt-c3-explain', name: '三个距离说明卡片', x: 120, y: 680, width: 780, height: 200 },
  );

  // 右下：辅助光路显隐按钮卡
  const toggleBtn = btn({
    id: 'opt-c3-toggle-btn', name: '显示隐藏辅助光路按钮', x: 24, y: 26, width: 316, height: 58,
    label: '显示 / 隐藏辅助光路', icon: 'eye', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 20, fontWeight: 600, radius: 16, borderColor: C.cyan, borderWidth: 2, paddingX: 16 },
  });
  interact(toggleBtn, 'click', [act.toggle('opt-c3-aux', 'fade')]);
  const toggleCard = group(
    [
      panelBg('opt-c3-toggle-bg', '辅助光路底板', 0, 0, 364, 200, 22),
      toggleBtn,
      t({ id: 'opt-c3-toggle-text', name: '辅助光路说明', x: 24, y: 98, width: 316, height: 76, text: '辅助光路：三条特殊光线\n（平行于主轴、过光心、过焦点）', style: { fontSize: 20, fontWeight: 400, color: C.textSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'opt-c3-toggle-card', name: '辅助光路显隐卡片', x: 916, y: 680, width: 364, height: 200 },
  );

  const prev = navPrev('opt-c3-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c3-next', '进入核心探究', 326, 270);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-c3-navhint', 624, 780, '点击卡片翻面；试试显示 / 隐藏辅助光路');

  add(p, kick, num, title, diagramGroup, realFlip, virtualFlip, flipHint, explain, toggleCard, prev, next, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(diagramGroup, 'slideInLeft', { duration: 560 });
  animate(realFlip, 'riseIn', { duration: 420 });
  animate(virtualFlip, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(explain, 'riseIn', { duration: 380 });
  animate(toggleCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  notes(p, '【约 3 分钟】先认识五个关键词：主光轴、焦点 F、二倍焦距 2F、物距 u 与像距 v。物距 u 是物到光心的距离，像距 v 是像到光心的距离，焦距 f 是焦点到光心的距离，本实验 f = 10 cm。点击两张翻转卡片对比实像与虚像：实像由实际光线相交而成，能被光屏承接且倒立；虚像由折射光线的反向延长线相交而成，光屏承接不到且正立。最后点击「显示 / 隐藏辅助光路」，观察三条特殊光线如何会聚成像。');
  return p;
}

// ---------------------------------------------------------------- 04 核心探究
interface CaseEntry {
  id: string;
  name: string;
  objectX: number;
  imageX: number;
  imageTipY: number;
  info: string;
  title: string;
  detail: string;
  badge: string;
  iconName: string;
  accent: string;
  screen: boolean;
  rays: { key: string; x1: number; y1: number; x2: number; y2: number; color: string; arrow: boolean; opacity?: number }[];
  imgLabelY: number;
  imgLabel?: { text: string; x: number; y: number; width: number };
}

/** 生成单个物距区间的光路 + 结论分组（面板原点 (120, 278)，相对坐标） */
function buildInquiryCase(entry: CaseEntry): SceneNode[] {
  const nodes: SceneNode[] = [];
  const prefix = `opt-c4-${entry.id}`;
  if (entry.screen) {
    nodes.push(
      shape('roundRect', { id: `${prefix}-screen`, name: '光屏', x: entry.imageX - 8, y: 90, width: 16, height: 325, radius: 6, fill: { type: 'linear', color: '#DCE8F6', color2: '#93A9C6', angle: 90, opacity: 0.32 }, stroke: { color: '#C9D9EC', width: 2, opacity: 0.85 } }),
      t({ id: `${prefix}-screen-label`, name: '光屏标签', x: entry.imageX - 34, y: 444, width: 68, height: 28, text: '光屏', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    );
  }
  for (const seg of entry.rays) {
    nodes.push(
      seg.arrow
        ? rayArrow(`${prefix}-${seg.key}`, `光线 ${seg.key}`, seg.x1, seg.y1, seg.x2, seg.y2, seg.color, 4, seg.opacity ?? 1)
        : rayLine(`${prefix}-${seg.key}`, `光线 ${seg.key}`, seg.x1, seg.y1, seg.x2, seg.y2, seg.color, 4, seg.opacity ?? 1),
    );
  }
  // 物体：竖直向上箭头 + 烛焰
  const objX = entry.objectX;
  nodes.push(
    shape('ellipse', { id: `${prefix}-flame`, name: '烛焰', x: objX - 10, y: 116, width: 20, height: 28, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 16, offsetX: 0, offsetY: 0, opacity: 0.7 } }),
    rayArrow(`${prefix}-obj`, '物（蜡烛）', objX, 230, objX, 140, C.flameSoft, 5),
    t({ id: `${prefix}-obj-label`, name: '物标签', x: objX - 36, y: 84, width: 72, height: 26, text: '蜡烛', style: { fontSize: 20, fontWeight: 600, color: '#FFC58A', align: 'center', valign: 'middle', wrap: false } }),
    rayArrow(`${prefix}-img`, '像', entry.imageX, 230, entry.imageX, entry.imageTipY, C.cyan, 5),
    t({ id: `${prefix}-img-label`, name: '像标签', x: entry.imgLabel ? entry.imgLabel.x : entry.imageX + 12, y: entry.imgLabel ? entry.imgLabel.y : entry.imageTipY <= 230 ? entry.imageTipY - 46 : entry.imageTipY - 44, width: entry.imgLabel ? entry.imgLabel.width : 56, height: 28, text: entry.imgLabel ? entry.imgLabel.text : '像', style: { fontSize: 20, fontWeight: 600, color: '#8FF0E4', align: entry.imgLabel ? 'center' : 'left', valign: 'middle', wrap: false } }),
    t({ id: `${prefix}-info`, name: '物距像距说明', x: 40, y: 444, width: 600, height: 28, text: entry.info, style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
  );
  // 结论卡（相对 y = 536 起，绝对 y = 814 起）
  nodes.push(
    shape('roundRect', { id: `${prefix}-concl-bg`, name: '结论卡底板', x: 0, y: 536, width: 1140, height: 86, radius: 18, fill: { type: 'linear', color: '#14283F', color2: '#101E34', angle: 145, opacity: 1 }, stroke: { color: '#2F547E', width: 1.5, opacity: 1 }, shadow: cardShadow }),
    shape('rect', { id: `${prefix}-concl-bar`, name: '结论强调条', x: 24, y: 552, width: 6, height: 48, radius: 3, fill: { type: 'solid', color: entry.accent } }),
    icon({ id: `${prefix}-concl-icon`, name: '结论图标', x: 48, y: 552, width: 48, height: 48, icon: entry.iconName, color: entry.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 12 }),
    t({ id: `${prefix}-concl-title`, name: '成像性质', x: 112, y: 542, width: 600, height: 40, text: entry.title, style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: `${prefix}-concl-detail`, name: '区间与应用', x: 112, y: 586, width: 700, height: 28, text: entry.detail, style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
    t({ id: `${prefix}-concl-badge`, name: '虚实提示', x: 860, y: 562, width: 258, height: 32, text: entry.badge, style: { fontSize: 20, fontWeight: 700, color: entry.accent, align: 'right', valign: 'middle', wrap: false } }),
  );
  return nodes;
}

function buildInquiryPage(): Page {
  const p = page(
    'opt-inquiry', '核心探究',
    { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 },
    { type: 'circle', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c4-kicker', '核心探究 · CORE INQUIRY');
  const num = pageNum('opt-c4-num', '04 / 08');
  const title = pageTitle('opt-c4-title', '物距变了，像会怎样变化？', 1300);

  // 共享舞台：光具座、凸透镜、主光轴与 F / 2F 标记（无入场片段）
  const stageBg = group(
    [
      panelBg('opt-c4-stage-bg', '光路舞台底板', 0, 0, 1140, 520, 26),
      t({ id: 'opt-c4-stage-label', name: '舞台标题', x: 28, y: 16, width: 520, height: 32, text: '光路演示区 · f = 10 cm · 2f = 20 cm', style: { fontSize: 21, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'opt-c4-bench', name: '光具座导轨', x: 40, y: 415, width: 1060, height: 22, radius: 11, fill: { type: 'linear', color: '#2B3F5C', color2: '#1B2C45', angle: 0, opacity: 1 }, stroke: { color: '#3B5B86', width: 1, opacity: 0.8 } }),
      shape('roundRect', { id: 'opt-c4-leg-l', name: '左支脚', x: 120, y: 437, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
      shape('roundRect', { id: 'opt-c4-leg-r', name: '右支脚', x: 960, y: 437, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
      rayLine('opt-c4-axis', '主光轴', 50, 230, 1090, 230, '#7C99BE', 2, 0.65),
      shape('ellipse', { id: 'opt-c4-lens-glow', name: '透镜光晕', x: 478, y: 96, width: 84, height: 268, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 14 }, blendMode: 'screen' }),
      shape('roundRect', { id: 'opt-c4-lens-post', name: '透镜支架', x: 513, y: 340, width: 14, height: 75, radius: 4, fill: { type: 'solid', color: '#3E5878' } }),
      shape('roundRect', { id: 'opt-c4-lens-base', name: '透镜底座', x: 494, y: 408, width: 52, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
      shape('ellipse', { id: 'opt-c4-lens', name: '凸透镜', x: 498, y: 120, width: 44, height: 220, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
      shape('ellipse', { id: 'opt-c4-lens-glint', name: '透镜高光', x: 508, y: 142, width: 10, height: 130, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
      shape('ellipse', { id: 'opt-c4-dot-2fl', name: '左侧 2F 标记', x: 315, y: 225, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
      shape('ellipse', { id: 'opt-c4-dot-fl', name: '左侧 F 标记', x: 415, y: 225, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
      shape('ellipse', { id: 'opt-c4-dot-fr', name: '右侧 F 标记', x: 615, y: 225, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
      shape('ellipse', { id: 'opt-c4-dot-2fr', name: '右侧 2F 标记', x: 715, y: 225, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
      t({ id: 'opt-c4-lbl-2fl', name: '左侧 2F 标签', x: 304, y: 196, width: 32, height: 26, text: '2F', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'opt-c4-lbl-fr-left', name: '左侧 F 标签', x: 406, y: 196, width: 28, height: 26, text: 'F', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'opt-c4-lbl-fr-right', name: '右侧 F 标签', x: 603, y: 196, width: 34, height: 26, text: 'F′', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'opt-c4-lbl-2fr', name: '右侧 2F 标签', x: 694, y: 196, width: 52, height: 26, text: '2F′', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'opt-c4-lens-label', name: '透镜标签', x: 478, y: 84, width: 84, height: 28, text: '凸透镜', style: { fontSize: 20, fontWeight: 500, color: C.cyan, align: 'center', valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-c4-stage', name: '光路舞台（共享底板）', x: 120, y: 278, width: 1140, height: 520 },
  );
  for (let i = 0; i < 11; i += 1) {
    // 刻度线作为舞台子节点追加到组内（在背景之后，透镜之下）
    stageBg.children.splice(3 + i, 0, shape('rect', { id: `opt-c4-tick-${i}`, name: '刻度线', x: 90 + i * 95, y: 418, width: 2, height: 12, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.5 } }));
  }

  // 四个物距区间的光路 + 结论分组
  const cases: CaseEntry[] = [
    {
      id: 'c1', name: 'u > 2f 缩小实像', objectX: 220, imageX: 670, imageTipY: 275,
      info: 'u = 30 cm（u > 2f）  ·  v = 15 cm（f < v < 2f）',
      title: '倒立、缩小的实像',
      detail: 'u > 2f  →  f < v < 2f ｜ 应用：照相机',
      badge: '实像 · 光屏可承接', iconName: 'image', accent: C.cyan, screen: true,
      rays: [
        { key: 'r1a', x1: 220, y1: 140, x2: 520, y2: 140, color: C.amber, arrow: false },
        { key: 'r1b', x1: 520, y1: 140, x2: 670, y2: 275, color: C.amber, arrow: true },
        { key: 'r2', x1: 220, y1: 140, x2: 670, y2: 275, color: C.flameSoft, arrow: true },
        { key: 'r3a', x1: 220, y1: 140, x2: 520, y2: 275, color: '#7FE3D6', arrow: false },
        { key: 'r3b', x1: 520, y1: 275, x2: 670, y2: 275, color: '#7FE3D6', arrow: true },
      ],
      imgLabelY: 232,
    },
    {
      id: 'c2', name: 'u = 2f 等大实像', objectX: 320, imageX: 720, imageTipY: 320,
      info: 'u = 20 cm = 2f  ·  v = 20 cm = 2f',
      title: '倒立、等大的实像',
      detail: 'u = 2f  →  v = 2f ｜ 放大与缩小的分界点',
      badge: '实像 · 光屏可承接', iconName: 'target', accent: C.amber, screen: true,
      rays: [
        { key: 'r1a', x1: 320, y1: 140, x2: 520, y2: 140, color: C.amber, arrow: false },
        { key: 'r1b', x1: 520, y1: 140, x2: 720, y2: 320, color: C.amber, arrow: true },
        { key: 'r2', x1: 320, y1: 140, x2: 720, y2: 320, color: C.flameSoft, arrow: true },
        { key: 'r3a', x1: 320, y1: 140, x2: 520, y2: 320, color: '#7FE3D6', arrow: false },
        { key: 'r3b', x1: 520, y1: 320, x2: 720, y2: 320, color: '#7FE3D6', arrow: true },
      ],
      imgLabelY: 280,
    },
    {
      id: 'c3', name: 'f < u < 2f 放大实像', objectX: 370, imageX: 820, imageTipY: 410,
      info: 'u = 15 cm（f < u < 2f）  ·  v = 30 cm（v > 2f）',
      title: '倒立、放大的实像',
      detail: 'f < u < 2f  →  v > 2f ｜ 应用：投影仪、幻灯机',
      badge: '实像 · 光屏可承接', iconName: 'monitor', accent: C.flameSoft, screen: true,
      rays: [
        { key: 'r1a', x1: 370, y1: 140, x2: 520, y2: 140, color: C.amber, arrow: false },
        { key: 'r1b', x1: 520, y1: 140, x2: 820, y2: 410, color: C.amber, arrow: true },
        { key: 'r2', x1: 370, y1: 140, x2: 820, y2: 410, color: C.flameSoft, arrow: true },
        { key: 'r3a', x1: 370, y1: 140, x2: 520, y2: 410, color: '#7FE3D6', arrow: false },
        { key: 'r3b', x1: 520, y1: 410, x2: 820, y2: 410, color: '#7FE3D6', arrow: true },
      ],
      imgLabelY: 330,
    },
    {
      id: 'c4', name: 'u < f 正立放大虚像', objectX: 470, imageX: 420, imageTipY: 50,
      info: 'u = 5 cm（u < f）  ·  像与物同侧，|v| = 10 cm（虚像）',
      title: '正立、放大的虚像',
      detail: 'u < f  →  像与物同侧 ｜ 应用：放大镜',
      badge: '虚像 · 光屏承接不到', iconName: 'zoomIn', accent: C.cyan, screen: false,
      rays: [
        { key: 'r1a', x1: 470, y1: 140, x2: 520, y2: 140, color: C.amber, arrow: false },
        { key: 'r1b', x1: 520, y1: 140, x2: 700, y2: 302, color: C.amber, arrow: true },
        { key: 'r2', x1: 470, y1: 140, x2: 620, y2: 410, color: C.flameSoft, arrow: true },
        { key: 'ext1', x1: 520, y1: 140, x2: 420, y2: 50, color: C.cyan, arrow: false, opacity: 0.65 },
        { key: 'ext2', x1: 520, y1: 230, x2: 420, y2: 50, color: C.cyan, arrow: false, opacity: 0.65 },
      ],
      imgLabelY: 86,
      imgLabel: { text: '虚像', x: 340, y: 88, width: 68 },
    },
  ];
  const caseGroups = cases.map((entry, index) => {
    const children: SceneNode[] = buildInquiryCase(entry);
    if (entry.id === 'c4') {
      children.push(
        t({ id: 'opt-c4-c4-screen-note', name: '虚像说明', x: 720, y: 150, width: 380, height: 30, text: '虚像不能用光屏承接', style: { fontSize: 20, fontWeight: 600, color: '#FFB48A', align: 'right', valign: 'middle', wrap: false } }),
      );
    }
    return group(children, {
      id: `opt-c4-case${index + 1}`,
      name: `成像情况 ${index + 1} · ${entry.name}`,
      x: 120, y: 278, width: 1140, height: 622,
      visible: index === 0,
    });
  });

  // 4 个物距区间按钮
  const caseIds = ['opt-c4-case1', 'opt-c4-case2', 'opt-c4-case3', 'opt-c4-case4'];
  const caseLabels = ['u > 2f', 'u = 2f', 'f < u < 2f', 'u < f'];
  const showCaseActions = (index: number): Action[] => {
    const actions: Action[] = [];
    caseIds.forEach((id, i) => {
      actions.push(i === index ? act.show(id, 'fade') : act.hide(id, 'fade'));
    });
    actions.push(act.hide('opt-c4-special', 'fade'));
    actions.push(act.setVar('u_case', caseLabels[index]));
    return actions;
  };
  const specialActions = (): Action[] => {
    const actions: Action[] = [];
    for (const id of caseIds) actions.push(act.hide(id, 'fade'));
    actions.push(act.show('opt-c4-special', 'pop'));
    actions.push(act.setVar('u_case', 'u = f（不成像）'));
    return actions;
  };
  const rangeLabels = ['u > 2f · 缩小实像', 'u = 2f · 等大实像', 'f < u < 2f · 放大实像', 'u < f · 正立虚像'];
  const rangeButtons: ButtonNode[] = rangeLabels.map((label, index) => {
    const button = btn({
      id: `opt-c4-btn-${index + 1}`, name: `区间按钮 ${index + 1} · ${label}`,
      x: 120 + index * 290, y: 206, width: 268, height: 56, label,
      icon: '', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: '#162A45', hoverBackground: '#224067', textColor: C.text, fontSize: 20, fontWeight: 600, radius: 16, borderColor: '#3B5B86', borderWidth: 2, paddingX: 14 },
    });
    interact(button, 'click', showCaseActions(index));
    animate(button, 'pop', { trigger: 'click', duration: 360 });
    return button;
  });

  // 右侧控制面板：滑块、动态文本、当前区间与自动判断按钮
  const sliderNode = slider({
    id: 'opt-c4-slider', name: '物距滑块', x: 28, y: 186, width: 454, height: 120,
    label: '物距 u', min: 5, max: 30, step: 1, value: 15, unit: 'cm', decimals: 0,
    showValue: true, variableName: 'u_cm', syncFromVariable: false,
    trackColor: '#243A5A', fillColor: C.amber, thumbColor: C.flame, textColor: C.text, fontSize: 22,
  });

  const autoBtn = btn({
    id: 'opt-c4-auto', name: '按物距自动判断区间按钮', x: 28, y: 506, width: 454, height: 58,
    label: '按物距自动判断区间', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 22, fontWeight: 600, radius: 16, borderColor: C.cyan, borderWidth: 2, paddingX: 20 },
  });
  const autoActions: Action[] = [
    act.branch(when('u_cm', 'gt', '20'), showCaseActions(0), [
      act.branch(when('u_cm', 'gt', '10'), [
        act.branch(when('u_cm', 'eq', '20'), showCaseActions(1), showCaseActions(2)),
      ], [
        act.branch(when('u_cm', 'lt', '10'), showCaseActions(3), specialActions()),
      ]),
    ]),
  ];
  interact(autoBtn, 'click', autoActions);
  animate(autoBtn, 'pop', { trigger: 'click', duration: 360 });

  const specialHint = group(
    [
      shape('roundRect', { id: 'opt-c4-special-bg', name: '不成像提示底板', x: 0, y: 0, width: 454, height: 98, radius: 16, fill: { type: 'solid', color: '#3A2A1A' }, stroke: { color: '#FFB347', width: 1.5 } }),
      icon({ id: 'opt-c4-special-icon', name: '不成像提示图标', x: 14, y: 16, width: 32, height: 32, icon: 'warning', color: '#FFB347', strokeWidth: 2 }),
      t({ id: 'opt-c4-special-text', name: '不成像提示文字', x: 54, y: 12, width: 386, height: 74, text: 'u = f = 10 cm 时不成像：折射光线平行射出，光屏上承接不到像。', style: { fontSize: 20, fontWeight: 500, color: '#FFE2BC', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'opt-c4-special', name: 'u = f 不成像提示（初始隐藏）', x: 28, y: 578, width: 454, height: 98, visible: false },
  );

  const controlPanel = group(
    [
      panelBg('opt-c4-panel-bg', '控制面板底板', 0, 0, 510, 694, 26),
      icon({ id: 'opt-c4-panel-icon', name: '控制面板图标', x: 28, y: 26, width: 56, height: 56, icon: 'zoomIn', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'opt-c4-panel-title', name: '控制面板标题', x: 100, y: 32, width: 380, height: 44, text: '拖动滑块，观察物距', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c4-value', name: '物距动态数值', x: 28, y: 100, width: 454, height: 72, text: '物距 u = {{u_cm}} cm', background: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, padding: 8, radius: 16, style: { fontSize: 42, fontWeight: 800, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      sliderNode,
      t({ id: 'opt-c4-slider-hint', name: '滑块操作提示', x: 28, y: 320, width: 454, height: 36, text: '拖动滑块观察物距变化', style: { fontSize: 23, fontWeight: 600, color: C.cyan, valign: 'middle', wrap: false } }),
      t({ id: 'opt-c4-slider-note', name: '滑块说明', x: 28, y: 362, width: 454, height: 86, text: '滑块实时显示物距数值；上方 4 个区间按钮用于切换对应的光路图与成像性质。', style: { fontSize: 20, fontWeight: 400, color: C.textMuted, lineHeight: 1.6, wrap: true } }),
      t({ id: 'opt-c4-case-var', name: '当前区间动态文本', x: 28, y: 460, width: 454, height: 34, text: '当前区间：{{u_case}}', style: { fontSize: 22, fontWeight: 600, color: '#8FF0E4', valign: 'middle', wrap: false } }),
      autoBtn,
      specialHint,
    ],
    { id: 'opt-c4-panel', name: '物距控制面板', x: 1290, y: 206, width: 510, height: 694 },
  );

  const prev = navPrev('opt-c4-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c4-next', '查看数据与规律', 326, 270);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-c4-navhint', 624, 800, '先点区间按钮切换光路，再拖滑块并试试「自动判断」');

  add(p, stageBg, ...caseGroups, ...rangeButtons, controlPanel, prev, next, hint);

  // 每次进入本页重置物距与区间变量，保证滑块初值与自动判断一致
  interact(p, 'pageEnter', [act.setVar('u_cm', '15'), act.setVar('u_case', 'u > 2f')]);

  // 入场节奏：共享舞台淡入 → 四个区间按钮同拍出现 → 控制面板 → 底部导航，总时长约 1.9 秒
  animate(stageBg, 'zoomIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(rangeButtons[0], 'riseIn', { duration: 340 });
  for (let i = 1; i < rangeButtons.length; i += 1) {
    animate(rangeButtons[i], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  }
  animate(controlPanel, 'riseIn', { duration: 460 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  notes(p, '【约 6 分钟 · 互动重点】先点 4 个区间按钮：u > 2f 成倒立缩小实像（照相机），u = 2f 成倒立等大实像，f < u < 2f 成倒立放大实像（投影仪），u < f 成正立放大虚像（放大镜）；每次切换只显示对应光路与结论卡。再拖动右侧滑块改变物距 u，动态文本会实时显示「物距 u = {{u_cm}} cm」；点击「按物距自动判断区间」会依据 u 自动切换到对应光路，当 u = 10 cm（u = f）时提示不成像。滑块用于演示物距数值变化，区间按钮负责切换成像光路，请引导学生把两者结合观察。');
  return p;
}

// ---------------------------------------------------------------- 05 数据与规律
function buildDataPage(): Page {
  const p = page(
    'opt-data', '数据与规律',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 150 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c5-kicker', '数据与规律 · DATA & RULES');
  const num = pageNum('opt-c5-num', '05 / 08');
  const title = pageTitle('opt-c5-title', '数据与规律：物距变大，像距怎样变？', 1560);

  const chartNode = chart({
    id: 'opt-c5-chart', name: '物距与像距变化趋势折线图', x: 1020, y: 214, width: 780, height: 414,
    chartType: 'line', title: '物距 u 与像距 v 的变化趋势（成实像，单位：cm）',
    categories: ['u=40', 'u=30', 'u=25', 'u=20', 'u=15', 'u=12'],
    series: [
      { name: '物距 u', values: [40, 30, 25, 20, 15, 12], color: C.amber },
      { name: '像距 v', values: [13.3, 15, 16.7, 20, 30, 60], color: C.cyan },
    ],
    options: {
      palette: [C.amber, C.cyan, C.flameSoft, C.cyanLight], showLegend: true, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 70, smooth: true, pointRadius: 5, valuePrefix: '', valueSuffix: '', fontSize: 17, titleSize: 22,
      titleColor: C.text, textColor: '#B9CBE2', axisColor: '#3A5578', gridColor: '#1E3352', barRadius: 8,
      background: C.panel, radius: 22, padding: 22, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const tableLabel = t({
    id: 'opt-c5-table-label', name: '表格标题', x: 120, y: 214, width: 600, height: 32,
    text: '表 1 · 实验记录（示例数据）', style: { fontSize: 22, fontWeight: 600, color: C.cyan, valign: 'middle', wrap: false },
  });

  const tableNode = table({
    id: 'opt-c5-table', name: '凸透镜成像实验数据表', x: 120, y: 248, width: 860, height: 334,
    columns: ['物距 u/cm', '像距 v/cm', '像高/物高', '成像性质'],
    rows: [
      ['40', '13.3', '0.33', '倒立、缩小实像（照相机）'],
      ['30', '15', '0.50', '倒立、缩小实像'],
      ['25', '16.7', '0.67', '倒立、缩小实像'],
      ['20', '20', '1.00', '倒立、等大实像（分界点）'],
      ['15', '30', '2.00', '倒立、放大实像（投影仪）'],
      ['12', '60', '5.00', '倒立、放大实像（v 很大）'],
    ],
    columnWeights: [1.05, 1.05, 1.0, 2.5],
    style: {
      headerBg: '#1D3A5C', headerColor: C.amber, rowBg: '#0F1D32', altRowBg: '#132540',
      borderColor: '#26405F', borderWidth: 1, textColor: '#E4EEFB', fontSize: 20, headerFontSize: 20,
      paddingX: 16, rowHeight: 46, headerHeight: 52, radius: 16, align: 'center',
    },
    shadow: cardShadow,
  });

  const tableNote = t({
    id: 'opt-c5-table-note', name: '表格数据说明', x: 122, y: 594, width: 860, height: 32,
    text: '示例数据：f = 10 cm，按 1/u + 1/v = 1/f 计算并取近似值，仅作教学示意。',
    style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const formulaCard = group(
    [
      panelBg('opt-c5-formula-bg', '公式卡底板', 0, 0, 860, 244, 24),
      t({ id: 'opt-c5-formula-title', name: '公式卡标题', x: 26, y: 16, width: 360, height: 38, text: '成像公式与规律', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c5-formula', name: '凸透镜成像公式', x: 26, y: 60, width: 360, height: 54, text: '1/f = 1/u + 1/v', style: { fontFamily: MONO, fontSize: 36, fontWeight: 700, color: C.amber, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'opt-c5-formula-sub', name: '公式适用说明', x: 26, y: 122, width: 350, height: 30, text: '成实像时：f = 10 cm，u、v 取正值', style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
      t({ id: 'opt-c5-example', name: '公式示例', x: 26, y: 168, width: 348, height: 48, text: '例：u = 20 cm → v = 20 cm', background: { type: 'linear', color: '#17304C', color2: '#12243B', angle: 145, opacity: 1 }, padding: 6, radius: 12, style: { fontFamily: MONO, fontSize: 20, fontWeight: 600, color: C.cyanLight, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      shape('rect', { id: 'opt-c5-formula-divider', name: '公式卡分隔线', x: 386, y: 26, width: 2, height: 192, fill: { type: 'solid', color: C.lineSoft } }),
      t({ id: 'opt-c5-bullets', name: '成像规律要点', x: 410, y: 22, width: 430, height: 126, text: '· u > 2f：倒立、缩小实像，f < v < 2f\n· u = 2f：倒立、等大实像，v = 2f\n· f < u < 2f：倒立、放大实像，v > 2f', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, lineHeight: 1.8, wrap: true } }),
      t({ id: 'opt-c5-warning', name: '易错点提醒', x: 410, y: 150, width: 430, height: 76, text: '易错：u = f 不成像；u < f 成虚像。\n虚像与物同侧，光屏承接不到。', style: { fontSize: 20, fontWeight: 600, color: C.amber, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'opt-c5-formula-card', name: '成像公式与规律卡片', x: 120, y: 640, width: 860, height: 244 },
  );

  const insightCard = group(
    [
      panelBg('opt-c5-insight-bg', '规律洞察底板', 0, 0, 780, 240, 24),
      icon({ id: 'opt-c5-insight-icon', name: '规律洞察图标', x: 24, y: 14, width: 48, height: 48, icon: 'lightbulb', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 14 }),
      t({ id: 'opt-c5-insight-title', name: '规律洞察标题', x: 86, y: 18, width: 420, height: 38, text: '两条规律，一眼看懂', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c5-insight-body', name: '规律洞察正文', x: 26, y: 74, width: 728, height: 148, text: '① 物近像远像变大：成实像时，u 减小，v 增大，像变大。\n② u = 2f 是放大与缩小的分界点；u = f 是实像与虚像的分界点。\n③ 口诀：一倍焦距分虚实，二倍焦距分大小。', style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.85, wrap: true } }),
    ],
    { id: 'opt-c5-insight-card', name: '规律洞察卡片', x: 1020, y: 644, width: 780, height: 240 },
  );

  const prev = navPrev('opt-c5-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c5-next', '走进生活应用', 326, 260);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-c5-navhint', 612, 800, '读表看趋势：成实像时，物距 u 越小，像距 v 越大、像越大');

  add(p, kick, num, title, chartNode, tableLabel, tableNode, tableNote, formulaCard, insightCard, prev, next, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 460 });
  animate(chartNode, 'chartReveal', { startMode: 'withPrev', delay: 80, duration: 900 });
  animate(tableLabel, 'fadeIn', { duration: 340 });
  animate(tableNode, 'slideInLeft', { duration: 500 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(formulaCard, 'riseIn', { duration: 420 });
  animate(insightCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  notes(p, '【约 4 分钟】阅读表格中的 6 组实验记录（示例数据，f = 10 cm）：u 从 40 cm 减小到 12 cm 时，像距 v 从 13.3 cm 增大到 60 cm，像高比由 0.33 增大到 5.00，说明成实像时「物近像远像变大」。再看折线图：两条曲线在 u = v = 20 cm 处相交，这就是 2f 等大分界点。记住成实像时的公式 1/f = 1/u + 1/v，并特别提醒：u = f = 10 cm 时不成像，u < f 时成虚像且与物同侧。');
  return p;
}

// ---------------------------------------------------------------- 06 生活应用
function buildApplicationsPage(): Page {
  const p = page(
    'opt-apps', '生活应用',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c6-kicker', '生活应用 · APPLICATIONS');
  const num = pageNum('opt-c6-num', '06 / 08');
  const title = pageTitle('opt-c6-title', '生活中的凸透镜：三种镜头，三种像', 1560);

  const tabsNode = tabs({
    id: 'opt-c6-tabs', name: '三种应用标签页', x: 120, y: 212, width: 1040, height: 440, layout: 'top', activeIndex: 0,
    items: [
      {
        id: 'opt-c6-tab-camera', label: '照相机', icon: 'image',
        title: '照相机：把远方装进底片',
        body: '物距范围：u > 2f（被拍景物远在二倍焦距以外）\n成像特点：倒立、缩小的实像，像距 f < v < 2f\n对应区间：u > 2f —— 像比物小，胶片或传感器能承接\n调节方式：景物靠近镜头时，镜头到胶片的距离略增大。',
      },
      {
        id: 'opt-c6-tab-projector', label: '投影仪', icon: 'monitor',
        title: '投影仪：把小画面放成大屏幕',
        body: '物距范围：f < u < 2f（投影片放在一倍与二倍焦距之间）\n成像特点：倒立、放大的实像，像距 v > 2f\n对应区间：f < u < 2f —— 像比物大，屏幕在二倍焦距以外\n调节方式：适当增大投影仪到屏幕的距离，画面会变得更大。',
      },
      {
        id: 'opt-c6-tab-magnifier', label: '放大镜', icon: 'zoomIn',
        title: '放大镜：让细小的文字看得清',
        body: '物距范围：u < f（把物体放在一倍焦距以内，靠近透镜）\n成像特点：正立、放大的虚像，像与物在透镜同侧\n对应区间：u < f —— 光屏承接不到，只能透过透镜用眼观察\n调节方式：放大镜适当远离物体（不超焦距）时，像会更大。',
      },
    ],
    style: {
      accent: C.amber, cardBg: C.panel, cardBorder: C.panelLine, tabBg: '#152842',
      activeTabColor: C.amber, tabColor: '#9DB3CE', titleColor: C.text, bodyColor: '#C9D9EC',
      tabRadius: 12, cardRadius: 22, fontSize: 20, titleSize: 28, tabSize: 21,
    },
    shadow: cardShadow,
  });

  // 右侧照相机结构导览卡
  const cameraCard = group(
    [
      panelBg('opt-c6-camera-bg', '相机导览底板', 0, 0, 600, 440, 26),
      t({ id: 'opt-c6-camera-title', name: '相机导览标题', x: 26, y: 18, width: 420, height: 40, text: '照相机结构导览', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c6-camera-sub', name: '相机导览提示', x: 26, y: 58, width: 420, height: 28, text: '点击光点，查看相机关键部件', style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
      // 取景器与机身（先取景器后机身，机身挡住取景器下半部分）
      shape('roundRect', { id: 'opt-c6-viewfinder', name: '取景器', x: 140, y: 90, width: 110, height: 34, radius: 10, fill: { type: 'solid', color: '#2A4468' }, stroke: { color: '#4D73A3', width: 1.5 } }),
      shape('roundRect', { id: 'opt-c6-body', name: '相机机身', x: 90, y: 112, width: 420, height: 200, radius: 30, fill: { type: 'linear', color: '#1B2D48', color2: '#122038', angle: 145, opacity: 1 }, stroke: { color: '#3B5B86', width: 2 } }),
      shape('roundRect', { id: 'opt-c6-shutter', name: '快门按钮', x: 420, y: 84, width: 50, height: 28, radius: 12, fill: { type: 'solid', color: C.amber } }),
      // 镜头
      shape('ellipse', { id: 'opt-c6-lens-outer', name: '镜头外环', x: 250, y: 140, width: 144, height: 144, fill: { type: 'solid', color: '#0C1728' }, stroke: { color: C.cyan, width: 4 }, shadow: { enabled: true, color: C.cyan, blur: 22, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
      shape('ellipse', { id: 'opt-c6-lens-inner', name: '镜头镜片', x: 278, y: 168, width: 88, height: 88, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.75 }, stroke: { color: '#E4FFFB', width: 2 } }),
      shape('ellipse', { id: 'opt-c6-lens-glint', name: '镜片高光', x: 298, y: 184, width: 26, height: 26, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
      // 胶片 / 感光元件
      shape('roundRect', { id: 'opt-c6-film', name: '胶片感光元件', x: 428, y: 150, width: 54, height: 116, radius: 8, fill: { type: 'linear', color: '#EAF2FF', color2: '#B6C8DF', angle: 90, opacity: 1 }, stroke: { color: '#F5FAFF', width: 1.5, opacity: 0.85 } }),
      icon({ id: 'opt-c6-film-icon', name: '胶片图像图标', x: 444, y: 190, width: 24, height: 24, icon: 'image', color: '#3B5B86', strokeWidth: 2.2 }),
      // 入射光线
      rayLine('opt-c6-beam-1', '景物光线 1', 26, 170, 84, 170, C.amber, 3, 0.8),
      rayLine('opt-c6-beam-2', '景物光线 2', 26, 212, 84, 212, C.amber, 3, 0.8),
      rayLine('opt-c6-beam-3', '景物光线 3', 26, 254, 84, 254, C.amber, 3, 0.8),
      // 四个导览热点
      spot('opt-c6-hs-lens', '热点 · 镜头', 294, 184, '镜头（凸透镜）', '镜头由凸透镜组成。被拍景物到镜头的距离 u > 2f，在镜头另一侧 f < v < 2f 处成倒立、缩小的实像。', 'bottom', C.cyan, 360),
      spot('opt-c6-hs-film', '热点 · 胶片', 430, 180, '胶片（感光元件）', '胶片或感光元件相当于光屏，能承接镜头所成的倒立、缩小实像。按下快门，像就被记录下来。', 'top', C.amber, 360),
      spot('opt-c6-hs-shutter', '热点 · 快门', 420, 76, '快门', '按下快门可以控制曝光时间，让胶片记录下清晰的瞬间。景物越靠近镜头（仍大于 2f），所成的像越大。', 'top', '#FFB347', 340),
      spot('opt-c6-hs-viewfinder', '热点 · 取景器', 160, 72, '取景器', '取景器帮助拍摄者看清拍摄范围，确定构图后再按下快门。它本身不参与成像。', 'left', '#9DB9D9', 320),
      // 底部总结
      t({ id: 'opt-c6-camera-summary', name: '相机成像总结', x: 26, y: 340, width: 548, height: 34, text: '对应区间：u > 2f → 倒立、缩小的实像（f < v < 2f）', style: { fontSize: 21, fontWeight: 600, color: C.cyan, valign: 'middle', wrap: false } }),
      t({ id: 'opt-c6-camera-hint', name: '相机成像提示', x: 26, y: 380, width: 548, height: 36, text: '镜头相当于凸透镜，胶片相当于光屏。', style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-c6-camera', name: '照相机结构导览卡片', x: 1200, y: 212, width: 600, height: 440 },
  );

  // 底部三句速记
  const strip = group(
    [
      panelBg('opt-c6-strip-bg', '速记条底板', 0, 0, 1680, 212, 24),
      t({ id: 'opt-c6-strip-title', name: '速记条标题', x: 28, y: 16, width: 140, height: 38, text: '速记口诀', style: { fontSize: 28, fontWeight: 700, color: C.amber, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c6-strip-mnemonic', name: '速记口诀内容', x: 178, y: 20, width: 700, height: 32, text: '一倍焦距分虚实，二倍焦距分大小', style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'opt-c6-chip1-bg', name: '速记卡片 1 底板', x: 28, y: 72, width: 520, height: 116, radius: 18, fill: { type: 'solid', color: '#152A47' }, stroke: { color: C.lineSoft, width: 1.5 } }),
      icon({ id: 'opt-c6-chip1-icon', name: '照相机图标', x: 50, y: 100, width: 56, height: 56, icon: 'image', color: C.amber, strokeWidth: 2 }),
      t({ id: 'opt-c6-chip1-title', name: '速记卡片 1 标题', x: 124, y: 86, width: 400, height: 38, text: '照相机 · u > 2f', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c6-chip1-sub', name: '速记卡片 1 说明', x: 124, y: 130, width: 410, height: 36, text: '倒立、缩小的实像｜f < v < 2f', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'opt-c6-chip2-bg', name: '速记卡片 2 底板', x: 580, y: 72, width: 520, height: 116, radius: 18, fill: { type: 'solid', color: '#152A47' }, stroke: { color: C.lineSoft, width: 1.5 } }),
      icon({ id: 'opt-c6-chip2-icon', name: '投影仪图标', x: 602, y: 100, width: 56, height: 56, icon: 'monitor', color: C.flameSoft, strokeWidth: 2 }),
      t({ id: 'opt-c6-chip2-title', name: '速记卡片 2 标题', x: 676, y: 86, width: 400, height: 38, text: '投影仪 · f < u < 2f', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c6-chip2-sub', name: '速记卡片 2 说明', x: 676, y: 130, width: 410, height: 36, text: '倒立、放大的实像｜v > 2f', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'opt-c6-chip3-bg', name: '速记卡片 3 底板', x: 1132, y: 72, width: 520, height: 116, radius: 18, fill: { type: 'solid', color: '#152A47' }, stroke: { color: C.lineSoft, width: 1.5 } }),
      icon({ id: 'opt-c6-chip3-icon', name: '放大镜图标', x: 1154, y: 100, width: 56, height: 56, icon: 'zoomIn', color: C.cyan, strokeWidth: 2 }),
      t({ id: 'opt-c6-chip3-title', name: '速记卡片 3 标题', x: 1228, y: 86, width: 400, height: 38, text: '放大镜 · u < f', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c6-chip3-sub', name: '速记卡片 3 说明', x: 1228, y: 130, width: 410, height: 36, text: '正立、放大的虚像｜物像同侧', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-c6-strip', name: '三句速记条', x: 120, y: 668, width: 1680, height: 212 },
  );

  const prev = navPrev('opt-c6-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c6-next', '易错辨析与检测', 326, 290);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-c6-navhint', 648, 760, '切换标签看三种应用，点击右侧光点认识相机部件');

  add(p, kick, num, title, tabsNode, cameraCard, strip, prev, next, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(tabsNode, 'slideInLeft', { duration: 540 });
  animate(cameraCard, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 540 });
  animate(strip, 'riseIn', { duration: 440 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  notes(p, '【约 3 分钟】依次切换三个标签页：照相机对应 u > 2f，成倒立、缩小的实像，胶片相当于光屏；投影仪对应 f < u < 2f，成倒立、放大的实像，像距 v > 2f；放大镜对应 u < f，成正立、放大的虚像，像与物在透镜同侧。点击右侧照相机导览的 4 个热点，认识镜头（凸透镜）、胶片（感光元件）、快门和取景器，把物理规律与生活应用一一对应起来。最后带读速记口诀。');
  return p;
}

// ---------------------------------------------------------------- 07 易错辨析与检测
function buildQuizPage(): Page {
  const p = page(
    'opt-quiz', '易错辨析与检测',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c7-kicker', '易错辨析 · CHECK');
  const num = pageNum('opt-c7-num', '07 / 08');
  const title = pageTitle('opt-c7-title', '易错辨析与随堂检测', 1300);

  const blankNode = fillBlank({
    id: 'opt-c7-fill', name: '凸透镜成像规律填空', x: 120, y: 200, width: 860, height: 424,
    prefix: '填空 · 规律巩固',
    question: '当 u > 2f 时，成倒立、____的实像；当 u < f 时，成正立、放大的____。',
    blanks: [
      { id: 'opt-c7-blank1', label: '第 1 空 · 倒立、____的实像', placeholder: '如：缩小', answers: ['缩小'], width: 180 },
      { id: 'opt-c7-blank2', label: '第 2 空 · 正立、放大的____', placeholder: '如：虚像', answers: ['虚', '虚像'], width: 180 },
    ],
    explanation: 'u > 2f 成倒立、缩小的实像；u < f 成正立、放大的虚像，虚像与物在透镜同侧，光屏承接不到。',
    correctText: '全部填对！成像规律记牢了。',
    wrongText: '还有空没填对，再想想 u 与 f、2f 的位置关系。',
    variableName: 'blank_score',
    style: {
      questionColor: C.text, textColor: '#E4EEFB', cardBg: C.panel, cardBorder: C.panelLine,
      inputBg: '#0A1628', inputBorder: '#3B5B86', focusColor: C.amber, accent: C.amber,
      correctColor: C.green, wrongColor: C.red, fontSize: 20, questionSize: 26, radius: 20,
    },
    shadow: cardShadow,
  });

  const flipNode = flip({
    id: 'opt-c7-flip', name: '易错辨析 · 实像与虚像', x: 120, y: 640, width: 860, height: 250, radius: 24,
    titleSize: 28, bodySize: 20, hint: '点击翻面看辨析', shadow: cardShadow,
    front: { title: '易错辨析：实像和虚像，都能看见吗？', body: '实像和虚像都能被眼睛看到——\n它们最大的区别是什么？点击翻面。', background: '#13243D', color: C.text, accent: C.flameSoft },
    back: { title: '判断标准：能否用光屏承接', body: '实像由实际光线相交而成，能用光屏承接；\n虚像由折射光线的反向延长线相交而成，光屏承接不到。', background: '#3B2A1D', color: '#FFF6EC', accent: C.amber },
  });

  const quizNode = quiz({
    id: 'opt-c7-quiz', name: '随堂选择题 · 投影仪的物距', x: 1010, y: 200, width: 790, height: 536,
    prefix: '检测 · 第 1 题（选择题）',
    question: '用凸透镜做投影仪时，物体应放在什么位置，才能成倒立、放大的实像？',
    options: [
      { id: 'opt-c7-opt-a', text: 'u > 2f', correct: false },
      { id: 'opt-c7-opt-b', text: 'u = 2f', correct: false },
      { id: 'opt-c7-opt-c', text: 'f < u < 2f', correct: true },
      { id: 'opt-c7-opt-d', text: 'u < f', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '投影仪利用 f < u < 2f 时成倒立、放大的实像，像距 v > 2f。',
    correctText: '回答正确！f < u < 2f 时成倒立、放大的实像。',
    wrongText: '再想想：投影仪的像比物大，物距应在 f 与 2f 之间。',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 28, radius: 20,
    },
    shadow: cardShadow,
  });

  const timerNode = timer({
    id: 'opt-c7-timer', name: '60 秒倒计时', x: 1010, y: 750, width: 360, height: 140,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.text, bg: C.panel, borderColor: C.panelLine, accent: C.amber, fontSize: 44, radius: 20 },
    shadow: cardShadow,
  });

  const okText = t({
    id: 'opt-c7-ok', name: '全对反馈', x: 20, y: 104, width: 372, height: 30, text: '两题全对！成像规律掌握得很扎实。',
    style: { fontSize: 20, fontWeight: 600, color: C.green, valign: 'middle', wrap: false },
  });
  okText.visible = false;
  const retryText = t({
    id: 'opt-c7-retry', name: '待巩固反馈', x: 20, y: 104, width: 372, height: 30, text: '还有题需再想想，回看第 4、5 页。',
    style: { fontSize: 20, fontWeight: 600, color: '#FFB347', valign: 'middle', wrap: false },
  });
  retryText.visible = false;

  const checkBtn = btn({
    id: 'opt-c7-check', name: '查看检测结果按钮', x: 20, y: 54, width: 186, height: 46,
    label: '查看结果', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 20, fontWeight: 600, radius: 14, borderColor: C.cyan, borderWidth: 2, paddingX: 16 },
  });
  interact(checkBtn, 'click', [
    act.hide('opt-c7-ok', 'fade'),
    act.hide('opt-c7-retry', 'fade'),
    act.wait(250),
    act.branch(when('quiz_score', 'eq', 'correct'), [
      act.branch(when('blank_score', 'eq', '1'), [
        act.show('opt-c7-ok', 'pop'),
      ], [
        act.show('opt-c7-retry', 'rise'),
      ]),
    ], [
      act.show('opt-c7-retry', 'rise'),
    ]),
  ]);

  const resultCard = group(
    [
      panelBg('opt-c7-result-bg', '检测反馈底板', 0, 0, 410, 140, 20),
      t({ id: 'opt-c7-result-title', name: '检测反馈标题', x: 20, y: 10, width: 200, height: 36, text: '检测反馈', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c7-result-hint', name: '检测反馈提示', x: 196, y: 14, width: 196, height: 28, text: '两题完成后查看', style: { fontSize: 20, fontWeight: 400, color: C.textMuted, align: 'right', valign: 'middle', wrap: false } }),
      checkBtn,
      okText,
      retryText,
    ],
    { id: 'opt-c7-result', name: '检测反馈卡片', x: 1390, y: 750, width: 410, height: 140 },
  );

  const prev = navPrev('opt-c7-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c7-next', '进入课堂小结', 326, 250);
  interact(next, 'click', [act.next()]);
  const resetBtn = btn({
    id: 'opt-c7-reset', name: '重置本页按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 23 },
  });
  interact(resetBtn, 'click', [act.setVar('quiz_score', '0'), act.setVar('blank_score', '0'), act.resetPage()]);
  const hint = navHint('opt-c7-navhint', 606, 940, '先填两空并点「提交检查」，再答选择题，最后点「查看结果」');

  add(p, kick, num, title, quizNode, blankNode, flipNode, timerNode, resultCard, prev, next, resetBtn, hint);

  // 进入本页时清空上一轮作答记录
  interact(p, 'pageEnter', [act.setVar('quiz_score', '0'), act.setVar('blank_score', '0')]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 440 });
  animate(quizNode, 'slideInRight', { duration: 460 });
  animate(blankNode, 'fadeIn', { duration: 420 });
  animate(flipNode, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(timerNode, 'riseIn', { duration: 320 });
  animate(resultCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  notes(p, '【约 4 分钟】先看左下角翻转卡片，辨析易错点：实像和虚像都能被眼睛看到，区别在于能否用光屏承接——实像由实际光线相交而成，虚像由反向延长线相交而成。然后完成左侧填空题（u > 2f 成倒立缩小实像；u < f 成正立放大虚像）和右侧选择题（投影仪物距 f < u < 2f），可点击计时器的「开始」开启 60 秒倒计时。两题完成后点击右侧「查看结果」，系统会按答题变量给出反馈；「重置本页」会清空作答变量并重置页面，便于重新检测。');
  return p;
}

// ---------------------------------------------------------------- 08 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'opt-summary', '课堂小结',
    { type: 'gradient', color: '#0A1220', color2: '#111C30', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 彩带粒子：位于最底层，进入页面自动播放一次
  const confetti = effect({
    id: 'opt-sm-confetti', name: '课堂庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 36, speed: 0.9, size: 0.9, loop: false, autoPlay: true,
  });
  const glowCyan = shape('ellipse', { id: 'opt-sm-glow-cyan', name: '青蓝环境光晕', x: 1260, y: 60, width: 640, height: 640, fill: { type: 'solid', color: C.cyan, opacity: 0.05 }, filters: { blur: 12 } });
  const glowWarm = shape('ellipse', { id: 'opt-sm-glow-warm', name: '暖黄环境光晕', x: 80, y: 600, width: 480, height: 480, fill: { type: 'solid', color: C.amber, opacity: 0.05 }, filters: { blur: 12 } });

  const kick = kicker('opt-sm-kicker', '课堂小结 · SUMMARY', C.amber);
  const num = pageNum('opt-sm-num', '08 / 08');
  const title = pageTitle('opt-sm-title', '三句话，记住凸透镜成像规律', 1500);
  title.style.fontSize = 56;

  // 四条规律卡片
  const rules = [
    { accent: C.amber, iconName: 'image', title: 'u > 2f · 照相机', body: '倒立、缩小的实像；\n像距 f < v < 2f；\n物近像远像变大。' },
    { accent: C.cyan, iconName: 'target', title: 'u = 2f · 分界点', body: '倒立、等大的实像；\n像距 v = 2f；\n放大与缩小的分界点。' },
    { accent: C.flameSoft, iconName: 'monitor', title: 'f < u < 2f · 投影仪', body: '倒立、放大的实像；\n像距 v > 2f；\n物近像远像变大。' },
    { accent: C.cyanLight, iconName: 'zoomIn', title: 'u < f · 放大镜', body: '正立、放大的虚像；\n像与物在透镜同侧；\n光屏承接不到。' },
  ];
  const ruleCards = rules.map((rule, index) => {
    const id = `opt-sm-rule${index + 1}`;
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '规律卡片底板', x: 0, y: 0, width: 402, height: 280, radius: 24, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        shape('rect', { id: `${id}-bar`, name: '规律卡片强调条', x: 24, y: 24, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: rule.accent } }),
        icon({ id: `${id}-icon`, name: '规律图标', x: 24, y: 46, width: 58, height: 58, icon: rule.iconName, color: rule.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 16 }),
        t({ id: `${id}-index`, name: '规律序号', x: 300, y: 30, width: 78, height: 30, text: `0${index + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 22, fontWeight: 700, color: C.textFaint, align: 'right', valign: 'middle', wrap: false } }),
        t({ id: `${id}-title`, name: '规律标题', x: 24, y: 118, width: 360, height: 42, text: rule.title, style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-body`, name: '规律正文', x: 24, y: 168, width: 360, height: 100, text: rule.body, style: { fontSize: 20, fontWeight: 400, color: C.textSoft, lineHeight: 1.65, wrap: true } }),
      ],
      { id, name: `小结卡片 ${index + 1} · ${rule.title}`, x: 120 + index * 426, y: 222, width: 402, height: 280 },
    );
  });

  // 公式与口诀横幅
  const banner = group(
    [
      shape('roundRect', { id: 'opt-sm-banner-bg', name: '口诀横幅底板', x: 0, y: 0, width: 1680, height: 160, radius: 24, fill: { type: 'linear', color: '#142842', color2: '#0D1B2F', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 }, shadow: cardShadow }),
      t({ id: 'opt-sm-banner-formula', name: '公式大字', x: 44, y: 34, width: 460, height: 70, text: '1/f = 1/u + 1/v', style: { fontFamily: MONO, fontSize: 50, fontWeight: 700, color: C.amber, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'opt-sm-banner-sub', name: '公式说明', x: 44, y: 108, width: 460, height: 30, text: 'f = 10 cm ｜ 2f = 20 cm', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
      shape('rect', { id: 'opt-sm-banner-divider', name: '横幅分隔线', x: 500, y: 30, width: 2, height: 100, fill: { type: 'solid', color: C.lineSoft } }),
      t({ id: 'opt-sm-banner-main', name: '口诀主句', x: 540, y: 28, width: 1100, height: 46, text: '一倍焦距分虚实，二倍焦距分大小；物近像远像变大。', style: { fontSize: 32, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-sm-banner-sub2', name: '口诀补充', x: 540, y: 86, width: 1100, height: 40, text: '实像与物异侧、可用光屏承接；虚像与物同侧、光屏承接不到。', style: { fontSize: 24, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-sm-banner', name: '公式与口诀横幅', x: 120, y: 522, width: 1680, height: 160 },
  );

  // 关键数字滚动卡片
  const counters = [
    { key: 'f', from: 0, to: 10, suffix: ' cm', text: '10 cm', color: C.amber, label: '焦距 f（本实验设定）' },
    { key: '2f', from: 0, to: 20, suffix: ' cm', text: '20 cm', color: C.cyan, label: '二倍焦距 2f（等大分界）' },
    { key: 'groups', from: 0, to: 6, suffix: ' 组', text: '6 组', color: C.flameSoft, label: '实验数据记录（示例）' },
    { key: 'apps', from: 0, to: 3, suffix: ' 类', text: '3 类', color: C.cyanLight, label: '生活应用：照相机 / 投影仪 / 放大镜' },
  ];
  const counterGroups: SceneNode[] = [];
  const counterNums: TextNode[] = [];
  counters.forEach((item, index) => {
    const id = `opt-sm-counter-${index + 1}`;
    const numberNode = t({
      id: `${id}-num`, name: `滚动数字 · ${item.text}`, x: 24, y: 22, width: 354, height: 74, text: item.text,
      counter: { from: item.from, to: item.to, decimals: 0, separator: false, prefix: '', suffix: item.suffix },
      style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: item.color, valign: 'middle', lineHeight: 1.1, wrap: false },
    });
    counterNums.push(numberNode);
    counterGroups.push(
      group(
        [
          shape('roundRect', { id: `${id}-bg`, name: '数字卡片底板', x: 0, y: 0, width: 402, height: 180, radius: 22, fill: { type: 'linear', color: '#111F36', color2: '#0C1729', angle: 150, opacity: 1 }, stroke: { color: C.panelLine, width: 1.5 }, shadow: cardShadow }),
          numberNode,
          t({ id: `${id}-label`, name: '数字说明', x: 24, y: 102, width: 354, height: 62, text: item.label, style: { fontSize: 20, fontWeight: 500, color: C.textSoft, lineHeight: 1.5, wrap: true } }),
        ],
        { id, name: `关键数字卡片 ${index + 1}`, x: 120 + index * 426, y: 702, width: 402, height: 180 },
      ),
    );
  });

  // 底部按钮
  const backBtn = btn({
    id: 'opt-sm-back', name: '回到封面按钮', x: 120, y: 930, width: 210, height: 64,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 24 },
  });
  interact(backBtn, 'click', [act.first()]);
  const replayBtn = btn({
    id: 'opt-sm-replay', name: '回到第 4 页再探究按钮', x: 350, y: 930, width: 320, height: 64,
    label: '回到第 4 页再探究', icon: 'flask', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnCyan, fontSize: 24 },
  });
  interact(replayBtn, 'click', [act.goto('opt-inquiry')]);
  const restartBtn = btn({
    id: 'opt-sm-restart', name: '重新开始按钮', x: 694, y: 930, width: 230, height: 64,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 24 },
  });
  interact(restartBtn, 'click', [act.restart()]);
  const hint = navHint('opt-sm-navhint', 954, 760, '再探究回第 4 页；重新开始会重置变量回到封面');

  add(p, confetti, glowCyan, glowWarm, kick, num, title, ...ruleCards, banner, ...counterGroups, backBtn, replayBtn, restartBtn, hint);

  // 入场节奏：标题与四张规律卡片错峰出现，口诀与数字滚动并行，最后出现底部按钮，总时长约 2.9 秒
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(ruleCards[0], 'riseIn', { duration: 360 });
  for (let i = 1; i < ruleCards.length; i += 1) {
    animate(ruleCards[i], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  }
  animate(banner, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  counterNums.forEach((numberNode) => {
    animate(numberNode, 'counterUp', { startMode: 'withPrev', delay: 0, duration: 1300 });
  });
  animate(backBtn, 'riseIn', { duration: 340 });
  animate(replayBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(restartBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  notes(p, '【约 2 分钟】对照四张规律卡片复述：u > 2f 照相机成倒立缩小实像，u = 2f 是等大分界点，f < u < 2f 投影仪成倒立放大实像，u < f 放大镜成正立放大虚像。数字滚动巩固关键数据：f = 10 cm、2f = 20 cm、6 组示例数据和 3 类生活应用。带读口诀「一倍焦距分虚实，二倍焦距分大小；物近像远像变大」。需要再探究可点击「回到第 4 页再探究」，或点击「重新开始」重置变量回到封面；「回到封面」使用 gotoPage first。');
  return p;
}

/** 创建“探究凸透镜成像规律”教学课件模板项目（8 页，1920×1080） */
export function createOpticsLensTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildApparatusPage(),
    buildConceptsPage(),
    buildInquiryPage(),
    buildDataPage(),
    buildApplicationsPage(),
    buildQuizPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '探究凸透镜成像规律',
    description: '初中物理光学互动课件：暗室光学风视觉，8 页覆盖光路图、器材热点、翻转卡片、滑块动态文本、条件分支、示例数据表格与折线图、生活应用标签页、填空与选择检测、数字滚动与彩带小结。',
    templateId: 'optics-lens',
    pages,
    variables: vars(
      ['u_cm', '15'],
      ['u_case', 'u > 2f'],
      ['quiz_score', '0'],
      ['blank_score', '0'],
    ),
  });

  return project;
}
