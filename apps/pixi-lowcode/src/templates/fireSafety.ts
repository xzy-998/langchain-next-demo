/**
 * 内置模板：火场逃生：校园消防安全情景课
 * 校园安全教育主题班会（教学课件 / 安全教育 · 主题班会），深炭黑烟灰底色搭配警示红、
 * 安全橙与逃生绿指示色，危机感与秩序感并存；11 页覆盖 20 类节点、全部交互事件与动作。
 *
 * 页面结构（11 页，1920×1080）：
 * 01 封面          消防疏散插画、主标题、开始逃生演练 / 全屏 / 警报提示音 / 停止提示音按钮、快捷键编排
 * 02 火灾有多可怕   示例数据柱状图、60 秒计时器、烟雾与高温翻转卡、三大致命因素热点与动态文本
 * 03 火源隐患大搜查 教室 / 宿舍隐患场景 SVG + 5 个热点、隐患处置连线配对、随堂判断、隐患清点进度
 * 04 正确报警 119   四空填空、四步报警要点排序、随堂判断、动态记录与报警提示音
 * 05 灭火器使用     提—拔—握—压—扫五步步骤条、灭火器构造热点、30 秒挑战、灭火器类型翻转卡、四步排序
 * 06 逃生姿势与路线 校园疏散路线 SVG + 热点、逃生四要点标签页、门温情景判断分支、烟雾滑块与分支
 * 07 校园疏散演练   90 秒倒计时、疏散进度条、集合打卡与分支核对、随堂判断、演练步骤排序
 * 08 家庭消防计划   家庭平面图 SVG + 热点、家庭消防检查表、家庭计划填空、器材与用途配对
 * 09 常见误区辨析   四张误区翻转卡、随堂判断、误区警示牌热点与动态文本
 * 10 情景闯关演练   两道随堂判断、填空、排序、配对、完成标记与条件分支、通关彩带特效
 * 11 课堂小结与安全承诺 四张小结卡、安全承诺按钮与动态承诺状态、课堂投票判断、通关按钮与空白重置
 *
 * 内嵌素材：5 张原创 SVG 图示（校园消防疏散插画、教室 / 宿舍隐患场景、校园疏散路线、家庭消防平面图、
 * 干粉灭火器构造）+ 5 段 WAV 提示音（警报、通关、点击、课堂铃、集合锣）。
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
/** 烟灰炭黑 + 警示红 + 安全橙 + 逃生绿：消防安全教育配色 */
const C = {
  night: '#121418',
  night2: '#1C2026',
  night3: '#272C34',
  nightLine: '#3A4049',
  paper: '#F7F4EE',
  paper2: '#EEE8DD',
  card: '#FFFFFF',
  ink: '#1B1D22',
  body: '#3C424B',
  muted: '#6B7280',
  rule: '#DDD6C9',
  track: '#EAE4D9',
  red: '#D93A32',
  redDeep: '#A92520',
  redSoft: '#FBE6E2',
  redPale: '#FDF1EE',
  orange: '#F08A24',
  orangeDeep: '#B85F0E',
  orangePale: '#FFF1DE',
  yellow: '#F5C445',
  goldInk: '#7A4E0B',
  green: '#219A5C',
  greenDeep: '#146C40',
  greenPale: '#E2F5EA',
  greenBright: '#43CF86',
  onDark: '#F7F4EE',
  onDarkSoft: '#D3CEC4',
  onDarkMuted: '#98948C',
} as const;

/** 内容卡投影 */
const cardShadow = {
  enabled: true,
  color: '#3A2A1A',
  blur: 26,
  offsetX: 0,
  offsetY: 10,
  opacity: 0.1,
};

/** 小卡片投影 */
const softShadow = {
  enabled: true,
  color: '#3A2A1A',
  blur: 16,
  offsetX: 0,
  offsetY: 6,
  opacity: 0.08,
};

/** 深色页面卡片投影 */
const darkShadow = {
  enabled: true,
  color: '#000000',
  blur: 30,
  offsetX: 0,
  offsetY: 12,
  opacity: 0.35,
};

// ---------------------------------------------------------------- 通用辅助
/** 内容页眉标：统一位于左上角 */
function pageKicker(id: string, text: string, color: string = C.redDeep): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 120,
    y: 44,
    width: 1180,
    height: 30,
    text,
    style: { fontSize: 18, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题：统一位于眉标下方 */
function pageTitle(id: string, text: string, color: string = C.ink, width = 1420, fontSize = 44): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 72,
    width,
    height: 60,
    text,
    style: { fontSize, fontWeight: 800, color, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
}

/** 内容页导语 / 副标题 */
function pageSub(id: string, text: string, color: string = C.body, width = 1480): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 120,
    y: 138,
    width,
    height: 32,
    text,
    style: { fontSize: 20, fontWeight: 500, color, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
}

/** 右上角页码 */
function pageNum(id: string, text: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1620,
    y: 44,
    width: 180,
    height: 30,
    text,
    style: { fontSize: 18, fontWeight: 600, color, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 底部品牌字样：统一贴近页脚安全区（y≈980–1030） */
function footerBrand(id: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚品牌',
    x: 760,
    y: 990,
    width: 400,
    height: 34,
    text: '火场逃生 · 校园消防安全情景课',
    style: { fontSize: 18, fontWeight: 500, color, letterSpacing: 1, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页底部翻页按钮：上一页 / 下一页 */
function navButtons(pagePrefix: string): { prev: ButtonNode; next: ButtonNode } {
  const prev = btn({
    id: `${pagePrefix}-prev`,
    name: '上一页按钮',
    x: 120,
    y: 916,
    width: 190,
    height: 60,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: '#F6EFE4',
      textColor: C.ink,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: C.rule,
      borderWidth: 2,
      paddingX: 20,
    },
  });
  interact(prev, 'click', [act.prev()]);
  const next = btn({
    id: `${pagePrefix}-next`,
    name: '下一页按钮',
    x: 1610,
    y: 916,
    width: 190,
    height: 60,
    label: '下一页',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.night2,
      hoverBackground: C.night3,
      textColor: C.onDark,
      fontSize: 21,
      fontWeight: 700,
      radius: 30,
      borderColor: C.night2,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  interact(next, 'click', [act.next()]);
  return { prev, next };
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

/** 为节点挂一个 manual 的按下缩放片段，返回片段 ID（供 pressDown / pressUp 播放与停止） */
function pressClip(node: SceneNode): string {
  const clip = animate(node, 'pop', {
    trigger: 'manual',
    startMode: 'delay',
    delay: 0,
    duration: 320,
    name: '按下缩放反馈',
  });
  return clip.id;
}

/** 为节点绑定按下 / 松开反馈 */
function bindPress(node: SceneNode, clipId: string): void {
  interact(node, 'pressDown', [act.play(node.id, clipId)]);
  interact(node, 'pressUp', [act.stop(node.id, clipId)]);
}

/** 隐藏提示条：默认不可见，由按钮、快捷键或页面事件控制显隐 */
function tipPill(id: string, name: string, x: number, y: number, width: number, height: number, text: string, fontSize = 18): TextNode {
  const node = t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    padding: 10,
    radius: 24,
    background: { type: 'solid', color: C.night2 },
    style: { fontSize, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  node.visible = false;
  return node;
}

/** 小贴士按钮：点击切换提示、悬停显隐、双击提示音、按下缩放 */
function wireTipButton(button: ButtonNode, tipId: string, audioId: string): void {
  const clipId = pressClip(button);
  interact(button, 'click', [act.toggle(tipId, 'rise')]);
  interact(button, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(button, 'hoverLeave', [act.hide(tipId, 'fade')]);
  interact(button, 'doubleClick', [act.audio(audioId, false)]);
  bindPress(button, clipId);
}

/** 为上一页 / 下一页按钮补上按压反馈（不挂双击，避免连续翻页） */
function wireNavButtons(prev: ButtonNode, next: ButtonNode): void {
  bindPress(next, pressClip(next));
  bindPress(prev, pressClip(prev));
}

/** 浅底描边小按钮样式 */
const ghostBtnStyle = {
  background: '#FFFFFF',
  hoverBackground: C.orangePale,
  textColor: C.ink,
  fontSize: 18,
  fontWeight: 700,
  radius: 23,
  borderColor: C.rule,
  borderWidth: 2,
  paddingX: 16,
};

/** 页面底部居中提示条的统一定位（避开左右翻页按钮） */
const TIP_X = 560;
const TIP_Y = 918;
const TIP_W = 800;
const TIP_H = 48;

// ---------------------------------------------------------------- 内嵌 SVG 素材

/** 封面插画：校园教学楼、安全出口指示牌、119 徽章、灭火器与疏散方向 */
const COVER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 640" width="800" height="640">
  <defs>
    <linearGradient id="cvBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1B1F27"/>
      <stop offset="1" stop-color="#0F1115"/>
    </linearGradient>
    <linearGradient id="cvGlow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F08A24"/>
      <stop offset="1" stop-color="#D93A32"/>
    </linearGradient>
    <radialGradient id="cvHalo" cx="0.5" cy="0.45" r="0.55">
      <stop offset="0" stop-color="#F08A24" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#F08A24" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="640" rx="32" fill="url(#cvBg)"/>
  <rect x="10" y="10" width="780" height="620" rx="26" fill="none" stroke="#3A4049" stroke-width="2"/>
  <circle cx="560" cy="230" r="250" fill="url(#cvHalo)"/>
  <rect x="10" y="520" width="780" height="110" fill="#15181E"/>
  <line x1="10" y1="520" x2="790" y2="520" stroke="#3A4049" stroke-width="3"/>
  <g>
    <rect x="52" y="250" width="330" height="270" rx="10" fill="#232831" stroke="#3A4049" stroke-width="3"/>
    <rect x="52" y="236" width="330" height="26" rx="8" fill="#2D3440"/>
    <g fill="#F5C445" opacity="0.85">
      <rect x="84" y="292" width="44" height="52" rx="4"/>
      <rect x="150" y="292" width="44" height="52" rx="4"/>
      <rect x="216" y="292" width="44" height="52" rx="4"/>
      <rect x="282" y="292" width="44" height="52" rx="4"/>
      <rect x="84" y="376" width="44" height="52" rx="4" opacity="0.55"/>
      <rect x="150" y="376" width="44" height="52" rx="4"/>
      <rect x="216" y="376" width="44" height="52" rx="4" opacity="0.55"/>
      <rect x="282" y="376" width="44" height="52" rx="4"/>
    </g>
    <rect x="310" y="420" width="66" height="100" rx="5" fill="#0F3A25" stroke="#43CF86" stroke-width="4"/>
    <rect x="318" y="428" width="50" height="84" rx="3" fill="#1C5A3A"/>
    <text x="343" y="482" text-anchor="middle" font-size="15" fill="#B9F5D2" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">出口</text>
    <text x="72" y="222" font-size="22" fill="#E7E2D8" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">校园教学楼</text>
    <text x="72" y="192" font-size="14" fill="#98948C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">SCHOOL BUILDING · 疏散演练</text>
  </g>
  <g transform="translate(470,64)">
    <rect width="256" height="74" rx="16" fill="#0F3A25" stroke="#43CF86" stroke-width="4"/>
    <circle cx="42" cy="37" r="20" fill="#43CF86"/>
    <circle cx="47" cy="28" r="5" fill="#0F3A25"/>
    <path d="M45 34 L39 42 M45 35 L51 40 L53 46 M45 35 L41 47 L37 55 M47 35 L54 38" stroke="#0F3A25" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <text x="78" y="34" font-size="22" fill="#D6FBE5" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">安全出口 EXIT</text>
    <text x="78" y="57" font-size="13" fill="#9BDDB8" font-family="'Microsoft YaHei','PingFang SC',sans-serif">沿箭头有序撤离</text>
    <path d="M214 37 h22 m-8 -8 l8 8 l-8 8" stroke="#43CF86" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <path d="M380 520 C 430 500, 470 540, 520 556 C 580 576, 630 540, 690 548" fill="none" stroke="#43CF86" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"/>
  <polygon points="690,548 664,534 666,564" fill="#43CF86"/>
  <text x="440" y="602" font-size="18" fill="#9BDDB8" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">疏散方向：低姿、贴墙、不逆行</text>
  <g transform="translate(586,344)">
    <circle cx="62" cy="62" r="62" fill="url(#cvGlow)"/>
    <circle cx="62" cy="62" r="50" fill="#121418" opacity="0.35"/>
    <text x="62" y="74" text-anchor="middle" font-size="44" fill="#FFFFFF" font-weight="900" font-family="'Microsoft YaHei','PingFang SC',sans-serif">119</text>
    <text x="62" y="100" text-anchor="middle" font-size="14" fill="#FFF3E0" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">火警电话</text>
  </g>
  <g transform="translate(470,430)">
    <rect x="30" y="34" width="40" height="76" rx="14" fill="#D93A32"/>
    <rect x="40" y="54" width="20" height="22" rx="4" fill="#FBE6E2"/>
    <path d="M50 34 V16 H74" stroke="#F3C9C4" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="68" y="8" width="24" height="16" rx="6" fill="#3A4049"/>
    <path d="M34 44 C 10 50, 6 84, 16 108" stroke="#3A4049" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="24" r="12" fill="#E7E2D8" stroke="#3A4049" stroke-width="3"/>
    <text x="86" y="66" font-size="17" fill="#E7E2D8" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">灭火器</text>
    <text x="86" y="90" font-size="13" fill="#98948C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">提 · 拔 · 握 · 压 · 扫</text>
  </g>
  <g opacity="0.22" fill="#C9C4BA">
    <circle cx="640" cy="250" r="52"/>
    <circle cx="692" cy="286" r="42"/>
    <circle cx="710" cy="230" r="34"/>
    <circle cx="596" cy="292" r="36"/>
  </g>
  <g fill="#F5C445">
    <circle cx="430" cy="130" r="5"/>
    <circle cx="640" cy="150" r="4"/>
    <circle cx="730" cy="420" r="5"/>
    <circle cx="420" cy="330" r="3.5"/>
    <circle cx="760" cy="330" r="3"/>
  </g>
  <text x="40" y="614" font-size="15" fill="#98948C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">火场逃生 · 校园消防安全情景课</text>
</svg>
`;

/** 教室 / 宿舍隐患场景 SVG：插座过载、蚊香明火、充电器久插、通道堆物、明火物品 */
const HAZARD_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 460" width="900" height="460">
  <defs>
    <linearGradient id="hzWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF8F2"/>
      <stop offset="1" stop-color="#F0E9DC"/>
    </linearGradient>
    <linearGradient id="hzFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#DCCFB9"/>
      <stop offset="1" stop-color="#C9B99F"/>
    </linearGradient>
  </defs>
  <rect width="900" height="460" rx="28" fill="url(#hzWall)"/>
  <rect x="0" y="330" width="900" height="130" fill="url(#hzFloor)"/>
  <line x1="0" y1="330" x2="900" y2="330" stroke="#BBA98C" stroke-width="3"/>
  <rect x="12" y="12" width="876" height="436" rx="20" fill="none" stroke="#D8CDBB" stroke-width="2"/>
  <text x="30" y="42" font-size="22" fill="#3A2F1E" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">教室 / 宿舍 · 安全隐患场景</text>
  <text x="30" y="66" font-size="14" fill="#7A6E5C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">找一找：哪些地方可能引发火灾？</text>
  <!-- 储物架与明火物品 -->
  <rect x="196" y="128" width="124" height="10" rx="4" fill="#A9885E"/>
  <rect x="206" y="138" width="8" height="44" fill="#A9885E"/>
  <rect x="302" y="138" width="8" height="44" fill="#A9885E"/>
  <rect x="214" y="84" width="24" height="44" rx="5" fill="#D93A32"/>
  <rect x="218" y="96" width="16" height="18" rx="2" fill="#FBE6E2"/>
  <rect x="224" y="76" width="4" height="10" fill="#7A4E0B"/>
  <rect x="262" y="98" width="18" height="30" rx="5" fill="#F08A24"/>
  <rect x="266" y="92" width="10" height="8" rx="2" fill="#3A4049"/>
  <text x="208" y="170" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">储物架</text>
  <!-- 插座与课桌 -->
  <rect x="128" y="224" width="44" height="34" rx="6" fill="#FFFDF8" stroke="#6B7280" stroke-width="2.5"/>
  <rect x="137" y="232" width="5" height="9" rx="2" fill="#6B7280"/>
  <rect x="158" y="232" width="5" height="9" rx="2" fill="#6B7280"/>
  <path d="M150 258 C 142 280, 128 288, 118 300 M150 258 C 160 282, 176 288, 186 300 M150 258 C 150 278, 150 290, 150 300" fill="none" stroke="#3A4049" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="56" y="298" width="200" height="14" rx="5" fill="#C9A77B"/>
  <rect x="70" y="312" width="10" height="52" fill="#A9885E"/>
  <rect x="232" y="312" width="10" height="52" fill="#A9885E"/>
  <rect x="92" y="282" width="128" height="18" rx="6" fill="#FFFDF8" stroke="#6B7280" stroke-width="2"/>
  <g fill="#F08A24">
    <rect x="102" y="270" width="12" height="14" rx="3"/>
    <rect x="128" y="272" width="12" height="12" rx="3"/>
    <rect x="154" y="270" width="12" height="14" rx="3"/>
    <rect x="180" y="272" width="12" height="12" rx="3"/>
  </g>
  <text x="120" y="204" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">插座</text>
  <!-- 床铺与蚊香 -->
  <rect x="382" y="300" width="196" height="92" rx="12" fill="#DDE9F2" stroke="#9FB8CA" stroke-width="3"/>
  <rect x="392" y="308" width="70" height="44" rx="10" fill="#FFFFFF" stroke="#9FB8CA" stroke-width="2"/>
  <path d="M382 348 H578" stroke="#9FB8CA" stroke-width="2.5"/>
  <text x="466" y="430" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">床铺</text>
  <rect x="316" y="386" width="58" height="12" rx="5" fill="#A9885E"/>
  <rect x="324" y="398" width="8" height="24" fill="#A9885E"/>
  <rect x="358" y="398" width="8" height="24" fill="#A9885E"/>
  <circle cx="340" cy="380" r="21" fill="#FFF7E6" stroke="#C9A77B" stroke-width="2"/>
  <path d="M340 380 m0 -15 a15 15 0 1 1 -12 9 a11 11 0 1 1 9 -11 a7 7 0 1 1 -6 6" fill="none" stroke="#7B5E34" stroke-width="4" stroke-linecap="round"/>
  <circle cx="352" cy="372" r="4" fill="#E23D3D"/>
  <path d="M350 366 C 354 360, 358 360, 360 356" fill="none" stroke="#C9C4BA" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
  <!-- 充电位 -->
  <rect x="520" y="182" width="112" height="58" rx="10" fill="#C9A77B"/>
  <rect x="536" y="194" width="80" height="34" rx="6" fill="#E3CFAE"/>
  <rect x="540" y="118" width="42" height="68" rx="9" fill="#2A3038"/>
  <rect x="546" y="126" width="30" height="48" rx="4" fill="#4FA9E0"/>
  <polygon points="562,132 556,148 561,148 558,162 568,144 562,144" fill="#FFF6C9"/>
  <path d="M582 122 C 592 102, 600 94, 604 82" fill="none" stroke="#3A4049" stroke-width="4" stroke-linecap="round"/>
  <rect x="596" y="66" width="34" height="26" rx="5" fill="#FFFDF8" stroke="#6B7280" stroke-width="2.5"/>
  <rect x="604" y="74" width="4" height="8" fill="#6B7280"/>
  <rect x="616" y="74" width="4" height="8" fill="#6B7280"/>
  <rect x="594" y="158" width="30" height="14" rx="4" fill="#3A4049"/>
  <text x="592" y="112" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">充电位</text>
  <!-- 右侧走廊与疏散通道 -->
  <line x1="700" y1="150" x2="700" y2="330" stroke="#BBA98C" stroke-width="4"/>
  <rect x="726" y="160" width="140" height="172" rx="8" fill="#E8F1E8" stroke="#9BB79F" stroke-width="3"/>
  <rect x="742" y="196" width="108" height="132" rx="6" fill="#F7FBF6" stroke="#9BB79F" stroke-width="2"/>
  <rect x="750" y="214" width="92" height="98" rx="4" fill="#D6EADB"/>
  <text x="796" y="268" text-anchor="middle" font-size="15" fill="#2F6E4C" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">通道门</text>
  <rect x="756" y="142" width="92" height="26" rx="13" fill="#0F3A25"/>
  <text x="802" y="160" text-anchor="middle" font-size="13" fill="#8FE8B5" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">安全出口</text>
  <g>
    <rect x="722" y="322" width="58" height="48" rx="5" fill="#C9A77B" stroke="#8E6F48" stroke-width="2"/>
    <rect x="728" y="284" width="46" height="42" rx="5" fill="#D9BB91" stroke="#8E6F48" stroke-width="2"/>
    <rect x="780" y="344" width="44" height="34" rx="5" fill="#C9A77B" stroke="#8E6F48" stroke-width="2"/>
    <line x1="712" y1="362" x2="752" y2="336" stroke="#8E6F48" stroke-width="6" stroke-linecap="round"/>
    <line x1="712" y1="362" x2="744" y2="374" stroke="#8E6F48" stroke-width="6" stroke-linecap="round"/>
  </g>
  <text x="716" y="286" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">疏散通道</text>
  <text x="706" y="424" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">走廊 / 楼梯口</text>
  <!-- 底部说明 -->
  <text x="30" y="444" font-size="14" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">图示：一间典型的学生教室 / 宿舍（示意场景，隐患位置以热点标注为准）</text>
</svg>
`;

/** 校园疏散路线 SVG：教学楼 → 走廊 → 疏散楼梯 → 安全出口 → 操场集合点 */
const ROUTE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 520" width="900" height="520">
  <defs>
    <linearGradient id="rtBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F6FBF3"/>
      <stop offset="1" stop-color="#E4F1E4"/>
    </linearGradient>
    <linearGradient id="rtField" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#D6EFE0"/>
      <stop offset="1" stop-color="#B9E2C8"/>
    </linearGradient>
  </defs>
  <rect width="900" height="520" rx="28" fill="url(#rtBg)"/>
  <rect x="12" y="12" width="876" height="496" rx="20" fill="none" stroke="#CFE2D2" stroke-width="2"/>
  <text x="34" y="46" font-size="23" fill="#173B2A" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">校园疏散路线示意图</text>
  <text x="34" y="70" font-size="14" fill="#5E7A6A" font-family="'Microsoft YaHei','PingFang SC',sans-serif">沿绿色箭头有序前行，到操场按班级集合</text>
  <path d="M60 420 H840" stroke="#D9D2C3" stroke-width="42" stroke-linecap="round"/>
  <text x="60" y="466" font-size="14" fill="#7A6E5C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">消防车通道 · 禁止堆放杂物与停车</text>
  <rect x="64" y="136" width="248" height="206" rx="14" fill="#FFF8EC" stroke="#D8C9AE" stroke-width="3"/>
  <rect x="64" y="136" width="248" height="40" rx="14" fill="#F3E3C8"/>
  <text x="86" y="164" font-size="19" fill="#4C3A1E" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">教学楼 A · 三层</text>
  <g fill="#BFD9E8" stroke="#8FB6CC" stroke-width="2">
    <rect x="92" y="196" width="40" height="42" rx="4"/>
    <rect x="152" y="196" width="40" height="42" rx="4"/>
    <rect x="212" y="196" width="40" height="42" rx="4"/>
    <rect x="92" y="252" width="40" height="42" rx="4"/>
    <rect x="212" y="252" width="40" height="42" rx="4"/>
  </g>
  <rect x="152" y="252" width="40" height="42" rx="4" fill="#F7C9C2" stroke="#D93A32" stroke-width="2"/>
  <circle cx="172" cy="273" r="11" fill="#D93A32"/>
  <text x="204" y="276" font-size="13" fill="#B02A20" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">起火点</text>
  <rect x="176" y="310" width="54" height="32" rx="4" fill="#3B5B46"/>
  <text x="184" y="332" font-size="13" fill="#EAF6EE" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">教室门</text>
  <rect x="312" y="306" width="168" height="52" rx="10" fill="#EDE5D5" stroke="#CDBFA4" stroke-width="2"/>
  <text x="342" y="338" font-size="15" fill="#6B5A3C" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">走廊通道</text>
  <rect x="352" y="230" width="82" height="88" rx="8" fill="#E6EEF7" stroke="#8FA9C2" stroke-width="2.5"/>
  <g stroke="#8FA9C2" stroke-width="3">
    <line x1="358" y1="248" x2="428" y2="248"/>
    <line x1="358" y1="264" x2="428" y2="264"/>
    <line x1="358" y1="280" x2="428" y2="280"/>
    <line x1="358" y1="296" x2="428" y2="296"/>
  </g>
  <text x="362" y="222" font-size="14" fill="#33506B" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">疏散楼梯</text>
  <rect x="500" y="322" width="76" height="74" rx="8" fill="#17492F" stroke="#219A5C" stroke-width="4"/>
  <rect x="510" y="332" width="56" height="54" rx="4" fill="#237249"/>
  <text x="538" y="365" text-anchor="middle" font-size="14" fill="#D6FBE5" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">出口</text>
  <rect x="496" y="288" width="86" height="26" rx="13" fill="#0F3A25"/>
  <text x="539" y="307" text-anchor="middle" font-size="13" fill="#8FE8B5" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">安全出口</text>
  <ellipse cx="710" cy="330" rx="128" ry="92" fill="url(#rtField)" stroke="#7CBE96" stroke-width="3"/>
  <text x="710" y="318" text-anchor="middle" font-size="22" fill="#1C5237" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">操场 · 集合点</text>
  <text x="710" y="346" text-anchor="middle" font-size="14" fill="#2F6E4C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">按班级列队 · 清点人数</text>
  <g fill="#2F8E5E">
    <circle cx="634" cy="376" r="6"/>
    <circle cx="656" cy="384" r="6"/>
    <circle cx="678" cy="388" r="6"/>
    <circle cx="702" cy="390" r="6"/>
    <circle cx="726" cy="388" r="6"/>
    <circle cx="748" cy="384" r="6"/>
    <circle cx="770" cy="376" r="6"/>
  </g>
  <path d="M230 340 C 270 360, 290 360, 318 344" fill="none" stroke="#219A5C" stroke-width="8" stroke-linecap="round"/>
  <polygon points="318,344 298,336 300,356" fill="#219A5C"/>
  <path d="M438 348 C 462 360, 480 360, 500 352" fill="none" stroke="#219A5C" stroke-width="8" stroke-linecap="round"/>
  <polygon points="500,352 480,342 480,362" fill="#219A5C"/>
  <path d="M584 352 C 602 346, 612 338, 624 330" fill="none" stroke="#219A5C" stroke-width="8" stroke-linecap="round"/>
  <polygon points="626,328 606,330 616,348" fill="#219A5C"/>
  <circle cx="300" cy="290" r="10" fill="#D93A32"/>
  <text x="280" y="272" font-size="13" fill="#A92520" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">灭火器</text>
  <g transform="translate(700,54)">
    <rect width="170" height="84" rx="14" fill="#FFFFFF" stroke="#CFE2D2" stroke-width="1.5" opacity="0.92"/>
    <line x1="16" y1="24" x2="52" y2="24" stroke="#219A5C" stroke-width="6" stroke-linecap="round"/>
    <text x="62" y="29" font-size="13" fill="#2F4A3B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">疏散路线</text>
    <circle cx="34" cy="48" r="7" fill="#D93A32"/>
    <text x="62" y="53" font-size="13" fill="#2F4A3B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">起火点</text>
    <circle cx="34" cy="70" r="7" fill="#2F7A4E"/>
    <text x="62" y="75" font-size="13" fill="#2F4A3B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">集合点</text>
  </g>
</svg>
`;

/** 家庭消防平面图 SVG：厨房、客厅、卧室、阳台与绿色逃生路线 */
const HOME_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 450" width="900" height="450">
  <defs>
    <linearGradient id="hmBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF8F2"/>
      <stop offset="1" stop-color="#F0E9DD"/>
    </linearGradient>
  </defs>
  <rect width="900" height="450" rx="28" fill="url(#hmBg)"/>
  <rect x="12" y="12" width="876" height="426" rx="20" fill="none" stroke="#DCCFBB" stroke-width="2"/>
  <text x="30" y="42" font-size="22" fill="#3A2F1E" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">家庭消防平面图</text>
  <text x="30" y="66" font-size="14" fill="#7A6E5C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">绿色虚线为家庭逃生路线，红色圆点为器材与阀门位置</text>
  <g transform="translate(620,22)">
    <line x1="0" y1="22" x2="40" y2="22" stroke="#219A5C" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>
    <text x="50" y="27" font-size="13" fill="#2F4A3B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">逃生路线</text>
    <circle cx="16" cy="46" r="7" fill="#D93A32"/>
    <text x="30" y="51" font-size="13" fill="#2F4A3B" font-family="'Microsoft YaHei','PingFang SC',sans-serif">器材 / 阀门</text>
  </g>
  <rect x="60" y="90" width="780" height="320" rx="10" fill="#FFFDF8" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="320" y1="90" x2="320" y2="240" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="470" y1="90" x2="470" y2="240" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="60" y1="240" x2="320" y2="240" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="320" y1="240" x2="470" y2="240" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="700" y1="90" x2="700" y2="410" stroke="#C9BBA3" stroke-width="4"/>
  <line x1="470" y1="280" x2="700" y2="280" stroke="#C9BBA3" stroke-width="4"/>
  <text x="82" y="122" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">厨房</text>
  <text x="336" y="122" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">卫生间</text>
  <text x="486" y="122" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">主卧</text>
  <text x="716" y="122" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">阳台</text>
  <text x="716" y="306" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">书房</text>
  <text x="82" y="270" font-size="17" fill="#5A4626" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">客厅</text>
  <rect x="90" y="150" width="112" height="38" rx="6" fill="#E8DCC8" stroke="#B9A582" stroke-width="2"/>
  <circle cx="118" cy="169" r="10" fill="#F7C9C2" stroke="#B96A5C" stroke-width="2"/>
  <circle cx="168" cy="169" r="10" fill="#F7C9C2" stroke="#B96A5C" stroke-width="2"/>
  <rect x="90" y="198" width="46" height="32" rx="5" fill="#DDE9F2" stroke="#9FB8CA" stroke-width="2"/>
  <circle cx="200" cy="190" r="8" fill="#D93A32"/>
  <rect x="336" y="150" width="60" height="52" rx="8" fill="#E6F0F7" stroke="#9FB8CA" stroke-width="2"/>
  <rect x="352" y="164" width="28" height="26" rx="6" fill="#FFFFFF" stroke="#9FB8CA" stroke-width="2"/>
  <rect x="500" y="200" width="160" height="112" rx="10" fill="#DDE9F2" stroke="#9FB8CA" stroke-width="3"/>
  <rect x="510" y="210" width="56" height="40" rx="8" fill="#FFFFFF" stroke="#9FB8CA" stroke-width="2"/>
  <path d="M500 262 H660" stroke="#9FB8CA" stroke-width="2.5"/>
  <rect x="486" y="140" width="34" height="34" rx="6" fill="#F3E3C8" stroke="#B9A582" stroke-width="2"/>
  <circle cx="600" cy="130" r="9" fill="#D93A32"/>
  <rect x="724" y="150" width="92" height="70" rx="8" fill="#DDF0E2" stroke="#8BC9A1" stroke-width="2"/>
  <path d="M740 220 C 744 196, 760 190, 772 186 M786 220 C 788 198, 800 190, 808 184" fill="none" stroke="#3E9B68" stroke-width="4" stroke-linecap="round"/>
  <circle cx="750" cy="150" r="9" fill="#D93A32"/>
  <rect x="722" y="318" width="96" height="66" rx="8" fill="#F5EFE3" stroke="#C9BBA3" stroke-width="2"/>
  <path d="M744 350 H796 M744 366 H784" stroke="#B9A582" stroke-width="4" stroke-linecap="round"/>
  <rect x="90" y="300" width="150" height="56" rx="12" fill="#E8DCC8" stroke="#B9A582" stroke-width="2"/>
  <rect x="250" y="322" width="96" height="14" rx="6" fill="#C9A77B"/>
  <circle cx="400" cy="300" r="10" fill="#D93A32"/>
  <path d="M600 150 C 600 250, 590 300, 480 345 C 400 375, 290 380, 220 395" fill="none" stroke="#219A5C" stroke-width="6" stroke-dasharray="12 9" stroke-linecap="round"/>
  <polygon points="214,400 236,384 240,410" fill="#219A5C"/>
  <rect x="170" y="404" width="84" height="16" rx="6" fill="#FFFFFF"/>
  <text x="182" y="417" font-size="12" fill="#B02A20" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">入户门</text>
  <text x="500" y="438" font-size="13" fill="#2F6E4C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">逃生路线：主卧 → 客厅 → 入户门 → 楼下集合点</text>
</svg>
`;

/** 干粉灭火器构造 SVG：压把、保险销、压力表、喷管与瓶体 */
const EXTINGUISHER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520" width="420" height="520">
  <defs>
    <linearGradient id="exBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF8F2"/>
      <stop offset="1" stop-color="#EFE8DC"/>
    </linearGradient>
    <linearGradient id="exBody" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#E5483E"/>
      <stop offset="0.55" stop-color="#D93A32"/>
      <stop offset="1" stop-color="#A92520"/>
    </linearGradient>
  </defs>
  <rect width="420" height="520" rx="28" fill="url(#exBg)"/>
  <rect x="12" y="12" width="396" height="496" rx="20" fill="none" stroke="#DCCFBB" stroke-width="2"/>
  <text x="28" y="42" font-size="22" fill="#3A2F1E" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">干粉灭火器构造</text>
  <text x="28" y="66" font-size="13" fill="#7A6E5C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">点击热点认识每个部件</text>
  <!-- 压把 -->
  <path d="M262 86 H356 a10 10 0 0 1 10 10 v6 a10 10 0 0 1 -10 10 H262 Z" fill="#2A3038"/>
  <circle cx="268" cy="112" r="14" fill="#3A4049"/>
  <rect x="226" y="108" width="28" height="56" fill="#3A4049"/>
  <!-- 保险销 -->
  <circle cx="245" cy="140" r="13" fill="none" stroke="#F5C445" stroke-width="6"/>
  <line x1="258" y1="140" x2="292" y2="150" stroke="#F5C445" stroke-width="6" stroke-linecap="round"/>
  <!-- 压力表 -->
  <circle cx="315" cy="185" r="26" fill="#FFFFFF" stroke="#3A4049" stroke-width="4"/>
  <path d="M298 180 A20 20 0 0 1 332 180" fill="none" stroke="#219A5C" stroke-width="7" stroke-linecap="round"/>
  <line x1="315" y1="185" x2="326" y2="172" stroke="#D93A32" stroke-width="4" stroke-linecap="round"/>
  <circle cx="315" cy="185" r="4" fill="#3A4049"/>
  <!-- 喷管与喷嘴 -->
  <path d="M215 172 C 128 162, 72 238, 96 322" fill="none" stroke="#2A3038" stroke-width="17" stroke-linecap="round"/>
  <rect x="78" y="318" width="48" height="36" rx="12" fill="#3A4049"/>
  <rect x="88" y="352" width="28" height="10" rx="5" fill="#2A3038"/>
  <!-- 瓶体 -->
  <rect x="140" y="200" width="170" height="270" rx="40" fill="url(#exBody)"/>
  <rect x="158" y="222" width="24" height="212" rx="12" fill="#FFFFFF" opacity="0.22"/>
  <rect x="190" y="300" width="92" height="74" rx="10" fill="#FBE6E2"/>
  <text x="236" y="332" text-anchor="middle" font-size="20" fill="#A92520" font-weight="800" font-family="'Microsoft YaHei','PingFang SC',sans-serif">干粉</text>
  <text x="236" y="358" text-anchor="middle" font-size="15" fill="#A92520" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">ABC</text>
  <rect x="168" y="456" width="114" height="18" rx="9" fill="#2A3038"/>
  <!-- 中文标注 -->
  <text x="368" y="92" font-size="14" fill="#3A2F1E" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">压把</text>
  <text x="112" y="128" font-size="14" fill="#3A2F1E" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">保险销</text>
  <text x="346" y="190" font-size="14" fill="#3A2F1E" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">压力表</text>
  <text x="36" y="292" font-size="14" fill="#3A2F1E" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">喷管</text>
  <text x="170" y="448" font-size="14" fill="#FFF1DC" font-weight="700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">瓶体</text>
  <text x="28" y="500" font-size="13" fill="#6B5A3C" font-family="'Microsoft YaHei','PingFang SC',sans-serif">使用前先看压力表：指针在绿区才可正常使用</text>
</svg>
`;

// ---------------------------------------------------------------- 内嵌素材工厂

/** 模板内嵌素材：5 张原创 SVG 图示 + 5 段 WAV 提示音，全部随项目离线打包 */
function buildAssets(): Asset[] {
  return [
    svgAsset({ id: 'fire-asset-cover', name: '校园消防疏散插画.svg', svg: COVER_SVG }),
    svgAsset({ id: 'fire-asset-hazards', name: '教室宿舍隐患场景.svg', svg: HAZARD_SVG }),
    svgAsset({ id: 'fire-asset-route', name: '校园疏散路线示意.svg', svg: ROUTE_SVG }),
    svgAsset({ id: 'fire-asset-home', name: '家庭消防平面图.svg', svg: HOME_SVG }),
    svgAsset({ id: 'fire-asset-extinguisher', name: '干粉灭火器构造.svg', svg: EXTINGUISHER_SVG }),
    chimeAsset({ id: 'fire-audio-alert', name: '警报提示音.wav', variant: 'alert' }),
    chimeAsset({ id: 'fire-audio-success', name: '通关提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'fire-audio-click', name: '点击提示音.wav', variant: 'click' }),
    chimeAsset({ id: 'fire-audio-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'fire-audio-gong', name: '集合锣声.wav', variant: 'gong' }),
  ];
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'fire-page-cover',
    '封面',
    { type: 'gradient', color: C.night, color2: '#2A2F38', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  // 底层：炭黑烟气光晕、地面与余烬粒子
  const embers = effect({
    id: 'fire-cv-embers',
    name: '余烬粒子特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'fireflies',
    colors: [C.orange, C.red, C.yellow],
    count: 26,
    speed: 0.7,
    size: 1,
    loop: true,
    autoPlay: true,
  });
  const glowRed = shape('ellipse', {
    id: 'fire-cv-glow-red',
    name: '左侧警示红光晕',
    x: -220,
    y: 380,
    width: 760,
    height: 760,
    fill: { type: 'solid', color: C.red, opacity: 0.12 },
  });
  const glowOrange = shape('ellipse', {
    id: 'fire-cv-glow-orange',
    name: '右上安全橙光晕',
    x: 1120,
    y: -200,
    width: 820,
    height: 820,
    fill: { type: 'solid', color: C.orange, opacity: 0.1 },
  });
  const floor = shape('ellipse', {
    id: 'fire-cv-floor',
    name: '封面地面暗影',
    x: -300,
    y: 960,
    width: 2520,
    height: 320,
    fill: { type: 'linear', color: '#2A2F38', color2: '#15181D', angle: 90, opacity: 0.95 },
  });

  // 左侧标题与操作区
  const kicker = t({
    id: 'fire-cv-kicker',
    name: '封面眉标',
    x: 160,
    y: 218,
    width: 640,
    height: 44,
    text: '校园安全教育 · 主题班会',
    style: { fontSize: 26, fontWeight: 700, color: C.orange, letterSpacing: 5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rule = shape('rect', {
    id: 'fire-cv-rule',
    name: '标题装饰短线',
    x: 160,
    y: 272,
    width: 64,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.orange },
  });
  const title = t({
    id: 'fire-cv-title',
    name: '主标题 · 火场逃生',
    x: 148,
    y: 290,
    width: 900,
    height: 170,
    text: '火场逃生',
    style: { fontSize: 136, fontWeight: 900, color: C.onDark, letterSpacing: 10, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'fire-cv-sub',
    name: '副标题 · 校园消防安全情景课',
    x: 160,
    y: 466,
    width: 900,
    height: 86,
    text: '校园消防安全情景课',
    style: { fontSize: 56, fontWeight: 800, color: C.orange, letterSpacing: 3, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'fire-cv-desc',
    name: '封面导语',
    x: 162,
    y: 570,
    width: 780,
    height: 134,
    text: '火灾中的每一秒都关乎生命。\n学会识别隐患、正确报警、科学逃生，把安全握在自己手里。\n11 页 5 大模块：识隐患、会报警、能灭火、会逃生、不盲从。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  const startBtn = btn({
    id: 'fire-cv-start',
    name: '开始逃生演练按钮',
    x: 160,
    y: 712,
    width: 300,
    height: 74,
    label: '开始逃生演练',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.orange,
      hoverBackground: '#FFA84A',
      textColor: '#231400',
      fontSize: 27,
      fontWeight: 800,
      radius: 37,
      borderColor: C.orange,
      borderWidth: 0,
      paddingX: 28,
    },
  });
  interact(startBtn, 'click', [act.goto('fire-page-danger')]);
  interact(startBtn, 'hoverEnter', [act.show('fire-cv-tip', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('fire-cv-tip', 'fade')]);
  interact(startBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(startBtn, pressClip(startBtn));

  const fullBtn = btn({
    id: 'fire-cv-full',
    name: '封面全屏演示按钮',
    x: 476,
    y: 720,
    width: 180,
    height: 58,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.onDark,
      fontSize: 21,
      fontWeight: 700,
      radius: 29,
      borderColor: C.orange,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  bindPress(fullBtn, pressClip(fullBtn));

  const chimeBtn = btn({
    id: 'fire-cv-chime',
    name: '警报提示音按钮',
    x: 672,
    y: 720,
    width: 170,
    height: 58,
    label: '警报提示音',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.orange,
      fontSize: 20,
      fontWeight: 700,
      radius: 29,
      borderColor: C.orange,
      borderWidth: 2,
      paddingX: 14,
    },
  });
  interact(chimeBtn, 'click', [act.audio('fire-audio-alert', false)]);
  interact(chimeBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  interact(chimeBtn, 'hoverEnter', [act.show('fire-cv-tip', 'fade')]);
  interact(chimeBtn, 'hoverLeave', [act.hide('fire-cv-tip', 'fade')]);
  bindPress(chimeBtn, pressClip(chimeBtn));

  const muteBtn = btn({
    id: 'fire-cv-mute',
    name: '停止提示音按钮',
    x: 858,
    y: 720,
    width: 170,
    height: 58,
    label: '停止提示音',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: 'transparent',
      hoverBackground: C.night3,
      textColor: C.onDarkSoft,
      fontSize: 19,
      fontWeight: 600,
      radius: 29,
      borderColor: C.nightLine,
      borderWidth: 2,
      paddingX: 14,
    },
  });
  interact(muteBtn, 'click', [act.stopAudio()]);
  bindPress(muteBtn, pressClip(muteBtn));

  const hint = t({
    id: 'fire-cv-hint',
    name: '封面课时提示',
    x: 160,
    y: 806,
    width: 880,
    height: 34,
    text: '本课共 11 页，大约 40 分钟 · 按 F 全屏，按 1 进入第 2 页，按 2 直达第 3 页',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const route = t({
    id: 'fire-cv-route',
    name: '封面课程路线',
    x: 160,
    y: 884,
    width: 1600,
    height: 76,
    text: '课程路线：认识火灾危害 → 火源隐患大搜查 → 正确报警 119 → 灭火器五字诀 → 逃生姿势与路线 → 校园疏散演练 → 家庭消防计划 → 常见误区辨析 → 情景闯关演练 → 课堂小结与安全承诺',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.7, wrap: true },
  });

  // 右侧主视觉：光晕 + 原创插画 + 安全出口热点
  const halo = shape('ellipse', {
    id: 'fire-cv-halo',
    name: '主视觉光晕',
    x: 0,
    y: 10,
    width: 760,
    height: 640,
    fill: { type: 'solid', color: C.orange, opacity: 0.08 },
  });
  const art = img({
    id: 'fire-cv-art',
    name: '校园消防疏散插画',
    x: 30,
    y: 26,
    width: 740,
    height: 592,
    assetId: 'fire-asset-cover',
    fit: 'cover',
    radius: 28,
    border: { color: C.orange, width: 2, opacity: 0.8 },
    alt: '校园消防疏散插画：深色夜幕下的教学楼亮着窗灯，绿色安全出口指示牌指向右侧，地面有绿色疏散箭头与灭火器，旁边是醒目的 119 火警电话徽章。',
    shadow: darkShadow,
  });
  const exitSpot = hotspot({
    id: 'fire-cv-exit',
    name: '热点 · 安全出口指示牌',
    x: 557,
    y: 93,
    width: 52,
    height: 52,
    label: '安全出口',
    tip: '绿色“安全出口”指示牌应保持常亮，箭头指向最近的安全出口。逃生时沿绿色标志方向撤离，不逆行、不折返。',
    color: C.greenBright,
    labelColor: C.onDark,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  interact(exitSpot, 'doubleClick', [act.audio('fire-audio-alert', false)]);
  clickPop(exitSpot);
  const decoSq = shape('roundRect', {
    id: 'fire-cv-deco-sq',
    name: '装饰橙色方块',
    x: 742,
    y: 40,
    width: 26,
    height: 26,
    radius: 6,
    rotation: 18,
    fill: { type: 'solid', color: C.orange, opacity: 0.9 },
  });
  const decoDot = shape('ellipse', {
    id: 'fire-cv-deco-dot',
    name: '装饰绿色圆点',
    x: 12,
    y: 560,
    width: 20,
    height: 20,
    fill: { type: 'solid', color: C.greenBright, opacity: 0.9 },
  });
  const hero = group([halo, art, exitSpot, decoSq, decoDot], {
    id: 'fire-cv-hero',
    name: '封面主视觉',
    x: 1050,
    y: 170,
    width: 780,
    height: 640,
  });

  // 操作提示卡：悬停按钮或进入页面时显隐
  const tipCard = group(
    [
      shape('roundRect', {
        id: 'fire-cv-tip-bg',
        name: '封面提示底板',
        x: 0,
        y: 0,
        width: 740,
        height: 64,
        radius: 32,
        fill: { type: 'solid', color: C.night3 },
        stroke: { color: C.orange, width: 2 },
      }),
      icon({ id: 'fire-cv-tip-icon', name: '提示图标', x: 20, y: 16, width: 32, height: 32, icon: 'lightbulb', color: C.orange, strokeWidth: 2.2 }),
      t({
        id: 'fire-cv-tip-text',
        name: '封面提示正文',
        x: 64,
        y: 12,
        width: 660,
        height: 40,
        text: '双击按钮播放提示音 · 按 F 全屏 · 按 1 / 2 跳转 · 点击空白收起',
        style: { fontSize: 19, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-cv-tip', name: '封面操作提示卡', x: 1080, y: 808, width: 740, height: 64, visible: false },
  );

  const num = pageNum('fire-cv-num', '01 / 11', C.onDarkMuted);

  add(p, embers, glowRed, glowOrange, floor, kicker, rule, title, sub, desc, startBtn, fullBtn, chimeBtn, muteBtn, hint, route, hero, tipCard, num);

  // 页面级编排：进入封面后自动弹出操作提示；F 全屏、1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(600), act.show('fire-cv-tip', 'fade'), act.wait(3400), act.hide('fire-cv-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-danger')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-hazards')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-cv-tip', 'fade')]);

  // 入场节奏：以眉标开始，后续片段沿用默认接续节奏；装饰循环放到最后
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(title, 'riseIn', { duration: 700 });
  animate(sub, 'riseIn', { duration: 520 });
  animate(desc, 'fadeIn', { duration: 480 });
  animate(startBtn, 'zoomIn', { startMode: 'withPrev', delay: 520, duration: 520 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(chimeBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(muteBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 140, duration: 480 });
  animate(route, 'fadeIn', { startMode: 'withPrev', delay: 160, duration: 480 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 260, duration: 720 });
  startLoop(halo, 'breathe', 0, 5200);
  startLoop(art, 'float', 420, 4200);
  startLoop(decoDot, 'pulseLoop', 900, 1800, true);
  startLoop(decoSq, 'sway', 700, 3600, true);
  animate(num, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });

  richNotes(p, {
    minutes: 1.5,
    opening: true,
    script:
      '同学们好！今天我们上一节与每个人都息息相关的安全课——《火场逃生：校园消防安全情景课》。先看右侧插画：深色夜幕下的教学楼、绿色的安全出口指示牌、地上的疏散箭头、灭火器，还有醒目的 119 火警电话。火灾离我们并不遥远，但正确的知识和动作，能在关键时刻把危险挡在门外。本课共 11 页，大约 40 分钟。这节课我们会认识火灾的危害、排查身边的隐患、学会正确报警 119、掌握灭火器“提、拔、握、压、扫”五字诀，再练一练逃生姿势、疏散路线和家庭消防计划，最后完成情景闯关和课堂承诺。准备好了吗？请点击「开始逃生演练」进入第 2 页；也可以按 F 键全屏，或按数字键 1 直接开始、按 2 跳到隐患搜查页。',
    goal: '用消防疏散插画营造火场情境，明确本课主题与 11 页学习路线，知道火场逃生要先报警、再科学撤离。',
    points: [
      '本课是校园安全教育主题班会，共 11 页、大约 40 分钟，围绕“识隐患、会报警、能逃生、不盲从”展开。',
      '绿色安全出口指示牌与疏散箭头，是火场中最重要的“生命导航”，平时要保持常亮、通道畅通。',
      '119 是火警电话；遇到火情要先报警、再迅速撤离，生命永远排在第一位。',
      '操作入口：点击「开始逃生演练」进入下一页；点「全屏演示」或按 F 键全屏；点「警报提示音」听音效，双击播放集合锣声，点「停止提示音」可随时静音。',
    ],
    question: '看到右侧插画，你能找出哪三个和“安全逃生”有关的元素吗？',
    answer: '绿色安全出口指示牌、地面的绿色疏散方向箭头、灭火器和 119 火警电话徽章。',
    operation:
      '点击「开始逃生演练」进入第 2 页；点击「全屏演示」或按 F 键全屏；点击「警报提示音」播放警报，双击按钮播放集合锣声；悬停按钮可查看操作提示，点击空白处收起提示卡，按 1 进入第 2 页、按 2 直达第 3 页；点击插画上的「安全出口」热点可弹出说明。',
    transition: '在学会逃生之前，我们先来看看：火灾究竟有多可怕？为什么说烟气比明火更致命？',
  });
  return p;
}

// ---------------------------------------------------------------- 02 火灾有多可怕
function buildDangerPage(): Page {
  const p = page(
    'fire-page-danger',
    '火灾有多可怕',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('fire-dg-kicker', '01 / 认识火灾 · FIRE DANGER');
  const title = pageTitle('fire-dg-title', '火灾有多可怕？先看清火场里的“三大杀手”与黄金逃生时间');
  const sub = pageSub('fire-dg-sub', '火灾蔓延迅速，烟气与高温比明火更致命。以下为教学示例数据，用于课堂讨论与判断；想一想：火场里最致命的到底是什么？');
  const num = pageNum('fire-dg-num', '02 / 11');

  // 左：示例数据柱状图
  const barChart = chart({
    id: 'fire-dg-bar',
    name: '火灾致死原因构成柱状图',
    x: 120,
    y: 184,
    width: 720,
    height: 388,
    chartType: 'bar',
    title: '火灾致死原因构成（示例数据，%）',
    categories: ['吸入有毒烟气', '烧伤灼伤', '坠落踩踏等', '其他原因'],
    series: [{ name: '占比', values: [78, 12, 6, 4], color: C.red }],
    options: {
      palette: [C.red, C.orange, '#E9B44C', '#9AA0A8'],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 17,
      titleSize: 22,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#C9BFB0',
      gridColor: '#EEE8DE',
      barRadius: 10,
      background: '#FFFFFF',
      radius: 26,
      padding: 26,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const barCaption = t({
    id: 'fire-dg-bar-cap',
    name: '柱状图读图提示',
    x: 120,
    y: 578,
    width: 720,
    height: 32,
    text: '读图：约八成遇难者因吸入有毒烟气窒息，而不是被明火直接烧伤，可见烟气最致命。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 左下：60 秒计时卡片
  const alarmBtn = btn({
    id: 'fire-dg-alarm',
    name: '警报音按钮',
    x: 556,
    y: 24,
    width: 140,
    height: 40,
    label: '警报音',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.red,
      hoverBackground: '#EE5248',
      textColor: '#FFFFFF',
      fontSize: 16,
      fontWeight: 700,
      radius: 20,
      borderColor: C.red,
      borderWidth: 0,
      paddingX: 12,
    },
  });
  interact(alarmBtn, 'click', [act.audio('fire-audio-alert', false)]);
  interact(alarmBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  bindPress(alarmBtn, pressClip(alarmBtn));

  const countdown = timer({
    id: 'fire-dg-timer',
    name: '60 秒火场逃生体验计时器',
    x: 24,
    y: 96,
    width: 300,
    height: 120,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '1 分钟到！烟火已快速蔓延',
    style: { color: C.ink, bg: '#FFF7F3', borderColor: '#F3C7B8', accent: C.red, fontSize: 38, radius: 18 },
  });
  const timerCard = group(
    [
      shape('roundRect', {
        id: 'fire-dg-timer-bg',
        name: '计时卡片底板',
        x: 0,
        y: 0,
        width: 720,
        height: 278,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'fire-dg-timer-icon',
        name: '计时卡片图标',
        x: 24,
        y: 22,
        width: 48,
        height: 48,
        icon: 'clock',
        color: C.red,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.redSoft },
        radius: 14,
      }),
      t({
        id: 'fire-dg-timer-title',
        name: '计时卡片标题',
        x: 86,
        y: 22,
        width: 440,
        height: 44,
        text: '60 秒体验：火场逃生时间有多短？',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      alarmBtn,
      countdown,
      t({
        id: 'fire-dg-timer-text',
        name: '计时卡片说明',
        x: 348,
        y: 92,
        width: 344,
        height: 96,
        text: '从发现火情到浓烟充满房间，\n往往只有短短几分钟的时间。\n黄金逃生时间容不得半点犹豫，\n更容不得收拾物品和盲目奔跑。',
        style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'fire-dg-timer-note',
        name: '计时卡片操作提示',
        x: 348,
        y: 194,
        width: 344,
        height: 80,
        text: '提示：点击计时器开始 60 秒倒计时，\n感受“黄金逃生时间”有多紧迫，\n再想一想：逃生时第一件事该做什么？',
        style: { fontSize: 17, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fire-dg-timer-card', name: '60 秒体验计时卡', x: 120, y: 622, width: 720, height: 278 },
  );

  // 右上：两张翻转卡
  const flipSmoke = flip({
    id: 'fire-dg-flip-smoke',
    name: '翻转卡 · 第一杀手浓烟',
    x: 880,
    y: 184,
    width: 440,
    height: 260,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '第一杀手 · 浓烟',
      body: '火灾中约八成遇难者因吸入有毒烟气窒息。\n烟气含一氧化碳，几口就可能昏迷。\n点击翻面看逃生要点。',
      background: '#FFF4EF',
      color: C.ink,
      accent: C.red,
    },
    back: {
      title: '浓烟 · 低姿捂鼻',
      body: '用折叠 8 层的湿毛巾捂住口鼻，弯腰低姿贴墙撤离；不要直立奔跑，不要深呼吸，更不要返回取物。',
      background: '#7A1F1F',
      color: C.onDark,
      accent: C.orange,
    },
  });
  const flipHeat = flip({
    id: 'fire-dg-flip-heat',
    name: '翻转卡 · 第二杀手高温',
    x: 1340,
    y: 184,
    width: 440,
    height: 260,
    radius: 24,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '第二杀手 · 高温',
      body: '火场中心温度可达 1000℃ 以上，\n热辐射几秒即可灼伤呼吸道。\n点击翻面看逃生要点。',
      background: '#FFF7E8',
      color: C.ink,
      accent: C.orangeDeep,
    },
    back: {
      title: '高温 · 关门延缓',
      body: '随手关闭身后的房门，能有效延缓火势与烟气；\n撤离时避开火焰与高温烟气，绝不返回取物。',
      background: '#7A4A0E',
      color: C.onDark,
      accent: C.yellow,
    },
  });
  hoverLift(flipSmoke);
  hoverLift(flipHeat);

  // 右中：三大致命因素热点面板
  const spotSpecs = [
    {
      id: 'fire-dg-spot-smoke',
      label: '有毒烟气',
      topic: '有毒烟气',
      tip: '烟气中的一氧化碳会与血红蛋白结合，使人迅速缺氧昏迷；烟气还含大量刺激性颗粒，吸入会灼伤呼吸道。',
      x: 86,
      color: '#FF7A59',
      caption: '一氧化碳 · 3~5 口可致昏迷',
    },
    {
      id: 'fire-dg-spot-heat',
      label: '高温热辐射',
      topic: '高温热辐射',
      tip: '火场温度可达几百至上千摄氏度，热辐射会在几秒内灼伤皮肤和呼吸道，甚至引燃衣物。',
      x: 420,
      color: C.orange,
      caption: '热辐射 · 几秒灼伤呼吸道',
    },
    {
      id: 'fire-dg-spot-dark',
      label: '浓烟遮蔽',
      topic: '浓烟遮蔽',
      tip: '浓烟使能见度骤降到不足 1 米，容易迷失方向；应沿墙摸索、跟随疏散指示标志撤离。',
      x: 754,
      color: C.yellow,
      caption: '能见度 · 浓烟中不足 1 米',
    },
  ];
  const dangerSpots = spotSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `热点 · ${spec.label}`,
      x: spec.x,
      y: 104,
      width: 56,
      height: 56,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.onDark,
      labelPosition: 'bottom',
      pulse: true,
      tipWidth: 320,
    });
    interact(node, 'click', [act.setVar('fire_danger_topic', spec.topic)]);
    clickPop(node);
    return node;
  });
  interact(dangerSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);
  interact(dangerSpots[1], 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const dangerPanel = group(
    [
      shape('roundRect', {
        id: 'fire-dg-panel-bg',
        name: '致命因素面板底板',
        x: 0,
        y: 0,
        width: 900,
        height: 352,
        radius: 26,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-dg-panel-title',
        name: '致命因素面板标题',
        x: 28,
        y: 16,
        width: 560,
        height: 40,
        text: '火场三大致命因素（点击热点查看）',
        style: { fontSize: 23, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-dg-panel-hint',
        name: '致命因素面板提示',
        x: 600,
        y: 20,
        width: 272,
        height: 32,
        text: '点击热点 · 弹出说明',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false },
      }),
      ...dangerSpots,
      t({
        id: 'fire-dg-cap-smoke',
        name: '烟气说明',
        x: 4,
        y: 214,
        width: 220,
        height: 62,
        text: '一氧化碳 · 3~5 口可致昏迷，比明火更致命',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'top', lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'fire-dg-cap-heat',
        name: '高温说明',
        x: 338,
        y: 214,
        width: 220,
        height: 62,
        text: '热辐射 · 几秒就能灼伤皮肤与呼吸道',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'top', lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'fire-dg-cap-dark',
        name: '浓烟说明',
        x: 672,
        y: 214,
        width: 220,
        height: 62,
        text: '能见度 · 浓烟中往往不足 1 米，容易迷失方向',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'top', lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'fire-dg-status',
        name: '当前关注动态文本',
        x: 28,
        y: 284,
        width: 844,
        height: 42,
        text: '当前关注：{{fire_danger_topic|点击上方热点，认识火场三大杀手}}',
        style: { fontSize: 19, fontWeight: 600, color: C.orange, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-dg-panel', name: '火场三大致命因素面板', x: 880, y: 464, width: 900, height: 352 },
  );

  // 右下：讨论问题、小贴士按钮与提示条
  const questionText = t({
    id: 'fire-dg-question',
    name: '课堂讨论问题',
    x: 880,
    y: 834,
    width: 690,
    height: 38,
    text: '想一想：如果楼道里已经有浓烟，应该往上跑还是往下跑？为什么？',
    style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const tipBtn = btn({
    id: 'fire-dg-tip-btn',
    name: '课堂小贴士按钮',
    x: 1590,
    y: 830,
    width: 190,
    height: 46,
    label: '小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18 },
  });
  wireTipButton(tipBtn, 'fire-dg-tip', 'fire-audio-chime');
  const tipNode = tipPill('fire-dg-tip', '烟气方向小贴士', TIP_X, TIP_Y, TIP_W, TIP_H, '小贴士：烟往上走、人往下走；浓烟封路时，退回房间固守待援并拨打 119。', 18);

  const { prev, next } = navButtons('fire-dg');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-dg-footer');

  add(
    p,
    kicker,
    title,
    sub,
    barChart,
    barCaption,
    timerCard,
    flipSmoke,
    flipHeat,
    dangerPanel,
    questionText,
    tipBtn,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入本页自动展示小贴士；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-dg-tip', 'fade'), act.wait(3000), act.hide('fire-dg-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-hazards')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-dg-tip', 'fade')]);

  // 入场节奏：标题 → 柱状图 → 计时卡 → 翻转卡 → 热点面板 → 互动区
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(barChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1000 });
  animate(barCaption, 'fadeIn', { duration: 420 });
  animate(timerCard, 'riseIn', { duration: 560 });
  animate(flipSmoke, 'card-flip', { startMode: 'withPrev', delay: 140, duration: 720 });
  animate(flipHeat, 'card-flip', { startMode: 'withPrev', delay: 70, duration: 720 });
  animate(dangerPanel, 'zoomIn', { duration: 580 });
  animate(questionText, 'fadeIn', { duration: 420 });
  animate(tipBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '先看左侧柱状图（示例数据）：火灾致死原因中，吸入有毒烟气约占 78%，烧伤灼伤约 12%，坠落踩踏等约 6%，其他约 4%。请学生读数并得出结论：火场里真正的“第一杀手”不是明火，而是浓烟。接着点击左下角计时器的开始按钮，体验 60 秒倒计时——从发现火情到浓烟充满房间往往只有几分钟，黄金逃生时间非常短。右侧两张翻转卡请两位同学点击翻面：第一张讲浓烟，用折叠 8 层的湿毛巾捂住口鼻、弯腰低姿贴墙撤离；第二张讲高温，随手关门可以延缓火势和烟气，撤离后绝不返回取物。再请学生点击深色面板上的三个热点——有毒烟气、高温热辐射、浓烟遮蔽，底部“当前关注”会同步显示；最后讨论右下角问题：楼道有浓烟时不能盲目往下冲，应判断能否安全撤离，不能则退回房间固守待援。按 F 全屏、按 1 返回封面、按 2 进入隐患搜查，点击空白处可收起小贴士。',
    goal: '通过示例数据与热点讲解，认识火灾中烟气、高温与浓烟遮蔽三大致命因素，理解“黄金逃生时间”的紧迫性。',
    points: [
      '火灾致死原因中，吸入有毒烟气约占八成（示例数据），烟气比明火更致命。',
      '一氧化碳会让人迅速缺氧昏迷；热辐射几秒就能灼伤呼吸道；浓烟使能见度降到不足 1 米。',
      '烟气向上聚集，逃生的基本方向是“烟往上走、人往下走”：低姿、捂鼻、贴墙撤离。',
      '随手关闭房门能延缓火势和烟气蔓延；撤离后绝不返回取物。',
    ],
    question: '为什么说“火灾中大多数人不是被烧死的，而是被烟熏倒的”？',
    answer: '因为烟气含一氧化碳和大量有毒颗粒，吸入几口就可能缺氧昏迷；烟气还遮蔽视线、伴随高温，使人难以逃生。',
    operation:
      '点击计时器的开始按钮体验 60 秒倒计时；点击「警报音」播放警报，双击播放集合锣声；依次点击两张翻转卡翻面；点击面板上三个热点查看说明并更新“当前关注”动态文本；点击「小贴士」或悬停小贴士按钮查看提示，按 F 全屏，按 1 返回封面、按 2 进入隐患搜查；点击空白处收起提示。',
    transition: '知道了火灾的可怕，我们更要提前把危险消灭在萌芽里。接下来走进教室和宿舍，来一场“火源隐患大搜查”。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 火源隐患大搜查
function buildHazardsPage(): Page {
  const p = page(
    'fire-page-hazards',
    '火源隐患大搜查',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 155 },
    { type: 'zoom', duration: 500, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('fire-hz-kicker', '02 / 火源隐患大搜查 · HAZARD HUNT');
  const title = pageTitle('fire-hz-title', '火源隐患大搜查：教室与宿舍里的 5 处危险，你能全找出来吗？');
  const sub = pageSub('fire-hz-sub', '点击左侧场景图中的 5 个热点找出 5 处隐患，再完成连线配对与随堂判断，说说哪些小习惯最容易惹火。');
  const num = pageNum('fire-hz-num', '03 / 11');

  // 左上：教室 / 宿舍隐患场景 SVG
  const art = img({
    id: 'fire-hz-art',
    name: '教室宿舍隐患场景插画',
    x: 120,
    y: 184,
    width: 700,
    height: 358,
    assetId: 'fire-asset-hazards',
    fit: 'cover',
    radius: 22,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '教室与宿舍隐患排查场景插画：储物架上放着酒精和打火机，墙上插座插满插头、课桌上插线板过载，床铺旁点着蚊香，床头充电器插在插座上，右侧走廊门的疏散通道被纸箱和拖把堵住。',
    shadow: cardShadow,
  });
  const cap = t({
    id: 'fire-hz-cap',
    name: '场景图说明',
    x: 120,
    y: 546,
    width: 700,
    height: 24,
    text: '图 1 · 教室 / 宿舍隐患场景：点击热点找出 5 处隐患，并想想它们该怎么处置',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 5 个隐患热点：点击计数并可弹出说明
  const spotSpecs = [
    {
      id: 'fire-hz-spot-socket',
      label: '插座过载',
      x: 211,
      y: 347,
      color: C.red,
      tip: '一个插座同时插满充电器、台灯、小风扇，插线板导线发热极易短路起火。应使用合格插线板，避免多个大功率电器共用一个插座。',
    },
    {
      id: 'fire-hz-spot-lighter',
      label: '明火物品',
      x: 288,
      y: 246,
      color: C.orange,
      tip: '打火机、酒精喷雾等易燃易爆物品随意放在储物架上，遇到高温或明火极易引发爆燃。校园宿舍禁止存放危险品。',
    },
    {
      id: 'fire-hz-spot-mosquito',
      label: '蚊香明火',
      x: 358,
      y: 456,
      color: C.orangeDeep,
      tip: '蚊香、蜡烛靠近床单、窗帘和纸张，火星或高温灰烬可能引燃可燃物。宿舍不得使用明火，点蚊香应远离可燃物并有人看管。',
    },
    {
      id: 'fire-hz-spot-charger',
      label: '充电器久插',
      x: 530,
      y: 277,
      color: C.redDeep,
      tip: '充电器、充电宝长时间插在插座上或放在床上，电池过热可能鼓包起火。人离开或充电完成后应拔掉插头。',
    },
    {
      id: 'fire-hz-spot-corridor',
      label: '通道堆物',
      x: 685,
      y: 432,
      color: C.green,
      tip: '楼梯口、疏散通道堆放纸箱、拖把和水桶，紧急时阻挡逃生，也会成为助燃物。疏散通道必须保持畅通。',
    },
  ];
  const hzSpots = spotSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `隐患热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 52,
      height: 52,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: 'top',
      pulse: true,
      tipWidth: 300,
    });
    interact(node, 'click', [act.addVar('fire_hazard_found', '1'), act.audio('fire-audio-click', false)]);
    clickPop(node);
    return node;
  });
  interact(hzSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);

  // 右上：随堂判断选择题
  const quizNode = quiz({
    id: 'fire-hz-quiz',
    name: '插座过载随堂选择题',
    x: 860,
    y: 184,
    width: 940,
    height: 374,
    prefix: '',
    question: '发现插座过载冒烟、电线发烫，下列做法最危险的是？',
    options: [
      { id: 'fire-hz-opt-a', text: '立刻用手去拔发烫的插头，并泼水降温', correct: true },
      { id: 'fire-hz-opt-b', text: '关闭电源总闸，远离现场并立即报告老师', correct: false },
      { id: 'fire-hz-opt-c', text: '用干粉灭火器扑救初起小火并拨打 119', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_hazard_quiz',
    explanation: '',
    correctText: '判断正确！带电泼水、徒手拔插头都极易触电。',
    wrongText: '再想想：带电情况下徒手拔插头、泼水会发生什么？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.red,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 左下：隐患与处置连线配对
  const matchNode = matching({
    id: 'fire-hz-match',
    name: '隐患与正确处置连线配对',
    x: 120,
    y: 576,
    width: 740,
    height: 324,
    prompt: '连线配对：把隐患与正确处置连起来',
    leftTitle: '隐患',
    rightTitle: '正确处置',
    pairs: [
      { id: 'fire-hz-pair-1', left: '插座过载', right: '换合格插线板，不超负荷' },
      { id: 'fire-hz-pair-2', left: '蚊香明火', right: '不用明火，远离床铺纸张' },
      { id: 'fire-hz-pair-3', left: '充电器久插', right: '充满即拔，不放床上充电' },
      { id: 'fire-hz-pair-4', left: '通道堆物', right: '及时清理，保持通道畅通' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fire_hazard_match',
    explanation: '',
    correctText: '配对正确！隐患与处置一一对应。',
    wrongText: '有配对不正确，再想想每处隐患该怎么处理。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: '#E3F5EA',
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.green,
      fontSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右下：隐患清点面板（计数动态文本 + 进度条 + 提交分支）
  const hzCount = t({
    id: 'fire-hz-count',
    name: '已发现隐患动态计数',
    x: 28,
    y: 116,
    width: 440,
    height: 42,
    text: '已发现隐患：{{fire_hazard_found}} / 5 处',
    style: { fontSize: 25, fontWeight: 800, color: C.redDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const hzProgress = progress({
    id: 'fire-hz-progress',
    name: '隐患清点进度条',
    x: 28,
    y: 166,
    width: 520,
    height: 24,
    value: 100,
    orientation: 'horizontal',
    trackColor: '#EFE6D8',
    fillColor: C.red,
    fillColor2: C.orange,
    radius: 12,
    showLabel: false,
    labelColor: C.ink,
    fontSize: 18,
    labelPosition: 'right',
  });
  const hzFillClip = animate(hzProgress, 'barFill', { startMode: 'delay', delay: 1000, duration: 900 });

  const checkBtn = btn({
    id: 'fire-hz-check',
    name: '提交隐患清点按钮',
    x: 680,
    y: 114,
    width: 190,
    height: 56,
    label: '提交清点',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.red,
      hoverBackground: '#EE5248',
      textColor: '#FFFFFF',
      fontSize: 21,
      fontWeight: 700,
      radius: 28,
      borderColor: C.red,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  const checkClip = pressClip(checkBtn);
  interact(checkBtn, 'click', [
    act.hide('fire-hz-tip', 'fade'),
    act.stop('fire-hz-progress', hzFillClip.id, true),
    act.play('fire-hz-progress', hzFillClip.id),
    act.hide('fire-hz-ok', 'fade'),
    act.hide('fire-hz-miss', 'fade'),
    act.wait(300),
    act.branch(
      when('fire_hazard_found', 'gte', '5'),
      [act.show('fire-hz-ok', 'rise'), act.audio('fire-audio-success', false)],
      [act.show('fire-hz-miss', 'rise'), act.audio('fire-audio-alert', false)],
    ),
  ]);
  interact(checkBtn, 'hoverEnter', [act.show('fire-hz-tip', 'fade')]);
  interact(checkBtn, 'hoverLeave', [act.hide('fire-hz-tip', 'fade')]);
  interact(checkBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(checkBtn, checkClip);

  const okCard = group(
    [
      shape('roundRect', {
        id: 'fire-hz-ok-bg',
        name: '找全提示底板',
        x: 0,
        y: 0,
        width: 844,
        height: 76,
        radius: 18,
        fill: { type: 'solid', color: C.greenPale },
        stroke: { color: '#9EDDB8', width: 2 },
      }),
      icon({ id: 'fire-hz-ok-icon', name: '找全图标', x: 18, y: 19, width: 38, height: 38, icon: 'check', color: C.greenDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 12 }),
      t({
        id: 'fire-hz-ok-title',
        name: '找全提示标题',
        x: 68,
        y: 8,
        width: 760,
        height: 30,
        text: '找全了！5 处隐患都逃不过你的眼睛。',
        style: { fontSize: 20, fontWeight: 800, color: C.greenDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-hz-ok-body',
        name: '找全提示正文',
        x: 68,
        y: 38,
        width: 760,
        height: 28,
        text: '接下来看看每处隐患的正确处置，并提醒身边同学一起改正，把危险消灭在萌芽里。',
        style: { fontSize: 17, fontWeight: 500, color: '#1C5237', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-hz-ok', name: '隐患清点 · 全部找到', x: 928, y: 800, width: 844, height: 76, visible: false },
  );
  const missCard = group(
    [
      shape('roundRect', {
        id: 'fire-hz-miss-bg',
        name: '未找全提示底板',
        x: 0,
        y: 0,
        width: 844,
        height: 76,
        radius: 18,
        fill: { type: 'solid', color: C.orangePale },
        stroke: { color: '#F2C98A', width: 2 },
      }),
      icon({ id: 'fire-hz-miss-icon', name: '未找全图标', x: 18, y: 19, width: 38, height: 38, icon: 'warning', color: C.orangeDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 12 }),
      t({
        id: 'fire-hz-miss-title',
        name: '未找全提示标题',
        x: 68,
        y: 8,
        width: 760,
        height: 30,
        text: '还没找全：图中还有隐患没被点出。',
        style: { fontSize: 20, fontWeight: 800, color: C.orangeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-hz-miss-body',
        name: '未找全提示正文',
        x: 68,
        y: 38,
        width: 760,
        height: 28,
        text: '再仔细看看储物架、床铺旁、床头的充电位和右侧走廊的杂物，一处也别漏掉。',
        style: { fontSize: 17, fontWeight: 500, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-hz-miss', name: '隐患清点 · 尚未找全', x: 928, y: 800, width: 844, height: 76, visible: false },
  );

  const panel = group(
    [
      shape('roundRect', {
        id: 'fire-hz-panel-bg',
        name: '隐患清点面板底板',
        x: 0,
        y: 0,
        width: 900,
        height: 324,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-hz-panel-title',
        name: '隐患清点面板标题',
        x: 28,
        y: 14,
        width: 620,
        height: 40,
        text: '③ 隐患清点与自查',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-hz-panel-desc',
        name: '隐患清点面板说明',
        x: 28,
        y: 54,
        width: 620,
        height: 60,
        text: '点击场景图里的 5 个热点，每发现一处隐患就计数一次；点「提交清点」查看是否找全，再想想每处隐患会带来什么危险。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'top', wrap: true, lineHeight: 1.5 },
      }),
      hzCount,
      hzProgress,
      checkBtn,
    ],
    { id: 'fire-hz-panel', name: '隐患清点面板', x: 900, y: 576, width: 900, height: 324 },
  );

  const tipNode = tipPill('fire-hz-tip', '隐患搜查小贴士', 928, 800, 844, 76, '提示：点击场景图中的 5 个热点找隐患，再完成连线配对与随堂判断。', 18);

  const { prev, next } = navButtons('fire-hz');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-hz-footer');

  add(
    p,
    kicker,
    title,
    sub,
    art,
    cap,
    ...hzSpots,
    quizNode,
    matchNode,
    panel,
    okCard,
    missCard,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-hz-tip', 'fade'), act.wait(3000), act.hide('fire-hz-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-danger')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-report')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-hz-tip', 'fade')]);

  // 入场节奏：标题 → 场景图与热点 → 判断 → 配对 → 清点面板
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 640 });
  animate(cap, 'fadeIn', { duration: 400 });
  hzSpots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 120 : 70, duration: 460 });
  });
  animate(quizNode, 'slideInRight', { duration: 600 });
  animate(matchNode, 'riseIn', { duration: 560 });
  animate(panel, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '同学们，火灾往往不是突然发生的，而是藏在被忽视的小细节里。请看左侧这间教室 / 宿舍：请几位同学上台，依次点击场景图里的 5 个热点——储物架上的打火机和酒精、墙上过载的插座、床铺旁的蚊香、床头一直插着的充电器，还有右侧走廊里堵住通道的纸箱和拖把。每点中一个，右下角的“已发现隐患”计数就会加一；找齐 5 处后点击「提交清点」，系统会判断是否找全并播放反馈音。接着完成下方的连线配对：插座过载要换合格插线板、不超负荷；蚊香明火要远离床铺纸张；充电器充满即拔、不放床上；通道堆物要及时清理。右上角的选择题请学生选出最危险的做法——答案是 A，带电泼水、徒手拔发烫插头都极易触电；正确做法是先切断电源、报告老师，必要时用干粉灭火器扑救并拨打 119。按 F 全屏、按 1 返回上一页、按 2 进入报警 119，点击空白处收起提示。',
    goal: '能在教室、宿舍场景中找出插座过载、明火、充电器久插、通道堆物等常见隐患，并说出对应的正确处置与危险原因。',
    points: [
      '宿舍与教室常见隐患：插座过载、蚊香蜡烛等明火、充电器长时间通电、疏散通道堆放杂物、易燃易爆物品乱放。',
      '发现电器冒烟、电线发烫时，应先切断电源、远离现场并报告老师，绝不能徒手拔插头或泼水。',
      '隐患处置要一一对应：换合格插线板、不用明火、充满即拔、保持通道畅通。',
      '隐患早发现、早报告、早整改，就能把火灾挡在发生之前。',
    ],
    question: '宿舍里哪些“看起来没事”的小习惯，其实藏着火灾隐患？',
    answer: '插线板插满大功率电器、床上放充电器和充电宝、点蚊香靠近床铺、打火机和酒精乱放、走廊堆放纸箱拖把等。',
    operation:
      '依次点击场景图中 5 个热点，观察右下角动态计数变化；点击「提交清点」查看分支反馈（找全显示绿色提示并播放通关音，未找全显示橙色提示并播放警报）；完成连线配对与随堂判断；点击「提交清点」按钮可悬停查看小贴士；按 F 全屏，按 1 返回第 2 页、按 2 进入第 4 页；点击空白处收起提示。',
    transition: '找到了隐患，我们还要知道：万一真的遇到火情，第一时间该怎样正确报警？接下来学习拨打 119。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 正确报警 119
function buildReportPage(): Page {
  const p = page(
    'fire-page-report',
    '正确报警 119',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('fire-rp-kicker', '03 / 正确报警 119 · CALL 119');
  const title = pageTitle('fire-rp-title', '正确报警 119：说清四个要素，消防员才能又快又准赶到');
  const sub = pageSub('fire-rp-sub', '火警电话是 119。报警时不要慌张，把地点、火情、人员与联系方式一次说清，并记住报警后不要先挂电话。');
  const num = pageNum('fire-rp-num', '04 / 11');

  // 左上：报警要点填空
  const fillNode = fillBlank({
    id: 'fire-rp-fill',
    name: '报警四要素填空',
    x: 120,
    y: 184,
    width: 820,
    height: 432,
    prefix: '报警填空 · 第 1 题',
    question: '发现火情，请按顺序补全报警要点：',
    blanks: [
      { id: 'fire-rp-blank-1', label: '① 火警电话：______', placeholder: '三位数字', answers: ['119'], width: 180 },
      { id: 'fire-rp-blank-2', label: '② 说清地点：______ 与楼栋楼层', placeholder: '如：学校教学楼', answers: ['学校', '校园', '教学楼', '学校教学楼', '地址'], width: 220 },
      { id: 'fire-rp-blank-3', label: '③ 火情与被困：有没有人 ______', placeholder: '如：被困', answers: ['被困', '受伤', '被困人员'], width: 180 },
      { id: 'fire-rp-blank-4', label: '④ 留下姓名与 ______', placeholder: '如：电话', answers: ['电话', '电话号码', '联系电话', '手机号', '联系方式'], width: 180 },
    ],
    explanation: '报警时不要先挂电话：说清火警电话 119、起火地点、火情与被困情况，并留下姓名和联系电话，派人到路口引导消防车。',
    correctText: '报警要点填对了！说清地点、火情、人员与联系方式，消防员才能更快到达。',
    wrongText: '还有空没填对：火警电话是 119；地点要具体；说明有无人员被困；留下联系电话。',
    variableName: 'fire_report_fill',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#FBF6EF',
      inputBorder: '#D9C9B2',
      focusColor: C.orange,
      accent: C.red,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：报警表达随堂判断
  const quizNode = quiz({
    id: 'fire-rp-quiz',
    name: '报警表达随堂选择题',
    x: 980,
    y: 184,
    width: 820,
    height: 432,
    prefix: '',
    question: '拨通 119 后，下面哪种说法最清楚、最有用？',
    options: [
      { id: 'fire-rp-opt-a', text: '“我们学校着火了，快来！”——没说清楚地点和火情', correct: false },
      { id: 'fire-rp-opt-b', text: '“育才中学教学楼三楼实验室冒烟，可能有人被困，电话 138****0000”', correct: true },
      { id: 'fire-rp-opt-c', text: '“好像有焦味，你们自己过来看看吧。”', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_report_quiz',
    explanation: '报警要说清四要素：起火地点、燃烧物质与火势、有无人员被困、报警人姓名与电话，并在路口引导消防车。',
    correctText: '选对了！清楚、完整的信息能为救援争取宝贵时间。',
    wrongText: '再想想：哪一句同时说清了地点、火情、被困和联系方式？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.red,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 中间：动态课堂记录 + 报警提示音按钮
  const recordText = t({
    id: 'fire-rp-record',
    name: '课堂记录动态文本',
    x: 120,
    y: 618,
    width: 1360,
    height: 34,
    text: '课堂记录：报警填空 {{fire_report_fill|待完成}} ｜ 报警顺序 {{fire_report_sort|待检查}} ｜ 随堂选择 {{fire_report_quiz|待作答}}',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const audioBtn = btn({
    id: 'fire-rp-audio',
    name: '报警提示音按钮',
    x: 1540,
    y: 612,
    width: 260,
    height: 44,
    label: '报警提示音',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.red,
      hoverBackground: '#EE5248',
      textColor: '#FFFFFF',
      fontSize: 18,
      fontWeight: 700,
      radius: 22,
      borderColor: C.red,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  const audioClip = pressClip(audioBtn);
  interact(audioBtn, 'click', [act.audio('fire-audio-alert', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('fire-rp-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('fire-rp-tip', 'fade')]);
  bindPress(audioBtn, audioClip);

  // 底部：四步报警要点横向拖拽排序
  const sortNode = sortable({
    id: 'fire-rp-sort',
    name: '报警四步要点拖拽排序',
    x: 120,
    y: 658,
    width: 1680,
    height: 242,
    prompt: '拖拽排序：把火警报警要说清的四件事按正确顺序排好',
    items: [
      { id: 'fire-rp-step-1', text: '① 说清起火地点与楼栋楼层' },
      { id: 'fire-rp-step-2', text: '② 说明火情大小与燃烧物质' },
      { id: 'fire-rp-step-3', text: '③ 告知有无人员被困' },
      { id: 'fire-rp-step-4', text: '④ 留下姓名电话并到路口引导' },
    ],
    correctOrder: ['fire-rp-step-1', 'fire-rp-step-2', 'fire-rp-step-3', 'fire-rp-step-4'],
    orientation: 'horizontal',
    shuffle: true,
    variableName: 'fire_report_sort',
    explanation: '',
    correctText: '顺序正确！地点 → 火情 → 被困 → 联系方式。',
    wrongText: '顺序还不对：先说在哪里、烧什么，再问有没有人被困，最后留下联系方式并引导消防车。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: C.rule,
      itemTextColor: C.ink,
      activeBg: C.orangePale,
      activeBorder: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.red,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const tipNode = tipPill(
    'fire-rp-tip',
    '报警拨号小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：先深呼吸，说清“哪里、什么、有人吗、你是谁”，等对方确认后再挂电话。',
    18,
  );

  const { prev, next } = navButtons('fire-rp');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-rp-footer');

  add(p, kicker, title, sub, fillNode, quizNode, recordText, audioBtn, sortNode, tipNode, footer, prev, next, num);

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-rp-tip', 'fade'), act.wait(3000), act.hide('fire-rp-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-hazards')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-extinguisher')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-rp-tip', 'fade')]);

  // 入场节奏：标题 → 填空 → 判断 → 记录行 → 排序
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(fillNode, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 580 });
  animate(quizNode, 'slideInRight', { duration: 600 });
  animate(recordText, 'fadeIn', { duration: 420 });
  animate(audioBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(sortNode, 'riseIn', { duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3.5,
    script:
      '发现火情，第一件事是什么？很多同学会说“快跑”，但正确的顺序是先报警、再撤离。火警电话是 119。请同学们先完成左侧的报警填空：① 火警电话填 119；② 说清地点，比如“育才中学教学楼三楼实验室”；③ 说明火情和有没有人被困；④ 留下姓名和联系电话。填完点击「提交检查」，答对会显示绿色反馈。接着看右上角的选择题：三句话中哪一句最清楚？答案是 B——它同时说清了地点、火情、可能有人被困和联系方式；只说“着火了快来”或“有焦味”，都会耽误救援。中间这一行“课堂记录”会实时显示填空、排序和选择的状态。请同学们把底部的四张卡片按顺序拖一拖：地点 → 火情与燃烧物 → 有无人员被困 → 留下电话并派人到路口引导消防车。别忘了，报警后不要先挂电话，要等接警员确认。点击「报警提示音」听警报，双击播放集合锣声；按 F 全屏，按 1 返回隐患搜查，按 2 进入灭火器使用。',
    goal: '牢记火警电话 119，能用“地点、火情、人员、联系方式”四要素完整报警，并理解报警要点先后顺序与不先挂断电话的要求。',
    points: [
      '火警电话是 119；发现火情后要沉着冷静，第一时间报警并组织撤离。',
      '报警四要素：起火地点与楼栋楼层、火情大小与燃烧物质、有无人员被困、报警人姓名与联系电话。',
      '报警表达要完整清楚，避免“着火了快来”这类模糊说法；报警后不要先挂断电话。',
      '报警后可派人到路口引导消防车，为救援争取时间。',
    ],
    question: '如果只告诉消防员“我们学校着火了”，可能会带来什么麻烦？',
    answer: '消防员不知道具体是哪所学校、哪栋楼、哪一层、烧的是什么、有没有人被困，就会来回寻找，耽误救援时间。',
    operation:
      '完成左侧四空填空并点击「提交检查」；点击右上角选择题作答；把底部四张卡片拖成正确顺序后点击「检查顺序」；观察中间“课堂记录”动态文本变化；点击「报警提示音」播放警报，双击播放集合锣声；悬停提示音按钮或等页面进入可查看小贴士；按 F 全屏，按 1 返回第 3 页、按 2 进入第 5 页；点击空白处收起提示。',
    transition: '报完警、撤离之前，如果眼前只是初起小火，我们能不能拿起身边的灭火器把它扑灭？下一站学习灭火器的正确用法。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 灭火器使用
function buildExtinguisherPage(): Page {
  const p = page(
    'fire-page-extinguisher',
    '灭火器使用',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('fire-ex-kicker', '04 / 灭火器使用 · USE EXTINGUISHER');
  const title = pageTitle('fire-ex-title', '灭火器使用：认识部件，记住“提、拔、握、压、扫”五字诀');
  const sub = pageSub('fire-ex-sub', '认识手提式干粉灭火器的五个主要部件，记住“提、拔、握、压、扫”五字口诀，再用 30 秒挑战和拖拽排序检验自己。');
  const num = pageNum('fire-ex-num', '05 / 11');

  // 顶部：五步步骤条
  const stepNode = stepper({
    id: 'fire-ex-stepper',
    name: '灭火器五步操作步骤条',
    x: 120,
    y: 184,
    width: 1680,
    height: 190,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fire_ext_step',
    steps: [
      { id: 'fire-ex-step-1', title: '提 · 提起', desc: '提起灭火器，检查压力表在绿区', icon: 'arrowUp' },
      { id: 'fire-ex-step-2', title: '拔 · 拔销', desc: '拔掉保险销，握住喷管', icon: 'key' },
      { id: 'fire-ex-step-3', title: '握 · 握管', desc: '站在上风口，对准火焰根部', icon: 'target' },
      { id: 'fire-ex-step-4', title: '压 · 压把', desc: '用力压下压把，干粉喷出', icon: 'arrowDown' },
      { id: 'fire-ex-step-5', title: '扫 · 扫射', desc: '左右扫射，由近及远扑灭', icon: 'refresh' },
    ],
    style: {
      accent: C.red,
      doneColor: C.green,
      lineColor: '#E2D8C8',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#FFFFFF',
      borderColor: C.rule,
      titleSize: 22,
      descSize: 17,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 左下：灭火器构造 SVG 与部件热点
  const art = img({
    id: 'fire-ex-art',
    name: '干粉灭火器构造插画',
    x: 120,
    y: 388,
    width: 300,
    height: 372,
    assetId: 'fire-asset-extinguisher',
    fit: 'cover',
    radius: 22,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '干粉灭火器构造示意图：红色瓶体上标注干粉与 ABC，顶部有压把和黄色保险销，右侧是圆形压力表，左侧黑色喷管连着喷嘴，瓶体与各部件均有中文标注。',
    shadow: cardShadow,
  });
  const cap = t({
    id: 'fire-ex-cap',
    name: '构造图说明',
    x: 120,
    y: 766,
    width: 300,
    height: 28,
    text: '图 2 · 干粉灭火器构造（点击热点）',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });
  const partSpecs = [
    {
      id: 'fire-ex-spot-lever',
      label: '压把',
      x: 308,
      y: 427,
      color: C.red,
      position: 'right' as const,
      tip: '压把连接压杆与阀门，用力压下时干粉从瓶内经喷管喷出；使用前先看压力表指针是否在绿区。',
    },
    {
      id: 'fire-ex-spot-pin',
      label: '保险销',
      x: 262,
      y: 480,
      color: C.orange,
      position: 'left' as const,
      tip: '黄色保险销锁住压把，使用前必须先拔掉，否则压把压不下去，干粉也喷不出来。',
    },
    {
      id: 'fire-ex-spot-gauge',
      label: '压力表',
      x: 319,
      y: 496,
      color: C.green,
      position: 'right' as const,
      tip: '压力表指针在绿区表示压力正常；在红区表示压力不足，需要及时充装或更换灭火器。',
    },
    {
      id: 'fire-ex-spot-hose',
      label: '喷管',
      x: 187,
      y: 600,
      color: C.orangeDeep,
      position: 'left' as const,
      tip: '握住喷管前端，对准火焰根部左右扫射；站在上风口，距火源 3~5 米。',
    },
    {
      id: 'fire-ex-spot-body',
      label: '瓶体',
      x: 265,
      y: 636,
      color: C.redDeep,
      position: 'right' as const,
      tip: '瓶体内装干粉灭火剂与驱动气体；瓶体锈蚀、变形或超过有效期时不得使用。',
    },
  ];
  const partSpots = partSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `部件热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 52,
      height: 52,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: spec.position,
      pulse: true,
      tipWidth: 280,
    });
    interact(node, 'click', [act.setVar('fire_ext_part', spec.label)]);
    clickPop(node);
    return node;
  });
  interact(partSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);

  // 中间列：部件动态文本 + 30 秒挑战 + 小按钮
  const heading = t({
    id: 'fire-ex-heading',
    name: '部件认识标题',
    x: 440,
    y: 388,
    width: 320,
    height: 34,
    text: '① 认识部件（点击热点）',
    style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const partText = t({
    id: 'fire-ex-part',
    name: '当前部件动态文本',
    x: 440,
    y: 428,
    width: 320,
    height: 40,
    text: '当前部件：{{fire_ext_part|点击左侧热点}}',
    style: { fontSize: 18, fontWeight: 700, color: C.redDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const timerLabel = t({
    id: 'fire-ex-timer-label',
    name: '挑战计时标题',
    x: 440,
    y: 474,
    width: 320,
    height: 30,
    text: '② 30 秒挑战：说出五字诀',
    style: { fontSize: 19, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const challengeTimer = timer({
    id: 'fire-ex-timer',
    name: '30 秒五字诀挑战计时器',
    x: 440,
    y: 508,
    width: 300,
    height: 122,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '30 秒到！五字诀说全了吗？',
    style: { color: C.ink, bg: '#FFF7F3', borderColor: '#F3C7B8', accent: C.orange, fontSize: 38, radius: 18 },
  });
  const timerText = t({
    id: 'fire-ex-timer-text',
    name: '挑战说明',
    x: 440,
    y: 642,
    width: 320,
    height: 76,
    text: '边念“提、拔、握、压、扫”，边用手比划动作；30 秒内完成挑战。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const audioBtn = btn({
    id: 'fire-ex-audio',
    name: '灭火器提示音按钮',
    x: 440,
    y: 726,
    width: 140,
    height: 46,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night2,
      hoverBackground: C.night3,
      textColor: C.onDark,
      fontSize: 18,
      fontWeight: 700,
      radius: 23,
      borderColor: C.night2,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  const audioClip = pressClip(audioBtn);
  interact(audioBtn, 'click', [act.audio('fire-audio-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fire-audio-success', false)]);
  bindPress(audioBtn, audioClip);

  const tipBtn = btn({
    id: 'fire-ex-tip-btn',
    name: '灭火器小贴士按钮',
    x: 594,
    y: 726,
    width: 146,
    height: 46,
    label: '小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18 },
  });
  wireTipButton(tipBtn, 'fire-ex-tip', 'fire-audio-chime');

  const tipNode = tipPill(
    'fire-ex-tip',
    '灭火器小贴士',
    120,
    810,
    640,
    56,
    '小贴士：压力表指针在绿区才可用；站在上风口，对准火焰根部扫射。',
    17,
  );
  const chant = t({
    id: 'fire-ex-chant',
    name: '五字诀记忆口诀',
    x: 120,
    y: 870,
    width: 640,
    height: 42,
    text: '记忆口诀：提起灭火器、拔掉保险销、握住喷管、压下压把、左右扫射。',
    style: { fontSize: 17, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 右侧：两种灭火器类型翻转卡
  const flipDry = flip({
    id: 'fire-ex-flip-dry',
    name: '翻转卡 · 干粉灭火器',
    x: 800,
    y: 382,
    width: 490,
    height: 200,
    radius: 24,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '干粉灭火器 · 最常用',
      body: '最常见：固体、液体、气体初起火灾。',
      background: '#FFF1DE',
      color: C.ink,
      accent: C.orangeDeep,
    },
    back: {
      title: '干粉灭火器 · 使用要点',
      body: '适用广泛；用前看压力表，站上风口对准根部。',
      background: '#7A3A12',
      color: C.onDark,
      accent: C.yellow,
    },
  });
  const flipCo2 = flip({
    id: 'fire-ex-flip-co2',
    name: '翻转卡 · 二氧化碳灭火器',
    x: 1310,
    y: 382,
    width: 490,
    height: 200,
    radius: 24,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '二氧化碳灭火器 · 图书室',
      body: '不导电、无残留，适合精密仪器与图书。',
      background: '#EAF3F8',
      color: C.ink,
      accent: '#2F7FA8',
    },
    back: {
      title: '二氧化碳灭火器 · 注意',
      body: '喷筒会结霜冻伤，手要握木柄，密闭空间防窒息。',
      background: '#17425A',
      color: C.onDark,
      accent: C.orange,
    },
  });
  hoverLift(flipDry);
  hoverLift(flipCo2);

  // 右下：四步操作拖拽排序
  const sortNode = sortable({
    id: 'fire-ex-sort',
    name: '灭火器四步操作拖拽排序',
    x: 800,
    y: 590,
    width: 1000,
    height: 310,
    prompt: '拖拽排序：把灭火器四步操作按顺序排好',
    items: [
      { id: 'fire-ex-sort-1', text: '提起灭火器，检查压力表指针' },
      { id: 'fire-ex-sort-2', text: '拔掉保险销，握住喷管前端' },
      { id: 'fire-ex-sort-3', text: '对准火焰根部，压下压把' },
      { id: 'fire-ex-sort-4', text: '左右扫射，由近及远扑灭' },
    ],
    correctOrder: ['fire-ex-sort-1', 'fire-ex-sort-2', 'fire-ex-sort-3', 'fire-ex-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fire_ext_sort',
    explanation: '',
    correctText: '排序正确！提 → 拔 → 握 → 压 → 扫，动作要连贯。',
    wrongText: '顺序还不对：先提起检查，再拔销、握管对准根部，压下压把后左右扫射。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: C.rule,
      itemTextColor: C.ink,
      activeBg: C.orangePale,
      activeBorder: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.red,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const { prev, next } = navButtons('fire-ex');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-ex-footer');

  add(
    p,
    kicker,
    title,
    sub,
    stepNode,
    art,
    cap,
    ...partSpots,
    heading,
    partText,
    timerLabel,
    challengeTimer,
    timerText,
    audioBtn,
    tipBtn,
    tipNode,
    chant,
    flipDry,
    flipCo2,
    sortNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-ex-tip', 'fade'), act.wait(3200), act.hide('fire-ex-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-report')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-escape')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-ex-tip', 'fade')]);

  // 入场节奏：标题 → 步骤条 → 构造图与热点 → 计时与按钮 → 翻转卡 → 排序
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(stepNode, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 620 });
  animate(art, 'zoomIn', { duration: 600 });
  animate(cap, 'fadeIn', { duration: 400 });
  partSpots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 440 });
  });
  animate(heading, 'fadeIn', { duration: 400 });
  animate(partText, 'fadeIn', { duration: 400 });
  animate(timerLabel, 'fadeIn', { duration: 400 });
  animate(challengeTimer, 'riseIn', { duration: 520 });
  animate(timerText, 'fadeIn', { duration: 400 });
  animate(audioBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(tipBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(chant, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(flipDry, 'card-flip', { duration: 720 });
  animate(flipCo2, 'card-flip', { startMode: 'withPrev', delay: 80, duration: 720 });
  animate(sortNode, 'riseIn', { duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '初起小火，在确保安全、已经报警的前提下，可以用灭火器扑救。今天我们先认识最常见的干粉灭火器。请同学们看左下角的构造图，依次点击 5 个热点：压把、保险销、压力表、喷管、瓶体，中间“当前部件”会实时显示，老师可以追问每个部件的作用——压力表指针在绿区才表示压力正常，黄色保险销不拔掉压把就压不下去。再看上方五步步骤条，一起大声念出五字诀：提、拔、握、压、扫——提起灭火器、拔掉保险销、握住喷管站在上风口、用力压下压把、对准火焰根部左右扫射。请同桌两人互相计时，点击中间 30 秒计时器，在 30 秒内边念口诀边做动作。右侧两张翻转卡对比干粉灭火器与二氧化碳灭火器：干粉最常用，二氧化碳不导电、无残留，但喷筒会结霜，手要握木柄。最后把右下角四张步骤卡拖成正确顺序并点击检查。按 F 全屏，按 1 返回报警页，按 2 进入逃生姿势与路线。',
    goal: '认识手提式干粉灭火器的五个主要部件，熟记并会演示“提、拔、握、压、扫”五字诀，了解干粉与二氧化碳灭火器的适用差异。',
    points: [
      '五字诀：提（提起检查压力表）、拔（拔掉保险销）、握（握喷管站上风口）、压（压下压把）、扫（对准火焰根部左右扫射）。',
      '压力表指针在绿区才可正常使用；喷管要对准火焰根部，距火源 3~5 米，由近及远扫射。',
      '干粉灭火器最常用，适用于固体、液体、气体初起火灾；二氧化碳灭火器适合图书、精密仪器，但要注意冻伤和窒息风险。',
      '灭火器只能扑救初起小火，火势扩大时必须立即撤离并拨打 119。',
    ],
    question: '使用灭火器时，为什么要先拔保险销？喷管又应该对准哪里？',
    answer: '保险销锁住压把，不拔掉就压不下去；喷管要对准火焰根部，站在上风口左右扫射。',
    operation:
      '点击顶部五步步骤条的任意步骤查看对应讲解；依次点击构造图 5 个部件热点并观察“当前部件”动态文本；点击计时器开始 30 秒挑战；点击两张翻转卡翻面比较灭火器类型；完成四步拖拽排序；点击「提示音」/双击播放音效，点击「小贴士」查看要点；按 F 全屏，按 1 返回第 4 页、按 2 进入第 6 页；点击空白处收起提示。',
    transition: '灭火器能帮我们扑救初起小火，但如果火势已经变大、浓烟滚滚，最重要的就是科学逃生。下一站学习逃生姿势与路线。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 逃生姿势与路线
function buildEscapePage(): Page {
  const p = page(
    'fire-page-escape',
    '逃生姿势与路线',
    { type: 'gradient', color: '#F6F9F4', color2: '#E8F1E7', angle: 158 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('fire-es-kicker', '05 / 逃生姿势与路线 · ESCAPE SMART', C.greenDeep);
  const title = pageTitle('fire-es-title', '逃生姿势与路线：先判断门温与浓烟，再决定怎么逃');
  const sub = pageSub('fire-es-sub', '火场逃生的第一步不是跑，而是判断：门把手烫不烫？楼道有没有浓烟？先判断、再行动，才能把危险挡在门外。');
  const num = pageNum('fire-es-num', '06 / 11');

  // 左上：校园疏散路线 SVG 与三个路线热点
  const art = img({
    id: 'fire-es-art',
    name: '校园疏散路线示意图',
    x: 120,
    y: 184,
    width: 640,
    height: 370,
    assetId: 'fire-asset-route',
    fit: 'cover',
    radius: 22,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '校园疏散路线示意图：左侧教学楼 A 的三层教室出现起火点，沿绿色箭头经过走廊通道、疏散楼梯与安全出口，到达右侧操场集合点按班级列队（集合点）；图中还标出灭火器点位、消防车通道和图例。',
    shadow: cardShadow,
  });
  const routeSpecs = [
    {
      id: 'fire-es-spot-stairs',
      label: '疏散楼梯',
      x: 373,
      y: 350,
      color: C.green,
      position: 'top' as const,
      tip: '靠右侧有序下楼，一手扶墙，不推挤、不逆行、不乘坐电梯；遇到浓烟时退回房间等待救援。',
    },
    {
      id: 'fire-es-spot-exit',
      label: '安全出口',
      x: 477,
      y: 408,
      color: C.greenDeep,
      position: 'top' as const,
      tip: '推开安全出口的门后不要关闭，让后面的人能顺利撤离；撤出后绝不返回火场。',
    },
    {
      id: 'fire-es-spot-field',
      label: '集合点',
      x: 599,
      y: 393,
      color: C.orange,
      position: 'top' as const,
      tip: '到操场后按班级列队，由班长清点人数并向老师报告，未清点前不擅自离队。',
    },
  ];
  const routeSpots = routeSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `路线热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 52,
      height: 52,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: spec.position,
      pulse: true,
      tipWidth: 300,
    });
    interact(node, 'click', [act.setVar('fire_escape_spot', spec.label)]);
    clickPop(node);
    return node;
  });
  interact(routeSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);

  const cap = t({
    id: 'fire-es-cap',
    name: '路线图说明',
    x: 120,
    y: 558,
    width: 640,
    height: 24,
    text: '图 3 · 校园疏散路线示意：点击疏散楼梯、安全出口、集合点热点，查看路线要点',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 左中：烟雾滑块卡片
  const smokeSlider = slider({
    id: 'fire-es-slider',
    name: '烟雾弥漫程度滑块',
    x: 20,
    y: 44,
    width: 420,
    height: 88,
    label: '烟雾弥漫程度',
    min: 0,
    max: 100,
    step: 10,
    value: 50,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'fire_smoke',
    syncFromVariable: true,
    trackColor: '#EFE6D8',
    fillColor: C.orange,
    thumbColor: C.red,
    textColor: C.ink,
    fontSize: 19,
  });
  const smokeBtn = btn({
    id: 'fire-es-smoke-btn',
    name: '评估烟雾按钮',
    x: 456,
    y: 54,
    width: 160,
    height: 52,
    label: '评估烟雾',
    icon: 'search',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night2,
      hoverBackground: C.night3,
      textColor: C.onDark,
      fontSize: 19,
      fontWeight: 700,
      radius: 26,
      borderColor: C.night2,
      borderWidth: 0,
      paddingX: 16,
    },
  });
  const smokeBtnClip = pressClip(smokeBtn);
  interact(smokeBtn, 'click', [
    act.hide('fire-es-smoke-high', 'fade'),
    act.hide('fire-es-smoke-low', 'fade'),
    act.wait(250),
    act.branch(
      when('fire_smoke', 'gte', '60'),
      [act.show('fire-es-smoke-high', 'rise'), act.audio('fire-audio-alert', false)],
      [act.show('fire-es-smoke-low', 'rise'), act.audio('fire-audio-success', false)],
    ),
  ]);
  interact(smokeBtn, 'hoverEnter', [act.show('fire-es-tip', 'fade')]);
  interact(smokeBtn, 'hoverLeave', [act.hide('fire-es-tip', 'fade')]);
  interact(smokeBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(smokeBtn, smokeBtnClip);

  const readout = t({
    id: 'fire-es-readout',
    name: '烟雾程度动态读数',
    x: 20,
    y: 138,
    width: 600,
    height: 34,
    text: '当前烟雾弥漫程度：{{fire_smoke}}%（≥ 60% 为浓烟，< 60% 为烟雾较轻）',
    style: { fontSize: 20, fontWeight: 700, color: C.orangeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const sliderCard = group(
    [
      shape('roundRect', {
        id: 'fire-es-slider-bg',
        name: '烟雾滑块卡片底板',
        x: 0,
        y: 0,
        width: 640,
        height: 196,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-es-slider-title',
        name: '烟雾滑块卡片标题',
        x: 20,
        y: 10,
        width: 600,
        height: 34,
        text: '③ 拖动滑块：模拟烟雾弥漫程度，再点击评估',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      smokeSlider,
      smokeBtn,
      readout,
    ],
    { id: 'fire-es-slider-card', name: '烟雾弥漫程度滑块卡', x: 120, y: 586, width: 640, height: 196 },
  );

  // 左下：烟雾分支结论卡
  const smokeHigh = group(
    [
      shape('roundRect', {
        id: 'fire-es-smoke-high-bg',
        name: '浓烟预警底板',
        x: 0,
        y: 0,
        width: 640,
        height: 98,
        radius: 20,
        fill: { type: 'solid', color: C.redPale },
        stroke: { color: '#F0B8B0', width: 2 },
      }),
      icon({ id: 'fire-es-smoke-high-icon', name: '浓烟预警图标', x: 16, y: 27, width: 44, height: 44, icon: 'warning', color: C.red, strokeWidth: 2.3, background: { type: 'solid', color: '#FFFFFF' }, radius: 13 }),
      t({
        id: 'fire-es-smoke-high-title',
        name: '浓烟预警标题',
        x: 72,
        y: 8,
        width: 550,
        height: 28,
        text: '浓烟预警（≥ 60%）：烟气遮蔽视线',
        style: { fontSize: 19, fontWeight: 800, color: C.redDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-es-smoke-high-body',
        name: '浓烟预警正文',
        x: 72,
        y: 38,
        width: 552,
        height: 52,
        text: '必须弯腰低姿、贴墙摸行，用湿毛巾捂住口鼻；绝不能直立奔跑，不要乘电梯，更不能返回取物或跳楼。',
        style: { fontSize: 17, fontWeight: 500, color: '#7A1F1F', lineHeight: 1.4, wrap: true },
      }),
    ],
    { id: 'fire-es-smoke-high', name: '烟雾评估 · 浓烟预警', x: 120, y: 792, width: 640, height: 98, visible: false },
  );
  const smokeLow = group(
    [
      shape('roundRect', {
        id: 'fire-es-smoke-low-bg',
        name: '烟雾较轻底板',
        x: 0,
        y: 0,
        width: 640,
        height: 98,
        radius: 20,
        fill: { type: 'solid', color: C.greenPale },
        stroke: { color: '#9EDDB8', width: 2 },
      }),
      icon({ id: 'fire-es-smoke-low-icon', name: '烟雾较轻图标', x: 16, y: 27, width: 44, height: 44, icon: 'check', color: C.greenDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 13 }),
      t({
        id: 'fire-es-smoke-low-title',
        name: '烟雾较轻标题',
        x: 72,
        y: 8,
        width: 550,
        height: 28,
        text: '烟雾较轻（< 60%）：仍不可直立冲跑',
        style: { fontSize: 19, fontWeight: 800, color: C.greenDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-es-smoke-low-body',
        name: '烟雾较轻正文',
        x: 72,
        y: 38,
        width: 552,
        height: 52,
        text: '捂住口鼻、低姿前行，观察绿色疏散指示标志，沿最近的安全出口有序撤离，下楼靠右、不推挤。',
        style: { fontSize: 17, fontWeight: 500, color: '#1C5237', lineHeight: 1.4, wrap: true },
      }),
    ],
    { id: 'fire-es-smoke-low', name: '烟雾评估 · 烟雾较轻', x: 120, y: 792, width: 640, height: 98, visible: false },
  );

  // 中间：逃生四要点标签页
  const tabsNode = tabs({
    id: 'fire-es-tabs',
    name: '逃生四要点标签页',
    x: 800,
    y: 184,
    width: 520,
    height: 430,
    activeIndex: 0,
    layout: 'left',
    items: [
      {
        id: 'fire-es-tab-towel',
        label: '湿毛巾',
        title: '湿毛巾捂口鼻 · 折叠 8 层',
        body: '用清水浸湿毛巾并折叠 8 层，捂住口鼻过滤烟尘、降温；没有毛巾时可用衣物代替，但不要因为找毛巾耽误撤离。',
        icon: 'shield',
      },
      {
        id: 'fire-es-tab-low',
        label: '低姿前行',
        title: '低姿前行 · 贴墙摸行',
        body: '烟气向上聚集，靠近地面的空气相对清洁。弯腰或匍匐前进，一手护住口鼻，一手扶墙沿疏散指示方向撤离。',
        icon: 'arrowDown',
      },
      {
        id: 'fire-es-tab-lift',
        label: '不乘电梯',
        title: '不乘电梯 · 走疏散楼梯',
        body: '火灾时电梯可能断电、停运，电梯井还会像烟囱一样抽入浓烟。必须走安全出口和疏散楼梯，靠右侧有序下行。',
        icon: 'warning',
      },
      {
        id: 'fire-es-tab-greed',
        label: '不贪财物',
        title: '不贪财物 · 不重返火场',
        body: '生命第一，书包、手机、财物都不值得冒险。撤离到安全区域后不要再返回火场，更不能乘坐普通电梯下楼。',
        icon: 'heart',
      },
    ],
    style: {
      accent: C.green,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      tabBg: '#F1ECE2',
      activeTabColor: C.greenDeep,
      tabColor: C.body,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 22,
      tabSize: 16,
    },
    shadow: cardShadow,
  });

  // 中下：逃生路线四步走卡片
  const ruleRows = [
    { id: 'fire-es-rule-1', icon: 'fire', text: '① 判门温：用手背轻触门把手，判断门外有无火情' },
    { id: 'fire-es-rule-2', icon: 'eye', text: '② 看通道：开一条门缝，观察楼道有无浓烟与火光' },
    { id: 'fire-es-rule-3', icon: 'shield', text: '③ 捂口鼻：湿毛巾折叠 8 层，捂住口鼻过滤烟尘' },
    { id: 'fire-es-rule-4', icon: 'arrowDown', text: '④ 低姿行：弯腰贴墙，沿绿色疏散指示有序撤离' },
  ];
  const rulesCard = group(
    [
      shape('roundRect', {
        id: 'fire-es-rules-bg',
        name: '逃生路线卡片底板',
        x: 0,
        y: 0,
        width: 560,
        height: 272,
        radius: 24,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-es-rules-title',
        name: '逃生路线卡片标题',
        x: 24,
        y: 14,
        width: 512,
        height: 36,
        text: '逃生路线四步走（先判断，再行动）',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...ruleRows.flatMap((row, index) => [
        icon({
          id: `${row.id}-icon`,
          name: `步骤 ${index + 1} 图标`,
          x: 24,
          y: 58 + index * 36,
          width: 28,
          height: 28,
          icon: row.icon,
          color: C.orange,
          strokeWidth: 2.2,
        }),
        t({
          id: `${row.id}-text`,
          name: `步骤 ${index + 1} 说明`,
          x: 62,
          y: 54 + index * 36,
          width: 482,
          height: 34,
          text: row.text,
          style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      t({
        id: 'fire-es-rules-note',
        name: '逃生四不要口诀',
        x: 24,
        y: 212,
        width: 512,
        height: 28,
        text: '逃生“四不”：不乘电梯 · 不跳楼 · 不贪财物 · 不重返火场',
        style: { fontSize: 17, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-es-spot',
        name: '当前路线点动态文本',
        x: 24,
        y: 240,
        width: 512,
        height: 26,
        text: '当前路线点：{{fire_escape_spot|点击左侧路线图热点}}',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-es-rules', name: '逃生路线四步走卡片', x: 800, y: 628, width: 560, height: 272 },
  );

  // 右侧：门把手情景判断分支
  const hotBtn = btn({
    id: 'fire-es-btn-hot',
    name: '门把手很烫按钮',
    x: 24,
    y: 112,
    width: 184,
    height: 54,
    label: '门把手很烫',
    icon: 'fire',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.red,
      hoverBackground: '#EE5248',
      textColor: '#FFFFFF',
      fontSize: 18,
      fontWeight: 700,
      radius: 27,
      borderColor: C.red,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  interact(hotBtn, 'click', [act.setVar('fire_door', 'hot'), act.audio('fire-audio-alert', false)]);
  bindPress(hotBtn, pressClip(hotBtn));

  const coolBtn = btn({
    id: 'fire-es-btn-cool',
    name: '门把手不烫按钮',
    x: 232,
    y: 112,
    width: 184,
    height: 54,
    label: '门把手不烫',
    icon: 'arrowRight',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.green,
      hoverBackground: '#2AB06C',
      textColor: '#FFFFFF',
      fontSize: 18,
      fontWeight: 700,
      radius: 27,
      borderColor: C.green,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  interact(coolBtn, 'click', [act.setVar('fire_door', 'cool'), act.audio('fire-audio-click', false)]);
  bindPress(coolBtn, pressClip(coolBtn));

  const judgeBtn = btn({
    id: 'fire-es-judge',
    name: '判断逃生路线按钮',
    x: 24,
    y: 184,
    width: 392,
    height: 54,
    label: '判断逃生路线',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.orange,
      hoverBackground: '#FFA84A',
      textColor: '#231400',
      fontSize: 21,
      fontWeight: 800,
      radius: 27,
      borderColor: C.orange,
      borderWidth: 0,
      paddingX: 18,
    },
  });
  const judgeClip = pressClip(judgeBtn);
  interact(judgeBtn, 'click', [
    act.hide('fire-es-wait', 'fade'),
    act.hide('fire-es-hot-card', 'fade'),
    act.hide('fire-es-cool-card', 'fade'),
    act.wait(250),
    act.branch(
      when('fire_door', 'eq', 'hot'),
      [act.show('fire-es-hot-card', 'rise'), act.audio('fire-audio-alert', false)],
      [
        act.branch(
          when('fire_door', 'eq', 'cool'),
          [act.show('fire-es-cool-card', 'rise'), act.audio('fire-audio-success', false)],
          [act.show('fire-es-wait', 'rise')],
        ),
      ],
    ),
  ]);
  interact(judgeBtn, 'hoverEnter', [act.show('fire-es-tip', 'fade')]);
  interact(judgeBtn, 'hoverLeave', [act.hide('fire-es-tip', 'fade')]);
  interact(judgeBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(judgeBtn, judgeClip);

  const waitCard = group(
    [
      shape('roundRect', { id: 'fire-es-wait-bg', name: '等待判断底板', x: 0, y: 0, width: 392, height: 152, radius: 18, fill: { type: 'solid', color: '#F6F1E7' }, stroke: { color: C.rule, width: 2 } }),
      icon({ id: 'fire-es-wait-icon', name: '等待判断图标', x: 16, y: 14, width: 36, height: 36, icon: 'info', color: C.muted, strokeWidth: 2.2 }),
      t({ id: 'fire-es-wait-title', name: '等待判断标题', x: 62, y: 14, width: 310, height: 30, text: '等待判断', style: { fontSize: 19, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fire-es-wait-body', name: '等待判断正文', x: 18, y: 58, width: 356, height: 82, text: '请先点击“门把手很烫”或“门把手不烫”，再点击「判断逃生路线」，查看对应的逃生方案：固守待援，还是低姿疏散？', style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fire-es-wait', name: '情景判断 · 等待选择', x: 24, y: 254, width: 392, height: 152 },
  );
  const hotCard = group(
    [
      shape('roundRect', { id: 'fire-es-hot-bg', name: '固守待援底板', x: 0, y: 0, width: 392, height: 152, radius: 18, fill: { type: 'solid', color: C.redPale }, stroke: { color: '#F0B8B0', width: 2 } }),
      icon({ id: 'fire-es-hot-icon', name: '固守待援图标', x: 16, y: 14, width: 36, height: 36, icon: 'fire', color: C.red, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 10 }),
      t({ id: 'fire-es-hot-title', name: '固守待援标题', x: 62, y: 14, width: 310, height: 30, text: '很烫 → 固守待援', style: { fontSize: 19, fontWeight: 800, color: C.redDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fire-es-hot-body', name: '固守待援正文', x: 18, y: 58, width: 356, height: 84, text: '不要开门！用湿毛巾、衣物堵住门缝，向门上泼水降温；到窗口挥动鲜艳衣物呼救，拨打 119 说清楼层与房间号，耐心等待救援。', style: { fontSize: 16, fontWeight: 500, color: '#7A1F1F', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fire-es-hot-card', name: '情景判断 · 门把手很烫', x: 24, y: 254, width: 392, height: 152, visible: false },
  );
  const coolCard = group(
    [
      shape('roundRect', { id: 'fire-es-cool-bg', name: '低姿疏散底板', x: 0, y: 0, width: 392, height: 152, radius: 18, fill: { type: 'solid', color: C.greenPale }, stroke: { color: '#9EDDB8', width: 2 } }),
      icon({ id: 'fire-es-cool-icon', name: '低姿疏散图标', x: 16, y: 14, width: 36, height: 36, icon: 'check', color: C.greenDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 10 }),
      t({ id: 'fire-es-cool-title', name: '低姿疏散标题', x: 62, y: 14, width: 310, height: 30, text: '不烫 → 低姿疏散', style: { fontSize: 19, fontWeight: 800, color: C.greenDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fire-es-cool-body', name: '低姿疏散正文', x: 18, y: 58, width: 356, height: 84, text: '先开一条门缝观察：楼道无浓烟时，用湿毛巾捂口鼻、弯腰低姿沿墙撤离，靠右有序下楼，不乘电梯、不返回取物。', style: { fontSize: 16, fontWeight: 500, color: '#1C5237', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'fire-es-cool-card', name: '情景判断 · 门把手不烫', x: 24, y: 254, width: 392, height: 152, visible: false },
  );

  const branchGroup = group(
    [
      shape('roundRect', {
        id: 'fire-es-branch-bg',
        name: '情景判断底板',
        x: 0,
        y: 0,
        width: 440,
        height: 430,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-es-branch-title',
        name: '情景判断标题',
        x: 24,
        y: 14,
        width: 392,
        height: 36,
        text: '② 情景判断：先摸门把手',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-es-branch-desc',
        name: '情景判断说明',
        x: 24,
        y: 54,
        width: 392,
        height: 46,
        text: '用手背轻触门把手：很烫说明门外已有火；不烫也要先开一条门缝看楼道。',
        style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true },
      }),
      hotBtn,
      coolBtn,
      judgeBtn,
      waitCard,
      hotCard,
      coolCard,
    ],
    { id: 'fire-es-branch', name: '门把手情景判断卡', x: 1360, y: 184, width: 440, height: 430 },
  );

  // 右下：火场逃生口诀卡
  const jingle = group(
    [
      shape('roundRect', {
        id: 'fire-es-jingle-bg',
        name: '逃生口诀卡底板',
        x: 0,
        y: 0,
        width: 440,
        height: 280,
        radius: 24,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'fire-es-jingle-icon',
        name: '逃生口诀图标',
        x: 24,
        y: 16,
        width: 40,
        height: 40,
        icon: 'book',
        color: C.orange,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#3A2A12' },
        radius: 12,
      }),
      t({
        id: 'fire-es-jingle-title',
        name: '逃生口诀标题',
        x: 74,
        y: 14,
        width: 340,
        height: 44,
        text: '火场逃生口诀',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-es-jingle-body',
        name: '逃生口诀正文',
        x: 24,
        y: 62,
        width: 392,
        height: 164,
        text: '火场逃生要记牢：\n先拨 119 说清地点，再把湿毛巾捂口鼻；\n弯腰低姿贴墙走，不乘电梯不跳楼；\n不贪财物不回头，固守待援会呼救；\n到了操场按班站，清点人数报老师；\n消防安全记心间，平安快乐伴我行。',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: 'fire-es-jingle-note',
        name: '逃生口诀提示',
        x: 24,
        y: 232,
        width: 392,
        height: 32,
        text: '安全儿歌 · 读三遍，再和同桌互相背一背。',
        style: { fontSize: 16, fontWeight: 600, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-es-jingle', name: '火场逃生口诀卡', x: 1360, y: 628, width: 440, height: 280 },
  );

  const tipNode = tipPill(
    'fire-es-tip',
    '逃生路线小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：先判门温、再看通道；浓烟封路时退回房间固守待援，无烟时低姿撤离。',
    18,
  );

  const { prev, next } = navButtons('fire-es');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-es-footer');

  add(
    p,
    kicker,
    title,
    sub,
    art,
    cap,
    ...routeSpots,
    sliderCard,
    smokeHigh,
    smokeLow,
    tabsNode,
    rulesCard,
    branchGroup,
    jingle,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-es-tip', 'fade'), act.wait(3200), act.hide('fire-es-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-extinguisher')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-drill')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-es-tip', 'fade')]);

  // 入场节奏：标题 → 路线图与热点 → 滑块卡 → 标签页 → 四步卡 → 情景判断
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 640 });
  animate(cap, 'fadeIn', { duration: 400 });
  routeSpots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 70, duration: 440 });
  });
  animate(sliderCard, 'riseIn', { duration: 560 });
  animate(tabsNode, 'slideInRight', { duration: 620 });
  animate(rulesCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(branchGroup, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 580 });
  animate(jingle, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 5,
    script:
      '同学们，遇到火情时，第一步不是拔腿就跑，而是判断。请看右侧「情景判断」：先用手背轻轻摸一下门把手。如果很烫，说明门外已经有火，千万不能开门！请点击「门把手很烫」再点「判断逃生路线」：要退回房间，用湿毛巾、衣物堵住门缝，向门上泼水降温，到窗口挥动鲜艳衣物呼救，并拨打 119 说清楼层与房间号。如果不烫，再开一条门缝观察楼道：没有浓烟时点击「门把手不烫」再判断，用湿毛巾捂口鼻、弯腰低姿沿墙撤离。中间四个标签页请学生依次点开：湿毛巾要折叠 8 层捂住口鼻；烟气向上走，要低姿贴墙；火灾时不能乘电梯；撤离后不能贪恋财物返回火场。左下角滑块可以模拟“烟雾弥漫程度”，拖到 60% 及以上再点「评估烟雾」，会看到浓烟预警：烟气遮蔽视线，必须弯腰低姿贴墙摸行；低于 60% 也要低姿，只是烟雾较轻。左上角的校园路线图请点三个热点：疏散楼梯要右侧有序下行，安全出口门打开后不要关闭，到操场集合点按班级列队清点人数。最后一起读四步口诀：判门温、看通道、捂口鼻、低姿行。',
    goal: '能根据门把手温度与楼道浓烟情况判断“固守待援”还是“低姿疏散”，掌握湿毛巾捂口鼻、低姿前行、不乘电梯、不贪财物四项要点。',
    points: [
      '火场逃生第一步是判断：用手背轻触门把手，很烫不能开门，退回房间固守待援；不烫也要先开一条门缝观察楼道。',
      '浓烟时用折叠 8 层的湿毛巾捂住口鼻，弯腰低姿、贴墙沿疏散指示撤离。',
      '火灾时电梯可能断电、停运或抽入浓烟，必须走疏散楼梯；撤离后绝不返回取物。',
      '烟雾弥漫程度越高，视线越差，越要降低姿势、贴墙前行；到操场集合点后按班级清点人数。',
    ],
    question: '如果门把手很烫，为什么不能开门往外冲？应该怎么做？',
    answer: '开门会让门外的高温和浓烟涌入房间。应退回房间，用湿毛巾或衣物堵住门缝、向门上泼水降温，到窗口挥动鲜艳衣物呼救并拨打 119。',
    operation:
      '点击路线图三个热点并观察“当前路线点”动态文本；拖动烟雾滑块到 60% 以上或以下，点击「评估烟雾」查看分支结论；依次点击四个逃生要点标签；点击「门把手很烫」/「门把手不烫」后点击「判断逃生路线」，查看对应分支卡片；双击判断按钮播放课堂提示音；按 F 全屏，按 1 返回第 5 页、按 2 进入第 7 页；点击空白处收起提示。',
    transition: '学会了判断和姿势，我们把这套本领放进一次完整的校园疏散演练：90 秒，听警报、按路线、护住头、快集合！',
  });
  return p;
}

// ---------------------------------------------------------------- 07 校园疏散演练
function buildDrillPage(): Page {
  const p = page(
    'fire-page-drill',
    '校园疏散演练',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('fire-dr-kicker', '06 / 校园疏散演练 · EVACUATION DRILL', C.greenDeep);
  const title = pageTitle('fire-dr-title', '校园疏散演练：90 秒倒计时，安全有序撤离到集合点');
  const sub = pageSub('fire-dr-sub', '演练不是表演，而是把正确的动作练成习惯：听警报、按路线、护住头、快集合；90 秒倒计时，看看哪个小组又快又有序。');
  const num = pageNum('fire-dr-num', '07 / 11');

  // 左上：90 秒计时卡
  const countdown = timer({
    id: 'fire-dr-timer',
    name: '90 秒疏散演练倒计时',
    x: 24,
    y: 72,
    width: 300,
    height: 120,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '90 秒到！请报告集合情况',
    style: { color: C.ink, bg: '#FFF7F3', borderColor: '#F3C7B8', accent: C.red, fontSize: 38, radius: 18 },
  });
  const timerCard = group(
    [
      shape('roundRect', {
        id: 'fire-dr-timer-bg',
        name: '演练计时卡底板',
        x: 0,
        y: 0,
        width: 680,
        height: 210,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'fire-dr-timer-icon',
        name: '演练计时图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'bell',
        color: C.red,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.redSoft },
        radius: 14,
      }),
      t({
        id: 'fire-dr-timer-title',
        name: '演练计时卡标题',
        x: 84,
        y: 20,
        width: 380,
        height: 42,
        text: '① 90 秒演练倒计时',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      countdown,
      t({
        id: 'fire-dr-timer-text',
        name: '演练要求说明',
        x: 344,
        y: 76,
        width: 312,
        height: 114,
        text: '听到警报后：立即放下手中物品，\n护住头部、弯腰低姿，沿指定路线\n有序撤离到操场，按班级集合；\n全程不推挤、不逆行，不返回教室。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fire-dr-timer-card', name: '90 秒演练计时卡', x: 120, y: 184, width: 680, height: 210 },
  );

  // 左中：疏散进度卡（进度条 + 动态计数 + 打卡 / 核对分支）
  const drillProgress = progress({
    id: 'fire-dr-progress',
    name: '疏散演练进度条',
    x: 24,
    y: 66,
    width: 440,
    height: 26,
    value: 100,
    orientation: 'horizontal',
    trackColor: '#EFE6D8',
    fillColor: C.green,
    fillColor2: C.greenBright,
    radius: 13,
    showLabel: false,
    labelColor: C.ink,
    fontSize: 18,
    labelPosition: 'right',
  });
  animate(drillProgress, 'barFill', { startMode: 'delay', delay: 1100, duration: 900 });
  const drillFillClip = animate(drillProgress, 'barFill', {
    trigger: 'manual',
    startMode: 'delay',
    delay: 0,
    duration: 700,
    name: '进度手动填充',
  });

  const addBtn = btn({
    id: 'fire-dr-add',
    name: '到达集合点打卡按钮',
    x: 500,
    y: 58,
    width: 156,
    height: 52,
    label: '到达 +1',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.green,
      hoverBackground: '#2AB06C',
      textColor: '#FFFFFF',
      fontSize: 19,
      fontWeight: 700,
      radius: 26,
      borderColor: C.green,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  const addClip = pressClip(addBtn);
  interact(addBtn, 'click', [
    act.addVar('fire_drill_person', '1'),
    act.stop('fire-dr-progress', drillFillClip.id, true),
    act.play('fire-dr-progress', drillFillClip.id),
    act.audio('fire-audio-click', false),
  ]);
  interact(addBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(addBtn, addClip);

  const checkBtn = btn({
    id: 'fire-dr-check',
    name: '核对集合人数按钮',
    x: 500,
    y: 120,
    width: 156,
    height: 48,
    label: '核对人数',
    icon: 'users',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night2,
      hoverBackground: C.night3,
      textColor: C.onDark,
      fontSize: 18,
      fontWeight: 700,
      radius: 24,
      borderColor: C.night2,
      borderWidth: 0,
      paddingX: 14,
    },
  });
  const checkClip = pressClip(checkBtn);
  interact(checkBtn, 'click', [
    act.hide('fire-dr-ok', 'fade'),
    act.hide('fire-dr-miss', 'fade'),
    act.wait(250),
    act.branch(
      when('fire_drill_person', 'gte', '4'),
      [act.show('fire-dr-ok', 'rise'), act.audio('fire-audio-success', false)],
      [act.show('fire-dr-miss', 'rise'), act.audio('fire-audio-alert', false)],
    ),
  ]);
  interact(checkBtn, 'hoverEnter', [act.show('fire-dr-tip', 'fade')]);
  interact(checkBtn, 'hoverLeave', [act.hide('fire-dr-tip', 'fade')]);
  interact(checkBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(checkBtn, checkClip);

  const progressCard = group(
    [
      shape('roundRect', {
        id: 'fire-dr-progress-bg',
        name: '疏散进度卡底板',
        x: 0,
        y: 0,
        width: 680,
        height: 190,
        radius: 26,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-dr-progress-title',
        name: '疏散进度卡标题',
        x: 24,
        y: 14,
        width: 440,
        height: 36,
        text: '② 疏散进度（点击到达打卡）',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      drillProgress,
      t({
        id: 'fire-dr-progress-text',
        name: '集合人数动态文本',
        x: 24,
        y: 104,
        width: 460,
        height: 36,
        text: '已安全到达集合点：{{fire_drill_person}} / 4 组',
        style: { fontSize: 21, fontWeight: 800, color: C.greenDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      addBtn,
      checkBtn,
    ],
    { id: 'fire-dr-progress-card', name: '疏散进度卡', x: 120, y: 406, width: 680, height: 190 },
  );

  // 左中下：核对结果卡
  const okCard = group(
    [
      shape('roundRect', { id: 'fire-dr-ok-bg', name: '全员到齐底板', x: 0, y: 0, width: 680, height: 100, radius: 20, fill: { type: 'solid', color: C.greenPale }, stroke: { color: '#9EDDB8', width: 2 } }),
      icon({ id: 'fire-dr-ok-icon', name: '全员到齐图标', x: 18, y: 26, width: 44, height: 44, icon: 'check', color: C.greenDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 13 }),
      t({ id: 'fire-dr-ok-title', name: '全员到齐标题', x: 76, y: 10, width: 590, height: 30, text: '全员到齐！4 组同学安全到达集合点。', style: { fontSize: 20, fontWeight: 800, color: C.greenDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fire-dr-ok-body', name: '全员到齐正文', x: 76, y: 42, width: 590, height: 52, text: '请班长向老师报告人数，演练结束后按指挥有序返回教室，并回顾本次疏散中的优点与不足。', style: { fontSize: 17, fontWeight: 500, color: '#1C5237', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'fire-dr-ok', name: '疏散演练 · 全员到齐', x: 120, y: 608, width: 680, height: 100, visible: false },
  );
  const missCard = group(
    [
      shape('roundRect', { id: 'fire-dr-miss-bg', name: '尚未到齐底板', x: 0, y: 0, width: 680, height: 100, radius: 20, fill: { type: 'solid', color: C.orangePale }, stroke: { color: '#F2C98A', width: 2 } }),
      icon({ id: 'fire-dr-miss-icon', name: '尚未到齐图标', x: 18, y: 26, width: 44, height: 44, icon: 'warning', color: C.orangeDeep, strokeWidth: 2.4, background: { type: 'solid', color: '#FFFFFF' }, radius: 13 }),
      t({ id: 'fire-dr-miss-title', name: '尚未到齐标题', x: 76, y: 10, width: 590, height: 30, text: '还差几组没有到达：继续点击“到达 +1”。', style: { fontSize: 20, fontWeight: 800, color: C.orangeDeep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'fire-dr-miss-body', name: '尚未到齐正文', x: 76, y: 42, width: 590, height: 52, text: '演练要确保每一位同学都安全到达集合点，请继续点击“到达 +1”，不能漏掉任何人。', style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'fire-dr-miss', name: '疏散演练 · 尚未到齐', x: 120, y: 608, width: 680, height: 100, visible: false },
  );

  // 左下：演练三要三不要
  const audioBtn = btn({
    id: 'fire-dr-audio',
    name: '演练警报音按钮',
    x: 500,
    y: 16,
    width: 156,
    height: 42,
    label: '警报音',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.red,
      hoverBackground: '#EE5248',
      textColor: '#FFFFFF',
      fontSize: 16,
      fontWeight: 700,
      radius: 21,
      borderColor: C.red,
      borderWidth: 0,
      paddingX: 12,
    },
  });
  const audioClip = pressClip(audioBtn);
  interact(audioBtn, 'click', [act.audio('fire-audio-alert', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  bindPress(audioBtn, audioClip);

  const rulesCard = group(
    [
      shape('roundRect', {
        id: 'fire-dr-rules-bg',
        name: '演练要点底板',
        x: 0,
        y: 0,
        width: 680,
        height: 180,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-dr-rules-title',
        name: '演练要点标题',
        x: 24,
        y: 14,
        width: 440,
        height: 36,
        text: '③ 演练三要三不要',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      audioBtn,
      t({
        id: 'fire-dr-rules-left',
        name: '三要三不要正文',
        x: 24,
        y: 62,
        width: 310,
        height: 100,
        text: '要做到：听指挥、护住头、快集合；\n不要做：不推挤、不逆行、\n不返回教室，秩序就是生命。',
        style: { fontSize: 18, fontWeight: 600, color: C.body, lineHeight: 1.7, wrap: true },
      }),
      t({
        id: 'fire-dr-rules-right',
        name: '演练动作补充',
        x: 350,
        y: 62,
        width: 306,
        height: 100,
        text: '撤离时双手护住头部，沿楼梯右侧有序下行；到操场后按班级列队，由班长清点人数并向老师报告。',
        style: { fontSize: 17, fontWeight: 400, color: C.muted, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'fire-dr-rules', name: '演练三要三不要卡片', x: 120, y: 720, width: 680, height: 180 },
  );

  // 右侧：演练随堂判断
  const quizNode = quiz({
    id: 'fire-dr-quiz',
    name: '疏散演练随堂选择题',
    x: 840,
    y: 184,
    width: 960,
    height: 400,
    prefix: '',
    question: '校园疏散演练时，听到火警警报后下列做法正确的是？',
    options: [
      { id: 'fire-dr-opt-a', text: '立即冲出教室，抢先跑到操场', correct: false },
      { id: 'fire-dr-opt-b', text: '放下手中物品，弯腰低姿，按指定路线有序撤离', correct: true },
      { id: 'fire-dr-opt-c', text: '先回座位收拾书包和手机再走', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_drill_quiz',
    explanation: '演练就是实战：听到警报要立即停下手中事情，护住头部、弯腰低姿，按指定路线有序撤离，不推挤、不逆行、不返回教室。',
    correctText: '答对了！演练要听指挥、低姿、按路线撤离。',
    wrongText: '再想想：演练时能不能抢跑、收拾物品或返回教室？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const sortHeading = t({
    id: 'fire-dr-sort-heading',
    name: '演练步骤排序标题',
    x: 840,
    y: 592,
    width: 960,
    height: 30,
    text: '④ 拖拽排序：把疏散演练的四个步骤按正确顺序排好，再点击检查',
    style: { fontSize: 19, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const sortNode = sortable({
    id: 'fire-dr-sort',
    name: '疏散演练步骤拖拽排序',
    x: 840,
    y: 626,
    width: 960,
    height: 274,
    prompt: '',
    items: [
      { id: 'fire-dr-sort-1', text: '听到警报，立即停下手中事情' },
      { id: 'fire-dr-sort-2', text: '护住头部，弯腰低姿沿路线撤离' },
      { id: 'fire-dr-sort-3', text: '靠右侧有序下楼，不推挤不逆行' },
      { id: 'fire-dr-sort-4', text: '到操场集合点按班级列队清点人数' },
    ],
    correctOrder: ['fire-dr-sort-1', 'fire-dr-sort-2', 'fire-dr-sort-3', 'fire-dr-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fire_drill_sort',
    explanation: '',
    correctText: '顺序正确！听警报 → 低姿撤离 → 有序下楼 → 集合清点。',
    wrongText: '顺序还不对：先停下手中事情，再护头低姿撤离，下楼不推挤，最后到操场清点人数。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: C.rule,
      itemTextColor: C.ink,
      activeBg: C.orangePale,
      activeBorder: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.orangeDeep,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const tipNode = tipPill(
    'fire-dr-tip',
    '疏散演练小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：到达集合点后按班级列队，班长清点人数并向老师报告，未清点前不擅自离队。',
    18,
  );

  const { prev, next } = navButtons('fire-dr');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-dr-footer');

  add(
    p,
    kicker,
    title,
    sub,
    timerCard,
    progressCard,
    okCard,
    missCard,
    rulesCard,
    quizNode,
    sortHeading,
    sortNode,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-dr-tip', 'fade'), act.wait(3200), act.hide('fire-dr-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-escape')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-home')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-dr-tip', 'fade')]);

  // 入场节奏：标题 → 计时卡 → 进度卡 → 要点卡 → 判断 → 排序
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(timerCard, 'riseIn', { duration: 560 });
  animate(progressCard, 'riseIn', { duration: 560 });
  animate(rulesCard, 'riseIn', { duration: 560 });
  animate(quizNode, 'zoomIn', { duration: 600 });
  animate(sortHeading, 'fadeIn', { duration: 400 });
  animate(sortNode, 'slideInRight', { duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '同学们，纸上谈兵不如真练一遍。现在模拟一次校园疏散演练：请一位同学点击左上角的 90 秒倒计时，当作火警警报拉响。演练要求是：听到警报后立刻放下手中物品，护住头部，弯腰低姿，沿指定路线到操场按班级集合，全程不推挤、不逆行、不返回教室。请四位同学代表四个小组，依次点击右侧「到达 +1」，观察“已安全到达集合点”的动态数字和进度条变化；四组都到齐后点击「核对人数」，系统会判断是否全员到齐——达到 4 组会显示绿色提示并播放通关音，否则显示橙色提醒。接着完成右上角的随堂判断：听到警报后正确的做法是 B——放下手中物品、弯腰低姿、按指定路线有序撤离，而不是抢先冲跑或回座位收拾书包。最后把右下角四张卡片拖成正确顺序：听警报停下手中事情 → 护头低姿撤离 → 靠右侧有序下楼 → 到操场集合点清点人数。点击「警报音」听警报，双击播放集合锣声；按 F 全屏，按 1 返回第 6 页、按 2 进入第 8 页。',
    goal: '通过 90 秒倒计时、疏散进度打卡、随堂判断与排序，掌握校园疏散演练的正确流程与“三要三不要”，理解清点人数的重要性。',
    points: [
      '演练流程：听到警报停下手中事情 → 护头弯腰低姿撤离 → 靠右侧有序下楼 → 到操场按班级集合清点人数。',
      '演练三要：听指挥、护住头、快集合；三不要：不推挤、不逆行、不返回教室。',
      '演练不是表演，每一次认真演练都是在为真正的危险做准备；集合后必须清点人数，确保无人遗漏。',
      '90 秒倒计时提醒我们：有序撤离拼的是速度，更是秩序。',
    ],
    question: '演练时“抢先冲出教室”为什么反而是错误做法？',
    answer: '抢先冲跑容易推挤、摔倒，造成踩踏；正确做法是听从指挥，按小组和路线依次快速撤离，既快又有序。',
    operation:
      '点击计时器开始 90 秒倒计时；点击「到达 +1」四次累计集合人数并观察进度条与动态文本；点击「核对人数」查看分支结果；悬停「核对人数」或等页面进入可看小贴士；点击「警报音」播放警报，双击播放集合锣声；完成随堂判断与步骤排序；按 F 全屏，按 1 返回第 6 页、按 2 进入第 8 页；点击空白处收起提示。',
    transition: '学校里的演练让我们熟悉了路线，家里呢？下一站把安全计划带回家，和家人一起做一份家庭消防计划。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 家庭消防计划
function buildHomePage(): Page {
  const p = page(
    'fire-page-home',
    '家庭消防计划',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('fire-hm-kicker', '07 / 家庭消防计划 · HOME FIRE PLAN', C.orangeDeep);
  const title = pageTitle('fire-hm-title', '家庭消防计划：查隐患、认器材、约集合，把安全带回家');
  const sub = pageSub('fire-hm-sub', '和爸爸妈妈一起，查一查家里的隐患，认一认消防器材，填一填家庭逃生计划，画一画家庭逃生路线，并约定一个集合地点。');
  const num = pageNum('fire-hm-num', '08 / 11');

  // 左上：家庭消防平面图 SVG
  const art = img({
    id: 'fire-hm-plan',
    name: '家庭消防平面图',
    x: 120,
    y: 184,
    width: 680,
    height: 340,
    assetId: 'fire-asset-home',
    fit: 'cover',
    radius: 22,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '家庭消防平面图：房间标注厨房、卫生间、主卧、阳台、书房与客厅；厨房有燃气阀红点，客厅有灭火器红点，卧室有应急手电红点，阳台有逃生窗红点；绿色虚线从主卧经客厅、入户门指向楼下集合点，右上角有图例。',
    shadow: cardShadow,
  });
  const spotSpecs = [
    {
      id: 'fire-hm-spot-gas',
      label: '燃气阀',
      x: 245,
      y: 302,
      color: C.red,
      tip: '厨房燃气阀门和软管要定期检查，发现老化、漏气要立即关阀开窗并请专业人员维修，切勿开关电器。',
    },
    {
      id: 'fire-hm-spot-ext',
      label: '灭火器',
      x: 396,
      y: 385,
      color: C.redDeep,
      tip: '客厅、厨房附近应放置灭火器或灭火毯，并教会家人“提、拔、握、压、扫”五字诀。',
    },
    {
      id: 'fire-hm-spot-torch',
      label: '应急手电',
      x: 547,
      y: 256,
      color: C.orange,
      tip: '床头放一支强光手电，断电时照明并可用于发出求救信号；记得定期检查电量。',
    },
    {
      id: 'fire-hm-spot-window',
      label: '逃生窗',
      x: 661,
      y: 271,
      color: C.green,
      tip: '阳台或卧室的逃生窗不要封死、堆物，钥匙放在家人知道的位置，紧急时可用于呼救或逃生。',
    },
  ];
  const homeSpots = spotSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `家庭器材热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 52,
      height: 52,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: 'top',
      pulse: true,
      tipWidth: 300,
    });
    interact(node, 'click', [act.setVar('fire_home_spot', spec.label)]);
    clickPop(node);
    return node;
  });
  interact(homeSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);

  const cap = t({
    id: 'fire-hm-cap',
    name: '家庭平面图动态说明',
    x: 120,
    y: 528,
    width: 680,
    height: 28,
    text: '图 4 · 家庭消防平面图 · {{fire_home_spot|点击热点查找家庭消防器材}}',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 左下：家庭逃生计划填空
  const fillNode = fillBlank({
    id: 'fire-hm-fill',
    name: '家庭逃生计划填空',
    x: 120,
    y: 560,
    width: 680,
    height: 340,
    prefix: '家庭计划填空',
    question: '和家人一起制定家庭逃生计划：',
    blanks: [
      { id: 'fire-hm-blank-1', label: '① 集合地点约定在小区 ______', placeholder: '如：篮球场', answers: ['操场', '篮球场', '广场', '空地', '停车场', '门口'], width: 200 },
      { id: 'fire-hm-blank-2', label: '② 逃生时不要乘坐 ______，不要返回取物', placeholder: '两个字', answers: ['电梯'], width: 160 },
    ],
    explanation: '',
    correctText: '计划填对了！约定集合地点、不乘电梯，逃生才有方向。',
    wrongText: '还有空没填对：集合地点选空旷安全处，逃生时不乘电梯。',
    variableName: 'fire_home_fill',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#FBF6EF',
      inputBorder: '#D9C9B2',
      focusColor: C.orange,
      accent: C.orangeDeep,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：家庭消防检查表（示例清单）
  const checkTable = table({
    id: 'fire-hm-table',
    name: '家庭消防检查清单',
    x: 840,
    y: 184,
    width: 960,
    height: 290,
    columns: ['检查区域', '检查内容', '频次', '完成'],
    rows: [
      ['厨房', '燃气阀门、软管接口是否漏气', '每周', '□ 待查'],
      ['客厅', '插座是否过载、电线是否老化', '每月', '□ 待查'],
      ['卧室', '充电器是否远离床铺与易燃物', '每天', '□ 待查'],
      ['楼道 / 阳台', '可燃杂物是否清理、通道是否畅通', '每月', '□ 待查'],
      ['全屋', '灭火器、手电、逃生绳是否完好可用', '每季度', '□ 待查'],
    ],
    columnWeights: [1.15, 2.75, 0.75, 0.85],
    style: {
      headerBg: C.night2,
      headerColor: C.orange,
      rowBg: '#FFFFFF',
      altRowBg: '#FAF6EF',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 16,
      rowHeight: 40,
      headerHeight: 42,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  // 右下：器材与用途连线配对
  const matchNode = matching({
    id: 'fire-hm-match',
    name: '家庭消防器材与用途配对',
    x: 840,
    y: 490,
    width: 960,
    height: 410,
    prompt: '连线配对：把家庭消防器材与它的用途连起来',
    leftTitle: '器材',
    rightTitle: '用途',
    pairs: [
      { id: 'fire-hm-pair-1', left: '灭火器', right: '扑救初起火灾，对准火焰根部' },
      { id: 'fire-hm-pair-2', left: '灭火毯', right: '覆盖油锅或身上火焰，隔绝空气' },
      { id: 'fire-hm-pair-3', left: '过滤式自救呼吸器', right: '过滤烟气，帮助穿过浓烟区域' },
      { id: 'fire-hm-pair-4', left: '强光手电', right: '断电时照明，发出求救信号' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fire_home_match',
    explanation: '灭火器扑救初起火灾；灭火毯隔绝空气；过滤式自救呼吸器过滤烟气；强光手电用于照明与求救。',
    correctText: '配对正确！这些器材都是家庭消防的好帮手。',
    wrongText: '有配对不正确，再想想每件器材主要解决什么问题。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.orangePale,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.orangeDeep,
      fontSize: 17,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 底部小贴士按钮与提示条
  const tipBtn = btn({
    id: 'fire-hm-tip-btn',
    name: '家庭小贴士按钮',
    x: 330,
    y: 918,
    width: 200,
    height: 46,
    label: '家庭小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 23 },
  });
  wireTipButton(tipBtn, 'fire-hm-tip', 'fire-audio-chime');
  const tipNode = tipPill(
    'fire-hm-tip',
    '家庭消防小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：全家一起画一张家庭逃生路线图，约定集合地点，并每季度检查一次消防器材。',
    18,
  );

  const { prev, next } = navButtons('fire-hm');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-hm-footer');

  add(
    p,
    kicker,
    title,
    sub,
    art,
    cap,
    ...homeSpots,
    fillNode,
    checkTable,
    matchNode,
    tipBtn,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-hm-tip', 'fade'), act.wait(3200), act.hide('fire-hm-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-drill')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-myths')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-hm-tip', 'fade')]);

  // 入场节奏：标题 → 平面图与热点 → 填空 → 检查表 → 配对
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 620 });
  animate(cap, 'fadeIn', { duration: 400 });
  homeSpots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 70, duration: 440 });
  });
  animate(fillNode, 'riseIn', { duration: 560 });
  animate(checkTable, 'slideInRight', { duration: 580 });
  animate(matchNode, 'riseIn', { duration: 560 });
  animate(tipBtn, 'zoomIn', { startMode: 'delay', delay: 900, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '学校的安全我们练过了，但家才是最常待的地方。请同学们看左上角的家庭消防平面图，依次点击四个热点：厨房的燃气阀要定期检查，发现漏气先关阀开窗、不开关电器；客厅里的灭火器要放在显眼、易取的位置，全家都会用；卧室床头的应急手电能在断电时照明和求救；阳台的逃生窗不能封死、堆物。右上角是一张家庭消防检查清单（示例清单），回家后可以请爸爸妈妈一起逐项打勾：厨房查燃气、客厅查插座、卧室查充电器、楼道阳台查杂物、全屋查器材。左下角的填空请和同桌讨论：第一空填写小区里空旷安全的集合地点，比如篮球场或广场；第二空填“电梯”，因为火灾时不能乘电梯。最后完成右下角的连线配对：灭火器扑救初起火灾，灭火毯覆盖油锅或身上火焰、隔绝空气，过滤式自救呼吸器过滤烟气，强光手电照明并发出求救信号。点击「家庭小贴士」查看提示；按 F 全屏，按 1 返回第 7 页、按 2 进入第 9 页；点击空白处收起提示。',
    goal: '能识别家庭中的燃气、插座、充电器、逃生窗等消防重点，了解常见家庭消防器材的用途，并与家人约定集合地点、制定家庭逃生计划。',
    points: [
      '家庭消防检查清单：厨房燃气软管与阀门、客厅插座与电线、卧室充电器、楼道阳台杂物、全屋消防器材。',
      '常见器材及用途：灭火器扑救初起火灾；灭火毯隔绝空气；过滤式自救呼吸器过滤烟气；强光手电照明与求救。',
      '家庭逃生计划要约定空旷安全的集合地点，逃生时绝不乘坐电梯、不返回取物，并定期演练。',
      '燃气泄漏时先关阀、开窗通风，不开关电器、不使用明火，到室外安全处拨打抢修电话。',
    ],
    question: '家庭消防计划里，为什么一定要约定一个小区集合地点？',
    answer: '发生火灾时家人可能分散撤离，约定集合地点方便互相确认是否安全到达，也能让救援人员及时了解是否有人被困。',
    operation:
      '点击平面图 4 个热点并观察图注动态文本；与同桌完成家庭逃生计划填空并提交检查；逐行阅读家庭消防检查清单；完成器材与用途连线配对；点击「家庭小贴士」或悬停查看提示；按 F 全屏，按 1 返回第 7 页、按 2 进入第 9 页；点击空白处收起提示。',
    transition: '家庭计划做好了，但有些“想当然”的逃生常识其实是误区，关键时刻可能害了自己。下一站我们一起来“辟谣”。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 常见误区辨析
function buildMythsPage(): Page {
  const p = page(
    'fire-page-myths',
    '常见误区辨析',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'flip', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('fire-my-kicker', '08 / 常见误区辨析 · MYTH BUSTERS');
  const title = pageTitle('fire-my-title', '常见误区辨析：火场里这些“想当然”的错误，可能更危险');
  const sub = pageSub('fire-my-sub', '火场中，错误的判断比火更致命。翻一翻四张误区卡、判一判选择题、点一点警示牌热点，把“想当然”一个个纠正过来。');
  const num = pageNum('fire-my-num', '09 / 11');

  // 左侧四张误区翻转卡（2×2）
  const flipSpecs = [
    {
      id: 'fire-my-flip-elevator',
      name: '翻转卡 · 误区一乘电梯',
      x: 120,
      y: 184,
      frontTitle: '误区一：乘电梯下楼',
      frontBody: '起火时坐电梯下楼最快？\n点击翻面看真相。',
      backTitle: '真相：电梯最危险',
      backBody: '火灾时电梯可能断电、停运，电梯井还会像烟囱一样抽入浓烟；必须走疏散楼梯。',
      frontBg: '#FFF1DE',
      frontAccent: C.orangeDeep,
      backBg: '#7A1F1F',
      backAccent: C.orange,
    },
    {
      id: 'fire-my-flip-towel',
      name: '翻转卡 · 误区二湿毛巾万能',
      x: 530,
      y: 184,
      frontTitle: '误区二：湿毛巾万能',
      frontBody: '湿毛巾能挡住所有毒气？\n点击翻面看真相。',
      backTitle: '真相：尽快撤离',
      backBody: '湿毛巾只能过滤部分烟尘、降温，挡不住一氧化碳；尽快低姿撤离才是关键。',
      frontBg: '#FBE6E2',
      frontAccent: C.red,
      backBg: '#6E2A1A',
      backAccent: C.yellow,
    },
    {
      id: 'fire-my-flip-jump',
      name: '翻转卡 · 误区三火大跳楼',
      x: 120,
      y: 500,
      frontTitle: '误区三：火大就跳楼',
      frontBody: '火大了从窗口跳下去更快？\n点击翻面看真相。',
      backTitle: '真相：固守待援',
      backBody: '跳楼极易伤亡；应退回房间堵门缝、泼水降温，到窗口挥舞鲜艳衣物呼救等待救援。',
      frontBg: '#FFF1DE',
      frontAccent: C.orangeDeep,
      backBg: '#5A3A0E',
      backAccent: C.yellow,
    },
    {
      id: 'fire-my-flip-greed',
      name: '翻转卡 · 误区四返回取物',
      x: 530,
      y: 500,
      frontTitle: '误区四：先拿书包',
      frontBody: '先回去拿书包和手机再走？\n点击翻面看真相。',
      backTitle: '真相：生命第一',
      backBody: '任何财物都不值得返回火场；撤出后绝不折返，更不能乘坐电梯下楼。',
      frontBg: '#E2F5EA',
      frontAccent: C.greenDeep,
      backBg: '#17492F',
      backAccent: C.orange,
    },
  ] as const;
  const flipCards = flipSpecs.map((spec) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 390,
      height: 300,
      radius: 26,
      titleSize: 25,
      bodySize: 19,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    hoverLift(card);
    return card;
  });

  const hint = t({
    id: 'fire-my-hint',
    name: '翻转卡操作提示',
    x: 120,
    y: 812,
    width: 800,
    height: 40,
    text: '点击卡片翻面，看看“想当然”错在哪里；再完成右侧判断与警示牌热点，并说出正确做法。',
    style: { fontSize: 19, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const footerTip = t({
    id: 'fire-my-footer-tip',
    name: '逃生三不要点提示',
    x: 120,
    y: 858,
    width: 800,
    height: 54,
    text: '逃生“三不”要记牢：不乘电梯、不跳楼、不返回取物。\n湿毛巾只能过滤部分烟尘、降低吸入温度，挡不住一氧化碳，尽快低姿撤离才是关键。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, align: 'center', lineHeight: 1.35, wrap: true },
  });

  // 右上：误区辨析选择题
  const quizNode = quiz({
    id: 'fire-my-quiz',
    name: '逃生误区随堂选择题',
    x: 960,
    y: 184,
    width: 840,
    height: 440,
    prefix: '',
    question: '高层建筑发生火灾时，下列哪种做法是错误的？',
    options: [
      { id: 'fire-my-opt-a', text: '乘电梯快速下楼', correct: true },
      { id: 'fire-my-opt-b', text: '用湿毛巾捂住口鼻，沿疏散楼梯低姿撤离', correct: false },
      { id: 'fire-my-opt-c', text: '退回房间堵住门缝，到窗口呼救', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_myth_quiz',
    explanation: '火灾时电梯可能断电、停运或抽入浓烟，绝不能乘电梯；应走疏散楼梯低姿撤离，无法撤离时退回房间固守待援。',
    correctText: '判断正确！“乘电梯下楼”正是最危险的误区。',
    wrongText: '再想想：题目问的是“错误”的做法，火灾时能乘电梯吗？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.red,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：误区警示牌热点面板
  const mythSpecs = [
    {
      id: 'fire-my-spot-towel',
      label: '湿毛巾不是护身符',
      topic: '湿毛巾',
      x: 110,
      color: C.orange,
      tip: '湿毛巾只能过滤部分烟尘、降低吸入温度，无法阻挡一氧化碳；用湿毛巾捂口鼻的同时，必须尽快低姿撤离。',
    },
    {
      id: 'fire-my-spot-jump',
      label: '跳楼不是逃生',
      topic: '跳楼',
      x: 378,
      color: C.red,
      tip: '从二层以上跳楼极易造成重伤甚至死亡；应退回房间封堵门缝、发出求救信号，等待消防员救援。',
    },
    {
      id: 'fire-my-spot-return',
      label: '返回取物最危险',
      topic: '返回取物',
      x: 646,
      color: C.yellow,
      tip: '火场温度与烟气变化极快，重返火场可能瞬间被困；生命第一，任何财物都可以再买。',
    },
  ];
  const mythSpots = mythSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `误区热点 · ${spec.label}`,
      x: spec.x,
      y: 100,
      width: 56,
      height: 56,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.onDark,
      labelPosition: 'bottom',
      pulse: true,
      tipWidth: 320,
    });
    interact(node, 'click', [act.setVar('fire_myth_topic', spec.topic)]);
    clickPop(node);
    return node;
  });
  interact(mythSpots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);

  const panel = group(
    [
      shape('roundRect', {
        id: 'fire-my-panel-bg',
        name: '误区警示牌底板',
        x: 0,
        y: 0,
        width: 840,
        height: 260,
        radius: 24,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'fire-my-panel-title',
        name: '误区警示牌标题',
        x: 24,
        y: 14,
        width: 520,
        height: 36,
        text: '误区警示牌（点击热点查看）',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-my-panel-hint',
        name: '误区警示牌提示',
        x: 560,
        y: 16,
        width: 256,
        height: 30,
        text: '点击热点 · 弹出警示',
        style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false },
      }),
      ...mythSpots,
      t({
        id: 'fire-my-status',
        name: '当前误区动态文本',
        x: 24,
        y: 204,
        width: 792,
        height: 38,
        text: '当前误区：{{fire_myth_topic|点击上方热点，读一读误区警示，再和同桌说说正确做法}}',
        style: { fontSize: 18, fontWeight: 600, color: C.orange, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-my-panel', name: '误区警示牌面板', x: 960, y: 640, width: 840, height: 260 },
  );

  // 底部小贴士按钮与提示条
  const tipBtn = btn({
    id: 'fire-my-tip-btn',
    name: '误区小贴士按钮',
    x: 330,
    y: 918,
    width: 200,
    height: 46,
    label: '误区小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 23 },
  });
  wireTipButton(tipBtn, 'fire-my-tip', 'fire-audio-chime');
  const tipNode = tipPill(
    'fire-my-tip',
    '逃生误区小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：逃生牢记“三不”——不乘电梯、不跳楼、不返回取物；湿毛巾挡不住一氧化碳。',
    18,
  );

  const { prev, next } = navButtons('fire-my');
  wireNavButtons(prev, next);
  const footer = footerBrand('fire-my-footer');

  add(p, kicker, title, sub, ...flipCards, hint, footerTip, quizNode, panel, tipBtn, tipNode, footer, prev, next, num);

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-my-tip', 'fade'), act.wait(3000), act.hide('fire-my-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-home')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-challenge')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-my-tip', 'fade')]);

  // 入场节奏：标题 → 四张翻转卡 → 判断 → 警示牌 → 互动区
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  flipCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 120 : 60, duration: 720 });
  });
  animate(hint, 'fadeIn', { duration: 420 });
  animate(footerTip, 'fadeIn', { duration: 420 });
  animate(quizNode, 'zoomIn', { duration: 600 });
  animate(panel, 'riseIn', { duration: 560 });
  animate(tipBtn, 'zoomIn', { startMode: 'delay', delay: 900, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '同学们，火场中最危险的往往不是火，而是“想当然”的错误判断。请四位同学依次点击左侧四张翻转卡：第一张，起火时乘电梯下楼更快？翻面看真相——火灾时电梯可能断电、停运，电梯井还会像烟囱一样抽入浓烟，必须走疏散楼梯。第二张，湿毛巾能挡住所有毒气？真相是湿毛巾只能过滤部分烟尘、降温，挡不住一氧化碳，尽快低姿撤离才是关键。第三张，火大了就跳楼？跳楼极易伤亡，正确做法是退回房间堵门缝、泼水降温、到窗口挥舞鲜艳衣物呼救。第四张，先回去拿书包和手机？生命第一，任何财物都不值得返回火场。右上角选择题问“哪种做法是错误的”，答案是 A 乘电梯快速下楼；B 和 C 都是正确的逃生做法。右下角的“误区警示牌”请再点三个热点：湿毛巾不是护身符、跳楼不是逃生、返回取物最危险，底部“当前误区”会同步显示。点击「误区小贴士」记住“三不”——不乘电梯、不跳楼、不返回取物。',
    goal: '能识别并纠正“乘电梯”“湿毛巾万能”“跳楼逃生”“返回取物”四类常见逃生误区，明确正确的应对方式。',
    points: [
      '误区一：火灾时乘电梯——电梯可能断电、停运或抽入浓烟，必须走疏散楼梯。',
      '误区二：湿毛巾万能——湿毛巾只能过滤部分烟尘、降温，挡不住一氧化碳，要尽快低姿撤离。',
      '误区三：火大就跳楼——跳楼极易伤亡，应退回房间堵门缝、泼水降温、到窗口呼救待援。',
      '误区四：返回取物——生命第一，撤出火场后绝不返回，任何财物都可以再买。',
    ],
    question: '为什么说“湿毛巾捂口鼻”是对的，但“湿毛巾万能”是错的？',
    answer: '湿毛巾能过滤部分烟尘、降低吸入温度，值得使用；但它挡不住一氧化碳，也不能让人在浓烟中久留，所以最关键的还是尽快低姿撤离。',
    operation:
      '依次点击四张翻转卡翻面；点击右上角选择题作答；点击警示牌三个热点并观察“当前误区”动态文本；点击「误区小贴士」或悬停查看提示；按 F 全屏，按 1 返回第 8 页、按 2 进入第 10 页；点击空白处收起提示。',
    transition: '误区都纠正了，接下来是检阅成果的时刻：四道关卡连闯，看看谁能在情景闯关演练中全部通关！',
  });
  return p;
}

// ---------------------------------------------------------------- 10 情景闯关演练
function buildChallengePage(): Page {
  const p = page(
    'fire-page-challenge',
    '情景闯关演练',
    { type: 'gradient', color: '#15171C', color2: '#29242A', angle: 150 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层：通关彩带特效（初始隐藏，通关时由 show 动作触发）
  const confetti = effect({
    id: 'fire-ch-confetti',
    name: '通关彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.red, C.greenBright, C.yellow, C.onDark],
    count: 80,
    speed: 1,
    size: 1.1,
    loop: false,
    autoPlay: false,
  });
  confetti.visible = false;

  const kicker = pageKicker('fire-ch-kicker', '09 / 情景闯关演练 · FINAL CHALLENGE', C.orange);
  const title = pageTitle('fire-ch-title', '情景闯关演练：火场中的关键抉择与逃生顺序', C.onDark, 1060, 44);
  const sub = pageSub('fire-ch-sub', '四道关卡连闯：判断、填空、排序、配对；全部完成后点「标记四关完成」并提交闯关，看看能否通关。', C.onDarkSoft, 1040);
  const num = pageNum('fire-ch-num', '10 / 11', C.onDarkMuted);

  // 顶部：完成标记按钮、提交闯关按钮与提示条
  const toggleBtn = btn({
    id: 'fire-ch-toggle',
    name: '标记四关完成按钮',
    x: 1200,
    y: 76,
    width: 270,
    height: 54,
    label: '标记四关完成',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.orange,
      fontSize: 20,
      fontWeight: 700,
      radius: 27,
      borderColor: C.orange,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  const toggleClip = pressClip(toggleBtn);
  interact(toggleBtn, 'click', [
    act.toggleVar('fire_challenge_done'),
    act.hide('fire-ch-hint', 'fade'),
    act.toggle('fire-ch-done-note', 'fade'),
    act.audio('fire-audio-click', false),
  ]);
  interact(toggleBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  bindPress(toggleBtn, toggleClip);

  const submitBtn = btn({
    id: 'fire-ch-submit',
    name: '提交闯关按钮',
    x: 1490,
    y: 76,
    width: 280,
    height: 54,
    label: '提交闯关',
    icon: 'flag',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.orange,
      hoverBackground: '#FFA84A',
      textColor: '#231400',
      fontSize: 22,
      fontWeight: 800,
      radius: 27,
      borderColor: C.orange,
      borderWidth: 0,
      paddingX: 22,
    },
  });
  const submitClip = pressClip(submitBtn);
  interact(submitBtn, 'click', [
    act.hide('fire-ch-pass', 'fade'),
    act.hide('fire-ch-retry', 'fade'),
    act.wait(300),
    act.branch(
      when('fire_challenge_done', 'truthy', ''),
      [
        act.show('fire-ch-pass', 'rise'),
        act.show('fire-ch-confetti', 'none'),
        act.audio('fire-audio-success', false),
      ],
      [
        act.hide('fire-ch-confetti', 'none'),
        act.show('fire-ch-retry', 'rise'),
        act.audio('fire-audio-alert', false),
      ],
    ),
  ]);
  interact(submitBtn, 'hoverEnter', [act.show('fire-ch-hint', 'fade')]);
  interact(submitBtn, 'hoverLeave', [act.hide('fire-ch-hint', 'fade')]);
  interact(submitBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(submitBtn, submitClip);

  const hintPill = tipPill(
    'fire-ch-hint',
    '闯关操作提示',
    1200,
    138,
    580,
    36,
    '操作提示：完成四关后点「标记四关完成」，再点击「提交闯关」查看结果。',
    16,
  );
  const doneNote = tipPill(
    'fire-ch-done-note',
    '四关完成标记提示',
    1200,
    138,
    580,
    36,
    '已标记：四关全部完成，点击「提交闯关」领取通关结果吧！',
    16,
  );
  doneNote.background = { type: 'solid', color: '#3A2A12', color2: '#3A2A12', angle: 0, opacity: 1 };
  doneNote.style.color = '#FFE0A8';

  // 第一行：两道情景判断
  const quiz1 = quiz({
    id: 'fire-ch-quiz1',
    name: '关卡一 · 开门前判断',
    x: 120,
    y: 184,
    width: 820,
    height: 400,
    prefix: '',
    question: '楼道里已经充满浓烟，你正准备开门逃生，首先应该怎么做？',
    options: [
      { id: 'fire-ch-q1-a', text: '立即打开房门冲出去', correct: false },
      { id: 'fire-ch-q1-b', text: '用手背试探门把手温度，再决定是否开门', correct: true },
      { id: 'fire-ch-q1-c', text: '打开窗户大声呼救后坐电梯下楼', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_challenge_quiz1',
    explanation: '先用手背轻触门把手：烫手说明门外火势大，不能开门，应退回房间封堵门缝、泼水降温并呼救。',
    correctText: '答对了！先判门温，再决定开门还是固守。',
    wrongText: '再想想：门外的温度和浓烟情况还不知道，能直接开门吗？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });
  const quiz2 = quiz({
    id: 'fire-ch-quiz2',
    name: '关卡二 · 灭火器对准哪里',
    x: 980,
    y: 184,
    width: 820,
    height: 400,
    prefix: '',
    question: '使用干粉灭火器扑救初起火灾时，喷射应该对准哪里？',
    options: [
      { id: 'fire-ch-q2-a', text: '火焰的上方', correct: false },
      { id: 'fire-ch-q2-b', text: '火焰的根部', correct: true },
      { id: 'fire-ch-q2-c', text: '冒烟最浓的地方', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_challenge_quiz2',
    explanation: '对准火焰根部左右扫射、由近及远，才能切断燃烧；站在上风口，保持 3~5 米距离。',
    correctText: '答对了！火焰根部才是燃烧的“要害”。',
    wrongText: '再想想：火焰的根部还是上方才是燃烧的核心？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 第二行：填空 + 排序 + 配对
  const fillNode = fillBlank({
    id: 'fire-ch-fill',
    name: '关卡三 · 火场第一课填空',
    x: 120,
    y: 600,
    width: 540,
    height: 300,
    prefix: '',
    question: '补全火场第一课的两个关键空：',
    blanks: [
      { id: 'fire-ch-blank-1', label: '① 火警电话：______', placeholder: '三位数字', answers: ['119'], width: 150 },
      { id: 'fire-ch-blank-2', label: '② 先报警呼救，再迅速 ______', placeholder: '两个字', answers: ['撤离', '逃生', '疏散'], width: 150 },
    ],
    explanation: '',
    correctText: '答对了！先报警、再撤离，生命第一。',
    wrongText: '再检查：火警电话是 119，报警后要迅速撤离。',
    variableName: 'fire_challenge_fill',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#FBF6EF',
      inputBorder: '#D9C9B2',
      focusColor: C.orange,
      accent: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 19,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });
  const sortNode = sortable({
    id: 'fire-ch-sort',
    name: '关卡四 · 火场逃生顺序排序',
    x: 690,
    y: 600,
    width: 560,
    height: 300,
    prompt: '拖拽排序：火场逃生正确顺序',
    items: [
      { id: 'fire-ch-sort-1', text: '试探门把手温度，判断能否开门' },
      { id: 'fire-ch-sort-2', text: '湿毛巾捂口鼻，弯腰低姿前行' },
      { id: 'fire-ch-sort-3', text: '沿疏散楼梯下楼，不乘电梯' },
      { id: 'fire-ch-sort-4', text: '到操场集合，清点并报告人数' },
    ],
    correctOrder: ['fire-ch-sort-1', 'fire-ch-sort-2', 'fire-ch-sort-3', 'fire-ch-sort-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fire_challenge_sort',
    explanation: '',
    correctText: '排序正确！判断 → 低姿 → 下楼 → 集合。',
    wrongText: '顺序还不对：先判断门温，再低姿撤离、走楼梯下楼，最后到操场集合清点。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: C.rule,
      itemTextColor: C.ink,
      activeBg: C.orangePale,
      activeBorder: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.orange,
      fontSize: 16,
      radius: 14,
    },
    shadow: cardShadow,
  });
  const matchNode = matching({
    id: 'fire-ch-match',
    name: '关卡五 · 场景与正确做法配对',
    x: 1280,
    y: 600,
    width: 520,
    height: 300,
    prompt: '连线配对：场景与正确做法',
    leftTitle: '场景',
    rightTitle: '正确做法',
    pairs: [
      { id: 'fire-ch-pair-1', left: '油锅起火', right: '关火并盖上锅盖，隔绝空气' },
      { id: 'fire-ch-pair-2', left: '电器着火', right: '先切断电源，再用干粉灭火器' },
      { id: 'fire-ch-pair-3', left: '身上着火', right: '就地打滚或用厚重衣物压灭' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fire_challenge_match',
    explanation: '',
    correctText: '配对正确！不同火情要用不同办法。',
    wrongText: '有配对不正确：油锅盖锅盖、电器先断电、身上着火就地打滚。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.orangePale,
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.orangeDeep,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 底部：通关 / 待完成结果条
  const passBanner = group(
    [
      shape('roundRect', {
        id: 'fire-ch-pass-bg',
        name: '通关结果条底板',
        x: 0,
        y: 0,
        width: 920,
        height: 54,
        radius: 27,
        fill: { type: 'solid', color: '#124A2E' },
        stroke: { color: C.greenBright, width: 2 },
      }),
      icon({ id: 'fire-ch-pass-icon', name: '通关图标', x: 14, y: 11, width: 32, height: 32, icon: 'trophy', color: C.greenBright, strokeWidth: 2.2 }),
      t({
        id: 'fire-ch-pass-text',
        name: '通关结果文本',
        x: 56,
        y: 8,
        width: 850,
        height: 38,
        text: '通关成功！报警、灭火、逃生、互助四关全过，安全技能已全部解锁，掌声送给自己！',
        style: { fontSize: 20, fontWeight: 700, color: '#E6FBEF', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-ch-pass', name: '闯关结果 · 通关成功', x: 500, y: 918, width: 920, height: 54, visible: false },
  );
  const retryBanner = group(
    [
      shape('roundRect', {
        id: 'fire-ch-retry-bg',
        name: '待完成结果条底板',
        x: 0,
        y: 0,
        width: 920,
        height: 54,
        radius: 27,
        fill: { type: 'solid', color: '#4A2A10' },
        stroke: { color: C.orange, width: 2 },
      }),
      icon({ id: 'fire-ch-retry-icon', name: '待完成图标', x: 14, y: 11, width: 32, height: 32, icon: 'info', color: C.orange, strokeWidth: 2.2 }),
      t({
        id: 'fire-ch-retry-text',
        name: '待完成结果文本',
        x: 56,
        y: 8,
        width: 850,
        height: 38,
        text: '还差一步：完成四关后点击「标记四关完成」，再点「提交闯关」；未标记时不会通关哦。',
        style: { fontSize: 20, fontWeight: 700, color: '#FFE9C9', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-ch-retry', name: '闯关结果 · 尚待完成', x: 500, y: 918, width: 920, height: 54, visible: false },
  );

  const { prev, next } = navButtons('fire-ch');
  wireNavButtons(prev, next);
  prev.style.background = C.night3;
  prev.style.hoverBackground = '#333A44';
  prev.style.textColor = C.onDark;
  prev.style.borderColor = C.nightLine;
  next.style.background = C.orange;
  next.style.hoverBackground = '#FFA84A';
  next.style.textColor = '#231400';
  next.style.borderColor = C.orange;
  const footer = footerBrand('fire-ch-footer', C.onDarkMuted);

  add(
    p,
    confetti,
    kicker,
    title,
    sub,
    toggleBtn,
    submitBtn,
    hintPill,
    doneNote,
    quiz1,
    quiz2,
    fillNode,
    sortNode,
    matchNode,
    passBanner,
    retryBanner,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动提示；F 全屏；1 / 2 跳页；点击空白重置结果与提示显隐
  interact(p, 'pageEnter', [act.wait(600), act.show('fire-ch-hint', 'fade'), act.wait(3400), act.hide('fire-ch-hint', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-myths')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-summary')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-ch-hint', 'fade'), act.hide('fire-ch-done-note', 'fade')]);

  // 入场节奏：标题 → 按钮 → 两道判断 → 填空 / 排序 / 配对
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(toggleBtn, 'zoomIn', { startMode: 'withPrev', delay: 260, duration: 520 });
  animate(submitBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 520 });
  animate(quiz1, 'zoomIn', { duration: 600 });
  animate(quiz2, 'slideInRight', { duration: 600 });
  animate(fillNode, 'riseIn', { duration: 560 });
  animate(sortNode, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(matchNode, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 5,
    script:
      '同学们，到了检验成果的时刻——情景闯关演练！这一页有四个关卡，请大家独立完成，再同桌互查。第一关判断题：楼道里已经充满浓烟，你正准备开门逃生，首先应该怎么做？正确答案是 B——用手背试探门把手温度，再决定是否开门；烫手就退回房间固守待援，不烫也要先开一条门缝观察。第二关判断题：使用干粉灭火器扑救初起火灾时，喷射应该对准哪里？正确答案是 B——火焰的根部，站在上风口左右扫射。第三关填空题：火警电话是 119，发现火情要先报警呼救，再迅速撤离。第四关排序题：试探门把手温度判断能否开门 → 湿毛巾捂口鼻弯腰低姿 → 沿疏散楼梯下楼不乘电梯 → 到操场集合清点并报告人数。第五关连线配对：油锅起火关火并盖上锅盖，电器着火先切断电源再用干粉灭火器，身上着火就地打滚或用厚重衣物压灭。全部完成后，请一位同学点击顶部「标记四关完成」，再点击「提交闯关」：通关会弹出彩带并播放通关音，没有标记完成则会提示再检查。按 F 全屏，按 1 返回误区辨析，按 2 进入课堂小结。',
    goal: '综合运用报警、灭火器、逃生与家庭消防知识完成四类关卡，能根据门温与烟雾情况做出正确判断，并理解不同火情的处置方法。',
    points: [
      '开门逃生先判门温：用手背试探门把手，烫手不能开门，应退回房间封堵门缝、泼水降温并呼救。',
      '干粉灭火器喷射要对准火焰根部，站在上风口左右扫射，由近及远。',
      '报警电话 119；正确顺序：判断 → 湿毛巾捂口鼻低姿撤离 → 走疏散楼梯不乘电梯 → 操场集合清点。',
      '不同火情不同处置：油锅起火盖锅盖隔绝空气；电器着火先断电；身上着火就地打滚或用厚重衣物压灭。',
    ],
    question: '四关闯下来，你觉得最容易做错的是哪一关？为什么？',
    answer: '开放回答。例如“开门前不摸门把手直接冲出去”很常见，因为紧张时会凭本能行动，必须练成先判门温的习惯。',
    operation:
      '完成两道判断题、填空题、排序题与连线配对；点击「标记四关完成」切换完成标记；点击「提交闯关」查看条件分支反馈：已标记显示通关结果并播放彩带特效，未标记显示待完成提示；悬停「提交闯关」可看操作提示；按 F 全屏，按 1 返回第 9 页、按 2 进入第 11 页；点击空白处收起提示。',
    transition: '祝贺通关的同学！最后，我们一起回顾今天的四个关键词，并郑重做出自己的安全承诺。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 课堂小结与安全承诺
function buildSummaryPage(): Page {
  const p = page(
    'fire-page-summary',
    '课堂小结与安全承诺',
    { type: 'gradient', color: '#101216', color2: '#272B33', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层：星光粒子特效
  const sparkles = effect({
    id: 'fire-sm-sparkles',
    name: '星光粒子特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.orange, C.yellow, C.onDark],
    count: 26,
    speed: 0.6,
    size: 0.95,
    loop: true,
    autoPlay: true,
  });

  const kicker = pageKicker('fire-sm-kicker', '10 / 课堂小结与安全承诺 · SUMMARY & PLEDGE', C.orange);
  const title = pageTitle('fire-sm-title', '课堂小结：把安全记在心里，把本领落在行动里', C.onDark, 1300, 44);
  const sub = pageSub('fire-sm-sub', '回顾四个关键词：识隐患、会报警、能逃生、不盲从；做出你的安全承诺，把今天学到的本领带回家。', C.onDarkSoft, 1200);
  const num = pageNum('fire-sm-num', '11 / 11', C.onDarkMuted);

  // 左侧：四张课堂小结卡（2×2）
  const summarySpecs = [
    { id: 'fire-sm-card-hazard', icon: 'search', accent: C.orange, tint: '#3A2A12', title: '识隐患', body: '查插座、清通道、远明火，隐患早发现、早报告；发现险情先报告老师，再远离现场。' },
    { id: 'fire-sm-card-report', icon: 'bell', accent: C.red, tint: '#3A1A18', title: '会报警', body: '119 说清地点、火情、被困与联系方式；报警后不先挂电话，并派人到路口引导消防车。' },
    { id: 'fire-sm-card-escape', icon: 'arrowUpRight', accent: C.greenBright, tint: '#163527', title: '能逃生', body: '湿毛巾、低姿势、走楼梯、到操场集合；先判门温，浓烟封路时退回房间固守待援。' },
    { id: 'fire-sm-card-myth', icon: 'target', accent: C.yellow, tint: '#3A2F12', title: '不盲从', body: '不乘电梯、不跳楼、不贪财物、不返回火场；湿毛巾挡不住一氧化碳，尽快撤离最关键。' },
  ] as const;
  const summaryCards = summarySpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '小结卡片底板',
          x: 0,
          y: 0,
          width: 380,
          height: 146,
          radius: 22,
          fill: { type: 'solid', color: C.night2 },
          stroke: { color: C.nightLine, width: 1.5 },
        }),
        icon({
          id: `${spec.id}-icon`,
          name: `${spec.title}图标`,
          x: 18,
          y: 20,
          width: 46,
          height: 46,
          icon: spec.icon,
          color: spec.accent,
          strokeWidth: 2.1,
          background: { type: 'solid', color: spec.tint },
          radius: 14,
        }),
        t({
          id: `${spec.id}-title`,
          name: `小结标题 · ${spec.title}`,
          x: 78,
          y: 12,
          width: 286,
          height: 38,
          text: spec.title,
          style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${spec.id}-body`,
          name: `小结正文 · ${spec.title}`,
          x: 78,
          y: 52,
          width: 286,
          height: 86,
          text: spec.body,
          style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
        }),
      ],
      {
        id: spec.id,
        name: `课堂小结 · ${spec.title}`,
        x: 120 + (index % 2) * 400,
        y: 184 + Math.floor(index / 2) * 160,
        width: 380,
        height: 146,
      },
    ),
  );
  summaryCards.forEach((card) => hoverLift(card));

  // 左中：安全承诺卡片（动态承诺状态）
  const pledgeCard = group(
    [
      shape('roundRect', {
        id: 'fire-sm-pledge-card-bg',
        name: '安全承诺卡底板',
        x: 0,
        y: 0,
        width: 780,
        height: 150,
        radius: 24,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: 'fire-sm-pledge-icon',
        name: '安全承诺图标',
        x: 20,
        y: 20,
        width: 46,
        height: 46,
        icon: 'shield',
        color: C.greenBright,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#163527' },
        radius: 14,
      }),
      t({
        id: 'fire-sm-pledge-title',
        name: '安全承诺卡标题',
        x: 80,
        y: 14,
        width: 420,
        height: 36,
        text: '我的安全承诺 · 做家庭小消防员',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-sm-pledge-state',
        name: '承诺状态动态文本',
        x: 80,
        y: 50,
        width: 520,
        height: 34,
        text: '承诺状态：{{fire_pledge}}',
        style: { fontSize: 20, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-sm-pledge-note',
        name: '安全承诺说明',
        x: 80,
        y: 88,
        width: 676,
        height: 52,
        text: '点击下方按钮，郑重做出你的安全承诺：遇到火情，先报警、先撤离、不慌张；把今天学到的消防知识讲给家人听，也从现在做起，做校园和家庭的小小消防宣传员。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'fire-sm-pledge-card', name: '我的安全承诺卡片', x: 120, y: 506, width: 780, height: 150 },
  );

  // 左下：已承诺反馈卡（初始隐藏）
  const pledgedCard = group(
    [
      shape('roundRect', {
        id: 'fire-sm-pledged-bg',
        name: '承诺已记录底板',
        x: 0,
        y: 0,
        width: 780,
        height: 100,
        radius: 22,
        fill: { type: 'solid', color: '#123D26' },
        stroke: { color: C.greenBright, width: 2 },
      }),
      icon({
        id: 'fire-sm-pledged-icon',
        name: '承诺已记录图标',
        x: 18,
        y: 26,
        width: 44,
        height: 44,
        icon: 'check',
        color: C.greenBright,
        strokeWidth: 2.4,
        background: { type: 'solid', color: '#0E2F1D' },
        radius: 13,
      }),
      t({
        id: 'fire-sm-pledged-title',
        name: '承诺已记录标题',
        x: 76,
        y: 10,
        width: 680,
        height: 32,
        text: '承诺已记录：安全第一，从我做起！',
        style: { fontSize: 21, fontWeight: 800, color: '#D9FBE8', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-sm-pledged-body',
        name: '承诺已记录正文',
        x: 76,
        y: 44,
        width: 684,
        height: 50,
        text: '遇到火情先报警、先撤离、不慌张；把今天学到的消防知识讲给家人听，和家人一起查隐患、画路线、约集合。',
        style: { fontSize: 16, fontWeight: 500, color: '#A9E6C4', lineHeight: 1.45, wrap: true },
      }),
    ],
    { id: 'fire-sm-pledged', name: '安全承诺 · 已记录', x: 120, y: 666, width: 780, height: 100, visible: false },
  );

  // 左下按钮组：承诺 / 回到封面 / 重新演练 / 全屏 / 重置本页
  const pledgeBtn = btn({
    id: 'fire-sm-pledge',
    name: '安全承诺按钮',
    x: 120,
    y: 786,
    width: 280,
    height: 64,
    label: '我承诺：安全第一',
    icon: 'shield',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.orange,
      hoverBackground: '#FFA84A',
      textColor: '#231400',
      fontSize: 23,
      fontWeight: 800,
      radius: 32,
      borderColor: C.orange,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  const pledgeClip = pressClip(pledgeBtn);
  interact(pledgeBtn, 'click', [
    act.setVar('fire_pledge', '已承诺'),
    act.hide('fire-sm-banner', 'fade'),
    act.show('fire-sm-pledged', 'pop'),
    act.audio('fire-audio-success', false),
  ]);
  interact(pledgeBtn, 'hoverEnter', [act.show('fire-sm-banner', 'fade')]);
  interact(pledgeBtn, 'hoverLeave', [act.hide('fire-sm-banner', 'fade')]);
  interact(pledgeBtn, 'doubleClick', [act.audio('fire-audio-gong', false)]);
  bindPress(pledgeBtn, pledgeClip);

  const coverBtn = btn({
    id: 'fire-sm-cover',
    name: '回到封面按钮',
    x: 416,
    y: 792,
    width: 160,
    height: 56,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.onDark,
      fontSize: 18,
      fontWeight: 700,
      radius: 28,
      borderColor: C.orange,
      borderWidth: 2,
      paddingX: 12,
    },
  });
  interact(coverBtn, 'click', [act.goto('fire-page-cover')]);
  interact(coverBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(coverBtn, pressClip(coverBtn));

  const restartBtn = btn({
    id: 'fire-sm-restart',
    name: '重新演练按钮',
    x: 592,
    y: 792,
    width: 160,
    height: 56,
    label: '重新演练',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.greenBright,
      fontSize: 18,
      fontWeight: 700,
      radius: 28,
      borderColor: C.green,
      borderWidth: 2,
      paddingX: 12,
    },
  });
  interact(restartBtn, 'click', [act.restart()]);
  bindPress(restartBtn, pressClip(restartBtn));

  const fullBtn = btn({
    id: 'fire-sm-full',
    name: '小结全屏按钮',
    x: 768,
    y: 792,
    width: 132,
    height: 56,
    label: '全屏',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.night3,
      hoverBackground: '#333A44',
      textColor: C.onDark,
      fontSize: 18,
      fontWeight: 700,
      radius: 28,
      borderColor: C.nightLine,
      borderWidth: 2,
      paddingX: 12,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('fire-audio-chime', false)]);
  bindPress(fullBtn, pressClip(fullBtn));

  const resetBtn = btn({
    id: 'fire-sm-reset',
    name: '重置本页按钮',
    x: 120,
    y: 866,
    width: 210,
    height: 48,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: 'transparent',
      hoverBackground: C.night3,
      textColor: C.onDarkSoft,
      fontSize: 17,
      fontWeight: 600,
      radius: 24,
      borderColor: C.nightLine,
      borderWidth: 2,
      paddingX: 14,
    },
  });
  const resetClip = pressClip(resetBtn);
  interact(resetBtn, 'click', [
    act.resetPage(),
    act.hide('fire-sm-pledged', 'fade'),
    act.hide('fire-sm-banner', 'fade'),
    act.setVar('fire_pledge', '未承诺'),
    act.setVar('fire_summary_quiz', ''),
    act.audio('fire-audio-click', false),
  ]);
  bindPress(resetBtn, resetClip);

  // 右侧：课堂投票判断与课后延伸任务
  const quizNode = quiz({
    id: 'fire-sm-quiz',
    name: '课堂投票 · 最后一题',
    x: 940,
    y: 184,
    width: 860,
    height: 440,
    prefix: '课堂投票 · 最后一题',
    question: '遇到火灾时，你会做的第一件事是？',
    options: [
      { id: 'fire-sm-opt-a', text: '大声呼喊并立即拨打 119，再迅速撤离', correct: true },
      { id: 'fire-sm-opt-b', text: '先回教室拿书包和手机', correct: false },
      { id: 'fire-sm-opt-c', text: '乘电梯下楼最快', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_summary_quiz',
    explanation: '',
    correctText: '回答正确！先报警、再撤离，生命第一。',
    wrongText: '再想想：火灾时应该先保证安全，还是先拿东西、坐电梯？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#FBF6EF',
      optionHoverBg: '#F6EAD9',
      accent: C.orange,
      correctColor: C.green,
      wrongColor: C.redDeep,
      fontSize: 20,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const homeworkCard = group(
    [
      shape('roundRect', {
        id: 'fire-sm-homework-bg',
        name: '课后延伸卡片底板',
        x: 0,
        y: 0,
        width: 860,
        height: 264,
        radius: 24,
        fill: { type: 'solid', color: C.night2 },
        stroke: { color: C.nightLine, width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: 'fire-sm-homework-icon',
        name: '课后延伸图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'book',
        color: C.orange,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#3A2A12' },
        radius: 14,
      }),
      t({
        id: 'fire-sm-homework-title',
        name: '课后延伸标题',
        x: 86,
        y: 18,
        width: 620,
        height: 38,
        text: '课后延伸：家庭消防小任务（和爸妈一起完成）',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      icon({ id: 'fire-sm-task1-icon', name: '任务一图标', x: 24, y: 84, width: 28, height: 28, icon: 'home', color: C.greenBright, strokeWidth: 2.2 }),
      t({
        id: 'fire-sm-task1',
        name: '任务一文本',
        x: 64,
        y: 80,
        width: 764,
        height: 36,
        text: '① 和爸爸妈妈一起完成家庭消防检查清单，逐项打勾并签上名字。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      icon({ id: 'fire-sm-task2-icon', name: '任务二图标', x: 24, y: 128, width: 28, height: 28, icon: 'edit', color: C.orange, strokeWidth: 2.2 }),
      t({
        id: 'fire-sm-task2',
        name: '任务二文本',
        x: 64,
        y: 124,
        width: 764,
        height: 36,
        text: '② 画出家庭逃生路线图，标出安全出口，并约定小区集合地点。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      icon({ id: 'fire-sm-task3-icon', name: '任务三图标', x: 24, y: 172, width: 28, height: 28, icon: 'users', color: C.yellow, strokeWidth: 2.2 }),
      t({
        id: 'fire-sm-task3',
        name: '任务三文本',
        x: 64,
        y: 168,
        width: 764,
        height: 36,
        text: '③ 把“提、拔、握、压、扫”五字诀教给家人，来一次家庭逃生小演练。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'fire-sm-task-note',
        name: '课后任务说明',
        x: 64,
        y: 214,
        width: 772,
        height: 34,
        text: '下节课前和同桌分享你的家庭消防计划，说说家里的集合地点，看看谁家做得最细致。',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'fire-sm-homework', name: '课后延伸任务卡', x: 940, y: 636, width: 860, height: 264 },
  );

  const banner = tipPill(
    'fire-sm-banner',
    '小结页操作小贴士',
    TIP_X,
    TIP_Y,
    TIP_W,
    TIP_H,
    '小贴士：点击「我承诺：安全第一」记录承诺；按 F 全屏，按 1 回到封面。',
    18,
  );

  const footer = footerBrand('fire-sm-footer', C.onDarkMuted);

  add(
    p,
    sparkles,
    kicker,
    title,
    sub,
    ...summaryCards,
    pledgeCard,
    pledgedCard,
    pledgeBtn,
    coverBtn,
    restartBtn,
    fullBtn,
    resetBtn,
    quizNode,
    homeworkCard,
    banner,
    footer,
    num,
  );

  // 页面级编排：进入后自动展示小贴士；F 全屏、1 / 2 跳页；点击空白重置提示与承诺卡的显隐
  interact(p, 'pageEnter', [act.wait(500), act.show('fire-sm-banner', 'fade'), act.wait(3400), act.hide('fire-sm-banner', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fire-page-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fire-page-challenge')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fire-sm-banner', 'fade'), act.hide('fire-sm-pledged', 'fade')]);

  // 入场节奏：标题 → 四张小结卡 → 承诺卡 → 投票题 → 课后任务 → 按钮组
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  summaryCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 140 : 60, duration: 560 });
  });
  animate(pledgeCard, 'riseIn', { duration: 560 });
  animate(quizNode, 'zoomIn', { duration: 600 });
  animate(homeworkCard, 'riseIn', { duration: 560 });
  animate(pledgeBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(coverBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 440 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 440 });
  animate(fullBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 440 });
  animate(resetBtn, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '同学们，今天的《火场逃生：校园消防安全情景课》接近尾声。先一起回顾四个关键词：识隐患——查插座、清通道、远明火；会报警——119 说清地点、火情、被困与联系方式；能逃生——湿毛巾、低姿势、走楼梯、到操场集合；不盲从——不乘电梯、不跳楼、不贪财物、不返回火场。请同学们看右侧的“课堂投票”最后一题：遇到火灾时，你会做的第一件事是什么？答案是 A——大声呼喊并立即拨打 119，再迅速撤离；先拿书包或乘电梯都是错误的。接着请全体同学起立，点击「我承诺：安全第一」，看到“承诺状态”变为“已承诺”，并出现绿色的承诺已记录卡片，代表你郑重许下安全承诺；也可以点击「重置本页」重新开始。课后请完成三项家庭消防小任务：和家人一起完成检查清单、画出家庭逃生路线图并约定集合地点、把五字诀教给家人。最后，老师想说：希望大家永远用不到今天学的逃生技能，但一旦遇到危险，请记得——先报警、先撤离、不慌张。',
    goal: '回顾本课四个关键词与核心技能，完成安全承诺与课堂投票，并把消防知识延伸到家庭，形成“识隐患、会报警、能逃生、不盲从”的安全意识。',
    points: [
      '四个关键词：识隐患、会报警、能逃生、不盲从。',
      '火场第一课：遇到火情先大声呼喊并拨打 119，再迅速撤离，不拿财物、不乘电梯。',
      '安全承诺：把今天学到的知识讲给家人听，并和家人一起完成家庭消防检查清单与逃生路线图。',
      '希望技能永远用不上，但关键时刻能想起“先报警、先撤离、不慌张”。',
    ],
    question: '今天这节课，你准备把哪一个消防本领教给家人？为什么选它？',
    answer: '开放回答。例如“灭火器五字诀”，因为家里厨房和客厅都可能有初起小火；或“家庭逃生路线”，因为全家需要约定集合地点。',
    operation:
      '点击「我承诺：安全第一」查看承诺状态变化与承诺已记录卡片；点击「回到封面」使用 gotoPage page 返回第 1 页；点击「重新演练」使用 restart 重新开始；点击「全屏」进入全屏；点击「重置本页」重置本页显隐与承诺状态；完成课堂投票判断；点击空白处收起提示；按 F 全屏、按 1 回到封面、按 2 返回第 10 页。',
    transition: '今天的班会课到此结束。请把安全记在心里、落在行动里，也把这份安全带回每一个家。下课！',
  });
  return p;
}

// ---------------------------------------------------------------- 项目导出
/** 创建“火场逃生：校园消防安全情景课”互动课件模板项目（11 页，1920×1080） */
export function createFireSafetyTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildDangerPage(),
    buildHazardsPage(),
    buildReportPage(),
    buildExtinguisherPage(),
    buildEscapePage(),
    buildDrillPage(),
    buildHomePage(),
    buildMythsPage(),
    buildChallengePage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '火场逃生：校园消防安全情景课',
    description:
      '面向中小学安全教育主题班会的互动课件：从火灾危害与隐患搜查、正确报警 119、灭火器五字诀、逃生姿势与路线、校园疏散演练、家庭消防计划、常见误区辨析，到情景闯关与安全承诺，11 页把消防安全知识讲清、练熟、记牢。',
    templateId: 'fire-safety',
    pages,
    assets: buildAssets(),
    variables: vars(
      ['fire_danger_topic', ''],
      ['fire_hazard_found', '0'],
      ['fire_hazard_quiz', ''],
      ['fire_hazard_match', ''],
      ['fire_report_fill', ''],
      ['fire_report_sort', ''],
      ['fire_report_quiz', ''],
      ['fire_ext_step', '0'],
      ['fire_ext_part', ''],
      ['fire_ext_sort', ''],
      ['fire_smoke', '50'],
      ['fire_door', ''],
      ['fire_escape_spot', ''],
      ['fire_drill_person', '0'],
      ['fire_drill_quiz', ''],
      ['fire_drill_sort', ''],
      ['fire_home_fill', ''],
      ['fire_home_match', ''],
      ['fire_home_spot', ''],
      ['fire_myth_topic', ''],
      ['fire_myth_quiz', ''],
      ['fire_challenge_quiz1', ''],
      ['fire_challenge_quiz2', ''],
      ['fire_challenge_fill', ''],
      ['fire_challenge_sort', ''],
      ['fire_challenge_match', ''],
      ['fire_challenge_done', 'false'],
      ['fire_pledge', '未承诺'],
      ['fire_summary_quiz', ''],
    ),
  });

  // 游戏化后处理：火场逃生黄金 90 秒玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'contrast',
    badges: [
      badge('badge-fire-guard', '安全小卫士', '连续 2 题首次作答正确', 'shield', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-fire-hazard', '隐患排雷', '4 题以上首答正确率 80%', 'search', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 4 }),
      badge('badge-fire-report', '报警达人', '3 题无提示全对', 'bell', { kind: 'noHintPerfect', minQuestions: 3 }),
      badge('badge-fire-ext', '灭火能手', '累计表现分达到 600', 'fire', { kind: 'scoreAtLeast', points: 600 }),
      badge('badge-fire-combo', '连击达人', '达成 3 连击', 'zap', { kind: 'comboPeak', count: 3 }),
      badge('badge-fire-escape', '逃生高手', '经验等级达到 Lv.2', 'target', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-fire-master', '消防达人', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-fire-1', '识险', 'fire-page-hazards'),
      pathNode('lp-fire-2', '报警', 'fire-page-report'),
      pathNode('lp-fire-3', '控火', 'fire-page-extinguisher'),
      pathNode('lp-fire-4', '脱险', 'fire-page-escape'),
      pathNode('lp-fire-5', '防火', 'fire-page-home'),
      pathNode('lp-fire-6', '情景闯关', 'fire-page-challenge'),
      pathNode('lp-fire-7', '课堂小结', 'fire-page-summary'),
    ],
    chapters: {
      'fire-page-hazards': { index: '01', total: '05', title: '识险', subtitle: '火源隐患大搜查' },
      'fire-page-report': { index: '02', total: '05', title: '报警', subtitle: '119 四要素' },
      'fire-page-extinguisher': { index: '03', total: '05', title: '控火', subtitle: '灭火器使用' },
      'fire-page-escape': { index: '04', total: '05', title: '脱险疏散', subtitle: '逃生姿势与 90 秒演练' },
      'fire-page-challenge': { index: '05', total: '05', title: '情景闯关', subtitle: '四关连闯检验成果' },
    },
    transitions: {
      'fire-page-danger': 'slideLeft',
      'fire-page-drill': 'cube',
      'fire-page-home': 'blinds',
      'fire-page-myths': 'flip',
    },
    goalCard: {
      title: '目标：通关消防训练营',
      points: ['完成险情三连答', '排好灭火器四步', '情景闯关一次答对'],
      minutes: 40,
      rewardPreview: '安全小卫士徽章',
    },
    hook: { text: '火灾发生后，黄金 90 秒该做什么？', x: 160, y: 968, width: 760, height: 60, fill: '#FFD166', color: '#1B1B1B' },
  });
  return project;
}

