/**
 * 内置模板：探究凸透镜成像规律
 * 暗室光学风教学课件：深蓝黑底 + 暖黄光线 + 青蓝玻璃透镜 + 橙色烛火。
 * 11 页结构：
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
 * 11 课堂小结：四条规律卡片、关键数值滚动、彩带特效与返回再探究。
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
/** 右上角页码（01 / 11） */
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

  const num = pageNum('opt-cv-num', '01 / 11');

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
    id: 'opt-cv-hint', name: '操作提示', x: 556, y: 18, width: 290, height: 36, text: '共 11 页 · 约 33 分钟',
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
    script: '同学们好！先看右侧暗室光路图：烛焰发出的三条特殊光线依次绘出，经凸透镜折射后会聚在光屏上，形成一个倒立、缩小的实像。今天我们就沿着这条光路，探究物距 u 变化时像的虚实、大小和正倒如何变化。本课共 11 页，大约 33 分钟：先认识器材与实验步骤，再建立概念、动手探究，随后分析数据与误差，最后走进生活应用、完成检测与小结。点击「开始实验」进入下一页；也可点击「全屏演示」或按 F 键全屏播放；点击「试听提示音」可以播放课堂提示音，双击它会切换到答对反馈音，点击「停止提示音」或点击画布空白处即可停止音频；把鼠标停在「开始实验」上会出现操作提示，点击透镜中央的光点可查看三条特殊光线的说明。',
    goal: '让学生明确本课探究主题「凸透镜成像规律」与学习路径，知道物距 u 是贯穿全课的核心变量。',
    points: [
      '三条特殊光线会聚成像：平行于主光轴的光线折射后过焦点，过光心的光线方向不变，过焦点的光线折射后平行于主光轴。',
      '本课共 11 页、约 33 分钟，学习路线为：器材与步骤 → 概念 → 核心探究 → 数据与误差 → 生活应用 → 眼睛与仪器 → 检测 → 小结。',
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
  const num = pageNum('opt-ap-num', '02 / 11');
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
  const num = pageNum('opt-st-num', '03 / 11');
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
  const num = pageNum('opt-c3-num', '04 / 11');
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
  const hint = navHint('opt-c3-navhint', 624, 780, '点击卡片翻面；试试显示 / 隐藏辅助光路；按 H 查看提示');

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
  const num = pageNum('opt-c4-num', '05 / 11');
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

  add(p, stageBg, lead, ...caseGroups, ...rangeButtons, controlPanel, autoTip, prev, next, hint);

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
  const num = pageNum('opt-c5-num', '06 / 11');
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
  const num = pageNum('opt-er-num', '07 / 11');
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
  const num = pageNum('opt-c6-num', '08 / 11');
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
  const num = pageNum('opt-ey-num', '09 / 11');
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
  const num = pageNum('opt-c7-num', '10 / 11');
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
  const num = pageNum('opt-sm-num', '11 / 11');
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

/** 创建“探究凸透镜成像规律”教学课件模板项目（11 页，1920×1080） */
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
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '探究凸透镜成像规律',
    description: '初中物理光学互动课件：暗室光学风视觉，11 页覆盖光路图、器材热点、实验步骤条与安全排序、翻转卡片、滑块动态文本、条件分支、示例数据表格与折线图、误差分析与连线配对、生活应用标签页、眼睛与眼镜矫正模拟、填空与选择检测、内嵌 SVG 图示与 WAV 提示音、数字滚动与彩带小结。',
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
      pathNode('lp-opt-2', '实验步骤', 'opt-steps'),
      pathNode('lp-opt-3', '概念图', 'opt-concepts'),
      pathNode('lp-opt-4', '核心探究', 'opt-inquiry'),
      pathNode('lp-opt-5', '生活应用', 'opt-apps'),
      pathNode('lp-opt-6', '结业考核', 'opt-quiz'),
      pathNode('lp-opt-7', '课堂小结', 'opt-summary'),
    ],
    chapters: {
      'opt-steps': { index: '01', total: '04', title: '实验准备', subtitle: '器材、步骤与安全规范' },
      'opt-inquiry': { index: '02', total: '04', title: '核心探究', subtitle: '四区间成像与数据规律' },
      'opt-error': { index: '03', total: '04', title: '误差诊所', subtitle: '分析误差、规范记录' },
      'opt-quiz': { index: '04', total: '04', title: '结业考核', subtitle: '易错辨析与检测' },
    },
    transitions: {
      'opt-apparatus': 'slideLeft',
      'opt-concepts': 'zoom',
      'opt-data': 'blinds',
      'opt-apps': 'slideUp',
      'opt-eye': 'flip',
    },
    goalCard: {
      title: '目标：通过光学工程师认证',
      points: ['排好实验操作步骤', '找到凸透镜成像规律', '辨析易错点'],
      minutes: 33,
      rewardPreview: '光学工程师证书',
    },
    hook: { text: '蜡烛靠近透镜，屏幕上的像会怎么变？', x: 1020, y: 876, width: 720, height: 68 },
  });

  return project;
}
