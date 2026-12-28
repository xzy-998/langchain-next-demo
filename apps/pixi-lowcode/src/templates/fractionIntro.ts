/**
 * 内置模板：分数的初步认识（小学数学 · 三年级）
 * 暖橙 / 奶油底色 + 青绿与莓红点缀的童趣教学课件，10 页结构：
 * 01 封面：披萨与月饼分数插画、开始学习 / 提示音 / 全屏按钮；
 * 02 为什么需要分数：分苹果与分月饼情境热点、平均分翻转卡、目标清单与进度；
 * 03 认识二分之一：圆形与长方形对折图示、分子 / 分母 / 分数线热点、填空与选择；
 * 04 折一折涂一涂：份数滑块、动态分数、条件分支判断、步骤条与分数墙；
 * 05 几分之几：巧克力方格图、分数名称表格、图形分数配对与分数排序；
 * 06 分数大小比较：滑块调节比较对象、符号与提示分支、条形图与比较选择题；
 * 07 生活中的分数：月饼热点、食物 / 时间 / 测量标签页、填空小测与计时器；
 * 08 闯关练习：两道选择题、填空、连线配对、90 秒倒计时与条件结果反馈；
 * 09 互动演示台：圆形 / 长方形 / 条形模具切换、滑块、判断按钮、提示音与重置；
 * 10 课堂小结与分层作业：要点卡、投票、分层作业、老师寄语、彩带与复习按钮。
 */

import type {
  Action,
  ButtonNode,
  Page,
  Project,
  SceneNode,
  ShapeNode,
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
  img,
  interact,
  makeProject,
  matching,
  notes,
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
import { chimeAsset, svgAsset } from './assets';

// ---------------------------------------------------------------- 配色与通用样式
/** 暖橙 / 奶油底色 + 青绿与莓红点缀的三年级数学配色 */
const C = {
  cream: '#FFF7E8',
  cream2: '#FFEBCB',
  paper: '#FFFDF7',
  card: '#FFFFFF',
  ink: '#3A2A1A',
  body: '#5B4630',
  muted: '#8A7458',
  orange: '#F28C28',
  orangeDeep: '#C9660B',
  orangeSoft: '#E07F1C',
  orangeLight: '#FFB55C',
  orangePale: '#FFE7C4',
  teal: '#1F9E8F',
  tealDeep: '#147A6E',
  tealLight: '#7FD8CD',
  tealPale: '#DDF6F1',
  berry: '#D6455D',
  berryDeep: '#B4304A',
  berryPale: '#FDE3E8',
  yellow: '#F7C948',
  yellowPale: '#FFF3C9',
  rule: '#F0D9B5',
  track: '#F6E6CB',
  green: '#1F9D6B',
  white: '#FFFFFF',
} as const;

/** 圆润标题字体（童趣、适合小学课堂） */
const ROUND_FONT = '"YouYuan", "Yuanti SC", "Microsoft YaHei", "PingFang SC", sans-serif';
/** 数字与分数等宽字体 */
const NUM_FONT = '"Cascadia Code", Consolas, "Courier New", monospace';

/** 内容卡片柔和投影 */
const cardShadow = {
  enabled: true,
  color: '#8A5520',
  blur: 24,
  offsetX: 0,
  offsetY: 10,
  opacity: 0.12,
};

/** 小卡片浅投影 */
const softShadow = {
  enabled: true,
  color: '#8A5520',
  blur: 16,
  offsetX: 0,
  offsetY: 6,
  opacity: 0.1,
};

/** 主按钮：暖橙 */
const btnPrimary: ButtonNode['style'] = {
  background: C.orangeDeep,
  hoverBackground: C.orangeSoft,
  textColor: C.white,
  fontSize: 23,
  fontWeight: 700,
  radius: 30,
  borderColor: C.orangeDeep,
  borderWidth: 0,
  paddingX: 24,
};
/** 次按钮：青绿 */
const btnTeal: ButtonNode['style'] = {
  background: C.tealDeep,
  hoverBackground: C.teal,
  textColor: C.white,
  fontSize: 22,
  fontWeight: 700,
  radius: 30,
  borderColor: C.tealDeep,
  borderWidth: 0,
  paddingX: 22,
};
/** 强调按钮：莓红 */
const btnBerry: ButtonNode['style'] = {
  background: C.berryDeep,
  hoverBackground: C.berry,
  textColor: C.white,
  fontSize: 22,
  fontWeight: 700,
  radius: 30,
  borderColor: C.berryDeep,
  borderWidth: 0,
  paddingX: 22,
};
/** 轻描边按钮：白底 */
const btnGhost: ButtonNode['style'] = {
  background: C.white,
  hoverBackground: '#FFF1DA',
  textColor: C.body,
  fontSize: 21,
  fontWeight: 700,
  radius: 30,
  borderColor: '#E8C99A',
  borderWidth: 2,
  paddingX: 20,
};

/** 本课总页数与备注分钟合计（与各页 richNotes 的 minutes 及封面课时文案保持一致） */
const TOTAL_PAGES = 10;
const TOTAL_MINUTES = 29;

// ---------------------------------------------------------------- 页面通用辅助
/** 内容页左上角栏目标签 */
function pageKicker(id: string, text: string, color: string = C.orangeDeep): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 120,
    y: 52,
    width: 1240,
    height: 32,
    text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题（圆体 46px，位于 y = 88） */
function pageTitle(id: string, text: string, width = 1500, fontSize = 46): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 88,
    width,
    height: 66,
    text,
    style: { fontFamily: ROUND_FONT, fontSize, fontWeight: 800, color: C.ink, lineHeight: 1.2, valign: 'middle', wrap: true },
  });
}

/** 内容页导语（位于 y = 158） */
function pageLead(id: string, text: string, width = 1520): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 120,
    y: 158,
    width,
    height: 34,
    text,
    style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
}

/** 右上角页码 */
function pageNum(id: string, text: string): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1620,
    y: 52,
    width: 180,
    height: 32,
    text,
    style: { fontSize: 20, fontWeight: 700, color: C.muted, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 白色圆角卡片底板（分组内局部坐标 0,0） */
function panelBg(
  id: string,
  name: string,
  width: number,
  height: number,
  radius = 28,
  fillColor: string = C.card,
  borderColor: string = C.rule,
): ShapeNode {
  return shape('roundRect', {
    id,
    name,
    x: 0,
    y: 0,
    width,
    height,
    radius,
    fill: { type: 'solid', color: fillColor },
    stroke: { color: borderColor, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
}

/** 给按钮挂「按下回弹、松手复位」的手动动画片段与指针交互 */
function wirePress(node: ButtonNode, clipName = '按下回弹'): void {
  const clip = animate(node, 'rubber-band', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: clipName });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id)]);
}

/** 底部通用「上一页」按钮 */
function navPrev(id: string): ButtonNode {
  const node = btn({
    id,
    name: '上一页按钮',
    x: 120,
    y: 980,
    width: 176,
    height: 54,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21 },
  });
  interact(node, 'click', [act.prev()]);
  wirePress(node);
  return node;
}

/** 底部通用「下一页」主按钮 */
function navNext(id: string, label: string, x: number, width: number, actions: Action[]): ButtonNode {
  const node = btn({
    id,
    name: `${label}按钮`,
    x,
    y: 980,
    width,
    height: 54,
    label,
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 21, radius: 27 },
  });
  interact(node, 'click', actions);
  wirePress(node);
  return node;
}

/** 底部居中操作提示 */
function footerHint(id: string, text: string): TextNode {
  return t({
    id,
    name: '页脚提示',
    x: 330,
    y: 990,
    width: 1240,
    height: 34,
    text,
    style: { fontSize: 19, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

// ---------------------------------------------------------------- 原创内嵌 SVG 图示
const SVG_FONT = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif";

/** 极坐标转直角坐标 */
function polarPoint(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Math.round((cx + r * Math.cos(rad)) * 10) / 10,
    y: Math.round((cy + r * Math.sin(rad)) * 10) / 10,
  };
}

/** 扇形路径（从 startDeg 顺时针画到 endDeg） */
function sectorPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarPoint(cx, cy, r, startDeg);
  const end = polarPoint(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

/** 披萨分数图：平均分成 8 块，涂色 3 块，标注 1/8 与 3/8 */
function svgPizza(): string {
  const cx = 276;
  const cy = 246;
  const r = 150;
  const sliceEls: string[] = [];
  for (let i = 0; i < 8; i += 1) {
    const start = -90 + i * 45;
    const fill = i < 3 ? (i === 1 ? '#F06A4A' : '#E8553E') : '#F8CE73';
    sliceEls.push(`<path d="${sectorPath(cx, cy, r, start, start + 45)}" fill="${fill}" stroke="#C9660B" stroke-width="3"/>`);
  }
  const pepperoni: string[] = [];
  for (const angle of [-67.5, -22.5, 22.5]) {
    const p = polarPoint(cx, cy, 86, angle);
    pepperoni.push(`<circle cx="${p.x}" cy="${p.y}" r="15" fill="#B4304A"/><circle cx="${p.x - 4}" cy="${p.y - 4}" r="4" fill="#E8677C"/>`);
    const q = polarPoint(cx, cy, 48, angle + 4);
    pepperoni.push(`<circle cx="${q.x}" cy="${q.y}" r="10" fill="#B4304A"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480" width="720" height="480" font-family="${SVG_FONT}">
  <rect x="6" y="6" width="708" height="468" rx="30" fill="#FFF9EE" stroke="#F0D9B5" stroke-width="3"/>
  <ellipse cx="276" cy="270" rx="222" ry="196" fill="#F3DDBE"/>
  <ellipse cx="276" cy="256" rx="222" ry="196" fill="#F9E8CE" stroke="#DDBD8E" stroke-width="4"/>
  <circle cx="${cx}" cy="${cy}" r="164" fill="#E8B04B" stroke="#C98A2A" stroke-width="4"/>
  ${sliceEls.join('\n  ')}
  ${pepperoni.join('\n  ')}
  <circle cx="${cx}" cy="${cy}" r="7" fill="#C9660B"/>
  <rect x="500" y="104" width="196" height="48" rx="24" fill="#FFE7C4"/>
  <text x="598" y="138" text-anchor="middle" font-size="26" font-weight="700" fill="#8A4A0A">披萨里的分数</text>
  <rect x="520" y="168" width="156" height="84" rx="20" fill="#FDE3E8"/>
  <text x="598" y="230" text-anchor="middle" font-size="58" font-weight="800" fill="#B4304A">1/8</text>
  <text x="508" y="290" font-size="21" fill="#5B4630">平均分成 8 块</text>
  <text x="508" y="322" font-size="21" fill="#5B4630">每块是它的 1/8</text>
  <text x="508" y="356" font-size="21" font-weight="700" fill="#147A6E">3 块就是 3/8</text>
  <text x="30" y="462" font-size="20" fill="#8A7458">切披萨时，每一块都要一样大哦</text>
</svg>`;
}

/** 月饼分数图：平均分成 4 份，涂色 1 份，标注 1/4 与 2/4 */
function svgMooncake(): string {
  const cx = 270;
  const cy = 244;
  const r = 148;
  const scallops: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const p = polarPoint(cx, cy, 148, i * 30);
    scallops.push(`<circle cx="${p.x}" cy="${p.y}" r="30" fill="#E9A64B" stroke="#C57F2A" stroke-width="3"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480" width="720" height="480" font-family="${SVG_FONT}">
  <rect x="6" y="6" width="708" height="468" rx="30" fill="#FFF9EE" stroke="#F0D9B5" stroke-width="3"/>
  <ellipse cx="270" cy="408" rx="186" ry="32" fill="#F3DDBE"/>
  ${scallops.join('\n  ')}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#E9A64B" stroke="#C57F2A" stroke-width="4"/>
  <circle cx="${cx}" cy="${cy}" r="122" fill="#F7D48C" stroke="#C57F2A" stroke-width="3"/>
  <path d="${sectorPath(cx, cy, 122, 180, 270)}" fill="#D6455D" stroke="#B4304A" stroke-width="3"/>
  <circle cx="212" cy="194" r="13" fill="#F7C948"/><circle cx="236" cy="228" r="10" fill="#F7C948"/>
  <circle cx="196" cy="228" r="8" fill="#F7C948"/><circle cx="248" cy="188" r="7" fill="#F7C948"/>
  <line x1="${cx}" y1="${cy - 122}" x2="${cx}" y2="${cy + 122}" stroke="#C57F2A" stroke-width="4" stroke-dasharray="12 10"/>
  <line x1="${cx - 122}" y1="${cy}" x2="${cx + 122}" y2="${cy}" stroke="#C57F2A" stroke-width="4" stroke-dasharray="12 10"/>
  <circle cx="${cx}" cy="${cy}" r="8" fill="#C57F2A"/>
  <rect x="500" y="104" width="196" height="48" rx="24" fill="#FFE7C4"/>
  <text x="598" y="138" text-anchor="middle" font-size="26" font-weight="700" fill="#8A4A0A">月饼里的分数</text>
  <rect x="520" y="168" width="156" height="84" rx="20" fill="#DDF6F1"/>
  <text x="598" y="230" text-anchor="middle" font-size="58" font-weight="800" fill="#147A6E">1/4</text>
  <text x="508" y="290" font-size="21" fill="#5B4630">平均分成 4 份</text>
  <text x="508" y="322" font-size="21" fill="#5B4630">每份是它的 1/4</text>
  <text x="508" y="356" font-size="21" font-weight="700" fill="#B4304A">2 份就是 2/4</text>
  <text x="30" y="462" font-size="20" fill="#8A7458">中秋分月饼：每一份都要一样大</text>
</svg>`;
}

/** 二分之一折叠图：圆形与长方形对折，标注分子、分数线、分母 */
function svgHalfDiagram(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 520" width="860" height="520" font-family="${SVG_FONT}">
  <rect x="5" y="5" width="850" height="510" rx="28" fill="#FFFDF7" stroke="#F0D9B5" stroke-width="3"/>
  <text x="430" y="54" text-anchor="middle" font-size="30" font-weight="800" fill="#3A2A1A">读作：二分之一　写作：1/2</text>
  <circle cx="190" cy="180" r="112" fill="#FFF3DC" stroke="#C9660B" stroke-width="5"/>
  <path d="M 190 68 A 112 112 0 0 0 190 292 Z" fill="#F28C28"/>
  <line x1="190" y1="52" x2="190" y2="308" stroke="#C9660B" stroke-width="4" stroke-dasharray="12 9"/>
  <text x="190" y="332" text-anchor="middle" font-size="22" fill="#5B4630">圆形对折 → 平均分成 2 份</text>
  <rect x="470" y="88" width="300" height="180" rx="18" fill="#FFF3DC" stroke="#147A6E" stroke-width="5"/>
  <path d="M 488 88 H 620 V 268 H 488 A 18 18 0 0 1 470 250 V 106 A 18 18 0 0 1 488 88 Z" fill="#1F9E8F"/>
  <line x1="620" y1="72" x2="620" y2="286" stroke="#147A6E" stroke-width="4" stroke-dasharray="12 9"/>
  <text x="620" y="332" text-anchor="middle" font-size="22" fill="#5B4630">长方形对折 → 平均分成 2 份</text>
  <line x1="60" y1="346" x2="800" y2="346" stroke="#F0D9B5" stroke-width="3" stroke-dasharray="8 10"/>
  <text x="50" y="402" font-size="25" font-weight="700" fill="#D6455D">分子</text>
  <text x="132" y="402" font-size="21" fill="#5B4630">取了几份 → 1</text>
  <line x1="316" y1="394" x2="392" y2="394" stroke="#B99A6E" stroke-width="2.5" stroke-dasharray="6 6"/>
  <text x="430" y="408" text-anchor="middle" font-size="68" font-weight="800" fill="#D6455D">1</text>
  <line x1="378" y1="428" x2="482" y2="428" stroke="#3A2A1A" stroke-width="7" stroke-linecap="round"/>
  <line x1="486" y1="430" x2="500" y2="430" stroke="#B99A6E" stroke-width="2.5"/>
  <text x="506" y="438" font-size="25" font-weight="700" fill="#C9660B">分数线</text>
  <text x="614" y="438" font-size="21" fill="#5B4630">表示平均分</text>
  <text x="430" y="506" text-anchor="middle" font-size="68" font-weight="800" fill="#147A6E">2</text>
  <text x="50" y="500" font-size="25" font-weight="700" fill="#147A6E">分母</text>
  <text x="132" y="500" font-size="21" fill="#5B4630">平均分成 2 份 → 2</text>
  <line x1="352" y1="492" x2="392" y2="492" stroke="#B99A6E" stroke-width="2.5" stroke-dasharray="6 6"/>
</svg>`;
}

/** 分数墙：同样长的整体，平均分成 2、3、4、6、8 份，比较每份大小 */
function svgFractionWall(): string {
  const rows = [
    { denom: 1, label: '整体', fill: '#F28C28', text: '#FFFFFF' },
    { denom: 2, label: '2 份', fill: '#F5A64B', text: '#3A2A1A' },
    { denom: 3, label: '3 份', fill: '#1F9E8F', text: '#FFFFFF' },
    { denom: 4, label: '4 份', fill: '#7FD8CD', text: '#0B4F46' },
    { denom: 6, label: '6 份', fill: '#D6455D', text: '#FFFFFF' },
    { denom: 8, label: '8 份', fill: '#F7C948', text: '#3A2A1A' },
  ];
  const startX = 130;
  const totalW = 740;
  const rowH = 44;
  const gap = 10;
  const top = 44;
  const els: string[] = [];
  rows.forEach((row, index) => {
    const y = top + index * (rowH + gap);
    const cellW = totalW / row.denom;
    els.push(`<text x="24" y="${y + 29}" font-size="19" fill="#8A7458">${row.label}</text>`);
    for (let i = 0; i < row.denom; i += 1) {
      const x = startX + i * cellW;
      const w = Math.round((cellW - 3) * 10) / 10;
      els.push(`<rect x="${Math.round(x * 10) / 10}" y="${y}" width="${w}" height="${rowH}" rx="8" fill="${row.fill}" stroke="#FFFFFF" stroke-width="2"/>`);
      const label = row.denom === 1 ? '1（整个整体）' : `1/${row.denom}`;
      els.push(`<text x="${Math.round((x + cellW / 2 - 1.5) * 10) / 10}" y="${y + 29}" text-anchor="middle" font-size="${row.denom >= 6 ? 20 : 23}" font-weight="700" fill="${row.text}">${label}</text>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" width="900" height="400" font-family="${SVG_FONT}">
  <rect x="4" y="4" width="892" height="392" rx="26" fill="#FFFDF7" stroke="#F0D9B5" stroke-width="3"/>
  ${els.join('\n  ')}
</svg>`;
}

/** 巧克力方格图：4 × 3 共 12 格，涂色 5 格，标注 5/12 */
function svgChocolate(): string {
  const cols = 4;
  const rowsCount = 3;
  const cellW = 112;
  const cellH = 88;
  const x0 = 60;
  const y0 = 84;
  const shaded = new Set(['0-0', '1-0', '2-0', '0-1', '1-1']);
  const cells: string[] = [];
  for (let r = 0; r < rowsCount; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const isShaded = shaded.has(`${c}-${r}`);
      const x = x0 + c * cellW + 5;
      const y = y0 + r * cellH + 5;
      cells.push(`<rect x="${x}" y="${y}" width="${cellW - 10}" height="${cellH - 10}" rx="14" fill="${isShaded ? '#F2A23A' : '#8B5A2B'}" stroke="${isShaded ? '#FFD68A' : '#A8743F'}" stroke-width="2.5"/>`);
      if (isShaded) cells.push(`<circle cx="${x + (cellW - 10) / 2}" cy="${y + (cellH - 10) / 2}" r="9" fill="#FFF3D6" opacity="0.85"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" width="800" height="440" font-family="${SVG_FONT}">
  <rect x="5" y="5" width="790" height="430" rx="24" fill="#FFF9EE" stroke="#F0D9B5" stroke-width="3"/>
  <text x="30" y="44" font-size="26" font-weight="800" fill="#3A2A1A">巧克力里的分数</text>
  <rect x="${x0 - 8}" y="${y0 - 8}" width="${cols * cellW + 16}" height="${rowsCount * cellH + 16}" rx="22" fill="#5B3418"/>
  ${cells.join('\n  ')}
  <text x="60" y="402" font-size="21" fill="#5B4630">整块平均分成 12 格，涂色 5 格，就是 5/12</text>
  <text x="660" y="130" text-anchor="middle" font-size="22" font-weight="700" fill="#147A6E">5/12 的含义</text>
  <text x="660" y="204" text-anchor="middle" font-size="56" font-weight="800" fill="#D6455D">5/12</text>
  <text x="660" y="252" text-anchor="middle" font-size="20" fill="#5B4630">平均分成 12 格</text>
  <text x="660" y="284" text-anchor="middle" font-size="20" fill="#5B4630">涂色 5 格</text>
  <text x="660" y="316" text-anchor="middle" font-size="20" fill="#5B4630">每格是 1/12</text>
</svg>`;
}

/** 圆形分数模具：平均分成 6 份，涂色 1 份 */
function svgMoldCircle(): string {
  const cx = 280;
  const cy = 198;
  const r = 128;
  const slices: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const start = -90 + i * 60;
    const fill = i === 0 ? '#F28C28' : i % 2 === 1 ? '#FFF3DC' : '#FFE7C4';
    slices.push(`<path d="${sectorPath(cx, cy, r, start, start + 60)}" fill="${fill}" stroke="#C9660B" stroke-width="3"/>`);
  }
  const labelPoint = polarPoint(cx, cy, 78, -60);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480" font-family="${SVG_FONT}">
  <rect x="5" y="5" width="550" height="470" rx="26" fill="#FFFDF7" stroke="#F0D9B5" stroke-width="3"/>
  <text x="280" y="46" text-anchor="middle" font-size="26" font-weight="800" fill="#3A2A1A">圆形分数模具</text>
  <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#FFE7C4"/>
  ${slices.join('\n  ')}
  <circle cx="${cx}" cy="${cy}" r="7" fill="#C9660B"/>
  <text x="${labelPoint.x}" y="${labelPoint.y + 8}" text-anchor="middle" font-size="24" font-weight="800" fill="#FFFFFF">1/6</text>
  <text x="280" y="390" text-anchor="middle" font-size="24" font-weight="700" fill="#3A2A1A">平均分成 6 份，涂色 1 份</text>
  <text x="280" y="428" text-anchor="middle" font-size="24" font-weight="800" fill="#D6455D">每份是它的 1/6</text>
  <text x="280" y="460" text-anchor="middle" font-size="19" fill="#8A7458">读作：六分之一</text>
</svg>`;
}

/** 长方形分数模具：平均分成 4 份，涂色 1 份 */
function svgMoldRect(): string {
  const cells: string[] = [];
  const cellW = 125;
  for (let i = 0; i < 4; i += 1) {
    const x = 70 + i * cellW;
    const fill = i === 0 ? '#F28C28' : i % 2 === 1 ? '#FFF3DC' : '#FFE7C4';
    cells.push(`<rect x="${x}" y="86" width="${cellW}" height="176" fill="${fill}" stroke="#C9660B" stroke-width="3"/>`);
    cells.push(`<text x="${x + cellW / 2}" y="188" text-anchor="middle" font-size="26" font-weight="800" fill="${i === 0 ? '#FFFFFF' : '#8A4A0A'}">1/4</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420" font-family="${SVG_FONT}">
  <rect x="5" y="5" width="630" height="410" rx="24" fill="#FFFDF7" stroke="#F0D9B5" stroke-width="3"/>
  <text x="320" y="46" text-anchor="middle" font-size="26" font-weight="800" fill="#3A2A1A">长方形分数模具</text>
  ${cells.join('\n  ')}
  <text x="320" y="326" text-anchor="middle" font-size="24" font-weight="700" fill="#3A2A1A">平均分成 4 份，涂色 1 份</text>
  <text x="320" y="364" text-anchor="middle" font-size="24" font-weight="800" fill="#D6455D">每份是它的 1/4</text>
  <text x="320" y="398" text-anchor="middle" font-size="19" fill="#8A7458">读作：四分之一</text>
</svg>`;
}

/** 条形分数模具：平均分成 5 份，涂色 1 份 */
function svgMoldBar(): string {
  const cells: string[] = [];
  const cellW = 104;
  for (let i = 0; i < 5; i += 1) {
    const x = 60 + i * cellW;
    const fill = i === 0 ? '#F28C28' : i % 2 === 1 ? '#FFF3DC' : '#FFE7C4';
    cells.push(`<rect x="${x}" y="96" width="${cellW}" height="104" fill="${fill}" stroke="#C9660B" stroke-width="3"/>`);
    cells.push(`<text x="${x + cellW / 2}" y="160" text-anchor="middle" font-size="24" font-weight="800" fill="${i === 0 ? '#FFFFFF' : '#8A4A0A'}">1/5</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" font-family="${SVG_FONT}">
  <rect x="5" y="5" width="630" height="390" rx="24" fill="#FFFDF7" stroke="#F0D9B5" stroke-width="3"/>
  <text x="320" y="48" text-anchor="middle" font-size="26" font-weight="800" fill="#3A2A1A">条形分数模具</text>
  ${cells.join('\n  ')}
  <text x="320" y="262" text-anchor="middle" font-size="24" font-weight="700" fill="#3A2A1A">平均分成 5 份，涂色 1 份</text>
  <text x="320" y="300" text-anchor="middle" font-size="24" font-weight="800" fill="#D6455D">每份是它的 1/5</text>
  <text x="320" y="340" text-anchor="middle" font-size="19" fill="#8A7458">读作：五分之一</text>
</svg>`;
}

/** 生成全部内嵌素材：8 张原创 SVG 图示 + 3 段 WAV 提示音 */
function buildAssets() {
  return [
    svgAsset({ id: 'frac-asset-pizza', name: '披萨分数图.svg', svg: svgPizza() }),
    svgAsset({ id: 'frac-asset-mooncake', name: '月饼分数图.svg', svg: svgMooncake() }),
    svgAsset({ id: 'frac-asset-half', name: '二分之一折叠图.svg', svg: svgHalfDiagram() }),
    svgAsset({ id: 'frac-asset-wall', name: '分数墙.svg', svg: svgFractionWall() }),
    svgAsset({ id: 'frac-asset-chocolate', name: '巧克力方格图.svg', svg: svgChocolate() }),
    svgAsset({ id: 'frac-asset-mold-circle', name: '圆形分数模具.svg', svg: svgMoldCircle() }),
    svgAsset({ id: 'frac-asset-mold-rect', name: '长方形分数模具.svg', svg: svgMoldRect() }),
    svgAsset({ id: 'frac-asset-mold-bar', name: '条形分数模具.svg', svg: svgMoldBar() }),
    chimeAsset({ id: 'frac-audio-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'frac-audio-success', name: '答对提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'frac-audio-click', name: '点击提示音.wav', variant: 'click' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'frac-cover',
    '封面',
    { type: 'gradient', color: '#FFF4E0', color2: '#FFD9A6', angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 背景柔光装饰
  const blobTeal = shape('ellipse', {
    id: 'frac-cv-blob-teal',
    name: '青绿柔光装饰',
    x: 1330,
    y: -120,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.tealPale, opacity: 0.8 },
    filters: { blur: 6 },
  });
  const blobBerry = shape('ellipse', {
    id: 'frac-cv-blob-berry',
    name: '莓红柔光装饰',
    x: -160,
    y: 760,
    width: 620,
    height: 620,
    fill: { type: 'solid', color: C.berryPale, opacity: 0.85 },
    filters: { blur: 6 },
  });

  // 左侧标题组
  const heading = group(
    [
      t({
        id: 'frac-cv-kicker',
        name: '栏目眉标',
        x: 0,
        y: 0,
        width: 800,
        height: 34,
        text: '小学数学 · 三年级 · 分数的初步认识',
        style: { fontSize: 22, fontWeight: 700, color: C.orangeDeep, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-cv-title',
        name: '主标题',
        x: 0,
        y: 38,
        width: 920,
        height: 108,
        text: '分数的初步认识',
        style: { fontFamily: ROUND_FONT, fontSize: 86, fontWeight: 800, color: C.ink, letterSpacing: 2, lineHeight: 1.18, valign: 'middle', wrap: false },
      }),
      shape('roundRect', {
        id: 'frac-cv-rule',
        name: '标题强调线',
        x: 4,
        y: 156,
        width: 122,
        height: 9,
        radius: 5,
        fill: { type: 'solid', color: C.orange },
      }),
      t({
        id: 'frac-cv-subtitle',
        name: '副标题',
        x: 0,
        y: 178,
        width: 880,
        height: 44,
        text: '把 1 个整体平均分，认识几分之一和几分之几',
        style: { fontSize: 29, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'frac-cv-heading', name: '封面标题组', x: 120, y: 56, width: 920, height: 226 },
  );

  // 课程简介卡
  const descCard = group(
    [
      panelBg('frac-cv-desc-bg', '课程简介底板', 790, 166, 28, C.paper, '#F2D4A6'),
      shape('rect', { id: 'frac-cv-desc-bar', name: '简介强调条', x: 24, y: 24, width: 6, height: 118, radius: 3, fill: { type: 'solid', color: C.teal } }),
      t({
        id: 'frac-cv-desc',
        name: '课程简介',
        x: 46,
        y: 16,
        width: 720,
        height: 134,
        text: '切披萨、分月饼、折纸片——生活里藏着许多分数。今天我们跟着分一分、折一折、涂一涂、比一比，一起认识分数这个新朋友，还要闯过四道分数小关卡！',
        style: { fontSize: 23, fontWeight: 500, color: C.body, lineHeight: 1.72, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'frac-cv-desc-card', name: '课程简介卡片', x: 120, y: 298, width: 790, height: 166 },
  );

  // 三枚信息小标签
  const chip1 = t({
    id: 'frac-cv-chip-pages',
    name: '课时信息标签',
    x: 120,
    y: 484,
    width: 286,
    height: 48,
    text: `共 ${TOTAL_PAGES} 页 · 约 ${TOTAL_MINUTES} 分钟`,
    background: { type: 'solid', color: C.orangePale },
    radius: 24,
    padding: 6,
    style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const chip2 = t({
    id: 'frac-cv-chip-subject',
    name: '学科标签',
    x: 420,
    y: 484,
    width: 262,
    height: 48,
    text: '三年级数学 · 认识分数',
    background: { type: 'solid', color: C.tealPale },
    radius: 24,
    padding: 6,
    style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const chip3 = t({
    id: 'frac-cv-chip-mode',
    name: '课堂形式标签',
    x: 696,
    y: 484,
    width: 230,
    height: 48,
    text: '动手 · 互动 · 闯关',
    background: { type: 'solid', color: C.berryPale },
    radius: 24,
    padding: 6,
    style: { fontSize: 21, fontWeight: 700, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧插画组合：披萨 + 月饼 + 1/2 徽章 + 两个热点
  const hsPizza = hotspot({
    id: 'frac-cv-hs-pizza',
    name: '热点 · 披萨的 1/8',
    x: 240,
    y: 120,
    width: 48,
    height: 48,
    label: '1/8',
    tip: '披萨平均分成 8 块，每块就是它的 1/8；取 3 块就是 3/8。点击可再听一次点击音。',
    color: C.orange,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 330,
  });
  const hsMooncake = hotspot({
    id: 'frac-cv-hs-mooncake',
    name: '热点 · 月饼的 1/4',
    x: 600,
    y: 428,
    width: 48,
    height: 48,
    label: '1/4',
    tip: '月饼平均分成 4 份，每份是它的 1/4；2 份就是 2/4，4 份合起来就是 4/4，也就是整个月饼。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 330,
  });

  const hero = group(
    [
      panelBg('frac-cv-panel', '封面插画底板', 800, 700, 36, C.paper, '#F2C68B'),
      shape('roundRect', {
        id: 'frac-cv-panel-inner',
        name: '插画内描边',
        x: 14,
        y: 14,
        width: 772,
        height: 672,
        radius: 28,
        fill: { type: 'none' },
        stroke: { color: '#F7DFBD', width: 2, opacity: 1 },
      }),
      img({
        id: 'frac-cv-pizza',
        name: '披萨分数插画',
        x: 24,
        y: 28,
        width: 470,
        height: 313,
        assetId: 'frac-asset-pizza',
        fit: 'contain',
        radius: 22,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '披萨平均分成 8 块的分数示意图，标注每块是 1/8、3 块是 3/8',
      }),
      img({
        id: 'frac-cv-mooncake',
        name: '月饼分数插画',
        x: 412,
        y: 346,
        width: 368,
        height: 245,
        assetId: 'frac-asset-mooncake',
        fit: 'contain',
        radius: 22,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '月饼平均分成 4 份的分数示意图，标注每份是 1/4、2 份是 2/4',
      }),
      shape('roundRect', {
        id: 'frac-cv-badge-bg',
        name: '二分之一徽章底板',
        x: 34,
        y: 404,
        width: 280,
        height: 152,
        radius: 28,
        fill: { type: 'solid', color: C.berryPale },
        stroke: { color: C.berry, width: 2.5, opacity: 1 },
        shadow: softShadow,
      }),
      t({
        id: 'frac-cv-badge-frac',
        name: '徽章分数 1/2',
        x: 54,
        y: 412,
        width: 240,
        height: 86,
        text: '1/2',
        style: { fontFamily: NUM_FONT, fontSize: 74, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
      }),
      t({
        id: 'frac-cv-badge-cap',
        name: '徽章说明',
        x: 54,
        y: 502,
        width: 240,
        height: 34,
        text: '每份是它的二分之一',
        style: { fontSize: 21, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-cv-pizza-cap',
        name: '披萨图注',
        x: 24,
        y: 650,
        width: 470,
        height: 32,
        text: '披萨平均分成 8 块',
        style: { fontSize: 21, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-cv-mooncake-cap',
        name: '月饼图注',
        x: 412,
        y: 596,
        width: 368,
        height: 32,
        text: '月饼平均分成 4 份',
        style: { fontSize: 21, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hsPizza,
      hsMooncake,
    ],
    { id: 'frac-cv-hero', name: '封面插画组', x: 1010, y: 100, width: 800, height: 700 },
  );

  // 底部按钮
  const startBtn = btn({
    id: 'frac-cv-start',
    name: '开始学习按钮',
    x: 120,
    y: 576,
    width: 300,
    height: 76,
    label: '开始学习',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 28, radius: 38, paddingX: 28 },
  });
  const startClip = animate(startBtn, 'rubber-band', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按下回弹' });
  interact(startBtn, 'click', [act.goto('frac-why')]);
  interact(startBtn, 'hoverEnter', [act.show('frac-cv-start-tip', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('frac-cv-start-tip', 'fade')]);
  interact(startBtn, 'pressDown', [act.play('frac-cv-start', startClip.id)]);
  interact(startBtn, 'pressUp', [act.stop('frac-cv-start')]);
  interact(startBtn, 'doubleClick', [act.audio('frac-audio-chime', false)]);
  animate(startBtn, 'pop', { trigger: 'click', duration: 360 });

  const chimeBtn = btn({
    id: 'frac-cv-chime',
    name: '提示音按钮',
    x: 444,
    y: 580,
    width: 220,
    height: 68,
    label: '提示音',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 24 },
  });
  interact(chimeBtn, 'click', [act.audio('frac-audio-chime', false)]);
  wirePress(chimeBtn);

  const fullBtn = btn({
    id: 'frac-cv-full',
    name: '全屏演示按钮',
    x: 686,
    y: 580,
    width: 220,
    height: 68,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 24 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  wirePress(fullBtn);

  // 初始隐藏的提示条（悬停提示与入场欢迎语）
  const startTip = t({
    id: 'frac-cv-start-tip',
    name: '开始按钮提示（初始隐藏）',
    x: 120,
    y: 672,
    width: 800,
    height: 44,
    text: '点击「开始学习」进入下一页；双击开始按钮也能听提示音，按 Enter 键同样可以开始。',
    background: { type: 'solid', color: C.yellowPale },
    radius: 14,
    padding: 6,
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const welcome = t({
    id: 'frac-cv-welcome',
    name: '入场欢迎语（初始隐藏）',
    x: 120,
    y: 730,
    width: 820,
    height: 56,
    text: '欢迎来到分数王国！先点一点披萨和月饼上的光点，看看 1/8 和 1/4 在哪里。',
    background: { type: 'solid', color: C.tealPale },
    radius: 18,
    padding: 8,
    visible: false,
    style: { fontSize: 22, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const routeText = t({
    id: 'frac-cv-route',
    name: '学习路线条',
    x: 120,
    y: 812,
    width: 820,
    height: 42,
    text: '学习路线：认识 1/2 → 几分之一 → 几分之几 → 比大小 → 生活中的分数 → 闯关',
    background: { type: 'solid', color: '#FFF6DC' },
    radius: 14,
    padding: 6,
    style: { fontSize: 19, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tipsText = t({
    id: 'frac-cv-tips',
    name: '学习锦囊条',
    x: 120,
    y: 866,
    width: 820,
    height: 42,
    text: '三个学习锦囊：先找整体，再看平均分成几份，最后数取了几份。',
    background: { type: 'solid', color: C.tealPale },
    radius: 14,
    padding: 6,
    style: { fontSize: 19, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const brand = t({
    id: 'frac-cv-brand',
    name: '页脚品牌',
    x: 120,
    y: 990,
    width: 900,
    height: 36,
    text: '分数小课堂 · 小学数学三年级 · 共 10 页',
    style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('frac-cv-num', '01 / 10');

  // 热点点击音效与弹出反馈
  for (const spot of [hsPizza, hsMooncake]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  add(p, blobTeal, blobBerry, heading, descCard, chip1, chip2, chip3, hero, startBtn, chimeBtn, fullBtn, startTip, welcome, routeText, tipsText, brand, num);

  // 页面级交互：入场自动提示（wait 编排）、全屏与进入快捷键、点击空白收起提示
  interact(p, 'pageEnter', [act.wait(650), act.show('frac-cv-welcome', 'pop'), act.wait(2600), act.hide('frac-cv-welcome', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('frac-why')], { key: 'Enter' });
  interact(p, 'keyDown', [act.goto('frac-cover')], { key: '1' });
  interact(p, 'backgroundClick', [act.hide('frac-cv-welcome', 'fade'), act.hide('frac-cv-start-tip', 'fade')]);

  // 入场节奏：标题 → 简介 → 插画 → 信息标签 → 按钮 → 页脚
  animate(heading, 'riseIn', { startMode: 'delay', delay: 0, duration: 560 });
  animate(descCard, 'riseIn', { duration: 500 });
  animate(hero, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 620 });
  animate(chip1, 'fadeIn', { duration: 360 });
  animate(chip2, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(chip3, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(startBtn, 'riseIn', { duration: 420 });
  animate(chimeBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(routeText, 'fadeIn', { duration: 380 });
  animate(tipsText, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(brand, 'fadeIn', { startMode: 'delay', delay: 900, duration: 400 });
  animate(num, 'fadeIn', { duration: 360 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '同学们好！欢迎来到分数王国。请看大屏幕：一块披萨被平均分成了 8 块，一块月饼被平均分成了 4 份。像这样把 1 个物体平均分，每一份都能用一个新的数来表示，它就是——分数。今天这节课，我们要一起分一分、折一折、涂一涂、比一比，认识分数这个新朋友，还要闯过四道分数小关卡。',
    goal: '在看图与生活中感受「平均分」，初步认识分数，明确本课的学习路线。',
    points: [
      '把 1 个物体平均分成几份，每份就能用分数表示，例如披萨的 1/8、月饼的 1/4。',
      '分数是一个新数：当分得的结果不够 1 个整数时，就可以用分数来表示。',
      '本课路线：认识 1/2 → 认识几分之一 → 认识几分之几 → 比较大小 → 生活中的分数 → 闯关练习。',
    ],
    question: '同学们，把披萨平均分成 8 块，每一块能用我们学过的 1、2、3 这些整数表示吗？',
    answer: '不能。每一块都比 1 块小，需要用一个新的数 1/8 来表示。',
    operation:
      '点击「开始学习」进入下一页；点击披萨和月饼上的光点看看 1/8 与 1/4；点击「提示音」试听课堂提示音；点击「全屏演示」或按 F 键进入全屏；按 Enter 键也可以开始学习。',
    transition: '分数到底是怎么来的？我们先用两个分东西的小情境来找找答案。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 为什么需要分数
function buildWhyPage(): Page {
  const p = page(
    'frac-why',
    '为什么需要分数',
    { type: 'gradient', color: '#FFF9EE', color2: '#FFEBCB', angle: 155 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-why-kicker', '01 · 情境导入');
  const num = pageNum('frac-why-num', '02 / 10');
  const title = pageTitle('frac-why-title', '分东西时，为什么需要分数？');
  const lead = pageLead('frac-why-lead', '先看两个分东西的小情境：分得公平吗？结果够不够用整数表示？分得的结果不够 1 个时，分数就出场了。');

  // 情境 A 热点：2 个苹果平均分给 2 个人
  const hsApple = hotspot({
    id: 'frac-why-hs-apple',
    name: '热点 · 每人 1 个苹果',
    x: 106,
    y: 158,
    width: 44,
    height: 44,
    label: '每人 1 个',
    tip: '2 个苹果平均分给 2 个人，每人分得 1 个，正好是整数 1，用整数就能表示。',
    color: C.teal,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  // 情境 B 热点：1 个月饼平均分给 2 个人
  const hsMooncake = hotspot({
    id: 'frac-why-hs-mooncake',
    name: '热点 · 每份 1/2 个月饼',
    x: 118,
    y: 456,
    width: 44,
    height: 44,
    label: '每份 1/2',
    tip: '1 个月饼平均分给 2 个人，每人分到半块，不够 1 个整数，用新的数 1/2 来表示。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  // 左侧：分物情境卡片
  const situation = group(
    [
      panelBg('frac-why-situation-bg', '分物情境底板', 800, 716, 30),
      icon({
        id: 'frac-why-situation-icon',
        name: '情境图标',
        x: 28,
        y: 22,
        width: 44,
        height: 44,
        icon: 'users',
        color: C.orangeDeep,
        strokeWidth: 2,
        background: { type: 'solid', color: C.orangePale },
        radius: 14,
      }),
      t({
        id: 'frac-why-situation-title',
        name: '情境卡片标题',
        x: 86,
        y: 20,
        width: 520,
        height: 44,
        text: '分一分：这两种分法有什么不同？',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-why-situation-hint',
        name: '情境操作提示',
        x: 572,
        y: 28,
        width: 200,
        height: 30,
        text: '点击光点看说明',
        style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),

      // 情境 A：2 个苹果平均分给 2 个人
      shape('roundRect', {
        id: 'frac-why-a-bg',
        name: '情境 A 底板',
        x: 28,
        y: 82,
        width: 744,
        height: 250,
        radius: 24,
        fill: { type: 'solid', color: '#EDFAF7' },
        stroke: { color: '#BCE8E0', width: 2, opacity: 1 },
      }),
      t({
        id: 'frac-why-a-title',
        name: '情境 A 标题',
        x: 52,
        y: 94,
        width: 640,
        height: 36,
        text: '情境 A · 2 个苹果平均分给 2 个人',
        style: { fontSize: 23, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('ellipse', { id: 'frac-why-a-plate1', name: '苹果盘 1', x: 54, y: 218, width: 128, height: 28, fill: { type: 'solid', color: C.paper }, stroke: { color: '#D9C4A0', width: 2, opacity: 1 } }),
      shape('ellipse', { id: 'frac-why-a-plate2', name: '苹果盘 2', x: 234, y: 218, width: 128, height: 28, fill: { type: 'solid', color: C.paper }, stroke: { color: '#D9C4A0', width: 2, opacity: 1 } }),
      shape('ellipse', { id: 'frac-why-a-apple1', name: '苹果 1', x: 70, y: 150, width: 96, height: 96, fill: { type: 'linear', color: '#E45B72', color2: '#B4304A', angle: 135, opacity: 1 }, stroke: { color: '#A32740', width: 2, opacity: 1 } }),
      shape('ellipse', { id: 'frac-why-a-apple1-hi', name: '苹果 1 高光', x: 86, y: 166, width: 26, height: 18, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.4 } }),
      shape('ellipse', { id: 'frac-why-a-leaf1', name: '苹果 1 叶子', x: 134, y: 136, width: 30, height: 16, fill: { type: 'solid', color: '#4FAE6E' } }),
      shape('ellipse', { id: 'frac-why-a-apple2', name: '苹果 2', x: 250, y: 150, width: 96, height: 96, fill: { type: 'linear', color: '#E45B72', color2: '#B4304A', angle: 135, opacity: 1 }, stroke: { color: '#A32740', width: 2, opacity: 1 } }),
      shape('ellipse', { id: 'frac-why-a-apple2-hi', name: '苹果 2 高光', x: 266, y: 166, width: 26, height: 18, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.4 } }),
      shape('ellipse', { id: 'frac-why-a-leaf2', name: '苹果 2 叶子', x: 314, y: 136, width: 30, height: 16, fill: { type: 'solid', color: '#4FAE6E' } }),
      t({ id: 'frac-why-a-name1', name: '人物 1 标签', x: 76, y: 250, width: 84, height: 28, text: '小明', style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'frac-why-a-name2', name: '人物 2 标签', x: 256, y: 250, width: 84, height: 28, text: '小红', style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false } }),
      hsApple,
      t({ id: 'frac-why-a-right1', name: '情境 A 结论', x: 452, y: 152, width: 290, height: 38, text: '每人分得 1 个', style: { fontSize: 24, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-why-a-right2', name: '情境 A 说明', x: 452, y: 194, width: 290, height: 36, text: '正好用整数 1 表示', style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
      t({ id: 'frac-why-a-pill', name: '整数标签', x: 452, y: 242, width: 132, height: 40, text: '整数：1', background: { type: 'solid', color: C.tealPale }, radius: 20, padding: 6, style: { fontSize: 20, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-why-a-formula', name: '情境 A 算式', x: 612, y: 248, width: 130, height: 30, text: '2 ÷ 2 = 1', style: { fontFamily: NUM_FONT, fontSize: 19, fontWeight: 700, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),

      // 情境 B：1 个月饼平均分给 2 个人
      shape('roundRect', {
        id: 'frac-why-b-bg',
        name: '情境 B 底板',
        x: 28,
        y: 350,
        width: 744,
        height: 250,
        radius: 24,
        fill: { type: 'solid', color: '#FDECEF' },
        stroke: { color: '#F6C6CF', width: 2, opacity: 1 },
      }),
      t({
        id: 'frac-why-b-title',
        name: '情境 B 标题',
        x: 52,
        y: 362,
        width: 640,
        height: 36,
        text: '情境 B · 1 个月饼平均分给 2 个人',
        style: { fontSize: 23, fontWeight: 800, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('ellipse', { id: 'frac-why-b-plate', name: '月饼盘', x: 78, y: 536, width: 156, height: 26, fill: { type: 'solid', color: C.paper }, stroke: { color: '#E8C4CC', width: 2, opacity: 1 } }),
      shape('ellipse', { id: 'frac-why-b-cake', name: '月饼', x: 96, y: 426, width: 120, height: 120, fill: { type: 'linear', color: '#F9DFA2', color2: '#E9B45B', angle: 135, opacity: 1 }, stroke: { color: '#C57F2A', width: 3, opacity: 1 } }),
      shape('rect', { id: 'frac-why-b-divider', name: '月饼分割线', x: 154, y: 430, width: 4, height: 112, fill: { type: 'solid', color: C.berryDeep } }),
      t({ id: 'frac-why-b-half1', name: '左半块标签', x: 100, y: 468, width: 54, height: 36, text: '1/2', style: { fontFamily: NUM_FONT, fontSize: 25, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'frac-why-b-half2', name: '右半块标签', x: 158, y: 468, width: 54, height: 36, text: '1/2', style: { fontFamily: NUM_FONT, fontSize: 25, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
      hsMooncake,
      t({ id: 'frac-why-b-right1', name: '情境 B 结论', x: 452, y: 420, width: 290, height: 38, text: '每人分得半块', style: { fontSize: 24, fontWeight: 800, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-why-b-right2', name: '情境 B 说明', x: 452, y: 462, width: 290, height: 36, text: '不够 1 个，用 1/2 表示', style: { fontSize: 20, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
      t({ id: 'frac-why-b-pill', name: '分数标签', x: 452, y: 510, width: 140, height: 40, text: '分数：1/2', background: { type: 'solid', color: C.berryPale }, radius: 20, padding: 6, style: { fontSize: 20, fontWeight: 700, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-why-b-formula', name: '情境 B 说明', x: 608, y: 516, width: 152, height: 30, text: '平均分 → 1/2', style: { fontFamily: NUM_FONT, fontSize: 19, fontWeight: 700, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),

      // 底部发现条
      shape('roundRect', { id: 'frac-why-note-bg', name: '发现条底板', x: 28, y: 618, width: 744, height: 72, radius: 20, fill: { type: 'solid', color: '#FFF6DC' }, stroke: { color: '#F2D08A', width: 2, opacity: 1 } }),
      icon({ id: 'frac-why-note-icon', name: '发现条图标', x: 44, y: 636, width: 36, height: 36, icon: 'lightbulb', color: '#C88A12', strokeWidth: 2.2 }),
      t({
        id: 'frac-why-note-text',
        name: '发现结论',
        x: 88,
        y: 628,
        width: 664,
        height: 52,
        text: '发现：当分得的结果不够 1 个整数时，就需要用分数来表示。',
        style: { fontSize: 22, fontWeight: 700, color: '#7A5608', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'frac-why-situation', name: '分物情境卡片', x: 120, y: 210, width: 800, height: 716 },
  );

  // 右上：两张翻转卡片
  const flipAvg = flip({
    id: 'frac-why-flip-avg',
    name: '翻转卡片 · 必须是平均分',
    x: 960,
    y: 210,
    width: 408,
    height: 250,
    radius: 26,
    titleSize: 25,
    bodySize: 19,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '随便掰成两份，是 1/2 吗？', body: '把月饼掰成一大一小两块，\n每块都能叫 1/2 吗？点击翻面。', background: '#FFFFFF', color: C.ink, accent: C.berry },
    back: { title: '必须是「平均分」', body: '只有把整体平均分成 2 份，\n每份才是它的 1/2；\n两块不一样大，就不能叫 1/2。', background: C.berryDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  const flipScore = flip({
    id: 'frac-why-flip-score',
    name: '翻转卡片 · 分数是什么数',
    x: 1384,
    y: 210,
    width: 408,
    height: 250,
    radius: 26,
    titleSize: 25,
    bodySize: 19,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '分数到底是什么数？', body: '比 1 还小的一半，\n能用整数表示吗？点击翻面。', background: '#FFFFFF', color: C.ink, accent: C.teal },
    back: { title: '分数：表示部分与整体', body: '把 1 个整体平均分成若干份，\n表示这样 1 份或几份的数，\n就叫做分数。', background: C.tealDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  animate(flipAvg, 'hoverLift');
  animate(flipScore, 'hoverLift');
  interact(flipAvg, 'click', [act.audio('frac-audio-click', false)]);
  interact(flipScore, 'click', [act.audio('frac-audio-click', false)]);

  // 右下：学习目标清单
  const goalItems = [
    { icon: 'target', color: C.orangeDeep, tint: C.orangePale, text: '认识分数：知道分数各部分的名称，会读、会写简单的分数。' },
    { icon: 'chartPie', color: C.tealDeep, tint: C.tealPale, text: '理解几分之一：把整体平均分成几份，每份是它的几分之一。' },
    { icon: 'layers', color: C.berryDeep, tint: C.berryPale, text: '认识几分之几：会表示几分之几，会比较同分母或同分子分数的大小。' },
    { icon: 'sparkles', color: C.orangeDeep, tint: C.orangePale, text: '会用分数：能在食物、时间、测量中找分数，解决简单的生活问题。' },
  ];
  const goalChildren: SceneNode[] = [
    panelBg('frac-why-goals-bg', '学习目标底板', 832, 438, 28),
    icon({
      id: 'frac-why-goals-icon',
      name: '目标卡片图标',
      x: 28,
      y: 20,
      width: 44,
      height: 44,
      icon: 'target',
      color: C.orangeDeep,
      strokeWidth: 2,
      background: { type: 'solid', color: C.orangePale },
      radius: 14,
    }),
    t({ id: 'frac-why-goals-title', name: '学习目标标题', x: 86, y: 20, width: 380, height: 44, text: '本课学习目标', style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'frac-why-goals-pill',
      name: '目标进度标签',
      x: 600,
      y: 26,
      width: 204,
      height: 32,
      text: '示例进度 1 / 4',
      background: { type: 'solid', color: C.tealPale },
      radius: 16,
      padding: 4,
      style: { fontSize: 18, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  goalItems.forEach((item, index) => {
    const rowY = 68 + index * 54;
    goalChildren.push(
      icon({
        id: `frac-why-goal-${index + 1}-icon`,
        name: `目标 ${index + 1} 图标`,
        x: 28,
        y: rowY + 2,
        width: 38,
        height: 38,
        icon: item.icon,
        color: item.color,
        strokeWidth: 2,
        background: { type: 'solid', color: item.tint },
        radius: 12,
      }),
      t({
        id: `frac-why-goal-${index + 1}`,
        name: `学习目标 ${index + 1}`,
        x: 78,
        y: rowY,
        width: 726,
        height: 44,
        text: item.text,
        style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    );
  });
  const goalProgress = progress({
    id: 'frac-why-progress',
    name: '学习目标完成进度',
    x: 28,
    y: 288,
    width: 776,
    height: 30,
    value: 25,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.teal,
    fillColor2: C.tealLight,
    radius: 15,
    showLabel: true,
    labelColor: C.body,
    fontSize: 19,
    labelPosition: 'right',
  });
  const readyBtn = btn({
    id: 'frac-why-ready',
    name: '我准备好了按钮',
    x: 28,
    y: 344,
    width: 196,
    height: 48,
    label: '我准备好了',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 21, radius: 24, paddingX: 18 },
  });
  const readyYes = t({
    id: 'frac-why-ready-yes',
    name: '目标确认提示（初始隐藏）',
    x: 240,
    y: 348,
    width: 564,
    height: 40,
    text: '目标已确认！点击「认识二分之一」出发吧。',
    background: { type: 'solid', color: C.orangePale },
    radius: 14,
    padding: 6,
    visible: false,
    style: { fontSize: 20, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  interact(readyBtn, 'click', [
    act.toggleVar('frac_why_ready'),
    act.branch(when('frac_why_ready', 'truthy'), [act.show('frac-why-ready-yes', 'pop'), act.audio('frac-audio-chime', false)], [act.hide('frac-why-ready-yes', 'fade')]),
  ]);
  animate(readyBtn, 'pop', { trigger: 'click', duration: 380 });
  wirePress(readyBtn);
  goalChildren.push(
    goalProgress,
    readyBtn,
    readyYes,
    t({
      id: 'frac-why-goals-note',
      name: '目标清单快捷键提示',
      x: 28,
      y: 404,
      width: 776,
      height: 28,
      text: '提示：按 G 键可以显示或隐藏这份目标清单。',
      style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const goals = group(goalChildren, { id: 'frac-why-goals', name: '学习目标清单卡片', x: 960, y: 488, width: 832, height: 438 });

  // 底部导航
  const prev = navPrev('frac-why-prev');
  const next = navNext('frac-why-next', '认识二分之一', 1600, 200, [act.goto('frac-half')]);
  const hint = footerHint('frac-why-hint', '先点两个情境的光点，再翻一翻上面的卡片，最后点「我准备好了」确认目标');

  add(p, kick, num, title, lead, situation, flipAvg, flipScore, goals, prev, next, hint);

  for (const spot of [hsApple, hsMooncake]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  // 页面级交互：进入重置目标状态、快捷键切换目标与跳页、点击空白收起确认提示
  interact(p, 'pageEnter', [act.setVar('frac_why_ready', 'false'), act.hide('frac-why-ready-yes', 'none')]);
  interact(p, 'keyDown', [act.toggle('frac-why-goals', 'fade')], { key: 'g' });
  interact(p, 'keyDown', [act.goto('frac-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('frac-half')], { key: '3' });
  interact(p, 'backgroundClick', [act.hide('frac-why-ready-yes', 'fade')]);

  // 入场节奏：标题 → 情境卡 → 翻转卡 → 目标清单 → 底部导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(situation, 'slideInLeft', { duration: 540 });
  animate(flipAvg, 'riseIn', { duration: 420 });
  animate(flipScore, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(goals, 'riseIn', { duration: 460 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '我们先来看两个分东西的小情境。情境 A：2 个苹果平均分给 2 个人，每人分得 1 个，正好用整数 1 表示。情境 B：1 个月饼平均分给 2 个人，每人只分到半块，比 1 个少，整数就不够用了。这时我们就请出一个新的数——分数，每人分得它的 1/2。请大家点击两个情境里的光点，读一读说明，再想一想：为什么「随便掰成两块」不叫 1/2？翻一翻右边的两张卡片，你会找到答案：只有平均分，每份才是它的 1/2。',
    goal: '通过分苹果与分月饼的对比，理解产生分数的现实需要，明确「平均分」是分数的前提，并了解本课学习目标。',
    points: [
      '2 个苹果平均分给 2 个人，每人 1 个，可以用整数 1 表示。',
      '1 个月饼平均分给 2 个人，每人半块，不够 1 个整数，需要用一个新数 1/2 来表示。',
      '分数的前提是「平均分」：每份一样大，才能用分数表示；随便掰成两块不能叫 1/2。',
      '本课四个学习目标：认识分数、理解几分之一、认识几分之几、会用分数。',
    ],
    question: '把一块月饼掰成一大一小两块，大的那块能叫它的 1/2 吗？为什么？',
    answer: '不能。两块不一样大，不是平均分；只有平均分成 2 份，每份才是它的 1/2。',
    operation:
      '依次点击情境 A、情境 B 的光点查看说明；点击两张翻转卡片看「平均分」与「分数概念」；点击「我准备好了」确认目标，再点击「认识二分之一」或按数字键 3 进入下一页；按 G 键可显示或隐藏目标清单。',
    transition: '知道了为什么需要分数，接下来我们就从最熟悉的「二分之一」开始，认识分数各部分的名称。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 认识二分之一
function buildHalfPage(): Page {
  const p = page(
    'frac-half',
    '认识二分之一',
    { type: 'gradient', color: '#FFF9EE', color2: '#FDE9CB', angle: 160 },
    { type: 'zoom', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-half-kicker', '02 · 认识二分之一');
  const num = pageNum('frac-half-num', '03 / 10');
  const title = pageTitle('frac-half-title', '把 1 个物体平均分成 2 份，每份是它的 1/2');
  const lead = pageLead('frac-half-lead', '对折一次，涂色 1 份——看图中的圆形和长方形，找出分子、分母和分数线。只有平均分，才能用分数表示。');

  // 图示上的四个热点
  const hsAverage = hotspot({
    id: 'frac-half-hs-average',
    name: '热点 · 平均分',
    x: 155,
    y: 143,
    width: 48,
    height: 48,
    label: '平均分',
    tip: '对折后两边完全重合，这就叫平均分。只有平均分，每一份才是整体的一半，才能用 1/2 表示！',
    color: C.orange,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });
  const hsNumerator = hotspot({
    id: 'frac-half-hs-numerator',
    name: '热点 · 分子',
    x: 60,
    y: 334,
    width: 48,
    height: 48,
    label: '分子',
    tip: '分子表示取了其中的几份。1/2 的分子是 1，表示取了其中的 1 份。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });
  const hsLine = hotspot({
    id: 'frac-half-hs-line',
    name: '热点 · 分数线',
    x: 436,
    y: 370,
    width: 48,
    height: 48,
    label: '分数线',
    tip: '分数线表示平均分，写在分子和分母的中间，读作「分之」。',
    color: C.orangeDeep,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 310,
  });
  const hsDenominator = hotspot({
    id: 'frac-half-hs-denominator',
    name: '热点 · 分母',
    x: 60,
    y: 396,
    width: 48,
    height: 48,
    label: '分母',
    tip: '分母表示把整体平均分成了几份。1/2 的分母是 2，表示平均分成 2 份。',
    color: C.teal,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });

  // 左侧：对折图示卡片
  const figure = group(
    [
      panelBg('frac-half-figure-bg', '对折图示底板', 760, 520, 28),
      img({
        id: 'frac-half-image',
        name: '圆形与长方形对折图示',
        x: 20,
        y: 16,
        width: 720,
        height: 436,
        assetId: 'frac-asset-half',
        fit: 'contain',
        radius: 20,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '圆形与长方形对折平均分成 2 份的图示，并标注 1/2 的分子、分数线与分母',
      }),
      hsAverage,
      hsNumerator,
      hsLine,
      hsDenominator,
      t({
        id: 'frac-half-caption',
        name: '对折步骤提示',
        x: 20,
        y: 462,
        width: 720,
        height: 40,
        text: '对折一次 → 平均分成 2 份 → 涂色 1 份 → 写作 1/2',
        background: { type: 'solid', color: C.tealPale },
        radius: 14,
        padding: 6,
        style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'frac-half-figure', name: '二分之一折叠图示卡片', x: 120, y: 210, width: 760, height: 520 },
  );

  // 左侧下方：读数条与提示
  const readStrip = t({
    id: 'frac-half-read',
    name: '读法与写法条',
    x: 120,
    y: 746,
    width: 760,
    height: 80,
    text: '读作：二分之一　｜　写作：1/2　｜　表示：平均分成 2 份，取 1 份',
    background: { type: 'solid', color: C.orangePale },
    radius: 18,
    padding: 8,
    style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const tipBtn = btn({
    id: 'frac-half-tip-btn',
    name: '小提示按钮',
    x: 120,
    y: 840,
    width: 156,
    height: 52,
    label: '小提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 26, paddingX: 16 },
  });
  interact(tipBtn, 'click', [act.toggle('frac-half-tip', 'rise')]);
  wirePress(tipBtn);
  const tipText = t({
    id: 'frac-half-tip',
    name: '分数各部分小提示（初始隐藏）',
    x: 292,
    y: 840,
    width: 588,
    height: 54,
    text: '分子表示取了几份，分母表示平均分成了几份，分数线表示平均分。',
    background: { type: 'solid', color: C.yellowPale },
    radius: 16,
    padding: 8,
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const thinkText = t({
    id: 'frac-half-think',
    name: '想一想与写分数提示',
    x: 120,
    y: 902,
    width: 760,
    height: 56,
    text: '想一想：2 份合起来是 2/2，也就是整个圆，等于 1。\n写分数：先写分数线，再写分母，最后写分子。',
    style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true },
  });

  // 右上：填空题
  const fillNode = fillBlank({
    id: 'frac-half-fill',
    name: '分数各部分名称填空',
    x: 920,
    y: 210,
    width: 880,
    height: 326,
    prefix: '写一写 · 分数各部分',
    question: '把一张圆形纸片平均分成 2 份，涂色 1 份：涂色部分是它的 ____，这个分数的分母是 ____，分子是 ____。',
    blanks: [
      { id: 'frac-half-blank1', label: '第 1 空 · 涂色部分是它的', placeholder: '如：1/2', answers: ['1/2', '二分之一'], width: 150 },
      { id: 'frac-half-blank2', label: '第 2 空 · 分母是', placeholder: '分母', answers: ['2'], width: 100 },
      { id: 'frac-half-blank3', label: '第 3 空 · 分子是', placeholder: '分子', answers: ['1'], width: 100 },
    ],
    explanation: '把整体平均分成 2 份，分母写 2；取其中 1 份，分子写 1，写作 1/2，读作二分之一。',
    correctText: '全部填对！分母 2 表示平均分成 2 份，分子 1 表示取 1 份。',
    wrongText: '再想想：先写分数线，再写分母，最后写分子。',
    variableName: 'frac_half_blank',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#FFF9EE',
      inputBorder: '#E8C99A',
      focusColor: C.orange,
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 24,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 右下：选择题
  const quizNode = quiz({
    id: 'frac-half-quiz',
    name: '选择题 · 哪种分法是二分之一',
    x: 920,
    y: 550,
    width: 880,
    height: 400,
    prefix: '选一选 · 第 1 题',
    question: '下面哪种分法，每份是它的二分之一？',
    options: [
      { id: 'frac-half-opt-a', text: '把一个月饼随便掰成 2 块，取其中 1 块', correct: false },
      { id: 'frac-half-opt-b', text: '把一个圆平均分成 2 份，取其中 1 份', correct: true },
      { id: 'frac-half-opt-c', text: '把一个圆平均分成 3 份，取其中 1 份', correct: false },
      { id: 'frac-half-opt-d', text: '把两个圆平均分成 2 份，取其中 1 份', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_half_quiz',
    explanation: '必须是「平均分」：把一个整体平均分成 2 份，取其中 1 份，才是它的 1/2。',
    correctText: '答对啦！平均分成 2 份，每份才是 1/2。',
    wrongText: '再想想：先看有没有平均分，再看分成了几份。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#FFF8EA',
      optionHoverBg: '#FFEED2',
      accent: C.berry,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 25,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const prev = navPrev('frac-half-prev');
  const next = navNext('frac-half-next', '折一折 涂一涂', 1600, 200, [act.goto('frac-fold')]);
  const hint = footerHint('frac-half-hint', '点一点图示上的 4 个光点认识分子、分母、分数线，再完成右边的填空和选择');

  add(p, kick, num, title, lead, figure, readStrip, tipBtn, tipText, thinkText, fillNode, quizNode, prev, next, hint);

  for (const spot of [hsAverage, hsNumerator, hsLine, hsDenominator]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  // 页面级交互
  interact(p, 'pageEnter', [act.setVar('frac_half_blank', '0'), act.setVar('frac_half_quiz', '0'), act.hide('frac-half-tip', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('frac-half-tip', 'fade')]);

  // 入场节奏
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(figure, 'zoomIn', { duration: 560 });
  animate(readStrip, 'riseIn', { duration: 400 });
  animate(tipBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(thinkText, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(fillNode, 'slideInRight', { duration: 540 });
  animate(quizNode, 'riseIn', { duration: 480 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 3,
    script:
      '请大家先看左边的图示：把一张圆形纸片对折一次，两边完全重合，就平均分成了 2 份；把其中 1 份涂上颜色，涂色部分就是整个圆的 1/2。长方形纸片对折后也一样，每份是它的 1/2。请大家依次点击图上的四个光点：分子 1 表示取了 1 份，分数线表示平均分，分母 2 表示平均分成 2 份，对折线告诉我们必须是平均分。我们一起读一读：二分之一，写作 1/2。然后完成右边的填空和选择，检验一下自己是不是真的懂了。',
    goal: '理解 1/2 的含义：把一个物体平均分成 2 份，每份是它的 1/2；认识分数各部分名称，会读、会写 1/2。',
    points: [
      '对折后两边完全重合，就是平均分；平均分是分数成立的先决条件。',
      '平均分成 2 份，涂色 1 份，涂色部分就是它的 1/2，读作二分之一。',
      '分数各部分名称：分子（取了几份）、分数线（平均分）、分母（平均分成几份）。',
      '写分数时先写分数线，再写分母，最后写分子。',
    ],
    question: '把一张圆纸片平均分成 2 份，涂色 1 份，涂色部分是这个圆的多少？它的分母和分子分别是几？',
    answer: '涂色部分是这个圆的 1/2，读作二分之一；分母是 2，表示平均分成 2 份；分子是 1，表示取了 1 份。',
    operation:
      '点击图上「平均分」「分子」「分数线」「分母」四个光点查看说明；完成右侧填空题并提交，再选择右侧选择题；点击「小提示」按钮可以显示或隐藏分数各部分的口诀；按 R 键可重置本页，按 F 键进入全屏。',
    transition: '认识了 1/2，如果平均分成 3 份、4 份甚至更多份，每份又是几分之一呢？我们来折一折、涂一涂。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 折一折涂一涂
function buildFoldPage(): Page {
  const p = page(
    'frac-fold',
    '折一折涂一涂',
    { type: 'gradient', color: '#FFF8E8', color2: '#FFE8C6', angle: 150 },
    { type: 'circle', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-fold-kicker', '03 · 折一折 涂一涂');
  const num = pageNum('frac-fold-num', '04 / 10');
  const title = pageTitle('frac-fold-title', '折一折、涂一涂：认识几分之一');
  const lead = pageLead('frac-fold-lead', '拖动滑块改变平均分的份数：把 1 个圆平均分成几份，涂色 1 份就是它的几分之一。分母是几，每份就是几分之一。');

  // 左侧：份数演示舞台
  const bigFrac = t({
    id: 'frac-fold-big-frac',
    name: '动态分数 1/n',
    x: 24,
    y: 62,
    width: 252,
    height: 122,
    text: '1/{{frac_parts}}',
    background: { type: 'solid', color: '#FFF6E2' },
    radius: 24,
    padding: 4,
    style: { fontFamily: NUM_FONT, fontSize: 92, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const sliderNode = slider({
    id: 'frac-fold-slider',
    name: '平均分份数滑块',
    x: 24,
    y: 198,
    width: 672,
    height: 108,
    label: '平均分成几份',
    min: 2,
    max: 12,
    step: 1,
    value: 4,
    unit: '份',
    decimals: 0,
    showValue: true,
    variableName: 'frac_parts',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.orange,
    thumbColor: C.berry,
    textColor: C.ink,
    fontSize: 22,
  });
  const checkBtn = btn({
    id: 'frac-fold-check',
    name: '判断几分之一按钮',
    x: 24,
    y: 314,
    width: 232,
    height: 46,
    label: '判断几分之一',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 21, radius: 23, paddingX: 16 },
  });
  const foldBranch = act.branch(
    when('frac_parts', 'gte', '8'),
    [act.setVar('frac_size_hint', '份数在 8 份以上，每份很小，是几分之一里最小的一档。')],
    [
      act.branch(
        when('frac_parts', 'gte', '5'),
        [act.setVar('frac_size_hint', '份数在 5～7 份之间，每份较小。')],
        [
          act.branch(
            when('frac_parts', 'eq', '4'),
            [act.setVar('frac_size_hint', '平均分成 4 份，每份是四分之一。')],
            [
              act.branch(
                when('frac_parts', 'eq', '3'),
                [act.setVar('frac_size_hint', '平均分成 3 份，每份是三分之一。')],
                [act.setVar('frac_size_hint', '平均分成 2 份，每份是二分之一，每份最大。')],
              ),
            ],
          ),
        ],
      ),
    ],
  );
  interact(checkBtn, 'click', [act.audio('frac-audio-click', false), foldBranch]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const foldStage = group(
    [
      panelBg('frac-fold-stage-bg', '折一折舞台底板', 720, 372, 28),
      icon({
        id: 'frac-fold-stage-icon',
        name: '舞台图标',
        x: 24,
        y: 12,
        width: 42,
        height: 42,
        icon: 'layers',
        color: C.orangeDeep,
        strokeWidth: 2,
        background: { type: 'solid', color: C.orangePale },
        radius: 12,
      }),
      t({
        id: 'frac-fold-stage-title',
        name: '舞台标题',
        x: 76,
        y: 12,
        width: 420,
        height: 40,
        text: '折一折：把 1 个圆平均分成几份？',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-fold-parts-pill',
        name: '份数标签',
        x: 592,
        y: 16,
        width: 104,
        height: 34,
        text: '{{frac_parts}} 份',
        background: { type: 'solid', color: C.berryPale },
        radius: 17,
        padding: 4,
        style: { fontSize: 22, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      bigFrac,
      t({
        id: 'frac-fold-desc',
        name: '动态分数说明',
        x: 300,
        y: 66,
        width: 396,
        height: 58,
        text: '把 1 个圆平均分成 {{frac_parts}} 份，涂色 1 份就是 1/{{frac_parts}}。',
        style: { fontSize: 23, fontWeight: 700, color: C.ink, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
      t({
        id: 'frac-fold-hint',
        name: '动态判断提示',
        x: 300,
        y: 126,
        width: 396,
        height: 58,
        text: '{{frac_size_hint|拖动滑块后点击「判断几分之一」}}',
        background: { type: 'solid', color: C.tealPale },
        radius: 14,
        padding: 8,
        style: { fontSize: 20, fontWeight: 600, color: C.tealDeep, lineHeight: 1.35, valign: 'middle', wrap: true },
      }),
      sliderNode,
      checkBtn,
      t({
        id: 'frac-fold-check-tip',
        name: '判断按钮说明',
        x: 270,
        y: 318,
        width: 426,
        height: 36,
        text: '拖动滑块后点我，看看每份的大小和分数名称有什么变化',
        style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'frac-fold-stage', name: '折一折演示舞台', x: 120, y: 210, width: 720, height: 372 },
  );

  // 左下：四步步骤条
  const stepNode = stepper({
    id: 'frac-fold-stepper',
    name: '折纸认分数四步',
    x: 120,
    y: 596,
    width: 720,
    height: 354,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'frac_step',
    steps: [
      { id: 'frac-fold-step1', title: '对折', desc: '把纸片或圆形对折一次，两边完全重合。', icon: 'layers' },
      { id: 'frac-fold-step2', title: '数份数', desc: '数一数平均分成了几份，分母就是几。', icon: 'list' },
      { id: 'frac-fold-step3', title: '涂色', desc: '涂色其中的 1 份，分子就是 1。', icon: 'edit' },
      { id: 'frac-fold-step4', title: '写分数', desc: '写作 1/几，读作「几分之一」。', icon: 'book' },
    ],
    style: {
      accent: C.orangeDeep,
      doneColor: C.teal,
      lineColor: '#EBD6B6',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 22,
      descSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右侧：分数墙卡片
  const hsWallHalf = hotspot({
    id: 'frac-fold-hs-half',
    name: '热点 · 分数墙 1/2',
    x: 321,
    y: 133,
    width: 48,
    height: 48,
    label: '1/2',
    tip: '把整体平均分成 2 份，每份是 1/2；在分数墙里，1/2 的格子比 1/3、1/4 都长，说明每份更大。',
    color: C.orange,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 330,
  });
  const hsWallEighth = hotspot({
    id: 'frac-fold-hs-eighth',
    name: '热点 · 分数墙 1/8',
    x: 192,
    y: 334,
    width: 48,
    height: 48,
    label: '1/8',
    tip: '平均分成 8 份，每份是 1/8；份数越多，每份越短，分数就越小。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const wallCard = group(
    [
      panelBg('frac-fold-wall-bg', '分数墙卡片底板', 940, 424, 28),
      t({
        id: 'frac-fold-wall-title',
        name: '分数墙标题',
        x: 24,
        y: 12,
        width: 700,
        height: 36,
        text: '分数墙：同样大的整体，平均分的份数越多，每份越小',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-fold-wall-hint',
        name: '分数墙操作提示',
        x: 730,
        y: 16,
        width: 186,
        height: 30,
        text: '点击光点看比较',
        style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      img({
        id: 'frac-fold-wall-image',
        name: '分数墙图示',
        x: 30,
        y: 46,
        width: 880,
        height: 371,
        assetId: 'frac-asset-wall',
        fit: 'contain',
        radius: 16,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '分数墙图示：同样长的整体分别平均分成 1、2、3、4、6、8 份，显示 1/2、1/3、1/4、1/6、1/8 的大小关系',
      }),
      hsWallHalf,
      hsWallEighth,
    ],
    { id: 'frac-fold-wall-card', name: '分数墙卡片', x: 860, y: 210, width: 940, height: 424 },
  );

  // 右下：每份占比柱状图
  const foldChart = chart({
    id: 'frac-fold-chart',
    name: '每份占整体百分比柱状图',
    x: 860,
    y: 648,
    width: 940,
    height: 302,
    chartType: 'bar',
    title: '把 1 个整体平均分成 n 份，每份占整体的百分比（示例数据）',
    categories: ['1/2', '1/3', '1/4', '1/6', '1/8', '1/12'],
    series: [{ name: '每份占整体', values: [50, 33.3, 25, 16.7, 12.5, 8.3], color: C.orange }],
    options: {
      palette: [C.orange, C.teal, C.berry, C.yellow],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 60,
      smooth: false,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 19,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#D9C4A0',
      gridColor: '#F5E8D2',
      barRadius: 8,
      background: '#FFFFFF',
      radius: 22,
      padding: 16,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const prev = navPrev('frac-fold-prev');
  const next = navNext('frac-fold-next', '几分之几', 1600, 200, [act.goto('frac-more')]);
  const hint = footerHint('frac-fold-footer-hint', '拖动滑块改变份数，再点「判断几分之一」；分数墙上的 1/2 和 1/8 光点也可以点一点');

  add(p, kick, num, title, lead, foldStage, stepNode, wallCard, foldChart, prev, next, hint);

  for (const spot of [hsWallHalf, hsWallEighth]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  // 页面级交互：进入重置份数与提示；快捷键重置与全屏
  interact(p, 'pageEnter', [
    act.setVar('frac_parts', '4'),
    act.setVar('frac_size_hint', '拖动滑块后点击「判断几分之一」'),
    act.setVar('frac_step', '0'),
  ]);
  interact(p, 'keyDown', [act.setVar('frac_parts', '4'), act.setVar('frac_step', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  // 入场节奏：标题 → 舞台 → 步骤条 → 分数墙 → 柱状图 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(foldStage, 'zoomIn', { duration: 560 });
  animate(stepNode, 'slideInLeft', { duration: 520 });
  animate(wallCard, 'slideInRight', { duration: 560 });
  animate(foldChart, 'riseIn', { duration: 480 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  // 循环小动画：动态分数轻轻上下浮动，吸引学生注意
  animate(bigFrac, 'float', { startMode: 'delay', delay: 1600, duration: 2600, repeat: -1, yoyo: true });

  richNotes(p, {
    minutes: 4,
    script:
      '刚才我们把圆形平均分成了 2 份，认识了 1/2。如果平均分成 3 份、4 份、6 份甚至 12 份，每份又是几分之一呢？请大家拖动舞台上的滑块，把份数从 2 一直拖到 12，一边拖一边读：平均分成几份，每份就是它的几分之一。看一看动态分数 1/几的变化，再点「判断几分之一」，让课件帮我们读出每份的大小变化。然后把注意力放到右边的分数墙上：同样长的一条，分的份数越多，每一小格就越短，说明每份越小。下面的柱状图用数字告诉我们：1/2 占整体的 50%，1/4 占 25%，1/12 只有大约 8.3%。最后点一点步骤条，记住折纸认分数的四个步骤。',
    goal: '经历折一折、涂一涂的过程，理解「几分之一」的含义，体会平均分的份数越多，每份越小。',
    points: [
      '把一个整体平均分成 n 份，涂色 1 份就是它的 1/n，读作「n 分之 1」。',
      '分母 n 表示平均分成的份数，分子 1 表示取了 1 份。',
      '同样大的整体，平均分的份数越多，每份越小；份数越少，每份越大。',
      '折纸四步：对折 → 数份数 → 涂色 → 写分数。',
    ],
    question: '把同样大的圆平均分成 4 份和平均分成 8 份，哪一份更大？为什么？',
    answer: '平均分成 4 份的一份更大。因为整体一样大，分成的份数越少，每份就越大；份数越多，每份越小。',
    operation:
      '拖动滑块把份数调到 2～12，观察「1/几」和右侧提示的变化；点击「判断几分之一」让条件分支给出对应说明；点击分数墙上的 1/2、1/8 光点进行比较；点击左侧步骤条切换四步；按 R 键重置本页，按 F 键全屏。',
    transition: '会认几分之一了，如果涂色不止 1 份，比如涂 3 份、5 份，又该怎么表示呢？我们一起进入「几分之几」。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 几分之几
function buildMorePage(): Page {
  const p = page(
    'frac-more',
    '几分之几',
    { type: 'gradient', color: '#FFF9EE', color2: '#FFEBD1', angle: 165 },
    { type: 'slideUp', duration: 480, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-more-kicker', '04 · 认识几分之几');
  const num = pageNum('frac-more-num', '05 / 10');
  const title = pageTitle('frac-more-title', '取其中几份，就是几分之几');
  const lead = pageLead('frac-more-lead', '把 1 个整体平均分成几份，取其中的几份，就用几分之几来表示。先读分母，再读分子。');

  // 左上：巧克力方格图卡片
  const hsChocoCell = hotspot({
    id: 'frac-more-hs-cell',
    name: '热点 · 每格 1/12',
    x: 97,
    y: 59,
    width: 44,
    height: 44,
    label: '1/12',
    tip: '整块巧克力平均分成 12 格，每一格就是它的 1/12。分母 12 表示总格数。',
    color: C.orange,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 310,
  });
  const hsChocoShaded = hotspot({
    id: 'frac-more-hs-shaded',
    name: '热点 · 涂色 5 格',
    x: 224,
    y: 59,
    width: 44,
    height: 44,
    label: '涂色 5 格',
    tip: '涂色的 5 格就是 12 份中的 5 份，写作 5/12，读作十二分之五。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });
  const chocoCard = group(
    [
      panelBg('frac-more-choco-bg', '巧克力卡片底板', 560, 340, 28),
      img({
        id: 'frac-more-choco-img',
        name: '巧克力方格图',
        x: 14,
        y: 8,
        width: 532,
        height: 250,
        assetId: 'frac-asset-chocolate',
        fit: 'contain',
        radius: 18,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '巧克力方格图：整块平均分成 12 格，涂色 5 格，表示 5/12',
      }),
      hsChocoCell,
      hsChocoShaded,
      t({
        id: 'frac-more-choco-cap',
        name: '巧克力图注',
        x: 14,
        y: 262,
        width: 532,
        height: 72,
        text: '把一整块巧克力平均分成 12 格，涂色 5 格就是 5/12。\n读作：十二分之五；分母 12 表示总格数，分子 5 表示涂色格数。\n每 1 格是 1/12，5 格就是 5 个 1/12。',
        style: { fontSize: 17, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true },
      }),
    ],
    { id: 'frac-more-choco-card', name: '巧克力分数卡片', x: 120, y: 210, width: 560, height: 340 },
  );

  // 中上：分数各部分名称表格
  const tableCap = t({
    id: 'frac-more-table-cap',
    name: '表格标题',
    x: 700,
    y: 210,
    width: 620,
    height: 32,
    text: '分数各部分名称（示例）：分母在下，分子在上',
    style: { fontSize: 21, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const nameTable = table({
    id: 'frac-more-table',
    name: '分数各部分名称表',
    x: 700,
    y: 242,
    width: 620,
    height: 276,
    columns: ['分数', '读作', '分子', '分母'],
    rows: [
      ['2/5', '五分之二', '2', '5'],
      ['3/4', '四分之三', '3', '4'],
      ['5/8', '八分之五', '5', '8'],
    ],
    columnWeights: [1.0, 1.4, 0.9, 0.9],
    style: {
      headerBg: C.tealDeep,
      headerColor: '#FFFFFF',
      rowBg: '#FFFFFF',
      altRowBg: '#FFF6E6',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 21,
      headerFontSize: 21,
      paddingX: 14,
      rowHeight: 52,
      headerHeight: 56,
      radius: 20,
      align: 'center',
    },
    shadow: cardShadow,
  });
  const tableNote = t({
    id: 'frac-more-table-note',
    name: '读分数提示',
    x: 700,
    y: 524,
    width: 620,
    height: 32,
    text: '读分数：先读分母，再读分子，如 3/4 读作四分之三。',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右上：翻转卡片
  const moreFlip = flip({
    id: 'frac-more-flip',
    name: '翻转卡片 · 5/8 表示什么',
    x: 1340,
    y: 210,
    width: 460,
    height: 340,
    radius: 26,
    titleSize: 27,
    bodySize: 20,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '5/8 表示什么？', body: '把 1 个整体平均分成 8 份，\n取了几份？点击翻面看看吧。', background: '#FFFFFF', color: C.ink, accent: C.orangeDeep },
    back: { title: '5/8 · 八分之五', body: '把整体平均分成 8 份，\n取其中的 5 份，就是 5/8。\n分母 8 表示份数，分子 5 表示取的份数。', background: C.orangeDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  animate(moreFlip, 'hoverLift');
  interact(moreFlip, 'click', [act.audio('frac-audio-click', false)]);

  // 左下：连线配对
  const matchNode = matching({
    id: 'frac-more-match',
    name: '分法与分数连线配对',
    x: 120,
    y: 566,
    width: 820,
    height: 384,
    prompt: '连线配对：把分法与对应的分数连起来',
    leftTitle: '分法',
    rightTitle: '分数',
    pairs: [
      { id: 'frac-more-pair1', left: '把一张纸平均分成 5 份，涂色 2 份', right: '五分之二（2/5）' },
      { id: 'frac-more-pair2', left: '把一个圆平均分成 4 份，涂色 3 份', right: '四分之三（3/4）' },
      { id: 'frac-more-pair3', left: '把一条线段平均分成 8 份，取 5 份', right: '八分之五（5/8）' },
      { id: 'frac-more-pair4', left: '把一个正方形平均分成 6 份，涂色 4 份', right: '六分之四（4/6）' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'frac_more_match',
    explanation: '分母表示平均分成的份数，分子表示取的份数：2/5、3/4、5/8、4/6。',
    correctText: '配对全部正确！分母看份数，分子看取的份数。',
    wrongText: '有配对不正确，再读一读分法里的份数和取的份数。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#FFF1DA',
      correctColor: C.green,
      wrongColor: C.berry,
      accent: C.orangeDeep,
      fontSize: 19,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右下：分数排序
  const sortNode = sortable({
    id: 'frac-more-sort',
    name: '同分母分数从小到大排序',
    x: 956,
    y: 566,
    width: 844,
    height: 384,
    prompt: '拖拽排序：把下面四个分数从小到大排一排',
    items: [
      { id: 'frac-more-sort-a', text: '7/8' },
      { id: 'frac-more-sort-b', text: '1/8' },
      { id: 'frac-more-sort-c', text: '5/8' },
      { id: 'frac-more-sort-d', text: '3/8' },
    ],
    correctOrder: ['frac-more-sort-b', 'frac-more-sort-d', 'frac-more-sort-c', 'frac-more-sort-a'],
    orientation: 'horizontal',
    shuffle: true,
    variableName: 'frac_more_sort',
    explanation: '分母都是 8，每份一样大；分子越大，取的份数越多，分数就越大：1/8 < 3/8 < 5/8 < 7/8。',
    correctText: '排序正确！分母相同，分子大的分数大。',
    wrongText: '再想想：分母相同时，比一比分子的大小。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFF8EA',
      itemBorder: '#EBCFA4',
      itemTextColor: C.ink,
      activeBg: '#FFE9C9',
      activeBorder: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      accent: C.berry,
      fontSize: 24,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const prev = navPrev('frac-more-prev');
  const next = navNext('frac-more-next', '分数比大小', 1600, 200, [act.goto('frac-compare')]);
  const hint = footerHint('frac-more-hint', '点巧克力上的光点看 5/12，再完成配对与排序；按数字键 1 回看二分之一，按 2 进入比大小');

  add(p, kick, num, title, lead, chocoCard, tableCap, nameTable, tableNote, moreFlip, matchNode, sortNode, prev, next, hint);

  for (const spot of [hsChocoCell, hsChocoShaded]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  // 页面级交互
  interact(p, 'pageEnter', [act.setVar('frac_more_match', '0'), act.setVar('frac_more_sort', '0')]);
  interact(p, 'keyDown', [act.goto('frac-half')], { key: '1' });
  interact(p, 'keyDown', [act.goto('frac-compare')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  // 入场节奏：标题 → 巧克力图 → 表格 → 翻转卡 → 配对与排序 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(chocoCard, 'slideInLeft', { duration: 540 });
  animate(tableCap, 'fadeIn', { duration: 340 });
  animate(nameTable, 'riseIn', { duration: 460 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 360 });
  animate(moreFlip, 'zoomIn', { duration: 520 });
  animate(matchNode, 'riseIn', { duration: 480 });
  animate(sortNode, 'slideInRight', { duration: 520 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 3,
    script:
      '我们已经认识了 1/2、1/3、1/4 这样的几分之一。如果涂色的不止 1 份呢？请看左上角的巧克力：整块巧克力平均分成 12 格，每一格是它的 1/12；涂色的有 5 格，就是 12 份中的 5 份，写作 5/12，读作十二分之五。点一点图上的两个光点，再翻一翻右边的卡片，说说 5/8 表示什么。接着看表格：分母在下，表示平均分成的份数；分子在上，表示取的份数。最后请同学们完成下面的连线配对和排序：分母都是 8 时，分子越大，取的份数越多，分数就越大。',
    goal: '理解几分之几的含义：把 1 个整体平均分成若干份，取其中几份就是几分之几；会读写分数并说出各部分含义，会比较同分母分数的大小。',
    points: [
      '把整体平均分成 12 份，取 5 份就是 5/12，读作十二分之五。',
      '分母表示平均分成的份数，分子表示取的份数；先读分母，再读分子。',
      '同分母分数比较大小：分母相同，分子大的分数大。',
      '分子和分母表示的意义不同，写作时先写分数线，再写分母，最后写分子。',
    ],
    question: '把一张纸平均分成 5 份，涂色 2 份，涂色部分是这张纸的几分之几？分子、分母各是几？',
    answer: '涂色部分是这张纸的 2/5，读作五分之二；分母是 5，表示平均分成 5 份；分子是 2，表示涂了 2 份。',
    operation:
      '点击巧克力图上的「每格 1/12」「涂色 5 格」两个光点；翻看右侧翻转卡片；完成下方连线配对与拖拽排序；按数字键 1 回看认识二分之一，按 2 进入分数比大小，按 F 键全屏。',
    transition: '会认几分之几了，那么 1/2 和 1/4 谁大？3/8 和 5/8 谁大？我们到比较舞台上一探究竟。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 分数大小比较
function buildComparePage(): Page {
  const p = page(
    'frac-compare',
    '分数大小比较',
    { type: 'gradient', color: '#FFF9EE', color2: '#FFE8CB', angle: 155 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-compare-kicker', '05 · 分数大小比较');
  const num = pageNum('frac-compare-num', '06 / 10');
  const title = pageTitle('frac-compare-title', '比一比：谁大？谁小？');
  const lead = pageLead('frac-compare-lead', '分子相同，分母越大，每份反而越小；分母相同，分子大的分数大。点一点「比一比」，看看中间的比较符号会怎么变。');

  // 比较符号节点（挂手动弹出片段，供「比一比」按钮播放）
  const symbolNode = t({
    id: 'frac-compare-symbol',
    name: '比较符号动态文本',
    x: 350,
    y: 116,
    width: 80,
    height: 104,
    text: '{{frac_cmp_symbol|?}}',
    style: { fontFamily: NUM_FONT, fontSize: 74, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const symbolClip = animate(symbolNode, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '符号弹出' });

  // 舞台底部按钮（作为舞台分组子节点，局部坐标）
  const compareBtn = btn({
    id: 'frac-compare-btn',
    name: '比一比谁更大按钮',
    x: 40,
    y: 348,
    width: 248,
    height: 56,
    label: '比一比，谁更大',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnBerry, fontSize: 23, radius: 28, paddingX: 20 },
  });
  const compareActions: Action[] = [
    act.hide('frac-compare-tip', 'fade'),
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_cmp_den', 'eq', '2'),
      [act.setVar('frac_cmp_symbol', '='), act.setVar('frac_cmp_hint', '1/2 和 1/2 同样大：两份一样多。')],
      [
        act.branch(
          when('frac_cmp_den', 'gt', '2'),
          [act.setVar('frac_cmp_symbol', '>'), act.setVar('frac_cmp_hint', '1/2 更大：分子相同，分母越大，每份越小。')],
          [act.setVar('frac_cmp_symbol', '<'), act.setVar('frac_cmp_hint', '分母比 2 小，每份反而更大。')],
        ),
      ],
    ),
    act.play('frac-compare-symbol', symbolClip.id),
  ];
  interact(compareBtn, 'click', compareActions);
  animate(compareBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(compareBtn);

  const resetCompareBtn = btn({
    id: 'frac-compare-reset',
    name: '重置比较按钮',
    x: 304,
    y: 348,
    width: 150,
    height: 56,
    label: '重置比较',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21, radius: 28, paddingX: 14 },
  });
  interact(resetCompareBtn, 'click', [
    act.setVar('frac_cmp_den', '4'),
    act.setVar('frac_cmp_symbol', '?'),
    act.setVar('frac_cmp_hint', '拖动滑块后点击「比一比」'),
    act.hide('frac-compare-tip', 'fade'),
  ]);
  wirePress(resetCompareBtn);

  const mnemonicBtn = btn({
    id: 'frac-compare-mnemonic-btn',
    name: '看口诀按钮',
    x: 470,
    y: 348,
    width: 160,
    height: 56,
    label: '看口诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 21, radius: 28, paddingX: 14 },
  });
  interact(mnemonicBtn, 'click', [act.toggle('frac-compare-tip', 'pop')]);
  wirePress(mnemonicBtn);
  const mnemonicNote = t({
    id: 'frac-compare-mnemonic-note',
    name: '口诀按钮说明',
    x: 646,
    y: 358,
    width: 118,
    height: 36,
    text: '点一点，记一记',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左：比较舞台卡片
  const compareStage = group(
    [
      panelBg('frac-compare-stage-bg', '比较舞台底板', 780, 420, 28),
      icon({
        id: 'frac-compare-stage-icon',
        name: '比较舞台图标',
        x: 28,
        y: 12,
        width: 42,
        height: 42,
        icon: 'chartBar',
        color: C.berryDeep,
        strokeWidth: 2,
        background: { type: 'solid', color: C.berryPale },
        radius: 12,
      }),
      t({
        id: 'frac-compare-stage-title',
        name: '比较舞台标题',
        x: 80,
        y: 12,
        width: 520,
        height: 42,
        text: '比一比：1/2 和 1/{{frac_cmp_den}}',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-compare-stage-hint',
        name: '舞台操作提示',
        x: 590,
        y: 16,
        width: 166,
        height: 32,
        text: '拖动滑块改变分母',
        style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),

      // 左侧分数卡 1/2
      shape('roundRect', { id: 'frac-compare-left-bg', name: '1/2 卡片底板', x: 40, y: 76, width: 300, height: 184, radius: 24, fill: { type: 'solid', color: C.orangePale }, stroke: { color: C.orange, width: 2.5, opacity: 1 }, shadow: softShadow }),
      t({ id: 'frac-compare-left-frac', name: '分数 1/2', x: 60, y: 82, width: 260, height: 106, text: '1/2', style: { fontFamily: NUM_FONT, fontSize: 84, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
      t({ id: 'frac-compare-left-label', name: '1/2 含义', x: 56, y: 196, width: 268, height: 40, text: '二分之一（平均分成 2 份）', style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),

      // 比较符号
      symbolNode,

      // 右侧分数卡 1/n
      shape('roundRect', { id: 'frac-compare-right-bg', name: '1/n 卡片底板', x: 440, y: 76, width: 300, height: 184, radius: 24, fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.teal, width: 2.5, opacity: 1 }, shadow: softShadow }),
      t({ id: 'frac-compare-right-frac', name: '分数 1/n', x: 460, y: 82, width: 260, height: 106, text: '1/{{frac_cmp_den}}', style: { fontFamily: NUM_FONT, fontSize: 84, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
      t({ id: 'frac-compare-right-label', name: '1/n 含义', x: 456, y: 196, width: 268, height: 40, text: '平均分成 {{frac_cmp_den}} 份，取 1 份', style: { fontSize: 18, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),

      // 动态判断提示
      t({
        id: 'frac-compare-hint',
        name: '比大小动态提示',
        x: 40,
        y: 278,
        width: 700,
        height: 56,
        text: '{{frac_cmp_hint|拖动滑块后点击「比一比」}}',
        background: { type: 'solid', color: C.yellowPale },
        radius: 16,
        padding: 10,
        style: { fontSize: 22, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      compareBtn,
      resetCompareBtn,
      mnemonicBtn,
      mnemonicNote,
    ],
    { id: 'frac-compare-stage', name: '分数比较舞台', x: 120, y: 210, width: 780, height: 420 },
  );

  // 覆盖在舞台上的口诀提示卡（初始隐藏，点击空白可收起）
  const mnemonicTip = group(
    [
      shape('roundRect', { id: 'frac-compare-tip-bg', name: '口诀提示卡底板', x: 0, y: 0, width: 720, height: 150, radius: 24, fill: { type: 'solid', color: '#FFF3DC' }, stroke: { color: C.berry, width: 2.5, opacity: 1 }, shadow: cardShadow }),
      icon({ id: 'frac-compare-tip-icon', name: '口诀提示图标', x: 22, y: 24, width: 44, height: 44, icon: 'lightbulb', color: C.berryDeep, strokeWidth: 2.2, background: { type: 'solid', color: C.berryPale }, radius: 12 }),
      t({ id: 'frac-compare-tip-title', name: '口诀提示标题', x: 78, y: 14, width: 600, height: 38, text: '比大小口诀', style: { fontSize: 24, fontWeight: 800, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-compare-tip-text',
        name: '口诀提示正文',
        x: 78,
        y: 54,
        width: 614,
        height: 84,
        text: '分子相同看分母，分母越大分数越小；\n分母相同看分子，分子越大分数越大。\n例如：1/2 > 1/4，6/9 > 4/9。',
        style: { fontSize: 22, fontWeight: 700, color: C.ink, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'frac-compare-tip', name: '比大小口诀提示卡（初始隐藏）', x: 150, y: 244, width: 720, height: 150, visible: false },
  );

  // 左下：滑块卡片
  const sliderNode = slider({
    id: 'frac-compare-slider',
    name: '比较分母滑块',
    x: 24,
    y: 14,
    width: 732,
    height: 108,
    label: '另一个分数的分母 n（比较 1/n）',
    min: 2,
    max: 12,
    step: 1,
    value: 4,
    unit: '份',
    decimals: 0,
    showValue: true,
    variableName: 'frac_cmp_den',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.teal,
    thumbColor: C.berry,
    textColor: C.ink,
    fontSize: 21,
  });
  const sliderCard = group(
    [
      panelBg('frac-compare-slider-bg', '分母滑块底板', 780, 166, 28),
      sliderNode,
      t({
        id: 'frac-compare-slider-note',
        name: '分母滑块说明',
        x: 24,
        y: 126,
        width: 732,
        height: 30,
        text: '分母越大，每份越小，1/n 越来越小，例如 1/2 > 1/4 > 1/6。',
        style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'frac-compare-slider-card', name: '分母滑块卡片', x: 120, y: 646, width: 780, height: 166 },
  );

  // 左下：规律卡片
  const ruleCard = group(
    [
      panelBg('frac-compare-rule-bg', '规律卡片底板', 780, 122, 24),
      icon({ id: 'frac-compare-rule-icon', name: '规律图标', x: 24, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 14 }),
      t({ id: 'frac-compare-rule-title', name: '规律卡片标题', x: 84, y: 8, width: 420, height: 34, text: '比大小的两条规律', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-compare-rule-body', name: '规律卡片正文', x: 84, y: 44, width: 672, height: 70, text: '分子相同：分母越大，分数越小；分母相同：分子越大，分数越大。\n比较前先观察：两个分数的分子或分母有没有相同的情况。', style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.35 } }),
    ],
    { id: 'frac-compare-rule-card', name: '比大小规律卡片', x: 120, y: 828, width: 780, height: 122 },
  );

  // 右上：柱状图
  const compareChart = chart({
    id: 'frac-compare-chart',
    name: '每份占整体百分比柱状图',
    x: 930,
    y: 210,
    width: 870,
    height: 340,
    chartType: 'bar',
    title: '1/2 到 1/6：每份占整体的百分比（示例数据）',
    categories: ['1/2', '1/3', '1/4', '1/5', '1/6'],
    series: [{ name: '每份占整体', values: [50, 33.3, 25, 20, 16.7], color: C.teal }],
    options: {
      palette: [C.teal, C.orange, C.berry, C.yellow],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 60,
      smooth: false,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 16,
      titleSize: 20,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#D9C4A0',
      gridColor: '#F5E8D2',
      barRadius: 8,
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右下：比较选择题
  const compareQuiz = quiz({
    id: 'frac-compare-quiz',
    name: '选择题 · 分数比较结果',
    x: 930,
    y: 566,
    width: 870,
    height: 384,
    prefix: '选一选 · 第 2 题',
    question: '下面哪一组分数比较的结果是正确的？',
    options: [
      { id: 'frac-compare-opt-a', text: '3/5 < 2/5', correct: false },
      { id: 'frac-compare-opt-b', text: '4/7 > 6/7', correct: false },
      { id: 'frac-compare-opt-c', text: '3/8 > 5/8', correct: false },
      { id: 'frac-compare-opt-d', text: '6/9 > 4/9', correct: true },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_compare_quiz',
    explanation: '分母相同的分数，分子大的分数大：6/9 和 4/9 的分母都是 9，分子 6 > 4，所以 6/9 > 4/9。',
    correctText: '答对啦！分母相同，分子大的分数大。',
    wrongText: '再想想：分母相同看分子，分子大的分数大。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#FFF8EA',
      optionHoverBg: '#FFEED2',
      accent: C.teal,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 25,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const prev = navPrev('frac-compare-prev');
  const next = navNext('frac-compare-next', '生活中的分数', 1600, 220, [act.goto('frac-life')]);
  const hint = footerHint('frac-compare-footer-hint', '拖动滑块改变分母，点「比一比，谁更大」看符号和提示；点「看口诀」记一记比大小的方法');

  add(
    p,
    kick,
    num,
    title,
    lead,
    compareStage,
    mnemonicTip,
    sliderCard,
    ruleCard,
    compareChart,
    compareQuiz,
    prev,
    next,
    hint,
  );

  // 页面级交互
  interact(p, 'pageEnter', [
    act.setVar('frac_cmp_den', '4'),
    act.setVar('frac_cmp_symbol', '?'),
    act.setVar('frac_cmp_hint', '拖动滑块后点击「比一比」'),
    act.setVar('frac_compare_quiz', '0'),
    act.hide('frac-compare-tip', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('frac-half')], { key: '1' });
  interact(p, 'keyDown', [act.goto('frac-more')], { key: '2' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('frac-compare-tip', 'fade')]);

  // 入场节奏：标题 → 舞台与按钮 → 滑块与规律 → 图表与选择题 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(compareStage, 'zoomIn', { duration: 560 });
  animate(compareBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 400 });
  animate(resetCompareBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(mnemonicBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 400 });
  animate(mnemonicNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(sliderCard, 'riseIn', { duration: 420 });
  animate(ruleCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 420 });
  animate(compareChart, 'chartReveal', { duration: 800 });
  animate(compareQuiz, 'slideInRight', { duration: 520 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 3,
    script:
      '同学们，分数也有大小，怎么比呢？请看左边的比较舞台：左边是 1/2，右边是 1/几，拖动下面的滑块可以改变分母。先猜一猜：分母从 2 变到 12 时，1/几会变大还是变小？再点「比一比，谁更大」，让课件帮我们亮出符号：当分母是 2 时，1/2 和 1/2 一样大；当分母比 2 大时，1/2 更大。为什么？因为分子都是 1，分母越大，平均分的份数越多，每一份就越小。再看柱状图，1/2 占整体的一半，1/4 只占四分之一，直观地验证了我们的发现。分母相同的情况怎么比？记住：分子大的分数大。最后完成右边的选择题。',
    goal: '会比较同分子分数与同分母分数的大小，能用分数意义解释比较的理由。',
    points: [
      '分子相同、分母不同的分数：分母越大，平均分的份数越多，每份越小，分数越小。',
      '分母相同、分子不同的分数：分子越大，取的份数越多，分数越大。',
      '借助图形和百分比理解：1/2 > 1/3 > 1/4 > 1/5 > 1/6。',
      '比较分数时先说清是「分子相同」还是「分母相同」，再选择比较方法。',
    ],
    question: '1/2 和 1/8 谁大？为什么分母越大，分数反而越小？',
    answer: '1/2 大。分子都是 1，把同一个整体平均分成 8 份，每份比平均分成 2 份小得多，所以 1/8 更小。',
    operation:
      '拖动「另一个分数的分母 n」滑块，再点击「比一比，谁更大」查看符号与提示；点击「看口诀」显示或隐藏口诀卡，点击空白处可收起；完成右侧选择题；按 1 回看二分之一、按 2 回看几分之几、按 R 重置本页、按 F 全屏。',
    transition: '学会了比大小，我们再去生活中找一找分数：吃的东西、时间和测量里，都藏着分数呢。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 生活中的分数
function buildLifePage(): Page {
  const p = page(
    'frac-life',
    '生活中的分数',
    { type: 'gradient', color: '#FFF8ED', color2: '#FFEDD6', angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-life-kicker', '06 · 生活中的分数');
  const num = pageNum('frac-life-num', '07 / 10');
  const title = pageTitle('frac-life-title', '生活中处处有分数');
  const lead = pageLead('frac-life-lead', '食物、时间、测量里都藏着分数——切换标签，点一点图上的光点，再完成小测。分数就在我们身边。');

  // 左上：月饼生活图 + 热点
  const hsQuarter = hotspot({
    id: 'frac-life-hs-quarter',
    name: '热点 · 月饼的 1/4',
    x: 140,
    y: 105,
    width: 44,
    height: 44,
    label: '1/4',
    tip: '把一个月饼平均分成 4 份，每份是它的 1/4；吃 1 份就是吃了这个月饼的 1/4。',
    color: C.berry,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const hsWhole = hotspot({
    id: 'frac-life-hs-whole',
    name: '热点 · 4 份合起来',
    x: 226,
    y: 186,
    width: 44,
    height: 44,
    label: '4 份是 4/4',
    tip: '4 份合起来就是 4/4，也就是整个月饼，等于 1。分子和分母相同，表示取了全部。',
    color: C.teal,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  const lifeFigure = group(
    [
      panelBg('frac-life-figure-bg', '月饼生活图底板', 560, 400, 28),
      img({
        id: 'frac-life-mooncake',
        name: '月饼生活图片',
        x: 14,
        y: 12,
        width: 532,
        height: 332,
        assetId: 'frac-asset-mooncake',
        fit: 'contain',
        radius: 18,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '月饼平均分成 4 份的生活分数图，标注每份是 1/4、2 份是 2/4',
      }),
      hsQuarter,
      hsWhole,
      t({
        id: 'frac-life-caption',
        name: '月饼图注',
        x: 14,
        y: 348,
        width: 532,
        height: 48,
        text: '月饼平均分成 4 份，每份是它的 1/4。\n4 份合起来是 4/4，也就是整个月饼。',
        style: { fontSize: 18, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.35 },
      }),
    ],
    { id: 'frac-life-figure', name: '生活中的分数图片卡片', x: 120, y: 210, width: 560, height: 400 },
  );

  // 右上：食物 / 时间 / 测量标签页
  const lifeTabs = tabs({
    id: 'frac-life-tabs',
    name: '生活中的分数标签页',
    x: 700,
    y: 210,
    width: 1100,
    height: 400,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'frac-life-tab-food',
        label: '食物',
        icon: 'heart',
        title: '食物里的分数',
        body: '把一块蛋糕平均分成 8 份，吃了 3 份就是 3/8；把一张披萨平均分成 6 块，拿走 2 块就是 2/6；把一盒牛奶平均倒进 4 个杯子，每杯是 1/4 盒。只要先看清「平均分成几份」，再数一数「取了几份」，就能写出分数。',
      },
      {
        id: 'frac-life-tab-time',
        label: '时间',
        icon: 'clock',
        title: '时间里的分数',
        body: '1 小时平均分成 2 份，每份是 1/2 小时，也就是 30 分钟；1 分钟平均分成 60 份，每份是 1/60 分钟，也就是 1 秒；一节课 40 分钟，10 分钟是 1/4 节课。时间里的分数，就是把一段时间平均分。',
      },
      {
        id: 'frac-life-tab-measure',
        label: '测量',
        icon: 'grid',
        title: '测量里的分数',
        body: '1 米平均分成 10 份，每份是 1/10 米，也就是 1 分米；1 分米平均分成 10 份，每份是 1/10 分米，也就是 1 厘米；1 千克平均分成 4 份，每份是 1/4 千克，也就是 250 克。',
      },
    ],
    style: {
      accent: C.orangeDeep,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#FFF3DF',
      activeTabColor: C.orangeDeep,
      tabColor: '#8A7458',
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 24,
      fontSize: 22,
      titleSize: 28,
      tabSize: 22,
    },
    shadow: cardShadow,
  });

  // 左下：生活分数填空
  const lifeFill = fillBlank({
    id: 'frac-life-fill',
    name: '生活中的分数填空',
    x: 120,
    y: 626,
    width: 860,
    height: 324,
    prefix: '填一填 · 生活中的分数',
    question: '把一个月饼平均分成 4 份，每份是它的 ____；把 1 米平均分成 10 份，每份是 ____ 米。',
    blanks: [
      { id: 'frac-life-blank1', label: '第 1 空 · 每份是它的', placeholder: '如：1/4', answers: ['1/4', '四分之一'], width: 150 },
      { id: 'frac-life-blank2', label: '第 2 空 · 每份是', placeholder: '如：1/10', answers: ['1/10', '十分之一'], width: 150 },
    ],
    explanation: '月饼平均分成 4 份，每份是 1/4；1 米平均分成 10 份，每份是 1/10 米，也就是 1 分米。',
    correctText: '填对啦！生活中的分数都来自平均分。',
    wrongText: '再想想：平均分成几份，分母就是几。',
    variableName: 'frac_life_blank',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#FFF9EE',
      inputBorder: '#E8C99A',
      focusColor: C.orange,
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 24,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 中下：30 秒计时器卡片
  const lifeTimer = timer({
    id: 'frac-life-timer',
    name: '30 秒生活分数小测计时器',
    x: 24,
    y: 68,
    width: 312,
    height: 136,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请分享你找到的分数',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.orangeDeep, fontSize: 42, radius: 20 },
    shadow: softShadow,
  });
  const timerCard = group(
    [
      panelBg('frac-life-timer-bg', '计时器卡片底板', 360, 324, 28),
      icon({
        id: 'frac-life-timer-icon',
        name: '计时器图标',
        x: 24,
        y: 18,
        width: 42,
        height: 42,
        icon: 'clock',
        color: C.orangeDeep,
        strokeWidth: 2,
        background: { type: 'solid', color: C.orangePale },
        radius: 12,
      }),
      t({ id: 'frac-life-timer-title', name: '计时器标题', x: 78, y: 16, width: 260, height: 44, text: '限时小测：30 秒', style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      lifeTimer,
      t({
        id: 'frac-life-timer-note',
        name: '计时器说明',
        x: 24,
        y: 214,
        width: 312,
        height: 94,
        text: '点击计时器上的「开始」，30 秒内说出 3 个生活中的分数，比一比谁说得多！',
        style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'frac-life-timer-card', name: '限时小测计时器卡片', x: 996, y: 626, width: 360, height: 324 },
  );

  // 右下：分数小锦囊
  const tipBtn = btn({
    id: 'frac-life-tip-btn',
    name: '显示隐藏生活实例按钮',
    x: 24,
    y: 180,
    width: 216,
    height: 46,
    label: '显示 / 隐藏生活实例',
    icon: 'eye',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 18, radius: 23, paddingX: 14 },
  });
  interact(tipBtn, 'click', [act.toggle('frac-life-extra', 'rise')]);
  animate(tipBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(tipBtn);
  const tipCard = group(
    [
      panelBg('frac-life-tip-bg', '分数小锦囊底板', 428, 324, 28),
      icon({ id: 'frac-life-tip-icon', name: '小锦囊图标', x: 24, y: 18, width: 40, height: 40, icon: 'lightbulb', color: C.tealDeep, strokeWidth: 2, background: { type: 'solid', color: C.tealPale }, radius: 12 }),
      t({ id: 'frac-life-tip-title', name: '小锦囊标题', x: 76, y: 16, width: 300, height: 44, text: '分数小锦囊', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-life-tip-bullets',
        name: '小锦囊要点',
        x: 24,
        y: 66,
        width: 380,
        height: 108,
        text: '· 先找「1 个整体」是什么；\n· 再看平均分成了几份（分母）；\n· 最后看取了几份（分子）。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, lineHeight: 1.7, valign: 'middle', wrap: true },
      }),
      tipBtn,
      t({
        id: 'frac-life-extra',
        name: '更多生活实例（初始隐藏）',
        x: 24,
        y: 234,
        width: 380,
        height: 76,
        text: '更多例子：半杯水是 1/2 杯，半块橡皮是 1/2 块，15 分钟是 1/4 小时。',
        background: { type: 'solid', color: C.tealPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 19, fontWeight: 600, color: C.tealDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'frac-life-tip-card', name: '分数小锦囊卡片', x: 1372, y: 626, width: 428, height: 324 },
  );

  const prev = navPrev('frac-life-prev');
  const next = navNext('frac-life-next', '闯关练习', 1600, 200, [act.goto('frac-challenge')]);
  const hint = footerHint('frac-life-hint', '切换「食物 / 时间 / 测量」标签，点月饼上的光点；完成填空后可点计时器开始 30 秒小测');

  add(p, kick, num, title, lead, lifeFigure, lifeTabs, lifeFill, timerCard, tipCard, prev, next, hint);

  for (const spot of [hsQuarter, hsWhole]) {
    animate(spot, 'pop', { trigger: 'click', duration: 420 });
    interact(spot, 'click', [act.audio('frac-audio-click', false)]);
  }

  // 页面级交互
  interact(p, 'pageEnter', [act.setVar('frac_life_blank', '0'), act.hide('frac-life-extra', 'none')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('frac-life-extra', 'rise')], { key: 't' });
  interact(p, 'backgroundClick', [act.hide('frac-life-extra', 'fade')]);

  // 入场节奏：标题 → 月饼图与标签页 → 填空与计时器 → 小锦囊 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(lifeFigure, 'slideInLeft', { duration: 540 });
  animate(lifeTabs, 'slideInRight', { duration: 560 });
  animate(lifeFill, 'riseIn', { duration: 460 });
  animate(timerCard, 'riseIn', { duration: 440 });
  animate(tipCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 440 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 3,
    script:
      '分数可不是只在课本里，生活中处处都能找到它。请看左上角的月饼：把一个整体平均分成 4 份，每份就是它的 1/4；4 份合起来就是 4/4，也就是整个月饼，等于 1。接着请同学们依次点击右边的三个标签：食物里，蛋糕的 3/8、披萨的 2/6、牛奶的 1/4 盒；时间里，半小时就是 1/2 小时，1 秒是 1/60 分钟，10 分钟是 1/4 节课；测量里，1 分米是 1/10 米，1 厘米是 1/10 分米，250 克是 1/4 千克。请一位同学完成下面的填空，然后点击计时器上的开始，开启 30 秒小测：看谁能在 30 秒内说出最多的生活中的分数。',
    goal: '在食物、时间、测量等生活情境中寻找并解释分数，体会分数与生活的密切联系。',
    points: [
      '生活中的分数都来自「平均分」：先找整体，再看平均分成几份。',
      '食物中的分数：3/8 块蛋糕、2/6 张披萨、1/4 盒牛奶。',
      '时间中的分数：1/2 小时是 30 分钟，1/60 分钟是 1 秒，1/4 节课是 10 分钟。',
      '测量中的分数：1/10 米是 1 分米，1/10 分米是 1 厘米，1/4 千克是 250 克。',
    ],
    question: '你能说出一个生活中用分数表示的例子吗？它的分母和分子分别表示什么？',
    answer: '例如：把一杯果汁平均分成 2 份，喝掉其中 1 份，喝掉的是 1/2 杯；分母 2 表示平均分成 2 份，分子 1 表示喝了 1 份。',
    operation:
      '切换「食物 / 时间 / 测量」三个标签页；点击月饼图上的「1/4」「4 份是 4/4」光点；完成左下方填空，再点击计时器开始 30 秒小测；点击「显示 / 隐藏生活实例」或按 T 键查看更多例子，点击空白处可收起；按 F 键全屏。',
    transition: '看到这么多生活中的分数，大家是不是已经跃跃欲试了？下面我们进入闯关练习，检验一下今天的收获。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 闯关练习
function buildChallengePage(): Page {
  const p = page(
    'frac-challenge',
    '闯关练习',
    { type: 'gradient', color: '#FFF9EE', color2: '#FFE7C2', angle: 150 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-challenge-kicker', '07 · 闯关练习');
  const num = pageNum('frac-challenge-num', '08 / 10');
  const title = pageTitle('frac-challenge-title', '闯关练习：四关一起挑战');
  const lead = pageLead('frac-challenge-lead', '先完成两道选择题，再填空、连线配对，最后点「查看闯关结果」看反馈。限时 90 秒。认真读题，你一定能顺利过关！');

  // 第 1 关：选择题
  const quiz1 = quiz({
    id: 'frac-ch-q1',
    name: '第 1 关选择题 · 长方形涂色',
    x: 120,
    y: 210,
    width: 860,
    height: 350,
    prefix: '第 1 关 · 选择题',
    question: '把一张长方形纸平均分成 5 份，涂色其中的 2 份，涂色部分是这张纸的几分之几？',
    options: [
      { id: 'frac-ch-q1-a', text: '2/5', correct: true },
      { id: 'frac-ch-q1-b', text: '5/2', correct: false },
      { id: 'frac-ch-q1-c', text: '2/3', correct: false },
      { id: 'frac-ch-q1-d', text: '1/5', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ch_q1',
    explanation: '平均分成 5 份，分母是 5；取了 2 份，分子是 2，所以是 2/5。',
    correctText: '答对啦！5 份中的 2 份就是 2/5。',
    wrongText: '再想想：分母是平均分的份数，分子是取的份数。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#FFF8EA',
      optionHoverBg: '#FFEED2',
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 25,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 第 2 关：选择题
  const quiz2 = quiz({
    id: 'frac-ch-q2',
    name: '第 2 关选择题 · 平均分判断',
    x: 1000,
    y: 210,
    width: 800,
    height: 350,
    prefix: '第 2 关 · 选择题',
    question: '下面哪一句话是正确的？',
    options: [
      { id: 'frac-ch-q2-a', text: '把一个圆分成 3 份，每份是它的 1/3', correct: false },
      { id: 'frac-ch-q2-b', text: '把一张纸平均分成 4 份，每份是它的 1/4', correct: true },
      { id: 'frac-ch-q2-c', text: '把一根绳子随便剪成 2 段，每段是它的 1/2', correct: false },
      { id: 'frac-ch-q2-d', text: '把一个整体分成 8 份，每份一定是 1/8', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ch_q2',
    explanation: '只有「平均分」才能用分数表示：把一张纸平均分成 4 份，每份才是它的 1/4。',
    correctText: '答对啦！分数一定要建立在平均分的基础上。',
    wrongText: '再读一遍：题目里有没有说「平均分成」？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#FFF8EA',
      optionHoverBg: '#FFEED2',
      accent: C.berry,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 25,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 第 3 关：填空题
  const fillNode = fillBlank({
    id: 'frac-ch-fill',
    name: '第 3 关填空题 · 线段分数',
    x: 120,
    y: 574,
    width: 660,
    height: 376,
    prefix: '第 3 关 · 填空题',
    question: '把一条线段平均分成 8 份，其中的 3 份是它的 ____；这个分数的分母是 ____，分子是 ____。',
    blanks: [
      { id: 'frac-ch-blank1', label: '第 1 空 · 3 份是它的', placeholder: '如：3/8', answers: ['3/8', '八分之三'], width: 130 },
      { id: 'frac-ch-blank2', label: '第 2 空 · 分母是', placeholder: '分母', answers: ['8'], width: 90 },
      { id: 'frac-ch-blank3', label: '第 3 空 · 分子是', placeholder: '分子', answers: ['3'], width: 90 },
    ],
    explanation: '平均分成 8 份，分母是 8；取 3 份，分子是 3，写作 3/8。',
    correctText: '第 3 关通过！',
    wrongText: '再检查一下：分母是总份数，分子是取的份数。',
    variableName: 'frac_ch_blank',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#FFF9EE',
      inputBorder: '#E8C99A',
      focusColor: C.orange,
      accent: C.berry,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 19,
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 第 4 关：连线配对
  const matchNode = matching({
    id: 'frac-ch-match',
    name: '第 4 关连线配对 · 分数与读法',
    x: 800,
    y: 574,
    width: 660,
    height: 376,
    prompt: '第 4 关 · 连线配对：把分数和它的读法连起来',
    leftTitle: '分数',
    rightTitle: '读法',
    pairs: [
      { id: 'frac-ch-pair1', left: '1/2', right: '二分之一' },
      { id: 'frac-ch-pair2', left: '3/4', right: '四分之三' },
      { id: 'frac-ch-pair3', left: '5/6', right: '六分之五' },
      { id: 'frac-ch-pair4', left: '2/7', right: '七分之二' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'frac_ch_match',
    explanation: '读分数时，先读分母再读分子：1/2 读作二分之一，3/4 读作四分之三，5/6 读作六分之五，2/7 读作七分之二。',
    correctText: '第 4 关通过！',
    wrongText: '再读一读：先读分母，再读分子。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#FFF1DA',
      correctColor: C.green,
      wrongColor: C.berry,
      accent: C.teal,
      fontSize: 19,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 限时 90 秒倒计时
  const timerNode = timer({
    id: 'frac-ch-timer',
    name: '90 秒闯关倒计时',
    x: 1480,
    y: 574,
    width: 320,
    height: 150,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请停笔检查',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.berry, fontSize: 42, radius: 20 },
    shadow: cardShadow,
  });

  // 闯关结果触发器
  const checkBtn = btn({
    id: 'frac-ch-check',
    name: '查看闯关结果按钮',
    x: 20,
    y: 56,
    width: 280,
    height: 54,
    label: '查看闯关结果',
    icon: 'flag',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 22, radius: 27, paddingX: 20 },
  });
  const checkActions: Action[] = [
    act.hide('frac-ch-res-win', 'fade'),
    act.hide('frac-ch-res-good', 'fade'),
    act.hide('frac-ch-res-retry', 'fade'),
    act.wait(220),
    act.branch(
      when('frac_ch_q1', 'eq', 'correct'),
      [
        act.branch(
          when('frac_ch_q2', 'eq', 'correct'),
          [
            act.branch(
              when('frac_ch_blank', 'eq', '1'),
              [
                act.branch(
                  when('frac_ch_match', 'eq', '1'),
                  [act.show('frac-ch-res-win', 'pop'), act.audio('frac-audio-success', false)],
                  [act.show('frac-ch-res-good', 'rise'), act.audio('frac-audio-chime', false)],
                ),
              ],
              [act.show('frac-ch-res-good', 'rise'), act.audio('frac-audio-chime', false)],
            ),
          ],
          [act.show('frac-ch-res-good', 'rise'), act.audio('frac-audio-chime', false)],
        ),
      ],
      [
        act.branch(
          when('frac_ch_q2', 'eq', 'correct'),
          [act.show('frac-ch-res-good', 'rise'), act.audio('frac-audio-chime', false)],
          [act.show('frac-ch-res-retry', 'rise'), act.audio('frac-audio-chime', false)],
        ),
      ],
    ),
  ];
  interact(checkBtn, 'click', checkActions);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const resetBtn = btn({
    id: 'frac-ch-reset',
    name: '重来一次按钮',
    x: 20,
    y: 122,
    width: 140,
    height: 46,
    label: '重来一次',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 19, radius: 23, paddingX: 12 },
  });
  interact(resetBtn, 'click', [
    act.setVar('frac_ch_q1', '0'),
    act.setVar('frac_ch_q2', '0'),
    act.setVar('frac_ch_blank', '0'),
    act.setVar('frac_ch_match', '0'),
    act.hide('frac-ch-res-win', 'fade'),
    act.hide('frac-ch-res-good', 'fade'),
    act.hide('frac-ch-res-retry', 'fade'),
    act.resetPage(),
  ]);
  wirePress(resetBtn);

  const feedbackCard = group(
    [
      panelBg('frac-ch-feedback-bg', '闯关结果卡片底板', 320, 212, 26),
      icon({ id: 'frac-ch-feedback-icon', name: '闯关结果图标', x: 20, y: 14, width: 38, height: 38, icon: 'trophy', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 }),
      t({ id: 'frac-ch-feedback-title', name: '闯关结果标题', x: 68, y: 12, width: 220, height: 42, text: '闯关结果', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      checkBtn,
      resetBtn,
      t({ id: 'frac-ch-reset-note', name: '重置说明', x: 168, y: 126, width: 134, height: 40, text: '清空作答并重置本页', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'frac-ch-feedback-tip', name: '结果卡操作提示', x: 20, y: 174, width: 280, height: 28, text: '小提示：点击空白处可收起结果卡', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'frac-ch-feedback', name: '闯关结果操作卡片', x: 1480, y: 738, width: 320, height: 212 },
  );

  // 三种结果弹窗（初始隐藏，居中显示）
  const makeResult = (key: string, accent: string, tint: string, iconName: string, titleText: string, bodyText: string) =>
    group(
      [
        shape('roundRect', { id: `frac-ch-res-${key}-bg`, name: '结果弹窗底板', x: 0, y: 0, width: 920, height: 300, radius: 28, fill: { type: 'solid', color: C.paper }, stroke: { color: accent, width: 3, opacity: 1 }, shadow: cardShadow }),
        shape('rect', { id: `frac-ch-res-${key}-bar`, name: '结果弹窗强调条', x: 26, y: 26, width: 8, height: 248, radius: 4, fill: { type: 'solid', color: accent } }),
        icon({ id: `frac-ch-res-${key}-icon`, name: '结果弹窗图标', x: 54, y: 40, width: 68, height: 68, icon: iconName, color: accent, strokeWidth: 2.2, background: { type: 'solid', color: tint }, radius: 18 }),
        t({ id: `frac-ch-res-${key}-title`, name: '结果弹窗标题', x: 142, y: 32, width: 752, height: 56, text: titleText, style: { fontSize: 34, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `frac-ch-res-${key}-body`, name: '结果弹窗正文', x: 142, y: 100, width: 752, height: 132, text: bodyText, style: { fontSize: 23, fontWeight: 500, color: C.body, lineHeight: 1.65, valign: 'middle', wrap: true } }),
        t({ id: `frac-ch-res-${key}-tip`, name: '结果弹窗提示', x: 142, y: 250, width: 752, height: 30, text: '点击空白处可收起结果卡，再次点击「查看闯关结果」可重新判断。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: `frac-ch-res-${key}`, name: `闯关结果弹窗 · ${key}`, x: 500, y: 384, width: 920, height: 300, visible: false },
    );
  const resWin = makeResult('win', C.tealDeep, C.tealPale, 'trophy', '太棒了！四关全部通过', '你是分数小达人！分母看平均分成的份数，分子看取的份数，平均分是分数成立的大前提。点击「重来一次」可以再挑战一遍，也可以进入互动演示台继续玩。记住先找整体，再看平均分。');
  const resGood = makeResult('good', C.orangeDeep, C.orangePale, 'lightbulb', '闯关结束：还有小关卡要再想想', '回看第 3～5 页的分数图示，再读一读分数各部分的名称，把没答对的那一关重新做一遍，然后回来继续挑战吧！认真读题，你一定能找到答案，老师相信你！');
  const resRetry = makeResult('retry', C.berryDeep, C.berryPale, 'refresh', '别灰心，再来一次！', '先读题再动笔：平均分成了几份？取了几份？记住分母写份数，分子写取的份数，分数线表示平均分。可以先画个图帮自己想一想，再动笔。多练几次就熟练了！');

  const prev = navPrev('frac-challenge-prev');
  const next = navNext('frac-challenge-next', '互动演示台', 1600, 200, [act.goto('frac-lab')]);
  const hint = footerHint('frac-challenge-hint', '完成四关后点击「查看闯关结果」；结果卡按答题情况通过条件分支给出反馈，点击空白处可收起');

  add(p, kick, num, title, lead, quiz1, quiz2, fillNode, matchNode, timerNode, feedbackCard, resWin, resGood, resRetry, prev, next, hint);

  // 页面级交互：进入清空作答、快捷键、点击空白收起结果卡
  interact(p, 'pageEnter', [
    act.setVar('frac_ch_q1', '0'),
    act.setVar('frac_ch_q2', '0'),
    act.setVar('frac_ch_blank', '0'),
    act.setVar('frac_ch_match', '0'),
    act.hide('frac-ch-res-win', 'none'),
    act.hide('frac-ch-res-good', 'none'),
    act.hide('frac-ch-res-retry', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('frac-half')], { key: '1' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [act.hide('frac-ch-res-win', 'fade'), act.hide('frac-ch-res-good', 'fade'), act.hide('frac-ch-res-retry', 'fade')]);

  // 入场节奏：标题 → 两道选择题 → 填空与配对 → 计时器与结果卡 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(quiz1, 'slideInLeft', { duration: 520 });
  animate(quiz2, 'slideInRight', { duration: 520 });
  animate(fillNode, 'riseIn', { duration: 480 });
  animate(matchNode, 'riseIn', { duration: 480 });
  animate(timerNode, 'zoomIn', { duration: 460 });
  animate(feedbackCard, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 460 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 4,
    script:
      '同学们，下面是检验收获的时刻——四关挑战！第一关：长方形纸平均分成 5 份，涂色 2 份，涂色部分是 2/5，因为分母是平均分成的 5 份，分子是取的 2 份。第二关：注意「平均分」三个字，只有平均分成 4 份，每份才是 1/4。第三关：一条线段平均分成 8 份，取 3 份就是 3/8，分母是 8，分子是 3。第四关：把分数和读法连起来，先读分母再读分子。完成后点击「查看闯关结果」，课件会根据答题情况给出不同的反馈。如果还有关卡没过，可以点「重来一次」重新挑战。',
    goal: '综合运用分数的意义、读写方法、各部分名称和平均分判断，完成四关闯关练习并学会检查与订正。',
    points: [
      '看到「平均分成几份，取几份」，先写分母再写分子。',
      '判断分数说法是否正确，第一步看有没有「平均分」。',
      '分数读法：先读分母，再读分子，如 3/4 读作四分之三。',
      '遇到错误不要着急，读题找关键信息，再检查分母与分子。',
    ],
    question: '第 2 关中，「把一个圆分成 3 份，每份是它的 1/3」这句话错在哪里？',
    answer: '错在没有说「平均分」。如果分成 3 份但大小不一样，每份就不是它的 1/3；只有平均分成 3 份，每份才是 1/3。',
    operation:
      '依次完成两道选择题、填空题和连线配对；点击计时器上的开始按钮可开启 90 秒倒计时；点击「查看闯关结果」按条件分支显示不同结果卡，点击空白处收起；点击「重来一次」或按 R 键重置本页；按 1 回看二分之一，按 F 键全屏。',
    transition: '闯关辛苦了！最后我们到互动演示台放松一下，亲手换一换模具、拖一拖滑块，看看分数怎样变魔术。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 互动演示台
function buildLabPage(): Page {
  const p = page(
    'frac-lab',
    '互动演示台',
    { type: 'gradient', color: '#F3FBF7', color2: '#FFEAD0', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-lab-kicker', '08 · 互动演示台');
  const num = pageNum('frac-lab-num', '09 / 10');
  const title = pageTitle('frac-lab-title', '互动演示台：换一换、拖一拖，看分数变魔术');
  const lead = pageLead('frac-lab-lead', '切换圆形、长方形、条形三种模具，拖动滑块改变平均分的份数，观察动态分数怎么变。');

  // 左侧：模具展示舞台
  const labStage = group(
    [
      panelBg('frac-lab-stage-bg', '模具展示舞台底板', 920, 560, 30, C.paper, '#BFE7DA'),
      icon({ id: 'frac-lab-stage-icon', name: '展示区图标', x: 24, y: 14, width: 42, height: 42, icon: 'shapes', color: C.tealDeep, strokeWidth: 2, background: { type: 'solid', color: C.tealPale }, radius: 12 }),
      t({ id: 'frac-lab-stage-title', name: '展示区标题', x: 76, y: 12, width: 420, height: 42, text: '分数模具展示区', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-lab-shape-pill',
        name: '当前形状动态标签',
        x: 634,
        y: 16,
        width: 260,
        height: 34,
        text: '当前形状：{{frac_lab_shape_name|圆形}}',
        background: { type: 'solid', color: C.tealPale },
        radius: 17,
        padding: 4,
        style: { fontSize: 20, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      img({
        id: 'frac-lab-img-circle',
        name: '圆形分数模具图片',
        x: 40,
        y: 62,
        width: 840,
        height: 470,
        assetId: 'frac-asset-mold-circle',
        fit: 'contain',
        radius: 18,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '圆形分数模具：把圆平均分成 6 份，涂色 1 份，每份是 1/6',
      }),
      img({
        id: 'frac-lab-img-rect',
        name: '长方形分数模具图片（初始隐藏）',
        x: 40,
        y: 62,
        width: 840,
        height: 470,
        assetId: 'frac-asset-mold-rect',
        fit: 'contain',
        radius: 18,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '长方形分数模具：把长方形平均分成 4 份，涂色 1 份，每份是 1/4',
        visible: false,
      }),
      img({
        id: 'frac-lab-img-bar',
        name: '条形分数模具图片（初始隐藏）',
        x: 40,
        y: 62,
        width: 840,
        height: 470,
        assetId: 'frac-asset-mold-bar',
        fit: 'contain',
        radius: 18,
        border: { color: '#F3D9B4', width: 2, opacity: 1 },
        alt: '条形分数模具：把条形平均分成 5 份，涂色 1 份，每份是 1/5',
        visible: false,
      }),
      t({
        id: 'frac-lab-readout',
        name: '演示台动态读数',
        x: 60,
        y: 556,
        width: 800,
        height: 64,
        text: '平均分成 {{frac_lab_parts}} 份，每份是 1/{{frac_lab_parts}}。',
        background: { type: 'solid', color: '#FFF6E2' },
        radius: 18,
        padding: 8,
        style: { fontSize: 32, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-lab-hint',
        name: '演示台动态判断提示',
        x: 60,
        y: 632,
        width: 800,
        height: 52,
        text: '{{frac_lab_hint|拖动滑块后点击「判断几分之一」}}',
        background: { type: 'solid', color: C.tealPale },
        radius: 14,
        padding: 8,
        style: { fontSize: 21, fontWeight: 600, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-lab-welcome',
        name: '演示台入场欢迎语（初始隐藏）',
        x: 60,
        y: 694,
        width: 800,
        height: 48,
        text: '欢迎来到互动演示台！先点按钮换个模具，再拖动滑块看看份数的变化。',
        background: { type: 'solid', color: C.orangePale },
        radius: 16,
        padding: 6,
        visible: false,
        style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'frac-lab-stage', name: '分数模具展示舞台', x: 120, y: 210, width: 920, height: 560 },
  );

  // 右上：控制面板
  const shapeStyles = {
    circle: { ...btnPrimary, fontSize: 23, radius: 27, paddingX: 16 },
    rect: { ...btnTeal, fontSize: 23, radius: 27, paddingX: 16 },
    bar: { ...btnBerry, fontSize: 23, radius: 27, paddingX: 16 },
  };
  const circleBtn = btn({
    id: 'frac-lab-btn-circle',
    name: '圆形模具按钮',
    x: 24,
    y: 62,
    width: 218,
    height: 54,
    label: '圆形',
    icon: 'shapes',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: shapeStyles.circle,
  });
  const rectBtn = btn({
    id: 'frac-lab-btn-rect',
    name: '长方形模具按钮',
    x: 256,
    y: 62,
    width: 218,
    height: 54,
    label: '长方形',
    icon: 'grid',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: shapeStyles.rect,
  });
  const barBtn = btn({
    id: 'frac-lab-btn-bar',
    name: '条形模具按钮',
    x: 488,
    y: 62,
    width: 218,
    height: 54,
    label: '条形',
    icon: 'chartBar',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: shapeStyles.bar,
  });

  // 三个形状按钮：点击切换模具、按住回弹、悬停提示、双击提示音
  const shapeConfigs: {
    key: string;
    name: string;
    node: ButtonNode;
    imgId: string;
    otherIds: string[];
    tipId: string;
    clipName: string;
  }[] = [
    { key: 'circle', name: '圆形', node: circleBtn, imgId: 'frac-lab-img-circle', otherIds: ['frac-lab-img-rect', 'frac-lab-img-bar'], tipId: 'frac-lab-tip-circle', clipName: '圆形按钮回弹' },
    { key: 'rect', name: '长方形', node: rectBtn, imgId: 'frac-lab-img-rect', otherIds: ['frac-lab-img-circle', 'frac-lab-img-bar'], tipId: 'frac-lab-tip-rect', clipName: '长方形按钮回弹' },
    { key: 'bar', name: '条形', node: barBtn, imgId: 'frac-lab-img-bar', otherIds: ['frac-lab-img-circle', 'frac-lab-img-rect'], tipId: 'frac-lab-tip-bar', clipName: '条形按钮回弹' },
  ];
  for (const cfg of shapeConfigs) {
    const clip = animate(cfg.node, 'rubber-band', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: cfg.clipName });
    const clickActions: Action[] = [
      act.setVar('frac_lab_shape', cfg.key),
      act.setVar('frac_lab_shape_name', cfg.name),
      act.show(cfg.imgId, 'fade'),
      ...cfg.otherIds.map((otherId) => act.hide(otherId, 'fade')),
      act.addVar('frac_lab_plays', '1'),
      act.audio('frac-audio-click', false),
    ];
    interact(cfg.node, 'click', clickActions);
    interact(cfg.node, 'pressDown', [act.play(cfg.node.id, clip.id)]);
    interact(cfg.node, 'pressUp', [act.stop(cfg.node.id)]);
    interact(cfg.node, 'hoverEnter', [act.show(cfg.tipId, 'fade')]);
    interact(cfg.node, 'hoverLeave', [act.hide(cfg.tipId, 'fade')]);
    interact(cfg.node, 'doubleClick', [act.audio('frac-audio-chime', false)]);
  }

  const sliderNode = slider({
    id: 'frac-lab-slider',
    name: '演示台份数滑块',
    x: 24,
    y: 178,
    width: 682,
    height: 108,
    label: '平均分成几份',
    min: 2,
    max: 12,
    step: 1,
    value: 4,
    unit: '份',
    decimals: 0,
    showValue: true,
    variableName: 'frac_lab_parts',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.orange,
    thumbColor: C.berry,
    textColor: C.ink,
    fontSize: 22,
  });
  const labCheckBtn = btn({
    id: 'frac-lab-check',
    name: '演示台判断几分之一按钮',
    x: 24,
    y: 300,
    width: 250,
    height: 50,
    label: '判断几分之一',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 21, radius: 25, paddingX: 18 },
  });
  const labBranch = act.branch(
    when('frac_lab_parts', 'gte', '8'),
    [act.setVar('frac_lab_hint', '份数在 8 份以上，每份很小，是几分之一里最小的一档。')],
    [
      act.branch(
        when('frac_lab_parts', 'gte', '5'),
        [act.setVar('frac_lab_hint', '份数在 5～7 份之间，每份较小。')],
        [
          act.branch(
            when('frac_lab_parts', 'eq', '4'),
            [act.setVar('frac_lab_hint', '平均分成 4 份，每份是四分之一。')],
            [
              act.branch(
                when('frac_lab_parts', 'eq', '3'),
                [act.setVar('frac_lab_hint', '平均分成 3 份，每份是三分之一。')],
                [act.setVar('frac_lab_hint', '平均分成 2 份，每份是二分之一，每份最大。')],
              ),
            ],
          ),
        ],
      ),
    ],
  );
  interact(labCheckBtn, 'click', [act.audio('frac-audio-click', false), labBranch, act.addVar('frac_lab_plays', '1')]);
  animate(labCheckBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(labCheckBtn);

  const controlCard = group(
    [
      panelBg('frac-lab-control-bg', '控制面板底板', 730, 420, 28),
      icon({ id: 'frac-lab-control-icon', name: '控制面板图标', x: 24, y: 14, width: 42, height: 42, icon: 'settings', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 }),
      t({ id: 'frac-lab-control-title', name: '控制面板标题', x: 76, y: 12, width: 480, height: 42, text: '控制面板：点一点、拖一拖', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      circleBtn,
      rectBtn,
      barBtn,
      t({
        id: 'frac-lab-tip-circle',
        name: '圆形按钮悬停提示（初始隐藏）',
        x: 24,
        y: 124,
        width: 682,
        height: 40,
        text: '圆形模具：把圆平均分成若干份，涂色 1 份就是几分之一。',
        background: { type: 'solid', color: C.orangePale },
        radius: 12,
        padding: 4,
        visible: false,
        style: { fontSize: 20, fontWeight: 600, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-lab-tip-rect',
        name: '长方形按钮悬停提示（初始隐藏）',
        x: 24,
        y: 124,
        width: 682,
        height: 40,
        text: '长方形模具：平均分成几份，每份就是长方形的几分之一。',
        background: { type: 'solid', color: C.tealPale },
        radius: 12,
        padding: 4,
        visible: false,
        style: { fontSize: 20, fontWeight: 600, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'frac-lab-tip-bar',
        name: '条形按钮悬停提示（初始隐藏）',
        x: 24,
        y: 124,
        width: 682,
        height: 40,
        text: '条形模具：把同样长的条形平均分，份数越多，每份越短。',
        background: { type: 'solid', color: C.berryPale },
        radius: 12,
        padding: 4,
        visible: false,
        style: { fontSize: 20, fontWeight: 600, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      sliderNode,
      labCheckBtn,
      t({ id: 'frac-lab-check-note', name: '判断按钮说明', x: 290, y: 306, width: 416, height: 38, text: '拖动滑块后点我，查看每份的大小变化', style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-lab-control-hint',
        name: '控制面板操作说明',
        x: 24,
        y: 362,
        width: 682,
        height: 36,
        text: '双击形状按钮可以再听一次提示音，按住按钮会回弹，松手后复位。',
        style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'frac-lab-control', name: '互动演示台控制面板', x: 1070, y: 210, width: 730, height: 420 },
  );

  // 左下：重置按钮与说明
  const resetLabBtn = btn({
    id: 'frac-lab-reset',
    name: '重置演示台按钮',
    x: 120,
    y: 790,
    width: 256,
    height: 60,
    label: '重置演示台',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 24, radius: 30 },
  });
  interact(resetLabBtn, 'click', [
    act.setVar('frac_lab_shape', 'circle'),
    act.setVar('frac_lab_shape_name', '圆形'),
    act.setVar('frac_lab_parts', '4'),
    act.setVar('frac_lab_plays', '0'),
    act.setVar('frac_lab_hint', '拖动滑块后点击「判断几分之一」'),
    act.hide('frac-lab-help', 'fade'),
    act.resetPage(),
  ]);
  wirePress(resetLabBtn);
  const resetNote = t({
    id: 'frac-lab-reset-note',
    name: '重置说明',
    x: 396,
    y: 800,
    width: 640,
    height: 40,
    text: '重置会恢复圆形模具、份数 4、提示与操作计数，回到演示开始的样子。',
    style: { fontSize: 20, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右下：演示小贴士卡片
  const helpBtn = btn({
    id: 'frac-lab-help-btn',
    name: '显示隐藏演示提示按钮',
    x: 24,
    y: 62,
    width: 224,
    height: 48,
    label: '显示 / 隐藏演示提示',
    icon: 'eye',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 18, radius: 24, paddingX: 12 },
  });
  interact(helpBtn, 'click', [act.toggle('frac-lab-help', 'rise')]);
  animate(helpBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(helpBtn);
  const audioPlayBtn = btn({
    id: 'frac-lab-audio-btn',
    name: '播放点击音效按钮',
    x: 262,
    y: 62,
    width: 190,
    height: 48,
    label: '播放提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnPrimary, fontSize: 19, radius: 24, paddingX: 14 },
  });
  interact(audioPlayBtn, 'click', [act.audio('frac-audio-click', false)]);
  wirePress(audioPlayBtn);
  const audioStopBtn = btn({
    id: 'frac-lab-stop-btn',
    name: '停止声音按钮',
    x: 466,
    y: 62,
    width: 150,
    height: 48,
    label: '停止声音',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 19, radius: 24, paddingX: 12 },
  });
  interact(audioStopBtn, 'click', [act.stopAudio()]);
  wirePress(audioStopBtn);

  const tipsCard = group(
    [
      panelBg('frac-lab-tips-bg', '演示小贴士底板', 730, 304, 28),
      icon({ id: 'frac-lab-tips-icon', name: '小贴士图标', x: 24, y: 14, width: 40, height: 40, icon: 'lightbulb', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 }),
      t({ id: 'frac-lab-tips-title', name: '小贴士标题', x: 76, y: 12, width: 320, height: 42, text: '演示小贴士', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-lab-count',
        name: '操作次数动态计数',
        x: 470,
        y: 16,
        width: 236,
        height: 34,
        text: '已操作 {{frac_lab_plays}} 次',
        background: { type: 'solid', color: C.berryPale },
        radius: 17,
        padding: 4,
        style: { fontSize: 19, fontWeight: 700, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      helpBtn,
      audioPlayBtn,
      audioStopBtn,
      t({
        id: 'frac-lab-note',
        name: '演示操作口诀',
        x: 24,
        y: 120,
        width: 682,
        height: 84,
        text: '操作口诀：先选模具，再调份数，最后点「判断」。份数越多，每份越小；无论换成哪种形状，只要平均分，分数就成立。',
        style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.6, valign: 'middle', wrap: true },
      }),
      t({
        id: 'frac-lab-knowledge',
        name: '分数小知识',
        x: 24,
        y: 224,
        width: 682,
        height: 44,
        text: '小知识：分母表示平均分成的份数，分子表示涂色的份数；圆形、长方形、条形都可以看成一个整体。',
        style: { fontSize: 19, fontWeight: 600, color: C.tealDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      group(
        [
          shape('roundRect', { id: 'frac-lab-help-bg', name: '演示提示底板', x: 0, y: 0, width: 682, height: 152, radius: 18, fill: { type: 'solid', color: '#FFF8EA' }, stroke: { color: '#EBCFA4', width: 2, opacity: 1 } }),
          t({
            id: 'frac-lab-help-text',
            name: '演示提示正文',
            x: 20,
            y: 10,
            width: 642,
            height: 132,
            text: '· 单击形状按钮：切换圆形、长方形、条形模具，并让操作计数 +1；\n· 双击形状按钮：播放课堂提示音；按住按钮：回弹动画，松手复位；\n· 拖动滑块：改变平均分的份数；点击「判断几分之一」查看每份大小提示；\n· 点击空白处：收起演示提示、悬停提示与欢迎语。',
            style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.62, valign: 'middle', wrap: true },
          }),
        ],
        { id: 'frac-lab-help', name: '演示提示分组（初始隐藏）', x: 24, y: 120, width: 682, height: 152, visible: false },
      ),
    ],
    { id: 'frac-lab-tips-card', name: '演示小贴士与声音卡片', x: 1070, y: 646, width: 730, height: 304 },
  );

  const prev = navPrev('frac-lab-prev');
  const next = navNext('frac-lab-next', '课堂小结', 1600, 200, [act.goto('frac-summary')]);
  const hint = footerHint('frac-lab-footer-hint', '点形状按钮切换模具、拖滑块改变份数；双击按钮听提示音，点击空白处收起所有提示');

  add(p, kick, num, title, lead, labStage, controlCard, resetLabBtn, resetNote, tipsCard, prev, next, hint);

  // 页面级交互：入场自动欢迎（wait 编排）、快捷键与点击空白重置显隐
  interact(p, 'pageEnter', [
    act.setVar('frac_lab_shape', 'circle'),
    act.setVar('frac_lab_shape_name', '圆形'),
    act.setVar('frac_lab_parts', '4'),
    act.setVar('frac_lab_plays', '0'),
    act.setVar('frac_lab_hint', '拖动滑块后点击「判断几分之一」'),
    act.hide('frac-lab-help', 'none'),
    act.hide('frac-lab-welcome', 'none'),
    act.wait(460),
    act.show('frac-lab-welcome', 'pop'),
    act.wait(2400),
    act.hide('frac-lab-welcome', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-summary')], { key: 'Enter' });
  interact(p, 'backgroundClick', [
    act.hide('frac-lab-help', 'fade'),
    act.hide('frac-lab-welcome', 'fade'),
    act.hide('frac-lab-tip-circle', 'fade'),
    act.hide('frac-lab-tip-rect', 'fade'),
    act.hide('frac-lab-tip-bar', 'fade'),
  ]);

  // 入场节奏：标题 → 模具舞台 → 控制面板 → 重置区 → 小贴士 → 导航
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(labStage, 'zoomIn', { duration: 560 });
  animate(controlCard, 'slideInRight', { duration: 540 });
  animate(resetLabBtn, 'riseIn', { duration: 400 });
  animate(resetNote, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(tipsCard, 'riseIn', { duration: 460 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 4,
    script:
      '欢迎来到互动演示台！这里有圆形、长方形、条形三种分数模具。先点「圆形」按钮，舞台会显示平均分成 6 份的圆，涂色 1 份就是 1/6；再点「长方形」「条形」，看看换一种形状后，只要平均分，分数照样成立。把鼠标停在按钮上会有小提示，双击按钮还能听到课堂提示音。接着拖动滑块，把平均分的份数从 2 调到 12：舞台下方的动态读数会跟着变化，点「判断几分之一」还能看到每份大小的文字提示。上台操作的同学注意，每点一次形状按钮，右上角的操作次数就会加 1；玩够了可以点「重置演示台」，一切恢复原样。',
    goal: '在动手操作中巩固「平均分成几份，每份就是几分之一」的认识，体会分数与图形的形状无关、只与平均分有关。',
    points: [
      '圆形、长方形、条形都可以看作一个整体，平均分成几份，每份就是它的几分之一。',
      '拖动滑块改变份数，动态读数「平均分成 n 份，每份是 1/n」同步变化。',
      '份数越多，每份越小；份数越少，每份越大。',
      '分数只和「平均分」与「份数」有关，和图形的形状没有关系。',
    ],
    question: '把同一个整体分别平均分成 4 份和平均分成 10 份，哪一份更大？换成不同形状会改变答案吗？',
    answer: '平均分成 4 份的每份更大，因为分的份数少。换成圆形、长方形或条形都不会改变答案，只要整体同样大、平均分，结论就一样。',
    operation:
      '点击「圆形」「长方形」「条形」按钮切换模具并累加操作次数；把鼠标停在按钮上查看提示，双击按钮播放提示音，按住按钮看回弹；拖动滑块改变份数，点击「判断几分之一」查看分支提示；点击「播放提示音」「停止声音」试听与停止音效；点击「显示 / 隐藏演示提示」或按 R 重置；点击空白处收起提示；点击「重置演示台」或按 R 键恢复初始状态。',
    transition: '玩得开心吗？最后我们一起来回顾今天学到的分数知识，并挑一份适合自己的作业。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 课堂小结与分层作业
function buildSummaryPage(): Page {
  const p = page(
    'frac-summary',
    '课堂小结与分层作业',
    { type: 'gradient', color: '#FFF3DC', color2: '#FFD9A6', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 彩带粒子：位于最底层，进入页面自动播放一次
  const confetti = effect({
    id: 'frac-sm-confetti',
    name: '课堂庆祝彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 44,
    speed: 0.95,
    size: 0.95,
    loop: false,
    autoPlay: true,
  });
  const blobTeal = shape('ellipse', {
    id: 'frac-sm-blob-teal',
    name: '青绿柔光装饰',
    x: 1420,
    y: -140,
    width: 700,
    height: 700,
    fill: { type: 'solid', color: C.tealPale, opacity: 0.75 },
    filters: { blur: 6 },
  });
  const blobBerry = shape('ellipse', {
    id: 'frac-sm-blob-berry',
    name: '莓红柔光装饰',
    x: -160,
    y: 780,
    width: 560,
    height: 560,
    fill: { type: 'solid', color: C.berryPale, opacity: 0.8 },
    filters: { blur: 6 },
  });

  const kick = pageKicker('frac-summary-kicker', '09 · 课堂小结与分层作业');
  const num = pageNum('frac-summary-num', '10 / 10');
  const title = pageTitle('frac-summary-title', '课堂小结：分数就在我们身边');
  const lead = pageLead('frac-summary-lead', '回顾四张要点卡，投一票说说你最喜欢哪一部分，再挑一份适合自己的作业。最后别忘了把今天学到的分数讲给家人听。');

  // 四张要点卡
  const cardSpecs = [
    { accent: C.orangeDeep, tint: C.orangePale, icon: 'target', title: '分数的意义', body: '把 1 个整体平均分成若干份，表示 1 份或几份的数，叫做分数。' },
    { accent: C.tealDeep, tint: C.tealPale, icon: 'list', title: '分数各部分', body: '分母表示平均分成的份数，分子表示取的份数，分数线表示平均分。' },
    { accent: C.berryDeep, tint: C.berryPale, icon: 'layers', title: '几分之一与几分之几', body: '平均分成 n 份，1 份是 1/n；取几份就是几分之几。' },
    { accent: '#A8780A', tint: C.yellowPale, icon: 'chartBar', title: '比大小', body: '分子相同，分母越大分数越小；分母相同，分子越大分数越大。' },
  ];
  const cards = cardSpecs.map((spec, index) => {
    const id = `frac-sm-card-${index + 1}`;
    const card = group(
      [
        panelBg(`${id}-bg`, '要点卡底板', 402, 214, 24),
        shape('roundRect', { id: `${id}-bar`, name: '要点卡强调条', x: 24, y: 22, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: spec.accent } }),
        icon({ id: `${id}-icon`, name: '要点卡图标', x: 24, y: 40, width: 52, height: 52, icon: spec.icon, color: spec.accent, strokeWidth: 2, background: { type: 'solid', color: spec.tint }, radius: 14 }),
        t({ id: `${id}-index`, name: '要点卡序号', x: 300, y: 22, width: 78, height: 30, text: `0${index + 1}`, style: { fontFamily: NUM_FONT, fontSize: 22, fontWeight: 800, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${id}-title`, name: '要点卡标题', x: 24, y: 104, width: 354, height: 40, text: spec.title, style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${id}-body`, name: '要点卡正文', x: 24, y: 146, width: 354, height: 62, text: spec.body, style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true } }),
      ],
      { id, name: `课堂小结要点卡 ${index + 1} · ${spec.title}`, x: 120 + index * 426, y: 206, width: 402, height: 214 },
    );
    animate(card, 'hoverLift');
    return card;
  });

  // 课堂投票（四个选项都算通过，用于了解兴趣）
  const pollQuiz = quiz({
    id: 'frac-sm-poll',
    name: '课堂投票 · 最喜欢的环节',
    x: 120,
    y: 434,
    width: 820,
    height: 336,
    prefix: '课堂投票 · 你最喜欢哪个环节？',
    question: '今天这节课，你最喜欢哪个环节？（投票只为了解大家的兴趣，没有对错）',
    options: [
      { id: 'frac-sm-opt-a', text: '分披萨，认识 1/2', correct: true },
      { id: 'frac-sm-opt-b', text: '折一折、涂一涂，认识几分之一', correct: true },
      { id: 'frac-sm-opt-c', text: '分数比大小', correct: true },
      { id: 'frac-sm-opt-d', text: '闯关练习', correct: true },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_poll',
    explanation: '每个环节都在帮助我们更懂分数！课后可以挑一个最感兴趣的环节，再动手做一做。',
    correctText: '谢谢你的投票！',
    wrongText: '谢谢你的投票！',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#FFF8EA',
      optionHoverBg: '#FFEED2',
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 24,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 分层作业卡片
  const homeworkRows = [
    { badge: '★ 基础必做', accent: C.orangeDeep, bg: '#FFF6E2', border: '#F2D08A', body: '写出 3 个分数并读出它们，再用一张纸折出 1/4 并涂色。' },
    { badge: '★★ 巩固选做', accent: C.tealDeep, bg: C.tealPale, border: '#BCE8E0', body: '把 1 块巧克力平均分成 12 格，涂色 5 格，写出分数并说出含义。' },
    { badge: '★★★ 拓展挑战', accent: C.berryDeep, bg: C.berryPale, border: '#F6C6CF', body: '找一找家里 2 个「平均分」的例子，用分数记录下来，明天分享。' },
  ];
  const homeworkChildren: SceneNode[] = [
    panelBg('frac-sm-homework-bg', '分层作业底板', 840, 336, 28),
    icon({ id: 'frac-sm-homework-icon', name: '作业图标', x: 24, y: 16, width: 42, height: 42, icon: 'book', color: C.tealDeep, strokeWidth: 2, background: { type: 'solid', color: C.tealPale }, radius: 12 }),
    t({ id: 'frac-sm-homework-title', name: '分层作业标题', x: 76, y: 14, width: 480, height: 44, text: '分层作业：挑一挑，试一试', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'frac-sm-homework-pill',
      name: '作业选择标签',
      x: 640,
      y: 20,
      width: 176,
      height: 34,
      text: '三选一',
      background: { type: 'solid', color: C.orangePale },
      radius: 17,
      padding: 4,
      style: { fontSize: 19, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  homeworkRows.forEach((row, index) => {
    const y = 70 + index * 84;
    homeworkChildren.push(
      shape('roundRect', { id: `frac-sm-hw-row${index + 1}-bg`, name: `作业第 ${index + 1} 档底板`, x: 24, y, width: 792, height: 74, radius: 18, fill: { type: 'solid', color: row.bg }, stroke: { color: row.border, width: 2, opacity: 1 } }),
      t({ id: `frac-sm-hw-row${index + 1}-badge`, name: `作业第 ${index + 1} 档标签`, x: 38, y: y + 20, width: 146, height: 34, text: row.badge, background: { type: 'solid', color: row.accent }, radius: 17, padding: 4, style: { fontSize: 17, fontWeight: 700, color: C.white, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `frac-sm-hw-row${index + 1}-body`, name: `作业第 ${index + 1} 档说明`, x: 196, y: y + 4, width: 604, height: 66, text: row.body, style: { fontSize: 20, fontWeight: 500, color: C.ink, lineHeight: 1.45, valign: 'middle', wrap: true } }),
    );
  });
  const homeworkCard = group(homeworkChildren, { id: 'frac-sm-homework', name: '分层作业卡片', x: 960, y: 434, width: 840, height: 336 });

  // 老师寄语弹窗（初始隐藏）
  const msgCard = group(
    [
      shape('roundRect', { id: 'frac-sm-msg-bg', name: '老师寄语底板', x: 0, y: 0, width: 880, height: 240, radius: 26, fill: { type: 'solid', color: '#FFF3DC' }, stroke: { color: C.berry, width: 2.5, opacity: 1 }, shadow: cardShadow }),
      icon({ id: 'frac-sm-msg-icon', name: '老师寄语图标', x: 28, y: 26, width: 56, height: 56, icon: 'heart', color: C.berryDeep, strokeWidth: 2, background: { type: 'solid', color: C.berryPale }, radius: 16 }),
      t({ id: 'frac-sm-msg-title', name: '老师寄语标题', x: 104, y: 22, width: 720, height: 46, text: '老师寄语', style: { fontSize: 30, fontWeight: 800, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'frac-sm-msg-body',
        name: '老师寄语正文',
        x: 104,
        y: 76,
        width: 744,
        height: 116,
        text: '同学们，分数是数学里的一位新朋友。只要记住「平均分」，就能读懂它：分母看份数，分子看取的份数。课后多观察、多动手，你会发现分数无处不在！',
        style: { fontSize: 22, fontWeight: 500, color: C.ink, lineHeight: 1.65, valign: 'middle', wrap: true },
      }),
      t({ id: 'frac-sm-msg-tip', name: '老师寄语操作提示', x: 104, y: 196, width: 744, height: 28, text: '点击空白处或再点「老师寄语」可收起这张卡片。', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'frac-sm-msg', name: '老师寄语卡片（初始隐藏）', x: 520, y: 336, width: 880, height: 240, visible: false },
  );

  // 底部按钮
  const replayBtn = btn({
    id: 'frac-sm-replay',
    name: '重新学习按钮',
    x: 120,
    y: 800,
    width: 206,
    height: 64,
    label: '重新学习',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnPrimary, fontSize: 23 },
  });
  interact(replayBtn, 'click', [act.restart()]);
  wirePress(replayBtn);
  const coverBtn = btn({
    id: 'frac-sm-cover',
    name: '返回封面按钮',
    x: 342,
    y: 800,
    width: 206,
    height: 64,
    label: '返回封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 23 },
  });
  interact(coverBtn, 'click', [act.goto('frac-cover')]);
  wirePress(coverBtn);
  const fullBtn = btn({
    id: 'frac-sm-full',
    name: '全屏演示按钮',
    x: 564,
    y: 800,
    width: 196,
    height: 64,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  wirePress(fullBtn);
  const demoBtn = btn({
    id: 'frac-sm-demo',
    name: '再玩一次演示台按钮',
    x: 776,
    y: 800,
    width: 236,
    height: 64,
    label: '再玩一次演示台',
    icon: 'shapes',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnTeal, fontSize: 22 },
  });
  interact(demoBtn, 'click', [act.goto('frac-lab')]);
  wirePress(demoBtn);
  const msgBtn = btn({
    id: 'frac-sm-msg-btn',
    name: '老师寄语按钮',
    x: 1028,
    y: 800,
    width: 186,
    height: 64,
    label: '老师寄语',
    icon: 'heart',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnBerry, fontSize: 22 },
  });
  interact(msgBtn, 'click', [act.toggle('frac-sm-msg', 'pop'), act.audio('frac-audio-chime', false)]);
  animate(msgBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(msgBtn);
  const actionsHint = t({
    id: 'frac-sm-actions-hint',
    name: '操作提示',
    x: 1234,
    y: 814,
    width: 540,
    height: 36,
    text: '点击空白处收起寄语卡；按 1 重新学习，按 2 回到演示台',
    style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 分数口诀横幅
  const banner = t({
    id: 'frac-sm-banner',
    name: '分数口诀横幅',
    x: 120,
    y: 880,
    width: 1680,
    height: 60,
    text: '分数口诀：平均分，看份数；分母在下，分子在上；取几份，写几分之几。',
    background: { type: 'solid', color: '#FFF6DC' },
    radius: 20,
    padding: 8,
    style: { fontSize: 24, fontWeight: 800, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const prev = navPrev('frac-summary-prev');
  const next = navNext('frac-summary-next', '回到封面', 1600, 200, [act.goto('frac-cover')]);
  const hint = footerHint('frac-summary-hint', '完成学习！点击「重新学习」可以再走一遍，或点击「返回封面」自由复习');

  add(
    p,
    confetti,
    blobTeal,
    blobBerry,
    kick,
    num,
    title,
    lead,
    ...cards,
    pollQuiz,
    homeworkCard,
    msgCard,
    replayBtn,
    coverBtn,
    fullBtn,
    demoBtn,
    msgBtn,
    actionsHint,
    banner,
    prev,
    next,
    hint,
  );

  // 页面级交互：进入重置投票、快捷键与点击空白收起寄语卡
  interact(p, 'pageEnter', [act.setVar('frac_poll', '0'), act.hide('frac-sm-msg', 'none')]);
  interact(p, 'keyDown', [act.restart()], { key: '1' });
  interact(p, 'keyDown', [act.goto('frac-lab')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('frac-sm-msg', 'fade')]);

  // 入场节奏：标题 → 四张要点卡 → 投票与作业 → 按钮与口诀 → 页脚
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 500 });
  animate(lead, 'fadeIn', { duration: 360 });
  animate(cards[0], 'riseIn', { duration: 420 });
  for (let i = 1; i < cards.length; i += 1) {
    animate(cards[i], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  }
  animate(pollQuiz, 'slideInLeft', { duration: 520 });
  animate(homeworkCard, 'slideInRight', { duration: 520 });
  animate(replayBtn, 'riseIn', { duration: 360 });
  animate(coverBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(demoBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(msgBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(actionsHint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  animate(banner, 'fadeIn', { duration: 420 });
  animate(prev, 'riseIn', { duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这节课我们认识了分数这个新朋友。请跟着四张要点卡一起回顾：把 1 个整体平均分成若干份，表示 1 份或几份的数叫做分数；分母表示平均分成的份数，分子表示取的份数，分数线表示平均分；平均分成 n 份，1 份是 1/n；比较分数时，分子相同看分母，分母相同看分子。接着请大家投一票：你最喜欢今天的哪个环节？最后看看三份分层作业，挑一份适合自己的，课后动手做一做。',
    goal: '系统回顾本课所学，通过投票了解学习兴趣，并用分层作业满足不同层次的学习需求。',
    points: [
      '分数的意义：把整体平均分成若干份，表示 1 份或几份的数。',
      '各部分名称：分母看份数，分子看取的份数，分数线表示平均分。',
      '比较大小：分子相同看分母，分母相同看分子。',
      '分层作业：基础必做、巩固选做、拓展挑战，三选一。',
    ],
    question: '回顾今天的学习，你能用一句话说说分数是什么吗？',
    answer: '把 1 个整体平均分成若干份，表示这样 1 份或几份的数，叫做分数；平均分是分数成立的前提。',
    operation:
      '点击「课堂投票」中的任意选项完成兴趣投票；点击「老师寄语」显示或隐藏寄语卡，点击空白处可收起；点击「重新学习」或按 1 键重新开始，点击「再玩一次演示台」或按 2 键回到演示台，点击「返回封面」回到第 1 页，点击「全屏演示」或按 F 键全屏。',
    transition: '今天的分数之旅就到这里。课后请从分层作业中挑一份完成，下节课我们一起分享你找到的生活中的分数！',
  });
  return p;
}

// __NEXT_PAGES__

/** 创建“分数的初步认识”教学课件模板项目（10 页，1920×1080） */
export function createFractionIntroTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildWhyPage(),
    buildHalfPage(),
    buildFoldPage(),
    buildMorePage(),
    buildComparePage(),
    buildLifePage(),
    buildChallengePage(),
    buildLabPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '分数的初步认识',
    description:
      '小学数学三年级互动课件：暖橙奶油底色配青绿与莓红点缀，10 页覆盖分物情境、二分之一、几分之一与几分之几、分数比大小、生活中的分数、闯关练习与互动演示台，内嵌披萨 / 月饼 / 分数墙等原创图示与提示音。',
    templateId: 'fraction-intro',
    pages,
    variables: vars(
      ['frac_why_ready', 'false'],
      ['frac_half_blank', '0'],
      ['frac_half_quiz', '0'],
      ['frac_parts', '4'],
      ['frac_size_hint', '拖动滑块后点击「判断几分之一」'],
      ['frac_step', '0'],
      ['frac_more_match', '0'],
      ['frac_more_sort', '0'],
      ['frac_cmp_den', '4'],
      ['frac_cmp_symbol', '?'],
      ['frac_cmp_hint', '拖动滑块后点击「比一比」'],
      ['frac_compare_quiz', '0'],
      ['frac_life_blank', '0'],
      ['frac_ch_q1', '0'],
      ['frac_ch_q2', '0'],
      ['frac_ch_blank', '0'],
      ['frac_ch_match', '0'],
      ['frac_lab_shape', 'circle'],
      ['frac_lab_shape_name', '圆形'],
      ['frac_lab_parts', '4'],
      ['frac_lab_hint', '拖动滑块后点击「判断几分之一」'],
      ['frac_lab_plays', '0'],
      ['frac_poll', '0'],
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：分数王国公平分披萨玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'playful',
    badges: [
      badge('badge-frac-fair', '公平小助手', '连续 2 题首次作答正确', 'users', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-frac-half', '平均分达人', '3 题以上首答正确率 80%', 'target', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-frac-fold', '折纸小巧手', '2 题无提示全对', 'copy', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-frac-detect', '分数侦探', '累计表现分达到 450', 'search', { kind: 'scoreAtLeast', points: 450 }),
      badge('badge-frac-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-frac-king', '分数王者', '经验等级达到 Lv.2', 'star', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-frac-pizza', '披萨大师', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-frac-1', '为什么分', 'frac-why'),
      pathNode('lp-frac-2', '认识1/2', 'frac-half'),
      pathNode('lp-frac-3', '折一折', 'frac-fold'),
      pathNode('lp-frac-4', '几分之几', 'frac-more'),
      pathNode('lp-frac-5', '比大小', 'frac-compare'),
      pathNode('lp-frac-6', '闯关练习', 'frac-challenge'),
      pathNode('lp-frac-7', '课堂小结', 'frac-summary'),
    ],
    chapters: {
      'frac-why': { index: '01', total: '04', title: '分数王国', subtitle: '为什么需要分数与平均分' },
      'frac-half': { index: '02', total: '04', title: '1/2 魔镜', subtitle: '认识分子、分母与分数线' },
      'frac-more': { index: '03', total: '04', title: '巧克力工厂', subtitle: '几分之几与比大小' },
      'frac-challenge': { index: '04', total: '04', title: '勇闯四关', subtitle: '闯关练习检验收获' },
    },
    transitions: {
      'frac-fold': 'circle',
      'frac-compare': 'blinds',
      'frac-life': 'slideRight',
      'frac-lab': 'wipe',
    },
    practice: ['frac-sm-poll'],
    goalCard: {
      title: '目标：集齐平均分徽章',
      points: ['说出 1/2 的含义', '把分数从小到大排好', '闯关练习一次答对'],
      minutes: 29,
      rewardPreview: '平均分徽章',
    },
    hook: { text: '半块披萨，怎么写成一个数？', x: 1120, y: 860, width: 660, height: 64, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
