/**
 * 内置模板：火场逃生：校园消防安全情景课
 * 校园安全教育主题班会（教学课件 / 安全教育 · 主题班会），深炭黑烟灰底色搭配警示红、
 * 安全橙与逃生绿指示色，危机感与秩序感并存；30 页覆盖 21 类节点、全部交互事件与动作。
 *
 * 页面结构（30 页，1920×1080）：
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
 * 11 章节页 06 识器  章节任务导览、三大目标卡与热点
 * 12 消防设施巡礼   五类校园消防设施热点、三张使用禁忌翻转卡
 * 13 消防标识翻牌   六张标识翻牌计分、进度动态文本、通关横幅与彩带
 * 14 设施连线配对   设施与作用连线配对、常闭防火门随堂判断、隐患举报热线热点
 * 15 章节页 07 生活  章节任务导览、三大目标卡与热点
 * 16 厨房火患找茬   厨房场景热点找茬、60 秒倒计时、4 处隐患计数与通关清单
 * 17 电动车充电安全  诱因柱状图、充电三不要标签页、充电时长滑块与动态判定、热失控翻转卡
 * 18 119 报警接力赛  按正确顺序连点 4 步报警要素，动态话术提示、错误计数与通关彩带
 * 19 火场逃生抉择   三段分支剧情抉择、错误反馈动态文本、通关结局与彩带
 * 20 油锅起火处置   四步处置拖拽排序、油锅“三不”填空、能不能用水浇翻转卡
 * 21 火场决策伪代码 火场决策代码块预测、伪代码输出选择题、高层逃生要点热点
 * 22 章节页 08 实战  章节任务导览、三大目标卡与热点
 * 23 消防算术打地鼠 2 × 4 算式与 9 只地鼠、敲击进度动态文本、通关横幅与彩带
 * 24 火场情景快问快答 三道情景选择题、90 秒倒计时、快答小贴士
 * 25 消防器材误区   四张器材使用误区翻转卡、误区提醒热点
 * 26 疏散用时计算    各楼层疏散用时柱状图、疏散计算填空、疏散提速三招热点
 * 27 烟气蔓延数据    烟气层高度折线图、起火时长滑块与动态判定、读数选择题、烟气下压翻转卡
 * 28 安全承诺投票    四选一投票计票、得票动态文本与领先项判定、重新投票
 * 29 综合复盘闯关    四关键词标签页、综合选择题、复盘三问热点与回到情景闯关按钮
 * 30 课堂小结与安全承诺 四张小结卡、安全承诺按钮与动态承诺状态、课堂投票判断、通关按钮与空白重置
 *
 * 内嵌素材：5 张原创 SVG 图示（校园消防疏散插画、教室 / 宿舍隐患场景、校园疏散路线、家庭消防平面图、
 * 干粉灭火器构造）+ 5 段 WAV 提示音（警报、通关、点击、课堂铃、集合锣）。
 */

import type { Action, Asset, ButtonNode, Page, Project, SceneNode, ShapeNode, TextNode } from '@/shared/types';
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
    '警报拉响开场',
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
    text: '火灾中的每一秒都关乎生命。\n学会识别隐患、正确报警、科学逃生，把安全握在自己手里。\n30 页 8 大章节：识隐患、会报警、能灭火、会逃生、懂生活、练实战。',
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
    text: '本课共 30 页，大约 78 分钟 · 按 F 全屏，按 1 进入第 2 页，按 2 直达第 3 页',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const route = t({
    id: 'fire-cv-route',
    name: '封面课程路线',
    x: 160,
    y: 884,
    width: 1600,
    height: 76,
    text: '课程路线：认识火灾危害 → 火源隐患大搜查 → 正确报警 119 → 灭火器五字诀 → 逃生姿势与路线 → 校园疏散演练 → 家庭消防计划 → 常见误区辨析 → 情景闯关演练 → 消防设施与标识 → 厨房与电动车安全 → 应急实战闯关 → 课堂小结与安全承诺',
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

  const num = pageNum('fire-cv-num', '01 / 30', C.onDarkMuted);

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
      '同学们好！今天我们上一节与每个人都息息相关的安全课——《火场逃生：校园消防安全情景课》。先看右侧插画：深色夜幕下的教学楼、绿色的安全出口指示牌、地上的疏散箭头、灭火器，还有醒目的 119 火警电话。火灾离我们并不遥远，但正确的知识和动作，能在关键时刻把危险挡在门外。本课共 30 页，大约 78 分钟。这节课我们会认识火灾的危害、排查身边的隐患、学会正确报警 119、掌握灭火器“提、拔、握、压、扫”五字诀，再练一练逃生姿势、疏散路线和家庭消防计划，最后完成情景闯关、设施与标识识记、厨房与电动车安全游戏，并以课堂承诺收尾。准备好了吗？请点击「开始逃生演练」进入第 2 页；也可以按 F 键全屏，或按数字键 1 直接开始、按 2 跳到隐患搜查页。',
    goal: '用消防疏散插画营造火场情境，明确本课主题与 30 页学习路线，知道火场逃生要先报警、再科学撤离。',
    points: [
      '本课是校园安全教育主题班会，共 30 页、大约 78 分钟，围绕“识隐患、会报警、能逃生、不盲从”展开。',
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
  const num = pageNum('fire-dg-num', '02 / 30');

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
  const num = pageNum('fire-hz-num', '03 / 30');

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
  const num = pageNum('fire-rp-num', '04 / 30');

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
    correctText: '报警四要素填齐！说清地点、火情、人员与联系方式，消防员才能更快到达。',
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
  const num = pageNum('fire-ex-num', '05 / 30');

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
  const num = pageNum('fire-es-num', '06 / 30');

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
  const num = pageNum('fire-dr-num', '07 / 30');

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
  const num = pageNum('fire-hm-num', '08 / 30');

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
  const num = pageNum('fire-my-num', '09 / 30');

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
  const num = pageNum('fire-ch-num', '10 / 30', C.onDarkMuted);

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
  const num = pageNum('fire-sm-num', '30 / 30', C.onDarkMuted);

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

// ---------------------------------------------------------------- 扩充章节（第 11–29 页）：通用构建助手

/** 扩充页统一卡片底板 */
function extCard(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string = C.card,
  stroke: string = C.rule,
  radius = 24,
  shadow: typeof cardShadow = cardShadow,
): ShapeNode {
  return shape('roundRect', {
    id,
    name: `${id} 卡片底板`,
    x,
    y,
    width,
    height,
    radius,
    fill: { type: 'solid', color: fill },
    stroke: { color: stroke, width: 2 },
    shadow,
  });
}

/** 扩充页胶囊标签 */
function extChip(id: string, text: string, x: number, y: number, width: number, height: number, bg: string, color: string, fontSize = 20): TextNode {
  return t({
    id,
    name: `胶囊标签 · ${text.slice(0, 12)}`,
    x,
    y,
    width,
    height,
    text,
    style: { fontSize, fontWeight: 700, color, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: bg },
    padding: 8,
    radius: height / 2,
  });
}

/** 扩充页小标题 */
function extLabel(id: string, text: string, x: number, y: number, width: number, color: string, fontSize = 20, height = 32): TextNode {
  return t({
    id,
    name: `小标题 · ${text.slice(0, 12)}`,
    x,
    y,
    width,
    height,
    text,
    style: { fontSize, fontWeight: 700, color, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 扩充页页头（眉标 / 页码 / 主标题 / 导语 / 页脚），沿用原模板版式 */
function extHeader(
  prefix: string,
  numText: string,
  kicker: string,
  title: string,
  sub: string,
  options: { dark?: boolean; titleWidth?: number; subWidth?: number; titleSize?: number } = {},
): { kicker: TextNode; title: TextNode; sub: TextNode; num: TextNode; footer: TextNode } {
  const dark = options.dark === true;
  return {
    kicker: pageKicker(`${prefix}-kicker`, kicker, dark ? C.orange : C.redDeep),
    title: pageTitle(`${prefix}-title`, title, dark ? C.onDark : C.ink, options.titleWidth ?? 1420, options.titleSize ?? 44),
    sub: pageSub(`${prefix}-sub`, sub, dark ? C.onDarkSoft : C.body, options.subWidth ?? 1480),
    num: pageNum(`${prefix}-num`, numText, dark ? C.onDarkMuted : C.muted),
    footer: footerBrand(`${prefix}-footer`, dark ? C.onDarkMuted : C.muted),
  };
}

/** 扩充页页头入场：眉标 → 标题 → 导语同属首拍 */
function extEnterHeader(header: { kicker: TextNode; title: TextNode; sub: TextNode }): void {
  animate(header.kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(header.title, 'riseIn', { duration: 600 });
  animate(header.sub, 'fadeIn', { duration: 440 });
}

/** 扩充页底部翻页按钮：沿用统一位置，可选深色或强调色主题 */
function extNav(prefix: string, options: { dark?: boolean; nextAccent?: string; nextHover?: string; nextText?: string } = {}): { prev: ButtonNode; next: ButtonNode } {
  const { prev, next } = navButtons(prefix);
  wireNavButtons(prev, next);
  if (options.dark) {
    prev.style.background = C.night3;
    prev.style.hoverBackground = '#333A44';
    prev.style.textColor = C.onDark;
    prev.style.borderColor = C.nightLine;
  }
  if (options.nextAccent) {
    next.style.background = options.nextAccent;
    next.style.hoverBackground = options.nextHover ?? options.nextAccent;
    next.style.textColor = options.nextText ?? '#231400';
    next.style.borderColor = options.nextAccent;
  }
  return { prev, next };
}

/** 扩充页「重新开始」按钮：先把变量复位，再用 resetPage 恢复本页全部节点 */
function extResetBtn(
  prefix: string,
  resets: [string, string][],
  options: { dark?: boolean; x?: number; y?: number; width?: number; label?: string; icon?: string } = {},
): ButtonNode {
  const node = btn({
    id: `${prefix}-reset`,
    name: `${options.label ?? '重新开始'}按钮`,
    x: options.x ?? 470,
    y: options.y ?? 916,
    width: options.width ?? 190,
    height: 60,
    label: options.label ?? '重新开始',
    icon: options.icon ?? 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: options.dark ? C.night3 : '#FFFFFF',
      hoverBackground: options.dark ? '#333A44' : C.orangePale,
      textColor: options.dark ? C.orange : C.ink,
      fontSize: 20,
      fontWeight: 700,
      radius: 30,
      borderColor: options.dark ? C.orange : C.rule,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(node, 'click', [...resets.map(([name, value]) => act.setVar(name, value)), act.resetPage()]);
  bindPress(node, pressClip(node));
  return node;
}

/** 扩充页跳转按钮：绑定 gotoPage 并带按压反馈 */
function extGoBtn(
  id: string,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  pageId: string,
  bg: string = C.orange,
  hover: string = '#FFA84A',
  textColor = '#231400',
): ButtonNode {
  const node = btn({
    id,
    name: `${label}按钮`,
    x,
    y,
    width,
    height,
    label,
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: bg,
      hoverBackground: hover,
      textColor,
      fontSize: 22,
      fontWeight: 800,
      radius: Math.round(height / 2),
      borderColor: bg,
      borderWidth: 0,
      paddingX: 22,
    },
  });
  interact(node, 'click', [act.goto(pageId)]);
  bindPress(node, pressClip(node));
  return node;
}

// ---------------------------------------------------------------- 11 章节页 06 · 识器

function buildExtChapter06(): Page {
  const p = page(
    'fire-ext-ch06',
    '识器：消防设施与标识',
    { type: 'gradient', color: '#131820', color2: '#2A241C', angle: 145 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx11', '11 / 30', 'CHAPTER 06 · 识器 · EQUIPMENT & SIGNS', '识器：认识身边的消防设施与安全标识', '关键时刻能救命的，往往是我们天天路过、却没认真看过的设施和标志。', { dark: true, titleWidth: 1300 });

  const spark = effect({
    id: 'fx11-spark', name: '章节星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.orange, C.yellow, C.red, C.onDark], count: 32, speed: 0.85, size: 0.9, loop: false, autoPlay: true,
  });
  const halo = shape('ellipse', { id: 'fx11-halo', name: '章节装饰圆环', x: 1420, y: 60, width: 400, height: 400, fill: { type: 'none' }, stroke: { color: C.orange, width: 2, opacity: 0.28 } });
  const bigNum = t({
    id: 'fx11-big', name: '章节大数字 06', x: 116, y: 244, width: 560, height: 256, text: '06',
    style: { fontSize: 210, fontWeight: 800, color: C.orange, letterSpacing: 4, valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'fx11-chapter-title', name: '章节中文标题', x: 120, y: 510, width: 600, height: 88, text: '识器',
    style: { fontSize: 70, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'fx11-chapter-sub', name: '章节副标题', x: 122, y: 606, width: 600, height: 44, text: '认清设施 · 看懂标识 · 会用器材',
    style: { fontSize: 27, fontWeight: 600, color: C.orange, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'fx11-desc', name: '章节导语', x: 122, y: 664, width: 540, height: 150,
    text: '平时多看一眼，关键时刻少慌一秒：手动报警按钮按下去会发生什么？绿色奔跑的人形标志往哪走？这一章带你认一认、翻一翻、连一连。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'fx11-hot', name: '章节任务热点', x: 636, y: 286, width: 56, height: 56, label: '本章任务',
    tip: '本章三件事：① 认识 5 类校园消防设施；② 看懂 6 种安全标识；③ 把设施和用途连对线。点击右侧目标卡片下方按钮可直接进入本章第一页。',
    color: C.yellow, labelColor: C.onDark, labelPosition: 'right', pulse: true, tipWidth: 360,
  });

  const goalSpecs = [
    { id: 'fx11-goal-1', title: '认设施', desc: '手动报警按钮、室内消火栓、烟感探测器、应急照明、常闭防火门。', icon: 'search', tint: '#3B2A14', iconColor: C.yellow },
    { id: 'fx11-goal-2', title: '识标识', desc: '六张标识翻牌：看描述猜标志，记住它的含义与正确做法。', icon: 'flag', tint: '#3B1A18', iconColor: C.red },
    { id: 'fx11-goal-3', title: '会连线', desc: '把设施和用途一一配对，再用两道小题检验记忆。', icon: 'link', tint: '#16382A', iconColor: C.greenBright },
  ];
  const goalCards = goalSpecs.map((spec, index) => group([
    extCard(`${spec.id}-bg`, 0, 0, 520, 150, '#1A1F27', C.nightLine, 22, darkShadow),
    icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 24, y: 30, width: 64, height: 64, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
    t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 108, y: 20, width: 380, height: 40, text: spec.title, style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 108, y: 64, width: 386, height: 66, text: spec.desc, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
  ], { id: spec.id, name: `章节目标卡 ${index + 1}`, x: 700, y: 210 + index * 172, width: 520, height: 150 }));

  const enterBtn = extGoBtn('fx11-enter', '进入本章：消防设施巡礼', 700, 742, 360, 66, 'fire-ext-facilities');
  const { prev, next } = extNav('fx11', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  add(p, halo, header.kicker, header.num, header.title, header.sub, bigNum, chapterTitle, chapterSub, desc, ...goalCards, hot, enterBtn, prev, next, header.footer, spark);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  goalCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    hoverLift(card);
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  animate(enterBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  clickPop(hot);
  interact(hot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，前面五章我们把“怎么防、怎么报、怎么逃”练了一遍。接下来进入第六章节——识器：认识身边的消防设施与安全标识。先看左边的大号 06 和章节副标题“认清设施 · 看懂标识 · 会用器材”，再请一位同学点击黄色热点“本章任务”，看看这一章要完成的三件事。右侧三张卡片就是本章的三站：第一站认设施，认识手动报警按钮、室内消火栓、烟感探测器、应急照明灯和常闭式防火门；第二站识标识，用翻牌游戏记住 6 个救命标志；第三站会连线，把设施和用途一一配对。点「进入本章：消防设施巡礼」或右下角「下一页」开始学习；想回到情景闯关可点「上一页」。',
    goal: '明确第六章节“识器”的三项学习任务，带着问题进入消防设施与安全标识的识别与运用。',
    points: [
      '本章三站：认设施 → 识标识 → 会连线，层层递进。',
      '消防设施平时就在身边：走廊里的消火栓、天花板上的烟感探测器、楼梯间的常闭防火门。',
      '看懂标识比记住名称更重要：绿色是“生路”，红色是“禁令与器材”。',
    ],
    question: '回想一下，你在校园里见过哪些消防设施或安全标识？它们装在哪里？',
    answer: '开放回答。例如：走廊里的红色消火栓箱、楼梯口“安全出口”绿色标志、教室天花板上的烟感探测器、墙上的手动报警按钮等。',
    operation: '点击「本章任务」热点查看任务说明；点击「进入本章：消防设施巡礼」或「下一页」进入第 12 页；点击「上一页」返回第 10 页。',
    transition: '让我们先走进校园，认一认那五类关键时刻能救命的消防设施。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 消防设施巡礼

function buildExtFacilities(): Page {
  const p = page(
    'fire-ext-facilities',
    '消防设施巡礼',
    { type: 'gradient', color: '#F8F5EF', color2: '#EFE7DA', angle: 158 },
    { type: 'zoom', duration: 420, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx12', '12 / 30', '06 识器 · 消防设施巡礼 · FACILITIES', '消防设施巡礼：校园里那些“关键时刻能救命”的装置', '认一认身边的消防设施：它们平时不起眼，关键时刻却能救命。点击热点查看用途，翻一翻右侧卡片记住使用禁忌。');

  const facilitySpecs = [
    { key: 'alarm', label: '手动报警按钮', topic: '手动报警按钮', x: 56, color: C.red, desc: '发现火情立即按下\n即向控制室报警', tip: '手动火灾报警按钮：发现火情时按下按钮，报警信号会立即传到消防控制室。平时不要乱按，按下后要等待老师或消防员处置。' },
    { key: 'hydrant', label: '室内消火栓', topic: '室内消火栓', x: 256, color: C.orange, desc: '接上水带与水枪\n扑救室内初起火灾', tip: '室内消火栓：箱内有水带、水枪和阀门。发生初起火灾时连接水带、打开阀门即可出水灭火；消火栓箱前不能堆物遮挡。' },
    { key: 'detector', label: '烟感探测器', topic: '烟感探测器', x: 456, color: C.yellow, desc: '探到烟雾自动报警\n不能遮挡、不能乱拆', tip: '烟感探测器：安装在教室、走廊等处的天花板上，探测到烟雾会自动发出报警信号。它只负责“探测报警”，不会喷水。' },
    { key: 'light', label: '应急照明灯', topic: '应急照明灯', x: 656, color: C.greenBright, desc: '断电时自动亮起\n照亮疏散通道', tip: '应急照明灯与疏散指示标志：正常供电时充电，一旦断电会自动亮起，为黑暗中的人员指引疏散方向。' },
    { key: 'door', label: '常闭防火门', topic: '常闭式防火门', x: 856, color: '#8FB8FF', desc: '阻隔烟火与高温\n平时保持关闭', tip: '常闭式防火门：平时保持关闭，火灾时能阻挡烟火和高温蔓延。通行后要随手关门，绝不能用灭火器、椅子把它顶开。' },
  ];

  const spots = facilitySpecs.map((spec) => {
    const node = hotspot({
      id: `fx12-spot-${spec.key}`, name: `设施热点 · ${spec.label}`, x: spec.x, y: 76, width: 60, height: 60,
      label: spec.label, tip: spec.tip, color: spec.color, labelColor: C.onDark, labelPosition: 'right', pulse: true, tipWidth: 320,
    });
    interact(node, 'click', [act.setVar('fire_facility_topic', spec.topic)]);
    clickPop(node);
    return node;
  });
  interact(spots[0], 'doubleClick', [act.audio('fire-audio-alert', false)]);
  interact(spots[1], 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const panel = group([
    extCard('fx12-panel-bg', 0, 0, 1040, 460, C.night2, C.nightLine, 26),
    t({
      id: 'fx12-panel-title', name: '设施面板标题', x: 24, y: 16, width: 620, height: 36,
      text: '校园五大消防设施（点击热点查看用途）',
      style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx12-panel-hint', name: '设施面板提示', x: 640, y: 18, width: 376, height: 32,
      text: '点击热点 · 弹出说明',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false },
    }),
    ...spots,
    ...facilitySpecs.map((spec, index) => t({
      id: `fx12-desc-${spec.key}`, name: `${spec.label}说明`, x: 12 + index * 200, y: 158, width: 192, height: 102,
      text: spec.desc,
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'top', lineHeight: 1.6, wrap: true },
    })),
    t({
      id: 'fx12-status', name: '当前了解动态文本', x: 24, y: 286, width: 992, height: 44,
      text: '当前了解：{{fire_facility_topic|点击上方热点，认识身边的消防设施}}',
      style: { fontSize: 21, fontWeight: 700, color: C.orange, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx12-note', name: '设施小知识', x: 24, y: 348, width: 992, height: 84,
      text: '小知识：烟感探测器只“探测报警”、不会喷水；自动喷水灭火系统才会喷水。发现设施损坏、缺失或被遮挡，要第一时间报告老师。',
      style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
    }),
  ], { id: 'fx12-panel', name: '校园五大消防设施面板', x: 120, y: 190, width: 1040, height: 460 });

  const flipSpecs = [
    {
      id: 'fx12-flip-door', name: '翻转卡 · 常闭防火门',
      front: { title: '常闭防火门能一直敞着吗？', body: '为了搬东西方便，有人用灭火器把防火门顶住。\n点击翻面看正确做法。' },
      back: { title: '不能！必须随手关闭', body: '常闭式防火门能阻隔烟火与高温；通行后要随手关好，绝不能用杂物、灭火器顶住或拆掉门扇。' },
      fb: '#FFF4EF', fc: C.ink, fa: C.red, bb: '#7A1F1F', ba: C.orange,
    },
    {
      id: 'fx12-flip-hydrant', name: '翻转卡 · 消火栓前堆物',
      front: { title: '消火栓前面能堆纸箱吗？', body: '走廊里的纸箱、拖把把消火栓箱挡住了。\n点击翻面看正确做法。' },
      back: { title: '不能！器材前要留出通道', body: '消火栓、灭火器周围不能堆物遮挡：箱门要随时能打开，水带水枪要齐全完好，取用通道保持畅通。' },
      fb: '#FFF7E8', fc: C.ink, fa: C.orangeDeep, bb: '#7A4A0E', ba: C.yellow,
    },
    {
      id: 'fx12-flip-alarm', name: '翻转卡 · 手动报警按钮',
      front: { title: '手动报警按钮能随便按吗？', body: '红红的按钮看起来很酷，想按一下试试？\n点击翻面看正确做法。' },
      back: { title: '不能乱按！发现火情才按', body: '只有发现火情或确认危险时才按下报警按钮；乱按会造成恐慌和误报。按下后要保持冷静，听老师指挥撤离。' },
      fb: '#F1F7FF', fc: C.ink, fa: '#3B6FB8', bb: '#173A63', ba: '#8FB8FF',
    },
  ];
  const flipCards = flipSpecs.map((spec, index) => {
    const node = flip({
      id: spec.id, name: spec.name, x: 1200, y: 190 + index * 168, width: 600, height: 150,
      radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
      front: { title: spec.front.title, body: spec.front.body, background: spec.fb, color: spec.fc, accent: spec.fa },
      back: { title: spec.back.title, body: spec.back.body, background: spec.bb, color: C.onDark, accent: spec.ba },
    });
    hoverLift(node);
    return node;
  });

  const guideCard = group([
    extCard('fx12-guide-bg', 0, 0, 600, 180, C.orangePale, '#F2C98A', 22),
    icon({ id: 'fx12-guide-icon', name: '设施口诀图标', x: 20, y: 22, width: 46, height: 46, icon: 'lightbulb', color: C.orangeDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
    t({ id: 'fx12-guide-title', name: '设施口诀标题', x: 80, y: 20, width: 420, height: 36, text: '设施三不要：不遮挡 · 不损坏 · 不挪用', style: { fontSize: 21, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx12-guide-body', name: '设施口诀正文', x: 80, y: 64, width: 490, height: 62, text: '消防设施是“生命通道”的守护者。发现损坏、缺失或被遮挡，要马上报告老师，也可以请家长帮忙反映。', style: { fontSize: 16, fontWeight: 500, color: C.goldInk, lineHeight: 1.5, wrap: true } }),
  ], { id: 'fx12-guide', name: '设施三不要提示卡', x: 1200, y: 700, width: 600, height: 180 });

  const reportHot = hotspot({
    id: 'fx12-report-hot', name: '举报热线热点', x: 1680, y: 712, width: 56, height: 56, label: '举报热线',
    tip: '发现火灾隐患或消防违法行为，可以拨打 96119 举报投诉；发现火情，火警电话仍然是 119。',
    color: C.red, labelColor: C.ink, labelPosition: 'bottom', pulse: true, tipWidth: 300,
  });
  clickPop(reportHot);
  interact(reportHot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const chips = [
    extChip('fx12-chip-1', '① 认设施（本页）', 120, 668, 330, 52, C.red, '#FFFFFF', 19),
    extChip('fx12-chip-2', '② 识标识（下一页翻牌）', 470, 668, 330, 52, '#FFFFFF', C.redDeep, 19),
    extChip('fx12-chip-3', '③ 会连线（再下一页）', 820, 668, 330, 52, '#FFFFFF', C.redDeep, 19),
  ];

  const { prev, next } = extNav('fx12', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(
    p,
    header.kicker, header.num, header.title, header.sub,
    panel, ...flipCards, guideCard, reportHot, ...chips,
    prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(panel, 'riseIn', { startMode: 'delay', delay: 140, duration: 560 });
  spots.forEach((spot) => {
    animate(spot, 'zoomIn', { startMode: 'delay', delay: 220, duration: 460 });
  });
  flipCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  });
  animate(guideCard, 'riseIn', { startMode: 'delay', delay: 360, duration: 480 });
  animate(reportHot, 'zoomIn', { startMode: 'delay', delay: 360, duration: 400 });
  chips.forEach((chip, index) => {
    animate(chip, 'fadeIn', { startMode: 'delay', delay: 420 + index * 30, duration: 380 });
  });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，先来认一认校园里的五类消防设施。老师从左侧面板上的第一处热点开始点击：手动报警按钮——发现火情立即按下，报警信号就会传到消防控制室；室内消火栓——箱里有水带、水枪和阀门，连接后可以扑救初起火灾；烟感探测器——装在天花板上，探测到烟雾会自动发出报警信号，它只报警、不喷水；应急照明灯——断电时自动亮起，为黑暗中的疏散指引方向；常闭式防火门——能阻隔烟火和高温。每点击一个热点，面板下方“当前了解”就会同步显示名称。接着请两位同学翻一翻右侧三张卡片：常闭防火门能不能一直敞着？不能！消火栓前能不能堆纸箱？不能！手动报警按钮能不能随便按？也不能！最后看右下角的“设施三不要”：不遮挡、不损坏、不挪用，发现损坏马上报告老师；发现火灾隐患还可以拨打 96119 举报。',
    goal: '认识校园五类常见消防设施，知道它们的用途与使用禁忌，能说出“不遮挡、不损坏、不挪用”的设施保护要求。',
    points: [
      '手动报警按钮：发现火情按下即报警，平时不能乱按。',
      '室内消火栓：连接水带水枪扑救初起火灾，箱前不能堆物遮挡。',
      '烟感探测器只探测报警不喷水；应急照明灯在断电时自动亮起。',
      '常闭式防火门必须保持关闭，通行后随手关门，绝不能用杂物顶住。',
      '设施三不要：不遮挡、不损坏、不挪用；隐患举报热线 96119，火警 119。',
    ],
    question: '如果看到同学用灭火器把防火门顶住，你该怎样劝他？',
    answer: '告诉他：常闭式防火门是阻挡烟火蔓延的“生命门”，顶住后火灾时烟火会顺着楼梯间蔓延，非常危险；应立即把灭火器放回原位、关好防火门。',
    operation: '依次点击面板上的 5 个设施热点，观察“当前了解”动态文本；翻看右侧三张禁忌翻转卡；点击右下角「举报热线」热点；点击「下一页」进入消防标识翻牌挑战；点击「上一页」返回章节页。',
    transition: '认识了设施，我们再来看那些挂在墙上、贴在地上的标志——它们到底在说什么？',
  });
  return p;
}

// ---------------------------------------------------------------- 13 消防标识翻牌挑战

function buildExtSigns(): Page {
  const p = page(
    'fire-ext-signs',
    '消防标识翻牌挑战',
    { type: 'gradient', color: '#14181F', color2: '#242B34', angle: 150 },
    { type: 'flip', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx13', '13 / 30', '06 识器 · 消防标识翻牌挑战 · SIGN FLIP', '消防标识速认：翻一翻，记住 6 个“救命标志”', '看正面描述猜标识，点击翻面揭晓答案；每张只计一次分，翻满 6 张自动通关，可随时「重新开始」。', { dark: true, titleWidth: 1340 });

  const confetti = effect({
    id: 'fx13-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.orange, C.red, C.greenBright, C.yellow, C.onDark], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const progressCard = group([
    extCard('fx13-progress-bg', 0, 0, 420, 250, C.night2, C.nightLine, 24),
    extLabel('fx13-progress-label', '翻牌进度 · FLIPS', 24, 16, 320, C.orange, 18, 30),
    t({
      id: 'fx13-progress-text', name: '翻牌进度动态文本', x: 24, y: 50, width: 372, height: 56,
      text: '已翻开 {{fire_sign_flips}} / 6 张',
      style: { fontSize: 32, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'fx13-progress-note', name: '翻牌剩余提示', x: 24, y: 112, width: 372, height: 36,
      text: '还差 {{fire_sign_flips >= 6 ? 0 : 6 - fire_sign_flips}} 张',
      style: { fontSize: 22, fontWeight: 700, color: C.yellow, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'fx13-progress-tip', name: '翻牌规则说明', x: 24, y: 158, width: 372, height: 72,
      text: '同一张卡片只计一次分；翻面后请把名称和做法一起读出来。',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.5, wrap: true },
    }),
  ], { id: 'fx13-progress', name: '翻牌进度卡', x: 120, y: 190, width: 420, height: 250 });

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 420, height: 100, radius: 24, fill: { type: 'solid', color: '#124A2E' }, stroke: { color: C.greenBright, width: 2 } }),
    icon({ id: 'fx13-win-icon', name: '通关奖杯图标', x: 18, y: 26, width: 48, height: 48, icon: 'trophy', color: C.greenBright, strokeWidth: 2.2 }),
    t({
      id: 'fx13-win-text', name: '通关文案', x: 78, y: 18, width: 324, height: 64,
      text: '全部翻完！6 个救命标识都记住了，点「重新开始」再考自己一遍。',
      style: { fontSize: 17, fontWeight: 800, color: '#E6FBEF', valign: 'middle', lineHeight: 1.45, wrap: true },
    }),
  ], { id: 'fx13-win', name: '翻牌通关横幅', x: 120, y: 462, width: 420, height: 100, visible: false });

  const memoCard = group([
    extCard('fx13-memo-bg', 0, 0, 420, 128, '#1A1F27', C.nightLine, 22),
    icon({ id: 'fx13-memo-icon', name: '颜色口诀图标', x: 18, y: 20, width: 40, height: 40, icon: 'lightbulb', color: C.yellow, strokeWidth: 2.2 }),
    t({
      id: 'fx13-memo-text', name: '标识颜色口诀', x: 70, y: 14, width: 330, height: 44,
      text: '速记：绿色是“生路”',
      style: { fontSize: 20, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx13-memo-body', name: '标识颜色口诀说明', x: 70, y: 58, width: 334, height: 56,
      text: '绿色 = 安全出口与疏散方向；红色 = 禁止与消防器材。',
      style: { fontSize: 16, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
    }),
  ], { id: 'fx13-memo', name: '标识颜色口诀卡', x: 120, y: 590, width: 420, height: 128 });

  const signSpecs = [
    {
      id: 'fx13-card-1',
      frontTitle: '猜标识 ①', frontBody: '绿色方形，白色奔跑人形和箭头\n它在哪里？往哪儿走？',
      backTitle: '安全出口 EXIT', backBody: '含义：此处可通往安全区域。\n做法：沿箭头方向撤离，出口门不要关闭。',
      fb: '#F6FBF8', fc: C.ink, fa: C.green, bb: '#0F3A25', ba: C.greenBright,
    },
    {
      id: 'fx13-card-2',
      frontTitle: '猜标识 ②', frontBody: '绿色底上一支白色箭头\n它要告诉你什么？',
      backTitle: '疏散方向指示', backBody: '含义：指向最近的安全出口。\n做法：顺箭头走，不逆行、不乘电梯。',
      fb: '#F6FBF8', fc: C.ink, fa: C.green, bb: '#146C40', ba: C.yellow,
    },
    {
      id: 'fx13-card-3',
      frontTitle: '猜标识 ③', frontBody: '红色圆圈加斜杠\n里面是一根燃烧的火柴',
      backTitle: '禁止烟火', backBody: '含义：此处严禁烟火。\n做法：不吸烟、不用明火，发现火情立即报告。',
      fb: '#FFF6F5', fc: C.ink, fa: C.red, bb: '#7A1F1F', ba: C.yellow,
    },
    {
      id: 'fx13-card-4',
      frontTitle: '猜标识 ④', frontBody: '红底白色图案\n一个带水带的箱体',
      backTitle: '消防设施 · 消火栓', backBody: '含义：此处有消火栓等消防器材。\n做法：不遮挡、不挪用，损坏及时报告。',
      fb: '#FFF6F5', fc: C.ink, fa: C.red, bb: '#7A2A10', ba: C.yellow,
    },
    {
      id: 'fx13-card-5',
      frontTitle: '猜标识 ⑤', frontBody: '红底白色电话听筒\n旁边写着 119',
      backTitle: '火警电话 119', backBody: '含义：发现火情拨打 119。\n做法：说清地点、火情、被困与联系方式。',
      fb: '#FFF6F5', fc: C.ink, fa: C.red, bb: '#2A1A1A', ba: C.orange,
    },
    {
      id: 'fx13-card-6',
      frontTitle: '猜标识 ⑥', frontBody: '红色斜杠盖住了\n堆放在门口的箱子',
      backTitle: '禁止堵塞通道', backBody: '含义：疏散通道禁止堆放杂物。\n做法：保持楼梯、走廊、安全出口畅通。',
      fb: '#FFF8EC', fc: C.ink, fa: C.orangeDeep, bb: '#5A3A0A', ba: C.yellow,
    },
  ];

  const signCards = signSpecs.map((spec, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const card = flip({
      id: spec.id, name: `标识翻牌 ${index + 1}`, x: 580 + col * 410, y: 196 + row * 230, width: 386, height: 210,
      radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.fb, color: spec.fc, accent: spec.fa },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.bb, color: C.onDark, accent: spec.ba },
    });
    hoverLift(card);
    const varName = `fire_sign_${index + 1}`;
    interact(card, 'click', [
      act.branch(
        when(varName, 'eq', '0'),
        [
          act.setVar(varName, '1'),
          act.addVar('fire_sign_flips', '1'),
          act.audio('fire-audio-click', false),
          act.branch(
            when('fire_sign_flips', 'eq', '6'),
            [act.show('fx13-win', 'pop'), act.show('fx13-confetti', 'none'), act.audio('fire-audio-success', false)],
            [],
          ),
        ],
        [],
      ),
    ]);
    return card;
  });

  const quizHot = hotspot({
    id: 'fx13-quiz-hot', name: '场景思考热点', x: 1700, y: 664, width: 56, height: 56, label: '想一想',
    tip: '先找绿色“安全出口”和疏散方向标志：应急照明灯亮起的地方，通常就是疏散通道。停电时不要慌，顺着绿色箭头走。',
    color: C.yellow, labelColor: C.onDark, labelPosition: 'left', pulse: true, tipWidth: 320,
  });
  clickPop(quizHot);
  interact(quizHot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const questionLine = t({
    id: 'fx13-question', name: '场景思考问题', x: 580, y: 664, width: 1100, height: 56,
    text: '想一想：商场突然停电、烟雾弥漫，你最先该找哪一个标志？',
    style: { fontSize: 22, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const resetBtn = extResetBtn(
    'fx13',
    [['fire_sign_1', '0'], ['fire_sign_2', '0'], ['fire_sign_3', '0'], ['fire_sign_4', '0'], ['fire_sign_5', '0'], ['fire_sign_6', '0'], ['fire_sign_flips', '0']],
    { dark: true, x: 470, y: 916, width: 190 },
  );
  const hint = t({
    id: 'fx13-hint', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '点击卡片翻面即可计 1 张；翻满 6 张自动通关并撒下彩带；按「重新开始」可再练一次。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx13', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  interact(p, 'pageEnter', [
    act.setVar('fire_sign_1', '0'), act.setVar('fire_sign_2', '0'), act.setVar('fire_sign_3', '0'),
    act.setVar('fire_sign_4', '0'), act.setVar('fire_sign_5', '0'), act.setVar('fire_sign_6', '0'),
    act.setVar('fire_sign_flips', '0'),
    act.hide('fx13-win', 'none'), act.hide('fx13-confetti', 'none'),
  ]);

  add(
    p, header.kicker, header.num, header.title, header.sub,
    progressCard, winBanner, memoCard, ...signCards, questionLine, quizHot,
    resetBtn, hint, prev, next, header.footer, confetti,
  );

  extEnterHeader(header);
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(memoCard, 'riseIn', { startMode: 'delay', delay: 200, duration: 480 });
  signCards.forEach((card, index) => {
    animate(card, 'zoomIn', { startMode: 'delay', delay: 220 + (index % 3) * 30, duration: 460 });
  });
  animate(questionLine, 'fadeIn', { startMode: 'delay', delay: 360, duration: 420 });
  animate(quizHot, 'zoomIn', { startMode: 'delay', delay: 360, duration: 400 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  startLoop(quizHot, 'pulseLoop', 900, 2200, true);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这一页是消防标识翻牌挑战。共有 6 张卡片，正面是描述，背面是答案。请 6 位同学轮流上台，选一张卡片点击翻面：① 绿色方形、白色奔跑人形和箭头——安全出口 EXIT，含义是此处可通往安全区域，疏散时沿箭头方向撤离，出口门不要关闭；② 绿色底上的白色箭头——疏散方向指示，顺着箭头走，不逆行、不乘电梯；③ 红圈斜杠里一根燃烧的火柴——禁止烟火；④ 红底白色、带水带的箱体——消防设施消火栓，不遮挡、不挪用；⑤ 红底白色电话听筒写着 119——火警电话；⑥ 红色斜杠盖住堆放的箱子——禁止堵塞通道。每翻一张，左侧「已翻开 x / 6 张」就会加 1；翻满 6 张会自动弹出通关横幅并撒下彩带。如果点同一张卡片，不会重复计分。想再来一遍，点「重新开始」或翻完点它重新计时。最后请思考右下角的问题：停电时最先找哪个标志？答案是绿色的安全出口与疏散方向标志。',
    goal: '能根据图形描述辨认常见消防安全标识，说出其含义与对应做法，形成“看图识标识”的条件反射。',
    points: [
      '安全出口：绿色、奔跑人形与箭头，表示此处通向安全区域。',
      '疏散方向指示：绿色箭头指向最近的安全出口，顺箭头不逆行。',
      '禁止烟火、禁止堵塞通道：红色禁令标志，看到就要远离危险行为。',
      '消防设施（消火栓）与火警电话 119：红底白色图案，代表器材与报警。',
      '口诀：绿色是“生路”，红色是“禁令与器材”。',
    ],
    question: '为什么安全出口与疏散方向的标志都用绿色，而禁止类标志用红色？',
    answer: '绿色代表安全、通行，醒目且让人安心，便于在浓烟或停电时快速找到生路；红色代表禁止、危险和消防器材，警示性强，能第一时间引起注意。',
    operation: '依次点击 6 张卡片翻面，观察左侧“已翻开 x / 6 张”和“还差 x 张”的动态变化；翻满 6 张查看通关横幅与彩带；点「重新开始」重置；点击「想一想」热点查看提示；点「下一页」进入设施连线配对。',
    transition: '认识了标识，我们用连线配对来检验一下：这些设施到底各管什么用？',
  });
  return p;
}

// ---------------------------------------------------------------- 14 设施连线配对

function buildExtMatch(): Page {
  const p = page(
    'fire-ext-match',
    '消防设施连线配对',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'push', duration: 380, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx14', '14 / 30', '06 识器 · 设施连线配对 · MATCH', '设施连线配对：它们各管什么用？', '把 5 类消防设施与正确用途一一连起来，再用两道小题检查：常闭防火门该怎么保持？发现隐患找谁？');

  const matchNode = matching({
    id: 'fx14-match',
    name: '消防设施与用途连线配对',
    x: 120,
    y: 190,
    width: 1060,
    height: 660,
    prompt: '连线配对：把设施与正确用途连起来',
    leftTitle: '消防设施',
    rightTitle: '正确用途',
    pairs: [
      { id: 'fx14-pair-1', left: '手动报警按钮', right: '按下即可向消防控制室报警' },
      { id: 'fx14-pair-2', left: '室内消火栓', right: '连接水带水枪扑救室内火灾' },
      { id: 'fx14-pair-3', left: '烟感探测器', right: '探到烟雾自动发出警报' },
      { id: 'fx14-pair-4', left: '应急照明灯', right: '断电时自动亮起照亮通道' },
      { id: 'fx14-pair-5', left: '常闭式防火门', right: '阻隔烟火，通行后随手关闭' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fire_facility_match',
    explanation: '',
    correctText: '设施用途全对！设施与用途一一对应。',
    wrongText: '有配对不正确：再想想每类设施“做什么用、怎么配合火灾场景”。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: '#E3F5EA',
      correctColor: C.green,
      wrongColor: C.redDeep,
      accent: C.green,
      fontSize: 17,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const quizNode = quiz({
    id: 'fx14-quiz',
    name: '常闭防火门随堂判断',
    x: 1220,
    y: 190,
    width: 580,
    height: 440,
    prefix: '',
    question: '楼道里的常闭式防火门，平时应该保持什么状态？',
    options: [
      { id: 'fx14-opt-a', text: '常开，方便同学们通行', correct: false },
      { id: 'fx14-opt-b', text: '常闭，通行后随手把门关好', correct: true },
      { id: 'fx14-opt-c', text: '用灭火器顶住，保持敞开通风', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_facility_quiz',
    explanation: '常闭式防火门是阻挡烟火蔓延的“生命门”，必须保持关闭；不要用灭火器、椅子或纸箱把它顶开。',
    correctText: '答对了！常闭式防火门必须保持关闭，别拿灭火器去顶门。',
    wrongText: '再想想：防火门敞开后，火灾时烟气和高温会顺着楼梯间迅速蔓延。',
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
      fontSize: 19,
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const reportCard = group([
    extCard('fx14-report-bg', 0, 0, 580, 190, C.orangePale, '#F2C98A', 22),
    icon({ id: 'fx14-report-icon', name: '隐患举报图标', x: 20, y: 22, width: 46, height: 46, icon: 'info', color: C.orangeDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
    t({ id: 'fx14-report-title', name: '隐患举报标题', x: 80, y: 20, width: 420, height: 36, text: '发现设施损坏或被遮挡，怎么办？', style: { fontSize: 21, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx14-report-body', name: '隐患举报正文', x: 80, y: 62, width: 480, height: 104, text: '第一时间报告老师或学校保卫处；在家可以告诉家长，也可以拨打 96119 举报火灾隐患。火警电话仍是 119，发现火情要先报警、再撤离。', style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.55, wrap: true } }),
  ], { id: 'fx14-report', name: '隐患举报提示卡', x: 1220, y: 660, width: 580, height: 190 });

  const reportHot = hotspot({
    id: 'fx14-hot', name: '隐患举报热线热点', x: 1700, y: 672, width: 56, height: 56, label: '96119',
    tip: '96119 是火灾隐患举报投诉热线，可反映消防设施损坏、通道堵塞等问题；遇到火情，请第一时间拨打 119。',
    color: C.red, labelColor: C.ink, labelPosition: 'left', pulse: true, tipWidth: 300,
  });
  clickPop(reportHot);
  interact(reportHot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const hint = t({
    id: 'fx14-hint', name: '配对操作提示', x: 120, y: 864, width: 1060, height: 34,
    text: '操作提示：先点左侧的设施，再点右侧对应的用途即可配对；全部连好后点「检查」查看结果。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  const { prev, next } = extNav('fx14', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    matchNode, quizNode, reportCard, reportHot, hint,
    prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(matchNode, 'zoomIn', { startMode: 'delay', delay: 140, duration: 560 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 200, duration: 560 });
  animate(reportCard, 'riseIn', { startMode: 'delay', delay: 280, duration: 480 });
  animate(reportHot, 'zoomIn', { startMode: 'delay', delay: 280, duration: 400 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 400, duration: 380 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，我们来把消防设施和它们的用途连起来。请 5 位同学上台，每人负责一对：手动报警按钮——按下即可向消防控制室报警；室内消火栓——连接水带水枪扑救室内火灾；烟感探测器——探到烟雾自动发出警报；应急照明灯——断电时自动亮起照亮通道；常闭式防火门——阻隔烟火，通行后随手关闭。配对完成后点「检查」，全部正确会显示绿色反馈。接着看右侧的判断：楼道里的常闭式防火门，平时应该保持什么状态？正确答案是 B——常闭，通行后随手把门关好。A 选项常开、C 选项用灭火器顶住都非常危险，火灾时烟火会顺着楼梯间蔓延。最后看右下角：发现设施损坏或被遮挡，要第一时间报告老师，也可以拨打 96119 举报火灾隐患；如果发现火情，火警电话仍然是 119。',
    goal: '能把五类常见消防设施与正确用途准确配对，知道常闭式防火门必须保持关闭，了解隐患举报热线 96119。',
    points: [
      '手动报警按钮 → 报警；消火栓 → 水带水枪灭火；烟感探测器 → 探测报警。',
      '应急照明灯断电亮起；常闭式防火门阻隔烟火，通行后随手关闭。',
      '常闭式防火门不能常开，更不能用灭火器、椅子、纸箱顶住。',
      '发现设施损坏或通道堵塞：报告老师；隐患举报 96119，火警 119。',
    ],
    question: '为什么常闭式防火门一敞开，火灾时楼梯间会变得特别危险？',
    answer: '楼梯间与走廊连通，防火门敞开时烟气和高温会顺着楼梯间向上蔓延，既阻挡逃生又可能形成“烟囱效应”，让整栋楼都充满烟气。',
    operation: '点击左侧设施再点右侧用途进行配对，点「检查」查看结果；完成右侧选择题；点击「96119」热点查看举报提示；点「下一页」进入生活章节第 15 页。',
    transition: '设施和标识都认清了。接下来把目光从学校移回家：厨房、插座、电动车，家里的火灾往往就藏在这些地方。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 章节页 07 · 生活

function buildExtChapter07(): Page {
  const p = page(
    'fire-ext-ch07',
    '生活：厨房、用电与电动车',
    { type: 'gradient', color: '#17120E', color2: '#2E2218', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx15', '15 / 30', 'CHAPTER 07 · 生活 · KITCHEN & POWER', '生活：厨房、用电与电动车，家庭火灾高发区', '家里最容易起火的地方，往往就在灶台边、插座旁和楼道里的充电位。', { dark: true, titleWidth: 1320 });

  const spark = effect({
    id: 'fx15-spark', name: '章节余烬粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'fireflies', colors: [C.orange, C.yellow, C.red, C.onDark], count: 30, speed: 0.8, size: 0.9, loop: false, autoPlay: true,
  });
  const halo = shape('ellipse', { id: 'fx15-halo', name: '章节装饰圆环', x: 70, y: 650, width: 360, height: 360, fill: { type: 'none' }, stroke: { color: C.orange, width: 2, opacity: 0.26 } });

  const goalSpecs = [
    { id: 'fx15-goal-1', title: '厨房火患找茬', desc: '60 秒内找出油锅、插线板、毛巾、燃气阀 4 处隐患。', icon: 'search', tint: '#3B2A14', iconColor: C.yellow },
    { id: 'fx15-goal-2', title: '119 报警接力赛', desc: '按正确顺序连点四步报警要素，把话说清、说全。', icon: 'bell', tint: '#3B1A18', iconColor: C.red },
    { id: 'fx15-goal-3', title: '逃生抉择与油锅处置', desc: '三个抉择走向不同结局，再练一练油锅起火与高层逃生。', icon: 'flag', tint: '#16382A', iconColor: C.greenBright },
  ];
  const goalCards = goalSpecs.map((spec, index) => group([
    extCard(`${spec.id}-bg`, 0, 0, 560, 150, '#1A1F27', C.nightLine, 22, darkShadow),
    icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 24, y: 30, width: 64, height: 64, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
    t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 108, y: 20, width: 420, height: 40, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 108, y: 64, width: 424, height: 66, text: spec.desc, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
  ], { id: spec.id, name: `章节目标卡 ${index + 1}`, x: 120, y: 210 + index * 172, width: 560, height: 150 }));

  const bigNum = t({
    id: 'fx15-big', name: '章节大数字 07', x: 1280, y: 220, width: 520, height: 256, text: '07',
    style: { fontSize: 210, fontWeight: 800, color: C.orange, letterSpacing: 4, align: 'right', valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'fx15-chapter-title', name: '章节中文标题', x: 1280, y: 486, width: 520, height: 88, text: '生活',
    style: { fontSize: 70, fontWeight: 800, color: C.onDark, align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'fx15-chapter-sub', name: '章节副标题', x: 1280, y: 582, width: 520, height: 44, text: '厨房 · 用电 · 电动车',
    style: { fontSize: 27, fontWeight: 600, color: C.orange, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'fx15-desc', name: '章节导语', x: 1180, y: 646, width: 620, height: 160,
    text: '厨房的油锅、拉满插座的插线板、楼道里充电的电动车——这三样，是家庭火灾里最常见的“导火索”。找茬、接力、抉择，边玩边学会怎么防。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, align: 'right', lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'fx15-hot', name: '章节任务热点', x: 1220, y: 486, width: 56, height: 56, label: '本章任务',
    tip: '本章共 7 页：厨房火患找茬 → 电动车充电安全 → 119 报警接力赛 → 火场逃生抉择 → 油锅起火处置 → 高层逃生与火场决策伪代码。点击下方按钮从第一页开始。',
    color: C.yellow, labelColor: C.onDark, labelPosition: 'left', pulse: true, tipWidth: 360,
  });
  const enterBtn = extGoBtn('fx15-enter', '进入本章：厨房火患找茬', 120, 742, 360, 66, 'fire-ext-kitchen');
  const { prev, next } = extNav('fx15', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  add(p, halo, header.kicker, header.num, header.title, header.sub, ...goalCards, bigNum, chapterTitle, chapterSub, desc, hot, enterBtn, prev, next, header.footer, spark);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  goalCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    hoverLift(card);
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  animate(enterBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  clickPop(hot);
  interact(hot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，前面我们从学校走进了“识器”章节，这一章我们把目光移回家，进入第七章节——生活：厨房、用电与电动车。请看左边三张目标卡：第一站厨房火患找茬，60 秒内找出油锅、插线板、毛巾、燃气阀 4 处隐患；第二站 119 报警接力赛，按正确顺序连点四步报警要素；第三站火场逃生抉择与油锅起火处置，还要看懂一段火场决策伪代码。可以点击右上方的「本章任务」热点听老师介绍完整流程，然后点「进入本章：厨房火患找茬」或「下一页」开始。这一章全部是生活里最常见的火灾诱因，学完请把清单带回家和爸爸妈妈一起对照。',
    goal: '明确第七章节“生活”的学习任务，建立“厨房、用电、电动车是家庭火灾高发区”的风险意识。',
    points: [
      '家庭火灾三大高发区：厨房（油锅、燃气）、用电（插座过载）、电动车（飞线充电、进楼停放）。',
      '本章玩法：限时找茬、报警接力连点、逃生分支抉择、油锅处置、决策伪代码。',
      '学完把家庭隐患清单带回家，和家人一起对照整改。',
    ],
    question: '你家里有没有“插线板插满插头”“电动车在楼道充电”这类情况？',
    answer: '开放回答。可引导学生说出家中插座数量、电动车停放位置，并约定回家提醒家长不要在楼道充电、不要超负荷用电。',
    operation: '点击「本章任务」热点查看任务说明；点击「进入本章：厨房火患找茬」或「下一页」进入第 16 页；点击「上一页」返回第 14 页。',
    transition: '先走进厨房，来一场 60 秒的火患找茬吧！',
  });
  return p;
}

// ---------------------------------------------------------------- 16 厨房火患找茬

function buildExtKitchen(): Page {
  const p = page(
    'fire-ext-kitchen',
    '厨房火患找茬',
    { type: 'gradient', color: '#FBF6EE', color2: '#F2E7D4', angle: 150 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx16', '16 / 30', '07 生活 · 厨房火患找茬 · KITCHEN HUNT', '厨房火患找茬：60 秒找出 4 处危险', '点击厨房场景里的热点，找出 4 处火灾隐患；点到安全的地方会有提示。全部找齐自动通关，先想清楚再动手。');

  const confetti = effect({
    id: 'fx16-confetti', name: '找齐彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.orange, C.red, C.greenBright, C.yellow, C.paper], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const countdown = timer({
    id: 'fx16-timer', name: '60 秒找茬倒计时', x: 120, y: 196, width: 400, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true,
    finishedText: '时间到！点「重新开始」再找一次',
    style: { color: C.ink, bg: '#FFF7F3', borderColor: '#F3C7B8', accent: C.red, fontSize: 40, radius: 20 },
  });

  const statusCard = group([
    extCard('fx16-status-bg', 0, 0, 400, 190, C.night2, C.nightLine, 22),
    extLabel('fx16-status-label', '排查进度 · FOUND', 24, 14, 300, C.orange, 17, 28),
    t({
      id: 'fx16-status-text', name: '隐患计数动态文本', x: 24, y: 46, width: 352, height: 48,
      text: '已找到隐患 {{fire_hunt_found}} / 4 处',
      style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'fx16-status-state', name: '找茬状态提示', x: 24, y: 100, width: 352, height: 40,
      text: "{{fire_hunt_found >= 4 ? '全部找齐，厨房安全！' : '仔细看：灶台、插座、毛巾、燃气阀'}}",
      style: { fontSize: 17, fontWeight: 700, color: C.yellow, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'fx16-status-note', name: '找茬规则说明', x: 24, y: 142, width: 352, height: 34,
      text: '先点计时器开始，再找 4 处隐患；点错安全处会有提示。',
      style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'fx16-status', name: '排查进度卡', x: 120, y: 366, width: 400, height: 190 });

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 400, height: 110, radius: 22, fill: { type: 'solid', color: '#124A2E' }, stroke: { color: C.greenBright, width: 2 } }),
    icon({ id: 'fx16-win-icon', name: '找齐奖杯图标', x: 16, y: 28, width: 48, height: 48, icon: 'trophy', color: C.greenBright, strokeWidth: 2.2 }),
    t({ id: 'fx16-win-title', name: '找齐标题', x: 76, y: 14, width: 308, height: 36, text: '太棒了！4 处隐患全部找出', style: { fontSize: 19, fontWeight: 800, color: '#E6FBEF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx16-win-body', name: '找齐说明', x: 76, y: 54, width: 308, height: 46, text: '对照下方清单，说说每处隐患该怎么改。', style: { fontSize: 15, fontWeight: 500, color: '#B9F5D2', valign: 'top', wrap: true, lineHeight: 1.4 } }),
  ], { id: 'fx16-win', name: '找齐通关横幅', x: 120, y: 576, width: 400, height: 110, visible: false });

  const checklist = group([
    extCard('fx16-checklist-bg', 0, 0, 400, 170, C.orangePale, '#F2C98A', 20),
    t({ id: 'fx16-checklist-title', name: '隐患清单标题', x: 20, y: 12, width: 360, height: 30, text: '隐患清单（通关后核对）', style: { fontSize: 17, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'fx16-checklist-lines', name: '隐患清单内容', x: 20, y: 46, width: 360, height: 112,
      text: '① 油锅在灶上加热无人看管\n② 插线板插满大功率电器\n③ 毛巾搭在灶台边靠近灶火\n④ 燃气阀门未关、软管老化',
      style: { fontSize: 16, fontWeight: 500, color: C.goldInk, lineHeight: 1.65, wrap: true },
    }),
  ], { id: 'fx16-checklist', name: '厨房隐患清单', x: 120, y: 706, width: 400, height: 170, visible: false });

  // 右侧：手绘厨房场景（形状组合），热点与绿色“已排除”标记用绝对坐标叠在场景上
  const flameIcon = icon({ id: 'fx16-flame', name: '灶火', x: 286, y: 224, width: 44, height: 44, icon: 'fire', color: C.orange, strokeWidth: 2.2 });
  const scene = group([
    extCard('fx16-scene-bg', 0, 0, 1240, 640, '#FFF8EC', '#E7D9BE', 28),
    shape('roundRect', { id: 'fx16-floor', name: '厨房地面', x: 8, y: 430, width: 1224, height: 202, radius: 20, fill: { type: 'solid', color: '#EFE3CC' } }),
    shape('roundRect', { id: 'fx16-upper', name: '吊柜', x: 40, y: 36, width: 300, height: 96, radius: 14, fill: { type: 'solid', color: '#DCC9A8' }, stroke: { color: '#C4AE86', width: 2 } }),
    t({ id: 'fx16-upper-label', name: '吊柜标注', x: 56, y: 64, width: 268, height: 38, text: '吊柜（无易燃物）', style: { fontSize: 18, fontWeight: 700, color: '#7A6238', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'fx16-window', name: '厨房窗户', x: 860, y: 36, width: 300, height: 140, radius: 16, fill: { type: 'solid', color: '#CBE9F5' }, stroke: { color: '#A9D4E6', width: 3 } }),
    shape('rect', { id: 'fx16-window-v', name: '窗框竖条', x: 1007, y: 40, width: 6, height: 132, fill: { type: 'solid', color: '#A9D4E6' } }),
    shape('rect', { id: 'fx16-window-h', name: '窗框横条', x: 864, y: 103, width: 292, height: 6, fill: { type: 'solid', color: '#A9D4E6' } }),
    shape('roundRect', { id: 'fx16-counter', name: '厨房台面', x: 40, y: 320, width: 780, height: 110, radius: 16, fill: { type: 'solid', color: '#CFAE7E' } }),
    shape('roundRect', { id: 'fx16-stove', name: '燃气灶', x: 180, y: 286, width: 300, height: 46, radius: 12, fill: { type: 'solid', color: '#3F454D' } }),
    shape('ellipse', { id: 'fx16-pot', name: '油锅', x: 244, y: 196, width: 150, height: 74, fill: { type: 'solid', color: '#9AA0A8' }, stroke: { color: '#5F676F', width: 3 } }),
    shape('roundRect', { id: 'fx16-pot-handle', name: '油锅手柄', x: 390, y: 222, width: 54, height: 16, radius: 8, fill: { type: 'solid', color: '#5F676F' } }),
    flameIcon,
    t({ id: 'fx16-stove-label', name: '燃气灶标注', x: 190, y: 342, width: 280, height: 34, text: '燃气灶 · 油锅', style: { fontSize: 18, fontWeight: 700, color: '#4A3418', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'fx16-towel', name: '灶台边毛巾', x: 520, y: 264, width: 110, height: 64, radius: 10, fill: { type: 'solid', color: '#E8A09A' }, stroke: { color: '#B96F68', width: 2 } }),
    t({ id: 'fx16-towel-label', name: '毛巾标注', x: 532, y: 280, width: 86, height: 32, text: '毛巾', style: { fontSize: 17, fontWeight: 700, color: '#7A2A24', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'fx16-strip', name: '插线板', x: 660, y: 150, width: 170, height: 96, radius: 14, fill: { type: 'solid', color: '#FFFFFF' }, stroke: { color: C.red, width: 3 } }),
    shape('rect', { id: 'fx16-plug-1', name: '插头一', x: 676, y: 166, width: 26, height: 34, radius: 4, fill: { type: 'solid', color: '#3A4049' } }),
    shape('rect', { id: 'fx16-plug-2', name: '插头二', x: 714, y: 166, width: 26, height: 34, radius: 4, fill: { type: 'solid', color: '#3A4049' } }),
    shape('rect', { id: 'fx16-plug-3', name: '插头三', x: 752, y: 166, width: 26, height: 34, radius: 4, fill: { type: 'solid', color: '#3A4049' } }),
    t({ id: 'fx16-strip-label', name: '插线板标注', x: 664, y: 256, width: 162, height: 30, text: '插线板', style: { fontSize: 17, fontWeight: 700, color: C.redDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    shape('roundRect', { id: 'fx16-fridge', name: '冰箱', x: 980, y: 180, width: 130, height: 170, radius: 14, fill: { type: 'solid', color: '#DCE6EA' }, stroke: { color: '#9FB4BE', width: 2 } }),
    shape('roundRect', { id: 'fx16-gas-box', name: '燃气阀门箱', x: 960, y: 440, width: 190, height: 90, radius: 14, fill: { type: 'solid', color: '#F1E3C6' }, stroke: { color: '#C9A77A', width: 2 } }),
    t({ id: 'fx16-gas-label', name: '燃气阀门标注', x: 972, y: 486, width: 166, height: 32, text: '燃气阀门', style: { fontSize: 18, fontWeight: 700, color: '#7A4E0B', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx16-scene-cap', name: '场景说明', x: 40, y: 588, width: 700, height: 34, text: '厨房场景 · 点击热点排查隐患（4 处）', style: { fontSize: 17, fontWeight: 600, color: '#8A7A5E', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'fx16-scene', name: '厨房场景', x: 560, y: 190, width: 1240, height: 640 });

  const hazardSpecs = [
    { key: 'oil', flag: 'fire_hunt_1', label: '灶台', relX: 320, relY: 188, okId: 'fx16-ok-oil', okText: '✓ 油锅要关火', okX: 250, okY: 140, okW: 170, tip: '油锅在灶上加热却无人看管：油温过高会自燃！人离开前要先关火，起火时盖锅盖隔绝空气。' },
    { key: 'strip', flag: 'fire_hunt_2', label: '插线板', relX: 700, relY: 120, okId: 'fx16-ok-strip', okText: '✓ 插线板过载', okX: 640, okY: 28, okW: 180, tip: '一个插线板插满大功率电器，导线过载发热极易短路起火。应分路用电、使用合格插线板。' },
    { key: 'towel', flag: 'fire_hunt_3', label: '毛巾', relX: 556, relY: 238, okId: 'fx16-ok-towel', okText: '✓ 毛巾远离灶火', okX: 470, okY: 140, okW: 190, tip: '毛巾、抹布搭在灶台边，遇到明火或高温油星很快被点燃，要收在远离灶火的地方。' },
    { key: 'gas', flag: 'fire_hunt_4', label: '燃气阀', relX: 1020, relY: 380, okId: 'fx16-ok-gas', okText: '✓ 燃气阀门要关好', okX: 960, okY: 338, okW: 200, tip: '燃气阀门未关、软管老化，燃气泄漏遇明火会爆燃。用完随手关阀，定期检查软管。' },
  ];

  const hazardSpots = hazardSpecs.map((spec) => {
    const okNode = t({
      id: spec.okId, name: `已排除标记 · ${spec.label}`, x: 560 + spec.okX, y: 190 + spec.okY, width: spec.okW, height: 34,
      text: spec.okText,
      style: { fontSize: 15, fontWeight: 800, color: C.greenDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      background: { type: 'solid', color: C.greenPale },
      padding: 8,
      radius: 17,
    });
    okNode.visible = false;
    const node = hotspot({
      id: `fx16-spot-${spec.key}`, name: `找茬热点 · ${spec.label}`, x: 560 + spec.relX, y: 190 + spec.relY, width: 56, height: 56,
      label: spec.label, tip: spec.tip, color: C.red, labelColor: C.ink,
      labelPosition: spec.key === 'oil' || spec.key === 'gas' ? 'right' : 'top',
      pulse: true, tipWidth: 320,
    });
    interact(node, 'click', [
      act.branch(
        when(spec.flag, 'eq', '0'),
        [
          act.setVar(spec.flag, '1'),
          act.addVar('fire_hunt_found', '1'),
          act.audio('fire-audio-click', false),
          act.show(spec.okId, 'pop'),
          act.branch(
            when('fire_hunt_found', 'gte', '4'),
            [
              act.show('fx16-win', 'pop'),
              act.show('fx16-checklist', 'pop'),
              act.show('fx16-confetti', 'none'),
              act.audio('fire-audio-success', false),
            ],
            [],
          ),
        ],
        [],
      ),
    ]);
    clickPop(node);
    return { node, okNode, spec };
  });

  const decoySpecs = [
    { key: 'window', label: '窗户', relX: 1000, relY: 70, tip: '这里很安全：开窗通风能让燃气和烟气散出去，不算隐患。' },
    { key: 'fridge', label: '冰箱', relX: 1040, relY: 230, tip: '这里很安全：冰箱远离灶台摆放，周围没有可燃物，不算隐患。' },
  ];
  const decoySpots = decoySpecs.map((spec) => {
    const node = hotspot({
      id: `fx16-spot-${spec.key}`, name: `非隐患热点 · ${spec.label}`, x: 560 + spec.relX, y: 190 + spec.relY, width: 56, height: 56,
      label: spec.label, tip: spec.tip, color: C.green, labelColor: C.ink, labelPosition: 'bottom', pulse: true, tipWidth: 280,
    });
    interact(node, 'click', [
      act.audio('fire-audio-chime', false),
      act.show('fx16-decoy', 'rise'),
      act.wait(2200),
      act.hide('fx16-decoy', 'fade'),
    ]);
    clickPop(node);
    return node;
  });

  const decoyHint = tipPill('fx16-decoy', '非隐患提示条', 720, 204, 620, 48, '这处很安全，不是隐患——再找找灶台、插线板、毛巾和燃气阀。', 17);

  const resetBtn = extResetBtn('fx16', [['fire_hunt_found', '0'], ['fire_hunt_1', '0'], ['fire_hunt_2', '0'], ['fire_hunt_3', '0'], ['fire_hunt_4', '0']], { x: 470, y: 916, width: 190 });
  const hint = t({
    id: 'fx16-hint', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '先点计时器开始 60 秒倒计时，再点击场景热点；找齐 4 处自动通关，可点「重新开始」。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx16', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  interact(p, 'pageEnter', [
    act.setVar('fire_hunt_found', '0'),
    act.setVar('fire_hunt_1', '0'),
    act.setVar('fire_hunt_2', '0'),
    act.setVar('fire_hunt_3', '0'),
    act.setVar('fire_hunt_4', '0'),
    act.hide('fx16-win', 'none'),
    act.hide('fx16-checklist', 'none'),
    act.hide('fx16-confetti', 'none'),
    act.hide('fx16-decoy', 'none'),
  ]);

  add(
    p, header.kicker, header.num, header.title, header.sub,
    countdown, statusCard, winBanner, checklist, scene,
    ...hazardSpots.flatMap((item) => [item.okNode, item.node]),
    ...decoySpots, decoyHint,
    resetBtn, hint, prev, next, header.footer, confetti,
  );

  extEnterHeader(header);
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(statusCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(scene, 'zoomIn', { startMode: 'delay', delay: 200, duration: 540 });
  [...hazardSpots.map((item) => item.node), ...decoySpots].forEach((spot) => {
    animate(spot, 'zoomIn', { startMode: 'delay', delay: 260, duration: 420 });
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  startLoop(flameIcon, 'sway', 1000, 1800, true);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，厨房是家里最容易起火的地方之一。先点左上角的计时器，开始 60 秒倒计时，然后点击右侧厨房场景里的热点来“找茬”。这幅图里有 4 处真隐患、2 处安全设计：请同学依次找出——灶台上的油锅正在加热却无人看管；插线板同时插满了大功率电器，已经过载；毛巾搭在灶台边，离灶火太近；燃气阀门没有关好、软管也有老化风险。每点中一处，左侧“已找到隐患 x / 4 处”就会加一，找到的地方会变成绿色“已排除”标记。如果点到窗户或冰箱，会提示这是安全做法——开窗通风能散出燃气，冰箱远离灶台摆放。4 处全部找齐，会自动弹出通关横幅、隐患清单和彩带。请学生对照清单，说说每一处该怎么改。时间到了也没关系，点「重新开始」再找一次。',
    goal: '能在一幅厨房场景中识别油锅无人看管、插线板过载、毛巾靠近灶火、燃气阀门未关等隐患，并区分安全做法，体验限时找茬。',
    points: [
      '油锅加热要有人看管，人离开先关火；起火时盖锅盖，绝不能浇水。',
      '插线板不能同时插多个大功率电器，避免过载发热。',
      '毛巾、抹布、纸巾等可燃物要远离灶火与抽油烟机。',
      '燃气用完随手关阀，定期检查软管是否老化开裂。',
      '开窗通风、冰箱远离灶台是安全做法，不算隐患。',
    ],
    question: '你家的厨房里，有没有和图中一样“随手一放”的隐患？该怎么改？',
    answer: '开放回答。例如：抹布搭在灶台边要收好；插线板插满要分插；做完饭要关燃气总阀；人离开灶台前先关火。',
    operation: '点击计时器开始 60 秒倒计时；依次点击场景中 4 处真隐患热点（灶台、插线板、毛巾、燃气阀）与 2 处安全热点（窗户、冰箱）；观察左侧“已找到隐患 x / 4 处”动态文本；找齐查看通关横幅与隐患清单；点「重新开始」重置；点「下一页」进入电动车充电安全。',
    transition: '厨房的隐患找完了，下一站我们到楼道里看一看——电动车的充电安全。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 电动车充电安全

function buildExtEv(): Page {
  const p = page(
    'fire-ext-ev',
    '电动车充电安全',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'blinds', duration: 460, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx17', '17 / 30', '07 生活 · 电动车充电安全 · EV SAFETY', '电动车充电安全：为什么不能“进楼入户、飞线充电”？', '先看一份示例数据，再用“充电三不要”标签页、充电时长滑块和翻卡，弄明白电动车起火有多快、多危险。');

  const barChart = chart({
    id: 'fx17-bar', name: '电动车火灾诱因占比柱状图',
    x: 120, y: 190, width: 700, height: 380,
    chartType: 'bar',
    title: '电动车火灾主要诱因占比（示例数据，%）',
    categories: ['长时间充电', '飞线充电', '电池改装', '楼道停放'],
    series: [{ name: '占比', values: [34, 28, 22, 16], color: C.red }],
    options: {
      palette: [C.red, C.orange, '#E9B44C', '#9AA0A8'],
      showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 100, smooth: false, pointRadius: 5, valuePrefix: '', valueSuffix: '%',
      fontSize: 16, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#C9BFB0', gridColor: '#EEE8DE', barRadius: 10,
      background: '#FFFFFF', radius: 24, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const barCaption = t({
    id: 'fx17-bar-cap', name: '柱状图读图提示', x: 120, y: 578, width: 700, height: 42,
    text: '读图：约三分之一发生在长时间充电时；飞线充电、电池改装、楼道停放紧随其后——把电池带回家、从楼上拉线充电，都是高危动作。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.45, wrap: true },
  });

  const tabsNode = tabs({
    id: 'fx17-tabs', name: '电动车充电三不要标签页', x: 860, y: 190, width: 460, height: 430,
    activeIndex: 0, layout: 'left',
    items: [
      { id: 'fx17-tab-home', label: '不进楼', title: '不进楼、不入户', body: '电动车和电池不进电梯、不进家门、不在楼道与楼梯间停放充电。一旦起火，浓烟会瞬间充满楼梯间，堵住全楼逃生通道。', icon: 'home' },
      { id: 'fx17-tab-line', label: '不飞线', title: '不飞线、不私拉电线', body: '从楼上拉线充电、插座裸露在外，雨天受潮、电线磨损都极易短路。应使用小区集中充电桩，充满及时断电。', icon: 'zap' },
      { id: 'fx17-tab-over', label: '不过充', title: '不过充、不改装', body: '一般充电不宜超过 6～8 小时；私自改装电池、加装大容量电池会让电池过热鼓包，引发热失控，几十秒内就能起火。', icon: 'clock' },
      { id: 'fx17-tab-deal', label: '会处置', title: '冒烟起火了怎么办', body: '发现电池冒烟、有焦糊味：立即切断电源、远离并拨打 119；不要用水浇，不要靠近拍照围观，更不要搬动已冒烟的电池。', icon: 'warning' },
    ],
    style: {
      accent: C.red, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F1ECE2',
      activeTabColor: C.redDeep, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 12, cardRadius: 22, fontSize: 17, titleSize: 21, tabSize: 16,
    },
    shadow: cardShadow,
  });

  const evSlider = slider({
    id: 'fx17-slider', name: '充电时长滑块', x: 20, y: 48, width: 400, height: 96,
    label: '充电时长', min: 0, max: 12, step: 1, value: 6, unit: '小时', decimals: 0,
    showValue: true, variableName: 'fire_ev_hours', syncFromVariable: true,
    trackColor: '#EFE6D8', fillColor: C.orange, thumbColor: C.red, textColor: C.ink, fontSize: 18,
  });
  const sliderCard = group([
    extCard('fx17-slider-bg', 0, 0, 440, 250, C.card, C.rule, 24),
    t({ id: 'fx17-slider-title', name: '滑块卡片标题', x: 20, y: 12, width: 400, height: 34, text: '③ 拖动滑块：模拟充电时长', style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    evSlider,
    t({
      id: 'fx17-readout', name: '充电时长动态判定', x: 20, y: 152, width: 400, height: 86,
      text: "{{fire_ev_hours <= 6 ? '安全区间：建议 6～8 小时内充满断电' : (fire_ev_hours <= 9 ? '注意：长时间充电，电池持续发热，尽量白天有人看护' : '危险：超过 10 小时过充，极易引发电池热失控！')}}",
      style: { fontSize: 16, fontWeight: 700, color: C.redDeep, lineHeight: 1.5, wrap: true },
    }),
  ], { id: 'fx17-slider-card', name: '充电时长滑块卡', x: 1360, y: 190, width: 440, height: 250 });

  const flipCard = flip({
    id: 'fx17-flip', name: '翻转卡 · 电池鼓包',
    x: 1360, y: 460, width: 440, height: 250,
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '电池鼓包了还能继续用吗？', body: '充完电发现电池变鼓、发烫……\n点击翻面看正确做法。', background: '#FFF4EF', color: C.ink, accent: C.red },
    back: { title: '不能！鼓包就是危险信号', body: '电池鼓包、发烫、有焦味，说明内部已异常发热。立即停止充电、移到空旷处，并请家长联系专业维修或更换，绝不能继续使用。', background: '#7A1F1F', color: C.onDark, accent: C.orange },
  });
  hoverLift(flipCard);

  const timelineCard = group([
    extCard('fx17-timeline-bg', 0, 0, 700, 210, C.night2, C.nightLine, 24),
    t({ id: 'fx17-timeline-title', name: '起火速度标题', x: 24, y: 12, width: 650, height: 36, text: '电动车电池起火有多快？（示意）', style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...['0 秒', '30 秒', '100 秒'].flatMap((label, index) => [
      extChip(`fx17-t-chip-${index + 1}`, label, 24, 62 + index * 46, 96, 34, C.orange, '#231400', 15),
      t({
        id: `fx17-t-text-${index + 1}`, name: `起火时间线 ${label}`, x: 136, y: 58 + index * 46, width: 540, height: 42,
        text: ['电池故障冒烟，伴随刺激性气味', '明火窜出，温度迅速升高', '毒烟充满楼道，逃生通道被堵死'][index],
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
    ]),
  ], { id: 'fx17-timeline', name: '电动车起火时间线卡', x: 120, y: 650, width: 700, height: 210 });
  void timelineCard;

  const whyHot = hotspot({
    id: 'fx17-why', name: '热失控热点', x: 1680, y: 726, width: 56, height: 56, label: '为什么',
    tip: '锂电池热失控：电池内部温度升高后，化学反应会不断加速，几十秒内就能喷出高温火焰和有毒气体，普通灭火器很难扑灭，所以预防最重要。',
    color: C.red, labelColor: C.ink, labelPosition: 'top', pulse: true, tipWidth: 320,
  });
  clickPop(whyHot);
  interact(whyHot, 'doubleClick', [act.audio('fire-audio-alert', false)]);
  const whyNote = t({
    id: 'fx17-note', name: '数据说明', x: 1360, y: 736, width: 300, height: 80,
    text: '以上为课堂讨论用示例数据；真实案例里，电动车电池起火常伴随爆燃与大量毒烟。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const { prev, next } = extNav('fx17', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    barChart, barCaption, tabsNode, sliderCard, flipCard, timelineCard, whyHot, whyNote,
    prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(barChart, 'chartReveal', { startMode: 'delay', delay: 140, duration: 1000 });
  animate(barCaption, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 200, duration: 520 });
  animate(sliderCard, 'riseIn', { startMode: 'delay', delay: 240, duration: 520 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(timelineCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(whyHot, 'zoomIn', { startMode: 'delay', delay: 360, duration: 400 });
  animate(whyNote, 'fadeIn', { startMode: 'delay', delay: 360, duration: 400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，电动车方便了生活，但“进楼入户、飞线充电”是极大的火灾隐患。先看左侧柱状图（示例数据）：电动车火灾诱因里，长时间充电约占 34%，飞线充电约 28%，电池改装约 22%，楼道停放约 16%。请学生读出结论：充电环节的问题占了大多数。接着看右侧标签页：不进楼——电池不进电梯、不进家门、不在楼道充电；不飞线——不从楼上拉线，使用集中充电桩；不过充——一般不超过 6～8 小时，不改装电池；会处置——冒烟有焦味先断电、远离、打 119。再请同学拖动「充电时长」滑块，从 6 小时拖到 11 小时，观察下方判定由安全变成危险。翻卡问题的答案是：电池鼓包、发烫绝对不能继续用。最后看左下角时间线：0 秒冒烟、30 秒明火、100 秒毒烟封楼；点击「为什么」热点了解锂电池热失控。',
    goal: '能用数据与标签页说明电动车“不进楼、不飞线、不过充、不改装”的充电要求，理解热失控的危险与正确处置方法。',
    points: [
      '电动车火灾诱因中，长时间充电、飞线充电、电池改装、楼道停放是主要来源（示例数据）。',
      '不进楼：电池不进电梯、不进家门、不在楼道与楼梯间充电。',
      '不飞线、不过充、不改装：集中充电桩充电，6～8 小时内充满断电。',
      '电池鼓包、发烫、有焦味，立即停充、远离并联系维修或更换；冒烟起火先断电、远离、打 119。',
      '锂电池热失控可在几十秒内喷出高温火焰与毒烟，预防远比扑救重要。',
    ],
    question: '为什么说“把电动车电池带回家充电”就是把危险请进门？',
    answer: '家里空间小、可燃物多，电池一旦热失控，几十秒就喷出高温火焰和毒烟；楼梯间、客厅、卧室几乎没有逃生余地，还会连累整栋楼的邻居。',
    operation: '读柱状图并说出主要诱因；切换右侧四个标签页；拖动「充电时长」滑块观察动态判定变化；点击翻卡查看电池鼓包的处理；点击「为什么」热点了解热失控；点「下一页」进入 119 报警接力赛。',
    transition: '电动车起火了第一时间要干什么？报警！接下来进入 119 报警接力赛，看看四步该怎么说。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 119 报警接力赛

function buildExtReportGame(): Page {
  const p = page(
    'fire-ext-report-game',
    '119 报警接力赛',
    { type: 'gradient', color: '#171A20', color2: '#2C2228', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx18', '18 / 30', '07 生活 · 119 报警接力赛 · CALL RELAY', '119 报警接力赛：四步说清楚，顺序不能乱', '火警电话 119 拨通后，要先说什么、再说什么？按正确顺序点击 4 个步骤；点错会有提醒，四步点对自动通关。', { dark: true, titleWidth: 1340 });

  const confetti = effect({
    id: 'fx18-confetti', name: '报警成功彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.orange, C.red, C.greenBright, C.yellow, C.onDark], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const consoleCard = group([
    extCard('fx18-console-bg', 0, 0, 1680, 120, C.night2, C.nightLine, 22),
    icon({ id: 'fx18-console-icon', name: '调度台图标', x: 22, y: 30, width: 60, height: 60, icon: 'bell', color: C.red, strokeWidth: 2.2, background: { type: 'solid', color: '#2A1A1A' }, radius: 16 }),
    t({ id: 'fx18-console-label', name: '调度台标题', x: 98, y: 14, width: 320, height: 30, text: '119 调度台 · 请按顺序说清信息', style: { fontSize: 18, fontWeight: 700, color: C.orange, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
    t({
      id: 'fx18-console-tip', name: '下一步话术提示', x: 98, y: 48, width: 1180, height: 52,
      text: "{{fire_report_step == '0' ? '第 1 步：说清详细地址——学校、街道、门牌号与楼栋楼层' : fire_report_step == '1' ? '第 2 步：说明火情——什么着火、火势大小、有无人员被困' : fire_report_step == '2' ? '第 3 步：报出报警人姓名与联系电话' : fire_report_step == '3' ? '第 4 步：到路口等候，引导消防车进入' : '四步全部完成，报警成功！消防员已出发。'}}",
      style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx18-console-progress', name: '报警接力进度', x: 1300, y: 34, width: 356, height: 52,
      text: '进度 {{fire_report_step}} / 4 · 顺序错误 {{fire_report_wrong}} 次',
      style: { fontSize: 18, fontWeight: 700, color: C.yellow, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'fx18-console', name: '119 调度台', x: 120, y: 186, width: 1680, height: 120 });

  const stepSpecs = [
    { i: 2, label: '说明火情', icon: 'fire', x: 120, y: 330, desc: '什么着火、火势大小、有无人员被困' },
    { i: 1, label: '说清地址', icon: 'home', x: 610, y: 330, desc: '学校、街道、门牌号与楼栋楼层' },
    { i: 4, label: '路口接应', icon: 'flag', x: 120, y: 460, desc: '到路口等候，引导消防车进入' },
    { i: 3, label: '姓名电话', icon: 'user', x: 610, y: 460, desc: '留下报警人姓名与联系电话' },
  ];
  const stepButtons = stepSpecs.map((spec) => {
    const node = btn({
      id: `fx18-btn-${spec.i}`, name: `报警步骤按钮 ${spec.i} · ${spec.label}`, x: spec.x, y: spec.y, width: 470, height: 110,
      label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'scale',
      style: { background: '#1F242C', hoverBackground: '#2D343F', textColor: C.onDark, fontSize: 26, fontWeight: 800, radius: 22, borderColor: C.nightLine, borderWidth: 2, paddingX: 22 },
    });
    interact(node, 'click', [
      act.branch(
        when('fire_report_step', 'eq', String(spec.i - 1)),
        [
          act.setVar('fire_report_step', String(spec.i)),
          act.audio('fire-audio-chime', false),
          act.hide(`fx18-btn-${spec.i}`, 'pop'),
          act.show(`fx18-done-${spec.i}`, 'pop'),
          act.branch(
            when('fire_report_step', 'eq', '4'),
            [
              act.show('fx18-win', 'pop'),
              act.show('fx18-confetti', 'none'),
              act.audio('fire-audio-success', false),
            ],
            [],
          ),
        ],
        [
          act.addVar('fire_report_wrong', '1'),
          act.audio('fire-audio-alert', false),
          act.show('fx18-wrong', 'rise'),
          act.wait(1800),
          act.hide('fx18-wrong', 'fade'),
        ],
      ),
    ]);
    return node;
  });

  const doneCards = stepSpecs.map((spec) => group([
    extCard(`fx18-done-bg-${spec.i}`, 0, 0, 470, 110, '#124A2E', C.greenBright, 22, darkShadow),
    icon({ id: `fx18-done-icon-${spec.i}`, name: `完成图标 ${spec.i}`, x: 20, y: 30, width: 48, height: 48, icon: 'check', color: C.greenBright, strokeWidth: 2.6 }),
    t({ id: `fx18-done-title-${spec.i}`, name: `完成步骤标题 ${spec.i}`, x: 84, y: 16, width: 360, height: 38, text: `第 ${spec.i} 步 · ${spec.label}`, style: { fontSize: 23, fontWeight: 800, color: '#E6FBEF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: `fx18-done-desc-${spec.i}`, name: `完成步骤说明 ${spec.i}`, x: 84, y: 56, width: 366, height: 36, text: spec.desc, style: { fontSize: 16, fontWeight: 500, color: '#B9F5D2', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: `fx18-done-${spec.i}`, name: `第 ${spec.i} 步完成卡`, x: spec.x, y: spec.y, width: 470, height: 110, visible: false }));

  const wrongHint = tipPill('fx18-wrong', '顺序错误提示条', 120, 610, 960, 50, '顺序不对：想一想消防员最先需要知道什么——先说是哪里着火！', 18);
  wrongHint.background = { type: 'solid', color: '#4A2A10', color2: '#4A2A10', angle: 0, opacity: 1 };
  wrongHint.style.color = '#FFE9C9';

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 960, height: 96, radius: 24, fill: { type: 'solid', color: '#124A2E' }, stroke: { color: C.greenBright, width: 2 } }),
    icon({ id: 'fx18-win-icon', name: '通关图标', x: 22, y: 24, width: 48, height: 48, icon: 'trophy', color: C.greenBright, strokeWidth: 2.2 }),
    t({ id: 'fx18-win-title', name: '通关标题', x: 86, y: 12, width: 840, height: 36, text: '四步全部点对！报警成功，消防员已出发。', style: { fontSize: 23, fontWeight: 800, color: '#E6FBEF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx18-win-body', name: '通关说明', x: 86, y: 52, width: 850, height: 34, text: '记住顺序：说清地址 → 说明火情 → 姓名电话 → 路口接应；挂电话后保持电话畅通。', style: { fontSize: 16, fontWeight: 500, color: '#B9F5D2', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'fx18-win', name: '报警成功横幅', x: 120, y: 606, width: 960, height: 96, visible: false });

  const speechCard = group([
    extCard('fx18-speech-bg', 0, 0, 630, 250, C.card, C.rule, 24),
    icon({ id: 'fx18-speech-icon', name: '话术图标', x: 20, y: 18, width: 42, height: 42, icon: 'message', color: C.red, strokeWidth: 2.2, background: { type: 'solid', color: C.redSoft }, radius: 12 }),
    t({ id: 'fx18-speech-title', name: '话术标题', x: 74, y: 18, width: 520, height: 42, text: '标准报警话术（示例）', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'fx18-speech-body', name: '话术正文', x: 24, y: 70, width: 584, height: 162,
      text: '“您好，这里是育才中学教学楼三楼 302 教室，教室电器起火冒烟，有 2 名同学可能被困，我是初三（2）班安全员李明，电话 138****0000，我到校门口接您。”',
      style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.7, wrap: true },
    }),
  ], { id: 'fx18-speech', name: '标准报警话术卡', x: 1170, y: 330, width: 630, height: 250 });

  const rulesCard = group([
    extCard('fx18-rules-bg', 0, 0, 630, 150, C.orangePale, '#F2C98A', 22),
    t({ id: 'fx18-rules-title', name: '报警三不要标题', x: 22, y: 14, width: 540, height: 36, text: '报警三不要', style: { fontSize: 20, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx18-rules-body', name: '报警三不要正文', x: 22, y: 54, width: 588, height: 84, text: '不要抢先挂电话；不要谎报火情；不要到路口围观——要主动到路口等候，引导消防车。', style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.55, wrap: true } }),
  ], { id: 'fx18-rules', name: '报警三不要卡', x: 1170, y: 600, width: 630, height: 150 });

  const rulesHot = hotspot({
    id: 'fx18-hot', name: '119 小知识热点', x: 1720, y: 612, width: 56, height: 56, label: '119', labelPosition: 'left',
    tip: '119 是火警电话，报警免费、全天畅通；谎报火警属于违法行为。报警后要保持电话畅通，方便消防员回拨确认。',
    color: C.red, labelColor: C.ink, pulse: true, tipWidth: 300,
  });
  clickPop(rulesHot);

  const resetBtn = extResetBtn('fx18', [['fire_report_step', '0'], ['fire_report_wrong', '0']], { dark: true, x: 470, y: 916, width: 190 });
  const hint = t({
    id: 'fx18-hint', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '按正确顺序点击 4 个步骤按钮；点错会提示并累计次数；点「重新开始」可重新接力。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx18', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  interact(p, 'pageEnter', [
    act.setVar('fire_report_step', '0'),
    act.setVar('fire_report_wrong', '0'),
    act.hide('fx18-win', 'none'),
    act.hide('fx18-wrong', 'none'),
    act.hide('fx18-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('fire_report_step', '0'), act.setVar('fire_report_wrong', '0'), act.resetPage()], { key: 'r' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    consoleCard, ...stepButtons, ...doneCards, wrongHint, winBanner,
    speechCard, rulesCard, rulesHot, resetBtn, hint, prev, next, header.footer, confetti,
  );

  extEnterHeader(header);
  animate(consoleCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  stepButtons.forEach((item) => {
    animate(item, 'zoomIn', { startMode: 'delay', delay: 220, duration: 460 });
  });
  animate(speechCard, 'riseIn', { startMode: 'delay', delay: 260, duration: 480 });
  animate(rulesCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(rulesHot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 400 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，报警是火场逃生的第一件事。这一页是 119 报警接力赛：屏幕上有 4 个打乱的步骤按钮——说明火情、说清地址、路口接应、姓名电话。请同学按正确顺序点击：第一步先说清详细地址（学校、街道、门牌号、楼栋楼层），第二步说明火情（什么着火、火势大小、有没有人被困），第三步报出报警人姓名与电话号码，第四步到路口等候、引导消防车。点对了，按钮会变成绿色的完成卡，上方“119 调度台”的话术提示也会自动跳到下一步；点错了会提示“先说是哪里着火”，并累计“顺序错误 n 次”。四步全部点对，会弹出“报警成功”横幅和彩带。右侧给出一段标准话术示例，请学生大声读一遍；再记住报警三不要：不要抢先挂电话、不要谎报火情、不要围观。',
    goal: '能按“地址 → 火情 → 姓名电话 → 路口接应”的顺序完成 119 报警，能说出一段完整清晰的报警话术。',
    points: [
      '报警顺序：说清地址 → 说明火情与被困 → 报姓名电话 → 路口接应。',
      '地址要具体：学校、街道、门牌号、楼栋楼层、教室或房间。',
      '火情要说清：什么着火、火势大小、有无人员被困。',
      '留在电话旁保持畅通，到路口引导消防车；不要谎报火警。',
    ],
    question: '如果只知道“学校着火了”，消防员会迟到吗？为什么？',
    answer: '会。学校面积大、楼栋多，没有楼栋楼层和具体房间，消防员要先找位置，浪费宝贵的救援时间。',
    operation: '按正确顺序点击 4 个步骤按钮，观察调度台话术提示与“进度 x / 4 · 顺序错误 n 次”动态变化；故意点错一次看提示；四步点对看报警成功横幅与彩带；点「重新开始」或按 R 重新接力；点击「119」热点查看小知识；点「下一页」进入火场逃生抉择。',
    transition: '报警说清了，接下来看火场里的三个关键抉择——每一步选错，后果都可能不一样。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 火场逃生抉择

function buildExtBranch(): Page {
  const p = page(
    'fire-ext-branch',
    '火场逃生抉择',
    { type: 'gradient', color: '#15171C', color2: '#2A242A', angle: 150 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx19', '19 / 30', '07 生活 · 火场逃生抉择 · ESCAPE CHOICES', '火场抉择：门外传来烟味，你每一步怎么选？', '三个关键抉择，选错会立刻看到后果；每一步都选对，才能安全等到消防员。点击选项按钮开始。', { dark: true, titleWidth: 1340 });

  const spark = effect({
    id: 'fx19-spark', name: '正确选择星光', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.greenBright, C.yellow, C.orange], count: 36, speed: 1, size: 0.95, loop: false, autoPlay: false, visible: false,
  });
  const confetti = effect({
    id: 'fx19-confetti', name: '安全获救彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.greenBright, C.yellow, C.orange, C.onDark], count: 64, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const sceneCard = group([
    extCard('fx19-scene-bg', 0, 0, 520, 590, C.night2, C.nightLine, 26),
    img({
      id: 'fx19-scene-art', name: '教学楼情景插画', x: 20, y: 20, width: 480, height: 270,
      assetId: 'fire-asset-cover', fit: 'cover', radius: 18, border: { color: '#FFFFFF', width: 2, opacity: 1 },
      alt: '校园教学楼夜间情景插画：安全出口指示牌亮着绿光，疏散箭头指向楼下，门缝里渗进灰色烟雾。',
    }),
    t({ id: 'fx19-scene-title', name: '情景标题', x: 24, y: 302, width: 472, height: 40, text: '情景：教学楼三楼教室', style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'fx19-scene-body', name: '情景正文', x: 24, y: 348, width: 472, height: 190,
      text: '下午第二节课，走廊里突然飘来焦糊味，门缝正在渗进灰烟。同学们有点慌，班长看向你——现在每一步选择，都关系到全班的安危。',
      style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
    }),
    t({
      id: 'fx19-scene-progress', name: '抉择进度', x: 24, y: 540, width: 472, height: 36,
      text: '已完成抉择：{{fire_branch_stage}} / 3 步',
      style: { fontSize: 18, fontWeight: 700, color: C.orange, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'fx19-scene', name: '火场情景卡', x: 120, y: 200, width: 520, height: 590 });

  const feedback = group([
    extCard('fx19-fb-bg', 0, 0, 1040, 130, C.orangePale, '#F2C98A', 20),
    icon({ id: 'fx19-fb-icon', name: '反馈图标', x: 18, y: 40, width: 46, height: 46, icon: 'warning', color: C.orangeDeep, strokeWidth: 2.3, background: { type: 'solid', color: '#FFFFFF' }, radius: 13 }),
    t({
      id: 'fx19-fb-text', name: '抉择反馈动态文本', x: 78, y: 16, width: 940, height: 98,
      text: "{{fire_branch_pick == 'q1a' ? '错误：打开房门会让空气对流，烟火瞬间涌进教室。先用手背试门把手温度，再决定开不开门。' : fire_branch_pick == 'q1c' ? '错误：火灾时电梯可能断电、停运，电梯井还会像烟囱一样抽入浓烟。绝不能乘电梯！' : fire_branch_pick == 'q2a' ? '错误：门把手烫手说明门外火势很大，开门会让火焰和高温烟气扑进教室。' : fire_branch_pick == 'q2c' ? '错误：衣柜、床底等封闭空间会被浓烟充满，躲进去反而等不到救援。应退回教室、关门堵缝、窗口呼救。' : fire_branch_pick == 'q3a' ? '错误：三楼跳下极易重伤。固守待援比盲目跳楼安全得多。' : fire_branch_pick == 'q3c' ? '错误：不呼救外面就不知道你们被困。应到窗边挥舞鲜艳衣物、大声呼救，并拨打 119 说清人数。' : '选项已提交，请继续。'}}",
      style: { fontSize: 17, fontWeight: 600, color: C.goldInk, lineHeight: 1.5, wrap: true },
    }),
  ], { id: 'fx19-fb', name: '抉择反馈卡', x: 40, y: 320, width: 1040, height: 130, visible: false });

  const panel = group([
    extCard('fx19-panel-bg', 0, 0, 1120, 590, C.card, C.rule, 26),
    t({
      id: 'fx19-question', name: '当前抉择问题', x: 40, y: 24, width: 1040, height: 96,
      text: "{{fire_branch_stage == '0' ? '第 1 步：正在上课，门缝冒烟、闻到焦糊味，你第一步做什么？' : fire_branch_stage == '1' ? '第 2 步：手背一摸，门把手烫手、门缝浓烟——接下来怎么办？' : fire_branch_stage == '2' ? '第 3 步：退回教室固守待援，怎么让外面知道你们的位置和人数？' : '通关！你的每一步都选对了。'}}",
      style: { fontSize: 28, fontWeight: 800, color: C.ink, lineHeight: 1.4, wrap: true },
    }),
    t({ id: 'fx19-hint', name: '抉择操作提示', x: 40, y: 128, width: 1040, height: 32, text: '点击一个选项按钮——选对了会出现星光，选错了会看到后果说明。', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    feedback,
  ], { id: 'fx19-panel', name: '抉择面板', x: 680, y: 200, width: 1120, height: 590 });

  interface ExtChoiceSpec {
    key: string;
    set: number;
    label: string;
    icon: string;
    x: number;
    y: number;
    correct?: number;
    wrong?: string;
  }
  const optionSpecs: ExtChoiceSpec[] = [
    { key: 'o1a', set: 1, label: '直接开门冲出去', icon: 'fire', x: 720, y: 390, wrong: 'q1a' },
    { key: 'o1b', set: 1, label: '手背试门把手', icon: 'shield', x: 1060, y: 390, correct: 1 },
    { key: 'o1c', set: 1, label: '乘电梯下楼', icon: 'arrowDown', x: 1400, y: 390, wrong: 'q1c' },
    { key: 'o2a', set: 2, label: '用力开门冲出去', icon: 'fire', x: 720, y: 390, wrong: 'q2a' },
    { key: 'o2b', set: 2, label: '退回教室堵门缝', icon: 'shield', x: 1060, y: 390, correct: 2 },
    { key: 'o2c', set: 2, label: '躲进衣柜里', icon: 'lock', x: 1400, y: 390, wrong: 'q2c' },
    { key: 'o3a', set: 3, label: '跳楼逃生', icon: 'arrowDown', x: 720, y: 390, wrong: 'q3a' },
    { key: 'o3b', set: 3, label: '窗边呼救拨 119', icon: 'bell', x: 1060, y: 390, correct: 3 },
    { key: 'o3c', set: 3, label: '躲着不出声', icon: 'eyeOff', x: 1400, y: 390, wrong: 'q3c' },
  ];
  const optionNodes = new Map<string, ButtonNode>();
  for (const spec of optionSpecs) {
    const node = btn({
      id: `fx19-${spec.key}`, name: `抉择选项 · ${spec.label}`, x: spec.x, y: spec.y, width: 310, height: 84,
      label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'scale',
      style: { background: C.night2, hoverBackground: C.night3, textColor: C.onDark, fontSize: 20, fontWeight: 700, radius: 20, borderColor: C.night2, borderWidth: 0, paddingX: 16 },
    });
    if (spec.correct !== undefined) {
      const stage = spec.correct;
      const actions: Action[] = [
        act.hide('fx19-fb', 'fade'),
        act.setVar('fire_branch_stage', String(stage)),
        act.show('fx19-spark', 'none'),
        act.hide(`fx19-opts${stage}`, 'fade'),
      ];
      if (stage < 3) {
        actions.push(
          act.show(`fx19-opts${stage + 1}`, 'pop'),
          act.audio('fire-audio-chime', false),
        );
      } else {
        actions.push(
          act.hide('fx19-panel', 'fade'),
          act.show('fx19-end', 'pop'),
          act.show('fx19-confetti', 'none'),
          act.audio('fire-audio-success', false),
        );
      }
      interact(node, 'click', actions);
    } else {
      interact(node, 'click', [
        act.setVar('fire_branch_pick', spec.wrong ?? ''),
        act.show('fx19-fb', 'rise'),
        act.audio('fire-audio-alert', false),
      ]);
    }
    optionNodes.set(spec.key, node);
  }
  const optionGroup = (set: number, visible: boolean) => group(
    optionSpecs.filter((spec) => spec.set === set).map((spec) => optionNodes.get(spec.key) as ButtonNode),
    { id: `fx19-opts${set}`, name: `第 ${set} 步选项组`, x: 0, y: 0, width: 1920, height: 1080, visible },
  );
  const opts1 = optionGroup(1, true);
  const opts2 = optionGroup(2, false);
  const opts3 = optionGroup(3, false);

  const retryBtn = btn({
    id: 'fx19-retry', name: '再挑战一次按钮', x: 48, y: 420, width: 280, height: 64,
    label: '再挑战一次', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.orange, hoverBackground: '#FFA84A', textColor: '#231400', fontSize: 22, fontWeight: 800, radius: 32, borderColor: C.orange, borderWidth: 0, paddingX: 20 },
  });
  interact(retryBtn, 'click', [act.setVar('fire_branch_stage', '0'), act.setVar('fire_branch_pick', ''), act.resetPage()]);
  const endNextBtn = extGoBtn('fx19-end-next', '继续：油锅起火处置', 360, 420, 380, 64, 'fire-ext-oil', C.greenBright, '#5FE0A8', '#0B2A1C');

  const endCard = group([
    shape('roundRect', { x: 0, y: 0, width: 1120, height: 590, radius: 26, fill: { type: 'solid', color: '#0F3A25' }, stroke: { color: C.greenBright, width: 2 } }),
    icon({ id: 'fx19-end-icon', name: '获救奖杯图标', x: 40, y: 36, width: 72, height: 72, icon: 'trophy', color: C.greenBright, strokeWidth: 2.2 }),
    t({ id: 'fx19-end-title', name: '结局标题', x: 132, y: 38, width: 920, height: 56, text: '安全获救！你守住了这 90 秒', style: { fontSize: 34, fontWeight: 800, color: '#E6FBEF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({
      id: 'fx19-end-body', name: '结局要点', x: 48, y: 140, width: 1020, height: 220,
      text: '① 先试门温：门把手烫手，绝不开门\n② 关门堵缝：用湿毛巾、衣物堵住门缝，并泼水降温\n③ 窗口呼救：拨打 119 说清学校、楼层与人数，挥舞鲜艳衣物\n结局：消防员很快赶到，全班安全撤离，无一人受伤。',
      style: { fontSize: 21, fontWeight: 500, color: '#B9F5D2', lineHeight: 1.9, wrap: true },
    }),
    retryBtn, endNextBtn,
    t({ id: 'fx19-end-note', name: '结局拓展提示', x: 48, y: 512, width: 1020, height: 34, text: '拓展：如果门把手不烫、楼道烟也不浓，就湿毛巾捂口鼻、低姿走楼梯撤离。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'fx19-end', name: '安全获救结局卡', x: 680, y: 200, width: 1120, height: 590, visible: false });

  const resetBtn = extResetBtn('fx19', [['fire_branch_stage', '0'], ['fire_branch_pick', '']], { dark: true, x: 470, y: 916, width: 190 });
  const hint = t({
    id: 'fx19-hint-bar', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '每一步只有一个正确选择；选错可以再选，选对会亮起星光并进入下一步。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx19', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  interact(p, 'pageEnter', [
    act.setVar('fire_branch_stage', '0'),
    act.setVar('fire_branch_pick', ''),
    act.hide('fx19-fb', 'none'),
    act.hide('fx19-end', 'none'),
    act.hide('fx19-spark', 'none'),
    act.hide('fx19-confetti', 'none'),
  ]);

  add(
    p, header.kicker, header.num, header.title, header.sub,
    sceneCard, panel, opts1, opts2, opts3, endCard,
    resetBtn, hint, prev, next, header.footer, spark, confetti,
  );

  extEnterHeader(header);
  animate(sceneCard, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 520 });
  animate(panel, 'zoomIn', { startMode: 'delay', delay: 200, duration: 520 });
  animate(opts1, 'riseIn', { startMode: 'delay', delay: 260, duration: 440 });
  animate(opts2, 'riseIn', { startMode: 'delay', delay: 260, duration: 440 });
  animate(opts3, 'riseIn', { startMode: 'delay', delay: 260, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这一页是火场逃生抉择。请看左边情景：下午第二节课，走廊飘来焦糊味，门缝正在渗进灰烟。接下来有三个抉择，请同学举手抢答，再上台点击选项。第 1 步：你第一步做什么？三个选项：直接开门冲出去、手背试门把手、乘电梯下楼。正确答案是“手背试门把手”——先判断门外火情，绝不能盲目开门，也绝不能乘电梯。第 2 步：门把手烫手、门缝浓烟，怎么办？正确答案是“退回教室堵门缝”——关门堵缝、泼水降温，退回窗边固守待援；开门冲出去和躲衣柜都是错的。第 3 步：怎么让外面知道你们的位置？正确答案是“窗边呼救拨 119”——说清学校、楼层、人数，挥舞鲜艳衣物。每选对一步会亮起星光并进入下一步；选错会弹出后果说明，再选一次就好。三步全对，会出现“安全获救”结局卡与彩带，还可以点「再挑战一次」或继续下一页。',
    goal: '能在“门缝冒烟、门把手烫手”的真实情景中做出正确抉择：先试门温、固守待援、窗口呼救并拨打 119。',
    points: [
      '开门前先用用手背试门把手温度；烫手绝不能开门。',
      '门烫、烟大：退回教室，关紧房门、用湿毛巾或衣物堵缝、泼水降温。',
      '固守待援时到窗边挥舞鲜艳衣物、大声呼救，并拨打 119 说清学校、楼层、人数。',
      '绝不乘电梯、绝不跳楼、不躲进衣柜床底等封闭空间。',
      '若门把手不烫、楼道烟不浓，则湿毛巾捂口鼻、低姿走楼梯撤离。',
    ],
    question: '为什么“门把手烫手”就一定不能开门？',
    answer: '门把手烫手说明门外火焰或高温烟气很近，一开门空气对流会让火焰和浓烟瞬间扑进房间，室内反而比关门固守更危险。',
    operation: '在第 1 步点击三个选项尝试不同结果，正确选项为「手背试门把手」；第 2 步正确选项为「退回教室堵门缝」；第 3 步正确选项为「窗边呼救拨 119」；三步全对查看结局卡、彩带与「再挑战一次」；点「重新开始」重置本页；点「下一页」进入油锅起火处置。',
    transition: '火场中“退回固守”能救命，回到厨房也是一样：油锅起火时，先关火、盖锅盖。下一页我们排一排处置顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 油锅起火处置

function buildExtOil(): Page {
  const p = page(
    'fire-ext-oil',
    '油锅起火处置',
    { type: 'gradient', color: '#FBF5EC', color2: '#F1E4CE', angle: 160 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx20', '20 / 30', '07 生活 · 油锅起火处置 · KITCHEN FIRE', '油锅起火处置：关火、盖盖、不浇水、速撤离', '油锅起火是家庭常见的厨房火情。先把 4 步处置排成正确顺序，再补全“三不”口诀，最后翻卡看看为什么不能用水浇。');

  const sortNode = sortable({
    id: 'fx20-sort',
    name: '油锅起火处置四步排序',
    x: 120, y: 190, width: 660, height: 590,
    prompt: '拖拽排序：油锅起火的正确处置顺序',
    items: [
      { id: 'fx20-sort-1', text: '① 立即关掉燃气阀门，切断火源' },
      { id: 'fx20-sort-2', text: '② 用锅盖或湿抹布沿锅边盖住油锅' },
      { id: 'fx20-sort-3', text: '③ 关掉抽油烟机，不端锅、不浇水' },
      { id: 'fx20-sort-4', text: '④ 火势扩大时立即撤离并拨打 119' },
    ],
    correctOrder: ['fx20-sort-1', 'fx20-sort-2', 'fx20-sort-3', 'fx20-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'fire_oil_sort',
    explanation: '',
    correctText: '排序正确！关火 → 盖锅盖 → 不乱动 → 速撤离。',
    wrongText: '顺序还不对：先关火源，再盖锅盖隔绝空气；不要端锅、不浇水，火大就撤离报警。',
    style: {
      promptColor: C.ink, itemBg: '#FFFFFF', itemBorder: C.rule, itemTextColor: C.ink,
      activeBg: C.orangePale, activeBorder: C.orange, correctColor: C.green, wrongColor: C.redDeep,
      accent: C.red, fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  const fillNode = fillBlank({
    id: 'fx20-fill',
    name: '油锅起火三不口诀填空',
    x: 820, y: 190, width: 700, height: 390,
    prefix: '油锅起火 · 三不口诀',
    question: '补全油锅起火处置口诀：',
    blanks: [
      { id: 'fx20-blank-1', label: '① 不 ______ 浇', placeholder: '一个字', answers: ['水', '用水'], width: 110 },
      { id: 'fx20-blank-2', label: '② 不端锅 ______', placeholder: '如：乱跑', answers: ['乱跑', '跑', '乱动', '移动'], width: 130 },
      { id: 'fx20-blank-3', label: '③ 关火并盖 ______', placeholder: '如：锅盖', answers: ['锅盖', '锅盖或湿抹布', '湿抹布'], width: 140 },
    ],
    explanation: '油锅起火：先关火源，再用锅盖或湿抹布沿锅边盖住，隔绝空气灭火；绝对不能浇水，水会让热油爆溅；也不要端锅乱跑。',
    correctText: '油锅口诀齐！不浇水、不端锅、关火盖锅盖。',
    wrongText: '再检查：不能用水浇；不要端锅乱跑；关火后用锅盖或湿抹布盖住。',
    variableName: 'fire_oil_fill',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      inputBg: '#FBF6EF', inputBorder: '#D9C9B2', focusColor: C.orange, accent: C.red,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 18, questionSize: 22, radius: 22,
    },
    shadow: cardShadow,
  });

  const flipCard = flip({
    id: 'fx20-flip', name: '翻转卡 · 油锅能用水浇吗',
    x: 820, y: 598, width: 700, height: 200,
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '油锅起火能用水浇吗？', body: '水倒进滚烫的油锅会发生什么？\n点击翻面看科学原理。', background: '#FFF4EF', color: C.ink, accent: C.red },
    back: { title: '绝对不能！水会让热油爆溅', body: '水的沸点只有 100℃，遇到几百℃的热油会瞬间汽化膨胀，把燃烧的油溅得到处都是，火势反而更大。', background: '#7A1F1F', color: C.onDark, accent: C.orange },
  });
  hoverLift(flipCard);

  const hint = t({
    id: 'fx20-hint', name: '油锅口诀提示', x: 120, y: 804, width: 900, height: 36,
    text: '口诀：关火 → 盖锅盖 → 不浇水 → 速撤离；火势大了先保命，撤离后拨打 119。',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const { prev, next } = extNav('fx20', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(p, header.kicker, header.num, header.title, header.sub, sortNode, fillNode, flipCard, hint, prev, next, header.footer);

  extEnterHeader(header);
  animate(sortNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 560 });
  animate(fillNode, 'zoomIn', { startMode: 'delay', delay: 200, duration: 540 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 280, duration: 500 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 360, duration: 400 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，油锅起火是家庭厨房最常见也最容易慌乱的火情。第一步，请同学把左边打乱的 4 步拖成正确顺序：① 立即关掉燃气阀门，切断火源；② 用锅盖或湿抹布沿锅边盖住油锅，隔绝空气；③ 关掉抽油烟机，不端锅、不浇水；④ 火势扩大时立即撤离并拨打 119。排好后点「检查」看结果。接着补全右侧“三不”口诀：不**水**浇、不端锅**乱跑**、关火并盖**锅盖**。为什么要这样？请同学翻开下方卡片：水遇到几百℃的热油会瞬间汽化膨胀，把燃烧的油溅得到处都是，火反而更大！所以绝不能用水浇，也不要把着火的锅端来端去。记住顺序口诀：关火 → 盖锅盖 → 不浇水 → 速撤离。',
    goal: '能正确排列油锅起火“关火、盖锅盖、不端锅不浇水、火大撤离报警”的处置顺序，理解不能用水浇的科学原因。',
    points: [
      '油锅起火处置顺序：关火源 → 锅盖或湿抹布盖住 → 关抽油烟机、不端锅不浇水 → 火大撤离并拨 119。',
      '水的沸点只有 100℃，遇热油会瞬间汽化爆溅，使火势扩大。',
      '不要端锅乱跑，避免热油泼洒引燃其他物品。',
      '火势扩大无法控制时，立即撤离并拨打 119，生命第一。',
    ],
    question: '为什么油锅着火时，盖锅盖要“沿锅边”盖下去？',
    answer: '沿锅边缓慢盖下可以让锅盖挡住飞溅的热油并逐渐隔绝空气，直接扣下去容易把燃烧的油挤出来或被烫伤手。',
    operation: '拖动左侧 4 个步骤排好顺序并点「检查」；在右侧填空填入“水”“乱跑”“锅盖”并提交；点击翻转卡查看不能浇水的原因；点「下一页」进入火场决策伪代码。',
    transition: '处置完油锅，我们把视线抬高一点：住高层遇到火灾怎么办？先看一段火场决策“伪代码”。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 高层逃生与火场决策伪代码

function buildExtCode(): Page {
  const p = page(
    'fire-ext-code',
    '火场决策伪代码',
    { type: 'gradient', color: '#F6F8FB', color2: '#E7ECF3', angle: 160 },
    { type: 'cube', duration: 520, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx21', '21 / 30', '07 生活 · 高层逃生与决策伪代码 · CODE THINKING', '高层逃生：读一段“火场决策”伪代码，选出正确输出', '用信息科技里的 if 判断理解火场决策：门温高或有浓烟，就“固守待援”；否则“低姿撤离”。先读代码，再选输出。');

  const codeNode = codeBlock({
    id: 'fx21-code', name: '火场决策伪代码块',
    x: 120, y: 190, width: 720, height: 360,
    language: 'javascript', filename: 'fireDecision.js',
    showHeader: true, showLineNumbers: true, wrap: false,
    highlightLines: [3, 4],
    code: [
      '// 火场逃生决策（伪代码）',
      'function decide(doorHot, smokeHeavy) {',
      '  if (doorHot || smokeHeavy) {',
      "    return '固守待援';   // 关门、堵缝、泼水、窗边呼救",
      '  }',
      "  return '低姿撤离';     // 湿毛巾捂口鼻、走楼梯、不乘电梯",
      '}',
      'console.log(decide(true, true));',
    ].join('\n'),
    style: {
      background: '#0E1B1C', headerBg: '#172423', headerColor: '#B7F0E4', textColor: '#E8F0EC',
      lineNumberColor: '#5B6B67', accent: C.orange, fontSize: 17, lineHeight: 1.55, radius: 18, padding: 20,
    },
    shadow: cardShadow,
  });

  const tipsCard = group([
    extCard('fx21-tips-bg', 0, 0, 720, 236, C.night2, C.nightLine, 22),
    t({ id: 'fx21-tips-title', name: '高层逃生要点标题', x: 24, y: 12, width: 660, height: 36, text: '高层住宅逃生三要点', style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...([
      ['arrowDown', '向下不向上：楼道有烟也要低姿下楼，绝不往楼顶跑。'],
      ['shield', '浓烟封路：退回房间关门堵缝、泼水降温，窗口呼救。'],
      ['warning', '三不：不乘电梯、不跳楼、不贪财物返回火场。'],
    ] as [string, string][]).flatMap(([iconName, text], index) => [
      icon({ id: `fx21-tip-icon-${index + 1}`, name: `逃生要点图标 ${index + 1}`, x: 24, y: 60 + index * 46, width: 30, height: 30, icon: iconName, color: C.orange, strokeWidth: 2.2 }),
      t({ id: `fx21-tip-text-${index + 1}`, name: `逃生要点 ${index + 1}`, x: 66, y: 56 + index * 46, width: 636, height: 40, text, style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ]),
    t({ id: 'fx21-tips-note', name: '逻辑或提示', x: 24, y: 196, width: 660, height: 30, text: '提示：代码中的 || 是“或者”——只要一个条件成立，就执行 if 里的 return。', style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'fx21-tips', name: '高层逃生三要点卡', x: 120, y: 570, width: 720, height: 236 });

  const quizNode = quiz({
    id: 'fx21-quiz',
    name: '伪代码输出选择题',
    x: 880, y: 190, width: 600, height: 540,
    prefix: '',
    question: '运行这段伪代码，console.log 会输出什么？',
    options: [
      { id: 'fx21-opt-a', text: '“固守待援”', correct: true },
      { id: 'fx21-opt-b', text: '“低姿撤离”', correct: false },
      { id: 'fx21-opt-c', text: '“先乘电梯下楼”', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fire_code_quiz',
    explanation: 'decide(true, true)：doorHot 为 true，smokeHeavy 也为 true，doorHot || smokeHeavy 成立，于是返回“固守待援”。若改成 decide(true, false)，因为用的是“或”||，输出仍然是“固守待援”。',
    correctText: '判断正确！两个条件只要有一个成立，结果就是“固守待援”。',
    wrongText: '再读一次条件：doorHot || smokeHeavy，两个都是 true 时走哪一条 return？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#F6F8FB', optionHoverBg: '#E9EEF6', accent: C.orangeDeep,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 20, questionSize: 23, radius: 22,
    },
    shadow: cardShadow,
  });

  const expandNote = t({
    id: 'fx21-note', name: '拓展问题', x: 880, y: 752, width: 640, height: 86,
    text: '拓展：如果把最后一行改成 console.log(decide(true, false))，因为用的是“或”||，输出还是“固守待援”——门先烫手，就不能贸然开门。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const whyHot = hotspot({
    id: 'fx21-hot', name: '逻辑或热点', x: 1690, y: 760, width: 56, height: 56, label: '为什么',
    tip: '|| 是“逻辑或”：只要 doorHot 或 smokeHeavy 有一个为 true，条件就成立，程序会执行 if 里的 return。所以门烫手时，哪怕楼道没烟，也应该固守待援。',
    color: C.orangeDeep, labelColor: C.ink, labelPosition: 'left', pulse: true, tipWidth: 320,
  });
  clickPop(whyHot);
  interact(whyHot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const { prev, next } = extNav('fx21', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(p, header.kicker, header.num, header.title, header.sub, codeNode, tipsCard, quizNode, expandNote, whyHot, prev, next, header.footer);

  extEnterHeader(header);
  animate(codeNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 540 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 200, duration: 500 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 200, duration: 560 });
  animate(expandNote, 'fadeIn', { startMode: 'delay', delay: 320, duration: 420 });
  animate(whyHot, 'zoomIn', { startMode: 'delay', delay: 320, duration: 400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，住高层遇到火灾怎么办？我们先看一段“火场决策伪代码”。代码里 define 了一个函数 decide(doorHot, smokeHeavy)：如果门把手烫（doorHot）或者楼道浓烟重（smokeHeavy），就返回“固守待援”——关门、堵缝、泼水、窗边呼救；否则返回“低姿撤离”——湿毛巾捂口鼻、走楼梯、不乘电梯。最后一行 console.log(decide(true, true))，两个条件都是 true，问问大家输出是什么？正确答案是“固守待援”。这里 | | 表示“或者”，只要一个条件成立就够；所以就算改成 decide(true, false)，输出仍然是“固守待援”。请学生看左下角的三要点：向下不向上、浓烟封路固守待援、不乘电梯不跳楼。点击「为什么」热点可以再看一次逻辑解释。',
    goal: '能读懂简单的 if 判断与逻辑或“||”，并把它和火场“门温 / 浓烟 → 固守待援或低姿撤离”的决策对应起来。',
    points: [
      '伪代码：if (doorHot || smokeHeavy) 返回“固守待援”，否则返回“低姿撤离”。',
      '|| 是逻辑或：两个条件只要有一个成立，整个条件就成立。',
      'decide(true, true) 输出“固守待援”；decide(true, false) 也输出“固守待援”。',
      '高层逃生三要点：向下不向上、浓烟封路固守待援、不乘电梯不跳楼。',
    ],
    question: '如果要把“门烫手才固守，否则低姿撤离”改成“门烫手且有浓烟才固守”，代码里的 || 应该改成什么？',
    answer: '改成 &&（逻辑与），表示两个条件都成立才执行 if 里的 return；此时 decide(true, false) 会走“低姿撤离”。',
    operation: '阅读代码块与高亮行；在选择题中选出输出；点击「为什么」热点查看逻辑或解释；结合左下角卡片说说高层逃生要点；点「下一页」进入实战章节。',
    transition: '学完了生活里的火险与科学原理，接下来进入最后一章——实战闯关，把本领练成肌肉记忆。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 章节页 08 · 实战

function buildExtChapter08(): Page {
  const p = page(
    'fire-ext-ch08',
    '实战：消防闯关与能力检验',
    { type: 'gradient', color: '#0F1418', color2: '#232A30', angle: 145 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx22', '22 / 30', 'CHAPTER 08 · 实战 · FINAL MISSIONS', '实战：消防闯关与综合能力检验', '知识学得怎么样，玩一玩就知道——六关小游戏，把本领练成肌肉记忆。', { dark: true, titleWidth: 1300 });

  const spark = effect({
    id: 'fx22-spark', name: '实战星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.orange, C.yellow, C.red, C.onDark], count: 34, speed: 0.85, size: 0.9, loop: false, autoPlay: true,
  });
  const halo = shape('ellipse', { id: 'fx22-halo', name: '章节装饰圆环', x: 1420, y: 60, width: 400, height: 400, fill: { type: 'none' }, stroke: { color: C.red, width: 2, opacity: 0.28 } });
  const bigNum = t({
    id: 'fx22-big', name: '章节大数字 08', x: 116, y: 244, width: 560, height: 256, text: '08',
    style: { fontSize: 210, fontWeight: 800, color: C.red, letterSpacing: 4, valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'fx22-chapter-title', name: '章节中文标题', x: 120, y: 510, width: 600, height: 88, text: '实战',
    style: { fontSize: 70, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'fx22-chapter-sub', name: '章节副标题', x: 122, y: 606, width: 600, height: 44, text: '六关小游戏 · 综合能力检验',
    style: { fontSize: 27, fontWeight: 600, color: C.orange, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'fx22-desc', name: '章节导语', x: 122, y: 664, width: 540, height: 150,
    text: '火场敲击算、情景快问快答、器材误区翻卡、疏散用时计算、烟气蔓延数据、安全承诺投票——六关各有玩法，每关都能重来。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'fx22-hot', name: '章节任务热点', x: 636, y: 286, width: 56, height: 56, label: '本章任务',
    tip: '本章六关：① 火场敲击算 ② 情景快问快答 ③ 器材误区翻卡 ④ 疏散用时计算 ⑤ 烟气蔓延数据 ⑥ 安全承诺投票，最后还有综合复盘。点下方按钮从第 1 关开始。',
    color: C.yellow, labelColor: C.onDark, labelPosition: 'right', pulse: true, tipWidth: 360,
  });

  const goalSpecs = [
    { id: 'fx22-goal-1', title: '火场敲击算', desc: '算出 2 × 4 的答案，再敲中 8 只地鼠，敲多要重来。', icon: 'target', tint: '#3B2A14', iconColor: C.yellow },
    { id: 'fx22-goal-2', title: '情景快问快答', desc: '三道火场情景选择题，借助 90 秒倒计时练第一反应。', icon: 'zap', tint: '#3B1A18', iconColor: C.red },
    { id: 'fx22-goal-3', title: '投票与复盘', desc: '器材误区翻卡、疏散计算、烟气数据、投票计票与综合复盘。', icon: 'trophy', tint: '#16382A', iconColor: C.greenBright },
  ];
  const goalCards = goalSpecs.map((spec, index) => group([
    extCard(`${spec.id}-bg`, 0, 0, 520, 150, '#1A1F27', C.nightLine, 22, darkShadow),
    icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 24, y: 30, width: 64, height: 64, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
    t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 108, y: 20, width: 380, height: 40, text: spec.title, style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 108, y: 64, width: 386, height: 66, text: spec.desc, style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
  ], { id: spec.id, name: `章节目标卡 ${index + 1}`, x: 700, y: 210 + index * 172, width: 520, height: 150 }));

  const enterBtn = extGoBtn('fx22-enter', '进入第 1 关：火场敲击算', 700, 742, 360, 66, 'fire-ext-mole');
  const { prev, next } = extNav('fx22', { dark: true, nextAccent: C.orange, nextHover: '#FFA84A', nextText: '#231400' });

  add(p, halo, header.kicker, header.num, header.title, header.sub, bigNum, chapterTitle, chapterSub, desc, ...goalCards, hot, enterBtn, prev, next, header.footer, spark);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  goalCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    hoverLift(card);
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  animate(enterBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  clickPop(hot);
  interact(hot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，欢迎来到最后一章——实战：消防闯关与综合能力检验。这一章有六关：第 1 关火场敲击算，算式是“每层 4 个灭火器、2 层共几个”，算出结果就去敲同样数量的地鼠；第 2 关情景快问快答，三道真实场景选择题；第 3 关消防器材误区翻卡；第 4 关疏散用时计算；第 5 关烟气蔓延数据；第 6 关安全承诺投票。点「本章任务」热点可以看到全部关卡说明，点「进入第 1 关：火场敲击算」或「下一页」出发。会玩、会算、会判断，才说明本领真的长在身上。',
    goal: '明确第八章节“实战”的六关任务与玩法，带着“检验学习成果”的心态进入游戏化闯关。',
    points: [
      '六关：火场敲击算、情景快问快答、器材误区翻卡、疏散用时计算、烟气蔓延数据、安全承诺投票。',
      '每一关都与前七章的知识点对应，做错可以重来，重点是弄懂。',
      '通关后还有综合复盘与第 30 页课堂小结、安全承诺。',
    ],
    question: '前七章里，你觉得哪一章最有趣？哪一章还想再练一遍？',
    answer: '开放回答。可记录学生选择，提醒他们对薄弱章节回到对应页面重做。',
    operation: '点击「本章任务」热点查看任务说明；点击「进入第 1 关：火场敲击算」或「下一页」进入第 23 页；点击「上一页」返回第 21 页。',
    transition: '先来算一算：每层 4 个灭火器、2 层共几个？去敲对数量的地鼠吧！',
  });
  return p;
}

// ---------------------------------------------------------------- 23 消防算术打地鼠

function buildExtMole(): Page {
  const p = page(
    'fire-ext-mole',
    '消防算术打地鼠',
    { type: 'gradient', color: '#FBF6EC', color2: '#F1E4CE', angle: 150 },
    { type: 'zoom', duration: 420, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx23', '23 / 30', '08 实战 · 火场敲击算 · WHACK-A-MOLE', '消防算术打地鼠：每层 4 个灭火器，2 层共几个？', '先算出算式的结果，再敲击同样数量的地鼠：敲对数量自动通关，敲多了要重新开始。');

  const confetti = effect({
    id: 'fx23-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.orange, C.red, C.greenBright, C.yellow, C.onDark], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const spark = effect({
    id: 'fx23-spark', name: '敲击星光', x: 760, y: 186, width: 1040, height: 640,
    kind: 'sparkles', colors: [C.yellow, C.orange, C.paper], count: 26, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });

  const questionCard = group([
    extCard('fx23-q-bg', 0, 0, 600, 220, C.card, C.rule, 24),
    extLabel('fx23-q-label', '火情算式 · FIRE MATH', 24, 14, 420, C.redDeep, 17, 28),
    t({
      id: 'fx23-q-text', name: '题目主文案', x: 24, y: 48, width: 552, height: 72,
      text: '每层 4 个灭火器 × 2 层 = ？',
      style: { fontSize: 34, fontWeight: 800, color: C.ink, valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'fx23-q-hint', name: '题目提示', x: 24, y: 126, width: 552, height: 78,
      text: '先算 4 × 2 等于几；结果是多少，就点几只地鼠。',
      style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
    }),
  ], { id: 'fx23-question', name: '题目卡片', x: 120, y: 190, width: 600, height: 220 });

  const flipCard = flip({
    id: 'fx23-flip', name: '算一算提示翻卡',
    x: 120, y: 430, width: 600, height: 150,
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '算不清怎么办？', body: '点一下卡片，看看 4 × 2 怎么算。', background: C.night2, color: C.onDark, accent: C.orange },
    back: { title: '4 + 4 = 8', body: '2 层就是 2 个 4 相加，4 × 2 = 8，所以要敲 8 只地鼠。', background: C.card, color: C.ink, accent: C.red },
  });
  hoverLift(flipCard);

  const progressCard = group([
    extCard('fx23-prog-bg', 0, 0, 600, 120, C.night2, C.nightLine, 24),
    extLabel('fx23-prog-label', '敲击计数 · STRIKE', 24, 10, 320, C.orange, 17, 28),
    t({
      id: 'fx23-prog-text', name: '敲击进度动态文本', x: 24, y: 40, width: 400, height: 56,
      text: '已敲击 {{fire_mole_hits}} / 8',
      style: { fontSize: 34, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'fx23-prog-note', name: '敲击剩余提示', x: 360, y: 56, width: 220, height: 34,
      text: '还差 {{fire_mole_hits >= 8 ? 0 : 8 - fire_mole_hits}} 只',
      style: { fontSize: 19, fontWeight: 600, color: C.yellow, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  ], { id: 'fx23-progress', name: '敲击进度面板', x: 120, y: 600, width: 600, height: 120 });

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 600, height: 96, radius: 48, fill: { type: 'solid', color: C.greenBright }, stroke: { color: C.greenDeep, width: 2 } }),
    icon({ id: 'fx23-win-icon', name: '通关奖杯图标', x: 20, y: 24, width: 48, height: 48, icon: 'trophy', color: '#0B2A1C', strokeWidth: 2.2 }),
    t({ id: 'fx23-win-text', name: '通关文案', x: 80, y: 14, width: 504, height: 68, text: '答对了！4 × 2 = 8，8 只地鼠全部敲中！', style: { fontSize: 21, fontWeight: 800, color: '#0B2A1C', valign: 'middle', lineHeight: 1.4, wrap: true } }),
  ], { id: 'fx23-win', name: '通关横幅', x: 120, y: 738, width: 600, height: 96, visible: false });

  const overHint = t({
    id: 'fx23-over', name: '敲多提示', x: 760, y: 842, width: 1040, height: 48, visible: false,
    text: '敲多啦！目标只有 8 只地鼠，点「重新开始」再算一遍 4 × 2。',
    style: { fontSize: 20, fontWeight: 700, color: C.redDeep, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.redPale },
    padding: 8,
    radius: 24,
  });

  const moleGroups: ReturnType<typeof group>[] = [];
  for (let index = 0; index < 9; index += 1) {
    const n = index + 1;
    const col = index % 3;
    const row = Math.floor(index / 3);
    const moleBtn = btn({
      id: `fx23-btn-${n}`, name: `地鼠 ${n} 敲击按钮`, x: 55, y: 100, width: 130, height: 42,
      label: '敲它', icon: '', iconPosition: 'left', hoverEffect: 'scale',
      style: { background: C.red, hoverBackground: '#EE5248', textColor: '#FFFFFF', fontSize: 19, fontWeight: 700, radius: 21, borderColor: C.red, borderWidth: 0, paddingX: 14 },
    });
    interact(moleBtn, 'click', [
      act.audio('fire-audio-click', false),
      act.addVar('fire_mole_hits', '1'),
      act.hide(`fx23-g-${n}`, 'pop'),
      act.show('fx23-spark', 'none'),
      act.branch(
        when('fire_mole_hits', 'eq', '8'),
        [act.show('fx23-win', 'pop'), act.show('fx23-confetti', 'none'), act.audio('fire-audio-success', false)],
        [act.branch(when('fire_mole_hits', 'gt', '8'), [act.show('fx23-over', 'rise'), act.hide('fx23-win', 'none')], [])],
      ),
    ]);
    const mole = group([
      shape('ellipse', { id: `fx23-shadow-${n}`, name: `地鼠影子 ${n}`, x: 20, y: 116, width: 200, height: 24, fill: { type: 'solid', color: '#02101A', opacity: 0.42 } }),
      shape('ellipse', { id: `fx23-ear-l-${n}`, name: `地鼠左耳 ${n}`, x: 2, y: 2, width: 42, height: 42, fill: { type: 'solid', color: '#E8C29A' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `fx23-ear-r-${n}`, name: `地鼠右耳 ${n}`, x: 196, y: 2, width: 42, height: 42, fill: { type: 'solid', color: '#E8C29A' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `fx23-body-${n}`, name: `地鼠身体 ${n}`, x: 12, y: 0, width: 216, height: 118, fill: { type: 'solid', color: '#D9A066' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `fx23-eye-l-${n}`, name: `地鼠左眼 ${n}`, x: 66, y: 34, width: 24, height: 24, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: `fx23-eye-r-${n}`, name: `地鼠右眼 ${n}`, x: 150, y: 34, width: 24, height: 24, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: `fx23-nose-${n}`, name: `地鼠鼻子 ${n}`, x: 108, y: 62, width: 24, height: 16, fill: { type: 'solid', color: C.red } }),
      shape('rect', { id: `fx23-tooth-l-${n}`, name: `地鼠门牙左 ${n}`, x: 108, y: 82, width: 10, height: 12, radius: 3, fill: { type: 'solid', color: C.paper } }),
      shape('rect', { id: `fx23-tooth-r-${n}`, name: `地鼠门牙右 ${n}`, x: 122, y: 82, width: 10, height: 12, radius: 3, fill: { type: 'solid', color: C.paper } }),
      moleBtn,
    ], {
      id: `fx23-g-${n}`, name: `地鼠 ${n}`, x: 60 + col * 320, y: 60 + row * 170, width: 240, height: 145,
    });
    moleGroups.push(mole);
  }

  const board = group([
    extCard('fx23-board-bg', 0, 0, 1040, 640, '#1F1714', '#5A4636', 28, darkShadow),
    t({ id: 'fx23-board-label', name: '敲击区标题', x: 34, y: 14, width: 500, height: 30, text: 'FIRE DRILL · 火场敲击区', style: { fontSize: 19, fontWeight: 700, color: C.orange, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false } }),
    t({ id: 'fx23-board-tip', name: '敲击区提示', x: 600, y: 14, width: 410, height: 30, text: '每只火情地鼠点一下即可敲击', style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false } }),
    ...moleGroups,
    t({ id: 'fx23-board-note', name: '敲击区说明', x: 34, y: 584, width: 950, height: 34, text: '敲到第 8 只自动通关并撒彩带；敲到第 9 只就会提示“敲多啦”，需要重新开始。', style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } }),
  ], { id: 'fx23-board', name: '地鼠敲击盘面', x: 760, y: 186, width: 1040, height: 640 });

  const resetBtn = extResetBtn('fx23', [['fire_mole_hits', '0']], { x: 470, y: 916, width: 190 });
  const hint = t({
    id: 'fx23-hint', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '点每只地鼠即可计数；敲满 8 只自动通关；点「重新开始」或按 R 可重置。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx23', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  interact(p, 'pageEnter', [
    act.setVar('fire_mole_hits', '0'),
    act.hide('fx23-win', 'none'),
    act.hide('fx23-over', 'none'),
    act.hide('fx23-confetti', 'none'),
    act.hide('fx23-spark', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('fire_mole_hits', '0'), act.resetPage()], { key: 'r' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    questionCard, flipCard, progressCard, winBanner, board, overHint,
    resetBtn, hint, prev, next, header.footer, confetti, spark,
  );

  extEnterHeader(header);
  animate(questionCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 200, duration: 500 });
  animate(board, 'zoomIn', { startMode: 'delay', delay: 220, duration: 520 });
  moleGroups.forEach((mole) => {
    animate(mole, 'riseIn', { startMode: 'delay', delay: 280, duration: 460 });
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这一关是“消防算术打地鼠”。题目是：每层楼有 4 个灭火器，2 层楼一共有多少个？请学生先算一算：4 × 2 = 8，所以一共有 8 个灭火器。算到几，就敲几只地鼠！先请 8 位同学轮流上台，点一下地鼠，每敲一只，左侧“已敲击 x / 8”就加 1，还会闪一下星光。敲到第 8 只时，会出现“答对了”通关横幅、彩带特效和通关提示音。如果手快敲到第 9 只，页面会提示“敲多啦”，这时点「重新开始」或按 R 键，计数清零、9 只地鼠全部复位。如果算不清，可以点左侧「算不清怎么办」翻卡：2 层就是 2 个 4 相加，4 + 4 = 8。',
    goal: '通过“先把算式算对、再敲对数量”的方式，把乘法意义与数量一一对应，并体验变量累加、条件分支、特效与重置本页。',
    points: [
      '4 × 2 表示 2 个 4 相加，4 + 4 = 8，所以敲 8 只地鼠。',
      '每敲一只，变量 fire_mole_hits 累加 1，并隐藏该地鼠；动态文本实时显示“已敲击 x / 8”。',
      '敲满 8 只触发 fire_mole_hits = 8 的分支：显示通关横幅、彩带与通关音。',
      '敲到第 9 只触发“敲多啦”提示；点「重新开始」或按 R 清零变量并恢复全部地鼠。',
    ],
    question: '如果改成“每层 4 个灭火器，3 层楼”，要敲几只地鼠？',
    answer: '4 × 3 = 12，要敲 12 只；这里盘面只有 9 只，可以先算出 12，再想想为什么敲不够——引出数量与盘面数量的区别。',
    operation: '先心算 4 × 2；依次点击 8 只地鼠，观察“已敲击 x / 8”“还差 x 只”、星光与通关横幅；可尝试多点一只看“敲多啦”提示；点「重新开始」或按 R 重置；点击翻卡查看算法；点「下一页」进入情景快问快答。',
    transition: '答对了算术，我们再来三题情景快问快答，看看你对火场的“第一反应”准不准。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 火场情景快问快答

function buildExtQuick(): Page {
  const p = page(
    'fire-ext-quick',
    '火场情景快问快答',
    { type: 'gradient', color: '#F8F5EF', color2: '#EDE6D9', angle: 160 },
    { type: 'slideDown', duration: 340, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx24', '24 / 30', '08 实战 · 火场情景快问快答 · QUICK QUIZ', '火场情景快问快答：三道场景题，考验你的第一反应', '每题三个选项、3 次尝试机会，答错会有提示；借助 90 秒倒计时，练出火场里的正确“第一反应”。');

  const quiz1 = quiz({
    id: 'fx24-quiz1',
    name: '情景一 · 插座冒烟起火',
    x: 120, y: 190, width: 540, height: 520,
    prefix: '',
    question: '情景一：教室里的插座冒烟起火，你首先应该做什么？',
    options: [
      { id: 'fx24-q1-a', text: '立刻用水浇灭', correct: false },
      { id: 'fx24-q1-b', text: '立即切断电源，再用干粉灭火器扑灭', correct: true },
      { id: 'fx24-q1-c', text: '徒手拔掉冒烟的插头', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fire_quick_quiz1',
    explanation: '电器着火必须先切断电源，再使用干粉灭火器或厚衣物覆盖；带电时用水浇会导电触电。',
    correctText: '答对了！先断电，再灭火。',
    wrongText: '再想想：带电的电器着火，能直接用水浇或徒手拔插头吗？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#FBF6EF', optionHoverBg: '#F6EAD9', accent: C.red,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 18, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });
  const quiz2 = quiz({
    id: 'fx24-quiz2',
    name: '情景二 · 楼梯间同学摔倒',
    x: 690, y: 190, width: 540, height: 520,
    prefix: '',
    question: '情景二：疏散下楼时，前面同学不小心摔倒了，你应该？',
    options: [
      { id: 'fx24-q2-a', text: '跨过去继续往前跑', correct: false },
      { id: 'fx24-q2-b', text: '大声提醒后面的人停步，扶起同学', correct: true },
      { id: 'fx24-q2-c', text: '停下来围观发生了什么', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fire_quick_quiz2',
    explanation: '拥挤踩踏常发生在楼梯拐弯处：大声提醒后方停步，扶起同学，才能避免连锁跌倒。',
    correctText: '答对了！先提醒停步，再扶起同学。',
    wrongText: '再想想：有人摔倒时，最怕后面的人不知道，继续往前挤。',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#FBF6EF', optionHoverBg: '#F6EAD9', accent: C.red,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 18, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });
  const quiz3 = quiz({
    id: 'fx24-quiz3',
    name: '情景三 · 浓烟漫进走廊',
    x: 1260, y: 190, width: 540, height: 520,
    prefix: '',
    question: '情景三：浓烟已经漫进走廊，你准备撤离，正确做法是？',
    options: [
      { id: 'fx24-q3-a', text: '直起身子快速冲过走廊', correct: false },
      { id: 'fx24-q3-b', text: '湿毛巾捂住口鼻，弯腰低姿贴墙走', correct: true },
      { id: 'fx24-q3-c', text: '先打开所有窗户让烟散掉', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fire_quick_quiz3',
    explanation: '烟气向上聚集，低处烟少：用折叠的湿毛巾捂住口鼻、弯腰低姿贴墙，沿绿色疏散指示撤离。',
    correctText: '答对了！湿毛巾捂口鼻、弯腰低姿贴墙走。',
    wrongText: '再想想：烟往上走、人往下走，应该保持什么姿势？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#FBF6EF', optionHoverBg: '#F6EAD9', accent: C.red,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 18, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });

  const countdown = timer({
    id: 'fx24-timer', name: '快答 90 秒倒计时', x: 120, y: 740, width: 340, height: 140,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true,
    finishedText: '时间到！说说你的答案吧',
    style: { color: C.ink, bg: '#FFF7F3', borderColor: '#F3C7B8', accent: C.red, fontSize: 40, radius: 20 },
  });

  const rulesCard = group([
    extCard('fx24-rules-bg', 0, 0, 700, 140, C.orangePale, '#F2C98A', 20),
    t({ id: 'fx24-rules-title', name: '快答规则标题', x: 20, y: 12, width: 500, height: 34, text: '快答规则与答题方法', style: { fontSize: 19, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx24-rules-body', name: '快答规则正文', x: 20, y: 50, width: 660, height: 80, text: '每题 3 次机会，答错会给提示与解析，别急着点；先圈出题干中的“首先”“正确做法”等关键词，再排除危险选项。', style: { fontSize: 16, fontWeight: 500, color: C.goldInk, lineHeight: 1.5, wrap: true } }),
  ], { id: 'fx24-rules', name: '快答规则卡', x: 500, y: 740, width: 700, height: 140 });

  const tipBtn = btn({
    id: 'fx24-tip-btn', name: '快答小贴士按钮', x: 1240, y: 784, width: 200, height: 52,
    label: '小贴士', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19 },
  });
  wireTipButton(tipBtn, 'fx24-tip', 'fire-audio-chime');
  const tipNode = tipPill('fx24-tip', '快答小贴士提示条', TIP_X, TIP_Y, TIP_W, TIP_H, '小贴士：读题先圈关键词——“首先”“第一反应”“正确做法”，再排除最危险的选项。', 18);

  const { prev, next } = extNav('fx24', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    quiz1, quiz2, quiz3, countdown, rulesCard, tipBtn, tipNode,
    prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(quiz1, 'zoomIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quiz2, 'riseIn', { startMode: 'delay', delay: 180, duration: 520 });
  animate(quiz3, 'zoomIn', { startMode: 'delay', delay: 220, duration: 520 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 280, duration: 460 });
  animate(rulesCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 460 });
  animate(tipBtn, 'zoomIn', { startMode: 'delay', delay: 320, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，这一页是三题“情景快问快答”。可以先点下方的 90 秒倒计时，给全班 90 秒读完三题并做出判断。第一题：教室里的插座冒烟起火，首先应该做什么？正确答案是 B——立即切断电源，再用干粉灭火器扑灭；用水浇会导电触电，徒手拔冒烟插头也很危险。第二题：疏散下楼时前面的同学摔倒了，应该？正确答案是 B——大声提醒后面的人停步，再扶起同学，防止踩踏。第三题：浓烟已经漫进走廊，正确做法？正确答案是 B——湿毛巾捂住口鼻，弯腰低姿贴墙走；直立快跑会吸入更多浓烟，开窗只会让空气对流助长火势。每题有 3 次机会，答错会有提示和解析，请学生说说其他选项错在哪里。也可以点「小贴士」，记住答题方法：先圈关键词，再排除危险选项。',
    goal: '能在“电器起火、楼梯摔倒、浓烟走廊”三个真实情景中快速做出正确判断，并说明错误选项的危险之处。',
    points: [
      '电器着火：先切断电源，再用干粉灭火器或厚衣物覆盖，不能用水浇。',
      '疏散中有人摔倒：大声提醒后方停步，扶起同学，防止踩踏。',
      '浓烟走廊：湿毛巾捂口鼻、弯腰低姿贴墙，沿疏散指示撤离。',
      '答题方法：圈关键词 → 排除危险选项 → 对照知识点。',
    ],
    question: '为什么“打开所有窗户让烟散掉”在火场里不是好主意？',
    answer: '开窗会让空气对流，把更多新鲜空气送向火源，反而助长火势；同时窗边的烟和高温也会涌回室内。应关门堵缝、窗口呼救。',
    operation: '点计时器开始 90 秒倒计时；依次完成三道情景选择题，尝试答错看提示与解析；点「小贴士」或悬停查看答题方法；点「下一页」进入消防器材误区翻卡。',
    transition: '答完三题，再来翻一翻四张“想当然”的器材使用误区卡。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 消防器材误区翻卡

function buildExtGear(): Page {
  const p = page(
    'fire-ext-gear',
    '消防器材使用误区',
    { type: 'gradient', color: '#F7F4EE', color2: '#EAE3D6', angle: 155 },
    { type: 'flip', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx25', '25 / 30', '08 实战 · 消防器材误区翻卡 · GEAR MYTHS', '消防器材误区翻卡：这些“想当然”的用法，你中招了吗？', '四张翻卡，四个常见的器材使用误区：先自己判断对错，再点击翻面看正确做法；读满 4 张自动撒下彩带。');

  const confetti = effect({
    id: 'fx25-confetti', name: '读满彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.orange, C.red, C.greenBright, C.yellow, C.paper], count: 52, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const gearSpecs = [
    {
      id: 'fx25-card-1',
      frontTitle: '误区一：对准火焰上部喷', frontBody: '有人说：灭火器对着火焰最高处喷就行。\n点击翻面看对不对。',
      backTitle: '错！要对准火焰根部', backBody: '干粉灭火器要站在上风口，对准火焰根部左右扫射、由近及远，才能切断燃烧。',
      fb: '#FFF6F5', fc: C.ink, fa: C.red, bb: '#7A1F1F', ba: C.yellow,
    },
    {
      id: 'fx25-card-2',
      frontTitle: '误区二：压力表红指针也能用', frontBody: '灭火器的压力表指针指在红色区域，还能继续用？\n点击翻面看对不对。',
      backTitle: '错！红区压力不足要更换', backBody: '指针在绿色区域才是正常可用；红区表示压力不足，黄区表示压力偏高，都要报告老师维修或更换。',
      fb: '#FFF8EC', fc: C.ink, fa: C.orangeDeep, bb: '#7A4A0E', ba: C.yellow,
    },
    {
      id: 'fx25-card-3',
      frontTitle: '误区三：消火栓水枪随便对人喷', frontBody: '消火栓水压很大，可以对着人喷水降温？\n点击翻面看对不对。',
      backTitle: '错！高压水柱伤人，电器火灾不能用水', backBody: '消火栓水柱冲击力大且水导电，不能对着人喷，也不能用于电器火灾；应由老师或消防员操作。',
      fb: '#F1F7FF', fc: C.ink, fa: '#3B6FB8', bb: '#173A63', ba: '#8FB8FF',
    },
    {
      id: 'fx25-card-4',
      frontTitle: '误区四：用过的灭火器放着就行', frontBody: '灭火器用过一次，看起来没坏，下次还能再用？\n点击翻面看对不对。',
      backTitle: '错！用过的灭火器要报告补充', backBody: '灭火器一经使用压力就会下降，必须报告老师及时补充或更换，不能当成“还能用”放回原处。',
      fb: '#F6FBF8', fc: C.ink, fa: C.green, bb: '#0F3A25', ba: C.greenBright,
    },
  ];

  const gearCards = gearSpecs.map((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const card = flip({
      id: spec.id, name: `器材误区翻卡 ${index + 1}`,
      x: 120 + col * 840, y: 190 + row * 290, width: 840, height: 270,
      radius: 24, titleSize: 24, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.fb, color: spec.fc, accent: spec.fa },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.bb, color: C.onDark, accent: spec.ba },
    });
    hoverLift(card);
    const varName = `fire_gear_${index + 1}`;
    interact(card, 'click', [
      act.branch(
        when(varName, 'eq', '0'),
        [
          act.setVar(varName, '1'),
          act.addVar('fire_gear_flips', '1'),
          act.audio('fire-audio-click', false),
          act.branch(
            when('fire_gear_flips', 'gte', '4'),
            [act.show('fx25-confetti', 'none'), act.audio('fire-audio-success', false)],
            [],
          ),
        ],
        [],
      ),
    ]);
    return card;
  });

  const resetBtnInStrip = btn({
    id: 'fx25-reset', name: '重新翻读按钮', x: 1300, y: 30, width: 220, height: 60,
    label: '重新翻读', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.night3, hoverBackground: '#333A44', textColor: C.orange, fontSize: 19, fontWeight: 700, radius: 30, borderColor: C.orange, borderWidth: 2, paddingX: 16 },
  });
  interact(resetBtnInStrip, 'click', [
    act.setVar('fire_gear_1', '0'), act.setVar('fire_gear_2', '0'), act.setVar('fire_gear_3', '0'), act.setVar('fire_gear_4', '0'),
    act.setVar('fire_gear_flips', '0'),
    act.resetPage(),
  ]);
  bindPress(resetBtnInStrip, pressClip(resetBtnInStrip));

  const gearHot = hotspot({
    id: 'fx25-hot', name: '压力表热点', x: 1590, y: 34, width: 56, height: 56, label: '压力表', labelPosition: 'top',
    tip: '压力表看指针：绿区正常、红区压力不足、黄区压力偏高。日常还要检查保险销、喷管是否完好，瓶身是否在有效期内。',
    color: C.orange, labelColor: C.onDark, pulse: true, tipWidth: 320,
  });
  clickPop(gearHot);

  const strip = group([
    extCard('fx25-strip-bg', 0, 0, 1680, 120, C.night2, C.nightLine, 22),
    icon({ id: 'fx25-strip-icon', name: '误区提醒图标', x: 24, y: 36, width: 48, height: 48, icon: 'lightbulb', color: C.orange, strokeWidth: 2.2 }),
    t({ id: 'fx25-strip-count', name: '已读卡片动态文本', x: 88, y: 18, width: 600, height: 44, text: '已读误区卡：{{fire_gear_flips}} / 4 张', style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({
      id: 'fx25-strip-state', name: '已读状态提示', x: 88, y: 62, width: 980, height: 36,
      text: "{{fire_gear_flips >= 4 ? '四张都读完了！把正确用法记下来，也提醒身边的同学。' : '翻一翻卡片，看看每个误区的正确做法。'}}",
      style: { fontSize: 17, fontWeight: 600, color: C.yellow, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    resetBtnInStrip,
    gearHot,
  ], { id: 'fx25-strip', name: '误区翻卡进度条', x: 120, y: 770, width: 1680, height: 120 });

  const { prev, next } = extNav('fx25', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  interact(p, 'pageEnter', [
    act.setVar('fire_gear_1', '0'), act.setVar('fire_gear_2', '0'), act.setVar('fire_gear_3', '0'), act.setVar('fire_gear_4', '0'),
    act.setVar('fire_gear_flips', '0'),
    act.hide('fx25-confetti', 'none'),
  ]);

  add(
    p, header.kicker, header.num, header.title, header.sub,
    ...gearCards, strip,
    prev, next, header.footer, confetti,
  );

  extEnterHeader(header);
  gearCards.forEach((card, index) => {
    animate(card, 'zoomIn', { startMode: 'delay', delay: 160 + (index % 2) * 40, duration: 480 });
  });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，消防器材用错了，可能比不用更危险。这一页有四张误区卡，请先自己判断对错，再点击翻面。误区一：灭火器对着火焰上部喷？错！要站在上风口，对准火焰根部左右扫射、由近及远。误区二：压力表指针在红区也能用？错！指针在绿色区域才正常可用，红区压力不足、黄区压力偏高，都要报告老师维修或更换。误区三：消火栓水枪可以对着人喷？错！高压水柱冲击力大而且水导电，不能对着人喷，也不能用于电器火灾。误区四：用过的灭火器放回去下次接着用？错！灭火器一经使用压力会下降，必须报告老师及时补充或更换。每翻一张，下方“已读误区卡 x / 4 张”就加一；读满 4 张会自动撒下彩带。想再来一遍，可以点「重新翻读」。',
    goal: '能辨析灭火器喷射部位、压力表读数、消火栓使用、灭火器使用后处理四个常见误区，说出正确做法。',
    points: [
      '干粉灭火器对准火焰根部左右扫射，站在上风口，保持 3~5 米距离。',
      '压力表指针在绿区才正常；红区压力不足、黄区压力偏高，需维修更换。',
      '消火栓水柱冲击力大且水导电：不能对着人，也不能用于电器火灾。',
      '灭火器一经使用必须报告补充或更换，不能放回原处继续充数。',
    ],
    question: '为什么“用过的灭火器放回去”会带来更大的风险？',
    answer: '用过的灭火器压力已经下降，下一次真正起火时可能喷不出足够干粉，耽误扑救初起火灾的最佳时机，所以必须及时补充或更换。',
    operation: '依次点击四张翻卡判断对错并查看正确做法，观察下方“已读误区卡 x / 4 张”变化；读满 4 张查看彩带；点击「重新翻读」重置；点击「压力表」热点查看检查要点；点「下一页」进入疏散用时计算。',
    transition: '器材会用、用对，还要把时间算清楚——下一页我们来算一算疏散演练的用时。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 疏散用时计算

function buildExtEvac(): Page {
  const p = page(
    'fire-ext-evac',
    '疏散用时计算',
    { type: 'gradient', color: '#F7F6F1', color2: '#E9E5D8', angle: 160 },
    { type: 'push', duration: 380, easing: 'easeOutCubic' },
  );

  const header = extHeader('fx26', '26 / 30', '08 实战 · 疏散用时计算 · TIME & NUMBERS', '疏散用时计算：用数据复盘一场 4 层楼的疏散演练', '看各楼层疏散用时柱状图，算一算 160 人通过安全出口需要多长时间，再想想怎样让疏散更快、更安全。');

  const barChart = chart({
    id: 'fx26-chart', name: '各楼层疏散用时柱状图',
    x: 120, y: 190, width: 700, height: 380,
    chartType: 'bar',
    title: '教学楼各楼层疏散用时（秒，示例数据）',
    categories: ['1 楼', '2 楼', '3 楼', '4 楼'],
    series: [{ name: '用时', values: [45, 68, 92, 118], color: C.orange }],
    options: {
      palette: [C.orange, C.green, C.red, '#9AA0A8'],
      showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 140, smooth: false, pointRadius: 5, valuePrefix: '', valueSuffix: ' 秒',
      fontSize: 16, titleSize: 21, titleColor: C.ink, textColor: C.body,
      axisColor: '#C9BFB0', gridColor: '#EEE8DE', barRadius: 10,
      background: '#FFFFFF', radius: 24, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const barCaption = t({
    id: 'fx26-chart-cap', name: '柱状图读图提示', x: 120, y: 574, width: 700, height: 40,
    text: '读图：楼层越高、离出口越远，用时越长；4 楼约是 1 楼的 2.6 倍——分层分流、就近出口能明显提速。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.45, wrap: true },
  });

  const fillNode = fillBlank({
    id: 'fx26-fill',
    name: '疏散用时计算填空',
    x: 860, y: 190, width: 660, height: 390,
    prefix: '疏散计算 · 算一算',
    question: '某校 4 个班共 160 人，安全出口每分钟可通过 40 人：',
    blanks: [
      { id: 'fx26-blank-1', label: '① 全部通过至少需要 ______ 分钟', placeholder: '数字', answers: ['4', '4分钟', '4 分钟'], width: 110 },
      { id: 'fx26-blank-2', label: '② 若 2 分钟疏散完，每分钟至少要过 ______ 人', placeholder: '数字', answers: ['80', '80人', '80 人'], width: 110 },
      { id: 'fx26-blank-3', label: '③ 到操场后先 ______ 再解散', placeholder: '如：清点', answers: ['清点人数', '清点', '点名', '清点人数并报告'], width: 170 },
    ],
    explanation: '160 ÷ 40 = 4 分钟；160 ÷ 2 = 80 人/分钟；到操场后按班列队清点人数并报告，确认全员到齐才能解散。',
    correctText: '算对了！160 ÷ 40 = 4 分钟；160 ÷ 2 = 80 人/分钟。',
    wrongText: '再检查：160 ÷ 40 = 4；160 ÷ 2 = 80；到操场先清点人数。',
    variableName: 'fire_evac_fill',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      inputBg: '#FBF6EF', inputBorder: '#D9C9B2', focusColor: C.orange, accent: C.orangeDeep,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 17, questionSize: 20, radius: 22,
    },
    shadow: cardShadow,
  });

  const waysCard = group([
    extCard('fx26-ways-bg', 0, 0, 1680, 236, C.card, C.rule, 24),
    t({ id: 'fx26-ways-title', name: '疏散提速标题', x: 28, y: 14, width: 640, height: 38, text: '疏散提速三招（演练复盘）', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...([
      ['users', '提前分工', '前后门分流、班长举牌带队，楼梯口安排引导员。'],
      ['arrowDown', '低姿快走不推挤', '湿毛巾捂口鼻，靠右有序下行，不逆行、不折返。'],
      ['flag', '操场清点报告', '按班列队、清点人数并向老师报告，全员到齐才解散。'],
    ] as [string, string, string][]).flatMap(([iconName, title, desc], index) => {
      const colX = 28 + index * 562;
      return [
        icon({ id: `fx26-way-icon-${index + 1}`, name: `提速招数图标 ${index + 1}`, x: colX, y: 66, width: 46, height: 46, icon: iconName, color: C.orangeDeep, strokeWidth: 2.2, background: { type: 'solid', color: C.orangePale }, radius: 14 }),
        t({ id: `fx26-way-title-${index + 1}`, name: `提速招数标题 ${index + 1}`, x: colX + 58, y: 62, width: 450, height: 36, text: title, style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `fx26-way-desc-${index + 1}`, name: `提速招数说明 ${index + 1}`, x: colX + 58, y: 100, width: 460, height: 96, text: desc, style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true } }),
      ];
    }),
  ], { id: 'fx26-ways', name: '疏散提速三招卡', x: 120, y: 624, width: 1680, height: 236 });

  const whyHot = hotspot({
    id: 'fx26-hot', name: '奔跑危险热点', x: 1712, y: 638, width: 56, height: 56, label: '为什么', labelPosition: 'left',
    tip: '疏散时奔跑过快容易摔倒并引发踩踏，楼梯拐弯处最危险；有序快步走既快又安全，切忌推挤、逆行和折返。',
    color: C.red, labelColor: C.ink, pulse: true, tipWidth: 300,
  });
  clickPop(whyHot);
  interact(whyHot, 'doubleClick', [act.audio('fire-audio-chime', false)]);

  const { prev, next } = extNav('fx26', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(p, header.kicker, header.num, header.title, header.sub, barChart, barCaption, fillNode, waysCard, whyHot, prev, next, header.footer);

  extEnterHeader(header);
  animate(barChart, 'chartReveal', { startMode: 'delay', delay: 140, duration: 1000 });
  animate(barCaption, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(fillNode, 'zoomIn', { startMode: 'delay', delay: 200, duration: 540 });
  animate(waysCard, 'riseIn', { startMode: 'delay', delay: 280, duration: 520 });
  animate(whyHot, 'zoomIn', { startMode: 'delay', delay: 320, duration: 400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，疏散演练不是“跑完了就算”，还要用数据复盘。看左边柱状图（示例数据）：1 楼用时 45 秒，2 楼 68 秒，3 楼 92 秒，4 楼 118 秒。为什么楼层越高用时越长？因为距离出口更远、楼梯间人流交汇更多。再算一算右侧的题：4 个班共 160 人，安全出口每分钟可通过 40 人，全部通过至少需要 160 ÷ 40 = 4 分钟；如果要在 2 分钟内疏散完，每分钟至少要过 160 ÷ 2 = 80 人；到了操场，第一件事是按班清点人数并报告，全员到齐才能解散。最后看左下角“疏散提速三招”：提前分工、低姿快走不推挤、操场清点报告。点击「为什么」热点，记住一条：疏散时不能奔跑，楼梯拐弯处最容易摔伤和踩踏。',
    goal: '能读懂各楼层疏散用时数据，用除法计算疏散最少用时与所需通过速度，知道到操场后要清点人数并报告。',
    points: [
      '数据读图：楼层越高用时越长，4 楼约是 1 楼的 2.6 倍。',
      '160 ÷ 40 = 4 分钟；160 ÷ 2 = 80 人/分钟。',
      '到操场后按班列队清点人数并报告，全员到齐才解散。',
      '提速三招：提前分工、低姿快走不推挤、操场清点报告。',
    ],
    question: '为什么疏散演练要求“快走不奔跑”？',
    answer: '奔跑容易摔倒，楼梯拐弯处还会引发连锁跌倒（踩踏）；有序快步走既能保证速度，又能守住安全，还能让队伍不断流。',
    operation: '读柱状图说出楼层用时差异；完成三道填空并提交；点击「为什么」热点查看奔跑的危险；点「下一页」进入烟气蔓延数据。',
    transition: '人走多快可以算，烟走多快呢？下一页面用折线图看烟气层下降的速度。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 烟气蔓延数据

function buildExtSmoke(): Page {
  const p = page(
    'fire-ext-smoke',
    '烟气蔓延数据',
    { type: 'gradient', color: '#F6F7F4', color2: '#E7ECE7', angle: 160 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx27', '27 / 30', '08 实战 · 烟气蔓延数据 · SMOKE & TIME', '烟气蔓延数据：起火几分钟后，烟气会压到多低？', '看烟气层高度随时间变化的折线图，拖动“起火已过去几分钟”滑块预测危险，再做一道读数题。');

  const lineChart = chart({
    id: 'fx27-chart', name: '烟气层高度折线图',
    x: 120, y: 190, width: 740, height: 400,
    chartType: 'line',
    title: '烟气层高度随时间变化（米，示例数据）',
    categories: ['0 分', '1 分', '2 分', '3 分', '4 分', '5 分'],
    series: [{ name: '烟气层高度', values: [3.0, 2.6, 2.0, 1.3, 0.8, 0.3], color: C.orange }],
    options: {
      palette: [C.orange, C.red, C.green, '#9AA0A8'],
      showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 3.2, smooth: true, pointRadius: 6, valuePrefix: '', valueSuffix: ' m',
      fontSize: 15, titleSize: 20, titleColor: C.ink, textColor: C.body,
      axisColor: '#C9BFB0', gridColor: '#EEE8DE', barRadius: 8,
      background: '#FFFFFF', radius: 24, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartCaption = t({
    id: 'fx27-chart-cap', name: '折线图读图提示', x: 120, y: 598, width: 740, height: 44,
    text: '读图：起火 3 分钟后烟气层降到约 1.3 米，已经低于成人站立高度；5 分钟后只剩约 0.3 米——留给你的时间只有几分钟。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.45, wrap: true },
  });

  const flipCard = flip({
    id: 'fx27-flip', name: '翻转卡 · 烟气为什么下压',
    x: 120, y: 656, width: 740, height: 200,
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么烟气会“压下来”？', body: '热烟气明明往上飘，怎么越积越低？\n点击翻面看原因。', background: '#FFF7E8', color: C.ink, accent: C.orangeDeep },
    back: { title: '上升遇冷、顶棚积聚后向下压', body: '热烟气上升碰到顶棚后向四周扩散、冷却下沉，逐渐形成越来越厚的烟气层；层越低，能见度越差、毒气越浓。', background: '#7A4A0E', color: C.onDark, accent: C.yellow },
  });
  hoverLift(flipCard);

  const evSmokeSlider = slider({
    id: 'fx27-slider', name: '起火时长滑块', x: 20, y: 48, width: 560, height: 96,
    label: '起火已过去几分钟', min: 0, max: 5, step: 1, value: 0, unit: '分钟', decimals: 0,
    showValue: true, variableName: 'fire_smoke_min', syncFromVariable: true,
    trackColor: '#EEF1EE', fillColor: C.orange, thumbColor: C.red, textColor: C.ink, fontSize: 18,
  });
  const sliderCard = group([
    extCard('fx27-slider-bg', 0, 0, 900, 210, C.card, C.rule, 24),
    t({ id: 'fx27-slider-title', name: '滑块卡片标题', x: 20, y: 10, width: 700, height: 34, text: '拖动滑块：起火已经过去几分钟？', style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    evSmokeSlider,
    t({
      id: 'fx27-readout', name: '烟气危险动态判定', x: 20, y: 150, width: 860, height: 46,
      text: "{{fire_smoke_min <= 1 ? '烟气层还高：立即低姿撤离！' : (fire_smoke_min <= 2 ? '烟气快速下降：弯腰捂鼻，沿指示快走' : (fire_smoke_min <= 3 ? '烟气层约 1.3 米：已低于站立高度，必须弯腰低姿' : '浓烟压顶：能见度极低，无法撤离时退回房间关门固守待援'))}}",
      style: { fontSize: 19, fontWeight: 700, color: C.redDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'fx27-slider-card', name: '起火时长滑块卡', x: 900, y: 190, width: 900, height: 210 });

  const quizNode = quiz({
    id: 'fx27-quiz',
    name: '烟气层读数选择题',
    x: 900, y: 430, width: 900, height: 400,
    prefix: '',
    question: '根据折线图，起火 3 分钟后烟气层大约降到多高？',
    options: [
      { id: 'fx27-opt-a', text: '约 2.6 米', correct: false },
      { id: 'fx27-opt-b', text: '约 1.3 米', correct: true },
      { id: 'fx27-opt-c', text: '约 0.3 米', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fire_smoke_quiz',
    explanation: '3 分钟对应约 1.3 米；1 分钟约 2.6 米，5 分钟约 0.3 米。3 分钟时烟气已经低于成人站立高度。',
    correctText: '读图正确！3 分钟约 1.3 米，已低于站立高度。',
    wrongText: '再看横轴找到“3 分”，沿竖线找到曲线上的点，再读纵轴数值。',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#F6F7F4', optionHoverBg: '#EBF0EA', accent: C.orangeDeep,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 20, questionSize: 23, radius: 22,
    },
    shadow: cardShadow,
  });

  const { prev, next } = extNav('fx27', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(p, header.kicker, header.num, header.title, header.sub, lineChart, chartCaption, flipCard, sliderCard, quizNode, prev, next, header.footer);

  extEnterHeader(header);
  animate(lineChart, 'chartReveal', { startMode: 'delay', delay: 140, duration: 1000 });
  animate(chartCaption, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 260, duration: 500 });
  animate(sliderCard, 'riseIn', { startMode: 'delay', delay: 200, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 240, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，火灾中最危险的往往不是火焰，而是烟气。看左侧折线图（示例数据）：起火 0 分钟时烟气层在 3 米高，1 分钟降到约 2.6 米，2 分钟约 2.0 米，3 分钟约 1.3 米，4 分钟约 0.8 米，5 分钟只剩约 0.3 米。也就是说，短短 3 分钟，烟气层就已经低于成年人站立的高度。请同学拖动右侧滑块，从 0 分钟拖到 5 分钟，看下方判定从“立即低姿撤离”变成“必须弯腰低姿”，再到“浓烟压顶、退回房间固守待援”。再完成选择题：3 分钟后烟气层大约降到多高？答案是约 1.3 米。翻卡告诉我们为什么烟会“压下来”：热烟气上升遇顶棚后扩散冷却下沉，形成越来越厚的烟气层。请大家记住：烟气往上走、人往下走，越早撤离越安全。',
    goal: '能读懂烟气层高度随时间变化的折线图，用滑块模拟不同时间点的危险等级，理解“烟气向上聚集、低姿快速撤离”的科学依据。',
    points: [
      '烟气层高度随时间下降：1 分钟约 2.6 米，3 分钟约 1.3 米，5 分钟约 0.3 米。',
      '3 分钟后烟气层低于站立高度，必须弯腰低姿、湿毛巾捂口鼻。',
      '烟气上升遇顶棚后扩散冷却下沉，形成越来越厚的烟气层。',
      '能见度极低无法撤离时，退回房间关门堵缝、窗口呼救。',
    ],
    question: '如果起火 4 分钟后你还在教室里，烟气层约多高？这时该怎么走？',
    answer: '约 0.8 米，已经低于课桌高度附近；必须弯腰低姿甚至匍匐，最好贴近地面沿墙沿绿色指示撤离，不能再直立行走。',
    operation: '读折线图说出各时间点烟气层高度；拖动「起火已过去几分钟」滑块观察动态判定；完成读数选择题；翻卡查看烟气下压原理；点「下一页」进入安全承诺投票。',
    transition: '数据和原理都看清了，最后我们来投一票：家里的第一件消防准备，你会选什么？',
  });
  return p;
}

// ---------------------------------------------------------------- 28 安全承诺投票计票

function buildExtVote(): Page {
  const p = page(
    'fire-ext-vote',
    '安全承诺投票计票',
    { type: 'gradient', color: '#FAF6EF', color2: '#EFE6D7', angle: 158 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx28', '28 / 30', '08 实战 · 安全承诺投票 · CLASS VOTE', '安全承诺投票：家里最该先做哪一件消防准备？', '四选一投票：点选项投票，可多次点击累计票数；右侧实时显示票数与领先选项，点「重置投票」清零。');

  const questionBanner = group([
    extCard('fx28-banner-bg', 0, 0, 1680, 110, C.night2, C.nightLine, 22),
    t({ id: 'fx28-banner-title', name: '投票问题标题', x: 28, y: 14, width: 1620, height: 42, text: '投票问题：如果只能先做一件家庭消防准备，你选哪一件？为什么？', style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx28-banner-sub', name: '投票方式说明', x: 28, y: 60, width: 1620, height: 34, text: '课堂上可请同学举手，老师按票数多次点击对应选项累计；也可以每位同学点一次表达自己的选择。', style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ], { id: 'fx28-banner', name: '投票问题横幅', x: 120, y: 186, width: 1680, height: 110 });

  const voteSpecs = [
    { key: 'A', label: 'A 装一个烟雾报警器', icon: 'bell', x: 120, bg: C.red, hover: '#EE5248', text: '#FFFFFF' },
    { key: 'B', label: 'B 备一具灭火器', icon: 'fire', x: 540, bg: C.orange, hover: '#FFA84A', text: '#231400' },
    { key: 'C', label: 'C 画一张家庭逃生路线图', icon: 'home', x: 960, bg: C.green, hover: '#2DB56E', text: '#FFFFFF' },
    { key: 'D', label: 'D 做一次燃气安全检查', icon: 'shield', x: 1380, bg: C.night2, hover: C.night3, text: C.onDark },
  ];
  const voteButtons = voteSpecs.map((spec) => {
    const node = btn({
      id: `fx28-vote-${spec.key}`, name: `投票选项 ${spec.key}`, x: spec.x, y: 330, width: 390, height: 100,
      label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'scale',
      style: { background: spec.bg, hoverBackground: spec.hover, textColor: spec.text, fontSize: 21, fontWeight: 800, radius: 22, borderColor: spec.bg, borderWidth: 0, paddingX: 18 },
    });
    interact(node, 'click', [
      act.addVar(`fire_vote_${spec.key.toLowerCase()}`, '1'),
      act.setVar('fire_vote_choice', spec.key),
      act.audio('fire-audio-click', false),
    ]);
    bindPress(node, pressClip(node));
    return node;
  });
  void voteButtons;

  const tallyHot = hotspot({
    id: 'fx28-hot', name: '计票说明热点', x: 1584, y: 14, width: 56, height: 56, label: '说明', labelPosition: 'left',
    tip: '每点击一次选项，该选项票数就 +1，可以多次点击累计；动态文本会实时显示四选项票数、当前领先项和我的一票；点「重置投票」清零。',
    color: C.orange, labelColor: C.onDark, pulse: true, tipWidth: 320,
  });
  clickPop(tallyHot);

  const tallyPanel = group([
    extCard('fx28-tally-bg', 0, 0, 1680, 250, C.night2, C.nightLine, 26),
    t({ id: 'fx28-tally-title', name: '计票标题', x: 28, y: 14, width: 400, height: 36, text: '实时计票 · LIVE TALLY', style: { fontSize: 20, fontWeight: 800, color: C.orange, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    tallyHot,
    t({
      id: 'fx28-tally-counts', name: '四选项票数动态文本', x: 28, y: 60, width: 1500, height: 44,
      text: '得票：A 烟雾报警器 {{fire_vote_a}} 票 · B 灭火器 {{fire_vote_b}} 票 · C 逃生路线图 {{fire_vote_c}} 票 · D 燃气检查 {{fire_vote_d}} 票',
      style: { fontSize: 22, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx28-tally-leader', name: '领先选项动态文本', x: 28, y: 112, width: 1500, height: 48,
      text: "{{fire_vote_a + fire_vote_b + fire_vote_c + fire_vote_d == 0 ? '暂无投票 · 点击上方任一选项开始计票' : fire_vote_a >= fire_vote_b && fire_vote_a >= fire_vote_c && fire_vote_a >= fire_vote_d ? '当前领先：A · 烟雾报警器' : fire_vote_b >= fire_vote_c && fire_vote_b >= fire_vote_d ? '当前领先：B · 灭火器' : fire_vote_c >= fire_vote_d ? '当前领先：C · 家庭逃生路线图' : '当前领先：D · 燃气安全检查'}}",
      style: { fontSize: 26, fontWeight: 800, color: C.yellow, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'fx28-tally-mine', name: '我的一票动态文本', x: 28, y: 170, width: 1500, height: 44,
      text: "我的一票：{{fire_vote_choice == 'A' ? 'A · 装一个烟雾报警器' : fire_vote_choice == 'B' ? 'B · 备一具灭火器' : fire_vote_choice == 'C' ? 'C · 画一张家庭逃生路线图' : fire_vote_choice == 'D' ? 'D · 做一次燃气安全检查' : '尚未投票'}}",
      style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ], { id: 'fx28-tally', name: '实时计票面板', x: 120, y: 470, width: 1680, height: 250 });

  const promiseCard = group([
    extCard('fx28-promise-bg', 0, 0, 1680, 130, C.orangePale, '#F2C98A', 22),
    icon({ id: 'fx28-promise-icon', name: '承诺图标', x: 22, y: 40, width: 50, height: 50, icon: 'heart', color: C.red, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
    t({ id: 'fx28-promise-title', name: '承诺延伸标题', x: 86, y: 16, width: 1540, height: 38, text: '投完票，也把承诺带回家', style: { fontSize: 21, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'fx28-promise-body', name: '承诺延伸正文', x: 86, y: 58, width: 1540, height: 56, text: '不管选哪一项，回家都和爸爸妈妈一起做到：装好烟雾报警器、备好灭火器、画好家庭逃生路线图、定期检查燃气，并约定一个小区集合地点。', style: { fontSize: 17, fontWeight: 500, color: C.goldInk, lineHeight: 1.5, wrap: true } }),
  ], { id: 'fx28-promise', name: '承诺延伸卡', x: 120, y: 740, width: 1680, height: 130 });

  const resetBtn = extResetBtn(
    'fx28',
    [['fire_vote_a', '0'], ['fire_vote_b', '0'], ['fire_vote_c', '0'], ['fire_vote_d', '0'], ['fire_vote_choice', '']],
    { x: 470, y: 916, width: 190, label: '重置投票' },
  );
  const hint = t({
    id: 'fx28-hint', name: '操作提示', x: 690, y: 926, width: 900, height: 40,
    text: '点选项投票（可多次累计票数）；点「重置投票」清零；点击「说明」热点看计票规则。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const { prev, next } = extNav('fx28', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  interact(p, 'pageEnter', [
    act.setVar('fire_vote_a', '0'),
    act.setVar('fire_vote_b', '0'),
    act.setVar('fire_vote_c', '0'),
    act.setVar('fire_vote_d', '0'),
    act.setVar('fire_vote_choice', ''),
  ]);

  add(
    p, header.kicker, header.num, header.title, header.sub,
    questionBanner, ...voteButtons, tallyPanel, promiseCard,
    resetBtn, hint, prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(questionBanner, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  voteButtons.forEach((node) => {
    animate(node, 'zoomIn', { startMode: 'delay', delay: 200, duration: 460 });
  });
  animate(tallyPanel, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });
  animate(promiseCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 480, duration: 380 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，学完这么多消防本领，我们来投一票：如果只能先做一件家庭消防准备，你会选哪一件？A 装一个烟雾报警器；B 备一具灭火器；C 画一张家庭逃生路线图；D 做一次燃气安全检查。请同学们举手表达选择，老师按举手人数多次点击对应选项来累计票数。每点一次，选项票数 +1，“得票”一行实时刷新；“当前领先”会自动算出得票最多的选项；下方“我的一票”显示你最后一次的选择。投完后请学生说说理由——烟雾报警器能最早发现火情；灭火器能扑救初起火灾；逃生路线图让全家知道怎么走；燃气检查能从源头消除隐患。其实四件事都重要，回家可以和爸爸妈妈一起完成。点「重置投票」可以清零重新投。',
    goal: '通过投票与实时计票表达对家庭消防准备优先级的判断，并说明理由；能看懂票数、领先项与我的一票等动态数据。',
    points: [
      '四个选项对应四件家庭消防准备：烟雾报警器、灭火器、逃生路线图、燃气检查。',
      '每次点击选项，变量 fire_vote_a/b/c/d 累加 1；动态文本实时显示票数。',
      '“当前领先”通过比较四个票数得出；全为 0 时提示“暂无投票”。',
      '四个人选项都重要，回家和爸爸妈妈一起完成并约定集合地点。',
    ],
    question: '你认为“最早发现火情”和“扑灭初起火灾”哪个更重要？为什么？',
    answer: '开放回答。烟雾报警器能更早发现火情，为撤离和报警争取时间；灭火器适合扑救初起小火。两者互补，条件允许时应同时准备。',
    operation: '点击 A / B / C / D 选项投票，观察“得票”“当前领先”“我的一票”动态变化；多次点击同一选项累计票数；点「重置投票」清零；点击「说明」热点查看计票规则；点「下一页」进入综合复盘。',
    transition: '投完票，我们进入最后一页复盘：把 30 页的知识收成四个关键词，再做一条课后行动。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 综合复盘闯关

function buildExtReview(): Page {
  const p = page(
    'fire-ext-review',
    '综合复盘闯关',
    { type: 'gradient', color: '#F7F5EF', color2: '#EAE4D8', angle: 160 },
    { type: 'blinds', duration: 460, easing: 'easeInOutCubic' },
  );

  const header = extHeader('fx29', '29 / 30', '08 实战 · 综合复盘闯关 · FINAL REVIEW', '综合复盘：四个关键词，把 30 页的安全课装进脑子', '回顾识隐患、会报警、能逃生、不盲从四个关键词，完成一道综合选择题，再选一条课后行动带回家。');

  const tabsNode = tabs({
    id: 'fx29-tabs', name: '四个关键词标签页',
    x: 120, y: 190, width: 780, height: 470,
    activeIndex: 0, layout: 'left',
    items: [
      { id: 'fx29-tab-1', label: '识隐患', title: '识隐患 · 查在前头', body: '插座不过载、明火不靠近可燃物、疏散通道不堆物、电动车电池不进楼——发现隐患早报告、早整改，把火灾挡在发生之前。', icon: 'search' },
      { id: 'fx29-tab-2', label: '会报警', title: '会报警 · 说清四要素', body: '火警 119：说清地址 → 说明火情与被困 → 报姓名电话 → 路口接应；不谎报、不抢先挂电话，报警后保持电话畅通。', icon: 'bell' },
      { id: 'fx29-tab-3', label: '能逃生', title: '能逃生 · 先判后动', body: '开门先试门温；浓烟中湿毛巾捂口鼻、弯腰低姿走楼梯，不乘电梯、不跳楼；门烫固守待援，关门堵缝、窗口呼救并拨 119。', icon: 'arrowDown' },
      { id: 'fx29-tab-4', label: '不盲从', title: '不盲从 · 科学处置', body: '油锅起火不浇水、盖锅盖；电器起火先断电；用过的灭火器要报告补充；用知识代替“想当然”，不传谣、不慌乱。', icon: 'lightbulb' },
    ],
    style: {
      accent: C.red, cardBg: '#FFFFFF', cardBorder: C.rule, tabBg: '#F1ECE2',
      activeTabColor: C.redDeep, tabColor: C.body, titleColor: C.ink, bodyColor: C.body,
      tabRadius: 12, cardRadius: 22, fontSize: 18, titleSize: 22, tabSize: 17,
    },
    shadow: cardShadow,
  });

  const quizNode = quiz({
    id: 'fx29-quiz',
    name: '综合复盘选择题',
    x: 940, y: 190, width: 860, height: 420,
    prefix: '',
    question: '综合题：下面哪一组做法全部正确？',
    options: [
      { id: 'fx29-opt-a', text: '发现火情 → 先拿书包 → 乘电梯下楼', correct: false },
      { id: 'fx29-opt-b', text: '发现火情 → 呼喊并拨 119 → 湿毛巾捂口鼻低姿走楼梯 → 操场集合清点', correct: true },
      { id: 'fx29-opt-c', text: '发现火情 → 躲进卫生间锁门 → 打开窗跳下', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'fire_review_quiz',
    explanation: '正确顺序：先报警呼救 → 湿毛巾捂口鼻低姿走楼梯 → 到操场按班清点。不拿财物、不乘电梯、不跳楼。',
    correctText: '答对了！报警、低姿撤离、到场清点，一步不落。',
    wrongText: '再想想：哪一组既报警、又低姿撤离，还到操场清点了人数？',
    style: {
      questionColor: C.ink, textColor: C.body, cardBg: '#FFFFFF', cardBorder: C.rule,
      optionBg: '#FBF6EF', optionHoverBg: '#F6EAD9', accent: C.red,
      correctColor: C.green, wrongColor: C.redDeep, fontSize: 19, questionSize: 23, radius: 22,
    },
    shadow: cardShadow,
  });

  const actionCard = group([
    extCard('fx29-action-bg', 0, 0, 860, 240, C.night2, C.nightLine, 24),
    t({ id: 'fx29-action-title', name: '课后行动标题', x: 28, y: 14, width: 800, height: 38, text: '课后行动清单：选一条今天就做', style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ...([
      ['home', '和爸爸妈妈一起查一查家里的插线板和电动车充电位置'],
      ['flag', '画一张家庭逃生路线图，并约定小区的集合地点'],
      ['users', '把灭火器“提、拔、握、压、扫”五字诀教给家人'],
    ] as [string, string][]).flatMap(([iconName, text], index) => [
      icon({ id: `fx29-action-icon-${index + 1}`, name: `行动图标 ${index + 1}`, x: 28, y: 66 + index * 54, width: 32, height: 32, icon: iconName, color: C.orange, strokeWidth: 2.2 }),
      t({ id: `fx29-action-text-${index + 1}`, name: `行动条目 ${index + 1}`, x: 74, y: 62 + index * 54, width: 760, height: 42, text, style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ]),
  ], { id: 'fx29-action', name: '课后行动清单卡', x: 940, y: 640, width: 860, height: 240 });

  const backBtn = extGoBtn('fx29-back', '回到情景闯关再练一次', 120, 700, 330, 64, 'fire-page-challenge', C.night2, C.night3, C.onDark);
  const backNote = t({
    id: 'fx29-back-note', name: '复盘提示', x: 470, y: 712, width: 430, height: 40,
    text: '还想再练？回到第 10 页情景闯关，也可点「下一页」进入课堂小结。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: true },
  });

  const { prev, next } = extNav('fx29', { nextAccent: C.red, nextHover: '#EE5248', nextText: '#FFFFFF' });

  add(
    p, header.kicker, header.num, header.title, header.sub,
    tabsNode, quizNode, actionCard, backBtn, backNote,
    prev, next, header.footer,
  );

  extEnterHeader(header);
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 560 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 200, duration: 560 });
  animate(actionCard, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });
  animate(backBtn, 'zoomIn', { startMode: 'delay', delay: 320, duration: 440 });
  animate(backNote, 'fadeIn', { startMode: 'delay', delay: 320, duration: 400 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(header.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  animate(header.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '同学们，30 页的安全课即将收尾，我们用四个关键词做一次复盘。请看左侧标签页：识隐患——插座不过载、明火远离可燃物、通道不堆物、电动车电池不进楼；会报警——火警 119，说清地址 → 火情与被困 → 姓名电话 → 路口接应；能逃生——开门先试门温，浓烟低姿捂鼻走楼梯，门烫固守待援、窗口呼救；不盲从——油锅起火不浇水、电器起火先断电、用过的灭火器要报告补充。接着完成右侧综合题：哪一组做法全部正确？答案是 B——呼喊并拨 119 → 湿毛巾捂口鼻低姿走楼梯 → 操场集合清点。A 选项先拿书包还乘电梯，C 选项锁门跳楼，都危险。最后看课后行动清单，请每位同学选一条今天就做：查家里的插线板与电动车充电位置、画家庭逃生路线图并约定集合地点、把五字诀教给家人。点「回到情景闯关再练一次」可以再练，点「下一页」进入课堂小结与安全承诺。',
    goal: '用四个关键词串联全课要点，完成综合判断题，并把消防知识转化为三条可执行的课后行动。',
    points: [
      '识隐患：查插座、远明火、清通道、电动车电池不进楼。',
      '会报警：119，地址 → 火情 → 姓名电话 → 路口接应。',
      '能逃生：试门温、低姿捂鼻走楼梯、门烫固守待援。',
      '不盲从：油锅不浇水、电器先断电、用过的灭火器要报告补充。',
      '课后行动：查隐患、画路线、教家人五字诀。',
    ],
    question: '把今天学到的知识浓缩成一句口诀，你会怎么说？',
    answer: '开放回答。例如“识隐患、会报警、能逃生、不盲从：先报警、先撤离、不慌张”。',
    operation: '切换左侧四个关键词标签页；完成右侧综合选择题；阅读课后行动清单；点击「回到情景闯关再练一次」返回第 10 页；点「下一页」进入第 30 页课堂小结与安全承诺。',
    transition: '最后，让我们一起做出安全承诺，把今天学到的本领带回家。',
  });
  return p;
}

// ---------------------------------------------------------------- 项目导出
/** 创建“火场逃生：校园消防安全情景课”互动课件模板项目（30 页，1920×1080） */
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
    buildExtChapter06(),
    buildExtFacilities(),
    buildExtSigns(),
    buildExtMatch(),
    buildExtChapter07(),
    buildExtKitchen(),
    buildExtEv(),
    buildExtReportGame(),
    buildExtBranch(),
    buildExtOil(),
    buildExtCode(),
    buildExtChapter08(),
    buildExtMole(),
    buildExtQuick(),
    buildExtGear(),
    buildExtEvac(),
    buildExtSmoke(),
    buildExtVote(),
    buildExtReview(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '火场逃生：校园消防安全情景课',
    description:
      '面向中小学安全教育主题班会的互动课件：从火灾危害与隐患搜查、正确报警 119、灭火器五字诀、逃生姿势与路线、校园疏散演练、家庭消防计划、常见误区辨析、情景闯关，到消防设施与标识翻牌、厨房火患找茬、电动车充电安全、119 报警接力、火场抉择分支、油锅处置、火场敲击算、投票计票与安全承诺，30 页把消防安全知识讲清、练熟、记牢。',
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
      ['fire_facility_topic', ''],
      ['fire_sign_1', '0'],
      ['fire_sign_2', '0'],
      ['fire_sign_3', '0'],
      ['fire_sign_4', '0'],
      ['fire_sign_5', '0'],
      ['fire_sign_6', '0'],
      ['fire_sign_flips', '0'],
      ['fire_facility_match', ''],
      ['fire_facility_quiz', ''],
      ['fire_hunt_found', '0'],
      ['fire_hunt_1', '0'],
      ['fire_hunt_2', '0'],
      ['fire_hunt_3', '0'],
      ['fire_hunt_4', '0'],
      ['fire_ev_hours', '6'],
      ['fire_report_step', '0'],
      ['fire_report_wrong', '0'],
      ['fire_branch_stage', '0'],
      ['fire_branch_pick', ''],
      ['fire_oil_sort', ''],
      ['fire_oil_fill', ''],
      ['fire_code_quiz', ''],
      ['fire_mole_hits', '0'],
      ['fire_quick_quiz1', ''],
      ['fire_quick_quiz2', ''],
      ['fire_quick_quiz3', ''],
      ['fire_gear_1', '0'],
      ['fire_gear_2', '0'],
      ['fire_gear_3', '0'],
      ['fire_gear_4', '0'],
      ['fire_gear_flips', '0'],
      ['fire_evac_fill', ''],
      ['fire_smoke_min', '0'],
      ['fire_smoke_quiz', ''],
      ['fire_vote_a', '0'],
      ['fire_vote_b', '0'],
      ['fire_vote_c', '0'],
      ['fire_vote_d', '0'],
      ['fire_vote_choice', ''],
      ['fire_review_quiz', ''],
    ),
  });

  // 游戏化后处理：火场逃生黄金 90 秒玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    matchingDrag: true,
    theme: 'contrast',
    findPages: ['fire-page-hazards'],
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
      'fire-page-hazards': { index: '01', total: '08', title: '识险', subtitle: '火源隐患大搜查' },
      'fire-page-report': { index: '02', total: '08', title: '报警', subtitle: '119 四要素' },
      'fire-page-extinguisher': { index: '03', total: '08', title: '控火', subtitle: '灭火器使用' },
      'fire-page-escape': { index: '04', total: '08', title: '脱险疏散', subtitle: '逃生姿势与 90 秒演练' },
      'fire-page-challenge': { index: '05', total: '08', title: '情景闯关', subtitle: '四关连闯检验成果' },
      'fire-ext-ch06': { index: '06', total: '08', title: '识器', subtitle: '身边的消防设施与安全标识' },
      'fire-ext-ch07': { index: '07', total: '08', title: '生活', subtitle: '厨房、用电与电动车安全' },
      'fire-ext-ch08': { index: '08', total: '08', title: '实战', subtitle: '消防闯关与综合能力检验' },
    },
    transitions: {
      'fire-page-danger': 'slideLeft',
      'fire-page-drill': 'cube',
      'fire-page-home': 'blinds',
      'fire-page-myths': 'flip',
      'fire-ext-facilities': 'zoom',
      'fire-ext-signs': 'flip',
      'fire-ext-match': 'push',
      'fire-ext-kitchen': 'circle',
      'fire-ext-ev': 'blinds',
      'fire-ext-report-game': 'wipe',
      'fire-ext-branch': 'slideUp',
      'fire-ext-oil': 'slideRight',
      'fire-ext-code': 'cube',
      'fire-ext-mole': 'zoom',
      'fire-ext-quick': 'slideDown',
      'fire-ext-gear': 'flip',
      'fire-ext-evac': 'push',
      'fire-ext-smoke': 'wipe',
      'fire-ext-vote': 'circle',
      'fire-ext-review': 'blinds',
    },
    goalCard: {
      title: '目标：通关消防训练营',
      points: ['认全消防设施与标识', '找齐厨房 4 处隐患', '实战游戏全部通关'],
      minutes: 78,
      rewardPreview: '安全小卫士徽章',
    },
    hook: { text: '火灾发生后，黄金 90 秒该做什么？', x: 160, y: 968, width: 760, height: 60, fill: '#FFD166', color: '#1B1B1B' },
  });
  return project;
}

