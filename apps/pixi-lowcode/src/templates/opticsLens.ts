/**
 * 内置模板：探究凸透镜成像规律
 * 暗室光学风教学课件：深蓝黑底 + 暖黄光线 + 青蓝玻璃透镜 + 橙色烛火。
 * 30 页结构：
 * 01 封面：暗室光路示意，三条特殊光线依次绘出，内嵌提示音与全屏入口；
 * 02 器材与目的：6 个热点认识光具座器材，明确实验目的与观察要点；
 * 03 实验步骤与安全规范：步骤条、操作顺序排序、安全注意事项热点、限时计时与安全小测，内嵌光具座装置图；
 * 04 概念图：主光轴、F、2F、u、v 注释，实像 / 虚像翻转卡片与辅助光路显隐；
 * 05 核心探究：4 个物距区间切换光路与结论卡，滑块 + 动态文本 + 条件分支自动判断；
 * 06 数据与规律：示例数据表格、物距与像距折线图、成像公式与交点提示；
 * 07 误差分析与数据记录：误差记录表、结论填空、现象与原因连线、易错翻转卡与记录进度；
 * 08 生活应用：照相机 / 投影仪 / 放大镜标签页与相机结构热点导览；
 * 09 眼睛、眼镜与光学仪器：晶状体焦距滑块与条件分支判断矫正类型、矫正标签页、仪器原理连线、检测题与课后作业，内嵌眼睛光路图；
 * 10 易错辨析与检测：翻转卡片、填空题、选择题、60 秒计时器与条件反馈；
 * 11 章节 · 光路闯关：四关关卡卡片直达四个小游戏；
 * 12 打地鼠 · 光路算术：三题闯关，算出答案就敲几只地鼠（隐藏 + 计数 + 分支达标 + 彩带）；
 * 13 快问快答 · 成像判断：六题对错判断，答对加分换题，第 6 题完成放出彩带；
 * 14 滑块寻像 · 调出清晰的像：拖动光屏位置滑块，按 u 求 v 并允许 ±1 cm 误差检验；
 * 15 步骤连点 · 实验顺序：按正确顺序依次点击四步操作，点错晃动记失误；
 * 16 章节 · 生活与工程：六张任务卡片串起找错、仪器、历史、归类、情境与曲线；
 * 17 实验室找错 · 误差排查：6 个热点排查，找出 3 处操作错误（标记 + 计数 + 通关）；
 * 18 光学仪器长廊：显微镜 / 望远镜 / 手机 / 投影仪标签页与望远镜光路热点；
 * 19 光学的时空之旅：可点击时间轴 + 三元表达式动态里程碑 + 四张年代拓展卡；
 * 20 成像规律大归类：成像情况拖拽分类 + 物距区间与像的特点连线配对；
 * 21 情境任务 · 选对镜头：三个生活场景揭晓答案 + 放大镜情境选择题；
 * 22 像距变化曲线：像距随物距变化的折线图 + 三张关键发现翻卡；
 * 23 章节 · 复盘与挑战：六张复盘任务卡直达知识地图、易错、闯关、摄影、探究、盘点；
 * 24 知识地图：规律总表 + 四张知识卡热点（概念 / 公式 / 方法 / 应用）；
 * 25 易错清单：8 张翻卡辨析易错说法 + 避坑口诀条；
 * 26 综合闯关：情境选择题 + 规律填空 + 查看闯关结果条件反馈与星光；
 * 27 摄影任务：手机三摄热点导览 + 手机拍远景选择题 + 镜头小贴士；
 * 28 课后探究：三张项目翻卡 + 任务选择按钮与动态选择文本；
 * 29 收获盘点：六项能力自查（首次点击计数）、全掌握横幅与彩带；
 * 30 课堂小结：四条规律卡片、关键数值滚动、彩带特效与返回再探究。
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
import { chimeAsset, svgAsset } from './assets';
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
  img,
  interact,
  makeProject,
  matching,
  page,
  progress,
  quiz,
  richNotes,
  shape,
  slider,
  sortable,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
  applyTemplateGameFeel, badge, pathNode,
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
/** 右上角页码（01 / 30） */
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

// ---------------------------------------------------------------- 内嵌图示素材
/** 光具座实验装置示意图（原创 SVG，含中文标注；u = 30 cm、v = 15 cm 与 f = 10 cm 自洽） */
const BENCH_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="800" height="420">
  <defs>
    <linearGradient id="bench-lens" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#B8FFF5"/>
      <stop offset="1" stop-color="#2BA79A"/>
    </linearGradient>
    <linearGradient id="bench-flame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE08A"/>
      <stop offset="1" stop-color="#FF8A3D"/>
    </linearGradient>
    <linearGradient id="bench-candle" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F7EBD2"/>
      <stop offset="1" stop-color="#C9AE82"/>
    </linearGradient>
    <linearGradient id="bench-rail" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2B3F5C"/>
      <stop offset="1" stop-color="#1A2B44"/>
    </linearGradient>
    <radialGradient id="bench-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFE08A" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FFE08A" stop-opacity="0"/>
    </radialGradient>
    <marker id="bench-arrow-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10Z" fill="#FFD166"/>
    </marker>
    <marker id="bench-arrow-cyan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10Z" fill="#5FD3C4"/>
    </marker>
    <marker id="bench-arrow-teal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0 0L10 5L0 10Z" fill="#0E7FA8"/>
    </marker>
  </defs>
  <rect x="1" y="1" width="798" height="418" rx="20" fill="#0F1B2F" stroke="#2B4A73" stroke-width="2"/>
  <text x="28" y="40" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="21" font-weight="700" fill="#F2F7FF">光具座实验装置示意图</text>
  <text x="772" y="38" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" fill="#9AF3E8">f = 10 cm · 2f = 20 cm</text>

  <!-- 主光轴与光具座 -->
  <line x1="60" y1="220" x2="740" y2="220" stroke="#6E8AB0" stroke-width="2" stroke-opacity="0.75"/>
  <text x="734" y="210" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#8FB0D6">主光轴</text>
  <rect x="60" y="330" width="680" height="16" rx="8" fill="url(#bench-rail)" stroke="#3B5B86" stroke-width="1.5"/>
  <rect x="120" y="346" width="30" height="18" rx="5" fill="#1E304A"/>
  <rect x="650" y="346" width="30" height="18" rx="5" fill="#1E304A"/>
  <g stroke="#8FB0D6" stroke-opacity="0.6" stroke-width="1.5">
    <line x1="90" y1="330" x2="90" y2="344"/><line x1="190" y1="330" x2="190" y2="344"/>
    <line x1="290" y1="330" x2="290" y2="344"/><line x1="390" y1="330" x2="390" y2="344"/>
    <line x1="490" y1="330" x2="490" y2="344"/><line x1="590" y1="330" x2="590" y2="344"/>
    <line x1="690" y1="330" x2="690" y2="344"/>
  </g>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#8FB0D6" text-anchor="middle">
    <text x="90" y="364">0</text><text x="190" y="364">10</text><text x="290" y="364">20</text>
    <text x="390" y="364">30</text><text x="490" y="364">40</text><text x="590" y="364">50</text>
    <text x="690" y="364">60</text><text x="722" y="364">cm</text>
  </g>

  <!-- 物距 u 与像距 v 的尺寸线 -->
  <line x1="140" y1="288" x2="440" y2="288" stroke="#FFD166" stroke-width="2" marker-start="url(#bench-arrow-amber)" marker-end="url(#bench-arrow-amber)"/>
  <line x1="440" y1="288" x2="590" y2="288" stroke="#5FD3C4" stroke-width="2" marker-start="url(#bench-arrow-cyan)" marker-end="url(#bench-arrow-cyan)"/>

  <!-- 三条特殊光线：均从烛焰顶点 (140,172) 出发，会聚于像点 (590,244) -->
  <line x1="140" y1="172" x2="440" y2="172" stroke="#FFD166" stroke-width="3"/>
  <line x1="440" y1="172" x2="590" y2="244" stroke="#FFD166" stroke-width="3" marker-end="url(#bench-arrow-amber)"/>
  <line x1="140" y1="172" x2="590" y2="244" stroke="#FF9F5A" stroke-width="3" marker-end="url(#bench-arrow-amber)"/>
  <line x1="140" y1="172" x2="440" y2="244" stroke="#7FE3D6" stroke-width="3"/>
  <line x1="440" y1="244" x2="590" y2="244" stroke="#7FE3D6" stroke-width="3" marker-end="url(#bench-arrow-cyan)"/>

  <!-- 蜡烛（物） -->
  <circle cx="140" cy="196" r="46" fill="url(#bench-glow)"/>
  <rect x="120" y="324" width="40" height="8" rx="4" fill="#8FA6C2" fill-opacity="0.65"/>
  <rect x="128" y="220" width="24" height="108" rx="6" fill="url(#bench-candle)"/>
  <ellipse cx="140" cy="196" rx="14" ry="24" fill="url(#bench-flame)"/>

  <!-- 凸透镜与焦距标记 -->
  <ellipse cx="440" cy="220" rx="44" ry="100" fill="#5FD3C4" fill-opacity="0.16"/>
  <rect x="434" y="312" width="12" height="20" rx="4" fill="#3E5878"/>
  <rect x="420" y="324" width="40" height="8" rx="4" fill="#3E5878"/>
  <ellipse cx="440" cy="220" rx="16" ry="92" fill="url(#bench-lens)" fill-opacity="0.92" stroke="#E4FFFB" stroke-width="2.5"/>
  <ellipse cx="444" cy="192" rx="4" ry="44" fill="#FFFFFF" fill-opacity="0.35"/>
  <circle cx="240" cy="220" r="4" fill="#5FD3C4"/>
  <circle cx="340" cy="220" r="4" fill="#FFD166"/>
  <circle cx="540" cy="220" r="4" fill="#FFD166"/>
  <circle cx="640" cy="220" r="4" fill="#5FD3C4"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" text-anchor="middle">
    <text x="240" y="262" fill="#9DB9D9">2F</text>
    <text x="340" y="262" fill="#FFD166">F</text>
    <text x="540" y="262" fill="#FFD166">F′</text>
    <text x="640" y="262" fill="#9DB9D9">2F′</text>
  </g>

  <!-- 光屏与像 -->
  <rect x="570" y="322" width="42" height="8" rx="4" fill="#3E5878"/>
  <rect x="584" y="132" width="12" height="190" rx="4" fill="#EAF2FF" fill-opacity="0.92" stroke="#F5FAFF" stroke-width="1.5"/>
  <line x1="590" y1="220" x2="590" y2="244" stroke="#0E7FA8" stroke-width="6" marker-end="url(#bench-arrow-teal)"/>
  <circle cx="590" cy="244" r="4" fill="#0E7FA8"/>

  <!-- 名称与读数标签 -->
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <text x="94" y="150" font-size="15" fill="#FFC58A">蜡烛（物）</text>
    <text x="410" y="104" font-size="15" fill="#9AF3E8">凸透镜</text>
    <text x="562" y="112" font-size="15" fill="#C4D4E8">光屏</text>
    <text x="602" y="238" font-size="14" fill="#8FF0E4">像</text>
  </g>
  <rect x="226" y="264" width="126" height="22" rx="11" fill="#1B2D48" stroke="#3B5B86" stroke-width="1"/>
  <text x="289" y="279" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#FFD166">u = 30 cm</text>
  <rect x="468" y="264" width="114" height="22" rx="11" fill="#1B2D48" stroke="#3B5B86" stroke-width="1"/>
  <text x="525" y="279" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" fill="#5FD3C4">v = 15 cm</text>
  <text x="28" y="394" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#8FA6C2">读数示例：蜡烛 5 cm、透镜 35 cm、光屏 50 cm → u = 30 cm、v = 15 cm</text>
  <text x="772" y="394" text-anchor="end" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="14" fill="#9AF3E8">像：倒立、缩小、实像</text>
</svg>`;

/** 眼睛与眼镜成像光路示意图（原创 SVG，含中文标注；左近视凹透镜矫正，右远视凸透镜矫正） */
const EYE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" width="900" height="400">
  <defs>
    <linearGradient id="eye-ball" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#13263F"/>
      <stop offset="1" stop-color="#0B1628"/>
    </linearGradient>
    <linearGradient id="eye-lens" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#B8FFF5"/>
      <stop offset="1" stop-color="#2BA79A"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="898" height="398" rx="20" fill="#0F1B2F" stroke="#2B4A73" stroke-width="2"/>
  <rect x="16" y="54" width="424" height="326" rx="16" fill="#0C1628" stroke="#1E3352" stroke-width="1.5"/>
  <rect x="460" y="54" width="424" height="326" rx="16" fill="#0C1628" stroke="#1E3352" stroke-width="1.5"/>
  <line x1="450" y1="70" x2="450" y2="366" stroke="#27436A" stroke-width="1.5" stroke-dasharray="6 8"/>

  <!-- 左：近视眼与凹透镜矫正 -->
  <text x="32" y="40" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="17" font-weight="700" fill="#FFD166">近视：像落在视网膜前 → 凹透镜矫正</text>
  <circle cx="310" cy="215" r="86" fill="url(#eye-ball)" stroke="#3B5B86" stroke-width="2.5"/>
  <path d="M 310 134 A 82 82 0 0 1 310 296" fill="none" stroke="#5FD3C4" stroke-width="5" stroke-linecap="round"/>
  <path d="M 240 176 Q 224 215 240 254" fill="none" stroke="#E4FFFB" stroke-width="2.5"/>
  <!-- 未矫正（红色虚线）：平行光经晶状体后会聚在视网膜前 -->
  <line x1="242" y1="185" x2="342" y2="215" stroke="#F87171" stroke-width="2.5" stroke-dasharray="7 6"/>
  <line x1="242" y1="245" x2="342" y2="215" stroke="#F87171" stroke-width="2.5" stroke-dasharray="7 6"/>
  <line x1="342" y1="215" x2="392" y2="230.6" stroke="#F87171" stroke-width="2" stroke-opacity="0.55" stroke-dasharray="5 6"/>
  <line x1="342" y1="215" x2="392" y2="199.4" stroke="#F87171" stroke-width="2" stroke-opacity="0.55" stroke-dasharray="5 6"/>
  <!-- 矫正后（暖黄实线）：凹透镜先发散，再会聚在视网膜上 -->
  <polyline points="24,185 100,185 242,158 392,215" fill="none" stroke="#FFD166" stroke-width="3" stroke-linejoin="round"/>
  <polyline points="24,245 100,245 242,272 392,215" fill="none" stroke="#FFD166" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="242" cy="215" rx="11" ry="38" fill="url(#eye-lens)" fill-opacity="0.92" stroke="#E4FFFB" stroke-width="2"/>
  <path d="M 88 156 Q 102 215 88 274 L 112 274 Q 98 215 112 156 Z" fill="#9AF3E8" fill-opacity="0.35" stroke="#E4FFFB" stroke-width="2"/>
  <circle cx="342" cy="215" r="5" fill="#F87171"/>
  <circle cx="392" cy="215" r="5" fill="#FFD166"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <text x="64" y="144" font-size="14" fill="#E4FFFB">凹透镜</text>
    <text x="250" y="110" font-size="14" fill="#9AF3E8">晶状体</text>
    <text x="346" y="110" font-size="14" fill="#5FD3C4">视网膜</text>
    <text x="314" y="254" font-size="12" fill="#F87171">像点前移</text>
    <text x="32" y="340" font-size="15" fill="#C4D4E8">近视：会聚过强，像落在视网膜前；凹透镜先发散光线。</text>
    <text x="32" y="364" font-size="13" fill="#8FA6C2">矫正后：光线恰好会聚在视网膜上。</text>
  </g>

  <!-- 右：远视眼与凸透镜矫正 -->
  <text x="476" y="40" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="17" font-weight="700" fill="#FFD166">远视：像落在视网膜后 → 凸透镜矫正</text>
  <circle cx="750" cy="215" r="86" fill="url(#eye-ball)" stroke="#3B5B86" stroke-width="2.5"/>
  <path d="M 750 134 A 82 82 0 0 1 750 296" fill="none" stroke="#5FD3C4" stroke-width="5" stroke-linecap="round"/>
  <path d="M 680 176 Q 664 215 680 254" fill="none" stroke="#E4FFFB" stroke-width="2.5"/>
  <!-- 未矫正（红色虚线）：会聚不足，像落在视网膜后 -->
  <line x1="682" y1="185" x2="882" y2="215" stroke="#F87171" stroke-width="2.5" stroke-dasharray="7 6"/>
  <line x1="682" y1="245" x2="882" y2="215" stroke="#F87171" stroke-width="2.5" stroke-dasharray="7 6"/>
  <!-- 矫正后（暖黄实线）：凸透镜先会聚，像正好落在视网膜上 -->
  <polyline points="484,185 560,185 682,190.1 832,215" fill="none" stroke="#FFD166" stroke-width="3" stroke-linejoin="round"/>
  <polyline points="484,245 560,245 682,239.9 832,215" fill="none" stroke="#FFD166" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="682" cy="215" rx="11" ry="38" fill="url(#eye-lens)" fill-opacity="0.92" stroke="#E4FFFB" stroke-width="2"/>
  <path d="M 560 152 Q 578 215 560 278 Q 542 215 560 152 Z" fill="#9AF3E8" fill-opacity="0.35" stroke="#E4FFFB" stroke-width="2"/>
  <circle cx="832" cy="215" r="5" fill="#FFD166"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <text x="534" y="140" font-size="14" fill="#E4FFFB">凸透镜</text>
    <text x="690" y="110" font-size="14" fill="#9AF3E8">晶状体</text>
    <text x="790" y="110" font-size="14" fill="#5FD3C4">视网膜</text>
    <text x="784" y="254" font-size="12" fill="#F87171">像点后移</text>
    <text x="476" y="340" font-size="15" fill="#C4D4E8">远视：会聚不足，像落在视网膜后；凸透镜先会聚光线。</text>
    <text x="476" y="364" font-size="13" fill="#8FA6C2">矫正后：像正好落在视网膜上，看近处更清晰。</text>
  </g>
</svg>`;

/** 悬浮提示卡（初始隐藏）：用于 hoverEnter 显示 / hoverLeave 隐藏的操作提示 */
function tipCard(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  accent: string = C.cyan,
  iconName = 'info',
) {
  return group(
    [
      shape('roundRect', {
        id: `${id}-bg`, name: '提示卡底板', x: 0, y: 0, width, height, radius: 14,
        fill: { type: 'solid', color: '#15283F' }, stroke: { color: accent, width: 1.5 }, shadow: cardShadow,
      }),
      icon({ id: `${id}-icon`, name: '提示卡图标', x: 12, y: Math.max(6, Math.round(height / 2 - 14)), width: 28, height: 28, icon: iconName, color: accent, strokeWidth: 2 }),
      t({
        id: `${id}-text`, name: '提示卡文字', x: 50, y: 4, width: width - 64, height: height - 8, text,
        style: { fontSize: 18, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
    ],
    { id, name, x, y, width, height, visible: false },
  );
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'opt-cover', '暗室光路启程',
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

  const num = pageNum('opt-cv-num', '01 / 30');

  // 左下文字组：简介 + 成像公式
  const body = group(
    [
      t({ id: 'opt-cv-desc', name: '课程简介', x: 0, y: 0, width: 780, height: 112, text: '点亮蜡烛，移动光屏，记录物距 u 与像距 v 的关系：什么时候成实像？什么时候成虚像？放大还是缩小？先观察，再记录，后归纳。', style: { fontSize: 23, fontWeight: 400, color: C.textSoft, lineHeight: 1.8, wrap: true } }),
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
    id: 'opt-cv-hint', name: '操作提示', x: 556, y: 18, width: 290, height: 36, text: '共 30 页 · 约 71 分钟',
    style: { fontSize: 20, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const actions = group([startBtn, fullBtn, coverHint], { id: 'opt-cv-actions', name: '封面按钮组', x: 120, y: 904, width: 860, height: 72 });

  // 封面音效按钮与操作提示卡（位于课程简介与按钮组之间）
  const audioPlayBtn = btn({
    id: 'opt-cv-audio-play', name: '试听提示音按钮', x: 120, y: 792, width: 204, height: 46,
    label: '试听提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 20, radius: 23, paddingX: 16 },
  });
  interact(audioPlayBtn, 'click', [act.audio('opt-asset-chime', false)]);
  interact(audioPlayBtn, 'doubleClick', [act.audio('opt-asset-success', false)]);
  const audioStopBtn = btn({
    id: 'opt-cv-audio-stop', name: '停止提示音按钮', x: 338, y: 792, width: 204, height: 46,
    label: '停止提示音', icon: 'stop', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 20, radius: 23, paddingX: 16 },
  });
  interact(audioStopBtn, 'click', [act.stopAudio()]);
  const audioHint = t({
    id: 'opt-cv-audio-hint', name: '音效说明文字', x: 560, y: 798, width: 330, height: 34,
    text: '提示音内嵌，离线也能播放', style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const coverTip = tipCard('opt-cv-tip', '开始实验提示卡（初始隐藏）', 120, 846, 660, 50, '点击「开始实验」进入第 3 页；双击「试听提示音」可切换答对反馈音', C.amber, 'lightbulb');

  // 开始实验按钮的悬停 / 按压 / 双击反馈（点击仍执行下一页）
  const startPressClip = animate(startBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(startBtn, 'hoverEnter', [act.show('opt-cv-tip', 'rise')]);
  interact(startBtn, 'hoverLeave', [act.hide('opt-cv-tip', 'fade')]);
  interact(startBtn, 'pressDown', [act.play('opt-cv-start', startPressClip.id)]);
  interact(startBtn, 'pressUp', [act.stop('opt-cv-start', startPressClip.id, true)]);

  // 三条特殊光线：从烛焰顶点 (180, 252) 出发，经凸透镜会聚于像点 (636, 394)
  const ray1a = rayLine('opt-cv-ray1a', '光线 1 · 平行主光轴', 180, 252, 450, 252, C.amber, 4);
  const ray1b = rayArrow('opt-cv-ray1b', '光线 1 · 折射后过焦点', 450, 252, 636, 394, C.amber, 4);
  const ray2 = rayArrow('opt-cv-ray2', '光线 2 · 过光心方向不变', 180, 252, 636, 394, C.flameSoft, 4);
  const ray3a = rayLine('opt-cv-ray3a', '光线 3 · 过焦点入射', 180, 252, 450, 394, '#7FE3D6', 4);
  const ray3b = rayArrow('opt-cv-ray3b', '光线 3 · 折射后平行射出', 450, 394, 636, 394, '#7FE3D6', 4);
  const rays = group([ray1a, ray1b, ray2, ray3a, ray3b], { id: 'opt-cv-rays', name: '三条特殊光线', x: 920, y: 186, width: 880, height: 660 });
  // 透镜中央的可点击热点：点开查看三条特殊光线说明
  const hsRays = spot(
    'opt-cv-hs-rays', '热点 · 三条特殊光线', 1342, 494, '三条特殊光线',
    '从烛焰顶点出发：① 平行于主光轴的光线经折射后过焦点 F′；② 过光心的光线方向不变；③ 过焦点 F 的光线经折射后平行于主光轴。三条光线相交于像点，形成倒立、缩小的实像。',
    'top', C.amber, 360,
  );

  add(p, glowCyan, glowWarm, heading, hero, num, body, actions, rays, hsRays, audioPlayBtn, audioStopBtn, audioHint, coverTip);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('opt-steps')], { key: '1' });
  interact(p, 'backgroundClick', [act.hide('opt-cv-tip', 'fade'), act.stopAudio()]);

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
  animate(hsRays, 'fadeIn', { startMode: 'delay', delay: 960, duration: 380 });
  animate(audioPlayBtn, 'fadeIn', { startMode: 'delay', delay: 900, duration: 340 });
  animate(audioStopBtn, 'fadeIn', { startMode: 'delay', delay: 940, duration: 340 });
  animate(audioHint, 'fadeIn', { startMode: 'delay', delay: 980, duration: 340 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script: '同学们好！先看右侧暗室光路图：烛焰发出的三条特殊光线依次绘出，经凸透镜折射后会聚在光屏上，形成一个倒立、缩小的实像。今天我们就沿着这条光路，探究物距 u 变化时像的虚实、大小和正倒如何变化。本课共 30 页，大约 71 分钟：先认识器材与实验步骤，再建立概念、动手探究，随后分析数据与误差，走进生活应用、完成检测，再进入光路闯关、生活与工程、复盘与挑战，最后课堂小结。点击「开始实验」进入下一页；也可点击「全屏演示」或按 F 键全屏播放；点击「试听提示音」可以播放课堂提示音，双击它会切换到答对反馈音，点击「停止提示音」或点击画布空白处即可停止音频；把鼠标停在「开始实验」上会出现操作提示，点击透镜中央的光点可查看三条特殊光线的说明。',
    goal: '让学生明确本课探究主题「凸透镜成像规律」与学习路径，知道物距 u 是贯穿全课的核心变量。',
    points: [
      '三条特殊光线会聚成像：平行于主光轴的光线折射后过焦点，过光心的光线方向不变，过焦点的光线折射后平行于主光轴。',
      '本课共 30 页、约 71 分钟，学习路线为：器材与步骤 → 概念 → 核心探究 → 数据与误差 → 生活应用 → 眼睛与仪器 → 检测 → 光路闯关 → 生活与工程 → 复盘与挑战 → 小结。',
      '本实验取焦距 f = 10 cm，成实像时可用成像公式 1/f = 1/u + 1/v 进行定量计算。',
    ],
    question: '观察右侧光路图：烛焰在光屏上形成的像，与烛焰相比有哪些特点？',
    answer: '像比烛焰小，而且是倒立的；它由实际光线会聚而成，是能用光屏承接的实像。',
    operation: '点击「开始实验」或按 1 键跳到第 3 页实验步骤；鼠标悬停「开始实验」显示操作提示卡；点击「试听提示音」播放内嵌 WAV，双击切换答对反馈音；点击「停止提示音」或点击空白处停止音频；点击透镜中央光点查看三条特殊光线说明；点击「全屏演示」或按 F 键进入全屏。',
    board: '1/f = 1/u + 1/v（f = 10 cm，2f = 20 cm）',
    transition: '接下来先认识光具座上的每一件器材，为实验做好准备。',
  });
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
  const num = pageNum('opt-ap-num', '02 / 30');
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
  const next = navNext('opt-ap-next', '查看实验步骤', 326, 270);
  interact(next, 'click', [act.next()]);
  const nextPressClip = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(next, 'hoverEnter', [act.show('opt-ap-next-tip', 'rise')]);
  interact(next, 'hoverLeave', [act.hide('opt-ap-next-tip', 'fade')]);
  interact(next, 'pressDown', [act.play('opt-ap-next', nextPressClip.id)]);
  interact(next, 'pressUp', [act.stop('opt-ap-next', nextPressClip.id, true)]);
  const nextTip = tipCard('opt-ap-next-tip', '翻页提示卡（初始隐藏）', 326, 882, 470, 44, '点击进入第 3 页：实验步骤与安全规范', C.cyan, 'arrowRight');
  const audioBtn = btn({
    id: 'opt-ap-audio', name: '提示音按钮', x: 1620, y: 930, width: 180, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('opt-asset-success', false)]);
  const hint = navHint('opt-ap-navhint', 618, 760, '认完器材后，点击「查看实验步骤」继续学习；按 H 查看翻页提示');

  add(p, kick, num, title, lead, diagramGroup, purpose, method, prev, next, hint, nextTip, audioBtn);
  interact(p, 'keyDown', [act.toggle('opt-ap-next-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-ap-next-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { duration: 320 });
  animate(diagramGroup, 'slideInLeft', { duration: 520 });
  animate(purpose, 'riseIn', { duration: 380 });
  animate(method, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 920, duration: 340 });

  richNotes(p, {
    minutes: 2,
    script: '请学生对照光具座上的器材，依次点击 6 个热点：点燃的蜡烛是发光物体，凸透镜是会聚元件，光屏用来承接实像，光具座固定器材并便于移动，刻度尺读出物距和像距，平行光源可帮助找到焦点与焦距。强调本实验的两个目的：找出成像规律与分界点，并学会用光路图解释现象。提醒学生实验前要调整烛焰、透镜和光屏的中心大致在同一高度。右侧卡片归纳了实验目的与观察记录要点：像的位置、大小、正倒与虚实。认完器材后点击「查看实验步骤」进入第 3 页，或按 H 键显示 / 隐藏翻页提示；也可以点击右下角「提示音」试听课堂提示音，双击它播放答对反馈音；按 F 键进入全屏。',
    goal: '认识光具座各器材的名称与作用，明确实验目的，掌握观察与记录的四个要点。',
    points: [
      '蜡烛（烛焰）是发光物体，也是实验中的「物」；凸透镜是会聚元件，本实验取焦距 f = 10 cm。',
      '光屏用来承接实像，沿光具座移动光屏直到像最清晰，此时光屏到透镜的距离就是像距 v。',
      '光具座固定三件器材，刻度尺读出位置并计算物距 u 与像距 v；平行光源可帮助寻找焦点、测量焦距。',
      '实验目的：探究像的虚实、大小、正倒与物距 u 的关系，找出 u = f 与 u = 2f 两个分界点。',
    ],
    question: '为什么必须让烛焰、凸透镜和光屏的中心大致在同一高度？',
    answer: '这样烛焰发出的光经凸透镜折射后，像才能落在光屏中央，便于观察像的大小、正倒并准确比较像距。',
    operation: '依次点击图中 6 个光点查看器材说明；点击「查看实验步骤」翻到第 3 页；鼠标悬停该按钮显示翻页提示卡；按住按钮触发弹跳动画、松开复位；点击右下角「提示音」播放内嵌 WAV，双击切换到答对反馈音；按 H 显示 / 隐藏翻页提示，按 F 进入全屏；点击空白画布收起提示并停止音频。',
    transition: '认识器材后，我们按规范步骤动手：先看实验步骤与安全规范。',
    board: '共轴调节：烛焰、凸透镜、光屏的中心大致在同一高度',
  });
  return p;
}

// ---------------------------------------------------------------- 03 实验步骤与安全规范
function buildStepsPage(): Page {
  const p = page(
    'opt-steps', '实验步骤与安全规范',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'cube', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-st-kicker', '实验步骤 · PROCEDURE & SAFETY');
  const num = pageNum('opt-st-num', '03 / 30');
  const title = pageTitle('opt-st-title', '五步完成实验，安全牢记心间', 1500);
  const lead = t({
    id: 'opt-st-lead', name: '页面引导语', x: 122, y: 194, width: 1200, height: 34,
    text: '点击步骤条切换步骤，把操作排好顺序，再完成安全自查与限时小测；按 1 / 2 可快速跳页',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const slogan = t({
    id: 'opt-st-slogan', name: '页面关键词标语', x: 850, y: 136, width: 420, height: 44,
    text: '安全第一 · 规范操作 · 细心读数', style: { fontSize: 22, fontWeight: 600, color: C.amber, valign: 'middle', wrap: false },
  });

  // 顶部：五步实验流程步骤条（点击写变量 step_now）
  const stepNode = stepper({
    id: 'opt-st-stepper', name: '实验五步流程步骤条', x: 120, y: 236, width: 1280, height: 168,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'step_now',
    steps: [
      { id: 'opt-st-step-1', title: '共轴调节', desc: '烛焰、透镜、光屏中心大致同高', icon: 'alignCenter' },
      { id: 'opt-st-step-2', title: '选定焦距', desc: '取 f = 10 cm，标出 F 与 2F', icon: 'target' },
      { id: 'opt-st-step-3', title: '放置蜡烛', desc: '按所选区间放好蜡烛并固定', icon: 'fire' },
      { id: 'opt-st-step-4', title: '移动光屏', desc: '移到像最清晰，读出像距 v', icon: 'monitor' },
      { id: 'opt-st-step-5', title: '记录成像', desc: '记下正倒、大小、虚实与 u、v', icon: 'edit' },
    ],
    style: {
      accent: C.amber, doneColor: C.green, lineColor: '#3B5B86', titleColor: C.text, descColor: C.textSoft,
      cardBg: '#13243D', borderColor: C.panelLine, titleSize: 21, descSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 顶部右侧：180 秒限时实验计时器
  const timerNode = timer({
    id: 'opt-st-timer', name: '180 秒限时实验计时器', x: 1420, y: 242, width: 380, height: 156,
    mode: 'countdown', duration: 180, autoStart: false, showControls: true, finishedText: '时间到！整理数据',
    style: { color: C.text, bg: C.panel, borderColor: C.panelLine, accent: C.amber, fontSize: 44, radius: 20 },
    shadow: cardShadow,
  });

  // 左侧：操作顺序拖拽排序（5 个操作，判题写变量 step_order）
  const sortNode = sortable({
    id: 'opt-st-sort', name: '找像实验操作顺序拖拽排序', x: 120, y: 416, width: 500, height: 492,
    prompt: '拖拽排序：给找像实验操作排好顺序',
    items: [
      { id: 'opt-st-sort-1', text: '把蜡烛放在远离透镜处（u > 2f）并固定' },
      { id: 'opt-st-sort-2', text: '调节烛焰、凸透镜与光屏的中心大致同高' },
      { id: 'opt-st-sort-3', text: '前后移动光屏，直到像最清晰，读出像距 v' },
      { id: 'opt-st-sort-4', text: '改变物距 u，再测两组并记录像的性质' },
      { id: 'opt-st-sort-5', text: '熄灭蜡烛，整理器材并复位光具座' },
    ],
    correctOrder: ['opt-st-sort-2', 'opt-st-sort-1', 'opt-st-sort-3', 'opt-st-sort-4', 'opt-st-sort-5'],
    orientation: 'vertical', shuffle: true, variableName: 'step_order',
    explanation: '先共轴调节，再放蜡烛、移光屏找像，改变物距重复测量，最后整理器材。',
    correctText: '排序正确！实验操作顺序已经理清。',
    wrongText: '顺序还不对，想想哪一步最先做、哪一步放在最后。',
    style: {
      promptColor: C.text, itemBg: '#142640', itemBorder: '#3B5B86', itemTextColor: C.text,
      activeBg: '#1E3A5E', activeBorder: C.amber, correctColor: C.green, wrongColor: C.red,
      accent: C.amber, fontSize: 20, radius: 16,
    },
    shadow: cardShadow,
  });

  // 中部：内嵌光具座装置示意图（原创 SVG）
  const benchImg = img({
    id: 'opt-st-bench-img', name: '光具座实验装置示意图', alt: '光具座实验装置示意图：蜡烛、凸透镜与光屏依次放在带刻度尺的光具座上，标注主光轴、F、2F、物距 u = 30 cm 与像距 v = 15 cm',
    x: 14, y: 12, width: 432, height: 238, assetId: 'opt-asset-bench', fit: 'contain', radius: 12,
    border: { color: '#2B4A73', width: 1, opacity: 1 },
  });
  const benchCard = group(
    [
      panelBg('opt-st-bench-bg', '装置图底板', 0, 0, 460, 292, 22),
      benchImg,
      t({ id: 'opt-st-bench-caption', name: '装置图图注', x: 14, y: 254, width: 432, height: 26, text: '图：光具座实验装置（示例：u = 30 cm，v = 15 cm）', style: { fontSize: 16, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    ],
    { id: 'opt-st-bench-card', name: '光具座装置图卡片', x: 640, y: 416, width: 460, height: 292 },
  );

  // 中部下方：安全注意事项卡片（3 个热点 + 安全自查按钮与条件反馈）
  const safeBtn = btn({
    id: 'opt-st-safe-btn', name: '标记安全自查按钮', x: 298, y: 8, width: 146, height: 36,
    label: '标记自查', icon: 'shield', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 16, fontWeight: 600, radius: 12, borderColor: C.cyan, borderWidth: 2, paddingX: 8 },
  });
  const safePressClip = animate(safeBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(safeBtn, 'click', [
    act.toggleVar('safety_done'),
    act.branch(when('safety_done', 'truthy'), [
      act.hide('opt-st-safe-hint', 'fade'),
      act.hide('opt-st-safe-todo', 'fade'),
      act.show('opt-st-safe-done', 'pop'),
      act.audio('opt-asset-chime', false),
    ], [
      act.hide('opt-st-safe-hint', 'fade'),
      act.hide('opt-st-safe-done', 'fade'),
      act.show('opt-st-safe-todo', 'rise'),
      act.audio('opt-asset-alert', false),
    ]),
  ]);
  interact(safeBtn, 'pressDown', [act.play('opt-st-safe-btn', safePressClip.id)]);
  interact(safeBtn, 'pressUp', [act.stop('opt-st-safe-btn', safePressClip.id, true)]);

  const safeCard = group(
    [
      panelBg('opt-st-safe-bg', '安全注意底板', 0, 0, 460, 188, 22),
      t({ id: 'opt-st-safe-title', name: '安全注意标题', x: 16, y: 10, width: 280, height: 28, text: '安全注意事项（点击光点）', style: { fontSize: 18, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      safeBtn,
      spot('opt-st-hs-hot', '安全热点 · 防烫伤', 34, 48, '防烫伤', '点燃的蜡烛火焰温度很高：不要用手直接触碰火焰或烛身；用完及时熄灭蜡烛，并远离书本、窗帘等易燃物。', 'bottom', C.flame, 300),
      spot('opt-st-hs-glass', '安全热点 · 防破碎', 178, 48, '防破碎', '凸透镜是玻璃元件：轻拿轻放，不要用手指触摸镜面；若不慎滑落，不要徒手捡拾碎片，立即报告老师。', 'bottom', C.cyan, 300),
      spot('opt-st-hs-tilt', '安全热点 · 防倾倒', 322, 48, '防倾倒', '移动光屏或透镜前先松开底座固定旋钮，再沿导轨缓慢滑动，防止器材倾倒或相互碰撞。', 'bottom', C.amber, 300),
      t({ id: 'opt-st-safe-hint', name: '安全自查提示', x: 16, y: 146, width: 428, height: 34, text: '点击「标记自查」逐项确认安全注意事项', style: { fontSize: 17, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
      t({ id: 'opt-st-safe-done', name: '安全自查完成反馈（初始隐藏）', x: 16, y: 146, width: 428, height: 34, text: '安全自查已完成，可以开始限时实验', style: { fontSize: 17, fontWeight: 700, color: C.green, valign: 'middle', wrap: false }, visible: false }),
      t({ id: 'opt-st-safe-todo', name: '安全自查待确认反馈（初始隐藏）', x: 16, y: 146, width: 428, height: 34, text: '再点一次可重新确认：防烫伤、防破碎、防倾倒', style: { fontSize: 17, fontWeight: 700, color: '#FFB347', valign: 'middle', wrap: false }, visible: false }),
    ],
    { id: 'opt-st-safe-card', name: '安全注意事项卡片', x: 640, y: 720, width: 460, height: 188 },
  );

  // 右侧：安全与步骤随堂小测（4 选项，写变量 step_quiz）
  const quizNode = quiz({
    id: 'opt-st-quiz', name: '实验安全与步骤随堂小测', x: 1120, y: 416, width: 680, height: 492,
    prefix: '检测 · 安全与步骤',
    question: '关于实验安全与器材整理，下列做法正确的是？',
    options: [
      { id: 'opt-st-q-opt-a', text: '用手触摸刚熄灭的烛芯判断温度', correct: false },
      { id: 'opt-st-q-opt-b', text: '熄灭蜡烛、远离书本后再整理器材', correct: true },
      { id: 'opt-st-q-opt-c', text: '把凸透镜放在桌沿，方便随时拿取', correct: false },
      { id: 'opt-st-q-opt-d', text: '实验结束先收光屏，不必复位光具座', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'step_quiz',
    explanation: '实验结束应先熄灭蜡烛并远离易燃物；透镜与光屏轻拿轻放，器材全部复位，防止烫伤、破碎与倾倒。',
    correctText: '回答正确！安全规范与器材整理都要记牢。',
    wrongText: '再想想：哪种做法既避免烫伤，又能保护器材？',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  // 底部导航与提示音按钮
  const prev = navPrev('opt-st-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-st-next', '进入概念图', 326, 260);
  interact(next, 'click', [act.next()]);
  const nextPressClip = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(next, 'pressDown', [act.play('opt-st-next', nextPressClip.id)]);
  interact(next, 'pressUp', [act.stop('opt-st-next', nextPressClip.id, true)]);
  const hint = navHint('opt-st-navhint', 618, 880, '点击步骤条切换步骤；按 H 显示 / 隐藏欢迎提示，按 1 / 2 可跳页');
  const audioBtn = btn({
    id: 'opt-st-audio', name: '安全提醒音按钮', x: 1640, y: 930, width: 160, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-alert', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('opt-asset-chime', false)]);
  const welcome = tipCard('opt-st-welcome', '欢迎提示卡（初始隐藏）', 1340, 56, 280, 48, '先看步骤，再动手实验', C.cyan, 'sparkles');

  add(p, kick, num, title, lead, slogan, stepNode, timerNode, sortNode, benchCard, safeCard, quizNode, prev, next, hint, audioBtn, welcome);

  // 页面级交互：进入时重置步骤变量并自动弹出欢迎提示（wait 编排）；快捷键与空白处收起
  interact(p, 'pageEnter', [
    act.setVar('step_now', '0'),
    act.setVar('step_order', '0'),
    act.setVar('step_quiz', '0'),
    act.setVar('safety_done', 'false'),
    act.wait(500),
    act.show('opt-st-welcome', 'rise'),
  ]);
  interact(p, 'keyDown', [act.goto('opt-inquiry')], { key: '1' });
  interact(p, 'keyDown', [act.goto('opt-data')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('opt-st-welcome', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('opt-st-welcome', 'fade'),
    act.hide('opt-st-safe-done', 'fade'),
    act.hide('opt-st-safe-todo', 'fade'),
    act.show('opt-st-safe-hint', 'fade'),
    act.setVar('safety_done', 'false'),
    act.stopAudio(),
  ]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(num, 'fadeIn', { duration: 320 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { duration: 320 });
  animate(slogan, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(stepNode, 'slideInLeft', { duration: 520 });
  animate(timerNode, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(sortNode, 'riseIn', { duration: 420 });
  animate(benchCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(safeCard, 'riseIn', { duration: 400 });
  animate(quizNode, 'slideInRight', { duration: 480 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script: '动手之前先过三关：流程、顺序与安全。第一关看顶部步骤条，依次点击五步——共轴调节、选定焦距、放置蜡烛、移动光屏、记录成像；每点一步，上方的圆形标记与连接线会同步高亮，黄色对勾表示已完成。第二关在左侧拖拽排序：先共轴调节，再把蜡烛放在远处（u > 2f）并固定，然后前后移动光屏找到最清晰的像，改变物距再测两组，最后熄灭蜡烛、整理器材并复位光具座；点击「检查顺序」查看结果。第三关看中部的光具座装置图与 3 个安全热点：防烫伤、防破碎、防倾倒；点击「标记自查」按钮会切换变量 safety_done，并在「已完成」与「待确认」两种反馈之间切换，再次点击可重新确认。右侧是 180 秒限时计时器，点击开始即可计时，便于安排小组实验；下方 4 道安全小测点击选项即时判定。按 1 跳到核心探究、按 2 跳到数据与规律、按 H 显示 / 隐藏欢迎提示、按 F 进入全屏；点击空白处收起提示并复位安全自查状态。',
    goal: '掌握凸透镜成像实验的五步流程与正确操作顺序，明确三项安全注意事项，并能用计时器控制小组实验节奏。',
    points: [
      '实验流程五步：共轴调节 → 选定焦距（f = 10 cm）→ 放置蜡烛 → 移动光屏找最清晰的像 → 记录成像性质与 u、v。',
      '操作顺序：先共轴、再放蜡烛，找到清晰的像后再改变物距重复测量，最后整理器材、复位光具座。',
      '安全规范：防烫伤（不触碰烛焰与烛身、远离易燃物）、防破碎（轻拿轻放透镜、不触摸镜面）、防倾倒（先松旋钮再滑动）。',
      '限时实验：用 180 秒计时器控制节奏，先完成一组测量，再改变物距重复测量。',
    ],
    question: '如果先把光屏随便放好再点蜡烛，可能会遇到什么问题？',
    answer: '像可能落在光屏之外或偏离光屏中央；应先共轴调节，再沿导轨移动光屏寻找最清晰的像，才能正确读出像距 v。',
    operation: '点击步骤条任一步切换进度并写入 step_now；在左侧拖拽卡片完成排序后点击「检查顺序」写入 step_order；点击 3 个安全热点查看要点；点击「标记自查」切换 safety_done 并查看条件反馈；点击计时器的「开始」开启 180 秒倒计时；点击下方「提示音」播放安全提醒音，双击播放课堂提示音；按 H 显示 / 隐藏欢迎提示，按 1 / 2 跳页，按 F 进入全屏。',
    transition: '流程与安全都清楚了，接下来用概念图认识主光轴、焦点与两个距离。',
    board: '五步：共轴 → 定焦 → 放物 → 移屏 → 记录；安全：防烫、防碎、防倒',
  });
  return p;
}

// ---------------------------------------------------------------- 04 概念图
function buildConceptsPage(): Page {
  const p = page(
    'opt-concepts', '概念图',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'zoom', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c3-kicker', '概念建构 · CONCEPTS');
  const num = pageNum('opt-c3-num', '04 / 30');
  const title = pageTitle('opt-c3-title', '认识主光轴、焦点与两个距离', 1500);
  const lead = t({
    id: 'opt-c3-lead', name: '页面引导语', x: 900, y: 134, width: 740, height: 38,
    text: '先认准五个概念，再分清实像与虚像，最后显示辅助光路验证成像位置',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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
  interact(toggleBtn, 'doubleClick', [act.audio('opt-asset-chime', false)]);
  const togglePressClip = animate(toggleBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(toggleBtn, 'pressDown', [act.play('opt-c3-toggle-btn', togglePressClip.id)]);
  interact(toggleBtn, 'pressUp', [act.stop('opt-c3-toggle-btn', togglePressClip.id, true)]);
  interact(toggleBtn, 'hoverEnter', [act.show('opt-c3-toggle-tip', 'fade')]);
  interact(toggleBtn, 'hoverLeave', [act.hide('opt-c3-toggle-tip', 'fade')]);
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
  const nextPressClip = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(next, 'hoverEnter', [act.show('opt-c3-next-tip', 'rise')]);
  interact(next, 'hoverLeave', [act.hide('opt-c3-next-tip', 'fade')]);
  interact(next, 'pressDown', [act.play('opt-c3-next', nextPressClip.id)]);
  interact(next, 'pressUp', [act.stop('opt-c3-next', nextPressClip.id, true)]);
  const nextTip = tipCard('opt-c3-next-tip', '翻页提示卡（初始隐藏）', 326, 882, 470, 44, '下一页：核心探究 · 滑块与自动判断区间', C.cyan, 'arrowRight');
  const toggleTip = tipCard('opt-c3-toggle-tip', '辅助光路提示卡（初始隐藏）', 916, 884, 364, 40, '点击显隐辅助光路，双击播放提示音', C.cyan, 'eye');
  const hint = navHint('opt-c3-navhint', 624, 780, '点卡片翻成像；试试显示 / 隐藏辅助光路；按 H 查看提示');

  add(p, kick, num, title, lead, diagramGroup, realFlip, virtualFlip, flipHint, explain, toggleCard, prev, next, hint, nextTip, toggleTip);
  interact(p, 'keyDown', [act.toggle('opt-c3-next-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-c3-aux', 'fade'), act.hide('opt-c3-next-tip', 'fade'), act.hide('opt-c3-toggle-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(diagramGroup, 'slideInLeft', { duration: 560 });
  animate(realFlip, 'riseIn', { duration: 420 });
  animate(virtualFlip, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(explain, 'riseIn', { duration: 380 });
  animate(toggleCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 3,
    script: '先认识五个关键词：主光轴、焦点 F、二倍焦距 2F、物距 u 与像距 v。物距 u 是物到光心的距离，像距 v 是像到光心的距离，焦距 f 是焦点到光心的距离，本实验 f = 10 cm，所以 2f = 20 cm。图中蜡烛在 2F 以外，像成在 F 与 2F 之间，是倒立、缩小的实像。点击两张翻转卡片对比实像与虚像：实像由实际光线相交而成，能被光屏承接且倒立；虚像由折射光线的反向延长线相交而成，光屏承接不到且正立。最后点击「显示 / 隐藏辅助光路」或双击该按钮播放提示音，观察三条特殊光线如何会聚成像；鼠标悬停在「进入核心探究」上会出现翻页提示。按 H 显示 / 隐藏翻页提示，按 F 进入全屏；点击空白处收起辅助光路与提示卡。',
    goal: '建立主光轴、焦点、焦距、二倍焦距、物距与像距等基本概念，分清实像与虚像的判断标准。',
    points: [
      '主光轴是过透镜两个球面球心的直线，透镜的光心 O 在主光轴上；焦点到光心的距离叫焦距 f，本实验 f = 10 cm。',
      '物距 u 是物体到光心的距离，像距 v 是像到光心的距离；图中蜡烛在 2F 以外，像落在 F 与 2F 之间。',
      '实像由实际光线相交而成，能用光屏承接、总是倒立、与物异侧；虚像由反向延长线相交而成，不能用光屏承接、正立、与物同侧。',
      '三条特殊光线：平行于主光轴的光线折射后过焦点，过光心的光线方向不变，过焦点的光线折射后平行于主光轴。',
    ],
    question: '同样能被眼睛看到，实像和虚像最根本的区别是什么？',
    answer: '能否用光屏承接。实像是实际光线相交形成的，可以成在光屏上；虚像是折射光线的反向延长线相交形成的，光屏承接不到。',
    operation: '点击图中 5 个光点查看概念说明；点击两张翻转卡片翻面；点击「显示 / 隐藏辅助光路」切换三条特殊光线，双击该按钮播放课堂提示音，按住它触发弹跳反馈；悬停「进入核心探究」显示翻页提示，按住触发弹跳、松开复位；按 H 显示 / 隐藏翻页提示，按 F 进入全屏；点击空白处隐藏辅助光路与提示卡。',
    transition: '概念清楚了，我们进入核心探究：拖动滑块改变物距，看看像会怎样变化。',
    board: '一倍焦距分虚实，二倍焦距分大小；实像异侧倒立，虚像同侧正立',
  });
  return p;
}

// ---------------------------------------------------------------- 05 核心探究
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
  const num = pageNum('opt-c4-num', '05 / 30');
  const title = pageTitle('opt-c4-title', '物距变了，像会怎样变化？', 1300);
  const lead = t({
    id: 'opt-c4-lead', name: '页面引导语', x: 800, y: 134, width: 860, height: 38,
    text: '切换区间看光路，拖动滑块改变物距 u，再试试「自动判断」，看看区间与像的性质如何对应',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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
  const autoPressClip = animate(autoBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(autoBtn, 'hoverEnter', [act.show('opt-c4-auto-tip', 'fade')]);
  interact(autoBtn, 'hoverLeave', [act.hide('opt-c4-auto-tip', 'fade')]);
  interact(autoBtn, 'pressDown', [act.play('opt-c4-auto', autoPressClip.id)]);
  interact(autoBtn, 'pressUp', [act.stop('opt-c4-auto', autoPressClip.id, true)]);
  interact(autoBtn, 'doubleClick', [act.audio('opt-asset-chime', false)]);
  const autoTip = tipCard('opt-c4-auto-tip', '自动判断提示卡（初始隐藏）', 770, 288, 470, 56, '按 u 自动切换光路；双击可播放提示音', C.amber, 'target');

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
      t({ id: 'opt-c4-slider-hint', name: '滑块操作提示', x: 28, y: 320, width: 454, height: 36, text: '拖动滑块观察物距变化，再点自动判断', style: { fontSize: 23, fontWeight: 600, color: C.cyan, valign: 'middle', wrap: false } }),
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
  const hint = navHint('opt-c4-navhint', 624, 800, '先点区间按钮切换光路，再拖滑块并试试「自动判断」；按 H 隐藏提示');

  add(p, kick, num, title, stageBg, lead, ...caseGroups, ...rangeButtons, controlPanel, autoTip, prev, next, hint);

  // 每次进入本页重置物距与区间变量，保证滑块初值与自动判断一致
  interact(p, 'pageEnter', [act.setVar('u_cm', '15'), act.setVar('u_case', 'u > 2f')]);
  interact(p, 'keyDown', [act.toggle('opt-c4-auto-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-c4-auto-tip', 'fade'), act.hide('opt-c4-special', 'fade'), act.stopAudio()]);

  // 入场节奏：共享舞台淡入 → 四个区间按钮同拍出现 → 控制面板 → 底部导航，总时长约 1.9 秒
  animate(stageBg, 'zoomIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(rangeButtons[0], 'riseIn', { duration: 340 });
  for (let i = 1; i < rangeButtons.length; i += 1) {
    animate(rangeButtons[i], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  }
  animate(controlPanel, 'riseIn', { duration: 460 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 6,
    script: '互动重点：先点 4 个区间按钮：u > 2f 成倒立缩小实像（照相机），u = 2f 成倒立等大实像，f < u < 2f 成倒立放大实像（投影仪），u < f 成正立放大虚像（放大镜）；每次切换只显示对应光路与结论卡。再拖动右侧滑块改变物距 u，动态文本会实时显示「物距 u = {{u_cm}} cm」；点击「按物距自动判断区间」会依据 u 自动切换到对应光路，当 u = 10 cm（u = f）时提示不成像。滑块用于演示物距数值变化，区间按钮负责切换成像光路，请引导学生把两者结合观察。每一次切换后，请学生用「物距区间 → 像距范围 → 像的性质 → 生活应用」的句式复述结论。鼠标悬停在「按物距自动判断区间」上会显示提示卡，按住会触发弹跳动画，双击可播放提示音；按 H 显示 / 隐藏提示卡，按 F 进入全屏；点击空白画布可收起提示卡与不成像提示。',
    goal: '通过切换区间、拖动滑块与条件分支自动判断，归纳凸透镜成像的虚实、大小、正倒与物距 u 的对应关系。',
    points: [
      'u > 2f 时成倒立、缩小的实像，f < v < 2f，应用是照相机；u = 2f 时成倒立、等大的实像，v = 2f，是放大与缩小的分界点。',
      'f < u < 2f 时成倒立、放大的实像，v > 2f，应用是投影仪；u < f 时成正立、放大的虚像，像与物同侧，光屏承接不到。',
      'u = f 时折射光线平行射出，不成像；u = f 是实像与虚像的分界点。',
      '成实像时「物近像远像变大」：滑块显示的物距数值与自动判断结果要相互对照。',
    ],
    question: '把蜡烛从 30 cm 处慢慢靠近透镜到 15 cm 处，像的大小和像距怎样变化？',
    answer: '像距变大，像由缩小变为放大；两者都是倒立的实像，说明成实像时物近像远像变大。',
    operation: '点击 4 个区间按钮切换光路与结论卡（每次会写入 u_case 并隐藏 u = f 提示）；拖动「物距 u」滑块改变 u_cm，动态文本实时更新；点击「按物距自动判断区间」执行条件分支：u > 20 显示缩小实像，u = 20 显示等大实像，10 < u < 20 显示放大实像，u < 10 显示放大虚像，u = 10 弹出不成像提示；悬停自动判断按钮显示提示卡，按住触发弹跳、松开复位，双击播放提示音；按 H 显示 / 隐藏提示卡，按 F 进入全屏；进入页面会把 u_cm 重置为 15、u_case 重置为 u > 2f。',
    transition: '多组物距对应多组数据，接下来到数据与规律页读表、看图、找规律。',
    board: '一倍焦距分虚实，二倍焦距分大小；物近像远像变大',
  });
  return p;
}

// ---------------------------------------------------------------- 06 数据与规律
function buildDataPage(): Page {
  const p = page(
    'opt-data', '数据与规律',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 150 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c5-kicker', '数据与规律 · DATA & RULES');
  const num = pageNum('opt-c5-num', '06 / 30');
  const title = pageTitle('opt-c5-title', '数据与规律：物距变大，像距怎样变？', 1560);
  const lead = t({
    id: 'opt-c5-lead', name: '页面引导语', x: 1020, y: 136, width: 780, height: 40,
    text: '示例数据 f = 10 cm：读表、看折线、找分界点，一起发现物距与像距的变化规律',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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

  // 规律洞察卡右上角的「显示交点提示」按钮
  const tipBtn = btn({
    id: 'opt-c5-tip-btn', name: '显示交点提示按钮', x: 566, y: 14, width: 190, height: 44,
    label: '显示交点提示', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 17, fontWeight: 600, radius: 12, borderColor: C.cyan, borderWidth: 2, paddingX: 10 },
  });
  const insightCard = group(
    [
      panelBg('opt-c5-insight-bg', '规律洞察底板', 0, 0, 780, 240, 24),
      icon({ id: 'opt-c5-insight-icon', name: '规律洞察图标', x: 24, y: 14, width: 48, height: 48, icon: 'lightbulb', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 14 }),
      t({ id: 'opt-c5-insight-title', name: '规律洞察标题', x: 86, y: 18, width: 420, height: 38, text: '两条规律，一眼看懂', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'opt-c5-insight-body', name: '规律洞察正文', x: 26, y: 74, width: 728, height: 148, text: '① 物近像远像变大：成实像时，u 减小，v 增大，像变大。\n② u = 2f 是放大与缩小的分界点；u = f 是实像与虚像的分界点。\n③ 口诀：一倍焦距分虚实，二倍焦距分大小。', style: { fontSize: 21, fontWeight: 400, color: C.textSoft, lineHeight: 1.85, wrap: true } }),
      tipBtn,
    ],
    { id: 'opt-c5-insight-card', name: '规律洞察卡片', x: 1020, y: 644, width: 780, height: 240 },
  );
  interact(tipBtn, 'click', [act.toggle('opt-c5-intersect-tip', 'pop')]);
  interact(tipBtn, 'doubleClick', [act.audio('opt-asset-chime', false)]);
  const intersectTip = tipCard('opt-c5-intersect-tip', '交点提示卡（初始隐藏）', 1210, 330, 460, 108, '交点读数：u = v = 20 cm，即 u = 2f 时成倒立、等大的实像（v = 2f）。', C.amber, 'target');

  const prev = navPrev('opt-c5-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c5-next', '误差分析与记录', 326, 290);
  interact(next, 'click', [act.next()]);
  const nextPressClip = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(next, 'hoverEnter', [act.show('opt-c5-next-tip', 'rise')]);
  interact(next, 'hoverLeave', [act.hide('opt-c5-next-tip', 'fade')]);
  interact(next, 'pressDown', [act.play('opt-c5-next', nextPressClip.id)]);
  interact(next, 'pressUp', [act.stop('opt-c5-next', nextPressClip.id, true)]);
  const nextTip = tipCard('opt-c5-next-tip', '翻页提示卡（初始隐藏）', 326, 884, 470, 44, '下一页：误差分析与数据记录', C.cyan, 'arrowRight');
  const audioBtn = btn({
    id: 'opt-c5-audio', name: '提示音按钮', x: 1640, y: 930, width: 160, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-chime', false)]);
  const hint = navHint('opt-c5-navhint', 648, 780, '读表看趋势：成实像时，物距 u 越小，像距 v 越大、像越大；按 H 显示交点提示');

  add(p, kick, num, title, lead, chartNode, tableLabel, tableNode, tableNote, formulaCard, insightCard, intersectTip, prev, next, nextTip, hint, audioBtn);
  interact(p, 'keyDown', [act.toggle('opt-c5-intersect-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-c5-intersect-tip', 'fade'), act.hide('opt-c5-next-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(chartNode, 'chartReveal', { startMode: 'withPrev', delay: 80, duration: 900 });
  animate(tableLabel, 'fadeIn', { duration: 340 });
  animate(tableNode, 'slideInLeft', { duration: 500 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(formulaCard, 'riseIn', { duration: 420 });
  animate(insightCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 950, duration: 320 });

  richNotes(p, {
    minutes: 4,
    script: '阅读表格中的 6 组实验记录（示例数据，f = 10 cm）：u 从 40 cm 减小到 12 cm 时，像距 v 从 13.3 cm 增大到 60 cm，像高比由 0.33 增大到 5.00，说明成实像时「物近像远像变大」。再看折线图：两条曲线在 u = v = 20 cm 处相交，这就是 2f 等大分界点。点击右下角「显示交点提示」或按 H 键，可以把交点读数单独标出来；双击该按钮播放提示音。记住成实像时的公式 1/f = 1/u + 1/v，并特别提醒：u = f = 10 cm 时不成像，u < f 时成虚像且与物同侧。表格中的数值按公式计算并取近似值，仅作教学示意，真实实验还要考虑读数误差。鼠标悬停「误差分析与记录」显示翻页提示，按住触发弹跳；按 F 进入全屏；点击空白画布收起提示卡。',
    goal: '学会从数据表格与折线图中归纳成像规律，理解成像公式的适用条件及两个分界点。',
    points: [
      '成实像时物距 u 减小，像距 v 增大，像逐渐变大，即「物近像远像变大」；u = 40 cm 时 v = 13.3 cm，u = 15 cm 时 v = 30 cm。',
      '折线图中两条曲线在 u = v = 20 cm 处相交，对应 u = 2f 成倒立、等大的实像，v = 2f。',
      '成实像时可用 1/f = 1/u + 1/v 计算，本实验 f = 10 cm；u = f 不成像，u < f 成虚像且光屏承接不到。',
      '表格数据为按公式计算的示例数据，用来观察变化趋势，不等于真实实验的精确测量值。',
    ],
    question: '从表中能否看出：物距 u 等于 2f 时，像距 v 有什么特别之处？',
    answer: 'u = 20 cm 时 v = 20 cm，像高与物高之比为 1.00，成倒立、等大的实像，u = 2f 是放大与缩小的分界点。',
    operation: '点击左下角「显示交点提示」切换图表上的交点读数卡，双击播放提示音；悬停「误差分析与记录」显示翻页提示，按住按钮触发弹跳、松开复位，点击进入第 7 页；点击右下角「提示音」播放内嵌 WAV，点击空白处停止音频；按 H 显示 / 隐藏交点提示，按 F 进入全屏。',
    transition: '数据里有趋势，也有误差：下一页我们专门分析误差来源，并练习记录数据。',
    board: '1/f = 1/u + 1/v；u = 2f 时 v = 2f；物近像远像变大',
  });
  return p;
}

// ---------------------------------------------------------------- 07 误差分析与数据记录
function buildErrorPage(): Page {
  const p = page(
    'opt-error', '误差分析与数据记录',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-er-kicker', '误差分析 · DATA & ERROR');
  const num = pageNum('opt-er-num', '07 / 30');
  const title = pageTitle('opt-er-title', '数据记录与误差分析：让结论更可靠', 1560);
  const lead = t({
    id: 'opt-er-lead', name: '页面引导语', x: 122, y: 194, width: 1200, height: 34,
    text: '记录一组数据容易，说清误差才见真章：读表找规律，完成填空与连线，再翻开易错卡片，可点击「重置本页」重新练习',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const slogan = t({
    id: 'opt-er-slogan', name: '页面关键词标语', x: 950, y: 136, width: 370, height: 44,
    text: '多次测量 · 取平均 · 找原因', style: { fontSize: 22, fontWeight: 600, color: C.amber, valign: 'middle', wrap: false },
  });

  // 左上：误差分析记录表（示例数据）
  const tableLabel = t({
    id: 'opt-er-table-label', name: '误差表标题', x: 120, y: 206, width: 600, height: 30,
    text: '表 2 · 误差分析记录（示例数据）', style: { fontSize: 22, fontWeight: 600, color: C.cyan, valign: 'middle', wrap: false },
  });
  const tableHint = t({
    id: 'opt-er-table-hint', name: '理论值提示文字', x: 600, y: 206, width: 340, height: 30,
    text: '理论值按 1/u + 1/v = 1/f 计算', style: { fontSize: 17, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false },
  });
  const tableNode = table({
    id: 'opt-er-table', name: '误差分析记录表', x: 120, y: 240, width: 820, height: 272,
    columns: ['测量次数', 'u/cm', 'v/cm', '像高/物高', '误差分析说明'],
    rows: [
      ['第 1 次', '30.0', '15.2', '0.51', '像最清晰处读数，偏大 0.2 cm'],
      ['第 2 次', '30.0', '14.8', '0.49', '重复测量，偏小 0.2 cm'],
      ['第 3 次', '20.0', '19.8', '0.99', '接近 2f，像边缘略模糊'],
      ['第 4 次', '15.0', '30.6', '2.04', '像距大，读数误差被放大'],
      ['平均值', '—', '15.0', '0.50', 'u = 30 cm 两次取平均：15.0 cm'],
    ],
    columnWeights: [0.95, 0.8, 0.8, 0.95, 2.6],
    style: {
      headerBg: '#1D3A5C', headerColor: C.amber, rowBg: '#0F1D32', altRowBg: '#132540',
      borderColor: '#26405F', borderWidth: 1, textColor: '#E4EEFB', fontSize: 18, headerFontSize: 18,
      paddingX: 12, rowHeight: 44, headerHeight: 48, radius: 16, align: 'center',
    },
    shadow: cardShadow,
  });
  const tableNote = t({
    id: 'opt-er-table-note', name: '误差表说明', x: 122, y: 520, width: 820, height: 28,
    text: '示例数据：f = 10 cm，同一物距重复测量取平均，可减小偶然误差；真实实验请如实记录。',
    style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });

  // 左下：结论填空（写变量 err_blank）
  const fillNode = fillBlank({
    id: 'opt-er-fill', name: '误差分析结论填空', x: 120, y: 556, width: 820, height: 350,
    prefix: '结论填空 · 误差分析',
    question: '多次测量取____可减小误差；读数偏差属于____误差。',
    blanks: [
      { id: 'opt-er-blank1', label: '第 1 空 · 多次测量取____', placeholder: '如：平均', answers: ['平均', '平均值', '均值', '平均数'], width: 170 },
      { id: 'opt-er-blank2', label: '第 2 空 · 读数偏差属于____误差', placeholder: '如：偶然', answers: ['偶然', '随机', '偶然误差'], width: 170 },
    ],
    explanation: '多次测量取平均值可减小偶然误差；u = 30 cm 时 15.2 cm 与 14.8 cm 的平均值为 15.0 cm。',
    correctText: '全部填对！误差分析的思路很清晰。',
    wrongText: '还有空没填对：想想多次测量取什么，以及读数偏差属于哪类误差。',
    variableName: 'err_blank',
    style: {
      questionColor: C.text, textColor: '#E4EEFB', cardBg: C.panel, cardBorder: C.panelLine,
      inputBg: '#0A1628', inputBorder: '#3B5B86', focusColor: C.amber, accent: C.amber,
      correctColor: C.green, wrongColor: C.red, fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右上：实验现象与可能原因连线配对（写变量 err_match）
  const matchNode = matching({
    id: 'opt-er-match', name: '误差现象与原因连线配对', x: 1020, y: 206, width: 780, height: 452,
    prompt: '连线配对：把实验现象与可能原因连起来',
    leftTitle: '实验现象', rightTitle: '可能原因',
    pairs: [
      { id: 'opt-er-pair-1', left: '像距读数忽大忽小', right: '光屏位置判断有偏差' },
      { id: 'opt-er-pair-2', left: 'u 靠近 2f 时像略模糊', right: '像与光屏未完全重合' },
      { id: 'opt-er-pair-3', left: '物距读成 30.5 cm', right: '视线未与刻度尺垂直' },
      { id: 'opt-er-pair-4', left: 'u = 15 cm 时像距很大', right: '物距接近焦距，变化敏感' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'err_match',
    explanation: '读数偏差多来自光屏位置判断与视线角度；u 接近 f 时像距对物距变化更敏感，测量要更细心。',
    correctText: '配对正确！误差来源分析得很到位。',
    wrongText: '还有现象没找到原因，再想想它和哪一步操作有关。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel, cardBorder: C.panelLine,
      activeColor: '#1E3A5E', correctColor: C.green, wrongColor: C.red, accent: C.amber,
      fontSize: 18, radius: 18,
    },
    shadow: cardShadow,
  });

  // 右下：易错点翻转卡片
  const flipNode = flip({
    id: 'opt-er-flip', name: '易错点翻转卡 · 读数规范', x: 1020, y: 674, width: 496, height: 232, radius: 22,
    titleSize: 24, bodySize: 18, hint: '点击翻面看规范做法', shadow: cardShadow,
    front: { title: '易错点：读数时只看光屏中心？', body: '像最清晰的位置在哪里？\n读数前还要检查什么？\n点击翻面看规范做法。', background: '#13243D', color: C.text, accent: C.flameSoft },
    back: { title: '规范做法：像最清晰 + 视线垂直', body: '移动光屏直到像边缘最清晰；\n视线与刻度尺垂直再读数；\n同一物距测 2~3 次取平均值。', background: '#3B2A1D', color: '#FFF6EC', accent: C.amber },
  });

  // 右下：数据记录进度卡（动态文本 + 累加变量 record_count + 分支反馈）
  const progNode = progress({
    id: 'opt-er-prog', name: '数据记录进度条', x: 16, y: 44, width: 228, height: 20,
    value: 70, orientation: 'horizontal', trackColor: '#243A5A', fillColor: C.amber, fillColor2: C.flame,
    radius: 10, showLabel: false, labelColor: C.text, fontSize: 16, labelPosition: 'right',
  });
  const recordText = t({
    id: 'opt-er-record-text', name: '记录组数动态文本', x: 16, y: 72, width: 228, height: 34,
    text: '已记录 {{record_count}} 组',
    style: { fontSize: 20, fontWeight: 700, color: C.amber, align: 'center', valign: 'middle', wrap: false },
  });
  const recordBtn = btn({
    id: 'opt-er-record-btn', name: '记录一组按钮', x: 16, y: 112, width: 228, height: 46,
    label: '记录一组 +1', icon: 'plus', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 18, fontWeight: 600, radius: 14, borderColor: C.cyan, borderWidth: 2, paddingX: 14 },
  });
  const recordPressClip = animate(recordBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(recordBtn, 'click', [
    act.addVar('record_count', '1'),
    act.branch(when('record_count', 'gte', '4'), [
      act.show('opt-er-record-done', 'pop'),
      act.audio('opt-asset-success', false),
    ], [
      act.hide('opt-er-record-done', 'fade'),
    ]),
  ]);
  interact(recordBtn, 'pressDown', [act.play('opt-er-record-btn', recordPressClip.id)]);
  interact(recordBtn, 'pressUp', [act.stop('opt-er-record-btn', recordPressClip.id, true)]);
  interact(recordText, 'doubleClick', [act.audio('opt-asset-success', false)]);
  const recordPanel = group(
    [
      panelBg('opt-er-record-bg', '记录进度底板', 0, 0, 260, 232, 20),
      t({ id: 'opt-er-record-title', name: '记录进度标题', x: 16, y: 10, width: 228, height: 28, text: '记录进度（示例）', style: { fontSize: 20, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      progNode,
      recordText,
      recordBtn,
      t({ id: 'opt-er-record-done', name: '记录达标反馈（初始隐藏）', x: 16, y: 164, width: 228, height: 54, text: '已记录 4 组以上，可以开始分析误差了！', style: { fontSize: 15, fontWeight: 600, color: C.green, lineHeight: 1.45, valign: 'middle', wrap: true }, visible: false }),
    ],
    { id: 'opt-er-record', name: '记录进度卡片', x: 1540, y: 674, width: 260, height: 232 },
  );

  // 底部导航与重置按钮
  const prev = navPrev('opt-er-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-er-next', '走进生活应用', 326, 260);
  interact(next, 'click', [act.next()]);
  const resetBtn = btn({
    id: 'opt-er-reset', name: '重置本页按钮', x: 1640, y: 930, width: 160, height: 64,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 20, paddingX: 16 },
  });
  interact(resetBtn, 'click', [act.setVar('record_count', '0'), act.setVar('err_blank', '0'), act.setVar('err_match', '0'), act.resetPage()]);
  const hint = navHint('opt-er-navhint', 618, 840, '读表找误差 → 完成填空与连线 → 翻卡片记牢易错点；按 H 查看提示');
  const welcome = tipCard('opt-er-welcome', '欢迎提示卡（初始隐藏）', 1340, 56, 280, 48, '记录数据，分析误差', C.amber, 'edit');

  add(p, kick, num, title, lead, slogan, tableLabel, tableHint, tableNode, tableNote, fillNode, matchNode, flipNode, recordPanel, prev, next, hint, resetBtn, welcome);

  // 页面级交互：进入时重置记录变量，延迟弹出欢迎提示；快捷键切换提示；空白处收起
  interact(p, 'pageEnter', [
    act.setVar('err_blank', '0'),
    act.setVar('err_match', '0'),
    act.setVar('record_count', '0'),
    act.wait(450),
    act.show('opt-er-welcome', 'rise'),
  ]);
  interact(p, 'keyDown', [act.toggle('opt-er-welcome', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-er-welcome', 'fade'), act.hide('opt-er-record-done', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(num, 'fadeIn', { duration: 320 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { duration: 320 });
  animate(slogan, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(tableLabel, 'fadeIn', { duration: 340 });
  animate(tableHint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(tableNode, 'slideInLeft', { duration: 500 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(fillNode, 'fadeIn', { duration: 420 });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 500 });
  animate(flipNode, 'riseIn', { duration: 420 });
  animate(recordPanel, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(progNode, 'barFill', { startMode: 'withPrev', delay: 0, duration: 1100 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 3,
    script: '先读表 2：物距 u = 30 cm 测了两次，像距分别是 15.2 cm 和 14.8 cm，一次偏大 0.2 cm、一次偏小 0.2 cm，取平均得到 15.0 cm，恰好等于按 1/f = 1/u + 1/v 算出的理论值。这说明误差不可避免，但可以通过多次测量取平均值来减小偶然误差。再看 u = 15 cm 的读数 30.6 cm：物距接近焦距时，像距很大，光屏位置的微小偏差会被放大，所以更要细心。接着完成左侧「结论填空」：多次测量取平均值可减小误差，读数偏差属于偶然误差；再把右侧 4 组「实验现象—可能原因」连起来，点击「检查配对」查看反馈。最后翻开易错卡片：读数时要让像边缘最清晰，视线与刻度尺垂直，同一物距测 2~3 次。右下角「记录一组 +1」按钮会累加变量 record_count 并更新动态文本，达到 4 组时弹出达标提示并播放答对反馈音；双击「已记录」文字也能播放提示音。按 H 显示 / 隐藏欢迎提示，按 F 进入全屏；点击「重置本页」清空作答变量并重建本页。',
    goal: '理解实验误差的来源与减小方法，能规范记录数据、计算平均值，并把现象与原因对应起来。',
    points: [
      '偶然误差可通过多次测量取平均值来减小：u = 30 cm 时两次读数 15.2 cm 与 14.8 cm，平均为 15.0 cm。',
      '读数偏差主要来自光屏位置判断与视线角度：像要最清晰，视线要与刻度尺垂直。',
      'u 越接近焦距 f，像距对物距变化越敏感，读数误差会被放大，测量要更细心。',
      '表格中的平均值为示例数据，真实实验应按记录单如实填写并注明测量次数。',
    ],
    question: '为什么同一物距要测 2~3 次并取平均值？',
    answer: '每次读数都可能偏大或偏小，取平均值可以让偏大与偏小相互抵消，从而减小偶然误差，使结论更接近真实值。',
    operation: '在「结论填空」输入两空后点「提交检查」写入 err_blank；在「连线配对」点击左右卡片完成 4 组配对，再点「检查配对」写入 err_match；点击「记录一组 +1」累加 record_count，达到 4 组后触发分支显示达标提示并播放答对反馈音；按住按钮触发弹跳、松开复位；双击「已记录」文字播放答对反馈音；点击「重置本页」重置变量并重建页面；按 H 显示 / 隐藏欢迎提示，按 F 进入全屏；进入页面会重置三个变量并在 450ms 后弹出欢迎提示。',
    transition: '把误差说清楚，规律才站得住。接下来走进生活，看看三种镜头的应用。',
    board: '多次测量取平均；像最清晰 + 视线垂直；u 近 f 时像距变化敏感',
  });
  return p;
}

// ---------------------------------------------------------------- 08 生活应用
function buildApplicationsPage(): Page {
  const p = page(
    'opt-apps', '生活应用',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c6-kicker', '生活应用 · APPLICATIONS');
  const num = pageNum('opt-c6-num', '08 / 30');
  const title = pageTitle('opt-c6-title', '生活中的凸透镜：三种镜头，三种像', 1560);
  const lead = t({
    id: 'opt-c6-lead', name: '页面引导语', x: 960, y: 134, width: 740, height: 38,
    text: '切换标签比较三种应用，点击右侧光点认识相机结构，再说说各自的物距区间',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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

  const stripTitle = strip.children.find((child) => child.id === 'opt-c6-strip-title');
  if (stripTitle) interact(stripTitle, 'doubleClick', [act.audio('opt-asset-chime', false)]);

  const prev = navPrev('opt-c6-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-c6-next', '看见眼睛与眼镜', 326, 290);
  interact(next, 'click', [act.next()]);
  const nextPressClip = animate(next, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(next, 'hoverEnter', [act.show('opt-c6-next-tip', 'rise')]);
  interact(next, 'hoverLeave', [act.hide('opt-c6-next-tip', 'fade')]);
  interact(next, 'pressDown', [act.play('opt-c6-next', nextPressClip.id)]);
  interact(next, 'pressUp', [act.stop('opt-c6-next', nextPressClip.id, true)]);
  const nextTip = tipCard('opt-c6-next-tip', '翻页提示卡（初始隐藏）', 326, 884, 470, 44, '下一页：眼睛、眼镜与光学仪器', C.cyan, 'arrowRight');
  const audioBtn = btn({
    id: 'opt-c6-audio', name: '提示音按钮', x: 1640, y: 930, width: 160, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-chime', false)]);
  const hint = navHint('opt-c6-navhint', 648, 760, '切换标签看三种应用，点击右侧光点认识相机部件；按 H 查看翻页提示');

  add(p, kick, num, title, lead, tabsNode, cameraCard, strip, prev, next, hint, nextTip, audioBtn);
  interact(p, 'keyDown', [act.toggle('opt-c6-next-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-c6-next-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(tabsNode, 'slideInLeft', { duration: 540 });
  animate(cameraCard, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 540 });
  animate(strip, 'riseIn', { duration: 440 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 950, duration: 320 });

  richNotes(p, {
    minutes: 3,
    script: '依次切换三个标签页：照相机对应 u > 2f，成倒立、缩小的实像，胶片相当于光屏；投影仪对应 f < u < 2f，成倒立、放大的实像，像距 v > 2f；放大镜对应 u < f，成正立、放大的虚像，像与物在透镜同侧。点击右侧照相机导览的 4 个热点，认识镜头（凸透镜）、胶片（感光元件）、快门和取景器，把物理规律与生活应用一一对应起来。最后带读速记口诀「一倍焦距分虚实，二倍焦距分大小」，并回顾底部三张速记卡：照相机、投影仪、放大镜各自的物距区间与像的特点。双击「速记口诀」标题可播放课堂提示音；鼠标悬停「看见眼睛与眼镜」会显示翻页提示，按住按钮会触发弹跳、松开复位，点击进入第 9 页；按 H 显示 / 隐藏翻页提示，按 F 进入全屏；点击空白画布收起提示并停止音频。',
    goal: '把成像规律与照相机、投影仪、放大镜三种生活应用对应起来，并认识照相机的主要部件。',
    points: [
      '照相机：u > 2f，成倒立、缩小的实像，f < v < 2f，胶片或感光元件相当于光屏。',
      '投影仪：f < u < 2f，成倒立、放大的实像，v > 2f，屏幕在二倍焦距以外。',
      '放大镜：u < f，成正立、放大的虚像，像与物在透镜同侧，光屏承接不到。',
      '照相机由镜头（凸透镜）、胶片（感光元件）、快门和取景器等部件组成；取景器不参与成像。',
    ],
    question: '拍照时，如果想让画面里的物体更大一些，在物体仍位于二倍焦距以外的条件下应该怎样做？',
    answer: '让物体靠近镜头一些（仍保持 u > 2f），同时增大镜头到胶片的距离，像会变大。',
    operation: '点击三个标签切换应用说明；点击照相机导览的 4 个光点查看部件；双击「速记口诀」标题播放提示音；悬停「看见眼睛与眼镜」显示翻页提示，按住触发弹跳、松开复位，点击进入第 9 页；点击右下角「提示音」播放内嵌 WAV；按 H 显示 / 隐藏翻页提示，按 F 进入全屏；点击空白处收起提示并停止音频。',
    transition: '三种镜头都离不开凸透镜，我们的眼睛也是这样一台精密的「相机」，接下来看看近视与远视如何矫正。',
    board: '照相机 u > 2f 缩小实像；投影仪 f < u < 2f 放大实像；放大镜 u < f 放大虚像',
  });
  return p;
}

// ---------------------------------------------------------------- 09 眼睛、眼镜与光学仪器
function buildEyePage(): Page {
  const p = page(
    'opt-eye', '眼睛、眼镜与光学仪器',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'flip', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-ey-kicker', '眼睛与光学仪器 · EYES & OPTICS');
  const num = pageNum('opt-ey-num', '09 / 30');
  const title = pageTitle('opt-ey-title', '眼睛与眼镜：凸透镜的奇妙应用', 1500);
  const lead = t({
    id: 'opt-ey-lead', name: '页面引导语', x: 122, y: 194, width: 1200, height: 34,
    text: '拖动滑块调节晶状体焦距，判断近视或远视；切换标签认识矫正方法、连线配对与光学仪器',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const slogan = t({
    id: 'opt-ey-slogan', name: '页面关键词标语', x: 900, y: 136, width: 420, height: 44,
    text: '晶状体调节 · 透镜矫正 · 仪器应用', style: { fontSize: 22, fontWeight: 600, color: C.amber, valign: 'middle', wrap: false },
  });

  // 左上：内嵌眼睛与眼镜成像光路示意图（原创 SVG）
  const eyeImg = img({
    id: 'opt-ey-img', name: '眼睛与眼镜成像光路示意图', alt: '眼睛与眼镜成像光路示意图：左侧近视眼像落在视网膜前，用凹透镜矫正；右侧远视眼像落在视网膜后，用凸透镜矫正',
    x: 16, y: 14, width: 558, height: 248, assetId: 'opt-asset-eye', fit: 'contain', radius: 12,
    border: { color: '#2B4A73', width: 1, opacity: 1 },
  });
  const eyeCard = group(
    [
      panelBg('opt-ey-card-bg', '眼睛光路图底板', 0, 0, 590, 356, 22),
      eyeImg,
      t({ id: 'opt-ey-caption', name: '眼睛光路图图注', x: 16, y: 270, width: 558, height: 26, text: '图：近视与远视的成像光路及矫正（示意）', style: { fontSize: 17, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'opt-ey-legend', name: '眼睛光路图说明', x: 16, y: 298, width: 558, height: 52, text: '凹透镜先发散光线 → 矫正近视；凸透镜先会聚光线 → 矫正远视。眼镜、放大镜、照相机、投影仪都与凸透镜有关。', style: { fontSize: 16, fontWeight: 400, color: C.textSoft, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'opt-ey-card', name: '眼睛光路图卡片', x: 120, y: 204, width: 590, height: 356 },
  );

  // 左下：晶状体焦距滑块（变量 eye_focus）+ 动态文本 + 条件分支判断矫正类型
  const sliderNode = slider({
    id: 'opt-ey-slider', name: '晶状体焦距滑块', x: 20, y: 46, width: 330, height: 120,
    label: '晶状体焦距 f', min: 7, max: 13, step: 0.5, value: 10, unit: 'cm', decimals: 1,
    showValue: true, variableName: 'eye_focus', syncFromVariable: false,
    trackColor: '#243A5A', fillColor: C.cyan, thumbColor: C.amber, textColor: C.text, fontSize: 20,
  });
  const valueText = t({
    id: 'opt-ey-value', name: '晶状体焦距动态数值', x: 20, y: 170, width: 350, height: 38,
    text: '晶状体焦距 f = {{eye_focus}} cm',
    background: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, padding: 6, radius: 12,
    style: { fontSize: 22, fontWeight: 800, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const caseText = t({
    id: 'opt-ey-case', name: '成像位置动态文本', x: 20, y: 212, width: 350, height: 40,
    text: '成像位置：{{eye_case}}',
    style: { fontSize: 19, fontWeight: 600, color: C.cyanLight, valign: 'middle', lineHeight: 1.4, wrap: true },
  });
  const applyBtn = btn({
    id: 'opt-ey-apply', name: '判断矫正类型按钮', x: 384, y: 46, width: 186, height: 52,
    label: '判断矫正类型', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 19, fontWeight: 600, radius: 14, borderColor: C.cyan, borderWidth: 2, paddingX: 10 },
  });
  const applyPressClip = animate(applyBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  animate(applyBtn, 'pop', { trigger: 'click', duration: 360 });
  interact(applyBtn, 'click', [
    act.branch(when('eye_focus', 'lt', '9'), [
      act.setVar('eye_case', '近视 · 像落在视网膜前'),
      act.hide('opt-ey-normal', 'fade'),
      act.hide('opt-ey-far', 'fade'),
      act.show('opt-ey-near', 'pop'),
    ], [
      act.branch(when('eye_focus', 'gt', '11'), [
        act.setVar('eye_case', '远视 · 像落在视网膜后'),
        act.hide('opt-ey-normal', 'fade'),
        act.hide('opt-ey-near', 'fade'),
        act.show('opt-ey-far', 'pop'),
      ], [
        act.setVar('eye_case', '正常 · 像落在视网膜上'),
        act.hide('opt-ey-near', 'fade'),
        act.hide('opt-ey-far', 'fade'),
        act.show('opt-ey-normal', 'pop'),
      ]),
    ]),
  ]);
  interact(applyBtn, 'hoverEnter', [act.show('opt-ey-tip', 'fade')]);
  interact(applyBtn, 'hoverLeave', [act.hide('opt-ey-tip', 'fade')]);
  interact(applyBtn, 'pressDown', [act.play('opt-ey-apply', applyPressClip.id)]);
  interact(applyBtn, 'pressUp', [act.stop('opt-ey-apply', applyPressClip.id, true)]);
  interact(caseText, 'doubleClick', [act.audio('opt-asset-success', false)]);

  // 三枚结论徽章：正常 / 近视 / 远视（同一位置叠放，条件分支切换显隐）
  const badgeBase = (id: string, label: string, bg: string, border: string, textColor: string, iconName: string, lines: string) =>
    group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '结论徽章底板', x: 0, y: 0, width: 186, height: 92, radius: 16, fill: { type: 'solid', color: bg }, stroke: { color: border, width: 1.5 } }),
        icon({ id: `${id}-icon`, name: '结论徽章图标', x: 10, y: 10, width: 26, height: 26, icon: iconName, color: border, strokeWidth: 2.2 }),
        t({ id: `${id}-text`, name: '结论徽章文字', x: 42, y: 8, width: 136, height: 76, text: lines, style: { fontSize: 15, fontWeight: 700, color: textColor, lineHeight: 1.5, valign: 'middle', wrap: true } }),
      ],
      { id, name: label, x: 384, y: 106, width: 186, height: 92, visible: false },
    );
  const badgeNormal = badgeBase('opt-ey-normal', '结论徽章 · 正常视力（初始隐藏）', '#123A2E', C.green, C.green, 'check', '正常视力\n像落在视网膜上');
  const badgeNear = badgeBase('opt-ey-near', '结论徽章 · 近视（初始隐藏）', '#3A2A1A', C.amber, '#FFE2BC', 'warning', '近视\n需凹透镜矫正');
  const badgeFar = badgeBase('opt-ey-far', '结论徽章 · 远视（初始隐藏）', '#12303A', C.cyan, C.cyanLight, 'eye', '远视\n需凸透镜矫正');

  // 控制卡右侧音效按钮
  const audioBtn = btn({
    id: 'opt-ey-audio', name: '提示音按钮', x: 384, y: 210, width: 92, height: 44,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1A2D4A', hoverBackground: '#254169', textColor: C.text, fontSize: 16, fontWeight: 600, radius: 22, borderColor: '#3B5B86', borderWidth: 2, paddingX: 8 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-chime', false)]);
  const audioStopBtn = btn({
    id: 'opt-ey-audio-stop', name: '停止提示音按钮', x: 484, y: 210, width: 86, height: 44,
    label: '停止', icon: 'stop', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1A2D4A', hoverBackground: '#254169', textColor: C.text, fontSize: 16, fontWeight: 600, radius: 22, borderColor: '#3B5B86', borderWidth: 2, paddingX: 8 },
  });
  interact(audioStopBtn, 'click', [act.stopAudio()]);

  const ctrlCard = group(
    [
      panelBg('opt-ey-ctrl-bg', '焦距调节底板', 0, 0, 590, 330, 22),
      t({ id: 'opt-ey-ctrl-title', name: '焦距调节标题', x: 20, y: 12, width: 420, height: 32, text: '调节晶状体焦距，判断矫正类型', style: { fontSize: 23, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      sliderNode,
      valueText,
      caseText,
      t({ id: 'opt-ey-hint', name: '焦距判定提示', x: 20, y: 254, width: 350, height: 72, text: 'f < 9 cm → 近视（像在视网膜前）；\nf > 11 cm → 远视（像在视网膜后）；\n9~11 cm → 正常。', style: { fontSize: 16, fontWeight: 400, color: C.textMuted, lineHeight: 1.55, wrap: true } }),
      applyBtn,
      badgeNormal,
      badgeNear,
      badgeFar,
      audioBtn,
      audioStopBtn,
    ],
    { id: 'opt-ey-ctrl', name: '晶状体焦距调节卡片', x: 120, y: 576, width: 590, height: 330 },
  );

  // 焦距调节操作提示（初始隐藏，悬停「判断矫正类型」或按 H 显示）
  const eyeTip = group(
    [
      shape('roundRect', { id: 'opt-ey-tip-bg', name: '调节提示底板', x: 0, y: 0, width: 186, height: 56, radius: 12, fill: { type: 'solid', color: '#15283F' }, stroke: { color: C.cyan, width: 1.5 }, shadow: cardShadow }),
      t({ id: 'opt-ey-tip-text', name: '调节提示文字', x: 10, y: 4, width: 166, height: 48, text: '拖滑块后点上方按钮，自动判断矫正类型', style: { fontSize: 14, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'opt-ey-tip', name: '焦距调节提示（初始隐藏）', x: 504, y: 838, width: 186, height: 56, visible: false },
  );

  // 中上：三个矫正与应用标签页
  const tabsNode = tabs({
    id: 'opt-ey-tabs', name: '近视远视与光学仪器标签页', x: 730, y: 204, width: 560, height: 330, layout: 'top', activeIndex: 0,
    items: [
      {
        id: 'opt-ey-tab-near', label: '近视与矫正', icon: 'eye',
        title: '近视：像落在视网膜前',
        body: '成因：晶状体太厚或眼球前后径过长，会聚能力过强。\n现象：看远处模糊，看近处较清楚。\n矫正：佩戴凹透镜，先让光线适度发散，再准确会聚到视网膜上。',
      },
      {
        id: 'opt-ey-tab-far', label: '远视与矫正', icon: 'zoomIn',
        title: '远视：像落在视网膜后',
        body: '成因：晶状体太薄或眼球前后径过短，会聚能力不足。\n现象：看近处吃力，读写容易疲劳。\n矫正：佩戴凸透镜，先让光线预先会聚，帮助像落在视网膜上。',
      },
      {
        id: 'opt-ey-tab-inst', label: '仪器中的透镜', icon: 'flask',
        title: '光学仪器里的凸透镜',
        body: '放大镜：u < f，成正立、放大的虚像。\n照相机：u > 2f，成倒立、缩小的实像。\n投影仪：f < u < 2f，成倒立、放大的实像；显微镜用两组透镜把像逐级放大。',
      },
    ],
    style: {
      accent: C.amber, cardBg: C.panel, cardBorder: C.panelLine, tabBg: '#152842',
      activeTabColor: C.amber, tabColor: '#9DB3CE', titleColor: C.text, bodyColor: '#C9D9EC',
      tabRadius: 12, cardRadius: 20, fontSize: 19, titleSize: 27, tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 中下：光学仪器与成像原理连线配对（写变量 eye_match）
  const matchNode = matching({
    id: 'opt-ey-match', name: '光学仪器与成像原理连线配对', x: 730, y: 550, width: 560, height: 356,
    prompt: '连线配对：光学仪器与它的成像原理',
    leftTitle: '光学仪器', rightTitle: '成像原理',
    pairs: [
      { id: 'opt-ey-pair-1', left: '放大镜', right: 'u < f，正立放大虚像' },
      { id: 'opt-ey-pair-2', left: '照相机', right: 'u > 2f，倒立缩小实像' },
      { id: 'opt-ey-pair-3', left: '投影仪', right: 'f<u<2f，倒立放大实像' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'eye_match',
    explanation: '放大镜、照相机、投影仪都是凸透镜的应用，物距范围不同，成像性质也不同。',
    correctText: '配对正确！三种仪器的成像原理都对上了。',
    wrongText: '还有仪器没配对正确，想想它的物距范围。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel, cardBorder: C.panelLine,
      activeColor: '#1E3A5E', correctColor: C.green, wrongColor: C.red, accent: C.amber,
      fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  // 右上：眼睛与眼镜检测题（3 选项，写变量 eye_quiz）
  const quizNode = quiz({
    id: 'opt-ey-quiz', name: '眼睛与眼镜检测题', x: 1310, y: 204, width: 490, height: 490,
    prefix: '检测 · 眼睛与眼镜',
    question: '近视眼应佩戴哪种透镜矫正？',
    options: [
      { id: 'opt-ey-q-opt-a', text: '凹透镜：先使光线发散', correct: true },
      { id: 'opt-ey-q-opt-b', text: '凸透镜：先使光线会聚', correct: false },
      { id: 'opt-ey-q-opt-c', text: '平面镜：只改变光路方向', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'eye_quiz',
    explanation: '近视眼像落在视网膜前，凹透镜先使光线发散，再会聚到视网膜上。',
    correctText: '回答正确！凹透镜能让近视眼重新看清远处。',
    wrongText: '再想想：近视眼会聚过强，需要先让光线发散还是会聚？',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 24, radius: 20,
    },
    shadow: cardShadow,
  });

  // 右下：课后作业与返回按钮
  const backBtn = btn({
    id: 'opt-ey-back', name: '返回封面按钮', x: 18, y: 140, width: 150, height: 46,
    label: '返回封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1A2D4A', hoverBackground: '#254169', textColor: C.text, fontSize: 17, fontWeight: 600, radius: 23, borderColor: '#3B5B86', borderWidth: 2, paddingX: 12 },
  });
  interact(backBtn, 'click', [act.goto('opt-cover')]);
  const replayBtn = btn({
    id: 'opt-ey-replay', name: '回到第 5 页再探究按钮', x: 178, y: 140, width: 294, height: 46,
    label: '回到第 5 页再探究', icon: 'flask', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnCyan, fontSize: 17, radius: 23, paddingX: 12 },
  });
  interact(replayBtn, 'click', [act.goto('opt-inquiry')]);
  const hwCard = group(
    [
      panelBg('opt-ey-hw-bg', '课后作业底板', 0, 0, 490, 196, 20),
      icon({ id: 'opt-ey-hw-icon', name: '课后作业图标', x: 18, y: 10, width: 30, height: 30, icon: 'book', color: C.amber, strokeWidth: 2 }),
      t({ id: 'opt-ey-hw-title', name: '课后作业标题', x: 56, y: 10, width: 220, height: 30, text: '课后作业', style: { fontSize: 22, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'opt-ey-hw-list', name: '课后作业清单', x: 18, y: 44, width: 454, height: 88, text: '① 整理 3 组 u、v 数据，算出像高与物高之比。\n② 画光路图解释：近视戴凹透镜、远视戴凸透镜的原因。\n③ 观察 2 种光学仪器，记录物距范围与成像特点。', style: { fontSize: 16, fontWeight: 400, color: C.textSoft, lineHeight: 1.7, wrap: true } }),
      backBtn,
      replayBtn,
    ],
    { id: 'opt-ey-hw', name: '课后作业与返回卡片', x: 1310, y: 710, width: 490, height: 196 },
  );

  // 底部导航与操作提示
  const prev = navPrev('opt-ey-prev');
  interact(prev, 'click', [act.prev()]);
  const next = navNext('opt-ey-next', '进入易错辨析与检测', 326, 330);
  interact(next, 'click', [act.next()]);
  const hint = navHint('opt-ey-navhint', 688, 900, '拖动滑块并点击「判断矫正类型」；按 H 显示 / 隐藏操作提示，按 1 / 2 跳页');

  add(p, kick, num, title, lead, slogan, eyeCard, tabsNode, ctrlCard, eyeTip, matchNode, quizNode, hwCard, prev, next, hint);

  // 页面级交互：进入时重置变量，延迟弹出正常视力徽章；快捷键与空白处按当前焦距重新判定
  interact(p, 'pageEnter', [
    act.setVar('eye_focus', '10'),
    act.setVar('eye_case', '正常 · 像落在视网膜上'),
    act.setVar('eye_match', '0'),
    act.setVar('eye_quiz', '0'),
    act.hide('opt-ey-near', 'none'),
    act.hide('opt-ey-far', 'none'),
    act.hide('opt-ey-tip', 'none'),
    act.wait(350),
    act.show('opt-ey-normal', 'pop'),
  ]);
  interact(p, 'keyDown', [act.goto('opt-inquiry')], { key: '1' });
  interact(p, 'keyDown', [act.goto('opt-quiz')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('opt-ey-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('opt-ey-tip', 'fade'),
    act.stopAudio(),
    act.branch(when('eye_focus', 'lt', '9'), [
      act.setVar('eye_case', '近视 · 像落在视网膜前'),
      act.hide('opt-ey-normal', 'fade'),
      act.hide('opt-ey-far', 'fade'),
      act.show('opt-ey-near', 'fade'),
    ], [
      act.branch(when('eye_focus', 'gt', '11'), [
        act.setVar('eye_case', '远视 · 像落在视网膜后'),
        act.hide('opt-ey-normal', 'fade'),
        act.hide('opt-ey-near', 'fade'),
        act.show('opt-ey-far', 'fade'),
      ], [
        act.setVar('eye_case', '正常 · 像落在视网膜上'),
        act.hide('opt-ey-near', 'fade'),
        act.hide('opt-ey-far', 'fade'),
        act.show('opt-ey-normal', 'fade'),
      ]),
    ]),
  ]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(num, 'fadeIn', { duration: 320 });
  animate(title, 'riseIn', { duration: 460 });
  animate(lead, 'fadeIn', { duration: 320 });
  animate(slogan, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(eyeCard, 'slideInLeft', { duration: 520 });
  animate(tabsNode, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(ctrlCard, 'riseIn', { duration: 420 });
  animate(matchNode, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(quizNode, 'riseIn', { duration: 440 });
  animate(hwCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(prev, 'riseIn', { duration: 340 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });

  richNotes(p, {
    minutes: 3,
    script: '眼睛就像一台精密的照相机：角膜和晶状体相当于凸透镜，视网膜相当于光屏。先看左上角的光路图：左图近视眼的像落在视网膜前，用凹透镜先使光线发散再矫正；右图远视眼的像落在视网膜后，用凸透镜先使光线会聚再矫正。接着动手调一调：拖动「晶状体焦距 f」滑块，动态文本会实时显示「晶状体焦距 f = {{eye_focus}} cm」；点击「判断矫正类型」按钮，系统按条件分支判断：f < 9 cm 时像落在视网膜前，结论为近视并提示凹透镜；f > 11 cm 时为远视并提示凸透镜；9~11 cm 时为正常。鼠标悬停在按钮上会出现操作提示，按住会触发弹跳，双击「成像位置」文字可播放答对反馈音。然后切换三个标签页，比较近视与远视的成因、现象与矫正方法；在「连线配对」中把放大镜、照相机、投影仪与对应的成像原理连起来；完成右侧 3 选项检测题。最后布置课后作业：整理 3 组数据、画光路图解释近视矫正、观察 2 种光学仪器。按 H 显示 / 隐藏操作提示，按 1 回到核心探究、按 2 进入检测页，按 F 进入全屏；点击空白画布会按当前焦距重新判定并收起提示。',
    goal: '理解眼睛的成像原理，能用凸透镜成像规律解释近视与远视的成因和矫正方法，并整理常见光学仪器的成像原理。',
    points: [
      '眼睛的晶状体相当于凸透镜，视网膜相当于光屏；正常视力时像落在视网膜上。',
      '近视眼会聚过强，像落在视网膜前，需佩戴凹透镜先使光线发散；远视眼会聚不足，像落在视网膜后，需佩戴凸透镜先使光线会聚。',
      '光学仪器：放大镜 u < f 成正立放大虚像；照相机 u > 2f 成倒立缩小实像；投影仪 f < u < 2f 成倒立放大实像。',
      '调节焦距滑块：f < 9 cm 判为近视，f > 11 cm 判为远视，9~11 cm 判为正常。',
    ],
    question: '为什么近视眼要佩戴凹透镜，而不是凸透镜？',
    answer: '近视眼的晶状体会聚能力过强，像落在视网膜前；凹透镜先让光线适度发散，再经晶状体会聚，像就能落在视网膜上。',
    operation: '拖动「晶状体焦距 f」滑块写入 eye_focus，动态文本实时更新；点击「判断矫正类型」执行条件分支（< 9 近视、> 11 远视、其余正常），同时切换三枚结论徽章并写入 eye_case；悬停按钮显示操作提示，按住触发弹跳、松开复位，点击有弹跳反馈；双击「成像位置」文字播放答对反馈音；点击「提示音」播放内嵌 WAV，点击「停止」停止音频；切换 3 个标签页；在连线配对中完成 3 组配对写入 eye_match；完成检测题写入 eye_quiz；点击「返回封面」回到第 1 页，点击「回到第 5 页再探究」回到核心探究；按 1 / 2 跳页，按 H 显示 / 隐藏提示，按 F 进入全屏；点击空白处按当前焦距重新判定并收起提示。',
    transition: '眼睛与仪器都讲清楚了，接下来完成易错辨析与随堂检测，检验一下学习成果。',
    board: '近视：像在前 + 凹透镜；远视：像在后 + 凸透镜；放大镜 u < f，照相机 u > 2f，投影仪 f < u < 2f',
  });
  return p;
}

// ---------------------------------------------------------------- 10 易错辨析与检测
function buildQuizPage(): Page {
  const p = page(
    'opt-quiz', '易错辨析与检测',
    { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('opt-c7-kicker', '易错辨析 · CHECK');
  const num = pageNum('opt-c7-num', '10 / 30');
  const title = pageTitle('opt-c7-title', '易错辨析与随堂检测', 1300);
  const lead = t({
    id: 'opt-c7-lead', name: '页面引导语', x: 640, y: 132, width: 900, height: 36,
    text: '先翻卡片辨析易错点，再完成填空与选择题，最后点「查看结果」看看掌握情况',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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
    id: 'opt-c7-retry', name: '待巩固反馈', x: 20, y: 104, width: 372, height: 30, text: '还有题需再想想，回看第 5、6 页。',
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
  const checkPressClip = animate(checkBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(checkBtn, 'hoverEnter', [act.show('opt-c7-check-tip', 'rise')]);
  interact(checkBtn, 'hoverLeave', [act.hide('opt-c7-check-tip', 'fade')]);
  interact(checkBtn, 'pressDown', [act.play('opt-c7-check', checkPressClip.id)]);
  interact(checkBtn, 'pressUp', [act.stop('opt-c7-check', checkPressClip.id, true)]);
  const checkTip = tipCard('opt-c7-check-tip', '查看结果提示卡（初始隐藏）', 120, 890, 860, 40, '点击「查看结果」按 quiz_score 与 blank_score 给出反馈；重置本页可清空变量', C.amber, 'info');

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
  const resultTitle = resultCard.children.find((child) => child.id === 'opt-c7-result-title');
  if (resultTitle) interact(resultTitle, 'doubleClick', [act.audio('opt-asset-success', false)]);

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
  const audioBtn = btn({
    id: 'opt-c7-audio', name: '提示音按钮', x: 1380, y: 930, width: 160, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-success', false)]);
  const hint = navHint('opt-c7-navhint', 606, 760, '先填两空并点「提交检查」，再答选择题，最后点「查看结果」');

  add(p, kick, num, title, lead, quizNode, blankNode, flipNode, timerNode, resultCard, prev, next, resetBtn, audioBtn, hint, checkTip);

  // 进入本页时清空上一轮作答记录
  interact(p, 'pageEnter', [act.setVar('quiz_score', '0'), act.setVar('blank_score', '0')]);
  interact(p, 'keyDown', [act.toggle('opt-c7-check-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('opt-c7-ok', 'fade'),
    act.hide('opt-c7-retry', 'fade'),
    act.hide('opt-c7-check-tip', 'fade'),
    act.stopAudio(),
  ]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(quizNode, 'slideInRight', { duration: 460 });
  animate(blankNode, 'fadeIn', { duration: 420 });
  animate(flipNode, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(timerNode, 'riseIn', { duration: 320 });
  animate(resultCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 900, duration: 300 });

  richNotes(p, {
    minutes: 4,
    script: '先看左下角翻转卡片，辨析易错点：实像和虚像都能被眼睛看到，区别在于能否用光屏承接——实像由实际光线相交而成，虚像由反向延长线相交而成。然后完成左侧填空题（u > 2f 成倒立缩小实像；u < f 成正立放大虚像）和右侧选择题（投影仪物距 f < u < 2f），可点击计时器的「开始」开启 60 秒倒计时。两题完成后点击右侧「查看结果」，系统会按答题变量给出反馈：选择题正确且填空全对时显示「两题全对」，否则提示回看第 5、6 页；「重置本页」会清空作答变量并重置页面，便于重新检测。鼠标悬停在「查看结果」上会显示提示卡，按住它触发弹跳、松开复位；双击「检测反馈」标题或点击右下角「提示音」可播放答对反馈音；按 H 显示 / 隐藏提示卡，按 F 进入全屏；点击空白画布收起反馈与提示并停止音频。',
    goal: '辨析实像与虚像等易错点，检测对本课成像规律与投影仪物距条件的掌握情况。',
    points: [
      '实像与虚像都能被眼睛看到，判断标准是能否用光屏承接：实像能承接，虚像不能承接。',
      'u > 2f 成倒立、缩小的实像；u < f 成正立、放大的虚像；投影仪要求 f < u < 2f。',
      '「查看结果」按钮通过条件分支同时判断 quiz_score 与 blank_score：都正确显示全对反馈，否则提示回看第 5、6 页。',
      '「重置本页」清空 quiz_score 与 blank_score 并重建页面，可重新作答。',
    ],
    question: '实像和虚像都能被眼睛看见，为什么说虚像不能成在光屏上？',
    answer: '因为虚像不是实际光线相交形成的，而是折射光线的反向延长线相交形成的，光屏上没有实际光线会聚，所以承接不到。',
    operation: '在「规律巩固」填空两空后点「提交检查」写入 blank_score；在右侧选择题中点击选项（即时判定）写入 quiz_score；点击计时器「开始」开启 60 秒倒计时；点击「查看结果」先 wait 再执行嵌套条件分支显示 ok 或 retry 反馈；悬停「查看结果」显示提示卡，按住触发弹跳、松开复位；双击「检测反馈」标题或点击「提示音」播放答对反馈音；点击「重置本页」清空变量并重置页面；按 H 显示 / 隐藏提示卡，按 F 进入全屏；点击空白处收起反馈并停止音频。',
    transition: '检测完成后，我们一起用四张规律卡片和口诀做课堂小结。',
    board: '实像能承接、倒立异侧；虚像不能承接、正立同侧；投影仪 f < u < 2f',
  });
  return p;
}

// ---------------------------------------------------------------- 11 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'opt-summary', '成像规律收官',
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
  const num = pageNum('opt-sm-num', '30 / 30');
  const title = pageTitle('opt-sm-title', '三句话，记住凸透镜成像规律', 1500);
  title.style.fontSize = 56;
  const lead = t({
    id: 'opt-sm-lead', name: '页面引导语', x: 880, y: 132, width: 760, height: 40,
    text: '对照四张卡片复述规律，再读口诀与关键数据，选一个课后任务继续探究',
    style: { fontSize: 20, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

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
  ruleCards.forEach((card) => animate(card, 'hoverLift'));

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
    id: 'opt-sm-replay', name: '回到第 5 页再探究按钮', x: 350, y: 930, width: 320, height: 64,
    label: '回到第 5 页再探究', icon: 'flask', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnCyan, fontSize: 24 },
  });
  interact(replayBtn, 'click', [act.goto('opt-inquiry')]);
  const replayTip = tipCard('opt-sm-replay-tip', '再探究提示卡（初始隐藏）', 350, 884, 500, 42, '回到第 5 页核心探究，继续拖动滑块与自动判断', C.cyan, 'flask');
  interact(replayBtn, 'hoverEnter', [act.show('opt-sm-replay-tip', 'rise')]);
  interact(replayBtn, 'hoverLeave', [act.hide('opt-sm-replay-tip', 'fade')]);
  const restartBtn = btn({
    id: 'opt-sm-restart', name: '重新开始按钮', x: 694, y: 930, width: 230, height: 64,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 24 },
  });
  interact(restartBtn, 'click', [act.restart()]);
  const restartPressClip = animate(restartBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按压弹跳' });
  interact(restartBtn, 'pressDown', [act.play('opt-sm-restart', restartPressClip.id)]);
  interact(restartBtn, 'pressUp', [act.stop('opt-sm-restart', restartPressClip.id, true)]);
  const bannerMain = banner.children.find((child) => child.id === 'opt-sm-banner-main');
  if (bannerMain) interact(bannerMain, 'doubleClick', [act.audio('opt-asset-chime', false)]);
  const hint = navHint('opt-sm-navhint', 954, 760, '再探究回第 5 页；重新开始会重置变量回到封面；按 H 查看提示');

  add(p, confetti, glowCyan, glowWarm, kick, num, title, lead, ...ruleCards, banner, ...counterGroups, backBtn, replayBtn, replayTip, restartBtn, hint);
  interact(p, 'keyDown', [act.toggle('opt-sm-replay-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('opt-sm-replay-tip', 'fade'), act.stopAudio()]);

  // 入场节奏：标题与四张规律卡片错峰出现，口诀与数字滚动并行，最后出现底部按钮，总时长约 2.9 秒
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 400 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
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

  richNotes(p, {
    minutes: 2,
    script: '对照四张规律卡片复述：u > 2f 照相机成倒立缩小实像，u = 2f 是等大分界点，f < u < 2f 投影仪成倒立放大实像，u < f 放大镜成正立放大虚像。数字滚动巩固关键数据：f = 10 cm、2f = 20 cm、6 组示例数据和 3 类生活应用。带读口诀「一倍焦距分虚实，二倍焦距分大小；物近像远像变大」，并强调实像与物异侧、可用光屏承接，虚像与物同侧、光屏承接不到。需要再探究可点击「回到第 5 页再探究」（悬停会显示提示卡），或点击「重新开始」重置变量回到封面；「回到封面」使用 gotoPage first。双击横幅上的口诀文字可播放课堂提示音；按 H 显示 / 隐藏再探究提示，按 F 进入全屏；点击空白画布收起提示并停止音频。最后可以布置课后作业：整理数据、画近视矫正光路图、观察两种光学仪器。',
    goal: '系统梳理凸透镜成像规律、关键数值与口诀，形成完整的知识结构，并明确课后巩固任务。',
    points: [
      '四条规律：u > 2f 倒立缩小实像（照相机）；u = 2f 倒立等大实像（分界点）；f < u < 2f 倒立放大实像（投影仪）；u < f 正立放大虚像（放大镜）。',
      '关键数值：f = 10 cm、2f = 20 cm、6 组示例数据、3 类生活应用；成实像时可用 1/f = 1/u + 1/v。',
      '口诀「一倍焦距分虚实，二倍焦距分大小；物近像远像变大」；实像异侧可承接，虚像同侧承接不到。',
      '「重新开始」执行 restart，会重置全部变量回到第 1 页；「回到封面」使用 gotoPage first；「回到第 5 页再探究」跳回核心探究页。',
    ],
    question: '用一句话概括：物距 u 变化时，像的虚实、大小、正倒怎样变化？',
    answer: '一倍焦距分虚实，二倍焦距分大小；成实像时物近像远像变大，u = f 不成像。',
    operation: '点击「回到第 5 页再探究」跳回核心探究（悬停显示提示卡）；点击「重新开始」执行 restart 重置变量回封面（按住触发弹跳、松开复位）；点击「回到封面」执行 gotoPage first；双击口诀主句播放课堂提示音；按 H 显示 / 隐藏再探究提示，按 F 进入全屏；点击空白画布收起提示并停止音频；悬停四张规律卡片有上浮反馈。',
    transition: '本课到此结束，请同学们整理实验记录单，下节课交流误差分析结果。',
    board: '一倍焦距分虚实，二倍焦距分大小；物近像远像变大',
  });
  return p;
}

// ================================================================ 扩展页通用样式（11–29 页）
/** 扩展页小号胶囊按钮样式 */
function miniStyle(background: string, hoverBackground: string, borderColor: string): ButtonNode['style'] {
  return { background, hoverBackground, textColor: '#F2FFFD', fontSize: 19, fontWeight: 600, radius: 16, borderColor, borderWidth: 2, paddingX: 14 };
}

/** 扩展页右上角悬浮操作提示卡（默认隐藏，按 H 或按钮切换） */
function extTip(id: string, text: string, accent: string = C.cyan, iconName = 'info') {
  return tipCard(id, '操作提示卡（初始隐藏）', 1120, 190, 680, 52, text, accent, iconName);
}

/** 扩展页底部导航：上一页 + 下一页 */
function extNavButtons(prefix: string, nextLabel: string, nextWidth = 270) {
  const prev = navPrev(`${prefix}-prev`);
  interact(prev, 'click', [act.prev()]);
  const next = navNext(`${prefix}-next`, nextLabel, 326, nextWidth);
  interact(next, 'click', [act.next()]);
  return { prev, next };
}

// ---------------------------------------------------------------- 扩展 11 章节 · 光路闯关（第五章）
function buildArcadeChapterPage(): Page {
  const p = page('opt-arcade', '章节 · 光路闯关', { type: 'gradient', color: '#0A1220', color2: '#131F36', angle: 140 });

  const glowCyan = shape('ellipse', { id: 'ext11-glow-cyan', name: '青蓝环境光晕', x: 1120, y: 60, width: 700, height: 700, fill: { type: 'solid', color: C.cyan, opacity: 0.07 }, filters: { blur: 12 } });
  const glowWarm = shape('ellipse', { id: 'ext11-glow-warm', name: '暖黄环境光晕', x: 40, y: 540, width: 520, height: 520, fill: { type: 'solid', color: C.amber, opacity: 0.06 }, filters: { blur: 12 } });
  const bigIndex = t({ id: 'ext11-big-index', name: '章节大序号', x: 1480, y: 150, width: 320, height: 220, text: '05', style: { fontFamily: SERIF_FONT, fontSize: 200, fontWeight: 800, color: '#1B2F4E', align: 'right', valign: 'middle', lineHeight: 1, wrap: false } });

  const kick = kicker('ext11-kicker', '第五章 · 光路闯关 · ARCADE', C.amber);
  const num = pageNum('ext11-num', '11 / 30');
  const title = t({ id: 'ext11-title', name: '章节标题', x: 120, y: 122, width: 1200, height: 112, text: '光路闯关', style: { fontFamily: SERIF_FONT, fontSize: 88, fontWeight: 800, color: C.text, letterSpacing: 4, valign: 'middle', lineHeight: 1.2, wrap: false } });
  const subtitle = t({ id: 'ext11-subtitle', name: '章节副标题', x: 124, y: 246, width: 1200, height: 44, text: '四关小游戏，把凸透镜成像规律玩成条件反射', style: { fontSize: 28, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } });
  const rule = shape('rect', { id: 'ext11-rule', name: '标题强调线', x: 124, y: 302, width: 96, height: 6, radius: 3, fill: { type: 'solid', color: C.amber } });
  const mission = t({
    id: 'ext11-mission', name: '章节目标提示', x: 124, y: 328, width: 1400, height: 36,
    text: '通关目标：把「物距区间 → 像距范围 → 像的性质 → 生活应用」练到脱口而出',
    style: { fontSize: 22, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const levels = [
    { id: 'ext11-lv1', icon: 'target', accent: C.amber, tag: '关卡 01', title: '光路敲数', desc: '算一算光路算式，结果是几就敲几只地鼠', pageId: 'opt-mole', btnId: 'ext11-go-mole' },
    { id: 'ext11-lv2', icon: 'zap', accent: C.cyan, tag: '关卡 02', title: '快问快答', desc: '60 秒限时，判断成像说法对与错', pageId: 'opt-quickfire', btnId: 'ext11-go-quickfire' },
    { id: 'ext11-lv3', icon: 'monitor', accent: C.flameSoft, tag: '关卡 03', title: '滑块寻像', desc: '拖动滑块，把光屏调到理论像距', pageId: 'opt-focus', btnId: 'ext11-go-focus' },
    { id: 'ext11-lv4', icon: 'list', accent: C.cyanLight, tag: '关卡 04', title: '步骤连点', desc: '按正确顺序，依次点击四步实验操作', pageId: 'opt-stepgame', btnId: 'ext11-go-stepgame' },
  ];
  const levelCards = levels.map((level, index) => {
    const button = btn({
      id: level.btnId, name: `${level.title}进入按钮`, x: 24, y: 224, width: 156, height: 42,
      label: '进入关卡', icon: 'play', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', level.accent), fontSize: 18, radius: 21 },
    });
    interact(button, 'click', [act.goto(level.pageId)]);
    return group(
      [
        shape('roundRect', { id: `${level.id}-bg`, name: '关卡卡片底板', x: 0, y: 0, width: 402, height: 280, radius: 24, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        shape('rect', { id: `${level.id}-bar`, name: '关卡强调条', x: 24, y: 24, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: level.accent } }),
        icon({ id: `${level.id}-icon`, name: '关卡图标', x: 24, y: 46, width: 58, height: 58, icon: level.icon, color: level.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 16 }),
        t({ id: `${level.id}-tag`, name: '关卡序号', x: 280, y: 30, width: 98, height: 30, text: level.tag, style: { fontSize: 20, fontWeight: 700, color: C.textFaint, align: 'right', valign: 'middle', wrap: false } }),
        t({ id: `${level.id}-title`, name: '关卡标题', x: 24, y: 118, width: 354, height: 42, text: level.title, style: { fontSize: 30, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${level.id}-desc`, name: '关卡说明', x: 24, y: 164, width: 354, height: 54, text: level.desc, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.5, wrap: true } }),
        button,
      ],
      { id: level.id, name: `关卡卡片 ${index + 1} · ${level.title}`, x: 120 + index * 426, y: 400, width: 402, height: 280 },
    );
  });

  const { prev, next } = extNavButtons('ext11', '进入第 1 关', 260);
  const hint = navHint('ext11-navhint', 620, 900, '任意点一张关卡卡片的「进入关卡」开始挑战，也可以按顺序通关；按 H 查看提示');
  const tip = extTip('ext11-tip', '四关可自由挑选：光路敲数 → 快问快答 → 滑块寻像 → 步骤连点', C.amber, 'lightbulb');

  add(p, glowCyan, glowWarm, bigIndex, kick, num, title, subtitle, rule, mission, ...levelCards, prev, next, hint, tip);

  interact(p, 'keyDown', [act.toggle('ext11-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext11-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(bigIndex, 'fadeIn', { duration: 360 });
  animate(title, 'riseIn', { duration: 460 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(rule, 'wipeIn', { duration: 420 });
  animate(mission, 'fadeIn', { duration: 340 });
  levelCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 380 });
  });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(bigIndex, 'float', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第五章「光路闯关」！前面四章我们把成像规律、数据分析和误差辨析都学完了，这一章用四关小游戏来练手速和记忆：第一关「光路敲数」，题面给出一道和光路有关的算式，结果是几就敲几只地鼠，共 3 题；第二关「快问快答」，60 秒限时判断成像说法对与错，6 题看你拿几分；第三关「滑块寻像」，已知焦距 f = 10 cm 和物距 u，拖动滑块把光屏调到理论像距；第四关「步骤连点」，按正确顺序依次点击四步实验操作。每一关都有即时反馈：答对会看到成功横幅和彩带，答错会晃动或提示你再来一次；每关都有「重新开始」按钮，随时可以重置再挑战。页面上的四张关卡卡片各带一个「进入关卡」按钮，点一下就能直接进入想玩的那一关；也可以点下方「进入第 1 关」按顺序通关。鼠标悬停按钮会发光，按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白空白处收起提示。',
    goal: '明确第五章四关游戏的主题与通关方式，用游戏化任务激发复习兴趣，让学生带着目标进入闯关。',
    points: [
      '第一关「光路敲数」：题面给出算式，结果是几就敲几只地鼠，敲多敲少都要重新开始。',
      '第二关「快问快答」：60 秒限时，读题后判断「对」或「错」，答对加 1 分。',
      '第三关「滑块寻像」：已知 f = 10 cm 与物距 u，拖动滑块把光屏调到理论像距（允许 ±1 cm 误差）。',
      '第四关「步骤连点」：把四个实验操作按正确顺序依次点击，点错会晃动并记一次失误。',
    ],
    question: '四关里哪一关最能检验你对「物距区间与像的性质」的熟练度？打算先挑战哪一关？',
    answer: '参考答案：快问快答能快速检验成像判断；滑块寻像能检验 1/f = 1/u + 1/v 的定量计算。学生任选一关说明理由即可。',
    operation: '点击四张关卡卡片上的「进入关卡」按钮可分别跳转到打地鼠、快问快答、滑块寻像、步骤连点；点击下方「进入第 1 关」进入打地鼠；「上一页」返回易错辨析与检测；按 H 显示 / 隐藏顶部提示卡，按 F 切换全屏，点击空白处收起提示并停止音频。',
    transition: '准备好了吗？先点第 1 关，用打地鼠热热身。',
    board: '光路闯关四关：光路敲数 · 快问快答 · 滑块寻像 · 步骤连点',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 12 打地鼠 · 光路算术（第 1 关）
function buildMolePage(): Page {
  const p = page('opt-mole', '打地鼠 · 光路算术', { type: 'gradient', color: '#0B1527', color2: '#12213A', angle: 150 });

  const moleQuestions = ['f = 10 cm，2f ÷ f + 1 = ?', 'u = 30 cm，v = 15 cm，u ÷ v + 2 = ?', 'v = 30 cm，f = 10 cm，v ÷ f + 2 = ?'];
  const moleTargets = ['3', '4', '5'];
  const moleCols = [118, 418, 718];
  const moleRows = [110, 290, 470];
  const moleGroupIds = Array.from({ length: 9 }, (_, i) => `ext12-mole-g${i + 1}`);

  const kick = kicker('ext12-kicker', '光路闯关 · 第 1 关 · WHACK-A-MOLE', C.amber);
  const num = pageNum('ext12-num', '12 / 30');
  const title = pageTitle('ext12-title', '打地鼠：敲出光路算式的答案', 1400);
  const lead = t({
    id: 'ext12-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '先算出结果，结果是几就敲几只地鼠；共 3 题，敲够答案即过关',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const moleStyle: ButtonNode['style'] = {
    background: '#8A5A36', hoverBackground: '#A66E44', textColor: '#FFE9C7',
    fontSize: 22, fontWeight: 700, radius: 62, borderColor: '#5C3A20', borderWidth: 4, paddingX: 8,
  };

  const boardChildren: SceneNode[] = [
    panelBg('ext12-board-bg', '地鼠盘底板', 0, 0, 960, 660, 28),
    t({ id: 'ext12-board-title', name: '地鼠盘标题', x: 28, y: 18, width: 520, height: 30, text: '敲击区 · 结果是几就敲几只', style: { fontSize: 22, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false } }),
    t({ id: 'ext12-board-round', name: '题号动态文本', x: 640, y: 18, width: 292, height: 30, text: '第 {{ext_mole_round}} 题 / 共 3 题', style: { fontSize: 22, fontWeight: 700, color: C.amber, align: 'right', valign: 'middle', wrap: false } }),
  ];
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = moleCols[col];
    const y = moleRows[row];
    boardChildren.push(shape('ellipse', { id: `ext12-hole-${i + 1}`, name: `地鼠洞 ${i + 1}`, x: x - 10, y: y + 100, width: 144, height: 36, fill: { type: 'solid', color: '#2A1B10' }, stroke: { color: '#5C3A20', width: 2 } }));
  }

  // 敲击动作：隐藏地鼠 → 计数 +1 → 按题号分支判断达标 / 敲多
  const moleHitActions = (groupId: string): Action[] => {
    const passActions = (round: number): Action[] => [
      act.hide('ext12-over', 'fade'),
      act.show('ext12-banner', 'pop'),
      act.show('ext12-confetti', 'none'),
      act.audio('opt-asset-success', false),
      ...(round === 3
        ? [act.hide('ext12-next-round', 'fade'), act.show('ext12-go-next', 'pop')]
        : [act.show('ext12-next-round', 'pop'), act.hide('ext12-go-next', 'fade')]),
    ];
    const overActions = (target: number): Action[] => [
      act.branch(when('ext_mole_hits', 'gt', String(target)), [
        act.show('ext12-over', 'drop'),
        act.hide('ext12-banner', 'fade'),
        act.hide('ext12-next-round', 'fade'),
        act.hide('ext12-go-next', 'fade'),
      ], [
        act.hide('ext12-over', 'fade'),
      ]),
    ];
    return [
      act.hide(groupId, 'pop'),
      act.addVar('ext_mole_hits', '1'),
      act.audio('opt-asset-chime', false),
      act.branch(when('ext_mole_round', 'eq', '1'), [
        act.branch(when('ext_mole_hits', 'eq', moleTargets[0]), passActions(1), overActions(3)),
      ], [
        act.branch(when('ext_mole_round', 'eq', '2'), [
          act.branch(when('ext_mole_hits', 'eq', moleTargets[1]), passActions(2), overActions(4)),
        ], [
          act.branch(when('ext_mole_hits', 'eq', moleTargets[2]), passActions(3), overActions(5)),
        ]),
      ]),
    ];
  };

  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const groupId = moleGroupIds[i];
    const moleBtn = btn({
      id: `ext12-mole-${i + 1}`, name: `地鼠 ${i + 1}`, x: 0, y: 0, width: 124, height: 124,
      label: `地鼠 ${i + 1}`, icon: '', iconPosition: 'left', hoverEffect: 'scale',
      style: { ...moleStyle },
    });
    interact(moleBtn, 'click', moleHitActions(groupId));
    boardChildren.push(
      group(
        [
          shape('ellipse', { id: `ext12-ear-l${i + 1}`, name: '地鼠左耳', x: 8, y: -8, width: 38, height: 38, fill: { type: 'solid', color: '#6E4526' }, stroke: { color: '#5C3A20', width: 2 } }),
          shape('ellipse', { id: `ext12-ear-r${i + 1}`, name: '地鼠右耳', x: 78, y: -8, width: 38, height: 38, fill: { type: 'solid', color: '#6E4526' }, stroke: { color: '#5C3A20', width: 2 } }),
          moleBtn,
        ],
        { id: groupId, name: `地鼠 ${i + 1}（点击敲击）`, x: moleCols[col], y: moleRows[row], width: 124, height: 124 },
      ),
    );
  }
  const board = group(boardChildren, { id: 'ext12-board', name: '打地鼠敲击区', x: 120, y: 258, width: 960, height: 660 });

  const restartBtn = btn({
    id: 'ext12-restart', name: '重新开始按钮', x: 28, y: 568, width: 200, height: 60,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22, paddingX: 16 },
  });
  const nextRoundBtn = btn({
    id: 'ext12-next-round', name: '下一题按钮', x: 244, y: 568, width: 190, height: 60,
    label: '下一题', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 22 },
  });
  nextRoundBtn.visible = false;
  const goNextBtn = btn({
    id: 'ext12-go-next', name: '第 1 关通关按钮', x: 244, y: 568, width: 410, height: 60,
    label: '第 1 关通关 · 前往快问快答', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 22 },
  });
  goNextBtn.visible = false;
  interact(goNextBtn, 'click', [act.goto('opt-quickfire')]);

  const panelChildren: SceneNode[] = [
    panelBg('ext12-panel-bg', '打地鼠控制面板底板', 0, 0, 680, 660, 28),
    icon({ id: 'ext12-panel-icon', name: '关卡图标', x: 28, y: 24, width: 56, height: 56, icon: 'target', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
    t({ id: 'ext12-panel-title', name: '关卡标题', x: 100, y: 30, width: 380, height: 44, text: '第 1 关 · 光路敲数', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.35, wrap: false } }),
    t({ id: 'ext12-panel-sub', name: '玩法说明', x: 100, y: 70, width: 540, height: 26, text: '先算题面，结果是几就敲几只地鼠', style: { fontSize: 19, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    shape('roundRect', { id: 'ext12-q-bg', name: '题面底板', x: 28, y: 122, width: 624, height: 128, radius: 20, fill: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 } }),
    t({ id: 'ext12-q', name: '题面动态文本', x: 48, y: 134, width: 584, height: 104, text: '{{ext_mole_q}}', style: { fontSize: 32, fontWeight: 800, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true } }),
    t({ id: 'ext12-target', name: '目标数量动态文本', x: 28, y: 266, width: 340, height: 44, text: '目标：{{ext_mole_target}} 只', style: { fontSize: 30, fontWeight: 700, color: C.cyan, valign: 'middle', wrap: false } }),
    t({ id: 'ext12-hits', name: '已敲击动态文本', x: 340, y: 270, width: 312, height: 40, text: '已敲击 {{ext_mole_hits}} / {{ext_mole_target}} 只', style: { fontSize: 24, fontWeight: 700, color: C.textSoft, align: 'right', valign: 'middle', wrap: false } }),
    t({ id: 'ext12-hint', name: '规则提示', x: 28, y: 318, width: 624, height: 60, text: '敲中的地鼠会钻回洞里；敲的数量要正好等于答案，多敲一只就点「重新开始」再来。', style: { fontSize: 19, fontWeight: 400, color: C.textMuted, lineHeight: 1.5, wrap: true } }),
    t({ id: 'ext12-over', name: '敲多了提示（初始隐藏）', x: 28, y: 386, width: 624, height: 40, text: '敲多了！点「重新开始」重来这一轮吧。', style: { fontSize: 22, fontWeight: 700, color: '#FFB347', valign: 'middle', wrap: false }, visible: false }),
    group(
      [
        shape('roundRect', { id: 'ext12-banner-bg', name: '过关横幅底板', x: 0, y: 0, width: 624, height: 112, radius: 20, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
        icon({ id: 'ext12-banner-icon', name: '过关图标', x: 20, y: 30, width: 52, height: 52, icon: 'trophy', color: C.green, strokeWidth: 2 }),
        t({ id: 'ext12-banner-text', name: '过关动态文本', x: 88, y: 22, width: 516, height: 68, text: '太棒了！敲中 {{ext_mole_target}} 只地鼠，过关！', style: { fontSize: 25, fontWeight: 700, color: C.green, valign: 'middle', lineHeight: 1.4, wrap: true } }),
      ],
      { id: 'ext12-banner', name: '过关横幅（初始隐藏）', x: 28, y: 432, width: 624, height: 112, visible: false },
    ),
    restartBtn,
    nextRoundBtn,
    goNextBtn,
  ];
  const panel = group(panelChildren, { id: 'ext12-panel', name: '打地鼠控制面板', x: 1120, y: 258, width: 680, height: 660 });

  const showAllMoles = (): Action[] => moleGroupIds.map((gid) => act.show(gid, 'pop'));
  const resetVars = (): Action[] => [
    act.setVar('ext_mole_round', '1'),
    act.setVar('ext_mole_target', moleTargets[0]),
    act.setVar('ext_mole_q', moleQuestions[0]),
    act.setVar('ext_mole_hits', '0'),
  ];

  interact(nextRoundBtn, 'click', [
    act.hide('ext12-banner', 'fade'),
    act.hide('ext12-over', 'fade'),
    act.hide('ext12-next-round', 'fade'),
    act.setVar('ext_mole_hits', '0'),
    act.audio('opt-asset-chime', false),
    act.branch(when('ext_mole_round', 'eq', '1'), [
      act.setVar('ext_mole_round', '2'),
      act.setVar('ext_mole_target', moleTargets[1]),
      act.setVar('ext_mole_q', moleQuestions[1]),
      ...showAllMoles(),
    ], [
      act.setVar('ext_mole_round', '3'),
      act.setVar('ext_mole_target', moleTargets[2]),
      act.setVar('ext_mole_q', moleQuestions[2]),
      ...showAllMoles(),
    ]),
  ]);
  interact(restartBtn, 'click', [...resetVars(), act.resetPage()]);

  const { prev, next } = extNavButtons('ext12', '前往快问快答', 270);
  const hint = navHint('ext12-navhint', 620, 860, '敲下地鼠计数，敲够答案即过关；按 H 看提示，按 R 重新开始');
  const tip = extTip('ext12-tip', '点地鼠敲击：敲够答案自动过关，「下一题」继续；按 R 可重新开始', C.amber, 'target');
  const confetti = effect({
    id: 'ext12-confetti', name: '过关庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 44, speed: 1, size: 0.95, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, board, panel, prev, next, hint, tip, confetti);

  interact(p, 'pageEnter', resetVars());
  interact(p, 'keyDown', [act.setVar('ext_mole_round', '1'), act.setVar('ext_mole_target', moleTargets[0]), act.setVar('ext_mole_q', moleQuestions[0]), act.setVar('ext_mole_hits', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext12-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext12-tip', 'fade'), act.hide('ext12-over', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(board, 'zoomIn', { duration: 460 });
  animate(panel, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '第 1 关「光路敲数」开敲！右侧面板给出题面，例如「f = 10 cm，2f ÷ f + 1 = ?」，先算出结果是 3，就在左侧 3×3 的地鼠盘上敲 3 只地鼠。每敲一只，地鼠会缩回洞里，面板上的「已敲击 x / 目标 y 只」实时更新；当敲击数正好等于答案时，会弹出过关横幅、播放彩带和答对反馈音，并出现「下一题」按钮。一共 3 题：第 1 题答案 3，第 2 题「u = 30 cm，v = 15 cm，u ÷ v + 2 = ?」答案是 4，第 3 题「v = 30 cm，f = 10 cm，v ÷ f + 2 = ?」答案是 5。如果敲多了，会提示「敲多了！」，点「重新开始」或按 R 键就会重置到第 1 题。学生可以先口算，再动手敲；也可以请一位同学报答案、另一位同学敲地鼠，比比谁又快又准。点「下一题」进入下一问，第 3 题通关后出现「第 1 关通关 · 前往快问快答」按钮。',
    goal: '通过「数出答案就敲几只」的计数玩法，巩固凸透镜相关数值运算，为规律判断热身。',
    points: [
      '第 1 题：f = 10 cm，2f ÷ f + 1 = 20 ÷ 10 + 1 = 3，敲 3 只地鼠。',
      '第 2 题：u = 30 cm、v = 15 cm，u ÷ v + 2 = 2 + 2 = 4，敲 4 只地鼠。',
      '第 3 题：v = 30 cm、f = 10 cm，v ÷ f + 2 = 3 + 2 = 5，敲 5 只地鼠。',
      '敲中一只就少一只，所以「已敲击 / 目标」的数字正好就是答案本身；敲多了要「重新开始」。',
    ],
    question: '第 2 题中，为什么 u ÷ v = 30 ÷ 15 = 2？这个 2 在成像规律里代表什么？',
    answer: '因为 u = 30 cm 是 2f、v = 15 cm 在 f 与 2f 之间，u > 2f 时成倒立、缩小的实像，放大率 u : v = 2 : 1，像只有物的一半大。',
    operation: '点击 9 只地鼠按钮：隐藏该地鼠（退出动画 pop）、变量 ext_mole_hits 累加 1，并按题号分支判断达标（显示过关横幅与彩带、出现「下一题」或通关按钮）或敲多（显示提示）；点击「下一题」切换题面、目标数与题目，并重新显示全部 9 只地鼠；点击「重新开始」或按 R 重置变量并重建页面；按 H 显示 / 隐藏提示卡，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '算得又快又准！接下来进入第 2 关，用 60 秒快问快答检验你的判断力。',
    board: '第 1 题 3 只 · 第 2 题 4 只 · 第 3 题 5 只',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 13 快问快答 · 成像判断（第 2 关）
function buildQuickFirePage(): Page {
  const p = page('opt-quickfire', '快问快答 · 成像判断', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const statements = [
    { text: 'u > 2f 时，凸透镜成倒立、缩小的实像。', answer: true },
    { text: 'u < f 时，成正立、放大的虚像，光屏承接不到。', answer: true },
    { text: 'u = f 时，光屏上能得到一个缩小的像。', answer: false },
    { text: '成实像时，物体越靠近透镜（仍在焦点外），像越大、像距越大。', answer: true },
    { text: '投影仪工作时，物体放在 f 与 2f 之间。', answer: true },
    { text: '照相机所成的像，比被拍摄的物体大。', answer: false },
  ];

  const kick = kicker('ext13-kicker', '光路闯关 · 第 2 关 · QUICK FIRE', C.cyan);
  const num = pageNum('ext13-num', '13 / 30');
  const title = pageTitle('ext13-title', '快问快答：成像判断对与错', 1400);
  const lead = t({
    id: 'ext13-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '读题后判断「对」或「错」：答对加 1 分并进入下一题，6 题看你能拿几分',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const trueBtn = btn({
    id: 'ext13-btn-true', name: '判断为对按钮', x: 80, y: 340, width: 460, height: 140,
    label: '对', icon: 'check', iconPosition: 'left', hoverEffect: 'scale',
    style: { background: '#1F7A5C', hoverBackground: '#28966F', textColor: '#EFFFF7', fontSize: 42, fontWeight: 700, radius: 30, borderColor: C.green, borderWidth: 3, paddingX: 40 },
  });
  const falseBtn = btn({
    id: 'ext13-btn-false', name: '判断为错按钮', x: 580, y: 340, width: 460, height: 140,
    label: '错', icon: 'close', iconPosition: 'left', hoverEffect: 'scale',
    style: { background: '#8A3B3B', hoverBackground: '#A84A4A', textColor: '#FFF0F0', fontSize: 42, fontWeight: 700, radius: 30, borderColor: C.red, borderWidth: 3, paddingX: 40 },
  });
  const feedbackText = t({
    id: 'ext13-feedback', name: '作答反馈动态文本', x: 60, y: 500, width: 1000, height: 40, text: '{{ext13_fb}}',
    style: { fontSize: 24, fontWeight: 700, color: C.cyanLight, align: 'center', valign: 'middle', wrap: false },
  });
  const feedbackClip = animate(feedbackText, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '反馈弹跳' });
  const trueShake = animate(trueBtn, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 540, name: '答错摇晃' });
  const falseShake = animate(falseBtn, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 540, name: '答错摇晃' });

  // 答题动作：按题号分支；答对加分并进入下一题，第 6 题答对后显示完成横幅
  const answerActions = (choice: boolean, shakeId: string, shakeClipId: string): Action[] => {
    let chain: Action[] = [];
    for (let i = statements.length - 1; i >= 0; i -= 1) {
      const round = i + 1;
      const isLast = i === statements.length - 1;
      const correct = statements[i].answer === choice;
      const onCorrect: Action[] = correct
        ? [
            act.addVar('ext13_score', '1'),
            act.setVar('ext13_fb', isLast ? '挑战完成！点「前往滑块寻像」继续闯关' : '答对了！+1 分，看下一题'),
            act.play('ext13-feedback', feedbackClip.id),
            act.audio('opt-asset-chime', false),
            ...(isLast
              ? [
                  act.setVar('ext13_done', '1'),
                  act.show('ext13-finish', 'pop'),
                  act.show('ext13-confetti', 'none'),
                  act.audio('opt-asset-success', false),
                ]
              : [
                  act.setVar('ext13_round', String(round + 1)),
                  act.setVar('ext13_q', statements[i + 1].text),
                ]),
          ]
        : [
            act.setVar('ext13_fb', '再想想：这句话和成像规律对得上吗？'),
            act.play('ext13-feedback', feedbackClip.id),
            act.play(shakeId, shakeClipId),
            act.audio('opt-asset-alert', false),
          ];
      chain = [act.branch(when('ext13_round', 'eq', String(round)), onCorrect, chain)];
    }
    return [act.branch(when('ext13_done', 'eq', '1'), [], chain)];
  };
  interact(trueBtn, 'click', answerActions(true, 'ext13-btn-true', trueShake.id));
  interact(falseBtn, 'click', answerActions(false, 'ext13-btn-false', falseShake.id));

  const stage = group(
    [
      panelBg('ext13-stage-bg', '快问快答舞台底板', 0, 0, 1120, 560, 28),
      t({ id: 'ext13-round-tag', name: '题号动态文本', x: 40, y: 26, width: 360, height: 40, text: '第 {{ext13_round}} / 6 题', style: { fontSize: 26, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext13-max-rule', name: '分值说明', x: 640, y: 30, width: 440, height: 34, text: '答对 1 题 +1 分 · 满分 6 分', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'right', valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'ext13-q-bg', name: '题面底板', x: 40, y: 84, width: 1040, height: 210, radius: 22, fill: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 } }),
      t({ id: 'ext13-q', name: '题面动态文本', x: 66, y: 96, width: 988, height: 186, text: '{{ext13_q}}', style: { fontSize: 38, fontWeight: 800, color: C.text, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true } }),
      trueBtn,
      falseBtn,
      feedbackText,
    ],
    { id: 'ext13-stage', name: '快问快答舞台', x: 120, y: 250, width: 1120, height: 560 },
  );

  const timerNode = timer({
    id: 'ext13-timer', name: '60 秒限时计时器', x: 1280, y: 250, width: 520, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.text, bg: C.panel, borderColor: C.panelLine, accent: C.amber, fontSize: 44, radius: 20 },
    shadow: cardShadow,
  });

  const scoreCard = group(
    [
      panelBg('ext13-score-bg', '得分卡底板', 0, 0, 520, 170, 24),
      icon({ id: 'ext13-score-icon', name: '得分图标', x: 24, y: 24, width: 56, height: 56, icon: 'trophy', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'ext13-score-label', name: '得分标题', x: 98, y: 22, width: 380, height: 40, text: '当前得分', style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext13-score-value', name: '得分动态文本', x: 98, y: 62, width: 380, height: 70, text: '得分 {{ext13_score}} / 6', style: { fontSize: 46, fontWeight: 800, color: C.amber, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'ext13-score-note', name: '得分说明', x: 24, y: 132, width: 470, height: 28, text: '答满 6 题后显示挑战结果', style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext13-score', name: '得分卡片', x: 1280, y: 420, width: 520, height: 170 },
  );

  const rulesCard = group(
    [
      panelBg('ext13-rules-bg', '玩法提示底板', 0, 0, 520, 200, 24),
      t({ id: 'ext13-rules-title', name: '玩法提示标题', x: 24, y: 16, width: 300, height: 34, text: '玩法提示', style: { fontSize: 24, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext13-rules-body', name: '玩法提示正文', x: 24, y: 58, width: 472, height: 130, text: '① 读题后点「对」或「错」；\n② 答对进入下一题并加 1 分；\n③ 答错可再判断一次，但不会加分；\n④ 6 题答完显示挑战结果。', style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'ext13-rules', name: '玩法提示卡片', x: 1280, y: 610, width: 520, height: 200 },
  );

  const finish = group(
    [
      shape('roundRect', { id: 'ext13-finish-bg', name: '挑战完成横幅底板', x: 0, y: 0, width: 1120, height: 88, radius: 20, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
      icon({ id: 'ext13-finish-icon', name: '完成图标', x: 20, y: 18, width: 52, height: 52, icon: 'trophy', color: C.green, strokeWidth: 2 }),
      t({ id: 'ext13-finish-text', name: '完成动态文本', x: 88, y: 18, width: 1000, height: 52, text: '挑战完成！你答对了 {{ext13_score}} 题（满分 6 题）', style: { fontSize: 28, fontWeight: 700, color: C.green, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext13-finish', name: '挑战完成横幅（初始隐藏）', x: 120, y: 830, width: 1120, height: 88, visible: false },
  );

  const { prev, next } = extNavButtons('ext13', '前往滑块寻像', 270);
  const hint = navHint('ext13-navhint', 620, 860, '点「对」或「错」判断：答对加分并换题，答错可再判断一次；按 H 看提示');
  const tip = extTip('ext13-tip', '答错不扣分但会晃动提示；先想清「物距区间 → 像的性质」再作答', C.cyan, 'zap');
  const confetti = effect({
    id: 'ext13-confetti', name: '挑战完成彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 44, speed: 1, size: 0.95, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, stage, timerNode, scoreCard, rulesCard, finish, prev, next, hint, tip, confetti);

  interact(p, 'pageEnter', [
    act.setVar('ext13_round', '1'),
    act.setVar('ext13_score', '0'),
    act.setVar('ext13_q', statements[0].text),
    act.setVar('ext13_fb', '选一个答案开始挑战'),
    act.setVar('ext13_done', '0'),
  ]);
  interact(p, 'keyDown', [act.toggle('ext13-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.setVar('ext13_round', '1'), act.setVar('ext13_score', '0'), act.setVar('ext13_q', statements[0].text), act.setVar('ext13_fb', '选一个答案开始挑战'), act.setVar('ext13_done', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('ext13-tip', 'fade'), act.hide('ext13-finish', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(stage, 'zoomIn', { duration: 460 });
  animate(timerNode, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(scoreCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(rulesCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '第 2 关「快问快答」考验判断速度！舞台中央每次出现一句话，读完后点绿色的「对」或红色「错」。答对了：得分 +1、反馈文字弹跳、自动换到下一题；答错了：按钮会左右晃动、提示「再想想」，题目不变，可以再判断一次，但答对后依然只加 1 分。6 道题分别是：① u > 2f 成倒立缩小实像（对）；② u < f 成正立放大虚像、光屏承接不到（对）；③ u = f 时能得到缩小的像（错，u = f 不成像）；④ 成实像时物近像远像变大（对）；⑤ 投影仪物体放在 f 与 2f 之间（对）；⑥ 照相机成的像比物大（错，是缩小的实像）。右侧有 60 秒限时计时器，点「开始」即可倒计时，可以组织小组抢答。6 题答完后会弹出挑战完成横幅与彩带，显示「你答对了 x 题」。按 H 看提示、按 R 重来一局、按 F 进入全屏。',
    goal: '用 60 秒快问快答检验对凸透镜成像规律中易混说法的判断能力，提高反应速度。',
    points: [
      '第 1、2、4、5 题说法正确：u > 2f 倒立缩小实像；u < f 正立放大虚像且光屏承接不到；成实像时物近像远像变大；投影仪 f < u < 2f。',
      '第 3 题错误：u = f 时折射光线平行射出，不成像；第 6 题错误：照相机 u > 2f，成倒立、缩小的实像。',
      '答错可以再判断一次，但只有答对才加 1 分；答对后自动进入下一题。',
      '可配合 60 秒计时器开展小组抢答或个人挑战。',
    ],
    question: '第 3 题「u = f 时，光屏上能得到一个缩小的像」为什么是错的？',
    answer: '因为 u = f 时，从焦点发出的光经凸透镜折射后平行射出，不会会聚成像，所以光屏上承接不到像；u = f 是实像与虚像的分界点。',
    operation: '点击「对」或「错」按钮：按变量 ext13_round 分支判断；答对时 ext13_score 累加 1、弹跳反馈文字并切换到下一题（更新 ext13_round 与 ext13_q），第 6 题答对后写入 ext13_done = 1、显示挑战完成横幅与彩带；答错时播放按钮摇晃并显示提示，可再次作答；点击计时器「开始」开启 60 秒倒计时；按 H 显示 / 隐藏提示，按 R 重新开始，按 F 进入全屏；点击空白处收起横幅与提示并停止音频。',
    transition: '判断力在线！下一关换个数感挑战：拖动滑块把光屏调到理论像距。',
    board: 'u > 2f 倒立缩小实像 · u = 2f 等大 · f < u < 2f 倒立放大实像 · u < f 正立放大虚像',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 14 滑块寻像 · 调出清晰的像（第 3 关）
function buildFocusPage(): Page {
  const p = page('opt-focus', '滑块寻像 · 调出清晰的像', { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 });

  const FOCUS_MSG_INIT = '先算出理论像距，再拖动滑块把它对准。';
  const FOCUS_HINT_1 = 'u = 30 cm（u > 2f）：像距应在 f 与 2f 之间，即 10 cm < v < 20 cm。';
  const FOCUS_HINT_2 = 'u = 15 cm（f < u < 2f）：像距应大于 2f，即 v > 20 cm。';

  const kick = kicker('ext14-kicker', '光路闯关 · 第 3 关 · FOCUS', C.flameSoft);
  const num = pageNum('ext14-num', '14 / 30');
  const title = pageTitle('ext14-title', '滑块寻像：把光屏调到理论像距', 1400);
  const lead = t({
    id: 'ext14-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '已知 f = 10 cm 与物距 u，拖动「光屏位置」滑块找到理论像距，再点「检验像距」',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  // 左侧光路舞台（相对坐标）
  const stageChildren: SceneNode[] = [
    panelBg('ext14-stage-bg', '光路舞台底板', 0, 0, 1120, 660, 28),
    t({ id: 'ext14-stage-title', name: '舞台标题', x: 28, y: 18, width: 700, height: 32, text: '光路舞台 · f = 10 cm · 2F = 20 cm', style: { fontSize: 22, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false } }),
    t({ id: 'ext14-stage-round', name: '题目进度动态文本', x: 760, y: 18, width: 332, height: 32, text: '第 {{ext14_round}} / 2 问 · 允许 ±1 cm 误差', style: { fontSize: 20, fontWeight: 600, color: C.cyan, align: 'right', valign: 'middle', wrap: false } }),
    shape('roundRect', { id: 'ext14-bench', name: '光具座导轨', x: 60, y: 520, width: 1000, height: 22, radius: 11, fill: { type: 'linear', color: '#2B3F5C', color2: '#1B2C45', angle: 0, opacity: 1 }, stroke: { color: '#3B5B86', width: 1, opacity: 0.8 } }),
    shape('roundRect', { id: 'ext14-leg-l', name: '左支脚', x: 140, y: 542, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
    shape('roundRect', { id: 'ext14-leg-r', name: '右支脚', x: 940, y: 542, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
  ];
  for (let i = 0; i < 11; i += 1) {
    stageChildren.push(shape('rect', { id: `ext14-tick-${i}`, name: '刻度线', x: 110 + i * 88, y: 524, width: 2, height: 12, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.5 } }));
  }
  const lensGlow = shape('ellipse', { id: 'ext14-lens-glow', name: '透镜光晕', x: 508, y: 196, width: 84, height: 268, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 14 }, blendMode: 'screen' });
  stageChildren.push(
    rayLine('ext14-axis', '主光轴', 60, 330, 1060, 330, '#7C99BE', 2, 0.65),
    lensGlow,
    shape('roundRect', { id: 'ext14-lens-post', name: '透镜支架', x: 543, y: 444, width: 14, height: 66, radius: 4, fill: { type: 'solid', color: '#3E5878' } }),
    shape('roundRect', { id: 'ext14-lens-base', name: '透镜底座', x: 524, y: 512, width: 52, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    shape('ellipse', { id: 'ext14-lens', name: '凸透镜', x: 528, y: 220, width: 44, height: 220, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
    shape('ellipse', { id: 'ext14-lens-glint', name: '透镜高光', x: 538, y: 240, width: 10, height: 130, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
    shape('ellipse', { id: 'ext14-dot-2fl', name: '左侧 2F 标记', x: 285, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
    shape('ellipse', { id: 'ext14-dot-fl', name: '左侧 F 标记', x: 415, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    shape('ellipse', { id: 'ext14-dot-fr', name: '右侧 F 标记', x: 675, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    shape('ellipse', { id: 'ext14-dot-2fr', name: '右侧 2F 标记', x: 805, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.cyan } }),
    t({ id: 'ext14-lbl-2fl', name: '左侧 2F 标签', x: 264, y: 286, width: 52, height: 26, text: '2F', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext14-lbl-fl', name: '左侧 F 标签', x: 400, y: 286, width: 40, height: 26, text: 'F', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext14-lbl-fr', name: '右侧 F 标签', x: 658, y: 286, width: 44, height: 26, text: 'F′', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext14-lbl-2fr', name: '右侧 2F 标签', x: 782, y: 286, width: 56, height: 26, text: '2F′', style: { fontSize: 20, fontWeight: 600, color: '#9DB9D9', align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext14-lens-label', name: '透镜标签', x: 508, y: 188, width: 84, height: 28, text: '凸透镜', style: { fontSize: 20, fontWeight: 500, color: C.cyan, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext14-hint', name: '像距提示动态文本', x: 28, y: 588, width: 1064, height: 56, text: '提示：{{ext14_hint}}', style: { fontSize: 22, fontWeight: 600, color: C.cyanLight, valign: 'middle', lineHeight: 1.5, wrap: true } }),
  );

  // 第 1 问：u = 30 cm，蜡烛在 x = 160
  const case1 = group(
    [
      shape('roundRect', { id: 'ext14-c1-dish', name: '蜡烛底座', x: 130, y: 508, width: 60, height: 12, radius: 6, fill: { type: 'solid', color: '#8FA6C2', opacity: 0.65 } }),
      shape('roundRect', { id: 'ext14-c1-candle', name: '蜡烛', x: 146, y: 368, width: 28, height: 140, radius: 8, fill: { type: 'linear', color: '#F7EBD2', color2: '#C9AE82', angle: 0, opacity: 1 } }),
      shape('ellipse', { id: 'ext14-c1-flame', name: '烛焰', x: 141, y: 314, width: 38, height: 62, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.7 } }),
      rayArrow('ext14-c1-obj', '物（蜡烛）', 160, 500, 160, 380, C.flameSoft, 5),
      raySpan('ext14-c1-span', '物距 u 尺寸线', 160, 486, 550, 486, C.amber, 3),
      t({ id: 'ext14-c1-span-lbl', name: '物距标签', x: 335, y: 452, width: 40, height: 28, text: 'u', style: { fontSize: 22, fontWeight: 700, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'ext14-c1-label', name: '蜡烛位置标签', x: 60, y: 552, width: 200, height: 28, text: '蜡烛 u = 30 cm', style: { fontSize: 20, fontWeight: 600, color: '#FFC58A', align: 'center', valign: 'middle', wrap: false } }),
    ],
    { id: 'ext14-case1', name: '第 1 问光路（u = 30 cm）', x: 0, y: 0, width: 1120, height: 660 },
  );
  // 第 2 问：u = 15 cm，蜡烛在 x = 355
  const case2 = group(
    [
      shape('roundRect', { id: 'ext14-c2-dish', name: '蜡烛底座', x: 325, y: 508, width: 60, height: 12, radius: 6, fill: { type: 'solid', color: '#8FA6C2', opacity: 0.65 } }),
      shape('roundRect', { id: 'ext14-c2-candle', name: '蜡烛', x: 341, y: 368, width: 28, height: 140, radius: 8, fill: { type: 'linear', color: '#F7EBD2', color2: '#C9AE82', angle: 0, opacity: 1 } }),
      shape('ellipse', { id: 'ext14-c2-flame', name: '烛焰', x: 336, y: 314, width: 38, height: 62, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.7 } }),
      rayArrow('ext14-c2-obj', '物（蜡烛）', 355, 500, 355, 380, C.flameSoft, 5),
      raySpan('ext14-c2-span', '物距 u 尺寸线', 355, 486, 550, 486, C.amber, 3),
      t({ id: 'ext14-c2-span-lbl', name: '物距标签', x: 440, y: 452, width: 40, height: 28, text: 'u', style: { fontSize: 22, fontWeight: 700, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'ext14-c2-label', name: '蜡烛位置标签', x: 300, y: 552, width: 200, height: 28, text: '蜡烛 u = 15 cm', style: { fontSize: 20, fontWeight: 600, color: '#FFC58A', align: 'center', valign: 'middle', wrap: false } }),
    ],
    { id: 'ext14-case2', name: '第 2 问光路（u = 15 cm，初始隐藏）', x: 0, y: 0, width: 1120, height: 660, visible: false },
  );
  stageChildren.push(case1, case2);
  const stage = group(stageChildren, { id: 'ext14-stage', name: '滑块寻像光路舞台', x: 120, y: 250, width: 1120, height: 660 });

  // 右侧光屏调节器面板
  const sliderNode = slider({
    id: 'ext14-slider', name: '光屏位置滑块', x: 20, y: 262, width: 464, height: 110,
    label: '光屏位置 v', min: 5, max: 40, step: 1, value: 24, unit: 'cm', decimals: 0,
    showValue: true, variableName: 'ext14_v', syncFromVariable: false,
    trackColor: '#243A5A', fillColor: C.amber, thumbColor: C.flame, textColor: C.text, fontSize: 22,
  });
  const checkBtn = btn({
    id: 'ext14-check', name: '检验像距按钮', x: 24, y: 392, width: 464, height: 60,
    label: '检验像距', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 24, fontWeight: 600, radius: 16, borderColor: C.cyan, borderWidth: 2, paddingX: 20 },
  });
  const nextRoundBtn = btn({
    id: 'ext14-next-round', name: '下一问按钮', x: 280, y: 536, width: 220, height: 44,
    label: '下一问', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...miniStyle('#1E6F78', '#2A8F99', C.cyan), fontSize: 18 },
  });
  nextRoundBtn.visible = false;
  const restartBtn = btn({
    id: 'ext14-restart', name: '重新调整按钮', x: 20, y: 588, width: 180, height: 46,
    label: '重新调整', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...miniStyle('#1A2D4A', '#254169', '#3B5B86'), fontSize: 18 },
  });

  const panel = group(
    [
      panelBg('ext14-panel-bg', '光屏调节器底板', 0, 0, 520, 660, 28),
      icon({ id: 'ext14-panel-icon', name: '调节器图标', x: 20, y: 20, width: 52, height: 52, icon: 'target', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'ext14-panel-title', name: '调节器标题', x: 86, y: 24, width: 380, height: 44, text: '光屏调节器', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext14-ask', name: '提问动态文本', x: 20, y: 84, width: 480, height: 56, text: '当 u = {{ext14_u}} cm 时，像距 v 应是多少？', style: { fontSize: 23, fontWeight: 700, color: C.textSoft, valign: 'middle', lineHeight: 1.4, wrap: true } }),
      shape('roundRect', { id: 'ext14-readout-bg', name: '光屏读数底板', x: 20, y: 152, width: 480, height: 96, radius: 18, fill: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 } }),
      t({ id: 'ext14-readout', name: '光屏位置动态文本', x: 32, y: 158, width: 456, height: 84, text: '光屏位置 v = {{ext14_v}} cm', style: { fontSize: 32, fontWeight: 800, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      sliderNode,
      checkBtn,
      t({ id: 'ext14-msg', name: '反馈动态文本', x: 20, y: 462, width: 480, height: 74, text: '{{ext14_msg}}', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.5, wrap: true } }),
      t({ id: 'ext14-pass', name: '通过数量动态文本', x: 20, y: 544, width: 250, height: 32, text: '已通过 {{ext14_pass}} / 2 问', style: { fontSize: 20, fontWeight: 700, color: C.cyan, valign: 'middle', wrap: false } }),
      nextRoundBtn,
      restartBtn,
    ],
    { id: 'ext14-panel', name: '光屏调节器面板', x: 1280, y: 250, width: 520, height: 660 },
  );

  const winBanner = group(
    [
      shape('roundRect', { id: 'ext14-win-bg', name: '对准成功底板', x: 0, y: 0, width: 520, height: 64, radius: 18, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
      icon({ id: 'ext14-win-icon', name: '成功图标', x: 16, y: 12, width: 40, height: 40, icon: 'check', color: C.green, strokeWidth: 2.4 }),
      t({ id: 'ext14-win-text', name: '成功文字', x: 66, y: 10, width: 440, height: 44, text: 'v 对准了！本问通过', style: { fontSize: 24, fontWeight: 700, color: C.green, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext14-win', name: '对准成功提示（初始隐藏）', x: 700, y: 270, width: 520, height: 64, visible: false },
  );

  const focusBad = (msg: string): Action[] => [
    act.setVar('ext14_msg', msg),
    act.hide('ext14-win', 'fade'),
    act.audio('opt-asset-alert', false),
  ];
  const focusPass = (msg: string, level: number): Action[] => [
    act.setVar('ext14_msg', msg),
    act.setVar('ext14_pass', String(level)),
    act.show('ext14-win', 'pop'),
    act.audio('opt-asset-success', false),
    ...(level === 1 ? [act.show('ext14-next-round', 'pop')] : [act.show('ext14-confetti', 'none')]),
  ];
  interact(checkBtn, 'click', [
    act.branch(when('ext14_round', 'eq', '1'), [
      act.branch(when('ext14_v', 'lt', '14'), focusBad('v 偏小：光屏太靠近透镜，把滑块向右拖一些。'), [
        act.branch(when('ext14_v', 'gt', '16'), focusBad('v 偏大：光屏离透镜太远，把滑块向左拖一些。'), focusPass('太棒了！v = 15 cm，恰好在 f 与 2f 之间，成倒立、缩小的实像。', 1)),
      ]),
    ], [
      act.branch(when('ext14_v', 'lt', '29'), focusBad('v 偏小：光屏太靠近透镜，把滑块向右拖到 30 cm 附近。'), [
        act.branch(when('ext14_v', 'gt', '31'), focusBad('v 偏大：光屏离透镜太远，把滑块向左拖到 30 cm 附近。'), focusPass('完全正确！v = 30 cm，像距大于 2f，成倒立、放大的实像。', 2)),
      ]),
    ]),
  ]);

  const resetFocus = (): Action[] => [
    act.setVar('ext14_round', '1'),
    act.setVar('ext14_u', '30'),
    act.setVar('ext14_v', '24'),
    act.setVar('ext14_msg', FOCUS_MSG_INIT),
    act.setVar('ext14_pass', '0'),
    act.setVar('ext14_hint', FOCUS_HINT_1),
  ];
  interact(nextRoundBtn, 'click', [
    act.setVar('ext14_round', '2'),
    act.setVar('ext14_u', '15'),
    act.setVar('ext14_hint', FOCUS_HINT_2),
    act.setVar('ext14_msg', 'u = 15 cm：f < u < 2f，像距应大于 2f（v > 20 cm），拖到 30 cm 附近试试。'),
    act.hide('ext14-win', 'fade'),
    act.hide('ext14-next-round', 'fade'),
    act.hide('ext14-case1', 'fade'),
    act.show('ext14-case2', 'fade'),
    act.audio('opt-asset-chime', false),
  ]);
  interact(restartBtn, 'click', [...resetFocus(), act.resetPage()]);

  const { prev, next } = extNavButtons('ext14', '前往步骤连点', 260);
  const hint = navHint('ext14-navhint', 620, 860, '拖动滑块改变光屏位置 v，点「检验像距」判定；按 H 看提示，按 R 重新调整');
  const tip = extTip('ext14-tip', '用 1/f = 1/u + 1/v 先算 v：f = 10、u = 30 → v = 15；u = 15 → v = 30', C.cyan, 'target');
  const confetti = effect({
    id: 'ext14-confetti', name: '寻像成功彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.amber, C.cyan, C.cyanLight, C.text], count: 46, speed: 1, size: 1, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, stage, panel, winBanner, prev, next, hint, tip, confetti);

  interact(p, 'pageEnter', resetFocus());
  interact(p, 'keyDown', [...resetFocus(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext14-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext14-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(stage, 'zoomIn', { duration: 460 });
  animate(panel, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(lensGlow, 'glow-breathe', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '第 3 关「滑块寻像」：已知凸透镜焦距 f = 10 cm，红光舞台上给出了蜡烛的位置和物距 u。第 1 问蜡烛在 u = 30 cm（大于 2f），像距应该在 f 与 2f 之间，用 1/f = 1/u + 1/v 算得 1/v = 1/10 − 1/30 = 1/15，所以 v = 15 cm，成倒立、缩小的实像。拖动右侧「光屏位置 v」滑块（范围 5~40 cm），读数「光屏位置 v = x cm」会实时变化；拖到 15 cm 附近后点「检验像距」，允许 ±1 cm 误差：偏小会提示把滑块向右拖，偏大则提示向左拖，对准后出现「v 对准了」横幅并出现「下一问」按钮。点「下一问」进入第 2 问：u = 15 cm 在 f 与 2f 之间，此时像距大于 2f，算得 1/v = 1/10 − 1/15 = 1/30，v = 30 cm，成倒立、放大的实像；对准后会放出一片星光。点「重新调整」或按 R 可回到第 1 问重来。',
    goal: '用滑块探究物距与像距的定量关系，理解 1/f = 1/u + 1/v 在 u > 2f 与 f < u < 2f 两种情形下的应用。',
    points: [
      'u = 30 cm（u > 2f）：1/v = 1/10 − 1/30 = 1/15，v = 15 cm，f < v < 2f，成倒立、缩小的实像。',
      'u = 15 cm（f < u < 2f）：1/v = 1/10 − 1/15 = 1/30，v = 30 cm，v > 2f，成倒立、放大的实像。',
      '光屏位置滑块（5~40 cm）实时写入变量 ext14_v；检验允许 ±1 cm 误差。',
      '「检验像距」按 v 与目标范围分支：偏小提示向右拖、偏大提示向左拖，对准后显示成功横幅。',
    ],
    question: '为什么 u = 15 cm 时像距反而比 u = 30 cm 时更大？',
    answer: '成实像时「物近像远像变大」：物体靠近透镜（仍在焦点外），像距变大、像也变大，可以用 1/f = 1/u + 1/v 验证。',
    operation: '拖动「光屏位置 v」滑块改变变量 ext14_v，读数动态文本实时更新；点击「检验像距」：按 ext14_round 判断第 1 问 / 第 2 问，再按 v 与目标区间（14~16 或 29~31）分支：偏小、偏大或成功；成功时显示成功横幅、写入 ext14_pass，第 1 问出现「下一问」，第 2 问播放星光特效；点击「下一问」切换题面、光路图与提示；点击「重新调整」或按 R 重置变量并重建页面；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '算得准、调得稳！最后一关回到实验台，把四步操作按正确顺序连起来。',
    board: '1/f = 1/u + 1/v；u = 30 → v = 15；u = 15 → v = 30',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 15 步骤连点 · 实验顺序（第 4 关）
function buildStepGamePage(): Page {
  const p = page('opt-stepgame', '步骤连点 · 实验顺序', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const seqInit = '已点亮：—';
  const seqTexts: Record<number, string> = {
    1: '已点亮：① 放器材 · 调中心',
    2: '已点亮：① 放器材 → ② 点燃蜡烛',
    3: '已点亮：① 放器材 → ② 点燃蜡烛 → ③ 移动光屏找清晰像',
    4: '已点亮：① 放器材 → ② 点燃蜡烛 → ③ 移动光屏 → ④ 读 u、v 并记录',
  };

  const kick = kicker('ext15-kicker', '光路闯关 · 第 4 关 · STEP ORDER', C.cyanLight);
  const num = pageNum('ext15-num', '15 / 30');
  const title = pageTitle('ext15-title', '步骤连点：按正确顺序完成实验', 1400);
  const lead = t({
    id: 'ext15-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '按实验的正确顺序依次点击四张卡片；点对一步亮起一步，点错会晃动并记失误',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  // 四张卡片（打乱摆放：A=第3步、B=第1步、C=第4步、D=第2步）
  const stepCards = [
    { key: 'A', step: 3, title: '移动光屏', desc: '沿光具座移动光屏，直到光屏上的像最清晰。', x: 120, y: 258 },
    { key: 'B', step: 1, title: '放器材 · 调中心', desc: '把蜡烛、凸透镜、光屏依次放上光具座，让三者中心大致同高。', x: 550, y: 258 },
    { key: 'C', step: 4, title: '读数 · 记录', desc: '读出物距 u 与像距 v，把像的性质和数据记入表格。', x: 120, y: 488 },
    { key: 'D', step: 2, title: '点燃蜡烛', desc: '点燃蜡烛，让烛焰发出的光经凸透镜折射成像。', x: 550, y: 488 },
  ];
  const cardGroups: SceneNode[] = [];
  stepCards.forEach((card, index) => {
    const accent = [C.amber, C.cyan, C.flameSoft, C.cyanLight][index];
    const groupId = `ext15-card-${card.key}`;
    const pickBtn = btn({
      id: `ext15-pick-${card.key}`, name: `选择 ${card.key} 按钮`, x: 24, y: 160, width: 190, height: 40,
      label: `选择 ${card.key}`, icon: 'cursor', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', accent), fontSize: 18, radius: 20 },
    });
    const shake = animate(pickBtn, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 540, name: '点错摇晃' });
    interact(pickBtn, 'click', [
      act.branch(when('ext15_step', 'eq', String(card.step - 1)), [
        act.setVar('ext15_step', String(card.step)),
        act.setVar('ext15_seq', seqTexts[card.step]),
        act.hide(groupId, 'pop'),
        act.hide('ext15-wrong', 'fade'),
        act.audio('opt-asset-chime', false),
        act.branch(when('ext15_step', 'eq', '4'), [
          act.show('ext15-banner', 'pop'),
          act.show('ext15-go', 'pop'),
          act.show('ext15-confetti', 'none'),
          act.audio('opt-asset-success', false),
        ], []),
      ], [
        act.addVar('ext15_err', '1'),
        act.show('ext15-wrong', 'drop'),
        act.play(`ext15-pick-${card.key}`, shake.id),
        act.audio('opt-asset-alert', false),
      ]),
    ]);
    cardGroups.push(
      group(
        [
          shape('roundRect', { id: `${groupId}-bg`, name: '步骤卡片底板', x: 0, y: 0, width: 410, height: 210, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
          t({ id: `${groupId}-letter`, name: '卡片字母', x: 20, y: 16, width: 52, height: 52, text: card.key, background: { type: 'solid', color: '#1C3352' }, padding: 4, radius: 14, style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 800, color: accent, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false } }),
          t({ id: `${groupId}-title`, name: '步骤标题', x: 88, y: 20, width: 300, height: 42, text: card.title, style: { fontSize: 27, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
          t({ id: `${groupId}-desc`, name: '步骤说明', x: 24, y: 84, width: 362, height: 66, text: card.desc, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.5, wrap: true } }),
          pickBtn,
        ],
        { id: groupId, name: `步骤卡片 ${card.key} · ${card.title}`, x: card.x, y: card.y, width: 410, height: 210 },
      ),
    );
  });

  const tipsCard = group(
    [
      panelBg('ext15-tips-bg', '实验要点底板', 0, 0, 840, 200, 24),
      t({ id: 'ext15-tips-title', name: '实验要点标题', x: 24, y: 14, width: 400, height: 34, text: '实验要点速记', style: { fontSize: 24, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext15-tips-body', name: '实验要点正文', x: 24, y: 56, width: 792, height: 130, text: '① 共轴调节是第一步：烛焰、凸透镜、光屏的中心大致同高；\n② 像最清晰才读数：把光屏移到像边缘最清晰，再读 u 与 v；\n③ 多次测量取平均：同一物距测 2~3 次，减小偶然误差。', style: { fontSize: 20, fontWeight: 400, color: C.textSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'ext15-tips', name: '实验要点卡片', x: 120, y: 718, width: 840, height: 200 },
  );

  const resetBtn = btn({
    id: 'ext15-reset', name: '重新开始按钮', x: 24, y: 536, width: 220, height: 56,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21, paddingX: 16 },
  });
  const goBtn = btn({
    id: 'ext15-go', name: '第 4 关通关按钮', x: 264, y: 536, width: 420, height: 56,
    label: '第 4 关通关 · 前往生活与工程', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 21 },
  });
  goBtn.visible = false;
  interact(goBtn, 'click', [act.goto('opt-ops')]);
  const hintBtn = btn({
    id: 'ext15-hint-btn', name: '看正确顺序按钮', x: 24, y: 274, width: 220, height: 46,
    label: '看正确顺序', icon: 'eye', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...miniStyle('#1A2D4A', '#254169', '#3B5B86'), fontSize: 19 },
  });

  const panel = group(
    [
      panelBg('ext15-panel-bg', '闯关进度底板', 0, 0, 800, 660, 28),
      icon({ id: 'ext15-panel-icon', name: '进度图标', x: 24, y: 22, width: 52, height: 52, icon: 'list', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'ext15-panel-title', name: '进度标题', x: 90, y: 26, width: 300, height: 44, text: '闯关进度', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext15-step-count', name: '已完成步骤动态文本', x: 24, y: 96, width: 380, height: 56, text: '已完成 {{ext15_step}} / 4 步', style: { fontSize: 36, fontWeight: 800, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext15-err-count', name: '失误次数动态文本', x: 420, y: 104, width: 356, height: 36, text: '失误 {{ext15_err}} 次', style: { fontSize: 22, fontWeight: 700, color: '#FFB347', align: 'right', valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'ext15-seq-bg', name: '已点亮步骤底板', x: 24, y: 164, width: 752, height: 88, radius: 18, fill: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 } }),
      t({ id: 'ext15-seq', name: '已点亮步骤动态文本', x: 40, y: 172, width: 720, height: 72, text: '{{ext15_seq}}', style: { fontSize: 21, fontWeight: 600, color: C.textSoft, valign: 'middle', lineHeight: 1.5, wrap: true } }),
      hintBtn,
      t({ id: 'ext15-wrong', name: '顺序错误提示（初始隐藏）', x: 24, y: 338, width: 752, height: 44, text: '顺序不对！先摆好器材、调好中心高度，再点燃蜡烛。', style: { fontSize: 22, fontWeight: 700, color: '#FFB347', valign: 'middle', wrap: false }, visible: false }),
      group(
        [
          shape('roundRect', { id: 'ext15-banner-bg', name: '通关横幅底板', x: 0, y: 0, width: 752, height: 100, radius: 20, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
          icon({ id: 'ext15-banner-icon', name: '通关图标', x: 20, y: 24, width: 52, height: 52, icon: 'trophy', color: C.green, strokeWidth: 2 }),
          t({ id: 'ext15-banner-text', name: '通关文字', x: 88, y: 22, width: 640, height: 56, text: '4 步全部连对！实验流程你已经熟记于心。', style: { fontSize: 25, fontWeight: 700, color: C.green, valign: 'middle', wrap: false } }),
        ],
        { id: 'ext15-banner', name: '通关横幅（初始隐藏）', x: 24, y: 404, width: 752, height: 100, visible: false },
      ),
      resetBtn,
      goBtn,
      t({ id: 'ext15-panel-note', name: '面板提示', x: 24, y: 606, width: 752, height: 30, text: '点「看正确顺序」或按 H 可查看正确顺序提示', style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext15-panel', name: '闯关进度面板', x: 1000, y: 258, width: 800, height: 660 },
  );

  const resetGame = (): Action[] => [
    act.setVar('ext15_step', '0'),
    act.setVar('ext15_err', '0'),
    act.setVar('ext15_seq', seqInit),
  ];
  interact(resetBtn, 'click', [...resetGame(), act.resetPage()]);
  interact(hintBtn, 'click', [act.toggle('ext15-tip', 'fade')]);

  const { prev, next } = extNavButtons('ext15', '前往生活与工程', 270);
  const hint = navHint('ext15-navhint', 620, 860, '按顺序点卡片上的「选择 A / B / C / D」；点错会晃动并记失误，按 H 看提示');
  const tip = tipCard('ext15-tip', '正确顺序提示卡（初始隐藏）', 1000, 190, 800, 52, '正确顺序：B 放器材调中心 → D 点燃蜡烛 → A 移动光屏 → C 读数记录', C.amber, 'lightbulb');
  const confetti = effect({
    id: 'ext15-confetti', name: '连点通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 44, speed: 1, size: 0.95, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, ...cardGroups, tipsCard, panel, prev, next, hint, tip, confetti);

  interact(p, 'pageEnter', resetGame());
  interact(p, 'keyDown', [...resetGame(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext15-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext15-tip', 'fade'), act.hide('ext15-wrong', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  cardGroups.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 380 });
  });
  animate(tipsCard, 'fadeIn', { duration: 400 });
  animate(panel, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '第 4 关「步骤连点」：四张卡片被打乱顺序放在实验台上，每张卡片下方有一个「选择」按钮。正确的实验顺序是：B 放器材、调中心（把蜡烛、凸透镜、光屏依次放上光具座，让三者中心大致同高）→ D 点燃蜡烛 → A 沿光具座移动光屏直到像最清晰 → C 读出物距 u 与像距 v 并记录数据。点对一步，卡片会缩回并消失，右侧「已完成 x / 4 步」与「已点亮步骤」同步更新，同时播放提示音；点错一步，按钮会左右晃动，出现「顺序不对」提示，并累计一次失误（不扣分，只提醒）。四步全部连对后，右侧弹出通关横幅与彩带，并出现「第 4 关通关 · 前往生活与工程」按钮。想不起来时可以点「看正确顺序」或按 H 查看提示；点「重新开始」或按 R 重置。最后请学生用自己的话复述一遍为什么「共轴调节」必须最先做。',
    goal: '通过顺序连点游戏巩固凸透镜成像实验的规范流程，明确共轴调节、找清晰像与读数记录之间的先后关系。',
    points: [
      '正确顺序：B 放器材、调中心 → D 点燃蜡烛 → A 移动光屏找最清晰像 → C 读出 u、v 并记录。',
      '共轴调节必须最先做：烛焰、凸透镜、光屏中心大致同高，像才能落在光屏中央。',
      '像最清晰才读数：同一物距测 2~3 次取平均，可减小偶然误差。',
      '点错只记一次失误、不扣分；点对后卡片消失并点亮对应步骤。',
    ],
    question: '如果把「点燃蜡烛」放在「放器材、调中心」之前，可能会带来什么麻烦？',
    answer: '器材还没摆好、中心也没调齐，蜡烛会一直燃烧，既浪费蜡烛又容易烫伤；而且中心未同高时像可能不在光屏上，还得重新调整。',
    operation: '点击四张卡片上的「选择 A / B / C / D」按钮：按 ext15_step 判断是否为下一步，正确时写入 ext15_step 与 ext15_seq、隐藏卡片并播放提示音，第 4 步时显示通关横幅、彩带与「第 4 关通关」按钮；错误时 ext15_err 累加 1、显示「顺序不对」提示并播放按钮摇晃；点击「看正确顺序」切换顶部提示卡；点击「重新开始」或按 R 重置变量并重建页面；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '四关全部通关！接下来走进第六章「生活与工程」，看看透镜在生活与科技里的大显身手。',
    board: '共轴调节 → 点燃蜡烛 → 移动光屏找清晰像 → 读 u、v 并记录',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 16 章节 · 生活与工程（第六章）
function buildOpsChapterPage(): Page {
  const p = page('opt-ops', '章节 · 生活与工程', { type: 'gradient', color: '#0A1220', color2: '#121F36', angle: 145 });

  const glowCyan = shape('ellipse', { id: 'ext16-glow-cyan', name: '青蓝环境光晕', x: 1180, y: 80, width: 620, height: 620, fill: { type: 'solid', color: C.cyan, opacity: 0.07 }, filters: { blur: 12 } });
  const glowWarm = shape('ellipse', { id: 'ext16-glow-warm', name: '暖黄环境光晕', x: 60, y: 560, width: 500, height: 500, fill: { type: 'solid', color: C.amber, opacity: 0.06 }, filters: { blur: 12 } });
  const bigIndex = t({ id: 'ext16-big-index', name: '章节大序号', x: 1480, y: 150, width: 320, height: 220, text: '06', style: { fontFamily: SERIF_FONT, fontSize: 200, fontWeight: 800, color: '#1B2F4E', align: 'right', valign: 'middle', lineHeight: 1, wrap: false } });

  const kick = kicker('ext16-kicker', '第六章 · 生活与工程 · ENGINEERING', C.cyan);
  const num = pageNum('ext16-num', '16 / 30');
  const title = t({ id: 'ext16-title', name: '章节标题', x: 120, y: 122, width: 1200, height: 112, text: '生活与工程', style: { fontFamily: SERIF_FONT, fontSize: 88, fontWeight: 800, color: C.text, letterSpacing: 4, valign: 'middle', lineHeight: 1.2, wrap: false } });
  const subtitle = t({ id: 'ext16-subtitle', name: '章节副标题', x: 124, y: 246, width: 1200, height: 44, text: '从生活器件到光学科技，六个任务走进真实世界', style: { fontSize: 28, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } });
  const rule = shape('rect', { id: 'ext16-rule', name: '标题强调线', x: 124, y: 302, width: 96, height: 6, radius: 3, fill: { type: 'solid', color: C.cyan } });
  const mission = t({
    id: 'ext16-mission', name: '章节目标提示', x: 124, y: 326, width: 1400, height: 36,
    text: '本章任务：排查实验失误 → 认识光学仪器 → 回望光学史 → 归类成像规律 → 解决情境任务 → 读懂数据曲线',
    style: { fontSize: 22, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const tasks = [
    { key: 'ext16-t1', icon: 'search', accent: C.amber, tag: '任务 01', title: '实验室找错', desc: '在实验现场找出 3 处操作错误，练就火眼金睛', pageId: 'opt-finderr', btnId: 'ext16-go-finderr' },
    { key: 'ext16-t2', icon: 'layers', accent: C.cyan, tag: '任务 02', title: '光学仪器长廊', desc: '显微镜、望远镜、手机镜头与投影仪的成像秘密', pageId: 'opt-instruments', btnId: 'ext16-go-instruments' },
    { key: 'ext16-t3', icon: 'clock', accent: C.flameSoft, tag: '任务 03', title: '光学的时空之旅', desc: '沿着时间轴，看透镜如何改变世界', pageId: 'opt-history', btnId: 'ext16-go-history' },
    { key: 'ext16-t4', icon: 'grid', accent: C.cyanLight, tag: '任务 04', title: '成像规律大归类', desc: '分类 + 配对，把成像情况和规律一一对上号', pageId: 'opt-sortgame', btnId: 'ext16-go-sortgame' },
    { key: 'ext16-t5', icon: 'target', accent: C.green, tag: '任务 05', title: '情境任务', desc: '三个生活场景，选对镜头与成像条件', pageId: 'opt-scenes', btnId: 'ext16-go-scenes' },
    { key: 'ext16-t6', icon: 'chartLine', accent: C.amberLight, tag: '任务 06', title: '像距变化曲线', desc: '读折线图，发现像距随物距的变化规律', pageId: 'opt-curve', btnId: 'ext16-go-curve' },
  ];
  const taskCards = tasks.map((task, index) => {
    const button = btn({
      id: task.btnId, name: `${task.title}进入按钮`, x: 24, y: 172, width: 160, height: 42,
      label: '进入任务', icon: 'play', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', task.accent), fontSize: 18, radius: 21 },
    });
    interact(button, 'click', [act.goto(task.pageId)]);
    const col = index % 3;
    const row = Math.floor(index / 3);
    return group(
      [
        shape('roundRect', { id: `${task.key}-bg`, name: '任务卡片底板', x: 0, y: 0, width: 520, height: 230, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        icon({ id: `${task.key}-icon`, name: '任务图标', x: 24, y: 20, width: 52, height: 52, icon: task.icon, color: task.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${task.key}-tag`, name: '任务序号', x: 360, y: 30, width: 136, height: 30, text: task.tag, style: { fontSize: 20, fontWeight: 700, color: C.textFaint, align: 'right', valign: 'middle', wrap: false } }),
        t({ id: `${task.key}-title`, name: '任务标题', x: 24, y: 82, width: 472, height: 38, text: task.title, style: { fontSize: 27, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${task.key}-desc`, name: '任务说明', x: 24, y: 122, width: 472, height: 44, text: task.desc, style: { fontSize: 18, fontWeight: 400, color: C.textSoft, lineHeight: 1.45, wrap: true } }),
        button,
      ],
      { id: task.key, name: `任务卡片 ${index + 1} · ${task.title}`, x: 120 + col * 560, y: 372 + row * 250, width: 520, height: 230 },
    );
  });

  const { prev, next } = extNavButtons('ext16', '从任务 1 开始', 260);
  const hint = navHint('ext16-navhint', 620, 900, '点击任意任务卡片的「进入任务」直接前往，或点「从任务 1 开始」依次完成；按 H 查看提示');
  const tip = extTip('ext16-tip', '六个任务可自由挑选：找错 → 仪器 → 历史 → 归类 → 情境 → 曲线', C.cyan, 'lightbulb');

  add(p, glowCyan, glowWarm, bigIndex, kick, num, title, subtitle, rule, mission, ...taskCards, prev, next, hint, tip);

  interact(p, 'keyDown', [act.toggle('ext16-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext16-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(bigIndex, 'fadeIn', { duration: 360 });
  animate(title, 'riseIn', { duration: 460 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(rule, 'wipeIn', { duration: 420 });
  animate(mission, 'fadeIn', { duration: 340 });
  taskCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 360 });
  });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(bigIndex, 'float', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎进入第六章「生活与工程」！这一章把凸透镜成像规律带到实验室、生活与科技现场，一共六个任务：任务 1「实验室找错」——在实验现场点击光点，找出 3 处操作错误；任务 2「光学仪器长廊」——切换标签认识显微镜、望远镜、手机镜头和投影仪，点击右侧光点看望远镜光路；任务 3「光学的时空之旅」——点击时间轴节点，从墨翟的小孔成像一路看到手机多摄与光纤通信；任务 4「成像规律大归类」——用拖拽排序和连线配对把物距区间、像的性质对号入座；任务 5「情境任务」——为拍远景、投影电影、看邮票三个场景选出正确的成像条件；任务 6「像距变化曲线」——读懂像距 v 随物距 u 变化的折线图，并用翻卡记住三个关键发现。每张任务卡片下方都有「进入任务」按钮，点一下直达；也可以点下方「从任务 1 开始」按顺序完成。按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示。',
    goal: '明确第六章六个任务的脉络：找错 → 仪器 → 历史 → 归类 → 情境 → 曲线，激发用规律解释生活现象的兴趣。',
    points: [
      '任务 1 实验室找错：点击光点排查，找出 3 处操作错误（中心不同高、像未清晰就读数、视线斜读刻度）。',
      '任务 2 光学仪器长廊：显微镜、望远镜、手机镜头、投影仪四类仪器的物距与成像性质。',
      '任务 3 光学的时空之旅：从《墨经》小孔成像、望远镜、显微镜、照相机到手机多摄与光纤。',
      '任务 4、5、6：成像规律归类（排序 + 配对）、生活情境选择、像距随物距变化曲线。',
    ],
    question: '生活中哪些物品用到了凸透镜？它们分别对应哪个物距区间？',
    answer: '照相机与手机镜头（u > 2f，倒立缩小实像）、投影仪（f < u < 2f，倒立放大实像）、放大镜（u < f，正立放大虚像）、显微镜与望远镜（两次成像）、眼睛与眼镜（矫正视力）。',
    operation: '点击六张任务卡片上的「进入任务」按钮可分别跳转到实验室找错、光学仪器长廊、光学的时空之旅、成像规律大归类、情境任务、像距变化曲线；点击下方「从任务 1 开始」进入实验室找错；「上一页」返回步骤连点；按 H 显示 / 隐藏提示卡，按 F 切换全屏，点击空白处收起提示并停止音频。',
    transition: '让我们先戴上“侦探眼镜”，去实验现场找找看有哪些操作错误。',
    board: '第六章任务链：找错 → 仪器 → 历史 → 归类 → 情境 → 曲线',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 17 实验室找错 · 误差排查
function buildFindErrorPage(): Page {
  const p = page('opt-finderr', '实验室找错 · 误差排查', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });
  const FIND_ERR_MSG_INIT = '点击左侧光点逐项排查，找出 3 处操作错误。';

  const kick = kicker('ext17-kicker', '生活与工程 · 任务 1 · FIND THE MISTAKE', C.amber);
  const num = pageNum('ext17-num', '17 / 30');
  const title = pageTitle('ext17-title', '实验室找错：找出 3 处操作问题', 1400);
  const lead = t({
    id: 'ext17-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '点击图中 6 个光点逐项排查：3 处操作有误、3 处操作正确，全部找出即可过关',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const sceneChildren: SceneNode[] = [
    panelBg('ext17-scene-bg', '实验现场底板', 0, 0, 1120, 660, 28),
    t({ id: 'ext17-scene-title', name: '现场标题', x: 28, y: 16, width: 700, height: 30, text: '实验现场：小明正在做凸透镜成像实验', style: { fontSize: 22, fontWeight: 600, color: C.textMuted, valign: 'middle', wrap: false } }),
    shape('roundRect', { id: 'ext17-bench', name: '光具座导轨', x: 60, y: 520, width: 1000, height: 22, radius: 11, fill: { type: 'linear', color: '#2B3F5C', color2: '#1B2C45', angle: 0, opacity: 1 }, stroke: { color: '#3B5B86', width: 1, opacity: 0.8 } }),
    shape('roundRect', { id: 'ext17-leg-l', name: '左支脚', x: 140, y: 542, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
    shape('roundRect', { id: 'ext17-leg-r', name: '右支脚', x: 950, y: 542, width: 34, height: 24, radius: 6, fill: { type: 'solid', color: '#1E304A' } }),
  ];
  for (let i = 0; i < 11; i += 1) {
    sceneChildren.push(shape('rect', { id: `ext17-tick-${i}`, name: '刻度线', x: 110 + i * 88, y: 524, width: 2, height: 12, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.5 } }));
  }
  const lensGlow = shape('ellipse', { id: 'ext17-lens-glow', name: '透镜光晕', x: 508, y: 196, width: 84, height: 268, fill: { type: 'solid', color: C.cyan, opacity: 0.18 }, filters: { blur: 14 }, blendMode: 'screen' });
  sceneChildren.push(
    rayLine('ext17-axis', '主光轴', 60, 330, 1060, 330, '#7C99BE', 2, 0.6),
    lensGlow,
    shape('roundRect', { id: 'ext17-lens-post', name: '透镜支架', x: 543, y: 444, width: 14, height: 66, radius: 4, fill: { type: 'solid', color: '#3E5878' } }),
    shape('roundRect', { id: 'ext17-lens-base', name: '透镜底座', x: 524, y: 512, width: 52, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    shape('ellipse', { id: 'ext17-lens', name: '凸透镜', x: 528, y: 220, width: 44, height: 220, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 3, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.6 } }),
    shape('ellipse', { id: 'ext17-lens-glint', name: '透镜高光', x: 538, y: 240, width: 10, height: 130, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.35 } }),
    shape('ellipse', { id: 'ext17-dot-fl', name: '左侧 F 标记', x: 415, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    shape('ellipse', { id: 'ext17-dot-fr', name: '右侧 F 标记', x: 675, y: 325, width: 10, height: 10, fill: { type: 'solid', color: C.amber } }),
    t({ id: 'ext17-lbl-fl', name: '左侧 F 标签', x: 400, y: 286, width: 40, height: 26, text: 'F', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext17-lbl-fr', name: '右侧 F 标签', x: 658, y: 286, width: 44, height: 26, text: 'F′', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext17-lens-label', name: '透镜标签', x: 508, y: 188, width: 84, height: 28, text: '凸透镜', style: { fontSize: 20, fontWeight: 500, color: C.cyan, align: 'center', valign: 'middle', wrap: false } }),
    // 蜡烛（中心偏低，与透镜、光屏不同高）
    shape('roundRect', { id: 'ext17-candle-dish', name: '蜡烛底座', x: 150, y: 508, width: 60, height: 12, radius: 6, fill: { type: 'solid', color: '#8FA6C2', opacity: 0.65 } }),
    shape('roundRect', { id: 'ext17-candle', name: '蜡烛', x: 166, y: 368, width: 28, height: 140, radius: 8, fill: { type: 'linear', color: '#F7EBD2', color2: '#C9AE82', angle: 0, opacity: 1 } }),
    shape('ellipse', { id: 'ext17-flame', name: '烛焰', x: 160, y: 314, width: 38, height: 62, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 24, offsetX: 0, offsetY: 0, opacity: 0.7 } }),
    t({ id: 'ext17-candle-label', name: '蜡烛标签', x: 148, y: 556, width: 76, height: 28, text: '蜡烛', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    // 平行光源
    shape('roundRect', { id: 'ext17-lamp', name: '平行光源', x: 76, y: 392, width: 66, height: 52, radius: 12, fill: { type: 'linear', color: '#21385A', color2: '#172A46', angle: 145, opacity: 1 }, stroke: { color: '#4D73A3', width: 1.5, opacity: 1 } }),
    shape('ellipse', { id: 'ext17-lamp-out', name: '平行光源出光口', x: 124, y: 408, width: 14, height: 20, fill: { type: 'solid', color: C.amber, opacity: 0.85 } }),
    rayArrow('ext17-beam-1', '平行光束 1', 144, 402, 226, 402, C.amber, 2.5),
    rayArrow('ext17-beam-2', '平行光束 2', 144, 434, 226, 434, C.amber, 2.5),
    // 光屏
    shape('roundRect', { id: 'ext17-screen', name: '光屏', x: 900, y: 220, width: 16, height: 260, radius: 6, fill: { type: 'linear', color: '#EAF2FF', color2: '#B6C8DF', angle: 0, opacity: 0.92 }, stroke: { color: '#F5FAFF', width: 1.5, opacity: 0.8 } }),
    shape('roundRect', { id: 'ext17-screen-base', name: '光屏底座', x: 888, y: 508, width: 40, height: 10, radius: 5, fill: { type: 'solid', color: '#3E5878' } }),
    t({ id: 'ext17-screen-label', name: '光屏标签', x: 874, y: 556, width: 68, height: 28, text: '光屏', style: { fontSize: 20, fontWeight: 500, color: C.textMuted, align: 'center', valign: 'middle', wrap: false } }),
    // 斜放的刻度尺与视线提示
    shape('rect', { id: 'ext17-ruler', name: '斜放的刻度尺（视线示意）', x: 600, y: 494, width: 170, height: 14, radius: 7, rotation: -14, fill: { type: 'solid', color: '#8FB0D6', opacity: 0.5 } }),
    icon({ id: 'ext17-eye', name: '视线图标', x: 596, y: 414, width: 40, height: 40, icon: 'eye', color: '#FFB347', strokeWidth: 2 }),
    // 记录表
    shape('roundRect', { id: 'ext17-record', name: '记录表', x: 938, y: 430, width: 140, height: 88, radius: 10, fill: { type: 'solid', color: '#172B47' }, stroke: { color: '#3B5B86', width: 1.5 } }),
    t({ id: 'ext17-record-title', name: '记录表标题', x: 952, y: 438, width: 112, height: 28, text: '记录表', style: { fontSize: 20, fontWeight: 700, color: C.textSoft, valign: 'middle', wrap: false } }),
    t({ id: 'ext17-record-body', name: '记录表内容', x: 952, y: 470, width: 112, height: 40, text: 'u / v / 像的性质', style: { fontSize: 17, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: true } }),
  );

  const spotsData: {
    id: string; flag: string; mark: string; isError: boolean; x: number; y: number; label: string;
    position: 'top' | 'bottom' | 'left' | 'right'; color: string; tip: string; msg: string;
  }[] = [
    {
      id: 'ext17-hs-a', flag: 'ext17_f1', mark: 'ext17-mark-a', isError: true, x: 156, y: 296, label: 'A 烛焰高度', position: 'top', color: C.flame,
      tip: 'A 烛焰高度：烛焰、凸透镜、光屏的中心没有大致在同一高度——这是操作错误①。中心不同高，像会偏离光屏中央，甚至承接不到。',
      msg: 'A 烛焰：三者的中心没有大致同高——找到错误①！',
    },
    {
      id: 'ext17-hs-b', flag: 'ext17_f2', mark: 'ext17-mark-b', isError: true, x: 866, y: 250, label: 'B 光屏位置', position: 'right', color: C.amber,
      tip: 'B 光屏位置：光屏上的像还模糊不清，小明就开始读像距——这是操作错误②。要移动光屏直到像边缘最清晰，再读像距 v。',
      msg: 'B 光屏：像还没清晰就读数——找到错误②！',
    },
    {
      id: 'ext17-hs-c', flag: 'ext17_f3', mark: 'ext17-mark-c', isError: true, x: 640, y: 466, label: 'C 视线角度', position: 'right', color: '#FFB347',
      tip: 'C 视线角度：读数时眼睛斜着看刻度尺——这是操作错误③。视线应与刻度尺垂直，否则读数会偏大或偏小。',
      msg: 'C 视线：斜着看刻度尺读数——找到错误③！',
    },
    {
      id: 'ext17-hs-d', flag: 'ext17_f4', mark: 'ext17-mark-d', isError: false, x: 86, y: 384, label: 'D 平行光源', position: 'top', color: '#9DB9D9',
      tip: 'D 平行光源：用平行光经凸透镜会聚于焦点来测焦距——这一步做法正确。光斑最小最亮时，光斑到透镜中心的距离就是焦距 f。',
      msg: 'D 平行光源测焦距：做法正确 ✓',
    },
    {
      id: 'ext17-hs-e', flag: 'ext17_f5', mark: 'ext17-mark-e', isError: false, x: 528, y: 190, label: 'E 透镜拿放', position: 'top', color: C.cyan,
      tip: 'E 透镜拿放：手指捏住支架而不是镜面，轻拿轻放——这一步做法正确，可以保护镜面不被划伤和污损。',
      msg: 'E 透镜拿放：做法正确 ✓',
    },
    {
      id: 'ext17-hs-f', flag: 'ext17_f6', mark: 'ext17-mark-f', isError: false, x: 966, y: 438, label: 'F 记录表', position: 'bottom', color: C.green,
      tip: 'F 记录表：同一物距测了 2~3 次并取平均值——这一步做法正确，多次测量取平均可以减小偶然误差。',
      msg: 'F 记录表取平均：做法正确 ✓',
    },
  ];
  spotsData.forEach((item) => {
    const node = spot(item.id, `排查热点 · ${item.label}`, item.x, item.y, item.label, item.tip, item.position, item.color, 360);
    interact(node, 'click', [
      act.branch(when(item.flag, 'eq', '0'), [
        act.setVar(item.flag, '1'),
        act.setVar('ext17_msg', item.msg),
        act.show(item.mark, 'pop'),
        act.audio(item.isError ? 'opt-asset-alert' : 'opt-asset-chime', false),
        ...(item.isError
          ? [
              act.addVar('ext17_found', '1'),
              act.branch(when('ext17_found', 'gte', '3'), [
                act.show('ext17-banner', 'pop'),
                act.show('ext17-go', 'pop'),
                act.show('ext17-confetti', 'none'),
                act.audio('opt-asset-success', false),
              ], []),
            ]
          : []),
      ], []),
    ]);
    sceneChildren.push(node);
  });
  // 排查结果标记（初始隐藏）
  const marks = [
    { id: 'ext17-mark-a', x: 214, y: 288, ok: false },
    { id: 'ext17-mark-b', x: 874, y: 306, ok: false },
    { id: 'ext17-mark-c', x: 706, y: 466, ok: false },
    { id: 'ext17-mark-d', x: 56, y: 388, ok: true },
    { id: 'ext17-mark-e', x: 582, y: 190, ok: true },
    { id: 'ext17-mark-f', x: 1012, y: 438, ok: true },
  ];
  marks.forEach((mark) => {
    sceneChildren.push(icon({
      id: mark.id, name: mark.ok ? '正确标记（初始隐藏）' : '错误标记（初始隐藏）',
      x: mark.x, y: mark.y, width: 44, height: 44,
      icon: mark.ok ? 'check' : 'close', color: mark.ok ? C.green : C.red, strokeWidth: 2.6,
      background: { type: 'solid', color: mark.ok ? '#143B2F' : '#3A1B1B' }, radius: 22, visible: false,
    }));
  });

  const scene = group(sceneChildren, { id: 'ext17-scene', name: '实验现场排查图', x: 120, y: 250, width: 1120, height: 660 });

  const goBtn = btn({
    id: 'ext17-go', name: '进入下一任务按钮', x: 24, y: 538, width: 472, height: 56,
    label: '进入下一任务 · 光学仪器长廊', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 21 },
  });
  goBtn.visible = false;
  interact(goBtn, 'click', [act.goto('opt-instruments')]);
  const resetBtn = btn({
    id: 'ext17-reset', name: '重新排查按钮', x: 24, y: 604, width: 220, height: 44,
    label: '重新排查', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...miniStyle('#1A2D4A', '#254169', '#3B5B86'), fontSize: 18 },
  });

  const panel = group(
    [
      panelBg('ext17-panel-bg', '排查进度底板', 0, 0, 520, 660, 28),
      icon({ id: 'ext17-panel-icon', name: '排查图标', x: 24, y: 22, width: 52, height: 52, icon: 'search', color: C.amber, strokeWidth: 2, background: { type: 'solid', color: '#223A5A' }, radius: 16 }),
      t({ id: 'ext17-panel-title', name: '排查进度标题', x: 90, y: 26, width: 320, height: 44, text: '排查进度', style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext17-found', name: '已找到问题动态文本', x: 24, y: 96, width: 472, height: 56, text: '已找到 {{ext17_found}} / 3 处', style: { fontSize: 36, fontWeight: 800, color: C.amber, valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'ext17-msg-bg', name: '排查信息底板', x: 24, y: 166, width: 472, height: 110, radius: 18, fill: { type: 'linear', color: '#172B47', color2: '#12233B', angle: 145, opacity: 1 }, stroke: { color: '#31557F', width: 1.5 } }),
      t({ id: 'ext17-msg', name: '排查反馈动态文本', x: 40, y: 174, width: 440, height: 94, text: '{{ext17_msg}}', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.5, wrap: true } }),
      t({ id: 'ext17-hint', name: '排查提示', x: 24, y: 292, width: 472, height: 76, text: '小提示：中心同高、像最清晰、视线垂直，是实验成功的三把尺子。', style: { fontSize: 19, fontWeight: 400, color: C.textMuted, lineHeight: 1.5, wrap: true } }),
      group(
        [
          shape('roundRect', { id: 'ext17-banner-bg', name: '排查成功底板', x: 0, y: 0, width: 472, height: 128, radius: 20, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
          icon({ id: 'ext17-banner-icon', name: '排查成功图标', x: 20, y: 38, width: 52, height: 52, icon: 'trophy', color: C.green, strokeWidth: 2 }),
          t({ id: 'ext17-banner-text', name: '排查成功文字', x: 86, y: 28, width: 370, height: 42, text: '3 处错误全部找出！', style: { fontSize: 26, fontWeight: 700, color: C.green, valign: 'middle', wrap: false } }),
          t({ id: 'ext17-banner-sub', name: '排查成功副文字', x: 86, y: 68, width: 370, height: 34, text: '共轴、清晰、垂直，三把尺子记牢了', style: { fontSize: 18, fontWeight: 500, color: C.cyanLight, valign: 'middle', wrap: false } }),
        ],
        { id: 'ext17-banner', name: '排查成功横幅（初始隐藏）', x: 24, y: 392, width: 472, height: 128, visible: false },
      ),
      goBtn,
      resetBtn,
    ],
    { id: 'ext17-panel', name: '排查进度面板', x: 1280, y: 250, width: 520, height: 660 },
  );

  const resetFindErr = (): Action[] => [
    act.setVar('ext17_found', '0'),
    act.setVar('ext17_msg', FIND_ERR_MSG_INIT),
    act.setVar('ext17_f1', '0'),
    act.setVar('ext17_f2', '0'),
    act.setVar('ext17_f3', '0'),
    act.setVar('ext17_f4', '0'),
    act.setVar('ext17_f5', '0'),
    act.setVar('ext17_f6', '0'),
  ];
  interact(resetBtn, 'click', [...resetFindErr(), act.resetPage()]);

  const { prev, next } = extNavButtons('ext17', '前往仪器长廊', 270);
  const hint = navHint('ext17-navhint', 620, 860, '点击左侧光点逐项排查：找齐 3 处错误即过关；按 H 看提示，按 R 重新排查');
  const tip = extTip('ext17-tip', '三处错误藏在烛焰高度、光屏位置和视线角度里，别被“正确操作”的光点骗了', C.amber, 'search');
  const confetti = effect({
    id: 'ext17-confetti', name: '找错成功彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 44, speed: 1, size: 0.95, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, scene, panel, prev, next, hint, tip, confetti);

  interact(p, 'pageEnter', resetFindErr());
  interact(p, 'keyDown', [...resetFindErr(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext17-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext17-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(scene, 'zoomIn', { duration: 460 });
  animate(panel, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(lensGlow, 'glow-breathe', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '任务 1「实验室找错」：图上有 6 个光点，其中 3 处是操作错误、3 处是正确操作。请学生逐项点击排查：A 烛焰高度——烛焰、凸透镜、光屏中心没有大致同高，是错误①；B 光屏位置——像还模糊不清就开始读像距，是错误②；C 视线角度——眼睛斜着看刻度尺，是错误③；D 平行光源——用平行光会聚测焦距，做法正确；E 透镜拿放——手指捏支架、不碰镜面，做法正确；F 记录表——同一物距测 2~3 次取平均，做法正确。每点一个光点：会弹出说明气泡、出现对勾或叉号标记，右侧「已找到 x / 3 处」实时更新；点中错误时播放提醒音，找齐 3 处后弹出成功横幅、播放彩带，并出现「进入下一任务 · 光学仪器长廊」按钮。点「重新排查」或按 R 可以全部重置。教学中可以追问：如果把错误改正，正确的做法应该是什么？',
    goal: '学会从实验操作细节中发现错误，理解共轴调节、像最清晰读数、视线垂直与多次测量取平均的重要性。',
    points: [
      '错误①：烛焰、凸透镜、光屏中心没有大致同高——应先共轴调节，让三者中心在同一高度。',
      '错误②：像还模糊时就读像距——应移动光屏直到像边缘最清晰再读数。',
      '错误③：视线斜着看刻度尺——读数时视线应与刻度尺垂直。',
      '正确做法：用平行光测焦距（D）、捏支架轻拿放透镜（E）、同一物距测 2~3 次取平均（F）。',
    ],
    question: '如果把这三处错误都改正，实验现象会有什么变化？',
    answer: '像会落在光屏中央；移动光屏到像最清晰时读出的像距更准确；视线垂直读数减小偏差；多次测量取平均进一步减小偶然误差。',
    operation: '点击 6 个光点：每个热点首次点击时写入对应标记变量（ext17_f1 ~ ext17_f6），显示对勾或叉号标记，并更新「排查反馈」文本；点到错误热点时 ext17_found 累加 1，达到 3 时显示成功横幅、彩带与下一任务按钮；点「重新排查」或按 R 重置变量并重建页面；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '排查完实验现场，我们再去看看光学仪器长廊里有哪些「神器」。',
    board: '三把尺子：中心同高 · 像最清晰 · 视线垂直；再加一条：多次测量取平均',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 18 光学仪器长廊
function buildInstrumentsPage(): Page {
  const p = page('opt-instruments', '光学仪器长廊', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext18-kicker', '生活与工程 · 任务 2 · INSTRUMENTS', C.cyan);
  const num = pageNum('ext18-num', '18 / 30');
  const title = pageTitle('ext18-title', '光学仪器长廊：两种透镜，两个世界', 1500);
  const lead = t({
    id: 'ext18-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '切换标签看四种仪器的成像原理，点击右侧光点认识望远镜的物镜、目镜与中间像',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const tabsNode = tabs({
    id: 'ext18-tabs', name: '四种光学仪器标签页', x: 120, y: 250, width: 1060, height: 470, layout: 'top', activeIndex: 0,
    items: [
      {
        id: 'ext18-tab-micro', label: '显微镜', icon: 'search',
        title: '显微镜：两次放大，看清微观世界',
        body: '物镜（凸透镜）：标本放在 f 与 2f 之间 → 成倒立、放大的实像\n目镜（凸透镜）：把这个实像当作物，放在 f 以内 → 成正立、放大的虚像\n总放大倍数 = 物镜倍数 × 目镜倍数\n一句话：物镜先放大一次，目镜再放大一次。',
      },
      {
        id: 'ext18-tab-scope', label: '望远镜', icon: 'globe',
        title: '望远镜：把远处的光「拉近」',
        body: '物镜（焦距长）：远处物体 u > 2f → 成倒立、缩小的实像\n目镜（焦距短）：把中间像放在 f 以内 → 相当于放大镜，成正立、放大的虚像\n所以最终看到的是放大的像；天文望远镜常加倒像棱镜把画面转正\n一句话：先缩小存下来，再放大看清楚。',
      },
      {
        id: 'ext18-tab-phone', label: '手机镜头', icon: 'smartphone',
        title: '手机镜头：藏在口袋里的照相机',
        body: '镜头由几片凸透镜组成镜组，被拍景物 u > 2f → 成倒立、缩小的实像\n传感器（感光元件）相当于光屏，负责承接实像\n手机系统显示照片时会把画面转正\n「变焦」靠改变镜头组的焦距与位置实现。',
      },
      {
        id: 'ext18-tab-projector', label: '投影仪', icon: 'monitor',
        title: '投影仪：把小画面投成大屏幕',
        body: '投影片放在 f 与 2f 之间 → 成倒立、放大的实像\n屏幕要放在 v > 2f 的位置，所以投影仪离屏幕较远\n要让画面更大：适当增大投影仪到屏幕的距离\n投影片要倒插，屏幕上看到的画面才是正的。',
      },
    ],
    style: {
      accent: C.amber, cardBg: C.panel, cardBorder: C.panelLine, tabBg: '#152842',
      activeTabColor: C.amber, tabColor: '#9DB3CE', titleColor: C.text, bodyColor: '#C9D9EC',
      tabRadius: 12, cardRadius: 22, fontSize: 19, titleSize: 27, tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 右上：望远镜光路与关键部件热点
  const cardChildren: SceneNode[] = [
    panelBg('ext18-card-bg', '望远镜光路底板', 0, 0, 590, 470, 24),
    t({ id: 'ext18-card-title', name: '望远镜卡片标题', x: 24, y: 16, width: 420, height: 34, text: '望远镜光路 · 关键部件', style: { fontSize: 24, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
    t({ id: 'ext18-card-sub', name: '望远镜卡片提示', x: 24, y: 52, width: 420, height: 26, text: '点击光点，查看物镜、目镜与中间像', style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    rayLine('ext18-axis', '主光轴', 26, 250, 566, 250, '#7C99BE', 2, 0.6),
    shape('ellipse', { id: 'ext18-obj-glow', name: '物镜光晕', x: 140, y: 116, width: 56, height: 268, fill: { type: 'solid', color: C.cyan, opacity: 0.16 }, filters: { blur: 12 }, blendMode: 'screen' }),
    shape('ellipse', { id: 'ext18-obj', name: '物镜', x: 150, y: 130, width: 36, height: 240, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 2.5, opacity: 1 }, shadow: { enabled: true, color: '#5FD3C4', blur: 18, offsetX: 0, offsetY: 0, opacity: 0.55 } }),
    shape('ellipse', { id: 'ext18-eye-lens', name: '目镜', x: 410, y: 180, width: 28, height: 140, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 0.9 }, stroke: { color: '#FFF3D6', width: 2, opacity: 1 }, shadow: { enabled: true, color: '#FF9F5A', blur: 18, offsetX: 0, offsetY: 0, opacity: 0.5 } }),
    rayLine('ext18-ray-1a', '光线 1a · 射向物镜', 26, 200, 168, 200, C.amber, 2.5, 0.95),
    rayArrow('ext18-ray-1b', '光线 1b · 物镜后过中间像', 168, 200, 360, 286, C.amber, 2.5, 0.95),
    rayLine('ext18-ray-2a', '光线 2a · 射向物镜', 26, 300, 168, 300, '#7FE3D6', 2.5, 0.95),
    rayArrow('ext18-ray-2b', '光线 2b · 物镜后过中间像', 168, 300, 360, 214, '#7FE3D6', 2.5, 0.95),
    rayLine('ext18-ray-3a', '光线 3a · 中间像到目镜', 360, 214, 424, 230, C.amber, 2, 0.8),
    rayArrow('ext18-ray-3b', '光线 3b · 目镜后发散', 424, 230, 566, 168, C.amber, 2, 0.8),
    rayLine('ext18-ray-4a', '光线 4a · 中间像到目镜', 360, 286, 424, 270, '#7FE3D6', 2, 0.8),
    rayArrow('ext18-ray-4b', '光线 4b · 目镜后发散', 424, 270, 566, 340, '#7FE3D6', 2, 0.8),
    rayArrow('ext18-mid-img', '中间像（倒立缩小实像）', 360, 250, 360, 288, C.cyan, 4),
    t({ id: 'ext18-lbl-obj', name: '物镜标签', x: 140, y: 100, width: 60, height: 26, text: '物镜', style: { fontSize: 20, fontWeight: 600, color: C.cyan, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext18-lbl-eye', name: '目镜标签', x: 394, y: 150, width: 60, height: 26, text: '目镜', style: { fontSize: 20, fontWeight: 600, color: C.amber, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext18-lbl-mid', name: '中间像标签', x: 326, y: 296, width: 70, height: 26, text: '中间像', style: { fontSize: 18, fontWeight: 600, color: C.cyanLight, align: 'center', valign: 'middle', wrap: false } }),
    t({ id: 'ext18-card-note', name: '望远镜结论', x: 24, y: 420, width: 542, height: 30, text: '物镜 u > 2f → 缩小实像；目镜相当于放大镜 → 放大虚像', style: { fontSize: 18, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false } }),
  ];
  const hsObj = spot('ext18-hs-obj', '热点 · 物镜', 140, 122, '物镜', '物镜：焦距较长的凸透镜。远处物体 u > 2f，成倒立、缩小的实像，像落在目镜焦点以内附近。', 'left', C.cyan, 380);
  const hsEye = spot('ext18-hs-eye', '热点 · 目镜', 396, 170, '目镜', '目镜：焦距较短的凸透镜。它把中间像放在 f 以内，相当于放大镜，成正立、放大的虚像——所以望远镜最终看到的是放大的像。', 'right', C.amber, 380);
  const hsMid = spot('ext18-hs-img', '热点 · 中间像', 332, 274, '中间像', '中间像：物镜成的倒立、缩小的实像，是目镜的「物」。把它放在目镜焦点以内，才能被目镜再次放大。', 'bottom', C.flameSoft, 380);
  cardChildren.push(hsObj, hsEye, hsMid);
  const scopeCard = group(cardChildren, { id: 'ext18-card', name: '望远镜光路卡片', x: 1210, y: 250, width: 590, height: 470 });

  // 底部四张速记卡
  const chips = [
    { key: 'ext18-chip1', icon: 'search', accent: C.amber, title: '显微镜', sub: '物镜 f<u<2f 放大实像，目镜再放大 → 虚像' },
    { key: 'ext18-chip2', icon: 'globe', accent: C.cyan, title: '望远镜', sub: '物镜 u>2f 缩小实像，目镜放大 → 虚像' },
    { key: 'ext18-chip3', icon: 'smartphone', accent: C.flameSoft, title: '手机镜头', sub: 'u>2f，传感器上成倒立、缩小的实像' },
    { key: 'ext18-chip4', icon: 'monitor', accent: C.cyanLight, title: '投影仪', sub: 'f<u<2f，v>2f，屏幕成倒立放大实像' },
  ];
  const strip = group(
    [
      panelBg('ext18-strip-bg', '仪器速记条底板', 0, 0, 1680, 170, 24),
      t({ id: 'ext18-strip-title', name: '速记条标题', x: 28, y: 14, width: 400, height: 34, text: '四种仪器 · 一眼看懂', style: { fontSize: 24, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      ...chips.map((chip, index) => group(
        [
          shape('roundRect', { id: `${chip.key}-bg`, name: '速记卡底板', x: 0, y: 0, width: 390, height: 86, radius: 16, fill: { type: 'solid', color: '#152A47' }, stroke: { color: C.lineSoft, width: 1.5 } }),
          icon({ id: `${chip.key}-icon`, name: '速记卡图标', x: 14, y: 18, width: 50, height: 50, icon: chip.icon, color: chip.accent, strokeWidth: 2 }),
          t({ id: `${chip.key}-title`, name: '速记卡标题', x: 76, y: 10, width: 300, height: 32, text: chip.title, style: { fontSize: 23, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
          t({ id: `${chip.key}-sub`, name: '速记卡说明', x: 76, y: 42, width: 306, height: 36, text: chip.sub, style: { fontSize: 16, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.35, wrap: true } }),
        ],
        { id: chip.key, name: `仪器速记卡 ${index + 1} · ${chip.title}`, x: 24 + index * 412, y: 62, width: 390, height: 86 },
      )),
    ],
    { id: 'ext18-strip', name: '四种仪器速记条', x: 120, y: 740, width: 1680, height: 170 },
  );

  const { prev, next } = extNavButtons('ext18', '前往光学时空', 270);
  const audioBtn = btn({
    id: 'ext18-audio', name: '提示音按钮', x: 1640, y: 930, width: 160, height: 64,
    label: '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(audioBtn, 'click', [act.audio('opt-asset-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('opt-asset-success', false)]);
  const hint = navHint('ext18-navhint', 620, 780, '切换标签看四种仪器，点击右侧光点看望远镜光路；按 H 看提示');
  const tip = extTip('ext18-tip', '记住两句：显微镜「两次放大」，望远镜「先缩小再放大」', C.cyan, 'layers');

  add(p, kick, num, title, lead, tabsNode, scopeCard, strip, prev, next, hint, audioBtn, tip);

  interact(p, 'keyDown', [act.toggle('ext18-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext18-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(tabsNode, 'slideInLeft', { duration: 460 });
  animate(scopeCard, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(strip, 'riseIn', { duration: 420 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(audioBtn, 'fadeIn', { startMode: 'delay', delay: 900, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '任务 2「光学仪器长廊」：左侧标签页可以切换四种光学仪器。显微镜：物镜把放在 f 与 2f 之间的标本成倒立、放大的实像，目镜再把这个实像放到 f 以内，成正立、放大的虚像，总放大倍数 = 物镜倍数 × 目镜倍数。望远镜：物镜焦距长，远处物体 u > 2f，成倒立、缩小的实像；这个中间像落在目镜焦点以内，目镜相当于放大镜，成正立、放大的虚像，所以最终看到的是放大的像。手机镜头：几片凸透镜组成的镜组，被拍景物 u > 2f，在传感器上成倒立、缩小的实像；手机显示时会把画面转正。投影仪：投影片放在 f 与 2f 之间，在 v > 2f 的屏幕上成倒立、放大的实像。右侧「望远镜光路」卡片上有 3 个光点：物镜、目镜、中间像，点开可以看详细解释。底部四张速记卡帮学生一眼记住四种仪器的物距与成像。右下角「提示音」按钮可以播放课堂提示音。',
    goal: '了解显微镜、望远镜、手机镜头与投影仪的成像原理，理解「两次成像」与「一次成像」的区别。',
    points: [
      '显微镜：物镜 f < u < 2f 成倒立、放大实像；目镜再放大成正立、放大虚像；总倍数 = 物镜 × 目镜。',
      '望远镜：物镜 u > 2f 成倒立、缩小实像（中间像）；目镜把中间像当物放在 f 以内，成正立、放大虚像。',
      '手机镜头：镜组相当于凸透镜，u > 2f 在传感器上成倒立、缩小实像，系统显示时转正。',
      '投影仪：f < u < 2f，v > 2f，屏幕成倒立、放大实像；投影片要倒插。',
    ],
    question: '望远镜的物镜成的是缩小的实像，为什么我们最终看到的却是放大的像？',
    answer: '因为物镜成的缩小实像（中间像）落在目镜焦点以内，目镜相当于放大镜，再把它放大成正立、放大的虚像，所以最终看到的是放大的像。',
    operation: '点击标签页切换显微镜、望远镜、手机镜头、投影仪内容；点击右侧「望远镜光路」上的 3 个光点查看物镜、目镜与中间像说明；点击右下角「提示音」播放课堂提示音（双击播放答对反馈音）；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '仪器看完了，让我们坐上时光机，看看透镜是怎么一步步改变世界的。',
    board: '显微镜：两次放大；望远镜：先缩小再放大；手机与投影：一放大一缩小',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 19 光学的时空之旅
function buildHistoryPage(): Page {
  const p = page('opt-history', '光学的时空之旅', { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 });

  const kick = kicker('ext19-kicker', '生活与工程 · 任务 3 · TIMELINE', C.flameSoft);
  const num = pageNum('ext19-num', '19 / 30');
  const title = pageTitle('ext19-title', '光学的时空之旅：从墨翟到手机镜头', 1500);
  const lead = t({
    id: 'ext19-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '点击时间轴上的任意节点，看一看每个里程碑；再点卡片角落的光点读拓展故事',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const stepperNode = stepper({
    id: 'ext19-stepper', name: '光学史时间轴', x: 120, y: 250, width: 1680, height: 200,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'ext19_step',
    steps: [
      { id: 'ext19-step-1', title: '墨翟 · 小孔成像', desc: '公元前 4 世纪《墨经》记载小孔成像', icon: 'lightbulb' },
      { id: 'ext19-step-2', title: '伽利略望远镜', desc: '1609 年，两块透镜望向星空', icon: 'globe' },
      { id: 'ext19-step-3', title: '显微镜时代', desc: '17 世纪，列文虎克看到细胞', icon: 'search' },
      { id: 'ext19-step-4', title: '照相机诞生', desc: '1839 年，凸透镜把瞬间留在底片', icon: 'image' },
      { id: 'ext19-step-5', title: '视光学与眼镜', desc: '凹透镜、凸透镜矫正近视与远视', icon: 'eye' },
      { id: 'ext19-step-6', title: '手机多摄与光通信', desc: '多片透镜镜组，光纤传遍世界', icon: 'smartphone' },
    ],
    style: {
      accent: C.amber, doneColor: C.green, lineColor: '#3B5B86', titleColor: C.text, descColor: C.textSoft,
      cardBg: '#13243D', borderColor: C.panelLine, titleSize: 19, descSize: 14, radius: 16,
    },
    shadow: cardShadow,
  });

  const curText = t({
    id: 'ext19-cur', name: '里程碑标题动态文本', x: 120, y: 470, width: 1680, height: 64,
    text: `{{ext19_step == '0' ? '墨翟 · 小孔成像：光沿直线传播' : ext19_step == '1' ? '伽利略 · 望远镜：两块透镜看星空' : ext19_step == '2' ? '显微镜时代：把微小世界放大两次' : ext19_step == '3' ? '照相机诞生：凸透镜把瞬间定格' : ext19_step == '4' ? '视光学与眼镜：凹、凸透镜矫正视力' : '手机多摄与光通信：透镜镜组 + 光纤'}}`,
    style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 800, color: C.amber, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  interact(curText, 'doubleClick', [act.audio('opt-asset-chime', false)]);

  const eraCards = [
    {
      key: 'ext19-era1', icon: 'lightbulb', accent: C.amber, title: '小孔成像',
      body: '光沿直线传播，穿过小孔后在屏上得到倒立的实像；它和凸透镜成像原理不同——一个靠直线传播，一个靠折射会聚。',
      tip: '《墨经》记载：「景到，在午有端，与景长，说在端」——描述的就是小孔成像，是世界上最早的几何光学记载之一。',
    },
    {
      key: 'ext19-era2', icon: 'layers', accent: C.cyan, title: '透镜的诞生',
      body: '古人用透明水晶、玻璃磨制透镜；今天我们的眼镜、相机、显微镜都靠凸透镜或凹透镜。',
      tip: '13 世纪人们开始用玻璃磨制眼镜片；17 世纪列文虎克磨出高倍显微镜，第一次看到了微生物。',
    },
    {
      key: 'ext19-era3', icon: 'eye', accent: C.flameSoft, title: '眼镜矫正视力',
      body: '近视：会聚过强，像落在视网膜前 → 凹透镜先发散；远视：会聚不足，像落在视网膜后 → 凸透镜先会聚。',
      tip: '矫正口诀：近视用凹透镜（发散），远视用凸透镜（会聚）；配镜前要测准焦距与度数，不能随便戴别人的眼镜。',
    },
    {
      key: 'ext19-era4', icon: 'cpu', accent: C.cyanLight, title: '光纤通信',
      body: '光在光导纤维中不断全反射向前传播，把信息送到远方；光从「直着走」到「拐着弯走」。',
      tip: '光从光密介质射向光疏介质、入射角大于临界角时会发生全反射；光纤正是利用全反射把光「锁」在里面传播。',
    },
  ];
  const eraGroups = eraCards.map((era, index) => {
    const node = spot(`${era.key}-hs`, `热点 · ${era.title}`, 330, 16, '', era.tip, 'bottom', era.accent, 360);
    return group(
      [
        shape('roundRect', { id: `${era.key}-bg`, name: '年代卡片底板', x: 0, y: 0, width: 400, height: 300, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        icon({ id: `${era.key}-icon`, name: '年代图标', x: 24, y: 20, width: 54, height: 54, icon: era.icon, color: era.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${era.key}-title`, name: '年代标题', x: 24, y: 88, width: 352, height: 40, text: era.title, style: { fontSize: 27, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${era.key}-body`, name: '年代正文', x: 24, y: 134, width: 352, height: 140, text: era.body, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.6, wrap: true } }),
        node,
      ],
      { id: era.key, name: `年代卡片 ${index + 1} · ${era.title}`, x: 120 + index * 420, y: 560, width: 400, height: 300 },
    );
  });

  const { prev, next } = extNavButtons('ext19', '前往成像归类', 270);
  const hint = navHint('ext19-navhint', 620, 860, '点时间轴上的节点切换里程碑；点卡片角落光点读拓展故事；按 H 看提示');
  const tip = extTip('ext19-tip', '时间轴可自由点击：每个节点对应上方标题与下方拓展卡片，双击标题可播放提示音', C.flameSoft, 'clock');

  add(p, kick, num, title, lead, stepperNode, curText, ...eraGroups, prev, next, hint, tip);

  interact(p, 'pageEnter', [act.setVar('ext19_step', '0')]);
  interact(p, 'keyDown', [act.toggle('ext19-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext19-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(stepperNode, 'slideInLeft', { duration: 480 });
  animate(curText, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  eraGroups.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 70, duration: 360 });
  });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 3「光学的时空之旅」：上方时间轴有六个节点，依次点击就能看到上方的里程碑标题随之变化——墨翟 · 小孔成像；伽利略 · 望远镜；显微镜时代；照相机诞生；视光学与眼镜；手机多摄与光通信。每个节点之间用连线连接，已走过的节点会变绿打勾，帮助你感受光学发展的顺序。下方四张年代卡片分别讲：小孔成像靠光的直线传播，与凸透镜折射成像不同；透镜的诞生让眼镜、相机、显微镜走进生活；眼镜矫正视力的口诀「近视用凹透镜，远视用凸透镜」；光纤通信利用全反射让光拐着弯走。每张卡片右上角有一个光点，点开可以读一段拓展故事；双击上方里程碑标题可以播放提示音。可以请学生说说：从墨翟的小孔到今天的手机镜头，光学技术给生活带来了哪些变化？',
    goal: '用时间轴梳理光学发展的重要里程碑，了解透镜技术对生活与科技的推动，感受物理与历史的联系。',
    points: [
      '墨翟《墨经》最早记载小孔成像：光沿直线传播，小孔后得到倒立的实像，与透镜折射成像原理不同。',
      '1609 年伽利略用两块透镜制成望远镜；17 世纪显微镜让人看到细胞与微生物；1839 年照相机把凸透镜成像定格在底片。',
      '眼镜矫正：近视用凹透镜（先发散），远视用凸透镜（先会聚）。',
      '光纤通信利用全反射传播光信号，是光「拐着弯走」的应用。',
    ],
    question: '小孔成像和凸透镜成像都能得到倒立的实像，它们的原理一样吗？',
    answer: '不一样。小孔成像利用光的直线传播，像的形状与小孔形状无关；凸透镜成像是光的折射，折射光线会聚而成像。',
    operation: '点击时间轴任一步切换进度并写入变量 ext19_step，上方里程碑标题会随变量变化（三元表达式动态文本）；点击四张年代卡片角落的光点查看拓展故事；双击里程碑标题播放提示音；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '历史讲完了，接下来用排序和连线，检验你对成像规律的掌握程度。',
    board: '小孔成像（直线传播）→ 望远镜 → 显微镜 → 照相机 → 眼镜 → 手机与光纤',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 20 成像规律大归类
function buildSortGamePage(): Page {
  const p = page('opt-sortgame', '成像规律大归类', { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 });

  const kick = kicker('ext20-kicker', '生活与工程 · 任务 4 · CLASSIFY & MATCH', C.amber);
  const num = pageNum('ext20-num', '20 / 30');
  const title = pageTitle('ext20-title', '成像规律大归类：分一分，连一连', 1400);
  const lead = t({
    id: 'ext20-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '先把 5 种成像情况拖进对应的分类框，再把物距区间与像的特点连起来，两题都做对就过关',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const sortNode = sortable({
    id: 'ext20-sort', name: '成像情况拖拽分类', x: 120, y: 250, width: 760, height: 660,
    mode: 'classify', instantCheck: true,
    prompt: '拖拽分类：把下面 5 种情况放进对应的分类框',
    items: [
      { id: 'ext20-sort-1', text: '放大镜观察邮票：u < f' },
      { id: 'ext20-sort-2', text: '照相机拍照：u > 2f' },
      { id: 'ext20-sort-3', text: '投影仪放画面：f < u < 2f' },
      { id: 'ext20-sort-4', text: '二倍焦距分界点：u = 2f' },
      { id: 'ext20-sort-5', text: '物体放在焦点上：u = f' },
    ],
    categories: [
      { id: 'ext20-cat-real', label: '成倒立的实像', accepts: ['ext20-sort-2', 'ext20-sort-3', 'ext20-sort-4'], color: C.cyan },
      { id: 'ext20-cat-virtual', label: '成正立的虚像', accepts: ['ext20-sort-1'], color: C.amber },
      { id: 'ext20-cat-none', label: '不成像', accepts: ['ext20-sort-5'], color: C.flame },
    ],
    shuffle: true, variableName: 'ext20_sort',
    explanation: 'u > 2f 的照相机、f < u < 2f 的投影仪和 u = 2f 的分界点都成倒立的实像；u < f 的放大镜成正立的虚像；u = f 时折射光线平行射出，不成像。',
    correctText: '分类正确！倒立实像、正立虚像与不成像分得清清楚楚。',
    wrongText: '放错了，先想清楚这种物距成的是实像、虚像，还是根本不成像。',
    style: {
      promptColor: C.text, itemBg: '#142640', itemBorder: '#3B5B86', itemTextColor: C.text,
      activeBg: '#1E3A5E', activeBorder: C.amber, correctColor: C.green, wrongColor: C.red,
      accent: C.amber, fontSize: 20, radius: 16,
    },
    shadow: cardShadow,
  });

  const matchNode = matching({
    id: 'ext20-match', name: '物距区间与像的特点连线', x: 920, y: 250, width: 880, height: 470,
    prompt: '连线配对：把物距区间与像的特点连起来',
    leftTitle: '物距区间', rightTitle: '像的特点',
    pairs: [
      { id: 'ext20-pair-1', left: 'u > 2f', right: '倒立、缩小的实像（照相机）' },
      { id: 'ext20-pair-2', left: 'u = 2f', right: '倒立、等大的实像（分界点）' },
      { id: 'ext20-pair-3', left: 'f < u < 2f', right: '倒立、放大的实像（投影仪）' },
      { id: 'ext20-pair-4', left: 'u < f', right: '正立、放大的虚像（放大镜）' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'ext20_match',
    explanation: 'u > 2f 成倒立缩小实像（照相机）；u = 2f 成倒立等大实像（分界点）；f < u < 2f 成倒立放大实像（投影仪）；u < f 成正立放大虚像（放大镜）。',
    correctText: '配对正确！物距区间和像的性质一一对应。',
    wrongText: '还有没配对的，再想想每个区间的像距范围。',
    style: {
      promptColor: C.text, textColor: C.text, cardBg: C.panel, cardBorder: C.panelLine,
      activeColor: '#1E3A5E', correctColor: C.green, wrongColor: C.red, accent: C.amber,
      fontSize: 18, radius: 18,
    },
    shadow: cardShadow,
  });

  const mnemonic = group(
    [
      panelBg('ext20-mnemonic-bg', '口诀底板', 0, 0, 880, 170, 22),
      t({ id: 'ext20-mnemonic-title', name: '口诀标题', x: 24, y: 14, width: 200, height: 32, text: '口诀速记', style: { fontSize: 23, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext20-mnemonic-line1', name: '口诀主句', x: 24, y: 52, width: 832, height: 42, text: '一倍焦距分虚实，二倍焦距分大小；物近像远像变大。', style: { fontSize: 25, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      t({ id: 'ext20-mnemonic-line2', name: '口诀补充', x: 24, y: 98, width: 832, height: 34, text: '实像与物异侧、可用光屏承接；虚像与物同侧、光屏承接不到。', style: { fontSize: 19, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
      t({ id: 'ext20-mnemonic-line3', name: '应用提示', x: 24, y: 132, width: 832, height: 28, text: '照相机 u > 2f ｜ 投影仪 f < u < 2f ｜ 放大镜 u < f ｜ u = 2f 等大分界', style: { fontSize: 17, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext20-mnemonic', name: '口诀速记卡', x: 920, y: 740, width: 880, height: 170 },
  );

  const { prev, next } = extNavButtons('ext20', '前往情境任务', 270);
  const resetBtn = btn({
    id: 'ext20-reset', name: '重置本页按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(resetBtn, 'click', [act.setVar('ext20_sort', '0'), act.setVar('ext20_match', '0'), act.resetPage()]);
  const hint = navHint('ext20-navhint', 620, 800, '分类题把卡片拖进对应分类框，配对题先点左边再点右边，最后点「检查配对」');
  const tip = extTip('ext20-tip', '分类先想 u 与 f 的关系：成倒立实像、成正立虚像还是不成像，再连线配对', C.amber, 'grid');

  add(p, kick, num, title, lead, sortNode, matchNode, mnemonic, prev, next, resetBtn, hint, tip);

  interact(p, 'pageEnter', [act.setVar('ext20_sort', '0'), act.setVar('ext20_match', '0')]);
  interact(p, 'keyDown', [act.toggle('ext20-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext20-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(sortNode, 'slideInLeft', { duration: 460 });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(mnemonic, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 900, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '任务 4「成像规律大归类」有两道题。左边是拖拽分类：把 5 种成像情况放进对应分类框——照相机（u > 2f）、投影仪（f < u < 2f）和 u = 2f 的分界点都成倒立的实像；放大镜（u < f）成正立的虚像；物体正好在焦点上（u = f）不成像。每放对一张卡片会立即反馈，全部放对显示绿色反馈。右边是连线配对：把左侧 4 个物距区间与右侧像的特点连起来，先点左边再点右边，连好后点「检查配对」。两题都做对后，可以齐读下方口诀：一倍焦距分虚实，二倍焦距分大小；物近像远像变大；实像异侧可承接，虚像同侧承接不到。点「重置本页」可重新作答。',
    goal: '通过分类与配对两种方式，系统巩固物距区间、像距范围、像的性质与生活应用之间的一一对应关系。',
    points: [
      '按成像性质分类：u > 2f、f < u < 2f 与 u = 2f 成倒立实像；u < f 成正立虚像；u = f 不成像。',
      '连线配对：u > 2f 倒立缩小实像（照相机）；u = 2f 倒立等大实像；f < u < 2f 倒立放大实像（投影仪）；u < f 正立放大虚像（放大镜）。',
      '口诀：一倍焦距分虚实，二倍焦距分大小；物近像远像变大；实像异侧可承接，虚像同侧承接不到。',
      '分类题把卡片拖进对应分类框（也可先点卡片再点分类框），配对题先点左再点右后点「检查配对」。',
    ],
    question: '为什么说「u = 2f」是放大与缩小的分界点？',
    answer: 'u = 2f 时 v = 2f，像与物等大；u 从大于 2f 减小到小于 2f（仍大于 f）时，像由缩小变为放大，所以 u = 2f 是放大与缩小的分界点。',
    operation: '在「成像情况拖拽分类」中把卡片拖进对应分类框（也可先点卡片再点分类框）写入 ext20_sort；在「物距区间与像的特点连线」中点击左右卡片完成 4 组配对后点「检查配对」写入 ext20_match；点击「重置本页」清空两题变量并重建页面；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '归类清楚了，接下来把规律用进生活场景里——看看你能不能在三个场景里选对答案。',
    board: '一倍焦距分虚实，二倍焦距分大小；物近像远像变大',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 21 情境任务 · 选对镜头
function buildScenesPage(): Page {
  const p = page('opt-scenes', '情境任务 · 选对镜头', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext21-kicker', '生活与工程 · 任务 5 · SCENARIOS', C.cyan);
  const num = pageNum('ext21-num', '21 / 30');
  const title = pageTitle('ext21-title', '情境任务：三个场景，选对成像条件', 1400);
  const lead = t({
    id: 'ext21-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '读一读三个生活场景，先猜一猜，再点「揭晓答案」验证；最后完成右侧选择题',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const scenes = [
    {
      key: 'ext21-sc1', icon: 'image', accent: C.amber, title: '场景 1 · 手机拍远景',
      body: '小华用手机拍远处的山，景物离镜头远大于 2f。传感器上得到的像、屏幕显示的照片会是？',
      answer: '倒立、缩小的实像（显示时已转正）',
    },
    {
      key: 'ext21-sc2', icon: 'monitor', accent: C.flameSoft, title: '场景 2 · 投影仪放视频',
      body: '老师用投影仪放实验视频：投影片放在 f 与 2f 之间，屏幕在 v > 2f 处。屏幕上的像是？',
      answer: '倒立、放大的实像（投影片要倒插）',
    },
    {
      key: 'ext21-sc3', icon: 'zoomIn', accent: C.cyan, title: '场景 3 · 放大镜看邮票',
      body: '奶奶用放大镜看邮票，邮票放在焦距以内（u < f）。透过放大镜看到的是？',
      answer: '正立、放大的虚像（光屏承接不到）',
    },
  ];
  const sceneCards = scenes.map((scene, index) => {
    const revealBtn = btn({
      id: `${scene.key}-btn`, name: '揭晓答案按钮', x: 24, y: 148, width: 150, height: 40,
      label: '揭晓答案', icon: 'eye', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', scene.accent), fontSize: 18, radius: 20 },
    });
    interact(revealBtn, 'click', [act.toggle(`${scene.key}-ans`, 'rise')]);
    return group(
      [
        shape('roundRect', { id: `${scene.key}-bg`, name: '场景卡片底板', x: 0, y: 0, width: 580, height: 200, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        icon({ id: `${scene.key}-icon`, name: '场景图标', x: 24, y: 20, width: 54, height: 54, icon: scene.icon, color: scene.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${scene.key}-title`, name: '场景标题', x: 96, y: 24, width: 460, height: 40, text: scene.title, style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${scene.key}-body`, name: '场景描述', x: 24, y: 84, width: 532, height: 58, text: scene.body, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.5, wrap: true } }),
        revealBtn,
        t({ id: `${scene.key}-ans`, name: '场景答案（初始隐藏）', x: 190, y: 150, width: 372, height: 38, text: scene.answer, style: { fontSize: 18, fontWeight: 700, color: C.green, valign: 'middle', wrap: false }, visible: false }),
      ],
      { id: scene.key, name: `生活场景 ${index + 1} · ${scene.title}`, x: 120, y: 250 + index * 220, width: 580, height: 200 },
    );
  });

  const quizNode = quiz({
    id: 'ext21-quiz', name: '情境选择题 · 放大镜的物距', x: 760, y: 250, width: 1040, height: 540,
    prefix: '情境练习 · 放大镜',
    question: '用放大镜观察邮票时，邮票应放在什么位置？看到的像有什么特点？',
    options: [
      { id: 'ext21-opt-a', text: '放在 f 以内，看到正立、放大的虚像', correct: true },
      { id: 'ext21-opt-b', text: '放在 f 与 2f 之间，看到倒立、放大的实像', correct: false },
      { id: 'ext21-opt-c', text: '放在 2f 以外，看到倒立、缩小的实像', correct: false },
      { id: 'ext21-opt-d', text: '放在焦点上，看到等大、正立的实像', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'ext21_quiz',
    explanation: '放大镜利用 u < f 时成正立、放大的虚像；虚像与物同侧，光屏承接不到，只能用眼睛透过透镜观察。',
    correctText: '回答正确！放大镜对应 u < f，成正立、放大的虚像。',
    wrongText: '再想想：放大镜看到的是正立的虚像，物距应小于焦距。',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 28, radius: 20,
    },
    shadow: cardShadow,
  });

  const summary = group(
    [
      panelBg('ext21-summary-bg', '对应关系底板', 0, 0, 1040, 100, 20),
      icon({ id: 'ext21-summary-icon', name: '对应关系图标', x: 20, y: 26, width: 48, height: 48, icon: 'lightbulb', color: C.amber, strokeWidth: 2 }),
      t({ id: 'ext21-summary-text', name: '对应关系文字', x: 80, y: 16, width: 936, height: 68, text: '拍远景 u > 2f → 倒立、缩小实像 ｜ 投影 f < u < 2f → 倒立、放大实像 ｜ 放大镜 u < f → 正立、放大虚像', style: { fontSize: 20, fontWeight: 500, color: C.textSoft, valign: 'middle', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'ext21-summary', name: '三种场景对应关系卡', x: 760, y: 810, width: 1040, height: 100 },
  );

  const { prev, next } = extNavButtons('ext21', '前往像距曲线', 270);
  const hint = navHint('ext21-navhint', 620, 820, '先读场景再点「揭晓答案」，然后完成右侧选择题；按 H 看提示');
  const tip = extTip('ext21-tip', '三个场景分别对应 u > 2f（照相机）、f < u < 2f（投影仪）、u < f（放大镜）', C.cyan, 'target');

  add(p, kick, num, title, lead, ...sceneCards, quizNode, summary, prev, next, hint, tip);

  interact(p, 'pageEnter', [act.setVar('ext21_quiz', '0')]);
  interact(p, 'keyDown', [act.toggle('ext21-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext21-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  sceneCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 360 });
  });
  animate(quizNode, 'slideInRight', { duration: 460 });
  animate(summary, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 5「情境任务」：左侧三个生活场景，请学生先思考再点「揭晓答案」。场景 1：手机拍远景，景物远大于 2f，传感器上成倒立、缩小的实像，手机显示时会把画面转正；场景 2：投影仪放视频，投影片放在 f 与 2f 之间，在 v > 2f 的屏幕上成倒立、放大的实像，所以投影片要倒插；场景 3：放大镜看邮票，邮票在焦距以内，成正立、放大的虚像，光屏承接不到。右侧选择题追问：用放大镜观察邮票时，邮票应放在什么位置？答案是「f 以内，看到正立、放大的虚像」。下方卡片把三个场景的对应关系排在一起，帮助学生把规律与生活连起来。',
    goal: '能在具体生活场景中判断物距区间与成像性质，用凸透镜成像规律解释照相机、投影仪、放大镜的工作方式。',
    points: [
      '手机拍远景：u > 2f，成倒立、缩小的实像；传感器承接，系统显示时转正。',
      '投影仪放视频：f < u < 2f，v > 2f，成倒立、放大的实像；投影片倒插。',
      '放大镜看邮票：u < f，成正立、放大的虚像，与物同侧、光屏承接不到。',
      '右侧选择题对应 u < f 的虚像特点：正立、放大。',
    ],
    question: '为什么投影仪的投影片要倒着插？',
    answer: '因为 f < u < 2f 时投影仪成的是倒立、放大的实像，投影片倒着放，屏幕上的像才正过来。',
    operation: '点击三个场景卡片上的「揭晓答案」按钮，切换显示对应成像答案；在右侧选择题中点击选项（即时判定）写入 ext21_quiz；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '场景都选对了！最后我们来看一张折线图，用数据说说像距随物距的变化规律。',
    board: '拍远景 u > 2f 缩小实像 · 投影 f < u < 2f 放大实像 · 放大镜 u < f 放大虚像',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 22 像距变化曲线
function buildCurvePage(): Page {
  const p = page('opt-curve', '像距变化曲线', { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 });

  const kick = kicker('ext22-kicker', '生活与工程 · 任务 6 · DATA & CURVE', C.amberLight);
  const num = pageNum('ext22-num', '22 / 30');
  const title = pageTitle('ext22-title', '数据说话：像距 v 随物距 u 怎么变？', 1400);
  const lead = t({
    id: 'ext22-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '观察折线图：f = 10 cm 时，u 从 60 cm 减小到 12 cm，像距 v 怎样变化？',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const chartNode = chart({
    id: 'ext22-chart', name: '像距随物距变化折线图', x: 120, y: 250, width: 980, height: 660,
    chartType: 'line', title: '像距 v 随物距 u 的变化（f = 10 cm，单位：cm）',
    categories: ['u=60', 'u=40', 'u=30', 'u=20', 'u=15', 'u=12'],
    series: [
      { name: '像距 v', values: [12, 13.3, 15, 20, 30, 60], color: C.amber },
    ],
    options: {
      palette: [C.amber, C.cyan, C.flameSoft, C.cyanLight], showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 70, smooth: true, pointRadius: 6, valuePrefix: '', valueSuffix: '', fontSize: 18, titleSize: 23,
      titleColor: C.text, textColor: '#B9CBE2', axisColor: '#3A5578', gridColor: '#1E3352', barRadius: 8,
      background: C.panel, radius: 22, padding: 24, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const flipCards = [
    flip({
      id: 'ext22-flip1', name: '关键发现 1 · 物近像远', x: 1140, y: 250, width: 660, height: 180, radius: 22,
      titleSize: 24, bodySize: 19, hint: '点击翻面看解释', shadow: cardShadow,
      front: { title: '发现 1：u 变小，v 怎么变？', body: '看图上从 u = 60 cm 到 u = 12 cm，折线是上升还是下降？', background: '#13243D', color: C.text, accent: C.flameSoft },
      back: { title: 'u 减小 → v 增大', body: '成实像时「物近像远像变大」：u 减小，v 增大，像也变大。', background: '#3B2A1D', color: '#FFF6EC', accent: C.amber },
    }),
    flip({
      id: 'ext22-flip2', name: '关键发现 2 · 二倍焦距分界', x: 1140, y: 448, width: 660, height: 180, radius: 22,
      titleSize: 24, bodySize: 19, hint: '点击翻面看解释', shadow: cardShadow,
      front: { title: '发现 2：哪一点最特殊？', body: '想一想：图线上 u = 20 cm 时，v 等于多少？', background: '#13243D', color: C.text, accent: C.cyan },
      back: { title: 'u = v = 2f = 20 cm', body: 'u = 2f 时 v = 2f，成倒立、等大的实像，是放大与缩小的分界点。', background: '#123A3C', color: '#F0FFFD', accent: C.cyanLight },
    }),
    flip({
      id: 'ext22-flip3', name: '关键发现 3 · 靠近焦点变化快', x: 1140, y: 646, width: 660, height: 180, radius: 22,
      titleSize: 24, bodySize: 19, hint: '点击翻面看解释', shadow: cardShadow,
      front: { title: '发现 3：靠近焦点会怎样？', body: 'u 从 20 cm 减到 12 cm，v 从 20 cm 增到 60 cm——变化快吗？', background: '#13243D', color: C.text, accent: C.amberLight },
      back: { title: 'u 越接近 f，v 变化越快', body: 'u 接近 f 时像距急剧增大，光屏位置的微小偏差会被放大，读数要更细心。', background: '#3B2A1D', color: '#FFF6EC', accent: C.amber },
    }),
  ];
  flipCards.forEach((card) => {
    interact(card, 'click', [act.audio('opt-asset-chime', false)]);
  });
  const curveNote = t({
    id: 'ext22-note', name: '图表说明', x: 1140, y: 838, width: 660, height: 34,
    text: '读图要点：横轴物距 u 从左到右依次减小，纵轴像距 v 逐渐增大。',
    style: { fontSize: 19, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });
  const resetBtn = btn({
    id: 'ext22-reset', name: '重置翻卡按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '重置翻卡', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(resetBtn, 'click', [act.resetPage()]);

  const { prev, next } = extNavButtons('ext22', '进入复盘与挑战', 270);
  const hint = navHint('ext22-navhint', 620, 800, '先读折线图，再逐张翻卡验证三个发现；按 H 看提示，按 R 重置翻卡');
  const tip = extTip('ext22-tip', '折线越靠右越陡：说明 u 越接近 f，像距 v 对物距变化越敏感', C.amberLight, 'chartLine');

  add(p, kick, num, title, lead, chartNode, ...flipCards, curveNote, prev, next, resetBtn, hint, tip);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext22-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext22-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(chartNode, 'chartReveal', { startMode: 'withPrev', delay: 0, duration: 900 });
  flipCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 360 });
  });
  animate(curveNote, 'fadeIn', { duration: 320 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 900, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '任务 6「像距变化曲线」：左边折线图的横轴是物距 u（从左到右依次是 60、40、30、20、15、12 cm），纵轴是像距 v。可以看到：u 减小时，v 不断增大——u = 60 cm 时 v = 12 cm，u = 30 cm 时 v = 15 cm，u = 20 cm 时 v = 20 cm，u = 15 cm 时 v = 30 cm，u = 12 cm 时 v 已经到 60 cm。这正好对应「成实像时物近像远像变大」。右边三张翻卡请学生逐张点开：发现 1，u 减小 → v 增大；发现 2，最特殊的是 u = v = 2f = 20 cm，此时成倒立、等大的实像，是放大与缩小的分界点；发现 3，u 越接近 f（10 cm），v 增大的速度越快，曲线越陡，光屏位置稍有偏差，像距读数就会被放大，所以测量要更细心。点「重置翻卡」或按 R 可以把三张卡翻回正面。',
    goal: '能读懂像距随物距变化的折线图，用图像直观理解「物近像远像变大」及 u = 2f 分界、u 接近 f 时像距剧增。',
    points: [
      'f = 10 cm 时：u 从 60 cm 减小到 12 cm，像距 v 从 12 cm 增大到 60 cm。',
      'u = 20 cm = 2f 时 v = 20 cm = 2f，成倒立、等大的实像，是放大与缩小的分界点。',
      'u 越接近 f，v 增大越快（折线越陡），读数误差被放大，测量要更细心。',
      '用 1/f = 1/u + 1/v 可以核算图中数据：u = 15 cm 时 v = 30 cm，u = 12 cm 时 v = 60 cm。',
    ],
    question: '为什么 u 越接近焦点 f，曲线就越陡？',
    answer: '由 1/v = 1/f − 1/u 可知，u 接近 f 时 1/u 接近 1/f，1/v 变得很小，v 就会急剧增大，所以曲线越来越陡。',
    operation: '点击三张翻转卡片查看背面解释（点击时会播放提示音）；点击「重置翻卡」或按 R 重建页面把所有卡片翻回正面；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '数据看懂了，第六章任务全部完成！接下来进入第七章「复盘与挑战」，为整课做一次总结。',
    board: 'f = 10 cm：u 60→12 cm，v 12→60 cm；u = 2f = 20 cm 时 v = 2f；u 越接近 f，v 增长越快',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 23 章节 · 复盘与挑战（第七章）
function buildReviewChapterPage(): Page {
  const p = page('opt-review', '章节 · 复盘与挑战', { type: 'gradient', color: '#0A1220', color2: '#131F36', angle: 140 });

  const glowCyan = shape('ellipse', { id: 'ext23-glow-cyan', name: '青蓝环境光晕', x: 1120, y: 70, width: 650, height: 650, fill: { type: 'solid', color: C.cyan, opacity: 0.07 }, filters: { blur: 12 } });
  const glowWarm = shape('ellipse', { id: 'ext23-glow-warm', name: '暖黄环境光晕', x: 50, y: 540, width: 520, height: 520, fill: { type: 'solid', color: C.amber, opacity: 0.06 }, filters: { blur: 12 } });
  const bigIndex = t({ id: 'ext23-big-index', name: '章节大序号', x: 1480, y: 150, width: 320, height: 220, text: '07', style: { fontFamily: SERIF_FONT, fontSize: 200, fontWeight: 800, color: '#1B2F4E', align: 'right', valign: 'middle', lineHeight: 1, wrap: false } });

  const kick = kicker('ext23-kicker', '第七章 · 复盘与挑战 · REVIEW & CHALLENGE', C.amber);
  const num = pageNum('ext23-num', '23 / 30');
  const title = t({ id: 'ext23-title', name: '章节标题', x: 120, y: 122, width: 1200, height: 112, text: '复盘与挑战', style: { fontFamily: SERIF_FONT, fontSize: 88, fontWeight: 800, color: C.text, letterSpacing: 4, valign: 'middle', lineHeight: 1.2, wrap: false } });
  const subtitle = t({ id: 'ext23-subtitle', name: '章节副标题', x: 124, y: 246, width: 1200, height: 44, text: '六项任务收束全课，带着收获走进课堂小结', style: { fontSize: 28, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } });
  const rule = shape('rect', { id: 'ext23-rule', name: '标题强调线', x: 124, y: 302, width: 96, height: 6, radius: 3, fill: { type: 'solid', color: C.amber } });
  const mission = t({
    id: 'ext23-mission', name: '章节目标提示', x: 124, y: 326, width: 1400, height: 36,
    text: '复盘路线：知识地图 → 易错清单 → 综合闯关 → 摄影任务 → 课后探究 → 收获盘点',
    style: { fontSize: 22, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const reviewTasks = [
    { key: 'ext23-t1', icon: 'book', accent: C.cyan, tag: '任务 01', title: '知识地图', desc: '一张总表 + 四张知识卡，串起概念、规律、公式与应用', pageId: 'opt-map' },
    { key: 'ext23-t2', icon: 'warning', accent: C.flameSoft, tag: '任务 02', title: '易错清单', desc: '8 张翻卡逐条辨析易错说法，把坑一一填平', pageId: 'opt-mistakes' },
    { key: 'ext23-t3', icon: 'target', accent: C.amber, tag: '任务 03', title: '综合闯关', desc: '情境选择题 + 规律填空题，看看能否满分通关', pageId: 'opt-boss' },
    { key: 'ext23-t4', icon: 'image', accent: C.cyanLight, tag: '任务 04', title: '摄影任务', desc: '用手机镜头理解成像规律，为拍摄场景选对镜头', pageId: 'opt-photo' },
    { key: 'ext23-t5', icon: 'flask', accent: C.green, tag: '任务 05', title: '课后探究', desc: '三个项目式任务：水滴放大镜、测焦距、家庭相机调查', pageId: 'opt-project' },
    { key: 'ext23-t6', icon: 'trophy', accent: C.amberLight, tag: '任务 06', title: '收获盘点', desc: '勾选已掌握的能力，集齐 6 项为自己点赞', pageId: 'opt-harvest' },
  ];
  const reviewCards = reviewTasks.map((task, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const goBtn = btn({
      id: `${task.key}-go`, name: `${task.title}进入按钮`, x: 636, y: 62, width: 160, height: 46,
      label: '进入', icon: 'play', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', task.accent), fontSize: 19, radius: 23 },
    });
    interact(goBtn, 'click', [act.goto(task.pageId)]);
    return group(
      [
        shape('roundRect', { id: `${task.key}-bg`, name: '复盘任务底板', x: 0, y: 0, width: 820, height: 170, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        t({ id: `${task.key}-no`, name: '任务序号', x: 24, y: 56, width: 70, height: 58, text: `0${index + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 800, color: task.accent, valign: 'middle', lineHeight: 1.2, wrap: false } }),
        icon({ id: `${task.key}-icon`, name: '任务图标', x: 100, y: 28, width: 56, height: 56, icon: task.icon, color: task.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${task.key}-title`, name: '任务标题', x: 176, y: 26, width: 420, height: 40, text: task.title, style: { fontSize: 28, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${task.key}-tag`, name: '任务标签', x: 600, y: 30, width: 196, height: 30, text: task.tag, style: { fontSize: 20, fontWeight: 700, color: C.textFaint, align: 'right', valign: 'middle', wrap: false } }),
        t({ id: `${task.key}-desc`, name: '任务说明', x: 176, y: 72, width: 420, height: 76, text: task.desc, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.5, wrap: true } }),
        goBtn,
      ],
      { id: task.key, name: `复盘任务 ${index + 1} · ${task.title}`, x: col === 0 ? 120 : 960, y: 372 + row * 182, width: 820, height: 170 },
    );
  });

  const { prev, next } = extNavButtons('ext23', '从知识地图开始', 270);
  const hint = navHint('ext23-navhint', 620, 900, '点击任意任务卡片的「进入」直达，或点「从知识地图开始」逐项复盘；按 H 查看提示');
  const tip = extTip('ext23-tip', '六项任务可自由挑选：知识地图 → 易错清单 → 综合闯关 → 摄影 → 探究 → 收获', C.amber, 'lightbulb');

  add(p, glowCyan, glowWarm, bigIndex, kick, num, title, subtitle, rule, mission, ...reviewCards, prev, next, hint, tip);

  interact(p, 'keyDown', [act.toggle('ext23-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext23-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(bigIndex, 'fadeIn', { duration: 360 });
  animate(title, 'riseIn', { duration: 460 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(rule, 'wipeIn', { duration: 420 });
  animate(mission, 'fadeIn', { duration: 340 });
  reviewCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 360 });
  });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(bigIndex, 'float', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第七章「复盘与挑战」！这一章用六项任务把整节课收束起来：任务 1「知识地图」——用一张总表 + 四张知识卡梳理概念、规律、公式与应用；任务 2「易错清单」——8 张翻卡逐条辨析易错说法，先判断再翻面，看看哪几条最容易踩坑；任务 3「综合闯关」——完成情境选择题和规律填空题，点「查看闯关结果」看看能不能拿满分；任务 4「摄影任务」——用手机镜头的例子理解物距与成像，为拍摄场景选对镜头；任务 5「课后探究」——三个项目式任务：自制水滴放大镜、测量凸透镜焦距、家庭相机小调查；任务 6「收获盘点」——勾选自己已经掌握的能力，集齐 6 项为自己点赞。每张任务卡片的右侧都有「进入」按钮，点击即可直达；也可以点「从知识地图开始」按顺序复盘。最后会进入第 30 页课堂小结。按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示。',
    goal: '明确第七章六项复盘任务，引导学生根据自己的掌握情况选择复习重点，形成完整的知识结构。',
    points: [
      '任务 1 知识地图：总表梳理四个物距区间的像距、像的性质、正倒大小与应用。',
      '任务 2 易错清单：实像 / 虚像、u = f、照相机与投影仪的物距、物近像远像变大等易错说法。',
      '任务 3 综合闯关：情境选择题 + 规律填空题，点「查看闯关结果」按变量给出反馈。',
      '任务 4–6：摄影任务、课后探究项目、收获盘点自查表。',
    ],
    question: '回顾整节课，你觉得自己最需要再练的是哪一项任务？',
    answer: '参考答案：容易混的是实像与虚像的判断、投影仪与照相机的物距区间、以及定量计算像距。学生任选任务并说明理由即可。',
    operation: '点击六张任务卡片上的「进入」按钮可分别跳转到知识地图、易错清单、综合闯关、摄影任务、课后探究、收获盘点；点击下方「从知识地图开始」进入第 24 页；「上一页」返回像距变化曲线；按 H 显示 / 隐藏提示卡，按 F 切换全屏，点击空白处收起提示并停止音频。',
    transition: '先从一张「知识地图」开始，把整课的规律装进脑子里。',
    board: '第七章复盘路线：知识地图 → 易错清单 → 综合闯关 → 摄影任务 → 课后探究 → 收获盘点',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 24 知识地图
function buildMapPage(): Page {
  const p = page('opt-map', '知识地图', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext24-kicker', '复盘与挑战 · 任务 1 · KNOWLEDGE MAP', C.cyan);
  const num = pageNum('ext24-num', '24 / 30');
  const title = pageTitle('ext24-title', '知识地图：一张表串起凸透镜成像', 1400);
  const lead = t({
    id: 'ext24-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '先看总表总览四个物距区间，再点下方四张知识卡上的光点，补充方法与应用细节',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const tableNode = table({
    id: 'ext24-table', name: '凸透镜成像规律总表', x: 120, y: 250, width: 1680, height: 300,
    columns: ['物距区间', '像距范围', '像的性质', '正倒 / 大小', '生活应用'],
    rows: [
      ['u > 2f', 'f < v < 2f', '实像', '倒立、缩小', '照相机、手机镜头'],
      ['u = 2f', 'v = 2f', '实像', '倒立、等大', '放大与缩小的分界点'],
      ['f < u < 2f', 'v > 2f', '实像', '倒立、放大', '投影仪、幻灯机'],
      ['u = f', '—', '不成像', '折射光平行射出', '实像与虚像的分界点'],
      ['u < f', '与物同侧（虚像）', '虚像', '正立、放大', '放大镜'],
    ],
    columnWeights: [1.0, 1.3, 0.8, 1.1, 1.55],
    style: {
      headerBg: '#1D3A5C', headerColor: C.amber, rowBg: '#0F1D32', altRowBg: '#132540',
      borderColor: '#26405F', borderWidth: 1, textColor: '#E4EEFB', fontSize: 19, headerFontSize: 19,
      paddingX: 14, rowHeight: 42, headerHeight: 48, radius: 16, align: 'center',
    },
    shadow: cardShadow,
  });

  const mapCards = [
    {
      key: 'ext24-card1', icon: 'book', accent: C.cyan, title: '概念基石',
      body: '主光轴、光心、焦点 F、焦距 f、二倍焦距 2F；物距 u 与像距 v；实像与虚像的区别在于能否用光屏承接。',
      tip: '实像由实际光线会聚而成，能用光屏承接，与物在透镜异侧；虚像由折射光线的反向延长线相交而成，光屏承接不到，与物同侧。',
    },
    {
      key: 'ext24-card2', icon: 'edit', accent: C.amber, title: '公式工具',
      body: '1/f = 1/u + 1/v（f = 10 cm，2f = 20 cm）；成实像时 u > f；物距越小，像距越大。',
      tip: '由 1/v = 1/f − 1/u 可求像距：u = 30 cm、f = 10 cm 时 1/v = 1/10 − 1/30 = 1/15，v = 15 cm；u = 15 cm 时 v = 30 cm。',
    },
    {
      key: 'ext24-card3', icon: 'flask', accent: C.flameSoft, title: '实验方法',
      body: '共轴调节 → 找清晰像 → 读 u、v → 多次测量取平均；用平行光测焦距，光斑最小最亮处到透镜的距离就是 f。',
      tip: '像最清晰时读数，视线与刻度尺垂直；同一物距测 2~3 次取平均值，减小偶然误差；u 接近 f 时像距变化快，读数更要细心。',
    },
    {
      key: 'ext24-card4', icon: 'globe', accent: C.cyanLight, title: '生活应用',
      body: '照相机 u > 2f 缩小实像；投影仪 f < u < 2f 放大实像；放大镜 u < f 放大虚像；还有眼睛、眼镜、显微镜与望远镜。',
      tip: '近视会聚过强、像在视网膜前 → 凹透镜矫正；远视会聚不足、像在视网膜后 → 凸透镜矫正；显微镜与望远镜都是两次成像。',
    },
  ];
  const mapCardGroups = mapCards.map((card, index) => {
    const hsTip = spot(`${card.key}-hs`, `热点 · ${card.title}`, 330, 14, '', card.tip, 'bottom', card.accent, 360);
    return group(
      [
        shape('roundRect', { id: `${card.key}-bg`, name: '知识卡底板', x: 0, y: 0, width: 400, height: 300, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        icon({ id: `${card.key}-icon`, name: '知识卡图标', x: 24, y: 20, width: 54, height: 54, icon: card.icon, color: card.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${card.key}-title`, name: '知识卡标题', x: 24, y: 88, width: 300, height: 38, text: card.title, style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${card.key}-body`, name: '知识卡正文', x: 24, y: 132, width: 352, height: 150, text: card.body, style: { fontSize: 19, fontWeight: 400, color: C.textSoft, lineHeight: 1.55, wrap: true } }),
        hsTip,
      ],
      { id: card.key, name: `知识卡 ${index + 1} · ${card.title}`, x: 120 + index * 420, y: 590, width: 400, height: 300 },
    );
  });

  const { prev, next } = extNavButtons('ext24', '前往易错清单', 270);
  const hint = navHint('ext24-navhint', 620, 860, '先读表格，再点四张知识卡右上角的光点看详细解释；按 H 看提示');
  const tip = extTip('ext24-tip', '总表记「区间 → 像距 → 性质 → 应用」，再点知识卡光点补充概念、公式与方法', C.cyan, 'book');

  add(p, kick, num, title, lead, tableNode, ...mapCardGroups, prev, next, hint, tip);

  interact(p, 'keyDown', [act.toggle('ext24-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext24-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(tableNode, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  mapCardGroups.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 360 });
  });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 1「知识地图」：上面这张总表把四个物距区间与 u = f 的特殊情况一网打尽——u > 2f 时 f < v < 2f、成倒立缩小的实像（照相机、手机镜头）；u = 2f 时 v = 2f、成倒立等大的实像（放大与缩小的分界点）；f < u < 2f 时 v > 2f、成倒立放大的实像（投影仪）；u = f 时不成像，折射光线平行射出（实像与虚像的分界点）；u < f 时像与物同侧、成正立放大的虚像（放大镜）。下面四张知识卡分别从概念、公式、方法、应用四个角度补充细节：概念卡讲实像与虚像的判断标准；公式卡讲 1/f = 1/u + 1/v 的用法；方法卡讲共轴、找清晰像、读数与取平均；应用卡讲照相机、投影仪、放大镜与眼睛、显微镜、望远镜。点击任意卡片右上角的光点，会弹出更详细的解释。请学生用一句话总结这张知识地图。',
    goal: '用一张总表 + 四张知识卡形成完整的知识结构，把概念、规律、公式、实验方法与生活应用串联起来。',
    points: [
      '总表：u > 2f 缩小实像；u = 2f 等大实像；f < u < 2f 放大实像；u = f 不成像；u < f 正立放大虚像。',
      '概念：实像可用光屏承接、与物异侧；虚像承接不到、与物同侧。',
      '公式：1/f = 1/u + 1/v，由 1/v = 1/f − 1/u 可求像距；f = 10 cm、2f = 20 cm。',
      '方法与应用：共轴、清晰、垂直、多次取平均；照相机 / 投影仪 / 放大镜 / 眼睛与仪器。',
    ],
    question: '如果只允许你用一句话概括凸透镜成像规律，你会怎么说？',
    answer: '一倍焦距分虚实，二倍焦距分大小；成实像时物近像远像变大；u = f 不成像。',
    operation: '阅读上方「凸透镜成像规律总表」；点击四张知识卡右上角的光点，弹出概念、公式、实验方法、生活应用的详细解释；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '知识地图装进脑子，接下来用 8 张翻卡把易错点逐个击破。',
    board: '总表一条线：u > 2f 缩小 · u = 2f 等大 · f < u < 2f 放大 · u = f 不成像 · u < f 正立放大虚像',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 25 易错清单 · 翻卡辨析
function buildMistakesPage(): Page {
  const p = page('opt-mistakes', '易错清单 · 翻卡辨析', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext25-kicker', '复盘与挑战 · 任务 2 · MISTAKES', C.flameSoft);
  const num = pageNum('ext25-num', '25 / 30');
  const title = pageTitle('ext25-title', '易错清单：8 张翻卡，逐个击破', 1400);
  const lead = t({
    id: 'ext25-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '逐张点击翻卡：先自己判断对错，再看背面辨析；最后齐读底部「避坑口诀」',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const mistakeCards = [
    { frontTitle: '实像和虚像都能用光屏承接？', frontBody: '想一想：光屏上真的能接收到虚像吗？', backTitle: '错：只有实像能承接', backBody: '实像由实际光线相交而成，能用光屏承接；虚像由折射光线的反向延长线相交而成，光屏承接不到。', accent: C.flameSoft, backTheme: 'warm' },
    { frontTitle: 'u = f 时成等大的实像？', frontBody: 'u 等于焦距时，到底会成什么？', backTitle: '错：u = f 时不成像', backBody: '从焦点发出的光经凸透镜折射后平行射出，不会会聚成像；u = f 是实像与虚像的分界点。', accent: C.cyan, backTheme: 'cool' },
    { frontTitle: '凸透镜成的实像都是倒立的？', frontBody: '实像和虚像的正倒有什么规律？', backTitle: '对：实像倒立，虚像正立', backBody: '凸透镜成的实像都是倒立的（可放大、等大或缩小）；成的虚像都是正立、放大的。', accent: C.amberLight, backTheme: 'warm' },
    { frontTitle: '照相机成的像是放大的？', frontBody: '照相机拍远景，像比物大还是小？', backTitle: '错：照相机成缩小实像', backBody: 'u > 2f 时成倒立、缩小的实像，像距 f < v < 2f；景物越靠近（仍大于 2f），像越大。', accent: C.flameSoft, backTheme: 'cool' },
    { frontTitle: '「物近像远像变大」对实像成立？', frontBody: '物体靠近透镜（仍在焦点外），像距和像怎么变？', backTitle: '对：成实像时适用', backBody: 'u 减小 → v 增大 → 像变大；u 越接近 f，像距变化越快。', accent: C.cyanLight, backTheme: 'warm' },
    { frontTitle: '投影仪的物距是 u < f？', frontBody: '投影仪在屏幕上成放大的像，投影片应放在哪里？', backTitle: '错：投影仪 f < u < 2f', backBody: 'f < u < 2f 时成倒立、放大的实像，v > 2f；投影片要倒插，屏幕上画面才是正的。', accent: C.amber, backTheme: 'cool' },
    { frontTitle: '虚像与物在透镜同侧？', frontBody: '放大镜里的像和邮票在透镜哪一侧？', backTitle: '对：虚像与物同侧', backBody: 'u < f 时成正立、放大的虚像，像与物在透镜同侧，只能用眼睛透过透镜观察。', accent: C.cyan, backTheme: 'warm' },
    { frontTitle: 'u = 2f 是放大与缩小的分界点？', frontBody: 'u = 2f 时成什么像？', backTitle: '对：2f 分大小', backBody: 'u = 2f 时 v = 2f，成倒立、等大的实像；u > 2f 缩小、f < u < 2f 放大，所以 u = 2f 是分界点。', accent: C.flameSoft, backTheme: 'cool' },
  ];
  const flipCards = mistakeCards.map((card, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const node = flip({
      id: `ext25-flip${index + 1}`, name: `易错翻卡 ${index + 1} · ${card.frontTitle}`, x: 120 + col * 420, y: 250 + row * 280, width: 400, height: 260, radius: 20,
      titleSize: 22, bodySize: 17, hint: '点击翻面看辨析', shadow: cardShadow,
      front: { title: card.frontTitle, body: card.frontBody, background: '#13243D', color: C.text, accent: card.accent },
      back: card.backTheme === 'warm'
        ? { title: card.backTitle, body: card.backBody, background: '#3B2A1D', color: '#FFF6EC', accent: C.amber }
        : { title: card.backTitle, body: card.backBody, background: '#12353A', color: '#F0FFFD', accent: C.cyanLight },
    });
    interact(node, 'click', [act.audio('opt-asset-chime', false)]);
    return node;
  });

  const avoidStrip = group(
    [
      panelBg('ext25-avoid-bg', '避坑口诀底板', 0, 0, 1680, 104, 22),
      icon({ id: 'ext25-avoid-icon', name: '避坑图标', x: 24, y: 26, width: 52, height: 52, icon: 'shield', color: C.amber, strokeWidth: 2 }),
      t({ id: 'ext25-avoid-title', name: '避坑口诀标题', x: 96, y: 12, width: 300, height: 30, text: '避坑口诀', style: { fontSize: 22, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext25-avoid-text', name: '避坑口诀正文', x: 96, y: 46, width: 1556, height: 44, text: '一倍焦距分虚实，二倍焦距分大小；实像异侧能承接，虚像同侧看不到；u = f 不成像。', style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext25-avoid', name: '避坑口诀条', x: 120, y: 810, width: 1680, height: 104 },
  );

  const { prev, next } = extNavButtons('ext25', '前往综合闯关', 270);
  const resetBtn = btn({
    id: 'ext25-reset', name: '全部翻回正面按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '全部翻回', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21 },
  });
  interact(resetBtn, 'click', [act.resetPage()]);
  const hint = navHint('ext25-navhint', 620, 800, '逐张点击翻卡看背面辨析；按 R 或点「全部翻回」把卡片翻回正面；按 H 看提示');
  const tip = extTip('ext25-tip', '先判断再翻面：正面是常见说法，背面是对错辨析，别被「看起来对」的表述骗了', C.flameSoft, 'warning');

  add(p, kick, num, title, lead, ...flipCards, avoidStrip, prev, next, resetBtn, hint, tip);

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext25-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext25-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  flipCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 70, duration: 340 });
  });
  animate(avoidStrip, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 2「易错清单」有 8 张翻卡，建议先让学生自己判断「对」还是「错」，再点击翻面看辨析。第 1 张：实像和虚像都能用光屏承接？错——只有实像能承接，虚像承接到；第 2 张：u = f 时成等大实像？错——u = f 不成像，是实像与虚像的分界点；第 3 张：凸透镜成的实像都是倒立的？对；第 4 张：照相机成放大的像？错——u > 2f 成倒立缩小的实像；第 5 张：物近像远像变大对实像成立？对；第 6 张：投影仪物距 u < f？错——投影仪 f < u < 2f；第 7 张：虚像与物在同侧？对；第 8 张：u = 2f 是放大与缩小的分界点？对。翻卡后可以请学生把「错」的几张改写成正确说法。最后齐读底部避坑口诀。点「全部翻回」或按 R 可以重新翻卡。',
    goal: '通过翻卡辨析，纠正对实像虚像、u = f、照相机与投影仪物距等常见误解，形成正确的判断依据。',
    points: [
      '实像能用光屏承接、与物异侧；虚像承接不到、与物同侧——这是判断实像与虚像的标准。',
      'u = f 不成像，是实像与虚像的分界点；u = 2f 成倒立等大的实像，是放大与缩小的分界点。',
      '照相机 u > 2f 成倒立缩小实像；投影仪 f < u < 2f 成倒立放大实像；放大镜 u < f 成正立放大虚像。',
      '成实像时物近像远像变大；实像都是倒立的，虚像都是正立、放大的。',
    ],
    question: '第 2 张卡片说「u = f 时成等大的实像」，错在哪里？',
    answer: 'u = f 时，从焦点发出的光经凸透镜折射后平行射出，不会会聚成像，光屏上承接不到像；u = f 是实像与虚像的分界点。',
    operation: '点击 8 张翻转卡片查看背面辨析（点击时播放提示音）；点击「全部翻回」或按 R 重建页面，把所有卡片翻回正面；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '易错点都清了，接下来进入综合闯关，用选择 + 填空检验真功夫。',
    board: '实像承接异侧、虚像同侧；u = f 不成像；u = 2f 分大小；物近像远像变大',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 26 综合闯关
function buildBossPage(): Page {
  const p = page('opt-boss', '综合闯关', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext26-kicker', '复盘与挑战 · 任务 3 · FINAL CHALLENGE', C.amber);
  const num = pageNum('ext26-num', '26 / 30');
  const title = pageTitle('ext26-title', '综合闯关：两题检验真功夫', 1400);
  const lead = t({
    id: 'ext26-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '完成情境选择题与规律填空题，再点底部「查看闯关结果」看看能不能拿满分',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const quizNode = quiz({
    id: 'ext26-quiz', name: '综合选择题 · 物近像远像变大', x: 120, y: 250, width: 840, height: 550,
    prefix: '综合闯关 · 选择题',
    question: '在探究凸透镜成像规律的实验中，蜡烛从远处逐渐靠近透镜（始终在焦点以外），光屏上的像会怎样变化？',
    options: [
      { id: 'ext26-opt-a', text: '像变小，像距也变小', correct: false },
      { id: 'ext26-opt-b', text: '像变大，像距也变大', correct: true },
      { id: 'ext26-opt-c', text: '像变大，像距变小', correct: false },
      { id: 'ext26-opt-d', text: '像的大小不变，像距变大', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'ext26_quiz',
    explanation: '成实像时「物近像远像变大」：物距减小，像距增大，像变大。',
    correctText: '回答正确！物近像远像变大。',
    wrongText: '再想想：成实像时物距减小，像距和像分别怎样变化？',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 26, radius: 20,
    },
    shadow: cardShadow,
  });

  const fillNode = fillBlank({
    id: 'ext26-fill', name: '综合填空题 · 规律口诀', x: 1000, y: 250, width: 800, height: 550,
    prefix: '综合闯关 · 填空题',
    question: '一倍焦距分____，二倍焦距分____；成实像时物近像远像____。',
    blanks: [
      { id: 'ext26-blank1', label: '第 1 空 · 一倍焦距分____', placeholder: '如：虚实', answers: ['虚实', '实虚'], width: 150 },
      { id: 'ext26-blank2', label: '第 2 空 · 二倍焦距分____', placeholder: '如：大小', answers: ['大小'], width: 150 },
      { id: 'ext26-blank3', label: '第 3 空 · 物近像远像____', placeholder: '如：变大', answers: ['变大'], width: 150 },
    ],
    explanation: '一倍焦距分虚实（u = f 不成像、u < f 成虚像），二倍焦距分大小（u = 2f 等大分界）；成实像时物近像远像变大。',
    correctText: '全部填对！口诀和规律都掌握了。',
    wrongText: '还有空没填对，想想「一倍焦距分虚实，二倍焦距分大小；物近像远像变大」。',
    variableName: 'ext26_fill',
    style: {
      questionColor: C.text, textColor: '#E4EEFB', cardBg: C.panel, cardBorder: C.panelLine,
      inputBg: '#0A1628', inputBorder: '#3B5B86', focusColor: C.amber, accent: C.amber,
      correctColor: C.green, wrongColor: C.red, fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: cardShadow,
  });

  const checkBtn = btn({
    id: 'ext26-check', name: '查看闯关结果按钮', x: 24, y: 26, width: 210, height: 52,
    label: '查看闯关结果', icon: 'trophy', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1E6F78', hoverBackground: '#2A8F99', textColor: '#F2FFFD', fontSize: 21, fontWeight: 600, radius: 14, borderColor: C.cyan, borderWidth: 2, paddingX: 16 },
  });
  interact(checkBtn, 'click', [
    act.hide('ext26-ok', 'fade'),
    act.hide('ext26-retry', 'fade'),
    act.wait(250),
    act.branch(when('ext26_quiz', 'eq', 'correct'), [
      act.branch(when('ext26_fill', 'eq', '1'), [
        act.show('ext26-ok', 'pop'),
        act.show('ext26-sparkles', 'none'),
        act.audio('opt-asset-success', false),
      ], [
        act.show('ext26-retry', 'rise'),
        act.audio('opt-asset-alert', false),
      ]),
    ], [
      act.show('ext26-retry', 'rise'),
      act.audio('opt-asset-alert', false),
    ]),
  ]);
  const resultPanel = group(
    [
      panelBg('ext26-result-bg', '闯关结果底板', 0, 0, 1680, 104, 22),
      checkBtn,
      t({ id: 'ext26-ok', name: '全对反馈（初始隐藏）', x: 260, y: 26, width: 1380, height: 52, text: '两题全对！成像规律你已经掌握得很扎实，可以挑战摄影任务了。', style: { fontSize: 23, fontWeight: 700, color: C.green, valign: 'middle', wrap: false }, visible: false }),
      t({ id: 'ext26-retry', name: '待巩固反馈（初始隐藏）', x: 260, y: 26, width: 1380, height: 52, text: '还有题没做对：回看第 24 页知识地图和第 25 页易错清单，再来一次！', style: { fontSize: 23, fontWeight: 700, color: '#FFB347', valign: 'middle', wrap: false }, visible: false }),
    ],
    { id: 'ext26-result', name: '闯关结果面板', x: 120, y: 818, width: 1680, height: 104 },
  );

  const { prev, next } = extNavButtons('ext26', '前往摄影任务', 270);
  const resetBtn = btn({
    id: 'ext26-reset', name: '重置本页按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(resetBtn, 'click', [act.setVar('ext26_quiz', '0'), act.setVar('ext26_fill', '0'), act.resetPage()]);
  const hint = navHint('ext26-navhint', 620, 800, '先答选择题、填三空并提交，再点「查看闯关结果」；按 H 看提示');
  const tip = extTip('ext26-tip', '选择题考「物近像远像变大」，填空题考规律口诀，答完都点「提交检查」', C.amber, 'target');
  const sparkles = effect({
    id: 'ext26-sparkles', name: '满分星光特效', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.amber, C.cyanLight, C.text, C.flameSoft], count: 48, speed: 1, size: 1.05, loop: false, autoPlay: false,
  });
  sparkles.visible = false;

  add(p, kick, num, title, lead, quizNode, fillNode, resultPanel, prev, next, resetBtn, hint, tip, sparkles);

  interact(p, 'pageEnter', [act.setVar('ext26_quiz', '0'), act.setVar('ext26_fill', '0')]);
  interact(p, 'keyDown', [act.toggle('ext26-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext26-tip', 'fade'), act.hide('ext26-ok', 'fade'), act.hide('ext26-retry', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(quizNode, 'slideInLeft', { duration: 460 });
  animate(fillNode, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(resultPanel, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 3「综合闯关」：左边选择题问——蜡烛从远处逐渐靠近透镜（始终在焦点以外），光屏上的像会怎样变化？正确答案是 B「像变大，像距也变大」，也就是「物近像远像变大」。右边填空题考规律口诀：一倍焦距分虚实，二倍焦距分大小；成实像时物近像远像变大。两道题都完成后，点击底部「查看闯关结果」：选择题变量 ext26_quiz 为 correct 且填空题变量 ext26_fill 为 1 时，显示全对反馈并放出星光；否则提示回看第 24 页知识地图和第 25 页易错清单。点「重置本页」可清空答案再试一次。',
    goal: '用一道情境选择题和一道规律填空题，综合检验对凸透镜成像动态变化与口诀的掌握情况。',
    points: [
      '选择题：成实像时蜡烛靠近透镜（仍在焦点外），像距变大、像变大——物近像远像变大。',
      '填空题：一倍焦距分虚实，二倍焦距分大小，物近像远像变大。',
      '「查看闯关结果」同时判断 ext26_quiz 与 ext26_fill 变量：都对显示全对反馈并播放星光，否则提示回看第 24、25 页。',
      '第 2 空「大小」与第 3 空「变大」要与口诀写法一致，注意书写规范。',
    ],
    question: '蜡烛靠近透镜时，像距变大，为什么像也会变大？',
    answer: '像距变大意味着像离光心更远，在物距变小的同时放大率 v/u 增大，所以像变大，这就是「物近像远像变大」。',
    operation: '在「综合闯关 · 选择题」点击选项（即时判定）写入 ext26_quiz；在「综合闯关 · 填空题」填写三空后点「提交检查」写入 ext26_fill；点击「查看闯关结果」执行嵌套条件分支：两题都对显示全对反馈并播放星光特效，否则显示待巩固反馈；点击「重置本页」清空变量并重建页面；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起反馈与提示并停止音频。',
    transition: '两题都过关！接下来把规律用到手机摄影里，看看镜头怎么「选」。',
    board: '物近像远像变大；一倍焦距分虚实，二倍焦距分大小',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 27 摄影任务 · 镜头选择
function buildPhotoPage(): Page {
  const p = page('opt-photo', '摄影任务 · 镜头选择', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext27-kicker', '复盘与挑战 · 任务 4 · PHOTO', C.flameSoft);
  const num = pageNum('ext27-num', '27 / 30');
  const title = pageTitle('ext27-title', '摄影任务：为拍摄场景选对镜头', 1400);
  const lead = t({
    id: 'ext27-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '点击手机三颗镜头上的光点，认识不同焦距的成像特点，再完成右侧摄影选择题',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const phoneChildren: SceneNode[] = [
    panelBg('ext27-phone-bg', '手机镜头底板', 0, 0, 880, 540, 26),
    t({ id: 'ext27-phone-title', name: '手机镜头卡片标题', x: 28, y: 16, width: 600, height: 34, text: '手机后置三摄 · 它们都是凸透镜组', style: { fontSize: 24, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
    t({ id: 'ext27-phone-sub', name: '手机镜头卡片提示', x: 28, y: 52, width: 600, height: 26, text: '点击镜头上的光点，看看不同焦距的成像特点', style: { fontSize: 18, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false } }),
    shape('roundRect', { id: 'ext27-body', name: '手机机身', x: 280, y: 84, width: 320, height: 400, radius: 44, fill: { type: 'linear', color: '#1B2D48', color2: '#122038', angle: 145, opacity: 1 }, stroke: { color: '#3B5B86', width: 2 }, shadow: cardShadow }),
    shape('roundRect', { id: 'ext27-module', name: '镜头模组', x: 296, y: 100, width: 164, height: 164, radius: 28, fill: { type: 'solid', color: '#0E1A2E' }, stroke: { color: '#2B4A73', width: 1.5 } }),
    shape('ellipse', { id: 'ext27-lens-wide', name: '超广角镜头', x: 310, y: 114, width: 62, height: 62, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 2 } }),
    shape('ellipse', { id: 'ext27-lens-wide-in', name: '超广角镜片', x: 326, y: 130, width: 30, height: 30, fill: { type: 'solid', color: '#0C1728' } }),
    shape('ellipse', { id: 'ext27-lens-main', name: '主摄镜头', x: 382, y: 114, width: 62, height: 62, fill: { type: 'linear', color: '#B8FFF5', color2: '#2BA79A', angle: 90, opacity: 0.92 }, stroke: { color: '#E4FFFB', width: 2 } }),
    shape('ellipse', { id: 'ext27-lens-main-in', name: '主摄镜片', x: 398, y: 130, width: 30, height: 30, fill: { type: 'solid', color: '#0C1728' } }),
    shape('ellipse', { id: 'ext27-lens-tele', name: '长焦镜头', x: 346, y: 188, width: 62, height: 62, fill: { type: 'linear', color: '#FFE08A', color2: '#FF8A3D', angle: 90, opacity: 0.92 }, stroke: { color: '#FFF3D6', width: 2 } }),
    shape('ellipse', { id: 'ext27-lens-tele-in', name: '长焦镜片', x: 362, y: 204, width: 30, height: 30, fill: { type: 'solid', color: '#1A1208' } }),
    shape('ellipse', { id: 'ext27-flash', name: '闪光灯', x: 474, y: 112, width: 26, height: 26, fill: { type: 'solid', color: '#FFE08A', opacity: 0.8 } }),
    t({ id: 'ext27-body-label', name: '机身说明', x: 296, y: 396, width: 288, height: 56, text: '三颗镜头焦距不同，视角不同；被拍景物 u > 2f，都成倒立、缩小的实像。', style: { fontSize: 17, fontWeight: 500, color: C.textSoft, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true } }),
    t({ id: 'ext27-phone-note', name: '手机成像结论', x: 28, y: 490, width: 824, height: 32, text: '无论广角还是长焦，只要 u > 2f，传感器上都是倒立、缩小的实像。', style: { fontSize: 19, fontWeight: 600, color: C.cyanLight, align: 'center', valign: 'middle', wrap: false } }),
  ];
  const hsWide = spot('ext27-hs-wide', '热点 · 超广角镜头', 313, 117, '超广角', '超广角镜头：焦距短、视角广，能装下更多景物。被拍景物仍然 u > 2f，成倒立、缩小的实像。', 'left', C.cyan, 360);
  const hsMain = spot('ext27-hs-main', '热点 · 主摄镜头', 385, 117, '主摄', '主摄镜头：常用 1x 焦段，由多片凸透镜组成镜组。景物 u > 2f 时在传感器上成倒立、缩小的实像。', 'top', C.amber, 360);
  const hsTele = spot('ext27-hs-tele', '热点 · 长焦镜头', 349, 191, '长焦', '长焦镜头：焦距较长、视角较窄，主体在画面里更大。它仍然成倒立、缩小的实像，只是像距调节范围不同。', 'right', C.flameSoft, 360);
  phoneChildren.push(hsWide, hsMain, hsTele);
  const phoneCard = group(phoneChildren, { id: 'ext27-phone', name: '手机三摄导览卡片', x: 120, y: 250, width: 880, height: 540 });

  const quizNode = quiz({
    id: 'ext27-quiz', name: '摄影选择题 · 手机拍远景', x: 1040, y: 250, width: 760, height: 540,
    prefix: '摄影任务 · 选择题',
    question: '用手机给远处的山拍照，景物到镜头的距离远大于 2f，传感器上得到的像应是？',
    options: [
      { id: 'ext27-opt-a', text: '倒立、缩小的实像', correct: true },
      { id: 'ext27-opt-b', text: '倒立、放大的实像', correct: false },
      { id: 'ext27-opt-c', text: '正立、缩小的虚像', correct: false },
      { id: 'ext27-opt-d', text: '正立、放大的虚像', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'ext27_quiz',
    explanation: '手机镜头是凸透镜组，远景物距 u > 2f，成倒立、缩小的实像，由传感器承接；手机系统显示照片时会把画面转正。',
    correctText: '回答正确！u > 2f 成倒立、缩小的实像。',
    wrongText: '再想想：照相机和手机镜头拍远景，对应哪个物距区间？',
    style: {
      questionColor: C.text, textColor: '#E1ECFA', cardBg: C.panel, cardBorder: C.panelLine,
      optionBg: '#142640', optionHoverBg: '#1B3354', accent: C.amber, correctColor: C.green, wrongColor: C.red,
      fontSize: 20, questionSize: 26, radius: 20,
    },
    shadow: cardShadow,
  });

  const strip = group(
    [
      panelBg('ext27-strip-bg', '镜头贴士底板', 0, 0, 1680, 100, 22),
      icon({ id: 'ext27-strip-icon', name: '镜头贴士图标', x: 24, y: 24, width: 52, height: 52, icon: 'image', color: C.amber, strokeWidth: 2 }),
      t({ id: 'ext27-strip-title', name: '镜头贴士标题', x: 92, y: 12, width: 240, height: 30, text: '镜头小贴士', style: { fontSize: 22, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false } }),
      t({ id: 'ext27-strip-text', name: '镜头贴士正文', x: 92, y: 46, width: 1560, height: 44, text: '长焦：焦距长、视角窄，主体更大 ｜ 广角：焦距短、视角广，景物更多 ｜ 微距：物距在 f 与 2f 之间，成倒立、放大的实像', style: { fontSize: 21, fontWeight: 500, color: C.textSoft, valign: 'middle', wrap: false } }),
    ],
    { id: 'ext27-strip', name: '镜头小贴士条', x: 120, y: 810, width: 1680, height: 100 },
  );

  const { prev, next } = extNavButtons('ext27', '前往课后探究', 270);
  const hint = navHint('ext27-navhint', 620, 860, '点击手机镜头上的光点看不同焦距特点，再完成右侧选择题；按 H 看提示');
  const tip = extTip('ext27-tip', '手机镜头都是凸透镜组：拍远景 u > 2f，成倒立、缩小的实像', C.flameSoft, 'smartphone');

  add(p, kick, num, title, lead, phoneCard, quizNode, strip, prev, next, hint, tip);

  interact(p, 'pageEnter', [act.setVar('ext27_quiz', '0')]);
  interact(p, 'keyDown', [act.toggle('ext27-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext27-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(phoneCard, 'zoomIn', { duration: 460 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(strip, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 4「摄影任务」：手机背面通常有三颗镜头——超广角、主摄和长焦，它们都是由几片凸透镜组成的镜组，只是焦距不同：超广角焦距短、视角广，能装下更多景物；主摄是常用的 1x 焦段；长焦焦距长、视角窄，能让主体在画面里更大。不管哪一颗镜头，只要被拍景物在 2f 以外（u > 2f），传感器上得到的都是倒立、缩小的实像；手机显示照片时会把画面转正，所以我们看到的是正立的画面。点镜头上的三个光点可以看详细说明。右侧选择题：用手机给远处的山拍照，景物远大于 2f，传感器上得到的是「倒立、缩小的实像」（选项 A）。底部小贴士补充了长焦、广角以及微距的特点：微距拍摄时物距在 f 与 2f 之间，成倒立、放大的实像。',
    goal: '用手机摄影的情境理解物距大于 2f 时成倒立缩小实像的规律，并了解不同焦距镜头的视角差异。',
    points: [
      '手机三摄都是凸透镜组：超广角焦距短视角广，主摄 1x，长焦焦距长视角窄。',
      '拍远景时 u > 2f，传感器上成倒立、缩小的实像，系统显示时转正。',
      '微距镜头物距在 f 与 2f 之间，成倒立、放大的实像，v > 2f。',
      '像的大小由物距决定：物近像远像变大，与镜头焦距的长短共同影响视角。',
    ],
    question: '同一台手机，用主摄和长焦拍同一座远处的山，为什么长焦拍到的山更大？',
    answer: '长焦焦距更长、视角更窄，相当于把局部放大；两者在传感器上成的仍是倒立、缩小的实像，只是长焦对应的像距与焦距组合让视角变小、主体更大。',
    operation: '点击「手机三摄」上的 3 个热点查看超广角、主摄、长焦的说明；在右侧选择题中点击选项（即时判定）写入 ext27_quiz；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '摄影之后，留三个有趣的课后探究任务给大家，回家动手试一试。',
    board: '手机镜头：u > 2f 成倒立缩小实像；超广角视角广，长焦视角窄；微距 f < u < 2f 成放大实像',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 28 课后探究 · 项目式任务
function buildProjectPage(): Page {
  const p = page('opt-project', '课后探究 · 项目任务', { type: 'gradient', color: '#0C1628', color2: '#111C30', angle: 155 });

  const kick = kicker('ext28-kicker', '复盘与挑战 · 任务 5 · PROJECT', C.cyan);
  const num = pageNum('ext28-num', '28 / 30');
  const title = pageTitle('ext28-title', '课后探究：把光学带回生活', 1400);
  const lead = t({
    id: 'ext28-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '三张任务卡任选其一：点击翻面看步骤与安全提示，再在下方选一个你最想做的任务',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const projects = [
    {
      key: 'ext28-proj1', accent: C.cyan, frontTitle: '任务 1 · 自制水滴放大镜', frontBody: '用玻璃板上的水滴当透镜，透过它看报纸上的小字，会发生什么？',
      backTitle: '步骤与思考', backBody: '① 在干净玻璃板上滴一滴水；② 透过水滴看近处的字；③ 慢慢改变水滴与字的距离，观察像的大小变化。\n思考：水滴相当于什么透镜？看到的是实像还是虚像？',
      theme: 'cool',
    },
    {
      key: 'ext28-proj2', accent: C.amber, frontTitle: '任务 2 · 测量凸透镜的焦距', frontBody: '用太阳光或平行光源，测出放大镜的焦距 f，并记录数据。',
      backTitle: '步骤与安全', backBody: '① 让平行光正对透镜；② 移动光屏到光斑最小最亮；③ 量出光斑到透镜中心的距离，就是焦距 f。\n安全提示：不要用眼睛直视太阳或激光！',
      theme: 'warm',
    },
    {
      key: 'ext28-proj3', accent: C.flameSoft, frontTitle: '任务 3 · 家庭相机小调查', frontBody: '找找家里的相机、手机、投影仪、放大镜，记录它们用了几片透镜、成什么像。',
      backTitle: '步骤与展示', backBody: '① 找出家中的光学器件；② 记录物距区间与像的性质（大致）；③ 画一张「器件 — 成像 — 应用」对照表，下节课分享。',
      theme: 'cool',
    },
  ];
  const flipCards = projects.map((proj, index) => {
    const node = flip({
      id: proj.key, name: `课后探究翻卡 ${index + 1} · ${proj.frontTitle}`, x: 120 + index * 540, y: 250, width: 520, height: 420, radius: 22,
      titleSize: 26, bodySize: 19, hint: '点击翻面看任务步骤', shadow: cardShadow,
      front: { title: proj.frontTitle, body: proj.frontBody, background: '#13243D', color: C.text, accent: proj.accent },
      back: proj.theme === 'warm'
        ? { title: proj.backTitle, body: proj.backBody, background: '#3B2A1D', color: '#FFF6EC', accent: C.amber }
        : { title: proj.backTitle, body: proj.backBody, background: '#12353A', color: '#F0FFFD', accent: C.cyanLight },
    });
    interact(node, 'click', [act.audio('opt-asset-chime', false)]);
    return node;
  });

  const choiceText = t({
    id: 'ext28-choice', name: '当前选择动态文本', x: 24, y: 128, width: 1100, height: 48, text: '当前选择：{{ext28_choice}}',
    style: { fontSize: 26, fontWeight: 700, color: C.amber, valign: 'middle', wrap: false },
  });
  const chooseBtn1 = btn({
    id: 'ext28-choose-1', name: '选择任务 1 按钮', x: 24, y: 64, width: 300, height: 54,
    label: '我选任务 1', icon: 'check', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...miniStyle('#1E6F78', '#2A8F99', C.cyan), fontSize: 21, radius: 27 },
  });
  const chooseBtn2 = btn({
    id: 'ext28-choose-2', name: '选择任务 2 按钮', x: 344, y: 64, width: 300, height: 54,
    label: '我选任务 2', icon: 'check', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...miniStyle('#7A5A16', '#96701F', C.amber), fontSize: 21, radius: 27 },
  });
  const chooseBtn3 = btn({
    id: 'ext28-choose-3', name: '选择任务 3 按钮', x: 664, y: 64, width: 300, height: 54,
    label: '我选任务 3', icon: 'check', iconPosition: 'left', hoverEffect: 'glow',
    style: { ...miniStyle('#8A4A2A', '#A85B34', C.flameSoft), fontSize: 21, radius: 27 },
  });
  const chooseActions = (label: string): Action[] => [
    act.setVar('ext28_choice', label),
    act.show('ext28-check', 'pop'),
    act.audio('opt-asset-chime', false),
  ];
  interact(chooseBtn1, 'click', chooseActions('任务 1 · 自制水滴放大镜'));
  interact(chooseBtn2, 'click', chooseActions('任务 2 · 测量凸透镜的焦距'));
  interact(chooseBtn3, 'click', chooseActions('任务 3 · 家庭相机小调查'));

  const pickPanel = group(
    [
      panelBg('ext28-pick-bg', '任务选择底板', 0, 0, 1680, 200, 24),
      t({ id: 'ext28-pick-title', name: '任务选择标题', x: 24, y: 14, width: 500, height: 34, text: '选择一个你最想做的任务', style: { fontSize: 24, fontWeight: 700, color: C.text, valign: 'middle', wrap: false } }),
      chooseBtn1,
      chooseBtn2,
      chooseBtn3,
      icon({ id: 'ext28-check', name: '已选择标记（初始隐藏）', x: 1000, y: 68, width: 46, height: 46, icon: 'check', color: C.green, strokeWidth: 2.6, background: { type: 'solid', color: '#143B2F' }, radius: 23, visible: false }),
      choiceText,
      t({ id: 'ext28-pick-note', name: '任务选择提示', x: 1000, y: 126, width: 656, height: 50, text: '选好后把任务记在作业本上，下节课带来你的发现与数据。', style: { fontSize: 19, fontWeight: 400, color: C.textMuted, valign: 'middle', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'ext28-pick', name: '任务选择面板', x: 120, y: 700, width: 1680, height: 200 },
  );

  const { prev, next } = extNavButtons('ext28', '前往收获盘点', 270);
  const hint = navHint('ext28-navhint', 620, 860, '点击三张任务卡翻面看步骤，再在下方选择一个任务；按 H 看提示');
  const tip = extTip('ext28-tip', '水滴相当于凸透镜，透过它看字看到的是正立、放大的虚像；测焦距时切勿直视太阳', C.cyan, 'flask');

  add(p, kick, num, title, lead, ...flipCards, pickPanel, prev, next, hint, tip);

  interact(p, 'pageEnter', [act.setVar('ext28_choice', '尚未选择')]);
  interact(p, 'keyDown', [act.toggle('ext28-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext28-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  flipCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 80, duration: 380 });
  });
  animate(pickPanel, 'riseIn', { duration: 400 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 5「课后探究」给大家留了三个项目式小任务，点击卡片可以翻面看步骤与安全提示。任务 1「自制水滴放大镜」：在干净玻璃板上滴一滴水，透过它看近处的字，再慢慢改变水滴与字的距离，观察像的大小变化——水滴相当于一个凸透镜，透过它看到的是正立、放大的虚像。任务 2「测量凸透镜的焦距」：让平行光（太阳光或平行光源）正对透镜，移动光屏到光斑最小最亮，量出光斑到透镜中心的距离就是焦距 f；特别注意不能用眼睛直视太阳或激光。任务 3「家庭相机小调查」：找出家里的相机、手机、投影仪、放大镜，记录它们用了什么透镜、成什么像，画一张「器件—成像—应用」对照表下节课分享。听完后请学生用下方三个按钮选一个最想做的任务，屏幕会显示「当前选择」并亮起对勾。',
    goal: '布置三个可操作的课后项目式任务，让学生在动手实践中巩固凸透镜成像规律并培养安全意识。',
    points: [
      '任务 1 水滴放大镜：水滴相当于凸透镜，看到正立、放大的虚像；改变距离观察像的大小变化。',
      '任务 2 测焦距：平行光正对透镜，光斑最小最亮处到透镜中心的距离为焦距 f；不要直视太阳或激光。',
      '任务 3 家庭相机调查：记录器件的透镜类型、物距区间、像的性质，制作「器件—成像—应用」对照表。',
      '点击「我选任务 1 / 2 / 3」按钮写入 ext28_choice 并更新「当前选择」动态文本。',
    ],
    question: '为什么水滴能当放大镜使用？它成的像能用光屏承接吗？',
    answer: '水滴中间厚、边缘薄，相当于凸透镜；把字放在焦距以内时成正立、放大的虚像，虚像不能用光屏承接，只能用眼睛透过水滴观察。',
    operation: '点击三张课后探究翻转卡片查看背面步骤与安全提示（点击时播放提示音）；点击「我选任务 1 / 2 / 3」按钮写入变量 ext28_choice、显示对勾标记并更新「当前选择」动态文本；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '探究任务选好了！最后来一次收获盘点，为这一课画上圆满的句号。',
    board: '课后三选一：水滴放大镜 · 测焦距 · 家庭相机调查',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展 29 收获盘点 · 学习成果
function buildHarvestPage(): Page {
  const p = page('opt-harvest', '收获盘点 · 学习成果', { type: 'gradient', color: '#0B1527', color2: '#101C30', angle: 150 });

  const kick = kicker('ext29-kicker', '复盘与挑战 · 任务 6 · HARVEST', C.amberLight);
  const num = pageNum('ext29-num', '29 / 30');
  const title = pageTitle('ext29-title', '收获盘点：为你的光路成长点赞', 1400);
  const lead = t({
    id: 'ext29-lead', name: '页面引导语', x: 122, y: 196, width: 960, height: 34,
    text: '勾选你已掌握的能力，集齐 6 项会弹出通关提示；最后点下方「完成本课」进入课堂小结',
    style: { fontSize: 21, fontWeight: 500, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const skills = [
    { key: 'ext29-item1', icon: 'zap', accent: C.amber, title: '我能说出三条特殊光线', desc: '平行主光轴的光过焦点、过光心的方向不变、过焦点的平行射出' },
    { key: 'ext29-item2', icon: 'eye', accent: C.cyan, title: '我能区分实像与虚像', desc: '实像异侧可承接，虚像同侧承接不到' },
    { key: 'ext29-item3', icon: 'target', accent: C.flameSoft, title: '我能判断四个物距区间的像', desc: 'u > 2f、u = 2f、f < u < 2f、u < f 的性质与应用' },
    { key: 'ext29-item4', icon: 'edit', accent: C.cyanLight, title: '我会用 1/f = 1/u + 1/v 计算', desc: 'f = 10 cm 时 u = 30 → v = 15；u = 15 → v = 30' },
    { key: 'ext29-item5', icon: 'flask', accent: C.green, title: '我能分析实验误差', desc: '共轴、清晰、垂直、多次测量取平均' },
    { key: 'ext29-item6', icon: 'globe', accent: C.amberLight, title: '我知道三个生活应用', desc: '照相机、投影仪、放大镜，还有眼睛与仪器' },
  ];
  const skillGroups = skills.map((skill, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const flagVar = `ext29_f${index + 1}`;
    const checkId = `${skill.key}-check`;
    const markBtn = btn({
      id: `${skill.key}-btn`, name: '标记已掌握按钮', x: 596, y: 46, width: 170, height: 56,
      label: '已掌握', icon: 'check', iconPosition: 'left', hoverEffect: 'glow',
      style: { ...miniStyle('#1E6F78', '#2A8F99', skill.accent), fontSize: 21, radius: 28 },
    });
    interact(markBtn, 'click', [
      act.branch(when(flagVar, 'eq', '0'), [
        act.setVar(flagVar, '1'),
        act.addVar('ext29_count', '1'),
        act.show(checkId, 'pop'),
        act.audio('opt-asset-chime', false),
        act.branch(when('ext29_count', 'gte', '6'), [
          act.show('ext29-banner', 'pop'),
          act.show('ext29-confetti', 'none'),
          act.audio('opt-asset-success', false),
        ], []),
      ], []),
    ]);
    return group(
      [
        shape('roundRect', { id: `${skill.key}-bg`, name: '能力卡片底板', x: 0, y: 0, width: 810, height: 150, radius: 22, fill: { type: 'linear', color: '#13243D', color2: '#0F1C31', angle: 145, opacity: 1 }, stroke: { color: C.lineSoft, width: 1.5 }, shadow: cardShadow }),
        icon({ id: `${skill.key}-icon`, name: '能力图标', x: 24, y: 28, width: 56, height: 56, icon: skill.icon, color: skill.accent, strokeWidth: 2, background: { type: 'solid', color: '#1C3352' }, radius: 14 }),
        t({ id: `${skill.key}-title`, name: '能力标题', x: 96, y: 22, width: 490, height: 40, text: skill.title, style: { fontSize: 26, fontWeight: 700, color: C.text, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${skill.key}-desc`, name: '能力说明', x: 96, y: 66, width: 490, height: 36, text: skill.desc, style: { fontSize: 18, fontWeight: 400, color: C.textSoft, valign: 'middle', wrap: false } }),
        icon({ id: checkId, name: '已掌握标记（初始隐藏）', x: 760, y: 14, width: 34, height: 34, icon: 'check', color: C.green, strokeWidth: 2.6, background: { type: 'solid', color: '#143B2F' }, radius: 17, visible: false }),
        markBtn,
      ],
      { id: skill.key, name: `能力自查卡 ${index + 1} · ${skill.title}`, x: col === 0 ? 120 : 960, y: 250 + row * 170, width: 810, height: 150 },
    );
  });

  const countText = t({
    id: 'ext29-count', name: '已掌握能力动态文本', x: 120, y: 770, width: 640, height: 56, text: '已掌握 {{ext29_count}} / 6 项',
    style: { fontSize: 38, fontWeight: 800, color: C.amber, valign: 'middle', wrap: false },
  });
  const harvestHint = t({
    id: 'ext29-hint', name: '盘点提示', x: 120, y: 834, width: 780, height: 40, text: '每勾选一项能力就会亮起一个对勾；全部集齐会弹出通关提示。',
    style: { fontSize: 19, fontWeight: 400, color: C.textMuted, valign: 'middle', wrap: false },
  });

  const goBtn = btn({
    id: 'ext29-go', name: '进入课堂小结按钮', x: 512, y: 86, width: 274, height: 46,
    label: '进入课堂小结', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { ...miniStyle('#1E6F78', '#2A8F99', C.cyan), fontSize: 20, radius: 23 },
  });
  interact(goBtn, 'click', [act.goto('opt-summary')]);

  const banner = group(
    [
      shape('roundRect', { id: 'ext29-banner-bg', name: '全掌握横幅底板', x: 0, y: 0, width: 810, height: 150, radius: 22, fill: { type: 'linear', color: '#17493A', color2: '#0F3329', angle: 145, opacity: 1 }, stroke: { color: C.green, width: 1.5 } }),
      icon({ id: 'ext29-banner-icon', name: '全掌握图标', x: 24, y: 42, width: 62, height: 62, icon: 'trophy', color: C.green, strokeWidth: 2 }),
      t({ id: 'ext29-banner-title', name: '全掌握标题', x: 102, y: 18, width: 396, height: 42, text: '6 项全部掌握！', style: { fontSize: 28, fontWeight: 700, color: C.green, valign: 'middle', wrap: false } }),
      t({ id: 'ext29-banner-sub', name: '全掌握副文字', x: 102, y: 58, width: 396, height: 30, text: '你已经是了不起的光学小达人', style: { fontSize: 19, fontWeight: 500, color: C.cyanLight, valign: 'middle', wrap: false } }),
      goBtn,
    ],
    { id: 'ext29-banner', name: '全掌握横幅（初始隐藏）', x: 960, y: 770, width: 810, height: 150, visible: false },
  );

  const resetBtn = btn({
    id: 'ext29-reset', name: '重新盘点按钮', x: 1580, y: 930, width: 220, height: 64,
    label: '重新盘点', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  const resetHarvest = (): Action[] => [
    act.setVar('ext29_count', '0'),
    act.setVar('ext29_f1', '0'),
    act.setVar('ext29_f2', '0'),
    act.setVar('ext29_f3', '0'),
    act.setVar('ext29_f4', '0'),
    act.setVar('ext29_f5', '0'),
    act.setVar('ext29_f6', '0'),
  ];
  interact(resetBtn, 'click', [...resetHarvest(), act.resetPage()]);

  const { prev, next } = extNavButtons('ext29', '完成本课 · 进入小结', 300);
  const hint = navHint('ext29-navhint', 660, 760, '逐项点「已掌握」勾选能力，集齐 6 项即弹出通关提示；按 H 看提示，按 R 重新盘点');
  const tip = extTip('ext29-tip', '如实勾选：还没掌握的能力记下来，课后重点看第 24 页知识地图与第 25 页易错清单', C.amberLight, 'trophy');
  const confetti = effect({
    id: 'ext29-confetti', name: '全掌握庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.amber, C.cyan, C.flame, C.text], count: 52, speed: 1, size: 1, loop: false, autoPlay: false,
  });
  confetti.visible = false;

  add(p, kick, num, title, lead, ...skillGroups, countText, harvestHint, banner, prev, next, resetBtn, hint, tip, confetti);

  interact(p, 'pageEnter', resetHarvest());
  interact(p, 'keyDown', [...resetHarvest(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.toggle('ext29-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext29-tip', 'fade'), act.stopAudio()]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 380 });
  animate(num, 'fadeIn', { duration: 300 });
  animate(title, 'riseIn', { duration: 440 });
  animate(lead, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  skillGroups.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: index === 0 ? 'withPrev' : 'afterPrev', delay: index === 0 ? 0 : 70, duration: 340 });
  });
  animate(countText, 'fadeIn', { duration: 340 });
  animate(harvestHint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(prev, 'riseIn', { duration: 320 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '任务 6「收获盘点」：请学生对照 6 张能力卡片，如实勾选自己已经掌握的能力，每点一次「已掌握」，对应卡片右上角会亮起绿色对勾，下方「已掌握 x / 6 项」实时更新，并播放提示音。六项能力分别是：能说出三条特殊光线；能区分实像与虚像；能判断四个物距区间的像；会用 1/f = 1/u + 1/v 计算；能分析实验误差；知道三个生活应用。集齐 6 项后会弹出「6 项全部掌握」的横幅并放出彩带，还可以点击「进入课堂小结」直接前往第 30 页。对于还没掌握的项目，教师要提醒学生课后重点复习第 24 页知识地图和第 25 页易错清单。点「重新盘点」或按 R 可以全部清零重新勾选。最后可以请学生给自己这一节课的表现点个赞，带着满满的成就感进入课堂小结。',
    goal: '引导学生自我评价本课的学习成果，明确已掌握与待巩固的能力，并以积极的情感体验结束本课的学习。',
    points: [
      '六项能力自查：三条特殊光线、实像与虚像、四个物距区间、成像公式计算、误差分析、生活应用。',
      '每勾选一项会亮起绿色对勾并播放提示音，下方「已掌握 x / 6 项」实时更新。',
      '集齐 6 项后弹出「6 项全部掌握」横幅、彩带与「进入课堂小结」按钮；未掌握的能力课后重点回看第 24、25 页。',
      '点击「重新盘点」或按 R 可清空勾选，重新自我评价。',
    ],
    question: '还有哪一项能力你觉得需要再练一练？打算怎么练？',
    answer: '参考答案：例如成像公式计算不熟练，可以重做第 14 页滑块寻像；实像虚像容易混，可以重看第 25 页易错清单的第 1、7 张翻卡。',
    operation: '点击六张能力卡片上的「已掌握」按钮：首次点击写入对应标记变量（ext29_f1 ~ ext29_f6）、ext29_count 累加 1、显示对勾标记并播放提示音，达到 6 项时显示全掌握横幅与彩带；点击横幅中的「进入课堂小结」跳转到第 30 页；点击「重新盘点」或按 R 重置变量并重建页面；点击「上一页 / 下一页」翻页；按 H 显示 / 隐藏提示，按 F 进入全屏，点击空白处收起提示并停止音频。',
    transition: '盘点完成！让我们用四张规律卡片和口诀，为整节课做一次课堂小结。',
    board: '六项自查：三条特殊光线 · 实像虚像 · 四个区间 · 成像公式 · 误差分析 · 生活应用',
  });
  return p;
}

/** 创建“探究凸透镜成像规律”教学课件模板项目（30 页，1920×1080） */
export function createOpticsLensTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildApparatusPage(),
    buildStepsPage(),
    buildConceptsPage(),
    buildInquiryPage(),
    buildDataPage(),
    buildErrorPage(),
    buildApplicationsPage(),
    buildEyePage(),
    buildQuizPage(),
    buildArcadeChapterPage(),
    buildMolePage(),
    buildQuickFirePage(),
    buildFocusPage(),
    buildStepGamePage(),
    buildOpsChapterPage(),
    buildFindErrorPage(),
    buildInstrumentsPage(),
    buildHistoryPage(),
    buildSortGamePage(),
    buildScenesPage(),
    buildCurvePage(),
    buildReviewChapterPage(),
    buildMapPage(),
    buildMistakesPage(),
    buildBossPage(),
    buildPhotoPage(),
    buildProjectPage(),
    buildHarvestPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '探究凸透镜成像规律',
    description: '初中物理光学互动课件：暗室光学风视觉，30 页覆盖光路图、器材热点、实验步骤条与安全排序、翻转卡片、滑块动态文本、条件分支、示例数据表格与折线图、误差分析与连线配对、生活应用标签页、眼睛与眼镜矫正模拟、填空与选择检测；扩展章节含光路敲数、60 秒快问快答、滑块寻像、步骤连点、实验室找错、光学仪器长廊、光学时空之旅、成像规律归类排序与配对、情境任务、像距变化曲线、知识地图、易错翻卡、综合闯关、摄影任务、课后探究与收获盘点，内嵌 SVG 图示与 WAV 提示音、粒子特效与彩带小结。',
    templateId: 'optics-lens',
    pages,
    variables: vars(
      ['u_cm', '15'],
      ['u_case', 'u > 2f'],
      ['quiz_score', '0'],
      ['blank_score', '0'],
      ['step_now', '0'],
      ['step_order', '0'],
      ['step_quiz', '0'],
      ['safety_done', 'false'],
      ['record_count', '0'],
      ['err_blank', '0'],
      ['err_match', '0'],
      ['eye_focus', '10'],
      ['eye_case', '正常 · 像落在视网膜上'],
      ['eye_match', '0'],
      ['eye_quiz', '0'],
      ['ext_mole_round', '1'],
      ['ext_mole_hits', '0'],
      ['ext_mole_target', '3'],
      ['ext_mole_q', 'f = 10 cm，2f ÷ f + 1 = ?'],
      ['ext13_round', '1'],
      ['ext13_score', '0'],
      ['ext13_q', 'u > 2f 时，凸透镜成倒立、缩小的实像。'],
      ['ext13_fb', '选一个答案开始挑战'],
      ['ext13_done', '0'],
      ['ext14_round', '1'],
      ['ext14_u', '30'],
      ['ext14_v', '24'],
      ['ext14_msg', '先算出理论像距，再拖动滑块把它对准。'],
      ['ext14_pass', '0'],
      ['ext14_hint', 'u = 30 cm（u > 2f）：像距应在 f 与 2f 之间，即 10 cm < v < 20 cm。'],
      ['ext15_step', '0'],
      ['ext15_err', '0'],
      ['ext15_seq', '已点亮：—'],
      ['ext17_found', '0'],
      ['ext17_msg', '点击左侧光点逐项排查，找出 3 处操作错误。'],
      ['ext17_f1', '0'],
      ['ext17_f2', '0'],
      ['ext17_f3', '0'],
      ['ext17_f4', '0'],
      ['ext17_f5', '0'],
      ['ext17_f6', '0'],
      ['ext19_step', '0'],
      ['ext20_sort', '0'],
      ['ext20_match', '0'],
      ['ext21_quiz', '0'],
      ['ext26_quiz', '0'],
      ['ext26_fill', '0'],
      ['ext27_quiz', '0'],
      ['ext28_choice', '尚未选择'],
      ['ext29_count', '0'],
      ['ext29_f1', '0'],
      ['ext29_f2', '0'],
      ['ext29_f3', '0'],
      ['ext29_f4', '0'],
      ['ext29_f5', '0'],
      ['ext29_f6', '0'],
    ),
    assets: [
      svgAsset({ id: 'opt-asset-bench', name: '光具座实验装置示意图.svg', svg: BENCH_SVG }),
      svgAsset({ id: 'opt-asset-eye', name: '眼睛与眼镜成像光路示意图.svg', svg: EYE_SVG }),
      chimeAsset({ id: 'opt-asset-chime', name: '课堂提示音.wav', variant: 'chime' }),
      chimeAsset({ id: 'opt-asset-success', name: '答对反馈音.wav', variant: 'success' }),
      chimeAsset({ id: 'opt-asset-alert', name: '安全提醒音.wav', variant: 'alert' }),
    ],
  });

  // 游戏化后处理：暗室光学实验室玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
    badges: [
      badge('badge-opt-rookie', '光路新手', '连续 2 题首次作答正确', 'lightbulb', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-opt-steps', '步骤达人', '3 题以上首答正确率 80%', 'list', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-opt-data', '数据记录员', '2 题无提示全对', 'edit', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-opt-inquiry', '探究能手', '累计表现分达到 400', 'search', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-opt-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-opt-tools', '仪器通', '经验等级达到 Lv.2', 'settings', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-opt-engineer', '光学工程师', '完成全部必答题', 'graduationCap', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-opt-1', '器材准备', 'opt-apparatus'),
      pathNode('lp-opt-2', '核心探究', 'opt-inquiry'),
      pathNode('lp-opt-3', '误差诊所', 'opt-error'),
      pathNode('lp-opt-4', '光路闯关', 'opt-arcade'),
      pathNode('lp-opt-5', '生活工程', 'opt-ops'),
      pathNode('lp-opt-6', '综合闯关', 'opt-boss'),
      pathNode('lp-opt-7', '课堂小结', 'opt-summary'),
    ],
    chapters: {
      'opt-steps': { index: '01', total: '07', title: '实验准备', subtitle: '器材、步骤与安全规范' },
      'opt-inquiry': { index: '02', total: '07', title: '核心探究', subtitle: '四区间成像与数据规律' },
      'opt-error': { index: '03', total: '07', title: '误差诊所', subtitle: '分析误差、规范记录' },
      'opt-quiz': { index: '04', total: '07', title: '结业考核', subtitle: '易错辨析与检测' },
      'opt-arcade': { index: '05', total: '07', title: '光路闯关', subtitle: '四关游戏巩固成像规律' },
      'opt-ops': { index: '06', total: '07', title: '生活与工程', subtitle: '从生活器件到光学科技' },
      'opt-review': { index: '07', total: '07', title: '复盘与挑战', subtitle: '六项任务收束全课' },
    },
    transitions: {
      'opt-apparatus': 'slideLeft',
      'opt-concepts': 'zoom',
      'opt-data': 'blinds',
      'opt-apps': 'slideUp',
      'opt-eye': 'flip',
      'opt-mole': 'zoom',
      'opt-quickfire': 'slideRight',
      'opt-focus': 'push',
      'opt-stepgame': 'wipe',
      'opt-finderr': 'slideDown',
      'opt-instruments': 'flip',
      'opt-history': 'cube',
      'opt-sortgame': 'blinds',
      'opt-scenes': 'slideUp',
      'opt-curve': 'circle',
      'opt-map': 'slideLeft',
      'opt-mistakes': 'slideUp',
      'opt-boss': 'zoom',
      'opt-photo': 'slideRight',
      'opt-project': 'cube',
      'opt-harvest': 'push',
    },
    goalCard: {
      title: '目标：通过光学工程师认证',
      points: ['通关四关小游戏', '理顺成像规律与公式', '解决生活与工程任务'],
      minutes: 71,
      rewardPreview: '光学工程师证书',
    },
    hook: { text: '蜡烛靠近透镜，屏幕上的像会怎么变？', x: 1020, y: 876, width: 720, height: 68 },
  });

  return project;
}
