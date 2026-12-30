/**
 * 内置模板：水循环：一滴水的环球旅行
 * 教学课件（初中地理 / 小学科学拓展），明亮清透的蓝绿科学插画风：
 * 深天蓝与浅湖蓝铺底，薄荷绿与日光黄点缀，用波浪、云朵、山体和太阳拼出循环图解。
 *
 * 页面结构（30 页，1920×1080）：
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
 * 11 雨天大闯关（章节 04） 关卡任务卡与入口按钮，引出四场水知识小游戏
 * 12 一滴水的旅行   分支选择剧情：选起点与天气，按变量分支揭晓四种水循环结局
 * 13 雨滴算术       打地鼠计数游戏：敲对数量触发成功横幅、彩带与重新开始
 * 14 雨水归位       分类投放游戏：先选“渗 / 滞 / 蓄 / 用”，再投设施卡，答错摇晃提示
 * 15 三种循环配对挑战 记忆翻转卡 + 连线配对 + 60 秒计时
 * 16 数据快问快答   柱状图读峰值 + 30 秒倒计时抢答
 * 17 城市与水（章节 05） 关卡任务卡与工程流程图，引出计票、调蓄与天气探究
 * 18 节水行动计票榜 实时投票计票 + 动态人气王 + 节水承诺
 * 19 水库调蓄       水库水位滑块 + 分支风险评价 + 剖面热点与调蓄四步
 * 20 天气与水循环   四张天气翻转卡 + 四种降水类型标签页 + 三个天气环节热点
 * 21 全球水危机     淡水构成环形图 + 三个数字热点 + 节水型社会填空
 * 22 一滴水背后的职业 四张职业翻转卡 + 职业与日常工作连线配对
 * 23 跨学科挑战（章节 06） 学科地图与入口按钮，引出诗词、数学、编程与决策
 * 24 诗词里的水     三张诗句翻转卡 + 诗句与水循环环节连线配对
 * 25 数学眼里的节水 情境计算填空 + 年节水量代码块 + 预测输出小挑战
 * 26 水质监测小程序 分支判断代码块 + 输出预测题 + 溶解氧滑块运行结果
 * 27 建坝辩论       正反观点翻转卡 + 立场选择分支结论 + 利弊对照表
 * 28 水足迹侦探     四张日常物品翻转卡 + 读表题 + 全班节水估算
 * 29 环球通行证     学习路线步骤条 + 四枚掌握印章 + 去通关终考入口
 * 30 随堂检测与小结 选择题、45 秒倒计时、拖拽排序、四条总结、通关音效、彩带与气泡特效
 *
 * 内嵌素材：2 张原创 SVG 图示（水循环全景示意、海绵城市剖面示意）+ 2 段 WAV 课堂提示音。
 */

import type { Action, Asset, ButtonNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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
    text: '水循环 · 一滴水的环球旅行 · 互动课件 · 共 30 页',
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
    '一滴水启程',
    { type: 'gradient', color: C.deepDark, color2: '#0B5E7D', angle: 140 },
    { type: 'fade', duration: 540, easing: 'easeOutCubic' },
  );

  // 底层：分层海洋波浪与泡沫（形状拼贴，静态铺底）
  const waveBack = shape('ellipse', {
    id: 'wc-cv-wave-back',
    name: '远海波浪',
    x: -20,
    y: 840,
    width: 1960,
    height: 260,
    fill: { type: 'linear', color: '#0E6A88', color2: '#0B5A78', angle: 90, opacity: 0.96 },
  });
  const waveMid = shape('ellipse', {
    id: 'wc-cv-wave-mid',
    name: '中海波浪',
    x: -20,
    y: 902,
    width: 1960,
    height: 196,
    fill: { type: 'linear', color: '#1284A6', color2: '#0E6E8C', angle: 90, opacity: 0.95 },
  });
  const waveFront = shape('ellipse', {
    id: 'wc-cv-wave-front',
    name: '近海波浪',
    x: -20,
    y: 966,
    width: 1960,
    height: 132,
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
    text: '从海洋出发，化作云、雨与河流，再回到大海。\n跟着一滴水，读懂地球的水循环。\n本课共 30 页，一起走过家底、循环、数据、模拟、海绵城市与闯关挑战。',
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
    text: '共 30 页 · 约 76 分钟 · 按 F 键全屏，按 1 键出发',
    style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 封面右下：本课路线清单与三种循环速览（轻量文本，补充封面信息层次）
  const coverRoute = t({
    id: 'wc-cv-route',
    name: '封面本课路线清单',
    x: 958,
    y: 620,
    width: 246,
    height: 190,
    text: '本课路线\n① 家底与循环\n② 类型与数据\n③ 模拟与用水\n④ 海绵与流程\n⑤ 闯关与跨学科\n⑥ 检测与作业',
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

  const num = pageNum('wc-cv-num', '01 / 30', C.onDarkMuted);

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
      '同学们好！看右侧的太阳、云朵和雨滴，它们都和今天的主角——水有关。水从海洋出发，飞上天空，变成云和雨，再流回大海，这个过程就是水循环。本课共 30 页，大约 76 分钟。请一位同学猜一猜：一滴海水要经过哪些“驿站”才能回到大海？随后点击「跟着水滴出发」，进入第一站：一滴水的家底；也可以按 F 键全屏，或按数字键 1 直接出发。',
    goal: '用太阳、云朵和雨滴的封面插画激发兴趣，明确本课主题与学习路线，知道水循环是水在海洋、陆地与大气之间的循环运动。',
    points: [
      '水以固态、液态和气态三种形态存在于地球表面与大气中。',
      '水循环把海洋、陆地与大气连成一个整体，太阳辐射是它的主要动力。',
      '本课共 30 页，依次学习水家底、循环环节、三种循环类型、数据观察、互动模拟、水资源利用、海绵城市、雨天闯关、城市与水工程、跨学科挑战与随堂检测。',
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
  const num = pageNum('wc-earth-num', '02 / 30');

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
  const num = pageNum('wc-cycle-num', '03 / 30');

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
  const num = pageNum('wc-types-num', '04 / 30');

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
  const num = pageNum('wc-loops-num', '05 / 30');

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
    correctText: '水滴连线无误！三种循环的范围与环节分清楚了。',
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
  const num = pageNum('wc-data-num', '06 / 30');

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
  const num = pageNum('wc-sim-num', '07 / 30');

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
  const num = pageNum('wc-human-num', '08 / 30');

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
    correctText: '水滴连线无误！',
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
  const num = pageNum('wc-sponge-num', '09 / 30');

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
  const num = pageNum('wc-sponge-lab-num', '10 / 30');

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

  const nextBtn = btn({
    id: 'wc-lab-next',
    name: '下一页：雨天大闯关按钮',
    x: 1470,
    y: 908,
    width: 330,
    height: 58,
    label: '下一页：雨天大闯关',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: deepBtnStyle,
  });
  const nextClip = pressClip(nextBtn);
  interact(nextBtn, 'click', [act.goto('wc-ext11')]);
  bindPress(nextBtn, nextClip);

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
    name: '页码 10 / 30',
    x: 1490,
    y: 986,
    width: 310,
    height: 32,
    text: '10 / 30',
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
    nextBtn,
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
  animate(nextBtn, 'zoomIn', { startMode: 'delay', delay: 1020, duration: 460 });
  animate(bottomHint, 'fadeIn', { startMode: 'delay', delay: 1040, duration: 420 });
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
    operation: '点击左侧步骤条切换流程；拖动右侧设施排序并点「检查顺序」；完成选择题；点击讨论卡翻面；点击计时器开始 60 秒讨论；点击「提示音」/「停止」控制音效；点击「六字诀」或按 H 键切换口诀；底部按钮可上一页、返回封面、重做本页、全屏，以及「下一页：雨天大闯关」进入拓展关卡。',
    transition: '按「下一页：雨天大闯关」进入第四站关卡，也可以按 2 回到上一页复习海绵城市设施。',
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
    name: '页码 30 / 30',
    x: 1340,
    y: 920,
    width: 460,
    height: 40,
    text: '30 / 30',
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

// ---------------------------------------------------------------- 扩展关卡通用辅助

/** 扩展页统一页脚：页码角标、品牌页脚、翻页按钮与悬停提示 */
interface ExtChrome {
  num: TextNode;
  footer: TextNode;
  prev: ButtonNode;
  next: ButtonNode;
  navTip: TextNode;
}

/** 创建扩展页统一页脚，返回需要加入页面的节点（navTip 用于翻页按钮悬停提示） */
function extChrome(prefix: string, numText: string, tipText = '按 F 键全屏 · 点击「下一页」继续 · 点击空白处收起提示'): ExtChrome {
  const num = pageNum(`${prefix}-num`, numText);
  const footer = footerBrand(`${prefix}-footer`);
  const navTipNode = navTip(`${prefix}-navtip`, 800, 178, 500, 44, tipText);
  const { prev, next } = navButtons(prefix);
  wireNavButtons(prev, next, `${prefix}-navtip`);
  return { num, footer, prev, next, navTip: navTipNode };
}

/** 创建扩展页白色圆角卡片底板（可自定义填充、描边、圆角与投影） */
function cardBg(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { radius?: number; fill?: string; stroke?: string; shadow?: typeof cardShadow | typeof softShadow } = {},
) {
  return shape('roundRect', {
    name,
    x,
    y,
    width,
    height,
    radius: options.radius ?? 26,
    fill: { type: 'solid', color: options.fill ?? C.card },
    stroke: { color: options.stroke ?? C.rule, width: 2 },
    shadow: options.shadow ?? cardShadow,
  });
}

/** 创建带圆角底色的胶囊文本（提示条、横幅、标签），默认可见，可显式设为隐藏由交互控制 */
function pillText(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  options: { fill?: string; color?: string; fontSize?: number; weight?: number; radius?: number; visible?: boolean } = {},
): TextNode {
  const node = t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    padding: 10,
    radius: options.radius ?? Math.round(height / 2),
    background: { type: 'solid', color: options.fill ?? C.deep },
    style: {
      fontSize: options.fontSize ?? 22,
      fontWeight: options.weight ?? 700,
      color: options.color ?? C.onDark,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  node.visible = options.visible ?? true;
  return node;
}

/** 创建可被 show 动作触发的粒子弹层（loop=false、autoPlay=false，初始不播放） */
function burstEffect(id: string, kind: 'confetti' | 'sparkles' | 'bubbles' | 'fireflies', colors: string[], count = 40) {
  return effect({
    id,
    name: `可触发特效 · ${kind}`,
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind,
    colors,
    count,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
  });
}

// ---------------------------------------------------------------- 11 雨天大闯关（章节 04）

/** 章节 04 入口：大号章节序号 + 四张关卡任务卡 + 本关目标与奖励 */
function buildExt11ChapterPage(): Page {
  const p = page('wc-ext11', '雨天大闯关', { type: 'gradient', color: '#F4FDFF', color2: '#DDF3FB', angle: 155 });

  const chrome = extChrome('wc-e11', '11 / 30', '点击任务卡直接进入关卡 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e11-kicker', '章节 04 / 雨天大闯关 · 玩法关卡 · GAME ON');
  const title = pageTitle('wc-e11-title', '第四站 · 雨天大闯关', C.ink, 1240, 78);
  const sub = t({
    id: 'wc-e11-sub',
    name: '章节导语',
    x: 120,
    y: 196,
    width: 1300,
    height: 46,
    text: '四场小游戏，把水循环知识玩成肌肉记忆：选一选、敲一敲、分一分、连一连。',
    style: { fontSize: 26, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  // 右侧章节序号与云朵装饰
  const glow = shape('ellipse', {
    name: '章节序号背景柔光',
    x: 1200,
    y: 140,
    width: 600,
    height: 380,
    fill: { type: 'linear', color: '#DDF3FB', color2: '#C8EEF8', angle: 140, opacity: 0.75 },
  });
  const bigNum = t({
    id: 'wc-e11-bignum',
    name: '章节大号序号 04',
    x: 1320,
    y: 168,
    width: 440,
    height: 280,
    text: '04',
    style: { fontSize: 220, fontWeight: 900, color: '#A9DEEF', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const cloud = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 46, width: 210, height: 54, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
      shape('ellipse', { name: '云朵左峰', x: 28, y: 18, width: 84, height: 68, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
      shape('ellipse', { name: '云朵中峰', x: 80, y: 0, width: 92, height: 82, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.96 } }),
      shape('ellipse', { name: '云朵右峰', x: 140, y: 20, width: 66, height: 60, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
    ],
    { id: 'wc-e11-cloud', name: '插画 · 云朵', x: 1480, y: 112, width: 210, height: 100 },
  );

  // 四张关卡入口卡（按钮直接 goto 对应关卡）
  const missions = [
    { id: 'wc-e11-go-12', label: '① 水滴的旅行', icon: 'globe', target: 'wc-ext12', bg: '#E6F7FF', hover: '#D2F0FF', ink: C.deep, border: '#A9DCEC' },
    { id: 'wc-e11-go-13', label: '② 雨滴算术', icon: 'target', target: 'wc-ext13', bg: '#FFF3D6', hover: '#FFE9B0', ink: C.sunInk, border: '#F2C14E' },
    { id: 'wc-e11-go-14', label: '③ 雨水归位', icon: 'layers', target: 'wc-ext14', bg: C.mintPale, hover: '#C4F1E2', ink: C.mintDark, border: '#7EE0C3' },
    { id: 'wc-e11-go-15', label: '④ 记忆配对', icon: 'sparkles', target: 'wc-ext15', bg: '#EEF6FF', hover: '#DDECFF', ink: '#1F5F9E', border: '#A9C8EC' },
  ];
  const missionBtns = missions.map((mission, index) => {
    const button = btn({
      id: mission.id,
      name: `关卡入口 · ${mission.label}`,
      x: 120 + (index % 2) * 425,
      y: 322 + Math.floor(index / 2) * 126,
      width: 405,
      height: 100,
      label: mission.label,
      icon: mission.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: mission.bg,
        hoverBackground: mission.hover,
        textColor: mission.ink,
        fontSize: 26,
        fontWeight: 800,
        radius: 28,
        borderColor: mission.border,
        borderWidth: 2,
        paddingX: 24,
      },
    });
    interact(button, 'click', [act.goto(mission.target)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });

  const goalCard = group(
    [
      cardBg('本关目标底板', 0, 0, 830, 250, { radius: 28 }),
      icon({ name: '目标图标', x: 24, y: 22, width: 56, height: 56, icon: 'flag', color: C.mintDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.mintPale }, radius: 18 }),
      t({ x: 100, y: 18, width: 420, height: 44, text: '本关目标', style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 100, y: 64, width: 480, height: 30, text: '四关任选，建议按顺序挑战', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 112, width: 780, height: 42, text: '① 能说出一滴水在海洋与陆地之间的不同旅程', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 158, width: 780, height: 42, text: '② 在打地鼠、分类与配对游戏中熟练循环环节', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 204, width: 780, height: 42, text: '③ 用限时抢答检验三种循环与读图判断', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-e11-goal', name: '本关目标卡', x: 120, y: 590, width: 830, height: 250 },
  );

  const rewardCard = group(
    [
      cardBg('闯关奖励底板', 0, 0, 720, 244, { radius: 28, fill: C.deep, stroke: '#2888A8' }),
      icon({ name: '奖励图标', x: 24, y: 22, width: 56, height: 56, icon: 'trophy', color: C.sun, strokeWidth: 2.1, background: { type: 'solid', color: '#0E5E7D' }, radius: 18 }),
      t({ x: 100, y: 20, width: 480, height: 44, text: '闯关奖励', style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 28, y: 96, width: 664, height: 40, text: '· 四关全部体验，可点亮「闯关小达人」印章', style: { fontSize: 21, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 140, width: 664, height: 40, text: '· 每关都有即时反馈：动画、音效与计分', style: { fontSize: 21, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 184, width: 664, height: 40, text: '· 卡住了？先点小贴士，再想想关键词', style: { fontSize: 21, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-e11-reward', name: '闯关奖励卡', x: 1080, y: 470, width: 720, height: 244 },
  );

  const tipSpot = hotspot({
    id: 'wc-e11-spot',
    name: '热点 · 闯关小贴士',
    x: 1104,
    y: 744,
    width: 52,
    height: 52,
    label: '闯关小贴士',
    tip: '四关都可以先点「提示」或直接思考；答对会有音效与彩带，答错会有摇晃或提醒。每关都能「重新开始」，放心大胆试！',
    color: C.sun,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 330,
  });
  clickPop(tipSpot);

  const coursePill = pillText('wc-e11-course', '课时与自由挑战提示', 1080, 822, 720, 54, '全程共 30 页 · 约 76 分钟 · 四关可自由挑战', { fill: C.deep, color: C.onDark, fontSize: 21, weight: 700 });

  add(
    p,
    glow,
    bigNum,
    cloud,
    kicker,
    title,
    sub,
    ...missionBtns,
    goalCard,
    rewardCard,
    tipSpot,
    coursePill,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext12')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext13')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e11-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(glow, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(bigNum, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  missionBtns.forEach((button, index) => {
    animate(button, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 140 : 70, duration: 520 });
  });
  animate(goalCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(rewardCard, 'slideInRight', { startMode: 'delay', delay: 640, duration: 560 });
  animate(tipSpot, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(coursePill, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(cloud, 'float-x', 900, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第四站——雨天大闯关！这一关把前面学过的水循环知识变成四场小游戏：先选路线体验一滴水的旅行，再到草地上敲地鼠做算术，接着把海绵设施归到“渗、滞、蓄、用”四类，最后用记忆配对和限时抢答检验三种循环与读图能力。点击四张任务卡可以自由进入任意关卡，卡住时点「闯关小贴士」看玩法提示。',
    goal: '用四场水知识小游戏巩固水循环环节、三种循环类型与降水读图，让学生在闯关中主动回忆与应用。',
    points: [
      '关卡一「水滴的旅行」用分支选择体验水循环的不同路径。',
      '关卡二「雨滴算术」把算式结果与点击计数结合起来练习。',
      '关卡三「雨水归位」用分类投放认识海绵设施“渗、滞、蓄、用”。',
      '关卡四「记忆配对」与「数据抢答」分别检验三种循环与读图能力。',
    ],
    question: '如果一滴水从海洋出发，它可能经过哪些驿站？',
    answer: '海洋蒸发 → 水汽输送 → 降水 → 地表径流与下渗 → 地下径流回到海洋。',
    operation: '点击四张任务卡进入对应关卡；点击「闯关小贴士」热点查看玩法；按 F 键全屏，按 1 进入关卡一、按 2 进入关卡二；点击空白处收起翻页提示。',
    transition: '先从第一关开始：如果你是一滴水，会选择哪条路线出发呢？点击「一滴水的旅行」去选一选。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 一滴水的旅行（分支选择）

/** 闯关 ①：分支选择剧情，选起点与天气后按变量分支揭晓四种结局 */
function buildExt12JourneyPage(): Page {
  const p = page('wc-ext12', '一滴水的旅行', { type: 'gradient', color: '#F3FCFF', color2: '#E3F5FC', angle: 160 });

  const chrome = extChrome('wc-e12', '12 / 30', '选好起点与天气后点「查看结局」 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e12-kicker', '闯关 ① / 一滴水的旅行 · 分支选择 · CHOOSE YOUR PATH');
  const title = pageTitle('wc-e12-title', '一滴水的旅行：选一条路线，看结局');
  const sub = pageSub('wc-e12-sub', '先选起点，再选天气，最后点「查看结局」。不同的选择，会把你带到不同的归宿。', C.body, 1300);

  // 顶部路线步骤胶囊
  const stepChips = ['① 选起点', '② 选天气', '③ 看结局'].map((text, index) =>
    pillText(`wc-e12-step-${index + 1}`, `路线步骤 ${index + 1}`, 120 + index * 190, 232, 170, 44, text, {
      fill: index === 0 ? C.deep : '#E3F5FB',
      color: index === 0 ? C.onDark : '#0E7FA8',
      fontSize: 20,
      weight: 700,
    }),
  );

  // 第一关：选起点
  const seaBtn = btn({
    id: 'wc-e12-sea',
    name: '从海洋出发按钮',
    x: 24,
    y: 116,
    width: 472,
    height: 82,
    label: '从海洋出发',
    icon: 'globe',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E6F7FF', hoverBackground: '#D2F0FF', textColor: C.deep, fontSize: 26, fontWeight: 800, radius: 24, borderColor: '#A9DCEC', borderWidth: 2, paddingX: 22 },
  });
  interact(seaBtn, 'click', [act.setVar('ext12_path', '海洋'), act.audio('wc-asset-chime', false)]);
  clickPop(seaBtn);
  bindPress(seaBtn, pressClip(seaBtn));
  const landBtn = btn({
    id: 'wc-e12-land',
    name: '从陆地出发按钮',
    x: 24,
    y: 212,
    width: 472,
    height: 82,
    label: '从陆地出发',
    icon: 'leaf',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: C.mintPale, hoverBackground: '#C4F1E2', textColor: C.mintDark, fontSize: 26, fontWeight: 800, radius: 24, borderColor: '#7EE0C3', borderWidth: 2, paddingX: 22 },
  });
  interact(landBtn, 'click', [act.setVar('ext12_path', '陆地'), act.audio('wc-asset-chime', false)]);
  clickPop(landBtn);
  bindPress(landBtn, pressClip(landBtn));

  const startPanel = group(
    [
      cardBg('起点选择底板', 0, 0, 520, 330, { radius: 28 }),
      icon({ name: '起点图标', x: 24, y: 20, width: 52, height: 52, icon: 'flag', color: '#1F86D6', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FF' }, radius: 16 }),
      t({ x: 90, y: 20, width: 400, height: 42, text: '第一关 · 选起点', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 24, y: 72, width: 472, height: 32, text: '海洋是水汽主要来源，陆地有森林与河流。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
      seaBtn,
      landBtn,
    ],
    { id: 'wc-e12-panel-start', name: '起点选择面板', x: 120, y: 292, width: 520, height: 330 },
  );

  // 第二关：选天气
  const sunBtn = btn({
    id: 'wc-e12-sun',
    name: '烈日当空按钮',
    x: 24,
    y: 116,
    width: 472,
    height: 82,
    label: '烈日当空（强蒸发）',
    icon: 'sun',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFF3D6', hoverBackground: '#FFE9B0', textColor: C.sunInk, fontSize: 25, fontWeight: 800, radius: 24, borderColor: '#F2C14E', borderWidth: 2, paddingX: 22 },
  });
  interact(sunBtn, 'click', [act.setVar('ext12_weather', '烈日'), act.audio('wc-asset-chime', false)]);
  clickPop(sunBtn);
  bindPress(sunBtn, pressClip(sunBtn));
  const windBtn = btn({
    id: 'wc-e12-wind',
    name: '夏季风按钮',
    x: 24,
    y: 212,
    width: 472,
    height: 82,
    label: '夏季风（水汽输送）',
    icon: 'send',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#EEF6FF', hoverBackground: '#DDECFF', textColor: '#1F5F9E', fontSize: 25, fontWeight: 800, radius: 24, borderColor: '#A9C8EC', borderWidth: 2, paddingX: 22 },
  });
  interact(windBtn, 'click', [act.setVar('ext12_weather', '季风'), act.audio('wc-asset-chime', false)]);
  clickPop(windBtn);
  bindPress(windBtn, pressClip(windBtn));

  const weatherPanel = group(
    [
      cardBg('天气选择底板', 0, 0, 520, 330, { radius: 28 }),
      icon({ name: '天气图标', x: 24, y: 20, width: 52, height: 52, icon: 'cloud', color: C.sunDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFF3D6' }, radius: 16 }),
      t({ x: 90, y: 20, width: 400, height: 42, text: '第二关 · 选天气', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 24, y: 72, width: 472, height: 32, text: '天气决定水汽是“升空”，还是被风带走。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
      sunBtn,
      windBtn,
    ],
    { id: 'wc-e12-panel-weather', name: '天气选择面板', x: 672, y: 292, width: 520, height: 330 },
  );

  // 第三关：查看结局
  const statusText = t({
    id: 'wc-e12-status',
    name: '路线选择状态',
    x: 24,
    y: 70,
    width: 512,
    height: 40,
    text: '起点：{{ext12_path|未选择}} · 天气：{{ext12_weather|未选择}}',
    style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const revealBtn = btn({
    id: 'wc-e12-reveal',
    name: '查看结局按钮',
    x: 24,
    y: 122,
    width: 512,
    height: 80,
    label: '查看结局',
    icon: 'sparkles',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.sun, hoverBackground: '#FFE29A', textColor: '#083D52', fontSize: 26, fontWeight: 800, radius: 24, borderColor: C.sun, borderWidth: 0, paddingX: 22 },
  });
  bindPress(revealBtn, pressClip(revealBtn));
  const resetBtn = btn({
    id: 'wc-e12-reset',
    name: '重新选择按钮',
    x: 24,
    y: 220,
    width: 220,
    height: 52,
    label: '重新选择',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19, radius: 24 },
  });
  interact(resetBtn, 'click', [
    act.setVar('ext12_path', ''),
    act.setVar('ext12_weather', ''),
    act.setVar('ext12_ending', ''),
    act.hide('wc-e12-missing', 'none'),
    act.hide('wc-e12-sparkles', 'none'),
    act.audio('wc-asset-chime', false),
  ]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));
  const resetHint = t({
    x: 260,
    y: 224,
    width: 276,
    height: 42,
    text: '换一条路线，结局也会不一样',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  const revealPanel = group(
    [
      cardBg('结局操作底板', 0, 0, 560, 330, { radius: 28 }),
      icon({ name: '结局操作图标', x: 24, y: 20, width: 52, height: 52, icon: 'target', color: C.mintDeep, strokeWidth: 2.1, background: { type: 'solid', color: C.mintPale }, radius: 16 }),
      t({ x: 90, y: 20, width: 440, height: 42, text: '第三关 · 看结局', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      statusText,
      revealBtn,
      resetBtn,
      resetHint,
    ],
    { id: 'wc-e12-panel-reveal', name: '结局操作面板', x: 1240, y: 292, width: 560, height: 330 },
  );

  // 旅途结局卡（动态文本，由变量写入后自动更新）
  const endingCard = group(
    [
      shape('roundRect', { name: '结局卡底板', x: 0, y: 0, width: 1680, height: 200, radius: 28, fill: { type: 'linear', color: C.deep, color2: '#0D5A78', angle: 135 }, shadow: cardShadow }),
      icon({ name: '结局图标', x: 28, y: 24, width: 56, height: 56, icon: 'book', color: C.sun, strokeWidth: 2.1, background: { type: 'solid', color: '#0E5E7D' }, radius: 18 }),
      t({ x: 104, y: 20, width: 400, height: 34, text: '旅途结局', style: { fontSize: 21, fontWeight: 700, color: C.sun, letterSpacing: 3, valign: 'middle', wrap: false } }),
      t({
        x: 104,
        y: 76,
        width: 1520,
        height: 108,
        text: '{{ext12_ending|还在路上：选好起点与天气，再点击「查看结局」。}}',
        style: { fontSize: 26, fontWeight: 600, color: C.onDark, lineHeight: 1.55, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'wc-e12-ending', name: '旅途结局卡', x: 120, y: 660, width: 1680, height: 200 },
  );
  const endingClip = animate(endingCard, 'riseIn', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });
  const endingHint = t({
    id: 'wc-e12-ending-hint',
    name: '结局卡说明',
    x: 120,
    y: 866,
    width: 1680,
    height: 30,
    text: '提示：同一滴水，选不同的起点与天气，走的就是不同的水循环类型——海陆间、陆地内或海上内循环。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const missingPill = pillText('wc-e12-missing', '未选完提醒', 1240, 232, 560, 48, '先选好起点与天气，再点击「查看结局」。', {
    fill: '#FFF1E8',
    color: '#B85F33',
    fontSize: 19,
    weight: 700,
    visible: false,
  });

  const sparkles = burstEffect('wc-e12-sparkles', 'sparkles', [C.sun, C.mint, C.sky], 44);

  // 右上装饰：太阳与云朵（不影响主要操作区域）
  const sunGroup = group(
    [
      shape('ellipse', { name: '太阳光晕', x: 0, y: 0, width: 130, height: 130, fill: { type: 'solid', color: C.sun, opacity: 0.18 } }),
      shape('ellipse', { name: '太阳圆盘', x: 26, y: 26, width: 78, height: 78, fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 } }),
      shape('ellipse', { name: '太阳高光', x: 40, y: 36, width: 24, height: 14, rotation: -20, fill: { type: 'solid', color: '#FFF9E6', opacity: 0.75 } }),
    ],
    { id: 'wc-e12-sun-art', name: '插画 · 太阳', x: 1650, y: 104, width: 130, height: 130 },
  );
  const cloud = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 34, width: 170, height: 44, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
      shape('ellipse', { name: '云朵中峰', x: 46, y: 0, width: 82, height: 66, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.96 } }),
      shape('ellipse', { name: '云朵侧峰', x: 104, y: 18, width: 58, height: 50, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
    ],
    { id: 'wc-e12-cloud', name: '插画 · 云朵', x: 1448, y: 204, width: 170, height: 78 },
  );

  // 查看结局：未选全 → 提醒；选全 → 按起点 × 天气写入四种结局文案
  const missingFlow = (): Action[] => [
    act.show('wc-e12-missing', 'rise'),
    act.audio('wc-asset-chime', false),
    act.wait(1500),
    act.hide('wc-e12-missing', 'fade'),
  ];
  interact(revealBtn, 'click', [
    act.branch(
      when('ext12_path', 'falsy'),
      missingFlow(),
      [
        act.branch(
          when('ext12_weather', 'falsy'),
          missingFlow(),
          [
            act.branch(
              when('ext12_path', 'eq', '海洋'),
              [
                act.branch(
                  when('ext12_weather', 'eq', '烈日'),
                  [act.setVar('ext12_ending', '你从海洋出发，被烈日晒成水汽升入空中，凝结成云，随夏季风来到陆地上空，化作雨落回大地——这就是海陆间循环！')],
                  [act.setVar('ext12_ending', '你从海洋出发，搭上夏季风这趟“水汽快递”直达陆地上空——水汽输送，正是海陆间循环最关键的一环。')],
                ),
              ],
              [
                act.branch(
                  when('ext12_weather', 'eq', '烈日'),
                  [act.setVar('ext12_ending', '你从陆地出发，被太阳晒成水汽、或经植物蒸腾升入空中，又在陆地上空凝结成雨落回陆地——这就是陆地内循环。')],
                  [act.setVar('ext12_ending', '你从陆地出发，被夏季风的气流托举上升、凝结成云，降水又落回陆地——这同样是陆地内循环的日常。')],
                ),
              ],
            ),
            act.play('wc-e12-ending', endingClip.id),
            act.show('wc-e12-sparkles', 'none'),
            act.audio('wc-asset-success', false),
          ],
        ),
      ],
    ),
  ]);

  add(
    p,
    kicker,
    title,
    sub,
    ...stepChips,
    startPanel,
    weatherPanel,
    revealPanel,
    endingCard,
    endingHint,
    missingPill,
    sparkles,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
    sunGroup,
    cloud,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext11')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext13')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e12-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  stepChips.forEach((chip, index) => {
    animate(chip, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 50, duration: 420 });
  });
  animate(startPanel, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(weatherPanel, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(revealPanel, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(endingCard, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(endingHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(sunGroup, 'glow-breathe', 760, 5200);
  startLoop(cloud, 'float-x', 880, 5600);

  richNotes(p, {
    minutes: 2,
    script:
      '同学们化身一滴水，来一场旅行！第一关先选起点：从海洋出发，还是从陆地出发；第二关再选天气：烈日当空，水会强烈蒸发上升；夏季风一吹，水汽会被输送走。选好后点击「查看结局」，课件会按你的选择给出不同的归宿——海洋出发配烈日，走的是海陆间循环；陆地出发配烈日，是陆地内循环；从海洋被夏季风带走，正是水汽输送。点「重新选择」可以换一条路线再试，比较四种组合的差别。',
    goal: '通过分支选择的剧情体验，理解起点与动力不同会形成不同类型的水循环，并会用变量状态描述自己的路线。',
    points: [
      '海洋蒸发 + 水汽输送 + 降水 + 径流，组成环节最完整的海陆间循环。',
      '陆地蒸发与植物蒸腾、凝结降水，构成陆地内循环，水量较小但补给内陆。',
      '界面上的“起点 / 天气”状态由变量实时保存，点击「查看结局」再按变量分支判断。',
      '不同选择对应不同结局，说明水循环的类型由发生范围和动力条件决定。',
    ],
    question: '同样是“烈日当空”，从海洋出发和从陆地出发，走的水循环类型有什么不同？',
    answer: '从海洋出发会形成海陆间循环（水汽还要被输送到陆地）；从陆地出发是陆地内循环，水汽在陆地上空凝结降水回到陆地。',
    operation: '点击「从海洋出发」「从陆地出发」选择起点；点击「烈日当空」「夏季风」选择天气；点击「查看结局」揭晓结局并触发彩带；点击「重新选择」清空选择；按 F 全屏、按 1 返回关卡页、按 2 进入下一关。',
    transition: '选完路线，我们来做一道“算术 + 敲击”的小挑战：算一算 3 + 4 等于几，再敲对应数量的小地鼠。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 打地鼠 · 雨滴算术

/** 闯关 ②：打地鼠计数游戏，结果是 7 就敲 7 只，达标显示成功横幅与彩带，可重新开始 */
function buildExt13WhackPage(): Page {
  const p = page('wc-ext13', '雨滴算术', { type: 'gradient', color: '#F6FEF8', color2: '#E1F6EC', angle: 155 });

  const chrome = extChrome('wc-e13', '13 / 30', '敲到正确答案 7 只就通关 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e13-kicker', '闯关 ② / 打地鼠 · 雨滴算术 · COUNT & TAP');
  const title = pageTitle('wc-e13-title', '雨滴算术：答案是几，就请敲几只小地鼠');
  const sub = pageSub('wc-e13-sub', '先算一算算式，再数着敲：每敲一只加 1，敲到正确答案就通关，敲多了会提醒你。', C.body, 1360);

  // 左上：算式卡
  const formulaBg = cardBg('算式卡底板', 120, 230, 520, 340, { radius: 30 });
  const formulaTag = t({
    id: 'wc-e13-formula-tag',
    name: '算式题标签',
    x: 150,
    y: 244,
    width: 200,
    height: 30,
    text: '算式题 · 敲出结果',
    style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 2, valign: 'middle', wrap: false },
  });
  const formula = t({
    id: 'wc-e13-formula',
    name: '算式 3 + 4 = ?',
    x: 150,
    y: 276,
    width: 460,
    height: 150,
    text: '3 + 4 = ?',
    style: { fontSize: 104, fontWeight: 900, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.15 },
  });
  const formulaHint = t({
    id: 'wc-e13-formula-hint',
    name: '算式追问',
    x: 150,
    y: 428,
    width: 460,
    height: 44,
    text: '结果是多少，就敲几只——不多不少刚刚好。',
    style: { fontSize: 21, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false },
  });
  const counter = pillText('wc-e13-counter', '已敲击计数', 150, 484, 460, 58, '已敲击 {{ext13_hits}} / 7 只', { fill: C.deep, color: C.onDark, fontSize: 26, weight: 800 });

  const whyBtn = btn({
    id: 'wc-e13-why-btn',
    name: '算式解析按钮',
    x: 120,
    y: 588,
    width: 248,
    height: 54,
    label: '为什么是 7？',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });
  wireTipButton(whyBtn, 'wc-e13-why');
  const whyTip = tipPill('wc-e13-why', '算式解析提示', 120, 650, 520, 48, '3 + 4 = 7：先有 3 只，再来 4 只，合起来正好 7 只。', 19);
  const resetBtn = btn({
    id: 'wc-e13-reset',
    name: '重新开始按钮',
    x: 384,
    y: 588,
    width: 256,
    height: 54,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...deepBtnStyle, fontSize: 20 },
  });

  const statusText = t({
    id: 'wc-e13-status',
    name: '敲击进度提示',
    x: 120,
    y: 706,
    width: 520,
    height: 40,
    text: `{{ext13_hits >= 7 ? '已敲够 7 只，通关！' : '还差 ' + (7 - ext13_hits) + ' 只，继续数一数。'}}`,
    style: { fontSize: 21, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const winBanner = pillText('wc-e13-win', '通关成功横幅', 120, 754, 520, 56, '通关！3 + 4 = 7，正好敲了 7 只。', {
    fill: C.mintDark,
    color: C.onDark,
    fontSize: 22,
    weight: 800,
    visible: false,
  });
  const overBanner = pillText('wc-e13-over', '敲多提醒横幅', 120, 818, 520, 48, '敲多啦！答案是 7，点「重新开始」再来一次。', {
    fill: '#FFF1E8',
    color: '#B85F33',
    fontSize: 19,
    weight: 700,
    visible: false,
  });

  // 右侧：草地游戏盘面（3 × 3 地鼠洞与地鼠按钮）
  const fieldBg = shape('roundRect', {
    id: 'wc-e13-field',
    name: '草地游戏场底板',
    x: 680,
    y: 230,
    width: 1120,
    height: 640,
    radius: 32,
    fill: { type: 'linear', color: '#C8F2DF', color2: '#93E2C6', angle: 160 },
    stroke: { color: '#7ED7B9', width: 2 },
    shadow: cardShadow,
  });
  const fieldTitle = t({
    id: 'wc-e13-field-title',
    name: '草地游戏场标题',
    x: 712,
    y: 244,
    width: 360,
    height: 36,
    text: '草地游乐场 · 点地鼠计数',
    style: { fontSize: 22, fontWeight: 800, color: '#0B4F46', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const fieldTip = t({
    id: 'wc-e13-field-tip',
    name: '草地游戏场提示',
    x: 1180,
    y: 248,
    width: 588,
    height: 32,
    text: '小地鼠：敲到 7 只就停手哦！',
    style: { fontSize: 18, fontWeight: 600, color: '#147A6A', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const holeNodes: SceneNode[] = [];
  const moleNodes: ButtonNode[] = [];
  for (let index = 0; index < 9; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const cellX = 720 + col * 340;
    const cellY = 300 + row * 180;
    holeNodes.push(
      shape('ellipse', {
        name: `地鼠洞 ${index + 1}`,
        x: cellX + 50,
        y: cellY + 96,
        width: 240,
        height: 68,
        fill: { type: 'solid', color: '#0B4F46', opacity: 0.82 },
        stroke: { color: '#0B3B36', width: 2 },
      }),
    );
    const mole = btn({
      id: `wc-e13-mole-${index + 1}`,
      name: `地鼠 ${index + 1}`,
      x: cellX + 70,
      y: cellY + 24,
      width: 200,
      height: 106,
      label: `地鼠 ${index + 1}`,
      icon: 'star',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: { background: '#C98A5A', hoverBackground: '#D9A273', textColor: '#FFF8E8', fontSize: 22, fontWeight: 800, radius: 28, borderColor: '#8A5A2B', borderWidth: 2, paddingX: 14 },
    });
    const moleId = mole.id;
    interact(mole, 'click', [
      act.branch(
        when('ext13_hits', 'gte', '7'),
        [
          act.hide('wc-e13-win', 'fade'),
          act.show('wc-e13-over', 'rise'),
          act.audio('wc-asset-chime', false),
          act.wait(1400),
          act.hide('wc-e13-over', 'fade'),
        ],
        [
          act.addVar('ext13_hits', '1'),
          act.hide(moleId, 'pop'),
          act.branch(
            when('ext13_hits', 'gte', '7'),
            [act.show('wc-e13-win', 'pop'), act.show('wc-e13-sparkles', 'none'), act.audio('wc-asset-success', false)],
            [act.audio('wc-asset-chime', false)],
          ),
        ],
      ),
    ]);
    moleNodes.push(mole);
  }

  interact(resetBtn, 'click', [
    act.setVar('ext13_hits', '0'),
    ...moleNodes.map((mole) => act.show(mole.id, 'pop')),
    act.hide('wc-e13-win', 'fade'),
    act.hide('wc-e13-over', 'fade'),
    act.hide('wc-e13-sparkles', 'none'),
    act.audio('wc-asset-chime', false),
  ]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));

  const sparkles = burstEffect('wc-e13-sparkles', 'sparkles', [C.sun, C.mint, C.sky], 40);

  // 右上太阳装饰（呼吸光晕循环）
  const sunGroup = group(
    [
      shape('ellipse', { name: '太阳光晕', x: 0, y: 0, width: 120, height: 120, fill: { type: 'solid', color: C.sun, opacity: 0.18 } }),
      shape('ellipse', { name: '太阳圆盘', x: 24, y: 24, width: 72, height: 72, fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 } }),
    ],
    { id: 'wc-e13-sun', name: '插画 · 太阳', x: 1690, y: 112, width: 120, height: 120 },
  );

  add(
    p,
    kicker,
    title,
    sub,
    formulaBg,
    formulaTag,
    formula,
    formulaHint,
    counter,
    fieldBg,
    fieldTitle,
    fieldTip,
    ...holeNodes,
    ...moleNodes,
    whyBtn,
    whyTip,
    resetBtn,
    statusText,
    winBanner,
    overBanner,
    sparkles,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
    sunGroup,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext12')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext14')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e13-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(formulaBg, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 540 });
  animate(formulaTag, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(formula, 'pop', { startMode: 'withPrev', delay: 80, duration: 520 });
  animate(formulaHint, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(counter, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(fieldBg, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(fieldTitle, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(fieldTip, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  holeNodes.forEach((hole, index) => {
    animate(hole, 'fadeIn', { startMode: 'withPrev', delay: index === 0 ? 80 : 30, duration: 420 });
  });
  moleNodes.forEach((mole, index) => {
    animate(mole, 'bounce-entrance', { startMode: 'withPrev', delay: index === 0 ? 80 : 30, duration: 620 });
  });
  animate(whyBtn, 'zoomIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 800, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1040, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(sunGroup, 'glow-breathe', 900, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '先把算式读出来：3 + 4 等于几？答案是 7。游戏规则是：结果是几，就敲几只地鼠——每敲一只，左下角的“已敲击”计数就加 1，还差几只也会实时提示。请一位同学上来敲 7 只，敲到第 7 只时会弹出绿色通关横幅并撒下星光；如果敲多了，会弹出橙色提醒，告诉我们“过犹不及”。点「为什么是 7？」可以看算理，点「重新开始」把所有地鼠请回洞里重新计数。',
    goal: '把两位数以内的加法与点击计数结合起来，在游戏中练习“数一数、算一算、核对答案”，体验即时反馈与自我纠错。',
    points: [
      '3 + 4 = 7：先数 3 只，再接着数 4 只，一共 7 只。',
      '每敲一只，变量 ext13_hits 加 1，动态文本实时显示“已敲击 x / 7 只”。',
      '敲到 7 只触发成功横幅、星光特效与答对音效；再敲则提示“敲多啦”。',
      '「重新开始」会清零计数并把 9 只地鼠全部请回原位，可以反复练习。',
    ],
    question: '如果题目换成“5 - 2 = ?”，你应该敲几只地鼠？为什么？',
    answer: '敲 3 只。因为 5 - 2 = 3，结果是多少就敲几只。',
    operation: '点击任意地鼠：敲一只，计数加 1 并消失；敲满 7 只出现通关横幅与星光；超过 7 只出现“敲多啦”提示；点击「为什么是 7？」切换算理提示（悬停也可查看）；点击「重新开始」清零并复位全部地鼠；按 F 全屏、按 1 返回上一页、按 2 进入下一关。',
    transition: '算术过关了，接下来把“雨水设施”送回正确的类别：渗、滞、蓄、用，你能分清楚吗？',
  });
  return p;
}

// ---------------------------------------------------------------- 14 雨水归位（分类投放）

/** 闯关 ③：先选“渗 / 滞 / 蓄 / 用”类别，再投设施卡；正确归位隐藏卡片并计分，错误摇晃提醒 */
function buildExt14SortPage(): Page {
  const p = page('wc-ext14', '雨水归位', { type: 'gradient', color: '#F1FBF7', color2: '#E4F7FD', angle: 150 });

  const chrome = extChrome('wc-e14', '14 / 30', '先选类别，再点设施卡 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e14-kicker', '闯关 ③ / 雨水归位 · 分类挑战 · SORT THE FACILITIES');
  const title = pageTitle('wc-e14-title', '雨水归位：把海绵设施投进正确的类别');
  const sub = pageSub('wc-e14-sub', '先点左侧类别（渗 / 滞 / 蓄 / 用），再点设施卡；投对了卡片归位，投错了会摇晃提醒。', C.body, 1480);

  // 左侧：类别选择卡
  const catSpecs = [
    { key: '渗', label: '渗 · 下渗入地', icon: 'arrowDown', bg: '#E6F7FF', hover: '#D2F0FF', ink: C.deep, border: '#A9DCEC' },
    { key: '滞', label: '滞 · 缓流滞蓄', icon: 'layers', bg: '#FFF3D6', hover: '#FFE9B0', ink: C.sunInk, border: '#F2C14E' },
    { key: '蓄', label: '蓄 · 储存调峰', icon: 'database', bg: C.mintPale, hover: '#C4F1E2', ink: C.mintDark, border: '#7EE0C3' },
    { key: '用', label: '用 · 净化回用', icon: 'refresh', bg: '#EEF6FF', hover: '#DDECFF', ink: '#1F5F9E', border: '#A9C8EC' },
  ];
  const catBtns = catSpecs.map((spec, index) => {
    const button = btn({
      id: `wc-e14-cat-${index + 1}`,
      name: `类别按钮 · ${spec.key}`,
      x: 24,
      y: 78 + index * 92,
      width: 452,
      height: 78,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: spec.bg,
        hoverBackground: spec.hover,
        textColor: spec.ink,
        fontSize: 24,
        fontWeight: 800,
        radius: 22,
        borderColor: spec.border,
        borderWidth: 2,
        paddingX: 20,
      },
    });
    interact(button, 'click', [act.setVar('ext14_cat', spec.key), act.audio('wc-asset-chime', false)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });

  const catCard = group(
    [
      cardBg('类别选择底板', 0, 0, 500, 500, { radius: 28 }),
      icon({ name: '类别选择图标', x: 24, y: 20, width: 50, height: 50, icon: 'target', color: '#1F86D6', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FF' }, radius: 16 }),
      t({ x: 88, y: 22, width: 380, height: 42, text: '① 选类别', style: { fontSize: 25, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...catBtns,
      t({
        x: 24,
        y: 442,
        width: 452,
        height: 40,
        text: '当前类别：{{ext14_cat|渗}}',
        style: { fontSize: 21, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'wc-e14-catcard', name: '类别选择卡', x: 120, y: 230, width: 500, height: 500 },
  );

  const resetBtn = btn({
    id: 'wc-e14-reset',
    name: '重新开始按钮',
    x: 120,
    y: 746,
    width: 236,
    height: 56,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });

  // 右侧：设施卡片区（4 × 2）
  const fieldBg = cardBg('设施投放区底板', 660, 230, 1140, 620, { radius: 30 });
  const fieldHeader = t({
    id: 'wc-e14-field-header',
    name: '设施投放区标题',
    x: 688,
    y: 244,
    width: 340,
    height: 42,
    text: '② 点设施卡投放',
    style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const missPill = pillText('wc-e14-miss', '投错提醒', 1040, 244, 380, 48, '类别不对，再想想它的主要作用。', {
    fill: '#FFF1E8',
    color: '#B85F33',
    fontSize: 19,
    weight: 700,
    visible: false,
  });
  const scorePill = pillText('wc-e14-score', '归位计数', 1440, 240, 340, 50, '已归位 {{ext14_ok}} / 8 件', { fill: C.deep, color: C.onDark, fontSize: 21, weight: 800 });

  const facilitySpecs = [
    { id: 'wc-e14-card-1', facility: '透水铺装', desc: '让雨水下渗，补充地下水', cat: '渗', icon: 'grid' },
    { id: 'wc-e14-card-2', facility: '植草沟', desc: '沿路引导雨水下渗', cat: '渗', icon: 'leaf' },
    { id: 'wc-e14-card-3', facility: '雨水花园', desc: '截留、滞蓄并净化雨水', cat: '滞', icon: 'sun' },
    { id: 'wc-e14-card-4', facility: '下凹绿地', desc: '临时滞蓄暴雨径流', cat: '滞', icon: 'layers' },
    { id: 'wc-e14-card-5', facility: '雨水桶', desc: '收集屋面雨水储存', cat: '蓄', icon: 'database' },
    { id: 'wc-e14-card-6', facility: '地下蓄水池', desc: '暴雨时调蓄、旱时用', cat: '蓄', icon: 'save' },
    { id: 'wc-e14-card-7', facility: '绿化浇灌', desc: '用净化后的雨水浇花', cat: '用', icon: 'leaf' },
    { id: 'wc-e14-card-8', facility: '道路冲洗', desc: '用处理后的雨水冲路', cat: '用', icon: 'refresh' },
  ];
  const facilityCards = facilitySpecs.map((spec, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const card = group(
      [
        shape('roundRect', { name: `${spec.facility}卡片底板`, x: 0, y: 0, width: 252, height: 160, radius: 22, fill: { type: 'solid', color: '#F5FCFF' }, stroke: { color: '#BFE3F0', width: 2 }, shadow: softShadow }),
        icon({ name: `${spec.facility}图标`, x: 16, y: 16, width: 42, height: 42, icon: spec.icon, color: '#0E7FA8', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FB' }, radius: 14 }),
        t({ x: 16, y: 64, width: 220, height: 40, text: spec.facility, style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 16, y: 106, width: 224, height: 40, text: spec.desc, style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: spec.id, name: `设施卡 · ${spec.facility}`, x: 692 + col * 273, y: 316 + row * 180, width: 252, height: 160 },
    );
    animate(card, 'hoverLift');
    const shakeClip = animate(card, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
    const cardId = card.id;
    interact(card, 'click', [
      act.branch(
        when('ext14_cat', 'eq', spec.cat),
        [
          act.hide(cardId, 'pop'),
          act.addVar('ext14_ok', '1'),
          act.audio('wc-asset-chime', false),
          act.branch(
            when('ext14_ok', 'gte', '8'),
            [act.show('wc-e14-win', 'pop'), act.show('wc-e14-confetti', 'none'), act.audio('wc-asset-success', false)],
            [],
          ),
        ],
        [
          act.play(cardId, shakeClip.id),
          act.show('wc-e14-miss', 'rise'),
          act.audio('wc-asset-chime', false),
          act.wait(1400),
          act.hide('wc-e14-miss', 'fade'),
        ],
      ),
    ]);
    return card;
  });

  const winBanner = pillText('wc-e14-win', '全部归位横幅', 688, 692, 1064, 56, '全部归位！渗、滞、蓄、用，雨水被留在了城市里。', {
    fill: C.mintDark,
    color: C.onDark,
    fontSize: 24,
    weight: 800,
    visible: false,
  });
  const hintText = t({
    id: 'wc-e14-hint',
    name: '分类小提示',
    x: 688,
    y: 766,
    width: 1064,
    height: 64,
    text: '小提示：抓住设施的作用关键词——“下渗”对应渗，“滞蓄”对应滞，“储存”对应蓄，“回用”对应用。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });
  const remainText = t({
    id: 'wc-e14-remain',
    name: '剩余设施数量',
    x: 372,
    y: 752,
    width: 248,
    height: 44,
    text: '还剩 {{8 - ext14_ok}} 件待归位',
    style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const confetti = burstEffect('wc-e14-confetti', 'confetti', [C.sun, C.mint, C.sky, C.coral], 38);

  interact(resetBtn, 'click', [
    act.setVar('ext14_cat', '渗'),
    act.setVar('ext14_ok', '0'),
    ...facilityCards.map((card) => act.show(card.id, 'fade')),
    act.hide('wc-e14-win', 'fade'),
    act.hide('wc-e14-miss', 'fade'),
    act.hide('wc-e14-confetti', 'none'),
    act.audio('wc-asset-chime', false),
  ]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));

  add(
    p,
    kicker,
    title,
    sub,
    catCard,
    fieldBg,
    fieldHeader,
    scorePill,
    ...facilityCards,
    resetBtn,
    remainText,
    missPill,
    winBanner,
    hintText,
    confetti,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext13')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext15')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e14-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(catCard, 'slideInLeft', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(fieldBg, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(fieldHeader, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(scorePill, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  facilityCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 50, duration: 520 });
  });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(remainText, 'fadeIn', { startMode: 'delay', delay: 780, duration: 420 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 820, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '海绵城市把雨水管理分成六个字：渗、滞、蓄、净、用、排。这道分类游戏先选类别，再点设施卡：透水铺装和植草沟让雨水下渗，属于“渗”；雨水花园和下凹绿地能截留、滞蓄雨水，属于“滞”；雨水桶和地下蓄水池把雨水存起来调峰，属于“蓄”；绿化浇灌和道路冲洗用的是净化后的雨水，属于“用”。投对了卡片会飞走、计数加 1；投错了卡片会摇晃，提醒你再想想它的主要作用。点「重新开始」可以清空重来。',
    goal: '通过分类投放游戏，把海绵城市常见设施与“渗、滞、蓄、用”功能对应起来，培养抓关键词归类的能力。',
    points: [
      '透水铺装、植草沟的核心作用是让雨水下渗，补充地下水。',
      '雨水花园、下凹绿地的核心作用是滞蓄、缓流并净化雨水。',
      '雨水桶、地下蓄水池的核心作用是储存雨水、削减洪峰。',
      '净化后的雨水用于绿化浇灌、道路冲洗，体现“回用”。',
    ],
    question: '雨水花园为什么既可以“渗”，也可以“滞”？',
    answer: '雨水花园里有植物和疏松土壤，雨水先被截留滞蓄慢慢下渗，植物根系与土壤还能净化水质，所以兼具滞蓄与下渗作用。',
    operation: '先点击左侧「渗 / 滞 / 蓄 / 用」四个类别按钮，再点击右侧设施卡；投对卡片消失并计数，投错卡片摇晃并出现提醒；点「重新开始」清空重来；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起翻页提示。',
    transition: '设施都会归位了，来一场记忆与连线的双重挑战：三种水循环类型你能一眼认出来吗？',
  });
  return p;
}



// ---------------------------------------------------------------- 15 三种循环配对挑战

/** 闯关 ④：翻转记忆卡 + 连线配对 + 60 秒计时 */
function buildExt15MatchPage(): Page {
  const p = page('wc-ext15', '三种循环配对挑战', { type: 'gradient', color: '#F4FBFF', color2: '#E6F6FD', angle: 160 });

  const chrome = extChrome('wc-e15', '15 / 30', '先翻卡记忆，再连线配对 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e15-kicker', '闯关 ④ / 三种循环配对挑战 · 记忆与连线 · MATCH & REMEMBER');
  const title = pageTitle('wc-e15-title', '记忆配对：三种循环，一眼认出');
  const sub = pageSub('wc-e15-sub', '先翻看左侧三张记忆卡，再到右侧把循环类型和它的关键词连起来，60 秒内完成挑战。', C.body, 1560);

  // 左侧：三张翻转记忆卡
  const flipSpecs = [
    {
      id: 'wc-e15-flip-1',
      name: '翻转卡 · 海陆间循环',
      frontTitle: '海陆间循环',
      frontBody: '海洋 → 陆地 → 海洋\n跨海陆，环节最完整。',
      backTitle: '海陆间 · 关键词',
      backBody: '海洋蒸发 → 水汽输送 → 降水 → 径流回海\n对陆地淡水更新最重要，环节最完整',
      frontBg: '#E6F7FF',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-e15-flip-2',
      name: '翻转卡 · 陆地内循环',
      frontTitle: '陆地内循环',
      frontBody: '陆地 → 大气 → 陆地\n发生在陆地内部。',
      backTitle: '陆地内 · 关键词',
      backBody: '陆地蒸发与植物蒸腾 → 凝结降水 → 回到陆地\n水量较小，却能补给内陆降水',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-e15-flip-3',
      name: '翻转卡 · 海上内循环',
      frontTitle: '海上内循环',
      frontBody: '海洋 → 大气 → 海洋\n不经过陆地，水量最大。',
      backTitle: '海上内 · 关键词',
      backBody: '海面蒸发 → 凝结成云 → 降水直接回海\n不经过陆地，循环水量最大（约 86%）',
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
      x: 120,
      y: 230 + index * 198,
      width: 540,
      height: 200,
      radius: 24,
      titleSize: 21,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  const flipHint = t({
    id: 'wc-e15-flip-hint',
    name: '记忆卡提示',
    x: 120,
    y: 846,
    width: 540,
    height: 38,
    text: '翻面先看关键词，再合上卡片自己复述一遍。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧上：连线配对
  const matchNode = matching({
    id: 'wc-e15-match',
    name: '三种循环类型与关键词连线配对',
    x: 700,
    y: 230,
    width: 1100,
    height: 560,
    prompt: '连线配对：把循环类型与它的关键词连起来',
    leftTitle: '循环类型',
    rightTitle: '关键词',
    pairs: [
      { id: 'wc-e15-pair-1', left: '海陆间循环', right: '跨海洋与陆地，更新陆地淡水' },
      { id: 'wc-e15-pair-2', left: '陆地内循环', right: '陆地内部，补给内陆降水' },
      { id: 'wc-e15-pair-3', left: '海上内循环', right: '海洋上空，循环水量最大' },
      { id: 'wc-e15-pair-4', left: '水汽输送', right: '大气环流把海洋水汽送到陆地' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ext15_match',
    explanation: '海陆间循环跨越海洋与陆地，陆地内循环发生在陆地内部，海上内循环发生在海洋上空；水汽输送靠大气环流完成。',
    correctText: '水滴连线无误！三种循环的关键词都认准了。',
    wrongText: '还有连错的：想一想每个循环“发生在哪里”。',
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

  // 右侧下：60 秒计时与记忆窍门热点
  const matchTimer = timer({
    id: 'wc-e15-timer',
    name: '配对挑战 60 秒倒计时',
    x: 700,
    y: 800,
    width: 250,
    height: 110,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: '#BFE3F0', accent: '#C98A12', fontSize: 32, radius: 22 },
    shadow: cardShadow,
  });
  const timerNote = t({
    id: 'wc-e15-timer-note',
    name: '计时说明',
    x: 976,
    y: 826,
    width: 480,
    height: 58,
    text: '限时 60 秒：先翻卡记忆，再连线；超时也可以继续完成，重在记住关键词。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: true, lineHeight: 1.45 },
  });
  const tipSpot = hotspot({
    id: 'wc-e15-spot',
    name: '热点 · 记忆窍门',
    x: 1720,
    y: 810,
    width: 48,
    height: 48,
    label: '记忆窍门',
    tip: '三种循环一起记：海陆间跨海陆、陆地内在陆地、海上内在海洋；看“发生在哪里”就能快速判断。',
    color: C.mintDeep,
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  clickPop(tipSpot);

  add(
    p,
    kicker,
    title,
    sub,
    ...flipCards,
    flipHint,
    matchNode,
    matchTimer,
    timerNote,
    tipSpot,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext14')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext16')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e15-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  flipCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 100 : 70, duration: 680 });
  });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(matchTimer, 'zoomIn', { startMode: 'delay', delay: 640, duration: 460 });
  animate(timerNote, 'fadeIn', { startMode: 'delay', delay: 700, duration: 420 });
  animate(tipSpot, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(flipHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先翻看左侧三张记忆卡：海陆间循环跨海洋与陆地、环节最完整；陆地内循环发生在陆地内部、水量较小；海上内循环不经过陆地、循环水量最大。再看右侧的四组关键词，把它们和对应的循环类型或环节连起来：注意“水汽输送”是大气环流把海洋水汽送到陆地，它属于海陆间循环的关键环节。可以用 60 秒计时器限定时间，先自己想一想再点「检查」。',
    goal: '通过翻转记忆卡与连线配对，快速辨认三种水循环类型及水汽输送环节，形成“范围—环节—水量”的结构化记忆。',
    points: [
      '海陆间循环跨越海洋与陆地，环节最完整，对陆地淡水更新最重要。',
      '陆地内循环发生在陆地内部，水量较小，却补给内陆地区降水。',
      '海上内循环发生在海洋上空，不经过陆地，循环水量最大（约占 86%，教学示意）。',
      '水汽输送由大气环流完成，是把海洋水汽送到陆地上空的关键环节。',
    ],
    question: '哪种循环水量最大？哪种循环对陆地淡水更新最重要？',
    answer: '海上内循环水量最大；海陆间循环对陆地淡水更新最重要，因为它把海洋水汽带到陆地，形成降水与径流。',
    operation: '点击三张记忆卡翻面查看关键词；在右侧先点循环类型再点关键词完成连线，点「检查」判定；点击计时器开始 60 秒倒计时；点击「记忆窍门」热点查看判断方法；按 F 全屏、按 1 返回上一页、按 2 进入下一关。',
    transition: '记住这三种循环，最后用 30 秒读图抢答检验一下：哪个月降水最多？',
  });
  return p;
}

// ---------------------------------------------------------------- 16 数据快问快答（限时抢答）

/** 闯关终场：柱状图读峰值 + 30 秒倒计时抢答 */
function buildExt16RushPage(): Page {
  const p = page('wc-ext16', '数据快问快答', { type: 'gradient', color: '#F5FCFF', color2: '#E4F5FC', angle: 150 });

  const chrome = extChrome('wc-e16', '16 / 30', '读图 30 秒抢答 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e16-kicker', '闯关终场 / 数据快问快答 · 读图抢答 · DATA RUSH');
  const title = pageTitle('wc-e16-title', '数据抢答：读图 30 秒，找出雨季峰值');
  const sub = pageSub('wc-e16-sub', '先看左侧柱状图找到最高柱，再按右侧计时器开始 30 秒抢答，完成读图题。', C.body, 1500);

  // 左侧：月降水量柱状图
  const barChart = chart({
    id: 'wc-e16-chart',
    name: '某沿海城市月降水量柱状图',
    x: 120,
    y: 230,
    width: 900,
    height: 560,
    chartType: 'bar',
    title: '某沿海城市月降水量（mm · 示例数据）',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    series: [{ name: '降水量', values: [38, 46, 72, 105, 152, 208, 268, 236, 174, 104, 58, 40], color: '#1F86D6' }],
    options: {
      showLegend: false,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 300,
      smooth: false,
      fontSize: 16,
      titleSize: 22,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#9CC6D6',
      gridColor: '#E1F1F7',
      valuePrefix: '',
      valueSuffix: ' mm',
      background: '#FFFFFF',
      radius: 28,
      padding: 26,
      barRadius: 8,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const caption = t({
    id: 'wc-e16-caption',
    name: '读图提示',
    x: 120,
    y: 804,
    width: 900,
    height: 64,
    text: '读图提示：横轴是月份，纵轴是降水量（mm）；找到最高的柱子，再看它对应的月份。雨季一般从 5 月开始、10 月结束。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  // 右上：读图选择题
  const quizNode = quiz({
    id: 'wc-e16-quiz',
    name: '降水峰值读图选择题',
    x: 1060,
    y: 230,
    width: 740,
    height: 510,
    prefix: '抢答 · 读图题',
    question: '读图：该城市降水量最多的月份是几月？',
    options: [
      { id: 'wc-e16-opt-a', text: '7 月', correct: true },
      { id: 'wc-e16-opt-b', text: '1 月', correct: false },
      { id: 'wc-e16-opt-c', text: '5 月', correct: false },
      { id: 'wc-e16-opt-d', text: '10 月', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext16_score',
    explanation: '7 月降水量约 268 mm，是全年最高的柱子；5 月入汛、10 月出汛，雨季集中在 5—9 月。',
    correctText: '答对啦！7 月是全年降水峰值，约 268 mm。',
    wrongText: '再找找最高的柱子，看它对应哪个月份。',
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
      questionSize: 27,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：30 秒计时器与抢答铃
  const timerLabel = t({
    id: 'wc-e16-timer-label',
    name: '抢答计时提示',
    x: 1060,
    y: 750,
    width: 260,
    height: 34,
    text: '限时 30 秒抢答',
    style: { fontSize: 20, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false },
  });
  const rushTimer = timer({
    id: 'wc-e16-timer',
    name: '30 秒读图抢答倒计时',
    x: 1060,
    y: 788,
    width: 250,
    height: 106,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: '#BFE3F0', accent: '#C98A12', fontSize: 34, radius: 22 },
    shadow: cardShadow,
  });
  const bellBtn = btn({
    id: 'wc-e16-bell',
    name: '抢答铃按钮',
    x: 1340,
    y: 800,
    width: 190,
    height: 60,
    label: '抢答铃',
    icon: 'bell',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.sun, hoverBackground: '#FFE29A', textColor: '#083D52', fontSize: 22, fontWeight: 800, radius: 30, borderColor: C.sun, borderWidth: 0, paddingX: 18 },
  });
  interact(bellBtn, 'click', [act.audio('wc-asset-chime', false)]);
  interact(bellBtn, 'doubleClick', [act.audio('wc-asset-success', false)]);
  bindPress(bellBtn, pressClip(bellBtn));
  const bellHint = t({
    id: 'wc-e16-bell-hint',
    name: '抢答铃提示',
    x: 1340,
    y: 870,
    width: 460,
    height: 30,
    text: '思考 30 秒后举手抢答，点「抢答铃」示意。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });

  // 右上太阳装饰（呼吸光晕循环）
  const sunGroup = group(
    [
      shape('ellipse', { name: '太阳光晕', x: 0, y: 0, width: 120, height: 120, fill: { type: 'solid', color: C.sun, opacity: 0.18 } }),
      shape('ellipse', { name: '太阳圆盘', x: 24, y: 24, width: 72, height: 72, fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 } }),
    ],
    { id: 'wc-e16-sun', name: '插画 · 太阳', x: 1690, y: 112, width: 120, height: 120 },
  );

  add(
    p,
    kicker,
    title,
    sub,
    barChart,
    caption,
    quizNode,
    timerLabel,
    rushTimer,
    bellBtn,
    bellHint,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
    sunGroup,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext15')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext17')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e16-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(barChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1100 });
  animate(caption, 'fadeIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 640, duration: 400 });
  animate(rushTimer, 'zoomIn', { startMode: 'delay', delay: 660, duration: 460 });
  animate(bellBtn, 'zoomIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(bellHint, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(sunGroup, 'glow-breathe', 880, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '先看左侧的柱状图：横轴是 1 到 12 月，纵轴是降水量（mm）。哪一根柱子最高？是 7 月，约 268 mm；5 月降水开始明显增多，10 月以后减少，所以雨季大致在 5—9 月。按下计时器开始 30 秒抢答，请同学在计时结束前完成右侧选择题：正确答案是 7 月。还可以点「抢答铃」提示抢答开始或结束。',
    goal: '学会读柱状图找最大值与对应月份，并用限时抢答的形式快速检验读图结论。',
    points: [
      '横轴是月份、纵轴是降水量，最高柱对应 7 月（约 268 mm）。',
      '5 月入汛、10 月出汛，雨季降水集中。',
      '读图先找最大值，再核对坐标轴与单位。',
      '限时抢答可以培养快速读图与表达的能力。',
    ],
    question: '除了最高的 7 月，你还能从图上找到哪些信息？',
    answer: '例如 1 月降水最少（约 38 mm）；5—9 月降水明显偏多，冬春季降水少。',
    operation: '点击计时器开始 / 暂停 30 秒倒计时；完成右侧读图选择题；点击「抢答铃」播放提示音（双击播放答对音效）；按 F 全屏、按 1 返回上一页、按 2 进入下一章节页；点击空白处收起翻页提示。',
    transition: '四场闯关到这里告一段落。接下来走进城市与水：看看人类怎样把水用好、管好。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 城市与水（章节 05）

/** 章节 05 入口：城市水之旅流程卡 + 四张关卡入口 + 本关目标 */
function buildExt17ChapterPage(): Page {
  const p = page('wc-ext17', '城市与水', { type: 'gradient', color: '#F2FBF9', color2: '#E4F6FC', angle: 140 });

  const chrome = extChrome('wc-e17', '17 / 30', '点击任务卡直接进入对应站点 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e17-kicker', '章节 05 / 城市与水 · 生活与工程 · WATER & CITY');
  const title = pageTitle('wc-e17-title', '第五站 · 城市与水', C.ink, 1240, 78);
  const sub = t({
    id: 'wc-e17-sub',
    name: '章节导语',
    x: 120,
    y: 196,
    width: 1300,
    height: 46,
    text: '从水龙头到水库大坝，看看人类怎样与水相处、把水用好。',
    style: { fontSize: 26, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const glow = shape('ellipse', {
    name: '章节序号背景柔光',
    x: 1200,
    y: 140,
    width: 600,
    height: 380,
    fill: { type: 'linear', color: '#DFF6F1', color2: '#C8EEF8', angle: 140, opacity: 0.75 },
  });
  const bigNum = t({
    id: 'wc-e17-bignum',
    name: '章节大号序号 05',
    x: 1320,
    y: 168,
    width: 440,
    height: 280,
    text: '05',
    style: { fontSize: 220, fontWeight: 900, color: '#A9E3DA', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const cloud = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 46, width: 210, height: 54, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
      shape('ellipse', { name: '云朵左峰', x: 28, y: 18, width: 84, height: 68, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
      shape('ellipse', { name: '云朵中峰', x: 80, y: 0, width: 92, height: 82, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.96 } }),
      shape('ellipse', { name: '云朵右峰', x: 140, y: 20, width: 66, height: 60, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.92 } }),
    ],
    { id: 'wc-e17-cloud', name: '插画 · 云朵', x: 1480, y: 112, width: 210, height: 100 },
  );

  const missions = [
    { id: 'wc-e17-go-18', label: '① 节水计票榜', icon: 'trophy', target: 'wc-ext18', bg: '#FFF3D6', hover: '#FFE9B0', ink: C.sunInk, border: '#F2C14E' },
    { id: 'wc-e17-go-19', label: '② 水库调蓄', icon: 'database', target: 'wc-ext19', bg: '#E6F7FF', hover: '#D2F0FF', ink: C.deep, border: '#A9DCEC' },
    { id: 'wc-e17-go-20', label: '③ 天气与水循环', icon: 'cloud', target: 'wc-ext20', bg: '#EEF6FF', hover: '#DDECFF', ink: '#1F5F9E', border: '#A9C8EC' },
    { id: 'wc-e17-go-21', label: '④ 全球水危机', icon: 'globe', target: 'wc-ext21', bg: C.mintPale, hover: '#C4F1E2', ink: C.mintDark, border: '#7EE0C3' },
  ];
  const missionBtns = missions.map((mission, index) => {
    const button = btn({
      id: mission.id,
      name: `站点入口 · ${mission.label}`,
      x: 120 + (index % 2) * 425,
      y: 322 + Math.floor(index / 2) * 126,
      width: 405,
      height: 100,
      label: mission.label,
      icon: mission.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: mission.bg,
        hoverBackground: mission.hover,
        textColor: mission.ink,
        fontSize: 25,
        fontWeight: 800,
        radius: 28,
        borderColor: mission.border,
        borderWidth: 2,
        paddingX: 22,
      },
    });
    interact(button, 'click', [act.goto(mission.target)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });

  const goalCard = group(
    [
      cardBg('本关目标底板', 0, 0, 830, 250, { radius: 28 }),
      icon({ name: '目标图标', x: 24, y: 22, width: 56, height: 56, icon: 'flag', color: '#1F86D6', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FF' }, radius: 18 }),
      t({ x: 100, y: 18, width: 420, height: 44, text: '本关目标', style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 100, y: 64, width: 520, height: 30, text: '共 5 个站点：本页 + 四个入口 + 职业图鉴', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 112, width: 780, height: 42, text: '① 会用实时计票与承诺表达自己的节水行动', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 158, width: 780, height: 42, text: '② 理解水库“削峰补枯”与水位调度的道理', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 204, width: 780, height: 42, text: '③ 能举例说明天气与水循环、水危机与应对', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-e17-goal', name: '本关目标卡', x: 120, y: 590, width: 830, height: 250 },
  );

  // 右侧：一座城市的水之旅流程卡
  const flowSteps = ['降水', '蓄水', '供水', '回用'];
  const flowChildren: SceneNode[] = [
    cardBg('城市水之旅底板', 0, 0, 720, 244, { radius: 28, fill: C.deep, stroke: '#2888A8' }),
    icon({ name: '城市水之旅图标', x: 24, y: 22, width: 52, height: 52, icon: 'refresh', color: C.sun, strokeWidth: 2.1, background: { type: 'solid', color: '#0E5E7D' }, radius: 16 }),
    t({ x: 92, y: 22, width: 420, height: 44, text: '一座城市的水之旅', style: { fontSize: 27, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ x: 24, y: 152, width: 672, height: 72, text: '雨水落到城市里，经水库调蓄、管网输送进入千家万户，再经处理回用，形成城市水循环。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
  ];
  flowSteps.forEach((step, index) => {
    flowChildren.push(
      shape('roundRect', { name: `流程节点 · ${step}`, x: 24 + index * 168, y: 76, width: 144, height: 56, radius: 28, fill: { type: 'solid', color: '#0E6A88' }, stroke: { color: C.sky, width: 2 } }),
      t({ x: 24 + index * 168, y: 76, width: 144, height: 56, text: step, style: { fontSize: 22, fontWeight: 800, color: C.sun, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
    if (index < flowSteps.length - 1) {
      flowChildren.push(
        t({ x: 24 + index * 168 + 144, y: 76, width: 24, height: 56, text: '→', style: { fontSize: 22, fontWeight: 700, color: C.onDarkMuted, align: 'center', valign: 'middle', wrap: false } }),
      );
    }
  });
  const flowCard = group(flowChildren, { id: 'wc-e17-flow', name: '城市水之旅流程卡', x: 1080, y: 470, width: 720, height: 244 });

  const tipSpot = hotspot({
    id: 'wc-e17-spot',
    name: '热点 · 工程小常识',
    x: 1104,
    y: 744,
    width: 52,
    height: 52,
    label: '工程小常识',
    tip: '城市水系统包括水源、水库、泵站、管网、污水处理与回用设施：汛期靠水库与管网排水调蓄，枯水期靠蓄水补水。',
    color: C.sky,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 330,
  });
  clickPop(tipSpot);

  const coursePill = pillText('wc-e17-course', '课时与站点提示', 1080, 822, 720, 54, '全程共 30 页 · 约 76 分钟 · 本关 5 个站点', { fill: C.deep, color: C.onDark, fontSize: 21, weight: 700 });

  add(
    p,
    glow,
    bigNum,
    cloud,
    kicker,
    title,
    sub,
    ...missionBtns,
    goalCard,
    flowCard,
    tipSpot,
    coursePill,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext18')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext19')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e17-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(glow, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(bigNum, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  missionBtns.forEach((button, index) => {
    animate(button, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 140 : 70, duration: 520 });
  });
  animate(goalCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(flowCard, 'slideInRight', { startMode: 'delay', delay: 640, duration: 560 });
  animate(tipSpot, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(coursePill, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(cloud, 'float-x', 900, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到第五站——城市与水。先看右侧「一座城市的水之旅」：降水落到城市里，一部分被水库蓄存、经管网输送到千家万户，用过的水经过处理还能回用。本关有四个站点：节水行动计票榜、水库调蓄、天气与水循环、全球水危机，再加上下一页的职业图鉴。点击四张任务卡可以自由进入任意站点，点「工程小常识」可以了解城市水系统的组成。',
    goal: '建立“城市水系统”的整体认识：从降水、蓄水、供水到回用，理解人类活动与自然水循环的关系。',
    points: [
      '城市水系统包括水源、水库、泵站、管网、污水处理与回用设施。',
      '水库既能汛期拦洪削峰，也能枯水期放水补枯。',
      '天气现象（梅雨、台风等）与水循环的类型和环节密切相关。',
      '全球可用淡水有限，节水型社会需要农业、工业与家庭共同参与。',
    ],
    question: '你每天用的自来水，可能经过了哪些环节才来到水龙头？',
    answer: '大致经过：水源（河流、水库、地下水）→ 取水与净化 → 管网输送 → 水厂 / 入户水龙头；用后进入污水处理与回用。',
    operation: '点击四张任务卡进入对应站点；点击「工程小常识」热点查看城市水系统组成；按 F 全屏、按 1 进入计票榜、按 2 进入水库调蓄；点击空白处收起翻页提示。',
    transition: '先从身边的节水行动开始：如果给四种节水行动投票，你会把票投给哪一项？',
  });
  return p;
}

// ---------------------------------------------------------------- 18 节水行动计票榜（实时投票）

/** 城市与水 · 投票游戏：四种节水行动实时计票，动态人气王与节水承诺 */
function buildExt18VotePage(): Page {
  const p = page('wc-ext18', '节水行动计票榜', { type: 'gradient', color: '#FFFCF4', color2: '#F0FAF7', angle: 160 });

  const chrome = extChrome('wc-e18', '18 / 30', '点击行动投票，票数实时更新 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e18-kicker', '城市与水 / 节水行动计票榜 · 实时投票 · VOTE');
  const title = pageTitle('wc-e18-title', '计票榜：把票投给最想坚持的节水行动');
  const sub = pageSub('wc-e18-sub', '点按钮给四种节水行动各投一票，票数实时跳动；投完点「公布结果」，看人气冠军是谁。', C.body, 1560);

  const headerAction = t({
    id: 'wc-e18-h-action',
    name: '表头 · 节水行动',
    x: 144,
    y: 244,
    width: 400,
    height: 34,
    text: '节水行动（点击投票）',
    style: { fontSize: 20, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const headerDesc = t({
    id: 'wc-e18-h-desc',
    name: '表头 · 具体做法',
    x: 550,
    y: 244,
    width: 500,
    height: 34,
    text: '具体做法',
    style: { fontSize: 20, fontWeight: 700, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const headerCount = t({
    id: 'wc-e18-h-count',
    name: '表头 · 当前票数',
    x: 1060,
    y: 244,
    width: 220,
    height: 34,
    text: '当前票数',
    style: { fontSize: 20, fontWeight: 700, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const voteSpecs = [
    { key: 'a', label: 'A · 随手关水', icon: 'check', desc: '水龙头随手关紧，发现漏水及时报修', bg: '#E6F7FF', hover: '#D2F0FF', ink: C.deep, border: '#A9DCEC' },
    { key: 'b', label: 'B · 一水多用', icon: 'refresh', desc: '淘米洗菜水收集起来浇花、拖地', bg: C.mintPale, hover: '#C4F1E2', ink: C.mintDark, border: '#7EE0C3' },
    { key: 'c', label: 'C · 缩短淋浴', icon: 'clock', desc: '淋浴时间缩短 2 分钟，用盆接水', bg: '#FFF3D6', hover: '#FFE9B0', ink: C.sunInk, border: '#F2C14E' },
    { key: 'd', label: 'D · 节水器具', icon: 'settings', desc: '换上节水花洒与节水马桶', bg: '#EEF6FF', hover: '#DDECFF', ink: '#1F5F9E', border: '#A9C8EC' },
  ];
  const voteRows = voteSpecs.map((spec, index) => {
    const y = 290 + index * 92;
    const button = btn({
      id: `wc-e18-vote-${spec.key}`,
      name: `投票按钮 · ${spec.label}`,
      x: 14,
      y: 11,
      width: 400,
      height: 56,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: spec.bg,
        hoverBackground: spec.hover,
        textColor: spec.ink,
        fontSize: 22,
        fontWeight: 800,
        radius: 28,
        borderColor: spec.border,
        borderWidth: 2,
        paddingX: 18,
      },
    });
    interact(button, 'click', [act.addVar(`ext18_${spec.key}`, '1'), act.audio('wc-asset-chime', false)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return group(
      [
        shape('roundRect', { name: `${spec.label}票行底板`, x: 0, y: 0, width: 1200, height: 78, radius: 22, fill: { type: 'solid', color: '#FFFFFF' }, stroke: { color: C.rule, width: 2 }, shadow: softShadow }),
        button,
        t({ x: 430, y: 20, width: 520, height: 40, text: spec.desc, style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 960, y: 10, width: 210, height: 58, text: `{{ext18_${spec.key}}} 票`, style: { fontSize: 34, fontWeight: 800, color: C.deep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.2 } }),
      ],
      { id: `wc-e18-row-${spec.key}`, name: `计票行 · ${spec.label}`, x: 120, y, width: 1200, height: 78 },
    );
  });

  const resetBtn = btn({
    id: 'wc-e18-reset',
    name: '重置计票按钮',
    x: 120,
    y: 670,
    width: 220,
    height: 56,
    label: '重置计票',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });
  interact(resetBtn, 'click', [
    act.setVar('ext18_a', '0'),
    act.setVar('ext18_b', '0'),
    act.setVar('ext18_c', '0'),
    act.setVar('ext18_d', '0'),
    act.setVar('ext18_pledge', 'no'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));
  const rulesText = t({
    id: 'wc-e18-rules',
    name: '投票规则说明',
    x: 360,
    y: 680,
    width: 960,
    height: 44,
    text: '规则：可重复投票，一人多票；课堂上可以举手统一投，也可以分组代表投，数据仅用于本课统计。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false },
  });
  const announceBtn = btn({
    id: 'wc-e18-announce',
    name: '公布结果按钮',
    x: 120,
    y: 750,
    width: 280,
    height: 66,
    label: '公布结果',
    icon: 'trophy',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.sun, hoverBackground: '#FFE29A', textColor: '#083D52', fontSize: 24, fontWeight: 800, radius: 33, borderColor: C.sun, borderWidth: 0, paddingX: 24 },
  });
  interact(announceBtn, 'click', [act.show('wc-e18-result', 'pop'), act.show('wc-e18-confetti', 'none'), act.audio('wc-asset-success', false)]);
  bindPress(announceBtn, pressClip(announceBtn));
  const resultBanner = pillText(
    'wc-e18-result',
    '结果公布横幅',
    424,
    758,
    896,
    52,
    `结果已公布：当前人气王是「{{ext18_a >= ext18_b && ext18_a >= ext18_c && ext18_a >= ext18_d ? '随手关水' : (ext18_b >= ext18_c && ext18_b >= ext18_d ? '一水多用' : (ext18_c >= ext18_d ? '缩短淋浴' : '节水器具'))}}」`,
    { fill: C.deep, color: C.onDark, fontSize: 21, weight: 800, visible: false },
  );

  // 右侧：人气王与承诺面板
  const panelBg = cardBg('人气王面板底板', 1380, 230, 420, 620, { radius: 28 });
  const panelIcon = icon({ id: 'wc-e18-panel-icon', name: '人气王图标', x: 1404, y: 254, width: 56, height: 56, icon: 'trophy', color: C.sunDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFF3D6' }, radius: 18 });
  const panelTitle = t({ id: 'wc-e18-panel-title', name: '人气王标题', x: 1472, y: 258, width: 300, height: 46, text: '人气王', style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } });
  const winnerText = t({
    id: 'wc-e18-winner',
    name: '人气王动态名称',
    x: 1404,
    y: 330,
    width: 372,
    height: 100,
    text: `{{ext18_a >= ext18_b && ext18_a >= ext18_c && ext18_a >= ext18_d ? '随手关水' : (ext18_b >= ext18_c && ext18_b >= ext18_d ? '一水多用' : (ext18_c >= ext18_d ? '缩短淋浴' : '节水器具'))}}`,
    style: { fontSize: 40, fontWeight: 900, color: C.deep, align: 'center', valign: 'middle', wrap: true, lineHeight: 1.2 },
  });
  const totalText = t({
    id: 'wc-e18-total',
    name: '总票数动态文本',
    x: 1404,
    y: 442,
    width: 372,
    height: 44,
    text: '总票数：{{ext18_a + ext18_b + ext18_c + ext18_d}} 票',
    style: { fontSize: 24, fontWeight: 700, color: C.body, align: 'center', valign: 'middle', wrap: false },
  });
  const divider = shape('rect', { name: '面板分隔线', x: 1404, y: 504, width: 372, height: 2, fill: { type: 'solid', color: '#E1F1F7' } });
  const pledgeLabel = t({ id: 'wc-e18-pledge-label', name: '承诺区标题', x: 1404, y: 520, width: 372, height: 40, text: '我的节水承诺', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } });
  const pledgeText = t({
    id: 'wc-e18-pledge-text',
    name: '承诺状态动态文本',
    x: 1404,
    y: 564,
    width: 372,
    height: 84,
    text: `{{ext18_pledge == 'true' ? '已承诺：每天做到一项节水行动！' : '还没承诺，点击「我要承诺」加入节水行动。'}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const pledgeBtn = btn({
    id: 'wc-e18-pledge',
    name: '我要承诺按钮',
    x: 1404,
    y: 664,
    width: 372,
    height: 66,
    label: '我要承诺',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.mint, hoverBackground: '#9BEBD4', textColor: C.deep, fontSize: 24, fontWeight: 800, radius: 33, borderColor: '#5CCFB2', borderWidth: 2, paddingX: 22 },
  });
  interact(pledgeBtn, 'click', [act.toggleVar('ext18_pledge'), act.audio('wc-asset-chime', false)]);
  bindPress(pledgeBtn, pressClip(pledgeBtn));
  const panelNote = t({
    id: 'wc-e18-panel-note',
    name: '面板说明',
    x: 1404,
    y: 750,
    width: 372,
    height: 80,
    text: '票数最多只是当下的“人气王”；真正的节水，需要把每一条行动都变成习惯。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
  });

  const confetti = burstEffect('wc-e18-confetti', 'confetti', [C.sun, C.mint, C.sky, C.coral], 40);

  add(
    p,
    kicker,
    title,
    sub,
    headerAction,
    headerDesc,
    headerCount,
    ...voteRows,
    panelBg,
    panelIcon,
    panelTitle,
    winnerText,
    totalText,
    divider,
    pledgeLabel,
    pledgeText,
    pledgeBtn,
    resetBtn,
    rulesText,
    announceBtn,
    resultBanner,
    panelNote,
    confetti,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext17')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext19')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e18-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(headerAction, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(headerDesc, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(headerCount, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  voteRows.forEach((row, index) => {
    animate(row, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 120 : 70, duration: 520 });
  });
  animate(panelBg, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(panelIcon, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(panelTitle, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(winnerText, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 480 });
  animate(totalText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(divider, 'wipeIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(pledgeLabel, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(pledgeText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(pledgeBtn, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(panelNote, 'fadeIn', { startMode: 'delay', delay: 640, duration: 420 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(rulesText, 'fadeIn', { startMode: 'delay', delay: 740, duration: 420 });
  animate(announceBtn, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这是一个实时投票的计票榜：四种节水行动分别是随手关水、一水多用、缩短淋浴、节水器具。请同学或小组代表点击按钮投票，右侧“票数”会立刻增加，总票数也会同步更新；右侧的“人气王”会自动换成当前得票最多的行动。投完点击「公布结果」，弹出结果横幅并撒下彩带。最后请每位同学点「我要承诺」，选一项自己这周最想坚持的行动；点「重置计票」可以清空重新投票。',
    goal: '通过实时计票与承诺按钮，让学生表达自己的节水选择，体会“从知道到做到”的行动转化。',
    points: [
      '四条节水行动分别对应“随手关水、一水多用、缩短淋浴、节水器具”。',
      '票数用变量累加（每点一次加 1），右侧人气王与总票数由动态表达式实时计算。',
      '公布结果会弹出横幅、播放提示音并触发彩带特效。',
      '“我要承诺”把投票转化为个人行动；票数只是参考，坚持才最重要。',
    ],
    question: '这四项节水行动中，哪一项你今天就能做到？为什么？',
    answer: '答案开放，例如：随手关水今天就能做到，因为只需养成关紧水龙头的习惯；一水多用也容易，把洗菜水收集起来浇花即可。',
    operation: '点击 A / B / C / D 四个按钮投票（可重复投）；点击「公布结果」弹出结果横幅并触发彩带；点击「我要承诺」切换承诺状态；点击「重置计票」清空所有票数；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起翻页提示。',
    transition: '投完票，我们把视线转向水库：如果暴雨要来，水库的水位该怎么放？',
  });
  return p;
}

// ---------------------------------------------------------------- 19 水库调蓄（滑块探究）

/** 城市与水 · 水库水位滑块 + 分支风险评价 + 剖面热点 + 调蓄四步 */
function buildExt19ReservoirPage(): Page {
  const p = page('wc-ext19', '水库调蓄', { type: 'gradient', color: '#F2FBFF', color2: '#E2F4FB', angle: 150 });

  const chrome = extChrome('wc-e19', '19 / 30', '拖动滑块后点「判断风险」 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e19-kicker', '城市与水 / 水库调蓄 · 滑块探究 · RESERVOIR');
  const title = pageTitle('wc-e19-title', '水库调蓄：汛期来了，水位怎么放？');
  const sub = pageSub('wc-e19-sub', '拖动滑块模拟水库水位，点「判断风险」看调度建议，理解水库“削峰补枯”的作用。', C.body, 1560);

  // 左上：滑块卡片
  const levelSlider = slider({
    id: 'wc-e19-slider',
    name: '水库水位滑块',
    x: 24,
    y: 62,
    width: 712,
    height: 100,
    label: '水库水位',
    min: 20,
    max: 100,
    step: 5,
    value: 50,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'ext19_level',
    syncFromVariable: true,
    trackColor: '#D8EEF6',
    fillColor: '#1F86D6',
    thumbColor: C.sun,
    textColor: C.ink,
    fontSize: 21,
  });
  const levelReadout = t({
    id: 'wc-e19-readout',
    name: '水库水位动态读数',
    x: 28,
    y: 166,
    width: 704,
    height: 40,
    text: '当前水位：{{ext19_level}}% · 汛限 85% · 正常 45% ~ 85%',
    style: { fontSize: 20, fontWeight: 800, color: C.mintDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkBtn = btn({
    id: 'wc-e19-check',
    name: '判断风险按钮',
    x: 28,
    y: 214,
    width: 250,
    height: 56,
    label: '判断风险',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 21, radius: 28 },
  });
  const resetBtn = btn({
    id: 'wc-e19-reset',
    name: '重置水位按钮',
    x: 296,
    y: 214,
    width: 210,
    height: 56,
    label: '重置水位',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });
  interact(resetBtn, 'click', [act.setVar('ext19_level', '50'), act.resetPage()]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));

  const sliderCard = group(
    [
      cardBg('水库水位滑块卡底板', 0, 0, 760, 290, { radius: 28 }),
      t({ x: 28, y: 12, width: 704, height: 40, text: '① 拖动滑块：调整水库水位（库容占比）', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      levelSlider,
      levelReadout,
      checkBtn,
      resetBtn,
    ],
    { id: 'wc-e19-slider-card', name: '水库水位滑块卡', x: 120, y: 230, width: 760, height: 290 },
  );

  // 左中：四张调度评价卡（按条件分支切换显示）
  const resultSpecs = [
    { id: 'wc-e19-pending', visible: true, bg: '#F1FAFD', border: '#BFE3F0', icon: 'info', iconColor: '#0E7FA8', iconBg: '#E3F5FB', title: '等待判断', body: '拖动滑块调整水位后，点击「判断风险」查看调度建议。' },
    { id: 'wc-e19-high', visible: false, bg: '#FFF1E8', border: '#F2C14E', icon: 'warning', iconColor: C.sunInk, iconBg: '#FFF3D6', title: '超汛限水位（≥ 85%）', body: '建议开闸泄洪，腾出防洪库容，拦蓄下一场暴雨。' },
    { id: 'wc-e19-normal', visible: false, bg: C.mintPale, border: C.mint, icon: 'check', iconColor: C.mintDark, iconBg: '#E8FBF4', title: '水位适中（45% ~ 84%）', body: '正常蓄水运行，兼顾防洪与供水。' },
    { id: 'wc-e19-low', visible: false, bg: '#FFF9E8', border: '#F2D79A', icon: 'leaf', iconColor: C.sunInk, iconBg: '#FFF3D6', title: '水位偏低（< 45%）', body: '注意保水抗旱，保障生活供水与生态流量。' },
  ];
  const resultCards = resultSpecs.map((spec) =>
    group(
      [
        shape('roundRect', { name: `${spec.title}底板`, x: 0, y: 0, width: 760, height: 76, radius: 20, fill: { type: 'solid', color: spec.bg }, stroke: { color: spec.border, width: 2 } }),
        icon({ name: `${spec.title}图标`, x: 14, y: 18, width: 40, height: 40, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.2, background: { type: 'solid', color: spec.iconBg }, radius: 12 }),
        t({ x: 68, y: 7, width: 660, height: 32, text: spec.title, style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 68, y: 38, width: 670, height: 30, text: spec.body, style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
      ],
      { id: spec.id, name: `调度评价 · ${spec.title}`, x: 120, y: 534, width: 760, height: 76, visible: spec.visible },
    ),
  );

  interact(checkBtn, 'click', [
    act.branch(
      when('ext19_level', 'gte', '85'),
      [
        act.hide('wc-e19-pending', 'fade'),
        act.hide('wc-e19-normal', 'fade'),
        act.hide('wc-e19-low', 'fade'),
        act.show('wc-e19-high', 'rise'),
        act.audio('wc-asset-chime', false),
      ],
      [
        act.branch(
          when('ext19_level', 'gte', '45'),
          [
            act.hide('wc-e19-pending', 'fade'),
            act.hide('wc-e19-high', 'fade'),
            act.hide('wc-e19-low', 'fade'),
            act.show('wc-e19-normal', 'rise'),
            act.audio('wc-asset-success', false),
          ],
          [
            act.hide('wc-e19-pending', 'fade'),
            act.hide('wc-e19-high', 'fade'),
            act.hide('wc-e19-normal', 'fade'),
            act.show('wc-e19-low', 'rise'),
            act.audio('wc-asset-chime', false),
          ],
        ),
      ],
    ),
  ]);
  bindPress(checkBtn, pressClip(checkBtn));

  // 左下：调蓄四步
  const flowSpecs = [
    { id: 'wc-e19-flow-1', icon: 'arrowDown', accent: '#1F86D6', tint: '#E3F5FF', title: '汛前腾库', body: '汛期前适当泄水，腾出防洪库容' },
    { id: 'wc-e19-flow-2', icon: 'shield', accent: '#C98A12', tint: '#FFF3D6', title: '汛期拦洪', body: '洪水到来时拦蓄，削减下游洪峰' },
    { id: 'wc-e19-flow-3', icon: 'database', accent: '#1FA48C', tint: C.mintPale, title: '汛后蓄水', body: '洪水退去后蓄水，为旱季储水' },
    { id: 'wc-e19-flow-4', icon: 'refresh', accent: '#D98A1C', tint: '#FFF3D6', title: '枯水期补水', body: '下游缺水时放水，保障供水与生态' },
  ];
  const flowCards = flowSpecs.map((spec, index) => {
    const card = group(
      [
        cardBg(`${spec.title}底板`, 0, 0, 360, 110, { radius: 20, shadow: softShadow }),
        icon({ name: `${spec.title}图标`, x: 14, y: 14, width: 40, height: 40, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 12 }),
        t({ x: 64, y: 10, width: 280, height: 34, text: spec.title, style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 14, y: 56, width: 332, height: 44, text: spec.body, style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
      ],
      { id: spec.id, name: `调蓄步骤 · ${spec.title}`, x: 120 + (index % 2) * 380, y: 634 + Math.floor(index / 2) * 130, width: 360, height: 110 },
    );
    animate(card, 'hoverLift');
    return card;
  });

  // 右侧：水库剖面示意图与热点
  const diagramCloud = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 36, width: 170, height: 44, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
      shape('ellipse', { name: '云朵中峰', x: 46, y: 0, width: 82, height: 68, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.96 } }),
      shape('ellipse', { name: '云朵侧峰', x: 104, y: 18, width: 58, height: 50, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
    ],
    { id: 'wc-e19-cloud', name: '示意 · 云朵', x: 60, y: 32, width: 170, height: 80 },
  );
  const rainDrops = [0, 1, 2, 3].map((index) =>
    shape('ellipse', {
      name: `雨滴 ${index + 1}`,
      x: 96 + index * 40,
      y: 110 + (index % 2) * 22,
      width: 10,
      height: 22,
      rotation: 18,
      fill: { type: 'solid', color: '#7DD3FC', opacity: 0.9 },
    }),
  );
  const diagramSun = group(
    [
      shape('ellipse', { name: '太阳光晕', x: 0, y: 0, width: 90, height: 90, fill: { type: 'solid', color: C.sun, opacity: 0.2 } }),
      shape('ellipse', { name: '太阳圆盘', x: 20, y: 20, width: 50, height: 50, fill: { type: 'linear', color: '#FFE28A', color2: '#FFB84D', angle: 135 } }),
    ],
    { id: 'wc-e19-sun', name: '示意 · 太阳', x: 730, y: 34, width: 90, height: 90 },
  );
  const spotDam = hotspot({
    id: 'wc-e19-spot-dam',
    name: '热点 · 大坝',
    x: 520,
    y: 210,
    width: 48,
    height: 48,
    label: '大坝',
    tip: '大坝拦住河水形成水库：汛期拦洪削峰，枯水期放水补枯，是“削峰补枯”的有力工具。',
    color: '#0E7FA8',
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 310,
  });
  clickPop(spotDam);
  const spotGate = hotspot({
    id: 'wc-e19-spot-gate',
    name: '热点 · 泄洪道',
    x: 498,
    y: 330,
    width: 44,
    height: 44,
    label: '泄洪道',
    tip: '当水位超过汛限水位（本课设定 85%），就要开闸泄洪，尽快腾出防洪库容，保护下游安全。',
    color: C.sunDeep,
    labelColor: C.ink,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 310,
  });
  clickPop(spotGate);
  const spotRiver = hotspot({
    id: 'wc-e19-spot-river',
    name: '热点 · 下游河道',
    x: 690,
    y: 360,
    width: 48,
    height: 48,
    label: '下游',
    tip: '水库下泄的水量可以“削峰补枯”：洪水期削减洪峰，枯水期补充河道流量，保障供水与生态。',
    color: C.mintDeep,
    labelColor: C.ink,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 310,
  });
  clickPop(spotRiver);

  const diagram = group(
    [
      cardBg('水库剖面示意图底板', 0, 0, 850, 620, { radius: 30 }),
      shape('rect', { name: '天空背景', x: 20, y: 20, width: 810, height: 236, radius: 18, fill: { type: 'linear', color: '#EAF9FF', color2: '#CDEFFB', angle: 180 } }),
      diagramCloud,
      ...rainDrops,
      diagramSun,
      shape('triangle', { name: '远山', x: 70, y: 150, width: 240, height: 226, fill: { type: 'solid', color: '#9FC4D4' } }),
      shape('triangle', { name: '近山', x: 200, y: 110, width: 300, height: 266, fill: { type: 'solid', color: '#6FA3B9' } }),
      shape('triangle', { name: '雪山', x: 280, y: 110, width: 140, height: 92, fill: { type: 'solid', color: '#F4FCFF' } }),
      shape('ellipse', { name: '库区水体', x: 226, y: 232, width: 270, height: 214, fill: { type: 'linear', color: '#38BDF8', color2: '#0A4D68', angle: 180, opacity: 0.9 } }),
      shape('ellipse', { name: '库区波纹', x: 258, y: 248, width: 150, height: 12, fill: { type: 'solid', color: '#D9F6FF', opacity: 0.6 } }),
      shape('roundRect', { name: '大坝坝体', x: 490, y: 100, width: 64, height: 350, radius: 10, fill: { type: 'linear', color: '#B9CFDF', color2: '#7E9FB4', angle: 90 }, stroke: { color: '#5E8499', width: 2 } }),
      shape('roundRect', { name: '泄洪闸门', x: 500, y: 330, width: 44, height: 40, radius: 8, fill: { type: 'solid', color: '#0A4D68' } }),
      shape('roundRect', { name: '下游河道', x: 554, y: 416, width: 246, height: 34, radius: 17, fill: { type: 'solid', color: '#7DD3FC' } }),
      shape('rect', { name: '地面', x: 40, y: 446, width: 770, height: 28, radius: 14, fill: { type: 'solid', color: '#D9C6A5' } }),
      t({ x: 270, y: 486, width: 160, height: 30, text: '库区水体', style: { fontSize: 17, fontWeight: 700, color: C.deep, align: 'center', valign: 'middle', wrap: false } }),
      t({ x: 470, y: 486, width: 120, height: 30, text: '大坝', style: { fontSize: 17, fontWeight: 700, color: C.deep, align: 'center', valign: 'middle', wrap: false } }),
      t({ x: 610, y: 486, width: 180, height: 30, text: '下游河道', style: { fontSize: 17, fontWeight: 700, color: C.deep, align: 'center', valign: 'middle', wrap: false } }),
      spotDam,
      spotGate,
      spotRiver,
      t({
        x: 24,
        y: 540,
        width: 800,
        height: 56,
        text: '示意图：水库“削峰补枯”（教学示意）—— 汛期拦洪削峰，枯水期放水补枯，让下游河道更平稳。',
        style: { fontSize: 18, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'wc-e19-diagram', name: '水库剖面示意图', x: 950, y: 230, width: 850, height: 620 },
  );

  add(
    p,
    kicker,
    title,
    sub,
    sliderCard,
    ...resultCards,
    ...flowCards,
    diagram,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext18')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext20')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e19-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(sliderCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  resultCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 80 : 40, duration: 480 });
  });
  flowCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 50, duration: 500 });
  });
  animate(diagram, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 600 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1040, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(diagramCloud, 'float-x', 900, 5600);
  startLoop(diagramSun, 'glow-breathe', 1000, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '先请同学拖动左侧滑块：水位从 20% 调到 100%。调好后点击「判断风险」：水位达到或超过 85% 属于超汛限，需要开闸泄洪腾出防洪库容；45% 到 84% 属于正常蓄水；低于 45% 则要保水抗旱。再看右侧示意图：大坝拦住河水形成水库，汛期拦洪削峰，枯水期放水补枯；三个热点分别介绍大坝、泄洪道和下游河道。下方四张小卡总结调蓄四步：汛前腾库、汛期拦洪、汛后蓄水、枯水期补水。点「重置水位」回到 50% 重新试。',
    goal: '通过滑块与分支评价，理解水库在不同水位下的调度思路，认识“削峰补枯”对防洪与供水的重要意义。',
    points: [
      '水库水位用库容占比表示：≥ 85% 超汛限，45% ~ 84% 正常，< 45% 偏低。',
      '超汛限要开闸泄洪、腾出防洪库容；水位偏低要保水抗旱。',
      '水库“削峰补枯”：汛期拦蓄洪水削减洪峰，枯水期放水补充下游。',
      '调蓄四步：汛前腾库、汛期拦洪、汛后蓄水、枯水期补水。',
    ],
    question: '为什么汛期到来之前，水库反而要提前放掉一部分水？',
    answer: '提前放水是为了腾出防洪库容（腾库），等暴雨洪水到来时才能拦蓄更多洪水、削减下游洪峰，保护下游安全。',
    operation: '拖动滑块调整水位，动态读数实时显示；点击「判断风险」按水位显示四张评价卡之一；点击「重置水位」恢复 50%；点击剖面图上的「大坝」「泄洪道」「下游」三个热点查看讲解；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起翻页提示。',
    transition: '水库让水“该留留、该放放”。那天气里的水循环又是什么样？下一站看梅雨、台风与人工增雨。',
  });
  return p;
}


// ---------------------------------------------------------------- 20 天气与水循环

/** 城市与水 · 四张天气翻转卡 + 四种降水类型标签页 + 三个天气环节热点 */
function buildExt20WeatherPage(): Page {
  const p = page('wc-ext20', '天气与水循环', { type: 'gradient', color: '#F3FBFF', color2: '#E7F7FD', angle: 160 });

  const chrome = extChrome('wc-e20', '20 / 30', '翻卡片、切标签、点热点 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e20-kicker', '城市与水 / 天气与水循环 · 情境拓展 · WEATHER & WATER');
  const title = pageTitle('wc-e20-title', '天气里的水循环：梅雨、台风与人工增雨');
  const sub = pageSub('wc-e20-sub', '翻看左侧四张天气卡，再切换右侧四种降水类型；点下方热点，看水循环在天气中如何“现身”。', C.body, 1520);

  // 左侧：四张天气翻转卡 2 × 2
  const weatherSpecs = [
    {
      id: 'wc-e20-flip-meiyu',
      name: '翻转卡 · 梅雨',
      frontTitle: '梅雨',
      frontBody: '6—7 月江淮地区\n连续阴雨，衣物易潮。\n点击翻面看成因。',
      backTitle: '梅雨 · 成因',
      backBody: '冷暖气团在江淮一带势均力敌，形成准静止锋；暖湿气流源源不断输送水汽，带来持续阴雨。',
      frontBg: '#E6F4FB',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-e20-flip-typhoon',
      name: '翻转卡 · 台风',
      frontTitle: '台风',
      frontBody: '夏秋季节的“风暴巨兽”\n狂风暴雨，水汽充沛。\n点击翻面看水汽来源。',
      backTitle: '台风 · 水汽来源',
      backBody: '热带气旋从温暖洋面卷起大量水汽，凝结释放热量，带来狂风暴雨，是水汽输送的“加速器”。',
      frontBg: '#EEF6FF',
      frontAccent: '#4A8FA8',
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
    {
      id: 'wc-e20-flip-cloudseed',
      name: '翻转卡 · 人工增雨',
      frontTitle: '人工增雨',
      frontBody: '向云中播撒催化剂\n让云滴长大、降落。\n点击翻面看条件。',
      backTitle: '人工增雨 · 条件',
      backBody: '用飞机、火箭播撒干冰或碘化银，增加云中冰晶或凝结核；前提是云中水汽充足、有合适的上升气流。',
      frontBg: '#FFF9E8',
      frontAccent: C.sunDeep,
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
    {
      id: 'wc-e20-flip-dew',
      name: '翻转卡 · 露与雾',
      frontTitle: '露与雾',
      frontBody: '清晨草叶上的水珠\n近地面漂浮的小水滴。\n点击翻面看区别。',
      backTitle: '露与雾 · 凝结',
      backBody: '夜间水汽遇冷凝结成小水滴：附着在地面物体上是露，悬浮在近地面空气里是雾，都属于凝结现象。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
  ];
  const weatherCards = weatherSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 120 + (index % 2) * 380,
      y: 230 + Math.floor(index / 2) * 300,
      width: 360,
      height: 270,
      radius: 24,
      titleSize: 22,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  // 右上：四种降水类型标签页
  const rainTabs = tabs({
    id: 'wc-e20-tabs',
    name: '四种降水类型标签页',
    x: 920,
    y: 230,
    width: 880,
    height: 390,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'wc-e20-tab-conv',
        label: '对流雨',
        title: '对流雨 · 湿热空气强烈上升',
        body: '地面受热，湿热空气强烈上升，水汽冷却凝结，常带来午后短时强降水，并伴有雷暴。\n典型：夏季午后常见的雷阵雨。\n水循环提示：强上升气流让蒸发的水汽迅速凝结。',
        icon: 'sun',
      },
      {
        id: 'wc-e20-tab-relief',
        label: '地形雨',
        title: '地形雨 · 迎风坡抬升',
        body: '暖湿气流遇到山地被迫抬升，水汽遇冷凝结，在迎风坡形成降水；背风坡空气下沉增温，降水较少。\n典型：台湾山脉、喜马拉雅山南坡的迎风坡多雨。\n水循环提示：地形抬升是水汽凝结成雨的“推手”。',
        icon: 'layers',
      },
      {
        id: 'wc-e20-tab-front',
        label: '锋面雨',
        title: '锋面雨 · 冷暖气团相遇',
        body: '冷暖气团相遇形成锋面，暖湿气流沿锋面抬升，水汽凝结成云致雨。\n典型：我国东部季风区的梅雨、春雨多属锋面雨。\n水循环提示：锋面雨是陆地降水的重要来源。',
        icon: 'cloud',
      },
      {
        id: 'wc-e20-tab-typhoon',
        label: '台风雨',
        title: '台风雨 · 热带气旋',
        body: '热带气旋从洋面带来大量水汽，气流强烈上升形成浓厚云系，带来台风暴雨。\n典型：夏秋季节影响我国东南沿海的台风。\n水循环提示：海上蒸发的水汽在台风中大量输送并凝结。',
        icon: 'refresh',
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
      fontSize: 19,
      titleSize: 25,
      tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 右下：天气中的水循环三步热点
  const stripBg = cardBg('天气环节条底板', 920, 650, 880, 220, { radius: 24, shadow: softShadow });
  const stripTitle = t({
    id: 'wc-e20-strip-title',
    name: '天气环节条标题',
    x: 948,
    y: 664,
    width: 500,
    height: 36,
    text: '点热点：水循环在天气中的三步',
    style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const stepSpecs = [
    { id: 'wc-e20-spot-up', label: '水汽上升', topic: '水汽上升', x: 980, tip: '太阳照射使水蒸发、植物蒸腾，暖湿空气受热上升，把水汽送上高空。', color: C.sunDeep },
    { id: 'wc-e20-spot-cloud', label: '凝结成云', topic: '凝结成云', x: 1230, tip: '水汽随气流上升，遇冷凝结成小水滴或小冰晶，聚集成为云。', color: '#1F86D6' },
    { id: 'wc-e20-spot-rain', label: '降水落下', topic: '降水落下', x: 1480, tip: '云中水滴增大到空气托不住时，以雨、雪等形式降落地面，完成循环的一环。', color: C.mintDeep },
  ];
  const stepSpots = stepSpecs.map((spec) => {
    const spot = hotspot({
      id: spec.id,
      name: `热点 · ${spec.label}`,
      x: spec.x,
      y: 724,
      width: 48,
      height: 48,
      label: spec.label,
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: 'right',
      pulse: true,
      tipWidth: 310,
    });
    interact(spot, 'click', [act.setVar('ext20_topic', spec.topic)]);
    clickPop(spot);
    return spot;
  });
  const topicStatus = t({
    id: 'wc-e20-status',
    name: '天气环节状态条',
    x: 948,
    y: 800,
    width: 824,
    height: 46,
    text: '你点的天气环节：{{ext20_topic|点击上面三个热点，看看水循环在天气中怎么“开工”}}',
    padding: 10,
    radius: 23,
    background: { type: 'solid', color: '#F1FAFD' },
    style: { fontSize: 19, fontWeight: 700, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  add(
    p,
    kicker,
    title,
    sub,
    ...weatherCards,
    rainTabs,
    stripBg,
    stripTitle,
    ...stepSpots,
    topicStatus,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext19')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext21')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e20-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  weatherCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 680 });
  });
  animate(rainTabs, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(stripBg, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 540 });
  animate(stripTitle, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  stepSpots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 460 });
  });
  animate(topicStatus, 'fadeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '天气现象背后都有水循环在“工作”。先翻看左侧四张卡：梅雨是准静止锋带来的持续阴雨；台风从温暖洋面携来大量水汽，带来狂风暴雨；人工增雨要在云中播撒干冰或碘化银，且云中水汽要充足；露和雾都是水汽遇冷凝结的小水滴。再看右侧四种降水类型：对流雨、地形雨、锋面雨、台风雨，切换标签读一读成因。最后点下方三个热点，按“水汽上升 → 凝结成云 → 降水落下”的顺序看水循环在天气中的三步。',
    goal: '用天气实例把水循环的蒸发、凝结、降水等环节与真实天气现象联系起来，认识四种降水类型的成因。',
    points: [
      '梅雨由江淮准静止锋造成，暖湿气流持续输送水汽，带来连续阴雨。',
      '台风从温暖洋面卷起大量水汽，凝结释放热量，带来狂风暴雨。',
      '人工增雨需要云中水汽充足，并播撒干冰或碘化银等催化剂。',
      '对流雨、地形雨、锋面雨、台风雨的成因不同，但都要经过水汽上升、凝结成云、降水落下。',
    ],
    question: '台风为什么能带来这么大的雨？',
    answer: '台风从温暖洋面卷起大量水汽，气流强烈上升，水汽凝结成厚厚云层；凝结释放热量又加强上升，于是产生暴雨。',
    operation: '点击四张天气卡翻面；点击四个标签切换降水类型；点击下方「水汽上升」「凝结成云」「降水落下」三个热点，状态条会显示当前环节；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起翻页提示。',
    transition: '天气让水从天而降，可地球上能直接用的淡水却少得惊人。接下来看看全球水危机。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 全球水危机

/** 城市与水 · 淡水构成环形图 + 三个数字热点 + 节水型社会填空 */
function buildExt21CrisisPage(): Page {
  const p = page('wc-ext21', '全球水危机', { type: 'gradient', color: '#F4FBFF', color2: '#E8F7F3', angle: 155 });

  const chrome = extChrome('wc-e21', '21 / 30', '读图、点热点、补全关键句 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e21-kicker', '城市与水 / 全球水危机 · 数据读图与填空 · WATER CRISIS');
  const title = pageTitle('wc-e21-title', '全球水危机：能直接用的淡水其实很少');
  const sub = pageSub('wc-e21-sub', '读环形图看淡水构成，点三个数字卡了解水的家底，再补全“节水型社会”的关键句。', C.body, 1520);

  // 左侧：淡水构成环形图
  const freshChart = chart({
    id: 'wc-e21-chart',
    name: '地球淡水构成环形图',
    x: 120,
    y: 230,
    width: 760,
    height: 540,
    chartType: 'donut',
    title: '地球淡水构成（% · 教学示意）',
    categories: ['冰川与永久积雪', '地下水', '湖泊河流等'],
    series: [{ name: '占比', values: [68.7, 30.1, 1.2], color: '#1F86D6' }],
    options: {
      palette: ['#1F86D6', '#1FA48C', '#FFD166'],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      yMin: null,
      yMax: null,
      smooth: false,
      fontSize: 17,
      titleSize: 23,
      titleColor: C.ink,
      textColor: C.body,
      background: '#FFFFFF',
      radius: 26,
      padding: 24,
      legendPosition: 'bottom',
      donutInner: 0.62,
    },
    shadow: cardShadow,
  });

  const factsCard = group(
    [
      shape('roundRect', { name: '水危机数据底板', x: 0, y: 0, width: 760, height: 96, radius: 22, fill: { type: 'linear', color: C.deep, color2: '#0D5A78', angle: 135 } }),
      icon({ name: '水危机数据图标', x: 16, y: 26, width: 44, height: 44, icon: 'info', color: C.sun, strokeWidth: 2.2, background: { type: 'solid', color: '#0E5E7D' }, radius: 13 }),
      t({
        x: 76,
        y: 10,
        width: 664,
        height: 76,
        text: '全球约 22 亿人缺乏安全管理的饮用水（联合国数据）；我国人均水资源量约为世界平均水平的 1/4（教学示意）。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.5, wrap: true, valign: 'middle' },
      }),
    ],
    { id: 'wc-e21-facts', name: '水危机数据卡', x: 120, y: 786, width: 760, height: 96 },
  );

  // 右上：三个数字卡（含数字热点）
  const statSpecs = [
    { id: 'wc-e21-stat-1', spotId: 'wc-e21-spot-1', number: '96.5%', label: '海洋咸水', color: '#1F86D6', tip: '海洋咸水约占地球总水量的 96.5%，不能直接饮用和灌溉。' },
    { id: 'wc-e21-stat-2', spotId: 'wc-e21-spot-2', number: '2.5%', label: '淡水总量', color: C.mintDeep, tip: '淡水只占地球总水量的 2.5%，其中大部分封存在冰川与永久积雪里。' },
    { id: 'wc-e21-stat-3', spotId: 'wc-e21-spot-3', number: '< 1%', label: '可直接利用', color: C.sunDeep, tip: '人类可直接利用的淡水不足 1%（主要是河流、湖泊与浅层地下水），极其珍贵。' },
  ];
  const statCards = statSpecs.map((spec, index) => {
    const spot = hotspot({
      id: spec.spotId,
      name: `热点 · ${spec.label}`,
      x: 24,
      y: 104,
      width: 44,
      height: 44,
      label: '详情',
      tip: spec.tip,
      color: spec.color,
      labelColor: C.ink,
      labelPosition: 'right',
      pulse: true,
      tipWidth: 300,
    });
    clickPop(spot);
    return group(
      [
        cardBg(`${spec.label}数字卡底板`, 0, 0, 280, 160, { radius: 24, shadow: softShadow }),
        t({ x: 20, y: 12, width: 240, height: 62, text: spec.number, style: { fontSize: 44, fontWeight: 900, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.15 } }),
        t({ x: 20, y: 76, width: 240, height: 30, text: spec.label, style: { fontSize: 18, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        spot,
      ],
      { id: spec.id, name: `数字卡 · ${spec.label}`, x: 920 + index * 296, y: 230, width: 280, height: 160 },
    );
  });

  // 右下：节水型社会填空
  const fillNode = fillBlank({
    id: 'wc-e21-fill',
    name: '节水型社会措施填空',
    x: 920,
    y: 416,
    width: 880,
    height: 444,
    prefix: '措施填空',
    question: '补全“节水型社会”的三条关键句：',
    blanks: [
      { id: 'wc-e21-blank-1', label: '① 农业推广 ______ 灌溉，少用大水漫灌。', placeholder: '填两个字', answers: ['节水'], width: 150 },
      { id: 'wc-e21-blank-2', label: '② 工业提高水的 ______，让废水循环使用。', placeholder: '四个字以内', answers: ['重复利用率', '利用率', '循环利用率'], width: 190 },
      { id: 'wc-e21-blank-3', label: '③ 家庭做到 ______，洗菜水浇花、拖地。', placeholder: '填四个字', answers: ['一水多用', '一水两用'], width: 170 },
    ],
    explanation: '农业节水灌溉、工业提高重复利用率、家庭一水多用，是建设节水型社会的三个抓手。',
    correctText: '填对了！节水型社会要靠农业、工业与家庭一起行动。',
    wrongText: '还有空没填对：想想“灌溉技术”“废水循环”“洗菜水怎么用”。',
    variableName: 'ext21_fill',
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
      fontSize: 19,
      questionSize: 23,
      radius: 22,
    },
    shadow: cardShadow,
  });

  add(
    p,
    kicker,
    title,
    sub,
    freshChart,
    factsCard,
    ...statCards,
    fillNode,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext20')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext22')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e21-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(freshChart, 'chartReveal', { startMode: 'withPrev', delay: 120, duration: 1000 });
  animate(factsCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  statCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 120 : 60, duration: 500 });
  });
  animate(fillNode, 'slideInRight', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先看左侧环形图：地球上的淡水大部分封存在冰川与永久积雪里（约 68.7%），其次是地下水（约 30.1%），湖泊河流等直接能用的淡水只占约 1.2%。再看右上三个数字：海洋咸水占 96.5%，淡水只占 2.5%，可直接利用的淡水不足 1%，点“详情”可以看到说明。接着完成右下填空：农业推广“节水”灌溉，工业提高水的“重复利用率”，家庭做到“一水多用”。这些就是建设节水型社会的抓手。',
    goal: '用数据认识全球淡水资源的稀缺性，知道可直接利用的淡水不足 1%，并能说出农业、工业与家庭节水的关键措施。',
    points: [
      '地球总水量中海洋咸水约占 96.5%，淡水只占约 2.5%。',
      '淡水中冰川与永久积雪约占 68.7%，地下水约占 30.1%，湖泊河流等仅约 1.2%（教学示意）。',
      '可直接利用的淡水不足 1%，必须珍惜与保护。',
      '节水型社会的三大抓手：农业节水灌溉、工业提高重复利用率、家庭一水多用。',
    ],
    question: '为什么说“地球是个水球，却缺水”？',
    answer: '因为地球上的水绝大部分是不能直接利用的海洋咸水；淡水只占约 2.5%，而可直接利用的淡水不足 1%，且分布不均。',
    operation: '读左侧淡水构成环形图；点击三个数字卡里的「详情」热点看说明；完成右侧填空题并点「提交检查」/「重做」；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起翻页提示。',
    transition: '水这么珍贵，是谁在守护它？下一站认识一滴水背后的职业。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 一滴水背后的职业

/** 城市与水 · 四张职业翻转卡 + 职业与日常工作连线配对 */
function buildExt22CareerPage(): Page {
  const p = page('wc-ext22', '一滴水背后的职业', { type: 'gradient', color: '#F4FBFF', color2: '#EAF5FD', angle: 165 });

  const chrome = extChrome('wc-e22', '22 / 30', '翻职业卡、做连线配对 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e22-kicker', '城市与水 / 一滴水背后的职业 · 职业图鉴 · WATER JOBS');
  const title = pageTitle('wc-e22-title', '水滴背后的职业：谁在守护每一滴水？');
  const sub = pageSub('wc-e22-sub', '翻看左侧四张职业卡，再到右侧把职业和他们的日常工作连起来。', C.body, 1400);

  // 左上：四张职业翻转卡 2 × 2
  const careerSpecs = [
    {
      id: 'wc-e22-flip-hydrology',
      name: '翻转卡 · 水文监测员',
      frontTitle: '水文监测员',
      frontBody: '江河湖库边的“水情记录员”\n点击翻面看工作日常。',
      backTitle: '水文监测员 · 日常',
      backBody: '观测水位、流量、流速与水质，记录并上报水情数据，为防汛抗旱提供第一手资料。',
      frontBg: '#E6F7FF',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-e22-flip-forecast',
      name: '翻转卡 · 气象预报员',
      frontTitle: '气象预报员',
      frontBody: '看云识天的“天气翻译官”\n点击翻面看工作日常。',
      backTitle: '气象预报员 · 日常',
      backBody: '分析卫星云图、雷达回波与数值预报，发布降水、暴雨与台风预警信息。',
      frontBg: '#FFF9E8',
      frontAccent: C.sunDeep,
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
    {
      id: 'wc-e22-flip-engineer',
      name: '翻转卡 · 水利工程师',
      frontTitle: '水利工程师',
      frontBody: '设计水库大坝的“水工建筑师”\n点击翻面看工作日常。',
      backTitle: '水利工程师 · 日常',
      backBody: '设计水库、大坝、堤防与泵站，制定防洪调度和供水方案，让水“该留留、该放放”。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-e22-flip-volunteer',
      name: '翻转卡 · 环保志愿者',
      frontTitle: '环保志愿者',
      frontBody: '巡河护河的“水源守护者”\n点击翻面看工作日常。',
      backTitle: '环保志愿者 · 日常',
      backBody: '巡河护河、清理河道垃圾、宣传节水与水源保护，带动更多人加入护水行动。',
      frontBg: '#EEF6FF',
      frontAccent: '#4A8FA8',
      backBg: '#0A4D68',
      backAccent: C.sun,
    },
  ];
  const careerCards = careerSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 120 + (index % 2) * 380,
      y: 230 + Math.floor(index / 2) * 240,
      width: 360,
      height: 228,
      radius: 24,
      titleSize: 22,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  // 左下：从源头到水龙头流程条
  const strip = group(
    [
      cardBg('职业接力条底板', 0, 0, 740, 158, { radius: 24 }),
      t({ x: 20, y: 12, width: 420, height: 32, text: '从源头到水龙头：一场接力', style: { fontSize: 19, fontWeight: 800, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 20, y: 48, width: 700, height: 42, text: '监测 → 预报 → 调度 → 供水 → 护河', style: { fontSize: 26, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 20, y: 100, width: 700, height: 40, text: '每一滴自来水背后，都有一群人在接力守护。', style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-e22-strip', name: '职业接力条', x: 120, y: 716, width: 740, height: 158 },
  );

  // 右侧：职业与日常工作连线配对
  const matchNode = matching({
    id: 'wc-e22-match',
    name: '职业与日常工作连线配对',
    x: 900,
    y: 230,
    width: 900,
    height: 620,
    prompt: '连线配对：把职业和他们的日常工作连起来',
    leftTitle: '职业',
    rightTitle: '日常工作',
    pairs: [
      { id: 'wc-e22-pair-1', left: '水文监测员', right: '观测水位、流量与水质，记录水情数据' },
      { id: 'wc-e22-pair-2', left: '气象预报员', right: '分析卫星云图与雷达，预报降水和暴雨' },
      { id: 'wc-e22-pair-3', left: '水利工程师', right: '设计水库大坝与堤防，调度防洪与供水' },
      { id: 'wc-e22-pair-4', left: '环保志愿者', right: '巡河护河，宣传节水与保护水源' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ext22_match',
    explanation: '水文监测员记录水情、气象预报员预报降水、水利工程师设计调度、环保志愿者巡河护河，他们共同守护每一滴水。',
    correctText: '水滴连线无误！每份职业都在守护水。',
    wrongText: '还有连错的：想一想这份工作最核心的任务是什么。',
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

  add(
    p,
    kicker,
    title,
    sub,
    ...careerCards,
    strip,
    matchNode,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext21')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext23')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e22-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  careerCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 680 });
  });
  animate(strip, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 540 });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '先翻看左侧四张职业卡：水文监测员在江河湖库观测水位、流量与水质；气象预报员分析卫星云图和雷达回波，预报降水与暴雨；水利工程师设计水库大坝、堤防与泵站，制定调度方案；环保志愿者巡河护河、宣传节水与水源保护。再看右侧的连线配对，把职业和他们的日常工作连起来。最后读一读左下角的“接力条”：监测 → 预报 → 调度 → 供水 → 护河，每一滴自来水背后都有一群人在守护。',
    goal: '了解与水相关的几种职业及其日常工作，体会水资源管理需要多岗位协作，激发职业兴趣与责任意识。',
    points: [
      '水文监测员：观测水位、流量与水质，记录并上报水情数据。',
      '气象预报员：分析云图与雷达，发布降水、暴雨与台风预警。',
      '水利工程师：设计水库、大坝、堤防与泵站，制定防洪调度方案。',
      '环保志愿者：巡河护河、清理垃圾，宣传节水与水源保护。',
    ],
    question: '如果将来你想从事与水有关的职业，你最想做什么？需要哪些本领？',
    answer: '答案开放。例如想做水文监测员，需要掌握观测仪器使用、数据记录与分析能力，还要能吃苦、常年在野外工作。',
    operation: '点击四张职业卡翻面查看工作日常；在右侧先点职业再点日常工作完成连线并点「检查」；按 F 全屏、按 1 返回上一页、按 2 进入下一章节页；点击空白处收起翻页提示。',
    transition: '城市与水这一关（含职业图鉴）到这里结束。接下来是最后一关：跨学科挑战！',
  });
  return p;
}

// ---------------------------------------------------------------- 23 跨学科挑战（章节 06）

/** 章节 06 入口：学科地图 + 四张关卡入口 + 本关目标 */
function buildExt23ChapterPage(): Page {
  const p = page('wc-ext23', '跨学科挑战', { type: 'gradient', color: '#FFFDF6', color2: '#EAF8F4', angle: 150 });

  const chrome = extChrome('wc-e23', '23 / 30', '点击任务卡直接进入关卡 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e23-kicker', '章节 06 / 跨学科挑战 · 综合运用 · CROSS-DISCIPLINE');
  const title = pageTitle('wc-e23-title', '第六站 · 跨学科挑战', C.ink, 1240, 78);
  const sub = t({
    id: 'wc-e23-sub',
    name: '章节导语',
    x: 120,
    y: 196,
    width: 1300,
    height: 46,
    text: '把语文、数学、信息科技与道德思辨装进同一个“水”字里。',
    style: { fontSize: 26, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const glow = shape('ellipse', {
    name: '章节序号背景柔光',
    x: 1200,
    y: 140,
    width: 600,
    height: 340,
    fill: { type: 'linear', color: '#FFF3D6', color2: '#DDF3FB', angle: 140, opacity: 0.7 },
  });
  const bigNum = t({
    id: 'wc-e23-bignum',
    name: '章节大号序号 06',
    x: 1320,
    y: 148,
    width: 440,
    height: 240,
    text: '06',
    style: { fontSize: 210, fontWeight: 900, color: '#B9DDEF', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const cloud = group(
    [
      shape('ellipse', { name: '云朵底部', x: 0, y: 40, width: 180, height: 48, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
      shape('ellipse', { name: '云朵中峰', x: 46, y: 0, width: 88, height: 72, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.96 } }),
      shape('ellipse', { name: '云朵侧峰', x: 110, y: 20, width: 60, height: 52, fill: { type: 'solid', color: '#FFFFFF', opacity: 0.94 } }),
    ],
    { id: 'wc-e23-cloud', name: '插画 · 云朵', x: 1460, y: 110, width: 180, height: 88 },
  );

  const missions = [
    { id: 'wc-e23-go-24', label: '① 诗词里的水', icon: 'book', target: 'wc-ext24', bg: '#E6F7FF', hover: '#D2F0FF', ink: C.deep, border: '#A9DCEC' },
    { id: 'wc-e23-go-25', label: '② 一年省多少水', icon: 'chartBar', target: 'wc-ext25', bg: '#FFF3D6', hover: '#FFE9B0', ink: C.sunInk, border: '#F2C14E' },
    { id: 'wc-e23-go-26', label: '③ 水质监测程序', icon: 'cpu', target: 'wc-ext26', bg: C.mintPale, hover: '#C4F1E2', ink: C.mintDark, border: '#7EE0C3' },
    { id: 'wc-e23-go-27', label: '④ 建坝辩论', icon: 'message', target: 'wc-ext27', bg: '#EEF6FF', hover: '#DDECFF', ink: '#1F5F9E', border: '#A9C8EC' },
  ];
  const missionBtns = missions.map((mission, index) => {
    const button = btn({
      id: mission.id,
      name: `学科关卡入口 · ${mission.label}`,
      x: 120 + (index % 2) * 425,
      y: 322 + Math.floor(index / 2) * 126,
      width: 405,
      height: 100,
      label: mission.label,
      icon: mission.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: mission.bg,
        hoverBackground: mission.hover,
        textColor: mission.ink,
        fontSize: 25,
        fontWeight: 800,
        radius: 28,
        borderColor: mission.border,
        borderWidth: 2,
        paddingX: 22,
      },
    });
    interact(button, 'click', [act.goto(mission.target)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });

  const goalCard = group(
    [
      cardBg('本关目标底板', 0, 0, 830, 250, { radius: 28 }),
      icon({ name: '目标图标', x: 24, y: 22, width: 56, height: 56, icon: 'flag', color: C.sunDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFF3D6' }, radius: 18 }),
      t({ x: 100, y: 18, width: 420, height: 44, text: '本关目标', style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 100, y: 64, width: 520, height: 30, text: '四关挑战 + 水足迹侦探 + 结课地图', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 112, width: 780, height: 42, text: '① 能从古诗句中辨认出对应的水循环环节', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 158, width: 780, height: 42, text: '② 会用水量数据做乘除计算与单位换算', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
      t({ x: 28, y: 204, width: 780, height: 42, text: '③ 能读懂条件判断程序，并理性权衡工程利弊', style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-e23-goal', name: '本关目标卡', x: 120, y: 590, width: 830, height: 250 },
  );

  // 右侧：跨学科地图卡
  const mapRows = [
    { icon: 'book', subject: '语文 · 诗词意象', question: '古人笔下的水是什么形态与环节？' },
    { icon: 'chartBar', subject: '数学 · 数据换算', question: '一个家庭一年能省多少吨水？' },
    { icon: 'cpu', subject: '信息科技 · 条件判断', question: '溶解氧多少算水质良好？' },
    { icon: 'message', subject: '道德与法治 · 综合决策', question: '建坝该怎样权衡利与弊？' },
  ];
  const mapChildren: SceneNode[] = [
    cardBg('跨学科地图底板', 0, 0, 780, 380, { radius: 28 }),
    icon({ name: '跨学科地图图标', x: 24, y: 20, width: 52, height: 52, icon: 'grid', color: C.deep, strokeWidth: 2.1, background: { type: 'solid', color: C.skyPale }, radius: 16 }),
    t({ x: 92, y: 22, width: 420, height: 44, text: '跨学科地图', style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
  ];
  mapRows.forEach((row, index) => {
    const rowY = 88 + index * 64;
    mapChildren.push(
      icon({ name: `${row.subject}图标`, x: 26, y: rowY + 4, width: 36, height: 36, icon: row.icon, color: '#0E7FA8', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FB' }, radius: 12 }),
      t({ x: 76, y: rowY, width: 250, height: 44, text: row.subject, style: { fontSize: 20, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 330, y: rowY, width: 430, height: 44, text: row.question, style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    );
  });
  mapChildren.push(
    t({ x: 26, y: 344, width: 730, height: 28, text: '完成四关可获得「跨学科小达人」印章，再去水足迹侦探与结课地图收尾。', style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false } }),
  );
  const mapCard = group(mapChildren, { id: 'wc-e23-map', name: '跨学科地图卡', x: 1000, y: 300, width: 780, height: 380 });

  const tipSpot = hotspot({
    id: 'wc-e23-spot',
    name: '热点 · 闯关提示',
    x: 1024,
    y: 720,
    width: 52,
    height: 52,
    label: '闯关提示',
    tip: '四关都是“用知识解决问题”：先自己思考，再点开答案；答错可以重来，别急着看提示。',
    color: C.sun,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  clickPop(tipSpot);

  const coursePill = pillText('wc-e23-course', '课时提示', 1000, 806, 780, 54, '全程共 30 页 · 76 分钟 · 挑战四关 + 水足迹 + 地图', { fill: C.deep, color: C.onDark, fontSize: 21, weight: 700 });

  add(
    p,
    glow,
    bigNum,
    cloud,
    kicker,
    title,
    sub,
    ...missionBtns,
    goalCard,
    mapCard,
    tipSpot,
    coursePill,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext24')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext25')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e23-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(glow, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(bigNum, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  missionBtns.forEach((button, index) => {
    animate(button, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 140 : 70, duration: 520 });
  });
  animate(goalCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(mapCard, 'slideInRight', { startMode: 'delay', delay: 640, duration: 560 });
  animate(tipSpot, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(coursePill, 'fadeIn', { startMode: 'delay', delay: 840, duration: 420 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });
  startLoop(cloud, 'float-x', 900, 5200);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到最后一关——跨学科挑战。右边这张“跨学科地图”告诉我们水可以和哪些学科连起来：语文用诗句描写水的形态与环节；数学用水量数据做乘除和单位换算；信息科技用条件判断程序监测水质；道德与法治则要权衡建坝的利与弊。本关有四张任务卡：诗词里的水、一年省多少水、水质监测程序、建坝辩论；之后还有水足迹侦探和结课地图两页。点「闯关提示」可以看到每关的通用玩法。',
    goal: '意识到水循环知识可以跨学科运用：用语文表达、用数学计算、用编程判断、用理性思辨做决策。',
    points: [
      '同一个“水”主题，可以从语文、数学、信息科技、道德与法治多个角度探究。',
      '四关都要“先思考、再验证”，并允许反复尝试。',
      '水足迹与水循环一起，把课本知识和日常生活连起来。',
      '结课地图会帮助你回顾整节课的收获。',
    ],
    question: '除了地图上的四门学科，你觉得水还可以和哪些学科结合？',
    answer: '例如美术（画水循环插画）、音乐（雨声与水的节奏）、体育（防溺水与游泳安全）、劳动（节水小制作）等。',
    operation: '点击四张学科任务卡进入对应关卡；点击「闯关提示」热点查看玩法；按 F 全屏、按 1 进入第一关、按 2 进入第二关；点击空白处收起翻页提示。',
    transition: '先从最“文艺”的一关开始：古人的诗句里，藏着哪些水循环环节？',
  });
  return p;
}

// ---------------------------------------------------------------- 24 诗词里的水

/** 跨学科 · 三张诗词翻转卡 + 诗句与水循环环节连线配对 + 别称提示 */
function buildExt24PoemPage(): Page {
  const p = page('wc-ext24', '诗词里的水', { type: 'gradient', color: '#FFFDF6', color2: '#F2FAFF', angle: 160 });

  const chrome = extChrome('wc-e24', '24 / 30', '翻诗词卡、做连线配对 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e24-kicker', '跨学科挑战 / 诗词里的水 · 语文 × 地理 · POETRY & WATER', '#0E7FA8');
  const title = pageTitle('wc-e24-title', '诗词里的水：古人的句子藏着水循环');
  const sub = pageSub('wc-e24-sub', '翻看左侧三张诗词卡，再到右侧把诗句与它描写的“水的形态或环节”连起来。', C.body, 1520);

  // 左侧：三张诗词翻转卡
  const poemSpecs = [
    {
      id: 'wc-e24-flip-river',
      name: '翻转卡 · 黄河之水天上来',
      frontTitle: '黄河之水天上来',
      frontBody: '李白《将进酒》：“奔流到海不复回”。\n这句诗写的哪种水循环环节？',
      backTitle: '答案 · 地表径流',
      backBody: '河水沿地表由高处奔向大海，\n属于地表径流。',
      frontBg: '#E6F4FB',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-e24-flip-rain',
      name: '翻转卡 · 好雨知时节',
      frontTitle: '好雨知时节',
      frontBody: '杜甫《春夜喜雨》：“当春乃发生”。\n这场春雨对应哪个环节？',
      backTitle: '答案 · 降水',
      backBody: '暖湿气流遇冷凝结成云，\n以雨的形式回到地面。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-e24-flip-dew',
      name: '翻转卡 · 露从今夜白',
      frontTitle: '露从今夜白',
      frontBody: '杜甫《月夜忆舍弟》：“露从今夜白”。\n草叶上的露水怎样形成？',
      backTitle: '答案 · 凝结（露）',
      backBody: '夜间水汽遇冷凝结成小水滴，\n附着在草叶上就是露。',
      frontBg: '#FFF9E8',
      frontAccent: C.sunDeep,
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
  ];
  const poemCards = poemSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 120,
      y: 230 + index * 204,
      width: 480,
      height: 190,
      radius: 24,
      titleSize: 21,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  // 右侧：诗句与水循环环节连线配对
  const matchNode = matching({
    id: 'wc-e24-match',
    name: '诗句与水循环环节连线配对',
    x: 660,
    y: 230,
    width: 1140,
    height: 600,
    prompt: '连线配对：把诗句与它描写的“水的形态或环节”连起来',
    leftTitle: '诗句',
    rightTitle: '水的形态或环节',
    pairs: [
      { id: 'wc-e24-pair-1', left: '黄河之水天上来，奔流到海不复回', right: '地表径流' },
      { id: 'wc-e24-pair-2', left: '好雨知时节，当春乃发生', right: '降水' },
      { id: 'wc-e24-pair-3', left: '露从今夜白，月是故乡明', right: '凝结（露）' },
      { id: 'wc-e24-pair-4', left: '忽如一夜春风来，千树万树梨花开', right: '固态降水（雪）' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ext24_match',
    explanation: '“奔流到海”是地表径流；“好雨”是降水；露是水汽凝结成的小水滴；梨花喻雪，是固态降水。',
    correctText: '水滴连线无误！古人的诗句里，藏着水循环的各个环节。',
    wrongText: '还有连错的：想一想诗句写的是水在“流”“落”“凝”还是“冻”？',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: '#FFF6DF',
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      accent: '#C98A12',
      fontSize: 19,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 左下：水的别称提示按钮与提示条
  const hintBtn = btn({
    id: 'wc-e24-hint-btn',
    name: '水的别称按钮',
    x: 120,
    y: 846,
    width: 230,
    height: 52,
    label: '水的别称',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19 },
  });
  wireTipButton(hintBtn, 'wc-e24-tip');
  interact(hintBtn, 'click', [act.show('wc-e24-sparkles', 'none')]);
  const tipNode = tipPill('wc-e24-tip', '水的别称提示', 366, 850, 1020, 46, '古人对水有很多称呼：雨、雪、露、霜、雾、江、河、海——每一种都对应水的不同形态或循环环节。', 18);
  const sparkles = burstEffect('wc-e24-sparkles', 'sparkles', [C.sun, C.mint, C.sky, C.coral], 36);

  add(
    p,
    kicker,
    title,
    sub,
    ...poemCards,
    matchNode,
    hintBtn,
    tipNode,
    sparkles,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext23')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext25')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e24-navtip', 'fade'), act.hide('wc-e24-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  poemCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 680 });
  });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '语文课上的水，和地理课上的水在这里相遇。先翻看左侧三张诗词卡：“黄河之水天上来，奔流到海不复回”写的是河水自西向东奔流入海，属于地表径流；“好雨知时节，当春乃发生”写春雨从天而降，是降水；“露从今夜白”写草叶上的露水，是水汽遇冷凝结成的小水滴。再到右侧把四句诗与对应的水循环环节连起来，注意“忽如一夜春风来，千树万树梨花开”用梨花比喻白雪，属于固态降水。最后点「水的别称」查看古人对水的称呼（同时会播放星星特效），双击按钮可以播放提示音。',
    goal: '从古诗词意象中辨认水的形态与水循环环节，体会语文与地理的融合。',
    points: [
      '“黄河之水天上来，奔流到海不复回”描写的是地表径流。',
      '“好雨知时节，当春乃发生”描写的是降水。',
      '露是夜间水汽遇冷凝结成的小水滴，属于凝结现象。',
      '“千树万树梨花开”以梨花喻雪，写的是固态降水。',
    ],
    question: '“忽如一夜春风来，千树万树梨花开”描写的是什么？属于水循环的哪个环节？',
    answer: '描写的是白雪挂满枝头，属于固态降水（雪），是水汽直接凝华或水滴凝固形成的。',
    operation: '点击三张诗词卡翻面；在右侧先点诗句再点对应环节完成连线并点「检查」；点击「水的别称」显示或收起提示条；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起提示。',
    transition: '诗词里的水靠想象，数学里的水要靠计算。下一关算一算：一个家庭一年能省多少水？',
  });
  return p;
}

// ---------------------------------------------------------------- 25 数学眼里的节水

/** 跨学科 · 节水应用题 + 算式填空 + 程序代码块 + 预测验证 */
function buildExt25MathPage(): Page {
  const p = page('wc-ext25', '算一算节水', { type: 'gradient', color: '#FFFDF6', color2: '#EBF8FF', angle: 150 });

  const chrome = extChrome('wc-e25', '25 / 30', '先列式估算再填一填、猜一猜 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e25-kicker', '跨学科挑战 / 数学眼里的节水 · 数学 × 科学 · MATH & WATER', C.sunDeep);
  const title = pageTitle('wc-e25-title', '算一算：一个家庭一年能省多少水？');
  const sub = pageSub('wc-e25-sub', '先列式估算，再完成左侧填空，最后猜一猜右侧程序的输出结果。', C.body, 1500);

  // 左上：题目情境卡
  const sceneCard = group(
    [
      cardBg('题目卡底板', 0, 0, 820, 170, { radius: 26 }),
      icon({ name: '题目卡图标', x: 20, y: 16, width: 48, height: 48, icon: 'edit', color: C.sunInk, strokeWidth: 2.1, background: { type: 'solid', color: '#FFF3D6' }, radius: 14 }),
      t({ x: 82, y: 16, width: 600, height: 40, text: '题目 · 节水小账本', style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 24, y: 68, width: 776, height: 92, text: '小明家有 4 口人，每人每天节约用水 15 L。\n一年按 365 天计算，这个家庭一年能节约多少升水？合多少吨水？', style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { id: 'wc-e25-scene', name: '题目卡 · 节水小账本', x: 120, y: 230, width: 820, height: 170 },
  );

  // 左下：算式填空
  const fillNode = fillBlank({
    id: 'wc-e25-fill',
    name: '节水算式填空',
    x: 120,
    y: 416,
    width: 820,
    height: 444,
    prefix: '算式填空',
    question: '按“先算一天、再算一年、再换算成吨”的顺序填空：',
    blanks: [
      { id: 'wc-e25-blank-1', label: '① 4 人一天节约：4 × 15 = ______ L', placeholder: '填数字', answers: ['60'], width: 170 },
      { id: 'wc-e25-blank-2', label: '② 一年（365 天）节约：60 × 365 = ______ L', placeholder: '填数字', answers: ['21900', '21,900'], width: 190 },
      { id: 'wc-e25-blank-3', label: '③ 换算成吨：21900 ÷ 1000 = ______ 吨', placeholder: '填小数', answers: ['21.9'], width: 170 },
    ],
    explanation: '4 × 15 = 60（L/天）；60 × 365 = 21900（L/年）；21900 ÷ 1000 = 21.9（吨）。',
    correctText: '算对了！一个 4 口之家一年能节水约 21.9 吨。',
    wrongText: '再检查一下：先算 4 人一天，再乘 365，最后除以 1000。',
    variableName: 'ext25_fill',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#F1FAFD',
      inputBorder: '#A9DCEC',
      focusColor: C.sunDeep,
      accent: C.sunDeep,
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 19,
      questionSize: 23,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右上：程序代码块
  const codeNode = codeBlock({
    id: 'wc-e25-code',
    name: '节水计算程序代码块',
    x: 980,
    y: 230,
    width: 820,
    height: 300,
    language: 'javascript',
    filename: 'save_water.js',
    code: [
      'const people = 4;        // 4 口人',
      'const savePerDay = 15;   // 每人每天节水 15 L',
      'const days = 365;        // 一年 365 天',
      'const total = people * savePerDay * days;',
      'console.log(total);      // 输出多少？',
      '// 1 吨 = 1000 L，合多少吨？',
    ].join('\n'),
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [4, 5],
    style: {
      background: '#07364A',
      headerBg: '#0B4C66',
      headerColor: '#BFE9F5',
      textColor: '#EAF7FC',
      lineNumberColor: '#5F8EA3',
      accent: C.sun,
      fontSize: 17,
      lineHeight: 1.55,
      radius: 20,
      padding: 20,
    },
    shadow: cardShadow,
  });

  // 右下：预测验证卡
  const guessButtons: { id: string; label: string; value: string; x: number }[] = [
    { id: 'wc-e25-opt-a', label: '21900', value: '21900', x: 24 },
    { id: 'wc-e25-opt-b', label: '60', value: '60', x: 282 },
    { id: 'wc-e25-opt-c', label: '2190', value: '2190', x: 540 },
  ];
  const guessNodes = guessButtons.map((spec) => {
    const button = btn({
      id: spec.id,
      name: `预测选项 ${spec.label}`,
      x: spec.x,
      y: 94,
      width: 244,
      height: 56,
      label: spec.label,
      hoverEffect: 'lift',
      style: {
        background: '#F1FAFD',
        hoverBackground: '#DDF3FB',
        textColor: C.deep,
        fontSize: 24,
        fontWeight: 800,
        radius: 20,
        borderColor: '#A9DCEC',
        borderWidth: 2,
        paddingX: 16,
      },
    });
    interact(button, 'click', [act.setVar('ext25_guess', spec.value), act.audio('wc-asset-chime', false)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });
  const guessStatus = t({
    id: 'wc-e25-status',
    name: '预测状态',
    x: 24,
    y: 162,
    width: 772,
    height: 36,
    text: '你的预测：{{ext25_guess|还没选，点一个数字试试}}',
    style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkBtn = btn({
    id: 'wc-e25-check',
    name: '验证预测按钮',
    x: 24,
    y: 212,
    width: 230,
    height: 56,
    label: '验证预测',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 21, radius: 28 },
  });
  interact(checkBtn, 'click', [
    act.branch(
      when('ext25_guess', 'eq', '21900'),
      [act.show('wc-e25-confetti', 'none'), act.audio('wc-asset-success', false)],
      [act.audio('wc-asset-chime', false)],
    ),
  ]);
  clickPop(checkBtn);
  bindPress(checkBtn, pressClip(checkBtn));
  const guessNote = t({
    id: 'wc-e25-guess-note',
    name: '验证提示',
    x: 272,
    y: 222,
    width: 524,
    height: 36,
    text: '选错可以重选，再点「验证预测」看结果。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const resultText = t({
    id: 'wc-e25-result',
    name: '预测验证结果',
    x: 24,
    y: 282,
    width: 772,
    height: 52,
    text: `{{ext25_guess == '21900' ? '预测正确：21900 L，也就是 21.9 吨！' : ext25_guess == '60' ? '60 L 只是一天的节水量，还要再乘 365 天哦。' : ext25_guess == '2190' ? '还差 10 倍：60 × 365 = 21900，不是 2190。' : '先在左边选一个预测，再点「验证预测」。'}}`,
    padding: 10,
    radius: 16,
    background: { type: 'solid', color: '#F1FAFD' },
    style: { fontSize: 19, fontWeight: 700, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const predictCard = group(
    [
      cardBg('预测卡底板', 0, 0, 820, 350, { radius: 26 }),
      t({ x: 24, y: 14, width: 760, height: 38, text: '先猜一猜：这段程序会输出什么？', style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 24, y: 54, width: 760, height: 30, text: '点一个预测数字，再点「验证预测」。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...guessNodes,
      guessStatus,
      checkBtn,
      guessNote,
      resultText,
    ],
    { id: 'wc-e25-predict', name: '预测验证卡', x: 980, y: 546, width: 820, height: 350 },
  );
  const confetti = burstEffect('wc-e25-confetti', 'confetti', [C.sun, C.mint, C.sky, C.coral], 40);

  add(
    p,
    kicker,
    title,
    sub,
    sceneCard,
    fillNode,
    codeNode,
    predictCard,
    confetti,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext24')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext26')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e25-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(sceneCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(fillNode, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(codeNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(predictCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关用数学看节水。题目：小明家有 4 口人，每人每天节约用水 15 L，一年按 365 天计算，一共能节约多少升水？合多少吨？先独立列式，再填写左边的算式填空：4 × 15 = 60（L/天），60 × 365 = 21900（L/年），21900 ÷ 1000 = 21.9（吨）。右边是一段程序：const people = 4; const savePerDay = 15; const days = 365; const total = people * savePerDay * days; console.log(total); 先猜一猜程序会输出什么（21900、60 还是 2190），再点「验证预测」。选对会播放彩带特效和答对音效；选错可以重选后再验证。',
    goal: '用乘法与除法解决真实节水问题，理解“先算一天、再算一年、再换算吨”的解题顺序，并读懂简单程序的运算结果。',
    points: [
      '4 × 15 = 60（L）：4 口人一天节约的水量。',
      '60 × 365 = 21900（L）：4 口人一年节约的水量。',
      '1 吨 = 1000 L，21900 ÷ 1000 = 21.9（吨）。',
      '程序按顺序计算 people * savePerDay * days，输出 21900。',
    ],
    question: '如果每人每天节约 10 L，4 口之家一年能节约多少吨水？',
    answer: '4 × 10 × 365 = 14600（L），14600 ÷ 1000 = 14.6（吨）。',
    operation: '完成左侧算式填空并点「提交检查」；点右侧三个预测数字之一再点「验证预测」看结果与彩带；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起提示。',
    transition: '算完水账，再去看看电脑怎样帮我们判断水质。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 水质监测小程序

/** 跨学科 · Python 条件判断代码块 + 读程序选择题 + 溶解氧滑块与运行判断 */
function buildExt26CodePage(): Page {
  const p = page('wc-ext26', '水质监测小程序', { type: 'gradient', color: '#F2FBFF', color2: '#E4F7F1', angle: 160 });

  const chrome = extChrome('wc-e26', '26 / 30', '读程序、做选择题、拖动滑块运行判断 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e26-kicker', '跨学科挑战 / 水质监测小程序 · 信息科技 × 科学 · CODE & WATER');
  const title = pageTitle('wc-e26-title', '水质监测小程序：条件判断给水“打分”');
  const sub = pageSub('wc-e26-sub', '读一读左边的程序，完成右边的选择题，再拖动溶解氧滑块，运行程序看输出。', C.body, 1520);

  // 左上：Python 代码块
  const codeNode = codeBlock({
    id: 'wc-e26-code',
    name: '水质判断 Python 代码块',
    x: 120,
    y: 230,
    width: 860,
    height: 380,
    language: 'python',
    filename: 'water_quality.py',
    code: [
      'def water_state(do):',
      '    if do >= 6:',
      '        return "水质良好"',
      '    elif do >= 4:',
      '        return "需要关注"',
      '    else:',
      '        return "水质较差"',
      '',
      'print(water_state(3))',
    ].join('\n'),
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 9],
    style: {
      background: '#07364A',
      headerBg: '#0B4C66',
      headerColor: '#BFE9F5',
      textColor: '#EAF7FC',
      lineNumberColor: '#5F8EA3',
      accent: C.sun,
      fontSize: 17,
      lineHeight: 1.5,
      radius: 20,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const noteText = t({
    id: 'wc-e26-note',
    name: '程序读法提示',
    x: 120,
    y: 624,
    width: 860,
    height: 62,
    text: '读程序：do 表示“溶解氧”（mg/L）。do ≥ 6 返回“水质良好”，4 ≤ do < 6 返回“需要关注”，do < 4 返回“水质较差”；print 会把返回值显示出来。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });

  // 左下：溶解氧小知识卡
  const knowCard = group(
    [
      cardBg('溶解氧小知识底板', 0, 0, 860, 158, { radius: 24, shadow: softShadow }),
      icon({ name: '溶解氧图标', x: 20, y: 20, width: 44, height: 44, icon: 'leaf', color: C.mintDark, strokeWidth: 2.1, background: { type: 'solid', color: C.mintPale }, radius: 12 }),
      t({ x: 76, y: 18, width: 500, height: 36, text: '小知识 · 溶解氧（DO）', style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 20, y: 72, width: 820, height: 76, text: '溶解氧是溶解在水中的氧气，单位 mg/L。\n鱼类一般需要 ≥ 5 mg/L；数值越低，水体越容易缺氧发臭，水质越差。', style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'wc-e26-know', name: '溶解氧小知识卡', x: 120, y: 702, width: 860, height: 158 },
  );

  // 右上：读程序选择题
  const quizNode = quiz({
    id: 'wc-e26-quiz',
    name: '读程序输出选择题',
    x: 1020,
    y: 230,
    width: 780,
    height: 470,
    prefix: '读程序 · 单选题',
    question: '程序 print(water_state(3)) 会输出什么？',
    options: [
      { id: 'wc-e26-opt-a', text: '水质良好', correct: false },
      { id: 'wc-e26-opt-b', text: '需要关注', correct: false },
      { id: 'wc-e26-opt-c', text: '水质较差', correct: true },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext26_quiz',
    explanation: 'do = 3，小于 4，前两个条件都不成立，程序走 else 分支，返回「水质较差」。',
    correctText: '答对了！3 < 4，程序走 else 分支，输出“水质较差”。',
    wrongText: '再对照条件：3 ≥ 6 吗？3 ≥ 4 吗？都不成立，会走哪个分支？',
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
      questionSize: 27,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：滑块与运行判断
  const doSlider = slider({
    id: 'wc-e26-slider',
    name: '溶解氧滑块',
    x: 20,
    y: 46,
    width: 450,
    height: 76,
    label: '溶解氧 do',
    min: 2,
    max: 10,
    step: 1,
    value: 3,
    unit: 'mg/L',
    decimals: 0,
    showValue: true,
    variableName: 'ext26_do',
    syncFromVariable: true,
    trackColor: '#D8EEF6',
    fillColor: '#1F86D6',
    thumbColor: C.sun,
    textColor: C.ink,
    fontSize: 20,
  });
  const runBtn = btn({
    id: 'wc-e26-run',
    name: '运行判断按钮',
    x: 490,
    y: 54,
    width: 260,
    height: 60,
    label: '运行判断',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 22, radius: 30 },
  });
  interact(runBtn, 'click', [
    act.branch(
      when('ext26_do', 'gte', '6'),
      [
        act.setVar('ext26_result', '水质良好（do ≥ 6）'),
        act.show('wc-e26-sparkles', 'none'),
        act.audio('wc-asset-success', false),
      ],
      [
        act.branch(
          when('ext26_do', 'gte', '4'),
          [act.setVar('ext26_result', '需要关注（4 ≤ do < 6）'), act.audio('wc-asset-chime', false)],
          [act.setVar('ext26_result', '水质较差（do < 4）'), act.audio('wc-asset-chime', false)],
        ),
      ],
    ),
  ]);
  clickPop(runBtn);
  bindPress(runBtn, pressClip(runBtn));
  const resultText = t({
    id: 'wc-e26-result-text',
    name: '程序运行结果',
    x: 20,
    y: 132,
    width: 740,
    height: 40,
    text: '程序输出：{{ext26_result|点击「运行判断」，看看程序会输出什么}}',
    style: { fontSize: 19, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const runCard = group(
    [
      cardBg('运行判断卡底板', 0, 0, 780, 186, { radius: 24 }),
      t({ x: 20, y: 10, width: 740, height: 34, text: '动手试：调一调溶解氧，再点「运行判断」', style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      doSlider,
      runBtn,
      resultText,
    ],
    { id: 'wc-e26-run-card', name: '滑块运行判断卡', x: 1020, y: 716, width: 780, height: 186 },
  );
  const sparkles = burstEffect('wc-e26-sparkles', 'sparkles', [C.mint, C.sky, C.sun], 36);

  add(
    p,
    kicker,
    title,
    sub,
    codeNode,
    noteText,
    knowCard,
    quizNode,
    runCard,
    sparkles,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext25')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext27')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e26-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(codeNode, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(noteText, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(knowCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(runCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一关体验信息科技怎样监测水质。左边程序定义了一个函数 water_state(do)：do 是溶解氧，如果 do ≥ 6 返回“水质良好”，elif do ≥ 4 返回“需要关注”，否则返回“水质较差”。程序最后 print(water_state(3))，请先做右边的单选题猜一猜会输出什么——因为 3 小于 4，走 else 分支，输出“水质较差”。接着拖动下方滑块改变溶解氧（2 到 10 mg/L），再点「运行判断」，看程序输出会怎样变化；do ≥ 6 时还会播放星光特效和答对音效。',
    goal: '读懂含 if/elif/else 的条件判断程序，理解阈值判断在水质监测中的应用，并能用滑块验证程序的输出。',
    points: [
      '程序从上到下判断条件：do ≥ 6 为“水质良好”，do ≥ 4 为“需要关注”，其余为“水质较差”。',
      'do = 3 时两个条件都不成立，走 else 分支，输出“水质较差”。',
      '条件判断能按设定阈值自动给出结论，可用于水质、气温、体重等监测场景。',
      '溶解氧是衡量水质的重要指标，鱼类一般需要 ≥ 5 mg/L。',
    ],
    question: '如果测得溶解氧是 5 mg/L，程序会输出什么？为什么？',
    answer: '输出“需要关注”。因为 5 ≥ 6 不成立，5 ≥ 4 成立，程序走 elif 分支。',
    operation: '完成右上选择题并查看解析；拖动「溶解氧 do」滑块后点「运行判断」看输出与星光特效；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起提示。',
    transition: '程序能判断水质，那大型工程该不该建？下一关我们来一场建坝辩论。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 建坝辩论

/** 跨学科 · 正反方观点翻转卡 + 立场选择与结论分支 + 利弊权衡表 */
function buildExt27DecisionPage(): Page {
  const p = page('wc-ext27', '建坝辩论', { type: 'gradient', color: '#FFFDF7', color2: '#EEF8FF', angle: 155 });

  const chrome = extChrome('wc-e27', '27 / 30', '翻观点卡、选立场、看结论 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e27-kicker', '跨学科挑战 / 建坝辩论 · 道德与法治 × 地理 · DEBATE', '#C98A12');
  const title = pageTitle('wc-e27-title', '建坝辩论：大型工程怎样权衡利与弊？');
  const sub = pageSub('wc-e27-sub', '翻看正反方观点卡，选择你的立场并形成结论，再用“权衡表”说明理由。', C.body, 1560);

  // 左侧：正反方观点翻转卡
  const proCard = flip({
    id: 'wc-e27-flip-pro',
    name: '翻转卡 · 正方观点',
    x: 120,
    y: 230,
    width: 540,
    height: 240,
    radius: 24,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '正方 · 支持建坝',
      body: '防洪、发电、航运……\n先想想它带来的好处。',
      background: '#E6F7FF',
      color: C.ink,
      accent: '#1F86D6',
    },
    back: {
      title: '正方理由 · 三大效益',
      body: '① 防洪：拦蓄洪水，削减下游洪峰\n② 发电：清洁水电，输送清洁能源\n③ 航运：改善航道，万吨船队直达重庆',
      background: C.deep,
      color: C.onDark,
      accent: C.sun,
    },
  });
  animate(proCard, 'hoverLift');
  const conCard = flip({
    id: 'wc-e27-flip-con',
    name: '翻转卡 · 反方观点',
    x: 120,
    y: 490,
    width: 540,
    height: 240,
    radius: 24,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '反方 · 谨慎看待',
      body: '生态、移民、文物……\n也想想它付出的代价。',
      background: '#FFF3E8',
      color: C.ink,
      accent: '#D95B3F',
    },
    back: {
      title: '反方理由 · 三重代价',
      body: '① 生态：影响鱼类洄游与下游泥沙\n② 移民：库区百万人口搬迁安置\n③ 文物：部分古迹与景观被淹没',
      background: '#8F3F24',
      color: C.onDark,
      accent: C.sun,
    },
  });
  animate(conCard, 'hoverLift');

  // 左下：三峡工程小档案卡 + 数据热点
  const factSpot = hotspot({
    id: 'wc-e27-spot',
    name: '热点 · 三峡工程数据',
    x: 474,
    y: 14,
    width: 44,
    height: 44,
    label: '数据',
    tip: '三峡工程坝顶高程 185 米，正常蓄水位 175 米，总库容约 393 亿立方米（教学示意数据）；防洪库容约 221.5 亿立方米，可削减下游洪峰。',
    color: '#0E7FA8',
    labelColor: C.ink,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  clickPop(factSpot);
  const factCard = group(
    [
      cardBg('三峡档案底板', 0, 0, 540, 132, { radius: 24, shadow: softShadow }),
      icon({ name: '三峡档案图标', x: 18, y: 14, width: 40, height: 40, icon: 'database', color: '#0E7FA8', strokeWidth: 2.1, background: { type: 'solid', color: '#E3F5FB' }, radius: 12 }),
      t({ x: 70, y: 14, width: 300, height: 38, text: '三峡工程小档案', style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 18, y: 58, width: 420, height: 64, text: '世界规模最大的水电站，位于湖北宜昌；防洪、发电、航运效益显著，也引发生态与文物保护的讨论。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true } }),
      factSpot,
    ],
    { id: 'wc-e27-fact', name: '三峡工程小档案卡', x: 120, y: 764, width: 540, height: 132 },
  );

  // 右上：立场决策卡
  const stanceSpecs = [
    { id: 'wc-e27-stance-a', label: '支持建坝', value: '支持', icon: 'thumbsUp', background: C.deep, hoverBackground: C.deepSoft, borderColor: C.deep },
    { id: 'wc-e27-stance-b', label: '反对建坝', value: '反对', icon: 'warning', background: '#C9653F', hoverBackground: '#D97C58', borderColor: '#C9653F' },
    { id: 'wc-e27-stance-c', label: '综合权衡', value: '综合', icon: 'target', background: C.mintDeep, hoverBackground: C.mintDark, borderColor: C.mintDeep },
  ];
  const stanceButtons = stanceSpecs.map((spec, index) => {
    const button = btn({
      id: spec.id,
      name: `立场按钮 · ${spec.label}`,
      x: 28 + index * 352,
      y: 98,
      width: 330,
      height: 64,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: spec.background,
        hoverBackground: spec.hoverBackground,
        textColor: '#FFFFFF',
        fontSize: 23,
        fontWeight: 800,
        radius: 26,
        borderColor: spec.borderColor,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    interact(button, 'click', [act.setVar('ext27_choice', spec.value), act.audio('wc-asset-chime', false)]);
    clickPop(button);
    bindPress(button, pressClip(button));
    return button;
  });
  const stanceStatus = t({
    id: 'wc-e27-status',
    name: '当前立场状态',
    x: 28,
    y: 176,
    width: 1044,
    height: 38,
    text: '当前立场：{{ext27_choice|还没选择，先点上方一个立场按钮}}',
    style: { fontSize: 22, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const concludeBtn = btn({
    id: 'wc-e27-conclude',
    name: '形成结论按钮',
    x: 28,
    y: 224,
    width: 240,
    height: 56,
    label: '形成结论',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 21, radius: 28 },
  });
  interact(concludeBtn, 'click', [
    act.branch(
      when('ext27_choice', 'falsy'),
      [act.setVar('ext27_result', '请先选择一个立场，再点「形成结论」。')],
      [
        act.branch(
          when('ext27_choice', 'eq', '支持'),
          [act.setVar('ext27_result', '支持建坝：防洪、发电、航运效益显著，但要同步做好生态保护与移民安置。')],
          [
            act.branch(
              when('ext27_choice', 'eq', '反对'),
              [act.setVar('ext27_result', '反对建坝：关注生态、移民与文物代价，提醒我们大型工程必须审慎评估、科学决策。')],
              [act.setVar('ext27_result', '综合权衡：既不因效益忽视代价，也不因代价否定效益，要用科学数据与系统思维做决策。')],
            ),
          ],
        ),
      ],
    ),
    act.toggle('wc-e27-sparkles', 'none'),
    act.audio('wc-asset-chime', false),
  ]);
  clickPop(concludeBtn);
  bindPress(concludeBtn, pressClip(concludeBtn));
  const resultText = t({
    id: 'wc-e27-result',
    name: '立场结论文本',
    x: 28,
    y: 292,
    width: 1044,
    height: 52,
    text: '{{ext27_result|选好立场后点「形成结论」，看看你的决策会带来什么。}}',
    padding: 12,
    radius: 16,
    background: { type: 'solid', color: '#F1FAFD' },
    style: { fontSize: 19, fontWeight: 600, color: C.deep, align: 'left', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const decisionCard = group(
    [
      cardBg('立场决策卡底板', 0, 0, 1100, 360, { radius: 28 }),
      icon({ name: '决策卡图标', x: 24, y: 16, width: 46, height: 46, icon: 'message', color: C.deep, strokeWidth: 2.1, background: { type: 'solid', color: C.skyPale }, radius: 13 }),
      t({ x: 82, y: 14, width: 500, height: 44, text: '亮出你的立场', style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 82, y: 52, width: 960, height: 28, text: '先选一个立场，再点「形成结论」；不同立场会得到不同的结论。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...stanceButtons,
      stanceStatus,
      concludeBtn,
      resultText,
    ],
    { id: 'wc-e27-decision', name: '立场决策卡', x: 700, y: 230, width: 1100, height: 360 },
  );

  // 右下：利弊权衡表
  const weighTable = table({
    id: 'wc-e27-table',
    name: '建坝利弊权衡表',
    x: 700,
    y: 610,
    width: 1100,
    height: 286,
    columns: ['维度', '可能的好处', '可能的代价'],
    rows: [
      ['防洪', '拦蓄洪水，削减下游洪峰', '库区泥沙淤积、水位抬高'],
      ['能源航运', '清洁水电，改善航道条件', '建设成本高，影响鱼类洄游'],
      ['生态社会', '防洪减灾保障安全', '移民安置压力大，部分古迹被淹'],
    ],
    columnWeights: [0.75, 1.55, 1.7],
    style: {
      headerBg: C.deep,
      headerColor: C.sun,
      rowBg: '#FFFFFF',
      altRowBg: '#F1FAFD',
      borderColor: '#D5ECF5',
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 18,
      headerFontSize: 19,
      paddingX: 16,
      rowHeight: 76,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const sparkles = burstEffect('wc-e27-sparkles', 'sparkles', [C.sun, '#FFE7A8', C.mint, C.sky], 36);

  add(
    p,
    kicker,
    title,
    sub,
    proCard,
    conCard,
    factCard,
    decisionCard,
    weighTable,
    sparkles,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext26')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext28')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e27-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(proCard, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 680 });
  animate(conCard, 'card-flip', { startMode: 'withPrev', delay: 80, duration: 680 });
  animate(factCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(decisionCard, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(weighTable, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '大型工程该不该建？以三峡工程为例，先翻看左侧两张观点卡：正方强调防洪、发电、航运三大效益——拦蓄洪水削减下游洪峰、提供清洁水电、改善航道；反方提醒三重代价——影响鱼类洄游和下游泥沙、库区百万人口搬迁、部分古迹被淹没。再在右侧选择你的立场（支持、反对或综合权衡），点击「形成结论」看看这种立场会带来什么结论。最后读一读下方的权衡表，从“防洪、能源航运、生态社会”三个维度说明：重大决策要权衡利与弊，尊重科学、听取多方意见。',
    goal: '通过建坝议题，学会从不同立场收集证据、权衡利弊，形成有理有据的判断。',
    points: [
      '正方观点：防洪、发电、航运效益显著，可削减下游洪峰、提供清洁能源。',
      '反方观点：影响鱼类洄游与泥沙、库区移民安置压力大、部分古迹被淹没。',
      '权衡表从防洪、能源航运、生态社会三个维度比较好处与代价。',
      '重大工程决策要综合权衡、科学论证、广泛听取意见。',
    ],
    question: '如果你是决策者，你会支持建坝吗？请说出两条理由。',
    answer: '答案开放。例如“综合权衡：既看到防洪发电航运的效益，也重视生态、移民和文物保护，要用科学论证来做决策”。',
    operation: '点击两张观点卡翻面；点「数据」热点看三峡工程数据；点击三个立场按钮后点「形成结论」，点击「形成结论」会播放星光特效；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起提示。',
    transition: '大型工程决策要算“大账”，日常生活也要算“小账”。下一关当一回水足迹侦探，看看一件商品藏着多少水。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 水足迹侦探

/** 跨学科 · 四张水足迹翻转卡 + 耗水最少选择题 + 班级省水计算 */
function buildExt28FootprintPage(): Page {
  const p = page('wc-ext28', '水足迹侦探', { type: 'gradient', color: '#F4FBFF', color2: '#E9F8F2', angle: 165 });

  const chrome = extChrome('wc-e28', '28 / 30', '翻水足迹卡、做侦探推理题 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e28-kicker', '跨学科挑战 / 水足迹侦探 · 科学 × 生活 · WATER FOOTPRINT');
  const title = pageTitle('wc-e28-title', '水足迹侦探：一件商品藏着多少水？');
  const sub = pageSub('wc-e28-sub', '翻看左侧四张水足迹卡，再到右侧判断哪种商品耗水最少，并算一算全班省水的账。', C.body, 1560);

  // 左侧：四张水足迹翻转卡 2 × 2
  const footprintSpecs = [
    {
      id: 'wc-e28-flip-tee',
      name: '翻转卡 · 棉 T 恤',
      frontTitle: '棉 T 恤（1 件）',
      frontBody: '从种棉花到纺织印染，\n一件棉 T 恤要用多少水？',
      backTitle: '棉 T 恤 · 约 2700 L',
      backBody: '相当于一个成年人\n约 2 年的饮水量\n（按每天 3 L 计）。',
      frontBg: '#E6F4FB',
      frontAccent: '#1F86D6',
      backBg: C.deep,
      backAccent: C.sun,
    },
    {
      id: 'wc-e28-flip-coffee',
      name: '翻转卡 · 咖啡',
      frontTitle: '咖啡（1 杯）',
      frontBody: '种咖啡豆、加工、冲泡，\n一杯 250 mL 咖啡的用水？',
      backTitle: '咖啡 · 约 130 L',
      backBody: '水足迹主要来自\n咖啡豆的种植与加工。',
      frontBg: '#FFF3E8',
      frontAccent: '#C98A12',
      backBg: '#8A5A0B',
      backAccent: C.sun,
    },
    {
      id: 'wc-e28-flip-burger',
      name: '翻转卡 · 牛肉汉堡',
      frontTitle: '牛肉汉堡（1 个）',
      frontBody: '养牛需要饲料和饮水，\n一个汉堡的用水是？',
      backTitle: '汉堡 · 约 2400 L',
      backBody: '其中大部分是\n饲料作物生长用的水。',
      frontBg: '#E8FBF4',
      frontAccent: C.mintDeep,
      backBg: C.mintDark,
      backAccent: C.sun,
    },
    {
      id: 'wc-e28-flip-paper',
      name: '翻转卡 · A4 纸',
      frontTitle: 'A4 纸（1 张）',
      frontBody: '造纸要种树、制浆、抄纸，\n一张 A4 纸的用水是？',
      backTitle: 'A4 纸 · 约 10 L',
      backBody: '相对最少，但大量用纸\n仍会累积成可观水足迹。',
      frontBg: '#EEF6FF',
      frontAccent: '#4A8FA8',
      backBg: '#0F5E7A',
      backAccent: C.sun,
    },
  ];
  const footprintCards = footprintSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 120 + (index % 2) * 370,
      y: 230 + Math.floor(index / 2) * 230,
      width: 340,
      height: 216,
      radius: 24,
      titleSize: 20,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.onDark, accent: spec.backAccent },
    });
    animate(card, 'hoverLift');
    return card;
  });

  // 左下：虚拟水热点与说明
  const virtualSpot = hotspot({
    id: 'wc-e28-spot',
    name: '热点 · 虚拟水',
    x: 120,
    y: 706,
    width: 48,
    height: 48,
    label: '虚拟水',
    tip: '虚拟水：生产商品和服务所消耗的水，藏在商品背后，看不见却真实存在。例如一件棉 T 恤就藏着约 2700 L 水。',
    color: C.mintDeep,
    labelColor: C.ink,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  clickPop(virtualSpot);
  const virtualNote = t({
    id: 'wc-e28-note',
    name: '水足迹说明',
    x: 120,
    y: 768,
    width: 720,
    height: 100,
    text: '水足迹：生产一件商品或服务所消耗的水量，既包括看得见的水，也包括“藏”在商品里的虚拟水。\n（数据为教学示意，方便比较不同商品的耗水差异。）',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' },
  });

  // 右上：侦探推理选择题
  const quizNode = quiz({
    id: 'wc-e28-quiz',
    name: '耗水最少商品选择题',
    x: 900,
    y: 230,
    width: 900,
    height: 530,
    prefix: '侦探推理 · 单选题',
    question: '下面四种商品，耗水最少的是哪一个？',
    options: [
      { id: 'wc-e28-opt-a', text: '一件棉 T 恤（约 2700 L）', correct: false },
      { id: 'wc-e28-opt-b', text: '一个牛肉汉堡（约 2400 L）', correct: false },
      { id: 'wc-e28-opt-c', text: '一杯咖啡（约 130 L）', correct: false },
      { id: 'wc-e28-opt-d', text: '一张 A4 纸（约 10 L）', correct: true },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ext28_quiz',
    explanation: '一张 A4 纸的用水约 10 L，是四个选项中最少的；一件棉 T 恤约 2700 L，相当于一个成年人约 2 年的饮水量。',
    correctText: '答对了！一张 A4 纸（约 10 L）耗水最少。',
    wrongText: '再比一比数字：10、130、2400、2700，哪个最小？',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F1FAFD',
      optionHoverBg: '#DDF3FB',
      accent: C.mintDeep,
      correctColor: '#1F9D6B',
      wrongColor: '#D95B3F',
      fontSize: 21,
      questionSize: 26,
      radius: 22,
    },
    shadow: cardShadow,
  });

  // 右下：班级省水计算卡
  const mathCard = group(
    [
      shape('roundRect', { name: '省水计算底板', x: 0, y: 0, width: 900, height: 120, radius: 24, fill: { type: 'linear', color: C.deep, color2: '#0D5A78', angle: 135 } }),
      icon({ name: '省水计算图标', x: 20, y: 30, width: 56, height: 56, icon: 'chartBar', color: C.sun, strokeWidth: 2.1, background: { type: 'solid', color: '#0E5E7D' }, radius: 16 }),
      t({ x: 92, y: 10, width: 786, height: 100, text: '算一算：全班 40 人，每人少买 1 件棉 T 恤，共可省水约 {{40 * 2700}} L，约合 {{round(40 * 2700 / 1000)}} 吨！', style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: true, lineHeight: 1.5 } }),
    ],
    { id: 'wc-e28-math', name: '班级省水计算卡', x: 900, y: 776, width: 900, height: 120 },
  );

  add(
    p,
    kicker,
    title,
    sub,
    ...footprintCards,
    virtualSpot,
    virtualNote,
    quizNode,
    mathCard,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext27')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-ext29')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e28-navtip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  footprintCards.forEach((card, index) => {
    animate(card, 'card-flip', { startMode: 'withPrev', delay: index === 0 ? 100 : 60, duration: 680 });
  });
  animate(virtualSpot, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(virtualNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(quizNode, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(mathCard, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '水足迹是指生产一件商品或服务所消耗的水量，既包括看得见的水，也包括藏在商品里的“虚拟水”。先翻看左侧四张水足迹卡：一件棉 T 恤约 2700 L，差不多是一个成年人约 2 年的饮水量；一个牛肉汉堡约 2400 L，大部分是饲料作物生长用水；一杯咖啡约 130 L；一张 A4 纸约 10 L。再到右侧做侦探推理：四种商品里耗水最少的是哪一张？答案是 A4 纸（约 10 L）。最后算一算右下角的账：全班 40 人每人少买 1 件棉 T 恤，可省水约 40 × 2700 = 108000 L，约合 108 吨！',
    goal: '理解水足迹与虚拟水的含义，能比较常见商品的耗水量，并用数据说明节约消费的意义。',
    points: [
      '水足迹包括看得见的水和藏在商品里的虚拟水。',
      '一件棉 T 恤约 2700 L、一个牛肉汉堡约 2400 L、一杯咖啡约 130 L、一张 A4 纸约 10 L（教学示意）。',
      '虚拟水藏在商品背后，日常消费也在消耗水资源。',
      '少买不必要的衣物、珍惜纸张，都是减少水足迹的行动。',
    ],
    question: '为什么说“少买一件衣服，也是在节约用水”？',
    answer: '因为生产一件棉 T 恤要消耗约 2700 L 水（种棉花、印染加工等），少买一件就相当于少消耗这么多水。',
    operation: '点击四张水足迹卡翻面查看数字；点击「虚拟水」热点看解释；完成右侧侦探推理选择题；读一读右下角的班级省水算式；按 F 全屏、按 1 返回上一页、按 2 进入下一关；点击空白处收起提示。',
    transition: '侦探任务完成！最后一页：点亮四枚印章，拿上你的环球通行证，再去通关终考。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 环球通行证 · 结课地图

/** 结课地图 · 六站路线步骤条 + 四枚可点亮印章 + 通关检查与终考入口 */
function buildExt29PassportPage(): Page {
  const p = page('wc-ext29', '环球通行证·结课地图', { type: 'gradient', color: '#F4FDFF', color2: '#FDF7E6', angle: 150 });

  const chrome = extChrome('wc-e29', '29 / 30', '点亮四枚印章再检查通关 · 按 F 键全屏 · 点击空白处收起提示');
  const kicker = pageKicker('wc-e29-kicker', '跨学科挑战 / 结课地图 · 回顾与通关 · FINAL MAP');
  const title = pageTitle('wc-e29-title', '环球通行证 · 结课地图', C.ink, 1140);
  const sub = pageSub('wc-e29-sub', '点亮四枚印章回顾本课收获，再点「去通关终考」完成随堂检测。', C.body, 880);

  const header = t({
    id: 'wc-e29-header',
    name: '印章点亮计数',
    x: 1300,
    y: 96,
    width: 540,
    height: 48,
    text: `已点亮 {{(ext29_s1 == 'true' ? 1 : 0) + (ext29_s2 == 'true' ? 1 : 0) + (ext29_s3 == 'true' ? 1 : 0) + (ext29_s4 == 'true' ? 1 : 0)}} / 4 枚印章`,
    padding: 10,
    radius: 24,
    background: { type: 'solid', color: '#E3F5FB' },
    style: { fontSize: 24, fontWeight: 800, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左侧：六站路线步骤条
  const routeStepper = stepper({
    id: 'wc-e29-stepper',
    name: '结课地图六站路线',
    x: 120,
    y: 230,
    width: 560,
    height: 620,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'ext29_step',
    steps: [
      { id: 'wc-e29-step-1', title: '水的家底', desc: '海洋咸水约占 96.5%，淡水十分珍贵', icon: 'globe' },
      { id: 'wc-e29-step-2', title: '七站环游', desc: '蒸发、输送、降水、径流与下渗', icon: 'refresh' },
      { id: 'wc-e29-step-3', title: '三种循环', desc: '海陆间循环最重要，海上内水量最大', icon: 'layers' },
      { id: 'wc-e29-step-4', title: '数据与模拟', desc: '读降水柱状图，探究植被覆盖率', icon: 'chartBar' },
      { id: 'wc-e29-step-5', title: '城市与水', desc: '节水行动、海绵城市、水库调蓄', icon: 'home' },
      { id: 'wc-e29-step-6', title: '跨学科挑战', desc: '诗词、数学、编程、辩论与水足迹', icon: 'graduationCap' },
    ],
    style: {
      accent: '#0E7FA8',
      doneColor: C.mintDeep,
      lineColor: '#BFE3F0',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#FFFFFF',
      borderColor: C.rule,
      titleSize: 21,
      descSize: 16,
      radius: 18,
    },
    shadow: cardShadow,
  });

  // 右侧：四张印章卡
  const stampSpecs = [
    { key: 's1', accent: '#0E7FA8', tint: '#E3F5FF', icon: 'globe', title: '① 水的家底', desc: '地球是个“水球”，海洋咸水约占 96.5%，淡水珍贵。' },
    { key: 's2', accent: C.mintDeep, tint: C.mintPale, icon: 'refresh', title: '② 七站环游与三种循环', desc: '蒸发、输送、降水、径流、下渗……海陆间循环最重要。' },
    { key: 's3', accent: C.sunDeep, tint: '#FFF3D6', icon: 'chartBar', title: '③ 数据观察与互动模拟', desc: '植被覆盖率越高，下渗越多、地表径流越少。' },
    { key: 's4', accent: '#1F5F9E', tint: '#EEF6FF', icon: 'graduationCap', title: '④ 城市与水 · 跨学科挑战', desc: '节水、海绵城市、水库调蓄，还有诗词、编程与辩论。' },
  ];
  const stampCards: SceneNode[] = [];
  stampSpecs.forEach((spec, index) => {
    const markId = `wc-e29-mark-${index + 1}`;
    const mark = group(
      [
        shape('roundRect', { name: '已点亮印章底板', x: 0, y: 0, width: 140, height: 64, radius: 18, fill: { type: 'solid', color: '#FFF3D6' }, stroke: { color: '#F2C14E', width: 2 } }),
        icon({ name: '印章对勾图标', x: 8, y: 14, width: 36, height: 36, icon: 'check', color: C.sunInk, strokeWidth: 2.4, background: { type: 'solid', color: '#FFE7A8' }, radius: 10 }),
        t({ x: 46, y: 8, width: 90, height: 48, text: '已点亮', style: { fontSize: 20, fontWeight: 800, color: C.sunInk, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: markId, name: `已点亮印章 · 第 ${index + 1} 枚`, x: 720, y: 32, width: 140, height: 64, visible: false },
    );
    const stampBtn = btn({
      id: `wc-e29-stamp-${index + 1}`,
      name: `点亮印章按钮 · 第 ${index + 1} 枚`,
      x: 872,
      y: 36,
      width: 184,
      height: 56,
      label: '点亮印章',
      icon: 'sparkles',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#FFFFFF',
        hoverBackground: spec.tint,
        textColor: spec.accent,
        fontSize: 20,
        fontWeight: 800,
        radius: 28,
        borderColor: spec.accent,
        borderWidth: 2,
        paddingX: 14,
      },
    });
    interact(stampBtn, 'click', [
      act.toggle(markId, 'pop'),
      act.toggleVar(`ext29_${spec.key}`),
      act.audio('wc-asset-chime', false),
    ]);
    clickPop(stampBtn);
    bindPress(stampBtn, pressClip(stampBtn));
    const card = group(
      [
        cardBg('印章卡底板', 0, 0, 1080, 128, { radius: 24, shadow: softShadow }),
        icon({ name: '主题图标', x: 20, y: 36, width: 56, height: 56, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 16 }),
        t({ x: 96, y: 16, width: 600, height: 40, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ x: 96, y: 60, width: 610, height: 44, text: spec.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 } }),
        mark,
        stampBtn,
      ],
      { id: `wc-e29-card-${index + 1}`, name: `结课地图卡 · ${spec.title}`, x: 720, y: 240 + index * 144, width: 1080, height: 128 },
    );
    stampCards.push(card);
  });

  // 右上：集齐提示与通关横幅（初始隐藏）
  const tipNode = pillText('wc-e29-tip', '集齐提示', 1040, 172, 800, 50, '还有印章没点亮：逐张点「点亮印章」，集齐 4 枚再来检查。', { fill: '#FFF3D6', color: C.sunInk, fontSize: 20, visible: false });
  const winNode = pillText('wc-e29-win', '通关横幅', 1040, 168, 800, 56, '四枚印章全部点亮！恭喜拿到环球通行证，去通关终考检验一下吧！', { fill: C.mintDeep, color: '#FFFFFF', fontSize: 21, visible: false });

  // 底部操作按钮
  const checkBtn = btn({
    id: 'wc-e29-check',
    name: '检查印章按钮',
    x: 720,
    y: 838,
    width: 240,
    height: 60,
    label: '检查印章',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...deepBtnStyle, fontSize: 22, radius: 30 },
  });
  interact(checkBtn, 'click', [
    act.branch(
      when('ext29_s1', 'truthy'),
      [
        act.branch(
          when('ext29_s2', 'truthy'),
          [
            act.branch(
              when('ext29_s3', 'truthy'),
              [
                act.branch(
                  when('ext29_s4', 'truthy'),
                  [
                    act.hide('wc-e29-tip', 'fade'),
                    act.show('wc-e29-win', 'pop'),
                    act.show('wc-e29-confetti', 'none'),
                    act.audio('wc-asset-success', false),
                  ],
                  [act.hide('wc-e29-win', 'fade'), act.show('wc-e29-tip', 'rise'), act.audio('wc-asset-chime', false)],
                ),
              ],
              [act.hide('wc-e29-win', 'fade'), act.show('wc-e29-tip', 'rise'), act.audio('wc-asset-chime', false)],
            ),
          ],
          [act.hide('wc-e29-win', 'fade'), act.show('wc-e29-tip', 'rise'), act.audio('wc-asset-chime', false)],
        ),
      ],
      [act.hide('wc-e29-win', 'fade'), act.show('wc-e29-tip', 'rise'), act.audio('wc-asset-chime', false)],
    ),
  ]);
  clickPop(checkBtn);
  bindPress(checkBtn, pressClip(checkBtn));

  const quizBtn = btn({
    id: 'wc-e29-go-quiz',
    name: '去通关终考按钮',
    x: 978,
    y: 838,
    width: 260,
    height: 60,
    label: '去通关终考',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'glow',
    style: { background: C.sun, hoverBackground: '#FFE29A', textColor: '#083D52', fontSize: 22, fontWeight: 800, radius: 30, borderColor: C.sun, borderWidth: 0, paddingX: 18 },
  });
  interact(quizBtn, 'click', [act.goto('wc-quiz')]);
  clickPop(quizBtn);
  bindPress(quizBtn, pressClip(quizBtn));

  const coverBtn = btn({
    id: 'wc-e29-go-cover',
    name: '回到封面按钮',
    x: 1256,
    y: 838,
    width: 200,
    height: 60,
    label: '回到封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });
  interact(coverBtn, 'click', [act.goto('wc-cover')]);
  clickPop(coverBtn);
  bindPress(coverBtn, pressClip(coverBtn));

  const resetBtn = btn({
    id: 'wc-e29-reset',
    name: '重做本页按钮',
    x: 1474,
    y: 838,
    width: 200,
    height: 60,
    label: '重做本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 20 },
  });
  interact(resetBtn, 'click', [
    act.setVar('ext29_s1', 'false'),
    act.setVar('ext29_s2', 'false'),
    act.setVar('ext29_s3', 'false'),
    act.setVar('ext29_s4', 'false'),
    act.setVar('ext29_step', '0'),
    act.resetPage(),
  ]);
  clickPop(resetBtn);
  bindPress(resetBtn, pressClip(resetBtn));

  const confetti = burstEffect('wc-e29-confetti', 'confetti', [C.sun, C.mint, C.sky, C.coral], 44);

  add(
    p,
    kicker,
    title,
    sub,
    header,
    routeStepper,
    ...stampCards,
    tipNode,
    winNode,
    checkBtn,
    quizBtn,
    coverBtn,
    resetBtn,
    confetti,
    chrome.footer,
    chrome.prev,
    chrome.next,
    chrome.num,
    chrome.navTip,
  );

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('wc-ext28')], { key: '1' });
  interact(p, 'keyDown', [act.goto('wc-quiz')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('wc-e29-navtip', 'fade'), act.hide('wc-e29-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(header, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });
  animate(routeStepper, 'slideInLeft', { startMode: 'withPrev', delay: 140, duration: 560 });
  stampCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'withPrev', delay: index === 0 ? 120 : 60, duration: 500 });
  });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(quizBtn, 'zoomIn', { startMode: 'delay', delay: 800, duration: 460 });
  animate(coverBtn, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(resetBtn, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(chrome.footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(chrome.prev, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(chrome.next, 'zoomIn', { startMode: 'delay', delay: 880, duration: 460 });
  animate(chrome.num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  richNotes(p, {
    minutes: 2,
    script:
      '结课地图把整节课串起来。左侧六站路线可以点击：水的家底、七站环游、三种循环、数据与模拟、城市与水、跨学科挑战。右侧四张印章卡对应四个回顾任务：说一说水的家底、复述七站与三种循环、说出植被覆盖率对下渗和径流的影响、分享一个节水或跨学科收获。每点一次「点亮印章」就会点亮一枚印章（再点一次可取消），右上角会实时统计已点亮几枚。集齐 4 枚后点「检查印章」，会弹出通关横幅和彩带；然后点「去通关终考」完成第 30 页的随堂检测。点「回到封面」可回顾整节课，点「重做本页」可把印章清零重新来。',
    goal: '通过自评打卡回顾本课核心知识与跨学科收获，并用通关仪式增强成就感。',
    points: [
      '水的家底：海洋咸水约占 96.5%，淡水珍贵。',
      '七站环游与三种循环：海陆间循环对陆地淡水更新最重要。',
      '数据与模拟：植被覆盖率越高，下渗越多、地表径流越少。',
      '城市与水、跨学科挑战：节水、海绵城市、水库调蓄与跨学科运用。',
    ],
    question: '这节课你印象最深的是哪个环节？它还让你想到了生活中的什么？',
    answer: '答案开放。例如“海绵城市：下雨时地面不积水，因为透水铺装和绿地让雨水渗下去了”。',
    operation: '点击左侧六站路线切换；点击每张卡片右侧「点亮印章」按钮点亮或取消；点「检查印章」查看横幅与彩带；点「去通关终考」进入第 30 页；点「回到封面」回到第 1 页；点「重做本页」清空印章；按 F 全屏、按 1 返回上一页；点击空白处收起翻页提示。',
    transition: '最后一步：完成第 30 页的随堂检测，检验你的环球通行证！',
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
    buildExt11ChapterPage(),
    buildExt12JourneyPage(),
    buildExt13WhackPage(),
    buildExt14SortPage(),
    buildExt15MatchPage(),
    buildExt16RushPage(),
    buildExt17ChapterPage(),
    buildExt18VotePage(),
    buildExt19ReservoirPage(),
    buildExt20WeatherPage(),
    buildExt21CrisisPage(),
    buildExt22CareerPage(),
    buildExt23ChapterPage(),
    buildExt24PoemPage(),
    buildExt25MathPage(),
    buildExt26CodePage(),
    buildExt27DecisionPage(),
    buildExt28FootprintPage(),
    buildExt29PassportPage(),
    buildQuizPage(),
  ];

  const project = makeProject({
    name: '水循环：一滴水的环球旅行',
    description:
      '面向初中地理与小学科学拓展的互动课件：从地球水家底、水循环七环节与三种循环类型，到降水蒸发数据观察、植被覆盖率互动模拟、水资源与人类活动、海绵城市连线配对与课堂流程，再到雨天大闯关（水滴旅行、敲击算术、雨水归位、循环配对、数据抢答）、城市与水（节水计票、水库调蓄、天气观察、全球水危机、水职业图鉴）、跨学科挑战（诗词、数学节水、水质监测程序、建坝辩论、水足迹、结课地图）与随堂检测，30 页讲清一滴水的环球旅行；内嵌原创水循环全景与海绵城市剖面 SVG 图示及课堂提示音。',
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
      ['ext12_path', ''],
      ['ext12_weather', ''],
      ['ext12_ending', ''],
      ['ext13_hits', '0'],
      ['ext14_cat', '渗'],
      ['ext14_ok', '0'],
      ['ext15_match', ''],
      ['ext16_score', '0'],
      ['ext18_a', '0'],
      ['ext18_b', '0'],
      ['ext18_c', '0'],
      ['ext18_d', '0'],
      ['ext18_pledge', 'no'],
      ['ext19_level', '50'],
      ['ext20_topic', ''],
      ['ext21_fill', '0'],
      ['ext22_match', ''],
      ['ext24_match', ''],
      ['ext25_fill', '0'],
      ['ext25_guess', ''],
      ['ext26_do', '3'],
      ['ext26_result', ''],
      ['ext26_quiz', '0'],
      ['ext27_choice', ''],
      ['ext27_result', ''],
      ['ext28_quiz', '0'],
      ['ext29_s1', 'false'],
      ['ext29_s2', 'false'],
      ['ext29_s3', 'false'],
      ['ext29_s4', 'false'],
      ['ext29_step', '0'],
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
      'wc-cycle': { index: '01', total: '07', title: '七站环游', subtitle: '循环图与三种水循环' },
      'wc-data': { index: '02', total: '07', title: '雨季侦探', subtitle: '数据观察与实验模拟' },
      'wc-human': { index: '03', total: '07', title: '城市挑战', subtitle: '节水行动与海绵城市' },
      'wc-ext11': { index: '04', total: '07', title: '雨天大闯关', subtitle: '玩法闯关：选择 · 敲击 · 归类 · 配对' },
      'wc-ext17': { index: '05', total: '07', title: '城市与水', subtitle: '节水计票、水库调蓄与天气观察' },
      'wc-ext23': { index: '06', total: '07', title: '跨学科挑战', subtitle: '诗词、数学、编程与辩论里看水循环' },
      'wc-quiz': { index: '07', total: '07', title: '通关终考', subtitle: '随堂检测检验通行证' },
    },
    transitions: {
      'wc-earth': 'slideLeft',
      'wc-types': 'slideRight',
      'wc-loops': 'cube',
      'wc-sim': 'circle',
      'wc-human': 'flip',
      'wc-sponge': 'blinds',
      'wc-sponge-lab': 'wipe',
      'wc-ext12': 'slideUp',
      'wc-ext13': 'zoom',
      'wc-ext14': 'wipe',
      'wc-ext15': 'flip',
      'wc-ext16': 'push',
      'wc-ext18': 'blinds',
      'wc-ext19': 'slideDown',
      'wc-ext20': 'circle',
      'wc-ext21': 'cube',
      'wc-ext22': 'slideLeft',
      'wc-ext24': 'slideRight',
      'wc-ext25': 'zoom',
      'wc-ext26': 'push',
      'wc-ext27': 'blinds',
      'wc-ext28': 'flip',
      'wc-ext29': 'wipe',
    },
    goalCard: {
      title: '目标：拿到环球通行证',
      points: ['找出最重要水循环', '闯过小游戏收集印章', '随堂检测答对两题'],
      minutes: 76,
      rewardPreview: '环球通行证印章',
    },
    hook: { text: '一滴海水要经过几站才能回家？', x: 1120, y: 904, width: 680, height: 64 },
  });
  return project;
}
