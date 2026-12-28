/**
 * 内置模板：项目交付 SOP：从签约到验收的 7 步
 *
 * 模板定位：工程蓝图 / 流程手册风格的企业新员工培训与流程规范演示。
 * 配色：深蓝 #1E3A5F 蓝图底色、安全橙 #F97316 安全提示、纸白卡片与低透明度网格线；
 * 全流程 7 步划分为「准备 01–02 / 执行 03–05 / 验收 06–07」三个阶段。
 *
 * 页面结构（共 10 页，流程与数据均为教学示例）：
 * 01 封面 — 工程蓝图网格、超大 SOP 01 编号、七步 chevron 流程速览与「开始执行」入口；
 * 02 流程全景 — 横向七步 stepper（点击写变量 sop_step）、三阶段标签、角色分工卡与里程碑 hotspot；
 * 03 角色分工与协作机制 — RACI 职责表、交付周期柱状图、工程蓝图 SVG 图示、沟通要点 flipCard 与协作热点；
 * 04 启动前检查清单 — 6 项可点击检查（每项仅计一次）、5 分钟倒计时、动态计数、「全部确认」的 branch + wait 判断与可重置清单；
 * 05 执行要点 — 接洽立项 / 方案确认 / 过程执行 / 风险管理四标签页、交付物目录 codeBlock、风险 flipCard 与执行三原则；
 * 06 验收标准 — 交付物验收 table、三阶段 progress、UAT 与签署确认单 hotspot、四组连线 matching；
 * 07 交付数据看板 — 项目健康度雷达图、验收与里程碑插画、延期天数 slider 与 branch 风险分级、fillBlank 与 timer；
 * 08 异常处理 — 菱形判断 + 是/否分支决策树、三类异常场景按钮切换处理方案卡、升级机制 flipCard 与动态场景编号；
 * 09 演练与小结 — 流程顺序 quizChoice、七步拖拽排序 sortable、四条要点卡、彩带 effect，以及「重新演练」与「回到封面」；
 * 10 常见问题与通关演练 — 复盘 stepper、综合 quizChoice、异常 matching、验收冲刺 sortable、分层行动计划与通关按钮组。
 *
 * 使用到的新能力：chart、image、slider、fillBlank、stepper、sortable、matching、codeBlock、tabs、flipCard、table、progress、
 * hotspot、timer、quizChoice、effect、内嵌 SVG 素材与 WAV 提示音、动态文本 {{变量}}、act.branch、act.wait 与多种转场。
 */

import type { ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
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

// ---------------------------------------------------------------- 配色与通用样式
/** 工程蓝图配色：深蓝、安全橙、纸白与状态色 */
const C = {
  navy: '#1E3A5F',
  navyDeep: '#142A45',
  navyDark: '#0F2238',
  navySoft: '#2B4C78',
  blue: '#2563EB',
  blueSoft: '#DBEAFE',
  blueLine: '#93C5FD',
  orange: '#F97316',
  orangeDark: '#C2410C',
  orangeSoft: '#FFF1E6',
  orangeLight: '#FDBA74',
  green: '#059669',
  greenDark: '#065F46',
  greenSoft: '#D1FAE5',
  red: '#DC2626',
  redDark: '#B91C1C',
  redSoft: '#FEF2F2',
  bg: '#F4F7FB',
  bg2: '#E7EEF7',
  card: '#FFFFFF',
  ink: '#14263D',
  body: '#334155',
  muted: '#64748B',
  rule: '#D7E0EC',
  track: '#E2E8F0',
  onDark: '#F8FAFC',
  onDarkSoft: '#C7D6EA',
  onDarkMuted: '#94A3B8',
} as const;

/** 纸白卡片柔和投影 */
const cardShadow = { enabled: true, color: '#142A45', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.1 };

/** 七步交付流程（全模板统一的步骤名称与图标） */
const SEVEN_STEPS = [
  { title: '签约交底', desc: '核对合同范围\n确认双方干系人', icon: 'file' },
  { title: '项目立项', desc: '组建项目团队\n冻结里程碑计划', icon: 'flag' },
  { title: '方案确认', desc: '评审实施方案\n锁定验收标准', icon: 'layers' },
  { title: '过程执行', desc: '按周交付成果\n同步进展与风险', icon: 'settings' },
  { title: '联调测试', desc: 'UAT 用例验证\n缺陷闭环跟踪', icon: 'target' },
  { title: '客户验收', desc: '签署验收确认单\n完成上线切换', icon: 'check' },
  { title: '复盘移交', desc: '归档项目资料\n移交客户成功', icon: 'refresh' },
] as const;

/**
 * 蓝图网格背景：用低透明度细线组成 8×5 网格，垫在页面最底层。
 * dark 为 true 时用于深色封面，否则用于浅色内容页。
 */
function gridOverlay(id: string, dark: boolean): GroupNode {
  const color = dark ? '#9CC3F5' : '#1E3A5F';
  const opacity = dark ? 0.1 : 0.055;
  const children: SceneNode[] = [];
  for (let i = 1; i < 8; i += 1) {
    children.push(
      shape('rect', {
        id: `${id}-v${i}`,
        name: `蓝图竖向网格线 ${i}`,
        x: i * 240 - 1,
        y: 0,
        width: 2,
        height: 1080,
        fill: { type: 'solid', color, opacity },
      }),
    );
  }
  for (let j = 1; j < 5; j += 1) {
    children.push(
      shape('rect', {
        id: `${id}-h${j}`,
        name: `蓝图横向网格线 ${j}`,
        x: 0,
        y: j * 216 - 1,
        width: 1920,
        height: 2,
        fill: { type: 'solid', color, opacity },
      }),
    );
  }
  return group(children, { id, name: dark ? '蓝图网格背景（深色）' : '蓝图网格背景', x: 0, y: 0, width: 1920, height: 1080 });
}

/** 页面右上角页码 */
function pageNum(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `页码 ${text}`,
    x: 1620,
    y: 76,
    width: 180,
    height: 34,
    text,
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: dark ? C.onDarkMuted : C.muted,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 页面栏目眉标 */
function kicker(id: string, text: string, dark = false): TextNode {
  return t({
    id,
    name: `栏目眉标 · ${text}`,
    x: 120,
    y: 70,
    width: 1200,
    height: 32,
    text,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? C.orangeLight : C.orangeDark,
      letterSpacing: 4,
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
}

/** 内容页统一主标题（52px 粗体，宽 1400 内单行） */
function pageTitle(id: string, text: string, width = 1400): TextNode {
  return t({
    id,
    name: `页面标题 · ${text}`,
    x: 120,
    y: 104,
    width,
    height: 74,
    text,
    style: {
      fontSize: 52,
      fontWeight: 800,
      color: C.ink,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
}

type ButtonTone = 'orange' | 'navy' | 'ghost';

/** 统一风格的动作按钮（圆角胶囊，hover 上浮） */
function actionBtn(input: {
  id: string;
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: ButtonTone;
  fontSize?: number;
  hoverEffect?: ButtonNode['hoverEffect'];
}): ButtonNode {
  const height = input.height ?? 64;
  const tone = input.tone ?? 'navy';
  const palette =
    tone === 'orange'
      ? { background: C.orange, hoverBackground: '#FB923C', textColor: C.ink, borderColor: C.orange, borderWidth: 0 }
      : tone === 'ghost'
        ? { background: C.card, hoverBackground: '#EFF6FF', textColor: C.navy, borderColor: C.navy, borderWidth: 2 }
        : { background: C.navy, hoverBackground: C.navySoft, textColor: C.onDark, borderColor: C.navy, borderWidth: 0 };
  return btn({
    id: input.id,
    name: input.name,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: input.hoverEffect ?? 'lift',
    style: {
      ...palette,
      fontSize: input.fontSize ?? 24,
      fontWeight: 700,
      radius: Math.round(height / 2),
      paddingX: 24,
    },
  });
}

/** 内容页统一底部导航：上一页（act.prev）+ 下一页（act.next）+ 中间操作提示 */
function navNodes(prefix: string, hint: string): SceneNode[] {
  const prev = actionBtn({
    id: `${prefix}-prev`,
    name: '上一页按钮',
    label: '上一页',
    x: 120,
    y: 924,
    width: 200,
    height: 64,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 23,
  });
  interact(prev, 'click', [act.prev()]);
  const next = actionBtn({
    id: `${prefix}-next`,
    name: '下一页按钮',
    label: '下一页',
    x: 1520,
    y: 924,
    width: 280,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 25,
  });
  interact(next, 'click', [act.next()]);
  const hintNode = t({
    id: `${prefix}-nav-hint`,
    name: '导航提示',
    x: 352,
    y: 938,
    width: 1136,
    height: 36,
    text: hint,
    style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  return [prev, next, hintNode];
}

/** 为按钮挂上「按下缩放、松开复位」的手动片段与交互，增强按压反馈 */
function addPressFeedback(node: SceneNode): void {
  const clip = animate(node, 'pop', { trigger: 'manual', duration: 220 });
  interact(node, 'pressDown', [act.play(node.id, clip.id)]);
  interact(node, 'pressUp', [act.stop(node.id, clip.id, true)]);
}

/** 内容页隐藏的快捷键提示文本，可配合 pageEnter 自动出现或 hover 触发 */
function hintTip(
  id: string,
  name: string,
  text: string,
  x: number,
  y: number,
  width: number,
  height = 32,
  align: 'left' | 'center' | 'right' = 'left',
): TextNode {
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    visible: false,
    style: { fontSize: 16, fontWeight: 600, color: C.muted, align, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'sop-cover',
    '封面',
    { type: 'gradient', color: C.navyDeep, color2: C.navy, angle: 140 },
    { type: 'fade', duration: 560, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('cv-grid', true);

  // 右侧工程蓝图主视觉：同心圆环 + 超大 SOP 01 编号
  const ring = shape('ellipse', {
    id: 'cv-ring',
    name: '蓝图外圆环',
    x: 1200,
    y: 100,
    width: 560,
    height: 560,
    fill: { type: 'none' },
    stroke: { color: '#60A5FA', width: 2, opacity: 0.26 },
  });
  const ringInner = shape('ellipse', {
    id: 'cv-ring-inner',
    name: '蓝图内圆环',
    x: 1280,
    y: 180,
    width: 400,
    height: 400,
    fill: { type: 'none' },
    stroke: { color: C.orange, width: 1.5, opacity: 0.4 },
  });
  const bigSop = t({
    id: 'cv-big-sop',
    name: '超大编号 SOP',
    x: 1320,
    y: 170,
    width: 440,
    height: 100,
    text: 'SOP',
    style: {
      fontSize: 84,
      fontWeight: 900,
      color: C.orange,
      letterSpacing: 14,
      align: 'right',
      valign: 'middle',
      lineHeight: 1.1,
      wrap: false,
    },
  });
  const bigNum = t({
    id: 'cv-big-num',
    name: '超大编号 01',
    x: 1160,
    y: 276,
    width: 600,
    height: 292,
    text: '01',
    style: {
      fontSize: 252,
      fontWeight: 900,
      color: C.onDark,
      align: 'right',
      valign: 'middle',
      lineHeight: 1,
      wrap: false,
      letterSpacing: -2,
    },
  });
  const ringNote = t({
    id: 'cv-ring-note',
    name: '主视觉说明',
    x: 1400,
    y: 580,
    width: 340,
    height: 32,
    text: '交付流程手册 · 2026 版',
    style: {
      fontSize: 18,
      fontWeight: 600,
      color: C.blueLine,
      align: 'right',
      valign: 'middle',
      letterSpacing: 2,
      wrap: false,
      lineHeight: 1.3,
    },
  });

  // 左侧标题区
  const kick = kicker('cv-kicker', '企业交付学院 · 新员工必修', true);
  const title = t({
    id: 'cv-title',
    name: '封面主标题',
    x: 120,
    y: 186,
    width: 1000,
    height: 132,
    text: '项目交付 SOP',
    style: {
      fontSize: 104,
      fontWeight: 900,
      color: C.onDark,
      lineHeight: 1.15,
      valign: 'middle',
      wrap: false,
    },
  });
  const sub = t({
    id: 'cv-sub',
    name: '封面副标题',
    x: 124,
    y: 332,
    width: 900,
    height: 76,
    text: '从签约到验收的 7 步',
    style: {
      fontSize: 48,
      fontWeight: 700,
      color: C.orangeLight,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const desc = t({
    id: 'cv-desc',
    name: '封面导语',
    x: 124,
    y: 430,
    width: 820,
    height: 120,
    text: '把复杂项目拆成 7 个可执行、可检查、可验收的步骤；适用于项目经理、交付工程师与客户成功团队的新人带教。',
    style: { fontSize: 26, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.75, wrap: true },
  });

  // 七步流程 chevron 速览（三阶段配色）
  const flowChildren: SceneNode[] = [
    t({
      id: 'cv-phase-1',
      name: '阶段标签 · 准备',
      x: 8,
      y: 2,
      width: 320,
      height: 30,
      text: '准备阶段 · 01–02',
      style: { fontSize: 18, fontWeight: 700, color: C.blueLine, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'cv-phase-2',
      name: '阶段标签 · 执行',
      x: 480,
      y: 2,
      width: 320,
      height: 30,
      text: '执行阶段 · 03–05',
      style: { fontSize: 18, fontWeight: 700, color: C.orangeLight, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
    t({
      id: 'cv-phase-3',
      name: '阶段标签 · 验收',
      x: 1188,
      y: 2,
      width: 320,
      height: 30,
      text: '验收阶段 · 06–07',
      style: { fontSize: 18, fontWeight: 700, color: '#6EE7B7', letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
    }),
  ];
  SEVEN_STEPS.forEach((step, index) => {
    const x = index * 236;
    const isExecute = index >= 2 && index <= 4;
    const bg = index < 2 ? C.blue : isExecute ? C.orange : '#047857';
    const textColor = isExecute ? C.ink : '#FFFFFF';
    flowChildren.push(
      shape('chevron', {
        id: `cv-step-${index + 1}`,
        name: `七步速览 ${index + 1} ${step.title}`,
        x,
        y: 48,
        width: 258,
        height: 96,
        fill: { type: 'solid', color: bg },
        stroke: { color: bg, width: 0 },
      }),
      t({
        id: `cv-step-${index + 1}-text`,
        name: `步骤 ${index + 1} 文字`,
        x: x + 28,
        y: 76,
        width: 168,
        height: 40,
        text: `0${index + 1} ${step.title}`,
        style: {
          fontSize: 20,
          fontWeight: 800,
          color: textColor,
          align: 'center',
          valign: 'middle',
          wrap: false,
          lineHeight: 1.3,
          letterSpacing: 1,
        },
      }),
    );
  });
  const flowGroup = group(flowChildren, {
    id: 'cv-flow',
    name: '七步流程速览',
    x: 120,
    y: 676,
    width: 1680,
    height: 148,
  });

  // 主操作区
  const cta = actionBtn({
    id: 'cv-start',
    name: '开始执行按钮',
    label: '开始执行',
    x: 124,
    y: 900,
    width: 300,
    height: 76,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 28,
  });
  interact(cta, 'click', [act.next()]);
  const ctaPress = animate(cta, 'pop', { trigger: 'manual', duration: 220 });
  interact(cta, 'hoverEnter', [act.show('sop-cv-cta-tip', 'fade')]);
  interact(cta, 'hoverLeave', [act.hide('sop-cv-cta-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('cv-start', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('cv-start', ctaPress.id, true)]);

  const fullBtn = btn({
    id: 'cv-fullscreen',
    name: '全屏演示按钮',
    x: 448,
    y: 900,
    width: 250,
    height: 76,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'none',
    style: {
      background: '#17365C',
      hoverBackground: '#224B7D',
      textColor: C.onDark,
      fontSize: 24,
      fontWeight: 600,
      radius: 38,
      borderColor: '#5B86B8',
      borderWidth: 2,
      paddingX: 24,
    },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  const fullPress = animate(fullBtn, 'pop', { trigger: 'manual', duration: 220 });
  interact(fullBtn, 'doubleClick', [act.audio('sop-chime', false)]);
  interact(fullBtn, 'hoverEnter', [act.show('sop-cv-quick-tip', 'fade')]);
  interact(fullBtn, 'hoverLeave', [act.hide('sop-cv-quick-tip', 'fade')]);
  interact(fullBtn, 'pressDown', [act.play('cv-fullscreen', fullPress.id)]);
  interact(fullBtn, 'pressUp', [act.stop('cv-fullscreen', fullPress.id, true)]);
  animate(fullBtn, 'hoverLift');

  const hint = t({
    id: 'cv-hint',
    name: '操作提示',
    x: 720,
    y: 922,
    width: 500,
    height: 36,
    text: '点击「开始执行」进入流程全景 · 共 10 页',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const quickTip = t({
    id: 'sop-cv-quick-tip',
    name: '快捷键与课程地图提示',
    x: 1080,
    y: 118,
    width: 640,
    height: 44,
    text: '快捷键：F 全屏 · 1 直达流程全景 · H 显示本提示 · 点击空白收起',
    visible: false,
    background: { type: 'solid', color: '#17365C' },
    radius: 22,
    padding: 4,
    style: {
      fontSize: 16,
      fontWeight: 600,
      color: C.blueLine,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
    },
  });
  const ctaTip = t({
    id: 'sop-cv-cta-tip',
    name: '开始执行按钮悬停提示',
    x: 124,
    y: 856,
    width: 760,
    height: 34,
    text: '点击「开始执行」进入流程全景 · 也可以按 1 跳转 · 双击「全屏演示」可试听提示音',
    visible: false,
    style: { fontSize: 18, fontWeight: 600, color: C.orangeLight, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const cvHotspot = hotspot({
    id: 'sop-cv-hotspot',
    name: '热点 · 课程地图',
    x: 1250,
    y: 584,
    width: 52,
    height: 52,
    label: '课程地图',
    tip: '本课共 10 页：7 个交付步骤划分为准备（01–02）、执行（03–05）、验收（06–07）三个阶段；第 3 页讲角色分工，第 7 页看交付数据看板，第 10 页通关演练。',
    color: C.orange,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const coverMeta = t({
    id: 'sop-cv-meta',
    name: '封面课程规格说明',
    x: 124,
    y: 558,
    width: 1000,
    height: 32,
    text: '本课共 10 页 · 7 个步骤 / 3 个阶段 · 含 2 张原创蓝图 SVG、3 段内嵌提示音与 3 关通关演练，流程与数据均为教学示例',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const footer = t({
    id: 'cv-footer',
    name: '封面页脚',
    x: 120,
    y: 1008,
    width: 1680,
    height: 30,
    text: '交付流程手册 · 7 个步骤 · 3 个阶段 · 适用于项目经理 / 交付工程师 / 客户成功',
    style: { fontSize: 18, color: '#7F98B8', align: 'center', valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('cv-num', '01 / 10', true);

  add(p, grid, ring, ringInner, bigSop, bigNum, ringNote, kick, cvHotspot, title, sub, desc, coverMeta, flowGroup, cta, fullBtn, quickTip, ctaTip, hint, footer, num);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(cvHotspot, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 420 });
  animate(title, 'riseIn');
  animate(sub, 'riseIn');
  animate(desc, 'fadeIn');
  animate(coverMeta, 'fadeIn');
  animate(flowGroup, 'slideInLeft');
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 200 });

  interact(p, 'pageEnter', [act.wait(900), act.show('sop-cv-quick-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('sop-overview')], { key: '1' });
  interact(p, 'keyDown', [act.show('sop-cv-quick-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-cv-quick-tip', 'fade'), act.hide('sop-cv-cta-tip', 'fade')]);

  richNotes(p, {
    minutes: 1,
    opening: true,
    script:
      '欢迎大家进入《项目交付 SOP》新员工培训。这一课把从签约到验收的交付过程拆成 7 个标准步骤，并划分为准备、执行、验收三个阶段，页面下方就是七步速览。请学员先记住主线：先交底立项，再方案确认与执行，最后验收复盘。点击「开始执行」进入流程全景，投影时可按「全屏演示」或按 F 键；本模板共 10 页，流程与数据均为教学示例。',
    goal: '建立对七步交付流程、三个阶段与 10 页课程地图的整体认知，明确本课的学习路线。',
    points: [
      '七步主线：签约交底、项目立项、方案确认、过程执行、联调测试、客户验收、复盘移交。',
      '三个阶段：准备 01–02、执行 03–05、验收 06–07，颜色分别为蓝、橙、绿。',
      '课程地图：后续依次覆盖角色分工、启动检查、执行要点、验收标准、数据看板、异常处理与通关演练。',
      '操作方式：点击「开始执行」进入下一页，按 F 全屏，按 1 直达流程全景，按 H 显示快捷键提示。',
    ],
    question: '七个交付步骤中，哪两步属于准备阶段？哪两步属于验收阶段？',
    answer: '准备阶段是 01 签约交底、02 项目立项；验收阶段是 06 客户验收、07 复盘移交；执行阶段是 03 方案确认、04 过程执行、05 联调测试。',
    operation: '点击「开始执行」进入流程全景；点击右侧「课程地图」热点查看 10 页路线；投影时点击「全屏演示」或按 F；按 1 可直接跳到第 2 页；点击空白画布可收起顶部提示。',
    transition: '接下来进入流程全景，用一张图看清七个步骤、三个阶段与三个关键里程碑。',
    board: '口诀：先交底、再立项，方案确认后执行；联调测试过验收，复盘移交才算完。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 流程全景
function buildOverviewPage(): Page {
  const p = page(
    'sop-overview',
    '流程全景',
    { type: 'gradient', color: C.bg, color2: C.bg2, angle: 160 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('ov-grid', false);
  const kick = kicker('ov-kicker', '流程全景 · PROCESS MAP');
  const title = pageTitle('ov-title', '七个步骤，三个阶段，一张图看清', 1140);
  const num = pageNum('ov-num', '02 / 10');
  const current = t({
    id: 'ov-current',
    name: '当前聚焦步骤（动态文本）',
    x: 1290,
    y: 120,
    width: 490,
    height: 48,
    text: '当前聚焦：第 {{sop_step + 1}} 步',
    background: { type: 'solid', color: C.navy },
    radius: 24,
    padding: 4,
    style: {
      fontSize: 24,
      fontWeight: 700,
      color: C.onDark,
      align: 'center',
      valign: 'middle',
      wrap: false,
      lineHeight: 1.3,
      letterSpacing: 1,
    },
  });
  const lead = t({
    id: 'ov-lead',
    name: '流程说明',
    x: 122,
    y: 186,
    width: 1100,
    height: 30,
    text: '点击步骤条任意步骤可切换高亮；准备 01–02 · 执行 03–05 · 验收 06–07',
    style: { fontSize: 20, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const ovTip = hintTip(
    'sop-ov-tip',
    '流程全景快捷键提示',
    'F 全屏 · 1 角色分工 · 2 数据看板 · 点击空白收起',
    1290,
    182,
    510,
    32,
    'right',
  );

  // 步骤条面板
  const panelBg = shape('roundRect', {
    id: 'ov-panel-bg',
    name: '流程面板底板',
    x: 120,
    y: 232,
    width: 1680,
    height: 286,
    radius: 24,
    fill: { type: 'linear', color: '#FFFFFF', color2: '#F7FAFE', angle: 160, opacity: 1 },
    stroke: { color: C.rule, width: 2 },
    shadow: cardShadow,
  });
  const stageTags = [
    { id: 'ov-stage-1', text: '准备阶段 · 01–02', x: 271, bg: C.blueSoft, color: '#1D4ED8' },
    { id: 'ov-stage-2', text: '执行阶段 · 03–05', x: 860, bg: '#FFEDD5', color: C.orangeDark },
    { id: 'ov-stage-3', text: '验收阶段 · 06–07', x: 1448, bg: C.greenSoft, color: C.greenDark },
  ].map((stage) =>
    t({
      id: stage.id,
      name: `阶段标签 · ${stage.text}`,
      x: stage.x,
      y: 248,
      width: 200,
      height: 32,
      text: stage.text,
      background: { type: 'solid', color: stage.bg },
      radius: 16,
      padding: 4,
      style: {
        fontSize: 18,
        fontWeight: 700,
        color: stage.color,
        align: 'center',
        valign: 'middle',
        wrap: false,
        lineHeight: 1.3,
      },
    }),
  );

  const stepNode = stepper({
    id: 'ov-stepper',
    name: '七步交付流程步骤条',
    x: 136,
    y: 288,
    width: 1648,
    height: 218,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'sop_step',
    steps: SEVEN_STEPS.map((step, index) => ({
      id: `ov-step-${index + 1}`,
      title: step.title,
      desc: step.desc,
      icon: step.icon,
    })),
    style: {
      accent: C.orange,
      doneColor: C.green,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.orangeSoft,
      borderColor: C.rule,
      titleSize: 20,
      descSize: 16,
      radius: 16,
    },
  });

  // 角色分工卡
  const roles = [
    {
      id: 'pm',
      name: '项目经理',
      tag: '统筹计划 · 风险 · 客户沟通',
      desc: '负责项目计划、资源协调与客户沟通；主持周会与里程碑评审，第一时间升级风险。',
      iconName: 'briefcase',
      accent: C.navy,
      tint: C.blueSoft,
    },
    {
      id: 'engineer',
      name: '交付工程师',
      tag: '方案落地 · 部署 · 测试',
      desc: '负责方案落地、环境部署与联调测试；维护问题清单，按日同步进度与阻塞。',
      iconName: 'settings',
      accent: C.orangeDark,
      tint: '#FFEDD5',
    },
    {
      id: 'success',
      name: '客户成功',
      tag: '客户对接 · 验收 · 续约',
      desc: '负责客户侧沟通、培训与验收推动；跟踪满意度，完成资料移交与复盘。',
      iconName: 'users',
      accent: C.greenDark,
      tint: C.greenSoft,
    },
  ] as const;

  const roleCards = roles.map((role, index) =>
    group(
      [
        shape('roundRect', {
          id: `ov-role-${role.id}-bg`,
          name: `${role.name}卡片底板`,
          x: 0,
          y: 0,
          width: 536,
          height: 184,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        icon({
          id: `ov-role-${role.id}-icon`,
          name: `${role.name}图标`,
          x: 26,
          y: 22,
          width: 56,
          height: 56,
          icon: role.iconName,
          color: role.accent,
          strokeWidth: 2.2,
          background: { type: 'solid', color: role.tint },
          radius: 16,
        }),
        t({
          id: `ov-role-${role.id}-title`,
          name: `${role.name}标题`,
          x: 100,
          y: 16,
          width: 400,
          height: 40,
          text: role.name,
          style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `ov-role-${role.id}-tag`,
          name: `${role.name}职责标签`,
          x: 100,
          y: 58,
          width: 410,
          height: 28,
          text: role.tag,
          style: { fontSize: 18, fontWeight: 600, color: role.accent, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ov-role-${role.id}-desc`,
          name: `${role.name}职责说明`,
          x: 26,
          y: 102,
          width: 484,
          height: 66,
          text: role.desc,
          style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
        }),
      ],
      {
        id: `ov-role-${role.id}`,
        name: `${role.name}分工卡片`,
        x: 120 + index * 572,
        y: 536,
        width: 536,
        height: 184,
      },
    ),
  );

  // 里程碑热点条
  const milestones = [
    {
      id: 'm1',
      label: 'M1 项目启动会',
      tip: '项目启动会：确认双方项目组、沟通机制与里程碑计划，输出会议纪要与干系人清单。',
      x: 330,
    },
    {
      id: 'm2',
      label: 'M2 方案冻结',
      tip: '方案冻结：实施方案、验收标准与上线范围经客户书面确认，后续变更统一走变更单。',
      x: 780,
    },
    {
      id: 'm3',
      label: 'M3 验收签署',
      tip: '验收签署：UAT 通过并完成上线切换后，客户签署验收确认单，项目进入移交与复盘。',
      x: 1230,
    },
  ];
  const milestoneGroup = group(
    [
      shape('roundRect', {
        id: 'ov-ms-bg',
        name: '里程碑条底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 136,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ov-ms-title',
        name: '里程碑标题',
        x: 30,
        y: 18,
        width: 240,
        height: 44,
        text: '关键里程碑',
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ov-ms-sub',
        name: '里程碑提示',
        x: 30,
        y: 64,
        width: 260,
        height: 32,
        text: '点击圆点查看说明',
        style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...milestones.map((m) =>
        hotspot({
          id: `ov-ms-${m.id}`,
          name: `里程碑热点 · ${m.label}`,
          x: m.x,
          y: 42,
          width: 52,
          height: 52,
          label: m.label,
          tip: m.tip,
          color: C.orange,
          labelColor: C.ink,
          labelPosition: 'right',
          pulse: true,
          tipWidth: 320,
        }),
      ),
    ],
    { id: 'ov-milestones', name: '关键里程碑条', x: 120, y: 738, width: 1680, height: 136 },
  );

  const ovNote = t({
    id: 'sop-ov-note',
    name: '里程碑控制口径说明',
    x: 120,
    y: 888,
    width: 1680,
    height: 28,
    text: '里程碑控制口径：M1 确认干系人与计划，M2 冻结方案与验收标准，M3 完成 UAT 并签署验收确认单；每次评审须形成书面结论并同步周报。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const nav = navNodes('ov', '流程全景 · 7 个步骤 / 3 个阶段 / 3 个里程碑');
  const [ovPrev, ovNext] = nav;
  addPressFeedback(ovPrev);
  addPressFeedback(ovNext);
  interact(ovNext, 'hoverEnter', [act.show('sop-ov-tip', 'fade')]);
  interact(ovNext, 'hoverLeave', [act.hide('sop-ov-tip', 'fade')]);

  add(p, grid, kick, title, num, current, lead, ovTip, panelBg, ...stageTags, stepNode, ...roleCards, milestoneGroup, ovNote, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(stepNode, 'slideInLeft');
  animate(roleCards[0], 'riseIn');
  animate(roleCards[1], 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(roleCards[2], 'riseIn', { startMode: 'withPrev', delay: 200 });
  animate(milestoneGroup, 'fadeIn', { startMode: 'withPrev', delay: 320, duration: 520 });
  animate(ovNote, 'fadeIn');

  interact(p, 'pageEnter', [act.setVar('sop_step', '0'), act.wait(700), act.show('sop-ov-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('sop-roles')], { key: '1' });
  interact(p, 'keyDown', [act.goto('sop-dashboard')], { key: '2' });
  interact(p, 'keyDown', [act.show('sop-ov-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-ov-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '先带学员从上到下看全景：七个步骤按颜色分为准备（01–02）、执行（03–05）和验收（06–07）三个阶段。请依次点击步骤条中的步骤，右上角「当前聚焦」会同步显示所选步骤，变量 sop_step 也会写入，便于后续测验与条件演示。下方三张卡片分别是项目经理、交付工程师、客户成功的职责边界；再点里程碑圆点，说明启动会、方案冻结、验收签署三个关键控制点。角色与里程碑均为示例，可按项目实际裁剪。',
    goal: '能按三个阶段复述七个交付步骤，并说清三类角色与三个关键里程碑的职责与控制点。',
    points: [
      '准备 01–02：签约交底核对合同范围与干系人，项目立项组建团队并冻结里程碑计划。',
      '执行 03–05：方案确认锁定验收标准，过程执行按周交付，联调测试完成 UAT 与缺陷闭环。',
      '验收 06–07：客户验收签署验收确认单并上线切换，复盘移交归档资料并交接客户成功。',
      '三个里程碑：M1 项目启动会、M2 方案冻结、M3 验收签署，分别对应启动、范围冻结与交付闭环。',
      '角色边界：项目经理统筹计划与客户沟通，交付工程师负责方案落地与联调，客户成功推动验收与移交。',
    ],
    question: 'M2 方案冻结时，需要客户书面确认哪些内容？如果之后客户再提新需求怎么办？',
    answer: '需要客户书面确认实施方案、验收标准与上线范围；之后的新增需求统一走变更单，重新评估工期与费用后再排期。',
    operation: '依次点击步骤条任意步骤，观察右上角「当前聚焦」变化与变量 sop_step 写入；点击三个里程碑圆点查看说明；按 1 进入角色分工页，按 2 直达交付数据看板，按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '看清全景后，下一页把“谁负责、谁拍板、何时同步”讲透。',
    board: '三句话记住全景：准备阶段定范围，执行阶段盯节奏，验收阶段拿签字。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 角色分工与协作机制
function buildRolesPage(): Page {
  const p = page(
    'sop-roles',
    '角色分工与协作机制',
    { type: 'gradient', color: C.bg, color2: '#E7EEF7', angle: 160 },
    { type: 'zoom', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('sop-role-grid', false);
  const kick = kicker('sop-role-kicker', '角色分工 · RACI & COLLABORATION');
  const title = pageTitle('sop-role-title', '角色分工与协作机制：谁负责，谁拍板', 1400);
  const num = pageNum('sop-role-num', '03 / 10');
  const lead = t({
    id: 'sop-role-lead',
    name: '角色分工导语',
    x: 122,
    y: 186,
    width: 1500,
    height: 30,
    text: '用 RACI 分清职责边界：A 最终负责 · R 执行负责 · C 被咨询 · I 被知会；再点协作热点，对齐启动会、周例会与评审会节奏（示例数据）。',
    style: { fontSize: 20, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 页面进入后自动出现的职责徽章（初始隐藏）
  const roleBadge = group(
    [
      shape('roundRect', {
        id: 'sop-role-badge-bg',
        name: '职责徽章底板',
        x: 0,
        y: 0,
        width: 260,
        height: 44,
        radius: 22,
        fill: { type: 'solid', color: C.navy },
      }),
      icon({
        id: 'sop-role-badge-icon',
        name: '职责徽章图标',
        x: 12,
        y: 8,
        width: 28,
        height: 28,
        icon: 'check',
        color: C.orangeLight,
        strokeWidth: 2.6,
      }),
      t({
        id: 'sop-role-badge-text',
        name: '职责徽章文字',
        x: 48,
        y: 6,
        width: 200,
        height: 32,
        text: '职责清晰 · 协作顺畅',
        style: { fontSize: 17, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-role-badge', name: '职责清晰徽章（初始隐藏）', x: 1540, y: 116, width: 260, height: 44, visible: false },
  );

  // 左上：RACI 职责分工表
  const raciTable = table({
    id: 'sop-role-table',
    name: 'RACI 职责分工表',
    x: 120,
    y: 232,
    width: 900,
    height: 318,
    columns: ['关键事项', '项目经理', '交付工程师', '客户成功', '客户方'],
    rows: [
      ['合同范围与验收口径', 'A / R', 'C', 'C', 'A'],
      ['项目计划与里程碑', 'A / R', 'C', 'I', 'C'],
      ['实施方案与技术评审', 'C', 'A / R', 'I', 'C'],
      ['过程执行与周报', 'A', 'R', 'C', 'I'],
      ['联调测试与缺陷闭环', 'C', 'A / R', 'I', 'C'],
      ['培训验收与资料移交', 'A', 'C', 'R', 'A'],
    ],
    columnWeights: [2.0, 1.0, 1.0, 0.95, 0.85],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F2F6FB',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#1E293B',
      fontSize: 17,
      headerFontSize: 17,
      paddingX: 12,
      rowHeight: 44,
      headerHeight: 46,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });
  const raciCaption = t({
    id: 'sop-role-caption',
    name: 'RACI 示例数据说明',
    x: 122,
    y: 554,
    width: 880,
    height: 28,
    text: '示例数据 · RACI 说明：A 最终负责、R 执行负责、C 被咨询、I 被知会；同一事项只保留一个 A，避免多人拍板。',
    style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const chartNote = t({
    id: 'sop-role-chart-note',
    name: '交付周期趋势解读',
    x: 1050,
    y: 554,
    width: 750,
    height: 28,
    text: '趋势解读：标准化检查与里程碑评审使交付周期由 32 天降至 20 天，降幅约 38%（示例）。',
    style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右上：近 6 个月平均交付周期柱状图
  const cycleChart = chart({
    id: 'sop-role-chart',
    name: '近 6 个月平均交付周期柱状图',
    x: 1050,
    y: 232,
    width: 750,
    height: 318,
    chartType: 'bar',
    title: '近 6 个月平均交付周期（天 · 示例数据）',
    categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [{ name: '平均交付周期', values: [32, 30, 27, 25, 22, 20], color: C.orange }],
    options: {
      palette: [C.orange, C.blue, '#10B981'],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 36,
      smooth: false,
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: ' 天',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#CBD5E1',
      gridColor: '#E2E8F0',
      barRadius: 8,
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 左下：工程蓝图风格七步交付流程 SVG 图示
  const blueprint = img({
    id: 'sop-role-blueprint',
    name: '工程蓝图风格七步交付流程示意图',
    x: 120,
    y: 592,
    width: 760,
    height: 304,
    assetId: 'sop-asset-blueprint',
    fit: 'contain',
    radius: 22,
    alt: '工程蓝图风格七步交付流程示意图：签约交底、项目立项、方案确认、过程执行、联调测试、客户验收、复盘移交七个节点，按准备、执行、验收三阶段排布，并标注 M1 启动会、M2 方案冻结、M3 验收签署三个里程碑。',
    border: { color: '#1E3A5F', width: 2, opacity: 1 },
    shadow: cardShadow,
  });

  // 中下：沟通要点翻转卡
  const commFlip = flip({
    id: 'sop-role-flip',
    name: '沟通要点翻转卡',
    x: 910,
    y: 592,
    width: 430,
    height: 304,
    radius: 22,
    titleSize: 26,
    bodySize: 18,
    hint: '点击翻面查看沟通三步法',
    front: {
      title: '沟通要点：什么时候必须同步？',
      body: '三个固定同步节奏，让客户始终知道进展与风险：\n① 启动会；② 周例会；③ 里程碑评审。\n点击翻面查看沟通话术。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '沟通三步法：先事实，再影响，后方案',
      body: '① 先说事实与数据，不评价人\n② 再说影响范围与时间节点\n③ 最后给出 2 个可选应对方案，会后 24 小时内发出书面纪要',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  // 右下：协作节点热点与提示音按钮
  const roleAudioBtn = actionBtn({
    id: 'sop-role-audio-btn',
    name: '协作提示音按钮',
    label: '播放提示音',
    x: 26,
    y: 252,
    width: 170,
    height: 40,
    icon: 'music',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 17,
  });
  const roleStopBtn = actionBtn({
    id: 'sop-role-stop-btn',
    name: '停止提示音按钮',
    label: '停止提示音',
    x: 210,
    y: 252,
    width: 190,
    height: 40,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 17,
  });
  addPressFeedback(roleAudioBtn);
  interact(roleAudioBtn, 'click', [act.audio('sop-chime', false)]);
  interact(roleAudioBtn, 'doubleClick', [act.audio('sop-success', false)]);
  interact(roleAudioBtn, 'hoverEnter', [act.show('sop-role-audio-tip', 'fade')]);
  interact(roleAudioBtn, 'hoverLeave', [act.hide('sop-role-audio-tip', 'fade')]);
  interact(roleStopBtn, 'click', [act.stopAudio()]);
  interact(roleStopBtn, 'hoverEnter', [act.show('sop-role-audio-tip', 'fade')]);
  interact(roleStopBtn, 'hoverLeave', [act.hide('sop-role-audio-tip', 'fade')]);

  const collabCard = group(
    [
      shape('roundRect', {
        id: 'sop-role-hs-bg',
        name: '协作节点卡片底板',
        x: 0,
        y: 0,
        width: 440,
        height: 304,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'sop-role-hs-title',
        name: '协作节点标题',
        x: 24,
        y: 16,
        width: 260,
        height: 38,
        text: '协作节点',
        style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'sop-role-hs-sub',
        name: '协作节点提示',
        x: 24,
        y: 56,
        width: 390,
        height: 26,
        text: '点击圆点查看协作要点',
        style: { fontSize: 17, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hotspot({
        id: 'sop-role-hs-kickoff',
        name: '热点 · 项目启动会',
        x: 26,
        y: 90,
        width: 48,
        height: 48,
        label: '启动会',
        tip: '项目启动会：项目经理解释范围与里程碑，交付工程师确认环境与排期，客户成功确认对接人与培训计划；会后 24 小时内发出会议纪要。',
        color: C.orange,
        labelColor: C.ink,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 320,
      }),
      hotspot({
        id: 'sop-role-hs-weekly',
        name: '热点 · 项目周例会',
        x: 26,
        y: 140,
        width: 48,
        height: 48,
        label: '周例会',
        tip: '项目周例会：按「进展 / 风险 / 下周计划」三段同步，阻塞超过 24 小时必须升级；客户方指定一名接口人固定参加。',
        color: C.blue,
        labelColor: C.ink,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 320,
      }),
      hotspot({
        id: 'sop-role-hs-review',
        name: '热点 · 里程碑评审会',
        x: 26,
        y: 190,
        width: 48,
        height: 48,
        label: '评审会',
        tip: '里程碑评审会：对照验收标准逐条确认交付物，形成书面结论；涉及范围或工期变更时同步变更单与更新后的里程碑计划。',
        color: C.green,
        labelColor: C.ink,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 320,
      }),
      roleAudioBtn,
      roleStopBtn,
    ],
    { id: 'sop-role-hs-card', name: '协作节点与提示音卡片', x: 1360, y: 592, width: 440, height: 304 },
  );

  const audioTip = hintTip(
    'sop-role-audio-tip',
    '提示音操作提示',
    '提示音：单击铃声 · 双击成功音 · 按住有回弹',
    1360,
    898,
    440,
    24,
    'right',
  );

  const nav = navNodes('sop-role', '角色分工 · RACI 明确职责，三个协作节点固定沟通节奏');
  const [rolePrev, roleNext] = nav;
  addPressFeedback(rolePrev);
  addPressFeedback(roleNext);

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    roleBadge,
    raciTable,
    raciCaption,
    cycleChart,
    chartNote,
    blueprint,
    commFlip,
    collabCard,
    audioTip,
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(raciTable, 'slideInLeft');
  animate(raciCaption, 'fadeIn');
  animate(cycleChart, 'chartReveal', { duration: 900 });
  animate(chartNote, 'fadeIn');
  animate(blueprint, 'riseIn');
  animate(commFlip, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(collabCard, 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(rolePrev, 'fadeIn');
  animate(roleNext, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(650), act.show('sop-role-badge', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.show('sop-role-badge', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-role-badge', 'fade'), act.hide('sop-role-audio-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '先看左上角的 RACI 表：每一行是一项关键交付事项，列是项目经理、交付工程师、客户成功与客户方。记住四个字母：A 最终负责、R 执行负责、C 被咨询、I 被知会；同一事项只有一个最终负责人，避免“人人有责却无人拍板”。右上柱状图展示近 6 个月平均交付周期从 32 天下降到 20 天，说明流程标准化正在见效（示例数据）。下方左侧是工程蓝图风格的七步流程图，中间翻转卡片请学员先思考“什么时候必须同步客户”，再翻面核对沟通三步法：先事实、再影响、后方案，会后 24 小时内发纪要。右下三个热点分别对应启动会、周例会与评审会的协作节奏；提示音按钮单击播放双音铃、双击播放成功音，可演示交互反馈。',
    goal: '用 RACI 明确三类内部角色与客户方的职责边界，并能说清启动会、周例会、评审会的协作要点与沟通话术。',
    points: [
      'RACI 规则：A 最终负责、R 执行负责、C 被咨询、I 被知会；每项关键事项只保留一个 A。',
      '项目经理对合同范围、计划里程碑、过程执行、培训验收负统筹责任；交付工程师对实施方案与联调测试负执行责任；客户成功负责培训、验收推动与资料移交。',
      '交付周期看板表明：里程碑评审与风险前置暴露能把平均交付周期从 32 天压缩到 20 天（示例数据）。',
      '沟通固定节奏：启动会对齐范围，周例会同步进展与风险，评审会确认里程碑交付物，会后 24 小时内输出书面纪要。',
      '沟通话术：先事实与数据，再影响范围与时间节点，最后给出 2 个可选方案。',
    ],
    question: '客户在周例会上临时提出新增需求，项目经理、交付工程师与客户成功分别应该做什么？',
    answer: '项目经理负责最终评估影响并推动补签变更单；交付工程师负责技术可行性、工作量与排期评估；客户成功负责向客户同步期望与变更流程，三方在 24 小时内形成书面结论。',
    operation: '阅读 RACI 表并提问“谁是 A”；点击右下方三个协作热点查看协作要点；翻转沟通卡片核对三步法；点击「播放提示音」或双击试听成功音，点击「停止提示音」停止播放；按 F 全屏，按 H 显示职责徽章，点击空白画布收起提示。',
    transition: '职责边界和沟通节奏明确后，下一步就是在项目启动前逐项确认检查清单。',
    board: 'RACI 口诀：一事一 A，R 干活，C 出主意，I 被知会。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 启动前检查清单
interface ChecklistCardResult {
  card: GroupNode;
  button: ButtonNode;
}

/** 单项检查卡片：底板 + 编号 + 标题 + 说明 + 可点击确认按钮 + 初始隐藏的已完成标记 */
function checklistCard(index: number, title: string, desc: string, x: number, y: number): ChecklistCardResult {
  const button = actionBtn({
    id: `ck-btn-${index}`,
    name: `检查项 ${index} 确认按钮`,
    label: '确认完成',
    x: 376,
    y: 112,
    width: 156,
    height: 44,
    icon: 'check',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 18,
  });
  button.style.paddingX = 14;

  const done = group(
    [
      shape('roundRect', {
        id: `ck-done-${index}-bg`,
        name: '已完成底板',
        x: 0,
        y: 0,
        width: 156,
        height: 44,
        radius: 22,
        fill: { type: 'solid', color: '#DCFCE7' },
        stroke: { color: '#22C55E', width: 2 },
      }),
      icon({
        id: `ck-done-${index}-icon`,
        name: '已完成对勾图标',
        x: 12,
        y: 8,
        width: 28,
        height: 28,
        icon: 'check',
        color: '#15803D',
        strokeWidth: 2.6,
      }),
      t({
        id: `ck-done-${index}-text`,
        name: '已完成文字',
        x: 46,
        y: 4,
        width: 100,
        height: 36,
        text: '已完成',
        style: { fontSize: 19, fontWeight: 700, color: '#166534', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: `ck-done-${index}`, name: `检查项 ${index} 已完成标记`, x: 376, y: 112, width: 156, height: 44, visible: false },
  );

  const card = group(
    [
      shape('roundRect', {
        id: `ck-item-${index}-bg`,
        name: `检查项 ${index} 卡片底板`,
        x: 0,
        y: 0,
        width: 556,
        height: 176,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('roundRect', {
        id: `ck-item-${index}-num-bg`,
        name: `检查项 ${index} 编号底板`,
        x: 22,
        y: 20,
        width: 50,
        height: 50,
        radius: 12,
        fill: { type: 'solid', color: C.navy },
      }),
      t({
        id: `ck-item-${index}-num`,
        name: `检查项 ${index} 编号`,
        x: 22,
        y: 20,
        width: 50,
        height: 50,
        text: `0${index}`,
        style: { fontSize: 20, fontWeight: 800, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `ck-item-${index}-title`,
        name: `检查项 ${index} 标题`,
        x: 88,
        y: 20,
        width: 440,
        height: 44,
        text: title,
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: `ck-item-${index}-desc`,
        name: `检查项 ${index} 说明`,
        x: 22,
        y: 84,
        width: 338,
        height: 64,
        text: desc,
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true },
      }),
      button,
      done,
    ],
    { id: `ck-item-${index}`, name: `检查项 ${index} · ${title}`, x, y, width: 556, height: 176 },
  );
  return { card, button };
}

function buildChecklistPage(): Page {
  const p = page(
    'sop-checklist',
    '启动前检查清单',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('ck-grid', false);
  const kick = kicker('ck-kicker', '启动前检查 · GO / NO-GO');
  const title = pageTitle('ck-title', '启动前 5 分钟，先过这 6 道关', 1300);
  const num = pageNum('ck-num', '04 / 10');
  const lead = t({
    id: 'ck-lead',
    name: '检查说明',
    x: 122,
    y: 186,
    width: 1300,
    height: 30,
    text: '逐项点击「确认完成」，每项只计 1 次；全部 6 项通过后再点击「全部确认」发起启动。',
    style: { fontSize: 20, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const checks = [
    { title: '合同与范围已交底', desc: '核对合同金额、交付范围与双方接口人。' },
    { title: '项目团队已就位', desc: '确认项目经理、交付工程师与客户成功对接人。' },
    { title: '里程碑计划已冻结', desc: '与客户确认 7 个节点、交付物与验收时间。' },
    { title: '环境与权限已开通', desc: '测试环境、账号权限与数据接口全部可用。' },
    { title: '风险清单已评审', desc: '识别范围、进度、资源与依赖风险并明确责任人。' },
    { title: '沟通机制已建立', desc: '周会节奏、升级路径与文档共享目录明确。' },
  ];

  const built = checks.map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    return checklistCard(idx + 1, item.title, item.desc, col * 580, row * 194);
  });
  const board = group(
    built.map((item) => item.card),
    { id: 'ck-board', name: '启动前检查清单（6 项）', x: 120, y: 240, width: 1136, height: 564 },
  );

  built.forEach(({ button }, idx) => {
    const i = idx + 1;
    interact(
      button,
      'click',
      [
        act.setVar(`check_${i}`, 'done'),
        act.addVar('checks_done', '1'),
        act.hide(`ck-btn-${i}`, 'fade'),
        act.show(`ck-done-${i}`, 'pop'),
        act.branch(when('checks_done', 'gte', '6'), [act.show('ck-ready-badge', 'pop')], []),
      ],
      { condition: when(`check_${i}`, 'eq', 'todo') },
    );
  });

  // 右侧：5 分钟倒计时
  const timerBg = shape('roundRect', {
    id: 'ck-timer-bg',
    name: '倒计时卡片底板',
    x: 1288,
    y: 240,
    width: 512,
    height: 214,
    radius: 22,
    fill: { type: 'solid', color: C.card },
    stroke: { color: C.rule, width: 2 },
    shadow: cardShadow,
  });
  const timerTitle = t({
    id: 'ck-timer-title',
    name: '倒计时标题',
    x: 1316,
    y: 254,
    width: 260,
    height: 40,
    text: '启动倒计时',
    style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  const timerSub = t({
    id: 'ck-timer-sub',
    name: '倒计时副标题',
    x: 1584,
    y: 260,
    width: 190,
    height: 28,
    text: '5 分钟复核',
    style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const checkTimer = timer({
    id: 'ck-timer',
    name: '启动前 5 分钟倒计时',
    x: 1312,
    y: 304,
    width: 464,
    height: 140,
    mode: 'countdown',
    duration: 300,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请暂停并复核',
    style: { color: C.ink, bg: '#F8FAFC', borderColor: '#CBD5E1', accent: C.orange, fontSize: 44, radius: 18 },
    shadow: { enabled: false, color: C.navy, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  // 右侧：完成进度
  const progressBg = shape('roundRect', {
    id: 'ck-progress-bg',
    name: '完成进度卡片底板',
    x: 1288,
    y: 468,
    width: 512,
    height: 170,
    radius: 22,
    fill: { type: 'solid', color: C.card },
    stroke: { color: C.rule, width: 2 },
    shadow: cardShadow,
  });
  const progressTitle = t({
    id: 'ck-progress-title',
    name: '完成进度标题',
    x: 1316,
    y: 478,
    width: 300,
    height: 44,
    text: '完成进度',
    style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  const progressCount = t({
    id: 'ck-progress-count',
    name: '已完成数量（动态文本）',
    x: 1316,
    y: 524,
    width: 456,
    height: 60,
    text: '已完成 {{checks_done}} / 6',
    style: { fontSize: 42, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  const progressHint = t({
    id: 'ck-progress-hint',
    name: '完成进度提示',
    x: 1316,
    y: 590,
    width: 456,
    height: 34,
    text: '全部 6 项完成后可发起启动',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 操作按钮
  const confirmBtn = actionBtn({
    id: 'ck-confirm',
    name: '全部确认按钮',
    label: '全部确认',
    x: 1288,
    y: 654,
    width: 300,
    height: 62,
    icon: 'shield',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 24,
  });
  interact(confirmBtn, 'click', [
    act.branch(
      when('checks_done', 'gte', '6'),
      [act.show('ck-ready-badge', 'pop'), act.show('ck-ready-tip', 'rise'), act.hide('ck-warn-tip', 'fade')],
      [
        act.show('ck-warn-tip', 'rise'),
        act.hide('ck-ready-badge', 'fade'),
        act.hide('ck-ready-tip', 'fade'),
        act.play('ck-warn-tip'),
      ],
    ),
    act.wait(1800),
    act.branch(when('checks_done', 'lt', '6'), [act.hide('ck-warn-tip', 'fade')], []),
  ]);
  animate(confirmBtn, 'pulse', { trigger: 'click' });

  const resetBtn = actionBtn({
    id: 'ck-reset',
    name: '重置清单按钮',
    label: '重置清单',
    x: 1602,
    y: 654,
    width: 198,
    height: 62,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 21,
  });
  interact(resetBtn, 'click', [
    act.setVar('checks_done', '0'),
    ...([1, 2, 3, 4, 5, 6] as const).map((i) => act.setVar(`check_${i}`, 'todo')),
    act.resetPage(),
  ]);

  // 反馈区：可以启动徽章 / 未完成警告 / 成功提示
  const readyBadge = group(
    [
      shape('roundRect', {
        id: 'ck-ready-badge-bg',
        name: '可以启动徽章底板',
        x: 0,
        y: 0,
        width: 512,
        height: 78,
        radius: 18,
        fill: { type: 'solid', color: '#ECFDF5' },
        stroke: { color: '#34D399', width: 2 },
      }),
      icon({
        id: 'ck-ready-badge-icon',
        name: '可以启动徽章图标',
        x: 18,
        y: 21,
        width: 36,
        height: 36,
        icon: 'shield',
        color: '#047857',
        strokeWidth: 2.4,
      }),
      t({
        id: 'ck-ready-badge-text',
        name: '可以启动徽章文字',
        x: 66,
        y: 12,
        width: 430,
        height: 54,
        text: '可以启动 · 6 项检查全部通过',
        style: { fontSize: 24, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ck-ready-badge', name: '可以启动徽章', x: 1288, y: 738, width: 512, height: 78, visible: false },
  );

  const warnTip = group(
    [
      shape('roundRect', {
        id: 'ck-warn-tip-bg',
        name: '警告提示底板',
        x: 0,
        y: 0,
        width: 512,
        height: 78,
        radius: 18,
        fill: { type: 'solid', color: C.redSoft },
        stroke: { color: '#F87171', width: 2 },
      }),
      icon({
        id: 'ck-warn-tip-icon',
        name: '警告提示图标',
        x: 18,
        y: 21,
        width: 36,
        height: 36,
        icon: 'warning',
        color: C.red,
        strokeWidth: 2.4,
      }),
      t({
        id: 'ck-warn-tip-text',
        name: '警告提示文字',
        x: 66,
        y: 12,
        width: 430,
        height: 54,
        text: '还有检查项未确认，请全部完成',
        style: { fontSize: 22, fontWeight: 700, color: C.redDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ck-warn-tip', name: '未完成警告提示', x: 1288, y: 738, width: 512, height: 78, visible: false },
  );
  animate(warnTip, 'shake', { trigger: 'manual' });

  const readyTip = t({
    id: 'ck-ready-tip',
    name: '启动通过提示',
    x: 1288,
    y: 826,
    width: 512,
    height: 30,
    text: '全部通过，点击「下一页」进入执行要点',
    visible: false,
    style: { fontSize: 20, fontWeight: 600, color: '#047857', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const leftHint = t({
    id: 'ck-left-hint',
    name: '清单操作提示',
    x: 120,
    y: 884,
    width: 1100,
    height: 32,
    text: '提示：每项仅可确认一次；点击「重置清单」可清空勾选并重新演练。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const ckTip = hintTip(
    'sop-ck-tip',
    '检查清单快捷键提示',
    '快捷键：F 全屏 · R 重置清单 · H 显示提示 · 点击空白收起',
    1288,
    860,
    512,
    28,
    'right',
  );
  const ckNote = t({
    id: 'sop-ck-note',
    name: '启动 GO 条件说明',
    x: 1288,
    y: 888,
    width: 512,
    height: 28,
    text: 'GO 条件：6 项全部通过且无未关闭高风险项，任一项未通过不得发起启动。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  addPressFeedback(confirmBtn);
  addPressFeedback(resetBtn);

  const nav = navNodes('ck', '每项仅计一次 · 全部通过后再点「全部确认」');

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    board,
    timerBg,
    timerTitle,
    timerSub,
    checkTimer,
    progressBg,
    progressTitle,
    progressCount,
    progressHint,
    confirmBtn,
    resetBtn,
    readyBadge,
    warnTip,
    readyTip,
    leftHint,
    ckTip,
    ckNote,
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(board, 'slideInLeft', { duration: 600 });
  animate(confirmBtn, 'zoomIn');
  animate(ckNote, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(700), act.show('sop-ck-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(
    p,
    'keyDown',
    [
      act.setVar('checks_done', '0'),
      ...([1, 2, 3, 4, 5, 6] as const).map((i) => act.setVar(`check_${i}`, 'todo')),
      act.resetPage(),
    ],
    { key: 'r' },
  );
  interact(p, 'keyDown', [act.show('sop-ck-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-ck-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '启动前先完成 6 项检查：合同范围、团队、里程碑、环境权限、风险清单与沟通机制。请学员逐项点击「确认完成」，每项只能确认一次，点击后按钮隐藏并出现已完成标记，右侧动态计数与进度同步更新。全部 6 项完成后「可以启动」徽章出现；此时点击「全部确认」，条件分支 checks_done ≥ 6 会显示通过提示，否则弹出警告并在 1.8 秒后自动收起（演示 branch 与 wait）。可点击计时器开始 5 分钟倒计时；点「重置清单」会清空变量并重建本页。检查项为教学示例。',
    goal: '掌握项目启动前的六项 GO / NO-GO 检查，理解条件分支与倒计时在启动评审中的应用。',
    points: [
      '六项检查缺一不可：合同与范围交底、项目团队就位、里程碑计划冻结、环境与权限开通、风险清单评审、沟通机制建立。',
      '每项检查只能确认一次，变量 checks_done 累加；全部完成前点击「全部确认」会被条件分支拦截并给出警告。',
      '全部 6 项完成后出现「可以启动」徽章，再点击「全部确认」通过 checks_done ≥ 6 的 branch 判断。',
      '计时器用于把启动评审控制在 5 分钟内，时间到提示暂停并复核；「重置清单」会清空变量并重建页面。',
    ],
    question: '如果第 4 项“环境与权限已开通”未确认，能否先点击「全部确认」发起启动？系统会怎样反馈？',
    answer: '不能。checks_done 小于 6 时，branch 会走 else 分支：显示警告提示并触发摇晃动画，1.8 秒后自动收起；须补齐检查项后才允许启动。',
    operation: '逐项点击「确认完成」观察计数与徽章；点击计时器开始 5 分钟倒计时；点击「全部确认」体验条件分支；点击「重置清单」或按 R 重置；按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '六项检查全部通过后，点击「下一页」进入执行要点，看方案怎样稳稳落地。',
    board: '启动原则：没有书面范围、没有就位团队、没有冻结里程碑，就不叫启动。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 执行要点
function buildExecutionPage(): Page {
  const p = page(
    'sop-execution',
    '执行要点',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 160 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('exe-grid', false);
  const kick = kicker('exe-kicker', '执行要点 · PLAYBOOK');
  const title = pageTitle('exe-title', '四个关键动作，把方案稳稳落地', 1400);
  const num = pageNum('exe-num', '05 / 10');

  const exeTabs = tabs({
    id: 'exe-tabs',
    name: '执行要点四标签页',
    x: 120,
    y: 228,
    width: 1000,
    height: 506,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'exe-tab-1',
        label: '接洽立项',
        title: '01 接洽立项：把承诺写进纸面',
        body: '动作：完成商机交接、合同范围核对，召开项目启动会。\n产出物：项目章程、干系人清单、沟通计划。\n责任人：项目经理牵头，销售与客户成功协同。\n注意：范围、工期与验收口径必须三方确认。',
        icon: 'flag',
      },
      {
        id: 'exe-tab-2',
        label: '方案确认',
        title: '02 方案确认：先对齐，再动手',
        body: '动作：梳理业务需求，输出实施方案与里程碑计划。\n产出物：需求规格说明、实施方案、验收标准。\n责任人：解决方案架构师与交付工程师主责。\n注意：新增需求必须走变更单，不做口头承诺。',
        icon: 'layers',
      },
      {
        id: 'exe-tab-3',
        label: '过程执行',
        title: '03 过程执行：按日同步，按周复盘',
        body: '动作：任务拆解、每日站会、每周里程碑复盘。\n产出物：项目周报、问题清单、测试报告。\n责任人：交付工程师主责，项目经理统筹资源。\n注意：阻塞超过 24 小时必须升级，不带病推进。',
        icon: 'settings',
      },
      {
        id: 'exe-tab-4',
        label: '风险管理',
        title: '04 风险管理：早识别，早闭环',
        body: '动作：建立风险台账，每周评估概率与影响。\n产出物：风险登记册、应对预案、升级记录。\n责任人：项目经理负责，客户成功同步客户侧。\n注意：高风险事项 48 小时内给出书面方案。',
        icon: 'shield',
      },
    ],
    style: {
      accent: C.orange,
      cardBg: C.card,
      cardBorder: C.rule,
      tabBg: '#E8EEF7',
      activeTabColor: C.orangeDark,
      tabColor: '#475569',
      titleColor: C.ink,
      bodyColor: C.body,
      tabRadius: 12,
      cardRadius: 20,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
    shadow: cardShadow,
  });

  const exeCode = codeBlock({
    id: 'exe-code',
    name: '交付物目录结构代码块',
    x: 1150,
    y: 228,
    width: 650,
    height: 300,
    language: 'plaintext',
    filename: '交付物目录结构.txt',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 5],
    code: [
      'delivery-handbook/',
      '├─ 01-合同与范围/',
      '├─ 02-实施方案/',
      '├─ 03-过程周报/',
      '├─ 04-测试与验收/',
      '└─ 05-复盘与移交/',
    ].join('\n'),
    style: {
      background: C.navyDark,
      headerBg: '#17365C',
      headerColor: C.blueLine,
      textColor: '#E2E8F0',
      lineNumberColor: C.muted,
      accent: C.orange,
      fontSize: 19,
      lineHeight: 1.55,
      radius: 18,
      padding: 20,
    },
    shadow: cardShadow,
  });

  const exeFlip = flip({
    id: 'exe-flip',
    name: '范围蔓延应对翻转卡',
    x: 1150,
    y: 548,
    width: 650,
    height: 300,
    radius: 22,
    titleSize: 28,
    bodySize: 20,
    hint: '点击卡片翻面查看应对',
    front: {
      title: '常见风险：客户口头加需求',
      body: '客户口头提出新增需求，范围悄悄膨胀，交付周期与成本随之失控。点击翻面查看三步应对。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '三步应对，守住范围',
      body: '① 24 小时内补签变更单，记录影响范围\n② 评估工期与费用，更新里程碑计划\n③ 项目经理审批后再排期实施',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const principles = group(
    [
      shape('roundRect', {
        id: 'exe-principles-bg',
        name: '执行三原则底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 96,
        radius: 20,
        fill: { type: 'solid', color: C.navy },
        shadow: cardShadow,
      }),
      shape('rect', {
        id: 'exe-principles-bar',
        name: '执行三原则强调条',
        x: 24,
        y: 24,
        width: 6,
        height: 48,
        radius: 3,
        fill: { type: 'solid', color: C.orange },
      }),
      t({
        id: 'exe-principles-label',
        name: '执行三原则标签',
        x: 48,
        y: 14,
        width: 220,
        height: 30,
        text: '执行三原则',
        style: { fontSize: 20, fontWeight: 700, color: C.blueLine, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'exe-principles-text',
        name: '执行三原则正文',
        x: 48,
        y: 46,
        width: 920,
        height: 36,
        text: '范围变更书面化 · 阻塞 24 小时升级 · 验收标准前置确认',
        style: { fontSize: 23, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'exe-principles', name: '执行三原则横幅', x: 120, y: 752, width: 1000, height: 96 },
  );

  const exeLead = t({
    id: 'sop-exe-lead',
    name: '执行要点导语',
    x: 122,
    y: 188,
    width: 1020,
    height: 30,
    text: '四个关键动作覆盖从接洽立项到风险管理；右侧代码块与翻转卡片随时对照，底部三原则可一键显示或隐藏。',
    style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const exeTip = hintTip(
    'sop-exe-tip',
    '执行要点快捷键提示',
    '提示：F 全屏 · H 显示提示 · 提示音单击播放 / 双击切换 · 点击空白收起',
    1180,
    188,
    620,
    30,
    'right',
  );
  const exeAudioBtn = actionBtn({
    id: 'sop-exe-audio-btn',
    name: '执行要点提示音按钮',
    label: '提示音',
    x: 1150,
    y: 862,
    width: 200,
    height: 40,
    icon: 'music',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 18,
  });
  const exeStopBtn = actionBtn({
    id: 'sop-exe-stop-btn',
    name: '执行要点停止提示音按钮',
    label: '停止',
    x: 1364,
    y: 862,
    width: 180,
    height: 40,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  const exeToggleBtn = actionBtn({
    id: 'sop-exe-toggle-btn',
    name: '显示隐藏执行三原则按钮',
    label: '显示 / 隐藏原则',
    x: 1558,
    y: 862,
    width: 242,
    height: 40,
    icon: 'eye',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 18,
  });
  addPressFeedback(exeAudioBtn);
  addPressFeedback(exeStopBtn);
  addPressFeedback(exeToggleBtn);
  interact(exeAudioBtn, 'click', [act.audio('sop-chime', false)]);
  interact(exeAudioBtn, 'doubleClick', [act.audio('sop-success', false)]);
  interact(exeAudioBtn, 'hoverEnter', [act.show('sop-exe-tip', 'fade')]);
  interact(exeAudioBtn, 'hoverLeave', [act.hide('sop-exe-tip', 'fade')]);
  interact(exeStopBtn, 'click', [act.stopAudio()]);
  interact(exeToggleBtn, 'click', [act.toggle('exe-principles', 'fade')]);
  interact(exeToggleBtn, 'hoverEnter', [act.show('sop-exe-tip', 'fade')]);
  interact(exeToggleBtn, 'hoverLeave', [act.hide('sop-exe-tip', 'fade')]);

  const nav = navNodes('exe', '执行要点 · 切换标签查看四个关键动作');
  addPressFeedback(nav[0]);
  addPressFeedback(nav[1]);

  add(p, grid, kick, title, num, exeLead, exeTip, exeTabs, exeCode, exeFlip, principles, exeAudioBtn, exeStopBtn, exeToggleBtn, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(exeLead, 'fadeIn');
  animate(exeTabs, 'slideInLeft');
  animate(exeCode, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(exeFlip, 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(principles, 'fadeIn');
  animate(exeAudioBtn, 'fadeIn');
  animate(exeStopBtn, 'fadeIn', { startMode: 'withPrev', delay: 60 });
  animate(exeToggleBtn, 'fadeIn', { startMode: 'withPrev', delay: 120 });

  interact(p, 'pageEnter', [act.wait(700), act.show('sop-exe-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.show('sop-exe-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-exe-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '执行阶段围绕四个关键动作展开：接洽立项、方案确认、过程执行、风险管理。请逐一点击左侧标签，按“动作 / 产出物 / 责任人 / 注意事项”四段式讲解，强调范围、工期、验收口径要书面确认，阻塞超过 24 小时必须升级。右上代码块展示推荐交付物目录，可按项目规范增删；右下翻转卡片请学员先想“客户口头加需求怎么办”，再翻面核对三步应对。底部三原则建议抄入项目手册。右下角新增「提示音」「停止」「显示 / 隐藏原则」三个小按钮，可演示声音反馈与显隐切换。',
    goal: '掌握执行阶段的四个关键动作、交付物目录规范与范围蔓延的三步应对，把执行三原则落到日常动作。',
    points: [
      '接洽立项：完成商机交接与合同范围核对，输出项目章程、干系人清单与沟通计划。',
      '方案确认：需求梳理、实施方案与验收标准评审通过后再开工，新增需求一律走变更单。',
      '过程执行：任务拆解、每日站会、每周里程碑复盘，阻塞超过 24 小时必须升级。',
      '风险管理：建立风险台账，每周评估概率与影响；高风险事项 48 小时内给出书面应对。',
      '范围蔓延应对：24 小时内补签变更单、评估工期与费用、项目经理审批后再排期实施。',
    ],
    question: '客户口头提出新增需求时，为什么不能先安排开发再补流程？正确的三步应对是什么？',
    answer: '口头需求没有范围与工期记录，容易导致成本与进度失控。三步应对：① 24 小时内补签变更单并记录影响范围；② 评估工期与费用并更新里程碑；③ 项目经理审批后再排期实施。',
    operation: '点击四个标签逐项讲解；翻转风险卡片核对三步应对；点击右下「提示音」或双击试听；点击「停止」停止播放；点击「显示 / 隐藏原则」切换底部三原则横幅；按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '执行动作落地后，怎样判断交付物是否合格？进入验收标准页，用标准和签字闭环。',
    board: '执行三原则：范围变更书面化 · 阻塞 24 小时升级 · 验收标准前置确认。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 验收标准
function buildAcceptancePage(): Page {
  const p = page(
    'sop-acceptance',
    '验收标准',
    { type: 'gradient', color: C.bg, color2: '#E8EFF7', angle: 160 },
    { type: 'slideLeft', duration: 500, easing: 'easeOutCubic' },
  );

  const grid = gridOverlay('acc-grid', false);
  const kick = kicker('acc-kicker', '验收标准 · ACCEPTANCE');
  const title = pageTitle('acc-title', '交付验收：用标准说话，用签字闭环', 1400);
  const num = pageNum('acc-num', '06 / 10');

  const accTable = table({
    id: 'acc-table',
    name: '交付物验收标准表',
    x: 120,
    y: 224,
    width: 1020,
    height: 414,
    columns: ['交付物', '验收标准', '负责人', '状态'],
    rows: [
      ['项目实施方案', '范围与里程碑经客户书面确认', '项目经理', '已完成'],
      ['系统部署与配置', '测试与生产环境部署验证通过', '交付工程师', '已完成'],
      ['功能联调测试', '核心流程 UAT 用例全部通过', '交付工程师', '进行中'],
      ['培训与操作手册', '完成 2 场培训并交付操作手册', '客户成功', '待开始'],
      ['上线切换方案', '回滚预案与切换窗口评审通过', '项目经理', '待开始'],
      ['验收确认单', '客户签署验收单并完成资料移交', '客户成功', '待确认'],
    ],
    columnWeights: [1.2, 2.2, 1.0, 0.8],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F2F6FB',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: '#1E293B',
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 16,
      rowHeight: 60,
      headerHeight: 50,
      radius: 18,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const caption = t({
    id: 'acc-caption',
    name: '表格示例数据说明',
    x: 120,
    y: 641,
    width: 720,
    height: 32,
    text: '示例数据 · 用于教学示意，实际状态以项目周报为准',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧：各阶段完成度
  const bar1 = progress({
    id: 'acc-progress-bar-1',
    name: '准备阶段完成度',
    x: 156,
    y: 78,
    width: 390,
    height: 22,
    value: 100,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: C.navy,
    fillColor2: C.blue,
    radius: 11,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 18,
    labelPosition: 'right',
  });
  const bar2 = progress({
    id: 'acc-progress-bar-2',
    name: '执行阶段完成度',
    x: 156,
    y: 130,
    width: 390,
    height: 22,
    value: 80,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: '#EA580C',
    fillColor2: C.orange,
    radius: 11,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 18,
    labelPosition: 'right',
  });
  const bar3 = progress({
    id: 'acc-progress-bar-3',
    name: '验收阶段完成度',
    x: 156,
    y: 182,
    width: 390,
    height: 22,
    value: 45,
    orientation: 'horizontal',
    trackColor: C.track,
    fillColor: '#047857',
    fillColor2: '#10B981',
    radius: 11,
    showLabel: true,
    labelColor: C.ink,
    fontSize: 18,
    labelPosition: 'right',
  });

  const progressGroup = group(
    [
      shape('roundRect', {
        id: 'acc-progress-bg',
        name: '完成度卡片底板',
        x: 0,
        y: 0,
        width: 630,
        height: 236,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'acc-progress-title',
        name: '完成度标题',
        x: 26,
        y: 18,
        width: 360,
        height: 40,
        text: '各阶段完成度',
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'acc-progress-note',
        name: '完成度示意说明',
        x: 400,
        y: 24,
        width: 204,
        height: 28,
        text: '教学示意 · 示例进度',
        style: { fontSize: 17, fontWeight: 400, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'acc-progress-label-1',
        name: '准备阶段标签',
        x: 26,
        y: 74,
        width: 120,
        height: 30,
        text: '准备阶段',
        style: { fontSize: 20, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      bar1,
      t({
        id: 'acc-progress-label-2',
        name: '执行阶段标签',
        x: 26,
        y: 126,
        width: 120,
        height: 30,
        text: '执行阶段',
        style: { fontSize: 20, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      bar2,
      t({
        id: 'acc-progress-label-3',
        name: '验收阶段标签',
        x: 26,
        y: 178,
        width: 120,
        height: 30,
        text: '验收阶段',
        style: { fontSize: 20, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      bar3,
    ],
    { id: 'acc-progress', name: '各阶段完成度卡片', x: 1170, y: 224, width: 630, height: 236 },
  );

  // 左侧：验收口径面板与两个热点
  const accPanel = group(
    [
      shape('roundRect', {
        id: 'acc-panel-bg',
        name: '验收口径面板底板',
        x: 0,
        y: 0,
        width: 1020,
        height: 214,
        radius: 24,
        fill: { type: 'solid', color: C.navy },
        shadow: cardShadow,
      }),
      shape('rect', {
        id: 'acc-panel-bar',
        name: '验收口径强调条',
        x: 30,
        y: 24,
        width: 44,
        height: 5,
        radius: 2.5,
        fill: { type: 'solid', color: C.orange },
      }),
      t({
        id: 'acc-panel-title',
        name: '验收口径标题',
        x: 30,
        y: 36,
        width: 700,
        height: 42,
        text: '验收口径：两个关键节点',
        style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'acc-panel-hint',
        name: '验收口径操作提示',
        x: 740,
        y: 42,
        width: 250,
        height: 30,
        text: '点击圆点查看定义',
        style: { fontSize: 18, fontWeight: 500, color: '#BFD6F0', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      hotspot({
        id: 'acc-hotspot-uat',
        name: '热点 · UAT 用户验收测试',
        x: 36,
        y: 106,
        width: 52,
        height: 52,
        label: 'UAT 用户验收测试',
        tip: 'UAT（User Acceptance Testing）由客户业务方按验收用例逐条验证核心流程；全部用例通过并签字确认测试报告后，才可进入上线切换。',
        color: C.orange,
        labelColor: C.ink,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 360,
      }),
      hotspot({
        id: 'acc-hotspot-sign',
        name: '热点 · 客户签署验收单',
        x: 460,
        y: 106,
        width: 52,
        height: 52,
        label: '客户签署验收单',
        tip: '客户项目负责人签署《验收确认单》是交付完成的正式凭证；签署前须核对交付物清单、培训记录与遗留问题处理结果。',
        color: '#34D399',
        labelColor: C.ink,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 360,
      }),
      t({
        id: 'acc-panel-flow',
        name: '验收流程提示',
        x: 30,
        y: 174,
        width: 960,
        height: 28,
        text: 'UAT 通过  →  上线切换  →  签署验收确认单  →  交付物与资料移交',
        style: { fontSize: 18, fontWeight: 600, color: '#BFD6F0', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'acc-panel', name: '验收口径面板', x: 120, y: 678, width: 1020, height: 214 },
  );

  const accMatch = matching({
    id: 'acc-match',
    name: '交付物与验收要点连线配对',
    x: 1170,
    y: 476,
    width: 630,
    height: 416,
    prompt: '连线配对：把交付物与验收要点对应起来',
    leftTitle: '交付物',
    rightTitle: '验收要点',
    pairs: [
      { id: 'acc-pair-1', left: '项目实施方案', right: '范围与里程碑书面确认' },
      { id: 'acc-pair-2', left: '联调测试报告', right: 'UAT 用例全部通过' },
      { id: 'acc-pair-3', left: '培训与操作手册', right: '完成 2 场培训并签收' },
      { id: 'acc-pair-4', left: '验收确认单', right: '客户签字并移交资料' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'accept_match',
    explanation: '四组交付物与验收要点一一对应，全部配对正确才算通过。',
    correctText: '配对全部正确！',
    wrongText: '还有配对不正确，再检查一下。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#FFF7ED',
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.navy,
      fontSize: 20,
      radius: 18,
    },
    shadow: cardShadow,
  });

  const accTip = hintTip(
    'sop-acc-tip',
    '验收标准快捷键提示',
    '提示：F 全屏 · H 显示提示 · 点击热点与连线配对 · 点击空白收起',
    1160,
    188,
    640,
    30,
    'right',
  );
  const accAudioBtn = actionBtn({
    id: 'sop-acc-audio-btn',
    name: '验收标准提示音按钮',
    label: '提示音',
    x: 858,
    y: 636,
    width: 140,
    height: 38,
    icon: 'music',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 16,
  });
  accAudioBtn.style.paddingX = 14;
  const accStopBtn = actionBtn({
    id: 'sop-acc-stop-btn',
    name: '验收标准停止提示音按钮',
    label: '停止',
    x: 1010,
    y: 636,
    width: 124,
    height: 38,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 16,
  });
  accStopBtn.style.paddingX = 14;
  addPressFeedback(accAudioBtn);
  addPressFeedback(accStopBtn);
  interact(accAudioBtn, 'click', [act.audio('sop-chime', false)]);
  interact(accAudioBtn, 'doubleClick', [act.audio('sop-success', false)]);
  interact(accAudioBtn, 'hoverEnter', [act.show('sop-acc-tip', 'fade')]);
  interact(accAudioBtn, 'hoverLeave', [act.hide('sop-acc-tip', 'fade')]);
  interact(accStopBtn, 'click', [act.stopAudio()]);

  const accNote = t({
    id: 'sop-acc-note',
    name: '验收结论口径说明',
    x: 120,
    y: 894,
    width: 1020,
    height: 26,
    text: '验收结论以《验收确认单》为准；遗留问题须列明责任人与关闭时间，并纳入复盘移交清单；签署前须完成 UAT 用例验证。',
    style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const nav = navNodes('acc', '验收标准 · 示例数据仅用于教学示意');
  addPressFeedback(nav[0]);
  addPressFeedback(nav[1]);

  add(p, grid, kick, title, num, accTip, accTable, caption, accAudioBtn, accStopBtn, progressGroup, accPanel, accMatch, accNote, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(accTable, 'slideInLeft');
  animate(bar1, 'barFill', { duration: 620 });
  animate(bar2, 'barFill', { duration: 620, startMode: 'withPrev', delay: 100 });
  animate(bar3, 'barFill', { duration: 620, startMode: 'withPrev', delay: 200 });
  animate(accPanel, 'riseIn', { duration: 540, startMode: 'withPrev', delay: 260 });
  animate(accMatch, 'slideInRight', { duration: 560, startMode: 'withPrev', delay: 380 });
  animate(accAudioBtn, 'fadeIn');
  animate(accStopBtn, 'fadeIn', { startMode: 'withPrev', delay: 60 });
  animate(accNote, 'fadeIn');

  interact(p, 'pageEnter', [act.wait(700), act.show('sop-acc-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.show('sop-acc-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-acc-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '先带学员读验收表：六项交付物分别对应验收标准、负责人与当前状态（均为教学示例）。右上三个进度条展示准备 100%、执行 80%、验收 45% 的阶段完成度，强调“验收不是最后一天，而是从方案确认就前置设计”。左下面板两个热点解释了 UAT 与签署验收确认单的口径：UAT 由客户按用例验证并签字，验收确认单是交付完成的正式凭证，签署前要核对交付物、培训记录和遗留问题。最后请学员完成右侧四组“交付物 ↔ 验收要点”连线配对，全部正确才算通过。表格下方的「提示音」「停止」按钮可演示声音反馈。',
    goal: '能依据交付物验收表与验收口径完成 UAT、上线切换与签署确认单，并独立完成交付物与验收要点的配对。',
    points: [
      '六项交付物各有标准与负责人：实施方案、部署配置、联调测试、培训手册、上线切换方案与验收确认单。',
      '三个阶段进度为 100% / 80% / 45%，说明验收工作要前置到方案确认阶段同步设计。',
      'UAT 由客户业务方按验收用例逐条验证，全部通过并签字确认测试报告后才可上线切换。',
      '验收确认单是交付完成的正式凭证；签署前须核对交付物清单、培训记录与遗留问题处理结果。',
      '四组连线配对：实施方案↔范围与里程碑书面确认；联调测试报告↔UAT 用例全部通过；培训手册↔完成 2 场培训并签收；验收确认单↔客户签字并移交资料。',
    ],
    question: '客户口头说“系统能用就行”，能否跳过 UAT 直接签署验收确认单？为什么？',
    answer: '不能。UAT 是客户按验收用例逐条验证核心流程并形成签字测试报告的过程，是上线切换与签署验收确认单的前置条件；跳过 UAT 会让遗留问题在验收后集中爆发。',
    operation: '逐行阅读验收表；点击左下方 UAT 与签署确认单两个热点；点击「提示音」或双击试听成功音，点击「停止」停止；完成右侧四组连线配对并检查；按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '验收标准明确后，下一页用交付数据看板把里程碑、缺陷与风险放到同一张图上。',
    board: '验收闭环：UAT 通过 → 上线切换 → 签署验收确认单 → 资料移交。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 交付数据看板
function buildDashboardPage(): Page {
  const p = page(
    'sop-dashboard',
    '交付数据看板',
    { type: 'gradient', color: C.bg, color2: '#E6EEF8', angle: 160 },
    { type: 'slideUp', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('sop-dash-grid', false);
  const kick = kicker('sop-dash-kicker', '交付数据看板 · PROJECT HEALTH');
  const title = pageTitle('sop-dash-title', '交付数据看板：用数据提前发现风险', 1280);
  const num = pageNum('sop-dash-num', '07 / 10');
  const lead = t({
    id: 'sop-dash-lead',
    name: '数据看板导语',
    x: 122,
    y: 186,
    width: 1200,
    height: 30,
    text: '拖动滑块模拟延期天数，点击「评估风险」查看风险等级与应对建议；雷达图与进度条为教学示例数据。',
    style: { fontSize: 20, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 进入页面后自动出现的数据徽章（初始隐藏）
  const liveBadge = group(
    [
      shape('roundRect', {
        id: 'sop-dash-live-bg',
        name: '实时数据徽章底板',
        x: 0,
        y: 0,
        width: 260,
        height: 38,
        radius: 19,
        fill: { type: 'solid', color: '#ECFDF5' },
        stroke: { color: '#34D399', width: 1.5 },
      }),
      icon({
        id: 'sop-dash-live-icon',
        name: '实时数据徽章图标',
        x: 12,
        y: 7,
        width: 24,
        height: 24,
        icon: 'check',
        color: '#047857',
        strokeWidth: 2.4,
      }),
      t({
        id: 'sop-dash-live-text',
        name: '实时数据徽章文字',
        x: 44,
        y: 4,
        width: 200,
        height: 30,
        text: '实时示例数据 · 已加载',
        style: { fontSize: 17, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-dash-live-badge', name: '实时示例数据徽章（初始隐藏）', x: 1340, y: 66, width: 260, height: 38, visible: false },
  );

  const ruleTip = hintTip(
    'sop-dash-rule-tip',
    '风险评估规则提示',
    '评估规则：延期 ≥10 天为高风险，4–9 天为中风险',
    1380,
    190,
    420,
    30,
    'right',
  );

  // 左上：项目健康度六维雷达图
  const healthRadar = chart({
    id: 'sop-dash-radar',
    name: '项目健康度六维雷达图',
    x: 120,
    y: 228,
    width: 720,
    height: 300,
    chartType: 'radar',
    title: '项目健康度六维评估（示例数据 · 满分 100）',
    categories: ['进度', '质量', '成本', '沟通', '风险', '满意度'],
    series: [
      { name: '当前项目', values: [88, 82, 76, 90, 72, 86], color: C.orange },
      { name: '目标基线', values: [85, 85, 80, 85, 80, 85], color: C.blue },
    ],
    options: {
      palette: [C.orange, C.blue, '#10B981', '#8B5CF6'],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 100,
      smooth: false,
      radarShape: 'polygon',
      pointRadius: 5,
      valuePrefix: '',
      valueSuffix: '',
      fontSize: 16,
      titleSize: 21,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#CBD5E1',
      gridColor: '#E2E8F0',
      background: '#FFFFFF',
      radius: 22,
      padding: 20,
      legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 中上：验收与里程碑插画
  const radarNote = t({
    id: 'sop-dash-radar-note',
    name: '项目健康度解读',
    x: 122,
    y: 532,
    width: 720,
    height: 26,
    text: '六维满分 100；风险维度 72 分低于基线 80 分，建议优先制定缓解措施并纳入周会跟踪（示例数据）。',
    style: { fontSize: 14, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const milestoneArt = img({
    id: 'sop-dash-art',
    name: '验收与里程碑插画',
    x: 870,
    y: 228,
    width: 480,
    height: 320,
    assetId: 'sop-asset-milestone',
    fit: 'contain',
    radius: 22,
    alt: '验收与里程碑插画：一条上升的里程碑路线依次经过 M1 启动会、M2 方案冻结、M3 UAT 通过、M4 验收签署四个节点，旁边是交付物清单与带红色验收印章的验收确认单，右上角标注里程碑 5 / 7。',
    border: { color: '#C9D8EC', width: 2, opacity: 1 },
    shadow: cardShadow,
  });

  // 右上：延期天数滑块与风险评估按钮
  const delaySlider = slider({
    id: 'sop-dash-delay-slider',
    name: '延期天数滑块',
    x: 20,
    y: 120,
    width: 380,
    height: 100,
    label: '延期天数',
    min: 0,
    max: 20,
    step: 1,
    value: 3,
    unit: '天',
    decimals: 0,
    showValue: true,
    variableName: 'delay_days',
    syncFromVariable: false,
    trackColor: C.track,
    fillColor: C.orange,
    thumbColor: C.orangeDark,
    textColor: C.ink,
    fontSize: 19,
  });
  const evalBtn = actionBtn({
    id: 'sop-dash-eval-btn',
    name: '评估风险按钮',
    label: '评估风险',
    x: 22,
    y: 264,
    width: 220,
    height: 46,
    icon: 'shield',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 20,
  });
  addPressFeedback(evalBtn);
  interact(evalBtn, 'click', [
    act.wait(160),
    act.branch(
      when('delay_days', 'gte', '10'),
      [
        act.setVar('risk_level', '高风险'),
        act.show('sop-dash-risk-high', 'rise'),
        act.hide('sop-dash-risk-mid', 'fade'),
        act.hide('sop-dash-risk-low', 'fade'),
        act.audio('sop-alert', false),
      ],
      [
        act.branch(
          when('delay_days', 'gte', '4'),
          [
            act.setVar('risk_level', '中风险'),
            act.show('sop-dash-risk-mid', 'rise'),
            act.hide('sop-dash-risk-high', 'fade'),
            act.hide('sop-dash-risk-low', 'fade'),
          ],
          [
            act.setVar('risk_level', '低风险'),
            act.show('sop-dash-risk-low', 'rise'),
            act.hide('sop-dash-risk-high', 'fade'),
            act.hide('sop-dash-risk-mid', 'fade'),
            act.audio('sop-success', false),
          ],
        ),
      ],
    ),
  ]);
  interact(evalBtn, 'doubleClick', [act.audio('sop-chime', false)]);
  interact(evalBtn, 'hoverEnter', [act.show('sop-dash-rule-tip', 'fade')]);
  interact(evalBtn, 'hoverLeave', [act.hide('sop-dash-rule-tip', 'fade')]);

  const sliderPanel = group(
    [
      shape('roundRect', {
        id: 'sop-dash-panel-bg',
        name: '风险模拟台底板',
        x: 0,
        y: 0,
        width: 420,
        height: 320,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'sop-dash-panel-icon',
        name: '风险模拟台图标',
        x: 22,
        y: 14,
        width: 42,
        height: 42,
        icon: 'clock',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'sop-dash-panel-title',
        name: '风险模拟台标题',
        x: 74,
        y: 16,
        width: 320,
        height: 36,
        text: '风险模拟台',
        style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'sop-dash-delay-value',
        name: '当前延期天数（动态文本）',
        x: 22,
        y: 64,
        width: 376,
        height: 48,
        text: '当前延期：{{delay_days}} 天',
        background: { type: 'solid', color: C.navy },
        radius: 14,
        padding: 6,
        style: {
          fontSize: 30,
          fontWeight: 800,
          color: C.onDark,
          align: 'center',
          valign: 'middle',
          wrap: false,
          lineHeight: 1.2,
        },
      }),
      delaySlider,
      t({
        id: 'sop-dash-risk-level',
        name: '风险等级（动态文本）',
        x: 22,
        y: 226,
        width: 376,
        height: 32,
        text: '风险等级：{{risk_level}}',
        style: { fontSize: 23, fontWeight: 700, color: C.orangeDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      evalBtn,
      t({
        id: 'sop-dash-eval-hint',
        name: '评估按钮操作提示',
        x: 252,
        y: 264,
        width: 146,
        height: 46,
        text: '拖动后点击评估',
        style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-dash-panel', name: '风险模拟台面板', x: 1380, y: 228, width: 420, height: 320 },
  );

  // 右下：三档风险应对卡片（按 risk_level 显隐切换）
  const riskSpecs = [
    {
      key: 'low',
      accent: C.green,
      titleColor: C.greenDark,
      bg: '#F6FEF9',
      stroke: '#34D399',
      title: '低风险 · 观察记录',
      pill: '0–3 天',
      body: '建议：保持 2 天缓冲，按周跟踪关键路径，在周报中同步里程碑状态即可。',
      note: '处理人：项目经理 · 每周跟踪',
    },
    {
      key: 'mid',
      accent: C.orange,
      titleColor: C.orangeDark,
      bg: '#FFFAF3',
      stroke: '#FDBA74',
      title: '中风险 · 制定追赶计划',
      pill: '4–9 天',
      body: '建议：拆分关键路径、增加 2 人天投入，并提前 3 个工作日向客户书面预警。',
      note: '处理人：项目经理牵头 · 3 日内提交追赶计划',
    },
    {
      key: 'high',
      accent: C.red,
      titleColor: C.redDark,
      bg: '#FFF7F7',
      stroke: '#FCA5A5',
      title: '高风险 · 立即升级',
      pill: '≥10 天',
      body: '建议：24 小时内提交书面追赶方案并升级交付总监，评估变更或资源追加。',
      note: '处理人：交付总监 · 立即升级并同步客户',
    },
  ] as const;
  const riskCards = riskSpecs.map((spec) =>
    group(
      [
        shape('roundRect', {
          id: `sop-dash-risk-${spec.key}-bg`,
          name: `${spec.title}底板`,
          x: 0,
          y: 0,
          width: 420,
          height: 176,
          radius: 22,
          fill: { type: 'solid', color: spec.bg },
          stroke: { color: spec.stroke, width: 2 },
          shadow: cardShadow,
        }),
        shape('rect', {
          id: `sop-dash-risk-${spec.key}-bar`,
          name: `${spec.title}强调条`,
          x: 0,
          y: 22,
          width: 7,
          height: 132,
          radius: 3,
          fill: { type: 'solid', color: spec.accent },
        }),
        t({
          id: `sop-dash-risk-${spec.key}-title`,
          name: `${spec.title}标题`,
          x: 24,
          y: 14,
          width: 270,
          height: 36,
          text: spec.title,
          style: { fontSize: 24, fontWeight: 700, color: spec.titleColor, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `sop-dash-risk-${spec.key}-pill`,
          name: `${spec.title}延期区间`,
          x: 300,
          y: 18,
          width: 96,
          height: 28,
          text: spec.pill,
          background: { type: 'solid', color: '#FFFFFF' },
          radius: 14,
          padding: 2,
          style: {
            fontSize: 15,
            fontWeight: 700,
            color: spec.titleColor,
            align: 'center',
            valign: 'middle',
            wrap: false,
            lineHeight: 1.3,
          },
        }),
        t({
          id: `sop-dash-risk-${spec.key}-body`,
          name: `${spec.title}应对建议`,
          x: 24,
          y: 58,
          width: 372,
          height: 72,
          text: spec.body,
          style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
        }),
        t({
          id: `sop-dash-risk-${spec.key}-note`,
          name: `${spec.title}处理人`,
          x: 24,
          y: 136,
          width: 372,
          height: 28,
          text: spec.note,
          style: { fontSize: 16, fontWeight: 700, color: spec.titleColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      {
        id: `sop-dash-risk-${spec.key}`,
        name: `${spec.title}卡片`,
        x: 1380,
        y: 560,
        width: 420,
        height: 176,
        visible: spec.key === 'low',
      },
    ),
  );

  const riskTimer = timer({
    id: 'sop-dash-timer',
    name: '风险评审 5 分钟倒计时',
    x: 1380,
    y: 748,
    width: 420,
    height: 140,
    mode: 'countdown',
    duration: 300,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请暂停并复核风险应对',
    style: { color: C.ink, bg: '#F8FAFC', borderColor: '#CBD5E1', accent: C.orange, fontSize: 38, radius: 18 },
    shadow: { enabled: false, color: C.navy, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });

  // 左下：交付健康度进度面板
  const healthBars = [
    { id: 'sop-dash-progress-1', label: '整体进度 · 72%', y: 102, value: 72, c1: C.navy, c2: C.blue },
    { id: 'sop-dash-progress-2', label: '里程碑达成率 · 5 / 7（71%）', y: 172, value: 71, c1: '#EA580C', c2: C.orange },
    { id: 'sop-dash-progress-3', label: '缺陷关闭率 · 84%', y: 242, value: 84, c1: '#047857', c2: '#10B981' },
  ] as const;
  const progressCard = group(
    [
      shape('roundRect', {
        id: 'sop-dash-progress-bg',
        name: '交付健康度底板',
        x: 0,
        y: 0,
        width: 420,
        height: 336,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'sop-dash-progress-title',
        name: '交付健康度标题',
        x: 24,
        y: 16,
        width: 240,
        height: 38,
        text: '交付健康度',
        style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'sop-dash-progress-note',
        name: '交付健康度数据说明',
        x: 248,
        y: 22,
        width: 148,
        height: 28,
        text: '示例数据',
        style: { fontSize: 16, fontWeight: 400, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...healthBars.flatMap((item) => [
        t({
          id: `${item.id}-label`,
          name: `${item.label}标签`,
          x: 24,
          y: item.y - 30,
          width: 372,
          height: 28,
          text: item.label,
          style: { fontSize: 19, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        progress({
          id: item.id,
          name: `${item.label}进度条`,
          x: 24,
          y: item.y,
          width: 372,
          height: 22,
          value: item.value,
          orientation: 'horizontal',
          trackColor: C.track,
          fillColor: item.c1,
          fillColor2: item.c2,
          radius: 11,
          showLabel: false,
          labelColor: C.ink,
          fontSize: 16,
          labelPosition: 'right',
        }),
      ]),
      t({
        id: 'sop-dash-progress-foot',
        name: '交付健康度数据口径',
        x: 24,
        y: 286,
        width: 372,
        height: 32,
        text: '数据口径：以周报与缺陷台账为准（示例）',
        style: { fontSize: 16, fontWeight: 400, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-dash-progress', name: '交付健康度进度卡片', x: 120, y: 560, width: 420, height: 336 },
  );
  for (const bar of progressCard.children) {
    if (bar.type === 'progress') animate(bar, 'barFill', { duration: 760 });
  }

  // 中下：里程碑交付物填空
  const milestoneBlank = fillBlank({
    id: 'sop-dash-fill',
    name: '里程碑交付物填空',
    x: 570,
    y: 560,
    width: 780,
    height: 336,
    prefix: '数据看板 · 里程碑填空',
    question: 'M2 方案冻结需交付______；M3 验收签署前需准备______。',
    blanks: [
      { id: 'sop-dash-blank-1', label: '第 1 空 · M2 方案冻结', placeholder: '如：实施方案', answers: ['实施方案', '项目实施方案'], width: 200 },
      { id: 'sop-dash-blank-2', label: '第 2 空 · M3 验收签署', placeholder: '如：验收确认单', answers: ['验收确认单', '验收单'], width: 200 },
    ],
    explanation: 'M2 方案冻结需交付《项目实施方案》与验收标准；M3 验收签署前须完成 UAT 用例验证，并准备《验收确认单》供客户签字。',
    correctText: '两空全对！里程碑与交付物对应清晰。',
    wrongText: '还有空没填对，回看验收标准页的交付物验收表。',
    variableName: 'dash_blank',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      inputBg: '#F8FAFC',
      inputBorder: '#CBD5E1',
      focusColor: C.orange,
      accent: C.orange,
      correctColor: '#15803D',
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 21,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const nav = navNodes('sop-dash', '交付数据看板 · 拖动滑块模拟延期，点击「评估风险」查看应对');
  addPressFeedback(nav[0]);
  addPressFeedback(nav[1]);

  add(
    p,
    grid,
    kick,
    title,
    num,
    lead,
    liveBadge,
    ruleTip,
    healthRadar,
    radarNote,
    milestoneArt,
    sliderPanel,
    ...riskCards,
    riskTimer,
    progressCard,
    milestoneBlank,
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(healthRadar, 'chartReveal', { duration: 900 });
  animate(radarNote, 'fadeIn');
  animate(milestoneArt, 'riseIn');
  animate(sliderPanel, 'zoomIn');
  animate(riskCards[0], 'fadeIn');
  animate(riskTimer, 'riseIn');
  animate(progressCard, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(milestoneBlank, 'riseIn', { startMode: 'withPrev', delay: 200 });

  interact(p, 'pageEnter', [
    act.setVar('delay_days', '3'),
    act.setVar('risk_level', '低风险'),
    act.show('sop-dash-risk-low', 'none'),
    act.hide('sop-dash-risk-mid', 'none'),
    act.hide('sop-dash-risk-high', 'none'),
    act.wait(650),
    act.show('sop-dash-live-badge', 'pop'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(
    p,
    'keyDown',
    [act.setVar('delay_days', '3'), act.setVar('risk_level', '低风险'), act.resetPage()],
    { key: 'r' },
  );
  interact(p, 'keyDown', [act.show('sop-dash-live-badge', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-dash-live-badge', 'fade'), act.hide('sop-dash-rule-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '本页是交付数据看板。左上雷达图从进度、质量、成本、沟通、风险、满意度六个维度对比当前项目与目标基线（示例数据）：进度 88、质量 82、成本 76、沟通 90、风险 72、满意度 86。中间插画把 M1 启动会、M2 方案冻结、M3 UAT 通过、M4 验收签署四个节点和《验收确认单》放在同一条验收路线上。右侧风险模拟台请学员拖动滑块调节延期天数，观察「当前延期：{{delay_days}} 天」动态文本变化，再点击「评估风险」：0–3 天为低风险，4–9 天为中风险，≥10 天为高风险，分支会同步切换下方应对卡并触发对应提示音。左下进度条展示整体进度 72%、里程碑达成率 71%、缺陷关闭率 84%；下方填空题请补齐 M2、M3 对应的交付物；计时器用于 5 分钟风险评审。全部数值均为示例，请按项目实际替换。',
    goal: '能读懂项目健康度雷达图、进度条与里程碑交付物，并能用延期天数模拟风险等级、触发对应应对方案。',
    points: [
      '项目健康度六维：进度 88、质量 82、成本 76、沟通 90、风险 72、满意度 86，风险维度低于基线，需要优先关注。',
      '风险分级规则：延期 0–3 天为低风险（观察记录），4–9 天为中风险（追赶计划），≥10 天为高风险（立即升级）。',
      '滑块变量 delay_days 实时写入动态文本；点击「评估风险」后由 branch 根据区间设置 risk_level 并切换三张应对卡。',
      '里程碑交付物：M2 方案冻结对应《项目实施方案》与验收标准；M3 验收签署前须完成 UAT 并准备《验收确认单》。',
      '进度条数据：整体进度 72%、里程碑达成 5 / 7（71%）、缺陷关闭率 84%，均以周报与缺陷台账为准（示例）。',
    ],
    question: '把延期天数滑块调到 8 天并点击「评估风险」，系统会给出什么风险等级？应对动作有哪些？',
    answer: '8 天落在 4–9 天区间，属于中风险：建议拆分关键路径、增加 2 人天投入，并提前 3 个工作日向客户书面预警，由项目经理牵头在 3 日内提交追赶计划。',
    operation: '拖动「延期天数」滑块观察动态文本；点击「评估风险」查看风险等级与下方三档卡片切换（≥10 天会播放预警音）；完成里程碑填空并提交检查；点击计时器开始 5 分钟倒计时；按 R 重置参数，按 F 全屏，按 H 显示数据徽章，点击空白收起提示。',
    transition: '数据看板帮我们提前识别风险；当异常已经发生，下一页进入异常处理决策树。',
    board: '风险分级口诀：三天观察、四到九天追赶、十天以上升级。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 异常处理
function buildExceptionsPage(): Page {
  const p = page(
    'sop-exceptions',
    '异常处理',
    { type: 'gradient', color: C.bg, color2: '#E8EEF7', angle: 160 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('exc-grid', false);
  const kick = kicker('exc-kicker', '异常处理 · ESCALATION');
  const title = pageTitle('exc-title', '遇到异常，先判断，再按路径处理', 1220);
  const num = pageNum('exc-num', '08 / 10');
  const status = t({
    id: 'exc-status',
    name: '当前场景（动态文本）',
    x: 1400,
    y: 122,
    width: 380,
    height: 36,
    text: '当前场景：{{ex_case|1}} / 3',
    style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左：菱形判断 + 是/否分支决策树（整体放入分组，便于统一入场）
  const tree = group(
    [
      shape('roundRect', {
        id: 'exc-tree-bg',
        name: '决策树面板底板',
        x: 0,
        y: 0,
        width: 840,
        height: 664,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'exc-tree-title',
        name: '决策树标题',
        x: 30,
        y: 18,
        width: 760,
        height: 40,
        text: '决策树 · 先判断是否需要升级',
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'exc-tree-sub',
        name: '决策树说明',
        x: 30,
        y: 62,
        width: 780,
        height: 30,
        text: '判断口径：能否在 24 小时内由交付团队自行闭环',
        style: { fontSize: 20, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('roundRect', {
        id: 'exc-tree-start-bg',
        name: '异常起点底板',
        x: 170,
        y: 106,
        width: 300,
        height: 48,
        radius: 24,
        fill: { type: 'solid', color: C.navy },
      }),
      t({
        id: 'exc-tree-start-text',
        name: '异常起点文字',
        x: 170,
        y: 106,
        width: 300,
        height: 48,
        text: '发现交付异常',
        style: { fontSize: 22, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('arrow', {
        id: 'exc-tree-arrow-in',
        name: '进入判断箭头',
        x: 297,
        y: 165,
        width: 46,
        height: 24,
        rotation: 90,
        fill: { type: 'none' },
        stroke: { color: C.navy, width: 4, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      shape('diamond', {
        id: 'exc-tree-diamond',
        name: '判断菱形 · 24 小时能否解决',
        x: 180,
        y: 200,
        width: 280,
        height: 160,
        fill: { type: 'solid', color: C.blueSoft },
        stroke: { color: C.navy, width: 3 },
      }),
      t({
        id: 'exc-tree-diamond-text',
        name: '判断菱形文字',
        x: 220,
        y: 242,
        width: 200,
        height: 76,
        text: '24 小时内\n能否自行解决？',
        style: {
          fontSize: 22,
          fontWeight: 700,
          color: C.ink,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.35,
          wrap: true,
        },
      }),
      shape('arrow', {
        id: 'exc-tree-arrow-yes',
        name: '是分支箭头',
        x: 282,
        y: 386,
        width: 76,
        height: 24,
        rotation: 90,
        fill: { type: 'none' },
        stroke: { color: C.greenDark, width: 4, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      t({
        id: 'exc-tree-yes-label',
        name: '是分支标签',
        x: 336,
        y: 382,
        width: 36,
        height: 34,
        text: '是',
        style: { fontSize: 20, fontWeight: 800, color: C.greenDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('arrow', {
        id: 'exc-tree-arrow-no',
        name: '否分支箭头',
        x: 462,
        y: 268,
        width: 84,
        height: 24,
        fill: { type: 'none' },
        stroke: { color: C.redDark, width: 4, opacity: 1 },
        arrowStart: false,
        arrowEnd: true,
      }),
      t({
        id: 'exc-tree-no-label',
        name: '否分支标签',
        x: 486,
        y: 232,
        width: 36,
        height: 34,
        text: '否',
        style: { fontSize: 20, fontWeight: 800, color: C.redDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('roundRect', {
        id: 'exc-tree-yes-bg',
        name: '现场处置卡片底板',
        x: 100,
        y: 436,
        width: 440,
        height: 140,
        radius: 16,
        fill: { type: 'solid', color: '#ECFDF5' },
        stroke: { color: '#34D399', width: 2 },
      }),
      t({
        id: 'exc-tree-yes-title',
        name: '现场处置标题',
        x: 120,
        y: 450,
        width: 400,
        height: 38,
        text: '是 → 现场处置',
        style: { fontSize: 26, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'exc-tree-yes-body',
        name: '现场处置说明',
        x: 120,
        y: 492,
        width: 400,
        height: 66,
        text: '记录问题 → 给出临时方案\n24 小时内回访客户并确认闭环',
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true },
      }),
      shape('roundRect', {
        id: 'exc-tree-no-bg',
        name: '升级上报卡片底板',
        x: 552,
        y: 218,
        width: 264,
        height: 124,
        radius: 16,
        fill: { type: 'solid', color: C.redSoft },
        stroke: { color: '#F87171', width: 2 },
      }),
      t({
        id: 'exc-tree-no-title',
        name: '升级上报标题',
        x: 572,
        y: 232,
        width: 224,
        height: 38,
        text: '否 → 升级上报',
        style: { fontSize: 24, fontWeight: 700, color: C.redDark, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'exc-tree-no-line1',
        name: '升级路径第一行',
        x: 572,
        y: 276,
        width: 224,
        height: 28,
        text: '项目经理 → 交付总监',
        style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'exc-tree-no-line2',
        name: '升级路径第二行',
        x: 572,
        y: 306,
        width: 224,
        height: 28,
        text: '并同步客户成功负责人',
        style: { fontSize: 18, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('roundRect', {
        id: 'exc-tree-tip-bg',
        name: '判断口径提示底板',
        x: 30,
        y: 592,
        width: 780,
        height: 54,
        radius: 12,
        fill: { type: 'solid', color: C.orangeSoft },
        stroke: { color: '#FED7AA', width: 1.5 },
      }),
      t({
        id: 'exc-tree-tip-text',
        name: '判断口径提示文字',
        x: 44,
        y: 606,
        width: 752,
        height: 28,
        text: '判断口径：影响上线节点？涉及合同或费用？能否在 24 小时内自行闭环？',
        style: { fontSize: 18, fontWeight: 600, color: '#9A3412', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'exc-tree', name: '异常判断决策树', x: 120, y: 224, width: 840, height: 664 },
  );

  // 右上：升级机制翻转卡
  const excFlip = flip({
    id: 'exc-flip',
    name: '升级机制翻转卡',
    x: 980,
    y: 224,
    width: 820,
    height: 280,
    radius: 22,
    titleSize: 30,
    bodySize: 20,
    hint: '点击翻面查看上报路径',
    front: {
      title: '升级机制：什么情况必须升级？',
      body: '三种情形立即升级：影响上线节点、涉及合同变更或费用、24 小时内无法闭环。点击翻面查看上报路径。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '上报路径：逐级升级，同步客户',
      body: '交付工程师 → 项目经理（2 小时内）→ 交付总监（4 小时内）→ 客户成功同步客户。',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  // 场景切换按钮
  const sceneButtons = [
    actionBtn({
      id: 'exc-scene-1',
      name: '场景 1 需求变更按钮',
      label: '① 需求变更',
      x: 980,
      y: 524,
      width: 260,
      height: 52,
      icon: 'edit',
      iconPosition: 'left',
      tone: 'navy',
      fontSize: 20,
    }),
    actionBtn({
      id: 'exc-scene-2',
      name: '场景 2 进度延期按钮',
      label: '② 进度延期',
      x: 1260,
      y: 524,
      width: 260,
      height: 52,
      icon: 'clock',
      iconPosition: 'left',
      tone: 'orange',
      fontSize: 20,
    }),
    btn({
      id: 'exc-scene-3',
      name: '场景 3 质量问题按钮',
      x: 1540,
      y: 524,
      width: 260,
      height: 52,
      label: '③ 质量问题',
      icon: 'warning',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: C.card,
        hoverBackground: C.redSoft,
        textColor: C.redDark,
        fontSize: 20,
        fontWeight: 700,
        radius: 26,
        borderColor: '#F87171',
        borderWidth: 2,
        paddingX: 18,
      },
    }),
  ];
  interact(sceneButtons[0], 'click', [
    act.setVar('ex_case', '1'),
    act.show('exc-plan-1', 'rise'),
    act.hide('exc-plan-2', 'fade'),
    act.hide('exc-plan-3', 'fade'),
  ]);
  interact(sceneButtons[1], 'click', [
    act.setVar('ex_case', '2'),
    act.show('exc-plan-2', 'rise'),
    act.hide('exc-plan-1', 'fade'),
    act.hide('exc-plan-3', 'fade'),
  ]);
  interact(sceneButtons[2], 'click', [
    act.setVar('ex_case', '3'),
    act.show('exc-plan-3', 'rise'),
    act.hide('exc-plan-1', 'fade'),
    act.hide('exc-plan-2', 'fade'),
  ]);
  sceneButtons.forEach((sceneBtn) => {
    animate(sceneBtn, 'pulse', { trigger: 'click' });
    addPressFeedback(sceneBtn);
    interact(sceneBtn, 'hoverEnter', [act.show('sop-exc-tip', 'fade')]);
    interact(sceneBtn, 'hoverLeave', [act.hide('sop-exc-tip', 'fade')]);
  });

  // 三个处理方案卡（初始仅场景 1 可见）
  const scenarios = [
    {
      n: 1,
      accent: C.orange,
      tint: C.orangeSoft,
      title: '场景 1 · 客户中途提出新增需求',
      body: '① 冻结原范围，登记变更请求并评估影响\n② 输出工期与费用变更方案，不口头承诺\n③ 客户签署变更单后，更新里程碑与排期',
      owner: '责任人：项目经理 · 协同：交付工程师',
      note: '原则：先变更、后实施，范围留痕',
      noteColor: '#9A3412',
    },
    {
      n: 2,
      accent: C.blue,
      tint: C.blueSoft,
      title: '场景 2 · 关键里程碑预计延期',
      body: '① 提前 3 个工作日发出书面延期预警\n② 拆分关键路径，给出可执行的追赶计划\n③ 与客户确认调整后的里程碑与资源投入',
      owner: '责任人：项目经理 · 协同：交付总监',
      note: '原则：风险前置暴露，不隐瞒延期',
      noteColor: '#1D4ED8',
    },
    {
      n: 3,
      accent: C.red,
      tint: C.redSoft,
      title: '场景 3 · 上线后出现严重质量问题',
      body: '① 立即隔离问题版本，启动回滚预案\n② 24 小时内提交根因分析与修复计划\n③ 回归测试通过后由客户确认恢复上线',
      owner: '责任人：交付工程师 · 协同：项目经理',
      note: '原则：先止损、再定位，重大缺陷 2 小时上报',
      noteColor: C.redDark,
    },
  ] as const;

  const planCards = scenarios.map((s) =>
    group(
      [
        shape('roundRect', {
          id: `exc-plan-${s.n}-bg`,
          name: `场景 ${s.n} 方案卡底板`,
          x: 0,
          y: 0,
          width: 820,
          height: 296,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        shape('roundRect', {
          id: `exc-plan-${s.n}-bar`,
          name: `场景 ${s.n} 方案强调条`,
          x: 0,
          y: 24,
          width: 8,
          height: 248,
          radius: 4,
          fill: { type: 'solid', color: s.accent },
        }),
        t({
          id: `exc-plan-${s.n}-title`,
          name: `场景 ${s.n} 方案标题`,
          x: 32,
          y: 24,
          width: 560,
          height: 42,
          text: s.title,
          style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
        }),
        t({
          id: `exc-plan-${s.n}-badge`,
          name: `场景 ${s.n} 方案徽标`,
          x: 640,
          y: 28,
          width: 150,
          height: 34,
          text: '处理方案',
          background: { type: 'solid', color: s.tint },
          radius: 17,
          padding: 4,
          style: {
            fontSize: 18,
            fontWeight: 700,
            color: s.accent,
            align: 'center',
            valign: 'middle',
            wrap: false,
            lineHeight: 1.3,
          },
        }),
        t({
          id: `exc-plan-${s.n}-body`,
          name: `场景 ${s.n} 处理步骤`,
          x: 32,
          y: 84,
          width: 756,
          height: 122,
          text: s.body,
          style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.65, wrap: true },
        }),
        t({
          id: `exc-plan-${s.n}-owner`,
          name: `场景 ${s.n} 责任人`,
          x: 32,
          y: 218,
          width: 560,
          height: 32,
          text: s.owner,
          style: { fontSize: 20, fontWeight: 700, color: '#475569', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `exc-plan-${s.n}-note`,
          name: `场景 ${s.n} 处理原则`,
          x: 32,
          y: 252,
          width: 500,
          height: 36,
          text: s.note,
          background: { type: 'solid', color: s.tint },
          radius: 18,
          padding: 4,
          style: { fontSize: 18, fontWeight: 700, color: s.noteColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `exc-plan-${s.n}`, name: `场景 ${s.n} 处理方案卡`, x: 980, y: 590, width: 820, height: 296, visible: s.n === 1 },
    ),
  );

  const excTip = hintTip(
    'sop-exc-tip',
    '异常处理快捷键提示',
    '快捷键：F 全屏 · H 显示提示 · 点击空白收起提示',
    980,
    186,
    820,
    30,
    'right',
  );
  const nav = navNodes('exc', '异常处理 · 先判断再升级，避免问题扩大');
  addPressFeedback(nav[0]);
  addPressFeedback(nav[1]);

  add(
    p,
    grid,
    kick,
    title,
    num,
    status,
    excTip,
    tree,
    excFlip,
    ...sceneButtons,
    ...planCards,
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(tree, 'slideInLeft');
  animate(excFlip, 'riseIn', { startMode: 'withPrev', delay: 140 });
  animate(planCards[0], 'riseIn', { duration: 540 });

  interact(p, 'pageEnter', [
    act.setVar('ex_case', '1'),
    act.show('exc-plan-1', 'none'),
    act.hide('exc-plan-2', 'none'),
    act.hide('exc-plan-3', 'none'),
    act.wait(600),
    act.show('sop-exc-tip', 'rise'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.show('sop-exc-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-exc-tip', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '异常处理的第一步不是立刻救火，而是先判断：能否在 24 小时内由交付团队自行闭环？左侧决策树给出主干：能自行解决则现场处置并 24 小时内回访；否则立即升级，沿“交付工程师 → 项目经理 → 交付总监 → 客户成功”逐级上报。右上方翻转卡片说明升级机制与上报时限，请翻面核对。下方三个场景按钮分别演示需求变更、进度延期与质量问题三类处理方案，点击可切换方案卡，右上角动态场景编号同步变化。场景与时限为教学示例，可替换为企业内部制度。',
    goal: '掌握异常处理“先判断、再升级”的决策路径，能针对需求变更、进度延期、质量问题三类场景给出标准处理动作。',
    points: [
      '判断口径：影响上线节点、涉及合同或费用、24 小时内无法自行闭环，满足任一条件即升级。',
      '升级路径：交付工程师 → 项目经理（2 小时内）→ 交付总监（4 小时内）→ 客户成功同步客户。',
      '场景 1 需求变更：冻结原范围、登记变更请求、输出工期费用方案，客户签署变更单后再排期。',
      '场景 2 进度延期：提前 3 个工作日书面预警，拆分关键路径并给出追赶计划，与客户确认资源投入。',
      '场景 3 质量问题：隔离问题版本并启动回滚，24 小时内提交根因分析与修复计划，回归通过后恢复上线。',
    ],
    question: '上线后出现严重质量问题，第一步应该做什么？为什么不能先追查原因再处理？',
    answer: '第一步是立即隔离问题版本并启动回滚预案，先止损；再在 24 小时内提交根因分析与修复计划，回归测试通过后由客户确认恢复上线。先追因会导致影响面扩大。',
    operation: '借助左侧决策树讲解判断口径；翻转右上角升级机制卡片；依次点击三个场景按钮切换处理方案卡，观察右上角动态场景编号；悬停场景按钮可显示快捷键提示；按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '异常处理路径清晰后，进入演练与小结，用排序与选择题检验全流程掌握情况。',
    board: '异常处理口诀：先判断、再升级；先止损、再定位；风险前置、不隐瞒延期。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 演练与小结
interface TakeawayCard {
  card: GroupNode;
}

/** 演练页顶部要点卡：405×114，编号 + 标题 + 说明 */
function takeawayCard(index: number, title: string, desc: string, accent: string, numColor: string, x: number): TakeawayCard {
  const card = group(
    [
      shape('roundRect', {
        id: `sum-tip-${index}-bg`,
        name: `要点卡 ${index} 底板`,
        x: 0,
        y: 0,
        width: 405,
        height: 114,
        radius: 18,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('rect', {
        id: `sum-tip-${index}-bar`,
        name: `要点卡 ${index} 强调条`,
        x: 0,
        y: 16,
        width: 6,
        height: 82,
        radius: 3,
        fill: { type: 'solid', color: accent },
      }),
      shape('roundRect', {
        id: `sum-tip-${index}-num-bg`,
        name: `要点卡 ${index} 编号底板`,
        x: 20,
        y: 18,
        width: 44,
        height: 44,
        radius: 12,
        fill: { type: 'solid', color: accent },
      }),
      t({
        id: `sum-tip-${index}-num`,
        name: `要点卡 ${index} 编号`,
        x: 20,
        y: 18,
        width: 44,
        height: 44,
        text: `0${index}`,
        style: { fontSize: 18, fontWeight: 800, color: numColor, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: `sum-tip-${index}-title`,
        name: `要点卡 ${index} 标题`,
        x: 78,
        y: 8,
        width: 310,
        height: 44,
        text: title,
        style: { fontSize: 28, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: `sum-tip-${index}-desc`,
        name: `要点卡 ${index} 说明`,
        x: 78,
        y: 52,
        width: 315,
        height: 38,
        text: desc,
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.3, wrap: true },
      }),
    ],
    { id: `sum-tip-${index}`, name: `要点卡 ${index} · ${title}`, x, y: 196, width: 405, height: 114 },
  );
  return { card };
}

function buildSummaryPage(): Page {
  const p = page(
    'sop-summary',
    '演练与小结',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const confetti = effect({
    id: 'sum-confetti',
    name: '验收通过彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.blue, '#10B981', '#FBBF24', '#60A5FA'],
    count: 56,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });
  const grid = gridOverlay('sum-grid', false);

  const kick = kicker('sum-kicker', '演练与小结 · REVIEW & DRILL');
  const title = pageTitle('sum-title', '演练与小结：把流程变成肌肉记忆', 1000);
  const num = pageNum('sum-num', '09 / 10');
  const status = t({
    id: 'sum-status',
    name: '演练状态（动态文本）',
    x: 1130,
    y: 120,
    width: 670,
    height: 34,
    text: '排序校验 {{sop_order|未检查}} · 答题结果 {{quiz_sop|未作答}}',
    style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 四条要点卡
  const tips = [
    takeawayCard(1, '先交底', '范围、工期与验收口径写入章程。', C.navy, C.onDark, 120),
    takeawayCard(2, '再确认', '方案与验收标准评审通过后开工。', C.orange, C.ink, 545),
    takeawayCard(3, '强执行', '按周复盘，阻塞 24 小时内升级。', C.blue, '#FFFFFF', 970),
    takeawayCard(4, '重闭环', '签署验收单并归档才算交付。', '#047857', '#FFFFFF', 1395),
  ];

  // 左侧：七步流程拖拽排序
  const sortItems = [
    { id: 'sum-sort-item-1', text: '签约交底：确认范围与干系人' },
    { id: 'sum-sort-item-2', text: '项目立项：组建团队冻结里程碑' },
    { id: 'sum-sort-item-3', text: '方案确认：评审方案与验收标准' },
    { id: 'sum-sort-item-4', text: '过程执行：按周交付并同步进展' },
    { id: 'sum-sort-item-5', text: '联调测试：完成 UAT 与缺陷闭环' },
    { id: 'sum-sort-item-6', text: '客户验收：签署验收单完成上线' },
    { id: 'sum-sort-item-7', text: '复盘移交：归档资料并移交客户' },
  ];
  const sumSort = sortable({
    id: 'sum-sort',
    name: '七步交付流程拖拽排序',
    x: 120,
    y: 326,
    width: 810,
    height: 564,
    prompt: '请把 7 个交付步骤按正确顺序排列',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'sop_order',
    explanation: '先交底立项，再方案确认与执行，最后验收复盘。',
    correctText: '排序正确！7 步流程已掌握。',
    wrongText: '顺序还不对，按「准备—执行—验收」再排一次。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.orangeSoft,
      activeBorder: C.orange,
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.orange,
      fontSize: 20,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 右侧：流程顺序随堂测验
  const sumQuiz = quiz({
    id: 'sum-quiz',
    name: '流程顺序随堂选择题',
    x: 956,
    y: 326,
    width: 844,
    height: 564,
    prefix: '流程演练 · 第 1 题',
    question: '签约完成后，项目交付的第一步应该做什么？',
    options: [
      { id: 'sum-quiz-opt-1', text: '直接开始编码与部署', correct: false },
      { id: 'sum-quiz-opt-2', text: '完成合同与范围交底，召开启动会', correct: true },
      { id: 'sum-quiz-opt-3', text: '先安排客户签署验收单', correct: false },
      { id: 'sum-quiz-opt-4', text: '直接编写项目复盘报告', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'quiz_sop',
    explanation: '正确顺序：签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。',
    correctText: '回答正确！先交底、再立项。',
    wrongText: '再想想：先确认范围与干系人，才能启动项目。',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.orange,
      correctColor: '#15803D',
      wrongColor: C.red,
      fontSize: 20,
      questionSize: 30,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 底部按钮
  const restartBtn = actionBtn({
    id: 'sum-restart',
    name: '重新演练按钮',
    label: '重新演练',
    x: 120,
    y: 924,
    width: 236,
    height: 64,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 24,
  });
  interact(restartBtn, 'click', [act.restart()]);
  addPressFeedback(restartBtn);

  const coverBtn = actionBtn({
    id: 'sum-cover',
    name: '回到封面按钮',
    label: '回到封面',
    x: 376,
    y: 924,
    width: 236,
    height: 64,
    icon: 'home',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 24,
  });
  interact(coverBtn, 'click', [act.goto('sop-cover')]);
  addPressFeedback(coverBtn);

  const nextBtn = actionBtn({
    id: 'sop-sum-next',
    name: '进入通关演练按钮',
    label: '进入通关演练',
    x: 1240,
    y: 924,
    width: 260,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 23,
  });
  interact(nextBtn, 'click', [act.next()]);
  interact(nextBtn, 'hoverEnter', [act.show('sop-sum-tip', 'fade')]);
  interact(nextBtn, 'hoverLeave', [act.hide('sop-sum-tip', 'fade')]);
  addPressFeedback(nextBtn);

  const bottomHint = t({
    id: 'sum-bottom-hint',
    name: '演练底部提示',
    x: 640,
    y: 938,
    width: 580,
    height: 36,
    text: '重新演练会清空全部变量并回到封面；也可返回上一页复习异常处理。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const sumTip = hintTip(
    'sop-sum-tip',
    '演练与小结快捷键提示',
    '快捷键：F 全屏 · 1 流程全景 · 2 通关演练 · 点击空白收起',
    1130,
    160,
    670,
    30,
    'right',
  );

  const prevBtn = actionBtn({
    id: 'sum-prev',
    name: '上一页按钮',
    label: '上一页',
    x: 1520,
    y: 924,
    width: 280,
    height: 64,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 24,
  });
  interact(prevBtn, 'click', [act.prev()]);
  addPressFeedback(prevBtn);

  add(
    p,
    confetti,
    grid,
    kick,
    title,
    num,
    status,
    sumTip,
    ...tips.map((tip) => tip.card),
    sumSort,
    sumQuiz,
    restartBtn,
    coverBtn,
    nextBtn,
    bottomHint,
    prevBtn,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(tips[0].card, 'riseIn');
  animate(tips[1].card, 'riseIn', { startMode: 'withPrev', delay: 90 });
  animate(tips[2].card, 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(tips[3].card, 'riseIn', { startMode: 'withPrev', delay: 270 });
  animate(sumSort, 'slideInLeft');
  animate(sumQuiz, 'slideInRight', { startMode: 'withPrev', delay: 140 });
  animate(nextBtn, 'fadeIn');

  interact(p, 'pageEnter', [act.setVar('sop_order', ''), act.setVar('quiz_sop', ''), act.wait(600), act.show('sop-sum-tip', 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('sop-overview')], { key: '1' });
  interact(p, 'keyDown', [act.goto('sop-final')], { key: '2' });
  interact(p, 'keyDown', [act.show('sop-sum-tip', 'pop')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('sop-sum-tip', 'fade')]);

  richNotes(p, {
    minutes: 5,
    script:
      '先用四条要点收束全课：先交底、再确认、强执行、重闭环，并提醒学员把这四句话带回项目。随后进入演练：右侧选择题正确选项是 B，签约完成后先完成合同与范围交底并召开启动会，再进入项目立项与方案确认；左侧请学员把 7 个交付步骤拖拽排序，正确顺序为签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。完成后可看彩带反馈，右上角动态显示排序校验与答题结果。点击「重新演练」会重置变量并回到封面，点击「回到封面」只返回第 1 页；点击「进入通关演练」继续第 10 页的综合测验。',
    goal: '用四条要点收束七步交付流程，并通过流程排序与随堂选择题检验学员对步骤顺序和启动动作的掌握。',
    points: [
      '四条口诀：先交底（范围工期验收口径写入章程）、再确认（方案与验收标准评审后开工）、强执行（按周复盘，阻塞 24 小时内升级）、重闭环（签署验收单并归档才算交付）。',
      '七步正确顺序：签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。',
      '随堂选择题正确选项为 B：签约完成后应先完成合同与范围交底并召开启动会，再进入项目立项。',
      '动态状态显示排序校验与答题结果；「重新演练」会重置全部变量并回到封面，「回到封面」只跳转第 1 页。',
    ],
    question: '为什么“客户验收”必须排在“联调测试”之后？如果顺序颠倒会带来什么风险？',
    answer: '联调测试完成 UAT 用例验证与缺陷闭环，是上线切换与签署验收确认单的前提；若先验收再测试，遗留缺陷会在验收后集中暴露，导致验收确认单失去约束力并引发返工。',
    operation: '先在右侧完成选择题并查看解析，再在左侧拖拽 7 个步骤并检查排序；观察彩带特效与右上角动态状态；点击「重新演练」「回到封面」或「进入通关演练」；按 1 回到流程全景，按 2 直达通关演练，按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '前九页讲完、练完，最后用四道关卡做一次通关演练：复盘步骤、综合选择、异常配对与验收冲刺排序。',
    board: '四句口诀：先交底、再确认、强执行、重闭环。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 常见问题与通关演练
function buildFinalDrillPage(): Page {
  const p = page(
    'sop-final',
    '常见问题与通关演练',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'flip', duration: 560, easing: 'easeInOutCubic' },
  );

  const grid = gridOverlay('sop-final-grid', false);
  const kick = kicker('sop-final-kicker', '通关演练 · FINAL DRILL');
  const title = pageTitle('sop-final-title', '常见问题与通关演练', 860);
  const num = pageNum('sop-final-num', '10 / 10');
  const status = t({
    id: 'sop-final-status',
    name: '通关状态（动态文本）',
    x: 1000,
    y: 132,
    width: 800,
    height: 34,
    text: "答题 {{quiz_final|待作答}} · 配对 {{final_match|待检查}} · 打卡 {{if(sop_checked_in == 'true', '已打卡', '未打卡')}}",
    style: { fontSize: 17, fontWeight: 600, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const lead = t({
    id: 'sop-final-lead',
    name: '通关演练导语',
    x: 122,
    y: 180,
    width: 1520,
    height: 28,
    text: '四关挑战：点选复盘步骤 → 完成综合选择题 → 异常与处理连线配对 → 验收冲刺五步排序；全部完成并打卡即可通关（题目为教学示例）。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const readyBadge = group(
    [
      shape('roundRect', {
        id: 'sop-final-ready-bg',
        name: '通关演练就绪徽章底板',
        x: 0,
        y: 0,
        width: 286,
        height: 38,
        radius: 19,
        fill: { type: 'solid', color: '#ECFDF5' },
        stroke: { color: '#34D399', width: 1.5 },
      }),
      icon({
        id: 'sop-final-ready-icon',
        name: '通关演练就绪徽章图标',
        x: 12,
        y: 7,
        width: 24,
        height: 24,
        icon: 'check',
        color: '#047857',
        strokeWidth: 2.4,
      }),
      t({
        id: 'sop-final-ready-text',
        name: '通关演练就绪徽章文字',
        x: 44,
        y: 4,
        width: 226,
        height: 30,
        text: '通关演练已就绪 · 四关全部开放',
        style: { fontSize: 17, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-final-ready-badge', name: '通关演练就绪徽章（初始隐藏）', x: 1324, y: 66, width: 286, height: 38, visible: false },
  );

  // 顶部：复盘五步 stepper
  const reviewStepper = stepper({
    id: 'sop-final-stepper',
    name: '交付复盘五步步骤条',
    x: 120,
    y: 212,
    width: 1020,
    height: 160,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'sop_review_step',
    steps: [
      { id: 'sop-final-step-1', title: '复盘准备', desc: '收集周报与验收记录', icon: 'file' },
      { id: 'sop-final-step-2', title: '数据还原', desc: '还原计划与实际差异', icon: 'chartLine' },
      { id: 'sop-final-step-3', title: '原因分析', desc: '区分范围与资源原因', icon: 'search' },
      { id: 'sop-final-step-4', title: '改进跟踪', desc: '改进项写进责任人', icon: 'target' },
      { id: 'sop-final-step-5', title: '资产沉淀', desc: '归档模板与案例', icon: 'layers' },
    ],
    style: {
      accent: C.orange,
      doneColor: C.green,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.orangeSoft,
      borderColor: C.rule,
      titleSize: 19,
      descSize: 15,
      radius: 14,
    },
  });

  // 右上：分层行动计划卡片（可展开 / 收起 + 完成打卡）
  const planToggleBtn = actionBtn({
    id: 'sop-final-toggle-btn',
    name: '展开收起行动计划按钮',
    label: '展开/收起',
    x: 470,
    y: 10,
    width: 150,
    height: 34,
    icon: 'eye',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 15,
  });
  planToggleBtn.style.paddingX = 12;
  const planCheckinBtn = actionBtn({
    id: 'sop-final-checkin-btn',
    name: '完成打卡按钮',
    label: '完成打卡',
    x: 20,
    y: 116,
    width: 140,
    height: 30,
    icon: 'check',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 15,
  });
  planCheckinBtn.style.paddingX = 12;
  addPressFeedback(planToggleBtn);
  addPressFeedback(planCheckinBtn);
  interact(planToggleBtn, 'click', [act.toggle('sop-final-plan-body', 'fade')]);
  interact(planCheckinBtn, 'click', [act.toggleVar('sop_checked_in'), act.audio('sop-success', false)]);

  const planTiers = [
    {
      key: 'basic',
      title: '基础层 · 流程梳理',
      desc: '梳理 3 个里程碑与交付物',
      fill: '#EFF6FF',
      stroke: '#BFDBFE',
      titleColor: '#1D4ED8',
    },
    {
      key: 'advanced',
      title: '进阶层 · 风险模拟',
      desc: '模拟 8 天延期并写出应对',
      fill: '#FFF7ED',
      stroke: '#FED7AA',
      titleColor: C.orangeDark,
    },
    {
      key: 'challenge',
      title: '挑战层 · 主导评审',
      desc: '主导评审并归档验收资料',
      fill: '#ECFDF5',
      stroke: '#A7F3D0',
      titleColor: C.greenDark,
    },
  ] as const;
  const planBody = group(
    planTiers.flatMap((tier, index) => {
      const x = 20 + index * 204;
      return [
        shape('roundRect', {
          id: `sop-final-plan-${tier.key}-bg`,
          name: `${tier.title}卡片底板`,
          x,
          y: 48,
          width: 192,
          height: 64,
          radius: 12,
          fill: { type: 'solid', color: tier.fill },
          stroke: { color: tier.stroke, width: 1.5 },
        }),
        t({
          id: `sop-final-plan-${tier.key}-title`,
          name: `${tier.title}标题`,
          x: x + 12,
          y: 52,
          width: 168,
          height: 24,
          text: tier.title,
          style: { fontSize: 15, fontWeight: 700, color: tier.titleColor, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `sop-final-plan-${tier.key}-desc`,
          name: `${tier.title}说明`,
          x: x + 12,
          y: 78,
          width: 168,
          height: 28,
          text: tier.desc,
          style: { fontSize: 13, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ];
    }),
    { id: 'sop-final-plan-body', name: '分层行动计划详情（可展开收起）', x: 0, y: 0, width: 640, height: 160 },
  );
  const planCard = group(
    [
      shape('roundRect', {
        id: 'sop-final-plan-bg',
        name: '分层行动计划底板',
        x: 0,
        y: 0,
        width: 640,
        height: 160,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('rect', {
        id: 'sop-final-plan-bar',
        name: '分层行动计划强调条',
        x: 0,
        y: 18,
        width: 6,
        height: 42,
        radius: 3,
        fill: { type: 'solid', color: C.orange },
      }),
      t({
        id: 'sop-final-plan-title',
        name: '分层行动计划标题',
        x: 20,
        y: 10,
        width: 180,
        height: 32,
        text: '分层行动计划',
        style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'sop-final-plan-sub',
        name: '分层行动计划说明',
        x: 180,
        y: 12,
        width: 240,
        height: 26,
        text: '任选一层完成 · 课后作业',
        style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      planBody,
      planToggleBtn,
      planCheckinBtn,
      t({
        id: 'sop-final-checkin-state',
        name: '打卡状态（动态文本）',
        x: 170,
        y: 116,
        width: 190,
        height: 30,
        text: "打卡：{{if(sop_checked_in == 'true', '已打卡', '未打卡')}}",
        style: { fontSize: 15, fontWeight: 700, color: C.greenDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'sop-final-plan-hint',
        name: '分层行动计划提示',
        x: 368,
        y: 116,
        width: 252,
        height: 30,
        text: '完成后可对照分层作业落地',
        style: { fontSize: 14, fontWeight: 400, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'sop-final-plan', name: '分层行动计划卡片', x: 1160, y: 212, width: 640, height: 160 },
  );

  // 左：综合选择题
  const finalQuiz = quiz({
    id: 'sop-final-quiz',
    name: '综合选择题 · 验收确认单',
    x: 120,
    y: 384,
    width: 680,
    height: 504,
    prefix: '通关演练 · 综合选择题',
    question: '交付验收阶段，客户签署哪份文件才算正式完成？',
    options: [
      { id: 'sop-final-q-opt-1', text: '项目章程', correct: false },
      { id: 'sop-final-q-opt-2', text: '验收确认单', correct: true },
      { id: 'sop-final-q-opt-3', text: '风险登记册', correct: false },
      { id: 'sop-final-q-opt-4', text: '会议纪要', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'quiz_final',
    explanation: '验收确认单是交付完成的正式凭证；签署前需完成 UAT 用例验证并核对交付物、培训记录与遗留问题。',
    correctText: '回答正确！验收确认单是交付闭环的正式凭证。',
    wrongText: '再想想：项目收尾时，哪份文件由客户签字确认？',
    style: {
      questionColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      optionBg: '#F1F5F9',
      optionHoverBg: '#E2E8F0',
      accent: C.orange,
      correctColor: '#15803D',
      wrongColor: C.red,
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: cardShadow,
  });

  // 中：异常与处理连线配对
  const finalMatch = matching({
    id: 'sop-final-match',
    name: '常见异常与处理要点连线配对',
    x: 820,
    y: 384,
    width: 520,
    height: 504,
    prompt: '连线配对：把四类常见异常与处理要点对应起来',
    leftTitle: '常见异常',
    rightTitle: '处理要点',
    pairs: [
      { id: 'sop-final-pair-1', left: '客户口头新增需求', right: '24 小时内补签变更单并评估工期' },
      { id: 'sop-final-pair-2', left: '关键里程碑延期', right: '提前 3 个工作日书面预警并给追赶计划' },
      { id: 'sop-final-pair-3', left: '上线后严重质量问题', right: '隔离问题版本，启动回滚与根因分析' },
      { id: 'sop-final-pair-4', left: '验收时口径有争议', right: '对照验收标准逐条复核并书面确认' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'final_match',
    explanation: '四类异常各有标准动作：先变更、先预警、先止损、先对照标准，全部留痕后再推进。',
    correctText: '配对全部正确！异常处理路径已掌握。',
    wrongText: '还有配对不正确，回到异常处理页复习场景方案。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: '#FFF7ED',
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.navy,
      fontSize: 17,
      radius: 16,
    },
    shadow: cardShadow,
  });

  // 右：验收冲刺五步拖拽排序
  const sortItems = [
    { id: 'sop-final-sort-item-1', text: '冻结验收标准与范围' },
    { id: 'sop-final-sort-item-2', text: '执行 UAT 用例验证' },
    { id: 'sop-final-sort-item-3', text: '缺陷修复与回归测试' },
    { id: 'sop-final-sort-item-4', text: '上线切换与回滚演练' },
    { id: 'sop-final-sort-item-5', text: '签署验收确认单并移交资料' },
  ];
  const finalSort = sortable({
    id: 'sop-final-sort',
    name: '验收冲刺五步拖拽排序',
    x: 1360,
    y: 384,
    width: 440,
    height: 504,
    prompt: '验收冲刺五步排序',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'sop_final_order',
    explanation: '验收冲刺顺序：冻结标准 → UAT 验证 → 缺陷回归 → 上线切换演练 → 签署验收单并移交。',
    correctText: '排序正确！验收冲刺流程已掌握。',
    wrongText: '顺序还不对，按「标准—测试—回归—切换—签署」再排一次。',
    style: {
      promptColor: C.ink,
      itemBg: C.card,
      itemBorder: '#C7D2E1',
      itemTextColor: '#1E293B',
      activeBg: C.orangeSoft,
      activeBorder: C.orange,
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.orange,
      fontSize: 17,
      radius: 14,
    },
    shadow: cardShadow,
  });

  // 底部：提示音、停止、全屏、重置、返回封面与重新开始按钮
  const prevBtn = actionBtn({
    id: 'sop-final-prev',
    name: '通关演练上一页按钮',
    label: '上一页',
    x: 120,
    y: 924,
    width: 180,
    height: 64,
    icon: 'arrowLeft',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(prevBtn, 'click', [act.prev()]);
  addPressFeedback(prevBtn);

  const coverBtn = actionBtn({
    id: 'sop-final-cover',
    name: '通关演练回到封面按钮',
    label: '回到封面',
    x: 316,
    y: 924,
    width: 212,
    height: 64,
    icon: 'home',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(coverBtn, 'click', [act.goto('sop-cover')]);
  addPressFeedback(coverBtn);

  const resetBtn = actionBtn({
    id: 'sop-final-reset',
    name: '通关演练重置本页按钮',
    label: '重置本页',
    x: 544,
    y: 924,
    width: 212,
    height: 64,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(resetBtn, 'click', [
    act.setVar('sop_checked_in', 'false'),
    act.setVar('quiz_final', ''),
    act.setVar('final_match', ''),
    act.setVar('sop_final_order', ''),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const audioBtn = actionBtn({
    id: 'sop-final-audio-btn',
    name: '通关提示音按钮',
    label: '提示音',
    x: 772,
    y: 924,
    width: 192,
    height: 64,
    icon: 'music',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 22,
  });
  interact(audioBtn, 'click', [act.audio('sop-success', false)]);
  interact(audioBtn, 'doubleClick', [act.audio('sop-chime', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('sop-final-audio-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('sop-final-audio-tip', 'fade')]);
  addPressFeedback(audioBtn);

  const stopBtn = actionBtn({
    id: 'sop-final-stop-btn',
    name: '通关停止提示音按钮',
    label: '停止提示音',
    x: 980,
    y: 924,
    width: 232,
    height: 64,
    icon: 'stop',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(stopBtn, 'click', [act.stopAudio()]);
  addPressFeedback(stopBtn);

  const fullBtn = actionBtn({
    id: 'sop-final-fullscreen',
    name: '通关全屏演示按钮',
    label: '全屏演示',
    x: 1228,
    y: 924,
    width: 224,
    height: 64,
    icon: 'monitor',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 22,
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  addPressFeedback(fullBtn);

  const restartBtn = actionBtn({
    id: 'sop-final-restart',
    name: '通关重新开始按钮',
    label: '重新开始',
    x: 1468,
    y: 924,
    width: 332,
    height: 64,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 24,
  });
  interact(restartBtn, 'click', [act.restart()]);
  addPressFeedback(restartBtn);

  const audioTip = hintTip(
    'sop-final-audio-tip',
    '通关演练提示音与快捷键提示',
    '提示：提示音单击播放、双击切换音色；按 F 全屏，按 R 重置本页，按 H 显示提示，Esc 退出全屏。',
    120,
    892,
    1400,
    28,
    'left',
  );

  add(
    p,
    grid,
    kick,
    title,
    num,
    status,
    lead,
    readyBadge,
    reviewStepper,
    planCard,
    finalQuiz,
    finalMatch,
    finalSort,
    audioTip,
    prevBtn,
    coverBtn,
    resetBtn,
    audioBtn,
    stopBtn,
    fullBtn,
    restartBtn,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(reviewStepper, 'slideInLeft');
  animate(planCard, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(finalQuiz, 'riseIn');
  animate(finalMatch, 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(finalSort, 'riseIn', { startMode: 'withPrev', delay: 200 });
  animate(prevBtn, 'fadeIn');
  animate(coverBtn, 'fadeIn', { startMode: 'withPrev', delay: 40 });
  animate(resetBtn, 'fadeIn', { startMode: 'withPrev', delay: 80 });
  animate(audioBtn, 'fadeIn', { startMode: 'withPrev', delay: 120 });
  animate(stopBtn, 'fadeIn', { startMode: 'withPrev', delay: 160 });
  animate(fullBtn, 'fadeIn', { startMode: 'withPrev', delay: 200 });
  animate(restartBtn, 'fadeIn', { startMode: 'withPrev', delay: 240 });

  interact(p, 'pageEnter', [
    act.setVar('sop_checked_in', 'false'),
    act.setVar('quiz_final', ''),
    act.setVar('final_match', ''),
    act.setVar('sop_final_order', ''),
    act.setVar('sop_review_step', '0'),
    act.wait(700),
    act.show('sop-final-ready-badge', 'pop'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(
    p,
    'keyDown',
    [
      act.setVar('sop_checked_in', 'false'),
      act.setVar('quiz_final', ''),
      act.setVar('final_match', ''),
      act.setVar('sop_final_order', ''),
      act.resetPage(),
    ],
    { key: 'r' },
  );
  interact(p, 'keyDown', [act.show('sop-final-ready-badge', 'pop')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(true)], { key: 'Escape' });
  interact(p, 'backgroundClick', [act.hide('sop-final-ready-badge', 'fade'), act.hide('sop-final-audio-tip', 'fade')]);

  richNotes(p, {
    minutes: 5,
    script:
      '最后一页做通关演练。第一关看顶部复盘步骤条：复盘准备、数据还原、原因分析、改进跟踪、资产沉淀，点击任一步骤会写入变量 sop_review_step。第二关是左侧综合选择题：交付验收阶段客户签署《验收确认单》才算正式完成，正确选项为 B；答完后右侧状态栏的「答题」会显示结果。第三关是中间连线配对：把客户口头新增需求、关键里程碑延期、上线后严重质量问题、验收时口径有争议四类异常与处理要点一一对应。第四关是右侧五步排序：冻结验收标准与范围 → 执行 UAT 用例验证 → 缺陷修复与回归测试 → 上线切换与回滚演练 → 签署验收确认单并移交资料。右上方「分层行动计划」可选择基础、进阶或挑战层课后任务，点击「展开/收起」切换显示，「完成打卡」会切换打卡状态并播放成功提示音。底部按钮可播放/停止提示音、全屏、重置本页、回到封面或重新开始。',
    goal: '通过复盘步骤、综合选择、异常配对与验收冲刺排序四关检验全课掌握情况，并用分层行动计划把流程带回真实项目。',
    points: [
      '复盘五步：复盘准备 → 数据还原 → 原因分析 → 改进跟踪 → 资产沉淀，形成可复用的组织资产。',
      '综合选择题正确选项为 B《验收确认单》：签署前须完成 UAT 用例验证，并核对交付物、培训记录与遗留问题。',
      '四组异常配对：需求变更→补签变更单并评估工期；进度延期→提前 3 个工作日书面预警并给追赶计划；质量问题→隔离版本、启动回滚与根因分析；验收争议→对照验收标准逐条复核并书面确认。',
      '验收冲刺五步顺序：冻结验收标准与范围 → 执行 UAT 用例验证 → 缺陷修复与回归测试 → 上线切换与回滚演练 → 签署验收确认单并移交资料。',
      '分层行动计划：基础层梳理 3 个里程碑与交付物；进阶层用看板模拟 8 天延期并写出应对；挑战层主导一次里程碑评审并归档验收资料。',
    ],
    question: '复盘五步中，为什么“资产沉淀”要放在最后一步？它和“改进跟踪”是什么关系？',
    answer: '改进跟踪确保每个问题都有责任人和截止日期，形成可验证的闭环；资产沉淀则把本次复盘的模板、案例与交付物清单归档，供下一个项目复用。没有改进跟踪，沉淀的只是记录；有了跟踪，沉淀的才是可复用的方法。',
    operation: '点击顶部复盘步骤条任一步骤；完成综合选择题并查看解析；完成中间四组连线配对并检查；拖动右侧五步排序并检查；点击「展开/收起」切换分层行动计划，点击「完成打卡」切换状态并播放成功音；底部试听「提示音」或双击切换音色，点击「停止提示音」「重置本页」「全屏演示」「回到封面」「重新开始」；按 F 全屏、R 重置、H 显示就绪徽章、Esc 退出全屏，点击空白收起提示。',
    transition: '通关后请按分层行动计划在真实项目中落地；也可以点击「回到封面」重新演练全课。',
    board: '通关口诀：答题认确认单，配对先定动作，排序标准先行，复盘沉淀资产。',
  });
  return p;
}

/** 生成工程蓝图风格的七步交付流程 SVG 图示 */
function buildBlueprintSvg(): string {
  const font = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif";
  const steps = [
    { n: '01', title: '签约交底', phase: 'prepare' },
    { n: '02', title: '项目立项', phase: 'prepare' },
    { n: '03', title: '方案确认', phase: 'execute' },
    { n: '04', title: '过程执行', phase: 'execute' },
    { n: '05', title: '联调测试', phase: 'execute' },
    { n: '06', title: '客户验收', phase: 'accept' },
    { n: '07', title: '复盘移交', phase: 'accept' },
  ] as const;
  const phaseColor = { prepare: '#3B82F6', execute: '#F97316', accept: '#10B981' } as const;
  const cards = steps
    .map((step, index) => {
      const x = 30 + index * 123;
      const color = phaseColor[step.phase];
      const arrow =
        index < steps.length - 1
          ? `<path d="M${x + 112} 170 L${x + 121} 175 L${x + 112} 180 Z" fill="#7FB4EA" fill-opacity="0.88"/>`
          : '';
      return `<g>
    <rect x="${x}" y="132" width="110" height="86" rx="12" fill="#102B49" stroke="${color}" stroke-width="2"/>
    <rect x="${x}" y="132" width="110" height="6" rx="3" fill="${color}"/>
    <text x="${x + 55}" y="164" text-anchor="middle" font-family="${font}" font-size="13" font-weight="700" fill="${color}" letter-spacing="1">${step.n}</text>
    <text x="${x + 55}" y="194" text-anchor="middle" font-family="${font}" font-size="17" font-weight="700" fill="#F8FAFC">${step.title}</text>
    ${arrow}
  </g>`;
    })
    .join('\n');
  const brackets = [
    { from: 30, to: 263, label: '准备阶段 · 01–02', color: '#60A5FA' },
    { from: 276, to: 632, label: '执行阶段 · 03–05', color: '#FB923C' },
    { from: 645, to: 878, label: '验收阶段 · 06–07', color: '#34D399' },
  ]
    .map(
      (b) =>
        `<g><path d="M${b.from} 222 V 232 H ${b.to} V 222" fill="none" stroke="${b.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="${(b.from + b.to) / 2}" y="252" text-anchor="middle" font-family="${font}" font-size="14" font-weight="700" fill="${b.color}">${b.label}</text></g>`,
    )
    .join('\n');
  const milestones = [
    { x: 140, label: 'M1 项目启动会' },
    { x: 450, label: 'M2 方案冻结' },
    { x: 760, label: 'M3 验收签署' },
  ]
    .map(
      (m) =>
        `<g><path d="M${m.x} 276 L${m.x + 9} 285 L${m.x} 294 L${m.x - 9} 285 Z" fill="#F97316" stroke="#FFE3C2" stroke-width="1.5"/><text x="${m.x}" y="314" text-anchor="middle" font-family="${font}" font-size="14" font-weight="700" fill="#E2EEFB">${m.label}</text></g>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 360" width="900" height="360">
  <defs>
    <linearGradient id="bpBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F2440"/>
      <stop offset="0.55" stop-color="#17345A"/>
      <stop offset="1" stop-color="#1E3A5F"/>
    </linearGradient>
    <pattern id="bpGrid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke="#7FB4EA" stroke-opacity="0.12" stroke-width="1"/>
    </pattern>
    <pattern id="bpGridBig" width="144" height="144" patternUnits="userSpaceOnUse">
      <path d="M144 0H0V144" fill="none" stroke="#7FB4EA" stroke-opacity="0.2" stroke-width="1.4"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="900" height="360" rx="24" fill="url(#bpBg)"/>
  <rect x="0" y="0" width="900" height="360" rx="24" fill="url(#bpGrid)"/>
  <rect x="0" y="0" width="900" height="360" rx="24" fill="url(#bpGridBig)"/>
  <rect x="1.5" y="1.5" width="897" height="357" rx="23" fill="none" stroke="#4C7FB8" stroke-width="3" stroke-opacity="0.7"/>
  <rect x="30" y="28" width="6" height="50" rx="3" fill="#F97316"/>
  <text x="48" y="42" font-family="${font}" font-size="13" font-weight="700" fill="#7FB4EA" letter-spacing="3">DELIVERY SOP · CANVAS 01</text>
  <text x="48" y="72" font-family="${font}" font-size="30" font-weight="800" fill="#F8FAFC">七步交付流程蓝图</text>
  <text x="50" y="94" font-family="${font}" font-size="14" font-weight="500" fill="#B9D3F0">从签约到验收 · 三阶段闭环 · 关键里程碑控制点</text>
  <g>
    <rect x="704" y="26" width="166" height="38" rx="19" fill="#17365C" stroke="#5B8DC7" stroke-width="1.5"/>
    <circle cx="726" cy="45" r="7" fill="#F97316"/>
    <text x="740" y="50" font-family="${font}" font-size="14" font-weight="700" fill="#E2EEFB">CANVAS 1:100</text>
  </g>
  ${cards}
  ${brackets}
  <line x1="36" y1="285" x2="864" y2="285" stroke="#5B8DC7" stroke-width="1.5" stroke-dasharray="5 6"/>
  ${milestones}
  <text x="36" y="342" font-family="${font}" font-size="12" font-weight="500" fill="#9CC3F5">图例：◆ 里程碑   → 阶段流转   背景网格 36px</text>
  <text x="864" y="342" text-anchor="end" font-family="${font}" font-size="12" font-weight="500" fill="#9CC3F5">示例数据 · 交付周期约 12 周</text>
</svg>`;
}

/** 原创 SVG：验收与里程碑插画（交付物清单、里程碑路线与验收确认单） */
const MILESTONE_ILLUSTRATION_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="msBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8FBFF"/>
      <stop offset="1" stop-color="#EAF2FC"/>
    </linearGradient>
    <pattern id="msGrid" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M30 0H0V30" fill="none" stroke="#93C5FD" stroke-opacity="0.22" stroke-width="1"/>
    </pattern>
  </defs>
  <rect x="0" y="0" width="600" height="400" rx="24" fill="url(#msBg)"/>
  <rect x="0" y="0" width="600" height="400" rx="24" fill="url(#msGrid)"/>
  <rect x="1.5" y="1.5" width="597" height="397" rx="23" fill="none" stroke="#C9D8EC" stroke-width="3"/>
  <rect x="28" y="24" width="6" height="48" rx="3" fill="#F97316"/>
  <text x="46" y="46" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="24" font-weight="800" fill="#14263D">验收与里程碑</text>
  <text x="46" y="68" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" font-weight="500" fill="#64748B">从 UAT 到签署确认单 · 验收闭环</text>
  <g>
    <rect x="408" y="28" width="164" height="34" rx="17" fill="#FFF1E6" stroke="#FDBA74" stroke-width="1.5"/>
    <text x="490" y="50" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="700" fill="#C2410C">里程碑 5 / 7 · 示例</text>
  </g>
  <rect x="28" y="104" width="206" height="104" rx="14" fill="#FFFFFF" stroke="#D7E0EC" stroke-width="1.5"/>
  <text x="42" y="128" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="15" font-weight="700" fill="#14263D">交付物清单</text>
  <text x="42" y="152" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" fill="#334155">✓ 项目实施方案</text>
  <text x="42" y="172" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" fill="#334155">✓ UAT 测试报告</text>
  <text x="42" y="192" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" font-weight="700" fill="#C2410C">○ 验收确认单</text>
  <path d="M 84 304 C 140 304 152 276 204 272 S 278 244 326 224 S 402 190 444 160" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>
  <g>
    <circle cx="84" cy="304" r="23" fill="#3B82F6" fill-opacity="0.14"/>
    <circle cx="84" cy="304" r="17" fill="#3B82F6" stroke="#FFFFFF" stroke-width="3"/>
    <text x="84" y="309" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="800" fill="#FFFFFF">1</text>
    <text x="84" y="342" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="700" fill="#14263D">M1 启动会</text>
  </g>
  <g>
    <circle cx="204" cy="272" r="23" fill="#F97316" fill-opacity="0.14"/>
    <circle cx="204" cy="272" r="17" fill="#F97316" stroke="#FFFFFF" stroke-width="3"/>
    <text x="204" y="277" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="800" fill="#FFFFFF">2</text>
    <text x="204" y="310" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="700" fill="#14263D">M2 方案冻结</text>
  </g>
  <g>
    <circle cx="326" cy="224" r="23" fill="#2563EB" fill-opacity="0.14"/>
    <circle cx="326" cy="224" r="17" fill="#2563EB" stroke="#FFFFFF" stroke-width="3"/>
    <text x="326" y="229" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="800" fill="#FFFFFF">3</text>
    <text x="326" y="262" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="700" fill="#14263D">M3 UAT 通过</text>
  </g>
  <g>
    <circle cx="444" cy="160" r="23" fill="#059669" fill-opacity="0.14"/>
    <circle cx="444" cy="160" r="17" fill="#059669" stroke="#FFFFFF" stroke-width="3"/>
    <text x="444" y="165" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="800" fill="#FFFFFF">4</text>
    <text x="444" y="198" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="14" font-weight="700" fill="#14263D">M4 验收签署</text>
  </g>
  <rect x="380" y="218" width="192" height="164" rx="14" fill="#FFFFFF" stroke="#C7D2E1" stroke-width="2"/>
  <rect x="398" y="236" width="36" height="4" rx="2" fill="#F97316"/>
  <text x="476" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="18" font-weight="800" fill="#14263D">验收确认单</text>
  <line x1="400" y1="282" x2="552" y2="282" stroke="#D7E0EC" stroke-width="1.5"/>
  <text x="400" y="302" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="12" fill="#475569">交付范围：已确认</text>
  <text x="400" y="320" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="12" fill="#475569">培训记录：已签收</text>
  <text x="400" y="338" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="12" fill="#475569">遗留问题：已闭环</text>
  <line x1="400" y1="360" x2="492" y2="360" stroke="#94A3B8" stroke-width="1.5"/>
  <text x="400" y="376" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11" fill="#64748B">客户签字</text>
  <circle cx="538" cy="340" r="23" fill="none" stroke="#DC2626" stroke-width="3"/>
  <text x="538" y="336" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" font-weight="800" fill="#DC2626">验收</text>
  <text x="538" y="354" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="13" font-weight="800" fill="#DC2626">通过</text>
  <text x="28" y="386" font-family="'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif" font-size="11" fill="#94A3B8">验收闭环：UAT 通过 → 上线切换 → 签署验收单 → 资料移交</text>
</svg>`;

/** 生成本模板内嵌的 SVG 图示与 WAV 提示音素材 */
function buildDeliveryAssets() {
  return [
    svgAsset({
      id: 'sop-asset-blueprint',
      name: '工程蓝图·七步交付流程.svg',
      svg: buildBlueprintSvg(),
      width: 900,
      height: 360,
    }),
    svgAsset({
      id: 'sop-asset-milestone',
      name: '验收与里程碑插画.svg',
      svg: MILESTONE_ILLUSTRATION_SVG,
      width: 600,
      height: 400,
    }),
    chimeAsset({ id: 'sop-chime', name: '流程提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'sop-success', name: '通关成功提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'sop-alert', name: '风险预警提示音.wav', variant: 'alert' }),
  ];
}

/** 创建「项目交付 SOP：从签约到验收的 7 步」内置模板项目 */
export function createDeliverySopTemplate(): Project {
  const project = makeProject({
    name: '项目交付 SOP：从签约到验收的 7 步',
    description:
      '面向企业新员工培训与流程规范演示的工程蓝图风模板：覆盖七步交付流程、三阶段角色分工与 RACI 协作机制、启动前六项检查、执行要点、验收标准、交付数据看板、异常升级决策树、演练小结与通关考核，含 chart、image、slider、fillBlank、stepper、sortable、matching、codeBlock、tabs、flipCard、table、progress、hotspot、timer、quizChoice、effect、内嵌 SVG 图示与 WAV 提示音及动态文本等交互功能。流程与数据均为教学示例。',
    templateId: 'delivery-sop',
    pages: [
      buildCoverPage(),
      buildOverviewPage(),
      buildRolesPage(),
      buildChecklistPage(),
      buildExecutionPage(),
      buildAcceptancePage(),
      buildDashboardPage(),
      buildExceptionsPage(),
      buildSummaryPage(),
      buildFinalDrillPage(),
    ],
    variables: vars(
      ['sop_step', '0'],
      ['checks_done', '0'],
      ['check_1', 'todo'],
      ['check_2', 'todo'],
      ['check_3', 'todo'],
      ['check_4', 'todo'],
      ['check_5', 'todo'],
      ['check_6', 'todo'],
      ['ex_case', '1'],
      ['sop_order', ''],
      ['quiz_sop', ''],
      ['accept_match', ''],
      ['delay_days', '3'],
      ['risk_level', '低风险'],
      ['dash_blank', ''],
      ['sop_review_step', '0'],
      ['sop_checked_in', 'false'],
      ['quiz_final', ''],
      ['final_match', ''],
      ['sop_final_order', ''],
    ),
    assets: buildDeliveryAssets(),
  });

  // 游戏化后处理：项目交付训练营玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-sop-trainee', '见习交付员', '连续 2 题首次作答正确', 'briefcase', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-sop-prepare', '筹备达人', '3 题以上首答正确率 80%', 'list', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-sop-accept', '验收专家', '2 题无提示全对', 'check', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-sop-data', '数据交付控', '累计表现分达到 400', 'chartBar', { kind: 'scoreAtLeast', points: 400 }),
      badge('badge-sop-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-sop-risk', '异常处理员', '经验等级达到 Lv.2', 'shield', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-sop-officer', '交付官', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-sop-1', '流程全景', 'sop-overview'),
      pathNode('lp-sop-2', '角色分工', 'sop-roles'),
      pathNode('lp-sop-3', '启动检查', 'sop-checklist'),
      pathNode('lp-sop-4', '执行要点', 'sop-execution'),
      pathNode('lp-sop-5', '验收标准', 'sop-acceptance'),
      pathNode('lp-sop-6', '通关演练', 'sop-final'),
    ],
    chapters: {
      'sop-overview': { index: '01', total: '04', title: '准备阶段', subtitle: '流程全景、角色与检查清单' },
      'sop-execution': { index: '02', total: '04', title: '执行阶段', subtitle: '执行要点、验收与数据看板' },
      'sop-exceptions': { index: '03', total: '04', title: '异常处理', subtitle: '异常应对与复盘演练' },
      'sop-final': { index: '04', total: '04', title: '通关演练', subtitle: '常见问题与四关终考' },
    },
    transitions: {
      'sop-roles': 'zoom',
      'sop-checklist': 'blinds',
      'sop-acceptance': 'slideLeft',
      'sop-dashboard': 'slideUp',
      'sop-summary': 'circle',
    },
    goalCard: {
      title: '目标：拿下交付官称号',
      points: ['说清 7 步交付流程', '完成验收与数据任务', '通关演练四关'],
      minutes: 30,
      rewardPreview: '交付官称号徽章',
    },
    hook: { text: '7 步交付里，最容易踩的坑是哪一步？', x: 930, y: 830, width: 640, height: 58 },
  });
  return project;
}
