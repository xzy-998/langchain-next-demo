/**
 * 内置模板：酸碱中和反应探究
 * 初中化学（酸和碱）互动课件，10 页 1920×1080：
 * 深靛蓝与实验室青为主色，琥珀橙与酚酞粉点缀，呈现学术实验手册气质。
 *
 * 页面结构（10 页）：
 * 01 封面          滴定装置 SVG 插画、开始探究 / 全屏 / 提示音按钮、装置热点与快捷键
 * 02 学习目标与生活情境 胃药、酸性土壤、印染废水三张翻转卡，四张学习目标卡与生活小贴士
 * 03 实验探究      五步步骤条、60 秒计时器、实验装置 SVG、操作与终点热点、现象记录
 * 04 微观本质      宏观 / 微观 / 符号三重表征标签页、分子示意 SVG、粒子热点与离子方程式
 * 05 pH 与指示剂   0~14 滑块实时读数与三档条件反馈、滴定 pH 曲线、pH 色阶 SVG、指示剂卡片
 * 06 中和反应的应用 用途与原理连线配对、化学方程式与离子方程式填空、常见实例表格
 * 07 盐与复分解反应 实验操作拖拽排序、常见盐性质标签页、即时判断选择题、复分解反应热点
 * 08 随堂检测      两道选择题、一道填空题、60 秒倒计时与条件反馈、解析速查
 * 09 虚拟实验台    取碱 / 滴酸按钮切换、动态记录单、提示音、重置实验与实验完成证书
 * 10 课堂小结与分层作业 四张小结卡、分层作业、课堂投票、彩带特效与徽章领取
 *
 * 说明：课件内实验数据均为教学示例数据，仅用于课堂演示。
 */

import type { ButtonNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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

// ---------------------------------------------------------------- 配色
/** 深靛蓝 / 实验室青 + 琥珀橙与酚酞粉：学术实验手册配色 */
const C = {
  navy: '#0A1B33',
  navy2: '#102E52',
  navy3: '#173A5E',
  cyan: '#0E7C8A',
  cyanDeep: '#0A5A66',
  cyanDark: '#084750',
  cyanBright: '#23B5C0',
  cyanPale: '#D8F4F8',
  cyanLine: '#A9DDE6',
  amber: '#F0A32F',
  amberBright: '#FFC55C',
  amberDeep: '#B26B0E',
  amberInk: '#6E4408',
  amberPale: '#FFF1D6',
  rose: '#E2508A',
  roseBright: '#FF86B6',
  rosePale: '#FFE4EF',
  roseInk: '#8E2352',
  paper: '#F3F9FB',
  paper2: '#E2F1F5',
  card: '#FFFFFF',
  ink: '#0D2036',
  body: '#2F4D67',
  muted: '#5D7A90',
  rule: '#C6DBE5',
  green: '#1E9E6A',
  greenPale: '#DDF5EA',
  greenDark: '#0F5A3E',
  red: '#D54747',
  redPale: '#FCE3E3',
  onDark: '#F1FBFF',
  onDarkSoft: '#C6E6EE',
  onDarkMuted: '#8DB7C6',
  darkCard: '#132C48',
  darkCard2: '#0F2439',
  darkLine: '#2E5878',
} as const;

const FONT_EQ = '"Cambria Math", "Times New Roman", Georgia, serif';
const FONT_MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

/** 白色内容卡柔和投影 */
const cardShadow = { enabled: true, color: '#0A2740', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
/** 小卡片投影 */
const softShadow = { enabled: true, color: '#0A2740', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.08 };
/** 深色页面卡片投影 */
const darkShadow = { enabled: true, color: '#020A14', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.4 };

// ---------------------------------------------------------------- 通用辅助

/** 内容页眉标：统一位于左上角 */
function pageKicker(id: string, text: string, color: string = C.cyanDeep): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 90,
    y: 50,
    width: 1400,
    height: 32,
    text,
    style: { fontSize: 19, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题 */
function pageTitle(id: string, text: string, color: string = C.ink, width = 1540, fontSize = 46): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 90,
    y: 84,
    width,
    height: 64,
    text,
    style: { fontSize, fontWeight: 800, color, lineHeight: 1.2, valign: 'middle', wrap: true },
  });
}

/** 内容页导语 / 副标题 */
function pageSub(id: string, text: string, color: string = C.body, width = 1640): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 90,
    y: 154,
    width,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 500, color, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
}

/** 右上角页码 */
function pageNum(id: string, text: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1640,
    y: 54,
    width: 190,
    height: 32,
    text,
    style: { fontSize: 18, fontWeight: 600, color, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 底部品牌字样 */
function footerText(id: string, text: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚品牌',
    x: 660,
    y: 1004,
    width: 600,
    height: 28,
    text,
    style: { fontSize: 17, fontWeight: 500, color, letterSpacing: 1, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 浅色内容页底部翻页按钮：上一页 / 下一页 */
function navButtons(prefix: string): { prev: ButtonNode; next: ButtonNode } {
  const prev = btn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    x: 90,
    y: 942,
    width: 160,
    height: 52,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: C.cyanPale,
      textColor: C.cyanDeep,
      fontSize: 20,
      fontWeight: 700,
      radius: 26,
      borderColor: C.cyanLine,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(prev, 'click', [act.prev()]);
  const next = btn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    x: 1670,
    y: 942,
    width: 160,
    height: 52,
    label: '下一页',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.cyanDeep,
      hoverBackground: C.cyan,
      textColor: C.onDark,
      fontSize: 20,
      fontWeight: 700,
      radius: 26,
      borderColor: C.cyanDeep,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  interact(next, 'click', [act.next()]);
  return { prev, next };
}

/** 浅色内容页顶部翻页按钮：上一页 */
function navPrev(prefix: string): ButtonNode {
  return navButtons(prefix).prev;
}

/** 小尺寸圆角按钮 */
function chipBtn(input: {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: 'cyan' | 'amber' | 'rose' | 'plain' | 'green' | 'dark';
  fontSize?: number;
  radius?: number;
  name?: string;
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow';
}): ButtonNode {
  const tones: Record<string, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
    cyan: { background: C.cyan, hoverBackground: C.cyanBright, textColor: '#FFFFFF', borderColor: C.cyan, borderWidth: 0 },
    amber: { background: C.amber, hoverBackground: C.amberBright, textColor: '#3A2400', borderColor: C.amber, borderWidth: 0 },
    rose: { background: C.rose, hoverBackground: C.roseBright, textColor: '#FFFFFF', borderColor: C.rose, borderWidth: 0 },
    green: { background: C.green, hoverBackground: '#28B77C', textColor: '#FFFFFF', borderColor: C.green, borderWidth: 0 },
    plain: { background: '#FFFFFF', hoverBackground: C.cyanPale, textColor: C.cyanDeep, borderColor: C.cyanLine, borderWidth: 2 },
    dark: { background: C.navy2, hoverBackground: C.navy3, textColor: C.onDark, borderColor: C.cyanBright, borderWidth: 2 },
  };
  return btn({
    id: input.id,
    name: input.name ?? `${input.label}按钮`,
    x: input.x,
    y: input.y,
    width: input.width,
    height: input.height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...tones[input.tone ?? 'plain'],
      fontSize: input.fontSize ?? 19,
      fontWeight: 600,
      radius: input.radius ?? 14,
      paddingX: 16,
    },
  });
}

/** 循环类装饰动画统一使用固定延迟，避免污染入场接续链 */
function startLoop(node: SceneNode, presetId: string, delay: number, duration: number, yoyo = false): void {
  animate(node, presetId, {
    startMode: 'delay',
    delay,
    duration,
    ...(yoyo ? { yoyo: true } : {}),
  });
}

/** 点击反馈：自动触发的弹性放大片段 */
function clickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click', duration: 480 });
}

/** 悬停上浮反馈 */
function hoverLift(node: SceneNode): void {
  animate(node, 'hoverLift');
}

// ---------------------------------------------------------------- 内嵌 SVG 素材

/** 滴定装置示意 SVG：铁架台、酸式滴定管、锥形瓶、胶头滴管与烧杯 */
const TITRATION_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="tnBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F8FDFE"/>
      <stop offset="1" stop-color="#E2F3F8"/>
    </linearGradient>
    <linearGradient id="tnAcid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#D8F3FA"/>
      <stop offset="1" stop-color="#8FD6E6"/>
    </linearGradient>
    <linearGradient id="tnPink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FF9FC4"/>
      <stop offset="1" stop-color="#E2508A"/>
    </linearGradient>
    <linearGradient id="tnGlass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#E9F7FB" stop-opacity="0.95"/>
      <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.72"/>
      <stop offset="1" stop-color="#CDE8F2" stop-opacity="0.95"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="800" height="600" rx="32" fill="url(#tnBg)"/>
  <rect x="14" y="14" width="772" height="572" rx="24" fill="none" stroke="#C6E4EE" stroke-width="2"/>
  <rect x="50" y="526" width="180" height="18" rx="9" fill="#3D5A72"/>
  <rect x="110" y="116" width="14" height="412" rx="7" fill="#4E6E86"/>
  <rect x="124" y="198" width="150" height="12" rx="6" fill="#4E6E86"/>
  <rect x="266" y="186" width="24" height="36" rx="8" fill="#7A93A6"/>
  <text x="88" y="572" font-size="18" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">铁架台</text>
  <rect x="286" y="66" width="36" height="302" rx="18" fill="url(#tnGlass)" stroke="#7FB8CC" stroke-width="3"/>
  <rect x="292" y="128" width="24" height="220" rx="12" fill="url(#tnAcid)" opacity="0.92"/>
  <g fill="#5D7A90">
    <rect x="308" y="138" width="14" height="2.5"/>
    <rect x="308" y="168" width="14" height="2.5"/>
    <rect x="308" y="198" width="14" height="2.5"/>
    <rect x="308" y="228" width="14" height="2.5"/>
    <rect x="308" y="258" width="14" height="2.5"/>
    <rect x="308" y="288" width="14" height="2.5"/>
    <rect x="308" y="318" width="14" height="2.5"/>
  </g>
  <rect x="278" y="366" width="52" height="18" rx="8" fill="#F0A32F"/>
  <circle cx="304" cy="375" r="12" fill="#FFC55C" stroke="#B26B0E" stroke-width="2.5"/>
  <path d="M304 375 L318 375" stroke="#B26B0E" stroke-width="4" stroke-linecap="round"/>
  <path d="M294 384 L314 384 L309 426 L289 426 Z" fill="#DCEEF5" stroke="#7FB8CC" stroke-width="2.5"/>
  <ellipse cx="299" cy="444" rx="6" ry="11" fill="#E2508A"/>
  <path d="M252 470 L342 470 L356 492 L360 556 Q360 570 346 570 L246 570 Q232 570 232 556 L236 492 Z" fill="url(#tnGlass)" stroke="#7FB8CC" stroke-width="4" stroke-linejoin="round"/>
  <path d="M240 518 L352 518 L358 554 Q358 564 346 564 L246 564 Q234 564 234 554 Z" fill="url(#tnPink)" opacity="0.92"/>
  <ellipse cx="296" cy="518" rx="55" ry="8" fill="#FFB3D0" opacity="0.85"/>
  <rect x="282" y="446" width="28" height="28" rx="6" fill="url(#tnGlass)" stroke="#7FB8CC" stroke-width="3"/>
  <text x="376" y="486" font-size="20" fill="#0D2036" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-weight="700">锥形瓶</text>
  <text x="376" y="512" font-size="16" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">NaOH 溶液 + 酚酞</text>
  <text x="376" y="538" font-size="16" fill="#E2508A" font-family="'Microsoft YaHei','PingFang SC',sans-serif">溶液呈红色</text>
  <text x="336" y="98" font-size="19" fill="#0D2036" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-weight="700">酸式滴定管</text>
  <text x="336" y="123" font-size="15" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">盛放稀盐酸 · 逐滴加入</text>
  <g transform="translate(520,104)">
    <ellipse cx="40" cy="34" rx="25" ry="29" fill="#F0A32F"/>
    <ellipse cx="33" cy="26" rx="9" ry="11" fill="#FFD58A" opacity="0.8"/>
    <rect x="30" y="58" width="20" height="118" rx="10" fill="url(#tnGlass)" stroke="#7FB8CC" stroke-width="2.5"/>
    <path d="M30 176 L50 176 L42 210 L38 210 Z" fill="#DCEEF5" stroke="#7FB8CC" stroke-width="2.5"/>
    <ellipse cx="40" cy="224" rx="5" ry="9" fill="#8FD6E6"/>
    <text x="84" y="36" font-size="19" fill="#0D2036" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-weight="700">胶头滴管</text>
    <text x="84" y="62" font-size="15" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">垂直悬空 · 逐滴加入</text>
  </g>
  <g transform="translate(620,390)">
    <path d="M20 0 L140 0 L132 140 Q130 154 116 154 L44 154 Q30 154 28 140 Z" fill="url(#tnGlass)" stroke="#7FB8CC" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 66 L130 66 L124 138 Q122 148 112 148 L48 148 Q38 148 36 138 Z" fill="url(#tnAcid)" opacity="0.85"/>
    <text x="0" y="184" font-size="15" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">烧杯（备用碱液）</text>
  </g>
  <text x="44" y="48" font-size="22" fill="#0D2036" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-weight="800">滴定装置示意</text>
  <text x="44" y="74" font-size="14" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">酚酞遇碱变红 → 恰好褪色</text>
  <rect x="392" y="528" width="218" height="40" rx="20" fill="#FFF1D6" stroke="#F0C57A" stroke-width="1.5"/>
  <text x="408" y="554" font-size="16" fill="#6E4408" font-family="'Microsoft YaHei','PingFang SC',sans-serif">终点：红色恰好褪去</text>
</svg>
`;

/** 中和反应微观示意 SVG：H⁺ 与 OH⁻ 结合生成 H₂O，Na⁺、Cl⁻ 为旁观离子 */
const MOLECULE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 460" width="820" height="460">
  <defs>
    <linearGradient id="molH" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFC55C"/>
      <stop offset="1" stop-color="#E08A1E"/>
    </linearGradient>
    <linearGradient id="molO" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4FC3CF"/>
      <stop offset="1" stop-color="#0E7C8A"/>
    </linearGradient>
    <linearGradient id="molBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F8FDFE"/>
      <stop offset="1" stop-color="#E2F3F8"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="820" height="460" rx="32" fill="url(#molBg)"/>
  <rect x="14" y="14" width="792" height="432" rx="24" fill="none" stroke="#C6E4EE" stroke-width="2"/>
  <text x="36" y="48" font-size="24" fill="#0D2036" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">中和反应的微观本质</text>
  <text x="36" y="74" font-size="15" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">酸中的 H⁺ 与碱中的 OH⁻ 结合，生成水分子 H₂O</text>
  <rect x="596" y="26" width="90" height="30" rx="15" fill="#E4F1F6" stroke="#BFDDE8" stroke-width="1.5"/>
  <text x="614" y="46" font-size="15" fill="#33506B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">Na⁺</text>
  <rect x="696" y="26" width="90" height="30" rx="15" fill="#E4F1F6" stroke="#BFDDE8" stroke-width="1.5"/>
  <text x="716" y="46" font-size="15" fill="#33506B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">Cl⁻</text>
  <text x="600" y="74" font-size="13" fill="#8AA6B8" font-family="'Microsoft YaHei','PingFang SC',sans-serif">旁观离子，留在溶液中</text>
  <circle cx="150" cy="238" r="52" fill="url(#molH)"/>
  <circle cx="134" cy="220" r="16" fill="#FFE0A3" opacity="0.6"/>
  <text x="150" y="252" text-anchor="middle" font-size="40" fill="#FFFFFF" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">H⁺</text>
  <text x="150" y="322" text-anchor="middle" font-size="19" fill="#0D2036" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">氢离子</text>
  <text x="150" y="346" text-anchor="middle" font-size="14" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">来自酸</text>
  <text x="270" y="254" text-anchor="middle" font-size="34" fill="#5D7A90" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">+</text>
  <circle cx="392" cy="238" r="48" fill="url(#molO)"/>
  <circle cx="376" cy="222" r="15" fill="#B7EEF2" opacity="0.6"/>
  <text x="392" y="250" text-anchor="middle" font-size="27" fill="#FFFFFF" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">OH⁻</text>
  <text x="392" y="322" text-anchor="middle" font-size="19" fill="#0D2036" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">氢氧根离子</text>
  <text x="392" y="346" text-anchor="middle" font-size="14" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">来自碱</text>
  <path d="M476 238 H548" stroke="#0E7C8A" stroke-width="6" stroke-linecap="round"/>
  <polygon points="546,226 570,238 546,250" fill="#0E7C8A"/>
  <text x="520" y="214" text-anchor="middle" font-size="16" fill="#0A5A66" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">结合</text>
  <line x1="648" y1="252" x2="606" y2="274" stroke="#7FB8CC" stroke-width="5" stroke-linecap="round"/>
  <line x1="648" y1="252" x2="690" y2="274" stroke="#7FB8CC" stroke-width="5" stroke-linecap="round"/>
  <circle cx="648" cy="228" r="40" fill="url(#molO)"/>
  <circle cx="634" cy="214" r="12" fill="#B7EEF2" opacity="0.6"/>
  <text x="648" y="240" text-anchor="middle" font-size="26" fill="#FFFFFF" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">O</text>
  <circle cx="602" cy="278" r="25" fill="#9FDDE8" stroke="#3B97A8" stroke-width="3"/>
  <text x="602" y="287" text-anchor="middle" font-size="22" fill="#084750" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">H</text>
  <circle cx="694" cy="278" r="25" fill="#9FDDE8" stroke="#3B97A8" stroke-width="3"/>
  <text x="694" y="287" text-anchor="middle" font-size="22" fill="#084750" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">H</text>
  <text x="648" y="332" text-anchor="middle" font-size="19" fill="#0D2036" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">水分子 H₂O</text>
  <text x="648" y="356" text-anchor="middle" font-size="14" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">生成物</text>
  <rect x="36" y="378" width="748" height="54" rx="27" fill="#0E7C8A" opacity="0.12"/>
  <text x="410" y="411" text-anchor="middle" font-size="17" fill="#0A5A66" font-weight="600" font-family="'Microsoft YaHei','PingFang SC',sans-serif">反应实质：H⁺ + OH⁻ = H₂O（Na⁺、Cl⁻ 留在溶液中，是旁观离子）</text>
</svg>
`;

/** pH 色阶 SVG：0~14 变色带、酸碱性分区与 pH 试纸使用提示 */
const PH_SCALE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" width="900" height="300">
  <defs>
    <linearGradient id="phBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F8FDFE"/>
      <stop offset="1" stop-color="#E2F3F8"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="900" height="300" rx="28" fill="url(#phBg)"/>
  <rect x="12" y="12" width="876" height="276" rx="20" fill="none" stroke="#C6E4EE" stroke-width="2"/>
  <text x="36" y="42" font-size="21" fill="#0D2036" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">pH 色阶（25℃）</text>
  <text x="204" y="42" font-size="14" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">酸性 ← 中性 → 碱性</text>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="19" font-weight="700" text-anchor="middle">
    <rect x="40" y="74" width="54" height="66" rx="8" fill="#C93A2E"/><text x="67" y="116" fill="#FFFFFF">0</text>
    <rect x="94" y="74" width="54" height="66" rx="8" fill="#D24A33"/><text x="121" y="116" fill="#FFFFFF">1</text>
    <rect x="148" y="74" width="54" height="66" rx="8" fill="#DA5C3B"/><text x="175" y="116" fill="#FFFFFF">2</text>
    <rect x="202" y="74" width="54" height="66" rx="8" fill="#E06D43"/><text x="229" y="116" fill="#FFFFFF">3</text>
    <rect x="256" y="74" width="54" height="66" rx="8" fill="#E57E4B"/><text x="283" y="116" fill="#FFFFFF">4</text>
    <rect x="310" y="74" width="54" height="66" rx="8" fill="#E89356"/><text x="337" y="116" fill="#4A2B00">5</text>
    <rect x="364" y="74" width="54" height="66" rx="8" fill="#EDAA66"/><text x="391" y="116" fill="#4A2B00">6</text>
    <rect x="418" y="74" width="54" height="66" rx="8" fill="#2F9A68"/><text x="445" y="116" fill="#FFFFFF">7</text>
    <rect x="472" y="74" width="54" height="66" rx="8" fill="#3D9AC0"/><text x="499" y="116" fill="#FFFFFF">8</text>
    <rect x="526" y="74" width="54" height="66" rx="8" fill="#368FCB"/><text x="553" y="116" fill="#FFFFFF">9</text>
    <rect x="580" y="74" width="54" height="66" rx="8" fill="#3183D2"/><text x="607" y="116" fill="#FFFFFF">10</text>
    <rect x="634" y="74" width="54" height="66" rx="8" fill="#3B74CE"/><text x="661" y="116" fill="#FFFFFF">11</text>
    <rect x="688" y="74" width="54" height="66" rx="8" fill="#4A64C8"/><text x="715" y="116" fill="#FFFFFF">12</text>
    <rect x="742" y="74" width="54" height="66" rx="8" fill="#5A54BE"/><text x="769" y="116" fill="#FFFFFF">13</text>
    <rect x="796" y="74" width="54" height="66" rx="8" fill="#6B46B4"/><text x="823" y="116" fill="#FFFFFF">14</text>
  </g>
  <text x="64" y="178" font-size="16" fill="#C9462F" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">酸性 pH &lt; 7</text>
  <text x="64" y="202" font-size="13.5" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">石蕊变红 · 酚酞无色</text>
  <text x="445" y="178" text-anchor="middle" font-size="16" fill="#1E9E6A" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">中性 pH = 7</text>
  <text x="445" y="202" text-anchor="middle" font-size="13.5" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">石蕊仍紫 · 酚酞无色</text>
  <text x="620" y="178" font-size="16" fill="#2F6FC2" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">碱性 pH &gt; 7</text>
  <text x="620" y="202" font-size="13.5" fill="#5D7A90" font-family="'Microsoft YaHei','PingFang SC',sans-serif">石蕊变蓝 · 酚酞变红</text>
  <text x="36" y="240" font-size="14" fill="#33506B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">pH 试纸使用：用玻璃棒蘸取待测液滴在试纸上，再与标准比色卡对照，不能先润湿试纸。</text>
  <text x="36" y="266" font-size="14" fill="#33506B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">记忆：pH 越小酸性越强，pH 越大碱性越强；酚酞只有遇到碱性溶液才变红。</text>
</svg>
`;

// ---------------------------------------------------------------- 内嵌素材工厂

/** 模板内嵌素材：3 张原创 SVG 图示 + 3 段 WAV 提示音，全部随项目离线打包 */
function buildAssets() {
  return [
    svgAsset({ id: 'chem-asset-titration', name: '滴定装置示意.svg', svg: TITRATION_SVG }),
    svgAsset({ id: 'chem-asset-molecule', name: '中和反应微观示意.svg', svg: MOLECULE_SVG }),
    svgAsset({ id: 'chem-asset-phscale', name: 'pH 色阶.svg', svg: PH_SCALE_SVG }),
    chimeAsset({ id: 'chem-chime-alert', name: '实验提醒音.wav', variant: 'alert' }),
    chimeAsset({ id: 'chem-chime-success', name: '通关提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'chem-chime-click', name: '点击提示音.wav', variant: 'click' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'chem-page-cover',
    '封面',
    { type: 'gradient', color: C.navy, color2: '#0D3B52', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  // 底层光晕与上浮气泡
  const glowA = shape('ellipse', {
    id: 'chem-cv-glow-a',
    name: '左侧青色光晕',
    x: -180,
    y: 520,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: 'chem-cv-glow-b',
    name: '右上琥珀光晕',
    x: 1320,
    y: -220,
    width: 720,
    height: 720,
    fill: { type: 'solid', color: C.amber, opacity: 0.07 },
  });
  const bubbles = effect({
    id: 'chem-cv-bubbles',
    name: '实验气泡特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'bubbles',
    colors: [C.cyanBright, C.roseBright, C.amberBright],
    count: 30,
    speed: 0.6,
    size: 0.9,
    loop: true,
    autoPlay: true,
  });

  // 左侧文案区
  const kicker = t({
    id: 'chem-cv-kicker',
    name: '封面眉标',
    x: 104,
    y: 158,
    width: 720,
    height: 36,
    text: '初中化学 · 酸和碱 · 互动探究课件',
    style: { fontSize: 23, fontWeight: 700, color: C.amberBright, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rule = shape('rect', {
    id: 'chem-cv-rule',
    name: '标题装饰短线',
    x: 104,
    y: 204,
    width: 66,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.amberBright },
  });
  const title = t({
    id: 'chem-cv-title',
    name: '主标题 · 酸碱中和反应探究',
    x: 96,
    y: 224,
    width: 980,
    height: 132,
    text: '酸碱中和反应探究',
    style: { fontSize: 98, fontWeight: 900, color: C.onDark, letterSpacing: 4, lineHeight: 1.18, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'chem-cv-sub',
    name: '副标题 · 由红变无色',
    x: 104,
    y: 362,
    width: 900,
    height: 56,
    text: '从一杯“由红变无色”的溶液说起',
    style: { fontSize: 38, fontWeight: 800, color: C.cyanBright, letterSpacing: 2, lineHeight: 1.25, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'chem-cv-desc',
    name: '封面导语',
    x: 104,
    y: 432,
    width: 840,
    height: 98,
    text: '胃药、土壤改良、印染废水处理……酸与碱相遇，究竟发生了什么变化？\n走进实验台：观察现象 → 探秘微观 → 解读 pH → 学会应用。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  // 核心化学方程式卡片
  const formula = group(
    [
      shape('roundRect', {
        id: 'chem-cv-formula-bg',
        name: '方程式卡片底板',
        x: 0,
        y: 0,
        width: 654,
        height: 114,
        radius: 24,
        fill: { type: 'linear', color: '#12314C', color2: '#0D253C', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E7A', width: 2 },
        shadow: darkShadow,
      }),
      t({
        id: 'chem-cv-formula-eq',
        name: '方程式 · NaOH 与 HCl',
        x: 24,
        y: 14,
        width: 606,
        height: 50,
        text: 'NaOH + HCl = NaCl + H₂O',
        style: { fontFamily: FONT_EQ, fontSize: 32, fontWeight: 800, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'chem-cv-formula-cn',
        name: '方程式中文说明',
        x: 24,
        y: 68,
        width: 606,
        height: 30,
        text: '酸 + 碱 → 盐 + 水（中和反应）',
        style: { fontSize: 18, fontWeight: 500, color: C.cyanBright, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-cv-formula', name: '核心方程式卡片', x: 104, y: 548, width: 654, height: 114 },
  );

  const topic = t({
    id: 'chem-cv-topic',
    name: '装置观察动态提示',
    x: 104,
    y: 676,
    width: 780,
    height: 34,
    text: '当前观察：{{chem_plate_topic|点击右侧装置热点，认识滴定仪器与实验终点}}',
    style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 三个主操作按钮
  const startBtn = btn({
    id: 'chem-cv-start',
    name: '开始探究按钮',
    x: 104,
    y: 742,
    width: 296,
    height: 74,
    label: '开始探究',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.amber,
      hoverBackground: C.amberBright,
      textColor: '#3A2400',
      fontSize: 26,
      fontWeight: 800,
      radius: 37,
      borderColor: C.amber,
      borderWidth: 0,
      paddingX: 28,
    },
  });
  const fullBtn = btn({
    id: 'chem-cv-full',
    name: '全屏演示按钮',
    x: 424,
    y: 742,
    width: 224,
    height: 74,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#123A54',
      hoverBackground: '#1A4C6C',
      textColor: C.onDark,
      fontSize: 23,
      fontWeight: 600,
      radius: 37,
      borderColor: C.cyanBright,
      borderWidth: 2,
      paddingX: 22,
    },
  });
  const soundBtn = btn({
    id: 'chem-cv-sound',
    name: '提示音按钮（含多种指针事件）',
    x: 672,
    y: 742,
    width: 224,
    height: 74,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cyanDeep,
      hoverBackground: C.cyan,
      textColor: C.onDark,
      fontSize: 23,
      fontWeight: 600,
      radius: 37,
      borderColor: C.cyanBright,
      borderWidth: 2,
      paddingX: 22,
    },
  });
  const hint = t({
    id: 'chem-cv-hint',
    name: '封面课时与按键提示',
    x: 104,
    y: 846,
    width: 530,
    height: 56,
    text: '共 10 页 · 约 37 分钟\n按 F 全屏 · 按 1 / 2 快速跳页',
    style: { fontSize: 17, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.55, wrap: true },
  });

  const route = t({
    id: 'chem-cv-route',
    name: '封面课程路线',
    x: 104,
    y: 904,
    width: 1000,
    height: 30,
    text: '本课路线：生活情境 → 实验探究 → 微观本质 → pH 与指示剂 → 应用 → 检测 → 虚拟实验台 → 小结',
    style: { fontSize: 15.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 提示音按钮的悬停 / 按压说明气泡
  const soundTip = group(
    [
      shape('roundRect', {
        id: 'chem-cv-sound-tip-bg',
        name: '提示音说明底板',
        x: 0,
        y: 0,
        width: 360,
        height: 56,
        radius: 16,
        fill: { type: 'solid', color: '#123A54' },
        stroke: { color: C.cyanBright, width: 1.5 },
      }),
      icon({ id: 'chem-cv-sound-tip-icon', name: '提示音说明图标', x: 14, y: 16, width: 24, height: 24, icon: 'music', color: C.cyanBright, strokeWidth: 2.2 }),
      t({
        id: 'chem-cv-sound-tip-text',
        name: '提示音说明文字',
        x: 46,
        y: 13,
        width: 304,
        height: 30,
        text: '单击：提醒音　·　双击：通关音',
        style: { fontSize: 15, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-cv-sound-tip', name: '提示音说明气泡（初始隐藏）', x: 672, y: 832, width: 360, height: 56, visible: false },
  );

  // 页面进入后延迟弹出的欢迎徽章
  const welcome = group(
    [
      shape('roundRect', {
        id: 'chem-cv-welcome-bg',
        name: '欢迎徽章底板',
        x: 0,
        y: 0,
        width: 520,
        height: 46,
        radius: 23,
        fill: { type: 'linear', color: '#0E7C8A', color2: '#0A5A66', angle: 120, opacity: 0.95 },
        stroke: { color: C.cyanBright, width: 1.5 },
      }),
      icon({ id: 'chem-cv-welcome-icon', name: '欢迎徽章图标', x: 14, y: 10, width: 26, height: 26, icon: 'shield', color: C.amberBright, strokeWidth: 2.2 }),
      t({
        id: 'chem-cv-welcome-text',
        name: '欢迎徽章文字',
        x: 50,
        y: 8,
        width: 456,
        height: 30,
        text: '欢迎来到化学实验室 · 请佩戴护目镜',
        style: { fontSize: 17, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-cv-welcome', name: '欢迎徽章（pageEnter 延迟显示）', x: 104, y: 100, width: 520, height: 46, visible: false },
  );

  // 右侧主视觉：滴定装置 SVG 插画
  const heroHalo = shape('ellipse', {
    id: 'chem-cv-hero-halo',
    name: '主视觉光晕',
    x: 0,
    y: 0,
    width: 740,
    height: 600,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.1 },
  });
  const heroRing = shape('ellipse', {
    id: 'chem-cv-hero-ring',
    name: '主视觉装饰圆环',
    x: 20,
    y: 20,
    width: 700,
    height: 560,
    fill: { type: 'none' },
    stroke: { color: C.amber, width: 2, opacity: 0.35 },
  });
  const art = img({
    id: 'chem-cv-hero-art',
    name: '滴定装置 SVG 插画',
    alt: '酸碱中和滴定装置示意图：铁架台固定酸式滴定管，向盛有氢氧化钠溶液与酚酞的锥形瓶中逐滴加入稀盐酸，红色恰好褪去即为滴定终点',
    x: 20,
    y: 20,
    width: 700,
    height: 530,
    assetId: 'chem-asset-titration',
    fit: 'contain',
    radius: 24,
    border: { color: '#FFFFFF', width: 0 },
    shadow: { enabled: true, color: '#020A14', blur: 36, offsetX: 0, offsetY: 16, opacity: 0.42 },
  });
  const heroCap = t({
    id: 'chem-cv-hero-caption',
    name: '主视觉图注',
    x: 20,
    y: 558,
    width: 700,
    height: 30,
    text: '滴定装置示意 · 点击热点查看部件',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const heroDot = shape('ellipse', {
    id: 'chem-cv-hero-dot',
    name: '装饰酚酞粉圆点',
    x: 0,
    y: 544,
    width: 20,
    height: 20,
    fill: { type: 'solid', color: C.roseBright },
  });
  const heroStar = shape('star', {
    id: 'chem-cv-hero-star',
    name: '装饰琥珀星形',
    x: 702,
    y: 546,
    width: 30,
    height: 30,
    sides: 5,
    innerRadius: 0.45,
    fill: { type: 'solid', color: C.amberBright },
  });
  const heroSquare = shape('roundRect', {
    id: 'chem-cv-hero-square',
    name: '装饰青色小方块',
    x: 712,
    y: 14,
    width: 22,
    height: 22,
    radius: 5,
    rotation: 18,
    fill: { type: 'solid', color: C.cyanBright },
  });
  const hero = group([heroHalo, heroRing, art, heroCap, heroDot, heroStar, heroSquare], {
    id: 'chem-cv-hero',
    name: '封面主视觉 · 滴定装置',
    x: 1110,
    y: 170,
    width: 740,
    height: 600,
  });

  // 两个装置热点：滴定管与锥形瓶
  const hsBurette = hotspot({
    id: 'chem-cv-hs-burette',
    name: '热点 · 酸式滴定管',
    x: 1368,
    y: 493,
    width: 56,
    height: 56,
    label: '滴定管',
    tip: '酸式滴定管中盛放稀盐酸，通过活塞控制逐滴滴入锥形瓶；滴加时要边滴边振荡，防止局部过量。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const hsFlask = hotspot({
    id: 'chem-cv-hs-flask',
    name: '热点 · 锥形瓶',
    x: 1361,
    y: 577,
    width: 56,
    height: 56,
    label: '锥形瓶',
    tip: '锥形瓶中盛有 10 mL 氢氧化钠溶液，滴入 2~3 滴酚酞后溶液变红；红色恰好褪去时，NaOH 与 HCl 恰好完全反应。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const num = pageNum('chem-cv-num', '01 / 10', C.onDarkMuted);
  const footer = footerText('chem-cv-footer', '酸碱中和反应探究 · 初中化学互动课件', C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    bubbles,
    kicker,
    rule,
    title,
    sub,
    desc,
    formula,
    topic,
    startBtn,
    fullBtn,
    soundBtn,
    hint,
    route,
    soundTip,
    welcome,
    hero,
    hsBurette,
    hsFlask,
    num,
    footer,
  );

  // 交互：开始、全屏、提示音（click / doubleClick / hoverEnter / hoverLeave / pressDown / pressUp）与装置热点
  interact(startBtn, 'click', [act.goto('chem-page-goals')]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(soundBtn, 'click', [act.audio('chem-chime-alert', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('chem-chime-success', false)]);
  interact(soundBtn, 'hoverEnter', [act.show('chem-cv-sound-tip', 'fade')]);
  interact(soundBtn, 'hoverLeave', [act.hide('chem-cv-sound-tip', 'fade')]);
  interact(soundBtn, 'pressDown', [act.show('chem-cv-sound-tip', 'zoom')]);
  interact(soundBtn, 'pressUp', [act.hide('chem-cv-sound-tip', 'fade')]);
  interact(hsBurette, 'click', [act.setVar('chem_plate_topic', '酸式滴定管（盛放稀盐酸）')]);
  interact(hsFlask, 'click', [act.setVar('chem_plate_topic', '锥形瓶（NaOH 溶液 + 酚酞）')]);

  // 页面级交互：pageEnter 延迟显示欢迎徽章，keyDown 支持 F 全屏与 1 / 2 跳页
  interact(p, 'pageEnter', [act.wait(600), act.show('chem-cv-welcome', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('chem-page-goals')], { key: '1' });
  interact(p, 'keyDown', [act.goto('chem-page-lab')], { key: '2' });

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 60, duration: 520 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 120, duration: 700 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 220, duration: 560 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 340, duration: 520 });
  animate(formula, 'riseIn', { startMode: 'delay', delay: 460, duration: 600 });
  animate(topic, 'fadeIn', { startMode: 'delay', delay: 620, duration: 480 });
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 680, duration: 520 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 520 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780, duration: 480 });
  animate(route, 'fadeIn', { startMode: 'delay', delay: 860, duration: 480 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 180, duration: 760 });
  animate(hsBurette, 'zoomIn', { startMode: 'delay', delay: 800, duration: 480 });
  animate(hsFlask, 'zoomIn', { startMode: 'delay', delay: 880, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  startLoop(heroHalo, 'breathe', 0, 5600);
  startLoop(art, 'float', 420, 4400);
  startLoop(heroStar, 'pulseLoop', 800, 1800, true);
  clickPop(startBtn);
  clickPop(fullBtn);
  clickPop(soundBtn);
  clickPop(hsBurette);
  clickPop(hsFlask);

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '同学们好！请看右侧的滴定装置：铁架台上固定着酸式滴定管，下方锥形瓶里盛着氢氧化钠溶液，滴入酚酞后呈红色。今天我们要探究的，就是酸与碱相遇时发生的反应——酸碱中和反应。本课共 10 页，大约 37 分钟。先请一位同学指一指滴定管和锥形瓶，再猜一猜：向红色溶液里逐滴加入稀盐酸，颜色会怎样变化？随后点击「开始探究」进入第 2 页。',
    goal: '用滴定装置创设实验情境，提出“酸与碱相遇会发生什么”的核心问题，明确本课共 10 页、约 37 分钟的学习路线。',
    points: [
      '认识滴定装置的主要部件：酸式滴定管盛放稀盐酸，锥形瓶盛放氢氧化钠溶液和酚酞。',
      '回顾酚酞遇碱变红的已有知识，提出“红色为什么会褪去”的驱动问题。',
      '说明本课的探究路线：生活情境 → 实验探究 → 微观本质 → pH 与指示剂 → 应用 → 检测 → 虚拟实验台 → 小结。',
    ],
    question: '向滴有酚酞的氢氧化钠溶液中逐滴加入稀盐酸，你预测溶液颜色会发生什么变化？',
    answer: '溶液由红色逐渐变浅，最终红色恰好褪去，说明氢氧化钠被盐酸中和，溶液接近中性。',
    operation: '点击右侧装置上的「滴定管」「锥形瓶」热点可查看部件说明；点击「提示音」体验单击提醒音、双击通关音与悬停 / 按压气泡；按 F 进入全屏，按 1 进入下一页，按 2 直接跳到实验探究页。',
    transition: '带着这个预测，我们先用三个生活情境明确学习目标，再进入实验室亲手“看”一次中和反应。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 学习目标与生活情境
function buildGoalsPage(): Page {
  const p = page(
    'chem-page-goals',
    '学习目标与生活情境',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('chem-gl-kicker', '01 / 学习目标与生活情境 · WHY WE LEARN');
  const title = pageTitle('chem-gl-title', '酸与碱相遇，会发生什么？');
  const sub = pageSub('chem-gl-sub', '从三件生活小事出发，明确本课四个学习目标，再用实验和微观视角寻找答案。', C.body, 1680);
  const num = pageNum('chem-gl-num', '02 / 10');

  // 三张生活情境翻转卡
  const flipSpecs = [
    {
      id: 'chem-gl-flip-med',
      name: '翻转卡 · 胃药中和胃酸',
      frontTitle: '生活情境 ① 胃药',
      frontBody: '胃酸过多时，医生常建议服用\n含氢氧化铝的胃药。\n点击翻面看原理。',
      backTitle: '氢氧化铝中和胃酸',
      backBody: 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O\n胃药中的碱与胃酸里的盐酸发生中和反应，减少胃酸、缓解不适。',
      frontBg: '#FFF1D6',
      frontAccent: C.amberDeep,
      backBg: C.cyanDeep,
      backAccent: C.amberBright,
    },
    {
      id: 'chem-gl-flip-soil',
      name: '翻转卡 · 改良酸性土壤',
      frontTitle: '生活情境 ② 酸性土壤',
      frontBody: '南方红壤往往偏酸性，\n农民会向田里撒熟石灰。\n点击翻面看原理。',
      backTitle: '熟石灰改良酸性土壤',
      backBody: 'Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O\n熟石灰中和土壤中的酸性物质，使土壤 pH 升高到适宜作物生长的范围。',
      frontBg: '#E1F6FB',
      frontAccent: C.cyanDeep,
      backBg: C.cyanDark,
      backAccent: C.cyanBright,
    },
    {
      id: 'chem-gl-flip-waste',
      name: '翻转卡 · 处理印染废水',
      frontTitle: '生活情境 ③ 印染废水',
      frontBody: '印染废水常呈酸性，\n直接排放会污染河流。\n点击翻面看原理。',
      backTitle: '用碱中和酸性废水',
      backBody: '酸性废水加入氢氧化钠或石灰乳，\n调节 pH 接近 7 后再排放，减少对水体的危害。',
      frontBg: '#FFE4EF',
      frontAccent: C.rose,
      backBg: C.roseInk,
      backAccent: C.roseBright,
    },
  ] as const;

  const lifeFlips = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 90 + index * 580,
      y: 196,
      width: 560,
      height: 236,
      radius: 24,
      titleSize: 27,
      bodySize: 19,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    hoverLift(card);
    return card;
  });

  // 四张学习目标卡
  const goalSpecs = [
    {
      key: '1',
      num: '01',
      title: '看得见',
      iconName: 'eye',
      accent: C.amberDeep,
      tint: C.amberPale,
      body: '观察酚酞由红变无色的现象，\n学会描述中和反应的现象与终点。',
    },
    {
      key: '2',
      num: '02',
      title: '说得清',
      iconName: 'target',
      accent: C.rose,
      tint: C.rosePale,
      body: '从微观角度解释反应本质：\nH⁺ 与 OH⁻ 结合生成 H₂O。',
    },
    {
      key: '3',
      num: '03',
      title: '写得出',
      iconName: 'edit',
      accent: C.cyan,
      tint: C.cyanPale,
      body: '正确书写化学方程式与\n离子方程式，并判断反应类型。',
    },
    {
      key: '4',
      num: '04',
      title: '用得上',
      iconName: 'lightbulb',
      accent: C.green,
      tint: C.greenPale,
      body: '解释胃药、土壤改良、印染废水处理\n等生活生产中的中和反应与原理。',
    },
  ] as const;

  const goalCards = goalSpecs.map((g, index) => {
    const id = `chem-gl-goal-${g.key}`;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '目标卡片底板',
          x: 0,
          y: 0,
          width: 420,
          height: 268,
          radius: 24,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        icon({
          id: `${id}-icon`,
          name: `目标图标 · ${g.title}`,
          x: 26,
          y: 24,
          width: 58,
          height: 58,
          icon: g.iconName,
          color: g.accent,
          strokeWidth: 2.1,
          background: { type: 'solid', color: g.tint },
          radius: 17,
        }),
        t({
          id: `${id}-num`,
          name: '目标序号',
          x: 296,
          y: 26,
          width: 98,
          height: 44,
          text: g.num,
          style: { fontFamily: FONT_EQ, fontSize: 26, fontWeight: 700, color: '#B9CCD8', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '目标标题',
          x: 26,
          y: 104,
          width: 368,
          height: 46,
          text: g.title,
          style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        shape('rect', {
          id: `${id}-rule`,
          name: '目标强调短线',
          x: 26,
          y: 156,
          width: 44,
          height: 5,
          radius: 2.5,
          fill: { type: 'solid', color: g.accent },
        }),
        t({
          id: `${id}-body`,
          name: '目标说明',
          x: 26,
          y: 174,
          width: 368,
          height: 76,
          text: g.body,
          style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
        }),
      ],
      { id, name: `学习目标 ${g.num} · ${g.title}`, x: 90 + index * 440, y: 452, width: 420, height: 268 },
    );
  });
  goalCards.forEach((card) => hoverLift(card));

  // 隐藏的生活小贴士
  const tip = group(
    [
      shape('roundRect', {
        id: 'chem-gl-tip-bg',
        name: '生活小贴士底板',
        x: 0,
        y: 0,
        width: 1060,
        height: 160,
        radius: 24,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-gl-tip-icon',
        name: '生活小贴士图标',
        x: 24,
        y: 20,
        width: 50,
        height: 50,
        icon: 'lightbulb',
        color: C.amberDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FDE6B8' },
        radius: 14,
      }),
      t({
        id: 'chem-gl-tip-title',
        name: '生活小贴士标题',
        x: 88,
        y: 18,
        width: 640,
        height: 42,
        text: '生活小贴士：身边的酸碱中和',
        style: { fontSize: 24, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-gl-tip-body',
        name: '生活小贴士正文',
        x: 28,
        y: 64,
        width: 1004,
        height: 88,
        text: '① 蚊虫叮咬后（蚁酸）涂少量肥皂水或小苏打水，弱碱中和蚁酸，可减轻痛痒；\n② 胃酸过多时服用含氢氧化铝的胃药，氢氧化铝中和胃酸中的盐酸；\n③ 用熟石灰改良酸性土壤、用碱处理酸性印染废水，调节 pH 接近中性。',
        style: { fontSize: 18.5, fontWeight: 400, color: '#5B430B', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-gl-tip', name: '生活小贴士（初始隐藏）', x: 90, y: 732, width: 1060, height: 160, visible: false },
  );

  // 底部互动按钮
  const toggleBtn = btn({
    id: 'chem-gl-toggle',
    name: '生活小贴士开关按钮',
    x: 1170,
    y: 740,
    width: 270,
    height: 56,
    label: '生活小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.amberPale,
      hoverBackground: '#FFE7B8',
      textColor: C.amberInk,
      fontSize: 20,
      fontWeight: 700,
      radius: 28,
      borderColor: '#EBC47A',
      borderWidth: 2,
      paddingX: 20,
    },
  });
  const checkBtn = btn({
    id: 'chem-gl-check',
    name: '我记住了打卡按钮',
    x: 1456,
    y: 740,
    width: 280,
    height: 56,
    label: '我记住了',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.green,
      hoverBackground: '#28B77C',
      textColor: '#FFFFFF',
      fontSize: 20,
      fontWeight: 700,
      radius: 28,
      borderColor: C.green,
      borderWidth: 0,
      paddingX: 22,
    },
  });
  const quizBtn = btn({
    id: 'chem-gl-quiz',
    name: '直达随堂检测按钮',
    x: 1170,
    y: 812,
    width: 270,
    height: 56,
    label: '直达随堂检测',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.navy2,
      hoverBackground: C.navy3,
      textColor: C.onDark,
      fontSize: 20,
      fontWeight: 600,
      radius: 28,
      borderColor: C.cyanBright,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  const okBadge = group(
    [
      shape('roundRect', {
        id: 'chem-gl-ok-badge-bg',
        name: '目标打卡徽章底板',
        x: 0,
        y: 0,
        width: 280,
        height: 48,
        radius: 24,
        fill: { type: 'solid', color: C.greenPale },
        stroke: { color: '#8ED9B8', width: 1.5 },
      }),
      icon({ id: 'chem-gl-ok-badge-icon', name: '打卡徽章图标', x: 14, y: 12, width: 24, height: 24, icon: 'check', color: C.green, strokeWidth: 2.4 }),
      t({
        id: 'chem-gl-ok-badge-text',
        name: '打卡徽章文字',
        x: 46,
        y: 6,
        width: 222,
        height: 36,
        text: '已标记：学习目标已明确',
        style: { fontSize: 17, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-gl-ok-badge', name: '目标打卡徽章（初始隐藏）', x: 1456, y: 816, width: 280, height: 48, visible: false },
  );

  const footnote = t({
    id: 'chem-gl-footnote',
    name: '目标页底部提示',
    x: 1170,
    y: 884,
    width: 660,
    height: 28,
    text: '提示：点击卡片翻面，点击按钮切换提示与打卡状态。',
    style: { fontSize: 15, fontWeight: 400, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const { prev, next } = navButtons('chem-gl');
  const footer = footerText('chem-gl-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(p, kicker, title, sub, ...lifeFlips, ...goalCards, tip, toggleBtn, checkBtn, quizBtn, okBadge, footnote, prev, next, num, footer);

  // 交互
  interact(toggleBtn, 'click', [act.toggle('chem-gl-tip', 'rise')]);
  interact(checkBtn, 'click', [act.toggleVar('chem_gl_ok'), act.toggle('chem-gl-ok-badge', 'pop')]);
  interact(quizBtn, 'click', [act.goto('chem-page-quiz')]);
  clickPop(toggleBtn);
  clickPop(checkBtn);
  clickPop(quizBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  lifeFlips.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'delay', delay: 230 + index * 130, duration: 680 });
  });
  goalCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 520 + index * 80, duration: 560 });
  });
  animate(toggleBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(checkBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(quizBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footnote, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 940, duration: 420 });

  richNotes(p, {
    minutes: 3,
    script:
      '先请三位同学分别点击上方三张生活情境卡片并翻面：胃药里的氢氧化铝中和胃酸、熟石灰改良酸性土壤、用碱处理印染废水。它们都与同一种反应有关——酸与碱相遇，生成盐和水，这就是中和反应。接着读一读下方四张目标卡：看得见、说得清、写得出、用得上，这就是本节课要达成的四个目标。点击「生活小贴士」还能展开生活中更多的酸碱中和实例。',
    goal: '从胃药、土壤改良、印染废水三个真实情境引出中和反应，并明确本课四个学习目标。',
    points: [
      '胃药中的氢氧化铝与胃酸里的盐酸发生中和反应，缓解胃酸过多。',
      '熟石灰显碱性，能中和土壤中的酸性物质，使土壤 pH 升高到适宜范围。',
      '印染废水中的酸可以用氢氧化钠或石灰乳中和，调节 pH 接近 7 后再排放。',
      '四个学习目标层层递进：观察现象 → 微观解释 → 符号表达 → 生活应用。',
    ],
    question: '为什么蚊虫叮咬后涂一点肥皂水可以减轻痛痒？',
    answer: '蚊虫分泌的蚁酸显酸性，肥皂水显弱碱性，二者发生中和反应，减轻了酸性物质对皮肤的刺激。',
    operation: '依次点击三张翻转卡翻面；点击「生活小贴士」切换隐藏提示；点击「我记住了」切换变量 chem_gl_ok 并弹出打卡徽章；点击「直达随堂检测」可直接跳到第 8 页，底部按钮可翻页。',
    transition: '明确了目标，我们马上走进实验室，亲手把氢氧化钠溶液与稀盐酸混合，看看酚酞的颜色是怎样变化的。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 实验探究
function buildLabPage(): Page {
  const p = page(
    'chem-page-lab',
    '实验探究',
    { type: 'gradient', color: '#F2F9FC', color2: '#DFF0F6', angle: 160 },
    { type: 'slideUp', duration: 500, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('chem-lab-kicker', '02 / 实验探究 · 氢氧化钠与盐酸');
  const title = pageTitle('chem-lab-title', '实验探究：向 NaOH 溶液中逐滴加入稀盐酸');
  const sub = pageSub('chem-lab-sub', '先看装置，再按五步操作，观察酚酞的颜色变化，并把现象记录在案。', C.body, 1660);
  const num = pageNum('chem-lab-num', '03 / 10');

  // 五步实验步骤条
  const stepStepper = stepper({
    id: 'chem-lab-stepper',
    name: '中和实验五步步骤条',
    x: 90,
    y: 190,
    width: 1740,
    height: 142,
    orientation: 'horizontal',
    activeIndex: 1,
    clickable: true,
    variableName: 'chem_step',
    steps: [
      { id: 'chem-lab-step-1', title: '检查仪器', desc: '检查装置与药品，佩戴护目镜', icon: 'shield' },
      { id: 'chem-lab-step-2', title: '取碱滴酚酞', desc: '取 10 mL NaOH 溶液，滴入 2~3 滴酚酞', icon: 'flask' },
      { id: 'chem-lab-step-3', title: '逐滴加酸', desc: '用胶头滴管逐滴加入稀盐酸并振荡', icon: 'plus' },
      { id: 'chem-lab-step-4', title: '观察记录', desc: '注意红色由深变浅，直至恰好褪去', icon: 'eye' },
      { id: 'chem-lab-step-5', title: '分析结论', desc: '记录现象，书写化学方程式', icon: 'book' },
    ],
    style: {
      accent: C.cyan,
      doneColor: C.green,
      lineColor: C.cyanLine,
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.card,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 15,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 实验装置图（SVG 素材）
  const art = img({
    id: 'chem-lab-art',
    name: '滴定实验装置图',
    alt: '滴定实验装置图：铁架台固定酸式滴定管，胶头滴管逐滴加入稀盐酸，锥形瓶中氢氧化钠溶液与酚酞由红色恰好褪为无色',
    x: 90,
    y: 358,
    width: 720,
    height: 540,
    assetId: 'chem-asset-titration',
    fit: 'contain',
    radius: 22,
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });
  const artClip = animate(art, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 620, name: '装置强调动画' });

  // 装置上的两个热点：规范操作与滴定终点
  const hsSafety = hotspot({
    id: 'chem-lab-hs-safety',
    name: '热点 · 规范操作',
    x: 336,
    y: 668,
    width: 56,
    height: 56,
    label: '规范操作',
    tip: '胶头滴管要垂直悬空在容器口上方，不能伸入液体；滴加时逐滴加入并不断振荡，让 NaOH 与 HCl 充分接触。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });
  const hsEnd = hotspot({
    id: 'chem-lab-hs-end',
    name: '热点 · 滴定终点',
    x: 328,
    y: 811,
    width: 56,
    height: 56,
    label: '滴定终点',
    tip: '当溶液由红色恰好变为无色时，说明 NaOH 与 HCl 恰好完全反应，此时溶液呈中性，这个时刻就是滴定终点。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 310,
  });

  // 60 秒计时器
  const labTimer = timer({
    id: 'chem-lab-timer',
    name: '60 秒限时观察计时器',
    x: 840,
    y: 358,
    width: 300,
    height: 150,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请记录现象',
    style: { color: C.ink, bg: C.card, borderColor: C.cyanLine, accent: C.amber, fontSize: 42, radius: 22 },
    shadow: cardShadow,
  });

  // 两张翻转卡：实验现象与操作要点
  const flipPhenom = flip({
    id: 'chem-lab-flip-phenom',
    name: '翻转卡 · 实验现象',
    x: 1160,
    y: 358,
    width: 320,
    height: 270,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '实验现象',
      body: '为什么酚酞先变红，\n加入盐酸后又褪色？\n点击翻面看现象。',
      background: C.amberPale,
      color: C.ink,
      accent: C.amberDeep,
    },
    back: {
      title: '由红变无色',
      body: 'NaOH 使酚酞变红；滴入盐酸后 OH⁻ 被消耗，红色恰好褪去，溶液呈中性。',
      background: C.cyanDeep,
      color: C.onDark,
      accent: C.amberBright,
    },
  });
  const flipCare = flip({
    id: 'chem-lab-flip-care',
    name: '翻转卡 · 操作要点',
    x: 1500,
    y: 358,
    width: 330,
    height: 270,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '操作要点',
      body: '胶头滴管怎么拿？\n为什么边滴边振荡？\n点击翻面看规范。',
      background: '#E1F6FB',
      color: C.ink,
      accent: C.cyanDeep,
    },
    back: {
      title: '垂直悬空 · 逐滴加入',
      body: '胶头滴管垂直悬空在容器口上方，逐滴滴加并不断振荡，防止局部过量、颜色提前褪去。',
      background: C.cyanDark,
      color: C.onDark,
      accent: C.cyanBright,
    },
  });
  hoverLift(flipPhenom);
  hoverLift(flipCare);

  // 实验进度卡（进度条节点）
  const progressNode = progress({
    id: 'chem-lab-progress',
    name: '实验进度条',
    x: 20,
    y: 54,
    width: 260,
    height: 24,
    value: 40,
    orientation: 'horizontal',
    trackColor: '#DCEAF0',
    fillColor: C.cyan,
    fillColor2: C.cyanBright,
    radius: 12,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 16,
    labelPosition: 'right',
  });
  const progressCard = group(
    [
      shape('roundRect', {
        id: 'chem-lab-prog-bg',
        name: '实验进度卡底板',
        x: 0,
        y: 0,
        width: 300,
        height: 104,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      t({
        id: 'chem-lab-prog-title',
        name: '实验进度标题',
        x: 20,
        y: 10,
        width: 180,
        height: 32,
        text: '实验进度',
        style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-lab-prog-step',
        name: '实验进度步数',
        x: 180,
        y: 10,
        width: 100,
        height: 32,
        text: '2 / 5 步',
        style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      progressNode,
      t({
        id: 'chem-lab-prog-note',
        name: '实验进度说明',
        x: 20,
        y: 80,
        width: 260,
        height: 20,
        text: '按步骤完成，观察颜色变化',
        style: { fontSize: 13.5, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-lab-prog-card', name: '实验进度卡片', x: 840, y: 524, width: 300, height: 104 },
  );

  // 实验现象记录卡
  const recordBtn = chipBtn({
    id: 'chem-lab-record',
    label: '记录现象',
    x: 720,
    y: 96,
    width: 246,
    height: 54,
    icon: 'save',
    tone: 'green',
    fontSize: 20,
    radius: 27,
  });
  const obsCard = group(
    [
      shape('roundRect', {
        id: 'chem-lab-obs-bg',
        name: '实验现象记录底板',
        x: 0,
        y: 0,
        width: 990,
        height: 170,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-lab-obs-icon',
        name: '实验现象图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'flask',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({
        id: 'chem-lab-obs-title',
        name: '实验现象标题',
        x: 84,
        y: 16,
        width: 380,
        height: 40,
        text: '实验现象记录',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-lab-obs-focus',
        name: '当前关注动态文本',
        x: 440,
        y: 20,
        width: 526,
        height: 32,
        text: '当前关注：{{chem_lab_focus|点击装置热点查看操作规范与滴定终点}}',
        style: { fontSize: 16, fontWeight: 500, color: C.cyanDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-lab-obs-body',
        name: '实验现象正文',
        x: 24,
        y: 68,
        width: 680,
        height: 88,
        text: '① 滴入酚酞：无色氢氧化钠溶液变红色；\n② 逐滴加入稀盐酸并振荡：红色逐渐变浅；\n③ 红色恰好褪去：NaOH 与 HCl 恰好完全反应，溶液呈中性。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      recordBtn,
    ],
    { id: 'chem-lab-obs', name: '实验现象记录卡', x: 840, y: 648, width: 990, height: 170 },
  );

  // 记录成功的隐藏徽章
  const doneBadge = group(
    [
      shape('roundRect', {
        id: 'chem-lab-done-bg',
        name: '记录完成徽章底板',
        x: 0,
        y: 0,
        width: 420,
        height: 62,
        radius: 20,
        fill: { type: 'solid', color: C.greenPale },
        stroke: { color: '#8ED9B8', width: 1.5 },
      }),
      icon({ id: 'chem-lab-done-icon', name: '记录完成图标', x: 16, y: 17, width: 28, height: 28, icon: 'check', color: C.green, strokeWidth: 2.4 }),
      t({
        id: 'chem-lab-done-text',
        name: '记录完成文字',
        x: 54,
        y: 14,
        width: 350,
        height: 34,
        text: '已记录：红色恰好褪去 ✓',
        style: { fontSize: 19, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-lab-done', name: '记录完成徽章（初始隐藏）', x: 840, y: 832, width: 420, height: 62, visible: false },
  );

  const replayBtn = chipBtn({
    id: 'chem-lab-replay',
    label: '播放现象动画',
    x: 1280,
    y: 834,
    width: 250,
    height: 58,
    icon: 'play',
    tone: 'amber',
    fontSize: 19,
    radius: 29,
  });
  const cta = chipBtn({
    id: 'chem-lab-cta',
    label: '探秘微观本质',
    x: 1550,
    y: 834,
    width: 280,
    height: 58,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 21,
    radius: 29,
  });

  const { prev, next } = navButtons('chem-lab');
  const footer = footerText('chem-lab-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    stepStepper,
    art,
    hsSafety,
    hsEnd,
    labTimer,
    flipPhenom,
    flipCare,
    progressCard,
    obsCard,
    doneBadge,
    replayBtn,
    cta,
    prev,
    next,
    num,
    footer,
  );

  // 交互
  interact(hsSafety, 'click', [act.setVar('chem_lab_focus', '规范操作：垂直悬空、逐滴加入并振荡')]);
  interact(hsEnd, 'click', [act.setVar('chem_lab_focus', '滴定终点：红色恰好褪去')]);
  interact(recordBtn, 'click', [
    act.setVar('chem_obs_done', 'yes'),
    act.audio('chem-chime-success', false),
    act.wait(150),
    act.show('chem-lab-done', 'pop'),
  ]);
  interact(replayBtn, 'click', [act.stop('chem-lab-art'), act.play('chem-lab-art', artClip.id)]);
  interact(cta, 'click', [act.goto('chem-page-micro')]);
  interact(p, 'pageEnter', [act.setVar('chem_step', '1')]);
  clickPop(hsSafety);
  clickPop(hsEnd);
  clickPop(recordBtn);
  clickPop(replayBtn);
  clickPop(cta);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(stepStepper, 'riseIn', { startMode: 'delay', delay: 200, duration: 560 });
  animate(art, 'slideInLeft', { startMode: 'delay', delay: 280, duration: 620 });
  animate(hsSafety, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(hsEnd, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(labTimer, 'riseIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(flipPhenom, 'card-flip', { startMode: 'delay', delay: 420, duration: 680 });
  animate(flipCare, 'card-flip', { startMode: 'withPrev', delay: 80, duration: 680 });
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 520 });
  animate(progressNode, 'barFill', { startMode: 'delay', delay: 900, duration: 1000 });
  animate(obsCard, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(replayBtn, 'riseIn', { startMode: 'delay', delay: 780, duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 5,
    script:
      '请同学们先看左侧装置图：酸式滴定管里盛放稀盐酸，锥形瓶里盛有 10 mL 氢氧化钠溶液，滴入 2~3 滴酚酞后溶液变红。按上方五步步骤条操作：先检查仪器并佩戴护目镜；再取碱滴酚酞；然后用胶头滴管垂直悬空、逐滴加入稀盐酸，边滴边振荡；观察红色由深变浅，直到红色恰好褪去；最后记录现象并分析结论。点击装置上的「规范操作」「滴定终点」两个热点可以查看要点，也可以点击「播放现象动画」再看一遍。',
    goal: '通过氢氧化钠与盐酸的实验，认识中和反应的现象、操作规范与滴定终点，并初步体会“恰好完全反应”的含义。',
    points: [
      '实验现象：酚酞使氢氧化钠溶液变红；逐滴加入稀盐酸并振荡，红色逐渐变浅，最终恰好褪去。',
      '操作规范：胶头滴管垂直悬空、逐滴滴加；边滴边振荡，防止局部过量导致颜色提前褪去。',
      '滴定终点：溶液由红色恰好变为无色时，NaOH 与 HCl 恰好完全反应，溶液呈中性。',
      '实验安全：佩戴护目镜，规范取用药品，实验后废液倒入指定容器。',
    ],
    question: '如果一次性把稀盐酸全部倒入，会看到什么现象？和逐滴加入有什么不同？',
    answer: '一次性倒入时，盐酸局部过量，红色可能直接褪去，而且无法判断何时恰好完全反应；逐滴加入并振荡可以清楚地观察到红色恰好褪去的那一刻。',
    operation: '点击步骤条可切换当前步骤并写入变量 chem_step；点击计时器可开启 60 秒限时观察；点击两个热点可更新“当前关注”；点击「记录现象」会显示完成徽章并播放通关提示音；点击「播放现象动画」对装置图播放强调动画；点击「探秘微观本质」进入第 4 页。',
    board: 'NaOH + HCl = NaCl + H₂O　｜　现象：红 → 恰好无色',
    transition: '宏观上我们看到了“红色恰好褪去”，那么微观世界里，究竟是哪两种粒子在发生变化？让我们进入微观本质。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 微观本质
function buildMicroPage(): Page {
  const p = page(
    'chem-page-micro',
    '微观本质',
    { type: 'gradient', color: '#F4FBFD', color2: '#E4F3F7', angle: 155 },
    { type: 'zoom', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('chem-micro-kicker', '03 / 微观本质 · WHY IT HAPPENS');
  const title = pageTitle('chem-micro-title', '微观本质：H⁺ 与 OH⁻ 结合生成 H₂O');
  const sub = pageSub('chem-micro-sub', '从宏观现象走进微观世界，再用符号语言把它写下来：酸 + 碱 → 盐 + 水。', C.body, 1660);
  const num = pageNum('chem-micro-num', '04 / 10');

  // 分子示意 SVG 素材
  const art = img({
    id: 'chem-micro-art',
    name: '中和反应微观示意图',
    alt: '中和反应微观示意图：氢离子 H⁺ 与氢氧根离子 OH⁻ 结合生成水分子 H₂O，钠离子与氯离子留在溶液中作为旁观离子',
    x: 90,
    y: 196,
    width: 840,
    height: 470,
    assetId: 'chem-asset-molecule',
    fit: 'contain',
    radius: 24,
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });
  const artClip = animate(art, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 720, name: '分子结合强调动画' });

  // 三个粒子热点
  const hsH = hotspot({
    id: 'chem-micro-hs-h',
    name: '热点 · 氢离子 H⁺',
    x: 214,
    y: 410,
    width: 56,
    height: 56,
    label: 'H⁺',
    tip: '酸在水中电离出 H⁺，例如盐酸 HCl = H⁺ + Cl⁻。中和反应中，H⁺ 是来自酸的“主角”之一。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsOH = hotspot({
    id: 'chem-micro-hs-oh',
    name: '热点 · 氢氧根离子 OH⁻',
    x: 464,
    y: 410,
    width: 56,
    height: 56,
    label: 'OH⁻',
    tip: '碱在水中电离出 OH⁻，例如氢氧化钠 NaOH = Na⁺ + OH⁻。OH⁻ 是来自碱的“主角”之一。',
    color: C.cyan,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const hsH2O = hotspot({
    id: 'chem-micro-hs-h2o',
    name: '热点 · 水分子 H₂O',
    x: 726,
    y: 410,
    width: 56,
    height: 56,
    label: 'H₂O',
    tip: 'H⁺ 与 OH⁻ 结合生成 H₂O，这就是中和反应的实质：H⁺ + OH⁻ = H₂O。Na⁺ 与 Cl⁻ 留在溶液中没有反应。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });

  // 动态读数卡 + 再看一次按钮
  const replayBtn = chipBtn({
    id: 'chem-micro-replay',
    label: '再看一次',
    x: 666,
    y: 14,
    width: 150,
    height: 46,
    icon: 'refresh',
    tone: 'cyan',
    fontSize: 17,
    radius: 23,
  });
  const readout = group(
    [
      shape('roundRect', {
        id: 'chem-micro-readout-bg',
        name: '粒子动态读数底板',
        x: 0,
        y: 0,
        width: 840,
        height: 74,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      icon({
        id: 'chem-micro-readout-icon',
        name: '粒子读数图标',
        x: 18,
        y: 16,
        width: 42,
        height: 42,
        icon: 'sparkles',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 12,
      }),
      t({
        id: 'chem-micro-readout-text',
        name: '当前粒子动态文本',
        x: 72,
        y: 12,
        width: 584,
        height: 50,
        text: '当前粒子：{{chem_micro_part|点击图中粒子热点，查看它在反应中的角色}}',
        style: { fontSize: 21, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      replayBtn,
    ],
    { id: 'chem-micro-readout', name: '粒子动态读数卡', x: 90, y: 684, width: 840, height: 74 },
  );

  // 离子方程式与反应实质
  const eqCard = group(
    [
      shape('roundRect', {
        id: 'chem-micro-eq-bg',
        name: '离子方程式底板',
        x: 0,
        y: 0,
        width: 840,
        height: 144,
        radius: 24,
        fill: { type: 'linear', color: '#0F2B46', color2: '#0A1E33', angle: 150, opacity: 1 },
        stroke: { color: '#2C5876', width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: 'chem-micro-eq-icon',
        name: '离子方程式图标',
        x: 24,
        y: 18,
        width: 44,
        height: 44,
        icon: 'flask',
        color: C.amberBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B3D5C' },
        radius: 12,
      }),
      t({
        id: 'chem-micro-eq-title',
        name: '离子方程式标题',
        x: 82,
        y: 14,
        width: 420,
        height: 38,
        text: '离子方程式与反应实质',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-micro-eq-equation',
        name: '离子方程式 H⁺ + OH⁻ = H₂O',
        x: 24,
        y: 58,
        width: 380,
        height: 58,
        text: 'H⁺ + OH⁻ = H₂O',
        style: { fontFamily: FONT_EQ, fontSize: 38, fontWeight: 800, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'chem-micro-eq-note',
        name: '反应实质说明',
        x: 420,
        y: 48,
        width: 396,
        height: 92,
        text: '中和反应的实质：酸电离出的 H⁺ 与碱电离出的 OH⁻ 结合生成水分子；Na⁺、Cl⁻ 留在溶液中，反应前后数目不变。',
        style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'chem-micro-eq', name: '离子方程式卡片', x: 90, y: 772, width: 840, height: 144 },
  );

  // 宏观 / 微观 / 符号三重表征标签页
  const tabsNode = tabs({
    id: 'chem-micro-tabs',
    name: '三重表征标签页',
    x: 970,
    y: 196,
    width: 860,
    height: 420,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'chem-micro-tab-macro',
        label: '宏观表征',
        title: '宏观表征：看得见的颜色与温度',
        body:
          '· 氢氧化钠溶液无色，滴入 2~3 滴酚酞后变红；\n· 逐滴加入稀盐酸并振荡，红色逐渐变浅，最终恰好褪去；\n· 用手轻触容器外壁，能感到溶液温度略有升高，说明中和反应会放热。\n· 宏观现象：红色褪去、温度升高，恰好褪色即达到中和终点。',
        icon: 'eye',
      },
      {
        id: 'chem-micro-tab-micro',
        label: '微观表征',
        title: '微观表征：H⁺ 与 OH⁻ 的结合',
        body:
          '· NaOH 在水中电离出 Na⁺ 和 OH⁻，HCl 电离出 H⁺ 和 Cl⁻；\n· H⁺ 与 OH⁻ 结合生成水分子 H₂O；\n· Na⁺ 与 Cl⁻ 留在溶液中没有参与反应，是旁观离子。\n· 一句话记忆：中和反应的实质就是 H⁺ + OH⁻ = H₂O。',
        icon: 'sparkles',
      },
      {
        id: 'chem-micro-tab-symbol',
        label: '符号表征',
        title: '符号表征：化学方程式与离子方程式',
        body:
          '· 化学方程式：NaOH + HCl = NaCl + H₂O；\n· 离子方程式：H⁺ + OH⁻ = H₂O；\n· 中和反应：酸与碱作用生成盐和水的反应，属于复分解反应；\n· 书写要点：配平化学方程式，标明生成物状态，离子方程式要删去旁观离子。',
        icon: 'edit',
      },
    ],
    style: {
      accent: C.cyan,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E3F2F6',
      activeTabColor: C.cyanDeep,
      tabColor: C.body,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 27,
      tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 翻转卡片：中和反应会放热吗
  const heatFlip = flip({
    id: 'chem-micro-flip',
    name: '翻转卡 · 中和反应放热',
    x: 970,
    y: 636,
    width: 420,
    height: 290,
    radius: 24,
    titleSize: 26,
    bodySize: 19,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '中和反应会放热吗？',
      body: '把氢氧化钠溶液与稀盐酸混合，\n用手轻触容器外壁，\n会有什么感觉？点击翻面看看。',
      background: C.amberPale,
      color: C.ink,
      accent: C.amberDeep,
    },
    back: {
      title: '会放热！',
      body: '酸碱中和反应是放热反应，实验中溶液温度会略有升高；稀释浓硫酸时也要特别注意放热。',
      background: C.cyanDeep,
      color: C.onDark,
      accent: C.amberBright,
    },
  });
  hoverLift(heatFlip);

  // 右侧知识卡：三个关键点
  const keyCard = group(
    [
      shape('roundRect', {
        id: 'chem-micro-key-bg',
        name: '关键点卡片底板',
        x: 0,
        y: 0,
        width: 420,
        height: 290,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-micro-key-icon',
        name: '关键点图标',
        x: 24,
        y: 22,
        width: 46,
        height: 46,
        icon: 'target',
        color: C.rose,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.rosePale },
        radius: 13,
      }),
      t({
        id: 'chem-micro-key-title',
        name: '关键点标题',
        x: 84,
        y: 22,
        width: 300,
        height: 44,
        text: '三个关键点',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-micro-key-body',
        name: '关键点正文',
        x: 24,
        y: 84,
        width: 372,
        height: 190,
        text: '① 中和反应：酸 + 碱 → 盐 + 水。\n② 反应实质：H⁺ + OH⁻ = H₂O。\n③ 生成盐和水的反应不一定是中和反应，\n　 如 CO₂ + 2NaOH = Na₂CO₃ + H₂O。\n④ 离子方程式删去 Na⁺、Cl⁻ 等旁观离子。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
      }),
    ],
    { id: 'chem-micro-key', name: '三个关键点卡片', x: 1410, y: 636, width: 420, height: 290 },
  );

  const { prev, next } = navButtons('chem-micro');
  const footer = footerText('chem-micro-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    art,
    hsH,
    hsOH,
    hsH2O,
    readout,
    eqCard,
    tabsNode,
    heatFlip,
    keyCard,
    prev,
    next,
    num,
    footer,
  );

  // 交互
  interact(hsH, 'click', [act.setVar('chem_micro_part', 'H⁺（氢离子，来自酸的电离）')]);
  interact(hsOH, 'click', [act.setVar('chem_micro_part', 'OH⁻（氢氧根离子，来自碱的电离）')]);
  interact(hsH2O, 'click', [act.setVar('chem_micro_part', 'H₂O（水分子，由 H⁺ 与 OH⁻ 结合生成）')]);
  interact(replayBtn, 'click', [act.stop('chem-micro-art'), act.play('chem-micro-art', artClip.id)]);
  clickPop(hsH);
  clickPop(hsOH);
  clickPop(hsH2O);
  clickPop(replayBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(art, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  animate(hsH, 'zoomIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(hsOH, 'zoomIn', { startMode: 'delay', delay: 790, duration: 460 });
  animate(hsH2O, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(readout, 'riseIn', { startMode: 'delay', delay: 460, duration: 520 });
  animate(eqCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(tabsNode, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(heatFlip, 'card-flip', { startMode: 'delay', delay: 620, duration: 680 });
  animate(keyCard, 'riseIn', { startMode: 'delay', delay: 700, duration: 560 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script:
      '请同学们看左侧微观示意图：橙色圆球是酸电离出的 H⁺，青色圆球是碱电离出的 OH⁻，二者结合生成水分子 H₂O；而 Na⁺ 和 Cl⁻ 只是留在溶液里的旁观离子。请大家依次点击 H⁺、OH⁻、H₂O 三个热点，观察下方“当前粒子”的说明。再切换右侧三个标签页，从宏观、微观、符号三种视角重新认识同一个反应。最后点击翻转卡片，想一想中和反应为什么放热。',
    goal: '从宏观、微观、符号三重表征理解中和反应，掌握其实质 H⁺ + OH⁻ = H₂O，并能区分旁观离子。',
    points: [
      '宏观表征：酚酞由红变无色，溶液温度略有升高，恰好褪色即达到中和终点。',
      '微观表征：NaOH 电离出 Na⁺、OH⁻，HCl 电离出 H⁺、Cl⁻，H⁺ 与 OH⁻ 结合成 H₂O。',
      '符号表征：化学方程式 NaOH + HCl = NaCl + H₂O，离子方程式 H⁺ + OH⁻ = H₂O。',
      '易错辨析：CO₂ + 2NaOH = Na₂CO₃ + H₂O 虽然生成盐和水，但反应物中没有酸，不属于中和反应。',
    ],
    question: '在氢氧化钠与盐酸的反应中，Na⁺ 和 Cl⁻ 起什么作用？为什么说它们是旁观离子？',
    answer: 'Na⁺ 和 Cl⁻ 在反应前后没有发生变化，只是留在溶液中，没有参与生成水的反应，因此称为旁观离子；反应实质是 H⁺ 与 OH⁻ 结合成 H₂O。',
    operation: '点击三个粒子热点会写入变量 chem_micro_part 并更新“当前粒子”动态文本；点击「再看一次」会对示意图播放强调动画；切换标签页可对比宏观、微观、符号三重表征；点击翻转卡查看放热结论。',
    board: '中和反应实质：H⁺ + OH⁻ = H₂O　｜　旁观离子：Na⁺、Cl⁻',
    transition: '知道了实质，我们再用指示剂和 pH 把溶液的酸碱性“量化”出来，看看 pH 是怎样随滴加过程变化的。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 pH 与指示剂
function buildPhPage(): Page {
  const p = page(
    'chem-page-ph',
    'pH 与指示剂',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('chem-ph-kicker', '04 / pH 与指示剂 · MEASURE THE CHANGE');
  const title = pageTitle('chem-ph-title', 'pH 与指示剂：把“酸碱性”变成看得见的数');
  const sub = pageSub('chem-ph-sub', '拖动滑块改变溶液 pH，点击判断按钮看三档反馈；再读一读滴定曲线与 pH 色阶。', C.body, 1680);
  const num = pageNum('chem-ph-num', '05 / 10');

  // 左侧滑块控制卡
  const phSlider = slider({
    id: 'chem-ph-slider',
    name: '溶液 pH 滑块',
    x: 24,
    y: 64,
    width: 772,
    height: 108,
    label: '溶液 pH',
    min: 0,
    max: 14,
    step: 1,
    value: 7,
    unit: '',
    decimals: 1,
    showValue: true,
    variableName: 'chem_ph',
    syncFromVariable: true,
    trackColor: '#D5E8EE',
    fillColor: C.cyan,
    thumbColor: C.amber,
    textColor: C.ink,
    fontSize: 21,
  });
  const judgeBtn = chipBtn({
    id: 'chem-ph-judge',
    label: '判断酸碱性',
    x: 24,
    y: 234,
    width: 236,
    height: 50,
    icon: 'target',
    tone: 'cyan',
    fontSize: 19,
    radius: 25,
  });
  const resetBtn = chipBtn({
    id: 'chem-ph-reset',
    label: '重置 pH = 7',
    x: 272,
    y: 234,
    width: 176,
    height: 50,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 16,
    radius: 25,
  });
  const sliderCard = group(
    [
      shape('roundRect', {
        id: 'chem-ph-card-bg',
        name: 'pH 滑块卡底板',
        x: 0,
        y: 0,
        width: 820,
        height: 300,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-ph-card-icon',
        name: 'pH 滑块卡图标',
        x: 24,
        y: 14,
        width: 46,
        height: 46,
        icon: 'target',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({
        id: 'chem-ph-card-title',
        name: 'pH 滑块卡标题',
        x: 84,
        y: 14,
        width: 540,
        height: 44,
        text: '拖动滑块：调节溶液 pH（0 ~ 14）',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-ph-card-range',
        name: 'pH 取值范围',
        x: 640,
        y: 18,
        width: 156,
        height: 36,
        text: '0 ～ 14',
        style: { fontFamily: FONT_EQ, fontSize: 20, fontWeight: 700, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      phSlider,
      t({
        id: 'chem-ph-value',
        name: 'pH 动态读数',
        x: 24,
        y: 176,
        width: 772,
        height: 46,
        text: '溶液 pH = {{chem_ph}} ｜ 当前判断：{{chem_ph_label}}',
        style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      judgeBtn,
      resetBtn,
    ],
    { id: 'chem-ph-slider-card', name: 'pH 滑块控制卡', x: 90, y: 196, width: 820, height: 300 },
  );

  // 三档酸碱性反馈徽章（初始隐藏，由 branch 条件切换）
  const badgeSpecs = [
    {
      id: 'chem-ph-acid',
      name: '酸碱性反馈 · 酸性',
      bg: '#FCE3E3',
      border: '#EEB0B0',
      iconName: 'warning',
      iconColor: C.red,
      title: '酸性 · pH < 7',
      desc: '石蕊变红 · 酚酞无色',
      titleColor: '#B33A3A',
      descColor: '#8A3A3A',
      x: 462,
    },
    {
      id: 'chem-ph-neutral',
      name: '酸碱性反馈 · 中性',
      bg: C.greenPale,
      border: '#8ED9B8',
      iconName: 'check',
      iconColor: C.green,
      title: '中性 · pH = 7',
      desc: '石蕊仍紫 · 酚酞无色',
      titleColor: C.greenDark,
      descColor: '#2F6B52',
      x: 462,
    },
    {
      id: 'chem-ph-base',
      name: '酸碱性反馈 · 碱性',
      bg: '#E3ECFB',
      border: '#A9C2EC',
      iconName: 'flask',
      iconColor: '#2F6FC2',
      title: '碱性 · pH > 7',
      desc: '石蕊变蓝 · 酚酞变红',
      titleColor: '#2459A8',
      descColor: '#2A4D86',
      x: 462,
    },
  ] as const;
  const badges = badgeSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '反馈徽章底板',
          x: 0,
          y: 0,
          width: 334,
          height: 58,
          radius: 18,
          fill: { type: 'solid', color: spec.bg },
          stroke: { color: spec.border, width: 1.5 },
        }),
        icon({
          id: `${spec.id}-icon`,
          name: '反馈徽章图标',
          x: 10,
          y: 12,
          width: 34,
          height: 34,
          icon: spec.iconName,
          color: spec.iconColor,
          strokeWidth: 2.3,
        }),
        t({
          id: `${spec.id}-title`,
          name: '反馈徽章标题',
          x: 52,
          y: 4,
          width: 274,
          height: 26,
          text: spec.title,
          style: { fontSize: 17, fontWeight: 800, color: spec.titleColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${spec.id}-desc`,
          name: '反馈徽章说明',
          x: 52,
          y: 30,
          width: 274,
          height: 24,
          text: spec.desc,
          style: { fontSize: 13.5, fontWeight: 500, color: spec.descColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: spec.id, name: `${spec.name}（初始隐藏）`, x: spec.x, y: 230, width: 334, height: 58, visible: false },
    ),
  );
  const [acidBadge, neutralBadge, baseBadge] = badges;

  // pH 色阶 SVG 素材与热点
  const phArt = img({
    id: 'chem-ph-art',
    name: 'pH 色阶 SVG 图',
    alt: 'pH 色阶图：0 到 14 从红色逐渐过渡到紫色，pH 小于 7 为酸性，pH 等于 7 为中性，pH 大于 7 为碱性，并标注石蕊与酚酞的变色情况',
    x: 90,
    y: 514,
    width: 820,
    height: 274,
    assetId: 'chem-asset-phscale',
    fit: 'contain',
    radius: 20,
    border: { color: '#FFFFFF', width: 0 },
    shadow: cardShadow,
  });
  const hsAcid = hotspot({
    id: 'chem-ph-hs-acid',
    name: '热点 · 酸性区',
    x: 262,
    y: 568,
    width: 56,
    height: 56,
    label: '酸性区',
    tip: 'pH < 7 的溶液呈酸性：紫色石蕊变红，无色酚酞不变色。pH 越小，酸性越强。',
    color: C.red,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 280,
  });
  const hsBase = hotspot({
    id: 'chem-ph-hs-base',
    name: '热点 · 碱性区',
    x: 682,
    y: 568,
    width: 56,
    height: 56,
    label: '碱性区',
    tip: 'pH > 7 的溶液呈碱性：紫色石蕊变蓝，无色酚酞变红。pH 越大，碱性越强。',
    color: '#3B74CE',
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 280,
  });
  const caption = t({
    id: 'chem-ph-caption',
    name: '滴定曲线读图提示',
    x: 90,
    y: 798,
    width: 820,
    height: 34,
    text: '读图提示：横轴为加入稀盐酸的体积（mL）；加入约 10 mL 时，pH 从约 12 骤降到 2 附近。',
    style: { fontSize: 18, fontWeight: 600, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const note = t({
    id: 'chem-ph-note',
    name: 'pH 规律补充说明',
    x: 90,
    y: 838,
    width: 820,
    height: 86,
    text: '实验条件（示例数据）：10 mL 0.1 mol/L NaOH 溶液，逐滴加入 0.1 mol/L 稀盐酸。\npH 越小酸性越强，pH 越大碱性越强；酚酞只有遇到碱性溶液才变红。\n使用提示：用玻璃棒蘸取待测液滴在 pH 试纸上，再与标准比色卡对照。',
    style: { fontSize: 16.5, fontWeight: 400, color: C.muted, lineHeight: 1.55, wrap: true },
  });

  // 右上滴定 pH 曲线
  const phChart = chart({
    id: 'chem-ph-chart',
    name: '滴定过程 pH 变化折线图',
    x: 950,
    y: 196,
    width: 880,
    height: 430,
    chartType: 'line',
    title: '滴加稀盐酸时溶液 pH 的变化（示例数据）',
    categories: ['0', '2', '4', '6', '8', '10', '12', '14'],
    series: [{ name: '溶液 pH', values: [13.0, 12.9, 12.7, 12.4, 12.0, 7.0, 2.2, 1.9], color: C.cyan }],
    options: {
      palette: [C.cyan, C.amber, C.rose],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 14,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#A9C6D4',
      gridColor: '#E4F0F4',
      background: C.card,
      radius: 24,
      padding: 24,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右下翻转卡：滴定曲线突跳解释
  const curveFlip = flip({
    id: 'chem-ph-flip',
    name: '翻转卡 · 滴定曲线突跳',
    x: 950,
    y: 636,
    width: 420,
    height: 290,
    radius: 24,
    titleSize: 25,
    bodySize: 18.5,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '曲线为什么会“突跳”？',
      body: '向 NaOH 溶液中逐滴加入盐酸，\npH 为什么先缓慢下降，\n再突然降到 2 附近？\n点击翻面看解释。',
      background: C.amberPale,
      color: C.ink,
      accent: C.amberDeep,
    },
    back: {
      title: '恰好完全反应的那一刻',
      body: '盐酸加入约 10 mL 时，NaOH 恰好被完全中和，pH 从约 12 骤降到 2 附近；再滴加盐酸，溶液显酸性。酚酞红色恰好褪去时就是中和终点。',
      background: C.cyanDeep,
      color: C.onDark,
      accent: C.amberBright,
    },
  });
  hoverLift(curveFlip);

  // 右下常用指示剂卡片
  const indicatorCard = group(
    [
      shape('roundRect', {
        id: 'chem-ph-indicator-bg',
        name: '常用指示剂卡片底板',
        x: 0,
        y: 0,
        width: 440,
        height: 290,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-ph-indicator-icon',
        name: '指示剂图标',
        x: 22,
        y: 20,
        width: 44,
        height: 44,
        icon: 'flask',
        color: C.rose,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.rosePale },
        radius: 12,
      }),
      t({
        id: 'chem-ph-indicator-title',
        name: '指示剂卡片标题',
        x: 80,
        y: 18,
        width: 330,
        height: 42,
        text: '两种常用指示剂',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-ph-indicator-body',
        name: '指示剂变色规律',
        x: 24,
        y: 72,
        width: 392,
        height: 152,
        text: '无色酚酞：遇酸、中性不变色，遇碱变红色。\n紫色石蕊：遇酸变红色，中性仍为紫色，遇碱变蓝色。\n口诀：石蕊酸红碱蓝，酚酞遇碱变红。\n酚酞遇碱才变红（pH 约为 8.2~10.0）。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: 'chem-ph-indicator-focus',
        name: '当前查看动态文本',
        x: 24,
        y: 232,
        width: 392,
        height: 40,
        text: '当前查看：{{chem_ph_focus|点击 pH 色阶上的热点}}',
        style: { fontSize: 17, fontWeight: 600, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-ph-indicator', name: '常用指示剂卡片', x: 1390, y: 636, width: 440, height: 290 },
  );

  const { prev, next } = navButtons('chem-ph');
  const footer = footerText('chem-ph-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    sliderCard,
    acidBadge,
    neutralBadge,
    baseBadge,
    phArt,
    hsAcid,
    hsBase,
    caption,
    note,
    phChart,
    curveFlip,
    indicatorCard,
    prev,
    next,
    num,
    footer,
  );

  // 交互：判断按钮使用嵌套 branch 分三档反馈；重置按钮恢复 pH = 7
  interact(judgeBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.branch(
      when('chem_ph', 'lt', '7'),
      [
        act.setVar('chem_ph_label', '酸性'),
        act.hide('chem-ph-neutral', 'fade'),
        act.hide('chem-ph-base', 'fade'),
        act.show('chem-ph-acid', 'pop'),
      ],
      [
        act.branch(
          when('chem_ph', 'gt', '7'),
          [
            act.setVar('chem_ph_label', '碱性'),
            act.hide('chem-ph-acid', 'fade'),
            act.hide('chem-ph-neutral', 'fade'),
            act.show('chem-ph-base', 'pop'),
          ],
          [
            act.setVar('chem_ph_label', '中性'),
            act.hide('chem-ph-acid', 'fade'),
            act.hide('chem-ph-base', 'fade'),
            act.show('chem-ph-neutral', 'pop'),
          ],
        ),
      ],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('chem_ph', '7'),
    act.setVar('chem_ph_label', '中性'),
    act.hide('chem-ph-acid', 'fade'),
    act.hide('chem-ph-base', 'fade'),
    act.show('chem-ph-neutral', 'fade'),
  ]);
  interact(hsAcid, 'click', [act.setVar('chem_ph_focus', '酸性区（pH 0~6）')]);
  interact(hsBase, 'click', [act.setVar('chem_ph_focus', '碱性区（pH 8~14）')]);
  clickPop(judgeBtn);
  clickPop(resetBtn);
  clickPop(hsAcid);
  clickPop(hsBase);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(sliderCard, 'riseIn', { startMode: 'delay', delay: 200, duration: 540 });
  animate(phArt, 'fadeIn', { startMode: 'delay', delay: 340, duration: 560 });
  animate(hsAcid, 'zoomIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(hsBase, 'zoomIn', { startMode: 'delay', delay: 960, duration: 460 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(note, 'fadeIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(phChart, 'chartReveal', { startMode: 'delay', delay: 380, duration: 1100 });
  animate(curveFlip, 'card-flip', { startMode: 'delay', delay: 560, duration: 680 });
  animate(indicatorCard, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 940, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 5,
    script:
      '先请一位同学拖动左侧滑块，把溶液 pH 在 0 到 14 之间来回调节，观察上方动态读数。然后点击「判断酸碱性」：pH 小于 7 显示酸性——石蕊变红、酚酞无色；pH 等于 7 显示中性；pH 大于 7 显示碱性——石蕊变蓝、酚酞变红。再点击 pH 色阶上的「酸性区」「碱性区」热点，复习变色规律。右侧折线图是向 10 mL 0.1 mol/L NaOH 溶液中滴加 0.1 mol/L 稀盐酸的 pH 变化示例数据：加入约 10 mL 时恰好完全反应，pH 从约 12 骤降到 2 附近，这正是滴定终点。',
    goal: '建立 pH 与溶液酸碱性的定量联系，掌握酚酞、石蕊的变色规律，并能读懂中和滴定过程的 pH 变化曲线。',
    points: [
      'pH 是表示溶液酸碱度的数值：pH < 7 呈酸性，pH = 7 呈中性，pH > 7 呈碱性。',
      '酚酞遇酸、中性不变色，遇碱变红；紫色石蕊遇酸变红、中性仍紫、遇碱变蓝。',
      '滴定曲线在恰好完全反应时出现突跳：本示例中滴入约 10 mL 稀盐酸时 pH 从约 12 骤降到 2 附近。',
      'pH 试纸使用时要与标准比色卡对照，不能先将试纸润湿，也不能把试纸直接浸入待测液。',
    ],
    question: '某同学测得某溶液 pH = 9，该溶液呈什么性？滴入酚酞会怎样变色？',
    answer: 'pH = 9 大于 7，溶液呈碱性；滴入无色酚酞后溶液变红。',
    operation: '拖动滑块会同步变量 chem_ph 并实时更新动态文本；点击「判断酸碱性」触发 branch 条件分支，按 < 7、= 7、> 7 三档显示对应徽章并更新 chem_ph_label；点击「重置 pH = 7」恢复初始状态；点击色阶热点写入 chem_ph_focus；翻转卡可查看曲线突跳原因。',
    board: 'pH < 7 酸性（石蕊红、酚酞无）｜ pH = 7 中性 ｜ pH > 7 碱性（石蕊蓝、酚酞红）',
    transition: '掌握了 pH 与指示剂，我们就能解释生产生活中的中和反应了。接下来把用途和原理连起来，并补全化学方程式。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 中和反应的应用
function buildAppPage(): Page {
  const p = page(
    'chem-page-app',
    '中和反应的应用',
    { type: 'gradient', color: '#F4FAFC', color2: '#E3F2F6', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('chem-app-kicker', '05 / 中和反应的应用 · APPLY');
  const title = pageTitle('chem-app-title', '中和反应的应用：从胃药到土壤改良');
  const sub = pageSub('chem-app-sub', '连线配对用途与原理，补全化学方程式与离子方程式，再读一读常见实例表。', C.body, 1660);
  const num = pageNum('chem-app-num', '06 / 10');

  // 左侧：用途与原理连线配对
  const matchNode = matching({
    id: 'chem-app-match',
    name: '中和反应用途与原理连线配对',
    x: 90,
    y: 196,
    width: 760,
    height: 540,
    prompt: '连线配对：把应用场景与对应的原理连起来',
    leftTitle: '应用场景',
    rightTitle: '原理',
    pairs: [
      { id: 'chem-app-pair-1', left: '胃酸过多服胃药', right: '氢氧化铝中和胃酸中的盐酸' },
      { id: 'chem-app-pair-2', left: '改良酸性土壤', right: '熟石灰中和土壤中的酸性物质' },
      { id: 'chem-app-pair-3', left: '处理印染废水', right: '氢氧化钠中和废水中的酸' },
      { id: 'chem-app-pair-4', left: '蚊虫叮咬涂肥皂水', right: '弱碱中和蚁酸，减轻痛痒' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'chem_match',
    explanation: '中和反应在生活与生产中应用广泛：胃药中和胃酸、熟石灰改良酸性土壤、用碱处理酸性废水、肥皂水减轻蚁酸刺激，都是利用酸与碱反应生成盐和水。',
    correctText: '配对全部正确！',
    wrongText: '有配对不正确，再想一想每种场景里谁显酸性、谁显碱性。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.cyanPale,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.cyan,
      fontSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 左下方：易错提醒与书写小贴士
  const tipBtn = chipBtn({
    id: 'chem-app-tip-btn',
    label: '易错提醒',
    x: 90,
    y: 756,
    width: 300,
    height: 56,
    icon: 'warning',
    tone: 'amber',
    fontSize: 19,
    radius: 28,
  });
  const writeBtn = chipBtn({
    id: 'chem-app-write-btn',
    label: '书写小贴士（悬停查看）',
    x: 410,
    y: 756,
    width: 320,
    height: 56,
    icon: 'edit',
    tone: 'plain',
    fontSize: 17,
    radius: 28,
  });
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'chem-app-tip-bg',
        name: '易错提醒底板',
        x: 0,
        y: 0,
        width: 760,
        height: 104,
        radius: 22,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
      }),
      icon({ id: 'chem-app-tip-icon', name: '易错提醒图标', x: 18, y: 14, width: 40, height: 40, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1 }),
      t({
        id: 'chem-app-tip-title',
        name: '易错提醒标题',
        x: 70,
        y: 10,
        width: 300,
        height: 34,
        text: '易错提醒',
        style: { fontSize: 21, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-app-tip-body',
        name: '易错提醒正文',
        x: 70,
        y: 44,
        width: 668,
        height: 54,
        text: '中和反应必须是酸与碱作用生成盐和水。CO₂ + 2NaOH = Na₂CO₃ + H₂O 虽然生成盐和水，但反应物中没有酸，不属于中和反应，判断时先看反应物。',
        style: { fontSize: 16.5, fontWeight: 400, color: '#5B430B', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-app-tip', name: '易错提醒卡片（初始隐藏）', x: 90, y: 824, width: 760, height: 104, visible: false },
  );
  const hintCard = group(
    [
      shape('roundRect', {
        id: 'chem-app-hint-bg',
        name: '书写小贴士底板',
        x: 0,
        y: 0,
        width: 760,
        height: 104,
        radius: 22,
        fill: { type: 'solid', color: '#E8F6FA' },
        stroke: { color: '#A9DDE6', width: 2 },
      }),
      icon({ id: 'chem-app-hint-icon', name: '书写小贴士图标', x: 18, y: 14, width: 40, height: 40, icon: 'edit', color: C.cyan, strokeWidth: 2.1 }),
      t({
        id: 'chem-app-hint-title',
        name: '书写小贴士标题',
        x: 70,
        y: 10,
        width: 300,
        height: 34,
        text: '书写小贴士',
        style: { fontSize: 21, fontWeight: 800, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-app-hint-body',
        name: '书写小贴士正文',
        x: 70,
        y: 44,
        width: 668,
        height: 54,
        text: '化学方程式要配平并注明气体、沉淀符号；离子方程式只保留实际参加反应的离子，删去 Na⁺、Cl⁻ 等旁观离子，还要注意反应条件与配平。',
        style: { fontSize: 16.5, fontWeight: 400, color: C.cyanDeep, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-app-hint', name: '书写小贴士卡片（初始隐藏）', x: 90, y: 824, width: 760, height: 104, visible: false },
  );

  // 右上：化学方程式与离子方程式填空
  const fillNode = fillBlank({
    id: 'chem-app-fill',
    name: '中和反应方程式填空',
    x: 880,
    y: 196,
    width: 950,
    height: 450,
    prefix: '方程式书写 · 填空',
    question: '补全下列中和反应的化学方程式与离子方程式：',
    blanks: [
      { id: 'chem-app-blank-1', label: '① NaOH + HCl = NaCl + ____', placeholder: '如：H₂O', answers: ['H₂O', 'H2O', 'h2o', 'h₂o'], width: 180 },
      { id: 'chem-app-blank-2', label: '② H⁺ + OH⁻ = ____', placeholder: '如：H₂O', answers: ['H₂O', 'H2O', 'h2o', 'h₂o'], width: 160 },
      { id: 'chem-app-blank-3', label: '③ Ca(OH)₂ + 2HCl = CaCl₂ + ____', placeholder: '如：2H₂O', answers: ['2H₂O', '2H2O', '2h2o', '2h₂o'], width: 200 },
    ],
    explanation: '中和反应的规律：酸 + 碱 → 盐 + 水。NaOH 与 HCl 生成 NaCl 和 H₂O；Ca(OH)₂ 与 2HCl 生成 CaCl₂ 和 2H₂O；离子方程式为 H⁺ + OH⁻ = H₂O。',
    correctText: '全部填对！方程式书写很规范。',
    wrongText: '还有空没填对，检查生成物是否配平、化学式是否写对。',
    variableName: 'chem_fill',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F3F9FB',
      inputBorder: '#BBD8E2',
      focusColor: C.cyan,
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const tableCaption = t({
    id: 'chem-app-table-caption',
    name: '实例表格说明',
    x: 880,
    y: 652,
    width: 950,
    height: 26,
    text: '常见中和反应实例（示例数据）：应用场景 · 涉及的酸 · 使用的碱 · 生成物',
    style: { fontSize: 17, fontWeight: 700, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tableNode = table({
    id: 'chem-app-table',
    name: '常见中和反应实例表格',
    x: 880,
    y: 682,
    width: 950,
    height: 244,
    columns: ['应用场景', '涉及的酸', '使用的碱', '生成物'],
    rows: [
      ['胃酸过多', '盐酸 HCl', '氢氧化铝 Al(OH)₃', 'AlCl₃、H₂O'],
      ['改良酸性土壤', '土壤中的酸性物质', '熟石灰 Ca(OH)₂', '钙盐、H₂O'],
      ['处理印染废水', '废水中的酸性物质', '氢氧化钠、石灰乳', '钠盐或钙盐、H₂O'],
      ['中和实验室废液', '残留的酸（如 HCl）', '氢氧化钠 NaOH', 'NaCl、H₂O'],
    ],
    columnWeights: [1.1, 1.2, 1.55, 1.35],
    style: {
      headerBg: C.cyanDeep,
      headerColor: '#FFFFFF',
      rowBg: '#FFFFFF',
      altRowBg: '#F0F8FB',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 16.5,
      headerFontSize: 16.5,
      paddingX: 12,
      rowHeight: 40,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const { prev, next } = navButtons('chem-app');
  const footer = footerText('chem-app-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    matchNode,
    tipBtn,
    writeBtn,
    tipCard,
    hintCard,
    fillNode,
    tableCaption,
    tableNode,
    prev,
    next,
    num,
    footer,
  );

  // 交互
  interact(tipBtn, 'click', [act.toggle('chem-app-tip', 'rise')]);
  interact(writeBtn, 'hoverEnter', [act.hide('chem-app-tip', 'fade'), act.show('chem-app-hint', 'fade')]);
  interact(writeBtn, 'hoverLeave', [act.hide('chem-app-hint', 'fade')]);
  clickPop(tipBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(matchNode, 'zoomIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(writeBtn, 'riseIn', { startMode: 'withPrev', delay: 50, duration: 480 });
  animate(fillNode, 'fadeIn', { startMode: 'delay', delay: 280, duration: 560 });
  animate(tableCaption, 'fadeIn', { startMode: 'delay', delay: 560, duration: 440 });
  animate(tableNode, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script:
      '先请一位同学上台完成左侧连线配对：胃酸过多服胃药——氢氧化铝中和胃酸中的盐酸；改良酸性土壤——熟石灰中和土壤中的酸性物质；处理印染废水——氢氧化钠中和废水中的酸；蚊虫叮咬涂肥皂水——弱碱中和蚁酸。配对后系统会给出解析。接着在右侧补全三个方程式：NaOH + HCl = NaCl + H₂O、H⁺ + OH⁻ = H₂O、Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O，点击提交检查。最后读一读下方实例表格，把场景、酸、碱和生成物对应起来。',
    goal: '能用中和反应的原理解释生活与生产中的常见现象，并能正确书写中和反应的化学方程式与离子方程式。',
    points: [
      '胃药中的氢氧化铝（或氢氧化镁）与胃酸中的盐酸发生中和反应，缓解胃酸过多。',
      '熟石灰显碱性，可用于改良酸性土壤；氢氧化钠、石灰乳可用于处理酸性印染废水。',
      '中和反应通式：酸 + 碱 → 盐 + 水；离子方程式：H⁺ + OH⁻ = H₂O。',
      '易错点：生成盐和水的反应不一定是中和反应，例如 CO₂ 与 NaOH 的反应。',
    ],
    question: '为什么不能用氢氧化钠直接治疗胃酸过多？',
    answer: '氢氧化钠是强碱，腐蚀性强，对人体组织有强烈刺激和腐蚀作用，不能内服；胃药常用碱性较弱的氢氧化铝或氢氧化镁。',
    operation: '点击配对组件左右两侧即可连线并提交检查；填空题输入 H₂O 或 H2O 均可判对；点击「易错提醒」切换隐藏提示卡；将鼠标移到「书写小贴士」上会显示书写规范；底部按钮翻页。',
    board: '酸 + 碱 → 盐 + 水　｜　H⁺ + OH⁻ = H₂O',
    transition: '应用里反复出现“盐”这个字。盐有哪些性质？复分解反应要满足什么条件？我们再到第 7 页排一排实验操作、辨一辨常见的盐。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 盐与复分解反应
function buildSaltPage(): Page {
  const p = page(
    'chem-page-salt',
    '盐与复分解反应',
    { type: 'gradient', color: '#F5FAFD', color2: '#E4F1F6', angle: 158 },
    { type: 'cube', duration: 600, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('chem-salt-kicker', '06 / 盐与复分解反应 · ORDER THE STEPS');
  const title = pageTitle('chem-salt-title', '盐与复分解反应：把实验操作按顺序排好');
  const sub = pageSub('chem-salt-sub', '拖拽排序实验操作，切换标签认识常见盐，再用一道选择题检验理解。', C.body, 1660);
  const num = pageNum('chem-salt-num', '07 / 10');

  // 左侧：实验操作拖拽排序
  const sortNode = sortable({
    id: 'chem-salt-sort',
    name: '中和实验操作拖拽排序',
    x: 90,
    y: 196,
    width: 760,
    height: 560,
    prompt: '拖拽排序：把“氢氧化钠与盐酸中和实验”的操作按正确顺序排好。',
    items: [
      { id: 'chem-salt-sort-1', text: '检查装置与仪器，佩戴护目镜' },
      { id: 'chem-salt-sort-2', text: '取 10 mL NaOH 溶液于烧杯中' },
      { id: 'chem-salt-sort-3', text: '滴入 2~3 滴酚酞溶液，溶液变红' },
      { id: 'chem-salt-sort-4', text: '用胶头滴管逐滴加入稀盐酸并振荡' },
      { id: 'chem-salt-sort-5', text: '红色恰好褪去时停止滴加，记录现象' },
    ],
    correctOrder: ['chem-salt-sort-1', 'chem-salt-sort-2', 'chem-salt-sort-3', 'chem-salt-sort-4', 'chem-salt-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'chem_sort',
    explanation: '正确顺序：检查仪器 → 取碱 → 滴酚酞 → 逐滴加酸并振荡 → 红色恰好褪去记录现象。先加酚酞是为了用颜色变化判断反应是否恰好完成，属于视觉上的“指示剂”。',
    correctText: '排序正确！实验操作一气呵成。',
    wrongText: '顺序还不对，想想哪一步应该最先做、哪一步用来判断终点。',
    style: {
      promptColor: C.ink,
      itemBg: '#F6FBFD',
      itemBorder: '#BBD8E2',
      itemTextColor: C.ink,
      activeBg: C.cyanPale,
      activeBorder: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.cyan,
      fontSize: 20,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左下：复分解反应知识卡与热点
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'chem-salt-tip-bg',
        name: '复分解反应卡片底板',
        x: 0,
        y: 0,
        width: 760,
        height: 152,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-salt-tip-icon',
        name: '复分解反应图标',
        x: 24,
        y: 18,
        width: 44,
        height: 44,
        icon: 'layers',
        color: C.amberDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.amberPale },
        radius: 12,
      }),
      t({
        id: 'chem-salt-tip-title',
        name: '复分解反应标题',
        x: 80,
        y: 16,
        width: 480,
        height: 42,
        text: '复分解反应与中和反应',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-salt-tip-body',
        name: '复分解反应正文',
        x: 28,
        y: 60,
        width: 590,
        height: 86,
        text: '两种化合物互相交换成分，生成另外两种化合物的反应叫复分解反应。生成物中有沉淀、气体或水时才能发生；中和反应属于复分解反应，如 HCl + NaOH = NaCl + H₂O 生成水，所以能发生。',
        style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-salt-tip', name: '复分解反应知识卡', x: 90, y: 772, width: 760, height: 152 },
  );
  const saltHotspot = hotspot({
    id: 'chem-salt-hs',
    name: '热点 · 复分解反应条件',
    x: 740,
    y: 792,
    width: 56,
    height: 56,
    label: '复分解反应',
    tip: '复分解反应发生的条件：生成物中有沉淀、气体或水。例如中和反应生成水，所以酸碱之间通常能发生复分解反应。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  // 右上：常见盐的性质标签页
  const saltTabs = tabs({
    id: 'chem-salt-tabs',
    name: '常见盐的性质标签页',
    x: 880,
    y: 196,
    width: 950,
    height: 330,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'chem-salt-tab-nacl',
        label: '氯化钠 NaCl',
        title: '氯化钠 NaCl · 食盐的主要成分',
        body:
          '· 白色固体，易溶于水，水溶液呈中性；\n· 用途：调味、配制 0.9% 生理盐水、工业原料；\n· 注意：NaCl 由 Na⁺ 和 Cl⁻ 构成，可用作融雪剂，但大量使用会影响土壤与水体。',
        icon: 'grid',
      },
      {
        id: 'chem-salt-tab-na2co3',
        label: '碳酸钠 Na₂CO₃',
        title: '碳酸钠 Na₂CO₃ · 纯碱、苏打',
        body:
          '· 白色粉末，易溶于水，水溶液呈碱性；\n· 用途：玻璃、造纸、纺织、洗涤剂；\n· 注意：Na₂CO₃ 是盐，但它的水溶液显碱性，能使酚酞变红。',
        icon: 'flask',
      },
      {
        id: 'chem-salt-tab-nahco3',
        label: '碳酸氢钠 NaHCO₃',
        title: '碳酸氢钠 NaHCO₃ · 小苏打',
        body:
          '· 白色细小晶体，能溶于水；\n· 用途：发酵粉、治疗胃酸过多、灭火器；\n· 注意：受热易分解：2NaHCO₃ △ Na₂CO₃ + H₂O + CO₂↑。',
        icon: 'lightbulb',
      },
    ],
    style: {
      accent: C.cyan,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E3F2F6',
      activeTabColor: C.cyanDeep,
      tabColor: C.body,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 18.5,
      titleSize: 25,
      tabSize: 18.5,
    },
    shadow: cardShadow,
  });

  // 右下：即时判断选择题
  const saltQuiz = quiz({
    id: 'chem-salt-quiz',
    name: '盐的性质即时选择题',
    x: 880,
    y: 544,
    width: 950,
    height: 380,
    prefix: '即时判断 · 盐的性质',
    question: '下列关于盐的说法中，正确的是？',
    options: [
      { id: 'chem-salt-opt-a', text: '盐的溶液一定呈中性', correct: false },
      { id: 'chem-salt-opt-b', text: '碳酸钠俗称纯碱，其水溶液呈碱性', correct: true },
      { id: 'chem-salt-opt-c', text: '生成盐和水的反应一定是中和反应', correct: false },
      { id: 'chem-salt-opt-d', text: '碳酸氢钠俗称苏打，可用于治疗胃酸过多', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_salt_quiz',
    explanation: '碳酸钠俗称纯碱、苏打，其水溶液呈碱性；盐的溶液不一定呈中性；生成盐和水的反应不一定是中和反应；碳酸氢钠俗称小苏打。',
    correctText: '回答正确！碳酸钠溶液显碱性。',
    wrongText: '再想一想：盐的溶液一定中性吗？纯碱是哪种盐？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F3F9FB',
      optionHoverBg: '#E3F2F6',
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 24,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const { prev, next } = navButtons('chem-salt');
  const footer = footerText('chem-salt-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(p, kicker, title, sub, sortNode, saltHotspot, tipCard, saltTabs, saltQuiz, prev, next, num, footer);

  // 交互
  interact(saltHotspot, 'click', [act.setVar('chem_salt_focus', '复分解反应的发生条件')]);
  clickPop(saltHotspot);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 520 });
  animate(saltHotspot, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(saltTabs, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  animate(saltQuiz, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script:
      '请一位同学上台拖动左侧五个操作卡片，把它们按正确顺序排好：检查装置与仪器 → 取 10 mL NaOH 溶液 → 滴入酚酞溶液变红 → 用胶头滴管逐滴加入稀盐酸并振荡 → 红色恰好褪去时停止滴加并记录。排好后点击检查，系统会给出反馈。接着切换右侧三个标签页，认识氯化钠、碳酸钠和碳酸氢钠三种常见的盐，特别注意：碳酸钠是盐，但它的水溶液显碱性。最后完成下方选择题，并点击知识卡上的热点复习复分解反应发生的条件。',
    goal: '明确中和实验的操作顺序，认识常见盐的性质与用途，理解复分解反应发生的条件。',
    points: [
      '中和实验顺序：检查仪器 → 取碱 → 滴酚酞 → 逐滴加酸并振荡 → 红色恰好褪去记录现象。',
      '氯化钠 NaCl 水溶液呈中性；碳酸钠 Na₂CO₃ 俗称纯碱、苏打，水溶液呈碱性；碳酸氢钠 NaHCO₃ 俗称小苏打。',
      '复分解反应：两种化合物互相交换成分，生成另外两种化合物；生成物中有沉淀、气体或水时才能发生。',
      '中和反应属于复分解反应，因为生成了水。',
    ],
    question: '碳酸钠俗称“纯碱”，它是碱吗？为什么它的水溶液能使酚酞变红？',
    answer: '碳酸钠属于盐，不属于碱；但它的水溶液显碱性，能使无色酚酞变红，所以俗称“纯碱”。',
    operation: '拖拽排序后点击检查，结果写入变量 chem_sort；切换标签页可查看三种盐的性质；选择题会即时判题并写入 chem_salt_quiz；点击「复分解反应」热点可查看发生条件。',
    board: '复分解反应条件：生成物有沉淀 / 气体 / 水　｜　中和反应属于复分解反应',
    transition: '学了这么多，是时候检验一下了。请翻到下一页，限时完成三道随堂检测题。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 随堂检测
function buildQuizPage(): Page {
  const p = page(
    'chem-page-quiz',
    '随堂检测',
    { type: 'gradient', color: '#F5F9FC', color2: '#E6F0F6', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('chem-quiz-kicker', '07 / 随堂检测 · CHECK YOURSELF');
  const title = pageTitle('chem-quiz-title', '随堂检测：三道题检验你的理解', C.ink, 1480);
  const sub = pageSub('chem-quiz-sub', '两道选择题、一道填空题，限时 60 秒完成；点击「统计结果」查看条件反馈，再点「查看解析」核对答案。', C.body, 1680);
  const num = pageNum('chem-quiz-num', '08 / 10');

  // 第 1 题：酚酞颜色变化
  const q1 = quiz({
    id: 'chem-quiz-q1',
    name: '随堂检测第 1 题 · 酚酞颜色变化',
    x: 90,
    y: 196,
    width: 820,
    height: 356,
    prefix: '随堂检测 · 第 1 题（选择题）',
    question: '向滴有酚酞的氢氧化钠溶液中逐滴加入稀盐酸，溶液颜色如何变化？',
    options: [
      { id: 'chem-quiz-q1-a', text: '由无色变红色', correct: false },
      { id: 'chem-quiz-q1-b', text: '由红色变无色', correct: true },
      { id: 'chem-quiz-q1-c', text: '始终为红色', correct: false },
      { id: 'chem-quiz-q1-d', text: '由红色变蓝色', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_q1',
    explanation: '酚酞遇碱变红；逐滴加入盐酸，NaOH 被中和，碱性减弱至中性，溶液由红色恰好变为无色。',
    correctText: '答对了！红色恰好褪去。',
    wrongText: '想一想：酚酞在碱性和中性溶液中分别是什么颜色？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F3F9FB',
      optionHoverBg: '#E3F2F6',
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 23,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 第 2 题：中和反应的实质
  const q2 = quiz({
    id: 'chem-quiz-q2',
    name: '随堂检测第 2 题 · 中和反应的说法',
    x: 90,
    y: 568,
    width: 820,
    height: 356,
    prefix: '随堂检测 · 第 2 题（选择题）',
    question: '下列关于中和反应的说法中，正确的是？',
    options: [
      { id: 'chem-quiz-q2-a', text: '中和反应都会生成沉淀', correct: false },
      { id: 'chem-quiz-q2-b', text: '中和反应的实质是 H⁺ 与 OH⁻ 结合生成 H₂O', correct: true },
      { id: 'chem-quiz-q2-c', text: '生成盐和水的反应一定是中和反应', correct: false },
      { id: 'chem-quiz-q2-d', text: '中和反应需要加热才能进行', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_q2',
    explanation: '中和反应的实质是 H⁺ 与 OH⁻ 结合生成 H₂O；中和反应通常放热、不需要加热；生成盐和水的反应不一定是中和反应，例如 CO₂ + 2NaOH = Na₂CO₃ + H₂O。',
    correctText: '答对了！抓住“H⁺ + OH⁻ = H₂O”这个实质。',
    wrongText: '再想想：中和反应需要加热吗？生成盐和水就一定是中和反应吗？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F3F9FB',
      optionHoverBg: '#E3F2F6',
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18,
      questionSize: 23,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 第 3 题：方程式填空
  const fillNode = fillBlank({
    id: 'chem-quiz-fill',
    name: '随堂检测第 3 题 · 方程式填空',
    x: 940,
    y: 196,
    width: 890,
    height: 330,
    prefix: '随堂检测 · 第 3 题（填空）',
    question: '补全中和反应的化学方程式与离子方程式：',
    blanks: [
      { id: 'chem-quiz-blank-1', label: '化学方程式：NaOH + HCl = ____ + H₂O', placeholder: '如：NaCl', answers: ['NaCl', 'nacl', 'Nacl'], width: 170 },
      { id: 'chem-quiz-blank-2', label: '离子方程式：H⁺ + OH⁻ = ____', placeholder: '如：H₂O', answers: ['H₂O', 'H2O', 'h2o', 'h₂o'], width: 150 },
    ],
    explanation: 'NaOH 与 HCl 反应生成 NaCl 和 H₂O；离子方程式为 H⁺ + OH⁻ = H₂O，Na⁺ 与 Cl⁻ 是旁观离子。',
    correctText: '填空全部正确！',
    wrongText: '还有空没填对，检查化学式与下标。',
    variableName: 'chem_blank',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F3F9FB',
      inputBorder: '#BBD8E2',
      focusColor: C.cyan,
      accent: C.cyan,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 22,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 60 秒倒计时
  const quizTimer = timer({
    id: 'chem-quiz-timer',
    name: '60 秒随堂检测倒计时',
    x: 940,
    y: 548,
    width: 260,
    height: 140,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请停笔自查',
    style: { color: C.ink, bg: C.card, borderColor: C.cyanLine, accent: C.amber, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  const resultBtn = chipBtn({
    id: 'chem-quiz-btn',
    label: '统计结果',
    x: 1220,
    y: 548,
    width: 240,
    height: 60,
    icon: 'target',
    tone: 'cyan',
    fontSize: 20,
    radius: 18,
  });
  const analysisBtn = chipBtn({
    id: 'chem-quiz-analysis-btn',
    label: '查看解析',
    x: 1220,
    y: 616,
    width: 240,
    height: 60,
    icon: 'book',
    tone: 'plain',
    fontSize: 20,
    radius: 18,
  });

  // 条件反馈（初始隐藏）
  const okCard = group(
    [
      shape('roundRect', {
        id: 'chem-quiz-ok-bg',
        name: '全对反馈底板',
        x: 0,
        y: 0,
        width: 350,
        height: 132,
        radius: 20,
        fill: { type: 'solid', color: C.greenPale },
        stroke: { color: '#8ED9B8', width: 1.5 },
      }),
      icon({ id: 'chem-quiz-ok-icon', name: '全对反馈图标', x: 18, y: 20, width: 42, height: 42, icon: 'check', color: C.green, strokeWidth: 2.4 }),
      t({
        id: 'chem-quiz-ok-title',
        name: '全对反馈标题',
        x: 72,
        y: 16,
        width: 260,
        height: 36,
        text: '全部答对！',
        style: { fontSize: 22, fontWeight: 800, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-quiz-ok-body',
        name: '全对反馈正文',
        x: 72,
        y: 56,
        width: 262,
        height: 62,
        text: '三题全对，中和反应掌握得很扎实。',
        style: { fontSize: 17, fontWeight: 500, color: '#2F6B52', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-quiz-ok', name: '全对反馈卡片（初始隐藏）', x: 1480, y: 548, width: 350, height: 132, visible: false },
  );
  const retryCard = group(
    [
      shape('roundRect', {
        id: 'chem-quiz-retry-bg',
        name: '待巩固反馈底板',
        x: 0,
        y: 0,
        width: 350,
        height: 132,
        radius: 20,
        fill: { type: 'solid', color: C.amberPale },
        stroke: { color: '#F0C57A', width: 1.5 },
      }),
      icon({ id: 'chem-quiz-retry-icon', name: '待巩固反馈图标', x: 18, y: 20, width: 42, height: 42, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.2 }),
      t({
        id: 'chem-quiz-retry-title',
        name: '待巩固反馈标题',
        x: 72,
        y: 16,
        width: 260,
        height: 36,
        text: '再检查一下',
        style: { fontSize: 22, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-quiz-retry-body',
        name: '待巩固反馈正文',
        x: 72,
        y: 56,
        width: 262,
        height: 62,
        text: '先回到第 4、5 页复习，再点一次「统计结果」。',
        style: { fontSize: 17, fontWeight: 500, color: '#5B430B', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-quiz-retry', name: '待巩固反馈卡片（初始隐藏）', x: 1480, y: 548, width: 350, height: 132, visible: false },
  );

  // 解析速查（初始隐藏，由「查看解析」切换）
  const analysisCard = group(
    [
      shape('roundRect', {
        id: 'chem-quiz-analysis-bg',
        name: '解析速查底板',
        x: 0,
        y: 0,
        width: 890,
        height: 152,
        radius: 22,
        fill: { type: 'solid', color: '#E8F6FA' },
        stroke: { color: '#A9DDE6', width: 2 },
      }),
      icon({ id: 'chem-quiz-analysis-icon', name: '解析速查图标', x: 18, y: 14, width: 40, height: 40, icon: 'book', color: C.cyan, strokeWidth: 2.1 }),
      t({
        id: 'chem-quiz-analysis-title',
        name: '解析速查标题',
        x: 70,
        y: 12,
        width: 300,
        height: 34,
        text: '解析速查',
        style: { fontSize: 21, fontWeight: 800, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-quiz-analysis-body',
        name: '解析速查正文',
        x: 70,
        y: 48,
        width: 796,
        height: 94,
        text: '第 1 题 B：酚酞遇碱变红，逐滴加入盐酸后由红色恰好变为无色，说明恰好中和。\n第 2 题 B：中和反应的实质是 H⁺ 与 OH⁻ 结合生成 H₂O，Na⁺、Cl⁻ 是旁观离子。\n第 3 题：化学方程式填 NaCl，离子方程式填 H₂O，反应前后 Na⁺、Cl⁻ 数目不变。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.cyanDeep, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'chem-quiz-analysis', name: '解析速查卡片（初始隐藏）', x: 940, y: 700, width: 890, height: 152, visible: false },
  );

  const resetBtn = chipBtn({
    id: 'chem-quiz-reset',
    label: '重置本页',
    x: 940,
    y: 868,
    width: 240,
    height: 48,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 18,
    radius: 24,
  });
  const hint = t({
    id: 'chem-quiz-hint',
    name: '检测操作提示',
    x: 1200,
    y: 864,
    width: 630,
    height: 52,
    text: '三题完成后点击「统计结果」，系统会按作答情况给出条件反馈；点击「查看解析」可切换答案要点。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.45 },
  });

  const { prev, next } = navButtons('chem-quiz');
  const footer = footerText('chem-quiz-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    q1,
    q2,
    fillNode,
    quizTimer,
    resultBtn,
    analysisBtn,
    okCard,
    retryCard,
    analysisCard,
    resetBtn,
    hint,
    prev,
    next,
    num,
    footer,
  );

  // 交互：统计结果按三道题变量做嵌套 branch 反馈；查看解析切换隐藏卡片；重置本页清空变量并重建页面
  interact(resultBtn, 'click', [
    act.hide('chem-quiz-ok', 'fade'),
    act.hide('chem-quiz-retry', 'fade'),
    act.wait(250),
    act.branch(
      when('chem_q1', 'eq', 'correct'),
      [
        act.branch(
          when('chem_q2', 'eq', 'correct'),
          [
            act.branch(
              when('chem_blank', 'eq', '1'),
              [act.show('chem-quiz-ok', 'pop'), act.audio('chem-chime-success', false)],
              [act.show('chem-quiz-retry', 'rise'), act.audio('chem-chime-alert', false)],
            ),
          ],
          [act.show('chem-quiz-retry', 'rise'), act.audio('chem-chime-alert', false)],
        ),
      ],
      [act.show('chem-quiz-retry', 'rise'), act.audio('chem-chime-alert', false)],
    ),
  ]);
  interact(analysisBtn, 'click', [act.toggle('chem-quiz-analysis', 'rise')]);
  interact(resetBtn, 'click', [
    act.setVar('chem_q1', ''),
    act.setVar('chem_q2', ''),
    act.setVar('chem_blank', ''),
    act.resetPage(),
  ]);
  clickPop(resultBtn);
  clickPop(analysisBtn);
  clickPop(resetBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(q1, 'zoomIn', { startMode: 'delay', delay: 200, duration: 560 });
  animate(q2, 'riseIn', { startMode: 'delay', delay: 320, duration: 560 });
  animate(fillNode, 'fadeIn', { startMode: 'delay', delay: 260, duration: 560 });
  animate(quizTimer, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(resultBtn, 'zoomIn', { startMode: 'delay', delay: 520, duration: 480 });
  animate(analysisBtn, 'zoomIn', { startMode: 'delay', delay: 580, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 660, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script:
      '给学生 60 秒独立完成三道题。第 1 题选 B：酚酞遇碱变红，逐滴加入稀盐酸后，溶液由红色恰好变为无色。第 2 题选 B：中和反应的实质是 H⁺ 与 OH⁻ 结合生成 H₂O；中和反应通常放热、不需要加热，生成盐和水的反应也不一定是中和反应。第 3 题填 NaCl 和 H₂O。完成后点击「统计结果」，如果三题全对会弹出绿色“全部答对”反馈并播放通关提示音；否则弹出“再检查一下”的提示。需要核对答案时点击「查看解析」。',
    goal: '检测学生对中和反应现象、实质与方程式书写的掌握情况，并通过条件反馈给出针对性提示。',
    points: [
      '第 1 题答案 B：酚酞在碱性溶液中变红，逐滴加入盐酸后红色恰好褪去。',
      '第 2 题答案 B：中和反应实质是 H⁺ + OH⁻ = H₂O。',
      '第 3 题答案：化学方程式填 NaCl，离子方程式填 H₂O。',
      '易错提醒：中和反应不一定生成沉淀，通常放热但不需要加热。',
    ],
    question: '为什么“生成盐和水的反应”不一定都是中和反应？请举一个反例。',
    answer: '例如 CO₂ + 2NaOH = Na₂CO₃ + H₂O，虽然生成盐和水，但反应物中没有酸，因此不属于中和反应。',
    operation: '选择题即时判题并写入 chem_q1、chem_q2；填空题提交后写入 chem_blank（全对为 1）；点击「统计结果」先 wait 250ms 再执行嵌套 branch 判断三题变量，显示对应反馈并播放提示音；点击「查看解析」切换解析卡片；点击「重置本页」清空变量并重建页面。',
    board: '第 1 题 B　｜　第 2 题 B　｜　第 3 题 NaCl、H₂O',
    transition: '检测完成后，我们走进虚拟实验台，亲自操作一次“取碱—滴酸—记录现象”的全过程，把知识真正用起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 虚拟实验台
function buildSimPage(): Page {
  const p = page(
    'chem-page-sim',
    '虚拟实验台',
    { type: 'gradient', color: '#EEF8FB', color2: '#DDF0F6', angle: 155 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('chem-sim-kicker', '08 / 虚拟实验台 · VIRTUAL BENCH');
  const title = pageTitle('chem-sim-title', '虚拟实验台：自己动手做一次中和反应');
  const sub = pageSub('chem-sim-sub', '先取氢氧化钠溶液，再逐滴加入稀盐酸，观察颜色变化；点击「记录现象」把结论写入实验记录单。', C.body, 1680);
  const num = pageNum('chem-sim-num', '09 / 10');

  // 烧杯中的两种液体状态（初始隐藏）
  const pinkLiquid = shape('roundRect', {
    id: 'chem-sim-pink',
    name: '红色液体（NaOH + 酚酞）',
    x: 346,
    y: 368,
    width: 268,
    height: 110,
    radius: 16,
    fill: { type: 'linear', color: '#FF9FC4', color2: '#E2508A', angle: 90, opacity: 0.95 },
    visible: false,
  });
  const clearLiquid = shape('roundRect', {
    id: 'chem-sim-clear',
    name: '无色液体（恰好中和）',
    x: 346,
    y: 368,
    width: 268,
    height: 110,
    radius: 16,
    fill: { type: 'linear', color: '#DDF6FB', color2: '#9BDDEA', angle: 90, opacity: 0.82 },
    visible: false,
  });
  const drop = shape('ellipse', {
    id: 'chem-sim-drop',
    name: '液滴',
    x: 477,
    y: 312,
    width: 14,
    height: 22,
    fill: { type: 'solid', color: C.rose },
  });
  const dropClip = animate(drop, 'dropIn', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 640, name: '滴落动画' });

  // 左侧虚拟实验台舞台
  const stage = group(
    [
      shape('roundRect', {
        id: 'chem-sim-stage-bg',
        name: '实验台底板',
        x: 0,
        y: 0,
        width: 960,
        height: 600,
        radius: 28,
        fill: { type: 'linear', color: '#0E2C45', color2: '#0A1D31', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E78', width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'chem-sim-stage-title',
        name: '实验台标题',
        x: 32,
        y: 20,
        width: 620,
        height: 44,
        text: '虚拟实验台 · 中和滴定演示',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-stage-sub',
        name: '实验台副标题',
        x: 32,
        y: 66,
        width: 720,
        height: 32,
        text: '点击右侧按钮操作，观察烧杯中溶液颜色与温度的变化，并思考红色褪去的原因。',
        style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: 'chem-sim-bench',
        name: '实验台面',
        x: 32,
        y: 470,
        width: 896,
        height: 24,
        radius: 12,
        fill: { type: 'solid', color: '#123A52' },
      }),
      shape('roundRect', {
        id: 'chem-sim-beaker',
        name: '烧杯杯身',
        x: 330,
        y: 250,
        width: 300,
        height: 240,
        radius: 26,
        fill: { type: 'none' },
        stroke: { color: '#8FD8E6', width: 6 },
      }),
      shape('ellipse', {
        id: 'chem-sim-beaker-rim',
        name: '烧杯杯口',
        x: 318,
        y: 236,
        width: 324,
        height: 30,
        fill: { type: 'none' },
        stroke: { color: '#8FD8E6', width: 5 },
      }),
      shape('rect', {
        id: 'chem-sim-mark-1',
        name: '刻度线 1',
        x: 344,
        y: 300,
        width: 36,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('rect', {
        id: 'chem-sim-mark-2',
        name: '刻度线 2',
        x: 344,
        y: 330,
        width: 36,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('rect', {
        id: 'chem-sim-mark-3',
        name: '刻度线 3',
        x: 344,
        y: 360,
        width: 36,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('ellipse', {
        id: 'chem-sim-glass-shine',
        name: '杯壁反光',
        x: 360,
        y: 278,
        width: 58,
        height: 14,
        fill: { type: 'solid', color: '#FFFFFF', opacity: 0.28 },
      }),
      pinkLiquid,
      clearLiquid,
      t({
        id: 'chem-sim-beaker-label',
        name: '烧杯标注',
        x: 676,
        y: 366,
        width: 240,
        height: 36,
        text: '烧杯（100 mL）',
        style: { fontSize: 21, fontWeight: 700, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-beaker-sub',
        name: '烧杯说明',
        x: 676,
        y: 406,
        width: 246,
        height: 30,
        text: '盛放 NaOH 溶液',
        style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('ellipse', {
        id: 'chem-sim-bulb',
        name: '胶头',
        x: 452,
        y: 104,
        width: 58,
        height: 60,
        fill: { type: 'solid', color: C.amber },
      }),
      shape('ellipse', {
        id: 'chem-sim-bulb-hi',
        name: '胶头高光',
        x: 462,
        y: 114,
        width: 16,
        height: 20,
        fill: { type: 'solid', color: '#FFD58A', opacity: 0.85 },
      }),
      shape('roundRect', {
        id: 'chem-sim-stem',
        name: '滴管管身',
        x: 472,
        y: 160,
        width: 18,
        height: 112,
        radius: 9,
        fill: { type: 'solid', color: '#E8F5FA' },
        stroke: { color: '#9CCFDD', width: 2 },
      }),
      shape('roundRect', {
        id: 'chem-sim-tip',
        name: '滴管尖嘴',
        x: 476,
        y: 270,
        width: 10,
        height: 36,
        radius: 5,
        fill: { type: 'solid', color: '#E8F5FA' },
        stroke: { color: '#9CCFDD', width: 2 },
      }),
      drop,
      t({
        id: 'chem-sim-dropper-label',
        name: '滴管标注',
        x: 536,
        y: 130,
        width: 220,
        height: 32,
        text: '胶头滴管',
        style: { fontSize: 20, fontWeight: 700, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-dropper-sub',
        name: '滴管说明',
        x: 536,
        y: 164,
        width: 240,
        height: 28,
        text: '稀盐酸，逐滴滴加',
        style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: 'chem-sim-readout-bg',
        name: '实验台读数底板',
        x: 32,
        y: 506,
        width: 896,
        height: 76,
        radius: 16,
        fill: { type: 'solid', color: '#0A2236' },
        stroke: { color: '#2A5A72', width: 1.5 },
      }),
      t({
        id: 'chem-sim-readout-1',
        name: '当前溶液动态文本',
        x: 52,
        y: 512,
        width: 430,
        height: 30,
        text: '当前溶液：{{chem_sim_solution}}',
        style: { fontSize: 20, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-readout-2',
        name: '颜色与滴数动态文本',
        x: 52,
        y: 542,
        width: 720,
        height: 30,
        text: '酚酞颜色：{{chem_sim_color}} ｜ 已滴加盐酸：{{chem_sim_drops}} 滴',
        style: { fontSize: 19, fontWeight: 600, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-sim-stage', name: '虚拟实验台舞台', x: 90, y: 196, width: 960, height: 600 },
  );

  // 舞台上的隐藏提示徽章
  const okBadge = group(
    [
      shape('roundRect', {
        id: 'chem-sim-ok-bg',
        name: '中和完成徽章底板',
        x: 0,
        y: 0,
        width: 380,
        height: 60,
        radius: 18,
        fill: { type: 'solid', color: '#134E3A' },
        stroke: { color: '#3FCB92', width: 1.5 },
      }),
      icon({ id: 'chem-sim-ok-icon', name: '中和完成图标', x: 16, y: 16, width: 28, height: 28, icon: 'check', color: '#6FE6B4', strokeWidth: 2.4 }),
      t({
        id: 'chem-sim-ok-text',
        name: '中和完成文字',
        x: 52,
        y: 12,
        width: 318,
        height: 36,
        text: '红色恰好褪去：恰好完全反应',
        style: { fontSize: 18, fontWeight: 700, color: '#D9FFEF', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-sim-ok', name: '中和完成徽章（初始隐藏）', x: 650, y: 230, width: 380, height: 60, visible: false },
  );
  const warnBadge = group(
    [
      shape('roundRect', {
        id: 'chem-sim-warn-bg',
        name: '操作提醒底板',
        x: 0,
        y: 0,
        width: 380,
        height: 60,
        radius: 18,
        fill: { type: 'solid', color: '#4A2E12' },
        stroke: { color: C.amber, width: 1.5 },
      }),
      icon({ id: 'chem-sim-warn-icon', name: '操作提醒图标', x: 16, y: 16, width: 28, height: 28, icon: 'warning', color: C.amberBright, strokeWidth: 2.4 }),
      t({
        id: 'chem-sim-warn-text',
        name: '操作提醒文字',
        x: 52,
        y: 12,
        width: 320,
        height: 36,
        text: '请先取氢氧化钠溶液，再滴加盐酸',
        style: { fontSize: 17.5, fontWeight: 700, color: '#FFE2B8', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-sim-warn', name: '操作提醒徽章（初始隐藏）', x: 650, y: 302, width: 380, height: 60, visible: false },
  );

  // 实验完成证书（初始隐藏）
  const cert = group(
    [
      shape('roundRect', {
        id: 'chem-sim-cert-bg',
        name: '实验完成证书底板',
        x: 0,
        y: 0,
        width: 960,
        height: 112,
        radius: 24,
        fill: { type: 'linear', color: '#E8FBF2', color2: '#D5F5E6', angle: 135, opacity: 1 },
        stroke: { color: '#8ED9B8', width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-sim-cert-icon',
        name: '实验完成奖杯图标',
        x: 24,
        y: 30,
        width: 52,
        height: 52,
        icon: 'trophy',
        color: C.green,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#C7F0DC' },
        radius: 14,
      }),
      t({
        id: 'chem-sim-cert-title',
        name: '实验完成标题',
        x: 92,
        y: 14,
        width: 600,
        height: 40,
        text: '实验完成！恰好中和',
        style: { fontSize: 25, fontWeight: 800, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-cert-body',
        name: '实验完成说明',
        x: 92,
        y: 56,
        width: 840,
        height: 44,
        text: '溶液由红色恰好变为无色，说明 NaOH 与 HCl 恰好完全反应，生成 NaCl 和 H₂O，溶液呈中性。',
        style: { fontSize: 17.5, fontWeight: 500, color: '#2F6B52', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-sim-cert', name: '实验完成证书（初始隐藏）', x: 90, y: 812, width: 960, height: 112, visible: false },
  );

  // 右侧操作面板
  const naohBtn = btn({
    id: 'chem-sim-btn-naoh',
    name: '① 取氢氧化钠溶液按钮',
    x: 24,
    y: 72,
    width: 332,
    height: 64,
    label: '① 取 NaOH 溶液',
    icon: 'flask',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.rosePale,
      hoverBackground: '#FFD3E5',
      textColor: C.roseInk,
      fontSize: 21,
      fontWeight: 700,
      radius: 18,
      borderColor: C.rose,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  const hclBtn = btn({
    id: 'chem-sim-btn-hcl',
    name: '② 滴加稀盐酸按钮',
    x: 384,
    y: 72,
    width: 332,
    height: 64,
    label: '② 滴加稀盐酸',
    icon: 'plus',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.amber,
      hoverBackground: C.amberBright,
      textColor: '#3A2400',
      fontSize: 21,
      fontWeight: 800,
      radius: 18,
      borderColor: C.amberDeep,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  const animBtn = chipBtn({
    id: 'chem-sim-btn-anim',
    label: '滴加动画',
    x: 24,
    y: 156,
    width: 216,
    height: 52,
    icon: 'play',
    tone: 'cyan',
    fontSize: 18,
    radius: 14,
  });
  const soundBtn = chipBtn({
    id: 'chem-sim-btn-sound',
    label: '提示音',
    x: 256,
    y: 156,
    width: 210,
    height: 52,
    icon: 'music',
    tone: 'plain',
    fontSize: 18,
    radius: 14,
  });
  const stopBtn = chipBtn({
    id: 'chem-sim-btn-stop',
    label: '停止提示音',
    x: 482,
    y: 156,
    width: 234,
    height: 52,
    icon: 'stop',
    tone: 'plain',
    fontSize: 18,
    radius: 14,
  });
  const recordBtn = chipBtn({
    id: 'chem-sim-btn-record',
    label: '记录现象',
    x: 24,
    y: 228,
    width: 260,
    height: 54,
    icon: 'save',
    tone: 'green',
    fontSize: 20,
    radius: 27,
  });
  const resetBtn = chipBtn({
    id: 'chem-sim-btn-reset',
    label: '重置实验',
    x: 300,
    y: 228,
    width: 220,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 18,
    radius: 27,
  });
  const panel = group(
    [
      shape('roundRect', {
        id: 'chem-sim-panel-bg',
        name: '操作面板底板',
        x: 0,
        y: 0,
        width: 740,
        height: 400,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-sim-panel-icon',
        name: '操作面板图标',
        x: 24,
        y: 14,
        width: 46,
        height: 46,
        icon: 'flask',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({
        id: 'chem-sim-panel-title',
        name: '操作面板标题',
        x: 84,
        y: 14,
        width: 320,
        height: 44,
        text: '操作面板',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-panel-sub',
        name: '操作面板副标题',
        x: 400,
        y: 20,
        width: 316,
        height: 32,
        text: '按顺序操作，每一步都有反馈',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      naohBtn,
      hclBtn,
      animBtn,
      soundBtn,
      stopBtn,
      recordBtn,
      resetBtn,
      t({
        id: 'chem-sim-panel-hint',
        name: '虚拟实验操作提示',
        x: 24,
        y: 300,
        width: 692,
        height: 86,
        text: '操作提示：\n① 先取氢氧化钠溶液，溶液因酚酞变红；② 再逐滴加入稀盐酸，观察红色褪去；\n③ 点击「记录现象」，把结论写入右侧记录单并查看实验完成证书。',
        style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-sim-panel', name: '虚拟实验操作面板', x: 1090, y: 196, width: 740, height: 400 },
  );

  // 右侧动态实验记录单
  const reportCard = group(
    [
      shape('roundRect', {
        id: 'chem-sim-report-bg',
        name: '实验记录单底板',
        x: 0,
        y: 0,
        width: 740,
        height: 206,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'chem-sim-report-icon',
        name: '实验记录单图标',
        x: 24,
        y: 12,
        width: 42,
        height: 42,
        icon: 'file',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 12,
      }),
      t({
        id: 'chem-sim-report-title',
        name: '实验记录单标题',
        x: 80,
        y: 12,
        width: 420,
        height: 42,
        text: '实验记录单（动态数据）',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-report-1',
        name: '记录单 · 加入的碱',
        x: 28,
        y: 62,
        width: 684,
        height: 32,
        text: '加入的碱：{{chem_sim_solution}}',
        style: { fontSize: 20, fontWeight: 600, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-report-2',
        name: '记录单 · 颜色与滴数',
        x: 28,
        y: 98,
        width: 684,
        height: 32,
        text: '酚酞颜色：{{chem_sim_color}} ｜ 滴加盐酸：{{chem_sim_drops}} 滴',
        style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-report-3',
        name: '记录单 · 实验结论',
        x: 28,
        y: 136,
        width: 684,
        height: 40,
        text: '实验结论：{{chem_sim_conclusion}}',
        style: { fontSize: 20, fontWeight: 700, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sim-report-note',
        name: '记录单说明',
        x: 28,
        y: 176,
        width: 684,
        height: 24,
        text: '记录单随操作实时更新，重点体会“红色恰好褪去”的含义；注意区分红色“变浅”与“褪去”。',
        style: { fontSize: 14.5, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-sim-report-card', name: '动态实验记录单', x: 1090, y: 612, width: 740, height: 206 },
  );

  // 右下方规范与安全提示
  const safetyCard = group(
    [
      shape('roundRect', {
        id: 'chem-sim-safety-bg',
        name: '规范与安全底板',
        x: 0,
        y: 0,
        width: 740,
        height: 92,
        radius: 20,
        fill: { type: 'solid', color: C.amberPale },
        stroke: { color: '#F0D49A', width: 1.5 },
      }),
      icon({ id: 'chem-sim-safety-icon', name: '规范与安全图标', x: 18, y: 22, width: 44, height: 44, icon: 'shield', color: C.amberDeep, strokeWidth: 2.1 }),
      t({
        id: 'chem-sim-safety-title',
        name: '规范与安全标题',
        x: 74,
        y: 8,
        width: 300,
        height: 34,
        text: '规范与安全',
        style: { fontSize: 20, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-sim-safety-body',
        name: '规范与安全正文',
        x: 74,
        y: 40,
        width: 648,
        height: 50,
        text: '佩戴护目镜；胶头滴管垂直悬空、逐滴滴加并振荡；实验后废液倒入指定容器，保持台面整洁。',
        style: { fontSize: 17, fontWeight: 400, color: '#5B430B', valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
    ],
    { id: 'chem-sim-safety', name: '规范与安全提示卡', x: 1090, y: 832, width: 740, height: 92 },
  );

  const { prev, next } = navButtons('chem-sim');
  const footer = footerText('chem-sim-footer', '酸碱中和反应探究 · 初中化学互动课件');

  add(
    p,
    kicker,
    title,
    sub,
    stage,
    okBadge,
    warnBadge,
    cert,
    panel,
    reportCard,
    safetyCard,
    prev,
    next,
    num,
    footer,
  );

  // 交互：取碱 → 滴酸（branch 条件判断）→ 记录（branch 条件判断）→ 重置
  interact(naohBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.setVar('chem_sim_solution', 'NaOH 溶液（滴入酚酞）'),
    act.setVar('chem_sim_color', '红色'),
    act.setVar('chem_sim_state', 'base'),
    act.setVar('chem_sim_drops', '0'),
    act.hide('chem-sim-clear', 'fade'),
    act.hide('chem-sim-ok', 'fade'),
    act.hide('chem-sim-warn', 'fade'),
    act.hide('chem-sim-cert', 'fade'),
    act.show('chem-sim-pink', 'fade'),
  ]);
  interact(hclBtn, 'click', [
    act.addVar('chem_sim_drops', '1'),
    act.audio('chem-chime-click', false),
    act.branch(
      when('chem_sim_state', 'eq', 'base'),
      [
        act.hide('chem-sim-pink', 'fade'),
        act.show('chem-sim-clear', 'fade'),
        act.setVar('chem_sim_color', '无色'),
        act.setVar('chem_sim_state', 'neutral'),
        act.hide('chem-sim-warn', 'fade'),
        act.hide('chem-sim-cert', 'fade'),
        act.show('chem-sim-ok', 'pop'),
        act.stop('chem-sim-drop'),
        act.play('chem-sim-drop', dropClip.id),
      ],
      [act.show('chem-sim-warn', 'rise'), act.audio('chem-chime-alert', false)],
    ),
  ]);
  interact(animBtn, 'click', [act.stop('chem-sim-drop'), act.play('chem-sim-drop', dropClip.id)]);
  interact(soundBtn, 'click', [act.audio('chem-chime-alert', false)]);
  interact(stopBtn, 'click', [act.stopAudio()]);
  interact(recordBtn, 'click', [
    act.wait(200),
    act.branch(
      when('chem_sim_state', 'eq', 'neutral'),
      [
        act.setVar('chem_sim_conclusion', '红色恰好褪去，说明恰好完全反应'),
        act.hide('chem-sim-warn', 'fade'),
        act.show('chem-sim-cert', 'rise'),
        act.audio('chem-chime-success', false),
      ],
      [act.show('chem-sim-warn', 'rise'), act.audio('chem-chime-alert', false)],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_sim_solution', '未选择'),
    act.setVar('chem_sim_color', '无色'),
    act.setVar('chem_sim_drops', '0'),
    act.setVar('chem_sim_state', 'empty'),
    act.setVar('chem_sim_conclusion', '尚未记录'),
    act.hide('chem-sim-pink', 'fade'),
    act.hide('chem-sim-clear', 'fade'),
    act.hide('chem-sim-ok', 'fade'),
    act.hide('chem-sim-warn', 'fade'),
    act.hide('chem-sim-cert', 'fade'),
    act.resetPage(),
  ]);
  // 每次进入本页重置虚拟实验状态
  interact(p, 'pageEnter', [
    act.setVar('chem_sim_solution', '未选择'),
    act.setVar('chem_sim_color', '无色'),
    act.setVar('chem_sim_drops', '0'),
    act.setVar('chem_sim_state', 'empty'),
    act.setVar('chem_sim_conclusion', '尚未记录'),
    act.hide('chem-sim-pink', 'none'),
    act.hide('chem-sim-clear', 'none'),
    act.hide('chem-sim-ok', 'none'),
    act.hide('chem-sim-warn', 'none'),
    act.hide('chem-sim-cert', 'none'),
  ]);
  clickPop(naohBtn);
  clickPop(hclBtn);
  clickPop(animBtn);
  clickPop(soundBtn);
  clickPop(stopBtn);
  clickPop(recordBtn);
  clickPop(resetBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 150, duration: 460 });
  animate(stage, 'zoomIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(reportCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 560 });
  animate(safetyCard, 'riseIn', { startMode: 'delay', delay: 640, duration: 520 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 5,
    script:
      '现在请同学们亲手到虚拟实验台操作。第一步，点击「① 取 NaOH 溶液」：烧杯里出现红色液体，记录单里的“加入的碱”和“酚酞颜色”同步更新，读数显示红色。第二步，点击「② 滴加稀盐酸」：每点一次就增加 1 滴，红色液体褪为无色，烧杯上方弹出“红色恰好褪去：恰好完全反应”的提示，记录单里的颜色也变成无色；如果还没取碱就直接滴酸，会出现橙色提醒。第三步，点击「记录现象」：系统判断实验状态，若已恰好中和就显示实验完成证书并播放通关音，否则提示先完成实验。还可以点击「滴加动画」「提示音」「停止提示音」观察动画与声音效果，点击「重置实验」清空所有状态。',
    goal: '通过按钮操作模拟“取碱—滴酸—记录”的完整过程，理解变量、条件分支与动态文本如何协同呈现实验状态。',
    points: [
      '取碱：溶液中的 NaOH 使酚酞变红，烧杯出现红色液体，状态变量变为 base。',
      '滴酸：逐滴滴加稀盐酸，H⁺ 与 OH⁻ 反应，红色恰好褪去，溶液呈中性，状态变量变为 neutral。',
      '记录：仅当状态为 neutral 时才给出完成证书与通关音，否则提示先完成实验。',
      '重置：清空溶液、颜色、滴数和结论，恢复初始状态，便于重复演示。',
    ],
    question: '为什么滴加稀盐酸后，红色会褪去？请用微观粒子的变化解释。',
    answer: '稀盐酸中的 H⁺ 与氢氧化钠溶液中的 OH⁻ 结合生成水分子，溶液中的 OH⁻ 被消耗，碱性消失，酚酞由红色变为无色。',
    operation: '「① 取 NaOH 溶液」「② 滴加稀盐酸」会更新 chem_sim_solution、chem_sim_color、chem_sim_drops、chem_sim_state 等变量，并在 branch 中按状态显示红色 / 无色液体与提示徽章；「记录现象」先 wait 200ms 再按状态显示完成证书；「重置实验」重置变量并调用 resetPage；页面 pageEnter 也会把虚拟实验状态归零。',
    board: '操作链：取碱（红）→ 滴酸（恰好褪色）→ 记录现象 → 完成证书',
    transition: '实验台体验结束，最后我们用四张卡片回顾全课，并选择适合自己的分层作业。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 课堂小结与分层作业
function buildSummaryPage(): Page {
  const p = page(
    'chem-page-summary',
    '课堂小结与分层作业',
    { type: 'gradient', color: C.navy, color2: '#0E3348', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 彩带粒子：进入页面自动播放一次，位于所有内容下层
  const confetti = effect({
    id: 'chem-sum-confetti',
    name: '课堂庆祝彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.amberBright, C.roseBright, C.cyanBright, C.onDark, '#6FE6B4'],
    count: 46,
    speed: 0.9,
    size: 0.95,
    loop: false,
    autoPlay: true,
  });
  const glowCyan = shape('ellipse', {
    id: 'chem-sum-glow-cyan',
    name: '右下青色光晕',
    x: 1240,
    y: 520,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.06 },
  });
  const glowRose = shape('ellipse', {
    id: 'chem-sum-glow-rose',
    name: '左上酚酞粉光晕',
    x: -220,
    y: -260,
    width: 720,
    height: 720,
    fill: { type: 'solid', color: C.roseBright, opacity: 0.06 },
  });

  const kicker = pageKicker('chem-sum-kicker', '09 / 课堂小结与分层作业 · SUMMARY', C.amberBright);
  const title = pageTitle('chem-sum-title', '课堂小结：把酸碱中和装进口袋', C.onDark, 1400, 50);
  const sub = pageSub(
    'chem-sum-sub',
    '回顾四个关键词，选择适合自己的分层作业；点击投票，说说你最想做的实验。',
    C.onDarkSoft,
    1600,
  );
  const num = pageNum('chem-sum-num', '10 / 10', C.onDarkMuted);

  // 四张课堂小结卡片
  const cardSpecs = [
    {
      key: '1',
      num: '01',
      title: '宏观现象',
      iconName: 'eye',
      accent: C.amberBright,
      body: '酚酞由红变无色，溶液温度略有升高；红色恰好褪去即达到中和终点，此时酸碱恰好完全反应。',
    },
    {
      key: '2',
      num: '02',
      title: '微观本质',
      iconName: 'target',
      accent: C.cyanBright,
      body: '酸中的 H⁺ 与碱中的 OH⁻ 结合生成水分子：H⁺ + OH⁻ = H₂O；Na⁺、Cl⁻ 留在溶液中为旁观离子。',
    },
    {
      key: '3',
      num: '03',
      title: '符号表达',
      iconName: 'edit',
      accent: C.roseBright,
      body: '酸 + 碱 → 盐 + 水；NaOH + HCl = NaCl + H₂O，中和反应属于复分解反应。',
    },
    {
      key: '4',
      num: '04',
      title: '生活应用',
      iconName: 'lightbulb',
      accent: '#6FE6B4',
      body: '胃药中和胃酸、熟石灰改良酸性土壤、用碱处理酸性印染废水，中和反应就在我们身边。',
    },
  ] as const;

  const summaryCards = cardSpecs.map((item, index) => {
    const id = `chem-sum-card-${item.key}`;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '小结卡片底板',
          x: 0,
          y: 0,
          width: 412,
          height: 198,
          radius: 24,
          fill: { type: 'linear', color: '#16314E', color2: '#112640', angle: 145, opacity: 1 },
          stroke: { color: C.darkLine, width: 1.5 },
          shadow: darkShadow,
        }),
        shape('rect', {
          id: `${id}-bar`,
          name: '卡片强调短线',
          x: 24,
          y: 22,
          width: 40,
          height: 5,
          radius: 2.5,
          fill: { type: 'solid', color: item.accent },
        }),
        icon({
          id: `${id}-icon`,
          name: `小结图标 · ${item.title}`,
          x: 24,
          y: 40,
          width: 52,
          height: 52,
          icon: item.iconName,
          color: item.accent,
          strokeWidth: 2.1,
          background: { type: 'solid', color: '#1C3A58' },
          radius: 15,
        }),
        t({
          id: `${id}-num`,
          name: '小结序号',
          x: 316,
          y: 16,
          width: 70,
          height: 30,
          text: item.num,
          style: { fontFamily: FONT_EQ, fontSize: 18, fontWeight: 700, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '小结标题',
          x: 90,
          y: 40,
          width: 300,
          height: 52,
          text: item.title,
          style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${id}-body`,
          name: '小结正文',
          x: 24,
          y: 104,
          width: 364,
          height: 82,
          text: item.body,
          style: { fontSize: 16.5, fontWeight: 400, color: '#C9DCE8', lineHeight: 1.55, wrap: true },
        }),
      ],
      { id, name: `课堂小结 ${item.num} · ${item.title}`, x: 90 + index * 428, y: 204, width: 412, height: 198 },
    );
  });
  summaryCards.forEach((card) => hoverLift(card));

  // 分层作业卡片
  const tierSpecs = [
    {
      label: '基础',
      pillBg: C.amberBright,
      pillText: '#3A2400',
      y: 62,
      text: '必做：写出 NaOH 与 HCl、Ca(OH)₂ 与 HCl 反应的化学方程式，标出反应类型，并写出对应的离子方程式 H⁺ + OH⁻ = H₂O。',
    },
    {
      label: '提升',
      pillBg: C.cyanBright,
      pillText: '#08283A',
      y: 130,
      text: '选做：用 pH 试纸测定家中食醋、肥皂水、纯净水的 pH，判断酸碱性并说明理由，再预测滴入酚酞后的颜色。',
    },
    {
      label: '挑战',
      pillBg: C.roseBright,
      pillText: '#5A1030',
      y: 198,
      text: '拓展：调查身边的中和反应应用并说明原理；用紫甘蓝自制酸碱指示剂，记录它在食醋、肥皂水和纯净水中的颜色。',
    },
  ] as const;
  const homeworkChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'chem-sum-homework-bg',
      name: '分层作业底板',
      x: 0,
      y: 0,
      width: 1000,
      height: 320,
      radius: 26,
      fill: { type: 'linear', color: '#14304C', color2: '#0F2439', angle: 145, opacity: 1 },
      stroke: { color: C.darkLine, width: 1.5 },
      shadow: darkShadow,
    }),
    icon({
      id: 'chem-sum-homework-icon',
      name: '分层作业图标',
      x: 24,
      y: 14,
      width: 46,
      height: 46,
      icon: 'book',
      color: C.amberBright,
      strokeWidth: 2.1,
      background: { type: 'solid', color: '#1C3A58' },
      radius: 13,
    }),
    t({
      id: 'chem-sum-homework-title',
      name: '分层作业标题',
      x: 82,
      y: 14,
      width: 420,
      height: 44,
      text: '分层作业 · 各取所需',
      style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
    }),
    t({
      id: 'chem-sum-homework-sub',
      name: '分层作业说明',
      x: 560,
      y: 20,
      width: 416,
      height: 32,
      text: '基础必做 · 提升 / 挑战任选其一',
      style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  tierSpecs.forEach((tier, index) => {
    const key = index + 1;
    homeworkChildren.push(
      shape('roundRect', {
        id: `chem-sum-tier-${key}-bg`,
        name: `${tier.label}层标签底板`,
        x: 28,
        y: tier.y,
        width: 76,
        height: 30,
        radius: 15,
        fill: { type: 'solid', color: tier.pillBg },
      }),
      t({
        id: `chem-sum-tier-${key}-label`,
        name: `${tier.label}层标签`,
        x: 28,
        y: tier.y,
        width: 76,
        height: 30,
        text: tier.label,
        style: { fontSize: 16, fontWeight: 800, color: tier.pillText, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `chem-sum-tier-${key}-text`,
        name: `${tier.label}层作业内容`,
        x: 122,
        y: tier.y - 8,
        width: 848,
        height: 54,
        text: tier.text,
        style: { fontSize: 17.5, fontWeight: 500, color: '#D5E4EE', lineHeight: 1.5, wrap: true },
      }),
    );
  });
  homeworkChildren.push(
    t({
      id: 'chem-sum-homework-note',
      name: '分层作业温馨提示',
      x: 28,
      y: 274,
      width: 940,
      height: 30,
      text: '提示：基础题全班完成，提升与挑战任选其一；下节课请带着实验记录与发现，和同学分享你的探究过程。',
      style: { fontSize: 15.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );
  const homeworkCard = group(homeworkChildren, {
    id: 'chem-sum-homework',
    name: '分层作业卡片',
    x: 90,
    y: 418,
    width: 1000,
    height: 320,
  });

  // 课堂投票选择题
  const voteQuiz = quiz({
    id: 'chem-sum-vote',
    name: '课堂投票 · 最想做的实验',
    x: 1110,
    y: 418,
    width: 720,
    height: 320,
    prefix: '课堂投票 · 最想做的实验',
    question: '你最想尝试哪一个课后小实验？',
    options: [
      { id: 'chem-sum-vote-a', text: '自制紫甘蓝酸碱指示剂（推荐）', correct: true },
      { id: 'chem-sum-vote-b', text: '厨房里的食醋与小苏打实验', correct: false },
      { id: 'chem-sum-vote-c', text: '测定身边水样的 pH', correct: false },
      { id: 'chem-sum-vote-d', text: '调查家庭清洁剂的中和原理', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_vote',
    explanation: '投票只作课堂参考：推荐选项 A，材料易得、安全易行、颜色变化明显。',
    correctText: '好选择！A 实验安全又好玩。',
    wrongText: '投票已记录，每一项都值得尝试；推荐 A 作为课堂演示。',
    style: {
      questionColor: C.onDark,
      textColor: '#D5E4EE',
      cardBg: '#14304C',
      cardBorder: C.darkLine,
      optionBg: '#1B3A58',
      optionHoverBg: '#24496B',
      accent: C.amberBright,
      correctColor: '#6FE6B4',
      wrongColor: '#FF9B9B',
      fontSize: 16,
      questionSize: 20,
      radius: 18,
    },
    shadow: darkShadow,
  });

  // 结课金句横幅
  const banner = group(
    [
      shape('roundRect', {
        id: 'chem-sum-banner-bg',
        name: '结课金句横幅底板',
        x: 0,
        y: 0,
        width: 1740,
        height: 80,
        radius: 22,
        fill: { type: 'linear', color: '#12324C', color2: '#0E263E', angle: 140, opacity: 1 },
        stroke: { color: C.darkLine, width: 1.5 },
        shadow: darkShadow,
      }),
      icon({ id: 'chem-sum-banner-icon', name: '结课金句星形图标', x: 24, y: 20, width: 40, height: 40, icon: 'star', color: C.amberBright, strokeWidth: 2.1 }),
      t({
        id: 'chem-sum-banner-main',
        name: '结课金句主句',
        x: 82,
        y: 8,
        width: 1600,
        height: 36,
        text: '酸与碱相遇，生成盐和水。',
        style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-sum-banner-sub',
        name: '结课金句副句',
        x: 82,
        y: 44,
        width: 1600,
        height: 28,
        text: '宏观看现象 · 微观看离子 · 符号写方程 · 生活用得上 · 分层作业任你选',
        style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-sum-banner', name: '结课金句横幅', x: 90, y: 748, width: 1740, height: 80 },
  );

  // 底部按钮
  const replayBtn = btn({
    id: 'chem-sum-replay',
    name: '重新学习按钮',
    x: 90,
    y: 838,
    width: 240,
    height: 62,
    label: '重新学习',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.amber,
      hoverBackground: C.amberBright,
      textColor: '#3A2400',
      fontSize: 23,
      fontWeight: 800,
      radius: 31,
      borderColor: C.amber,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  const coverBtn = btn({
    id: 'chem-sum-cover',
    name: '返回封面按钮',
    x: 350,
    y: 838,
    width: 230,
    height: 62,
    label: '返回封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#16314E',
      hoverBackground: '#1F4064',
      textColor: C.onDark,
      fontSize: 21,
      fontWeight: 600,
      radius: 31,
      borderColor: C.cyanBright,
      borderWidth: 2,
      paddingX: 22,
    },
  });
  const fullBtn = btn({
    id: 'chem-sum-full',
    name: '全屏演示按钮',
    x: 600,
    y: 838,
    width: 230,
    height: 62,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#16314E',
      hoverBackground: '#1F4064',
      textColor: C.onDark,
      fontSize: 21,
      fontWeight: 600,
      radius: 31,
      borderColor: C.cyanBright,
      borderWidth: 2,
      paddingX: 22,
    },
  });
  const restartBtn = btn({
    id: 'chem-sum-restart',
    name: '重新开始放映按钮',
    x: 850,
    y: 838,
    width: 280,
    height: 62,
    label: '重新开始放映',
    icon: 'rotate',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cyan,
      hoverBackground: C.cyanBright,
      textColor: '#FFFFFF',
      fontSize: 21,
      fontWeight: 700,
      radius: 31,
      borderColor: C.cyan,
      borderWidth: 0,
      paddingX: 22,
    },
  });
  const badgeBtn = btn({
    id: 'chem-sum-badge-btn',
    name: '领取学习徽章按钮',
    x: 1150,
    y: 838,
    width: 250,
    height: 62,
    label: '领取学习徽章',
    icon: 'trophy',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1E9E6A',
      hoverBackground: '#28B77C',
      textColor: '#FFFFFF',
      fontSize: 20,
      fontWeight: 700,
      radius: 31,
      borderColor: '#1E9E6A',
      borderWidth: 0,
      paddingX: 20,
    },
  });
  const badge = group(
    [
      shape('roundRect', {
        id: 'chem-sum-badge-bg',
        name: '学习徽章底板',
        x: 0,
        y: 0,
        width: 410,
        height: 62,
        radius: 20,
        fill: { type: 'solid', color: '#123F32' },
        stroke: { color: '#3FCB92', width: 1.5 },
      }),
      icon({ id: 'chem-sum-badge-icon', name: '学习徽章图标', x: 16, y: 17, width: 28, height: 28, icon: 'check', color: '#6FE6B4', strokeWidth: 2.4 }),
      t({
        id: 'chem-sum-badge-text',
        name: '学习徽章文字',
        x: 52,
        y: 14,
        width: 344,
        height: 34,
        text: '已点亮：酸碱中和探究小达人',
        style: { fontSize: 17.5, fontWeight: 700, color: '#D9FFEF', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-sum-badge', name: '学习徽章（初始隐藏）', x: 1420, y: 838, width: 410, height: 62, visible: false },
  );

  const hint = t({
    id: 'chem-sum-hint',
    name: '结课操作提示',
    x: 90,
    y: 910,
    width: 1500,
    height: 30,
    text: '点击空白画布可收起徽章反馈；按 F 全屏，按 R 重新开始放映。',
    style: { fontSize: 16.5, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const ending = t({
    id: 'chem-sum-ending',
    name: '结课寄语',
    x: 360,
    y: 942,
    width: 1200,
    height: 34,
    text: '愿每一次好奇，都像酚酞遇见碱一样，绽放出鲜明的颜色。',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const footer = footerText('chem-sum-footer', '酸碱中和反应探究 · 初中化学互动课件', C.onDarkMuted);

  add(
    p,
    confetti,
    glowCyan,
    glowRose,
    kicker,
    title,
    sub,
    ...summaryCards,
    homeworkCard,
    voteQuiz,
    banner,
    replayBtn,
    coverBtn,
    fullBtn,
    restartBtn,
    badgeBtn,
    badge,
    hint,
    ending,
    num,
    footer,
  );

  // 交互：导航与全屏、重新开始、徽章领取；页面级 backgroundClick 收起徽章，keyDown 支持 F / R
  interact(replayBtn, 'click', [act.goto('chem-page-goals')]);
  interact(coverBtn, 'click', [act.first()]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(restartBtn, 'click', [act.restart()]);
  interact(badgeBtn, 'click', [act.show('chem-sum-badge', 'pop'), act.audio('chem-chime-success', false)]);
  interact(p, 'backgroundClick', [act.hide('chem-sum-badge', 'fade'), act.stopAudio()]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  clickPop(replayBtn);
  clickPop(coverBtn);
  clickPop(fullBtn);
  clickPop(restartBtn);
  clickPop(badgeBtn);

  // 入场节奏
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80, duration: 620 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 180, duration: 480 });
  summaryCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 70, duration: 560 });
  });
  animate(homeworkCard, 'riseIn', { startMode: 'delay', delay: 560, duration: 580 });
  animate(voteQuiz, 'zoomIn', { startMode: 'delay', delay: 620, duration: 580 });
  animate(banner, 'riseIn', { startMode: 'delay', delay: 720, duration: 560 });
  animate(replayBtn, 'zoomIn', { startMode: 'delay', delay: 780, duration: 480 });
  animate(coverBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(fullBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(badgeBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(ending, 'fadeIn', { startMode: 'delay', delay: 1020, duration: 520 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '最后我们一起回顾四个关键词：宏观现象——酚酞由红变无色、温度略升高；微观本质——H⁺ 与 OH⁻ 结合生成 H₂O；符号表达——酸 + 碱 → 盐 + 水，NaOH + HCl = NaCl + H₂O；生活应用——胃药、改良酸性土壤、处理印染废水。请同学们在右侧投票选出最想做的课后小实验，并选择适合自己的分层作业：基础题全班完成，提升与挑战任选其一。点击「领取学习徽章」可获得一枚学习徽章，点击空白画布即可收起；需要复习可点「重新学习」回到第 2 页，或点「返回封面」「重新开始放映」。',
    goal: '系统梳理本课的知识结构与探究方法，布置分层作业，并用课堂投票了解学生的课后探究兴趣。',
    points: [
      '宏观现象：红色恰好褪去，中和反应放热，恰好褪色即达到滴定终点。',
      '微观本质：H⁺ + OH⁻ = H₂O，Na⁺、Cl⁻ 为旁观离子。',
      '符号表达：酸 + 碱 → 盐 + 水，属于复分解反应。',
      '生活应用与作业分层：基础写方程式、提升测 pH、挑战调查与自制指示剂。',
    ],
    question: '学完本课，你能用一句话概括酸碱中和反应的实质吗？',
    answer: '酸电离出的 H⁺ 与碱电离出的 OH⁻ 结合生成水分子，这就是酸碱中和反应的实质。',
    operation: '课堂投票选择题会写入变量 chem_vote；点击「领取学习徽章」显示隐藏徽章并播放通关提示音，点击页面空白处触发 backgroundClick 收起徽章并停止音频；「重新学习」跳到第 2 页，「返回封面」使用 first 模式，「全屏演示」进入全屏，「重新开始放映」调用 restart；按 F 全屏、按 R 重新开始放映。',
    board: '四个关键词：现象 → 本质 → 符号 → 应用',
    transition: '本课到此结束。课后请完成分层作业，把实验台上的发现带回家。',
  });
  return p;
}

// ---------------------------------------------------------------- 项目导出
/** 创建“酸碱中和反应探究”互动课件模板项目（10 页，1920×1080） */
export function createChemistryNeutralizationTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildGoalsPage(),
    buildLabPage(),
    buildMicroPage(),
    buildPhPage(),
    buildAppPage(),
    buildSaltPage(),
    buildQuizPage(),
    buildSimPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '酸碱中和反应探究',
    description:
      '面向初中化学“酸和碱”的互动探究课件：从胃药、土壤改良与印染废水等生活情境出发，经氢氧化钠与盐酸的滴定实验、微观本质、pH 与指示剂、中和反应的应用、盐与复分解反应、随堂检测、虚拟实验台，到课堂小结与分层作业，10 页讲清酸碱中和反应。',
    templateId: 'chemistry-neutralization',
    pages,
    variables: vars(
      ['chem_plate_topic', ''],
      ['chem_gl_ok', 'no'],
      ['chem_step', '1'],
      ['chem_lab_focus', ''],
      ['chem_obs_done', 'no'],
      ['chem_micro_part', ''],
      ['chem_ph', '7'],
      ['chem_ph_label', '中性'],
      ['chem_ph_focus', ''],
      ['chem_match', ''],
      ['chem_fill', ''],
      ['chem_sort', ''],
      ['chem_salt_quiz', ''],
      ['chem_salt_focus', ''],
      ['chem_q1', ''],
      ['chem_q2', ''],
      ['chem_blank', ''],
      ['chem_sim_solution', '未选择'],
      ['chem_sim_color', '无色'],
      ['chem_sim_drops', '0'],
      ['chem_sim_state', 'empty'],
      ['chem_sim_conclusion', '尚未记录'],
      ['chem_vote', ''],
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：中和实验室除酸行动玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
    badges: [
      badge('badge-chem-trainee', '见习化验员', '连续 2 题首次作答正确', 'flask', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-chem-observe', '实验观察', '3 题以上首答正确率 80%', 'eye', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-chem-micro', '微观侦探', '2 题无提示全对', 'search', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-chem-formula', '配方大师', '累计表现分达到 400', 'layers', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-chem-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-chem-ph', 'pH 达人', '经验等级达到 Lv.2', 'target', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-chem-cert', '中和认证', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-chem-1', '学习目标', 'chem-page-goals'),
      pathNode('lp-chem-2', '实验探究', 'chem-page-lab'),
      pathNode('lp-chem-3', '微观本质', 'chem-page-micro'),
      pathNode('lp-chem-4', 'pH校准', 'chem-page-ph'),
      pathNode('lp-chem-5', '中和应用', 'chem-page-app'),
      pathNode('lp-chem-6', '随堂检测', 'chem-page-quiz'),
      pathNode('lp-chem-7', '课堂小结', 'chem-page-summary'),
    ],
    chapters: {
      'chem-page-goals': { index: '01', total: '04', title: '见习报到', subtitle: '明确任务与生活情境' },
      'chem-page-micro': { index: '02', total: '04', title: '微观破案', subtitle: '中和反应的微观本质' },
      'chem-page-app': { index: '03', total: '04', title: '除酸行动', subtitle: 'pH 校准与应用配方' },
      'chem-page-quiz': { index: '04', total: '04', title: '终章检测', subtitle: '随堂检测检验成果' },
    },
    transitions: {
      'chem-page-lab': 'slideUp',
      'chem-page-ph': 'slideRight',
      'chem-page-salt': 'cube',
      'chem-page-sim': 'circle',
    },
    practice: ['chem-sum-vote'],
    goalCard: {
      title: '目标：完成中和实验室认证',
      points: ['观察中和实验现象', '补全化学方程式', '随堂检测一次答对'],
      minutes: 37,
      rewardPreview: '见习化验员证书',
    },
    hook: { text: '酸与碱相遇，红色为何会消失？', x: 1120, y: 850, width: 680, height: 68 },
  });
  return project;
}
