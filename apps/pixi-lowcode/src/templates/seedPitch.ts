/**
 * 内置模板：星火计划：A 轮融资路演
 * 内容汇报（创业路演 · A 轮融资），深空墨蓝 / 炭黑底 + 珊瑚橙 + 暖金 + 纸白。
 * 项目为虚构设定：星火智能（智能体协作与自动化工作流基础设施），拟融资 3000 万人民币、出让 12% 股份，
 * 全部经营数据、客户案例与人物均为示例，仅用于演示路演表达结构。
 *
 * 页面结构（30 页，1920×1080）：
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
 * 11 沙盘·算账章节页  三站任务卡、本章目标与奖励面板
 * 12 估值地鼠      打地鼠算术计数：1350 ÷ 270 = 5，动态计数 + 达标横幅 + 彩带 + 重开
 * 13 估值推演台    双滑块推演 2027E ARR × PS 倍数，分支输出进取 / 基准 / 保守情景
 * 14 尽调快问      90 秒计时 + 估值选择题 + 单位经济填空 + 锁定校验
 * 15 资金用途投票  三方向实时计票、动态领先方向与投决建议、公布结果与重置
 * 16 对决·答辩章节页  三场互动任务卡、本章目标与奖励面板
 * 17 竞品选边答辩  三方对比表、三选一分支反馈、得分与翻转卡
 * 18 商业模式配对  五要素与星火做法连线配对、翻转卡与三句话口径
 * 19 60 秒路演排序  60 秒倒计时 + 五句路演稿拖拽排序 + 黄金结构步骤条
 * 20 团队里程碑配对  四组人物 / 里程碑记忆配对、两张翻转卡与口诀卡
 * 21 客户 ROI 计算器  员工规模与时薪双滑块、年化节省动态读数、分支回报情景
 * 22 复盘·通关章节页  三站任务卡、本章目标与路线面板
 * 23 估值三把尺    可比公司 / 可比交易 / DCF 标签页、PS 柱状图与估值选择题
 * 24 期望值推演    成功概率滑块、期望回报动态读数、三档分支结论与快捷档位
 * 25 投资人十问    六张高频质疑翻转卡 + 回应口径选择题 + 回答三步法
 * 26 TS 条款体检   四项条款标签页、风险刻度进度条与三条谈判底线
 * 27 复盘检查清单  六项检查逐项打勾计数、通关横幅与复盘四步法步骤条
 * 28 投决会终局    投决选择题 + 三票投票 + 全票通过与答对门禁 + 彩带
 * 29 通关行动清单  三张下一步行动卡、一页纸要点与通关横幅
 * 30 总结与问答    要点卡片、投资人关注点排序、现场投票、Q&A 卡片、彩带特效与全功能按钮组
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
    '星火路演开场',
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
    text: '共 30 页 · 约 60 分钟 · 按 F 全屏，按 1 进入机会与痛点，按 2 直达产品演示',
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

  const num = pageNum('seed-cv-num', '01 / 30', C.muted);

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
      '各位投资人好！欢迎来到星火计划 A 轮融资路演现场。我是星火智能创始人林知远（虚构人物）。星火智能做的是智能体协作与自动化工作流基础设施，一句话概括：让每个团队都拥有自己的智能体工作流。今天这场路演共 30 页，约 60 分钟，我们会用机会与痛点、解决方案、产品演示、商业模式、市场与竞争、增长数据、客户案例、团队与里程碑、融资计划十个部分，再加上沙盘算账、对决答辩、复盘通关三个互动章节，把「为什么是现在、为什么是星火、为什么值得下注」讲清楚。需要特别说明：星火智能是虚构项目，页面中全部经营数据、客户案例与人物均为示例，仅用于演示路演表达结构。请大家点击「开始路演」或按数字键 1 进入第一部分：机会与痛点；按 F 可进入全屏，点击「提示音」可试听内嵌提示音，双击按钮可播放答对反馈音。',
    goal: '用一页封面建立路演张力与信任边界：点明星火智能的定位、本轮融资规模（3000 万人民币、出让 12% 股份），并说明全篇数据均为虚构示例。',
    points: [
      '星火智能定位为智能体协作与自动化工作流基础设施，使命是让每个团队都拥有自己的智能体工作流。',
      '本轮拟融资 3000 万人民币、出让 12% 股份：投前估值 2.2 亿元、投后估值 2.5 亿元，资金可支撑 24 个月。',
      '本路演共 30 页、约 60 分钟，覆盖机会、方案、产品、商业模式、竞争、增长、案例、团队、融资计划、问答与三个互动章节。',
      '星火智能为虚构项目，全部经营数据、客户案例与人物均为示例，仅用于演示。',
    ],
    question: '如果用一句话介绍星火智能，你会怎么说？',
    answer: '星火智能是智能体协作与自动化工作流基础设施，目标是让每个团队都拥有自己的智能体工作流。',
    operation:
      '点击「开始路演」或按 1 进入第 2 页；点击「全屏演示」或按 F 键进入全屏；点击「提示音」播放内嵌提示音，双击提示音按钮播放反馈音；悬停按钮可查看操作提示卡，点击空白处收起；按 2 可直接进入产品演示页。',
    transition: '在正式进入方案之前，我们先看一个正在发生的变化：企业工作流正在从「人找工具」走向「流程自己跑」。',
    board: '本页口诀：一句话定位、三个数字（3000 万 / 12% / 2.5 亿）、三十页主线。',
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
  const num = pageNum('seed-opp-num', '02 / 30');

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
  const num = pageNum('seed-sol-num', '03 / 30');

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
  const num = pageNum('seed-demo-num', '04 / 30');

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
  const num = pageNum('seed-biz-num', '05 / 30');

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
    correctText: '收入配对全对！三种收入来源对应三类典型场景。',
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
  const num = pageNum('seed-comp-num', '06 / 30');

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
  const num = pageNum('seed-grow-num', '07 / 30');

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
  const num = pageNum('seed-case-num', '08 / 30');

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
  const num = pageNum('seed-team-num', '09 / 30');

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
  const num = pageNum('seed-fund-num', '10 / 30');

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
  const num = pageNum('seed-close-num', '30 / 30');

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
      '各位投资人，30 页、约 60 分钟的路演到这里就接近尾声了。我们用四张卡片收个尾：机会——企业流程正在走向智能体化，窗口期大约 18 个月；方案——连接、编排、治理三层底座，让 76% 的流程无需人工介入；增长——ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍；融资——3000 万、出让 12%、投后估值 2.5 亿元，可支撑 24 个月。请大家做最后两个互动：先完成右上角的现场投票——A 轮最该优先验证的指标是什么？正确答案是 B，单位经济与净留存率是否持续改善；再请一位同事把左下角「投资人最该被验证的四件事」按优先级排序。接下来是问答时间，欢迎就客户集中度、竞争壁垒、资金投放节奏、下一轮里程碑与退出路径提问；可以点击「点亮星火 +1」表达意向，点击「打开数据室」查看一页纸 BP（示例链接），点击「关注后续进展」加入关注清单。右下角按钮支持回到封面、全屏、提示音、重置本页与重新开始；按 F 全屏，按 H 切换提示，按 1 回到封面，按 2 回到融资计划，点击空白处可收起提示。星火智能是虚构项目，全部数据为示例，感谢各位的时间与反馈。',
    goal: '用一页收拢全篇要点并进入问答：让投资人记住机会、方案、增长与融资四个关键词，并通过投票、排序、Q&A 与意向按钮把现场反馈闭环。',
    points: [
      '机会：企业流程走向智能体化，窗口期约 18 个月；方案：连接 + 编排 + 治理三层底座，76% 流程无需人工介入（示例）。',
      '增长：ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍、回本周期 14 个月（示例数据）；融资：3000 万、出让 12%、投后 2.5 亿元。',
      'A 轮第一优先级是增长质量：单位经济与净留存率的持续改善，比单纯的收入增速或团队规模更重要。',
      '本路演共 30 页、约 60 分钟；星火智能为虚构项目，全部数据、客户与人物均为示例；「重新开始」会重置变量并回到封面。',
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
  buildSandboxChapterPage,
  buildMoleGamePage,
  buildValuationLabPage,
  buildDiligenceQuizPage,
  buildFundVotePage,
  buildDuelChapterPage,
  buildRivalDuelPage,
  buildBusinessModelMatchPage,
  buildPitchOrderPage,
  buildTeamMemoryPage,
  buildRoiLabPage,
  buildReviewChapterPage,
  buildValuationRulersPage,
  buildExpectedValuePage,
  buildInvestorQaPage,
  buildTermSheetPage,
  buildReviewChecklistPage,
  buildInvestmentCommitteePage,
  buildNextStepsPage,
  buildClosePage,
];

/** 创建「星火计划：A 轮融资路演」模板项目（30 页，1920×1080，虚构项目与示例数据） */
export function createSeedPitchTemplate(): Project {
  const project = makeProject({
    name: '星火计划：A 轮融资路演',
    description:
      '面向 A 轮投资人的 30 页创业路演汇报：在机会与痛点、解决方案、产品演示、商业模式、市场与竞争、增长数据、客户案例、团队里程碑、融资计划与总结问答之上，新增三章互动内容（沙盘·算账、对决·答辩、复盘·通关）：估值地鼠算术计数、估值推演双滑块、90 秒尽调快问、资金用途实时计票、竞品选边分支、商业模式配对、60 秒路演排序、团队里程碑记忆配对、客户 ROI 计算器、估值三把尺、期望值推演、投资人十问翻转墙、TS 条款体检、复盘检查清单、投决会终局与通关行动清单；覆盖 21 类互动节点、15 种交互动作与 500 个以上交互点；内嵌 3 张原创 SVG 图示与 4 段 WAV 提示音。星火智能为虚构项目，全部经营数据、客户案例与人物均为示例。',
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
      ['seed_ext_mole_hits', '0'],
      ['seed_ext_val_growth', '35'],
      ['seed_ext_val_ps', '4'],
      ['seed_ext_val_verdict', '待推演'],
      ['seed_ext_quiz14', '0'],
      ['seed_ext_fill14', '0'],
      ['seed_ext_vote_dev', '0'],
      ['seed_ext_vote_mkt', '0'],
      ['seed_ext_vote_eco', '0'],
      ['seed_ext_vote_total', '0'],
      ['seed_ext_rival_pick', ''],
      ['seed_ext_rival_score', '0'],
      ['seed_ext_model_match', ''],
      ['seed_ext_pitch_sort', ''],
      ['seed_ext_team_match', ''],
      ['seed_ext_roi_people', '500'],
      ['seed_ext_roi_rate', '100'],
      ['seed_ext_roi_verdict', '待测算'],
      ['seed_ext_val_quiz', '0'],
      ['seed_ext_ev_prob', '40'],
      ['seed_ext_ev_verdict', '待评估'],
      ['seed_ext_qa_quiz', '0'],
      ['seed_ext_check_done', '0'],
      ['seed_ext_review_step', '0'],
      ['seed_ext_ic_quiz', '0'],
      ['seed_ext_ic_yes', '0'],
      ['seed_ext_ic_more', '0'],
      ['seed_ext_ic_no', '0'],
      ['seed_ext_next_done', '0'],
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
      pathNode('lp-seed-5', '融资计划', 'seed-funding'),
      pathNode('lp-seed-6', '沙盘闯关', 'ext11'),
      pathNode('lp-seed-7', '复盘通关', 'ext22'),
    ],
    chapters: {
      'seed-opportunity': { index: '01', total: '07', title: '火种·机会', subtitle: '为什么是现在' },
      'seed-solution': { index: '02', total: '07', title: '引擎·方案', subtitle: '解决方案与产品演示' },
      'seed-business': { index: '03', total: '07', title: '账本·模式', subtitle: '商业模式、市场与增长' },
      'seed-funding': { index: '04', total: '07', title: '点火·交易', subtitle: '融资计划与资金用途' },
      ext11: { index: '05', total: '07', title: '沙盘·算账', subtitle: '四站过关，把估值算明白' },
      ext16: { index: '06', total: '07', title: '对决·答辩', subtitle: '竞品、模式与路演结构实战' },
      ext22: { index: '07', total: '07', title: '复盘·通关', subtitle: '估值校验、十问演练与投决' },
    },
    transitions: {
      'seed-product': 'zoom',
      'seed-competition': 'blinds',
      'seed-growth': 'slideLeft',
      'seed-cases': 'circle',
      'seed-team': 'slideUp',
      ext12: 'zoom',
      ext13: 'slideRight',
      ext14: 'push',
      ext15: 'flip',
      ext17: 'slideDown',
      ext18: 'blinds',
      ext19: 'wipe',
      ext20: 'slideUp',
      ext21: 'circle',
      ext23: 'slideLeft',
      ext24: 'zoom',
      ext25: 'slideRight',
      ext26: 'push',
      ext27: 'flip',
      ext28: 'cube',
      ext29: 'slideUp',
    },
    practice: ['seed-close-quiz'],
    goalCard: {
      title: '目标：完成星火计划尽调',
      points: ['核对单位经济与增长数据', '推演估值与期望回报', '完成投决并确认下一步'],
      minutes: 60,
      rewardPreview: '尽调观察员徽章',
    },
    hook: { text: '投资人最关心的三个数字是什么？', x: 1200, y: 892, width: 580, height: 64 },
  });
  return project;
}

// ================================================================ 扩充页（第 11–29 页）
// 新增内容划分为三个互动章节：沙盘·算账（第 05 章）、对决·答辩（第 06 章）、复盘·通关（第 07 章）。

// ---------------------------------------------------------------- 扩充页通用辅助

/** 新增页统一页脚与导航：右上角页码角标「NN / 30」、底部品牌、带按压反馈的上一页 / 下一页按钮 */
function extNav(prefix: string, num: string): { prev: ButtonNode; next: ButtonNode; pageNo: TextNode; footer: TextNode } {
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
  bindPress(prev, pressClip(prev));
  bindPress(next, pressClip(next));
  const pageNo = pageNum(`${prefix}-num`, `${num} / 30`);
  const footer = footerBrand(`${prefix}-footer`);
  return { prev, next, pageNo, footer };
}

/** 深色圆角卡片底板（面板填充 + 描边 + 投影） */
function extCard(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string = C.panel,
  stroke: string = C.line,
  radius = 24,
) {
  return shape('roundRect', {
    id,
    name,
    x,
    y,
    width,
    height,
    radius,
    fill: { type: 'solid', color: fill, color2: fill, angle: 0, opacity: 1 },
    stroke: { color: stroke, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
}

/** 新增页事件快捷键：F 全屏 */
function bindExtKeys(pg: Page): void {
  interact(pg, 'keyDown', [act.fullscreen(false)], { key: 'f' });
}

// ---------------------------------------------------------------- 11 第 05 章 沙盘·算账（章节页）
function buildSandboxChapterPage(): Page {
  const p = page('ext11', '沙盘算账', { type: 'gradient', color: C.spaceDeep, color2: '#15213F', angle: 140 });

  const kicker = pageKicker('ext11-kicker', 'CHAPTER 05 / 沙盘 · 算账 · SANDBOX');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 460 });
  const title = pageTitle('ext11-title', '沙盘算账：把估值和钱算明白');
  animate(title, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  const sub = pageSub('ext11-sub', '三站过关：算清研发投入、推演 2027 估值、限时过一遍尽调快问。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170, duration: 400 });
  const num = pageNum('ext11-num', '11 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });

  const hot = hotspot({
    id: 'ext11-hot',
    name: '本章玩法热点',
    x: 1124,
    y: 610,
    width: 50,
    height: 50,
    label: '本章玩法',
    tip: '本章共 5 站：估值地鼠、估值推演台、尽调快问、资金用途投票。点任务卡按钮直达前 3 站，再用「下一页」沿章节顺序继续。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 210, duration: 420 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const tasks = [
    {
      id: 'ext11-card-1',
      x: 120,
      icon: 'target',
      accent: C.coral,
      hover: '#FF8A70',
      on: C.onCoral,
      title: '第 1 站 · 估值地鼠',
      tag: '算术 · 打地鼠',
      desc: '算一算：研发预算 1350 万 ÷ 每个核心模块 270 万 = ？得数是几，就敲几只估值地鼠。',
      btnLabel: '开始第 1 站',
      target: 'ext12',
      delay: 240,
    },
    {
      id: 'ext11-card-2',
      x: 680,
      icon: 'chartLine',
      accent: C.gold,
      hover: '#FFD87A',
      on: C.onGold,
      title: '第 2 站 · 估值推演台',
      tag: '滑块 · 情景推演',
      desc: '拖动增速与 PS 倍数两个滑块，推演 2027 年目标估值落在哪个区间。',
      btnLabel: '开始第 2 站',
      target: 'ext13',
      delay: 320,
    },
    {
      id: 'ext11-card-3',
      x: 1240,
      icon: 'clock',
      accent: C.teal,
      hover: '#7BEBD3',
      on: C.onTeal,
      title: '第 3 站 · 尽调快问',
      tag: '计时 · 快问快答',
      desc: '90 秒内完成估值选择题与关键数字填空，检验你的尽调手速。',
      btnLabel: '开始第 3 站',
      target: 'ext14',
      delay: 400,
    },
  ];
  const taskCards: SceneNode[] = tasks.map((task) => {
    const cardBtn = btn({
      id: `${task.id}-btn`,
      name: '进入关卡按钮',
      x: 30,
      y: 244,
      width: 230,
      height: 54,
      label: task.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: {
        background: task.accent,
        hoverBackground: task.hover,
        textColor: task.on,
        fontSize: 21,
        fontWeight: 700,
        radius: 27,
        borderColor: task.accent,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${task.id}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 324,
          radius: 26,
          fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 140, opacity: 1 },
          stroke: { color: C.line, width: 1.5, opacity: 1 },
          shadow: cardShadow,
        }),
        shape('rect', {
          id: `${task.id}-bar`,
          name: '任务强调条',
          x: 30,
          y: 26,
          width: 52,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: task.accent, color2: task.accent, angle: 0, opacity: 1 },
        }),
        icon({
          id: `${task.id}-icon`,
          name: '任务图标',
          x: 30,
          y: 48,
          width: 54,
          height: 54,
          icon: task.icon,
          color: task.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: C.spaceDeep, color2: C.spaceDeep, angle: 0, opacity: 0.45 },
          radius: 16,
        }),
        t({
          id: `${task.id}-title`,
          name: '任务标题',
          x: 100,
          y: 46,
          width: 396,
          height: 42,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-tag`,
          name: '任务类型',
          x: 100,
          y: 88,
          width: 360,
          height: 28,
          text: task.tag,
          style: { fontSize: 18, fontWeight: 600, color: task.accent, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-desc`,
          name: '任务说明',
          x: 30,
          y: 132,
          width: 460,
          height: 96,
          text: task.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' },
        }),
        cardBtn,
      ],
      { id: task.id, name: task.title, x: task.x, y: 228, width: 520, height: 324 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: task.delay, duration: 560 });
    interact(cardBtn, 'click', [act.goto(task.target)]);
    interact(cardBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
    bindPress(cardBtn, pressClip(cardBtn));
    return card;
  });

  const goalPanel = group(
    [
      shape('roundRect', {
        id: 'ext11-goal-bg',
        name: '本章目标底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 150, opacity: 1 },
        stroke: { color: C.line, width: 1.5, opacity: 1 },
        shadow: softShadow,
      }),
      icon({ id: 'ext11-goal-icon', name: '本章目标图标', x: 30, y: 22, width: 44, height: 44, icon: 'flag', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext11-goal-title', name: '本章目标标题', x: 86, y: 22, width: 420, height: 44, text: '本轮目标与玩法', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-goal-line-1', name: '目标一', x: 32, y: 82, width: 1010, height: 36, text: '① 用「1350 ÷ 270」的算术计数，算出研发预算可同时投入的核心模块数；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-goal-line-2', name: '目标二', x: 32, y: 126, width: 1010, height: 36, text: '② 拖动增速与 PS 倍数滑块，推演 2027 年目标估值的情景区间；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-goal-line-3', name: '目标三', x: 32, y: 170, width: 1010, height: 36, text: '③ 在 90 秒内完成估值选择题与单位经济填空，再用投票决定机动预算去向。', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-goal-route', name: '本章路线', x: 32, y: 216, width: 1010, height: 32, text: '本章路线：估值地鼠 → 估值推演台 → 尽调快问 → 资金用途投票。', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-goal-note', name: '玩法提示', x: 32, y: 256, width: 1010, height: 32, text: '玩法提示：每站都会实时反馈；底部「下一页」可沿章节顺序继续，右上角「本章玩法」可随时查看规则。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext11-goal', name: '本章目标面板', x: 120, y: 588, width: 1080, height: 310 },
  );
  animate(goalPanel, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });

  const rewardStar = shape('star', {
    id: 'ext11-reward-star',
    name: '闯关星芒',
    x: 432,
    y: 24,
    width: 52,
    height: 52,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 },
  });
  animate(rewardStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const rewardPanel = group(
    [
      shape('roundRect', {
        id: 'ext11-reward-bg',
        name: '闯关奖励底板',
        x: 0,
        y: 0,
        width: 520,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: '#1B2948', color2: '#101B33', angle: 140, opacity: 1 },
        stroke: { color: C.gold, width: 2, opacity: 1 },
        shadow: cardShadow,
      }),
      icon({ id: 'ext11-reward-icon', name: '奖励图标', x: 28, y: 22, width: 50, height: 50, icon: 'trophy', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext11-reward-title', name: '奖励标题', x: 92, y: 22, width: 320, height: 46, text: '三站估值奖励', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-reward-1', name: '奖励一', x: 30, y: 90, width: 460, height: 34, text: '· 估值地鼠：正好敲到 5 只，触发彩带庆祝', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-reward-2', name: '奖励二', x: 30, y: 132, width: 460, height: 34, text: '· 估值推演台：推演出「进取情景」，点亮星光', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-reward-3', name: '奖励三', x: 30, y: 174, width: 460, height: 34, text: '· 尽调快问：双题全对，解锁投决洞察提示', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext11-reward-note', name: '奖励说明', x: 30, y: 236, width: 460, height: 32, text: '全部为路演互动示例，不作正式投决依据。', style: { fontSize: 16, fontWeight: 500, color: C.faint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rewardStar,
    ],
    { id: 'ext11-reward', name: '三站估值奖励面板', x: 1240, y: 588, width: 520, height: 310 },
  );
  animate(rewardPanel, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });

  const { prev, next, pageNo, footer } = extNav('ext11', '11');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 420 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 420 });

  bindExtKeys(p);
  add(p, kicker, title, sub, ...taskCards, goalPanel, rewardPanel, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '接下来进入第 5 章「沙盘 · 算账」。前面十页把机会、方案、商业模式、竞争、增长、案例、团队和融资计划讲完，这一章请投资人把数字真正算一遍：第 1 站「估值地鼠」用一道除法题决定敲几只地鼠，研发预算 1350 万除以每个核心模块 270 万，答案是 5；第 2 站「估值推演台」拖动增速和 PS 倍数两个滑块，推演 2027 年的目标估值；第 3 站「尽调快问」限时 90 秒完成估值选择题和单位经济填空；最后还有「资金用途投票」，决定 500 万机动预算往哪里投。三张任务卡都可以点按钮直接进入，底部「下一页」也可以按章节顺序开始。',
    goal: '用章节页交代第 5 章「沙盘 · 算账」的四站任务、目标与奖励，让听众从“听路演”切换到“动手算账”。',
    points: [
      '第 1 站估值地鼠：研发预算 1350 万 ÷ 每个核心模块 270 万 = 5，答案是几就敲几只地鼠。',
      '第 2 站估值推演台：2027E ARR = 1.05 亿元 ×（1 + 增速），目标估值 = ARR × PS 倍数。',
      '第 3 站尽调快问：90 秒内完成投前估值选择题与单位经济关键数字填空。',
      '第 4 站资金用途投票：500 万机动预算投向研发 / 市场 / 生态，票数实时累计。',
    ],
    question: '四站里，哪一站最接近投资人尽调时真正会问的问题？为什么？',
    answer: '开放回答。估值推演台对应“下一轮怎么定价”，尽调快问对应“数字是否算得清”，资金用途投票对应“钱怎么花”；都可以用数字回答，而不是用形容词。',
    operation:
      '点击三张任务卡上的「开始第 1 / 2 / 3 站」按钮分别进入第 12、13、14 页；点击「本章玩法」热点查看章节说明；按 F 全屏；点「上一页」回到融资计划，点「下一页」进入估值地鼠。',
    transition: '先从第 1 站「估值地鼠」开始：研发预算 1350 万，每个核心模块 270 万，能同时投几个模块？',
  });
  return p;
}

// ---------------------------------------------------------------- 12 估值地鼠（打地鼠算术计数）
function buildMoleGamePage(): Page {
  const p = page('ext12', '估值地鼠', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 120 });

  const kicker = pageKicker('ext12-kicker', 'GAME 01 / 估值地鼠 · MOLE MATH');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext12-title', '估值地鼠：算出几就敲几只');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext12-sub', '题面：研发预算 1350 万 ÷ 每个核心模块 270 万 = ？得数是几，就敲几只估值地鼠。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext12-num', '12 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const status = t({
    id: 'ext12-status',
    name: '已敲击动态状态',
    x: 1130,
    y: 176,
    width: 640,
    height: 36,
    text: '已敲击 {{seed_ext_mole_hits}} / 5 只',
    style: { fontSize: 22, fontWeight: 700, color: C.gold, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  // 题面面板
  const qIcon = icon({ id: 'ext12-q-icon', name: '题面图标', x: 26, y: 32, width: 56, height: 56, icon: 'sparkles', color: C.gold, strokeWidth: 2 });
  animate(qIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const questionPanel = group(
    [
      shape('roundRect', {
        id: 'ext12-q-bg',
        name: '题面底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 124,
        radius: 24,
        fill: { type: 'linear', color: '#1B2948', color2: '#101B33', angle: 140, opacity: 1 },
        stroke: { color: C.gold, width: 2, opacity: 0.85 },
        shadow: softShadow,
      }),
      qIcon,
      t({ id: 'ext12-q-label', name: '题面小标', x: 100, y: 12, width: 300, height: 28, text: '本关题面', style: { fontSize: 18, fontWeight: 700, color: C.gold, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-q-text', name: '题面算式', x: 100, y: 40, width: 940, height: 52, text: '研发预算 1350 万 ÷ 每个核心模块 270 万 = ？', style: { fontSize: 32, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-q-note', name: '题面提示', x: 26, y: 96, width: 1020, height: 22, text: '提示：先算除法，答案就是你要敲的地鼠数量（场上一共 8 只地鼠）。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext12-question', name: '估值地鼠题面板', x: 120, y: 228, width: 1080, height: 124 },
  );
  animate(questionPanel, 'riseIn', { startMode: 'delay', delay: 240, duration: 520 });

  // 草地板与 8 只地鼠
  const fieldBg = shape('roundRect', {
    id: 'ext12-field-bg',
    name: '地鼠场地底板',
    x: 120,
    y: 372,
    width: 1080,
    height: 520,
    radius: 28,
    fill: { type: 'linear', color: '#16264A', color2: '#0B1528', angle: 160, opacity: 1 },
    stroke: { color: C.line, width: 2, opacity: 1 },
    shadow: cardShadow,
  });
  animate(fieldBg, 'fadeIn', { startMode: 'delay', delay: 280, duration: 460 });
  const fieldTitle = t({
    id: 'ext12-field-title',
    name: '场地标题',
    x: 148,
    y: 384,
    width: 420,
    height: 28,
    text: '每只估值地鼠点一下（共 8 只）',
    style: { fontSize: 18, fontWeight: 600, color: '#9FB0CF', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(fieldTitle, 'fadeIn', { startMode: 'delay', delay: 320, duration: 360 });
  const fieldHint = t({
    id: 'ext12-field-hint',
    name: '场地操作提示',
    x: 700,
    y: 384,
    width: 470,
    height: 28,
    text: '每只地鼠只能敲一次 · 敲多可重新开始',
    style: { fontSize: 16, fontWeight: 500, color: C.faint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(fieldHint, 'fadeIn', { startMode: 'delay', delay: 340, duration: 360 });

  const moleGroups: SceneNode[] = [];
  for (let index = 0; index < 8; index += 1) {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const gx = 156 + col * 258;
    const gy = 424 + row * 224;
    const no = index + 1;
    const hole = shape('ellipse', {
      id: `ext12-hole-${no}`,
      name: `地鼠洞 ${no}`,
      x: 10,
      y: 132,
      width: 200,
      height: 52,
      fill: { type: 'solid', color: '#060C18', color2: '#060C18', angle: 0, opacity: 1 },
      stroke: { color: C.line, width: 2, opacity: 1 },
    });
    const earL = shape('ellipse', { id: `ext12-ear-l-${no}`, name: '地鼠左耳', x: 34, y: 4, width: 46, height: 46, fill: { type: 'solid', color: '#7A4E26', color2: '#7A4E26', angle: 0, opacity: 1 } });
    const earR = shape('ellipse', { id: `ext12-ear-r-${no}`, name: '地鼠右耳', x: 140, y: 4, width: 46, height: 46, fill: { type: 'solid', color: '#7A4E26', color2: '#7A4E26', angle: 0, opacity: 1 } });
    const mole = btn({
      id: `ext12-mole-${no}`,
      name: `地鼠 ${no}`,
      x: 24,
      y: 12,
      width: 172,
      height: 140,
      label: `地鼠 ${no}`,
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: '#A9713A',
        hoverBackground: '#C58A4B',
        textColor: '#FFF7E8',
        fontSize: 23,
        fontWeight: 700,
        radius: 24,
        borderColor: '#5E3B1B',
        borderWidth: 3,
        paddingX: 14,
      },
    });
    const moleGroup = group([hole, earL, earR, mole], { id: `ext12-mole-g-${no}`, name: `地鼠组 ${no}`, x: gx, y: gy, width: 220, height: 190 });
    animate(moleGroup, 'bounceIn', { startMode: 'delay', delay: 320 + index * 60, duration: 520 });
    interact(mole, 'click', [
      act.audio('seed-asset-chime', false),
      act.addVar('seed_ext_mole_hits', '1'),
      act.hide(moleGroup.id, 'pop'),
      act.branch(
        when('seed_ext_mole_hits', 'eq', '5'),
        [
          act.hide('ext12-over', 'none'),
          act.show('ext12-success', 'pop'),
          act.show('ext12-confetti', 'none'),
          act.audio('seed-asset-success', false),
        ],
        [
          act.branch(
            when('seed_ext_mole_hits', 'gt', '5'),
            [act.hide('ext12-success', 'fade'), act.show('ext12-over', 'pop'), act.audio('seed-asset-alert', false)],
            [],
          ),
        ],
      ),
    ]);
    interact(mole, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    moleGroups.push(moleGroup);
  }

  // 右侧规则卡
  const rulePanel = group(
    [
      extCard('ext12-rule-bg', '规则卡底板', 0, 0, 560, 286, C.panel, C.line, 24),
      icon({ id: 'ext12-rule-icon', name: '规则图标', x: 24, y: 18, width: 44, height: 44, icon: 'lightbulb', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext12-rule-title', name: '规则标题', x: 80, y: 18, width: 300, height: 44, text: '怎么玩', style: { fontSize: 25, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-rule-1', name: '规则一', x: 28, y: 72, width: 504, height: 34, text: '① 先读题面，算出 1350 ÷ 270 的答案；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-rule-2', name: '规则二', x: 28, y: 112, width: 504, height: 34, text: '② 答案是几，就点几只地鼠，每只只能敲一次；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-rule-3', name: '规则三', x: 28, y: 152, width: 504, height: 34, text: '③ 正好敲到 5 只触发彩带，敲多了点「重新开始」。', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        id: 'ext12-rule-formula',
        name: '本关算式',
        x: 28,
        y: 206,
        width: 504,
        height: 56,
        text: '本关算式：1350 ÷ 270 = ？',
        padding: 10,
        radius: 14,
        background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
        style: { fontSize: 23, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext12-rule', name: '地鼠闯关规则卡', x: 1240, y: 228, width: 560, height: 286 },
  );
  animate(rulePanel, 'slideInRight', { startMode: 'delay', delay: 300, duration: 540 });

  const progressCard = group(
    [
      extCard('ext12-progress-bg', '计数卡底板', 0, 0, 560, 104, '#16264A', C.line, 22),
      t({ id: 'ext12-progress-label', name: '计数标签', x: 24, y: 10, width: 240, height: 26, text: '本关计数', style: { fontSize: 17, fontWeight: 600, color: '#9FB0CF', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-progress-value', name: '已敲击动态文本', x: 24, y: 34, width: 512, height: 54, text: '已敲击 {{seed_ext_mole_hits}} / 5 只', style: { fontSize: 34, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext12-progress', name: '地鼠计数卡', x: 1240, y: 526, width: 560, height: 104 },
  );
  animate(progressCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 480 });

  // 结果横幅与提示
  const successBanner = group(
    [
      shape('roundRect', {
        id: 'ext12-success-bg',
        name: '成功横幅底板',
        x: 0,
        y: 0,
        width: 560,
        height: 116,
        radius: 24,
        fill: { type: 'linear', color: '#FFD87A', color2: C.gold, angle: 120, opacity: 1 },
        stroke: { color: '#FFE7B0', width: 2, opacity: 1 },
        shadow: { enabled: true, color: C.gold, blur: 28, offsetX: 0, offsetY: 10, opacity: 0.32 },
      }),
      icon({ id: 'ext12-success-icon', name: '成功奖杯', x: 24, y: 28, width: 54, height: 54, icon: 'trophy', color: C.onGold, strokeWidth: 2 }),
      t({ id: 'ext12-success-title', name: '成功标题', x: 92, y: 16, width: 448, height: 42, text: '命中目标！1350 ÷ 270 = 5', style: { fontSize: 26, fontWeight: 700, color: C.onGold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext12-success-desc', name: '成功说明', x: 92, y: 58, width: 448, height: 36, text: '正好敲了 5 只：研发预算可同时投入 5 个核心模块。', style: { fontSize: 16, fontWeight: 600, color: '#4A3A10', valign: 'middle', wrap: true, lineHeight: 1.3 } }),
    ],
    { id: 'ext12-success', name: '命中目标成功横幅（初始隐藏）', x: 1240, y: 642, width: 560, height: 116, visible: false },
  );

  const overTip = t({
    id: 'ext12-over',
    name: '敲多了提示（初始隐藏）',
    x: 1240,
    y: 654,
    width: 560,
    height: 88,
    visible: false,
    text: '敲多啦！得数不是这个，点「重新开始」重敲一遍。',
    padding: 16,
    radius: 20,
    background: { type: 'solid', color: '#4A2018', color2: '#4A2018', angle: 0, opacity: 1 },
    style: { fontSize: 21, fontWeight: 700, color: '#FFD8CC', align: 'center', valign: 'middle', wrap: true, lineHeight: 1.4 },
  });

  const resetBtn = btn({
    id: 'ext12-reset',
    name: '重新开始按钮',
    x: 1240,
    y: 766,
    width: 220,
    height: 54,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#16264A', hoverBackground: '#22335A', textColor: C.gold, fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.gold, borderWidth: 2, paddingX: 16 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 420 });
  interact(resetBtn, 'click', [act.audio('seed-asset-chime', false), act.setVar('seed_ext_mole_hits', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const hintBtn = btn({
    id: 'ext12-hint-btn',
    name: '再看提示按钮',
    x: 1488,
    y: 766,
    width: 220,
    height: 54,
    label: '再看提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFD87A', textColor: C.onGold, fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.gold, borderWidth: 0, paddingX: 16 },
  });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 420 });
  interact(hintBtn, 'click', [act.audio('seed-asset-chime', false), act.toggle('ext12-hint', 'rise')]);
  interact(hintBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(hintBtn, pressClip(hintBtn));

  const hintText = t({
    id: 'ext12-hint',
    name: '算式提示（初始隐藏）',
    x: 1240,
    y: 836,
    width: 560,
    height: 36,
    visible: false,
    text: '提示：1350 ÷ 270 = 5，正好敲 5 只地鼠。',
    style: { fontSize: 19, fontWeight: 600, color: C.teal, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const confetti = effect({
    id: 'ext12-confetti',
    name: '命中彩带特效',
    x: 120,
    y: 228,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [C.coral, C.gold, C.teal, C.ivory],
    count: 56,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext12', '12');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_mole_hits', '0'),
    act.hide('ext12-success', 'none'),
    act.hide('ext12-over', 'none'),
    act.hide('ext12-confetti', 'none'),
    act.hide('ext12-hint', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext12-hint', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext12-hint', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('seed_ext_mole_hits', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, status, questionPanel, fieldBg, fieldTitle, fieldHint, ...moleGroups, rulePanel, progressCard, successBanner, overTip, resetBtn, hintBtn, hintText, confetti, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '第 1 站是「估值地鼠」。题面是：研发预算 1350 万，每个核心模块年投入 270 万，可以同时投入几个模块？先请现场同事口算：1350 ÷ 270 = 5。答案是 5，就点击场地里 5 只地鼠；每敲一只，右上角和右侧计数卡的「已敲击 x / 5」会实时更新。正好敲到 5 只时，会弹出「命中目标」横幅并触发彩带；如果多敲了一只，会提示「敲多啦」，点「重新开始」就能把 8 只地鼠全部放回场地重新来。这个玩法训练的是把预算数字转成可计数的业务动作：研发 45% 也就是 1350 万，能同时养几个核心模块，路演时一问就能答。',
    goal: '用打地鼠算术计数玩法，让听众把「研发预算 1350 万 ÷ 每个核心模块 270 万 = 5 个模块」算清楚、敲准确。',
    points: [
      '题面：1350 ÷ 270 = 5；得数是几，就敲几只估值地鼠，场上一共 8 只。',
      '每次点击：地鼠隐藏并播放动画、变量 seed_ext_mole_hits 累加 1、动态文本「已敲击 x / 5 只」实时更新。',
      '敲到 5 只时 branch 判定达标：弹出成功横幅、触发彩带并播放达成反馈音；超过 5 只则提示重来。',
      '点「重新开始」或按 R 清空计数并重建本页，8 只地鼠全部回到场地。',
    ],
    question: '为什么要把「研发预算 1350 万」拆成「5 个核心模块」来讲？',
    answer: '可计数的投入才能被追踪和验证：5 个模块分别对应编排引擎、连接器、治理中心、智能体市场与数据看板，路演时能说清钱花在哪、产出是什么（示例）。',
    operation:
      '点击任意地鼠完成敲击（每只只能敲一次）；观察右上角与右侧计数卡的「已敲击 x / 5 只」；正好敲 5 只出现成功横幅与彩带，敲多出现提示；点「重新开始」或按 R 重玩本页；点「再看提示」或按 H 切换算式提示；点击空白处收起提示；按 F 全屏；点「上一页」回到沙盘算账，点「下一页」进入估值推演台。',
    transition: '地鼠敲完，我们来到第 2 站「估值推演台」，把增速和 PS 倍数拖一拖，看看 2027 年目标估值能到多少。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 估值推演台（双滑块情景分支）
function buildValuationLabPage(): Page {
  const p = page('ext13', '估值推演台', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext13-kicker', 'LAB 01 / 估值推演台 · VALUATION SIM');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext13-title', '估值推演台：ARR × PS 算出目标估值');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext13-sub', '拖动两个滑块，实时推演 2027 年 ARR 与目标估值，再点「推演情景」看投决判断。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext13-num', '13 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const hintBtn = headerHintButton('ext13-hint', '推演口径');
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 180, duration: 420 });
  wireTipButton(hintBtn, 'ext13-tip');
  const tip = tipPill('ext13-tip', '推演口径提示', 1130, 166, 460, 44, 'ARR = 1.05 亿 ×（1 + 增速）；估值 = ARR × PS', 17);

  // 左侧参数面板
  const growthSlider = slider({
    id: 'ext13-growth',
    name: '2027 年 ARR 同比增速滑块',
    x: 44,
    y: 84,
    width: 792,
    height: 96,
    label: '2027 年 ARR 同比增速',
    min: 20,
    max: 60,
    step: 5,
    value: 35,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'seed_ext_val_growth',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.coral,
    thumbColor: C.gold,
    textColor: C.ivory,
    fontSize: 20,
  });
  const psSlider = slider({
    id: 'ext13-ps',
    name: '目标 PS 倍数滑块',
    x: 44,
    y: 190,
    width: 792,
    height: 96,
    label: '目标 PS 倍数',
    min: 2,
    max: 6,
    step: 0.5,
    value: 4,
    unit: ' 倍',
    decimals: 1,
    showValue: true,
    variableName: 'seed_ext_val_ps',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.teal,
    thumbColor: C.gold,
    textColor: C.ivory,
    fontSize: 20,
  });
  const readout = t({
    id: 'ext13-readout',
    name: '估值动态读数',
    x: 44,
    y: 300,
    width: 792,
    height: 88,
    text: '2027E ARR ≈ {{round(1.05 * (1 + seed_ext_val_growth / 100), 2)}} 亿元 × PS {{seed_ext_val_ps}} 倍 → 目标估值 ≈ {{round(1.05 * (1 + seed_ext_val_growth / 100) * seed_ext_val_ps, 1)}} 亿元',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
    style: { fontSize: 21, fontWeight: 700, color: C.goldSoft, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const runBtn = btn({
    id: 'ext13-run',
    name: '推演情景按钮',
    x: 44,
    y: 404,
    width: 250,
    height: 56,
    label: '推演情景',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 21, radius: 28, paddingX: 18 },
  });
  const runClip = pressClip(runBtn);
  const resetBtn = btn({
    id: 'ext13-reset',
    name: '重置参数按钮',
    x: 310,
    y: 404,
    width: 160,
    height: 56,
    label: '重置参数',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19, radius: 28, paddingX: 14 },
  });
  const resetClip = pressClip(resetBtn);
  const paramNote = t({
    id: 'ext13-param-note',
    name: '参数口径说明',
    x: 44,
    y: 470,
    width: 792,
    height: 28,
    text: '示例口径：2026 ARR 1.05 亿元；PS 倍数参照可比交易中位数 3.2 倍上下浮动。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const paramPanel = group(
    [
      extCard('ext13-param-bg', '参数面板底板', 0, 0, 880, 506, C.panel, C.line, 26),
      icon({ id: 'ext13-param-icon', name: '参数图标', x: 26, y: 20, width: 40, height: 40, icon: 'settings', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext13-param-title', name: '参数面板标题', x: 78, y: 20, width: 420, height: 40, text: '① 设定推演参数', style: { fontSize: 25, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext13-param-hint', name: '参数面板提示', x: 520, y: 26, width: 330, height: 28, text: '拖动滑块，读数实时更新', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      growthSlider,
      psSlider,
      readout,
      runBtn,
      resetBtn,
      paramNote,
    ],
    { id: 'ext13-param', name: '估值推演参数面板', x: 120, y: 228, width: 880, height: 506 },
  );
  animate(paramPanel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });

  // 右侧：待推演面板与三档情景
  const pendingIcon = icon({ id: 'ext13-pending-icon', name: '待推演图标', x: 30, y: 26, width: 52, height: 52, icon: 'target', color: C.gold, strokeWidth: 2 });
  animate(pendingIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const pendingPanel = group(
    [
      extCard('ext13-pending-bg', '待推演底板', 0, 0, 760, 506, C.panel, C.line, 26),
      pendingIcon,
      t({ id: 'ext13-pending-title', name: '待推演标题', x: 96, y: 26, width: 520, height: 48, text: '等待推演', style: { fontSize: 28, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext13-pending-desc', name: '待推演说明', x: 30, y: 96, width: 700, height: 80, text: '拖动左侧滑块设定 2027 年 ARR 增速与目标 PS 倍数，点击「推演情景」，这里会给出对应的估值情景与投决提示。', style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
      shape('rect', { id: 'ext13-legend-bar-1', name: '进取情景标记', x: 30, y: 200, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.teal, color2: C.teal, angle: 0, opacity: 1 } }),
      t({ id: 'ext13-legend-1', name: '进取情景口径', x: 54, y: 198, width: 676, height: 32, text: '进取情景：增速 ≥ 45% 且 PS ≥ 5 倍 → 目标估值 7 亿元以上', style: { fontSize: 18, fontWeight: 600, color: '#B8E8DC', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext13-legend-bar-2', name: '基准情景标记', x: 30, y: 248, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 } }),
      t({ id: 'ext13-legend-2', name: '基准情景口径', x: 54, y: 246, width: 676, height: 32, text: '基准情景：增速 ≥ 35% 且 PS ≥ 4 倍 → 目标估值 5 亿元左右', style: { fontSize: 18, fontWeight: 600, color: C.goldSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext13-legend-bar-3', name: '保守情景标记', x: 30, y: 296, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
      t({ id: 'ext13-legend-3', name: '保守情景口径', x: 54, y: 294, width: 676, height: 32, text: '保守情景：其余参数组合 → 先验证净留存与单位经济，再谈估值', style: { fontSize: 18, fontWeight: 600, color: C.coralPale, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext13-pending-note', name: '待推演口径说明', x: 30, y: 380, width: 700, height: 70, text: '口径：目标估值 = 2027E ARR × 目标 PS 倍数；本页为示例推演，不构成估值承诺。', style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
    ],
    { id: 'ext13-pending', name: '待推演面板', x: 1040, y: 228, width: 760, height: 506 },
  );
  animate(pendingPanel, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });

  const resultSpecs = [
    {
      key: 'high',
      accent: C.teal,
      icon: 'rocket',
      label: '进取情景',
      title: '进取情景：可主动争取更高估值',
      fillA: '#12332F',
      fillB: '#0E2320',
      desc: '若 2027 年 ARR 增速 ≥ 45% 且 PS ≥ 5 倍，2027E 目标估值可达 7 亿元以上；对应本轮 2.5 亿元投后有 3 倍左右空间，可在 B 轮主动定价（示例）。',
      note: '投决提示：进取情景需要「高增速 + 高倍数」同时成立，依赖 2027 Q2 市场 2.0 与 Q4 付费客户 800 家两个里程碑验证。',
      condition: '触发条件：增速 ≥ 45% 且 PS ≥ 5 倍',
    },
    {
      key: 'base',
      accent: C.gold,
      icon: 'target',
      label: '基准情景',
      title: '基准情景：估值落在合理区间',
      fillA: '#1B2948',
      fillB: '#141F3A',
      desc: '增速 35% 左右、PS 4 倍左右时，目标估值约 5~6 亿元；较本轮 2.5 亿元投后约 2 倍空间，关键是达成 1.4 亿元 ARR 里程碑（示例）。',
      note: '投决提示：基准情景下，收入增速与净留存率的持续改善比一次性大单更重要，季度跟踪 NRR 与回本周期。',
      condition: '触发条件：增速 ≥ 35% 且 PS ≥ 4 倍',
    },
    {
      key: 'low',
      accent: C.coral,
      icon: 'warning',
      label: '保守情景',
      title: '保守情景：先验证增长再谈估值',
      fillA: '#3A2118',
      fillB: '#24130E',
      desc: '增速或 PS 偏低时，目标估值不足 5 亿元；建议先验证净留存率与单位经济，再考虑下一轮融资节奏（示例）。',
      note: '投决提示：保守情景并非坏消息，而是提醒把资金投放节奏放慢，把钱先花在能证明 76% 自动化率与 NRR 的项目上。',
      condition: '触发条件：增速 < 35% 或 PS < 4 倍',
    },
  ];
  const resultPanels = resultSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `ext13-${spec.key}-bg`,
          name: `${spec.label}底板`,
          x: 0,
          y: 0,
          width: 760,
          height: 506,
          radius: 26,
          fill: { type: 'linear', color: spec.fillA, color2: spec.fillB, angle: 140, opacity: 1 },
          stroke: { color: spec.accent, width: 2, opacity: 1 },
          shadow: cardShadow,
        }),
        icon({ id: `ext13-${spec.key}-icon`, name: '情景图标', x: 30, y: 24, width: 52, height: 52, icon: spec.icon, color: spec.accent, strokeWidth: 2 }),
        t({ id: `ext13-${spec.key}-label`, name: '情景标签', x: 96, y: 22, width: 400, height: 28, text: spec.label, style: { fontSize: 18, fontWeight: 700, color: spec.accent, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext13-${spec.key}-title`, name: '情景标题', x: 96, y: 50, width: 640, height: 46, text: spec.title, style: { fontSize: 27, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext13-${spec.key}-value`, name: '情景估值动态读数', x: 30, y: 116, width: 700, height: 64, text: '{{round(1.05 * (1 + seed_ext_val_growth / 100), 2)}} 亿元 × {{seed_ext_val_ps}} 倍 ≈ {{round(1.05 * (1 + seed_ext_val_growth / 100) * seed_ext_val_ps, 1)}} 亿元', style: { fontSize: 31, fontWeight: 800, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext13-${spec.key}-desc`, name: '情景说明', x: 30, y: 196, width: 700, height: 100, text: spec.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
        t({ id: `ext13-${spec.key}-note`, name: '投决提示', x: 30, y: 306, width: 700, height: 100, text: spec.note, style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        t({
          id: `ext13-${spec.key}-cond`,
          name: '触发条件',
          x: 30,
          y: 424,
          width: 700,
          height: 52,
          text: spec.condition,
          padding: 10,
          radius: 14,
          background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
          style: { fontSize: 18, fontWeight: 700, color: spec.accent, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `ext13-${spec.key}`, name: `${spec.label}结果面板（初始隐藏）`, x: 1040, y: 228, width: 760, height: 506, visible: false },
    ),
  );

  // 底部：估值锚点速览条
  const statSpecs = [
    { key: '1', value: '1.05 亿元', label: '2026 ARR（示例）', color: C.coral },
    { key: '2', value: '2.4 倍', label: '本轮投后 PS 倍数', color: C.gold },
    { key: '3', value: '3.2 倍', label: '可比交易 PS 中位数', color: C.teal },
    { key: '4', value: '1.42 亿元', label: '2027E ARR 目标（默认参数）', color: C.blue },
  ];
  const statStrip = group(
    [
      extCard('ext13-strip-bg', '估值锚点底板', 0, 0, 1680, 140, C.panel, C.line, 24),
      ...statSpecs.flatMap((spec, index) => [
        t({
          id: `ext13-stat-val-${spec.key}`,
          name: `估值锚点数值 · ${spec.label}`,
          x: 30 + index * 414,
          y: 18,
          width: 380,
          height: 52,
          text: spec.value,
          style: { fontSize: 36, fontWeight: 800, color: spec.color, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext13-stat-label-${spec.key}`,
          name: `估值锚点说明 · ${spec.label}`,
          x: 30 + index * 414,
          y: 76,
          width: 380,
          height: 28,
          text: spec.label,
          style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
    ],
    { id: 'ext13-strip', name: '估值锚点速览条', x: 120, y: 758, width: 1680, height: 140 },
  );
  animate(statStrip, 'riseIn', { startMode: 'delay', delay: 340, duration: 520 });

  const sparkles = effect({
    id: 'ext13-sparkles',
    name: '进取情景星光特效',
    x: 1040,
    y: 228,
    width: 760,
    height: 506,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const verdictActions = (target: 'high' | 'base' | 'low') => {
    const verdict = target === 'high' ? '进取情景' : target === 'base' ? '基准情景' : '保守情景';
    const audio = target === 'high' ? 'seed-asset-success' : target === 'base' ? 'seed-asset-chime' : 'seed-asset-alert';
    return [
      act.hide('ext13-pending', 'none'),
      act.hide('ext13-high', 'none'),
      act.hide('ext13-base', 'none'),
      act.hide('ext13-low', 'none'),
      act.hide('ext13-sparkles', 'none'),
      act.show(`ext13-${target}`, 'rise'),
      act.setVar('seed_ext_val_verdict', verdict),
      ...(target === 'high' ? [act.show('ext13-sparkles', 'none')] : []),
      act.audio(audio, false),
    ];
  };

  interact(runBtn, 'click', [
    act.play('ext13-run', runClip),
    act.hide('ext13-tip', 'fade'),
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_val_growth', 'gte', '45'),
      [act.branch(when('seed_ext_val_ps', 'gte', '5'), verdictActions('high'), verdictActions('base'))],
      [
        act.branch(
          when('seed_ext_val_growth', 'gte', '35'),
          [act.branch(when('seed_ext_val_ps', 'gte', '4'), verdictActions('base'), verdictActions('low'))],
          verdictActions('low'),
        ),
      ],
    ),
  ]);
  interact(runBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(runBtn, runClip);

  interact(resetBtn, 'click', [
    act.play('ext13-reset', resetClip),
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_val_growth', '35'),
    act.setVar('seed_ext_val_ps', '4'),
    act.setVar('seed_ext_val_verdict', '待推演'),
    act.hide('ext13-high', 'none'),
    act.hide('ext13-base', 'none'),
    act.hide('ext13-low', 'none'),
    act.hide('ext13-sparkles', 'none'),
    act.show('ext13-pending', 'fade'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, resetClip);

  const { prev, next, pageNo, footer } = extNav('ext13', '13');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_val_growth', '35'),
    act.setVar('seed_ext_val_ps', '4'),
    act.setVar('seed_ext_val_verdict', '待推演'),
    act.hide('ext13-high', 'none'),
    act.hide('ext13-base', 'none'),
    act.hide('ext13-low', 'none'),
    act.hide('ext13-sparkles', 'none'),
    act.show('ext13-pending', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext13-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext13-tip', 'rise')], { key: 'h' });
  bindExtKeys(p);

  add(p, kicker, title, sub, hintBtn, tip, paramPanel, pendingPanel, ...resultPanels, statStrip, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '第 2 站是「估值推演台」。左边两个滑块：第一个是 2027 年 ARR 同比增速，范围 20% 到 60%，默认 35%；第二个是目标 PS 倍数，范围 2 倍到 6 倍，默认 4 倍。按默认参数算：2026 年 ARR 1.05 亿元，增长 35% 得到 2027E ARR 约 1.42 亿元，乘以 4 倍 PS，目标估值约 5.7 亿元。现在请一位同事把增速拉到 45%、PS 拉到 5 倍，点「推演情景」——会进入进取情景，目标是 7 亿元以上，并点亮星光；把增速或 PS 调低，则会回到基准或保守情景。这个推演想说明：估值不是喊出来的，而是 ARR 和 PS 两个变量乘出来的；本轮 2.5 亿元投后，对应的是 2.4 倍 PS，安全边际来自哪里，一目了然。',
    goal: '用双滑块情景推演，让听众理解「目标估值 = 2027E ARR × PS 倍数」，并能说出进取 / 基准 / 保守三档情景的触发条件。',
    points: [
      '公式：2027E ARR = 2026 ARR 1.05 亿元 ×（1 + 增速）；目标估值 = 2027E ARR × PS 倍数（示例）。',
      '默认参数（增速 35%、PS 4 倍）：2027E ARR 约 1.42 亿元，目标估值约 5.7 亿元。',
      '进取情景：增速 ≥ 45% 且 PS ≥ 5 倍，目标估值 7 亿元以上；基准情景：增速 ≥ 35% 且 PS ≥ 4 倍；其余为保守情景。',
      '本轮投后 2.5 亿元对应 2.4 倍 PS，低于可比交易中位数 3.2 倍，留有安全边际（示例）。',
    ],
    question: '如果只能把增速或 PS 其中一个变量做上去，你会优先选哪一个？为什么？',
    answer: '优先做增速与净留存：PS 由市场给定，ARR 增速与 NRR 由经营决定；2027 年 ARR 达到 1.4 亿元里程碑，估值自然有支撑（示例）。',
    operation:
      '拖动「2027 年 ARR 同比增速」与「目标 PS 倍数」两个滑块，观察读数与右侧面板；点「推演情景」触发三档情景分支；点「重置参数」回到默认 35% / 4 倍；点「推演口径」或按 H 切换口径提示；按 F 全屏；点「上一页」回到估值地鼠，点「下一页」进入尽调快问。',
    transition: '估值能推演到什么区间先放下，下一页用 90 秒快问检验大家的尽调手速：投前估值是多少、单位经济的三组数字还记得吗？',
  });
  return p;
}

// ---------------------------------------------------------------- 14 尽调快问（90 秒计时 + 选择 + 填空）
function buildDiligenceQuizPage(): Page {
  const p = page('ext14', '尽调快问', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 120 });

  const kicker = pageKicker('ext14-kicker', 'GAME 02 / 尽调快问 · DUE DILIGENCE QUIZ');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext14-title', '尽调快问：90 秒算清估值与单位经济');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext14-sub', '90 秒内完成左侧估值选择题与右侧单位经济填空，再点「锁定答案」校验本关成绩。', 960);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext14-num', '14 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const timerLabel = t({
    id: 'ext14-timer-label',
    name: '计时器标签',
    x: 1290,
    y: 172,
    width: 230,
    height: 30,
    text: '90 秒限时挑战',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 180, duration: 360 });
  const clock = timer({
    id: 'ext14-timer',
    name: '90 秒倒计时',
    x: 1540,
    y: 162,
    width: 260,
    height: 96,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ivory, bg: '#16264A', borderColor: C.line, accent: C.gold, fontSize: 30, radius: 18 },
  });
  animate(clock, 'zoomIn', { startMode: 'delay', delay: 220, duration: 460 });

  const verifyBtn = btn({
    id: 'ext14-verify',
    name: '锁定答案校验按钮',
    x: 1088,
    y: 166,
    width: 190,
    height: 46,
    label: '锁定答案',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 19, radius: 23, paddingX: 14 },
  });
  animate(verifyBtn, 'riseIn', { startMode: 'delay', delay: 240, duration: 400 });
  interact(verifyBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_quiz14', 'eq', 'correct'),
      [
        act.branch(
          when('seed_ext_fill14', 'eq', '1'),
          [act.show('ext14-unlock', 'pop'), act.show('ext14-sparkles', 'none'), act.audio('seed-asset-success', false)],
          [act.hide('ext14-unlock', 'fade'), act.hide('ext14-sparkles', 'none')],
        ),
      ],
      [act.hide('ext14-unlock', 'fade'), act.hide('ext14-sparkles', 'none')],
    ),
  ]);
  interact(verifyBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(verifyBtn, pressClip(verifyBtn));

  const unlockText = t({
    id: 'ext14-unlock',
    name: '双题全对提示（初始隐藏）',
    x: 1088,
    y: 220,
    width: 440,
    height: 32,
    visible: false,
    text: '双题全对，尽调洞察已解锁！',
    style: { fontSize: 19, fontWeight: 700, color: C.teal, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const diligenceQuiz = quiz({
    id: 'ext14-quiz',
    name: '投前估值选择题',
    x: 120,
    y: 266,
    width: 840,
    height: 570,
    prefix: '限时快问 · 估值选择题',
    question: 'A 轮投后估值 2.5 亿元、本轮融资 3,000 万元，投前估值约为多少？',
    options: [
      { id: 'ext14-opt-a', text: '2.2 亿元', correct: true },
      { id: 'ext14-opt-b', text: '2.5 亿元', correct: false },
      { id: 'ext14-opt-c', text: '2.8 亿元', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_ext_quiz14',
    explanation: '投后估值 = 投前估值 + 本轮融资，所以投前 = 2.5 − 0.3 = 2.2 亿元；也可以用股权验证：本轮占投后 12%，2.5 × 12% = 0.3 亿元（示例）。',
    correctText: '算对了！投前估值 2.2 亿元，投后 2.5 亿元。',
    wrongText: '再算一次：投后估值减去本轮融资额，才是投前估值。',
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
      questionSize: 23,
      radius: 22,
    },
    shadow: cardShadow,
  });
  animate(diligenceQuiz, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 540 });
  interact(diligenceQuiz, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const econBlank = fillBlank({
    id: 'ext14-fill',
    name: '单位经济关键数字填空',
    x: 1000,
    y: 266,
    width: 800,
    height: 570,
    prefix: '限时快问 · 单位经济填空',
    question: '补全星火单位经济的三组关键数字：',
    blanks: [
      { id: 'ext14-blank-1', label: '① LTV / CAC（倍）', placeholder: '如 4.0', answers: ['4', '4.0', '4倍', '4.0倍', '4.0 倍'], width: 150 },
      { id: 'ext14-blank-2', label: '② 回本周期（个月）', placeholder: '如 14', answers: ['14', '14个月', '14 个月'], width: 150 },
      { id: 'ext14-blank-3', label: '③ 综合毛利率（%）', placeholder: '如 80', answers: ['80', '80%', '80％'], width: 150 },
    ],
    explanation: 'CAC 12 万元、三年 LTV 48 万元 → LTV / CAC = 4.0 倍；回本周期约 14 个月；综合毛利率 80%（示例数据）。',
    correctText: '单位经济三项全对！',
    wrongText: '还有空没填对，回到第 5 页商业模式再核对一次。',
    variableName: 'seed_ext_fill14',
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
      fontSize: 18,
      questionSize: 21,
      radius: 22,
    },
    shadow: cardShadow,
  });
  animate(econBlank, 'slideInRight', { startMode: 'delay', delay: 300, duration: 540 });
  interact(econBlank, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const sparkles = effect({
    id: 'ext14-sparkles',
    name: '双题全对星光特效',
    x: 120,
    y: 266,
    width: 1680,
    height: 570,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext14', '14');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_quiz14', '0'),
    act.setVar('seed_ext_fill14', '0'),
    act.hide('ext14-unlock', 'none'),
    act.hide('ext14-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('seed_ext_quiz14', '0'), act.setVar('seed_ext_fill14', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, timerLabel, clock, verifyBtn, unlockText, diligenceQuiz, econBlank, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '第 3 站是「尽调快问」，90 秒限时挑战。左边选择题：A 轮投后估值 2.5 亿元、本轮融资 3,000 万元，投前估值是多少？投后等于投前加本轮融资，所以投前是 2.5 减 0.3 等于 2.2 亿元；也可以用股权验证，本轮占投后 12%，2.5 乘以 12% 正好是 0.3 亿元。右边填空题考单位经济：CAC 12 万元、三年 LTV 48 万元，LTV / CAC 是 4.0 倍；回本周期约 14 个月；综合毛利率 80%。请大家先点计时器上的开始按钮，左边选完、右边填完，再点「锁定答案」：只有选择题答对、填空也全对，才会出现「尽调洞察已解锁」并点亮星光。',
    goal: '用 90 秒限时选择题与填空，检验听众对投前 / 投后估值和单位经济三组关键数字的掌握。',
    points: [
      '投后估值 = 投前估值 + 本轮融资 → 投前 = 2.5 − 0.3 = 2.2 亿元；2.5 × 12% = 0.3 亿元可交叉验证。',
      '单位经济三组数字：LTV / CAC = 4.0 倍、回本周期约 14 个月、综合毛利率 80%（示例数据）。',
      '选择题答对且填空题全部正确时，点「锁定答案」会显示解锁提示并触发星光特效。',
      '计时器可手动开始 / 暂停 / 重置；点空白或按 R 可重置本页重做。',
    ],
    question: '如果投资人只给你 30 秒解释估值，你会先讲投前还是投后？为什么？',
    answer: '先讲投前 2.2 亿元再把本轮 3,000 万元加上去：投前代表现有业务的价值，本轮资金代表增量；两者之间的 0.3 亿元对应 12% 股权，数字互为验证（示例）。',
    operation:
      '点击计时器上的开始按钮启动 90 秒倒计时；完成左侧选择题与右侧填空题；点击「锁定答案」校验双题结果，双题全对触发星光与解锁提示；按 R 重置本页；按 F 全屏；点「上一页」回到估值推演台，点「下一页」进入资金用途投票。',
    transition: '快问快答通过之后，下一页我们来做一次现场投票：A 轮之后的 500 万机动预算，你最支持加码哪个方向？',
  });
  return p;
}

// ---------------------------------------------------------------- 15 资金用途投票（实时计票）
function buildFundVotePage(): Page {
  const p = page('ext15', '资金用途投票', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext15-kicker', 'GAME 03 / 资金用途投票 · LIVE VOTE');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext15-title', '资金用途投票：500 万机动预算投向哪');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext15-sub', 'A 轮后有 500 万机动预算，三个方向任选其一，可连点几次模拟多票；点「公布结果」看投决建议。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext15-num', '15 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const status = t({
    id: 'ext15-status',
    name: '实时总票数动态文本',
    x: 120,
    y: 214,
    width: 700,
    height: 32,
    text: '实时总票数 {{seed_ext_vote_total}} 票',
    style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const candidates = [
    {
      id: 'ext15-card-1',
      x: 120,
      accent: C.coral,
      hover: '#FF8A70',
      on: C.onCoral,
      icon: 'cpu',
      title: '研发引擎',
      tag: '基础用途：研发 45%',
      desc: '加码编排引擎与治理中心；本轮研发投入占 45%（1350 万），把 76% 自动化率继续推高。',
      varName: 'seed_ext_vote_dev',
    },
    {
      id: 'ext15-card-2',
      x: 680,
      accent: C.gold,
      hover: '#FFD87A',
      on: C.onGold,
      icon: 'users',
      title: '市场标杆',
      tag: '基础用途：市场 30%',
      desc: '加码渠道与标杆客户；本轮市场投入占 30%（900 万），把 800 家付费客户目标打下来。',
      varName: 'seed_ext_vote_mkt',
    },
    {
      id: 'ext15-card-3',
      x: 1240,
      accent: C.teal,
      hover: '#7BEBD3',
      on: C.onTeal,
      icon: 'layers',
      title: '生态模板',
      tag: '基础用途：生态 15%',
      desc: '加码行业模板与连接器生态；本轮生态投入占 15%（450 万），用伙伴覆盖长尾行业。',
      varName: 'seed_ext_vote_eco',
    },
  ];
  const candidateCards: SceneNode[] = candidates.map((cand, index) => {
    const voteBtn = btn({
      id: `${cand.id}-vote`,
      name: '投它一票按钮',
      x: 26,
      y: 304,
      width: 240,
      height: 52,
      label: '投它一票 +1',
      icon: 'thumbsUp',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: {
        background: cand.accent,
        hoverBackground: cand.hover,
        textColor: cand.on,
        fontSize: 20,
        fontWeight: 700,
        radius: 26,
        borderColor: cand.accent,
        borderWidth: 0,
        paddingX: 14,
      },
    });
    const card = group(
      [
        extCard(`${cand.id}-bg`, '候选方向底板', 0, 0, 520, 364, C.panel, C.line, 26),
        shape('rect', { id: `${cand.id}-bar`, name: '候选强调条', x: 26, y: 24, width: 52, height: 6, radius: 3, fill: { type: 'solid', color: cand.accent, color2: cand.accent, angle: 0, opacity: 1 } }),
        icon({
          id: `${cand.id}-icon`,
          name: '候选图标',
          x: 24,
          y: 44,
          width: 56,
          height: 56,
          icon: cand.icon,
          color: cand.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: C.spaceDeep, color2: C.spaceDeep, angle: 0, opacity: 0.45 },
          radius: 16,
        }),
        t({ id: `${cand.id}-title`, name: '候选标题', x: 96, y: 42, width: 400, height: 44, text: cand.title, style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${cand.id}-tag`, name: '用途标签', x: 96, y: 86, width: 400, height: 24, text: cand.tag, style: { fontSize: 16, fontWeight: 600, color: cand.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${cand.id}-desc`, name: '候选说明', x: 26, y: 120, width: 468, height: 84, text: cand.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        t({ id: `${cand.id}-label`, name: '票数标签', x: 26, y: 212, width: 200, height: 26, text: '当前票数', style: { fontSize: 16, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${cand.id}-count`, name: '实时票数动态文本', x: 24, y: 236, width: 300, height: 70, text: `{{${cand.varName}}} 票`, style: { fontSize: 56, fontWeight: 800, color: cand.accent, valign: 'middle', wrap: false, lineHeight: 1.2 } }),
        voteBtn,
        t({ id: `${cand.id}-hint`, name: '多次投票说明', x: 280, y: 314, width: 220, height: 28, text: '可连点几次模拟多票', style: { fontSize: 14, fontWeight: 500, color: C.faint, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: cand.id, name: `资金方向：${cand.title}`, x: cand.x, y: 260, width: 520, height: 364 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 80, duration: 540 });
    const popClip = animate(card, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0 });
    interact(voteBtn, 'click', [
      act.audio('seed-asset-chime', false),
      act.addVar(cand.varName, '1'),
      act.addVar('seed_ext_vote_total', '1'),
      act.play(card.id, popClip.id),
    ]);
    interact(voteBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(voteBtn, pressClip(voteBtn));
    return card;
  });

  const resultText = t({
    id: 'ext15-result',
    name: '计票结果动态文本（初始隐藏）',
    x: 28,
    y: 70,
    width: 1024,
    height: 120,
    visible: false,
    text: `当前领先：{{if(seed_ext_vote_dev >= seed_ext_vote_mkt && seed_ext_vote_dev >= seed_ext_vote_eco, '研发引擎', if(seed_ext_vote_mkt >= seed_ext_vote_eco, '市场标杆', '生态模板'))}}。投决建议：{{if(seed_ext_vote_dev >= seed_ext_vote_mkt && seed_ext_vote_dev >= seed_ext_vote_eco, '研发投入占 45%（1350 万），先把 76% 自动化率与治理中心做深。', if(seed_ext_vote_mkt >= seed_ext_vote_eco, '市场投入占 30%（900 万），优先打 800 家付费客户与标杆案例。', '生态投入占 15%（450 万），用模板与连接器覆盖长尾行业。'))}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.goldSoft, lineHeight: 1.55, wrap: true, valign: 'top' },
  });
  const emptyTip = t({
    id: 'ext15-empty',
    name: '尚未投票提示（初始隐藏）',
    x: 28,
    y: 100,
    width: 1024,
    height: 60,
    visible: false,
    text: '票箱还是空的。先点上方任意方向的「投它一票 +1」，再点「公布结果」。',
    style: { fontSize: 19, fontWeight: 600, color: C.coralPale, valign: 'middle', wrap: true, lineHeight: 1.4 },
  });

  const concludeBtn = btn({
    id: 'ext15-conclude',
    name: '公布计票结果按钮',
    x: 28,
    y: 196,
    width: 250,
    height: 46,
    label: '公布结果',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 19, radius: 23, paddingX: 14 },
  });
  animate(concludeBtn, 'riseIn', { startMode: 'delay', delay: 500, duration: 400 });
  interact(concludeBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_vote_total', 'eq', '0'),
      [act.show('ext15-empty', 'fade'), act.hide('ext15-result', 'none'), act.hide('ext15-sparkles', 'none')],
      [act.hide('ext15-empty', 'none'), act.show('ext15-result', 'rise'), act.show('ext15-sparkles', 'none'), act.audio('seed-asset-success', false)],
    ),
  ]);
  interact(concludeBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(concludeBtn, pressClip(concludeBtn));

  const resetBtn = btn({
    id: 'ext15-reset',
    name: '重置计票按钮',
    x: 294,
    y: 196,
    width: 170,
    height: 46,
    label: '重置计票',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23, paddingX: 12 },
  });
  interact(resetBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_vote_dev', '0'),
    act.setVar('seed_ext_vote_mkt', '0'),
    act.setVar('seed_ext_vote_eco', '0'),
    act.setVar('seed_ext_vote_total', '0'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const resultPanel = group(
    [
      extCard('ext15-result-bg', '计票结果底板', 0, 0, 1080, 252, C.panel, C.line, 24),
      icon({ id: 'ext15-result-icon', name: '计票图标', x: 28, y: 18, width: 42, height: 42, icon: 'chartBar', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext15-result-title', name: '计票结果标题', x: 82, y: 18, width: 600, height: 42, text: '计票结果与投决建议', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      resultText,
      emptyTip,
      concludeBtn,
      resetBtn,
    ],
    { id: 'ext15-result-panel', name: '计票结果面板', x: 120, y: 640, width: 1080, height: 252 },
  );
  animate(resultPanel, 'riseIn', { startMode: 'delay', delay: 480, duration: 520 });

  const ruleHot = hotspot({
    id: 'ext15-hot',
    name: '计票口径热点',
    x: 498,
    y: 16,
    width: 44,
    height: 44,
    label: '口径',
    tip: '计票只统计 500 万机动预算的加码方向；领先方向由三方票数实时比较得出，平票时按研发 > 市场 > 生态的顺序（示例规则）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(ruleHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(ruleHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const rulesPanel = group(
    [
      extCard('ext15-rules-bg', '计票规则底板', 0, 0, 560, 252, C.panel, C.line, 24),
      icon({ id: 'ext15-rules-icon', name: '规则图标', x: 26, y: 18, width: 40, height: 40, icon: 'info', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext15-rules-title', name: '计票规则标题', x: 78, y: 18, width: 300, height: 40, text: '计票规则', style: { fontSize: 23, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext15-rules-1', name: '规则一', x: 26, y: 70, width: 510, height: 30, text: '① 每个方向可多次点击，模拟现场多人投票；', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext15-rules-2', name: '规则二', x: 26, y: 104, width: 510, height: 30, text: '② 票数实时累计，总票数在标题下方同步更新；', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext15-rules-3', name: '规则三', x: 26, y: 138, width: 510, height: 30, text: '③ 点「公布结果」自动判断领先方向与投决建议。', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext15-rules-note', name: '计票口径说明', x: 26, y: 180, width: 510, height: 60, text: '示例口径：机动预算 500 万元，基础用途为研发 45% / 市场 30% / 生态 15% / 运营 10%。', style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      ruleHot,
    ],
    { id: 'ext15-rules', name: '计票规则面板', x: 1240, y: 640, width: 560, height: 252 },
  );
  animate(rulesPanel, 'slideInRight', { startMode: 'delay', delay: 540, duration: 520 });

  const sparkles = effect({
    id: 'ext15-sparkles',
    name: '计票揭晓星光特效',
    x: 120,
    y: 260,
    width: 1680,
    height: 630,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 48,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext15', '15');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_vote_dev', '0'),
    act.setVar('seed_ext_vote_mkt', '0'),
    act.setVar('seed_ext_vote_eco', '0'),
    act.setVar('seed_ext_vote_total', '0'),
    act.hide('ext15-result', 'none'),
    act.hide('ext15-empty', 'none'),
    act.hide('ext15-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, status, ...candidateCards, resultPanel, rulesPanel, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '下一页是「资金用途投票」。A 轮完成后我们预留了 500 万元机动预算，三个方向任选其一：研发引擎、市场标杆、生态模板。每个方向卡上写着基础用途比例：研发 45%、市场 30%、生态 15%，对应 1350 万、900 万、450 万。请现场同事用手机或举手投票，主持人点卡片上的「投它一票 +1」，可连点几次模拟多票；票数会实时跳动，标题下方的「实时总票数」也会同步增加。投完之后点「公布结果」：如果还没人投票会提示先投票；有票时会根据当前票数判断领先方向，并给出投决建议，例如研发领先就建议先把 76% 自动化率与治理中心做深。点「重置计票」可以清空重投。',
    goal: '用现场实时计票，让听众参与决定 500 万机动预算的投向，并理解三个资金方向与业务目标的对应关系。',
    points: [
      '三个方向与基础用途：研发引擎（研发 45%，1350 万）、市场标杆（市场 30%，900 万）、生态模板（生态 15%，450 万），运营预留 10%（300 万）。',
      '每次点击「投它一票 +1」：对应方向票数 +1、总票数 +1，卡片播放弹跳反馈，票数动态文本实时更新。',
      '点「公布结果」：无票时提示先投票；有票时通过 if 表达式比较三方票数，输出领先方向与对应投决建议，并触发星光。',
      '点「重置计票」或按 R 清空全部票数并重建本页。',
    ],
    question: '如果现场投票结果是「生态模板」领先，但研发投入占比最高，你怎么向投资人解释？',
    answer: '票数反映的是“边际资金”的偏好，不是否定基础投入：研发已经占 45% 是基本盘，机动预算加码生态，说明伙伴渠道的确定性正在上升（示例口径）。',
    operation:
      '点击三张方向卡上的「投它一票 +1」多次投票；观察各卡票数与标题下方「实时总票数」；点「公布结果」查看领先方向与投决建议并触发星光；点「重置计票」或按 R 清空；点「口径」热点查看计票规则；按 F 全屏；点「上一页」回到尽调快问，点「下一页」进入对决·答辩章节页。',
    transition: '钱怎么花有了现场答案，接下来进入第 6 章「对决 · 答辩」，正面回答投资人最尖锐的三个问题。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 第 06 章 对决·答辩（章节页）
function buildDuelChapterPage(): Page {
  const p = page('ext16', '答辩对决', { type: 'gradient', color: C.spaceDeep, color2: '#15213F', angle: 140 });

  const kicker = pageKicker('ext16-kicker', 'CHAPTER 06 / 对决 · 答辩 · DUEL');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 460 });
  const title = pageTitle('ext16-title', '答辩对决：守擂、归类、抢排序');
  animate(title, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  const sub = pageSub('ext16-sub', '面对投资人的连环追问，用三场对决把竞品、模式与路演结构练成肌肉记忆。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170, duration: 400 });
  const num = pageNum('ext16-num', '16 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });

  const hot = hotspot({
    id: 'ext16-hot',
    name: '本章玩法热点',
    x: 1124,
    y: 610,
    width: 50,
    height: 50,
    label: '本章玩法',
    tip: '本章共 6 页：竞品选边、商业模式配对、60 秒路演排序、团队‑里程碑记忆配对、客户 ROI 计算器。点任务卡按钮直达前三场，再用「下一页」继续。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 210, duration: 420 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const tasks = [
    {
      id: 'ext16-card-1',
      x: 120,
      icon: 'shield',
      accent: C.coral,
      hover: '#FF8A70',
      on: C.onCoral,
      title: '第 1 场 · 竞品选边答辩',
      tag: '分支 · 三选一',
      desc: '投资人当场发难：巨头也做智能体工作流，怎么答？选一个立场，看反馈。',
      btnLabel: '开始第 1 场',
      target: 'ext17',
      delay: 240,
    },
    {
      id: 'ext16-card-2',
      x: 680,
      icon: 'layers',
      accent: C.gold,
      hover: '#FFD87A',
      on: C.onGold,
      title: '第 2 场 · 商业模式配对',
      tag: '连线 · 五要素',
      desc: '把价值主张、客户细分、收入来源等要素，和星火的真实做法一一配对。',
      btnLabel: '开始第 2 场',
      target: 'ext18',
      delay: 320,
    },
    {
      id: 'ext16-card-3',
      x: 1240,
      icon: 'clock',
      accent: C.teal,
      hover: '#7BEBD3',
      on: C.onTeal,
      title: '第 3 场 · 60 秒路演排序',
      tag: '限时 · 拖拽排序',
      desc: '60 秒内把五句路演稿排成黄金顺序：钩子、痛点、方案、数据、融资。',
      btnLabel: '开始第 3 场',
      target: 'ext19',
      delay: 400,
    },
  ];
  const taskCards: SceneNode[] = tasks.map((task) => {
    const cardBtn = btn({
      id: `${task.id}-btn`,
      name: '进入关卡按钮',
      x: 30,
      y: 244,
      width: 230,
      height: 54,
      label: task.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: {
        background: task.accent,
        hoverBackground: task.hover,
        textColor: task.on,
        fontSize: 21,
        fontWeight: 700,
        radius: 27,
        borderColor: task.accent,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${task.id}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 324,
          radius: 26,
          fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 140, opacity: 1 },
          stroke: { color: C.line, width: 1.5, opacity: 1 },
          shadow: cardShadow,
        }),
        shape('rect', {
          id: `${task.id}-bar`,
          name: '任务强调条',
          x: 30,
          y: 26,
          width: 52,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: task.accent, color2: task.accent, angle: 0, opacity: 1 },
        }),
        icon({
          id: `${task.id}-icon`,
          name: '任务图标',
          x: 30,
          y: 48,
          width: 54,
          height: 54,
          icon: task.icon,
          color: task.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: C.spaceDeep, color2: C.spaceDeep, angle: 0, opacity: 0.45 },
          radius: 16,
        }),
        t({
          id: `${task.id}-title`,
          name: '任务标题',
          x: 100,
          y: 46,
          width: 396,
          height: 42,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-tag`,
          name: '任务类型',
          x: 100,
          y: 88,
          width: 360,
          height: 28,
          text: task.tag,
          style: { fontSize: 18, fontWeight: 600, color: task.accent, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-desc`,
          name: '任务说明',
          x: 30,
          y: 132,
          width: 460,
          height: 96,
          text: task.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' },
        }),
        cardBtn,
      ],
      { id: task.id, name: task.title, x: task.x, y: 228, width: 520, height: 324 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: task.delay, duration: 560 });
    interact(cardBtn, 'click', [act.goto(task.target)]);
    interact(cardBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
    bindPress(cardBtn, pressClip(cardBtn));
    return card;
  });

  const goalPanel = group(
    [
      shape('roundRect', {
        id: 'ext16-goal-bg',
        name: '本章目标底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 150, opacity: 1 },
        stroke: { color: C.line, width: 1.5, opacity: 1 },
        shadow: softShadow,
      }),
      icon({ id: 'ext16-goal-icon', name: '本章目标图标', x: 30, y: 22, width: 44, height: 44, icon: 'flag', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext16-goal-title', name: '本章目标标题', x: 86, y: 22, width: 420, height: 44, text: '本轮目标与玩法', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-goal-line-1', name: '目标一', x: 32, y: 82, width: 1010, height: 36, text: '① 用三方对比表和三选一分支，练会竞品追问的回应结构；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-goal-line-2', name: '目标二', x: 32, y: 126, width: 1010, height: 36, text: '② 用五要素连线配对，把商业模式画布拉到星火身上；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-goal-line-3', name: '目标三', x: 32, y: 170, width: 1010, height: 36, text: '③ 用 60 秒排序、团队记忆配对与 ROI 计算，把答辩素材全串起来。', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-goal-route', name: '本章路线', x: 32, y: 216, width: 1010, height: 32, text: '本章路线：竞品选边 → 商业模式配对 → 路演排序 → 团队记忆配对 → 客户 ROI 计算器。', style: { fontSize: 18, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-goal-note', name: '玩法提示', x: 32, y: 256, width: 1010, height: 32, text: '玩法提示：每场对决都有即时反馈；底部「下一页」可沿章节顺序继续，右上角「本章玩法」可随时查看路线。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext16-goal', name: '本章目标面板', x: 120, y: 588, width: 1080, height: 310 },
  );
  animate(goalPanel, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });

  const rewardStar = shape('star', {
    id: 'ext16-reward-star',
    name: '对决星芒',
    x: 432,
    y: 24,
    width: 52,
    height: 52,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 },
  });
  animate(rewardStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const rewardPanel = group(
    [
      shape('roundRect', {
        id: 'ext16-reward-bg',
        name: '闯关奖励底板',
        x: 0,
        y: 0,
        width: 520,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: '#1B2948', color2: '#101B33', angle: 140, opacity: 1 },
        stroke: { color: C.gold, width: 2, opacity: 1 },
        shadow: cardShadow,
      }),
      icon({ id: 'ext16-reward-icon', name: '奖励图标', x: 28, y: 22, width: 50, height: 50, icon: 'trophy', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext16-reward-title', name: '奖励标题', x: 92, y: 22, width: 320, height: 46, text: '三场对决奖励', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-reward-1', name: '奖励一', x: 30, y: 90, width: 460, height: 34, text: '· 竞品选边：选对立场得 1 分并点亮星光', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-reward-2', name: '奖励二', x: 30, y: 132, width: 460, height: 34, text: '· 要素配对：五对全连对，状态变为「全部连对」', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-reward-3', name: '奖励三', x: 30, y: 174, width: 460, height: 34, text: '· 路演排序：60 秒内把五句话排对，再挑战记忆配对', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext16-reward-note', name: '奖励说明', x: 30, y: 236, width: 460, height: 32, text: '全部为路演互动示例，不作正式投决依据。', style: { fontSize: 16, fontWeight: 500, color: C.faint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rewardStar,
    ],
    { id: 'ext16-reward', name: '三场对决奖励面板', x: 1240, y: 588, width: 520, height: 310 },
  );
  animate(rewardPanel, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });

  const { prev, next, pageNo, footer } = extNav('ext16', '16');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 420 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 420 });

  bindExtKeys(p);
  add(p, kicker, title, sub, ...taskCards, goalPanel, rewardPanel, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '现在进入第 6 章「对决 · 答辩」。前面第 5 章把账算了一遍，这一章专门练“被追问时怎么答”。三场对决：第 1 场「竞品选边答辩」，给出一张三方对比表和投资人追问，请现场选一个回应立场，选对得 1 分并点亮星光；第 2 场「商业模式配对」，把价值主张、客户细分、收入来源、关键资源、渠道通路五个要素和星火的做法连起来；第 3 场「60 秒路演排序」，60 秒内把钩子、痛点、方案、数据、融资五句话排成黄金顺序。后面还有团队‑里程碑记忆配对和客户 ROI 计算器，穿插在章节里。三张任务卡可以点按钮直达，底部「下一页」也可以按顺序开始。',
    goal: '用章节页交代第 6 章「对决 · 答辩」的六页任务路线、目标与奖励，让听众带着“被追问”的视角进入互动。',
    points: [
      '第 1 场竞品选边答辩：三方对比表 + 三选一分支，选对回应立场得 1 分。',
      '第 2 场商业模式配对：价值主张、客户细分、收入来源、关键资源、渠道通路与星火做法一一连线。',
      '第 3 场 60 秒路演排序：限时 60 秒把五句路演稿排成钩子 → 痛点 → 方案 → 数据 → 融资。',
      '后续两页：团队‑里程碑记忆配对、客户 ROI 计算器，把答辩素材延伸到团队与客户价值。',
    ],
    question: '如果投资人只给你 30 秒回应「巨头会不会碾压你们」，你会先说哪一点？',
    answer: '先说差异化的维度（编排深度、治理审计、迁移成本），再用客户案例或数字佐证，最后补充对窗口期的判断；具体可回到上一页的竞品对比表。',
    operation:
      '点击三张任务卡上的「开始第 1 / 2 / 3 场」按钮分别进入第 17、18、19 页；点击「本章玩法」热点查看章节说明；按 F 全屏；点「上一页」回到资金用途投票，点「下一页」进入竞品选边答辩。',
    transition: '先进入第 1 场「竞品选边答辩」：假如巨头明天把智能体工作流免费捆绑，星火该怎么回应？',
  });
  return p;
}

// ---------------------------------------------------------------- 17 竞品选边答辩（三选一分支）
function buildRivalDuelPage(): Page {
  const p = page('ext17', '竞品选边答辩', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext17-kicker', 'GAME 04 / 竞品选边答辩 · RIVAL Q&A');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext17-title', '竞品选边：巨头下场，星火怎么答？');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext17-sub', '先看左侧三方对比表，再替星火选一个回应立场；选错会给出追问，选对得 1 分并点亮星光。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext17-num', '17 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  // 左上：三方对比表
  const rivalTable = table({
    id: 'ext17-table',
    name: '三方对比表（示例数据）',
    x: 120,
    y: 228,
    width: 880,
    height: 280,
    columns: ['维度', '综合协同套件', '开源自建', '星火工作流'],
    rows: [
      ['定位', '办公协同顺带自动化', '工程师自建脚本', '连接 + 编排 + 治理三层底座'],
      ['上线周期', '2~4 周', '3~6 个月', '首个系统 2 天接入（示例）'],
      ['治理审计', '基础权限', '需自建', '内置审计与人工升级'],
      ['计费', '按坐席年付', '服务器 + 人力', '订阅 + 用量 + 生态分成'],
    ],
    columnWeights: [0.8, 1.35, 1.05, 1.7],
    style: {
      headerBg: C.coral,
      headerColor: C.onCoral,
      rowBg: C.panel,
      altRowBg: C.panel2,
      borderColor: C.line,
      borderWidth: 1,
      textColor: '#E7ECF6',
      fontSize: 14,
      headerFontSize: 14,
      paddingX: 12,
      rowHeight: 46,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  animate(rivalTable, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });

  // 左下：两张翻转卡
  const flipSpecs = [
    {
      id: 'ext17-flip-1',
      x: 120,
      frontTitle: '巨头强在哪里？',
      frontBody: '渠道、品牌与办公入口，适合标准化轻场景。\n点击翻面看它的短板。',
      backTitle: '入口不是深度',
      backBody: '跨系统编排、审计留痕与 220+ 连接器仍需第三方补齐；越深的企业流程，越依赖专业底座（示例）。',
      frontBg: C.panel2,
      frontAccent: C.coral,
      backBg: '#3A2118',
      backAccent: C.gold,
    },
    {
      id: 'ext17-flip-2',
      x: 580,
      frontTitle: '开源自建怕什么？',
      frontBody: '省钱，但要自己养治理与连接器。\n点击翻面看隐性成本。',
      backTitle: '隐性成本更高',
      backBody: '治理、审计与 220+ 连接器要自己维护，上线周期以季度计，综合成本往往高于订阅费（示例）。',
      frontBg: '#16263F',
      frontAccent: C.gold,
      backBg: '#12332F',
      backAccent: C.teal,
    },
  ];
  const flipCards: SceneNode[] = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: `对比翻转卡 · ${spec.frontTitle}`,
      x: spec.x,
      y: 540,
      width: 420,
      height: 260,
      radius: 22,
      titleSize: 22,
      bodySize: 16,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ivory, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.ivory, accent: spec.backAccent },
    });
    animate(card, 'riseIn', { startMode: 'delay', delay: 300 + index * 60, duration: 460 });
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio(index === 0 ? 'seed-asset-chime' : 'seed-asset-success', false)]);
    return card;
  });

  // 右侧：投资人追问与三选一分支
  const sceneBg = extCard('ext17-scene-bg', '追问面板底板', 1040, 228, 760, 630, C.panel, C.line, 26);
  animate(sceneBg, 'slideInRight', { startMode: 'delay', delay: 260, duration: 540 });
  const sceneBar = shape('rect', { id: 'ext17-scene-bar', name: '追问强调条', x: 1072, y: 248, width: 52, height: 6, radius: 3, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } });
  animate(sceneBar, 'fadeIn', { startMode: 'delay', delay: 300, duration: 360 });
  const qLabel = t({
    id: 'ext17-q-label',
    name: '追问小标',
    x: 1072,
    y: 264,
    width: 400,
    height: 30,
    text: '投资人追问',
    style: { fontSize: 18, fontWeight: 700, color: C.coral, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(qLabel, 'fadeIn', { startMode: 'delay', delay: 320, duration: 360 });
  const scoreText = t({
    id: 'ext17-score',
    name: '本轮得分动态文本',
    x: 1380,
    y: 264,
    width: 328,
    height: 30,
    text: '本轮得分 {{seed_ext_rival_score}} / 1',
    style: { fontSize: 18, fontWeight: 700, color: C.gold, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(scoreText, 'fadeIn', { startMode: 'delay', delay: 320, duration: 360 });
  const qText = t({
    id: 'ext17-q-text',
    name: '投资人追问题目',
    x: 1072,
    y: 300,
    width: 696,
    height: 84,
    text: '如果巨头明天把智能体工作流免费捆绑进协同套件，星火的护城河还在吗？请选择你的回应立场：',
    style: { fontSize: 22, fontWeight: 600, color: C.ivory, lineHeight: 1.45, wrap: true, valign: 'top' },
  });
  animate(qText, 'riseIn', { startMode: 'delay', delay: 350, duration: 460 });

  const optionSpecs = [
    { key: 'A', y: 396, label: 'A · 拼价格：跟着降价应战，先抢份额', icon: 'arrowDown' },
    { key: 'B', y: 468, label: 'B · 拼差异化：比编排深度 + 治理与迁移成本', icon: 'shield' },
    { key: 'C', y: 540, label: 'C · 避重就轻：巨头不会真做企业流程', icon: 'eyeOff' },
  ];
  const optionBtns: SceneNode[] = optionSpecs.map((spec, index) => {
    const option = btn({
      id: `ext17-opt-${spec.key.toLowerCase()}`,
      name: `回应立场 ${spec.key}`,
      x: 1072,
      y: spec.y,
      width: 696,
      height: 62,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: {
        background: C.panel2,
        hoverBackground: '#25365F',
        textColor: C.ivory,
        fontSize: 19,
        fontWeight: 600,
        radius: 18,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 18,
      },
    });
    animate(option, 'riseIn', { startMode: 'delay', delay: 420 + index * 50, duration: 420 });
    bindPress(option, pressClip(option));
    return option;
  });
  const [optA, optB, optC] = optionBtns;
  if (optA.type === 'button' && optB.type === 'button' && optC.type === 'button') {
    interact(optA, 'click', [
      act.audio('seed-asset-chime', false),
      act.setVar('seed_ext_rival_pick', 'A'),
      act.hide('ext17-right', 'none'),
      act.hide('ext17-fb-c', 'none'),
      act.show('ext17-fb-a', 'pop'),
      act.audio('seed-asset-alert', false),
    ]);
    interact(optB, 'click', [
      act.audio('seed-asset-chime', false),
      act.setVar('seed_ext_rival_pick', 'B'),
      act.branch(when('seed_ext_rival_score', 'eq', '0'), [act.addVar('seed_ext_rival_score', '1')], []),
      act.hide('ext17-fb-a', 'none'),
      act.hide('ext17-fb-c', 'none'),
      act.show('ext17-right', 'pop'),
      act.show('ext17-sparkles', 'none'),
      act.audio('seed-asset-success', false),
    ]);
    interact(optC, 'click', [
      act.audio('seed-asset-chime', false),
      act.setVar('seed_ext_rival_pick', 'C'),
      act.hide('ext17-right', 'none'),
      act.hide('ext17-fb-a', 'none'),
      act.show('ext17-fb-c', 'pop'),
      act.audio('seed-asset-alert', false),
    ]);
  }

  const pickText = t({
    id: 'ext17-pick',
    name: '当前立场动态文本',
    x: 1072,
    y: 606,
    width: 420,
    height: 28,
    text: '你的立场：{{seed_ext_rival_pick|未选择}}',
    style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(pickText, 'fadeIn', { startMode: 'delay', delay: 560, duration: 360 });

  const feedbackSpecs = [
    {
      id: 'ext17-right',
      fill: '#12332F',
      stroke: C.teal,
      accent: C.teal,
      icon: 'check',
      title: '回应到位！差异化不是口号，是成本结构。',
      body: '巨头带来的是入口，不是深度：星火用编排深度、治理审计和 220+ 连接器建立迁移成本，越跑越准、越准越难换（示例）。',
    },
    {
      id: 'ext17-fb-a',
      fill: '#3A2118',
      stroke: C.coral,
      accent: C.coralSoft,
      icon: 'info',
      title: '降价是下策：会稀释 80% 的综合毛利。',
      body: '降价既打不过巨头的现金流，也会伤害估值逻辑；价格战不是 A 轮该回答的问题（示例）。',
    },
    {
      id: 'ext17-fb-c',
      fill: '#3A2118',
      stroke: C.coral,
      accent: C.coralSoft,
      icon: 'warning',
      title: '不可轻敌：窗口期只有约 18 个月。',
      body: '巨头已在 2 个行业试点；回避竞争会让投资人怀疑你对赛道节奏的判断（示例）。',
    },
  ];
  const feedbackPanels: SceneNode[] = feedbackSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '反馈底板',
          x: 0,
          y: 0,
          width: 696,
          height: 150,
          radius: 20,
          fill: { type: 'solid', color: spec.fill, color2: spec.fill, angle: 0, opacity: 1 },
          stroke: { color: spec.stroke, width: 2, opacity: 1 },
          shadow: softShadow,
        }),
        icon({ id: `${spec.id}-icon`, name: '反馈图标', x: 22, y: 20, width: 40, height: 40, icon: spec.icon, color: spec.accent, strokeWidth: 2 }),
        t({ id: `${spec.id}-title`, name: '反馈标题', x: 74, y: 16, width: 600, height: 38, text: spec.title, style: { fontSize: 21, fontWeight: 700, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${spec.id}-body`, name: '反馈说明', x: 24, y: 66, width: 648, height: 70, text: spec.body, style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      ],
      { id: spec.id, name: `回应反馈：${spec.title}（初始隐藏）`, x: 1072, y: 642, width: 696, height: 150, visible: false },
    ),
  );

  const resetBtn = btn({
    id: 'ext17-reset',
    name: '重新选择按钮',
    x: 1072,
    y: 804,
    width: 150,
    height: 40,
    label: '重新选择',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 16, radius: 20, paddingX: 10 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 380 });
  interact(resetBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_rival_pick', ''),
    act.setVar('seed_ext_rival_score', '0'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const hot = hotspot({
    id: 'ext17-hot',
    name: '回答三步法热点',
    x: 1738,
    y: 248,
    width: 46,
    height: 46,
    label: '三步法',
    tip: '① 先承认事实，不回避；② 再说差异化的维度：编排深度、治理与审计；③ 最后用数字或客户案例佐证（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 400 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const sparkles = effect({
    id: 'ext17-sparkles',
    name: '答对立志星光特效',
    x: 1040,
    y: 228,
    width: 760,
    height: 630,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext17', '17');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_rival_pick', ''),
    act.setVar('seed_ext_rival_score', '0'),
    act.hide('ext17-right', 'none'),
    act.hide('ext17-fb-a', 'none'),
    act.hide('ext17-fb-c', 'none'),
    act.hide('ext17-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('seed_ext_rival_pick', ''), act.setVar('seed_ext_rival_score', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, rivalTable, ...flipCards, sceneBg, sceneBar, qLabel, scoreText, qText, ...optionBtns, pickText, hot, resetBtn, ...feedbackPanels, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「竞品选边答辩」。先看左上角三方对比表：综合协同套件靠办公入口顺带做自动化，上线 2 到 4 周，但治理只有基础权限；开源自建要自己养治理和连接器，上线以季度计；星火是连接加编排加治理三层底座，首个系统 2 天接入，内置审计和人工升级，按订阅加用量加生态分成计费。现在看右侧追问：如果巨头明天把智能体工作流免费捆绑进协同套件，星火怎么答？A 选拼价格，会提示降价是下策、会伤毛利；C 选避重就轻，会提示窗口期只有约 18 个月；正确答案是 B：拼差异化，比编排深度加治理与迁移成本，选对得 1 分并点亮星光。下方两张翻转卡补充了巨头与开源各自的短板，可以边讲边翻。想重来就点「重新选择」。',
    goal: '用三方对比表与三选一分支，训练听众在被追问竞品时「承认事实 → 讲差异化维度 → 用数字佐证」的回应结构。',
    points: [
      '三方对比：综合协同套件（入口 + 轻自动化）、开源自建（省钱但治理与连接器要自养）、星火（连接 + 编排 + 治理三层底座，首个系统 2 天接入，示例）。',
      '正确立场 B：拼差异化——编排深度、治理审计、220+ 连接器带来的迁移成本；选 A（降价）伤 80% 毛利，选 C（回避）忽视约 18 个月的窗口期。',
      '选对立场：seed_ext_rival_score 加 1（上限 1 分）、显示绿色反馈、触发星光；选错显示对应追问反馈。',
      '点「重新选择」或按 R 清空立场与得分并重建本页；两张翻转卡可点击翻面看巨头与开源的短板。',
    ],
    question: '如果投资人追问「你说差异化，能证明吗？」，你会补充哪一条证据？',
    answer: '可引用迁移成本与客户结果：220+ 连接器、内置审计留痕、76% 流程无需人工介入、NRR 132%（示例数据）；重点是用可验证的数字回应，而不是形容词。',
    operation:
      '查看左上三方对比表；点击右侧 A / B / C 三个立场按钮查看反馈，选 B 得 1 分并触发星光；点击下方两张翻转卡翻面；点「重新选择」或按 R 重置；点击「三步法」热点查看回应结构；按 F 全屏；点「上一页」回到对决·答辩章节页，点「下一页」进入商业模式配对。',
    transition: '竞品问题有了一套回应结构，下一页把商业模式五要素和星火的做法连起来，看看模式本身是否自洽。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 商业模式要素配对
function buildBusinessModelMatchPage(): Page {
  const p = page('ext18', '商业模式配对', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext18-kicker', 'PRACTICE 01 / 商业模式 · BUSINESS MODEL CANVAS');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext18-title', '商业模式画布：五要素配对');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext18-sub', '把左侧的商业模式要素，与星火实际在做的做法连起来；全部连对即过关。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext18-num', '18 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const status = t({
    id: 'ext18-status',
    name: '配对结果动态文本',
    x: 120,
    y: 212,
    width: 760,
    height: 32,
    text: `配对结果：{{seed_ext_model_match == '1' ? '全部连对，商业模式闭环成立' : (seed_ext_model_match == '0' ? '还有未连对，继续调整' : '待完成，先点左侧要素再点右侧做法')}}`,
    style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const modelMatch = matching({
    id: 'ext18-match',
    name: '商业模式五要素连线配对',
    x: 120,
    y: 254,
    width: 1000,
    height: 528,
    prompt: '连线配对：把商业模式要素与星火的做法连起来',
    leftTitle: '商业模式要素',
    rightTitle: '星火的做法',
    pairs: [
      { id: 'ext18-pair-1', left: '价值主张', right: '从「人找系统」变成「智能体跑流程」' },
      { id: 'ext18-pair-2', left: '客户细分', right: '金融、制造、零售的中大型流程团队' },
      { id: 'ext18-pair-3', left: '收入来源', right: '订阅 + 用量 + 生态分成' },
      { id: 'ext18-pair-4', left: '关键资源', right: '编排引擎、220+ 连接器与治理中心' },
      { id: 'ext18-pair-5', left: '渠道通路', right: '直销大客户 + 咨询实施伙伴' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'seed_ext_model_match',
    explanation: '商业模式画布五要素：价值主张回答「给谁什么价值」，客户细分回答「服务谁」，收入来源回答「怎么收钱」，关键资源回答「靠什么」，渠道通路回答「怎么卖」。',
    correctText: '五对全部连对！商业模式闭环成立。',
    wrongText: '还有没连对的：想想每个要素回答的是「给什么、给谁、怎么收钱、靠什么、怎么卖」。',
    style: {
      promptColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      activeColor: '#25365F',
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      accent: C.coral,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });
  animate(modelMatch, 'slideInLeft', { startMode: 'delay', delay: 240, duration: 540 });
  interact(modelMatch, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const tipCard = group(
    [
      extCard('ext18-tip-bg', '易错点底板', 0, 0, 1000, 106, C.panel, C.line, 22),
      icon({ id: 'ext18-tip-icon', name: '提醒图标', x: 24, y: 30, width: 40, height: 40, icon: 'lightbulb', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext18-tip-line', name: '配对易错点', x: 80, y: 18, width: 896, height: 34, text: '易错点：收入来源是「怎么收钱」（订阅 + 用量 + 生态分成），关键资源是「靠什么」（编排引擎、连接器与治理中心），别连反。', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext18-tip-note', name: '配对提示', x: 80, y: 56, width: 896, height: 32, text: '操作：先点左侧要素，再点右侧做法；点「检查答案」判定，连错可随时重连（示例）。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext18-tip', name: '配对易错点提醒卡', x: 120, y: 794, width: 1000, height: 106 },
  );
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 480 });

  const pricingFlip = flip({
    id: 'ext18-flip',
    name: '翻转卡 · 为什么是订阅 + 用量',
    x: 1160,
    y: 254,
    width: 640,
    height: 250,
    radius: 22,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '为什么是「订阅 + 用量」？',
      body: '纯订阅收不到重度使用的价值，纯用量又难预测收入。\n点击翻面看解法。',
      background: C.panel2,
      color: C.ivory,
      accent: C.coral,
    },
    back: {
      title: '可预测 + 可放量',
      body: '订阅保底、用量放大：经常性收入占 85%、NRR 132%；客户用得越深，收入越稳（示例）。',
      background: '#3A2118',
      color: C.ivory,
      accent: C.gold,
    },
  });
  animate(pricingFlip, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(pricingFlip, 'hoverLift');
  interact(pricingFlip, 'doubleClick', [act.audio('seed-asset-success', false)]);

  const statRows = [
    { key: '1', accent: C.coral, value: '订阅 58%', desc: '经常性收入占比 85%，按坐席年付的基本盘' },
    { key: '2', accent: C.gold, value: '用量 27%', desc: '按任务阶梯计费，客户用得越深收入越大' },
    { key: '3', accent: C.teal, value: '生态 11%', desc: '模板与连接器分成，伙伴覆盖长尾行业' },
  ];
  const canvasHot = hotspot({
    id: 'ext18-hot',
    name: '画布口径热点',
    x: 566,
    y: 16,
    width: 46,
    height: 46,
    label: '口径',
    tip: '商业模式画布九要素中，本页聚焦最关键的五个：价值主张、客户细分、收入来源、关键资源、渠道通路；成本结构见第 5 页收入构成表（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(canvasHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(canvasHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const statsPanel = group(
    [
      extCard('ext18-stats-bg', '模式三句话底板', 0, 0, 640, 368, C.panel, C.line, 24),
      icon({ id: 'ext18-stats-icon', name: '模式图标', x: 26, y: 18, width: 44, height: 44, icon: 'layers', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext18-stats-title', name: '模式三句话标题', x: 82, y: 18, width: 420, height: 44, text: '星火商业模式三句话', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...statRows.flatMap((row, index) => [
        shape('rect', { id: `ext18-row-bar-${row.key}`, name: '收入占比色条', x: 28, y: 90 + index * 74, width: 6, height: 46, radius: 3, fill: { type: 'solid', color: row.accent, color2: row.accent, angle: 0, opacity: 1 } }),
        t({ id: `ext18-row-val-${row.key}`, name: `收入构成 · ${row.value}`, x: 48, y: 84 + index * 74, width: 178, height: 56, text: row.value, style: { fontSize: 26, fontWeight: 800, color: row.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext18-row-desc-${row.key}`, name: `收入构成说明 · ${row.value}`, x: 230, y: 90 + index * 74, width: 386, height: 46, text: row.desc, style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.35 } }),
      ]),
      t({ id: 'ext18-stats-note', name: '收入结构说明', x: 28, y: 306, width: 584, height: 48, text: '实施与培训只占 4%，刻意控制项目制收入；综合毛利率 80%、经常性收入 85%（示例数据）。', style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      canvasHot,
    ],
    { id: 'ext18-stats', name: '星火商业模式三句话面板', x: 1160, y: 532, width: 640, height: 368 },
  );
  animate(statsPanel, 'riseIn', { startMode: 'delay', delay: 360, duration: 500 });
  animate(canvasHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });

  const { prev, next, pageNo, footer } = extNav('ext18', '18');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('seed_ext_model_match', '')]);
  interact(p, 'keyDown', [act.setVar('seed_ext_model_match', ''), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, status, modelMatch, tipCard, pricingFlip, statsPanel, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做「商业模式画布：五要素配对」。左侧是五个要素，右侧是星火的做法，请现场同事先点左侧、再点右侧完成连线：价值主张对应「从人找系统变成智能体跑流程」；客户细分对应「金融、制造、零售的中大型流程团队」；收入来源对应「订阅 + 用量 + 生态分成」；关键资源对应「编排引擎、220+ 连接器与治理中心」；渠道通路对应「直销大客户 + 咨询实施伙伴」。五对全部连对，上方状态会变成「全部连对，商业模式闭环成立」。右侧翻转卡解释为什么定价是订阅加用量：订阅保底、用量放大，经常性收入占 85%、NRR 132%；下方三句话把收入结构再说一遍：订阅 58%、用量 27%、生态 11%，实施与培训只占 4%。',
    goal: '通过五要素连线配对，让听众把商业模式画布的核心要素与星火的具体做法一一对应，理解模式为何自洽。',
    points: [
      '价值主张 ↔「从人找系统变成智能体跑流程」；客户细分 ↔ 金融、制造、零售的中大型流程团队。',
      '收入来源 ↔「订阅 + 用量 + 生态分成」；关键资源 ↔ 编排引擎、220+ 连接器与治理中心；渠道通路 ↔ 直销大客户 + 咨询实施伙伴。',
      '定价逻辑：订阅 58%、用量 27%、生态 11%，实施与培训仅 4%；经常性收入 85%、综合毛利率 80%（示例）。',
      '配对状态由 seed_ext_model_match 动态显示：进行中为待完成，连对显示全部连对，连错显示还有未连对。',
    ],
    question: '如果把「实施与培训」做成主要收入，商业模式会变成什么样？',
    answer: '会变成项目制咨询公司：收入不可预测、毛利率从 80% 掉向 46%、估值倍数被拉低；所以星火刻意把它控制在 4% 以内，用订阅和用量放量（示例）。',
    operation:
      '先点左侧商业模式要素，再点右侧星火做法完成连线；点「检查答案」查看配对结果与解析；点击右侧翻转卡看「为什么是订阅 + 用量」；点击「口径」热点查看画布说明；按 R 重置配对；按 F 全屏；点「上一页」回到竞品选边答辩，点「下一页」进入 60 秒路演排序。',
    transition: '模式要素都对上了，下一页换一种考法：60 秒限时，把五句路演稿拖成黄金顺序。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 60 秒路演排序挑战
function buildPitchOrderPage(): Page {
  const p = page('ext19', '路演排序挑战', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 120 });

  const kicker = pageKicker('ext19-kicker', 'GAME 05 / 限时路演 · PITCH ORDER');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext19-title', '60 秒路演：把五句话排成黄金结构');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext19-sub', '启动 60 秒倒计时，把五句路演稿按「钩子 → 痛点 → 方案 → 数据 → 融资」排好。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext19-num', '19 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const pitchSort = sortable({
    id: 'ext19-sort',
    name: '60 秒路演讲稿排序',
    x: 120,
    y: 228,
    width: 900,
    height: 660,
    prompt: '拖拽排序：把五句路演稿排成 60 秒黄金顺序',
    items: [
      { id: 'ext19-item-1', text: '钩子：我们让每个团队都拥有自己的智能体工作流。' },
      { id: 'ext19-item-2', text: '痛点：企业流程仍靠人搬运，窗口期只有约 18 个月（示例）。' },
      { id: 'ext19-item-3', text: '方案：连接 + 编排 + 治理三层底座，76% 流程无需人工介入。' },
      { id: 'ext19-item-4', text: '数据：ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍（示例）。' },
      { id: 'ext19-item-5', text: '融资：本轮融资 3000 万元、出让 12%，投向研发与市场。' },
    ],
    correctOrder: ['ext19-item-1', 'ext19-item-2', 'ext19-item-3', 'ext19-item-4', 'ext19-item-5'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'seed_ext_pitch_sort',
    explanation: '60 秒路演黄金顺序：先钩子（一句话说清价值）→ 痛点（为什么是现在）→ 方案（怎么做 + 证据）→ 数据（增长与单位经济）→ 融资（要多少、怎么花）。',
    correctText: '排序正确！五句话讲完一场 60 秒路演。',
    wrongText: '顺序还不对：先说是谁、解决什么，再讲证据与诉求。',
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
  animate(pitchSort, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  interact(pitchSort, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const resetBtn = btn({
    id: 'ext19-reset',
    name: '重置本页按钮',
    x: 1088,
    y: 388,
    width: 180,
    height: 44,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 22, paddingX: 12 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 420, duration: 400 });
  interact(resetBtn, 'click', [act.audio('seed-asset-chime', false), act.setVar('seed_ext_pitch_sort', ''), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const timerPanel = group(
    [
      extCard('ext19-timer-bg', '倒计时底板', 0, 0, 740, 230, C.panel, C.line, 24),
      shape('rect', { id: 'ext19-timer-bar', name: '倒计时强调条', x: 28, y: 20, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
      t({ id: 'ext19-timer-title', name: '倒计时标题', x: 28, y: 36, width: 360, height: 34, text: '60 秒路演排序', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext19-timer-desc', name: '倒计时说明', x: 28, y: 78, width: 350, height: 72, text: '点右侧计时器上的开始键启动；60 秒内把左侧五句话拖成黄金顺序。', style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'top' } }),
    ],
    { id: 'ext19-timer-panel', name: '倒计时面板', x: 1060, y: 228, width: 740, height: 230 },
  );
  animate(timerPanel, 'riseIn', { startMode: 'delay', delay: 260, duration: 480 });

  const pitchClock = timer({
    id: 'ext19-timer',
    name: '60 秒倒计时',
    x: 1460,
    y: 270,
    width: 310,
    height: 128,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ivory, bg: '#16264A', borderColor: C.line, accent: C.gold, fontSize: 36, radius: 20 },
  });
  animate(pitchClock, 'zoomIn', { startMode: 'delay', delay: 300, duration: 460 });

  const pitchHot = hotspot({
    id: 'ext19-hot',
    name: '排序口诀热点',
    x: 1738,
    y: 488,
    width: 42,
    height: 42,
    label: '口诀',
    tip: '60 秒路演口诀：先钩子、再痛点、后方案、摆数据、提融资；每句话控制在 10~15 秒，最后留 5 秒说清诉求（示例建议）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(pitchHot, 'zoomIn', { startMode: 'delay', delay: 380, duration: 400 });
  interact(pitchHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(pitchHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const pitchSteps = stepper({
    id: 'ext19-steps',
    name: '路演黄金结构步骤条',
    x: 26,
    y: 64,
    width: 688,
    height: 336,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: false,
    variableName: '',
    steps: [
      { id: 'ext19-step-1', title: '钩子', desc: '一句话说清为谁解决什么问题', icon: 'zap' },
      { id: 'ext19-step-2', title: '痛点', desc: '为什么是现在：窗口期约 18 个月', icon: 'target' },
      { id: 'ext19-step-3', title: '方案', desc: '连接 + 编排 + 治理，76% 流程无需人工介入', icon: 'layers' },
      { id: 'ext19-step-4', title: '数据', desc: 'ARR 1.05 亿、NRR 132%、LTV / CAC 4.0 倍', icon: 'chartLine' },
      { id: 'ext19-step-5', title: '融资', desc: '3000 万、出让 12%，投向研发与市场', icon: 'briefcase' },
    ],
    style: {
      accent: C.coral,
      doneColor: C.teal,
      lineColor: C.line,
      titleColor: C.ivory,
      descColor: C.body,
      cardBg: C.panel,
      borderColor: C.line,
      titleSize: 18,
      descSize: 13,
      radius: 14,
    },
  });
  const stepsPanel = group(
    [
      extCard('ext19-steps-bg', '黄金结构底板', 0, 0, 740, 400, C.panel, C.line, 24),
      icon({ id: 'ext19-steps-icon', name: '结构图标', x: 26, y: 16, width: 38, height: 38, icon: 'layers', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext19-steps-title', name: '黄金结构标题', x: 74, y: 16, width: 360, height: 38, text: '路演黄金结构（对照检查）', style: { fontSize: 22, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      pitchSteps,
    ],
    { id: 'ext19-steps-panel', name: '路演黄金结构面板', x: 1060, y: 474, width: 740, height: 400 },
  );
  animate(stepsPanel, 'riseIn', { startMode: 'delay', delay: 340, duration: 500 });

  const { prev, next, pageNo, footer } = extNav('ext19', '19');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('seed_ext_pitch_sort', '')]);
  interact(p, 'keyDown', [act.setVar('seed_ext_pitch_sort', ''), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, pitchSort, timerPanel, pitchClock, resetBtn, stepsPanel, pitchHot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '第 3 场是「60 秒路演排序」。左侧五张卡片已经被打乱，请一位同事点右侧计时器的开始键，60 秒内把它们拖成黄金顺序：第一句是钩子——我们让每个团队都拥有自己的智能体工作流；第二句是痛点——企业流程仍靠人搬运，窗口期只有约 18 个月；第三句是方案——连接、编排、治理三层底座，76% 流程无需人工介入；第四句是数据——ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍；第五句是融资——本轮融资 3000 万元、出让 12%，投向研发与市场。排好后点「检查答案」看结果。右侧步骤条就是这五步的对照清单，记不住的可以点「口诀」热点看提示。',
    goal: '用 60 秒限时拖拽排序，让听众掌握路演稿「钩子 → 痛点 → 方案 → 数据 → 融资」的黄金结构，并能在 1 分钟内完成提炼。',
    points: [
      '黄金顺序：钩子（为谁解决什么）→ 痛点（为什么是现在）→ 方案（怎么做 + 证据）→ 数据（增长与单位经济）→ 融资（要多少、怎么花）。',
      '五句对应内容：智能体工作流、窗口期约 18 个月、76% 流程无需人工介入、ARR 1.05 亿 / NRR 132% / LTV-CAC 4.0、3000 万 / 12%。',
      '排序正确时变量 seed_ext_pitch_sort 记为 1 并显示正确反馈；错误时可以调整后重新检查。',
      '计时器可手动开始 / 暂停 / 重置；点「重置本页」或按 R 会重排卡片并重置计时。',
    ],
    question: '如果听众只记住一句话，你希望是五句里的哪一句？为什么？',
    answer: '钩子最关键：一句话说清价值主张，后面的痛点、方案、数据、融资都围绕它展开；路演的第一句决定对方愿不愿意继续听（示例观点）。',
    operation:
      '点击计时器上的开始键启动 60 秒倒计时；拖动左侧五张卡片调整顺序，点「检查答案」验证；点击「口诀」热点查看排序提示；点「重置本页」或按 R 重新开始；按 F 全屏；点「上一页」回到商业模式配对，点「下一页」进入团队‑里程碑记忆配对。',
    transition: '路演稿的顺序理清了，下一页把镜头转向人和里程碑：做一次团队与里程碑的记忆配对。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 团队‑里程碑记忆配对
function buildTeamMemoryPage(): Page {
  const p = page('ext20', '团队里程碑配对', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext20-kicker', 'GAME 06 / 团队与里程碑 · MATCH & MEMORY');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext20-title', '团队与里程碑：把人和关键节点记住');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext20-sub', '先做四组连线配对，再翻两张记忆卡，把星火的团队底色与 24 个月里程碑记牢。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext20-num', '20 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const status = t({
    id: 'ext20-status',
    name: '配对结果动态文本',
    x: 120,
    y: 212,
    width: 760,
    height: 32,
    text: `配对结果：{{seed_ext_team_match == '1' ? '全部连对，人和节点都对上了' : (seed_ext_team_match == '0' ? '还有未连对，继续调整' : '待完成，先点左侧人物或里程碑')}}`,
    style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 200, duration: 400 });

  const teamMatch = matching({
    id: 'ext20-match',
    name: '团队与里程碑记忆配对',
    x: 120,
    y: 254,
    width: 1000,
    height: 528,
    prompt: '连线配对：把团队成员与里程碑和对应的描述连起来',
    leftTitle: '团队与里程碑',
    rightTitle: '职责与成果',
    pairs: [
      { id: 'ext20-pair-1', left: '林知远 · 创始人 / CEO', right: '前头部云厂商智能体平台负责人，主导 3 次 0→1' },
      { id: 'ext20-pair-2', left: '周予安 · CTO', right: '分布式编排引擎作者，220+ 连接器架构负责人' },
      { id: 'ext20-pair-3', left: '2027 Q2 里程碑', right: '发布智能体市场 2.0 与治理中心' },
      { id: 'ext20-pair-4', left: '2027 Q4 里程碑', right: '付费客户突破 800 家' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'seed_ext_team_match',
    explanation: '团队：林知远（CEO）负责战略与融资，周予安（CTO）负责编排引擎与连接器架构；里程碑：2027 Q1 完成 A 轮交割与到账，Q2 发布市场 2.0 与治理中心，Q4 付费客户突破 800 家，2028 Q2 ARR 达到 1.4 亿元（示例）。',
    correctText: '四组全部连对！人和关键节点都对上了。',
    wrongText: '还有配对不正确：想想人物负责什么、里程碑发生在哪个季度。',
    style: {
      promptColor: C.ivory,
      textColor: '#E4EAF5',
      cardBg: C.panel,
      cardBorder: C.line,
      activeColor: '#25365F',
      correctColor: '#22B890',
      wrongColor: '#FF7A7A',
      accent: C.coral,
      fontSize: 18,
      radius: 16,
    },
    shadow: cardShadow,
  });
  animate(teamMatch, 'slideInLeft', { startMode: 'delay', delay: 260, duration: 540 });
  interact(teamMatch, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const tipCard = group(
    [
      extCard('ext20-tip-bg', '记忆提醒底板', 0, 0, 1000, 106, C.panel, C.line, 22),
      icon({ id: 'ext20-tip-icon', name: '提醒图标', x: 24, y: 30, width: 40, height: 40, icon: 'lightbulb', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext20-tip-line-1', name: '团队记忆口诀', x: 80, y: 16, width: 896, height: 34, text: '团队口诀：一个定方向（CEO 负责战略与融资），一个守引擎（CTO 负责编排引擎与连接器）。', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext20-tip-line-2', name: '里程碑记忆口诀', x: 80, y: 56, width: 896, height: 32, text: '里程碑口诀：Q1 交割 → Q2 市场 2.0 → Q4 客户 800 家 → 2028 Q2 ARR 1.4 亿元（示例）。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext20-tip', name: '团队与里程碑记忆提醒卡', x: 120, y: 794, width: 1000, height: 106 },
  );
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 460, duration: 480 });

  const flipSpecs = [
    {
      id: 'ext20-flip-1',
      y: 254,
      frontTitle: '林知远：为什么是我？',
      frontBody: '连续创业者，前头部云厂商智能体平台负责人，主导过 3 次 0→1。\n点击翻面看团队底色。',
      backTitle: '从 0 到 1 三次',
      backBody: '2018–2023 年带队把企业流程自动化产品做到 2,000 家企业客户；2024 年创立星火智能（示例）。',
      frontBg: C.panel2,
      frontAccent: C.coral,
      backBg: '#3A2118',
      backAccent: C.gold,
    },
    {
      id: 'ext20-flip-2',
      y: 514,
      frontTitle: '周予安：技术护城河在哪？',
      frontBody: '分布式编排引擎作者，220+ 连接器与治理中心架构负责人。\n点击翻面看技术判断。',
      backTitle: '编排引擎是心脏',
      backBody: '自研 DAG 调度 + 失败重试 + 审计留痕，单集群稳定支撑 1.2 亿次/月任务执行（示例）。',
      frontBg: '#16263F',
      frontAccent: C.gold,
      backBg: '#12332F',
      backAccent: C.teal,
    },
  ];
  const flipCards: SceneNode[] = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: `团队记忆翻转卡 · ${spec.frontTitle}`,
      x: 1160,
      y: spec.y,
      width: 640,
      height: 244,
      radius: 22,
      titleSize: 23,
      bodySize: 17,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: C.ivory, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.ivory, accent: spec.backAccent },
    });
    animate(card, 'slideInRight', { startMode: 'delay', delay: 320 + index * 60, duration: 500 });
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio(index === 0 ? 'seed-asset-chime' : 'seed-asset-success', false)]);
    return card;
  });

  const mnemonicStar = shape('star', {
    id: 'ext20-mnemonic-star',
    name: '口诀星芒',
    x: 26,
    y: 14,
    width: 34,
    height: 34,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 },
  });
  animate(mnemonicStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const soundBtn = btn({
    id: 'ext20-sound',
    name: '听口诀按钮',
    x: 444,
    y: 60,
    width: 168,
    height: 44,
    label: '听口诀',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: C.gold, hoverBackground: '#FFD87A', textColor: C.onGold, fontSize: 18, fontWeight: 700, radius: 22, borderColor: C.gold, borderWidth: 0, paddingX: 14 },
  });
  interact(soundBtn, 'click', [act.audio('seed-asset-chime', false)]);
  interact(soundBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(soundBtn, pressClip(soundBtn));

  const mnemonic = group(
    [
      shape('roundRect', {
        id: 'ext20-mnemonic-bg',
        name: '记忆口诀底板',
        x: 0,
        y: 0,
        width: 640,
        height: 126,
        radius: 22,
        fill: { type: 'linear', color: '#1B2948', color2: '#101B33', angle: 140, opacity: 1 },
        stroke: { color: C.gold, width: 2, opacity: 1 },
        shadow: cardShadow,
      }),
      mnemonicStar,
      t({ id: 'ext20-mnemonic-title', name: '口诀标题', x: 70, y: 12, width: 240, height: 36, text: '记忆口诀', style: { fontSize: 21, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext20-mnemonic-line-1', name: '口诀一', x: 26, y: 46, width: 410, height: 32, text: '一个定方向，一个守引擎；', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext20-mnemonic-line-2', name: '口诀二', x: 26, y: 80, width: 410, height: 32, text: '先交割，再发版，后放量。', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      soundBtn,
    ],
    { id: 'ext20-mnemonic', name: '团队记忆口诀卡', x: 1160, y: 774, width: 640, height: 126 },
  );
  animate(mnemonic, 'riseIn', { startMode: 'delay', delay: 520, duration: 480 });
  animate(soundBtn, 'riseIn', { startMode: 'delay', delay: 600, duration: 380 });

  const hot = hotspot({
    id: 'ext20-hot',
    name: '配对规则热点',
    x: 1738,
    y: 268,
    width: 46,
    height: 46,
    label: '规则',
    tip: '先点左侧人物或里程碑，再点右侧对应的描述即可配对；全部连对后点「检查答案」。双击配对面板可播放提示音。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 220, duration: 400 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const { prev, next, pageNo, footer } = extNav('ext20', '20');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('seed_ext_team_match', '')]);
  interact(p, 'keyDown', [act.setVar('seed_ext_team_match', ''), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, status, teamMatch, ...flipCards, tipCard, mnemonic, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做「团队与里程碑记忆配对」。左侧四张卡：林知远（创始人 / CEO）对应前头部云厂商智能体平台负责人、主导 3 次 0 到 1；周予安（CTO）对应分布式编排引擎作者、220+ 连接器架构负责人；2027 Q2 里程碑对应发布智能体市场 2.0 与治理中心；2027 Q4 里程碑对应付费客户突破 800 家。请现场同事先点左侧、再点右侧完成连线，全部连对后上方状态会变成「全部连对，人和节点都对上了」。右侧两张翻转卡补充团队底色：林知远三次 0 到 1、服务过 2,000 家企业客户；周予安自研 DAG 调度、失败重试与审计留痕，单集群支撑 1.2 亿次/月任务执行。下方口诀卡再念一遍：一个定方向，一个守引擎；先交割，再发版，后放量。',
    goal: '用连线配对与翻转卡，让听众记住两位核心创始人的分工与 24 个月内的关键里程碑，理解团队与里程碑能对上。',
    points: [
      '林知远（创始人 / CEO）↔ 前头部云厂商智能体平台负责人，主导 3 次 0→1；周予安（CTO）↔ 分布式编排引擎作者、220+ 连接器架构负责人（示例）。',
      '2027 Q2 里程碑 ↔ 发布智能体市场 2.0 与治理中心；2027 Q4 里程碑 ↔ 付费客户突破 800 家。',
      '完整里程碑：2027 Q1 交割与到账 → Q2 市场 2.0 与治理中心 → Q4 客户 800 家 → 2028 Q2 ARR 1.4 亿元（示例）。',
      '右侧两张翻转卡讲团队底色，下方口诀卡可点「听口诀」播放提示音；配对状态由 seed_ext_team_match 动态显示。',
    ],
    question: '投资人常说“投资就是投人”，你会用哪一条经历证明团队能做成这件事？',
    answer: '用可验证的结果回答：林知远带队服务过 2,000 家企业客户、完成 3 次 0→1；周予安自研编排引擎支撑 1.2 亿次/月任务；两人一个定方向、一个守引擎，分工互补（示例）。',
    operation:
      '先点左侧团队成员或里程碑，再点右侧对应描述完成连线；点「检查答案」查看配结果与解析；点击右侧两张翻转卡翻面；点「听口诀」播放提示音；点击「规则」热点查看操作方法；按 R 重置配对；按 F 全屏；点「上一页」回到 60 秒路演排序，点「下一页」进入客户 ROI 计算器。',
    transition: '团队和里程碑记牢了，下一页把视角切到客户：一家 500 人的企业用星火，一年到底能省多少钱？',
  });
  return p;
}

// ---------------------------------------------------------------- 21 客户 ROI 计算器（双滑块 + 分支）
function buildRoiLabPage(): Page {
  const p = page('ext21', '客户ROI计算器', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 120 });

  const kicker = pageKicker('ext21-kicker', 'LAB 02 / 客户价值 · ROI CALCULATOR');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext21-title', '客户 ROI：一家 500 人企业能省多少');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext21-sub', '拖动员工规模与时薪滑块，算出年化节省与投资回报倍数，再点「测算 ROI」看结论。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext21-num', '21 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const hintBtn = headerHintButton('ext21-hint', '测算口径');
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 180, duration: 420 });
  wireTipButton(hintBtn, 'ext21-tip');
  const tip = tipPill('ext21-tip', '测算口径提示', 1130, 166, 460, 44, '年化节省 = 人数 × 3 小时 × 46 周 × 时薪 × 50%', 17);

  const peopleSlider = slider({
    id: 'ext21-people',
    name: '企业员工规模滑块',
    x: 44,
    y: 84,
    width: 792,
    height: 96,
    label: '企业员工规模',
    min: 200,
    max: 2000,
    step: 50,
    value: 500,
    unit: ' 人',
    decimals: 0,
    showValue: true,
    variableName: 'seed_ext_roi_people',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.coral,
    thumbColor: C.gold,
    textColor: C.ivory,
    fontSize: 20,
  });
  const rateSlider = slider({
    id: 'ext21-rate',
    name: '人均综合时薪滑块',
    x: 44,
    y: 190,
    width: 792,
    height: 96,
    label: '人均综合时薪',
    min: 60,
    max: 160,
    step: 10,
    value: 100,
    unit: ' 元',
    decimals: 0,
    showValue: true,
    variableName: 'seed_ext_roi_rate',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.teal,
    thumbColor: C.gold,
    textColor: C.ivory,
    fontSize: 20,
  });
  const readout = t({
    id: 'ext21-readout',
    name: 'ROI 动态读数',
    x: 44,
    y: 300,
    width: 792,
    height: 96,
    text: '年化节省 ≈ {{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000, 0)}} 万元 · 年订阅费 80 万元 → 回报约 {{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000 / 80, 1)}} 倍',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
    style: { fontSize: 21, fontWeight: 700, color: C.goldSoft, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const readoutNote = t({
    id: 'ext21-readout-note',
    name: 'ROI 假设说明',
    x: 44,
    y: 410,
    width: 792,
    height: 46,
    text: '假设：每人每周节省 3 小时、全年 46 周、50% 工时可自动化、年订阅费 80 万元（示例口径，非承诺值）。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.4, wrap: true, valign: 'middle' },
  });
  const runBtn = btn({
    id: 'ext21-run',
    name: '测算 ROI 按钮',
    x: 44,
    y: 486,
    width: 250,
    height: 56,
    label: '测算 ROI',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 21, radius: 28, paddingX: 18 },
  });
  const runClip = pressClip(runBtn);
  const resetBtn = btn({
    id: 'ext21-reset',
    name: '重置参数按钮',
    x: 310,
    y: 486,
    width: 160,
    height: 56,
    label: '重置参数',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19, radius: 28, paddingX: 14 },
  });
  const resetClip = pressClip(resetBtn);
  const defaultNote = t({
    id: 'ext21-default-note',
    name: '默认参数说明',
    x: 490,
    y: 492,
    width: 346,
    height: 44,
    text: '默认 500 人 / 100 元：年化节省约 345 万元',
    style: { fontSize: 16, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  const roiHot = hotspot({
    id: 'ext21-hot',
    name: 'ROI 口径热点',
    x: 804,
    y: 20,
    width: 46,
    height: 46,
    label: '口径',
    tip: '年化节省 = 员工数 × 每周节省 3 小时 × 46 周 × 时薪 × 50% 可自动化率；回报倍数 = 年化节省 ÷ 年订阅费 80 万元（示例假设）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(roiHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(roiHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const paramPanel = group(
    [
      extCard('ext21-param-bg', '参数面板底板', 0, 0, 880, 650, C.panel, C.line, 26),
      icon({ id: 'ext21-param-icon', name: '参数图标', x: 26, y: 20, width: 40, height: 40, icon: 'cpu', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext21-param-title', name: '参数面板标题', x: 78, y: 20, width: 420, height: 40, text: '① 设定客户参数', style: { fontSize: 25, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext21-param-hint', name: '参数面板提示', x: 520, y: 26, width: 270, height: 28, text: '拖动滑块，读数实时更新', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      peopleSlider,
      rateSlider,
      readout,
      readoutNote,
      runBtn,
      resetBtn,
      defaultNote,
      roiHot,
    ],
    { id: 'ext21-param', name: '客户 ROI 参数面板', x: 120, y: 228, width: 880, height: 650 },
  );
  animate(paramPanel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  animate(roiHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });

  const pendingIcon = icon({ id: 'ext21-pending-icon', name: '待测算图标', x: 30, y: 26, width: 52, height: 52, icon: 'chartLine', color: C.gold, strokeWidth: 2 });
  animate(pendingIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const pendingPanel = group(
    [
      extCard('ext21-pending-bg', '待测算底板', 0, 0, 760, 650, C.panel, C.line, 26),
      pendingIcon,
      t({ id: 'ext21-pending-title', name: '待测算标题', x: 96, y: 26, width: 520, height: 48, text: '等待测算', style: { fontSize: 28, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext21-pending-desc', name: '待测算说明', x: 30, y: 96, width: 700, height: 90, text: '拖动左侧滑块设定企业员工规模与人均综合时薪，点击「测算 ROI」，这里会给出对应的回报情景与客户沟通话术。', style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
      shape('rect', { id: 'ext21-legend-bar-1', name: '高回报标记', x: 30, y: 204, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.teal, color2: C.teal, angle: 0, opacity: 1 } }),
      t({ id: 'ext21-legend-1', name: '高回报口径', x: 54, y: 202, width: 676, height: 32, text: '高回报：员工 ≥ 500 人且时薪 ≥ 100 元 → 年化节省 ≥ 345 万元，回报 ≥ 4 倍', style: { fontSize: 17, fontWeight: 600, color: '#B8E8DC', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext21-legend-bar-2', name: '稳健回报标记', x: 30, y: 256, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 } }),
      t({ id: 'ext21-legend-2', name: '稳健回报口径', x: 54, y: 254, width: 676, height: 32, text: '稳健回报：员工规模或时薪其中一项达标 → 回报约 2.5~4 倍，建议分部门推广', style: { fontSize: 17, fontWeight: 600, color: C.goldSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext21-legend-bar-3', name: '回报偏薄标记', x: 30, y: 308, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
      t({ id: 'ext21-legend-3', name: '回报偏薄口径', x: 54, y: 306, width: 676, height: 32, text: '回报偏薄：员工 < 500 人且时薪 < 100 元 → 回报 < 2.5 倍，建议先做一个部门试点', style: { fontSize: 17, fontWeight: 600, color: C.coralPale, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext21-pending-note', name: '待测算口径说明', x: 30, y: 376, width: 700, height: 80, text: '口径：年化节省 = 员工数 × 每周节省 3 小时 × 46 周 × 时薪 × 50% 可自动化率；本页为示例测算，不构成客户承诺。', style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      t({
        id: 'ext21-pending-formula',
        name: 'ROI 公式',
        x: 30,
        y: 492,
        width: 700,
        height: 60,
        text: 'ROI 倍数 = 年化节省 ÷ 年订阅费 80 万元',
        padding: 10,
        radius: 14,
        background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
        style: { fontSize: 21, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext21-pending', name: '待测算面板', x: 1040, y: 228, width: 760, height: 650 },
  );
  animate(pendingPanel, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });

  const roiExpr = '年化节省约 {{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000, 0)}} 万元，对比年订阅费 80 万元，回报约 {{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000 / 80, 1)}} 倍。';
  const resultSpecs = [
    {
      key: 'high',
      accent: C.teal,
      icon: 'rocket',
      label: '高回报',
      title: '高回报：省出的钱是订阅费的 4 倍以上',
      fillA: '#12332F',
      fillB: '#0E2320',
      desc: `${roiExpr}客户投入 80 万元，一年省回 300 多万元的工时成本（示例）。`,
      note: '客户沟通话术：把「每周省 3 小时」换算成「一年省 345 万元」，再用财务语言说清 ROI，采购决策会快得多。',
      cond: '触发条件：员工 ≥ 500 人且时薪 ≥ 100 元',
      caseRef: '客户成功参考：同规模制造企业上线 6 周后，工单处理时长下降 42%、自动化覆盖率 78%（示例数据）。',
    },
    {
      key: 'mid',
      accent: C.gold,
      icon: 'target',
      label: '稳健回报',
      title: '稳健回报：2.5~4 倍，建议分部门推广',
      fillA: '#1B2948',
      fillB: '#141F3A',
      desc: `${roiExpr}先把 1 个部门跑通，再按季度扩大席位（示例）。`,
      note: '客户沟通话术：先给一个部门做试点，用 6 周数据证明节省工时，再复制到全公司，降低采购风险。',
      cond: '触发条件：员工规模或时薪其中一项达标',
      caseRef: '客户成功参考：试点部门 6 周内平均节省 18% 工时，续约意向率 96%（示例数据）。',
    },
    {
      key: 'low',
      accent: C.coral,
      icon: 'warning',
      label: '回报偏薄',
      title: '回报偏薄：先做一个部门试点',
      fillA: '#3A2118',
      fillB: '#24130E',
      desc: `${roiExpr}建议缩小范围、拉长验证周期，用自动化率与续约率证明价值（示例）。`,
      note: '客户沟通话术：不要硬推全公司，先选流程最痛的部门做 6 周试点，把「流程自动化率」和「工单处理时长」作为验收指标。',
      cond: '触发条件：员工 < 500 人且时薪 < 100 元',
      caseRef: '客户成功参考：小规模团队先从 1 条高频流程切入，3 个月内自动化覆盖率提升到 60%（示例数据）。',
    },
  ];
  const resultPanels = resultSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `ext21-${spec.key}-bg`,
          name: `${spec.label}底板`,
          x: 0,
          y: 0,
          width: 760,
          height: 650,
          radius: 26,
          fill: { type: 'linear', color: spec.fillA, color2: spec.fillB, angle: 140, opacity: 1 },
          stroke: { color: spec.accent, width: 2, opacity: 1 },
          shadow: cardShadow,
        }),
        icon({ id: `ext21-${spec.key}-icon`, name: '情景图标', x: 30, y: 26, width: 52, height: 52, icon: spec.icon, color: spec.accent, strokeWidth: 2 }),
        t({ id: `ext21-${spec.key}-label`, name: '情景标签', x: 96, y: 22, width: 400, height: 28, text: spec.label, style: { fontSize: 18, fontWeight: 700, color: spec.accent, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext21-${spec.key}-title`, name: '情景标题', x: 96, y: 50, width: 640, height: 46, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext21-${spec.key}-value`, name: 'ROI 动态读数', x: 30, y: 116, width: 700, height: 64, text: '{{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000, 0)}} 万元/年 · 回报约 {{round(seed_ext_roi_people * 3 * 46 * seed_ext_roi_rate * 0.5 / 10000 / 80, 1)}} 倍', style: { fontSize: 31, fontWeight: 800, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext21-${spec.key}-desc`, name: '情景说明', x: 30, y: 196, width: 700, height: 104, text: spec.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
        t({ id: `ext21-${spec.key}-note`, name: '客户沟通话术', x: 30, y: 306, width: 700, height: 100, text: spec.note, style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        t({
          id: `ext21-${spec.key}-cond`,
          name: '触发条件',
          x: 30,
          y: 424,
          width: 700,
          height: 52,
          text: spec.cond,
          padding: 10,
          radius: 14,
          background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
          style: { fontSize: 18, fontWeight: 700, color: spec.accent, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({ id: `ext21-${spec.key}-case`, name: '客户成功参考', x: 30, y: 506, width: 700, height: 84, text: spec.caseRef, style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      ],
      { id: `ext21-${spec.key}`, name: `${spec.label}结果面板（初始隐藏）`, x: 1040, y: 228, width: 760, height: 650, visible: false },
    ),
  );

  const sparkles = effect({
    id: 'ext21-sparkles',
    name: '高回报星光特效',
    x: 1040,
    y: 228,
    width: 760,
    height: 650,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const roiVerdictActions = (target: 'high' | 'mid' | 'low') => {
    const verdict = target === 'high' ? '高回报' : target === 'mid' ? '稳健回报' : '回报偏薄';
    const audio = target === 'high' ? 'seed-asset-success' : target === 'mid' ? 'seed-asset-chime' : 'seed-asset-alert';
    return [
      act.hide('ext21-pending', 'none'),
      act.hide('ext21-high', 'none'),
      act.hide('ext21-mid', 'none'),
      act.hide('ext21-low', 'none'),
      act.hide('ext21-sparkles', 'none'),
      act.show(`ext21-${target}`, 'rise'),
      act.setVar('seed_ext_roi_verdict', verdict),
      ...(target === 'high' ? [act.show('ext21-sparkles', 'none')] : []),
      act.audio(audio, false),
    ];
  };

  interact(runBtn, 'click', [
    act.play('ext21-run', runClip),
    act.hide('ext21-tip', 'fade'),
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_roi_people', 'gte', '500'),
      [act.branch(when('seed_ext_roi_rate', 'gte', '100'), roiVerdictActions('high'), roiVerdictActions('mid'))],
      [act.branch(when('seed_ext_roi_rate', 'gte', '100'), roiVerdictActions('mid'), roiVerdictActions('low'))],
    ),
  ]);
  interact(runBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(runBtn, runClip);

  interact(resetBtn, 'click', [
    act.play('ext21-reset', resetClip),
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_roi_people', '500'),
    act.setVar('seed_ext_roi_rate', '100'),
    act.setVar('seed_ext_roi_verdict', '待测算'),
    act.hide('ext21-high', 'none'),
    act.hide('ext21-mid', 'none'),
    act.hide('ext21-low', 'none'),
    act.hide('ext21-sparkles', 'none'),
    act.show('ext21-pending', 'fade'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, resetClip);

  const { prev, next, pageNo, footer } = extNav('ext21', '21');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_roi_people', '500'),
    act.setVar('seed_ext_roi_rate', '100'),
    act.setVar('seed_ext_roi_verdict', '待测算'),
    act.hide('ext21-high', 'none'),
    act.hide('ext21-mid', 'none'),
    act.hide('ext21-low', 'none'),
    act.hide('ext21-sparkles', 'none'),
    act.show('ext21-pending', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext21-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext21-tip', 'rise')], { key: 'h' });
  bindExtKeys(p);

  add(p, kicker, title, sub, hintBtn, tip, paramPanel, pendingPanel, ...resultPanels, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「客户 ROI 计算器」。左边两个滑块：企业员工规模从 200 到 2000 人，默认 500 人；人均综合时薪从 60 到 160 元，默认 100 元。假设每人每周节省 3 小时、全年 46 周、50% 工时可自动化：500 人乘 3 小时乘 46 周乘 100 元乘 50%，年化节省约 345 万元；对比年订阅费 80 万元，回报约 4.3 倍。点「测算 ROI」：员工至少 500 人且时薪至少 100 元，进入高回报情景并点亮星光；只有一项达标，是稳健回报，建议分部门推广；两项都偏低，回报不到 2.5 倍，建议先做一个部门试点。请大家试着把员工规模拖到 2000 人，看看回报倍数怎么变——把 ROI 算给客户听，比讲功能更有说服力。',
    goal: '用双滑块 ROI 模型，让听众学会把「节省工时」换算成客户听得懂的现金回报，并理解不同客户规模下的成交策略。',
    points: [
      '公式：年化节省 = 员工数 × 每周节省 3 小时 × 46 周 × 时薪 × 50% 可自动化率；回报倍数 = 年化节省 ÷ 年订阅费 80 万元（示例假设）。',
      '默认参数（500 人、100 元）：年化节省约 345 万元，回报约 4.3 倍，进入高回报情景。',
      '分支阈值：员工 ≥ 500 人且时薪 ≥ 100 元 → 高回报；其中一项达标 → 稳健回报；两项都偏低 → 回报偏薄，建议先试点。',
      '客户沟通话术：把「每周省 3 小时」翻译成「一年省 345 万元」，用财务语言推动采购决策。',
    ],
    question: '如果客户只有 300 人、时薪 80 元，ROI 约 1.7 倍，你还会建议全公司采购吗？怎么谈？',
    answer: '不建议硬推全公司：可以先选流程最痛的一个部门做 6 周试点，把验收指标定在「流程自动化率」与「工单处理时长」，用试点数据再谈扩容（示例话术）。',
    operation:
      '拖动「企业员工规模」与「人均综合时薪」两个滑块，观察读数变化；点「测算 ROI」触发三档分支情景，高回报会点亮星光；点「重置参数」回到默认 500 人 / 100 元；点击「口径」热点或按 H 查看测算口径；按 F 全屏；点「上一页」回到团队里程碑配对，点「下一页」进入复盘·通关章节页。',
    transition: '客户价值算清楚了，接下来进入第 7 章「复盘 · 通关」：用估值三把尺、投资人十问和复盘清单，把整场路演收成投决结论。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 第 07 章 复盘·通关（章节页）
function buildReviewChapterPage(): Page {
  const p = page('ext22', '复盘通关', { type: 'gradient', color: C.spaceDeep, color2: '#15213F', angle: 140 });

  const kicker = pageKicker('ext22-kicker', 'CHAPTER 07 / 复盘 · 通关 · FINAL REVIEW');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 460 });
  const title = pageTitle('ext22-title', '复盘通关：把路演收成一页纸');
  animate(title, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  const sub = pageSub('ext22-sub', '最后三站：估值三把尺、投资人十问、复盘检查清单；用一页纸把路演收成投决结论。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 170, duration: 400 });
  const num = pageNum('ext22-num', '22 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });

  const hot = hotspot({
    id: 'ext22-hot',
    name: '本章玩法热点',
    x: 1124,
    y: 610,
    width: 50,
    height: 50,
    label: '本章玩法',
    tip: '本章共 8 页：估值三把尺、期望值推演、投资人十问、TS 条款体检、复盘检查清单、投决会终局、通关行动清单。点任务卡按钮直达前三站，再用「下一页」沿章节顺序继续。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 210, duration: 420 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const tasks = [
    {
      id: 'ext22-card-1',
      x: 120,
      icon: 'chartBar',
      accent: C.coral,
      hover: '#FF8A70',
      on: C.onCoral,
      title: '第 1 站 · 估值三把尺',
      tag: '标签页 · 估值选择题',
      desc: '用可比公司、可比交易与 DCF 三把尺，交叉验证本轮 2.5 亿元估值的安全边际。',
      btnLabel: '开始第 1 站',
      target: 'ext23',
      delay: 240,
    },
    {
      id: 'ext22-card-2',
      x: 680,
      icon: 'message',
      accent: C.gold,
      hover: '#FFD87A',
      on: C.onGold,
      title: '第 2 站 · 投资人十问',
      tag: '翻转墙 · 追问演练',
      desc: '翻转六张高频质疑卡，记住回应口径，再用选择题检验自己的判断。',
      btnLabel: '开始第 2 站',
      target: 'ext25',
      delay: 320,
    },
    {
      id: 'ext22-card-3',
      x: 1240,
      icon: 'check',
      accent: C.teal,
      hover: '#7BEBD3',
      on: C.onTeal,
      title: '第 3 站 · 复盘检查清单',
      tag: '清单 · 逐项打勾',
      desc: '六项路演检查逐项打勾，再用复盘四步法把整场路演沉淀成可执行动作。',
      btnLabel: '开始第 3 站',
      target: 'ext27',
      delay: 400,
    },
  ];
  const taskCards: SceneNode[] = tasks.map((task) => {
    const cardBtn = btn({
      id: `${task.id}-btn`,
      name: '进入关卡按钮',
      x: 30,
      y: 244,
      width: 230,
      height: 54,
      label: task.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'lift',
      style: {
        background: task.accent,
        hoverBackground: task.hover,
        textColor: task.on,
        fontSize: 21,
        fontWeight: 700,
        radius: 27,
        borderColor: task.accent,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${task.id}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 324,
          radius: 26,
          fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 140, opacity: 1 },
          stroke: { color: C.line, width: 1.5, opacity: 1 },
          shadow: cardShadow,
        }),
        shape('rect', {
          id: `${task.id}-bar`,
          name: '任务强调条',
          x: 30,
          y: 26,
          width: 52,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: task.accent, color2: task.accent, angle: 0, opacity: 1 },
        }),
        icon({
          id: `${task.id}-icon`,
          name: '任务图标',
          x: 30,
          y: 48,
          width: 54,
          height: 54,
          icon: task.icon,
          color: task.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: C.spaceDeep, color2: C.spaceDeep, angle: 0, opacity: 0.45 },
          radius: 16,
        }),
        t({
          id: `${task.id}-title`,
          name: '任务标题',
          x: 100,
          y: 46,
          width: 396,
          height: 42,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-tag`,
          name: '任务类型',
          x: 100,
          y: 88,
          width: 360,
          height: 28,
          text: task.tag,
          style: { fontSize: 18, fontWeight: 600, color: task.accent, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${task.id}-desc`,
          name: '任务说明',
          x: 30,
          y: 132,
          width: 460,
          height: 96,
          text: task.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' },
        }),
        cardBtn,
      ],
      { id: task.id, name: task.title, x: task.x, y: 228, width: 520, height: 324 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: task.delay, duration: 560 });
    interact(cardBtn, 'click', [act.goto(task.target)]);
    interact(cardBtn, 'doubleClick', [act.audio('seed-asset-chime', false)]);
    bindPress(cardBtn, pressClip(cardBtn));
    return card;
  });

  const goalPanel = group(
    [
      shape('roundRect', {
        id: 'ext22-goal-bg',
        name: '本章目标底板',
        x: 0,
        y: 0,
        width: 1080,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 150, opacity: 1 },
        stroke: { color: C.line, width: 1.5, opacity: 1 },
        shadow: softShadow,
      }),
      icon({ id: 'ext22-goal-icon', name: '本章目标图标', x: 30, y: 22, width: 44, height: 44, icon: 'flag', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext22-goal-title', name: '本章目标标题', x: 86, y: 22, width: 420, height: 44, text: '本轮目标与玩法', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-goal-line-1', name: '目标一', x: 32, y: 82, width: 1010, height: 36, text: '① 用三把估值尺校验 2.5 亿元投后估值，算清 2.4 倍 PS 的安全边际；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-goal-line-2', name: '目标二', x: 32, y: 126, width: 1010, height: 36, text: '② 用十问翻转墙准备追问，再用期望值推演评估风险与回报；', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-goal-line-3', name: '目标三', x: 32, y: 170, width: 1010, height: 36, text: '③ 用 TS 条款体检、复盘清单与投决会终局，把路演收成投决结论。', style: { fontSize: 19, fontWeight: 500, color: '#DCE5F5', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-goal-route', name: '本章路线', x: 32, y: 216, width: 1010, height: 32, text: '本章路线：估值三把尺 → 期望值推演 → 投资人十问 → TS 条款体检 → 复盘清单 → 投决会终局 → 通关行动清单。', style: { fontSize: 17, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-goal-note', name: '玩法提示', x: 32, y: 256, width: 1010, height: 32, text: '玩法提示：每站都会实时反馈；底部「下一页」可沿章节顺序继续，右上角「本章玩法」可随时查看路线。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext22-goal', name: '本章目标面板', x: 120, y: 588, width: 1080, height: 310 },
  );
  animate(goalPanel, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });

  const rewardStar = shape('star', {
    id: 'ext22-reward-star',
    name: '通关星芒',
    x: 432,
    y: 24,
    width: 52,
    height: 52,
    sides: 5,
    innerRadius: 0.42,
    fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 },
  });
  animate(rewardStar, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });

  const rewardPanel = group(
    [
      shape('roundRect', {
        id: 'ext22-reward-bg',
        name: '通关奖励底板',
        x: 0,
        y: 0,
        width: 520,
        height: 310,
        radius: 26,
        fill: { type: 'linear', color: '#1B2948', color2: '#101B33', angle: 140, opacity: 1 },
        stroke: { color: C.gold, width: 2, opacity: 1 },
        shadow: cardShadow,
      }),
      icon({ id: 'ext22-reward-icon', name: '奖励图标', x: 28, y: 22, width: 50, height: 50, icon: 'trophy', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext22-reward-title', name: '奖励标题', x: 92, y: 22, width: 320, height: 46, text: '通关奖励', style: { fontSize: 26, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-reward-1', name: '奖励一', x: 30, y: 90, width: 460, height: 34, text: '· 估值三把尺：答对 PS 选择题，算清 2.4 倍口径', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-reward-2', name: '奖励二', x: 30, y: 132, width: 460, height: 34, text: '· 投资人十问：六张卡全翻 + 选择题答对', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-reward-3', name: '奖励三', x: 30, y: 174, width: 460, height: 34, text: '· 清单打勾 + 投决三票赞成，触发彩带通关', style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext22-reward-note', name: '奖励说明', x: 30, y: 236, width: 460, height: 32, text: '全部为路演互动示例，不作正式投决依据。', style: { fontSize: 16, fontWeight: 500, color: C.faint, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      rewardStar,
    ],
    { id: 'ext22-reward', name: '通关奖励面板', x: 1240, y: 588, width: 520, height: 310 },
  );
  animate(rewardPanel, 'slideInRight', { startMode: 'delay', delay: 540, duration: 560 });

  const { prev, next, pageNo, footer } = extNav('ext22', '22');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 700, duration: 320 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 700, duration: 420 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 760, duration: 420 });

  bindExtKeys(p);
  add(p, kicker, title, sub, ...taskCards, goalPanel, rewardPanel, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '最后进入第 7 章「复盘 · 通关」。前面两章把账算清、把答辩练过，这一章把整场路演收成投决结论：第 1 站「估值三把尺」，用可比公司、可比交易与 DCF 三把尺交叉验证本轮 2.5 亿元估值，算清 2.4 倍 PS 对应的安全边际；第 2 站「投资人十问」，翻转六张高频质疑卡，记住回应口径，再用选择题检验判断；第 3 站「复盘检查清单」，六项检查逐项打勾，配合复盘四步法沉淀动作。章节里还有期望值推演、TS 条款体检和投决会终局，最后以「通关行动清单」收尾。三张任务卡可以点按钮直达，底部「下一页」也可以按章节顺序开始。',
    goal: '用章节页交代第 7 章「复盘 · 通关」的八页任务路线、目标与奖励，让听众带着投决会视角完成收尾。',
    points: [
      '第 1 站估值三把尺：可比公司 2.8 倍、可比交易 3.2 倍、DCF 简化 3.0 倍，本轮定价 2.4 倍 PS。',
      '第 2 站投资人十问：六张高频质疑翻转卡（客户集中度、巨头竞争、毛利、NRR、团队、退出）+ 回应选择题。',
      '第 3 站复盘检查清单：六项检查逐项打勾，配合复盘四步法与「已完成 x / 6 项」计数。',
      '章节其余页面：期望值推演、TS 条款体检、投决会终局（三票赞成 + 答对题）与通关行动清单。',
    ],
    question: '整场路演里，哪一页最适合作为最后一句话？为什么？',
    answer: '「融资计划」或「通关行动清单」：前者给出明确的诉求（3000 万、12%、投向），后者给出下一步动作（预约尽调、打开数据室、关注进展），让投决会有可执行的收尾（示例）。',
    operation:
      '点击三张任务卡上的「开始第 1 / 2 / 3 站」按钮分别进入第 23、25、27 页；点击「本章玩法」热点查看章节路线；按 F 全屏；点「上一页」回到客户 ROI 计算器，点「下一页」进入估值三把尺。',
    transition: '先看第 1 站「估值三把尺」：可比公司、可比交易与 DCF，各自给星火估出多少倍 PS？',
  });
  return p;
}

// ---------------------------------------------------------------- 23 估值三把尺（标签页 + 柱状图 + 选择题）
function buildValuationRulersPage(): Page {
  const p = page('ext23', '估值三把尺', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext23-kicker', 'CONCEPT 01 / 估值方法 · VALUATION RULERS');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext23-title', '估值三把尺：PS、可比交易与 DCF');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext23-sub', '三种方法交叉验证本轮估值：投后 2.5 亿元、2026 ARR 1.05 亿元，对应 2.4 倍 PS。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext23-num', '23 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const rulerTabs = tabs({
    id: 'ext23-tabs',
    name: '估值三把尺标签页',
    x: 120,
    y: 228,
    width: 900,
    height: 360,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext23-tab-1',
        label: '可比公司',
        icon: 'chartBar',
        title: '① 可比公司 PS：2.8 倍',
        body: '取 5 家上市 SaaS / 自动化公司 2026 年 PS 中位数 2.8 倍；星火本轮 2.4 倍比中位数低约 14%（示例数据）。',
      },
      {
        id: 'ext23-tab-2',
        label: '可比交易',
        icon: 'briefcase',
        title: '② 可比交易：3.2 倍',
        body: '近 12 个月国内企服 A / B 轮可比交易 PS 中位数 3.2 倍；按 3.2 倍对应约 3.36 亿元投后，本轮 2.5 亿元留有约 26% 安全边际（示例）。',
      },
      {
        id: 'ext23-tab-3',
        label: 'DCF 简化',
        icon: 'chartLine',
        title: '③ DCF 简化：约 3.0 倍等效',
        body: '假设 2027–2029 年 ARR 增速 30% / 25% / 20%、永续增长 3%、折现率 12%，简化模型对应约 3.0 倍 PS（示例，仅作交叉参考）。',
      },
      {
        id: 'ext23-tab-4',
        label: '本轮定价',
        icon: 'target',
        title: '④ 本轮定价：2.4 倍 PS',
        body: '投后 2.5 亿元 ÷ 2026 ARR 1.05 亿元 ≈ 2.4 倍 PS；用「可比交易折价 + 期权价值」讲清为什么不是更贵，也不是更便宜。',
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
      fontSize: 19,
      titleSize: 25,
      tabSize: 20,
    },
    shadow: cardShadow,
  });
  animate(rulerTabs, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  interact(rulerTabs, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const psChart = chart({
    id: 'ext23-chart',
    name: '四种口径 PS 倍数柱状图（示例数据）',
    x: 120,
    y: 604,
    width: 900,
    height: 296,
    chartType: 'bar',
    title: '四种口径下的 PS 倍数（示例）',
    categories: ['可比公司', '可比交易', 'DCF 简化', '本轮定价'],
    series: [{ name: 'PS 倍数', values: [2.8, 3.2, 3.0, 2.4], color: C.coral }],
    options: {
      palette: [C.coral, C.gold, C.teal, C.blue],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 4,
      smooth: false,
      valueSuffix: '×',
      fontSize: 15,
      titleSize: 19,
      titleColor: C.ivory,
      textColor: C.body,
      axisColor: '#3A4C78',
      gridColor: '#243458',
      barRadius: 8,
      background: C.panel,
      radius: 24,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  animate(psChart, 'chartReveal', { startMode: 'delay', delay: 320, duration: 1100 });

  const valQuiz = quiz({
    id: 'ext23-quiz',
    name: '本轮 PS 倍数选择题',
    x: 1060,
    y: 228,
    width: 740,
    height: 500,
    prefix: '估值判断 · 选择题',
    question: '本轮投后 2.5 亿元、2026 年 ARR 1.05 亿元，对应 PS 约为多少倍？',
    options: [
      { id: 'ext23-opt-a', text: '约 2.4 倍', correct: true },
      { id: 'ext23-opt-b', text: '约 3.2 倍', correct: false },
      { id: 'ext23-opt-c', text: '约 4.0 倍', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_ext_val_quiz',
    explanation: 'PS = 投后估值 ÷ 年 ARR = 2.5 ÷ 1.05 ≈ 2.4 倍；低于可比交易中位数 3.2 倍，留有约 25% 的安全边际（示例）。',
    correctText: '答对了！2.5 ÷ 1.05 ≈ 2.4 倍 PS。',
    wrongText: '再算一次：PS = 投后估值 ÷ 年 ARR。',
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
  animate(valQuiz, 'slideInRight', { startMode: 'delay', delay: 260, duration: 540 });
  interact(valQuiz, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const formulaCard = group(
    [
      extCard('ext23-formula-bg', '口径卡底板', 0, 0, 740, 148, C.panel, C.line, 22),
      icon({ id: 'ext23-formula-icon', name: '口径图标', x: 24, y: 16, width: 38, height: 38, icon: 'lightbulb', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext23-formula-title', name: '口径标题', x: 72, y: 14, width: 300, height: 36, text: '一句话口径', style: { fontSize: 21, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext23-formula-line-1', name: 'PS 公式', x: 24, y: 60, width: 692, height: 30, text: 'PS = 投后估值 ÷ 年 ARR → 2.5 ÷ 1.05 ≈ 2.4 倍', style: { fontSize: 18, fontWeight: 600, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext23-formula-line-2', name: '安全边际公式', x: 24, y: 96, width: 692, height: 30, text: '安全边际 ≈（3.2 − 2.4）÷ 3.2 ≈ 25%（对比可比交易中位数 3.2 倍）', style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext23-formula', name: '估值口径卡', x: 1060, y: 752, width: 740, height: 148 },
  );
  animate(formulaCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 460 });

  const hot = hotspot({
    id: 'ext23-hot',
    name: '估值口径热点',
    x: 1738,
    y: 244,
    width: 46,
    height: 46,
    label: '口径',
    tip: 'PS = 投后估值 ÷ 年 ARR；安全边际 =（可比交易中位数 − 本轮 PS）÷ 可比交易中位数；DCF 为简化示意，不构成估值建议（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 400 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const { prev, next, pageNo, footer } = extNav('ext23', '23');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('seed_ext_val_quiz', '0')]);
  bindExtKeys(p);

  add(p, kicker, title, sub, rulerTabs, psChart, valQuiz, formulaCard, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页讲「估值三把尺」。第一把尺是可比的上市公司：5 家上市 SaaS 与自动化公司 2026 年 PS 中位数 2.8 倍；第二把尺是可比交易：近 12 个月国内企服 A、B 轮交易 PS 中位数 3.2 倍；第三把尺是简化的 DCF：假设未来三年 ARR 增速 30%、25%、20%，永续增长 3%、折现率 12%，大约对应 3.0 倍 PS。三把尺交叉下来，本轮定价 2.5 亿元投后、1.05 亿元 ARR，对应 2.4 倍 PS，比可比交易中位数 3.2 倍低，安全边际约 25%。请现场同事完成右侧选择题：2.5 除以 1.05 约等于 2.4 倍；答案是 A。下方柱状图把四个口径排在一起，旅行时可以指图说明「我们不是最贵，也不是最便宜」。',
    goal: '用可比公司、可比交易与 DCF 三把尺交叉验证本轮 2.4 倍 PS 的定价，让听众能说清估值的安全边际来自哪里。',
    points: [
      '可比公司 PS 中位数 2.8 倍；可比交易 PS 中位数 3.2 倍；DCF 简化约 3.0 倍等效；本轮定价 2.4 倍 PS（示例数据）。',
      'PS = 投后估值 ÷ 年 ARR = 2.5 ÷ 1.05 ≈ 2.4 倍；安全边际 ≈（3.2 − 2.4）÷ 3.2 ≈ 25%。',
      '本轮 2.5 亿元投后对应 3.36 亿元的可比交易锚，折价约 26%，为投资人留出安全边际（示例）。',
      '标签页可切换四个口径说明，柱状图展开显示 2.8 / 3.2 / 3.0 / 2.4 倍对比，选择题答对得 1 分。',
    ],
    question: '为什么星火不按可比交易中位数 3.2 倍定价，而选择 2.4 倍 PS？',
    answer: '给投资人留安全边际、降低下一轮「平轮 / 下轮」压力，同时用 2.4 倍换取更强的战略投资人与资源；估值不是越高越好，而是要为 24 个月的里程碑留空间（示例口径）。',
    operation:
      '点击左侧四个标签切换「可比公司 / 可比交易 / DCF 简化 / 本轮定价」说明；查看下方柱状图；完成右侧选择题并查看解析；点击「口径」热点查看公式；按 F 全屏；点「上一页」回到复盘·通关章节页，点「下一页」进入期望值推演。',
    transition: '估值有了区间，下一页换一个跨学科视角：用期望值把「成功概率」算成一笔可比较的回报。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 期望值推演（概率滑块 + 分支）
function buildExpectedValuePage(): Page {
  const p = page('ext24', '期望值推演', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 120 });

  const kicker = pageKicker('ext24-kicker', 'CROSS 01 / 概率与回报 · EXPECTATION');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext24-title', '跨学科：用期望值看这笔投资');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext24-sub', '退出估值 8 亿元、成功概率可调：拖动滑块，算出期望回报与投资倍数，再点「评估期望」。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext24-num', '24 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const hintBtn = headerHintButton('ext24-hint', '期望口径');
  animate(hintBtn, 'zoomIn', { startMode: 'delay', delay: 180, duration: 420 });
  wireTipButton(hintBtn, 'ext24-tip');
  const tip = tipPill('ext24-tip', '期望口径提示', 1130, 166, 460, 44, '期望回报 = 退出估值 × 成功概率 ÷ 投入 2.5 亿', 17);

  const probSlider = slider({
    id: 'ext24-prob',
    name: '三年内成功退出概率滑块',
    x: 44,
    y: 84,
    width: 792,
    height: 96,
    label: '三年内成功退出概率',
    min: 10,
    max: 80,
    step: 5,
    value: 40,
    unit: '%',
    decimals: 0,
    showValue: true,
    variableName: 'seed_ext_ev_prob',
    syncFromVariable: true,
    trackColor: C.track,
    fillColor: C.gold,
    thumbColor: C.coral,
    textColor: C.ivory,
    fontSize: 20,
  });

  const quickSpecs = [
    { key: '1', x: 174, label: '悲观 20%', value: '20', accent: C.coral },
    { key: '2', x: 350, label: '中性 40%', value: '40', accent: C.gold },
    { key: '3', x: 526, label: '乐观 60%', value: '60', accent: C.teal },
  ];
  const quickButtons: ButtonNode[] = quickSpecs.map((spec) => {
    const quick = btn({
      id: `ext24-quick-${spec.key}`,
      name: `快捷档位 · ${spec.label}`,
      x: spec.x,
      y: 190,
      width: 160,
      height: 46,
      label: spec.label,
      icon: '',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#16264A',
        hoverBackground: '#22335A',
        textColor: spec.accent,
        fontSize: 18,
        fontWeight: 700,
        radius: 23,
        borderColor: spec.accent,
        borderWidth: 2,
        paddingX: 12,
      },
    });
    interact(quick, 'click', [act.audio('seed-asset-chime', false), act.setVar('seed_ext_ev_prob', spec.value), act.resetPage()]);
    interact(quick, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(quick, pressClip(quick));
    return quick;
  });
  const quickLabel = t({
    id: 'ext24-quick-label',
    name: '快捷档位标签',
    x: 44,
    y: 194,
    width: 120,
    height: 38,
    text: '快捷档位：',
    style: { fontSize: 17, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const readout = t({
    id: 'ext24-readout',
    name: '期望回报动态读数',
    x: 44,
    y: 290,
    width: 792,
    height: 96,
    text: '期望退出价值 ≈ {{round(8 * seed_ext_ev_prob / 100, 2)}} 亿元 ÷ 投入 2.5 亿元 → 期望回报 ≈ {{round(8 * seed_ext_ev_prob / 100 / 2.5, 2)}} 倍',
    padding: 14,
    radius: 16,
    background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
    style: { fontSize: 21, fontWeight: 700, color: C.goldSoft, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const readoutNote = t({
    id: 'ext24-readout-note',
    name: '期望值假设说明',
    x: 44,
    y: 400,
    width: 792,
    height: 60,
    text: '口径：退出估值 8 亿元、投入 2.5 亿元（本轮投后估值）；成功概率为情景假设，用于练习期望值思维（示例，不构成收益承诺）。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });
  const runBtn = btn({
    id: 'ext24-run',
    name: '评估期望按钮',
    x: 44,
    y: 486,
    width: 250,
    height: 56,
    label: '评估期望',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 21, radius: 28, paddingX: 18 },
  });
  const runClip = pressClip(runBtn);
  const resetBtn = btn({
    id: 'ext24-reset',
    name: '重置参数按钮',
    x: 310,
    y: 486,
    width: 160,
    height: 56,
    label: '重置参数',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 19, radius: 28, paddingX: 14 },
  });
  const resetClip = pressClip(resetBtn);
  const defaultNote = t({
    id: 'ext24-default-note',
    name: '默认参数说明',
    x: 490,
    y: 492,
    width: 346,
    height: 44,
    text: '默认 40%：期望回报约 1.28 倍',
    style: { fontSize: 16, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle', wrap: true, lineHeight: 1.35 },
  });
  const evHot = hotspot({
    id: 'ext24-hot',
    name: '期望值口径热点',
    x: 804,
    y: 20,
    width: 46,
    height: 46,
    label: '口径',
    tip: '期望值 = 结果 × 概率之和：这里简化为「退出估值 8 亿元 × 成功概率 p」；期望回报倍数 = 期望退出价值 ÷ 投入 2.5 亿元（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(evHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(evHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const paramPanel = group(
    [
      extCard('ext24-param-bg', '参数面板底板', 0, 0, 880, 650, C.panel, C.line, 26),
      icon({ id: 'ext24-param-icon', name: '参数图标', x: 26, y: 20, width: 40, height: 40, icon: 'chartLine', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext24-param-title', name: '参数面板标题', x: 78, y: 20, width: 420, height: 40, text: '① 设定成功概率', style: { fontSize: 25, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext24-param-hint', name: '参数面板提示', x: 520, y: 26, width: 270, height: 28, text: '拖动滑块或点快捷档位', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      probSlider,
      quickLabel,
      ...quickButtons,
      readout,
      readoutNote,
      runBtn,
      resetBtn,
      defaultNote,
      evHot,
    ],
    { id: 'ext24-param', name: '期望值参数面板', x: 120, y: 228, width: 880, height: 650 },
  );
  animate(paramPanel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  animate(evHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });

  const pendingIcon = icon({ id: 'ext24-pending-icon', name: '待评估图标', x: 30, y: 26, width: 52, height: 52, icon: 'sparkles', color: C.gold, strokeWidth: 2 });
  animate(pendingIcon, 'pulseLoop', { startMode: 'delay', delay: 1000, duration: 1200 });
  const pendingPanel = group(
    [
      extCard('ext24-pending-bg', '待评估底板', 0, 0, 760, 650, C.panel, C.line, 26),
      pendingIcon,
      t({ id: 'ext24-pending-title', name: '待评估标题', x: 96, y: 26, width: 520, height: 48, text: '等待评估', style: { fontSize: 28, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext24-pending-desc', name: '待评估说明', x: 30, y: 96, width: 700, height: 90, text: '拖动左侧滑块设定三年内成功退出概率，点击「评估期望」，这里会给出期望回报倍数与对应的风险应对建议。', style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
      shape('rect', { id: 'ext24-legend-bar-1', name: '值得下注标记', x: 30, y: 200, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.teal, color2: C.teal, angle: 0, opacity: 1 } }),
      t({ id: 'ext24-legend-1', name: '值得下注口径', x: 54, y: 198, width: 676, height: 32, text: '值得下注：成功概率 ≥ 50% → 期望回报 ≥ 1.6 倍，风险收益比成立', style: { fontSize: 17, fontWeight: 600, color: '#B8E8DC', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext24-legend-bar-2', name: '需要条款标记', x: 30, y: 252, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.gold, color2: C.gold, angle: 0, opacity: 1 } }),
      t({ id: 'ext24-legend-2', name: '需要条款口径', x: 54, y: 250, width: 676, height: 32, text: '需要条款：成功概率 30%~45% → 期望回报约 0.96~1.6 倍，建议分期出资', style: { fontSize: 17, fontWeight: 600, color: C.goldSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      shape('rect', { id: 'ext24-legend-bar-3', name: '风险偏高标记', x: 30, y: 304, width: 8, height: 28, radius: 4, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
      t({ id: 'ext24-legend-3', name: '风险偏高标准', x: 54, y: 302, width: 676, height: 32, text: '风险偏高：成功概率 < 30% → 期望回报 < 1 倍，需要更低估值或更强条款', style: { fontSize: 17, fontWeight: 600, color: C.coralPale, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext24-pending-note', name: '待评估口径说明', x: 30, y: 372, width: 700, height: 84, text: '跨学科视角：把「我觉得能成」翻译成「概率 × 回报」，才能和投资人的风险偏好对齐；本页为示例推演，不构成收益承诺。', style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      t({
        id: 'ext24-pending-formula',
        name: '期望值公式',
        x: 30,
        y: 492,
        width: 700,
        height: 60,
        text: '期望回报倍数 = 8 亿元 × 成功概率 ÷ 投入 2.5 亿元',
        padding: 10,
        radius: 14,
        background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
        style: { fontSize: 21, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext24-pending', name: '待评估面板', x: 1040, y: 228, width: 760, height: 650 },
  );
  animate(pendingPanel, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });

  const evValueExpr = '成功概率 {{seed_ext_ev_prob}}% 时，期望退出价值约 {{round(8 * seed_ext_ev_prob / 100, 2)}} 亿元，期望回报约 {{round(8 * seed_ext_ev_prob / 100 / 2.5, 2)}} 倍。';
  const resultSpecs = [
    {
      key: 'high',
      accent: C.teal,
      icon: 'rocket',
      label: '值得下注',
      title: '值得下注：期望回报 1.6 倍以上',
      fillA: '#12332F',
      fillB: '#0E2320',
      desc: `${evValueExpr}风险收益比成立（示例）。`,
      note: '投决提示：即使期望值为正，也要看下行保护——用里程碑分期出资、按季度验证 NRR 与 ARR（示例）。',
      cond: '触发条件：成功概率 ≥ 50%',
      caseRef: '跨学科补充：期望值 = 收益 × 概率。高确定性项目可以给更高估值，低确定性项目更需要条款保护（示例）。',
    },
    {
      key: 'mid',
      accent: C.gold,
      icon: 'target',
      label: '需要条款',
      title: '需要条款：用里程碑打开出资节奏',
      fillA: '#1B2948',
      fillB: '#141F3A',
      desc: `${evValueExpr}建议按里程碑分期出资（示例）。`,
      note: '投决提示：把 3000 万分成交割、市场 2.0、客户 800 家三个节点，未达里程碑暂缓下一笔（示例条款）。',
      cond: '触发条件：成功概率 30%~45%',
      caseRef: '跨学科补充：期望值为正但不够厚时，用条款把「不确定性」变成「可管理的分期风险」（示例）。',
    },
    {
      key: 'low',
      accent: C.coral,
      icon: 'warning',
      label: '风险偏高',
      title: '风险偏高：需要更低估值或更强条款',
      fillA: '#3A2118',
      fillB: '#24130E',
      desc: `${evValueExpr}低于 1 倍（示例）。`,
      note: '投决提示：要么把估值谈到 1.6 亿元以内，要么要求反稀释与回购条款，否则风险收益不对称（示例）。',
      cond: '触发条件：成功概率 < 30%',
      caseRef: '跨学科补充：期望值低于 1 倍时，任何「讲故事」都不能替代数字；先缩小估值或分批下注（示例）。',
    },
  ];
  const resultPanels = resultSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `ext24-${spec.key}-bg`,
          name: `${spec.label}底板`,
          x: 0,
          y: 0,
          width: 760,
          height: 650,
          radius: 26,
          fill: { type: 'linear', color: spec.fillA, color2: spec.fillB, angle: 140, opacity: 1 },
          stroke: { color: spec.accent, width: 2, opacity: 1 },
          shadow: cardShadow,
        }),
        icon({ id: `ext24-${spec.key}-icon`, name: '情景图标', x: 30, y: 26, width: 52, height: 52, icon: spec.icon, color: spec.accent, strokeWidth: 2 }),
        t({ id: `ext24-${spec.key}-label`, name: '情景标签', x: 96, y: 22, width: 400, height: 28, text: spec.label, style: { fontSize: 18, fontWeight: 700, color: spec.accent, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext24-${spec.key}-title`, name: '情景标题', x: 96, y: 50, width: 640, height: 46, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext24-${spec.key}-value`, name: '期望回报动态读数', x: 30, y: 116, width: 700, height: 64, text: '期望退出价值 {{round(8 * seed_ext_ev_prob / 100, 2)}} 亿元 → 回报约 {{round(8 * seed_ext_ev_prob / 100 / 2.5, 2)}} 倍', style: { fontSize: 29, fontWeight: 800, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext24-${spec.key}-desc`, name: '情景说明', x: 30, y: 196, width: 700, height: 104, text: spec.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'top' } }),
        t({ id: `ext24-${spec.key}-note`, name: '投决提示', x: 30, y: 306, width: 700, height: 100, text: spec.note, style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        t({
          id: `ext24-${spec.key}-cond`,
          name: '触发条件',
          x: 30,
          y: 424,
          width: 700,
          height: 52,
          text: spec.cond,
          padding: 10,
          radius: 14,
          background: { type: 'solid', color: '#0B1528', color2: '#0B1528', angle: 0, opacity: 1 },
          style: { fontSize: 18, fontWeight: 700, color: spec.accent, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({ id: `ext24-${spec.key}-case`, name: '跨学科补充', x: 30, y: 506, width: 700, height: 84, text: spec.caseRef, style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      ],
      { id: `ext24-${spec.key}`, name: `${spec.label}结果面板（初始隐藏）`, x: 1040, y: 228, width: 760, height: 650, visible: false },
    ),
  );

  const sparkles = effect({
    id: 'ext24-sparkles',
    name: '值得下注星光特效',
    x: 1040,
    y: 228,
    width: 760,
    height: 650,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 42,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const evVerdictActions = (target: 'high' | 'mid' | 'low') => {
    const verdict = target === 'high' ? '值得下注' : target === 'mid' ? '需要条款' : '风险偏高';
    const audio = target === 'high' ? 'seed-asset-success' : target === 'mid' ? 'seed-asset-chime' : 'seed-asset-alert';
    return [
      act.hide('ext24-pending', 'none'),
      act.hide('ext24-high', 'none'),
      act.hide('ext24-mid', 'none'),
      act.hide('ext24-low', 'none'),
      act.hide('ext24-sparkles', 'none'),
      act.show(`ext24-${target}`, 'rise'),
      act.setVar('seed_ext_ev_verdict', verdict),
      ...(target === 'high' ? [act.show('ext24-sparkles', 'none')] : []),
      act.audio(audio, false),
    ];
  };

  interact(runBtn, 'click', [
    act.play('ext24-run', runClip),
    act.hide('ext24-tip', 'fade'),
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_ev_prob', 'gte', '50'),
      evVerdictActions('high'),
      [act.branch(when('seed_ext_ev_prob', 'gte', '30'), evVerdictActions('mid'), evVerdictActions('low'))],
    ),
  ]);
  interact(runBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(runBtn, runClip);

  interact(resetBtn, 'click', [
    act.play('ext24-reset', resetClip),
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_ev_prob', '40'),
    act.setVar('seed_ext_ev_verdict', '待评估'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, resetClip);

  const { prev, next, pageNo, footer } = extNav('ext24', '24');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_ev_verdict', '待评估'),
    act.hide('ext24-high', 'none'),
    act.hide('ext24-mid', 'none'),
    act.hide('ext24-low', 'none'),
    act.hide('ext24-sparkles', 'none'),
    act.show('ext24-pending', 'none'),
  ]);
  interact(p, 'backgroundClick', [act.hide('ext24-tip', 'fade')]);
  interact(p, 'keyDown', [act.toggle('ext24-tip', 'rise')], { key: 'h' });
  bindExtKeys(p);

  add(p, kicker, title, sub, hintBtn, tip, paramPanel, pendingPanel, ...resultPanels, sparkles, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页换一个跨学科视角：用概率里的期望值来看投资。假设星火三年后成功退出的估值是 8 亿元，本轮投入是 2.5 亿元，那么期望回报倍数等于 8 乘以成功概率 p，再除以 2.5。拖动左侧滑块设定成功概率：默认 40%，期望退出价值约 3.2 亿元，期望回报约 1.28 倍。点「评估期望」会进入三档情景：概率大于等于 50% 是「值得下注」，回报 1.6 倍以上；30% 到 45% 是「需要条款」，用里程碑分期出资；低于 30% 是「风险偏高」，需要更低估值或更强条款。也可以直接点「悲观 20%」「中性 40%」「乐观 60%」三个快捷档位，滑块会自动跳到对应位置。这个练习想告诉大家：把「我觉得能成」翻译成「概率 × 回报」，才能和投资人的风险偏好对话。',
    goal: '用跨学科的期望值思维，让听众理解「期望回报 = 退出估值 × 成功概率 ÷ 投入」，并能根据概率高低给出对应的条款策略。',
    points: [
      '公式：期望退出价值 = 8 亿元 × 成功概率 p；期望回报倍数 = 期望退出价值 ÷ 投入 2.5 亿元（示例）。',
      '默认 40%：期望退出价值约 3.2 亿元，期望回报约 1.28 倍；50% 时约 4 亿元、1.6 倍；20% 时约 1.6 亿元、0.64 倍。',
      '三档分支：≥ 50% 值得下注；30%~45% 需要条款（里程碑分期出资）；< 30% 风险偏高（更低估值或反稀释 / 回购条款）。',
      '三个快捷档位按钮会设置概率并重建本页，让滑块同步到 20% / 40% / 60%；点「重置参数」回到默认 40%。',
    ],
    question: '如果成功概率只有 20%，但退出估值可能到 20 亿元，期望回报怎么算？值得投吗？',
    answer: '期望退出价值 = 20 × 20% = 4 亿元，期望回报 = 4 ÷ 2.5 = 1.6 倍，表面看成立；但成功率与估值都是假设，需要更高的下行保护（分期出资、反稀释、回购条款）才值得下注（示例）。',
    operation:
      '拖动「三年内成功退出概率」滑块，观察读数与右侧面板；点「评估期望」查看三档情景与建议，值得下注会点亮星光；点「悲观 20% / 中性 40% / 乐观 60%」快捷档位同步滑块；点「重置参数」回到 40%；点击「口径」热点或按 H 查看公式；按 F 全屏；点「上一页」回到估值三把尺，点「下一页」进入投资人十问。',
    transition: '期望值算完，下一页回到问答现场：把投资人最常问的六个质疑，提前准备成回应口径。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 投资人十问（六张翻转卡 + 选择题）
function buildInvestorQaPage(): Page {
  const p = page('ext25', '投资人十问', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext25-kicker', 'PRACTICE 02 / 追问准备 · INVESTOR Q&A');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext25-title', '投资人十问：把追问变成展示');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext25-sub', '翻转六张高频质疑卡，记住每条回应口径；再完成右侧选择题，检验自己的临场判断。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext25-num', '25 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const flipSpecs = [
    {
      id: 'ext25-flip-1',
      x: 120,
      y: 232,
      accent: C.coral,
      frontTitle: '客户集中度',
      frontBody: '前五大客户占比 38%，是不是太依赖大客户？\n点击翻面看回应。',
      backTitle: '口径 + 趋势 + 续约',
      backBody: '披露口径：top5 占比从 45% 降到 38%；核心客户续约率 98%，新客放量逐季降低集中度（示例）。',
      backBg: '#3A2118',
    },
    {
      id: 'ext25-flip-2',
      x: 424,
      y: 232,
      accent: C.gold,
      frontTitle: '巨头竞争',
      frontBody: '巨头也做智能体工作流，你们怎么办？\n点击翻面看回应。',
      backTitle: '不比入口，比深度',
      backBody: '编排深度、治理审计与 220+ 连接器形成迁移成本；越深的企业流程越难被替换（示例）。',
      backBg: '#2A2414',
    },
    {
      id: 'ext25-flip-3',
      x: 728,
      y: 232,
      accent: C.teal,
      frontTitle: '毛利可持续',
      frontBody: '80% 综合毛利率守得住吗？\n点击翻面看回应。',
      backTitle: '收入结构决定毛利',
      backBody: '订阅 82%、生态 88% 是高毛利基本盘；实施与培训控制在 4%，毛利率结构保持稳定（示例）。',
      backBg: '#12332F',
    },
    {
      id: 'ext25-flip-4',
      x: 120,
      y: 504,
      accent: C.blue,
      frontTitle: '续费与 NRR',
      frontBody: 'NRR 132% 会不会掉下来？\n点击翻面看回应。',
      backTitle: '扩容比新签更稳',
      backBody: '大客户扩容贡献主要增量，NRR 连续 6 个季度高于 125%，2026 年达到 132%（示例）。',
      backBg: '#16264A',
    },
    {
      id: 'ext25-flip-5',
      x: 424,
      y: 504,
      accent: C.coralSoft,
      frontTitle: '团队短板',
      frontBody: '团队缺什么？打算怎么补？\n点击翻面看回应。',
      backTitle: '缺海外与生态，补在明处',
      backBody: '本轮市场投入占 30%（900 万），计划引入海外销售与生态运营 2 位 VP（示例）。',
      backBg: '#3A2118',
    },
    {
      id: 'ext25-flip-6',
      x: 728,
      y: 504,
      accent: C.goldSoft,
      frontTitle: '退出路径',
      frontBody: '投资人怎么退出？凭什么相信？\n点击翻面看回应。',
      backTitle: 'IPO 或战略并购',
      backBody: '预计 2028–2029 年具备 IPO 或战略并购条件；可比交易 PS 中位数 3.2 倍（示例）。',
      backBg: '#2A2414',
    },
  ];
  const flipCards: SceneNode[] = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: `高频质疑翻转卡 · ${spec.frontTitle}`,
      x: spec.x,
      y: spec.y,
      width: 280,
      height: 250,
      radius: 22,
      titleSize: 21,
      bodySize: 15,
      hint: '点击翻面',
      shadow: cardShadow,
      front: { title: spec.frontTitle, body: spec.frontBody, background: C.panel2, color: C.ivory, accent: spec.accent },
      back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.ivory, accent: C.gold },
    });
    animate(card, 'riseIn', { startMode: 'delay', delay: 220 + index * 50, duration: 460 });
    animate(card, 'hoverLift');
    interact(card, 'doubleClick', [act.audio(index % 2 === 0 ? 'seed-asset-chime' : 'seed-asset-success', false)]);
    return card;
  });

  const qaQuiz = quiz({
    id: 'ext25-quiz',
    name: '客户集中度回应选择题',
    x: 1060,
    y: 228,
    width: 740,
    height: 520,
    prefix: '高频追问 · 选择题',
    question: '投资人问：前五大客户占比 38%，怎样回应最有效？',
    options: [
      { id: 'ext25-opt-a', text: '先承认集中度，再给出占比下降趋势、续约率与缓释动作', correct: true },
      { id: 'ext25-opt-b', text: '转移话题，重点强调团队履历与行业经验', correct: false },
      { id: 'ext25-opt-c', text: '拍胸脯保证明年把前五大占比降到 10% 以下', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_ext_qa_quiz',
    explanation: '有效回应 = 承认事实 + 给出数据与趋势（45% → 38%、续约率 98%）+ 说明缓释动作（新客放量、行业分散），而不是回避或过度承诺（示例）。',
    correctText: '答对了！承认事实、给趋势、讲动作，才是投决会想听的回应。',
    wrongText: '再想想：投资人要的是数据与趋势，而不是转移话题或空头承诺。',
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
      questionSize: 22,
      radius: 22,
    },
    shadow: cardShadow,
  });
  animate(qaQuiz, 'slideInRight', { startMode: 'delay', delay: 260, duration: 540 });
  interact(qaQuiz, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const answerCard = group(
    [
      extCard('ext25-answer-bg', '回答三步法底板', 0, 0, 740, 126, C.panel, C.line, 22),
      icon({ id: 'ext25-answer-icon', name: '回答图标', x: 24, y: 16, width: 38, height: 38, icon: 'message', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext25-answer-title', name: '回答三步法标题', x: 72, y: 14, width: 320, height: 36, text: '回答三步法', style: { fontSize: 21, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext25-answer-line', name: '回答三步法正文', x: 24, y: 58, width: 692, height: 56, text: '① 承认事实 → ② 给出数据与趋势 → ③ 说明缓释动作与里程碑（示例）。别回避，也别过度承诺。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true, valign: 'top' } }),
    ],
    { id: 'ext25-answer', name: '回答三步法卡片', x: 1060, y: 764, width: 740, height: 126 },
  );
  animate(answerCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 460 });

  const hot = hotspot({
    id: 'ext25-hot',
    name: '追问应对热点',
    x: 1738,
    y: 244,
    width: 46,
    height: 46,
    label: '三步法',
    tip: '回答三步法：① 承认事实；② 给出数据与趋势（占比、续约率、NRR）；③ 说明缓释动作与下一里程碑（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 400 });
  interact(hot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(hot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const { prev, next, pageNo, footer } = extNav('ext25', '25');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [act.setVar('seed_ext_qa_quiz', '0')]);
  interact(p, 'keyDown', [act.setVar('seed_ext_qa_quiz', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, ...flipCards, qaQuiz, answerCard, hot, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页准备「投资人十问」。左上方三张质疑卡、左下方三张：客户集中度、巨头竞争、毛利可持续、续费与 NRR、团队短板、退出路径。请现场同事轮流点开翻面，读出背面的回应口径：比如客户集中度，前五大占比从 45% 降到 38%，核心客户续约率 98%，新客放量逐季降低集中度；巨头竞争要比编排深度与迁移成本；毛利靠订阅 82% 与生态 88% 的结构守住 80%；NRR 连续 6 个季度高于 125%；团队短板缺海外与生态，本轮市场投入 30% 用来补两位 VP；退出路径预计 2028 到 2029 年具备 IPO 或战略并购条件。右侧选择题问：前五大客户占比 38% 怎样回应最有效？正确答案是 A：先承认集中度，再给出下降趋势、续约率与缓释动作。记住下方「回答三步法」：承认事实、给出数据与趋势、说明缓释动作。',
    goal: '用六张翻转卡与一道选择题，让听众提前准备六类高频追问的回应口径，掌握「承认事实 → 数据趋势 → 缓释动作」的回答结构。',
    points: [
      '六个高频质疑：客户集中度（38%）、巨头竞争、毛利可持续（80%）、续费与 NRR（132%）、团队短板、退出路径。',
      '每条回应都有口径：用数字与趋势 + 缓释动作，避免回避问题或过度承诺。',
      '选择题正确答案 A：先承认集中度，再给出占比下降（45% → 38%）、续约率 98% 与缓释动作（示例）。',
      '下方「回答三步法」卡片与热点提供统一结构：承认事实 → 数据与趋势 → 缓释动作与里程碑。',
    ],
    question: '六个质疑里，哪一个最容易被“回避式回答”拖垮？你会怎么改？',
    answer: '客户集中度最容易：回避会显得心虚，空头承诺又不可信；正确做法是直接给口径、趋势和动作，例如 45% → 38%、续约率 98%、新客放量（示例）。',
    operation:
      '点击左侧六张翻转卡查看每类质疑的回应口径；完成右侧选择题并查看解析；点击「三步法」热点查看回答结构；按 R 重置本页题目；按 F 全屏；点「上一页」回到期望值推演，点「下一页」进入 TS 条款体检。',
    transition: '问答口径准备好了，下一页补上交易层面的功课：TS 里的四项关键条款该怎么看、怎么谈？',
  });
  return p;
}

// ---------------------------------------------------------------- 26 TS 条款体检（标签页 + 风险刻度 + 底线确认）
function buildTermSheetPage(): Page {
  const p = page('ext26', 'TS条款体检', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext26-kicker', 'CONCEPT 02 / 条款谈判 · TERM SHEET');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext26-title', 'TS 条款体检：四项关键条款怎么谈');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext26-sub', '点选四个条款标签看解释与应对，再看右侧风险刻度与三条谈判底线。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext26-num', '26 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const tsTabs = tabs({
    id: 'ext26-tabs',
    name: 'TS 关键条款标签页',
    x: 120,
    y: 228,
    width: 940,
    height: 460,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext26-tab-1',
        label: '估值',
        icon: 'target',
        title: '估值与股权比例',
        body: '本轮投后 2.5 亿元、出让 12%。估值不是越高越好：过高会带来下一轮「平轮 / 下轮」压力，也会抬高员工期权成本（示例）。',
      },
      {
        id: 'ext26-tab-2',
        label: '清算优先',
        icon: 'shield',
        title: '清算优先权',
        body: '优先清算权建议 1 倍、非参与分配；参与分配型的 2 倍优先会显著压缩创始人与员工的退出收益（示例）。',
      },
      {
        id: 'ext26-tab-3',
        label: '反稀释',
        icon: 'chartLine',
        title: '反稀释条款',
        body: '接受「广义加权平均」，拒绝「完全棘轮」；完全棘轮在折价融资时会把创始人股份大幅摊薄（示例）。',
      },
      {
        id: 'ext26-tab-4',
        label: '董事会',
        icon: 'users',
        title: '董事会与保护性条款',
        body: '5 席董事会建议 2 名创始 + 2 名投资人 + 1 名独立董事；保护性条款只保留重大事项否决权，不介入日常经营（示例）。',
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
      fontSize: 19,
      titleSize: 25,
      tabSize: 20,
    },
    shadow: cardShadow,
  });
  animate(tsTabs, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  interact(tsTabs, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const riskRows = [
    { key: '1', label: '估值压力（越高越累）', value: 60, color: C.coral, delay: 640 },
    { key: '2', label: '清算优先风险', value: 45, color: C.gold, delay: 710 },
    { key: '3', label: '反稀释风险', value: 35, color: C.teal, delay: 780 },
    { key: '4', label: '控制权风险', value: 50, color: C.blue, delay: 850 },
  ];
  const riskBars = riskRows.map((row) =>
    progress({
      id: `ext26-risk-${row.key}`,
      name: `条款风险刻度 · ${row.label}`,
      x: 28,
      y: 76 + (Number(row.key) - 1) * 74 + 32,
      width: 520,
      height: 24,
      value: row.value,
      orientation: 'horizontal',
      trackColor: C.track,
      fillColor: row.color,
      fillColor2: row.color,
      radius: 12,
      showLabel: true,
      labelColor: C.ivory,
      fontSize: 15,
      labelPosition: 'right',
    }),
  );
  riskBars.forEach((bar, index) => {
    animate(bar, 'barFill', { startMode: 'delay', delay: riskRows[index].delay, duration: 900 });
  });

  const riskHot = hotspot({
    id: 'ext26-hot',
    name: '谈判底线热点',
    x: 728,
    y: 20,
    width: 46,
    height: 46,
    label: '底线',
    tip: '谈判优先级：① 清算优先 1 倍非参与；② 反稀释用广义加权平均；③ 董事会 5 席保留独立董事；④ 保护性条款只保留重大事项否决权（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  interact(riskHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(riskHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const riskPanel = group(
    [
      extCard('ext26-risk-bg', '风险刻度底板', 0, 0, 700, 460, C.panel, C.line, 24),
      icon({ id: 'ext26-risk-icon', name: '风险图标', x: 26, y: 16, width: 44, height: 44, icon: 'warning', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext26-risk-title', name: '风险刻度标题', x: 82, y: 16, width: 440, height: 44, text: '条款风险刻度（示例）', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ...riskRows.flatMap((row, index) => [
        t({
          id: `ext26-risk-label-${row.key}`,
          name: `风险标签 · ${row.label}`,
          x: 28,
          y: 72 + index * 74,
          width: 520,
          height: 30,
          text: row.label,
          style: { fontSize: 18, fontWeight: 600, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        riskBars[index],
      ]),
      t({ id: 'ext26-risk-note', name: '风险刻度说明', x: 28, y: 384, width: 644, height: 56, text: '风险刻度为示例评分（0~100），越低越友好；谈判时优先守住清算优先与反稀释两条底线（示例）。', style: { fontSize: 15, fontWeight: 500, color: C.muted, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      riskHot,
    ],
    { id: 'ext26-risk', name: '条款风险刻度面板', x: 1100, y: 228, width: 700, height: 460 },
  );
  animate(riskPanel, 'slideInRight', { startMode: 'delay', delay: 260, duration: 540 });
  animate(riskHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });

  // 底部：三条谈判底线
  const bottomSpecs = [
    { key: '1', x: 28, label: '① 1 倍非参与优先', icon: 'shield', checkX: 336 },
    { key: '2', x: 380, label: '② 广义加权平均反稀释', icon: 'chartLine', checkX: 688 },
    { key: '3', x: 732, label: '③ 5 席董事会含独立董事', icon: 'users', checkX: 1040 },
  ];
  const bottomButtons: ButtonNode[] = [];
  const bottomChecks: SceneNode[] = [];
  const bottomChildren: SceneNode[] = [
    extCard('ext26-bottom-bg', '谈判底线底板', 0, 0, 1680, 176, C.panel, C.line, 24),
    shape('rect', { id: 'ext26-bottom-bar', name: '底线强调条', x: 28, y: 20, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
    t({ id: 'ext26-bottom-title', name: '底线标题', x: 28, y: 34, width: 700, height: 38, text: '三条谈判底线（点击按钮标记已确认）', style: { fontSize: 23, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext26-bottom-note', name: '底线补充说明', x: 28, y: 74, width: 700, height: 26, text: '点击后出现对勾表示已确认；可点「重置本页」或按 R 清空（示例）。', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    t({ id: 'ext26-bottom-suggest', name: '本轮建议', x: 1120, y: 28, width: 532, height: 124, text: '本轮建议：1 倍非参与优先 + 广义加权平均反稀释 + 5 席董事会（含 1 名独立董事）；保护性条款只保留重大事项否决权（示例）。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
  ];
  bottomSpecs.forEach((spec) => {
    const bottomBtn = btn({
      id: `ext26-btn-${spec.key}`,
      name: `谈判底线按钮 · ${spec.label}`,
      x: spec.x,
      y: 108,
      width: 300,
      height: 50,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: {
        background: '#16264A',
        hoverBackground: '#22335A',
        textColor: C.ivory,
        fontSize: 18,
        fontWeight: 700,
        radius: 25,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 12,
      },
    });
    interact(bottomBtn, 'click', [act.audio('seed-asset-chime', false), act.toggle(`ext26-chk-${spec.key}`, 'pop')]);
    interact(bottomBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(bottomBtn, pressClip(bottomBtn));
    bottomButtons.push(bottomBtn);
    bottomChildren.push(bottomBtn);
    const check = icon({
      id: `ext26-chk-${spec.key}`,
      name: `已确认对勾 ${spec.key}（初始隐藏）`,
      x: spec.checkX,
      y: 118,
      width: 30,
      height: 30,
      icon: 'check',
      color: C.teal,
      strokeWidth: 2.4,
      background: { type: 'solid', color: '#12332F', color2: '#12332F', angle: 0, opacity: 1 },
      radius: 15,
      visible: false,
    });
    bottomChecks.push(check);
    bottomChildren.push(check);
  });

  const baselineCard = group(bottomChildren, { id: 'ext26-bottom', name: '三条谈判底线面板', x: 120, y: 712, width: 1680, height: 176 });
  animate(baselineCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 520 });
  bottomButtons.forEach((node, index) => {
    animate(node, 'riseIn', { startMode: 'delay', delay: 500 + index * 40, duration: 380 });
  });

  const { prev, next, pageNo, footer } = extNav('ext26', '26');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 620, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 620, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 680, duration: 400 });

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, tsTabs, riskPanel, baselineCard, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页做「TS 条款体检」。左侧四个标签：估值、清算优先、反稀释、董事会。估值不是越高越好：本轮投后 2.5 亿元、出让 12%，估值过高会给下一轮带来平轮或下轮压力；清算优先权建议 1 倍、非参与分配，参与分配的 2 倍优先会压缩创始人与员工的退出收益；反稀释接受广义加权平均，拒绝完全棘轮；董事会 5 席建议 2 名创始、2 名投资人、1 名独立董事，保护性条款只保留重大事项否决权。右侧风险刻度用进度条展示四项风险评分（示例）：估值压力 60、清算优先 45、反稀释 35、控制权 50。下方三条谈判底线，请现场同事逐一点击确认，出现对勾表示已确认；本轮建议就是 1 倍非参与优先、广义加权平均、5 席董事会含独立董事。',
    goal: '通过四项条款标签页、风险刻度与底线确认，让听众理解常见 TS 条款的利弊与谈判优先级。',
    points: [
      '四项关键条款：估值与股权比例（投后 2.5 亿元、12%）、清算优先权（1 倍非参与）、反稀释（广义加权平均）、董事会（5 席含独立董事）。',
      '风险刻度（示例评分 0~100）：估值压力 60、清算优先 45、反稀释 35、控制权 50，越低越友好。',
      '谈判底线：拒绝完全棘轮与参与分配型 2 倍优先；保护性条款只保留重大事项否决权，不介入日常经营。',
      '底部三个按钮可点击切换对勾表示「已确认」；点「重置本页」或按 R 清空已确认状态。',
    ],
    question: '如果投资人坚持要 2 倍参与分配优先清算权，你会怎么交换？',
    answer: '可以要求用估值或董事会席位来交换：例如在清算优先权上让步时，争取更高的估值或增加独立董事；核心是别让单一极端条款同时叠加在清算优先、反稀释与回购上（示例谈判思路）。',
    operation:
      '点击左侧四个标签查看条款解释与应对；观察右侧四条风险刻度进度条；点击下方三条谈判底线按钮切换对勾确认状态；点击「底线」热点查看谈判优先级；按 R 重置本页；按 F 全屏；点「上一页」回到投资人十问，点「下一页」进入复盘检查清单。',
    transition: '条款看明白了，下一页把整场路演收进一张复盘检查清单：六项检查逐项打勾。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 复盘检查清单（逐项打勾 + 步骤条）
function buildReviewChecklistPage(): Page {
  const p = page('ext27', '复盘检查清单', { type: 'gradient', color: C.spaceDeep, color2: '#101B35', angle: 140 });

  const kicker = pageKicker('ext27-kicker', 'REVIEW / 路演复盘 · CHECKLIST');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext27-title', '路演复盘：六项检查，逐项打勾');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext27-sub', '点击左侧六项检查逐项确认，完成后点亮通关横幅；右侧用「复盘四步法」回看整场路演。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext27-num', '27 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const items = [
    { key: '1', x: 28, y: 96, label: '① 一句话说清价值主张' },
    { key: '2', x: 528, y: 96, label: '② 用数字讲清痛点与窗口期' },
    { key: '3', x: 28, y: 214, label: '③ 现场演示讲清流程闭环' },
    { key: '4', x: 528, y: 214, label: '④ 单位经济与增长数据自洽' },
    { key: '5', x: 28, y: 332, label: '⑤ 竞争壁垒与团队能对上' },
    { key: '6', x: 528, y: 332, label: '⑥ 融资额、估值与用途讲透' },
  ];
  const itemNodes: SceneNode[] = [];
  const itemButtons: ButtonNode[] = [];
  items.forEach((item, index) => {
    const itemBtn = btn({
      id: `ext27-item-${item.key}`,
      name: `检查项按钮 · ${item.label}`,
      x: item.x,
      y: item.y,
      width: 470,
      height: 76,
      label: item.label,
      icon: '',
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: {
        background: C.panel2,
        hoverBackground: '#25365F',
        textColor: C.ivory,
        fontSize: 19,
        fontWeight: 600,
        radius: 18,
        borderColor: C.line,
        borderWidth: 2,
        paddingX: 20,
      },
    });
    const donePill = group(
      [
        shape('roundRect', {
          id: `ext27-done-bg-${item.key}`,
          name: '已确认底板',
          x: 0,
          y: 0,
          width: 470,
          height: 76,
          radius: 18,
          fill: { type: 'solid', color: '#12332F', color2: '#12332F', angle: 0, opacity: 1 },
          stroke: { color: C.teal, width: 2, opacity: 1 },
        }),
        icon({ id: `ext27-done-icon-${item.key}`, name: '已确认图标', x: 22, y: 22, width: 32, height: 32, icon: 'check', color: C.teal, strokeWidth: 2.4 }),
        t({ id: `ext27-done-text-${item.key}`, name: '已确认文本', x: 68, y: 16, width: 380, height: 44, text: `已确认 · ${item.label.replace(/^[①②③④⑤⑥]\s*/, '')}`, style: { fontSize: 18, fontWeight: 600, color: '#B8E8DC', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      ],
      { id: `ext27-done-${item.key}`, name: `检查项已完成 ${item.key}（初始隐藏）`, x: item.x, y: item.y, width: 470, height: 76, visible: false },
    );
    animate(itemBtn, 'riseIn', { startMode: 'delay', delay: 300 + index * 50, duration: 400 });
    interact(itemBtn, 'click', [
      act.audio('seed-asset-chime', false),
      act.hide(itemBtn.id, 'zoom'),
      act.show(donePill.id, 'pop'),
      act.addVar('seed_ext_check_done', '1'),
      act.branch(
        when('seed_ext_check_done', 'eq', '6'),
        [act.show('ext27-success', 'pop'), act.show('ext27-sparkles', 'none'), act.audio('seed-asset-success', false)],
        [],
      ),
    ]);
    interact(itemBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(itemBtn, pressClip(itemBtn));
    itemButtons.push(itemBtn);
    itemNodes.push(itemBtn, donePill);
  });

  const counter = t({
    id: 'ext27-counter',
    name: '已完成检查动态文本',
    x: 660,
    y: 20,
    width: 350,
    height: 36,
    text: '已完成 {{seed_ext_check_done}} / 6 项',
    style: { fontSize: 22, fontWeight: 700, color: C.gold, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(counter, 'fadeIn', { startMode: 'delay', delay: 280, duration: 380 });

  const successBanner = group(
    [
      shape('roundRect', {
        id: 'ext27-success-bg',
        name: '通关横幅底板',
        x: 0,
        y: 0,
        width: 984,
        height: 100,
        radius: 20,
        fill: { type: 'linear', color: '#12332F', color2: '#0E2320', angle: 130, opacity: 1 },
        stroke: { color: C.teal, width: 2, opacity: 1 },
        shadow: { enabled: true, color: C.teal, blur: 24, offsetX: 0, offsetY: 8, opacity: 0.24 },
      }),
      icon({ id: 'ext27-success-icon', name: '通关图标', x: 20, y: 24, width: 50, height: 50, icon: 'trophy', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext27-success-title', name: '通关标题', x: 84, y: 14, width: 860, height: 38, text: '六项检查全部完成！路演复盘闭环成立。', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext27-success-desc', name: '通关说明', x: 84, y: 54, width: 860, height: 30, text: '把这份清单带进下一版 BP：结论先行、数据自洽、动作落地（示例）。', style: { fontSize: 16, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext27-success', name: '六项检查完成横幅（初始隐藏）', x: 148, y: 668, width: 984, height: 100, visible: false },
  );

  const resetBtn = btn({
    id: 'ext27-reset',
    name: '重新检查按钮',
    x: 148,
    y: 802,
    width: 190,
    height: 46,
    label: '重新检查',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 23, paddingX: 12 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620, duration: 380 });
  interact(resetBtn, 'click', [act.audio('seed-asset-chime', false), act.setVar('seed_ext_check_done', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const listHint = t({
    id: 'ext27-list-hint',
    name: '清单操作提示',
    x: 360,
    y: 808,
    width: 760,
    height: 34,
    text: '提示：全部打勾后触发通关横幅与星光；按 R 也可以重新开始本页检查（示例）。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(listHint, 'fadeIn', { startMode: 'delay', delay: 640, duration: 360 });

  const listPanel = group(
    [
      extCard('ext27-list-bg', '检查清单底板', 0, 0, 1040, 650, C.panel, C.line, 26),
      icon({ id: 'ext27-list-icon', name: '清单图标', x: 26, y: 16, width: 40, height: 40, icon: 'check', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext27-list-title', name: '清单标题', x: 78, y: 16, width: 560, height: 40, text: '路演检查清单（点击打勾）', style: { fontSize: 25, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      counter,
      ...items.map((item) => itemNodes[items.indexOf(item) * 2]),
      ...items.map((item) => itemNodes[items.indexOf(item) * 2 + 1]),
    ],
    { id: 'ext27-list', name: '路演检查清单面板', x: 120, y: 228, width: 1040, height: 650 },
  );
  animate(listPanel, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });

  const sparkles = effect({
    id: 'ext27-sparkles',
    name: '清单通关星光特效',
    x: 120,
    y: 228,
    width: 1040,
    height: 650,
    kind: 'sparkles',
    colors: [C.gold, C.coral, C.teal, C.ivory],
    count: 46,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const reviewHot = hotspot({
    id: 'ext27-hot',
    name: '复盘口径热点',
    x: 516,
    y: 16,
    width: 44,
    height: 44,
    label: '口径',
    tip: '复盘四步法：回顾目标 → 对比结果 → 分析原因 → 沉淀动作；每一步只问一个关键问题，最后沉淀 1~2 条可执行动作（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(reviewHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(reviewHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const reviewSteps = stepper({
    id: 'ext27-steps',
    name: '复盘四步法步骤条',
    x: 20,
    y: 64,
    width: 540,
    height: 350,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'seed_ext_review_step',
    steps: [
      { id: 'ext27-step-1', title: '回顾目标', desc: '本轮路演最想让投资人记住什么？', icon: 'target' },
      { id: 'ext27-step-2', title: '对比结果', desc: '哪些问题被追问最多、哪些数字没讲清？', icon: 'chartLine' },
      { id: 'ext27-step-3', title: '分析原因', desc: '是内容、证据还是表达节奏的问题？', icon: 'search' },
      { id: 'ext27-step-4', title: '沉淀动作', desc: '把回应口径写进下一版 BP 与 Q&A 手册', icon: 'edit' },
    ],
    style: {
      accent: C.coral,
      doneColor: C.teal,
      lineColor: C.line,
      titleColor: C.ivory,
      descColor: C.body,
      cardBg: C.panel2,
      borderColor: C.line,
      titleSize: 19,
      descSize: 14,
      radius: 14,
    },
  });
  const stepsPanel = group(
    [
      extCard('ext27-steps-bg', '复盘步骤底板', 0, 0, 580, 430, C.panel, C.line, 24),
      icon({ id: 'ext27-steps-icon', name: '步骤图标', x: 24, y: 16, width: 38, height: 38, icon: 'list', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext27-steps-title', name: '步骤标题', x: 72, y: 16, width: 380, height: 38, text: '复盘四步法（可点选）', style: { fontSize: 22, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      reviewSteps,
      reviewHot,
    ],
    { id: 'ext27-steps-panel', name: '复盘四步法面板', x: 1220, y: 228, width: 580, height: 430 },
  );
  animate(stepsPanel, 'slideInRight', { startMode: 'delay', delay: 280, duration: 540 });
  animate(reviewHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 400 });

  const reviewFlip = flip({
    id: 'ext27-flip',
    name: '翻转卡 · 复盘心态',
    x: 1220,
    y: 680,
    width: 580,
    height: 198,
    radius: 22,
    titleSize: 21,
    bodySize: 16,
    hint: '点击翻面',
    shadow: cardShadow,
    front: {
      title: '复盘不是检讨会',
      body: '复盘的目的不是追责，而是找到下一轮能复用的动作。\n点击翻面看口诀。',
      background: C.panel2,
      color: C.ivory,
      accent: C.coral,
    },
    back: {
      title: '结论先行，动作落地',
      body: '每次复盘只沉淀 1~2 条可执行动作，并写进下一版 BP 与 Q&A 手册（示例）。',
      background: '#3A2118',
      color: C.ivory,
      accent: C.gold,
    },
  });
  animate(reviewFlip, 'riseIn', { startMode: 'delay', delay: 400, duration: 460 });
  animate(reviewFlip, 'hoverLift');
  interact(reviewFlip, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const { prev, next, pageNo, footer } = extNav('ext27', '27');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 600, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 600, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 660, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_check_done', '0'),
    act.setVar('seed_ext_review_step', '0'),
    act.hide('ext27-success', 'none'),
    act.hide('ext27-sparkles', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('seed_ext_check_done', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, listPanel, successBanner, resetBtn, listHint, sparkles, stepsPanel, reviewFlip, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「复盘检查清单」。左侧六项检查，请现场同事逐项点击确认：① 一句话说清价值主张；② 用数字讲清痛点与窗口期；③ 现场演示讲清流程闭环；④ 单位经济与增长数据自洽；⑤ 竞争壁垒与团队能对上；⑥ 融资额、估值与用途讲透。每点一项，按钮会收起并出现绿色的「已确认」，右上角的「已完成 x / 6 项」实时更新；六项全部打勾会弹出通关横幅并点亮星光。右侧是「复盘四步法」：回顾目标、对比结果、分析原因、沉淀动作，每一步都配了一个关键问题，可以点选切换；下方翻转卡提醒我们，复盘不是检讨会，而是下一轮的路线图。想重来就点「重新检查」或按 R。',
    goal: '用逐项打勾的检查清单与复盘四步法，让听众带走一份可复用的路演复盘工具，并理解「结论先行、动作落地」的复盘原则。',
    points: [
      '六项检查：价值主张、痛点与窗口期、流程演示闭环、单位经济与数据自洽、竞争壁垒与团队、融资额估值与用途。',
      '每点击一项：按钮隐藏并显示绿色「已确认」、seed_ext_check_done 加 1、右上角「已完成 x / 6 项」实时更新。',
      '六项全部完成时 branch 判定达标：弹出通关横幅、触发星光并播放达成音；点「重新检查」或按 R 可重置。',
      '复盘四步法：回顾目标 → 对比结果 → 分析原因 → 沉淀动作；可点击步骤切换，选中步骤会写入 seed_ext_review_step。',
    ],
    question: '六项检查里，哪一项最容易在路演现场被忽略？',
    answer: '「单位经济与增长数据自洽」最容易被忽略：ARR、NRR、LTV/CAC 与估值倍数之间必须能互相验证，否则一个追问就会露馅（示例）。',
    operation:
      '依次点击左侧六项检查按钮打勾；观察右上角「已完成 x / 6 项」与完成横幅、星光；点「重新检查」或按 R 重置；点击右侧复盘四步法的步骤切换；点击「口径」热点查看复盘说明；点击下方翻转卡翻面；按 F 全屏；点「上一页」回到 TS 条款体检，点「下一页」进入投决会终局。',
    transition: '清单打勾完成，最后进投决会：一道选择题 + 三票投票，给出你的最终投决结论。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 投决会终局（选择题 + 三票投票 + 彩带）
function buildInvestmentCommitteePage(): Page {
  const p = page('ext28', '投决会终局', { type: 'gradient', color: C.space, color2: '#101B35', angle: 150 });

  const kicker = pageKicker('ext28-kicker', 'FINALE 01 / 投决会 · IC DECISION');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext28-title', '投决会终局：给出你的投决结论');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext28-sub', '先完成左侧投决选择题，再用三票给出结论；答对且三票赞成即通过并触发彩带。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext28-num', '28 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const icQuiz = quiz({
    id: 'ext28-quiz',
    name: '投决选择题',
    x: 120,
    y: 228,
    width: 840,
    height: 640,
    prefix: '投决会 · 选择题',
    question: '以下哪一条最能支持领投星火 A 轮？',
    options: [
      { id: 'ext28-opt-a', text: 'ARR 1.05 亿、NRR 132%、LTV/CAC 4.0 倍，2.4 倍 PS 低于可比交易 3.2 倍', correct: true },
      { id: 'ext28-opt-b', text: '团队口号响亮、办公室位于核心商圈', correct: false },
      { id: 'ext28-opt-c', text: '赛道玩家最少，几乎没有竞争对手', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'seed_ext_ic_quiz',
    explanation: '投决看四件事：增长质量（ARR、NRR）、单位经济（LTV / CAC）、估值安全边际（2.4 倍 vs 3.2 倍中位数）以及团队与里程碑是否可验证。',
    correctText: '答对了！增长质量 + 单位经济 + 安全边际，是领投的三条硬理由。',
    wrongText: '再想想：投决结论要建立在数据与逻辑上，而不是口号或赛道想象。',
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
  animate(icQuiz, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 540 });
  interact(icQuiz, 'doubleClick', [act.audio('seed-asset-chime', false)]);

  const tally = t({
    id: 'ext28-tally',
    name: '投票动态计票文本',
    x: 30,
    y: 116,
    width: 740,
    height: 36,
    text: '赞成 {{seed_ext_ic_yes}} 票 · 补充尽调 {{seed_ext_ic_more}} 票 · 反对 {{seed_ext_ic_no}} 票',
    style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  animate(tally, 'fadeIn', { startMode: 'delay', delay: 320, duration: 380 });

  const voteSpecs = [
    { key: 'yes', x: 30, label: '投赞成 +1', icon: 'thumbsUp', accent: C.teal, hover: '#7BEBD3', on: C.onTeal, border: C.teal, varName: 'seed_ext_ic_yes', delay: 400 },
    { key: 'more', x: 282, label: '补充尽调 +1', icon: 'search', accent: C.gold, hover: '#FFD87A', on: C.onGold, border: C.gold, varName: 'seed_ext_ic_more', delay: 450 },
    { key: 'no', x: 534, label: '反对 +1', icon: 'close', accent: '#16264A', hover: '#22335A', on: C.coralSoft, border: C.coral, varName: 'seed_ext_ic_no', delay: 500 },
  ];
  const voteBtns: ButtonNode[] = voteSpecs.map((spec) => {
    const vote = btn({
      id: `ext28-vote-${spec.key}`,
      name: `投决投票 · ${spec.label}`,
      x: spec.x,
      y: 168,
      width: 236,
      height: 62,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'glow',
      style: {
        background: spec.accent,
        hoverBackground: spec.hover,
        textColor: spec.on,
        fontSize: 20,
        fontWeight: 700,
        radius: 28,
        borderColor: spec.border,
        borderWidth: spec.key === 'no' ? 2 : 0,
        paddingX: 12,
      },
    });
    interact(vote, 'click', [act.audio('seed-asset-chime', false), act.addVar(spec.varName, '1')]);
    interact(vote, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(vote, pressClip(vote));
    return vote;
  });
  voteBtns.forEach((node, index) => {
    animate(node, 'riseIn', { startMode: 'delay', delay: voteSpecs[index].delay, duration: 380 });
  });

  const resultSpecs = [
    {
      key: 'pass',
      fillA: '#12332F',
      fillB: '#0E2320',
      stroke: C.teal,
      accent: C.teal,
      icon: 'trophy',
      title: '投决通过！三道门槛全部通过。',
      body: '增长质量 × 单位经济 × 估值安全边际：建议领投并进入交割，按 24 个月计划投放 3000 万元（示例）。',
    },
    {
      key: 'partial',
      fillA: '#1B2948',
      fillB: '#141F3A',
      stroke: C.gold,
      accent: C.gold,
      icon: 'info',
      title: '还差三票：当前赞成 {{seed_ext_ic_yes}} 票',
      body: '投决会需要 3 票赞成且左侧选择题答对；继续点「投赞成 +1」或先完成选择题（示例规则）。',
    },
    {
      key: 'gate',
      fillA: '#3A2118',
      fillB: '#24130E',
      stroke: C.coral,
      accent: C.coralSoft,
      icon: 'warning',
      title: '先答对左侧选择题',
      body: '投决结论要建立在数据与逻辑上：先完成左侧选择题并答对，再宣布投决结果（示例）。',
    },
  ];
  const resultPanels = resultSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `ext28-${spec.key}-bg`,
          name: '投决结果底板',
          x: 0,
          y: 0,
          width: 740,
          height: 170,
          radius: 20,
          fill: { type: 'linear', color: spec.fillA, color2: spec.fillB, angle: 140, opacity: 1 },
          stroke: { color: spec.stroke, width: 2, opacity: 1 },
          shadow: softShadow,
        }),
        icon({ id: `ext28-${spec.key}-icon`, name: '结果图标', x: 22, y: 20, width: 42, height: 42, icon: spec.icon, color: spec.accent, strokeWidth: 2 }),
        t({ id: `ext28-${spec.key}-title`, name: '结果标题', x: 76, y: 16, width: 640, height: 36, text: spec.title, style: { fontSize: 22, fontWeight: 700, color: spec.accent, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `ext28-${spec.key}-body`, name: '结果说明', x: 24, y: 60, width: 692, height: 96, text: spec.body, style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      ],
      { id: `ext28-${spec.key}`, name: `投决结果：${spec.key}（初始隐藏）`, x: 30, y: 258, width: 740, height: 170, visible: false },
    ),
  );

  const announceBtn = btn({
    id: 'ext28-announce',
    name: '宣布投决结果按钮',
    x: 30,
    y: 452,
    width: 250,
    height: 52,
    label: '宣布投决结果',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { ...goldBtnStyle, fontSize: 19, radius: 26, paddingX: 14 },
  });
  animate(announceBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 380 });
  interact(announceBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.branch(
      when('seed_ext_ic_quiz', 'eq', 'correct'),
      [
        act.branch(
          when('seed_ext_ic_yes', 'gte', '3'),
          [
            act.hide('ext28-partial', 'none'),
            act.hide('ext28-gate', 'none'),
            act.show('ext28-pass', 'pop'),
            act.show('ext28-confetti', 'none'),
            act.audio('seed-asset-success', false),
          ],
          [
            act.hide('ext28-pass', 'none'),
            act.hide('ext28-gate', 'none'),
            act.hide('ext28-confetti', 'none'),
            act.show('ext28-partial', 'pop'),
          ],
        ),
      ],
      [
        act.hide('ext28-pass', 'none'),
        act.hide('ext28-partial', 'none'),
        act.hide('ext28-confetti', 'none'),
        act.show('ext28-gate', 'pop'),
        act.audio('seed-asset-alert', false),
      ],
    ),
  ]);
  interact(announceBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(announceBtn, pressClip(announceBtn));

  const resetBtn = btn({
    id: 'ext28-reset',
    name: '重置投票按钮',
    x: 300,
    y: 452,
    width: 170,
    height: 52,
    label: '重置投票',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 18, radius: 26, paddingX: 12 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 580, duration: 380 });
  interact(resetBtn, 'click', [
    act.audio('seed-asset-chime', false),
    act.setVar('seed_ext_ic_quiz', '0'),
    act.setVar('seed_ext_ic_yes', '0'),
    act.setVar('seed_ext_ic_more', '0'),
    act.setVar('seed_ext_ic_no', '0'),
    act.resetPage(),
  ]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const ruleTip = t({
    id: 'ext28-rule-tip',
    name: '投决规则简述',
    x: 488,
    y: 460,
    width: 282,
    height: 36,
    text: '三票赞成 + 答对即通过',
    style: { fontSize: 15, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const ruleHot = hotspot({
    id: 'ext28-hot',
    name: '投决规则热点',
    x: 724,
    y: 22,
    width: 46,
    height: 46,
    label: '规则',
    tip: '投决会三票制：先答对左侧选择题，再投出三票「赞成」；三票赞成且答对即通过，触发彩带（示例规则）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  animate(ruleHot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 400 });
  interact(ruleHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(ruleHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const icPanel = group(
    [
      extCard('ext28-panel-bg', '投决面板底板', 0, 0, 800, 640, C.panel, C.line, 26),
      shape('rect', { id: 'ext28-panel-bar', name: '投决强调条', x: 30, y: 20, width: 46, height: 6, radius: 3, fill: { type: 'solid', color: C.coral, color2: C.coral, angle: 0, opacity: 1 } }),
      t({ id: 'ext28-panel-title', name: '投决面板标题', x: 30, y: 36, width: 420, height: 36, text: '投决会投票（三票制）', style: { fontSize: 24, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext28-panel-sub', name: '投决面板说明', x: 30, y: 76, width: 740, height: 28, text: '先答对左侧选择题，再投出三票；三票「赞成」即通过。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      tally,
      ...voteBtns,
      ...resultPanels,
      announceBtn,
      resetBtn,
      ruleTip,
      t({ id: 'ext28-ic-questions', name: '投决四问清单', x: 30, y: 536, width: 740, height: 80, text: '投决四问：① 增长质量（ARR、NRR）② 单位经济（LTV / CAC、回本周期）③ 估值与安全边际（2.4 倍 vs 3.2 倍）④ 团队与里程碑是否可验证。', style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
      ruleHot,
    ],
    { id: 'ext28-panel', name: '投决会投票面板', x: 1000, y: 228, width: 800, height: 640 },
  );
  animate(icPanel, 'slideInRight', { startMode: 'delay', delay: 260, duration: 540 });

  const confetti = effect({
    id: 'ext28-confetti',
    name: '投决通过彩带特效',
    x: 120,
    y: 228,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [C.coral, C.gold, C.teal, C.ivory],
    count: 72,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext28', '28');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_ic_quiz', '0'),
    act.setVar('seed_ext_ic_yes', '0'),
    act.setVar('seed_ext_ic_more', '0'),
    act.setVar('seed_ext_ic_no', '0'),
    act.hide('ext28-pass', 'none'),
    act.hide('ext28-partial', 'none'),
    act.hide('ext28-gate', 'none'),
    act.hide('ext28-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('seed_ext_ic_yes', '0'), act.setVar('seed_ext_ic_more', '0'), act.setVar('seed_ext_ic_no', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, icQuiz, icPanel, confetti, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '最后进入「投决会终局」。左边是一道选择题：以下哪一条最能支持领投星火 A 轮？正确选项是 A：ARR 1.05 亿元、NRR 132%、LTV / CAC 4.0 倍，而且 2.4 倍 PS 低于可比交易中位数 3.2 倍——增长质量、单位经济与安全边际三条都占。右边是投决会三票制：请现场三位同事分别点「投赞成 +1」「补充尽调 +1」或「反对 +1」，上方计票实时更新。关键规则是：左侧选择题必须答对，并且三票都投赞成，点「宣布投决结果」才会显示「投决通过」并触发彩带；选择题没答对会提示先完成左侧题；答对了但赞成票不足三票，会提示还差三票。点「重置投票」可以全部清零重来。',
    goal: '用投决选择题与三票投票的终局挑战，让听众把前面所有互动收敛成一个清晰的投决结论，并体验投决会「数据 + 表决」的决策方式。',
    points: [
      '选择题正确答案 A：增长质量（ARR 1.05 亿、NRR 132%）、单位经济（LTV/CAC 4.0 倍）与估值安全边际（2.4 倍 vs 3.2 倍）。',
      '三票投票：三个按钮分别累加「赞成 / 补充尽调 / 反对」票数，上方计票动态文本实时更新。',
      '宣布规则：先判断选择题是否答对，再看赞成票是否达到 3 票；两者同时满足才通过并触发彩带。',
      '点「重置投票」或按 R 清空票数与题目，重建本页；按 F 全屏；点「规则」热点查看投决规则。',
    ],
    question: '如果投决会出现 2 票赞成、1 票要求补充尽调，你会怎么推进？',
    answer: '按流程补交数据室里的口径与趋势（客户集中度、NRR、回本周期），把「补充尽调」转成带期限的里程碑；不要强推表决，而是用补充材料换第三票（示例流程）。',
    operation:
      '完成左侧投决选择题；点击右侧「投赞成 +1」三票（或混合投票观察计票）；点「宣布投决结果」查看通过 / 还差三票 / 先答对题三种结果，通过时触发彩带；点「重置投票」清空；点击「规则」热点；按 F 全屏；点「上一页」回到复盘检查清单，点「下一页」进入通关行动清单。',
    transition: '投决会有结论之后，最后一步是行动：下一页用三张行动卡把路演收成下一步。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 通关行动清单（下一步行动）
function buildNextStepsPage(): Page {
  const p = page('ext29', '通关行动清单', { type: 'gradient', color: C.spaceDeep, color2: '#15213F', angle: 145 });

  const kicker = pageKicker('ext29-kicker', 'FINALE 02 / 下一步 · NEXT STEPS');
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 440 });
  const title = pageTitle('ext29-title', '通关行动：把路演变成下一步');
  animate(title, 'riseIn', { startMode: 'delay', delay: 100, duration: 520 });
  const sub = pageSub('ext29-sub', '三章互动到此收官：确认三项下一步动作，把投决会开进日程。', 1000);
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 160, duration: 400 });
  const num = pageNum('ext29-num', '29 / 30');
  animate(num, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });

  const actions = [
    {
      id: 'ext29-card-1',
      x: 120,
      icon: 'calendar',
      accent: C.coral,
      hover: '#FF8A70',
      on: C.onCoral,
      title: '预约尽调会议',
      tag: '下一步 · 60 分钟',
      desc: '约定 60 分钟线上尽调，核对数据室口径、单位经济模型与 2027 年预算。',
      btnLabel: '加入日程',
    },
    {
      id: 'ext29-card-2',
      x: 680,
      icon: 'folder',
      accent: C.gold,
      hover: '#FFD87A',
      on: C.onGold,
      title: '打开数据室',
      tag: '下一步 · 一页纸 BP',
      desc: '一页纸 BP、单位经济模型与客户案例口径，尽调前同步给投资团队（示例资料）。',
      btnLabel: '加入日程',
    },
    {
      id: 'ext29-card-3',
      x: 1240,
      icon: 'bell',
      accent: C.teal,
      hover: '#7BEBD3',
      on: C.onTeal,
      title: '关注后续进展',
      tag: '下一步 · 里程碑更新',
      desc: '加入关注清单，接收 2027 Q2 市场 2.0 发布与 2027 Q1 交割里程碑更新。',
      btnLabel: '加入日程',
    },
  ];
  const actionCards: SceneNode[] = actions.map((action, index) => {
    const actionBtn = btn({
      id: `${action.id}-btn`,
      name: '加入日程按钮',
      x: 30,
      y: 256,
      width: 230,
      height: 54,
      label: action.btnLabel,
      icon: 'arrowRight',
      iconPosition: 'right',
      hoverEffect: 'glow',
      style: {
        background: action.accent,
        hoverBackground: action.hover,
        textColor: action.on,
        fontSize: 21,
        fontWeight: 700,
        radius: 27,
        borderColor: action.accent,
        borderWidth: 0,
        paddingX: 18,
      },
    });
    const doneBg = shape('roundRect', {
      id: `ext29-done-bg-${index + 1}`,
      name: '已加入日程底板（初始隐藏）',
      x: 30,
      y: 256,
      width: 260,
      height: 54,
      radius: 27,
      visible: false,
      fill: { type: 'solid', color: '#12332F', color2: '#12332F', angle: 0, opacity: 1 },
      stroke: { color: C.teal, width: 2, opacity: 1 },
    });
    const doneIcon = icon({
      id: `ext29-done-icon-${index + 1}`,
      name: '已加入日程图标（初始隐藏）',
      x: 44,
      y: 269,
      width: 28,
      height: 28,
      icon: 'check',
      color: C.teal,
      strokeWidth: 2.4,
      visible: false,
    });
    const doneText = t({
      id: `ext29-done-text-${index + 1}`,
      name: '已加入日程文本（初始隐藏）',
      x: 80,
      y: 262,
      width: 200,
      height: 42,
      visible: false,
      text: '已加入日程',
      style: { fontSize: 19, fontWeight: 700, color: '#B8E8DC', valign: 'middle', wrap: false, lineHeight: 1.3 },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${action.id}-bg`,
          name: '行动卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 340,
          radius: 26,
          fill: { type: 'linear', color: C.panel2, color2: C.panel, angle: 140, opacity: 1 },
          stroke: { color: C.line, width: 1.5, opacity: 1 },
          shadow: cardShadow,
        }),
        shape('rect', { id: `${action.id}-bar`, name: '行动强调条', x: 30, y: 24, width: 52, height: 6, radius: 3, fill: { type: 'solid', color: action.accent, color2: action.accent, angle: 0, opacity: 1 } }),
        icon({
          id: `${action.id}-icon`,
          name: '行动图标',
          x: 30,
          y: 46,
          width: 54,
          height: 54,
          icon: action.icon,
          color: action.accent,
          strokeWidth: 2,
          background: { type: 'solid', color: C.spaceDeep, color2: C.spaceDeep, angle: 0, opacity: 0.45 },
          radius: 16,
        }),
        t({ id: `${action.id}-title`, name: '行动标题', x: 100, y: 44, width: 396, height: 42, text: action.title, style: { fontSize: 27, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${action.id}-tag`, name: '行动标签', x: 100, y: 86, width: 360, height: 26, text: action.tag, style: { fontSize: 17, fontWeight: 600, color: action.accent, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
        t({ id: `${action.id}-desc`, name: '行动说明', x: 30, y: 128, width: 460, height: 84, text: action.desc, style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true, valign: 'top' } }),
        actionBtn,
        doneBg,
        doneIcon,
        doneText,
      ],
      { id: action.id, name: `下一步行动：${action.title}`, x: action.x, y: 228, width: 520, height: 340 },
    );
    animate(card, 'riseIn', { startMode: 'delay', delay: 240 + index * 80, duration: 540 });
    interact(actionBtn, 'click', [
      act.audio('seed-asset-chime', false),
      act.hide(actionBtn.id, 'zoom'),
      act.show(doneBg.id, 'pop'),
      act.show(doneIcon.id, 'pop'),
      act.show(doneText.id, 'pop'),
      act.addVar('seed_ext_next_done', '1'),
      act.branch(
        when('seed_ext_next_done', 'eq', '3'),
        [act.show('ext29-success', 'pop'), act.show('ext29-confetti', 'none'), act.audio('seed-asset-success', false)],
        [],
      ),
    ]);
    interact(actionBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
    bindPress(actionBtn, pressClip(actionBtn));
    return card;
  });

  const doneReadout = t({
    id: 'ext29-done-readout',
    name: '下一步完成动态文本',
    x: 1140,
    y: 24,
    width: 460,
    height: 40,
    text: '下一步已完成 {{seed_ext_next_done}} / 3 项',
    style: { fontSize: 20, fontWeight: 700, color: C.gold, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const ruleHot = hotspot({
    id: 'ext29-hot',
    name: '通关规则热点',
    x: 1620,
    y: 20,
    width: 40,
    height: 40,
    label: '规则',
    tip: '依次点击三张行动卡上的「加入日程」；三项全部确认后触发彩带与通关横幅；点「重置本页」或按 R 可重新来一次（示例）。',
    color: C.gold,
    labelColor: C.ivory,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  interact(ruleHot, 'click', [act.audio('seed-asset-chime', false)]);
  interact(ruleHot, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);

  const summaryPanel = group(
    [
      extCard('ext29-summary-bg', '一页纸要点底板', 0, 0, 1680, 152, C.panel, C.line, 24),
      icon({ id: 'ext29-summary-icon', name: '一页纸图标', x: 28, y: 20, width: 42, height: 42, icon: 'file', color: C.gold, strokeWidth: 2 }),
      t({ id: 'ext29-summary-title', name: '一页纸标题', x: 84, y: 18, width: 480, height: 40, text: '一页纸要点（示例）', style: { fontSize: 23, fontWeight: 700, color: C.ivory, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      doneReadout,
      t({ id: 'ext29-summary-text', name: '一页纸要点正文', x: 28, y: 76, width: 1220, height: 60, text: '我们要 3000 万元、出让 12%、投后 2.5 亿元；投向研发 45%、市场 30%、生态 15%、运营 10%；24 个月做到 ARR 1.4 亿元、付费客户 800 家、NRR 135%（示例）。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true, valign: 'top' } }),
      ruleHot,
    ],
    { id: 'ext29-summary', name: '一页纸要点面板', x: 120, y: 584, width: 1680, height: 152 },
  );
  animate(summaryPanel, 'riseIn', { startMode: 'delay', delay: 460, duration: 500 });
  animate(ruleHot, 'zoomIn', { startMode: 'delay', delay: 520, duration: 380 });

  const successBanner = group(
    [
      shape('roundRect', {
        id: 'ext29-success-bg',
        name: '通关横幅底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 96,
        radius: 22,
        fill: { type: 'linear', color: '#FFD87A', color2: C.gold, angle: 120, opacity: 1 },
        stroke: { color: '#FFE7B0', width: 2, opacity: 1 },
        shadow: { enabled: true, color: C.gold, blur: 28, offsetX: 0, offsetY: 10, opacity: 0.3 },
      }),
      icon({ id: 'ext29-success-icon', name: '通关奖杯', x: 22, y: 22, width: 48, height: 48, icon: 'trophy', color: C.onGold, strokeWidth: 2 }),
      t({ id: 'ext29-success-title', name: '通关标题', x: 84, y: 14, width: 1300, height: 40, text: '通关达成！三项下一步已全部加入日程。', style: { fontSize: 25, fontWeight: 700, color: C.onGold, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ id: 'ext29-success-desc', name: '通关说明', x: 84, y: 54, width: 1300, height: 30, text: '接下来进入第 30 页：总结与问答，把现场投票与 Q&A 一起做完（示例流程）。', style: { fontSize: 16, fontWeight: 600, color: '#4A3A10', valign: 'middle', wrap: false, lineHeight: 1.3 } }),
    ],
    { id: 'ext29-success', name: '通关行动完成横幅（初始隐藏）', x: 120, y: 756, width: 1680, height: 96, visible: false },
  );

  const resetBtn = btn({
    id: 'ext29-reset',
    name: '重置本页按钮',
    x: 1600,
    y: 860,
    width: 200,
    height: 42,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { ...ghostBtnStyle, fontSize: 17, radius: 21, paddingX: 10 },
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 380 });
  interact(resetBtn, 'click', [act.audio('seed-asset-chime', false), act.setVar('seed_ext_next_done', '0'), act.resetPage()]);
  interact(resetBtn, 'doubleClick', [act.audio('seed-asset-sparkle', false)]);
  bindPress(resetBtn, pressClip(resetBtn));

  const confetti = effect({
    id: 'ext29-confetti',
    name: '通关彩带特效',
    x: 120,
    y: 228,
    width: 1680,
    height: 640,
    kind: 'confetti',
    colors: [C.coral, C.gold, C.teal, C.ivory],
    count: 72,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next, pageNo, footer } = extNav('ext29', '29');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(pageNo, 'fadeIn', { startMode: 'delay', delay: 560, duration: 300 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 560, duration: 400 });
  animate(next, 'riseIn', { startMode: 'delay', delay: 620, duration: 400 });

  interact(p, 'pageEnter', [
    act.setVar('seed_ext_next_done', '0'),
    act.hide('ext29-success', 'none'),
    act.hide('ext29-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.setVar('seed_ext_next_done', '0'), act.resetPage()], { key: 'r' });
  bindExtKeys(p);

  add(p, kicker, title, sub, ...actionCards, summaryPanel, successBanner, resetBtn, confetti, footer, pageNo, prev, next);

  richNotes(p, {
    minutes: 2,
    script:
      '最后是「通关行动清单」，把整场路演收成下一步。三张行动卡：预约尽调会议——约定 60 分钟线上尽调，核对数据室口径、单位经济模型与 2027 年预算；打开数据室——一页纸 BP、单位经济模型与客户案例口径，尽调前同步给投资团队；关注后续进展——加入关注清单，接收 2027 Q2 市场 2.0 发布与 2027 Q1 交割里程碑更新。请现场同事依次点击「加入日程」，点完会变成绿色的「已加入日程」，右上角的「下一步已完成 x / 3 项」实时更新；三项全部完成会弹出通关横幅并触发彩带。下方一页纸要点再收一次：3000 万元、12%、投后 2.5 亿元，投向研发 45%、市场 30%、生态 15%、运营 10%，24 个月做到 ARR 1.4 亿元、客户 800 家。点「重置本页」或按 R 可以重新来一次，点「下一页」进入总结与问答。',
    goal: '用三张下一步行动卡与一页纸要点收束全部 30 页内容，让听众明确会后动作，并自然过渡到总结与问答页。',
    points: [
      '三项下一步：预约 60 分钟尽调会议、打开数据室（一页纸 BP / 单位经济 / 案例口径）、关注 2027 里程碑更新。',
      '每次点击「加入日程」：按钮收起并显示绿色「已加入日程」、seed_ext_next_done 加 1、右上角完成度实时更新。',
      '三项全部完成时 branch 判定达标：弹出通关横幅、触发彩带并播放达成音；点「重置本页」或按 R 可重置。',
      '一页纸要点：3000 万元 / 12% / 投后 2.5 亿元；研发 45%、市场 30%、生态 15%、运营 10%；24 个月 ARR 1.4 亿元、客户 800 家、NRR 135%（示例）。',
    ],
    question: '三项下一步里，哪一项最适合在路演结束后的 24 小时内完成？为什么？',
    answer: '打开数据室最合适：把一页纸 BP、单位经济模型与案例口径同步给投资团队，成本最低、能立刻推动尽调；随后再约 60 分钟尽调会议并持续更新里程碑（示例流程）。',
    operation:
      '依次点击三张行动卡上的「加入日程」按钮，观察右上角「下一步已完成 x / 3 项」与完成横幅、彩带；点击「规则」热点查看通关规则；点「重置本页」或按 R 重来；按 F 全屏；点「上一页」回到投决会终局，点「下一页」进入第 30 页总结与问答。',
    transition: '所有互动到此收官，下一页是整场路演的最后一页：总结与问答，把现场投票、Q&A 与意向按钮一起完成。',
  });
  return p;
}
