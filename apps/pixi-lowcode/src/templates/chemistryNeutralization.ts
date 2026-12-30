/**
 * 内置模板：酸碱中和反应探究
 * 初中化学（酸和碱）互动课件，30 页 1920×1080：
 * 深靛蓝与实验室青为主色，琥珀橙与酚酞粉点缀，呈现学术实验手册气质。
 *
 * 页面结构（30 页）：
 * 01 封面          滴定装置 SVG 插画、开始探究 / 全屏 / 提示音按钮、装置热点与快捷键
 * 02 学习目标与生活情境 胃药、酸性土壤、印染废水三张翻转卡，四张学习目标卡与生活小贴士
 * 03 实验探究      五步步骤条、60 秒计时器、实验装置 SVG、操作与终点热点、现象记录
 * 04 微观本质      宏观 / 微观 / 符号三重表征标签页、分子示意 SVG、粒子热点与离子方程式
 * 05 pH 与指示剂   0~14 滑块实时读数与三档条件反馈、滴定 pH 曲线、pH 色阶 SVG、指示剂卡片
 * 06 中和反应的应用 用途与原理连线配对、化学方程式与离子方程式填空、常见实例表格
 * 07 盐与复分解反应 酸/碱/盐拖拽分类、常见盐性质标签页、即时判断选择题、复分解反应热点
 * 08 随堂检测      两道选择题、一道填空题、60 秒倒计时与条件反馈、解析速查
 * 09 虚拟实验台    取碱 / 滴酸按钮切换、动态记录单、提示音、重置实验与实验完成证书
 * 10 第 05 章 · 闯关挑战营（章节页） 章节导览、闯关路线、徽章与任务卡
 * 11 打地鼠第 1 关 · 配平系数之和 配平 NaOH + H₂SO₄，按系数之和敲击地鼠
 * 12 打地鼠第 2 关 · 胃药配平 配平 Al(OH)₃ + HCl，第二关地鼠算术
 * 13 滴定终点滑块挑战 拖动滴数滑块，判断终点 pH 与颜色变化
 * 14 指示剂变色挑战 三轮指示剂变色选择题与即时计分反馈
 * 15 除酸应急决策 为酸性废液选择正确的中和处理方案
 * 16 限时抢答 · 中和速答 三道限时抢答题与动态计分
 * 17 第 06 章 · 酸碱侦探社（章节页） 三条生活线索、侦探装备与侦查任务
 * 18 厨房里的酸碱密码 四张厨房翻转卡、生活小处方标签页与小问答
 * 19 土壤改良与废水处理 熟石灰用量滑块、废水处理步骤条与中和剂对比表
 * 20 药箱里的化学 三张药箱翻转卡、用药问答与胃液 pH 滑块
 * 21 跨学科 · 酸雨与海洋酸化 成因解析、海洋 pH 变化折线图与环保行动打卡
 * 22 工业与实验室中的中和反应 三个工业场景标签页、选碱技巧翻转卡与安全提示
 * 23 第 07 章 · 终极演练场（章节页） 六个训练项目、训练路线与通关徽章
 * 24 连线配对 · 离子与用途 离子与用途配对、离子卡片与要点翻转卡
 * 25 拖拽排序 · 废液处理流程 六步废液处理排序与判断选择题
 * 26 方程式填空挑战 四个中和反应生成物填空与书写三步法
 * 27 综合选择 · 酸碱辨析 60 秒限时综合选择题、翻转卡与解题三步法
 * 28 代码里的 pH 计算 · 预测输出 阅读 JavaScript 代码预测输出并验证
 * 29 复盘诊所 · 知识地图 四张易错卡、中和知识地图与通关自检
 * 30 课堂小结与分层作业 四张小结卡、分层作业、课堂投票、彩带特效与徽章领取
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
  codeBlock,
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
    '中和反应开场',
    { type: 'gradient', color: C.navy, color2: '#0D3B52', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  // 底层光晕与上浮气泡
  const glowA = shape('ellipse', {
    id: 'chem-cv-glow-a',
    name: '左侧青色光晕',
    x: -20,
    y: 340,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: 'chem-cv-glow-b',
    name: '右上琥珀光晕',
    x: 1220,
    y: -20,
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
    text: '共 30 页 · 约 77 分钟\n按 F 全屏 · 按 1 / 2 快速跳页',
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

  const num = pageNum('chem-cv-num', '01 / 30', C.onDarkMuted);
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
      '同学们好！请看右侧的滴定装置：铁架台上固定着酸式滴定管，下方锥形瓶里盛着氢氧化钠溶液，滴入酚酞后呈红色。今天我们要探究的，就是酸与碱相遇时发生的反应——酸碱中和反应。本课共 30 页，大约 77 分钟。先请一位同学指一指滴定管和锥形瓶，再猜一猜：向红色溶液里逐滴加入稀盐酸，颜色会怎样变化？随后点击「开始探究」进入第 2 页。',
    goal: '用滴定装置创设实验情境，提出“酸与碱相遇会发生什么”的核心问题，明确本课共 30 页、约 77 分钟的学习路线。',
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
  const num = pageNum('chem-gl-num', '02 / 30');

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
  const num = pageNum('chem-lab-num', '03 / 30');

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
  const num = pageNum('chem-micro-num', '04 / 30');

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

  // 右侧知识卡：微观三要点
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
        text: '微观三要点',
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
    { id: 'chem-micro-key', name: '微观三要点卡片', x: 1410, y: 636, width: 420, height: 290 },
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
  const num = pageNum('chem-ph-num', '05 / 30');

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
  const num = pageNum('chem-app-num', '06 / 30');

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
    correctText: '中和配对全对！',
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

  // 左下方：易错提醒与方程式贴士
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
    label: '方程式贴士（悬停查看）',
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
        name: '方程式贴士底板',
        x: 0,
        y: 0,
        width: 760,
        height: 104,
        radius: 22,
        fill: { type: 'solid', color: '#E8F6FA' },
        stroke: { color: '#A9DDE6', width: 2 },
      }),
      icon({ id: 'chem-app-hint-icon', name: '方程式贴士图标', x: 18, y: 14, width: 40, height: 40, icon: 'edit', color: C.cyan, strokeWidth: 2.1 }),
      t({
        id: 'chem-app-hint-title',
        name: '方程式贴士标题',
        x: 70,
        y: 10,
        width: 300,
        height: 34,
        text: '方程式贴士',
        style: { fontSize: 21, fontWeight: 800, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-app-hint-body',
        name: '方程式贴士正文',
        x: 70,
        y: 44,
        width: 668,
        height: 54,
        text: '化学方程式要配平并注明气体、沉淀符号；离子方程式只保留实际参加反应的离子，删去 Na⁺、Cl⁻ 等旁观离子，还要注意反应条件与配平。',
        style: { fontSize: 16.5, fontWeight: 400, color: C.cyanDeep, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-app-hint', name: '方程式贴士卡片（初始隐藏）', x: 90, y: 824, width: 760, height: 104, visible: false },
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
    operation: '点击配对组件左右两侧即可连线并提交检查；填空题输入 H₂O 或 H2O 均可判对；点击「易错提醒」切换隐藏提示卡；将鼠标移到「方程式贴士」上会显示书写规范；底部按钮翻页。',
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

  const kicker = pageKicker('chem-salt-kicker', '06 / 盐与复分解反应 · CLASSIFY THE SUBSTANCES');
  const title = pageTitle('chem-salt-title', '盐与复分解反应：酸、碱、盐分一分');
  const sub = pageSub('chem-salt-sub', '拖拽分类常见物质（酸、碱、盐），切换标签认识常见盐，再用一道选择题检验理解。', C.body, 1660);
  const num = pageNum('chem-salt-num', '07 / 30');

  // 左侧：常见物质拖拽分类（酸 / 碱 / 盐）
  const sortNode = sortable({
    id: 'chem-salt-sort',
    name: '酸、碱、盐拖拽分类',
    x: 90,
    y: 196,
    width: 760,
    height: 560,
    mode: 'classify',
    instantCheck: true,
    prompt: '拖拽分类：把下面 6 种物质放进「酸」「碱」「盐」分类框',
    items: [
      { id: 'chem-salt-sort-1', text: 'HCl（盐酸）' },
      { id: 'chem-salt-sort-2', text: 'NaOH（氢氧化钠）' },
      { id: 'chem-salt-sort-3', text: 'NaCl（氯化钠）' },
      { id: 'chem-salt-sort-4', text: 'H₂SO₄（硫酸）' },
      { id: 'chem-salt-sort-5', text: 'Ca(OH)₂（氢氧化钙）' },
      { id: 'chem-salt-sort-6', text: 'Na₂CO₃（碳酸钠）' },
    ],
    categories: [
      { id: 'chem-salt-cat-acid', label: '酸', accepts: ['chem-salt-sort-1', 'chem-salt-sort-4'], color: C.rose },
      { id: 'chem-salt-cat-base', label: '碱', accepts: ['chem-salt-sort-2', 'chem-salt-sort-5'], color: C.cyan },
      { id: 'chem-salt-cat-salt', label: '盐', accepts: ['chem-salt-sort-3', 'chem-salt-sort-6'], color: C.amber },
    ],
    shuffle: true,
    variableName: 'chem_sort',
    explanation: 'HCl、H₂SO₄ 是常见的酸；NaOH、Ca(OH)₂ 是常见的碱；NaCl、Na₂CO₃ 由金属离子和酸根离子构成，属于盐。碳酸钠俗称纯碱，但按组成分类它是盐，不是碱。',
    correctText: '分类正确！酸、碱、盐各归各位，纯碱其实属于盐。',
    wrongText: '再想想电离出的离子：阳离子全是 H⁺ 的是酸，阴离子全是 OH⁻ 的是碱，其余由金属离子和酸根构成的是盐。',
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
      '请一位同学上台把左侧六种物质拖进对应的分类框：HCl 和 H₂SO₄ 是酸，NaOH 和 Ca(OH)₂ 是碱，NaCl 和 Na₂CO₃ 是盐。特别提醒：碳酸钠俗称纯碱、苏打，但按组成分类它属于盐，不是碱，它的水溶液显碱性。每放对一张卡片都会立即得到反馈，全部放对后显示通关反馈。接着切换右侧三个标签页，认识氯化钠、碳酸钠和碳酸氢钠三种常见的盐。最后完成下方选择题，并点击知识卡上的热点复习复分解反应发生的条件。',
    goal: '能按组成把常见物质分为酸、碱、盐，认识常见盐的性质与用途，理解复分解反应发生的条件。',
    points: [
      '酸：HCl、H₂SO₄ 等；碱：NaOH、Ca(OH)₂ 等；盐：NaCl、Na₂CO₃ 等。',
      '氯化钠 NaCl 水溶液呈中性；碳酸钠 Na₂CO₃ 俗称纯碱、苏打，水溶液呈碱性，但按组成属于盐；碳酸氢钠 NaHCO₃ 俗称小苏打。',
      '复分解反应：两种化合物互相交换成分，生成另外两种化合物；生成物中有沉淀、气体或水时才能发生。',
      '中和反应属于复分解反应，因为生成了水。',
    ],
    question: '碳酸钠俗称“纯碱”，它是碱吗？为什么它的水溶液能使酚酞变红？',
    answer: '碳酸钠属于盐，不属于碱；但它的水溶液显碱性，能使无色酚酞变红，所以俗称“纯碱”。',
    operation: '把常见物质拖进「酸」「碱」「盐」分类框（也可先点卡片再点分类框），结果写入变量 chem_sort；切换标签页可查看三种盐的性质；选择题会即时判题并写入 chem_salt_quiz；点击「复分解反应」热点可查看发生条件。',
    board: '复分解反应条件：生成物有沉淀 / 气体 / 水　｜　中和反应属于复分解反应',
    transition: '学了这么多，是时候检验一下了。请翻到下一页，限时完成三道随堂检测题。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 随堂检测
function buildQuizPage(): Page {
  const p = page(
    'chem-page-quiz',
    '酸碱随堂测',
    { type: 'gradient', color: '#F5F9FC', color2: '#E6F0F6', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('chem-quiz-kicker', '07 / 随堂检测 · CHECK YOURSELF');
  const title = pageTitle('chem-quiz-title', '随堂检测：三道题检验你的理解', C.ink, 1480);
  const sub = pageSub('chem-quiz-sub', '两道选择题、一道填空题，限时 60 秒完成；点击「统计结果」查看条件反馈，再点「查看解析」核对答案。', C.body, 1680);
  const num = pageNum('chem-quiz-num', '08 / 30');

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
  const num = pageNum('chem-sim-num', '09 / 30');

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
    '酸碱收获与作业',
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
    x: 1180,
    y: 340,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.06 },
  });
  const glowRose = shape('ellipse', {
    id: 'chem-sum-glow-rose',
    name: '左上酚酞粉光晕',
    x: -20,
    y: -20,
    width: 720,
    height: 720,
    fill: { type: 'solid', color: C.roseBright, opacity: 0.06 },
  });

  const kicker = pageKicker('chem-sum-kicker', '29 / 课堂小结与分层作业 · SUMMARY', C.amberBright);
  const title = pageTitle('chem-sum-title', '课堂小结：把酸碱中和装进口袋', C.onDark, 1400, 50);
  const sub = pageSub(
    'chem-sum-sub',
    '回顾四个关键词，选择适合自己的分层作业；点击投票，说说你最想做的实验。',
    C.onDarkSoft,
    1600,
  );
  const num = pageNum('chem-sum-num', '30 / 30', C.onDarkMuted);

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

// ================================================================ 扩展页通用辅助（第 10–29 页）

interface ExtHead {
  kicker: TextNode;
  title: TextNode;
  sub: TextNode;
  num: TextNode;
  prev: ButtonNode;
  next: ButtonNode;
  footer: TextNode;
}

/** 扩展页页头：栏目标签 + 主标题 + 导语 + 页码角标 + 底部翻页与页脚（深色章节页自动切换浅色文字） */
function extHead(
  prefix: string,
  no: string,
  kickerText: string,
  titleText: string,
  subText: string,
  opts: { dark?: boolean; subWidth?: number; titleWidth?: number } = {},
): ExtHead {
  const dark = !!opts.dark;
  const kicker = pageKicker(`${prefix}-kicker`, kickerText, dark ? C.amberBright : C.cyanDeep);
  const title = pageTitle(`${prefix}-title`, titleText, dark ? C.onDark : C.ink, opts.titleWidth ?? 1540);
  const sub = pageSub(`${prefix}-sub`, subText, dark ? C.onDarkSoft : C.body, opts.subWidth ?? 1660);
  const num = pageNum(`${prefix}-num`, `${no} / 30`, dark ? C.onDarkMuted : C.muted);
  const { prev, next } = navButtons(prefix);
  const footer = footerText(`${prefix}-footer`, '酸碱中和反应探究 · 初中化学互动课件', dark ? C.onDarkMuted : C.muted);
  return { kicker, title, sub, num, prev, next, footer };
}

/** 批量挂入场动画：[节点, 预设, 延迟 ms, 时长 ms]；首项延迟保持 0，保证首屏入场不超 800ms */
function enterList(items: Array<[SceneNode, string, number, number?]>): void {
  for (const [node, preset, delay, duration] of items) {
    animate(node, preset, { startMode: 'delay', delay, duration: duration ?? 480 });
  }
}

/** 扩展页圆角内容卡底板（局部坐标，用于 group 内部） */
function extCardBg(
  id: string,
  width: number,
  height: number,
  opts: { fill?: string; stroke?: string; radius?: number; shadow?: typeof cardShadow | typeof softShadow | typeof darkShadow } = {},
) {
  return shape('roundRect', {
    id,
    name: '卡片底板',
    x: 0,
    y: 0,
    width,
    height,
    radius: opts.radius ?? 24,
    fill: { type: 'solid', color: opts.fill ?? C.card },
    stroke: { color: opts.stroke ?? C.rule, width: 2 },
    shadow: opts.shadow ?? cardShadow,
  });
}

/** 状态横幅：图标 + 文案，默认隐藏，由交互 show / hide 切换（也支持动态文本） */
function extBanner(input: {
  id: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  bg: string;
  border: string;
  icon: string;
  iconColor: string;
  text: string;
  textColor: string;
  fontSize?: number;
  visible?: boolean;
}) {
  const height = input.height ?? 76;
  return group(
    [
      shape('roundRect', {
        id: `${input.id}-bg`,
        name: '状态横幅底板',
        x: 0,
        y: 0,
        width: input.width,
        height,
        radius: Math.min(22, height / 2),
        fill: { type: 'solid', color: input.bg },
        stroke: { color: input.border, width: 1.5 },
        shadow: softShadow,
      }),
      icon({
        id: `${input.id}-icon`,
        name: '状态横幅图标',
        x: 16,
        y: Math.round((height - 32) / 2),
        width: 32,
        height: 32,
        icon: input.icon,
        color: input.iconColor,
        strokeWidth: 2.4,
      }),
      t({
        id: `${input.id}-text`,
        name: '状态横幅文字',
        x: 58,
        y: 0,
        width: input.width - 74,
        height,
        text: input.text,
        style: {
          fontSize: input.fontSize ?? 19,
          fontWeight: 700,
          color: input.textColor,
          valign: 'middle',
          wrap: false,
          lineHeight: 1.35,
        },
      }),
    ],
    {
      id: input.id,
      name: input.name ?? '状态横幅（初始隐藏）',
      x: input.x,
      y: input.y,
      width: input.width,
      height,
      visible: input.visible ?? false,
    },
  );
}

/** 打地鼠按钮：统一尺寸与配色的可点击地鼠 */
function extMoleButton(id: string, label: string, x: number, y: number, tone: 'amber' | 'cyan' | 'rose'): ButtonNode {
  const tones = {
    amber: { background: C.amber, hoverBackground: C.amberBright, textColor: '#3A2400', borderColor: C.amberDeep },
    cyan: { background: C.cyanBright, hoverBackground: '#55D8E0', textColor: '#04333A', borderColor: C.cyanDeep },
    rose: { background: C.rose, hoverBackground: C.roseBright, textColor: '#FFFFFF', borderColor: C.roseInk },
  } as const;
  return btn({
    id,
    name: `地鼠 ${label}`,
    x,
    y,
    width: 184,
    height: 168,
    label: `地鼠 ${label}`,
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'scale',
    style: { ...tones[tone], fontSize: 22, fontWeight: 800, radius: 24, borderWidth: 3, paddingX: 12 },
  });
}

/** 打地鼠盘面：5×2 十只地鼠 + 草地与标题，返回盘面分组与地鼠按钮列表 */
function extMoleBoard(
  prefix: string,
  boardX: number,
  firstTone: 'amber' | 'cyan' | 'rose',
  secondTone: 'amber' | 'cyan' | 'rose',
): { board: ReturnType<typeof group>; moles: ButtonNode[] } {
  const moles: ButtonNode[] = [];
  for (let i = 0; i < 10; i += 1) {
    const row = i < 5 ? 0 : 1;
    const col = i % 5;
    moles.push(extMoleButton(`${prefix}-mole-${i + 1}`, String(i + 1), 28 + col * 220, 96 + row * 184, row === 0 ? firstTone : secondTone));
  }
  const board = group(
    [
      shape('roundRect', {
        id: `${prefix}-board-bg`,
        name: '地鼠农田盘面底板',
        x: 0,
        y: 0,
        width: 1120,
        height: 540,
        radius: 30,
        fill: { type: 'linear', color: '#12324E', color2: '#0B2237', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E78', width: 2 },
        shadow: cardShadow,
      }),
      shape('ellipse', {
        id: `${prefix}-board-glow`,
        name: '盘面光晕',
        x: 760,
        y: 20,
        width: 330,
        height: 330,
        fill: { type: 'solid', color: C.cyanBright, opacity: 0.1 },
      }),
      t({
        id: `${prefix}-board-title`,
        name: '游戏盘面标题',
        x: 34,
        y: 18,
        width: 700,
        height: 42,
        text: '地鼠农田 · 敲击区',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${prefix}-board-sub`,
        name: '游戏盘面说明',
        x: 34,
        y: 58,
        width: 760,
        height: 28,
        text: '每点一只记一次数 · 敲中后地鼠立即消失',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: `${prefix}-board-grass`,
        name: '农田草地装饰',
        x: 28,
        y: 474,
        width: 1064,
        height: 38,
        radius: 19,
        fill: { type: 'solid', color: '#14413A', opacity: 0.9 },
      }),
      ...moles,
    ],
    { id: `${prefix}-board`, name: '打地鼠游戏盘面', x: boardX, y: 210, width: 1120, height: 540 },
  );
  return { board, moles };
}

// ---------------------------------------------------------------- 10 第 05 章 · 闯关挑战营（章节页）
function buildExtCh5Page(): Page {
  const p = page(
    'chem-page-ch5',
    '第 05 章 · 闯关挑战营',
    { type: 'gradient', color: C.navy, color2: '#0D3B52', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x10',
    '10',
    'CHAPTER 05 / 闯关挑战营 · CHALLENGE CAMP',
    '闯关挑战营：用计算与操作拿下中和实验室',
    '本章共 7 页：本章导览 + 6 个挑战——配平打地鼠 ×2、虚拟滴定、指示剂变色、除酸应急决策、限时抢答。',
    { dark: true },
  );

  const glowA = shape('ellipse', {
    id: 'chem-x10-glow-a',
    name: '左上青色光晕',
    x: 1180,
    y: 60,
    width: 560,
    height: 560,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.12 },
  });
  const glowB = shape('ellipse', {
    id: 'chem-x10-glow-b',
    name: '右下琥珀光晕',
    x: 40,
    y: 560,
    width: 520,
    height: 520,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });

  const bigNum = t({
    id: 'chem-x10-big',
    name: '章节大号数字 05',
    x: 90,
    y: 200,
    width: 360,
    height: 230,
    text: '05',
    style: { fontFamily: FONT_EQ, fontSize: 208, fontWeight: 800, color: '#1E5A73', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const bigCap = t({
    id: 'chem-x10-bigcap',
    name: '章节英文标注',
    x: 90,
    y: 436,
    width: 360,
    height: 30,
    text: 'C H A P T E R  0 5',
    style: { fontSize: 17, fontWeight: 700, color: C.amberBright, align: 'center', valign: 'middle', wrap: false, letterSpacing: 4, lineHeight: 1.3 },
  });

  const summaryCard = group(
    [
      extCardBg('chem-x10-sum-bg', 1340, 240, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      icon({
        id: 'chem-x10-sum-icon',
        name: '本章任务图标',
        x: 28,
        y: 24,
        width: 56,
        height: 56,
        icon: 'flag',
        color: C.amberBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1C415C' },
        radius: 16,
      }),
      t({
        id: 'chem-x10-sum-title',
        name: '本章任务标题',
        x: 100,
        y: 22,
        width: 720,
        height: 44,
        text: '本章任务：把知识变成闯关实力',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x10-sum-meta',
        name: '章节进度标注',
        x: 980,
        y: 24,
        width: 332,
        height: 36,
        text: '第 05 章 · 共 07 章',
        style: { fontSize: 19, fontWeight: 700, color: C.amberBright, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x10-sum-meta2',
        name: '本章页数标注',
        x: 980,
        y: 66,
        width: 332,
        height: 32,
        text: '7 页 · 约 14 分钟',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x10-sum-body',
        name: '本章任务正文',
        x: 32,
        y: 92,
        width: 780,
        height: 132,
        text: '前面的章节里，你已经认识了中和反应的宏观现象、微观本质、pH 与指示剂，并完成了实验探究。现在进入闯关挑战营：用配平计算、滑块操作与应急决策，检验知识能不能真正用起来。每闯过一关，都有即时反馈与特效奖励。',
        style: { fontSize: 19.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'chem-x10-summary', name: '本章任务卡片', x: 490, y: 230, width: 1340, height: 240 },
  );

  const missionSpecs = [
    {
      key: '1',
      tag: '第 1–2 关',
      iconName: 'target',
      title: '系数敲地鼠',
      desc: '先给方程式配平，再算出系数之和；和为几，就敲几只地鼠。',
      tone: C.amber,
      toneSoft: '#4A3A1A',
    },
    {
      key: '2',
      tag: '第 3–4 关',
      iconName: 'flask',
      title: '滴定与变色',
      desc: '拖动滑块调控 pH 找到滴定终点，再挑战石蕊、酚酞的变色规律。',
      tone: C.cyanBright,
      toneSoft: '#123F4A',
    },
    {
      key: '3',
      tag: '第 5–6 关',
      iconName: 'shield',
      title: '应急与抢答',
      desc: '为酸性废水选出正确处理方案，限时 3 连击检验反应速度。',
      tone: C.roseBright,
      toneSoft: '#4A2035',
    },
  ] as const;

  const missionCards = missionSpecs.map((spec, index) => {
    const id = `chem-x10-mis-${spec.key}`;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '关卡卡片底板',
          x: 0,
          y: 0,
          width: 510,
          height: 260,
          radius: 26,
          fill: { type: 'linear', color: '#15344F', color2: '#0F2639', angle: 150, opacity: 1 },
          stroke: { color: '#2E5878', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `${id}-icon`,
          name: '关卡图标',
          x: 26,
          y: 24,
          width: 58,
          height: 58,
          icon: spec.iconName,
          color: spec.tone,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.toneSoft },
          radius: 16,
        }),
        t({
          id: `${id}-tag`,
          name: '关卡编号',
          x: 342,
          y: 32,
          width: 142,
          height: 34,
          text: spec.tag,
          style: { fontSize: 17, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '关卡名称',
          x: 28,
          y: 108,
          width: 430,
          height: 46,
          text: spec.title,
          style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${id}-desc`,
          name: '关卡说明',
          x: 28,
          y: 158,
          width: 396,
          height: 86,
          text: spec.desc,
          style: { fontSize: 18.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
        }),
      ],
      { id, name: `关卡预告 ${spec.tag} · ${spec.title}`, x: 90 + index * 550, y: 500, width: 510, height: 260 },
    );
  });

  const routeCard = group(
    [
      shape('roundRect', {
        id: 'chem-x10-route-bg',
        name: '闯关路线底板',
        x: 0,
        y: 0,
        width: 1740,
        height: 54,
        radius: 27,
        fill: { type: 'solid', color: '#12344E' },
        stroke: { color: '#2E5878', width: 1.5 },
      }),
      icon({ id: 'chem-x10-route-icon', name: '路线图标', x: 18, y: 13, width: 28, height: 28, icon: 'list', color: C.amberBright, strokeWidth: 2.3 }),
      t({
        id: 'chem-x10-route-text',
        name: '闯关路线文字',
        x: 58,
        y: 0,
        width: 1656,
        height: 54,
        text: '闯关路线：打地鼠 1 → 打地鼠 2 → 滴定滑块 → 指示剂变色 → 除酸应急 → 限时抢答',
        style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x10-route', name: '闯关路线（初始隐藏）', x: 90, y: 786, width: 1740, height: 54, visible: false },
  );

  const routeBtn = chipBtn({
    id: 'chem-x10-route-btn',
    label: '查看闯关路线',
    x: 90,
    y: 858,
    width: 250,
    height: 54,
    icon: 'list',
    tone: 'dark',
    fontSize: 19,
    radius: 27,
  });
  const badgeBtn = chipBtn({
    id: 'chem-x10-badge-btn',
    label: '领取闯关徽章',
    x: 358,
    y: 858,
    width: 250,
    height: 54,
    icon: 'trophy',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });
  const startBtn = chipBtn({
    id: 'chem-x10-start-btn',
    label: '进入第 1 关',
    x: 1580,
    y: 858,
    width: 250,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });
  const badgeBanner = extBanner({
    id: 'chem-x10-badge',
    name: '闯关徽章横幅（初始隐藏）',
    x: 640,
    y: 858,
    width: 620,
    height: 54,
    bg: '#134E3A',
    border: '#3FCB92',
    icon: 'check',
    iconColor: '#6FE6B4',
    text: '闯关徽章已点亮：计算小达人',
    textColor: '#D9FFEF',
    fontSize: 19,
  });
  const hsBalance = hotspot({
    id: 'chem-x10-hs-balance',
    name: '热点 · 配平口诀',
    x: 536,
    y: 650,
    width: 48,
    height: 48,
    label: '配平口诀',
    tip: '配平顺序：先配金属元素，再配非金属元素，最后用氢、氧原子检查是否守恒；系数为 1 时通常省略，但算系数之和时要记得算进去。',
    color: C.amber,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hsWaste = hotspot({
    id: 'chem-x10-hs-waste',
    name: '热点 · 废水处理',
    x: 1636,
    y: 650,
    width: 48,
    height: 48,
    label: '废水处理',
    tip: '处理酸性废水：加入适量氢氧化钠溶液或石灰乳，边加边用 pH 试纸检测，调节到 pH 接近 7 后再排放。',
    color: C.rose,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const spark = effect({
    id: 'chem-x10-spark',
    name: '闯关徽章星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.amberBright, C.roseBright, C.cyanBright, C.onDark, '#6FE6B4'],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    bigNum,
    bigCap,
    summaryCard,
    ...missionCards,
    routeCard,
    routeBtn,
    badgeBtn,
    badgeBanner,
    startBtn,
    hsBalance,
    hsWaste,
    spark,
    prev,
    next,
    num,
    footer,
  );

  // 交互
  interact(routeBtn, 'click', [act.toggle('chem-x10-route', 'rise')]);
  interact(badgeBtn, 'click', [
    act.show('chem-x10-badge', 'pop'),
    act.show('chem-x10-spark', 'none'),
    act.audio('chem-chime-success', false),
  ]);
  interact(startBtn, 'click', [act.goto('chem-page-mole1')]);
  clickPop(routeBtn);
  clickPop(badgeBtn);
  clickPop(startBtn);
  clickPop(hsBalance);
  clickPop(hsWaste);
  missionCards.forEach((card) => hoverLift(card));

  // 入场节奏
  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 80, 580],
    [sub, 'fadeIn', 160, 460],
    [bigNum, 'zoomIn', 220, 560],
    [bigCap, 'fadeIn', 280, 420],
    [summaryCard, 'riseIn', 300, 560],
    [missionCards[0], 'riseIn', 400, 520],
    [missionCards[1], 'riseIn', 470, 520],
    [missionCards[2], 'riseIn', 540, 520],
    [routeBtn, 'zoomIn', 640, 460],
    [badgeBtn, 'zoomIn', 680, 460],
    [startBtn, 'zoomIn', 740, 460],
    [hsBalance, 'zoomIn', 820, 420],
    [hsWaste, 'zoomIn', 860, 420],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(glowA, 'pulseLoop', 0, 3200);
  startLoop(glowB, 'pulseLoop', 0, 3600);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第 05 章「闯关挑战营」。请同学们先看左侧的大号数字 05 和本章任务卡：前面的课我们已经认识了中和反应的宏观现象、微观本质、pH 与指示剂，还亲手做了实验，现在要把这些知识变成真正的解题能力。本章 6 个挑战、共 7 页、三个小关卡：第 1、2 关是系数敲地鼠，要先配平方程式、算出系数之和，结果是几就敲几只地鼠；第 3、4 关是滴定滑块和指示剂变色挑战；第 5、6 关是除酸应急决策和限时抢答。点击「查看闯关路线」可以看到完整的闯关顺序，点击「领取闯关徽章」可以点亮属于本章的徽章，点击「进入第 1 关」直接开始。',
    goal: '以章节过场页的形式介绍第 05 章「闯关挑战营」的三类小游戏与闯关路线，激发学生的参与兴趣。',
    points: [
      '本章共 7 页、6 个挑战、三个小关卡：系数敲地鼠、滴定与变色、应急与抢答。',
      '闯关路线：打地鼠 1 → 打地鼠 2 → 滴定滑块 → 指示剂变色 → 除酸应急 → 限时抢答。',
      '每一关都把中和反应的知识变成可操作、可即时反馈的任务。',
      '点击热点可以随时查看配平口诀与废水处理要点。',
    ],
    question: '在开始闯关之前，谁能先说出中和反应“宏观、微观、符号”三个层面的关键词？',
    answer: '宏观：酚酞红色恰好褪去并放热；微观：H⁺ 与 OH⁻ 结合生成 H₂O；符号：酸 + 碱 → 盐 + 水。',
    operation: '点击「查看闯关路线」切换隐藏的路线条；点击「领取闯关徽章」显示徽章并播放星光特效与通关提示音；点击「进入第 1 关」跳转到打地鼠第 1 关页面；两个热点可点击查看配平口诀与废水处理要点。',
    board: '第 05 章 闯关挑战营：打地鼠 ×2 → 滴定滑块 → 指示剂变色 → 除酸应急 → 限时抢答',
    transition: '路线看清了，就先从最有趣的第 1 关开始——系数敲地鼠，准备配平方程式！',
  });
  return p;
}

// ---------------------------------------------------------------- 11 打地鼠第 1 关 · 配平系数之和
function buildExtMole1Page(): Page {
  const p = page(
    'chem-page-mole1',
    '打地鼠第 1 关 · 配平系数之和',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x11',
    '11',
    '10 / 闯关第 1 关 · 系数敲地鼠',
    '系数敲地鼠：配平后系数之和是几？',
    '先把方程式配平，再把四个系数相加；结果是多少，就敲多少只地鼠。',
  );

  const { board, moles } = extMoleBoard('chem-x11', 90, 'amber', 'rose');

  const taskCard = group(
    [
      extCardBg('chem-x11-task-bg', 580, 270),
      icon({
        id: 'chem-x11-task-icon',
        name: '配平挑战图标',
        x: 24,
        y: 18,
        width: 46,
        height: 46,
        icon: 'edit',
        color: C.amberDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.amberPale },
        radius: 13,
      }),
      t({
        id: 'chem-x11-task-title',
        name: '第 1 关标题',
        x: 84,
        y: 16,
        width: 330,
        height: 42,
        text: '第 1 关 · 配平挑战',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x11-task-tag',
        name: '第 1 关目标标签',
        x: 400,
        y: 20,
        width: 156,
        height: 34,
        text: '目标：系数之和',
        style: { fontSize: 16, fontWeight: 600, color: C.amberDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x11-task-eq',
        name: '待配平化学方程式',
        x: 28,
        y: 78,
        width: 524,
        height: 76,
        text: '__NaOH + __H₂SO₄ =\n__Na₂SO₄ + __H₂O',
        style: { fontFamily: FONT_EQ, fontSize: 29, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
      t({
        id: 'chem-x11-task-desc',
        name: '第 1 关任务说明',
        x: 28,
        y: 160,
        width: 524,
        height: 96,
        text: '任务：给横线处填上配平系数（系数 1 也要算进求和），再把四个系数相加——总和是几，就敲几只地鼠。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-x11-task', name: '第 1 关任务卡', x: 1250, y: 210, width: 580, height: 270 },
  );

  const readoutCard = group(
    [
      shape('roundRect', {
        id: 'chem-x11-readout-bg',
        name: '敲击计数底板',
        x: 0,
        y: 0,
        width: 580,
        height: 124,
        radius: 22,
        fill: { type: 'linear', color: '#102E52', color2: '#0A1B33', angle: 150, opacity: 1 },
        stroke: { color: C.darkLine, width: 1.5 },
        shadow: darkShadow,
      }),
      t({
        id: 'chem-x11-readout-hits',
        name: '已敲击数量动态文本',
        x: 26,
        y: 12,
        width: 528,
        height: 52,
        text: '已敲击：{{chem_mole_hits}} / 6 只地鼠',
        style: { fontFamily: FONT_EQ, fontSize: 36, fontWeight: 800, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x11-readout-sub',
        name: '敲击计数说明',
        x: 26,
        y: 78,
        width: 528,
        height: 28,
        text: '敲够总和立即过关；敲过头就提醒重来。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x11-readout', name: '敲击计数卡', x: 1250, y: 500, width: 580, height: 124 },
  );

  const hintBtn = chipBtn({
    id: 'chem-x11-hint-btn',
    label: '配平小贴士',
    x: 1250,
    y: 644,
    width: 270,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const restartBtn = chipBtn({
    id: 'chem-x11-restart-btn',
    label: '重新开始',
    x: 1558,
    y: 644,
    width: 272,
    height: 54,
    icon: 'refresh',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });

  const okBanner = extBanner({
    id: 'chem-x11-ok',
    name: '过关横幅（初始隐藏）',
    x: 1250,
    y: 718,
    width: 580,
    height: 76,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '回答正确！系数之和 = 6，成功过关！',
    textColor: C.greenDark,
  });
  const overBanner = extBanner({
    id: 'chem-x11-over',
    name: '敲多提醒横幅（初始隐藏）',
    x: 1250,
    y: 718,
    width: 580,
    height: 76,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'warning',
    iconColor: C.amberDeep,
    text: '敲多了！点「重新开始」再敲一次',
    textColor: C.amberInk,
  });
  const hintBanner = extBanner({
    id: 'chem-x11-hint',
    name: '配平小贴士横幅（初始隐藏）',
    x: 1250,
    y: 806,
    width: 580,
    height: 80,
    bg: C.cyanPale,
    border: C.cyanLine,
    icon: 'lightbulb',
    iconColor: C.cyanDeep,
    text: 'Na₂SO₄ 含 2 个 Na → 需 2 个 NaOH；再配平 H、O。',
    textColor: C.cyanDark,
    fontSize: 17.5,
  });

  const tipIcon = icon({
    id: 'chem-x11-tip-icon',
    name: '规则图标',
    x: 24,
    y: 26,
    width: 54,
    height: 54,
    icon: 'lightbulb',
    color: C.amberDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: '#FDE6B8' },
    radius: 15,
  });
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'chem-x11-tip-bg',
        name: '规则卡片底板',
        x: 0,
        y: 0,
        width: 1120,
        height: 112,
        radius: 22,
        fill: { type: 'solid', color: '#FFF8E8' },
        stroke: { color: '#F0D49A', width: 2 },
        shadow: cardShadow,
      }),
      tipIcon,
      t({
        id: 'chem-x11-tip-title',
        name: '规则标题',
        x: 92,
        y: 14,
        width: 600,
        height: 38,
        text: '闯关规则',
        style: { fontSize: 23, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x11-tip-body',
        name: '规则正文',
        x: 28,
        y: 54,
        width: 1064,
        height: 48,
        text: '① 先配平方程式 → ② 算出四个系数之和 → ③ 敲出对应数量的地鼠。每只地鼠只能敲一次，数量正确自动过关并撒彩带！',
        style: { fontSize: 18.5, fontWeight: 400, color: '#5B430B', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-x11-tip', name: '闯关规则卡片', x: 90, y: 770, width: 1120, height: 112 },
  );

  const confetti = effect({
    id: 'chem-x11-confetti',
    name: '过关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.amberBright, C.roseBright, C.cyanBright, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    board,
    taskCard,
    readoutCard,
    hintBtn,
    restartBtn,
    okBanner,
    overBanner,
    hintBanner,
    tipCard,
    confetti,
    prev,
    next,
    num,
    footer,
  );

  // 每只地鼠：敲击 → 隐藏自己 → 计数 +1 → 条件分支判断是否过关 / 敲多
  moles.forEach((mole) => {
    interact(mole, 'click', [
      act.audio('chem-chime-click', false),
      act.hide(mole.id, 'pop'),
      act.addVar('chem_mole_hits', '1'),
      act.branch(
        when('chem_mole_hits', 'eq', '6'),
        [
          act.hide('chem-x11-over', 'fade'),
          act.show('chem-x11-ok', 'pop'),
          act.show('chem-x11-confetti', 'none'),
          act.audio('chem-chime-success', false),
        ],
        [
          act.branch(when('chem_mole_hits', 'gt', '6'), [
            act.hide('chem-x11-ok', 'fade'),
            act.hide('chem-x11-confetti', 'none'),
            act.show('chem-x11-over', 'pop'),
            act.audio('chem-chime-alert', false),
          ]),
        ],
      ),
    ]);
    clickPop(mole);
  });
  interact(hintBtn, 'click', [act.toggle('chem-x11-hint', 'rise')]);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_mole_hits', '0'),
    act.hide('chem-x11-ok', 'fade'),
    act.hide('chem-x11-over', 'fade'),
    act.hide('chem-x11-hint', 'fade'),
    act.hide('chem-x11-confetti', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_mole_hits', '0'),
    act.hide('chem-x11-ok', 'none'),
    act.hide('chem-x11-over', 'none'),
    act.hide('chem-x11-hint', 'none'),
    act.hide('chem-x11-confetti', 'none'),
  ]);
  clickPop(hintBtn);
  clickPop(restartBtn);

  // 入场节奏
  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [board, 'zoomIn', 210, 640],
    [taskCard, 'slideInRight', 300, 600],
    [readoutCard, 'riseIn', 400, 520],
    [hintBtn, 'zoomIn', 470, 460],
    [restartBtn, 'zoomIn', 520, 470],
    [tipCard, 'riseIn', 580, 520],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(tipIcon, 'breathe', 1000, 2600);
  startLoop(moles[9], 'sway', 1300, 3200);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到闯关第 1 关「系数敲地鼠」。请看右侧任务卡上的方程式：__NaOH + __H₂SO₄ = __Na₂SO₄ + __H₂O。请同学们先在心里配平：Na₂SO₄ 里有 2 个 Na，所以 NaOH 前面要填 2；2 个 NaOH 提供 2 个 H 和 2 个 OH，正好和 1 个 H₂SO₄ 生成 2 个 H₂O。所以系数依次是 2、1、1、2，把它们相加：2 + 1 + 1 + 2 = 6。答案就是 6，因此要敲 6 只地鼠。现在请同学到屏幕上点击任意 6 只地鼠，每敲一只，右侧“已敲击 x / 6 只地鼠”就会增加 1，被敲中的地鼠会消失。敲到第 6 只时会弹出绿色过关横幅并撒彩带；如果不小心多敲了，会出现橙色提醒，点「重新开始」就能重置全部地鼠。想不起来配平顺序时，可以点「配平小贴士」或左侧的配平口诀热点。',
    goal: '通过「打地鼠计数」游戏巩固化学方程式配平：先配平，再计算系数之和，并用“结果是几就敲几只”的规则检验答案。',
    points: [
      '配平 __NaOH + __H₂SO₄ = __Na₂SO₄ + __H₂O，系数依次为 2、1、1、2。',
      '系数之和 = 2 + 1 + 1 + 2 = 6，因此要敲 6 只地鼠；系数 1 也要计入求和。',
      '点击地鼠会隐藏地鼠并累加变量 chem_mole_hits，右侧动态文本实时显示已敲击数量。',
      '敲到 6 只触发过关横幅与彩带；超过 6 只触发橙色提醒，可点「重新开始」重置。',
    ],
    question: '为什么 NaOH 前面要填 2，而不是 1？如果 NaOH 前填 1，方程式还配平吗？',
    answer: '因为 Na₂SO₄ 中含有 2 个 Na 原子，而每个 NaOH 只提供 1 个 Na，所以需要 2 个 NaOH；填 1 时钠原子不守恒，方程式没有配平。',
    operation: '依次点击盘面上任意 6 只地鼠即可过关；点击「配平小贴士」切换提示横幅；点击「重新开始」会先把 chem_mole_hits 置 0，再调用 resetPage 恢复全部 10 只地鼠；页面进入时自动重置变量与所有横幅。',
    board: '配平口诀：先金属，后非金属，最后用氢、氧查守恒　｜　2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O，系数和 6',
    transition: '第 1 关顺利通过！第 2 关把胃药里的氢氧化铝搬上战场，系数更大，可要看仔细咯。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 打地鼠第 2 关 · 胃药配平
function buildExtMole2Page(): Page {
  const p = page(
    'chem-page-mole2',
    '打地鼠第 2 关 · 胃药配平',
    { type: 'gradient', color: '#F5FAFD', color2: '#E4F1F6', angle: 158 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x12',
    '12',
    '11 / 闯关第 2 关 · 胃药配平',
    '打地鼠第 2 关：胃药配平大挑战',
    'Al(OH)₃ 是常见胃药成分，它和胃酸里的 HCl 反应，系数之和是几就敲几只地鼠。',
  );

  const { board, moles } = extMoleBoard('chem-x12', 710, 'cyan', 'amber');

  const taskCard = group(
    [
      extCardBg('chem-x12-task-bg', 620, 270),
      icon({
        id: 'chem-x12-task-icon',
        name: '胃药配平图标',
        x: 24,
        y: 18,
        width: 46,
        height: 46,
        icon: 'flask',
        color: C.rose,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.rosePale },
        radius: 13,
      }),
      t({
        id: 'chem-x12-task-title',
        name: '第 2 关标题',
        x: 84,
        y: 16,
        width: 330,
        height: 42,
        text: '第 2 关 · 胃药配平',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x12-task-tag',
        name: '第 2 关目标标签',
        x: 420,
        y: 20,
        width: 176,
        height: 34,
        text: '目标：系数之和',
        style: { fontSize: 16, fontWeight: 600, color: C.roseInk, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x12-task-eq',
        name: '待配平胃药方程式',
        x: 28,
        y: 78,
        width: 564,
        height: 76,
        text: '__Al(OH)₃ + __HCl =\n__AlCl₃ + __H₂O',
        style: { fontFamily: FONT_EQ, fontSize: 29, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
      }),
      t({
        id: 'chem-x12-task-desc',
        name: '第 2 关任务说明',
        x: 28,
        y: 160,
        width: 564,
        height: 96,
        text: '任务：胃药中的 Al(OH)₃ 与胃酸中的 HCl 发生中和反应。配平后把四个系数相加，注意系数 1 也要计入求和。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-x12-task', name: '第 2 关任务卡', x: 90, y: 210, width: 620, height: 270 },
  );

  const readoutCard = group(
    [
      shape('roundRect', {
        id: 'chem-x12-readout-bg',
        name: '第 2 关敲击计数底板',
        x: 0,
        y: 0,
        width: 620,
        height: 124,
        radius: 22,
        fill: { type: 'linear', color: '#102E52', color2: '#0A1B33', angle: 150, opacity: 1 },
        stroke: { color: C.darkLine, width: 1.5 },
        shadow: darkShadow,
      }),
      t({
        id: 'chem-x12-readout-hits',
        name: '第 2 关已敲击数量动态文本',
        x: 26,
        y: 12,
        width: 568,
        height: 52,
        text: '已敲击：{{chem_mole2_hits}} / 8 只地鼠',
        style: { fontFamily: FONT_EQ, fontSize: 36, fontWeight: 800, color: C.cyanBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x12-readout-sub',
        name: '第 2 关敲击计数说明',
        x: 26,
        y: 78,
        width: 568,
        height: 28,
        text: '第 2 关目标：配平后系数之和是几，就敲几只。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x12-readout', name: '第 2 关敲击计数卡', x: 90, y: 500, width: 620, height: 124 },
  );

  const hintBtn = chipBtn({
    id: 'chem-x12-hint-btn',
    label: '配平小贴士',
    x: 90,
    y: 644,
    width: 290,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const restartBtn = chipBtn({
    id: 'chem-x12-restart-btn',
    label: '重新开始',
    x: 396,
    y: 644,
    width: 314,
    height: 54,
    icon: 'refresh',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });

  const okBanner = extBanner({
    id: 'chem-x12-ok',
    name: '第 2 关过关横幅（初始隐藏）',
    x: 90,
    y: 718,
    width: 620,
    height: 76,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '回答正确！系数之和 = 8，第 2 关通关！',
    textColor: C.greenDark,
  });
  const overBanner = extBanner({
    id: 'chem-x12-over',
    name: '第 2 关敲多提醒横幅（初始隐藏）',
    x: 90,
    y: 718,
    width: 620,
    height: 76,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'warning',
    iconColor: C.amberDeep,
    text: '敲多了！点「重新开始」再敲一次',
    textColor: C.amberInk,
  });
  const hintBanner = extBanner({
    id: 'chem-x12-hint',
    name: '第 2 关配平小贴士横幅（初始隐藏）',
    x: 90,
    y: 806,
    width: 620,
    height: 80,
    bg: C.cyanPale,
    border: C.cyanLine,
    icon: 'lightbulb',
    iconColor: C.cyanDeep,
    text: 'Al(OH)₃ 含 3 个 OH → 需 3 个 HCl，生成 3 个 H₂O。',
    textColor: C.cyanDark,
    fontSize: 17.5,
  });

  const tipIcon = icon({
    id: 'chem-x12-tip-icon',
    name: '第 2 关规则图标',
    x: 24,
    y: 26,
    width: 54,
    height: 54,
    icon: 'shield',
    color: C.cyanDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.cyanPale },
    radius: 15,
  });
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'chem-x12-tip-bg',
        name: '第 2 关规则卡片底板',
        x: 0,
        y: 0,
        width: 850,
        height: 112,
        radius: 22,
        fill: { type: 'solid', color: '#EAF7FA' },
        stroke: { color: C.cyanLine, width: 2 },
        shadow: cardShadow,
      }),
      tipIcon,
      t({
        id: 'chem-x12-tip-title',
        name: '第 2 关规则标题',
        x: 92,
        y: 14,
        width: 600,
        height: 38,
        text: '第 2 关规则',
        style: { fontSize: 23, fontWeight: 800, color: C.cyanDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x12-tip-body',
        name: '第 2 关规则正文',
        x: 28,
        y: 54,
        width: 794,
        height: 48,
        text: '先配平 __Al(OH)₃ + __HCl = __AlCl₃ + __H₂O，再把四个系数相加；结果是几就敲几只地鼠，敲对即过关！',
        style: { fontSize: 18, fontWeight: 400, color: C.cyanDark, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-x12-tip', name: '第 2 关规则卡片', x: 710, y: 770, width: 850, height: 112 },
  );

  const nextBtn = chipBtn({
    id: 'chem-x12-next-btn',
    label: '下一关',
    x: 1590,
    y: 800,
    width: 240,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });

  const confetti = effect({
    id: 'chem-x12-confetti',
    name: '第 2 关过关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.cyanBright, C.amberBright, C.roseBright, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    taskCard,
    readoutCard,
    hintBtn,
    restartBtn,
    okBanner,
    overBanner,
    hintBanner,
    tipCard,
    nextBtn,
    board,
    confetti,
    prev,
    next,
    num,
    footer,
  );

  moles.forEach((mole) => {
    interact(mole, 'click', [
      act.audio('chem-chime-click', false),
      act.hide(mole.id, 'pop'),
      act.addVar('chem_mole2_hits', '1'),
      act.branch(
        when('chem_mole2_hits', 'eq', '8'),
        [
          act.hide('chem-x12-over', 'fade'),
          act.show('chem-x12-ok', 'pop'),
          act.show('chem-x12-confetti', 'none'),
          act.audio('chem-chime-success', false),
        ],
        [
          act.branch(when('chem_mole2_hits', 'gt', '8'), [
            act.hide('chem-x12-ok', 'fade'),
            act.hide('chem-x12-confetti', 'none'),
            act.show('chem-x12-over', 'pop'),
            act.audio('chem-chime-alert', false),
          ]),
        ],
      ),
    ]);
    clickPop(mole);
  });
  interact(hintBtn, 'click', [act.toggle('chem-x12-hint', 'rise')]);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_mole2_hits', '0'),
    act.hide('chem-x12-ok', 'fade'),
    act.hide('chem-x12-over', 'fade'),
    act.hide('chem-x12-hint', 'fade'),
    act.hide('chem-x12-confetti', 'none'),
    act.resetPage(),
  ]);
  interact(nextBtn, 'click', [act.goto('chem-page-titrate')]);
  interact(p, 'pageEnter', [
    act.setVar('chem_mole2_hits', '0'),
    act.hide('chem-x12-ok', 'none'),
    act.hide('chem-x12-over', 'none'),
    act.hide('chem-x12-hint', 'none'),
    act.hide('chem-x12-confetti', 'none'),
  ]);
  clickPop(hintBtn);
  clickPop(restartBtn);
  clickPop(nextBtn);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [taskCard, 'slideInLeft', 210, 600],
    [readoutCard, 'riseIn', 320, 520],
    [hintBtn, 'zoomIn', 400, 460],
    [restartBtn, 'zoomIn', 450, 470],
    [board, 'zoomIn', 300, 640],
    [tipCard, 'riseIn', 560, 520],
    [nextBtn, 'zoomIn', 640, 470],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(tipIcon, 'breathe', 1000, 2600);
  startLoop(moles[9], 'sway', 1300, 3200);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到打地鼠第 2 关。这一次的方程式来自胃药：__Al(OH)₃ + __HCl = __AlCl₃ + __H₂O。请同学们一起配平：AlCl₃ 里有 1 个 Al，所以 Al(OH)₃ 前面是 1；1 个 Al(OH)₃ 含 3 个 OH，需要 3 个 HCl 来提供 3 个 H，同时生成 3 个 H₂O，Cl 也正好是 3 个。所以系数是 1、3、1、3，求和得到 1 + 3 + 1 + 3 = 8。答案就是 8，要敲 8 只地鼠。请同学到右侧盘面上点击 8 只地鼠，看读数“已敲击 x / 8 只地鼠”逐步增加；打满 8 只时会弹出绿色横幅并撒彩带，多敲则会收到橙色提醒。点「重新开始」可以恢复全部 10 只地鼠重新挑战。配平有困难时可以看「配平小贴士」，通关后点「下一关」进入滴定滑块挑战。',
    goal: '在更复杂的胃药中和反应中练习配平与系数求和，体验“算对数量再敲地鼠”的即时反馈。',
    points: [
      '配平 __Al(OH)₃ + __HCl = __AlCl₃ + __H₂O，系数依次为 1、3、1、3。',
      '系数之和 = 1 + 3 + 1 + 3 = 8，因此要敲 8 只地鼠。',
      'Al(OH)₃ 含 3 个 OH，需要 3 个 HCl 提供 3 个 H，生成 3 个 H₂O。',
      '敲到 8 只触发过关横幅与彩带，超过 8 只触发提醒；「重新开始」会重置计数与全部地鼠。',
    ],
    question: '为什么这个方程式里 HCl 前面的系数是 3？如果写成 2 会怎样？',
    answer: 'Al(OH)₃ 中有 3 个 OH，需要 3 个 H⁺ 才能全部结合成水，所以需要 3 个 HCl；若写成 2，氢原子和氯原子都不守恒，方程式没有配平。',
    operation: '点击盘面上任意 8 只地鼠过关；「配平小贴士」切换提示横幅；「重新开始」先把 chem_mole2_hits 置 0 再调用 resetPage 恢复 10 只地鼠；「下一关」跳转到滴定滑块挑战页；页面进入时自动重置变量与横幅。',
    board: 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O，系数和 1 + 3 + 1 + 3 = 8',
    transition: '两关打地鼠都通关了！接下来把战场搬到烧杯里，拖动滑块找出滴定终点。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 闯关第 3 关 · 滴定终点滑块
function buildExtTitratePage(): Page {
  const p = page(
    'chem-page-titrate',
    '滴定终点滑块挑战',
    { type: 'gradient', color: '#EEF8FB', color2: '#DDF0F6', angle: 155 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x13',
    '13',
    '12 / 闯关第 3 关 · 虚拟滴定滑块',
    '滴定终点闯关：把 pH 调到刚刚好',
    '拖动滑块逐滴加入稀盐酸，点击「确认滴定状态」判断是否恰好中和，找到红色恰好褪去的终点。',
  );

  // 左侧：虚拟烧杯舞台
  const hsEnd = hotspot({
    id: 'chem-x13-hs',
    name: '热点 · 终点判断',
    x: 852,
    y: 88,
    width: 56,
    height: 56,
    label: '终点判断',
    tip: '当最后一滴盐酸加入后红色恰好褪去，且半分钟内不恢复红色，说明 NaOH 与 HCl 恰好完全反应。此时溶液呈中性，pH = 7。',
    color: C.amber,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const pinkLiquid = shape('roundRect', {
    id: 'chem-x13-pink',
    name: '红色液体（NaOH + 酚酞）',
    x: 318,
    y: 356,
    width: 284,
    height: 116,
    radius: 16,
    fill: { type: 'linear', color: '#FF9FC4', color2: '#E2508A', angle: 90, opacity: 0.95 },
  });
  const clearLiquid = shape('roundRect', {
    id: 'chem-x13-clear',
    name: '无色液体（恰好中和或酸过量）',
    x: 318,
    y: 356,
    width: 284,
    height: 116,
    radius: 16,
    fill: { type: 'linear', color: '#DDF6FB', color2: '#9BDDEA', angle: 90, opacity: 0.82 },
    visible: false,
  });
  const drop = shape('ellipse', {
    id: 'chem-x13-drop',
    name: '盐酸液滴',
    x: 445,
    y: 278,
    width: 12,
    height: 20,
    fill: { type: 'solid', color: C.rose },
  });

  const stage = group(
    [
      shape('roundRect', {
        id: 'chem-x13-stage-bg',
        name: '滴定舞台底板',
        x: 0,
        y: 0,
        width: 960,
        height: 560,
        radius: 28,
        fill: { type: 'linear', color: '#0E2C45', color2: '#0A1D31', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E78', width: 2 },
        shadow: cardShadow,
      }),
      shape('ellipse', {
        id: 'chem-x13-stage-glow',
        name: '舞台光晕',
        x: 560,
        y: 20,
        width: 360,
        height: 360,
        fill: { type: 'solid', color: C.cyanBright, opacity: 0.08 },
      }),
      t({
        id: 'chem-x13-stage-title',
        name: '滴定舞台标题',
        x: 32,
        y: 18,
        width: 600,
        height: 44,
        text: '滴定终点闯关 · 虚拟烧杯',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x13-stage-sub',
        name: '滴定舞台说明',
        x: 32,
        y: 64,
        width: 760,
        height: 30,
        text: '初始：10 mL NaOH 溶液 + 2 滴酚酞；拖动滑块 = 逐滴加入稀盐酸',
        style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: 'chem-x13-bench',
        name: '实验台面',
        x: 32,
        y: 470,
        width: 896,
        height: 22,
        radius: 11,
        fill: { type: 'solid', color: '#123A52' },
      }),
      shape('roundRect', {
        id: 'chem-x13-beaker',
        name: '烧杯杯身',
        x: 300,
        y: 250,
        width: 320,
        height: 236,
        radius: 26,
        fill: { type: 'none' },
        stroke: { color: '#8FD8E6', width: 6 },
      }),
      shape('ellipse', {
        id: 'chem-x13-beaker-rim',
        name: '烧杯杯口',
        x: 288,
        y: 236,
        width: 344,
        height: 30,
        fill: { type: 'none' },
        stroke: { color: '#8FD8E6', width: 5 },
      }),
      shape('rect', {
        id: 'chem-x13-mark-1',
        name: '刻度线 1',
        x: 316,
        y: 300,
        width: 34,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('rect', {
        id: 'chem-x13-mark-2',
        name: '刻度线 2',
        x: 316,
        y: 328,
        width: 34,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('rect', {
        id: 'chem-x13-mark-3',
        name: '刻度线 3',
        x: 316,
        y: 356,
        width: 34,
        height: 3,
        radius: 1.5,
        fill: { type: 'solid', color: '#8FD8E6', opacity: 0.6 },
      }),
      shape('ellipse', {
        id: 'chem-x13-shine',
        name: '杯壁反光',
        x: 332,
        y: 272,
        width: 54,
        height: 14,
        fill: { type: 'solid', color: '#FFFFFF', opacity: 0.28 },
      }),
      pinkLiquid,
      clearLiquid,
      t({
        id: 'chem-x13-beaker-label',
        name: '烧杯标注',
        x: 664,
        y: 330,
        width: 270,
        height: 34,
        text: '烧杯：NaOH + 酚酞',
        style: { fontSize: 20, fontWeight: 700, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x13-beaker-sub',
        name: '烧杯说明',
        x: 664,
        y: 368,
        width: 270,
        height: 28,
        text: '10 mL NaOH 溶液',
        style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x13-goal-label',
        name: '终点目标标注',
        x: 664,
        y: 408,
        width: 270,
        height: 28,
        text: '目标：红色恰好褪去（pH = 7）',
        style: { fontSize: 15.5, fontWeight: 700, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('ellipse', {
        id: 'chem-x13-bulb',
        name: '胶头滴管胶头',
        x: 420,
        y: 86,
        width: 56,
        height: 58,
        fill: { type: 'solid', color: C.amber },
      }),
      shape('ellipse', {
        id: 'chem-x13-bulb-hi',
        name: '胶头高光',
        x: 430,
        y: 94,
        width: 14,
        height: 18,
        fill: { type: 'solid', color: '#FFD58A', opacity: 0.85 },
      }),
      shape('roundRect', {
        id: 'chem-x13-stem',
        name: '滴管管身',
        x: 438,
        y: 144,
        width: 18,
        height: 104,
        radius: 9,
        fill: { type: 'solid', color: '#E8F5FA' },
        stroke: { color: '#9CCFDD', width: 2 },
      }),
      shape('roundRect', {
        id: 'chem-x13-dropper-tip',
        name: '滴管尖嘴',
        x: 442,
        y: 242,
        width: 10,
        height: 30,
        radius: 5,
        fill: { type: 'solid', color: '#E8F5FA' },
        stroke: { color: '#9CCFDD', width: 2 },
      }),
      drop,
      t({
        id: 'chem-x13-dropper-label',
        name: '滴管标注',
        x: 500,
        y: 108,
        width: 260,
        height: 32,
        text: '胶头滴管 · 稀盐酸',
        style: { fontSize: 20, fontWeight: 700, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x13-dropper-sub',
        name: '滴管说明',
        x: 500,
        y: 144,
        width: 260,
        height: 28,
        text: '逐滴滴加并振荡',
        style: { fontSize: 16, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: 'chem-x13-readout-bg',
        name: '滴定读数底板',
        x: 32,
        y: 500,
        width: 896,
        height: 42,
        radius: 12,
        fill: { type: 'solid', color: '#0A2236' },
        stroke: { color: '#2A5A72', width: 1.5 },
      }),
      t({
        id: 'chem-x13-readout',
        name: '滴定状态动态文本',
        x: 48,
        y: 504,
        width: 864,
        height: 34,
        text: "当前滴数：{{chem_tit_drops}} 滴 ｜ 溶液状态：{{chem_tit_drops < 7 ? '碱性 · 红色' : chem_tit_drops == 7 ? '中性 · 恰好褪色' : '酸性 · 无色'}}",
        style: { fontSize: 20, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      hsEnd,
    ],
    { id: 'chem-x13-stage', name: '滴定终点舞台', x: 90, y: 210, width: 960, height: 560 },
  );

  const titSlider = slider({
    id: 'chem-x13-slider',
    name: '滴加稀盐酸滴数滑块',
    x: 24,
    y: 78,
    width: 692,
    height: 110,
    label: '已滴加稀盐酸',
    min: 0,
    max: 14,
    step: 1,
    value: 0,
    unit: '滴',
    decimals: 0,
    showValue: true,
    variableName: 'chem_tit_drops',
    syncFromVariable: true,
    trackColor: '#D5E8EE',
    fillColor: C.cyan,
    thumbColor: C.amber,
    textColor: C.ink,
    fontSize: 21,
  });
  const sliderCard = group(
    [
      extCardBg('chem-x13-slider-bg', 740, 300),
      icon({
        id: 'chem-x13-slider-icon',
        name: '滑块卡图标',
        x: 24,
        y: 16,
        width: 46,
        height: 46,
        icon: 'target',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({
        id: 'chem-x13-slider-title',
        name: '滑块卡标题',
        x: 84,
        y: 16,
        width: 500,
        height: 44,
        text: '拖动滑块：逐滴加入稀盐酸',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      titSlider,
      t({
        id: 'chem-x13-slider-hint',
        name: '滴定比例提示',
        x: 24,
        y: 196,
        width: 692,
        height: 36,
        text: '提示：NaOH 与 HCl 按 1 : 1 反应，本实验恰好中和需要 7 滴稀盐酸。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: 'chem-x13-slider-readout',
        name: '滴数与酸碱性动态文本',
        x: 24,
        y: 238,
        width: 692,
        height: 40,
        text: "当前滴数：{{chem_tit_drops}} 滴 ｜ 酸碱性：{{chem_tit_drops < 7 ? '碱性' : chem_tit_drops == 7 ? '中性' : '酸性'}}",
        style: { fontSize: 22, fontWeight: 800, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x13-slider-card', name: '滴定滑块控制卡', x: 1090, y: 210, width: 740, height: 300 },
  );

  const confirmBtn = chipBtn({
    id: 'chem-x13-confirm',
    label: '确认滴定状态',
    x: 24,
    y: 32,
    width: 300,
    height: 58,
    icon: 'target',
    tone: 'cyan',
    fontSize: 21,
    radius: 29,
  });
  const resetBtn = chipBtn({
    id: 'chem-x13-reset',
    label: '重置滴定',
    x: 344,
    y: 32,
    width: 220,
    height: 58,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
    radius: 29,
  });
  const controlCard = group(
    [
      extCardBg('chem-x13-control-bg', 740, 120),
      confirmBtn,
      resetBtn,
      t({
        id: 'chem-x13-control-goal',
        name: '控制区目标标注',
        x: 580,
        y: 40,
        width: 136,
        height: 42,
        text: '目标 pH = 7',
        style: { fontSize: 18, fontWeight: 700, color: C.cyanDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-x13-control', name: '滴定确认控制卡', x: 1090, y: 530, width: 740, height: 120 },
  );

  const baseBanner = extBanner({
    id: 'chem-x13-base',
    name: '碱性区提示横幅（初始隐藏）',
    x: 1090,
    y: 670,
    width: 740,
    height: 76,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'warning',
    iconColor: C.amberDeep,
    text: '还在碱性区：红色未褪，继续滴加盐酸',
    textColor: C.amberInk,
  });
  const okBanner = extBanner({
    id: 'chem-x13-ok',
    name: '滴定终点成功横幅（初始隐藏）',
    x: 1090,
    y: 670,
    width: 740,
    height: 76,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '恰好完全反应！红色恰好褪去，pH = 7',
    textColor: C.greenDark,
  });
  const acidBanner = extBanner({
    id: 'chem-x13-acid',
    name: '酸过量提示横幅（初始隐藏）',
    x: 1090,
    y: 670,
    width: 740,
    height: 76,
    bg: C.rosePale,
    border: '#F0A8C4',
    icon: 'warning',
    iconColor: C.rose,
    text: '酸过量啦：已经越过终点，溶液显酸性',
    textColor: C.roseInk,
  });

  const tipCard = group(
    [
      shape('roundRect', {
        id: 'chem-x13-tip-bg',
        name: '终点判断要点底板',
        x: 0,
        y: 0,
        width: 960,
        height: 104,
        radius: 20,
        fill: { type: 'solid', color: C.amberPale },
        stroke: { color: '#F0D49A', width: 1.5 },
      }),
      icon({ id: 'chem-x13-tip-icon', name: '终点要点图标', x: 20, y: 28, width: 48, height: 48, icon: 'lightbulb', color: C.amberDeep, strokeWidth: 2.1 }),
      t({
        id: 'chem-x13-tip-title',
        name: '终点要点标题',
        x: 80,
        y: 10,
        width: 400,
        height: 34,
        text: '终点判断要点',
        style: { fontSize: 21, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x13-tip-body',
        name: '终点要点正文',
        x: 80,
        y: 42,
        width: 856,
        height: 56,
        text: '当最后一滴盐酸加入后红色恰好褪去，且半分钟内不恢复红色，说明恰好完全中和；若红色已褪仍继续滴加，盐酸过量，溶液显酸性。',
        style: { fontSize: 17.5, fontWeight: 400, color: '#5B430B', lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'chem-x13-tip', name: '终点判断要点卡', x: 90, y: 786, width: 960, height: 104 },
  );

  const spark = effect({
    id: 'chem-x13-spark',
    name: '滴定成功星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.cyanBright, C.amberBright, C.roseBright, '#FFFFFF', '#6FE6B4'],
    count: 34,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    stage,
    sliderCard,
    controlCard,
    baseBanner,
    okBanner,
    acidBanner,
    tipCard,
    spark,
    prev,
    next,
    num,
    footer,
  );

  interact(confirmBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.wait(150),
    act.branch(
      when('chem_tit_drops', 'lt', '7'),
      [
        act.show('chem-x13-pink', 'fade'),
        act.hide('chem-x13-clear', 'fade'),
        act.hide('chem-x13-ok', 'fade'),
        act.hide('chem-x13-acid', 'fade'),
        act.hide('chem-x13-spark', 'none'),
        act.show('chem-x13-base', 'pop'),
        act.audio('chem-chime-alert', false),
      ],
      [
        act.branch(
          when('chem_tit_drops', 'eq', '7'),
          [
            act.hide('chem-x13-pink', 'fade'),
            act.show('chem-x13-clear', 'fade'),
            act.hide('chem-x13-base', 'fade'),
            act.hide('chem-x13-acid', 'fade'),
            act.show('chem-x13-ok', 'pop'),
            act.show('chem-x13-spark', 'none'),
            act.audio('chem-chime-success', false),
          ],
          [
            act.hide('chem-x13-pink', 'fade'),
            act.show('chem-x13-clear', 'fade'),
            act.hide('chem-x13-base', 'fade'),
            act.hide('chem-x13-ok', 'fade'),
            act.hide('chem-x13-spark', 'none'),
            act.show('chem-x13-acid', 'pop'),
            act.audio('chem-chime-alert', false),
          ],
        ),
      ],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_tit_drops', '0'),
    act.hide('chem-x13-base', 'fade'),
    act.hide('chem-x13-ok', 'fade'),
    act.hide('chem-x13-acid', 'fade'),
    act.hide('chem-x13-spark', 'none'),
    act.show('chem-x13-pink', 'none'),
    act.hide('chem-x13-clear', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_tit_drops', '0'),
    act.hide('chem-x13-base', 'none'),
    act.hide('chem-x13-ok', 'none'),
    act.hide('chem-x13-acid', 'none'),
    act.hide('chem-x13-spark', 'none'),
    act.show('chem-x13-pink', 'none'),
    act.hide('chem-x13-clear', 'none'),
  ]);
  clickPop(confirmBtn);
  clickPop(resetBtn);
  clickPop(hsEnd);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [stage, 'zoomIn', 210, 640],
    [sliderCard, 'slideInRight', 320, 600],
    [controlCard, 'riseIn', 420, 520],
    [tipCard, 'riseIn', 520, 520],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(drop, 'pulseLoop', 1200, 1800);
  startLoop(hsEnd, 'pulseLoop', 1500, 2400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 3 关是「滴定终点滑块」。左侧烧杯里是 10 mL 氢氧化钠溶液，滴入了 2 滴酚酞，所以溶液呈红色。右侧有一个滑块，表示已经滴加了多少滴稀盐酸。同学们可以先拖动滑块，观察滑块上方的读数和烧杯下方动态文本的变化：滴数小于 7 时，溶液还是碱性，酚酞保持红色；滴数等于 7 时，恰好完全反应，红色恰好褪去，pH = 7；滴数超过 7 时，盐酸过量，溶液显酸性。请一位同学把滑块调到 7 滴，然后点击「确认滴定状态」：如果刚好是 7，烧杯中的红色会褪成无色，弹出绿色成功横幅并闪烁星光；如果少于 7，会出现橙色提醒“还在碱性区”；多于 7，则会出现粉红色提醒“酸过量啦”。点「重置滴定」可以清空滴数重新挑战，也可以点烧杯右上角的热点复习终点判断要点。',
    goal: '通过拖动滑块模拟“逐滴加入稀盐酸”的过程，理解滴定终点与 pH、指示剂颜色变化的关系。',
    points: [
      'NaOH 与 HCl 按 1 : 1 恰好完全反应，本实验需要 7 滴稀盐酸。',
      '滴数小于 7：溶液显碱性，酚酞保持红色；滴数等于 7：恰好中和，红色恰好褪去，pH = 7。',
      '滴数大于 7：盐酸过量，溶液显酸性，酚酞无色。',
      '“红色恰好褪去且半分钟内不恢复”是判断滴定终点的关键现象。',
    ],
    question: '为什么不能用“红色刚变浅”作为滴定终点，而要等到“红色恰好褪去”？',
    answer: '红色刚变浅时溶液中仍有较多 OH⁻，说明还没有完全反应；只有红色恰好褪去，才说明 OH⁻ 被盐酸中的 H⁺ 恰好全部中和，达到中和终点。',
    operation: '拖动滑块会写入变量 chem_tit_drops 并实时刷新动态文本；点击「确认滴定状态」会先 wait 150ms，再用 branch 按 lt 7 / eq 7 / gt 7 三种情况切换红色或无色液体、三色提示横幅与星光特效；点击「重置滴定」把变量置 0 并调用 resetPage 还原初始状态；页面进入时自动重置。',
    board: '滴定终点：红色恰好褪去 → 恰好完全中和 → pH = 7',
    transition: '滑块玩明白了，下一关换个玩法：给石蕊和酚酞当一次“变色裁判”。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 闯关第 4 关 · 指示剂变色挑战
function buildExtIndicatorPage(): Page {
  const p = page(
    'chem-page-indicator',
    '指示剂变色挑战',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x14',
    '14',
    '13 / 闯关第 4 关 · 指示剂变色',
    '指示剂变色挑战：石蕊与酚酞的变色规律',
    '读题后点击你认为正确的颜色，再点「提交答案」看判定；三轮全部答对，点亮变色技能。',
  );

  const qIcon = icon({
    id: 'chem-x14-q-icon',
    name: '变色题卡图标',
    x: 24,
    y: 18,
    width: 46,
    height: 46,
    icon: 'help',
    color: C.cyan,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.cyanPale },
    radius: 13,
  });
  const questionCard = group(
    [
      extCardBg('chem-x14-q-bg', 940, 300),
      qIcon,
      t({
        id: 'chem-x14-q-round',
        name: '题号与考点动态文本',
        x: 84,
        y: 16,
        width: 560,
        height: 42,
        text: "{{chem_ind_round == '1' ? '第 1 题 · 石蕊遇碱' : chem_ind_round == '2' ? '第 2 题 · 酚酞遇酸' : chem_ind_round == '3' ? '第 3 题 · 酚酞遇碱' : '挑战完成'}}",
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x14-q-score',
        name: '得分动态文本',
        x: 640,
        y: 20,
        width: 276,
        height: 36,
        text: '得分：{{chem_ind_score}} / 3',
        style: { fontSize: 19, fontWeight: 700, color: C.cyanDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x14-q-text',
        name: '题目动态文本',
        x: 28,
        y: 82,
        width: 884,
        height: 112,
        text: "{{chem_ind_round == '1' ? '把紫色石蕊试液滴入氢氧化钠溶液中，溶液会变成什么颜色？' : chem_ind_round == '2' ? '把无色酚酞试液滴入稀盐酸中，溶液呈什么颜色？' : chem_ind_round == '3' ? '把无色酚酞试液滴入澄清石灰水中，溶液会变成什么颜色？' : '三轮变色挑战全部完成！点击「重新挑战」再来一次。'}}",
        style: { fontSize: 27, fontWeight: 700, color: C.ink, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'chem-x14-q-hint',
        name: '变色口诀提示',
        x: 28,
        y: 208,
        width: 884,
        height: 72,
        text: '变色口诀：石蕊遇酸变红、遇碱变蓝；酚酞遇碱变红，遇酸或中性溶液不变色。先判断溶液是酸性、中性还是碱性，再判断颜色。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-x14-question', name: '指示剂变色题卡', x: 90, y: 210, width: 940, height: 300 },
  );

  const optRed = chipBtn({
    id: 'chem-x14-opt-red',
    label: 'A · 变红',
    x: 90,
    y: 530,
    width: 214,
    height: 72,
    icon: 'heart',
    tone: 'rose',
    fontSize: 21,
    radius: 20,
  });
  const optBlue = chipBtn({
    id: 'chem-x14-opt-blue',
    label: 'B · 变蓝',
    x: 326,
    y: 530,
    width: 214,
    height: 72,
    icon: 'eye',
    tone: 'cyan',
    fontSize: 21,
    radius: 20,
  });
  const optPurple = chipBtn({
    id: 'chem-x14-opt-purple',
    label: 'C · 变紫',
    x: 562,
    y: 530,
    width: 214,
    height: 72,
    icon: 'sparkles',
    tone: 'plain',
    fontSize: 21,
    radius: 20,
  });
  const optNone = chipBtn({
    id: 'chem-x14-opt-none',
    label: 'D · 不变色',
    x: 798,
    y: 530,
    width: 214,
    height: 72,
    icon: 'minus',
    tone: 'plain',
    fontSize: 21,
    radius: 20,
  });
  const optionButtons = [optRed, optBlue, optPurple, optNone];

  const submitBtn = chipBtn({
    id: 'chem-x14-submit',
    label: '提交答案',
    x: 90,
    y: 622,
    width: 240,
    height: 58,
    icon: 'check',
    tone: 'cyan',
    fontSize: 20,
    radius: 29,
  });
  const nextBtn = chipBtn({
    id: 'chem-x14-next-btn',
    label: '下一题',
    x: 346,
    y: 622,
    width: 240,
    height: 58,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'amber',
    fontSize: 20,
    radius: 29,
  });
  const restartBtn = chipBtn({
    id: 'chem-x14-restart',
    label: '重新挑战',
    x: 602,
    y: 622,
    width: 240,
    height: 58,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 20,
    radius: 29,
  });

  const pickReadout = t({
    id: 'chem-x14-pick-readout',
    name: '你的选择动态文本',
    x: 90,
    y: 698,
    width: 940,
    height: 38,
    text: "你的选择：{{chem_ind_pick == 'red' ? '变红' : chem_ind_pick == 'blue' ? '变蓝' : chem_ind_pick == 'purple' ? '变紫' : chem_ind_pick == 'none' ? '不变色' : '尚未选择'}}",
    style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const okBanner = extBanner({
    id: 'chem-x14-ok',
    name: '回答正确横幅（初始隐藏）',
    x: 90,
    y: 752,
    width: 940,
    height: 78,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '回答正确！+1 分，点「下一题」继续挑战',
    textColor: C.greenDark,
  });
  const wrongBanner = extBanner({
    id: 'chem-x14-wrong',
    name: '回答错误横幅（初始隐藏）',
    x: 90,
    y: 752,
    width: 940,
    height: 78,
    bg: C.rosePale,
    border: '#F0A8C4',
    icon: 'warning',
    iconColor: C.rose,
    text: '再想一想：先判断溶液是酸性、中性还是碱性，再对颜色。',
    textColor: C.roseInk,
  });
  const finalBanner = extBanner({
    id: 'chem-x14-final',
    name: '三轮完成横幅（初始隐藏）',
    x: 90,
    y: 752,
    width: 940,
    height: 78,
    bg: '#E8FBF2',
    border: '#8ED9B8',
    icon: 'trophy',
    iconColor: C.green,
    text: '三轮挑战完成！你答对了 {{chem_ind_score}} 题（满分 3 题）。',
    textColor: C.greenDark,
    fontSize: 21,
  });

  // 右侧：指示剂变色速查卡
  const chipSpecs = [
    { id: 'chem-x14-lit-red', text: '酸 → 红', bg: '#D54747', color: '#FFFFFF' },
    { id: 'chem-x14-lit-purple', text: '中 → 紫', bg: '#7C4DBE', color: '#FFFFFF' },
    { id: 'chem-x14-lit-blue', text: '碱 → 蓝', bg: '#2F6FC2', color: '#FFFFFF' },
    { id: 'chem-x14-phe-acid', text: '酸 → 无色', bg: '#DCEAF0', color: '#33506B' },
    { id: 'chem-x14-phe-neu', text: '中 → 无色', bg: '#DCEAF0', color: '#33506B' },
    { id: 'chem-x14-phe-base', text: '碱 → 红', bg: C.rose, color: '#FFFFFF' },
  ];
  const makeChip = (spec: (typeof chipSpecs)[number], index: number) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '变色标签底板',
          x: 0,
          y: 0,
          width: 128,
          height: 54,
          radius: 15,
          fill: { type: 'solid', color: spec.bg },
        }),
        t({
          id: `${spec.id}-text`,
          name: '变色标签文字',
          x: 0,
          y: 0,
          width: 128,
          height: 54,
          text: spec.text,
          style: { fontSize: 18, fontWeight: 700, color: spec.color, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: spec.id, name: `变色标签 ${spec.text}`, x: 250 + index * 140, y: 32, width: 128, height: 54 },
    );

  const litmusRow = group(
    [
      shape('roundRect', { id: 'chem-x14-lit-bg', name: '石蕊速查行底板', x: 0, y: 0, width: 712, height: 120, radius: 18, fill: { type: 'solid', color: '#F3F9FB' }, stroke: { color: C.rule, width: 1.5 } }),
      t({ id: 'chem-x14-lit-title', name: '石蕊名称', x: 20, y: 22, width: 210, height: 36, text: '紫色石蕊试液', style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x14-lit-sub', name: '石蕊说明', x: 20, y: 62, width: 210, height: 30, text: '酸性红 · 中性紫 · 碱性蓝', style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      makeChip(chipSpecs[0], 0),
      makeChip(chipSpecs[1], 1),
      makeChip(chipSpecs[2], 2),
    ],
    { id: 'chem-x14-lit-row', name: '石蕊变色速查行', x: 24, y: 78, width: 712, height: 120 },
  );
  const phenRow = group(
    [
      shape('roundRect', { id: 'chem-x14-phe-bg', name: '酚酞速查行底板', x: 0, y: 0, width: 712, height: 120, radius: 18, fill: { type: 'solid', color: '#FFF6FA' }, stroke: { color: '#F5C6DA', width: 1.5 } }),
      t({ id: 'chem-x14-phe-title', name: '酚酞名称', x: 20, y: 22, width: 210, height: 36, text: '无色酚酞试液', style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x14-phe-sub', name: '酚酞说明', x: 20, y: 62, width: 210, height: 30, text: '遇酸、中性不变色', style: { fontSize: 15.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      makeChip(chipSpecs[3], 0),
      makeChip(chipSpecs[4], 1),
      makeChip(chipSpecs[5], 2),
    ],
    { id: 'chem-x14-phe-row', name: '酚酞变色速查行', x: 24, y: 218, width: 712, height: 120 },
  );
  const hsMistake = hotspot({
    id: 'chem-x14-hs',
    name: '热点 · 酚酞易错点',
    x: 640,
    y: 356,
    width: 56,
    height: 56,
    label: '易错提醒',
    tip: '酚酞遇酸和中性溶液都不变色（仍为无色）；只有碱性溶液才能使无色酚酞变红。注意区分“不变色”和“变红”。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const rIcon = icon({
    id: 'chem-x14-r-icon',
    name: '速查卡图标',
    x: 24,
    y: 18,
    width: 46,
    height: 46,
    icon: 'flask',
    color: C.rose,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.rosePale },
    radius: 13,
  });
  const rightCard = group(
    [
      extCardBg('chem-x14-right-bg', 760, 460),
      rIcon,
      t({ id: 'chem-x14-right-title', name: '速查卡标题', x: 84, y: 16, width: 500, height: 42, text: '指示剂变色速查', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      litmusRow,
      phenRow,
      t({ id: 'chem-x14-right-note', name: '速查卡口诀', x: 24, y: 366, width: 590, height: 56, text: '记忆口诀：石蕊酸红碱蓝，酚酞遇碱才变红。', style: { fontSize: 19, fontWeight: 700, color: C.cyanDeep, valign: 'middle', wrap: false, lineHeight: 1.4 } }),
      hsMistake,
    ],
    { id: 'chem-x14-right', name: '指示剂变色速查卡', x: 1070, y: 210, width: 760, height: 460 },
  );

  const noteCard = group(
    [
      shape('roundRect', { id: 'chem-x14-note-bg', name: '易错提醒底板', x: 0, y: 0, width: 760, height: 130, radius: 20, fill: { type: 'solid', color: C.amberPale }, stroke: { color: '#F0D49A', width: 1.5 } }),
      icon({ id: 'chem-x14-note-icon', name: '易错提醒图标', x: 20, y: 38, width: 46, height: 46, icon: 'warning', color: C.amberDeep, strokeWidth: 2.1 }),
      t({ id: 'chem-x14-note-title', name: '易错提醒标题', x: 80, y: 12, width: 400, height: 34, text: '易错提醒', style: { fontSize: 21, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x14-note-body', name: '易错提醒正文', x: 80, y: 48, width: 656, height: 70, text: '石蕊：酸性红、中性紫、碱性蓝；酚酞：酸性、中性都不变色，只有碱性变红。判断前先问一句：溶液显酸性、中性还是碱性？', style: { fontSize: 17, fontWeight: 400, color: '#5B430B', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'chem-x14-note', name: '指示剂易错提醒卡', x: 1070, y: 700, width: 760, height: 130 },
  );

  const spark = effect({
    id: 'chem-x14-spark',
    name: '答对星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.cyanBright, C.amberBright, C.roseBright, '#FFFFFF', '#6FE6B4'],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    questionCard,
    ...optionButtons,
    submitBtn,
    nextBtn,
    restartBtn,
    pickReadout,
    okBanner,
    wrongBanner,
    finalBanner,
    rightCard,
    noteCard,
    spark,
    prev,
    next,
    num,
    footer,
  );

  // 判定成功 / 失败的动作用工厂，每次调用都生成新的动作 ID
  const passActions = () => [
    act.addVar('chem_ind_score', '1'),
    act.setVar('chem_ind_pick', ''),
    act.hide('chem-x14-wrong', 'fade'),
    act.hide('chem-x14-final', 'fade'),
    act.show('chem-x14-ok', 'pop'),
    act.show('chem-x14-spark', 'none'),
    act.hide('chem-x14-submit', 'fade'),
    act.audio('chem-chime-success', false),
  ];
  const failActions = () => [
    act.hide('chem-x14-ok', 'fade'),
    act.hide('chem-x14-final', 'fade'),
    act.show('chem-x14-wrong', 'pop'),
    act.audio('chem-chime-alert', false),
  ];

  interact(optRed, 'click', [act.audio('chem-chime-click', false), act.setVar('chem_ind_pick', 'red')]);
  interact(optBlue, 'click', [act.audio('chem-chime-click', false), act.setVar('chem_ind_pick', 'blue')]);
  interact(optPurple, 'click', [act.audio('chem-chime-click', false), act.setVar('chem_ind_pick', 'purple')]);
  interact(optNone, 'click', [act.audio('chem-chime-click', false), act.setVar('chem_ind_pick', 'none')]);

  interact(submitBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.branch(
      when('chem_ind_round', 'eq', '1'),
      [act.branch(when('chem_ind_pick', 'eq', 'blue'), passActions(), failActions())],
      [
        act.branch(
          when('chem_ind_round', 'eq', '2'),
          [act.branch(when('chem_ind_pick', 'eq', 'none'), passActions(), failActions())],
          [act.branch(when('chem_ind_pick', 'eq', 'red'), passActions(), failActions())],
        ),
      ],
    ),
  ]);

  interact(nextBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.branch(
      when('chem_ind_round', 'eq', '1'),
      [
        act.setVar('chem_ind_round', '2'),
        act.setVar('chem_ind_pick', ''),
        act.hide('chem-x14-ok', 'fade'),
        act.hide('chem-x14-wrong', 'fade'),
        act.hide('chem-x14-final', 'fade'),
        act.hide('chem-x14-spark', 'none'),
        act.show('chem-x14-submit', 'fade'),
      ],
      [
        act.branch(
          when('chem_ind_round', 'eq', '2'),
          [
            act.setVar('chem_ind_round', '3'),
            act.setVar('chem_ind_pick', ''),
            act.hide('chem-x14-ok', 'fade'),
            act.hide('chem-x14-wrong', 'fade'),
            act.hide('chem-x14-final', 'fade'),
            act.hide('chem-x14-spark', 'none'),
            act.show('chem-x14-submit', 'fade'),
          ],
          [
            act.setVar('chem_ind_round', 'done'),
            act.setVar('chem_ind_pick', ''),
            act.hide('chem-x14-ok', 'fade'),
            act.hide('chem-x14-wrong', 'fade'),
            act.hide('chem-x14-spark', 'none'),
            act.hide('chem-x14-submit', 'fade'),
            act.show('chem-x14-final', 'pop'),
            act.audio('chem-chime-success', false),
          ],
        ),
      ],
    ),
  ]);

  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_ind_round', '1'),
    act.setVar('chem_ind_pick', ''),
    act.setVar('chem_ind_score', '0'),
    act.hide('chem-x14-ok', 'fade'),
    act.hide('chem-x14-wrong', 'fade'),
    act.hide('chem-x14-final', 'fade'),
    act.hide('chem-x14-spark', 'none'),
    act.show('chem-x14-submit', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_ind_round', '1'),
    act.setVar('chem_ind_pick', ''),
    act.setVar('chem_ind_score', '0'),
    act.hide('chem-x14-ok', 'none'),
    act.hide('chem-x14-wrong', 'none'),
    act.hide('chem-x14-final', 'none'),
    act.hide('chem-x14-spark', 'none'),
    act.show('chem-x14-submit', 'none'),
  ]);

  optionButtons.forEach((button) => clickPop(button));
  clickPop(submitBtn);
  clickPop(nextBtn);
  clickPop(restartBtn);
  clickPop(hsMistake);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [questionCard, 'riseIn', 210, 560],
    [optRed, 'zoomIn', 280, 460],
    [optBlue, 'zoomIn', 320, 460],
    [optPurple, 'zoomIn', 360, 460],
    [optNone, 'zoomIn', 400, 460],
    [submitBtn, 'zoomIn', 440, 460],
    [nextBtn, 'zoomIn', 480, 460],
    [restartBtn, 'zoomIn', 520, 460],
    [pickReadout, 'fadeIn', 560, 420],
    [rightCard, 'slideInRight', 300, 600],
    [noteCard, 'riseIn', 600, 520],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(qIcon, 'breathe', 1100, 2600);
  startLoop(rIcon, 'breathe', 1400, 2800);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 4 关是「指示剂变色挑战」，一共三轮。请先读左侧题卡：第 1 题，把紫色石蕊试液滴入氢氧化钠溶液中，溶液会变成什么颜色？氢氧化钠显碱性，石蕊遇碱变蓝，所以选 B。点击选项后，下方“你的选择”会同步显示，再点「提交答案」看判定：答对得 1 分并出现星光，答错会给出提醒。答完点「下一题」：第 2 题，把无色酚酞滴入稀盐酸中，盐酸显酸性，酚酞遇酸不变色，所以选 D；第 3 题，把无色酚酞滴入澄清石灰水中，石灰水显碱性，酚酞遇碱变红，所以选 A。三轮完成后会显示总分；想再来一次就点「重新挑战」。右侧速查卡可以随时对照石蕊、酚酞的变色规律，也可以点击热点查看易错提醒。',
    goal: '通过三轮变色判断题，掌握石蕊与酚酞在酸性、中性、碱性溶液中的颜色变化规律。',
    points: [
      '紫色石蕊：遇酸变红、中性仍为紫色、遇碱变蓝。',
      '无色酚酞：遇酸和中性溶液都不变色，遇碱变红。',
      '第 1 题石蕊遇 NaOH 溶液变蓝；第 2 题酚酞遇稀盐酸不变色；第 3 题酚酞遇石灰水变红。',
      '判断颜色前先判断溶液的酸碱性，再套用变色规律。',
    ],
    question: '为什么生理盐水（NaCl 溶液）滴入酚酞后仍然是无色的？',
    answer: 'NaCl 溶液呈中性，而酚酞遇酸和中性溶液都不变色，所以仍然是无色；只有碱性溶液才能使酚酞变红。',
    operation: '四个选项按钮分别写入 chem_ind_pick（red / blue / purple / none），下方“你的选择”用三元表达式实时显示；「提交答案」按 chem_ind_round 与 chem_ind_pick 嵌套 branch 判定，正确时加分数、隐藏提交按钮并播放星光；「下一题」切换题号并重置选择；「重新挑战」重置题号、分数并调用 resetPage。',
    board: '石蕊：酸红 · 中紫 · 碱蓝　｜　酚酞：酸无色 · 中无色 · 碱红',
    transition: '变色规律掌握得不错！下一关走出实验室，去处理一池棘手的酸性废水。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 闯关第 5 关 · 除酸应急决策
function buildExtWastePage(): Page {
  const p = page(
    'chem-page-waste',
    '除酸应急决策',
    { type: 'gradient', color: '#F4FAFB', color2: '#E1F1F5', angle: 158 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x15',
    '15',
    '14 / 闯关第 5 关 · 除酸应急决策',
    '除酸应急决策：让酸性废水安全达标',
    '印染厂废水池 pH 约为 2，请从四种方案中选出正确处理方式，并观察应急池的实时变化。',
  );

  const dirtyLiquid = shape('roundRect', {
    id: 'chem-x15-dirty',
    name: '酸性废水（未处理）',
    x: 104,
    y: 250,
    width: 652,
    height: 136,
    radius: 18,
    fill: { type: 'linear', color: '#E8A37C', color2: '#C05B4C', angle: 90, opacity: 0.95 },
  });
  const cleanState = group(
    [
      shape('roundRect', {
        id: 'chem-x15-clean-bg',
        name: '达标池水',
        x: 0,
        y: 0,
        width: 652,
        height: 136,
        radius: 18,
        fill: { type: 'linear', color: '#9FE7CC', color2: '#3FA88A', angle: 90, opacity: 0.95 },
      }),
      icon({ id: 'chem-x15-clean-icon', name: '达标图标', x: 22, y: 44, width: 48, height: 48, icon: 'check', color: '#0F5A3E', strokeWidth: 2.4 }),
      t({
        id: 'chem-x15-clean-text',
        name: '达标状态文字',
        x: 84,
        y: 30,
        width: 540,
        height: 40,
        text: '达标：pH ≈ 7，可以排放',
        style: { fontSize: 26, fontWeight: 800, color: '#0F5A3E', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x15-clean-sub',
        name: '达标状态说明',
        x: 84,
        y: 74,
        width: 540,
        height: 30,
        text: '酸与碱发生中和反应生成盐和水，废水不再显酸性。',
        style: { fontSize: 16.5, fontWeight: 500, color: '#1F6B52', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x15-clean', name: '达标状态（初始隐藏）', x: 104, y: 250, width: 652, height: 136, visible: false },
  );
  const badState = group(
    [
      shape('roundRect', {
        id: 'chem-x15-bad-bg',
        name: '污染池水',
        x: 0,
        y: 0,
        width: 652,
        height: 136,
        radius: 18,
        fill: { type: 'linear', color: '#F08A8A', color2: '#B93A3A', angle: 90, opacity: 0.95 },
      }),
      icon({ id: 'chem-x15-bad-icon', name: '污染图标', x: 22, y: 44, width: 48, height: 48, icon: 'warning', color: '#5C1414', strokeWidth: 2.4 }),
      t({
        id: 'chem-x15-bad-text',
        name: '污染状态文字',
        x: 84,
        y: 30,
        width: 540,
        height: 40,
        text: '污染风险：废水未达标，不能排放',
        style: { fontSize: 26, fontWeight: 800, color: '#5C1414', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x15-bad-sub',
        name: '污染状态说明',
        x: 84,
        y: 74,
        width: 540,
        height: 30,
        text: '酸性废水直接排放会危害水体；加浓硫酸则酸性更强。',
        style: { fontSize: 16.5, fontWeight: 500, color: '#6E1B1B', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x15-bad', name: '污染状态（初始隐藏）', x: 104, y: 250, width: 652, height: 136, visible: false },
  );
  const bubbles = effect({
    id: 'chem-x15-bubbles',
    name: '达标池水气泡',
    x: 120,
    y: 266,
    width: 620,
    height: 108,
    kind: 'bubbles',
    colors: ['#DFFFF3', '#8FE0C8', '#FFFFFF', '#B7EEF2'],
    count: 26,
    speed: 0.8,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const hsPrinciple = hotspot({
    id: 'chem-x15-hs',
    name: '热点 · 中和原理',
    x: 760,
    y: 440,
    width: 56,
    height: 56,
    label: '中和原理',
    tip: '酸性废水可用碱中和：H⁺ + OH⁻ = H₂O。工业上常用熟石灰乳（便宜易得）或氢氧化钠溶液，边加边测 pH，接近 7 时停止加碱。',
    color: C.amber,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const stageGlow = shape('ellipse', {
    id: 'chem-x15-glow',
    name: '应急池光晕',
    x: 560,
    y: 40,
    width: 300,
    height: 300,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.08 },
  });
  const stage = group(
    [
      shape('roundRect', {
        id: 'chem-x15-stage-bg',
        name: '应急池舞台底板',
        x: 0,
        y: 0,
        width: 860,
        height: 600,
        radius: 28,
        fill: { type: 'linear', color: '#0E2C45', color2: '#0A1D31', angle: 150, opacity: 1 },
        stroke: { color: '#2E5E78', width: 2 },
        shadow: cardShadow,
      }),
      stageGlow,
      t({
        id: 'chem-x15-stage-title',
        name: '应急池标题',
        x: 32,
        y: 18,
        width: 520,
        height: 44,
        text: '印染废水应急池',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x15-stage-sub',
        name: '应急池情境说明',
        x: 32,
        y: 64,
        width: 540,
        height: 30,
        text: '模拟情境：排水口检测到废水呈酸性，需要现场处置。',
        style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      shape('roundRect', {
        id: 'chem-x15-pool-wall',
        name: '应急池池壁',
        x: 80,
        y: 160,
        width: 700,
        height: 250,
        radius: 30,
        fill: { type: 'none' },
        stroke: { color: '#8FD8E6', width: 6 },
      }),
      shape('roundRect', {
        id: 'chem-x15-pipe',
        name: '排水管道',
        x: 780,
        y: 196,
        width: 26,
        height: 104,
        radius: 13,
        fill: { type: 'solid', color: '#7A93A6' },
      }),
      shape('ellipse', {
        id: 'chem-x15-pipe-mouth',
        name: '排水口',
        x: 774,
        y: 284,
        width: 38,
        height: 18,
        fill: { type: 'solid', color: '#9CCFDD' },
      }),
      t({
        id: 'chem-x15-pool-label',
        name: '废水池标注',
        x: 112,
        y: 204,
        width: 420,
        height: 34,
        text: '废水池 ① 号池（酸性废水）',
        style: { fontSize: 19, fontWeight: 700, color: '#FFE2B8', valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      dirtyLiquid,
      cleanState,
      badState,
      bubbles,
      shape('roundRect', {
        id: 'chem-x15-ph-bg',
        name: 'pH 读数底板',
        x: 556,
        y: 100,
        width: 272,
        height: 116,
        radius: 18,
        fill: { type: 'solid', color: '#0A2236' },
        stroke: { color: '#2A5A72', width: 1.5 },
      }),
      t({
        id: 'chem-x15-ph-label',
        name: 'pH 读数标签',
        x: 574,
        y: 108,
        width: 240,
        height: 28,
        text: '应急池实时读数',
        style: { fontSize: 15, fontWeight: 600, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x15-ph-readout',
        name: '实时 pH 动态文本',
        x: 574,
        y: 138,
        width: 240,
        height: 64,
        text: "池水 pH：{{chem_waste_plan == 'B' || chem_waste_plan == 'D' ? '≈ 7' : chem_waste_plan == 'C' ? '< 2' : '≈ 2'}}",
        style: { fontFamily: FONT_EQ, fontSize: 30, fontWeight: 800, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'chem-x15-pool-tip',
        name: '应急池底部提示',
        x: 112,
        y: 430,
        width: 600,
        height: 32,
        text: '处理目标：把池水 pH 调到接近 7 后再排放',
        style: { fontSize: 17, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      hsPrinciple,
    ],
    { id: 'chem-x15-stage', name: '印染废水应急池舞台', x: 90, y: 210, width: 860, height: 600 },
  );

  const scenarioCard = group(
    [
      extCardBg('chem-x15-task-bg', 840, 200),
      icon({
        id: 'chem-x15-task-icon',
        name: '应急任务单图标',
        x: 24,
        y: 18,
        width: 46,
        height: 46,
        icon: 'file',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({
        id: 'chem-x15-task-title',
        name: '应急任务单标题',
        x: 84,
        y: 16,
        width: 500,
        height: 42,
        text: '应急任务单',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x15-task-body',
        name: '应急任务单正文',
        x: 28,
        y: 82,
        width: 784,
        height: 100,
        text: '某印染厂的废水池检测到 pH 约为 2，废水呈酸性。请从下面四种方案中选出正确处理方式：把废水调节到 pH 接近 7 再排放，并观察左侧应急池的变化。',
        style: { fontSize: 19, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'chem-x15-task', name: '应急任务单卡片', x: 990, y: 210, width: 840, height: 200 },
  );

  const planSpecs = [
    { key: 'a', label: 'A · 直接排放', icon: 'arrowRight' },
    { key: 'b', label: 'B · 加入适量 NaOH 溶液', icon: 'flask' },
    { key: 'c', label: 'C · 加入大量浓硫酸', icon: 'flask' },
    { key: 'd', label: 'D · 加入熟石灰乳中和', icon: 'flask' },
  ] as const;
  const planButtons = planSpecs.map((spec, index) =>
    chipBtn({
      id: `chem-x15-plan-${spec.key}`,
      label: spec.label,
      x: 990 + (index % 2) * 440,
      y: 430 + Math.floor(index / 2) * 96,
      width: 400,
      height: 82,
      icon: spec.icon,
      tone: 'plain',
      fontSize: 20,
      radius: 18,
    }),
  );

  const evalCard = group(
    [
      shape('roundRect', {
        id: 'chem-x15-eval-bg',
        name: '评估结果底板',
        x: 0,
        y: 0,
        width: 840,
        height: 140,
        radius: 22,
        fill: { type: 'solid', color: '#F3F9FB' },
        stroke: { color: C.rule, width: 2 },
        shadow: softShadow,
      }),
      icon({ id: 'chem-x15-eval-icon', name: '评估结果图标', x: 22, y: 22, width: 42, height: 42, icon: 'info', color: C.cyan, strokeWidth: 2.1 }),
      t({
        id: 'chem-x15-eval-title',
        name: '评估结果标题',
        x: 76,
        y: 14,
        width: 300,
        height: 40,
        text: '评估结果',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x15-eval-state',
        name: '评估状态动态文本',
        x: 520,
        y: 18,
        width: 296,
        height: 32,
        text: `处置状态：{{chem_waste_ok == 'yes' ? '已达标' : chem_waste_ok == 'no' ? '未达标' : '待处理'}}`,
        style: { fontSize: 17, fontWeight: 700, color: C.cyanDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x15-eval-body',
        name: '评估结果动态正文',
        x: 24,
        y: 60,
        width: 792,
        height: 72,
        text: "{{chem_waste_plan == 'A' ? '错误：酸性废水直接排放会污染水体，必须先中和达标。' : chem_waste_plan == 'B' ? '正确：NaOH 与酸发生中和反应，调节 pH 接近 7 后达标排放。' : chem_waste_plan == 'C' ? '错误：浓硫酸会让废水酸性更强，pH 更低，污染更严重。' : chem_waste_plan == 'D' ? '正确：熟石灰乳廉价易得，可中和酸性废水至 pH 接近 7。' : '尚未选择方案：请在上方四种方案中点击一种，观察应急池的变化。'}}",
        style: { fontSize: 18.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-x15-eval', name: '方案评估结果卡', x: 990, y: 630, width: 840, height: 140 },
  );

  const goodBadge = extBanner({
    id: 'chem-x15-goodbadge',
    name: '达标徽章（初始隐藏）',
    x: 90,
    y: 826,
    width: 480,
    height: 56,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '达标！pH ≈ 7，可以排放',
    textColor: C.greenDark,
    fontSize: 18.5,
  });
  const badBadge = extBanner({
    id: 'chem-x15-badbadge',
    name: '风险徽章（初始隐藏）',
    x: 90,
    y: 826,
    width: 480,
    height: 56,
    bg: C.rosePale,
    border: '#F0A8C4',
    icon: 'warning',
    iconColor: C.rose,
    text: '风险！废水未达标，不能排放',
    textColor: C.roseInk,
    fontSize: 18.5,
  });

  const resetBtn = chipBtn({
    id: 'chem-x15-reset',
    label: '重置情境',
    x: 990,
    y: 800,
    width: 240,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const gotoBtn = chipBtn({
    id: 'chem-x15-goto',
    label: '进入限时抢答',
    x: 1250,
    y: 800,
    width: 280,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });

  const spark = effect({
    id: 'chem-x15-spark',
    name: '达标星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: ['#8FE0C8', C.amberBright, C.cyanBright, '#FFFFFF', '#6FE6B4'],
    count: 34,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    stage,
    scenarioCard,
    ...planButtons,
    evalCard,
    goodBadge,
    badBadge,
    resetBtn,
    gotoBtn,
    spark,
    prev,
    next,
    num,
    footer,
  );

  const goodActions = () => [
    act.setVar('chem_waste_ok', 'yes'),
    act.hide('chem-x15-dirty', 'fade'),
    act.hide('chem-x15-bad', 'fade'),
    act.show('chem-x15-clean', 'pop'),
    act.show('chem-x15-bubbles', 'none'),
    act.hide('chem-x15-badbadge', 'fade'),
    act.show('chem-x15-goodbadge', 'pop'),
    act.show('chem-x15-spark', 'none'),
    act.audio('chem-chime-success', false),
  ];
  const badActions = () => [
    act.setVar('chem_waste_ok', 'no'),
    act.hide('chem-x15-dirty', 'fade'),
    act.hide('chem-x15-clean', 'fade'),
    act.hide('chem-x15-bubbles', 'none'),
    act.hide('chem-x15-spark', 'none'),
    act.show('chem-x15-bad', 'pop'),
    act.hide('chem-x15-goodbadge', 'fade'),
    act.show('chem-x15-badbadge', 'pop'),
    act.audio('chem-chime-alert', false),
  ];

  interact(planButtons[0], 'click', [act.audio('chem-chime-click', false), act.setVar('chem_waste_plan', 'A'), ...badActions()]);
  interact(planButtons[1], 'click', [act.audio('chem-chime-click', false), act.setVar('chem_waste_plan', 'B'), ...goodActions()]);
  interact(planButtons[2], 'click', [act.audio('chem-chime-click', false), act.setVar('chem_waste_plan', 'C'), ...badActions()]);
  interact(planButtons[3], 'click', [act.audio('chem-chime-click', false), act.setVar('chem_waste_plan', 'D'), ...goodActions()]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_waste_plan', ''),
    act.setVar('chem_waste_ok', 'no'),
    act.hide('chem-x15-clean', 'fade'),
    act.hide('chem-x15-bad', 'fade'),
    act.hide('chem-x15-bubbles', 'none'),
    act.hide('chem-x15-spark', 'none'),
    act.hide('chem-x15-goodbadge', 'fade'),
    act.hide('chem-x15-badbadge', 'fade'),
    act.show('chem-x15-dirty', 'none'),
    act.resetPage(),
  ]);
  interact(gotoBtn, 'click', [act.goto('chem-page-blitz')]);
  interact(p, 'pageEnter', [
    act.setVar('chem_waste_plan', ''),
    act.setVar('chem_waste_ok', 'no'),
    act.hide('chem-x15-clean', 'none'),
    act.hide('chem-x15-bad', 'none'),
    act.hide('chem-x15-bubbles', 'none'),
    act.hide('chem-x15-spark', 'none'),
    act.hide('chem-x15-goodbadge', 'none'),
    act.hide('chem-x15-badbadge', 'none'),
    act.show('chem-x15-dirty', 'none'),
  ]);

  planButtons.forEach((button) => clickPop(button));
  clickPop(resetBtn);
  clickPop(gotoBtn);
  clickPop(hsPrinciple);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [stage, 'zoomIn', 210, 640],
    [scenarioCard, 'slideInRight', 300, 600],
    [planButtons[0], 'riseIn', 380, 500],
    [planButtons[1], 'riseIn', 410, 500],
    [planButtons[2], 'riseIn', 440, 500],
    [planButtons[3], 'riseIn', 470, 500],
    [evalCard, 'riseIn', 540, 520],
    [resetBtn, 'zoomIn', 620, 460],
    [gotoBtn, 'zoomIn', 660, 470],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(stageGlow, 'pulseLoop', 1200, 3200);
  startLoop(hsPrinciple, 'pulseLoop', 1500, 2400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关第 5 关「除酸应急决策」。请看右侧的任务单：印染厂的废水池检测到 pH 约为 2，呈酸性，需要处理到 pH 接近 7 才能排放。现在有四种方案，请同学们判断：A 直接排放——错误，酸性废水会污染水体；B 加入适量氢氧化钠溶液——正确，NaOH 与酸发生中和反应，把 pH 调到接近 7；C 加入大量浓硫酸——错误，浓硫酸会让废水酸性更强；D 加入熟石灰乳中和——也正确，熟石灰便宜易得，适合处理大量酸性废水。请依次点一点 A、B、C、D，观察左侧应急池的变化：选对时池水变成绿色并冒气泡，pH 读数变成“≈ 7”，同时弹出达标徽章；选错时池水变红并出现风险提示。点「重置情境」可以回到初始的酸性废水状态，点「进入限时抢答」直接进入最后一关。',
    goal: '在真实工业情境中运用中和反应知识选择处理方案，理解“先测 pH、再中和、再复测排放”的科学流程。',
    points: [
      '酸性废水直接排放会污染水体，必须先用碱中和到 pH 接近 7。',
      '可用氢氧化钠溶液或熟石灰乳中和酸性废水；熟石灰廉价易得，适合大量处理。',
      '加浓硫酸会使废水酸性更强，属于错误操作。',
      '中和的实质是 H⁺ + OH⁻ = H₂O，处理后要复测 pH 达标再排放。',
    ],
    question: '为什么工业上处理大量酸性废水更常用熟石灰乳，而不是氢氧化钠溶液？',
    answer: '熟石灰来源广、价格低、碱性适中，适合大量处理；氢氧化钠碱性强、成本较高，多用于实验室或精细化工场合。',
    operation: '四个方案按钮分别把 chem_waste_plan 设为 A / B / C / D 并调用成功或失败动作组：成功时隐藏废水、显示达标状态与气泡特效、显示达标徽章并播放通关音；失败时显示污染状态与风险徽章；评估结果与 pH 读数用三元表达式随变量实时更新；「重置情境」与 pageEnter 负责把方案、状态与池水恢复初始。',
    board: '除酸流程：测 pH → 选碱中和（NaOH / 熟石灰乳）→ 边加边测 → pH ≈ 7 达标排放',
    transition: '应急决策考验了判断力，最后一关来看看你的反应速度——限时抢答开始！',
  });
  return p;
}

// ---------------------------------------------------------------- 16 闯关第 6 关 · 限时抢答
function buildExtBlitzPage(): Page {
  const p = page(
    'chem-page-blitz',
    '限时抢答 · 中和速答',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x16',
    '16',
    '15 / 闯关第 6 关 · 限时抢答',
    '限时抢答：3 连击检验你的反应速度',
    '45 秒内完成 3 道抢答题，点击选项立即判定；答对自动锁定本题，答完 3 题查看成绩。',
  );

  // 三道抢答题：每题的选项按钮与解析横幅各自独立，答对后隐藏选项并显示解析
  interface BlitzOptionSpec {
    label: string;
    correct: boolean;
  }
  const blitzSpecs: Array<{
    key: string;
    title: string;
    question: string;
    hint: string;
    options: BlitzOptionSpec[];
    explain: string;
  }> = [
    {
      key: '1',
      title: '抢答题 · 第 1 题',
      question: '下列物质中，能使无色酚酞试液变红的是？',
      hint: '思路：酚酞遇碱才变红，先判断哪个选项的溶液显碱性。',
      options: [
        { label: 'A · 稀盐酸', correct: false },
        { label: 'B · 食盐水', correct: false },
        { label: 'C · 氢氧化钠溶液', correct: true },
        { label: 'D · 蒸馏水', correct: false },
      ],
      explain: '解析：氢氧化钠溶液显碱性，能使无色酚酞变红；稀盐酸显酸性，食盐水与蒸馏水呈中性，均不变色。',
    },
    {
      key: '2',
      title: '抢答题 · 第 2 题',
      question: '酸与碱发生中和反应时，一定能生成的是？',
      hint: '思路：中和反应的通式是 酸 + 碱 → 盐 + 水。',
      options: [
        { label: 'A · 盐和水', correct: true },
        { label: 'B · 气体', correct: false },
        { label: 'C · 沉淀', correct: false },
        { label: 'D · 单质', correct: false },
      ],
      explain: '解析：中和反应一定生成盐和水，如 NaOH + HCl = NaCl + H₂O；气体或沉淀不是必需产物。',
    },
    {
      key: '3',
      title: '抢答题 · 第 3 题',
      question: '胃酸过多的病人，服用含下列哪种成分的胃药可中和胃酸？',
      hint: '思路：胃酸的主要成分是盐酸，需要用显碱性的物质去中和。',
      options: [
        { label: 'A · 氯化钠', correct: false },
        { label: 'B · 氢氧化铝', correct: true },
        { label: 'C · 蔗糖', correct: false },
        { label: 'D · 硫酸铜', correct: false },
      ],
      explain: '解析：氢氧化铝显碱性，能与胃酸中的盐酸反应：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O。',
    },
  ];

  const questionGroups: Array<ReturnType<typeof group>> = [];
  const questionIds: string[] = [];
  const allOptionIds: string[][] = [];
  blitzSpecs.forEach((spec, index) => {
    const qPrefix = `chem-x16-q${spec.key}`;
    questionIds.push(qPrefix);
    const optionIds = [`${qPrefix}-a`, `${qPrefix}-b`, `${qPrefix}-c`, `${qPrefix}-d`];
    allOptionIds.push(optionIds);
    const explain = extBanner({
      id: `${qPrefix}-explain`,
      name: `第 ${spec.key} 题解析横幅（初始隐藏）`,
      x: 40,
      y: 232,
      width: 1080,
      height: 150,
      bg: C.greenPale,
      border: '#8ED9B8',
      icon: 'check',
      iconColor: C.green,
      text: spec.explain,
      textColor: C.greenDark,
      fontSize: 20,
    });
    const optionButtons = spec.options.map((option, optIndex) =>
      chipBtn({
        id: optionIds[optIndex],
        label: option.label,
        x: 40 + (optIndex % 2) * 560,
        y: 230 + Math.floor(optIndex / 2) * 124,
        width: 520,
        height: 100,
        icon: '',
        tone: 'plain',
        fontSize: 22,
        radius: 18,
      }),
    );
    const groupNode = group(
      [
        extCardBg(`${qPrefix}-bg`, 1160, 560),
        icon({
          id: `${qPrefix}-icon`,
          name: '抢答题图标',
          x: 40,
          y: 28,
          width: 46,
          height: 46,
          icon: 'zap',
          color: C.amberDeep,
          strokeWidth: 2.1,
          background: { type: 'solid', color: C.amberPale },
          radius: 13,
        }),
        t({
          id: `${qPrefix}-title`,
          name: '题号标题',
          x: 100,
          y: 26,
          width: 560,
          height: 44,
          text: spec.title,
          style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${qPrefix}-question`,
          name: '抢答题题干',
          x: 40,
          y: 94,
          width: 1080,
          height: 90,
          text: spec.question,
          style: { fontSize: 28, fontWeight: 700, color: C.ink, lineHeight: 1.5, wrap: true },
        }),
        ...optionButtons,
        explain,
        t({
          id: `${qPrefix}-hint`,
          name: '抢答题思路提示',
          x: 40,
          y: 486,
          width: 1080,
          height: 40,
          text: spec.hint,
          style: { fontSize: 17.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
        }),
      ],
      { id: qPrefix, name: `抢答题 ${spec.key} 题卡`, x: 90, y: 210, width: 1160, height: 560, visible: index === 0 },
    );
    questionGroups.push(groupNode);
  });

  const clockIcon = icon({
    id: 'chem-x16-clock-icon',
    name: '倒计时图标',
    x: 24,
    y: 18,
    width: 46,
    height: 46,
    icon: 'clock',
    color: C.amberDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.amberPale },
    radius: 13,
  });
  const blitzTimer = timer({
    id: 'chem-x16-timer',
    name: '45 秒抢答倒计时',
    x: 150,
    y: 78,
    width: 300,
    height: 156,
    mode: 'countdown',
    duration: 45,
    autoStart: true,
    showControls: true,
    finishedText: '时间到！请停笔自查',
    style: { color: C.ink, bg: '#FFF8E8', borderColor: '#F0D49A', accent: C.amber, fontSize: 42, radius: 22 },
    shadow: softShadow,
  });
  const timerCard = group(
    [
      extCardBg('chem-x16-timer-bg', 540, 260),
      clockIcon,
      t({
        id: 'chem-x16-timer-title',
        name: '倒计时卡标题',
        x: 84,
        y: 16,
        width: 420,
        height: 42,
        text: '抢答倒计时',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x16-timer-sub',
        name: '倒计时卡说明',
        x: 24,
        y: 70,
        width: 110,
        height: 120,
        text: '45 秒\n挑战',
        style: { fontSize: 20, fontWeight: 700, color: C.amberDeep, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true },
      }),
      blitzTimer,
    ],
    { id: 'chem-x16-timer-card', name: '抢答倒计时卡', x: 1290, y: 210, width: 540, height: 260 },
  );

  const scoreCard = group(
    [
      shape('roundRect', {
        id: 'chem-x16-score-bg',
        name: '抢答得分底板',
        x: 0,
        y: 0,
        width: 540,
        height: 140,
        radius: 22,
        fill: { type: 'linear', color: '#102E52', color2: '#0A1B33', angle: 150, opacity: 1 },
        stroke: { color: C.darkLine, width: 1.5 },
        shadow: darkShadow,
      }),
      t({
        id: 'chem-x16-score-value',
        name: '已答对动态文本',
        x: 26,
        y: 14,
        width: 488,
        height: 56,
        text: '已答对：{{chem_blitz_score}} / 3 题',
        style: { fontFamily: FONT_EQ, fontSize: 38, fontWeight: 800, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x16-score-sub',
        name: '抢答计分说明',
        x: 26,
        y: 82,
        width: 488,
        height: 32,
        text: '答对锁定本题并计 1 分 · 答错可重选',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x16-score-card', name: '抢答得分卡', x: 1290, y: 490, width: 540, height: 140 },
  );

  const nextBtn = chipBtn({
    id: 'chem-x16-next-btn',
    label: '下一题',
    x: 1290,
    y: 650,
    width: 250,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'amber',
    fontSize: 20,
    radius: 28,
  });
  const restartBtn = chipBtn({
    id: 'chem-x16-restart-btn',
    label: '重新抢答',
    x: 1570,
    y: 650,
    width: 260,
    height: 56,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 20,
    radius: 28,
  });

  const okBanner = extBanner({
    id: 'chem-x16-ok',
    name: '抢答正确横幅（初始隐藏）',
    x: 1290,
    y: 728,
    width: 540,
    height: 80,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '回答正确！+1 分',
    textColor: C.greenDark,
    fontSize: 21,
  });
  const wrongBanner = extBanner({
    id: 'chem-x16-wrong',
    name: '抢答错误横幅（初始隐藏）',
    x: 1290,
    y: 728,
    width: 540,
    height: 80,
    bg: C.rosePale,
    border: '#F0A8C4',
    icon: 'warning',
    iconColor: C.rose,
    text: '再想一想，换一个选项试试',
    textColor: C.roseInk,
    fontSize: 21,
  });
  const finalBanner = extBanner({
    id: 'chem-x16-final',
    name: '抢答完成横幅（初始隐藏）',
    x: 1290,
    y: 728,
    width: 540,
    height: 80,
    bg: '#E8FBF2',
    border: '#8ED9B8',
    icon: 'trophy',
    iconColor: C.green,
    text: '抢答完成！共答对 {{chem_blitz_score}} 题',
    textColor: C.greenDark,
    fontSize: 21,
  });

  const ruleNote = t({
    id: 'chem-x16-rule-note',
    name: '抢答规则说明',
    x: 1290,
    y: 826,
    width: 540,
    height: 60,
    text: '规则：点击选项立即判定；答对自动锁定本题；3 题答完点「下一题」查看成绩与彩带。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
  });

  const spark = effect({
    id: 'chem-x16-spark',
    name: '抢答答对星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.amberBright, C.cyanBright, C.roseBright, '#FFFFFF', '#6FE6B4'],
    count: 30,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: 'chem-x16-confetti',
    name: '抢答完成彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.amberBright, C.roseBright, C.cyanBright, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    ...questionGroups,
    timerCard,
    scoreCard,
    nextBtn,
    restartBtn,
    okBanner,
    wrongBanner,
    finalBanner,
    ruleNote,
    spark,
    confetti,
    prev,
    next,
    num,
    footer,
  );

  // 每个选项：正确则锁定本题并解析，错误则提示重选
  blitzSpecs.forEach((spec, qIndex) => {
    const qPrefix = questionIds[qIndex];
    const optionIds = allOptionIds[qIndex];
    const hideOptions = optionIds.map((optionId) => act.hide(optionId, 'fade'));
    spec.options.forEach((option, optIndex) => {
      // 需要拿到真正的按钮节点引用：从 questionGroups 的 children 中按 id 查找
      const optionNode = (questionGroups[qIndex].children as SceneNode[]).find((child) => child.id === optionIds[optIndex]);
      if (!optionNode) return;
      if (option.correct) {
        interact(optionNode, 'click', [
          act.audio('chem-chime-click', false),
          ...hideOptions,
          act.addVar('chem_blitz_score', '1'),
          act.hide('chem-x16-wrong', 'fade'),
          act.hide('chem-x16-final', 'fade'),
          act.show(`${qPrefix}-explain`, 'pop'),
          act.show('chem-x16-ok', 'pop'),
          act.show('chem-x16-spark', 'none'),
          act.audio('chem-chime-success', false),
        ]);
      } else {
        interact(optionNode, 'click', [
          act.audio('chem-chime-click', false),
          act.hide('chem-x16-ok', 'fade'),
          act.hide('chem-x16-final', 'fade'),
          act.show('chem-x16-wrong', 'pop'),
          act.audio('chem-chime-alert', false),
        ]);
      }
      clickPop(optionNode);
    });
  });

  interact(nextBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.branch(
      when('chem_blitz_round', 'eq', '1'),
      [
        act.setVar('chem_blitz_round', '2'),
        act.hide('chem-x16-q1', 'fade'),
        act.show('chem-x16-q2', 'fade'),
        act.hide('chem-x16-ok', 'fade'),
        act.hide('chem-x16-wrong', 'fade'),
        act.hide('chem-x16-final', 'fade'),
        act.hide('chem-x16-spark', 'none'),
        act.hide('chem-x16-confetti', 'none'),
      ],
      [
        act.branch(
          when('chem_blitz_round', 'eq', '2'),
          [
            act.setVar('chem_blitz_round', '3'),
            act.hide('chem-x16-q2', 'fade'),
            act.show('chem-x16-q3', 'fade'),
            act.hide('chem-x16-ok', 'fade'),
            act.hide('chem-x16-wrong', 'fade'),
            act.hide('chem-x16-final', 'fade'),
            act.hide('chem-x16-spark', 'none'),
            act.hide('chem-x16-confetti', 'none'),
          ],
          [
            act.setVar('chem_blitz_round', 'done'),
            act.hide('chem-x16-q3', 'fade'),
            act.hide('chem-x16-ok', 'fade'),
            act.hide('chem-x16-wrong', 'fade'),
            act.hide('chem-x16-spark', 'none'),
            act.show('chem-x16-final', 'pop'),
            act.show('chem-x16-confetti', 'none'),
            act.audio('chem-chime-success', false),
          ],
        ),
      ],
    ),
  ]);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_blitz_round', '1'),
    act.setVar('chem_blitz_score', '0'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_blitz_round', '1'),
    act.setVar('chem_blitz_score', '0'),
    act.hide('chem-x16-q2', 'none'),
    act.hide('chem-x16-q3', 'none'),
    act.show('chem-x16-q1', 'none'),
    act.hide('chem-x16-ok', 'none'),
    act.hide('chem-x16-wrong', 'none'),
    act.hide('chem-x16-final', 'none'),
    act.hide('chem-x16-spark', 'none'),
    act.hide('chem-x16-confetti', 'none'),
  ]);
  clickPop(nextBtn);
  clickPop(restartBtn);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [questionGroups[0], 'zoomIn', 210, 640],
    [timerCard, 'slideInRight', 300, 600],
    [scoreCard, 'riseIn', 400, 520],
    [nextBtn, 'zoomIn', 470, 460],
    [restartBtn, 'zoomIn', 510, 470],
    [ruleNote, 'fadeIn', 580, 440],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(clockIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关最后一关「限时抢答」，限时 45 秒，一共 3 道题。请看左侧第 1 题：下列物质中能使无色酚酞变红的是？酚酞遇碱才变红，氢氧化钠溶液显碱性，所以选 C。点击 C 之后，选项会自动锁定，右侧得分变成 1，并显示绿色解析条；如果点错，会出现粉色提醒，可以重新选择。然后点「下一题」进入第 2 题：酸碱中和反应一定生成什么？答案是 A 盐和水。第 3 题：胃酸过多的病人服用含哪种成分的胃药？氢氧化铝显碱性，可以与胃酸中的盐酸反应，答案是 B。三题答完后再点「下一题」，会弹出完成横幅并撒彩带，看看你一共答对了几题。想再来一次就点「重新抢答」，倒计时和得分会一起重置。',
    goal: '以限时抢答的形式快速回顾中和反应的指示剂变色、反应通式与生活应用，提升课堂节奏感。',
    points: [
      '第 1 题：氢氧化钠溶液显碱性，能使无色酚酞变红，选 C。',
      '第 2 题：中和反应一定生成盐和水，选 A。',
      '第 3 题：氢氧化铝显碱性，能中和胃酸中的盐酸，选 B。',
      '答对自动锁定本题并加 1 分，未答对可重新选择；3 题完成后显示总成绩与彩带。',
    ],
    question: '为什么说“中和反应一定生成盐和水”，但“生成盐和水的反应不一定是中和反应”？',
    answer: '中和反应是酸与碱作用生成盐和水的反应，所以一定生成盐和水；但像 CO₂ 与 Ca(OH)₂ 反应也生成盐和水，反应物不是酸和碱，因此不属于中和反应。',
    operation: '每道题的 4 个选项按钮都绑定了自己的判定动作：正确选项会隐藏本题 4 个选项、显示解析横幅、给 chem_blitz_score 加 1 并播放星光；错误选项会显示错误横幅；「下一题」按 chem_blitz_round 用嵌套 branch 切换 q1/q2/q3 并最终弹出完成横幅与彩带；「重新抢答」重置变量并调用 resetPage。',
    board: '抢答要点：酚酞遇碱红｜中和 → 盐 + 水｜胃药 Al(OH)₃ 中和盐酸',
    transition: '六关闯关全部结束！接下来走进酸碱侦探社，看看生活里还有哪些中和反应在悄悄发生。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 第 06 章 · 酸碱侦探社（章节页）
function buildExtCh6Page(): Page {
  const p = page(
    'chem-page-ch6',
    '第 06 章 · 酸碱侦探社',
    { type: 'gradient', color: C.navy, color2: '#0E3A3F', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x17',
    '17',
    'CHAPTER 06 / 酸碱侦探社 · ACID-BASE DETECTIVES',
    '酸碱侦探社：到生活里找中和反应的线索',
    '厨房、农田、药箱与酸雨现场，都藏着酸与碱相遇的秘密；带上指示剂和 pH 试纸出发。',
    { dark: true },
  );

  const glowA = shape('ellipse', {
    id: 'chem-x17-glow-a',
    name: '左上翠绿光晕',
    x: 1180,
    y: 60,
    width: 560,
    height: 560,
    fill: { type: 'solid', color: '#3FCB92', opacity: 0.1 },
  });
  const glowB = shape('ellipse', {
    id: 'chem-x17-glow-b',
    name: '右下琥珀光晕',
    x: 40,
    y: 600,
    width: 500,
    height: 500,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });

  const introCard = group(
    [
      extCardBg('chem-x17-intro-bg', 860, 250, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      icon({
        id: 'chem-x17-intro-icon',
        name: '侦探任务图标',
        x: 28,
        y: 24,
        width: 56,
        height: 56,
        icon: 'search',
        color: C.amberBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1C415C' },
        radius: 16,
      }),
      t({
        id: 'chem-x17-intro-title',
        name: '侦探任务标题',
        x: 100,
        y: 22,
        width: 520,
        height: 44,
        text: '侦探任务：找出 4 条中和线索',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x17-intro-meta',
        name: '章节进度标注',
        x: 600,
        y: 24,
        width: 232,
        height: 36,
        text: '第 06 章 · 共 07 章',
        style: { fontSize: 18, fontWeight: 700, color: C.amberBright, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x17-intro-meta2',
        name: '本章页数标注',
        x: 600,
        y: 64,
        width: 232,
        height: 30,
        text: '6 页 · 约 12 分钟',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x17-intro-body',
        name: '侦探任务正文',
        x: 32,
        y: 96,
        width: 796,
        height: 130,
        text: '这一章，我们走出实验室，把中和反应带进生活：先查厨房里的酸与碱，再走进农田、药箱与工厂，最后飞上天空看看酸雨和海洋酸化。每找到一条线索，就离“生活化学小侦探”的徽章更近一步。',
        style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: 'chem-x17-intro', name: '侦探任务介绍卡', x: 90, y: 230, width: 860, height: 250 },
  );

  const gearSpecs = [
    { key: 'litmus', iconName: 'eye', title: '紫色石蕊', desc: '遇酸红 · 遇碱蓝', tone: C.amberBright },
    { key: 'phenol', iconName: 'flask', title: '无色酚酞', desc: '遇碱才变红', tone: C.roseBright },
    { key: 'phpaper', iconName: 'file', title: 'pH 试纸', desc: '对比色卡读数', tone: C.cyanBright },
  ] as const;
  const hsPhPaper = hotspot({
    id: 'chem-x17-hs',
    name: '热点 · pH 试纸使用',
    x: 768,
    y: 20,
    width: 48,
    height: 48,
    label: 'pH 试纸',
    tip: '使用 pH 试纸：用玻璃棒蘸取待测液滴在试纸上，再与标准比色卡对照读数；不能先润湿试纸，也不能把试纸直接插入待测液。',
    color: C.cyanBright,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const gearPanel = group(
    [
      extCardBg('chem-x17-gear-bg', 840, 250, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      t({
        id: 'chem-x17-gear-title',
        name: '侦探装备包标题',
        x: 28,
        y: 20,
        width: 500,
        height: 42,
        text: '侦探装备包',
        style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x17-gear-sub',
        name: '侦探装备包说明',
        x: 28,
        y: 62,
        width: 700,
        height: 28,
        text: '三件常用工具，帮你判断溶液的酸碱性',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...gearSpecs.map((spec, index) => {
        const cid = `chem-x17-gear-${spec.key}`;
        return group(
          [
            shape('roundRect', { id: `${cid}-bg`, name: '装备小卡底板', x: 0, y: 0, width: 250, height: 128, radius: 18, fill: { type: 'solid', color: '#173A5E' }, stroke: { color: '#2E5878', width: 1.5 } }),
            icon({ id: `${cid}-icon`, name: '装备图标', x: 16, y: 38, width: 44, height: 44, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: '#1E445F' }, radius: 13 }),
            t({ id: `${cid}-title`, name: '装备名称', x: 72, y: 22, width: 166, height: 36, text: spec.title, style: { fontSize: 19, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
            t({ id: `${cid}-desc`, name: '装备说明', x: 72, y: 62, width: 166, height: 34, text: spec.desc, style: { fontSize: 14.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
          ],
          { id: cid, name: `侦探装备 ${spec.title}`, x: 24 + index * 272, y: 100, width: 250, height: 128 },
        );
      }),
      hsPhPaper,
    ],
    { id: 'chem-x17-gear', name: '侦探装备包卡片', x: 990, y: 230, width: 840, height: 250 },
  );

  const clueSpecs = [
    {
      key: '1',
      tag: '线索 01 · 厨房',
      iconName: 'lightbulb',
      title: '厨房里的酸与碱',
      desc: '食醋、柠檬显酸性；小苏打水、肥皂水显碱性。蚊虫叮咬后涂肥皂水，就是一次小小的中和。',
      tone: C.amber,
      toneSoft: '#4A3A1A',
      y: 500,
      tip: '蚊虫分泌的蚁酸显酸性，肥皂水显弱碱性，二者发生中和反应，可以减轻痛痒。',
    },
    {
      key: '2',
      tag: '线索 02 · 农田与工厂',
      iconName: 'leaf',
      title: '农田与工厂',
      desc: '熟石灰改良酸性土壤，石灰乳或氢氧化钠中和酸性印染废水，把 pH 调到接近 7。',
      tone: '#4FD9A6',
      toneSoft: '#124A38',
      y: 486,
      tip: '熟石灰 Ca(OH)₂ 显碱性，能中和土壤中的酸性物质；处理废水时要边加边测 pH，避免过量。',
    },
    {
      key: '3',
      tag: '线索 03 · 药箱与天空',
      iconName: 'heart',
      title: '药箱与酸雨',
      desc: '含氢氧化铝的胃药中和胃酸；含硫燃料燃烧形成酸雨，pH 小于 5.6 时会危害森林与湖泊。',
      tone: C.roseBright,
      toneSoft: '#4A2035',
      y: 514,
      tip: '酸雨是指 pH 小于 5.6 的降水；减少二氧化硫排放、改良酸性土壤都是应对酸雨的重要措施。',
    },
  ] as const;

  const clueCards = clueSpecs.map((spec, index) => {
    const id = `chem-x17-clue-${spec.key}`;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '线索卡片底板',
          x: 0,
          y: 0,
          width: 510,
          height: 260,
          radius: 26,
          fill: { type: 'linear', color: '#15344F', color2: '#0F2639', angle: 150, opacity: 1 },
          stroke: { color: '#2E5878', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `${id}-icon`,
          name: '线索图标',
          x: 26,
          y: 22,
          width: 54,
          height: 54,
          icon: spec.iconName,
          color: spec.tone,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.toneSoft },
          radius: 15,
        }),
        t({
          id: `${id}-tag`,
          name: '线索编号',
          x: 300,
          y: 32,
          width: 184,
          height: 32,
          text: spec.tag,
          style: { fontSize: 16, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '线索标题',
          x: 28,
          y: 100,
          width: 430,
          height: 44,
          text: spec.title,
          style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${id}-desc`,
          name: '线索说明',
          x: 28,
          y: 146,
          width: 396,
          height: 96,
          text: spec.desc,
          style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
        }),
        hotspot({
          id: `${id}-hs`,
          name: `热点 · ${spec.title}`,
          x: 438,
          y: 168,
          width: 48,
          height: 48,
          label: '详情',
          tip: spec.tip,
          color: spec.tone,
          labelColor: C.onDark,
          labelPosition: 'bottom',
          pulse: true,
          tipWidth: 300,
        }),
      ],
      { id, name: `线索卡 ${spec.tag}`, x: 90 + index * 550, y: spec.y, width: 510, height: 260 },
    );
  });

  const taskStrip = group(
    [
      shape('roundRect', {
        id: 'chem-x17-task-bg',
        name: '侦查任务清单底板',
        x: 0,
        y: 0,
        width: 1740,
        height: 54,
        radius: 27,
        fill: { type: 'solid', color: '#12344E' },
        stroke: { color: '#2E5878', width: 1.5 },
      }),
      icon({ id: 'chem-x17-task-icon', name: '任务清单图标', x: 18, y: 13, width: 28, height: 28, icon: 'list', color: C.amberBright, strokeWidth: 2.3 }),
      t({
        id: 'chem-x17-task-text',
        name: '侦查任务清单文字',
        x: 58,
        y: 0,
        width: 1656,
        height: 54,
        text: '侦查任务清单：① 厨房酸碱密码 ② 土壤改良与废水处理 ③ 药箱与健康 ④ 酸雨与海洋酸化 ⑤ 工业现场',
        style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x17-task', name: '侦查任务清单（初始隐藏）', x: 90, y: 786, width: 1740, height: 54, visible: false },
  );

  const routeBtn = chipBtn({
    id: 'chem-x17-route-btn',
    label: '查看侦查任务',
    x: 90,
    y: 858,
    width: 260,
    height: 54,
    icon: 'list',
    tone: 'dark',
    fontSize: 19,
    radius: 27,
  });
  const badgeBtn = chipBtn({
    id: 'chem-x17-badge-btn',
    label: '点亮侦探徽章',
    x: 370,
    y: 858,
    width: 260,
    height: 54,
    icon: 'star',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });
  const startBtn = chipBtn({
    id: 'chem-x17-start-btn',
    label: '开始侦查',
    x: 1580,
    y: 858,
    width: 250,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });
  const badgeBanner = extBanner({
    id: 'chem-x17-badge',
    name: '侦探徽章横幅（初始隐藏）',
    x: 652,
    y: 858,
    width: 620,
    height: 54,
    bg: '#134E3A',
    border: '#3FCB92',
    icon: 'check',
    iconColor: '#6FE6B4',
    text: '侦探徽章已点亮：生活化学小侦探',
    textColor: '#D9FFEF',
    fontSize: 19,
  });
  const spark = effect({
    id: 'chem-x17-spark',
    name: '侦探徽章星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'fireflies',
    colors: [C.amberBright, '#6FE6B4', C.cyanBright, '#FFFFFF'],
    count: 30,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    introCard,
    gearPanel,
    ...clueCards,
    taskStrip,
    routeBtn,
    badgeBtn,
    badgeBanner,
    startBtn,
    spark,
    prev,
    next,
    num,
    footer,
  );

  interact(routeBtn, 'click', [act.toggle('chem-x17-task', 'rise')]);
  interact(badgeBtn, 'click', [
    act.show('chem-x17-badge', 'pop'),
    act.show('chem-x17-spark', 'none'),
    act.audio('chem-chime-success', false),
  ]);
  interact(startBtn, 'click', [act.goto('chem-page-kitchen')]);
  clickPop(routeBtn);
  clickPop(badgeBtn);
  clickPop(startBtn);
  clickPop(hsPhPaper);
  clueCards.forEach((card) => {
    hoverLift(card);
    const hs = (card.children as SceneNode[]).find((child) => child.type === 'hotspot');
    if (hs) clickPop(hs);
  });

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 80, 580],
    [sub, 'fadeIn', 160, 460],
    [introCard, 'riseIn', 230, 560],
    [gearPanel, 'slideInRight', 300, 600],
    [clueCards[0], 'riseIn', 390, 520],
    [clueCards[1], 'riseIn', 460, 520],
    [clueCards[2], 'riseIn', 530, 520],
    [routeBtn, 'zoomIn', 640, 460],
    [badgeBtn, 'zoomIn', 680, 460],
    [startBtn, 'zoomIn', 740, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(glowA, 'pulseLoop', 0, 3400);
  startLoop(glowB, 'pulseLoop', 0, 3800);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎进入第 06 章「酸碱侦探社」。前面我们已经闯过了六关，现在换个身份：当一次生活化学小侦探。请看左侧任务卡：这一章要找出四条中和线索，分别在厨房、农田与工厂、药箱、以及天空里的酸雨现场。右侧是侦探装备包：紫色石蕊、无色酚酞和 pH 试纸，它们分别帮我们判断溶液的酸碱性。下方三张线索卡先剧透一下：厨房里的食醋和小苏打、农田里的熟石灰与酸性废水、药箱里的氢氧化铝胃药和酸雨。点击「查看侦查任务」可以看到完整清单，点击「点亮侦探徽章」可以点亮本页徽章与萤火特效，点击「开始侦查」进入第一站厨房；每张线索卡右下角的热点都能展开详细线索。',
    goal: '以章节过场页介绍第 06 章「酸碱侦探社」的四条生活线索与三件侦探装备，引导学生带着问题进入生活应用。',
    points: [
      '本章共 6 页：本章导览 + 厨房酸碱密码、土壤改良与废水处理、药箱与健康、酸雨与海洋酸化、工业现场。',
      '三件装备：紫色石蕊（酸红碱蓝）、无色酚酞（遇碱变红）、pH 试纸（对比色卡读数）。',
      '酸碱中和反应广泛存在于生活、农业、医药与环境问题中。',
      '点击线索卡热点、查看侦查任务、点亮侦探徽章都是本页的互动点。',
    ],
    question: '如果只能选一件装备去判断一瓶无色溶液是酸性还是碱性，你会选哪一件？为什么？',
    answer: '可以选 pH 试纸，它能读出具体 pH 值；若只判断酸碱性，紫色石蕊也能通过变红或变蓝来判断，但酚酞只能识别碱性。',
    operation: '点击「查看侦查任务」切换隐藏的任务清单；点击「点亮侦探徽章」显示徽章并播放萤火特效与通关提示音；点击「开始侦查」跳转到厨房酸碱密码页；三张线索卡与装备包上的热点可点击查看详细说明。',
    board: '第 06 章 酸碱侦探社：厨房 → 农田与工厂 → 药箱 → 酸雨与海洋 → 工业现场',
    transition: '带上你的装备，第一站先去厨房转一转——那里的食醋和小苏打正等着我们。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 厨房里的酸碱密码
function buildExtKitchenPage(): Page {
  const p = page(
    'chem-page-kitchen',
    '厨房里的酸碱密码',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x18',
    '18',
    '17 / 酸碱侦探社 · 厨房线索',
    '厨房里的酸碱密码：食醋、小苏打与肥皂水',
    '翻开四张厨房卡片，看看常见调味品和清洁用品的酸碱性，再完成生活小问答。',
  );

  const flipSpecs = [
    {
      id: 'chem-x18-flip-vinegar',
      name: '翻转卡 · 食醋',
      frontTitle: '食醋',
      frontBody: '厨房里的食醋尝起来酸酸的。\n它显酸性还是碱性？\n点击翻面看答案。',
      backTitle: '食醋 · 酸性（pH ≈ 3）',
      backBody: '食醋含有醋酸，显酸性，\npH 约为 3；\n能使紫色石蕊试液变红。',
      frontBg: C.amberPale,
      frontAccent: C.amberDeep,
      backBg: C.amberInk,
      backAccent: C.amberBright,
    },
    {
      id: 'chem-x18-flip-lemon',
      name: '翻转卡 · 柠檬汁',
      frontTitle: '柠檬汁',
      frontBody: '柠檬汁比食醋还要酸？\n猜猜它的 pH 大约是多少？\n点击翻面看答案。',
      backTitle: '柠檬汁 · 酸性（pH ≈ 2~3）',
      backBody: '柠檬汁含柠檬酸，显酸性，\npH 约为 2~3；\n滴入无色酚酞不变色。',
      frontBg: '#FFF7E0',
      frontAccent: '#B26B0E',
      backBg: '#7A4A0A',
      backAccent: C.amberBright,
    },
    {
      id: 'chem-x18-flip-soda',
      name: '翻转卡 · 小苏打水',
      frontTitle: '小苏打水',
      frontBody: '小苏打（碳酸氢钠）\n溶于水后显什么性？\n点击翻面看答案。',
      backTitle: '小苏打水 · 碱性（pH ≈ 8.5）',
      backBody: '碳酸氢钠溶液显碱性，\npH 约为 8.5；\n能使无色酚酞变红。',
      frontBg: C.cyanPale,
      frontAccent: C.cyanDeep,
      backBg: C.cyanDeep,
      backAccent: C.cyanBright,
    },
    {
      id: 'chem-x18-flip-soap',
      name: '翻转卡 · 肥皂水',
      frontTitle: '肥皂水',
      frontBody: '洗完手滑滑的肥皂水，\n是酸性还是碱性？\n点击翻面看答案。',
      backTitle: '肥皂水 · 碱性（pH ≈ 9~10）',
      backBody: '肥皂水显碱性，\npH 约为 9~10；\n能使无色酚酞变红。',
      frontBg: C.rosePale,
      frontAccent: C.rose,
      backBg: C.roseInk,
      backAccent: C.roseBright,
    },
  ] as const;

  const kitchenFlips = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 90 + index * 435,
      y: 200,
      width: 415,
      height: 240,
      radius: 22,
      titleSize: 25,
      bodySize: 17.5,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    hoverLift(card);
    return card;
  });

  const remedyTabs = tabs({
    id: 'chem-x18-tabs',
    name: '生活小处方标签页',
    x: 90,
    y: 480,
    width: 860,
    height: 380,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'chem-x18-tab-bite',
        label: '蚊虫叮咬',
        title: '蚊虫叮咬 → 涂肥皂水',
        body: '· 蚊虫分泌的蚁酸显酸性，叮咬后会又痒又痛；\n· 肥皂水显弱碱性，涂在叮咬处可以中和蚁酸，减轻刺激；\n· 原理：酸 + 碱 → 盐 + 水，属于中和反应。',
        icon: 'heart',
      },
      {
        id: 'chem-x18-tab-stomach',
        label: '胃酸过多',
        title: '胃酸过多 → 含氢氧化铝的胃药',
        body: '· 胃酸的主要成分是盐酸，过多时会反酸、烧心；\n· 氢氧化铝 Al(OH)₃ 显碱性，能中和多余胃酸：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O；\n· 注意：胃药要按医嘱服用，不能随意加量。',
        icon: 'flask',
      },
      {
        id: 'chem-x18-tab-dough',
        label: '面团发酸',
        title: '面团发酸 → 加少许小苏打',
        body: '· 发酵时间过长的面团会发酸，含有酸性物质；\n· 小苏打 NaHCO₃ 显碱性，可以中和面团中的酸；\n· 同时产生二氧化碳气体，让蒸出的面点更松软。',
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
      titleSize: 24,
      tabSize: 18.5,
    },
    shadow: cardShadow,
  });

  const kitchenQuiz = quiz({
    id: 'chem-x18-quiz',
    name: '厨房小问答选择题',
    x: 980,
    y: 480,
    width: 850,
    height: 380,
    prefix: '厨房小问答',
    question: '食醋与小苏打混合后会冒出气泡，下列解释正确的是？',
    options: [
      { id: 'chem-x18-opt-a', text: '反应产生了氧气', correct: false },
      { id: 'chem-x18-opt-b', text: '小苏打与醋酸反应生成二氧化碳等物质', correct: true },
      { id: 'chem-x18-opt-c', text: '发生分解反应，只生成水', correct: false },
      { id: 'chem-x18-opt-d', text: '两者都显碱性，混合不会反应', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_kitchen_quiz',
    explanation: '食醋中的醋酸显酸性，小苏打（碳酸氢钠）显碱性，二者反应生成醋酸钠、水和二氧化碳，所以会看到气泡冒出。',
    correctText: '回答正确！食醋的酸与小苏打的碱发生了反应。',
    wrongText: '再想一想：食醋显酸性，小苏打显碱性，它们相遇会生成什么气体？',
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
      fontSize: 17,
      questionSize: 22,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const tipBtn = chipBtn({
    id: 'chem-x18-tip-btn',
    label: '厨房酸碱口诀',
    x: 90,
    y: 874,
    width: 260,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const tipBanner = extBanner({
    id: 'chem-x18-tip',
    name: '厨房酸碱口诀横幅（初始隐藏）',
    x: 370,
    y: 874,
    width: 760,
    height: 54,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'lightbulb',
    iconColor: C.amberDeep,
    text: '口诀：石蕊遇酸变红、遇碱变蓝；酚酞遇碱才变红。',
    textColor: C.amberInk,
    fontSize: 19,
  });

  add(
    p,
    kicker,
    title,
    sub,
    ...kitchenFlips,
    remedyTabs,
    kitchenQuiz,
    tipBtn,
    tipBanner,
    prev,
    next,
    num,
    footer,
  );

  interact(tipBtn, 'click', [act.toggle('chem-x18-tip', 'rise')]);
  clickPop(tipBtn);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [kitchenFlips[0], 'card-flip', 210, 640],
    [kitchenFlips[1], 'card-flip', 270, 640],
    [kitchenFlips[2], 'card-flip', 330, 640],
    [kitchenFlips[3], 'card-flip', 390, 640],
    [remedyTabs, 'riseIn', 470, 560],
    [kitchenQuiz, 'riseIn', 550, 560],
    [tipBtn, 'zoomIn', 660, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '第一站来到厨房。请四位同学分别点击上方四张卡片翻面：食醋含有醋酸，显酸性，pH 约为 3；柠檬汁含柠檬酸，酸性更强，pH 约为 2~3；小苏打（碳酸氢钠）溶于水显碱性，pH 约为 8.5；肥皂水也显碱性，pH 约为 9~10。判断口诀是：石蕊遇酸变红、遇碱变蓝；酚酞遇碱才变红。接着看左下方“生活小处方”三个标签：蚊虫叮咬后涂肥皂水，是弱碱中和蚁酸；胃酸过多时服用含氢氧化铝的胃药；面团发酸时加少许小苏打。最后完成右下方小问答：食醋与小苏打混合冒气泡，是因为醋酸与小苏打反应生成了二氧化碳等物质，正确答案是 B。点「厨房酸碱口诀」还能展开一条速记横幅。',
    goal: '通过厨房中的常见物质认识酸与碱，并了解中和反应在饮食与日常护理中的具体应用。',
    points: [
      '食醋 pH 约 3、柠檬汁 pH 约 2~3，均显酸性；小苏打水 pH 约 8.5、肥皂水 pH 约 9~10，均显碱性。',
      '蚊虫叮咬涂肥皂水、胃酸过多服氢氧化铝胃药、面团发酸加小苏打，都是利用中和反应。',
      '食醋与小苏打混合冒气泡，说明酸性物质与碱性物质发生了反应，生成了二氧化碳等物质。',
      '判断酸碱性口诀：石蕊酸红碱蓝，酚酞遇碱才变红。',
    ],
    question: '为什么小苏打水能使无色酚酞变红，而食醋不能？',
    answer: '小苏打水显碱性，酚酞遇碱变红；食醋显酸性，酚酞遇酸不变色。',
    operation: '依次点击四张厨房翻转卡查看正反面；切换「生活小处方」三个标签页；在厨房小问答中选择正确选项完成判题；点击「厨房酸碱口诀」切换隐藏的口诀横幅。',
    board: '厨房酸碱：食醋、柠檬 → 酸性；小苏打水、肥皂水 → 碱性',
    transition: '厨房的线索找到了，接下来走出家门，到农田和工厂看看中和反应怎样解决大问题。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 土壤改良与废水处理
function buildExtAgriPage(): Page {
  const p = page(
    'chem-page-agri',
    '土壤改良与废水处理',
    { type: 'gradient', color: '#F5FAFD', color2: '#E4F1F6', angle: 158 },
    { type: 'slideDown', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x19',
    '19',
    '18 / 酸碱侦探社 · 农田与工厂',
    '土壤改良与废水处理：把 pH 调到刚刚好',
    '拖动滑块计算撒熟石灰后的土壤 pH，再按顺序完成废水处理三步走，比较常见中和剂的特点。',
  );

  const soilSlider = slider({
    id: 'chem-x19-soil-slider',
    name: '撒入熟石灰份数滑块',
    x: 24,
    y: 120,
    width: 832,
    height: 110,
    label: '撒入熟石灰的份数',
    min: 0,
    max: 10,
    step: 1,
    value: 0,
    unit: '份',
    decimals: 0,
    showValue: true,
    variableName: 'chem_soil_dose',
    syncFromVariable: true,
    trackColor: '#E3F0E8',
    fillColor: C.green,
    thumbColor: C.amber,
    textColor: C.ink,
    fontSize: 21,
  });
  const leafIcon = icon({
    id: 'chem-x19-leaf-icon',
    name: '土壤改良图标',
    x: 24,
    y: 16,
    width: 46,
    height: 46,
    icon: 'leaf',
    color: C.green,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.greenPale },
    radius: 13,
  });
  const checkSoilBtn = chipBtn({
    id: 'chem-x19-check-btn',
    label: '检测土壤 pH',
    x: 24,
    y: 376,
    width: 250,
    height: 56,
    icon: 'target',
    tone: 'cyan',
    fontSize: 20,
    radius: 28,
  });
  const resetSoilBtn = chipBtn({
    id: 'chem-x19-reset-btn',
    label: '重新改良',
    x: 290,
    y: 376,
    width: 220,
    height: 56,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
    radius: 28,
  });
  const acidBanner = extBanner({
    id: 'chem-x19-acid',
    name: '土壤偏酸横幅（初始隐藏）',
    x: 24,
    y: 452,
    width: 832,
    height: 76,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'warning',
    iconColor: C.amberDeep,
    text: '土壤仍偏酸性：再加一些熟石灰试试',
    textColor: C.amberInk,
  });
  const okBanner = extBanner({
    id: 'chem-x19-ok',
    name: '土壤改良成功横幅（初始隐藏）',
    x: 24,
    y: 452,
    width: 832,
    height: 76,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: 'pH ≈ 7，土壤改良成功，作物正舒服！',
    textColor: C.greenDark,
  });
  const overBanner = extBanner({
    id: 'chem-x19-over',
    name: '土壤偏碱横幅（初始隐藏）',
    x: 24,
    y: 452,
    width: 832,
    height: 76,
    bg: C.rosePale,
    border: '#F0A8C4',
    icon: 'warning',
    iconColor: C.rose,
    text: '撒太多了：土壤偏碱，也会影响作物吸收养分',
    textColor: C.roseInk,
  });

  const soilCard = group(
    [
      extCardBg('chem-x19-soil-bg', 880, 600),
      leafIcon,
      t({
        id: 'chem-x19-soil-title',
        name: '土壤改良卡标题',
        x: 84,
        y: 16,
        width: 560,
        height: 44,
        text: '酸性土壤改良挑战',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x19-soil-sub',
        name: '土壤改良卡说明',
        x: 24,
        y: 74,
        width: 832,
        height: 32,
        text: '南方红壤初始 pH ≈ 4；每撒 1 份熟石灰，土壤 pH 约升高 0.5。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      soilSlider,
      shape('roundRect', {
        id: 'chem-x19-readout-bg',
        name: '土壤 pH 读数底板',
        x: 24,
        y: 248,
        width: 832,
        height: 104,
        radius: 18,
        fill: { type: 'solid', color: '#F3F9FB' },
        stroke: { color: C.rule, width: 1.5 },
      }),
      t({
        id: 'chem-x19-readout',
        name: '土壤 pH 动态文本',
        x: 44,
        y: 258,
        width: 792,
        height: 44,
        text: '预计土壤 pH ≈ {{4 + chem_soil_dose * 0.5}} ｜ {{4 + chem_soil_dose * 0.5 < 5.5 ? \'仍偏酸性\' : 4 + chem_soil_dose * 0.5 <= 7.5 ? \'适宜作物生长\' : \'偏碱性\'}}',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x19-readout-sub',
        name: '土壤 pH 适宜范围说明',
        x: 44,
        y: 304,
        width: 792,
        height: 30,
        text: '适宜多数作物生长的土壤 pH 约为 5.5 ~ 7.5；点「检测土壤 pH」查看判定结果。',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      checkSoilBtn,
      resetSoilBtn,
      acidBanner,
      okBanner,
      overBanner,
      t({
        id: 'chem-x19-soil-tip',
        name: '土壤改良提示',
        x: 24,
        y: 544,
        width: 832,
        height: 40,
        text: '注意：改良土壤不能过量，pH 过高同样不利于作物生长。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: 'chem-x19-soil', name: '酸性土壤改良挑战卡', x: 90, y: 210, width: 880, height: 600 },
  );

  const stepStepper = stepper({
    id: 'chem-x19-stepper',
    name: '废水处理三步走步骤条',
    x: 1010,
    y: 210,
    width: 820,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'chem_agri_step',
    steps: [
      { id: 'chem-x19-step-1', title: '取样检测', desc: '测废水 pH，判断酸碱性', icon: 'search' },
      { id: 'chem-x19-step-2', title: '投加中和剂', desc: '边加边搅拌，边测 pH', icon: 'flask' },
      { id: 'chem-x19-step-3', title: '复测排放', desc: 'pH 接近 7 后达标排放', icon: 'check' },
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

  const agentTable = table({
    id: 'chem-x19-table',
    name: '常用中和剂对比表格',
    x: 1010,
    y: 440,
    width: 820,
    height: 240,
    columns: ['中和剂', '特点', '适用场景'],
    rows: [
      ['熟石灰 Ca(OH)₂', '廉价易得，碱性适中', '改良酸性土壤、处理废水'],
      ['氢氧化钠 NaOH', '碱性强，成本较高', '实验室与精细化工中和'],
      ['碳酸钙 CaCO₃', '难溶，反应较慢', '酸性土壤改良（石灰石粉）'],
    ],
    columnWeights: [1.25, 1.35, 1.5],
    style: {
      headerBg: C.cyanDeep,
      headerColor: '#FFFFFF',
      rowBg: '#FFFFFF',
      altRowBg: '#F0F8FB',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 16.5,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 54,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const hsLime = hotspot({
    id: 'chem-x19-hs',
    name: '热点 · 为什么常用熟石灰',
    x: 1010,
    y: 760,
    width: 56,
    height: 56,
    label: '为什么常用熟石灰',
    tip: '熟石灰 Ca(OH)₂ 来源广、价格低、碱性适中，适合大量处理酸性土壤与废水；NaOH 碱性强、成本高，多用于实验室或精细化工。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  const agriNote = t({
    id: 'chem-x19-note',
    name: '废水处理提示',
    x: 1086,
    y: 744,
    width: 744,
    height: 88,
    text: '工业处理废水常用熟石灰乳：成本低、来源广。处理前先测 pH，处理后必须复测达标才能排放，不能凭感觉加碱。',
    style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
  });

  add(
    p,
    kicker,
    title,
    sub,
    soilCard,
    stepStepper,
    agentTable,
    hsLime,
    agriNote,
    prev,
    next,
    num,
    footer,
  );

  interact(checkSoilBtn, 'click', [
    act.audio('chem-chime-click', false),
    act.wait(150),
    act.branch(
      when('chem_soil_dose', 'gte', '6'),
      [
        act.branch(
          when('chem_soil_dose', 'lte', '7'),
          [
            act.hide('chem-x19-acid', 'fade'),
            act.hide('chem-x19-over', 'fade'),
            act.show('chem-x19-ok', 'pop'),
            act.audio('chem-chime-success', false),
          ],
          [
            act.hide('chem-x19-acid', 'fade'),
            act.hide('chem-x19-ok', 'fade'),
            act.show('chem-x19-over', 'pop'),
            act.audio('chem-chime-alert', false),
          ],
        ),
      ],
      [
        act.hide('chem-x19-ok', 'fade'),
        act.hide('chem-x19-over', 'fade'),
        act.show('chem-x19-acid', 'pop'),
        act.audio('chem-chime-alert', false),
      ],
    ),
  ]);
  interact(resetSoilBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_soil_dose', '0'),
    act.hide('chem-x19-acid', 'fade'),
    act.hide('chem-x19-ok', 'fade'),
    act.hide('chem-x19-over', 'fade'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_soil_dose', '0'),
    act.hide('chem-x19-acid', 'none'),
    act.hide('chem-x19-ok', 'none'),
    act.hide('chem-x19-over', 'none'),
  ]);
  clickPop(checkSoilBtn);
  clickPop(resetSoilBtn);
  clickPop(hsLime);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [soilCard, 'zoomIn', 210, 640],
    [stepStepper, 'slideInRight', 310, 600],
    [agentTable, 'riseIn', 430, 560],
    [hsLime, 'zoomIn', 620, 460],
    [agriNote, 'fadeIn', 660, 440],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(leafIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '第二站我们来到农田和工厂。左边是“酸性土壤改良挑战”：南方红壤初始 pH 约为 4，农民会撒熟石灰来中和酸性物质。每撒 1 份熟石灰，土壤 pH 约升高 0.5，请同学们拖动滑块试试：撒 4 份时 pH 约为 6，撒 6 份时 pH 大约到 7，正好处于适宜作物生长的 5.5~7.5 范围；如果撒到 8 份以上，土壤就偏碱了。调好后点击「检测土壤 pH」看判定：偏酸会提示“再加一些熟石灰”，适宜会弹出绿色成功横幅，偏碱则提醒“撒太多了”。右边是废水处理三步走：取样检测 → 投加中和剂 → 复测排放，点击步骤可以切换当前步骤；下面表格比较了熟石灰、氢氧化钠和碳酸钙三种中和剂的特点。请再点一下热点，看看为什么工业上常用熟石灰。',
    goal: '通过滑块探究土壤 pH 与熟石灰用量的关系，并掌握废水处理“先测—再中和—再复测”的基本流程与常见中和剂的选择。',
    points: [
      '红壤偏酸性，撒熟石灰可中和土壤中的酸性物质，使 pH 升高到适宜范围。',
      '熟石灰撒入量要适量：pH 控制在约 5.5~7.5 为宜，过量会偏碱，同样影响作物生长。',
      '废水处理三步走：取样检测 → 投加中和剂并搅拌 → 复测 pH 达标排放。',
      '熟石灰廉价易得、碱性适中，适合大量处理；氢氧化钠碱性强、成本高，多用于实验室与精细化工。',
    ],
    question: '如果土壤 pH 已经降到 7.5，还需要继续大量撒熟石灰吗？为什么？',
    answer: '不需要。熟石灰显碱性，继续大量撒入会让土壤 pH 超过适宜范围而偏碱，同样不利于作物吸收养分，所以改良土壤要适量。',
    operation: '拖动滑块会写入变量 chem_soil_dose，动态文本用表达式 4 + chem_soil_dose * 0.5 实时计算预计 pH；点击「检测土壤 pH」会先用 wait 150ms，再用嵌套 branch 按 gte 6 与 lte 7 判断偏酸 / 适宜 / 偏碱并切换横幅与提示音；点击「重新改良」把变量置 0 并调用 resetPage；废水处理步骤条点击时会写入 chem_agri_step。',
    board: '土壤改良：pH≈4 → 撒适量熟石灰 → pH 5.5~7.5　｜　废水处理：测 pH → 中和 → 复测排放',
    transition: '农田与工厂的问题解决了，下一站我们去看看药箱里和天空中的化学线索。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 药箱里的化学
function buildExtMedicinePage(): Page {
  const p = page(
    'chem-page-medicine',
    '药箱里的化学',
    { type: 'gradient', color: '#F8FBFD', color2: '#E8F2F7', angle: 158 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x20',
    '20',
    '19 / 酸碱侦探社 · 药箱线索',
    '药箱里的化学：胃药、蚊虫叮咬与中和反应',
    '翻开三张药箱卡片，认识常见药物的成分；再拖动“胃液 pH”滑块，并完成一道用药小问答。',
  );

  const medSpecs = [
    {
      id: 'chem-x20-flip-al',
      name: '翻转卡 · 胃药氢氧化铝',
      frontTitle: '胃药里的氢氧化铝',
      frontBody: '胃酸过多时，医生常建议服用\n含氢氧化铝的胃药。\n它是酸还是碱？点击翻面。',
      backTitle: 'Al(OH)₃ 中和胃酸',
      backBody: 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O\n氢氧化铝显碱性，能中和胃液中过多的盐酸，缓解反酸与烧心。',
      frontBg: C.amberPale,
      frontAccent: C.amberDeep,
      backBg: C.cyanDeep,
      backAccent: C.amberBright,
    },
    {
      id: 'chem-x20-flip-soap',
      name: '翻转卡 · 蚊虫叮咬涂肥皂水',
      frontTitle: '蚊虫叮咬涂什么？',
      frontBody: '蚊虫叮咬后又痒又痛，\n涂一点肥皂水可以缓解。\n原理是什么？点击翻面。',
      backTitle: '肥皂水中和蚁酸',
      backBody: '蚊虫分泌的蚁酸显酸性，\n肥皂水显弱碱性，\n二者发生中和反应，减轻刺激。',
      frontBg: C.rosePale,
      frontAccent: C.rose,
      backBg: C.roseInk,
      backAccent: C.roseBright,
    },
    {
      id: 'chem-x20-flip-nahco3',
      name: '翻转卡 · 小苏打与胃酸',
      frontTitle: '小苏打为何能治胃酸？',
      frontBody: '碳酸氢钠（小苏打）\n也是常见的胃药成分。\n它显什么性？点击翻面。',
      backTitle: 'NaHCO₃ 显碱性',
      backBody: 'NaHCO₃ + HCl = NaCl + H₂O + CO₂↑\n小苏打显碱性，能中和胃酸，但会产生二氧化碳，胃胀气者慎用。',
      frontBg: C.cyanPale,
      frontAccent: C.cyanDeep,
      backBg: C.greenDark,
      backAccent: '#6FE6B4',
    },
  ] as const;

  const medFlips = medSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 90 + index * 570,
      y: 200,
      width: 540,
      height: 250,
      radius: 24,
      titleSize: 26,
      bodySize: 18.5,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    hoverLift(card);
    return card;
  });

  const medQuiz = quiz({
    id: 'chem-x20-quiz',
    name: '用药小问答选择题',
    x: 90,
    y: 490,
    width: 850,
    height: 390,
    prefix: '用药小问答',
    question: '下列关于中和反应在医药中应用的说法，正确的是？',
    options: [
      { id: 'chem-x20-opt-a', text: '胃酸过多可服用含氢氧化钠的药物治疗', correct: false },
      { id: 'chem-x20-opt-b', text: '氢氧化铝显碱性，可中和胃酸中的盐酸', correct: true },
      { id: 'chem-x20-opt-c', text: '蚊虫叮咬后涂食醋可以减轻痛痒', correct: false },
      { id: 'chem-x20-opt-d', text: '胃酸越少越好，胃药可以随意加量', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_med_quiz',
    explanation: '氢氧化铝显碱性，能与胃酸中的盐酸反应：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O；氢氧化钠腐蚀性很强，绝不能内服；蚊虫叮咬应涂碱性肥皂水中和蚁酸；胃药需要遵医嘱服用。',
    correctText: '回答正确！氢氧化铝中和胃酸是典型的中和反应应用。',
    wrongText: '再想一想：氢氧化钠能内服吗？蚊虫叮咬要涂酸还是碱？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F7F2F5',
      optionHoverBg: '#FBE9F1',
      accent: C.rose,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 17,
      questionSize: 22,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const phIcon = icon({
    id: 'chem-x20-ph-icon',
    name: '胃液 pH 模拟图标',
    x: 24,
    y: 16,
    width: 46,
    height: 46,
    icon: 'heart',
    color: C.rose,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.rosePale },
    radius: 13,
  });
  const stomachSlider = slider({
    id: 'chem-x20-ph-slider',
    name: '胃液 pH 模拟滑块',
    x: 24,
    y: 100,
    width: 812,
    height: 110,
    label: '胃液 pH 模拟',
    min: 1,
    max: 5,
    step: 0.5,
    value: 1,
    unit: '',
    decimals: 1,
    showValue: true,
    variableName: 'chem_stomach_ph',
    syncFromVariable: true,
    trackColor: '#F0DDE5',
    fillColor: C.rose,
    thumbColor: C.amber,
    textColor: C.ink,
    fontSize: 21,
  });
  const formulaToggle = chipBtn({
    id: 'chem-x20-formula-btn',
    label: '查看中和原理',
    x: 24,
    y: 286,
    width: 280,
    height: 56,
    icon: 'book',
    tone: 'cyan',
    fontSize: 19,
    radius: 28,
  });
  const formulaCard = group(
    [
      shape('roundRect', {
        id: 'chem-x20-formula-bg',
        name: '中和原理公式底板',
        x: 0,
        y: 0,
        width: 504,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: C.cyanPale },
        stroke: { color: C.cyanLine, width: 1.5 },
      }),
      t({
        id: 'chem-x20-formula-text',
        name: '中和原理方程式',
        x: 0,
        y: 0,
        width: 504,
        height: 64,
        text: 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O',
        style: { fontFamily: FONT_EQ, fontSize: 21, fontWeight: 700, color: C.cyanDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'chem-x20-formula', name: '中和原理公式卡（初始隐藏）', x: 320, y: 282, width: 504, height: 64, visible: false },
  );
  const hsMedicine = hotspot({
    id: 'chem-x20-hs',
    name: '热点 · 用药提醒',
    x: 780,
    y: 292,
    width: 56,
    height: 56,
    label: '用药提醒',
    tip: '常见胃药成分：氢氧化铝、碳酸氢钠、碳酸钙等，都能与胃酸中的盐酸反应；氢氧化钠腐蚀性太强，绝不能内服。胃药应按医嘱服用，不能随意加量。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const phCard = group(
    [
      extCardBg('chem-x20-ph-bg', 860, 390),
      phIcon,
      t({
        id: 'chem-x20-ph-title',
        name: '胃液 pH 模拟标题',
        x: 84,
        y: 16,
        width: 500,
        height: 44,
        text: '胃液 pH 模拟',
        style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x20-ph-sub',
        name: '胃液 pH 模拟说明',
        x: 24,
        y: 64,
        width: 812,
        height: 30,
        text: '正常胃液 pH 约为 1.5~3.5，胃酸过多时 pH 明显偏低。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      stomachSlider,
      t({
        id: 'chem-x20-ph-readout',
        name: '胃液 pH 动态判定',
        x: 24,
        y: 220,
        width: 812,
        height: 44,
        text: "胃液 pH = {{chem_stomach_ph}} ｜ {{chem_stomach_ph < 1.5 ? '胃酸过多 · 易反酸烧心' : chem_stomach_ph <= 3.5 ? '胃酸正常 · 帮助消化' : '胃酸偏少 · 影响消化'}}",
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      formulaToggle,
      formulaCard,
      hsMedicine,
    ],
    { id: 'chem-x20-ph-card', name: '胃液 pH 模拟卡', x: 970, y: 490, width: 860, height: 390 },
  );

  add(p, kicker, title, sub, ...medFlips, medQuiz, phCard, prev, next, num, footer);

  interact(formulaToggle, 'click', [act.toggle('chem-x20-formula', 'rise')]);
  clickPop(formulaToggle);
  clickPop(hsMedicine);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [medFlips[0], 'card-flip', 210, 640],
    [medFlips[1], 'card-flip', 270, 640],
    [medFlips[2], 'card-flip', 330, 640],
    [medQuiz, 'riseIn', 430, 560],
    [phCard, 'slideInRight', 500, 600],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(phIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '第三站，我们打开药箱。请三位同学依次点击三张翻转卡：第一张是胃药里的氢氧化铝，Al(OH)₃ 显碱性，能和胃酸中的盐酸发生中和反应：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O；第二张是蚊虫叮咬，蚊虫分泌的蚁酸显酸性，涂一点显弱碱性的肥皂水就能中和蚁酸、减轻痛痒；第三张是小苏打，碳酸氢钠显碱性也能中和胃酸，但反应会产生二氧化碳，胃胀气的人要慎用。接下来看右下方“胃液 pH 模拟”，请拖动滑块：pH 小于 1.5 时提示胃酸过多，1.5~3.5 属于正常范围，高于 3.5 则胃酸偏少。点「查看中和原理」可以展开方程式。最后请完成左下角的用药小问答，正确答案是 B。',
    goal: '认识中和反应在医药中的典型应用：胃药中和胃酸、肥皂水中和蚁酸，并学会用 pH 判断胃液酸碱状况。',
    points: [
      '氢氧化铝显碱性，可中和胃酸中的盐酸：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O。',
      '蚊虫分泌的蚁酸显酸性，涂肥皂水（弱碱性）可中和蚁酸，减轻痛痒。',
      '碳酸氢钠（小苏打）也显碱性，但与胃酸反应会产生二氧化碳，胃胀气者慎用。',
      '正常胃液 pH 约为 1.5~3.5；氢氧化钠腐蚀性强，绝不能内服。',
    ],
    question: '胃酸过多的病人，为什么不能服用含氢氧化钠的药物治疗？',
    answer: '氢氧化钠是强碱，腐蚀性很强，会损伤消化道；应使用氢氧化铝、碳酸氢钠等温和的碱性药物来中和胃酸。',
    operation: '依次点击三张药箱翻转卡翻面；拖动胃液 pH 滑块会写入 chem_stomach_ph，动态文本用三元表达式判断胃酸过多 / 正常 / 偏少；点击「查看中和原理」切换隐藏的方程式卡；用药小问答会写入 chem_med_quiz 并即时判题；热点可查看用药提醒。',
    board: '胃药：Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O　｜　蚊虫叮咬：蚁酸 + 肥皂水 → 中和',
    transition: '药箱里的线索找到了，最后我们抬头看看天空与海洋——酸雨和海洋酸化里也藏着酸碱的故事。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 跨学科 · 酸雨与海洋酸化
function buildExtClimatePage(): Page {
  const p = page(
    'chem-page-climate',
    '跨学科 · 酸雨与海洋酸化',
    { type: 'gradient', color: '#F4FAFB', color2: '#E0F0F5', angle: 158 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x21',
    '21',
    '20 / 酸碱侦探社 · 天空与海洋',
    '跨学科探究：酸雨与海洋酸化中的中和思考',
    '从含硫燃料到酸雨，从二氧化碳到海洋酸化；再用 3 个环保行动，为地球“中和”一点点酸。',
  );

  const rowSpecs = [
    { key: '1', title: '含硫燃料燃烧', desc: '煤、石油燃烧会释放二氧化硫 SO₂、氮氧化物等气体。', tone: C.amberDeep, tint: C.amberPale },
    { key: '2', title: '气体溶于雨水', desc: 'SO₂ 等气体溶于雨水并被氧化，生成酸性物质。', tone: C.cyanDeep, tint: C.cyanPale },
    { key: '3', title: '降水 pH < 5.6', desc: '形成酸雨降落到森林、湖泊与建筑上。', tone: C.rose, tint: C.rosePale },
    { key: '4', title: '危害与治理', desc: '使土壤和水体酸化、危害植物与建筑；减少排放，并用熟石灰中和酸性土壤。', tone: C.green, tint: C.greenPale },
  ] as const;
  const acidRows = rowSpecs.map((spec, index) => {
    const rid = `chem-x21-row-${spec.key}`;
    return group(
      [
        shape('roundRect', { id: `${rid}-bg`, name: '酸雨环节底板', x: 0, y: 0, width: 772, height: 94, radius: 18, fill: { type: 'solid', color: index % 2 === 0 ? '#F3F9FB' : '#F7FBFD' }, stroke: { color: C.rule, width: 1.5 } }),
        shape('ellipse', { id: `${rid}-num-bg`, name: '环节序号底板', x: 20, y: 23, width: 48, height: 48, fill: { type: 'solid', color: spec.tint } }),
        t({ id: `${rid}-num`, name: '环节序号', x: 20, y: 23, width: 48, height: 48, text: spec.key, style: { fontFamily: FONT_EQ, fontSize: 24, fontWeight: 800, color: spec.tone, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
        t({ id: `${rid}-title`, name: '环节标题', x: 84, y: 12, width: 500, height: 36, text: spec.title, style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
        t({ id: `${rid}-desc`, name: '环节说明', x: 84, y: 50, width: 664, height: 32, text: spec.desc, style: { fontSize: 16.5, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ],
      { id: rid, name: `酸雨环节 ${spec.key} · ${spec.title}`, x: 24, y: 96 + index * 110, width: 772, height: 94 },
    );
  });

  const cloudIcon = icon({
    id: 'chem-x21-cloud-icon',
    name: '酸雨卡图标',
    x: 24,
    y: 16,
    width: 46,
    height: 46,
    icon: 'cloud',
    color: C.cyan,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.cyanPale },
    radius: 13,
  });
  const acidCard = group(
    [
      extCardBg('chem-x21-acid-bg', 820, 560),
      cloudIcon,
      t({ id: 'chem-x21-acid-title', name: '酸雨卡标题', x: 84, y: 16, width: 480, height: 44, text: '酸雨的形成与危害', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x21-acid-sub', name: '酸雨定义', x: 520, y: 22, width: 276, height: 34, text: 'pH 小于 5.6 的降水叫酸雨', style: { fontSize: 16, fontWeight: 600, color: C.cyanDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...acidRows,
    ],
    { id: 'chem-x21-acid', name: '酸雨形成与危害卡', x: 90, y: 210, width: 820, height: 560 },
  );

  const seaChart = chart({
    id: 'chem-x21-chart',
    name: '海水表层 pH 变化折线图',
    x: 950,
    y: 210,
    width: 880,
    height: 340,
    chartType: 'line',
    title: '海水表层 pH 变化趋势（示例数据）',
    categories: ['1750', '1950', '2000', '2020', '2100'],
    series: [{ name: '海水 pH', values: [8.25, 8.15, 8.1, 8.05, 7.8], color: C.cyan }],
    options: {
      palette: [C.cyan, C.amber],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 7.5,
      yMax: 8.5,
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

  const predictBtn = chipBtn({
    id: 'chem-x21-predict-btn',
    label: '查看 2100 预测',
    x: 950,
    y: 572,
    width: 260,
    height: 54,
    icon: 'search',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });
  const predictBanner = extBanner({
    id: 'chem-x21-predict',
    name: '2100 年预测横幅（初始隐藏）',
    x: 1230,
    y: 566,
    width: 600,
    height: 66,
    bg: C.cyanPale,
    border: C.cyanLine,
    icon: 'info',
    iconColor: C.cyanDeep,
    text: '预测 2100 年海水 pH 可能降至约 7.8，珊瑚礁难以形成。',
    textColor: C.cyanDark,
    fontSize: 17.5,
  });

  const ecoBtnSpecs = [
    { key: '1', label: '绿色出行', icon: 'leaf' },
    { key: '2', label: '节约用电', icon: 'zap' },
    { key: '3', label: '垃圾分类', icon: 'trash' },
  ] as const;
  const ecoButtons = ecoBtnSpecs.map((spec, index) =>
    chipBtn({
      id: `chem-x21-eco-${spec.key}`,
      label: spec.label,
      x: 24 + index * 270,
      y: 108,
      width: 258,
      height: 56,
      icon: spec.icon,
      tone: 'plain',
      fontSize: 18,
      radius: 28,
    }),
  );
  const ecoResetBtn = chipBtn({
    id: 'chem-x21-eco-reset',
    label: '再来一次',
    x: 650,
    y: 14,
    width: 200,
    height: 44,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 16,
    radius: 22,
  });
  const ecoBanner = extBanner({
    id: 'chem-x21-eco-ok',
    name: '环保小卫士横幅（初始隐藏）',
    x: 24,
    y: 172,
    width: 826,
    height: 46,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '环保小卫士！3 项行动全部打卡完成',
    textColor: C.greenDark,
    fontSize: 18,
  });
  const ecoCard = group(
    [
      extCardBg('chem-x21-eco-bg', 880, 232),
      icon({ id: 'chem-x21-eco-icon', name: '环保行动图标', x: 24, y: 14, width: 44, height: 44, icon: 'leaf', color: C.green, strokeWidth: 2.1, background: { type: 'solid', color: C.greenPale }, radius: 12 }),
      t({ id: 'chem-x21-eco-title', name: '环保行动标题', x: 82, y: 14, width: 420, height: 42, text: '环保行动打卡：我能做的 3 件小事', style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ecoResetBtn,
      t({
        id: 'chem-x21-eco-count',
        name: '环保行动计数动态文本',
        x: 24,
        y: 64,
        width: 826,
        height: 34,
        text: '已选择 {{chem_climate_eco}} / 3 项环保行动 · 每点一项就少一点二氧化碳排放',
        style: { fontSize: 18, fontWeight: 600, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      ...ecoButtons,
      ecoBanner,
    ],
    { id: 'chem-x21-eco', name: '环保行动打卡卡', x: 950, y: 644, width: 880, height: 232 },
  );

  const tipCard = group(
    [
      shape('roundRect', { id: 'chem-x21-tip-bg', name: '酸雨小知识底板', x: 0, y: 0, width: 720, height: 100, radius: 20, fill: { type: 'solid', color: C.amberPale }, stroke: { color: '#F0D49A', width: 1.5 } }),
      icon({ id: 'chem-x21-tip-icon', name: '酸雨小知识图标', x: 20, y: 26, width: 46, height: 46, icon: 'info', color: C.amberDeep, strokeWidth: 2.1 }),
      t({ id: 'chem-x21-tip-title', name: '酸雨小知识标题', x: 78, y: 10, width: 500, height: 34, text: '小知识：正常雨水也呈弱酸性', style: { fontSize: 21, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x21-tip-body', name: '酸雨小知识正文', x: 78, y: 44, width: 622, height: 46, text: '空气中溶有二氧化碳，正常雨水 pH 约为 5.6；只有 pH 小于 5.6 的降水才叫酸雨。', style: { fontSize: 16.5, fontWeight: 400, color: '#5B430B', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'chem-x21-tip', name: '酸雨小知识卡', x: 90, y: 786, width: 720, height: 100 },
  );
  const hsPh = hotspot({
    id: 'chem-x21-hs',
    name: '热点 · pH 5.6 的由来',
    x: 830,
    y: 808,
    width: 56,
    height: 56,
    label: 'pH 5.6 的由来',
    tip: '空气中的二氧化碳溶于水形成碳酸，使正常雨水 pH 约为 5.6；酸雨是 pH 小于 5.6 的降水，主要由二氧化硫、氮氧化物等污染物形成，可用熟石灰中和酸性土壤或废水。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });

  const spark = effect({
    id: 'chem-x21-spark',
    name: '环保打卡星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: ['#6FE6B4', C.cyanBright, C.amberBright, '#FFFFFF', '#8EE6C8'],
    count: 34,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    acidCard,
    seaChart,
    predictBtn,
    predictBanner,
    ecoCard,
    tipCard,
    hsPh,
    spark,
    prev,
    next,
    num,
    footer,
  );

  interact(predictBtn, 'click', [act.toggle('chem-x21-predict', 'rise')]);
  ecoButtons.forEach((button) => {
    interact(button, 'click', [
      act.audio('chem-chime-click', false),
      act.hide(button.id, 'fade'),
      act.addVar('chem_climate_eco', '1'),
      act.branch(when('chem_climate_eco', 'eq', '3'), [
        act.show('chem-x21-eco-ok', 'pop'),
        act.show('chem-x21-spark', 'none'),
        act.audio('chem-chime-success', false),
      ]),
    ]);
    clickPop(button);
  });
  interact(ecoResetBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_climate_eco', '0'),
    act.hide('chem-x21-eco-ok', 'fade'),
    act.hide('chem-x21-spark', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_climate_eco', '0'),
    act.hide('chem-x21-eco-ok', 'none'),
    act.hide('chem-x21-spark', 'none'),
    act.hide('chem-x21-predict', 'none'),
  ]);
  clickPop(predictBtn);
  clickPop(ecoResetBtn);
  clickPop(hsPh);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [acidCard, 'riseIn', 210, 560],
    [seaChart, 'slideInRight', 300, 600],
    [predictBtn, 'zoomIn', 420, 460],
    [ecoCard, 'riseIn', 480, 560],
    [tipCard, 'riseIn', 580, 520],
    [hsPh, 'zoomIn', 640, 440],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(cloudIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们做一次跨学科探究。先看左边：酸雨是怎样形成的？第一步，煤和石油燃烧释放二氧化硫、氮氧化物等气体；第二步，这些气体溶于雨水并被氧化，生成酸性物质；第三步，降水 pH 小于 5.6，就成为酸雨；第四步，酸雨会让土壤和水体酸化、危害森林和建筑，所以我们要减少排放，并用熟石灰中和酸性土壤。再看右上方的折线图：海水表层 pH 从 1750 年的约 8.25 下降到 2020 年的约 8.05，点「查看 2100 预测」可以看到，如果排放不控制，2100 年海水 pH 可能降到约 7.8，珊瑚礁将难以形成。最后是右下方“环保行动打卡”：请三位同学分别点击绿色出行、节约用电、垃圾分类，每点一项计数加 1，三件小事都打卡后会出现“环保小卫士”横幅和星光。点「再来一次」可以重新打卡。左下角热点还能看到“为什么酸雨的界线是 pH 5.6”。',
    goal: '把中和反应与酸雨、海洋酸化等真实环境问题联系起来，理解减少污染物排放与用碱中和酸性物质的现实意义。',
    points: [
      '酸雨是 pH 小于 5.6 的降水，主要由二氧化硫、氮氧化物等污染物形成。',
      '正常雨水中溶有二氧化碳，pH 约为 5.6，本身也呈弱酸性。',
      '酸雨会使土壤、水体酸化，危害森林、湖泊与建筑；可用熟石灰中和酸性土壤。',
      '二氧化碳增多导致海洋酸化，海水 pH 下降会影响珊瑚礁等海洋生物。',
    ],
    question: '为什么说“正常雨水也呈弱酸性”？这与酸雨有什么区别？',
    answer: '空气中的二氧化碳溶于雨水形成碳酸，使正常雨水 pH 约为 5.6；当降水 pH 小于 5.6 时，主要由二氧化硫、氮氧化物等污染物造成，才称为酸雨。',
    operation: '点击「查看 2100 预测」切换隐藏的预测横幅；三个环保行动按钮各自隐藏自己、给 chem_climate_eco 加 1，并用 branch 判断是否达到 3 项，达标时显示环保横幅与星光；「再来一次」把计数置 0 并调用 resetPage；热点可查看 pH 5.6 的由来。',
    board: '酸雨：含硫燃料 → SO₂ → 溶于雨水 → pH < 5.6 → 危害与治理　｜　海洋酸化：CO₂ 增多 → 海水 pH 下降',
    transition: '天空和海洋的故事讲完了，下一站去工厂和实验室，看看工程师怎样选择中和剂。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 工业与实验室中的中和反应
function buildExtIndustryPage(): Page {
  const p = page(
    'chem-page-industry',
    '工业与实验室中的中和反应',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x22',
    '22',
    '21 / 酸碱侦探社 · 工业现场',
    '走进工厂与实验室：中和反应的工业现场',
    '切换三个工业场景标签，翻看两张选碱技巧卡，再点开安全操作提示，看看中和反应怎样服务生产。',
  );

  const industryTabs = tabs({
    id: 'chem-x22-tabs',
    name: '中和反应工业现场标签页',
    x: 90,
    y: 210,
    width: 940,
    height: 440,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'chem-x22-tab-dye',
        label: '印染废水处理',
        title: '印染废水处理',
        body: '· 印染废水常呈酸性，直接排放会污染水体；\n· 加入熟石灰乳或氢氧化钠溶液中和，边加边测 pH；\n· pH 调到接近 7 后再排放，产生的沉淀物另行处理。',
        icon: 'leaf',
      },
      {
        id: 'chem-x22-tab-so2',
        label: '燃煤烟气脱硫',
        title: '燃煤烟气脱硫',
        body: '· 煤燃烧产生的二氧化硫会形成酸雨；\n· 用石灰乳吸收烟气中的 SO₂：Ca(OH)₂ + SO₂ = CaSO₃ + H₂O；\n· 减少二氧化硫排放，是防治酸雨的重要措施。',
        icon: 'cloud',
      },
      {
        id: 'chem-x22-tab-lab',
        label: '实验室废液处理',
        title: '实验室废液处理',
        body: '· 中和实验后的废液可能残留酸或碱；\n· 先测 pH，再逐滴加入稀酸或稀碱中和到接近 7；\n· 倒入指定回收容器，不能直接倒入下水道。',
        icon: 'flask',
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
      fontSize: 19,
      titleSize: 25,
      tabSize: 18.5,
    },
    shadow: cardShadow,
  });

  const industryFlips = [
    flip({
      id: 'chem-x22-flip-lime',
      name: '翻转卡 · 熟石灰与氢氧化钠',
      x: 90,
      y: 670,
      width: 460,
      height: 220,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '为什么用熟石灰而不用 NaOH？',
        body: '处理大量酸性废水时，\n为什么更常用熟石灰乳？\n点击翻面看答案。',
        background: C.amberPale,
        color: C.ink,
        accent: C.amberDeep,
      },
      back: {
        title: '熟石灰：便宜易得',
        body: '熟石灰来源广、价格低、碱性适中，适合大量处理；NaOH 碱性强、成本高，更适合实验室或精细化工。',
        background: C.amberInk,
        color: C.onDark,
        accent: C.amberBright,
      },
    }),
    flip({
      id: 'chem-x22-flip-ph',
      name: '翻转卡 · 为什么必须测 pH',
      x: 570,
      y: 670,
      width: 460,
      height: 220,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '处理废液为什么必须测 pH？',
        body: '中和废液时，\n为什么不能凭感觉加碱？\n点击翻面看答案。',
        background: C.cyanPale,
        color: C.ink,
        accent: C.cyanDeep,
      },
      back: {
        title: '达标才能排放',
        body: '加酸或碱要边加边测 pH，接近 7 才停止；过量会让废液反向变酸或变碱，同样不能排放。',
        background: C.cyanDeep,
        color: C.onDark,
        accent: C.cyanBright,
      },
    }),
  ];
  industryFlips.forEach((card) => hoverLift(card));

  const principleSpecs = [
    { key: '1', iconName: 'chartBar', title: '成本低', desc: '原料便宜，用量大时总成本可控', tone: C.amberDeep, tint: C.amberPale },
    { key: '2', iconName: 'globe', title: '来源广', desc: '容易获得、便于运输和储存', tone: C.cyanDeep, tint: C.cyanPale },
    { key: '3', iconName: 'shield', title: '产物无害', desc: '生成的盐和水不造成二次污染', tone: C.green, tint: C.greenPale },
  ] as const;
  const principlesIcon = icon({
    id: 'chem-x22-principles-icon',
    name: '选碱原则图标',
    x: 24,
    y: 16,
    width: 46,
    height: 46,
    icon: 'layers',
    color: C.cyan,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.cyanPale },
    radius: 13,
  });
  const hsPrinciple = hotspot({
    id: 'chem-x22-hs',
    name: '热点 · 选碱还要考虑什么',
    x: 660,
    y: 260,
    width: 48,
    height: 48,
    label: '选碱还要考虑什么',
    tip: '工业选碱还要考虑运输、储存与安全：熟石灰乳碱性适中、价格低，常用于处理大量酸性废水；强碱要防止腐蚀与灼伤，操作时做好防护。',
    color: C.cyan,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const principleRows = principleSpecs.map((spec, index) => {
    const rid = `chem-x22-principle-${spec.key}`;
    return group(
      [
        shape('roundRect', { id: `${rid}-bg`, name: '选碱原则底板', x: 0, y: 0, width: 692, height: 86, radius: 16, fill: { type: 'solid', color: '#F3F9FB' }, stroke: { color: C.rule, width: 1.5 } }),
        icon({ id: `${rid}-icon`, name: '选碱原则图标', x: 18, y: 20, width: 46, height: 46, icon: spec.iconName, color: spec.tone, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 13 }),
        t({ id: `${rid}-title`, name: '选碱原则标题', x: 82, y: 10, width: 400, height: 34, text: spec.title, style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
        t({ id: `${rid}-desc`, name: '选碱原则说明', x: 82, y: 46, width: 580, height: 30, text: spec.desc, style: { fontSize: 16, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ],
      { id: rid, name: `选碱原则 ${spec.key} · ${spec.title}`, x: 24, y: 96 + index * 98, width: 692, height: 86 },
    );
  });
  const rightCard = group(
    [
      extCardBg('chem-x22-right-bg', 740, 420),
      principlesIcon,
      t({ id: 'chem-x22-right-title', name: '选碱原则卡标题', x: 84, y: 16, width: 500, height: 42, text: '工业选碱三原则', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x22-right-sub', name: '选碱原则卡说明', x: 24, y: 64, width: 692, height: 28, text: '选碱不只看“能不能反应”，还要算成本、看来源、想后果。', style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ...principleRows,
      hsPrinciple,
    ],
    { id: 'chem-x22-right', name: '工业选碱三原则卡', x: 1090, y: 210, width: 740, height: 420 },
  );

  const safetyBtn = chipBtn({
    id: 'chem-x22-safety-btn',
    label: '安全操作提示',
    x: 1090,
    y: 658,
    width: 280,
    height: 54,
    icon: 'shield',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });
  const safetyCard = group(
    [
      shape('roundRect', { id: 'chem-x22-safety-bg', name: '安全操作提示底板', x: 0, y: 0, width: 740, height: 160, radius: 20, fill: { type: 'solid', color: C.amberPale }, stroke: { color: '#F0D49A', width: 1.5 }, shadow: softShadow }),
      icon({ id: 'chem-x22-safety-icon', name: '安全提示图标', x: 20, y: 18, width: 44, height: 44, icon: 'shield', color: C.amberDeep, strokeWidth: 2.1 }),
      t({ id: 'chem-x22-safety-title', name: '安全提示标题', x: 76, y: 14, width: 400, height: 36, text: '安全操作提示', style: { fontSize: 21, fontWeight: 800, color: C.amberInk, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({
        id: 'chem-x22-safety-body',
        name: '安全提示正文',
        x: 76,
        y: 54,
        width: 644,
        height: 92,
        text: '① 佩戴护目镜与手套；② 缓慢加碱并不断搅拌；③ 边加边用 pH 试纸检测；④ pH 接近 7 后停止加碱；⑤ 废液倒入指定容器，保持台面整洁。',
        style: { fontSize: 17, fontWeight: 400, color: '#5B430B', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'chem-x22-safety', name: '安全操作提示卡（初始隐藏）', x: 1090, y: 726, width: 740, height: 160, visible: false },
  );

  add(
    p,
    kicker,
    title,
    sub,
    industryTabs,
    ...industryFlips,
    rightCard,
    safetyBtn,
    safetyCard,
    prev,
    next,
    num,
    footer,
  );

  interact(safetyBtn, 'click', [act.toggle('chem-x22-safety', 'rise')]);
  clickPop(safetyBtn);
  clickPop(hsPrinciple);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [industryTabs, 'slideInLeft', 210, 600],
    [industryFlips[0], 'riseIn', 320, 520],
    [industryFlips[1], 'riseIn', 370, 520],
    [rightCard, 'slideInRight', 300, 600],
    [safetyBtn, 'zoomIn', 600, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(principlesIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页我们走进工厂与实验室。请同学们先切换左侧三个标签页：第一个是印染废水处理，酸性废水加入熟石灰乳或氢氧化钠溶液中和，边加边测 pH，调到接近 7 再排放；第二个是燃煤烟气脱硫，用石灰乳吸收烟气中的二氧化硫：Ca(OH)₂ + SO₂ = CaSO₃ + H₂O，从源头减少酸雨；第三个是实验室废液处理，中和实验后的废液要先测 pH，再逐滴加入稀酸或稀碱，中和到接近 7 后倒入指定回收容器。下方两张翻转卡告诉我们两个重要道理：处理大量废水更常用熟石灰乳，因为它便宜易得、碱性适中；中和废液必须边加边测 pH，不能凭感觉。右边是“工业选碱三原则”：成本低、来源广、产物无害。点「安全操作提示」可以展开佩戴护目镜、缓慢加碱、边加边测等五条要求。',
    goal: '了解中和反应在印染废水处理、燃煤烟气脱硫与实验室废液处理中的应用，形成工业选碱的成本、来源与环保意识。',
    points: [
      '印染废水呈酸性，可用熟石灰乳或氢氧化钠中和，pH 接近 7 才能排放。',
      '燃煤烟气中的二氧化硫可用石灰乳吸收：Ca(OH)₂ + SO₂ = CaSO₃ + H₂O。',
      '实验室废液要先测 pH，再逐滴加酸或碱中和到接近 7，倒入指定容器。',
      '工业选碱三原则：成本低、来源广、产物无害；处理过程必须边加边测 pH。',
    ],
    question: '为什么处理大量酸性废水时更常用熟石灰乳，而实验室里常备氢氧化钠溶液？',
    answer: '熟石灰乳来源广、价格低、碱性适中，适合大量处理；氢氧化钠碱性强、反应快、用量少，但成本较高且腐蚀性强，更适合实验室小量使用。',
    operation: '切换工业现场标签页查看三个场景；点击两张翻转卡查看选碱与测 pH 的技巧；点击「安全操作提示」切换隐藏的安全卡；热点可查看选碱还要考虑运输、储存与安全。',
    board: '工业中和：印染废水（熟石灰乳 / NaOH）· 烟气脱硫（石灰乳吸收 SO₂）· 实验室废液（测 pH → 中和 → 回收）',
    transition: '生活里的中和线索都找到了！最后一章，我们一起做几组分层练习，检验一下侦探实力。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 第 07 章 · 终极演练场（章节页）
function buildExtCh7Page(): Page {
  const p = page(
    'chem-page-ch7',
    '第 07 章 · 终极演练场',
    { type: 'gradient', color: C.navy, color2: '#0E2E4A', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x23',
    '23',
    'CHAPTER 07 / 终极演练场 · FINAL ARENA',
    '终极演练场：分层闯关，检验你的中和实力',
    '6 个训练项目覆盖配对、排序、填空、选择、代码预测与复盘；选好挑战路线，开始最后的演练。',
    { dark: true },
  );

  const glowA = shape('ellipse', {
    id: 'chem-x23-glow-a',
    name: '左上青色光晕',
    x: 1220,
    y: 40,
    width: 520,
    height: 520,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.1 },
  });
  const glowB = shape('ellipse', {
    id: 'chem-x23-glow-b',
    name: '右下琥珀光晕',
    x: 40,
    y: 600,
    width: 480,
    height: 480,
    fill: { type: 'solid', color: C.amber, opacity: 0.1 },
  });

  const hsRule = hotspot({
    id: 'chem-x23-hs-rule',
    name: '热点 · 训练规则',
    x: 560,
    y: 30,
    width: 48,
    height: 48,
    label: '训练规则',
    tip: '每个训练项目都有即时反馈：配对、排序、填空与选择都会计入课堂计分；代码预测与复盘诊所帮助你查漏补缺，完成后回到小结页领取徽章。',
    color: C.amber,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsAdvice = hotspot({
    id: 'chem-x23-hs-advice',
    name: '热点 · 挑战建议',
    x: 560,
    y: 220,
    width: 48,
    height: 48,
    label: '挑战建议',
    tip: '建议先完成连线配对、拖拽排序与方程式填空，再做综合选择与代码预测，最后用复盘诊所整理错题，形成自己的知识地图。',
    color: C.cyanBright,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const leftPanel = group(
    [
      extCardBg('chem-x23-left-bg', 640, 560, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      t({
        id: 'chem-x23-big',
        name: '章节大号数字 07',
        x: 24,
        y: 20,
        width: 320,
        height: 184,
        text: '07',
        style: { fontFamily: FONT_EQ, fontSize: 150, fontWeight: 800, color: '#1E5A73', align: 'left', valign: 'middle', wrap: false, lineHeight: 1.1 },
      }),
      t({
        id: 'chem-x23-bigcap',
        name: '章节英文标注',
        x: 28,
        y: 200,
        width: 420,
        height: 26,
        text: 'F I N A L  A R E N A',
        style: { fontSize: 16, fontWeight: 700, color: C.amberBright, valign: 'middle', wrap: false, letterSpacing: 4, lineHeight: 1.3 },
      }),
      group(
        [
          shape('roundRect', { id: 'chem-x23-pill-bg', name: '最终关卡徽标底板', x: 0, y: 0, width: 172, height: 40, radius: 20, fill: { type: 'solid', color: C.amber } }),
          t({ id: 'chem-x23-pill-text', name: '最终关卡徽标文字', x: 0, y: 0, width: 172, height: 40, text: '最终关卡', style: { fontSize: 18, fontWeight: 800, color: '#3A2400', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        ],
        { id: 'chem-x23-pill', name: '最终关卡徽标', x: 440, y: 32, width: 172, height: 40 },
      ),
      t({
        id: 'chem-x23-left-title',
        name: '演练场标题',
        x: 28,
        y: 252,
        width: 580,
        height: 44,
        text: '终极演练场',
        style: { fontSize: 30, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: 'chem-x23-left-body',
        name: '演练场说明',
        x: 28,
        y: 306,
        width: 584,
        height: 170,
        text: '最后一章，我们把整节课的知识装进 6 个训练项目：连线配对、拖拽排序、方程式填空、综合选择、代码预测和复盘诊所。既可以按顺序全部完成，也可以根据老师要求选择挑战项目。每完成一项，都记得回到复盘页整理错题。',
        style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: 'chem-x23-left-meta',
        name: '章节进度标注',
        x: 28,
        y: 494,
        width: 400,
        height: 32,
        text: '第 07 章 · 共 07 章',
        style: { fontSize: 18, fontWeight: 700, color: C.amberBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'chem-x23-left-meta2',
        name: '本章页数标注',
        x: 28,
        y: 530,
        width: 400,
        height: 28,
        text: '7 页 · 约 14 分钟',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hsRule,
      hsAdvice,
    ],
    { id: 'chem-x23-left', name: '终极演练场介绍卡', x: 90, y: 230, width: 640, height: 560 },
  );

  const trainingSpecs = [
    { key: '1', iconName: 'link', title: '连线配对 · 离子与用途', desc: '把物质、现象与对应的离子或原理配对', tone: C.cyanBright },
    { key: '2', iconName: 'drag', title: '拖拽排序 · 废液处理流程', desc: '按正确顺序排列废液处理的操作步骤', tone: C.amber },
    { key: '3', iconName: 'edit', title: '方程式填空挑战', desc: '补全中和反应生成物，注意配平与符号', tone: C.roseBright },
    { key: '4', iconName: 'target', title: '综合选择 · 酸碱辨析', desc: '一道易错选择题，辨析中和反应关键概念', tone: C.cyanBright },
    { key: '5', iconName: 'cpu', title: '代码预测 · pH 计算', desc: '读懂循环与条件判断，预测程序输出', tone: C.amber },
    { key: '6', iconName: 'search', title: '复盘诊所 · 知识地图', desc: '四个易错误区 + 通关自检，整理知识地图', tone: C.roseBright },
  ] as const;

  const trainingCards = trainingSpecs.map((spec, index) => {
    const id = `chem-x23-train-${spec.key}`;
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '训练项目底板',
          x: 0,
          y: 0,
          width: 480,
          height: 154,
          radius: 22,
          fill: { type: 'linear', color: '#15344F', color2: '#0F2639', angle: 150, opacity: 1 },
          stroke: { color: '#2E5878', width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `${id}-icon`,
          name: '训练项目图标',
          x: 20,
          y: 18,
          width: 46,
          height: 46,
          icon: spec.iconName,
          color: spec.tone,
          strokeWidth: 2.1,
          background: { type: 'solid', color: '#1C415C' },
          radius: 13,
        }),
        t({
          id: `${id}-num`,
          name: '训练项目序号',
          x: 400,
          y: 20,
          width: 56,
          height: 30,
          text: `0${spec.key}`,
          style: { fontFamily: FONT_EQ, fontSize: 18, fontWeight: 700, color: spec.tone, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '训练项目标题',
          x: 78,
          y: 18,
          width: 320,
          height: 38,
          text: spec.title,
          style: { fontSize: 20, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${id}-desc`,
          name: '训练项目说明',
          x: 20,
          y: 76,
          width: 440,
          height: 64,
          text: spec.desc,
          style: { fontSize: 15.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
        }),
      ],
      {
        id,
        name: `训练项目 ${spec.key} · ${spec.title}`,
        x: 790 + (index % 2) * 510,
        y: 250 + Math.floor(index / 2) * 174,
        width: 480,
        height: 154,
      },
    );
  });

  const routeCard = group(
    [
      shape('roundRect', { id: 'chem-x23-route-bg', name: '训练路线底板', x: 0, y: 0, width: 1740, height: 54, radius: 27, fill: { type: 'solid', color: '#12344E' }, stroke: { color: '#2E5878', width: 1.5 } }),
      icon({ id: 'chem-x23-route-icon', name: '路线图标', x: 18, y: 13, width: 28, height: 28, icon: 'list', color: C.amberBright, strokeWidth: 2.3 }),
      t({
        id: 'chem-x23-route-text',
        name: '训练路线文字',
        x: 58,
        y: 0,
        width: 1656,
        height: 54,
        text: '训练路线：连线配对 → 废液处理排序 → 方程式填空 → 综合选择 → 代码预测 → 复盘诊所',
        style: { fontSize: 19, fontWeight: 600, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: 'chem-x23-route', name: '训练路线（初始隐藏）', x: 90, y: 790, width: 1740, height: 54, visible: false },
  );

  const routeBtn = chipBtn({
    id: 'chem-x23-route-btn',
    label: '查看训练路线',
    x: 90,
    y: 862,
    width: 250,
    height: 54,
    icon: 'list',
    tone: 'dark',
    fontSize: 19,
    radius: 27,
  });
  const badgeBtn = chipBtn({
    id: 'chem-x23-badge-btn',
    label: '点亮通关徽章',
    x: 360,
    y: 862,
    width: 250,
    height: 54,
    icon: 'trophy',
    tone: 'amber',
    fontSize: 19,
    radius: 27,
  });
  const startBtn = chipBtn({
    id: 'chem-x23-start-btn',
    label: '开始演练',
    x: 1590,
    y: 862,
    width: 240,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'cyan',
    fontSize: 19,
    radius: 27,
  });
  const badgeBanner = extBanner({
    id: 'chem-x23-badge',
    name: '通关徽章横幅（初始隐藏）',
    x: 640,
    y: 862,
    width: 620,
    height: 54,
    bg: '#134E3A',
    border: '#3FCB92',
    icon: 'check',
    iconColor: '#6FE6B4',
    text: '通关徽章已点亮：中和演练达人',
    textColor: '#D9FFEF',
    fontSize: 19,
  });
  const spark = effect({
    id: 'chem-x23-spark',
    name: '通关徽章星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.amberBright, C.cyanBright, C.roseBright, '#6FE6B4', '#FFFFFF'],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    leftPanel,
    ...trainingCards,
    routeCard,
    routeBtn,
    badgeBtn,
    badgeBanner,
    startBtn,
    spark,
    prev,
    next,
    num,
    footer,
  );

  interact(routeBtn, 'click', [act.toggle('chem-x23-route', 'rise')]);
  interact(badgeBtn, 'click', [
    act.show('chem-x23-badge', 'pop'),
    act.show('chem-x23-spark', 'none'),
    act.audio('chem-chime-success', false),
  ]);
  interact(startBtn, 'click', [act.goto('chem-page-match')]);
  clickPop(routeBtn);
  clickPop(badgeBtn);
  clickPop(startBtn);
  clickPop(hsRule);
  clickPop(hsAdvice);
  trainingCards.forEach((card) => hoverLift(card));

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 80, 580],
    [sub, 'fadeIn', 160, 460],
    [leftPanel, 'slideInLeft', 230, 600],
    [trainingCards[0], 'riseIn', 340, 500],
    [trainingCards[1], 'riseIn', 390, 500],
    [trainingCards[2], 'riseIn', 440, 500],
    [trainingCards[3], 'riseIn', 490, 500],
    [trainingCards[4], 'riseIn', 540, 500],
    [trainingCards[5], 'riseIn', 590, 500],
    [routeBtn, 'zoomIn', 670, 460],
    [badgeBtn, 'zoomIn', 710, 460],
    [startBtn, 'zoomIn', 760, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(glowA, 'pulseLoop', 0, 3400);
  startLoop(glowB, 'pulseLoop', 0, 3800);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到最后一章「终极演练场」。请看左侧的介绍卡：这一章有六个训练项目，按顺序分别是连线配对、拖拽排序、方程式填空、综合选择、代码预测和复盘诊所。每个项目都有不同的互动方式：配对和排序要动手操作，填空要写出正确的化学式，选择题要辨析易错概念，代码预测要读懂循环和条件判断，最后的复盘诊所帮你整理四个易错误区。点击「查看训练路线」可以对照完整顺序；点击「点亮通关徽章」可以点亮演练达人徽章；点击「开始演练」直接进入第一项连线配对。左边的两个热点还能看到训练规则和挑战建议。',
    goal: '以章节过场页介绍第 07 章「终极演练场」的六个训练项目与训练路线，帮助学生做好分层挑战的准备。',
    points: [
      '第 07 章共 7 页：本章导览 + 连线配对、拖拽排序、方程式填空、综合选择、代码预测、复盘诊所。',
      '训练路线：连线配对 → 废液处理排序 → 方程式填空 → 综合选择 → 代码预测 → 复盘诊所。',
      '各训练项目分别对应离子符号、实验流程、方程式书写、概念辨析、计算思维与错题整理。',
      '点击热点可查看训练规则与挑战建议。',
    ],
    question: '六个训练项目里，你最想先挑战哪一个？它考察的是哪一项能力？',
    answer: '例如先挑战连线配对，它考察离子符号与中和反应原理的对应关系；也可以先做方程式填空，检验书写与配平能力。',
    operation: '点击「查看训练路线」切换隐藏的路线条；点击「点亮通关徽章」显示徽章并播放星光特效与通关提示音；点击「开始演练」跳转到连线配对页；两个热点可查看训练规则与挑战建议。',
    board: '第 07 章 终极演练场：配对 → 排序 → 填空 → 选择 → 代码预测 → 复盘诊所',
    transition: '那就从第一项开始——连线配对，把离子和它们的用途一一对应起来。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 连线配对 · 离子与用途
function buildExtMatchPage(): Page {
  const p = page(
    'chem-page-match',
    '连线配对 · 离子与用途',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x24',
    '24',
    '23 / 终极演练场 · 连线配对',
    '连线配对：离子与用途一一对应',
    '先点击左侧概念，再点击右侧对应的离子或原理完成配对；全部连对即可过关。',
  );

  const matchNode = matching({
    id: 'chem-x24-match',
    name: '离子与用途连线配对',
    x: 90,
    y: 210,
    width: 900,
    height: 630,
    prompt: '连线配对：把物质、现象与对应的离子或原理连起来',
    leftTitle: '物质 / 现象',
    rightTitle: '离子 / 原理',
    pairs: [
      { id: 'chem-x24-pair-1', left: '盐酸中的酸根离子', right: 'Cl⁻' },
      { id: 'chem-x24-pair-2', left: '氢氧化钠中的氢氧根离子', right: 'OH⁻' },
      { id: 'chem-x24-pair-3', left: '中和反应中结合成水的两种离子', right: 'H⁺ 与 OH⁻' },
      { id: 'chem-x24-pair-4', left: '食盐水中的阳离子', right: 'Na⁺' },
      { id: 'chem-x24-pair-5', left: '碳酸钠溶液中的阴离子', right: 'CO₃²⁻' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'chem_match2',
    explanation: '盐酸中的酸根离子是 Cl⁻；NaOH 中的氢氧根离子是 OH⁻；中和反应的实质是 H⁺ 与 OH⁻ 结合生成 H₂O；食盐水中的阳离子是 Na⁺；碳酸钠溶液中的阴离子是 CO₃²⁻。',
    correctText: '中和配对全对！离子符号记得很牢。',
    wrongText: '有配对不正确，再想一想每个物质的组成和离子的符号。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.cyanPale,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.cyan,
      fontSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const ionSpecs = [
    { key: 'h', ion: 'H⁺', name: '氢离子', desc: '酸的特征离子', bg: C.amberPale, color: C.amberDeep },
    { key: 'oh', ion: 'OH⁻', name: '氢氧根离子', desc: '碱的特征离子', bg: C.cyanPale, color: C.cyanDeep },
    { key: 'na', ion: 'Na⁺', name: '钠离子', desc: '常见阳离子', bg: C.rosePale, color: C.rose },
    { key: 'cl', ion: 'Cl⁻', name: '氯离子', desc: '常见阴离子', bg: C.greenPale, color: C.green },
  ] as const;
  const ionCard = group(
    [
      extCardBg('chem-x24-ion-bg', 820, 300),
      icon({
        id: 'chem-x24-ion-icon',
        name: '离子档案图标',
        x: 24,
        y: 16,
        width: 46,
        height: 46,
        icon: 'search',
        color: C.cyan,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.cyanPale },
        radius: 13,
      }),
      t({ id: 'chem-x24-ion-title', name: '离子小档案标题', x: 84, y: 16, width: 420, height: 42, text: '离子小档案', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x24-ion-sub', name: '离子小档案说明', x: 520, y: 22, width: 276, height: 32, text: '记住符号与名称的对应', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ...ionSpecs.map((spec, index) => {
        const iid = `chem-x24-ion-${spec.key}`;
        return group(
          [
            shape('roundRect', { id: `${iid}-bg`, name: '离子卡片底板', x: 0, y: 0, width: 380, height: 78, radius: 16, fill: { type: 'solid', color: spec.bg }, stroke: { color: C.rule, width: 1.5 } }),
            t({ id: `${iid}-symbol`, name: '离子符号', x: 16, y: 8, width: 116, height: 62, text: spec.ion, style: { fontFamily: FONT_EQ, fontSize: 30, fontWeight: 800, color: spec.color, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
            t({ id: `${iid}-name`, name: '离子名称', x: 138, y: 10, width: 230, height: 32, text: spec.name, style: { fontSize: 18, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
            t({ id: `${iid}-desc`, name: '离子说明', x: 138, y: 42, width: 230, height: 28, text: spec.desc, style: { fontSize: 14.5, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
          ],
          { id: iid, name: `离子卡 ${spec.ion}`, x: 24 + (index % 2) * 392, y: 84 + Math.floor(index / 2) * 94, width: 380, height: 78 },
        );
      }),
      hotspot({
        id: 'chem-x24-hs',
        name: '热点 · 离子符号书写',
        x: 744,
        y: 20,
        width: 48,
        height: 48,
        label: '离子符号怎么写',
        tip: '书写离子符号时，在元素符号右上角标注电荷数与正负号：如 H⁺、OH⁻、Na⁺、Cl⁻、CO₃²⁻；电荷数为 1 时省略数字。',
        color: C.cyan,
        labelColor: C.ink,
        labelPosition: 'bottom',
        pulse: true,
        tipWidth: 300,
      }),
    ],
    { id: 'chem-x24-ion', name: '离子小档案卡片', x: 1010, y: 210, width: 820, height: 300 },
  );

  const matchFlips = [
    flip({
      id: 'chem-x24-flip-spectator',
      name: '翻转卡 · 旁观离子',
      x: 1010,
      y: 530,
      width: 400,
      height: 230,
      radius: 22,
      titleSize: 23,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '为什么 Na⁺ 和 Cl⁻ 不参与反应？',
        body: 'NaOH 与 HCl 反应时，\nNa⁺ 和 Cl⁻ 去了哪里？\n点击翻面看答案。',
        background: C.amberPale,
        color: C.ink,
        accent: C.amberDeep,
      },
      back: {
        title: '它们是旁观离子',
        body: 'Na⁺、Cl⁻ 在反应前后都留在溶液中，没有真正参加反应；真正结合成水的是 H⁺ 与 OH⁻。',
        background: C.amberInk,
        color: C.onDark,
        accent: C.amberBright,
      },
    }),
    flip({
      id: 'chem-x24-flip-ioneq',
      name: '翻转卡 · 离子方程式怎么写',
      x: 1430,
      y: 530,
      width: 400,
      height: 230,
      radius: 22,
      titleSize: 23,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '离子方程式怎么写？',
        body: '中和反应的离子方程式\n为什么只写 H⁺ + OH⁻？\n点击翻面看答案。',
        background: C.cyanPale,
        color: C.ink,
        accent: C.cyanDeep,
      },
      back: {
        title: '只写实际参加反应的离子',
        body: '离子方程式只保留实际参加反应的离子：H⁺ + OH⁻ = H₂O；旁观离子 Na⁺、Cl⁻ 不写入。',
        background: C.cyanDeep,
        color: C.onDark,
        accent: C.cyanBright,
      },
    }),
  ];
  matchFlips.forEach((card) => hoverLift(card));

  const hintBtn = chipBtn({
    id: 'chem-x24-hint-btn',
    label: '配对提示',
    x: 1010,
    y: 852,
    width: 240,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const hintBanner = extBanner({
    id: 'chem-x24-hint',
    name: '配对提示横幅（初始隐藏）',
    x: 1270,
    y: 852,
    width: 560,
    height: 54,
    bg: C.cyanPale,
    border: C.cyanLine,
    icon: 'lightbulb',
    iconColor: C.cyanDeep,
    text: '提示：H⁺ 来自酸，OH⁻ 来自碱，二者结合生成 H₂O。',
    textColor: C.cyanDark,
    fontSize: 17.5,
  });
  const matchNote = t({
    id: 'chem-x24-note',
    name: '配对操作说明',
    x: 1010,
    y: 782,
    width: 820,
    height: 56,
    text: '操作说明：先点击左侧的“物质 / 现象”，再点击右侧的“离子 / 原理”；配对错误会给出提示，可以重新选择。',
    style: { fontSize: 16.5, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true },
  });

  add(
    p,
    kicker,
    title,
    sub,
    matchNode,
    ionCard,
    ...matchFlips,
    matchNote,
    hintBtn,
    hintBanner,
    prev,
    next,
    num,
    footer,
  );

  interact(hintBtn, 'click', [act.toggle('chem-x24-hint', 'rise')]);
  clickPop(hintBtn);
  clickPop((ionCard.children as SceneNode[]).find((child) => child.type === 'hotspot') as SceneNode);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [matchNode, 'zoomIn', 210, 640],
    [ionCard, 'slideInRight', 310, 600],
    [matchFlips[0], 'riseIn', 420, 520],
    [matchFlips[1], 'riseIn', 470, 520],
    [matchNote, 'fadeIn', 580, 440],
    [hintBtn, 'zoomIn', 620, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '进入终极演练第一项：连线配对。左侧有五条“物质或现象”，右侧有五个“离子或原理”。请同学们依次点击配对：盐酸中的酸根离子是 Cl⁻；氢氧化钠中的氢氧根离子是 OH⁻；中和反应中结合成水的两种离子是 H⁺ 与 OH⁻；食盐水中的阳离子是 Na⁺；碳酸钠溶液中的阴离子是 CO₃²⁻。配对正确会显示绿色连线和反馈，配错会提示再想一想，可以重新选择。右上方“离子小档案”可以随时查看四种常见离子；两张翻转卡分别解释了为什么 Na⁺、Cl⁻ 是旁观离子，以及离子方程式为什么只写 H⁺ + OH⁻ = H₂O。想不起来时，可以点「配对提示」查看一句提示。',
    goal: '通过连线配对练习，巩固常见离子的符号与名称，并理解中和反应中 H⁺ 与 OH⁻ 结合生成水的实质。',
    points: [
      '盐酸中的酸根离子是 Cl⁻，氢氧化钠中的氢氧根离子是 OH⁻。',
      '中和反应的实质：H⁺ + OH⁻ = H₂O；Na⁺、Cl⁻ 是旁观离子，反应前后留在溶液中。',
      '食盐水中的阳离子是 Na⁺；碳酸钠溶液中的阴离子是 CO₃²⁻。',
      '离子方程式只写实际参加反应的离子，旁观离子不写入。',
    ],
    question: '为什么中和反应的离子方程式总是 H⁺ + OH⁻ = H₂O，而不是把 Na⁺、Cl⁻ 也写进去？',
    answer: '因为 Na⁺ 和 Cl⁻ 在反应前后没有发生变化，是旁观离子；实际参加反应的是 H⁺ 与 OH⁻，它们结合生成水分子，所以离子方程式只写 H⁺ + OH⁻ = H₂O。',
    operation: '左侧概念与右侧选项通过点击配对，结果写入变量 chem_match2 并计入判题；右上离子小档案可查看常见离子，热点可展开离子符号的书写规则；两张翻转卡点击翻面；「配对提示」切换隐藏提示条。',
    board: '离子：H⁺ 氢离子 · OH⁻ 氢氧根离子 · Na⁺ 钠离子 · Cl⁻ 氯离子 · CO₃²⁻ 碳酸根离子　｜　H⁺ + OH⁻ = H₂O',
    transition: '离子配对完成！下一项是拖拽排序，把实验室废液处理的步骤按正确顺序排好。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 拖拽排序 · 废液处理流程
function buildExtSortPage(): Page {
  const p = page(
    'chem-page-sort',
    '拖拽排序 · 废液处理流程',
    { type: 'gradient', color: '#F5FAFD', color2: '#E4F1F6', angle: 158 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x25',
    '25',
    '24 / 终极演练场 · 拖拽排序',
    '拖拽排序：中和实验后的废液处理流程',
    '按正确顺序排列六个操作步骤；排好后点击检查，再完成一道废液处理判断选择题。',
  );

  const sortNode = sortable({
    id: 'chem-x25-sort',
    name: '废液处理步骤拖拽排序',
    x: 90,
    y: 210,
    width: 900,
    height: 620,
    prompt: '拖拽排序：把中和实验后的废液处理步骤按正确顺序排好。',
    items: [
      { id: 'chem-x25-sort-1', text: '检测废液 pH，记录初始值' },
      { id: 'chem-x25-sort-2', text: '根据 pH 判断废液显酸性还是碱性' },
      { id: 'chem-x25-sort-3', text: '向废液中逐滴加入稀碱液或稀酸液并搅拌' },
      { id: 'chem-x25-sort-4', text: '边加边测 pH，直到接近 7' },
      { id: 'chem-x25-sort-5', text: '把中和后的废液倒入指定回收容器' },
      { id: 'chem-x25-sort-6', text: '清洗仪器，整理实验台' },
    ],
    correctOrder: ['chem-x25-sort-1', 'chem-x25-sort-2', 'chem-x25-sort-3', 'chem-x25-sort-4', 'chem-x25-sort-5', 'chem-x25-sort-6'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'chem_sort2',
    explanation: '正确顺序：检测废液 pH → 判断酸碱性 → 逐滴加入稀碱液或稀酸液并搅拌 → 边加边测 pH 直到接近 7 → 倒入指定回收容器 → 清洗仪器整理实验台。核心原则是“先测、再中和、边加边测、达标回收”。',
    correctText: '排序正确！废液处理流程一步不差。',
    wrongText: '顺序还不对，想想哪一步应该最先做，哪一步用来确认达标。',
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
      fontSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const sortQuiz = quiz({
    id: 'chem-x25-quiz',
    name: '废液处理判断选择题',
    x: 1010,
    y: 210,
    width: 820,
    height: 350,
    prefix: '废液处理判断',
    question: '关于中和实验废液的处理，下列说法正确的是？',
    options: [
      { id: 'chem-x25-opt-a', text: '中和后的废液可以直接倒入下水道', correct: false },
      { id: 'chem-x25-opt-b', text: '应边加中和剂边用 pH 试纸检测，接近 7 后再排放', correct: true },
      { id: 'chem-x25-opt-c', text: '废液量少就可以随意混合', correct: false },
      { id: 'chem-x25-opt-d', text: '只用紫色石蕊就能测出废液的精确 pH', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_sort_quiz',
    explanation: '处理废液时，应先测 pH，再逐滴加入稀酸或稀碱，边加边用 pH 试纸检测，接近 7 时停止并倒入指定回收容器；紫色石蕊只能判断酸碱性，不能测出具体 pH 值。',
    correctText: '回答正确！边加边测 pH 是处理废液的关键。',
    wrongText: '再想一想：废液能直接倒下水道吗？石蕊能读出具体 pH 吗？',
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
      fontSize: 16.5,
      questionSize: 21,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const safeCard = group(
    [
      extCardBg('chem-x25-safe-bg', 820, 250),
      icon({ id: 'chem-x25-safe-icon', name: '安全处理图标', x: 24, y: 16, width: 46, height: 46, icon: 'shield', color: C.amberDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.amberPale }, radius: 13 }),
      t({ id: 'chem-x25-safe-title', name: '安全处理标题', x: 84, y: 16, width: 420, height: 42, text: '安全处理三不要', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({
        id: 'chem-x25-safe-body',
        name: '安全处理正文',
        x: 28,
        y: 78,
        width: 744,
        height: 140,
        text: '① 不要直接把废液倒入下水道；\n② 不要把未知废液随意混合；\n③ 不要用手直接接触废液，操作时佩戴护目镜与手套。',
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.95, wrap: true },
      }),
      hotspot({
        id: 'chem-x25-hs',
        name: '热点 · 中和废液要点',
        x: 744,
        y: 20,
        width: 48,
        height: 48,
        label: '中和废液要点',
        tip: '中和废液时先测 pH，再逐滴加入稀酸或稀碱，边加边测，接近 7 时停止；处理后的废液倒入指定回收容器，不能直接排入下水道。',
        color: C.amber,
        labelColor: C.ink,
        labelPosition: 'bottom',
        pulse: true,
        tipWidth: 300,
      }),
    ],
    { id: 'chem-x25-safe', name: '安全处理三不要卡片', x: 1010, y: 580, width: 820, height: 250 },
  );

  const hintBtn = chipBtn({
    id: 'chem-x25-hint-btn',
    label: '排序口诀',
    x: 90,
    y: 850,
    width: 260,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const hintBanner = extBanner({
    id: 'chem-x25-hint',
    name: '排序口诀横幅（初始隐藏）',
    x: 370,
    y: 850,
    width: 620,
    height: 54,
    bg: C.cyanPale,
    border: C.cyanLine,
    icon: 'lightbulb',
    iconColor: C.cyanDeep,
    text: '口诀：先测 pH 判断，再逐滴中和，边加边测，达标回收。',
    textColor: C.cyanDark,
    fontSize: 18,
  });

  add(p, kicker, title, sub, sortNode, sortQuiz, safeCard, hintBtn, hintBanner, prev, next, num, footer);

  interact(hintBtn, 'click', [act.toggle('chem-x25-hint', 'rise')]);
  clickPop(hintBtn);
  clickPop((safeCard.children as SceneNode[]).find((child) => child.type === 'hotspot') as SceneNode);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [sortNode, 'slideInLeft', 210, 600],
    [sortQuiz, 'riseIn', 330, 560],
    [safeCard, 'slideInRight', 450, 600],
    [hintBtn, 'zoomIn', 620, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '终极演练第二项：拖拽排序。请一位同学上台，把左侧六个步骤按正确顺序排好：第一步检测废液 pH 并记录；第二步根据 pH 判断废液显酸性还是碱性；第三步向废液中逐滴加入稀碱液或稀酸液并搅拌；第四步边加边测 pH，直到接近 7；第五步把中和后的废液倒入指定回收容器；第六步清洗仪器、整理实验台。排好后点击检查，系统会反馈是否正确。接着完成右侧选择题：关于废液处理，正确的是 B——应边加中和剂边用 pH 试纸检测，接近 7 后再排放；直接倒入下水道、随意混合都是错误的，石蕊也只能判断酸碱性，不能测出具体 pH。右下方的“安全处理三不要”请一起读一遍，点热点还能复习中和废液要点。',
    goal: '通过拖拽排序与选择题，掌握中和实验废液处理的规范流程与安全要求。',
    points: [
      '废液处理顺序：测 pH → 判断酸碱性 → 逐滴中和并搅拌 → 边加边测到接近 7 → 倒入回收容器 → 清洗整理。',
      '处理废液必须边加边测 pH，接近 7 时停止，不能凭感觉加酸或碱。',
      '废液不能直接倒入下水道，不能随意混合未知废液，操作时佩戴护目镜与手套。',
      '紫色石蕊只能判断酸碱性，不能测出具体 pH 值。',
    ],
    question: '为什么废液处理要“边加边测 pH”，而不是一次性把碱全部倒进去？',
    answer: '一次性加太多碱可能让废液从酸性变成碱性，同样不达标；边加边测可以及时判断中和程度，pH 接近 7 时立即停止，避免过量。',
    operation: '拖拽排序后点击检查，结果写入变量 chem_sort2 并计入判题；选择题写入 chem_sort_quiz；「排序口诀」切换隐藏提示条；「安全处理三不要」卡片上的热点可查看中和废液要点。',
    board: '废液处理流程：测 pH → 判断酸碱性 → 逐滴中和 → 边加边测到 7 → 回收 → 整理',
    transition: '流程排得清清楚楚！接下来挑战方程式填空，把中和反应的生成物写完整。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 方程式填空挑战
function buildExtBlankPage(): Page {
  const p = page(
    'chem-page-blank',
    '方程式填空挑战',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x26',
    '26',
    '25 / 终极演练场 · 方程式填空',
    '方程式填空挑战：补全中和反应的生成物',
    '补全四个中和反应的生成物，注意配平与符号；切换“书写三步法”标签，再翻看两张易错卡。',
  );

  const blankNode = fillBlank({
    id: 'chem-x26-fill',
    name: '中和反应生成物填空',
    x: 90,
    y: 210,
    width: 900,
    height: 620,
    prefix: '方程式书写 · 填空',
    question: '补全下列中和反应的生成物：',
    blanks: [
      { id: 'chem-x26-blank-1', label: '① Mg(OH)₂ + 2HCl = MgCl₂ + ____', placeholder: '如：2H₂O', answers: ['2H₂O', '2H2O', '2h2o', '2h₂o'], width: 150 },
      { id: 'chem-x26-blank-2', label: '② NaOH + HNO₃ = ____ + H₂O', placeholder: '如：NaNO₃', answers: ['NaNO₃', 'NaNO3', 'nano3', 'nano₃'], width: 170 },
      { id: 'chem-x26-blank-3', label: '③ Ca(OH)₂ + H₂SO₄ = ____ + 2H₂O', placeholder: '如：CaSO₄', answers: ['CaSO₄', 'CaSO4', 'caso4', 'caso₄'], width: 170 },
      { id: 'chem-x26-blank-4', label: '④ 2NaOH + H₂SO₄ = Na₂SO₄ + ____', placeholder: '如：2H₂O', answers: ['2H₂O', '2H2O', '2h2o', '2h₂o'], width: 150 },
    ],
    explanation: '中和反应的通式：酸 + 碱 → 盐 + 水。① Mg(OH)₂ + 2HCl = MgCl₂ + 2H₂O；② NaOH + HNO₃ = NaNO₃ + H₂O；③ Ca(OH)₂ + H₂SO₄ = CaSO₄ + 2H₂O；④ 2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O。',
    correctText: '全部填对！方程式书写很规范。',
    wrongText: '还有空没填对，检查生成物化学式与配平系数。',
    variableName: 'chem_blank2',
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
      fontSize: 18,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const stepsTabs = tabs({
    id: 'chem-x26-tabs',
    name: '方程式书写三步法标签页',
    x: 1010,
    y: 210,
    width: 820,
    height: 330,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'chem-x26-tab-write',
        label: '写',
        title: '第一步：写',
        body: '写出反应物和生成物的化学式：酸 + 碱 → 盐 + 水。\n注意化学式书写正确：如 Mg(OH)₂、NaNO₃、CaSO₄，下标不能写错。',
        icon: 'edit',
      },
      {
        id: 'chem-x26-tab-balance',
        label: '配',
        title: '第二步：配',
        body: '配平：让反应前后每种原子的个数相等。\n系数为 1 时通常省略，但配平检查时不能忘记它；生成多个水分子时写 2H₂O。',
        icon: 'layers',
      },
      {
        id: 'chem-x26-tab-check',
        label: '查',
        title: '第三步：查',
        body: '检查：原子种类和个数守恒，反应条件与沉淀、气体符号按题目要求标注；中和反应通常生成可溶性盐和水，一般不标 ↓ 或 ↑。',
        icon: 'check',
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
      fontSize: 18,
      titleSize: 24,
      tabSize: 19,
    },
    shadow: cardShadow,
  });

  const blankFlips = [
    flip({
      id: 'chem-x26-flip-2h2o',
      name: '翻转卡 · 为什么写 2H₂O',
      x: 1010,
      y: 560,
      width: 400,
      height: 230,
      radius: 22,
      titleSize: 23,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '为什么是 2H₂O？',
        body: 'Mg(OH)₂ 与 HCl 反应，\n生成的水为什么要写 2H₂O？\n点击翻面看答案。',
        background: C.cyanPale,
        color: C.ink,
        accent: C.cyanDeep,
      },
      back: {
        title: '氢原子要守恒',
        body: '1 个 Mg(OH)₂ 含 2 个 OH，需要 2 个 HCl 提供 2 个 H，生成 2 个 H₂O；如果把系数写成 1，氢原子就不守恒了。',
        background: C.cyanDeep,
        color: C.onDark,
        accent: C.cyanBright,
      },
    }),
    flip({
      id: 'chem-x26-flip-symbol',
      name: '翻转卡 · 沉淀与气体符号',
      x: 1430,
      y: 560,
      width: 400,
      height: 230,
      radius: 22,
      titleSize: 23,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '沉淀、气体符号要标吗？',
        body: '中和反应生成盐和水，\n什么时候才需要标 ↓ 或 ↑？\n点击翻面看答案。',
        background: C.amberPale,
        color: C.ink,
        accent: C.amberDeep,
      },
      back: {
        title: '按生成物状态来标',
        body: '中和反应通常生成可溶性盐和水，一般不标 ↓、↑；若生成物中有不溶于水的物质标 ↓，有气体生成标 ↑。',
        background: C.amberInk,
        color: C.onDark,
        accent: C.amberBright,
      },
    }),
  ];
  blankFlips.forEach((card) => hoverLift(card));

  const hintBtn = chipBtn({
    id: 'chem-x26-hint-btn',
    label: '书写口诀',
    x: 1010,
    y: 816,
    width: 260,
    height: 54,
    icon: 'lightbulb',
    tone: 'plain',
    fontSize: 19,
    radius: 27,
  });
  const hintBanner = extBanner({
    id: 'chem-x26-hint',
    name: '书写口诀横幅（初始隐藏）',
    x: 1290,
    y: 816,
    width: 540,
    height: 54,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'lightbulb',
    iconColor: C.amberDeep,
    text: '口诀：写、配、查——先写化学式，再配平，最后查守恒。',
    textColor: C.amberInk,
    fontSize: 17.5,
  });

  add(p, kicker, title, sub, blankNode, stepsTabs, ...blankFlips, hintBtn, hintBanner, prev, next, num, footer);

  interact(hintBtn, 'click', [act.toggle('chem-x26-hint', 'rise')]);
  clickPop(hintBtn);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [blankNode, 'slideInLeft', 210, 600],
    [stepsTabs, 'slideInRight', 330, 600],
    [blankFlips[0], 'riseIn', 460, 520],
    [blankFlips[1], 'riseIn', 510, 520],
    [hintBtn, 'zoomIn', 620, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '终极演练第三项：方程式填空挑战。请同学们在左侧四个空里填写生成物。第一题：Mg(OH)₂ + 2HCl = MgCl₂ + ____，答案填 2H₂O；第二题：NaOH + HNO₃ = ____ + H₂O，答案填 NaNO₃；第三题：Ca(OH)₂ + H₂SO₄ = ____ + 2H₂O，答案填 CaSO₄；第四题：2NaOH + H₂SO₄ = Na₂SO₄ + ____，答案填 2H₂O。填完后点击检查，系统会告诉你哪些空没填对。右侧三个标签总结了“写、配、查”三步法：先写对化学式，再配平让原子守恒，最后检查符号与状态。下面两张翻转卡分别解释了为什么 Mg(OH)₂ 与 HCl 反应要写 2H₂O，以及中和反应一般不需要标沉淀、气体符号。点「书写口诀」还能展开一句速记口诀。',
    goal: '通过填空训练规范书写中和反应的化学方程式，掌握“写、配、查”三步法与配平思路。',
    points: [
      '① Mg(OH)₂ + 2HCl = MgCl₂ + 2H₂O；② NaOH + HNO₃ = NaNO₃ + H₂O。',
      '③ Ca(OH)₂ + H₂SO₄ = CaSO₄ + 2H₂O；④ 2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O。',
      '书写三步法：写（化学式）→ 配（原子守恒）→ 查（条件与符号）。',
      '中和反应通常生成可溶性盐和水，一般不标 ↓ 或 ↑；Mg(OH)₂ 有两个 OH，所以生成 2H₂O。',
    ],
    question: '为什么 Mg(OH)₂ 与 HCl 反应生成的水要写成 2H₂O，而不是 H₂O？',
    answer: '1 个 Mg(OH)₂ 含有 2 个 OH，需要 2 个 HCl 提供 2 个 H 才能完全结合成水，因此生成 2 个 H₂O，写 2H₂O 才满足氢原子守恒。',
    operation: '在四个输入框中填写生成物后提交，判题结果写入变量 chem_blank2 并计分；切换“写 / 配 / 查”三个标签查看书写三步法；点击两张翻转卡查看 2H₂O 与沉淀气体符号的易错说明；「书写口诀」切换隐藏口诀条。',
    board: '写 → 配 → 查　｜　Mg(OH)₂ + 2HCl = MgCl₂ + 2H₂O',
    transition: '方程式写得越来越规范了！下一项用一道综合选择题，辨析中和反应的关键概念。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 综合选择 · 酸碱辨析
function buildExtBossPage(): Page {
  const p = page(
    'chem-page-boss',
    '综合选择 · 酸碱辨析',
    { type: 'gradient', color: '#F6FBFD', color2: '#E5F4F8', angle: 158 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x27',
    '27',
    '26 / 终极演练场 · 综合选择',
    '综合选择：一道题辨析中和反应的关键概念',
    '先限时独立作答，再对照两张翻转卡与解题三步法，把每个选项都弄明白。',
  );

  const bossQuiz = quiz({
    id: 'chem-x27-quiz',
    name: '中和反应综合辨析选择题',
    x: 90,
    y: 210,
    width: 1000,
    height: 640,
    prefix: '综合选择 · 酸碱辨析',
    question: '向盛有 10 mL 氢氧化钠溶液的烧杯中逐滴加入稀盐酸，下列说法正确的是？',
    options: [
      { id: 'chem-x27-opt-a', text: '滴加过程中溶液温度明显降低', correct: false },
      { id: 'chem-x27-opt-b', text: '滴入酚酞后溶液变红，恰好反应时红色恰好褪去', correct: true },
      { id: 'chem-x27-opt-c', text: '反应后溶液中只含有 NaCl 一种粒子', correct: false },
      { id: 'chem-x27-opt-d', text: '若盐酸过量，滴入紫色石蕊试液会变蓝', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'chem_boss_quiz',
    explanation: '中和反应放热，温度应升高而不是降低；恰好反应时酚酞由红色恰好褪为无色；反应后的溶液中除 Na⁺、Cl⁻ 外还有水分子；盐酸过量时溶液显酸性，紫色石蕊变红而不是变蓝。',
    correctText: '回答正确！你抓住了“恰好反应红色恰好褪去”这个关键现象。',
    wrongText: '再想一想：中和反应是放热还是吸热？过量盐酸显什么性？',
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
      fontSize: 20,
      questionSize: 25,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const bossTimer = timer({
    id: 'chem-x27-timer',
    name: '60 秒综合选择倒计时',
    x: 1110,
    y: 210,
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
  const timerTitle = t({
    id: 'chem-x27-timer-title',
    name: '限时作答标题',
    x: 1390,
    y: 216,
    width: 440,
    height: 40,
    text: '限时 60 秒',
    style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const timerNote = t({
    id: 'chem-x27-timer-note',
    name: '限时作答说明',
    x: 1390,
    y: 262,
    width: 440,
    height: 86,
    text: '先读题圈关键词，再逐项排除；时间到后停笔，对照解析与翻转卡自查。',
    style: { fontSize: 17, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const bossFlips = [
    flip({
      id: 'chem-x27-flip-heat',
      name: '翻转卡 · 中和反应放热',
      x: 1110,
      y: 380,
      width: 350,
      height: 240,
      radius: 22,
      titleSize: 22,
      bodySize: 16.5,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '温度为什么会升高？',
        body: '中和反应过程中，\n溶液温度会升高还是降低？\n点击翻面看答案。',
        background: C.amberPale,
        color: C.ink,
        accent: C.amberDeep,
      },
      back: {
        title: '中和反应放热',
        body: '酸与碱发生中和反应会放出热量，所以滴加过程中溶液温度会升高，而不是降低。',
        background: C.amberInk,
        color: C.onDark,
        accent: C.amberBright,
      },
    }),
    flip({
      id: 'chem-x27-flip-particle',
      name: '翻转卡 · 反应后的粒子',
      x: 1480,
      y: 380,
      width: 350,
      height: 240,
      radius: 22,
      titleSize: 22,
      bodySize: 16.5,
      hint: '点击翻面',
      shadow: cardShadow,
      front: {
        title: '反应后有哪些粒子？',
        body: '恰好完全反应后，\n溶液里只有 NaCl 吗？\n点击翻面看答案。',
        background: C.cyanPale,
        color: C.ink,
        accent: C.cyanDeep,
      },
      back: {
        title: '还有水分子',
        body: '恰好反应后溶液中有 Na⁺、Cl⁻ 和水分子；若盐酸过量，还含有 H⁺，溶液显酸性，石蕊变红。',
        background: C.cyanDeep,
        color: C.onDark,
        accent: C.cyanBright,
      },
    }),
  ];
  bossFlips.forEach((card) => hoverLift(card));

  const strategyBtn = chipBtn({
    id: 'chem-x27-strategy-btn',
    label: '解题三步法',
    x: 1110,
    y: 646,
    width: 300,
    height: 56,
    icon: 'list',
    tone: 'plain',
    fontSize: 19,
    radius: 28,
  });
  const strategyCard = group(
    [
      shape('roundRect', { id: 'chem-x27-strategy-bg', name: '解题三步法底板', x: 0, y: 0, width: 720, height: 170, radius: 20, fill: { type: 'solid', color: '#F3F9FB' }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ id: 'chem-x27-strategy-icon', name: '三步法图标', x: 24, y: 14, width: 42, height: 42, icon: 'list', color: C.cyan, strokeWidth: 2.1 }),
      t({ id: 'chem-x27-strategy-title', name: '三步法标题', x: 78, y: 12, width: 400, height: 40, text: '解题三步法', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({
        id: 'chem-x27-strategy-body',
        name: '三步法正文',
        x: 24,
        y: 60,
        width: 672,
        height: 100,
        text: '① 圈关键词：逐滴加入、恰好反应、过量；\n② 逐项排除“一定、只有、都”等绝对化表述；\n③ 回到现象（放热、酚酞褪色）与实质（H⁺ + OH⁻ = H₂O）。',
        style: { fontSize: 16.5, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: 'chem-x27-strategy', name: '解题三步法卡片（初始隐藏）', x: 1110, y: 716, width: 720, height: 170, visible: false },
  );

  const hsMistake = hotspot({
    id: 'chem-x27-hs',
    name: '热点 · 本题易错点',
    x: 1746,
    y: 214,
    width: 48,
    height: 48,
    label: '易错点',
    tip: '本题易错：① 中和反应放热，不是吸热；② 反应后溶液中的粒子除 Na⁺、Cl⁻ 外还有水分子；③ 盐酸过量时溶液显酸性，石蕊变红；④ 酚酞在恰好反应时由红变无色。',
    color: C.rose,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });

  add(
    p,
    kicker,
    title,
    sub,
    bossQuiz,
    bossTimer,
    timerTitle,
    timerNote,
    ...bossFlips,
    strategyBtn,
    strategyCard,
    hsMistake,
    prev,
    next,
    num,
    footer,
  );

  interact(strategyBtn, 'click', [act.toggle('chem-x27-strategy', 'rise')]);
  clickPop(strategyBtn);
  clickPop(hsMistake);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [bossQuiz, 'zoomIn', 210, 640],
    [bossTimer, 'zoomIn', 300, 520],
    [timerTitle, 'fadeIn', 340, 420],
    [timerNote, 'fadeIn', 380, 440],
    [bossFlips[0], 'riseIn', 430, 520],
    [bossFlips[1], 'riseIn', 480, 520],
    [strategyBtn, 'zoomIn', 560, 460],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(hsMistake, 'pulseLoop', 1200, 2400);

  richNotes(p, {
    minutes: 2,
    script:
      '终极演练第四项：综合选择。请同学们先用 60 秒倒计时独立完成左侧这道题：向盛有 10 mL 氢氧化钠溶液的烧杯中逐滴加入稀盐酸，下列说法正确的是？我们逐项分析：A 说溶液温度明显降低，错，中和反应放热，温度会升高；B 说滴入酚酞后溶液变红，恰好反应时红色恰好褪去，正确；C 说反应后溶液中只含 NaCl 一种粒子，错，溶液中还有水分子，严格说还有 Na⁺、Cl⁻；D 说若盐酸过量，滴入紫色石蕊会变蓝，错，盐酸过量溶液显酸性，石蕊变红。所以正确答案是 B。作答后可以翻看右侧两张翻转卡，分别解释了“中和反应放热”和“反应后的粒子”；点「解题三步法」还能展开圈关键词、排除绝对化、回到现象与实质的方法。',
    goal: '通过一道高质量综合选择题，辨析中和反应的放热现象、指示剂变化、反应后粒子与过量判断等易错点。',
    points: [
      '中和反应放热，滴加过程中溶液温度升高。',
      '酚酞遇碱变红；恰好完全反应时红色恰好褪去，此时 pH = 7。',
      '恰好反应后溶液中有 Na⁺、Cl⁻ 和水分子；盐酸过量时含 H⁺，溶液显酸性。',
      '紫色石蕊遇酸变红、遇碱变蓝，过量盐酸中石蕊变红。',
    ],
    question: '如果盐酸过量，反应后的溶液中还有哪些离子？滴入石蕊会显示什么颜色？',
    answer: '盐酸过量时溶液中含有 Na⁺、Cl⁻、H⁺ 和水分子；溶液显酸性，紫色石蕊试液变红。',
    operation: '选择题会即时判题并写入变量 chem_boss_quiz；右侧倒计时器可点击开始或暂停，用于限时作答；两张翻转卡点击翻面查看放热与粒子分析；「解题三步法」切换隐藏卡片；热点可查看本题易错点。',
    board: '易错清单：中和放热（升温）｜恰好反应红色褪去｜反应后含 Na⁺、Cl⁻、H₂O｜酸过量石蕊变红',
    transition: '概念辨析清楚了！下一项换个角度，用一段小程序预测废水样本的酸性统计结果。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 代码预测 · pH 计算
function buildExtCodePage(): Page {
  const p = page(
    'chem-page-code',
    '代码里的 pH 计算 · 预测输出',
    { type: 'gradient', color: '#F5FAFD', color2: '#E4F1F6', angle: 158 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x28',
    '28',
    '27 / 终极演练场 · 代码预测',
    '代码里的 pH 计算：预测程序输出',
    '读懂这段统计废水酸性的小程序，先猜猜它会输出什么，再点击对应选项验证你的预测。',
  );

  const sampleCode = [
    '// 统计废水样本中显酸性的份数',
    'const samples = [2, 4, 5, 6, 7, 9];',
    'let acidic = 0;',
    'for (const ph of samples) {',
    '  if (ph < 7) acidic += 1;',
    '}',
    'const message = acidic === 4 ? "基本中和" : "仍需处理";',
    'console.log(acidic, message);',
  ].join('\n');

  const codeNode = codeBlock({
    id: 'chem-x28-code',
    name: '废水酸性统计代码块',
    x: 90,
    y: 210,
    width: 980,
    height: 560,
    language: 'javascript',
    filename: 'wastewater.js',
    code: sampleCode,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [5, 7],
    style: {
      background: '#0E1B1C',
      headerBg: '#172423',
      headerColor: '#B7F0E4',
      textColor: '#E8F0EC',
      lineNumberColor: '#5B6B67',
      accent: C.amber,
      fontSize: 19,
      lineHeight: 1.6,
      radius: 16,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const predSpecs = [
    { key: 'A', label: 'A · 3 基本中和', correct: false },
    { key: 'B', label: 'B · 4 基本中和', correct: true },
    { key: 'C', label: 'C · 4 仍需处理', correct: false },
    { key: 'D', label: 'D · 5 基本中和', correct: false },
  ] as const;
  const predButtons = predSpecs.map((spec, index) =>
    chipBtn({
      id: `chem-x28-pred-${spec.key.toLowerCase()}`,
      label: spec.label,
      x: 90 + (index % 2) * 270,
      y: 786 + Math.floor(index / 2) * 70,
      width: 250,
      height: 62,
      icon: '',
      tone: 'plain',
      fontSize: 18,
      radius: 18,
    }),
  );

  const pickReadout = t({
    id: 'chem-x28-pick-readout',
    name: '你的预测动态文本',
    x: 640,
    y: 786,
    width: 430,
    height: 40,
    text: "你的预测：{{chem_code_pick == 'A' ? '3 基本中和' : chem_code_pick == 'B' ? '4 基本中和' : chem_code_pick == 'C' ? '4 仍需处理' : chem_code_pick == 'D' ? '5 基本中和' : '尚未作答'}}",
    style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const okBanner = extBanner({
    id: 'chem-x28-ok',
    name: '预测正确横幅（初始隐藏）',
    x: 640,
    y: 836,
    width: 430,
    height: 82,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'check',
    iconColor: C.green,
    text: '答对了！程序输出 4 基本中和',
    textColor: C.greenDark,
    fontSize: 18.5,
  });
  const wrongBanner = extBanner({
    id: 'chem-x28-wrong',
    name: '预测错误横幅（初始隐藏）',
    x: 640,
    y: 836,
    width: 430,
    height: 82,
    bg: C.amberPale,
    border: '#EBC47A',
    icon: 'warning',
    iconColor: C.amberDeep,
    text: '再算一遍：小于 7 的样本有几个？',
    textColor: C.amberInk,
    fontSize: 18.5,
  });

  const algoIcon = icon({
    id: 'chem-x28-algo-icon',
    name: '算法拆解图标',
    x: 24,
    y: 16,
    width: 46,
    height: 46,
    icon: 'cpu',
    color: C.amberDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.amberPale },
    radius: 13,
  });
  const algoRows = [
    { key: '1', text: '① 遍历 samples：2、4、5、6、7、9 依次进入循环判断' },
    { key: '2', text: '② 条件判断：ph < 7 时 acidic 加 1，共命中 4 次' },
    { key: '3', text: '③ 三元表达式：acidic === 4 成立，message 取“基本中和”' },
  ].map((row, index) =>
    group(
      [
        shape('roundRect', { id: `chem-x28-algo-row-${row.key}-bg`, name: '算法步骤底板', x: 0, y: 0, width: 672, height: 64, radius: 14, fill: { type: 'solid', color: '#F3F9FB' }, stroke: { color: C.rule, width: 1.5 } }),
        t({
          id: `chem-x28-algo-row-${row.key}-text`,
          name: '算法步骤文字',
          x: 18,
          y: 0,
          width: 636,
          height: 64,
          text: row.text,
          style: { fontSize: 16.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
      ],
      { id: `chem-x28-algo-row-${row.key}`, name: `算法步骤 ${row.key}`, x: 24, y: 104 + index * 74, width: 672, height: 64 },
    ),
  );
  const hsStrict = hotspot({
    id: 'chem-x28-hs',
    name: '热点 · === 与三元表达式',
    x: 656,
    y: 20,
    width: 44,
    height: 44,
    label: '=== 与三元表达式',
    tip: '在 JavaScript 中，=== 表示严格相等比较；三元表达式写作 条件 ? 值1 : 值2，条件成立取值1，否则取值2。本题 acidic === 4 成立，所以 message 为“基本中和”。',
    color: C.amber,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });
  const algoCard = group(
    [
      extCardBg('chem-x28-algo-bg', 720, 330),
      algoIcon,
      t({ id: 'chem-x28-algo-title', name: '算法拆解标题', x: 84, y: 16, width: 420, height: 42, text: '算法拆解', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x28-algo-sub', name: '算法拆解说明', x: 24, y: 64, width: 672, height: 28, text: '逐步跟踪变量 acidic 的变化，再判断三元表达式', style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ...algoRows,
      hsStrict,
    ],
    { id: 'chem-x28-algo', name: '算法拆解卡片', x: 1110, y: 210, width: 720, height: 330 },
  );

  const trackTable = table({
    id: 'chem-x28-table',
    name: 'acidic 变量追踪表格',
    x: 1110,
    y: 560,
    width: 720,
    height: 300,
    columns: ['样本 pH', '是否 < 7', 'acidic 累计'],
    rows: [
      ['2', '是', '1'],
      ['4', '是', '2'],
      ['5', '是', '3'],
      ['6', '是', '4'],
      ['7', '否（中性）', '4'],
      ['9', '否（碱性）', '4'],
    ],
    columnWeights: [1, 1.3, 1],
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
      paddingX: 18,
      rowHeight: 40,
      headerHeight: 42,
      radius: 16,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const spark = effect({
    id: 'chem-x28-spark',
    name: '预测正确星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.amberBright, C.cyanBright, '#6FE6B4', '#FFFFFF', C.roseBright],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    codeNode,
    ...predButtons,
    pickReadout,
    okBanner,
    wrongBanner,
    algoCard,
    trackTable,
    spark,
    prev,
    next,
    num,
    footer,
  );

  predSpecs.forEach((spec, index) => {
    const button = predButtons[index];
    if (spec.correct) {
      interact(button, 'click', [
        act.audio('chem-chime-click', false),
        act.setVar('chem_code_pick', spec.key),
        act.hide('chem-x28-wrong', 'fade'),
        act.show('chem-x28-ok', 'pop'),
        act.show('chem-x28-spark', 'none'),
        act.audio('chem-chime-success', false),
      ]);
    } else {
      interact(button, 'click', [
        act.audio('chem-chime-click', false),
        act.setVar('chem_code_pick', spec.key),
        act.hide('chem-x28-ok', 'fade'),
        act.hide('chem-x28-spark', 'none'),
        act.show('chem-x28-wrong', 'pop'),
        act.audio('chem-chime-alert', false),
      ]);
    }
    clickPop(button);
  });
  interact(p, 'pageEnter', [
    act.setVar('chem_code_pick', ''),
    act.hide('chem-x28-ok', 'none'),
    act.hide('chem-x28-wrong', 'none'),
    act.hide('chem-x28-spark', 'none'),
  ]);
  clickPop(hsStrict);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [codeNode, 'zoomIn', 210, 640],
    [algoCard, 'slideInRight', 320, 600],
    [trackTable, 'riseIn', 440, 560],
    [predButtons[0], 'riseIn', 520, 480],
    [predButtons[1], 'riseIn', 550, 480],
    [predButtons[2], 'riseIn', 580, 480],
    [predButtons[3], 'riseIn', 610, 480],
    [pickReadout, 'fadeIn', 650, 420],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(algoIcon, 'breathe', 1100, 2600);

  richNotes(p, {
    minutes: 2,
    script:
      '终极演练第五项，我们把化学和编程连起来。请看左侧代码：它定义了一个数组 samples = [2, 4, 5, 6, 7, 9]，表示六份废水样本的 pH；接着用循环逐个检查，如果 ph 小于 7 就把 acidic 加 1；最后用三元表达式判断 acidic 等于 4 时输出“基本中和”，否则输出“仍需处理”。我们一起跟踪：2 小于 7，acidic = 1；4 小于 7，acidic = 2；5 小于 7，acidic = 3；6 小于 7，acidic = 4；7 是中性，不算；9 是碱性，也不算。所以 acidic = 4，三元表达式成立，程序最后输出“4 基本中和”。请点击对应选项 B 验证你的预测，答对会出现绿色横幅和星光。右侧“算法拆解”和下方变量追踪表可以帮助你一步步检查；点热点可以了解 === 和三元表达式的写法。',
    goal: '把中和反应的 pH 判断转化为简单的循环与条件判断，训练学生的计算思维与跨学科应用能力。',
    points: [
      'samples 数组包含 2、4、5、6、7、9 六个 pH 值。',
      '条件 ph < 7 表示显酸性，2、4、5、6 共 4 个样本满足条件，acidic = 4。',
      '三元表达式 acidic === 4 ? "基本中和" : "仍需处理" 在 acidic 为 4 时取“基本中和”。',
      '程序最终输出：4 基本中和。',
    ],
    question: '如果把代码里的 ph < 7 改成 ph <= 7，程序输出的 acidic 会变成多少？为什么？',
    answer: '会变成 5。因为 pH = 7 的样本也会被计入，2、4、5、6、7 共 5 个样本，于是 acidic = 5，三元表达式不成立，会输出“5 仍需处理”。',
    operation: '四个预测按钮分别写入 chem_code_pick 并显示对错横幅：选 B 时显示绿色横幅、星光与通关音，其余选项显示橙色提醒；页面进入时重置变量与横幅；热点可查看 === 与三元表达式的写法；代码块突出显示了条件判断行与三元表达式行。',
    board: '程序输出：4 基本中和　｜　酸性判断：ph < 7（pH = 7 为中性，不计入）',
    transition: '程序预测完成了！最后一项，我们回到复盘诊所，整理易错点并完成通关自检。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 复盘诊所 · 知识地图
function buildExtReviewPage(): Page {
  const p = page(
    'chem-page-review',
    '复盘诊所 · 中和知识地图',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const { kicker, title, sub, num, prev, next, footer } = extHead(
    'chem-x29',
    '29',
    '28 / 终极演练场 · 复盘诊所',
    '复盘诊所：四个易错误区与一张知识地图',
    '翻看四张易错卡纠正典型错误，对照知识地图梳理四个关键词，最后完成通关自检。',
  );

  const reviewSpecs = [
    {
      id: 'chem-x29-flip-1',
      name: '翻转卡 · 误区一 沉淀',
      frontTitle: '误区 1 · 中和反应有沉淀？',
      frontBody: '“中和反应都会\n生成沉淀。”\n点击翻面看纠错。',
      backTitle: '纠错：不一定有沉淀',
      backBody: '中和反应一定生成盐和水，但盐通常可溶；如 NaOH + HCl = NaCl + H₂O，没有沉淀。',
      frontBg: C.amberPale,
      frontAccent: C.amberDeep,
      backBg: C.amberInk,
      backAccent: C.amberBright,
    },
    {
      id: 'chem-x29-flip-2',
      name: '翻转卡 · 误区二 生成盐和水',
      frontTitle: '误区 2 · 生成盐和水？',
      frontBody: '“生成盐和水的反应\n都是中和反应。”\n点击翻面看纠错。',
      backTitle: '纠错：不一定是',
      backBody: 'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O 也生成盐和水，但反应物不是酸和碱，不属于中和反应。',
      frontBg: C.cyanPale,
      frontAccent: C.cyanDeep,
      backBg: C.cyanDeep,
      backAccent: C.cyanBright,
    },
    {
      id: 'chem-x29-flip-3',
      name: '翻转卡 · 误区三 pH 与酸碱性',
      frontTitle: '误区 3 · pH 越小越碱？',
      frontBody: '“溶液的 pH 越小，\n碱性就越强。”\n点击翻面看纠错。',
      backTitle: '纠错：说反了',
      backBody: 'pH 越小酸性越强，pH 越大碱性越强；常温下 pH = 7 的溶液呈中性。',
      frontBg: C.rosePale,
      frontAccent: C.rose,
      backBg: C.roseInk,
      backAccent: C.roseBright,
    },
    {
      id: 'chem-x29-flip-4',
      name: '翻转卡 · 误区四 酚酞变红',
      frontTitle: '误区 4 · 酚酞变红就是碱？',
      frontBody: '“使酚酞变红的溶液\n一定是碱的溶液。”\n点击翻面看纠错。',
      backTitle: '纠错：可能是盐溶液',
      backBody: '碳酸钠 Na₂CO₃ 是盐，但其水溶液显碱性，也能使酚酞变红；应说“显碱性的溶液”。',
      frontBg: C.greenPale,
      frontAccent: C.green,
      backBg: C.greenDark,
      backAccent: '#6FE6B4',
    },
  ] as const;

  const reviewFlips = reviewSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 90 + (index % 2) * 440,
      y: 210 + Math.floor(index / 2) * 246,
      width: 420,
      height: 226,
      radius: 22,
      titleSize: 22,
      bodySize: 16.5,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    hoverLift(card);
    return card;
  });

  const checkSpecs = [
    { key: '1', label: '✓ 我会写方程式', icon: 'edit' },
    { key: '2', label: '✓ 我会辨指示剂', icon: 'flask' },
    { key: '3', label: '✓ 我会算配平', icon: 'target' },
  ] as const;
  const checkButtons = checkSpecs.map((spec, index) =>
    chipBtn({
      id: `chem-x29-check-${spec.key}`,
      label: spec.label,
      x: 24 + index * 270,
      y: 104,
      width: 258,
      height: 56,
      icon: spec.icon,
      tone: 'plain',
      fontSize: 17.5,
      radius: 28,
    }),
  );
  const checkResetBtn = chipBtn({
    id: 'chem-x29-reset-btn',
    label: '重新自检',
    x: 636,
    y: 14,
    width: 200,
    height: 44,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 16,
    radius: 22,
  });
  const checkBanner = extBanner({
    id: 'chem-x29-ok',
    name: '自检完成横幅（初始隐藏）',
    x: 24,
    y: 104,
    width: 812,
    height: 56,
    bg: C.greenPale,
    border: '#8ED9B8',
    icon: 'trophy',
    iconColor: C.green,
    text: '通关自检全部完成！中和知识地图已点亮',
    textColor: C.greenDark,
    fontSize: 19,
  });
  const checkCard = group(
    [
      extCardBg('chem-x29-check-bg', 860, 210),
      icon({ id: 'chem-x29-check-icon', name: '自检图标', x: 24, y: 14, width: 44, height: 44, icon: 'check', color: C.green, strokeWidth: 2.1, background: { type: 'solid', color: C.greenPale }, radius: 12 }),
      t({ id: 'chem-x29-check-title', name: '自检标题', x: 80, y: 14, width: 360, height: 42, text: '通关自检', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({
        id: 'chem-x29-check-count',
        name: '自检进度动态文本',
        x: 24,
        y: 62,
        width: 600,
        height: 34,
        text: '自检进度：{{chem_review_checks}} / 3 项 · 点击自己已经掌握的项目完成打卡',
        style: { fontSize: 18, fontWeight: 600, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      checkResetBtn,
      ...checkButtons,
      checkBanner,
    ],
    { id: 'chem-x29-check', name: '通关自检卡片', x: 90, y: 700, width: 860, height: 210 },
  );

  // 知识地图：中心节点 + 四个分支 + 四条连接线
  const mapGlow = shape('ellipse', {
    id: 'chem-x29-map-glow',
    name: '知识地图中心光晕',
    x: 290,
    y: 250,
    width: 260,
    height: 150,
    fill: { type: 'solid', color: C.cyanBright, opacity: 0.16 },
  });
  const mapLines = [
    shape('line', { id: 'chem-x29-line-1', name: '连接线 · 宏观现象', x: 160, y: 237, width: 285, height: 16, rotation: 34.1, fill: { type: 'none' }, stroke: { color: C.cyanLine, width: 5 }, arrowStart: false, arrowEnd: false }),
    shape('line', { id: 'chem-x29-line-2', name: '连接线 · 微观本质', x: 396, y: 237, width: 285, height: 16, rotation: 145.9, fill: { type: 'none' }, stroke: { color: C.cyanLine, width: 5 }, arrowStart: false, arrowEnd: false }),
    shape('line', { id: 'chem-x29-line-3', name: '连接线 · 符号表达', x: 157, y: 402, width: 291, height: 16, rotation: -35.8, fill: { type: 'none' }, stroke: { color: C.cyanLine, width: 5 }, arrowStart: false, arrowEnd: false }),
    shape('line', { id: 'chem-x29-line-4', name: '连接线 · 生活应用', x: 393, y: 402, width: 291, height: 16, rotation: -144.2, fill: { type: 'none' }, stroke: { color: C.cyanLine, width: 5 }, arrowStart: false, arrowEnd: false }),
  ];
  const mapCenter = group(
    [
      shape('roundRect', { id: 'chem-x29-center-bg', name: '知识地图中心底板', x: 0, y: 0, width: 240, height: 90, radius: 45, fill: { type: 'linear', color: C.cyan, color2: C.cyanDeep, angle: 135, opacity: 1 }, stroke: { color: C.cyanBright, width: 2 }, shadow: cardShadow }),
      t({ id: 'chem-x29-center-text', name: '知识地图中心文字', x: 0, y: 0, width: 240, height: 90, text: '中和反应', style: { fontSize: 26, fontWeight: 800, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'chem-x29-center', name: '知识地图中心节点', x: 300, y: 280, width: 240, height: 90 },
  );

  const branchSpecs = [
    { key: '1', title: '宏观现象', body: '酚酞红色恰好褪去，\n中和反应放热、温度略升高', tone: C.amberDeep, bg: C.amberPale, x: 24, y: 100, tip: '酚酞由红色恰好褪为无色，中和反应放热，溶液温度略升高。' },
    { key: '2', title: '微观本质', body: 'H⁺ + OH⁻ = H₂O\nNa⁺、Cl⁻ 是旁观离子', tone: C.cyanDeep, bg: C.cyanPale, x: 496, y: 100, tip: 'H⁺ 与 OH⁻ 结合生成 H₂O，Na⁺、Cl⁻ 是旁观离子，反应前后留在溶液中。' },
    { key: '3', title: '符号表达', body: '酸 + 碱 → 盐 + 水\n属于复分解反应', tone: C.roseInk, bg: C.rosePale, x: 24, y: 430, tip: '酸 + 碱 → 盐 + 水，实质是 H⁺ + OH⁻ = H₂O，中和反应属于复分解反应。' },
    { key: '4', title: '生活应用', body: '胃药、土壤改良、\n废水处理与蚊虫叮咬', tone: C.greenDark, bg: C.greenPale, x: 496, y: 430, tip: '胃药中和胃酸、熟石灰改良酸性土壤、处理酸性废水、肥皂水中和蚁酸。' },
  ] as const;
  const mapHotspots: ReturnType<typeof hotspot>[] = [];
  const mapBranches = branchSpecs.map((spec) => {
    const bid = `chem-x29-branch-${spec.key}`;
    const hs = hotspot({
      id: `${bid}-hs`,
      name: `热点 · ${spec.title}`,
      x: 266,
      y: 8,
      width: 42,
      height: 42,
      label: '要点',
      tip: spec.tip,
      color: spec.tone,
      labelColor: C.ink,
      labelPosition: 'top',
      pulse: true,
      tipWidth: 300,
    });
    mapHotspots.push(hs);
    return group(
      [
        shape('roundRect', { id: `${bid}-bg`, name: '知识分支底板', x: 0, y: 0, width: 320, height: 130, radius: 20, fill: { type: 'solid', color: spec.bg }, stroke: { color: C.rule, width: 1.5 } }),
        t({ id: `${bid}-title`, name: '知识分支标题', x: 18, y: 10, width: 240, height: 36, text: spec.title, style: { fontSize: 20, fontWeight: 800, color: spec.tone, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
        t({ id: `${bid}-body`, name: '知识分支内容', x: 18, y: 50, width: 276, height: 70, text: spec.body, style: { fontSize: 15.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true } }),
        hs,
      ],
      { id: bid, name: `知识地图分支 · ${spec.title}`, x: spec.x, y: spec.y, width: 320, height: 130 },
    );
  });

  const mapCard = group(
    [
      extCardBg('chem-x29-map-bg', 840, 660),
      icon({ id: 'chem-x29-map-icon', name: '知识地图图标', x: 24, y: 16, width: 46, height: 46, icon: 'layers', color: C.cyan, strokeWidth: 2.1, background: { type: 'solid', color: C.cyanPale }, radius: 13 }),
      t({ id: 'chem-x29-map-title', name: '知识地图标题', x: 84, y: 16, width: 560, height: 42, text: '知识地图：中和反应', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ id: 'chem-x29-map-sub', name: '知识地图说明', x: 24, y: 64, width: 792, height: 28, text: '四个关键词，一张图串起整节课', style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      mapGlow,
      ...mapLines,
      ...mapBranches,
      mapCenter,
      t({ id: 'chem-x29-map-note', name: '知识地图操作提示', x: 24, y: 594, width: 792, height: 36, text: '点击每个分支右上角的「要点」热点，查看一句关键提醒。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
    ],
    { id: 'chem-x29-map', name: '中和知识地图卡片', x: 990, y: 210, width: 840, height: 660 },
  );

  const spark = effect({
    id: 'chem-x29-spark',
    name: '自检完成星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.amberBright, C.cyanBright, C.roseBright, '#6FE6B4', '#FFFFFF'],
    count: 40,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    kicker,
    title,
    sub,
    ...reviewFlips,
    checkCard,
    mapCard,
    spark,
    prev,
    next,
    num,
    footer,
  );

  checkButtons.forEach((button) => {
    interact(button, 'click', [
      act.audio('chem-chime-click', false),
      act.hide(button.id, 'fade'),
      act.addVar('chem_review_checks', '1'),
      act.branch(when('chem_review_checks', 'eq', '3'), [
        act.show('chem-x29-ok', 'pop'),
        act.show('chem-x29-spark', 'none'),
        act.audio('chem-chime-success', false),
      ]),
    ]);
    clickPop(button);
  });
  interact(checkResetBtn, 'click', [
    act.stopAudio(),
    act.setVar('chem_review_checks', '0'),
    act.hide('chem-x29-ok', 'fade'),
    act.hide('chem-x29-spark', 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('chem_review_checks', '0'),
    act.hide('chem-x29-ok', 'none'),
    act.hide('chem-x29-spark', 'none'),
  ]);
  clickPop(checkResetBtn);
  mapHotspots.forEach((hs) => clickPop(hs));

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 150, 460],
    [reviewFlips[0], 'card-flip', 210, 640],
    [reviewFlips[1], 'card-flip', 270, 640],
    [reviewFlips[2], 'card-flip', 330, 640],
    [reviewFlips[3], 'card-flip', 390, 640],
    [checkCard, 'riseIn', 470, 520],
    [mapCard, 'slideInRight', 300, 600],
    [mapCenter, 'zoomIn', 560, 520],
    [mapBranches[0], 'riseIn', 600, 480],
    [mapBranches[1], 'riseIn', 640, 480],
    [mapBranches[2], 'riseIn', 680, 480],
    [mapBranches[3], 'riseIn', 720, 480],
    [num, 'fadeIn', 200, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  mapLines.forEach((line, index) => {
    animate(line, 'drawLine', { startMode: 'delay', delay: 430 + index * 40, duration: 520 });
  });
  startLoop(mapGlow, 'pulseLoop', 1200, 3000);

  richNotes(p, {
    minutes: 2,
    script:
      '终极演练最后一项：复盘诊所。先看左边四张易错卡，请同学们依次翻面：误区一，“中和反应都会生成沉淀”是错的，中和反应生成盐和水，盐通常可溶，不一定有沉淀；误区二，“生成盐和水的反应都是中和反应”也是错的，CO₂ 与 Ca(OH)₂ 反应也生成盐和水，但反应物不是酸和碱；误区三，“pH 越小碱性越强”说反了，pH 越小酸性越强；误区四，“使酚酞变红的溶液一定是碱”不一定，碳酸钠是盐，但它的水溶液显碱性，也能使酚酞变红。右边“知识地图”把整节课串成四个关键词：宏观现象、微观本质、符号表达、生活应用，点击每个分支的「要点」热点可以看一句关键提醒。最后在下方“通关自检”里，点击你已经掌握的三个项目完成打卡，三项都打卡后会弹出完成横幅和彩带；点「重新自检」可以重新开始。',
    goal: '通过四个典型易错点的纠错与知识地图梳理，帮助学生形成结构化知识网络，并用通关自检完成自我评价。',
    points: [
      '中和反应一定生成盐和水，但不一定有沉淀；生成盐和水的反应不一定是中和反应。',
      'pH 越小酸性越强，pH 越大碱性越强；常温下 pH = 7 呈中性。',
      '碳酸钠等盐的水溶液显碱性，也能使酚酞变红，所以“使酚酞变红”只能说明溶液显碱性。',
      '知识地图四关键词：宏观现象 → 微观本质 → 符号表达 → 生活应用。',
    ],
    question: '请用“宏观—微观—符号—应用”四个关键词，用一句话概括酸碱中和反应。',
    answer: '宏观上酚酞红色恰好褪去并放热；微观上 H⁺ 与 OH⁻ 结合生成 H₂O；符号上酸 + 碱 → 盐 + 水；生活上用于胃药、改良土壤、处理废水等。',
    operation: '四张翻转卡点击翻面查看纠错；知识地图四个分支的热点可查看要点；三个自检按钮各自隐藏并向 chem_review_checks 加 1，用 branch 判断达到 3 项时显示完成横幅与彩带；「重新自检」把计数置 0 并调用 resetPage。',
    board: '四个关键词：现象 → 本质 → 符号 → 应用　｜　四个误区：沉淀 / 盐和水 / pH / 酚酞',
    transition: '复盘完成，知识地图也点亮了！接下来进入课堂小结与分层作业，为这节课画上句号。',
  });
  return p;
}

// ---------------------------------------------------------------- 项目导出
/** 创建“酸碱中和反应探究”互动课件模板项目（30 页，1920×1080） */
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
    buildExtCh5Page(),
    buildExtMole1Page(),
    buildExtMole2Page(),
    buildExtTitratePage(),
    buildExtIndicatorPage(),
    buildExtWastePage(),
    buildExtBlitzPage(),
    buildExtCh6Page(),
    buildExtKitchenPage(),
    buildExtAgriPage(),
    buildExtMedicinePage(),
    buildExtClimatePage(),
    buildExtIndustryPage(),
    buildExtCh7Page(),
    buildExtMatchPage(),
    buildExtSortPage(),
    buildExtBlankPage(),
    buildExtBossPage(),
    buildExtCodePage(),
    buildExtReviewPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '酸碱中和反应探究',
    description:
      '面向初中化学“酸和碱”的互动探究课件：从胃药、土壤改良与印染废水等生活情境出发，经氢氧化钠与盐酸的滴定实验、微观本质、pH 与指示剂、中和反应的应用、盐与复分解反应、随堂检测、虚拟实验台，再进入打地鼠配平闯关、滴定滑块、指示剂变色、除酸应急决策、限时抢答，以及厨房、农田、药箱、酸雨与工业现场的中和侦探任务，最后以分层练习、代码预测和复盘诊所收尾，30 页讲清酸碱中和反应。',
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
      ['chem_mole_hits', '0'],
      ['chem_mole2_hits', '0'],
      ['chem_tit_drops', '0'],
      ['chem_ind_round', '1'],
      ['chem_ind_pick', ''],
      ['chem_ind_score', '0'],
      ['chem_waste_plan', ''],
      ['chem_waste_ok', 'no'],
      ['chem_blitz_round', '1'],
      ['chem_blitz_score', '0'],
      ['chem_soil_dose', '0'],
      ['chem_agri_step', '0'],
      ['chem_stomach_ph', '1'],
      ['chem_climate_eco', '0'],
      ['chem_match2', ''],
      ['chem_sort2', ''],
      ['chem_sort_quiz', ''],
      ['chem_blank2', ''],
      ['chem_boss_quiz', ''],
      ['chem_code_pick', ''],
      ['chem_review_checks', '0'],
      ['chem_kitchen_quiz', ''],
      ['chem_med_quiz', ''],
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：中和实验室除酸行动玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    matchingDrag: true,    theme: 'tech',
    findPages: ['chem-page-ch6'],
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
      'chem-page-goals': { index: '01', total: '07', title: '见习报到', subtitle: '明确任务与生活情境' },
      'chem-page-micro': { index: '02', total: '07', title: '微观破案', subtitle: '中和反应的微观本质' },
      'chem-page-app': { index: '03', total: '07', title: '除酸行动', subtitle: 'pH 校准与应用配方' },
      'chem-page-quiz': { index: '04', total: '07', title: '终章检测', subtitle: '随堂检测检验成果' },
      'chem-page-ch5': { index: '05', total: '07', title: '闯关挑战营', subtitle: '配平计算与滴定应急闯关' },
      'chem-page-ch6': { index: '06', total: '07', title: '酸碱侦探社', subtitle: '在厨房、农田与药箱里找中和' },
      'chem-page-ch7': { index: '07', total: '07', title: '终极演练场', subtitle: '分层闯关检验你的中和实力' },
    },
    transitions: {
      'chem-page-lab': 'slideUp',
      'chem-page-ph': 'slideRight',
      'chem-page-salt': 'cube',
      'chem-page-sim': 'circle',
      'chem-page-mole1': 'slideUp',
      'chem-page-mole2': 'push',
      'chem-page-titrate': 'zoom',
      'chem-page-indicator': 'flip',
      'chem-page-waste': 'wipe',
      'chem-page-blitz': 'blinds',
      'chem-page-kitchen': 'slideLeft',
      'chem-page-agri': 'slideDown',
      'chem-page-medicine': 'cube',
      'chem-page-climate': 'circle',
      'chem-page-industry': 'push',
      'chem-page-match': 'slideRight',
      'chem-page-sort': 'slideLeft',
      'chem-page-blank': 'slideUp',
      'chem-page-boss': 'flip',
      'chem-page-code': 'zoom',
      'chem-page-review': 'wipe',
    },
    practice: ['chem-sum-vote'],
    goalCard: {
      title: '目标：完成中和实验室认证',
      points: ['观察中和实验现象', '补全化学方程式', '随堂检测一次答对'],
      minutes: 77,
      rewardPreview: '见习化验员证书',
    },
    hook: { text: '酸与碱相遇，红色为何会消失？', x: 1120, y: 850, width: 680, height: 68 },
  });
  return project;
}
