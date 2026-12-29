/**
 * 内置模板：电商客服实战——沟通、售后与投诉处理
 * 面向电商客服岗位的 30 页互动实战课件（1920×1080）：
 * 深海青 #0E3A4A 与薄荷绿 #5FD3C4 为主色，暖金与珊瑚橙点缀，
 * “聊天卡片 + 工单票据”式版式，配合 8 个互动闯关与 9 道随堂练习。
 *
 * 页面结构（30 页 · 7 大章节 · 约 60 分钟）：
 * 01 封面                      主视觉插画、开始学习 / 全屏 / 提示音按钮与课程路线
 * 02 第 01 章 · 课程导航        三站任务（角色认知 / 沟通四步法 / 顺序连点）与通关路线（章节页）
 * 03 客服角色新认知            客户流失原因图表、售前/售中/售后标签页与服务三问
 * 04 沟通四步法                四步步骤条、动态口诀与冷/暖/复述三张翻卡
 * 05 闯关 01 · 四步法顺序连点   按正确顺序点击步骤卡，顺序错误有提醒与震动反馈
 * 06 第 02 章 · 沟通基本功      本章任务、三项修炼与闯关路线（章节页）
 * 07 共情温度滑块              1–10 档滑块实时解读 + 三张话术翻卡 + 情景选择题
 * 08 3F 倾听与 5W1H 澄清       3F 卡片、5W1H 提问表、复述模板切换与热点
 * 09 闯关 02 · 打地鼠工单算术   先算 26 + 19 − 38，结果是几就敲几只地鼠
 * 10 第 03 章 · 售后处理        政策地图、六步流程与术语翻牌路线（章节页）
 * 11 售后政策地图              七日无理由 / 三包 / 物流生鲜标签页、规则表与选择题
 * 12 售后六步流程排序           拖拽排序六步流程 + 卡点提示与两张翻卡
 * 13 闯关 03 · 售后术语翻牌记忆  8 张翻卡、60 秒计时与 4 组配对检测
 * 14 第 04 章 · 投诉与升级      分级响应、情景决策与规则抢答路线（章节页）
 * 15 客诉分级与响应时效         L1–L4 分级表、渠道首响图表与 30 秒计时器
 * 16 闯关 04 · 投诉现场两幕决策  签收争议与拆封退货两幕情景，动态点评与综合判定
 * 17 闯关 05 · 平台规则快问快答  90 秒限时，三道“应受理 / 不受理”判断题
 * 18 第 05 章 · 实战闯关        工单分流、差评挽回与规则预测路线（章节页）
 * 19 闯关 06 · 工单分流配对      4 类工单问题与处理队列连线配对
 * 20 闯关 07 · 差评挽回限时连点  90 秒内按顺序点亮五步，附带提醒与彩带
 * 21 算法小课堂 · 分流规则预测   阅读 ticket-router.js 预测三行输出，完成选择题
 * 22 第 06 章 · 行业案例与数据   三类行业、KPI 看板与团队投票路线（章节页）
 * 23 行业案例 · 三类售后        生鲜 / 服饰 / 家电标签页、场景插画热点与案例思考
 * 24 客服 KPI 数据看板          一次解决率折线图、四项目标进度条与指标表
 * 25 闯关 08 · 团队改进投票      五个选项实时计票、占比与领先项动态计算
 * 26 第 07 章 · 复盘与结课      记录单、综合演练与课程总结路线（章节页）
 * 27 投诉记录单填写             四空填空 + 范例记录单 + 两张记录翻卡
 * 28 综合情景演练               “发错货 + 要投诉”情景选择题、四步法拆解与三条红线
 * 29 终极挑战 · 规则与隐私多选题 多选判题、60 秒计时、领取通关徽章与彩带
 * 30 课程总结与行动号召         知识地图、行动清单盖章、离场小调查与结业礼花
 *
 * 说明：课件中出现的调研数据、KPI 数值与响应时效均为教学示例，仅用于课堂讨论；
 * 法规与平台规则要点按《消费者权益保护法》《网络购买商品七日无理由退货暂行办法》
 * 等公开条文的教学化表述整理，不构成法律意见。
 */

import { SERIF_FONT } from '@/shared/palette';
import type {
  Action,
  ButtonNode,
  ChartOptions,
  FlipCardNode,
  GroupNode,
  Page,
  Project,
  SceneNode,
  TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
  add,
  animate,
  applyTemplateGameFeel,
  badge,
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
  pathNode,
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
} from './helpers';
import type { RichNotesInput } from './helpers';

// ================================================================ 配色与字体

/** 深海青主色 + 薄荷绿辅色，暖金与珊瑚橙作强调色 */
const C = {
  deep: '#0E3A4A',
  deep2: '#0B303D',
  deep3: '#08222C',
  teal: '#0E6B78',
  tealDeep: '#0A4E5A',
  tealBright: '#1C9CA8',
  mint: '#5FD3C4',
  mintBright: '#8CEBE0',
  mintSoft: '#DDF7F3',
  mintPale: '#F0FBF9',
  mintLine: '#A8E4DC',
  gold: '#F4B740',
  goldBright: '#FFCB66',
  goldDeep: '#A66E08',
  goldInk: '#5C3D00',
  goldPale: '#FFF4D9',
  goldLine: '#EFCE8A',
  coral: '#FF7A59',
  coralBright: '#FF957C',
  coralDeep: '#C24B2D',
  coralPale: '#FFE9E2',
  coralLine: '#F6BFB0',
  green: '#1F9D77',
  greenDark: '#0E5C47',
  greenPale: '#DDF4EC',
  greenLine: '#9ADDC8',
  red: '#E05252',
  redPale: '#FCE4E4',
  paper: '#F1FAF8',
  paper2: '#DFF3EF',
  card: '#FFFFFF',
  ink: '#0B2731',
  body: '#33525E',
  muted: '#658692',
  rule: '#CBE5E1',
  onDark: '#F2FBFA',
  onDarkSoft: '#C4E6E2',
  onDarkMuted: '#8FB6BC',
  darkCard: '#123F4F',
  darkCard2: '#0D3543',
  darkLine: '#2E6575',
} as const;

const FONT_SERIF = SERIF_FONT;
const FONT_NUM = '"Bahnschrift", "DIN Alternate", "Segoe UI", "Microsoft YaHei", sans-serif';
const FONT_MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

/** 白色内容卡柔和投影 */
const cardShadow = { enabled: true, color: '#0A2A34', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
/** 小卡片投影 */
const softShadow = { enabled: true, color: '#0A2A34', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.08 };
/** 深色页面卡片投影 */
const darkShadow = { enabled: true, color: '#020D12', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.42 };

/** 浅色页面图表统一配置 */
const lightChartBase: Partial<ChartOptions> = {
  palette: ['#0E7C8A', '#5FD3C4', '#F4B740', '#FF7A59', '#2B6FB8'],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: null,
  yMax: null,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 17,
  titleSize: 24,
  titleColor: C.ink,
  textColor: '#3B5A66',
  axisColor: '#B8D8D4',
  gridColor: '#E3F1EE',
  barRadius: 10,
  donutInner: 0.62,
  background: '#FFFFFF',
  radius: 24,
  padding: 24,
  legendPosition: 'bottom',
};

/** 深色页面图表统一配置 */
const darkChartBase: Partial<ChartOptions> = {
  palette: ['#5FD3C4', '#F4B740', '#FF7A59', '#8CEBE0', '#7FB3FF'],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: null,
  yMax: null,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 16,
  titleSize: 24,
  titleColor: C.onDark,
  textColor: '#BBDDE0',
  axisColor: '#3E7183',
  gridColor: '#1D4C5C',
  barRadius: 8,
  donutInner: 0.62,
  background: C.darkCard,
  radius: 24,
  padding: 24,
  legendPosition: 'bottom',
};

const AUDIO_CLICK = 'ecom-chime-click';
const AUDIO_SUCCESS = 'ecom-chime-success';
const AUDIO_ALERT = 'ecom-chime-alert';

// ================================================================ 通用辅助

/** 内容页眉标（左上角） */
function pageKicker(id: string, text: string, color: string = C.tealDeep): TextNode {
  return t({
    id,
    name: `栏目标签 · ${text}`,
    x: 90,
    y: 44,
    width: 1400,
    height: 30,
    text,
    style: { fontSize: 19, fontWeight: 700, color, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 内容页主标题（宋体大标题） */
function pageTitle(id: string, text: string, color: string = C.ink, width = 1480): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 86,
    y: 78,
    width,
    height: 66,
    text,
    style: { fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 800, color, lineHeight: 1.2, valign: 'middle', wrap: false },
  });
}

/** 内容页导语 */
function pageSub(id: string, text: string, color: string = C.body, width = 1520): TextNode {
  return t({
    id,
    name: `导语 · ${text}`,
    x: 90,
    y: 152,
    width,
    height: 34,
    text,
    style: { fontSize: 20, fontWeight: 500, color, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
}

/** 右上角页码角标：胶囊底板 + 文本「NN / 30」 */
function pageBadge(prefix: string, no: string, dark = false, y = 86): { pill: SceneNode; label: TextNode } {
  const pill = shape('roundRect', {
    id: `${prefix}-num-pill`,
    name: `页码底板 ${no} / 30`,
    x: 1622,
    y,
    width: 208,
    height: 46,
    radius: 23,
    fill: { type: 'solid', color: dark ? C.darkCard : C.deep },
    stroke: { color: dark ? '#3C7A88' : C.deep, width: dark ? 2 : 0 },
  });
  const label = t({
    id: `${prefix}-num`,
    name: `页码 ${no} / 30`,
    x: 1622,
    y,
    width: 208,
    height: 46,
    text: `${no} / 30`,
    style: {
      fontSize: 19,
      fontWeight: 700,
      color: dark ? '#9FD7D3' : C.onDark,
      align: 'center',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });
  return { pill, label };
}

/** 底部品牌页脚 */
function footerLine(prefix: string, color: string = C.muted): TextNode {
  return t({
    id: `${prefix}-footer`,
    name: '页脚品牌',
    x: 540,
    y: 1006,
    width: 840,
    height: 26,
    text: '电商客服实战 · 沟通、售后与投诉处理　｜　SERVICE LAB',
    style: { fontSize: 16, fontWeight: 500, color, letterSpacing: 1, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

type ButtonTone = 'mint' | 'teal' | 'gold' | 'coral' | 'green' | 'plain' | 'dark';

/** 小尺寸圆角按钮（统一配色与悬停效果） */
function chipBtn(input: {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: ButtonTone;
  fontSize?: number;
  radius?: number;
  name?: string;
  hoverEffect?: 'none' | 'lift' | 'scale' | 'glow';
}): ButtonNode {
  const tones: Record<ButtonTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
    mint: { background: C.mint, hoverBackground: C.mintBright, textColor: '#06303A', borderColor: C.mint, borderWidth: 0 },
    teal: { background: C.deep, hoverBackground: '#175266', textColor: C.onDark, borderColor: C.deep, borderWidth: 0 },
    gold: { background: C.gold, hoverBackground: C.goldBright, textColor: '#3A2700', borderColor: C.gold, borderWidth: 0 },
    coral: { background: C.coral, hoverBackground: C.coralBright, textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
    green: { background: C.green, hoverBackground: '#2AB68C', textColor: '#FFFFFF', borderColor: C.green, borderWidth: 0 },
    plain: { background: '#FFFFFF', hoverBackground: '#E2F5F1', textColor: C.tealDeep, borderColor: C.mintLine, borderWidth: 2 },
    dark: { background: C.darkCard, hoverBackground: '#1B5466', textColor: C.onDark, borderColor: '#3C7A88', borderWidth: 2 },
  };
  const tone = tones[input.tone ?? 'plain'];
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
      ...tone,
      fontSize: input.fontSize ?? 19,
      fontWeight: 700,
      radius: input.radius ?? 27,
      paddingX: 16,
    },
  });
}

/** 浅色 / 深色页面的底部翻页按钮：上一页 + 下一页 */
function navButtons(prefix: string, dark = false): { prev: ButtonNode; next: ButtonNode } {
  const prev = chipBtn({
    id: `${prefix}-prev`,
    label: '上一页',
    x: 90,
    y: 952,
    width: 150,
    height: 50,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: dark ? 'dark' : 'plain',
    fontSize: 18,
    radius: 25,
  });
  interact(prev, 'click', [act.prev()]);
  clickPop(prev);
  const next = chipBtn({
    id: `${prefix}-next`,
    label: '下一页',
    x: 1680,
    y: 952,
    width: 150,
    height: 50,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: dark ? 'mint' : 'teal',
    fontSize: 18,
    radius: 25,
  });
  interact(next, 'click', [act.next()]);
  clickPop(next);
  return { prev, next };
}

/** 批量挂入场动画：[节点, 预设, 延迟 ms, 时长 ms]；首项延迟保持 0，保证首屏入场不超 800ms */
function enterList(items: Array<[SceneNode, string, number, number?]>): void {
  for (const [node, preset, delay, duration] of items) {
    animate(node, preset, { startMode: 'delay', delay, duration: duration ?? 480 });
  }
}

/** 循环类装饰动画统一使用固定延迟，避免污染入场接续链 */
function startLoop(node: SceneNode, presetId: string, delay = 0, duration = 2600): void {
  animate(node, presetId, { startMode: 'delay', delay, duration });
}

/** 点击反馈：自动触发的弹性放大片段 */
function clickPop(node: SceneNode): void {
  animate(node, 'pop', { trigger: 'click', duration: 460 });
}

/** 悬停上浮反馈 */
function hoverLift(node: SceneNode): void {
  animate(node, 'hoverLift');
}

/** 圆角内容卡底板（局部坐标，用于 group 内部） */
function cardBg(
  id: string,
  width: number,
  height: number,
  opts: { fill?: string; stroke?: string; radius?: number; shadow?: typeof cardShadow | typeof softShadow | typeof darkShadow } = {},
): SceneNode {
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

/** 带底色的标签文本（胶囊样式） */
function chipText(input: {
  id: string;
  name?: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  bg: string;
  color: string;
  fontSize?: number;
  fontWeight?: number;
  align?: 'left' | 'center' | 'right';
  radius?: number;
  padding?: number;
  wrap?: boolean;
  visible?: boolean;
}): TextNode {
  return t({
    id: input.id,
    name: input.name ?? `标签 · ${input.text}`,
    x: input.x,
    y: input.y,
    width: input.width,
    height: input.height,
    text: input.text,
    visible: input.visible ?? true,
    background: { type: 'solid', color: input.bg, opacity: 1 },
    padding: input.padding ?? 8,
    radius: input.radius ?? Math.round(input.height / 2),
    style: {
      fontSize: input.fontSize ?? 18,
      fontWeight: input.fontWeight ?? 700,
      color: input.color,
      align: input.align ?? 'center',
      valign: 'middle',
      wrap: input.wrap ?? false,
      lineHeight: 1.35,
    },
  });
}

/** 状态横幅：图标 + 文案，默认隐藏，由交互 show / hide 切换（支持动态文本） */
function banner(input: {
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
}): GroupNode {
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
        name: `${input.name ?? '状态横幅'}文字`,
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

// ================================================================ 内嵌原创素材（SVG 插画 + WAV 提示音）

/** 封面主视觉：耳麦客服头像、对话气泡、服务四步法与满意度卡片（760×760） */
const HERO_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 760" width="760" height="760">
  <defs>
    <linearGradient id="heroBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#124657"/>
      <stop offset="1" stop-color="#082632"/>
    </linearGradient>
    <linearGradient id="heroMint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8CEBE0"/>
      <stop offset="1" stop-color="#3BBFB1"/>
    </linearGradient>
    <linearGradient id="heroGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFD478"/>
      <stop offset="1" stop-color="#F4B740"/>
    </linearGradient>
    <linearGradient id="heroCoral" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FF9E85"/>
      <stop offset="1" stop-color="#FF7A59"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="760" height="760" rx="44" fill="url(#heroBg)"/>
  <rect x="14" y="14" width="732" height="732" rx="36" fill="none" stroke="#2C6474" stroke-width="2"/>
  <circle cx="380" cy="340" r="232" fill="none" stroke="#1E5567" stroke-width="2" stroke-dasharray="4 12"/>
  <circle cx="380" cy="340" r="170" fill="none" stroke="#2C6474" stroke-width="2"/>
  <path d="M232 340 a148 148 0 0 1 296 0" fill="none" stroke="url(#heroMint)" stroke-width="22" stroke-linecap="round"/>
  <rect x="196" y="326" width="52" height="106" rx="24" fill="url(#heroMint)"/>
  <rect x="512" y="326" width="52" height="106" rx="24" fill="url(#heroMint)"/>
  <rect x="206" y="344" width="32" height="70" rx="16" fill="#0B2E3A" opacity="0.45"/>
  <rect x="522" y="344" width="32" height="70" rx="16" fill="#0B2E3A" opacity="0.45"/>
  <path d="M538 424 q0 64 -80 72" fill="none" stroke="url(#heroMint)" stroke-width="10" stroke-linecap="round"/>
  <circle cx="456" cy="498" r="16" fill="url(#heroGold)"/>
  <circle cx="380" cy="346" r="104" fill="#F3FBF9"/>
  <circle cx="344" cy="330" r="11" fill="#0E3A4A"/>
  <circle cx="416" cy="330" r="11" fill="#0E3A4A"/>
  <path d="M340 374 q40 34 80 0" fill="none" stroke="#0E3A4A" stroke-width="10" stroke-linecap="round"/>
  <rect x="48" y="126" width="236" height="108" rx="26" fill="#F3FBF9"/>
  <path d="M110 230 l-8 36 44 -32 z" fill="#F3FBF9"/>
  <text x="76" y="172" font-size="26" font-weight="800" fill="#0E3A4A" font-family="'Microsoft YaHei','PingFang SC',sans-serif">您好，我在！</text>
  <text x="76" y="208" font-size="17" fill="#4C7684" font-family="'Microsoft YaHei','PingFang SC',sans-serif">已接起 · 30 秒内回复</text>
  <rect x="466" y="112" width="244" height="100" rx="26" fill="url(#heroMint)"/>
  <text x="494" y="156" font-size="25" font-weight="800" fill="#073039" font-family="'Microsoft YaHei','PingFang SC',sans-serif">问题已解决</text>
  <text x="494" y="188" font-size="16" fill="#0B4A54" font-family="'Microsoft YaHei','PingFang SC',sans-serif">退款 2 小时内到账</text>
  <rect x="60" y="566" width="372" height="122" rx="28" fill="#123F50" stroke="#2E6575" stroke-width="2"/>
  <text x="88" y="606" font-size="17" fill="#9FD7D3" font-family="'Microsoft YaHei','PingFang SC',sans-serif">服务四步法</text>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="19" font-weight="700" text-anchor="middle">
    <rect x="84" y="626" width="70" height="40" rx="20" fill="#1B5568"/><text x="119" y="653" fill="#8CEBE0">倾听</text>
    <rect x="166" y="626" width="70" height="40" rx="20" fill="#1B5568"/><text x="201" y="653" fill="#8CEBE0">共情</text>
    <rect x="248" y="626" width="70" height="40" rx="20" fill="#1B5568"/><text x="283" y="653" fill="#8CEBE0">澄清</text>
    <rect x="330" y="626" width="70" height="40" rx="20" fill="#F4B740"/><text x="365" y="653" fill="#3A2700">闭环</text>
  </g>
  <rect x="484" y="562" width="218" height="126" rx="28" fill="#123F50" stroke="#2E6575" stroke-width="2"/>
  <text x="512" y="604" font-size="18" fill="#9FD7D3" font-family="'Microsoft YaHei','PingFang SC',sans-serif">客户满意度</text>
  <text x="510" y="660" font-size="50" font-weight="800" fill="#F4B740" font-family="'Bahnschrift','Segoe UI',sans-serif">4.8</text>
  <text x="606" y="656" font-size="22" fill="#C4E6E2" font-family="'Microsoft YaHei','PingFang SC',sans-serif">/ 5.0</text>
  <path d="M668 300 l9 22 24 3 -18 16 5 23 -20 -12 -20 12 5 -23 -18 -16 24 -3z" fill="url(#heroCoral)"/>
  <path d="M84 436 l7 17 18 2 -14 12 4 18 -15 -9 -15 9 4 -18 -14 -12 18 -2z" fill="url(#heroGold)"/>
</svg>
`;

/** 行业案例插画：生鲜 / 服饰 / 家电三块售后证据链面板（760×510） */
const DESK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 510" width="760" height="510">
  <defs>
    <linearGradient id="dskBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#124657"/>
      <stop offset="1" stop-color="#082632"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="760" height="510" rx="32" fill="url(#dskBg)"/>
  <rect x="10" y="10" width="740" height="490" rx="24" fill="none" stroke="#2C6474" stroke-width="2"/>
  <text x="32" y="46" font-size="24" font-weight="800" fill="#F2FBFA" font-family="'Microsoft YaHei','PingFang SC',sans-serif">三类行业 · 售后证据链</text>
  <text x="32" y="70" font-size="14" fill="#8FB6BC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">同一套流程，不同的证据与时效</text>

  <rect x="18" y="88" width="228" height="404" rx="20" fill="#123F4F" stroke="#2E6575" stroke-width="2"/>
  <rect x="34" y="102" width="78" height="30" rx="15" fill="#5FD3C4"/>
  <text x="73" y="122" text-anchor="middle" font-size="15" font-weight="800" fill="#073039" font-family="'Microsoft YaHei','PingFang SC',sans-serif">生鲜</text>
  <ellipse cx="132" cy="240" rx="56" ry="54" fill="#1B5265"/>
  <path d="M132 196 c-28 0 -42 24 -42 50 0 30 22 52 42 52 20 0 42 -22 42 -52 0 -26 -14 -50 -42 -50 z" fill="#FF7A59"/>
  <path d="M132 196 c0 -16 10 -27 27 -29 -2 17 -11 27 -27 29 z" fill="#5FD3C4"/>
  <path d="M132 196 c0 -12 -8 -23 -25 -25 2 15 10 23 25 25 z" fill="#8CEBE0"/>
  <circle cx="118" cy="242" r="3" fill="#FFE1D6"/><circle cx="132" cy="260" r="3" fill="#FFE1D6"/><circle cx="146" cy="240" r="3" fill="#FFE1D6"/>
  <text x="132" y="338" text-anchor="middle" font-size="21" font-weight="800" fill="#F2FBFA" font-family="'Microsoft YaHei','PingFang SC',sans-serif">怕慢</text>
  <text x="132" y="380" text-anchor="middle" font-size="16" fill="#C4E6E2" font-family="'Microsoft YaHei','PingFang SC',sans-serif">签收 24h 内报损</text>
  <rect x="36" y="396" width="192" height="42" rx="21" fill="#0C2F3C"/>
  <text x="132" y="423" text-anchor="middle" font-size="16" font-weight="700" fill="#8CEBE0" font-family="'Microsoft YaHei','PingFang SC',sans-serif">坏果按比例赔付</text>
  <text x="132" y="472" text-anchor="middle" font-size="14" fill="#8FB6BC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">证据：坏果 + 面单同框</text>

  <rect x="266" y="88" width="228" height="404" rx="20" fill="#123F4F" stroke="#2E6575" stroke-width="2"/>
  <rect x="282" y="102" width="78" height="30" rx="15" fill="#F4B740"/>
  <text x="321" y="122" text-anchor="middle" font-size="15" font-weight="800" fill="#3A2700" font-family="'Microsoft YaHei','PingFang SC',sans-serif">服饰</text>
  <ellipse cx="380" cy="240" rx="56" ry="54" fill="#1B5265"/>
  <path d="M380 196 l30 -14 24 17 -15 24 -13 -6 v60 h-52 v-60 l-13 6 -15 -24 24 -17 z" fill="#F4B740"/>
  <rect x="371" y="214" width="18" height="12" rx="3" fill="#FFF4D9"/>
  <path d="M380 214 v22" stroke="#A66E08" stroke-width="3" stroke-linecap="round"/>
  <text x="380" y="338" text-anchor="middle" font-size="21" font-weight="800" fill="#F2FBFA" font-family="'Microsoft YaHei','PingFang SC',sans-serif">怕痕</text>
  <text x="380" y="380" text-anchor="middle" font-size="16" fill="#C4E6E2" font-family="'Microsoft YaHei','PingFang SC',sans-serif">吊牌 · 洗水标 · 配件</text>
  <rect x="284" y="396" width="192" height="42" rx="21" fill="#0C2F3C"/>
  <text x="380" y="423" text-anchor="middle" font-size="16" font-weight="700" fill="#FFCB66" font-family="'Microsoft YaHei','PingFang SC',sans-serif">拆封试穿 ≠ 不完好</text>
  <text x="380" y="472" text-anchor="middle" font-size="14" fill="#8FB6BC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">证据：吊牌 + 水洗标照片</text>

  <rect x="514" y="88" width="228" height="404" rx="20" fill="#123F4F" stroke="#2E6575" stroke-width="2"/>
  <rect x="530" y="102" width="78" height="30" rx="15" fill="#FF7A59"/>
  <text x="569" y="122" text-anchor="middle" font-size="15" font-weight="800" fill="#FFFFFF" font-family="'Microsoft YaHei','PingFang SC',sans-serif">家电</text>
  <ellipse cx="628" cy="240" rx="56" ry="54" fill="#1B5265"/>
  <rect x="580" y="200" width="96" height="100" rx="20" fill="#FF7A59"/>
  <rect x="600" y="188" width="56" height="16" rx="8" fill="#FFB3A0"/>
  <circle cx="628" cy="234" r="17" fill="#FFE9E2"/>
  <circle cx="628" cy="234" r="7" fill="#C24B2D"/>
  <rect x="596" y="268" width="64" height="10" rx="5" fill="#FFE9E2"/>
  <text x="628" y="338" text-anchor="middle" font-size="21" font-weight="800" fill="#F2FBFA" font-family="'Microsoft YaHei','PingFang SC',sans-serif">怕说不清</text>
  <text x="628" y="380" text-anchor="middle" font-size="16" fill="#C4E6E2" font-family="'Microsoft YaHei','PingFang SC',sans-serif">排障 → 上门 → 换修</text>
  <rect x="532" y="396" width="192" height="42" rx="21" fill="#0C2F3C"/>
  <text x="628" y="423" text-anchor="middle" font-size="16" font-weight="700" fill="#FF9E85" font-family="'Microsoft YaHei','PingFang SC',sans-serif">7 退 · 15 换 · 三包修</text>
  <text x="628" y="472" text-anchor="middle" font-size="14" fill="#8FB6BC" font-family="'Microsoft YaHei','PingFang SC',sans-serif">证据：序列号 + 检测结论</text>
</svg>
`;

/** 模板内嵌素材：2 张原创 SVG 插画 + 3 段 WAV 提示音，全部随项目离线打包 */
function buildAssets() {
  return [
    svgAsset({ id: 'ecom-asset-hero', name: '客服主视觉.svg', svg: HERO_SVG }),
    svgAsset({ id: 'ecom-asset-desk', name: '三类行业售后证据链.svg', svg: DESK_SVG }),
    chimeAsset({ id: AUDIO_CLICK, name: '点击提示音.wav', variant: 'click' }),
    chimeAsset({ id: AUDIO_SUCCESS, name: '通关提示音.wav', variant: 'success' }),
    chimeAsset({ id: AUDIO_ALERT, name: '提醒音.wav', variant: 'alert' }),
  ];
}

// ================================================================ 01 封面

function buildCoverPage(): Page {
  const P = 'ecs01';
  const p = page('ecom-p01', '封面 · 电商客服实战', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 140 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 560,
    width: 720,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.09 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '右上暖金光晕',
    x: 1300,
    y: 0,
    width: 620,
    height: 500,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 },
  });
  const bubbles = effect({
    id: `${P}-bubbles`,
    name: '上升气泡装饰',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'bubbles',
    colors: [C.mint, C.gold, C.coral],
    count: 24,
    speed: 0.5,
    size: 0.8,
    loop: true,
    autoPlay: true,
  });

  const kicker = t({
    id: `${P}-kicker`,
    name: '封面眉标',
    x: 104,
    y: 116,
    width: 820,
    height: 34,
    text: '电商运营 · 客服岗位实战课　CUSTOMER SERVICE LAB',
    style: { fontSize: 22, fontWeight: 700, color: C.mint, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rule = shape('rect', {
    id: `${P}-rule`,
    name: '标题装饰短线',
    x: 104,
    y: 160,
    width: 72,
    height: 6,
    radius: 3,
    fill: { type: 'solid', color: C.gold },
  });
  const title = t({
    id: `${P}-title`,
    name: '主标题 · 电商客服实战',
    x: 96,
    y: 180,
    width: 900,
    height: 112,
    text: '电商客服实战',
    style: { fontFamily: FONT_SERIF, fontSize: 96, fontWeight: 800, color: C.onDark, letterSpacing: 6, valign: 'middle', wrap: false, lineHeight: 1.15 },
  });
  const subtitle = t({
    id: `${P}-sub`,
    name: '副标题 · 沟通售后与投诉处理',
    x: 104,
    y: 296,
    width: 900,
    height: 66,
    text: '沟通 · 售后 · 投诉处理',
    style: { fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: C.mint, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
  const desc = t({
    id: `${P}-desc`,
    name: '封面导语',
    x: 104,
    y: 382,
    width: 860,
    height: 100,
    text: '从“客户很生气”到“客户很满意”：\n用沟通四步法、售后六步流程与分级响应，练出能扛事的服务力。',
    style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  const btnStart = chipBtn({
    id: `${P}-start`,
    label: '开始学习',
    x: 104,
    y: 512,
    width: 250,
    height: 64,
    icon: 'play',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 24,
    radius: 32,
    hoverEffect: 'scale',
  });
  const btnFull = chipBtn({
    id: `${P}-full`,
    label: '全屏放映',
    x: 374,
    y: 512,
    width: 196,
    height: 64,
    icon: 'fit',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 21,
    radius: 32,
  });
  const btnAudio = chipBtn({
    id: `${P}-audio`,
    label: '提示音',
    x: 590,
    y: 512,
    width: 196,
    height: 64,
    icon: 'bell',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 21,
    radius: 32,
  });
  const toast = chipText({
    id: `${P}-toast`,
    name: '提示音已开启提示（初始隐藏）',
    text: '提示音已开启',
    x: 806,
    y: 520,
    width: 190,
    height: 48,
    bg: C.gold,
    color: '#3A2700',
    fontSize: 17,
    visible: false,
  });

  const meta = chipText({
    id: `${P}-meta`,
    name: '课程时长与规模',
    text: '共 30 页 · 约 60 分钟　｜　7 大章节 · 8 个互动闯关',
    x: 104,
    y: 596,
    width: 870,
    height: 52,
    bg: '#0F3645',
    color: '#DDF7F3',
    fontSize: 20,
    fontWeight: 600,
    align: 'center',
    radius: 26,
    padding: 12,
  });

  const routeLabels = ['01 沟通基本功', '02 售后处理', '03 投诉升级', '04 实战闯关', '05 行业案例', '06 复盘结课'];
  const routeChips = routeLabels.map((label, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return chipText({
      id: `${P}-route-${index + 1}`,
      name: `课程路线标签 ${index + 1}`,
      text: label,
      x: col * 278,
      y: row * 54,
      width: 262,
      height: 44,
      bg: '#10394A',
      color: C.onDarkSoft,
      fontSize: 18,
      fontWeight: 600,
      align: 'center',
      radius: 22,
      padding: 6,
    });
  });
  const routeGroup = group(routeChips, { id: `${P}-route`, name: '课程路线标签组', x: 104, y: 668, width: 840, height: 98 });

  const hero = img({
    id: `${P}-hero`,
    name: '主视觉 · 客服工作台插画',
    x: 1090,
    y: 108,
    width: 700,
    height: 700,
    assetId: 'ecom-asset-hero',
    fit: 'contain',
    radius: 36,
    alt: '客服主视觉插画：戴着耳麦的客服头像，周围是“您好，我在”“问题已解决”对话气泡、满意度 4.8 分与服务四步法标签。',
    border: { color: C.darkLine, width: 0, opacity: 1 },
    shadow: darkShadow,
  });

  const statCard = group(
    [
      shape('roundRect', {
        id: `${P}-stat-bg`,
        name: '服务战报底板',
        x: 0,
        y: 0,
        width: 620,
        height: 96,
        radius: 24,
        fill: { type: 'solid', color: C.darkCard },
        stroke: { color: C.darkLine, width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: `${P}-stat-icon`,
        name: '服务战报图标',
        x: 22,
        y: 26,
        width: 44,
        height: 44,
        icon: 'chartLine',
        color: C.mint,
        strokeWidth: 2.2,
      }),
      t({
        id: `${P}-stat-label`,
        name: '服务战报眉标',
        x: 82,
        y: 12,
        width: 520,
        height: 28,
        text: '今日服务战报（示例数据）',
        style: { fontSize: 16, fontWeight: 600, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-stat-text`,
        name: '服务战报数据',
        x: 82,
        y: 40,
        width: 520,
        height: 40,
        text: '首响 26 秒 · 一次解决 78% · 满意度 4.8 / 5',
        style: { fontSize: 20, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: `${P}-stat`, name: '今日服务战报卡片', x: 1150, y: 830, width: 620, height: 96 },
  );

  const badge = pageBadge(P, '01', true, 40);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    bubbles,
    kicker,
    rule,
    title,
    subtitle,
    desc,
    btnStart,
    btnFull,
    btnAudio,
    toast,
    meta,
    routeGroup,
    hero,
    statCard,
    badge.pill,
    badge.label,
    footer,
  );

  // 交互：开始学习 / 全屏 / 提示音
  interact(btnStart, 'click', [act.audio(AUDIO_CLICK), act.goto('ecom-p02')]);
  interact(btnFull, 'click', [act.fullscreen()]);
  interact(btnAudio, 'click', [act.audio(AUDIO_CLICK), act.show(`${P}-toast`, 'pop'), act.wait(1500), act.hide(`${P}-toast`, 'fade')]);
  clickPop(btnStart);
  clickPop(btnFull);
  clickPop(btnAudio);
  hoverLift(routeGroup);
  hoverLift(statCard);

  // 入场：首屏 kicker 延迟 0，其余错峰
  enterList([
    [kicker, 'riseIn', 0, 480],
    [title, 'riseIn', 80, 600],
    [subtitle, 'fadeIn', 160, 460],
    [desc, 'fadeIn', 220, 480],
    [hero, 'zoomIn', 120, 640],
    [rule, 'wipeIn', 180, 420],
    [btnStart, 'zoomIn', 320, 460],
    [btnFull, 'fadeIn', 360, 420],
    [btnAudio, 'fadeIn', 400, 420],
    [meta, 'fadeIn', 440, 420],
    [routeGroup, 'fadeIn', 500, 420],
    [statCard, 'riseIn', 560, 440],
    [badge.pill, 'fadeIn', 200, 360],
    [badge.label, 'fadeIn', 200, 360],
    [footer, 'fadeIn', 700, 400],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3200);
  startLoop(hero, 'float', 0, 3000);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '同学们好，欢迎来到《电商客服实战：沟通、售后与投诉处理》。先看封面右侧这张主视觉：一个戴着耳麦的客服头像，旁边是“您好，我在”和“问题已解决”两个气泡，还有服务四步法和 4.8 分的满意度——这就是我们这堂课想练出来的样子：接得住情绪、给得出方案、留得下好口碑。本课共 30 页，大约 60 分钟，分 7 大章节：沟通基本功、售后处理、投诉与升级、实战闯关、行业案例与数据、复盘与结课，中间藏着 8 个互动闯关和 9 道随堂练习。现在点击「开始学习」，我们进入课程导航。',
    goal: '用一句话建立课程情境与学习期待：客服不是“接消息的人”，而是用沟通与规则守住客户信任的人。',
    points: [
      '全课共 30 页、7 大章节、约 60 分钟，8 个互动闯关 + 9 道随堂练习。',
      '主视觉四要素：接起（30 秒内回复）、解决（问题已解决）、方法（服务四步法）、结果（满意度 4.8）。',
      '底部问题留给全场：客户一句“我要投诉”，你先回哪一句？',
      '页面上的开始学习、全屏放映、提示音按钮可随时使用，提示音按钮会给出“提示音已开启”的反馈。',
    ],
    question: '看到封面上的“您好，我在”四个字，它解决了客户的什么需求？',
    answer: '被接住的安全感：客户最怕“已读不回”，先回应一句“我在”，再处理问题，情绪就会先降一半。',
    operation:
      '点击「开始学习」跳到第 02 页课程导航并播放点击提示音；点击「全屏放映」进入全屏；点击「提示音」播放提示音并弹出“提示音已开启”提示。',
    board: '本课共 30 页，大约 60 分钟：7 大章节 · 8 个互动闯关 · 9 道随堂练习。',
    transition: '带着“客户一句我要投诉，你先回哪一句”这个问题，我们进入第 01 章课程导航。',
  });
  return p;
}

// ================================================================ 章节过场页（第 01–07 章）

interface ChapterMission {
  tag: string;
  icon: string;
  title: string;
  desc: string;
  tone: 'mint' | 'gold' | 'coral';
}

interface ChapterSpec {
  pageId: string;
  pageName: string;
  no: string;
  chapterNo: string;
  kicker: string;
  title: string;
  sub: string;
  summaryTitle: string;
  summaryMeta: string;
  summarySub: string;
  summaryBody: string;
  missions: ChapterMission[];
  routeText: string;
  badgeText: string;
  startLabel: string;
  startPageId: string;
  notes: RichNotesInput;
  mirror?: boolean;
}

const MISSION_TONES: Record<'mint' | 'gold' | 'coral', { tone: string; soft: string }> = {
  mint: { tone: C.mint, soft: '#164C5B' },
  gold: { tone: C.goldBright, soft: '#4A3B1C' },
  coral: { tone: C.coralBright, soft: '#4B2B2A' },
};

/** 生成一张章节过场页：大号章节数字 + 本章任务卡 + 三张任务卡 + 路线 / 徽章 / 进入按钮 */
function chapterPage(spec: ChapterSpec): Page {
  const P = `ecs${spec.no}`;
  const mirror = !!spec.mirror;
  const p = page(spec.pageId, spec.pageName, { type: 'gradient', color: C.deep, color2: C.deep2, angle: 140 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1180,
    y: 30,
    width: 620,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.1 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '左下暖金光晕',
    x: 20,
    y: 560,
    width: 600,
    height: 500,
    fill: { type: 'solid', color: C.gold, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, spec.kicker, C.goldBright);
  const title = pageTitle(`${P}-title`, spec.title, C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, spec.sub, C.onDarkSoft, 1520);
  const badge = pageBadge(P, spec.no, true);

  const numX = mirror ? 1446 : 90;
  const bigNum = t({
    id: `${P}-bignum`,
    name: `章节大号数字 ${spec.chapterNo}`,
    x: numX,
    y: 198,
    width: 384,
    height: 222,
    text: spec.chapterNo,
    style: { fontFamily: FONT_SERIF, fontSize: 200, fontWeight: 800, color: '#1F5B6E', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
  });
  const bigCap = t({
    id: `${P}-bigcap`,
    name: '章节英文标注',
    x: numX,
    y: 424,
    width: 384,
    height: 30,
    text: `C H A P T E R  ${spec.chapterNo}`,
    style: { fontSize: 17, fontWeight: 700, color: C.goldBright, align: 'center', valign: 'middle', wrap: false, letterSpacing: 4, lineHeight: 1.3 },
  });

  const summaryX = mirror ? 90 : 500;
  const summary = group(
    [
      shape('roundRect', {
        id: `${P}-sum-bg`,
        name: '本章任务卡底板',
        x: 0,
        y: 0,
        width: 1330,
        height: 200,
        radius: 26,
        fill: { type: 'solid', color: C.darkCard },
        stroke: { color: C.darkLine, width: 2 },
        shadow: darkShadow,
      }),
      icon({
        id: `${P}-sum-icon`,
        name: '本章任务图标',
        x: 28,
        y: 22,
        width: 56,
        height: 56,
        icon: 'flag',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 16,
      }),
      t({
        id: `${P}-sum-title`,
        name: '本章任务标题',
        x: 102,
        y: 20,
        width: 760,
        height: 44,
        text: spec.summaryTitle,
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-sum-meta`,
        name: '章节进度标注',
        x: 838,
        y: 22,
        width: 464,
        height: 32,
        text: spec.summaryMeta,
        style: { fontSize: 18, fontWeight: 700, color: C.goldBright, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-sum-sub`,
        name: '本章页数标注',
        x: 838,
        y: 58,
        width: 464,
        height: 30,
        text: spec.summarySub,
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-sum-body`,
        name: '本章任务正文',
        x: 32,
        y: 92,
        width: 1266,
        height: 96,
        text: spec.summaryBody,
        style: { fontSize: 19.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true },
      }),
    ],
    { id: `${P}-summary`, name: '本章任务卡', x: summaryX, y: 214, width: 1330, height: 200 },
  );

  const missionCards = spec.missions.slice(0, 3).map((mission, index) => {
    const id = `${P}-mis-${index + 1}`;
    const tone = MISSION_TONES[mission.tone];
    return group(
      [
        shape('roundRect', {
          id: `${id}-bg`,
          name: '任务卡底板',
          x: 0,
          y: 0,
          width: 530,
          height: 236,
          radius: 24,
          fill: { type: 'linear', color: '#143F50', color2: '#0E3342', angle: 150, opacity: 1 },
          stroke: { color: C.darkLine, width: 2 },
          shadow: darkShadow,
        }),
        icon({
          id: `${id}-icon`,
          name: '任务图标',
          x: 26,
          y: 22,
          width: 56,
          height: 56,
          icon: mission.icon,
          color: tone.tone,
          strokeWidth: 2.1,
          background: { type: 'solid', color: tone.soft },
          radius: 16,
        }),
        t({
          id: `${id}-tag`,
          name: '任务标签',
          x: 300,
          y: 32,
          width: 204,
          height: 34,
          text: mission.tag,
          style: { fontSize: 17, fontWeight: 700, color: tone.tone, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `${id}-title`,
          name: '任务标题',
          x: 28,
          y: 96,
          width: 476,
          height: 46,
          text: mission.title,
          style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
        t({
          id: `${id}-desc`,
          name: '任务说明',
          x: 28,
          y: 146,
          width: 470,
          height: 74,
          text: mission.desc,
          style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
        }),
      ],
      { id, name: `本章任务卡 ${index + 1} · ${mission.title}`, x: 90 + index * 550, y: 470, width: 530, height: 236 },
    );
  });

  const routeText = chipText({
    id: `${P}-route`,
    name: '通关路线条（初始隐藏）',
    text: spec.routeText,
    x: 90,
    y: 726,
    width: 1740,
    height: 58,
    bg: '#0F3645',
    color: C.onDark,
    fontSize: 19,
    fontWeight: 600,
    align: 'left',
    radius: 29,
    padding: 22,
    visible: false,
  });

  const routeBtn = chipBtn({
    id: `${P}-route-btn`,
    label: '查看通关路线',
    x: 90,
    y: 804,
    width: 250,
    height: 54,
    icon: 'list',
    tone: 'dark',
    fontSize: 19,
  });
  const badgeBtn = chipBtn({
    id: `${P}-badge-btn`,
    label: '领取本章徽章',
    x: 358,
    y: 804,
    width: 250,
    height: 54,
    icon: 'trophy',
    tone: 'gold',
    fontSize: 19,
  });
  const startBtn = chipBtn({
    id: `${P}-start-btn`,
    label: spec.startLabel,
    x: 1526,
    y: 804,
    width: 304,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'mint',
    fontSize: 19,
  });
  const badgeBanner = banner({
    id: `${P}-badge`,
    name: '本章徽章横幅（初始隐藏）',
    x: 632,
    y: 804,
    width: 670,
    height: 54,
    bg: '#134E3A',
    border: '#3FCB92',
    icon: 'check',
    iconColor: '#6FE6B4',
    text: spec.badgeText,
    textColor: '#D9FFEF',
    fontSize: 19,
  });
  const spark = effect({
    id: `${P}-spark`,
    name: '徽章星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.goldBright, C.coralBright, C.mint, C.onDark, '#6FE6B4'],
    count: 34,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    bigNum,
    bigCap,
    summary,
    ...missionCards,
    routeText,
    routeBtn,
    badgeBtn,
    badgeBanner,
    startBtn,
    spark,
    prev,
    next,
    footer,
  );

  interact(routeBtn, 'click', [act.toggle(`${P}-route`, 'rise')]);
  interact(badgeBtn, 'click', [act.show(`${P}-badge`, 'pop'), act.show(`${P}-spark`, 'none'), act.audio(AUDIO_SUCCESS)]);
  interact(startBtn, 'click', [act.audio(AUDIO_CLICK), act.goto(spec.startPageId)]);
  clickPop(routeBtn);
  clickPop(badgeBtn);
  clickPop(startBtn);
  missionCards.forEach((card) => hoverLift(card));

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 80, 580],
    [sub, 'fadeIn', 160, 460],
    [badge.pill, 'fadeIn', 200, 360],
    [badge.label, 'fadeIn', 200, 360],
    [bigNum, 'zoomIn', 220, 560],
    [bigCap, 'fadeIn', 280, 420],
    [summary, 'riseIn', 300, 560],
    [missionCards[0], 'riseIn', 400, 520],
    [missionCards[1], 'riseIn', 470, 520],
    [missionCards[2], 'riseIn', 540, 520],
    [routeBtn, 'zoomIn', 640, 460],
    [badgeBtn, 'zoomIn', 680, 460],
    [startBtn, 'zoomIn', 740, 460],
    [prev, 'fadeIn', 820, 420],
    [next, 'fadeIn', 840, 420],
    [footer, 'fadeIn', 900, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);
  startLoop(glowB, 'pulseLoop', 0, 3800);

  richNotes(p, spec.notes);
  return p;
}

const CHAPTERS: ChapterSpec[] = [
  {
    pageId: 'ecom-p02',
    pageName: '第 01 章 · 课程导航',
    no: '02',
    chapterNo: '01',
    kicker: 'CHAPTER 01 / 课程导航 · COURSE MAP',
    title: '课程导航：带着目标出发，先看全图',
    sub: '共 30 页 · 约 60 分钟：7 大章节，从沟通基本功到投诉升级、实战闯关与复盘。',
    summaryTitle: '本章任务：建立角色认知，掌握沟通四步法',
    summaryMeta: '第 01 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '欢迎加入《电商客服实战》！第 01 章先建立“服务即品牌”的角色认知：客服不是在接消息，而是在解决问题、守住信任；接着用沟通四步法（倾听 → 共情 → 澄清 → 闭环）打好基本功，并在顺序连点闯关里把四步顺序练成肌肉记忆。',
    missions: [
      { tag: '第 1 站', icon: 'user', title: '角色认知', desc: '看客户流失原因，明白客服在卖“放心”与“解决”。', tone: 'mint' },
      { tag: '第 2 站', icon: 'message', title: '沟通四步法', desc: '倾听 → 共情 → 澄清 → 闭环，四步顺序不能乱。', tone: 'gold' },
      { tag: '第 3 站', icon: 'zap', title: '顺序连点闯关', desc: '打乱四步卡片，按正确顺序依次点击通关。', tone: 'coral' },
    ],
    routeText:
      '通关路线：课程导航 → 沟通基本功 → 售后处理 → 投诉与升级 → 实战闯关 → 行业案例与数据 → 复盘与结课',
    badgeText: '本章徽章已点亮：目标清晰',
    startLabel: '进入第 1 站：角色认知',
    startPageId: 'ecom-p03',
    notes: {
      minutes: 2,
      script:
        '欢迎来到《电商客服实战：沟通、售后与投诉处理》。正式开讲前，先花一分钟看这张课程地图：全课共 30 页，大约 60 分钟，我们会走完 7 个章节——从第 01 章的课程导航与沟通四步法开始，再到沟通基本功、售后处理、投诉与升级、实战闯关、行业案例与数据、复盘与结课。每个章节都以一张章节卡开场，标注本章任务、三站内容与通关路线。第 01 章有三站：角色认知、沟通四步法、顺序连点闯关。点击「查看通关路线」可以展开完整路线条，点击「领取本章徽章」会点亮本章徽章，点击「进入第 1 站：角色认知」即可开始。',
      goal: '以章节导读页建立课程全貌：明确 7 大章节、共 30 页约 60 分钟的结构，以及第 01 章三站任务。',
      points: [
        '全课共 30 页、7 大章节、约 60 分钟，含 8 个互动闯关与 9 道随堂练习。',
        '第 01 章三站：角色认知 → 沟通四步法 → 顺序连点闯关。',
        '学习方式：边学边练，答对答错都有即时反馈，完成后可点亮 8 枚能力徽章。',
      ],
      question: '如果把“客服”只理解成“接电话、回消息”，会漏掉哪两件最重要的事？',
      answer: '一是承接情绪（先让客户感到被理解），二是闭环解决（给方案、定时限、做回访）；只回消息不解决问题，只会制造二次投诉。',
      operation:
        '点击「查看通关路线」展开或收起路线条；点击「领取本章徽章」点亮徽章并播放星光特效与通关提示音；点击「进入第 1 站：角色认知」跳转到下一页。',
      board: '第 01 章 课程导航：共 30 页 · 约 60 分钟；三站任务：角色认知 → 沟通四步法 → 顺序连点闯关。',
      transition: '地图看清了，先从一个问题开始：客服到底在卖什么？进入第 1 站——客服角色新认知。',
    },
  },
  {
    pageId: 'ecom-p06',
    pageName: '第 02 章 · 沟通基本功',
    no: '06',
    chapterNo: '02',
    kicker: 'CHAPTER 02 / 沟通基本功 · COMMUNICATION',
    title: '沟通基本功：先听后说，先情后理',
    sub: '倾听、共情与澄清提问——把“对立”聊成“合作”。',
    summaryTitle: '本章任务：把一句话说到客户心里',
    summaryMeta: '第 02 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '客户发火时，最忌讳“先解释、先反驳、先甩规定”。本章先练“接得住情绪”，再练“问得清事实”：用 3F 倾听法抓重点，用温度滑块校准共情表达，用 5W1H 把问题问清楚，再用工单敲一敲练一练工单节奏。',
    missions: [
      { tag: '修炼一', icon: 'heart', title: '共情温度', desc: '拖动滑块校准话术温度：不过冷、不过热，刚刚好。', tone: 'coral' },
      { tag: '修炼二', icon: 'search', title: '3F + 5W1H', desc: '听事实、感受与意图；用六个问题把细节问清。', tone: 'mint' },
      { tag: '修炼三', icon: 'zap', title: '工单敲一敲', desc: '先算清待回复工单数，结果是几就敲几只地鼠。', tone: 'gold' },
    ],
    routeText: '本章路线：共情温度滑块 → 3F 倾听与 5W1H 澄清 → 打地鼠工单算术',
    badgeText: '本章徽章已点亮：倾听达人',
    startLabel: '进入第 2 站：共情滑块',
    startPageId: 'ecom-p07',
    mirror: true,
    notes: {
      minutes: 2,
      script:
        '进入第 02 章「沟通基本功」。这一章先解决“温度”问题：用共情温度滑块校准话术——太冷像机器，太热像敷衍，恰到好处是“承认感受 + 复述事实 + 说明动作 + 给出时限”。再解决“听得懂、问得准”的问题：用 3F 倾听法听到事实、感受与意图，用 5W1H 提问清单把订单、时间、现象与诉求问清楚，再用复述确认模板跟客户核对一遍。最后是一关工单敲一敲：先把待回复工单数算清楚，再决定回复节奏。',
      goal: '了解第 02 章的学习路线：共情温度滑块、3F 倾听与 5W1H 澄清、打地鼠工单算术，先处理情绪再处理事情。',
      points: [
        '本章 3 页 + 1 页导读：共情温度滑块、3F 倾听与 5W1H、打地鼠工单算术。',
        '共情温度：不过冷、不过热，恰到好处 = 感受 + 事实 + 动作 + 时限。',
        '先处理情绪，再处理事情；先确认事实，再给方案。',
      ],
      question: '客户上来就说“你们就是骗子”，你第一句该说什么？',
      answer: '先接情绪、再问事实：“看到您这么生气，我先了解一下发生了什么。方便告诉我订单号和具体问题吗？我马上帮您核实。”',
      operation: '点击「查看通关路线」展开本章路线；点击「领取本章徽章」点亮徽章；点击「进入第 2 站：共情滑块」跳到滑块页。',
      board: '第 02 章 沟通基本功：共情温度 → 3F 倾听 → 5W1H 澄清 → 工单敲一敲；先处理情绪，再处理事情。',
      transition: '温度调准了，话术还得有分寸。进入第 2 站：共情温度滑块，把共情调到“刚刚好”。',
    },
  },
  {
    pageId: 'ecom-p10',
    pageName: '第 03 章 · 售后处理',
    no: '10',
    chapterNo: '03',
    kicker: 'CHAPTER 03 / 售后处理 · AFTER-SALES',
    title: '售后处理：把规则讲清，把流程走顺',
    sub: '7 天无理由、三包与物流破损：判得准，才处理得快。',
    summaryTitle: '本章任务：用规则地图 + 六步流程接住售后',
    summaryMeta: '第 03 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '售后最怕两件事：规则讲错、流程走乱。本章先用“售后政策地图”把七日无理由、质量问题三包、物流破损与生鲜三类规则分清楚；再用拖拽排序把售后六步流程排对；最后用 8 张术语翻牌记住四个高频词，并在右侧完成配对检测。',
    missions: [
      { tag: '第一站', icon: 'shield', title: '政策地图', desc: '分清净无理由、质量问题与物流破损三类规则边界。', tone: 'mint' },
      { tag: '第二站', icon: 'list', title: '六步流程', desc: '受理 → 核实 → 定责 → 方案 → 执行 → 回访。', tone: 'gold' },
      { tag: '第三站', icon: 'layers', title: '术语翻牌', desc: '仅退款、运费险、价保、三包：翻卡记忆再配对。', tone: 'coral' },
    ],
    routeText: '本章路线：售后政策地图 → 售后六步流程拖拽排序 → 售后术语翻牌记忆与配对检测',
    badgeText: '本章徽章已点亮：规则通',
    startLabel: '进入第 3 站：售后政策',
    startPageId: 'ecom-p11',
    notes: {
      minutes: 2,
      script:
        '第 03 章进入售后处理。售后最怕两件事：规则讲错、流程走乱。本章先用“售后政策地图”把七日无理由、质量问题三包、物流破损与生鲜三类规则分清楚，再用拖拽排序把售后六步流程排对，最后用 8 张术语翻牌记住仅退款、运费险、价保、三包四个高频词，并在右侧完成配对检测。记住一条主线：先受理、再核实、后定责、给方案、执行、回访。',
      goal: '了解第 03 章的学习路线：政策地图、六步流程与术语记忆，做到“判得准、走得顺”。',
      points: [
        '本章 4 页：售后政策地图、售后六步排序、售后术语翻牌记忆。',
        '七日无理由：签收次日起 7 日内、商品完好、部分商品除外。',
        '售后六步：受理 → 核实 → 定责 → 方案 → 执行 → 回访。',
      ],
      question: '顾客说“我拆开看过了，还能退吗？”你怎么判断？',
      answer: '看商品是否完好：基于查验需要拆封、合理调试不影响完好；若影响二次销售（洗涤、激活、损坏）才不支持无理由。',
      operation: '点击「查看通关路线」展开路线；点击「领取本章徽章」点亮徽章；点击「进入第 3 站：售后政策」跳转到政策地图页。',
      board: '第 03 章 售后处理：先受理 → 再核实 → 后定责 → 给方案 → 执行 → 回访。',
      transition: '规则讲清楚了，接下来面对更难的一关：客户已经要投诉了。进入第 4 章——投诉与升级。',
    },
  },
  {
    pageId: 'ecom-p14',
    pageName: '第 04 章 · 投诉与升级',
    no: '14',
    chapterNo: '04',
    kicker: 'CHAPTER 04 / 投诉与升级 · COMPLAINT',
    title: '投诉与升级：分级响应，先稳情绪再定责',
    sub: 'L1–L4 分级、响应时效与情景决策，把投诉变成信任修复。',
    summaryTitle: '本章任务：学会给投诉“定级、定时、定人”',
    summaryMeta: '第 04 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '投诉不是“麻烦”，而是客户还愿意给你一次修复信任的机会。本章先把客诉按影响范围与风险分成 L1 到 L4，明确谁来接、多久回、何时必须上报；再进入“投诉现场两幕决策”，在签收争议与拆封退货两个真实场景里做选择；最后用三道平台规则快问快答，在 90 秒内判断应受理还是不受理。',
    missions: [
      { tag: '第一站', icon: 'flag', title: '分级响应', desc: 'L1–L4 定级、定时、定人，越级上报是止损。', tone: 'mint' },
      { tag: '第二站', icon: 'message', title: '情景决策', desc: '签收争议与拆封退货两幕现场，选完即得点评。', tone: 'coral' },
      { tag: '第三站', icon: 'clock', title: '规则抢答', desc: '90 秒三道判断题，检验“应受理 / 不受理”。', tone: 'gold' },
    ],
    routeText: '本章路线：客诉分级与响应时效 → 投诉现场两幕决策 → 平台规则快问快答',
    badgeText: '本章徽章已点亮：投诉拆弹手',
    startLabel: '进入第 4 站：客诉分级',
    startPageId: 'ecom-p15',
    mirror: true,
    notes: {
      minutes: 2,
      script:
        '第 04 章进入投诉与升级。投诉不是“麻烦”，而是客户还愿意给你一次修复信任的机会。先把客诉按影响范围与风险分成 L1 到 L4，明确谁来接、多久回、什么时候必须上报；再进入“投诉现场两幕决策”，在签收争议和拆封退货两个真实场景里做选择；最后用三道平台规则快问快答，在 90 秒内判断“应受理还是不受理”。请记住：先接情绪，再定责任；越级上报不是推责，而是止损。',
      goal: '了解第 04 章的学习路线：客诉分级、情景决策与规则抢答，掌握先接情绪再定责的方法。',
      points: [
        '本章 4 页：客诉分级与时效、两幕情景决策、平台规则快问快答。',
        'L1 一般咨询、L2 明显不满、L3 升级投诉、L4 重大风险，分级定时定人。',
        '越级上报不是推责，而是止损；承诺要在权限内并写清时限。',
      ],
      question: '什么情况下必须第一时间上报主管或平台？',
      answer: '涉及人身安全、食品安全、群体投诉、媒体或平台介入、较大金额或疑似欺诈时，应立即上报并留痕。',
      operation: '点击「查看通关路线」展开路线；点击「领取本章徽章」点亮徽章；点击「进入第 4 站：客诉分级」进入分级表页。',
      board: '第 04 章 投诉与升级：分级定时定人；先接情绪，再定责任；越级上报是止损。',
      transition: '方法有了，接下来该上场实战了。进入第 5 章——三关连闯的实战闯关。',
    },
  },
  {
    pageId: 'ecom-p18',
    pageName: '第 05 章 · 实战闯关',
    no: '18',
    chapterNo: '05',
    kicker: 'CHAPTER 05 / 实战闯关 · CHALLENGE',
    title: '实战闯关：三关连闯，检验真功夫',
    sub: '工单分流配对、差评挽回限时连点、分流规则预测。',
    summaryTitle: '本章任务：在限时与多选中做出正确判断',
    summaryMeta: '第 05 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '本章三关都在练一件事：把前面学的方法，变成一分钟内能做出来的动作。第一关把 4 类工单问题匹配到正确队列；第二关在 90 秒内按顺序点亮差评挽回五步；第三关读一段 16 行的自动分流脚本，预测三条工单会被分到哪条队列。',
    missions: [
      { tag: '第 1 关', icon: 'link', title: '工单分流', desc: '物流核查、售后理赔、售后退换、质量检测，别走错门。', tone: 'mint' },
      { tag: '第 2 关', icon: 'fire', title: '差评挽回', desc: '90 秒内按顺序点亮：联系 → 共情 → 查因 → 方案 → 邀追评。', tone: 'coral' },
      { tag: '第 3 关', icon: 'cpu', title: '规则预测', desc: '读 ticket-router.js，预测三行 route() 的输出。', tone: 'gold' },
    ],
    routeText: '本章路线：工单分流配对 → 差评挽回限时连点 → 智能分流规则预测',
    badgeText: '本章徽章已点亮：实战通关',
    startLabel: '进入第 5 站：工单分流',
    startPageId: 'ecom-p19',
    notes: {
      minutes: 2,
      script:
        '第 05 章是实战闯关，一共三关。第一关“工单分流配对”：把 4 类问题匹配到物流核查、售后理赔、售后退换、质量检测四个队列，别让工单走错门。第二关“差评挽回限时连点”：90 秒内按正确顺序点亮五步——先联系、再共情、查原因、给方案、邀追评。第三关“分流规则预测”：读一段自动分流脚本，预测三条工单会被分到哪条队列。三关都在练一件事：把前面学的方法，变成一分钟内能做出来的动作。',
      goal: '了解第 05 章的三关设计：工单分流配对、差评挽回限时连点、自动分流规则预测。',
      points: [
        '本章 4 页：工单分流配对、差评挽回限时连点、分流规则预测。',
        '工单分流看三点：问题环节、证据材料、是否需要跨部门。',
        '差评挽回顺序：联系 → 共情 → 查因 → 方案 → 邀追评；不诱导、不返现。',
      ],
      question: '为什么要把“联系顾客”放在差评挽回的第一步？',
      answer: '差评背后是未被解决的情绪与问题；先私下联系表明态度，才能进入沟通，之后再谈原因与方案。',
      operation: '点击「查看通关路线」展开路线；点击「领取本章徽章」点亮徽章；点击「进入第 5 站：工单分流」开始闯关。',
      board: '第 05 章 实战闯关：工单分流 → 差评挽回五步 → 分流规则预测。',
      transition: '闯关练的是动作，接下来换个视角：看看不同行业和真实数据是怎么做的。进入第 6 章——行业案例与数据。',
    },
  },
  {
    pageId: 'ecom-p22',
    pageName: '第 06 章 · 行业案例与数据',
    no: '22',
    chapterNo: '06',
    kicker: 'CHAPTER 06 / 行业案例与数据 · INSIGHT',
    title: '行业案例与数据：三类售后，一张看板',
    sub: '生鲜、服饰、家电三行业案例，加上客服 KPI 仪表盘。',
    summaryTitle: '本章任务：看懂行业差异，读懂服务数据',
    summaryMeta: '第 06 章 · 共 07 章',
    summarySub: '本章 3 页 + 1 页导读 · 约 8 分钟',
    summaryBody:
      '同一套售后流程，放到不同行业重点完全不同：生鲜怕慢，服饰怕痕，家电怕说不清。随后走进“客服 KPI 仪表盘”：首响时长、平均处理时长、一次解决率、满意度、升级率五个指标要成组看；最后用一次实时投票，决定团队下一阶段先改进哪一环。',
    missions: [
      { tag: '第一站', icon: 'leaf', title: '三类行业', desc: '生鲜怕慢、服饰怕痕、家电怕说不清，证据链各不同。', tone: 'mint' },
      { tag: '第二站', icon: 'chartBar', title: 'KPI 看板', desc: 'FRT、AHT、FCR、CSAT 与升级率：指标要成组看。', tone: 'gold' },
      { tag: '第三站', icon: 'users', title: '团队投票', desc: '投出最该优先改进的环节，票数与占比实时更新。', tone: 'coral' },
    ],
    routeText: '本章路线：行业案例标签页 → 客服 KPI 数据看板 → 团队改进方向实时投票',
    badgeText: '本章徽章已点亮：数据洞察',
    startLabel: '进入第 6 站：行业案例',
    startPageId: 'ecom-p23',
    mirror: true,
    notes: {
      minutes: 2,
      script:
        '第 06 章把镜头拉远：同一套售后流程，放到生鲜、服饰、家电三个行业，重点完全不同——生鲜怕慢，签收 24 小时内报损；服饰怕痕，看吊牌、洗水标与使用痕迹；家电怕说不清，先远程排障，再按三包处理。随后走进“客服 KPI 仪表盘”：首响时长、平均处理时长、一次解决率、满意度、升级率五个指标要成组看；最后用一次实时投票，决定团队下一阶段先改进哪一环。',
      goal: '了解第 06 章的行业案例与数据视角：三类行业售后要点、五个核心 KPI 与团队改进投票。',
      points: [
        '本章 4 页：行业案例标签页、KPI 数据看板、改进方向投票。',
        '生鲜怕慢、服饰怕痕、家电怕说不清，证据链各不相同。',
        'KPI 要成组看：FRT、AHT、FCR、CSAT、升级率互相牵动。',
      ],
      question: '如果只看平均处理时长（AHT），可能会有什么副作用？',
      answer: '只压 AHT 可能让客服草草结束会话，导致一次解决率下降、重复进线与满意度下降，所以必须和 FCR、CSAT 一起看。',
      operation: '点击「查看通关路线」展开路线；点击「领取本章徽章」点亮徽章；点击「进入第 6 站：行业案例」进入标签页页。',
      board: '第 06 章 行业案例与数据：生鲜怕慢、服饰怕痕、家电怕说不清；KPI 成组看。',
      transition: '看清了行业和数据，最后回到自己：把这些方法写下来、练一遍、带走。进入第 7 章——复盘与结课。',
    },
  },
  {
    pageId: 'ecom-p26',
    pageName: '第 07 章 · 复盘与结课',
    no: '26',
    chapterNo: '07',
    kicker: 'CHAPTER 07 / 复盘与结课 · REVIEW',
    title: '复盘与结课：把方法带走，把服务做好',
    sub: '投诉记录单填空、综合情景演练、终极多选与课程总结。',
    summaryTitle: '本章任务：完成一次从记录到决策的全链路复盘',
    summaryMeta: '第 07 章 · 共 07 章',
    summarySub: '本章 4 页 + 1 页导读 · 约 10 分钟',
    summaryBody:
      '最后一章把方法收拢：先用一道填空题补全投诉记录单的四要素（订单尾号、顾客诉求、响应时限、闭环动作）；再用一道综合情景题，在“发错货又扬言投诉”的电话里选出最稳妥的第一步；接着用一道多选题检查平台规则与隐私保护的红线；最后在结课页复盘知识地图、完成离场小调查并带走行动清单。',
    missions: [
      { tag: '第一站', icon: 'edit', title: '投诉记录单', desc: '订单尾号、顾客诉求、响应时限、闭环动作。', tone: 'mint' },
      { tag: '第二站', icon: 'message', title: '综合演练', desc: '“发错货 + 要投诉”，选出最稳妥的第一步。', tone: 'gold' },
      { tag: '第三站', icon: 'trophy', title: '终极挑战', desc: '平台规则与隐私保护多选，领取通关徽章。', tone: 'coral' },
    ],
    routeText: '本章路线：投诉记录单填写 → 综合情景演练 → 终极挑战多选 → 课程总结与行动号召',
    badgeText: '本章徽章已点亮：复盘高手',
    startLabel: '进入第 7 站：投诉记录单',
    startPageId: 'ecom-p27',
    notes: {
      minutes: 2,
      script:
        '最后一章是复盘与结课。先用一道填空题补全投诉记录单的四要素：订单尾号、顾客诉求、响应时限、闭环动作；再用一道综合情景题，在“你们发错货了，害我活动没赶上，我要投诉”的电话里选出最稳妥的第一步——先致歉并确认事实，再按规则给出方案与时限；接着是一道多选题，检查平台规则与隐私保护的红线是否记牢；最后在结课页复盘全课知识地图，完成离场小调查，点亮结业礼花并带走行动清单。记住：好服务不是话术漂亮，而是每一次承诺都能兑现。',
      goal: '了解第 07 章的收尾路线：投诉记录单、综合演练、终极挑战与课程总结。',
      points: [
        '本章 4 页 + 1 页导读：投诉记录单填空、综合情景演练、终极多选题、课程总结。',
        '投诉记录四要素：订单尾号、顾客诉求、响应时限、闭环动作。',
        '三条红线：不越权承诺、不转嫁责任、不泄露隐私。',
      ],
      question: '为什么“承诺时限”比“承诺结果”更安全、也更专业？',
      answer: '结果受规则与核实进度影响，过度承诺无法兑现会二次投诉；承诺明确的处理时限与下一步动作，既可控又让客户安心。',
      operation: '点击「查看通关路线」展开路线；点击「领取本章徽章」点亮徽章；点击「进入第 7 站：投诉记录单」开始复盘。',
      board: '第 07 章 复盘与结课：记录五要素 → 综合演练 → 终极多选 → 课程总结。',
      transition: '先做一道实操填空题：把投诉记录单补完整。',
    },
  },
];

// ================================================================ 03 客服角色新认知

function buildRolePage(): Page {
  const P = 'ecs03';
  const p = page('ecom-p03', '客服角色新认知', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '左下暖金光晕',
    x: 0,
    y: 720,
    width: 420,
    height: 360,
    fill: { type: 'solid', color: C.gold, opacity: 0.1 },
  });

  const kicker = pageKicker(`${P}-kicker`, '01 / 角色认知 · THE SERVICE GATEKEEPER');
  const title = pageTitle(`${P}-title`, '客服不是“接线员”，而是品牌的守门人');
  const sub = pageSub(`${P}-sub`, '一次好的服务体验能让客户留下；一次推诿，可能带来差评、退单与舆情。');
  const badge = pageBadge(P, '03');

  const lossChart = chart({
    id: `${P}-chart`,
    name: '客户流失原因柱状图',
    x: 90,
    y: 214,
    width: 800,
    height: 392,
    chartType: 'bar',
    title: '客户流失原因（示例调研 · %）',
    categories: ['响应太慢', '推诿敷衍', '问题没解决', '态度生硬'],
    series: [{ name: '占比', values: [38, 31, 22, 9], color: C.teal }],
    options: {
      ...lightChartBase,
      showLegend: false,
      yMin: 0,
      yMax: 45,
      valueSuffix: '%',
      palette: [C.teal, C.tealBright],
      titleSize: 24,
    },
  });

  const stats = group(
    [
      cardBg(`${P}-stats-bg`, 800, 150, { radius: 24 }),
      shape('rect', { id: `${P}-stats-d1`, name: '分隔线 1', x: 266, y: 28, width: 2, height: 94, fill: { type: 'solid', color: C.rule } }),
      shape('rect', { id: `${P}-stats-d2`, name: '分隔线 2', x: 532, y: 28, width: 2, height: 94, fill: { type: 'solid', color: C.rule } }),
      t({
        id: `${P}-stat-n1`,
        name: '指标 · 30 秒',
        x: 24,
        y: 14,
        width: 232,
        height: 60,
        text: '30 秒',
        style: { fontFamily: FONT_NUM, fontSize: 46, fontWeight: 800, color: C.tealDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `${P}-stat-l1`,
        name: '指标说明 · 首次响应',
        x: 24,
        y: 78,
        width: 232,
        height: 46,
        text: '首次响应目标\n（先回“我在”）',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'top', wrap: true, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-stat-n2`,
        name: '指标 · 78%',
        x: 284,
        y: 14,
        width: 232,
        height: 60,
        text: '78%',
        style: { fontFamily: FONT_NUM, fontSize: 46, fontWeight: 800, color: C.goldDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `${P}-stat-l2`,
        name: '指标说明 · 一次解决率',
        x: 284,
        y: 78,
        width: 232,
        height: 46,
        text: '一次解决率\n（示例数据）',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'top', wrap: true, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-stat-n3`,
        name: '指标 · 4.8 / 5',
        x: 544,
        y: 14,
        width: 232,
        height: 60,
        text: '4.8 / 5',
        style: { fontFamily: FONT_NUM, fontSize: 44, fontWeight: 800, color: C.coralDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `${P}-stat-l3`,
        name: '指标说明 · 客户满意度',
        x: 544,
        y: 78,
        width: 232,
        height: 46,
        text: '客户满意度\n（示例数据）',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'top', wrap: true, lineHeight: 1.35 },
      }),
    ],
    { id: `${P}-stats`, name: '服务指标三连卡', x: 90, y: 626, width: 800, height: 150 },
  );

  const roleTabs = tabs({
    id: `${P}-tabs`,
    name: '售前 / 售中 / 售后触点标签页',
    x: 930,
    y: 214,
    width: 900,
    height: 380,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: `${P}-tab-1`,
        label: '售前咨询',
        icon: 'message',
        title: '售前：把“不确定”变成“敢下单”',
        body: '客户问材质、尺码、发货时间，客服要给出确定答案与依据；推荐不夸大、不隐瞒短板，避免“售前一句好话，售后一堆麻烦”。',
      },
      {
        id: `${P}-tab-2`,
        label: '售中跟进',
        icon: 'send',
        title: '售中：异常主动说，不等客户问',
        body: '发货延迟、缺货、快递异常要第一时间主动告知，并给出新的时间预期；主动沟通能把“差评”变成“理解”。',
      },
      {
        id: `${P}-tab-3`,
        label: '售后处理',
        icon: 'shield',
        title: '售后：接住情绪，给出选项与时限',
        body: '售后不是“把货退回来”这么简单，而是一次信任修复：先共情、再核实、给方案、定时间，并在结束后回访。',
      },
    ],
    style: {
      accent: C.teal,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E3F3F0',
      activeTabColor: C.deep,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 19,
      titleSize: 25,
      tabSize: 19,
    },
    shadow: cardShadow,
  });

  const serviceCard = group(
    [
      cardBg(`${P}-service-bg`, 900, 156, { fill: C.mintPale, stroke: C.mintLine }),
      icon({
        id: `${P}-service-icon`,
        name: '服务三问图标',
        x: 24,
        y: 22,
        width: 52,
        height: 52,
        icon: 'lightbulb',
        color: C.goldDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.goldPale },
        radius: 14,
      }),
      t({
        id: `${P}-service-title`,
        name: '服务三问标题',
        x: 92,
        y: 18,
        width: 640,
        height: 40,
        text: '服务三问：先问自己，再回客户',
        style: { fontSize: 24, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-service-text`,
        name: '服务三问正文',
        x: 28,
        y: 70,
        width: 710,
        height: 72,
        text: '① 客户现在最在意什么？　② 这一步能帮他推进什么？　③ 我有没有给出明确的时间和下一步？',
        style: { fontSize: 18.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-service`, name: '服务三问卡片', x: 930, y: 630, width: 900, height: 156 },
  );

  const hsValue = hotspot({
    id: `${P}-hs-value`,
    name: '热点 · 服务与复购',
    x: 1766,
    y: 640,
    width: 48,
    height: 48,
    label: '复购效应',
    tip: '服务体验好的客户复购率更高：一次解决率每提升 10 个百分点，复购意愿平均提升约 6～8 个百分点（示例调研数据，用于课堂讨论）。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsValue, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const hint = t({
    id: `${P}-hint`,
    name: '操作提示',
    x: 260,
    y: 952,
    width: 1400,
    height: 50,
    text: '点击右侧标签页切换售前 / 售中 / 售后触点；点击热点“复购效应”查看服务与复购的关联说明。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    lossChart,
    stats,
    roleTabs,
    serviceCard,
    hsValue,
    hint,
    prev,
    next,
    footer,
  );

  interact(hsValue, 'click', [act.play(hsValue.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  hoverLift(stats);
  hoverLift(serviceCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [lossChart, 'riseIn', 200, 600],
    [roleTabs, 'slideInRight', 280, 600],
    [stats, 'riseIn', 360, 520],
    [serviceCard, 'riseIn', 420, 520],
    [hsValue, 'zoomIn', 470, 420],
    [hint, 'fadeIn', 520, 420],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '我们先看第 1 站：客服到底在卖什么？很多新人以为客服就是“接电话、回消息”，但看左边这张柱状图：客户流失的原因里，响应太慢占 38%，推诿敷衍占 31%，问题没解决占 22%，态度生硬占 9%——没有一项是因为“产品不好”。再看右侧标签页：售前咨询要把不确定变成敢下单，售中跟进要主动通知异常，售后处理要接住情绪、给选项和时限。最后记住服务三问：客户现在最在意什么？这一步能帮他推进什么？我有没有给出明确时间和下一步？',
    goal: '建立“客服是品牌守门人”的角色认知：服务体验直接影响复购与口碑，而不只是“回消息”。',
    points: [
      '客户流失原因（示例调研）：响应太慢 38%、推诿敷衍 31%、问题没解决 22%、态度生硬 9%。',
      '售前、售中、售后三个触点各有重点：敢下单、主动说、给选项与时限。',
      '服务三问：客户最在意什么、这一步推进什么、有没有明确时间与下一步。',
      '三个示例指标：30 秒首次响应、78% 一次解决率、4.8 / 5 满意度。',
    ],
    question: '为什么“推诿敷衍”会让客户更加生气，即使问题本身不大？',
    answer: '因为推诿传递的是“你的事不重要”。客户要的不只是一个结果，更是被认真对待的态度；态度到位，问题往往更好商量。',
    operation: '点击标签页切换售前咨询 / 售中跟进 / 售后处理；点击“复购效应”热点查看服务与复购的关联说明（再次点击可收起）。',
    board: '客服 = 品牌守门人：售前敢下单 · 售中主动说 · 售后给选项与时限。',
    transition: '既然服务这么重要，下一步就练“怎么说”。进入沟通四步法。',
  });
  return p;
}

// ================================================================ 04 沟通四步法

function buildMethodPage(): Page {
  const P = 'ecs04';
  const p = page('ecom-p04', '沟通四步法', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1400,
    y: 0,
    width: 520,
    height: 420,
    fill: { type: 'solid', color: C.mint, opacity: 0.12 },
  });

  const kicker = pageKicker(`${P}-kicker`, '02 / 沟通四步法 · FOUR STEPS');
  const title = pageTitle(`${P}-title`, '沟通四步法：先听后说，先情后理');
  const sub = pageSub(`${P}-sub`, '倾听 → 共情 → 澄清 → 闭环：把对抗式对话，拉回合作式对话。');
  const badge = pageBadge(P, '04');

  const commStepper = stepper({
    id: `${P}-stepper`,
    name: '沟通四步法步骤条',
    x: 90,
    y: 212,
    width: 1740,
    height: 200,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'ecom_comm_step',
    steps: [
      { id: `${P}-step-1`, title: '倾听', desc: '不打断、不辩解，记下关键词与情绪词', icon: 'mic' },
      { id: `${P}-step-2`, title: '共情', desc: '先承认感受：“换作是我也会着急”', icon: 'heart' },
      { id: `${P}-step-3`, title: '澄清', desc: '用 5W1H 确认订单、时间、现象与诉求', icon: 'search' },
      { id: `${P}-step-4`, title: '闭环', desc: '给方案与时限，复述确认后按时回访', icon: 'check' },
    ],
    style: {
      accent: C.teal,
      doneColor: C.green,
      lineColor: C.mintLine,
      titleColor: C.ink,
      descColor: C.body,
      cardBg: '#FFFFFF',
      borderColor: C.rule,
      titleSize: 20,
      descSize: 15,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const tipText = t({
    id: `${P}-tip`,
    name: '四步法动态要点',
    x: 90,
    y: 428,
    width: 1740,
    height: 74,
    text: "{{ecom_comm_step == '0' ? '第 1 步 · 倾听：不打断、不辩解，先让客户把话说完，记下关键词与情绪词。' : ecom_comm_step == '1' ? '第 2 步 · 共情：先承认对方的感受，再讲规则——“换作是我也会着急”。' : ecom_comm_step == '2' ? '第 3 步 · 澄清：用 5W1H 确认订单、时间、现象与诉求，不靠猜。' : '第 4 步 · 闭环：给出方案与时限，复述确认，按时回访。'}}",
    background: { type: 'solid', color: C.mintSoft, opacity: 1 },
    padding: 14,
    radius: 20,
    style: { fontSize: 22, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const flipSpecs = [
    {
      id: `${P}-flip-1`,
      name: '翻卡 · 冷话术',
      frontTitle: '冷话术',
      frontBody: '“这是规定，我也没办法。”',
      backTitle: '问题在哪',
      backBody: '只讲规定不讲感受，客户会觉得被推诿，情绪升级。',
      frontAccent: C.coral,
      backAccent: C.coralBright,
    },
    {
      id: `${P}-flip-2`,
      name: '翻卡 · 暖话术',
      frontTitle: '暖话术',
      frontBody: '“我理解您着急，我先帮您核实，10 分钟内回复您。”',
      backTitle: '好在哪里',
      backBody: '共情 + 动作 + 时限，三要素齐全，客户愿意等。',
      frontAccent: C.teal,
      backAccent: C.mint,
    },
    {
      id: `${P}-flip-3`,
      name: '翻卡 · 复述确认',
      frontTitle: '复述确认',
      frontBody: '“我复述一下：您 10 月 2 日签收的保温杯漏水，希望今天内换货，对吗？”',
      backTitle: '作用',
      backBody: '确认事实与诉求，避免答非所问，也方便留痕。',
      frontAccent: C.goldDeep,
      backAccent: C.goldBright,
    },
  ];
  const flipCards: FlipCardNode[] = flipSpecs.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 90 + index * 420,
      y: 522,
      width: 400,
      height: 250,
      radius: 20,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻面',
      front: { title: spec.frontTitle, body: spec.frontBody, background: '#FFFFFF', color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: C.deep, color: C.onDark, accent: spec.backAccent },
      shadow: cardShadow,
    });
    hoverLift(card);
    return card;
  });

  const checkCard = group(
    [
      cardBg(`${P}-check-bg`, 480, 250, { fill: C.mintPale, stroke: C.mintLine }),
      icon({
        id: `${P}-check-icon`,
        name: '自检清单图标',
        x: 22,
        y: 20,
        width: 44,
        height: 44,
        icon: 'list',
        color: C.tealDeep,
        strokeWidth: 2.2,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 12,
      }),
      t({
        id: `${P}-check-title`,
        name: '自检清单标题',
        x: 80,
        y: 18,
        width: 380,
        height: 44,
        text: '四步法自检清单',
        style: { fontSize: 23, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-check-text`,
        name: '自检清单正文',
        x: 28,
        y: 76,
        width: 430,
        height: 160,
        text: '① 我让客户把话说完了吗？\n② 我承认了对方的感受吗？\n③ 我确认了事实和诉求吗？\n④ 我给出了时限并按时回访吗？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.75, wrap: true },
      }),
    ],
    { id: `${P}-check`, name: '四步法自检清单卡', x: 1350, y: 522, width: 480, height: 250 },
  );

  const exampleBtn = chipBtn({
    id: `${P}-example-btn`,
    label: '展开示例话术',
    x: 90,
    y: 796,
    width: 260,
    height: 54,
    icon: 'message',
    tone: 'teal',
    fontSize: 19,
  });
  const exampleText = chipText({
    id: `${P}-example`,
    name: '示例话术（初始隐藏）',
    text: '示例：“王先生，我先跟您确认一下：您 10 月 2 日下单的保温杯，收到后发现杯盖漏水，希望今天内给出换货方案，对吗？我先帮您登记，30 分钟内回复您。”',
    x: 370,
    y: 796,
    width: 1200,
    height: 120,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 19,
    fontWeight: 600,
    align: 'left',
    radius: 20,
    padding: 20,
    wrap: true,
    visible: false,
  });
  const exampleHint = t({
    id: `${P}-example-hint`,
    name: '示例按钮说明',
    x: 90,
    y: 862,
    width: 260,
    height: 54,
    text: '点击按钮展开 / 收起\n标准复述确认话术',
    style: { fontSize: 15.5, fontWeight: 500, color: C.muted, align: 'left', valign: 'top', wrap: true, lineHeight: 1.45 },
  });
  const hsTip = hotspot({
    id: `${P}-hs-tip`,
    name: '热点 · 何时复述',
    x: 1700,
    y: 800,
    width: 48,
    height: 48,
    label: '何时复述',
    tip: '当客户描述混乱或情绪激动时，先用“复述”把问题说清；复述句末尾加“对吗？”，让客户确认后再进入方案。',
    color: C.teal,
    labelColor: C.deep,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsTip, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    commStepper,
    tipText,
    ...flipCards,
    checkCard,
    exampleBtn,
    exampleHint,
    exampleText,
    hsTip,
    prev,
    next,
    footer,
  );

  interact(exampleBtn, 'click', [act.toggle(`${P}-example`, 'rise'), act.audio(AUDIO_CLICK)]);
  interact(hsTip, 'click', [act.play(hsTip.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  clickPop(exampleBtn);
  hoverLift(checkCard);
  hoverLift(exampleText);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [commStepper, 'riseIn', 200, 600],
    [tipText, 'fadeIn', 260, 460],
    [flipCards[0], 'riseIn', 320, 500],
    [flipCards[1], 'riseIn', 360, 500],
    [flipCards[2], 'riseIn', 400, 500],
    [checkCard, 'slideInRight', 440, 540],
    [exampleBtn, 'zoomIn', 480, 440],
    [exampleHint, 'fadeIn', 500, 400],
    [hsTip, 'zoomIn', 520, 400],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '沟通四步法只有十六个字：先听后说、先情后理、先问后答、先做后确认。看步骤条：第一步倾听，不打断、不辩解，记下关键词与情绪词；第二步共情，先承认对方的感受，说一句“换作是我也会着急”；第三步澄清，用 5W1H 确认订单、时间、现象和诉求；第四步闭环，给方案和时限，复述确认后按时回访。下方三张翻卡对比了冷话术、暖话术和复述确认，点击卡片翻面看点评；点“展开示例话术”可以看到一段完整的复述确认模板。',
    goal: '掌握沟通四步法的顺序与每步动作，能用“共情 + 事实 + 行动 + 时限”组织一句专业回应。',
    points: [
      '顺序不可颠倒：倾听 → 共情 → 澄清 → 闭环。',
      '倾听：不打断、不辩解，记关键词与情绪词。',
      '共情：先承认感受，再讲规则；暖话术 = 共情 + 动作 + 时限。',
      '澄清用 5W1H；闭环要给方案、定时间、做回访。',
    ],
    question: '客户说“你们客服就知道复制粘贴”，这句话里藏着什么情绪与诉求？',
    answer: '情绪是“不被认真对待”的失望，诉求是“希望有人具体地帮我解决问题”；回应时要先承认感受，再给出具体的动作与时间。',
    operation: '点击步骤条任意一步，上方动态要点会同步更新；点击三张翻卡查看正反面；点击「展开示例话术」切换标准复述话术；点击热点查看“何时复述”的提醒。',
    board: '四步法口诀：先听，不抢话；先情，不冷场；先问，不瞎猜；闭环，不落空。',
    transition: '顺序记住了，来一关顺序连点检验一下：把四张步骤卡按正确顺序点亮。',
  });
  return p;
}

// ================================================================ 05 闯关 01 · 四步法顺序连点

function buildFlowGamePage(): Page {
  const P = 'ecs05';
  const p = page('ecom-p05', '闯关 01 · 四步法顺序连点', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '03 / 闯关 01 · ORDER CHALLENGE');
  const title = pageTitle(`${P}-title`, '闯关 01 · 四步法顺序连点：把话聊回正轨');
  const sub = pageSub(`${P}-sub`, '按正确顺序点击四张步骤卡：倾听 → 共情 → 澄清 → 闭环；点错会提醒并震动，点对卡片自动收起。');
  const badge = pageBadge(P, '05');

  // 四张步骤卡（打乱位置）：expected 为正确的点击次序（0 起）
  const stepSpecs = [
    { key: 'a', label: '先问后答 · 5W1H 澄清', icon: 'search', expected: '2', tone: 'dark' as const },
    { key: 'b', label: '先听后说 · 让客户说完', icon: 'mic', expected: '0', tone: 'mint' as const },
    { key: 'c', label: '先做后确认 · 给方案回访', icon: 'check', expected: '3', tone: 'dark' as const },
    { key: 'd', label: '先情后理 · 承认感受', icon: 'heart', expected: '1', tone: 'gold' as const },
  ];
  const stepButtons: Array<{ node: ButtonNode; expected: string; shakeClipId: string }> = [];
  const stepNodes: SceneNode[] = [];
  stepSpecs.forEach((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const node = chipBtn({
      id: `${P}-step-${spec.key}`,
      name: `步骤卡 · ${spec.label}`,
      label: spec.label,
      x: 36 + col * 532,
      y: 104 + row * 176,
      width: 516,
      height: 158,
      icon: spec.icon,
      iconPosition: 'left',
      tone: spec.tone,
      fontSize: 23,
      radius: 22,
      hoverEffect: 'scale',
    });
    const shakeClip = animate(node, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 520 });
    clickPop(node);
    stepButtons.push({ node, expected: spec.expected, shakeClipId: shakeClip.id });
    stepNodes.push(node);
  });

  const board = group(
    [
      shape('roundRect', {
        id: `${P}-board-bg`,
        name: '闯关盘面底板',
        x: 0,
        y: 0,
        width: 1120,
        height: 590,
        radius: 28,
        fill: { type: 'linear', color: '#123F4F', color2: '#0A2C38', angle: 150, opacity: 1 },
        stroke: { color: C.darkLine, width: 2 },
        shadow: darkShadow,
      }),
      t({
        id: `${P}-board-title`,
        name: '盘面标题',
        x: 34,
        y: 18,
        width: 760,
        height: 42,
        text: '四步法顺序连点 · 把话聊回正轨',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-board-sub`,
        name: '盘面说明',
        x: 34,
        y: 60,
        width: 1000,
        height: 28,
        text: '点击顺序必须为：先倾听 → 再共情 → 再澄清 → 最后闭环（顺序不对会提示）。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      ...stepNodes,
      t({
        id: `${P}-readout`,
        name: '闯关进度动态文本',
        x: 36,
        y: 474,
        width: 1048,
        height: 78,
        text: "{{ecom_flow_step == '4' ? '四步全部按对：倾听 → 共情 → 澄清 → 闭环，闯关成功！' : '已按对 ' + ecom_flow_step + ' / 4 步 · 顺序错误 ' + ecom_flow_wrong + ' 次 · 继续按正确顺序点击'}}",
        background: { type: 'solid', color: '#0C2F3C', opacity: 1 },
        padding: 12,
        radius: 18,
        style: { fontSize: 23, fontWeight: 700, color: C.goldBright, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-board`, name: '四步法顺序连点盘面', x: 90, y: 212, width: 1120, height: 590 },
  );

  const wrongBanner = banner({
    id: `${P}-wrong`,
    name: '顺序错误提醒（初始隐藏）',
    x: 1250,
    y: 212,
    width: 580,
    height: 86,
    bg: C.goldPale,
    border: C.goldLine,
    icon: 'warning',
    iconColor: C.goldDeep,
    text: '顺序不对：先倾听 → 再共情 → 再澄清 → 最后闭环。',
    textColor: C.goldInk,
    fontSize: 18.5,
  });
  const okBanner = banner({
    id: `${P}-ok`,
    name: '闯关成功横幅（初始隐藏）',
    x: 1250,
    y: 212,
    width: 580,
    height: 86,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'check',
    iconColor: C.green,
    text: '四步法顺序正确！先听后说、先情后理，节奏拿捏住了。',
    textColor: C.greenDark,
    fontSize: 18.5,
  });

  const quickCard = group(
    [
      cardBg(`${P}-quick-bg`, 580, 320, { radius: 24 }),
      icon({
        id: `${P}-quick-icon`,
        name: '速查卡图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'lightbulb',
        color: C.goldDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.goldPale },
        radius: 13,
      }),
      t({
        id: `${P}-quick-title`,
        name: '速查卡标题',
        x: 84,
        y: 20,
        width: 380,
        height: 44,
        text: '四步法速查卡',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-quick-text`,
        name: '速查卡正文',
        x: 28,
        y: 82,
        width: 526,
        height: 220,
        text: '① 倾听：不打断，记下关键词与情绪词\n② 共情：先承认感受，不急着讲规定\n③ 澄清：5W1H 确认订单、时间、现象、诉求\n④ 闭环：给选项、定时限、按时回访',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.78, wrap: true },
      }),
    ],
    { id: `${P}-quick`, name: '四步法速查卡', x: 1250, y: 314, width: 580, height: 320 },
  );

  const restartBtn = chipBtn({
    id: `${P}-restart`,
    label: '重新开始',
    x: 1250,
    y: 658,
    width: 270,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const nextBtn = chipBtn({
    id: `${P}-next-step`,
    label: '进入第 2 章',
    x: 1560,
    y: 658,
    width: 270,
    height: 54,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'teal',
    fontSize: 19,
  });

  const noteCard = group(
    [
      cardBg(`${P}-note-bg`, 580, 194, { fill: C.mintPale, stroke: C.mintLine }),
      icon({
        id: `${P}-note-icon`,
        name: '课堂提示图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'message',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 12,
      }),
      t({
        id: `${P}-note-title`,
        name: '课堂提示标题',
        x: 78,
        y: 16,
        width: 380,
        height: 42,
        text: '课堂提示',
        style: { fontSize: 22, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-note-text`,
        name: '课堂提示正文',
        x: 26,
        y: 70,
        width: 528,
        height: 110,
        text: '四步法不是四句话，而是四种动作：让情绪先降下来，让事实浮出来，再用方案和时限把问题收口。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `${P}-note`, name: '课堂提示卡片', x: 1250, y: 730, width: 580, height: 194 },
  );

  const confetti = effect({
    id: `${P}-confetti`,
    name: '闯关成功彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    board,
    wrongBanner,
    okBanner,
    quickCard,
    restartBtn,
    nextBtn,
    noteCard,
    confetti,
    prev,
    next,
    footer,
  );

  // 每张步骤卡：点对 → 隐藏卡片 + 计数 +1；第 4 步触发成功；点错 → 提醒 + 震动 + 错误 +1
  stepButtons.forEach(({ node, expected, shakeClipId }) => {
    interact(node, 'click', [
      act.branch(
        when('ecom_flow_step', 'eq', expected),
        [
          act.audio(AUDIO_CLICK),
          act.hide(`${P}-wrong`, 'fade'),
          act.hide(node.id, 'pop'),
          act.addVar('ecom_flow_step', '1'),
          act.branch(when('ecom_flow_step', 'eq', '4'), [
            act.show(`${P}-ok`, 'pop'),
            act.show(`${P}-confetti`, 'none'),
            act.audio(AUDIO_SUCCESS),
          ]),
        ],
        [
          // 若该卡刚被点对、正处于收起动画中（步数已变为 expected + 1），忽略这次连点
          act.branch(when('ecom_flow_step', 'eq', String(Number(expected) + 1)), [], [
            act.addVar('ecom_flow_wrong', '1'),
            act.show(`${P}-wrong`, 'rise'),
            act.play(node.id, shakeClipId),
            act.audio(AUDIO_ALERT),
          ]),
        ],
      ),
    ]);
  });
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_flow_step', '0'),
    act.setVar('ecom_flow_wrong', '0'),
    act.hide(`${P}-ok`, 'fade'),
    act.hide(`${P}-wrong`, 'fade'),
    act.hide(`${P}-confetti`, 'none'),
    act.resetPage(),
  ]);
  interact(nextBtn, 'click', [act.audio(AUDIO_CLICK), act.goto('ecom-p06')]);
  interact(p, 'pageEnter', [
    act.setVar('ecom_flow_step', '0'),
    act.setVar('ecom_flow_wrong', '0'),
    act.hide(`${P}-ok`, 'none'),
    act.hide(`${P}-wrong`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
  ]);
  clickPop(restartBtn);
  clickPop(nextBtn);
  hoverLift(quickCard);
  hoverLift(noteCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [board, 'zoomIn', 200, 620],
    [quickCard, 'slideInRight', 300, 560],
    [restartBtn, 'zoomIn', 380, 460],
    [nextBtn, 'zoomIn', 420, 460],
    [noteCard, 'riseIn', 460, 520],
    [prev, 'fadeIn', 540, 420],
    [next, 'fadeIn', 560, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到闯关 01「四步法顺序连点」。盘面四张步骤卡的位置是打乱的：先问后答、先听后说、先做后确认、先情后理。请你按正确顺序点击：第一步先听后说，第二步先情后理，第三步先问后答，第四步先做后确认。点对了，卡片会收起、进度加 1；点错了，右侧会弹出黄色提醒，卡片还会抖一下，同时“顺序错误”次数加 1。当四步全部按对，会弹出绿色成功横幅并撒彩带；点“重新开始”可以重置全部卡片再练一次。请一位同学上台操作，其他同学一起喊出下一步该点哪张。',
    goal: '通过顺序连点闯关，强化沟通四步法的先后顺序：先倾听、再共情、再澄清、最后闭环。',
    points: [
      '正确顺序：先听后说 → 先情后理 → 先问后答 → 先做后确认。',
      '点对卡片自动收起、变量 ecom_flow_step +1；点错触发提醒与震动，ecom_flow_wrong +1。',
      '第四步完成触发成功横幅与彩带；「重新开始」会重置变量并重置本页。',
      '顺序不能颠倒：没听完就解释，是最常见的沟通失误。',
    ],
    question: '为什么“先情后理”要放在“先问后答”之前？',
    answer: '情绪没有降下来时，任何解释都会被当成借口；先承认感受，客户才愿意听你问问题、说事实，后面给出的方案才更容易被接受。',
    operation: '依次点击「先听后说 · 让客户说完」→「先情后理 · 承认感受」→「先问后答 · 5W1H 澄清」→「先做后确认 · 给方案回访」；点「重新开始」重置；点「进入第 2 章」跳到第 06 页章节页。',
    board: '四步法顺序：倾听 → 共情 → 澄清 → 闭环；未听完不解释，未共情不讲理。',
    transition: '顺序过关！下一章我们进入沟通基本功的实练：先用滑块把共情的温度调准。',
  });
  return p;
}

// ================================================================ 07 共情温度滑块

/** 页面级圆角卡片底板（绝对坐标） */
function panelBg(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: { fill?: string; stroke?: string; radius?: number; shadow?: typeof cardShadow | typeof softShadow | typeof darkShadow } = {},
): SceneNode {
  return shape('roundRect', {
    id,
    name,
    x,
    y,
    width,
    height,
    radius: opts.radius ?? 24,
    fill: { type: 'solid', color: opts.fill ?? C.card },
    stroke: { color: opts.stroke ?? C.rule, width: 2 },
    shadow: opts.shadow ?? cardShadow,
  });
}

function buildEmpathyPage(): Page {
  const P = 'ecs07';
  const p = page('ecom-p07', '共情温度滑块', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1400,
    y: 0,
    width: 520,
    height: 420,
    fill: { type: 'solid', color: C.mint, opacity: 0.12 },
  });

  const kicker = pageKicker(`${P}-kicker`, '04 / 沟通基本功 · EMPATHY THERMOMETER');
  const title = pageTitle(`${P}-title`, '话术打磨：把共情调到“刚刚好”的温度');
  const sub = pageSub(`${P}-sub`, '太冷像机器，太热像敷衍：拖动滑块校准共情强度，再看看三组话术的温度。');
  const badge = pageBadge(P, '07');

  const sliderBg = panelBg(`${P}-slider-bg`, '共情温度计卡片', 90, 212, 860, 430);
  const sliderIcon = icon({
    id: `${P}-slider-icon`,
    name: '温度计图标',
    x: 114,
    y: 232,
    width: 46,
    height: 46,
    icon: 'heart',
    color: C.coralDeep,
    strokeWidth: 2.1,
    background: { type: 'solid', color: C.coralPale },
    radius: 13,
  });
  const sliderTitle = t({
    id: `${P}-slider-title`,
    name: '温度计标题',
    x: 172,
    y: 230,
    width: 620,
    height: 44,
    text: '共情温度计 · 1–10 档',
    style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const sliderNote = t({
    id: `${P}-slider-note`,
    name: '温度计说明',
    x: 118,
    y: 282,
    width: 800,
    height: 30,
    text: '拖动滑块或点击刻度，看看不同档位的话术给人的感觉。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const empathySlider = slider({
    id: `${P}-slider`,
    name: '共情强度滑块（1–10 档）',
    x: 130,
    y: 318,
    width: 780,
    height: 130,
    label: '共情强度',
    min: 1,
    max: 10,
    step: 1,
    value: 5,
    unit: '档',
    decimals: 0,
    showValue: true,
    variableName: 'ecom_empathy',
    syncFromVariable: false,
    trackColor: '#D9EEEB',
    fillColor: C.teal,
    thumbColor: C.gold,
    textColor: C.ink,
    fontSize: 20,
  });
  const empathyReadout = chipText({
    id: `${P}-readout`,
    name: '共情档位动态解读',
    text: "{{ecom_empathy < 4 ? '偏冷（' + ecom_empathy + ' 档）：只报流程——“按规定不能退。”客户听不到被理解，容易直接升级投诉。' : ecom_empathy <= 7 ? '恰到好处（' + ecom_empathy + ' 档）：先共情再给方案——“我理解您着急，我先帮您核实，30 分钟内回复您。”' : '偏热（' + ecom_empathy + ' 档）：过度道歉与承诺——“全是我们的错，一定十倍赔偿！”抬高预期，后续难兑现。'}}",
    x: 126,
    y: 482,
    width: 788,
    height: 136,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 19.5,
    fontWeight: 600,
    align: 'left',
    radius: 18,
    padding: 16,
    wrap: true,
  });

  const toneCards = [
    {
      id: `${P}-flip-1`,
      name: '翻卡 · 冷话术',
      frontTitle: '冷话术',
      frontBody: '“这是规定，我也没办法。”',
      backTitle: '评估 · 2 档',
      backBody: '只讲规则，不接情绪；客户感到被拒绝。',
      frontAccent: C.coral,
      backAccent: C.coralBright,
    },
    {
      id: `${P}-flip-2`,
      name: '翻卡 · 标准话术',
      frontTitle: '标准话术',
      frontBody: '“我理解您着急，我先帮您核实，30 分钟内回复您。”',
      backTitle: '评估 · 6 档',
      backBody: '共情 + 动作 + 时限，既有温度也可执行。',
      frontAccent: C.teal,
      backAccent: C.mint,
    },
    {
      id: `${P}-flip-3`,
      name: '翻卡 · 过度话术',
      frontTitle: '过度话术',
      frontBody: '“都是我们的错，您说怎么赔都行！”',
      backTitle: '评估 · 10 档',
      backBody: '过度道歉与模糊承诺，抬高预期难兑现。',
      frontAccent: C.goldDeep,
      backAccent: C.goldBright,
    },
  ];
  const toneFlipCards: FlipCardNode[] = toneCards.map((spec, index) => {
    const card = flip({
      id: spec.id,
      name: spec.name,
      x: 990 + index * 280,
      y: 212,
      width: 260,
      height: 188,
      radius: 20,
      titleSize: 21,
      bodySize: 14.5,
      hint: '翻面',
      front: { title: spec.frontTitle, body: spec.frontBody, background: '#FFFFFF', color: C.ink, accent: spec.frontAccent },
      back: { title: spec.backTitle, body: spec.backBody, background: C.deep, color: C.onDark, accent: spec.backAccent },
      shadow: cardShadow,
    });
    hoverLift(card);
    return card;
  });

  const empathyQuiz = quiz({
    id: `${P}-quiz`,
    name: '共情表达情景选择题',
    x: 990,
    y: 412,
    width: 840,
    height: 508,
    prefix: '随堂练习 · 共情表达',
    question: '客户发来：“等了 5 天还没发货，你们做不做生意？”哪句回应最合适？',
    options: [
      { id: `${P}-opt-a`, text: '“亲，发货时间由仓库决定，我们也没办法哦。”', correct: false },
      { id: `${P}-opt-b`, text: '“非常抱歉让您久等了！我马上查进度，10 分钟内回复您，好吗？”', correct: true },
      { id: `${P}-opt-c`, text: '“请您先不要着急，着急也解决不了问题。”', correct: false },
      { id: `${P}-opt-d`, text: '“您可以申请退款，重新下单会更快。”', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ecom_empathy_quiz',
    explanation: '优质回应 = 共情（抱歉久等）+ 行动（马上查）+ 时限（10 分钟内）+ 确认（好吗）。A 推诿、C 说教、D 把问题推回客户。',
    correctText: '答对了！共情 + 行动 + 时限，客户愿意等。',
    wrongText: '再想想：先接住情绪，再给出具体动作和时间。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F4FBFA',
      optionHoverBg: C.mintSoft,
      accent: C.teal,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18.5,
      questionSize: 22,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const formulaCard = group(
    [
      cardBg(`${P}-formula-bg`, 860, 254, { radius: 24 }),
      icon({
        id: `${P}-formula-icon`,
        name: '四件套图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'layers',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-formula-title`,
        name: '四件套标题',
        x: 78,
        y: 16,
        width: 480,
        height: 44,
        text: '共情话术四件套',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      chipText({ id: `${P}-f-chip-1`, name: '四件套 1', text: '① 承认感受', x: 24, y: 76, width: 190, height: 46, bg: C.mintSoft, color: C.deep, fontSize: 18 }),
      chipText({ id: `${P}-f-chip-2`, name: '四件套 2', text: '② 复述事实', x: 226, y: 76, width: 190, height: 46, bg: C.mintSoft, color: C.deep, fontSize: 18 }),
      chipText({ id: `${P}-f-chip-3`, name: '四件套 3', text: '③ 说明动作', x: 428, y: 76, width: 190, height: 46, bg: C.mintSoft, color: C.deep, fontSize: 18 }),
      chipText({ id: `${P}-f-chip-4`, name: '四件套 4', text: '④ 给出时限', x: 630, y: 76, width: 190, height: 46, bg: C.mintSoft, color: C.deep, fontSize: 18 }),
      t({
        id: `${P}-formula-example`,
        name: '四件套示例句',
        x: 26,
        y: 138,
        width: 808,
        height: 96,
        text: '例：“我理解您着急（感受），您 10 月 2 日签收的保温杯漏水（事实），我先帮您登记售后（动作），30 分钟内回复您（时限）。”',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `${P}-formula`, name: '共情话术四件套卡片', x: 90, y: 666, width: 860, height: 254 },
  );

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    sliderBg,
    sliderIcon,
    sliderTitle,
    sliderNote,
    empathySlider,
    empathyReadout,
    ...toneFlipCards,
    empathyQuiz,
    formulaCard,
    prev,
    next,
    footer,
  );

  hoverLift(formulaCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [sliderBg, 'riseIn', 200, 560],
    [sliderIcon, 'zoomIn', 240, 420],
    [sliderTitle, 'fadeIn', 250, 440],
    [sliderNote, 'fadeIn', 290, 420],
    [empathySlider, 'riseIn', 310, 520],
    [empathyReadout, 'fadeIn', 360, 460],
    [toneFlipCards[0], 'riseIn', 300, 500],
    [toneFlipCards[1], 'riseIn', 340, 500],
    [toneFlipCards[2], 'riseIn', 380, 500],
    [empathyQuiz, 'riseIn', 420, 560],
    [formulaCard, 'riseIn', 460, 520],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '共情不是越热越好。看左边这个“共情温度计”：1 到 10 档，默认在 5 档。请一位同学把滑块拖到 2 档，下方解读会提示“偏冷”——只讲规定，客户听不到被理解；再拖到 9 档，会提示“偏热”——过度道歉与模糊承诺，比如“全都赔”，后面兑现不了反而二次投诉；拖到 5 到 7 档之间，是“恰到好处”：先共情、再给方案、带时限。右边三张翻卡分别是冷话术、标准话术、过度话术，点开看评估。最后完成下方选择题：客户等了 5 天还没发货，哪句回应最合适？答案是 B。',
    goal: '用“共情温度计”建立话术分寸感：共情要真诚、具体、可执行，不过冷也不过热。',
    points: [
      '偏冷（1–3 档）：只讲流程与规定，客户感到被推诿。',
      '恰到好处（4–7 档）：先承认感受，再给动作与时限。',
      '偏热（8–10 档）：过度道歉、模糊承诺，抬高预期难以兑现。',
      '共情话术四件套：承认感受、复述事实、说明动作、给出时限。',
    ],
    question: '客户说“你们就是欺负人”，下面哪句是“偏热”的回应？为什么不好？',
    answer: '“全是我们的错，您说怎么赔都行”属于偏热：没有核实就做模糊承诺，超出权限且难以兑现，后续更容易二次投诉。',
    operation: '拖动滑块或点击刻度，观察下方动态解读变化；点击三张翻卡查看正反面评估；完成右侧选择题；可查看解析与提示。',
    board: '共情温度：偏冷只讲规定，偏热乱开承诺；恰到好处 = 感受 + 事实 + 动作 + 时限。',
    transition: '温度调准了，下一步练“问”。进入 3F 倾听与 5W1H 澄清。',
  });
  return p;
}

// ================================================================ 08 3F 倾听与 5W1H 澄清

function buildListenPage(): Page {
  const P = 'ecs08';
  const p = page('ecom-p08', '3F 倾听与 5W1H 澄清', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上暖金光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.gold, opacity: 0.12 },
  });

  const kicker = pageKicker(`${P}-kicker`, '05 / 沟通基本功 · LISTEN & ASK');
  const title = pageTitle(`${P}-title`, '听得懂，才问得准：3F 倾听与 5W1H 澄清');
  const sub = pageSub(`${P}-sub`, '先听事实、感受与意图，再用六个问题把订单、时间、现象与诉求钉死。');
  const badge = pageBadge(P, '08');

  const threeFCard = group(
    [
      cardBg(`${P}-3f-bg`, 720, 300, { radius: 24 }),
      icon({
        id: `${P}-3f-icon`,
        name: '倾听图标',
        x: 24,
        y: 20,
        width: 48,
        height: 48,
        icon: 'mic',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 13,
      }),
      t({
        id: `${P}-3f-title`,
        name: '3F 标题',
        x: 84,
        y: 20,
        width: 460,
        height: 44,
        text: '3F 倾听法：听到三层',
        style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      chipText({
        id: `${P}-3f-row-1`,
        name: '3F 事实',
        text: 'Fact 事实：客户说了什么——订单、时间、现象',
        x: 26,
        y: 82,
        width: 600,
        height: 52,
        bg: C.mintSoft,
        color: C.deep,
        fontSize: 18.5,
        fontWeight: 600,
        align: 'left',
        radius: 14,
        padding: 14,
      }),
      chipText({
        id: `${P}-3f-row-2`,
        name: '3F 感受',
        text: 'Feeling 感受：客户的情绪词——着急、失望、生气',
        x: 26,
        y: 144,
        width: 600,
        height: 52,
        bg: C.goldPale,
        color: C.goldInk,
        fontSize: 18.5,
        fontWeight: 600,
        align: 'left',
        radius: 14,
        padding: 14,
      }),
      chipText({
        id: `${P}-3f-row-3`,
        name: '3F 意图',
        text: 'Focus 意图：客户真正想要——退货、换货、补偿',
        x: 26,
        y: 206,
        width: 600,
        height: 52,
        bg: C.coralPale,
        color: C.coralDeep,
        fontSize: 18.5,
        fontWeight: 600,
        align: 'left',
        radius: 14,
        padding: 14,
      }),
    ],
    { id: `${P}-3f`, name: '3F 倾听法卡片', x: 90, y: 212, width: 720, height: 300 },
  );

  const noBreakCard = group(
    [
      cardBg(`${P}-nobreak-bg`, 720, 178, { fill: C.goldPale, stroke: C.goldLine }),
      icon({
        id: `${P}-nobreak-icon`,
        name: '三个不做图标',
        x: 22,
        y: 18,
        width: 42,
        height: 42,
        icon: 'warning',
        color: C.goldDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 12,
      }),
      t({
        id: `${P}-nobreak-title`,
        name: '倾听三个不做标题',
        x: 76,
        y: 16,
        width: 440,
        height: 42,
        text: '倾听三个不做',
        style: { fontSize: 22, fontWeight: 800, color: C.goldInk, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-nobreak-text`,
        name: '倾听三个不做正文',
        x: 26,
        y: 70,
        width: 668,
        height: 94,
        text: '不打断：让客户把话说完；不辩解：先别急着说“不是我们的问题”；不冷场：用“嗯，我在听”“然后呢”承接。',
        style: { fontSize: 18, fontWeight: 500, color: C.goldInk, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `${P}-nobreak`, name: '倾听三个不做卡片', x: 90, y: 528, width: 720, height: 178 },
  );

  const hsInterrupt = hotspot({
    id: `${P}-hs-interrupt`,
    name: '热点 · 打断的代价',
    x: 740,
    y: 448,
    width: 48,
    height: 48,
    label: '打断的代价',
    tip: '中途打断会让客户觉得“你根本没想解决问题”，情绪升级的概率明显上升；先让客户说完，再用一句话复述确认。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsInterrupt, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const askTable = table({
    id: `${P}-table`,
    name: '5W1H 客服提问表',
    x: 850,
    y: 212,
    width: 980,
    height: 432,
    columns: ['要素', '客服提问句', '要确认的信息'],
    rows: [
      ['What', '“您收到的商品具体是什么问题？”', '现象：破损 / 错发 / 功能异常'],
      ['When', '“您是哪天签收的？什么时候发现的？”', '时间：签收日、发现时间、是否在时效内'],
      ['Where', '“是哪里发货、送到哪个地址？”', '物流：发货仓、收件地址、签收方式'],
      ['Who', '“是哪位快递员联系您的？订单是谁下的？”', '人：下单人、使用人、签收人'],
      ['Why', '“您希望怎么处理更合适？”', '诉求：退货 / 换货 / 补发 / 补偿'],
      ['How', '“您方便拍照或录屏给我吗？”', '凭证：照片、视频、物流面单、聊天记录'],
    ],
    columnWeights: [0.62, 2.05, 1.95],
    style: {
      headerBg: C.deep,
      headerColor: C.onDark,
      rowBg: '#FFFFFF',
      altRowBg: '#F3FBFA',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 16.5,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 62,
      headerHeight: 54,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const templateCard = group(
    [
      cardBg(`${P}-tpl-bg`, 980, 256, { fill: C.mintPale, stroke: C.mintLine }),
      icon({
        id: `${P}-tpl-icon`,
        name: '复述模板图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'edit',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 12,
      }),
      t({
        id: `${P}-tpl-title`,
        name: '复述确认模板标题',
        x: 78,
        y: 16,
        width: 500,
        height: 44,
        text: '复述确认模板',
        style: { fontSize: 23, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-tpl-full`,
        name: '完整版复述模板',
        x: 26,
        y: 68,
        width: 920,
        height: 170,
        text: '“我确认一下：您 10 月 2 日签收的 ×× 商品，开机后屏幕不亮（现象），希望今天内换货（诉求），我先帮您核对订单和照片，30 分钟内回复您，可以吗？”',
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
      }),
      t({
        id: `${P}-tpl-brief`,
        name: '精简版复述模板（初始隐藏）',
        x: 26,
        y: 68,
        width: 920,
        height: 170,
        text: '精简版：“我复述一下：×× 商品开机不亮，您希望今天内换货，对吗？我先核实照片，30 分钟内回复。”',
        style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.65, wrap: true },
        visible: false,
      }),
    ],
    { id: `${P}-tpl`, name: '复述确认模板卡片', x: 850, y: 664, width: 980, height: 256 },
  );

  const switchBtn = chipBtn({
    id: `${P}-switch-btn`,
    label: '切换精简版',
    x: 1620,
    y: 680,
    width: 190,
    height: 46,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 17,
    radius: 23,
  });

  const mnemonicA = chipText({
    id: `${P}-mnemonic-a`,
    name: '5W1H 记忆口诀',
    text: '口诀：先听三层（事实 / 感受 / 意图），再问六事（5W1H 六问）。',
    x: 90,
    y: 730,
    width: 720,
    height: 56,
    bg: C.mintSoft,
    color: C.deep,
    fontSize: 18,
    fontWeight: 600,
    align: 'left',
    radius: 28,
    padding: 18,
  });
  const mnemonicB = chipText({
    id: `${P}-mnemonic-b`,
    name: '5W1H 使用技巧',
    text: '技巧：一次只问一个问题，问完记得复述确认，再进入下一步。',
    x: 90,
    y: 800,
    width: 720,
    height: 56,
    bg: C.goldPale,
    color: C.goldInk,
    fontSize: 18,
    fontWeight: 600,
    align: 'left',
    radius: 28,
    padding: 18,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    threeFCard,
    hsInterrupt,
    noBreakCard,
    askTable,
    templateCard,
    switchBtn,
    mnemonicA,
    mnemonicB,
    prev,
    next,
    footer,
  );

  interact(hsInterrupt, 'click', [act.play(hsInterrupt.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  interact(switchBtn, 'click', [act.toggle(`${P}-tpl-full`, 'fade'), act.toggle(`${P}-tpl-brief`, 'fade'), act.audio(AUDIO_CLICK)]);
  clickPop(switchBtn);
  hoverLift(threeFCard);
  hoverLift(noBreakCard);
  hoverLift(templateCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [threeFCard, 'slideInLeft', 200, 560],
    [askTable, 'riseIn', 250, 620],
    [hsInterrupt, 'zoomIn', 360, 420],
    [noBreakCard, 'riseIn', 300, 520],
    [templateCard, 'riseIn', 400, 540],
    [switchBtn, 'zoomIn', 450, 420],
    [mnemonicA, 'fadeIn', 480, 440],
    [mnemonicB, 'fadeIn', 510, 440],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '客户说了一大段，到底哪句是重点？用 3F 倾听法：Fact 听事实——订单、时间、现象；Feeling 听感受——着急、失望、生气；Focus 听意图——客户真正想要退货、换货还是补偿。三个不做：不打断、不辩解、不冷场。听清楚之后再用 5W1H 提问：What 问现象、When 问时间、Where 问物流、Who 问人、Why 问诉求、How 问凭证。右边是一张提问表，可以直接照着问。最后是复述确认模板：完整版和精简版可以点“切换精简版”切换；请一位同学用精简版复述一遍，其他同学判断有没有漏掉要素。',
    goal: '掌握 3F 倾听法与 5W1H 提问清单，学会用复述确认把事实与诉求落到纸面。',
    points: [
      '3F 倾听法：Fact 事实、Feeling 感受、Focus 意图。',
      '三个不做：不打断、不辩解、不冷场。',
      '5W1H 六个问题：What / When / Where / Who / Why / How，一次只问一个。',
      '复述确认：事实 + 诉求 + 下一步动作 + 时限，句末加“对吗？”。',
    ],
    question: '客户只说“东西坏了，赶紧处理”，你接下来最先问哪一个问题？',
    answer: '先问 What（具体现象）与 How（能否拍照）：确认是破损、错发还是功能异常，并留下凭证；再问诉求与时效。',
    operation: '点击“打断的代价”热点查看提醒；点击「切换精简版」在完整版与精简版复述模板之间切换；可直接使用表格中的提问句。',
    board: '先听三层（事实 / 感受 / 意图）→ 再问六事（5W1H）→ 复述确认。',
    transition: '问题问清了，就用一关小游戏放松一下：算一算今天还要回复多少条工单。',
  });
  return p;
}

// ================================================================ 09 闯关 02 · 打地鼠工单算术

function buildMoleGamePage(): Page {
  const P = 'ecs09';
  const p = page('ecom-p09', '闯关 02 · 打地鼠工单算术', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 520,
    width: 700,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, '06 / 闯关 02 · WHACK-A-TICKET', C.goldBright);
  const title = pageTitle(`${P}-title`, '闯关 02 · 打地鼠：算术结果就是你要敲的数量', C.onDark);
  const sub = pageSub(`${P}-sub`, '先算“今天还要回复多少条工单”，结果是几，就敲几只地鼠；敲多了会有提醒。', C.onDarkSoft);
  const badge = pageBadge(P, '09', true);

  const moles: ButtonNode[] = [];
  const moleTones: Record<string, { background: string; hoverBackground: string; textColor: string; borderColor: string }> = {
    mint: { background: C.mint, hoverBackground: C.mintBright, textColor: '#06303A', borderColor: '#2BA79B' },
    gold: { background: C.gold, hoverBackground: C.goldBright, textColor: '#3A2700', borderColor: '#C99222' },
    coral: { background: C.coral, hoverBackground: C.coralBright, textColor: '#FFFFFF', borderColor: '#D95F3F' },
  };
  for (let i = 0; i < 10; i += 1) {
    const row = i < 5 ? 0 : 1;
    const col = i % 5;
    const toneName = i % 3 === 0 ? 'mint' : i % 3 === 1 ? 'gold' : 'coral';
    const mole = btn({
      id: `${P}-mole-${i + 1}`,
      name: `地鼠 ${i + 1}`,
      x: 36 + col * 212,
      y: 108 + row * 186,
      width: 196,
      height: 170,
      label: `地鼠 ${i + 1}`,
      icon: 'zap',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: { ...moleTones[toneName], fontSize: 22, fontWeight: 800, radius: 22, borderWidth: 3, paddingX: 12 },
    });
    clickPop(mole);
    moles.push(mole);
  }

  const board = group(
    [
      shape('roundRect', {
        id: `${P}-board-bg`,
        name: '工单响应区盘面底板',
        x: 0,
        y: 0,
        width: 1120,
        height: 556,
        radius: 28,
        fill: { type: 'linear', color: '#14475A', color2: '#0E3645', angle: 150, opacity: 1 },
        stroke: { color: '#347089', width: 2 },
        shadow: darkShadow,
      }),
      t({
        id: `${P}-board-title`,
        name: '地鼠盘面标题',
        x: 34,
        y: 16,
        width: 760,
        height: 42,
        text: '工单响应区 · 敲击地鼠',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-board-sub`,
        name: '地鼠盘面说明',
        x: 34,
        y: 58,
        width: 1000,
        height: 28,
        text: '点击地鼠即计数 · 每只地鼠只能敲一次 · 敲对数量自动过关',
        style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      ...moles,
      shape('roundRect', {
        id: `${P}-board-grass`,
        name: '盘面底部草地带',
        x: 28,
        y: 486,
        width: 1064,
        height: 38,
        radius: 19,
        fill: { type: 'solid', color: '#14413A' },
      }),
    ],
    { id: `${P}-board`, name: '打地鼠游戏盘面', x: 90, y: 212, width: 1120, height: 556 },
  );

  const readout = group(
    [
      cardBg(`${P}-readout-bg`, 580, 130, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      t({
        id: `${P}-readout-hits`,
        name: '已敲击地鼠数量动态文本',
        x: 26,
        y: 12,
        width: 528,
        height: 58,
        text: '已敲击：{{ecom_mole_hits}} / 7 只地鼠',
        style: { fontFamily: FONT_NUM, fontSize: 38, fontWeight: 800, color: C.goldBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-readout-sub`,
        name: '敲击计数说明',
        x: 26,
        y: 80,
        width: 528,
        height: 30,
        text: '敲满 7 只工单过关；敲多了点「重新开始」',
        style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: `${P}-readout`, name: '敲击计数卡', x: 1250, y: 212, width: 580, height: 130 },
  );

  const taskCard = group(
    [
      cardBg(`${P}-task-bg`, 580, 228, { fill: C.darkCard, stroke: C.darkLine, shadow: darkShadow }),
      icon({
        id: `${P}-task-icon`,
        name: '工单算术图标',
        x: 24,
        y: 20,
        width: 50,
        height: 50,
        icon: 'edit',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 14,
      }),
      t({
        id: `${P}-task-title`,
        name: '第 02 关标题',
        x: 86,
        y: 20,
        width: 430,
        height: 44,
        text: '第 02 关 · 工单算术',
        style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-task-eq`,
        name: '待计算算式',
        x: 28,
        y: 74,
        width: 524,
        height: 66,
        text: '26 + 19 − 38 = ?',
        style: { fontFamily: FONT_NUM, fontSize: 46, fontWeight: 800, color: C.goldBright, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `${P}-task-desc`,
        name: '算式说明',
        x: 28,
        y: 146,
        width: 524,
        height: 72,
        text: '上午 26 单 + 下午新增 19 单 − 已回复 38 单 = 今天还要回复的工单数。',
        style: { fontSize: 17.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-task`, name: '第 02 关任务卡', x: 1250, y: 358, width: 580, height: 228 },
  );

  const hintBtn = chipBtn({
    id: `${P}-hint-btn`,
    label: '查看算式提示',
    x: 1250,
    y: 602,
    width: 270,
    height: 54,
    icon: 'lightbulb',
    tone: 'dark',
    fontSize: 19,
  });
  const restartBtn = chipBtn({
    id: `${P}-restart`,
    label: '重新开始',
    x: 1560,
    y: 602,
    width: 270,
    height: 54,
    icon: 'refresh',
    tone: 'gold',
    fontSize: 19,
  });

  const hintBanner = banner({
    id: `${P}-hint`,
    name: '算式提示横幅（初始隐藏）',
    x: 1250,
    y: 668,
    width: 580,
    height: 78,
    bg: C.darkCard,
    border: '#3C7A88',
    icon: 'lightbulb',
    iconColor: C.goldBright,
    text: '先算 26 + 19 = 45，再算 45 − 38 = 7 → 敲 7 只地鼠。',
    textColor: C.onDark,
    fontSize: 18,
  });
  const okBanner = banner({
    id: `${P}-ok`,
    name: '过关横幅（初始隐藏）',
    x: 1250,
    y: 760,
    width: 580,
    height: 78,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'check',
    iconColor: C.green,
    text: '过关！26 + 19 − 38 = 7，敲 7 只地鼠正确！',
    textColor: C.greenDark,
    fontSize: 19,
  });
  const overBanner = banner({
    id: `${P}-over`,
    name: '敲多提醒横幅（初始隐藏）',
    x: 1250,
    y: 760,
    width: 580,
    height: 78,
    bg: C.goldPale,
    border: C.goldLine,
    icon: 'warning',
    iconColor: C.goldDeep,
    text: '敲多了！点「重新开始」再敲一轮',
    textColor: C.goldInk,
    fontSize: 19,
  });

  const noteText = chipText({
    id: `${P}-note`,
    name: '玩法补充说明',
    text: '每只地鼠只能敲一次，敲完后自动消失；点「重新开始」可恢复全部 10 只地鼠。',
    x: 1250,
    y: 850,
    width: 580,
    height: 74,
    bg: '#0F3645',
    color: C.onDarkSoft,
    fontSize: 16.5,
    fontWeight: 500,
    align: 'left',
    radius: 18,
    padding: 14,
    wrap: true,
  });

  const confetti = effect({
    id: `${P}-confetti`,
    name: '过关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    board,
    readout,
    taskCard,
    hintBtn,
    restartBtn,
    hintBanner,
    okBanner,
    overBanner,
    noteText,
    confetti,
    prev,
    next,
    footer,
  );

  // 每只地鼠：敲击 → 立即隐藏（避免连点重复计数）→ 计数 +1 → 判断过关 / 敲多
  moles.forEach((mole) => {
    interact(mole, 'click', [
      act.audio(AUDIO_CLICK),
      act.hide(mole.id, 'none'),
      act.addVar('ecom_mole_hits', '1'),
      act.branch(
        when('ecom_mole_hits', 'eq', '7'),
        [
          act.hide(`${P}-over`, 'fade'),
          act.show(`${P}-ok`, 'pop'),
          act.show(`${P}-confetti`, 'none'),
          act.audio(AUDIO_SUCCESS),
        ],
        [
          act.branch(when('ecom_mole_hits', 'gt', '7'), [
            act.hide(`${P}-ok`, 'fade'),
            act.hide(`${P}-confetti`, 'none'),
            act.show(`${P}-over`, 'pop'),
            act.audio(AUDIO_ALERT),
          ]),
        ],
      ),
    ]);
  });
  interact(hintBtn, 'click', [act.toggle(`${P}-hint`, 'rise'), act.audio(AUDIO_CLICK)]);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_mole_hits', '0'),
    act.hide(`${P}-ok`, 'fade'),
    act.hide(`${P}-over`, 'fade'),
    act.hide(`${P}-hint`, 'fade'),
    act.hide(`${P}-confetti`, 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('ecom_mole_hits', '0'),
    act.hide(`${P}-ok`, 'none'),
    act.hide(`${P}-over`, 'none'),
    act.hide(`${P}-hint`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
  ]);
  clickPop(hintBtn);
  clickPop(restartBtn);
  hoverLift(taskCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [board, 'zoomIn', 200, 640],
    [readout, 'riseIn', 300, 500],
    [taskCard, 'slideInRight', 360, 560],
    [hintBtn, 'zoomIn', 440, 460],
    [restartBtn, 'zoomIn', 480, 460],
    [noteText, 'fadeIn', 520, 440],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 02 是“工单敲一敲”。请先看右侧任务卡的算式：上午接待咨询 26 单，下午新增 19 单，已经回复了 38 单，今天还要回复多少单？先算 26 + 19 = 45，再算 45 − 38 = 7，答案是 7，所以要敲 7 只地鼠。现在请同学到屏幕上点击任意 7 只地鼠，每敲一只，右侧“已敲击 x / 7 只地鼠”就会加 1，被敲中的地鼠会消失。敲到第 7 只时会弹出绿色过关横幅并撒彩带；如果多敲了，会出现橙色提醒，点「重新开始」即可重置。想不起来时可以点「查看算式提示」。',
    goal: '用打地鼠计数游戏练习工单算术，把“先算清、再动作”的节奏带进客服日常工作。',
    points: [
      '算式：26 + 19 − 38 = 7，因此要敲 7 只地鼠。',
      '点击地鼠会隐藏地鼠并累加变量 ecom_mole_hits，动态文本实时显示已敲击数量。',
      '敲到 7 只触发过关横幅与彩带；超过 7 只触发橙色提醒，可点「重新开始」重置。',
      '工作映射：先算清待回复量，再安排回复节奏，避免“越回越乱”。',
    ],
    question: '如果“已回复 38 单”里有 3 单其实是重复计入的，那么还要回复多少单？',
    answer: '真实已回复 38 − 3 = 35 单，待回复 = 26 + 19 − 35 = 10 单；数据口径出错会让任务量判断偏差，要核对清楚再动手。',
    operation: '依次点击盘面上任意 7 只地鼠即可过关；点击「查看算式提示」切换提示横幅；点击「重新开始」会先把 ecom_mole_hits 置 0，再调用 resetPage 恢复全部 10 只地鼠；页面进入时自动重置变量与所有横幅。',
    board: '先算清再动手：26 + 19 − 38 = 7；结果是几，就敲几只地鼠。',
    transition: '算清楚了，下一步进入第 3 章：售后处理，把规则与流程一起理顺。',
  });
  return p;
}

// ================================================================ 11 售后政策地图

function buildPolicyPage(): Page {
  const P = 'ecs11';
  const p = page('ecom-p11', '售后政策地图', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.13 },
  });

  const kicker = pageKicker(`${P}-kicker`, '07 / 售后处理 · POLICY MAP');
  const title = pageTitle(`${P}-title`, '售后政策地图：7 天无理由、三包与物流破损');
  const sub = pageSub(`${P}-sub`, '先分清“无理由退货”和“质量问题”，再决定谁承担运费、多久内处理。');
  const badge = pageBadge(P, '11');

  const policyTabs = tabs({
    id: `${P}-tabs`,
    name: '售后政策三类标签页',
    x: 90,
    y: 212,
    width: 880,
    height: 336,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: `${P}-tab-1`,
        label: '七日无理由',
        icon: 'refresh',
        title: '七日无理由：不是“想退就退”',
        body: '适用网络购物普通商品；自签收次日起 7 日内发出退货通知；商品应当完好（拆封查验、合理调试不影响完好）；定作、鲜活易腐、在线下载或拆封的数字化商品、报纸期刊等除外；运费一般由消费者承担。',
      },
      {
        id: `${P}-tab-2`,
        label: '质量问题与三包',
        icon: 'shield',
        title: '质量问题与三包：7 日退、15 日换',
        body: '商品不符合质量要求：可依国家规定或约定退货、更换、修理；无规定约定时，收到 7 日内可退货。三包商品：7 日内性能故障可退，15 日内可换或修；三包期内修理两次仍不能正常使用可换货或退货。',
      },
      {
        id: `${P}-tab-3`,
        label: '物流破损与生鲜',
        icon: 'cloud',
        title: '物流破损与生鲜：先止损，再定责',
        body: '签收后发现破损：请客户 24 小时内拍照（外包装、面单、商品）并保留原包装；先核实签收方式，再向承运方发起核查与理赔。生鲜易腐：现场验货、坏果按比例赔付，未按要求冷藏需说明责任边界。',
      },
    ],
    style: {
      accent: C.teal,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E3F3F0',
      activeTabColor: C.deep,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  const policyTable = table({
    id: `${P}-table`,
    name: '常见售后场景规则表',
    x: 90,
    y: 570,
    width: 880,
    height: 350,
    columns: ['场景', '规则要点', '处理时限'],
    rows: [
      ['仅试穿、吊牌完好', '7 天无理由 · 商品完好', '签收次日起 7 日内'],
      ['定制刻字商品', '不适用无理由 · 按约定', '下单前明确告知'],
      ['开机不亮等故障', '质量问题 · 三包 7 退 15 换', '收到后 7 / 15 日内'],
      ['包裹破损 / 漏发', '核验签收与凭证后补发或赔付', '24 小时内响应'],
      ['生鲜坏果', '按比例赔付 / 补发', '签收后 24 小时内报损'],
    ],
    columnWeights: [1.08, 1.95, 1.35],
    style: {
      headerBg: C.deep,
      headerColor: C.onDark,
      rowBg: '#FFFFFF',
      altRowBg: '#F3FBFA',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 15.5,
      headerFontSize: 16,
      paddingX: 12,
      rowHeight: 60,
      headerHeight: 44,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const policyQuiz = quiz({
    id: `${P}-quiz`,
    name: '售后退货政策选择题',
    x: 1000,
    y: 212,
    width: 830,
    height: 560,
    prefix: '随堂练习 · 政策判断',
    question: '顾客签收第 5 天，商品仅试穿、吊牌完好，申请 7 天无理由退货。客服应该怎么处理？',
    options: [
      { id: `${P}-opt-a`, text: '“已经拆封了，不能退。”', correct: false },
      { id: `${P}-opt-b`, text: '“核实商品完好后按无理由受理，并说明退回地址与运费规则。”', correct: true },
      { id: `${P}-opt-c`, text: '“先给个五星好评，马上给您办退货。”', correct: false },
      { id: `${P}-opt-d`, text: '“让顾客自己联系平台客服处理。”', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'ecom_policy_quiz',
    explanation:
      '依据《网络购买商品七日无理由退货暂行办法》：基于查验需要打开包装、合理调试不影响商品完好，签收次日起 7 日内可申请。B 先核实再受理并说明运费；A 一刀切拒绝；C 诱导好评违规；D 推给平台激化矛盾。',
    correctText: '答对了！先核实完好，再按无理由受理并说明运费规则。',
    wrongText: '再想想：拆封查验不等于不完好，也不该诱导好评或推给平台。',
    style: {
      questionColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F4FBFA',
      optionHoverBg: C.mintSoft,
      accent: C.teal,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18.5,
      questionSize: 22,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const principleCard = group(
    [
      cardBg(`${P}-principle-bg`, 830, 128, { fill: C.mintPale, stroke: C.mintLine }),
      icon({
        id: `${P}-principle-icon`,
        name: '传话原则图标',
        x: 20,
        y: 16,
        width: 42,
        height: 42,
        icon: 'message',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#FFFFFF' },
        radius: 12,
      }),
      t({
        id: `${P}-principle-title`,
        name: '传话三原则标题',
        x: 72,
        y: 14,
        width: 520,
        height: 40,
        text: '客服传话三原则',
        style: { fontSize: 21, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-principle-text`,
        name: '传话三原则正文',
        x: 26,
        y: 60,
        width: 780,
        height: 62,
        text: '① 先给结论：能不能退、多久到账；② 再说依据：哪条规则、要什么凭证；③ 给选项与时限：退货 / 换货 / 补偿。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-principle`, name: '客服传话三原则卡', x: 1000, y: 792, width: 830, height: 128 },
  );

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    policyTabs,
    policyQuiz,
    policyTable,
    principleCard,
    prev,
    next,
    footer,
  );

  hoverLift(policyTable);
  hoverLift(principleCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [policyTabs, 'slideInLeft', 200, 580],
    [policyQuiz, 'slideInRight', 240, 600],
    [policyTable, 'riseIn', 300, 560],
    [principleCard, 'riseIn', 360, 500],
    [prev, 'fadeIn', 540, 420],
    [next, 'fadeIn', 560, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '进入售后处理第一站：把规则画成一张地图。左边三个标签：七日无理由、质量问题与三包、物流破损与生鲜。点开“七日无理由”请特别注意三点：期限是自签收次日起 7 日内发出退货通知；条件是商品完好，拆封查验、合理调试不算不完好；例外是定作、鲜活易腐、在线下载或拆封的数字化商品、报纸期刊等。再点“质量问题与三包”：7 日内性能故障可退，15 日内可换或修。最后看“物流破损与生鲜”：24 小时内拍照报损，先核实签收方式再定责。下方表格把常见场景、规则要点与时限放在一起；右侧选择题请同学作答：签收第 5 天、仅试穿、吊牌完好，应该核实完好后按无理由受理，选 B。',
    goal: '理清七日无理由、质量问题三包、物流破损与生鲜四类售后规则边界，并能依据规则做出正确处理。',
    points: [
      '七日无理由：自签收次日起 7 日内发出退货通知；商品应当完好；定作、鲜活易腐、数字化商品、报纸期刊等除外。',
      '拆封查验、合理调试不影响商品完好；无理由退货运费一般由消费者承担，另有约定除外。',
      '质量问题三包：7 日内性能故障可退，15 日内可换或修；三包期内修理两次仍不能正常使用可换或退。',
      '物流破损：24 小时内拍照留证并保留原包装；生鲜坏果按比例赔付或补发。',
    ],
    question: '顾客说“东西已经拆了，还能退吗？”你怎么用一句话讲清规则？',
    answer: '“拆封查验不影响商品完好就可以退：只要吊牌、配件齐全、没有使用或洗涤痕迹，签收次日起 7 日内都能申请无理由退货。”',
    operation: '点击左侧三个标签切换政策；可阅读下方表格；完成右侧选择题，答错可查看提示与解析；答对可再做一次巩固。',
    board: '七日无理由：签收次日起 7 日 · 商品完好 · 部分商品除外；质量问题三包：7 日退、15 日换、三包期修。',
    transition: '规则分清了，下一站把流程排顺：售后六步流程拖拽排序。',
  });
  return p;
}

// ================================================================ 12 售后六步流程排序

function buildAfterSortPage(): Page {
  const P = 'ecs12';
  const p = page('ecom-p12', '售后六步流程排序', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上暖金光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.gold, opacity: 0.12 },
  });

  const kicker = pageKicker(`${P}-kicker`, '08 / 售后处理 · SIX STEPS');
  const title = pageTitle(`${P}-title`, '售后六步流程：一步一步走，才不返工');
  const sub = pageSub(`${P}-sub`, '把六个环节按正确顺序排好：先受理，再核实，定责后再给方案，最后回访闭环。');
  const badge = pageBadge(P, '12');

  const sortItems = [
    { id: `${P}-sort-1`, text: '受理申请：确认订单号、问题描述与凭证' },
    { id: `${P}-sort-2`, text: '核实凭证：查看物流签收、照片、质检报告' },
    { id: `${P}-sort-3`, text: '判定责任：区分质量、物流、使用不当等情形' },
    { id: `${P}-sort-4`, text: '给出方案：退货 / 换货 / 补发 / 补偿，明确选项' },
    { id: `${P}-sort-5`, text: '执行处理：寄回、退款、补发或理赔到账' },
    { id: `${P}-sort-6`, text: '回访评价：确认解决并记录结果' },
  ];
  const afterSort = sortable({
    id: `${P}-sort`,
    name: '售后六步流程拖拽排序',
    x: 90,
    y: 212,
    width: 1000,
    height: 640,
    prompt: '把售后处理六步按正确顺序拖拽排列（可拖动，也可点选后上下移动）',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'ecom_sort_after',
    explanation: '正确顺序：受理 → 核实 → 定责 → 方案 → 执行 → 回访；先受理再核实，定责后才给方案，执行完要回访。',
    correctText: '排序正确！售后六步流程记清楚了。',
    wrongText: '六步售后顺序还乱，哪一步该排最前。',
    style: {
      promptColor: C.ink,
      itemBg: '#FFFFFF',
      itemBorder: C.rule,
      itemTextColor: C.body,
      activeBg: C.mintSoft,
      activeBorder: C.teal,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.teal,
      fontSize: 18,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const tipCard = group(
    [
      cardBg(`${P}-tip-bg`, 700, 340, { radius: 24 }),
      icon({
        id: `${P}-tip-icon`,
        name: '卡点提示图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'list',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-tip-title`,
        name: '卡点提示标题',
        x: 80,
        y: 18,
        width: 520,
        height: 44,
        text: '每一步的卡点与话术',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-tip-text`,
        name: '卡点提示正文',
        x: 28,
        y: 82,
        width: 644,
        height: 232,
        text: '受理：先复述订单号和问题，别急着下结论。\n核实：物流签收、商品照片、质检报告三选一。\n定责：质量 / 物流 / 使用不当，责任不同方案不同。\n方案：给两个选项，比只给一个更容易被接受。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.78, wrap: true },
      }),
    ],
    { id: `${P}-tip`, name: '每一步的卡点与话术卡', x: 1130, y: 212, width: 700, height: 340 },
  );

  const flipOne = flip({
    id: `${P}-flip-1`,
    name: '翻卡 · 先核实还是先承诺',
    x: 1130,
    y: 575,
    width: 330,
    height: 236,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: '先给方案还是先核实？', body: '点击翻面看点评', background: '#FFFFFF', color: C.ink, accent: C.teal },
    back: { title: '先核实', body: '没有事实依据的承诺，兑现不了反而二次投诉。', background: C.deep, color: C.onDark, accent: C.mint },
    shadow: cardShadow,
  });
  const flipTwo = flip({
    id: `${P}-flip-2`,
    name: '翻卡 · 客户不接受方案',
    x: 1480,
    y: 575,
    width: 330,
    height: 236,
    radius: 20,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: '客户不接受方案怎么办？', body: '点击翻面看点评', background: '#FFFFFF', color: C.ink, accent: C.coralDeep },
    back: { title: '给替代选项', body: '先接情绪，再给替代方案与升级路径；不承诺规则外结果。', background: C.deep, color: C.onDark, accent: C.coralBright },
    shadow: cardShadow,
  });

  const hsEscalate = hotspot({
    id: `${P}-hs-escalate`,
    name: '热点 · 升级条件',
    x: 1130,
    y: 838,
    width: 48,
    height: 48,
    label: '升级条件',
    tip: '出现以下情况应升级：客户明确要求投诉、涉及人身安全或食品安全、媒体或平台介入、涉及较大金额或群体性订单。越级上报不是推责，而是止损。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsEscalate, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const hintChip = chipText({
    id: `${P}-hint-chip`,
    name: '升级信号提示',
    text: '升级信号（投诉 / 安全 / 平台介入）→ 立刻上报，不越权承诺。',
    x: 1212,
    y: 834,
    width: 618,
    height: 56,
    bg: C.coralPale,
    color: C.coralDeep,
    fontSize: 16.5,
    fontWeight: 600,
    align: 'left',
    radius: 28,
    padding: 18,
  });

  const hint = t({
    id: `${P}-hint`,
    name: '操作提示',
    x: 90,
    y: 870,
    width: 1000,
    height: 50,
    text: '把六个环节按正确顺序排好，再点卡片里的「检查」提交；答错可重试并查看解析。',
    style: { fontSize: 16.5, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    afterSort,
    tipCard,
    flipOne,
    flipTwo,
    hsEscalate,
    hintChip,
    hint,
    prev,
    next,
    footer,
  );

  interact(hsEscalate, 'click', [act.play(hsEscalate.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  hoverLift(tipCard);
  hoverLift(flipOne);
  hoverLift(flipTwo);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [afterSort, 'riseIn', 200, 620],
    [tipCard, 'slideInRight', 300, 560],
    [flipOne, 'riseIn', 360, 500],
    [flipTwo, 'riseIn', 400, 500],
    [hsEscalate, 'zoomIn', 440, 400],
    [hintChip, 'fadeIn', 460, 420],
    [hint, 'fadeIn', 480, 400],
    [prev, 'fadeIn', 540, 420],
    [next, 'fadeIn', 560, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '规则清楚之后，还要把流程走顺。请看左侧这六张卡片，现在的顺序是打乱的，请你把它们拖成正确顺序：第一步受理申请，确认订单号、问题描述与凭证；第二步核实凭证，看物流签收、照片或质检报告；第三步判定责任，区分质量、物流还是使用不当；第四步给出方案，比如退货、换货、补发或补偿，最好给两个选项；第五步执行处理；第六步回访评价，确认解决并记录结果。排好后点卡片里的「检查」提交，答错可以重试。右边是每一步的卡点和两张翻卡，最后别忘了：出现升级信号要立刻上报。',
    goal: '通过拖拽排序掌握售后六步流程的正确顺序与每一步的关键动作。',
    points: [
      '六步顺序：受理 → 核实 → 定责 → 方案 → 执行 → 回访。',
      '受理先复述；核实三选一（签收、照片、质检报告）；定责后才给方案。',
      '给两个选项比只给一个更容易被接受；执行后一定要回访。',
      '升级信号：明确投诉、安全或食品安全、平台介入、金额较大或群体订单。',
    ],
    question: '为什么“给出方案”必须放在“判定责任”之后？',
    answer: '不同责任对应不同方案：质量问题商家承担，物流破损走理赔，使用不当需要解释与协商；先定责才不会给出错误承诺。',
    operation: '拖动左侧卡片调整顺序，点击卡片内的「检查」提交排序；点击右侧两张翻卡看点评；点击“升级条件”热点查看上报情形。',
    board: '售后六步：受理 → 核实 → 定责 → 方案 → 执行 → 回访；先定责，再承诺。',
    transition: '流程走顺了，再来一关记忆挑战：翻牌记住四个售后高频术语。',
  });
  return p;
}

// ================================================================ 13 闯关 03 · 售后术语翻牌记忆

interface MemPair {
  term: string;
  brief: string;
  meaning: string;
  example: string;
  matchRight: string;
  accent: string;
}

const MEM_PAIRS: MemPair[] = [
  {
    term: '仅退款',
    brief: '不退货 · 直接退款',
    meaning: '不退货直接退款，多用于低价、破损或未收到货。',
    example: '例：9.9 元杯子破损，商家同意仅退款。',
    matchRight: '不退货直接退款',
    accent: C.teal,
  },
  {
    term: '运费险',
    brief: '退货运费有人赔',
    meaning: '退换货产生的运费，由保险按约定赔付。',
    example: '例：无理由退货，运费险赔付首重运费。',
    matchRight: '退货运费保险赔',
    accent: C.goldDeep,
  },
  {
    term: '价保',
    brief: '买贵了 · 退差价',
    meaning: '约定时间内商品降价，可申请退还差价。',
    example: '例：签收 7 日内降价 20 元，申请价保补差。',
    matchRight: '降价可退差价',
    accent: C.coralDeep,
  },
  {
    term: '三包',
    brief: '包修 · 包换 · 包退',
    meaning: '包修、包换、包退的法定或约定售后保障。',
    example: '例：家电 7 日退、15 日换，三包期内维修。',
    matchRight: '包修包换包退',
    accent: C.greenDark,
  },
];

function buildMemoryGamePage(): Page {
  const P = 'ecs13';
  const p = page('ecom-p13', '闯关 03 · 售后术语翻牌记忆', { type: 'gradient', color: '#F0FAF8', color2: '#DDF3EE', angle: 155 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.18 },
  });

  const kicker = pageKicker(`${P}-kicker`, '09 / 售后处理 · MEMORY MATCH');
  const title = pageTitle(`${P}-title`, '闯关 03 · 售后术语翻牌记忆：8 张卡记 4 组');
  const sub = pageSub(`${P}-sub`, '先翻卡记住 4 组售后术语，再在右侧完成配对检测；60 秒倒计时内完成更棒。');
  const badge = pageBadge(P, '13');

  const memoryCards: FlipCardNode[] = [];
  MEM_PAIRS.forEach((pair, pairIndex) => {
    const n = pairIndex + 1;
    const col = (pairIndex * 2) % 4;
    const row = Math.floor((pairIndex * 2) / 4);
    const termCard = flip({
      id: `${P}-flip-term-${n}`,
      name: `术语卡 ${n} · ${pair.term}`,
      x: 90 + col * 292,
      y: 212 + row * 212,
      width: 270,
      height: 200,
      radius: 20,
      titleSize: 21,
      bodySize: 14.5,
      hint: '翻面',
      front: { title: pair.term, body: '术语 · 点击翻面看释义', background: '#FFFFFF', color: C.ink, accent: pair.accent },
      back: { title: `${pair.term} = ?`, body: pair.meaning, background: C.deep, color: C.onDark, accent: C.mint },
      shadow: cardShadow,
    });
    const descCard = flip({
      id: `${P}-flip-desc-${n}`,
      name: `释义卡 ${n} · ${pair.brief}`,
      x: 90 + (col + 1) * 292,
      y: 212 + row * 212,
      width: 270,
      height: 200,
      radius: 20,
      titleSize: 20,
      bodySize: 14.5,
      hint: '翻面',
      front: { title: pair.brief, body: '释义 · 点击翻面看术语', background: '#FFFFFF', color: C.ink, accent: pair.accent },
      back: { title: pair.term, body: pair.example, background: C.deep, color: C.onDark, accent: C.mint },
      shadow: cardShadow,
    });
    [termCard, descCard].forEach((card) => {
      hoverLift(card);
      interact(card, 'click', [act.addVar('ecom_mem_flips', '1'), act.audio(AUDIO_CLICK)]);
      memoryCards.push(card);
    });
  });

  const countdown = timer({
    id: `${P}-timer`,
    name: '60 秒记忆倒计时',
    x: 1250,
    y: 212,
    width: 330,
    height: 120,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.coralDeep, fontSize: 38, radius: 22 },
    shadow: cardShadow,
  });
  const timerHint = t({
    id: `${P}-timer-hint`,
    name: '计时器说明',
    x: 1250,
    y: 338,
    width: 330,
    height: 28,
    text: '60 秒记忆倒计时 · 点击开始',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const memoryMatch = matching({
    id: `${P}-match`,
    name: '售后术语配对检测',
    x: 1250,
    y: 376,
    width: 580,
    height: 474,
    prompt: '把售后术语与释义配对',
    leftTitle: '术语',
    rightTitle: '释义',
    pairs: MEM_PAIRS.map((pair, index) => ({ id: `${P}-pair-${index + 1}`, left: pair.term, right: pair.matchRight })),
    shuffleRight: true,
    mode: 'click',
    variableName: 'ecom_match_memory',
    explanation: '仅退款：不退货直接退款；运费险：退货运费由保险按约定赔付；价保：约定时间内降价可退差价；三包：包修、包换、包退。',
    correctText: '客诉配对全对！售后术语记牢了。',
    wrongText: '有配对不正确，再翻一次左侧词卡记一记。',
    style: {
      promptColor: C.ink,
      textColor: C.body,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.mintSoft,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.teal,
      fontSize: 19,
      radius: 16,
    },
    shadow: cardShadow,
  });

  const memoryCard = group(
    [
      cardBg(`${P}-memo-bg`, 1140, 190, { radius: 24 }),
      icon({
        id: `${P}-memo-icon`,
        name: '巧记图标',
        x: 22,
        y: 16,
        width: 42,
        height: 42,
        icon: 'lightbulb',
        color: C.goldDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.goldPale },
        radius: 12,
      }),
      t({
        id: `${P}-memo-title`,
        name: '巧记标题',
        x: 74,
        y: 14,
        width: 340,
        height: 42,
        text: '巧记 · 术语速记',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-memo-count`,
        name: '翻卡计数动态文本',
        x: 500,
        y: 18,
        width: 616,
        height: 34,
        text: '已翻看 {{ecom_mem_flips}} 次 · 先记后配',
        style: { fontSize: 16.5, fontWeight: 600, color: C.tealDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      chipText({ id: `${P}-memo-chip-1`, name: '巧记 1', text: '仅退款 = 不退货、钱先到', x: 24, y: 72, width: 262, height: 48, bg: C.mintSoft, color: C.deep, fontSize: 17, fontWeight: 600 }),
      chipText({ id: `${P}-memo-chip-2`, name: '巧记 2', text: '运费险 = 退货运费有人赔', x: 300, y: 72, width: 262, height: 48, bg: C.goldPale, color: C.goldInk, fontSize: 17, fontWeight: 600 }),
      chipText({ id: `${P}-memo-chip-3`, name: '巧记 3', text: '价保 = 买贵了退差价', x: 576, y: 72, width: 262, height: 48, bg: C.coralPale, color: C.coralDeep, fontSize: 17, fontWeight: 600 }),
      chipText({ id: `${P}-memo-chip-4`, name: '巧记 4', text: '三包 = 包修 / 包换 / 包退', x: 852, y: 72, width: 262, height: 48, bg: C.greenPale, color: C.greenDark, fontSize: 17, fontWeight: 600 }),
      t({
        id: `${P}-memo-tip`,
        name: '记忆法补充',
        x: 26,
        y: 132,
        width: 1088,
        height: 40,
        text: '记忆法：把“术语—释义—场景”三句话串起来记，比单背名词更牢。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-memo`, name: '术语巧记卡片', x: 90, y: 644, width: 1140, height: 190 },
  );

  const resetBtn = chipBtn({
    id: `${P}-reset`,
    label: '重新开始',
    x: 90,
    y: 850,
    width: 220,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const hint = t({
    id: `${P}-hint`,
    name: '操作提示',
    x: 330,
    y: 850,
    width: 940,
    height: 54,
    text: '点击翻卡记忆正反面，再在右侧完成 4 组配对；按 R 键也可重置本页。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    ...memoryCards,
    countdown,
    timerHint,
    memoryMatch,
    memoryCard,
    resetBtn,
    hint,
    prev,
    next,
    footer,
  );

  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_match_memory', ''),
    act.setVar('ecom_mem_flips', '0'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [act.setVar('ecom_match_memory', ''), act.setVar('ecom_mem_flips', '0')]);
  interact(p, 'keyDown', [act.setVar('ecom_match_memory', ''), act.setVar('ecom_mem_flips', '0'), act.resetPage()], { key: 'r' });
  clickPop(resetBtn);
  hoverLift(memoryCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [memoryCards[0], 'riseIn', 200, 460],
    [memoryCards[1], 'riseIn', 240, 460],
    [memoryCards[2], 'riseIn', 280, 460],
    [memoryCards[3], 'riseIn', 320, 460],
    [memoryCards[4], 'riseIn', 360, 460],
    [memoryCards[5], 'riseIn', 400, 460],
    [memoryCards[6], 'riseIn', 440, 460],
    [memoryCards[7], 'riseIn', 480, 460],
    [countdown, 'slideInRight', 240, 500],
    [timerHint, 'fadeIn', 280, 400],
    [memoryMatch, 'slideInRight', 320, 560],
    [memoryCard, 'riseIn', 380, 520],
    [resetBtn, 'zoomIn', 440, 440],
    [hint, 'fadeIn', 470, 400],
    [prev, 'fadeIn', 540, 420],
    [next, 'fadeIn', 560, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 03 是“售后术语翻牌记忆”。左边 8 张卡片对应 4 组术语：仅退款、运费险、价保、三包。点击卡片可翻面：术语卡背面是释义，释义卡背面是例句，每翻一次，右上角的“已翻看次数”就会加 1。建议先点右上角计时器开始 60 秒记忆，用“术语—释义—场景”三句话串起来记。随后完成右侧配对检测：把“仅退款”配“不退货直接退款”、“运费险”配“退货运费保险赔”、“价保”配“降价可退差价”、“三包”配“包修包换包退”。全部正确会显示成功提示；需要重来时点「重新开始」或按 R 键。',
    goal: '借助翻牌记忆与连线配对，掌握仅退款、运费险、价保、三包四个售后高频术语的含义与使用场景。',
    points: [
      '仅退款：不退货直接退款，多用于低价、破损或未收到货。',
      '运费险：退换货产生的运费由保险按约定赔付。',
      '价保：约定时间内商品降价可申请退还差价。',
      '三包：包修、包换、包退；家电常见 7 日退、15 日换。',
    ],
    question: '“仅退款”和“退货退款”最大的区别是什么？各自适合什么场景？',
    answer: '仅退款不需要寄回商品，适合低价、破损、未收到货等场景；退货退款需要寄回商品并验收，适合高价值、可二次销售的商品。',
    operation: '点击 8 张翻卡查看正反面并累计翻看次数；点计时器开始 60 秒倒计时；在右侧完成 4 组配对；点「重新开始」或按 R 重置本页。',
    board: '仅退款 = 不退货直接退；运费险 = 退货运费保险赔；价保 = 降价退差价；三包 = 包修包换包退。',
    transition: '术语记牢了，下一章进入更有挑战的投诉与升级：先学会分级响应。',
  });
  return p;
}

// ================================================================ 15 客诉分级与响应时效

function buildTierPage(): Page {
  const P = 'ecs15';
  const p = page('ecom-p15', '客诉分级与响应时效', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上珊瑚光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.coral, opacity: 0.1 },
  });

  const kicker = pageKicker(`${P}-kicker`, '10 / 投诉与升级 · TRIAGE');
  const title = pageTitle(`${P}-title`, '客诉分级：L1 到 L4，谁来接、多久回');
  const sub = pageSub(`${P}-sub`, '按影响范围与风险分级，匹配响应时限与处理人；越级上报不是推责，而是止损。');
  const badge = pageBadge(P, '15');

  const tierTable = table({
    id: `${P}-table`,
    name: '客诉分级与响应时效表',
    x: 90,
    y: 212,
    width: 1080,
    height: 350,
    columns: ['等级', '典型场景', '首次响应', '处理人 / 时限'],
    rows: [
      ['L1 · 一般咨询', '咨询规则、查物流、改地址', '30 秒内应答 · 30 分钟内答复', '一线客服 · 当班闭环'],
      ['L2 · 明显不满', '商品质量问题、漏发错发、延迟发货', '2 小时内回应', '主管介入 · 24 小时内方案'],
      ['L3 · 升级投诉', '要求赔偿、平台介入、疑似欺诈', '30 分钟内响应', '客服主管 + 售后 · 48 小时内结案'],
      ['L4 · 重大风险', '人身安全、食品安全、群体投诉、舆情', '立即响应并上报', '负责人 + 法务 / 公关 · 24 小时专项'],
    ],
    columnWeights: [0.95, 2.05, 1.65, 1.85],
    style: {
      headerBg: C.deep,
      headerColor: C.onDark,
      rowBg: '#FFFFFF',
      altRowBg: '#F3FBFA',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.body,
      fontSize: 15.5,
      headerFontSize: 16.5,
      paddingX: 12,
      rowHeight: 76,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const firstResponseChart = chart({
    id: `${P}-chart`,
    name: '各渠道平均首响时长条形图',
    x: 90,
    y: 586,
    width: 1080,
    height: 334,
    chartType: 'hbar',
    title: '各渠道平均首响时长（秒 · 示例数据）',
    categories: ['在线客服', '电话', '工单', '社媒私信'],
    series: [{ name: '首响', values: [26, 19, 88, 132], color: C.teal }],
    options: {
      ...lightChartBase,
      showLegend: false,
      yMin: 0,
      yMax: 160,
      valueSuffix: ' 秒',
      palette: [C.teal, C.tealBright],
      titleSize: 22,
      fontSize: 16,
      padding: 20,
      barRadius: 8,
    },
  });

  const triageCard = group(
    [
      cardBg(`${P}-triage-bg`, 620, 336, { radius: 24 }),
      icon({
        id: `${P}-triage-icon`,
        name: '分级三看图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'flag',
        color: C.coralDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.coralPale },
        radius: 12,
      }),
      t({
        id: `${P}-triage-title`,
        name: '分级三看标题',
        x: 80,
        y: 18,
        width: 430,
        height: 44,
        text: '分级三看：影响 · 风险 · 诉求',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-triage-t1`,
        name: '分级三看 1',
        x: 28,
        y: 84,
        width: 500,
        height: 56,
        text: '看影响：一个人不满，还是一群人受影响？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-triage-t2`,
        name: '分级三看 2',
        x: 28,
        y: 148,
        width: 500,
        height: 56,
        text: '看风险：是否涉及安全、健康、资金？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-triage-t3`,
        name: '分级三看 3',
        x: 28,
        y: 212,
        width: 500,
        height: 60,
        text: '看诉求：要解释、要补偿，还是要投诉 / 曝光？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-triage`, name: '分级三看卡片', x: 1210, y: 212, width: 620, height: 336 },
  );

  const hsEscalate = hotspot({
    id: `${P}-hs-escalate`,
    name: '热点 · 越级上报',
    x: 1764,
    y: 226,
    width: 48,
    height: 48,
    label: '越级上报',
    tip: '越级上报不丢人：L3 / L4 先上报再处理，避免个人承诺超出权限；上报时带上订单号、客户原话、已做动作与诉求。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsEscalate, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const countdown = timer({
    id: `${P}-timer`,
    name: '30 秒首响演练计时器',
    x: 1210,
    y: 572,
    width: 320,
    height: 130,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '超时！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.coralDeep, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  const timerLabel = t({
    id: `${P}-timer-label`,
    name: '首响演练标注',
    x: 1548,
    y: 572,
    width: 282,
    height: 32,
    text: '首响演练 · 30 秒',
    style: { fontSize: 18, fontWeight: 700, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });
  const timerNote = t({
    id: `${P}-timer-note`,
    name: '首响演练说明',
    x: 1548,
    y: 610,
    width: 282,
    height: 104,
    text: '先回一句“我在”，再查资料；别让客户等成“已读不回”。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const mnemonicA = chipText({
    id: `${P}-mnemonic-a`,
    name: '分级响应口诀',
    text: '口诀：L1 当班闭环 · L2 主管介入 · L3 48 小时内结案 · L4 立即上报。',
    x: 1210,
    y: 740,
    width: 620,
    height: 64,
    bg: C.mintSoft,
    color: C.deep,
    fontSize: 18,
    fontWeight: 600,
    align: 'left',
    radius: 20,
    padding: 18,
  });
  const mnemonicB = chipText({
    id: `${P}-mnemonic-b`,
    name: '响应时钟提醒',
    text: '提醒：时钟从客户发出消息开始算，不是从你“看到”开始算。',
    x: 1210,
    y: 818,
    width: 620,
    height: 64,
    bg: C.goldPale,
    color: C.goldInk,
    fontSize: 18,
    fontWeight: 600,
    align: 'left',
    radius: 20,
    padding: 18,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    tierTable,
    firstResponseChart,
    triageCard,
    hsEscalate,
    countdown,
    timerLabel,
    timerNote,
    mnemonicA,
    mnemonicB,
    prev,
    next,
    footer,
  );

  interact(hsEscalate, 'click', [act.play(hsEscalate.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  hoverLift(triageCard);
  hoverLift(tierTable);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [tierTable, 'riseIn', 200, 600],
    [firstResponseChart, 'riseIn', 260, 600],
    [triageCard, 'slideInRight', 320, 560],
    [hsEscalate, 'zoomIn', 380, 400],
    [countdown, 'riseIn', 400, 500],
    [timerLabel, 'fadeIn', 430, 400],
    [timerNote, 'fadeIn', 450, 420],
    [mnemonicA, 'fadeIn', 480, 420],
    [mnemonicB, 'fadeIn', 510, 420],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '投诉不是“麻烦”，而是客户还愿意给你一次修复信任的机会。处理投诉第一步是定级，看这张表：L1 一般咨询，当班客服 30 秒内应答、30 分钟内答复、当班闭环；L2 明显不满，比如质量问题、漏发错发，2 小时内回应，主管介入 24 小时内给方案；L3 升级投诉，要求赔偿或平台介入，30 分钟内响应，客服主管加售后 48 小时内结案；L4 重大风险，涉及人身安全、食品安全、群体投诉或舆情，立即响应并上报，负责人加法务公关 24 小时专项处理。下面这张条形图告诉我们：在线客服和电话首响快，工单和社媒私信明显慢，别让客户在慢渠道里等成“已读不回”。右侧可以点“越级上报”热点，也可以点计时器体验 30 秒首响的压力。',
    goal: '掌握客诉 L1–L4 分级标准与响应时效，知道何时该上报、谁负责、多久回应。',
    points: [
      'L1 一般咨询：30 秒内应答、30 分钟内答复、当班闭环。',
      'L2 明显不满：2 小时内回应，主管介入 24 小时内给方案。',
      'L3 升级投诉：30 分钟内响应，主管 + 售后 48 小时内结案。',
      'L4 重大风险：立即响应并上报，负责人 + 法务 / 公关专项处理。',
      '分级三看：看影响、看风险、看诉求；时钟从客户发消息开始算。',
    ],
    question: '客户在社媒私信里说“我要曝光你们”，属于哪一级？你第一步做什么？',
    answer: '至少按 L3 处理，涉及舆情风险时按 L4 立即上报：先回应客户表示正在处理，同时同步主管并记录证据与诉求。',
    operation: '点击“越级上报”热点查看上报要点；点击计时器开始 30 秒首响演练；可阅读条形图比较各渠道首响时长。',
    board: '客诉分级：L1 当班、L2 主管 2 小时、L3 主管 + 售后 48 小时、L4 立即上报；越级上报是止损。',
    transition: '定级、定时、定人有了，接下来进入两幕投诉现场，亲手做一次决策。',
  });
  return p;
}

// ================================================================ 16 闯关 04 · 投诉现场两幕决策

function buildCaseBranchPage(): Page {
  const P = 'ecs16';
  const p = page('ecom-p16', '闯关 04 · 投诉现场两幕决策', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 520,
    width: 680,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '右上珊瑚光晕',
    x: 1260,
    y: 0,
    width: 620,
    height: 480,
    fill: { type: 'solid', color: C.coral, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, '11 / 闯关 04 · COMPLAINT SCENE', C.goldBright);
  const title = pageTitle(`${P}-title`, '闯关 04 · 投诉现场两幕决策：先接情绪，再定责任', C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, '每一幕选择一种处理方式，右侧即时给出点评；两幕都选对，才算过关。', C.onDarkSoft);
  const badge = pageBadge(P, '16', true);

  const stage1 = group(
    [
      cardBg(`${P}-s1-bg`, 1080, 252, { fill: C.darkCard, stroke: C.darkLine, radius: 26, shadow: darkShadow }),
      icon({
        id: `${P}-s1-icon`,
        name: '第 1 幕图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'message',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 13,
      }),
      t({
        id: `${P}-s1-tag`,
        name: '第 1 幕标注',
        x: 84,
        y: 22,
        width: 600,
        height: 34,
        text: '第 1 幕 · 签收争议',
        style: { fontSize: 18, fontWeight: 700, color: C.goldBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-s1-title`,
        name: '第 1 幕情景',
        x: 28,
        y: 68,
        width: 1024,
        height: 54,
        text: '客户：“物流显示已签收，但我根本没收到货！”',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-s1-desc`,
        name: '第 1 幕说明',
        x: 28,
        y: 130,
        width: 1024,
        height: 84,
        text: '客户情绪激动，要求立刻退款并投诉。你第一句话说什么？请在下方选择你的处理方式。',
        style: { fontSize: 18.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `${P}-s1`, name: '第 1 幕情景卡', x: 90, y: 212, width: 1080, height: 252 },
  );

  const stage2 = group(
    [
      cardBg(`${P}-s2-bg`, 1080, 252, { fill: C.darkCard, stroke: C.darkLine, radius: 26, shadow: darkShadow }),
      icon({
        id: `${P}-s2-icon`,
        name: '第 2 幕图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'tag',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 13,
      }),
      t({
        id: `${P}-s2-tag`,
        name: '第 2 幕标注',
        x: 84,
        y: 22,
        width: 600,
        height: 34,
        text: '第 2 幕 · 拆封退货',
        style: { fontSize: 18, fontWeight: 700, color: C.goldBright, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-s2-title`,
        name: '第 2 幕情景',
        x: 28,
        y: 68,
        width: 1024,
        height: 54,
        text: '客户：“我就拆开看了一眼，凭什么不给我退？”',
        style: { fontSize: 28, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-s2-desc`,
        name: '第 2 幕说明',
        x: 28,
        y: 130,
        width: 1024,
        height: 84,
        text: '商品属于 7 天无理由范围，客户已拆封但未使用。你怎么回应？请在下方选择你的处理方式。',
        style: { fontSize: 18.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.6, wrap: true },
      }),
    ],
    { id: `${P}-s2`, name: '第 2 幕情景卡（初始隐藏）', x: 90, y: 212, width: 1080, height: 252, visible: false },
  );

  const s1Choices = [
    { key: 'a', label: 'A · “系统显示已签收，您先联系快递员确认一下。”', correct: false },
    { key: 'b', label: 'B · “非常抱歉！我先核实签收信息，同时向快递发起核查，24 小时内给您结果。”', correct: true },
    { key: 'c', label: 'C · “签收就代表您收到了，我们这边没办法处理。”', correct: false },
  ];
  const s2Choices = [
    { key: 'a', label: 'A · “拆封了就影响二次销售，不能退。”', correct: false },
    { key: 'b', label: 'B · “我先确认商品是否完好、配件是否齐全，符合条件就按无理由受理。”', correct: true },
    { key: 'c', label: 'C · “不用检查了，直接同意退货。”', correct: false },
  ];
  const s1Buttons: ButtonNode[] = s1Choices.map((choice, index) => {
    const node = chipBtn({
      id: `${P}-s1-${choice.key}`,
      name: `第 1 幕选项 ${choice.key.toUpperCase()}`,
      label: choice.label,
      x: 90,
      y: 486 + index * 88,
      width: 1080,
      height: 76,
      tone: 'dark',
      fontSize: 19,
      radius: 20,
    });
    clickPop(node);
    return node;
  });
  const s2Buttons: ButtonNode[] = s2Choices.map((choice, index) => {
    const node = chipBtn({
      id: `${P}-s2-${choice.key}`,
      name: `第 2 幕选项 ${choice.key.toUpperCase()}（初始隐藏）`,
      label: choice.label,
      x: 90,
      y: 486 + index * 88,
      width: 1080,
      height: 76,
      tone: 'dark',
      fontSize: 19,
      radius: 20,
    });
    node.visible = false;
    clickPop(node);
    return node;
  });

  const keyCard = group(
    [
      cardBg(`${P}-key-bg`, 1080, 150, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-key-icon`,
        name: '决策要点图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'lightbulb',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-key-title`,
        name: '决策要点标题',
        x: 78,
        y: 16,
        width: 480,
        height: 42,
        text: '决策要点',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-key-text`,
        name: '决策要点正文',
        x: 26,
        y: 68,
        width: 1028,
        height: 68,
        text: '① 先接情绪（致歉 ≠ 认错定责）　② 再核实事实（签收方式、商品状态）　③ 给方案与时限　④ 按规则定责，不承诺规则外结果。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-key`, name: '决策要点卡片', x: 90, y: 758, width: 1080, height: 150 },
  );

  const feedbackText =
    "{{ecom_case_stage == '1' ? (ecom_case_pick == 'B' ? '✔ 正确：先共情致歉，再核实签收信息并发起物流核查，给出 24 小时时限——接住情绪 + 主动动作。' : ecom_case_pick == 'A' ? '✘ 推给快递会让客户觉得被踢皮球；应先承接诉求，再同步核查。' : ecom_case_pick == 'C' ? '✘ 签收争议必须核实（本人签收 / 代收 / 驿站），不能一句话定性。' : '请选择第 1 幕的处理方式，右侧会即时给出点评。') : (ecom_case_pick == 'B' ? '✔ 正确：拆封查验不等于不完好；先验收商品与配件，再按规则受理或协商。' : ecom_case_pick == 'A' ? '✘ 一刀切拒绝不符合规则：合理查验不影响商品完好。' : ecom_case_pick == 'C' ? '✘ 不验货就同意，可能造成二次销售损失，也容易引发后续纠纷。' : '请选择第 2 幕的处理方式，右侧会即时给出点评。')}}";
  const feedbackCard = group(
    [
      cardBg(`${P}-fb-bg`, 620, 360, { fill: C.darkCard, stroke: C.darkLine, radius: 26, shadow: darkShadow }),
      icon({
        id: `${P}-fb-icon`,
        name: '现场点评图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'message',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-fb-title`,
        name: '现场点评标题',
        x: 80,
        y: 18,
        width: 400,
        height: 44,
        text: '现场点评',
        style: { fontSize: 23, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-fb-text`,
        name: '现场点评动态文本',
        x: 28,
        y: 80,
        width: 564,
        height: 200,
        text: feedbackText,
        style: { fontSize: 19.5, fontWeight: 500, color: C.onDark, lineHeight: 1.68, wrap: true },
      }),
      t({
        id: `${P}-fb-score`,
        name: '两幕得分动态文本',
        x: 28,
        y: 292,
        width: 564,
        height: 50,
        text: "第 1 幕：{{ecom_case_s1 == '1' ? '✔ 正确' : '—'}}　　第 2 幕：{{ecom_case_s2 == '1' ? '✔ 正确' : '—'}}",
        style: { fontSize: 20, fontWeight: 700, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: `${P}-feedback`, name: '现场点评卡片', x: 1210, y: 212, width: 620, height: 360 },
  );

  const nextStageBtn = chipBtn({
    id: `${P}-next-stage`,
    label: '进入第 2 幕',
    x: 1210,
    y: 590,
    width: 300,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'mint',
    fontSize: 20,
  });
  const judgeBtn = chipBtn({
    id: `${P}-judge`,
    label: '查看综合判定',
    x: 1210,
    y: 590,
    width: 300,
    height: 56,
    icon: 'check',
    tone: 'gold',
    fontSize: 20,
  });
  judgeBtn.visible = false;
  const restartBtn = chipBtn({
    id: `${P}-restart`,
    label: '重新挑战',
    x: 1540,
    y: 590,
    width: 290,
    height: 56,
    icon: 'refresh',
    tone: 'dark',
    fontSize: 20,
  });

  const okBanner = banner({
    id: `${P}-ok`,
    name: '两幕全对横幅（初始隐藏）',
    x: 1210,
    y: 666,
    width: 620,
    height: 96,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'check',
    iconColor: C.green,
    text: '两幕都选对，投诉现场处置合格！',
    textColor: C.greenDark,
    fontSize: 20,
  });
  const retryBanner = banner({
    id: `${P}-retry`,
    name: '待改进横幅（初始隐藏）',
    x: 1210,
    y: 666,
    width: 620,
    height: 96,
    bg: C.goldPale,
    border: C.goldLine,
    icon: 'warning',
    iconColor: C.goldDeep,
    text: '还有一幕没选对，回看右侧点评再挑战。',
    textColor: C.goldInk,
    fontSize: 20,
  });

  const noteChip = chipText({
    id: `${P}-note`,
    name: '处理提示',
    text: '提示：致歉不等于认错定责；先给出“我在处理”的动作，再核实事实。',
    x: 1210,
    y: 790,
    width: 620,
    height: 60,
    bg: '#0F3645',
    color: C.onDarkSoft,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 20,
    padding: 16,
  });

  const spark = effect({
    id: `${P}-spark`,
    name: '选对星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.goldBright, C.mint, C.onDark, C.coralBright],
    count: 30,
    speed: 1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: `${P}-confetti`,
    name: '两幕全对彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    stage1,
    stage2,
    ...s1Buttons,
    ...s2Buttons,
    keyCard,
    feedbackCard,
    nextStageBtn,
    judgeBtn,
    restartBtn,
    okBanner,
    retryBanner,
    noteChip,
    spark,
    confetti,
    prev,
    next,
    footer,
  );

  // 第 1 幕选项：写入 pick 与 s1
  s1Buttons.forEach((node, index) => {
    const choice = s1Choices[index];
    const actions: Action[] = [
      act.setVar('ecom_case_pick', choice.key.toUpperCase()),
      act.setVar('ecom_case_s1', choice.correct ? '1' : '0'),
    ];
    if (choice.correct) {
      actions.push(act.show(`${P}-spark`, 'none'), act.audio(AUDIO_SUCCESS));
    } else {
      actions.push(act.audio(AUDIO_ALERT));
    }
    interact(node, 'click', actions);
  });
  // 第 2 幕选项：写入 pick 与 s2
  s2Buttons.forEach((node, index) => {
    const choice = s2Choices[index];
    const actions: Action[] = [
      act.setVar('ecom_case_pick', choice.key.toUpperCase()),
      act.setVar('ecom_case_s2', choice.correct ? '1' : '0'),
    ];
    if (choice.correct) {
      actions.push(act.show(`${P}-spark`, 'none'), act.audio(AUDIO_SUCCESS));
    } else {
      actions.push(act.audio(AUDIO_ALERT));
    }
    interact(node, 'click', actions);
  });

  interact(nextStageBtn, 'click', [
    act.audio(AUDIO_CLICK),
    act.setVar('ecom_case_stage', '2'),
    act.setVar('ecom_case_pick', ''),
    act.hide(`${P}-s1`, 'fade'),
    ...s1Buttons.map((node) => act.hide(node.id, 'fade')),
    act.hide(nextStageBtn.id, 'fade'),
    act.show(`${P}-s2`, 'rise'),
    ...s2Buttons.map((node) => act.show(node.id, 'rise')),
    act.show(judgeBtn.id, 'rise'),
  ]);

  interact(judgeBtn, 'click', [
    act.audio(AUDIO_CLICK),
    act.hide(`${P}-ok`, 'fade'),
    act.hide(`${P}-retry`, 'fade'),
    act.hide(`${P}-confetti`, 'none'),
    act.branch(
      when('ecom_case_s1', 'eq', '1'),
      [
        act.branch(
          when('ecom_case_s2', 'eq', '1'),
          [act.show(`${P}-ok`, 'pop'), act.show(`${P}-confetti`, 'none'), act.audio(AUDIO_SUCCESS)],
          [act.show(`${P}-retry`, 'pop'), act.audio(AUDIO_ALERT)],
        ),
      ],
      [act.show(`${P}-retry`, 'pop'), act.audio(AUDIO_ALERT)],
    ),
  ]);

  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_case_stage', '1'),
    act.setVar('ecom_case_pick', ''),
    act.setVar('ecom_case_s1', '0'),
    act.setVar('ecom_case_s2', '0'),
    act.hide(`${P}-ok`, 'fade'),
    act.hide(`${P}-retry`, 'fade'),
    act.hide(`${P}-confetti`, 'none'),
    act.hide(`${P}-spark`, 'none'),
    act.resetPage(),
  ]);

  interact(p, 'pageEnter', [
    act.setVar('ecom_case_stage', '1'),
    act.setVar('ecom_case_pick', ''),
    act.setVar('ecom_case_s1', '0'),
    act.setVar('ecom_case_s2', '0'),
    act.hide(`${P}-ok`, 'none'),
    act.hide(`${P}-retry`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
    act.hide(`${P}-spark`, 'none'),
  ]);

  clickPop(nextStageBtn);
  clickPop(judgeBtn);
  clickPop(restartBtn);
  hoverLift(keyCard);
  hoverLift(feedbackCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [stage1, 'riseIn', 200, 560],
    [s1Buttons[0], 'slideInLeft', 280, 480],
    [s1Buttons[1], 'slideInLeft', 320, 480],
    [s1Buttons[2], 'slideInLeft', 360, 480],
    [feedbackCard, 'slideInRight', 300, 560],
    [nextStageBtn, 'zoomIn', 430, 460],
    [restartBtn, 'zoomIn', 470, 460],
    [keyCard, 'riseIn', 510, 520],
    [noteChip, 'fadeIn', 540, 420],
    [prev, 'fadeIn', 580, 420],
    [next, 'fadeIn', 600, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '欢迎来到闯关 04「投诉现场两幕决策」。第 1 幕：客户说“物流显示已签收，但我根本没收到货”，情绪激动。三个选项：A 推给快递、B 先致歉并核实签收信息、同时发起物流核查并给 24 小时时限、C 一句话定性“签收就是你的”。请选择，选完右侧“现场点评”会即时给反馈；选 B 会亮起星光。接着点“进入第 2 幕”：客户说“我就拆开看了一眼，凭什么不给我退”。正确做法是 B：先确认商品是否完好、配件是否齐全，符合条件就按无理由受理。两幕都选完后点“查看综合判定”：两幕都对会弹出绿色横幅并撒彩带；需要重来就点“重新挑战”。',
    goal: '在两幕真实投诉情景中练习“先接情绪、再核事实、给方案与时限”的决策顺序，并识别常见错误回应。',
    points: [
      '第 1 幕签收争议：正确做法是共情致歉 + 核实签收信息 + 发起物流核查 + 24 小时时限。',
      '第 2 幕拆封退货：拆封查验不等于不完好，先验收商品与配件，再按规则受理或协商。',
      '常见错误：推给快递、一句话定性、一刀切拒绝、不验货就同意。',
      '动态点评与得分由 ecom_case_stage / ecom_case_pick / ecom_case_s1 / ecom_case_s2 驱动。',
    ],
    question: '“致歉”和“认错定责”有什么区别？为什么客服要先致歉？',
    answer: '致歉是对客户糟糕体验的共情，不等于承认责任；先致歉能降低对抗情绪，之后再依据事实与规则定责，双方更容易达成一致。',
    operation: '第 1 幕点击 A / B / C 之一查看右侧动态点评；点击「进入第 2 幕」切换场景；选完第 2 幕后点「查看综合判定」；点「重新挑战」重置全部变量并重置本页。',
    board: '投诉处置：先接情绪（致歉≠定责）→ 再核实事实 → 给方案与时限 → 按规则定责。',
    transition: '情景决策练完了，再来一轮抢答：90 秒内判断三道平台规则题。',
  });
  return p;
}

// ================================================================ 17 闯关 05 · 平台规则快问快答

function buildBlitzGamePage(): Page {
  const P = 'ecs17';
  const p = page('ecom-p17', '闯关 05 · 平台规则快问快答', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '12 / 闯关 05 · RAPID FIRE');
  const title = pageTitle(`${P}-title`, '闯关 05 · 平台规则快问快答：3 题限时判断');
  const sub = pageSub(`${P}-sub`, '90 秒内完成三道规则判断题：应受理还是不受理？每题答对 +1 分。');
  const badge = pageBadge(P, '17');

  const answerText =
    "{{ecom_blitz_round == '1' ? '第 1 题：顾客签收 T 恤后仅试穿、未洗涤、吊牌完好，第 3 天申请 7 天无理由退货——应受理吗？' : ecom_blitz_round == '2' ? '第 2 题：顾客定制了刻字水杯，收货后要求 7 天无理由退货——应受理吗？' : ecom_blitz_round == '3' ? '第 3 题：顾客购买在线下载的软件激活码并已使用，要求 7 天无理由退货——应受理吗？' : '三轮答题结束！点击「重新挑战」再来一轮，或查看你的得分。'}}";
  const scoreText =
    "{{ecom_blitz_round == '4' ? '三轮结束：答对 ' + ecom_blitz_score + ' / 3 题' : '第 ' + ecom_blitz_round + ' / 3 题 · 已答对 ' + ecom_blitz_score + ' 题'}}";
  const questionCard = group(
    [
      cardBg(`${P}-q-bg`, 1080, 320, { radius: 26 }),
      icon({
        id: `${P}-q-icon`,
        name: '题目图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'help',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-q-tag`,
        name: '题目标签',
        x: 82,
        y: 22,
        width: 560,
        height: 34,
        text: '平台规则 · PLATFORM RULES',
        style: { fontSize: 17, fontWeight: 700, color: C.tealDeep, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: `${P}-q-text`,
        name: '快问快答动态题目',
        x: 26,
        y: 74,
        width: 1028,
        height: 150,
        text: answerText,
        style: { fontSize: 28, fontWeight: 700, color: C.ink, lineHeight: 1.5, wrap: true, valign: 'middle' },
      }),
      t({
        id: `${P}-q-score`,
        name: '答题进度动态文本',
        x: 26,
        y: 236,
        width: 1028,
        height: 62,
        text: scoreText,
        background: { type: 'solid', color: C.mintSoft, opacity: 1 },
        padding: 10,
        radius: 16,
        style: { fontSize: 21, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
    ],
    { id: `${P}-q-card`, name: '快问快答题目卡', x: 90, y: 212, width: 1080, height: 320 },
  );

  const btnYes = chipBtn({
    id: `${P}-yes`,
    label: '应受理',
    x: 90,
    y: 552,
    width: 520,
    height: 96,
    icon: 'check',
    iconPosition: 'left',
    tone: 'mint',
    fontSize: 28,
    radius: 24,
    hoverEffect: 'scale',
  });
  const btnNo = chipBtn({
    id: `${P}-no`,
    label: '不受理',
    x: 650,
    y: 552,
    width: 520,
    height: 96,
    icon: 'close',
    iconPosition: 'left',
    tone: 'plain',
    fontSize: 28,
    radius: 24,
    hoverEffect: 'scale',
  });

  const feedbackCard = group(
    [
      cardBg(`${P}-fb-bg`, 1080, 144, { fill: C.mintPale, stroke: C.mintLine, radius: 24 }),
      t({
        id: `${P}-fb-state`,
        name: '答题状态动态文本',
        x: 26,
        y: 12,
        width: 1028,
        height: 46,
        text: "{{ecom_blitz_state == 'correct' ? '✔ 判断正确！' : ecom_blitz_state == 'wrong' ? '✘ 判断有误，看看右侧解析。' : '请选择「应受理」或「不受理」。'}}",
        style: { fontSize: 24, fontWeight: 800, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-fb-expl`,
        name: '逐题解析动态文本',
        x: 26,
        y: 62,
        width: 1028,
        height: 72,
        text: "{{ecom_blitz_round == '1' ? '解析：仅试穿、吊牌完好、签收次日起 7 日内，属于七日无理由退货范围，应受理。' : ecom_blitz_round == '2' ? '解析：消费者定作的商品不适用七日无理由退货，下单前应明确告知。' : ecom_blitz_round == '3' ? '解析：在线下载的数字化商品不适用七日无理由退货。' : '本轮已结束，可点击「重新挑战」再来一次。'}}",
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-feedback`, name: '答题反馈卡', x: 90, y: 666, width: 1080, height: 144 },
  );

  const countdown = timer({
    id: `${P}-timer`,
    name: '90 秒快问快答倒计时',
    x: 1250,
    y: 212,
    width: 340,
    height: 130,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.ink, bg: '#FFFFFF', borderColor: C.rule, accent: C.coralDeep, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  const timerNote = t({
    id: `${P}-timer-note`,
    name: '计时器说明',
    x: 1250,
    y: 350,
    width: 340,
    height: 30,
    text: '90 秒限时 · 点击计时器开始',
    style: { fontSize: 16.5, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const ruleCard = group(
    [
      cardBg(`${P}-rule-bg`, 580, 300, { radius: 24 }),
      icon({
        id: `${P}-rule-icon`,
        name: '规则速查图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'shield',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-rule-title`,
        name: '规则速查标题',
        x: 78,
        y: 16,
        width: 430,
        height: 44,
        text: '不适用七日无理由的四类商品',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-rule-t1`,
        name: '规则速查 1',
        x: 26,
        y: 78,
        width: 470,
        height: 34,
        text: '① 消费者定作的；　② 鲜活易腐的；',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.5 },
      }),
      t({
        id: `${P}-rule-t2`,
        name: '规则速查 2',
        x: 26,
        y: 120,
        width: 470,
        height: 58,
        text: '③ 在线下载或拆封的音像制品、计算机软件等数字化商品；',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: `${P}-rule-t3`,
        name: '规则速查 3',
        x: 26,
        y: 186,
        width: 470,
        height: 58,
        text: '④ 交付的报纸、期刊；以及购买时确认不宜退货的商品。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: `${P}-rule-note`,
        name: '规则速查补充',
        x: 26,
        y: 250,
        width: 470,
        height: 36,
        text: '拆封查验不等于不完好：合理调试一般不影响。',
        style: { fontSize: 16, fontWeight: 600, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-rule`, name: '规则速查卡片', x: 1250, y: 400, width: 580, height: 300 },
  );

  const hsBreakSeal = hotspot({
    id: `${P}-hs-seal`,
    name: '热点 · 拆封影响吗',
    x: 1764,
    y: 414,
    width: 48,
    height: 48,
    label: '拆封影响吗',
    tip: '拆封查验不等于商品不完好：为确认品质、功能而合理调试、打开包装，一般不影响无理由退货；但影响二次销售（洗涤、激活、损坏）则可能不支持。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsBreakSeal, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const nextBtn = chipBtn({
    id: `${P}-next-q`,
    label: '下一题',
    x: 1250,
    y: 720,
    width: 270,
    height: 56,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'teal',
    fontSize: 20,
  });
  const resetBtn = chipBtn({
    id: `${P}-reset`,
    label: '重新挑战',
    x: 1560,
    y: 720,
    width: 270,
    height: 56,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 20,
  });
  const bottomNote = chipText({
    id: `${P}-bottom-note`,
    name: '得分说明',
    text: '得分实时累计在题目卡底部；先答对再进入下一题，答完三轮可查看本轮得分。',
    x: 1250,
    y: 792,
    width: 580,
    height: 64,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 20,
    padding: 16,
    wrap: true,
  });

  const spark = effect({
    id: `${P}-spark`,
    name: '答对星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.goldBright, C.mint, C.coralBright, '#FFFFFF'],
    count: 28,
    speed: 1,
    size: 0.9,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const confetti = effect({
    id: `${P}-confetti`,
    name: '三轮完成彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 42,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    questionCard,
    btnYes,
    btnNo,
    feedbackCard,
    countdown,
    timerNote,
    ruleCard,
    hsBreakSeal,
    nextBtn,
    resetBtn,
    bottomNote,
    spark,
    confetti,
    prev,
    next,
    footer,
  );

  /** 生成答题动作：在正确轮次内答对 +1 分并播放星光，否则判错；已答过或已结束则忽略 */
  const makeAnswerActions = (correctRounds: string[]): Action[] => {
    const wrongBranch = (): Action =>
      act.branch(when('ecom_blitz_round', 'eq', '4'), [], [act.setVar('ecom_blitz_state', 'wrong'), act.audio(AUDIO_ALERT)]);
    let chain: Action = wrongBranch();
    for (let i = correctRounds.length - 1; i >= 0; i -= 1) {
      const round = correctRounds[i];
      const rest = chain;
      chain = act.branch(
        when('ecom_blitz_round', 'eq', round),
        [
          act.setVar('ecom_blitz_state', 'correct'),
          act.addVar('ecom_blitz_score', '1'),
          act.show(`${P}-spark`, 'none'),
          act.audio(AUDIO_SUCCESS),
        ],
        [rest],
      );
    }
    return [act.branch(when('ecom_blitz_state', 'eq', ''), [chain], [])];
  };
  interact(btnYes, 'click', makeAnswerActions(['1']));
  interact(btnNo, 'click', makeAnswerActions(['2', '3']));
  clickPop(btnYes);
  clickPop(btnNo);
  clickPop(nextBtn);
  clickPop(resetBtn);

  interact(nextBtn, 'click', [
    act.audio(AUDIO_CLICK),
    act.branch(when('ecom_blitz_state', 'neq', ''), [
      act.branch(
        when('ecom_blitz_round', 'eq', '1'),
        [act.setVar('ecom_blitz_round', '2'), act.setVar('ecom_blitz_state', '')],
        [
          act.branch(
            when('ecom_blitz_round', 'eq', '2'),
            [act.setVar('ecom_blitz_round', '3'), act.setVar('ecom_blitz_state', '')],
            [
              act.branch(
                when('ecom_blitz_round', 'eq', '3'),
                [
                  act.setVar('ecom_blitz_round', '4'),
                  act.setVar('ecom_blitz_state', ''),
                  act.branch(
                    when('ecom_blitz_score', 'gte', '2'),
                    [act.show(`${P}-confetti`, 'none'), act.audio(AUDIO_SUCCESS)],
                    [act.audio(AUDIO_ALERT)],
                  ),
                ],
                [],
              ),
            ],
          ),
        ],
      ),
    ], []),
  ]);

  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_blitz_round', '1'),
    act.setVar('ecom_blitz_score', '0'),
    act.setVar('ecom_blitz_state', ''),
    act.hide(`${P}-spark`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
    act.resetPage(),
  ]);
  interact(hsBreakSeal, 'click', [act.play(hsBreakSeal.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  interact(p, 'pageEnter', [
    act.setVar('ecom_blitz_round', '1'),
    act.setVar('ecom_blitz_score', '0'),
    act.setVar('ecom_blitz_state', ''),
    act.hide(`${P}-spark`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
  ]);
  hoverLift(ruleCard);
  hoverLift(feedbackCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [questionCard, 'riseIn', 200, 560],
    [countdown, 'slideInRight', 240, 520],
    [timerNote, 'fadeIn', 280, 400],
    [btnYes, 'zoomIn', 280, 460],
    [btnNo, 'zoomIn', 320, 460],
    [feedbackCard, 'riseIn', 360, 520],
    [ruleCard, 'slideInRight', 400, 540],
    [hsBreakSeal, 'zoomIn', 440, 400],
    [nextBtn, 'zoomIn', 480, 460],
    [resetBtn, 'zoomIn', 520, 460],
    [bottomNote, 'fadeIn', 540, 420],
    [prev, 'fadeIn', 580, 420],
    [next, 'fadeIn', 600, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 05 是“平台规则快问快答”，一共三题，限时 90 秒。第 1 题：顾客签收 T 恤后仅试穿、未洗涤、吊牌完好，第 3 天申请 7 天无理由退货——应受理，因为签收次日起 7 日内、商品完好就属于无理由范围。第 2 题：定制刻字水杯——不受理，消费者定作的商品不适用七日无理由。第 3 题：在线下载的软件激活码已经使用——不受理，在线下载或拆封的数字化商品不适用。每题选完，下方反馈卡会显示状态与解析；答对会亮星光并加分。三道答完点「下一题」，会显示本轮得分并撒彩带（答对 2 题及以上）。想再来一轮点「重新挑战」。',
    goal: '通过三道限时判断题，巩固七日无理由退货的适用边界与四类例外商品。',
    points: [
      '第 1 题：仅试穿、吊牌完好、7 日内 → 应受理。',
      '第 2 题：定制刻字水杯 → 不受理（消费者定作）。',
      '第 3 题：在线下载并已使用的激活码 → 不受理（数字化商品）。',
      '拆封查验不等于不完好；合理调试一般不影响无理由退货。',
      '答题流程：选中 → 看解析 → 点「下一题」→ 三轮后查看得分。',
    ],
    question: '为什么“鲜活易腐”和“定制商品”不适用七日无理由退货？',
    answer: '鲜活易腐商品退回后无法再销售，定制商品无法二次出售；这两类商品退货会带来不可逆损失，所以在法律层面被列为例外。',
    operation: '点击「应受理」或「不受理」作答，查看反馈与解析；点击「下一题」进入下一题；三轮结束后点「重新挑战」重置；点击计时器开始 90 秒倒计时；点击“拆封影响吗”热点查看补充规则。',
    board: '不适用七日无理由：定作、鲜活易腐、数字化商品、报纸期刊；另加购买时确认不宜退货的商品。',
    transition: '规则判断题全部拿下！下一章是三关连闯的实战闯关，先去给工单分流。',
  });
  return p;
}

// ================================================================ 19 闯关 06 · 工单分流配对

function buildTicketMatchPage(): Page {
  const P = 'ecs19';
  const p = page('ecom-p19', '闯关 06 · 工单分流配对', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '13 / 闯关 06 · TICKET ROUTING');
  const title = pageTitle(`${P}-title`, '闯关 06 · 工单分流配对：对号入座才不返工');
  const sub = pageSub(`${P}-sub`, '把左侧 4 类典型工单，连到右侧对应的处理队列与首个动作。');
  const badge = pageBadge(P, '19');

  const match = matching({
    id: `${P}-match`,
    name: '工单分流连线配对',
    x: 90,
    y: 212,
    width: 1120,
    height: 620,
    prompt: '点击左侧工单，再点击右侧队列完成配对；4 对全部连对即通关。',
    leftTitle: '客户工单（现象）',
    rightTitle: '处理队列 · 首个动作',
    pairs: [
      { id: `${P}-pair-1`, left: '物流显示签收但客户没收到', right: '物流核查队列 · 调取签收底单' },
      { id: `${P}-pair-2`, left: '收到商品破损 / 漏发', right: '售后理赔队列 · 24h 内拍照举证' },
      { id: `${P}-pair-3`, left: '7 天无理由退货申请', right: '售后退换队列 · 核验商品完好' },
      { id: `${P}-pair-4`, left: '使用后出现性能故障', right: '质量检测队列 · 三包 7 退 15 换' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'ecom_match_ticket',
    explanation: '签收争议先查签收底单；破损漏发走理赔并 24 小时内拍照举证；无理由退换先核验商品完好；性能故障按三包 7 退 15 换送检。',
    correctText: '4 类工单全部配对正确！',
    wrongText: '有工单连错队列了，再看看右侧的“分流三原则”。',
    style: {
      promptColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      activeColor: C.mintSoft,
      correctColor: C.green,
      wrongColor: C.red,
      accent: C.tealDeep,
      fontSize: 20,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const principleCard = group(
    [
      cardBg(`${P}-pr-bg`, 580, 340, { radius: 24 }),
      icon({
        id: `${P}-pr-icon`,
        name: '分流原则图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'layers',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-pr-title`,
        name: '分流三原则标题',
        x: 80,
        y: 18,
        width: 440,
        height: 44,
        text: '分流三原则',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-pr-t1`,
        name: '分流原则 1',
        x: 26,
        y: 82,
        width: 528,
        height: 52,
        text: '① 先判性质：是物流、商品，还是规则问题？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-pr-t2`,
        name: '分流原则 2',
        x: 26,
        y: 142,
        width: 528,
        height: 56,
        text: '② 再看时效：理赔 / 质检有 24 小时举证窗口。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-pr-t3`,
        name: '分流原则 3',
        x: 26,
        y: 202,
        width: 528,
        height: 56,
        text: '③ 最后看权限：超出权限的工单升级主管。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-pr-note`,
        name: '分流提醒',
        x: 26,
        y: 270,
        width: 528,
        height: 46,
        text: '分错队列 = 多等一轮 + 客户多催一次。',
        style: { fontSize: 17, fontWeight: 700, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-principle`, name: '分流三原则卡片', x: 1250, y: 212, width: 580, height: 340 },
  );

  const flipWrong = flip({
    id: `${P}-flip-wrong`,
    name: '翻转卡 · 走错队列会怎样',
    x: 1250,
    y: 575,
    width: 280,
    height: 260,
    radius: 24,
    titleSize: 22,
    bodySize: 15.5,
    hint: '翻面',
    front: { title: '走错队列\n会怎样？', body: '点一下翻面看后果', background: C.deep, color: C.onDark, accent: C.coralBright },
    back: { title: '多等一轮', body: '工单被退回重分，客户要重复描述一次，首响时效也被拉长。', background: C.coralPale, color: C.ink, accent: C.coral },
  });
  const flipReduce = flip({
    id: `${P}-flip-reduce`,
    name: '翻转卡 · 怎样减少错分',
    x: 1550,
    y: 575,
    width: 280,
    height: 260,
    radius: 24,
    titleSize: 22,
    bodySize: 15.5,
    hint: '翻面',
    front: { title: '怎样减少\n错分？', body: '点一下翻面看做法', background: C.tealDeep, color: C.onDark, accent: C.goldBright },
    back: { title: '先定性质', body: '用关键词 + 固定选项收单：让客户先选物流、质量、退货或其他。', background: C.mintSoft, color: C.ink, accent: C.teal },
  });

  const resetBtn = chipBtn({
    id: `${P}-reset`,
    label: '重置配对',
    x: 90,
    y: 850,
    width: 220,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const hintChip = chipText({
    id: `${P}-hint`,
    name: '配对小提示',
    text: '连错不要紧：右侧两张卡片可以翻面，看“错分后果”和“减少错分”的做法。',
    x: 330,
    y: 850,
    width: 880,
    height: 54,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 18,
    padding: 18,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    match,
    principleCard,
    flipWrong,
    flipReduce,
    resetBtn,
    hintChip,
    prev,
    next,
    footer,
  );

  interact(flipWrong, 'click', [act.audio(AUDIO_CLICK)]);
  interact(flipReduce, 'click', [act.audio(AUDIO_CLICK)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_match_ticket', ''),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [act.setVar('ecom_match_ticket', '')]);
  clickPop(resetBtn);
  hoverLift(flipWrong);
  hoverLift(flipReduce);
  hoverLift(principleCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [match, 'riseIn', 200, 580],
    [principleCard, 'slideInRight', 260, 540],
    [flipWrong, 'zoomIn', 340, 480],
    [flipReduce, 'zoomIn', 400, 480],
    [resetBtn, 'zoomIn', 450, 440],
    [hintChip, 'fadeIn', 480, 420],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 06 是工单分流配对：左边是客户工单的“现象”，右边是对应队列和第一个动作，一共 4 对。请先点左卡、再点右卡完成连线：物流显示签收但客户没收到，走物流核查队列、调取签收底单；收到商品破损或漏发，走售后理赔队列、24 小时内拍照举证；7 天无理由退货申请，走售后退换队列、先核验商品完好；使用后出现性能故障，走质量检测队列、按三包 7 退 15 换送检。右上角“分流三原则”可以先读一遍：先判性质、再看时效、最后看权限。连完点配对面板上的检查按钮；如果连错，点“重置配对”重来。右侧两张翻转卡可以翻面看“错分后果”和“减少错分”。',
    goal: '把四类高频工单正确分派到对应队列，理解“先判性质、再看时效、最后看权限”的分流原则。',
    points: [
      '签收争议 → 物流核查队列：调取签收底单。',
      '破损 / 漏发 → 售后理赔队列：24 小时内拍照举证。',
      '7 天无理由 → 售后退换队列：先核验商品完好。',
      '性能故障 → 质量检测队列：三包 7 退 15 换。',
      '减少错分：用关键词 + 固定选项收单，先定性质再分流。',
    ],
    question: '为什么“破损 / 漏发”必须提醒客户 24 小时内拍照举证？',
    answer: '物流与平台理赔有时效窗口，越早留存外箱、面单、商品受损照片，越能快速定责与赔付；超过时限举证成本会显著上升。',
    operation: '点击左侧工单卡，再点击右侧队列卡完成配对；点击「检查」判定；点击「重置配对」清空连线并重置本页；点击两张翻转卡可翻面查看说明。',
    board: '四类工单四类队列：物流核查、售后理赔、售后退换、质量检测；先判性质、再看时效、最后看权限。',
    transition: '工单分对了，接下来是一道更考验同理心的限时挑战：差评挽回。',
  });
  return p;
}

// ================================================================ 20 闯关 07 · 差评挽回限时连点

function buildReviewSavePage(): Page {
  const P = 'ecs20';
  const p = page('ecom-p20', '闯关 07 · 差评挽回限时连点', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 520,
    width: 680,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '右上珊瑚光晕',
    x: 1260,
    y: 0,
    width: 620,
    height: 480,
    fill: { type: 'solid', color: C.coral, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, '14 / 闯关 07 · REVIEW RESCUE', C.goldBright);
  const title = pageTitle(`${P}-title`, '闯关 07 · 差评挽回限时连点：5 步把差评拉回来', C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, '按正确顺序依次点击 5 个动作；错序会亮起黄色提醒，不扣步数，但要想清楚再点。', C.onDarkSoft);
  const badge = pageBadge(P, '20', true);

  const stepSpecs = [
    { expected: '3', label: '给出补偿或补救方案（可选项 + 时限）', icon: 'lightbulb' },
    { expected: '0', label: '30 分钟内私信联系顾客，表明身份', icon: 'send' },
    { expected: '4', label: '邀请顾客更新评价（不诱导、不返现）', icon: 'star' },
    { expected: '1', label: '共情致歉：“给您添麻烦了，非常抱歉”', icon: 'heart' },
    { expected: '2', label: '核对订单、凭证与聊天记录，查清原因', icon: 'search' },
  ];

  const stepNodes: ButtonNode[] = stepSpecs.map((spec, index) => {
    const node = btn({
      id: `${P}-step-${index}`,
      name: `挽回步骤 ${index + 1} · ${spec.label}`,
      x: 35,
      y: 108 + index * 92,
      width: 1090,
      height: 78,
      label: spec.label,
      icon: spec.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#17485A',
        hoverBackground: '#1F5B70',
        textColor: C.onDark,
        fontSize: 20,
        fontWeight: 700,
        radius: 20,
        borderColor: '#3E7C8C',
        borderWidth: 2,
        paddingX: 24,
      },
    });
    return node;
  });

  const board = group(
    [
      cardBg(`${P}-board-bg`, 1160, 590, { fill: C.darkCard, stroke: C.darkLine, radius: 26, shadow: darkShadow }),
      icon({
        id: `${P}-board-icon`,
        name: '差评挽回图标',
        x: 28,
        y: 20,
        width: 46,
        height: 46,
        icon: 'heart',
        color: C.coralBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 13,
      }),
      t({
        id: `${P}-board-title`,
        name: '差评挽回标题',
        x: 88,
        y: 18,
        width: 700,
        height: 46,
        text: '差评回暖五步 · 打乱顺序的 5 个动作',
        style: { fontSize: 24, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-board-sub`,
        name: '差评挽回说明',
        x: 28,
        y: 66,
        width: 1080,
        height: 30,
        text: '按正确顺序依次点亮；每一步都点对，才算把差评真正拉回来。',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      ...stepNodes,
    ],
    { id: `${P}-board`, name: '差评挽回五步面板', x: 90, y: 212, width: 1160, height: 590 },
  );

  const countdown = timer({
    id: `${P}-timer`,
    name: '90 秒挽回倒计时',
    x: 1290,
    y: 212,
    width: 320,
    height: 130,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.onDark, bg: C.darkCard, borderColor: C.darkLine, accent: C.goldBright, fontSize: 40, radius: 22 },
    shadow: darkShadow,
  });
  const timerNote = t({
    id: `${P}-timer-note`,
    name: '计时器说明',
    x: 1624,
    y: 214,
    width: 206,
    height: 126,
    text: '90 秒限时 · 点击计时器开始；超时也能继续，但别让顾客等太久。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });

  const readout = group(
    [
      cardBg(`${P}-read-bg`, 540, 124, { fill: C.darkCard, stroke: C.darkLine, radius: 22, shadow: darkShadow }),
      t({
        id: `${P}-read-step`,
        name: '已点亮步数动态文本',
        x: 24,
        y: 14,
        width: 492,
        height: 50,
        text: '已点亮：{{ecom_save_step}} / 5 步',
        style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-read-wrong`,
        name: '错序次数动态文本',
        x: 24,
        y: 70,
        width: 492,
        height: 36,
        text: '错序点击：{{ecom_save_wrong}} 次（不扣步数）',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-readout`, name: '进度读数卡', x: 1290, y: 388, width: 540, height: 124 },
  );

  const wrongBanner = banner({
    id: `${P}-wrong`,
    name: '错序提醒横幅（初始隐藏）',
    x: 1290,
    y: 528,
    width: 540,
    height: 74,
    bg: C.goldPale,
    border: C.goldLine,
    icon: 'warning',
    iconColor: C.goldDeep,
    text: '顺序不对，想想第一步该做什么。',
    textColor: C.goldInk,
    fontSize: 19,
  });
  const okBanner = banner({
    id: `${P}-ok`,
    name: '通关横幅（初始隐藏）',
    x: 1290,
    y: 528,
    width: 540,
    height: 88,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'trophy',
    iconColor: C.green,
    text: '5 步全部点亮，差评挽回通关！',
    textColor: C.greenDark,
    fontSize: 20,
  });

  const restartBtn = chipBtn({
    id: `${P}-restart`,
    label: '重新挑战',
    x: 1290,
    y: 648,
    width: 250,
    height: 56,
    icon: 'refresh',
    tone: 'dark',
    fontSize: 20,
  });
  const hintBtn = chipBtn({
    id: `${P}-hint-btn`,
    label: '看挽回要点',
    x: 1560,
    y: 648,
    width: 270,
    height: 56,
    icon: 'lightbulb',
    tone: 'gold',
    fontSize: 20,
  });
  const principlePanel = chipText({
    id: `${P}-principle`,
    name: '挽回要点面板（初始隐藏）',
    text: '挽回要点：① 30 分钟内联系 ② 共情致歉 ③ 查清事实 ④ 方案有选项有时限 ⑤ 不诱导、不返现换评价。',
    x: 1290,
    y: 720,
    width: 540,
    height: 130,
    bg: '#0F3645',
    color: C.onDarkSoft,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 22,
    padding: 18,
    wrap: true,
    visible: false,
  });

  const hintCard = group(
    [
      cardBg(`${P}-hint-bg`, 1160, 100, { fill: C.darkCard, stroke: C.darkLine, radius: 22, shadow: darkShadow }),
      icon({
        id: `${P}-hint-icon`,
        name: '要点图标',
        x: 22,
        y: 18,
        width: 42,
        height: 42,
        icon: 'lightbulb',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-hint-title`,
        name: '要点标题',
        x: 76,
        y: 16,
        width: 1040,
        height: 40,
        text: '为什么“先联系”再“给方案”？',
        style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-hint-text`,
        name: '要点正文',
        x: 26,
        y: 60,
        width: 1108,
        height: 30,
        text: '差评发出后 30 分钟内是黄金窗口：先让顾客感到被看见，再谈补救，成功率更高。',
        style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-hint-card`, name: '挽回要点卡片', x: 90, y: 822, width: 1160, height: 100 },
  );

  const confetti = effect({
    id: `${P}-confetti`,
    name: '通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    board,
    countdown,
    timerNote,
    readout,
    wrongBanner,
    okBanner,
    restartBtn,
    hintBtn,
    principlePanel,
    hintCard,
    confetti,
    prev,
    next,
    footer,
  );

  stepNodes.forEach((node, index) => {
    const spec = stepSpecs[index];
    const shakeClip = animate(node, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
    clickPop(node);
    interact(node, 'click', [
      act.branch(
        when('ecom_save_step', 'eq', spec.expected),
        [
          act.hide(node.id, 'pop'),
          act.addVar('ecom_save_step', '1'),
          act.audio(AUDIO_SUCCESS),
          act.branch(
            when('ecom_save_step', 'eq', '5'),
            [act.hide(`${P}-wrong`, 'fade'), act.show(`${P}-ok`, 'pop'), act.show(`${P}-confetti`, 'none')],
            [],
          ),
        ],
        [
          // 若该动作刚被点对、正处于收起动画中（步数已变为 expected + 1），忽略这次连点
          act.branch(when('ecom_save_step', 'eq', String(Number(spec.expected) + 1)), [], [
            act.addVar('ecom_save_wrong', '1'),
            act.show(`${P}-wrong`, 'rise'),
            act.play(node.id, shakeClip.id),
            act.audio(AUDIO_ALERT),
          ]),
        ],
      ),
    ]);
  });

  interact(hintBtn, 'click', [act.audio(AUDIO_CLICK), act.toggle(`${P}-principle`, 'rise')]);
  interact(restartBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_save_step', '0'),
    act.setVar('ecom_save_wrong', '0'),
    act.hide(`${P}-wrong`, 'none'),
    act.hide(`${P}-ok`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
    act.hide(`${P}-principle`, 'none'),
    act.resetPage(),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('ecom_save_step', '0'),
    act.setVar('ecom_save_wrong', '0'),
    act.hide(`${P}-wrong`, 'none'),
    act.hide(`${P}-ok`, 'none'),
    act.hide(`${P}-confetti`, 'none'),
  ]);
  clickPop(hintBtn);
  clickPop(restartBtn);
  hoverLift(hintCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [board, 'riseIn', 200, 580],
    [countdown, 'slideInRight', 240, 520],
    [timerNote, 'fadeIn', 280, 400],
    [readout, 'slideInRight', 320, 520],
    [restartBtn, 'zoomIn', 380, 460],
    [hintBtn, 'zoomIn', 420, 460],
    [hintCard, 'riseIn', 480, 520],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 07 是差评挽回限时连点。左侧 5 个动作被打乱了顺序，请按正确顺序依次点击。正确的顺序是：第一步，30 分钟内私信联系顾客、表明身份；第二步，共情致歉——“给您添麻烦了，非常抱歉”；第三步，核对订单、凭证与聊天记录，查清原因；第四步，给出补偿或补救方案，要有可选项和时限；第五步，邀请顾客更新评价，但绝不诱导、不返现。点对了按钮会消失，右侧“已点亮”加一；点错了会弹出黄色提醒并抖动，但不会扣步数。右侧有 90 秒倒计时可以开启挑战；如果不确定，点“看挽回要点”查看五步。5 步全部点亮会弹出绿色横幅并撒彩带。',
    goal: '记住差评挽回的五个正确步骤与先后顺序，理解“先联系共情、再查因给方案、最后才谈评价”。',
    points: [
      '第 1 步：30 分钟内私信联系顾客，表明身份。',
      '第 2 步：共情致歉，先接住情绪。',
      '第 3 步：核对订单、凭证与聊天记录，查清原因。',
      '第 4 步：给出补偿或补救方案（可选项 + 时限）。',
      '第 5 步：邀请顾客更新评价，不诱导、不返现。',
    ],
    question: '为什么“邀请更新评价”要放在最后，而且不能返现换好评？',
    answer: '问题没解决、情绪没安抚就谈评价，会被理解为“只想删差评”；返现换好评既违反平台规则也伤害信任。放在最后是水到渠成。',
    operation: '按正确顺序点击左侧 5 个动作按钮；错序会抖动并提示；5 步全部点亮通关；点击「看挽回要点」展开提示面板；点击「重新挑战」重置步数并复位按钮；可点击计时器开始 90 秒倒计时。',
    board: '差评挽回五步：30 分钟联系 → 共情致歉 → 查清原因 → 方案有选项和时限 → 不诱导地邀请更新评价。',
    transition: '情绪和流程都练过了，下一章用代码思维看分流规则，再用数据看服务表现。',
  });
  return p;
}

// ================================================================ 21 算法小课堂 · 分流规则预测

function buildCodePredictPage(): Page {
  const P = 'ecs21';
  const p = page('ecom-p21', '算法小课堂 · 分流规则预测', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '15 / 算法小课堂 · READ THE CODE');
  const title = pageTitle(`${P}-title`, '算法小课堂：读懂分流规则，预测工单去向');
  const sub = pageSub(`${P}-sub`, '先自己读代码、预测三次调用的返回结果，再点“显示运行结果”对照，最后完成选择题。');
  const badge = pageBadge(P, '21');

  const code = [
    '// 客服工单自动分流：关键词命中后按 priority 升序取第一条',
    'const rules = [',
    "  { tag: '售后-理赔', words: ['破损', '漏发'], priority: 1 },",
    "  { tag: '物流-核查', words: ['没收到', '已签收'], priority: 2 },",
    "  { tag: '售后-退换', words: ['退货', '换货'], priority: 2 },",
    "  { tag: '质量-检测', words: ['故障', '异味'], priority: 1 },",
    '];',
    'function route(ticket) {',
    '  const hit = rules',
    '    .filter((r) => r.words.some((w) => ticket.includes(w)))',
    '    .sort((a, b) => a.priority - b.priority);',
    "  return hit.length ? hit[0].tag : '人工-待分派';",
    '}',
    "route('收到的空气炸锅有异味');       // → ?",
    "route('物流显示已签收但我没收到');   // → ?",
    "route('签收后第 3 天申请退货');       // → ?",
  ].join('\n');

  const routerCode = codeBlock({
    id: `${P}-code`,
    name: '工单分流规则代码',
    x: 90,
    y: 212,
    width: 900,
    height: 560,
    language: 'javascript',
    filename: 'ticket-router.js',
    code,
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [9, 10, 11],
    style: {
      background: '#0B2530',
      headerBg: '#123744',
      headerColor: C.mint,
      textColor: '#E6F4F2',
      lineNumberColor: '#4E7C88',
      accent: C.goldBright,
      fontSize: 17,
      lineHeight: 1.6,
      radius: 20,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const revealBtn = chipBtn({
    id: `${P}-reveal`,
    label: '显示运行结果',
    x: 90,
    y: 790,
    width: 260,
    height: 54,
    icon: 'play',
    tone: 'teal',
    fontSize: 19,
  });

  const outputBox = group(
    [
      cardBg(`${P}-out-bg`, 640, 112, { fill: '#0F2E39', stroke: '#2E6575', radius: 20, shadow: softShadow }),
      icon({
        id: `${P}-out-icon`,
        name: '运行结果图标',
        x: 20,
        y: 36,
        width: 38,
        height: 38,
        icon: 'monitor',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 11,
      }),
      t({
        id: `${P}-out-l1`,
        name: '运行结果 1',
        x: 74,
        y: 12,
        width: 548,
        height: 28,
        text: '① "收到的空气炸锅有异味" → 质量-检测（p1）',
        style: { fontFamily: FONT_MONO, fontSize: 16.5, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-out-l2`,
        name: '运行结果 2',
        x: 74,
        y: 42,
        width: 548,
        height: 28,
        text: '② "物流显示已签收但我没收到" → 物流-核查（p2）',
        style: { fontFamily: FONT_MONO, fontSize: 16.5, fontWeight: 600, color: C.goldBright, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-out-l3`,
        name: '运行结果 3',
        x: 74,
        y: 72,
        width: 548,
        height: 28,
        text: '③ "签收后第 3 天申请退货" → 售后-退换（p2）',
        style: { fontFamily: FONT_MONO, fontSize: 16.5, fontWeight: 600, color: C.coralBright, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-output`, name: '三次调用运行结果（初始隐藏）', x: 370, y: 786, width: 640, height: 112, visible: false },
  );

  const readHint = t({
    id: `${P}-read-hint`,
    name: '读码提示',
    x: 90,
    y: 856,
    width: 260,
    height: 78,
    text: '先预测黄色高亮行会把哪条规则排在前面，再点按钮对照。',
    style: { fontSize: 16, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });

  const quizNode = quiz({
    id: `${P}-quiz`,
    name: '分流规则预测选择题',
    x: 1020,
    y: 212,
    width: 810,
    height: 560,
    prefix: '随堂检测',
    question: '读代码：第 3 次调用 route() 返回哪个队列？',
    options: [
      { id: `${P}-opt-a`, text: '物流-核查（priority 2）', correct: false },
      { id: `${P}-opt-b`, text: '质量-检测（priority 1）', correct: false },
      { id: `${P}-opt-c`, text: '售后-退换（priority 2）', correct: true },
      { id: `${P}-opt-d`, text: '人工-待分派', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '第 3 条工单含“退货”，只命中“售后-退换”一条规则；且“签收后第 3 天”不含“已签收”关键词，所以返回售后-退换（priority 2）。',
    correctText: '预测正确！',
    wrongText: '再对照一下 filter 与 sort 两行。',
    variableName: 'ecom_code_quiz',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F3FBFA',
      optionHoverBg: C.mintSoft,
      accent: C.tealDeep,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18.5,
      questionSize: 25,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const ruleCard = group(
    [
      cardBg(`${P}-rule-bg`, 810, 140, { radius: 24 }),
      icon({
        id: `${P}-rule-icon`,
        name: '为什么用数组图标',
        x: 22,
        y: 18,
        width: 44,
        height: 44,
        icon: 'layers',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-rule-title`,
        name: '规则卡片标题',
        x: 78,
        y: 16,
        width: 560,
        height: 44,
        text: '为什么用数组 + priority？',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-rule-text`,
        name: '规则卡片正文',
        x: 26,
        y: 68,
        width: 620,
        height: 60,
        text: '规则写成数据，不改代码也能增删关键词；priority 越小越优先，一条工单命中多条规则时取最紧急的那条。',
        style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-rule`, name: '规则设计说明卡片', x: 1020, y: 792, width: 810, height: 140 },
  );

  const hsArray = hotspot({
    id: `${P}-hs-array`,
    name: '热点 · 为什么用数组',
    x: 1768,
    y: 800,
    width: 48,
    height: 48,
    label: '为什么用数组',
    tip: '如果把规则写成一串 if / else，每加一个关键词就要改代码；用数组存放规则，运营同学改配置即可，还能按 priority 统一排序。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsArray, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    routerCode,
    revealBtn,
    outputBox,
    readHint,
    quizNode,
    ruleCard,
    hsArray,
    prev,
    next,
    footer,
  );

  interact(revealBtn, 'click', [act.audio(AUDIO_CLICK), act.toggle(`${P}-output`, 'rise')]);
  interact(hsArray, 'click', [act.play(hsArray.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  clickPop(revealBtn);
  hoverLift(ruleCard);
  hoverLift(routerCode);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [routerCode, 'riseIn', 200, 580],
    [quizNode, 'slideInRight', 260, 560],
    [revealBtn, 'zoomIn', 340, 460],
    [readHint, 'fadeIn', 380, 420],
    [ruleCard, 'riseIn', 420, 520],
    [hsArray, 'zoomIn', 460, 400],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是算法小课堂：读懂分流规则，预测工单去向。左边是一段 JavaScript 代码 ticket-router.js：rules 数组存了四条规则，每条有 tag（队列名）、words（关键词）和 priority（优先级）。route 函数先用 filter 找出命中关键词的规则，再用 sort 按 priority 升序排列，最后返回第一条的 tag；一条都没命中就返回“人工-待分派”。请先自己看代码，预测三次调用返回什么，再点左下角“显示运行结果”对照：第一条“收到的空气炸锅有异味”命中“异味”，返回质量-检测；第二条“物流显示已签收但我没收到”同时命中“已签收”和“没收到”，两条都指向物流-核查；第三条“签收后第 3 天申请退货”只命中“退货”，返回售后-退换。接着完成右侧选择题，再点规则卡上的热点了解“为什么用数组”。',
    goal: '能读懂“数据驱动规则 + filter + sort”的分流代码，并准确预测给定工单的返回队列。',
    points: [
      'rules 数组 = 数据化规则：tag 队列名、words 关键词、priority 优先级（越小越优先）。',
      'filter + some + includes 负责“命中哪几条规则”。',
      'sort 按 priority 升序，返回 hit[0].tag；无命中返回“人工-待分派”。',
      '第 3 次调用只含“退货”关键词 → 售后-退换（priority 2）。',
      '把规则写成数据，比一串 if / else 更容易维护和扩展。',
    ],
    question: '如果想让“安全 / 过敏”类工单永远排第一，这段代码要改哪里？',
    answer: '在 rules 里新增一条 tag 为“安全-急件”、words 含“过敏 / 受伤”、priority 为 0 的规则即可，sort 会自动把它排到最前面。',
    operation: '阅读左侧代码；点击「显示运行结果」切换三次调用的输出；点击右侧选择题作答并查看解析；点击“为什么用数组”热点查看设计说明。',
    board: '分流代码三件事：filter 找命中、sort 按 priority 排序、返回第一条 tag 或人工待分派。',
    transition: '会读规则，也要看真实数据。下一章走进行业案例与客服 KPI 看板。',
  });
  return p;
}

// ================================================================ 23 行业案例 · 三类售后

function buildIndustryCasePage(): Page {
  const P = 'ecs23';
  const p = page('ecom-p23', '行业案例 · 三类售后', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '16 / 行业案例 · INDUSTRY CASES');
  const title = pageTitle(`${P}-title`, '行业案例：三类售后场景，同一套底层逻辑');
  const sub = pageSub(`${P}-sub`, '生鲜、服饰、家电的售后难点各不相同，但证据链、时限与规则意识是通用的。');
  const badge = pageBadge(P, '23');

  const deskImage = img({
    id: `${P}-image`,
    name: '三类行业售后证据链插画',
    x: 90,
    y: 215,
    width: 620,
    height: 415,
    assetId: 'ecom-asset-desk',
    fit: 'cover',
    radius: 24,
    alt: '三类行业售后证据链：生鲜怕慢、签收 24 小时内报损；服饰怕痕、吊牌与水洗标是关键；家电怕说不清、先排障再按三包退换修。',
    border: { color: C.darkLine, width: 0, opacity: 1 },
    shadow: cardShadow,
  });

  const hsFresh = hotspot({
    id: `${P}-hs-fresh`,
    name: '热点 · 生鲜 24h 报损',
    x: 242,
    y: 293,
    width: 48,
    height: 48,
    label: '24h 报损',
    tip: '生鲜怕慢：签收 24 小时内报损有效；坏果需与快递面单同框拍照，按坏果比例赔付或补发，不用整单退回。',
    color: C.gold,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsCloth = hotspot({
    id: `${P}-hs-cloth`,
    name: '热点 · 服饰吊牌洗标',
    x: 444,
    y: 293,
    width: 48,
    height: 48,
    label: '吊牌洗标',
    tip: '服饰怕痕：拆封试穿≠不完好，但吊牌、水洗标、配件要齐全；退回前请顾客拍吊牌与水洗标照片，有污渍或洗涤痕迹需协商折旧。',
    color: C.gold,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsAppliance = hotspot({
    id: `${P}-hs-appliance`,
    name: '热点 · 家电三包规则',
    x: 628,
    y: 293,
    width: 48,
    height: 48,
    label: '三包规则',
    tip: '家电怕说不清：先远程排障，再约上门检测；三包期内 7 日退、15 日换、保修期修，留存序列号与检测结论。',
    color: C.gold,
    labelColor: C.deep,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsPulse1 = animate(hsFresh, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });
  const hsPulse2 = animate(hsCloth, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });
  const hsPulse3 = animate(hsAppliance, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const caseTabs = tabs({
    id: `${P}-tabs`,
    name: '三类行业售后案例标签页',
    x: 750,
    y: 215,
    width: 1080,
    height: 385,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: `${P}-tab-1`,
        label: '生鲜',
        icon: 'leaf',
        title: '生鲜：与时间赛跑，签收 24 小时内报损',
        body: '难点是“怕慢”。签收 24 小时内拍照报损，坏果与面单同框；按坏果比例赔付或补发，不用整单退回——先止损，再追责冷链与包装。',
      },
      {
        id: `${P}-tab-2`,
        label: '服饰',
        icon: 'tag',
        title: '服饰：吊牌与水洗标是“完好”的证据',
        body: '难点是“怕痕”。拆封试穿不等于不完好；核验吊牌、水洗标、配件是否齐全，有无污渍、洗涤、香水味；影响二次销售的退回需与顾客协商折旧。',
      },
      {
        id: `${P}-tab-3`,
        label: '家电',
        icon: 'zap',
        title: '家电：先排障，再谈退换修',
        body: '难点是“怕说不清”。先电话 / 视频排障（电源、安装、设置），排除操作问题；确为性能故障，按三包 7 日退、15 日换、保修期修，保存检测结论。',
      },
    ],
    style: {
      accent: C.teal,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E3F3F0',
      activeTabColor: C.deep,
      tabColor: C.muted,
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
    shadow: cardShadow,
  });

  const evidenceChips = ['① 订单号', '② 物流面单', '③ 受损细节照', '④ 沟通记录', '⑤ 检测结论'].map((label, index) =>
    chipText({
      id: `${P}-ev-chip-${index + 1}`,
      name: `证据链 ${index + 1}`,
      text: label,
      x: 26 + index * 210,
      y: 84,
      width: 194,
      height: 52,
      bg: C.mintPale,
      color: C.deep,
      fontSize: 16.5,
      fontWeight: 700,
      radius: 16,
    }),
  );

  const evidenceCard = group(
    [
      cardBg(`${P}-ev-bg`, 1080, 300, { radius: 24 }),
      icon({
        id: `${P}-ev-icon`,
        name: '证据链图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'shield',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-ev-title`,
        name: '证据链标题',
        x: 80,
        y: 18,
        width: 800,
        height: 44,
        text: '三行业通用：售后证据链五件套',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      ...evidenceChips,
      t({
        id: `${P}-ev-note`,
        name: '证据链说明',
        x: 26,
        y: 152,
        width: 1028,
        height: 60,
        text: '通用原则：谁主张、谁举证——客服替顾客把“拍什么、何时拍、发给谁”说清楚，售后处理周期能缩短一半。',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      chipText({
        id: `${P}-ev-memory`,
        name: '一句话记忆',
        text: '一句话记忆：生鲜抢时间、服饰留吊牌、家电要检测。',
        x: 26,
        y: 224,
        width: 1028,
        height: 52,
        bg: C.goldPale,
        color: C.goldInk,
        fontSize: 18,
        fontWeight: 700,
        align: 'left',
        radius: 16,
        padding: 18,
      }),
    ],
    { id: `${P}-evidence`, name: '售后证据链卡片', x: 750, y: 620, width: 1080, height: 300 },
  );

  const answerText = t({
    id: `${P}-case-answer`,
    name: '参考答案文本（初始隐藏）',
    x: 26,
    y: 130,
    width: 568,
    height: 60,
    text: '先远程排障（电源 / 温控档位）→ 仍不制冷则约检测；三包期内按 7 退 15 换处理，并留存序列号与检测结论。',
    visible: false,
    style: { fontSize: 17, fontWeight: 600, color: C.greenDark, lineHeight: 1.55, wrap: true },
  });
  const answerBtn = chipBtn({
    id: `${P}-case-btn`,
    label: '查看参考答案',
    x: 26,
    y: 196,
    width: 230,
    height: 52,
    icon: 'eye',
    tone: 'teal',
    fontSize: 18,
  });

  const caseCard = group(
    [
      cardBg(`${P}-case-bg`, 620, 270, { radius: 24 }),
      icon({
        id: `${P}-case-icon`,
        name: '案例思考图标',
        x: 22,
        y: 18,
        width: 42,
        height: 42,
        icon: 'message',
        color: C.coralDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.coralPale },
        radius: 12,
      }),
      t({
        id: `${P}-case-title`,
        name: '案例思考标题',
        x: 74,
        y: 16,
        width: 520,
        height: 42,
        text: '案例思考：顾客说“冰箱不制冷”',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-case-q`,
        name: '案例思考题目',
        x: 26,
        y: 64,
        width: 568,
        height: 60,
        text: '顾客使用 9 天后说冰箱不制冷，要求直接换新。你会按什么顺序处理？',
        style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      answerText,
      answerBtn,
    ],
    { id: `${P}-case`, name: '案例思考卡片', x: 90, y: 650, width: 620, height: 270 },
  );

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    deskImage,
    hsFresh,
    hsCloth,
    hsAppliance,
    caseTabs,
    evidenceCard,
    caseCard,
    prev,
    next,
    footer,
  );

  interact(hsFresh, 'click', [act.play(hsFresh.id, hsPulse1.id), act.audio(AUDIO_CLICK)]);
  interact(hsCloth, 'click', [act.play(hsCloth.id, hsPulse2.id), act.audio(AUDIO_CLICK)]);
  interact(hsAppliance, 'click', [act.play(hsAppliance.id, hsPulse3.id), act.audio(AUDIO_CLICK)]);
  interact(answerBtn, 'click', [act.audio(AUDIO_CLICK), act.toggle(answerText.id, 'rise')]);
  clickPop(answerBtn);
  hoverLift(evidenceCard);
  hoverLift(caseCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [deskImage, 'slideInLeft', 200, 560],
    [hsFresh, 'zoomIn', 360, 400],
    [hsCloth, 'zoomIn', 400, 400],
    [hsAppliance, 'zoomIn', 440, 400],
    [caseTabs, 'slideInRight', 260, 560],
    [evidenceCard, 'riseIn', 340, 540],
    [caseCard, 'riseIn', 420, 540],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看三类行业的售后案例。左边插画分三块：生鲜怕慢——签收 24 小时内报损，坏果要和面单同框拍照，按比例赔付；服饰怕痕——拆封试穿不等于不完好，但吊牌、水洗标、配件必须齐全；家电怕说不清——先排障、再检测，按三包 7 退 15 换修。图上三个金色热点可以点开看细节。右上角的标签页依次是生鲜、服饰、家电三个案例，请逐个点开阅读。中间“售后证据链五件套”是通用的：订单号、物流面单、受损细节照、沟通记录、检测结论。最后完成左下角案例思考：顾客说冰箱不制冷，点“查看参考答案”对照你的处理顺序。',
    goal: '了解生鲜、服饰、家电三类售后场景的核心难点与关键证据，能迁移“证据链五件套”的通用方法。',
    points: [
      '生鲜怕慢：签收 24 小时内报损，坏果与面单同框，按比例赔付或补发。',
      '服饰怕痕：拆封试穿≠不完好；吊牌、水洗标、配件齐全是关键。',
      '家电怕说不清：先排障、再检测；三包 7 日退、15 日换、保修期修。',
      '通用证据链五件套：订单号、物流面单、受损细节照、沟通记录、检测结论。',
      '一句话记忆：生鲜抢时间、服饰留吊牌、家电要检测。',
    ],
    question: '顾客说“冰箱不制冷”，为什么第一步不是答应换新，而是先远程排障？',
    answer: '不制冷可能只是电源、温控档位或安装问题，属于非质量问题；先排障可以避免不必要的退换货成本，也能更快帮顾客恢复使用。',
    operation: '点击插画上的三个热点（24h 报损 / 吊牌洗标 / 三包规则）查看说明；点击标签页切换生鲜 / 服饰 / 家电案例；点击「查看参考答案」展开或收起案例答案。',
    board: '三类行业同一逻辑：先确认事实与证据，再按规则与时限处理；证据链五件套通用。',
    transition: '看完案例，再看一眼客服 KPI 数据看板，知道该从哪里改进。',
  });
  return p;
}

// ================================================================ 24 客服 KPI 数据看板

function buildKpiDashboardPage(): Page {
  const P = 'ecs24';
  const p = page('ecom-p24', '客服 KPI 数据看板', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1320,
    y: 0,
    width: 600,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, '17 / 服务运营 · KPI DASHBOARD', C.goldBright);
  const title = pageTitle(`${P}-title`, '客服 KPI 数据看板：用 5 个指标管好服务', C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, '指标不是用来考核某个人，而是用来发现流程里“卡住”的环节。', C.onDarkSoft);
  const badge = pageBadge(P, '24', true);

  const trendChart = chart({
    id: `${P}-chart`,
    name: '近 6 周一次解决率折线图',
    x: 90,
    y: 215,
    width: 740,
    height: 360,
    chartType: 'area',
    title: '近 6 周一次解决率（%）',
    categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
    series: [{ name: '一次解决率', values: [62, 66, 69, 71, 74, 78], color: C.mint }],
    options: {
      ...darkChartBase,
      palette: [C.mint],
      showLegend: false,
      showValues: true,
      yMin: 50,
      yMax: 90,
      valueSuffix: '%',
      titleSize: 22,
      fontSize: 16,
      padding: 22,
    },
    shadow: darkShadow,
  });
  const chartRevealClip = animate(trendChart, 'chartReveal', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 1200 });

  const progressSpecs = [
    { key: 'frt', label: '首响 30 秒达标率', value: 92, fill: C.mint, fill2: C.mintBright },
    { key: 'fcr', label: '一次解决率', value: 78, fill: C.tealBright, fill2: C.mint },
    { key: 'csat', label: '满意度 CSAT', value: 94, fill: C.gold, fill2: C.goldBright },
    { key: 'esc', label: '升级率（越低越好）', value: 6, fill: C.coral, fill2: C.coralBright },
  ];
  const progressNodes = progressSpecs.map((spec, index) =>
    progress({
      id: `${P}-pg-${spec.key}`,
      name: `进度条 · ${spec.label}`,
      x: 18,
      y: 96 + index * 66,
      width: 264,
      height: 24,
      value: spec.value,
      orientation: 'horizontal',
      trackColor: '#1B4B5B',
      fillColor: spec.fill,
      fillColor2: spec.fill2,
      radius: 12,
      showLabel: true,
      labelColor: C.onDark,
      fontSize: 16,
      labelPosition: 'right',
    }),
  );
  const progressClips = progressNodes.map((node) =>
    animate(node, 'barFill', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 1100 }),
  );

  const progressPanel = group(
    [
      cardBg(`${P}-pp-bg`, 300, 360, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      t({
        id: `${P}-pp-title`,
        name: '过程指标标题',
        x: 18,
        y: 14,
        width: 264,
        height: 40,
        text: '四项过程指标',
        style: { fontSize: 21, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      ...progressSpecs.map((spec, index) =>
        t({
          id: `${P}-pp-label-${spec.key}`,
          name: `指标名 · ${spec.label}`,
          x: 18,
          y: 66 + index * 66,
          width: 264,
          height: 26,
          text: spec.label,
          style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
        }),
      ),
      ...progressNodes,
    ],
    { id: `${P}-progress-panel`, name: '过程指标面板', x: 850, y: 215, width: 300, height: 360 },
  );

  const kpiTable = table({
    id: `${P}-table`,
    name: '客服 KPI 指标说明表',
    x: 90,
    y: 600,
    width: 1060,
    height: 330,
    columns: ['指标', '含义', '本周期', '行业参考'],
    rows: [
      ['首响时长 FRT', '首次回复客户的平均用时', '26 秒', '≤ 30 秒'],
      ['平均处理时长 AHT', '从接通到给出方案的平均用时', '6 分 40 秒', '≤ 8 分钟'],
      ['一次解决率 FCR', '首次接触即解决的比例', '78%', '≥ 75%'],
      ['满意度 CSAT', '满意评价数 ÷ 有效评价总数', '94%', '≥ 90%'],
      ['升级率', '转交主管或二线的工单占比', '6%', '≤ 8%'],
    ],
    columnWeights: [1.15, 2.5, 0.9, 1.0],
    style: {
      headerBg: '#0F3645',
      headerColor: C.mint,
      rowBg: C.darkCard,
      altRowBg: '#10404F',
      borderColor: C.darkLine,
      borderWidth: 1,
      textColor: C.onDarkSoft,
      fontSize: 15.5,
      headerFontSize: 16,
      paddingX: 14,
      rowHeight: 56,
      headerHeight: 44,
      radius: 20,
      align: 'left',
    },
    shadow: darkShadow,
  });

  const indicatorCard = group(
    [
      cardBg(`${P}-ind-bg`, 660, 360, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-ind-icon`,
        name: '指标解读图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'chartLine',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-ind-title`,
        name: '指标解读标题',
        x: 80,
        y: 18,
        width: 540,
        height: 44,
        text: '指标怎么读？看趋势，也看结构',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-ind-t1`,
        name: '指标解读 1',
        x: 26,
        y: 78,
        width: 608,
        height: 58,
        text: '看趋势：一次解决率 6 周从 62% 升到 78%，说明流程改进有效。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-ind-t2`,
        name: '指标解读 2',
        x: 26,
        y: 140,
        width: 608,
        height: 58,
        text: '看结构：升级率 6%，要区分是权限不足还是能力不足。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      t({
        id: `${P}-ind-t3`,
        name: '指标解读 3',
        x: 26,
        y: 202,
        width: 608,
        height: 58,
        text: '看短板：社媒私信首响 132 秒，是本周最该补的环节。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      chipText({
        id: `${P}-ind-note`,
        name: '读指标原则',
        text: '原则：先看趋势，再看异常，最后落到一个可执行动作。',
        x: 26,
        y: 274,
        width: 608,
        height: 56,
        bg: '#0F3645',
        color: C.mint,
        fontSize: 16.5,
        fontWeight: 600,
        align: 'left',
        radius: 16,
        padding: 16,
      }),
    ],
    { id: `${P}-indicator`, name: '指标解读卡片', x: 1170, y: 215, width: 660, height: 360 },
  );

  const hsCsat = hotspot({
    id: `${P}-hs-csat`,
    name: '热点 · CSAT 怎么算',
    x: 1764,
    y: 226,
    width: 48,
    height: 48,
    label: 'CSAT 怎么算',
    tip: 'CSAT = 满意评价数 ÷ 有效评价总数 × 100%。建议在签收后 3 天、售后结案后各邀请一次评价，样本更有代表性。',
    color: C.gold,
    labelColor: C.deep,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsCsat, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const replayBtn = chipBtn({
    id: `${P}-replay`,
    label: '重播图表动画',
    x: 1170,
    y: 598,
    width: 250,
    height: 52,
    icon: 'play',
    tone: 'gold',
    fontSize: 19,
  });
  const replayToast = chipText({
    id: `${P}-toast`,
    name: '重播提示（初始隐藏）',
    text: '已重播：折线展开 + 4 条进度条填充',
    x: 1440,
    y: 598,
    width: 390,
    height: 52,
    bg: '#0F3645',
    color: C.onDarkSoft,
    fontSize: 16.5,
    fontWeight: 600,
    radius: 16,
    visible: false,
  });

  const actionCard = group(
    [
      cardBg(`${P}-act-bg`, 660, 260, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-act-icon`,
        name: '改进动作图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'target',
        color: C.coralBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-act-title`,
        name: '本周改进动作标题',
        x: 80,
        y: 18,
        width: 540,
        height: 44,
        text: '本周改进动作',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-act-r1`,
        name: '改进动作 1',
        x: 26,
        y: 78,
        width: 608,
        height: 40,
        text: '① 社媒私信增加自动首响话术，目标首响 ≤ 60 秒。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-r2`,
        name: '改进动作 2',
        x: 26,
        y: 126,
        width: 608,
        height: 40,
        text: '② 把高频 20 问做成快捷短语，压降平均处理时长。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-r3`,
        name: '改进动作 3',
        x: 26,
        y: 174,
        width: 608,
        height: 40,
        text: '③ 升级工单按“权限 / 能力”分类复盘，每周 1 次。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-note`,
        name: '改进动作提醒',
        x: 26,
        y: 220,
        width: 608,
        height: 30,
        text: '指标改善 = 一个动作 + 一个可验证的时限。',
        style: { fontSize: 16, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-action`, name: '本周改进动作卡片', x: 1170, y: 664, width: 660, height: 260 },
  );

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    trendChart,
    progressPanel,
    kpiTable,
    indicatorCard,
    hsCsat,
    replayBtn,
    replayToast,
    actionCard,
    prev,
    next,
    footer,
  );

  interact(replayBtn, 'click', [
    act.audio(AUDIO_CLICK),
    act.show(replayToast.id, 'fade'),
    act.play(trendChart.id, chartRevealClip.id),
    ...progressNodes.map((node, index) => act.play(node.id, progressClips[index].id)),
    act.wait(1900),
    act.hide(replayToast.id, 'fade'),
  ]);
  interact(hsCsat, 'click', [act.play(hsCsat.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  clickPop(replayBtn);
  hoverLift(indicatorCard);
  hoverLift(actionCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [trendChart, 'riseIn', 200, 580],
    [progressPanel, 'slideInRight', 260, 540],
    [kpiTable, 'riseIn', 320, 560],
    [indicatorCard, 'slideInRight', 380, 540],
    [hsCsat, 'zoomIn', 440, 400],
    [replayBtn, 'zoomIn', 460, 440],
    [actionCard, 'riseIn', 500, 540],
    [prev, 'fadeIn', 580, 420],
    [next, 'fadeIn', 600, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是客服 KPI 数据看板。左上是近 6 周一次解决率的面积折线图：从 62% 一路升到 78%，趋势向好。中间是四项过程指标：首响 30 秒达标率 92%、一次解决率 78%、满意度 CSAT 94%、升级率 6%。左下表格把 5 个常用指标的含义、本周期数值和行业参考放在一起：首响 FRT 26 秒、平均处理时长 AHT 6 分 40 秒、一次解决率 FCR 78%、满意度 CSAT 94%、升级率 6%。右上卡片给读指标的方法：看趋势、看结构、看短板、落到一个可执行动作；可以点其中的“CSAT 怎么算”热点。点“重播图表动画”可以重看折线展开和进度条填充。右下是本周的三条改进动作。',
    goal: '认识客服 5 个核心 KPI 的含义与参考值，学会“看趋势、看结构、看短板”的读表方法并转化为改进动作。',
    points: [
      '首响时长 FRT：首次回复客户的平均用时，本周期 26 秒。',
      '平均处理时长 AHT：从接通到给出方案，本周期 6 分 40 秒。',
      '一次解决率 FCR：首次接触即解决的比例，6 周从 62% 升到 78%。',
      '满意度 CSAT = 满意评价数 ÷ 有效评价总数，本周期 94%。',
      '升级率 6%：要区分“权限不足”还是“能力不足”，再定改进动作。',
    ],
    question: '为什么说“指标不是用来考核某个人，而是用来发现流程问题”？',
    answer: '只盯个人排名会诱导刷数字或瞒报；把指标当诊断工具，看趋势和结构，才能找到流程里卡住的环节并改进。',
    operation: '阅读折线图、进度条与 KPI 表格；点击「重播图表动画」重看折线展开与进度条填充；点击“CSAT 怎么算”热点查看计算方式；可点击右上卡片与右下卡片查看内容。',
    board: '客服 KPI：FRT 26 秒、AHT 6 分 40 秒、FCR 78%、CSAT 94%、升级率 6%；先看趋势再看结构，最后落到动作。',
    transition: '数据看完了，最后来一次团队投票：这些痛点里，你最想先解决哪一个？',
  });
  return p;
}

// ================================================================ 25 闯关 08 · 团队改进投票

function buildVotePage(): Page {
  const P = 'ecs25';
  const p = page('ecom-p25', '闯关 08 · 团队改进投票', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '18 / 互动投票 · LIVE VOTE');
  const title = pageTitle(`${P}-title`, '闯关 08 · 团队改进投票：先解决哪一个？');
  const sub = pageSub(`${P}-sub`, '投票选出你最想先解决的客服痛点；票数实时汇总，看看团队的共识在哪里。');
  const badge = pageBadge(P, '25');

  const voteOptions = [
    { key: 'a', text: 'A · 响应速度：首响再快一点', icon: 'zap', pick: 'A · 响应速度' },
    { key: 'b', text: 'B · 共情话术：少一点“官方腔”', icon: 'heart', pick: 'B · 共情话术' },
    { key: 'c', text: 'C · 售后权限：一线能当场拍板', icon: 'key', pick: 'C · 售后权限' },
    { key: 'd', text: 'D · 工单分流：别再转来转去', icon: 'layers', pick: 'D · 工单分流' },
    { key: 'e', text: 'E · 知识库：答案随手能查到', icon: 'book', pick: 'E · 知识库' },
  ];

  const optionHeading = t({
    id: `${P}-heading`,
    name: '投票说明文字',
    x: 90,
    y: 212,
    width: 720,
    height: 36,
    text: '你最想先解决哪一项？（可重复投票，票数实时累加）',
    style: { fontSize: 18.5, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  const totalExpr = 'max(1, ecom_vote_a + ecom_vote_b + ecom_vote_c + ecom_vote_d + ecom_vote_e)';
  const sumExpr = 'ecom_vote_a + ecom_vote_b + ecom_vote_c + ecom_vote_d + ecom_vote_e';

  const optionNodes: ButtonNode[] = voteOptions.map((opt, index) =>
    btn({
      id: `${P}-vote-${opt.key}`,
      name: `投票选项 ${opt.text}`,
      x: 90,
      y: 262 + index * 96,
      width: 720,
      height: 76,
      label: opt.text,
      icon: opt.icon,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#FFFFFF',
        hoverBackground: C.mintSoft,
        textColor: C.deep,
        fontSize: 20,
        fontWeight: 700,
        radius: 20,
        borderColor: C.mintLine,
        borderWidth: 2,
        paddingX: 22,
      },
    }),
  );

  const countNodes = voteOptions.map((opt, index) =>
    t({
      id: `${P}-count-${opt.key}`,
      name: `票数统计 · ${opt.text}`,
      x: 830,
      y: 262 + index * 96,
      width: 330,
      height: 76,
      text: `{{ecom_vote_${opt.key}}} 票 · {{round(ecom_vote_${opt.key} / ${totalExpr} * 100)}}%`,
      background: { type: 'solid', color: C.mintSoft, opacity: 1 },
      padding: 10,
      radius: 20,
      style: { fontFamily: FONT_NUM, fontSize: 22, fontWeight: 800, color: C.deep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  );

  const leadingExpr =
    "{{ecom_vote_b > ecom_vote_a && ecom_vote_b >= ecom_vote_c && ecom_vote_b >= ecom_vote_d && ecom_vote_b >= ecom_vote_e ? 'B · 共情话术' : ecom_vote_c > ecom_vote_a && ecom_vote_c > ecom_vote_b && ecom_vote_c >= ecom_vote_d && ecom_vote_c >= ecom_vote_e ? 'C · 售后权限' : ecom_vote_d > ecom_vote_a && ecom_vote_d > ecom_vote_b && ecom_vote_d > ecom_vote_c && ecom_vote_d >= ecom_vote_e ? 'D · 工单分流' : ecom_vote_e > ecom_vote_a && ecom_vote_e > ecom_vote_b && ecom_vote_e > ecom_vote_c && ecom_vote_e > ecom_vote_d ? 'E · 知识库' : 'A · 响应速度（或并列）'}}";

  const resultCard = group(
    [
      cardBg(`${P}-res-bg`, 640, 400, { radius: 24 }),
      icon({
        id: `${P}-res-icon`,
        name: '投票结果图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'chartBar',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-res-title`,
        name: '实时投票结果标题',
        x: 80,
        y: 18,
        width: 480,
        height: 44,
        text: '实时投票结果',
        style: { fontSize: 23, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-res-total-label`,
        name: '总票数标签',
        x: 28,
        y: 80,
        width: 584,
        height: 30,
        text: '当前总票数',
        style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-res-total`,
        name: '总票数动态大数字',
        x: 28,
        y: 110,
        width: 584,
        height: 86,
        text: `{{${sumExpr}}} 票`,
        style: { fontFamily: FONT_NUM, fontSize: 64, fontWeight: 800, color: C.tealDeep, valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `${P}-res-mine`,
        name: '我的选择动态文本',
        x: 28,
        y: 210,
        width: 584,
        height: 40,
        text: '我的选择：{{ecom_vote_pick}}',
        style: { fontSize: 20, fontWeight: 700, color: C.deep, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-res-leading`,
        name: '当前领先动态文本',
        x: 28,
        y: 256,
        width: 584,
        height: 40,
        text: `当前领先：${leadingExpr}`,
        style: { fontSize: 20, fontWeight: 700, color: C.goldDeep, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-res-note`,
        name: '投票备注',
        x: 28,
        y: 316,
        width: 584,
        height: 64,
        text: '可以反复点击选项累加票数，观察百分比与领先项的变化；票数只是“热度”，定优先级还要看影响与难度。',
        style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: `${P}-result`, name: '实时投票结果卡片', x: 1190, y: 215, width: 640, height: 400 },
  );

  const resetBtn = chipBtn({
    id: `${P}-reset`,
    label: '清空票数',
    x: 1190,
    y: 632,
    width: 220,
    height: 54,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const toggleBtn = chipBtn({
    id: `${P}-toggle`,
    label: '看投票说明',
    x: 1440,
    y: 632,
    width: 290,
    height: 54,
    icon: 'lightbulb',
    tone: 'teal',
    fontSize: 19,
  });
  const notePanel = chipText({
    id: `${P}-note-panel`,
    name: '投票说明面板（初始隐藏）',
    text: '说明：票数只是“问题的热度”，不是“方案的质量”。投票结束后，请用「影响人数 × 解决难度」把得票最高的 2 项排个优先级，再定本周动作。',
    x: 1190,
    y: 704,
    width: 640,
    height: 180,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 22,
    padding: 18,
    wrap: true,
    visible: false,
  });

  const gap1 = progress({
    id: `${P}-gap-frt`,
    name: '进度条 · 首响达标率',
    x: 500,
    y: 70,
    width: 510,
    height: 28,
    value: 92,
    orientation: 'horizontal',
    trackColor: '#E3F1EE',
    fillColor: C.teal,
    fillColor2: C.mint,
    radius: 14,
    showLabel: true,
    labelColor: C.deep,
    fontSize: 17,
    labelPosition: 'right',
  });
  const gap2 = progress({
    id: `${P}-gap-fcr`,
    name: '进度条 · 一次解决率',
    x: 500,
    y: 126,
    width: 510,
    height: 28,
    value: 78,
    orientation: 'horizontal',
    trackColor: '#E3F1EE',
    fillColor: C.goldDeep,
    fillColor2: C.gold,
    radius: 14,
    showLabel: true,
    labelColor: C.deep,
    fontSize: 17,
    labelPosition: 'right',
  });

  const gapPanel = group(
    [
      cardBg(`${P}-gap-bg`, 1040, 180, { radius: 24 }),
      icon({
        id: `${P}-gap-icon`,
        name: '团队现状图标',
        x: 24,
        y: 18,
        width: 42,
        height: 42,
        icon: 'target',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-gap-title`,
        name: '团队现状标题',
        x: 76,
        y: 16,
        width: 800,
        height: 40,
        text: '团队现状：两项最痛的指标（与上一页看板一致）',
        style: { fontSize: 20, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-gap-l1`,
        name: '首响达标率标签',
        x: 26,
        y: 70,
        width: 460,
        height: 28,
        text: '首响 30 秒达标率（目标 95%）',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      gap1,
      t({
        id: `${P}-gap-l2`,
        name: '一次解决率标签',
        x: 26,
        y: 126,
        width: 460,
        height: 28,
        text: '一次解决率（目标 85%）',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      gap2,
    ],
    { id: `${P}-gap-panel`, name: '团队现状指标面板', x: 90, y: 740, width: 1040, height: 180 },
  );

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    optionHeading,
    ...optionNodes,
    ...countNodes,
    resultCard,
    resetBtn,
    toggleBtn,
    notePanel,
    gapPanel,
    prev,
    next,
    footer,
  );

  optionNodes.forEach((node, index) => {
    const opt = voteOptions[index];
    clickPop(node);
    interact(node, 'click', [
      act.addVar(`ecom_vote_${opt.key}`, '1'),
      act.setVar('ecom_vote_pick', opt.pick),
      act.audio(AUDIO_CLICK),
    ]);
  });
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('ecom_vote_a', '0'),
    act.setVar('ecom_vote_b', '0'),
    act.setVar('ecom_vote_c', '0'),
    act.setVar('ecom_vote_d', '0'),
    act.setVar('ecom_vote_e', '0'),
    act.setVar('ecom_vote_pick', '未投票'),
    act.resetPage(),
  ]);
  interact(toggleBtn, 'click', [act.audio(AUDIO_CLICK), act.toggle(notePanel.id, 'rise')]);
  interact(p, 'pageEnter', [
    act.setVar('ecom_vote_a', '0'),
    act.setVar('ecom_vote_b', '0'),
    act.setVar('ecom_vote_c', '0'),
    act.setVar('ecom_vote_d', '0'),
    act.setVar('ecom_vote_e', '0'),
    act.setVar('ecom_vote_pick', '未投票'),
  ]);
  clickPop(resetBtn);
  clickPop(toggleBtn);
  hoverLift(resultCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [optionHeading, 'fadeIn', 190, 400],
    [optionNodes[0], 'slideInLeft', 220, 460],
    [optionNodes[1], 'slideInLeft', 250, 460],
    [optionNodes[2], 'slideInLeft', 280, 460],
    [optionNodes[3], 'slideInLeft', 310, 460],
    [optionNodes[4], 'slideInLeft', 340, 460],
    [countNodes[0], 'fadeIn', 260, 420],
    [countNodes[1], 'fadeIn', 290, 420],
    [countNodes[2], 'fadeIn', 320, 420],
    [countNodes[3], 'fadeIn', 350, 420],
    [countNodes[4], 'fadeIn', 380, 420],
    [resultCard, 'slideInRight', 300, 560],
    [resetBtn, 'zoomIn', 420, 440],
    [toggleBtn, 'zoomIn', 450, 440],
    [gapPanel, 'riseIn', 480, 520],
    [prev, 'fadeIn', 580, 420],
    [next, 'fadeIn', 600, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '闯关 08 是团队改进投票。左边有 5 个痛点：A 响应速度、B 共情话术、C 售后权限、D 工单分流、E 知识库。请大家点击自己最想先解决的一项；可以反复点击，票数会实时累加。每个选项右侧会动态显示票数和百分比，右上“实时投票结果”卡片会显示总票数、我的选择和当前领先项。注意：票数只是“问题的热度”，不是“方案的质量”。投票结束后，用“影响人数 × 解决难度”把前两名排出优先级，再定本周动作——可以点“看投票说明”展开方法。左下角是我们团队目前最痛的两项指标：首响达标率 92%（目标 95%）、一次解决率 78%（目标 85%），它们能帮你判断该投给谁。',
    goal: '参与一次实时投票，理解“票数热度”与“优先级”的区别，学会用影响与难度校准改进顺序。',
    points: [
      'A 响应速度 / B 共情话术 / C 售后权限 / D 工单分流 / E 知识库，五个选项可重复投票。',
      '实时统计：票数、百分比、总票数、我的选择与当前领先项都由变量驱动。',
      '团队现状：首响达标率 92%（目标 95%），一次解决率 78%（目标 85%）。',
      '票数只是热度；定优先级要结合影响人数与解决难度。',
      '点「清空票数」或重新进入页面即可重置投票。',
    ],
    question: '得票最高的选项，就一定应该最先做吗？',
    answer: '不一定。还要看影响多少人、问题是否可控、解决难度多大；用「影响 × 可行性」校准，才能选出真正的第一优先。',
    operation: '点击左侧 5 个选项按钮中的任意一项投票（可重复累加）；观察右侧票数、百分比与右上结果卡片变化；点击「清空票数」重置全部票数；点击「看投票说明」展开方法说明。',
    board: '投票统计由 5 个计票变量 + 1 个我的选择变量驱动；票数是热度，优先级 = 影响 × 可行性。',
    transition: '投票有了共识，下一章我们把现场记录写规范，并完成综合演练。',
  });
  return p;
}

// ================================================================ 27 投诉记录单填写

function buildRecordFillPage(): Page {
  const P = 'ecs27';
  const p = page('ecom-p27', '投诉记录单填写', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '19 / 实战练习 · RECORD SHEET');
  const title = pageTitle(`${P}-title`, '投诉记录单填写：把“说清楚”落到纸面上');
  const sub = pageSub(`${P}-sub`, '一份合格的记录单要做到：接手的人不看聊天记录，也能继续处理。');
  const badge = pageBadge(P, '27');

  const fill = fillBlank({
    id: `${P}-fill`,
    name: '投诉记录单填空题',
    x: 90,
    y: 215,
    width: 1040,
    height: 630,
    prefix: '随堂练习',
    question: '请阅读右侧对话摘录，补全《投诉记录单》的四个关键字段，再点「提交检查」。',
    blanks: [
      { id: `${P}-blank-1`, label: '① 订单尾号（4 位数字）', placeholder: '如：1234', answers: ['8846'], width: 220 },
      { id: `${P}-blank-2`, label: '② 顾客诉求（退货 / 换货 / 仅退款）', placeholder: '填一种诉求', answers: ['换货'], width: 230 },
      { id: `${P}-blank-3`, label: '③ 首次回应时限（小时数）', placeholder: '填数字', answers: ['2', '两', '二', '2小时', '2 小时'], width: 180 },
      { id: `${P}-blank-4`, label: '④ 处理完成后的闭环动作', placeholder: '填两个字', answers: ['回访', '回访确认', '电话回访', '回访顾客'], width: 220 },
    ],
    explanation: '记录单四要素要写全：谁（订单尾号 8846）、要什么（诉求换货）、多久回（L2 需 2 小时内首次回应）、怎么闭环（签收后 24 小时内回访确认）。',
    correctText: '记录单填写完整！抓到了关键信息。',
    wrongText: '还有字段没填对，回看右侧对话摘录再试试。',
    variableName: 'ecom_record_blank',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      inputBg: '#F0FBF9',
      inputBorder: C.mintLine,
      focusColor: C.teal,
      accent: C.tealDeep,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 20,
      questionSize: 25,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const bubble1 = chipText({
    id: `${P}-ex-bubble-1`,
    name: '对话摘录 · 顾客',
    text: '顾客 14:02：订单尾号 8846，收到的炒锅手柄断了，我要换货！',
    x: 26,
    y: 74,
    width: 608,
    height: 58,
    bg: C.coralPale,
    color: C.ink,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 16,
    padding: 14,
  });
  const bubble2 = chipText({
    id: `${P}-ex-bubble-2`,
    name: '对话摘录 · 客服',
    text: '客服 14:03：非常抱歉！我是客服小林，我来跟进处理。',
    x: 26,
    y: 142,
    width: 608,
    height: 58,
    bg: C.mintSoft,
    color: C.deep,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 16,
    padding: 14,
  });

  const exampleCard = group(
    [
      cardBg(`${P}-ex-bg`, 660, 420, { radius: 24 }),
      icon({
        id: `${P}-ex-icon`,
        name: '对话摘录图标',
        x: 24,
        y: 18,
        width: 42,
        height: 42,
        icon: 'message',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-ex-title`,
        name: '对话摘录标题',
        x: 76,
        y: 16,
        width: 560,
        height: 42,
        text: '范例：投诉记录单 · 对话摘录',
        style: { fontSize: 21, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      bubble1,
      bubble2,
      t({
        id: `${P}-ex-t1`,
        name: '摘录要点 1',
        x: 26,
        y: 214,
        width: 608,
        height: 34,
        text: '· 分级：L2 明显不满 → 2 小时内首次回应，24 小时内给方案',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-ex-t2`,
        name: '摘录要点 2',
        x: 26,
        y: 252,
        width: 608,
        height: 34,
        text: '· 处理：换货补发 → 顾客签收后 24 小时内回访确认',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      t({
        id: `${P}-ex-t3`,
        name: '摘录要点 3',
        x: 26,
        y: 290,
        width: 608,
        height: 34,
        text: '· 字段：订单尾号 8846 / 诉求换货 / 时限 2 小时 / 闭环回访',
        style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      chipText({
        id: `${P}-ex-chip`,
        name: '记录单四要素',
        text: '记录单四要素：订单尾号 · 顾客诉求 · 响应时限 · 闭环动作',
        x: 26,
        y: 338,
        width: 608,
        height: 62,
        bg: C.goldPale,
        color: C.goldInk,
        fontSize: 17,
        fontWeight: 700,
        align: 'left',
        radius: 16,
        padding: 14,
      }),
    ],
    { id: `${P}-example`, name: '范例对话摘录卡片', x: 1170, y: 215, width: 660, height: 420 },
  );

  const flipReader = flip({
    id: `${P}-flip-reader`,
    name: '翻转卡 · 记录单给谁看',
    x: 1170,
    y: 660,
    width: 320,
    height: 250,
    radius: 24,
    titleSize: 22,
    bodySize: 15.5,
    hint: '翻面',
    front: { title: '记录单\n记给谁看？', body: '点一下翻面看答案', background: C.deep, color: C.onDark, accent: C.mint },
    back: { title: '给接手的人', body: '记录单是给下一位接手同事看的：不看聊天记录，也能接着处理。', background: C.mintSoft, color: C.ink, accent: C.teal },
  });
  const flipBrief = flip({
    id: `${P}-flip-brief`,
    name: '翻转卡 · 写太简略会怎样',
    x: 1510,
    y: 660,
    width: 320,
    height: 250,
    radius: 24,
    titleSize: 22,
    bodySize: 15.5,
    hint: '翻面',
    front: { title: '写得太简略\n会怎样？', body: '点一下翻面看后果', background: C.tealDeep, color: C.onDark, accent: C.goldBright },
    back: { title: '重复劳动', body: '“顾客不满意，已处理”等于没记；接手人要重新翻聊天、重问顾客。', background: C.coralPale, color: C.ink, accent: C.coral },
  });

  const resetBtn = chipBtn({
    id: `${P}-reset`,
    label: '重置作答',
    x: 90,
    y: 870,
    width: 220,
    height: 52,
    icon: 'refresh',
    tone: 'plain',
    fontSize: 19,
  });
  const hintChip = chipText({
    id: `${P}-hint`,
    name: '填写提示',
    text: '提示：四个字段的答案都能在右侧对话摘录里找到；提交前先检查有没有错别字。',
    x: 340,
    y: 870,
    width: 740,
    height: 52,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 16.5,
    fontWeight: 600,
    align: 'left',
    radius: 18,
    padding: 18,
  });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    fill,
    exampleCard,
    flipReader,
    flipBrief,
    resetBtn,
    hintChip,
    prev,
    next,
    footer,
  );

  interact(flipReader, 'click', [act.audio(AUDIO_CLICK)]);
  interact(flipBrief, 'click', [act.audio(AUDIO_CLICK)]);
  interact(resetBtn, 'click', [act.stopAudio(), act.setVar('ecom_record_blank', ''), act.resetPage()]);
  interact(p, 'pageEnter', [act.setVar('ecom_record_blank', '')]);
  clickPop(resetBtn);
  hoverLift(flipReader);
  hoverLift(flipBrief);
  hoverLift(exampleCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [fill, 'riseIn', 200, 580],
    [exampleCard, 'slideInRight', 260, 560],
    [flipReader, 'zoomIn', 340, 480],
    [flipBrief, 'zoomIn', 400, 480],
    [resetBtn, 'zoomIn', 450, 440],
    [hintChip, 'fadeIn', 480, 420],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '这一页练“投诉记录单填写”。右侧是一段对话摘录：顾客 14:02 说订单尾号 8846，收到的炒锅手柄断了，要换货；客服 14:03 致歉并表明身份。请在左侧四个空里填出记录单的关键字段：① 订单尾号 8846；② 顾客诉求是换货；③ 这是 L2 明显不满，首次回应时限是 2 小时；④ 处理完成后的闭环动作是回访（签收后 24 小时内回访确认）。填完点「提交检查」，系统会告诉你哪些填对了，并给出解析；想重来点「重置作答」。右侧两张翻转卡可以翻面看“记录单给谁看”和“写得太简略会怎样”。',
    goal: '能从对话摘录中提取关键信息，完整填写投诉记录单的四要素：订单尾号、顾客诉求、响应时限与闭环动作。',
    points: [
      '订单尾号：8846（与顾客核对身份与订单）。',
      '顾客诉求：换货（不是退款，也不是仅退款）。',
      '响应时限：L2 需 2 小时内首次回应、24 小时内给方案。',
      '闭环动作：处理完成后 24 小时内回访确认。',
      '记录单是写给接手同事的：不看聊天记录也能继续处理。',
    ],
    question: '如果记录单只写“顾客不满意，已处理”，会给团队带来什么麻烦？',
    answer: '接手同事要重新翻聊天、重问顾客，重复劳动还容易答非所问；信息缺失也会让时效超时、责任不清。',
    operation: '在左侧四个输入框中填写答案，点击「提交检查」查看判定与解析；点击「重置作答」清空填写并重置本页；点击两张翻转卡可翻面查看说明。',
    board: '投诉记录单四要素：订单尾号 8846、诉求换货、L2 时限 2 小时、闭环回访。',
    transition: '记录单写规范了，下一位顾客来电时，来一次综合情景演练检验全课所学。',
  });
  return p;
}

// ================================================================ 28 综合情景演练

function buildFinalScenarioPage(): Page {
  const P = 'ecs28';
  const p = page('ecom-p28', '综合情景演练', { type: 'gradient', color: C.paper, color2: C.paper2, angle: 160 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '右上薄荷光晕',
    x: 1500,
    y: 0,
    width: 420,
    height: 380,
    fill: { type: 'solid', color: C.mint, opacity: 0.14 },
  });

  const kicker = pageKicker(`${P}-kicker`, '20 / 综合演练 · FINAL SCENARIO');
  const title = pageTitle(`${P}-title`, '综合情景演练：一通“要投诉”的电话');
  const sub = pageSub(`${P}-sub`, '把沟通四步法、售后政策与投诉分级放在一起用：先读情景，再选出最稳妥的第一步。');
  const badge = pageBadge(P, '28');

  const scenarioQuiz = quiz({
    id: `${P}-quiz`,
    name: '综合情景选择题',
    x: 90,
    y: 215,
    width: 1080,
    height: 600,
    prefix: '综合情景题',
    question: '顾客来电：“你们发错货了，害我活动没赶上，我要投诉！”此时最稳妥的第一步是？',
    options: [
      { id: `${P}-opt-a`, text: '立刻承诺“全额退款 + 赔偿”，先稳住顾客情绪', correct: false },
      { id: `${P}-opt-b`, text: '先致歉并确认事实（订单、收货、错发商品），再按规则给出方案与时限', correct: true },
      { id: `${P}-opt-c`, text: '告诉顾客“发错货是仓库的问题，请联系仓库”', correct: false },
      { id: `${P}-opt-d`, text: '直接转接主管，让主管来处理', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '四步法：先共情致歉，再澄清事实，给方案与时限，最后闭环回访。未经核实就承诺赔偿或直接转交，都会让客户觉得被推诿。',
    correctText: '处理顺序正确！',
    wrongText: '再想想：哪一步既接住了情绪，又没有越过事实与权限？',
    variableName: 'ecom_final_quiz',
    style: {
      questionColor: C.ink,
      textColor: C.ink,
      cardBg: '#FFFFFF',
      cardBorder: C.rule,
      optionBg: '#F3FBFA',
      optionHoverBg: C.mintSoft,
      accent: C.tealDeep,
      correctColor: C.green,
      wrongColor: C.red,
      fontSize: 18.5,
      questionSize: 26,
      radius: 22,
    },
    shadow: cardShadow,
  });

  const hintChip = chipText({
    id: `${P}-hint`,
    name: '答题口诀',
    text: '答题口诀：先情绪 → 再事实 → 给方案（含时限）→ 闭环；不越权承诺、不转嫁责任。',
    x: 90,
    y: 836,
    width: 1080,
    height: 60,
    bg: C.mintPale,
    color: C.deep,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 18,
    padding: 18,
  });

  const decomposeCard = group(
    [
      cardBg(`${P}-dc-bg`, 620, 340, { radius: 24 }),
      icon({
        id: `${P}-dc-icon`,
        name: '四步法拆解图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'layers',
        color: C.tealDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.mintSoft },
        radius: 12,
      }),
      t({
        id: `${P}-dc-title`,
        name: '四步法拆解标题',
        x: 80,
        y: 18,
        width: 500,
        height: 44,
        text: '四步法拆解这道题',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-dc-r1`,
        name: '拆解 1',
        x: 26,
        y: 78,
        width: 568,
        height: 46,
        text: '① 倾听 + 共情：先致歉，承认“活动没赶上”的失落。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: `${P}-dc-r2`,
        name: '拆解 2',
        x: 26,
        y: 136,
        width: 568,
        height: 46,
        text: '② 澄清事实：订单号、收货信息、错发商品拍照。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: `${P}-dc-r3`,
        name: '拆解 3',
        x: 26,
        y: 194,
        width: 568,
        height: 46,
        text: '③ 给方案与时限：补发 / 退款，说明多久到账。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      t({
        id: `${P}-dc-r4`,
        name: '拆解 4',
        x: 26,
        y: 252,
        width: 568,
        height: 46,
        text: '④ 闭环回访：确认收到补发，再邀请评价。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: `${P}-decompose`, name: '四步法拆解卡片', x: 1210, y: 215, width: 620, height: 340 },
  );

  const redlinesCard = group(
    [
      cardBg(`${P}-rl-bg`, 620, 345, { fill: '#FFF9F6', stroke: C.coralLine, radius: 24 }),
      icon({
        id: `${P}-rl-icon`,
        name: '三条红线图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'warning',
        color: C.coralDeep,
        strokeWidth: 2.1,
        background: { type: 'solid', color: C.coralPale },
        radius: 12,
      }),
      t({
        id: `${P}-rl-title`,
        name: '三条红线标题',
        x: 80,
        y: 18,
        width: 460,
        height: 44,
        text: '三条红线，绝不能踩',
        style: { fontSize: 22, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-rl-r1`,
        name: '红线 1',
        x: 26,
        y: 78,
        width: 568,
        height: 40,
        text: '✘ 不越权承诺：规则外的赔偿需主管审批。',
        style: { fontSize: 17.5, fontWeight: 600, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-rl-r2`,
        name: '红线 2',
        x: 26,
        y: 130,
        width: 568,
        height: 40,
        text: '✘ 不转嫁责任：“仓库 / 快递的问题”不是答案。',
        style: { fontSize: 17.5, fontWeight: 600, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-rl-r3`,
        name: '红线 3',
        x: 26,
        y: 182,
        width: 568,
        height: 40,
        text: '✘ 不泄露隐私：不公开顾客手机号、地址。',
        style: { fontSize: 17.5, fontWeight: 600, color: C.coralDeep, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      chipText({
        id: `${P}-rl-note`,
        name: '依据提醒',
        text: '依据：《电子商务法》《消费者权益保护法》与平台规则；涉及人身安全、食品安全的问题按 L4 立即上报。',
        x: 26,
        y: 240,
        width: 568,
        height: 78,
        bg: '#FFFFFF',
        color: C.body,
        fontSize: 15.5,
        fontWeight: 600,
        align: 'left',
        radius: 16,
        padding: 14,
        wrap: true,
      }),
    ],
    { id: `${P}-redlines`, name: '三条红线卡片', x: 1210, y: 575, width: 620, height: 345 },
  );

  const hsLegal = hotspot({
    id: `${P}-hs-legal`,
    name: '热点 · 处置依据',
    x: 1764,
    y: 590,
    width: 48,
    height: 48,
    label: '处置依据',
    tip: '法律与平台规则是底线：《消费者权益保护法》要求如实告知、依法赔付；《电子商务法》要求平台与商家保障消费者知情权。涉及人身安全、食品安全等按 L4 立即上报负责人。',
    color: C.coral,
    labelColor: C.deep,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const hsPulse = animate(hsLegal, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 });

  const { prev, next } = navButtons(P);
  const footer = footerLine(P);

  add(
    p,
    glowA,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    scenarioQuiz,
    hintChip,
    decomposeCard,
    redlinesCard,
    hsLegal,
    prev,
    next,
    footer,
  );

  interact(hsLegal, 'click', [act.play(hsLegal.id, hsPulse.id), act.audio(AUDIO_CLICK)]);
  hoverLift(decomposeCard);
  hoverLift(redlinesCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [scenarioQuiz, 'riseIn', 200, 580],
    [hintChip, 'fadeIn', 280, 420],
    [decomposeCard, 'slideInRight', 300, 560],
    [redlinesCard, 'slideInRight', 380, 560],
    [hsLegal, 'zoomIn', 460, 400],
    [prev, 'fadeIn', 560, 420],
    [next, 'fadeIn', 580, 420],
    [footer, 'fadeIn', 620, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);

  richNotes(p, {
    minutes: 2,
    script:
      '这是一次综合情景演练。情景是：顾客来电说“你们发错货了，害我活动没赶上，我要投诉！”请看左侧选择题，选出最稳妥的第一步。正确答案是 B：先致歉并确认事实（订单、收货、错发商品），再按规则给出方案与时限。A 未经核实就承诺全额退款加赔偿，越权也容易兑现不了；C 把责任推给仓库，是转嫁责任；D 直接转交主管，缺少自己的承接。右侧两张卡片分别是“四步法拆解这道题”和“三条红线，绝不能踩”，还可以点“处置依据”热点了解法律与平台规则。',
    goal: '在综合情景中正确运用“先情绪、再事实、给方案、后闭环”的顺序，并识别越权承诺、转嫁责任、泄露隐私三条红线。',
    points: [
      '正确顺序：共情致歉 → 确认事实（订单 / 收货 / 错发商品）→ 给方案与时限 → 闭环回访。',
      '不越权承诺：规则外的赔偿需主管审批。',
      '不转嫁责任：不能把问题推给仓库或快递。',
      '不泄露隐私：不公开顾客手机号与地址。',
      '涉及人身安全、食品安全按 L4 立即上报。',
    ],
    question: '“先核实事实”会不会让正在气头上的顾客更生气？',
    answer: '不会。关键是“先共情再核实”：先致歉、说明你在帮他解决问题，再用简短问题确认订单与错发情况，顾客会感到被认真对待。',
    operation: '在左侧综合情景题中点击选项作答并查看解析；阅读右侧四步法拆解与三条红线；点击“处置依据”热点查看法律与平台规则说明；用底部按钮翻页。',
    board: '综合情景：先情绪 → 再事实 → 给方案（含时限）→ 闭环；三条红线：不越权、不转嫁、不泄露。',
    transition: '最后一关是终极挑战：规则与隐私多选题，选出所有正确做法。',
  });
  return p;
}

// ================================================================ 29 终极挑战 · 规则与隐私多选题

function buildFinalMultiPage(): Page {
  const P = 'ecs29';
  const p = page('ecom-p29', '终极挑战 · 规则与隐私多选题', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 520,
    width: 680,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '右上珊瑚光晕',
    x: 1260,
    y: 0,
    width: 620,
    height: 480,
    fill: { type: 'solid', color: C.coral, opacity: 0.08 },
  });

  const kicker = pageKicker(`${P}-kicker`, '21 / 终极挑战 · FINAL CHALLENGE', C.goldBright);
  const title = pageTitle(`${P}-title`, '终极挑战：规则与隐私多选题', C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, '选出所有正确做法（多选），全部选对才算通过；点击选项勾选，再点“提交答案”。', C.onDarkSoft);
  const badge = pageBadge(P, '29', true);

  const multiQuiz = quiz({
    id: `${P}-quiz`,
    name: '规则与隐私多选题',
    x: 90,
    y: 215,
    width: 1080,
    height: 560,
    prefix: '多选题 · 2 分',
    question: '以下哪些做法符合电商客服的规则与隐私要求？（多选）',
    options: [
      { id: `${P}-opt-a`, text: '承诺 48 小时内给出处理结果，并按时兑现', correct: true },
      { id: `${P}-opt-b`, text: '用“好评返现”换取顾客删除差评', correct: false },
      { id: `${P}-opt-c`, text: '退换货先核验商品是否完好，再按规则受理', correct: true },
      { id: `${P}-opt-d`, text: '把顾客手机号发到内部群里让大家帮忙联系', correct: false },
    ],
    multi: true,
    checkMode: 'submit',
    explanation: 'A 承诺要按时兑现，说到做到；C 退换货先核验完好，符合规则。B“好评返现”违反平台评价规则；D 泄露顾客手机号违反个人信息保护要求，群内沟通应使用脱敏信息。',
    correctText: '全部选对！规则与隐私都过关。',
    wrongText: '还有选项判断有误：想想“返现换好评”和“手机号发群”的风险。',
    variableName: 'ecom_final_multi',
    style: {
      questionColor: C.onDark,
      textColor: C.onDark,
      cardBg: C.darkCard,
      cardBorder: C.darkLine,
      optionBg: '#17485A',
      optionHoverBg: '#1F5B70',
      accent: C.goldBright,
      correctColor: C.mint,
      wrongColor: C.coralBright,
      fontSize: 18.5,
      questionSize: 25,
      radius: 22,
    },
    shadow: darkShadow,
  });

  const hintChip = chipText({
    id: `${P}-hint`,
    name: '多选提示',
    text: '提示：多选题要逐项判断——“好评返现”与“泄露手机号”都触碰了红线。',
    x: 90,
    y: 800,
    width: 1080,
    height: 60,
    bg: '#0F3645',
    color: C.onDarkSoft,
    fontSize: 17,
    fontWeight: 600,
    align: 'left',
    radius: 18,
    padding: 18,
  });

  const countdown = timer({
    id: `${P}-timer`,
    name: '60 秒挑战倒计时',
    x: 1210,
    y: 215,
    width: 320,
    height: 130,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！',
    style: { color: C.onDark, bg: C.darkCard, borderColor: C.darkLine, accent: C.goldBright, fontSize: 40, radius: 22 },
    shadow: darkShadow,
  });
  const timerNote = t({
    id: `${P}-timer-note`,
    name: '计时器说明',
    x: 1550,
    y: 215,
    width: 280,
    height: 130,
    text: '60 秒限时 · 点击计时器开始；超时也能继续，重在判断准确。',
    style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true, valign: 'middle' },
  });

  const rewardChips = ['规则意识', '隐私保护', '承诺兑现'].map((label, index) =>
    chipText({
      id: `${P}-reward-chip-${index + 1}`,
      name: `奖励关键词 ${index + 1}`,
      text: label,
      x: 26 + index * 194,
      y: 150,
      width: 180,
      height: 50,
      bg: '#0F3645',
      color: C.mint,
      fontSize: 17,
      fontWeight: 700,
      radius: 16,
    }),
  );

  const rewardCard = group(
    [
      cardBg(`${P}-reward-bg`, 620, 250, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-reward-icon`,
        name: '通关奖励图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'trophy',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-reward-title`,
        name: '通关奖励标题',
        x: 80,
        y: 18,
        width: 500,
        height: 44,
        text: '通关奖励：服务守门人徽章',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-reward-text`,
        name: '通关奖励说明',
        x: 26,
        y: 78,
        width: 568,
        height: 56,
        text: '答对全部选项并点亮徽章：说明你既懂规则，也守隐私。',
        style: { fontSize: 17.5, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
      }),
      ...rewardChips,
      t({
        id: `${P}-reward-note`,
        name: '徽章备注',
        x: 26,
        y: 210,
        width: 568,
        height: 28,
        text: '徽章会记入通关成绩。',
        style: { fontSize: 15.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-reward`, name: '通关奖励卡片', x: 1210, y: 365, width: 620, height: 250 },
  );

  const claimBtn = chipBtn({
    id: `${P}-claim`,
    label: '领取通关徽章',
    x: 1210,
    y: 640,
    width: 290,
    height: 56,
    icon: 'star',
    tone: 'gold',
    fontSize: 20,
  });
  const badgeBanner = banner({
    id: `${P}-badge`,
    name: '徽章点亮横幅（初始隐藏）',
    x: 1210,
    y: 712,
    width: 620,
    height: 90,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'check',
    iconColor: C.green,
    text: '已点亮「服务守门人」徽章！',
    textColor: C.greenDark,
    fontSize: 20,
  });

  const progressLabel = t({
    id: `${P}-pg-label`,
    name: '挑战进度标签',
    x: 1210,
    y: 818,
    width: 620,
    height: 28,
    text: '本课挑战进度',
    style: { fontSize: 16.5, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const progressBar = progress({
    id: `${P}-pg-bar`,
    name: '挑战进度条',
    x: 1210,
    y: 852,
    width: 620,
    height: 28,
    value: 97,
    orientation: 'horizontal',
    trackColor: '#1B4B5B',
    fillColor: C.gold,
    fillColor2: C.goldBright,
    radius: 14,
    showLabel: true,
    labelColor: C.onDark,
    fontSize: 16,
    labelPosition: 'right',
  });

  const confetti = effect({
    id: `${P}-confetti`,
    name: '徽章彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 46,
    speed: 0.9,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const { prev, next } = navButtons(P, true);
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    multiQuiz,
    hintChip,
    countdown,
    timerNote,
    rewardCard,
    claimBtn,
    badgeBanner,
    progressLabel,
    progressBar,
    confetti,
    prev,
    next,
    footer,
  );

  interact(claimBtn, 'click', [
    act.audio(AUDIO_SUCCESS),
    act.show(badgeBanner.id, 'pop'),
    act.show(`${P}-confetti`, 'none'),
  ]);
  clickPop(claimBtn);
  hoverLift(rewardCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [multiQuiz, 'riseIn', 200, 580],
    [hintChip, 'fadeIn', 280, 420],
    [countdown, 'slideInRight', 240, 520],
    [timerNote, 'fadeIn', 280, 400],
    [rewardCard, 'slideInRight', 340, 560],
    [claimBtn, 'zoomIn', 440, 460],
    [progressLabel, 'fadeIn', 480, 400],
    [progressBar, 'fadeIn', 500, 420],
    [prev, 'fadeIn', 580, 420],
    [next, 'fadeIn', 600, 420],
    [footer, 'fadeIn', 640, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);
  startLoop(glowB, 'pulseLoop', 0, 4200);

  richNotes(p, {
    minutes: 2,
    script:
      '终极挑战是一道多选题：以下哪些做法符合电商客服的规则与隐私要求？请逐项判断：A 承诺 48 小时内给出处理结果并按时兑现——正确，承诺了就要做到；B 用“好评返现”换取顾客删除差评——错误，违反平台评价规则；C 退换货先核验商品是否完好，再按规则受理——正确；D 把顾客手机号发到内部群里让大家帮忙联系——错误，泄露顾客个人信息。注意多选题要点击选项勾选（可以多选），选完后点“提交答案”判题。也可以点击右上角 60 秒计时器给自己限时。答完后点“领取通关徽章”，点亮“服务守门人”徽章并撒彩带。',
    goal: '在终极多选中综合检验规则意识与隐私保护意识，做到“承诺兑现、先验后受理、不诱导好评、不泄露隐私”。',
    points: [
      'A 正确：承诺的处理时限必须按时兑现。',
      'B 错误：“好评返现”违反平台评价规则，也伤害信任。',
      'C 正确：退换货先核验商品完好，再按规则受理。',
      'D 错误：顾客手机号属于个人信息，群内沟通应使用脱敏信息。',
      '多选答题：先勾选多个选项，再点「提交答案」；答完可领取「服务守门人」徽章。',
    ],
    question: '为什么“好评返现”看起来解决了差评，实际上却是红线？',
    answer: '它诱导顾客作出不真实评价，违反平台规则，一旦被识别会面临处罚；更关键的是掩盖了真实问题，让服务永远无法改进。',
    operation: '点击选项勾选（可多选），点击「提交答案」查看判定与解析；点击计时器可开始 60 秒倒计时；点击「领取通关徽章」点亮徽章横幅并播放彩带与通关提示音。',
    board: '终极多选：A 承诺兑现 ✔、B 好评返现 ✘、C 先验后受理 ✔、D 手机号发群 ✘。',
    transition: '通关啦！最后一页，把全课收成一张图、一份行动清单，点亮结业礼花。',
  });
  return p;
}

// ================================================================ 30 课程总结与行动号召

function buildSummaryPage(): Page {
  const P = 'ecs30';
  const p = page('ecom-p30', '课程总结与行动号召', { type: 'gradient', color: C.deep, color2: C.deep3, angle: 150 });

  const glowA = shape('ellipse', {
    id: `${P}-glow-a`,
    name: '左下薄荷光晕',
    x: 0,
    y: 520,
    width: 680,
    height: 520,
    fill: { type: 'solid', color: C.mint, opacity: 0.08 },
  });
  const glowB = shape('ellipse', {
    id: `${P}-glow-b`,
    name: '右上金色光晕',
    x: 1320,
    y: 0,
    width: 600,
    height: 460,
    fill: { type: 'solid', color: C.gold, opacity: 0.09 },
  });

  const kicker = pageKicker(`${P}-kicker`, '22 / 总结与行动 · TAKE ACTION', C.goldBright);
  const title = pageTitle(`${P}-title`, '课程总结：把 30 页变成明天就能做的 3 件事', C.onDark, 1490);
  const sub = pageSub(`${P}-sub`, '一张图记住全课，一个清单带走行动；完成离场小调查，再点亮结业礼花。', C.onDarkSoft);
  const badge = pageBadge(P, '30', true);

  const mapCard = group(
    [
      cardBg(`${P}-map-bg`, 800, 370, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-map-icon`,
        name: '全课地图图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'book',
        color: C.goldBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-map-title`,
        name: '全课地图标题',
        x: 80,
        y: 18,
        width: 600,
        height: 44,
        text: '一张图记住全课',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-map-l1`,
        name: '全课地图 1',
        x: 26,
        y: 78,
        width: 748,
        height: 46,
        text: '沟通：四步法（倾听 → 共情 → 澄清 → 闭环）+ 3F 倾听 + 5W1H',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.45, wrap: true },
      }),
      t({
        id: `${P}-map-l2`,
        name: '全课地图 2',
        x: 26,
        y: 138,
        width: 748,
        height: 46,
        text: '售后：七日无理由 & 三包 → 六步流程（受理 → 核实 → 定责 → 方案 → 执行 → 回访）',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.45, wrap: true },
      }),
      t({
        id: `${P}-map-l3`,
        name: '全课地图 3',
        x: 26,
        y: 198,
        width: 748,
        height: 46,
        text: '投诉：L1–L4 分级响应 → 先接情绪再定责 → 两幕现场决策',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.45, wrap: true },
      }),
      t({
        id: `${P}-map-l4`,
        name: '全课地图 4',
        x: 26,
        y: 258,
        width: 748,
        height: 46,
        text: '实战：工单分流 → 差评挽回 → 规则预测 → KPI 看板 → 记录单与综合演练',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.45, wrap: true },
      }),
      chipText({
        id: `${P}-map-note`,
        name: '方法总结',
        text: '方法：先分类，再定级，给选项，守时限。',
        x: 26,
        y: 316,
        width: 748,
        height: 42,
        bg: '#0F3645',
        color: C.mint,
        fontSize: 16.5,
        fontWeight: 600,
        align: 'left',
        radius: 14,
        padding: 12,
      }),
    ],
    { id: `${P}-map`, name: '全课知识地图卡片', x: 90, y: 215, width: 800, height: 370 },
  );

  const actionCard = group(
    [
      cardBg(`${P}-act-bg`, 800, 250, { fill: C.darkCard, stroke: C.darkLine, radius: 24, shadow: darkShadow }),
      icon({
        id: `${P}-act-icon`,
        name: '行动清单图标',
        x: 24,
        y: 20,
        width: 44,
        height: 44,
        icon: 'target',
        color: C.coralBright,
        strokeWidth: 2.1,
        background: { type: 'solid', color: '#1B5265' },
        radius: 12,
      }),
      t({
        id: `${P}-act-title`,
        name: '行动清单标题',
        x: 80,
        y: 18,
        width: 600,
        height: 44,
        text: '明天的行动清单',
        style: { fontSize: 22, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.35 },
      }),
      t({
        id: `${P}-act-r1`,
        name: '行动清单 1',
        x: 26,
        y: 76,
        width: 748,
        height: 40,
        text: '① 今天：把“倾听 → 共情 → 澄清 → 闭环”写在工位便签上。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-r2`,
        name: '行动清单 2',
        x: 26,
        y: 124,
        width: 748,
        height: 40,
        text: '② 本周：用 5W1H 模板重写一次投诉记录，并请主管点评。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-r3`,
        name: '行动清单 3',
        x: 26,
        y: 172,
        width: 748,
        height: 40,
        text: '③ 本月：对照 KPI 看板，选 1 个短板指标做 2 周改进实验。',
        style: { fontSize: 18, fontWeight: 500, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.45 },
      }),
      t({
        id: `${P}-act-note`,
        name: '行动清单备注',
        x: 26,
        y: 214,
        width: 748,
        height: 28,
        text: '行动 = 具体动作 + 可验证时限。',
        style: { fontSize: 15.5, fontWeight: 600, color: C.mint, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
    ],
    { id: `${P}-action`, name: '行动清单卡片', x: 90, y: 605, width: 800, height: 250 },
  );

  const stampBtn = chipBtn({
    id: `${P}-stamp-btn`,
    label: '盖上结业章',
    x: 90,
    y: 870,
    width: 250,
    height: 52,
    icon: 'check',
    tone: 'gold',
    fontSize: 19,
  });
  const stampText = chipText({
    id: `${P}-stamp-text`,
    name: '结业认证文本（初始隐藏）',
    text: '✔ 结业认证：电商客服实战 · 30 页通关',
    x: 360,
    y: 870,
    width: 530,
    height: 52,
    bg: C.mintSoft,
    color: C.deep,
    fontSize: 18,
    fontWeight: 700,
    visible: false,
  });

  const feedbackQuiz = quiz({
    id: `${P}-feedback`,
    name: '离场小调查（不计分）',
    x: 910,
    y: 215,
    width: 920,
    height: 540,
    prefix: '离场小调查 · 不计分',
    question: '学完本课，你最想马上用在工位上的技能是？',
    options: [
      { id: `${P}-opt-a`, text: '先接情绪再处理：用共情话术回应投诉', correct: true },
      { id: `${P}-opt-b`, text: '售后政策地图：分清 7 天无理由与三包', correct: false },
      { id: `${P}-opt-c`, text: '投诉分级与首响时效', correct: false },
      { id: `${P}-opt-d`, text: '工单分流与差评挽回五步', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '这是一道不计分的小调查，没有标准答案——选你最想在工位马上用起来的那一项，就是你的学习收获。',
    correctText: '收到你的选择！',
    wrongText: '没有对错，再选一次也可以。',
    variableName: 'ecom_feedback_pick',
    style: {
      questionColor: C.onDark,
      textColor: C.onDark,
      cardBg: C.darkCard,
      cardBorder: C.darkLine,
      optionBg: '#17485A',
      optionHoverBg: '#1F5B70',
      accent: C.goldBright,
      correctColor: C.mint,
      wrongColor: C.coralBright,
      fontSize: 18.5,
      questionSize: 25,
      radius: 22,
    },
    shadow: darkShadow,
  });

  const fireBtn = chipBtn({
    id: `${P}-fire`,
    label: '点亮结业礼花',
    x: 910,
    y: 780,
    width: 300,
    height: 58,
    icon: 'sparkles',
    tone: 'gold',
    fontSize: 20,
  });
  const restartBtn = chipBtn({
    id: `${P}-restart`,
    label: '重新学习',
    x: 1230,
    y: 780,
    width: 280,
    height: 58,
    icon: 'refresh',
    tone: 'dark',
    fontSize: 20,
  });
  const coverBtn = chipBtn({
    id: `${P}-cover`,
    label: '回到封面',
    x: 1530,
    y: 780,
    width: 300,
    height: 58,
    icon: 'home',
    tone: 'mint',
    fontSize: 20,
  });

  const claimBanner = banner({
    id: `${P}-claim`,
    name: '结业礼花横幅（初始隐藏）',
    x: 910,
    y: 852,
    width: 920,
    height: 68,
    bg: C.greenPale,
    border: C.greenLine,
    icon: 'sparkles',
    iconColor: C.green,
    text: '本课共 30 页，大约 60 分钟　｜　结业礼花已点亮，继续加油！',
    textColor: C.greenDark,
    fontSize: 19,
  });

  const confetti = effect({
    id: `${P}-confetti`,
    name: '结业礼花彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.goldBright, C.coralBright, C.mint, '#6FE6B4', '#FFFFFF'],
    count: 60,
    speed: 0.9,
    size: 1.1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  const prev = chipBtn({
    id: `${P}-prev`,
    label: '上一页',
    x: 90,
    y: 952,
    width: 150,
    height: 50,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'dark',
    fontSize: 18,
    radius: 25,
  });
  const footer = footerLine(P, C.onDarkMuted);

  add(
    p,
    glowA,
    glowB,
    kicker,
    title,
    sub,
    badge.pill,
    badge.label,
    mapCard,
    actionCard,
    stampBtn,
    stampText,
    feedbackQuiz,
    fireBtn,
    restartBtn,
    coverBtn,
    claimBanner,
    confetti,
    prev,
    footer,
  );

  interact(stampBtn, 'click', [act.audio(AUDIO_CLICK), act.show(stampText.id, 'pop')]);
  interact(fireBtn, 'click', [act.audio(AUDIO_SUCCESS), act.show(claimBanner.id, 'pop'), act.show(`${P}-confetti`, 'none')]);
  interact(restartBtn, 'click', [act.stopAudio(), act.restart()]);
  interact(coverBtn, 'click', [act.audio(AUDIO_CLICK), act.goto('ecom-p01')]);
  interact(prev, 'click', [act.prev()]);
  clickPop(stampBtn);
  clickPop(fireBtn);
  clickPop(restartBtn);
  clickPop(coverBtn);
  clickPop(prev);
  hoverLift(mapCard);
  hoverLift(actionCard);

  enterList([
    [kicker, 'riseIn', 0, 460],
    [title, 'riseIn', 70, 580],
    [sub, 'fadeIn', 140, 460],
    [badge.pill, 'fadeIn', 160, 360],
    [badge.label, 'fadeIn', 160, 360],
    [mapCard, 'riseIn', 200, 580],
    [actionCard, 'riseIn', 260, 560],
    [stampBtn, 'zoomIn', 340, 460],
    [feedbackQuiz, 'slideInRight', 280, 560],
    [fireBtn, 'zoomIn', 400, 460],
    [restartBtn, 'zoomIn', 430, 460],
    [coverBtn, 'zoomIn', 460, 460],
    [prev, 'fadeIn', 560, 420],
    [footer, 'fadeIn', 600, 420],
  ]);
  startLoop(glowA, 'glow-breathe', 0, 3400);
  startLoop(glowB, 'glow-breathe', 0, 4200);

  richNotes(p, {
    minutes: 2,
    script:
      '最后一页，我们用一张图把全课收个尾：沟通是四步法——倾听、共情、澄清、闭环，加上 3F 倾听和 5W1H；售后先分清七日无理由与三包，再走六步流程；投诉按 L1 到 L4 分级响应，先接情绪再定责；实战部分练了工单分流、差评挽回、规则预测、KPI 看板和记录单、综合演练。方法就一句话：先分类、再定级、给选项、守时限。请带走“明天的行动清单”：今天把四步法写在工位便签上，本周用 5W1H 重写一次投诉记录，本月对照 KPI 看板选一个短板做 2 周改进实验。最后，请完成右侧离场小调查（不计分），点“盖上结业章”，再点“点亮结业礼花”——恭喜结业！',
    goal: '回顾全课知识地图与行动清单，完成离场小调查并领取结业庆祝，把课堂方法转化为工位行动。',
    points: [
      '全课主线：沟通四步法 → 售后规则与六步流程 → 投诉分级与处置 → 实战闯关 → 行业案例与 KPI。',
      '方法一句话：先分类，再定级，给选项，守时限。',
      '行动清单：今天写便签、本周重写记录单、本月做 1 个 KPI 改进实验。',
      '离场小调查不计分、没有标准答案，选你最想用起来的技能即可。',
      '点击「盖上结业章」「点亮结业礼花」：本课共 30 页，大约 60 分钟，恭喜结业。',
    ],
    question: '回到工位后，你打算用哪一个小动作，让今天学的内容“不白学”？',
    answer: '选一个 24 小时内能完成的小动作（例如：把四步法写在便签、用 5W1H 重写一条记录），做完再对照结果复盘，学习才真正落地。',
    operation: '点击「盖上结业章」显示结业认证；在右侧离场小调查中选择一项（不计分）；点击「点亮结业礼花」播放彩带与结业横幅；点击「重新学习」从头开始；点击「回到封面」返回第 1 页；点击「上一页」返回第 29 页。',
    board: '课程总结：一张图（沟通 / 售后 / 投诉 / 实战）+ 行动清单 3 条 + 结业庆祝；本课共 30 页，大约 60 分钟。',
    transition: '课程到这里全部结束：带着四步法、分级意识和行动清单回到工位，祝你成为更专业的电商客服。',
  });
  return p;
}

// ================================================================ 项目导出

export function createEcommerceServiceTemplate(): Project {
  const pages: Page[] = [
    buildCoverPage(),
    chapterPage(CHAPTERS[0]),
    buildRolePage(),
    buildMethodPage(),
    buildFlowGamePage(),
    chapterPage(CHAPTERS[1]),
    buildEmpathyPage(),
    buildListenPage(),
    buildMoleGamePage(),
    chapterPage(CHAPTERS[2]),
    buildPolicyPage(),
    buildAfterSortPage(),
    buildMemoryGamePage(),
    chapterPage(CHAPTERS[3]),
    buildTierPage(),
    buildCaseBranchPage(),
    buildBlitzGamePage(),
    chapterPage(CHAPTERS[4]),
    buildTicketMatchPage(),
    buildReviewSavePage(),
    buildCodePredictPage(),
    chapterPage(CHAPTERS[5]),
    buildIndustryCasePage(),
    buildKpiDashboardPage(),
    buildVotePage(),
    chapterPage(CHAPTERS[6]),
    buildRecordFillPage(),
    buildFinalScenarioPage(),
    buildFinalMultiPage(),
    buildSummaryPage(),
  ];

  const variables = vars(
    ['ecom_comm_step', '0'],
    ['ecom_flow_step', '0'],
    ['ecom_flow_wrong', '0'],
    ['ecom_empathy', '5'],
    ['ecom_empathy_quiz', ''],
    ['ecom_mole_hits', '0'],
    ['ecom_policy_quiz', ''],
    ['ecom_sort_after', ''],
    ['ecom_match_memory', ''],
    ['ecom_mem_flips', '0'],
    ['ecom_case_stage', '1'],
    ['ecom_case_pick', ''],
    ['ecom_case_s1', '0'],
    ['ecom_case_s2', '0'],
    ['ecom_blitz_round', '1'],
    ['ecom_blitz_score', '0'],
    ['ecom_blitz_state', ''],
    ['ecom_match_ticket', ''],
    ['ecom_save_step', '0'],
    ['ecom_save_wrong', '0'],
    ['ecom_code_quiz', ''],
    ['ecom_vote_a', '0'],
    ['ecom_vote_b', '0'],
    ['ecom_vote_c', '0'],
    ['ecom_vote_d', '0'],
    ['ecom_vote_e', '0'],
    ['ecom_vote_pick', '未投票'],
    ['ecom_record_blank', ''],
    ['ecom_final_quiz', ''],
    ['ecom_final_multi', ''],
    ['ecom_feedback_pick', ''],
  );

  const project = makeProject({
    name: '电商客服实战：沟通、售后与投诉处理',
    description:
      '面向电商客服岗位的 30 页互动实战课件：涵盖沟通四步法、3F 倾听与 5W1H、售后政策与六步流程、投诉分级与情景决策、工单分流、差评挽回、KPI 看板与综合演练，内置 8 个互动闯关与 9 道计分练习。',
    templateId: 'ecommerce-service',
    pages,
    variables,
    assets: buildAssets(),
  });

  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-ecom-star', '服务新星', '连续 2 题首次作答正确', 'sparkles', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-ecom-listen', '倾听达人', '3 题以上首答正确率 80%', 'mic', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-ecom-nohint', '零提示通关', '2 题无提示一次答对', 'target', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-ecom-combo', '连击高手', '单次达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-ecom-retry', '越挫越勇', '2 次失误后仍完成作答', 'refresh', { kind: 'retryRecovery', count: 2 }),
      badge('badge-ecom-master', '服务大师', '累计表现分达到 400', 'trophy', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-ecom-adv', '资深顾问', '经验等级达到 Lv.2', 'graduationCap', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-ecom-all', '全能客服', '完成全部必答题目', 'shield', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-ecom-1', '课程导航', 'ecom-p02'),
      pathNode('lp-ecom-2', '沟通基本功', 'ecom-p06'),
      pathNode('lp-ecom-3', '售后处理', 'ecom-p10'),
      pathNode('lp-ecom-4', '投诉升级', 'ecom-p14'),
      pathNode('lp-ecom-5', '实战闯关', 'ecom-p18'),
      pathNode('lp-ecom-6', '行业案例', 'ecom-p22'),
      pathNode('lp-ecom-7', '复盘结课', 'ecom-p26'),
    ],
    chapters: {
      'ecom-p02': { index: '01', total: '07', title: '课程导航', subtitle: '学习目标、议程与通关路线' },
      'ecom-p06': { index: '02', total: '07', title: '沟通基本功', subtitle: '倾听、共情与 5W1H 澄清' },
      'ecom-p10': { index: '03', total: '07', title: '售后处理', subtitle: '退换货规则与六步流程' },
      'ecom-p14': { index: '04', total: '07', title: '投诉与升级', subtitle: '分级响应、情景决策与抢答' },
      'ecom-p18': { index: '05', total: '07', title: '实战闯关', subtitle: '分流配对、差评挽回与规则预测' },
      'ecom-p22': { index: '06', total: '07', title: '行业案例与数据', subtitle: '三类行业售后与 KPI 看板' },
      'ecom-p26': { index: '07', total: '07', title: '复盘与结课', subtitle: '记录单、综合演练与课程总结' },
    },
    transitions: {
      'ecom-p03': 'slideLeft',
      'ecom-p04': 'slideUp',
      'ecom-p05': 'zoom',
      'ecom-p07': 'slideRight',
      'ecom-p08': 'wipe',
      'ecom-p09': 'slideUp',
      'ecom-p11': 'circle',
      'ecom-p12': 'push',
      'ecom-p13': 'flip',
      'ecom-p15': 'slideDown',
      'ecom-p16': 'cube',
      'ecom-p17': 'blinds',
      'ecom-p19': 'slideLeft',
      'ecom-p20': 'zoom',
      'ecom-p21': 'slideRight',
      'ecom-p23': 'circle',
      'ecom-p24': 'wipe',
      'ecom-p25': 'slideUp',
      'ecom-p27': 'flip',
      'ecom-p28': 'push',
      'ecom-p29': 'cube',
    },
    practice: ['ecs30-feedback'],
    goalCard: {
      title: '目标：独立处理 10 类电商客诉',
      points: ['掌握沟通四步法与共情话术', '理清退换货与三包规则', '完成 8 个互动闯关与综合演练'],
      minutes: 60,
      rewardPreview: '「金牌客服」通关认证 · 8 枚能力徽章',
    },
    hook: { text: '客户一句“我要投诉”，你先回哪一句？', x: 104, y: 856, width: 760, height: 64, fill: '#F4B740', color: '#0B2A33' },
  });
  return project;
}
