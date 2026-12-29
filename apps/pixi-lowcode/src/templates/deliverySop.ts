/**
 * 内置模板：项目交付 SOP：从签约到验收的 7 步
 *
 * 模板定位：工程蓝图 / 流程手册风格的企业新员工培训与流程规范演示。
 * 配色：深蓝 #1E3A5F 蓝图底色、安全橙 #F97316 安全提示、纸白卡片与低透明度网格线；
 * 全流程 7 步划分为「准备 01–02 / 执行 03–05 / 验收 06–07」三个阶段。
 *
 * 页面结构（共 30 页，流程与数据均为教学示例）：
 * 01 封面 — 工程蓝图网格、超大 SOP 01 编号、七步 chevron 流程速览与「开始执行」入口；
 * 02 流程全景 — 横向七步 stepper（点击写变量 sop_step）、三阶段标签、角色分工卡与里程碑 hotspot；
 * 03 角色分工与协作机制 — RACI 职责表、交付周期柱状图、工程蓝图 SVG 图示、沟通要点 flipCard 与协作热点；
 * 04 启动前检查清单 — 6 项可点击检查（每项仅计一次）、5 分钟倒计时、动态计数、「全部确认」的 branch + wait 判断与可重置清单；
 * 05 执行要点 — 接洽立项 / 方案确认 / 过程执行 / 风险管理四标签页、交付物目录 codeBlock、风险 flipCard 与执行三原则；
 * 06 验收标准 — 交付物验收 table、三阶段 progress、UAT 与签署确认单 hotspot、四组连线 matching；
 * 07 交付数据看板 — 项目健康度雷达图、验收与里程碑插画、延期天数 slider 与 branch 风险分级、fillBlank 与 timer；
 * 08 异常处理 — 菱形判断 + 是/否分支决策树、三类异常场景按钮切换处理方案卡、升级机制 flipCard 与动态场景编号；
 * 09 演练与小结 — 流程顺序 quizChoice、七步拖拽排序 sortable、四条要点卡、彩带 effect，以及「重新演练」与「回到封面」；
 * 10 章节 04 交付实战 — 深色章节过场页：超大编号 04、三张目标卡与「进入第 1 站」入口；
 * 11 交付工具箱 — 三张模板 tabs、项目章程 codeBlock、模板三问 flipCard、热点提示与可展开提示条；
 * 12 范围变更控制 — 可点击四步 vertical stepper、新增工作量 slider、branch 变更分级、重置与热点；
 * 13 里程碑读图 — 计划 / 实际双系列柱状图、读图快问快答 quizChoice、读图三步 flipCard 与可切换提示；
 * 14 地鼠算术关 — 算式 18 ÷ 3 − 1 心算后敲对应数量地鼠：9 只可点击地鼠、变量累加、星光与通关彩带、核对答案与重新开始；
 * 15 周报找错挑战 — 6 条周报摘录中揪出 3 处错误：逐条标记、误标计数、三处齐发通关横幅与彩带；
 * 16 章节 05 商业沟通 — 深色章节过场页：超大编号 05、三张目标卡与「进入第 1 站」入口；
 * 17 一页纸周报 — 周报模板 codeBlock、三段写法 tabs、改写前后对照开关、周报红线热点；
 * 18 用数据讲故事 — 延期原因环形图、汇报表达 quizChoice、数据故事三段式 flipCard 与可切换提示；
 * 19 各行各业 — 四个行业按钮切换动态文本案例、四行业交付差异对照 table、迁移三问 flipCard；
 * 20 客户沟通情景 — 三选项情景决策、得分与选择动态文本、最佳回应星光与分级横幅、四步回应法 flipCard；
 * 21 跨部门职责连线 — 角色与职责 matching、协作三条约定卡、卡点破局 flipCard 与 RACI 热点；
 * 22 复盘投票 — 四选项投票与已投徽章、查看投票结果 branch 展开进度条结果面板、复盘四问 flipCard；
 * 23 章节 06 综合闯关 — 深色章节过场页：超大编号 06、三张目标卡与「进入第 1 关」入口；
 * 24 七步流程排序闯关 — 七步交付流程 sortable、排序校验动态文本、闯关说明卡与顺序代价 flipCard；
 * 25 风险情景决策 — 两轮情景六选项、第 1 / 2 轮面板切换、变量累计得分与分级结果横幅、再来一次重置；
 * 26 角色职责记忆配对 — 交付文档与责任人 matching、四份文档四角色记忆卡与文档记忆口诀 flipCard；
 * 27 验收冲刺计时挑战 — 90 秒倒计时 timer、验收硬条件 quizChoice、验收前四件事清单卡与冲刺提示热点；
 * 28 交付算账填空 — 案例数据 table、变更成本 / 延期违约金 / 合计三空 fillBlank、接变更三笔账 flipCard；
 * 29 结业认证 — 综合 quizChoice、交付官认证卡、领取结业徽章（徽章横幅 + 彩带）与回到封面；
 * 30 常见问题与通关演练 — 复盘 stepper、综合 quizChoice、异常 matching、验收冲刺 sortable、分层行动计划与通关按钮组。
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
    '交付启程',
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
    text: '点击「开始执行」进入流程全景 · 共 30 页',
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
    tip: '本课共 30 页：第 1–3 章讲准备、执行与异常处理，第 4 章交付实战（第 10–15 页）、第 5 章商业沟通（第 16–22 页）、第 6 章综合闯关（第 23–29 页），第 7 章在第 30 页做通关演练。',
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
    text: '本课共 30 页 · 7 个步骤 / 7 个章节 · 含 2 张原创蓝图 SVG、3 段内嵌提示音与多关闯关演练，流程与数据均为教学示例',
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
  const num = pageNum('cv-num', '01 / 30', true);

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
      '欢迎大家进入《项目交付 SOP》新员工培训。这一课把从签约到验收的交付过程拆成 7 个标准步骤，并划分为准备、执行、验收三个阶段，页面下方就是七步速览。请学员先记住主线：先交底立项，再方案确认与执行，最后验收复盘。点击「开始执行」进入流程全景，投影时可按「全屏演示」或按 F 键；本模板共 30 页，流程与数据均为教学示例。',
    goal: '建立对七步交付流程、三个阶段与 30 页课程地图的整体认知，明确本课的学习路线。',
    points: [
      '七步主线：签约交底、项目立项、方案确认、过程执行、联调测试、客户验收、复盘移交。',
      '三个阶段：准备 01–02、执行 03–05、验收 06–07，颜色分别为蓝、橙、绿。',
      '课程地图：后续依次覆盖角色分工、启动检查、执行要点、验收标准、数据看板、异常处理与通关演练。',
      '操作方式：点击「开始执行」进入下一页，按 F 全屏，按 1 直达流程全景，按 H 显示快捷键提示。',
    ],
    question: '七个交付步骤中，哪两步属于准备阶段？哪两步属于验收阶段？',
    answer: '准备阶段是 01 签约交底、02 项目立项；验收阶段是 06 客户验收、07 复盘移交；执行阶段是 03 方案确认、04 过程执行、05 联调测试。',
    operation: '点击「开始执行」进入流程全景；点击右侧「课程地图」热点查看 30 页路线；投影时点击「全屏演示」或按 F；按 1 可直接跳到第 2 页；点击空白画布可收起顶部提示。',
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
  const num = pageNum('ov-num', '02 / 30');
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
  const num = pageNum('sop-role-num', '03 / 30');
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
  const num = pageNum('ck-num', '04 / 30');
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
  const num = pageNum('exe-num', '05 / 30');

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
  const num = pageNum('acc-num', '06 / 30');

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
    correctText: '交付连线全对！',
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
  const num = pageNum('sop-dash-num', '07 / 30');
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
  const num = pageNum('exc-num', '08 / 30');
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
  const num = pageNum('sum-num', '09 / 30');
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
    name: '进入第 4 章按钮',
    label: '进入第 4 章',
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
      '先用四条要点收束全课：先交底、再确认、强执行、重闭环，并提醒学员把这四句话带回项目。随后进入演练：右侧选择题正确选项是 B，签约完成后先完成合同与范围交底并召开启动会，再进入项目立项与方案确认；左侧请学员把 7 个交付步骤拖拽排序，正确顺序为签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。完成后可看彩带反馈，右上角动态显示排序校验与答题结果。点击「重新演练」会重置变量并回到封面，点击「回到封面」只返回第 1 页；点击「进入第 4 章」继续后面的交付实战、商业沟通与综合闯关，第 30 页再做综合测验。',
    goal: '用四条要点收束七步交付流程，并通过流程排序与随堂选择题检验学员对步骤顺序和启动动作的掌握。',
    points: [
      '四条口诀：先交底（范围工期验收口径写入章程）、再确认（方案与验收标准评审后开工）、强执行（按周复盘，阻塞 24 小时内升级）、重闭环（签署验收单并归档才算交付）。',
      '七步正确顺序：签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。',
      '随堂选择题正确选项为 B：签约完成后应先完成合同与范围交底并召开启动会，再进入项目立项。',
      '动态状态显示排序校验与答题结果；「重新演练」会重置全部变量并回到封面，「回到封面」只跳转第 1 页。',
    ],
    question: '为什么“客户验收”必须排在“联调测试”之后？如果顺序颠倒会带来什么风险？',
    answer: '联调测试完成 UAT 用例验证与缺陷闭环，是上线切换与签署验收确认单的前提；若先验收再测试，遗留缺陷会在验收后集中暴露，导致验收确认单失去约束力并引发返工。',
    operation: '先在右侧完成选择题并查看解析，再在左侧拖拽 7 个步骤并检查排序；观察彩带特效与右上角动态状态；点击「重新演练」「回到封面」或「进入第 4 章」；按 1 回到流程全景，按 2 直达第 30 页通关演练，按 F 全屏，按 H 显示提示，点击空白收起提示。',
    transition: '前九页讲完、练完，接下来进入第 4 章交付实战，把流程变成工具与现场判断；第 30 页还有四关终考。',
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
  const num = pageNum('sop-final-num', '30 / 30');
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
    correctText: '交付连线全对！异常处理路径已掌握。',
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

// ---------------------------------------------------------------- 扩展页（10–29）通用样式
/** 深色章节页大标题（使用 onDark 颜色，与浅色内容页标题区分） */
function extChapterTitle(id: string, text: string): TextNode {
  return t({
    id,
    name: `章节大标题 · ${text}`,
    x: 120,
    y: 326,
    width: 1300,
    height: 112,
    text,
    style: { fontSize: 84, fontWeight: 900, color: C.onDark, lineHeight: 1.15, valign: 'middle', wrap: false, letterSpacing: 2 },
  });
}

/** 扩展页卡片底板 */
function extPanel(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: { fill?: string; stroke?: string; radius?: number; strokeWidth?: number; shadow?: boolean } = {},
) {
  return shape('roundRect', {
    id,
    name: '卡片底板',
    x,
    y,
    width,
    height,
    radius: opts.radius ?? 22,
    fill: { type: 'solid', color: opts.fill ?? C.card },
    stroke: { color: opts.stroke ?? C.rule, width: opts.strokeWidth ?? 2 },
    ...(opts.shadow === false ? {} : { shadow: cardShadow }),
  });
}

/** 扩展页反馈横幅：底板 + 可选图标 + 文案，默认初始隐藏 */
function extBanner(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  opts: { bg?: string; stroke?: string; color?: string; icon?: string; fontSize?: number; visible?: boolean } = {},
): GroupNode {
  const color = opts.color ?? C.greenDark;
  const children: SceneNode[] = [
    shape('roundRect', {
      id: `${id}-bg`,
      name: '反馈横幅底板',
      x: 0,
      y: 0,
      width,
      height,
      radius: Math.min(20, Math.round(height / 2)),
      fill: { type: 'solid', color: opts.bg ?? '#ECFDF5' },
      stroke: { color: opts.stroke ?? '#34D399', width: 2 },
    }),
  ];
  let textX = 20;
  if (opts.icon) {
    children.push(
      icon({
        id: `${id}-icon`,
        name: '反馈横幅图标',
        x: 16,
        y: Math.round((height - 34) / 2),
        width: 34,
        height: 34,
        icon: opts.icon,
        color,
        strokeWidth: 2.4,
      }),
    );
    textX = 60;
  }
  children.push(
    t({
      id: `${id}-text`,
      name: '反馈横幅文字',
      x: textX,
      y: 8,
      width: width - textX - 16,
      height: height - 16,
      text,
      style: { fontSize: opts.fontSize ?? 22, fontWeight: 700, color, valign: 'middle', wrap: true, lineHeight: 1.25 },
    }),
  );
  return group(children, { id, name: `反馈横幅 · ${text.slice(0, 10)}`, x, y, width, height, visible: opts.visible ?? false });
}

// ---------------------------------------------------------------- 10 章节 04 · 交付实战
function buildExt10ChapterPage(): Page {
  const p = page(
    'sop-ext10',
    '章节 · 交付实战',
    { type: 'gradient', color: C.navyDeep, color2: C.navy, angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext10-grid', true);
  const kick = kicker('ext10-kicker', 'CHAPTER 04 / 07 · 交付实战', true);
  const num = pageNum('ext10-num', '10 / 30', true);

  const bigNum = t({
    id: 'ext10-bignum',
    name: '超大章节编号 04',
    x: 120,
    y: 150,
    width: 520,
    height: 210,
    text: '04',
    style: { fontSize: 196, fontWeight: 900, color: C.orange, lineHeight: 1, letterSpacing: -4, valign: 'middle', wrap: false },
  });
  const ring = shape('ellipse', {
    id: 'ext10-ring',
    name: '章节外圆环',
    x: 1400,
    y: 110,
    width: 400,
    height: 400,
    fill: { type: 'none' },
    stroke: { color: '#60A5FA', width: 2, opacity: 0.32 },
  });
  const ringInner = shape('ellipse', {
    id: 'ext10-ring-inner',
    name: '章节内圆环',
    x: 1466,
    y: 176,
    width: 268,
    height: 268,
    fill: { type: 'none' },
    stroke: { color: C.orange, width: 1.5, opacity: 0.5 },
  });
  const ringIcon = icon({
    id: 'ext10-ring-icon',
    name: '章节图标 · 工具箱',
    x: 1570,
    y: 280,
    width: 60,
    height: 60,
    icon: 'briefcase',
    color: C.orangeLight,
    strokeWidth: 2,
  });
  const title = extChapterTitle('ext10-title', '交付实战');
  const sub = t({
    id: 'ext10-sub',
    name: '章节副标题',
    x: 120,
    y: 448,
    width: 1200,
    height: 44,
    text: '工具箱 · 变更控制 · 里程碑读图 · 地鼠算术 · 周报找错',
    style: { fontSize: 28, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const goals = [
    { key: 'g1', icon: 'file', title: '一套工具', desc: '章程、周报、验收单三张模板随取随用' },
    { key: 'g2', icon: 'shield', title: '一条红线', desc: '范围变更四步走，先补单再执行' },
    { key: 'g3', icon: 'zap', title: '两场实战', desc: '地鼠算术关 + 周报找错挑战' },
  ];
  const cards = goals.map((goal, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext10-${goal.key}-bg`,
          name: '章节目标卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 150,
          radius: 20,
          fill: { type: 'solid', color: '#1B3555' },
          stroke: { color: '#3B5E8C', width: 2 },
        }),
        icon({
          id: `ext10-${goal.key}-icon`,
          name: '章节目标卡图标',
          x: 22,
          y: 24,
          width: 54,
          height: 54,
          icon: goal.icon,
          color: C.orangeLight,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#284A72' },
          radius: 14,
        }),
        t({
          id: `ext10-${goal.key}-title`,
          name: '章节目标卡标题',
          x: 94,
          y: 20,
          width: 400,
          height: 40,
          text: goal.title,
          style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext10-${goal.key}-desc`,
          name: '章节目标卡说明',
          x: 94,
          y: 66,
          width: 410,
          height: 62,
          text: goal.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: true, lineHeight: 1.3 },
        }),
      ],
      { id: `ext10-${goal.key}`, name: `章节目标卡 · ${goal.title}`, x: 120 + i * 560, y: 552, width: 520, height: 150 },
    ),
  );

  const startBtn = actionBtn({
    id: 'ext10-start',
    name: '进入第一站按钮',
    label: '进入第 1 站 · 交付工具箱',
    x: 120,
    y: 752,
    width: 400,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 24,
  });
  interact(startBtn, 'click', [act.goto('sop-ext11')]);
  addPressFeedback(startBtn);

  const hs = hotspot({
    id: 'ext10-hs',
    name: '热点 · 本章任务',
    x: 1632,
    y: 470,
    width: 52,
    height: 52,
    label: '本章任务',
    tip: '本章共 6 页：工具箱 → 变更控制 → 里程碑读图 → 地鼠算术关 → 周报找错挑战；完成后进入第 05 章商业沟通。',
    color: C.orange,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navNodes('ext10', '本章 5 个站点：工具箱 → 变更控制 → 里程碑读图 → 地鼠算术 → 周报找错');
  add(p, grid, ring, ringInner, ringIcon, kick, bigNum, title, sub, num, ...cards, startBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(bigNum, 'zoomIn');
  animate(title, 'riseIn');
  animate(sub, 'fadeIn');
  animate(cards[0], 'riseIn');
  animate(cards[1], 'riseIn', { startMode: 'withPrev', delay: 90 });
  animate(cards[2], 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(startBtn, 'zoomIn');
  animate(hs, 'fadeIn');
  animate(ringInner, 'pulseLoop');
  animate(ringIcon, 'float');

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 04 章「交付实战」。前 9 页把七步交付流程、角色分工、启动检查、执行与验收讲完了，本章把流程变成手上能用的工具和现场反应：先看三张随取随用的模板（项目章程、项目周报、验收确认单），再学范围变更的四步控制法，然后用里程碑读图快问快答检验数据敏感度，最后闯两关——地鼠算术关和周报找错挑战。页面下方三张卡片就是本章的学习目标，点击「进入第 1 站 · 交付工具箱」或「下一页」开始。',
    goal: '把七步流程落地为可复用的三张模板、一套范围变更控制方法，并通过读图与两场实战闯关检验应用能力。',
    points: [
      '本章共 5 个站点：交付工具箱（第 11 页）→ 范围变更控制（第 12 页）→ 里程碑读图（第 13 页）→ 地鼠算术关（第 14 页）→ 周报找错挑战（第 15 页）。',
      '一套工具：项目章程、项目周报、验收确认单三张模板覆盖立项、过程、收尾三段。',
      '一条红线：客户提出新增需求，先走记录 → 评估 → 审批 → 更新基线的四步变更控制。',
      '两场实战：地鼠算术关考的是快速计算与数感，周报找错挑战考的是质量意识。',
    ],
    question: '为什么把这一章叫做「交付实战」，而不是继续讲流程概念？',
    answer: '因为流程只有变成模板、清单和现场判断，才真正能在项目里跑起来；本章的两个闯关都模拟真实交付里的快速反应场景。',
    operation: '点击下方三张目标卡了解本章任务；点击「进入第 1 站 · 交付工具箱」或「下一页」进入第 11 页；点击右上角「本章任务」热点查看站点列表；拖动页面底部按钮可回到上一页。',
    transition: '先拿起工具箱：三张模板，从立项到验收一路有据可依。',
    board: '流程图 + 工具箱 + 变更红线 + 两场闯关 = 交付实战。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 交付工具箱
function buildExt11ToolkitPage(): Page {
  const p = page(
    'sop-ext11',
    '交付工具箱',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext11-grid', false);
  const kick = kicker('ext11-kicker', '交付工具箱 · TOOLKIT');
  const title = pageTitle('ext11-title', '交付工具箱：三张模板走天下', 1300);
  const num = pageNum('ext11-num', '11 / 30');
  const lead = t({
    id: 'ext11-lead',
    name: '工具箱导语',
    x: 122,
    y: 186,
    width: 1460,
    height: 30,
    text: '把重复动作沉淀成模板：立项写章程、过程发周报、收尾签验收单。点击标签页、翻面卡片与右侧热点逐项查看。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const kitTabs = tabs({
    id: 'ext11-tabs',
    name: '交付三张模板标签页',
    x: 120,
    y: 232,
    width: 1000,
    height: 530,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext11-tab-1',
        label: '项目章程',
        title: '01 项目章程：开工前的三方约定',
        body: '用途：把交付范围、工期与验收口径写进纸面。\n关键字段：交付范围 / 里程碑计划 / 双方接口人 / 验收标准。\n责任人：项目经理起草，销售与客户确认签署。\n红线：不签章程不开工，口头承诺一律无效。',
        icon: 'file',
      },
      {
        id: 'ext11-tab-2',
        label: '项目周报',
        title: '02 项目周报：进展与风险一眼看清',
        body: '用途：让客户和上级在 1 分钟内看清项目状态。\n固定三段：本周完成 / 下周计划 / 风险与求助。\n红黄绿：绿=按计划，黄=有偏差，红=需决策。\n红线：风险必须写清责任人与截止日期。',
        icon: 'list',
      },
      {
        id: 'ext11-tab-3',
        label: '验收确认单',
        title: '03 验收确认单：交付闭环的最后一张纸',
        body: '用途：确认交付物、培训记录与遗留问题形成书面结论。\n关键字段：验收范围 / UAT 结论 / 遗留问题 / 签字盖章。\n责任人：项目经理组织，客户方负责人签字。\n红线：未签署确认单，不算正式交付。',
        icon: 'check',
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

  const charterCode = codeBlock({
    id: 'ext11-code',
    name: '项目章程模板代码块',
    x: 1160,
    y: 232,
    width: 640,
    height: 300,
    language: 'plaintext',
    filename: '项目章程.md',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 4],
    code: [
      '# 项目章程（示例）',
      '- 交付范围：一期 3 个业务模块',
      '- 里程碑：M1 启动 · M2 方案冻结 · M3 验收',
      '- 验收口径：UAT 用例通过率 ≥ 95%',
      '- 双方接口人：项目经理 / 客户方负责人',
    ].join('\n'),
    style: {
      background: C.navyDark,
      headerBg: '#17365C',
      headerColor: C.blueLine,
      textColor: '#E2E8F0',
      lineNumberColor: C.muted,
      accent: C.orange,
      fontSize: 18,
      lineHeight: 1.55,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const kitFlip = flip({
    id: 'ext11-flip',
    name: '模板使用三问翻转卡',
    x: 1160,
    y: 548,
    width: 640,
    height: 264,
    radius: 22,
    titleSize: 26,
    bodySize: 18,
    hint: '点击卡片翻面查看使用要点',
    front: {
      title: '有了模板，为什么还要填？',
      body: '模板不是走形式的表格：每一栏都是一次风险排查。点击翻面，看填写模板时的三个必问。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '模板填写三问',
      body: '① 范围写清了吗？——能不能用一句话说清交付边界\n② 验收标准可验证吗？——有没有可量化的通过条件\n③ 责任人和日期定了吗？——每项风险都有主有期',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const moreTip = group(
    [
      shape('roundRect', {
        id: 'ext11-more-bg',
        name: '模板提示底板',
        x: 0,
        y: 0,
        width: 1000,
        height: 102,
        radius: 18,
        fill: { type: 'solid', color: '#EFF6FF' },
        stroke: { color: '#BFDBFE', width: 2 },
      }),
      t({
        id: 'ext11-more-t1',
        name: '模板提示一',
        x: 24,
        y: 14,
        width: 952,
        height: 34,
        text: '① 立项先写章程：范围、里程碑、验收口径、双方接口人四项齐全才开工。',
        style: { fontSize: 20, fontWeight: 600, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext11-more-t2',
        name: '模板提示二',
        x: 24,
        y: 52,
        width: 952,
        height: 34,
        text: '② 周报固定三段：本周完成、下周计划、风险与求助；阻塞项写清责任人与截止日。',
        style: { fontSize: 20, fontWeight: 600, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext11-more', name: '模板使用提示（初始隐藏）', x: 120, y: 776, width: 1000, height: 102, visible: false },
  );

  const moreBtn = actionBtn({
    id: 'ext11-more-btn',
    name: '展开收起模板提示按钮',
    label: '查看 / 收起使用提示',
    x: 1160,
    y: 824,
    width: 420,
    height: 54,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  interact(moreBtn, 'click', [act.toggle('ext11-more', 'rise')]);
  addPressFeedback(moreBtn);

  const hsCharter = hotspot({
    id: 'ext11-hs-charter',
    name: '热点 · 章程红线',
    x: 1808,
    y: 300,
    width: 48,
    height: 48,
    label: '章程红线',
    tip: '章程只写可验证的承诺：交付范围、里程碑、验收口径与双方接口人；四项缺一项都不具备开工条件。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });
  const hsReport = hotspot({
    id: 'ext11-hs-report',
    name: '热点 · 周报节奏',
    x: 1808,
    y: 620,
    width: 48,
    height: 48,
    label: '周报节奏',
    tip: '周报固定三段：本周完成、下周计划、风险与求助；风险用红黄绿标注，阻塞项写明责任人和截止日。',
    color: C.blue,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext11', '点击标签切换模板 · 翻面看使用要点 · 右侧热点查看红线');
  add(p, grid, kick, title, num, lead, kitTabs, charterCode, kitFlip, moreTip, moreBtn, hsCharter, hsReport, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(kitTabs, 'slideInLeft');
  animate(charterCode, 'slideInRight', { startMode: 'withPrev', delay: 120 });
  animate(kitFlip, 'zoomIn');
  animate(moreBtn, 'fadeIn');
  animate(hsCharter, 'fadeIn');
  animate(hsReport, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是交付工具箱。左侧三个标签分别是项目章程、项目周报和验收确认单，请学员逐个点击标签，读出每张模板的用途、关键字段、责任人和红线。右上方的代码块是一份项目章程的 Markdown 骨架，注意第一行与第四行高亮：范围与验收口径必须写到可验证。右下翻转卡正面提问「有了模板为什么还要填」，翻面后是模板填写三问：范围写清了吗、验收标准可验证吗、责任人和日期定了吗。右侧两个热点分别提示章程红线与周报节奏，「查看 / 收起使用提示」按钮可以展开两条快速提示。',
    goal: '认识交付三张核心模板（章程、周报、验收确认单）的用途、字段与红线，理解模板的作用是排查风险而不是走过场。',
    points: [
      '项目章程：写清交付范围、里程碑计划、双方接口人与验收标准；不签章程不开工。',
      '项目周报：固定三段（本周完成 / 下周计划 / 风险与求助），风险用红黄绿标注并写清责任人与截止日。',
      '验收确认单：记录验收范围、UAT 结论、遗留问题与签字盖章；未签署确认单不算正式交付。',
      '模板填写三问：范围写清了吗？验收标准可验证吗？责任人和日期定了吗？',
    ],
    question: '如果客户在周报里看到一片「进展顺利」，却说不出下周要交付什么，这份周报缺了什么？',
    answer: '缺少可验证的「下周计划」和明确的「风险与求助」；好的周报应让读者 1 分钟内看清状态、下周交付物以及需要谁在什么时间前做决策。',
    operation: '依次点击左侧三个标签查看模板；点击右下翻转卡翻面；点击右侧两个热点查看章程红线与周报节奏；点击「查看 / 收起使用提示」展开或收起提示条。',
    transition: '模板备好了，但如果客户临时加需求怎么办？下一页用四步变更控制守住范围。',
    board: '章程定边界，周报显状态，验收单闭环。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 范围变更控制
function buildExt12ChangePage(): Page {
  const p = page(
    'sop-ext12',
    '范围变更控制',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext12-grid', false);
  const kick = kicker('ext12-kicker', '范围管理 · CHANGE CONTROL');
  const title = pageTitle('ext12-title', '范围变更：四步守住工期与成本', 1400);
  const num = pageNum('ext12-num', '12 / 30');
  const lead = t({
    id: 'ext12-lead',
    name: '变更控制导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '客户临时加需求怎么办？别口头答应：先走四步变更控制，再拖动滑块模拟工作量，点击「评估变更影响」看判定结果。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const stepNode = stepper({
    id: 'ext12-stepper',
    name: '范围变更控制四步',
    x: 120,
    y: 236,
    width: 760,
    height: 560,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'sop_change_step',
    steps: [
      { id: 'ext12-step-1', title: '记录变更', desc: '24 小时内填写变更单，写清诉求与提出人', icon: 'edit' },
      { id: 'ext12-step-2', title: '评估影响', desc: '估算工作量、工期与费用影响，给出选项', icon: 'chartBar' },
      { id: 'ext12-step-3', title: '审批决策', desc: '项目经理或变更委员会书面批准 / 驳回', icon: 'shield' },
      { id: 'ext12-step-4', title: '更新基线', desc: '同步里程碑、计划与验收标准，留档追溯', icon: 'refresh' },
    ],
    style: {
      accent: C.orange,
      doneColor: C.green,
      lineColor: '#C7D2E1',
      titleColor: C.ink,
      descColor: C.body,
      cardBg: C.orangeSoft,
      borderColor: C.rule,
      titleSize: 21,
      descSize: 16,
      radius: 16,
    },
  });

  const evalBtn = actionBtn({
    id: 'ext12-eval',
    name: '评估变更影响按钮',
    label: '评估变更影响',
    x: 20,
    y: 214,
    width: 280,
    height: 56,
    icon: 'shield',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 22,
  });
  const resetBtn = actionBtn({
    id: 'ext12-reset',
    name: '重置模拟按钮',
    label: '重置模拟',
    x: 320,
    y: 214,
    width: 200,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 21,
  });
  addPressFeedback(evalBtn);
  addPressFeedback(resetBtn);

  const panel = group(
    [
      shape('roundRect', {
        id: 'ext12-panel-bg',
        name: '变更影响模拟台底板',
        x: 0,
        y: 0,
        width: 870,
        height: 320,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext12-panel-icon',
        name: '变更模拟台图标',
        x: 24,
        y: 18,
        width: 46,
        height: 46,
        icon: 'settings',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'ext12-panel-title',
        name: '变更模拟台标题',
        x: 84,
        y: 20,
        width: 420,
        height: 42,
        text: '变更影响模拟台',
        style: { fontSize: 27, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext12-panel-count',
        name: '当前新增工作量（动态文本）',
        x: 24,
        y: 66,
        width: 460,
        height: 40,
        text: '新增工作量：{{sop_change_days}} 人天',
        style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext12-panel-verdict',
        name: '变更判定结果（动态文本）',
        x: 480,
        y: 66,
        width: 366,
        height: 40,
        text: "判定：{{if(sop_change_verdict == 'low', '轻量变更', if(sop_change_verdict == 'mid', '中等变更', if(sop_change_verdict == 'high', '重大变更', '待评估')))}}",
        style: { fontSize: 20, fontWeight: 700, color: C.orangeDark, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      slider({
        id: 'ext12-slider',
        name: '新增工作量滑块',
        x: 20,
        y: 104,
        width: 830,
        height: 96,
        label: '新增工作量',
        min: 0,
        max: 20,
        step: 1,
        value: 5,
        unit: '人天',
        decimals: 0,
        showValue: true,
        variableName: 'sop_change_days',
        syncFromVariable: false,
        trackColor: C.track,
        fillColor: C.orange,
        thumbColor: C.orangeDark,
        textColor: C.ink,
        fontSize: 19,
      }),
      evalBtn,
      resetBtn,
      t({
        id: 'ext12-panel-rule',
        name: '变更分级规则',
        x: 540,
        y: 226,
        width: 306,
        height: 30,
        text: '分级：< 8 轻量 · 8–14 中等 · ≥ 15 重大',
        style: { fontSize: 16, fontWeight: 600, color: C.muted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext12-panel', name: '变更影响模拟台', x: 930, y: 236, width: 870, height: 320 },
  );

  const lowBanner = extBanner(
    'ext12-low',
    930,
    590,
    870,
    82,
    '轻量变更（< 8 人天）：项目经理审批并补签变更单，同步更新周报与任务清单。',
    { icon: 'check' },
  );
  const midBanner = extBanner(
    'ext12-mid',
    930,
    684,
    870,
    82,
    '中等变更（8–14 人天）：评估工期与成本，调整里程碑计划，经客户书面确认后执行。',
    { bg: '#FFFBEB', stroke: '#FBBF24', color: '#B45309', icon: 'clock' },
  );
  const highBanner = extBanner(
    'ext12-high',
    930,
    778,
    870,
    82,
    '重大变更（≥ 15 人天）：提交变更评审委员会，重签补充协议并重新排期。',
    { bg: C.redSoft, stroke: '#F87171', color: C.redDark, icon: 'warning' },
  );

  interact(evalBtn, 'click', [
    act.wait(120),
    act.branch(
      when('sop_change_days', 'gte', '15'),
      [
        act.setVar('sop_change_verdict', 'high'),
        act.show('ext12-high', 'rise'),
        act.hide('ext12-mid', 'fade'),
        act.hide('ext12-low', 'fade'),
        act.audio('sop-alert', false),
      ],
      [
        act.branch(
          when('sop_change_days', 'gte', '8'),
          [
            act.setVar('sop_change_verdict', 'mid'),
            act.show('ext12-mid', 'rise'),
            act.hide('ext12-high', 'fade'),
            act.hide('ext12-low', 'fade'),
            act.audio('sop-chime', false),
          ],
          [
            act.setVar('sop_change_verdict', 'low'),
            act.show('ext12-low', 'rise'),
            act.hide('ext12-high', 'fade'),
            act.hide('ext12-mid', 'fade'),
            act.audio('sop-success', false),
          ],
        ),
      ],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('sop_change_verdict', ''),
    act.setVar('sop_change_step', '0'),
    act.hide('ext12-low', 'fade'),
    act.hide('ext12-mid', 'fade'),
    act.hide('ext12-high', 'fade'),
    act.resetPage(),
  ]);

  const hs = hotspot({
    id: 'ext12-hs',
    name: '热点 · 变更红线',
    x: 1808,
    y: 270,
    width: 48,
    height: 48,
    label: '变更红线',
    tip: '先补单、再执行：任何新增需求都要落到变更单上；未经审批的口头需求不得进入排期，否则范围蔓延会吃掉利润。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext12', '点击步骤条看四步 · 拖动滑块模拟工作量 · 点击「评估变更影响」看分级');
  add(p, grid, kick, title, num, lead, stepNode, panel, lowBanner, midBanner, highBanner, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(stepNode, 'slideInLeft');
  animate(panel, 'slideInRight', { startMode: 'withPrev', delay: 120 });
  animate(evalBtn, 'zoomIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '范围变更是交付项目最常见的坑。左侧步骤条把变更控制拆成四步：记录变更、评估影响、审批决策、更新基线，点击任一步骤会写入变量 sop_change_step。右侧模拟台请学员拖动「新增工作量」滑块（0–20 人天），再点「评估变更影响」：系统按变量 sop_change_days 做两级条件判断——15 人天及以上判为重大变更，需要变更评审委员会并重签补充协议；8–14 人天判为中等变更，要调整里程碑并让客户书面确认；小于 8 人天属于轻量变更，项目经理审批并补签变更单即可。判定结果会同时显示在面板右上角与下方横幅。点「重置模拟」会清空变量并重建本页。',
    goal: '掌握范围变更控制的四步法，并能按新增工作量判断变更等级与对应的审批路径。',
    points: [
      '四步法：记录变更（24 小时内填单）→ 评估影响（工作量 / 工期 / 费用）→ 审批决策（项目经理或变更委员会）→ 更新基线（同步计划与验收标准）。',
      '分级阈值：小于 8 人天为轻量变更；8–14 人天为中等变更；15 人天及以上为重大变更。',
      '轻量变更项目经理审批并补签变更单；中等变更要调整里程碑并经客户书面确认；重大变更提交变更评审委员会并重签补充协议。',
      '红线：未经审批的口头需求不得进入排期，避免范围蔓延吃掉利润。',
    ],
    question: '客户说「这个功能很简单，你们顺手做了吧」，作为项目经理，你的第一句话应该是什么？',
    answer: '先确认收到需求，并请客户用变更单写清诉求；同时说明需要评估工作量与对工期的影响，审批通过后再排期——既不当场拒绝，也不口头答应。',
    operation: '点击左侧四个步骤查看变更四步；拖动滑块改变新增工作量，点击「评估变更影响」观察不同分级横幅与音效；点击「重置模拟」清空状态；点击右侧「变更红线」热点查看提示。',
    transition: '变更评估靠的是数据说话，下一页我们把里程碑图表读准。',
    board: '变更四步：记录 → 评估 → 审批 → 更新基线。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 里程碑读图快问快答
function buildExt13ChartPage(): Page {
  const p = page(
    'sop-ext13',
    '里程碑读图',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext13-grid', false);
  const kick = kicker('ext13-kicker', '里程碑读图 · CHART READING');
  const title = pageTitle('ext13-title', '里程碑读图：一眼看穿进度偏差', 1300);
  const num = pageNum('ext13-num', '13 / 30');
  const lead = t({
    id: 'ext13-lead',
    name: '读图导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '先看左图「计划 vs 实际」柱状对比（示例数据），再完成右侧读图快问快答；答完可翻看下方「读图三步法」。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const gapChart = chart({
    id: 'ext13-chart',
    name: '各阶段计划与实际工期柱状图',
    x: 120,
    y: 236,
    width: 820,
    height: 420,
    chartType: 'bar',
    title: '各阶段计划工期 vs 实际工期（天 · 示例数据）',
    categories: ['签约交底', '方案确认', '过程执行', '联调测试'],
    series: [
      { name: '计划工期', values: [5, 12, 20, 10], color: C.blue },
      { name: '实际工期', values: [6, 14, 24, 8], color: C.orange },
    ],
    options: {
      palette: [C.blue, C.orange],
      showLegend: true,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 30,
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

  const readFlip = flip({
    id: 'ext13-flip',
    name: '读图三步法翻转卡',
    x: 120,
    y: 676,
    width: 400,
    height: 220,
    radius: 20,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面看三步读图法',
    front: {
      title: '读图先看什么？',
      body: '四根柱子两种颜色：蓝色是计划工期，橙色是实际工期。先找橙色高过蓝色最多的那根。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '读图三步法',
      body: '① 看清坐标轴与单位\n② 比较同一类别两根柱子的差\n③ 实际高于计划 = 超期，低于计划 = 提前',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const answerText = t({
    id: 'ext13-answer',
    name: '读图作答状态（动态文本）',
    x: 544,
    y: 700,
    width: 420,
    height: 44,
    text: '作答结果：{{sop_chart_quiz|待作答}}',
    style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const answerHint = t({
    id: 'ext13-answer-hint',
    name: '读图作答提示',
    x: 544,
    y: 754,
    width: 420,
    height: 96,
    text: '作答后看这里：正确会显示「回答正确」，答错可重试；想不起来就点右下角「读图提示」。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.4 },
  });

  const chartQuiz = quiz({
    id: 'ext13-quiz',
    name: '里程碑读图快问快答',
    x: 980,
    y: 236,
    width: 820,
    height: 560,
    prefix: '读图快问快答 · 第 1 题',
    question: '对照左侧柱状图，哪个阶段实际工期超出计划最多？超出几天？',
    options: [
      { id: 'ext13-opt-1', text: '签约交底：超出 1 天', correct: false },
      { id: 'ext13-opt-2', text: '方案确认：超出 4 天', correct: false },
      { id: 'ext13-opt-3', text: '过程执行：超出 4 天', correct: true },
      { id: 'ext13-opt-4', text: '联调测试：超出 2 天', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sop_chart_quiz',
    explanation: '过程执行计划 20 天、实际 24 天，超出 4 天；方案确认只超出 2 天，签约交底超出 1 天，联调测试还提前了 2 天。',
    correctText: '读图准确！过程执行超出 4 天。',
    wrongText: '再看一眼同组两根柱子的差：橙色减蓝色。',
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
      questionSize: 29,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const tipText = t({
    id: 'ext13-tip',
    name: '读图提示文字（初始隐藏）',
    x: 980,
    y: 806,
    width: 580,
    height: 56,
    text: '提示：过程执行计划 20 天、实际 24 天，超期 4 天，是四个阶段里最多的一项。',
    visible: false,
    style: { fontSize: 18, fontWeight: 600, color: C.orangeDark, valign: 'middle', wrap: true, lineHeight: 1.3 },
  });
  const tipBtn = actionBtn({
    id: 'ext13-tip-btn',
    name: '读图提示按钮',
    label: '读图提示',
    x: 1580,
    y: 810,
    width: 220,
    height: 50,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(tipBtn, 'click', [act.toggle('ext13-tip', 'rise')]);
  addPressFeedback(tipBtn);

  const hs = hotspot({
    id: 'ext13-hs',
    name: '热点 · 读图口诀',
    x: 1808,
    y: 260,
    width: 48,
    height: 48,
    label: '读图口诀',
    tip: '先看坐标轴与单位，再找差值最大的柱子；实际高于计划是超期，低于计划是提前，别把提前当成超期。',
    color: C.blue,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext13', '读图三步：看坐标 → 比差值 → 判超期 · 完成选择题后可点「读图提示」');
  add(p, grid, kick, title, num, lead, gapChart, readFlip, answerText, answerHint, chartQuiz, tipText, tipBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(gapChart, 'chartReveal');
  animate(chartQuiz, 'slideInRight', { startMode: 'withPrev', delay: 140 });
  animate(readFlip, 'zoomIn');
  animate(tipBtn, 'fadeIn');
  animate(answerText, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页练习读图。左侧柱状图对比四个阶段的计划工期与实际工期：签约交底 5 天对 6 天（超 1 天），方案确认 12 天对 14 天（超 2 天），过程执行 20 天对 24 天（超 4 天），联调测试 10 天对 8 天（提前 2 天）。请学员先自己看出橙色柱子高过蓝色最多的是过程执行，再完成右侧选择题，正确选项是 C「过程执行：超出 4 天」。答完后页面上「作答结果」会显示结果。左下翻转卡背面是读图三步法：看清坐标轴与单位、比较同一类别两根柱子的差、实际高于计划为超期。答题有困难可点「读图提示」。',
    goal: '能从计划与实际对比图中快速找出偏差最大的阶段，并准确读出超期天数。',
    points: [
      '读图顺序：先看坐标轴与单位，再找重点类别，最后计算同类别两条数据的差。',
      '四个阶段差值：签约交底 +1 天、方案确认 +2 天、过程执行 +4 天、联调测试 −2 天（提前）。',
      '正确选项为 C：过程执行实际 24 天、计划 20 天，超出 4 天最多。',
      '实际低于计划是提前，不等于超期；汇报时要区分「超期」与「提前」的表述。',
    ],
    question: '报表里说「项目整体延期 4 天」，只看这张图能否得出这个结论？为什么？',
    answer: '不能只看单个阶段。过程执行超 4 天，但联调测试提前 2 天，其他阶段也有小幅超期；要看各阶段是否在同一关键路径上，以及是否有并行或赶工安排，再综合判断整体延期。',
    operation: '观察左侧柱状图；在右侧选择题中选出正确选项并查看解析；点击左下翻转卡翻面看读图三步法；需要时点击「读图提示」；点击右侧「读图口诀」热点。',
    transition: '会读图、会评估变更，接下来用一局地鼠算术检验你的快速计算。',
    board: '读图三步：看坐标、比差值、判超期。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 地鼠算术关
function buildExt14MolePage(): Page {
  const p = page(
    'sop-ext14',
    '地鼠算术关',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext14-grid', false);
  const spark = effect({
    id: 'ext14-spark',
    name: '敲击星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.orange, '#FBBF24', C.blue],
    count: 22,
    speed: 1.1,
    size: 0.9,
    loop: false,
    autoPlay: false,
  });
  spark.visible = false;
  const confetti = effect({
    id: 'ext14-confetti',
    name: '地鼠关通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.blue, '#10B981', '#FBBF24'],
    count: 54,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
  });
  confetti.visible = false;

  const kick = kicker('ext14-kicker', '交付实战 · 地鼠算术关');
  const title = pageTitle('ext14-title', '地鼠算术关：敲对数量才能过关', 1300);
  const num = pageNum('ext14-num', '14 / 30');
  const lead = t({
    id: 'ext14-lead',
    name: '地鼠关导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '先算算式：18 ÷ 3 − 1 = ?，结果是几就敲几只地鼠；每只只能敲一次，敲满 5 只自动过关。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const checkBtn = actionBtn({
    id: 'ext14-check',
    name: '核对答案按钮',
    label: '核对答案',
    x: 28,
    y: 308,
    width: 200,
    height: 54,
    icon: 'check',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 21,
  });
  const resetBtn = actionBtn({
    id: 'ext14-reset',
    name: '地鼠关重新开始按钮',
    label: '重新开始',
    x: 252,
    y: 308,
    width: 200,
    height: 54,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 21,
  });
  addPressFeedback(checkBtn);
  addPressFeedback(resetBtn);

  const taskPanel = group(
    [
      shape('roundRect', {
        id: 'ext14-task-bg',
        name: '任务卡底板',
        x: 0,
        y: 0,
        width: 480,
        height: 560,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext14-task-label',
        name: '任务卡标签',
        x: 28,
        y: 20,
        width: 300,
        height: 28,
        text: '任务卡 · 算式',
        style: { fontSize: 18, fontWeight: 700, color: C.orangeDark, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext14-formula',
        name: '地鼠算术算式',
        x: 28,
        y: 48,
        width: 424,
        height: 86,
        text: '18 ÷ 3 − 1 = ?',
        style: { fontSize: 50, fontWeight: 900, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.15 },
      }),
      t({
        id: 'ext14-formula-hint',
        name: '算式运算顺序提示',
        x: 28,
        y: 136,
        width: 424,
        height: 28,
        text: '先算除法，再算减法',
        style: { fontSize: 18, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', {
        id: 'ext14-divider',
        name: '任务卡分隔线',
        x: 28,
        y: 176,
        width: 424,
        height: 2,
        fill: { type: 'solid', color: C.rule },
      }),
      t({
        id: 'ext14-count',
        name: '已敲击数量（动态文本）',
        x: 28,
        y: 190,
        width: 424,
        height: 60,
        text: '已敲击 {{sop_mole_hits}} / 5',
        style: { fontSize: 38, fontWeight: 900, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        id: 'ext14-state',
        name: '闯关状态（动态文本）',
        x: 28,
        y: 252,
        width: 424,
        height: 32,
        text: "状态：{{if(sop_mole_done == 'win', '已过关 · 5 只敲满', '进行中 · 还差几只？')}}",
        style: { fontSize: 19, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      checkBtn,
      resetBtn,
    ],
    { id: 'ext14-task', name: '地鼠算术任务卡', x: 120, y: 232, width: 480, height: 560 },
  );

  const winBanner = extBanner('ext14-win', 148, 612, 424, 78, '闯关成功！5 只地鼠敲满算对。', { icon: 'check', fontSize: 20 });
  const wrongBanner = extBanner('ext14-wrong', 148, 702, 424, 78, '还没敲够 5 只，再数一数已敲的数量。', {
    bg: C.orangeSoft,
    stroke: C.orange,
    color: C.orangeDark,
    icon: 'info',
    fontSize: 19,
  });
  const wrongShake = animate(wrongBanner, 'shake', { trigger: 'manual' });

  const moles: GroupNode[] = [];
  for (let i = 0; i < 9; i += 1) {
    const n = i + 1;
    const col = i % 3;
    const row = Math.floor(i / 3);
    const mBtn = actionBtn({
      id: `ext14-btn-${n}`,
      name: `敲击地鼠 ${n} 按钮`,
      label: `敲地鼠 ${n}`,
      x: 60,
      y: 132,
      width: 240,
      height: 46,
      icon: 'zap',
      iconPosition: 'left',
      tone: 'orange',
      fontSize: 18,
    });
    mBtn.style.paddingX = 14;
    addPressFeedback(mBtn);
    const mole = group(
      [
        shape('roundRect', {
          id: `ext14-m${n}-bg`,
          name: `地鼠 ${n} 卡片底板`,
          x: 0,
          y: 0,
          width: 360,
          height: 190,
          radius: 22,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        shape('ellipse', {
          id: `ext14-m${n}-hole`,
          name: `地鼠 ${n} 洞口`,
          x: 50,
          y: 126,
          width: 260,
          height: 44,
          fill: { type: 'solid', color: '#0F2238', opacity: 0.88 },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-ear-l`,
          name: `地鼠 ${n} 左耳`,
          x: 104,
          y: 14,
          width: 44,
          height: 44,
          fill: { type: 'solid', color: '#B45309' },
          stroke: { color: '#92400E', width: 2 },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-ear-r`,
          name: `地鼠 ${n} 右耳`,
          x: 212,
          y: 14,
          width: 44,
          height: 44,
          fill: { type: 'solid', color: '#B45309' },
          stroke: { color: '#92400E', width: 2 },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-body`,
          name: `地鼠 ${n} 身体`,
          x: 100,
          y: 24,
          width: 160,
          height: 116,
          fill: { type: 'solid', color: '#B45309' },
          stroke: { color: '#92400E', width: 2 },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-eye-l`,
          name: `地鼠 ${n} 左眼`,
          x: 134,
          y: 58,
          width: 16,
          height: 18,
          fill: { type: 'solid', color: '#0F172A' },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-eye-r`,
          name: `地鼠 ${n} 右眼`,
          x: 210,
          y: 58,
          width: 16,
          height: 18,
          fill: { type: 'solid', color: '#0F172A' },
        }),
        shape('ellipse', {
          id: `ext14-m${n}-nose`,
          name: `地鼠 ${n} 鼻子`,
          x: 170,
          y: 84,
          width: 20,
          height: 14,
          fill: { type: 'solid', color: '#FCA5A5' },
        }),
        mBtn,
      ],
      { id: `ext14-mole-${n}`, name: `地鼠 ${n}`, x: 660 + col * 390, y: 240 + row * 210, width: 360, height: 190 },
    );
    moles.push(mole);
    interact(
      mBtn,
      'click',
      [
        act.addVar('sop_mole_hits', '1'),
        act.hide(`ext14-mole-${n}`, 'pop'),
        act.hide(mBtn.id, 'fade'),
        act.show('ext14-spark', 'none'),
        act.branch(
          when('sop_mole_hits', 'gte', '5'),
          [
            act.setVar('sop_mole_done', 'win'),
            act.show('ext14-win', 'pop'),
            act.hide('ext14-wrong', 'fade'),
            act.show('ext14-confetti', 'none'),
            act.audio('sop-success', false),
          ],
          [],
        ),
      ],
      { condition: when('sop_mole_hits', 'lt', '5') },
    );
  }

  interact(checkBtn, 'click', [
    act.branch(
      when('sop_mole_hits', 'gte', '5'),
      [
        act.setVar('sop_mole_done', 'win'),
        act.show('ext14-win', 'pop'),
        act.hide('ext14-wrong', 'fade'),
        act.show('ext14-confetti', 'none'),
        act.audio('sop-success', false),
      ],
      [
        act.show('ext14-wrong', 'rise'),
        act.play('ext14-wrong', wrongShake.id),
        act.wait(1600),
        act.hide('ext14-wrong', 'fade'),
      ],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('sop_mole_hits', '0'),
    act.setVar('sop_mole_done', 'idle'),
    act.hide('ext14-win', 'fade'),
    act.hide('ext14-wrong', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);

  const hs = hotspot({
    id: 'ext14-hs',
    name: '热点 · 算式提示',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '算式提示',
    tip: '先乘除后加减，同级运算从左到右：18 ÷ 3 = 6，再算 6 − 1 = 5；结果是 5 就敲 5 只地鼠。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const tipText = t({
    id: 'ext14-tip',
    name: '地鼠关玩法提示',
    x: 120,
    y: 812,
    width: 480,
    height: 56,
    text: '玩法：算式结果是几就敲几只地鼠，每只只能敲一次；敲满 5 只自动过关，点「重新开始」可重玩。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.35 },
  });

  const nav = navNodes('ext14', '先算算式 → 数一数已敲数量 → 敲满 5 只自动过关');
  add(p, grid, spark, confetti, kick, title, num, lead, taskPanel, winBanner, wrongBanner, ...moles, hs, tipText, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(taskPanel, 'slideInLeft');
  moles.forEach((mole, i) => animate(mole, 'zoomIn', { startMode: 'delay', delay: 160 + i * 45, duration: 420 }));
  animate(hs, 'fadeIn');
  animate(tipText, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这是一局打地鼠算术关。任务卡上的算式是 18 ÷ 3 − 1，请学员先算一遍：先算除法 18 ÷ 3 = 6，再算减法 6 − 1 = 5，所以结果是 5，需要敲 5 只地鼠。右侧 9 只地鼠每只只能敲一次：点一下地鼠，地鼠就缩回洞口、星光一闪，左侧「已敲击 x / 5」实时更新；敲满第 5 只时自动弹出通关横幅并撒下彩带。若还没敲满就点「核对答案」，会出现提示横幅并摇晃 1.6 秒后自动收起；点「重新开始」会清零变量、恢复全部地鼠并重建本页。',
    goal: '在快速计算 18 ÷ 3 − 1 = 5 的过程中，练习运算顺序与数量对应，并体验变量累加、条件分支与重置本页的完整交互链路。',
    points: [
      '运算顺序：先乘除后加减；18 ÷ 3 = 6，6 − 1 = 5，所以答案是 5。',
      '每只地鼠只能敲一次，变量 sop_mole_hits 每次累加 1；敲满 5 只触发 sop_mole_hits ≥ 5 的分支，弹出通关横幅。',
      '「核对答案」按钮同样用分支判断：未满 5 只时只给出提醒；「重新开始」把变量归零并调用重置本页。',
      '状态行用动态文本显示是否过关，已敲数量与状态随变量实时刷新。',
    ],
    question: '如果不小心算错、敲了 4 只就点了「核对答案」，页面会怎么反馈？应该怎么办？',
    answer: '页面会显示黄色的「还没敲够 5 只」提示横幅并摇晃后自动收起，不会过关；此时应回到算式重新算一遍，再点击剩余的地鼠或点「重新开始」重来。',
    operation: '先心算 18 ÷ 3 − 1；依次点击 5 只地鼠，观察「已敲击 x / 5」、星光特效与通关横幅；尝试中途点「核对答案」；点「重新开始」重置；点右侧「算式提示」热点；最后点「下一页」。',
    transition: '算术关过了，下一关把周报里的隐藏问题揪出来。',
    board: '先乘除后加减：18 ÷ 3 = 6，6 − 1 = 5 → 敲 5 只。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 周报找错挑战
function buildExt15AuditPage(): Page {
  const p = page(
    'sop-ext15',
    '周报找错挑战',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext15-grid', false);
  const confetti = effect({
    id: 'ext15-confetti',
    name: '找错关通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.blue, '#10B981', '#FBBF24'],
    count: 52,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
  });
  confetti.visible = false;

  const kick = kicker('ext15-kicker', '交付实战 · 周报找错挑战');
  const title = pageTitle('ext15-title', '周报找错挑战：六行里揪出三处错', 1000);
  const num = pageNum('ext15-num', '15 / 30');
  const status = t({
    id: 'ext15-status',
    name: '找错进度（动态文本）',
    x: 1060,
    y: 132,
    width: 740,
    height: 34,
    text: "已揪出 {{sop_audit_found}} / 3 · 误标 {{sop_audit_wrong}} 处 · {{if(sop_audit_done == 'yes', '已通关', '挑战中')}}",
    style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const lead = t({
    id: 'ext15-lead',
    name: '找错挑战导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '下面是一份交付周报的 6 条摘录，其中恰好 3 条有问题。点击每条右侧「标记问题」，揪出全部 3 处即过关；标错会记一次「误标」。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const rows = [
    { tag: '本周完成', text: '完成 UAT 用例执行 42 条，通过 40 条。', error: false },
    { tag: '本周完成', text: '客户提出新增报表需求，已口头答应下周交付。', error: true },
    { tag: '下周计划', text: '完成缺陷修复与回归测试，12/12 前提交测试报告。', error: false },
    { tag: '风险与求助', text: '风险：进度正常，暂无风险。', error: true },
    { tag: '里程碑', text: 'M3 联调测试延期 4 天，已向客户书面预警并给出追赶计划。', error: false },
    { tag: '验收准备', text: '验收标准客户还在口头上说，先按口头口径准备。', error: true },
  ];

  const rowNodes: GroupNode[] = [];
  rows.forEach((row, idx) => {
    const n = idx + 1;
    const col = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const markBtn = actionBtn({
      id: `ext15-btn-${n}`,
      name: `第 ${n} 行标记问题按钮`,
      label: '标记问题',
      x: 648,
      y: 72,
      width: 150,
      height: 44,
      icon: 'search',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 17,
    });
    markBtn.style.paddingX = 12;
    addPressFeedback(markBtn);
    const badge = group(
      [
        shape('roundRect', {
          id: `ext15-badge-${n}-bg`,
          name: '状态徽章底板',
          x: 0,
          y: 0,
          width: 150,
          height: 44,
          radius: 22,
          fill: { type: 'solid', color: row.error ? '#DCFCE7' : '#FEF3C7' },
          stroke: { color: row.error ? '#22C55E' : '#F59E0B', width: 2 },
        }),
        icon({
          id: `ext15-badge-${n}-icon`,
          name: '状态徽章图标',
          x: 10,
          y: 8,
          width: 28,
          height: 28,
          icon: row.error ? 'check' : 'warning',
          color: row.error ? '#15803D' : '#B45309',
          strokeWidth: 2.6,
        }),
        t({
          id: `ext15-badge-${n}-text`,
          name: '状态徽章文字',
          x: 42,
          y: 4,
          width: 100,
          height: 36,
          text: row.error ? '已揪出' : '误标',
          style: { fontSize: 18, fontWeight: 700, color: row.error ? '#166534' : '#B45309', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `ext15-badge-${n}`, name: `第 ${n} 行${row.error ? '已揪出' : '误标'}徽章`, x: 648, y: 72, width: 150, height: 44, visible: false },
    );
    const card = group(
      [
        shape('roundRect', {
          id: `ext15-row-${n}-bg`,
          name: `第 ${n} 行卡片底板`,
          x: 0,
          y: 0,
          width: 820,
          height: 140,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        t({
          id: `ext15-row-${n}-num`,
          name: `第 ${n} 行编号`,
          x: 22,
          y: 16,
          width: 60,
          height: 36,
          text: `0${n}`,
          style: { fontSize: 24, fontWeight: 900, color: C.navySoft, valign: 'middle', wrap: false, lineHeight: 1.2 },
        }),
        t({
          id: `ext15-row-${n}-tag`,
          name: `第 ${n} 行栏目`,
          x: 88,
          y: 16,
          width: 480,
          height: 36,
          text: row.tag,
          style: { fontSize: 19, fontWeight: 700, color: C.orangeDark, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext15-row-${n}-text`,
          name: `第 ${n} 行正文`,
          x: 22,
          y: 58,
          width: 610,
          height: 66,
          text: row.text,
          style: { fontSize: 20, fontWeight: 600, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.35 },
        }),
        markBtn,
        badge,
      ],
      { id: `ext15-row-${n}`, name: `周报摘录 ${n}`, x: 120 + col * 860, y: 240 + rowIdx * 156, width: 820, height: 140 },
    );
    rowNodes.push(card);
    if (row.error) {
      interact(
        markBtn,
        'click',
        [
          act.addVar('sop_audit_found', '1'),
          act.hide(markBtn.id, 'fade'),
          act.show(`ext15-badge-${n}`, 'pop'),
          act.audio('sop-chime', false),
          act.branch(
            when('sop_audit_found', 'gte', '3'),
            [
              act.setVar('sop_audit_done', 'yes'),
              act.show('ext15-win', 'pop'),
              act.show('ext15-confetti', 'none'),
              act.audio('sop-success', false),
            ],
            [],
          ),
        ],
        { condition: when('sop_audit_done', 'neq', 'yes') },
      );
    } else {
      interact(
        markBtn,
        'click',
        [
          act.addVar('sop_audit_wrong', '1'),
          act.hide(markBtn.id, 'fade'),
          act.show(`ext15-badge-${n}`, 'rise'),
          act.audio('sop-alert', false),
        ],
        { condition: when('sop_audit_done', 'neq', 'yes') },
      );
    }
  });

  const winBanner = extBanner('ext15-win', 120, 720, 820, 84, '三处错误全部揪出！这份周报可以发出去了。', { icon: 'check', fontSize: 22 });

  const auditFlip = flip({
    id: 'ext15-flip',
    name: '周报三查翻转卡',
    x: 980,
    y: 712,
    width: 820,
    height: 156,
    radius: 18,
    titleSize: 22,
    bodySize: 16,
    hint: '点击翻面看周报三查',
    front: {
      title: '周报怎么查？',
      body: '先查纸面，再查数据，最后查责任人。点击翻面看三查口诀。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '周报三查',
      body: '① 有没有口头承诺没落纸面　② 有没有数据与风险自相矛盾　③ 有没有责任人与截止日',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const resetBtn = actionBtn({
    id: 'ext15-reset',
    name: '找错关重新开始按钮',
    label: '重新开始',
    x: 120,
    y: 824,
    width: 240,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 20,
  });
  interact(resetBtn, 'click', [
    act.setVar('sop_audit_found', '0'),
    act.setVar('sop_audit_wrong', '0'),
    act.setVar('sop_audit_done', 'no'),
    act.hide('ext15-win', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const hs = hotspot({
    id: 'ext15-hs',
    name: '热点 · 找错口诀',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '找错口诀',
    tip: '盯住三类词：口头、暂无、先按……；凡是没落到纸面、没有数据支撑或没有责任人的表述，都值得标记。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext15', '三处错藏在「口头答应 / 暂无风险 / 口头口径」里 · 每条只能标记一次');
  add(p, grid, confetti, kick, title, num, status, lead, ...rowNodes, winBanner, auditFlip, resetBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(status, 'fadeIn');
  rowNodes.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 120 + i * 55, duration: 520 }));
  animate(auditFlip, 'zoomIn');
  animate(resetBtn, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关来找错。屏幕上是交付周报的 6 条摘录，其中恰好 3 条有问题：第 2 条「客户提出新增报表需求，已口头答应下周交付」错在口头答应、没走变更单；第 4 条「风险：进度正常，暂无风险」错在明明有 2 条用例未通过（第 1 条写了通过 40/42）且 M3 已延期，却写暂无风险；第 6 条「验收标准客户还在口头上说，先按口头口径准备」错在验收口径没有书面确认。其余 3 条都写得具体、有数据或有书面动作。请学员逐条点击「标记问题」：标对会显示绿色「已揪出」并计数；标错会显示琥珀色「误标」并计入误标数。揪出 3 处后弹出通关横幅。点「重新开始」可重置全部状态。',
    goal: '通过查找周报中的三类典型问题（口头承诺、隐瞒风险、口径未书面确认），强化交付质量意识与周报编写规范。',
    points: [
      '三处错误：第 2 条口头答应新增需求（应走变更单）、第 4 条称暂无风险（与用例未通过、延期事实矛盾）、第 6 条按口头口径准备验收（应书面确认验收标准）。',
      '三条合格摘录：用例执行有数据、下周计划有日期、里程碑延期有书面预警与追赶计划。',
      '每行只能标记一次：标对记入已揪出，标错记入误标；揪出 3 处触发通关分支并展示彩带。',
      '右上角状态栏用动态文本实时显示已揪出数量、误标次数与是否通关。',
    ],
    question: '第 4 条「风险：进度正常，暂无风险」为什么是错的？它和前一条摘录有什么矛盾？',
    answer: '第 1 条写明 UAT 用例 42 条只通过 40 条，且第 5 条写明 M3 已延期 4 天；存在未通过用例和延期却说「暂无风险」，会误导客户与上级，正确写法应列出风险、责任人、截止日期与求助事项。',
    operation: '逐条阅读 6 行摘录，点击每行右侧「标记问题」；观察右上角状态栏的已揪出 / 误标计数与徽章变化；揪出 3 处后查看通关横幅；点击右下翻转卡看周报三查；点击「重新开始」重玩；点击右侧「找错口诀」热点。',
    transition: '交付实战到此结束，下一章我们换到商业沟通视角：把交付成果讲给客户和上级听。',
    board: '周报三查：查纸面、查数据、查责任人。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 章节 05 · 商业沟通
function buildExt16ChapterPage(): Page {
  const p = page(
    'sop-ext16',
    '章节 · 商业沟通',
    { type: 'gradient', color: C.navyDeep, color2: C.navySoft, angle: 130 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext16-grid', true);
  const kick = kicker('ext16-kicker', 'CHAPTER 05 / 07 · 商业沟通', true);
  const num = pageNum('ext16-num', '16 / 30', true);

  const ring = shape('ellipse', {
    id: 'ext16-ring',
    name: '章节外圆环',
    x: 120,
    y: 120,
    width: 300,
    height: 300,
    fill: { type: 'none' },
    stroke: { color: '#93C5FD', width: 2, opacity: 0.35 },
  });
  const ringInner = shape('ellipse', {
    id: 'ext16-ring-inner',
    name: '章节内圆环',
    x: 168,
    y: 168,
    width: 204,
    height: 204,
    fill: { type: 'none' },
    stroke: { color: C.orange, width: 1.5, opacity: 0.55 },
  });
  const ringIcon = icon({
    id: 'ext16-ring-icon',
    name: '章节图标 · 商业沟通',
    x: 240,
    y: 240,
    width: 60,
    height: 60,
    icon: 'message',
    color: C.orangeLight,
    strokeWidth: 2,
  });
  const bigNum = t({
    id: 'ext16-bignum',
    name: '超大章节编号 05',
    x: 1100,
    y: 120,
    width: 700,
    height: 220,
    text: '05',
    style: { fontSize: 196, fontWeight: 900, color: C.orange, align: 'right', lineHeight: 1, letterSpacing: -4, valign: 'middle', wrap: false },
  });
  const title = t({
    id: 'ext16-title',
    name: '章节大标题 · 商业沟通',
    x: 120,
    y: 440,
    width: 1300,
    height: 110,
    text: '商业沟通',
    style: { fontSize: 84, fontWeight: 900, color: C.onDark, lineHeight: 1.15, valign: 'middle', wrap: false, letterSpacing: 2 },
  });
  const sub = t({
    id: 'ext16-sub',
    name: '章节副标题',
    x: 120,
    y: 556,
    width: 1400,
    height: 44,
    text: '向上汇报 · 数据讲故事 · 各行各业 · 客户情景 · 复盘投票',
    style: { fontSize: 28, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const goals = [
    { key: 'g1', icon: 'file', title: '一页周报', desc: '结论先行、三段说清、量化表达' },
    { key: 'g2', icon: 'chartBar', title: '读图讲故事', desc: '用数据支撑观点与请求' },
    { key: 'g3', icon: 'globe', title: '各行各业', desc: '同一套 SOP 在不同行业的落地' },
  ];
  const cards = goals.map((goal, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext16-${goal.key}-bg`,
          name: '章节目标卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 146,
          radius: 20,
          fill: { type: 'solid', color: '#1B3555' },
          stroke: { color: '#3B5E8C', width: 2 },
        }),
        icon({
          id: `ext16-${goal.key}-icon`,
          name: '章节目标卡图标',
          x: 22,
          y: 24,
          width: 54,
          height: 54,
          icon: goal.icon,
          color: C.orangeLight,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#284A72' },
          radius: 14,
        }),
        t({
          id: `ext16-${goal.key}-title`,
          name: '章节目标卡标题',
          x: 94,
          y: 18,
          width: 400,
          height: 40,
          text: goal.title,
          style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext16-${goal.key}-desc`,
          name: '章节目标卡说明',
          x: 94,
          y: 62,
          width: 410,
          height: 62,
          text: goal.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: true, lineHeight: 1.3 },
        }),
      ],
      { id: `ext16-${goal.key}`, name: `章节目标卡 · ${goal.title}`, x: 120 + i * 560, y: 620, width: 520, height: 146 },
    ),
  );

  const startBtn = actionBtn({
    id: 'ext16-start',
    name: '进入一页纸周报按钮',
    label: '进入第 1 站 · 一页纸周报',
    x: 120,
    y: 800,
    width: 420,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 24,
  });
  interact(startBtn, 'click', [act.goto('sop-ext17')]);
  addPressFeedback(startBtn);

  const hs = hotspot({
    id: 'ext16-hs',
    name: '热点 · 本章任务',
    x: 1808,
    y: 440,
    width: 52,
    height: 52,
    label: '本章任务',
    tip: '本章共 7 页：一页纸周报 → 用数据讲故事 → 各行各业 → 客户沟通情景 → 跨部门职责连线 → 复盘投票；完成后进入第 06 章综合闯关。',
    color: C.orange,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navNodes('ext16', '本章 6 个站点：一页纸周报 → 数据讲故事 → 各行各业 → 客户情景 → 职责连线 → 复盘投票');
  add(p, grid, ring, ringInner, ringIcon, kick, bigNum, title, sub, num, ...cards, startBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(ringIcon, 'zoomIn');
  animate(bigNum, 'zoomIn');
  animate(title, 'riseIn');
  animate(sub, 'fadeIn');
  animate(cards[0], 'riseIn');
  animate(cards[1], 'riseIn', { startMode: 'withPrev', delay: 90 });
  animate(cards[2], 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(startBtn, 'zoomIn');
  animate(hs, 'fadeIn');
  animate(ringInner, 'pulseLoop');
  animate(ringIcon, 'float');

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 05 章「商业沟通」。交付做得再扎实，如果说不清楚，客户和上级也感受不到价值。本章 6 个站点：第 17 页「一页纸周报」教你把周报写成结论先行的三段结构；第 18 页「用数据讲故事」用图表与选择题练汇报表达；第 19 页「各行各业」看看同一套交付 SOP 在制造、零售、医疗与政务项目里怎么落地；第 20 页「客户沟通情景」做一次回应演练；第 21 页「跨部门职责连线」练配对；第 22 页「复盘投票」用投票收束本章。点击「进入第 1 站 · 一页纸周报」或「下一页」开始。',
    goal: '掌握向上汇报与客户沟通的基本结构：结论先行、数据支撑、请求明确，并能在不同行业与情景中迁移交付 SOP。',
    points: [
      '本章 6 个站点：一页纸周报（17）→ 用数据讲故事（18）→ 各行各业（19）→ 客户沟通情景（20）→ 跨部门职责连线（21）→ 复盘投票（22）。',
      '向上汇报三原则：结论先行、证据量化、请求明确（要谁在什么时间前做什么）。',
      '客户沟通先处理情绪与事实，再给可选方案，最后落到书面确认。',
      '跨行业落地：流程骨架不变，交付物与验收标准随行业调整。',
    ],
    question: '为什么说「做得好」还要「讲得清」？汇报和交付是什么关系？',
    answer: '汇报是交付的一部分：客户要通过周报与汇报确认进展、风险和需要配合的事项，上级要据此调配资源；讲不清会让风险延迟暴露、让团队的价值被低估。',
    operation: '点击三张目标卡了解本章任务；点击「进入第 1 站 · 一页纸周报」或「下一页」进入第 17 页；点击右侧「本章任务」热点查看站点列表；点击「上一页」可回到周报找错挑战。',
    transition: '先学最常用的一页纸周报：结论先行，三段说清。',
    board: '商业沟通三原则：结论先行、数据说话、请求明确。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 一页纸周报
function buildExt17ReportPage(): Page {
  const p = page(
    'sop-ext17',
    '一页纸周报',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext17-grid', false);
  const kick = kicker('ext17-kicker', '向上汇报 · ONE-PAGE REPORT');
  const title = pageTitle('ext17-title', '一页纸周报：结论先行，三段说清', 1300);
  const num = pageNum('ext17-num', '17 / 30');
  const lead = t({
    id: 'ext17-lead',
    name: '周报导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '左侧是一份可直接套用的周报模板；右侧三个标签拆解写法，点击「改写前后对照」看同一件事怎样从模糊变清晰。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const reportCode = codeBlock({
    id: 'ext17-code',
    name: '一页纸项目周报示例代码块',
    x: 120,
    y: 232,
    width: 840,
    height: 470,
    language: 'plaintext',
    filename: '项目周报-第6周.md',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [2, 8],
    code: [
      '# 项目周报 · 第 6 周（示例）',
      '## 1. 本周结论',
      '整体绿灯：M3 联调测试完成 4/5 项，剩余 1 项 3 天内闭环。',
      '## 2. 本周完成 / 下周计划',
      '- 完成：UAT 用例 42 条执行，通过 40 条',
      '- 下周：缺陷回归 + 上线切换演练',
      '## 3. 风险与求助',
      '风险（黄）：2 条用例未通过 → 责任人：王工 · 截止 12/12',
      '求助：需要客户 12/11 前确认剩余验收口径',
    ].join('\n'),
    style: {
      background: C.navyDark,
      headerBg: '#17365C',
      headerColor: C.blueLine,
      textColor: '#E2E8F0',
      lineNumberColor: C.muted,
      accent: C.orange,
      fontSize: 18,
      lineHeight: 1.55,
      radius: 18,
      padding: 18,
    },
    shadow: cardShadow,
  });

  const reportTabs = tabs({
    id: 'ext17-tabs',
    name: '周报三段式写法标签页',
    x: 980,
    y: 232,
    width: 820,
    height: 380,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'ext17-tab-1',
        label: '结论先行',
        title: '01 结论先行：先给状态，再给证据',
        body: '第一段只写一句话结论：整体是绿、黄还是红。\n再补一句关键证据（完成 4/5 项、剩余何时闭环）。\n读者只看第一段，就知道要不要继续往下读。',
        icon: 'target',
      },
      {
        id: 'ext17-tab-2',
        label: '三段结构',
        title: '02 三段结构：完成 / 计划 / 风险',
        body: '本周完成：只写可验证的结果，不写「基本完成」。\n下周计划：写清交付物与日期，便于客户预期管理。\n风险与求助：每项写责任人、截止日与需要的支持。',
        icon: 'list',
      },
      {
        id: 'ext17-tab-3',
        label: '量化表达',
        title: '03 量化表达：让每句话都能被检验',
        body: '把「进展顺利」改成「完成 4/5 项、剩余 1 项 3 天闭环」。\n把「有点延期」改成「延期 4 天、追赶计划 12/12」。\n把「需要支持」改成「需客户 12/11 前确认口径」。',
        icon: 'chartBar',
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
      titleSize: 27,
      tabSize: 20,
    },
    shadow: cardShadow,
  });

  const compareTip = group(
    [
      shape('roundRect', {
        id: 'ext17-compare-bg',
        name: '改写对照底板',
        x: 0,
        y: 0,
        width: 820,
        height: 132,
        radius: 18,
        fill: { type: 'solid', color: '#EFF6FF' },
        stroke: { color: '#BFDBFE', width: 2 },
      }),
      t({
        id: 'ext17-compare-before',
        name: '改写前原句',
        x: 24,
        y: 14,
        width: 772,
        height: 40,
        text: '改写前：本周基本完成联调测试，整体顺利。',
        style: { fontSize: 20, fontWeight: 600, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext17-compare-after',
        name: '改写后句子',
        x: 24,
        y: 60,
        width: 772,
        height: 58,
        text: '改写后：M3 联调测试完成 4/5 项，剩余 1 项 12/12 前闭环；风险：2 条用例待回归，责任人王工。',
        style: { fontSize: 20, fontWeight: 700, color: C.navy, valign: 'middle', wrap: true, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext17-compare', name: '改写前后对照（初始隐藏）', x: 980, y: 700, width: 820, height: 132, visible: false },
  );

  const compareBtn = actionBtn({
    id: 'ext17-compare-btn',
    name: '改写前后对照按钮',
    label: '改写前后对照',
    x: 980,
    y: 636,
    width: 360,
    height: 52,
    icon: 'edit',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  interact(compareBtn, 'click', [act.toggle('ext17-compare', 'rise')]);
  addPressFeedback(compareBtn);

  const tipText = t({
    id: 'ext17-tip',
    name: '周报口诀',
    x: 120,
    y: 720,
    width: 840,
    height: 36,
    text: '口诀：先给结论，再给证据，最后给请求。',
    style: { fontSize: 22, fontWeight: 700, color: C.navy, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const tipSub = t({
    id: 'ext17-tip-sub',
    name: '周报口诀补充',
    x: 120,
    y: 764,
    width: 840,
    height: 64,
    text: '提示：如果一页纸写不完，说明信息还没取舍清楚——把细节放进附件，正文只留结论、证据与请求。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.4 },
  });

  const hs = hotspot({
    id: 'ext17-hs',
    name: '热点 · 周报红线',
    x: 1808,
    y: 300,
    width: 48,
    height: 48,
    label: '周报红线',
    tip: '不写「基本完成」「大概」这类模糊词；每项风险都要有责任人、截止日与需要的支持；求助要写清要谁在何时前做什么。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext17', '点击三个标签看三段写法 · 点击「改写前后对照」看模糊句如何变清晰');
  add(p, grid, kick, title, num, lead, reportCode, reportTabs, compareTip, compareBtn, tipText, tipSub, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(reportCode, 'slideInLeft');
  animate(reportTabs, 'slideInRight', { startMode: 'withPrev', delay: 120 });
  animate(compareBtn, 'fadeIn');
  animate(hs, 'fadeIn');
  animate(tipText, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页教一页纸周报。左侧是 Markdown 格式的周报示例：第一段「本周结论」一句话给出整体状态，第二段写本周完成与下周计划，第三段写风险与求助；高亮第 2 行和第 8 行提醒你结论与风险必须有责任人和日期。右侧三个标签分别是结论先行、三段结构、量化表达，请逐个点击带学员读出「基本完成」为什么不能写、要改成「完成 4/5 项、剩余 1 项 12/12 前闭环」。点击「改写前后对照」按钮，展开改写前后两个句子，体会同一件事如何从模糊变清晰。右侧「周报红线」热点补充了禁用的模糊词。',
    goal: '掌握一页纸周报的三段结构（结论 / 完成与计划 / 风险与求助）与量化表达方法，能判断并改写模糊表述。',
    points: [
      '三段结构：本周结论（绿黄红 + 关键证据）→ 本周完成 / 下周计划 → 风险与求助。',
      '结论先行：第一段只写一句话结论与关键证据，让读者 1 分钟内决定是否继续读。',
      '量化表达：把「基本完成」改成具体数量与日期；把「需要支持」改成「谁在何时前做什么」。',
      '周报红线：不写模糊词；每项风险必须写责任人、截止日与所需支持。',
    ],
    question: '「本周基本完成联调测试，整体顺利」这句话有什么问题？请按量化表达改写。',
    answer: '「基本完成」「整体顺利」都无法验证。可改写为：M3 联调测试完成 4/5 项，剩余 1 项 12/12 前闭环；风险：2 条用例待回归，责任人王工。',
    operation: '阅读左侧周报示例代码块；依次点击右侧三个标签；点击「改写前后对照」按钮展开对照；点击右上「周报红线」热点；点击标签与按钮时观察提示与动效。',
    transition: '周报讲清楚还不够，汇报时还要用数据讲故事——下一页进入读图汇报闯关。',
    board: '一页纸周报口诀：结论先行、三段说清、量化表达。',
  });
  return p;
}

/** 由「变量取值 → 文案」列表生成动态文本的 if 链表达式（单引号字符串，不带外层花括号） */
function extPickText(varName: string, texts: string[]): string {
  if (texts.length === 0) return "''";
  let expr = `'${texts[texts.length - 1]}'`;
  for (let i = texts.length - 2; i >= 0; i -= 1) {
    expr = `if(${varName} == '${i}', '${texts[i]}', ${expr})`;
  }
  return expr;
}

// ---------------------------------------------------------------- 18 用数据讲故事
function buildExt18StoryPage(): Page {
  const p = page(
    'sop-ext18',
    '用数据讲故事',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext18-grid', false);
  const kick = kicker('ext18-kicker', '商业沟通 · DATA STORY');
  const title = pageTitle('ext18-title', '用数据讲故事：有结论，也有行动', 1300);
  const num = pageNum('ext18-num', '18 / 30');
  const lead = t({
    id: 'ext18-lead',
    name: '数据故事导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '左侧是交付延期原因占比环形图（示例数据），右侧是汇报表达选择题：先读数据，再选「有证据、有行动」的说法。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const delayChart = chart({
    id: 'ext18-chart',
    name: '交付延期原因占比环形图',
    x: 120,
    y: 232,
    width: 760,
    height: 440,
    chartType: 'donut',
    title: '交付延期原因占比（示例数据）',
    categories: ['需求变更', '资源不足', '依赖阻塞', '其他'],
    series: [{ name: '占比', values: [40, 25, 20, 15], color: C.orange }],
    options: {
      palette: [C.orange, C.blue, '#10B981', '#94A3B8'],
      showLegend: true,
      showValues: true,
      showGrid: false,
      showAxis: false,
      yMin: 0,
      yMax: 100,
      smooth: false,
      pointRadius: 4,
      valuePrefix: '',
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 21,
      titleColor: C.ink,
      textColor: C.body,
      axisColor: '#CBD5E1',
      gridColor: '#E2E8F0',
      barRadius: 8,
      donutInner: 0.58,
      background: '#FFFFFF',
      radius: 22,
      padding: 18,
      legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  const storyFlip = flip({
    id: 'ext18-flip',
    name: '数据故事三段式翻转卡',
    x: 120,
    y: 684,
    width: 440,
    height: 212,
    radius: 20,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面看数据故事三段式',
    front: {
      title: '数据为什么要有故事？',
      body: '同样一张占比图，只说「需求变更最多」和说清「所以接下来怎么做」，效果完全不同。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '数据故事三段式',
      body: '结论：一句话点明发现（需求变更占 40%）\n证据：数字、图表与对比\n行动：谁在什么时候做什么（补签变更单）',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const storyStatus = t({
    id: 'ext18-status',
    name: '数据故事作答状态（动态文本）',
    x: 584,
    y: 700,
    width: 356,
    height: 44,
    text: '作答：{{sop_story_quiz|待作答}}',
    style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const storyHint = t({
    id: 'ext18-status-hint',
    name: '数据故事作答提示',
    x: 584,
    y: 750,
    width: 356,
    height: 86,
    text: '选完后看右上「作答」结果；好的汇报句要同时有数字证据与下一步行动。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.4 },
  });

  const storyQuiz = quiz({
    id: 'ext18-quiz',
    name: '汇报表达选择题',
    x: 960,
    y: 232,
    width: 840,
    height: 560,
    prefix: '数据故事 · 第 1 题',
    question: '结合左侧延期原因图，下面哪句汇报同时做到了「有数据、有行动」？',
    options: [
      {
        id: 'ext18-opt-1',
        text: '延期主要因为需求变更（占 40%）；建议新增需求一律补签变更单并评估工期，预计可减少约 3 天延期。',
        correct: true,
      },
      { id: 'ext18-opt-2', text: '需求变更占了一半左右，我们会想办法尽快赶上进度。', correct: false },
      { id: 'ext18-opt-3', text: '资源不足是延期最大原因，需要马上给项目加人。', correct: false },
      { id: 'ext18-opt-4', text: '延期原因比较复杂，下周我们再继续沟通。', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sop_story_quiz',
    explanation: '正确选项 A：先用 40% 说明「需求变更」是最大原因，再给出「补签变更单 + 评估工期」的可执行行动。B 数据不准且没有行动；C 把 25% 的资源不足说成最大原因；D 没有数据也没有行动。',
    correctText: '回答正确！结论 + 证据 + 行动，才是完整的汇报。',
    wrongText: '再读一遍：好句子要有准确数字，还要有下一步行动。',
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
      questionSize: 28,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const tipText = t({
    id: 'ext18-tip',
    name: '表达提示文字（初始隐藏）',
    x: 960,
    y: 806,
    width: 580,
    height: 56,
    text: '提示：数据故事 = 一句话结论 + 一个关键数字 + 一个可执行行动。',
    visible: false,
    style: { fontSize: 18, fontWeight: 600, color: C.orangeDark, valign: 'middle', wrap: true, lineHeight: 1.3 },
  });
  const tipBtn = actionBtn({
    id: 'ext18-tip-btn',
    name: '表达提示按钮',
    label: '表达提示',
    x: 1560,
    y: 810,
    width: 240,
    height: 50,
    icon: 'lightbulb',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 19,
  });
  interact(tipBtn, 'click', [act.toggle('ext18-tip', 'rise')]);
  addPressFeedback(tipBtn);

  const hs = hotspot({
    id: 'ext18-hs',
    name: '热点 · 数据故事',
    x: 1808,
    y: 260,
    width: 48,
    height: 48,
    label: '数据故事',
    tip: '数据故事三段式：结论（一句话发现）→ 证据（关键数字或图表）→ 行动（谁在什么时候做什么）。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext18', '先读环形图 → 再选汇报句 · 好汇报告诉听众「所以呢、接下来做什么」');
  add(p, grid, kick, title, num, lead, delayChart, storyFlip, storyStatus, storyHint, storyQuiz, tipText, tipBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(delayChart, 'chartReveal');
  animate(storyQuiz, 'slideInRight', { startMode: 'withPrev', delay: 140 });
  animate(storyFlip, 'zoomIn');
  animate(tipBtn, 'fadeIn');
  animate(storyStatus, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页练习用数据讲故事。左侧环形图显示交付延期的四个原因：需求变更 40%、资源不足 25%、依赖阻塞 20%、其他 15%。右侧选择题问哪句话既「有数据」又「有行动」，请学员先读图再作答：正确选项是 A——它先引用 40% 说明需求变更是最大原因，再给出补签变更单并评估工期的行动；B 把 40% 说成「一半左右」且没有行动；C 把 25% 的资源不足说成最大原因；D 既没数据也没行动。左下翻转卡背面是数据故事三段式：结论、证据、行动。回答后可点「表达提示」看口诀，或点「数据故事」热点。',
    goal: '能从数据图中提取关键结论，并用「结论 + 证据 + 行动」的结构组织汇报表达。',
    points: [
      '读图先读占比最大项：需求变更 40%，是延期首要原因；资源不足 25%、依赖阻塞 20%、其他 15%。',
      '正确选项 A：用准确数字说明原因，并给出可执行的下一步（补签变更单、评估工期）。',
      '常见错误：模糊数字（「一半左右」）、张冠李戴（把 25% 说成最大）、只表态不行动（「继续沟通」）。',
      '数据故事三段式：结论（一句话发现）→ 证据（关键数字 / 图表）→ 行动（谁、何时、做什么）。',
    ],
    question: '如果上级只给你 30 秒汇报这张图，你会说哪三句话？',
    answer: '参考：① 本期延期的最大原因是需求变更，占 40%；② 其次是资源不足 25% 与依赖阻塞 20%；③ 建议新增需求一律补签变更单并评估工期，由项目经理本周内落实。',
    operation: '观察左侧环形图各扇区与图例；在右侧选择题中选出同时具备数据与行动的选项并查看解析；点击左下翻转卡看数据故事三段式；点击「表达提示」展开提示；点击右侧「数据故事」热点。',
    transition: '会讲数据，还要看不同行业的交付场景——下一页看同一套 SOP 在各行各业怎么落地。',
    board: '数据故事三段式：结论 → 证据 → 行动。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 各行各业
function buildExt19IndustryPage(): Page {
  const p = page(
    'sop-ext19',
    '各行各业交付对照',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext19-grid', false);
  const kick = kicker('ext19-kicker', '跨行业视野 · ACROSS INDUSTRIES');
  const title = pageTitle('ext19-title', '各行各业：同一套 SOP 怎么落地', 1300);
  const num = pageNum('ext19-num', '19 / 30');
  const lead = t({
    id: 'ext19-lead',
    name: '行业对照导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '同一套七步交付流程，换一个行业就要换交付物与验收口径。点击下方四个行业按钮切换案例，再对照右下表格看差异。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const industries = [
    {
      key: 'mfg',
      button: '制造业 · 设备交付',
      icon: 'settings',
      name: '制造业',
      project: '典型项目：智能产线设备交付',
      detail: '交付物差异：设备清单、安装调试记录、操作培训与备件清单；验收看「连续 72 小时稳定运行 + 操作工独立上岗」。',
      risk: '最容易踩的坑：现场施工窗口与停工安全审批，交付计划必须跟着产线停线计划走。',
    },
    {
      key: 'retail',
      button: '零售业 · 门店上线',
      icon: 'grid',
      name: '零售业',
      project: '典型项目：连锁门店 POS 与会员系统上线',
      detail: '交付物差异：门店上线清单、收银培训与促销配置；验收看「开业首日交易 0 故障 + 日结对账一致」。',
      risk: '最容易踩的坑：促销档期不可延期，上线窗口以天计算，回滚预案必须提前演练。',
    },
    {
      key: 'med',
      button: '医疗健康 · 系统上线',
      icon: 'heart',
      name: '医疗健康',
      project: '典型项目：医院信息系统升级与数据迁移',
      detail: '交付物差异：等保测评材料、数据迁移校验报告与应急预案；验收看「等保测评通过 + 数据零丢失」。',
      risk: '最容易踩的坑：数据安全与业务连续性，变更必须避开门诊高峰时段。',
    },
    {
      key: 'gov',
      button: '政务民生 · 平台建设',
      icon: 'globe',
      name: '政务民生',
      project: '典型项目：政务服务平台建设与运维移交',
      detail: '交付物差异：平台验收报告、信创适配清单与运维手册；验收看「等保与信创适配通过 + 运维移交完整」。',
      risk: '最容易踩的坑：审批流程长、公众影响大，任何变更都需要提前沟通与公示。',
    },
  ];

  const industryButtons = industries.map((item, i) => {
    const button = actionBtn({
      id: `ext19-btn-${item.key}`,
      name: `切换行业按钮 · ${item.name}`,
      label: item.button,
      x: 120 + i * 420,
      y: 232,
      width: 390,
      height: 64,
      icon: item.icon,
      iconPosition: 'left',
      tone: i === 0 ? 'orange' : 'navy',
      fontSize: 20,
    });
    addPressFeedback(button);
    return button;
  });

  const detailCard = group(
    [
      shape('roundRect', {
        id: 'ext19-detail-bg',
        name: '行业详情卡片底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 290,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('rect', {
        id: 'ext19-detail-bar',
        name: '行业详情强调条',
        x: 28,
        y: 24,
        width: 6,
        height: 56,
        radius: 3,
        fill: { type: 'solid', color: C.orange },
      }),
      t({
        id: 'ext19-detail-eyebrow',
        name: '当前行业（动态文本）',
        x: 48,
        y: 20,
        width: 800,
        height: 34,
        text: '当前行业：{{' + extPickText('sop_industry', industries.map((item) => item.name)) + '}}',
        style: { fontSize: 20, fontWeight: 700, color: C.orangeDark, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext19-detail-project',
        name: '典型项目（动态文本）',
        x: 48,
        y: 60,
        width: 1580,
        height: 46,
        text: '{{' + extPickText('sop_industry', industries.map((item) => item.project)) + '}}',
        style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext19-detail-main',
        name: '交付物与验收差异（动态文本）',
        x: 48,
        y: 114,
        width: 1580,
        height: 70,
        text: '{{' + extPickText('sop_industry', industries.map((item) => item.detail)) + '}}',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.45 },
      }),
      t({
        id: 'ext19-detail-risk',
        name: '行业关键风险（动态文本）',
        x: 48,
        y: 190,
        width: 1580,
        height: 44,
        text: '{{' + extPickText('sop_industry', industries.map((item) => item.risk)) + '}}',
        style: { fontSize: 19, fontWeight: 600, color: C.orangeDark, valign: 'middle', wrap: true, lineHeight: 1.35 },
      }),
      t({
        id: 'ext19-detail-note',
        name: '不变的部分说明',
        x: 48,
        y: 240,
        width: 1580,
        height: 34,
        text: '不变的部分：七步交付流程、角色分工与三张模板照用；变的只是交付物、验收硬指标与关键风险。',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext19-detail', name: '行业交付详情卡', x: 120, y: 316, width: 1680, height: 290 },
  );
  const detailPop = animate(detailCard, 'pop', { trigger: 'manual' });
  industryButtons.forEach((button, i) => {
    interact(button, 'click', [act.setVar('sop_industry', String(i)), act.play('ext19-detail', detailPop.id)]);
  });

  const compareTable = table({
    id: 'ext19-table',
    name: '四行业交付差异对照表',
    x: 680,
    y: 636,
    width: 1120,
    height: 236,
    columns: ['行业', '核心交付物', '验收硬指标', '关键风险'],
    rows: [
      ['制造业', '设备 + 调试记录', '连续 72 小时稳定运行', '现场安全与停工窗口'],
      ['零售业', 'POS 上线 + 门店培训', '开业首日交易 0 故障', '促销档期不可延期'],
      ['医疗健康', '系统上线 + 等保材料', '等保测评 + 数据零丢失', '数据安全与业务连续性'],
      ['政务民生', '平台验收 + 运维移交', '等保与信创适配通过', '审批流程与公众影响'],
    ],
    columnWeights: [0.8, 1.5, 1.5, 1.4],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F8FAFC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 16,
      headerFontSize: 17,
      paddingX: 14,
      rowHeight: 42,
      headerHeight: 44,
      radius: 16,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const migrateFlip = flip({
    id: 'ext19-flip',
    name: '跨行业迁移三问翻转卡',
    x: 120,
    y: 636,
    width: 520,
    height: 236,
    radius: 20,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面看迁移三问',
    front: {
      title: '换个行业，SOP 要重写吗？',
      body: '流程骨架不用重写：真正要换的是交付物、验收硬指标与关键风险。点击翻面看迁移三问。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '跨行业迁移三问',
      body: '① 这个行业的交付物长什么样？\n② 客户用什么硬指标验收？\n③ 这个行业最怕出什么事（安全 / 合规 / 档期）？',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'ext19-hs',
    name: '热点 · 行业迁移',
    x: 1808,
    y: 246,
    width: 48,
    height: 48,
    label: '行业迁移',
    tip: '换行业只换三样：交付物清单、验收硬指标、关键风险；七步流程、角色分工与三张模板不变。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext19', '点击四个行业按钮切换案例 · 翻面看迁移三问 · 表格对照四种行业的交付差异');
  add(p, grid, kick, title, num, lead, ...industryButtons, detailCard, migrateFlip, compareTable, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(industryButtons[0], 'riseIn');
  animate(industryButtons[1], 'riseIn', { startMode: 'withPrev', delay: 80 });
  animate(industryButtons[2], 'riseIn', { startMode: 'withPrev', delay: 160 });
  animate(industryButtons[3], 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(detailCard, 'riseIn');
  animate(migrateFlip, 'zoomIn');
  animate(compareTable, 'slideInRight');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页看跨行业落地。顶部四个按钮分别对应制造业、零售业、医疗健康与政务民生：点击按钮会写入变量 sop_industry，详情卡里的「当前行业、典型项目、交付物与验收差异、关键风险」四行动态文本会立刻切换，卡片也会弹性放大一下作为反馈。请学员逐个点开，重点听差异：制造业验收看连续 72 小时稳定运行，零售业看开业首日交易 0 故障，医疗健康看等保测评与数据零丢失，政务民生看等保与信创适配。右下对照表把四个行业的交付物、验收硬指标与关键风险放在一起比较；左下翻转卡是跨行业迁移三问。请注意：七步流程、角色分工和三张模板是不变的部分。',
    goal: '理解同一套交付 SOP 在不同行业中的迁移方法：流程骨架不变，只调整交付物、验收硬指标与关键风险。',
    points: [
      '制造业：交付设备清单、安装调试记录、培训与备件；验收看连续 72 小时稳定运行与操作工独立上岗；风险在现场施工窗口。',
      '零售业：交付门店上线清单、收银培训与促销配置；验收看开业首日交易 0 故障与对账一致；风险在促销档期不可延期。',
      '医疗健康：交付等保材料、数据迁移校验报告与应急预案；验收看等保测评通过、数据零丢失；风险在数据安全与业务连续性。',
      '政务民生：交付平台验收报告、信创适配清单与运维手册；验收看等保与信创适配通过、运维移交完整；风险在审批流程与公众影响。',
    ],
    question: '如果明天让你去交付一个医院项目，这套 SOP 里哪一步需要特别加强？为什么？',
    answer: '方案确认与验收标准这一步要显著加强：涉及数据安全、等保测评与业务连续性，验收硬指标、数据迁移校验和回滚预案必须在方案阶段就与客户书面确认，并避开门诊高峰安排变更。',
    operation: '依次点击顶部四个行业按钮，观察详情卡动态文本与弹性反馈；阅读右下对照表四行差异；点击左下翻转卡看迁移三问；点击右侧「行业迁移」热点。',
    transition: '行业看过了，回到眼前：如果客户当场提出临时需求，你会怎么接话？下一页做一次情景演练。',
    board: '跨行业迁移三问：交付物长什么样、用什么硬指标验收、最怕出什么事。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 客户沟通情景
function buildExt20ClientPage(): Page {
  const p = page(
    'sop-ext20',
    '客户沟通情景',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext20-grid', false);
  const spark = effect({
    id: 'ext20-spark',
    name: '最佳回应星光特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [C.orange, '#FBBF24', C.blue],
    count: 24,
    speed: 1,
    size: 0.95,
    loop: false,
    autoPlay: false,
  });
  spark.visible = false;

  const kick = kicker('ext20-kicker', '商业沟通 · 客户情景演练');
  const title = pageTitle('ext20-title', '客户沟通情景：这句话你会怎么接', 1300);
  const num = pageNum('ext20-num', '20 / 30');
  const lead = t({
    id: 'ext20-lead',
    name: '客户情景导语',
    x: 122,
    y: 186,
    width: 1500,
    height: 30,
    text: '情景：验收前一周，客户负责人说「这个报表很简单，你们先做了，下周一起验收吧」。选一个你的回应，看看结果。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const options = [
    {
      key: 'a',
      letter: 'A',
      text: '先确认收到需求，说明需要评估工作量与对验收范围的影响，24 小时内给出两个可选方案（补签变更单或排入下一迭代）。',
    },
    {
      key: 'b',
      letter: 'B',
      text: '直接说明这不在原合同范围内，建议客户走变更流程，但没有给出时间承诺与可选方案。',
    },
    {
      key: 'c',
      letter: 'C',
      text: '当场口头答应「没问题」，先做出来再说，回去再想办法挤时间。',
    },
  ];

  const optionCards = options.map((option, idx) => {
    const chooseBtn = actionBtn({
      id: `ext20-choose-${option.key}`,
      name: `选项 ${option.letter} 选择按钮`,
      label: '选这个',
      x: 880,
      y: 47,
      width: 180,
      height: 52,
      icon: 'send',
      iconPosition: 'left',
      tone: idx === 0 ? 'orange' : 'ghost',
      fontSize: 19,
    });
    addPressFeedback(chooseBtn);
    const card = group(
      [
        shape('roundRect', {
          id: `ext20-opt-${option.key}-bg`,
          name: `选项 ${option.letter} 卡片底板`,
          x: 0,
          y: 0,
          width: 1080,
          height: 146,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        shape('roundRect', {
          id: `ext20-opt-${option.key}-badge`,
          name: `选项 ${option.letter} 编号底板`,
          x: 20,
          y: 24,
          width: 56,
          height: 56,
          radius: 14,
          fill: { type: 'solid', color: C.navy },
        }),
        t({
          id: `ext20-opt-${option.key}-letter`,
          name: `选项 ${option.letter} 字母`,
          x: 20,
          y: 24,
          width: 56,
          height: 56,
          text: option.letter,
          style: { fontSize: 28, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
        }),
        t({
          id: `ext20-opt-${option.key}-text`,
          name: `选项 ${option.letter} 文案`,
          x: 96,
          y: 14,
          width: 764,
          height: 118,
          text: option.text,
          style: { fontSize: 21, fontWeight: 600, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.4 },
        }),
        chooseBtn,
      ],
      { id: `ext20-opt-${option.key}`, name: `客户回应选项 ${option.letter}`, x: 120, y: 236 + idx * 164, width: 1080, height: 146 },
    );
    return { card, chooseBtn, option };
  });

  const goodBanner = extBanner('ext20-good', 120, 732, 1080, 80, '最佳回应（2 分）：先评估影响，再给两个选项，最后落到书面变更评估。', { icon: 'check', fontSize: 21 });
  const midBanner = extBanner('ext20-mid', 120, 732, 1080, 80, '基本合格（1 分）：守住了范围，但缺少时间承诺与可选方案，客户会觉得被拒绝。', {
    bg: '#FFFBEB',
    stroke: '#FBBF24',
    color: '#B45309',
    icon: 'info',
    fontSize: 20,
  });
  const badBanner = extBanner('ext20-bad', 120, 732, 1080, 80, '踩雷（0 分）：口头答应没有走变更，后续范围与工期风险都会算到你头上。', {
    bg: C.redSoft,
    stroke: '#F87171',
    color: C.redDark,
    icon: 'warning',
    fontSize: 20,
  });

  const [optA, optB, optC] = optionCards;
  interact(optA.chooseBtn, 'click', [
    act.setVar('sop_client_pick', 'a'),
    act.setVar('sop_client_score', '2'),
    act.show('ext20-good', 'rise'),
    act.hide('ext20-mid', 'fade'),
    act.hide('ext20-bad', 'fade'),
    act.show('ext20-spark', 'none'),
    act.audio('sop-success', false),
  ]);
  interact(optB.chooseBtn, 'click', [
    act.setVar('sop_client_pick', 'b'),
    act.setVar('sop_client_score', '1'),
    act.show('ext20-mid', 'rise'),
    act.hide('ext20-good', 'fade'),
    act.hide('ext20-bad', 'fade'),
    act.audio('sop-chime', false),
  ]);
  interact(optC.chooseBtn, 'click', [
    act.setVar('sop_client_pick', 'c'),
    act.setVar('sop_client_score', '0'),
    act.show('ext20-bad', 'rise'),
    act.hide('ext20-good', 'fade'),
    act.hide('ext20-mid', 'fade'),
    act.audio('sop-alert', false),
  ]);

  const clientFlip = flip({
    id: 'ext20-flip',
    name: '客户临时加需求回应翻转卡',
    x: 1240,
    y: 232,
    width: 560,
    height: 300,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看四步回应法',
    front: {
      title: '客户临时加需求，先说哪句话？',
      body: '不是「行」或「不行」，而是「我先评估影响，再给您两个选项」。点击翻面看四步回应法。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '四步回应法',
      body: '① 确认收到需求，复述诉求\n② 说明需要评估工作量与影响\n③ 给出两个可选方案与时间点\n④ 会后 24 小时内发书面纪要',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const pickStatus = t({
    id: 'ext20-status',
    name: '你的选择（动态文本）',
    x: 1240,
    y: 552,
    width: 560,
    height: 40,
    text: "你的选择：{{if(sop_client_pick == 'a', 'A · 最佳回应', if(sop_client_pick == 'b', 'B · 基本合格', if(sop_client_pick == 'c', 'C · 踩雷', '尚未选择')))}}",
    style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const scoreText = t({
    id: 'ext20-score',
    name: '情景得分（动态文本）',
    x: 1240,
    y: 598,
    width: 560,
    height: 44,
    text: '得分：{{sop_client_score}} / 2',
    style: { fontSize: 26, fontWeight: 800, color: C.orangeDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const resetBtn = actionBtn({
    id: 'ext20-reset',
    name: '情景重选按钮',
    label: '换我重选',
    x: 1240,
    y: 656,
    width: 240,
    height: 52,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  interact(resetBtn, 'click', [
    act.setVar('sop_client_pick', ''),
    act.setVar('sop_client_score', '0'),
    act.hide('ext20-good', 'fade'),
    act.hide('ext20-mid', 'fade'),
    act.hide('ext20-bad', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const tipText = t({
    id: 'ext20-tip',
    name: '客户沟通提示',
    x: 1240,
    y: 728,
    width: 560,
    height: 90,
    text: '提示：客户要的不是「行 / 不行」，而是「怎么行」——给出评估时间、两个选项与书面落点。',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.4 },
  });

  const hs = hotspot({
    id: 'ext20-hs',
    name: '热点 · 回应口径',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '回应口径',
    tip: '回应客户临时需求的三句话：我收到了；我先评估影响；今天给您两个方案（补签变更单 / 排入下一迭代）。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext20', '三个选项都可以点 · 观察得分、横幅与星光反馈 · 选完可点「换我重选」');
  add(
    p,
    grid,
    spark,
    kick,
    title,
    num,
    lead,
    optA.card,
    optB.card,
    optC.card,
    goodBanner,
    midBanner,
    badBanner,
    clientFlip,
    pickStatus,
    scoreText,
    resetBtn,
    tipText,
    hs,
    ...nav,
  );

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(lead, 'fadeIn');
  animate(optA.card, 'riseIn');
  animate(optB.card, 'riseIn', { startMode: 'withPrev', delay: 90 });
  animate(optC.card, 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(clientFlip, 'slideInRight');
  animate(pickStatus, 'fadeIn');
  animate(resetBtn, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这是一次客户沟通情景演练。情景是：验收前一周，客户负责人说「这个报表很简单，你们先做了，下周一起验收吧」。屏幕上三个回应请学员选一个：A 是先确认收到需求、说明需要评估工作量与影响、24 小时内给出两个可选方案——这是最佳回应，得 2 分，会触发星光与成功提示音；B 是说明不在合同范围内、建议走变更流程，但没有时间承诺与选项，属于基本合格，得 1 分；C 是当场口头答应，属于踩雷，得 0 分并触发警示音。右侧翻转卡背面是四步回应法：确认收到、说明需评估、给两个选项、会后 24 小时发书面纪要。选完可点「换我重选」重置。',
    goal: '能在客户临时加需求的压力情景中，选择既不失礼也不失守的回应方式，掌握四步回应法。',
    points: [
      '不要当场口头答应，也不要简单拒绝；先确认收到，再说明需要评估影响。',
      '给客户两个可选方案（补签变更单并调整排期 / 排入下一迭代）与明确时间点。',
      '会后 24 小时内发出书面纪要，把口头沟通落到纸面。',
      '三个选项的得分：A 最佳回应 2 分；B 基本合格 1 分（缺选项与时间）；C 踩雷 0 分（口头承诺）。',
    ],
    question: '选项 B 守住了范围，为什么只得 1 分？怎样把它改成满分回应？',
    answer: 'B 只说了「不行」，没有告诉客户「怎么行」。可补上时间点与两个选项：今天内给出评估，补签变更单后调整排期，或排入下一迭代；会后发书面纪要。',
    operation: '依次点击 A、B、C 三个「选这个」按钮，观察得分、动态文本、横幅与音效反馈；点击右侧翻转卡翻面；点击「换我重选」重置；点击「回应口径」热点。',
    transition: '一个人的沟通还不够，交付是跨部门协作——下一页把角色和职责连起来。',
    board: '客户临时加需求四步：确认收到 → 说明评估 → 给两个选项 → 书面纪要。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 跨部门职责连线
function buildExt21TeamPage(): Page {
  const p = page(
    'sop-ext21',
    '跨部门职责连线',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext21-grid', false);
  const kick = kicker('ext21-kicker', '商业沟通 · CROSS-TEAM ROLES');
  const title = pageTitle('ext21-title', '跨部门协作：谁负责，谁配合', 1300);
  const num = pageNum('ext21-num', '21 / 30');
  const lead = t({
    id: 'ext21-lead',
    name: '职责连线导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '把左侧四个角色与右侧主要职责连线配对；点击左侧角色再点右侧职责即可配对，配对后会即时显示对错。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const teamMatch = matching({
    id: 'ext21-match',
    name: '跨部门职责连线配对',
    x: 120,
    y: 236,
    width: 1000,
    height: 580,
    prompt: '把左侧角色与右侧主要职责连线配对',
    leftTitle: '角色',
    rightTitle: '主要职责',
    pairs: [
      { id: 'ext21-pair-1', left: '项目经理', right: '统筹里程碑、进度与风险升级' },
      { id: 'ext21-pair-2', left: '解决方案架构师', right: '输出实施方案与验收标准' },
      { id: 'ext21-pair-3', left: '交付工程师', right: '按周交付、联调测试与缺陷闭环' },
      { id: 'ext21-pair-4', left: '客户成功', right: '上线后的使用跟进与续约回访' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'sop_team_match',
    explanation: '项目经理对交付结果负责；解决方案架构师提供专业方案与验收标准；交付工程师执行按周交付与联调测试；客户成功负责上线后的使用跟进与续约。',
    correctText: '交付连线全对！四个角色各就各位。',
    wrongText: '有角色配错了，想想「谁对结果负责、谁出方案、谁做交付、谁管长期」。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.orangeSoft,
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.orange,
      fontSize: 20,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const rulesCard = group(
    [
      shape('roundRect', {
        id: 'ext21-rules-bg',
        name: '协作约定卡片底板',
        x: 0,
        y: 0,
        width: 640,
        height: 280,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext21-rules-icon',
        name: '协作约定图标',
        x: 24,
        y: 20,
        width: 48,
        height: 48,
        icon: 'users',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'ext21-rules-title',
        name: '协作约定标题',
        x: 86,
        y: 22,
        width: 500,
        height: 44,
        text: '跨部门协作三条约定',
        style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext21-rules-t1',
        name: '协作约定一',
        x: 28,
        y: 90,
        width: 584,
        height: 42,
        text: '① 每个交付物只有一个最终负责人（A）。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext21-rules-t2',
        name: '协作约定二',
        x: 28,
        y: 140,
        width: 584,
        height: 42,
        text: '② 风险 24 小时内升级，不跨周积压。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext21-rules-t3',
        name: '协作约定三',
        x: 28,
        y: 190,
        width: 584,
        height: 42,
        text: '③ 跨部门接口人写进章程与周报。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext21-rules', name: '跨部门协作三条约定', x: 1160, y: 236, width: 640, height: 280 },
  );

  const blockFlip = flip({
    id: 'ext21-flip',
    name: '协作卡点破局翻转卡',
    x: 1160,
    y: 540,
    width: 640,
    height: 284,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看卡点破局法',
    front: {
      title: '协作卡住了，找谁？',
      body: '事情卡在别的部门：先找接口人，还是直接升级？点击翻面看破局三步。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '卡点破局三步',
      body: '① 当天找接口人对齐事实与卡点\n② 24 小时内给出书面风险与影响\n③ 仍无法解决则按升级路径找决策人',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const hintText = t({
    id: 'ext21-hint',
    name: '配对提示',
    x: 120,
    y: 828,
    width: 1000,
    height: 30,
    text: '提示：先配最有把握的一对，再用排除法；配对完成后可看右上角配对状态。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const hs = hotspot({
    id: 'ext21-hs',
    name: '热点 · RACI 口诀',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: 'RACI 口诀',
    tip: 'RACI：R 负责执行、A 最终拍板、C 需要咨询、I 需要知会；每项任务只留一个 A，避免「都负责=没人负责」。',
    color: C.blue,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext21', '点击左侧角色再点右侧职责完成配对 · 翻面看协作卡点破局法');
  add(p, grid, kick, title, num, lead, teamMatch, rulesCard, blockFlip, hintText, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(teamMatch, 'slideInLeft');
  animate(rulesCard, 'slideInRight');
  animate(blockFlip, 'zoomIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是跨部门职责连线配对。左侧四个角色：项目经理、解决方案架构师、交付工程师、客户成功；右侧四句职责被打乱了顺序。正确配对是：项目经理—统筹里程碑、进度与风险升级；解决方案架构师—输出实施方案与验收标准；交付工程师—按周交付、联调测试与缺陷闭环；客户成功—上线后的使用跟进与续约回访。请学员点击左侧角色、再点击右侧职责完成连线，系统会即时给出对错反馈；全部配对正确后配对节点会显示成功文案。右侧「跨部门协作三条约定」提醒大家：每个交付物只有一个最终负责人；风险 24 小时内升级；接口人写进章程与周报。翻转卡背面是卡点破局三步。',
    goal: '准确区分项目经理、解决方案架构师、交付工程师与客户成功在交付过程中的职责，并掌握跨部门卡点的升级路径。',
    points: [
      '项目经理：统筹里程碑、进度与风险升级，对交付结果负责。',
      '解决方案架构师：输出实施方案与验收标准，保证专业方案可落地。',
      '交付工程师：按周交付、联调测试与缺陷闭环，是执行主力。',
      '客户成功：上线后的使用跟进与续约回访，负责长期满意度。',
      '协作约定：每个交付物只有一个最终负责人；风险 24 小时内升级；接口人写进章程与周报。',
    ],
    question: '如果一项任务同时写了项目经理和交付工程师都是「负责人」，会带来什么问题？怎么改？',
    answer: '都负责等于没人负责。应按照 RACI 明确唯一最终负责人（A）：例如交付物质量由交付工程师执行（R）、项目经理最终确认（A），其余相关方标注咨询（C）或知会（I）。',
    operation: '在左侧点击一个角色，再点击右侧对应职责完成配对，观察对错反馈；全部配对后查看成功提示；点击右下翻转卡翻面看卡点破局三步；点击「RACI 口诀」热点。',
    transition: '协作理顺了，最后用一个复盘投票收束商业沟通这一章。',
    board: 'RACI：每项任务只留一个 A（最终拍板的人）。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 复盘投票
function buildExt22VotePage(): Page {
  const p = page(
    'sop-ext22',
    '复盘投票',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext22-grid', false);
  const kick = kicker('ext22-kicker', '商业沟通 · RETRO VOTE');
  const title = pageTitle('ext22-title', '交付复盘：投票选出最该改的一件事', 1300);
  const num = pageNum('ext22-num', '22 / 30');
  const lead = t({
    id: 'ext22-lead',
    name: '复盘投票导语',
    x: 122,
    y: 186,
    width: 1300,
    height: 30,
    text: '复盘不是追责，而是让下一次交付更好：先独立投票选出最该优先改进的一项，再看结果讨论。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const voteStatus = t({
    id: 'ext22-status',
    name: '你的投票（动态文本）',
    x: 1060,
    y: 132,
    width: 740,
    height: 34,
    text: "你的选择：{{if(sop_vote == 'a', 'A · 需求变更管理', if(sop_vote == 'b', 'B · 周报与风险预警', if(sop_vote == 'c', 'C · 验收标准前置', if(sop_vote == 'd', 'D · 测试与缺陷闭环', '尚未投票'))))}}",
    style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const votes = [
    { key: 'a', letter: 'A', title: '需求变更管理', desc: '新增需求一律补签变更单，先评估工期与费用再排期。', percent: 42 },
    { key: 'b', letter: 'B', title: '周报与风险预警', desc: '风险提前 3 天书面预警，写清责任人与截止日。', percent: 28 },
    { key: 'c', letter: 'C', title: '验收标准前置', desc: '立项时与客户书面确认验收口径与通过条件。', percent: 18 },
    { key: 'd', letter: 'D', title: '测试与缺陷闭环', desc: 'UAT 用例通过率达到 95% 才进入验收。', percent: 12 },
  ];

  const voteCards = votes.map((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const voteBtn = actionBtn({
      id: `ext22-vote-${item.key}`,
      name: `投票按钮 · ${item.title}`,
      label: '投这一票',
      x: 620,
      y: 56,
      width: 170,
      height: 46,
      icon: 'thumbsUp',
      iconPosition: 'left',
      tone: 'ghost',
      fontSize: 17,
    });
    voteBtn.style.paddingX = 10;
    addPressFeedback(voteBtn);
    const picked = group(
      [
        shape('roundRect', {
          id: `ext22-picked-${item.key}-bg`,
          name: '已投票徽章底板',
          x: 0,
          y: 0,
          width: 170,
          height: 46,
          radius: 23,
          fill: { type: 'solid', color: '#DCFCE7' },
          stroke: { color: '#22C55E', width: 2 },
        }),
        icon({
          id: `ext22-picked-${item.key}-icon`,
          name: '已投票徽章图标',
          x: 12,
          y: 9,
          width: 28,
          height: 28,
          icon: 'check',
          color: '#15803D',
          strokeWidth: 2.6,
        }),
        t({
          id: `ext22-picked-${item.key}-text`,
          name: '已投票徽章文字',
          x: 48,
          y: 5,
          width: 110,
          height: 36,
          text: '已投这票',
          style: { fontSize: 17, fontWeight: 700, color: '#166534', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ],
      { id: `ext22-picked-${item.key}`, name: `选项 ${item.letter} 已投票徽章`, x: 620, y: 56, width: 170, height: 46, visible: false },
    );
    const card = group(
      [
        shape('roundRect', {
          id: `ext22-card-${item.key}-bg`,
          name: `选项 ${item.letter} 卡片底板`,
          x: 0,
          y: 0,
          width: 820,
          height: 160,
          radius: 20,
          fill: { type: 'solid', color: C.card },
          stroke: { color: C.rule, width: 2 },
          shadow: cardShadow,
        }),
        shape('roundRect', {
          id: `ext22-card-${item.key}-badge`,
          name: `选项 ${item.letter} 编号底板`,
          x: 22,
          y: 22,
          width: 54,
          height: 54,
          radius: 14,
          fill: { type: 'solid', color: C.navy },
        }),
        t({
          id: `ext22-card-${item.key}-letter`,
          name: `选项 ${item.letter} 字母`,
          x: 22,
          y: 22,
          width: 54,
          height: 54,
          text: item.letter,
          style: { fontSize: 26, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
        }),
        t({
          id: `ext22-card-${item.key}-title`,
          name: `选项 ${item.letter} 标题`,
          x: 96,
          y: 16,
          width: 500,
          height: 40,
          text: item.title,
          style: { fontSize: 24, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext22-card-${item.key}-desc`,
          name: `选项 ${item.letter} 说明`,
          x: 96,
          y: 58,
          width: 500,
          height: 78,
          text: item.desc,
          style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.4 },
        }),
        voteBtn,
        picked,
      ],
      { id: `ext22-card-${item.key}`, name: `投票选项 ${item.letter}`, x: 120 + col * 840, y: 232 + row * 176, width: 820, height: 160 },
    );
    interact(voteBtn, 'click', [
      act.setVar('sop_vote', item.key),
      ...votes.filter((other) => other.key !== item.key).map((other) => act.hide(`ext22-picked-${other.key}`, 'fade')),
      act.show(`ext22-picked-${item.key}`, 'pop'),
      act.audio('sop-chime', false),
    ]);
    return card;
  });

  const resultsPanel = group(
    [
      shape('roundRect', {
        id: 'ext22-results-bg',
        name: '投票结果底板',
        x: 0,
        y: 0,
        width: 820,
        height: 240,
        radius: 20,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      t({
        id: 'ext22-results-title',
        name: '投票结果标题',
        x: 24,
        y: 12,
        width: 600,
        height: 32,
        text: '投票结果（示例数据 · 往期 26 份问卷）',
        style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      ...votes.flatMap((item, i) => [
        t({
          id: `ext22-res-label-${item.key}`,
          name: `结果行 ${item.letter} 标签`,
          x: 24,
          y: 58 + i * 40,
          width: 220,
          height: 28,
          text: `${item.letter} · ${item.title}`,
          style: { fontSize: 16, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        progress({
          id: `ext22-res-bar-${item.key}`,
          name: `结果行 ${item.letter} 得票进度条`,
          x: 252,
          y: 62 + i * 40,
          width: 444,
          height: 20,
          value: item.percent,
          orientation: 'horizontal',
          trackColor: C.track,
          fillColor: i === 0 ? C.orange : C.blue,
          fillColor2: C.orangeLight,
          radius: 10,
          showLabel: false,
          labelColor: C.ink,
          fontSize: 14,
          labelPosition: 'right',
        }),
        t({
          id: `ext22-res-pct-${item.key}`,
          name: `结果行 ${item.letter} 占比`,
          x: 712,
          y: 58 + i * 40,
          width: 84,
          height: 28,
          text: `${item.percent}%`,
          style: { fontSize: 16, fontWeight: 700, color: C.ink, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
      ]),
      t({
        id: 'ext22-results-note',
        name: '投票结果说明',
        x: 24,
        y: 212,
        width: 772,
        height: 24,
        text: '得票最高的一项作为下个迭代首要改进项，由项目经理认领并设截止日。',
        style: { fontSize: 14, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext22-results', name: '投票结果面板（初始隐藏）', x: 120, y: 592, width: 820, height: 240, visible: false },
  );

  const warnText = t({
    id: 'ext22-warn',
    name: '未投票提示（初始隐藏）',
    x: 120,
    y: 600,
    width: 820,
    height: 40,
    text: '还没有投票：先在上面选一项，再查看投票结果。',
    visible: false,
    style: { fontSize: 19, fontWeight: 700, color: C.orangeDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const showBtn = actionBtn({
    id: 'ext22-show',
    name: '查看投票结果按钮',
    label: '查看投票结果',
    x: 1500,
    y: 174,
    width: 280,
    height: 44,
    icon: 'chartBar',
    iconPosition: 'left',
    tone: 'navy',
    fontSize: 18,
  });
  showBtn.style.paddingX = 14;
  interact(showBtn, 'click', [
    act.branch(
      when('sop_vote', 'neq', ''),
      [act.show('ext22-results', 'rise'), act.hide('ext22-warn', 'fade')],
      [act.show('ext22-warn', 'rise'), act.wait(1600), act.hide('ext22-warn', 'fade')],
    ),
  ]);
  addPressFeedback(showBtn);

  const retroFlip = flip({
    id: 'ext22-flip',
    name: '复盘四问翻转卡',
    x: 960,
    y: 592,
    width: 820,
    height: 240,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看复盘四问',
    front: {
      title: '复盘不是追责，而是改进',
      body: '先把事实和数据摆出来，再每人独立投票聚焦一个问题。点击翻面看复盘四问。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '复盘四问',
      body: '① 目标是什么　② 实际结果如何　③ 差在哪里、为什么　④ 下次改什么（谁、何时、怎么验证）',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'ext22-hs',
    name: '热点 · 投票说明',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '投票说明',
    tip: '投票用于焦点收敛：先让每个人独立投一票，再讨论得票最高的一项，最后落到责任人与截止日。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext22', '先投票再点「查看投票结果」· 只讨论得票最高的一项，并落到责任人与截止日');
  add(p, grid, kick, title, num, lead, voteStatus, showBtn, ...voteCards, resultsPanel, warnText, retroFlip, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(voteStatus, 'fadeIn');
  animate(voteCards[0], 'riseIn');
  animate(voteCards[1], 'riseIn', { startMode: 'withPrev', delay: 80 });
  animate(voteCards[2], 'riseIn', { startMode: 'withPrev', delay: 160 });
  animate(voteCards[3], 'riseIn', { startMode: 'withPrev', delay: 240 });
  animate(showBtn, 'fadeIn');
  animate(retroFlip, 'zoomIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是复盘投票。问题只有一个：「这次交付里，最该优先改进的一件事是什么？」四个选项分别是 A 需求变更管理、B 周报与风险预警、C 验收标准前置、D 测试与缺陷闭环。请每位学员先独立点「投这一票」，被选中的卡片会出现「已投这票」徽章，右上角动态文本显示你的选择。投完后点击「查看投票结果」，会展开示例投票数据：需求变更管理 42%、周报与风险预警 28%、验收标准前置 18%、测试与缺陷闭环 12%；如果没投票就点按钮，会提示先投票。右下翻转卡背面是复盘四问：目标是什么、实际结果如何、差在哪里、下次改什么。讨论时只聚焦得票最高的一项，并落到责任人与截止日。',
    goal: '学会用投票收敛复盘焦点，能用复盘四问组织一次面向改进的交付复盘。',
    points: [
      '投票规则：先独立投票、再讨论得票最高的一项，避免讨论发散。',
      '示例结果：需求变更管理 42% 最高，其次周报与风险预警 28%、验收标准前置 18%、测试与缺陷闭环 12%。',
      '复盘四问：目标是什么 → 实际结果如何 → 差在哪里、为什么 → 下次改什么（谁、何时、怎么验证）。',
      '投票只是开始：改进项必须有责任人、截止日与验证方式。',
    ],
    question: '如果团队投票选出「需求变更管理」，下一步应该怎样把它落到可执行的改进项？',
    answer: '把它写成具体动作：例如「所有新增需求补签变更单，由项目经理在 24 小时内完成评估并记入周报」，明确责任人、截止日与验证方式（如本月变更单补签率 100%）。',
    operation: '在四个选项卡片上各点一次「投这一票」，观察徽章切换与右上角动态文本；点击「查看投票结果」展开结果条；未投票时点击会看到提示；点击右下翻转卡看复盘四问；点击右侧「投票说明」热点。',
    transition: '商业沟通这一章到此结束，下一章进入综合闯关，把学到的工具、沟通与判断连起来用。',
    board: '复盘：对事不对人，聚焦一项，落到责任人与截止日。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 章节 06 · 综合闯关
function buildExt23ChapterPage(): Page {
  const p = page(
    'sop-ext23',
    '章节 · 综合闯关',
    { type: 'gradient', color: C.navyDark, color2: C.navy, angle: 145 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext23-grid', true);
  const kick = kicker('ext23-kicker', 'CHAPTER 06 / 07 · 综合闯关', true);
  const num = pageNum('ext23-num', '23 / 30', true);

  const bigNum = t({
    id: 'ext23-bignum',
    name: '超大章节编号 06',
    x: 120,
    y: 150,
    width: 520,
    height: 210,
    text: '06',
    style: { fontSize: 196, fontWeight: 900, color: C.orange, lineHeight: 1, letterSpacing: -4, valign: 'middle', wrap: false },
  });
  const ring = shape('ellipse', {
    id: 'ext23-ring',
    name: '章节外圆环',
    x: 1400,
    y: 110,
    width: 400,
    height: 400,
    fill: { type: 'none' },
    stroke: { color: '#93C5FD', width: 2, opacity: 0.32 },
  });
  const ringInner = shape('ellipse', {
    id: 'ext23-ring-inner',
    name: '章节内圆环',
    x: 1466,
    y: 176,
    width: 268,
    height: 268,
    fill: { type: 'none' },
    stroke: { color: C.orange, width: 1.5, opacity: 0.5 },
  });
  const ringIcon = icon({
    id: 'ext23-ring-icon',
    name: '章节图标 · 奖杯',
    x: 1570,
    y: 280,
    width: 60,
    height: 60,
    icon: 'trophy',
    color: C.orangeLight,
    strokeWidth: 2,
  });
  const title = extChapterTitle('ext23-title', '综合闯关');
  const sub = t({
    id: 'ext23-sub',
    name: '章节副标题',
    x: 120,
    y: 448,
    width: 1300,
    height: 44,
    text: '排序闯关 · 风险决策 · 记忆配对 · 计时冲刺 · 结业认证',
    style: { fontSize: 28, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const goals = [
    { key: 'g1', icon: 'list', title: '排序闯关', desc: '把七步交付流程按正确顺序排好' },
    { key: 'g2', icon: 'shield', title: '情景决策', desc: '两轮风险抉择，看你能得几分' },
    { key: 'g3', icon: 'trophy', title: '计时认证', desc: '90 秒冲刺、算账填空与结业认证' },
  ];
  const cards = goals.map((goal, i) =>
    group(
      [
        shape('roundRect', {
          id: `ext23-${goal.key}-bg`,
          name: '章节目标卡底板',
          x: 0,
          y: 0,
          width: 520,
          height: 150,
          radius: 20,
          fill: { type: 'solid', color: '#1B3555' },
          stroke: { color: '#3B5E8C', width: 2 },
        }),
        icon({
          id: `ext23-${goal.key}-icon`,
          name: '章节目标卡图标',
          x: 22,
          y: 24,
          width: 54,
          height: 54,
          icon: goal.icon,
          color: C.orangeLight,
          strokeWidth: 2.2,
          background: { type: 'solid', color: '#284A72' },
          radius: 14,
        }),
        t({
          id: `ext23-${goal.key}-title`,
          name: '章节目标卡标题',
          x: 94,
          y: 20,
          width: 400,
          height: 40,
          text: goal.title,
          style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
        }),
        t({
          id: `ext23-${goal.key}-desc`,
          name: '章节目标卡说明',
          x: 94,
          y: 66,
          width: 410,
          height: 62,
          text: goal.desc,
          style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', wrap: true, lineHeight: 1.3 },
        }),
      ],
      { id: `ext23-${goal.key}`, name: `章节目标卡 · ${goal.title}`, x: 120 + i * 560, y: 552, width: 520, height: 150 },
    ),
  );

  const startBtn = actionBtn({
    id: 'ext23-start',
    name: '进入第一关按钮',
    label: '进入第 1 关 · 七步排序',
    x: 120,
    y: 752,
    width: 420,
    height: 64,
    icon: 'arrowRight',
    iconPosition: 'right',
    tone: 'orange',
    fontSize: 24,
  });
  interact(startBtn, 'click', [act.goto('sop-ext24')]);
  addPressFeedback(startBtn);

  const hs = hotspot({
    id: 'ext23-hs',
    name: '热点 · 本章任务',
    x: 1632,
    y: 470,
    width: 52,
    height: 52,
    label: '本章任务',
    tip: '本章共 7 页：七步排序（24）→ 风险情景决策（25）→ 记忆配对（26）→ 90 秒冲刺（27）→ 算账填空（28）→ 结业认证（29），最后在第 30 页做通关演练。',
    color: C.orange,
    labelColor: C.onDark,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  const nav = navNodes('ext23', '本章 6 个站点：七步排序 → 风险决策 → 记忆配对 → 计时冲刺 → 算账填空 → 结业认证');
  add(p, grid, ring, ringInner, ringIcon, kick, bigNum, title, sub, num, ...cards, startBtn, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(bigNum, 'zoomIn');
  animate(title, 'riseIn');
  animate(sub, 'fadeIn');
  animate(cards[0], 'riseIn');
  animate(cards[1], 'riseIn', { startMode: 'withPrev', delay: 90 });
  animate(cards[2], 'riseIn', { startMode: 'withPrev', delay: 180 });
  animate(startBtn, 'zoomIn');
  animate(hs, 'fadeIn');
  animate(ringInner, 'pulseLoop');
  animate(ringIcon, 'float');

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 06 章「综合闯关」。这一章不再讲新概念，而是把前面学到的七步流程、变更控制、商业沟通全部用出来：第 24 页把七步交付流程拖拽排序；第 25 页做两轮风险情景决策，每轮从三个回应里选一个并累计得分；第 26 页把交付文档与责任人连线配对；第 27 页用 90 秒计时器挑战验收快问快答；第 28 页算一笔交付账：变更成本、延期违约金与合计；第 29 页完成结业认证并领取「交付官」徽章。最后第 30 页还有常见问题与四关终考。点击「进入第 1 关 · 七步排序」或「下一页」开始。',
    goal: '通过排序、决策、配对、计时、算账与结业认证六关，综合检验七步交付流程、商业沟通与数据判断能力。',
    points: [
      '本章 6 个站点：七步排序（24）→ 风险情景决策（25）→ 记忆配对（26）→ 90 秒冲刺（27）→ 算账填空（28）→ 结业认证（29）。',
      '综合闯关不考死记硬背，考的是把流程、沟通与数字连起来用的能力。',
      '每关都有明确反馈：排序与配对的即时判定、决策的得分累计、计时器与填空题的自动批改。',
      '最后在第 30 页做四关终考，可结合分层行动计划把方法带回真实项目。',
    ],
    question: '为什么把「综合闯关」放在最后一章，而不是学完每一步就立刻考？',
    answer: '因为真实交付是串联的：排序考流程顺序、决策考沟通判断、算账考商业意识，放在最后能把零散知识连成一条完整的交付链路，检验能否迁移应用。',
    operation: '点击三张目标卡了解本章任务；点击「进入第 1 关 · 七步排序」或「下一页」进入第 24 页；点击右侧「本章任务」热点查看站点列表。',
    transition: '先来第一关：把七步交付流程按正确顺序排好。',
    board: '综合闯关：排序 → 决策 → 配对 → 冲刺 → 算账 → 认证。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 七步排序闯关
function buildExt24OrderPage(): Page {
  const p = page(
    'sop-ext24',
    '七步流程排序闯关',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext24-grid', false);
  const kick = kicker('ext24-kicker', '综合闯关 · 七步排序');
  const title = pageTitle('ext24-title', '七步流程拖拽闯关：顺序不能乱', 1300);
  const num = pageNum('ext24-num', '24 / 30');
  const status = t({
    id: 'ext24-status',
    name: '排序校验（动态文本）',
    x: 1060,
    y: 132,
    width: 740,
    height: 34,
    text: '排序校验：{{sop_chain_order|未检查}}',
    style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const lead = t({
    id: 'ext24-lead',
    name: '排序闯关导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '请把 7 个交付步骤拖拽（或点击交换）排成正确顺序；排序完成后点「检查顺序」查看结果，右上角同步显示校验状态。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const orderItems = [
    { id: 'ext24-sort-item-1', text: '签约交底：核对合同范围与双方干系人' },
    { id: 'ext24-sort-item-2', text: '项目立项：组建团队、冻结里程碑' },
    { id: 'ext24-sort-item-3', text: '方案确认：评审方案与验收标准' },
    { id: 'ext24-sort-item-4', text: '过程执行：按周交付、同步进展与风险' },
    { id: 'ext24-sort-item-5', text: '联调测试：UAT 用例与缺陷闭环' },
    { id: 'ext24-sort-item-6', text: '客户验收：签署验收确认单并上线' },
    { id: 'ext24-sort-item-7', text: '复盘移交：归档资料、移交客户成功' },
  ];
  const chainSort = sortable({
    id: 'ext24-sort',
    name: '七步交付流程拖拽排序',
    x: 120,
    y: 232,
    width: 900,
    height: 620,
    prompt: '把 7 个交付步骤按正确顺序排列',
    items: orderItems,
    correctOrder: orderItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'sop_chain_order',
    explanation: '先交底立项，再方案确认与执行，最后联调测试、验收与复盘。',
    correctText: '排序正确！七步流程已排好。',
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
      fontSize: 19,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const guideCard = group(
    [
      shape('roundRect', {
        id: 'ext24-guide-bg',
        name: '闯关说明底板',
        x: 0,
        y: 0,
        width: 740,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext24-guide-icon',
        name: '闯关说明图标',
        x: 24,
        y: 20,
        width: 48,
        height: 48,
        icon: 'drag',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'ext24-guide-title',
        name: '闯关说明标题',
        x: 86,
        y: 22,
        width: 600,
        height: 44,
        text: '闯关说明：七步顺序',
        style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext24-guide-t1',
        name: '闯关说明一',
        x: 28,
        y: 90,
        width: 684,
        height: 40,
        text: '① 拖动条目，或点击两个条目交换位置。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext24-guide-t2',
        name: '闯关说明二',
        x: 28,
        y: 138,
        width: 684,
        height: 40,
        text: '② 排好后点击「检查顺序」，系统会即时判定。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext24-guide-t3',
        name: '闯关说明三',
        x: 28,
        y: 186,
        width: 684,
        height: 40,
        text: '③ 记住三阶段：准备 01–02、执行 03–05、验收 06–07。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext24-guide-t4',
        name: '闯关说明四',
        x: 28,
        y: 234,
        width: 684,
        height: 40,
        text: '④ 排序结果会写入变量 sop_chain_order 并实时显示。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext24-guide', name: '七步排序闯关说明', x: 1060, y: 232, width: 740, height: 300 },
  );

  const orderFlip = flip({
    id: 'ext24-flip',
    name: '顺序为什么不能乱翻转卡',
    x: 1060,
    y: 552,
    width: 740,
    height: 300,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看顺序错乱的代价',
    front: {
      title: '顺序为什么不能乱？',
      body: '先做方案确认还是先做过程执行？先验收还是先联调测试？顺序错了，返工成本会成倍增加。点击翻面看两个例子。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '顺序错了的代价',
      body: '① 先执行后确认：需求理解偏差，返工重做\n② 先验收后测试：缺陷在验收后集中暴露\n③ 先复盘后归档：缺数据，复盘只剩回忆',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'ext24-hs',
    name: '热点 · 顺序口诀',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '顺序口诀',
    tip: '先交底、再立项，方案确认后执行；联调测试过验收，复盘移交才算完。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext24', '拖动条目或点击交换 · 排好后点「检查顺序」查看结果与彩带');
  add(p, grid, kick, title, num, status, lead, chainSort, guideCard, orderFlip, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(status, 'fadeIn');
  animate(chainSort, 'slideInLeft');
  animate(guideCard, 'slideInRight');
  animate(orderFlip, 'zoomIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是七步流程拖拽排序。左侧乱序排列着七个交付步骤，请学员把它们排成正确顺序：签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。可以拖动条目，也可以点击两个条目交换位置；排好后点「检查顺序」，系统会即时判定对错并更新右上角「排序校验」动态文本（变量 sop_chain_order）。排序时提醒学员记住三阶段：准备阶段是签约交底与项目立项，执行阶段是方案确认、过程执行与联调测试，验收阶段是客户验收与复盘移交。右侧翻转卡讲顺序错乱的代价：先执行后确认会返工，先验收后测试会让缺陷集中暴露。',
    goal: '能按正确顺序排列七步交付流程，并说出顺序错乱带来的返工与风险代价。',
    points: [
      '正确顺序：签约交底 → 项目立项 → 方案确认 → 过程执行 → 联调测试 → 客户验收 → 复盘移交。',
      '三阶段划分：准备 01–02；执行 03–05；验收 06–07。',
      '排序结果写入变量 sop_chain_order，右上角动态文本实时显示校验状态。',
      '顺序错乱的代价：先执行后确认会返工；先验收后测试会让缺陷集中暴露；先复盘后归档会缺数据。',
    ],
    question: '为什么「方案确认」必须排在「过程执行」之前？如果反过来会怎样？',
    answer: '方案确认要锁定需求范围、实施方案与验收标准；若先执行再确认，团队会按各自理解返工，验收标准也可能前后不一致，导致成本与工期失控。',
    operation: '拖动左侧条目或点击两条交换位置；排好后点击「检查顺序」按钮查看结果；观察右上角排序校验；点击右下翻转卡看顺序错乱的代价；点击「顺序口诀」热点。',
    transition: '流程顺序排对了，下一关进入真实情景：两轮风险决策看你如何回应。',
    board: '七步顺序：交底 → 立项 → 确认 → 执行 → 测试 → 验收 → 复盘。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 风险情景决策
function buildExt25RiskPage(): Page {
  const p = page(
    'sop-ext25',
    '风险情景决策',
    { type: 'gradient', color: '#F4F7FB', color2: '#E6EEF8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext25-grid', false);
  const confetti = effect({
    id: 'ext25-confetti',
    name: '风险决策通关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.blue, '#10B981', '#FBBF24'],
    count: 52,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
  });
  confetti.visible = false;

  const kick = kicker('ext25-kicker', '综合闯关 · 风险情景决策');
  const title = pageTitle('ext25-title', '风险情景决策：两轮关键抉择', 1300);
  const num = pageNum('ext25-num', '25 / 30');
  const status = t({
    id: 'ext25-status',
    name: '决策进度与得分（动态文本）',
    x: 1060,
    y: 132,
    width: 740,
    height: 34,
    text: "进度：{{if(sop_risk_round == '1', '第 1 轮', if(sop_risk_round == '2', '第 2 轮', '两轮结束'))}} · 当前得分 {{sop_risk_score}} 分",
    style: { fontSize: 19, fontWeight: 700, color: C.body, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const lead = t({
    id: 'ext25-lead',
    name: '风险决策导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '两轮情景，每轮从 A / B / C 中选一个回应：最佳回应 +2 分，基本合格 +1 分，踩雷 +0 分；两轮得分 ≥ 4 即通关。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const r1Options = [
    { key: 'a', letter: 'A', text: '说明验收范围与未完成项，书面确认遗留问题清单，并约定补齐后复验。' },
    { key: 'b', letter: 'B', text: '先签验收单，把未完成项写进会议纪要，口头约定下周补齐。' },
    { key: 'c', letter: 'C', text: '直接同意先签验收单，未完成项以后再说。' },
  ];
  const r2Options = [
    { key: 'a', letter: 'A', text: '按已确认的上线清单完成切换，新报表走变更流程评估后放入下一迭代。' },
    { key: 'b', letter: 'B', text: '把新报表记进需求清单并口头答应「尽快做」，但没约定时间。' },
    { key: 'c', letter: 'C', text: '暂停上线，连夜把新报表手工做出来，满足客户再说。' },
  ];

  const r1Btns: ButtonNode[] = [];
  const r1Rows: GroupNode[] = [];
  r1Options.forEach((opt, i) => {
    const b = actionBtn({
      id: `ext25-r1-btn-${opt.key}`,
      name: `第 1 轮选项 ${opt.letter} 按钮`,
      label: '选这个',
      x: 1410,
      y: 27,
      width: 190,
      height: 52,
      icon: 'send',
      iconPosition: 'left',
      tone: 'navy',
      fontSize: 20,
    });
    b.style.paddingX = 16;
    addPressFeedback(b);
    r1Btns.push(b);
    r1Rows.push(
      group(
        [
          shape('roundRect', {
            id: `ext25-r1-row-${opt.key}-bg`,
            name: `第 1 轮选项 ${opt.letter} 底板`,
            x: 0,
            y: 0,
            width: 1624,
            height: 106,
            radius: 16,
            fill: { type: 'solid', color: '#F8FAFC' },
            stroke: { color: C.rule, width: 2 },
          }),
          shape('roundRect', {
            id: `ext25-r1-row-${opt.key}-badge`,
            name: `第 1 轮选项 ${opt.letter} 编号底板`,
            x: 18,
            y: 26,
            width: 54,
            height: 54,
            radius: 14,
            fill: { type: 'solid', color: C.navy },
          }),
          t({
            id: `ext25-r1-row-${opt.key}-letter`,
            name: `第 1 轮选项 ${opt.letter} 字母`,
            x: 18,
            y: 26,
            width: 54,
            height: 54,
            text: opt.letter,
            style: { fontSize: 26, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
          }),
          t({
            id: `ext25-r1-row-${opt.key}-text`,
            name: `第 1 轮选项 ${opt.letter} 文案`,
            x: 92,
            y: 10,
            width: 1250,
            height: 86,
            text: opt.text,
            style: { fontSize: 21, fontWeight: 600, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.4 },
          }),
          b,
        ],
        { id: `ext25-r1-opt-${opt.key}`, name: `第 1 轮选项 ${opt.letter}`, x: 28, y: 238 + i * 118, width: 1624, height: 106 },
      ),
    );
  });

  const r1Panel = group(
    [
      shape('roundRect', {
        id: 'ext25-r1-bg',
        name: '第 1 轮情景卡底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('roundRect', {
        id: 'ext25-r1-badge',
        name: '第 1 轮徽章底板',
        x: 28,
        y: 26,
        width: 120,
        height: 44,
        radius: 22,
        fill: { type: 'solid', color: C.navy },
      }),
      t({
        id: 'ext25-r1-badge-text',
        name: '第 1 轮徽章文字',
        x: 28,
        y: 26,
        width: 120,
        height: 44,
        text: '第 1 轮',
        style: { fontSize: 20, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r1-title',
        name: '第 1 轮情景标题',
        x: 168,
        y: 22,
        width: 1450,
        height: 48,
        text: '情景一：验收前 3 天，客户想「先签字、后补活」',
        style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r1-body',
        name: '第 1 轮情景描述',
        x: 28,
        y: 90,
        width: 1624,
        height: 70,
        text: '客户负责人说：「有 1 项需求还没做完，能不能先签验收单，下周再补？」请选择你作为项目经理的回应。',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.45 },
      }),
      ...r1Rows,
    ],
    { id: 'ext25-r1', name: '风险情景第 1 轮面板', x: 120, y: 236, width: 1680, height: 620 },
  );

  const r2Btns: ButtonNode[] = [];
  const r2Rows: GroupNode[] = [];
  r2Options.forEach((opt, i) => {
    const b = actionBtn({
      id: `ext25-r2-btn-${opt.key}`,
      name: `第 2 轮选项 ${opt.letter} 按钮`,
      label: '选这个',
      x: 1410,
      y: 27,
      width: 190,
      height: 52,
      icon: 'send',
      iconPosition: 'left',
      tone: 'navy',
      fontSize: 20,
    });
    b.style.paddingX = 16;
    addPressFeedback(b);
    r2Btns.push(b);
    r2Rows.push(
      group(
        [
          shape('roundRect', {
            id: `ext25-r2-row-${opt.key}-bg`,
            name: `第 2 轮选项 ${opt.letter} 底板`,
            x: 0,
            y: 0,
            width: 1624,
            height: 106,
            radius: 16,
            fill: { type: 'solid', color: '#F8FAFC' },
            stroke: { color: C.rule, width: 2 },
          }),
          shape('roundRect', {
            id: `ext25-r2-row-${opt.key}-badge`,
            name: `第 2 轮选项 ${opt.letter} 编号底板`,
            x: 18,
            y: 26,
            width: 54,
            height: 54,
            radius: 14,
            fill: { type: 'solid', color: C.navy },
          }),
          t({
            id: `ext25-r2-row-${opt.key}-letter`,
            name: `第 2 轮选项 ${opt.letter} 字母`,
            x: 18,
            y: 26,
            width: 54,
            height: 54,
            text: opt.letter,
            style: { fontSize: 26, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
          }),
          t({
            id: `ext25-r2-row-${opt.key}-text`,
            name: `第 2 轮选项 ${opt.letter} 文案`,
            x: 92,
            y: 10,
            width: 1250,
            height: 86,
            text: opt.text,
            style: { fontSize: 21, fontWeight: 600, color: C.ink, valign: 'middle', wrap: true, lineHeight: 1.4 },
          }),
          b,
        ],
        { id: `ext25-r2-opt-${opt.key}`, name: `第 2 轮选项 ${opt.letter}`, x: 28, y: 230 + i * 118, width: 1624, height: 106 },
      ),
    );
  });

  const r2Panel = group(
    [
      shape('roundRect', {
        id: 'ext25-r2-bg',
        name: '第 2 轮情景卡底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      shape('roundRect', {
        id: 'ext25-r2-badge',
        name: '第 2 轮徽章底板',
        x: 28,
        y: 26,
        width: 120,
        height: 44,
        radius: 22,
        fill: { type: 'solid', color: C.navy },
      }),
      t({
        id: 'ext25-r2-badge-text',
        name: '第 2 轮徽章文字',
        x: 28,
        y: 26,
        width: 120,
        height: 44,
        text: '第 2 轮',
        style: { fontSize: 20, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r2-prev',
        name: '上一轮回顾（动态文本）',
        x: 168,
        y: 26,
        width: 1450,
        height: 44,
        text: "上一轮回顾：{{if(sop_risk_path == 'a', 'A · 最佳回应（+2 分）', if(sop_risk_path == 'b', 'B · 基本合格（+1 分）', 'C · 踩雷（+0 分）'))}}",
        style: { fontSize: 20, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r2-title',
        name: '第 2 轮情景标题',
        x: 28,
        y: 86,
        width: 1624,
        height: 48,
        text: '情景二：上线切换当晚，客户临时要求加一项报表',
        style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r2-body',
        name: '第 2 轮情景描述',
        x: 28,
        y: 142,
        width: 1624,
        height: 70,
        text: '上线切换前 2 小时，客户方负责人说：「顺便把新报表也做了上线吧。」上线窗口只有今晚，你怎么处理？',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: true, lineHeight: 1.45 },
      }),
      ...r2Rows,
    ],
    { id: 'ext25-r2', name: '风险情景第 2 轮面板（初始隐藏）', x: 120, y: 236, width: 1680, height: 620, visible: false },
  );

  const resetBtn = actionBtn({
    id: 'ext25-reset',
    name: '风险决策重新挑战按钮',
    label: '再来一次',
    x: 690,
    y: 452,
    width: 300,
    height: 56,
    icon: 'refresh',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 22,
  });
  interact(resetBtn, 'click', [
    act.setVar('sop_risk_round', '1'),
    act.setVar('sop_risk_score', '0'),
    act.setVar('sop_risk_path', ''),
    act.hide('ext25-good', 'fade'),
    act.hide('ext25-mid', 'fade'),
    act.hide('ext25-low', 'fade'),
    act.stopAudio(),
    act.resetPage(),
  ]);
  addPressFeedback(resetBtn);

  const r3Panel = group(
    [
      shape('roundRect', {
        id: 'ext25-r3-bg',
        name: '结果面板底板',
        x: 0,
        y: 0,
        width: 1680,
        height: 620,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext25-r3-icon',
        name: '结果面板奖杯图标',
        x: 790,
        y: 28,
        width: 100,
        height: 100,
        icon: 'trophy',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 24,
      }),
      t({
        id: 'ext25-r3-title',
        name: '结果面板标题',
        x: 28,
        y: 140,
        width: 1624,
        height: 48,
        text: '两轮结束：你的风险决策得分',
        style: { fontSize: 34, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext25-r3-score',
        name: '风险决策得分（动态文本）',
        x: 28,
        y: 190,
        width: 1624,
        height: 100,
        text: '{{sop_risk_score}} / 4 分',
        style: { fontSize: 84, fontWeight: 900, color: C.orangeDark, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.1 },
      }),
      t({
        id: 'ext25-r3-desc',
        name: '风险决策评分说明',
        x: 28,
        y: 300,
        width: 1624,
        height: 40,
        text: '满分 4 分：两轮都选最佳回应得 4 分；2–3 分合格；0–1 分待加强。',
        style: { fontSize: 20, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      resetBtn,
      t({
        id: 'ext25-r3-note',
        name: '风险决策要点提示',
        x: 28,
        y: 520,
        width: 1624,
        height: 50,
        text: '要点：先确认书面范围、再给时间承诺与选项，所有口头沟通都落到书面确认。',
        style: { fontSize: 18, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext25-r3', name: '风险情景决策结果面板（初始隐藏）', x: 120, y: 236, width: 1680, height: 620, visible: false },
  );

  const goodBanner = extBanner('ext25-good', 360, 590, 1200, 78, '优秀！两轮都做出了最佳回应，风险决策满分。', { icon: 'check', fontSize: 23 });
  const midBanner = extBanner('ext25-mid', 360, 590, 1200, 78, '合格：大部分回应稳妥，个别环节还可以更严谨。', {
    bg: '#FFFBEB',
    stroke: '#FBBF24',
    color: '#B45309',
    icon: 'info',
    fontSize: 22,
  });
  const lowBanner = extBanner('ext25-low', 360, 590, 1200, 78, '待加强：回看两轮最佳回应，点「再来一次」重新挑战。', {
    bg: C.redSoft,
    stroke: '#F87171',
    color: C.redDark,
    icon: 'warning',
    fontSize: 22,
  });

  interact(r1Btns[0], 'click', [
    act.setVar('sop_risk_path', 'a'),
    act.addVar('sop_risk_score', '2'),
    act.setVar('sop_risk_round', '2'),
    act.hide('ext25-r1', 'fade'),
    act.show('ext25-r2', 'rise'),
    act.audio('sop-chime', false),
  ]);
  interact(r1Btns[1], 'click', [
    act.setVar('sop_risk_path', 'b'),
    act.addVar('sop_risk_score', '1'),
    act.setVar('sop_risk_round', '2'),
    act.hide('ext25-r1', 'fade'),
    act.show('ext25-r2', 'rise'),
    act.audio('sop-chime', false),
  ]);
  interact(r1Btns[2], 'click', [
    act.setVar('sop_risk_path', 'c'),
    act.addVar('sop_risk_score', '0'),
    act.setVar('sop_risk_round', '2'),
    act.hide('ext25-r1', 'fade'),
    act.show('ext25-r2', 'rise'),
    act.audio('sop-alert', false),
  ]);

  const round2Actions = (scoreDelta: string) => [
    act.addVar('sop_risk_score', scoreDelta),
    act.setVar('sop_risk_round', '3'),
    act.hide('ext25-r2', 'fade'),
    act.show('ext25-r3', 'rise'),
    act.branch(
      when('sop_risk_score', 'gte', '4'),
      [act.show('ext25-good', 'pop'), act.show('ext25-confetti', 'none'), act.audio('sop-success', false)],
      [
        act.branch(
          when('sop_risk_score', 'gte', '2'),
          [act.show('ext25-mid', 'rise')],
          [act.show('ext25-low', 'rise')],
        ),
      ],
    ),
  ];
  interact(r2Btns[0], 'click', round2Actions('2'));
  interact(r2Btns[1], 'click', round2Actions('1'));
  interact(r2Btns[2], 'click', round2Actions('0'));

  const hs = hotspot({
    id: 'ext25-hs',
    name: '热点 · 决策口诀',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '决策口诀',
    tip: '风险决策三问：有没有书面？时间承诺是什么？下一步谁来做？先确认边界，再给选项。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext25', '两轮情景各选一个回应 · 每轮最佳 +2 分 · 两轮 ≥ 4 分通关');
  add(p, grid, confetti, kick, title, num, status, lead, r1Panel, r2Panel, r3Panel, goodBanner, midBanner, lowBanner, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(status, 'fadeIn');
  animate(lead, 'fadeIn');
  animate(r1Panel, 'riseIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是两轮风险情景决策。第 1 轮情景：验收前 3 天，客户想「先签字、后补活」。三个选项中 A 是最佳回应——说明验收范围与未完成项，把遗留问题写成书面清单并约定复验时间，得 2 分；B 虽有会议纪要但只是口头约定，得 1 分；C 直接同意先签验收单，得 0 分。选完任意一项后进入第 2 轮，顶部会回顾上一轮选择。第 2 轮情景：上线切换当晚客户临时要求加报表。A 是按已确认清单先完成切换、新报表走变更流程，得 2 分；B 只记入清单但没有时间约定，得 1 分；C 暂停上线连夜手工做，得 0 分。两轮结束后显示总分：4 分为优秀（彩带 + 成功音），2–3 分合格，0–1 分待加强；右上角动态文本随时显示进度与当前得分。',
    goal: '在验收与上线两个高压情景中，做出守住范围、书面确认、给出选项的风险决策，并用得分回顾自己的选择质量。',
    points: [
      '第 1 轮最佳回应 A：把未完成项写成书面遗留问题清单，明确复验时间，再签验收单（+2 分）。',
      '第 2 轮最佳回应 A：先按已确认清单完成切换，新报表走变更流程排入下一迭代（+2 分）。',
      '踩雷做法：口头承诺（先签后补、记录但不约定时间）与临时打乱上线计划，都会把风险留给自己。',
      '评分规则：每轮最佳 +2、基本合格 +1、踩雷 +0；两轮 ≥ 4 分优秀，2–3 分合格，0–1 分待加强。',
    ],
    question: '第 1 轮选 B「先签验收单 + 会议纪要 + 口头约定下周补齐」，为什么只得 1 分？少做了什么？',
    answer: '缺少书面确认的遗留问题清单与复验约定：会议纪要只有记录没有客户确认，口头约定难以追溯。应把未完成项列为书面遗留问题，写清补齐时间与复验方式。',
    operation: '在第 1 轮面板中点击一个「选这个」按钮进入第 2 轮；观察上一轮回顾与右上角进度得分；完成第 2 轮后查看总分与结果横幅；点击「再来一次」重置；点击「决策口诀」热点。',
    transition: '决策过关，下一关把交付文档和责任人配对记牢。',
    board: '风险决策三问：有没有书面？时间承诺是什么？下一步谁来做？',
  });
  return p;
}

// ---------------------------------------------------------------- 26 角色职责记忆配对
function buildExt26MemoryPage(): Page {
  const p = page(
    'sop-ext26',
    '角色职责记忆配对',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext26-grid', false);
  const kick = kicker('ext26-kicker', '综合闯关 · 记忆配对');
  const title = pageTitle('ext26-title', '记忆配对：每份文档谁负责', 1300);
  const num = pageNum('ext26-num', '26 / 30');
  const lead = t({
    id: 'ext26-lead',
    name: '记忆配对导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '把左侧四份交付文档与右侧责任分工连线配对；先凭记忆作答，再翻看右侧「记忆卡」复盘。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const memMatch = matching({
    id: 'ext26-match',
    name: '交付文档与责任人连线配对',
    x: 120,
    y: 236,
    width: 1000,
    height: 580,
    prompt: '把左侧交付文档与右侧责任分工连线配对',
    leftTitle: '交付文档',
    rightTitle: '责任分工',
    pairs: [
      { id: 'ext26-pair-1', left: '项目章程', right: '项目经理起草，销售与客户确认' },
      { id: 'ext26-pair-2', left: '实施方案', right: '解决方案架构师主笔评审' },
      { id: 'ext26-pair-3', left: '项目周报', right: '项目经理汇总，按周发给干系人' },
      { id: 'ext26-pair-4', left: '验收确认单', right: '客户方负责人签字确认' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'sop_mem_match',
    explanation: '项目章程由项目经理起草、销售与客户确认；实施方案由解决方案架构师主笔评审；项目周报由项目经理按周汇总发出；验收确认单由客户方负责人签字确认。',
    correctText: '交付连线全对！文档与责任人都记住了。',
    wrongText: '有文档配错了，想想每份文档是谁起草、谁签署。',
    style: {
      promptColor: C.ink,
      textColor: '#1E293B',
      cardBg: C.card,
      cardBorder: C.rule,
      activeColor: C.orangeSoft,
      correctColor: '#15803D',
      wrongColor: C.red,
      accent: C.orange,
      fontSize: 20,
      radius: 14,
    },
    shadow: cardShadow,
  });

  const memoryCard = group(
    [
      shape('roundRect', {
        id: 'ext26-memo-bg',
        name: '记忆卡底板',
        x: 0,
        y: 0,
        width: 640,
        height: 280,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext26-memo-icon',
        name: '记忆卡图标',
        x: 24,
        y: 20,
        width: 48,
        height: 48,
        icon: 'book',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'ext26-memo-title',
        name: '记忆卡标题',
        x: 86,
        y: 22,
        width: 520,
        height: 44,
        text: '四份文档，四个角色',
        style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext26-memo-t1',
        name: '记忆卡要点一',
        x: 28,
        y: 90,
        width: 584,
        height: 42,
        text: '① 项目经理：章程起草、周报汇总、进度统筹。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext26-memo-t2',
        name: '记忆卡要点二',
        x: 28,
        y: 140,
        width: 584,
        height: 42,
        text: '② 解决方案架构师：实施方案与验收标准主笔。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext26-memo-t3',
        name: '记忆卡要点三',
        x: 28,
        y: 190,
        width: 584,
        height: 42,
        text: '③ 客户方负责人：验收确认单签字确认。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext26-memo', name: '文档责任人记忆卡', x: 1160, y: 236, width: 640, height: 280 },
  );

  const memoryFlip = flip({
    id: 'ext26-flip',
    name: '记混了怎么办翻转卡',
    x: 1160,
    y: 540,
    width: 640,
    height: 284,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看记忆口诀',
    front: {
      title: '记混了怎么办？',
      body: '把「文档—角色」绑成一句话：谁起草、谁主笔、谁发送、谁签字。点击翻面看记忆口诀。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '文档记忆口诀',
      body: '章程经理起，方案架构写；\n周报经理发，验收客户签；\n归档移交后，客户成功接。',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const hs = hotspot({
    id: 'ext26-hs',
    name: '热点 · 记忆口诀',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '记忆口诀',
    tip: '先记「谁签字」再记「谁起草」：验收确认单要客户方负责人签字，章程要三方确认，实施方案由架构师主笔。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext26', '点击左侧文档再点右侧责任分工完成配对 · 翻面看文档记忆口诀');
  add(p, grid, kick, title, num, lead, memMatch, memoryCard, memoryFlip, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(memMatch, 'slideInLeft');
  animate(memoryCard, 'slideInRight');
  animate(memoryFlip, 'zoomIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是角色职责记忆配对。左侧四份交付文档：项目章程、实施方案、项目周报、验收确认单；右侧四句责任分工打乱了顺序。正确配对是：项目章程—项目经理起草，销售与客户确认；实施方案—解决方案架构师主笔评审；项目周报—项目经理汇总，按周发给干系人；验收确认单—客户方负责人签字确认。请学员先凭记忆点击配对，系统会即时判定，全部正确后出现成功提示。右上「四份文档，四个角色」卡和右下翻转卡都给出记忆口诀：章程经理起，方案架构写；周报经理发，验收客户签；归档移交后，客户成功接。',
    goal: '准确记住四份核心交付文档的起草人、主笔人与签字人，理解「谁产出、谁确认」的职责边界。',
    points: [
      '项目章程：项目经理起草，销售与客户确认（三方约定）。',
      '实施方案：解决方案架构师主笔评审，明确范围与验收标准。',
      '项目周报：项目经理汇总，按周发给干系人，含风险与求助。',
      '验收确认单：客户方负责人签字确认，是交付闭环的最后一张纸。',
    ],
    question: '为什么验收确认单必须由客户方负责人签字，而不是项目经理代签？',
    answer: '验收确认单是客户对交付成果的正式确认，签字代表客户方接受交付范围、UAT 结论与遗留问题安排；项目经理代签无法约束客户，也无法作为交付闭环与后续回款依据。',
    operation: '点击左侧文档、再点击右侧责任分工完成配对并查看对错反馈；全部配对后看成功提示；点击右下翻转卡翻面看记忆口诀；点击右侧「记忆口诀」热点。',
    transition: '文档与责任人都记牢了，下一关给自己上点压力：90 秒验收冲刺。',
    board: '口诀：章程经理起，方案架构写；周报经理发，验收客户签。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 验收冲刺计时挑战
function buildExt27SprintPage(): Page {
  const p = page(
    'sop-ext27',
    '验收冲刺计时挑战',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext27-grid', false);
  const kick = kicker('ext27-kicker', '综合闯关 · 验收冲刺');
  const title = pageTitle('ext27-title', '验收冲刺：90 秒快问快答', 1300);
  const num = pageNum('ext27-num', '27 / 30');
  const lead = t({
    id: 'ext27-lead',
    name: '冲刺导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '先给自己加上 90 秒倒计时：开始计时后完成右侧选择题，再对照左下「验收前四件事」自查，看看能不能限时过关。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const timerBg = extPanel('ext27-timer-bg', 120, 236, 520, 300);
  const timerTitle = t({
    id: 'ext27-timer-title',
    name: '倒计时卡片标题',
    x: 144,
    y: 250,
    width: 440,
    height: 40,
    text: '冲刺倒计时 90 秒',
    style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
  const sprintTimer = timer({
    id: 'ext27-timer',
    name: '验收冲刺 90 秒倒计时',
    x: 144,
    y: 300,
    width: 472,
    height: 160,
    mode: 'countdown',
    duration: 90,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请停下核对答案',
    style: { color: C.ink, bg: '#F8FAFC', borderColor: '#CBD5E1', accent: C.orange, fontSize: 44, radius: 18 },
    shadow: { enabled: false, color: C.navy, blur: 0, offsetX: 0, offsetY: 0, opacity: 0 },
  });
  const timerHint = t({
    id: 'ext27-timer-hint',
    name: '计时器操作提示',
    x: 144,
    y: 476,
    width: 472,
    height: 44,
    text: '点击计时器按钮开始 / 暂停；到点后请停下，对照下方四件事自查。',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.35 },
  });

  const checklistCard = group(
    [
      shape('roundRect', {
        id: 'ext27-check-bg',
        name: '验收四件事底板',
        x: 0,
        y: 0,
        width: 520,
        height: 300,
        radius: 22,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext27-check-icon',
        name: '验收四件事图标',
        x: 24,
        y: 20,
        width: 46,
        height: 46,
        icon: 'check',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 12,
      }),
      t({
        id: 'ext27-check-title',
        name: '验收四件事标题',
        x: 84,
        y: 22,
        width: 420,
        height: 42,
        text: '验收前四件事',
        style: { fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext27-check-t1',
        name: '验收前要点一',
        x: 24,
        y: 84,
        width: 472,
        height: 40,
        text: '① 交付物齐套，按清单逐项打勾。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext27-check-t2',
        name: '验收前要点二',
        x: 24,
        y: 130,
        width: 472,
        height: 40,
        text: '② UAT 用例通过率达到约定标准。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext27-check-t3',
        name: '验收前要点三',
        x: 24,
        y: 176,
        width: 472,
        height: 40,
        text: '③ 遗留问题闭环或客户书面确认。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext27-check-t4',
        name: '验收前要点四',
        x: 24,
        y: 222,
        width: 472,
        height: 40,
        text: '④ 验收确认单签字盖章并归档。',
        style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext27-check', name: '验收前四件事清单卡', x: 120, y: 560, width: 520, height: 300 },
  );

  const sprintQuiz = quiz({
    id: 'ext27-quiz',
    name: '验收冲刺快问快答',
    x: 700,
    y: 232,
    width: 1100,
    height: 560,
    prefix: '验收冲刺 · 限时 1 题',
    question: '客户验收前，下面哪一项是必须满足的硬条件？',
    options: [
      { id: 'ext27-opt-1', text: 'UAT 用例通过率达到约定标准，且遗留问题已闭环或客户书面确认。', correct: true },
      { id: 'ext27-opt-2', text: '项目团队口头确认已完成全部开发。', correct: false },
      { id: 'ext27-opt-3', text: '只要把交付物发出去，客户就会自动签收。', correct: false },
      { id: 'ext27-opt-4', text: '缺陷必须全部为零，否则不能申请验收。', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sop_sprint_quiz',
    explanation: '验收硬条件：UAT 用例通过率达到约定标准、遗留问题闭环或客户书面确认、交付物与培训记录齐套、验收确认单签字盖章。口头确认不算；交付物发出不等于签收；「零缺陷」并非统一要求，约定标准内的遗留问题可书面确认后放行。',
    correctText: '回答正确！验收看的是硬条件，不是口头确认。',
    wrongText: '再想想：验收需要可验证的通过标准与书面的遗留问题确认。',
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
      fontSize: 21,
      questionSize: 30,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const sprintStatus = t({
    id: 'ext27-status',
    name: '冲刺作答状态（动态文本）',
    x: 700,
    y: 806,
    width: 1080,
    height: 36,
    text: '作答结果：{{sop_sprint_quiz|待作答}} · 计时结束后请对照左下「验收前四件事」复盘',
    style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const hs = hotspot({
    id: 'ext27-hs',
    name: '热点 · 冲刺提示',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '冲刺提示',
    tip: '限时题先排除明显错误项：口头确认、自动签收、绝对化表述（「必须全部为零」）通常都是干扰项。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext27', '点计时器上的开始按钮跑 90 秒 · 完成右侧选择题 · 对照左下四件事自查');
  add(p, grid, kick, title, num, lead, timerBg, timerTitle, sprintTimer, timerHint, checklistCard, sprintQuiz, sprintStatus, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(timerBg, 'riseIn');
  animate(sprintTimer, 'zoomIn');
  animate(checklistCard, 'slideInLeft');
  animate(sprintQuiz, 'slideInRight');
  animate(sprintStatus, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一关是验收冲刺。左侧是 90 秒倒计时计时器，点计时器上的开始按钮开始计时，时间到会显示「时间到！请停下核对答案」。在计时压力下完成右侧选择题：「客户验收前，下面哪一项是必须满足的硬条件？」正确选项是 A——UAT 用例通过率达到约定标准，且遗留问题已闭环或客户书面确认。B 口头确认不算；C 发出交付物不等于客户签收；D 把「零缺陷」当成硬条件也不对，约定标准内的遗留问题可以书面确认后放行。做完题后对照左下「验收前四件事」自查：交付物齐套、UAT 通过率达标、遗留问题闭环或书面确认、验收确认单签字盖章归档。右上角「作答结果」会显示答题状态。',
    goal: '在规定时间压力下判断验收硬条件，并说出验收前必须完成四件事。',
    points: [
      '计时器可开始 / 暂停 / 重置，倒计时 90 秒；时间到提示停下核对答案。',
      '正确选项 A：UAT 用例通过率达到约定标准，且遗留问题已闭环或客户书面确认。',
      '干扰项识别：口头确认、发出即签收、零缺陷绝对化表述都不成立。',
      '验收前四件事：交付物齐套、UAT 通过率达标、遗留问题闭环或书面确认、验收确认单签字盖章归档。',
    ],
    question: '如果 UAT 用例通过率已达标，但仍有 2 条低优先级缺陷，能否申请验收？',
    answer: '可以，只要 2 条缺陷已列入遗留问题清单、评估了影响并在客户书面确认后约定修复时间，就符合验收条件；关键是把遗留问题闭环或书面确认，而不是简单说「通过率够了」。',
    operation: '点击计时器开始 90 秒倒计时；在右侧选择题作答并查看解析；对照左下「验收前四件事」逐条自查；点击「冲刺提示」热点；点击计时器暂停或重置。',
    transition: '冲刺过关，下一页用一笔真实的交付账检验你的商业判断。',
    board: '验收硬条件：UAT 达标 + 遗留问题闭环或书面确认 + 交付物齐套 + 验收单签字。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 交付数字填空
function buildExt28CalcPage(): Page {
  const p = page(
    'sop-ext28',
    '交付算账填空',
    { type: 'gradient', color: '#F3F7FC', color2: '#E3ECF7', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext28-grid', false);
  const kick = kicker('ext28-kicker', '综合闯关 · 交付算账');
  const title = pageTitle('ext28-title', '交付算账：算清变更与延期成本', 1300);
  const num = pageNum('ext28-num', '28 / 30');
  const lead = t({
    id: 'ext28-lead',
    name: '算账导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '案例：合同金额 100 万元，客户新增需求经评估为 8 人天、内部成本 1500 元/人天；若延期 4 天，合同约定每日违约金为合同金额的 0.5%。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const calcTable = table({
    id: 'ext28-table',
    name: '交付算账案例数据表',
    x: 120,
    y: 232,
    width: 760,
    height: 240,
    columns: ['项目', '数值', '说明'],
    rows: [
      ['合同金额', '100 万元', '含税总收入（示例）'],
      ['新增工作量', '8 人天', '变更评估结论'],
      ['人均成本', '1500 元/人天', '内部核算单价'],
      ['延期违约金', '每日 0.5%', '按合同金额计算'],
    ],
    columnWeights: [1.1, 1.1, 1.6],
    style: {
      headerBg: C.navy,
      headerColor: C.onDark,
      rowBg: C.card,
      altRowBg: '#F8FAFC',
      borderColor: C.rule,
      borderWidth: 1,
      textColor: C.ink,
      fontSize: 17,
      headerFontSize: 18,
      paddingX: 16,
      rowHeight: 42,
      headerHeight: 44,
      radius: 16,
      align: 'left',
    },
    shadow: cardShadow,
  });

  const calcFlip = flip({
    id: 'ext28-flip',
    name: '接变更前先算账翻转卡',
    x: 120,
    y: 492,
    width: 760,
    height: 260,
    radius: 22,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻面看接变更前先算的三笔账',
    front: {
      title: '接这个变更，到底划不划算？',
      body: '新增需求不只是「多做一点」：它有人力成本，也可能挤占工期带来违约金。点击翻面看三笔账。',
      background: C.card,
      color: C.ink,
      accent: C.orange,
    },
    back: {
      title: '接变更前先算三笔账',
      body: '① 成本：新增人天 × 人均成本\n② 风险：会不会影响里程碑与交付日期\n③ 收益：补签变更单后的费用与客户关系',
      background: C.navy,
      color: C.onDark,
      accent: C.orangeLight,
    },
    shadow: cardShadow,
  });

  const calcNote = t({
    id: 'ext28-note',
    name: '算账口径说明',
    x: 120,
    y: 766,
    width: 760,
    height: 60,
    text: '口径：变更成本 = 新增人天 × 人均成本；延期违约金 = 合同金额 × 每日比例 × 延期天数。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'top', wrap: true, lineHeight: 1.4 },
  });

  const calcBlank = fillBlank({
    id: 'ext28-blank',
    name: '交付算账填空题',
    x: 920,
    y: 232,
    width: 880,
    height: 560,
    prefix: '交付算账 · 第 1 题',
    question: '新增 8 人天 × 1500 元/人天 = ______ 元；延期 4 天 × 合同金额 100 万元 × 0.5% = ______ 元；两项合计 ______ 元。',
    blanks: [
      { id: 'ext28-blank-1', label: '变更成本（元）', placeholder: '如 12000', answers: ['12000', '12,000'], width: 170 },
      { id: 'ext28-blank-2', label: '延期违约金（元）', placeholder: '如 20000', answers: ['20000', '20,000'], width: 170 },
      { id: 'ext28-blank-3', label: '两项合计（元）', placeholder: '如 32000', answers: ['32000', '32,000'], width: 170 },
    ],
    explanation: '变更成本：8 × 1500 = 12000 元；延期违约金：1,000,000 × 0.5% × 4 = 20000 元；两项合计：12000 + 20000 = 32000 元。',
    correctText: '三空全对！交付账算得很清楚。',
    wrongText: '还有空没填对，注意先算单价再乘天数。',
    variableName: 'sop_calc_blank',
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
      fontSize: 20,
      questionSize: 23,
      radius: 20,
    },
    shadow: cardShadow,
  });

  const calcStatus = t({
    id: 'ext28-status',
    name: '算账作答状态（动态文本）',
    x: 920,
    y: 806,
    width: 640,
    height: 36,
    text: '作答结果：{{sop_calc_blank|待作答}}',
    style: { fontSize: 19, fontWeight: 700, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const hs = hotspot({
    id: 'ext28-hs',
    name: '热点 · 违约金口径',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '违约金口径',
    tip: '违约金 = 合同金额 × 每日比例 × 延期天数。先算 100 万 × 0.5% = 5000 元/天，再乘以 4 天；变更成本 = 8 人天 × 1500 元。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 300,
  });

  const nav = navNodes('ext28', '按左侧数据表算三空：变更成本 → 延期违约金 → 两项合计');
  add(p, grid, kick, title, num, lead, calcTable, calcFlip, calcNote, calcBlank, calcStatus, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(calcTable, 'slideInLeft');
  animate(calcFlip, 'zoomIn');
  animate(calcBlank, 'slideInRight');
  animate(calcStatus, 'fadeIn');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这一页算一笔交付账。左侧数据表给了四个数：合同金额 100 万元、新增工作量 8 人天、人均成本 1500 元/人天、延期违约金每日 0.5%。请学员填右侧三个空：变更成本 = 8 × 1500 = 12000 元；延期 4 天 × 100 万元 × 0.5% = 20000 元（每天 5000 元，4 天 20000 元）；两项合计 12000 + 20000 = 32000 元。填完提交即可自动判题，全对时显示成功文案，答错可重试。左下翻转卡提醒接变更前先算三笔账：成本、里程碑风险与收益。算清这笔账，才能有理有据地和客户谈变更费用，也才能说服自己该不该接。',
    goal: '能按示例口径计算需求变更成本与延期违约金，并理解接变更前「成本—风险—收益」三笔账的核算思路。',
    points: [
      '变更成本 = 新增人天 × 人均成本 = 8 × 1500 = 12000 元。',
      '延期违约金 = 合同金额 × 每日比例 × 延期天数 = 1,000,000 × 0.5% × 4 = 20000 元。',
      '两项合计 = 12000 + 20000 = 32000 元。',
      '接变更前先算三笔账：成本（人天与费用）、风险（是否影响里程碑）、收益（补签变更单后的费用与客户关系）。',
    ],
    question: '如果客户拒绝补签变更单，这 12000 元变更成本与 20000 元延期违约金风险应该由谁承担？',
    answer: '若未走书面变更流程，成本与违约金风险通常由交付方承担；因此应在接收需求时就说明影响、提供变更单与两个可选方案，让客户书面确认后再投入。',
    operation: '阅读左侧数据表与口径说明；在右侧填空框填入变更成本、延期违约金与合计并提交；观察作答状态与解析；点击左下翻转卡看三笔账；点击「违约金口径」热点。',
    transition: '账算清了，最后一站领取你的结业证明——下一关是结业认证。',
    board: '变更 12000 元 + 违约金 20000 元 = 32000 元。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 结业认证
function buildExt29CertPage(): Page {
  const p = page(
    'sop-ext29',
    '结业认证',
    { type: 'gradient', color: C.bg, color2: '#EAF0F8', angle: 160 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );
  const grid = gridOverlay('ext29-grid', false);
  const confetti = effect({
    id: 'ext29-confetti',
    name: '结业认证彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [C.orange, C.blue, '#10B981', '#FBBF24', '#60A5FA'],
    count: 60,
    speed: 1,
    size: 1.05,
    loop: false,
    autoPlay: false,
  });
  confetti.visible = false;

  const kick = kicker('ext29-kicker', '综合闯关 · 结业认证');
  const title = pageTitle('ext29-title', '结业认证：交付官最后一关', 1300);
  const num = pageNum('ext29-num', '29 / 30');
  const lead = t({
    id: 'ext29-lead',
    name: '结业认证导语',
    x: 122,
    y: 186,
    width: 1520,
    height: 30,
    text: '完成最后一题，再点「领取结业徽章」：如果下面四个判断你都能说清，就离「交付官」只差最后一步了。',
    style: { fontSize: 19, fontWeight: 400, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const certQuiz = quiz({
    id: 'ext29-quiz',
    name: '结业认证综合选择题',
    x: 120,
    y: 232,
    width: 900,
    height: 560,
    prefix: '结业认证 · 第 1 题',
    question: '下面哪一种做法最符合本课的项目交付 SOP？',
    options: [
      {
        id: 'ext29-opt-1',
        text: '先签合同与章程、冻结里程碑与验收标准，过程中按周汇报风险，验收后复盘移交。',
        correct: true,
      },
      { id: 'ext29-opt-2', text: '先把功能做完，验收标准等客户验收时再谈。', correct: false },
      { id: 'ext29-opt-3', text: '客户口头提出的新增需求直接插单，先做再补流程。', correct: false },
      { id: 'ext29-opt-4', text: '验收单签署后不需要复盘，直接结项即可。', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'sop_final_ext_quiz',
    explanation: '正确选项为 A：交付从签约交底与章程开始，先冻结里程碑与验收标准，过程中按周汇报进展与风险，验收后做复盘并把资料移交给客户成功。B 把验收标准后置、C 口头插单、D 跳过复盘，都违背 SOP。',
    correctText: '回答正确！七步流程、商业沟通与复盘闭环都在这一句里。',
    wrongText: '再想想：这个选项要么把标准后置，要么跳过了变更与复盘环节。',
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

  const claimBtn = actionBtn({
    id: 'ext29-claim',
    name: '领取结业徽章按钮',
    label: '领取结业徽章',
    x: 44,
    y: 460,
    width: 330,
    height: 60,
    icon: 'trophy',
    iconPosition: 'left',
    tone: 'orange',
    fontSize: 22,
  });
  interact(claimBtn, 'click', [
    act.setVar('sop_final_ext_ack', 'yes'),
    act.show('ext29-medal', 'pop'),
    act.show('ext29-confetti', 'none'),
    act.audio('sop-success', false),
  ]);
  addPressFeedback(claimBtn);

  const coverBtn = actionBtn({
    id: 'ext29-cover',
    name: '结业回到封面按钮',
    label: '回到封面',
    x: 394,
    y: 460,
    width: 240,
    height: 60,
    icon: 'home',
    iconPosition: 'left',
    tone: 'ghost',
    fontSize: 20,
  });
  interact(coverBtn, 'click', [act.goto('sop-cover')]);
  addPressFeedback(coverBtn);

  const medal = group(
    [
      shape('roundRect', {
        id: 'ext29-medal-bg',
        name: '交付官徽章底板',
        x: 0,
        y: 0,
        width: 632,
        height: 78,
        radius: 18,
        fill: { type: 'solid', color: C.navy },
      }),
      icon({
        id: 'ext29-medal-icon',
        name: '交付官徽章图标',
        x: 18,
        y: 19,
        width: 40,
        height: 40,
        icon: 'trophy',
        color: C.orangeLight,
        strokeWidth: 2.4,
      }),
      t({
        id: 'ext29-medal-text',
        name: '交付官徽章文字',
        x: 72,
        y: 10,
        width: 540,
        height: 58,
        text: '认证通过 · 交付官徽章已点亮',
        style: { fontSize: 25, fontWeight: 800, color: C.onDark, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { id: 'ext29-medal', name: '交付官徽章（初始隐藏）', x: 44, y: 360, width: 632, height: 78, visible: false },
  );

  const certCard = group(
    [
      shape('roundRect', {
        id: 'ext29-card-bg',
        name: '结业认证卡底板',
        x: 0,
        y: 0,
        width: 720,
        height: 560,
        radius: 24,
        fill: { type: 'solid', color: C.card },
        stroke: { color: C.rule, width: 2 },
        shadow: cardShadow,
      }),
      icon({
        id: 'ext29-card-icon',
        name: '结业认证卡图标',
        x: 40,
        y: 32,
        width: 72,
        height: 72,
        icon: 'graduationCap',
        color: C.orangeDark,
        strokeWidth: 2.2,
        background: { type: 'solid', color: C.orangeSoft },
        radius: 18,
      }),
      t({
        id: 'ext29-card-title',
        name: '结业认证卡标题',
        x: 132,
        y: 34,
        width: 540,
        height: 46,
        text: '交付官结业认证',
        style: { fontSize: 32, fontWeight: 800, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.25 },
      }),
      t({
        id: 'ext29-card-sub',
        name: '结业认证卡副标题',
        x: 132,
        y: 82,
        width: 540,
        height: 32,
        text: '七步流程 · 商业沟通 · 综合闯关，全部走完即可点亮徽章',
        style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext29-card-l1',
        name: '结业条件一',
        x: 44,
        y: 136,
        width: 632,
        height: 40,
        text: '✓ 能说出七步交付流程与三阶段划分',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext29-card-l2',
        name: '结业条件二',
        x: 44,
        y: 182,
        width: 632,
        height: 40,
        text: '✓ 闯过交付实战与商业沟通的关卡',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext29-card-l3',
        name: '结业条件三',
        x: 44,
        y: 228,
        width: 632,
        height: 40,
        text: '✓ 完成综合闯关与结业认证题',
        style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        id: 'ext29-card-status',
        name: '结业认证状态（动态文本）',
        x: 44,
        y: 292,
        width: 632,
        height: 44,
        text: "答题：{{sop_final_ext_quiz|待作答}} · 徽章：{{if(sop_final_ext_ack == 'yes', '已点亮', '待领取')}}",
        style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      medal,
      claimBtn,
      coverBtn,
    ],
    { id: 'ext29-card', name: '交付官结业认证卡', x: 1060, y: 232, width: 720, height: 560 },
  );

  const hs = hotspot({
    id: 'ext29-hs',
    name: '热点 · 结业提示',
    x: 1808,
    y: 250,
    width: 48,
    height: 48,
    label: '结业提示',
    tip: '最后一页还有第 30 页「常见问题与通关演练」：四关终考 + 分层行动计划；结业标准是能说清流程、会沟通、能判断。',
    color: C.orange,
    labelColor: C.navy,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 320,
  });

  const nav = navNodes('ext29', '完成左侧结业题 · 点击「领取结业徽章」点亮徽章 · 下一页进入第 30 页通关演练');
  add(p, grid, confetti, kick, title, num, lead, certQuiz, certCard, hs, ...nav);

  animate(kick, 'fadeIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(title, 'riseIn');
  animate(certQuiz, 'slideInLeft');
  animate(certCard, 'slideInRight');
  animate(hs, 'fadeIn');

  richNotes(p, {
    minutes: 2,
    script:
      '这是第 29 页结业认证。左侧结业题问「哪一种做法最符合本课的项目交付 SOP」，正确选项是 A：先签合同与章程、冻结里程碑与验收标准，过程中按周汇报风险，验收后复盘移交。B 把验收标准后置、C 口头插单、D 跳过复盘，都是本课反复提醒的坑。答完题后点击右侧「领取结业徽章」，认证状态会变为「已点亮」，出现「认证通过 · 交付官徽章已点亮」横幅并撒下彩带。也可以点「回到封面」重新学习。最后点「下一页」进入第 30 页「常见问题与通关演练」，那里还有四关终考和分层行动计划。',
    goal: '用一道综合题检验对七步交付 SOP、变更控制与复盘闭环的整体理解，并完成「交付官」结业认证。',
    points: [
      '正确选项 A：章程先行、冻结里程碑与验收标准、按周汇报风险、验收后复盘移交。',
      '三条错误路径：验收标准后置（B）、口头需求直接插单（C）、验收后跳过复盘（D）。',
      '点击「领取结业徽章」会写入变量 sop_final_ext_ack = yes，显示徽章横幅并播放彩带与成功提示音。',
      '结业后继续第 30 页「常见问题与通关演练」，完成四关终考与分层行动计划。',
    ],
    question: '用一句话概括：本课要求交付人做到的「闭环」包含哪几个动作？',
    answer: '把范围与验收标准写进章程、按周汇报进展与风险、验收时留下签字确认单、验收后复盘并把资料移交客户成功——有始有终、可追溯、能复用。',
    operation: '在左侧选择题中选出正确选项并查看解析；点击右侧「领取结业徽章」点亮徽章并触发彩带；点击「回到封面」可重新学习；点击「下一页」进入第 30 页通关演练；点击「结业提示」热点。',
    transition: '结业认证通过！下一页是第 30 页「常见问题与通关演练」，完成最后的四关终考。',
    board: '交付闭环：章程定边界 → 周报显状态 → 验收单签字 → 复盘并移交。',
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
      '面向企业新员工培训与流程规范演示的工程蓝图风模板：覆盖七步交付流程、三阶段角色分工与 RACI 协作机制、启动前六项检查、执行要点、验收标准、交付数据看板、异常升级决策树、演练小结与通关考核；扩展章节含交付工具箱、范围变更控制、里程碑读图、地鼠算术关、周报找错挑战、一页纸周报、数据讲故事、各行各业交付对照、客户沟通情景、职责连线、复盘投票、七步排序闯关、风险情景决策、记忆配对、90 秒冲刺、算账填空与结业认证。含 chart、image、slider、fillBlank、stepper、sortable、matching、codeBlock、tabs、flipCard、table、progress、hotspot、timer、quizChoice、effect、内嵌 SVG 图示与 WAV 提示音及动态文本等交互功能。流程与数据均为教学示例。',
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
      buildExt10ChapterPage(),
      buildExt11ToolkitPage(),
      buildExt12ChangePage(),
      buildExt13ChartPage(),
      buildExt14MolePage(),
      buildExt15AuditPage(),
      buildExt16ChapterPage(),
      buildExt17ReportPage(),
      buildExt18StoryPage(),
      buildExt19IndustryPage(),
      buildExt20ClientPage(),
      buildExt21TeamPage(),
      buildExt22VotePage(),
      buildExt23ChapterPage(),
      buildExt24OrderPage(),
      buildExt25RiskPage(),
      buildExt26MemoryPage(),
      buildExt27SprintPage(),
      buildExt28CalcPage(),
      buildExt29CertPage(),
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
      ['sop_change_step', '0'],
      ['sop_change_days', '5'],
      ['sop_change_verdict', ''],
      ['sop_chart_quiz', ''],
      ['sop_mole_hits', '0'],
      ['sop_mole_done', 'idle'],
      ['sop_audit_found', '0'],
      ['sop_audit_wrong', '0'],
      ['sop_audit_done', 'no'],
      ['sop_story_quiz', ''],
      ['sop_industry', '0'],
      ['sop_client_pick', ''],
      ['sop_client_score', '0'],
      ['sop_team_match', ''],
      ['sop_vote', ''],
      ['sop_chain_order', ''],
      ['sop_risk_round', '1'],
      ['sop_risk_score', '0'],
      ['sop_risk_path', ''],
      ['sop_mem_match', ''],
      ['sop_sprint_quiz', ''],
      ['sop_calc_blank', ''],
      ['sop_final_ext_quiz', ''],
      ['sop_final_ext_ack', 'no'],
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
      pathNode('lp-sop-6', '交付实战', 'sop-ext10'),
      pathNode('lp-sop-7', '通关演练', 'sop-final'),
    ],
    chapters: {
      'sop-overview': { index: '01', total: '07', title: '准备阶段', subtitle: '流程全景、角色与检查清单' },
      'sop-execution': { index: '02', total: '07', title: '执行阶段', subtitle: '执行要点、验收与数据看板' },
      'sop-exceptions': { index: '03', total: '07', title: '异常处理', subtitle: '异常应对与复盘演练' },
      'sop-ext10': { index: '04', total: '07', title: '交付实战', subtitle: '工具箱、变更控制与两场闯关' },
      'sop-ext16': { index: '05', total: '07', title: '商业沟通', subtitle: '向上汇报、客户沟通与跨行业案例' },
      'sop-ext23': { index: '06', total: '07', title: '综合闯关', subtitle: '排序、决策、配对与冲刺认证' },
      'sop-final': { index: '07', total: '07', title: '通关演练', subtitle: '常见问题与四关终考' },
    },
    transitions: {
      'sop-roles': 'zoom',
      'sop-checklist': 'blinds',
      'sop-acceptance': 'slideLeft',
      'sop-dashboard': 'slideUp',
      'sop-summary': 'circle',
      'sop-ext11': 'slideLeft',
      'sop-ext12': 'slideUp',
      'sop-ext13': 'push',
      'sop-ext14': 'zoom',
      'sop-ext15': 'blinds',
      'sop-ext17': 'slideDown',
      'sop-ext18': 'wipe',
      'sop-ext19': 'cube',
      'sop-ext20': 'flip',
      'sop-ext21': 'circle',
      'sop-ext22': 'slideLeft',
      'sop-ext24': 'slideRight',
      'sop-ext25': 'cube',
      'sop-ext26': 'flip',
      'sop-ext27': 'zoom',
      'sop-ext28': 'wipe',
      'sop-ext29': 'push',
    },
    goalCard: {
      title: '目标：拿下交付官称号',
      points: ['说清 7 步交付流程', '完成验收与数据任务', '通关演练四关'],
      minutes: 78,
      rewardPreview: '交付官称号徽章',
    },
    hook: { text: '7 步交付里，最容易踩的坑是哪一步？', x: 930, y: 830, width: 640, height: 58 },
  });
  return project;
}
