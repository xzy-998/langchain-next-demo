/**
 * 内置模板：分数的初步认识（小学数学 · 三年级）
 * 暖橙 / 奶油底色 + 青绿与莓红点缀的童趣教学课件，共 30 页、7 个章节：
 * 01 封面：披萨与月饼分数插画、开始学习 / 提示音 / 全屏按钮；
 * 02 为什么需要分数：分苹果与分月饼情境热点、平均分翻转卡、目标清单与进度；
 * 03 认识二分之一：圆形与长方形对折图示、分子 / 分母 / 分数线热点、填空与选择；
 * 04 折一折涂一涂：份数滑块、动态分数、条件分支判断、步骤条与分数墙；
 * 05 几分之几：巧克力方格图、分数名称表格、图形分数配对与分数排序；
 * 06 分数大小比较：滑块调节比较对象、符号与提示分支、条形图与比较选择题；
 * 07 生活中的分数：月饼热点、食物 / 时间 / 测量标签页、填空小测与计时器；
 * 08 闯关练习：两道选择题、填空、连线配对、90 秒倒计时与条件结果反馈；
 * 09 互动演示台：圆形 / 长方形 / 条形模具切换、滑块、判断按钮、提示音与重置；
 * 10 第 5 章 · 分数游乐场：章节过场、打地鼠算术（两关）、披萨等分工坊、三把锁闯关、分数排队赛（分类）；
 * 11–15 玩法页：打地鼠计数、切片涂色计数、闯关解锁与排序计时；
 * 16 第 6 章 · 分数实验站：章节过场与实验任务入口；
 * 17–22 练习页：翻牌比大小、同分母加减填空、分数图形连线、滑块探究、生活三站小测、分数与整体；
 * 23 第 7 章 · 分数大舞台：章节过场与节目单；
 * 24–29 拓展页：计算小账本、节奏里的分数、分数尺、综合大闯关、错题门诊、我是分数小讲师；
 * 30 课堂小结与分层作业：要点卡、投票、分层作业、老师寄语、彩带与复习按钮。
 */

import type {
  Action,
  ButtonNode,
  GroupNode,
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
const TOTAL_PAGES = 30;
const TOTAL_MINUTES = 69;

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
    '披萨分一分',
    { type: 'gradient', color: '#FFF4E0', color2: '#FFD9A6', angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 背景柔光装饰
  const blobTeal = shape('ellipse', {
    id: 'frac-cv-blob-teal',
    name: '青绿柔光装饰',
    x: 1180,
    y: -16,
    width: 730,
    height: 730,
    fill: { type: 'solid', color: C.tealPale, opacity: 0.8 },
    filters: { blur: 6 },
  });
  const blobBerry = shape('ellipse', {
    id: 'frac-cv-blob-berry',
    name: '莓红柔光装饰',
    x: -16,
    y: 550,
    width: 520,
    height: 520,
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
        id: 'frac-cv-badge-num',
        name: '徽章分数分子 1',
        x: 54,
        y: 408,
        width: 240,
        height: 40,
        text: '1',
        style: { fontFamily: NUM_FONT, fontSize: 44, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
      }),
      shape('roundRect', {
        id: 'frac-cv-badge-bar',
        name: '徽章分数线',
        x: 124,
        y: 450,
        width: 100,
        height: 5,
        radius: 2.5,
        fill: { type: 'solid', color: C.berryDeep },
      }),
      t({
        id: 'frac-cv-badge-den',
        name: '徽章分数分母 2',
        x: 54,
        y: 456,
        width: 240,
        height: 40,
        text: '2',
        style: { fontFamily: NUM_FONT, fontSize: 44, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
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
    text: `分数小课堂 · 小学数学三年级 · 共 ${TOTAL_PAGES} 页`,
    style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('frac-cv-num', '01 / 30');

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
  const num = pageNum('frac-why-num', '02 / 30');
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
      t({ id: 'frac-why-b-half1', name: '左半块分子 1', x: 100, y: 456, width: 54, height: 20, text: '1', style: { fontFamily: NUM_FONT, fontSize: 18, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'frac-why-b-halfbar1', name: '左半块分数线', x: 112, y: 478, width: 30, height: 3, radius: 1.5, fill: { type: 'solid', color: C.berryDeep } }),
      t({ id: 'frac-why-b-halfden1', name: '左半块分母 2', x: 100, y: 482, width: 54, height: 20, text: '2', style: { fontFamily: NUM_FONT, fontSize: 18, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
      t({ id: 'frac-why-b-half2', name: '右半块分子 1', x: 158, y: 456, width: 54, height: 20, text: '1', style: { fontFamily: NUM_FONT, fontSize: 18, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
      shape('roundRect', { id: 'frac-why-b-halfbar2', name: '右半块分数线', x: 170, y: 478, width: 30, height: 3, radius: 1.5, fill: { type: 'solid', color: C.berryDeep } }),
      t({ id: 'frac-why-b-halfden2', name: '右半块分母 2', x: 158, y: 482, width: 54, height: 20, text: '2', style: { fontFamily: NUM_FONT, fontSize: 18, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false } }),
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
  const num = pageNum('frac-half-num', '03 / 30');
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
  const num = pageNum('frac-fold-num', '04 / 30');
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
  const num = pageNum('frac-more-num', '05 / 30');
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
    correctText: '分数连线全对！分母看份数，分子看取的份数。',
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
  const num = pageNum('frac-compare-num', '06 / 30');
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
      t({ id: 'frac-compare-left-frac', name: '分数 1/2', x: 60, y: 82, width: 260, height: 106, text: '1/2 份', style: { fontFamily: NUM_FONT, fontSize: 68, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
      t({ id: 'frac-compare-left-label', name: '1/2 含义', x: 56, y: 196, width: 268, height: 40, text: '二分之一（平均分成 2 份）', style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),

      // 比较符号
      symbolNode,

      // 右侧分数卡 1/n
      shape('roundRect', { id: 'frac-compare-right-bg', name: '1/n 卡片底板', x: 440, y: 76, width: 300, height: 184, radius: 24, fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.teal, width: 2.5, opacity: 1 }, shadow: softShadow }),
      t({ id: 'frac-compare-right-frac', name: '分数 1/n', x: 460, y: 82, width: 260, height: 106, text: '1/{{frac_cmp_den}} 份', style: { fontFamily: NUM_FONT, fontSize: 68, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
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
  const num = pageNum('frac-life-num', '07 / 30');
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
    '分数四关挑战',
    { type: 'gradient', color: '#FFF9EE', color2: '#FFE7C2', angle: 150 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kick = pageKicker('frac-challenge-kicker', '07 · 闯关练习');
  const num = pageNum('frac-challenge-num', '08 / 30');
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
  const num = pageNum('frac-lab-num', '09 / 30');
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
  const next = navNext('frac-lab-next', '进入分数游乐场', 1540, 260, [act.goto('frac-ext-ch5')]);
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
  interact(p, 'keyDown', [act.goto('frac-ext-ch5')], { key: 'Enter' });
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
      '点击「圆形」「长方形」「条形」按钮切换模具并累加操作次数；把鼠标停在按钮上查看提示，双击按钮播放提示音，按住按钮看回弹；拖动滑块改变份数，点击「判断几分之一」查看分支提示；点击「播放提示音」「停止声音」试听与停止音效；点击「显示 / 隐藏演示提示」或按 R 重置；点击空白处收起提示；点击「重置演示台」或按 R 键恢复初始状态；点击「进入分数游乐场」进入第 5 章拓展关卡。',
    transition: '演示台玩明白了，接下来走进第 5 章「分数游乐场」，用四个小游戏练一练平均分和分子分母。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 课堂小结与分层作业
function buildSummaryPage(): Page {
  const p = page(
    'frac-summary',
    '分数盘点与作业',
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
    x: 1210,
    y: -16,
    width: 700,
    height: 700,
    fill: { type: 'solid', color: C.tealPale, opacity: 0.75 },
    filters: { blur: 6 },
  });
  const blobBerry = shape('ellipse', {
    id: 'frac-sm-blob-berry',
    name: '莓红柔光装饰',
    x: -16,
    y: 550,
    width: 540,
    height: 540,
    fill: { type: 'solid', color: C.berryPale, opacity: 0.8 },
    filters: { blur: 6 },
  });

  const kick = pageKicker('frac-summary-kicker', '09 · 课堂小结与分层作业');
  const num = pageNum('frac-summary-num', '30 / 30');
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
    correctText: '分数票收到啦！',
    wrongText: '分数票收到啦！',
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

// ================================================================ 扩展章节（第 5～7 章 · 第 10～29 页）

/** 新内容页通用页头入场：首拍只放栏目标签、主标题与导语 */
function extHeadIn(kick: TextNode, title: TextNode, lead: TextNode): void {
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(title, 'riseIn', { duration: 480 });
  animate(lead, 'fadeIn', { duration: 360 });
}

/** 新内容页通用页脚：上一页 + 下一页 + 操作提示，按拍接续入场 */
function extFooter(
  key: string,
  nextLabel: string,
  nextPageId: string,
  hintText: string,
  delayMs = 700,
): { prev: ButtonNode; next: ButtonNode; hint: TextNode } {
  const prev = navPrev(`${key}-prev`);
  const nextWidth = Math.max(200, 88 + nextLabel.length * 24);
  const next = navNext(`${key}-next`, nextLabel, 1880 - nextWidth, nextWidth, [act.goto(nextPageId)]);
  const hint = footerHint(`${key}-hint`, hintText);
  animate(prev, 'riseIn', { startMode: 'delay', delay: delayMs, duration: 360 });
  animate(next, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 320 });
  return { prev, next, hint };
}

/** 卡片标题行：图标 + 标题文本（放在分组的局部坐标里） */
function extCardHead(key: string, title: string, iconName: string, accent: string, tint: string, width: number): SceneNode[] {
  return [
    icon({ id: `${key}-icon`, name: `${title}图标`, x: 24, y: 14, width: 42, height: 42, icon: iconName, color: accent, strokeWidth: 2, background: { type: 'solid', color: tint }, radius: 12 }),
    t({
      id: `${key}-title`,
      name: `${title}标题`,
      x: 78,
      y: 12,
      width: Math.max(160, width - 102),
      height: 46,
      text: title,
      style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
}

/** 结果反馈卡片（默认隐藏，由交互用 show 弹出） */
function extResultCard(
  id: string,
  opts: {
    x: number;
    y: number;
    width: number;
    height: number;
    accent: string;
    tint: string;
    icon: string;
    title: string;
    body: string;
    visible?: boolean;
    name?: string;
  },
): GroupNode {
  const { x, y, width, height, accent, tint, icon: iconName, title, body, visible = false, name } = opts;
  return group(
    [
      shape('roundRect', { id: `${id}-bg`, name: '结果卡底板', x: 0, y: 0, width, height, radius: 26, fill: { type: 'solid', color: C.paper }, stroke: { color: accent, width: 3, opacity: 1 }, shadow: cardShadow }),
      shape('roundRect', { id: `${id}-bar`, name: '结果卡强调条', x: 22, y: 24, width: 8, height: height - 48, radius: 4, fill: { type: 'solid', color: accent } }),
      icon({ id: `${id}-icon`, name: '结果卡图标', x: 48, y: 26, width: 62, height: 62, icon: iconName, color: accent, strokeWidth: 2.2, background: { type: 'solid', color: tint }, radius: 16 }),
      t({ id: `${id}-title`, name: '结果卡标题', x: 128, y: 20, width: width - 156, height: 54, text: title, style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${id}-body`, name: '结果卡正文', x: 128, y: 78, width: width - 156, height: height - 100, text: body, style: { fontSize: 22, fontWeight: 500, color: C.body, lineHeight: 1.6, valign: 'middle', wrap: true } }),
    ],
    { id, name: name ?? `结果卡 · ${title}`, x, y, width, height, visible },
  );
}

// ---------------------------------------------------------------- 10 第 5 章 · 分数游乐场（章节过场）
function buildExtCh5Page(): Page {
  const p = page('frac-ext-ch5', '第5章 分数游乐场', { type: 'gradient', color: '#FFF5E0', color2: '#FFD8A2', angle: 140 });

  const kick = pageKicker('ext10-kicker', '第 5 章 · 分数游乐场', C.tealDeep);
  const num = pageNum('ext10-num', '10 / 30');
  const title = pageTitle('ext10-title', '第 5 章 · 分数游乐场');
  const lead = pageLead('ext10-lead', '本章把分数变成游戏：敲地鼠、涂披萨、开三把锁、给分数排队。每闯一关，都在练习「平均分」和「分子分母」。');

  // 左侧主视觉卡
  const startBtn = btn({
    id: 'ext10-start',
    name: '进入第一关按钮',
    x: 40,
    y: 408,
    width: 356,
    height: 52,
    label: '进入第一关，开玩！',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnPrimary, fontSize: 22, radius: 26, paddingX: 18 },
  });
  interact(startBtn, 'click', [act.audio('frac-audio-click', false), act.goto('frac-ext-whack1')]);
  animate(startBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(startBtn);

  const hsChapter = hotspot({
    id: 'ext10-hs-chapter',
    name: '热点 · 本章玩法说明',
    x: 704,
    y: 28,
    width: 44,
    height: 44,
    label: '四站',
    tip: '本章四站玩法：1 打地鼠算术（第 11～12 页）2 披萨等分工坊（第 13 页）3 三把锁闯关（第 14 页）4 分数排队赛（第 15 页）。每完成一站，就离「分数小玩家」更近一步！',
    color: C.teal,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  const heroCard = group(
    [
      panelBg('ext10-hero-bg', '章节主视觉底板', 780, 470, 32, C.paper, '#F2C68B'),
      shape('roundRect', { id: 'ext10-hero-inner', name: '章节内描边', x: 12, y: 12, width: 756, height: 446, radius: 24, fill: { type: 'none' }, stroke: { color: '#F7DFBD', width: 2, opacity: 1 } }),
      shape('roundRect', { id: 'ext10-index-bg', name: '章节序号底板', x: 32, y: 32, width: 190, height: 58, radius: 29, fill: { type: 'solid', color: C.tealDeep } }),
      t({ id: 'ext10-index', name: '章节序号文字', x: 32, y: 32, width: 190, height: 58, text: '第 05 章', style: { fontSize: 26, fontWeight: 800, color: C.white, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext10-big', name: '章节大数字 05', x: 32, y: 96, width: 220, height: 150, text: '05', style: { fontFamily: NUM_FONT, fontSize: 128, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.05 } }),
      t({ id: 'ext10-name', name: '章节名称', x: 252, y: 100, width: 460, height: 84, text: '分数游乐场', style: { fontFamily: ROUND_FONT, fontSize: 66, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: 'ext10-sub', name: '章节副标题', x: 254, y: 190, width: 480, height: 44, text: '玩着学：打地鼠、涂披萨与闯关解锁', style: { fontSize: 24, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'ext10-chip1', name: '玩法标签 1', x: 40, y: 272, width: 340, height: 54, text: '① 打地鼠算术', background: { type: 'solid', color: C.orangePale }, radius: 27, padding: 6, style: { fontSize: 23, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext10-chip2', name: '玩法标签 2', x: 400, y: 272, width: 340, height: 54, text: '② 披萨等分工坊', background: { type: 'solid', color: C.tealPale }, radius: 27, padding: 6, style: { fontSize: 23, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext10-chip3', name: '玩法标签 3', x: 40, y: 340, width: 340, height: 54, text: '③ 三把锁闯关', background: { type: 'solid', color: C.berryPale }, radius: 27, padding: 6, style: { fontSize: 23, fontWeight: 700, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext10-chip4', name: '玩法标签 4', x: 400, y: 340, width: 340, height: 54, text: '④ 分数排队赛', background: { type: 'solid', color: C.yellowPale }, radius: 27, padding: 6, style: { fontSize: 23, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      hsChapter,
      startBtn,
    ],
    { id: 'ext10-hero', name: '章节主视觉卡片', x: 120, y: 210, width: 780, height: 470 },
  );

  // 右侧：四站闯关路线（可点击步骤条，写入 frac_ext_ch5_step）
  const routeStepper = stepper({
    id: 'ext10-route',
    name: '第 5 章四站闯关路线',
    x: 940,
    y: 210,
    width: 760,
    height: 470,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'frac_ext_ch5_step',
    steps: [
      { id: 'ext10-step1', title: '打地鼠算术', desc: '先算同分母加减，得数的分子是几就敲几只（第 11～12 页）', icon: 'zap' },
      { id: 'ext10-step2', title: '披萨等分工坊', desc: '在 8 块披萨里按订单涂出 5 块（第 13 页）', icon: 'shapes' },
      { id: 'ext10-step3', title: '三把锁闯关', desc: '答对三把锁上的问题，打开宝箱（第 14 页）', icon: 'lock' },
      { id: 'ext10-step4', title: '分数排队赛', desc: '和 1/4 比一比，把分子都是 1 的分数分进三队（第 15 页）', icon: 'list' },
    ],
    style: {
      accent: C.tealDeep,
      doneColor: C.green,
      lineColor: '#E2D3B8',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 22,
      descSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 底部：本章通关小目标
  const missionCard = group(
    [
      panelBg('ext10-mission-bg', '本章目标底板', 1680, 222, 28, C.paper, '#F2D4A6'),
      icon({ id: 'ext10-mission-icon', name: '本章目标图标', x: 24, y: 18, width: 44, height: 44, icon: 'trophy', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 }),
      t({ id: 'ext10-mission-title', name: '本章目标标题', x: 80, y: 14, width: 560, height: 48, text: '本章通关小目标', style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext10-goal1', name: '目标 1', x: 40, y: 84, width: 510, height: 108, text: '① 会算同分母分数加减，得数的分子是几就敲几只地鼠。', background: { type: 'solid', color: C.orangePale }, radius: 18, padding: 12, style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', valign: 'middle', wrap: true, lineHeight: 1.45 } }),
      t({ id: 'ext10-goal2', name: '目标 2', x: 580, y: 84, width: 510, height: 108, text: '② 能按订单在 8 块披萨里涂出 5 块，说出 5/8 的意思。', background: { type: 'solid', color: C.tealPale }, radius: 18, padding: 12, style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
      t({ id: 'ext10-goal3', name: '目标 3', x: 1120, y: 84, width: 510, height: 108, text: '③ 会以 1/4 为标准，把 1/2、1/3、1/4、1/6、1/8 分进三队。', background: { type: 'solid', color: C.berryPale }, radius: 18, padding: 12, style: { fontSize: 21, fontWeight: 700, color: C.berryDeep, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
    ],
    { id: 'ext10-mission', name: '本章目标卡片', x: 120, y: 700, width: 1680, height: 222 },
  );

  // 星光粒子：进入页面时由 pageEnter 触发
  const sparkles = effect({
    id: 'ext10-sparkles',
    name: '章节入场星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.orange, C.teal, C.berry, C.yellow],
    count: 30,
    speed: 0.8,
    size: 0.85,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext10', '打地鼠算术', 'frac-ext-whack1', '点击「进入第一关，开玩！」开始；点击右侧路线查看四站玩法，右上角小光点还有本章说明', 560);

  add(p, kick, num, title, lead, heroCard, routeStepper, missionCard, sparkles, foot.prev, foot.next, foot.hint);

  // 页面级交互：进入重置路线并放一次星光；快捷键开始 / 全屏
  interact(p, 'pageEnter', [act.setVar('frac_ext_ch5_step', '0'), act.wait(420), act.show('ext10-sparkles', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-whack1')], { key: 'Enter' });
  interact(p, 'keyDown', [act.goto('frac-ext-whack1')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  // 入场节奏：页头 → 主视觉卡 → 路线步骤条 → 目标卡 → 页脚
  extHeadIn(kick, title, lead);
  animate(heroCard, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(routeStepper, 'slideInRight', { startMode: 'delay', delay: 260, duration: 520 });
  animate(missionCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(missionCard, 'hoverLift'); // 悬停轻浮（hover 触发，不占入场轨道）
  // 循环小动画：章节大数字轻轻浮动
  animate(heroCard.children[4], 'float', { startMode: 'delay', delay: 1000, duration: 2600, repeat: -1, yoyo: true });

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 5 章「分数游乐场」！进入游戏之前，先看清本章的四站路线：第一站打地鼠算术，先用同分母分数加减法算出得数，得数的分子是几，就敲几只地鼠；第二站披萨等分工坊，披萨已经平均分成 8 块，要按订单涂出 5 块；第三站三把锁闯关，答对三把锁上的问题才能打开宝箱；第四站分数排队赛，以 1/4 为标准把分子都是 1 的分数分进三队：小于 1/4、等于 1/4、大于 1/4。请同学们先点击右侧路线上的任意一站看看，再点「进入第一关，开玩！」出发。',
    goal: '用游戏化路线明确第 5 章四站玩法与通关目标，激发参与兴趣，复习同分母分数加减、几分之几、平均分与分数比大小。',
    points: [
      '第 5 章四站：打地鼠算术、披萨等分工坊、三把锁闯关、分数排队赛。',
      '打地鼠算术要用同分母分数加减法：分母不变，只把分子相加减。',
      '披萨平均分成 8 块，涂 5 块就是 5/8；三把锁闯关考「平均分」与分子分母。',
      '分数排队赛比较分子相同的分数：分母越大，每份越小；以 1/4 为标准把分数分进小于、等于、大于三队。',
    ],
    question: '这四站游戏里，哪些地方会用到「平均分」？',
    answer:
      '打地鼠算术里，同分母分数相加减时，分母表示平均分成的份数并保持不变；披萨工坊要先把披萨平均分成 8 块，才有一块是 1/8；三把锁闯关和分数排队赛也都要先看清是否平均分、平均分成几份。',
    operation:
      '点击「进入第一关，开玩！」开始第 11 页的打地鼠算术；点击右侧路线上的四站可以切换查看，点右上角「四站」光点可看本章说明；按 Enter 键或 1 键同样开始；按 F 键全屏。',
    transition: '路线看清了，第一站「打地鼠算术」马上开始，先算一算再动手！',
  });
  return p;
}

// ---------------------------------------------------------------- 11～12 打地鼠算术（同分母加减 · 敲地鼠计数）
interface WhackPageConfig {
  key: string;
  pageId: string;
  pageName: string;
  kicker: string;
  pageNo: string;
  title: string;
  lead: string;
  equation: string;
  rule: string;
  target: number;
  moleCount: number;
  cols: number;
  hitsVar: string;
  nextPageId: string;
  nextLabel: string;
  hint: string;
  winTitle: string;
  winBody: string;
  overTitle: string;
  overBody: string;
  hotspotTip: string;
  notes: {
    script: string;
    goal: string;
    points: string[];
    question: string;
    answer: string;
    operation: string;
    transition: string;
  };
}

/** 打地鼠算术通用构建：得数分子是几就敲几只地鼠，达标弹成功卡，敲多弹提醒卡 */
function buildWhackPage(cfg: WhackPageConfig): Page {
  const { key, pageId, pageName, kicker, pageNo, title: titleText, lead: leadText, equation, rule, target, moleCount, cols, hitsVar } = cfg;
  const p = page(pageId, pageName, { type: 'gradient', color: '#FFF8E6', color2: '#FFE2B6', angle: 145 });

  const kick = pageKicker(`${key}-kicker`, kicker, C.orangeDeep);
  const num = pageNum(`${key}-num`, pageNo);
  const title = pageTitle(`${key}-title`, titleText);
  const lead = pageLead(`${key}-lead`, leadText);

  // 左侧：算式任务卡
  const boardChildren: SceneNode[] = [
    panelBg(`${key}-board-bg`, '算式任务卡底板', 640, 470, 30, C.paper, '#F2C68B'),
    ...extCardHead(`${key}-board`, '先算一算，再敲一敲', 'target', C.orangeDeep, C.orangePale, 640),
    t({
      id: `${key}-eq`,
      name: '算式大标题',
      x: 30,
      y: 78,
      width: 580,
      height: 112,
      text: equation,
      style: { fontFamily: NUM_FONT, fontSize: 82, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
    }),
    t({
      id: `${key}-rule`,
      name: '同分母加减法则',
      x: 30,
      y: 196,
      width: 580,
      height: 66,
      text: rule,
      style: { fontSize: 21, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.45 },
    }),
    t({
      id: `${key}-hits`,
      name: '敲击动态计数',
      x: 30,
      y: 272,
      width: 580,
      height: 72,
      text: `已敲击 {{${hitsVar}}} 只 / 目标 ${target} 只`,
      background: { type: 'solid', color: C.orangePale },
      radius: 20,
      padding: 8,
      style: { fontSize: 30, fontWeight: 800, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: `${key}-status`,
      name: '动态过关状态',
      x: 30,
      y: 356,
      width: 580,
      height: 52,
      text: `{{${hitsVar} == ${target} ? '太棒了，正好！' : '算一算：得数的分子是几？'}}`,
      style: { fontSize: 24, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  const board = group(boardChildren, { id: `${key}-board`, name: '打地鼠算式任务卡', x: 120, y: 210, width: 640, height: 470 });

  // 右侧：地鼠洞与地鼠按钮
  const burrows: SceneNode[] = [];
  const moles: ButtonNode[] = [];
  const moleW = cols === 4 ? 236 : 290;
  const moleH = 168;
  const stepX = cols === 4 ? 264 : 350;
  const startX = cols === 4 ? 820 : 830;
  for (let i = 0; i < moleCount; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const mx = startX + col * stepX;
    const my = 236 + row * 246;
    burrows.push(
      shape('ellipse', {
        id: `${key}-burrow-${i + 1}`,
        name: `地鼠洞 ${i + 1}`,
        x: mx - 8,
        y: my + 136,
        width: moleW + 16,
        height: 50,
        fill: { type: 'solid', color: '#E7D3B2' },
        stroke: { color: '#B99A6E', width: 3, opacity: 1 },
      }),
    );
    const mole = btn({
      id: `${key}-mole-${i + 1}`,
      name: `地鼠 ${i + 1} 号`,
      x: mx,
      y: my,
      width: moleW,
      height: moleH,
      label: `地鼠 ${i + 1}`,
      icon: 'zap',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: '#A9713C',
        hoverBackground: '#C58A4B',
        textColor: C.white,
        fontSize: 25,
        fontWeight: 800,
        radius: 46,
        borderColor: '#7C4E24',
        borderWidth: 3,
        paddingX: 16,
      },
    });
    const actions: Action[] = [
      act.audio('frac-audio-click', false),
      act.hide(mole.id, 'zoom'),
      act.addVar(hitsVar, '1'),
      act.branch(
        when(hitsVar, 'eq', String(target)),
        [act.show(`${key}-win`, 'pop'), act.show(`${key}-confetti`, 'none'), act.audio('frac-audio-success', false)],
        [
          act.branch(when(hitsVar, 'gt', String(target)), [
            act.hide(`${key}-win`, 'fade'),
            act.show(`${key}-over`, 'rise'),
            act.audio('frac-audio-chime', false),
          ]),
        ],
      ),
    ];
    interact(mole, 'click', actions);
    moles.push(mole);
  }

  // 重新开始按钮
  const resetActions: Action[] = [
    act.setVar(hitsVar, '0'),
    ...moles.map((mole) => act.show(mole.id, 'pop')),
    act.hide(`${key}-win`, 'fade'),
    act.hide(`${key}-over`, 'fade'),
    act.hide(`${key}-confetti`, 'fade'),
    act.audio('frac-audio-click', false),
  ];
  const resetBtn = btn({
    id: `${key}-reset`,
    name: '重新开始按钮',
    x: 120,
    y: 712,
    width: 224,
    height: 58,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 22 },
  });
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  // 提示光点
  const hs = hotspot({
    id: `${key}-hs`,
    name: '热点 · 同分母加减提示',
    x: 700,
    y: 242,
    width: 44,
    height: 44,
    label: '法则',
    tip: cfg.hotspotTip,
    color: C.orange,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 330,
  });
  animate(hs, 'pop', { trigger: 'click', duration: 420 });
  interact(hs, 'click', [act.audio('frac-audio-click', false)]);

  // 结果反馈卡与彩带
  const winCard = extResultCard(`${key}-win`, {
    x: 560,
    y: 420,
    width: 800,
    height: 226,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: cfg.winTitle,
    body: cfg.winBody,
  });
  const overCard = extResultCard(`${key}-over`, {
    x: 560,
    y: 420,
    width: 800,
    height: 226,
    accent: C.berryDeep,
    tint: C.berryPale,
    icon: 'refresh',
    title: cfg.overTitle,
    body: cfg.overBody,
  });
  const confetti = effect({
    id: `${key}-confetti`,
    name: '过关庆祝彩带',
    x: 480,
    y: 150,
    width: 1000,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 36,
    speed: 0.9,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter(key, cfg.nextLabel, cfg.nextPageId, cfg.hint, 860);

  add(p, kick, num, title, lead, board, hs, resetBtn, ...burrows, ...moles, winCard, overCard, confetti, foot.prev, foot.next, foot.hint);

  // 页面级交互
  interact(p, 'pageEnter', [
    act.setVar(hitsVar, '0'),
    act.hide(`${key}-win`, 'none'),
    act.hide(`${key}-over`, 'none'),
    act.hide(`${key}-confetti`, 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide(`${key}-win`, 'fade'), act.hide(`${key}-over`, 'fade')]);

  // 入场节奏：页头 → 任务卡 → 地鼠依次弹跳 → 重置按钮 → 页脚
  extHeadIn(kick, title, lead);
  animate(board, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  moles.forEach((mole, index) => {
    animate(mole, 'bounceIn', { startMode: 'delay', delay: 300 + index * 90, duration: 520 });
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 300 + moleCount * 90 + 80, duration: 360 });
  // 循环小动画（1 个）：任务卡图标呼吸提示
  animate(boardChildren[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script: cfg.notes.script,
    goal: cfg.notes.goal,
    points: cfg.notes.points,
    question: cfg.notes.question,
    answer: cfg.notes.answer,
    operation: cfg.notes.operation,
    transition: cfg.notes.transition,
  });
  return p;
}

function buildExtWhack1Page(): Page {
  return buildWhackPage({
    key: 'ext11',
    pageId: 'frac-ext-whack1',
    pageName: '打地鼠算术·第一关',
    kicker: '第 5 章 · 打地鼠算术 第 1 关',
    pageNo: '11 / 30',
    title: '打地鼠算术 · 第一关：得数是几，就敲几只',
    lead: '先算一算：1/5 + 2/5 = ? 同分母分数相加，分母不变，分子相加。得数的分子是几，就敲几只地鼠！',
    equation: '1/5 + 2/5 = ?',
    rule: '同分母分数相加：分母 5 不变，分子相加 1 + 2 = 3，所以得数是 3/5。',
    target: 3,
    moleCount: 6,
    cols: 3,
    hitsVar: 'frac_ext_whack1_hits',
    nextPageId: 'frac-ext-whack2',
    nextLabel: '下一关',
    hint: '先算出 1/5 + 2/5，得数的分子是几就敲几只地鼠；敲对了弹成功卡，敲多啦可以点「重新开始」',
    winTitle: '第一关通过！',
    winBody: '1/5 + 2/5 = 3/5，得数的分子是 3，所以敲 3 只地鼠正好。同分母分数相加，分母不变，只把分子相加。',
    overTitle: '敲多啦！',
    overBody: '3/5 的分子是 3，只需要敲 3 只地鼠。点「重新开始」把地鼠放回洞里，再试一次吧。',
    hotspotTip: '同分母分数相加：分母不变，分子相加。1/5 + 2/5 的分子是 1 + 2 = 3，分母还是 5，得数就是 3/5。',
    notes: {
      script:
        '同学们，第一站「打地鼠算术」开始啦！请看左边的算式：1/5 + 2/5。两个分数的分母都是 5，说明每份一样大，相加时分母不变，只要把分子相加：1 + 2 = 3，所以得数是 3/5。得数的分子是 3，那我们就要敲 3 只地鼠，不能多也不能少。请一位同学上台来敲一敲，其他同学一起数：1 只、2 只、3 只——成功了！如果敲多了，地鼠会告诉我们要重新开始。边玩边记住：同分母分数相加，分母不变，分子相加。',
      goal: '在打地鼠游戏中巩固同分母分数加法，理解「分母不变、分子相加」，并会根据得数的分子确定敲击数量。',
      points: [
        '同分母分数相加：分母不变，分子相加。',
        '1/5 + 2/5：分母都是 5，分子 1 + 2 = 3，得数是 3/5。',
        '得数 3/5 的分子是 3，表示取了 3 份，所以要敲 3 只地鼠。',
        '敲多了或敲少了都不能过关，可以点「重新开始」再试。',
      ],
      question: '为什么 1/5 + 2/5 的分母还是 5，不是 10？',
      answer: '因为分母表示平均分成的份数，每份还是 1/5 那么大，份数没有变；只是取的份数从 1 份变成 1 + 2 = 3 份，所以分子相加，分母不变。',
      operation:
        '先看左边算式想一想要敲几只，再依次点击右边的地鼠（地鼠会钻回洞里并计数）；敲够目标数量会弹出成功卡并放彩带；敲多了会弹出提醒卡，点「重新开始」或按 R 键重来；点击「重新开始」可重置计数与地鼠；按 F 键全屏。',
      transition: '加法关顺利通过！算一算减法 6/7 - 2/7，看看第二关要敲几只地鼠。',
    },
  });
}

function buildExtWhack2Page(): Page {
  return buildWhackPage({
    key: 'ext12',
    pageId: 'frac-ext-whack2',
    pageName: '打地鼠算术·第二关',
    kicker: '第 5 章 · 打地鼠算术 第 2 关',
    pageNo: '12 / 30',
    title: '打地鼠算术 · 第二关：减法关，再敲一次',
    lead: '第二关换成减法：6/7 - 2/7 = ? 同分母分数相减，分母不变，分子相减。算对得数，再敲出得数的分子个数！',
    equation: '6/7 - 2/7 = ?',
    rule: '同分母分数相减：分母 7 不变，只把分子相减。先自己算出得数，再敲出得数分子的个数。',
    target: 4,
    moleCount: 7,
    cols: 4,
    hitsVar: 'frac_ext_whack2_hits',
    nextPageId: 'frac-ext-pizza',
    nextLabel: '去披萨工坊',
    hint: '先算出 6/7 - 2/7 的得数，再数一数分子是几；这关有 7 只地鼠，小心不要敲多啦',
    winTitle: '第二关通过！',
    winBody: '6/7 - 2/7 = 4/7，得数的分子是 4，所以敲 4 只地鼠正好。同分母分数相减，分母不变，只把分子相减。',
    overTitle: '敲多啦！',
    overBody: '4/7 的分子是 4，只需要敲 4 只地鼠。点「重新开始」把地鼠放回洞里，再来一次吧。',
    hotspotTip: '同分母分数相减：分母不变，分子相减。6/7 - 2/7 的分子是 6 - 2 = 4，分母还是 7，得数就是 4/7。',
    notes: {
      script:
        '第一关的加法难不倒大家，第二关换减法：6/7 - 2/7 等于多少？两个分数的分母都是 7，每份同样大；相减时分母不变，只把分子相减：6 - 2 = 4，得数是 4/7。得数的分子是 4，所以我们要敲 4 只地鼠。这一关有 7 只地鼠，比第一关多了一只，同学们要一边敲一边数，千万别敲多了。敲对了，彩带就会飞起来；敲多了，就点「重新开始」再试一次。请大家想一想：为什么分母 7 不用相减呢？',
      goal: '在同分母分数减法情境中理解「分母不变、分子相减」，并能根据得数的分子控制敲击数量，培养认真计算与自我检查的习惯。',
      points: [
        '同分母分数相减：分母不变，分子相减。',
        '6/7 - 2/7：分子 6 - 2 = 4，分母还是 7，得数是 4/7。',
        '得数 4/7 的分子是 4，所以敲 4 只地鼠，多敲少敲都不对。',
        '做完记得检查：敲击数量是不是正好等于得数的分子。',
      ],
      question: '6/7 - 2/7 为什么等于 4/7，而不是 4/0？',
      answer: '因为分母表示平均分成的份数，7 份没有变，不能相减；只是取的份数从 6 份减去 2 份，剩下 4 份，所以分子相减得 4，分母仍是 7，得数是 4/7。',
      operation:
        '先独立算出 6/7 - 2/7，再点击右边的地鼠（每敲一只计数加 1 并钻回洞里）；敲够 4 只会弹出成功卡并放彩带；敲多了会弹出提醒卡；点击「重新开始」或按 R 键重置本页；按 F 键全屏。',
      transition: '加减法都过关了！接下来到「披萨等分工坊」，用平均分的眼光给披萨涂色。',
    },
  });
}

// ---------------------------------------------------------------- 13 披萨等分工坊（切片涂色计数）
function buildExtPizzaPage(): Page {
  const p = page('frac-ext-pizza', '披萨等分工坊', { type: 'gradient', color: '#FFF9EE', color2: '#FFE7C6', angle: 150 });

  const kick = pageKicker('ext13-kicker', '第 5 章 · 披萨等分工坊', C.orangeDeep);
  const num = pageNum('ext13-num', '13 / 30');
  const title = pageTitle('ext13-title', '披萨等分工坊：在 8 块里涂出 5 块');
  const lead = pageLead('ext13-lead', '披萨店接到订单：要卖出 5/8 张披萨。披萨已经平均切成 8 块，每块是 1/8 张。点右边的切片涂色，涂够订单要的块数再点「检查订单」。');

  // 左侧：订单卡
  const checkBtn = btn({
    id: 'ext13-check',
    name: '检查订单按钮',
    x: 30,
    y: 500,
    width: 248,
    height: 58,
    label: '检查订单',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 22, radius: 29, paddingX: 20 },
  });
  const resetBtn = btn({
    id: 'ext13-reset',
    name: '重新开始按钮',
    x: 298,
    y: 500,
    width: 200,
    height: 58,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21, radius: 29, paddingX: 16 },
  });
  const orderCard = group(
    [
      panelBg('ext13-order-bg', '披萨订单底板', 660, 500, 30, C.paper, '#F2C68B'),
      ...extCardHead('ext13-order', '披萨店今日订单', 'chartPie', C.orangeDeep, C.orangePale, 660),
      t({
        id: 'ext13-order-big',
        name: '订单分数',
        x: 30,
        y: 72,
        width: 600,
        height: 74,
        text: '订单：披萨 5/8 张',
        style: { fontFamily: ROUND_FONT, fontSize: 44, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: 'ext13-order-note',
        name: '订单说明',
        x: 36,
        y: 150,
        width: 588,
        height: 92,
        text: '一张披萨平均切成 8 块，每块是这张披萨的 1/8。要卖出 5/8 张，就是卖出 8 块里面的 5 块。',
        style: { fontSize: 22, fontWeight: 600, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ext13-count',
        name: '涂色动态计数',
        x: 30,
        y: 254,
        width: 600,
        height: 68,
        text: '已涂色 {{frac_ext_pizza_n}} 块 / 目标 5 块',
        background: { type: 'solid', color: C.orangePale },
        radius: 20,
        padding: 8,
        style: { fontSize: 28, fontWeight: 800, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext13-status',
        name: '动态订单状态',
        x: 30,
        y: 330,
        width: 600,
        height: 46,
        text: '{{frac_ext_pizza_n == 5 ? "正好 5 块！点「检查订单」吧" : "继续点披萨切片"}}',
        style: { fontSize: 23, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext13-tip',
        name: '动态订单提示',
        x: 30,
        y: 384,
        width: 600,
        height: 92,
        text: '{{frac_ext_pizza_tip|点右边的披萨切片，涂出 5 块。}}',
        background: { type: 'solid', color: C.tealPale },
        radius: 16,
        padding: 10,
        style: { fontSize: 20, fontWeight: 600, color: C.tealDeep, lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
      checkBtn,
      resetBtn,
    ],
    { id: 'ext13-order', name: '披萨订单卡片', x: 120, y: 210, width: 660, height: 500 },
  );

  // 右侧：8 块披萨切片（每块“未涂色 / 已涂色”两个按钮，点未涂色的切片即涂色）
  const sliceChildren: SceneNode[] = [
    shape('ellipse', { id: 'ext13-plate', name: '披萨餐盘', x: 150, y: 30, width: 720, height: 440, fill: { type: 'solid', color: '#FFF1DA' }, stroke: { color: '#E8C99A', width: 3, opacity: 1 } }),
    shape('ellipse', { id: 'ext13-plate-inner', name: '披萨餐盘内圈', x: 176, y: 56, width: 668, height: 388, fill: { type: 'none' }, stroke: { color: '#F3DDBE', width: 2, opacity: 1 } }),
    shape('ellipse', { id: 'ext13-center', name: '披萨中心圆', x: 438, y: 172, width: 144, height: 144, fill: { type: 'solid', color: C.orangePale }, stroke: { color: C.orange, width: 2.5, opacity: 1 } }),
    t({ id: 'ext13-center-text', name: '披萨中心文字', x: 438, y: 178, width: 144, height: 66, text: '8 块', style: { fontFamily: NUM_FONT, fontSize: 40, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
    t({ id: 'ext13-center-cap', name: '披萨中心说明', x: 438, y: 244, width: 144, height: 42, text: '平均分', style: { fontSize: 20, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    hotspot({
      id: 'ext13-hs',
      name: '热点 · 5/8 的含义',
      x: 946,
      y: 22,
      width: 44,
      height: 44,
      label: '5/8',
      tip: '把 1 张披萨平均分成 8 份，每份是 1/8 张；涂色的 5 份就是 5/8 张。5/8 的分母 8 表示平均分成的份数，分子 5 表示取的份数。',
      color: C.berry,
      labelColor: C.ink,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 330,
    }),
  ];
  const offButtons: ButtonNode[] = [];
  const onButtons: ButtonNode[] = [];
  const offStyle: ButtonNode['style'] = {
    background: '#FFF1DC',
    hoverBackground: '#FFE0B2',
    textColor: '#8A4A0A',
    fontSize: 22,
    fontWeight: 800,
    radius: 24,
    borderColor: '#E2B673',
    borderWidth: 2,
    paddingX: 14,
  };
  const onStyle: ButtonNode['style'] = {
    background: '#F28C28',
    hoverBackground: '#F28C28',
    textColor: C.white,
    fontSize: 22,
    fontWeight: 800,
    radius: 24,
    borderColor: '#C9660B',
    borderWidth: 3,
    paddingX: 14,
  };
  const ringCx = 510;
  const ringCy = 250;
  const ringRx = 300;
  const ringRy = 158;
  const sliceW = 152;
  const sliceH = 88;
  for (let i = 0; i < 8; i += 1) {
    const rad = ((-90 + i * 45) * Math.PI) / 180;
    const sx = Math.round(ringCx + ringRx * Math.cos(rad) - sliceW / 2);
    const sy = Math.round(ringCy + ringRy * Math.sin(rad) - sliceH / 2);
    const offId = `ext13-s${i + 1}-off`;
    const onId = `ext13-s${i + 1}-on`;
    const off = btn({
      id: offId,
      name: `第 ${i + 1} 块披萨 · 未涂色`,
      x: sx,
      y: sy,
      width: sliceW,
      height: sliceH,
      label: `第 ${i + 1} 块`,
      icon: 'plus',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: offStyle,
    });
    interact(off, 'click', [
      act.audio('frac-audio-click', false),
      act.hide(offId, 'fade'),
      act.show(onId, 'zoom'),
      act.addVar('frac_ext_pizza_n', '1'),
      act.branch(when('frac_ext_pizza_n', 'eq', '5'), [act.setVar('frac_ext_pizza_tip', '正好 5 块！点「检查订单」看看能不能通过。')]),
      act.branch(when('frac_ext_pizza_n', 'gt', '5'), [act.setVar('frac_ext_pizza_tip', '涂多啦：订单只要 5 块，点「重新开始」再来一次。')]),
    ]);
    const on = btn({
      id: onId,
      name: `第 ${i + 1} 块披萨 · 已涂色`,
      x: sx,
      y: sy,
      width: sliceW,
      height: sliceH,
      label: `第 ${i + 1} 块`,
      icon: 'check',
      iconPosition: 'left',
      hoverEffect: 'none',
      style: onStyle,
      visible: false,
    });
    offButtons.push(off);
    onButtons.push(on);
    sliceChildren.push(off, on);
  }
  const pizzaGroup = group(sliceChildren, { id: 'ext13-pizza', name: '披萨切片盘', x: 860, y: 210, width: 1020, height: 500 });

  // 结果卡与彩带
  const winCard = extResultCard('ext13-win', {
    x: 500,
    y: 404,
    width: 900,
    height: 226,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: '订单完成！',
    body: '5/8 表示把 1 张披萨平均分成 8 份，取了其中的 5 份。8 块里涂 5 块，正好就是 5/8 张披萨！点「下一站」去闯三把锁。',
  });
  const confetti = effect({
    id: 'ext13-confetti',
    name: '订单完成彩带',
    x: 480,
    y: 150,
    width: 1000,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 36,
    speed: 0.9,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  // 检查与重置动作
  const resetActions: Action[] = [
    act.setVar('frac_ext_pizza_n', '0'),
    act.setVar('frac_ext_pizza_tip', '点右边的披萨切片，涂出 5 块。'),
    ...offButtons.map((off) => act.show(off.id, 'fade')),
    ...onButtons.map((on) => act.hide(on.id, 'fade')),
    act.hide('ext13-win', 'fade'),
    act.hide('ext13-confetti', 'fade'),
    act.audio('frac-audio-click', false),
  ];
  interact(checkBtn, 'click', [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_pizza_n', 'eq', '5'),
      [
        act.setVar('frac_ext_pizza_tip', '订单完成！5/8 表示把 1 张披萨平均分成 8 份，取其中的 5 份。'),
        act.show('ext13-win', 'pop'),
        act.show('ext13-confetti', 'none'),
        act.audio('frac-audio-success', false),
      ],
      [
        act.hide('ext13-win', 'fade'),
        act.branch(
          when('frac_ext_pizza_n', 'lt', '5'),
          [act.setVar('frac_ext_pizza_tip', '还差一点：5/8 要涂 5 块，再点几块披萨切片吧。'), act.audio('frac-audio-chime', false)],
          [act.setVar('frac_ext_pizza_tip', '涂多啦：订单只要 5 块，点「重新开始」再来一次。'), act.audio('frac-audio-chime', false)],
        ),
      ],
    ),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  const foot = extFooter('ext13', '三把锁闯关', 'frac-ext-unlock', '点右边任意一块未涂色的切片涂色；涂够 5 块点「检查订单」；涂错了点「重新开始」重置', 760);

  add(p, kick, num, title, lead, orderCard, pizzaGroup, winCard, confetti, foot.prev, foot.next, foot.hint);

  // 页面级交互
  interact(p, 'pageEnter', [
    act.setVar('frac_ext_pizza_n', '0'),
    act.setVar('frac_ext_pizza_tip', '点右边的披萨切片，涂出 5 块。'),
    ...offButtons.map((off) => act.show(off.id, 'none')),
    ...onButtons.map((on) => act.hide(on.id, 'none')),
    act.hide('ext13-win', 'none'),
    act.hide('ext13-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext13-win', 'fade')]);

  // 入场节奏：页头 → 订单卡 → 披萨盘 → 切片依次出现 → 页脚
  extHeadIn(kick, title, lead);
  animate(orderCard, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(pizzaGroup, 'zoomIn', { startMode: 'delay', delay: 260, duration: 560 });
  offButtons.forEach((off, index) => {
    animate(off, 'bounceIn', { startMode: 'delay', delay: 420 + index * 60, duration: 520 });
  });
  // 循环小动画（1 个）：披萨中心文字轻轻呼吸
  animate(sliceChildren[3], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '接下来是第二站「披萨等分工坊」。请看左边的订单：今天要卖出 5/8 张披萨。一张披萨平均切成 8 块，每一块就是这张披萨的 1/8；要卖出 5/8 张，就是卖出 8 块里的 5 块。请同学们点右边的披萨切片，一块一块把它涂上芝士色，边点边数：1 块、2 块、3 块、4 块、5 块。正好 5 块时，点「检查订单」——订单完成！想一想：5/8 的分母 8 表示什么？分子 5 又表示什么？如果涂了 6 块、7 块，还能叫 5/8 吗？',
    goal: '在订单情境中理解几分之几的含义，知道 5/8 表示把整体平均分成 8 份、取其中 5 份，并会用涂色块数检验。',
    points: [
      '5/8 表示把 1 张披萨平均分成 8 份，取其中的 5 份。',
      '每块是 1/8 张，5 块就是 5/8 张。',
      '涂色的块数要正好等于分子 5；涂多了、涂少了都不是 5/8。',
      '写分数时：分母是平均分成的份数，分子是取的份数。',
    ],
    question: '8 块披萨里涂了 5 块，涂色部分是整张披萨的几分之几？如果涂满 8 块呢？',
    answer: '涂了 5 块就是 5/8；涂满 8 块就是 8/8，也就是整张披萨，等于 1。',
    operation:
      '依次点击右边 8 块未涂色的披萨切片（点一块涂一块并计数）；点「检查订单」按涂色块数判断：5 块显示成功卡并放彩带，少于 5 块或多于 5 块会给出提示；点「重新开始」或按 R 键重置所有切片与计数；点「5/8」光点可看分数含义；按 F 键全屏。',
    transition: '披萨卖出去啦！接下来是第三站「三把锁闯关」，看看三把锁分别考什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 三把锁闯关（判断题闯关解锁）
function buildExtUnlockPage(): Page {
  const p = page('frac-ext-unlock', '三把锁闯关', { type: 'gradient', color: '#F5FBF7', color2: '#FFE9C9', angle: 155 });

  const kick = pageKicker('ext14-kicker', '第 5 章 · 三把锁闯关', C.tealDeep);
  const num = pageNum('ext14-num', '14 / 30');
  const title = pageTitle('ext14-title', '三把锁闯关：答对三题，打开宝箱');
  const lead = pageLead('ext14-lead', '宝箱上有三把锁，每把锁挂着一道判断题。先给每道题选择「对」或「错」，看锁有没有打开；三把锁全部打开后，再点「三锁齐开」打开宝箱！');

  const lockSpecs: {
    k: string;
    no: number;
    name: string;
    accent: string;
    tint: string;
    question: string;
    answerYes: boolean;
    okText: string;
    noText: string;
  }[] = [
    {
      k: 'ext14-l1',
      no: 1,
      name: '平均分',
      accent: C.orangeDeep,
      tint: C.orangePale,
      question: '把 1 个圆平均分成 4 份，每份是它的 1/4。',
      answerYes: true,
      okText: '答对啦！平均分成 4 份，每份就是它的 1/4。',
      noText: '再读一遍：题目说的是「平均分成 4 份」哦。',
    },
    {
      k: 'ext14-l2',
      no: 2,
      name: '分子与分母',
      accent: C.tealDeep,
      tint: C.tealPale,
      question: '3/5 的分子是 5，分母是 3。',
      answerYes: false,
      okText: '改对啦！3/5 的分子是 3，分母是 5。',
      noText: '再想一想：分子在上，分母在下。',
    },
    {
      k: 'ext14-l3',
      no: 3,
      name: '分数比大小',
      accent: C.berryDeep,
      tint: C.berryPale,
      question: '同样大的整体，平均分成 8 份的一份比分成 6 份的一份小。',
      answerYes: true,
      okText: '答对啦！平均分的份数越多，每份越小。',
      noText: '再想一想：份数越多，每份会越大还是越小？',
    },
  ];

  const lockCards: GroupNode[] = [];
  lockSpecs.forEach((spec, index) => {
    const answerNode = (isYes: boolean, x: number, style: ButtonNode['style'], label: string) => {
      const id = `${spec.k}-${isYes ? 'pick-yes' : 'pick-no'}`;
      const node = btn({
        id,
        name: `第 ${spec.no} 把锁 · 选择${label}`,
        x,
        y: 212,
        width: 222,
        height: 62,
        label,
        icon: isYes ? 'check' : 'close',
        iconPosition: 'left',
        hoverEffect: 'scale',
        style,
      });
      const right = isYes === spec.answerYes;
      interact(node, 'click', [
        act.audio(right ? 'frac-audio-success' : 'frac-audio-chime', false),
        act.setVar(`frac_ext_lock${spec.no}`, right ? '1' : '0'),
        act.hide(`${spec.k}-ok`, 'fade'),
        act.hide(`${spec.k}-no`, 'fade'),
        act.hide(`${spec.k}-open`, 'fade'),
        right
          ? act.show(`${spec.k}-ok`, 'rise')
          : act.show(`${spec.k}-no`, 'rise'),
        ...(right ? [act.show(`${spec.k}-open`, 'pop')] : []),
      ]);
      animate(node, 'pop', { trigger: 'click', duration: 360 });
      wirePress(node);
      return node;
    };
    const yesBtn = answerNode(true, 24, { ...btnTeal, fontSize: 23, radius: 28, paddingX: 18 }, '对');
    const noBtn = answerNode(false, 270, { ...btnBerry, fontSize: 23, radius: 28, paddingX: 18 }, '错');
    const card = group(
      [
        panelBg(`${spec.k}-bg`, `第 ${spec.no} 把锁卡片底板`, 520, 400, 28),
        icon({ id: `${spec.k}-icon`, name: `第 ${spec.no} 把锁图标`, x: 24, y: 16, width: 46, height: 46, icon: 'lock', color: spec.accent, strokeWidth: 2, background: { type: 'solid', color: spec.tint }, radius: 12 }),
        t({ id: `${spec.k}-title`, name: `第 ${spec.no} 把锁标题`, x: 80, y: 14, width: 330, height: 48, text: `第 ${spec.no} 把锁 · ${spec.name}`, style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        icon({ id: `${spec.k}-open`, name: `第 ${spec.no} 把锁已打开图标`, x: 444, y: 14, width: 50, height: 50, icon: 'unlock', color: C.green, strokeWidth: 2, background: { type: 'solid', color: '#DDF3E6' }, radius: 14, visible: false }),
        t({
          id: `${spec.k}-q`,
          name: `第 ${spec.no} 把锁判断题`,
          x: 24,
          y: 82,
          width: 472,
          height: 110,
          text: spec.question,
          style: { fontSize: 23, fontWeight: 600, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true },
        }),
        yesBtn,
        noBtn,
        t({
          id: `${spec.k}-ok`,
          name: `第 ${spec.no} 把锁答对反馈`,
          x: 24,
          y: 292,
          width: 472,
          height: 84,
          text: spec.okText,
          background: { type: 'solid', color: C.tealPale },
          radius: 16,
          padding: 10,
          visible: false,
          style: { fontSize: 20, fontWeight: 700, color: C.tealDeep, lineHeight: 1.4, valign: 'middle', wrap: true },
        }),
        t({
          id: `${spec.k}-no`,
          name: `第 ${spec.no} 把锁答错反馈`,
          x: 24,
          y: 292,
          width: 472,
          height: 84,
          text: spec.noText,
          background: { type: 'solid', color: C.berryPale },
          radius: 16,
          padding: 10,
          visible: false,
          style: { fontSize: 20, fontWeight: 700, color: C.berryDeep, lineHeight: 1.4, valign: 'middle', wrap: true },
        }),
      ],
      { id: `${spec.k}-card`, name: `第 ${spec.no} 把锁卡片`, x: 120 + index * 570, y: 210, width: 520, height: 400 },
    );
    lockCards.push(card);
  });

  // 底部：宝箱 + 开箱按钮
  const chestLockIcon = icon({ id: 'ext14-chest-lock', name: '宝箱锁图标', x: 166, y: 96, width: 68, height: 68, icon: 'lock', color: '#7C4E24', strokeWidth: 2.2, background: { type: 'solid', color: C.yellowPale }, radius: 18 });
  const chestGroup = group(
    [
      shape('ellipse', { id: 'ext14-chest-shadow', name: '宝箱投影', x: 30, y: 248, width: 340, height: 34, fill: { type: 'solid', color: '#EBD9BD' } }),
      shape('roundRect', { id: 'ext14-chest-body', name: '宝箱箱体', x: 60, y: 112, width: 280, height: 142, radius: 22, fill: { type: 'solid', color: '#B9713A' }, stroke: { color: '#7C4E24', width: 3, opacity: 1 }, shadow: softShadow }),
      shape('roundRect', { id: 'ext14-chest-lid', name: '宝箱箱盖', x: 48, y: 58, width: 304, height: 76, radius: 28, fill: { type: 'solid', color: '#D0894A' }, stroke: { color: '#7C4E24', width: 3, opacity: 1 } }),
      shape('roundRect', { id: 'ext14-chest-band', name: '宝箱金色锁扣', x: 180, y: 60, width: 40, height: 192, radius: 8, fill: { type: 'solid', color: C.yellow }, stroke: { color: '#C9A130', width: 2, opacity: 1 } }),
      chestLockIcon,
      t({ id: 'ext14-chest-label', name: '宝箱说明', x: 60, y: 6, width: 280, height: 40, text: '分数宝箱', style: { fontSize: 24, fontWeight: 800, color: '#7C4E24', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      hotspot({
        id: 'ext14-hs',
        name: '热点 · 三把锁考什么',
        x: 322,
        y: 8,
        width: 44,
        height: 44,
        label: '提示',
        tip: '三把锁分别考：1 平均分（每份才是几分之一）；2 分子与分母的位置（分子在上、分母在下）；3 分数比大小（分子相同，分母越大每份越小）。三题全对才能打开宝箱。',
        color: C.orange,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 330,
      }),
    ],
    { id: 'ext14-chest', name: '分数宝箱图案', x: 140, y: 640, width: 400, height: 290 },
  );

  // 提示文本（动态变量）
  const tipText = t({
    id: 'ext14-tip',
    name: '开箱动态提示',
    x: 600,
    y: 678,
    width: 760,
    height: 96,
    text: '{{frac_ext_lock_tip|先答对三把锁，再来开宝箱。}}',
    background: { type: 'solid', color: C.yellowPale },
    radius: 18,
    padding: 10,
    style: { fontSize: 24, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: true, lineHeight: 1.45 },
  });

  const checkBtn = btn({
    id: 'ext14-check',
    name: '三锁齐开按钮',
    x: 600,
    y: 810,
    width: 340,
    height: 62,
    label: '三锁齐开 · 开宝箱',
    icon: 'trophy',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 23, radius: 31, paddingX: 20 },
  });
  const resetBtn = btn({
    id: 'ext14-reset',
    name: '重新开始按钮',
    x: 968,
    y: 810,
    width: 200,
    height: 62,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21 },
  });

  const winCard = extResultCard('ext14-win', {
    x: 560,
    y: 360,
    width: 800,
    height: 226,
    accent: C.orangeDeep,
    tint: C.orangePale,
    icon: 'trophy',
    title: '宝箱打开啦！',
    body: '三把锁全部打开：平均分才可以用分数表示；分子在上、分母在下；同分子的分数，分母越大每份越小。你已集齐三把分数钥匙！',
  });
  const confetti = effect({
    id: 'ext14-confetti',
    name: '开箱庆祝彩带',
    x: 480,
    y: 150,
    width: 1000,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 40,
    speed: 0.95,
    size: 0.95,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const needMore = (): Action[] => [
    act.hide('ext14-win', 'fade'),
    act.setVar('frac_ext_lock_tip', '还有锁没打开！看看三张卡片上的反馈，把答错的那把锁再想一想。'),
    act.audio('frac-audio-chime', false),
  ];
  interact(checkBtn, 'click', [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_lock1', 'eq', '1'),
      [
        act.branch(
          when('frac_ext_lock2', 'eq', '1'),
          [
            act.branch(
              when('frac_ext_lock3', 'eq', '1'),
              [
                act.setVar('frac_ext_lock_tip', '三把锁都打开啦！平均分、分子分母和比大小，样样都过关！'),
                act.show('ext14-win', 'pop'),
                act.show('ext14-confetti', 'none'),
                act.audio('frac-audio-success', false),
              ],
              needMore(),
            ),
          ],
          needMore(),
        ),
      ],
      needMore(),
    ),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const resetActions: Action[] = [
    act.setVar('frac_ext_lock1', '0'),
    act.setVar('frac_ext_lock2', '0'),
    act.setVar('frac_ext_lock3', '0'),
    act.setVar('frac_ext_lock_tip', '先答对三把锁，再来开宝箱。'),
    ...lockSpecs.flatMap((spec) => [
      act.hide(`${spec.k}-ok`, 'fade'),
      act.hide(`${spec.k}-no`, 'fade'),
      act.hide(`${spec.k}-open`, 'fade'),
    ]),
    act.hide('ext14-win', 'fade'),
    act.hide('ext14-confetti', 'fade'),
    act.audio('frac-audio-click', false),
  ];
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  const foot = extFooter('ext14', '分数排队赛', 'frac-ext-sort', '每把锁点「对」或「错」都会亮出反馈；三把锁都打开后点「三锁齐开」；答错了可重新选择，也可点「重新开始」', 760);

  add(p, kick, num, title, lead, ...lockCards, chestGroup, tipText, checkBtn, resetBtn, winCard, confetti, foot.prev, foot.next, foot.hint);

  // 页面级交互
  interact(p, 'pageEnter', [
    act.setVar('frac_ext_lock1', '0'),
    act.setVar('frac_ext_lock2', '0'),
    act.setVar('frac_ext_lock3', '0'),
    act.setVar('frac_ext_lock_tip', '先答对三把锁，再来开宝箱。'),
    ...lockSpecs.flatMap((spec) => [
      act.hide(`${spec.k}-ok`, 'none'),
      act.hide(`${spec.k}-no`, 'none'),
      act.hide(`${spec.k}-open`, 'none'),
    ]),
    act.hide('ext14-win', 'none'),
    act.hide('ext14-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext14-win', 'fade')]);

  // 入场节奏：页头 → 三把锁卡片依次落位 → 宝箱 → 提示与按钮 → 页脚
  extHeadIn(kick, title, lead);
  lockCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 140 + index * 110, duration: 460 });
  });
  animate(chestGroup, 'zoomIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(tipText, 'fadeIn', { startMode: 'delay', delay: 640, duration: 360 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 720, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  // 循环小动画（1 个）：宝箱锁图标脉动提醒
  animate(chestLockIcon, 'pulseLoop', { startMode: 'delay', delay: 1500, duration: 900 });

  richNotes(p, {
    minutes: 2,
    script:
      '第三站「三把锁闯关」！宝箱上挂着三把锁。第一把锁问：把 1 个圆平均分成 4 份，每份是它的 1/4。对吗？对，因为「平均分」是分数的前提。第二把锁问：3/5 的分子是 5，分母是 3。对吗？错！分子在上是 3，分母在下是 5。第三把锁问：同样大的整体，平均分成 8 份的一份比分成 6 份的一份小。对吗？对！份数越多，每份越小。三把锁都答对，点「三锁齐开」——宝箱打开啦！',
    goal: '用三把锁的判断题复习分数的三个要点：必须是平均分、分子与分母的位置、同分子分数比大小，并在闯关反馈中学会订正。',
    points: [
      '平均分是分数的前提：平均分成 4 份，每份才是 1/4。',
      '分数写法：分子在上，分母在下；3/5 的分子是 3，分母是 5。',
      '分子相同的分数，分母越大，每份越小，分数越小。',
      '答错不要紧，看反馈想一想，再选一次就能打开锁。',
    ],
    question: '第一把锁为什么说「平均分成 4 份」才是 1/4？如果只是随便分成 4 份呢？',
    answer: '只有平均分成 4 份，每一份才一样大，每份才是它的 1/4；如果 4 份大小不一样，就不能用 1/4 表示其中的一份。',
    operation:
      '在每张锁卡片上点击「对」或「错」查看反馈（答对会显示已解锁图标并写入变量）；三把锁都答对后，点击「三锁齐开 · 开宝箱」弹出成功卡并放彩带；点击「重新开始」或按 R 键清空所有选择；点击宝箱右上角「提示」光点可看三把锁的考点；按 F 键全屏。',
    transition: '宝箱打开了！最后一站「分数排队赛」，请以 1/4 为标准，把 1/2、1/3、1/4、1/6、1/8 分进小于、等于、大于 1/4 三队。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 分数排队赛（拖拽分类 + 计时）
function buildExtSortPage(): Page {
  const p = page('frac-ext-sort', '分数排队赛', { type: 'gradient', color: '#FFF9EE', color2: '#FFE7C3', angle: 150 });

  const kick = pageKicker('ext15-kicker', '第 5 章 · 分数排队赛', C.berryDeep);
  const num = pageNum('ext15-num', '15 / 30');
  const title = pageTitle('ext15-title', '分数排队赛：和 1/4 比一比，分数分三队');
  const lead = pageLead('ext15-lead', '这些分数的分子都是 1。同样大的整体，平均分的份数越多，每份越小。请把 5 个分数分进「小于 1/4」「等于 1/4」「大于 1/4」三个框，看看谁该站哪一队！');

  // 左侧：拖拽分类（和 1/4 比大小）
  const sortNode = sortable({
    id: 'ext15-sort',
    name: '分数与 1/4 比较拖拽分类',
    x: 120,
    y: 210,
    width: 860,
    height: 560,
    mode: 'classify',
    instantCheck: true,
    prompt: '拖拽分类：把分数放进对应分类框（和 1/4 比一比）',
    items: [
      { id: 'ext15-i1', text: '1/2' },
      { id: 'ext15-i2', text: '1/3' },
      { id: 'ext15-i3', text: '1/4' },
      { id: 'ext15-i4', text: '1/6' },
      { id: 'ext15-i5', text: '1/8' },
    ],
    categories: [
      { id: 'ext15-cat-lt', label: '小于 1/4', accepts: ['ext15-i4', 'ext15-i5'], color: C.teal },
      { id: 'ext15-cat-eq', label: '等于 1/4', accepts: ['ext15-i3'], color: C.orangeDeep },
      { id: 'ext15-cat-gt', label: '大于 1/4', accepts: ['ext15-i1', 'ext15-i2'], color: C.berry },
    ],
    shuffle: true,
    variableName: 'frac_ext_sort',
    explanation: '分子都是 1 时，分母越大分数越小：1/8、1/6 的分母大于 4，都小于 1/4；1/4 等于 1/4；1/3、1/2 的分母小于 4，都大于 1/4。',
    correctText: '分队正确！分母比 4 大就小于 1/4，分母比 4 小就大于 1/4。',
    wrongText: '再想想：分子都是 1，分母比 4 大还是小？分母越大，分数反而越小。',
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
      fontSize: 26,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右上：计时挑战卡
  const clockIcon = icon({ id: 'ext15-clock-icon', name: '计时图标', x: 24, y: 18, width: 44, height: 44, icon: 'clock', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 });
  const timerNode = timer({
    id: 'ext15-timer-node',
    name: '60 秒站队挑战倒计时',
    x: 396,
    y: 44,
    width: 320,
    height: 120,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！说说你的理由',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.berry, fontSize: 42, radius: 20 },
    shadow: softShadow,
  });
  const timerCard = group(
    [
      panelBg('ext15-timer-bg', '计时挑战底板', 740, 180, 28),
      clockIcon,
      t({ id: 'ext15-timer-title', name: '计时挑战标题', x: 80, y: 16, width: 300, height: 46, text: '60 秒站队挑战', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext15-timer-note', name: '计时挑战说明', x: 24, y: 72, width: 340, height: 84, text: '点计时器上的「开始」，60 秒内把 5 个分数放进正确的分类框。', style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true } }),
      timerNode,
    ],
    { id: 'ext15-timer', name: '60 秒站队挑战卡', x: 1020, y: 210, width: 740, height: 180 },
  );

  // 右中：翻转卡
  const flipCard = flip({
    id: 'ext15-flip',
    name: '翻转卡 · 谁最小',
    x: 1020,
    y: 410,
    width: 360,
    height: 240,
    radius: 24,
    titleSize: 24,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '1/8 为什么小于 1/4？', body: '分子都是 1，比一比每份的大小。\n先自己说一说，再点击翻面。', background: '#FFFFFF', color: C.ink, accent: C.berry },
    back: { title: '分母越大，每份越小', body: '同样大的整体，平均分成 8 份的\n每份比分成 4 份的更小，\n所以 1/8 < 1/4。', background: C.berryDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  animate(flipCard, 'hoverLift');
  interact(flipCard, 'click', [act.audio('frac-audio-click', false)]);

  // 右下：站队小窍门卡
  const tipCard = group(
    [
      panelBg('ext15-tip-bg', '排队小窍门底板', 360, 240, 24, C.paper, '#BFE7DA'),
      icon({ id: 'ext15-tip-icon', name: '小窍门图标', x: 20, y: 14, width: 40, height: 40, icon: 'lightbulb', color: C.tealDeep, strokeWidth: 2, background: { type: 'solid', color: C.tealPale }, radius: 12 }),
      t({ id: 'ext15-tip-title', name: '小窍门标题', x: 70, y: 12, width: 180, height: 44, text: '站队小窍门', style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'ext15-tip-body',
        name: '小窍门要点',
        x: 20,
        y: 62,
        width: 320,
        height: 150,
        text: '① 分子都是 1，看分母；\n② 分母越大，每份越小；\n③ 分母比 4 大，分数小于 1/4；\n   分母比 4 小，分数大于 1/4。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, lineHeight: 1.7, valign: 'middle', wrap: true },
      }),
      hotspot({
        id: 'ext15-hs',
        name: '热点 · 同分子比大小',
        x: 300,
        y: 12,
        width: 44,
        height: 44,
        label: '口诀',
        tip: '分子相同的分数：分母越大，分数越小。和 1/4 比较时，分母大于 4 的分数小于 1/4，分母小于 4 的分数大于 1/4；分母等于 4 就等于 1/4。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext15-tip', name: '站队小窍门卡片', x: 1400, y: 410, width: 360, height: 240 },
  );

  const foot = extFooter('ext15', '下一站：分数实验站', 'frac-ext-ch6', '把卡片拖进对应分类框（也可先点卡片再点分类框）；也可以点计时器开始 60 秒挑战；右下方还可翻卡和看点口诀', 700);

  add(p, kick, num, title, lead, sortNode, timerCard, flipCard, tipCard, foot.prev, foot.next, foot.hint);

  // 页面级交互
  interact(p, 'pageEnter', [act.setVar('frac_ext_sort', '0')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('frac-ext-ch5')], { key: '1' });

  // 入场节奏：页头 → 排序题 → 计时卡 → 翻转卡与小窍门 → 页脚
  extHeadIn(kick, title, lead);
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(timerCard, 'slideInRight', { startMode: 'delay', delay: 260, duration: 520 });
  animate(flipCard, 'zoomIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 460 });
  // 循环小动画（1 个）：计时图标脉动
  animate(clockIcon, 'pulseLoop', { startMode: 'delay', delay: 1500, duration: 900 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站「分数排队赛」！请同学们看这五个分数：1/2、1/3、1/4、1/6、1/8。它们的分子都是 1，现在要和 1/4 比一比，把它们分进「小于 1/4」「等于 1/4」「大于 1/4」三个分类框。想一想：同样大的整体，平均分成 4 份得到 1/4；平均分成 8 份、6 份，份数比 4 多，每份就比 1/4 小，所以 1/8、1/6 放进「小于 1/4」；平均分成 3 份、2 份，份数比 4 少，每份比 1/4 大，所以 1/3、1/2 放进「大于 1/4」；1/4 自己放进「等于 1/4」。请大家拖动卡片或先点卡片再点分类框完成分类。如果全部分对，右边的小窍门会告诉你：分子相同，分母越大，分数越小。也可以点计时器上的开始，挑战 60 秒内完成。',
    goal: '掌握分子相同的分数比大小的方法，能以 1/4 为标准把分数分类，并在限时挑战中熟练运用。',
    points: [
      '分子相同时，看分母：分母越大，平均分的份数越多，每份越小。',
      '以 1/4 为标准：分母大于 4 的分数小于 1/4，分母小于 4 的分数大于 1/4。',
      '分类结果：1/8、1/6 小于 1/4；1/4 等于 1/4；1/3、1/2 大于 1/4。',
      '分类完成后要检查：每个框里的分数是否都符合与 1/4 的大小关系。',
    ],
    question: '为什么 1/8 比 1/6 小？你能用分月饼的例子说一说吗？',
    answer: '同样一个月饼，平均分成 8 份时每份比平均分成 6 份时更小，所以 1/8 小于 1/6。',
    operation:
      '把 5 个分数拖进对应分类框，或先点卡片再点分类框完成分类，查看对错与解析；点计时器上的开始可进行 60 秒挑战；点击右边的翻转卡看「1/8 为什么小于 1/4」；点击「口诀」光点看同分子比大小规则；按 1 键回到第 5 章章节页，按 F 键全屏。',
    transition: '第 5 章「分数游乐场」四站全部玩通关啦！下一章，我们带着游乐场里的收获走进「分数实验站」，动手做更细致的探究。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 第 6 章 · 分数实验站（章节过场）
function buildExtCh6Page(): Page {
  const p = page('frac-ext-ch6', '第6章 分数实验站', { type: 'gradient', color: '#F1FBF7', color2: '#FFEAD2', angle: 150 });

  const kick = pageKicker('ext16-kicker', '第 6 章 · 分数实验站', C.tealDeep);
  const num = pageNum('ext16-num', '16 / 30');
  const title = pageTitle('ext16-title', '第 6 章 · 分数实验站');
  const lead = pageLead('ext16-lead', '这一章要做六个小实验：翻牌、算一算、连一连、拖滑块、逛生活、看整体。每个实验都能让你更懂分数。');

  const startBtn = btn({
    id: 'ext16-start',
    name: '从第一站开始按钮',
    x: 40,
    y: 220,
    width: 300,
    height: 58,
    label: '从第一站开始',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnPrimary, fontSize: 22, radius: 29, paddingX: 20 },
  });
  interact(startBtn, 'click', [act.audio('frac-audio-click', false), act.goto('frac-ext-flip')]);
  animate(startBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(startBtn);

  const bigNum = t({ id: 'ext16-big', name: '章节大数字 06', x: 28, y: 78, width: 196, height: 134, text: '06', style: { fontFamily: NUM_FONT, fontSize: 112, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.05 } });
  const heroCard = group(
    [
      panelBg('ext16-hero-bg', '章节主视觉底板', 660, 300, 30, C.paper, '#BFE7DA'),
      shape('roundRect', { id: 'ext16-hero-inner', name: '章节内描边', x: 12, y: 12, width: 636, height: 276, radius: 22, fill: { type: 'none' }, stroke: { color: '#D8F0EA', width: 2, opacity: 1 } }),
      shape('roundRect', { id: 'ext16-index-bg', name: '章节序号底板', x: 28, y: 26, width: 160, height: 52, radius: 26, fill: { type: 'solid', color: C.tealDeep } }),
      t({ id: 'ext16-index', name: '章节序号文字', x: 28, y: 26, width: 160, height: 52, text: '第 06 章', style: { fontSize: 24, fontWeight: 800, color: C.white, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      bigNum,
      t({ id: 'ext16-name', name: '章节名称', x: 226, y: 84, width: 410, height: 76, text: '分数实验站', style: { fontFamily: ROUND_FONT, fontSize: 56, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: 'ext16-sub', name: '章节副标题', x: 228, y: 160, width: 410, height: 42, text: '动手探究：翻牌、连线、滑块和小测', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      startBtn,
    ],
    { id: 'ext16-hero', name: '第 6 章主视觉卡片', x: 120, y: 210, width: 660, height: 300 },
  );

  const tipsCard = group(
    [
      panelBg('ext16-tips-bg', '实验小贴士底板', 940, 300, 30, C.paper, '#F2D4A6'),
      ...extCardHead('ext16-tips', '实验小贴士', 'lightbulb', C.orangeDeep, C.orangePale, 940),
      t({ id: 'ext16-tip1', name: '小贴士 1', x: 24, y: 72, width: 892, height: 54, text: '① 先猜一猜，再动手验证，印象最深。', background: { type: 'solid', color: C.orangePale }, radius: 16, padding: 10, style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'ext16-tip2', name: '小贴士 2', x: 24, y: 134, width: 892, height: 54, text: '② 拖一拖、翻一翻、点一点，边做边把理由说给同桌听。', background: { type: 'solid', color: C.tealPale }, radius: 16, padding: 10, style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'ext16-tip3', name: '小贴士 3', x: 24, y: 196, width: 892, height: 54, text: '③ 答错了看提示，想一想再改，别急着看答案。', background: { type: 'solid', color: C.berryPale }, radius: 16, padding: 10, style: { fontSize: 21, fontWeight: 700, color: C.berryDeep, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      hotspot({
        id: 'ext16-hs',
        name: '热点 · 本章实验说明',
        x: 872,
        y: 12,
        width: 44,
        height: 44,
        label: '怎么玩',
        tip: '本章六个实验：翻牌比大小（2 张分数卡）、同分母加减（填空题）、分数与图形连线（配对题）、1 减几分之几滑块、生活三站小测、分数与整体。可以按顺序做，也可以点下方任意卡片直接进入。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 340,
      }),
    ],
    { id: 'ext16-tips', name: '实验小贴士卡片', x: 820, y: 210, width: 940, height: 300 },
  );

  const tasks = [
    { id: 'ext16-t1', title: '① 翻牌比大小', desc: '翻开卡片看理由，再做一道选择题', icon: 'layers', accent: C.orangeDeep, tint: C.orangePale, target: 'frac-ext-flip' },
    { id: 'ext16-t2', title: '② 同分母加减', desc: '看 7 格长条，算一算并填空', icon: 'grid', accent: C.tealDeep, tint: C.tealPale, target: 'frac-ext-calc' },
    { id: 'ext16-t3', title: '③ 分数与图形连线', desc: '把分法和对应的分数连起来', icon: 'link', accent: C.berryDeep, tint: C.berryPale, target: 'frac-ext-match' },
    { id: 'ext16-t4', title: '④ 滑块探究', desc: '拖滑块看 1 减几分之一怎么变', icon: 'target', accent: '#A8780A', tint: C.yellowPale, target: 'frac-ext-slider' },
    { id: 'ext16-t5', title: '⑤ 生活三站小测', desc: '厨房、操场、文具里的分数小测', icon: 'heart', accent: C.orangeDeep, tint: C.orangePale, target: 'frac-ext-life' },
    { id: 'ext16-t6', title: '⑥ 一样大的整体吗', desc: '比一比不同整体的 1/2 一样大吗', icon: 'shapes', accent: C.tealDeep, tint: C.tealPale, target: 'frac-ext-whole' },
  ];
  const taskCards: GroupNode[] = tasks.map((task, index) => {
    const x = 120 + (index % 3) * 570;
    const y = 548 + Math.floor(index / 3) * 200;
    const goBtn = btn({
      id: `${task.id}-go`,
      name: `${task.title}进入按钮`,
      x: 366,
      y: 112,
      width: 146,
      height: 48,
      label: '去实验',
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'glow',
      style: { ...btnTeal, fontSize: 19, radius: 24, paddingX: 12 },
    });
    interact(goBtn, 'click', [act.audio('frac-audio-click', false), act.goto(task.target)]);
    animate(goBtn, 'pop', { trigger: 'click', duration: 360 });
    const card = group(
      [
        panelBg(`${task.id}-bg`, `${task.title}卡片底板`, 530, 180, 24),
        icon({ id: `${task.id}-icon`, name: `${task.title}图标`, x: 22, y: 18, width: 50, height: 50, icon: task.icon, color: task.accent, strokeWidth: 2, background: { type: 'solid', color: task.tint }, radius: 14 }),
        t({ id: `${task.id}-title`, name: `${task.title}标题`, x: 86, y: 16, width: 430, height: 50, text: task.title, style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${task.id}-desc`, name: `${task.title}说明`, x: 24, y: 74, width: 326, height: 88, text: task.desc, style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.45, valign: 'middle', wrap: true } }),
        goBtn,
      ],
      { id: task.id, name: `${task.title}任务卡`, x, y, width: 530, height: 180 },
    );
    animate(card, 'hoverLift');
    return card;
  });

  const sparkles = effect({
    id: 'ext16-sparkles',
    name: '章节入场星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.teal, C.orange, C.yellow, '#FFFFFF'],
    count: 28,
    speed: 0.8,
    size: 0.85,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext16', '翻牌比大小', 'frac-ext-flip', '点击任意任务卡上的「去实验」直接进入；也可以点「从第一站开始」按顺序做六个实验', 760);

  add(p, kick, num, title, lead, heroCard, tipsCard, ...taskCards, sparkles, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.wait(380), act.show('ext16-sparkles', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-flip')], { key: 'Enter' });
  interact(p, 'keyDown', [act.goto('frac-ext-ch5')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  extHeadIn(kick, title, lead);
  animate(heroCard, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(tipsCard, 'slideInRight', { startMode: 'delay', delay: 260, duration: 520 });
  taskCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 380 + index * 70, duration: 440 });
  });
  // 循环小动画（1 个）：章节大数字轻轻浮动
  animate(bigNum, 'float', { startMode: 'delay', delay: 1200, duration: 2600, repeat: -1, yoyo: true });

  richNotes(p, {
    minutes: 2,
    script:
      '玩完第 5 章的四个游戏，我们带着收获来到第 6 章「分数实验站」。这一章有六个小实验：第一个实验翻牌比大小，翻开卡片看看怎样比较分数；第二个实验同分母加减，用 7 格长条看一看 2/7 + 3/7 是怎么变成 5/7 的，再动手填空；第三个实验分数与图形连线，把分法和对应的分数连起来；第四个实验拖一拖滑块，探究 1 减几分之一；第五个实验到厨房、操场和文具里做生活小测；第六个实验比一比：不同整体的 1/2 一样大吗？请同学们先看清右侧的三个小贴士，再选一个最想做的实验出发。',
    goal: '明确第 6 章六个探究与练习任务，掌握「先猜—验证—说理」的实验方法，为后续计算、配对与探究活动做好准备。',
    points: [
      '第 6 章六个实验：翻牌比大小、同分母加减、分数与图形连线、滑块探究、生活三站小测、分数与整体。',
      '做数学实验先猜一猜，再动手验证，最后把理由说清楚。',
      '遇到错题先看提示、想一想再改，不要急着看答案。',
      '六个实验可以按顺序做，也可以挑自己最感兴趣的先做。',
    ],
    question: '在这六个实验里，你最想先做哪一个？为什么？',
    answer: '开放问题。例如我想先做「滑块探究」，因为拖一拖滑块就能看到算式怎么变，很好玩；或者我想先做「翻牌比大小」，想知道 1/3 和 1/5 到底谁大。',
    operation:
      '点击任意任务卡上的「去实验」按钮可跳到对应页面；点击「从第一站开始」从翻牌比大小开始；点击右上角「怎么玩」光点查看六个实验说明；按 Enter 键开始，按 1 键回到第 5 章，按 F 键全屏。',
    transition: '实验开始！第一站先来「翻牌比大小」，猜一猜谁大谁小。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 翻牌比大小（翻转卡 + 选择题）
function buildExtFlipPage(): Page {
  const p = page('frac-ext-flip', '翻牌比大小', { type: 'gradient', color: '#FFF9EE', color2: '#FFE8CA', angle: 155 });

  const kick = pageKicker('ext17-kicker', '第 6 章 · 翻牌比大小', C.orangeDeep);
  const num = pageNum('ext17-num', '17 / 30');
  const title = pageTitle('ext17-title', '翻牌比大小：先猜，再翻牌看理由');
  const lead = pageLead('ext17-lead', '三张卡片藏着三组分数。先自己判一判谁大谁小，再点卡片翻面看理由；最后完成右下方的一道选择题。');

  const flipSpecs = [
    {
      id: 'ext17-flip1',
      x: 150,
      accent: C.orange,
      front: { title: '1/3 和 1/5，谁大？', body: '分子都是 1，分母不同。\n先想一想，再点击翻面看理由。', background: '#FFFFFF', color: C.ink, accent: C.orangeDeep },
      back: { title: '1/3 > 1/5', body: '同样大的整体，平均分成 3 份的每份比分成 5 份的每份大：分母越小，每份越大。', background: C.orangeDeep, color: '#FFFFFF', accent: '#FFE39B' },
    },
    {
      id: 'ext17-flip2',
      x: 720,
      accent: C.teal,
      front: { title: '3/7 和 5/7，谁大？', body: '分母一样，每份一样大。\n比一比谁取得多，再翻面。', background: '#FFFFFF', color: C.ink, accent: C.tealDeep },
      back: { title: '3/7 < 5/7', body: '分母都是 7，每份一样大；分子大的取得多，所以 5/7 比 3/7 大。', background: C.tealDeep, color: '#FFFFFF', accent: '#FFE39B' },
    },
    {
      id: 'ext17-flip3',
      x: 1290,
      accent: C.berry,
      front: { title: '1/4 和 1/2，谁大？', body: '分子都是 1，分母不同。\n先猜一猜，再点击翻面。', background: '#FFFFFF', color: C.ink, accent: C.berryDeep },
      back: { title: '1/4 < 1/2', body: '平均分成 2 份的每份比分成 4 份的每份大：分母越小，每份越大。', background: C.berryDeep, color: '#FFFFFF', accent: '#FFE39B' },
    },
  ];
  const flipCards = flipSpecs.map((spec) => {
    const node = flip({
      id: spec.id,
      name: `翻转卡 · ${spec.front.title}`,
      x: spec.x,
      y: 210,
      width: 480,
      height: 270,
      radius: 26,
      titleSize: 26,
      bodySize: 19,
      hint: '点击翻面',
      shadow: cardShadow,
      front: spec.front,
      back: spec.back,
    });
    animate(node, 'hoverLift');
    interact(node, 'click', [act.audio('frac-audio-click', false)]);
    return node;
  });

  const quizNode = quiz({
    id: 'ext17-quiz',
    name: '比大小选择题',
    x: 120,
    y: 520,
    width: 900,
    height: 400,
    prefix: '随堂检测 · 分数比大小',
    question: '下面哪一句话是正确的？',
    options: [
      { id: 'ext17-opt-a', text: '分子相同的分数，分母越大，分数越大', correct: false },
      { id: 'ext17-opt-b', text: '分母相同的分数，分子越大，分数越大', correct: true },
      { id: 'ext17-opt-c', text: '分子相同，分母越小，分数越小', correct: false },
      { id: 'ext17-opt-d', text: '分子是 1 的分数，大小都一样', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_flip_quiz',
    explanation: '分子相同看分母：分母越大，每份越小，分数越小；分母相同看分子：分子越大，取的份数越多，分数越大。',
    correctText: '答对啦！分母相同看分子，分子大的分数大。',
    wrongText: '再读一读口诀：分子相同看分母，分母相同看分子。',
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

  // 右下：比大小口诀卡
  const mnemonicBtn = btn({
    id: 'ext17-mnemonic-btn',
    name: '看速记口诀按钮',
    x: 24,
    y: 268,
    width: 256,
    height: 52,
    label: '点我看速记口诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 26, paddingX: 14 },
  });
  interact(mnemonicBtn, 'click', [act.toggle('ext17-secret', 'pop'), act.audio('frac-audio-click', false)]);
  animate(mnemonicBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(mnemonicBtn);
  const mnemonicCard = group(
    [
      panelBg('ext17-mnemonic-bg', '比大小口诀底板', 740, 400, 28, C.paper, '#E6D3B3'),
      ...extCardHead('ext17-mnemonic', '比大小口诀', 'lightbulb', C.berryDeep, C.berryPale, 740),
      t({
        id: 'ext17-rule1',
        name: '口诀 · 分子相同',
        x: 24,
        y: 74,
        width: 692,
        height: 86,
        text: '分子相同看分母：分母越大，每份越小，分数越小。\n例如 1/3 > 1/5',
        background: { type: 'solid', color: C.orangePale },
        radius: 16,
        padding: 10,
        style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      t({
        id: 'ext17-rule2',
        name: '口诀 · 分母相同',
        x: 24,
        y: 170,
        width: 692,
        height: 86,
        text: '分母相同看分子：分子越大，取的份数越多，分数越大。\n例如 3/7 < 5/7',
        background: { type: 'solid', color: C.tealPale },
        radius: 16,
        padding: 10,
        style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      mnemonicBtn,
      t({
        id: 'ext17-secret',
        name: '速记口诀（初始隐藏）',
        x: 296,
        y: 264,
        width: 420,
        height: 118,
        text: '速记口诀：\n分子同，比母小（母小分大）；\n分母同，比子大（子大分大）。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 16,
        padding: 10,
        visible: false,
        style: { fontSize: 20, fontWeight: 700, color: '#7A5608', lineHeight: 1.5, valign: 'middle', wrap: true },
      }),
      hotspot({
        id: 'ext17-hs',
        name: '热点 · 比大小口诀',
        x: 676,
        y: 12,
        width: 44,
        height: 44,
        label: '口诀',
        tip: '分子相同看分母，分母越大分数越小；分母相同看分子，分子越大分数越大。比较前先看清：分子相同还是分母相同？',
        color: C.berry,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext17-mnemonic', name: '比大小口诀卡片', x: 1040, y: 520, width: 740, height: 400 },
  );

  const foot = extFooter('ext17', '同分母加减', 'frac-ext-calc', '先猜一猜三张卡片里谁大，再点卡片翻面验证；完成选择题后，点「点我看速记口诀」可以看速记法', 760);

  add(p, kick, num, title, lead, ...flipCards, quizNode, mnemonicCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_flip_quiz', '0'), act.hide('ext17-secret', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-ch6')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  extHeadIn(kick, title, lead);
  flipCards.forEach((card, index) => {
    animate(card, 'bounceIn', { startMode: 'delay', delay: 140 + index * 90, duration: 620 });
  });
  animate(quizNode, 'slideInLeft', { startMode: 'delay', delay: 440, duration: 520 });
  animate(mnemonicCard, 'slideInRight', { startMode: 'delay', delay: 540, duration: 520 });
  // 循环小动画（1 个）：口诀卡图标呼吸
  animate(mnemonicCard.children[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '第一站实验「翻牌比大小」！请同学们先自己猜一猜，再翻牌验证。第一张卡：1/3 和 1/5 谁大？反面的理由是：同样大的整体，分成 3 份的每份比分成 5 份的每份大，所以 1/3 大于 1/5。第二张卡：3/7 和 5/7 谁大？分母都是 7，每份一样大，分子大的取得多，所以 5/7 更大。第三张卡：1/4 和 1/2 谁大？分母越小每份越大，所以 1/2 更大。归纳成两句口诀记下来：分子相同看分母，分母越大分数越小；分母相同看分子，分子越大分数越大。最后请同学们完成下面的选择题。',
    goal: '通过翻牌验证与口诀归纳，掌握同分子、同分母两类分数比大小的方法，并能运用口诀完成判断。',
    points: [
      '分子相同看分母：分母越大，每份越小，分数越小（1/3 > 1/5）。',
      '分母相同看分子：分子越大，取的份数越多，分数越大（3/7 < 5/7）。',
      '比较分数前先观察：分子相同还是分母相同，再选对应方法。',
      '判断对错时，可以用画图或举例子帮助验证。',
    ],
    question: '1/4 和 1/2 谁大？你能画一画或者用分东西的例子说明吗？',
    answer: '1/2 大。同样大的圆或月饼，平均分成 2 份的一份比平均分成 4 份的一份大，所以 1/2 > 1/4。',
    operation:
      '点击三张卡片翻面查看比较理由；完成下方选择题并查看解析；点击「点我看速记口诀」显示或隐藏速记口诀，点击空白处或再次点击可收起；点击「口诀」光点看口诀提示；按 1 键回到第 6 章章节页，按 F 键全屏。',
    transition: '比大小的本领又长进了！下面进入「同分母分数加减」，算一算 2/7 + 3/7 等于多少。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 同分母分数加减（长条图解 + 填空 + 步骤条）
function buildExtCalcPage(): Page {
  const p = page('frac-ext-calc', '同分母分数加减', { type: 'gradient', color: '#FFF8ED', color2: '#FFEACB', angle: 160 });

  const kick = pageKicker('ext18-kicker', '第 6 章 · 同分母加减', C.orangeDeep);
  const num = pageNum('ext18-num', '18 / 30');
  const title = pageTitle('ext18-title', '同分母分数加减：分母不变，分子相加减');
  const lead = pageLead('ext18-lead', '看左边的 7 格长条：2/7 涂橙色，3/7 涂青绿，合起来是 5/7。同分母分数相加减，分母不变，只把分子相加减。');

  // 左上：7 格长条图解
  const barCells: SceneNode[] = [];
  for (let i = 0; i < 7; i += 1) {
    const fill = i < 2 ? C.orange : i < 5 ? C.teal : '#FFEBD1';
    barCells.push(
      shape('roundRect', {
        id: `ext18-cell${i + 1}`,
        name: `第 ${i + 1} 格`,
        x: 34 + i * 94,
        y: 78,
        width: 92,
        height: 72,
        radius: 14,
        fill: { type: 'solid', color: fill },
        stroke: { color: '#FFFFFF', width: 2.5, opacity: 1 },
      }),
    );
  }
  const visualCard = group(
    [
      panelBg('ext18-visual-bg', '7 格长条图解底板', 800, 340, 28),
      ...extCardHead('ext18-visual', '看一看：2/7 + 3/7', 'grid', C.orangeDeep, C.orangePale, 800),
      ...barCells,
      t({ id: 'ext18-cell-label1', name: '2 个 1/7 标签', x: 34, y: 156, width: 184, height: 40, text: '2 个 1/7', style: { fontFamily: NUM_FONT, fontSize: 25, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: 'ext18-cell-label2', name: '3 个 1/7 标签', x: 222, y: 156, width: 278, height: 40, text: '3 个 1/7', style: { fontFamily: NUM_FONT, fontSize: 25, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: 'ext18-cell-label3', name: '剩余 2/7 标签', x: 504, y: 156, width: 186, height: 40, text: '剩下 2/7', style: { fontSize: 20, fontWeight: 700, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext18-eq-big', name: '图解算式', x: 34, y: 204, width: 732, height: 76, text: '2/7 + 3/7 = 5/7', style: { fontFamily: NUM_FONT, fontSize: 56, fontWeight: 800, color: C.orangeDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 } }),
      t({ id: 'ext18-eq-rule', name: '图解说明', x: 34, y: 286, width: 732, height: 40, text: '分母都是 7，分母不变；分子相加 2 + 3 = 5，得数是 5/7。', style: { fontSize: 21, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext18-visual', name: '同分母加法图解卡片', x: 120, y: 210, width: 800, height: 340 },
  );

  // 左下：四步计算步骤条
  const stepNode = stepper({
    id: 'ext18-stepper',
    name: '同分母加减四步法',
    x: 120,
    y: 570,
    width: 800,
    height: 360,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'frac_ext_calc_step',
    steps: [
      { id: 'ext18-step1', title: '看分母', desc: '先看两个分数的分母是不是相同。', icon: 'search' },
      { id: 'ext18-step2', title: '分母不变', desc: '分母表示平均分成的份数，照写下来。', icon: 'layers' },
      { id: 'ext18-step3', title: '分子相加减', desc: '加法把分子相加，减法把分子相减。', icon: 'plus' },
      { id: 'ext18-step4', title: '写出得数', desc: '分母写在下面，算出的分子写在上面。', icon: 'edit' },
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

  // 右上：填空小测
  const fillNode = fillBlank({
    id: 'ext18-fill',
    name: '同分母分数加减填空',
    x: 960,
    y: 210,
    width: 800,
    height: 480,
    prefix: '随堂练习 · 算一算',
    question: '算一算，把得数写在横线上：2/7 + 3/7 = ____；5/7 - 2/7 = ____；1 - 1/4 = ____。',
    blanks: [
      { id: 'ext18-blank1', label: '第 1 空 · 2/7 + 3/7', placeholder: '如：5/7', answers: ['5/7'], width: 150 },
      { id: 'ext18-blank2', label: '第 2 空 · 5/7 - 2/7', placeholder: '如：3/7', answers: ['3/7'], width: 150 },
      { id: 'ext18-blank3', label: '第 3 空 · 1 - 1/4', placeholder: '如：3/4', answers: ['3/4'], width: 150 },
    ],
    explanation: '同分母分数相加减，分母不变，只把分子相加减：2/7 + 3/7 = 5/7，5/7 - 2/7 = 3/7。1 - 1/4 先把 1 看成 4/4，4/4 - 1/4 = 3/4。',
    correctText: '全部算对啦！分母不变，分子相加减。',
    wrongText: '再检查：分母有没有变？算 1 - 1/4 时，1 要先看成几分之几？',
    variableName: 'frac_ext_calc',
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
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 右下：1 的变身卡
  const oneBtn = btn({
    id: 'ext18-one-btn',
    name: '再看一个例子按钮',
    x: 24,
    y: 146,
    width: 236,
    height: 50,
    label: '再看一个例子',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 25, paddingX: 14 },
  });
  interact(oneBtn, 'click', [act.toggle('ext18-one-extra', 'pop'), act.audio('frac-audio-click', false)]);
  animate(oneBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(oneBtn);
  const oneCard = group(
    [
      panelBg('ext18-one-bg', '1 的变身卡底板', 800, 220, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext18-one', '关键一招：1 的变身', 'sparkles', C.tealDeep, C.tealPale, 800),
      t({ id: 'ext18-one-text', name: '1 的变身说明', x: 24, y: 70, width: 752, height: 64, text: '1 = 2/2 = 3/3 = 4/4 = …… 算 1 减几分之几时，先把 1 看成分子分母相同的分数。', style: { fontSize: 21, fontWeight: 600, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true } }),
      oneBtn,
      t({
        id: 'ext18-one-extra',
        name: '1 的变身例子（初始隐藏）',
        x: 276,
        y: 142,
        width: 500,
        height: 64,
        text: '例如：1 - 2/7，把 1 看成 7/7，7/7 - 2/7 = 5/7。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 20, fontWeight: 700, color: '#7A5608', lineHeight: 1.4, valign: 'middle', wrap: true },
      }),
      hotspot({
        id: 'ext18-hs',
        name: '热点 · 1 的变身',
        x: 732,
        y: 12,
        width: 44,
        height: 44,
        label: '变身',
        tip: '1 可以看成任何分子分母相同的分数：平均分成 2 份就是 2/2，分成 4 份就是 4/4，分成 7 份就是 7/7。所以 1 - 1/4 = 4/4 - 1/4 = 3/4。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext18-one', name: '1 的变身卡片', x: 960, y: 710, width: 800, height: 220 },
  );

  const foot = extFooter('ext18', '分数与图形连线', 'frac-ext-match', '完成右边的填空并点「检查填空」查看解析；点步骤条四步可以逐步学习；点「再看一个例子」看 1 的变身', 760);

  add(p, kick, num, title, lead, visualCard, stepNode, fillNode, oneCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_calc', '0'), act.setVar('frac_ext_calc_step', '0'), act.hide('ext18-one-extra', 'none')]);
  interact(p, 'keyDown', [act.setVar('frac_ext_calc', '0'), act.setVar('frac_ext_calc_step', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-flip')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext18-one-extra', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(visualCard, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(stepNode, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 520 });
  animate(fillNode, 'slideInRight', { startMode: 'delay', delay: 360, duration: 520 });
  animate(oneCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 460 });

  richNotes(p, {
    minutes: 2,
    script:
      '第二站「同分母分数加减」。先看左边的 7 格长条：每一格是 1/7，橙色的 2 格表示 2/7，青绿色的 3 格表示 3/7，合起来一共 5 格，就是 5/7。所以 2/7 + 3/7 = 5/7。请同学们注意：分母 7 没有变，因为平均分成的份数没变；变的是分子，2 + 3 = 5。减法也一样：5/7 - 2/7，分母还是 7，分子 5 - 2 = 3，得 3/7。最难的是 1 - 1/4：先把 1 看成 4/4，4/4 - 1/4 = 3/4。请大家完成右边的三道填空，再点「检查填空」看看对不对。',
    goal: '通过图解理解同分母分数加减法的算理：分母不变、分子相加减；会把 1 化成分子分母相同的分数再计算。',
    points: [
      '同分母分数相加：分母不变，分子相加。2/7 + 3/7 = 5/7。',
      '同分母分数相减：分母不变，分子相减。5/7 - 2/7 = 3/7。',
      '1 可以看成 2/2、3/3、4/4……所以 1 - 1/4 = 4/4 - 1/4 = 3/4。',
      '计算四步：看分母 → 分母不变 → 分子相加减 → 写出得数。',
    ],
    question: '为什么 2/7 + 3/7 的分母还是 7，而不是 14？',
    answer: '因为分母表示平均分成的份数，7 份没有变；每份还是 1/7 那么大，只是取的份数从 2 份变成 2 + 3 = 5 份，所以分子相加，分母不变。',
    operation:
      '看左上角 7 格长条理解 2/7 + 3/7；点击左下步骤条的四步逐步学习；在右上角填空里输入三个得数，点「检查填空」查看结果与解析；点「再看一个例子」或「变身」光点看 1 化成几分之几；按 R 键重置填空与步骤，按 1 键回到翻牌比大小，按 F 键全屏。',
    transition: '会算同分母加减了！下面把分法和分数连起来，看看你能不能一眼看穿它们。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 分数与图形连线（连线配对 + 读法）
function buildExtMatchPage(): Page {
  const p = page('frac-ext-match', '分数与图形连线', { type: 'gradient', color: '#FFF7EC', color2: '#FFE9D0', angle: 150 });

  const kick = pageKicker('ext19-kicker', '第 6 章 · 分数与图形连线', C.tealDeep);
  const num = pageNum('ext19-num', '19 / 30');
  const title = pageTitle('ext19-title', '分数与图形连线：把分法和分数连起来');
  const lead = pageLead('ext19-lead', '左边说的是怎样平均分、取几份，右边是分数。先读一读分法，再把左右两边相同的连起来，点「检查配对」看结果。');

  const matchNode = matching({
    id: 'ext19-match',
    name: '分法与分数连线配对',
    x: 120,
    y: 210,
    width: 1000,
    height: 560,
    prompt: '连线配对：把分法与对应的分数连起来',
    leftTitle: '分法',
    rightTitle: '分数',
    pairs: [
      { id: 'ext19-pair1', left: '把一个圆平均分成 4 份，涂色 3 份', right: '3/4' },
      { id: 'ext19-pair2', left: '把一个长方形平均分成 8 份，取 5 份', right: '5/8' },
      { id: 'ext19-pair3', left: '把 1 米平均分成 10 份，取 7 份', right: '7/10' },
      { id: 'ext19-pair4', left: '把一个整体平均分成 6 份，取 1 份', right: '1/6' },
      { id: 'ext19-pair5', left: '把一个整体平均分成 3 份，取 2 份', right: '2/3' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'frac_ext_match',
    explanation: '分母表示平均分成的份数，分子表示取的份数：分成 4 份取 3 份是 3/4；分成 8 份取 5 份是 5/8；分成 10 份取 7 份是 7/10；分成 6 份取 1 份是 1/6；分成 3 份取 2 份是 2/3。',
    correctText: '分数连线全对！分母看份数，分子看取的份数。',
    wrongText: '有配对不正确，再读一读分法里的份数和取的份数。',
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

  const flipCard = flip({
    id: 'ext19-flip',
    name: '翻转卡 · 写分数的顺序',
    x: 1160,
    y: 210,
    width: 620,
    height: 250,
    radius: 24,
    titleSize: 26,
    bodySize: 20,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '写分数先写什么？', body: '先写分数线，再写分母，最后写分子。\n先自己说一说，再点击翻面。', background: '#FFFFFF', color: C.ink, accent: C.teal },
    back: { title: '分数书写小口诀', body: '先画分数线，\n分母写在下面，\n分子写在上面。', background: C.tealDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  animate(flipCard, 'hoverLift');
  interact(flipCard, 'click', [act.audio('frac-audio-click', false)]);

  const readBtn = btn({
    id: 'ext19-read-btn',
    name: '看读法按钮',
    x: 24,
    y: 206,
    width: 196,
    height: 50,
    label: '看读法',
    icon: 'message',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 25, paddingX: 14 },
  });
  interact(readBtn, 'click', [act.toggle('ext19-read-extra', 'pop'), act.audio('frac-audio-click', false)]);
  animate(readBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(readBtn);
  const partsCard = group(
    [
      panelBg('ext19-parts-bg', '分数各部分底板', 620, 290, 28, C.paper, '#F2D4A6'),
      ...extCardHead('ext19-parts', '分数各部分的名称', 'edit', C.orangeDeep, C.orangePale, 620),
      t({
        id: 'ext19-parts-text',
        name: '分数各部分说明',
        x: 24,
        y: 70,
        width: 572,
        height: 118,
        text: '以 3/4 为例：\n分数线表示平均分；分母 4 表示平均分成 4 份；分子 3 表示取了 3 份。',
        style: { fontSize: 21, fontWeight: 600, color: C.body, lineHeight: 1.6, valign: 'middle', wrap: true },
      }),
      readBtn,
      t({
        id: 'ext19-read-extra',
        name: '读法说明（初始隐藏）',
        x: 236,
        y: 200,
        width: 360,
        height: 76,
        text: '读法：3/4 读作四分之三——先读分母，再读分子。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 19, fontWeight: 700, color: '#7A5608', lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
      hotspot({
        id: 'ext19-hs',
        name: '热点 · 分母与分子',
        x: 552,
        y: 14,
        width: 44,
        height: 44,
        label: '名称',
        tip: '分数线表示平均分；分母表示平均分成的份数，写在分数线下面；分子表示取的份数，写在分数线上面。读分数时先读分母，再读分子。',
        color: C.orange,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext19-parts', name: '分数各部分卡片', x: 1160, y: 490, width: 620, height: 290 },
  );

  const foot = extFooter('ext19', '滑块探究', 'frac-ext-slider', '点左边的一对对卡片完成连线，再点「检查配对」；点翻转卡看书写顺序；点「看读法」看分数的读法', 760);

  add(p, kick, num, title, lead, matchNode, flipCard, partsCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_match', '0'), act.hide('ext19-read-extra', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-calc')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext19-read-extra', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(matchNode, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 540 });
  animate(flipCard, 'zoomIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(partsCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });

  richNotes(p, {
    minutes: 2,
    script:
      '第三站「分数与图形连线」。请同学们先读左边的分法，再找右边的分数。第一句：把一个圆平均分成 4 份，涂色 3 份——平均分成 4 份，分母是 4；涂色 3 份，分子是 3，所以连 3/4。第二句：平均分成 8 份，取 5 份，就是 5/8。第三句：把 1 米平均分成 10 份，取 7 份，分母是 10，分子是 7，连 7/10。第四句：平均分成 6 份，取 1 份，是 1/6。第五句：平均分成 3 份，取 2 份，是 2/3。连好后点「检查配对」。最后别忘了：写分数先写分数线，再写分母，最后写分子。',
    goal: '巩固分数的意义与读写方法：能根据「平均分成几份、取几份」写出对应分数，并掌握分数的书写顺序与读法。',
    points: [
      '分母表示平均分成的份数，分子表示取的份数。',
      '平均分成 4 份取 3 份是 3/4；平均分成 8 份取 5 份是 5/8。',
      '平均分成 10 份取 7 份是 7/10；平均分成 6 份取 1 份是 1/6；平均分成 3 份取 2 份是 2/3。',
      '写分数：先分数线，再分母，最后分子；读分数：先读分母，再读分子。',
    ],
    question: '「把一个长方形平均分成 8 份，取 5 份」为什么是 5/8 而不是 8/5？',
    answer: '因为分母是平均分成的份数 8，写在下面；分子是取的份数 5，写在上面，所以写作 5/8。',
    operation:
      '点击左边一张卡片，再点击右边对应的分数完成连线；全部连好后点「检查配对」查看对错与解析；点击翻转卡看书写顺序；点「看读法」或「名称」光点看读法与各部分名称；按 1 键回到同分母加减，按 F 键全屏。',
    transition: '连线连得又快又准！下一个实验要拖一拖滑块，探究「1 减几分之几」。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 滑块探究：1 减几分之几
function buildExtSliderPage(): Page {
  const p = page('frac-ext-slider', '滑块探究一减几分之几', { type: 'gradient', color: '#FFF8ED', color2: '#FFE6C7', angle: 150 });

  const kick = pageKicker('ext20-kicker', '第 6 章 · 滑块探究', C.orangeDeep);
  const num = pageNum('ext20-num', '20 / 30');
  const title = pageTitle('ext20-title', '滑块探究：1 减几分之一');
  const lead = pageLead('ext20-lead', '把 1 个整体平均分成 n 份，每份是 1/n。1 减去 1/n 还剩多少？拖动滑块改变份数，看看算式怎么变，再点「说说为什么」。');

  const sliderNode = slider({
    id: 'ext20-slider',
    name: '平均分份数滑块',
    x: 30,
    y: 76,
    width: 740,
    height: 130,
    label: '把 1 平均分成几份（n）',
    min: 2,
    max: 8,
    step: 1,
    value: 4,
    unit: '份',
    decimals: 0,
    showValue: true,
    variableName: 'frac_ext_unit_den',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.orange,
    thumbColor: C.berry,
    textColor: C.ink,
    fontSize: 22,
  });

  const whyBtn = btn({
    id: 'ext20-why',
    name: '说说为什么按钮',
    x: 30,
    y: 424,
    width: 240,
    height: 56,
    label: '说说为什么',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 21, radius: 28, paddingX: 16 },
  });
  const whyActions: Action[] = [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_unit_den', 'eq', '2'),
      [act.setVar('frac_ext_unit_hint', '把 1 看成 2/2：2/2 - 1/2 = 1/2，还剩一半。')],
      [
        act.branch(
          when('frac_ext_unit_den', 'eq', '3'),
          [act.setVar('frac_ext_unit_hint', '把 1 看成 3/3：3/3 - 1/3 = 2/3，还剩 2 份。')],
          [
            act.branch(
              when('frac_ext_unit_den', 'eq', '4'),
              [act.setVar('frac_ext_unit_hint', '把 1 看成 4/4：4/4 - 1/4 = 3/4，还剩 3 份。')],
              [act.setVar('frac_ext_unit_hint', '不管平均分成几份，1 都可以看成 n/n，再减 1/n 得 (n-1)/n。')],
            ),
          ],
        ),
      ],
    ),
  ];
  interact(whyBtn, 'click', whyActions);
  animate(whyBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(whyBtn);

  const stageChildren: SceneNode[] = [
    panelBg('ext20-stage-bg', '滑块实验底板', 800, 520, 30),
    ...extCardHead('ext20-stage', '滑块实验：1 减去几分之一', 'target', C.orangeDeep, C.orangePale, 800),
    sliderNode,
    t({
      id: 'ext20-formula',
      name: '动态算式',
      x: 30,
      y: 226,
      width: 740,
      height: 100,
      text: '1 - 1/{{frac_ext_unit_den}} = {{frac_ext_unit_den - 1}}/{{frac_ext_unit_den}}',
      background: { type: 'solid', color: '#FFF6E2' },
      radius: 20,
      padding: 6,
      style: { fontFamily: NUM_FONT, fontSize: 58, fontWeight: 800, color: C.berryDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
    }),
    t({
      id: 'ext20-reason',
      name: '动态算理说明',
      x: 30,
      y: 338,
      width: 740,
      height: 64,
      text: '把 1 看成 {{frac_ext_unit_den}}/{{frac_ext_unit_den}}：{{frac_ext_unit_den}}/{{frac_ext_unit_den}} - 1/{{frac_ext_unit_den}} = {{frac_ext_unit_den - 1}}/{{frac_ext_unit_den}}，还剩 {{frac_ext_unit_den - 1}} 份。',
      background: { type: 'solid', color: C.tealPale },
      radius: 16,
      padding: 8,
      style: { fontSize: 22, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.4 },
    }),
    whyBtn,
    t({
      id: 'ext20-why-hint',
      name: '动态说理提示',
      x: 290,
      y: 418,
      width: 480,
      height: 70,
      text: '{{frac_ext_unit_hint|拖动滑块改变份数，再点「说说为什么」。}}',
      background: { type: 'solid', color: C.yellowPale },
      radius: 14,
      padding: 8,
      style: { fontSize: 20, fontWeight: 600, color: '#7A5608', lineHeight: 1.4, valign: 'middle', wrap: true },
    }),
  ];
  const stageCard = group(stageChildren, { id: 'ext20-stage', name: '滑块实验舞台卡片', x: 120, y: 210, width: 800, height: 520 });

  // 右上：随堂选择
  const quizNode = quiz({
    id: 'ext20-quiz',
    name: '1 减 2/5 选择题',
    x: 960,
    y: 210,
    width: 800,
    height: 400,
    prefix: '随堂检测 · 1 减几分之几',
    question: '1 - 2/5 = ?',
    options: [
      { id: 'ext20-opt-a', text: '2/5', correct: false },
      { id: 'ext20-opt-b', text: '3/5', correct: true },
      { id: 'ext20-opt-c', text: '1/5', correct: false },
      { id: 'ext20-opt-d', text: '1/3', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_unit_quiz',
    explanation: '把 1 看成 5/5，5/5 - 2/5 = 3/5：分母不变，分子相减 5 - 2 = 3。',
    correctText: '答对啦！1 先看成 5/5，分母不变，分子相减。',
    wrongText: '再想想：1 要先看成几分之几？分母要不要变？',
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
      fontSize: 22,
      questionSize: 26,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 右下：1 的变身卡
  const oneCard = group(
    [
      panelBg('ext20-one-bg', '1 的变身卡底板', 800, 290, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext20-one', '1 的变身卡', 'sparkles', C.tealDeep, C.tealPale, 800),
      t({ id: 'ext20-one-main', name: '1 的变身说明', x: 24, y: 70, width: 752, height: 78, text: '1 = 2/2 = 3/3 = 4/4 = 5/5 = ……\n分子和分母相同的分数，都等于 1。', style: { fontSize: 23, fontWeight: 700, color: C.body, lineHeight: 1.6, valign: 'middle', wrap: true } }),
      t({ id: 'ext20-one-eg', name: '1 的变身例子', x: 24, y: 164, width: 752, height: 58, text: '例如：1 - 1/6 → 6/6 - 1/6 = 5/6', background: { type: 'solid', color: C.orangePale }, radius: 16, padding: 10, style: { fontFamily: NUM_FONT, fontSize: 26, fontWeight: 800, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      t({ id: 'ext20-one-tip', name: '1 的变身小提示', x: 24, y: 228, width: 752, height: 42, text: '小提示：把 1 变身后，就变成同分母分数减法啦。', style: { fontSize: 20, fontWeight: 600, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      hotspot({
        id: 'ext20-hs',
        name: '热点 · 1 的变身',
        x: 732,
        y: 12,
        width: 44,
        height: 44,
        label: '变身',
        tip: '1 可以看成任何分子分母相同的分数：分成 2 份是 2/2，分成 5 份是 5/5。算 1 - 2/5 时，把 1 看成 5/5，5/5 - 2/5 = 3/5。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext20-one', name: '1 的变身卡片', x: 960, y: 630, width: 800, height: 290 },
  );

  const foot = extFooter('ext20', '生活三站小测', 'frac-ext-life', '拖动滑块观察算式和算理说明的变化；点「说说为什么」看当前份数的道理；完成右边选择题后点「下一站」', 760);

  add(p, kick, num, title, lead, stageCard, quizNode, oneCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_unit_den', '4'),
    act.setVar('frac_ext_unit_hint', '拖动滑块改变份数，再点「说说为什么」。'),
    act.setVar('frac_ext_unit_quiz', '0'),
  ]);
  interact(p, 'keyDown', [act.setVar('frac_ext_unit_den', '4'), act.setVar('frac_ext_unit_quiz', '0'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-match')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  extHeadIn(kick, title, lead);
  animate(stageCard, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 300, duration: 520 });
  animate(oneCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });
  // 循环小动画（1 个）：实验图标呼吸
  animate(stageChildren[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '第四站实验「滑块探究：1 减几分之一」。请看滑块：现在把 1 平均分成 4 份，每份是 1/4。那么 1 减去 1/4 还剩多少呢？先把 1 看成 4/4，4/4 - 1/4 = 3/4，还剩 3 份。请同学们拖动滑块，把份数改成 2、3、5、6，一边拖一边读算式：1 - 1/2 = 1/2，1 - 1/3 = 2/3，1 - 1/5 = 4/5……发现了什么？不管平均分成几份，1 都可以看成 n/n，再减 1/n，得数就是 (n-1)/n。点「说说为什么」，让课件告诉我们理由。最后完成右边的选择题：1 - 2/5 等于多少？',
    goal: '借助滑块动态观察「1 减几分之一」的算式与算理，理解把 1 化成分子分母相同的分数，再按同分母分数减法计算。',
    points: [
      '1 可以看成任何分子分母相同的分数：2/2、3/3、4/4、5/5……',
      '1 - 1/n：把 1 看成 n/n，n/n - 1/n = (n-1)/n。',
      '份数越少，减去的 1/n 越大，剩下的 (n-1)/n 越小。',
      '1 - 2/5 = 5/5 - 2/5 = 3/5。',
    ],
    question: '1 - 1/3 和 1 - 1/5，哪个剩得多？为什么？',
    answer: '1 - 1/5 剩得多。因为 1/3 比 1/5 大，减去的越多剩的越少：1 - 1/3 = 2/3，1 - 1/5 = 4/5，4/5 比 2/3 大。',
    operation:
      '拖动滑块把份数调到 2～8，观察动态算式与算理说明的变化；点「说说为什么」按当前份数给出理由；完成右边选择题并查看解析；点「变身」光点看 1 的变身说明；按 R 键重置本页，按 1 键回到连线配对，按 F 键全屏。',
    transition: '滑块实验成功！接下来到厨房、操场和文具里，做一做「生活三站小测」。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 生活三站小测（标签页 + 选择题 + 计时）
function buildExtLifePage(): Page {
  const p = page('frac-ext-life', '生活三站小测', { type: 'gradient', color: '#FFF9EF', color2: '#FFEBCD', angle: 160 });

  const kick = pageKicker('ext21-kicker', '第 6 章 · 生活三站小测', C.tealDeep);
  const num = pageNum('ext21-num', '21 / 30');
  const title = pageTitle('ext21-title', '生活三站小测：厨房、操场和文具里的分数');
  const lead = pageLead('ext21-lead', '分数就在我们身边。切换三个标签，读一读生活里的分数，再完成右边的选择题；最后点计时器开启 30 秒说一说挑战。');

  const tabsNode = tabs({
    id: 'ext21-tabs',
    name: '生活三站标签页',
    x: 120,
    y: 210,
    width: 860,
    height: 420,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'ext21-tab-kitchen',
        label: '厨房',
        icon: 'heart',
        title: '厨房里的分数',
        body: '一张披萨平均切成 6 块，吃掉 2 块就是 2/6；一杯果汁平均倒进 4 个杯子，每杯是 1/4 杯；一块蛋糕平均分成 8 份，拿走 3 份就是 3/8。只要先看清「平均分成几份」，再数「取了几份」，就能写出分数。',
      },
      {
        id: 'ext21-tab-play',
        label: '操场',
        icon: 'flag',
        title: '操场上的分数',
        body: '一场比赛分上、下半场，每半场是整场的 1/2；一条 100 米跑道平均分成 4 段，每段是 1/4；跳绳 40 下，其中的 10 下是总数的 1/4。运动里的分数，也是先平均分再数份数。',
      },
      {
        id: 'ext21-tab-pen',
        label: '文具',
        icon: 'edit',
        title: '文具里的分数',
        body: '把一张长方形纸平均折成 8 格，涂色 3 格就是 3/8；一支铅笔用去一半，还剩 1/2；一盒彩笔 12 支平均分给 3 人，每人分得 1/3 盒。原来文具里也藏着分数！',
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

  const quizNode = quiz({
    id: 'ext21-quiz',
    name: '生活中的分数选择题',
    x: 1020,
    y: 210,
    width: 780,
    height: 420,
    prefix: '随堂检测 · 生活中的分数',
    question: '小明把一个蛋糕平均分成 6 份，吃了其中的 2 份。他吃了这个蛋糕的几分之几？',
    options: [
      { id: 'ext21-opt-a', text: '2/6', correct: true },
      { id: 'ext21-opt-b', text: '6/2', correct: false },
      { id: 'ext21-opt-c', text: '2/4', correct: false },
      { id: 'ext21-opt-d', text: '1/6', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_life_quiz',
    explanation: '平均分成 6 份，分母是 6；吃了其中的 2 份，分子是 2，所以吃了这个蛋糕的 2/6。',
    correctText: '答对啦！分母看平均分成的份数，分子看取的份数。',
    wrongText: '再读一读：平均分成几份？吃了几份？',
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
      fontSize: 21,
      questionSize: 24,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 左下：30 秒计时卡
  const timerNode = timer({
    id: 'ext21-timer-node',
    name: '30 秒说一说计时器',
    x: 30,
    y: 74,
    width: 320,
    height: 120,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！停下分享',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.orangeDeep, fontSize: 42, radius: 20 },
    shadow: softShadow,
  });
  const clockIcon = icon({ id: 'ext21-clock-icon', name: '计时图标', x: 24, y: 18, width: 44, height: 44, icon: 'clock', color: C.orangeDeep, strokeWidth: 2, background: { type: 'solid', color: C.orangePale }, radius: 12 });
  const timerCard = group(
    [
      panelBg('ext21-timer-bg', '30 秒说一说底板', 380, 284, 28),
      clockIcon,
      t({ id: 'ext21-timer-title', name: '计时卡标题', x: 80, y: 16, width: 280, height: 46, text: '30 秒说一说', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      timerNode,
      t({ id: 'ext21-timer-note', name: '计时卡说明', x: 24, y: 204, width: 332, height: 68, text: '点「开始」，30 秒内说出 2 个生活中的分数，并说清分子分母各表示什么。', style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, valign: 'middle', wrap: true } }),
    ],
    { id: 'ext21-timer-card', name: '30 秒说一说计时卡', x: 120, y: 656, width: 380, height: 284 },
  );

  // 中下：说一说任务卡
  const ansBtn = btn({
    id: 'ext21-ans-btn',
    name: '看参考答案按钮',
    x: 24,
    y: 208,
    width: 200,
    height: 48,
    label: '看参考答案',
    icon: 'eye',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 19, radius: 24, paddingX: 14 },
  });
  interact(ansBtn, 'click', [act.toggle('ext21-answer', 'pop'), act.audio('frac-audio-click', false)]);
  animate(ansBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(ansBtn);
  const speakCard = group(
    [
      panelBg('ext21-speak-bg', '说一说任务底板', 620, 284, 28),
      ...extCardHead('ext21-speak', '说一说：我的生活分数', 'message', C.tealDeep, C.tealPale, 620),
      t({
        id: 'ext21-speak-list',
        name: '说一说任务清单',
        x: 24,
        y: 70,
        width: 572,
        height: 122,
        text: '① 你在教室里找到了哪个分数？\n② 你在家里找到了哪个分数？\n③ 你能用分数编一道小故事吗？',
        style: { fontSize: 21, fontWeight: 600, color: C.body, lineHeight: 1.65, valign: 'middle', wrap: true },
      }),
      ansBtn,
      t({
        id: 'ext21-answer',
        name: '生活分数参考答案（初始隐藏）',
        x: 240,
        y: 198,
        width: 356,
        height: 76,
        text: '参考答案：披萨吃 2 块是 2/6；果汁每杯 1/4 杯；跑道每段 1/4；彩笔每人 1/3 盒。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 18, fontWeight: 700, color: '#7A5608', lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'ext21-speak', name: '说一说任务卡片', x: 540, y: 656, width: 620, height: 284 },
  );

  // 右下：生活分数小锦囊卡
  const tipCard = group(
    [
      panelBg('ext21-tip-bg', '生活分数小锦囊底板', 640, 284, 28, C.card, '#BFE7DA'),
      ...extCardHead('ext21-tip', '生活分数小锦囊', 'lightbulb', C.tealDeep, C.tealPale, 640),
      t({
        id: 'ext21-tip-steps',
        name: '找分数四步法',
        x: 24,
        y: 70,
        width: 372,
        height: 196,
        text: '① 找整体：把谁平均分？\n② 看分母：平均分成几份？\n③ 看分子：取了几份？\n④ 写分数：分子在上，分母在下。',
        style: { fontSize: 21, fontWeight: 600, color: C.body, lineHeight: 1.75, valign: 'middle', wrap: true },
      }),
      shape('roundRect', { id: 'ext21-tip-ex-bg', name: '生活分数例子底板', x: 412, y: 70, width: 204, height: 192, radius: 18, fill: { type: 'solid', color: C.tealPale }, stroke: { color: '#BFE7DA', width: 2, opacity: 1 } }),
      t({
        id: 'ext21-tip-ex',
        name: '生活分数例子',
        x: 426,
        y: 80,
        width: 178,
        height: 172,
        text: '例：一张披萨\n平均分成 6 块，\n吃掉 2 块，\n就是吃了 2/6。',
        style: { fontSize: 19, fontWeight: 700, color: C.tealDeep, lineHeight: 1.65, valign: 'middle', wrap: true },
      }),
      hotspot({
        id: 'ext21-hs',
        name: '热点 · 找分数小窍门',
        x: 574,
        y: 12,
        width: 44,
        height: 44,
        label: '锦囊',
        tip: '找分数分四步：先找整体（把谁平均分），再看分母（平均分成几份），接着看分子（取了几份），最后写分数（分子在上，分母在下）。读作：先读分母，再读分子，如 2/6 读作六分之二。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext21-tip', name: '生活分数小锦囊卡片', x: 1160, y: 656, width: 640, height: 284 },
  );

  const foot = extFooter('ext21', '分数与整体', 'frac-ext-whole', '切换「厨房 / 操场 / 文具」标签阅读；完成右边选择题；点计时器开始 30 秒说一说；点「看参考答案」对照例子；点锦囊光点看方法', 760);

  add(p, kick, num, title, lead, tabsNode, quizNode, timerCard, speakCard, tipCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_life_quiz', '0'), act.hide('ext21-answer', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-slider')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext21-answer', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(tabsNode, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 260, duration: 520 });
  animate(timerCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 460 });
  animate(speakCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 460 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 600, duration: 460 });
  // 循环小动画（1 个）：计时图标脉动
  animate(clockIcon, 'pulseLoop', { startMode: 'delay', delay: 1600, duration: 900 });

  richNotes(p, {
    minutes: 2,
    script:
      '第五站「生活三站小测」。请同学们依次点击三个标签。厨房里：一张披萨平均切成 6 块，吃掉 2 块就是 2/6；一杯果汁平均倒进 4 个杯子，每杯是 1/4 杯。操场上：一场比赛分上、下半场，每半场是整场的 1/2；100 米跑道平均分成 4 段，每段是 1/4。文具里：一张纸平均折成 8 格，涂色 3 格就是 3/8；12 支彩笔平均分给 3 人，每人分得 1/3 盒。接着请同学们完成右边的选择题：把蛋糕平均分成 6 份，吃了 2 份，吃了这个蛋糕的几分之几？最后点计时器，30 秒内说一说你找到的生活分数。',
    goal: '在厨房、操场、文具等生活情境中寻找并解释分数，体会分母与分子在生活中的含义，并能口头表达分数故事。',
    points: [
      '厨房：披萨吃 2 块是 2/6；果汁每杯是 1/4 杯；蛋糕拿走 3 份是 3/8。',
      '操场：每半场是整场的 1/2；跑道每段是 1/4；跳绳 10 下是 40 下的 1/4。',
      '文具：折 8 格涂 3 格是 3/8；铅笔剩一半是 1/2；彩笔每人 1/3 盒。',
      '写分数前先找整体，再看平均分成几份、取了几份。',
    ],
    question: '把一张纸平均折成 8 格，涂色 3 格，涂色部分是这张纸的几分之几？分母和分子各表示什么？',
    answer: '涂色部分是 3/8；分母 8 表示把纸平均分成 8 份，分子 3 表示涂了 3 份。',
    operation:
      '切换「厨房 / 操场 / 文具」三个标签页阅读生活分数；完成右边选择题并查看解析；点「开始」开启 30 秒说一说计时；点「看参考答案」显示或隐藏示例，点击空白处可收起；点右下角锦囊光点查看找分数的四步法；按 1 键回到滑块探究，按 F 键全屏。',
    transition: '生活里的分数真不少！最后一个实验，我们想一想：不一样大的整体，1/2 还一样大吗？',
  });
  return p;
}

// ---------------------------------------------------------------- 22 分数与整体（三根彩条对比 + 翻转卡 + 选择题）
function buildExtWholePage(): Page {
  const p = page('frac-ext-whole', '分数与整体', { type: 'gradient', color: '#FFF7EE', color2: '#FFE9D2', angle: 150 });

  const kick = pageKicker('ext22-kicker', '第 6 章 · 分数与整体', C.berryDeep);
  const num = pageNum('ext22-num', '22 / 30');
  const title = pageTitle('ext22-title', '一样大的整体吗？分数与整体');
  const lead = pageLead('ext22-lead', '同样是 1/2，整体的长短不同，每份的大小也不同。看左边的三根彩条，点光点比一比；再翻卡说一说，最后完成选择题。');

  const barSpecs = [
    { id: 'ext22-bar1', y: 76, width: 240, label: '短彩条 12 厘米', caption: '1/2 是 6 厘米', tip: '短彩条长 12 厘米，平均分成 2 份，每份 6 厘米，每份是它的 1/2。' },
    { id: 'ext22-bar2', y: 158, width: 360, label: '中彩条 18 厘米', caption: '1/2 是 9 厘米', tip: '中彩条长 18 厘米，平均分成 2 份，每份 9 厘米，每份是它的 1/2。' },
    { id: 'ext22-bar3', y: 240, width: 480, label: '长彩条 24 厘米', caption: '1/2 是 12 厘米', tip: '长彩条长 24 厘米，平均分成 2 份，每份 12 厘米，每份是它的 1/2。' },
  ];
  const stageChildren: SceneNode[] = [
    panelBg('ext22-stage-bg', '三根彩条对比底板', 900, 380, 30),
    ...extCardHead('ext22-stage', '比一比：三个 1/2 一样长吗', 'chartBar', C.orangeDeep, C.orangePale, 900),
  ];
  barSpecs.forEach((spec) => {
    const half = spec.width / 2;
    stageChildren.push(
      shape('roundRect', { id: `${spec.id}-bg`, name: `${spec.label} 底板`, x: 180, y: spec.y, width: spec.width, height: 58, radius: 14, fill: { type: 'solid', color: '#FFEBD1' }, stroke: { color: '#E8C99A', width: 2, opacity: 1 } }),
      shape('roundRect', { id: `${spec.id}-half`, name: `${spec.label} 涂色一半`, x: 180, y: spec.y, width: half, height: 58, radius: 14, fill: { type: 'solid', color: C.orange }, stroke: { color: '#C9660B', width: 2, opacity: 1 } }),
      shape('rect', { id: `${spec.id}-divider`, name: `${spec.label} 中线`, x: 180 + half - 2, y: spec.y - 4, width: 4, height: 66, fill: { type: 'solid', color: C.orangeDeep } }),
      t({ id: `${spec.id}-label`, name: `${spec.label} 名称`, x: 26, y: spec.y + 4, width: 148, height: 50, text: spec.label, style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${spec.id}-cap`, name: `${spec.label} 一半长度`, x: 196 + spec.width, y: spec.y + 6, width: 200, height: 46, text: spec.caption, style: { fontSize: 20, fontWeight: 700, color: C.orangeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      hotspot({
        id: `${spec.id}-hs`,
        name: `热点 · ${spec.label} 的一半`,
        x: 180 + Math.round(half / 2) - 20,
        y: spec.y + 9,
        width: 40,
        height: 40,
        label: '1/2',
        tip: spec.tip,
        color: C.berry,
        labelColor: C.ink,
        labelPosition: 'bottom',
        pulse: true,
        tipWidth: 300,
      }),
    );
  });
  stageChildren.push(
    t({
      id: 'ext22-stage-note',
      name: '彩条对比结论',
      x: 30,
      y: 320,
      width: 840,
      height: 46,
      text: '涂色部分都表示各自的 1/2，但整体不一样长，所以每份的实际长度也不一样。',
      style: { fontSize: 20, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const stageCard = group(stageChildren, { id: 'ext22-stage', name: '三根彩条对比卡片', x: 120, y: 210, width: 900, height: 380 });

  const flipCard = flip({
    id: 'ext22-flip',
    name: '翻转卡 · 整体不同 1/2 也一样吗',
    x: 1060,
    y: 210,
    width: 720,
    height: 380,
    radius: 28,
    titleSize: 32,
    bodySize: 22,
    hint: '点击翻面',
    shadow: cardShadow,
    front: { title: '1/2 一定一样大吗？', body: '一块小饼干的 1/2、一块大蛋糕的 1/2，\n它们一样大吗？点击翻面看答案。', background: '#FFFFFF', color: C.ink, accent: C.orange },
    back: { title: '整体不同，1/2 也不同', body: '1/2 表示把各自的整体平均分成 2 份、取 1 份。\n整体不同，1/2 的实际大小就不同；\n比较分数时，要在同样大的整体上比。', background: C.orangeDeep, color: '#FFFFFF', accent: '#FFE39B' },
  });
  animate(flipCard, 'hoverLift');
  interact(flipCard, 'click', [act.audio('frac-audio-click', false)]);

  const quizNode = quiz({
    id: 'ext22-quiz',
    name: '分数与整体选择题',
    x: 120,
    y: 610,
    width: 900,
    height: 330,
    prefix: '随堂检测 · 分数与整体',
    question: '把一个圆平均分成 2 份取 1 份；把一根 10 厘米的绳子平均分成 2 份取 1 份。这两份 1/2 有什么关系？',
    options: [
      { id: 'ext22-opt-a', text: '它们一定一样大', correct: false },
      { id: 'ext22-opt-b', text: '它们都是各自整体的 1/2，但大小可能不同', correct: true },
      { id: 'ext22-opt-c', text: '绳子的 1/2 一定更小', correct: false },
      { id: 'ext22-opt-d', text: '圆的 1/2 一定更大', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_whole_quiz',
    explanation: '两个 1/2 都是把各自的整体平均分成 2 份取 1 份；圆的整体和绳子的整体不同，所以两个 1/2 的实际大小也可能不同。',
    correctText: '答对啦！1/2 是相对于整体说的。',
    wrongText: '再想一想：它们的整体一样大吗？',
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
      fontSize: 19,
      questionSize: 22,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const findBtn = btn({
    id: 'ext22-find-btn',
    name: '点亮数学小结论按钮',
    x: 24,
    y: 184,
    width: 248,
    height: 50,
    label: '点亮数学小结论',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnBerry, fontSize: 20, radius: 25, paddingX: 14 },
  });
  interact(findBtn, 'click', [act.toggle('ext22-find-extra', 'pop'), act.audio('frac-audio-click', false)]);
  animate(findBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(findBtn);
  const findCard = group(
    [
      panelBg('ext22-find-bg', '我的发现底板', 720, 330, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext22-find', '我的发现', 'lightbulb', C.tealDeep, C.tealPale, 720),
      t({
        id: 'ext22-find-main',
        name: '我的发现正文',
        x: 24,
        y: 68,
        width: 672,
        height: 100,
        text: '同一个分数，整体越大，每份越大；\n整体越小，每份越小。\n比较分数时，要先看清「1 个整体」是什么。',
        style: { fontSize: 22, fontWeight: 700, color: C.body, lineHeight: 1.65, valign: 'middle', wrap: true },
      }),
      findBtn,
      t({ id: 'ext22-find-tip', name: '点亮提示', x: 290, y: 194, width: 406, height: 34, text: '点一点，看看我们发现的数学小结论', style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'ext22-find-extra',
        name: '数学小结论（初始隐藏）',
        x: 24,
        y: 244,
        width: 672,
        height: 72,
        text: '结论：分数表示部分与整体的关系；整体不同，同一个分数表示的实际大小也不同。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 16,
        padding: 10,
        visible: false,
        style: { fontSize: 20, fontWeight: 700, color: '#7A5608', lineHeight: 1.45, valign: 'middle', wrap: true },
      }),
    ],
    { id: 'ext22-find', name: '我的发现卡片', x: 1060, y: 610, width: 720, height: 330 },
  );

  const foot = extFooter('ext22', '第 7 章 分数大舞台', 'frac-ext-ch7', '点三根彩条上的「1/2」光点看每份多长；点击翻转卡回答「1/2 一定一样大吗」；完成选择题后点「下一章」', 760);

  add(p, kick, num, title, lead, stageCard, flipCard, quizNode, findCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_whole_quiz', '0'), act.hide('ext22-find-extra', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-life')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext22-find-extra', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(stageCard, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(flipCard, 'zoomIn', { startMode: 'delay', delay: 280, duration: 500 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 400, duration: 520 });
  animate(findCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 460 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后一个实验「分数与整体」。请看左边三根彩条：短彩条长 12 厘米，平均分成 2 份，每份 6 厘米；中彩条长 18 厘米，每份 9 厘米；长彩条长 24 厘米，每份 12 厘米。它们涂色的部分都是各自彩条的 1/2，可是每份的实际长度一样吗？不一样！因为整体不一样长。所以 1/2 不是一个固定长度，它表示的是「把整体平均分成 2 份，取其中 1 份」。再想一想：一块小饼干的 1/2 和一块大蛋糕的 1/2，哪个大？请同学们翻一翻卡片，再完成下面的选择题：圆的 1/2 和 10 厘米绳子的 1/2，有什么关系？',
    goal: '理解分数表示部分与整体的关系：同一个分数对应的实际大小随整体变化；会比较分数时明确「整体」这一前提。',
    points: [
      '1/2 表示把整体平均分成 2 份、取 1 份，它不是一个固定的长度。',
      '整体不同，同一个分数表示的实际大小也不同。',
      '三根彩条的 1/2 分别是 6 厘米、9 厘米、12 厘米，各不相同。',
      '比较分数大小，要在同样大的整体上进行。',
    ],
    question: '为什么三根彩条涂色的部分都是 1/2，长度却不一样？',
    answer: '因为三根彩条的「整体」不一样长：整体越长，它的 1/2 就越长；整体越短，它的 1/2 就越短。',
    operation:
      '点击三根彩条上的「1/2」光点查看各自每份多长；点击右边翻转卡看「整体不同，1/2 也不同」；完成下方选择题并查看解析；点「点亮数学小结论」显示或隐藏结论，点击空白处可收起；按 1 键回到生活三站小测，按 F 键全屏。',
    transition: '第 6 章「分数实验站」六个实验全部完成！欢迎进入最后一章「分数大舞台」。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 第 7 章 · 分数大舞台（章节过场）
function buildExtCh7Page(): Page {
  const p = page('frac-ext-ch7', '第7章 分数大舞台', { type: 'gradient', color: '#FFF4E4', color2: '#FFDFB0', angle: 140 });

  const kick = pageKicker('ext23-kicker', '第 7 章 · 分数大舞台', C.berryDeep);
  const num = pageNum('ext23-num', '23 / 30');
  const title = pageTitle('ext23-title', '第 7 章 · 分数大舞台');
  const lead = pageLead('ext23-lead', '最后一章，我们走出课本：看分数小账本、听节奏里的分数、量一量分数尺，还要闯综合大关、去错题门诊、当一回分数小讲师！');

  const tasks = [
    { id: 'ext23-c1', title: '分数计算小账本', desc: '加法、减法、1 减几分之几和连加的对比表，还附验算小妙招。', icon: 'book', accent: C.orangeDeep, tint: C.orangePale, style: btnPrimary, target: 'frac-ext-table' },
    { id: 'ext23-c2', title: '节奏里的分数', desc: '一小节平均分成 4 拍，点亮 2 拍就能拍出 2/4 小节。', icon: 'music', accent: C.tealDeep, tint: C.tealPale, style: btnTeal, target: 'frac-ext-beat' },
    { id: 'ext23-c3', title: '分数尺', desc: '1 米平均分成 10 份，每格是一分米，也就是十分之一米。', icon: 'edit', accent: C.berryDeep, tint: C.berryPale, style: btnBerry, target: 'frac-ext-ruler' },
    { id: 'ext23-c4', title: '综合大闯关', desc: '两道选择题加一道填空题，60 秒内完成挑战，看看结果。', icon: 'flag', accent: C.orangeDeep, tint: C.orangePale, style: btnPrimary, target: 'frac-ext-boss' },
    { id: 'ext23-c5', title: '错题门诊', desc: '三个常见错误，一个个找病因，再想想该怎么说才正确。', icon: 'search', accent: C.tealDeep, tint: C.tealPale, style: btnTeal, target: 'frac-ext-mistake' },
    { id: 'ext23-c6', title: '我是分数小讲师', desc: '完成三项讲师任务打卡，点亮属于你的讲师徽章。', icon: 'graduationCap', accent: C.berryDeep, tint: C.berryPale, style: btnBerry, target: 'frac-ext-speaker' },
  ];
  const cards: GroupNode[] = tasks.map((task, index) => {
    const x = 120 + (index % 3) * 575;
    const y = 210 + Math.floor(index / 3) * 320;
    const goBtn = btn({
      id: `${task.id}-go`,
      name: `${task.title}进入按钮`,
      x: 372,
      y: 216,
      width: 134,
      height: 48,
      label: '进入',
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'glow',
      style: { ...task.style, fontSize: 20, radius: 24, paddingX: 12 },
    });
    interact(goBtn, 'click', [act.audio('frac-audio-click', false), act.goto(task.target)]);
    animate(goBtn, 'pop', { trigger: 'click', duration: 360 });
    const card = group(
      [
        panelBg(`${task.id}-bg`, `${task.title}卡片底板`, 530, 290, 26),
        icon({ id: `${task.id}-icon`, name: `${task.title}图标`, x: 24, y: 20, width: 54, height: 54, icon: task.icon, color: task.accent, strokeWidth: 2, background: { type: 'solid', color: task.tint }, radius: 16 }),
        t({ id: `${task.id}-title`, name: `${task.title}标题`, x: 92, y: 18, width: 420, height: 56, text: task.title, style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${task.id}-desc`, name: `${task.title}说明`, x: 26, y: 88, width: 478, height: 110, text: task.desc, style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.55, valign: 'middle', wrap: true } }),
        goBtn,
      ],
      { id: task.id, name: `${task.title}节目卡`, x, y, width: 530, height: 290 },
    );
    animate(card, 'hoverLift');
    return card;
  });

  const notice = t({
    id: 'ext23-notice',
    name: '第 7 章通关小提示',
    x: 120,
    y: 856,
    width: 1680,
    height: 64,
    text: '通关小提示：第 7 章共 6 个节目，建议按顺序完成；每一页都有按钮、光点和翻转卡，边玩边说理由，收获会更多。',
    background: { type: 'solid', color: '#FFF6DC' },
    radius: 20,
    padding: 8,
    style: { fontSize: 22, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const sparkles = effect({
    id: 'ext23-sparkles',
    name: '章节入场星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.berry, C.orange, C.yellow, '#FFFFFF'],
    count: 28,
    speed: 0.8,
    size: 0.85,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext23', '分数计算小账本', 'frac-ext-table', '点击任意节目卡上的「进入」按钮直接前往；也可以点右下角「下一站」按顺序完成第 7 章', 760);

  add(p, kick, num, title, lead, ...cards, notice, sparkles, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.wait(380), act.show('ext23-sparkles', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-table')], { key: 'Enter' });
  interact(p, 'keyDown', [act.goto('frac-ext-ch6')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  extHeadIn(kick, title, lead);
  cards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 140 + index * 80, duration: 460 });
  });
  animate(notice, 'fadeIn', { startMode: 'delay', delay: 680, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到最后一章「分数大舞台」！这一章有六个节目：第一个节目「分数计算小账本」，用一张对比表把同分母加减、1 减几分之几和连加整理清楚；第二个节目「节奏里的分数」，一小节平均分成 4 拍，拍响 2 拍就是 2/4 小节；第三个节目「分数尺」，1 米平均分成 10 份，每一格是 1 分米，也就是十分之一米；第四个节目「综合大闯关」，两道选择加一道填空，60 秒挑战；第五个节目「错题门诊」，帮三个常见错误找病因；第六个节目「我是分数小讲师」，完成三项任务就能点亮讲师徽章。请同学们先看看六张节目卡，再挑一张开始。',
    goal: '明确第 7 章六个拓展节目：计算整理、跨学科应用、综合闯关、错题辨析与自我复盘，形成对分数知识的整体认识。',
    points: [
      '第 7 章六个节目：计算小账本、节奏里的分数、分数尺、综合大闯关、错题门诊、我是分数小讲师。',
      '分数可以出现在数学之外：音乐节拍、长度测量里都有分数。',
      '整理知识用对比表，容易看清每种算式的相同点和不同点。',
      '把学到的知识讲给别人听，是检验自己学会的最好办法。',
    ],
    question: '六个节目里，你最想挑战哪一个？它和前面学过的哪部分知识有关？',
    answer: '开放问题。例如我想挑战「分数尺」，它和生活中的分数、平均分有关；或者我想去「错题门诊」，把容易错的题目找出来。',
    operation:
      '点击任意节目卡上的「进入」按钮跳转到对应页面；点击下方「下一站」从分数计算小账本开始；按 Enter 键开始，按 1 键回到第 6 章，按 F 键全屏。',
    transition: '节目开始！先翻开「分数计算小账本」，把三种算式放在一起比一比。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 分数计算小账本（对比表 + 选择题）
function buildExtTablePage(): Page {
  const p = page('frac-ext-table', '分数计算小账本', { type: 'gradient', color: '#FFF9EE', color2: '#FFE9C8', angle: 155 });

  const kick = pageKicker('ext24-kicker', '第 7 章 · 分数计算小账本', C.orangeDeep);
  const num = pageNum('ext24-num', '24 / 30');
  const title = pageTitle('ext24-title', '分数计算小账本：一张表理清算式');
  const lead = pageLead('ext24-lead', '把同分母加法、减法、1 减几分之几和连加放在一张表里，一眼看清它们的相同点：分母不变，分子相加减。');

  const tableNode = table({
    id: 'ext24-table',
    name: '分数计算对比表',
    x: 120,
    y: 210,
    width: 1020,
    height: 420,
    columns: ['类型', '例子', '怎么算', '结果'],
    rows: [
      ['同分母加法', '2/7 + 3/7', '分母不变，分子相加 2 + 3 = 5', '5/7'],
      ['同分母减法', '5/7 - 2/7', '分母不变，分子相减 5 - 2 = 3', '3/7'],
      ['1 减几分之几', '1 - 1/4', '把 1 看成 4/4，4/4 - 1/4', '3/4'],
      ['同分母连加', '2/9 + 1/9 + 4/9', '分母不变，分子连加 2 + 1 + 4 = 7', '7/9'],
    ],
    columnWeights: [1.1, 1.25, 1.85, 0.7],
    style: {
      headerBg: C.orangeDeep,
      headerColor: C.white,
      rowBg: C.card,
      altRowBg: '#FFF6E6',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 20,
      headerFontSize: 21,
      paddingX: 16,
      rowHeight: 66,
      headerHeight: 62,
      radius: 20,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const quizNode = quiz({
    id: 'ext24-quiz',
    name: '计算小账本选择题',
    x: 1180,
    y: 210,
    width: 620,
    height: 420,
    prefix: '随堂检测 · 计算小账本',
    question: '下面哪道算式的结果是 4/5？',
    options: [
      { id: 'ext24-opt-a', text: '2/5 + 1/5', correct: false },
      { id: 'ext24-opt-b', text: '3/5 + 1/5', correct: true },
      { id: 'ext24-opt-c', text: '1 - 2/5', correct: false },
      { id: 'ext24-opt-d', text: '5/5 - 2/5', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_table_quiz',
    explanation: '同分母分数相加，分母不变，分子相加：3/5 + 1/5 = 4/5。其余算式的结果都是 3/5。',
    correctText: '答对啦！3/5 + 1/5 = 4/5。',
    wrongText: '算一算：分母不变，只把分子相加减。',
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
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const verifyBtn = btn({
    id: 'ext24-verify-btn',
    name: '看验算小妙招按钮',
    x: 40,
    y: 190,
    width: 260,
    height: 50,
    label: '看验算小妙招',
    icon: 'search',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 25, paddingX: 14 },
  });
  interact(verifyBtn, 'click', [act.toggle('ext24-verify', 'pop'), act.audio('frac-audio-click', false)]);
  animate(verifyBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(verifyBtn);

  const tipCard = group(
    [
      panelBg('ext24-tip-bg', '记账小窍门底板', 1680, 260, 28, C.paper, '#F2D4A6'),
      ...extCardHead('ext24-tip', '记账小窍门', 'lightbulb', C.tealDeep, C.tealPale, 1680),
      t({ id: 'ext24-tip1', name: '窍门 1', x: 40, y: 74, width: 512, height: 98, text: '① 先看分母：分母相同才能直接算。', background: { type: 'solid', color: C.orangePale }, radius: 16, padding: 12, style: { fontSize: 21, fontWeight: 700, color: '#8A4A0A', valign: 'middle', wrap: true, lineHeight: 1.45 } }),
      t({ id: 'ext24-tip2', name: '窍门 2', x: 584, y: 74, width: 512, height: 98, text: '② 分母照写，只算分子。', background: { type: 'solid', color: C.tealPale }, radius: 16, padding: 12, style: { fontSize: 21, fontWeight: 700, color: C.tealDeep, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
      t({ id: 'ext24-tip3', name: '窍门 3', x: 1128, y: 74, width: 512, height: 98, text: '③ 算完检查：得数的分母和原来一样。', background: { type: 'solid', color: C.berryPale }, radius: 16, padding: 12, style: { fontSize: 21, fontWeight: 700, color: C.berryDeep, valign: 'middle', wrap: true, lineHeight: 1.45 } }),
      verifyBtn,
      t({
        id: 'ext24-verify',
        name: '验算小妙招（初始隐藏）',
        x: 320,
        y: 184,
        width: 1320,
        height: 60,
        text: '验算：用得数减去一个加数，看是否等于另一个加数。例如 5/7 - 3/7 = 2/7，说明 2/7 + 3/7 = 5/7 算对了。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 20, fontWeight: 700, color: '#7A5608', lineHeight: 1.4, valign: 'middle', wrap: false },
      }),
      hotspot({
        id: 'ext24-hs',
        name: '热点 · 同分母计算要点',
        x: 1622,
        y: 12,
        width: 44,
        height: 44,
        label: '要点',
        tip: '同分母分数加减：分母不变，分子相加减。1 减几分之几时，先把 1 看成与分母相同的分数，例如 1 - 1/4 = 4/4 - 1/4 = 3/4。',
        color: C.orange,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 330,
      }),
    ],
    { id: 'ext24-tip', name: '记账小窍门卡片', x: 120, y: 660, width: 1680, height: 260 },
  );

  const foot = extFooter('ext24', '节奏里的分数', 'frac-ext-beat', '读一读左上对比表，完成右上选择题；点「看验算小妙招」学一种检查办法；点「要点」光点回顾同分母计算规则', 700);

  add(p, kick, num, title, lead, tableNode, quizNode, tipCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [act.setVar('frac_ext_table_quiz', '0'), act.hide('ext24-verify', 'none')]);
  interact(p, 'keyDown', [act.goto('frac-ext-ch7')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext24-verify', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(tableNode, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 260, duration: 520 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });
  // 循环小动画（1 个）：小窍门图标呼吸
  animate(tipCard.children[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，学过的分数计算我们来记一记账。请看这张「分数计算小账本」：第一行，同分母加法 2/7 + 3/7，分母不变，分子 2 + 3 = 5，得 5/7。第二行，同分母减法 5/7 - 2/7，分母还是 7，分子 5 - 2 = 3，得 3/7。第三行，1 减 1/4，先把 1 看成 4/4，4/4 - 1/4 = 3/4。第四行，连加 2/9 + 1/9 + 4/9，分母不变，分子连加 2 + 1 + 4 = 7，得 7/9。请同学们找一找：这四种算式的相同点是什么？对，分母都不变，只算分子！最后完成右边的选择题，再点「看验算小妙招」学一学怎么检查。',
    goal: '通过对比表整理同分母分数加减、1 减几分之几和连加的算法，形成「分母不变、分子相加减」的统一认识，并掌握验算方法。',
    points: [
      '同分母分数加减：分母不变，分子相加减。',
      '2/7 + 3/7 = 5/7；5/7 - 2/7 = 3/7。',
      '1 - 1/4：把 1 看成 4/4，4/4 - 1/4 = 3/4。',
      '连加也遵循同样规则：2/9 + 1/9 + 4/9 = 7/9。',
      '验算方法：用得数减去一个加数，看是否等于另一个加数。',
    ],
    question: '这张表里的四种算式，有什么相同的地方？',
    answer: '它们的分母都不变，只把分子相加减；遇到 1 减几分之几，要先把 1 看成与分母相同的分数。',
    operation:
      '读左上对比表，完成右上选择题并查看解析；点「看验算小妙招」显示或隐藏验算方法，点击空白处可收起；点右下「要点」光点回顾规则；按 1 键回到第 7 章章节页，按 F 键全屏。',
    transition: '计算账本记清楚了！下一站去听一听：音乐节的拍子里，也藏着分数呢。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 节奏里的分数（节拍点亮计数 + 选择题）
function buildExtBeatPage(): Page {
  const p = page('frac-ext-beat', '节奏里的分数', { type: 'gradient', color: '#F7FBF4', color2: '#FFEBCF', angle: 150 });

  const kick = pageKicker('ext25-kicker', '第 7 章 · 节奏里的分数', C.tealDeep);
  const num = pageNum('ext25-num', '25 / 30');
  const title = pageTitle('ext25-title', '节奏里的分数：一小节 4 拍，拍拍看');
  const lead = pageLead('ext25-lead', '音乐里也藏着分数：一小节平均分成 4 拍，每一拍就是 1/4 小节。任务：点亮 2 拍，拍出 2/4 小节；再完成右边选择题。');

  // 左侧：节拍盘
  const offButtons: ButtonNode[] = [];
  const onButtons: ButtonNode[] = [];
  const offStyle: ButtonNode['style'] = {
    background: '#EAF7F3',
    hoverBackground: '#D5F0E8',
    textColor: C.tealDeep,
    fontSize: 23,
    fontWeight: 800,
    radius: 24,
    borderColor: '#A9DCD1',
    borderWidth: 2,
    paddingX: 12,
  };
  const onStyle: ButtonNode['style'] = {
    background: '#F28C28',
    hoverBackground: '#F28C28',
    textColor: C.white,
    fontSize: 23,
    fontWeight: 800,
    radius: 24,
    borderColor: '#C9660B',
    borderWidth: 3,
    paddingX: 12,
  };
  const padChildren: SceneNode[] = [
    panelBg('ext25-pad-bg', '节拍盘底板', 900, 440, 30),
    ...extCardHead('ext25-pad', '节拍盘：把一小节平均分成 4 拍', 'music', C.tealDeep, C.tealPale, 900),
  ];
  for (let i = 0; i < 4; i += 1) {
    const offId = `ext25-b${i + 1}-off`;
    const onId = `ext25-b${i + 1}-on`;
    const bx = 40 + i * 210;
    const off = btn({
      id: offId,
      name: `第 ${i + 1} 拍 · 未点亮`,
      x: bx,
      y: 84,
      width: 160,
      height: 120,
      label: `第 ${i + 1} 拍`,
      icon: 'music',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: offStyle,
    });
    interact(off, 'click', [
      act.audio('frac-audio-click', false),
      act.hide(offId, 'fade'),
      act.show(onId, 'zoom'),
      act.addVar('frac_ext_beat_n', '1'),
      act.branch(when('frac_ext_beat_n', 'eq', '2'), [act.setVar('frac_ext_beat_tip', '正好 2 拍！点「检查节奏」确认一下。')]),
      act.branch(when('frac_ext_beat_n', 'gt', '2'), [act.setVar('frac_ext_beat_tip', '点亮多啦：2/4 小节只要 2 拍，点「重新开始」再来。')]),
    ]);
    const on = btn({
      id: onId,
      name: `第 ${i + 1} 拍 · 已点亮`,
      x: bx,
      y: 84,
      width: 160,
      height: 120,
      label: `第 ${i + 1} 拍`,
      icon: 'check',
      iconPosition: 'left',
      hoverEffect: 'none',
      style: onStyle,
      visible: false,
    });
    offButtons.push(off);
    onButtons.push(on);
    padChildren.push(off, on);
  }
  padChildren.push(
    t({ id: 'ext25-count', name: '点亮动态计数', x: 30, y: 228, width: 840, height: 64, text: '已点亮 {{frac_ext_beat_n}} 拍 / 目标 2 拍', background: { type: 'solid', color: C.orangePale }, radius: 18, padding: 8, style: { fontSize: 28, fontWeight: 800, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext25-status', name: '动态节拍状态', x: 30, y: 300, width: 840, height: 44, text: '{{frac_ext_beat_n == 2 ? "正好 2 拍：2/4 小节！" : "再点一点节拍"}}', style: { fontSize: 24, fontWeight: 700, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext25-tip', name: '动态节拍提示', x: 30, y: 352, width: 840, height: 64, text: '{{frac_ext_beat_tip|点亮 2 拍，拍出 2/4 小节。}}', background: { type: 'solid', color: C.yellowPale }, radius: 16, padding: 8, style: { fontSize: 20, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  );
  const padCard = group(padChildren, { id: 'ext25-pad', name: '节拍盘卡片', x: 120, y: 210, width: 900, height: 440 });

  const checkBtn = btn({
    id: 'ext25-check',
    name: '检查节奏按钮',
    x: 120,
    y: 676,
    width: 260,
    height: 60,
    label: '检查节奏',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 23, radius: 30, paddingX: 20 },
  });
  const resetActions: Action[] = [
    act.setVar('frac_ext_beat_n', '0'),
    act.setVar('frac_ext_beat_tip', '点亮 2 拍，拍出 2/4 小节。'),
    ...offButtons.map((off) => act.show(off.id, 'fade')),
    ...onButtons.map((on) => act.hide(on.id, 'fade')),
    act.hide('ext25-win', 'fade'),
    act.hide('ext25-confetti', 'fade'),
    act.audio('frac-audio-click', false),
  ];
  interact(checkBtn, 'click', [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_beat_n', 'eq', '2'),
      [
        act.setVar('frac_ext_beat_tip', '节奏正确！2/4 小节表示把一小节平均分成 4 拍，取其中的 2 拍。'),
        act.show('ext25-win', 'pop'),
        act.show('ext25-confetti', 'none'),
        act.audio('frac-audio-success', false),
      ],
      [
        act.hide('ext25-win', 'fade'),
        act.setVar('frac_ext_beat_tip', '还不对：2/4 小节要点亮 2 拍，点「重新开始」再试一次。'),
        act.audio('frac-audio-chime', false),
      ],
    ),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const resetBtn = btn({
    id: 'ext25-reset',
    name: '重新开始按钮',
    x: 406,
    y: 676,
    width: 200,
    height: 60,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21 },
  });
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  // 右上：选择题
  const quizNode = quiz({
    id: 'ext25-quiz',
    name: '节奏分数选择题',
    x: 1080,
    y: 210,
    width: 720,
    height: 400,
    prefix: '随堂检测 · 节奏里的分数',
    question: '一小节平均分成 4 拍，敲响其中的 3 拍，是这一小节的几分之几？',
    options: [
      { id: 'ext25-opt-a', text: '3/4', correct: true },
      { id: 'ext25-opt-b', text: '4/3', correct: false },
      { id: 'ext25-opt-c', text: '1/4', correct: false },
      { id: 'ext25-opt-d', text: '1/3', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_beat_quiz',
    explanation: '一小节平均分成 4 拍，分母是 4；敲响 3 拍，分子是 3，所以是 3/4 小节。',
    correctText: '答对啦！4 拍里取 3 拍，就是 3/4。',
    wrongText: '再读一读：平均分成几拍？敲响了几拍？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F3FBF8',
      optionHoverBg: '#E1F5EF',
      accent: C.tealDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 21,
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 右下：音乐里的分数
  const infoCard = group(
    [
      panelBg('ext25-info-bg', '音乐里的分数底板', 720, 290, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext25-info', '音乐里的分数', 'music', C.orangeDeep, C.orangePale, 720),
      t({
        id: 'ext25-info-body',
        name: '音乐里的分数要点',
        x: 24,
        y: 68,
        width: 672,
        height: 132,
        text: '· 一小节平均分成 4 拍，每拍是 1/4 小节。\n· 敲响 2 拍就是 2/4 小节，敲响 3 拍就是 3/4 小节。\n· 4 拍全敲响就是 4/4 小节，也就是完整的一小节。',
        style: { fontSize: 21, fontWeight: 600, color: C.body, lineHeight: 1.7, valign: 'middle', wrap: true },
      }),
      t({ id: 'ext25-info-note', name: '音乐里的分数思考', x: 24, y: 212, width: 672, height: 56, text: '想一想：把一小节平均分成 4 拍，敲响 4 拍是几分之几？', background: { type: 'solid', color: C.yellowPale }, radius: 14, padding: 8, style: { fontSize: 20, fontWeight: 700, color: '#7A5608', valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      hotspot({
        id: 'ext25-hs',
        name: '热点 · 节拍里的分数',
        x: 652,
        y: 12,
        width: 44,
        height: 44,
        label: '知识',
        tip: '音乐里的分数：把一小节平均分成 4 拍，每拍是 1/4 小节；敲响几拍，就是几分之四小节。4 拍全敲响就是 4/4，也就是完整的一小节。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext25-info', name: '音乐里的分数卡片', x: 1080, y: 630, width: 720, height: 290 },
  );

  const winCard = extResultCard('ext25-win', {
    x: 500,
    y: 400,
    width: 900,
    height: 226,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: '节奏正确！',
    body: '2/4 小节表示把一小节平均分成 4 拍，取其中的 2 拍。平均分成 4 份，每份就是 1/4 小节。点「下一站」去量一量分数尺。',
  });
  const confetti = effect({
    id: 'ext25-confetti',
    name: '节奏正确彩带',
    x: 380,
    y: 150,
    width: 1160,
    height: 860,
    kind: 'confetti',
    colors: [C.teal, C.orange, C.yellow, C.berry, '#FFFFFF'],
    count: 36,
    speed: 0.9,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext25', '分数尺', 'frac-ext-ruler', '点节拍按钮点亮 2 拍，再点「检查节奏」；点亮错了点「重新开始」；完成右边选择题后按「下一站」', 800);

  add(p, kick, num, title, lead, padCard, checkBtn, resetBtn, quizNode, infoCard, winCard, confetti, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_beat_n', '0'),
    act.setVar('frac_ext_beat_tip', '点亮 2 拍，拍出 2/4 小节。'),
    act.setVar('frac_ext_beat_quiz', '0'),
    ...offButtons.map((off) => act.show(off.id, 'none')),
    ...onButtons.map((on) => act.hide(on.id, 'none')),
    act.hide('ext25-win', 'none'),
    act.hide('ext25-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-table')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext25-win', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(padCard, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 280, duration: 520 });
  animate(infoCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  // 循环小动画（1 个）：节拍盘图标呼吸
  animate(padChildren[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '数学不仅在课本里，音乐里也有它！请看左边的节拍盘：我们把一小节平均分成 4 拍，那么每一拍就是这一小节的 1/4。现在任务来了：请点亮 2 拍，拍出 2/4 小节。请一位同学上来点：第 1 拍、第 2 拍——正好 2 拍，2/4 小节！2/4 表示把一小节平均分成 4 拍，取其中的 2 拍。再想一想：如果点亮 3 拍，是几分之几？对，3/4 小节。4 拍全点亮呢？4/4，也就是完整的一小节。请同学们完成右边的选择题：4 拍里敲响 3 拍，是这一小节的几分之几？',
    goal: '在音乐节拍情境中理解几分之几：把一小节平均分成 4 拍，取几拍就是几分之四小节，体会分数在艺术中的表达。',
    points: [
      '一小节平均分成 4 拍，每拍是 1/4 小节。',
      '点亮 2 拍是 2/4 小节，点亮 3 拍是 3/4 小节，4 拍全点亮是 4/4 小节。',
      '分母 4 表示平均分成的份数（4 拍），分子表示取了几拍。',
      '无论数学还是音乐，分数都表示「平均分后取几份」。',
    ],
    question: '如果把一小节平均分成 4 拍，敲响 4 拍是几分之几？它表示什么？',
    answer: '敲响 4 拍是 4/4 小节，分子和分母相同，表示取了全部 4 拍，也就是完整的一小节，等于 1。',
    operation:
      '点击节拍盘上 4 个「第几拍」按钮点亮节拍（每点一次计数加 1）；点亮 2 拍后点「检查节奏」，正确会弹出成功卡并放彩带；点亮错误可点「重新开始」或按 R 键重来；完成右边选择题；点「知识」光点看节拍里的分数；按 1 键回到分数计算小账本，按 F 键全屏。',
    transition: '节奏敲得真准！下一站我们去量一量：把 1 米平均分成 10 份会怎样？',
  });
  return p;
}

// ---------------------------------------------------------------- 26 分数尺（10 格点选 + 选择题）
function buildExtRulerPage(): Page {
  const p = page('frac-ext-ruler', '分数尺上的分数', { type: 'gradient', color: '#FFF9EE', color2: '#FFE9C9', angle: 150 });

  const kick = pageKicker('ext26-kicker', '第 7 章 · 分数尺', C.orangeDeep);
  const num = pageNum('ext26-num', '26 / 30');
  const title = pageTitle('ext26-title', '分数尺：1 米平均分成 10 份');
  const lead = pageLead('ext26-lead', '1 米 = 10 分米。把 1 米平均分成 10 份，每一份是 1 米的十分之一，也就是 1 分米。点尺子上的格子，标出 7 格，看看它表示多少米。');

  // 左侧：分数尺
  const rulerChildren: SceneNode[] = [
    panelBg('ext26-ruler-bg', '分数尺底板', 1020, 420, 30),
    ...extCardHead('ext26-ruler', '分数尺：点一点，标出 7 格', 'edit', C.orangeDeep, C.orangePale, 1020),
    shape('roundRect', { id: 'ext26-ruler-track', name: '尺子底槽', x: 30, y: 124, width: 960, height: 104, radius: 16, fill: { type: 'solid', color: '#FFF3DC' }, stroke: { color: '#E8C99A', width: 2, opacity: 1 } }),
  ];
  const segStyle: ButtonNode['style'] = {
    background: '#FFF8EA',
    hoverBackground: '#FFE9C9',
    textColor: '#8A4A0A',
    fontSize: 17,
    fontWeight: 800,
    radius: 14,
    borderColor: '#E8C99A',
    borderWidth: 2,
    paddingX: 4,
  };
  const segButtons: ButtonNode[] = [];
  for (let i = 0; i < 10; i += 1) {
    const k = i + 1;
    const seg = btn({
      id: `ext26-seg-${k}`,
      name: `第 ${k} 格 · ${k} 分米`,
      x: 38 + i * 95,
      y: 130,
      width: 88,
      height: 90,
      label: `${k} 分米`,
      icon: '',
      hoverEffect: 'scale',
      style: segStyle,
    });
    interact(seg, 'click', [
      act.audio('frac-audio-click', false),
      act.setVar('frac_ext_ruler_n', String(k)),
      act.setVar('frac_ext_ruler_tip', `标出了 ${k} 格，就是 ${k} 分米，也就是 ${k} 个十分之一米。`),
    ]);
    segButtons.push(seg);
    rulerChildren.push(seg);
  }
  rulerChildren.push(
    t({ id: 'ext26-ruler-mark0', name: '刻度起点', x: 34, y: 228, width: 80, height: 34, text: '0 米', style: { fontSize: 19, fontWeight: 700, color: C.muted, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext26-ruler-mark1', name: '刻度终点', x: 872, y: 228, width: 110, height: 34, text: '1 米 = 10 分米', style: { fontSize: 18, fontWeight: 700, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext26-ruler-note', name: '分数尺说明', x: 30, y: 266, width: 960, height: 40, text: '每格是 1 米的十分之一，也就是 1 分米；7 格就是 7 个十分之一米。', style: { fontSize: 20, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'ext26-readout',
      name: '动态读数',
      x: 30,
      y: 316,
      width: 960,
      height: 66,
      text: '{{frac_ext_ruler_n == 0 ? "点击尺子上的格子开始标" : frac_ext_ruler_n + " 格 = " + frac_ext_ruler_n + " 分米 = " + frac_ext_ruler_n + "/10 米"}}',
      background: { type: 'solid', color: C.tealPale },
      radius: 18,
      padding: 8,
      style: { fontSize: 28, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const rulerCard = group(rulerChildren, { id: 'ext26-ruler', name: '分数尺卡片', x: 120, y: 210, width: 1020, height: 420 });

  // 检查与重置
  const checkBtn = btn({
    id: 'ext26-check',
    name: '检查分数尺按钮',
    x: 120,
    y: 656,
    width: 300,
    height: 60,
    label: '读出它表示多少米',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 22, radius: 30, paddingX: 18 },
  });
  const resetActions: Action[] = [
    act.setVar('frac_ext_ruler_n', '0'),
    act.setVar('frac_ext_ruler_tip', '点击尺子上的格子，标出 7 格。'),
    act.hide('ext26-win', 'fade'),
    act.hide('ext26-confetti', 'fade'),
    act.audio('frac-audio-click', false),
  ];
  interact(checkBtn, 'click', [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_ruler_n', 'eq', '7'),
      [
        act.setVar('frac_ext_ruler_tip', '太棒了！7 格就是 7 个十分之一米，写作十分之七米，也就是 7 分米。'),
        act.show('ext26-win', 'pop'),
        act.show('ext26-confetti', 'none'),
        act.audio('frac-audio-success', false),
      ],
      [
        act.hide('ext26-win', 'fade'),
        act.setVar('frac_ext_ruler_tip', '任务要标出 7 格（7 分米）。再点尺子上的格子，或点「重新开始」清空。'),
        act.audio('frac-audio-chime', false),
      ],
    ),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const resetBtn = btn({
    id: 'ext26-reset',
    name: '重新开始按钮',
    x: 446,
    y: 656,
    width: 200,
    height: 60,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21 },
  });
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  const tipText = t({
    id: 'ext26-tip',
    name: '动态分数尺提示',
    x: 120,
    y: 736,
    width: 1680,
    height: 80,
    text: '{{frac_ext_ruler_tip|点击尺子上的格子，标出 7 格。}}',
    background: { type: 'solid', color: C.yellowPale },
    radius: 18,
    padding: 10,
    style: { fontSize: 24, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右上：选择题
  const quizNode = quiz({
    id: 'ext26-quiz',
    name: '分数尺选择题',
    x: 1180,
    y: 210,
    width: 620,
    height: 400,
    prefix: '随堂检测 · 分数尺',
    question: '把 1 米平均分成 10 份，其中的 3 份是多少？',
    options: [
      { id: 'ext26-opt-a', text: '3 分米（3 个十分之一米）', correct: true },
      { id: 'ext26-opt-b', text: '3 米', correct: false },
      { id: 'ext26-opt-c', text: '3 厘米', correct: false },
      { id: 'ext26-opt-d', text: '3 毫米', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_ruler_quiz',
    explanation: '1 米 = 10 分米。把 1 米平均分成 10 份，每份是 1 分米，也就是十分之一米；3 份就是 3 分米。',
    correctText: '答对啦！3 份就是 3 分米。',
    wrongText: '再想想：1 米等于多少分米？',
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
      fontSize: 19,
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 右下：长度单位小贴士
  const unitsCard = group(
    [
      panelBg('ext26-units-bg', '长度单位小贴士底板', 620, 290, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext26-units', '长度单位小贴士', 'book', C.tealDeep, C.tealPale, 620),
      t({
        id: 'ext26-units-body',
        name: '长度单位换算',
        x: 24,
        y: 70,
        width: 572,
        height: 150,
        text: '1 米 = 10 分米\n1 分米 = 10 厘米\n1 厘米 = 10 毫米\n所以 1 分米是 1 米的十分之一。',
        style: { fontSize: 22, fontWeight: 700, color: C.body, lineHeight: 1.6, valign: 'middle', wrap: true },
      }),
      t({ id: 'ext26-units-note', name: '单位小贴士提示', x: 24, y: 226, width: 572, height: 48, text: '小提示：7 分米 = 7 个十分之一米 = 十分之七米。', background: { type: 'solid', color: C.orangePale }, radius: 14, padding: 8, style: { fontSize: 19, fontWeight: 700, color: '#8A4A0A', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      hotspot({
        id: 'ext26-hs',
        name: '热点 · 米与分米',
        x: 552,
        y: 12,
        width: 44,
        height: 44,
        label: '单位',
        tip: '1 米 = 10 分米 = 100 厘米。把 1 米平均分成 10 份，每份是 1 分米，也是 1 米的十分之一；取 7 份就是 7 分米，也就是十分之七米。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 320,
      }),
    ],
    { id: 'ext26-units', name: '长度单位小贴士卡片', x: 1180, y: 630, width: 620, height: 290 },
  );

  const winCard = extResultCard('ext26-win', {
    x: 480,
    y: 390,
    width: 940,
    height: 226,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: '标对啦！7 分米 = 十分之七米',
    body: '把 1 米平均分成 10 份，每份是 1 分米，也就是十分之一米；标出 7 格就是 7 分米，也就是十分之七米。',
  });
  const confetti = effect({
    id: 'ext26-confetti',
    name: '标注正确彩带',
    x: 380,
    y: 150,
    width: 1160,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 36,
    speed: 0.9,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext26', '综合大闯关', 'frac-ext-boss', '点尺子上的 10 个格子标出 7 格，再点「读出它表示多少米」；标错了点「重新开始」；完成右边选择题后按「下一站」', 760);

  add(p, kick, num, title, lead, rulerCard, checkBtn, resetBtn, tipText, quizNode, unitsCard, winCard, confetti, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_ruler_n', '0'),
    act.setVar('frac_ext_ruler_tip', '点击尺子上的格子，标出 7 格。'),
    act.setVar('frac_ext_ruler_quiz', '0'),
    act.hide('ext26-win', 'none'),
    act.hide('ext26-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-beat')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext26-win', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(rulerCard, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 280, duration: 520 });
  animate(unitsCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 460 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(tipText, 'fadeIn', { startMode: 'delay', delay: 640, duration: 360 });
  // 循环小动画（1 个）：尺子图标呼吸
  animate(rulerChildren[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，1 米有多长？我们把它平均分成 10 份，每一份就是 1 分米。因为平均分成了 10 份，所以每一份是 1 米的十分之一，也就是 1 分米。请看这把「分数尺」：点一点格子，它就会告诉你标出了几格。现在任务来了：请标出 7 格。7 格就是 7 个十分之一米，也就是 7 分米，写作十分之七米。请同学们想一想：3 格是多少？对，3 分米，也就是十分之三米。完成右边的选择题：把 1 米平均分成 10 份，其中的 3 份是多少？',
    goal: '在长度测量情境中理解十分之几与单位换算的关系：把 1 米平均分成 10 份，每份是 1 分米，也是十分之一米；取几份就是十分之几米。',
    points: [
      '1 米 = 10 分米；把 1 米平均分成 10 份，每份是 1 分米。',
      '每份是 1 米的十分之一，也就是十分之一米。',
      '标出 7 格就是 7 分米，也就是十分之七米。',
      '3 格是 3 分米，也就是十分之三米。',
    ],
    question: '把 1 米平均分成 10 份，取其中的 7 份，是多少分米？写成米作单位是多少米？',
    answer: '7 分米，也就是十分之七米。因为 1 米 = 10 分米，每份是 1 分米，也是十分之一米，7 份就是 7 分米、十分之七米。',
    operation:
      '点击尺子上的 10 个格子选择格数（每点一格更新动态读数与提示）；标出 7 格后点「读出它表示多少米」，正确会弹出成功卡并放彩带；点「重新开始」或按 R 键清空；完成右边选择题；点「单位」光点看米与分米的换算；按 1 键回到节奏里的分数，按 F 键全屏。',
    transition: '分数尺量得真准！下面进入综合大闯关，用 60 秒检验这一课的全部本领。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 综合大闯关（两选择 + 填空 + 计时 + 分支结果）
function buildExtBossPage(): Page {
  const p = page('frac-ext-boss', '综合大闯关', { type: 'gradient', color: '#FFF8EC', color2: '#FFE5BE', angle: 150 });

  const kick = pageKicker('ext27-kicker', '第 7 章 · 综合大闯关', C.tealDeep);
  const num = pageNum('ext27-num', '27 / 30');
  const title = pageTitle('ext27-title', '综合大闯关：60 秒，三道题全拿下');
  const lead = pageLead('ext27-lead', '先完成两道选择题，再填空，然后点「查看闯关结果」看反馈。限时 60 秒，读清题目再作答，你一定能顺利过关！');

  const quiz1 = quiz({
    id: 'ext27-q1',
    name: '第 1 关 · 蛋糕剩下几分之几',
    x: 120,
    y: 210,
    width: 800,
    height: 350,
    prefix: '第 1 关 · 选择题',
    question: '把一块蛋糕平均分成 8 份，吃了 3 份，还剩下这块蛋糕的几分之几？',
    options: [
      { id: 'ext27-q1-a', text: '5/8', correct: true },
      { id: 'ext27-q1-b', text: '3/8', correct: false },
      { id: 'ext27-q1-c', text: '8/5', correct: false },
      { id: 'ext27-q1-d', text: '1/8', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_boss_q1',
    explanation: '平均分成 8 份，分母是 8；吃了 3 份，还剩 8 - 3 = 5 份，所以还剩下这块蛋糕的 5/8。',
    correctText: '答对啦！剩下 5 份就是 5/8。',
    wrongText: '再想想：平均分成几份？还剩几份？',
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
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const quiz2 = quiz({
    id: 'ext27-q2',
    name: '第 2 关 · 结果最大的算式',
    x: 960,
    y: 210,
    width: 840,
    height: 350,
    prefix: '第 2 关 · 选择题',
    question: '下面哪道算式的结果最大？',
    options: [
      { id: 'ext27-q2-a', text: '1/6 + 2/6', correct: false },
      { id: 'ext27-q2-b', text: '5/6 - 3/6', correct: false },
      { id: 'ext27-q2-c', text: '1 - 1/6', correct: true },
      { id: 'ext27-q2-d', text: '2/6 + 1/6', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_boss_q2',
    explanation: '分别算一算：1/6 + 2/6 = 3/6，5/6 - 3/6 = 2/6，2/6 + 1/6 = 3/6；1 - 1/6 把 1 看成 6/6，6/6 - 1/6 = 5/6，结果最大。',
    correctText: '答对啦！1 - 1/6 = 5/6，结果最大。',
    wrongText: '把每道算式都算一算，再比一比分子。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F3FBF8',
      optionHoverBg: '#E1F5EF',
      accent: C.tealDeep,
      correctColor: C.green,
      wrongColor: C.berry,
      fontSize: 20,
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const fillNode = fillBlank({
    id: 'ext27-fill',
    name: '第 3 关 · 综合填空',
    x: 120,
    y: 590,
    width: 860,
    height: 350,
    prefix: '第 3 关 · 填空题',
    question: '算一算：1 - 2/7 = ____；4/9 + 1/9 = ____；把一个整体平均分成 6 份，取 5 份是 ____。',
    blanks: [
      { id: 'ext27-blank1', label: '第 1 空 · 1 - 2/7', placeholder: '如：5/7', answers: ['5/7'], width: 130 },
      { id: 'ext27-blank2', label: '第 2 空 · 4/9 + 1/9', placeholder: '如：5/9', answers: ['5/9'], width: 130 },
      { id: 'ext27-blank3', label: '第 3 空 · 6 份取 5 份', placeholder: '如：5/6', answers: ['5/6'], width: 130 },
    ],
    explanation: '1 - 2/7：把 1 看成 7/7，7/7 - 2/7 = 5/7；4/9 + 1/9 = 5/9；平均分成 6 份取 5 份是 5/6。',
    correctText: '第 3 关通过！',
    wrongText: '再检查一下：分母变了吗？1 要先看成几分之几？',
    variableName: 'frac_ext_boss_fill',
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
      questionSize: 22,
      radius: 24,
    },
    shadow: cardShadow,
  });

  // 计时器卡片
  const timerNode = timer({
    id: 'ext27-timer-node',
    name: '60 秒综合挑战倒计时',
    x: 16,
    y: 64,
    width: 298,
    height: 120,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！停笔检查',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.berry, fontSize: 40, radius: 20 },
    shadow: softShadow,
  });
  const timerCard = group(
    [
      panelBg('ext27-timer-bg', '倒计时卡片底板', 330, 220, 26),
      ...extCardHead('ext27-timer', '60 秒倒计时', 'clock', C.berryDeep, C.berryPale, 330),
      timerNode,
    ],
    { id: 'ext27-timer-card', name: '60 秒倒计时卡片', x: 1010, y: 590, width: 330, height: 220 },
  );

  // 闯关结果操作卡
  const checkBtn = btn({
    id: 'ext27-check',
    name: '查看闯关结果按钮',
    x: 20,
    y: 66,
    width: 360,
    height: 54,
    label: '查看闯关结果',
    icon: 'flag',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 22, radius: 27, paddingX: 20 },
  });
  const resetBtn = btn({
    id: 'ext27-reset',
    name: '重来一次按钮',
    x: 20,
    y: 130,
    width: 170,
    height: 46,
    label: '重来一次',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 19, radius: 23, paddingX: 12 },
  });
  const resultCard = group(
    [
      panelBg('ext27-result-bg', '闯关结果卡片底板', 400, 220, 26),
      ...extCardHead('ext27-result', '闯关结果', 'flag', C.orangeDeep, C.orangePale, 400),
      checkBtn,
      resetBtn,
      t({ id: 'ext27-reset-note', name: '重置说明', x: 200, y: 132, width: 180, height: 60, text: '清空作答并重置本页', style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.35, valign: 'middle', wrap: true } }),
    ],
    { id: 'ext27-result', name: '闯关结果操作卡片', x: 1360, y: 590, width: 400, height: 220 },
  );

  // 三种结果弹窗
  const resWin = extResultCard('ext27-res-win', {
    x: 460,
    y: 380,
    width: 1000,
    height: 230,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: '太棒了！三关全部通过',
    body: '你已经是分数计算小能手：同分母分数相加减，分母不变，分子相加减；1 减几分之几先把 1 看成与分母相同的分数。点击「重来一次」可以再挑战一遍！',
  });
  const resGood = extResultCard('ext27-res-good', {
    x: 460,
    y: 380,
    width: 1000,
    height: 230,
    accent: C.orangeDeep,
    tint: C.orangePale,
    icon: 'lightbulb',
    title: '闯关结束：还有小关卡要再想想',
    body: '回看第 18 页的同分母加减和第 20 页的滑块探究，把没答对的那一关重新做一遍，再回来挑战吧！认真读题，你一定能找到答案。',
  });
  const resRetry = extResultCard('ext27-res-retry', {
    x: 460,
    y: 380,
    width: 1000,
    height: 230,
    accent: C.berryDeep,
    tint: C.berryPale,
    icon: 'refresh',
    title: '别灰心，再来一次！',
    body: '先读题再动笔：平均分成几份？取了几份？同分母相加减，分母不变，分子相加减。可以先画个图帮自己想一想，多练几次就熟练啦！',
  });
  const confetti = effect({
    id: 'ext27-confetti',
    name: '闯关全对彩带',
    x: 380,
    y: 150,
    width: 1160,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 40,
    speed: 0.95,
    size: 0.95,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const checkActions: Action[] = [
    act.hide('ext27-res-win', 'fade'),
    act.hide('ext27-res-good', 'fade'),
    act.hide('ext27-res-retry', 'fade'),
    act.hide('ext27-confetti', 'fade'),
    act.wait(200),
    act.branch(
      when('frac_ext_boss_q1', 'eq', 'correct'),
      [
        act.branch(
          when('frac_ext_boss_q2', 'eq', 'correct'),
          [
            act.branch(
              when('frac_ext_boss_fill', 'eq', '1'),
              [act.show('ext27-res-win', 'pop'), act.show('ext27-confetti', 'none'), act.audio('frac-audio-success', false)],
              [act.show('ext27-res-good', 'rise'), act.audio('frac-audio-chime', false)],
            ),
          ],
          [act.show('ext27-res-good', 'rise'), act.audio('frac-audio-chime', false)],
        ),
      ],
      [
        act.branch(
          when('frac_ext_boss_q2', 'eq', 'correct'),
          [act.show('ext27-res-good', 'rise'), act.audio('frac-audio-chime', false)],
          [act.show('ext27-res-retry', 'rise'), act.audio('frac-audio-chime', false)],
        ),
      ],
    ),
  ];
  interact(checkBtn, 'click', checkActions);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(checkBtn);

  const resetActions: Action[] = [
    act.setVar('frac_ext_boss_q1', '0'),
    act.setVar('frac_ext_boss_q2', '0'),
    act.setVar('frac_ext_boss_fill', '0'),
    act.hide('ext27-res-win', 'fade'),
    act.hide('ext27-res-good', 'fade'),
    act.hide('ext27-res-retry', 'fade'),
    act.hide('ext27-confetti', 'fade'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  const foot = extFooter('ext27', '错题门诊', 'frac-ext-mistake', '完成两选择、一填空后点「查看闯关结果」，按答题情况显示不同结果卡；点「重来一次」清空作答；点「查看闯关结果」可重新判断', 760);

  add(p, kick, num, title, lead, quiz1, quiz2, fillNode, timerCard, resultCard, resWin, resGood, resRetry, confetti, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_boss_q1', '0'),
    act.setVar('frac_ext_boss_q2', '0'),
    act.setVar('frac_ext_boss_fill', '0'),
    act.hide('ext27-res-win', 'none'),
    act.hide('ext27-res-good', 'none'),
    act.hide('ext27-res-retry', 'none'),
    act.hide('ext27-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-ruler')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext27-res-win', 'fade'), act.hide('ext27-res-good', 'fade'), act.hide('ext27-res-retry', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(quiz1, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quiz2, 'slideInRight', { startMode: 'delay', delay: 240, duration: 520 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 360, duration: 480 });
  animate(timerCard, 'zoomIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(resultCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 460 });

  richNotes(p, {
    minutes: 2,
    script:
      '综合大闯关开始！第一关：一块蛋糕平均分成 8 份，吃了 3 份，还剩几份？8 - 3 = 5 份，所以剩下这块蛋糕的 5/8。第二关：哪道算式的结果最大？我们一道一道算：1/6 + 2/6 = 3/6，5/6 - 3/6 = 2/6，2/6 + 1/6 = 3/6，1 - 1/6 把 1 看成 6/6，6/6 - 1/6 = 5/6，最大！第三关填空：1 - 2/7 = 5/7；4/9 + 1/9 = 5/9；平均分成 6 份取 5 份是 5/6。三道题都做完，点「查看闯关结果」，课件会根据答题情况给你反馈。没过关也没关系，点「重来一次」再挑战。',
    goal: '综合运用分数的意义、同分母分数加减和 1 减几分之几解决简单问题，学会在限时挑战中认真读题、检查与订正。',
    points: [
      '求剩下几分之几：用总份数减去吃掉的份数，分母不变。5/8。',
      '比较算式结果大小，先把每道算式算出来再比较。',
      '1 减 2/7：把 1 看成 7/7，7/7 - 2/7 = 5/7。',
      '同分母分数相加：分母不变，分子相加，4/9 + 1/9 = 5/9。',
      '平均分成 6 份取 5 份就是 5/6。',
    ],
    question: '第二关里，1 - 1/6 为什么等于 5/6？',
    answer: '把 1 看成 6/6，6/6 - 1/6 = 5/6：分母不变，分子相减 6 - 1 = 5。',
    operation:
      '依次完成两道选择题与填空题；点计时器上的「开始」可开启 60 秒倒计时；点「查看闯关结果」按答题情况弹出不同结果卡，点击空白处可收起；点「重来一次」或按 R 键重置本页；按 1 键回到分数尺，按 F 键全屏。',
    transition: '三关闯完，一定有几道题容易出错。我们去「错题门诊」看看，这几个小毛病你有没有犯过？',
  });
  return p;
}

// ---------------------------------------------------------------- 28 错题门诊（病例卡翻开 + 选择题）
function buildExtMistakePage(): Page {
  const p = page('frac-ext-mistake', '错题门诊', { type: 'gradient', color: '#FEF8F2', color2: '#FFE9DE', angle: 160 });

  const kick = pageKicker('ext28-kicker', '第 7 章 · 错题门诊', C.berryDeep);
  const num = pageNum('ext28-num', '28 / 30');
  const title = pageTitle('ext28-title', '错题门诊：帮三个错误找病因');
  const lead = pageLead('ext28-lead', '门诊来了三位「小病人」：它们的说法有点小毛病。先读一读，猜猜错在哪里，再点「看诊断」听听医生的意见，最后完成选择题。');

  const cases = [
    {
      k: 'ext28-c1',
      no: 1,
      tag: '平均分',
      accent: C.orangeDeep,
      tint: C.orangePale,
      statement: '把一张饼分成 3 块，每块就是它的 1/3。',
      diagnose: '诊断：错在没有说「平均分」。只有把饼平均分成 3 份，每份才是它的 1/3；分成 3 块但大小不一，就不能用 1/3 表示。',
      btnStyle: btnPrimary,
    },
    {
      k: 'ext28-c2',
      no: 2,
      tag: '分数加法',
      accent: C.tealDeep,
      tint: C.tealPale,
      statement: '5/8 + 2/8 = 7/16，分母也要相加。',
      diagnose: '诊断：错把分母也相加了。同分母分数相加，分母不变，只把分子相加：5/8 + 2/8 = 7/8。',
      btnStyle: btnTeal,
    },
    {
      k: 'ext28-c3',
      no: 3,
      tag: '比大小',
      accent: C.berryDeep,
      tint: C.berryPale,
      statement: '1/5 > 1/3，因为分母 5 比 3 大。',
      diagnose: '诊断：分子都是 1 时，分母越大，每份越小，分数反而越小。分成 5 份的每份比分成 3 份的小，所以 1/5 < 1/3。',
      btnStyle: btnBerry,
    },
  ];
  const caseCards: GroupNode[] = cases.map((item, index) => {
    const diagBtn = btn({
      id: `${item.k}-btn`,
      name: `病历 ${item.no} 看诊断按钮`,
      x: 24,
      y: 188,
      width: 180,
      height: 50,
      label: '看诊断',
      icon: 'search',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: { ...item.btnStyle, fontSize: 20, radius: 25, paddingX: 14 },
    });
    interact(diagBtn, 'click', [act.toggle(`${item.k}-diag`, 'pop'), act.audio('frac-audio-click', false)]);
    animate(diagBtn, 'pop', { trigger: 'click', duration: 360 });
    wirePress(diagBtn);
    return group(
      [
        panelBg(`${item.k}-bg`, `病历 ${item.no} 底板`, 520, 380, 28),
        icon({ id: `${item.k}-icon`, name: `病历 ${item.no} 图标`, x: 24, y: 16, width: 46, height: 46, icon: 'warning', color: item.accent, strokeWidth: 2, background: { type: 'solid', color: item.tint }, radius: 12 }),
        t({ id: `${item.k}-title`, name: `病历 ${item.no} 标题`, x: 80, y: 14, width: 400, height: 48, text: `病历 ${item.no} · ${item.tag}`, style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${item.k}-q`, name: `病历 ${item.no} 错误说法`, x: 24, y: 78, width: 472, height: 96, text: item.statement, style: { fontSize: 23, fontWeight: 700, color: C.ink, lineHeight: 1.5, valign: 'middle', wrap: true } }),
        diagBtn,
        t({
          id: `${item.k}-diag`,
          name: `病历 ${item.no} 诊断（初始隐藏）`,
          x: 24,
          y: 250,
          width: 472,
          height: 116,
          text: item.diagnose,
          background: { type: 'solid', color: item.tint },
          radius: 16,
          padding: 10,
          visible: false,
          style: { fontSize: 19, fontWeight: 600, color: item.accent, lineHeight: 1.45, valign: 'middle', wrap: true },
        }),
      ],
      { id: `${item.k}-card`, name: `病历 ${item.no} 卡片`, x: 120 + index * 570, y: 210, width: 520, height: 380 },
    );
  });

  const quizNode = quiz({
    id: 'ext28-quiz',
    name: '错题辨析选择题',
    x: 120,
    y: 620,
    width: 940,
    height: 330,
    prefix: '随堂检测 · 错题辨析',
    question: '下面哪一种说法是正确的？',
    options: [
      { id: 'ext28-opt-a', text: '把一根绳子平均分成 4 份，每份是它的 1/4', correct: true },
      { id: 'ext28-opt-b', text: '把一块饼分成 3 块，每块是它的 1/3', correct: false },
      { id: 'ext28-opt-c', text: '5/8 + 2/8 = 7/16', correct: false },
      { id: 'ext28-opt-d', text: '1/5 > 1/3', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'frac_ext_mistake_quiz',
    explanation: '只有「平均分」才能写成对应的分数：把一根绳子平均分成 4 份，每份才是它的 1/4。同分母相加分母不变：5/8 + 2/8 = 7/8；分子都是 1 时，1/5 < 1/3。',
    correctText: '答对啦！分数一定要建立在平均分的基础上。',
    wrongText: '再读一读三个病历的诊断吧。',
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
      questionSize: 23,
      radius: 24,
    },
    shadow: cardShadow,
  });

  const guardBtn = btn({
    id: 'ext28-guard-btn',
    name: '收下防错口诀按钮',
    x: 24,
    y: 200,
    width: 240,
    height: 50,
    label: '收下防错口诀',
    icon: 'book',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnBerry, fontSize: 20, radius: 25, paddingX: 14 },
  });
  interact(guardBtn, 'click', [act.toggle('ext28-guard-extra', 'pop'), act.audio('frac-audio-click', false)]);
  animate(guardBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(guardBtn);
  const guardCard = group(
    [
      panelBg('ext28-guard-bg', '防错三句话底板', 660, 330, 28, C.paper, '#BFE7DA'),
      ...extCardHead('ext28-guard', '门诊小结：防错三句话', 'lightbulb', C.tealDeep, C.tealPale, 660),
      t({
        id: 'ext28-guard-list',
        name: '防错三句话',
        x: 24,
        y: 68,
        width: 612,
        height: 118,
        text: '① 先问：是不是平均分？\n② 再算：分母不变，分子相加减。\n③ 比比：分子相同看分母，分母相同看分子。',
        style: { fontSize: 21, fontWeight: 700, color: C.body, lineHeight: 1.65, valign: 'middle', wrap: true },
      }),
      guardBtn,
      t({
        id: 'ext28-guard-extra',
        name: '防错口诀（初始隐藏）',
        x: 24,
        y: 262,
        width: 612,
        height: 56,
        text: '口诀：平均分不可忘，分母稳重分子忙；同分子比母小，同分母比子大。',
        background: { type: 'solid', color: C.yellowPale },
        radius: 14,
        padding: 8,
        visible: false,
        style: { fontSize: 19, fontWeight: 700, color: '#7A5608', lineHeight: 1.4, valign: 'middle', wrap: false },
      }),
      hotspot({
        id: 'ext28-hs',
        name: '热点 · 三个高发错误',
        x: 592,
        y: 12,
        width: 44,
        height: 44,
        label: '防错',
        tip: '三个最容易犯的错误：1 忘记说「平均分」；2 同分母加减把分母也算进去；3 分子相同时以为分母越大分数越大。记住：平均分是前提，分母不变只算分子，同分子比母小。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 330,
      }),
    ],
    { id: 'ext28-guard', name: '防错三句话卡片', x: 1100, y: 620, width: 660, height: 330 },
  );

  const foot = extFooter('ext28', '我是分数小讲师', 'frac-ext-speaker', '每张病历点「看诊断」显示或隐藏医生诊断；完成下方选择题；点「收下防错口诀」看四句口诀，点击空白处可收起', 700);

  add(p, kick, num, title, lead, ...caseCards, quizNode, guardCard, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_mistake_quiz', '0'),
    ...cases.flatMap((item) => [act.hide(`${item.k}-diag`, 'none')]),
    act.hide('ext28-guard-extra', 'none'),
  ]);
  interact(p, 'keyDown', [act.goto('frac-ext-boss')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    ...cases.map((item) => act.hide(`${item.k}-diag`, 'fade')),
    act.hide('ext28-guard-extra', 'fade'),
  ]);

  extHeadIn(kick, title, lead);
  caseCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 140 + index * 90, duration: 460 });
  });
  animate(quizNode, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 520 });
  animate(guardCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 520 });
  // 循环小动画（1 个）：小结图标呼吸
  animate(guardCard.children[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '下面我们开一间「错题门诊」，帮三位小病人找病因。病历 1：「把一张饼分成 3 块，每块就是它的 1/3。」错在哪里？没有说「平均分」！只有平均分成 3 份，每份才是 1/3。病历 2：「5/8 + 2/8 = 7/16，分母也要相加。」错在哪里？同分母分数相加，分母不变，只把分子相加，5/8 + 2/8 = 7/8。病历 3：「1/5 > 1/3，因为分母 5 比 3 大。」错在哪里？分子都是 1 时，分母越大每份越小，所以 1/5 小于 1/3。请同学们点「看诊断」核对一下，再完成下面的选择题，最后把防错三句话记在心里。',
    goal: '辨析分数学习中的三个常见错误：忽略平均分、同分母加减错算分母、同分子比大小错误；学会用「先诊断、说理由」的方法订正。',
    points: [
      '错误一：不是平均分，就不能用分数表示每份是多少。',
      '错误二：同分母分数相加减，分母不变，分子相加减，5/8 + 2/8 = 7/8。',
      '错误三：分子相同，分母越大每份越小，分数越小，1/5 < 1/3。',
      '订正的方法：先说出错在哪里，再说出正确的做法和理由。',
    ],
    question: '病历 2 里，5/8 + 2/8 为什么等于 7/8 而不是 7/16？',
    answer: '因为分母表示平均分成的份数，8 份没有变，所以分母不变；只把取的份数相加：5 + 2 = 7，得 7/8。',
    operation:
      '点击三张病历卡上的「看诊断」显示或隐藏医生诊断；完成下方选择题查看解析；点「收下防错口诀」显示或隐藏四句口诀，点击空白处可收起；点「防错」光点看三个高发错误；按 1 键回到综合大闯关，按 F 键全屏。',
    transition: '错题治好了，你就是最懂分数的小医生！最后一项任务：当一回「分数小讲师」。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 我是分数小讲师（任务打卡 + 徽章）
function buildExtSpeakerPage(): Page {
  const p = page('frac-ext-speaker', '我是分数小讲师', { type: 'gradient', color: '#FFF7EA', color2: '#FFE7C5', angle: 140 });

  const kick = pageKicker('ext29-kicker', '第 7 章 · 我是分数小讲师', C.orangeDeep);
  const num = pageNum('ext29-num', '29 / 30');
  const title = pageTitle('ext29-title', '我是分数小讲师：三项任务打卡');
  const lead = pageLead('ext29-lead', '学得好不好，讲出来就知道。完成下面三项讲师任务，每完成一项就点「打卡」；三项都打卡后，点「点亮讲师徽章」。');

  const taskSpecs = [
    { k: 'ext29-t1', no: 1, text: '用一句话说一说：什么是分数？', accent: C.orangeDeep, tint: C.orangePale },
    { k: 'ext29-t2', no: 2, text: '在教室里找出 3 个能用分数表示的例子。', accent: C.tealDeep, tint: C.tealPale },
    { k: 'ext29-t3', no: 3, text: '给同桌讲一道「1 减几分之几」的题，并说出道理。', accent: C.berryDeep, tint: C.berryPale },
  ];
  const taskChildren: SceneNode[] = [
    panelBg('ext29-tasks-bg', '讲师任务卡底板', 1000, 560, 30),
    ...extCardHead('ext29-tasks', '小讲师任务卡', 'graduationCap', C.orangeDeep, C.orangePale, 1000),
  ];
  const doneButtons: ButtonNode[] = [];
  taskSpecs.forEach((task, index) => {
    const rowY = 76 + index * 120;
    const doneBtn = btn({
      id: `${task.k}-btn`,
      name: `任务 ${task.no} 打卡按钮`,
      x: 704,
      y: rowY + 26,
      width: 132,
      height: 52,
      label: '打卡',
      icon: 'check',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: { ...btnTeal, fontSize: 21, radius: 26, paddingX: 14 },
    });
    interact(doneBtn, 'click', [
      act.audio('frac-audio-click', false),
      act.hide(`${task.k}-btn`, 'fade'),
      act.show(`${task.k}-done`, 'pop'),
      act.addVar('frac_ext_speaker_done', '1'),
      act.show('ext29-sparkles', 'none'),
      act.branch(when('frac_ext_speaker_done', 'eq', '3'), [act.setVar('frac_ext_speaker_tip', '三项任务全部打卡完成！点「点亮讲师徽章」吧。')]),
    ]);
    animate(doneBtn, 'pop', { trigger: 'click', duration: 360 });
    wirePress(doneBtn);
    doneButtons.push(doneBtn);
    taskChildren.push(
      shape('roundRect', { id: `${task.k}-row`, name: `任务 ${task.no} 底板`, x: 24, y: rowY, width: 952, height: 104, radius: 20, fill: { type: 'solid', color: '#FFF9EE' }, stroke: { color: '#F0D9B5', width: 2, opacity: 1 } }),
      t({ id: `${task.k}-no`, name: `任务 ${task.no} 序号`, x: 40, y: rowY + 26, width: 112, height: 46, text: `任务 ${task.no}`, background: { type: 'solid', color: task.accent }, radius: 23, padding: 4, style: { fontSize: 20, fontWeight: 800, color: C.white, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: `${task.k}-text`, name: `任务 ${task.no} 内容`, x: 168, y: rowY + 10, width: 520, height: 84, text: task.text, style: { fontSize: 21, fontWeight: 700, color: C.ink, lineHeight: 1.5, valign: 'middle', wrap: true } }),
      doneBtn,
      t({
        id: `${task.k}-done`,
        name: `任务 ${task.no} 已完成标签（初始隐藏）`,
        x: 704,
        y: rowY + 26,
        width: 240,
        height: 52,
        text: '✓ 已完成打卡',
        background: { type: 'solid', color: '#DDF3E6' },
        radius: 26,
        padding: 8,
        visible: false,
        style: { fontSize: 21, fontWeight: 800, color: C.green, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    );
  });
  taskChildren.push(
    t({
      id: 'ext29-progress',
      name: '打卡动态进度',
      x: 24,
      y: 436,
      width: 952,
      height: 60,
      text: '已完成 {{frac_ext_speaker_done}} / 3 项任务 · {{frac_ext_speaker_done == 3 ? "全部打卡完成！" : "继续加油"}}',
      background: { type: 'solid', color: C.tealPale },
      radius: 18,
      padding: 8,
      style: { fontSize: 26, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'ext29-tasks-note',
      name: '讲师任务说明',
      x: 24,
      y: 504,
      width: 952,
      height: 40,
      text: '小提示：讲给别人听的时候，先说「把什么平均分成几份」，再说「取了几份」。',
      style: { fontSize: 19, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const tasksCard = group(taskChildren, { id: 'ext29-tasks', name: '小讲师任务卡片', x: 120, y: 210, width: 1000, height: 560 });

  // 徽章按钮 + 重置 + 动态提示
  const badgeBtn = btn({
    id: 'ext29-badge',
    name: '点亮讲师徽章按钮',
    x: 120,
    y: 792,
    width: 340,
    height: 60,
    label: '点亮讲师徽章',
    icon: 'star',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnBerry, fontSize: 23, radius: 30, paddingX: 20 },
  });
  const resetActions: Action[] = [
    act.setVar('frac_ext_speaker_done', '0'),
    act.setVar('frac_ext_speaker_tip', '完成三项任务后点亮讲师徽章。'),
    ...taskSpecs.flatMap((task) => [act.show(`${task.k}-btn`, 'fade'), act.hide(`${task.k}-done`, 'fade')]),
    act.hide('ext29-win', 'fade'),
    act.hide('ext29-confetti', 'fade'),
    act.hide('ext29-sparkles', 'fade'),
    act.audio('frac-audio-click', false),
  ];
  interact(badgeBtn, 'click', [
    act.audio('frac-audio-click', false),
    act.branch(
      when('frac_ext_speaker_done', 'eq', '3'),
      [
        act.setVar('frac_ext_speaker_tip', '太棒了！三项任务全部完成，你就是这一课的分数小讲师！'),
        act.show('ext29-win', 'pop'),
        act.show('ext29-confetti', 'none'),
        act.audio('frac-audio-success', false),
      ],
      [
        act.hide('ext29-win', 'fade'),
        act.setVar('frac_ext_speaker_tip', '还有任务没有打卡，完成全部三项任务再来点亮徽章吧。'),
        act.audio('frac-audio-chime', false),
      ],
    ),
  ]);
  animate(badgeBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(badgeBtn);

  const resetBtn = btn({
    id: 'ext29-reset',
    name: '重新打卡按钮',
    x: 486,
    y: 792,
    width: 220,
    height: 60,
    label: '重新打卡',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 21, radius: 30 },
  });
  interact(resetBtn, 'click', resetActions);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(resetBtn);

  const tipText = t({
    id: 'ext29-tip',
    name: '讲师动态提示',
    x: 730,
    y: 786,
    width: 1070,
    height: 72,
    text: '{{frac_ext_speaker_tip|完成三项任务后点亮讲师徽章。}}',
    background: { type: 'solid', color: C.yellowPale },
    radius: 16,
    padding: 8,
    style: { fontSize: 22, fontWeight: 700, color: '#7A5608', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧：成长足迹
  const replayBtn = btn({
    id: 'ext29-replay',
    name: '再玩一次打地鼠按钮',
    x: 24,
    y: 470,
    width: 240,
    height: 52,
    label: '再玩打地鼠',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...btnTeal, fontSize: 20, radius: 26, paddingX: 14 },
  });
  interact(replayBtn, 'click', [act.audio('frac-audio-click', false), act.goto('frac-ext-whack1')]);
  animate(replayBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(replayBtn);
  const homeBtn = btn({
    id: 'ext29-home',
    name: '回到封面按钮',
    x: 282,
    y: 470,
    width: 200,
    height: 52,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...btnGhost, fontSize: 20, radius: 26, paddingX: 14 },
  });
  interact(homeBtn, 'click', [act.audio('frac-audio-click', false), act.goto('frac-cover')]);
  animate(homeBtn, 'pop', { trigger: 'click', duration: 360 });
  wirePress(homeBtn);

  const growthCard = group(
    [
      panelBg('ext29-growth-bg', '成长足迹底板', 620, 560, 28, C.paper, '#F2D4A6'),
      ...extCardHead('ext29-growth', '我的分数成长足迹', 'star', C.tealDeep, C.tealPale, 620),
      t({ id: 'ext29-g1', name: '成长足迹 1', x: 24, y: 72, width: 572, height: 54, text: '① 认识分数：1/2、几分之一、几分之几', style: { fontSize: 21, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext29-g2', name: '成长足迹 2', x: 24, y: 132, width: 572, height: 54, text: '② 比较大小：同分子看分母，同分母看分子', style: { fontSize: 21, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext29-g3', name: '成长足迹 3', x: 24, y: 192, width: 572, height: 54, text: '③ 简单计算：同分母加减、1 减几分之几', style: { fontSize: 21, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext29-g4', name: '成长足迹 4', x: 24, y: 252, width: 572, height: 54, text: '④ 生活应用：厨房、操场、文具和分数尺', style: { fontSize: 21, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'ext29-homework',
        name: '课后小任务',
        x: 24,
        y: 322,
        width: 572,
        height: 118,
        text: '课后小任务：给爸爸妈妈讲一讲「1 - 1/4 = 3/4」是怎么想的，请他们为你打星。',
        background: { type: 'solid', color: C.orangePale },
        radius: 16,
        padding: 12,
        style: { fontSize: 20, fontWeight: 700, color: '#8A4A0A', lineHeight: 1.55, valign: 'middle', wrap: true },
      }),
      replayBtn,
      homeBtn,
      hotspot({
        id: 'ext29-hs',
        name: '热点 · 怎么当小讲师',
        x: 552,
        y: 12,
        width: 44,
        height: 44,
        label: '讲师',
        tip: '当分数小讲师的秘诀：1 先说清「把什么平均分成几份」；2 再说「取了几份」；3 用「因为……所以……」把道理讲出来。讲给同桌听，讲明白了才是真的学会了。',
        color: C.teal,
        labelColor: C.ink,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 330,
      }),
    ],
    { id: 'ext29-growth', name: '成长足迹卡片', x: 1160, y: 210, width: 620, height: 560 },
  );

  const winCard = extResultCard('ext29-win', {
    x: 440,
    y: 340,
    width: 1040,
    height: 230,
    accent: C.tealDeep,
    tint: C.tealPale,
    icon: 'trophy',
    title: '讲师徽章点亮啦！',
    body: '三项任务全部打卡完成：你会说分数的意义、会找生活中的分数、还会讲「1 减几分之几」的道理。你就是这一课的分数小讲师！',
  });
  const confetti = effect({
    id: 'ext29-confetti',
    name: '讲师徽章庆祝彩带',
    x: 380,
    y: 150,
    width: 1160,
    height: 860,
    kind: 'confetti',
    colors: [C.orange, C.teal, C.berry, C.yellow, '#FFFFFF'],
    count: 44,
    speed: 0.95,
    size: 0.95,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const sparkles = effect({
    id: 'ext29-sparkles',
    name: '打卡星光',
    x: 100,
    y: 200,
    width: 1040,
    height: 600,
    kind: 'sparkles',
    colors: [C.orange, C.teal, C.yellow, '#FFFFFF'],
    count: 22,
    speed: 0.8,
    size: 0.8,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const foot = extFooter('ext29', '课堂小结', 'frac-summary', '每完成一项任务就点「打卡」，三项完成后点「点亮讲师徽章」；点「重新打卡」可清空；右侧可跳去再玩打地鼠或回封面', 800);

  add(p, kick, num, title, lead, tasksCard, badgeBtn, resetBtn, tipText, growthCard, winCard, confetti, sparkles, foot.prev, foot.next, foot.hint);

  interact(p, 'pageEnter', [
    act.setVar('frac_ext_speaker_done', '0'),
    act.setVar('frac_ext_speaker_tip', '完成三项任务后点亮讲师徽章。'),
    ...taskSpecs.flatMap((task) => [act.show(`${task.k}-btn`, 'none'), act.hide(`${task.k}-done`, 'none')]),
    act.hide('ext29-win', 'none'),
    act.hide('ext29-confetti', 'none'),
    act.hide('ext29-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [...resetActions], { key: 'r' });
  interact(p, 'keyDown', [act.goto('frac-ext-mistake')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('ext29-win', 'fade')]);

  extHeadIn(kick, title, lead);
  animate(tasksCard, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(growthCard, 'slideInRight', { startMode: 'delay', delay: 280, duration: 520 });
  animate(badgeBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(tipText, 'fadeIn', { startMode: 'delay', delay: 560, duration: 360 });
  // 循环小动画（1 个）：成长足迹图标呼吸
  animate(growthCard.children[1], 'breathe', { startMode: 'delay', delay: 1600, duration: 2200, repeat: -1 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后一站，请你来当「分数小讲师」。第一项任务：用一句话说一说什么是分数——把 1 个整体平均分成若干份，表示这样 1 份或几份的数，叫做分数。第二项任务：在教室里找出 3 个能用分数表示的例子，比如窗户平均分成 4 格，1 格是它的 1/4。第三项任务：给同桌讲一道「1 减几分之几」的题，并说出道理：把 1 看成与分母相同的分数，再按同分母减法算。每完成一项，就点一次「打卡」，三项都打卡后，点「点亮讲师徽章」——恭喜你，成为这一课的分数小讲师！',
    goal: '通过「小讲师」任务复盘全课所学，在表达与讲解中检验理解，完成自我评价，并为进入课堂小结做好准备。',
    points: [
      '会说出分数的意义：把整体平均分成若干份，表示 1 份或几份的数。',
      '能在生活中找到分数并用「平均分成几份、取几份」说清楚。',
      '会讲「1 减几分之几」的道理：先把 1 看成与分母相同的分数。',
      '讲给别人听，是检验自己学会的好办法。',
    ],
    question: '你会怎样给同桌讲「1 - 1/4 = 3/4」？',
    answer: '把 1 看成 4/4，4/4 减 1/4，分母不变，分子 4 - 1 = 3，所以等于 3/4。也可以画一个圆平均分成 4 份，去掉 1 份还剩 3 份，就是 3/4。',
    operation:
      '依次完成三项小讲师任务，点各自行的「打卡」按钮（打卡后显示已完成标签并累计进度，同时撒出星光）；三项都打卡后点「点亮讲师徽章」弹成功卡并放彩带；点「重新打卡」或按 R 键清空；点「再玩打地鼠」「回到封面」可跳转；按 1 键回到错题门诊，按 F 键全屏。',
    transition: '小讲师们表现得太棒了！最后我们回到第 30 页，一起做课堂小结，挑一份适合自己的分层作业。',
  });
  return p;
}

// __NEXT_PAGES__

/** 创建“分数的初步认识”教学课件模板项目（30 页，1920×1080） */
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
    buildExtCh5Page(),
    buildExtWhack1Page(),
    buildExtWhack2Page(),
    buildExtPizzaPage(),
    buildExtUnlockPage(),
    buildExtSortPage(),
    buildExtCh6Page(),
    buildExtFlipPage(),
    buildExtCalcPage(),
    buildExtMatchPage(),
    buildExtSliderPage(),
    buildExtLifePage(),
    buildExtWholePage(),
    buildExtCh7Page(),
    buildExtTablePage(),
    buildExtBeatPage(),
    buildExtRulerPage(),
    buildExtBossPage(),
    buildExtMistakePage(),
    buildExtSpeakerPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '分数的初步认识',
    description:
      '小学数学三年级互动课件：暖橙奶油底色配青绿与莓红点缀，30 页覆盖分物情境、二分之一、几分之一与几分之几、分数比大小、生活中的分数、闯关练习与互动演示台，并新增第 5～7 章的打地鼠算术、披萨等分工坊、三把锁闯关、翻牌比大小、同分母加减、连线配对、滑块探究、节奏与分数尺、错题门诊等玩法，内嵌披萨 / 月饼 / 分数墙等原创图示与提示音。',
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
      // 新增章节（第 5～7 章）玩法与练习变量
      ['frac_ext_ch5_step', '0'],
      ['frac_ext_whack1_hits', '0'],
      ['frac_ext_whack2_hits', '0'],
      ['frac_ext_pizza_n', '0'],
      ['frac_ext_pizza_tip', '点右边的披萨切片，涂出 5 块。'],
      ['frac_ext_lock1', '0'],
      ['frac_ext_lock2', '0'],
      ['frac_ext_lock3', '0'],
      ['frac_ext_lock_tip', '先答对三把锁，再来开宝箱。'],
      ['frac_ext_sort', '0'],
      ['frac_ext_flip_quiz', '0'],
      ['frac_ext_calc', '0'],
      ['frac_ext_calc_step', '0'],
      ['frac_ext_match', '0'],
      ['frac_ext_unit_den', '4'],
      ['frac_ext_unit_hint', '拖动滑块改变份数，再点「说说为什么」。'],
      ['frac_ext_unit_quiz', '0'],
      ['frac_ext_life_quiz', '0'],
      ['frac_ext_whole_quiz', '0'],
      ['frac_ext_table_quiz', '0'],
      ['frac_ext_table_step', '0'],
      ['frac_ext_beat_n', '0'],
      ['frac_ext_beat_tip', '点亮 2 拍，拍出 2/4 小节。'],
      ['frac_ext_beat_quiz', '0'],
      ['frac_ext_ruler_n', '0'],
      ['frac_ext_ruler_tip', '点击尺子上的格子，标出 7 格。'],
      ['frac_ext_ruler_quiz', '0'],
      ['frac_ext_boss_q1', '0'],
      ['frac_ext_boss_q2', '0'],
      ['frac_ext_boss_fill', '0'],
      ['frac_ext_mistake_quiz', '0'],
      ['frac_ext_speaker_done', '0'],
      ['frac_ext_speaker_tip', '完成三项任务后点亮讲师徽章。'],
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：分数王国公平分披萨玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    matchingDrag: true,    theme: 'playful',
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
      'frac-why': { index: '01', total: '07', title: '分数王国', subtitle: '为什么需要分数与平均分' },
      'frac-half': { index: '02', total: '07', title: '1/2 魔镜', subtitle: '认识分子、分母与分数线' },
      'frac-more': { index: '03', total: '07', title: '巧克力工厂', subtitle: '几分之几与比大小' },
      'frac-challenge': { index: '04', total: '07', title: '勇闯四关', subtitle: '闯关练习检验收获' },
      'frac-ext-ch5': { index: '05', total: '07', title: '分数游乐场', subtitle: '玩着学：打地鼠、涂披萨与闯关解锁' },
      'frac-ext-ch6': { index: '06', total: '07', title: '分数实验站', subtitle: '动手探究与练习：翻牌、连线、滑块和小测' },
      'frac-ext-ch7': { index: '07', total: '07', title: '分数大舞台', subtitle: '跨学科应用、错题门诊与自主复盘' },
    },
    transitions: {
      'frac-fold': 'circle',
      'frac-compare': 'blinds',
      'frac-life': 'slideRight',
      'frac-lab': 'wipe',
      'frac-ext-whack1': 'slideLeft',
      'frac-ext-whack2': 'slideRight',
      'frac-ext-pizza': 'zoom',
      'frac-ext-unlock': 'flip',
      'frac-ext-sort': 'cube',
      'frac-ext-flip': 'blinds',
      'frac-ext-calc': 'push',
      'frac-ext-match': 'wipe',
      'frac-ext-slider': 'circle',
      'frac-ext-life': 'slideUp',
      'frac-ext-whole': 'slideDown',
      'frac-ext-table': 'blinds',
      'frac-ext-beat': 'zoom',
      'frac-ext-ruler': 'wipe',
      'frac-ext-boss': 'cube',
      'frac-ext-mistake': 'flip',
      'frac-ext-speaker': 'push',
    },
    practice: ['frac-sm-poll'],
    goalCard: {
      title: '目标：集齐平均分徽章',
      points: ['说出 1/2 的含义', '会算同分母分数加减', '闯关与游戏全部过关'],
      minutes: 69,
      rewardPreview: '平均分徽章',
    },
    hook: { text: '半块披萨，怎么写成一个数？', x: 1120, y: 860, width: 660, height: 64, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
