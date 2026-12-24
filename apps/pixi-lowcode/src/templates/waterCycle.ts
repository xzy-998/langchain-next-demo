/**
 * 内置模板：水循环：一滴水的环球旅行
 * 教学课件（初中地理 / 小学科学拓展），明亮清透的蓝绿科学插画风：
 * 深天蓝与浅湖蓝铺底，薄荷绿与日光黄点缀，用波浪、云朵、山体和太阳拼出循环图解。
 *
 * 页面结构（8 页，1920×1080）：
 * 01 封面        分层海洋与天空、太阳云朵、气泡特效与出发按钮
 * 02 一滴水的家底 环形图看水资源构成，三张翻转卡认识固态 / 液态 / 气态，数字滚动展示关键数据
 * 03 核心循环图   靠形状拼出海洋、陆地、山脉、云层、太阳与雨滴，7 个热点讲解循环环节
 * 04 三种循环类型 标签页对比海陆间、陆地内、海上内循环，步骤条呈现一滴水的旅行路线
 * 05 数据观察     双系列折线图对比月降水量与蒸发量，三条影响卡片与雨季 / 旱季热点
 * 06 互动模拟     裸地 / 草地 / 森林切换 + 植被覆盖率滑块与动态文本 + 下渗比例进度条
 * 07 海绵城市与节水 四张翻转卡介绍海绵设施，连线配对设施与作用
 * 08 随堂检测与小结 选择题、45 秒倒计时、拖拽排序、四条总结、彩带与气泡特效
 */

import type { ButtonNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  chart,
  effect,
  flip,
  group,
  hotspot,
  icon,
  interact,
  makeProject,
  matching,
  notes,
  page,
  progress,
  quiz,
  shape,
  slider,
  sortable,
  stepper,
  t,
  tabs,
  timer,
  vars,
  when,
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

/** 底部品牌字样 */
function footerBrand(id: string, color: string = C.muted): TextNode {
  return t({
    id,
    name: '页脚品牌',
    x: 760,
    y: 934,
    width: 400,
    height: 34,
    text: '水循环 · 一滴水的环球旅行',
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
    height: 104,
    text: '从海洋出发，化作云、雨与河流，再回到大海。\n跟着一滴水，读懂地球的水循环。',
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
  const hint = t({
    id: 'wc-cv-hint',
    name: '封面提示',
    x: 522,
    y: 820,
    width: 380,
    height: 36,
    text: '共 8 页 · 约 15 分钟',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('wc-cv-num', '01 / 08', C.onDarkMuted);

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
    hint,
    sunGroup,
    cloudA,
    cloudB,
    rain,
    num,
  );

  // 入场节奏：以眉标开始，后续片段沿用默认接续节奏；装饰循环放到最后，不影响入场总时长
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 80, duration: 560 });
  animate(title, 'riseIn', { duration: 700 });
  animate(sub, 'riseIn', { duration: 520 });
  animate(desc, 'fadeIn', { duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 520, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 480 });
  startLoop(sunGroup, 'glow-breathe', 0, 5200);
  startLoop(sunRays, 'spinLoop', 0, 48000, 'linear');
  startLoop(cloudA, 'float-x', 500, 7200);
  startLoop(cloudB, 'float', 900, 5600);
  startLoop(rain, 'float', 700, 4200);
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });

  notes(
    p,
    '【开场约 1 分钟】同学们好！看右侧的太阳、云朵和雨滴，它们都和今天的主角——水有关。水从海洋出发，飞上天空，变成云和雨，再流回大海，这个过程就是水循环。本课共 8 页，大约 15 分钟。请一位同学猜一猜：一滴海水要经过哪些“驿站”才能回到大海？随后点击「跟着水滴出发」，进入第一站：一滴水的家底。',
  );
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

  const kicker = pageKicker('wc-earth-kicker', '01 / 地球水家底 · WATER ON EARTH');
  const title = pageTitle('wc-earth-title', '一滴水的家底：水都藏在哪里？');
  const num = pageNum('wc-earth-num', '02 / 08');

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
    height: 40,
    text: '教学示意：淡水仅约 3%，可直接利用的河流、湖泊水更少。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false },
  });

  const { prev, next } = navButtons('wc-earth');
  const footer = footerBrand('wc-earth-footer');

  add(p, kicker, title, donut, flipSolid, flipLiquid, flipGas, statArea, statOcean, underChart, footer, prev, next, num);

  // 入场节奏（约 3.4 秒）：标题 → 图表 → 翻转卡 → 数据卡与数字滚动
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 640 });
  animate(donut, 'chartReveal', { duration: 1000 });
  animate(flipSolid, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(flipLiquid, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(flipGas, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 560 });
  animate(statArea, 'riseIn', { startMode: 'withPrev', delay: 240, duration: 560 });
  animate(counterArea, 'counterUp', { startMode: 'delay', delay: 1900, duration: 1300 });
  animate(statOcean, 'riseIn', { startMode: 'delay', delay: 1880, duration: 560 });
  animate(counterOcean, 'counterUp', { startMode: 'delay', delay: 2100, duration: 1300 });
  animate(underChart, 'fadeIn', { startMode: 'delay', delay: 1700, duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 420 });

  notes(
    p,
    '【约 2 分钟】先看左侧环形图：海洋水约占地球总水量的 97%，淡水只有约 3%，其中冰川与永久积雪约 2%、地下水约 1%，湖泊河流与大气水不足 0.1%（教学示意数据）。所以可直接利用的淡水非常珍贵。接着请三位同学依次点击三张翻转卡，认识水的固态、液态和气态：冰是固态，江河湖海是液态，水汽是看不见的气态。最后读右下角两个滚动数字：地表约 71% 被水覆盖，而其中 97% 是海水。',
  );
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

  const kicker = pageKicker('wc-cycle-kicker', '02 / 核心循环图 · THE WATER CYCLE');
  const title = pageTitle('wc-cycle-title', '核心循环图：一滴水的七个驿站');
  const sub = pageSub('wc-cycle-sub', '点击图中 7 个热点，追踪水在海洋、陆地与大气之间的旅行。');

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

  const { prev, next } = navButtons('wc-cycle');
  const footer = footerBrand('wc-cycle-footer');
  const num = pageNum('wc-cycle-num', '03 / 08');

  add(p, board, skyGroup, oceanGroup, landGroup, arrowsGroup, ...spots, status, footer, prev, next, num);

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
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 400 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 860, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  notes(
    p,
    '【约 4 分钟】先带学生认图：左侧是海洋，右侧是陆地与山脉，上方是云和太阳。请学生依次点击 7 个热点：海洋水受热蒸发，植物通过蒸腾释放水汽；水汽随大气环流输送到陆地上空，遇冷凝结形成降水；降落到地面的水一部分沿地表汇成地表径流，一部分下渗成为地下水，最终都以地下径流或河流的形式回到海洋。可追问：哪一个环节把海洋水汽送到陆地？哪一个环节让雨水进入地下？底部状态条会同步显示当前探索的环节。',
  );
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

  const kicker = pageKicker('wc-types-kicker', '03 / 三种循环类型 · THREE LOOPS');
  const title = pageTitle('wc-types-title', '三种循环类型：同一滴水，三条路线');
  const sub = pageSub('wc-types-sub', '三种循环的范围与环节各不相同，点击标签逐个比较。', C.body, 1040);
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
    y: 796,
    width: 1500,
    height: 40,
    text: '提示：三种循环并不是孤立进行，海陆间循环对陆地淡水更新最为关键。',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const { prev, next } = navButtons('wc-types');
  const footer = footerBrand('wc-types-footer');
  const num = pageNum('wc-types-num', '04 / 08');

  add(p, kicker, title, sub, typeTabs, stepHeading, routeStepper, footnote, footer, prev, next, num);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 440 });
  animate(typeTabs, 'zoomIn', { startMode: 'withPrev', delay: 140, duration: 620 });
  animate(stepHeading, 'slideInRight', { startMode: 'withPrev', delay: 260, duration: 540 });
  animate(routeStepper, 'slideInRight', { startMode: 'withPrev', delay: 200, duration: 540 });
  animate(footnote, 'fadeIn', { duration: 440 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  notes(
    p,
    '【约 3 分钟】请学生依次点击三个标签比较三种循环。海陆间循环跨越海洋和陆地，环节最完整，是陆地淡水不断更新的关键；陆地内循环发生在陆地内部，水量较小，但对内陆降水很重要；海上内循环不经过陆地，循环水量最大，约占全球水循环总量的 86%（教学示意）。右侧五步步骤条可点击，帮助学生按“蒸发—输送—降水—径流与下渗—回到海洋”的顺序复述一滴水的旅行路线。最后强调：三种循环相互联系，共同维持全球水的动态平衡。',
  );
  return p;
}

// ---------------------------------------------------------------- 05 数据观察
function buildDataPage(): Page {
  const p = page(
    'wc-data',
    '数据观察',
    { type: 'gradient', color: C.paper, color2: '#E2F5FB', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('wc-data-kicker', '04 / 数据观察 · DATA OBSERVATION');
  const title = pageTitle('wc-data-title', '数据观察：雨季与旱季，水在忙什么？');
  const sub = pageSub('wc-data-sub', '某沿海城市月降水量与月蒸发量（示例数据，单位：mm）', C.body, 1000);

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
      body: '流水侵蚀、搬运与堆积，塑造峡谷、河谷与三角洲。',
    },
    {
      id: 'wc-impact-climate',
      icon: 'cloud',
      accent: '#1F86D6',
      tint: '#E3F5FF',
      title: '调节气候',
      body: '水汽输送与相变调节气温，海洋和湿地像天然空调。',
    },
    {
      id: 'wc-impact-water',
      icon: 'refresh',
      accent: '#C98A12',
      tint: '#FFF3D6',
      title: '更新淡水',
      body: '循环不断补给河流、湖泊与地下水，让淡水常新。',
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
    y: 852,
    width: 1120,
    height: 40,
    text: '示例数据：某沿海城市多年平均月值，仅用于教学示意，不代表具体城市。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false },
  });

  const { prev, next } = navButtons('wc-data');
  const footer = footerBrand('wc-data-footer');
  const num = pageNum('wc-data-num', '05 / 08');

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
    footer,
    prev,
    next,
    num,
  );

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
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 840, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  notes(
    p,
    '【约 4 分钟】先带学生读折线图：蓝线是月降水量，橙线是月蒸发量，数据为某沿海城市的教学示例。请学生找出两条线的交点：5 月降水开始超过蒸发，进入雨季；10 月蒸发重新高于降水，雨季结束。再对比峰值：7 月降水最多约 268 mm，地表径流也最丰富。接着读右侧三条影响：水通过侵蚀、搬运和堆积塑造地貌；通过水汽输送与相变调节气候；通过循环不断更新淡水。最后点击两个拐点热点，核对雨季与旱季的判断依据。',
  );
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

  const kicker = pageKicker('wc-sim-kicker', '05 / 互动模拟 · SIMULATION');
  const title = pageTitle('wc-sim-title', '互动模拟：植被如何影响水循环？');
  const sub = pageSub('wc-sim-sub', '点击地表类型按钮，再拖动滑块，观察下渗、径流与蒸发的此消彼长。', C.body, 1400);

  // 遮挡式条件说明卡：ID 固定，页面进入时按 cover 变量条件显示
  const bareCard = group(
    [
      shape('roundRect', { name: '裸地卡片底板', x: 0, y: 0, width: 780, height: 344, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: '#E6D0BC', width: 2 }, shadow: cardShadow }),
      shape('rect', { name: '裸地强调条', x: 28, y: 32, width: 8, height: 280, radius: 4, fill: { type: 'solid', color: '#C26A3D' } }),
      icon({ name: '裸地图标', x: 56, y: 28, width: 68, height: 68, icon: 'sun', color: '#C26A3D', strokeWidth: 2.2, background: { type: 'solid', color: '#FBE8DC' }, radius: 20 }),
      t({ x: 140, y: 22, width: 410, height: 52, text: '裸地 · 雨水留不住', style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 560, y: 26, width: 190, height: 38, text: '模式 · 裸地', style: { fontSize: 20, fontWeight: 700, color: '#C26A3D', align: 'right', valign: 'middle', wrap: false } }),
      t({ x: 56, y: 110, width: 696, height: 44, text: '下渗约 15%　·　地表径流约 65%　·　蒸发约 20%', style: { fontSize: 24, fontWeight: 700, color: '#B85F33', valign: 'middle', wrap: false, lineHeight: 1.4 } }),
      t({ x: 56, y: 160, width: 696, height: 122, text: '裸地缺少植被截留，雨水很快汇成地表径流：下渗少、径流大，容易造成水土流失与城市内涝。\n给雨水留出下渗的时间，需要植被的帮助。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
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
      t({ x: 56, y: 160, width: 696, height: 122, text: '草地能截留雨水、减缓流速：下渗明显增加，地表径流减少，土壤含水量更稳定。\n密集的草根固土保水，在涵养水源与保持水土之间取得平衡。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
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
      t({ x: 56, y: 160, width: 696, height: 122, text: '森林树冠截留、枯枝落叶层蓄水、根系疏松土壤：下渗最多，地表径流最少。\n森林能削减洪峰、补充地下水，持续更新陆地淡水。', style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true } }),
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
    act.wait(300),
    act.branch(
      when('veg_cover', 'gte', '60'),
      [act.show('wc-sim-high', 'rise'), act.hide('wc-sim-low', 'fade')],
      [act.show('wc-sim-low', 'rise'), act.hide('wc-sim-high', 'fade')],
    ),
  ]);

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
    text: '规律：植被覆盖率越高，截留与下渗越强，地表径流越少。',
    style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const { prev, next } = navButtons('wc-sim');
  const footer = footerBrand('wc-sim-footer');
  const num = pageNum('wc-sim-num', '06 / 08');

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
    footer,
    prev,
    next,
    num,
  );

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
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  notes(
    p,
    '【约 5 分钟】先请学生分别点击「裸地」「草地」「森林」，观察下方说明卡里下渗、地表径流与蒸发的比例变化，并说出规律：植被越茂密，下渗越多，地表径流越少。再请一位同学拖动「植被覆盖率」滑块，观察动态读数变化；右侧三根进度条直观对比三种植被的下渗比例（教学示意）。当覆盖率调到 60% 及以上时，点击「读取模拟结论」，系统会延迟片刻后按条件显示“高覆盖结论”；低于 60% 则显示“低覆盖结论”。可追问：城市里增加绿地和透水地面，对减少内涝有什么帮助？',
  );
  return p;
}

// ---------------------------------------------------------------- 07 海绵城市与节水
function buildSpongePage(): Page {
  const p = page(
    'wc-sponge',
    '海绵城市与节水',
    { type: 'gradient', color: '#F1FBFF', color2: '#E4F8F2', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('wc-sponge-kicker', '06 / 海绵城市 · SPONGE CITY');
  const title = pageTitle('wc-sponge-title', '海绵城市：让雨水留下来、用起来');
  const sub = pageSub('wc-sponge-sub', '城市像海绵一样吸水、蓄水、渗水、净水——点击卡片翻面，再把措施与作用配对。', C.body, 1500);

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
    text: '点击卡片翻面，查看每项海绵设施的主要作用。',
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
      t({ x: 68, y: 16, width: 744, height: 40, text: '生活链接：透水砖、下凹绿地和屋顶花园，都是身边的海绵城市设施。', style: { fontSize: 21, fontWeight: 500, color: '#0B4F46', valign: 'middle', wrap: false } }),
    ],
    { id: 'wc-sponge-tip', name: '海绵城市生活链接', x: 970, y: 806, width: 830, height: 72 },
  );

  const { prev, next } = navButtons('wc-sponge');
  const footer = footerBrand('wc-sponge-footer');
  const num = pageNum('wc-sponge-num', '07 / 08');

  add(p, kicker, title, sub, ...flipCards, leftHint, matchNode, lifeTip, footer, prev, next, num);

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
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });
  animate(prev, 'zoomIn', { startMode: 'delay', delay: 760, duration: 460 });
  animate(next, 'zoomIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  notes(
    p,
    '【约 4 分钟】先请学生点击左侧四张翻转卡，依次认识透水铺装、雨水花园、湿地蓄水和绿色屋顶：它们分别通过下渗、收集净化、调蓄和截留，让雨水留在城市里，而不是快速排走。接着请一位同学上台完成右侧连线配对，把四类设施与主要作用对应起来；配对成功后课件会给出解析。最后联系生活：小区里的透水砖步道、下凹绿地、人工湿地和屋顶花园，都是海绵城市的组成部分。可以追问：为什么海绵城市能同时缓解内涝并补充地下水？',
  );
  return p;
}

// ---------------------------------------------------------------- 08 随堂检测与小结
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

  const kicker = pageKicker('wc-quiz-kicker', '07 / 随堂检测与小结 · CHECK & SUMMARY', C.sun);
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
    { id: 'wc-sum-1', icon: 'sun', accent: C.sun, title: '太阳是动力', body: '太阳辐射驱动蒸发与蒸腾，是水循环的能量来源。' },
    { id: 'wc-sum-2', icon: 'refresh', accent: C.mint, title: '七个环节', body: '蒸发、蒸腾、输送、降水、径流、下渗、地下径流。' },
    { id: 'wc-sum-3', icon: 'globe', accent: '#7DD3FC', title: '三种循环', body: '海陆间循环最重要，陆地内与海上内循环各有特点。' },
    { id: 'wc-sum-4', icon: 'leaf', accent: '#FFB38F', title: '植被保水', body: '植被覆盖率越高，下渗越多，地表径流越少。' },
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

  const hint = t({
    id: 'wc-quiz-hint',
    name: '重开提示',
    x: 960,
    y: 920,
    width: 460,
    height: 40,
    text: '重新开始会重置变量与作答，回到第 1 页。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false },
  });
  const footerNum = t({
    id: 'wc-quiz-num',
    name: '页码 08 / 08',
    x: 1460,
    y: 920,
    width: 340,
    height: 40,
    text: '08 / 08 · 随堂检测与小结',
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
    hint,
    footerNum,
    confetti,
  );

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
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940, duration: 440 });
  animate(footerNum, 'fadeIn', { startMode: 'delay', delay: 940, duration: 440 });

  notes(
    p,
    '【约 4 分钟】先给学生 45 秒独立完成左侧选择题与右侧排序题。选择题正确答案是 B「水汽输送」：大气环流把海洋上空的水汽带到陆地上空；排序的正确顺序为蒸发、水汽输送、降水、地表径流 / 下渗、地下径流。可点击右上角计时器开始 45 秒倒计时，完成后逐题讲评解析。最后带学生齐读四条小结：太阳是动力、七个环节、三种循环、植被保水。点击「重新开始」可清空变量与作答回到封面，点击「回到封面」可自由复习。',
  );
  return p;
}

// ---------------------------------------------------------------- 项目导出
/** 创建“水循环：一滴水的环球旅行”互动课件模板项目（8 页，1920×1080） */
export function createWaterCycleTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    buildEarthPage(),
    buildCyclePage(),
    buildTypesPage(),
    buildDataPage(),
    buildSimPage(),
    buildSpongePage(),
    buildQuizPage(),
  ];

  return makeProject({
    name: '水循环：一滴水的环球旅行',
    description:
      '面向初中地理与小学科学拓展的互动课件：从地球水家底、水循环七环节与三种循环类型，到降水蒸发数据观察、植被覆盖率互动模拟、海绵城市连线配对与随堂检测，8 页讲清一滴水的环球旅行。',
    templateId: 'water-cycle',
    pages,
    variables: vars(
      ['cover', 'grass'],
      ['veg_cover', '30'],
      ['wc_cycle_topic', ''],
      ['wc_step', '2'],
      ['wc_score', '0'],
      ['wc_sort', ''],
      ['wc_match', ''],
    ),
  });
}
