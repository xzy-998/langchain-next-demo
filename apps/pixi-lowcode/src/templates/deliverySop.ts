/**
 * 内置模板：项目交付 SOP：从签约到验收的 7 步
 *
 * 模板定位：工程蓝图 / 流程手册风格的企业新员工培训与流程规范演示。
 * 配色：深蓝 #1E3A5F 蓝图底色、安全橙 #F97316 安全提示、纸白卡片与低透明度网格线；
 * 全流程 7 步划分为「准备 01–02 / 执行 03–05 / 验收 06–07」三个阶段。
 *
 * 页面结构（共 7 页，流程与数据均为教学示例）：
 * 01 封面 — 工程蓝图网格、超大 SOP 01 编号、七步 chevron 流程速览与「开始执行」入口；
 * 02 流程全景 — 横向七步 stepper（点击写变量 sop_step）、三阶段标签、角色分工卡与里程碑 hotspot；
 * 03 启动前检查清单 — 6 项可点击检查（每项仅计一次）、5 分钟倒计时、动态计数、「全部确认」的 branch + wait 判断与可重置清单；
 * 04 执行要点 — 接洽立项 / 方案确认 / 过程执行 / 风险管理四标签页、交付物目录 codeBlock、风险 flipCard 与执行三原则；
 * 05 验收标准 — 交付物验收 table、三阶段 progress、UAT 与签署确认单 hotspot、四组连线 matching；
 * 06 异常处理 — 菱形判断 + 是/否分支决策树、三类异常场景按钮切换处理方案卡、升级机制 flipCard 与动态场景编号；
 * 07 演练与小结 — 流程顺序 quizChoice、七步拖拽排序 sortable、四条要点卡、彩带 effect，以及「重新演练」与「回到封面」。
 *
 * 使用到的新能力：stepper、sortable、matching、codeBlock、tabs、flipCard、table、progress、
 * hotspot、timer、quizChoice、effect、动态文本 {{变量}}、act.branch、act.wait 与 circle / blinds / cube 转场。
 */

import type { ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import {
  act,
  add,
  animate,
  btn,
  codeBlock,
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
  sortable,
  stepper,
  t,
  table,
  tabs,
  timer,
  vars,
  when,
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
  animate(fullBtn, 'hoverLift');

  const hint = t({
    id: 'cv-hint',
    name: '操作提示',
    x: 720,
    y: 922,
    width: 500,
    height: 36,
    text: '点击「开始执行」进入流程全景 · 共 7 页',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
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
  const num = pageNum('cv-num', '01 / 07', true);

  add(p, grid, ring, ringInner, bigSop, bigNum, ringNote, kick, title, sub, desc, flowGroup, cta, fullBtn, hint, footer, num);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(sub, 'riseIn');
  animate(desc, 'fadeIn');
  animate(flowGroup, 'slideInLeft');
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 200 });

  notes(
    p,
    '【开场约 1 分钟】欢迎大家进入《项目交付 SOP》新员工培训。这一课把从签约到验收的交付过程拆成 7 个标准步骤，并划分为准备、执行、验收三个阶段，页面下方就是七步速览。请学员先记住主线：先交底立项，再方案确认与执行，最后验收复盘。点击「开始执行」进入流程全景，投影时可按「全屏演示」；本模板中的流程与数据均为教学示例。',
  );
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
  const num = pageNum('ov-num', '02 / 07');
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

  const nav = navNodes('ov', '流程全景 · 7 个步骤 / 3 个阶段 / 3 个里程碑');

  add(p, grid, kick, title, num, current, lead, panelBg, ...stageTags, stepNode, ...roleCards, milestoneGroup, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(stepNode, 'slideInLeft');
  animate(roleCards[0], 'riseIn');
  animate(roleCards[1], 'riseIn', { startMode: 'withPrev', delay: 100 });
  animate(roleCards[2], 'riseIn', { startMode: 'withPrev', delay: 200 });
  animate(milestoneGroup, 'fadeIn', { startMode: 'withPrev', delay: 320, duration: 520 });

  notes(
    p,
    '【约 3 分钟】先带学员从上到下看全景：七个步骤按颜色分为准备（01–02）、执行（03–05）和验收（06–07）三个阶段。请依次点击步骤条中的步骤，右上角「当前聚焦」会同步显示所选步骤，变量 sop_step 也会写入，便于后续测验与条件演示。下方三张卡片分别是项目经理、交付工程师、客户成功的职责边界；再点里程碑圆点，说明启动会、方案冻结、验收签署三个关键控制点。角色与里程碑均为示例，可按项目实际裁剪。',
  );
  return p;
}

// ---------------------------------------------------------------- 03 启动前检查清单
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
  const num = pageNum('ck-num', '03 / 07');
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
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(board, 'slideInLeft', { duration: 600 });
  animate(confirmBtn, 'zoomIn');

  notes(
    p,
    '【约 4 分钟】启动前先完成 6 项检查：合同范围、团队、里程碑、环境权限、风险清单与沟通机制。请学员逐项点击「确认完成」，每项只能确认一次，点击后按钮隐藏并出现已完成标记，右侧动态计数与进度同步更新。全部 6 项完成后「可以启动」徽章出现；此时点击「全部确认」，条件分支 checks_done ≥ 6 会显示通过提示，否则弹出警告并在 1.8 秒后自动收起（演示 branch 与 wait）。可点击计时器开始 5 分钟倒计时；点「重置清单」会清空变量并重建本页。检查项为教学示例。',
  );
  return p;
}

// ---------------------------------------------------------------- 04 执行要点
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
  const num = pageNum('exe-num', '04 / 07');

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

  const nav = navNodes('exe', '执行要点 · 切换标签查看四个关键动作');

  add(p, grid, kick, title, num, exeTabs, exeCode, exeFlip, principles, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(exeTabs, 'slideInLeft');
  animate(exeCode, 'riseIn', { startMode: 'withPrev', delay: 120 });
  animate(exeFlip, 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(principles, 'fadeIn');

  notes(
    p,
    '【约 4 分钟】执行阶段围绕四个关键动作展开：接洽立项、方案确认、过程执行、风险管理。请逐一点击左侧标签，按“动作 / 产出物 / 责任人 / 注意事项”四段式讲解，强调范围、工期、验收口径要书面确认，阻塞超过 24 小时必须升级。右上代码块展示推荐交付物目录，可按项目规范增删；右下翻转卡片请学员先想“客户口头加需求怎么办”，再翻面核对三步应对。底部三原则建议抄入项目手册。',
  );
  return p;
}

// ---------------------------------------------------------------- 05 验收标准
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
  const num = pageNum('acc-num', '05 / 07');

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

  const nav = navNodes('acc', '验收标准 · 示例数据仅用于教学示意');

  add(p, grid, kick, title, num, accTable, caption, progressGroup, accPanel, accMatch, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(accTable, 'slideInLeft');
  animate(bar1, 'barFill', { duration: 620 });
  animate(bar2, 'barFill', { duration: 620, startMode: 'withPrev', delay: 100 });
  animate(bar3, 'barFill', { duration: 620, startMode: 'withPrev', delay: 200 });
  animate(accPanel, 'riseIn', { duration: 540, startMode: 'withPrev', delay: 260 });
  animate(accMatch, 'slideInRight', { duration: 560, startMode: 'withPrev', delay: 380 });

  notes(
    p,
    '【约 4 分钟】先带学员读验收表：六项交付物分别对应验收标准、负责人与当前状态（均为教学示例）。右上三个进度条展示准备 100%、执行 80%、验收 45% 的阶段完成度，强调“验收不是最后一天，而是从方案确认就前置设计”。左下面板两个热点解释了 UAT 与签署验收确认单的口径：UAT 由客户按用例验证并签字，验收确认单是交付完成的正式凭证，签署前要核对交付物、培训记录和遗留问题。最后请学员完成右侧四组“交付物 ↔ 验收要点”连线配对，全部正确才算通过。',
  );
  return p;
}

// ---------------------------------------------------------------- 06 异常处理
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
  const num = pageNum('exc-num', '06 / 07');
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
  sceneButtons.forEach((sceneBtn) => animate(sceneBtn, 'pulse', { trigger: 'click' }));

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

  const nav = navNodes('exc', '异常处理 · 先判断再升级，避免问题扩大');

  add(
    p,
    grid,
    kick,
    title,
    num,
    status,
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

  notes(
    p,
    '【约 4 分钟】异常处理的第一步不是立刻救火，而是先判断：能否在 24 小时内由交付团队自行闭环？左侧决策树给出主干：能自行解决则现场处置并 24 小时内回访；否则立即升级，沿“交付工程师 → 项目经理 → 交付总监 → 客户成功”逐级上报。右上方翻转卡片说明升级机制与上报时限，请翻面核对。下方三个场景按钮分别演示需求变更、进度延期与质量问题三类处理方案，点击可切换方案卡，右上角动态场景编号同步变化。场景与时限为教学示例，可替换为企业内部制度。',
  );
  return p;
}

// ---------------------------------------------------------------- 07 演练与小结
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
  const num = pageNum('sum-num', '07 / 07');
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

  const bottomHint = t({
    id: 'sum-bottom-hint',
    name: '演练底部提示',
    x: 640,
    y: 938,
    width: 820,
    height: 36,
    text: '重新演练会清空全部变量并回到封面；也可返回上一页复习异常处理。',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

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

  add(
    p,
    confetti,
    grid,
    kick,
    title,
    num,
    status,
    ...tips.map((tip) => tip.card),
    sumSort,
    sumQuiz,
    restartBtn,
    coverBtn,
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

  notes(
    p,
    '【约 5 分钟】先用四条要点收束全课：先交底、再确认、强执行、重闭环，并提醒学员把这四句话带回项目。随后进入演练：右侧选择题正确选项是 B，签约完成后先完成合同与范围交底并召开启动会，再进入项目立项与方案确认；左侧请学员把 7 个交付步骤拖拽排序，正确顺序为签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。完成后可看彩带反馈，右上角动态显示排序校验与答题结果。点击「重新演练」会重置变量并回到封面，点击「回到封面」只返回第 1 页。',
  );
  return p;
}

/** 创建「项目交付 SOP：从签约到验收的 7 步」内置模板项目 */
export function createDeliverySopTemplate(): Project {
  return makeProject({
    name: '项目交付 SOP：从签约到验收的 7 步',
    description:
      '面向企业新员工培训与流程规范演示的工程蓝图风模板：覆盖七步交付流程、三阶段角色分工、启动前六项检查、执行要点、验收标准、异常升级决策树与流程演练，含 stepper、sortable、matching、codeBlock、tabs、flipCard、table、progress、hotspot、timer、quizChoice、effect 与动态文本等交互功能。流程与数据均为教学示例。',
    templateId: 'delivery-sop',
    pages: [
      buildCoverPage(),
      buildOverviewPage(),
      buildChecklistPage(),
      buildExecutionPage(),
      buildAcceptancePage(),
      buildExceptionsPage(),
      buildSummaryPage(),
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
    ),
  });
}
