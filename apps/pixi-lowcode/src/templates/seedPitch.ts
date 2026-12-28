/**
 * 内置模板：星火计划：A 轮融资路演
 * 内容汇报（创业路演 · A 轮融资），深空墨蓝 / 炭黑底 + 珊瑚橙 + 暖金 + 纸白。
 * 项目为虚构设定：星火智能（智能体协作与自动化工作流基础设施），拟融资 3000 万人民币、出让 12% 股份，
 * 全部经营数据、客户案例与人物均为示例，仅用于演示路演表达结构。
 *
 * 页面结构（11 页，1920×1080）：
 * 01 封面          星火升空与城市天际线 SVG 插画、路演徽标、开始路演 / 全屏 / 提示音按钮
 * 02 机会与痛点    TAM / SAM / SOM 条形图、三张痛点热点卡、三张翻转卡、调研进度条
 * 03 解决方案      三大产品能力标签页、工作台界面 SVG 与热区导览、部署方式切换 + 动态文本
 * 04 产品演示      客户入驻工作流步骤条、管线 SVG 与热点、翻转卡与互动问答
 * 05 商业模式      收入构成表、连线配对、单位经济填空、单位经济速览卡
 * 06 市场与竞争    四家六维雷达图、竞争维度标签页、试点满意度柱状图、护城河热点
 * 07 增长与数据    ARR 面积图、NRR 折线图、客户数柱状图、KPI 卡、增速滑块 + 分支测算
 * 08 客户案例      三张翻转案例卡、案例口径热点、互动投票、提问计时器与证言卡
 * 09 团队与里程碑  团队构成表、能力热点、成长进度条、五节点里程碑步骤条、目标进度条
 * 10 融资计划      资金用途环形图、估值与股权表、股权结构进度条、估值问答、里程碑排序、融资填空
 * 11 总结与问答    要点卡片、投资人关注点排序、现场投票、Q&A 卡片、彩带特效与全功能按钮组
 *
 * 内嵌素材：3 张原创 SVG 图示（星火升空、星火工作台界面、客户入驻自动化管线）+ 4 段 WAV 提示音。
 */

import type { Asset, ButtonNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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
/** 深空墨蓝 / 炭黑底 + 珊瑚橙 + 暖金 + 纸白的路演配色 */
const C = {
  space: '#0A1022',
  spaceDeep: '#060A14',
  spaceSoft: '#111B33',
  panel: '#141F3A',
  panel2: '#1B2948',
  panel3: '#22325A',
  line: '#2B3B63',
  lineSoft: '#233152',
  coral: '#FF6B4A',
  coralDeep: '#E04F2E',
  coralSoft: '#FF927A',
  coralPale: '#FFD7CC',
  gold: '#F6C453',
  goldDeep: '#D79A22',
  goldSoft: '#FFE3A8',
  paper: '#F7F3EA',
  ivory: '#F5F0E6',
  ink: '#131A2B',
  body: '#C2CCDF',
  muted: '#93A1BC',
  faint: '#6F7E9C',
  teal: '#3ED6B5',
  tealDeep: '#1FA888',
  blue: '#6B93F5',
  danger: '#FF8080',
  track: '#243458',
  onCoral: '#1C0C07',
  onGold: '#291C04',
  onTeal: '#0B2B24',
} as const;

/** 深色卡片投影 */
const cardShadow = {
  enabled: true,
  color: '#02040A',
  blur: 30,
  offsetX: 0,
  offsetY: 12,
  opacity: 0.45,
};

/** 小卡片投影 */
const softShadow = {
  enabled: true,
  color: '#02040A',
  blur: 18,
  offsetX: 0,
  offsetY: 6,
  opacity: 0.34,
};

// ---------------------------------------------------------------- 通用辅助

/** 内容页眉标：统一位于左上角（y≈60） */
function pageKicker(id: string, text: string, color: string = C.coralSoft): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 120,
    y: 60,
    width: 1260,
    height: 32,
    text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题：位于眉标下方（y=96，标题区 y≤120） */
function pageTitle(id: string, text: string, width = 1400, fontSize = 50): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 96,
    width,
    height: 72,
    text,
    style: { fontSize, fontWeight: 800, color: C.ivory, lineHeight: 1.25, valign: 'middle', wrap: true },
  });
}

/** 内容页导语 / 副标题（y≈174） */
function pageSub(id: string, text: string, width = 1040, color: string = C.body): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 120,
    y: 174,
    width,
    height: 40,
    text,
    style: { fontSize: 22, fontWeight: 500, color, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
}

/** 右上角页码 */
function pageNum(id: string, text: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1620,
    y: 60,
    width: 180,
    height: 32,
    text,
    style: { fontSize: 20, fontWeight: 600, color, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 底部品牌字样：贴近页脚安全区（y≈990） */
function footerBrand(id: string): TextNode {
  return t({
    id,
    name: '页脚品牌与示例声明',
    x: 480,
    y: 990,
    width: 960,
    height: 30,
    text: '星火计划 · A 轮融资路演 · 虚构项目与示例数据，仅用于演示',
    style: { fontSize: 18, fontWeight: 500, color: C.faint, letterSpacing: 1, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 页面提示条（初始隐藏，可被提示按钮、悬停翻页或快捷键显隐） */
function tipPill(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  fontSize = 18,
): TextNode {
  const node = t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    padding: 8,
    radius: 18,
    background: { type: 'solid', color: C.panel3 },
    style: { fontSize, fontWeight: 600, color: C.goldSoft, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  node.visible = false;
  return node;
}

/** 悬停提示按钮统一使用的深色描边样式 */
const ghostBtnStyle = {
  background: '#16213A',
  hoverBackground: '#22335A',
  textColor: C.ivory,
  fontSize: 20,
  fontWeight: 700,
  radius: 26,
  borderColor: C.line,
  borderWidth: 2,
  paddingX: 18,
};

/** 珊瑚橙实心主按钮样式 */
const coralBtnStyle = {
  background: C.coral,
  hoverBackground: '#FF8A70',
  textColor: C.onCoral,
  fontSize: 20,
  fontWeight: 700,
  radius: 28,
  borderColor: C.coral,
  borderWidth: 0,
  paddingX: 20,
};

/** 暖金重点按钮样式 */
const goldBtnStyle = {
  background: C.gold,
  hoverBackground: '#FFD87A',
  textColor: C.onGold,
  fontSize: 20,
  fontWeight: 700,
  radius: 26,
  borderColor: C.gold,
  borderWidth: 0,
  paddingX: 18,
};

/** 为节点挂一个 manual 的按下缩放片段，返回片段 ID（供 pressDown / pressUp 播放与停止） */
function pressClip(node: SceneNode): string {
  const clip = animate(node, 'pop', {
    trigger: 'manual',
    startMode: 'delay',
    delay: 0,
    duration: 300,
    name: '按下缩放反馈',
  });
  return clip.id;
}

/** 为节点绑定按下 / 松开反馈 */
function bindPress(node: SceneNode, clipId: string): void {
  interact(node, 'pressDown', [act.play(node.id, clipId)]);
  interact(node, 'pressUp', [act.stop(node.id, clipId)]);
}

/** 内容页底部翻页按钮：上一页 / 下一页 */
function navButtons(prefix: string): { prev: ButtonNode; next: ButtonNode } {
  const prev = btn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    x: 120,
    y: 918,
    width: 180,
    height: 58,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 21 },
  });
  interact(prev, 'click', [act.prev()]);
  const next = btn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    x: 1620,
    y: 918,
    width: 180,
    height: 58,
    label: '下一页',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { ...coralBtnStyle, fontSize: 21 },
  });
  interact(next, 'click', [act.next()]);
  return { prev, next };
}

/** 为翻页按钮补上悬停提示与按压反馈（不挂双击，避免连续翻页） */
function wireNav(prev: ButtonNode, next: ButtonNode, tipId: string): void {
  bindPress(next, pressClip(next));
  bindPress(prev, pressClip(prev));
  interact(next, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(next, 'hoverLeave', [act.hide(tipId, 'fade')]);
}

/** 悬停时显示 / 离开时隐藏提示条 */
function bindHoverTip(node: SceneNode, tipId: string): void {
  interact(node, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(node, 'hoverLeave', [act.hide(tipId, 'fade')]);
}

/** 小贴士按钮：点击切换提示、悬停显隐、双击提示音、按下缩放 */
function wireTipButton(button: ButtonNode, tipId: string, audioId = 'seed-asset-chime'): void {
  const clipId = pressClip(button);
  interact(button, 'click', [act.toggle(tipId, 'rise')]);
  interact(button, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(button, 'hoverLeave', [act.hide(tipId, 'fade')]);
  interact(button, 'doubleClick', [act.audio(audioId, false)]);
  bindPress(button, clipId);
}

/** 循环类装饰动画统一使用固定延迟，避免污染入场接续链 */
function startLoop(
  node: SceneNode,
  presetId: string,
  delay: number,
  duration: number,
  easing?: 'linear' | 'easeInOutSine',
): void {
  animate(node, presetId, {
    startMode: 'delay',
    delay,
    duration,
    ...(easing ? { easing } : {}),
  });
}

/** 右上角提示按钮（图标 + 文案）统一构造 */
function headerHintButton(id: string, label: string, x = 1600, y = 162, width = 200): ButtonNode {
  return btn({
    id,
    name: `${label}按钮`,
    x,
    y,
    width,
    height: 46,
    label,
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23, paddingX: 14 },
  });
}

// ---------------------------------------------------------------- 原创 SVG 素材

/** 原创 SVG 1：星火升空与城市天际线（900×600），含火箭、尾焰、天际线与中文标注 */
const LIFTOFF_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" font-family="Microsoft YaHei, PingFang SC, sans-serif">
  <defs>
    <linearGradient id="liftSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0A1228"/>
      <stop offset="0.6" stop-color="#15244C"/>
      <stop offset="1" stop-color="#2C2B55"/>
    </linearGradient>
    <linearGradient id="liftBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF9EC"/>
      <stop offset="1" stop-color="#E6D5B8"/>
    </linearGradient>
    <linearGradient id="liftFlame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE9B8"/>
      <stop offset="0.42" stop-color="#F6C453"/>
      <stop offset="1" stop-color="#FF6B4A"/>
    </linearGradient>
    <radialGradient id="liftGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FF6B4A" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#FF6B4A" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="liftClip"><rect x="0" y="0" width="900" height="600" rx="30"/></clipPath>
  </defs>
  <g clip-path="url(#liftClip)">
    <rect x="0" y="0" width="900" height="600" fill="url(#liftSky)"/>
    <g fill="#F5F0E6">
      <circle cx="62" cy="150" r="2.2" opacity="0.85"/>
      <circle cx="124" cy="196" r="1.8" opacity="0.7"/>
      <circle cx="210" cy="126" r="2.6" opacity="0.8"/>
      <circle cx="300" cy="86" r="1.8" opacity="0.65"/>
      <circle cx="372" cy="182" r="2.2" opacity="0.75"/>
      <circle cx="520" cy="96" r="2.4" opacity="0.8"/>
      <circle cx="608" cy="148" r="1.8" opacity="0.65"/>
      <circle cx="688" cy="104" r="2.2" opacity="0.8"/>
      <circle cx="756" cy="196" r="2.6" opacity="0.7"/>
      <circle cx="836" cy="132" r="1.8" opacity="0.75"/>
      <circle cx="864" cy="256" r="2" opacity="0.6"/>
      <circle cx="58" cy="292" r="1.8" opacity="0.55"/>
      <circle cx="286" cy="300" r="2" opacity="0.6"/>
      <circle cx="752" cy="320" r="1.8" opacity="0.55"/>
      <circle cx="842" cy="372" r="2.2" opacity="0.5"/>
    </g>
    <ellipse cx="472" cy="300" rx="236" ry="228" fill="url(#liftGlow)"/>
    <path d="M 66 476 Q 238 436 348 336 Q 420 268 548 204" fill="none" stroke="#F6C453" stroke-width="3" stroke-dasharray="10 12" opacity="0.72" stroke-linecap="round"/>
    <g>
      <rect x="0" y="506" width="82" height="94" fill="#0B1730"/>
      <rect x="72" y="462" width="74" height="138" fill="#10214A"/>
      <rect x="142" y="486" width="64" height="114" fill="#0D1B3B"/>
      <rect x="200" y="432" width="86" height="168" fill="#162A5A"/>
      <rect x="282" y="476" width="68" height="124" fill="#0D1B3B"/>
      <rect x="346" y="504" width="94" height="96" fill="#0B1730"/>
      <rect x="438" y="486" width="78" height="114" fill="#10214A"/>
      <rect x="512" y="512" width="88" height="88" fill="#0B1730"/>
      <rect x="600" y="482" width="74" height="118" fill="#0D1B3B"/>
      <rect x="670" y="446" width="88" height="154" fill="#10214A"/>
      <rect x="754" y="472" width="66" height="128" fill="#0D1B3B"/>
      <rect x="816" y="500" width="84" height="100" fill="#0B1730"/>
    </g>
    <g fill="#F6C453" opacity="0.85">
      <rect x="22" y="524" width="8" height="12" rx="2"/><rect x="48" y="524" width="8" height="12" rx="2"/>
      <rect x="88" y="482" width="8" height="12" rx="2"/><rect x="112" y="482" width="8" height="12" rx="2"/>
      <rect x="88" y="512" width="8" height="12" rx="2"/><rect x="112" y="512" width="8" height="12" rx="2"/>
      <rect x="214" y="452" width="9" height="13" rx="2"/><rect x="240" y="452" width="9" height="13" rx="2"/>
      <rect x="214" y="484" width="9" height="13" rx="2"/><rect x="266" y="484" width="9" height="13" rx="2"/>
      <rect x="214" y="516" width="9" height="13" rx="2"/><rect x="240" y="516" width="9" height="13" rx="2"/>
    </g>
    <g fill="#FF927A" opacity="0.8">
      <rect x="684" y="466" width="9" height="13" rx="2"/><rect x="712" y="466" width="9" height="13" rx="2"/>
      <rect x="684" y="498" width="9" height="13" rx="2"/><rect x="736" y="498" width="9" height="13" rx="2"/>
      <rect x="612" y="504" width="8" height="12" rx="2"/><rect x="636" y="532" width="8" height="12" rx="2"/>
      <rect x="834" y="520" width="8" height="12" rx="2"/><rect x="858" y="546" width="8" height="12" rx="2"/>
      <rect x="770" y="494" width="8" height="12" rx="2"/><rect x="794" y="524" width="8" height="12" rx="2"/>
    </g>
    <g transform="translate(470 250) rotate(-16)">
      <path d="M -46 40 L -96 112 L -50 98 Z" fill="#E04F2E"/>
      <path d="M 46 40 L 96 112 L 50 98 Z" fill="#E04F2E"/>
      <path d="M 0 -130 C 46 -84 54 -14 47 76 L -47 76 C -54 -14 -46 -84 0 -130 Z" fill="url(#liftBody)" stroke="#FFE3A8" stroke-width="3"/>
      <rect x="-47" y="6" width="94" height="22" rx="11" fill="#FF6B4A"/>
      <rect x="-30" y="76" width="60" height="20" rx="6" fill="#C9B48F"/>
      <circle cx="0" cy="-32" r="27" fill="#15244C" stroke="#F6C453" stroke-width="6"/>
      <circle cx="-9" cy="-41" r="8" fill="#FFE3A8" opacity="0.85"/>
      <path d="M -30 98 C -35 150 -13 192 0 236 C 13 192 35 150 30 98 Z" fill="url(#liftFlame)"/>
      <path d="M -14 102 C -17 138 -7 168 0 192 C 7 168 17 138 14 102 Z" fill="#FFF3D2"/>
    </g>
    <g fill="#FFE3A8">
      <circle cx="416" cy="428" r="5" opacity="0.85"/>
      <circle cx="392" cy="470" r="3.5" opacity="0.7"/>
      <circle cx="566" cy="446" r="4.5" opacity="0.8"/>
      <circle cx="588" cy="492" r="3" opacity="0.65"/>
      <circle cx="520" cy="474" r="3.2" opacity="0.7"/>
    </g>
    <g font-weight="700">
      <rect x="36" y="28" width="276" height="46" rx="23" fill="#FF6B4A"/>
      <text x="174" y="59" font-size="22" fill="#1C0C07" text-anchor="middle">星火计划 · A 轮路演</text>
      <text x="40" y="106" font-size="16" fill="#FFE3A8">星火智能 · 智能体工作流底座（虚构示意）</text>
      <rect x="596" y="30" width="268" height="42" rx="21" fill="#F6C453"/>
      <text x="730" y="58" font-size="19" fill="#291C04" text-anchor="middle">A 轮 · 3000 万 · 12%</text>
      <rect x="700" y="150" width="140" height="34" rx="17" fill="#FFFFFF" opacity="0.94"/>
      <text x="770" y="173" font-size="17" fill="#E04F2E" text-anchor="middle">星火升空</text>
      <rect x="628" y="462" width="160" height="32" rx="16" fill="#FFFFFF" opacity="0.94"/>
      <text x="708" y="484" font-size="17" fill="#13224A" text-anchor="middle">城市天际线</text>
      <rect x="36" y="548" width="392" height="36" rx="18" fill="#0A1022" opacity="0.88"/>
      <text x="232" y="572" font-size="17" fill="#F5F0E6" text-anchor="middle">让每个团队都拥有自己的智能体工作流</text>
    </g>
  </g>
</svg>
`;

/** 原创 SVG 2：星火工作台界面示意（900×540），含画布节点、连接线、运行洞察与中文标注 */
const PRODUCT_CONSOLE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 540" font-family="Microsoft YaHei, PingFang SC, sans-serif">
  <defs>
    <linearGradient id="prodBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0A1226"/>
      <stop offset="1" stop-color="#101C38"/>
    </linearGradient>
    <linearGradient id="prodNode" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1B2A4E"/>
      <stop offset="1" stop-color="#152340"/>
    </linearGradient>
    <clipPath id="prodClip"><rect x="0" y="0" width="900" height="540" rx="26"/></clipPath>
    <marker id="prodArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#FF927A"/>
    </marker>
    <marker id="prodArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#F6C453"/>
    </marker>
  </defs>
  <g clip-path="url(#prodClip)">
    <rect x="0" y="0" width="900" height="540" fill="url(#prodBg)"/>
    <rect x="0" y="0" width="900" height="46" fill="#111C36"/>
    <circle cx="26" cy="23" r="6" fill="#FF6B4A"/>
    <circle cx="46" cy="23" r="6" fill="#F6C453"/>
    <circle cx="66" cy="23" r="6" fill="#3ED6B5"/>
    <text x="96" y="29" font-size="16" font-weight="700" fill="#F5F0E6">星火工作台 · 智能体工作流</text>
    <rect x="782" y="11" width="96" height="24" rx="12" fill="#1B2948"/>
    <text x="830" y="28" font-size="13" fill="#FF927A" text-anchor="middle">示例界面</text>
    <rect x="0" y="46" width="142" height="494" fill="#0C1730"/>
    <rect x="12" y="64" width="118" height="36" rx="10" fill="#22325A"/>
    <text x="26" y="88" font-size="15" font-weight="700" fill="#FF927A">工作流</text>
    <text x="26" y="134" font-size="15" fill="#93A1BC">连接器</text>
    <text x="26" y="176" font-size="15" fill="#93A1BC">运行记录</text>
    <text x="26" y="218" font-size="15" fill="#93A1BC">治理中心</text>
    <text x="26" y="260" font-size="15" fill="#93A1BC">模板市场</text>
    <rect x="12" y="470" width="118" height="44" rx="12" fill="#152340"/>
    <text x="26" y="489" font-size="12" fill="#F6C453" font-weight="700">220+ 连接器</text>
    <text x="26" y="506" font-size="11" fill="#93A1BC">开箱即用</text>
    <rect x="142" y="46" width="518" height="494" fill="#0E1830"/>
    <text x="166" y="78" font-size="18" font-weight="700" fill="#F5F0E6">客户入驻工作流</text>
    <rect x="530" y="60" width="106" height="26" rx="13" fill="#16342F"/>
    <circle cx="546" cy="73" r="4" fill="#3ED6B5"/>
    <text x="558" y="78" font-size="12" fill="#3ED6B5">运行中 · 示例</text>
    <path d="M 253 190 L 253 238" stroke="#FF927A" stroke-width="3" marker-end="url(#prodArrow)" fill="none"/>
    <path d="M 338 279 L 364 279" stroke="#FF927A" stroke-width="3" marker-end="url(#prodArrow)" fill="none"/>
    <path d="M 446 320 L 446 388" stroke="#FF927A" stroke-width="3" marker-end="url(#prodArrow)" fill="none"/>
    <path d="M 528 279 L 550 279" stroke="#F6C453" stroke-width="2.5" stroke-dasharray="6 6" marker-end="url(#prodArrowGold)" fill="none"/>
    <rect x="170" y="112" width="166" height="78" rx="16" fill="url(#prodNode)" stroke="#FF6B4A" stroke-width="2"/>
    <circle cx="194" cy="138" r="12" fill="#FF6B4A"/>
    <text x="194" y="143" font-size="13" font-weight="700" fill="#1C0C07" text-anchor="middle">1</text>
    <text x="214" y="143" font-size="16" font-weight="700" fill="#F5F0E6">触发</text>
    <text x="190" y="172" font-size="13" fill="#C2CCDF">监听 CRM 新工单</text>
    <rect x="170" y="240" width="166" height="78" rx="16" fill="url(#prodNode)" stroke="#2B3B63" stroke-width="2"/>
    <circle cx="194" cy="266" r="12" fill="#F6C453"/>
    <text x="194" y="271" font-size="13" font-weight="700" fill="#291C04" text-anchor="middle">2</text>
    <text x="214" y="271" font-size="16" font-weight="700" fill="#F5F0E6">补全画像</text>
    <text x="190" y="300" font-size="13" fill="#C2CCDF">连接器自动补齐</text>
    <rect x="366" y="240" width="160" height="78" rx="16" fill="url(#prodNode)" stroke="#F6C453" stroke-width="2"/>
    <circle cx="390" cy="266" r="12" fill="#F6C453"/>
    <text x="390" y="271" font-size="13" font-weight="700" fill="#291C04" text-anchor="middle">3</text>
    <text x="410" y="271" font-size="16" font-weight="700" fill="#F5F0E6">智能分派</text>
    <text x="386" y="300" font-size="13" fill="#C2CCDF">行业 + 负载评分</text>
    <rect x="552" y="250" width="96" height="58" rx="14" fill="#2A2114" stroke="#F6C453" stroke-width="1.5"/>
    <text x="600" y="276" font-size="13" font-weight="700" fill="#FFE3A8" text-anchor="middle">人工审批</text>
    <text x="600" y="296" font-size="11" fill="#D8B46A" text-anchor="middle">超阈值触发</text>
    <rect x="366" y="390" width="160" height="78" rx="16" fill="url(#prodNode)" stroke="#3ED6B5" stroke-width="2"/>
    <circle cx="390" cy="416" r="12" fill="#3ED6B5"/>
    <text x="390" y="421" font-size="13" font-weight="700" fill="#0B2B24" text-anchor="middle">4</text>
    <text x="410" y="421" font-size="16" font-weight="700" fill="#F5F0E6">回写与复盘</text>
    <text x="386" y="450" font-size="13" fill="#C2CCDF">ERP + 工单 + 周报</text>
    <text x="166" y="512" font-size="12" fill="#6F7E9C">拖拽节点即可编排 · 条件分支与人工审批可视化</text>
    <rect x="660" y="46" width="240" height="494" fill="#101B35"/>
    <line x1="660" y1="46" x2="660" y2="540" stroke="#2B3B63" stroke-width="1.5"/>
    <text x="678" y="78" font-size="18" font-weight="700" fill="#F6C453">运行洞察</text>
    <rect x="676" y="98" width="208" height="62" rx="14" fill="#152340"/>
    <text x="692" y="130" font-size="24" font-weight="700" fill="#F5F0E6">94%</text>
    <text x="692" y="149" font-size="12" fill="#93A1BC">流程成功率 · 近 7 日</text>
    <rect x="676" y="170" width="208" height="62" rx="14" fill="#152340"/>
    <text x="692" y="202" font-size="24" font-weight="700" fill="#F5F0E6">42 秒</text>
    <text x="692" y="221" font-size="12" fill="#93A1BC">平均处理时长</text>
    <rect x="676" y="242" width="208" height="62" rx="14" fill="#152340"/>
    <text x="692" y="274" font-size="24" font-weight="700" fill="#3ED6B5">78%</text>
    <text x="692" y="293" font-size="12" fill="#93A1BC">自动通过 · 人工 16%</text>
    <rect x="676" y="318" width="208" height="136" rx="14" fill="#152340"/>
    <text x="692" y="340" font-size="12" fill="#93A1BC">近 5 日自动处理量</text>
    <rect x="694" y="392" width="20" height="40" rx="5" fill="#FF6B4A"/>
    <rect x="730" y="378" width="20" height="54" rx="5" fill="#FF6B4A"/>
    <rect x="766" y="386" width="20" height="46" rx="5" fill="#F6C453"/>
    <rect x="802" y="364" width="20" height="68" rx="5" fill="#FF6B4A"/>
    <rect x="838" y="352" width="20" height="80" rx="5" fill="#F6C453"/>
    <text x="704" y="446" font-size="10" fill="#6F7E9C" text-anchor="middle">周一</text>
    <text x="740" y="446" font-size="10" fill="#6F7E9C" text-anchor="middle">周二</text>
    <text x="776" y="446" font-size="10" fill="#6F7E9C" text-anchor="middle">周三</text>
    <text x="812" y="446" font-size="10" fill="#6F7E9C" text-anchor="middle">周四</text>
    <text x="848" y="446" font-size="10" fill="#6F7E9C" text-anchor="middle">周五</text>
    <rect x="676" y="472" width="208" height="40" rx="14" fill="#1B2948"/>
    <text x="780" y="497" font-size="12" fill="#FFE3A8" text-anchor="middle">实时更新 · 数据为示例</text>
  </g>
</svg>
`;

/** 原创 SVG 3：客户入驻自动化管线（900×600），四阶段卡片 + 端到端结果 */
const PIPELINE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" font-family="Microsoft YaHei, PingFang SC, sans-serif">
  <defs>
    <linearGradient id="pipeBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0A1226"/>
      <stop offset="1" stop-color="#111E3C"/>
    </linearGradient>
    <linearGradient id="pipeCard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1A284B"/>
      <stop offset="1" stop-color="#13203E"/>
    </linearGradient>
    <clipPath id="pipeClip"><rect x="0" y="0" width="900" height="600" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#pipeClip)">
    <rect x="0" y="0" width="900" height="600" fill="url(#pipeBg)"/>
    <text x="36" y="48" font-size="24" font-weight="700" fill="#F5F0E6">客户入驻自动化管线</text>
    <text x="36" y="80" font-size="15" fill="#C2CCDF">从工单到回款 · 四个关键阶段（示例）</text>
    <rect x="716" y="26" width="148" height="32" rx="16" fill="#1B2948"/>
    <text x="790" y="47" font-size="13" fill="#FFE3A8" text-anchor="middle">示例数据 · 虚构</text>
    <rect x="36" y="106" width="196" height="298" rx="20" fill="url(#pipeCard)" stroke="#2B3B63" stroke-width="2"/>
    <rect x="56" y="124" width="46" height="6" rx="3" fill="#FF6B4A"/>
    <circle cx="66" cy="162" r="16" fill="#FF6B4A"/>
    <text x="66" y="168" font-size="15" font-weight="700" fill="#1C0C07" text-anchor="middle">1</text>
    <text x="58" y="210" font-size="19" font-weight="700" fill="#F5F0E6">触发与接入</text>
    <text x="58" y="244" font-size="14" fill="#C2CCDF">监听 CRM 新工单</text>
    <text x="58" y="268" font-size="14" fill="#C2CCDF">自动补齐客户画像</text>
    <text x="58" y="292" font-size="14" fill="#C2CCDF">统一字段与权限</text>
    <rect x="54" y="336" width="160" height="44" rx="12" fill="#1B2948"/>
    <text x="66" y="355" font-size="11" fill="#93A1BC">阶段耗时</text>
    <text x="66" y="373" font-size="16" font-weight="700" fill="#FF927A">平均 3 秒</text>
    <rect x="252" y="106" width="196" height="298" rx="20" fill="url(#pipeCard)" stroke="#2B3B63" stroke-width="2"/>
    <rect x="272" y="124" width="46" height="6" rx="3" fill="#F6C453"/>
    <circle cx="282" cy="162" r="16" fill="#F6C453"/>
    <text x="282" y="168" font-size="15" font-weight="700" fill="#291C04" text-anchor="middle">2</text>
    <text x="274" y="210" font-size="19" font-weight="700" fill="#F5F0E6">智能分派</text>
    <text x="274" y="244" font-size="14" fill="#C2CCDF">按行业与负载评分</text>
    <text x="274" y="268" font-size="14" fill="#C2CCDF">匹配负责人技能</text>
    <text x="274" y="292" font-size="14" fill="#C2CCDF">3 秒内完成分派</text>
    <rect x="270" y="336" width="160" height="44" rx="12" fill="#1B2948"/>
    <text x="282" y="355" font-size="11" fill="#93A1BC">分派准确率</text>
    <text x="282" y="373" font-size="16" font-weight="700" fill="#F6C453">96%</text>
    <rect x="468" y="106" width="196" height="298" rx="20" fill="url(#pipeCard)" stroke="#2B3B63" stroke-width="2"/>
    <rect x="488" y="124" width="46" height="6" rx="3" fill="#3ED6B5"/>
    <circle cx="498" cy="162" r="16" fill="#3ED6B5"/>
    <text x="498" y="168" font-size="15" font-weight="700" fill="#0B2B24" text-anchor="middle">3</text>
    <text x="490" y="210" font-size="19" font-weight="700" fill="#F5F0E6">审核与审批</text>
    <text x="490" y="244" font-size="14" fill="#C2CCDF">核对折扣与额度</text>
    <text x="490" y="268" font-size="14" fill="#C2CCDF">超阈值转人工审批</text>
    <text x="490" y="292" font-size="14" fill="#C2CCDF">全程留痕可追溯</text>
    <rect x="486" y="336" width="160" height="44" rx="12" fill="#1B2948"/>
    <text x="498" y="355" font-size="11" fill="#93A1BC">自动通过率</text>
    <text x="498" y="373" font-size="16" font-weight="700" fill="#3ED6B5">78%</text>
    <rect x="684" y="106" width="196" height="298" rx="20" fill="url(#pipeCard)" stroke="#2B3B63" stroke-width="2"/>
    <rect x="704" y="124" width="46" height="6" rx="3" fill="#6B93F5"/>
    <circle cx="714" cy="162" r="16" fill="#6B93F5"/>
    <text x="714" y="168" font-size="15" font-weight="700" fill="#0B1630" text-anchor="middle">4</text>
    <text x="706" y="210" font-size="19" font-weight="700" fill="#F5F0E6">回写与复盘</text>
    <text x="706" y="244" font-size="14" fill="#C2CCDF">回写 ERP 与工单</text>
    <text x="706" y="268" font-size="14" fill="#C2CCDF">自动生成周报</text>
    <text x="706" y="292" font-size="14" fill="#C2CCDF">异常升级到负责人</text>
    <rect x="702" y="336" width="160" height="44" rx="12" fill="#1B2948"/>
    <text x="714" y="355" font-size="11" fill="#93A1BC">异常升级率</text>
    <text x="714" y="373" font-size="16" font-weight="700" fill="#6B93F5">6%</text>
    <path d="M 236 246 L 248 255 L 236 264 Z" fill="#FF6B4A"/>
    <path d="M 452 246 L 464 255 L 452 264 Z" fill="#FF6B4A"/>
    <path d="M 668 246 L 680 255 L 668 264 Z" fill="#FF6B4A"/>
    <rect x="36" y="428" width="844" height="144" rx="24" fill="#111B33" stroke="#2B3B63" stroke-width="2"/>
    <text x="60" y="462" font-size="17" font-weight="700" fill="#F6C453">端到端结果（示例数据）</text>
    <text x="60" y="502" font-size="28" font-weight="700" fill="#F5F0E6">42 秒</text>
    <text x="60" y="524" font-size="13" fill="#C2CCDF">平均端到端处理时长</text>
    <text x="320" y="502" font-size="28" font-weight="700" fill="#F5F0E6">14%</text>
    <text x="320" y="524" font-size="13" fill="#C2CCDF">人工干预率（示例）</text>
    <text x="560" y="502" font-size="28" font-weight="700" fill="#F5F0E6">4.8 / 5</text>
    <text x="560" y="524" font-size="13" fill="#C2CCDF">客户满意度（示例）</text>
    <rect x="60" y="538" width="680" height="16" rx="8" fill="#243458"/>
    <rect x="60" y="538" width="530" height="16" rx="8" fill="#FF6B4A"/>
    <text x="756" y="552" font-size="13" font-weight="700" fill="#FFE3A8">自动化覆盖率 78%</text>
  </g>
</svg>
`;

/** 模板内嵌素材：3 张原创 SVG 图示 + 4 段 WAV 提示音（全部为 base64 data URL，离线可用） */
function templateAssets(): Asset[] {
  return [
    svgAsset({ id: 'seed-asset-liftoff', name: '星火升空与城市天际线.svg', svg: LIFTOFF_SVG }),
    svgAsset({ id: 'seed-asset-product', name: '星火工作台界面示意.svg', svg: PRODUCT_CONSOLE_SVG }),
    svgAsset({ id: 'seed-asset-pipeline', name: '客户入驻自动化管线.svg', svg: PIPELINE_SVG }),
    chimeAsset({ id: 'seed-asset-chime', name: '路演提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'seed-asset-success', name: '达成反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'seed-asset-sparkle', name: '点亮星火音效.wav', variant: 'sparkle' }),
    chimeAsset({ id: 'seed-asset-alert', name: '风险提醒音.wav', variant: 'alert' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'seed-cover',
    '封面',
    { type: 'gradient', color: C.spaceDeep, color2: '#152448', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  // 底层：星火粒子与光晕
  const sparkles = effect({
    id: 'seed-cv-sparkles',
    name: '星火粒子特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.coral, C.gold, C.ivory],
    count: 46,
    speed: 0.8,
    size: 1.15,
    loop: true,
    autoPlay: true,
  });
  const glow = shape('ellipse', {
    id: 'seed-cv-glow',
    name: '左下珊瑚光晕',
    x: -320,
    y: 620,
    width: 1400,
    height: 820,
    fill: { type: 'linear', color: '#FF6B4A', color2: '#0A1022', angle: 90, opacity: 0.3 },
  });
  const glowCore = shape('ellipse', {
    id: 'seed-cv-glow-core',
    name: '左下珊瑚光斑',
    x: -80,
    y: 820,
    width: 860,
    height: 500,
    fill: { type: 'linear', color: '#FF927A', color2: '#FF6B4A', angle: 90, opacity: 0.2 },
  });
  const glowGold = shape('ellipse', {
    id: 'seed-cv-glow-gold',
    name: '右上暖金光斑',
    x: 1240,
    y: -240,
    width: 860,
    height: 700,
    fill: { type: 'linear', color: '#F6C453', color2: '#0A1022', angle: 135, opacity: 0.16 },
  });
  const horizon = shape('rect', {
    id: 'seed-cv-horizon',
    name: '底部地平线',
    x: 120,
    y: 964,
    width: 1680,
    height: 2,
    fill: { type: 'linear', color: '#FF6B4A', color2: '#2B3B63', angle: 0, opacity: 0.5 },
  });

  // 左侧标题内容
  const kicker = t({
    id: 'seed-cv-kicker',
    name: '封面眉标',
    x: 120,
    y: 196,
    width: 740,
    height: 40,
    text: '创业路演 · A 轮融资专场',
    style: { fontSize: 26, fontWeight: 700, color: C.gold, letterSpacing: 5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rule = shape('rect', {
    id: 'seed-cv-rule',
    name: '标题装饰短线',
    x: 120,
    y: 248,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.coral },
  });
  const title = t({
    id: 'seed-cv-title',
    name: '主标题 · 星火计划',
    x: 112,
    y: 262,
    width: 860,
    height: 168,
    text: '星火计划',
    style: { fontSize: 132, fontWeight: 900, color: C.ivory, letterSpacing: 12, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'seed-cv-sub',
    name: '副标题 · 产品主张',
    x: 120,
    y: 432,
    width: 860,
    height: 68,
    text: '让每个团队都拥有自己的智能体工作流',
    style: { fontSize: 44, fontWeight: 800, color: C.coralSoft, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
  const company = t({
    id: 'seed-cv-company',
    name: '公司说明',
    x: 122,
    y: 512,
    width: 860,
    height: 36,
    text: '星火智能 · 智能体协作与自动化工作流基础设施（虚构项目）',
    style: { fontSize: 22, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const desc = t({
    id: 'seed-cv-desc',
    name: '封面导语',
    x: 122,
    y: 558,
    width: 800,
    height: 114,
    text: '一份面向 A 轮投资人的完整路演：从机会与痛点、解决方案、产品演示与商业模式，到市场与竞争、增长数据、客户案例、团队、里程碑与资金规划，用一条清晰主线讲清星火智能为什么值得下注（虚构项目，经营数据均为示例）。',
    style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
  });

  // 路演徽标：融资金额、股份与估值
  const badge = group(
    [
      shape('roundRect', {
        id: 'seed-cv-badge-bg',
        name: '路演徽标底板',
        x: 0,
        y: 0,
        width: 760,
        height: 92,
        radius: 22,
        fill: { type: 'solid', color: '#2A1A14' },
        stroke: { color: C.coral, width: 2, opacity: 1 },
      }),
      icon({
        id: 'seed-cv-badge-icon',
        name: '路演徽标图标',
        x: 22,
        y: 22,
        width: 48,
        height: 48,
        icon: 'rocket',
        color: C.coral,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#3A2118' },
        radius: 14,
      }),
      t({
        id: 'seed-cv-badge-main',
        name: '路演徽标主文案',
        x: 86,
        y: 14,
        width: 650,
        height: 36,
        text: 'A 轮融资 · 3000 万人民币 · 出让 12% 股份',
        style: { fontSize: 26, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'seed-cv-badge-sub',
        name: '路演徽标副文案',
        x: 86,
        y: 52,
        width: 650,
        height: 28,
        text: '投前估值 2.2 亿元 · 投后估值 2.5 亿元 · 资金可支撑 24 个月（示例数据）',
        style: { fontSize: 17, fontWeight: 500, color: C.coralPale, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'seed-cv-badge', name: '路演徽标卡片', x: 122, y: 684, width: 760, height: 92 },
  );

  // 主操作按钮：开始路演
  const startBtn = btn({
    id: 'seed-cv-start',
    name: '开始路演按钮',
    x: 122,
    y: 798,
    width: 304,
    height: 72,
    label: '开始路演',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.coral,
      hoverBackground: '#FF8A70',
      textColor: C.onCoral,
      fontSize: 27,
      fontWeight: 800,
      radius: 36,
      borderColor: C.coral,
      borderWidth: 0,
      paddingX: 28,
    },
  });
  interact(startBtn, 'click', [act.goto('seed-opportunity')]);
  interact(startBtn, 'hoverEnter', [act.show('seed-cv-tip', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('seed-cv-tip', 'fade')]);
  interact(startBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(startBtn, pressClip(startBtn));

  // 全屏演示按钮
  const fullBtn = btn({
    id: 'seed-cv-full',
    name: '封面全屏演示按钮',
    x: 444,
    y: 804,
    width: 200,
    height: 60,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#16213A',
      hoverBackground: '#22335A',
      textColor: C.ivory,
      fontSize: 22,
      fontWeight: 700,
      radius: 30,
      borderColor: C.line,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
  bindHoverTip(fullBtn, 'seed-cv-tip');
  bindPress(fullBtn, pressClip(fullBtn));

  // 提示音按钮
  const chimeBtn = btn({
    id: 'seed-cv-chime',
    name: '封面提示音按钮',
    x: 664,
    y: 804,
    width: 168,
    height: 60,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#16213A',
      hoverBackground: '#22335A',
      textColor: C.gold,
      fontSize: 22,
      fontWeight: 700,
      radius: 30,
      borderColor: C.gold,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(chimeBtn, 'click', [act.audio('seed-asset-chime', false)]);
  interact(chimeBtn, 'doubleClick', [act.audio('seed-asset-success', false)]);
  interact(chimeBtn, 'hoverEnter', [act.show('seed-cv-tip', 'fade')]);
  interact(chimeBtn, 'hoverLeave', [act.hide('seed-cv-tip', 'fade')]);
  bindPress(chimeBtn, pressClip(chimeBtn));

  const hint = t({
    id: 'seed-cv-hint',
    name: '封面课时与快捷键提示',
    x: 122,
    y: 892,
    width: 960,
    height: 34,
    text: '共 11 页 · 约 22 分钟 · 按 F 全屏，按 1 进入机会与痛点，按 2 直达产品演示',
    style: { fontSize: 19, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧原创插画：星火升空与城市天际线
  const art = img({
    id: 'seed-cv-art',
    name: '星火升空与城市天际线插画',
    x: 1020,
    y: 188,
    width: 780,
    height: 520,
    assetId: 'seed-asset-liftoff',
    fit: 'contain',
    radius: 28,
    border: { color: C.line, width: 2, opacity: 1 },
    alt: '原创插画：一枚珊瑚橙与纸白配色的火箭从城市天际线腾空而起，拖着暖金尾焰，天际线亮着暖光窗户，画面标注星火计划、A 轮 3000 万与 12%。',
    shadow: cardShadow,
  });
  const artCap = t({
    id: 'seed-cv-art-cap',
    name: '封面插画说明',
    x: 1040,
    y: 720,
    width: 740,
    height: 30,
    text: '图 1 · 星火升空：从第一条工作流到城市级智能体网络（原创示意）',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 操作提示卡（初始隐藏，由悬停、页面进入或快捷键控制）
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'seed-cv-tip-bg',
        name: '封面提示底板',
        x: 0,
        y: 0,
        width: 600,
        height: 64,
        radius: 32,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      icon({
        id: 'seed-cv-tip-icon',
        name: '封面提示图标',
        x: 18,
        y: 16,
        width: 32,
        height: 32,
        icon: 'lightbulb',
        color: C.gold,
        strokeWidth: 2.2,
      }),
      t({
        id: 'seed-cv-tip-text',
        name: '封面操作提示文案',
        x: 60,
        y: 12,
        width: 520,
        height: 40,
        text: '点击「开始路演」前进 · 双击按钮播放提示音 · 按 F 全屏',
        style: { fontSize: 18, fontWeight: 500, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'seed-cv-tip', name: '封面操作提示卡', x: 1080, y: 804, width: 600, height: 64, visible: false },
  );

  const num = pageNum('seed-cv-num', '01 / 11', C.muted);

  add(
    p,
    sparkles,
    glow,
    glowCore,
    glowGold,
    horizon,
    kicker,
    rule,
    title,
    sub,
    company,
    desc,
    badge,
    startBtn,
    fullBtn,
    chimeBtn,
    hint,
    art,
    artCap,
    tipCard,
    num,
  );

  // 页面级编排：进入封面后自动展示操作提示；F 全屏，1/2 跳页，点击空白收起
  interact(p, 'pageEnter', [act.wait(600), act.show('seed-cv-tip', 'fade'), act.wait(3200), act.hide('seed-cv-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('seed-opportunity')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-product')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-cv-tip', 'fade')]);

  // 入场节奏：光晕循环在底层，文字与按钮依次上浮
  startLoop(glow, 'glow-breathe', 0, 5600);
  startLoop(glowGold, 'float', 600, 7200);
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(title, 'riseIn', { duration: 700 });
  animate(sub, 'riseIn', { duration: 520 });
  animate(company, 'fadeIn', { duration: 460 });
  animate(desc, 'fadeIn', { duration: 480 });
  animate(badge, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(startBtn, 'zoomIn', { startMode: 'withPrev', delay: 240, duration: 560 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(chimeBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 440 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 700 });
  animate(art, 'hoverLift');
  animate(artCap, 'fadeIn', { duration: 420 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '各位投资人好！欢迎来到星火计划 A 轮融资路演现场。我是星火智能创始人林知远（虚构人物）。星火智能做的是智能体协作与自动化工作流基础设施，一句话概括：让每个团队都拥有自己的智能体工作流。今天这场路演共 11 页，约 22 分钟，我们会用机会与痛点、解决方案、产品演示、商业模式、市场与竞争、增长数据、客户案例、团队与里程碑、融资计划、总结与问答十个部分，把「为什么是现在、为什么是星火、为什么值得下注」讲清楚。需要特别说明：星火智能是虚构项目，页面中全部经营数据、客户案例与人物均为示例，仅用于演示路演表达结构。请大家点击「开始路演」或按数字键 1 进入第一部分：机会与痛点；按 F 可进入全屏，点击「提示音」可试听内嵌提示音，双击按钮可播放答对反馈音。',
    goal: '用一页封面建立路演张力与信任边界：点明星火智能的定位、本轮融资规模（3000 万人民币、出让 12% 股份），并说明全篇数据均为虚构示例。',
    points: [
      '星火智能定位为智能体协作与自动化工作流基础设施，使命是让每个团队都拥有自己的智能体工作流。',
      '本轮拟融资 3000 万人民币、出让 12% 股份：投前估值 2.2 亿元、投后估值 2.5 亿元，资金可支撑 24 个月。',
      '本路演共 11 页、约 22 分钟，覆盖机会、方案、产品、商业模式、竞争、增长、案例、团队、融资计划与问答。',
      '星火智能为虚构项目，全部经营数据、客户案例与人物均为示例，仅用于演示。',
    ],
    question: '如果用一句话介绍星火智能，你会怎么说？',
    answer: '星火智能是智能体协作与自动化工作流基础设施，目标是让每个团队都拥有自己的智能体工作流。',
    operation:
      '点击「开始路演」或按 1 进入第 2 页；点击「全屏演示」或按 F 键进入全屏；点击「提示音」播放内嵌提示音，双击提示音按钮播放反馈音；悬停按钮可查看操作提示卡，点击空白处收起；按 2 可直接进入产品演示页。',
    transition: '在正式进入方案之前，我们先看一个正在发生的变化：企业工作流正在从「人找工具」走向「流程自己跑」。',
    board: '本页口诀：一句话定位、三个数字（3000 万 / 12% / 2.5 亿）、十一条主线。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 机会与痛点
function buildOpportunityPage(): Page {
  const p = page(
    'seed-opportunity',
    '机会与痛点',
    { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 155 },
    { type: 'slideUp', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('seed-opp-kicker', '01 / 机会与痛点 · THE OPPORTUNITY');
  const title = pageTitle('seed-opp-title', '机会与痛点：工作流正在接管重复劳动');
  const sub = pageSub(
    'seed-opp-sub',
    '企业不缺工具，缺的是把工具连成闭环的能力——这是星火智能要解决的结构性机会。',
    1000,
  );
  const num = pageNum('seed-opp-num', '02 / 11');

  const hintBtn = headerHintButton('seed-opp-hint', '口径说明');
  wireTipButton(hintBtn, 'seed-opp-tip');
  const tipNode = tipPill(
    'seed-opp-tip',
    '市场规模口径提示',
    1130,
    166,
    460,
    44,
    '口径：企业自动化与智能体平台年度支出（示例数据）',
    17,
  );

  // 左上：TAM / SAM / SOM 条形图
  const tamChart = chart({
    id: 'seed-opp-tam',
    name: 'TAM / SAM / SOM 市场空间条形图',
    x: 120,
    y: 228,
    width: 760,
    height: 420,
    chartType: 'bar',
    title: 'TAM / SAM / SOM：三层市场空间（示例数据 · 亿元）',
    categories: ['TAM 全球企业自动化', 'SAM 中国智能体工作流', 'SOM 三年可服务'],
    series: [{ name: '市场规模（亿元）', values: [1800, 520, 86], color: C.coral }],
    options: {
      palette: [C.coral, C.gold, C.teal],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 2000,
      smooth: false,
      valuePrefix: '',
      valueSuffix: ' 亿',
      fontSize: 18,
      titleSize: 22,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#1F2D4E',
      barRadius: 10,
      background: C.panel,
      radius: 26,
      padding: 24,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const tamNote = t({
    id: 'seed-opp-tam-note',
    name: '市场规模口径说明',
    x: 120,
    y: 654,
    width: 760,
    height: 44,
    text: '口径：企业自动化与智能体平台年度支出，2026—2028 复合增速约 28%；其中智能体编排与治理是增速最快的细分，年复合增速约 41%，到 2028 年将占企业自动化支出的 35% 以上（示例数据）。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.4 },
  });

  // 左下：一线调研重复劳动占比（进度条）
  const statRows = [
    { key: '1', label: '数据搬运', value: 36, color: C.coral, color2: C.coralSoft, text: '36% 每周' },
    { key: '2', label: '跨系统对账', value: 28, color: C.gold, color2: C.goldSoft, text: '28% 每周' },
    { key: '3', label: '报表汇总', value: 22, color: C.teal, color2: '#9BF2DF', text: '22% 每周' },
  ];
  const statBars = statRows.map((row) =>
    progress({
      id: `seed-opp-bar-${row.key}`,
      name: `重复劳动占比 · ${row.label}`,
      x: 196,
      y: 64 + (Number(row.key) - 1) * 42,
      width: 380,
      height: 22,
      value: row.value,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: row.color,
      fillColor2: row.color2,
      radius: 11,
      showLabel: false,
      labelColor: C.body,
      fontSize: 16,
      labelPosition: 'right',
    }),
  );
  const statGroup = group(
    [
      shape('roundRect', {
        id: 'seed-opp-stat-bg',
        name: '调研数据底板',
        x: 0,
        y: 0,
        width: 760,
        height: 192,
        radius: 24,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-opp-stat-title',
        name: '调研数据标题',
        x: 24,
        y: 14,
        width: 712,
        height: 34,
        text: '一线调研：知识型员工每周重复劳动占比（示例数据，n=1,200）',
        style: { fontSize: 20, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...statRows.flatMap((row) => {
        const index = Number(row.key) - 1;
        return [
          t({
            id: `seed-opp-stat-label-${row.key}`,
            name: `调研标签 · ${row.label}`,
            x: 24,
            y: 60 + index * 42,
            width: 160,
            height: 28,
            text: row.label,
            style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
          }),
          t({
            id: `seed-opp-stat-val-${row.key}`,
            name: `调研读数 · ${row.label}`,
            x: 590,
            y: 60 + index * 42,
            width: 140,
            height: 28,
            text: row.text,
            style: { fontSize: 18, fontWeight: 700, color: row.color, valign: 'middle', wrap: false, lineHeight: 1.3 },
          }),
        ];
      }),
      ...statBars,
    ],
    { id: 'seed-opp-stat', name: '一线调研数据卡', x: 120, y: 708, width: 760, height: 192 },
  );

  // 右上：三道坎（痛点面板 + 热点卡）
  const painPanel = group(
    [
      shape('roundRect', {
        id: 'seed-opp-pain-bg',
        name: '痛点面板底板',
        x: 0,
        y: 0,
        width: 860,
        height: 366,
        radius: 26,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-opp-pain-title',
        name: '痛点面板标题',
        x: 28,
        y: 18,
        width: 804,
        height: 36,
        text: '企业工作流的三道坎（点击热点查看调研细节）',
        style: { fontSize: 23, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'seed-opp-pain-sub',
        name: '痛点面板说明',
        x: 28,
        y: 50,
        width: 804,
        height: 40,
        text: '重复劳动、系统割裂与响应迟缓，正在吞噬企业的增长效率；以下三项结论来自我们对 120 家企业的深访（示例数据）。',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.3 },
      }),
    ],
    { id: 'seed-opp-pain-panel', name: '三道坎面板', x: 940, y: 228, width: 860, height: 366 },
  );

  const painSpecs = [
    {
      key: '1',
      name: '痛点卡 · 工具孤岛',
      x: 964,
      title: '工具孤岛',
      desc: 'CRM、ERP、工单与表格各说各话，数据靠人手搬运，口径经常对不上，越忙越乱。',
      stat: '切换 7.4 个系统 / 天',
      iconName: 'link',
      accent: C.coral,
      tintBg: '#3A2118',
      hotLabel: '痛点 1',
      hotTip: '工具孤岛：调研显示，知识型员工平均每天切换 7.4 个系统，同一份数据要手工录入 2~3 次（示例数据）。',
    },
    {
      key: '2',
      name: '痛点卡 · 响应迟缓',
      x: 1246,
      title: '响应迟缓',
      desc: '跨部门审批层层等待，客户工单排队到深夜；流程卡在哪、谁负责，往往说不清。',
      stat: '审批平均等待 26 小时',
      iconName: 'clock',
      accent: C.gold,
      tintBg: '#2A2414',
      hotLabel: '痛点 2',
      hotTip: '响应迟缓：跨部门审批平均等待 26 小时，客户工单首响中位数为 4.5 小时（示例数据）。',
    },
    {
      key: '3',
      name: '痛点卡 · 成本高企',
      x: 1528,
      title: '成本高企',
      desc: '重复工作挤占高价值时间，增长只能靠加人，人力成本越滚越大，利润被摊薄。',
      stat: '人均年重复劳动 420 小时',
      iconName: 'chartBar',
      accent: C.teal,
      tintBg: '#12332F',
      hotLabel: '痛点 3',
      hotTip: '成本高企：重复性流程每年消耗人均约 420 小时，相当于每人每年 2.6 个月工时（示例数据）。',
    },
  ];

  const painCards = painSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `seed-opp-pain-${spec.key}-bg`,
          name: '痛点卡底板',
          x: 0,
          y: 0,
          width: 256,
          height: 260,
          radius: 20,
          fill: { type: 'solid', color: C.panel2 },
          stroke: { color: C.lineSoft, width: 2, opacity: 1 },
        }),
        icon({
          id: `seed-opp-pain-${spec.key}-icon`,
          name: '痛点图标',
          x: 24,
          y: 20,
          width: 52,
          height: 52,
          icon: spec.iconName,
          color: spec.accent,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.tintBg },
          radius: 14,
        }),
        t({
          id: `seed-opp-pain-${spec.key}-title`,
          name: '痛点标题',
          x: 24,
          y: 88,
          width: 208,
          height: 34,
          text: spec.title,
          style: { fontSize: 22, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-opp-pain-${spec.key}-desc`,
          name: '痛点说明',
          x: 24,
          y: 130,
          width: 208,
          height: 92,
          text: spec.desc,
          style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
        }),
        t({
          id: `seed-opp-pain-${spec.key}-stat`,
          name: '痛点量化',
          x: 24,
          y: 226,
          width: 208,
          height: 26,
          text: spec.stat,
          style: { fontSize: 14, fontWeight: 700, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `seed-opp-pain-${spec.key}`, name: spec.name, x: spec.x, y: 324, width: 256, height: 260 },
    ),
  );

  const painHotspots = painSpecs.map((spec) => {
    const hot = hotspot({
      id: `seed-opp-hot-${spec.key}`,
      name: `${spec.hotLabel}热点`,
      x: spec.x + 192,
      y: 338,
      width: 48,
      height: 48,
      label: spec.hotLabel,
      tip: spec.hotTip,
      color: spec.accent,
      labelColor: C.ivory,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  });

  // 右下：三张翻转卡（为什么是现在 / 工作流 / 星火）
  const flipSpecs = [
    {
      id: 'seed-opp-flip-1',
      name: '翻转卡 · 为什么是现在',
      frontTitle: '为什么是现在？',
      frontBody: '模型推理与工具调用，让「理解 + 执行」第一次能在企业流程里稳定落地。\n点击翻面看窗口期。',
      backTitle: '窗口期只有 18 个月',
      backBody: '企业自动化支出年复合增速约 28%，头部客户已在招标「智能体工作流平台」（示例数据）。',
      frontBg: C.panel2,
      frontAccent: C.coral,
      backBg: '#3A2118',
      backAccent: C.gold,
    },
    {
      id: 'seed-opp-flip-2',
      name: '翻转卡 · 为什么是工作流',
      frontTitle: '为什么是工作流？',
      frontBody: '单点工具只解决一个动作，工作流才能串起跨系统的完整闭环。\n点击翻面看判断。',
      backTitle: '闭环才产生复利',
      backBody: '流程数据沉淀为可复用资产：越跑越准、越准越省，形成客户难以迁移的使用惯性。',
      frontBg: '#16263F',
      frontAccent: C.gold,
      backBg: C.coralDeep,
      backAccent: C.goldSoft,
    },
    {
      id: 'seed-opp-flip-3',
      name: '翻转卡 · 为什么是星火',
      frontTitle: '为什么是星火？',
      frontBody: '编排、集成、治理三层能力同时做到 80 分以上，星火是少数跑通规模化的团队。\n点击翻面。',
      backTitle: '身位领先 12~18 个月',
      backBody: '自研编排引擎 + 220+ 连接器 + 治理中心，已在金融、制造、零售三大行业完成验证（示例）。',
      frontBg: '#12332F',
      frontAccent: C.teal,
      backBg: '#14304D',
      backAccent: C.goldSoft,
    },
  ];
  const flipCards = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 940 + index * 292,
      y: 618,
      width: 276,
      height: 276,
      radius: 22,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ivory, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.ivory, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio(index === 1 ? 'seed-asset-success' : 'seed-asset-chime', false)]);
    return card;
  });

  const { prev, next } = navButtons('seed-opp');
  wireNav(prev, next, 'seed-opp-tip');
  const footer = footerBrand('seed-opp-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    tamChart,
    tamNote,
    painPanel,
    ...painCards,
    ...painHotspots,
    ...flipCards,
    statGroup,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入本页自动展示口径提示；F 全屏、H 切换提示、1/2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('seed-opp-tip', 'fade'), act.wait(3200), act.hide('seed-opp-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-opp-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-solution')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-opp-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(tamChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 900 });
  animate(tamNote, 'fadeIn', { duration: 420 });
  animate(painPanel, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  painCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 120 : 80, duration: 520 });
  });
  painHotspots.forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1100 + index * 140, duration: 420 });
  });
  flipCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 160 : 80, duration: 680 });
  });
  animate(statGroup, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  statBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 1700 + index * 120, duration: 900 });
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左上角的三层市场空间（示例数据）：全球企业自动化与智能体平台 TAM 约 1800 亿元，中国智能体工作流 SAM 约 520 亿元，星火三年内可服务的 SOM 约 86 亿元，行业年度支出复合增速约 28%。再看右上角的三道坎：工具孤岛、响应迟缓、成本高企。请大家依次点击三张痛点卡右上角的热点，可以看到调研量化：知识型员工日均切换 7.4 个系统、审批平均等待 26 小时、人均每年约 420 小时重复劳动。左下角三条进度条展示了一线调研中重复劳动的时间占比：数据搬运 36%、跨系统对账 28%、报表汇总 22%。最后请三位同事依次点击下方三张翻转卡，回答「为什么是现在、为什么是工作流、为什么是星火」。可以按 H 键切换口径提示，按 F 键全屏，按 1 回到封面、按 2 进入解决方案。',
    goal: '用市场空间与一线痛点建立紧迫感：说明企业工作流正从「人找工具」走向「流程自己跑」，并给出星火切入的结构性机会。',
    points: [
      '三层市场空间（示例数据）：TAM 约 1800 亿元、SAM 约 520 亿元、SOM 约 86 亿元，行业年度支出复合增速约 28%。',
      '企业工作流的三道坎：工具孤岛（日均切换 7.4 个系统）、响应迟缓（审批平均等待 26 小时）、成本高企（人均年重复劳动约 420 小时）。',
      '知识型员工每周重复劳动中，数据搬运占 36%、跨系统对账占 28%、报表汇总占 22%（示例调研，n=1,200）。',
      '窗口期约 18 个月：闭环工作流会沉淀流程数据资产，形成越跑越准、越准越省的使用惯性。',
    ],
    question: '为什么说「单点工具解决不了工作流的问题」？',
    answer: '因为企业流程跨 CRM、ERP、工单与表格等多个系统，单点工具只能完成一个动作；只有把跨系统步骤串成闭环，才能真正减少人工搬运与等待。',
    operation: '点击三张痛点卡上的热点查看调研细节；依次点击三张翻转卡查看背面判断；按 H 键切换口径提示；按 F 键全屏；按 1 返回封面、按 2 进入解决方案；点击空白处收起提示。',
    transition: '机会摆在面前，为什么过去的企业自动化没有跑通？接下来看星火智能给出的答案：一套编排、集成、治理三层一体的智能体工作流底座。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 解决方案
function buildSolutionPage(): Page {
  const p = page(
    'seed-solution',
    '解决方案',
    { type: 'gradient', color: C.space, color2: '#12203E', angle: 160 },
    { type: 'slideLeft', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('seed-sol-kicker', '02 / 解决方案 · THE SOLUTION');
  const title = pageTitle('seed-sol-title', '解决方案：星火智能体工作流底座');
  const sub = pageSub('seed-sol-sub', '一套底座，三层能力：把工具连起来、让流程跑起来、把结果管起来。', 1000);
  const num = pageNum('seed-sol-num', '03 / 11');

  const hintBtn = headerHintButton('seed-sol-hint', '能力速览');
  wireTipButton(hintBtn, 'seed-sol-tip');
  const tipNode = tipPill(
    'seed-sol-tip',
    '产品导览小贴士',
    1130,
    166,
    460,
    44,
    '小贴士：点击产品图上的 3 个热点查看界面导览（示例界面）',
    17,
  );

  // 左上：三大产品能力标签页
  const capabilityTabs = tabs({
    id: 'seed-sol-tabs',
    name: '三大产品能力标签页',
    x: 120,
    y: 228,
    width: 760,
    height: 500,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'seed-sol-tab-connect',
        label: '连接层',
        title: '连接层 · 220+ 系统开箱即用',
        body:
          '统一连接器市场覆盖 CRM、ERP、工单、数据仓库与即时通讯，字段映射与增量同步全部可视化。\n平均 2 天完成首个系统接入，内置审计日志与权限隔离，满足企业数据合规要求。\n示例能力说明：220+ 连接器、40+ 行业模板随平台版本持续更新。',
        icon: 'link',
      },
      {
        id: 'seed-sol-tab-orchestrate',
        label: '编排层',
        title: '编排层 · 自然语言 + 画布双模式',
        body:
          '业务人员用自然语言生成流程草案，工程师在画布上精修条件分支、人工审批、异常重试与超时补偿。\n内置 40+ 行业流程模板，从线索分配到回款对账即开即用。\n示例能力说明：同一份流程定义同时服务业务与工程两种视角。',
        icon: 'layers',
      },
      {
        id: 'seed-sol-tab-govern',
        label: '治理层',
        title: '治理层 · 每一步都可追溯',
        body:
          '输入、输出、耗时与成本逐节点留痕，异常自动告警并升级到负责人。\n支持细粒度权限、数据脱敏与私有化部署，满足金融与政企的合规要求。\n示例数据：上线后平均 76% 的流程无需人工介入，平台可用性 99.95%。',
        icon: 'shield',
      },
    ],
    style: {
      accent: C.coral,
      cardBg: C.panel,
      cardBorder: C.line,
      tabBg: '#1A2748',
      activeTabColor: C.coral,
      tabColor: C.body,
      titleColor: C.ivory,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 24,
      fontSize: 20,
      titleSize: 27,
      tabSize: 21,
    },
    shadow: cardShadow,
  });

  // 左下：部署方式切换 + 动态文本
  const deployCloud = btn({
    id: 'seed-sol-btn-cloud',
    name: '部署方式 · 公有云',
    x: 24,
    y: 54,
    width: 150,
    height: 44,
    label: '公有云',
    icon: 'cloud',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...coralBtnStyle, fontSize: 18, radius: 23, paddingX: 12 },
  });
  interact(deployCloud, 'click', [act.setVar('seed_deploy_mode', '公有云')]);
  interact(deployCloud, 'doubleClick', [act.audio('seed-asset-chime', false)]);
  bindPress(deployCloud, pressClip(deployCloud));

  const deployPrivate = btn({
    id: 'seed-sol-btn-private',
    name: '部署方式 · 私有化',
    x: 186,
    y: 54,
    width: 150,
    height: 44,
    label: '私有化',
    icon: 'lock',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23, paddingX: 12 },
  });
  interact(deployPrivate, 'click', [act.setVar('seed_deploy_mode', '私有化')]);
  bindPress(deployPrivate, pressClip(deployPrivate));

  const deployHybrid = btn({
    id: 'seed-sol-btn-hybrid',
    name: '部署方式 · 混合云',
    x: 348,
    y: 54,
    width: 150,
    height: 44,
    label: '混合云',
    icon: 'layers',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23, paddingX: 12 },
  });
  interact(deployHybrid, 'click', [act.setVar('seed_deploy_mode', '混合云')]);
  interact(deployHybrid, 'doubleClick', [act.audio('seed-asset-success', false)]);
  bindPress(deployHybrid, pressClip(deployHybrid));

  const deployGroup = group(
    [
      shape('roundRect', {
        id: 'seed-sol-deploy-bg',
        name: '部署方式底板',
        x: 0,
        y: 0,
        width: 760,
        height: 148,
        radius: 24,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-sol-deploy-title',
        name: '部署方式标题',
        x: 24,
        y: 12,
        width: 400,
        height: 32,
        text: '部署方式（点击切换）',
        style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'seed-sol-deploy-readout',
        name: '当前部署方案动态读数',
        x: 430,
        y: 12,
        width: 306,
        height: 32,
        text: '当前方案：{{seed_deploy_mode}}',
        style: { fontSize: 20, fontWeight: 700, color: C.goldSoft, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      deployCloud,
      deployPrivate,
      deployHybrid,
      t({
        id: 'seed-sol-deploy-note',
        name: '部署方式说明',
        x: 24,
        y: 100,
        width: 712,
        height: 44,
        text: '公有云适合快速试点，私有化满足金融与政企合规，混合云兼顾弹性与安全；大型集团客户多采用私有化 + 混合云组合部署（示例）。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.4 },
      }),
    ],
    { id: 'seed-sol-deploy', name: '部署方式切换卡', x: 120, y: 744, width: 760, height: 148 },
  );

  // 右上：原创产品界面示意 + 热区导览
  const art = img({
    id: 'seed-sol-art',
    name: '星火工作台界面示意插画',
    x: 900,
    y: 228,
    width: 900,
    height: 540,
    assetId: 'seed-asset-product',
    fit: 'contain',
    radius: 26,
    border: { color: C.line, width: 2, opacity: 1 },
    alt: '原创界面示意：星火工作台左侧为工作流导航与连接器入口，中间画布上排列触发、补全画像、智能分派与回写复盘四个节点并由箭头相连，右侧运行洞察面板显示成功率 94%、平均耗时 42 秒与自动通过 78%。',
    shadow: cardShadow,
  });
  const artCap = t({
    id: 'seed-sol-cap',
    name: '产品界面图示说明',
    x: 900,
    y: 776,
    width: 900,
    height: 30,
    text: '图 2 · 星火工作台：画布编排 + 运行洞察 + 连接器市场（原创界面示意）',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const autoHot = (id: string, name: string, x: number, y: number, label: string, tip: string, color: string, labelPosition: 'right' | 'left' | 'top' | 'bottom') => {
    const hot = hotspot({
      id,
      name,
      x,
      y,
      width: 52,
      height: 52,
      label,
      tip,
      color,
      labelColor: C.ivory,
      labelPosition,
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  };
  const hotCanvas = autoHot(
    'seed-sol-hot-canvas',
    '热点 · 画布编排',
    1118,
    344,
    '画布编排',
    '画布编排：拖拽节点、配置条件分支与人工审批，业务与工程共享同一份流程定义（示例界面）。',
    C.coral,
    'right',
  );
  const hotInsight = autoHot(
    'seed-sol-hot-insight',
    '热点 · 运行洞察',
    1600,
    426,
    '运行洞察',
    '运行洞察：实时查看成功率、平均耗时与自动通过率，异常自动告警并升级到负责人（示例数据）。',
    C.gold,
    'left',
  );
  const hotConnector = autoHot(
    'seed-sol-hot-connector',
    '热点 · 连接器市场',
    930,
    696,
    '连接器市场',
    '连接器市场：220+ 系统连接器开箱即用，平均 2 天完成首个系统接入（示例能力说明）。',
    C.teal,
    'right',
  );

  // 右下：三条能力指标
  const kpiSpecs = [
    { key: '1', x: 900, value: '2 天', label: '首个系统接入', iconName: 'zap', color: C.coral, tint: '#3A2118' },
    { key: '2', x: 1206, value: '76%', label: '流程无需人工介入', iconName: 'target', color: C.teal, tint: '#12332F' },
    { key: '3', x: 1512, value: '99.95%', label: '平台可用性（示例）', iconName: 'shield', color: C.gold, tint: '#2A2414' },
  ];
  const kpiCards = kpiSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `seed-sol-kpi-${spec.key}-bg`,
          name: '能力指标底板',
          x: 0,
          y: 0,
          width: 288,
          height: 76,
          radius: 18,
          fill: { type: 'solid', color: C.panel },
          stroke: { color: C.line, width: 2, opacity: 1 },
        }),
        icon({
          id: `seed-sol-kpi-${spec.key}-icon`,
          name: '能力指标图标',
          x: 16,
          y: 18,
          width: 40,
          height: 40,
          icon: spec.iconName,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.tint },
          radius: 12,
        }),
        t({
          id: `seed-sol-kpi-${spec.key}-val`,
          name: '能力指标数值',
          x: 68,
          y: 8,
          width: 204,
          height: 34,
          text: spec.value,
          style: { fontSize: 24, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `seed-sol-kpi-${spec.key}-label`,
          name: '能力指标说明',
          x: 68,
          y: 44,
          width: 204,
          height: 24,
          text: spec.label,
          style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `seed-sol-kpi-${spec.key}`, name: `能力指标 · ${spec.label}`, x: spec.x, y: 818, width: 288, height: 76 },
    ),
  );

  const { prev, next } = navButtons('seed-sol');
  wireNav(prev, next, 'seed-sol-tip');
  const footer = footerBrand('seed-sol-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    capabilityTabs,
    deployGroup,
    art,
    artCap,
    hotCanvas,
    hotInsight,
    hotConnector,
    ...kpiCards,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-sol-tip', 'fade'), act.wait(3200), act.hide('seed-sol-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-sol-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-opportunity')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-product')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-sol-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(capabilityTabs, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 600 });
  animate(deployGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 680 });
  animate(artCap, 'fadeIn', { duration: 420 });
  [hotCanvas, hotInsight, hotConnector].forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1150 + index * 150, duration: 420 });
  });
  kpiCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 1320 + index * 130, duration: 520 });
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先请大家依次点击左侧三个标签页，看星火智能体工作流底座的三层能力。连接层：220+ 系统连接器开箱即用，字段映射与增量同步可视化，平均 2 天完成首个系统接入；编排层：业务人员用自然语言生成流程草案，工程师在画布上精修条件分支、人工审批、异常重试与超时补偿，内置 40+ 行业流程模板；治理层：每个节点的输入、输出、耗时与成本逐节点留痕，支持细粒度权限、数据脱敏与私有化部署，上线后平均 76% 的流程无需人工介入。右侧是原创的星火工作台界面示意，请点击图上的三个热点：画布编排、运行洞察与连接器市场。再看左下角：点击「公有云」「私有化」「混合云」切换部署方式，右侧动态文本会实时更新当前方案；如果是大型政企，我们通常建议私有化或混合云。按 H 键可以切换小贴士，按 F 键全屏，按 1 返回上一页、按 2 进入产品演示。',
    goal: '讲清星火智能「连接层 + 编排层 + 治理层」三层一体的产品底座，并用界面示意与热区导览让投资人直观看到产品形态与部署弹性。',
    points: [
      '连接层：220+ 系统连接器开箱即用，平均 2 天完成首个系统接入，内置审计日志与权限隔离（示例）。',
      '编排层：自然语言 + 画布双模式，条件分支、人工审批、异常重试与超时补偿全部可视化，内置 40+ 行业模板。',
      '治理层：逐节点留痕、异常告警升级、细粒度权限与私有化部署；上线后平均 76% 的流程无需人工介入（示例数据）。',
      '三种部署方式：公有云适合快速试点，私有化满足金融与政企合规，混合云兼顾弹性与安全。',
    ],
    question: '如果客户是大型银行，你会推荐哪种部署方式？为什么？',
    answer: '推荐私有化或混合云部署：核心数据留在行内，满足合规与审计要求；同时通过混合云接入部分弹性算力与生态模板。',
    operation: '依次点击「连接层」「编排层」「治理层」标签页；点击产品界面图上的三个热点查看导览；点击「公有云 / 私有化 / 混合云」观察动态文本变化；点击「能力速览」或悬停「下一页」查看小贴士；双击按钮可播放提示音。',
    transition: '能力讲清楚了，接下来把镜头切到真实使用现场：跟着一条「客户入驻」工作流，看看这些能力怎样在 42 秒内跑完一个工单。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 产品演示
function buildProductPage(): Page {
  const p = page(
    'seed-product',
    '产品演示',
    { type: 'gradient', color: C.spaceDeep, color2: '#111E3C', angle: 150 },
    { type: 'zoom', duration: 560, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('seed-demo-kicker', '03 / 产品演示 · PRODUCT WALKTHROUGH');
  const title = pageTitle('seed-demo-title', '产品演示：从工单到回款，一条工作流跑完');
  const sub = pageSub(
    'seed-demo-sub',
    '跟着步骤条走一遍「客户入驻」全流程：自动接入、智能分派、审核审批、回写复盘。',
    1000,
  );
  const num = pageNum('seed-demo-num', '04 / 11');

  const hintBtn = headerHintButton('seed-demo-hint', '演示提示');
  wireTipButton(hintBtn, 'seed-demo-tip');
  const tipNode = tipPill(
    'seed-demo-tip',
    '产品演示提示',
    1130,
    166,
    460,
    44,
    '小贴士：点击热点看节点说明，翻转卡片看两条核心亮点',
    17,
  );

  // 上方：客户入驻四步工作流步骤条
  const workflowStepper = stepper({
    id: 'seed-demo-stepper',
    name: '客户入驻四步工作流步骤条',
    x: 120,
    y: 228,
    width: 1680,
    height: 196,
    orientation: 'horizontal',
    activeIndex: 1,
    clickable: true,
    variableName: 'seed_demo_step',
    steps: [
      { id: 'seed-demo-step-1', title: '触发与接入', desc: '监听 CRM 新工单，自动补齐客户画像与合同信息。', icon: 'zap' },
      { id: 'seed-demo-step-2', title: '智能分派', desc: '按行业、区域与负载评分，3 秒内分派负责人。', icon: 'send' },
      { id: 'seed-demo-step-3', title: '审核与审批', desc: '核对折扣与信用额度，超阈值自动转人工审批。', icon: 'shield' },
      { id: 'seed-demo-step-4', title: '回写与复盘', desc: '回写 ERP 与工单系统，自动生成周报并标注异常。', icon: 'refresh' },
    ],
    style: {
      accent: C.coral,
      doneColor: C.teal,
      lineColor: '#31446F',
      titleColor: C.ivory,
      descColor: C.body,
      cardBg: C.panel,
      borderColor: C.line,
      titleSize: 21,
      descSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 左下：互动问答
  const demoQuiz = quiz({
    id: 'seed-demo-quiz',
    name: '产品演示互动问答',
    x: 120,
    y: 448,
    width: 740,
    height: 452,
    prefix: '互动问答 · 产品演示',
    question: '哪一项最能体现星火工作流「结果可衡量」？',
    options: [
      { id: 'seed-demo-opt-a', text: '每次运行都记录耗时、成本与成功率，并自动生成周报', correct: true },
      { id: 'seed-demo-opt-b', text: '流程只能由工程师在后台手动修改', correct: false },
      { id: 'seed-demo-opt-c', text: '异常发生时没有任何告警与升级机制', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_demo_quiz',
    explanation: '星火工作台为每次运行记录耗时、成本与成功率，异常自动告警并升级到负责人；流程由业务与工程共同维护，而不是锁在后台。',
    correctText: '答对了！可衡量、可追溯，是规模化自动化的前提。',
    wrongText: '再想想：哪个选项体现了「运行结果可被记录、衡量与追溯」？',
    style: {
      questionColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      optionBg: C.panel2,
      optionHoverBg: '#25365F',
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 18,
      questionSize: 23,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 中下：原创管线插画 + 热点
  const pipelineArt = img({
    id: 'seed-demo-art',
    name: '客户入驻自动化管线插画',
    x: 884,
    y: 448,
    width: 456,
    height: 304,
    assetId: 'seed-asset-pipeline',
    fit: 'contain',
    radius: 22,
    border: { color: C.line, width: 2, opacity: 1 },
    alt: '原创流程示意：客户入驻自动化管线分为触发与接入、智能分派、审核与审批、回写与复盘四个阶段，底部标注端到端结果：平均 42 秒、人工干预率 14%、客户满意度 4.8 / 5、自动化覆盖率 78%（示例数据）。',
    shadow: cardShadow,
  });
  const pipelineCap = t({
    id: 'seed-demo-cap',
    name: '管线插画说明',
    x: 884,
    y: 760,
    width: 456,
    height: 28,
    text: '图 3 · 客户入驻自动化管线（原创示意）',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const pipelineNote = t({
    id: 'seed-demo-img-note',
    name: '管线插画导览说明',
    x: 884,
    y: 798,
    width: 456,
    height: 90,
    text: '点击图上的 3 个热点：了解触发、分派与审批的关键设计；双击热点可播放提示音。四个阶段与底部指标均为示例数据，仅用于演示流程闭环与衡量方式。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const makePipelineHot = (id: string, name: string, x: number, y: number, label: string, tip: string, color: string) => {
    const hot = hotspot({
      id,
      name,
      x,
      y,
      width: 48,
      height: 48,
      label,
      tip,
      color,
      labelColor: C.ivory,
      labelPosition: 'bottom',
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  };
  const hotTrigger = makePipelineHot(
    'seed-demo-hot-a',
    '热点 · 触发与接入',
    942,
    564,
    '触发',
    '触发与接入：CRM 新工单创建后自动触发流程，连接器在 3 秒内补齐客户画像与合同信息（示例）。',
    C.coral,
  );
  const hotRoute = makePipelineHot(
    'seed-demo-hot-b',
    '热点 · 智能分派',
    1052,
    564,
    '分派',
    '智能分派：按行业、区域与当前负载评分，3 秒内分派到最合适的负责人，准确率 96%（示例数据）。',
    C.gold,
  );
  const hotApprove = makePipelineHot(
    'seed-demo-hot-c',
    '热点 · 审核与审批',
    1162,
    564,
    '审批',
    '审核与审批：自动核对折扣与信用额度，超过阈值自动转人工审批并全程留痕（示例）。',
    C.teal,
  );

  // 右下：两张翻转卡（核心亮点）
  const highlightFlipA = flip({
    id: 'seed-demo-flip-1',
    name: '翻转卡 · 核心亮点双模式编排',
    x: 1380,
    y: 448,
    width: 420,
    height: 216,
    radius: 22,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '核心亮点 ① 双模式编排',
      body: '业务用自然语言生成流程草案，工程师在画布上精修。\n点击翻面看价值。',
      background: C.panel2,
      color: C.ivory,
      accent: C.coral,
    },
    back: {
      title: '同一份定义，两种视角',
      body: '产品、运营与工程围绕同一份流程定义协作，需求到上线周期从 2 周缩短到 2 天（示例数据）。',
      background: '#3A2118',
      color: C.ivory,
      accent: C.gold,
    },
  });
  animate(highlightFlipA, 'hoverLift');
  interact(highlightFlipA, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const highlightFlipB = flip({
    id: 'seed-demo-flip-2',
    name: '翻转卡 · 核心亮点结果可衡量',
    x: 1380,
    y: 680,
    width: 420,
    height: 216,
    radius: 22,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '核心亮点 ② 结果可衡量',
      body: '每次运行记录耗时、成本与成功率，异常自动升级。\n点击翻面看价值。',
      background: '#12332F',
      color: C.ivory,
      accent: C.teal,
    },
    back: {
      title: '把自动化算成一本账',
      body: '管理者按流程看到节省工时与投入产出，续约谈判有据可依；自动通过率 78%、异常升级率 6%（示例数据）。',
      background: '#14304D',
      color: C.ivory,
      accent: C.goldSoft,
    },
  });
  animate(highlightFlipB, 'hoverLift');
  interact(highlightFlipB, 'doubleClick', [act.audio('seed-asset-success', false)]);

  const { prev, next } = navButtons('seed-demo');
  wireNav(prev, next, 'seed-demo-tip');
  const footer = footerBrand('seed-demo-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    workflowStepper,
    demoQuiz,
    pipelineArt,
    pipelineCap,
    pipelineNote,
    hotTrigger,
    hotRoute,
    hotApprove,
    highlightFlipA,
    highlightFlipB,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-demo-tip', 'fade'), act.wait(3200), act.hide('seed-demo-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-demo-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-solution')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-business')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-demo-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(workflowStepper, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 620 });
  animate(demoQuiz, 'slideInLeft', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(pipelineArt, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 640 });
  animate(pipelineCap, 'fadeIn', { duration: 420 });
  animate(pipelineNote, 'fadeIn', { duration: 420 });
  [hotTrigger, hotRoute, hotApprove].forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1350 + index * 140, duration: 420 });
  });
  animate(highlightFlipA, 'card-flip', { startMode: 'withPrev', delay: 180, duration: 680 });
  animate(highlightFlipB, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 680 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '请一位同事点击上方步骤条，我们按「客户入驻」走一遍完整流程：第一步触发与接入，CRM 新工单创建后自动触发，连接器在 3 秒内补齐客户画像与合同信息；第二步智能分派，按行业、区域与当前负载评分，3 秒内分派到最合适的负责人，准确率 96%；第三步审核与审批，系统自动核对折扣与信用额度，超过阈值自动转人工审批并全程留痕；第四步回写与复盘，结果回写 ERP 与工单系统，自动生成周报并标注异常。右侧是客户入驻自动化管线的原创示意，请依次点击三个热点查看触发、分派与审批的关键设计；下方两张翻转卡请两位同事点击翻面，读出两条核心亮点：双模式编排与结果可衡量。接着完成左下角互动问答：正确答案是 A——每次运行都记录耗时、成本与成功率，并自动生成周报；选错也没有关系，可以点击「再做一次」。示例数据：端到端平均 42 秒、人工干预率 14%、自动化覆盖率 78%、客户满意度 4.8 / 5。',
    goal: '用一条「客户入驻」工作流把产品能力落到可感知的流程里，让投资人看到双模式编排与结果可衡量的差异化价值。',
    points: [
      '四步工作流：触发与接入 → 智能分派 → 审核与审批 → 回写与复盘，每一步都有明确的量化指标。',
      '示例数据：端到端平均处理 42 秒，分派准确率 96%，自动通过率 78%，异常升级率 6%，自动化覆盖率 78%。',
      '核心亮点一：自然语言与画布双模式编排，业务与工程围绕同一份流程定义协作，需求到上线从 2 周缩短到 2 天（示例）。',
      '核心亮点二：结果可衡量，每次运行记录耗时、成本与成功率，异常自动告警并升级到负责人。',
    ],
    question: '为什么「结果可衡量」对规模化自动化这么重要？',
    answer: '因为只有把每次运行的耗时、成本与成功率记录清楚，管理者才能算出投入产出、定位异常，并在续约与扩编时用数据说话。',
    operation: '点击上方步骤条切换四个阶段；依次点击管线图上的三个热点；点击两张翻转卡翻面；完成左下角互动问答；点击「演示提示」或悬停「下一页」查看小贴士；双击按钮与热点可播放提示音。',
    transition: '产品跑得通，还要算得清。下面进入商业模式：星火如何收费、毛利如何、单位经济是否健康。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 商业模式
function buildBusinessPage(): Page {
  const p = page(
    'seed-business',
    '商业模式',
    { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('seed-biz-kicker', '04 / 商业模式 · BUSINESS MODEL');
  const title = pageTitle('seed-biz-title', '商业模式：订阅 + 用量 + 生态分成');
  const sub = pageSub(
    'seed-biz-sub',
    '以年费订阅为基本盘，按运行量计费放量，再用模板与连接器生态抬高毛利。',
    1000,
  );
  const num = pageNum('seed-biz-num', '05 / 11');

  const hintBtn = headerHintButton('seed-biz-hint', '定价口径');
  wireTipButton(hintBtn, 'seed-biz-tip');
  const tipNode = tipPill(
    'seed-biz-tip',
    '定价口径提示',
    1130,
    166,
    460,
    44,
    '订阅占 58%，经常性收入占 85%（示例数据）',
    17,
  );

  // 左上：收入构成与定价表
  const revenueTable = table({
    id: 'seed-biz-table',
    name: '收入构成与定价表（示例数据）',
    x: 120,
    y: 228,
    width: 760,
    height: 240,
    columns: ['收入构成', '计费方式', '2026 占比', '毛利率'],
    rows: [
      ['平台订阅', '按坐席年付', '58%', '82%'],
      ['智能体运行量', '按任务阶梯计费', '27%', '74%'],
      ['生态与模板', '上架分成 + 增值', '11%', '88%'],
      ['实施与培训', '项目一次性', '4%', '46%'],
      ['合计', '订阅 + 用量为主', '100%', '80%'],
    ],
    columnWeights: [1.25, 1.6, 0.85, 0.7],
    style: {
      headerBg: C.coral,
      headerColor: C.onCoral,
      rowBg: C.panel,
      altRowBg: C.panel2,
      borderColor: C.line,
      borderWidth: 1,
      textColor: '#E7ECF6',
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 16,
      rowHeight: 40,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const revenueNote = t({
    id: 'seed-biz-note',
    name: '商业模式说明',
    x: 120,
    y: 474,
    width: 760,
    height: 84,
    text: '定价逻辑（示例）：平台订阅按坐席年付，形成稳定的经常性收入；智能体运行量按任务阶梯计费，随使用深度自然放量；生态与模板分成与伙伴共享长尾行业收益；实施与培训只做一次性交付，刻意控制在收入的 4% 以内。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  // 左下：单位经济填空
  const econFill = fillBlank({
    id: 'seed-biz-fill',
    name: '单位经济模型填空',
    x: 120,
    y: 562,
    width: 760,
    height: 338,
    prefix: '',
    question: '单位经济模型（示例数据）：CAC 约 ______ 万元，三年 LTV 约 ______ 万元，LTV / CAC ≈ ______ 倍。',
    blanks: [
      { id: 'seed-biz-blank-1', label: '① 客户获取成本 CAC（万元）', placeholder: '填写数字', answers: ['12', '12万', '12 万'], width: 160 },
      { id: 'seed-biz-blank-2', label: '② 三年客户终身价值 LTV（万元）', placeholder: '填写数字', answers: ['48', '48万', '48 万'], width: 160 },
      { id: 'seed-biz-blank-3', label: '③ LTV / CAC 倍数（倍）', placeholder: '填写数字', answers: ['4', '4.0', '4倍', '4.0 倍'], width: 160 },
    ],
    explanation: 'CAC 12 万元、三年 LTV 48 万元，LTV / CAC = 4.0 倍；回本周期约 14 个月，综合毛利率 80%（示例数据）。',
    correctText: '算对了！LTV / CAC 达到 4.0 倍，单位经济健康。',
    wrongText: '还有空没填对：CAC 12 万、LTV 48 万、倍数 4.0，再核对一下。',
    variableName: 'seed_econ_fill',
    style: {
      questionColor: C.ivory,
      textColor: C.body,
      cardBg: C.panel,
      cardBorder: C.line,
      inputBg: C.panel2,
      inputBorder: '#3A4C78',
      focusColor: C.coral,
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 19,
      questionSize: 20,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：收入来源与客户场景连线配对
  const revenueMatch = matching({
    id: 'seed-biz-match',
    name: '收入来源与客户场景连线配对',
    x: 920,
    y: 228,
    width: 880,
    height: 430,
    prompt: '连线配对：把收入来源与典型客户场景连起来',
    leftTitle: '收入来源',
    rightTitle: '典型客户场景',
    pairs: [
      { id: 'seed-biz-pair-1', left: '平台订阅', right: '金融与制造企业的流程自动化团队' },
      { id: 'seed-biz-pair-2', left: '智能体运行量', right: '电商大促期的客服与工单峰值' },
      { id: 'seed-biz-pair-3', left: '生态与模板分成', right: '咨询伙伴交付的行业模板包' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'seed_revenue_match',
    explanation: '订阅提供可预测的经常性收入，运行量随客户使用深度增长，生态分成让伙伴帮我们覆盖长尾行业。',
    correctText: '配对全部正确！三种收入来源对应三类典型场景。',
    wrongText: '还有没配对正确的：想想每类收入最常出现在什么使用场景。',
    style: {
      promptColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      activeColor: '#25365F',
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      accent: C.coral,
      fontSize: 19,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：单位经济速览卡（与填空题数字一致）
  const econSpecs = [
    { key: '1', value: '12 万', label: 'CAC 获客成本', color: C.coral },
    { key: '2', value: '48 万', label: '三年 LTV 净收入', color: C.gold },
    { key: '3', value: '4.0×', label: 'LTV / CAC', color: C.teal },
    { key: '4', value: '14 个月', label: '回本周期', color: C.coralSoft },
  ];
  const econProgress = progress({
    id: 'seed-biz-econ-progress',
    name: '综合毛利率进度条',
    x: 24,
    y: 172,
    width: 760,
    height: 24,
    value: 80,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.coral,
    fillColor2: C.gold,
    radius: 12,
    showLabel: true,
    labelColor: C.ivory,
    fontSize: 18,
    labelPosition: 'right',
  });
  const econGroup = group(
    [
      shape('roundRect', {
        id: 'seed-biz-econ-bg',
        name: '单位经济速览底板',
        x: 0,
        y: 0,
        width: 880,
        height: 226,
        radius: 24,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-biz-econ-title',
        name: '单位经济速览标题',
        x: 24,
        y: 14,
        width: 832,
        height: 34,
        text: '单位经济速览（示例数据，与左侧填空题一致）',
        style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...econSpecs.flatMap((spec, index) => [
        t({
          id: `seed-biz-econ-val-${spec.key}`,
          name: `单位经济数值 · ${spec.label}`,
          x: 24 + index * 212,
          y: 52,
          width: 196,
          height: 44,
          text: spec.value,
          style: { fontSize: 32, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `seed-biz-econ-label-${spec.key}`,
          name: `单位经济标签 · ${spec.label}`,
          x: 24 + index * 212,
          y: 98,
          width: 196,
          height: 26,
          text: spec.label,
          style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      t({
        id: 'seed-biz-econ-progress-label',
        name: '毛利率目标说明',
        x: 24,
        y: 136,
        width: 520,
        height: 28,
        text: '综合毛利率 80% · 目标 ≥ 78%（示例数据）',
        style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      econProgress,
    ],
    { id: 'seed-biz-econ', name: '单位经济速览卡', x: 920, y: 674, width: 880, height: 226 },
  );

  const { prev, next } = navButtons('seed-biz');
  wireNav(prev, next, 'seed-biz-tip');
  const footer = footerBrand('seed-biz-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    revenueTable,
    revenueNote,
    econFill,
    revenueMatch,
    econGroup,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-biz-tip', 'fade'), act.wait(3200), act.hide('seed-biz-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-biz-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-product')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-competition')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-biz-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(revenueTable, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 600 });
  animate(revenueNote, 'fadeIn', { duration: 420 });
  animate(econFill, 'slideInLeft', { startMode: 'withPrev', delay: 140, duration: 600 });
  animate(revenueMatch, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(econGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 580 });
  animate(econProgress, 'barFill', { startMode: 'delay', delay: 1750, duration: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左上角收入构成表（示例数据）：平台订阅占 58%、毛利率 82%，按坐席年付，是最稳定的基本盘；智能体运行量占 27%、毛利率 74%，按任务阶梯计费，客户用得越深收入越大；生态与模板分成占 11%、毛利率 88%；实施与培训只占 4%，我们刻意控制项目制收入占比，让整体毛利率达到 80%，经常性收入占比 85%、净收入留存率 NRR 132%。请一位同事完成右侧连线配对：平台订阅对应金融与制造企业的流程自动化团队，智能体运行量对应电商大促期的客服与工单峰值，生态与模板分成对应咨询伙伴交付的行业模板包。再请一位同事完成左下角单位经济填空：CAC 约 12 万元、三年 LTV 约 48 万元、LTV / CAC ≈ 4.0 倍，回本周期约 14 个月，与右下角速览卡的数字一致。按 H 键切换定价口径提示，按 F 键全屏，按 1 返回产品演示、按 2 进入市场与竞争。',
    goal: '讲清星火的收入结构、定价方式与健康的单位经济：订阅为基本盘、用量为增长引擎、生态为毛利补充，LTV / CAC 达到 4.0 倍。',
    points: [
      '收入构成（示例数据）：平台订阅 58%、智能体运行量 27%、生态与模板 11%、实施与培训 4%，综合毛利率 80%。',
      '经常性收入占比 85%、净收入留存率 NRR 132%，收入质量高、可预测性强。',
      '单位经济：CAC 12 万元、三年 LTV 48 万元、LTV / CAC = 4.0 倍、回本周期约 14 个月。',
      '三种收入来源对应三类典型场景：订阅对应流程自动化团队，运行量对应大促峰值，生态分成对应咨询伙伴模板包。',
    ],
    question: '为什么星火要刻意控制实施与培训收入的占比？',
    answer: '实施与培训是项目制收入、毛利率只有 46%，占比过高会拉低整体毛利和估值倍数；星火更希望靠标准化订阅与用量收入实现可复制的规模增长。',
    operation: '阅读收入构成表；完成右下角连线配对并点击检查；在填空卡依次输入 12、48、4.0 并提交检查；点击「定价口径」或悬停「下一页」查看小贴士；按 H 键切换提示；按 F 键全屏；点击空白处收起提示。',
    transition: '商业模式算得清，还要看我们在市场上的位置：面对国际巨头、协同套件与开源框架，星火的差异化身位在哪里？',
  });
  return p;
}

// ---------------------------------------------------------------- 06 市场与竞争
function buildCompetitionPage(): Page {
  const p = page(
    'seed-competition',
    '市场与竞争',
    { type: 'gradient', color: '#070C19', color2: '#101B36', angle: 150 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('seed-comp-kicker', '05 / 市场与竞争 · MARKET & MOAT');
  const title = pageTitle('seed-comp-title', '市场与竞争：在「编排深度 × 治理能力」上建立身位');
  const sub = pageSub(
    'seed-comp-sub',
    '行业里不缺单点工具，缺的是能规模化落地的智能体工作流底座。',
    1000,
  );
  const num = pageNum('seed-comp-num', '06 / 11');

  const hintBtn = headerHintButton('seed-comp-hint', '竞争口径');
  wireTipButton(hintBtn, 'seed-comp-tip');
  const tipNode = tipPill(
    'seed-comp-tip',
    '竞争评分口径提示',
    1130,
    166,
    460,
    44,
    '小贴士：评分为行业访谈与公开资料整理的综合示意（示例）',
    17,
  );

  // 左上：六维能力雷达图（4 家对比）
  const radar = chart({
    id: 'seed-comp-radar',
    name: '六维能力雷达图（四家对比）',
    x: 120,
    y: 228,
    width: 760,
    height: 440,
    chartType: 'radar',
    title: '六维能力对比（示例评分 · 满分 100）',
    categories: ['编排深度', '集成广度', '治理合规', '交付效率', '单位成本', '生态开放'],
    series: [
      { name: '星火智能', values: [92, 86, 90, 88, 84, 82], color: C.coral },
      { name: '国际流程巨头 A', values: [78, 92, 88, 62, 58, 74], color: C.blue },
      { name: '国内协同 SaaS B', values: [64, 70, 60, 78, 80, 66], color: C.gold },
      { name: '开源编排框架 C', values: [70, 58, 48, 66, 92, 78], color: C.teal },
    ],
    options: {
      palette: [C.coral, C.blue, C.gold, C.teal],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      radarShape: 'polygon',
      pointRadius: 5,
      fontSize: 15,
      titleSize: 21,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      background: C.panel,
      radius: 26,
      padding: 22,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const radarNote = t({
    id: 'seed-comp-radar-note',
    name: '竞争评分说明',
    x: 120,
    y: 676,
    width: 760,
    height: 52,
    text: '评分为行业访谈与公开资料整理的综合示意，仅用于说明竞争身位；评分口径覆盖产品能力、交付周期、客户访谈与公开案例，满分 100 分（示例数据）。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.42 },
  });

  // 左下：三条护城河（芯片 + 热点）
  const moatSpecs = [
    {
      key: '1',
      x: 20,
      title: '数据飞轮',
      desc: '220+ 连接器沉淀跨系统映射与运行数据',
      hotLabel: '护城河 1',
      hotTip: '数据飞轮：每接入一个系统就沉淀一份字段映射与流程运行样本，新客户上线越来越快（示例）。',
    },
    {
      key: '2',
      x: 266,
      title: '流程资产',
      desc: '40+ 行业模板覆盖线索、回款与工单',
      hotLabel: '护城河 2',
      hotTip: '流程资产：40+ 行业模板来自真实交付，模板复用率 68%，显著缩短首单上线周期（示例数据）。',
    },
    {
      key: '3',
      x: 512,
      title: '治理壁垒',
      desc: '审计留痕、脱敏与私有化三件套',
      hotLabel: '护城河 3',
      hotTip: '治理壁垒：金融与政企客户要求逐节点审计、数据脱敏与私有化部署，替换成本高（示例）。',
    },
  ];
  const moatGroup = group(
    [
      shape('roundRect', {
        id: 'seed-comp-moat-bg',
        name: '护城河面板底板',
        x: 0,
        y: 0,
        width: 760,
        height: 150,
        radius: 24,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-comp-moat-title',
        name: '护城河面板标题',
        x: 20,
        y: 10,
        width: 720,
        height: 30,
        text: '三条护城河（点击热点了解细节）',
        style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...moatSpecs.flatMap((spec) => [
        shape('roundRect', {
          id: `seed-comp-chip-${spec.key}-bg`,
          name: `护城河芯片底板 · ${spec.title}`,
          x: spec.x,
          y: 46,
          width: 228,
          height: 90,
          radius: 16,
          fill: { type: 'solid', color: C.panel2 },
          stroke: { color: C.lineSoft, width: 2, opacity: 1 },
        }),
        t({
          id: `seed-comp-chip-${spec.key}-title`,
          name: `护城河标题 · ${spec.title}`,
          x: spec.x + 14,
          y: 54,
          width: 150,
          height: 28,
          text: spec.title,
          style: { fontSize: 17, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-comp-chip-${spec.key}-desc`,
          name: `护城河说明 · ${spec.title}`,
          x: spec.x + 14,
          y: 86,
          width: 148,
          height: 42,
          text: spec.desc,
          style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
        }),
      ]),
    ],
    { id: 'seed-comp-moat', name: '三条护城河面板', x: 120, y: 740, width: 760, height: 150 },
  );

  const moatHotspots = moatSpecs.map((spec) => {
    const hot = hotspot({
      id: `seed-comp-hot-${spec.key}`,
      name: `${spec.hotLabel}热点`,
      x: 120 + spec.x + 170,
      y: 802,
      width: 44,
      height: 44,
      label: spec.hotLabel,
      tip: spec.hotTip,
      color: C.coral,
      labelColor: C.ivory,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  });

  // 右上：竞争维度标签页
  const compTabs = tabs({
    id: 'seed-comp-tabs',
    name: '竞争维度标签页',
    x: 920,
    y: 228,
    width: 880,
    height: 294,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'seed-comp-tab-orch',
        label: '编排深度',
        title: '编排深度：复杂流程一次编排到位',
        body:
          '支持条件分支、并行网关、人工审批与异常补偿；同一份流程可在画布与自然语言之间来回切换。\n对比：开源框架灵活，但需要工程团队自建治理与监控；单点工具只能完成单一动作，跨系统仍需人工衔接。',
        icon: 'layers',
      },
      {
        id: 'seed-comp-tab-govern',
        label: '治理与安全',
        title: '治理与安全：让 IT 敢把核心流程交出来',
        body:
          '逐节点审计、细粒度权限、数据脱敏与私有化部署，满足金融与政企合规要求。\n对比：国际流程巨头治理成熟，但本地化交付与部署周期通常需要 8 周以上（示例）。',
        icon: 'shield',
      },
      {
        id: 'seed-comp-tab-eco',
        label: '生态与成本',
        title: '生态与成本：用模板和伙伴摊薄交付成本',
        body:
          '40+ 行业模板与 220+ 连接器随平台持续更新；伙伴交付分成模式覆盖长尾行业。\n对比：开源框架单位订阅成本低，但企业要自担集成、运维与治理成本（示例）。',
        icon: 'users',
      },
    ],
    style: {
      accent: C.coral,
      cardBg: C.panel,
      cardBorder: C.line,
      tabBg: '#1A2748',
      activeTabColor: C.coral,
      tabColor: C.body,
      titleColor: C.ivory,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 24,
      fontSize: 18,
      titleSize: 24,
      tabSize: 19,
    },
    shadow: cardShadow,
  });

  // 右中：试点满意度与续费意向柱状图
  const positioningChart = chart({
    id: 'seed-comp-bar',
    name: '同台试点满意度与续费意向柱状图',
    x: 920,
    y: 540,
    width: 880,
    height: 250,
    chartType: 'bar',
    title: '同台试点：满意度与续费意向对比（示例评分）',
    categories: ['单点工具', '协同套件', '开源框架', '国际巨头', '星火智能'],
    series: [
      { name: '试点满意度', values: [62, 72, 66, 82, 91], color: C.blue },
      { name: '续费意向', values: [58, 70, 64, 80, 93], color: C.coral },
    ],
    options: {
      palette: [C.blue, C.coral],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      fontSize: 15,
      titleSize: 20,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      barRadius: 8,
      background: C.panel,
      radius: 24,
      padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const compConclusion = t({
    id: 'seed-comp-bar-note',
    name: '竞争定位结论',
    x: 920,
    y: 798,
    width: 880,
    height: 102,
    text: '定位结论：星火智能在编排深度与治理能力上领先；在 12 家客户同台试点中，星火智能满意度 91 分、续费意向 93 分，部署周期比国际巨头缩短约 60%，综合单位成本比开源自建低约 35%。我们判断：未来 24 个月的竞争焦点将从「能不能编排」转向「能不能在合规前提下规模化交付」，这正是星火的优势区间（示例数据）。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const { prev, next } = navButtons('seed-comp');
  wireNav(prev, next, 'seed-comp-tip');
  const footer = footerBrand('seed-comp-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    radar,
    radarNote,
    moatGroup,
    ...moatHotspots,
    compTabs,
    positioningChart,
    compConclusion,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-comp-tip', 'fade'), act.wait(3200), act.hide('seed-comp-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-comp-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-business')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-growth')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-comp-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(radar, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1000 });
  animate(radarNote, 'fadeIn', { duration: 420 });
  animate(moatGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  moatHotspots.forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1300 + index * 140, duration: 420 });
  });
  animate(compTabs, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(positioningChart, 'chartReveal', { startMode: 'withPrev', delay: 140, duration: 900 });
  animate(compConclusion, 'fadeIn', { duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左侧六维能力雷达图（示例评分，满分 100）：星火智能在编排深度 92、集成广度 86、治理合规 90、交付效率 88、单位成本 84、生态开放 82 六个维度上整体均衡；国际流程巨头 A 集成与治理更强，但交付效率与单位成本明显偏低；国内协同 SaaS B 偏协同场景；开源编排框架 C 单位成本占优，但治理与集成需要企业自建。请依次点击右侧三个标签页，分别看编排深度、治理与安全、生态与成本三个维度的对比。再看下方柱状图：在 12 家客户同台试点中，星火智能试点满意度 91 分、续费意向 93 分，均领先其他四类方案（示例数据）。左下角是三条护城河——数据飞轮、流程资产、治理壁垒，请点击三枚热点查看细节。按 H 键可切换竞争口径提示，按 F 键全屏，按 1 返回商业模式、按 2 进入增长与运营数据。',
    goal: '用雷达图、竞争维度标签页与同台试点柱状图说明星火的差异化身位：编排深度与治理能力领先，部署周期和综合成本优于国际巨头与开源自建。',
    points: [
      '六维能力对比（示例评分）：星火智能编排深度 92、集成广度 86、治理合规 90、交付效率 88、单位成本 84、生态开放 82。',
      '关键差异：国际流程巨头交付效率 62、单位成本 58；开源框架治理合规仅 48，需要企业自建治理与运维。',
      '同台试点（示例）：星火智能满意度 91 分、续费意向 93 分，部署周期比国际巨头缩短约 60%，综合单位成本比开源自建低约 35%。',
      '三条护城河：数据飞轮（220+ 连接器沉淀）、流程资产（40+ 行业模板）、治理壁垒（审计留痕、脱敏与私有化）。',
    ],
    question: '面对开源编排框架的低价竞争，星火如何说服企业客户？',
    answer: '开源框架只解决了「能编排」，企业还要自建连接器、权限审计、监控告警与私有化运维；星火把这些做成开箱即用的底座，降低总拥有成本，并用模板和治理能力降低上线风险。',
    operation: '阅读六维雷达图；依次点击三个竞争维度标签页；观察同台试点柱状图；点击护城河面板上的三个热点查看细节；点击「竞争口径」或悬停「下一页」查看小贴士；双击热点可播放提示音。',
    transition: '竞争身位最终要由增长数据说话。下面看星火 2023—2026E 的 ARR、客户数与净收入留存率，并一起用一个滑块测算 2027 年的增长情景。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 增长与运营数据
function buildGrowthPage(): Page {
  const p = page(
    'seed-growth',
    '增长与运营数据',
    { type: 'gradient', color: C.spaceDeep, color2: '#0F1A33', angle: 150 },
    { type: 'slideLeft', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('seed-grow-kicker', '06 / 增长与运营数据 · GROWTH & METRICS');
  const title = pageTitle('seed-grow-title', '增长与运营数据：ARR 翻倍增长，留存持续走高');
  const sub = pageSub(
    'seed-grow-sub',
    '2023—2026E 的 ARR、客户数与净收入留存率（示例数据），并用滑块模拟 2027 年增速情景。',
    1000,
  );
  const num = pageNum('seed-grow-num', '07 / 11');

  const hintBtn = headerHintButton('seed-grow-hint', '增长口径');
  wireTipButton(hintBtn, 'seed-grow-tip');
  const tipNode = tipPill(
    'seed-grow-tip',
    '增长测算小贴士',
    1130,
    166,
    460,
    44,
    '小贴士：拖动滑块并点击「测算 2027 ARR」查看里程碑',
    17,
  );

  // 上排：ARR 面积图 + NRR 折线图 + 客户数柱状图
  const arrChart = chart({
    id: 'seed-grow-arr',
    name: 'ARR 走势面积图（示例数据）',
    x: 120,
    y: 228,
    width: 780,
    height: 320,
    chartType: 'area',
    title: 'ARR 走势（亿元 · 示例数据）',
    categories: ['2023', '2024', '2025', '2026E'],
    series: [{ name: 'ARR（亿元）', values: [0.08, 0.26, 0.58, 1.05], color: C.coral }],
    options: {
      palette: [C.coral, C.gold, C.teal],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 1.2,
      smooth: true,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: ' 亿',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      background: C.panel,
      radius: 24,
      padding: 22,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const nrrChart = chart({
    id: 'seed-grow-nrr',
    name: '净收入留存率折线图（示例数据）',
    x: 920,
    y: 228,
    width: 430,
    height: 320,
    chartType: 'line',
    title: '净收入留存率 NRR（%）',
    categories: ['2023', '2024', '2025', '2026E'],
    series: [{ name: 'NRR', values: [108, 116, 124, 132], color: C.gold }],
    options: {
      palette: [C.gold],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 90,
      yMax: 140,
      smooth: true,
      pointRadius: 6,
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 19,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      background: C.panel,
      radius: 24,
      padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  const customerChart = chart({
    id: 'seed-grow-customers',
    name: '付费客户数柱状图（示例数据）',
    x: 1370,
    y: 228,
    width: 430,
    height: 320,
    chartType: 'bar',
    title: '付费客户数（家）',
    categories: ['2023', '2024', '2025', '2026E'],
    series: [{ name: '付费客户', values: [42, 118, 236, 410], color: C.teal }],
    options: {
      palette: [C.teal],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 480,
      smooth: false,
      fontSize: 15,
      titleSize: 19,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      barRadius: 8,
      background: C.panel,
      radius: 24,
      padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 中排：四张 KPI 卡
  const kpiSpecs = [
    { key: '1', x: 120, value: '1.05 亿', label: '2026E ARR · 同比 +81%（示例）', iconName: 'chartLine', color: C.coral, tint: '#3A2118' },
    { key: '2', x: 544, value: '132%', label: '2026E NRR 净收入留存率', iconName: 'heart', color: C.gold, tint: '#2A2414' },
    { key: '3', x: 968, value: '410 家', label: '2026E 付费客户 · 客单价 25.6 万', iconName: 'users', color: C.teal, tint: '#12332F' },
    { key: '4', x: 1392, value: '4.0×', label: 'LTV / CAC · 回本周期 14 个月', iconName: 'target', color: C.blue, tint: '#16264A' },
  ];
  const kpiCards = kpiSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `seed-grow-kpi-${spec.key}-bg`,
          name: 'KPI 卡底板',
          x: 0,
          y: 0,
          width: 408,
          height: 100,
          radius: 20,
          fill: { type: 'solid', color: C.panel },
          stroke: { color: C.line, width: 2, opacity: 1 },
        }),
        icon({
          id: `seed-grow-kpi-${spec.key}-icon`,
          name: 'KPI 图标',
          x: 20,
          y: 24,
          width: 52,
          height: 52,
          icon: spec.iconName,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.tint },
          radius: 14,
        }),
        t({
          id: `seed-grow-kpi-${spec.key}-val`,
          name: 'KPI 数值',
          x: 88,
          y: 12,
          width: 300,
          height: 42,
          text: spec.value,
          style: { fontSize: 34, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.2 },
        }),
        t({
          id: `seed-grow-kpi-${spec.key}-label`,
          name: 'KPI 说明',
          x: 88,
          y: 56,
          width: 300,
          height: 28,
          text: spec.label,
          style: { fontSize: 15, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `seed-grow-kpi-${spec.key}`, name: `KPI 卡 · ${spec.label}`, x: spec.x, y: 556, width: 408, height: 100 },
    ),
  );

  const growthInsight = t({
    id: 'seed-grow-insight',
    name: '增长数据解读',
    x: 120,
    y: 660,
    width: 1680,
    height: 42,
    text: '数据解读（示例）：ARR 两年增长约 12 倍，NRR 连续三年高于 100%，说明老客户在持续扩购；2026E 客单价 25.6 万元、付费客户 410 家；按 35%~40% 的增速中枢，2027 年 ARR 有望达到 1.42~1.47 亿元，达成 1.4 亿里程碑；若渠道与生态超预期，增速有望上探 45% 以上。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.3 },
  });

  // 下排：增长情景模拟面板
  const simPanelBg = shape('roundRect', {
    id: 'seed-grow-panel-bg',
    name: '情景模拟面板底板',
    x: 120,
    y: 704,
    width: 1680,
    height: 196,
    radius: 24,
    fill: { type: 'solid', color: C.panel },
    stroke: { color: C.line, width: 2, opacity: 1 },
  });
  const simTitleA = t({
    id: 'seed-grow-panel-title',
    name: '情景模拟标题 · 设定增速',
    x: 148,
    y: 712,
    width: 500,
    height: 32,
    text: '① 设定 2027 年增速（20%~60%）',
    style: { fontSize: 22, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const simTitleB = t({
    id: 'seed-grow-panel-b',
    name: '情景模拟标题 · 执行测算',
    x: 668,
    y: 712,
    width: 300,
    height: 32,
    text: '② 执行测算与重置',
    style: { fontSize: 22, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const growthSlider = slider({
    id: 'seed-grow-slider',
    name: '2027 年 ARR 同比增速滑块',
    x: 148,
    y: 750,
    width: 500,
    height: 100,
    label: '2027 年 ARR 同比增速',
    min: 20,
    max: 60,
    step: 5,
    value: 35,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'seed_growth_rate',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.coral,
    thumbColor: C.gold,
    textColor: C.ivory,
    fontSize: 20,
  });
  const growthReadout = t({
    id: 'seed-grow-readout',
    name: '增速与里程碑状态动态读数',
    x: 148,
    y: 856,
    width: 500,
    height: 32,
    text: '当前增速 {{seed_growth_rate}}% · 状态：{{seed_arr_status}}',
    style: { fontSize: 19, fontWeight: 700, color: C.goldSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const calcBtn = btn({
    id: 'seed-grow-calc',
    name: '测算 2027 ARR 按钮',
    x: 668,
    y: 750,
    width: 280,
    height: 54,
    label: '测算 2027 ARR',
    icon: 'chartBar',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 21, radius: 27, paddingX: 18 },
  });
  const calcClip = pressClip(calcBtn);
  interact(calcBtn, 'click', [
    act.play('seed-grow-calc', calcClip),
    act.hide('seed-grow-tip', 'fade'),
    act.wait(300),
    act.branch(
      when('seed_growth_rate', 'gte', '45'),
      [
        act.hide('seed-grow-pending', 'fade'),
        act.hide('seed-grow-base', 'fade'),
        act.hide('seed-grow-miss', 'fade'),
        act.show('seed-grow-high', 'rise'),
        act.setVar('seed_arr_status', '冲刺达成'),
        act.audio('seed-asset-success', false),
      ],
      [
        act.branch(
          when('seed_growth_rate', 'gte', '35'),
          [
            act.hide('seed-grow-pending', 'fade'),
            act.hide('seed-grow-high', 'fade'),
            act.hide('seed-grow-miss', 'fade'),
            act.show('seed-grow-base', 'rise'),
            act.setVar('seed_arr_status', '达成里程碑'),
            act.audio('seed-asset-chime', false),
          ],
          [
            act.hide('seed-grow-pending', 'fade'),
            act.hide('seed-grow-high', 'fade'),
            act.hide('seed-grow-base', 'fade'),
            act.show('seed-grow-miss', 'rise'),
            act.setVar('seed_arr_status', '未达里程碑'),
            act.audio('seed-asset-alert', false),
          ],
        ),
      ],
    ),
  ]);
  interact(calcBtn, 'hoverEnter', [act.show('seed-grow-tip', 'fade')]);
  interact(calcBtn, 'hoverLeave', [act.hide('seed-grow-tip', 'fade')]);
  interact(calcBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(calcBtn, calcClip);

  const resetBtn = btn({
    id: 'seed-grow-reset',
    name: '重置本页按钮',
    x: 668,
    y: 816,
    width: 96,
    height: 42,
    label: '重置本页',
    icon: '',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 16, radius: 21, paddingX: 8 },
  });
  const resetClip = pressClip(resetBtn);
  interact(resetBtn, 'click', [act.resetPage()]);
  interact(resetBtn, 'hoverEnter', [act.show('seed-grow-tip', 'fade')]);
  interact(resetBtn, 'hoverLeave', [act.hide('seed-grow-tip', 'fade')]);
  bindPress(resetBtn, resetClip);

  const soundBtn = btn({
    id: 'seed-grow-sound',
    name: '情景模拟提示音按钮',
    x: 772,
    y: 816,
    width: 96,
    height: 42,
    label: '提示音',
    icon: '',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...ghostBtnStyle, fontSize: 16, radius: 21, paddingX: 8 },
  });
  const soundClip = pressClip(soundBtn);
  interact(soundBtn, 'click', [act.audio('seed-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('seed-asset-success', false)]);
  bindPress(soundBtn, soundClip);

  const stopBtn = btn({
    id: 'seed-grow-stop',
    name: '停止音效按钮',
    x: 876,
    y: 816,
    width: 92,
    height: 42,
    label: '停止音效',
    icon: '',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 16, radius: 21, paddingX: 8 },
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  bindPress(stopBtn, pressClip(stopBtn));

  const panelHint = t({
    id: 'seed-grow-panel-hint',
    name: '测算说明',
    x: 668,
    y: 864,
    width: 300,
    height: 26,
    text: '测算后自动切换右侧里程碑卡片（示例测算）',
    style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧四张里程碑结果卡（同一位置，按条件切换）
  const makeResultCard = (
    id: string,
    name: string,
    visible: boolean,
    titleText: string,
    descText: string,
    iconName: string,
    iconColor: string,
    iconBg: string,
    cardBg: string,
    strokeColor: string,
    titleColor: string,
    descColor: string,
  ) =>
    group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '结果卡底板',
          x: 0,
          y: 0,
          width: 782,
          height: 160,
          radius: 20,
          fill: { type: 'solid', color: cardBg },
          stroke: { color: strokeColor, width: 2, opacity: 1 },
        }),
        icon({
          id: `${id}-icon`,
          name: '结果卡图标',
          x: 22,
          y: 26,
          width: 52,
          height: 52,
          icon: iconName,
          color: iconColor,
          strokeWidth: 2.2,
          background: { type: 'solid', color: iconBg },
          radius: 14,
        }),
        t({
          id: `${id}-title`,
          name: '结果卡标题',
          x: 92,
          y: 18,
          width: 664,
          height: 38,
          text: titleText,
          style: { fontSize: 23, fontWeight: 800, color: titleColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-desc`,
          name: '结果卡说明',
          x: 92,
          y: 60,
          width: 664,
          height: 78,
          text: descText,
          style: { fontSize: 17, fontWeight: 500, color: descColor, lineHeight: 1.5, wrap: true },
        }),
      ],
      { id, name, x: 990, y: 720, width: 782, height: 160, visible },
    );

  const pendingCard = makeResultCard(
    'seed-grow-pending',
    '结果卡 · 等待测算',
    true,
    '等待测算',
    '拖动左侧滑块设定 2027 年增速（20%~60%），点击「测算 2027 ARR」查看是否达成 1.4 亿 ARR 里程碑。',
    'target',
    C.gold,
    '#2A2414',
    C.panel2,
    C.line,
    C.ivory,
    C.body,
  );
  const highCard = makeResultCard(
    'seed-grow-high',
    '结果卡 · 冲刺达成',
    false,
    '冲刺达成 · 2027 ARR 约 1.52 ~ 1.68 亿元',
    '按 45% ~ 60% 增速测算，提前达成 1.5 亿 ARR 冲刺目标，可启动海外与生态投入（示例测算）。',
    'trophy',
    C.gold,
    '#3A2F14',
    '#2A2114',
    C.gold,
    C.goldSoft,
    C.ivory,
  );
  const baseCard = makeResultCard(
    'seed-grow-base',
    '结果卡 · 达成里程碑',
    false,
    '达成里程碑 · 2027 ARR 约 1.42 ~ 1.47 亿元',
    '按 35% ~ 40% 增速测算，达成 1.4 亿 ARR 基础里程碑；建议继续加密金融与制造行业方案（示例测算）。',
    'check',
    C.teal,
    '#0F4038',
    '#12332F',
    C.teal,
    C.ivory,
    C.body,
  );
  const missCard = makeResultCard(
    'seed-grow-miss',
    '结果卡 · 未达里程碑',
    false,
    '未达里程碑 · 2027 ARR 约 1.26 ~ 1.37 亿元',
    '按 20% ~ 30% 增速测算，低于 1.4 亿 ARR 目标；需加大渠道与生态合作补足增量（示例测算）。',
    'warning',
    C.danger,
    '#4A2222',
    '#3A1E1E',
    C.danger,
    C.ivory,
    C.body,
  );

  const { prev, next } = navButtons('seed-grow');
  wireNav(prev, next, 'seed-grow-tip');
  const footer = footerBrand('seed-grow-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    arrChart,
    nrrChart,
    customerChart,
    ...kpiCards,
    growthInsight,
    simPanelBg,
    simTitleA,
    simTitleB,
    growthSlider,
    growthReadout,
    calcBtn,
    resetBtn,
    soundBtn,
    stopBtn,
    panelHint,
    pendingCard,
    highCard,
    baseCard,
    missCard,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(400), act.show('seed-grow-tip', 'fade'), act.wait(3200), act.hide('seed-grow-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-grow-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-competition')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-cases')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-grow-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(arrChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1000 });
  animate(nrrChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 900 });
  animate(customerChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 900 });
  kpiCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 180 : 70, duration: 520 });
  });
  animate(growthInsight, 'fadeIn', { duration: 440 });
  animate(simPanelBg, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(simTitleA, 'fadeIn', { duration: 400 });
  animate(simTitleB, 'fadeIn', { duration: 400 });
  animate(growthSlider, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(growthReadout, 'fadeIn', { duration: 420 });
  animate(calcBtn, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 500 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(soundBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(stopBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(panelHint, 'fadeIn', { duration: 420 });
  animate(pendingCard, 'zoomIn', { startMode: 'delay', delay: 1500, duration: 520 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '先看上方三张图（示例数据）：ARR 从 2023 年的 0.08 亿元增长到 2024 年 0.26 亿元、2025 年 0.58 亿元，2026E 达到 1.05 亿元，同比增长约 81%；净收入留存率 NRR 从 108% 逐年提升到 132%；付费客户数从 42 家增长到 410 家，对应客单价约 25.6 万元。中间四张 KPI 卡分别是：2026E ARR 1.05 亿元、NRR 132%、付费客户 410 家、LTV / CAC 4.0 倍且回本周期 14 个月。接下来请大家一起做情景测算：拖动下方「2027 年 ARR 同比增速」滑块，动态读数会实时显示当前增速与状态；点击「测算 2027 ARR」，系统会等待片刻后按条件切换右侧结果卡——增速达到 45% 及以上显示「冲刺达成」（约 1.52~1.68 亿元）并播放达成音效；35%~40% 显示「达成里程碑」（约 1.42~1.47 亿元）；低于 35% 显示「未达里程碑」（约 1.26~1.37 亿元）并播放提醒音。测算规则是 2027 ARR = 1.05 亿 ×（1 + 增速）。可以点击「重置本页」回到初始状态；按 H 键切换小贴士，按 F 键全屏，按 1 返回竞争页、按 2 进入客户案例。',
    goal: '用三张自洽的增长图表与四张 KPI 卡展示星火的增长质量，并通过滑块 + 条件分支让投资人亲自测算 2027 年 ARR 与里程碑达成情况。',
    points: [
      'ARR 走势（示例数据）：2023 年 0.08 亿 → 2024 年 0.26 亿 → 2025 年 0.58 亿 → 2026E 1.05 亿元，2026E 同比 +81%。',
      '运营质量：NRR 从 108% 提升至 132%；付费客户从 42 家增长至 410 家，客单价约 25.6 万元。',
      '单位经济：LTV / CAC 4.0 倍、回本周期 14 个月、综合毛利率 80%。',
      '情景测算：2027 ARR = 1.05 亿 ×（1 + 增速）；≥45% 冲刺达成（1.52~1.68 亿），35%~40% 达成 1.4 亿里程碑（1.42~1.47 亿），<35% 未达里程碑（1.26~1.37 亿）。',
    ],
    question: '如果 2027 年增速只有 25%，ARR 大约是多少？距离 1.4 亿里程碑差多少？',
    answer: '1.05 亿 × 1.25 ≈ 1.31 亿元，距离 1.4 亿里程碑还差约 0.09 亿元，需要靠渠道与生态合作补足增量。',
    operation: '观察三张增长图表与四张 KPI 卡；拖动滑块到 25%、35%、45% 分别点击「测算 2027 ARR」，观察三张结果卡切换与动态读数变化；点击「提示音」与「停止音效」；点击「重置本页」重播本页；按 H 键切换提示；按 F 键全屏；按 1/2 跳页。',
    transition: '数据增长背后是一个个真实的客户。接下来用三个虚构但典型的客户案例，看看星火在真实业务里带来的改变。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 客户案例与口碑
function buildCasesPage(): Page {
  const p = page(
    'seed-cases',
    '客户案例与口碑',
    { type: 'gradient', color: '#080D1C', color2: '#121C38', angle: 155 },
    { type: 'circle', duration: 600, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('seed-case-kicker', '06 / 客户案例与口碑 · CUSTOMER PROOF');
  const title = pageTitle('seed-case-title', '客户案例：从「试运行」到「全公司上线」');
  const sub = pageSub(
    'seed-case-sub',
    '三个虚构客户、三段真实可感的提效故事——他们用星火智能把重复劳动交还给流程。',
    1000,
  );
  const num = pageNum('seed-case-num', '08 / 11');

  const hintBtn = headerHintButton('seed-case-hint', '案例口径');
  wireTipButton(hintBtn, 'seed-case-tip');
  const tipNode = tipPill(
    'seed-case-tip',
    '客户案例小贴士',
    1130,
    166,
    460,
    44,
    '小贴士：翻转卡片看细节，点击热点看数据口径（示例）',
    17,
  );

  // 左上：互动投票题
  const caseQuiz = quiz({
    id: 'seed-case-quiz',
    name: '客户案例互动投票题',
    x: 120,
    y: 228,
    width: 740,
    height: 440,
    prefix: '互动投票 · 第 2 题',
    question: '三家客户最先量化的共同收益是什么？',
    options: [
      { id: 'seed-case-opt-a', text: '处理时长与人工干预率显著下降', correct: true },
      { id: 'seed-case-opt-b', text: '办公场地租金明显下降', correct: false },
      { id: 'seed-case-opt-c', text: '员工总数减少一半', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_case_vote',
    explanation: '三个案例的共性收益是：端到端处理时长缩短、人工干预率下降，并带来可核算的人力与交付成本节约。',
    correctText: '投票与判断一致：时长与人工干预率是最先被量化的收益。',
    wrongText: '再想想：三家客户最先算清楚的账，都和时间与人工投入有关。',
    style: {
      questionColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      optionBg: C.panel2,
      optionHoverBg: '#25365F',
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 19,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 左下：提问计时器 + 客户证言
  const discussTimer = timer({
    id: 'seed-case-timer',
    name: '案例讨论计时器 · 90 秒',
    x: 120,
    y: 688,
    width: 260,
    height: 132,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请分享你的判断',
    style: { color: C.ivory, bg: C.panel, borderColor: C.line, accent: C.coral, fontSize: 38, radius: 22 },
    shadow: cardShadow,
  });

  const quoteCard = group(
    [
      shape('roundRect', {
        id: 'seed-case-quote-bg',
        name: '客户证言底板',
        x: 0,
        y: 0,
        width: 460,
        height: 132,
        radius: 22,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      icon({
        id: 'seed-case-quote-icon',
        name: '客户证言图标',
        x: 20,
        y: 18,
        width: 44,
        height: 44,
        icon: 'message',
        color: C.coral,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#3A2118' },
        radius: 12,
      }),
      t({
        id: 'seed-case-quote-text',
        name: '客户证言引语',
        x: 76,
        y: 14,
        width: 368,
        height: 66,
        text: '「上线六周，审核时长从 4.2 小时降到 18 分钟。」',
        style: { fontSize: 19, fontWeight: 700, color: C.ivory, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'seed-case-quote-by',
        name: '客户证言署名',
        x: 20,
        y: 90,
        width: 420,
        height: 28,
        text: '—— 云栖银行 运营负责人（虚构人物，示例）',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'seed-case-quote', name: '客户证言卡', x: 400, y: 688, width: 460, height: 132 },
  );

  const bottomNote = t({
    id: 'seed-case-bottom-note',
    name: '客户案例底部说明',
    x: 120,
    y: 832,
    width: 740,
    height: 68,
    text: '三个案例均在 4~8 周内上线首个流程：云栖银行 6 周、拓界制造 8 周、星河零售 4 周；三家客户的共同收益都是端到端处理时长缩短、人工干预率下降，并带来可核算的人力与交付成本节约；落地顺序建议先选一条高频、规则清晰、跨系统多的流程试点，再复制到更多部门（示例数据）。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.4, wrap: true },
  });

  // 右侧：三张横向翻转案例卡
  const caseSpecs = [
    {
      id: 'seed-case-flip-1',
      name: '翻转卡 · 云栖银行案例',
      frontTitle: '云栖银行 · 零售金融',
      frontBody: '个人经营贷资料审核\n上线 6 周，平均处理时长从 4.2 小时降到 18 分钟。\n点击翻面看完整案例。',
      backTitle: '云栖银行 · 案例细节',
      backBody: '把征信、流水与合同核对编成一条工作流：自动提取 32 个字段，异常件转人工复核。月均处理 1.8 万单，人工干预率降到 14%（示例数据）。',
      frontBg: C.panel2,
      frontAccent: C.coral,
      backBg: '#3A2118',
      backAccent: C.gold,
      hotLabel: '口径 1',
      hotTip: '指标口径：平均处理时长 = 从资料提交到审核结论的端到端时间，含人工复核等待（示例数据）。',
    },
    {
      id: 'seed-case-flip-2',
      name: '翻转卡 · 拓界制造案例',
      frontTitle: '拓界制造 · 订单交付',
      frontBody: '销售订单到排产回写\n上线 8 周，人工录入减少 72%，交付周期缩短 3.5 天。\n点击翻面看完整案例。',
      backTitle: '拓界制造 · 案例细节',
      backBody: '打通 CRM、ERP 与 MES，订单变更自动触发排产重算与通知；异常交期自动升级到计划经理，月度对账时间减少 60%（示例数据）。',
      frontBg: '#16263F',
      frontAccent: C.gold,
      backBg: '#14304D',
      backAccent: C.goldSoft,
      hotLabel: '口径 2',
      hotTip: '指标口径：人工录入减少 72% 来自订单字段自动回写；交付周期缩短 3.5 天来自排产重算与异常升级（示例数据）。',
    },
    {
      id: 'seed-case-flip-3',
      name: '翻转卡 · 星河零售案例',
      frontTitle: '星河零售 · 电商运营',
      frontBody: '大促工单与售后分派\n上线 4 周，客服首响时间从 9 分钟降到 45 秒。\n点击翻面看完整案例。',
      backTitle: '星河零售 · 案例细节',
      backBody: '大促期间日均 2.4 万工单自动分类与分派，退款争议按规则升级到主管；会员复购率提升 6 个百分点（示例数据）。',
      frontBg: '#12332F',
      frontAccent: C.teal,
      backBg: C.coralDeep,
      backAccent: C.goldSoft,
      hotLabel: '口径 3',
      hotTip: '指标口径：首响时间 = 客户发起咨询到首次人工或智能体回应的时间；日均 2.4 万工单为大促峰值（示例数据）。',
    },
  ];

  const caseFlips = caseSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 900,
      y: 228 + index * 208,
      width: 900,
      height: 192,
      radius: 22,
      titleSize: 26,
      bodySize: 18,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ivory, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.ivory, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio(index === 1 ? 'seed-asset-success' : 'seed-asset-chime', false)]);
    return card;
  });

  const caseHotspots = caseSpecs.map((spec, index) => {
    const hot = hotspot({
      id: `seed-case-hot-${index + 1}`,
      name: `案例${spec.hotLabel}热点`,
      x: 1736,
      y: 240 + index * 208,
      width: 48,
      height: 48,
      label: spec.hotLabel,
      tip: spec.hotTip,
      color: C.gold,
      labelColor: C.ivory,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  });

  const caseNote = t({
    id: 'seed-case-note',
    name: '客户案例虚构声明',
    x: 900,
    y: 848,
    width: 900,
    height: 44,
    text: '以上客户名称、人物与数据均为虚构示例，仅用于演示路演表达结构，不构成任何真实业绩承诺或投资建议；案例中的上线周期与指标变化均为示例设定。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.35 },
  });

  const { prev, next } = navButtons('seed-case');
  wireNav(prev, next, 'seed-case-tip');
  const footer = footerBrand('seed-case-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    caseQuiz,
    discussTimer,
    quoteCard,
    bottomNote,
    ...caseFlips,
    ...caseHotspots,
    caseNote,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-case-tip', 'fade'), act.wait(3200), act.hide('seed-case-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-case-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-growth')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-team')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-case-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(caseQuiz, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 600 });
  animate(discussTimer, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 520 });
  animate(quoteCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(bottomNote, 'fadeIn', { duration: 440 });
  caseFlips.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 160 : 90, duration: 680 });
  });
  caseHotspots.forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1350 + index * 140, duration: 420 });
  });
  animate(caseNote, 'fadeIn', { startMode: 'delay', delay: 1200, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '在讲案例之前，先做一个小投票：三家客户最先量化的共同收益是什么？请大家在左侧选择题里选出答案，或者用「互动投票」的方式举手示意。正确答案是 A——处理时长与人工干预率显著下降。接下来请三位同事分别点击右侧三张案例卡翻面。云栖银行零售金融：把征信、流水与合同核对编成一条工作流，上线 6 周，个人经营贷资料审核的平均处理时长从 4.2 小时降到 18 分钟，月均处理 1.8 万单，人工干预率降到 14%；拓界制造订单交付中心：打通 CRM、ERP 与 MES，上线 8 周，人工录入减少 72%，交付周期缩短 3.5 天；星河零售电商运营中心：大促期间日均 2.4 万工单自动分类与分派，上线 4 周，客服首响时间从 9 分钟降到 45 秒，会员复购率提升 6 个百分点。每张卡片右上角都有一个热点，点击可以查看指标口径。左下角 90 秒计时器可以用于现场讨论：如果你来投星火，最想追问哪一个数字？需要再次强调：以上客户名称、人物与数据均为虚构示例。',
    goal: '用三张虚构但典型的客户案例证明星火的可落地性：每个案例都给出上线周期、核心指标变化与业务结果，并引导投资人思考最值得追问的指标。',
    points: [
      '云栖银行（零售金融）：上线 6 周，个人经营贷资料审核平均处理时长从 4.2 小时降到 18 分钟，月均处理 1.8 万单，人工干预率 14%（示例数据）。',
      '拓界制造（订单交付）：上线 8 周，人工录入减少 72%，交付周期缩短 3.5 天，月度对账时间减少 60%（示例数据）。',
      '星河零售（电商运营）：上线 4 周，客服首响时间从 9 分钟降到 45 秒，大促日均 2.4 万工单自动分派，会员复购率提升 6 个百分点（示例数据）。',
      '三个案例的共同收益：端到端处理时长缩短、人工干预率下降，并带来可核算的人力与交付成本节约；客户名称、人物与数据均为虚构示例。',
    ],
    question: '三个案例里，哪个指标最能让投资人相信星火的价值？为什么？',
    answer: '端到端处理时长与人工干预率最有说服力：它们直接对应人力成本与客户体验，而且可以按流程逐月复核，是续约与扩购时最有说服力的证据。',
    operation: '完成左侧互动投票题；点击三张案例卡翻面；点击卡片右上角热点查看指标口径；点击计时器开始 90 秒讨论；点击「案例口径」或悬停「下一页」查看小贴士；按 H 键切换提示；按 F 键全屏；按 1/2 跳页。',
    transition: '案例证明事情能做成，但投资人最终投的是人。下面介绍核心团队与过去 12 个月的里程碑进展。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 团队与里程碑
function buildTeamPage(): Page {
  const p = page(
    'seed-team',
    '团队与里程碑',
    { type: 'gradient', color: '#080D1C', color2: '#101B35', angle: 155 },
    { type: 'slideUp', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('seed-team-kicker', '07 / 团队与里程碑 · TEAM & ROADMAP');
  const title = pageTitle('seed-team-title', '团队与里程碑：既懂企业流程，也懂智能体工程');
  const sub = pageSub(
    'seed-team-sub',
    '核心团队来自流程软件、云平台与咨询交付一线，过去 12 个月按计划推进了四个关键节点。',
    1000,
  );
  const num = pageNum('seed-team-num', '09 / 11');

  const hintBtn = headerHintButton('seed-team-hint', '团队速览');
  wireTipButton(hintBtn, 'seed-team-tip');
  const tipNode = tipPill(
    'seed-team-tip',
    '团队与里程碑小贴士',
    1130,
    166,
    460,
    44,
    '小贴士：点击右侧步骤条查看每个阶段的关键进展（示例）',
    17,
  );

  // 左上：核心团队构成表（虚构人物）
  const teamTable = table({
    id: 'seed-team-table',
    name: '核心团队构成表（虚构人物 · 示例）',
    x: 120,
    y: 228,
    width: 780,
    height: 272,
    columns: ['成员', '角色', '过往经历', '负责板块'],
    rows: [
      ['林知远', '创始人 & CEO', '12 年企业软件与流程咨询', '战略与融资'],
      ['苏映雪', '联合创始人 & CTO', '10 年云平台与多智能体工程', '产品与技术'],
      ['周启明', '首席产品官', '9 年 SaaS 产品与体验设计', '产品与体验'],
      ['陈墨', '首席营收官', '11 年企业销售与生态合作', '增长与伙伴'],
      ['许嘉', '交付与客户成功负责人', '8 年咨询交付与客户成功', '交付与续约'],
    ],
    columnWeights: [0.9, 1.55, 2.15, 1.2],
    style: {
      headerBg: C.gold,
      headerColor: C.onGold,
      rowBg: C.panel,
      altRowBg: C.panel2,
      borderColor: C.line,
      borderWidth: 1,
      textColor: '#E7ECF6',
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 14,
      rowHeight: 44,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const teamNote = t({
    id: 'seed-team-note',
    name: '团队亮点说明',
    x: 120,
    y: 506,
    width: 780,
    height: 68,
    text: '团队亮点（示例）：核心成员平均 9 年企业流程与咨询经验，来自流程软件、云平台与企业咨询一线；研发 26 人占 56.5%，交付与客户成功 8 人占 17.4%，另有产品与设计 8 人、市场与职能 4 人；关键岗位到岗率 92%，2026 年计划扩编至 68 人，重点补强行业解决方案与渠道伙伴团队。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.42, wrap: true },
  });

  // 左中：团队构成进度条（2×2）
  const teamStatSpecs = [
    { key: '1', col: 0, row: 0, label: '研发 26 人', value: 57, pct: '57%', color: C.coral, color2: C.coralSoft },
    { key: '2', col: 1, row: 0, label: '产品与设计 8 人', value: 17, pct: '17%', color: C.gold, color2: C.goldSoft },
    { key: '3', col: 0, row: 1, label: '交付与客户成功 8 人', value: 17, pct: '17%', color: C.teal, color2: '#9BF2DF' },
    { key: '4', col: 1, row: 1, label: '市场与职能 4 人', value: 9, pct: '9%', color: C.blue, color2: '#B4C8FF' },
  ];
  const teamStatBars = teamStatSpecs.map((spec) =>
    progress({
      id: `seed-team-bar-${spec.key}`,
      name: `团队构成进度 · ${spec.label}`,
      x: spec.col === 0 ? 174 : 566,
      y: 44 + spec.row * 36,
      width: spec.col === 0 ? 180 : 126,
      height: 18,
      value: spec.value,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: spec.color,
      fillColor2: spec.color2,
      radius: 9,
      showLabel: false,
      labelColor: C.body,
      fontSize: 15,
      labelPosition: 'right',
    }),
  );
  const statsGroup = group(
    [
      shape('roundRect', {
        id: 'seed-team-stats-bg',
        name: '团队构成底板',
        x: 0,
        y: 0,
        width: 780,
        height: 110,
        radius: 20,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-team-stats-title',
        name: '团队构成标题',
        x: 20,
        y: 10,
        width: 740,
        height: 28,
        text: '团队构成（46 人 · 示例数据）',
        style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...teamStatSpecs.flatMap((spec) => [
        t({
          id: `seed-team-stat-label-${spec.key}`,
          name: `团队构成标签 · ${spec.label}`,
          x: spec.col === 0 ? 20 : 400,
          y: 40 + spec.row * 36,
          width: 156,
          height: 28,
          text: spec.label,
          style: { fontSize: 15, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-team-stat-pct-${spec.key}`,
          name: `团队构成占比 · ${spec.label}`,
          x: spec.col === 0 ? 360 : 700,
          y: 40 + spec.row * 36,
          width: 64,
          height: 28,
          text: spec.pct,
          style: { fontSize: 16, fontWeight: 700, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      ...teamStatBars,
    ],
    { id: 'seed-team-stats', name: '团队构成进度卡', x: 120, y: 582, width: 780, height: 110 },
  );

  // 左下：为什么这支团队能赢（三张能力卡 + 热点）
  const advSpecs = [
    {
      key: '1',
      x: 20,
      title: '流程理解',
      desc: '核心成员平均 9 年企业流程与咨询经验',
      iconName: 'briefcase',
      accent: C.coral,
      tintBg: '#3A2118',
      hotLabel: '能力 1',
      hotTip: '流程理解：创始团队与产品负责人合计 30 余年企业流程与咨询经验，曾服务制造、金融与零售头部客户（示例）。',
    },
    {
      key: '2',
      x: 270,
      title: '工程能力',
      desc: '自研编排引擎与 220+ 连接器',
      iconName: 'cpu',
      accent: C.gold,
      tintBg: '#2A2414',
      hotLabel: '能力 2',
      hotTip: '工程能力：CTO 团队来自云平台与多智能体工程一线，自研编排引擎支持万级并发流程调度（示例）。',
    },
    {
      key: '3',
      x: 520,
      title: '交付打法',
      desc: '标准化实施包，4 周上线首个流程',
      iconName: 'users',
      accent: C.teal,
      tintBg: '#12332F',
      hotLabel: '能力 3',
      hotTip: '交付打法：8 人交付与客户成功团队沉淀标准化实施包，平均 4 周上线首个流程，续约率 92%（示例数据）。',
    },
  ];
  const advGroup = group(
    [
      shape('roundRect', {
        id: 'seed-team-adv-bg',
        name: '团队优势底板',
        x: 0,
        y: 0,
        width: 780,
        height: 200,
        radius: 20,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-team-adv-title',
        name: '团队优势标题',
        x: 20,
        y: 10,
        width: 740,
        height: 28,
        text: '为什么这支团队能赢（点击热点了解）',
        style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...advSpecs.flatMap((spec) => [
        shape('roundRect', {
          id: `seed-team-adv-${spec.key}-bg`,
          name: `团队优势卡底板 · ${spec.title}`,
          x: spec.x,
          y: 46,
          width: 240,
          height: 144,
          radius: 16,
          fill: { type: 'solid', color: C.panel2 },
          stroke: { color: C.lineSoft, width: 2, opacity: 1 },
        }),
        icon({
          id: `seed-team-adv-${spec.key}-icon`,
          name: '团队优势图标',
          x: spec.x + 16,
          y: 60,
          width: 44,
          height: 44,
          icon: spec.iconName,
          color: spec.accent,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.tintBg },
          radius: 12,
        }),
        t({
          id: `seed-team-adv-${spec.key}-title`,
          name: '团队优势标题',
          x: spec.x + 70,
          y: 62,
          width: 156,
          height: 28,
          text: spec.title,
          style: { fontSize: 17, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-team-adv-${spec.key}-desc`,
          name: '团队优势说明',
          x: spec.x + 16,
          y: 114,
          width: 160,
          height: 64,
          text: spec.desc,
          style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
        }),
      ]),
    ],
    { id: 'seed-team-adv', name: '团队优势面板', x: 120, y: 700, width: 780, height: 200 },
  );

  const advHotspots = advSpecs.map((spec) => {
    const hot = hotspot({
      id: `seed-team-hot-${spec.key}`,
      name: `${spec.hotLabel}热点`,
      x: 120 + spec.x + 180,
      y: 818,
      width: 44,
      height: 44,
      label: spec.hotLabel,
      tip: spec.hotTip,
      color: spec.accent,
      labelColor: C.ivory,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 280,
    });
    interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    return hot;
  });

  // 右上：五节点里程碑步骤条
  const roadmapStepper = stepper({
    id: 'seed-team-stepper',
    name: '星火关键里程碑步骤条',
    x: 920,
    y: 228,
    width: 880,
    height: 430,
    orientation: 'vertical',
    activeIndex: 3,
    clickable: true,
    variableName: 'seed_roadmap_step',
    steps: [
      { id: 'seed-team-step-1', title: '2024 Q3 · 产品立项', desc: '完成 32 位企业客户访谈，确定「编排 + 治理」主线。', icon: 'lightbulb' },
      { id: 'seed-team-step-2', title: '2025 Q1 · 首个付费版本', desc: '工作流画布与 60+ 连接器上线，签下前 10 家付费客户。', icon: 'rocket' },
      { id: 'seed-team-step-3', title: '2025 Q4 · 规模化验证', desc: '付费客户 236 家，ARR 5,800 万元，NRR 124%（示例）。', icon: 'users' },
      { id: 'seed-team-step-4', title: '2026 Q3 · 平台化', desc: '智能体市场与治理中心发布，付费客户 410 家，ARR 1.05 亿元（示例）。', icon: 'layers' },
      { id: 'seed-team-step-5', title: '2027 目标 · 里程碑', desc: 'ARR 1.4 亿元、NRR 135%，进入 3 个行业头部客户群。', icon: 'trophy' },
    ],
    style: {
      accent: C.coral,
      doneColor: C.teal,
      lineColor: '#31446F',
      titleColor: C.ivory,
      descColor: C.body,
      cardBg: C.panel,
      borderColor: C.line,
      titleSize: 20,
      descSize: 16,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右下：2026 年目标完成进度
  const goalSpecs = [
    { key: '1', label: 'ARR 1.05 亿元 / 全年目标 1.1 亿元', value: 95, pct: '95%', color: C.coral, color2: C.coralSoft },
    { key: '2', label: '付费客户 410 家 / 目标 400 家', value: 100, pct: '100%', color: C.gold, color2: C.goldSoft },
    { key: '3', label: 'NRR 132% / 目标 130%', value: 100, pct: '100%', color: C.teal, color2: '#9BF2DF' },
    { key: '4', label: '连接器 220 个 / 目标 220 个', value: 100, pct: '100%', color: C.blue, color2: '#B4C8FF' },
  ];
  const goalBars = goalSpecs.map((spec, index) =>
    progress({
      id: `seed-team-goal-bar-${spec.key}`,
      name: `目标进度 · ${spec.label}`,
      x: 310,
      y: 58 + index * 42,
      width: 400,
      height: 22,
      value: spec.value,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: spec.color,
      fillColor2: spec.color2,
      radius: 11,
      showLabel: false,
      labelColor: C.body,
      fontSize: 16,
      labelPosition: 'right',
    }),
  );
  const goalGroup = group(
    [
      shape('roundRect', {
        id: 'seed-team-goal-bg',
        name: '年度目标底板',
        x: 0,
        y: 0,
        width: 880,
        height: 230,
        radius: 22,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-team-goal-title',
        name: '年度目标标题',
        x: 22,
        y: 12,
        width: 836,
        height: 32,
        text: '2026 年目标完成进度（示例数据）',
        style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...goalSpecs.flatMap((spec, index) => [
        t({
          id: `seed-team-goal-label-${spec.key}`,
          name: `年度目标标签 · ${spec.label}`,
          x: 22,
          y: 56 + index * 42,
          width: 282,
          height: 28,
          text: spec.label,
          style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-team-goal-pct-${spec.key}`,
          name: `年度目标读数 · ${spec.label}`,
          x: 722,
          y: 56 + index * 42,
          width: 136,
          height: 28,
          text: spec.pct,
          style: { fontSize: 17, fontWeight: 700, color: spec.color, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      ...goalBars,
    ],
    { id: 'seed-team-goal', name: '年度目标进度卡', x: 920, y: 670, width: 880, height: 230 },
  );

  const { prev, next } = navButtons('seed-team');
  wireNav(prev, next, 'seed-team-tip');
  const footer = footerBrand('seed-team-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    teamTable,
    teamNote,
    statsGroup,
    advGroup,
    ...advHotspots,
    roadmapStepper,
    goalGroup,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-team-tip', 'fade'), act.wait(3200), act.hide('seed-team-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-team-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-cases')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-funding')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-team-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(teamTable, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 600 });
  animate(teamNote, 'fadeIn', { duration: 440 });
  animate(statsGroup, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  teamStatBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 1500 + index * 100, duration: 800 });
  });
  animate(advGroup, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  advHotspots.forEach((hot, index) => {
    animate(hot, 'zoomIn', { startMode: 'delay', delay: 1450 + index * 130, duration: 420 });
  });
  animate(roadmapStepper, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 620 });
  animate(goalGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  goalBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 1650 + index * 110, duration: 850 });
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左上角核心团队表（虚构人物）：创始人兼 CEO 林知远有 12 年企业软件与流程咨询经验，负责战略与融资；联合创始人兼 CTO 苏映雪有 10 年云平台与多智能体工程经验，负责产品与技术；首席产品官周启明有 9 年 SaaS 产品与体验设计经验；首席营收官陈墨有 11 年企业销售与生态合作经验；交付与客户成功负责人许嘉有 8 年咨询交付与客户成功经验。团队共 46 人，其中研发 26 人占 56.5%、产品与设计 8 人、交付与客户成功 8 人、市场与职能 4 人；关键岗位到岗率 92%，2026 年计划扩编至 68 人。左下角三张能力卡记录了三条优势——流程理解、工程能力、交付打法，请点击热点查看细节。右侧步骤条请一位同事依次点击：2024 Q3 产品立项、2025 Q1 首个付费版本、2025 Q4 规模化验证、2026 Q3 平台化、2027 目标里程碑（ARR 1.4 亿元、NRR 135%）。右下角是 2026 年目标完成进度：ARR 95%、付费客户 100%、NRR 100%、连接器 100%（示例数据）。按 H 键切换提示，按 F 键全屏，按 1 返回案例页、按 2 进入融资计划。',
    goal: '让投资人相信「人对了、节奏对了」：展示核心团队的行业与工程双重背景、合理的团队结构，以及按计划推进的五节点里程碑与 2026 年目标完成度。',
    points: [
      '核心团队（虚构人物）：CEO 林知远 12 年企业软件与流程咨询、CTO 苏映雪 10 年云平台与多智能体工程、CPO 周启明 9 年 SaaS 产品、CRO 陈墨 11 年企业销售与生态、交付负责人许嘉 8 年咨询交付。',
      '团队构成（示例数据）：46 人中研发 26 人（56.5%）、产品与设计 8 人、交付与客户成功 8 人、市场与职能 4 人；关键岗位到岗率 92%，2026 年计划扩编至 68 人。',
      '五节点里程碑：2024 Q3 产品立项 → 2025 Q1 首个付费版本 → 2025 Q4 规模化验证（236 家客户、ARR 5,800 万）→ 2026 Q3 平台化（410 家客户、ARR 1.05 亿）→ 2027 目标（ARR 1.4 亿、NRR 135%）。',
      '2026 年目标完成进度（示例数据）：ARR 95%、付费客户 100%、NRR 100%、连接器 220 个 100%。',
    ],
    question: '为什么说星火团队是「流程 Know-how + 智能体工程」的组合？',
    answer: '核心成员既在企业流程软件与咨询一线做过交付，也在云平台与多智能体工程一线写过系统；这种组合既能听懂客户的流程语言，也能把智能体稳定地工程化。',
    operation: '阅读核心团队表；点击三张能力卡上的热点查看细节；点击右侧五节点步骤条查看各阶段进展；观察右下角年度目标进度条；点击「团队速览」或悬停「下一页」查看小贴士；按 H 键切换提示；按 F 键全屏；按 1/2 跳页。',
    transition: '人对了、节奏对了，最后就看钱怎么花。下面进入本轮融资计划：3000 万元怎么分配、估值与股权如何、24 个月的里程碑怎么排。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 融资计划与资金用途
function buildFundingPage(): Page {
  const p = page(
    'seed-funding',
    '融资计划与资金用途',
    { type: 'gradient', color: '#080D1C', color2: '#121C38', angle: 155 },
    { type: 'flip', duration: 600, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('seed-fund-kicker', '08 / 融资计划与资金用途 · THE ASK');
  const title = pageTitle('seed-fund-title', '融资计划：3000 万人民币，出让 12% 股份');
  const sub = pageSub(
    'seed-fund-sub',
    '资金用于把产品领先变成规模领先：45% 投入研发，30% 投入市场，15% 投入生态，10% 投入运营。',
    1000,
  );
  const num = pageNum('seed-fund-num', '10 / 11');

  const hintBtn = headerHintButton('seed-fund-hint', '融资口径');
  wireTipButton(hintBtn, 'seed-fund-tip');
  const tipNode = tipPill(
    'seed-fund-tip',
    '融资估值口径提示',
    1130,
    166,
    460,
    44,
    '小贴士：投前 2.2 亿 + 3000 万 = 投后 2.5 亿（示例）',
    17,
  );

  // 左上：资金用途环形图 + 中心读数
  const fundDonut = chart({
    id: 'seed-fund-donut',
    name: '资金用途分配环形图（3000 万元）',
    x: 120,
    y: 228,
    width: 520,
    height: 400,
    chartType: 'donut',
    title: '资金用途分配（3000 万元 · 示例预算）',
    categories: ['研发 45%', '市场 30%', '生态 15%', '运营 10%'],
    series: [{ name: '资金用途', values: [45, 30, 15, 10], color: C.coral }],
    options: {
      palette: [C.coral, C.gold, C.teal, C.blue],
      showLegend: true,
      showValues: false,
      showGrid: false,
      showAxis: false,
      valueSuffix: '%',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      donutInner: 0.58,
      background: C.panel,
      radius: 24,
      padding: 20,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });
  interact(fundDonut, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const donutCenterNum = t({
    id: 'seed-fund-donut-num',
    name: '环形图中心金额',
    x: 320,
    y: 402,
    width: 120,
    height: 36,
    text: '3000万',
    style: { fontSize: 25, fontWeight: 800, color: C.ivory, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const donutCenterCap = t({
    id: 'seed-fund-donut-cap',
    name: '环形图中心说明',
    x: 320,
    y: 438,
    width: 120,
    height: 24,
    text: '资金用途',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 中上：估值问答
  const fundQuiz = quiz({
    id: 'seed-fund-quiz',
    name: '融资估值互动问答',
    x: 660,
    y: 228,
    width: 560,
    height: 400,
    prefix: '',
    question: '本轮 3000 万融资对应的投后估值是多少？',
    options: [
      { id: 'seed-fund-opt-a', text: '2.2 亿元', correct: false },
      { id: 'seed-fund-opt-b', text: '2.5 亿元', correct: true },
      { id: 'seed-fund-opt-c', text: '3.0 亿元', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_fund_quiz',
    explanation: '投后估值 = 投前 2.2 亿元 + 本轮 3000 万元 = 2.5 亿元；出让 12% 对应 3000 万 ÷ 2.5 亿 = 12%。',
    correctText: '答对了！投前 2.2 亿 + 融资 3000 万 = 投后 2.5 亿。',
    wrongText: '再算一次：投后估值 = 投前估值 + 本轮融资额。',
    style: {
      questionColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      optionBg: C.panel2,
      optionHoverBg: '#25365F',
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：24 个月里程碑排序
  const capSort = sortable({
    id: 'seed-fund-sort',
    name: 'A 轮后里程碑排序',
    x: 1240,
    y: 228,
    width: 560,
    height: 400,
    prompt: '拖拽排序：按时间顺序排好 A 轮后的四个关键里程碑',
    items: [
      { id: 'seed-fund-cap-1', text: '完成 A 轮交割与资金到账（2027 Q1）' },
      { id: 'seed-fund-cap-2', text: '发布智能体市场 2.0 与治理中心（2027 Q2）' },
      { id: 'seed-fund-cap-3', text: '付费客户突破 800 家（2027 Q4）' },
      { id: 'seed-fund-cap-4', text: 'ARR 达到 1.4 亿元、NRR 135%（2028 Q2）' },
    ],
    correctOrder: ['seed-fund-cap-1', 'seed-fund-cap-2', 'seed-fund-cap-3', 'seed-fund-cap-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'seed_cap_sort',
    explanation: '按 24 个月资金计划：先完成交割与市场 2.0 发布，再用渠道放量突破 800 家客户，2028 年中达成 1.4 亿 ARR 与 135% NRR（示例）。',
    correctText: '排序正确！24 个月里程碑一气呵成。',
    wrongText: '顺序还不对：先交割，再发版，再放量，最后冲 ARR。',
    style: {
      promptColor: C.ivory,
      itemBg: C.panel2,
      itemBorder: '#3A4C78',
      itemTextColor: C.ivory,
      activeBg: '#25365F',
      activeBorder: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      accent: C.coral,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 左下：估值与股权表
  const valuationTable = table({
    id: 'seed-fund-table',
    name: '融资轮次与估值股权表（示例数据）',
    x: 120,
    y: 640,
    width: 560,
    height: 180,
    columns: ['轮次', '融资额', '出让股份', '投后估值'],
    rows: [
      ['天使轮 2024', '500 万', '10%', '5,000 万'],
      ['Pre-A 轮 2025', '1,500 万', '11.1%', '1.35 亿'],
      ['A 轮 本轮', '3,000 万', '12%', '2.5 亿'],
    ],
    columnWeights: [1.15, 0.95, 0.8, 0.95],
    style: {
      headerBg: C.gold,
      headerColor: C.onGold,
      rowBg: C.panel,
      altRowBg: C.panel2,
      borderColor: C.line,
      borderWidth: 1,
      textColor: '#E7ECF6',
      fontSize: 15,
      headerFontSize: 15,
      paddingX: 14,
      rowHeight: 44,
      headerHeight: 42,
      radius: 16,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const valuationNote = t({
    id: 'seed-fund-valuation-note',
    name: '估值与股权口径说明',
    x: 120,
    y: 828,
    width: 560,
    height: 72,
    text: '估值口径（示例）：投后估值 = 投前 2.2 亿元 + 本轮 3,000 万元 = 2.5 亿元；本轮后创始团队 58%、员工期权 12%、既有投资人 18%、A 轮新投资 12%，资金按 24 个月计划投放。',
    style: { fontSize: 15, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
  });

  // 中下：资金用途填空
  const fundFill = fillBlank({
    id: 'seed-fund-fill',
    name: '研发投入占比与金额填空',
    x: 700,
    y: 640,
    width: 560,
    height: 260,
    prefix: '',
    question: '研发投入占资金比例 ______%，对应金额约 ______ 万元。',
    blanks: [
      { id: 'seed-fund-blank-1', label: '① 研发投入占比（%）', placeholder: '填写数字', answers: ['45', '45%'], width: 150 },
      { id: 'seed-fund-blank-2', label: '② 研发投入金额（万元）', placeholder: '填写数字', answers: ['1350', '1,350', '1350万', '1,350 万'], width: 150 },
    ],
    explanation: '总融资 3,000 万元：研发 45% × 3000 万 = 1350 万元；其余为市场 30%（900 万）、生态 15%（450 万）、运营 10%（300 万）（示例预算）。',
    correctText: '算对了！研发 1350 万元，占资金用途的 45%。',
    wrongText: '再核对一下：45% × 3000 万 = 1350 万元。',
    variableName: 'seed_fund_fill',
    style: {
      questionColor: C.ivory,
      textColor: C.body,
      cardBg: C.panel,
      cardBorder: C.line,
      inputBg: C.panel2,
      inputBorder: '#3A4C78',
      focusColor: C.coral,
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 19,
      questionSize: 19,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：本轮后股权结构进度条
  const equitySpecs = [
    { key: '1', label: '创始团队', value: 58, pct: '58%', color: C.coral, color2: C.coralSoft },
    { key: '2', label: '员工期权池', value: 12, pct: '12%', color: C.gold, color2: C.goldSoft },
    { key: '3', label: '既有投资人', value: 18, pct: '18%', color: C.blue, color2: '#B4C8FF' },
    { key: '4', label: 'A 轮新投资', value: 12, pct: '12%', color: C.teal, color2: '#9BF2DF' },
  ];
  const equityBars = equitySpecs.map((spec, index) =>
    progress({
      id: `seed-fund-equity-bar-${spec.key}`,
      name: `股权结构进度 · ${spec.label}`,
      x: 170,
      y: 59 + index * 46,
      width: 220,
      height: 20,
      value: spec.value,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: spec.color,
      fillColor2: spec.color2,
      radius: 10,
      showLabel: false,
      labelColor: C.body,
      fontSize: 16,
      labelPosition: 'right',
    }),
  );
  const equityGroup = group(
    [
      shape('roundRect', {
        id: 'seed-fund-equity-bg',
        name: '股权结构底板',
        x: 0,
        y: 0,
        width: 520,
        height: 260,
        radius: 22,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-fund-equity-title',
        name: '股权结构标题',
        x: 20,
        y: 12,
        width: 480,
        height: 32,
        text: '本轮后股权结构（示例）',
        style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...equitySpecs.flatMap((spec, index) => [
        t({
          id: `seed-fund-equity-label-${spec.key}`,
          name: `股权结构标签 · ${spec.label}`,
          x: 20,
          y: 54 + index * 46,
          width: 140,
          height: 30,
          text: spec.label,
          style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-fund-equity-pct-${spec.key}`,
          name: `股权结构读数 · ${spec.label}`,
          x: 406,
          y: 54 + index * 46,
          width: 94,
          height: 30,
          text: spec.pct,
          style: { fontSize: 17, fontWeight: 700, color: spec.color, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      ...equityBars,
      t({
        id: 'seed-fund-equity-note',
        name: '股权数据说明',
        x: 20,
        y: 232,
        width: 480,
        height: 22,
        text: '注：股权与估值数据均为示例，仅用于演示融资结构。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'seed-fund-equity', name: '本轮后股权结构卡', x: 1280, y: 640, width: 520, height: 260 },
  );

  const { prev, next } = navButtons('seed-fund');
  wireNav(prev, next, 'seed-fund-tip');
  const footer = footerBrand('seed-fund-footer');

  add(
    p,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    fundDonut,
    donutCenterNum,
    donutCenterCap,
    fundQuiz,
    capSort,
    valuationTable,
    valuationNote,
    fundFill,
    equityGroup,
    footer,
    prev,
    next,
    num,
  );

  interact(p, 'pageEnter', [act.wait(500), act.show('seed-fund-tip', 'fade'), act.wait(3200), act.hide('seed-fund-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-fund-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-cases')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-close')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-fund-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  animate(fundDonut, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1000 });
  animate(donutCenterNum, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(donutCenterCap, 'fadeIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(fundQuiz, 'slideInLeft', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(capSort, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(valuationTable, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(valuationNote, 'fadeIn', { duration: 440 });
  animate(fundFill, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(equityGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  equityBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: 1750 + index * 100, duration: 800 });
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '本轮我们拟融资 3000 万人民币、出让 12% 股份：投前估值 2.2 亿元、投后估值 2.5 亿元，资金可支撑 24 个月。先请大家看左上角环形图（示例预算）：研发投入 45%，对应 1350 万元；市场与销售 30%，对应 900 万元；生态与伙伴 15%，对应 450 万元；运营与合规 10%，对应 300 万元，合计 100%。请一位同事完成中间的选择题：本轮 3000 万融资对应的投后估值是多少？正确答案是 B——2.5 亿元，因为投后估值 = 投前 2.2 亿 + 3000 万 = 2.5 亿，出让 12% 对应 3000 万 ÷ 2.5 亿。右上方请另一位同事把 A 轮后的四个里程碑按时间排序：2027 Q1 交割与资金到账 → 2027 Q2 发布智能体市场 2.0 与治理中心 → 2027 Q4 付费客户突破 800 家 → 2028 Q2 ARR 达到 1.4 亿元、NRR 135%（示例）。左下角表格回顾了三轮融资：天使轮 2024 年 500 万出让 10%、Pre-A 轮 2025 年 1500 万出让 11.1%、A 轮 2025 年 3000 万出让 12%；本轮后创始团队 58%、员工期权 12%、既有投资人 18%、A 轮新投资 12%。请再完成下方填空：研发投入占比 45%，对应金额 1350 万元。按 H 键切换融资口径提示，按 F 键全屏，按 1 返回案例页、按 2 进入总结与问答。',
    goal: '讲清本轮融资方案与资金用途：3000 万、12%、投后 2.5 亿元；45% 研发、30% 市场、15% 生态、10% 运营，并用问答、排序、填空与股权进度条确认投资人对交易结构的理解。',
    points: [
      '本轮融资 3000 万人民币、出让 12% 股份；投前估值 2.2 亿元、投后估值 2.5 亿元，可支撑 24 个月。',
      '资金用途（示例预算）：研发 45%（1350 万元）、市场与销售 30%（900 万元）、生态与伙伴 15%（450 万元）、运营与合规 10%（300 万元）。',
      '融资历史（示例数据）：天使轮 2024 年 500 万 / 10% / 投后 5,000 万；Pre-A 轮 2025 年 1,500 万 / 11.1% / 投后 1.35 亿；A 轮 3,000 万 / 12% / 投后 2.5 亿。',
      '本轮后股权结构（示例）：创始团队 58%、员工期权 12%、既有投资人 18%、A 轮新投资 12%。',
      '24 个月里程碑：2027 Q1 交割到账 → Q2 市场 2.0 与治理中心 → Q4 客户破 800 家 → 2028 Q2 ARR 1.4 亿、NRR 135%。',
    ],
    question: '为什么本轮只出让 12% 股份，而不是多融一些？',
    answer: '本轮 3000 万足以支撑 24 个月把产品领先转为规模领先；少稀释可以保留团队与老股东的长期激励，也为下一轮留出估值空间。',
    operation: '观察资金用途环形图；完成估值选择题；拖动排序四个里程碑并点击检查；完成研发占比与金额填空；点击「融资口径」或悬停「下一页」查看小贴士；双击环形图播放提示音；按 H 键切换提示；按 F 键全屏；按 1/2 跳页。',
    transition: '最后，用一页把整场路演收拢成三句话，并留出时间回答各位的问题。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 总结与问答
function buildClosePage(): Page {
  const p = page(
    'seed-close',
    '总结与问答',
    { type: 'gradient', color: C.spaceDeep, color2: '#15213F', angle: 145 },
    { type: 'zoom', duration: 600, easing: 'easeOutCubic' },
  );

  // 底层：彩带特效与静态光晕
  const confetti = effect({
    id: 'seed-close-confetti',
    name: '通关彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.coral, C.gold, C.teal, C.ivory],
    count: 84,
    speed: 1,
    size: 1.15,
    loop: false,
    autoPlay: true,
  });
  const glowA = shape('ellipse', {
    id: 'seed-close-glow-a',
    name: '左下珊瑚光晕',
    x: -300,
    y: 680,
    width: 1300,
    height: 760,
    fill: { type: 'linear', color: '#FF6B4A', color2: '#0A1022', angle: 90, opacity: 0.22 },
  });
  const glowB = shape('ellipse', {
    id: 'seed-close-glow-b',
    name: '右上暖金光斑',
    x: 1280,
    y: -220,
    width: 820,
    height: 660,
    fill: { type: 'linear', color: '#F6C453', color2: '#0A1022', angle: 135, opacity: 0.14 },
  });

  const kicker = pageKicker('seed-close-kicker', '09 / 总结与问答 · SUMMARY & Q&A');
  const title = pageTitle('seed-close-title', '总结与问答：让星火点燃下一段增长');
  const sub = pageSub(
    'seed-close-sub',
    '一句话记住星火计划：用智能体工作流底座，把企业里最重复的流程交给可靠的自动化。',
    1000,
  );
  const num = pageNum('seed-close-num', '11 / 11');

  const hintBtn = headerHintButton('seed-close-hint', '通关提示');
  wireTipButton(hintBtn, 'seed-close-tip');
  const tipNode = tipPill(
    'seed-close-tip',
    '总结与问答小贴士',
    1130,
    166,
    460,
    44,
    '按 F 全屏 · 按 H 切换提示 · 按 1 回到封面 · 按 2 回到融资',
    17,
  );

  // 左上：四张要点卡片
  const summarySpecs = [
    {
      key: '1',
      x: 120,
      y: 228,
      title: '机会',
      desc: '企业流程走向智能体化，窗口期仅约 18 个月（示例）。',
      iconName: 'target',
      color: C.coral,
      tint: '#3A2118',
    },
    {
      key: '2',
      x: 476,
      y: 228,
      title: '方案',
      desc: '连接 + 编排 + 治理三层底座，76% 流程无需人工介入。',
      iconName: 'layers',
      color: C.gold,
      tint: '#2A2414',
    },
    {
      key: '3',
      x: 120,
      y: 364,
      title: '增长',
      desc: 'ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍（示例）。',
      iconName: 'chartLine',
      color: C.teal,
      tint: '#12332F',
    },
    {
      key: '4',
      x: 476,
      y: 364,
      title: '融资',
      desc: '3000 万 · 出让 12% · 投后 2.5 亿元，可支撑 24 个月。',
      iconName: 'briefcase',
      color: C.blue,
      tint: '#16264A',
    },
  ];
  const summaryCards = summarySpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `seed-close-card-${spec.key}-bg`,
          name: '要点卡底板',
          x: 0,
          y: 0,
          width: 340,
          height: 120,
          radius: 18,
          fill: { type: 'solid', color: C.panel },
          stroke: { color: C.line, width: 2, opacity: 1 },
        }),
        icon({
          id: `seed-close-card-${spec.key}-icon`,
          name: '要点卡图标',
          x: 18,
          y: 18,
          width: 42,
          height: 42,
          icon: spec.iconName,
          color: spec.color,
          strokeWidth: 2.2,
          background: { type: 'solid', color: spec.tint },
          radius: 12,
        }),
        t({
          id: `seed-close-card-${spec.key}-title`,
          name: `要点卡标题 · ${spec.title}`,
          x: 72,
          y: 14,
          width: 252,
          height: 32,
          text: spec.title,
          style: { fontSize: 19, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `seed-close-card-${spec.key}-desc`,
          name: `要点卡说明 · ${spec.title}`,
          x: 72,
          y: 50,
          width: 252,
          height: 60,
          text: spec.desc,
          style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
        }),
      ],
      { id: `seed-close-card-${spec.key}`, name: `要点卡 · ${spec.title}`, x: spec.x, y: spec.y, width: 340, height: 120 },
    ),
  );

  // 左下：投资人关注点排序
  const focusSort = sortable({
    id: 'seed-close-sort',
    name: '投资人关注点优先级排序',
    x: 120,
    y: 498,
    width: 700,
    height: 402,
    prompt: '拖动排序：A 轮阶段最该被验证的四件事（示例答案）',
    items: [
      { id: 'seed-close-sort-1', text: '单位经济是否持续改善（LTV / CAC ≥ 3）' },
      { id: 'seed-close-sort-2', text: '净收入留存率能否稳定在 120% 以上' },
      { id: 'seed-close-sort-3', text: '大客户续约与收入集中度是否可控' },
      { id: 'seed-close-sort-4', text: '研发投入的产出效率与产品节奏' },
    ],
    correctOrder: ['seed-close-sort-1', 'seed-close-sort-2', 'seed-close-sort-3', 'seed-close-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'seed_focus_sort',
    explanation: 'A 轮阶段先看增长质量（单位经济与 NRR），再看收入结构与研发效率；排序没有唯一标准，但质量指标应排在最前（示例）。',
    correctText: '排序正确！增长质量永远是 A 轮的第一优先级。',
    wrongText: '再调整试试：先看增长质量，再看结构与效率。',
    style: {
      promptColor: C.ivory,
      itemBg: C.panel2,
      itemBorder: '#3A4C78',
      itemTextColor: C.ivory,
      activeBg: '#25365F',
      activeBorder: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      accent: C.coral,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右上：现场投票
  const finalQuiz = quiz({
    id: 'seed-close-quiz',
    name: '总结现场投票题',
    x: 860,
    y: 228,
    width: 940,
    height: 440,
    prefix: '互动投票 · 第 4 题',
    question: '现场投票：A 轮最该优先验证的关键指标是？',
    options: [
      { id: 'seed-close-opt-a', text: '收入增速是否继续保持翻倍', correct: false },
      { id: 'seed-close-opt-b', text: '单位经济与净留存是否持续改善', correct: true },
      { id: 'seed-close-opt-c', text: '团队规模与办公面积是否扩张', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_final_vote',
    explanation: 'A 轮阶段看增长质量：单位经济（LTV / CAC）与净收入留存率（NRR）决定增长是否可持续，也是本轮资金投放的核心依据。',
    correctText: '共识达成！增长质量是本轮第一优先级。',
    wrongText: '再想想：A 轮最怕的是「有增长、没质量」。',
    style: {
      questionColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      optionBg: C.panel2,
      optionHoverBg: '#25365F',
      accent: C.coral,
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右中：Q&A 卡片 + 关注按钮
  const watchBtn = btn({
    id: 'seed-close-watch',
    name: '关注后续进展按钮',
    x: 24,
    y: 104,
    width: 190,
    height: 34,
    label: '关注后续进展',
    icon: 'bookmark',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 15, radius: 17, paddingX: 10 },
  });
  const watchClip = pressClip(watchBtn);
  interact(watchBtn, 'click', [act.toggleVar('seed_watch'), act.toggle('seed-close-watch-on', 'fade')]);
  interact(watchBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
  bindPress(watchBtn, watchClip);

  const watchOn = t({
    id: 'seed-close-watch-on',
    name: '已关注状态提示',
    x: 226,
    y: 104,
    width: 230,
    height: 34,
    text: '已加入关注清单',
    style: { fontSize: 16, fontWeight: 700, color: C.teal, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  watchOn.visible = false;

  const qaGroup = group(
    [
      shape('roundRect', {
        id: 'seed-close-qa-bg',
        name: 'Q&A 卡片底板',
        x: 0,
        y: 0,
        width: 480,
        height: 140,
        radius: 20,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      icon({
        id: 'seed-close-qa-icon',
        name: 'Q&A 图标',
        x: 20,
        y: 14,
        width: 44,
        height: 44,
        icon: 'message',
        color: C.coral,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#3A2118' },
        radius: 12,
      }),
      t({
        id: 'seed-close-qa-title',
        name: 'Q&A 标题',
        x: 76,
        y: 10,
        width: 384,
        height: 32,
        text: 'Q&A 问答时间',
        style: { fontSize: 23, fontWeight: 800, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'seed-close-qa-body',
        name: 'Q&A 常见提问说明',
        x: 24,
        y: 46,
        width: 432,
        height: 56,
        text: '常见提问：客户集中度、竞争壁垒、资金投放节奏、下一轮里程碑与退出路径；可关注后续进展，或打开数据室查看一页纸 BP（示例）。',
        style: { fontSize: 14, fontWeight: 500, color: C.body, lineHeight: 1.32, wrap: true },
      }),
      watchBtn,
      watchOn,
    ],
    { id: 'seed-close-qa', name: 'Q&A 问答卡', x: 860, y: 676, width: 480, height: 140 },
  );

  // 右中：预约深度沟通卡片（点亮星火 + 数据室外链）
  const likeBtn = btn({
    id: 'seed-close-like',
    name: '点亮星火 +1 按钮',
    x: 24,
    y: 82,
    width: 184,
    height: 42,
    label: '点亮星火 +1',
    icon: 'sparkles',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...coralBtnStyle, fontSize: 17, radius: 21, paddingX: 10 },
  });
  const likeClip = pressClip(likeBtn);
  interact(likeBtn, 'click', [
    act.addVar('seed_likes', '1'),
    act.play('seed-close-like', likeClip),
    act.audio('seed-asset-sparkle', false),
  ]);
  interact(likeBtn, 'doubleClick', [act.audio('seed-asset-success', false)]);
  bindPress(likeBtn, likeClip);

  const urlBtn = btn({
    id: 'seed-close-url',
    name: '打开数据室按钮',
    x: 220,
    y: 82,
    width: 196,
    height: 42,
    label: '打开数据室',
    icon: 'link',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 21, paddingX: 10 },
  });
  const urlClip = pressClip(urlBtn);
  interact(urlBtn, 'click', [act.url('https://xinghuo.example.com/dataroom', true)]);
  interact(urlBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
  bindPress(urlBtn, urlClip);

  const likesReadout = t({
    id: 'seed-close-likes',
    name: '现场意向动态读数',
    x: 24,
    y: 44,
    width: 392,
    height: 28,
    text: '现场已有 {{seed_likes}} 位投资人点亮星火（示例）',
    style: { fontSize: 16, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const contactGroup = group(
    [
      shape('roundRect', {
        id: 'seed-close-contact-bg',
        name: '预约深度沟通底板',
        x: 0,
        y: 0,
        width: 440,
        height: 140,
        radius: 20,
        fill: { type: 'solid', color: C.panel },
        stroke: { color: C.line, width: 2, opacity: 1 },
      }),
      t({
        id: 'seed-close-contact-title',
        name: '预约深度沟通标题',
        x: 24,
        y: 10,
        width: 392,
        height: 32,
        text: '预约深度沟通',
        style: { fontSize: 22, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      likesReadout,
      likeBtn,
      urlBtn,
    ],
    { id: 'seed-close-contact', name: '预约深度沟通卡', x: 1360, y: 676, width: 440, height: 140 },
  );

  // 右下：全功能按钮组
  const homeBtn = btn({
    id: 'seed-close-home',
    name: '回到封面按钮',
    x: 860,
    y: 828,
    width: 170,
    height: 58,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 29, paddingX: 12 },
  });
  const homeClip = pressClip(homeBtn);
  interact(homeBtn, 'click', [act.goto('seed-cover')]);
  bindHoverTip(homeBtn, 'seed-close-tip');
  bindPress(homeBtn, homeClip);

  const fullBtn = btn({
    id: 'seed-close-full',
    name: '全屏按钮',
    x: 1042,
    y: 828,
    width: 130,
    height: 58,
    label: '全屏',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 29, paddingX: 12 },
  });
  const fullClip = pressClip(fullBtn);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
  bindPress(fullBtn, fullClip);

  const chimeBtn = btn({
    id: 'seed-close-chime',
    name: '提示音按钮',
    x: 1184,
    y: 828,
    width: 140,
    height: 58,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 29, paddingX: 12, borderColor: C.gold, textColor: C.gold },
  });
  const chimeClip = pressClip(chimeBtn);
  interact(chimeBtn, 'click', [act.audio('seed-asset-sparkle', false)]);
  interact(chimeBtn, 'doubleClick', [act.audio('seed-asset-success', false)]);
  bindPress(chimeBtn, chimeClip);

  const resetBtn = btn({
    id: 'seed-close-reset',
    name: '重置本页按钮',
    x: 1336,
    y: 828,
    width: 150,
    height: 58,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 29, paddingX: 12 },
  });
  const resetClip = pressClip(resetBtn);
  interact(resetBtn, 'click', [act.resetPage()]);
  bindPress(resetBtn, resetClip);

  const restartBtn = btn({
    id: 'seed-close-restart',
    name: '重新开始按钮',
    x: 1498,
    y: 828,
    width: 150,
    height: 58,
    label: '重新开始',
    icon: 'undo',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...coralBtnStyle, fontSize: 18, radius: 29, paddingX: 12 },
  });
  const restartClip = pressClip(restartBtn);
  interact(restartBtn, 'click', [act.restart()]);
  interact(restartBtn, 'doubleClick', [act.audio('seed-asset-success', false)]);
  bindPress(restartBtn, restartClip);

  const stopBtn = btn({
    id: 'seed-close-stop',
    name: '停止音效按钮',
    x: 1660,
    y: 828,
    width: 140,
    height: 58,
    label: '停止音效',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 29, paddingX: 12 },
  });
  const stopClip = pressClip(stopBtn);
  interact(stopBtn, 'click', [act.stopAudio()]);
  bindPress(stopBtn, stopClip);

  const footer = footerBrand('seed-close-footer');

  add(
    p,
    confetti,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    hintBtn,
    tipNode,
    ...summaryCards,
    focusSort,
    finalQuiz,
    qaGroup,
    contactGroup,
    homeBtn,
    fullBtn,
    chimeBtn,
    resetBtn,
    restartBtn,
    stopBtn,
    footer,
    num,
  );

  // 页面级编排：进入本页展示通关提示；F 全屏、H 切换提示、1/2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('seed-close-tip', 'fade'), act.wait(3600), act.hide('seed-close-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('seed-close-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('seed-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('seed-funding')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('seed-close-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 420 });
  summaryCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 140 : 70, duration: 520 });
  });
  animate(focusSort, 'slideInLeft', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(finalQuiz, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 600 });
  animate(qaGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(contactGroup, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  [homeBtn, fullBtn, chimeBtn, resetBtn, restartBtn, stopBtn].forEach((button, index) => {
    animate(button, 'zoomIn', { startMode: 'delay', delay: 1280 + index * 80, duration: 460 });
  });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 1,
    script:
      '各位投资人，11 页、约 22 分钟的路演到这里就接近尾声了。我们用四张卡片收个尾：机会——企业流程正在走向智能体化，窗口期大约 18 个月；方案——连接、编排、治理三层底座，让 76% 的流程无需人工介入；增长——ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍；融资——3000 万、出让 12%、投后估值 2.5 亿元，可支撑 24 个月。请大家做最后两个互动：先完成右上角的现场投票——A 轮最该优先验证的指标是什么？正确答案是 B，单位经济与净留存率是否持续改善；再请一位同事把左下角「投资人最该被验证的四件事」按优先级排序。接下来是问答时间，欢迎就客户集中度、竞争壁垒、资金投放节奏、下一轮里程碑与退出路径提问；可以点击「点亮星火 +1」表达意向，点击「打开数据室」查看一页纸 BP（示例链接），点击「关注后续进展」加入关注清单。右下角按钮支持回到封面、全屏、提示音、重置本页与重新开始；按 F 全屏，按 H 切换提示，按 1 回到封面，按 2 回到融资计划，点击空白处可收起提示。星火智能是虚构项目，全部数据为示例，感谢各位的时间与反馈。',
    goal: '用一页收拢全篇要点并进入问答：让投资人记住机会、方案、增长与融资四个关键词，并通过投票、排序、Q&A 与意向按钮把现场反馈闭环。',
    points: [
      '机会：企业流程走向智能体化，窗口期约 18 个月；方案：连接 + 编排 + 治理三层底座，76% 流程无需人工介入（示例）。',
      '增长：ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍、回本周期 14 个月（示例数据）；融资：3000 万、出让 12%、投后 2.5 亿元。',
      'A 轮第一优先级是增长质量：单位经济与净留存率的持续改善，比单纯的收入增速或团队规模更重要。',
      '本路演共 11 页、约 22 分钟；星火智能为虚构项目，全部数据、客户与人物均为示例；「重新开始」会重置变量并回到封面。',
    ],
    question: '如果只能追问一个问题，你会先问星火哪一项？为什么？',
    answer: '参考答案：单位经济与净留存率——它们决定增长是否可持续；也可以追问客户集中度、竞争壁垒、资金投放节奏或下一轮里程碑。',
    operation: '完成右上角现场投票；拖动排序左下角四件事并点击检查；点击「关注后续进展」切换关注状态；点击「点亮星火 +1」累加意向读数并播放音效；点击「打开数据室」在新窗口打开示例链接；使用「回到封面 / 全屏 / 提示音 / 重置本页 / 重新开始 / 停止音效」按钮；按 F 全屏、H 切换提示、1 回封面、2 回融资；点击空白处收起提示。',
    transition: '路演结束，进入 Q&A 与一对一深度沟通；如时间充裕，可按 2 回到融资计划逐项细看，或按 1 回到封面重新开始。',
    board: '收尾口诀：机会 18 个月、方案三层底座、增长 1.05 亿 / 132%、融资 3000 万 / 12%；一句话——让每个团队都拥有自己的智能体工作流。',
  });
  return p;
}

// ---------------------------------------------------------------- 页面构建列表与项目导出
const PAGE_BUILDERS: (() => Page)[] = [
  buildCoverPage,
  buildOpportunityPage,
  buildSolutionPage,
  buildProductPage,
  buildBusinessPage,
  buildCompetitionPage,
  buildGrowthPage,
  buildCasesPage,
  buildTeamPage,
  buildFundingPage,
  buildClosePage,
];

/** 创建「星火计划：A 轮融资路演」模板项目（11 页，1920×1080，虚构项目与示例数据） */
export function createSeedPitchTemplate(): Project {
  const project = makeProject({
    name: '星火计划：A 轮融资路演',
    description:
      '面向 A 轮投资人的 11 页创业路演汇报：从机会与痛点、解决方案、产品演示、商业模式、市场与竞争，到增长数据与增速情景模拟、客户案例、团队里程碑、融资计划与总结问答，覆盖 20 类互动节点、15 种交互动作与 300 个以上交互点；内嵌 3 张原创 SVG 图示与 4 段 WAV 提示音。星火智能为虚构项目，全部经营数据、客户案例与人物均为示例。',
    templateId: 'seed-pitch',
    pages: PAGE_BUILDERS.map((build) => build()),
    assets: templateAssets(),
    variables: vars(
      ['seed_deploy_mode', '公有云'],
      ['seed_growth_rate', '35'],
      ['seed_arr_status', '待测算'],
      ['seed_demo_step', '1'],
      ['seed_demo_quiz', '0'],
      ['seed_revenue_match', ''],
      ['seed_econ_fill', '0'],
      ['seed_case_vote', '0'],
      ['seed_roadmap_step', '3'],
      ['seed_fund_quiz', '0'],
      ['seed_fund_fill', '0'],
      ['seed_cap_sort', ''],
      ['seed_final_vote', '0'],
      ['seed_focus_sort', ''],
      ['seed_likes', '0'],
      ['seed_watch', 'false'],
    ),
  });

  // 游戏化后处理：星火计划投决会通关玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'tech',
    badges: [
      badge('badge-seed-seat', '观察席', '连续 2 题首次作答正确', 'eye', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-seed-star', '尽调新星', '3 题以上首答正确率 80%', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-seed-unit', '单位经济', '2 题无提示全对', 'chartBar', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-seed-growth', '增长证据', '累计表现分达到 400', 'chartLine', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-seed-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-seed-deal', '交易顾问', '经验等级达到 Lv.2', 'briefcase', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-seed-pass', '投决通关', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-seed-1', '机会痛点', 'seed-opportunity'),
      pathNode('lp-seed-2', '解决方案', 'seed-solution'),
      pathNode('lp-seed-3', '商业模式', 'seed-business'),
      pathNode('lp-seed-4', '增长数据', 'seed-growth'),
      pathNode('lp-seed-5', '客户案例', 'seed-cases'),
      pathNode('lp-seed-6', '融资计划', 'seed-funding'),
      pathNode('lp-seed-7', '总结问答', 'seed-close'),
    ],
    chapters: {
      'seed-opportunity': { index: '01', total: '04', title: '火种·机会', subtitle: '为什么是现在' },
      'seed-solution': { index: '02', total: '04', title: '引擎·方案', subtitle: '解决方案与产品演示' },
      'seed-business': { index: '03', total: '04', title: '账本·模式', subtitle: '商业模式、市场与增长' },
      'seed-funding': { index: '04', total: '04', title: '点火·交易', subtitle: '融资计划与资金用途' },
    },
    transitions: {
      'seed-product': 'zoom',
      'seed-competition': 'blinds',
      'seed-growth': 'slideLeft',
      'seed-cases': 'circle',
      'seed-team': 'slideUp',
    },
    practice: ['seed-close-quiz'],
    goalCard: {
      title: '目标：完成星火计划尽调',
      points: ['说出痛点与解决方案', '核对单位经济模型', '给出投决结论'],
      minutes: 22,
      rewardPreview: '尽调观察员徽章',
    },
    hook: { text: '投资人最关心的三个数字是什么？', x: 1200, y: 892, width: 580, height: 64 },
  });
  return project;
}
