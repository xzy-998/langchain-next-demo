/**
 * 内置模板：水循环：一滴水的环球旅行
 * 教学课件（初中地理 / 小学科学拓展），明亮清透的蓝绿科学插画风：
 * 深天蓝与浅湖蓝铺底，薄荷绿与日光黄点缀，用波浪、云朵、山体和太阳拼出循环图解。
 *
 * 页面结构（11 页，1920×1080）：
 * 01 封面          分层海洋与天空、太阳云朵、气泡特效、出发 / 全屏 / 提示音按钮
 * 02 一滴水的家底   环形图看水资源构成，三张翻转卡认识固态 / 液态 / 气态，数字滚动展示关键数据
 * 03 核心循环图     靠形状拼出海洋、陆地、山脉、云层、太阳与雨滴，7 个热点讲解循环环节
 * 04 三种循环类型   标签页对比海陆间、陆地内、海上内循环，步骤条呈现一滴水的旅行路线
 * 05 三种水循环类型 全景 SVG 插画 + 三张翻转卡对比，连线配对环节与类型，再做随堂判断
 * 06 数据观察       双系列折线图对比月降水量与蒸发量，三条影响卡片与雨季 / 旱季热点
 * 07 互动模拟       裸地 / 草地 / 森林切换 + 植被覆盖率滑块与动态文本 + 下渗比例进度条
 * 08 水资源与人类活动 用水量滑块与动态文本 + branch 分支评价、用水结构表、措施填空与节水行动排序
 * 09 海绵城市与节水 四张翻转卡介绍海绵设施，连线配对设施与作用
 * 10 海绵城市与课堂流程 剖面 SVG 插画、探究流程步骤条、设施排序、随堂小测、计时讨论与分层作业
 * 11 随堂检测与小结 选择题、45 秒倒计时、拖拽排序、四条总结、通关音效、彩带与气泡特效
 *
 * 内嵌素材：2 张原创 SVG 图示（水循环全景示意、海绵城市剖面示意）+ 2 段 WAV 课堂提示音。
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
/** 明亮清透的蓝绿科学插画配色 */
const C = {
  deep: '#0A4D68',
  deepDark: '#06364D',
  deepSoft: '#0E5E7D',
  sky: '#38BDF8',
  skySoft: '#7DD3FC',
  skyPale: '#D9F4FD',
  paper: '#F2FBFF',
  paper2: '#DEF4FA',
  card: '#FFFFFF',
  mint: '#7EE0C3',
  mintDeep: '#1FA48C',
  mintDark: '#147A6A',
  mintPale: '#D9F8EE',
  sun: '#FFD166',
  sunDeep: '#D99A1F',
  sunInk: '#8A5A0B',
  coral: '#FF8A65',
  coralDeep: '#C9653F',
  ink: '#0A2635',
  body: '#27546A',
  muted: '#4E7385',
  rule: '#C9E8F2',
  track: '#DCEFF6',
  onDark: '#F4FCFF',
  onDarkSoft: '#CDECF5',
  onDarkMuted: '#9CCFE0',
} as const;

/** 内容卡柔和投影 */
const cardShadow = {
  enabled: true,
  color: '#0A4D68',
  blur: 26,
  offsetX: 0,
  offsetY: 10,
  opacity: 0.1,
};

/** 小卡片投影 */
const softShadow = {
  enabled: true,
  color: '#0A4D68',
  blur: 18,
  offsetX: 0,
  offsetY: 6,
  opacity: 0.08,
};

// ---------------------------------------------------------------- 通用辅助

/** 内容页眉标：统一位于左上角 */
function pageKicker(id: string, text: string, color: string = C.mintDeep): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 120,
    y: 64,
    width: 1180,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题：统一位于眉标下方 */
function pageTitle(id: string, text: string, color: string = C.ink, width = 1320, fontSize = 52): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 98,
    width,
    height: 74,
    text,
    style: { fontSize, fontWeight: 800, color, lineHeight: 1.25, valign: 'middle', wrap: true },
  });
}

/** 内容页导语 / 副标题 */
function pageSub(id: string, text: string, color: string = C.body, width = 1500): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 120,
    y: 180,
    width,
    height: 42,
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
    y: 64,
    width: 180,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 600, color, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 底部品牌字样：统一贴近页脚安全区（y≈980–1030） */
function footerBrand(id: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚品牌',
    x: 630,
    y: 984,
    width: 660,
    height: 34,
    text: '水循环 · 一滴水的环球旅行 · 互动课件 · 共 11 页',
    style: { fontSize: 20, fontWeight: 500, color, letterSpacing: 1, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 浅色内容页底部翻页按钮：上一页 / 下一页 */
function navButtons(pagePrefix: string): { prev: ButtonNode; next: ButtonNode } {
  const prev = btn({
    id: `${pagePrefix}-prev`,
    name: '上一页按钮',
    x: 120,
    y: 920,
    width: 200,
    height: 64,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#FFFFFF',
      hoverBackground: '#E7F7FC',
      textColor: C.deep,
      fontSize: 22,
      fontWeight: 700,
      radius: 32,
      borderColor: '#A9DCEC',
      borderWidth: 2,
      paddingX: 22,
    },
  });
  interact(prev, 'click', [act.prev()]);
  const next = btn({
    id: `${pagePrefix}-next`,
    name: '下一页按钮',
    x: 1600,
    y: 920,
    width: 200,
    height: 64,
    label: '下一页',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.deep,
      hoverBackground: C.deepSoft,
      textColor: C.onDark,
      fontSize: 22,
      fontWeight: 700,
      radius: 32,
      borderColor: C.deep,
      borderWidth: 0,
      paddingX: 22,
    },
  });
  interact(next, 'click', [act.next()]);
  return { prev, next };
}

/** 循环类装饰动画统一使用固定延迟，避免污染入场接续链 */
function startLoop(node: SceneNode, presetId: string, delay: number, duration: number, easing?: 'linear' | 'easeInOutSine'): void {
  animate(node, presetId, {
    startMode: 'delay',
    delay,
    duration,
    ...(easing ? { easing } : {}),
  });
}

/** 点击反馈：自动触发的弹性放大片段 */
function clickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click' });
}

/** 浅底描边小按钮：工具条与提示按钮共用 */
const ghostBtnStyle = {
  background: '#FFFFFF',
  hoverBackground: '#E7F7FC',
  textColor: C.deep,
  fontSize: 20,
  fontWeight: 700,
  radius: 26,
  borderColor: '#A9DCEC',
  borderWidth: 2,
  paddingX: 18,
};

/** 深蓝实心小按钮：强调操作共用 */
const deepBtnStyle = {
  background: C.deep,
  hoverBackground: C.deepSoft,
  textColor: C.onDark,
  fontSize: 20,
  fontWeight: 700,
  radius: 26,
  borderColor: C.deep,
  borderWidth: 0,
  paddingX: 18,
};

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

/** 翻页按钮悬停时显示的提示条（初始隐藏） */
function navTip(id: string, x: number, y: number, width: number, height: number, text: string): TextNode {
  const node = t({
    id,
    name: '翻页操作提示',
    x,
    y,
    width,
    height,
    text,
    padding: 8,
    radius: 16,
    background: { type: 'solid', color: C.deep },
    style: { fontSize: 18, fontWeight: 500, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  node.visible = false;
  return node;
}

/** 内容页提示条（初始隐藏，可被按钮、快捷键或页面事件显隐） */
function tipPill(id: string, name: string, x: number, y: number, width: number, height: number, text: string, fontSize = 19): TextNode {
  const node = t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    padding: 10,
    radius: 20,
    background: { type: 'solid', color: C.deep },
    style: { fontSize, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  node.visible = false;
  return node;
}

/** 为上一页 / 下一页按钮补上悬停提示与按压反馈（不挂双击，避免连续翻页） */
function wireNavButtons(prev: ButtonNode, next: ButtonNode, tipId: string): void {
  const nextClip = pressClip(next);
  const prevClip = pressClip(prev);
  interact(next, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(next, 'hoverLeave', [act.hide(tipId, 'fade')]);
  bindPress(next, nextClip);
  bindPress(prev, prevClip);
}

/** 小贴士按钮：点击切换提示、悬停显隐、双击提示音、按下缩放 */
function wireTipButton(button: ButtonNode, tipId: string): void {
  const clipId = pressClip(button);
  interact(button, 'click', [act.toggle(tipId, 'rise')]);
  interact(button, 'hoverEnter', [act.show(tipId, 'fade')]);
  interact(button, 'hoverLeave', [act.hide(tipId, 'fade')]);
  interact(button, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(button, clipId);
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'wc-cover',
    '封面',
    { type: 'gradient', color: C.deepDark, color2: '#0B5E7D', angle: 140 },
    { type: 'fade', duration: 540, easing: 'easeOutCubic' },
  );

  // 底层：分层海洋波浪与泡沫（形状拼贴，静态铺底）
  const waveBack = shape('ellipse', {
    id: 'wc-cv-wave-back',
    name: '远海波浪',
    x: -260,
    y: 840,
    width: 2440,
    height: 380,
    fill: { type: 'linear', color: '#0E6A88', color2: '#0B5A78', angle: 90, opacity: 0.96 },
  });
  const waveMid = shape('ellipse', {
    id: 'wc-cv-wave-mid',
    name: '中海波浪',
    x: -340,
    y: 902,
    width: 2600,
    height: 360,
    fill: { type: 'linear', color: '#1284A6', color2: '#0E6E8C', angle: 90, opacity: 0.95 },
  });
  const waveFront = shape('ellipse', {
    id: 'wc-cv-wave-front',
    name: '近海波浪',
    x: -200,
    y: 966,
    width: 2320,
    height: 300,
    fill: { type: 'linear', color: '#1AA3C6', color2: '#1284A6', angle: 90, opacity: 0.95 },
  });
  const foamA = shape('ellipse', {
    name: '海面浪花 · 左',
    x: 150,
    y: 892,
    width: 150,
    height: 18,
    fill: { type: 'solid', color: '#B7ECF8', opacity: 0.55 },
  });
  const foamB = shape('ellipse', {
    name: '海面浪花 · 中',
    x: 700,
    y: 872,
    width: 210,
    height: 20,
    fill: { type: 'solid', color: '#B7ECF8', opacity: 0.45 },
  });
  const foamC = shape('ellipse', {
    name: '海面浪花 · 右',
    x: 1420,
    y: 890,
    width: 190,
    height: 18,
    fill: { type: 'solid', color: '#B7ECF8', opacity: 0.45 },
  });

  // 气泡特效：从海面缓缓上浮
  const bubbles = effect({
    id: 'wc-cv-bubbles',
    name: '上浮气泡特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'bubbles',
    colors: [C.mint, C.sky, C.onDark],
    count: 34,
    speed: 0.75,
    size: 1.1,
    loop: true,
    autoPlay: true,
  });

  // 左侧标题内容
  const kicker = t({
    id: 'wc-cv-kicker',
    name: '封面眉标',
    x: 164,
    y: 232,
    width: 520,
    height: 44,
    text: '地球科学 · 互动课件',
    style: { fontSize: 26, fontWeight: 700, color: C.sun, letterSpacing: 5, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rule = shape('rect', {
    id: 'wc-cv-rule',
    name: '标题装饰短线',
    x: 164,
    y: 286,
    width: 56,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.sun },
  });
  const title = t({
    id: 'wc-cv-title',
    name: '主标题 · 水循环',
    x: 152,
    y: 306,
    width: 960,
    height: 196,
    text: '水循环',
    style: { fontSize: 150, fontWeight: 900, color: C.onDark, letterSpacing: 12, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const sub = t({
    id: 'wc-cv-sub',
    name: '副标题 · 一滴水的环球旅行',
    x: 164,
    y: 518,
    width: 900,
    height: 90,
    text: '一滴水的环球旅行',
    style: { fontSize: 62, fontWeight: 800, color: C.mint, letterSpacing: 3, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
  const desc = t({
    id: 'wc-cv-desc',
    name: '封面导语',
    x: 166,
    y: 634,
    width: 780,
    height: 148,
    text: '从海洋出发，化作云、雨与河流，再回到大海。\n跟着一滴水，读懂地球的水循环。\n本课共 11 页，一起走过家底、循环、数据、模拟与海绵城市。',
    style: { fontSize: 25, fontWeight: 400, color: '#CFEAF4', lineHeight: 1.8, wrap: true },
  });
  const cta = btn({
    id: 'wc-cv-cta',
    name: '跟着水滴出发按钮',
    x: 164,
    y: 800,
    width: 336,
    height: 76,
    label: '跟着水滴出发',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: {
      background: C.sun,
      hoverBackground: '#FFE29A',
      textColor: '#083D52',
      fontSize: 28,
      fontWeight: 700,
      radius: 38,
      borderColor: C.sun,
      borderWidth: 0,
      paddingX: 30,
    },
  });
  interact(cta, 'click', [act.goto('wc-earth')]);
  interact(cta, 'hoverEnter', [act.show('wc-cv-tip', 'fade')]);
  interact(cta, 'hoverLeave', [act.hide('wc-cv-tip', 'fade')]);
  bindPress(cta, pressClip(cta));

  const fullBtn = btn({
    id: 'wc-cv-full',
    name: '封面全屏演示按钮',
    x: 520,
    y: 808,
    width: 200,
    height: 60,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#0E6A88',
      hoverBackground: '#1583A6',
      textColor: C.onDark,
      fontSize: 22,
      fontWeight: 700,
      radius: 30,
      borderColor: C.sky,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(fullBtn, pressClip(fullBtn));

  const chimeBtn = btn({
    id: 'wc-cv-chime',
    name: '封面提示音按钮',
    x: 740,
    y: 808,
    width: 164,
    height: 60,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: '#0E6A88',
      hoverBackground: '#1583A6',
      textColor: C.sun,
      fontSize: 22,
      fontWeight: 700,
      radius: 30,
      borderColor: C.sun,
      borderWidth: 2,
      paddingX: 16,
    },
  });
  interact(chimeBtn, 'click', [act.audio('wc-asset-chime', false)]);
  interact(chimeBtn, 'doubleClick', [act.audio('wc-asset-success', false)]);
  interact(chimeBtn, 'hoverEnter', [act.show('wc-cv-tip', 'fade')]);
  interact(chimeBtn, 'hoverLeave', [act.hide('wc-cv-tip', 'fade')]);
  bindPress(chimeBtn, pressClip(chimeBtn));

  const hint = t({
    id: 'wc-cv-hint',
    name: '封面课时提示',
    x: 164,
    y: 892,
    width: 640,
    height: 34,
    text: '共 11 页 · 约 38 分钟 · 按 F 键全屏，按 1 键出发',
    style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 封面右下：本课路线清单与三种循环速览（轻量文本，补充封面信息层次）
  const coverRoute = t({
    id: 'wc-cv-route',
    name: '封面本课路线清单',
    x: 958,
    y: 636,
    width: 246,
    height: 164,
    text: '本课路线\n① 家底与循环\n② 类型与数据\n③ 模拟与用水\n④ 海绵与流程\n⑤ 检测与作业',
    style: { fontSize: 18, fontWeight: 600, color: '#CFEAF4', lineHeight: 1.48, wrap: false },
  });
  const coverLoops = t({
    id: 'wc-cv-loops',
    name: '封面三种循环速览',
    x: 1520,
    y: 652,
    width: 280,
    height: 156,
    text: '三种循环\n海陆间 · 陆地内 · 海上内\n海陆间：更新陆地淡水\n海上内：循环水量最大\n陆地内：补给内陆降水\n三者相互联系 · 动态平衡',
    style: { fontSize: 18, fontWeight: 600, color: '#CFEAF4', lineHeight: 1.42, wrap: false },
  });

  // 右上操作提示卡：悬停按钮、页面进入或点击空白处时显隐
  const tipCard = group(
    [
      shape('roundRect', { name: '封面提示底板', x: 0, y: 0, width: 560, height: 58, radius: 29, fill: { type: 'solid', color: C.deepSoft }, stroke: { color: C.sky, width: 2 } }),
      icon({ name: '提示图标', x: 18, y: 14, width: 30, height: 30, icon: 'lightbulb', color: C.sun, strokeWidth: 2.2 }),
      t({ x: 58, y: 10, width: 490, height: 38, text: '双击按钮可播放提示音 · 按 1 进入第一站 · 按 F 全屏', style: { fontSize: 19, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'wc-cv-tip', name: '封面操作提示卡', x: 1100, y: 812, width: 560, height: 58, visible: false },
  );

  const num = pageNum('wc-cv-num', '01 / 11', C.onDarkMuted);

  // 右侧插画：太阳、云朵与雨滴（放在文字之后，不遮挡左侧内容）
  const sunRays = shape('star', {
    id: 'wc-cv-sun-rays',
    name: '太阳光芒',
    x: 48,
    y: 48,
    width: 324,
    height: 324,
    sides: 12,
    innerRadius: 0.76,
    fill: { type: 'solid', color: C.sun, opacity: 0.5 },
  });
  const sunGroup = group(
    [
      shape('ellipse', { name: '太阳光晕', x: 0, y: 0, width: 420, height: 420, fill: { type: 'solid', color: C.sun, opacity: 0.16 } }),
      sunRays,
      shape('ellipse', {
        name: '太阳圆盘',
        x: 110,
        y: 110,
        width: 200,
        height: 200,
        fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 },
      }),
      shape('ellipse', {
        name: '太阳高光',
        x: 148,
        y: 136,
        width: 62,
        height: 34,
        rotation: -20,
        fill: { type: 'solid', color: '#FFF9E6', opacity: 0.75 },
      }),
    ],
    { id: 'wc-cv-sun', name: '插画 · 太阳', x: 1350, y: 120, width: 420, height: 420 },
  );
  const cloudA = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 56, width: 300, height: 76, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.9 } }),
      shape('ellipse', { name: '云朵左峰', x: 40, y: 22, width: 116, height: 98, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.93 } }),
      shape('ellipse', { name: '云朵中峰', x: 112, y: 0, width: 132, height: 118, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.95 } }),
      shape('ellipse', { name: '云朵右峰', x: 196, y: 30, width: 96, height: 88, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.9 } }),
    ],
    { id: 'wc-cv-cloud-a', name: '插画 · 大云朵', x: 1130, y: 436, width: 300, height: 130 },
  );
  const cloudB = group(
    [
      shape('ellipse', { name: '小云底部', x: 0, y: 40, width: 230, height: 62, fill: { type: 'solid', color: '#F4FCFF', opacity: 0.88 } }),
      shape('ellipse', { name: '小云左峰', x: 30, y: 14, width: 92, height: 80, fill: { type: 'solid', color: '#F4FCFF', opacity: 0.88 } }),
      shape('ellipse', { name: '小云中峰', x: 88, y: 0, width: 104, height: 92, fill: { type: 'solid', color: '#F4FCFF', opacity: 0.9 } }),
      shape('ellipse', { name: '小云右峰', x: 146, y: 22, width: 74, height: 68, fill: { type: 'solid', color: '#F4FCFF', opacity: 0.88 } }),
    ],
    { id: 'wc-cv-cloud-b', name: '插画 · 小云朵', x: 1540, y: 550, width: 230, height: 100 },
  );
  const rainDrops = [0, 1, 2, 3, 4, 5].map((index) =>
    shape('ellipse', {
      name: `雨滴 ${index + 1}`,
      x: [10, 80, 150, 220, 110, 195][index],
      y: [0, 28, 6, 40, 86, 100][index],
      width: 18,
      height: 36,
      rotation: 20,
      fill: { type: 'solid', color: '#7DD3FC', opacity: 0.86 },
    }),
  );
  const rain = group(rainDrops, { id: 'wc-cv-rain', name: '插画 · 雨滴', x: 1210, y: 590, width: 300, height: 160 });

  add(
    p,
    waveBack,
    waveMid,
    waveFront,
    foamA,
    foamB,
    foamC,
    bubbles,
    kicker,
    rule,
    title,
    sub,
    desc,
    cta,
    fullBtn,
    chimeBtn,
    hint,
    sunGroup,
    cloudA,
    cloudB,
    rain,
    coverRoute,
    coverLoops,
    tipCard,
    num,
  );

  // 页面级编排：进入封面后自动弹出操作提示，点击空白处收起；F 全屏、1/2 跳页
  interact(p, 'pageEnter', [act.wait(600), act.show('wc-cv-tip', 'fade'), act.wait(3200), act.hide('wc-cv-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-earth')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-cycle')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-cv-tip', 'fade')]);

  // 入场节奏：以眉标开始，后续片段沿用默认接续节奏；装饰循环放到最后，不影响入场总时长
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(title, 'riseIn', { duration: 700 });
  animate(sub, 'riseIn', { duration: 520 });
  animate(desc, 'fadeIn', { duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 520, duration: 520 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(chimeBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 480 });
  animate(coverRoute, 'riseIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(coverLoops, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  startLoop(sunGroup, 'glow-breathe', 0, 5200);
  startLoop(sunRays, 'spinLoop', 0, 48000, 'linear');
  startLoop(cloudA, 'float-x', 500, 7200);
  startLoop(cloudB, 'float', 900, 5600);
  startLoop(rain, 'float', 700, 4200);
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '同学们好！看右侧的太阳、云朵和雨滴，它们都和今天的主角——水有关。水从海洋出发，飞上天空，变成云和雨，再流回大海，这个过程就是水循环。本课共 11 页，大约 38 分钟。请一位同学猜一猜：一滴海水要经过哪些“驿站”才能回到大海？随后点击「跟着水滴出发」，进入第一站：一滴水的家底；也可以按 F 键全屏，或按数字键 1 直接出发。',
    goal: '用太阳、云朵和雨滴的封面插画激发兴趣，明确本课主题与学习路线，知道水循环是水在海洋、陆地与大气之间的循环运动。',
    points: [
      '水以固态、液态和气态三种形态存在于地球表面与大气中。',
      '水循环把海洋、陆地与大气连成一个整体，太阳辐射是它的主要动力。',
      '本课共 11 页，依次学习水家底、循环环节、三种循环类型、数据观察、互动模拟、水资源利用、海绵城市与随堂检测。',
    ],
    question: '一滴海水要经过哪些“驿站”才能回到大海？',
    answer: '海洋蒸发 → 水汽输送到陆地上空 → 降水 → 地表径流与下渗 → 地下径流回到海洋。',
    operation:
      '点击「跟着水滴出发」进入第 2 页；点击「全屏演示」或按 F 键全屏；点击「提示音」播放内嵌提示音，双击提示音按钮播放答对音效；悬停按钮可查看操作提示，点击空白处收起提示卡，按 1 直接出发、按 2 进入核心循环图。',
    transition: '带着这个猜想，我们一起走进第一站，看看地球上的水都藏在哪里。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 一滴水的家底
function buildEarthPage(): Page {
  const p = page(
    'wc-earth',
    '一滴水的家底',
    { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('wc-earth-kicker', '01 / 地球水家底 · 三种状态 · WATER ON EARTH');
  const title = pageTitle('wc-earth-title', '一滴水的家底：水都藏在哪里？');
  const sub = pageSub('wc-earth-sub', '地球上的水分布在海洋、冰川、地下与大气中，形态不同、角色各异——先来认一认它们的家底。', C.body, 1560);
  const num = pageNum('wc-earth-num', '02 / 11');

  // 左侧环形图：地球水资源构成（教学示意）
  const donut = chart({
    id: 'wc-earth-donut',
    name: '地球水资源构成环形图',
    x: 120,
    y: 232,
    width: 780,
    height: 600,
    chartType: 'donut',
    title: '地球水资源构成（占总水量 % · 教学示意）',
    categories: ['海洋水', '冰川与永久积雪', '地下水', '湖泊河流与大气水'],
    series: [{ name: '占总水量', values: [97, 2, 0.9, 0.1], color: C.deep }],
    options: {
      palette: [C.deep, C.sky, C.mint, C.sun],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 20,
      titleSize: 24,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#9CC6D6',
      gridColor: '#E1F1F7',
      donutInner: 0.58,
      background: '#FFFFFF',
      radius: 28,
      padding: 28,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  // 环形图支持双击播放提示音，方便教师在讲评水资源构成时呼应课堂节奏
  interact(donut, 'doubleClick', [act.audio('wc-asset-chime', false)]);

  // 右上三张翻转卡片：固态 / 液态 / 气态
  const flipSolid = flip({
    id: 'wc-flip-solid',
    name: '翻转卡 · 固态的水',
    x: 920,
    y: 232,
    width: 280,
    height: 384,
    radius: 26,
    titleSize: 30,
    bodySize: 21,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '固态 · 冰',
      body: '冰川、积雪与极地冰盖中的水。\n温度低于 0℃ 时水会结冰。\n点击翻面看作用。',
      background: '#EAF7FF',
      color: C.ink,
      accent: '#1F86D6',
    },
    back: {
      title: '固态 · 水库',
      body: '冰川与积雪储存大量淡水；融化后补给河流与地下水。',
      background: C.deepSoft,
      color: C.onDark,
      accent: C.sun,
    },
  });
  const flipLiquid = flip({
    id: 'wc-flip-liquid',
    name: '翻转卡 · 液态的水',
    x: 1220,
    y: 232,
    width: 280,
    height: 384,
    radius: 26,
    titleSize: 30,
    bodySize: 21,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '液态 · 水',
      body: '海洋、河流、湖泊与地下水。\n液态水会流动、下渗，也能蒸发。\n点击翻面看作用。',
      background: '#E3F6FF',
      color: C.ink,
      accent: '#1F86D6',
    },
    back: {
      title: '液态 · 流动',
      body: '液态水流动、下渗，受热后蒸发成水汽；海洋约占地球总水量的 97%。',
      background: C.deep,
      color: C.onDark,
      accent: C.mint,
    },
  });
  const flipGas = flip({
    id: 'wc-flip-gas',
    name: '翻转卡 · 气态的水',
    x: 1520,
    y: 232,
    width: 280,
    height: 384,
    radius: 26,
    titleSize: 30,
    bodySize: 21,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '气态 · 水汽',
      body: '看不见的水汽飘在空中，\n是云和雨的前身。\n点击翻面看作用。',
      background: '#E6FBF5',
      color: C.ink,
      accent: C.mintDeep,
    },
    back: {
      title: '气态 · 成云',
      body: '水汽随大气输送到远方，遇冷凝结成小水滴或小冰晶，聚集成云并降水。',
      background: C.mintDark,
      color: C.onDark,
      accent: C.sun,
    },
  });
  [flipSolid, flipLiquid, flipGas].forEach((card) => animate(card, 'hoverLift'));

  // 右下两张数据卡：数字滚动展示关键比例
  const counterArea = t({
    name: '地表覆盖数字',
    x: 24,
    y: 64,
    width: 382,
    height: 88,
    text: '71%',
    counter: { from: 0, to: 71, decimals: 0, separator: false, prefix: '', suffix: '%' },
    style: { fontSize: 62, fontWeight: 800, color: C.deep, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const statArea = group(
    [
      shape('roundRect', { name: '数据卡底板', x: 0, y: 0, width: 430, height: 196, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ name: '地球图标', x: 24, y: 16, width: 48, height: 48, icon: 'globe', color: '#1F86D6', strokeWidth: 2, background: { type: 'solid', color: '#E3F5FF' }, radius: 16 }),
      t({ x: 90, y: 16, width: 316, height: 42, text: '地表被水覆盖', style: { fontSize: 22, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      counterArea,
      t({ x: 24, y: 152, width: 382, height: 38, text: '约占地球表面积 · 教学示意', style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-stat-area', name: '数据卡 · 地表覆盖', x: 920, y: 632, width: 430, height: 196 },
  );

  const counterOcean = t({
    name: '海洋水占比数字',
    x: 24,
    y: 64,
    width: 382,
    height: 88,
    text: '97%',
    counter: { from: 0, to: 97, decimals: 0, separator: false, prefix: '', suffix: '%' },
    style: { fontSize: 62, fontWeight: 800, color: C.mintDark, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const statOcean = group(
    [
      shape('roundRect', { name: '数据卡底板', x: 0, y: 0, width: 430, height: 196, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
      icon({ name: '海洋云图标', x: 24, y: 16, width: 48, height: 48, icon: 'cloud', color: C.mintDark, strokeWidth: 2, background: { type: 'solid', color: C.mintPale }, radius: 16 }),
      t({ x: 90, y: 16, width: 316, height: 42, text: '海洋水占地球总水量', style: { fontSize: 22, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      counterOcean,
      t({ x: 24, y: 152, width: 382, height: 38, text: '海水是水汽的主要来源 · 教学示意', style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-stat-ocean', name: '数据卡 · 海洋水占比', x: 1370, y: 632, width: 430, height: 196 },
  );

  const underChart = t({
    id: 'wc-earth-caption',
    name: '环形图说明',
    x: 120,
    y: 842,
    width: 780,
    height: 66,
    text: '教学示意：淡水仅约 3%，其中可直接利用的河流、湖泊水更少。\n保护水资源，从随手关水、一水多用、及时报修做起。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const earthThink = t({
    id: 'wc-earth-think',
    name: '家底页思考题',
    x: 920,
    y: 838,
    width: 500,
    height: 68,
    text: '想一想：海洋水约占地球总水量的 97%，\n为什么我们仍然要珍惜和节约淡水？请说出理由。',
    style: { fontSize: 20, fontWeight: 600, color: C.deep, lineHeight: 1.6, wrap: true },
  });

  const earthTip = navTip('wc-earth-navtip', 1440, 856, 360, 44, '小贴士：淡水仅约 3%，可直接利用的更少。');
  const { prev, next } = navButtons('wc-earth');
  wireNavButtons(prev, next, 'wc-earth-navtip');
  const footer = footerBrand('wc-earth-footer');

  add(p, kicker, title, sub, donut, flipSolid, flipLiquid, flipGas, statArea, statOcean, underChart, earthThink, earthTip, footer, prev, next, num);

  // 页面级编排：进入后自动展示小贴士，悬停「下一页」也会显示；F 键全屏，点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('wc-earth-navtip', 'fade'), act.wait(3000), act.hide('wc-earth-navtip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('wc-earth-navtip', 'fade')]);

  // 入场节奏（约 3.4 秒）：标题 → 图表 → 翻转卡 → 数据卡与数字滚动
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 640 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(donut, 'chartReveal', { duration: 1000 });
  animate(flipSolid, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(flipLiquid, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(flipGas, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(statArea, 'riseIn', { startMode: 'withPrev', delay: 240, duration: 560 });
  animate(counterArea, 'counterUp', { startMode: 'delay', delay: 1900, duration: 1300 });
  animate(statOcean, 'riseIn', { startMode: 'delay', delay: 1880, duration: 560 });
  animate(counterOcean, 'counterUp', { startMode: 'delay', delay: 2100, duration: 1300 });
  animate(underChart, 'fadeIn', { startMode: 'delay', delay: 1700, duration: 440 });
  animate(earthThink, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左侧环形图：海洋水约占地球总水量的 97%，淡水只有约 3%，其中冰川与永久积雪约 2%、地下水约 1%，湖泊河流与大气水不足 0.1%（教学示意数据）。所以可直接利用的淡水非常珍贵。接着请三位同学依次点击三张翻转卡，认识水的固态、液态和气态：冰是固态，江河湖海是液态，水汽是看不见的气态。最后读右下角两个滚动数字：地表约 71% 被水覆盖，而其中 97% 是海水。把鼠标停在「下一页」上可以看到本页小贴士，按 F 键可全屏展示，双击空白处可收起提示。',
    goal: '读懂地球水资源构成，知道淡水极其有限；能说出水的三种状态及其在水循环中的角色。',
    points: [
      '海洋水约占地球总水量的 97%，淡水仅约 3%，可直接利用的河流、湖泊水更少（教学示意）。',
      '冰川与永久积雪是最大的淡水储库，融化后补给河流与地下水。',
      '水有固态（冰）、液态（水）和气态（水汽）三种状态，状态变化推动水循环。',
      '地球表面约 71% 被水覆盖，但绝大部分是海水。',
    ],
    question: '为什么说“地球是个水球，却仍然缺水”？',
    answer: '因为约 97% 的水是咸的海水，淡水只占约 3%，其中大部分还被冰川和地下水锁住，可直接利用的淡水非常少。',
    operation: '依次点击三张翻转卡翻面；悬停「下一页」查看小贴士；按 F 键进入全屏；点击空白处收起提示。',
    transition: '认识了水的三种状态，下一站我们把它们放进同一个循环里，寻找一滴水的七个驿站。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 核心循环图
function buildCyclePage(): Page {
  const p = page(
    'wc-cycle',
    '核心循环图',
    { type: 'gradient', color: '#EEFBF8', color2: '#D8F3FB', angle: 155 },
    { type: 'zoom', duration: 500, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('wc-cycle-kicker', '02 / 核心循环图 · 七个环节 · THE WATER CYCLE');
  const title = pageTitle('wc-cycle-title', '核心循环图：一滴水的七个驿站');
  const sub = pageSub('wc-cycle-sub', '点击图中 7 个热点，追踪水在海洋、陆地与大气之间的旅行。', C.body, 800);

  // 插图底板
  const board = group(
    [
      shape('roundRect', {
        name: '图解白底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 600,
        radius: 32,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('roundRect', {
        name: '天空渐变底',
        x: 16,
        y: 16,
        width: 1648,
        height: 568,
        radius: 24,
        fill: { type: 'linear', color: '#ECFAFF', color2: '#D8F3FC', angle: 160 },
      }),
    ],
    { id: 'wc-cycle-board', name: '循环图解底板', x: 120, y: 224, width: 1680, height: 600 },
  );

  // 天空组：两朵云与太阳
  const skyGroup = group(
    [
      // 云 A（海洋上空）
      shape('ellipse', { name: '云 A 底部', x: 0, y: 52, width: 240, height: 72, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.97 } }),
      shape('ellipse', { name: '云 A 左峰', x: 32, y: 20, width: 100, height: 88, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.97 } }),
      shape('ellipse', { name: '云 A 中峰', x: 92, y: 4, width: 110, height: 104, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.98 } }),
      shape('ellipse', { name: '云 A 右峰', x: 164, y: 28, width: 78, height: 84, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.97 } }),
      // 云 B（陆地上空）
      shape('ellipse', { name: '云 B 底部', x: 680, y: 48, width: 240, height: 72, fill: { type: 'solid', color: '#F7FDFF', opacity: 0.97 } }),
      shape('ellipse', { name: '云 B 左峰', x: 712, y: 18, width: 100, height: 86, fill: { type: 'solid', color: '#F7FDFF', opacity: 0.97 } }),
      shape('ellipse', { name: '云 B 中峰', x: 772, y: 2, width: 112, height: 102, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.98 } }),
      shape('ellipse', { name: '云 B 右峰', x: 844, y: 26, width: 78, height: 84, fill: { type: 'solid', color: '#F7FDFF', opacity: 0.97 } }),
      // 太阳
      shape('ellipse', { name: '太阳光晕', x: 1040, y: -20, width: 180, height: 180, fill: { type: 'solid', color: C.sun, opacity: 0.22 } }),
      shape('ellipse', { name: '太阳圆盘', x: 1070, y: 0, width: 120, height: 120, fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 } }),
      shape('ellipse', { name: '太阳高光', x: 1096, y: 20, width: 46, height: 26, rotation: -18, fill: { type: 'solid', color: '#FFF9E6', opacity: 0.75 } }),
    ],
    { id: 'wc-cycle-sky', name: '天空：云与太阳', x: 500, y: 270, width: 1200, height: 130 },
  );

  // 海洋组（左下）
  const oceanGroup = group(
    [
      shape('ellipse', { name: '海洋水体', x: 0, y: 18, width: 720, height: 190, fill: { type: 'linear', color: '#25A6DD', color2: '#0E7FA8', angle: 90 } }),
      shape('ellipse', { name: '海浪 1', x: -8, y: 0, width: 250, height: 62, fill: { type: 'solid', color: C.sky, opacity: 0.96 } }),
      shape('ellipse', { name: '海浪 2', x: 200, y: -8, width: 280, height: 68, fill: { type: 'solid', color: '#5CC8F5', opacity: 0.96 } }),
      shape('ellipse', { name: '海浪 3', x: 440, y: 0, width: 250, height: 62, fill: { type: 'solid', color: C.sky, opacity: 0.96 } }),
      shape('ellipse', { name: '浪花 1', x: 80, y: 10, width: 54, height: 10, fill: { type: 'solid', color: '#E6F8FF', opacity: 0.75 } }),
      shape('ellipse', { name: '浪花 2', x: 330, y: 0, width: 68, height: 12, fill: { type: 'solid', color: '#E6F8FF', opacity: 0.75 } }),
      shape('ellipse', { name: '浪花 3', x: 560, y: 10, width: 50, height: 10, fill: { type: 'solid', color: '#E6F8FF', opacity: 0.75 } }),
      t({ x: 290, y: 90, width: 160, height: 60, text: '海洋', style: { fontSize: 36, fontWeight: 800, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 240, y: 154, width: 260, height: 38, text: '主要蒸发来源', style: { fontSize: 20, fontWeight: 500, color: '#D9F6FF', align: 'center', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-cycle-ocean', name: '图解 · 海洋', x: 150, y: 590, width: 740, height: 220 },
  );

  // 陆地组（右下）：绿地、山脉、河流、树木与雨滴
  const landGroup = group(
    [
      shape('ellipse', { name: '陆地绿坡', x: 0, y: 165, width: 920, height: 215, fill: { type: 'linear', color: '#8FE8CF', color2: '#5FD3B4', angle: 100 } }),
      shape('ellipse', { name: '远处山丘', x: 90, y: 160, width: 420, height: 180, fill: { type: 'solid', color: '#74DCC0', opacity: 0.85 } }),
      shape('triangle', { name: '主山脉', x: 480, y: 0, width: 260, height: 230, fill: { type: 'solid', color: '#4A8FA8' } }),
      shape('triangle', { name: '主峰雪顶', x: 560, y: 0, width: 100, height: 70, fill: { type: 'solid', color: '#F4FCFF' } }),
      shape('triangle', { name: '次山脉', x: 670, y: 58, width: 190, height: 172, fill: { type: 'solid', color: '#3F7E96' } }),
      shape('triangle', { name: '次峰雪顶', x: 737, y: 58, width: 56, height: 44, fill: { type: 'solid', color: '#F4FCFF' } }),
      shape('arrow', {
        name: '河流（地表径流）',
        x: 40,
        y: 255,
        width: 330,
        height: 18,
        rotation: 170,
        fill: { type: 'none', color: '#1F9BD8', color2: '#1F9BD8', angle: 0, opacity: 1 },
        stroke: { color: '#1F9BD8', width: 10, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      t({ x: 140, y: 188, width: 160, height: 56, text: '陆地', style: { fontSize: 32, fontWeight: 800, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      icon({ name: '森林 · 大树', x: 760, y: 150, width: 100, height: 100, icon: 'leaf', color: '#178F7A', strokeWidth: 1.8 }),
      icon({ name: '森林 · 小树', x: 848, y: 186, width: 78, height: 78, icon: 'leaf', color: '#0F7A68', strokeWidth: 1.8 }),
      // 从云 B 降落的雨滴
      ...[0, 1, 2, 3, 4].map((index) =>
        shape('ellipse', {
          name: `雨滴 ${index + 1}`,
          x: [460, 505, 550, 480, 536][index],
          y: [10, 36, 10, 70, 76][index],
          width: 12,
          height: 24,
          rotation: 18,
          fill: { type: 'solid', color: C.sky, opacity: 0.95 },
        }),
      ),
    ],
    { id: 'wc-cycle-land', name: '图解 · 陆地与山脉', x: 840, y: 420, width: 950, height: 390 },
  );

  // 箭头与地下径流带（绝对坐标，放入一个透明分组）
  const arrowsGroup = group(
    [
      shape('arrow', {
        name: '箭头 · 蒸发',
        x: 320,
        y: 470,
        width: 210,
        height: 18,
        rotation: -42,
        fill: { type: 'none', color: C.skySoft, color2: C.skySoft, angle: 0, opacity: 1 },
        stroke: { color: C.skySoft, width: 6, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('arrow', {
        name: '箭头 · 水汽输送',
        x: 770,
        y: 318,
        width: 390,
        height: 18,
        rotation: 2,
        fill: { type: 'none', color: C.skySoft, color2: C.skySoft, angle: 0, opacity: 1 },
        stroke: { color: C.skySoft, width: 6, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('arrow', {
        name: '箭头 · 降水',
        x: 1310,
        y: 392,
        width: 110,
        height: 18,
        rotation: 75,
        fill: { type: 'none', color: C.sky, color2: C.sky, angle: 0, opacity: 1 },
        stroke: { color: C.sky, width: 6, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('arrow', {
        name: '箭头 · 植物蒸腾',
        x: 1580,
        y: 480,
        width: 150,
        height: 18,
        rotation: -100,
        fill: { type: 'none', color: '#5CC8F5', color2: '#5CC8F5', angle: 0, opacity: 1 },
        stroke: { color: '#5CC8F5', width: 6, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('roundRect', { name: '地下水带', x: 880, y: 744, width: 800, height: 56, radius: 28, fill: { type: 'solid', color: '#0A7F72', opacity: 0.22 } }),
      shape('arrow', {
        name: '箭头 · 下渗',
        x: 1400,
        y: 700,
        width: 100,
        height: 16,
        rotation: 100,
        fill: { type: 'none', color: '#0A6F94', color2: '#0A6F94', angle: 0, opacity: 1 },
        stroke: { color: '#0A6F94', width: 6, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('arrow', {
        name: '箭头 · 地下径流',
        x: 900,
        y: 758,
        width: 420,
        height: 18,
        rotation: 180,
        fill: { type: 'none', color: '#0A6F94', color2: '#0A6F94', angle: 0, opacity: 1 },
        stroke: { color: '#0A6F94', width: 6, opacity: 0.9 },
        arrowStart: false,
        arrowEnd: true,
      }),
    ],
    { id: 'wc-cycle-arrows', name: '循环箭头与地下径流', x: 0, y: 0, width: 1920, height: 1080 },
  );

  // 7 个热点：点击弹出解释，同时写入变量并触发弹跳
  const spotSpecs: {
    id: string;
    label: string;
    topic: string;
    tip: string;
    x: number;
    y: number;
    color: string;
    labelPosition: 'left' | 'right' | 'top' | 'bottom';
  }[] = [
    {
      id: 'wc-spot-evap',
      label: '蒸发',
      topic: '蒸发',
      tip: '太阳照射海洋，液态水吸热变成水汽升入空中。海洋面积广阔，是大气水汽最主要的来源。',
      x: 250,
      y: 510,
      color: C.sunDeep,
      labelPosition: 'left',
    },
    {
      id: 'wc-spot-transport',
      label: '水汽输送',
      topic: '水汽输送',
      tip: '大气环流像“传送带”一样，把海洋上空的水汽带到陆地上空；我国夏季风就承担了这项任务。',
      x: 800,
      y: 340,
      color: '#1F86D6',
      labelPosition: 'right',
    },
    {
      id: 'wc-spot-precip',
      label: '降水',
      topic: '降水',
      tip: '水汽遇冷凝结成小水滴或小冰晶，聚集成云；当它们增大到空气托不住时，就以雨或雪落到地面。',
      x: 1180,
      y: 440,
      color: C.sky,
      labelPosition: 'left',
    },
    {
      id: 'wc-spot-transpire',
      label: '植物蒸腾',
      topic: '植物蒸腾',
      tip: '植物根系吸收土壤水分，经由叶片气孔以水汽形式散失到空气中，是陆地水汽的重要来源。',
      x: 1640,
      y: 500,
      color: C.mintDeep,
      labelPosition: 'top',
    },
    {
      id: 'wc-spot-runoff',
      label: '地表径流',
      topic: '地表径流',
      tip: '降落到地面的水沿地表汇入溪流、江河，最终注入海洋；地表径流不断塑造着河谷与三角洲。',
      x: 960,
      y: 660,
      color: '#1F9BD8',
      labelPosition: 'bottom',
    },
    {
      id: 'wc-spot-infiltrate',
      label: '下渗',
      topic: '下渗',
      tip: '部分降水穿过土壤孔隙渗入地下，成为土壤水和地下水；植被越茂密，下渗通常越充分。',
      x: 1250,
      y: 690,
      color: '#D98A1C',
      labelPosition: 'left',
    },
    {
      id: 'wc-spot-ground',
      label: '地下径流',
      topic: '地下径流',
      tip: '渗入地下的水沿含水层缓慢流动，最终以泉水或海底地下水的方式回到河流与海洋。',
      x: 830,
      y: 690,
      color: '#0E7FA8',
      labelPosition: 'left',
    },
  ];

  const spots = spotSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id,
      name: `热点 · ${spec.label}`,
      x: spec.x,
      y: spec.y,
      width: 56,
      height: 56,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: spec.labelPosition,
      pulse: true,
      tipWidth: 320,
    });
    interact(node, 'click', [act.setVar('wc_cycle_topic', spec.topic)]);
    clickPop(node);
    return node;
  });

  const status = t({
    id: 'wc-cycle-status',
    name: '探索状态提示条',
    x: 120,
    y: 838,
    width: 1680,
    height: 56,
    text: '当前探索：{{wc_cycle_topic|点击上方热点，开始追踪一滴水的旅行}}',
    padding: 10,
    radius: 28,
    background: { type: 'solid', color: C.deep },
    style: { fontSize: 22, fontWeight: 600, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 图解顶部：一条横排环节顺序链，抬头即可对照（与口诀条、热点相互印证）
  const orderHint = t({
    id: 'wc-cycle-order',
    name: '循环环节顺序提示',
    x: 680,
    y: 228,
    width: 840,
    height: 36,
    text: '顺序：蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 → 地下径流回海',
    style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });

  // 顶部：环节口诀按钮与口诀条（按 H 键或点击切换显示）
  const mnemonicBtn = btn({
    id: 'wc-cycle-mnemonic',
    name: '环节口诀按钮',
    x: 1480,
    y: 180,
    width: 200,
    height: 44,
    label: '环节口诀',
    icon: 'book',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19, radius: 22 },
  });
  wireTipButton(mnemonicBtn, 'wc-cycle-tipbar');
  const tipbar = tipPill('wc-cycle-tipbar', '循环环节口诀条', 150, 240, 520, 46, '口诀：蒸发 → 输送 → 降水 → 径流 → 下渗 → 归海', 20);
  const cycleNavTip = navTip('wc-cycle-navtip', 980, 180, 280, 44, '按 H 键可切换环节口诀');

  const { prev, next } = navButtons('wc-cycle');
  wireNavButtons(prev, next, 'wc-cycle-navtip');
  const footer = footerBrand('wc-cycle-footer');
  const num = pageNum('wc-cycle-num', '03 / 11');

  // 页面级编排：快捷键 H 切换口诀、F 全屏；进入本页自动展示口诀条；双击“蒸发”热点播放提示音
  interact(p, 'keyDown', [act.toggle('wc-cycle-tipbar', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'pageEnter', [act.wait(400), act.show('wc-cycle-tipbar', 'fade'), act.wait(2600), act.hide('wc-cycle-tipbar', 'fade')]);
  interact(p, 'backgroundClick', [act.hide('wc-cycle-tipbar', 'fade'), act.hide('wc-cycle-navtip', 'fade')]);
  interact(spots[0], 'doubleClick', [act.audio('wc-asset-chime', false)]);

  add(p, board, skyGroup, oceanGroup, landGroup, arrowsGroup, ...spots, status, orderHint, mnemonicBtn, tipbar, cycleNavTip, footer, prev, next, num);

  // 入场节奏（约 3.3 秒）：底板 → 天空 / 海洋 / 陆地 → 箭头 → 热点依次弹出 → 状态条
  animate(board, 'fadeIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(skyGroup, 'riseIn', { duration: 500 });
  animate(oceanGroup, 'riseIn', { duration: 500 });
  animate(landGroup, 'riseIn', { duration: 500 });
  animate(arrowsGroup, 'fadeIn', { duration: 400 });
  spots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 460 });
  });
  animate(status, 'fadeIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(orderHint, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 440 });
  animate(mnemonicBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 400 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '先带学生认图：左侧是海洋，右侧是陆地与山脉，上方是云和太阳。请学生依次点击 7 个热点：海洋水受热蒸发，植物通过蒸腾释放水汽；水汽随大气环流输送到陆地上空，遇冷凝结形成降水；降落到地面的水一部分沿地表汇成地表径流，一部分下渗成为地下水，最终都以地下径流或河流的形式回到海洋。可追问：哪一个环节把海洋水汽送到陆地？哪一个环节让雨水进入地下？底部状态条会同步显示当前探索的环节。顶部「环节口诀」按钮或 H 键可以显示、收起口诀条，按 F 键全屏，双击“蒸发”热点可播放提示音。',
    goal: '在循环图中准确辨认蒸发、水汽输送、降水、植物蒸腾、地表径流、下渗、地下径流七个环节，理解各环节的先后与位置。',
    points: [
      '蒸发与植物蒸腾是水汽进入大气的两条主要途径。',
      '水汽输送由大气环流完成，把海洋水汽带到陆地上空。',
      '降水落到地面后分为地表径流与下渗，下渗的水形成地下径流。',
      '地表径流与地下径流最终都回到海洋，使水循环周而复始。',
    ],
    question: '哪一个环节把海洋的水汽送到陆地？哪一个环节让雨水进入地下？',
    answer: '水汽输送把海洋水汽送到陆地上空；下渗让雨水进入土壤和地下，形成地下水。',
    operation: '逐个点击 7 个热点，观察底部状态条；点击「环节口诀」或按 H 键切换口诀条；双击“蒸发”热点播放提示音；按 F 键全屏；点击空白处收起口诀。',
    transition: '七个环节连成一条完整的路线，但水在不同区域走的路并不相同。接下来我们对比三种循环类型。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 三种循环类型
function buildTypesPage(): Page {
  const p = page(
    'wc-types',
    '三种循环类型',
    { type: 'gradient', color: '#F5FDFF', color2: '#E3F6FB', angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('wc-types-kicker', '03 / 三种循环类型 · 范围与环节 · THREE LOOPS');
  const title = pageTitle('wc-types-title', '三种循环类型：同一滴水，三条路线');
  const sub = pageSub('wc-types-sub', '三种循环的范围、环节与水量各不相同：先点击标签逐个比较，再点击步骤条复述路线。', C.body, 1040);
  const stepHeading = t({
    id: 'wc-types-steph',
    name: '路线步骤标题',
    x: 1220,
    y: 180,
    width: 580,
    height: 42,
    text: '一滴水的旅行路线（点击步骤）',
    style: { fontSize: 22, fontWeight: 700, color: '#0E7FA8', valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const typeTabs = tabs({
    id: 'wc-type-tabs',
    name: '三种水循环标签页',
    x: 120,
    y: 228,
    width: 1060,
    height: 552,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'wc-tab-sea-land',
        label: '海陆间循环',
        title: '海陆间循环 · 最重要的大循环',
        body:
          '主要环节：海洋蒸发 → 水汽输送 → 降水 → 地表径流与下渗 → 地下径流回到海洋。\n特点：海洋与陆地之间的水量交换，是使陆地淡水不断更新的最重要循环。\n典型实例：我国东部季风区，夏季风把海洋水汽带到陆地，形成降雨与江河入海。\n记忆要点：跨海陆、水量大、更新陆地淡水。',
        icon: 'refresh',
      },
      {
        id: 'wc-tab-land',
        label: '陆地内循环',
        title: '陆地内循环 · 陆地水的自我更新',
        body:
          '主要环节：陆地蒸发与植物蒸腾 → 水汽上升 → 凝结降水 → 再回到陆地水体。\n特点：发生在陆地内部，参与水量较少，但对内陆地区的降水补给很重要。\n典型实例：天山、祁连山等内陆山地的降水，以及塔里木盆地周边的局部水循环。\n记忆要点：陆地内部、水量较小、补给内陆水汽。',
        icon: 'leaf',
      },
      {
        id: 'wc-tab-sea',
        label: '海上内循环',
        title: '海上内循环 · 地球上水量最大的循环',
        body:
          '主要环节：海面蒸发 → 水汽上升凝结成云 → 降水直接回到海洋。\n特点：不经过陆地，循环水量最大，约占全球水循环总量的 86%（教学示意）。\n典型实例：热带洋面上空的积雨云与海面阵雨，水汽在海天之间往复循环。\n记忆要点：海洋内部、水量最大、不经过陆地。',
        icon: 'globe',
      },
    ],
    style: {
      accent: '#0E7FA8',
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      tabBg: '#E3F5FB',
      activeTabColor: C.deep,
      tabColor: '#4E7486',
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 24,
      fontSize: 23,
      titleSize: 30,
      tabSize: 22,
    },
    shadow: cardShadow,
  });

  const routeStepper = stepper({
    id: 'wc-route-stepper',
    name: '水循环五步路线步骤条',
    x: 1220,
    y: 228,
    width: 580,
    height: 552,
    orientation: 'vertical',
    activeIndex: 2,
    clickable: true,
    variableName: 'wc_step',
    steps: [
      { id: 'wc-step-1', title: '海洋蒸发', desc: '太阳辐射使海水蒸发，水汽升入空中。', icon: 'sun' },
      { id: 'wc-step-2', title: '水汽输送', desc: '大气环流把海洋水汽输送到陆地上空。', icon: 'send' },
      { id: 'wc-step-3', title: '凝结降水', desc: '水汽遇冷凝结成云，以雨雪回到地面。', icon: 'cloud' },
      { id: 'wc-step-4', title: '径流与下渗', desc: '沿地表汇成河流，或下渗成为地下水。', icon: 'layers' },
      { id: 'wc-step-5', title: '回到海洋', desc: '地表与地下径流回到海洋，循环往复。', icon: 'globe' },
    ],
    style: {
      accent: '#0E7FA8',
      doneColor: '#1FA48C',
      lineColor: '#BFE3F0',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#FFFFFF',
      borderColor: C.rule,
      titleSize: 22,
      descSize: 18,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const footnote = t({
    id: 'wc-types-footnote',
    name: '三种循环小结提示',
    x: 120,
    y: 794,
    width: 1040,
    height: 38,
    text: '提示：三种循环并不是孤立进行，海陆间循环对陆地淡水更新最为关键，陆地内循环则补给内陆环境。',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const typesMnemonic = t({
    id: 'wc-types-mnemonic',
    name: '三种循环小口诀',
    x: 120,
    y: 844,
    width: 1040,
    height: 46,
    text: '小口诀：跨海陆的是海陆间循环；在陆地内部的是陆地内循环；不经过陆地的是海上内循环，水量最大。',
    style: { fontSize: 20, fontWeight: 600, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 右下：对比小贴士按钮与提示条
  const hintBtn = btn({
    id: 'wc-types-hint-btn',
    name: '对比小贴士按钮',
    x: 1400,
    y: 800,
    width: 220,
    height: 52,
    label: '对比小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19 },
  });
  wireTipButton(hintBtn, 'wc-types-tip');
  const tipNode = tipPill('wc-types-tip', '三种循环对比提示', 1220, 862, 580, 50, '海陆间更新陆地淡水；陆地内补给内陆；海上内水量最大。', 18);

  const { prev, next } = navButtons('wc-types');
  wireNavButtons(prev, next, 'wc-types-tip');
  const footer = footerBrand('wc-types-footer');
  const num = pageNum('wc-types-num', '04 / 11');

  add(p, kicker, title, sub, typeTabs, stepHeading, routeStepper, footnote, typesMnemonic, hintBtn, tipNode, footer, prev, next, num);

  // 页面级编排：进入本页自动展示对比小贴士；F 全屏；点击空白收起
  interact(p, 'pageEnter', [act.wait(400), act.show('wc-types-tip', 'fade'), act.wait(2600), act.hide('wc-types-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('wc-types-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(typeTabs, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 620 });
  animate(stepHeading, 'slideInRight', { startMode: 'withPrev', delay: 260, duration: 540 });
  animate(routeStepper, 'slideInRight', { startMode: 'withPrev', delay: 200, duration: 540 });
  animate(footnote, 'fadeIn', { duration: 440 });
  animate(typesMnemonic, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '请学生依次点击三个标签比较三种循环。海陆间循环跨越海洋和陆地，环节最完整，是陆地淡水不断更新的关键；陆地内循环发生在陆地内部，水量较小，但对内陆降水很重要；海上内循环不经过陆地，循环水量最大，约占全球水循环总量的 86%（教学示意）。右侧五步步骤条可点击，帮助学生按“蒸发—输送—降水—径流与下渗—回到海洋”的顺序复述一滴水的旅行路线。右下角「对比小贴士」按钮或悬停「下一页」可显示对比提示，按 F 键全屏；最后强调：三种循环相互联系，共同维持全球水的动态平衡。',
    goal: '通过标签页与步骤条比较三种循环类型的范围、环节与特点，并能按顺序复述水循环的主要环节。',
    points: [
      '海陆间循环跨越海洋与陆地，使陆地淡水不断更新，是最重要的大循环。',
      '陆地内循环发生在陆地内部，参与水量较少，但对内陆地区降水补给重要。',
      '海上内循环不经过陆地，水量最大，约占全球水循环总量的 86%（教学示意）。',
      '五步路线：海洋蒸发 → 水汽输送 → 凝结降水 → 径流与下渗 → 回到海洋。',
    ],
    question: '三种循环中，哪一种水量最大？哪一种对陆地淡水更新最关键？',
    answer: '海上内循环水量最大；海陆间循环对陆地淡水更新最关键。',
    operation: '依次点击三个标签页；点击右侧五步步骤条复述路线；点击「对比小贴士」或悬停「下一页」查看提示；按 F 键全屏；点击空白处收起提示。',
    transition: '标签页帮我们记住了三种循环的要点，接下来用翻转卡、全景插画和连线配对，再深入比较一次。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 三种水循环类型（新增）
function buildLoopComparePage(): Page {
  const p = page(
    'wc-loops',
    '三种水循环类型',
    { type: 'gradient', color: '#F4FDFF', color2: '#E2F6FC', angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-loops-kicker', '04 / 三种水循环类型 · 对比与配对 · THREE WATER LOOPS');
  const title = pageTitle('wc-loops-title', '三种水循环类型：范围不同，水量不同');
  const sub = pageSub('wc-loops-sub', '看全景图、翻对比卡，再完成连线与判断，比较三种循环。', C.body, 1040);
  const num = pageNum('wc-loops-num', '05 / 11');

  // 右上：三种循环小贴士按钮（点击切换、悬停显示、双击提示音）
  const hintBtn = btn({
    id: 'wc-loops-hint-btn',
    name: '三种循环小贴士按钮',
    x: 1590,
    y: 166,
    width: 210,
    height: 44,
    label: '小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 22, paddingX: 16 },
  });
  wireTipButton(hintBtn, 'wc-loops-tip');
  const tipNode = tipPill('wc-loops-tip', '三种循环小贴士条', 700, 174, 880, 40, '小贴士：点击翻转卡比较三种循环，完成下方配对与判断；按 F 键全屏，按 H 键切换本提示。', 18);

  // 左上：水循环全景示意插画（原创 SVG）+ 图注
  const pano = img({
    id: 'wc-loops-pano',
    name: '水循环全景示意插画',
    x: 120,
    y: 216,
    width: 400,
    height: 249,
    assetId: 'wc-asset-panorama',
    fit: 'cover',
    radius: 24,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '水循环全景示意插画：太阳照射海洋，水汽上升成云，经水汽输送到陆地上空形成降水，地表径流与下渗后经地下径流回到海洋。',
    shadow: cardShadow,
  });
  const panoCaption = t({
    id: 'wc-loops-pano-caption',
    name: '全景图说明',
    x: 120,
    y: 470,
    width: 400,
    height: 22,
    text: '图 1 · 水循环全景示意（三圈互通，教学示意）',
    style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 右上：三张翻转卡对比海陆间 / 陆地内 / 海上内循环
  const flipSpecs = [
    {
      id: 'wc-loop-flip-sea-land',
      name: '翻转卡 · 海陆间循环',
      frontTitle: '海陆间循环',
      frontBody: '海洋 → 陆地 → 海洋\n跨海陆的大循环，更新陆地淡水。\n点击翻面看主要环节。',
      backTitle: '海陆间 · 环节最完整',
      backBody: '海洋蒸发 → 水汽输送 → 降水 → 地表径流与下渗 → 地下径流回海。典型：我国东部季风区。',
      frontBg: '#E6F7FF',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-loop-flip-land',
      name: '翻转卡 · 陆地内循环',
      frontTitle: '陆地内循环',
      frontBody: '陆地 → 大气 → 陆地\n发生在陆地内部，水量较小。\n点击翻面看主要环节。',
      backTitle: '陆地内 · 补给内陆',
      backBody: '陆地蒸发与植物蒸腾 → 水汽上升 → 凝结降水 → 回到陆地水体。典型：天山、祁连山等内陆山地。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-loop-flip-sea',
      name: '翻转卡 · 海上内循环',
      frontTitle: '海上内循环',
      frontBody: '海洋 → 大气 → 海洋\n不经过陆地，水量最大。\n点击翻面看主要环节。',
      backTitle: '海上内 · 水量最大',
      backBody: '海面蒸发 → 水汽上升凝结成云 → 降水直接回到海洋。约占全球水循环总量的 86%（教学示意）。',
      frontBg: '#EEF6FF',
      frontAccent: '#4A8FA8',
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
  ];
  const flipCards = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 610 + index * 400,
      y: 216,
      width: 380,
      height: 250,
      radius: 24,
      titleSize: 22,
      bodySize: 16,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  // 左下：随堂判断选择题（3 个选项）
  const quizNode = quiz({
    id: 'wc-loops-quiz',
    name: '三种循环随堂选择题',
    x: 120,
    y: 496,
    width: 780,
    height: 412,
    prefix: '',
    question: '随堂判断：三种水循环中，对陆地淡水更新最重要的是哪一类？',
    options: [
      { id: 'wc-loops-opt-a', text: '海上内循环', correct: false },
      { id: 'wc-loops-opt-b', text: '海陆间循环', correct: true },
      { id: 'wc-loops-opt-c', text: '陆地内循环', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'wc_loop_score',
    explanation: '海陆间循环跨越海洋与陆地，环节最完整，使陆地淡水不断得到补充和更新。',
    correctText: '答对啦！海陆间循环对陆地淡水更新最重要。',
    wrongText: '再想想：哪一类循环把海洋水汽带到陆地，并让水回到海洋？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F1FAFD',
      optionHoverBg: '#DDF3FB',
      accent: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 21,
      questionSize: 24,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：连线配对（循环类型 ↔ 主要环节）
  const matchNode = matching({
    id: 'wc-loops-match',
    name: '水循环类型与主要环节连线配对',
    x: 940,
    y: 496,
    width: 860,
    height: 412,
    prompt: '连线配对：把循环类型与它的主要环节连起来',
    leftTitle: '循环类型',
    rightTitle: '主要环节',
    pairs: [
      { id: 'wc-loop-pair-1', left: '海陆间循环', right: '海洋蒸发 → 水汽输送 → 降水 → 径流回海' },
      { id: 'wc-loop-pair-2', left: '陆地内循环', right: '陆地蒸发与蒸腾 → 降水回到陆地' },
      { id: 'wc-loop-pair-3', left: '海上内循环', right: '海面蒸发 → 凝结成云 → 降水回海' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'wc_loop_match',
    explanation: '海陆间循环跨越海洋与陆地，陆地内循环发生在陆地内部，海上内循环发生在海洋上空。',
    correctText: '配对全部正确！三种循环的范围与环节分清楚了。',
    wrongText: '还有没配对正确的，再想想它发生在海洋还是陆地。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: '#E3F7FD',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: C.mintDeep,
      fontSize: 19,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const { prev, next } = navButtons('wc-loops');
  wireNavButtons(prev, next, 'wc-loops-tip');
  const footer = footerBrand('wc-loops-footer');

  add(p, kicker, title, sub, hintBtn, pano, panoCaption, ...flipCards, tipNode, quizNode, matchNode, footer, prev, next, num);

  // 页面级编排：进入后自动展示小贴士；H 切换、F 全屏、1/2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(400), act.show('wc-loops-tip', 'fade'), act.wait(3000), act.hide('wc-loops-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggle('wc-loops-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('wc-types')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-data')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-loops-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 580 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(pano, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 620 });
  animate(panoCaption, 'fadeIn', { duration: 400 });
  flipCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 120 : 70, duration: 700 });
  });
  animate(quizNode, 'riseIn', { duration: 560 });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 3,
    script:
      '先看左上的水循环全景图：太阳照射海洋，水汽上升成云，经水汽输送到陆地上空形成降水，再通过地表径流、下渗与地下径流回到海洋。接着请三位同学依次点击上方三张翻转卡：海陆间循环跨海陆、环节最完整，是陆地淡水更新的关键；陆地内循环发生在陆地内部，水量较小，却能补给内陆降水；海上内循环不经过陆地，循环水量最大，约占全球水循环总量的 86%（教学示意）。然后完成下方连线配对与选择题：选择题选 B「海陆间循环」。按 H 键可以切换小贴士，按 F 键全屏，按 1 返回上一页、按 2 进入数据观察，点击空白处可收起提示。',
    goal: '通过翻转卡、全景插画、连线配对与选择题，比较三种水循环类型的范围、水量与主要环节，理解海陆间循环对陆地淡水更新的重要意义。',
    points: [
      '海陆间循环跨越海洋和陆地，环节最完整，使陆地淡水不断更新。',
      '陆地内循环发生在陆地内部，水量较小，但对内陆地区降水补给很重要。',
      '海上内循环不经过陆地，循环水量最大，约占全球水循环总量的 86%（教学示意）。',
      '三种循环不是孤立的，它们相互联系，共同维持全球水的动态平衡。',
    ],
    question: '为什么说海陆间循环是“最重要的大循环”？',
    answer: '因为它把海洋水汽输送到陆地，形成降水，再通过径流回到海洋，环节最完整，直接补充和更新陆地淡水。',
    operation: '点击三张翻转卡翻面；完成连线配对与选择题；点击「小贴士」或按 H 键切换提示条；按 F 全屏、按 1 返回上一页、按 2 进入数据观察；点击空白处收起提示。',
    transition: '三种循环让水在海洋、陆地与大气之间流动。接下来我们用数据看看，一个沿海城市的雨季与旱季里，水在忙什么。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 数据观察
function buildDataPage(): Page {
  const p = page(
    'wc-data',
    '数据观察',
    { type: 'gradient', color: C.paper, color2: '#E2F5FB', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('wc-data-kicker', '05 / 数据观察 · 雨季与旱季 · DATA OBSERVATION');
  const title = pageTitle('wc-data-title', '数据观察：雨季与旱季，水在忙什么？');
  const sub = pageSub('wc-data-sub', '某沿海城市月降水量与月蒸发量（示例数据，单位：mm），先找交点再比较峰值。', C.body, 1000);

  const lineChart = chart({
    id: 'wc-data-chart',
    name: '月降水量与蒸发量双系列折线图',
    x: 120,
    y: 232,
    width: 1120,
    height: 600,
    chartType: 'line',
    title: '某沿海城市月降水量与蒸发量（mm · 示例数据）',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    series: [
      { name: '降水量', values: [38, 46, 72, 105, 152, 208, 268, 236, 174, 104, 58, 40], color: '#1F86D6' },
      { name: '蒸发量', values: [56, 70, 104, 138, 150, 178, 204, 192, 148, 116, 76, 58], color: '#D98A1C' },
    ],
    options: {
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 300,
      smooth: true,
      pointRadius: 5,
      fontSize: 17,
      titleSize: 24,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#9CC6D6',
      gridColor: '#E1F1F7',
      valuePrefix: '',
      valueSuffix: ' mm',
      background: '#FFFFFF',
      radius: 28,
      padding: 28,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右侧三条影响卡片
  const impactSpecs = [
    {
      id: 'wc-impact-landform',
      icon: 'layers',
      accent: '#1FA48C',
      tint: C.mintPale,
      title: '塑造地貌',
      body: '流水侵蚀、搬运与堆积，塑造峡谷、河谷与三角洲，也带来肥沃土壤。',
    },
    {
      id: 'wc-impact-climate',
      icon: 'cloud',
      accent: '#1F86D6',
      tint: '#E3F5FF',
      title: '调节气候',
      body: '水汽输送与相变调节气温，海洋和湿地像天然空调，让昼夜温差变小。',
    },
    {
      id: 'wc-impact-water',
      icon: 'refresh',
      accent: '#C98A12',
      tint: '#FFF3D6',
      title: '更新淡水',
      body: '循环不断补给河流、湖泊与地下水，让陆地淡水常新，生生不息。',
    },
  ];
  const impactCards = impactSpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', { name: '影响卡片底板', x: 0, y: 0, width: 520, height: 154, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
        icon({ name: `${spec.title}图标`, x: 24, y: 24, width: 56, height: 56, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
        t({ x: 100, y: 12, width: 396, height: 46, text: spec.title, style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 100, y: 62, width: 396, height: 78, text: spec.body, style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      ],
      { id: spec.id, name: `影响卡片 · ${spec.title}`, x: 1280, y: 232 + index * 168, width: 520, height: 154 },
    ),
  );
  impactCards.forEach((card) => animate(card, 'hoverLift'));

  // 雨季 / 旱季拐点热点
  const wetCardBg = shape('roundRect', {
    name: '雨季拐点底板',
    x: 1280,
    y: 736,
    width: 250,
    height: 110,
    radius: 20,
    fill: { type: 'solid', color: '#EAF7FD' },
    stroke: { color: '#BFE3F0', width: 2 },
  });
  const wetSpot = hotspot({
    id: 'wc-data-wet',
    name: '热点 · 5 月入汛',
    x: 1296,
    y: 750,
    width: 52,
    height: 52,
    label: '5 月入汛',
    tip: '5 月降水量约 152 mm，开始超过蒸发量约 150 mm，城市进入雨季，地表径流明显增多。',
    color: '#1F86D6',
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const wetNote = t({
    name: '雨季拐点说明',
    x: 1344,
    y: 800,
    width: 170,
    height: 38,
    text: '降水 > 蒸发',
    style: { fontSize: 20, fontWeight: 600, color: C.deep, valign: 'middle', wrap: false },
  });
  const dryCardBg = shape('roundRect', {
    name: '旱季拐点底板',
    x: 1550,
    y: 736,
    width: 250,
    height: 110,
    radius: 20,
    fill: { type: 'solid', color: '#FFF7E4' },
    stroke: { color: '#F2D79A', width: 2 },
  });
  const drySpot = hotspot({
    id: 'wc-data-dry',
    name: '热点 · 10 月出汛',
    x: 1566,
    y: 750,
    width: 52,
    height: 52,
    label: '10 月出汛',
    tip: '10 月降水量约 104 mm，低于蒸发量约 116 mm，雨季结束，进入旱季，河流径流减少。',
    color: '#D98A1C',
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const dryNote = t({
    name: '旱季拐点说明',
    x: 1614,
    y: 800,
    width: 170,
    height: 38,
    text: '蒸发 > 降水',
    style: { fontSize: 20, fontWeight: 600, color: C.sunInk, valign: 'middle', wrap: false },
  });
  clickPop(wetSpot);
  clickPop(drySpot);

  const caption = t({
    id: 'wc-data-caption',
    name: '示例数据说明',
    x: 120,
    y: 850,
    width: 1120,
    height: 64,
    text: '示例数据：某沿海城市多年平均月值，仅用于教学示意，不代表具体城市。读图步骤：先看横轴月份与纵轴数值，再找两条线的交点，最后比较峰值与季节变化。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  // 右下：读数提示按钮与提示条
  const hintBtn = btn({
    id: 'wc-data-tip-btn',
    name: '读数提示按钮',
    x: 1280,
    y: 858,
    width: 210,
    height: 52,
    label: '读数提示',
    icon: 'chartLine',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19 },
  });
  wireTipButton(hintBtn, 'wc-data-tip');
  const tipNode = tipPill('wc-data-tip', '折线图读数提示', 1506, 860, 294, 48, '读图：5 月入汛，10 月出汛。', 18);

  const { prev, next } = navButtons('wc-data');
  wireNavButtons(prev, next, 'wc-data-tip');
  const footer = footerBrand('wc-data-footer');
  const num = pageNum('wc-data-num', '06 / 11');

  add(
    p,
    kicker,
    title,
    sub,
    lineChart,
    ...impactCards,
    wetCardBg,
    wetSpot,
    wetNote,
    dryCardBg,
    drySpot,
    dryNote,
    caption,
    hintBtn,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入本页自动展示读数提示；F 全屏；点击空白收起
  interact(p, 'pageEnter', [act.wait(400), act.show('wc-data-tip', 'fade'), act.wait(2600), act.hide('wc-data-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('wc-data-tip', 'fade')]);

  // 入场节奏：标题 → 折线图 → 三张影响卡 → 拐点热点说明
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(lineChart, 'chartReveal', { startMode: 'withPrev', delay: 100, duration: 1000 });
  impactCards.forEach((card, index) => {
    animate(card, 'slideInRight', { startMode: 'withPrev', delay: index === 0 ? 120 : 80, duration: 540 });
  });
  animate(wetCardBg, 'riseIn', { startMode: 'withPrev', delay: 420, duration: 520 });
  animate(wetSpot, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(wetNote, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 420 });
  animate(dryCardBg, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(drySpot, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(dryNote, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 420 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 1500, duration: 440 });
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 1620, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '先带学生读折线图：蓝线是月降水量，橙线是月蒸发量，数据为某沿海城市的教学示例。请学生找出两条线的交点：5 月降水开始超过蒸发，进入雨季；10 月蒸发重新高于降水，雨季结束。再对比峰值：7 月降水最多约 268 mm，地表径流也最丰富。接着读右侧三条影响：水通过侵蚀、搬运和堆积塑造地貌；通过水汽输送与相变调节气候；通过循环不断更新淡水。最后点击两个拐点热点，核对雨季与旱季的判断依据；右下角「读数提示」按钮可显示读图要点，按 F 键全屏，点击空白处收起提示。',
    goal: '会读双系列折线图，能根据月降水量与月蒸发量的对比判断雨季和旱季，并理解水循环对地貌、气候与淡水的三大影响。',
    points: [
      '读双折线图要先看横轴月份、纵轴数值与图例，再比较两条线的交点与峰值。',
      '5 月降水开始超过蒸发，进入雨季；10 月蒸发重新高于降水，雨季结束。',
      '7 月降水量最大约 268 mm，地表径流最丰富。',
      '水循环塑造地貌、调节气候、不断更新淡水，是自然地理环境的重要组成部分。',
    ],
    question: '从折线图上，怎样判断一个地方“入汛”和“出汛”？',
    answer: '看月降水量与月蒸发量的交点：降水开始大于蒸发时入汛（5 月），蒸发重新大于降水时出汛（10 月）。',
    operation: '点击雨季、旱季两个热点查看说明；点击「读数提示」或悬停「下一页」显示提示条；按 F 键全屏；点击空白处收起提示。',
    transition: '数据告诉我们雨季水量多、旱季水量少。那么地表覆盖不同，雨水下渗和径流会怎样变化？我们来做一次互动模拟。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 互动模拟
function buildSimPage(): Page {
  const p = page(
    'wc-sim',
    '互动模拟',
    { type: 'gradient', color: '#EDFCF7', color2: '#D9F3FC', angle: 155 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-sim-kicker', '06 / 互动模拟 · 植被与下渗 · SIMULATION');
  const title = pageTitle('wc-sim-title', '互动模拟：植被如何影响水循环？');
  const sub = pageSub('wc-sim-sub', '点击地表类型按钮切换说明卡，再拖动滑块改变植被覆盖率，观察下渗、径流与蒸发的此消彼长，最后读取结论。', C.body, 1400);

  // 遮挡式条件说明卡：ID 固定，页面进入时按 cover 变量条件显示
  const bareCard = group(
    [
      shape('roundRect', { name: '裸地卡片底板', x: 0, y: 0, width: 780, height: 344, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: '#E6D0BC', width: 2 }, shadow: cardShadow }),
      shape('rect', { name: '裸地强调条', x: 28, y: 32, width: 8, height: 280, radius: 4, fill: { type: 'solid', color: '#C26A3D' } }),
      icon({ name: '裸地图标', x: 56, y: 28, width: 68, height: 68, icon: 'sun', color: '#C26A3D', strokeWidth: 2.2, background: { type: 'solid', color: '#FBE8DC' }, radius: 20 }),
      t({ x: 140, y: 22, width: 410, height: 52, text: '裸地 · 雨水留不住', style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 560, y: 26, width: 190, height: 38, text: '模式 · 裸地', style: { fontSize: 20, fontWeight: 700, color: '#C26A3D', align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 56, y: 110, width: 696, height: 44, text: '下渗约 15%　·　地表径流约 65%　·　蒸发约 20%', style: { fontSize: 24, fontWeight: 700, color: '#B85F33', valign: 'middle', wrap: false, lineHeight: 1.4 } }),
      t({ x: 56, y: 160, width: 696, height: 122, text: '裸地缺少植被截留，暴雨时雨水很快顺着地面汇成地表径流：下渗少、径流大，容易造成水土流失与城市内涝。\n给雨水留出下渗的时间与空间，需要植被、透水铺装和绿地的共同帮助。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
      t({ x: 56, y: 288, width: 696, height: 38, text: '教学示意：比例用于比较三种植被的相对差异，并非实测值。', style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-card-bare', name: '说明卡 · 裸地', x: 120, y: 460, width: 780, height: 344, visible: false },
  );

  const grassCard = group(
    [
      shape('roundRect', { name: '草地卡片底板', x: 0, y: 0, width: 780, height: 344, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: '#BFE7DA', width: 2 }, shadow: cardShadow }),
      shape('rect', { name: '草地强调条', x: 28, y: 32, width: 8, height: 280, radius: 4, fill: { type: 'solid', color: C.mintDeep } }),
      icon({ name: '草地图标', x: 56, y: 28, width: 68, height: 68, icon: 'leaf', color: C.mintDark, strokeWidth: 2.2, background: { type: 'solid', color: C.mintPale }, radius: 20 }),
      t({ x: 140, y: 22, width: 410, height: 52, text: '草地 · 涵养水源', style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 560, y: 26, width: 190, height: 38, text: '模式 · 草地', style: { fontSize: 20, fontWeight: 700, color: C.mintDark, align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 56, y: 110, width: 696, height: 44, text: '下渗约 40%　·　地表径流约 35%　·　蒸发约 25%', style: { fontSize: 24, fontWeight: 700, color: C.mintDark, valign: 'middle', wrap: false, lineHeight: 1.4 } }),
      t({ x: 56, y: 160, width: 696, height: 122, text: '草地能截留雨水、减缓流速：降雨时下渗明显增加，地表径流减少，土壤含水量更稳定，雨季路面不易积水。\n密集的草根固土保水，能涵养水源、保持水土，是天然的绿色海绵。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
      t({ x: 56, y: 288, width: 696, height: 38, text: '教学示意：比例用于比较三种植被的相对差异，并非实测值。', style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-card-grass', name: '说明卡 · 草地', x: 120, y: 460, width: 780, height: 344 },
  );

  const forestCard = group(
    [
      shape('roundRect', { name: '森林卡片底板', x: 0, y: 0, width: 780, height: 344, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: '#BFE7DA', width: 2 }, shadow: cardShadow }),
      shape('rect', { name: '森林强调条', x: 28, y: 32, width: 8, height: 280, radius: 4, fill: { type: 'solid', color: C.mintDark } }),
      icon({ name: '森林图标', x: 56, y: 28, width: 68, height: 68, icon: 'leaf', color: C.deep, strokeWidth: 2.2, background: { type: 'solid', color: '#D4F6EC' }, radius: 20 }),
      t({ x: 140, y: 22, width: 410, height: 52, text: '森林 · 绿色水库', style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 560, y: 26, width: 190, height: 38, text: '模式 · 森林', style: { fontSize: 20, fontWeight: 700, color: C.mintDark, align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 56, y: 110, width: 696, height: 44, text: '下渗约 55%　·　地表径流约 15%　·　蒸发约 30%', style: { fontSize: 24, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.4 } }),
      t({ x: 56, y: 160, width: 696, height: 122, text: '森林树冠截留、枯枝落叶层蓄水、根系疏松土壤：下渗最多，地表径流最少，土壤侵蚀最轻。\n森林能削减洪峰、补充地下水，持续更新陆地淡水，被誉为“绿色水库”。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
      t({ x: 56, y: 288, width: 696, height: 38, text: '教学示意：比例用于比较三种植被的相对差异，并非实测值。', style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-card-forest', name: '说明卡 · 森林', x: 120, y: 460, width: 780, height: 344, visible: false },
  );

  // 按 cover 变量条件切换初始说明卡（再次进入本页时保持上次选择）
  interact(p, 'pageEnter', [act.show('wc-card-bare', 'none'), act.hide('wc-card-grass', 'none'), act.hide('wc-card-forest', 'none')], { condition: when('cover', 'eq', 'bare') });
  interact(p, 'pageEnter', [act.show('wc-card-grass', 'none'), act.hide('wc-card-bare', 'none'), act.hide('wc-card-forest', 'none')], { condition: when('cover', 'eq', 'grass') });
  interact(p, 'pageEnter', [act.show('wc-card-forest', 'none'), act.hide('wc-card-bare', 'none'), act.hide('wc-card-grass', 'none')], { condition: when('cover', 'eq', 'forest') });

  // 三个地表类型按钮
  const bareBtn = btn({
    name: '选择裸地按钮',
    x: 32,
    y: 96,
    width: 220,
    height: 64,
    label: '裸地',
    icon: 'sun',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#F5E6D3',
      hoverBackground: '#FBEEDC',
      textColor: '#7A4A22',
      fontSize: 24,
      fontWeight: 700,
      radius: 32,
      borderColor: '#E3C3A0',
      borderWidth: 2,
      paddingX: 22,
    },
  });
  interact(bareBtn, 'click', [
    act.setVar('cover', 'bare'),
    act.hide('wc-card-grass', 'fade'),
    act.hide('wc-card-forest', 'fade'),
    act.show('wc-card-bare', 'rise'),
  ]);
  const grassBtn = btn({
    name: '选择草地按钮',
    x: 280,
    y: 96,
    width: 220,
    height: 64,
    label: '草地',
    icon: 'leaf',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.mint,
      hoverBackground: '#9BEBD4',
      textColor: C.deep,
      fontSize: 24,
      fontWeight: 700,
      radius: 32,
      borderColor: '#5CCFB2',
      borderWidth: 2,
      paddingX: 22,
    },
  });
  interact(grassBtn, 'click', [
    act.setVar('cover', 'grass'),
    act.hide('wc-card-bare', 'fade'),
    act.hide('wc-card-forest', 'fade'),
    act.show('wc-card-grass', 'rise'),
  ]);
  const forestBtn = btn({
    name: '选择森林按钮',
    x: 528,
    y: 96,
    width: 220,
    height: 64,
    label: '森林',
    icon: 'leaf',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#1A8F7A',
      hoverBackground: '#22A48D',
      textColor: C.onDark,
      fontSize: 24,
      fontWeight: 700,
      radius: 32,
      borderColor: '#147E6B',
      borderWidth: 2,
      paddingX: 22,
    },
  });
  interact(forestBtn, 'click', [
    act.setVar('cover', 'forest'),
    act.hide('wc-card-bare', 'fade'),
    act.hide('wc-card-grass', 'fade'),
    act.show('wc-card-forest', 'rise'),
  ]);

  const chooseCard = group(
    [
      shape('roundRect', { name: '地表类型选择底板', x: 0, y: 0, width: 780, height: 212, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ x: 32, y: 20, width: 350, height: 46, text: '① 选择地表类型', style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ x: 392, y: 24, width: 356, height: 38, text: '点击按钮，切换下方说明卡', style: { fontSize: 20, fontWeight: 400, color: C.muted, align: 'right', valign: 'middle', wrap: false } }),
      bareBtn,
      grassBtn,
      forestBtn,
    ],
    { id: 'wc-sim-choose', name: '地表类型选择卡', x: 120, y: 232, width: 780, height: 212 },
  );

  // 右上：滑块 + 动态文本卡
  const vegSlider = slider({
    id: 'wc-veg-slider',
    name: '植被覆盖率滑块',
    x: 32,
    y: 68,
    width: 796,
    height: 120,
    label: '植被覆盖率',
    min: 0,
    max: 100,
    step: 5,
    value: 30,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'veg_cover',
    syncFromVariable: true,
    trackColor: '#D8EEF6',
    fillColor: C.mintDeep,
    thumbColor: C.sun,
    textColor: C.ink,
    fontSize: 22,
  });
  const vegReadout = t({
    id: 'wc-veg-readout',
    name: '植被覆盖率动态读数',
    x: 32,
    y: 190,
    width: 796,
    height: 48,
    text: '植被覆盖率 {{veg_cover}}%',
    style: { fontSize: 28, fontWeight: 800, color: C.mintDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const sliderCard = group(
    [
      shape('roundRect', { name: '滑块卡片底板', x: 0, y: 0, width: 860, height: 252, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ x: 32, y: 18, width: 570, height: 46, text: '② 拖动滑块：改变植被覆盖率', style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ x: 612, y: 22, width: 216, height: 38, text: '0% ~ 100%', style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false } }),
      vegSlider,
      vegReadout,
    ],
    { id: 'wc-sim-slider-card', name: '植被覆盖率滑块卡', x: 940, y: 232, width: 860, height: 252 },
  );

  // 右中：三种植被下渗比例静态对比（progress）
  const barBare = progress({
    name: '裸地下渗比例',
    x: 128,
    y: 76,
    width: 700,
    height: 28,
    value: 15,
    orientation: 'horizontal',
    trackColor: '#E4F2F7',
    fillColor: '#E8A87C',
    fillColor2: '#D98A5C',
    radius: 14,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 20,
    labelPosition: 'right',
  });
  const barGrass = progress({
    name: '草地下渗比例',
    x: 128,
    y: 124,
    width: 700,
    height: 28,
    value: 40,
    orientation: 'horizontal',
    trackColor: '#E4F2F7',
    fillColor: C.sky,
    fillColor2: C.mint,
    radius: 14,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 20,
    labelPosition: 'right',
  });
  const barForest = progress({
    name: '森林下渗比例',
    x: 128,
    y: 172,
    width: 700,
    height: 28,
    value: 55,
    orientation: 'horizontal',
    trackColor: '#E4F2F7',
    fillColor: C.mintDeep,
    fillColor2: C.mint,
    radius: 14,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 20,
    labelPosition: 'right',
  });
  const progressCard = group(
    [
      shape('roundRect', { name: '进度条卡片底板', x: 0, y: 0, width: 860, height: 264, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ x: 32, y: 16, width: 630, height: 44, text: '③ 三种植被下渗比例对比（静态示意）', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      t({ x: 680, y: 18, width: 148, height: 38, text: '教学示意', style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 32, y: 70, width: 90, height: 40, text: '裸地', style: { fontSize: 22, fontWeight: 700, color: C.body, valign: 'middle', wrap: false } }),
      barBare,
      t({ x: 32, y: 118, width: 90, height: 40, text: '草地', style: { fontSize: 22, fontWeight: 700, color: C.body, valign: 'middle', wrap: false } }),
      barGrass,
      t({ x: 32, y: 166, width: 90, height: 40, text: '森林', style: { fontSize: 22, fontWeight: 700, color: C.body, valign: 'middle', wrap: false } }),
      barForest,
      t({ x: 32, y: 210, width: 796, height: 40, text: '下渗比例：裸地 < 草地 < 森林；植被越茂密，下渗越充分。', style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-sim-progress-card', name: '下渗比例对比卡', x: 940, y: 500, width: 860, height: 264 },
  );

  // 右下：条件分支按钮与两张隐藏结论卡（wait + branch）
  const checkBtn = btn({
    id: 'wc-sim-check',
    name: '读取模拟结论按钮',
    x: 940,
    y: 786,
    width: 230,
    height: 64,
    label: '读取模拟结论',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.deep,
      hoverBackground: C.deepSoft,
      textColor: C.onDark,
      fontSize: 22,
      fontWeight: 700,
      radius: 32,
      borderColor: C.deep,
      borderWidth: 0,
      paddingX: 20,
    },
  });
  const checkPopClip = animate(checkBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0 });
  interact(checkBtn, 'click', [
    act.play('wc-sim-check', checkPopClip.id),
    act.hide('wc-sim-tip', 'fade'),
    act.wait(300),
    act.branch(
      when('veg_cover', 'gte', '60'),
      [act.show('wc-sim-high', 'rise'), act.hide('wc-sim-low', 'fade'), act.audio('wc-asset-success', false)],
      [act.show('wc-sim-low', 'rise'), act.hide('wc-sim-high', 'fade')],
    ),
  ]);
  interact(checkBtn, 'hoverEnter', [act.show('wc-sim-tip', 'fade')]);
  interact(checkBtn, 'hoverLeave', [act.hide('wc-sim-tip', 'fade')]);
  interact(checkBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  interact(checkBtn, 'pressDown', [act.play('wc-sim-check', checkPopClip.id)]);
  interact(checkBtn, 'pressUp', [act.stop('wc-sim-check', checkPopClip.id)]);

  const highResult = group(
    [
      shape('roundRect', { name: '高覆盖结论底板', x: 0, y: 0, width: 610, height: 124, radius: 22, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.mint, width: 2 } }),
      icon({ name: '高覆盖图标', x: 20, y: 36, width: 48, height: 48, icon: 'leaf', color: C.mintDark, strokeWidth: 2.2 }),
      t({ x: 84, y: 12, width: 500, height: 44, text: '高覆盖结论（≥ 60%）', style: { fontSize: 24, fontWeight: 800, color: '#0B4F46', valign: 'middle', wrap: false } }),
      t({ x: 84, y: 56, width: 508, height: 40, text: '截留与下渗充足，地表径流较小，抗洪蓄水能力更强。', style: { fontSize: 20, fontWeight: 500, color: '#0B4F46', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-sim-high', name: '高覆盖结论卡', x: 1190, y: 774, width: 610, height: 124, visible: false },
  );
  const lowResult = group(
    [
      shape('roundRect', { name: '低覆盖结论底板', x: 0, y: 0, width: 610, height: 124, radius: 22, fill: { type: 'solid', color: '#FFF3D6' }, stroke: { color: '#F2C14E', width: 2 } }),
      icon({ name: '低覆盖图标', x: 20, y: 36, width: 48, height: 48, icon: 'sun', color: C.sunInk, strokeWidth: 2.2 }),
      t({ x: 84, y: 12, width: 500, height: 44, text: '低覆盖结论（< 60%）', style: { fontSize: 24, fontWeight: 800, color: C.sunInk, valign: 'middle', wrap: false } }),
      t({ x: 84, y: 56, width: 508, height: 40, text: '截留与下渗不足，地表径流增大，雨季更容易积水成涝。', style: { fontSize: 20, fontWeight: 500, color: '#6B4308', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-sim-low', name: '低覆盖结论卡', x: 1190, y: 774, width: 610, height: 124, visible: false },
  );

  const leftHint = t({
    id: 'wc-sim-hint',
    name: '模拟规律提示',
    x: 120,
    y: 818,
    width: 780,
    height: 40,
    text: '规律：植被覆盖率越高，截留与下渗越强，地表径流越少，抗洪蓄水能力越强。',
    style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 左下：模拟小贴士按钮与提示条（悬停“读取模拟结论”也会显示）
  const hintBtn = btn({
    id: 'wc-sim-tip-btn',
    name: '模拟小贴士按钮',
    x: 120,
    y: 862,
    width: 210,
    height: 46,
    label: '模拟小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23 },
  });
  wireTipButton(hintBtn, 'wc-sim-tip');
  const tipNode = tipPill('wc-sim-tip', '模拟规律小贴士', 342, 862, 558, 46, '调到森林模式或覆盖率 ≥ 60%，再读取结论。', 18);

  const { prev, next } = navButtons('wc-sim');
  wireNavButtons(prev, next, 'wc-sim-tip');
  const footer = footerBrand('wc-sim-footer');
  const num = pageNum('wc-sim-num', '07 / 11');

  add(
    p,
    kicker,
    title,
    sub,
    chooseCard,
    grassCard,
    bareCard,
    forestCard,
    sliderCard,
    progressCard,
    checkBtn,
    highResult,
    lowResult,
    leftHint,
    hintBtn,
    tipNode,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动展示提示；F 全屏；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('wc-sim-tip', 'fade'), act.wait(2800), act.hide('wc-sim-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('wc-sim-tip', 'fade')]);

  // 入场节奏：标题 → 选择卡 → 当前说明卡 → 滑块卡 → 进度条卡与条形填充 → 分支按钮
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(chooseCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(grassCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(sliderCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 580 });
  animate(progressCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 580 });
  animate(barBare, 'barFill', { startMode: 'delay', delay: 1850, duration: 1000 });
  animate(barGrass, 'barFill', { startMode: 'delay', delay: 1970, duration: 1000 });
  animate(barForest, 'barFill', { startMode: 'delay', delay: 2090, duration: 1000 });
  animate(checkBtn, 'riseIn', { startMode: 'delay', delay: 1900, duration: 520 });
  animate(leftHint, 'fadeIn', { duration: 460 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 5,
    script:
      '先请学生分别点击「裸地」「草地」「森林」，观察下方说明卡里下渗、地表径流与蒸发的比例变化，并说出规律：植被越茂密，下渗越多，地表径流越少。再请一位同学拖动「植被覆盖率」滑块，观察动态读数变化；右侧三根进度条直观对比三种植被的下渗比例（教学示意）。当覆盖率调到 60% 及以上时，点击「读取模拟结论」，系统会延迟片刻后按条件显示“高覆盖结论”并播放答对音效；低于 60% 则显示“低覆盖结论”。可追问：城市里增加绿地和透水地面，对减少内涝有什么帮助？把鼠标停在「读取模拟结论」上或点击「模拟小贴士」可以查看提示，按 F 键全屏。',
    goal: '通过切换地表类型、拖动植被覆盖率滑块与条件分支结论，理解植被对下渗、地表径流与蒸发的调节作用，知道增加绿地能减轻城市内涝。',
    points: [
      '裸地缺少植被截留，下渗少、地表径流大，容易水土流失与积水。',
      '草地能截留雨水、减缓流速，下渗增加、地表径流减少。',
      '森林树冠截留、枯叶蓄水、根系疏松土壤，下渗最多、径流最少。',
      '植被覆盖率越高，截留与下渗越强；达到 60% 及以上时，系统给出“高覆盖结论”。',
    ],
    question: '城市里把水泥地面改成绿地和透水地面，对减少内涝有什么帮助？',
    answer: '植被和透水地面能截留、下渗更多雨水，减少地表径流，暴雨时积水减轻，还能补充地下水。',
    operation: '点击「裸地」「草地」「森林」切换说明卡；拖动植被覆盖率滑块到 60% 以上；点击「读取模拟结论」查看分支结论；点击「模拟小贴士」或悬停「读取模拟结论」查看提示；双击结论按钮播放提示音；按 F 键全屏；点击空白处收起提示。',
    transition: '植被帮雨水“留下来”。在生活中，我们每天又要用掉多少水？下一站走进水资源与人类活动。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 水资源与人类活动（新增）
function buildHumanPage(): Page {
  const p = page(
    'wc-human',
    '水资源与人类活动',
    { type: 'gradient', color: '#F2FBF7', color2: '#E2F5FB', angle: 155 },
    { type: 'flip', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-human-kicker', '07 / 水资源与人类活动 · 节水行动 · WATER & PEOPLE');
  const title = pageTitle('wc-human-title', '水资源与人类活动：每一滴水都来之不易');
  const sub = pageSub('wc-human-sub', '拖动用水量滑块、读用水结构表，再把节水措施填一填、排一排。', C.body, 660);
  const num = pageNum('wc-human-num', '08 / 11');

  // 右上：用水结构表标题 + 表格（示例数据）
  const tableLabel = t({
    id: 'wc-human-table-label',
    name: '用水结构表标题',
    x: 860,
    y: 182,
    width: 940,
    height: 34,
    text: '② 读一读：某城市用水结构（示例数据，看哪个部门占比最高）',
    style: { fontSize: 22, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false },
  });
  const waterTable = table({
    id: 'wc-human-table',
    name: '城市用水结构表（示例数据）',
    x: 860,
    y: 224,
    width: 940,
    height: 272,
    columns: ['用水部门', '占比', '主要用水环节'],
    rows: [
      ['居民生活', '52%', '饮用、洗浴、洗衣、冲厕'],
      ['农业生产', '23%', '农田灌溉、畜禽养殖'],
      ['工业生产', '15%', '冷却、清洗、加工'],
      ['生态环境', '6%', '河道补水、绿化浇灌'],
      ['公共与其他', '4%', '学校、医院、商业服务'],
    ],
    columnWeights: [1.1, 0.7, 2.6],
    style: {
      headerBg: C.deep,
      headerColor: C.sun,
      rowBg: '#FFFFFF',
      altRowBg: '#F1FAFD',
      borderColor: '#D5ECF5',
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 18,
      rowHeight: 45,
      headerHeight: 45,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  // 左上：用水量滑块卡片（滑块 + 动态文本 + 分支判断按钮 + 打卡按钮 + 提示音按钮）
  const useSlider = slider({
    id: 'wc-human-slider',
    name: '人均日用水量滑块',
    x: 24,
    y: 48,
    width: 652,
    height: 104,
    label: '人均日用水量',
    min: 60,
    max: 260,
    step: 20,
    value: 140,
    unit: 'L',
    decimals: 0,
    showValue: true,
    variableName: 'wc_water_use',
    syncFromVariable: true,
    trackColor: '#D8EEF6',
    fillColor: '#1F86D6',
    thumbColor: C.sun,
    textColor: C.ink,
    fontSize: 21,
  });
  const useReadout = t({
    id: 'wc-human-readout',
    name: '人均日用水量动态读数',
    x: 28,
    y: 156,
    width: 644,
    height: 38,
    text: '人均日用水量：{{wc_water_use}} L /（人·天）',
    style: { fontSize: 24, fontWeight: 800, color: C.mintDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkBtn = btn({
    id: 'wc-human-check',
    name: '判断用水影响按钮',
    x: 28,
    y: 208,
    width: 252,
    height: 54,
    label: '判断用水影响',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 21, radius: 27 },
  });
  const checkClip = pressClip(checkBtn);
  interact(checkBtn, 'click', [
    act.hide('wc-human-tip', 'fade'),
    act.wait(250),
    act.branch(
      when('wc_water_use', 'gte', '180'),
      [
        act.hide('wc-human-pending', 'fade'),
        act.hide('wc-human-low', 'fade'),
        act.show('wc-human-high', 'rise'),
        act.audio('wc-asset-chime', false),
      ],
      [
        act.hide('wc-human-pending', 'fade'),
        act.hide('wc-human-high', 'fade'),
        act.show('wc-human-low', 'rise'),
        act.audio('wc-asset-success', false),
      ],
    ),
  ]);
  interact(checkBtn, 'hoverEnter', [act.show('wc-human-tip', 'fade')]);
  interact(checkBtn, 'hoverLeave', [act.hide('wc-human-tip', 'fade')]);
  interact(checkBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(checkBtn, checkClip);

  const checkinHint = t({
    id: 'wc-human-checkin-hint',
    name: '节水打卡动态提示',
    x: 298,
    y: 220,
    width: 378,
    height: 34,
    text: '节水打卡：{{wc_actions_done}} 项',
    style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkinBtn = btn({
    id: 'wc-human-checkin',
    name: '节水打卡按钮',
    x: 396,
    y: 10,
    width: 128,
    height: 40,
    label: '打卡 +1',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.mint,
      hoverBackground: '#9BEBD4',
      textColor: C.deep,
      fontSize: 17,
      fontWeight: 700,
      radius: 20,
      borderColor: '#5CCFB2',
      borderWidth: 2,
      paddingX: 12,
    },
  });
  const checkinClip = pressClip(checkinBtn);
  interact(checkinBtn, 'click', [act.addVar('wc_actions_done', '1'), act.audio('wc-asset-chime', false)]);
  interact(checkinBtn, 'doubleClick', [act.audio('wc-asset-success', false)]);
  bindPress(checkinBtn, checkinClip);

  const soundBtn = btn({
    id: 'wc-human-sound',
    name: '提示音按钮',
    x: 536,
    y: 10,
    width: 140,
    height: 40,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: '#EEF9FD',
      hoverBackground: '#DDF3FB',
      textColor: '#0E7FA8',
      fontSize: 17,
      fontWeight: 700,
      radius: 20,
      borderColor: '#A9DCEC',
      borderWidth: 2,
      paddingX: 12,
    },
  });
  const soundClip = pressClip(soundBtn);
  interact(soundBtn, 'click', [act.audio('wc-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('wc-asset-success', false)]);
  bindPress(soundBtn, soundClip);

  const sliderCard = group(
    [
      shape('roundRect', { name: '用水量滑块卡片底板', x: 0, y: 0, width: 700, height: 280, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ x: 28, y: 8, width: 360, height: 42, text: '① 拖动滑块：调整人均日用水量', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      checkinBtn,
      soundBtn,
      useSlider,
      useReadout,
      checkBtn,
      checkinHint,
    ],
    { id: 'wc-human-slider-card', name: '人均日用水量滑块卡', x: 120, y: 216, width: 700, height: 280 },
  );

  // 切回默认评价卡（初始显示）
  const pendingCard = group(
    [
      shape('roundRect', { name: '等待判断底板', x: 0, y: 0, width: 740, height: 74, radius: 20, fill: { type: 'solid', color: '#F1FAFD' }, stroke: { color: '#BFE3F0', width: 2 } }),
      icon({ name: '等待判断图标', x: 14, y: 17, width: 40, height: 40, icon: 'info', color: '#0E7FA8', strokeWidth: 2.2, background: { type: 'solid', color: '#E3F5FB' }, radius: 12 }),
      t({ x: 68, y: 7, width: 650, height: 32, text: '等待判断', style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 68, y: 38, width: 660, height: 30, text: '拖动滑块调整用水量后，点击「判断用水影响」查看节水评价与建议。', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-human-pending', name: '节水评价 · 等待判断', x: 120, y: 500, width: 740, height: 74 },
  );
  const highCard = group(
    [
      shape('roundRect', { name: '用水偏高底板', x: 0, y: 0, width: 740, height: 74, radius: 20, fill: { type: 'solid', color: '#FFF1E8' }, stroke: { color: '#F2C14E', width: 2 } }),
      icon({ name: '用水偏高图标', x: 14, y: 17, width: 40, height: 40, icon: 'warning', color: C.sunInk, strokeWidth: 2.2, background: { type: 'solid', color: '#FFF3D6' }, radius: 12 }),
      t({ x: 68, y: 7, width: 650, height: 32, text: '用水偏高（≥ 180 L）', style: { fontSize: 21, fontWeight: 800, color: '#B85F33', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 68, y: 38, width: 660, height: 30, text: '建议缩短淋浴时间、选用节水器具，洗菜水一水多用，及时报修漏水。', style: { fontSize: 18, fontWeight: 500, color: '#6B4308', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-human-high', name: '节水评价 · 用水偏高', x: 120, y: 500, width: 740, height: 74, visible: false },
  );
  const lowCard = group(
    [
      shape('roundRect', { name: '用水合理底板', x: 0, y: 0, width: 740, height: 74, radius: 20, fill: { type: 'solid', color: C.mintPale }, stroke: { color: C.mint, width: 2 } }),
      icon({ name: '用水合理图标', x: 14, y: 17, width: 40, height: 40, icon: 'leaf', color: C.mintDark, strokeWidth: 2.2, background: { type: 'solid', color: '#E8FBF4' }, radius: 12 }),
      t({ x: 68, y: 7, width: 650, height: 32, text: '用水合理（< 180 L）', style: { fontSize: 21, fontWeight: 800, color: '#0B4F46', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 68, y: 38, width: 660, height: 30, text: '已接近节水型城市水平，请继续保持一水多用、随手关水的好习惯。', style: { fontSize: 18, fontWeight: 500, color: '#0B4F46', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-human-low', name: '节水评价 · 用水合理', x: 120, y: 500, width: 740, height: 74, visible: false },
  );
  const tipNode = tipPill('wc-human-tip', '用水量评价小贴士', 120, 500, 740, 74, '小贴士：≥ 180 L 为用水偏高，< 180 L 为用水合理；点击按钮查看评价。', 19);

  // 左下：节水措施填空
  const fillNode = fillBlank({
    id: 'wc-human-fill',
    name: '节水措施填空',
    x: 120,
    y: 580,
    width: 740,
    height: 328,
    prefix: '措施填空 · 第 1 题',
    question: '补充节水措施：洗手关紧______，洗菜水______再利用。',
    blanks: [
      { id: 'wc-human-blank-1', label: '① 洗手时关紧 ______', placeholder: '填三个字', answers: ['水龙头', '龙头'], width: 180 },
      { id: 'wc-human-blank-2', label: '② 洗菜水 ______ 再利用', placeholder: '填四个字', answers: ['一水多用', '多次使用'], width: 180 },
    ],
    explanation: '随手关紧水龙头能减少长流水；洗菜、淘米水收集起来浇花、拖地，就是一水多用的节水好习惯。',
    correctText: '措施填对了！把节水变成日常习惯。',
    wrongText: '还有空没填对，再想想“关紧什么”“怎样再利用”。',
    variableName: 'wc_fill',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#F1FAFD',
      inputBorder: '#A9DCEC',
      focusColor: C.mintDeep,
      accent: C.mintDeep,
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 20,
      questionSize: 23,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：节水行动拖拽排序
  const actionSort = sortable({
    id: 'wc-human-sort',
    name: '节水行动拖拽排序',
    x: 892,
    y: 500,
    width: 908,
    height: 408,
    prompt: '拖拽排序：按“随手做到 → 长期坚持”的顺序排好节水行动。',
    items: [
      { id: 'wc-action-1', text: '随手关紧水龙头，不让水长流' },
      { id: 'wc-action-2', text: '缩短淋浴时间，洗浴用水接盆' },
      { id: 'wc-action-3', text: '淘米洗菜水一水多用，浇花拖地' },
      { id: 'wc-action-4', text: '选用节水器具，发现漏水及时报修' },
    ],
    correctOrder: ['wc-action-1', 'wc-action-2', 'wc-action-3', 'wc-action-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'wc_action_sort',
    explanation: '先做到随手关水，再把缩短淋浴、一水多用变成习惯，最后用节水器具和及时报修长期坚持。',
    correctText: '排序正确！节水就从这四件小事做起。',
    wrongText: '顺序还不对：先做马上能做到的，再坚持长期习惯。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: '#BFE3F0',
      itemTextColor: C.ink,
      activeBg: '#E0F4FB',
      activeBorder: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: C.mintDeep,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const { prev, next } = navButtons('wc-human');
  wireNavButtons(prev, next, 'wc-human-tip');
  const footer = footerBrand('wc-human-footer');

  add(
    p,
    kicker,
    title,
    sub,
    tableLabel,
    sliderCard,
    waterTable,
    pendingCard,
    highCard,
    lowCard,
    tipNode,
    fillNode,
    actionSort,
    footer,
    prev,
    next,
    num,
  );

  // 页面级编排：进入后自动展示小贴士；F 全屏、1/2 跳页；点击空白收起
  interact(p, 'pageEnter', [act.wait(400), act.show('wc-human-tip', 'fade'), act.wait(2600), act.hide('wc-human-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-sim')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-sponge')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-human-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(tableLabel, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(sliderCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(waterTable, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(pendingCard, 'riseIn', { duration: 520 });
  animate(fillNode, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(actionSort, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '先看右侧用水结构表（示例数据）：居民生活用水占 52%，农业占 23%，工业占 15%，生态环境占 6%，公共与其他占 4%，可见生活用水是城市节水的重点。请一位同学拖动左侧「人均日用水量」滑块，动态读数会显示当前用水量；再点「判断用水影响」：达到或超过 180 L 会显示“用水偏高”，低于 180 L 会显示“用水合理”，同时播放反馈音。接着完成下方填空题：洗手时关紧“水龙头”，洗菜水“一水多用”；再把四条节水行动按“随手做到 → 长期坚持”排序。点击「打卡 +1」可以累计节水打卡次数，按 F 全屏、按 1 返回上一页、按 2 进入海绵城市，点击空白处收起小贴士。',
    goal: '通过滑块、用水结构表、填空与排序，认识生活用水结构，理解用水量与节水评价的关系，并把节水意识转化为具体行动。',
    points: [
      '城市生活用水占比高，是节水行动最贴近日常的切入点（示例数据）。',
      '人均日用水量以 180 L 为界：达到或超过为偏高，低于为合理（教学示意）。',
      '随手关水、缩短淋浴、一水多用、选用节水器具与及时报修，都是可落地的节水行动。',
      '建设节水型城市需要家庭、学校与全社会共同参与。',
    ],
    question: '为什么说“生活用水是城市节水的重点”？',
    answer: '示例数据中居民生活用水占比最高（约 52%），每天洗衣、洗浴、冲厕都要用水；只要改变习惯，节水量就很可观。',
    operation: '拖动滑块到不同数值后点击「判断用水影响」，观察两张结论卡切换；点击「打卡 +1」累加节水打卡次数；完成填空题并点「提交检查」；拖动排序后点「检查顺序」；点击「提示音」/双击声音按钮播放音效；按 F 键全屏；点击空白处收起提示。',
    transition: '每一滴水都来之不易。除了在生活里节水，我们还可以让城市像海绵一样，把雨水留下来。接下来走进海绵城市。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 海绵城市与节水
function buildSpongePage(): Page {
  const p = page(
    'wc-sponge',
    '海绵城市与节水',
    { type: 'gradient', color: '#F1FBFF', color2: '#E4F8F2', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-sponge-kicker', '08 / 海绵城市 · 六字诀 · SPONGE CITY');
  const title = pageTitle('wc-sponge-title', '海绵城市：让雨水留下来、用起来');
  const sub = pageSub('wc-sponge-sub', '城市像海绵一样吸水、蓄水、渗水、净水，让雨水留下来、用起来——点击四张翻转卡，再完成右侧连线配对，最后把六字诀说出来。', C.body, 1500);

  // 左侧四张翻转卡片（2×2）
  const flipSpecs = [
    {
      id: 'wc-flip-paving',
      name: '翻转卡 · 透水铺装',
      frontTitle: '透水铺装',
      frontBody: '让雨水直接渗入地下，减少路面积水。\n点击翻面看作用。',
      backTitle: '透水铺装 · 渗水',
      backBody: '砖缝与孔隙让雨水下渗，补充地下水，减轻管网压力。',
      frontBg: '#E6F7FF',
      frontAccent: '#1F86D6',
      backBg: C.deepSoft,
      backAccent: C.sun,
    },
    {
      id: 'wc-flip-garden',
      name: '翻转卡 · 雨水花园',
      frontTitle: '雨水花园',
      frontBody: '路边的下凹绿地，收集并净化雨水。\n点击翻面看作用。',
      backTitle: '雨水花园 · 蓄渗',
      backBody: '汇集屋顶与路面雨水，经植物和土壤过滤后下渗、蓄存。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-flip-wetland',
      name: '翻转卡 · 湿地蓄水',
      frontTitle: '湿地蓄水',
      frontBody: '湖泊、湿地把雨水暂存起来。\n点击翻面看作用。',
      backTitle: '湿地蓄水 · 调蓄',
      backBody: '雨季蓄水削峰，旱季补水，还能净化水质、涵养生物。',
      frontBg: '#E6F7FF',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.mint,
    },
    {
      id: 'wc-flip-roof',
      name: '翻转卡 · 绿色屋顶',
      frontTitle: '绿色屋顶',
      frontBody: '给屋顶铺上植物，截留雨水。\n点击翻面看作用。',
      backTitle: '绿色屋顶 · 截留',
      backBody: '植物截留并蒸发部分雨水，降低屋面径流，缓解城市热岛。',
      frontBg: '#EAFBF7',
      frontAccent: C.mintDeep,
      backBg: '#0F6E58',
      backAccent: C.sun,
    },
  ] as const;

  const flipCards = flipSpecs.map((spec, index) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 120 + col * 414,
      y: 232 + row * 304,
      width: 390,
      height: 280,
      radius: 26,
      titleSize: 28,
      bodySize: 20,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  const leftHint = t({
    id: 'wc-sponge-hint',
    name: '翻转卡操作提示',
    x: 120,
    y: 830,
    width: 804,
    height: 40,
    text: '点击左侧四张卡片翻面，查看每项海绵设施的主要作用；再完成右侧连线配对。',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false },
  });

  // 右侧连线配对：海绵设施 ↔ 主要作用
  const matchNode = matching({
    id: 'wc-sponge-match',
    name: '海绵设施与作用连线配对',
    x: 970,
    y: 232,
    width: 830,
    height: 560,
    prompt: '连线配对：把海绵设施与它的主要作用连起来',
    leftTitle: '海绵设施',
    rightTitle: '主要作用',
    pairs: [
      { id: 'wc-pair-1', left: '透水铺装', right: '让雨水下渗，减少路面积水' },
      { id: 'wc-pair-2', left: '雨水花园', right: '收集并净化地表雨水' },
      { id: 'wc-pair-3', left: '湿地蓄水', right: '雨季蓄水，旱季补水' },
      { id: 'wc-pair-4', left: '绿色屋顶', right: '截留雨水，降低屋面径流' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'wc_match',
    explanation: '透水铺装、雨水花园、湿地和绿色屋顶共同构成海绵城市：渗、滞、蓄、净、用、排，让雨水重新参与水循环。',
    correctText: '配对全部正确！',
    wrongText: '有设施还没配对正确，再想一想它主要解决什么问题。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: '#E3F7FD',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: C.mintDeep,
      fontSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const lifeTip = group(
    [
      shape('roundRect', { name: '生活链接底板', x: 0, y: 0, width: 830, height: 72, radius: 20, fill: { type: 'solid', color: '#E8FBF4' }, stroke: { color: '#BFE7DA', width: 2 } }),
      icon({ name: '生活链接图标', x: 18, y: 18, width: 36, height: 36, icon: 'lightbulb', color: C.mintDark, strokeWidth: 2.2 }),
      t({ x: 68, y: 16, width: 744, height: 40, text: '生活链接：小区的透水砖、下凹绿地和屋顶花园，都是身边的海绵城市设施。', style: { fontSize: 21, fontWeight: 500, color: '#0B4F46', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-sponge-life', name: '海绵城市生活链接', x: 970, y: 806, width: 830, height: 72 },
  );

  // 左下：六字诀小贴士按钮与提示条
  const hintBtn = btn({
    id: 'wc-sponge-tip-btn',
    name: '六字诀小贴士按钮',
    x: 120,
    y: 872,
    width: 210,
    height: 44,
    label: '六字诀小贴士',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 22 },
  });
  wireTipButton(hintBtn, 'wc-sponge-tip');
  const tipNode = tipPill('wc-sponge-tip', '海绵城市六字诀提示', 342, 872, 554, 44, '渗、滞、蓄、净、用、排——海绵城市的六字诀。', 18);

  const { prev, next } = navButtons('wc-sponge');
  wireNavButtons(prev, next, 'wc-sponge-tip');
  const footer = footerBrand('wc-sponge-footer');
  const num = pageNum('wc-sponge-num', '09 / 11');

  add(p, kicker, title, sub, ...flipCards, leftHint, hintBtn, tipNode, matchNode, lifeTip, footer, prev, next, num);

  // 页面级编排：进入后自动展示六字诀提示；F 全屏；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('wc-sponge-tip', 'fade'), act.wait(2800), act.hide('wc-sponge-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('wc-sponge-tip', 'fade')]);

  // 入场节奏：标题 → 四张翻转卡依次翻出 → 配对组件 → 生活链接
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 600 });
  animate(sub, 'fadeIn', { duration: 440 });
  flipCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 120 : 60, duration: 720 });
  });
  animate(matchNode, 'zoomIn', { duration: 600 });
  animate(lifeTip, 'riseIn', { startMode: 'withPrev', delay: 300, duration: 520 });
  animate(leftHint, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 1060, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 4,
    script:
      '先请学生点击左侧四张翻转卡，依次认识透水铺装、雨水花园、湿地蓄水和绿色屋顶：它们分别通过下渗、收集净化、调蓄和截留，让雨水留在城市里，而不是快速排走。接着请一位同学上台完成右侧连线配对，把四类设施与主要作用对应起来；配对成功后课件会给出解析。最后联系生活：小区里的透水砖步道、下凹绿地、人工湿地和屋顶花园，都是海绵城市的组成部分。左下角「六字诀小贴士」按钮可显示或收起口诀，按 F 键全屏；可以追问：为什么海绵城市能同时缓解内涝并补充地下水？',
    goal: '认识透水铺装、雨水花园、湿地蓄水与绿色屋顶四类海绵设施及其作用，理解海绵城市“渗、滞、蓄、净、用、排”的原理。',
    points: [
      '透水铺装让雨水下渗，减少路面积水并补充地下水。',
      '雨水花园收集并净化地表雨水，是“渗”与“净”的典型设施。',
      '湿地蓄水雨季蓄水削峰、旱季补水，还能净化水质。',
      '绿色屋顶截留并蒸发部分雨水，降低屋面径流、缓解城市热岛。',
    ],
    question: '为什么海绵城市能同时缓解内涝并补充地下水？',
    answer: '因为海绵设施让雨水先下渗、滞蓄而不是马上排走：地表径流减少，暴雨时积水减轻；下渗的雨水又能补充地下水。',
    operation: '点击四张翻转卡翻面；点击右侧「配对」按钮完成连线；点击「六字诀小贴士」或悬停「下一页」查看提示；按 F 键全屏；点击空白处收起提示。',
    transition: '知道了海绵设施的作用，下一站我们把它变成一条完整的课堂探究流程：排序、小测、计时讨论和分层作业。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 海绵城市与课堂流程（新增）
function buildSpongeLabPage(): Page {
  const p = page(
    'wc-sponge-lab',
    '海绵城市与课堂流程',
    { type: 'gradient', color: '#F4FBFF', color2: '#E6F9F2', angle: 160 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-sponge-lab-kicker', '09 / 海绵城市与课堂流程 · 探究流程 · SPONGE LAB');
  const title = pageTitle('wc-sponge-lab-title', '海绵城市与课堂流程：把探究走完整');
  const sub = pageSub('wc-sponge-lab-sub', '沿着左侧流程一步步探究：读剖面图、给设施排序、完成小测与 60 秒讨论，再从分层作业中任选一项，最后用六字诀回顾。', C.body, 1480);
  const num = pageNum('wc-sponge-lab-num', '10 / 11');

  // 左上：海绵城市剖面示意插画（原创 SVG）+ 图注
  const pano = img({
    id: 'wc-lab-pano',
    name: '海绵城市剖面示意插画',
    x: 120,
    y: 224,
    width: 440,
    height: 244,
    assetId: 'wc-asset-sponge',
    fit: 'cover',
    radius: 22,
    border: { color: '#FFFFFF', width: 2, opacity: 1 },
    alt: '海绵城市剖面示意图：绿色屋顶、透水铺装、雨水花园与湿地蓄水让雨水下渗、滞蓄、净化并回用。',
    shadow: cardShadow,
  });
  const panoCaption = t({
    id: 'wc-lab-pano-caption',
    name: '剖面图说明',
    x: 120,
    y: 472,
    width: 440,
    height: 28,
    text: '图 2 · 海绵城市剖面示意（渗、滞、蓄、净、用、排）',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 左侧：课堂探究流程步骤条（点击切换当前环节）
  const flowStepper = stepper({
    id: 'wc-lab-stepper',
    name: '课堂探究流程步骤条',
    x: 120,
    y: 508,
    width: 440,
    height: 392,
    orientation: 'vertical',
    activeIndex: 1,
    clickable: true,
    variableName: 'wc_city_step',
    steps: [
      { id: 'wc-lab-step-1', title: '提出问题', desc: '下雨时，城市的水去哪儿了？', icon: 'help' },
      { id: 'wc-lab-step-2', title: '观察剖面', desc: '认识海绵设施与雨水路径。', icon: 'eye' },
      { id: 'wc-lab-step-3', title: '设施排序', desc: '按“渗—滞—蓄—用”给设施排队。', icon: 'layers' },
      { id: 'wc-lab-step-4', title: '随堂小测', desc: '检验对海绵城市原理的理解。', icon: 'target' },
      { id: 'wc-lab-step-5', title: '分层作业', desc: '基础巩固、提升设计与拓展调查。', icon: 'book' },
    ],
    style: {
      accent: '#0E7FA8',
      doneColor: '#1FA48C',
      lineColor: '#BFE3F0',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#FFFFFF',
      borderColor: C.rule,
      titleSize: 19,
      descSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右上左：随堂小测（3 个选项）
  const quizNode = quiz({
    id: 'wc-lab-quiz',
    name: '海绵城市随堂小测',
    x: 580,
    y: 216,
    width: 590,
    height: 424,
    prefix: '',
    question: '海绵城市中，透水铺装的主要作用是？',
    options: [
      { id: 'wc-lab-opt-a', text: '让雨水下渗，减少路面积水', correct: true },
      { id: 'wc-lab-opt-b', text: '把雨水直接排入河流', correct: false },
      { id: 'wc-lab-opt-c', text: '减少城市绿化面积', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'wc_lab_score',
    explanation: '透水铺装通过砖缝与孔隙让雨水下渗，补充地下水并减轻管网与路面积水压力。',
    correctText: '答对啦！透水铺装让雨水下渗、补充地下水。',
    wrongText: '再想想：海绵城市强调的是“渗、滞、蓄、净、用、排”。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F1FAFD',
      optionHoverBg: '#DDF3FB',
      accent: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 21,
      questionSize: 26,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上右：海绵城市设施拖拽排序
  const facilitySort = sortable({
    id: 'wc-lab-sort',
    name: '海绵城市设施排序',
    x: 1190,
    y: 216,
    width: 610,
    height: 424,
    prompt: '拖拽排序：按“渗 → 滞 → 蓄 → 用”排好设施。',
    items: [
      { id: 'wc-lab-facility-1', text: '透水铺装：让雨水下渗，减少路面积水' },
      { id: 'wc-lab-facility-2', text: '雨水花园：截留、滞蓄并净化雨水' },
      { id: 'wc-lab-facility-3', text: '湿地蓄水：雨季蓄水，旱季补水' },
      { id: 'wc-lab-facility-4', text: '净化回用：处理后的雨水用于绿化冲洗' },
    ],
    correctOrder: ['wc-lab-facility-1', 'wc-lab-facility-2', 'wc-lab-facility-3', 'wc-lab-facility-4'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'wc_sponge_sort',
    explanation: '雨水先通过透水铺装下渗，再经雨水花园滞蓄净化，由湿地蓄水调蓄，最后净化回用，完成“渗、滞、蓄、净、用、排”。',
    correctText: '排序正确！雨水从下渗到回用的路径很清楚。',
    wrongText: '顺序还不对：先让雨水渗下去，再滞蓄、净化，最后回用。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: '#BFE3F0',
      itemTextColor: C.ink,
      activeBg: '#E0F4FB',
      activeBorder: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: C.mintDeep,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右下：课堂讨论翻转卡
  const discussCard = flip({
    id: 'wc-lab-discuss',
    name: '课堂讨论翻转卡',
    x: 580,
    y: 654,
    width: 400,
    height: 246,
    radius: 24,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面看参考',
    shadow: cardShadow,
    front: {
      title: '课堂讨论',
      body: '校园操场换成透水铺装后，下雨时积水、地表径流和地下水会怎样变化？\n点击翻面看参考观点。',
      background: '#FFF9E8',
      color: C.ink,
      accent: C.sunDeep,
    },
    back: {
      title: '参考观点',
      body: '透水铺装让雨水下渗增多，地表径流减少，积水减轻；下渗的雨水还能补充地下水。',
      background: C.deepSoft,
      color: C.onDark,
      accent: C.sun,
    },
  });
  animate(discussCard, 'hoverLift');

  // 右下中：分层作业卡片
  const homework = group(
    [
      shape('roundRect', { name: '分层作业底板', x: 0, y: 0, width: 400, height: 246, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ name: '作业图标', x: 20, y: 16, width: 42, height: 42, icon: 'book', color: C.deep, strokeWidth: 2.1, background: { type: 'solid', color: C.skyPale }, radius: 14 }),
      t({ x: 72, y: 14, width: 200, height: 40, text: '分层作业', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 250, y: 18, width: 132, height: 30, text: '任选完成', style: { fontSize: 17, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 20, y: 64, width: 360, height: 32, text: '基础 · 说出“六字诀”，并各举一个生活例子。', style: { fontSize: 16, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false } }),
      t({ x: 20, y: 100, width: 360, height: 48, text: '提升 · 为校园设计一处雨水花园，画出雨水下渗与回用的路径。', style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true } }),
      t({ x: 20, y: 152, width: 360, height: 48, text: '拓展 · 调查身边一处透水铺装或下凹绿地，记录位置、做法与发现。', style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true } }),
      t({ x: 20, y: 208, width: 360, height: 26, text: '评价：说出原理 · 提出建议 · 联系生活', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-lab-homework', name: '分层作业卡片', x: 1000, y: 654, width: 400, height: 246 },
  );

  // 右下：讨论计时器与提示音控制
  const discussTimer = timer({
    id: 'wc-lab-timer',
    name: '讨论计时器 · 60 秒',
    x: 1420,
    y: 654,
    width: 240,
    height: 130,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: '#BFE3F0', accent: '#C98A12', fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  const soundBtn = btn({
    id: 'wc-lab-sound',
    name: '提示音按钮',
    x: 1680,
    y: 654,
    width: 120,
    height: 56,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 22, paddingX: 10 },
  });
  const soundClip = pressClip(soundBtn);
  interact(soundBtn, 'click', [act.audio('wc-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('wc-asset-success', false)]);
  bindPress(soundBtn, soundClip);

  const stopBtn = btn({
    id: 'wc-lab-stop',
    name: '停止提示音按钮',
    x: 1680,
    y: 720,
    width: 120,
    height: 56,
    label: '停止',
    icon: 'stop',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 22, paddingX: 10 },
  });
  interact(stopBtn, 'click', [act.stopAudio()]);

  // 课堂口诀提示卡（初始隐藏，由「六字诀」按钮、H 键或页面进入事件控制）
  const tipNode = t({
    id: 'wc-lab-tip',
    name: '课堂口诀提示卡',
    x: 1420,
    y: 794,
    width: 380,
    height: 106,
    text: '课堂口诀：渗、滞、蓄、净、用、排。\n让雨水先渗下去、留下来，再净化利用。',
    padding: 12,
    radius: 20,
    background: { type: 'solid', color: C.deep },
    style: { fontSize: 19, fontWeight: 600, color: C.onDark, align: 'left', valign: 'middle', lineHeight: 1.5, wrap: true },
  });
  tipNode.visible = false;

  // 底部操作区：上一页 / 返回封面 / 重做本页 / 全屏 / 六字诀
  const prevBtn = btn({
    id: 'wc-lab-prev',
    name: '上一页按钮',
    x: 120,
    y: 908,
    width: 180,
    height: 58,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: ghostBtnStyle,
  });
  const prevClip = pressClip(prevBtn);
  interact(prevBtn, 'click', [act.prev()]);
  bindPress(prevBtn, prevClip);

  const homeBtn = btn({
    id: 'wc-lab-home',
    name: '返回封面按钮',
    x: 316,
    y: 908,
    width: 180,
    height: 58,
    label: '返回封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: ghostBtnStyle,
  });
  const homeClip = pressClip(homeBtn);
  interact(homeBtn, 'click', [act.goto('wc-cover')]);
  bindPress(homeBtn, homeClip);

  const resetBtn = btn({
    id: 'wc-lab-reset',
    name: '重做本页按钮',
    x: 512,
    y: 908,
    width: 180,
    height: 58,
    label: '重做本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: ghostBtnStyle,
  });
  const resetClip = pressClip(resetBtn);
  interact(resetBtn, 'click', [
    act.setVar('wc_lab_score', '0'),
    act.setVar('wc_sponge_sort', ''),
    act.setVar('wc_city_step', '1'),
    act.setVar('wc_show_tip', 'no'),
    act.resetPage(),
  ]);
  bindPress(resetBtn, resetClip);

  const fullBtn = btn({
    id: 'wc-lab-full',
    name: '全屏演示按钮',
    x: 708,
    y: 908,
    width: 180,
    height: 58,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: deepBtnStyle,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(fullBtn, pressClip(fullBtn));

  const mnemonicBtn = btn({
    id: 'wc-lab-mnemonic-btn',
    name: '六字诀提示按钮',
    x: 904,
    y: 908,
    width: 190,
    height: 58,
    label: '六字诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: ghostBtnStyle,
  });
  const mnemonicClip = pressClip(mnemonicBtn);
  interact(mnemonicBtn, 'click', [act.toggleVar('wc_show_tip'), act.toggle('wc-lab-tip', 'rise')]);
  interact(mnemonicBtn, 'hoverEnter', [act.show('wc-lab-tip', 'fade')]);
  interact(mnemonicBtn, 'hoverLeave', [act.hide('wc-lab-tip', 'fade')]);
  interact(mnemonicBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(mnemonicBtn, mnemonicClip);

  const bottomHint = t({
    id: 'wc-lab-hint',
    name: '口诀状态与快捷键提示',
    x: 1114,
    y: 920,
    width: 270,
    height: 36,
    text: '口诀状态 {{wc_show_tip}} · 按 F 全屏',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footerNum = t({
    id: 'wc-lab-num',
    name: '页码 10 / 11',
    x: 1400,
    y: 920,
    width: 400,
    height: 40,
    text: '10 / 11 · 海绵城市与课堂流程',
    style: { fontSize: 19, fontWeight: 600, color: C.muted, letterSpacing: 1, align: 'right', valign: 'middle', wrap: false },
  });
  const footer = footerBrand('wc-lab-footer');

  add(
    p,
    kicker,
    title,
    sub,
    pano,
    panoCaption,
    flowStepper,
    quizNode,
    facilitySort,
    discussCard,
    homework,
    discussTimer,
    soundBtn,
    stopBtn,
    tipNode,
    prevBtn,
    homeBtn,
    resetBtn,
    fullBtn,
    mnemonicBtn,
    bottomHint,
    footerNum,
    footer,
  );

  // 页面级编排：进入后自动展示口诀卡；H 切换口诀与状态变量；F 全屏；1 返回封面、2 返回海绵城市；点击空白收起
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.toggleVar('wc_show_tip'), act.toggle('wc-lab-tip', 'rise')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('wc-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-sponge')], { key: '2' });
  interact(p, 'pageEnter', [act.wait(500), act.show('wc-lab-tip', 'fade'), act.wait(3000), act.hide('wc-lab-tip', 'fade')]);
  interact(p, 'backgroundClick', [act.hide('wc-lab-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(pano, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(panoCaption, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(flowStepper, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(facilitySort, 'slideInRight', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(discussCard, 'riseIn', { duration: 520 });
  animate(homework, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 520 });
  animate(discussTimer, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(soundBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(stopBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(prevBtn, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(homeBtn, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 900, duration: 460 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 940, duration: 460 });
  animate(mnemonicBtn, 'zoomIn', { startMode: 'delay', delay: 980, duration: 460 });
  animate(bottomHint, 'fadeIn', { startMode: 'delay', delay: 1020, duration: 420 });
  animate(footerNum, 'fadeIn', { startMode: 'delay', delay: 1020, duration: 420 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script:
      '先带学生看左侧探究流程：提出问题、观察剖面、设施排序、随堂小测、分层作业；点击步骤可以切换当前环节。接着读剖面图：绿色屋顶截留雨水，透水铺装让雨水下渗，雨水花园滞蓄并净化雨水，湿地蓄水调峰，处理后的雨水还能回用。请学生完成右侧设施排序（透水铺装 → 雨水花园 → 湿地蓄水 → 净化回用）和随堂小测（答案为 A：让雨水下渗、减少路面积水）。翻看下方“课堂讨论”卡：操场换成透水铺装后，积水减轻、地表径流减少、地下水得到补给。可用 60 秒计时器组织讨论，再按分层作业自主选择任务。点击「提示音」播放铃声、「停止」结束；点「六字诀」或按 H 键切换口诀；按 F 全屏、按 1 返回封面、按 2 返回上一页；返回按钮可回到上一页或封面，重做本页会清空选项与排序。',
    goal: '用流程步骤条梳理完整探究过程，通过剖面图、设施排序、小测与讨论，把海绵城市“渗、滞、蓄、净、用、排”的原理落实到行动与作业中。',
    points: [
      '海绵城市通过透水铺装、雨水花园、湿地蓄水与净化回用，让雨水渗下去、留下来、用起来。',
      '设施排序体现“渗 → 滞 → 蓄 → 用”的雨水管理顺序。',
      '透水铺装的主要作用是让雨水下渗、减少路面积水并补充地下水。',
      '分层作业分为基础、提升、拓展三层，可结合校园与社区实际完成。',
    ],
    question: '校园操场如果全部换成透水铺装，下雨时会有什么变化？',
    answer: '雨水下渗增多，地表径流减少，路面积水减轻；下渗的雨水还能补充地下水，减轻排水管网压力。',
    operation: '点击左侧步骤条切换流程；拖动右侧设施排序并点「检查顺序」；完成选择题；点击讨论卡翻面；点击计时器开始 60 秒讨论；点击「提示音」/「停止」控制音效；点击「六字诀」或按 H 键切换口诀；底部按钮可上一页、返回封面、重做本页、全屏。',
    transition: '最后，我们用一组随堂检测和课堂小结，把整节课的收获串起来。按「下一页」进入检测页，也可以按 2 回到上一页复习海绵城市设施。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 随堂检测与小结
function buildQuizPage(): Page {
  const p = page(
    'wc-quiz',
    '随堂检测与小结',
    { type: 'gradient', color: C.deepDark, color2: '#0D5A78', angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 背景气泡特效（置于底层）
  const bubbles = effect({
    id: 'wc-quiz-bubbles',
    name: '气泡特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'bubbles',
    colors: [C.sky, C.mint, C.onDark],
    count: 26,
    speed: 0.6,
    size: 0.95,
    loop: true,
    autoPlay: true,
  });

  const kicker = pageKicker('wc-quiz-kicker', '10 / 随堂检测与小结 · 通关与回顾 · CHECK & SUMMARY', C.sun);
  const title = pageTitle('wc-quiz-title', '随堂检测：跟着水滴，再走一遍', C.onDark, 1240, 52);

  const timerLabel = t({
    id: 'wc-quiz-timer-label',
    name: '倒计时提示',
    x: 1380,
    y: 108,
    width: 170,
    height: 42,
    text: '限时 45 秒',
    style: { fontSize: 22, fontWeight: 700, color: C.sun, align: 'right', valign: 'middle', wrap: false },
  });
  const countdown = timer({
    id: 'wc-quiz-timer',
    name: '45 秒随堂检测倒计时',
    x: 1580,
    y: 64,
    width: 220,
    height: 124,
    mode: 'countdown',
    duration: 45,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请停笔自查',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: '#BFE3F0', accent: '#C98A12', fontSize: 36, radius: 22 },
  });

  // 左：随堂选择题（第 1 题）
  const quizNode = quiz({
    id: 'wc-quiz-choice',
    name: '随堂选择题 · 水汽输送',
    x: 120,
    y: 216,
    width: 800,
    height: 516,
    prefix: '随堂检测 · 第 1 题',
    question: '下列哪一环节能把海洋水汽输送到陆地上空？',
    options: [
      { id: 'wc-q1-a', text: '蒸发', correct: false },
      { id: 'wc-q1-b', text: '水汽输送', correct: true },
      { id: 'wc-q1-c', text: '下渗', correct: false },
      { id: 'wc-q1-d', text: '地表径流', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'wc_score',
    explanation: '水汽输送由大气环流完成：海洋上空的水汽被风带到陆地上空，遇冷凝结形成降水。',
    correctText: '答对啦！水汽输送靠大气环流。',
    wrongText: '再想一想：谁把海洋上空的水汽带到陆地？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F1FAFD',
      optionHoverBg: '#DDF3FB',
      accent: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 22,
      questionSize: 28,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右：拖拽排序（水循环环节）
  const sortNode = sortable({
    id: 'wc-quiz-sort',
    name: '水循环环节拖拽排序',
    x: 950,
    y: 216,
    width: 850,
    height: 516,
    prompt: '拖拽排序：把一滴水从海洋出发的旅行按顺序排好。',
    items: [
      { id: 'wc-sort-1', text: '海面蒸发，水汽升入空中' },
      { id: 'wc-sort-2', text: '水汽输送，从海洋到陆地上空' },
      { id: 'wc-sort-3', text: '遇冷凝结，以降水回到地面' },
      { id: 'wc-sort-4', text: '沿地表汇成河流（地表径流）' },
      { id: 'wc-sort-5', text: '下渗成为地下水，最终流回海洋' },
    ],
    correctOrder: ['wc-sort-1', 'wc-sort-2', 'wc-sort-3', 'wc-sort-4', 'wc-sort-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'wc_sort',
    explanation: '水循环按“蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 → 地下径流”的顺序循环，海洋是水汽的主要来源。',
    correctText: '排序正确！一滴水顺利回到了海洋。',
    wrongText: '顺序还不对，再想想每个环节发生的位置。',
    style: {
      promptColor: C.ink,
      itemBg: '#F4FCFF',
      itemBorder: '#BFE3F0',
      itemTextColor: C.ink,
      activeBg: '#E0F4FB',
      activeBorder: '#0E7FA8',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: '#0E7FA8',
      fontSize: 21,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 四条课堂小结
  const summarySpecs = [
    { id: 'wc-sum-1', icon: 'sun', accent: C.sun, title: '太阳是动力', body: '太阳辐射驱动蒸发与蒸腾，是水循环最重要的能量来源。' },
    { id: 'wc-sum-2', icon: 'refresh', accent: C.mint, title: '七个环节', body: '蒸发、蒸腾、输送、降水、径流、下渗、地下径流七个环节。' },
    { id: 'wc-sum-3', icon: 'globe', accent: '#7DD3FC', title: '三种循环', body: '海陆间循环最重要，陆地内与海上内循环各有特点、相互联系。' },
    { id: 'wc-sum-4', icon: 'leaf', accent: '#FFB38F', title: '植被保水', body: '植被覆盖率越高，下渗越多，地表径流越少，抗洪能力越强。' },
  ] as const;

  const summaryCards = summarySpecs.map((spec, index) =>
    group(
      [
        shape('roundRect', { name: '小结卡片底板', x: 0, y: 0, width: 405, height: 136, radius: 22, fill: { type: 'solid', color: C.deepSoft }, stroke: { color: '#2888A8', width: 1.5 } }),
        icon({ name: `${spec.title}图标`, x: 18, y: 20, width: 46, height: 46, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.accent, opacity: 0.2 }, radius: 14 }),
        t({ x: 80, y: 10, width: 305, height: 40, text: spec.title, style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 80, y: 52, width: 305, height: 76, text: spec.body, style: { fontSize: 20, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
      ],
      { id: spec.id, name: `小结 · ${spec.title}`, x: 120 + index * 425, y: 738, width: 405, height: 136 },
    ),
  );
  summaryCards.forEach((card) => animate(card, 'hoverLift'));

  // 底部操作按钮（深色页面样式）
  const secondaryBtnStyle = {
    background: C.deepSoft,
    hoverBackground: '#157A9E',
    textColor: C.onDark,
    fontSize: 22,
    fontWeight: 700,
    radius: 32,
    borderColor: C.sky,
    borderWidth: 2,
    paddingX: 20,
  };
  const prevBtn = btn({
    id: 'wc-quiz-prev',
    name: '上一页按钮',
    x: 120,
    y: 908,
    width: 170,
    height: 64,
    label: '上一页',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: secondaryBtnStyle,
  });
  interact(prevBtn, 'click', [act.prev()]);
  const coverBtn = btn({
    id: 'wc-quiz-cover',
    name: '回到封面按钮',
    x: 306,
    y: 908,
    width: 190,
    height: 64,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: secondaryBtnStyle,
  });
  interact(coverBtn, 'click', [act.goto('wc-cover')]);
  const resetBtn = btn({
    id: 'wc-quiz-reset',
    name: '重置本页按钮',
    x: 512,
    y: 908,
    width: 190,
    height: 64,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: secondaryBtnStyle,
  });
  interact(resetBtn, 'click', [act.resetPage()]);
  const restartBtn = btn({
    id: 'wc-quiz-restart',
    name: '重新开始按钮',
    x: 718,
    y: 908,
    width: 210,
    height: 64,
    label: '重新开始',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: {
      background: C.sun,
      hoverBackground: '#FFE29A',
      textColor: '#083D52',
      fontSize: 24,
      fontWeight: 800,
      radius: 32,
      borderColor: C.sun,
      borderWidth: 0,
      paddingX: 24,
    },
  });
  interact(restartBtn, 'click', [act.restart()]);
  interact(restartBtn, 'hoverEnter', [act.show('wc-quiz-tip', 'fade')]);
  interact(restartBtn, 'hoverLeave', [act.hide('wc-quiz-tip', 'fade')]);
  bindPress(restartBtn, pressClip(restartBtn));

  const passBtn = btn({
    id: 'wc-quiz-pass',
    name: '通关音效按钮',
    x: 944,
    y: 908,
    width: 180,
    height: 64,
    label: '通关音效',
    icon: 'trophy',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: {
      background: C.mintDark,
      hoverBackground: '#1FA48C',
      textColor: C.onDark,
      fontSize: 22,
      fontWeight: 700,
      radius: 32,
      borderColor: C.mint,
      borderWidth: 2,
      paddingX: 18,
    },
  });
  const passClip = pressClip(passBtn);
  interact(passBtn, 'click', [act.stop('wc-quiz-pass', passClip), act.play('wc-quiz-pass', passClip), act.audio('wc-asset-success', false)]);
  interact(passBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  interact(passBtn, 'hoverEnter', [act.show('wc-quiz-tip', 'fade')]);
  interact(passBtn, 'hoverLeave', [act.hide('wc-quiz-tip', 'fade')]);
  bindPress(passBtn, passClip);

  const fullBtn = btn({
    id: 'wc-quiz-full',
    name: '全屏演示按钮',
    x: 1140,
    y: 908,
    width: 180,
    height: 64,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: secondaryBtnStyle,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'doubleClick', [act.audio('wc-asset-chime', false)]);
  bindPress(fullBtn, pressClip(fullBtn));

  const hint = t({
    id: 'wc-quiz-hint',
    name: '重开提示',
    x: 120,
    y: 876,
    width: 560,
    height: 28,
    text: '重新开始会重置全部变量与作答，并回到第 1 页封面，可重新学习。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });
  const quizTip = tipPill('wc-quiz-tip', '检测页操作提示', 700, 874, 480, 30, '双击按钮播放提示音 · F 全屏 · R 重置本页', 17);
  const footerNum = t({
    id: 'wc-quiz-num',
    name: '页码 11 / 11',
    x: 1340,
    y: 920,
    width: 460,
    height: 40,
    text: '11 / 11 · 随堂检测与小结',
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkMuted, letterSpacing: 2, align: 'right', valign: 'middle', wrap: false },
  });

  // 庆祝彩带：进入页面播放一次，覆盖整页
  const confetti = effect({
    id: 'wc-quiz-confetti',
    name: '庆祝彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.sun, C.mint, C.sky, C.coral, C.onDark],
    count: 48,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  add(
    p,
    bubbles,
    kicker,
    title,
    timerLabel,
    countdown,
    quizNode,
    sortNode,
    ...summaryCards,
    prevBtn,
    coverBtn,
    resetBtn,
    restartBtn,
    passBtn,
    fullBtn,
    hint,
    quizTip,
    footerNum,
    confetti,
  );

  // 页面级编排：进入后自动展示操作提示；F 全屏、R 重置本页、1 回封面、2 返回上一页；点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('wc-quiz-tip', 'fade'), act.wait(2800), act.hide('wc-quiz-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.goto('wc-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-sponge-lab')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-quiz-tip', 'fade')]);

  // 入场节奏：标题 → 倒计时 → 题目 → 排序 → 四条小结 → 底部按钮
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 580 });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 960, duration: 460 });
  animate(countdown, 'riseIn', { startMode: 'delay', delay: 1000, duration: 540 });
  animate(quizNode, 'zoomIn', { duration: 580 });
  animate(sortNode, 'slideInRight', { startMode: 'withPrev', delay: 180, duration: 580 });
  summaryCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 90 : 40, duration: 560 });
  });
  animate(prevBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(coverBtn, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(passBtn, 'zoomIn', { startMode: 'delay', delay: 920, duration: 460 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 960, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 980, duration: 440 });
  animate(footerNum, 'fadeIn', { startMode: 'delay', delay: 980, duration: 440 });

  richNotes(p, {
    minutes: 4,
    script:
      '先给学生 45 秒独立完成左侧选择题与右侧排序题。选择题正确答案是 B「水汽输送」：大气环流把海洋上空的水汽带到陆地上空；排序的正确顺序为蒸发、水汽输送、降水、地表径流 / 下渗、地下径流。可点击右上角计时器开始 45 秒倒计时，完成后逐题讲评解析。最后带学生齐读四条小结：太阳是动力、七个环节、三种循环、植被保水。点击「重新开始」可清空变量与作答回到封面，点击「回到封面」可自由复习；点击「通关音效」播放庆祝提示音，按 F 键全屏、按 R 键重置本页、按 1 回到封面。',
    goal: '用选择题、拖拽排序与课堂小结检测本课核心知识，形成“动力—环节—类型—保水”的结构化认识。',
    points: [
      '水汽输送由大气环流完成，是把海洋水汽送到陆地上空的关键环节。',
      '水循环的完整顺序：蒸发 → 水汽输送 → 降水 → 地表径流 / 下渗 → 地下径流。',
      '太阳辐射是水循环的动力；三种循环中海陆间循环对陆地淡水更新最重要。',
      '植被覆盖率越高，下渗越多、地表径流越少，海绵城市与节水行动能让我们更好地利用雨水。',
    ],
    question: '为什么说“太阳是水循环的动力”？',
    answer: '太阳辐射提供热量，使海洋水和陆地水蒸发、植物蒸腾成为水汽；水汽上升遇冷凝结降水，推动整个循环不断进行。',
    operation: '点击计时器开始 45 秒倒计时；完成选择题与排序；点击「通关音效」播放庆祝提示音，双击按钮播放提示音；点击「重新开始」重置变量并回到第 1 页；按 F 全屏、按 R 重置本页、按 1 回到封面、按 2 返回上一页；点击空白处收起提示。',
    transition: '课后请完成分层作业：用六字诀向家人介绍海绵城市，并记录身边的一处节水做法。',
  });
  return p;
}

// ---------------------------------------------------------------- 内嵌素材（原创 SVG 与 WAV 提示音）

/** 原创 SVG 1：水循环全景示意插画（900×560），含海洋、陆地、山脉、云雨、箭头与中文标注 */
const WATER_CYCLE_PANORAMA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560" font-family="Microsoft YaHei, PingFang SC, sans-serif">
  <defs>
    <linearGradient id="panoSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EAF9FF"/>
      <stop offset="1" stop-color="#BEEBFA"/>
    </linearGradient>
    <linearGradient id="panoSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#38BDF8"/>
      <stop offset="1" stop-color="#0A4D68"/>
    </linearGradient>
    <linearGradient id="panoLand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9AF0D6"/>
      <stop offset="1" stop-color="#4BCBAE"/>
    </linearGradient>
    <linearGradient id="panoSun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFE58F"/>
      <stop offset="1" stop-color="#FFB84D"/>
    </linearGradient>
    <clipPath id="panoClip"><rect x="0" y="0" width="900" height="560" rx="30"/></clipPath>
    <marker id="panoArrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#1F86D6"/>
    </marker>
    <marker id="panoArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#D99A1F"/>
    </marker>
    <marker id="panoArrowDeep" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#0A6F94"/>
    </marker>
  </defs>
  <g clip-path="url(#panoClip)">
    <rect x="0" y="0" width="900" height="560" fill="url(#panoSky)"/>
    <!-- 太阳与光芒 -->
    <g fill="#FFD166" opacity="0.55">
      <rect x="790" y="18" width="6" height="22" rx="3"/>
      <rect x="790" y="136" width="6" height="22" rx="3"/>
      <rect x="730" y="76" width="22" height="6" rx="3"/>
      <rect x="834" y="76" width="22" height="6" rx="3"/>
      <rect x="746" y="36" width="18" height="6" rx="3" transform="rotate(45 755 39)"/>
      <rect x="826" y="36" width="18" height="6" rx="3" transform="rotate(-45 835 39)"/>
      <rect x="746" y="128" width="18" height="6" rx="3" transform="rotate(-45 755 131)"/>
      <rect x="826" y="128" width="18" height="6" rx="3" transform="rotate(45 835 131)"/>
    </g>
    <circle cx="793" cy="86" r="40" fill="url(#panoSun)"/>
    <circle cx="780" cy="72" r="12" fill="#FFF7D6" opacity="0.8"/>
    <!-- 云 A（海洋上空） -->
    <g fill="#FFFFFF" opacity="0.96">
      <ellipse cx="380" cy="110" rx="88" ry="32"/>
      <ellipse cx="338" cy="96" rx="50" ry="40"/>
      <ellipse cx="400" cy="88" rx="54" ry="44"/>
      <ellipse cx="448" cy="104" rx="46" ry="30"/>
    </g>
    <!-- 云 B（陆地上空） -->
    <g fill="#F7FDFF" opacity="0.96">
      <ellipse cx="650" cy="112" rx="88" ry="32"/>
      <ellipse cx="612" cy="96" rx="48" ry="38"/>
      <ellipse cx="672" cy="86" rx="54" ry="44"/>
      <ellipse cx="720" cy="102" rx="44" ry="30"/>
    </g>
    <!-- 海洋 -->
    <rect x="-20" y="378" width="470" height="210" fill="url(#panoSea)"/>
    <path d="M-20 392 Q 40 356 100 386 T 220 382 T 340 386 T 450 380 L 450 402 L -20 402 Z" fill="#7DD3FC" opacity="0.55"/>
    <ellipse cx="120" cy="386" rx="58" ry="7" fill="#E6F8FF" opacity="0.55"/>
    <ellipse cx="300" cy="380" rx="42" ry="6" fill="#E6F8FF" opacity="0.5"/>
    <!-- 陆地与海岸线 -->
    <path d="M 390 560 L 390 430 Q 460 396 540 414 Q 610 376 680 398 Q 760 362 836 392 Q 868 384 900 394 L 900 560 Z" fill="url(#panoLand)"/>
    <!-- 山脉与雪顶 -->
    <path d="M 588 404 L 690 218 L 792 404 Z" fill="#4A8FA8"/>
    <path d="M 690 218 L 734 292 L 714 280 L 700 298 L 684 276 L 668 292 Z" fill="#F4FCFF"/>
    <!-- 河流（地表径流） -->
    <path d="M 690 404 Q 640 432 562 440 Q 492 448 430 420" fill="none" stroke="#1F9BD8" stroke-width="12" stroke-linecap="round" marker-end="url(#panoArrowBlue)"/>
    <!-- 地下水带、下渗与地下径流 -->
    <rect x="400" y="498" width="500" height="42" fill="#0A6F94" opacity="0.26"/>
    <path d="M 730 424 L 730 494" fill="none" stroke="#0A6F94" stroke-width="7" stroke-linecap="round" marker-end="url(#panoArrowDeep)"/>
    <path d="M 690 519 L 440 519" fill="none" stroke="#0A6F94" stroke-width="7" stroke-linecap="round" marker-end="url(#panoArrowDeep)" opacity="0.85"/>
    <!-- 树木 -->
    <g>
      <rect x="820" y="356" width="8" height="40" rx="4" fill="#0B6B5A"/>
      <circle cx="824" cy="344" r="28" fill="#1FA48C"/>
      <circle cx="800" cy="366" r="22" fill="#178F7A"/>
      <circle cx="850" cy="364" r="22" fill="#178F7A"/>
      <rect x="862" y="386" width="6" height="26" rx="3" fill="#0B6B5A"/>
      <circle cx="865" cy="376" r="20" fill="#1FA48C"/>
    </g>
    <!-- 蒸发、水汽输送与植物蒸腾箭头 -->
    <path d="M 248 366 Q 236 282 292 198" fill="none" stroke="#D99A1F" stroke-width="7" stroke-linecap="round" marker-end="url(#panoArrowGold)"/>
    <path d="M 466 142 Q 508 132 550 140" fill="none" stroke="#1F86D6" stroke-width="7" stroke-linecap="round" marker-end="url(#panoArrowBlue)"/>
    <path d="M 824 312 Q 830 270 816 220" fill="none" stroke="#5CC8F5" stroke-width="6" stroke-linecap="round" marker-end="url(#panoArrowBlue)"/>
    <!-- 降水雨滴 -->
    <g stroke="#38BDF8" stroke-width="5" stroke-linecap="round">
      <path d="M 600 160 L 584 226"/>
      <path d="M 640 166 L 624 232"/>
      <path d="M 680 160 L 664 226"/>
      <path d="M 720 166 L 704 232"/>
    </g>
    <!-- 中文标注胶囊 -->
    <g font-weight="700" text-anchor="middle">
      <rect x="24" y="20" width="252" height="44" rx="22" fill="#0A4D68" opacity="0.94"/>
      <text x="48" y="50" font-size="22" fill="#FFFFFF" text-anchor="start">水循环全景示意</text>
      <text x="24" y="86" font-size="15" fill="#27546A" text-anchor="start">海陆间循环 · 教学示意</text>
      <text x="380" y="166" font-size="16" fill="#27546A">凝结成云</text>
      <rect x="150" y="270" width="92" height="32" rx="16" fill="#FFFFFF" opacity="0.92"/>
      <text x="196" y="292" font-size="18" fill="#8A5A0B">蒸发</text>
      <rect x="470" y="152" width="112" height="30" rx="15" fill="#FFFFFF" opacity="0.92"/>
      <text x="526" y="173" font-size="17" fill="#0A4D68">水汽输送</text>
      <rect x="500" y="244" width="92" height="32" rx="16" fill="#FFFFFF" opacity="0.92"/>
      <text x="546" y="266" font-size="18" fill="#0E5E7D">降水</text>
      <rect x="746" y="176" width="116" height="32" rx="16" fill="#FFFFFF" opacity="0.92"/>
      <text x="804" y="198" font-size="18" fill="#147A6A">植物蒸腾</text>
      <rect x="700" y="250" width="96" height="30" rx="15" fill="#FFFFFF" opacity="0.92"/>
      <text x="748" y="271" font-size="16" fill="#8A5A0B">高山冰雪</text>
      <rect x="452" y="458" width="116" height="32" rx="16" fill="#FFFFFF" opacity="0.92"/>
      <text x="510" y="480" font-size="18" fill="#0A4D68">地表径流</text>
      <rect x="632" y="452" width="88" height="30" rx="15" fill="#FFFFFF" opacity="0.92"/>
      <text x="676" y="473" font-size="17" fill="#0A4D68">下渗</text>
      <rect x="540" y="500" width="96" height="28" rx="14" fill="#FFFFFF" opacity="0.92"/>
      <text x="588" y="520" font-size="16" fill="#0A4D68">地下径流</text>
      <rect x="826" y="450" width="66" height="28" rx="14" fill="#FFFFFF" opacity="0.92"/>
      <text x="859" y="470" font-size="16" fill="#0B4F46">陆地</text>
      <text x="150" y="492" font-size="30" fill="#FFFFFF">海洋</text>
      <text x="150" y="526" font-size="16" fill="#D9F6FF">主要蒸发来源</text>
    </g>
  </g>
</svg>
`;

/** 原创 SVG 2：海绵城市剖面示意插画（900×500），含绿色屋顶、透水铺装、雨水花园、湿地与地下层 */
const SPONGE_CITY_SECTION_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 500" font-family="Microsoft YaHei, PingFang SC, sans-serif">
  <defs>
    <linearGradient id="spongeSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EAF9FF"/>
      <stop offset="1" stop-color="#CDEFFB"/>
    </linearGradient>
    <linearGradient id="spongeGround" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#DFF4E9"/>
      <stop offset="1" stop-color="#C6E7D3"/>
    </linearGradient>
    <clipPath id="spongeClip"><rect x="0" y="0" width="900" height="500" rx="30"/></clipPath>
    <marker id="spongeArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#0A6F94"/>
    </marker>
    <marker id="spongeArrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#1F86D6"/>
    </marker>
  </defs>
  <g clip-path="url(#spongeClip)">
    <rect x="0" y="0" width="900" height="210" fill="url(#spongeSky)"/>
    <rect x="0" y="210" width="900" height="290" fill="url(#spongeGround)"/>
    <rect x="0" y="268" width="900" height="232" fill="#CBE8D6"/>
    <!-- 雨线 -->
    <g stroke="#38BDF8" stroke-width="5" stroke-linecap="round">
      <path d="M 300 44 L 286 96"/>
      <path d="M 352 58 L 338 110"/>
      <path d="M 410 40 L 396 92"/>
      <path d="M 470 58 L 456 110"/>
      <path d="M 560 40 L 546 92"/>
      <path d="M 650 52 L 636 104"/>
      <path d="M 740 42 L 726 94"/>
      <path d="M 820 56 L 806 108"/>
    </g>
    <!-- 绿色屋顶建筑 -->
    <rect x="48" y="108" width="144" height="102" rx="10" fill="#E6F4FB" stroke="#A9DCEC" stroke-width="2"/>
    <rect x="68" y="126" width="44" height="26" rx="5" fill="#B9E4F5"/>
    <rect x="120" y="126" width="44" height="26" rx="5" fill="#B9E4F5"/>
    <rect x="68" y="162" width="44" height="26" rx="5" fill="#B9E4F5"/>
    <rect x="120" y="162" width="44" height="26" rx="5" fill="#B9E4F5"/>
    <rect x="38" y="88" width="164" height="24" rx="12" fill="#7EE0C3" stroke="#1FA48C" stroke-width="2"/>
    <circle cx="58" cy="80" r="10" fill="#1FA48C"/>
    <circle cx="90" cy="74" r="11" fill="#178F7A"/>
    <circle cx="122" cy="78" r="10" fill="#1FA48C"/>
    <circle cx="154" cy="74" r="11" fill="#178F7A"/>
    <circle cx="186" cy="80" r="9" fill="#1FA48C"/>
    <!-- 透水铺装 -->
    <rect x="232" y="196" width="200" height="24" rx="8" fill="#B9CFDF" stroke="#6E93AD" stroke-width="2"/>
    <g stroke="#E8F5FF" stroke-width="2.5" stroke-linecap="round">
      <path d="M 282 200 L 282 216"/>
      <path d="M 332 200 L 332 216"/>
      <path d="M 382 200 L 382 216"/>
    </g>
    <path d="M 282 230 L 282 286" fill="none" stroke="#0A6F94" stroke-width="5" stroke-linecap="round" marker-end="url(#spongeArrow)"/>
    <path d="M 332 230 L 332 286" fill="none" stroke="#0A6F94" stroke-width="5" stroke-linecap="round" marker-end="url(#spongeArrow)"/>
    <path d="M 382 230 L 382 286" fill="none" stroke="#0A6F94" stroke-width="5" stroke-linecap="round" marker-end="url(#spongeArrow)"/>
    <!-- 雨水花园 -->
    <path d="M 470 200 Q 490 246 560 246 Q 630 246 650 200 Q 600 214 560 214 Q 520 214 470 200 Z" fill="#7EE0C3" stroke="#1FA48C" stroke-width="2.5"/>
    <ellipse cx="560" cy="230" rx="42" ry="10" fill="#38BDF8" opacity="0.9"/>
    <g stroke="#178F7A" stroke-width="3" stroke-linecap="round">
      <path d="M 520 222 L 520 174"/>
      <path d="M 560 222 L 560 162"/>
      <path d="M 600 222 L 600 176"/>
    </g>
    <circle cx="512" cy="172" r="12" fill="#1FA48C"/>
    <circle cx="560" cy="160" r="14" fill="#178F7A"/>
    <circle cx="600" cy="174" r="12" fill="#1FA48C"/>
    <circle cx="536" cy="184" r="9" fill="#4BCBAE"/>
    <circle cx="584" cy="186" r="9" fill="#4BCBAE"/>
    <path d="M 560 252 L 560 296" fill="none" stroke="#0A6F94" stroke-width="6" stroke-linecap="round" marker-end="url(#spongeArrow)"/>
    <!-- 湿地蓄水 -->
    <path d="M 690 200 Q 706 242 770 242 Q 834 242 852 200 Q 810 214 770 214 Q 730 214 690 200 Z" fill="#38BDF8" opacity="0.82" stroke="#1F86D6" stroke-width="2.5"/>
    <g stroke="#147A6A" stroke-width="3" stroke-linecap="round">
      <path d="M 722 228 L 722 180"/>
      <path d="M 770 228 L 770 168"/>
      <path d="M 818 228 L 818 182"/>
    </g>
    <ellipse cx="722" cy="176" rx="5" ry="12" fill="#8A5A0B"/>
    <ellipse cx="770" cy="164" rx="5" ry="13" fill="#8A5A0B"/>
    <ellipse cx="818" cy="178" rx="5" ry="12" fill="#8A5A0B"/>
    <!-- 蓄水回用管与水箱 -->
    <path d="M 770 246 L 770 292 L 803 292 L 803 320" fill="none" stroke="#1F86D6" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" marker-end="url(#spongeArrowBlue)"/>
    <rect x="760" y="320" width="86" height="66" rx="16" fill="#0A4D68"/>
    <text x="803" y="362" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">回用</text>
    <!-- 地下层标注与砾石 -->
    <text x="40" y="300" font-size="15" font-weight="600" fill="#4E7385">土壤层</text>
    <text x="40" y="348" font-size="15" font-weight="600" fill="#6D5A3A">砾石层</text>
    <g fill="#D8C6A6" opacity="0.78">
      <circle cx="120" cy="332" r="9"/>
      <circle cx="180" cy="336" r="8"/>
      <circle cx="240" cy="330" r="9"/>
      <circle cx="300" cy="336" r="8"/>
      <circle cx="360" cy="332" r="9"/>
      <circle cx="420" cy="336" r="8"/>
      <circle cx="480" cy="332" r="9"/>
      <circle cx="540" cy="336" r="8"/>
      <circle cx="600" cy="332" r="9"/>
      <circle cx="660" cy="336" r="8"/>
      <circle cx="720" cy="332" r="9"/>
      <circle cx="780" cy="336" r="8"/>
      <circle cx="840" cy="332" r="9"/>
      <circle cx="150" cy="350" r="7"/>
      <circle cx="270" cy="350" r="7"/>
      <circle cx="390" cy="350" r="7"/>
      <circle cx="510" cy="350" r="7"/>
      <circle cx="630" cy="350" r="7"/>
      <circle cx="750" cy="350" r="7"/>
      <circle cx="870" cy="350" r="7"/>
    </g>
    <!-- 地下水带 -->
    <rect x="0" y="380" width="900" height="62" fill="#7DD3FC" opacity="0.42"/>
    <path d="M 0 380 Q 45 370 90 380 T 180 380 T 270 380 T 360 380 T 450 380 T 540 380 T 630 380 T 720 380 T 810 380 T 900 380" fill="none" stroke="#38BDF8" stroke-width="3" opacity="0.8"/>
    <!-- 标注胶囊 -->
    <g font-weight="700" text-anchor="middle">
      <rect x="24" y="20" width="230" height="40" rx="20" fill="#0A4D68" opacity="0.94"/>
      <text x="42" y="47" font-size="21" fill="#FFFFFF" text-anchor="start">海绵城市剖面示意</text>
      <rect x="430" y="14" width="76" height="30" rx="15" fill="#FFFFFF" opacity="0.94"/>
      <text x="468" y="35" font-size="16" fill="#0E5E7D">降水</text>
      <rect x="52" y="222" width="116" height="30" rx="15" fill="#FFFFFF" opacity="0.94" stroke="#7EE0C3" stroke-width="2"/>
      <text x="110" y="243" font-size="16" fill="#147A6A">绿色屋顶</text>
      <rect x="262" y="146" width="140" height="32" rx="16" fill="#FFFFFF" opacity="0.94" stroke="#A9DCEC" stroke-width="2"/>
      <text x="332" y="168" font-size="17" fill="#0A4D68">透水铺装</text>
      <rect x="492" y="118" width="136" height="32" rx="16" fill="#FFFFFF" opacity="0.94" stroke="#BFE7DA" stroke-width="2"/>
      <text x="560" y="140" font-size="17" fill="#147A6A">雨水花园</text>
      <rect x="702" y="118" width="136" height="32" rx="16" fill="#FFFFFF" opacity="0.94" stroke="#BFE3F0" stroke-width="2"/>
      <text x="770" y="140" font-size="17" fill="#0E5E7D">湿地蓄水</text>
      <rect x="410" y="280" width="144" height="30" rx="15" fill="#FFFFFF" opacity="0.94" stroke="#A9DCEC" stroke-width="2"/>
      <text x="482" y="301" font-size="16" fill="#0A4D68">下渗 · 净化</text>
      <rect x="40" y="396" width="110" height="30" rx="15" fill="#FFFFFF" opacity="0.94" stroke="#7DD3FC" stroke-width="2"/>
      <text x="95" y="417" font-size="17" fill="#0A4D68">地下水</text>
      <rect x="700" y="398" width="124" height="30" rx="15" fill="#FFFFFF" opacity="0.94" stroke="#7DD3FC" stroke-width="2"/>
      <text x="762" y="419" font-size="16" fill="#0A4D68">蓄水回用</text>
      <rect x="150" y="452" width="600" height="36" rx="18" fill="#0A4D68" opacity="0.94"/>
      <text x="450" y="476" font-size="18" fill="#FFFFFF" letter-spacing="2">渗 · 滞 · 蓄 · 净 · 用 · 排</text>
    </g>
  </g>
</svg>
`;

/** 模板内嵌素材：2 张原创 SVG 图示 + 2 段 WAV 提示音（全部为 base64 data URL，离线可用） */
function templateAssets(): Asset[] {
  return [
    svgAsset({ id: 'wc-asset-panorama', name: '水循环全景示意插画.svg', svg: WATER_CYCLE_PANORAMA_SVG }),
    svgAsset({ id: 'wc-asset-sponge', name: '海绵城市剖面示意插画.svg', svg: SPONGE_CITY_SECTION_SVG }),
    chimeAsset({ id: 'wc-asset-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'wc-asset-success', name: '答对反馈音.wav', variant: 'success' }),
  ];
}

// ---------------------------------------------------------------- 项目导出
/** 创建“水循环：一滴水的环球旅行”互动课件模板项目（11 页，1920×1080） */
export function createWaterCycleTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildEarthPage(),
    buildCyclePage(),
    buildTypesPage(),
    buildLoopComparePage(),
    buildDataPage(),
    buildSimPage(),
    buildHumanPage(),
    buildSpongePage(),
    buildSpongeLabPage(),
    buildQuizPage(),
  ];

  const project = makeProject({
    name: '水循环：一滴水的环球旅行',
    description:
      '面向初中地理与小学科学拓展的互动课件：从地球水家底、水循环七环节与三种循环类型，到降水蒸发数据观察、植被覆盖率互动模拟、水资源与人类活动、海绵城市连线配对与课堂流程、随堂检测，11 页讲清一滴水的环球旅行；内嵌原创水循环全景与海绵城市剖面 SVG 图示及课堂提示音。',
    templateId: 'water-cycle',
    pages,
    assets: templateAssets(),
    variables: vars(
      ['cover', 'grass'],
      ['veg_cover', '30'],
      ['wc_cycle_topic', ''],
      ['wc_step', '2'],
      ['wc_score', '0'],
      ['wc_sort', ''],
      ['wc_match', ''],
      ['wc_loop_match', ''],
      ['wc_loop_score', '0'],
      ['wc_water_use', '140'],
      ['wc_actions_done', '0'],
      ['wc_fill', '0'],
      ['wc_action_sort', ''],
      ['wc_city_step', '1'],
      ['wc_sponge_sort', ''],
      ['wc_lab_score', '0'],
      ['wc_show_tip', 'no'],
    ),
  });

  // 游戏化后处理：水滴环球通行证玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'playful',
    badges: [
      badge('badge-wc-pilot', '水滴领航员', '连续 2 题首次作答正确', 'cloud', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-wc-cycle', '循环解码', '3 题以上首答正确率 80%', 'refresh', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-wc-data', '数据侦探', '2 题无提示全对', 'chartLine', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-wc-sim', '模拟实验员', '累计表现分达到 450', 'flask', { kind: 'scoreAtLeast', points: 450 }),
      badge('badge-wc-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-wc-saver', '节水卫士', '经验等级达到 Lv.2', 'leaf', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-wc-pass', '环球通行证', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-wc-1', '水的家底', 'wc-earth'),
      pathNode('lp-wc-2', '七站环游', 'wc-cycle'),
      pathNode('lp-wc-3', '三种循环', 'wc-loops'),
      pathNode('lp-wc-4', '互动模拟', 'wc-sim'),
      pathNode('lp-wc-5', '节水行动', 'wc-human'),
      pathNode('lp-wc-6', '海绵城市', 'wc-sponge'),
      pathNode('lp-wc-7', '通关终考', 'wc-quiz'),
    ],
    chapters: {
      'wc-cycle': { index: '01', total: '04', title: '七站环游', subtitle: '循环图与三种水循环' },
      'wc-data': { index: '02', total: '04', title: '雨季侦探', subtitle: '数据观察与实验模拟' },
      'wc-human': { index: '03', total: '04', title: '城市挑战', subtitle: '节水行动与海绵城市' },
      'wc-quiz': { index: '04', total: '04', title: '通关终考', subtitle: '随堂检测检验通行证' },
    },
    transitions: {
      'wc-earth': 'slideLeft',
      'wc-types': 'slideRight',
      'wc-loops': 'cube',
      'wc-sim': 'circle',
      'wc-human': 'flip',
      'wc-sponge': 'blinds',
      'wc-sponge-lab': 'wipe',
    },
    goalCard: {
      title: '目标：拿到环球通行证',
      points: ['找出最重要水循环', '完成节水小任务', '随堂检测答对两题'],
      minutes: 38,
      rewardPreview: '环球通行证印章',
    },
    hook: { text: '一滴海水要经过几站才能回家？', x: 1120, y: 904, width: 680, height: 64 },
  });
  return project;
}
