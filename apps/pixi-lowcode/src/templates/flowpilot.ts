/**
 * 内置模板：FlowPilot 产品功能演示。
 * 虚构 SaaS 产品「FlowPilot · 团队流程自动化协作平台」的发布演示模板，
 * 深色控制台 + 电光薄荷视觉，共 30 页（约 69 分钟）：
 * 原发布全流程 10 页（封面、痛点、产品界面、核心流程、数据成效、客户之声、客户案例、
 * 方案与价格、安全集成与上手路线、演示流程与常见问答），
 * 扩展 19 页：试炼关（敲地鼠算术、入职流程排序、限时排障、ROI 计算器、功能寻宝）、
 * 应用关（团队规模选型、客户案例连线、现场投票、行业切口、电商大促处置、自动化率计算）、
 * 共创关（上线体检清单、试点选型、结业认证、异议拆解、90 天落地路线图），
 * 最后以行动号召页收尾。
 */

import { CHART_PALETTE_DARK } from '@/shared/palette';
import type { Asset, ButtonNode, GroupNode, Page, ProgressNode, Project, SceneNode, TextNode } from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act,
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

// 视觉常量：深色控制台 + 电光薄荷，辅以万寿菊与珊瑚色
const INK = '#0B1B1F';
const INK_2 = '#10262B';
const MINT = '#5FD3C4';
const MARIGOLD = '#F4B740';
const CORAL = '#FF7A59';
const CREAM = '#EAF4F2';
const LIGHT_BG = '#F4F7F5';
const MUTED_DARK = '#9CC2BC';
const MUTED_LIGHT = '#4E625E';
const TEAL = '#1D5C54';
const MONO = '"Cascadia Code", Consolas, "Courier New", monospace';

// 产品界面页的三张流程卡片（分组构建，内部坐标为相对坐标）
interface WorkflowCardInput {
  id: string;
  x: number;
  title: string;
  desc: string;
  iconName: string;
  accent: string;
  percent: number;
  duration: string;
  hotspot?: { id: string; label: string; tip: string; color: string };
}

function workflowCard(input: WorkflowCardInput): { card: GroupNode; bar: ProgressNode } {
  const bar = progress({
    id: `${input.id}-bar`,
    name: '流程进度',
    x: 20,
    y: 150,
    width: 388,
    height: 18,
    value: input.percent,
    trackColor: '#1E4A52',
    fillColor: input.accent,
    fillColor2: MINT,
    radius: 9,
    showLabel: false,
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 428,
      height: 252,
      fill: { type: 'solid', color: '#143239' },
      stroke: { color: '#2A555B', width: 2 },
      radius: 22,
    }),
    icon({ x: 20, y: 20, width: 32, height: 32, icon: input.iconName, color: input.accent, strokeWidth: 2 }),
    t({
      x: 62,
      y: 16,
      width: 230,
      height: 42,
      text: input.title,
      style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
    }),
    t({
      x: 308,
      y: 19,
      width: 100,
      height: 34,
      text: '运行中',
      padding: 2,
      background: { type: 'solid', color: '#123B3A' },
      radius: 17,
      style: { fontSize: 18, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      x: 20,
      y: 70,
      width: 388,
      height: 30,
      text: input.desc,
      style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.3 },
    }),
    t({
      x: 20,
      y: 112,
      width: 240,
      height: 32,
      text: `完成度 ${input.percent}%`,
      style: { fontSize: 18, color: '#B8D8D3', lineHeight: 1.3 },
    }),
    bar,
    t({
      x: 20,
      y: 186,
      width: 220,
      height: 30,
      text: `平均耗时 ${input.duration}`,
      style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
    }),
  ];
  if (input.hotspot) {
    children.push(
      hotspot({
        id: input.hotspot.id,
        x: 368,
        y: 184,
        width: 40,
        height: 40,
        label: input.hotspot.label,
        tip: input.hotspot.tip,
        color: input.hotspot.color,
        labelColor: CREAM,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 280,
      }),
    );
  }
  const card = group(children, {
    id: input.id,
    name: `${input.title}卡片`,
    x: input.x,
    y: 176,
    width: 428,
    height: 252,
  });
  return { card, bar };
}

// 数据成效页的 KPI 卡片（分组构建）
interface KpiInput {
  id: string;
  x: number;
  label: string;
  text: string;
  to: number;
  decimals: number;
  prefix: string;
  suffix: string;
  note: string;
  color: string;
  color2: string;
  percent: number;
}

function kpiCard(input: KpiInput): { card: GroupNode; counter: TextNode; bar: ProgressNode } {
  const counter = t({
    id: `${input.id}-counter`,
    x: 28,
    y: 58,
    width: 224,
    height: 84,
    text: input.text,
    counter: {
      from: 0,
      to: input.to,
      decimals: input.decimals,
      separator: false,
      prefix: input.prefix,
      suffix: input.suffix,
    },
    style: { fontSize: 60, fontWeight: 800, color: input.color, lineHeight: 1.2 },
  });
  const bar = progress({
    id: `${input.id}-bar`,
    x: 28,
    y: 154,
    width: 484,
    height: 18,
    value: input.percent,
    trackColor: '#1E4A52',
    fillColor: input.color,
    fillColor2: input.color2,
    radius: 9,
    showLabel: false,
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 540,
      height: 200,
      fill: { type: 'solid', color: '#12303A' },
      stroke: { color: '#28545B', width: 2 },
      radius: 24,
    }),
    t({
      x: 28,
      y: 20,
      width: 320,
      height: 38,
      text: input.label,
      style: { fontSize: 22, fontWeight: 600, color: MUTED_DARK, lineHeight: 1.3 },
    }),
    counter,
    t({
      x: 260,
      y: 86,
      width: 252,
      height: 34,
      text: input.note,
      style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
    }),
    bar,
  ];
  const card = group(children, { id: input.id, name: input.label, x: input.x, y: 252, width: 540, height: 200 });
  return { card, counter, bar };
}

// 核心流程页的三步卡片
interface StepInput {
  id: string;
  x: number;
  num: string;
  title: string;
  body: string;
  iconName: string;
  accent: string;
  tint: string;
}

function stepCard(input: StepInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 440,
      height: 248,
      fill: { type: 'solid', color: '#FFFFFF' },
      stroke: { color: '#DCE6E3', width: 2 },
      radius: 26,
      shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.07 },
    }),
    shape('roundRect', { x: 24, y: 68, width: 64, height: 64, fill: { type: 'solid', color: input.tint }, radius: 18 }),
    icon({ x: 40, y: 84, width: 32, height: 32, icon: input.iconName, color: input.accent, strokeWidth: 2 }),
    t({
      x: 24,
      y: 20,
      width: 80,
      height: 34,
      text: input.num,
      style: { fontFamily: MONO, fontSize: 22, fontWeight: 700, color: input.accent, lineHeight: 1.3 },
    }),
    t({
      x: 104,
      y: 78,
      width: 280,
      height: 46,
      text: input.title,
      style: { fontSize: 32, fontWeight: 700, color: INK, lineHeight: 1.2 },
    }),
    t({
      x: 28,
      y: 150,
      width: 384,
      height: 78,
      text: input.body,
      style: { fontSize: 20, color: MUTED_LIGHT, lineHeight: 1.55 },
    }),
  ];
  return group(children, { id: input.id, name: input.title, x: input.x, y: 308, width: 440, height: 248 });
}

// 结尾 CTA 页的四个回顾要点
interface RecapInput {
  id: string;
  x: number;
  num: string;
  title: string;
  desc: string;
}

function recapItem(input: RecapInput): GroupNode {
  const children: SceneNode[] = [
    shape('roundRect', {
      x: 0,
      y: 0,
      width: 400,
      height: 124,
      fill: { type: 'solid', color: '#12303A' },
      stroke: { color: '#2A555B', width: 1.5 },
      radius: 20,
    }),
    t({
      x: 24,
      y: 20,
      width: 50,
      height: 34,
      text: input.num,
      style: { fontFamily: MONO, fontSize: 20, fontWeight: 700, color: MINT, lineHeight: 1.3 },
    }),
    t({
      x: 76,
      y: 18,
      width: 300,
      height: 40,
      text: input.title,
      style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
    }),
    t({
      x: 24,
      y: 70,
      width: 352,
      height: 34,
      text: input.desc,
      style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.4 },
    }),
  ];
  return group(children, { id: input.id, name: input.title, x: input.x, y: 440, width: 400, height: 124 });
}

// —————————————— 扩充页（第 11—29 页）通用助手 ——————————————

/** 扩充页页脚：统一写作 P.NN / 30 · FlowPilot 产品功能演示 · 说明文字 */
function extFoot(id: string, num: number, note: string, dark = false): TextNode {
  return t({
    id,
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1500,
    height: 30,
    text: `P.${String(num).padStart(2, '0')} / 30 · FlowPilot 产品功能演示 · ${note}`,
    style: { fontSize: 17, color: dark ? '#6F9893' : '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });
}

/** 页码角标：文本必须正好是 NN / 30，确保每页 01—30 连续 */
function extBadge(id: string, num: number, dark = false, x = 1660, y = 1000, width = 140, height = 30): TextNode {
  return t({
    id,
    name: '页码角标',
    x,
    y,
    width,
    height,
    text: `${String(num).padStart(2, '0')} / 30`,
    style: {
      fontFamily: MONO,
      fontSize: 17,
      fontWeight: 600,
      color: dark ? '#8FBDB7' : '#6B7F7B',
      align: 'right',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
}

/** 扩充页右上角「进入下一环节」按钮：自动登记跳转 */
function extNextBtn(id: string, label: string, targetPage: string, dark = false): ButtonNode {
  const node = btn({
    id,
    name: `进入下一环节：${label}`,
    x: 1480,
    y: 128,
    width: 320,
    height: 64,
    label,
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: dark
      ? { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 22 }
      : { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 22 },
  });
  interact(node, 'click', [act.goto(targetPage)]);
  return node;
}

/** 按钮按压弹跳反馈：按下播放 pop，抬起复位 */
function extPress(node: ButtonNode): void {
  const pop = animate(node, 'pop', { trigger: 'click' });
  interact(node, 'pressDown', [act.play(node.id, pop.id)]);
  interact(node, 'pressUp', [act.stop(node.id, pop.id, true)]);
}

// 内嵌原创素材：客户成功看板 SVG、自动化流程 SVG 与两段 WAV 提示音
function buildAssets(): Asset[] {
  const consoleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 282" width="900" height="282">
  <defs>
    <linearGradient id="fpConsoleBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14363D"/>
      <stop offset="1" stop-color="#0B1F24"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="900" height="282" rx="22" fill="url(#fpConsoleBg)"/>
  <rect x="0" y="0" width="900" height="42" rx="22" fill="#15373F"/>
  <rect x="0" y="22" width="900" height="20" fill="#15373F"/>
  <circle cx="26" cy="21" r="5" fill="#FF7A59"/>
  <circle cx="46" cy="21" r="5" fill="#F4B740"/>
  <circle cx="66" cy="21" r="5" fill="#5FD3C4"/>
  <text x="92" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">FlowPilot · 客户成功看板</text>
  <rect x="746" y="10" width="132" height="24" rx="12" fill="#123B3A"/>
  <circle cx="762" cy="22" r="4" fill="#5FD3C4"/>
  <text x="774" y="27" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="600" fill="#5FD3C4">实时数据同步中</text>
  <rect x="14" y="54" width="138" height="214" rx="14" fill="#10262B"/>
  <rect x="24" y="66" width="118" height="34" rx="10" fill="#1B4650"/>
  <circle cx="40" cy="83" r="4" fill="#5FD3C4"/>
  <text x="52" y="88" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#EAF4F2">工作台</text>
  <circle cx="40" cy="121" r="4" fill="#7FA9A2"/>
  <text x="52" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">流程</text>
  <circle cx="40" cy="159" r="4" fill="#7FA9A2"/>
  <text x="52" y="164" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">客户</text>
  <circle cx="40" cy="197" r="4" fill="#7FA9A2"/>
  <text x="52" y="202" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" fill="#9CC2BC">报表</text>
  <rect x="24" y="222" width="118" height="34" rx="10" fill="#12303A"/>
  <text x="36" y="243" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">本月已节省 126 小时</text>
  <text x="176" y="76" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">本月团队成效（示例数据）</text>
  <text x="176" y="94" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">汇总自 3 个客户团队的交付、补货与入驻指标</text>
  <rect x="176" y="104" width="222" height="70" rx="12" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <text x="190" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">平均交付周期</text>
  <text x="190" y="158" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="25" font-weight="800" fill="#5FD3C4">-68%</text>
  <text x="282" y="156" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">5.2 天 → 1.7 天</text>
  <rect x="412" y="104" width="222" height="70" rx="12" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <text x="426" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">流程自动化率</text>
  <text x="426" y="158" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="25" font-weight="800" fill="#F4B740">86%</text>
  <text x="496" y="156" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">较上线前 +41pt</text>
  <rect x="648" y="104" width="224" height="70" rx="12" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <text x="662" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">补货效率</text>
  <text x="662" y="158" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="25" font-weight="800" fill="#FF7A59">3.4×</text>
  <text x="742" y="156" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#8FBDB7">门店缺货率 -41%</text>
  <rect x="176" y="186" width="432" height="84" rx="12" fill="#10262B" stroke="#234A52" stroke-width="1.5"/>
  <text x="190" y="205" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#CFE7E3">FlowPilot 平均交付天数（1—6 月）</text>
  <rect x="212" y="220" width="28" height="38" rx="4" fill="#5FD3C4"/>
  <rect x="258" y="228" width="28" height="30" rx="4" fill="#7FE0D4"/>
  <rect x="304" y="233" width="28" height="25" rx="4" fill="#5FD3C4"/>
  <rect x="350" y="237" width="28" height="21" rx="4" fill="#7FE0D4"/>
  <rect x="396" y="241" width="28" height="17" rx="4" fill="#5FD3C4"/>
  <rect x="442" y="244" width="28" height="14" rx="4" fill="#F4B740"/>
  <text x="226" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">1月</text>
  <text x="272" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">2月</text>
  <text x="318" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">3月</text>
  <text x="364" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">4月</text>
  <text x="410" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">5月</text>
  <text x="456" y="268" text-anchor="middle" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="9" fill="#8FBDB7">6月</text>
  <text x="480" y="240" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" font-weight="700" fill="#F4B740">2.0 天</text>
  <rect x="620" y="186" width="252" height="84" rx="12" fill="#10262B" stroke="#234A52" stroke-width="1.5"/>
  <text x="634" y="205" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" font-weight="700" fill="#CFE7E3">团队案例达成率</text>
  <text x="634" y="223" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#EAF4F2">华东精密制造 · 90%</text>
  <rect x="634" y="227" width="222" height="5" rx="2.5" fill="#1E4A52"/>
  <rect x="634" y="227" width="200" height="5" rx="2.5" fill="#5FD3C4"/>
  <text x="634" y="241" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#EAF4F2">星野零售 · 82%</text>
  <rect x="634" y="245" width="222" height="5" rx="2.5" fill="#1E4A52"/>
  <rect x="634" y="245" width="182" height="5" rx="2.5" fill="#F4B740"/>
  <text x="634" y="259" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#EAF4F2">云帆科技 · 76%</text>
  <rect x="634" y="263" width="222" height="5" rx="2.5" fill="#1E4A52"/>
  <rect x="634" y="263" width="169" height="5" rx="2.5" fill="#FF7A59"/>
</svg>`;

  const flowSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 260" width="900" height="260">
  <defs>
    <marker id="fpArrowMint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#5FD3C4"/>
    </marker>
    <marker id="fpArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#F4B740"/>
    </marker>
    <marker id="fpArrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#FF7A59"/>
    </marker>
  </defs>
  <rect x="1" y="1" width="898" height="258" rx="20" fill="#10262B" stroke="#2A555B" stroke-width="2"/>
  <text x="28" y="32" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="13" font-weight="700" fill="#EAF4F2" letter-spacing="0.6">自动化流程图示 · 从事件触发到自动回写</text>
  <circle cx="714" cy="27" r="4" fill="#5FD3C4"/>
  <text x="724" y="31" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">正常流转</text>
  <circle cx="806" cy="27" r="4" fill="#FF7A59"/>
  <text x="816" y="31" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="10" fill="#9CC2BC">超时提醒</text>
  <rect x="28" y="78" width="150" height="112" rx="14" fill="#143239" stroke="#2A555B" stroke-width="1.5"/>
  <rect x="44" y="94" width="30" height="4" rx="2" fill="#5FD3C4"/>
  <text x="162" y="100" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#5FD3C4">01</text>
  <text x="44" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">触发事件</text>
  <text x="44" y="150" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">表单 · 邮件 · 定时</text>
  <text x="44" y="168" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">Webhook / API</text>
  <path d="M180 134 H214" fill="none" stroke="#5FD3C4" stroke-width="2.5" marker-end="url(#fpArrowMint)"/>
  <rect x="222" y="78" width="160" height="112" rx="14" fill="#143239" stroke="#F4B740" stroke-width="1.5"/>
  <rect x="238" y="94" width="30" height="4" rx="2" fill="#F4B740"/>
  <text x="366" y="100" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#F4B740">02</text>
  <text x="238" y="126" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">条件分支</text>
  <text x="238" y="150" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">金额 &gt; 1 万？</text>
  <text x="238" y="168" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">按角色自动路由</text>
  <path d="M382 134 C 404 134, 404 101, 426 101" fill="none" stroke="#F4B740" stroke-width="2.5" marker-end="url(#fpArrowGold)"/>
  <path d="M382 134 C 404 134, 404 198, 426 198" fill="none" stroke="#FF7A59" stroke-width="2.5" marker-end="url(#fpArrowCoral)"/>
  <text x="394" y="112" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#F4B740">是</text>
  <text x="394" y="186" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="12" font-weight="700" fill="#FF7A59">否</text>
  <rect x="430" y="58" width="180" height="86" rx="14" fill="#143239" stroke="#5FD3C4" stroke-width="1.5"/>
  <rect x="446" y="72" width="30" height="4" rx="2" fill="#5FD3C4"/>
  <text x="594" y="78" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#5FD3C4">03</text>
  <text x="446" y="102" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">并行审批</text>
  <text x="446" y="124" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">法务 · 财务同步审</text>
  <text x="446" y="140" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">超时自动升级</text>
  <rect x="430" y="162" width="180" height="78" rx="14" fill="#143239" stroke="#FF7A59" stroke-width="1.5"/>
  <rect x="446" y="174" width="30" height="4" rx="2" fill="#FF7A59"/>
  <text x="594" y="180" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#FF7A59">03</text>
  <text x="446" y="204" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">自动提醒</text>
  <text x="446" y="228" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">超时升级负责人</text>
  <path d="M610 101 C 626 101, 636 120, 652 120" fill="none" stroke="#5FD3C4" stroke-width="2.5" marker-end="url(#fpArrowMint)"/>
  <path d="M610 201 C 626 201, 636 150, 652 150" fill="none" stroke="#5FD3C4" stroke-width="2.5" marker-end="url(#fpArrowMint)"/>
  <rect x="656" y="80" width="212" height="110" rx="14" fill="#143239" stroke="#5FD3C4" stroke-width="1.5"/>
  <rect x="672" y="96" width="30" height="4" rx="2" fill="#5FD3C4"/>
  <text x="852" y="102" text-anchor="end" font-family="'Cascadia Code',Consolas,monospace" font-size="11" font-weight="700" fill="#5FD3C4">04</text>
  <text x="672" y="128" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="15" font-weight="700" fill="#EAF4F2">自动回写与通知</text>
  <text x="672" y="152" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">回写 CRM 与报表</text>
  <text x="672" y="170" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#9CC2BC">推送邮件 / IM 通知</text>
  <text x="28" y="250" font-family="'Microsoft YaHei','PingFang SC',sans-serif" font-size="11" fill="#6F9893">每一步执行写入运行日志；异常自动告警，支持断点重试。</text>
</svg>`;

  return [
    svgAsset({ id: 'fp-asset-console', name: '客户成功看板界面示意图.svg', svg: consoleSvg, width: 900, height: 282 }),
    svgAsset({ id: 'fp-asset-flow', name: '自动化流程图示.svg', svg: flowSvg, width: 900, height: 260 }),
    chimeAsset({ id: 'fp-asset-chime', name: '答对提示音.wav', variant: 'success' }),
    chimeAsset({ id: 'fp-asset-sparkle', name: '交互提示音.wav', variant: 'sparkle' }),
  ];
}

// 客户案例页的紧凑指标卡（分组构建，带数字滚动）
interface CaseMetricInput {
  id: string;
  x: number;
  y: number;
  label: string;
  to: number;
  decimals: number;
  suffix: string;
  color: string;
}

function caseMetric(input: CaseMetricInput): { card: GroupNode; counter: TextNode } {
  const counter = t({
    id: `${input.id}-num`,
    name: `${input.label}数值`,
    x: 18,
    y: 6,
    width: 356,
    height: 42,
    text: `${input.to}${input.suffix}`,
    counter: { from: 0, to: input.to, decimals: input.decimals, separator: false, prefix: '', suffix: input.suffix },
    style: { fontSize: 32, fontWeight: 800, color: input.color, lineHeight: 1.2, valign: 'middle' },
  });
  const children: SceneNode[] = [
    shape('roundRect', {
      id: `${input.id}-bg`,
      name: `${input.label}指标底板`,
      x: 0,
      y: 0,
      width: 392,
      height: 80,
      fill: { type: 'solid', color: '#12303A' },
      stroke: { color: '#28545B', width: 1.5 },
      radius: 16,
    }),
    counter,
    t({
      id: `${input.id}-label`,
      name: `${input.label}说明`,
      x: 18,
      y: 50,
      width: 356,
      height: 24,
      text: input.label,
      style: { fontSize: 17, fontWeight: 500, color: MUTED_DARK, lineHeight: 1.3, valign: 'middle' },
    }),
  ];
  return {
    card: group(children, { id: input.id, name: `${input.label}指标卡`, x: input.x, y: input.y, width: 392, height: 80 }),
    counter,
  };
}

// 第 1 页：封面
function buildCoverPage(): Page {
  const p = page(
    'fp-cover',
    '产品发布开场',
    { type: 'gradient', color: INK, color2: INK_2, angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  // 顶部品牌与发布状态
  const logo = icon({ id: 'fp-c-logo', name: '品牌图标', x: 120, y: 94, width: 56, height: 56, icon: 'sparkles', color: MINT, strokeWidth: 2 });
  const brand = t({
    id: 'fp-c-brand',
    name: '品牌名',
    x: 192,
    y: 96,
    width: 280,
    height: 54,
    text: 'FlowPilot',
    style: { fontSize: 36, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
  });
  const chip = t({
    id: 'fp-c-chip',
    name: '发布状态',
    x: 1436,
    y: 94,
    width: 364,
    height: 52,
    text: 'PRODUCT LAUNCH · 2026',
    background: { type: 'solid', color: '#143238' },
    radius: 26,
    style: { fontFamily: MONO, fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, letterSpacing: 1, wrap: false },
  });

  // 主标题区
  const kicker = t({
    id: 'fp-c-kicker',
    name: '眉标',
    x: 120,
    y: 248,
    width: 760,
    height: 44,
    text: 'FLOWPILOT · 团队流程自动化协作平台',
    style: { fontFamily: MONO, fontSize: 26, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-c-title',
    name: '主标题',
    x: 116,
    y: 296,
    width: 1020,
    height: 162,
    text: 'FlowPilot',
    style: { fontSize: 138, fontWeight: 800, color: CREAM, lineHeight: 1.1, letterSpacing: -2 },
  });
  const tagline = t({
    id: 'fp-c-tagline',
    name: '标语',
    x: 120,
    y: 472,
    width: 1020,
    height: 94,
    text: '让每一条业务流程自动向前',
    style: { fontSize: 62, fontWeight: 600, color: CREAM, lineHeight: 1.3 },
  });
  const body = t({
    id: 'fp-c-body',
    name: '简介',
    x: 120,
    y: 586,
    width: 1040,
    height: 104,
    text: '从触发、编排到交付，FlowPilot 把跨系统的重复流转交给自动化引擎，团队只需专注真正重要的决策。',
    style: { fontSize: 28, color: MUTED_DARK, lineHeight: 1.65 },
  });

  // 行动按钮
  const btnDemo = btn({
    id: 'fp-c-btn-demo',
    name: '观看功能演示',
    x: 120,
    y: 738,
    width: 300,
    height: 68,
    label: '观看功能演示',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 24, fontWeight: 700, radius: 14, paddingX: 26 },
  });
  interact(btnDemo, 'click', [act.goto('fp-problem')]);

  const btnMetrics = btn({
    id: 'fp-c-btn-metrics',
    name: '数据成效',
    x: 444,
    y: 738,
    width: 240,
    height: 68,
    label: '数据成效',
    icon: 'chartLine',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#14383F', hoverBackground: '#1B4A52', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 14, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnMetrics, 'click', [act.goto('fp-metrics')]);

  // 右侧流程链路示意卡（分组构建，内部使用相对坐标）
  const cardBg = shape('roundRect', {
    id: 'fp-c-card',
    name: '流程示意卡',
    x: 0,
    y: 0,
    width: 560,
    height: 470,
    fill: { type: 'linear', color: '#12343A', color2: '#0E2227', angle: 145 },
    stroke: { color: '#275159', width: 2 },
    radius: 32,
  });

  const rows: { key: string; y: number; icon: string; color: string; title: string; sub: string }[] = [
    { key: 'r1', y: 46, icon: 'zap', color: MARIGOLD, title: '01  触发事件', sub: '表单 · 邮件 · Webhook' },
    { key: 'r2', y: 174, icon: 'layers', color: MINT, title: '02  智能编排', sub: '条件分支 · 并行审批' },
    { key: 'r3', y: 302, icon: 'send', color: CORAL, title: '03  自动交付', sub: '回写 CRM · 生成报表' },
  ];
  const rowNodes: SceneNode[] = [];
  for (const row of rows) {
    rowNodes.push(
      shape('roundRect', { name: `链路行 ${row.key}`, x: 40, y: row.y, width: 480, height: 92, fill: { type: 'solid', color: '#16343A' }, radius: 18 }),
      icon({ x: 102, y: row.y + 20, width: 52, height: 52, icon: row.icon, color: row.color, strokeWidth: 2 }),
      t({
        x: 176,
        y: row.y + 10,
        width: 320,
        height: 42,
        text: row.title,
        style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.2 },
      }),
      t({
        x: 176,
        y: row.y + 54,
        width: 320,
        height: 32,
        text: row.sub,
        style: { fontSize: 18, color: MUTED_DARK, lineHeight: 1.3 },
      }),
    );
  }
  const arrow1 = shape('arrow', {
    id: 'fp-c-arrow1',
    name: '链路箭头一',
    x: 114,
    y: 144,
    width: 28,
    height: 24,
    rotation: 90,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 4, opacity: 0.9 },
    arrowEnd: true,
  });
  const arrow2 = shape('arrow', {
    id: 'fp-c-arrow2',
    name: '链路箭头二',
    x: 114,
    y: 272,
    width: 28,
    height: 24,
    rotation: 90,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 4, opacity: 0.9 },
    arrowEnd: true,
  });
  const pipelineHotspot = hotspot({
    id: 'fp-c-hs',
    name: '流程链路说明热点',
    x: 498,
    y: 412,
    width: 44,
    height: 44,
    label: '链路说明',
    tip: 'FlowPilot 把触发、编排与交付串成一条链路：事件进来后按规则分支，审批与提醒自动推进，结果回写业务系统并写入运行日志。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const pipeline = group([cardBg, ...rowNodes, arrow1, arrow2, pipelineHotspot], {
    id: 'fp-c-pipeline',
    name: '流程链路示意',
    x: 1220,
    y: 250,
    width: 560,
    height: 470,
  });

  // 底部装饰流程线与页脚
  const decoLine = shape('arrow', {
    id: 'fp-c-line',
    name: '底部流程线',
    x: 120,
    y: 900,
    width: 1680,
    height: 24,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 3, opacity: 0.5 },
    arrowEnd: true,
  });
  const dot1 = shape('ellipse', { id: 'fp-c-dot1', name: '节点一', x: 480, y: 905, width: 14, height: 14, fill: { type: 'solid', color: MARIGOLD } });
  const dot2 = shape('ellipse', { id: 'fp-c-dot2', name: '节点二', x: 960, y: 905, width: 14, height: 14, fill: { type: 'solid', color: MINT } });
  const dot3 = shape('ellipse', { id: 'fp-c-dot3', name: '节点三', x: 1440, y: 905, width: 14, height: 14, fill: { type: 'solid', color: CORAL } });
  const foot = t({
    id: 'fp-c-foot',
    name: '页脚',
    x: 120,
    y: 944,
    width: 900,
    height: 34,
    text: '© 2026 FlowPilot Inc. · 产品发布会演示',
    style: { fontSize: 20, color: '#6F9893', lineHeight: 1.3 },
  });
  const pageCount = t({
    id: 'fp-c-count',
    name: '总页数说明',
    x: 1136,
    y: 154,
    width: 664,
    height: 34,
    text: '共 30 页 · 约 69 分钟 · 产品发布会全流程演示',
    style: { fontSize: 18, fontWeight: 500, color: '#8FBDB7', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const navHint = t({
    id: 'fp-c-navhint',
    name: '快捷键提示',
    x: 120,
    y: 816,
    width: 980,
    height: 34,
    visible: false,
    text: '快捷提示：按 1 进入痛点与方案，按 2 直接查看数据成效，按 F 可切换全屏。',
    style: { fontSize: 19, color: '#8FBDB7', lineHeight: 1.4 },
  });

  // 关键按钮的悬停、按压与双击反馈
  const demoPop = animate(btnDemo, 'pop', { trigger: 'click' });
  const metricsPop = animate(btnMetrics, 'pop', { trigger: 'click' });
  interact(btnDemo, 'hoverEnter', [act.show('fp-c-navhint', 'rise')]);
  interact(btnDemo, 'hoverLeave', [act.hide('fp-c-navhint', 'fade')]);
  interact(btnDemo, 'pressDown', [act.play('fp-c-btn-demo', demoPop.id)]);
  interact(btnDemo, 'pressUp', [act.stop('fp-c-btn-demo', demoPop.id, true)]);
  interact(btnDemo, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(btnMetrics, 'hoverEnter', [act.show('fp-c-navhint', 'rise')]);
  interact(btnMetrics, 'hoverLeave', [act.hide('fp-c-navhint', 'fade')]);
  interact(btnMetrics, 'pressDown', [act.play('fp-c-btn-metrics', metricsPop.id)]);
  interact(btnMetrics, 'pressUp', [act.stop('fp-c-btn-metrics', metricsPop.id, true)]);
  interact(btnMetrics, 'doubleClick', [act.audio('fp-asset-chime')]);
  interact(p, 'keyDown', [act.goto('fp-problem')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-metrics')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-c-navhint', 'fade'), act.stopAudio()]);

  const sparkles = effect({
    id: 'fp-c-sparkles',
    name: '开场星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 26,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  p.nodes.push(
    sparkles,
    logo,
    brand,
    chip,
    kicker,
    title,
    tagline,
    body,
    btnDemo,
    btnMetrics,
    pipeline,
    decoLine,
    dot1,
    dot2,
    dot3,
    foot,
    pageCount,
    navHint,
  );

  // 入场动效：首个片段采用 delay 0，其余按阅读顺序错峰出现
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(logo, 'fadeIn', { startMode: 'delay', delay: 0, duration: 420 });
  animate(brand, 'fadeIn', { startMode: 'delay', delay: 40, duration: 420 });
  animate(chip, 'fadeIn', { startMode: 'delay', delay: 140 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(tagline, 'riseIn', { startMode: 'delay', delay: 180 });
  animate(body, 'riseIn', { startMode: 'delay', delay: 260 });
  animate(btnDemo, 'riseIn', { startMode: 'delay', delay: 340 });
  animate(btnMetrics, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(pipeline, 'slideInRight', { startMode: 'delay', delay: 260 });
  animate(arrow1, 'drawLine', { startMode: 'delay', delay: 640, duration: 460 });
  animate(arrow2, 'drawLine', { startMode: 'delay', delay: 780, duration: 460 });
  animate(decoLine, 'drawLine', { startMode: 'delay', delay: 460, duration: 1200 });
  animate(dot1, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1600 });
  animate(dot2, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1600 });
  animate(dot3, 'pulseLoop', { startMode: 'delay', delay: 1300, duration: 1600 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(pageCount, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 820 });

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '开场先抛定位：FlowPilot 是一个团队流程自动化协作平台，主张是「让每一条业务流程自动向前」。右侧卡片用三步链路预告产品逻辑——触发、编排、交付。提示听众后续会看到真实界面模拟、三步流程拆解和上线 6 个月的量化成效；本次发布演示共 30 页、约 69 分钟，前 10 页讲痛点、界面、流程、数据、案例与方案；第 11 页起进入试炼关、应用关与共创关，用敲地鼠算术、流程排序、限时排障、ROI 计算、功能寻宝、规模选型、案例连线、现场投票、行业切口、电商大促与自动化率计算等互动，再完成上线体检、试点选型、结业测验与 90 天路线图；底部按钮可随时跳到痛点页或直接看数据，按数字键 1、2 也能快速跳页。',
    goal: '用一句话建立产品定位与整场演示的路线图，让听众清楚接下来 30 页的内容结构。',
    points: [
      'FlowPilot 的定位是团队流程自动化协作平台，核心主张是「让每一条业务流程自动向前」。',
      '右侧三步链路：01 触发事件（表单 / 邮件 / Webhook）→ 02 智能编排（条件分支 / 并行审批）→ 03 自动交付（回写 CRM / 生成报表）。',
      '整场演示共 30 页 · 约 69 分钟：前 10 页看痛点、界面、流程、数据、案例与方案，后 19 页在试炼关、应用关、共创关中动手练、看行业、定计划。',
    ],
    question: '如果一个流程要经过 3 个系统和 4 位审批人，你们团队每天要手工搬运多少次数据？',
    answer: '让听众随口报一个数字即可，顺势指出：这些节点之间的交接，正是 FlowPilot 要接管的重复流转。',
    operation: '点击「观看功能演示」进入痛点与方案页，或点击「数据成效」直接跳到第 5 页；鼠标悬停按钮会出现快捷键提示，双击按钮可听到提示音；按 1 / 2 键也能快速跳页。',
    transition: '我们先把镜头拉回到日常工作：看看流程在人工流转时究竟卡在哪几步。',
  });
  const pageBadge = extBadge('fp-c-pagenum', 1, true, 1600, 946, 200, 34);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 880 });
  return p;
}
// 第 2 页：痛点与方案（浅色对比页）
function buildProblemPage(): Page {
  const p = page(
    'fp-problem',
    '痛点与方案',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-p-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '01 · 痛点与方案',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-p-title',
    x: 120,
    y: 132,
    width: 1360,
    height: 80,
    text: '从「人追流程」到「流程自动跑」',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-p-sub',
    x: 120,
    y: 224,
    width: 1200,
    height: 44,
    text: '跨系统的审批、提醒与数据搬运，本该由系统完成。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-p-btn-next',
    x: 1520,
    y: 128,
    width: 280,
    height: 64,
    label: '查看产品界面',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-product')]);

  // 左卡：过去的人工流转
  const oldCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 780,
        height: 340,
        fill: { type: 'solid', color: '#FFFFFF' },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 28,
        shadow: { enabled: true, color: INK, blur: 32, offsetX: 0, offsetY: 14, opacity: 0.08 },
      }),
      t({
        x: 40,
        y: 36,
        width: 110,
        height: 44,
        text: '过去',
        background: { type: 'solid', color: '#FFEFE9' },
        radius: 22,
        style: { fontSize: 20, fontWeight: 700, color: '#A0472E', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        x: 40,
        y: 100,
        width: 600,
        height: 58,
        text: '人工流转',
        style: { fontSize: 40, fontWeight: 700, color: INK, lineHeight: 1.25 },
      }),
      t({
        x: 40,
        y: 176,
        width: 700,
        height: 138,
        text: '邮件与群消息来回确认，节点容易漏\n负责人出差，审批就卡在半路\n数据靠人工抄录到表格与 CRM',
        style: { fontSize: 24, color: '#3B4D49', lineHeight: 1.75 },
      }),
      hotspot({
        id: 'fp-p-hs-old',
        name: '交接点说明热点',
        x: 704,
        y: 44,
        width: 44,
        height: 44,
        label: '6 个交接点',
        tip: '人工流程平均经过 6 个交接点：提交 → 邮件通知 → 等待回复 → 手工汇总 → Excel 回传 → 再次确认；每多一次交接就多一次等待。',
        color: CORAL,
        labelColor: INK,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 300,
      }),
    ],
    { id: 'fp-p-card-old', name: '人工流转卡片', x: 120, y: 300, width: 780, height: 340 },
  );

  // 右卡：现在的自动流转
  const newCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 780,
        height: 340,
        fill: { type: 'linear', color: '#12343A', color2: INK, angle: 140 },
        stroke: { color: MINT, width: 2 },
        radius: 28,
        shadow: { enabled: true, color: INK, blur: 32, offsetX: 0, offsetY: 14, opacity: 0.16 },
      }),
      t({
        x: 40,
        y: 36,
        width: 110,
        height: 44,
        text: '现在',
        background: { type: 'solid', color: '#143D40' },
        radius: 22,
        style: { fontSize: 20, fontWeight: 700, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      icon({ x: 680, y: 28, width: 48, height: 48, icon: 'zap', color: MARIGOLD, strokeWidth: 2 }),
      t({
        x: 40,
        y: 100,
        width: 640,
        height: 58,
        text: 'FlowPilot 自动流转',
        style: { fontSize: 40, fontWeight: 700, color: CREAM, lineHeight: 1.25 },
      }),
      t({
        x: 40,
        y: 176,
        width: 700,
        height: 138,
        text: '触发后自动分派，责任人实时收到提醒\n条件分支与并行审批，7×24 小时不间断\n结果自动回写系统，全程留痕可追溯',
        style: { fontSize: 24, color: '#CFE7E3', lineHeight: 1.75 },
      }),
    ],
    { id: 'fp-p-card-new', name: '自动流转卡片', x: 1020, y: 300, width: 780, height: 340 },
  );

  // 细节切换按钮与两个默认隐藏的说明面板
  const toggleOld = btn({
    id: 'fp-p-toggle-old',
    x: 120,
    y: 664,
    width: 330,
    height: 56,
    label: '展开人工流程细节',
    icon: 'clock',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#FFF4EF', textColor: '#A0472E', fontSize: 22, fontWeight: 600, radius: 14, paddingX: 22, borderColor: '#F0C4B7', borderWidth: 2 },
  });
  interact(toggleOld, 'click', [act.toggle('fp-p-detail-old', 'slideLeft')]);
  const toggleOldPop = animate(toggleOld, 'pop');

  const toggleNew = btn({
    id: 'fp-p-toggle-new',
    x: 472,
    y: 664,
    width: 330,
    height: 56,
    label: '展开自动流程细节',
    icon: 'zap',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EAF8F5', textColor: '#0F5F56', fontSize: 22, fontWeight: 600, radius: 14, paddingX: 22, borderColor: '#9FDAD2', borderWidth: 2 },
  });
  interact(toggleNew, 'click', [act.toggle('fp-p-detail-new', 'slideRight')]);
  const toggleNewPop = animate(toggleNew, 'pop');

  const detailOld = t({
    id: 'fp-p-detail-old',
    name: '人工流程细节',
    x: 120,
    y: 740,
    width: 780,
    height: 104,
    visible: false,
    text: '人工流程的 6 个交接点：提交 → 邮件通知 → 等待回复 → 手工汇总 → Excel 回传 → 再次确认。',
    padding: 16,
    background: { type: 'solid', color: '#FFF4EF' },
    radius: 18,
    style: { fontSize: 22, color: '#6B3A2B', lineHeight: 1.5, valign: 'middle' },
  });
  const detailNew = t({
    id: 'fp-p-detail-new',
    name: '自动流程细节',
    x: 1020,
    y: 740,
    width: 780,
    height: 104,
    visible: false,
    text: '自动流程 0 次人工转交：表单触发 → 规则路由 → 并行审批 → 自动回写 CRM → 推送结果通知。',
    padding: 16,
    background: { type: 'solid', color: '#E8F7F4' },
    radius: 18,
    style: { fontSize: 22, color: '#13544D', lineHeight: 1.5, valign: 'middle' },
  });

  // 底部前后对比数据条
  const countOld = t({
    id: 'fp-p-count-old',
    x: 380,
    y: 18,
    width: 250,
    height: 60,
    text: '4.5 小时',
    counter: { from: 0, to: 4.5, decimals: 1, separator: false, prefix: '', suffix: ' 小时' },
    style: { fontSize: 46, fontWeight: 800, color: '#FF9C84', lineHeight: 1.3, valign: 'middle' },
  });
  const countNew = t({
    id: 'fp-p-count-new',
    x: 716,
    y: 14,
    width: 280,
    height: 68,
    text: '18 分钟',
    counter: { from: 0, to: 18, decimals: 0, separator: false, prefix: '', suffix: ' 分钟' },
    style: { fontSize: 54, fontWeight: 800, color: MINT, lineHeight: 1.25, valign: 'middle' },
  });
  const spark = icon({ x: 1550, y: 28, width: 40, height: 40, icon: 'sparkles', color: MARIGOLD, strokeWidth: 2 });
  const strip = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 1680,
        height: 96,
        fill: { type: 'linear', color: '#10262B', color2: INK, angle: 135 },
        radius: 24,
      }),
      t({
        x: 42,
        y: 24,
        width: 300,
        height: 48,
        text: '平均处理时长',
        style: { fontSize: 26, fontWeight: 600, color: '#B8D8D3', lineHeight: 1.3, valign: 'middle' },
      }),
      countOld,
      icon({ x: 650, y: 28, width: 40, height: 40, icon: 'arrowRight', color: MINT, strokeWidth: 2 }),
      countNew,
      t({
        x: 1160,
        y: 24,
        width: 320,
        height: 48,
        text: '效率提升 15 倍',
        background: { type: 'solid', color: '#16343A' },
        radius: 24,
        style: { fontSize: 24, fontWeight: 700, color: MARIGOLD, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      spark,
    ],
    { id: 'fp-p-strip', name: '前后对比数据条', x: 120, y: 868, width: 1680, height: 96 },
  );

  const navHint = t({
    id: 'fp-p-navhint',
    name: '快捷键提示',
    x: 1520,
    y: 204,
    width: 280,
    height: 30,
    visible: false,
    text: '快捷键：1 回封面 · 2 看产品界面',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = t({
    id: 'fp-p-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.02 / 30 · FlowPilot 产品功能演示 · 4.5 小时 → 18 分钟为 6 个团队平均值（示例数据）',
    style: { fontSize: 17, color: '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });

  // 按钮与数据条的悬停、按压、双击反馈
  const navPop = animate(btnNext, 'pop', { trigger: 'click' });
  const stripPulse = animate(strip, 'pulse');
  interact(btnNext, 'hoverEnter', [act.show('fp-p-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-p-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-p-btn-next', navPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-p-btn-next', navPop.id, true)]);
  interact(toggleOld, 'pressDown', [act.play('fp-p-toggle-old', toggleOldPop.id)]);
  interact(toggleOld, 'pressUp', [act.stop('fp-p-toggle-old', toggleOldPop.id, true)]);
  interact(toggleNew, 'pressDown', [act.play('fp-p-toggle-new', toggleNewPop.id)]);
  interact(toggleNew, 'pressUp', [act.stop('fp-p-toggle-new', toggleNewPop.id, true)]);
  interact(strip, 'doubleClick', [act.play('fp-p-strip', stripPulse.id), act.audio('fp-asset-chime')]);
  interact(p, 'keyDown', [act.goto('fp-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-product')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('fp-p-detail-old', 'fade'),
    act.hide('fp-p-detail-new', 'fade'),
    act.hide('fp-p-navhint', 'fade'),
  ]);

  p.nodes.push(kicker, title, subtitle, btnNext, oldCard, newCard, toggleOld, toggleNew, detailOld, detailNew, strip, navHint, foot);

  // 入场动效
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 180 });
  animate(oldCard, 'slideInLeft', { startMode: 'delay', delay: 280 });
  animate(newCard, 'slideInRight', { startMode: 'delay', delay: 360 });
  animate(toggleOld, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(toggleNew, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 600, duration: 520 });
  animate(countOld, 'counterUp', { startMode: 'delay', delay: 1000, duration: 1400 });
  animate(countNew, 'counterUp', { startMode: 'delay', delay: 1100, duration: 1400 });
  animate(spark, 'breathe', { startMode: 'delay', delay: 900, duration: 2400 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 760 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页用左右对比讲清价值落差：左边「人工流转」的痛点是节点容易漏、审批卡住、数据靠手抄，6 个交接点每个都要等人；右边「FlowPilot 自动流转」从触发、并行审批到自动回写全程不需要人工转交，形成 0 次人工转交的闭环。两个按钮可分别展开细节面板，点击按钮或按回车都行；底部数据条用 4.5 小时到 18 分钟的变化把「快」变成可感知的数字，效率提升 15 倍：同样一条流程，过去要跨半天，现在一杯咖啡的工夫就能完成。',
    goal: '让听众在 30 秒内感到「人工流转」与「自动流转」的差距，并把效率提升 15 倍这个结论钉在数字上。',
    points: [
      '人工流转的三个典型卡点：节点容易漏、负责人不在卡在半路、数据靠人工抄录到表格与 CRM。',
      'FlowPilot 自动流转的三个动作：触发后自动分派、条件分支与并行审批、结果自动回写并全程留痕。',
      '平均处理时长从 4.5 小时降到 18 分钟，效率提升 15 倍；数据为 6 个团队平均值（示例数据）。',
    ],
    question: '你们团队最常见的「等审批」场景是哪一个？如果审批人不在，现在流程会怎么走？',
    answer: '参考答案：邮件或群消息催办、口头确认、事后补单；这些都可以交给自动分派与超时升级规则。',
    operation: '点击「展开人工流程细节」与「展开自动流程细节」切换两个说明面板；鼠标悬停在按钮上会有弹跳反馈，双击底部数据条可播放提示音；按 1 回到封面，按 2 进入产品界面。',
    transition: '知道了差距，我们来看看 FlowPilot 的真实工作台长什么样。',
  });
  const pageBadge = extBadge('fp-p-pagenum', 2, false);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 3 页：产品界面模拟（深色）
function buildProductPage(): Page {
  const p = page(
    'fp-product',
    '产品界面模拟',
    { type: 'gradient', color: INK, color2: INK_2, angle: 150 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-u-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '02 · 产品界面',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-u-title',
    x: 120,
    y: 132,
    width: 1300,
    height: 80,
    text: '一个工作台，看清每一条流程',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const btnNext = btn({
    id: 'fp-u-btn-next',
    x: 1500,
    y: 136,
    width: 300,
    height: 64,
    label: '查看运行流程',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-flow')]);

  // 浏览器窗口：顶栏与内容区（分组内全部使用相对坐标）
  const barTop = shape('roundRect', { x: 0, y: 0, width: 1680, height: 64, fill: { type: 'solid', color: '#15343B' }, radius: 28 });
  const barFill = shape('rect', { x: 0, y: 32, width: 1680, height: 32, fill: { type: 'solid', color: '#15343B' }, radius: 0 });
  const bodyBg = shape('roundRect', {
    x: 0,
    y: 64,
    width: 1680,
    height: 616,
    fill: { type: 'solid', color: '#0C2025' },
    stroke: { color: '#2A5057', width: 2 },
    radius: 28,
  });
  const dot1 = shape('ellipse', { x: 40, y: 24, width: 16, height: 16, fill: { type: 'solid', color: CORAL } });
  const dot2 = shape('ellipse', { x: 68, y: 24, width: 16, height: 16, fill: { type: 'solid', color: MARIGOLD } });
  const dot3 = shape('ellipse', { x: 96, y: 24, width: 16, height: 16, fill: { type: 'solid', color: MINT } });
  const url = t({
    x: 540,
    y: 14,
    width: 600,
    height: 36,
    text: 'app.flowpilot.example/workspace',
    background: { type: 'solid', color: '#08181C' },
    radius: 18,
    style: { fontFamily: MONO, fontSize: 18, color: MUTED_DARK, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  // 侧边导航
  const hsNav = hotspot({
    id: 'fp-u-hs-nav',
    x: 32,
    y: 480,
    width: 44,
    height: 44,
    label: '模板中心',
    tip: '内置 60+ 行业流程模板，覆盖市场、财务、客服等场景，一键启用并按角色自动分派。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 300,
  });
  const sidebar = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 240, height: 568, fill: { type: 'solid', color: '#12303A' }, radius: 20 }),
      icon({ x: 20, y: 22, width: 32, height: 32, icon: 'sparkles', color: MINT, strokeWidth: 2 }),
      t({ x: 62, y: 22, width: 160, height: 36, text: 'FlowPilot', style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.2 } }),
      shape('roundRect', { x: 12, y: 84, width: 216, height: 52, fill: { type: 'solid', color: '#1B4650' }, radius: 14 }),
      icon({ x: 30, y: 98, width: 24, height: 24, icon: 'home', color: MINT, strokeWidth: 2 }),
      t({ x: 66, y: 94, width: 130, height: 32, text: '工作台', style: { fontSize: 20, fontWeight: 600, color: CREAM, lineHeight: 1.3 } }),
      icon({ x: 30, y: 158, width: 24, height: 24, icon: 'zap', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 154, width: 130, height: 32, text: '流程', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      icon({ x: 30, y: 218, width: 24, height: 24, icon: 'users', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 214, width: 130, height: 32, text: '客户', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      icon({ x: 30, y: 278, width: 24, height: 24, icon: 'chartBar', color: '#8FBDB7', strokeWidth: 2 }),
      t({ x: 66, y: 274, width: 130, height: 32, text: '报表', style: { fontSize: 20, color: '#B8D8D3', lineHeight: 1.3 } }),
      hsNav,
    ],
    { id: 'fp-u-sidebar', name: '侧边导航', x: 24, y: 88, width: 240, height: 568 },
  );

  // 主区标题与运行状态
  const heading = t({
    x: 288,
    y: 88,
    width: 360,
    height: 42,
    text: '工作台概览',
    style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.25 },
  });
  const sub = t({
    x: 288,
    y: 132,
    width: 360,
    height: 28,
    text: '全部流程实时状态',
    style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
  });
  const badge = t({
    x: 1404,
    y: 88,
    width: 240,
    height: 44,
    text: '● 自动化运行中',
    background: { type: 'solid', color: '#123B3A' },
    radius: 22,
    style: { fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  // 三张流程卡片（含一个进度热点）
  const c1 = workflowCard({
    id: 'fp-u-card1',
    x: 288,
    title: '新客户入驻',
    desc: '表单提交 → 资质审核 → 开通账号',
    iconName: 'user',
    accent: MARIGOLD,
    percent: 82,
    duration: '6 分钟',
    hotspot: {
      id: 'fp-u-hs-progress',
      label: '实时进度',
      tip: '每张卡片实时展示流程进度与平均耗时，卡点环节一目了然。',
      color: MINT,
    },
  });
  const c2 = workflowCard({
    id: 'fp-u-card2',
    x: 746,
    title: '合同审批',
    desc: '提交合同 → 法务并联 → 电子签章',
    iconName: 'file',
    accent: MINT,
    percent: 64,
    duration: '3 分钟',
  });
  const c3 = workflowCard({
    id: 'fp-u-card3',
    x: 1204,
    title: '月度经营报表',
    desc: '汇总数据 → 生成报表 → 邮件分发',
    iconName: 'chartBar',
    accent: CORAL,
    percent: 45,
    duration: '12 分钟',
  });

  // 运行日志条
  const hsLog = hotspot({
    id: 'fp-u-hs-log',
    x: 1296,
    y: 44,
    width: 44,
    height: 44,
    label: '实时日志',
    tip: '所有自动化步骤均写入运行日志，异常自动告警并支持断点重试。',
    color: CORAL,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 280,
  });
  const log = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1368, height: 164, fill: { type: 'solid', color: '#10282E' }, radius: 20 }),
      t({
        x: 24,
        y: 14,
        width: 1120,
        height: 140,
        text: '10:42:08  新客户入驻 · 步骤 3/4 已自动回写 CRM\n10:41:52  合同审批 · 法务节点已自动通过\n10:41:30  月度经营报表 · 已汇总 12 个数据源\n10:41:12  FlowPilot 引擎 · 今日已自动处理 1,284 个节点',
        style: { fontFamily: MONO, fontSize: 20, color: '#8FBDB7', lineHeight: 1.65 },
      }),
      hsLog,
    ],
    { id: 'fp-u-log', name: '运行日志', x: 288, y: 452, width: 1368, height: 164 },
  );

  const browser = group(
    [barTop, barFill, bodyBg, dot1, dot2, dot3, url, sidebar, heading, sub, badge, c1.card, c2.card, c3.card, log],
    { id: 'fp-u-browser', name: '浏览器窗口模拟', x: 120, y: 260, width: 1680, height: 680 },
  );

  const navHint = t({
    id: 'fp-u-navhint',
    name: '快捷键提示',
    x: 1500,
    y: 208,
    width: 300,
    height: 30,
    visible: false,
    text: '快捷键：1 看痛点 · 2 进核心流程',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = t({
    id: 'fp-u-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.03 / 30 · FlowPilot 产品功能演示 · 界面为演示模拟，指标为示例数据',
    style: { fontSize: 17, color: '#6F9893', lineHeight: 1.3, valign: 'middle' },
  });

  const navPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'hoverEnter', [act.show('fp-u-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-u-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-u-btn-next', navPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-u-btn-next', navPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(p, 'keyDown', [act.goto('fp-problem')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-flow')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-u-navhint', 'fade')]);

  p.nodes.push(kicker, title, btnNext, browser, navHint, foot);

  // 入场动效：窗口淡入，内部元素依次错峰
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 160 });
  animate(browser, 'fadeIn', { startMode: 'delay', delay: 220, duration: 520 });
  animate(sidebar, 'slideInLeft', { startMode: 'delay', delay: 340, duration: 560 });
  animate(heading, 'fadeIn', { startMode: 'delay', delay: 320 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 360 });
  animate(badge, 'pulseLoop', { startMode: 'delay', delay: 700, duration: 1800 });
  animate(c1.card, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(c2.card, 'riseIn', { startMode: 'delay', delay: 480 });
  animate(c3.card, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(c1.bar, 'barFill', { startMode: 'delay', delay: 820, duration: 1100 });
  animate(c2.bar, 'barFill', { startMode: 'delay', delay: 900, duration: 1100 });
  animate(c3.bar, 'barFill', { startMode: 'delay', delay: 980, duration: 1100 });
  animate(log, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 740 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页模拟 FlowPilot 的真实工作台。左侧导航是工作台、流程、客户、报表四个入口；主区三张流程卡片分别展示新客户入驻、合同审批和月度经营报表的实时运行状态与进度；底部日志条滚动展示引擎自动执行的每一步。三个热点可点击查看说明：模板中心、实时进度与实时日志。强调「可视化 + 可追溯」是管理者的安全感来源：进度条在 82%、64%、45% 的位置跳动，日志精确到秒，任何一步都能回放。',
    goal: '让听众看到产品不是概念：一个工作台同时监控多条流程，状态、耗时与日志都实时可见。',
    points: [
      '工作台首页用卡片呈现每条流程的完成度与平均耗时，异常卡点一眼可见。',
      '内置 60+ 行业流程模板，覆盖市场、财务、客服等场景，一键启用并按角色自动分派。',
      '所有自动化步骤写入运行日志，异常自动告警并支持断点重试，满足管理者对可追溯的要求。',
    ],
    question: '如果一条流程卡在法务审批，你希望系统先提醒谁？提醒里应该包含哪些信息？',
    answer: '参考答案：先提醒当前责任人，超时升级到其上级；提醒里应含流程名、当前节点、已等待时长与一键处理入口。',
    operation: '依次点击「模板中心」「实时进度」「实时日志」三个热点查看说明；悬停右上角「查看运行流程」按钮会出现快捷键提示，双击可播放提示音；按 1 回痛点页，按 2 进入核心流程。',
    transition: '界面只是结果，真正让流程跑起来的是背后的三步机制——我们往下拆解。',
  });
  const pageBadge = extBadge('fp-u-pagenum', 3, true);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}
// 第 4 页：核心流程（浅色）
function buildFlowPage(): Page {
  const p = page(
    'fp-flow',
    '核心流程',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-f-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '03 · 核心流程',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-f-title',
    x: 120,
    y: 132,
    width: 1260,
    height: 80,
    text: '三步，让流程自己跑起来',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-f-sub',
    x: 120,
    y: 224,
    width: 1200,
    height: 44,
    text: '从事件触发到结果交付，每一步都可视、可控、可回溯。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-f-btn-next',
    x: 1520,
    y: 132,
    width: 280,
    height: 64,
    label: '查看数据成效',
    icon: 'chartLine',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-metrics')]);

  // 三步流程卡片
  const step1 = stepCard({
    id: 'fp-f-step1',
    x: 120,
    num: '01',
    title: '触发',
    body: '表单、邮件、Webhook 或定时任务，一键接入并建立上下文。',
    iconName: 'zap',
    accent: '#B98412',
    tint: '#FFF3D9',
  });
  const step2 = stepCard({
    id: 'fp-f-step2',
    x: 740,
    num: '02',
    title: '编排',
    body: '拖拽定义分支与并行审批，按角色自动分派，规则实时生效。',
    iconName: 'layers',
    accent: '#128C7E',
    tint: '#E2F6F2',
  });
  const step3 = stepCard({
    id: 'fp-f-step3',
    x: 1360,
    num: '03',
    title: '交付',
    body: '自动回写 CRM、生成报表并推送通知，全过程留痕可追溯。',
    iconName: 'send',
    accent: '#D95B3A',
    tint: '#FFEDE6',
  });

  // 连接箭头
  const arrow1 = shape('arrow', {
    id: 'fp-f-arrow1',
    name: '步骤箭头一',
    x: 590,
    y: 418,
    width: 120,
    height: 28,
    fill: { type: 'none' },
    stroke: { color: TEAL, width: 4, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });
  const arrow2 = shape('arrow', {
    id: 'fp-f-arrow2',
    name: '步骤箭头二',
    x: 1210,
    y: 418,
    width: 120,
    height: 28,
    fill: { type: 'none' },
    stroke: { color: TEAL, width: 4, opacity: 1 },
    arrowStart: false,
    arrowEnd: true,
  });

  // 步骤详情标签页
  const detail = tabs({
    id: 'fp-f-tabs',
    name: '步骤详情',
    x: 120,
    y: 618,
    width: 1680,
    height: 330,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'fp-f-tab-1',
        label: '01 触发',
        icon: 'zap',
        title: '事件接入，一秒响应',
        body: '支持表单、邮件、Webhook、定时任务与第三方应用事件，自动解析字段并建立流程上下文；每个触发源都可以单独配置校验规则与权限边界。',
      },
      {
        id: 'fp-f-tab-2',
        label: '02 编排',
        icon: 'layers',
        title: '可视化编排，规则驱动',
        body: '在画布上拖拽节点即可定义条件分支、并行审批与超时提醒；按角色自动分派责任人，规则变更无需开发即可即时生效。',
      },
      {
        id: 'fp-f-tab-3',
        label: '03 交付',
        icon: 'send',
        title: '自动交付，全程留痕',
        body: '流程完成后自动回写 CRM 与数据仓库，生成报表并推送消息；每一步执行都写入日志，异常自动告警并支持断点重试。',
      },
    ],
    style: {
      accent: TEAL,
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      tabBg: '#E8F0EE',
      activeTabColor: '#0F5F56',
      tabColor: MUTED_LIGHT,
      titleColor: INK,
      bodyColor: '#3B4D49',
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 21,
      titleSize: 28,
      tabSize: 20,
    },
  });

  const navHint = t({
    id: 'fp-f-navhint',
    name: '快捷键提示',
    x: 1520,
    y: 204,
    width: 280,
    height: 30,
    visible: false,
    text: '快捷键：1 看产品界面 · 2 看数据成效',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = t({
    id: 'fp-f-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.04 / 30 · FlowPilot 产品功能演示 · 触发 → 编排 → 交付 三步闭环',
    style: { fontSize: 17, color: '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });

  const navPop = animate(btnNext, 'pop', { trigger: 'click' });
  const step1Pop = animate(step1, 'pop');
  const step2Pop = animate(step2, 'pop');
  const step3Pop = animate(step3, 'pop');
  interact(btnNext, 'hoverEnter', [act.show('fp-f-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-f-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-f-btn-next', navPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-f-btn-next', navPop.id, true)]);
  interact(step1, 'pressDown', [act.play('fp-f-step1', step1Pop.id)]);
  interact(step1, 'pressUp', [act.stop('fp-f-step1', step1Pop.id, true)]);
  interact(step2, 'pressDown', [act.play('fp-f-step2', step2Pop.id)]);
  interact(step2, 'pressUp', [act.stop('fp-f-step2', step2Pop.id, true)]);
  interact(step3, 'pressDown', [act.play('fp-f-step3', step3Pop.id)]);
  interact(step3, 'pressUp', [act.stop('fp-f-step3', step3Pop.id, true)]);
  interact(detail, 'doubleClick', [act.audio('fp-asset-chime')]);
  interact(p, 'keyDown', [act.goto('fp-product')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-metrics')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-f-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, step1, step2, step3, arrow1, arrow2, detail, navHint, foot);

  // 入场动效与点击弹跳
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 200 });
  animate(step1, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(step2, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(step3, 'riseIn', { startMode: 'delay', delay: 500 });
  animate(arrow1, 'drawLine', { startMode: 'delay', delay: 470, duration: 560 });
  animate(arrow2, 'drawLine', { startMode: 'delay', delay: 650, duration: 560 });
  animate(detail, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 820 });

  richNotes(p, {
    minutes: 3,
    script:
      '核心流程用三步讲清楚产品怎么工作：触发、编排、交付。上方三张卡片之间用箭头串联，点击任意卡片会轻微弹跳提示；下方标签页可分别查看每一步的能力细节——多源事件接入、可视化规则编排、自动回写与全程留痕。讲这一页时强调「无需开发，业务人员自己就能改规则」：触发支持表单、邮件、Webhook、定时任务与第三方应用事件；编排用拖拽定义条件分支、并行审批与超时提醒；交付阶段自动回写 CRM 与数据仓库，并推送消息与报表。',
    goal: '把 FlowPilot 的工作机制压缩成听众能复述的三步：触发、编排、交付。',
    points: [
      '触发：表单、邮件、Webhook、定时任务与第三方应用事件统一接入，自动解析字段并建立流程上下文。',
      '编排：画布拖拽定义条件分支、并行审批与超时提醒，按角色自动分派责任人，规则变更即时生效。',
      '交付：流程完成后自动回写 CRM 与数据仓库、生成报表并推送消息，每一步执行写入日志并支持断点重试。',
    ],
    question: '哪一步最适合业务人员自己动手改？为什么？',
    answer: '参考答案：编排。分支规则、审批人和超时提醒都在可视化画布上配置，不需要开发排期，改完即时生效。',
    operation: '点击上方三张步骤卡可触发弹跳；点击下方标签页切换三步详情；双击标签页可播放提示音；按 1 回产品界面，按 2 进入数据成效。',
    board: '板书三步：触发（事件进来）→ 编排（规则分流）→ 交付（结果回去并留痕）。',
    transition: '机制清楚了，接下来用上线 6 个月的真实数据说话。',
  });
  const pageBadge = extBadge('fp-f-pagenum', 4, false);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 5 页：数据成效（深色 + 深色图表色板）
function buildMetricsPage(): Page {
  const p = page(
    'fp-metrics',
    '数据成效',
    { type: 'gradient', color: INK, color2: INK_2, angle: 150 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-m-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '04 · 数据成效',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-m-title',
    x: 120,
    y: 132,
    width: 1300,
    height: 80,
    text: '上线 6 个月，效率被重新定义',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const btnNext = btn({
    id: 'fp-m-btn-next',
    x: 1500,
    y: 128,
    width: 300,
    height: 64,
    label: '听听客户怎么说',
    icon: 'message',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-voices')]);

  // 三个 KPI 指标卡
  const kpi1 = kpiCard({
    id: 'fp-m-kpi1',
    x: 120,
    label: '流程自动化率',
    text: '78%',
    to: 78,
    decimals: 0,
    prefix: '',
    suffix: '%',
    note: '较上线前 +41 个百分点',
    color: MINT,
    color2: '#B7F0E4',
    percent: 78,
  });
  const kpi2 = kpiCard({
    id: 'fp-m-kpi2',
    x: 690,
    label: '平均交付周期',
    text: '-62%',
    to: 62,
    decimals: 0,
    prefix: '-',
    suffix: '%',
    note: '较上线前缩短 3.2 天',
    color: MARIGOLD,
    color2: '#FFE1A3',
    percent: 62,
  });
  const kpi3 = kpiCard({
    id: 'fp-m-kpi3',
    x: 1260,
    label: '客户满意度',
    text: '4.8/5',
    to: 4.8,
    decimals: 1,
    prefix: '',
    suffix: '/5',
    note: 'NPS 提升至 71',
    color: CORAL,
    color2: '#FFC2B0',
    percent: 96,
  });

  // 柱状图：上线 6 个月交付天数变化
  const trend = chart({
    id: 'fp-m-chart',
    name: '效率变化图表',
    x: 120,
    y: 492,
    width: 920,
    height: 460,
    chartType: 'bar',
    title: '上线 6 个月效率变化（平均交付天数）',
    categories: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月'],
    series: [
      { name: '传统人工流程', values: [6.3, 5.7, 5.4, 5.0, 4.8, 4.5], color: CHART_PALETTE_DARK[0] },
      { name: 'FlowPilot 客户', values: [5.2, 4.1, 3.3, 2.8, 2.3, 2.0], color: CHART_PALETTE_DARK[1] },
    ],
    options: {
      palette: [...CHART_PALETTE_DARK],
      showLegend: true,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: true,
      valuePrefix: '',
      valueSuffix: ' 天',
      fontSize: 16,
      titleSize: 24,
      titleColor: CREAM,
      textColor: '#B8D8D3',
      axisColor: '#3B666C',
      gridColor: '#1E3F45',
      barRadius: 8,
      donutInner: 0.58,
      background: '#11292F',
      radius: 24,
      padding: 28,
      legendPosition: 'top',
    },
  });

  // 团队前后对比表格
  const compare = table({
    id: 'fp-m-table',
    name: '团队前后对比',
    x: 1072,
    y: 492,
    width: 728,
    height: 300,
    columns: ['团队', '流程指标', '使用前', '使用后', '变化'],
    rows: [
      ['市场团队', '活动上线周期', '6.4 小时', '1.8 小时', '-72%'],
      ['财务团队', '报销审批时长', '3.5 天', '0.9 天', '-74%'],
      ['客服团队', '工单首响时间', '42 分钟', '9 分钟', '-79%'],
    ],
    columnWeights: [1.1, 1.55, 1.05, 1.05, 0.85],
    style: {
      headerBg: '#15373F',
      headerColor: MINT,
      rowBg: '#10262B',
      altRowBg: '#13303A',
      borderColor: '#234A52',
      borderWidth: 1,
      textColor: '#D8ECE8',
      fontSize: 18,
      headerFontSize: 18,
      paddingX: 18,
      rowHeight: 78,
      headerHeight: 60,
      radius: 20,
      align: 'left',
    },
  });

  const insight = t({
    id: 'fp-m-insight',
    name: '阶段结论',
    x: 1072,
    y: 816,
    width: 728,
    height: 120,
    text: '上线 6 个月，3 个团队的平均交付周期从 5.2 天降至 2.0 天，自动化率稳定在 78%。',
    padding: 20,
    background: { type: 'solid', color: '#12303A' },
    radius: 20,
    style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
  });
  const chartHotspot = hotspot({
    id: 'fp-m-hs-chart',
    name: '图表说明热点',
    x: 980,
    y: 908,
    width: 44,
    height: 44,
    label: '图表说明',
    tip: '图表为上线 6 个月的平均交付天数：传统人工流程从 6.3 天降到 4.5 天，FlowPilot 客户从 5.2 天降到 2.0 天（示例数据）。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const navHint = t({
    id: 'fp-m-navhint',
    name: '快捷键提示',
    x: 1500,
    y: 204,
    width: 300,
    height: 30,
    visible: false,
    text: '快捷键：1 看核心流程 · 2 听客户之声',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = t({
    id: 'fp-m-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.05 / 30 · FlowPilot 产品功能演示 · 数据来源：客户 6 个月使用统计（示例数据）',
    style: { fontSize: 17, color: '#6F9893', lineHeight: 1.3, valign: 'middle' },
  });

  const navPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'hoverEnter', [act.show('fp-m-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-m-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-m-btn-next', navPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-m-btn-next', navPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-chime')]);
  interact(insight, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(p, 'keyDown', [act.goto('fp-flow')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-voices')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-m-navhint', 'fade')]);

  p.nodes.push(kicker, title, btnNext, kpi1.card, kpi2.card, kpi3.card, trend, compare, insight, chartHotspot, navHint, foot);

  // 入场动效
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 140 });
  animate(kpi1.card, 'riseIn', { startMode: 'delay', delay: 240 });
  animate(kpi2.card, 'riseIn', { startMode: 'delay', delay: 320 });
  animate(kpi3.card, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(kpi1.counter, 'counterUp', { startMode: 'delay', delay: 520, duration: 1500 });
  animate(kpi2.counter, 'counterUp', { startMode: 'delay', delay: 600, duration: 1500 });
  animate(kpi3.counter, 'counterUp', { startMode: 'delay', delay: 680, duration: 1500 });
  animate(kpi1.bar, 'barFill', { startMode: 'delay', delay: 640, duration: 1200 });
  animate(kpi2.bar, 'barFill', { startMode: 'delay', delay: 720, duration: 1200 });
  animate(kpi3.bar, 'barFill', { startMode: 'delay', delay: 800, duration: 1200 });
  animate(trend, 'chartReveal', { startMode: 'delay', delay: 560, duration: 1200 });
  animate(compare, 'slideInRight', { startMode: 'delay', delay: 640 });
  animate(insight, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(chartHotspot, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 900 });

  richNotes(p, {
    minutes: 3,
    script:
      '用三个硬指标开场：流程自动化率 78%、平均交付周期下降 62%、客户满意度 4.8/5，数字会随入场滚动到目标值。左侧柱状图对比传统人工流程与 FlowPilot 客户在 6 个月内的平均交付天数，差距从 1.1 天拉大到 2.5 天：1 月时 6.3 天对 5.2 天，到 6 月已经变成 4.5 天对 2.0 天；右侧表格列出市场、财务、客服三个团队的具体指标变化，说明成效并非来自单一场景——市场活动上线周期缩短 72%、财务报销审批时长缩短 74%、客服工单首响时间缩短 79%。',
    goal: '用一组可核对的数字证明 FlowPilot 的长期价值，并说明成效来自多个团队的共同验证。',
    points: [
      '三个核心指标：流程自动化率 78%、平均交付周期下降 62%、客户满意度 4.8/5。',
      '柱状图显示传统人工流程 6 个月仅从 6.3 天降到 4.5 天，FlowPilot 客户则从 5.2 天降到 2.0 天，差距由 1.1 天扩大到 2.5 天。',
      '市场、财务、客服三个团队分别取得 72%、74%、79% 的周期缩短，成效覆盖多个业务场景（示例数据）。',
    ],
    question: '如果只允许你向上级汇报一个指标来证明自动化有效，你会选自动化率还是交付周期？为什么？',
    answer: '参考答案：交付周期更贴近业务结果、老板更有体感；自动化率适合解释「是否真的跑起来了」，两者可以配合使用。',
    operation: '入场时数字会自动滚动；鼠标悬停右上角「听听客户怎么说」会出现快捷键提示，双击可播放提示音；双击右下角结论卡也可听到提示音；按 1 回核心流程，按 2 进入客户之声。',
    transition: '数据背后是一个个具体团队，下面听听他们自己怎么说。',
  });
  const pageBadge = extBadge('fp-m-pagenum', 5, true);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}
// 第 6 页：客户之声（浅色，翻转卡片）
function buildVoicesPage(): Page {
  const p = page(
    'fp-voices',
    '客户之声',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideRight', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-v-kicker',
    x: 120,
    y: 92,
    width: 420,
    height: 34,
    text: '05 · 客户之声',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-v-title',
    x: 120,
    y: 132,
    width: 1400,
    height: 80,
    text: '他们已经把流程交给 FlowPilot',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-v-sub',
    x: 120,
    y: 224,
    width: 1300,
    height: 44,
    text: '来自制造、零售与互联网团队的 3 个落地故事，点击卡片查看成果。',
    style: { fontSize: 26, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnTrial = btn({
    id: 'fp-v-btn-trial',
    x: 1540,
    y: 128,
    width: 260,
    height: 64,
    label: '开始试用',
    icon: 'rocket',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnTrial, 'click', [act.setVar('fp_trial_clicked', 'yes'), act.goto('fp-cases')]);

  // 三张翻转卡片：正面是客户原声，背面是落地成果
  const card1 = flip({
    id: 'fp-v-flip1',
    name: '制造客户案例',
    x: 120,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '华东精密制造',
      body: '「审批卡在邮箱里，交期一拖再拖。」\n\n运营总监 陈磊',
      background: '#FFFFFF',
      color: INK,
      accent: TEAL,
    },
    back: {
      title: '交付周期 -68%',
      body: '上线 3 个月，采购与排产审批全面自动化，平均交付周期从 5.2 天缩短至 1.7 天。',
      background: INK,
      color: CREAM,
      accent: MINT,
    },
  });

  const card2 = flip({
    id: 'fp-v-flip2',
    name: '零售客户案例',
    x: 710,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '星野零售',
      body: '「200 家门店补货单，全靠人工汇总。」\n\n供应链负责人 林薇',
      background: '#FFFFFF',
      color: INK,
      accent: '#B98412',
    },
    back: {
      title: '补货效率 +3.4 倍',
      body: '补货单自动汇总与分派，门店缺货率下降 41%，区域经理每天节省 2.5 小时。',
      background: MARIGOLD,
      color: INK,
      accent: INK,
    },
  });

  const card3 = flip({
    id: 'fp-v-flip3',
    name: '互联网客户案例',
    x: 1300,
    y: 304,
    width: 500,
    height: 470,
    radius: 26,
    titleSize: 34,
    bodySize: 22,
    hint: '点击卡片 · 查看成果',
    front: {
      title: '云帆科技',
      body: '「客户入驻要走 9 个系统，体验太差。」\n\n客户成功副总裁 周远',
      background: '#FFFFFF',
      color: INK,
      accent: '#D95B3A',
    },
    back: {
      title: '入驻时长 18 分钟',
      body: '新客户入驻流程全自动串联，开通时长从 4.5 小时降至 18 分钟，NPS 提升 23。',
      background: CORAL,
      color: INK,
      accent: INK,
    },
  });

  const hint = t({
    id: 'fp-v-hint',
    x: 120,
    y: 820,
    width: 1100,
    height: 40,
    text: '点击任意卡片翻转，查看行业落地成果与关键数据',
    style: { fontSize: 22, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const footnote = t({
    id: 'fp-v-footnote',
    x: 120,
    y: 876,
    width: 1100,
    height: 34,
    text: '数据来源：客户实际使用统计（2026 年 1—6 月），已获授权展示。',
    style: { fontSize: 20, color: '#6B7F7B', lineHeight: 1.3 },
  });
  const navHint = t({
    id: 'fp-v-navhint',
    name: '快捷键提示',
    x: 1540,
    y: 200,
    width: 260,
    height: 30,
    visible: false,
    text: '下一页：客户案例（按 2 直达）',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const dataHotspot = hotspot({
    id: 'fp-v-hs-data',
    name: '数据口径热点',
    x: 1712,
    y: 840,
    width: 44,
    height: 44,
    label: '数据口径',
    tip: '案例数据来自客户 2026 年 1—6 月实际使用统计（演示示例），已获授权展示；具体口径与统计周期可在附录中查看。',
    color: TEAL,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const foot = t({
    id: 'fp-v-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.06 / 30 · FlowPilot 产品功能演示 · 客户之声：制造 / 零售 / 互联网',
    style: { fontSize: 17, color: '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });

  const trialPop = animate(btnTrial, 'pop', { trigger: 'click' });
  interact(btnTrial, 'hoverEnter', [act.show('fp-v-navhint', 'fade')]);
  interact(btnTrial, 'hoverLeave', [act.hide('fp-v-navhint', 'fade')]);
  interact(btnTrial, 'pressDown', [act.play('fp-v-btn-trial', trialPop.id)]);
  interact(btnTrial, 'pressUp', [act.stop('fp-v-btn-trial', trialPop.id, true)]);
  interact(btnTrial, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(p, 'keyDown', [act.goto('fp-metrics')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-cases')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-v-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnTrial, card1, card2, card3, hint, footnote, navHint, dataHotspot, foot);

  // 入场动效：三张卡片由小变大依次出现
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnTrial, 'slideInRight', { startMode: 'delay', delay: 200 });
  animate(card1, 'zoomIn', { startMode: 'delay', delay: 300 });
  animate(card2, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(card3, 'zoomIn', { startMode: 'delay', delay: 580 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(footnote, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(dataHotspot, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 940 });

  richNotes(p, {
    minutes: 3,
    script:
      '客户之声选制造、零售、互联网三个行业各一张翻转卡片：正面是客户原话和身份，背面是量化成果。华东精密制造交付周期缩短 68%，星野零售补货效率提升 3.4 倍，云帆科技客户入驻时长降到 18 分钟。可以现场点击卡片翻转，制造「揭秘」节奏；讲的时候先读正面原话，让听众猜背后的数字，再翻面公布。右上角「开始试用」会记录试用意向，并进入下一页的客户案例深挖；右下角「数据口径」热点可补充说明数据来源。',
    goal: '用三句客户原话建立信任，再用三个量化成果把信任落到数字上。',
    points: [
      '华东精密制造：采购与排产审批自动化，交付周期从 5.2 天缩短至 1.7 天，降幅 68%。',
      '星野零售：200 家门店补货单自动汇总与分派，缺货率下降 41%，补货效率提升 3.4 倍。',
      '云帆科技：9 个系统开通步骤自动串联，入驻时长从 4.5 小时降至 18 分钟，NPS 提升 23。',
    ],
    question: '这三家客户分别来自制造、零售、互联网，它们被自动化的共同环节是什么？',
    answer: '参考答案：都是「跨人、跨系统的重复流转」——审批交接、单据汇总、系统开通，人只负责判断而非搬运。',
    operation: '点击三张卡片翻转查看成果；右上角「开始试用」会写入试用意向变量并跳转到客户案例页；悬停按钮显示提示，双击可播放提示音；按 1 回数据成效，按 2 直达客户案例。',
    transition: '三个行业的三张卡片只是开场，下一页我们把三个团队的做法拆得更细。',
  });
  const pageBadge = extBadge('fp-v-pagenum', 6, false);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 7 页：客户案例（深色：三张翻转卡 + 指标数字 + 连线配对 + 看板示意图）
function buildCasesPage(): Page {
  const p = page(
    'fp-cases',
    '客户案例',
    { type: 'gradient', color: INK, color2: INK_2, angle: 155 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-cs-kicker',
    name: '章节眉标',
    x: 120,
    y: 88,
    width: 520,
    height: 34,
    text: '06 · 客户案例',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-cs-title',
    name: '页面标题',
    x: 120,
    y: 128,
    width: 1260,
    height: 80,
    text: '三个团队的真实 90 天：流程自己跑，人做判断',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-cs-sub',
    name: '导语',
    x: 120,
    y: 216,
    width: 1250,
    height: 40,
    text: '制造、零售、互联网三个团队的落地故事：先翻卡看成果，再做场景与成效的连线配对。',
    style: { fontSize: 25, color: MUTED_DARK, lineHeight: 1.4 },
  });
  const badge = t({
    id: 'fp-cs-badge',
    name: '入场提示',
    x: 1400,
    y: 196,
    width: 400,
    height: 40,
    visible: false,
    text: '↓ 先翻卡，再完成下方连线配对',
    background: { type: 'solid', color: '#14383F' },
    radius: 20,
    padding: 4,
    style: { fontSize: 18, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  const btnNext = btn({
    id: 'fp-cs-btn-next',
    name: '查看方案与价格',
    x: 1520,
    y: 124,
    width: 280,
    height: 64,
    label: '查看方案与价格',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-pricing')]);
  const navHint = t({
    id: 'fp-cs-navhint',
    name: '快捷键提示',
    x: 1480,
    y: 242,
    width: 320,
    height: 30,
    visible: false,
    text: '快捷键：1 看客户之声 · 2 看方案与价格',
    style: { fontSize: 16, color: MUTED_DARK, align: 'right', lineHeight: 1.3 },
  });
  const nextPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'hoverEnter', [act.show('fp-cs-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-cs-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-cs-btn-next', nextPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-cs-btn-next', nextPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-sparkle')]);

  // 三张团队案例翻转卡
  const card1 = flip({
    id: 'fp-cs-flip1',
    name: '制造团队案例翻转卡',
    x: 120,
    y: 274,
    width: 540,
    height: 244,
    radius: 24,
    titleSize: 27,
    bodySize: 18,
    hint: '点击翻面看成果',
    front: {
      title: '华东精密制造',
      body: '「审批卡在三个人之间来回等，\n生产计划只能跟着拖。」—— 运营总监 陈磊',
      background: '#FFFFFF',
      color: INK,
      accent: TEAL,
    },
    back: {
      title: '交付周期 -68%',
      body: '采购与排产审批自动流转，交期缩短 68%，\n超时自动升级，异常当天闭环。',
      background: INK,
      color: CREAM,
      accent: MINT,
    },
  });
  const card2 = flip({
    id: 'fp-cs-flip2',
    name: '零售团队案例翻转卡',
    x: 690,
    y: 274,
    width: 540,
    height: 244,
    radius: 24,
    titleSize: 27,
    bodySize: 18,
    hint: '点击翻面看成果',
    front: {
      title: '星野零售',
      body: '「200 家门店的补货单，\n每周靠人工汇总到深夜。」—— 供应链负责人 林薇',
      background: '#FFFFFF',
      color: INK,
      accent: '#B98412',
    },
    back: {
      title: '补货效率 +3.4 倍',
      body: '补货单自动汇总并按销量分派：缺货率下降 41%，\n区域经理每天节省 2.5 小时。',
      background: MARIGOLD,
      color: INK,
      accent: INK,
    },
  });
  const card3 = flip({
    id: 'fp-cs-flip3',
    name: '互联网团队案例翻转卡',
    x: 1260,
    y: 274,
    width: 540,
    height: 244,
    radius: 24,
    titleSize: 27,
    bodySize: 18,
    hint: '点击翻面看成果',
    front: {
      title: '云帆科技',
      body: '「新客户入驻要跑 9 个系统，\n体验和口碑都受影响。」—— 客户成功副总裁 周远',
      background: '#FFFFFF',
      color: INK,
      accent: '#D95B3A',
    },
    back: {
      title: '入驻时长 18 分钟',
      body: '9 个系统开通步骤自动串联：入驻从 4.5 小时\n缩短至 18 分钟，NPS 提升 23。',
      background: CORAL,
      color: INK,
      accent: INK,
    },
  });

  // 右侧看板界面示意图（原创 SVG 素材）与四个指标数字
  const consoleImg = img({
    id: 'fp-cs-console',
    name: '客户成功看板界面示意图',
    x: 1000,
    y: 524,
    width: 800,
    height: 250,
    assetId: 'fp-asset-console',
    fit: 'contain',
    radius: 20,
    border: { color: '#2A555B', width: 1.5, opacity: 1 },
    alt: 'FlowPilot 客户成功看板界面示意图：展示月平均交付周期、流程自动化率、补货效率与团队案例达成率（示例数据）',
  });
  const dataHotspot = hotspot({
    id: 'fp-cs-hs-board',
    name: '看板说明热点',
    x: 1720,
    y: 540,
    width: 44,
    height: 44,
    label: '看板说明',
    tip: '看板把三个团队的交付周期、自动化率与补货效率汇总到同一视图，数据每 5 分钟刷新一次（演示示例）。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const metric1 = caseMetric({ id: 'fp-cs-metric1', x: 1000, y: 784, label: '平均交付周期缩短', to: 68, decimals: 0, suffix: '%', color: MINT });
  const metric2 = caseMetric({ id: 'fp-cs-metric2', x: 1408, y: 784, label: '补货效率提升', to: 3.4, decimals: 1, suffix: ' 倍', color: MARIGOLD });
  const metric3 = caseMetric({ id: 'fp-cs-metric3', x: 1000, y: 872, label: '客户入驻时长', to: 18, decimals: 0, suffix: ' 分钟', color: CORAL });
  const metric4 = caseMetric({ id: 'fp-cs-metric4', x: 1408, y: 872, label: '流程自动化率', to: 86, decimals: 0, suffix: '%', color: '#B7F0E4' });

  // 场景与成效连线配对
  const match = matching({
    id: 'fp-cs-match',
    name: '案例场景与成效连线配对',
    x: 120,
    y: 532,
    width: 840,
    height: 424,
    prompt: '连线配对：把案例中的业务场景与 FlowPilot 带来的成效对应起来',
    leftTitle: '业务场景',
    rightTitle: '落地成效',
    pairs: [
      { id: 'fp-cs-pair-1', left: '采购审批卡在邮箱里', right: '自动分派审批人并超时升级' },
      { id: 'fp-cs-pair-2', left: '门店补货单靠人工汇总', right: '按销量自动汇总并分派区域' },
      { id: 'fp-cs-pair-3', left: '客户入驻要跑 9 个系统', right: '开通步骤串联并自动回写 CRM' },
      { id: 'fp-cs-pair-4', left: '月度报表靠手工抄录', right: '12 个数据源自动汇总并邮件分发' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fp_cases_match',
    explanation: '四个场景一一对应：审批、补货、入驻、报表，本质都是把重复流转交给自动化引擎。',
    correctText: '连线全对啦！四个场景都已对上成效。',
    wrongText: '还有配对不正确，回到上面的翻转卡再核对一次。',
    style: {
      promptColor: CREAM,
      textColor: '#D8ECE8',
      cardBg: '#11292F',
      cardBorder: '#28545B',
      activeColor: '#173E46',
      correctColor: '#3DDC97',
      wrongColor: '#FF8A75',
      accent: MINT,
      fontSize: 18,
      radius: 20,
    },
    shadow: { enabled: true, color: '#000000', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.24 },
  });

  const foot = t({
    id: 'fp-cs-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.07 / 30 · FlowPilot 产品功能演示 · 案例指标为演示示例，已获授权展示',
    style: { fontSize: 17, color: '#6F9893', lineHeight: 1.3, valign: 'middle' },
  });

  interact(p, 'pageEnter', [act.setVar('fp_cases_match', ''), act.wait(420), act.show('fp-cs-badge', 'pop')]);
  interact(p, 'keyDown', [act.goto('fp-voices')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-pricing')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-cs-badge', 'fade'), act.hide('fp-cs-navhint', 'fade')]);

  p.nodes.push(
    kicker,
    title,
    subtitle,
    badge,
    btnNext,
    navHint,
    card1,
    card2,
    card3,
    consoleImg,
    dataHotspot,
    metric1.card,
    metric2.card,
    metric3.card,
    metric4.card,
    match,
    foot,
  );

  // 入场动效：标题 → 三张卡片 → 看板与指标 → 配对
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 180 });
  animate(card1, 'zoomIn', { startMode: 'delay', delay: 300 });
  animate(card2, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(card3, 'zoomIn', { startMode: 'delay', delay: 500 });
  animate(consoleImg, 'slideInRight', { startMode: 'delay', delay: 560 });
  animate(dataHotspot, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(metric1.card, 'riseIn', { startMode: 'delay', delay: 640 });
  animate(metric2.card, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(metric3.card, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(metric4.card, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(metric1.counter, 'counterUp', { startMode: 'delay', delay: 900, duration: 1200 });
  animate(metric2.counter, 'counterUp', { startMode: 'delay', delay: 960, duration: 1200 });
  animate(metric3.counter, 'counterUp', { startMode: 'delay', delay: 1020, duration: 1200 });
  animate(metric4.counter, 'counterUp', { startMode: 'delay', delay: 1080, duration: 1200 });
  animate(match, 'slideInLeft', { startMode: 'delay', delay: 620 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 1140 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页把镜头拉到三个团队的真实 90 天。三张翻转卡正面是团队原话，背面是量化成果：华东精密制造交付周期缩短 68%，星野零售补货效率提升 3.4 倍，云帆科技客户入驻时长降到 18 分钟。右侧是我截取的客户成功看板示意图，四个指标数字把交付、补货、入驻串成一条线。讲完卡片，请听众完成左下角的连线配对——把采购审批、补货汇总、客户入驻、月度报表四个业务场景，和对应的落地成效连起来；连线全对啦才算通过。',
    goal: '用三个行业的具体案例和一张看板示意图，让「痛点—方案—成效」形成可验证的闭环。',
    points: [
      '三个翻转卡分别对应制造、零售、互联网：采购审批、门店补货、客户入驻三类高频场景。',
      '看板示意图展示四个核心数字：交付周期 -68%、补货效率 3.4 倍、入驻 18 分钟、自动化率 86%。',
      '连线配对帮助听众复述因果：场景与成效一一对应，而不是只记住一个漂亮数字。',
    ],
    question: '如果只能先自动化一条流程，你会选哪一条？请对照连线配对的四个场景说明理由。',
    answer: '参考答案：选高频、跨人多、规则清晰的流程，例如采购审批或补货汇总；先跑通一条，再复制到其他场景。',
    operation: '先点击三张翻转卡看背面成果，再在左下角连线配对中把「业务场景」与「落地成效」一一配对并提交检查；点击看板右上角「看板说明」热点可查看数据口径；按 1 回客户之声，按 2 进入方案与价格。',
    board: '板书：场景 → 系统 → 成效。自动化的是流转，不是判断。',
    transition: '看到成效之后，听众最关心的就是「我们团队要花多少钱」——下一页我们来算一算。',
  });
  const pageBadge = extBadge('fp-cs-pagenum', 7, true);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 8 页：方案与价格（浅色：套餐对比 + 滑块动态估算 + 选型小测）
function buildPricingPage(): Page {
  const p = page(
    'fp-pricing',
    '方案与价格',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'blinds', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-pr-kicker',
    name: '章节眉标',
    x: 120,
    y: 88,
    width: 520,
    height: 34,
    text: '07 · 方案与价格',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-pr-title',
    name: '页面标题',
    x: 120,
    y: 128,
    width: 1360,
    height: 80,
    text: '按规模选套餐，价格一眼算清',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-pr-sub',
    name: '导语',
    x: 120,
    y: 216,
    width: 1260,
    height: 40,
    text: '拖动团队人数与月任务量滑块，查看推荐套餐与估算月费（示例价格，仅作演示）。',
    style: { fontSize: 25, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-pr-btn-next',
    name: '查看安全与集成',
    x: 1520,
    y: 124,
    width: 280,
    height: 64,
    label: '查看安全与集成',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-security')]);
  const navHint = t({
    id: 'fp-pr-navhint',
    name: '快捷键提示',
    x: 1500,
    y: 198,
    width: 300,
    height: 30,
    visible: false,
    text: '快捷键：1 看客户案例 · 2 看安全与集成',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const nextPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'hoverEnter', [act.show('fp-pr-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-pr-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-pr-btn-next', nextPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-pr-btn-next', nextPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-sparkle')]);

  // 左列：套餐对比表与计费说明
  const planTable = table({
    id: 'fp-pr-table',
    name: '套餐对比表',
    x: 120,
    y: 272,
    width: 540,
    height: 300,
    columns: ['套餐', '适用团队', '参考单价（示例）'],
    rows: [
      ['起步版 · Starter', '1–10 人', '¥16/人/月 + ¥0.18/条'],
      ['团队版 · Team', '11–50 人', '¥14/人/月 + ¥0.12/条'],
      ['企业版 · Enterprise', '51 人以上', '¥12/人/月 + ¥0.1/条'],
    ],
    columnWeights: [1.45, 0.9, 1.85],
    style: {
      headerBg: INK,
      headerColor: MINT,
      rowBg: '#FFFFFF',
      altRowBg: '#F1F6F4',
      borderColor: '#DCE6E3',
      borderWidth: 1,
      textColor: '#263532',
      fontSize: 16,
      headerFontSize: 16,
      paddingX: 14,
      rowHeight: 76,
      headerHeight: 54,
      radius: 18,
      align: 'left',
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.07 },
  });
  const tableNote = t({
    id: 'fp-pr-note',
    name: '计费说明',
    x: 120,
    y: 584,
    width: 540,
    height: 64,
    text: '计费说明（示例）：成员单价 × 人数 + 任务单价 × 月任务量；起步版最低 ¥299/月，团队版最低 ¥899/月。',
    style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.55 },
  });
  const capText = t({
    id: 'fp-pr-cap',
    name: '套餐能力说明',
    x: 120,
    y: 660,
    width: 540,
    height: 100,
    text: '各档能力：起步版 5 条流程与基础提醒；团队版 30 条流程、并行审批与角色权限；企业版不限流程，附 SSO、审计日志与专属实施。',
    style: { fontSize: 18, color: '#263532', lineHeight: 1.55 },
  });
  const rhymeHotspot = hotspot({
    id: 'fp-pr-hs',
    name: '选型口诀热点',
    x: 760,
    y: 780,
    width: 44,
    height: 44,
    label: '如何选型',
    tip: '选型口诀：10 人以内先起步，50 人以内用团队，规模再大上企业；拿不准可先用团队版试用 14 天。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const rhymeText = t({
    id: 'fp-pr-rhyme',
    name: '选型口诀',
    x: 120,
    y: 784,
    width: 620,
    height: 36,
    text: '选型口诀：10 人内起步，50 人内团队，再大上企业。',
    style: { fontSize: 18, fontWeight: 600, color: TEAL, lineHeight: 1.3, valign: 'middle' },
  });
  const exampleText = t({
    id: 'fp-pr-example',
    name: '估算示例',
    x: 120,
    y: 848,
    width: 540,
    height: 88,
    text: '估算示例：20 人团队、每月 1,200 条任务 → 20×14 + 1,200×0.12 = ¥424/月（示例数据）。',
    style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.55 },
  });

  // 中列：选型小测与核对结果
  const quizNode = quiz({
    id: 'fp-pr-quiz',
    name: '套餐选型小测',
    x: 684,
    y: 272,
    width: 540,
    height: 548,
    prefix: '选型小测 · 单选题',
    question: '一家 30 人的市场团队每月约 1,500 条审批任务，更适合先选哪一档？',
    options: [
      { id: 'fp-pr-opt-a', text: '起步版 · Starter', correct: false },
      { id: 'fp-pr-opt-b', text: '团队版 · Team', correct: true },
      { id: 'fp-pr-opt-c', text: '企业版 · Enterprise', correct: false },
      { id: 'fp-pr-opt-d', text: '先不选套餐，直接用免费版', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fp_pricing_quiz',
    explanation: '30 人属于 11–50 人区间，1,500 条任务按团队版测算约 ¥600/月（30×14 + 1,500×0.12），可随规模升级。',
    correctText: '回答正确！30 人团队对应团队版。',
    wrongText: '再想想：先看人数区间，再看月任务量。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      optionBg: '#F3F8F6',
      optionHoverBg: '#E8F2EF',
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 25,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const quizBtn = btn({
    id: 'fp-pr-btn-quizcheck',
    name: '核对选型结果',
    x: 684,
    y: 832,
    width: 252,
    height: 56,
    label: '核对选型结果',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: TEAL, hoverBackground: '#26786D', textColor: LIGHT_BG, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 18 },
  });
  const quizNext = btn({
    id: 'fp-pr-btn-security',
    name: '查看安全与集成',
    x: 952,
    y: 832,
    width: 272,
    height: 56,
    label: '查看安全与集成',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: INK, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  interact(quizNext, 'click', [act.goto('fp-security')]);
  const quizOk = t({
    id: 'fp-pr-quiz-ok',
    name: '选型正确反馈',
    x: 684,
    y: 900,
    width: 540,
    height: 52,
    visible: false,
    text: '✓ 选型正确！30 人团队用团队版，月费约 ¥600（示例数据）。',
    padding: 10,
    background: { type: 'solid', color: '#E3F5EE' },
    radius: 12,
    style: { fontSize: 18, fontWeight: 600, color: '#128C7E', lineHeight: 1.4, valign: 'middle' },
  });
  const quizRetry = t({
    id: 'fp-pr-quiz-retry',
    name: '选型待巩固反馈',
    x: 684,
    y: 900,
    width: 540,
    height: 52,
    visible: false,
    text: '再想想：人数落在 11–50 人区间，任务量也在团队版额度内。',
    padding: 10,
    background: { type: 'solid', color: '#FFEFE9' },
    radius: 12,
    style: { fontSize: 18, fontWeight: 600, color: '#A0472E', lineHeight: 1.4, valign: 'middle' },
  });
  interact(quizBtn, 'click', [
    act.hide('fp-pr-quiz-ok', 'fade'),
    act.hide('fp-pr-quiz-retry', 'fade'),
    act.wait(160),
    act.branch(when('fp_pricing_quiz', 'eq', 'correct'), [
      act.show('fp-pr-quiz-ok', 'pop'),
      act.audio('fp-asset-chime'),
    ], [
      act.show('fp-pr-quiz-retry', 'rise'),
    ]),
  ]);
  const quizPop = animate(quizBtn, 'pop', { trigger: 'click' });
  interact(quizBtn, 'pressDown', [act.play('fp-pr-btn-quizcheck', quizPop.id)]);
  interact(quizBtn, 'pressUp', [act.stop('fp-pr-btn-quizcheck', quizPop.id, true)]);

  // 右列：团队规模估算器面板（滑块 + 动态文本 + 条件分支推荐）
  const dynText = t({
    id: 'fp-pr-dyn',
    name: '规模动态文本',
    x: 24,
    y: 100,
    width: 504,
    height: 54,
    text: '规模：{{fp_team_size}} 人 · 月任务：{{fp_task_volume}} 条',
    background: { type: 'solid', color: '#103A3F' },
    padding: 8,
    radius: 14,
    style: { fontSize: 20, fontWeight: 700, color: CREAM, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const teamSlider = slider({
    id: 'fp-pr-slider-team',
    name: '团队人数滑块',
    x: 24,
    y: 164,
    width: 504,
    height: 104,
    label: '团队人数',
    min: 1,
    max: 120,
    step: 1,
    value: 20,
    unit: '人',
    decimals: 0,
    showValue: true,
    variableName: 'fp_team_size',
    syncFromVariable: false,
    trackColor: '#E1EBE8',
    fillColor: TEAL,
    thumbColor: MARIGOLD,
    textColor: INK,
    fontSize: 21,
  });
  const taskSlider = slider({
    id: 'fp-pr-slider-tasks',
    name: '月任务量滑块',
    x: 24,
    y: 276,
    width: 504,
    height: 104,
    label: '月任务量',
    min: 100,
    max: 5000,
    step: 100,
    value: 1200,
    unit: '条',
    decimals: 0,
    showValue: true,
    variableName: 'fp_task_volume',
    syncFromVariable: false,
    trackColor: '#E1EBE8',
    fillColor: MARIGOLD,
    thumbColor: TEAL,
    textColor: INK,
    fontSize: 21,
  });
  const feeText = t({
    id: 'fp-pr-fee',
    name: '月费动态计算文本',
    x: 24,
    y: 384,
    width: 504,
    height: 62,
    text: '预计月费：¥{{round(fp_team_size <= 10 ? fp_team_size * 16 + fp_task_volume * 0.18 : (fp_team_size <= 50 ? fp_team_size * 14 + fp_task_volume * 0.12 : fp_team_size * 12 + fp_task_volume * 0.1))}} / 月',
    background: { type: 'solid', color: '#103A3F' },
    padding: 8,
    radius: 14,
    style: { fontSize: 27, fontWeight: 800, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
  });
  const rateText = t({
    id: 'fp-pr-rate',
    name: '当前单价动态文本',
    x: 24,
    y: 448,
    width: 504,
    height: 28,
    text: '当前单价：{{fp_team_size <= 10 ? "¥16/人 + ¥0.18/条" : (fp_team_size <= 50 ? "¥14/人 + ¥0.12/条" : "¥12/人 + ¥0.1/条")}}',
    style: { fontSize: 17, fontWeight: 600, color: TEAL, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const calcBtn = btn({
    id: 'fp-pr-calc',
    name: '计算推荐套餐',
    x: 24,
    y: 484,
    width: 238,
    height: 52,
    label: '计算推荐套餐',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 19, fontWeight: 700, radius: 14, paddingX: 16 },
  });
  const resetBtn = btn({
    id: 'fp-pr-reset',
    name: '重置估算',
    x: 272,
    y: 484,
    width: 120,
    height: 52,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: INK, fontSize: 18, fontWeight: 600, radius: 14, paddingX: 10, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const chimeBtn = btn({
    id: 'fp-pr-chime',
    name: '播放提示音',
    x: 404,
    y: 484,
    width: 124,
    height: 52,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 18, fontWeight: 600, radius: 14, paddingX: 10, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const rec1 = t({
    id: 'fp-pr-rec-1',
    name: '起步版推荐卡',
    x: 24,
    y: 548,
    width: 504,
    height: 104,
    visible: false,
    text: '推荐：起步版 · Starter\n适合 1–10 人团队：5 条流程与基础提醒，先用表单跑通第一条流程。',
    padding: 12,
    background: { type: 'solid', color: '#EAF4F1' },
    radius: 14,
    style: { fontSize: 18, fontWeight: 500, color: '#13544D', lineHeight: 1.45, valign: 'middle' },
  });
  const rec2 = t({
    id: 'fp-pr-rec-2',
    name: '团队版推荐卡',
    x: 24,
    y: 548,
    width: 504,
    height: 104,
    visible: false,
    text: '推荐：团队版 · Team\n适合 11–50 人团队：30 条流程、并行审批与角色权限，含审计日志与 3 个应用集成。',
    padding: 12,
    background: { type: 'solid', color: '#EAF4F1' },
    radius: 14,
    style: { fontSize: 18, fontWeight: 500, color: '#13544D', lineHeight: 1.45, valign: 'middle' },
  });
  const rec3 = t({
    id: 'fp-pr-rec-3',
    name: '企业版推荐卡',
    x: 24,
    y: 548,
    width: 504,
    height: 104,
    visible: false,
    text: '推荐：企业版 · Enterprise\n适合 51 人以上组织：不限流程、SSO 单点登录与专属实施顾问，支持私有化部署。',
    padding: 12,
    background: { type: 'solid', color: '#EAF4F1' },
    radius: 14,
    style: { fontSize: 18, fontWeight: 500, color: '#13544D', lineHeight: 1.45, valign: 'middle' },
  });
  const hintText = t({
    id: 'fp-pr-hint',
    name: '估算提示',
    x: 24,
    y: 658,
    width: 504,
    height: 22,
    visible: false,
    text: '提示：拖动滑块后点击「计算推荐套餐」，结果按团队规模自动切换。',
    style: { fontSize: 14, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const panelHotspot = hotspot({
    id: 'fp-pr-hs-panel',
    name: '计费口径热点',
    x: 484,
    y: 24,
    width: 44,
    height: 44,
    label: '计费口径',
    tip: '示例计费：成员单价 × 人数 + 任务单价 × 月任务量；起步版最低 ¥299/月，团队版最低 ¥899/月。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  interact(calcBtn, 'click', [
    act.hide('fp-pr-rec-1', 'fade'),
    act.hide('fp-pr-rec-2', 'fade'),
    act.hide('fp-pr-rec-3', 'fade'),
    act.wait(120),
    act.branch(when('fp_team_size', 'lte', '10'), [
      act.setVar('fp_plan', '起步版 · Starter'),
      act.show('fp-pr-rec-1', 'pop'),
    ], [
      act.branch(when('fp_team_size', 'lte', '50'), [
        act.setVar('fp_plan', '团队版 · Team'),
        act.show('fp-pr-rec-2', 'pop'),
      ], [
        act.setVar('fp_plan', '企业版 · Enterprise'),
        act.show('fp-pr-rec-3', 'pop'),
      ]),
    ]),
    act.audio('fp-asset-sparkle'),
  ]);
  const calcPop = animate(calcBtn, 'pop', { trigger: 'click' });
  interact(calcBtn, 'hoverEnter', [act.show('fp-pr-hint', 'rise')]);
  interact(calcBtn, 'hoverLeave', [act.hide('fp-pr-hint', 'fade')]);
  interact(calcBtn, 'pressDown', [act.play('fp-pr-calc', calcPop.id)]);
  interact(calcBtn, 'pressUp', [act.stop('fp-pr-calc', calcPop.id, true)]);

  interact(resetBtn, 'click', [
    act.setVar('fp_team_size', '20'),
    act.setVar('fp_task_volume', '1200'),
    act.setVar('fp_plan', '团队版 · Team'),
    act.setVar('fp_pricing_quiz', '0'),
    act.resetPage(),
  ]);

  interact(chimeBtn, 'click', [act.audio('fp-asset-sparkle')]);
  interact(chimeBtn, 'doubleClick', [act.audio('fp-asset-chime')]);
  const chimePop = animate(chimeBtn, 'pop', { trigger: 'click' });
  interact(chimeBtn, 'pressDown', [act.play('fp-pr-chime', chimePop.id)]);
  interact(chimeBtn, 'pressUp', [act.stop('fp-pr-chime', chimePop.id, true)]);

  const panel = group(
    [
      shape('roundRect', {
        id: 'fp-pr-panel-bg',
        name: '估算器底板',
        x: 0,
        y: 0,
        width: 552,
        height: 684,
        fill: { type: 'linear', color: '#FFFFFF', color2: '#F4F9F7', angle: 160 },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 26,
        shadow: { enabled: true, color: INK, blur: 30, offsetX: 0, offsetY: 12, opacity: 0.08 },
      }),
      icon({ id: 'fp-pr-panel-icon', name: '估算器图标', x: 24, y: 22, width: 36, height: 36, icon: 'users', color: TEAL, strokeWidth: 2 }),
      t({ id: 'fp-pr-panel-title', name: '估算器标题', x: 68, y: 20, width: 360, height: 38, text: '团队规模估算器', style: { fontSize: 26, fontWeight: 700, color: INK, lineHeight: 1.3, valign: 'middle' } }),
      t({ id: 'fp-pr-panel-sub', name: '估算器说明', x: 24, y: 64, width: 504, height: 28, text: '拖动滑块，实时估算月度费用（示例）', style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle' } }),
      dynText,
      teamSlider,
      taskSlider,
      feeText,
      rateText,
      calcBtn,
      resetBtn,
      chimeBtn,
      rec1,
      rec2,
      rec3,
      hintText,
      panelHotspot,
    ],
    { id: 'fp-pr-panel', name: '团队规模估算器面板', x: 1248, y: 272, width: 552, height: 684 },
  );

  const foot = t({
    id: 'fp-pr-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.08 / 30 · FlowPilot 产品功能演示 · 套餐与价格为演示示例，实际以合同为准',
    style: { fontSize: 17, color: '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });

  interact(p, 'pageEnter', [
    act.setVar('fp_team_size', '20'),
    act.setVar('fp_task_volume', '1200'),
    act.setVar('fp_plan', '团队版 · Team'),
    act.setVar('fp_pricing_quiz', '0'),
    act.wait(320),
    act.show('fp-pr-hint', 'fade'),
    act.wait(2600),
    act.hide('fp-pr-hint', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen()], { key: 'f' });
  interact(p, 'keyDown', [act.goto('fp-cases')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-security')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('fp-pr-hint', 'fade'),
    act.hide('fp-pr-quiz-ok', 'fade'),
    act.hide('fp-pr-quiz-retry', 'fade'),
    act.hide('fp-pr-rec-1', 'fade'),
    act.hide('fp-pr-rec-2', 'fade'),
    act.hide('fp-pr-rec-3', 'fade'),
  ]);

  p.nodes.push(
    kicker,
    title,
    subtitle,
    btnNext,
    navHint,
    planTable,
    tableNote,
    capText,
    rhymeHotspot,
    rhymeText,
    exampleText,
    quizNode,
    quizBtn,
    quizNext,
    quizOk,
    quizRetry,
    panel,
    foot,
  );

  // 入场动效：标题 → 套餐表 → 小测 → 估算面板
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 180 });
  animate(planTable, 'slideInLeft', { startMode: 'delay', delay: 260 });
  animate(tableNote, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(capText, 'fadeIn', { startMode: 'delay', delay: 480 });
  animate(rhymeHotspot, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(rhymeText, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(exampleText, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(quizBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(quizNext, 'riseIn', { startMode: 'delay', delay: 680 });
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 460 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 860 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页回答「多少钱」。左边表格先给三档套餐：起步版适合 1–10 人，按 ¥16/人/月加 ¥0.18/条任务计费；团队版适合 11–50 人，按 ¥14/人/月加 ¥0.12/条；企业版面向 51 人以上组织，按 ¥12/人/月加 ¥0.1/条，并附 SSO、审计日志与专属实施。右边是估算器：拖动「团队人数」和「月任务量」两个滑块，上方规模动态文本与下方月费会实时变化，例如 20 人、每月 1,200 条任务时月费为 ¥424；点击「计算推荐套餐」会按团队规模走条件分支，自动给出起步版、团队版或企业版的推荐卡。最后请听众完成中间的选型小测：30 人、每月约 1,500 条任务，应该选团队版。',
    goal: '让听众自己动手算清费用，并理解「按规模推荐套餐」的规则。',
    points: [
      '三档套餐的适用团队与单价：起步版 1–10 人、团队版 11–50 人、企业版 51 人以上（均为示例价格）。',
      '两个滑块分别写入团队人数与月任务量变量，动态文本实时显示规模、单价与估算月费。',
      '点击「计算推荐套餐」后通过条件分支按团队规模切换推荐卡；选型小测的正确答案是团队版。',
    ],
    question: '如果团队从 20 人扩到 60 人，按示例计费口径月费大约会怎么变？应该换到哪一档？',
    answer: '参考答案：超过 50 人应切到企业版，按 ¥12/人/月 + ¥0.1/条估算；人数与任务量都上升，月费会明显增加，但单价反而更低。',
    operation: '把团队人数滑块拖到 10 以下点击「计算推荐套餐」，看推荐卡切换为起步版；再拖到 60 以上看企业版。点击「核对选型结果」会根据答题变量给出对错反馈并播放提示音；「重置」会重置变量并刷新本页；按 F 全屏，按 1 / 2 跳页。',
    board: '口算示例：20 人 × ¥14 + 1,200 条 × ¥0.12 = ¥280 + ¥144 = ¥424/月。',
    transition: '价格清楚了，下一步是把流程接进你们现有的系统——安全、集成与上线节奏怎么安排？',
  });
  const pageBadge = extBadge('fp-pr-pagenum', 8, false);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 9 页：安全、集成与上手路线（深色：步骤条 + 代码块 + 配对 + 填空 + 计时器）
function buildSecurityPage(): Page {
  const p = page(
    'fp-security',
    '安全、集成与上手路线',
    { type: 'gradient', color: INK, color2: INK_2, angle: 150 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-sc-kicker',
    name: '章节眉标',
    x: 120,
    y: 88,
    width: 760,
    height: 34,
    text: '08 · 安全、集成与上手路线',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-sc-title',
    name: '页面标题',
    x: 120,
    y: 128,
    width: 1200,
    height: 80,
    text: '安全可信、开箱即连、四周上线',
    style: { fontSize: 56, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-sc-sub',
    name: '导语',
    x: 120,
    y: 216,
    width: 1240,
    height: 40,
    text: '从权限与审计到 60+ 应用集成，再到分阶段实施路线，示例接入代码可直接复制。',
    style: { fontSize: 25, color: MUTED_DARK, lineHeight: 1.4 },
  });
  const btnNext = btn({
    id: 'fp-sc-btn-next',
    name: '看演示流程与问答',
    x: 1520,
    y: 124,
    width: 280,
    height: 64,
    label: '看演示流程与问答',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-faq')]);
  const navHint = t({
    id: 'fp-sc-navhint',
    name: '快捷键提示',
    x: 1480,
    y: 198,
    width: 320,
    height: 30,
    visible: false,
    text: '快捷键：1 看方案与价格 · 2 进演示流程与问答',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const nextPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'hoverEnter', [act.show('fp-sc-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-sc-navhint', 'fade')]);
  interact(btnNext, 'pressDown', [act.play('fp-sc-btn-next', nextPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-sc-btn-next', nextPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-sparkle')]);

  // 左上：四周实施路线步骤条
  const roadmap = stepper({
    id: 'fp-sc-stepper',
    name: '四周上线实施路线',
    x: 120,
    y: 272,
    width: 840,
    height: 260,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'fp_sec_step',
    steps: [
      { id: 'fp-sc-step-1', title: '第 1 周 · 环境与权限', desc: '开通租户、配置角色与 SSO，导入组织架构与流程清单。', icon: 'shield' },
      { id: 'fp-sc-step-2', title: '第 2 周 · 接入与建模', desc: '用 Webhook 或 API 连入首个系统，画出第一条流程。', icon: 'link' },
      { id: 'fp-sc-step-3', title: '第 3 周 · 试运行与培训', desc: '选 1 个团队试运行，培训流程管理员并按日志修正规则。', icon: 'users' },
      { id: 'fp-sc-step-4', title: '第 4 周 · 全量上线与复盘', desc: '推广到全部团队，建立周度复盘与告警机制。', icon: 'rocket' },
    ],
    style: {
      accent: MINT,
      doneColor: '#3DDC97',
      lineColor: '#2A555B',
      titleColor: CREAM,
      descColor: MUTED_DARK,
      cardBg: '#143239',
      borderColor: '#2A555B',
      titleSize: 21,
      descSize: 16,
      radius: 16,
    },
  });

  // 左下：接入配置填空
  const configBlank = fillBlank({
    id: 'fp-sc-fill',
    name: '接入配置填空',
    x: 120,
    y: 546,
    width: 540,
    height: 350,
    prefix: '配置填空 · 接入自检',
    question: '接入前请填写 ______ 与 ______ 两项。',
    blanks: [
      { id: 'fp-sc-blank-1', label: '第 1 空 · 事件回调地址', placeholder: '如：Webhook URL', answers: ['Webhook', 'Webhook URL', '回调地址', 'Webhook 地址'], width: 190 },
      { id: 'fp-sc-blank-2', label: '第 2 空 · 鉴权请求头', placeholder: '如：X-Api-Key', answers: ['X-Api-Key', 'API Key', 'X API Key'], width: 190 },
    ],
    explanation: 'Webhook 负责接收事件回调；X-Api-Key 请求头用于身份鉴权，请保存在环境变量中，不要写进前端代码。',
    correctText: '全部填对！接入前的两项关键配置已掌握。',
    wrongText: '还有空没填对，回到右侧代码示例再找一找。',
    variableName: 'fp_sec_blank',
    style: {
      questionColor: CREAM,
      textColor: '#D8ECE8',
      cardBg: '#11292F',
      cardBorder: '#28545B',
      inputBg: '#0C2025',
      inputBorder: '#3B666C',
      focusColor: MINT,
      accent: MINT,
      correctColor: '#3DDC97',
      wrongColor: '#FF8A75',
      fontSize: 18,
      questionSize: 23,
      radius: 18,
    },
    shadow: { enabled: true, color: '#000000', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.22 },
  });
  const securityNote = t({
    id: 'fp-sc-note',
    name: '安全基线说明',
    x: 120,
    y: 908,
    width: 540,
    height: 44,
    text: '安全基线：SSO 单点登录、角色权限、字段脱敏与审计日志开箱即用。',
    style: { fontSize: 18, fontWeight: 500, color: '#8FBDB7', lineHeight: 1.4, valign: 'middle' },
  });

  // 中下：60 秒限时了解 + 返回按钮
  const countdown = timer({
    id: 'fp-sc-timer',
    name: '60 秒限时了解计时器',
    x: 680,
    y: 546,
    width: 280,
    height: 160,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！继续看右侧代码示例',
    style: { color: CREAM, bg: '#11292F', borderColor: '#28545B', accent: MARIGOLD, fontSize: 42, radius: 20 },
    shadow: { enabled: true, color: '#000000', blur: 22, offsetX: 0, offsetY: 8, opacity: 0.22 },
  });
  const timerNote = t({
    id: 'fp-sc-timernote',
    name: '限时了解说明',
    x: 680,
    y: 716,
    width: 280,
    height: 128,
    text: '限时了解：60 秒内浏览右侧 9 行接入代码，找出回调地址与鉴权请求头，再完成左侧配置填空。',
    padding: 12,
    background: { type: 'solid', color: '#12303A' },
    radius: 16,
    style: { fontSize: 18, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
  });
  const prevBtn = btn({
    id: 'fp-sc-btn-prev',
    name: '返回方案与价格',
    x: 680,
    y: 854,
    width: 280,
    height: 64,
    label: '返回方案与价格',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 18, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(prevBtn, 'click', [act.goto('fp-pricing')]);
  const prevPop = animate(prevBtn, 'pop', { trigger: 'click' });
  interact(prevBtn, 'pressDown', [act.play('fp-sc-btn-prev', prevPop.id)]);
  interact(prevBtn, 'pressUp', [act.stop('fp-sc-btn-prev', prevPop.id, true)]);
  const shortcutHint = t({
    id: 'fp-sc-hint',
    name: '步骤与快捷键提示',
    x: 680,
    y: 926,
    width: 280,
    height: 26,
    text: '第 {{fp_sec_step + 1}} / 4 步 · 按 1/2 切页',
    style: { fontSize: 14, color: '#6F9893', align: 'center', lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  // 右上：接入示例代码（Webhook / API）
  const codeNode = codeBlock({
    id: 'fp-sc-code',
    name: 'Webhook 接入示例代码',
    x: 1000,
    y: 272,
    width: 800,
    height: 286,
    language: 'javascript',
    filename: 'flowpilot-webhook.js',
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [1, 5, 8],
    code: [
      "const HOOK = 'https://api.flowpilot.example/v1/hooks/orders';",
      'export async function onOrderCreated(order) {',
      '  const res = await fetch(HOOK, {',
      "    method: 'POST',",
      "    headers: { 'Content-Type': 'application/json', 'X-Api-Key': process.env.FP_KEY },",
      "    body: JSON.stringify({ event: 'order.created', data: order }),",
      '  });',
      '  return res.ok ? res.json() : Promise.reject(res.status);',
      '}',
    ].join('\n'),
    style: {
      background: '#0C2025',
      headerBg: '#15373F',
      headerColor: MINT,
      textColor: '#E8F0EC',
      lineNumberColor: '#5B8080',
      accent: MARIGOLD,
      fontSize: 14,
      lineHeight: 1.55,
      radius: 18,
      padding: 16,
    },
    shadow: { enabled: true, color: '#000000', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.24 },
  });
  interact(codeNode, 'doubleClick', [act.audio('fp-asset-chime')]);

  // 右下：集成与安全能力连线配对
  const match = matching({
    id: 'fp-sc-match',
    name: '集成与安全能力连线配对',
    x: 1000,
    y: 570,
    width: 800,
    height: 386,
    prompt: '连线配对：把集成与安全能力对应到业务价值',
    leftTitle: '能力 / 集成',
    rightTitle: '业务价值',
    pairs: [
      { id: 'fp-sc-pair-1', left: '表单 · 邮件 · Webhook', right: '事件一键接入并自动建立上下文' },
      { id: 'fp-sc-pair-2', left: 'CRM · 企业微信 · 飞书', right: '双向同步并自动回写业务系统' },
      { id: 'fp-sc-pair-3', left: 'SSO · 角色权限 · 审计', right: '最小权限访问与全程留痕' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fp_sec_match',
    explanation: '集成负责把事件接进来、把结果写回去；安全负责让每一步都在权限与审计之内。',
    correctText: '连线全对啦！集成与安全的价值都对应上了。',
    wrongText: '还有配对不正确，看看右侧代码示例里的 Webhook 与 X-Api-Key。',
    style: {
      promptColor: CREAM,
      textColor: '#D8ECE8',
      cardBg: '#11292F',
      cardBorder: '#28545B',
      activeColor: '#173E46',
      correctColor: '#3DDC97',
      wrongColor: '#FF8A75',
      accent: MINT,
      fontSize: 18,
      radius: 20,
    },
    shadow: { enabled: true, color: '#000000', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.24 },
  });

  const foot = t({
    id: 'fp-sc-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.09 / 30 · FlowPilot 产品功能演示 · 接入代码与实施周期为演示示例，实际以项目评估为准',
    style: { fontSize: 17, color: '#6F9893', lineHeight: 1.3, valign: 'middle' },
  });

  interact(p, 'pageEnter', [act.setVar('fp_sec_step', '0'), act.setVar('fp_sec_blank', '0'), act.setVar('fp_sec_match', '0')]);
  interact(p, 'keyDown', [act.goto('fp-pricing')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-faq')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-sc-navhint', 'fade')]);

  p.nodes.push(
    kicker,
    title,
    subtitle,
    btnNext,
    navHint,
    roadmap,
    configBlank,
    securityNote,
    countdown,
    timerNote,
    prevBtn,
    shortcutHint,
    codeNode,
    match,
    foot,
  );

  // 入场动效：标题 → 实施路线 → 代码与配对 → 填空与计时
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 180 });
  animate(roadmap, 'slideInLeft', { startMode: 'delay', delay: 280 });
  animate(configBlank, 'slideInLeft', { startMode: 'delay', delay: 460 });
  animate(securityNote, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(countdown, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(timerNote, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(shortcutHint, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(codeNode, 'slideInRight', { startMode: 'delay', delay: 320 });
  animate(match, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 880 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页讲三件事：安全、集成、上手路线。左上步骤条把实施拆成四周：第 1 周配环境与权限，第 2 周接入首个系统并建模，第 3 周拉一个团队试运行，第 4 周全量上线并复盘。右上是一段 9 行左右的 Webhook 接入示例：把回调地址保存在常量里，请求头带 X-Api-Key，请求体传事件名与业务数据，关键行已经高亮。右下连线配对把「表单 / 邮件 / Webhook」「CRM / 企业微信 / 飞书」「SSO / 角色权限 / 审计」三类能力对应到业务价值。左下配置填空请在 60 秒计时内完成：第 1 空填 Webhook 回调地址，第 2 空填 X-Api-Key 鉴权请求头。',
    goal: '回答「接得进、管得住、上得去」三个顾虑，让技术负责人和业务负责人都能安心。',
    points: [
      '实施路线分四周推进：环境与权限、接入与建模、试运行与培训、全量上线与复盘。',
      '接入方式支持 Webhook 与 API：回调地址负责接收事件，X-Api-Key 请求头负责鉴权并保存在环境变量中。',
      '安全基线包含 SSO 单点登录、角色权限、字段脱敏与审计日志；集成支持 CRM、企业微信、飞书等 60+ 应用。',
    ],
    question: 'Webhook 地址和 X-Api-Key 为什么不能直接写进前端页面？',
    answer: '参考答案：前端代码对所有人可见，泄露地址与密钥会带来伪造请求和数据泄露风险；应放在环境变量或服务端配置中。',
    operation: '点击步骤条任意步骤切换高亮，下方提示会显示当前步骤；点击计时器的「开始」开启 60 秒倒计时；在填空里输入 Webhook 与 X-Api-Key 后点「提交检查」，再完成右下连线配对；双击代码块可播放提示音；按 1 回方案与价格，按 2 进入演示流程与问答。',
    board: '板书：接得进（Webhook / API）→ 管得住（SSO / 权限 / 审计）→ 上得去（4 周路线）。',
    transition: '能力都齐了，最后我们把整套演示流程串起来，并集中回答现场最常被问到的三个问题。',
  });
  const pageBadge = extBadge('fp-sc-pagenum', 9, true);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 10 页：演示流程与常见问答（浅色：排序 + 测验 + 三张答疑翻卡 + 控制条）
function buildFaqPage(): Page {
  const p = page(
    'fp-faq',
    '演示流程与常见问答',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'wipe', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-fq-kicker',
    name: '章节眉标',
    x: 120,
    y: 88,
    width: 680,
    height: 34,
    text: '09 · 演示流程与常见问答',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-fq-title',
    name: '页面标题',
    x: 120,
    y: 128,
    width: 840,
    height: 80,
    text: '现场演示路线与 3 个常见问答',
    style: { fontSize: 56, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-fq-sub',
    name: '导语',
    x: 120,
    y: 216,
    width: 1260,
    height: 40,
    text: '按顺序体验：排序上手步骤 → 随堂测验 → 翻卡答疑；下方按钮可播放提示音、重置本页或返回封面。',
    style: { fontSize: 25, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const modeBadge = t({
    id: 'fp-fq-mode',
    name: '互动方式标签',
    x: 980,
    y: 128,
    width: 500,
    height: 56,
    text: '现场互动 · 排序 / 测验 / 翻卡',
    background: { type: 'solid', color: '#E8F0EE' },
    radius: 28,
    padding: 6,
    style: { fontSize: 20, fontWeight: 600, color: TEAL, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const welcomeBadge = t({
    id: 'fp-fq-welcome',
    name: '入场欢迎提示',
    x: 980,
    y: 128,
    width: 500,
    height: 56,
    visible: false,
    text: '先排序，再测验，最后翻卡答疑 →',
    background: { type: 'solid', color: '#123B3A' },
    radius: 28,
    padding: 6,
    style: { fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const btnNext = btn({
    id: 'fp-fq-btn-next',
    name: '进入试炼关',
    x: 1520,
    y: 124,
    width: 280,
    height: 64,
    label: '进入试炼关',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-ext-lab')]);
  const nextPop = animate(btnNext, 'pop', { trigger: 'click' });
  interact(btnNext, 'pressDown', [act.play('fp-fq-btn-next', nextPop.id)]);
  interact(btnNext, 'pressUp', [act.stop('fp-fq-btn-next', nextPop.id, true)]);
  interact(btnNext, 'doubleClick', [act.audio('fp-asset-sparkle')]);

  // 左列：上手步骤拖拽排序
  const sortItems = [
    { id: 'fp-fq-sort-1', text: '① 创建租户并邀请团队成员' },
    { id: 'fp-fq-sort-2', text: '② 连接第一个触发源（表单 / Webhook）' },
    { id: 'fp-fq-sort-3', text: '③ 拖拽编排条件分支与审批人' },
    { id: 'fp-fq-sort-4', text: '④ 用测试数据试运行并检查日志' },
    { id: 'fp-fq-sort-5', text: '⑤ 发布流程并开启监控提醒' },
  ];
  const sortNode = sortable({
    id: 'fp-fq-sort',
    name: '上手步骤拖拽排序',
    x: 120,
    y: 272,
    width: 560,
    height: 520,
    prompt: '请按正确顺序排列 FlowPilot 的上手步骤',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fp_faq_order',
    explanation: '先建租户与成员，再连接触发源、编排分支，试运行后再发布并开启监控提醒。',
    correctText: '排序正确！5 步上手路线已掌握。',
    wrongText: '顺序还不对，按「建租户 → 接触发 → 编排 → 试运行 → 发布」再排一次。',
    style: {
      promptColor: INK,
      itemBg: '#FFFFFF',
      itemBorder: '#CBD7D3',
      itemTextColor: '#263532',
      activeBg: '#EAF4F1',
      activeBorder: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: TEAL,
      fontSize: 19,
      radius: 14,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });

  // 中列：随堂测验
  const quizNode = quiz({
    id: 'fp-fq-quiz',
    name: '上线前检查随堂测验',
    x: 700,
    y: 272,
    width: 560,
    height: 520,
    prefix: '随堂测验 · 上线前检查',
    question: 'FlowPilot 上线前，最应该先做哪一步？',
    options: [
      { id: 'fp-fq-opt-a', text: '直接全量推给所有团队', correct: false },
      { id: 'fp-fq-opt-b', text: '用测试数据试运行并检查日志', correct: true },
      { id: 'fp-fq-opt-c', text: '跳过权限配置先上线', correct: false },
      { id: 'fp-fq-opt-d', text: '等所有系统改造完再接', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fp_faq_quiz',
    explanation: '先用测试数据试运行并检查日志，确认分支、审批人与回写都正确，再逐步推广。',
    correctText: '回答正确！先试运行再推广。',
    wrongText: '再想想：上线前最关键的是先验证流程跑得对不对。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      optionBg: '#F3F8F6',
      optionHoverBg: '#E8F2EF',
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });

  // 右列：三张 Q&A 翻转卡
  const flip1 = flip({
    id: 'fp-fq-flip1',
    name: '常见问答一：数据安全',
    x: 1280,
    y: 272,
    width: 520,
    height: 220,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q1 · 数据安全吗？', body: '「客户数据会不会被第三方看到？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A1 · 企业级安全', body: 'AES-256 加密 · 权限隔离 · 审计留痕', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-fq-flip2',
    name: '常见问答二：无代码接入',
    x: 1280,
    y: 506,
    width: 520,
    height: 220,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q2 · 要开发才能接？', body: '「业务同学能自己改流程吗？」', background: '#FFFFFF', color: INK, accent: '#B98412' },
    back: { title: 'A2 · 无代码编排', body: '拖拽编排，业务同学 10 分钟改好规则', background: MARIGOLD, color: INK, accent: INK },
  });
  const flip3 = flip({
    id: 'fp-fq-flip3',
    name: '常见问答三：上线周期',
    x: 1280,
    y: 740,
    width: 520,
    height: 220,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q3 · 多久能上线？', body: '「第一次上线需要几周？」', background: '#FFFFFF', color: INK, accent: '#D95B3A' },
    back: { title: 'A3 · 4 周分阶段上线', body: '第 1 周配权限，第 3 周试运行，第 4 周全量', background: CORAL, color: INK, accent: INK },
  });

  // 左下控制条：提示音 / 提示开关 / 重置 / 返回封面 / 进入试炼关
  const chimeBtn = btn({
    id: 'fp-fq-btn-chime',
    name: '提示音按钮',
    x: 22,
    y: 22,
    width: 180,
    height: 54,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 16 },
  });
  const toggleBtn = btn({
    id: 'fp-fq-btn-toggle',
    name: '提示开关按钮',
    x: 214,
    y: 22,
    width: 180,
    height: 54,
    label: '提示开关',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 12, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const resetBtn = btn({
    id: 'fp-fq-btn-reset',
    name: '重置本页按钮',
    x: 406,
    y: 22,
    width: 180,
    height: 54,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 12, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const homeBtn = btn({
    id: 'fp-fq-btn-home',
    name: '返回封面按钮',
    x: 598,
    y: 22,
    width: 180,
    height: 54,
    label: '返回封面',
    icon: 'home',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: INK, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 12, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const ctaBtn = btn({
    id: 'fp-fq-btn-cta',
    name: '继续到试炼关',
    x: 790,
    y: 22,
    width: 328,
    height: 54,
    label: '继续：试炼关',
    icon: 'rocket',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 18 },
  });
  const statusText = t({
    id: 'fp-fq-status',
    name: '互动状态动态文本',
    x: 22,
    y: 88,
    width: 1096,
    height: 26,
    text: '当前状态：排序 {{fp_faq_order|未检查}} · 测验 {{fp_faq_quiz|未作答}} · 提示音 {{fp_audio_count}} 次 · 提示 {{fp_faq_tip_on == "true" ? "开" : "关"}}',
    style: { fontSize: 17, fontWeight: 500, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const tipText = t({
    id: 'fp-fq-tip',
    name: '操作提示动态文本',
    x: 22,
    y: 114,
    width: 1096,
    height: 26,
    visible: false,
    text: '提示：单击「提示音」播放，双击切换音色，悬停查看说明；按 F 全屏，按 1/2 快速跳页，按 Esc 退出全屏。',
    style: { fontSize: 16, fontWeight: 600, color: TEAL, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  const chimePop = animate(chimeBtn, 'pop', { trigger: 'click' });
  interact(chimeBtn, 'click', [act.addVar('fp_audio_count', '1'), act.audio('fp-asset-sparkle')]);
  interact(chimeBtn, 'doubleClick', [act.audio('fp-asset-chime'), act.addVar('fp_audio_count', '1')]);
  interact(chimeBtn, 'hoverEnter', [act.setVar('fp_faq_tip_on', 'true'), act.show('fp-fq-tip', 'rise')]);
  interact(chimeBtn, 'hoverLeave', [act.setVar('fp_faq_tip_on', 'false'), act.hide('fp-fq-tip', 'fade')]);
  interact(chimeBtn, 'pressDown', [act.play('fp-fq-btn-chime', chimePop.id)]);
  interact(chimeBtn, 'pressUp', [act.stop('fp-fq-btn-chime', chimePop.id, true)]);

  interact(toggleBtn, 'click', [
    act.toggleVar('fp_faq_tip_on'),
    act.branch(when('fp_faq_tip_on', 'truthy'), [
      act.show('fp-fq-tip', 'rise'),
    ], [
      act.hide('fp-fq-tip', 'fade'),
      act.stopAudio(),
    ]),
  ]);

  interact(resetBtn, 'click', [
    act.setVar('fp_faq_order', ''),
    act.setVar('fp_faq_quiz', ''),
    act.setVar('fp_faq_tip_on', 'false'),
    act.setVar('fp_audio_count', '0'),
    act.resetPage(),
  ]);

  interact(homeBtn, 'click', [act.goto('fp-cover')]);

  const ctaPop = animate(ctaBtn, 'pop', { trigger: 'click' });
  interact(ctaBtn, 'click', [
    act.branch(when('fp_faq_quiz', 'eq', 'correct'), [
      act.audio('fp-asset-chime'),
    ]),
    act.goto('fp-ext-lab'),
  ]);
  interact(ctaBtn, 'hoverEnter', [act.setVar('fp_faq_tip_on', 'true'), act.show('fp-fq-tip', 'rise')]);
  interact(ctaBtn, 'hoverLeave', [act.setVar('fp_faq_tip_on', 'false'), act.hide('fp-fq-tip', 'fade')]);
  interact(ctaBtn, 'pressDown', [act.play('fp-fq-btn-cta', ctaPop.id)]);
  interact(ctaBtn, 'pressUp', [act.stop('fp-fq-btn-cta', ctaPop.id, true)]);

  const controlStrip = group(
    [
      shape('roundRect', {
        id: 'fp-fq-strip-bg',
        name: '控制条底板',
        x: 0,
        y: 0,
        width: 1140,
        height: 148,
        fill: { type: 'solid', color: '#FFFFFF' },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 24,
        shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
      }),
      chimeBtn,
      toggleBtn,
      resetBtn,
      homeBtn,
      ctaBtn,
      statusText,
      tipText,
    ],
    { id: 'fp-fq-strip', name: '现场控制条', x: 120, y: 808, width: 1140, height: 148 },
  );

  const foot = t({
    id: 'fp-fq-foot',
    name: '页脚',
    x: 120,
    y: 1000,
    width: 1680,
    height: 30,
    text: 'P.10 / 30 · FlowPilot 产品功能演示 · 现场互动：排序 / 测验 / 翻卡答疑',
    style: { fontSize: 17, color: '#6B7F7B', lineHeight: 1.3, valign: 'middle' },
  });

  // 页面级交互：入场编排带等待、快捷键、点击背景重置显隐并停止音频
  interact(p, 'pageEnter', [
    act.setVar('fp_faq_order', ''),
    act.setVar('fp_faq_quiz', ''),
    act.setVar('fp_faq_tip_on', 'false'),
    act.setVar('fp_audio_count', '0'),
    act.hide('fp-fq-mode', 'fade'),
    act.wait(280),
    act.show('fp-fq-welcome', 'pop'),
    act.wait(3000),
    act.hide('fp-fq-welcome', 'fade'),
    act.show('fp-fq-mode', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen()], { key: 'f' });
  interact(p, 'keyDown', [act.fullscreen(true)], { key: 'Escape' });
  interact(p, 'keyDown', [act.goto('fp-security')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-lab')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('fp-fq-welcome', 'fade'),
    act.hide('fp-fq-tip', 'fade'),
    act.setVar('fp_faq_tip_on', 'false'),
    act.stopAudio(),
  ]);

  p.nodes.push(
    kicker,
    title,
    subtitle,
    modeBadge,
    welcomeBadge,
    btnNext,
    sortNode,
    quizNode,
    flip1,
    flip2,
    flip3,
    controlStrip,
    foot,
  );

  // 入场动效：标题 → 排序与测验 → 三张答疑卡 → 控制条
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(modeBadge, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 220 });
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 300 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 620 });
  animate(flip3, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(controlStrip, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 920 });

  richNotes(p, {
    minutes: 3,
    script:
      '这一页是现场互动与答疑。左侧拖拽排序：请把 FlowPilot 的 5 步上手路线排成正确顺序——创建租户并邀请成员、连接第一个触发源、拖拽编排条件分支与审批人、用测试数据试运行并检查日志、发布流程并开启监控提醒。中间随堂测验问「上线前最应该先做哪一步」，正确答案是用测试数据试运行并检查日志；答对后进入试炼关时会触发通关提示音。右侧三张 Q&A 翻转卡回答最常见的三个问题：数据安全、是否需要开发、多久能上线，点击翻面即可看到答案。底部控制条提供提示音、提示开关、重置本页、返回封面与进入试炼关五个按钮。',
    goal: '用一页完成「学—练—问」的闭环，并让听众亲手操作排序与测验，加深对上线流程的记忆。',
    points: [
      '五步上手路线：建租户与成员 → 连接触发源 → 编排分支与审批人 → 试运行检查日志 → 发布并开启监控。',
      '上线前检查题的关键是先用测试数据试运行并检查日志，再逐步推广。',
      '三个常见问答：企业级安全（加密 / 权限 / 审计）、无代码编排、四周分阶段上线。',
    ],
    question: '如果时间只够做一件事，你会把「试运行」放到上线前还是上线后？为什么？',
    answer: '参考答案：一定放在上线前；试运行能暴露分支、审批人与回写的问题，避免把错误推给全部团队。',
    operation: '拖动左侧 5 个条目排序并点「提交检查」；在中间选择题作答；点击右侧三张卡片翻面看答案；底部「提示音」单击播放交互音、双击播放答对音，悬停显示提示；「提示开关」可切换提示并让提示音静音；「重置本页」清空变量并重载；「返回封面」回到第 1 页；键盘按 F 全屏、按 Esc 退出全屏、按 1 / 2 快速跳页；点击空白背景会关闭提示并停止音频。',
    board: '互动顺序：排序（5 步）→ 测验（1 题）→ 翻卡（3 问）。',
    transition: '演示流程和常见问答都清楚了，接下来进入试炼关，用一关关小挑战检验学习成果。',
  });
  const pageBadge = extBadge('fp-fq-pagenum', 10, false);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 11 页：结尾行动号召（深色）
function buildCtaPage(): Page {
  const p = page(
    'fp-cta',
    '结尾 CTA',
    { type: 'gradient', color: INK, color2: INK_2, angle: 160 },
    { type: 'fade', duration: 500, easing: 'easeInOutCubic' },
  );

  const confetti = effect({
    id: 'fp-x-confetti',
    name: '彩带特效',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 36,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  const kicker = t({
    id: 'fp-x-kicker',
    x: 120,
    y: 96,
    width: 420,
    height: 34,
    text: '10 · 立即开始',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const trialChip = t({
    id: 'fp-x-trial-chip',
    name: '试用资格提示',
    x: 1400,
    y: 100,
    width: 400,
    height: 52,
    visible: false,
    text: '试用资格已激活 · 团队版 14 天',
    background: { type: 'solid', color: '#123B3A' },
    radius: 26,
    style: { fontSize: 20, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const title = t({
    id: 'fp-x-title',
    x: 116,
    y: 164,
    width: 1680,
    height: 136,
    text: '把重复工作交给 FlowPilot',
    style: { fontSize: 92, fontWeight: 800, color: CREAM, lineHeight: 1.2, letterSpacing: -1 },
  });
  const subtitle = t({
    id: 'fp-x-sub',
    x: 120,
    y: 324,
    width: 1200,
    height: 52,
    text: '从今天起，让每一条业务流程自动向前。',
    style: { fontSize: 34, color: '#B8D8D3', lineHeight: 1.4 },
  });

  // 四个回顾要点
  const recap1 = recapItem({ id: 'fp-x-recap1', x: 120, num: '01', title: '事件一键接入', desc: '表单、邮件、Webhook 等 60+ 应用' });
  const recap2 = recapItem({ id: 'fp-x-recap2', x: 544, num: '02', title: '可视化智能编排', desc: '分支、并行审批与超时提醒' });
  const recap3 = recapItem({ id: 'fp-x-recap3', x: 968, num: '03', title: '自动交付与回写', desc: '同步 CRM、报表与消息通知' });
  const recap4 = recapItem({ id: 'fp-x-recap4', x: 1392, num: '04', title: '全程留痕可追溯', desc: '实时日志、告警与断点重试' });

  // 三个行动按钮
  const btnRestart = btn({
    id: 'fp-x-btn-restart',
    name: '重新演示',
    x: 120,
    y: 640,
    width: 240,
    height: 72,
    label: '重新演示',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 24, fontWeight: 700, radius: 16, paddingX: 24 },
  });
  interact(btnRestart, 'click', [act.restart()]);

  const btnSite = btn({
    id: 'fp-x-btn-site',
    name: '访问官网',
    x: 384,
    y: 640,
    width: 240,
    height: 72,
    label: '访问官网',
    icon: 'globe',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnSite, 'click', [act.url('https://example.com')]);

  const btnFull = btn({
    id: 'fp-x-btn-fullscreen',
    name: '全屏演示',
    x: 648,
    y: 640,
    width: 260,
    height: 72,
    label: '全屏演示',
    icon: 'monitor',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 24, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(btnFull, 'click', [act.fullscreen()]);

  const hint = t({
    id: 'fp-x-hint',
    x: 120,
    y: 768,
    width: 1200,
    height: 40,
    text: '演示结束 · 点击「重新演示」可从头播放，或访问官网了解更多。',
    style: { fontSize: 22, color: '#8FBDB7', lineHeight: 1.4 },
  });
  const flowImg = img({
    id: 'fp-x-flow',
    name: '自动化流程图示',
    x: 1160,
    y: 576,
    width: 640,
    height: 184,
    assetId: 'fp-asset-flow',
    fit: 'contain',
    radius: 18,
    border: { color: '#2A555B', width: 1.5, opacity: 1 },
    alt: 'FlowPilot 自动化流程图示：事件触发、条件判断、并行审批、自动回写与通知（示例流程）',
  });
  const flowHotspot = hotspot({
    id: 'fp-x-hs-flow',
    name: '流程图示说明热点',
    x: 1090,
    y: 604,
    width: 44,
    height: 44,
    label: '流程说明',
    tip: '图示为一条完整自动化链路：事件触发 → 条件判断 → 并行审批 → 自动回写与通知；每一步都会写入运行日志并支持断点重试。',
    color: MINT,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const passChip = t({
    id: 'fp-x-pass-chip',
    name: '通关提示',
    x: 1400,
    y: 770,
    width: 400,
    height: 44,
    visible: false,
    text: '通关：演示流程与测验已完成',
    background: { type: 'solid', color: '#123B3A' },
    radius: 22,
    style: { fontSize: 18, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const navHint = t({
    id: 'fp-x-navhint',
    name: '快捷操作提示',
    x: 120,
    y: 816,
    width: 1080,
    height: 32,
    visible: false,
    text: '快捷操作：悬停按钮显示说明；按 F 全屏、按 Esc 退出全屏；点击底部流程线可回到封面。',
    style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.3 },
  });
  const pageNum = t({
    id: 'fp-x-pagenum',
    name: '页码',
    x: 1500,
    y: 916,
    width: 300,
    height: 34,
    text: 'P.30 / 30 · 共 30 页',
    style: { fontSize: 18, color: '#8FBDB7', align: 'right', lineHeight: 1.3, valign: 'middle' },
  });

  // 收尾装饰线与版权
  const deco = shape('arrow', {
    id: 'fp-x-arrow',
    name: '收尾流程线',
    x: 120,
    y: 868,
    width: 1680,
    height: 24,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 3, opacity: 0.45 },
    arrowEnd: true,
  });
  const copyright = t({
    id: 'fp-x-copy',
    x: 120,
    y: 916,
    width: 1000,
    height: 34,
    text: '© 2026 FlowPilot Inc. · 让每一条业务流程自动向前',
    style: { fontSize: 20, color: '#6F9893', lineHeight: 1.3 },
  });

  const restartPop = animate(btnRestart, 'pop', { trigger: 'click' });
  const sitePop = animate(btnSite, 'pop', { trigger: 'click' });
  const fullPop = animate(btnFull, 'pop', { trigger: 'click' });
  interact(btnRestart, 'hoverEnter', [act.show('fp-x-navhint', 'fade')]);
  interact(btnRestart, 'hoverLeave', [act.hide('fp-x-navhint', 'fade')]);
  interact(btnRestart, 'pressDown', [act.play('fp-x-btn-restart', restartPop.id)]);
  interact(btnRestart, 'pressUp', [act.stop('fp-x-btn-restart', restartPop.id, true)]);
  interact(btnRestart, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(btnSite, 'hoverEnter', [act.show('fp-x-navhint', 'fade')]);
  interact(btnSite, 'hoverLeave', [act.hide('fp-x-navhint', 'fade')]);
  interact(btnSite, 'pressDown', [act.play('fp-x-btn-site', sitePop.id)]);
  interact(btnSite, 'pressUp', [act.stop('fp-x-btn-site', sitePop.id, true)]);
  interact(btnSite, 'doubleClick', [act.audio('fp-asset-sparkle')]);
  interact(btnFull, 'hoverEnter', [act.show('fp-x-navhint', 'fade')]);
  interact(btnFull, 'hoverLeave', [act.hide('fp-x-navhint', 'fade')]);
  interact(btnFull, 'pressDown', [act.play('fp-x-btn-fullscreen', fullPop.id)]);
  interact(btnFull, 'pressUp', [act.stop('fp-x-btn-fullscreen', fullPop.id, true)]);
  interact(btnFull, 'doubleClick', [act.audio('fp-asset-chime')]);
  interact(deco, 'click', [act.goto('fp-cover')]);

  p.nodes.push(
    confetti,
    kicker,
    trialChip,
    title,
    subtitle,
    recap1,
    recap2,
    recap3,
    recap4,
    btnRestart,
    btnSite,
    btnFull,
    hint,
    flowImg,
    flowHotspot,
    passChip,
    navHint,
    deco,
    copyright,
    pageNum,
  );

  // 若从客户之声页点击过「开始试用」，进入本页时弹出试用资格提示
  interact(p, 'pageEnter', [act.show('fp-x-trial-chip', 'zoom')], {
    condition: when('fp_trial_clicked', 'eq', 'yes'),
  });
  // 若在演示流程页的随堂测验中答对，进入本页时播放通关提示音并弹出通关提示
  interact(p, 'pageEnter', [act.audio('fp-asset-chime'), act.wait(280), act.show('fp-x-pass-chip', 'pop')], {
    condition: when('fp_faq_quiz', 'eq', 'correct'),
  });
  interact(p, 'keyDown', [act.fullscreen(true)], { key: 'Escape' });
  interact(p, 'keyDown', [act.goto('fp-cover')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-faq')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('fp-x-navhint', 'fade'),
    act.hide('fp-x-trial-chip', 'fade'),
    act.hide('fp-x-pass-chip', 'fade'),
    act.stopAudio(),
  ]);

  // 入场动效
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(recap1, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(recap2, 'riseIn', { startMode: 'delay', delay: 380 });
  animate(recap3, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(recap4, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(btnRestart, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(btnSite, 'fadeIn', { startMode: 'delay', delay: 680 });
  animate(btnFull, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(flowImg, 'riseIn', { startMode: 'delay', delay: 600 });
  animate(flowHotspot, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(passChip, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(deco, 'drawLine', { startMode: 'delay', delay: 500, duration: 1100 });
  animate(copyright, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(pageNum, 'fadeIn', { startMode: 'delay', delay: 880 });

  richNotes(p, {
    minutes: 2,
    script:
      '收束全篇：把重复工作交给 FlowPilot。四个要点回顾产品价值——事件一键接入、可视化智能编排、自动交付回写、全程留痕可追溯。右侧的自动化流程图示把整条链路再串一遍：触发事件、条件分支、并行审批、自动回写与通知。三个按钮分别是「重新演示」（从头播放）、「访问官网」（打开示例网址）与「全屏演示」（切换全屏）。若听众从客户之声页点击过「开始试用」，右上角会弹出试用资格提示；若在演示流程页的随堂测验中答对，还会额外播放通关提示音并显示通关提示。彩带特效用于营造发布会收尾氛围。',
    goal: '把前面 29 页的内容收束成一句行动号召，并给出下一步可立即执行的三个动作。',
    points: [
      '四个价值要点：事件一键接入、可视化智能编排、自动交付回写、全程留痕可追溯。',
      '自动化流程图示串起完整链路：事件触发 → 条件判断 → 并行审批 → 自动回写与通知。',
      '三个收尾按钮：重新演示、访问官网、全屏演示；底部流程线可点击回到封面。',
    ],
    question: '回到团队后，你准备从哪一条流程开始试点？需要拉上哪几位同事？',
    answer: '参考答案：从高频、跨人多、规则清晰的流程起步，邀请流程负责人、系统管理员与一位一线使用者组成小试点组。',
    operation: '点击「重新演示」从头播放、点击「访问官网」打开示例网址、点击「全屏演示」切换全屏；鼠标悬停在三个按钮上会显示快捷操作提示，双击按钮可播放提示音；按 Esc 退出全屏、按 1 回到封面、按 2 回到演示流程页；点击底部流程线也会回到封面；点击空白背景会收起提示与条件浮层。',
    transition: '演示到此结束，感谢聆听；欢迎在问答环节继续交流安全、集成与上线节奏。',
  });
  const pageBadge = extBadge('fp-x-badge', 30, true, 1660, 958, 140, 30);
  p.nodes.push(pageBadge);
  animate(pageBadge, 'fadeIn', { startMode: 'delay', delay: 920 });
  return p;
}

// 第 11 页：试炼关章节页（章节 06）
function buildExtLabPage(): Page {
  const p = page(
    'fp-ext-lab',
    '试炼关',
    { type: 'gradient', color: INK, color2: '#0F2E33', angle: 150 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  const sparkles = effect({
    id: 'fp-e11-sparkles',
    name: '章节星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 22,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });
  const ring = shape('ellipse', {
    id: 'fp-e11-ring',
    name: '章节装饰圆环',
    x: 1280,
    y: 130,
    width: 420,
    height: 420,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 2, opacity: 0.3 },
  });
  const star = shape('star', {
    id: 'fp-e11-star',
    name: '章节装饰星',
    x: 1660,
    y: 130,
    width: 84,
    height: 84,
    fill: { type: 'solid', color: MARIGOLD },
    opacity: 0.9,
  });
  const chapterTag = t({
    id: 'fp-e11-tag',
    name: '章节眉标',
    x: 120,
    y: 112,
    width: 620,
    height: 44,
    text: 'CHAPTER 06 / 08 · 试炼关',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 1 },
  });
  const bigNum = t({
    id: 'fp-e11-num',
    name: '章节大序号',
    x: 112,
    y: 164,
    width: 360,
    height: 190,
    text: '06',
    style: { fontFamily: MONO, fontSize: 150, fontWeight: 800, color: MINT, lineHeight: 1.2, letterSpacing: -4 },
  });
  const title = t({
    id: 'fp-e11-title',
    name: '章节标题',
    x: 470,
    y: 190,
    width: 720,
    height: 110,
    text: '试炼关',
    style: { fontSize: 84, fontWeight: 800, color: CREAM, lineHeight: 1.2 },
  });
  const subtitle = t({
    id: 'fp-e11-sub',
    name: '章节副标题',
    x: 474,
    y: 316,
    width: 960,
    height: 52,
    text: '五个小游戏，练熟自动化思维',
    style: { fontSize: 32, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const goal = t({
    id: 'fp-e11-goal',
    name: '本关任务',
    x: 474,
    y: 396,
    width: 900,
    height: 96,
    text: '本关任务：5 个小游戏练熟自动化思维——算一算、排一排、查一查、估一估、找一找。',
    padding: 16,
    background: { type: 'solid', color: '#12303A' },
    radius: 18,
    style: { fontSize: 21, color: '#CFE7E3', lineHeight: 1.5, valign: 'middle' },
  });
  const goalHotspot = hotspot({
    id: 'fp-e11-hs',
    name: '本关目标热点',
    x: 1328,
    y: 420,
    width: 44,
    height: 44,
    label: '本关目标',
    tip: '本关共 5 个小游戏：敲地鼠算术、入职流程排序、45 秒排障、ROI 计算器、功能寻宝；全部玩过就能集齐试炼关的实战经验。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const tasks = [
    { id: 'fp-e11-card1', x: 120, iconName: 'target', accent: MINT, title: '敲地鼠算术', desc: '3 × 4 ÷ 2 = ? 算对结果是几，就敲中几只地鼠。' },
    { id: 'fp-e11-card2', x: 692, iconName: 'search', accent: MARIGOLD, title: '排障与算账', desc: '45 秒找出流程卡点，再用滑块算清每月节省的工时。' },
    { id: 'fp-e11-card3', x: 1264, iconName: 'grid', accent: CORAL, title: '功能寻宝', desc: '在工作台里找出 5 个自动化彩蛋，看看它们各管什么。' },
  ];
  const taskCards = tasks.map((task) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 536,
          height: 220,
          fill: { type: 'solid', color: '#12303A' },
          stroke: { color: '#2A555B', width: 2 },
          radius: 24,
        }),
        icon({ x: 32, y: 32, width: 48, height: 48, icon: task.iconName, color: task.accent, strokeWidth: 2 }),
        t({
          x: 96,
          y: 34,
          width: 400,
          height: 44,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
        }),
        t({
          x: 32,
          y: 104,
          width: 472,
          height: 96,
          text: task.desc,
          style: { fontSize: 20, color: MUTED_DARK, lineHeight: 1.55 },
        }),
      ],
      { id: task.id, name: `本关任务：${task.title}`, x: task.x, y: 560, width: 536, height: 220 },
    ),
  );

  const startBtn = btn({
    id: 'fp-e11-btn-start',
    name: '开始闯关',
    x: 120,
    y: 830,
    width: 380,
    height: 76,
    label: '开始闯关：敲地鼠',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 26, fontWeight: 700, radius: 16, paddingX: 26 },
  });
  interact(startBtn, 'click', [act.goto('fp-ext-whack')]);
  extPress(startBtn);

  const scanBtn = btn({
    id: 'fp-e11-btn-scan',
    name: '直接看行业应用',
    x: 528,
    y: 830,
    width: 320,
    height: 76,
    label: '直接看行业应用',
    icon: 'briefcase',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 22, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(scanBtn, 'click', [act.goto('fp-ext-industry')]);
  extPress(scanBtn);

  const navHint = t({
    id: 'fp-e11-navhint',
    name: '快捷键提示',
    x: 120,
    y: 928,
    width: 1200,
    height: 30,
    visible: false,
    text: '快捷键：按 1 回签发关问答，按 2 直接进入行业应用关。',
    style: { fontSize: 17, color: '#8FBDB7', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e11-foot', 11, '章节 06 · 试炼关：五个小游戏，练熟自动化思维', true);
  const badge = extBadge('fp-e11-badge', 11, true);

  interact(startBtn, 'hoverEnter', [act.show('fp-e11-navhint', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('fp-e11-navhint', 'fade')]);
  interact(scanBtn, 'hoverEnter', [act.show('fp-e11-navhint', 'fade')]);
  interact(scanBtn, 'hoverLeave', [act.hide('fp-e11-navhint', 'fade')]);
  interact(p, 'keyDown', [act.goto('fp-faq')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-industry')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e11-navhint', 'fade')]);

  p.nodes.push(
    sparkles,
    ring,
    star,
    chapterTag,
    bigNum,
    title,
    subtitle,
    goal,
    goalHotspot,
    ...taskCards,
    startBtn,
    scanBtn,
    navHint,
    foot,
    badge,
  );

  animate(chapterTag, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0 });
  animate(ring, 'fadeIn', { startMode: 'delay', delay: 60, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 150 });
  animate(goal, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(taskCards[0], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(taskCards[1], 'riseIn', { startMode: 'delay', delay: 380 });
  animate(taskCards[2], 'riseIn', { startMode: 'delay', delay: 460 });
  animate(goalHotspot, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(scanBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(star, 'sway', { startMode: 'delay', delay: 520, duration: 3200 });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 6 章「试炼关」。先告诉听众：接下来的页面不再只是看，而是要亲手玩、亲手选。本关用 5 个小游戏把前面学到的自动化思维练熟：第 12 页敲地鼠算术，用 3 × 4 ÷ 2 练「先算清楚再动手」；第 13 页把新员工入职流程的 5 个步骤排回正确顺序；第 14 页在 45 秒里排查「审批为什么卡在第 3 步」；第 15 页拖动滑块算清每月、每年能省多少工时与成本；第 16 页在工作台里找出 5 个自动化彩蛋。底部「开始闯关」直接进入敲地鼠，「直接看行业应用」可跳到第 7 章。',
    goal: '交代试炼关的 5 个任务与玩法规则，让听众知道这一关要「动手做」而不是只听讲。',
    points: [
      '试炼关包含 5 个小游戏：敲地鼠算术、入职流程排序、限时排障、ROI 计算器、功能寻宝。',
      '每个小游戏都对应一种自动化思维：先算清、排顺序、找卡点、算收益、认功能。',
      '章节序号为 06 / 08；本关结束后依次进入第 7 章应用关与第 8 章共创关。',
    ],
    question: '如果让你来设计一条流程，你觉得最容易出错的是哪一步？是规则没想清，还是顺序没排对？',
    answer: '参考答案：多数问题出在「规则没想清」与「交接没排好」；接下来的小游戏会分别训练这两种能力。',
    operation: '点击「开始闯关：敲地鼠」进入第 12 页；点击「直接看行业应用」跳到第 17 页；悬停按钮会显示快捷键提示；按 1 回到第 10 页问答，按 2 直达行业应用关；点击空白背景可收起提示。',
    transition: '先来第一关：算对算式，敲中对应数量的地鼠。',
  });
  return p;
}

// 第 12 页：敲地鼠算术（试炼关 · 计数小游戏）
function buildExtWhackPage(): Page {
  const p = page(
    'fp-ext-whack',
    '敲地鼠算术',
    { type: 'gradient', color: INK, color2: '#0E2A2F', angle: 150 },
    { type: 'slideLeft', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e12-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '12 · 试炼关 · 敲地鼠算术',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e12-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '敲地鼠：答案算对，敲中几只就点几只',
    style: { fontSize: 52, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e12-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '题面是一道算式：先算出结果，结果是多少就敲几只地鼠；敲满即过关。',
    style: { fontSize: 24, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e12-btn-next', '进入排序挑战', 'fp-ext-sort', true);

  // 左侧题面与操作区
  const winBanner = t({
    id: 'fp-e12-win',
    name: '过关横幅',
    x: 32,
    y: 396,
    width: 496,
    height: 96,
    visible: false,
    text: '过关！3 × 4 ÷ 2 = 6\n正好敲中 6 只地鼠',
    background: { type: 'solid', color: MARIGOLD },
    radius: 16,
    style: { fontSize: 24, fontWeight: 800, color: INK, align: 'center', valign: 'middle', lineHeight: 1.35 },
  });
  const hintText = t({
    id: 'fp-e12-hint',
    name: '算题提示',
    x: 32,
    y: 506,
    width: 496,
    height: 56,
    visible: false,
    text: '提示：先算 3 × 4 = 12，再算 12 ÷ 2 = 6；敲过的地鼠会藏起来。',
    style: { fontSize: 17, color: '#B8D8D3', lineHeight: 1.45 },
  });
  const resetBtn = btn({
    id: 'fp-e12-btn-reset',
    name: '重新开始按钮',
    x: 32,
    y: 568,
    width: 236,
    height: 60,
    label: '重新开始',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#1A444C', hoverBackground: '#235A63', textColor: CREAM, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });
  const hintBtn = btn({
    id: 'fp-e12-btn-hint',
    name: '看提示按钮',
    x: 288,
    y: 568,
    width: 240,
    height: 60,
    label: '看提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: MINT, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });

  const leftPanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 560,
        height: 640,
        fill: { type: 'solid', color: '#12303A' },
        stroke: { color: '#2A555B', width: 2 },
        radius: 28,
      }),
      t({
        x: 32,
        y: 28,
        width: 160,
        height: 38,
        text: '算式题面',
        background: { type: 'solid', color: '#103A3F' },
        radius: 19,
        style: { fontSize: 18, fontWeight: 700, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        x: 32,
        y: 78,
        width: 496,
        height: 122,
        text: '3 × 4 ÷ 2 = ?',
        style: { fontFamily: MONO, fontSize: 58, fontWeight: 800, color: MARIGOLD, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      shape('rect', { x: 32, y: 216, width: 496, height: 2, fill: { type: 'solid', color: '#2A555B' } }),
      t({
        x: 32,
        y: 234,
        width: 496,
        height: 64,
        text: '结果是多少，就用点击敲中几只地鼠。',
        style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.5 },
      }),
      t({
        x: 32,
        y: 312,
        width: 496,
        height: 70,
        text: '已敲击 {{fp_wm_hits}} / 6 只',
        background: { type: 'solid', color: '#0F3238' },
        padding: 8,
        radius: 16,
        style: { fontSize: 38, fontWeight: 800, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      winBanner,
      hintText,
      resetBtn,
      hintBtn,
    ],
    { id: 'fp-e12-left', name: '算式题面面板', x: 120, y: 276, width: 560, height: 640 },
  );

  // 右侧 3 × 3 地鼠阵地
  const moles: ButtonNode[] = [];
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const mole = btn({
      id: `fp-e12-mole-${i + 1}`,
      name: `地鼠 ${i + 1}`,
      x: 40 + col * 336,
      y: 84 + row * 178,
      width: 312,
      height: 160,
      label: `地鼠 ${i + 1}`,
      icon: 'target',
      iconPosition: 'left',
      hoverEffect: 'scale',
      style: {
        background: '#6B4226',
        hoverBackground: '#8A5632',
        textColor: '#FFE9CC',
        fontSize: 30,
        fontWeight: 700,
        radius: 22,
        paddingX: 20,
        borderColor: '#B77A48',
        borderWidth: 3,
      },
    });
    interact(
      mole,
      'click',
      [
        act.hide(mole.id, 'none'),
        act.addVar('fp_wm_hits', '1'),
        act.audio('fp-asset-sparkle'),
        act.show('fp-e12-hitfx', 'none'),
        act.branch(when('fp_wm_hits', 'eq', '6'), [
          act.show('fp-e12-win', 'pop'),
          act.show('fp-e12-confetti', 'none'),
          act.audio('fp-asset-chime'),
        ]),
      ],
      { condition: when('fp_wm_hits', 'lt', '6') },
    );
    moles.push(mole);
  }

  const gridPanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 1060,
        height: 640,
        fill: { type: 'linear', color: '#12343A', color2: '#0B1F24', angle: 145 },
        stroke: { color: '#275159', width: 2 },
        radius: 28,
      }),
      t({
        x: 40,
        y: 20,
        width: 520,
        height: 36,
        text: '地鼠阵地 · 3 × 3',
        style: { fontSize: 22, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
      }),
      t({
        x: 540,
        y: 24,
        width: 480,
        height: 28,
        text: '每只只能敲一次，最多计 6 只',
        style: { fontSize: 17, color: '#8FBDB7', align: 'right', lineHeight: 1.3, wrap: false },
      }),
      ...moles,
    ],
    { id: 'fp-e12-grid', name: '地鼠阵地', x: 740, y: 276, width: 1060, height: 640 },
  );

  const confetti = effect({
    id: 'fp-e12-confetti',
    name: '过关彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const hitFx = effect({
    id: 'fp-e12-hitfx',
    name: '敲中星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MARIGOLD, MINT, CREAM],
    count: 18,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e12-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回试炼关 · 2 进入排序挑战',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e12-foot', 12, '试炼关 · 敲地鼠算术：3 × 4 ÷ 2 = 6', true);
  const badge = extBadge('fp-e12-badge', 12, true);

  interact(resetBtn, 'click', [
    act.setVar('fp_wm_hits', '0'),
    act.hide('fp-e12-win', 'fade'),
    act.hide('fp-e12-confetti', 'none'),
    act.hide('fp-e12-hitfx', 'none'),
    act.hide('fp-e12-hint', 'fade'),
    ...moles.map((mole) => act.show(mole.id, 'pop')),
  ]);
  interact(hintBtn, 'click', [act.toggle('fp-e12-hint', 'fade'), act.audio('fp-asset-sparkle')]);
  extPress(resetBtn);
  extPress(hintBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e12-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e12-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_wm_hits', '0')]);
  interact(p, 'keyDown', [act.goto('fp-ext-lab')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-sort')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e12-navhint', 'fade')]);

  p.nodes.push(confetti, hitFx, kicker, title, subtitle, btnNext, leftPanel, gridPanel, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(leftPanel, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(gridPanel, 'slideInRight', { startMode: 'delay', delay: 240 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });
  moles.forEach((mole, index) => {
    animate(mole, 'zoomIn', { startMode: 'delay', delay: 300 + index * 40 });
  });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「敲地鼠算术」小游戏。题面是 3 × 4 ÷ 2：按运算顺序先乘除后加减，3 × 4 = 12，再算 12 ÷ 2 = 6，所以答案要敲 6 只地鼠。请一位同学上台点击地鼠，每敲一只，左侧「已敲击 x / 6 只」会同步加一，敲过的地鼠会藏起来；敲满 6 只时弹出「过关」横幅、播放彩带与提示音。敲错了或想重来，点「重新开始」即可把 9 只地鼠全部放回来、计数归零。想不起来可以先点「看提示」。这个游戏练的是「先算清楚再动手」：自动化流程也一样，规则没算清就直接上线，很容易多敲或漏敲。',
    goal: '用计数小游戏训练「先算清再执行」的规则意识，并体验计数器、条件分支与过关反馈。',
    points: [
      '3 × 4 ÷ 2 按从左到右的乘除顺序计算：3 × 4 = 12，12 ÷ 2 = 6，答案是 6 只。',
      '已敲击计数由变量 fp_wm_hits 累加，显示为「已敲击 x / 6 只」。',
      '敲满第 6 只触发条件分支：弹出过关横幅、播放彩带与提示音；数据齐全后不能再多敲。',
    ],
    question: '如果题目换成「3 + 4 × 2」，答案还是 6 吗？为什么？',
    answer: '参考答案：不是，先算乘法 4 × 2 = 8，再加 3 得 11；运算顺序不同，结果就不同，流程规则里的优先级也一样重要。',
    operation: '点击右侧 9 只地鼠中的任意一只进行敲击，每只只能敲一次；敲满 6 只自动弹出过关横幅与彩带；点「看提示」可显示算式提示；点「重新开始」会清空计数并恢复所有地鼠；按 1 回试炼关章节页，按 2 进入排序挑战。',
    board: '板书：3 × 4 ÷ 2 = 12 ÷ 2 = 6；规则先算清，执行才不跑偏。',
    transition: '算完数字，接下来排一排：新员工入职流程的正确顺序是什么？',
  });
  return p;
}

// 第 13 页：入职流程拖拽排序（试炼关 · 互动练习）
function buildExtSortPage(): Page {
  const p = page(
    'fp-ext-sort',
    '入职流程排序',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideUp', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e13-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '13 · 试炼关 · 流程排序',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e13-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '排一排：新员工入职流程的正确顺序',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e13-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '五步入职自动化从收到 Offer 到试用期提醒，把被打乱的卡片拖回正确顺序。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e13-btn-next', '进入排障挑战', 'fp-ext-diag', false);

  const sortItems = [
    { id: 'fp-e13-item-1', text: '① 收到 Offer，录入员工档案' },
    { id: 'fp-e13-item-2', text: '② 自动创建邮箱、账号与系统权限' },
    { id: 'fp-e13-item-3', text: '③ 推送入职任务清单与首日日程' },
    { id: 'fp-e13-item-4', text: '④ 分配导师并开启 30 天带教计划' },
    { id: 'fp-e13-item-5', text: '⑤ 试用期里程碑到期自动提醒' },
  ];
  const sortNode = sortable({
    id: 'fp-e13-sort',
    name: '入职流程拖拽排序',
    x: 120,
    y: 272,
    width: 860,
    height: 600,
    prompt: '请按正确顺序排列新员工入职自动化的 5 个步骤',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical',
    shuffle: true,
    variableName: 'fp_ext_sort',
    explanation: '先建人（入职档案），再开权（账号与权限），然后派发任务与首日日程，接着分配导师带教，最后用试用期里程碑提醒收尾。',
    correctText: '排序正确！五步入职流程已掌握。',
    wrongText: '顺序还不对，按「建人 → 开权 → 派任务 → 配导师 → 到期提醒」再排一次。',
    style: {
      promptColor: INK,
      itemBg: '#FFFFFF',
      itemBorder: '#CBD7D3',
      itemTextColor: '#263532',
      activeBg: '#EAF4F1',
      activeBorder: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: TEAL,
      fontSize: 20,
      radius: 14,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });

  // 右列：口诀卡、翻转卡、结果与操作按钮（分组内使用相对坐标）
  const tipCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 780,
        height: 220,
        fill: { type: 'solid', color: '#FFFFFF' },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 24,
        shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
      }),
      icon({ id: 'fp-e13-tip-icon', name: '口诀灯泡图标', x: 32, y: 28, width: 44, height: 44, icon: 'lightbulb', color: '#B98412', strokeWidth: 2 }),
      t({
        id: 'fp-e13-tip-title',
        name: '口诀标题',
        x: 90,
        y: 28,
        width: 640,
        height: 44,
        text: '口诀：先建人，再开权，然后给任务',
        style: { fontSize: 26, fontWeight: 700, color: INK, lineHeight: 1.3 },
      }),
      t({
        id: 'fp-e13-tip-body',
        name: '口诀说明',
        x: 32,
        y: 88,
        width: 716,
        height: 108,
        text: '入职流程的规则最清晰：先确认「人」已入职，账号权限与任务清单才能自动派发；导师带教在入职当天安排，试用期提醒放在最后。',
        style: { fontSize: 21, color: MUTED_LIGHT, lineHeight: 1.6 },
      }),
    ],
    { id: 'fp-e13-tip', name: '排序口诀卡片', x: 1020, y: 272, width: 780, height: 220 },
  );

  const flip1 = flip({
    id: 'fp-e13-flip1',
    name: '问答翻卡：为什么先建账号再派任务',
    x: 1020,
    y: 512,
    width: 780,
    height: 200,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 为什么先建账号再派任务？', body: '「顺序反了会怎样？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A · 账号是任务的载体', body: '账号与权限未开通，任务清单与首日日程就无处推送。', background: INK, color: CREAM, accent: MINT },
  });
  const hotspotNode = hotspot({
    id: 'fp-e13-hs',
    name: '排序思路热点',
    x: 1744,
    y: 526,
    width: 44,
    height: 44,
    label: '排序思路',
    tip: '先找有依赖关系的步骤：没有员工档案就无法开账号，没有账号就无法推送任务，因此「建人 → 开权 → 派任务」的顺序不能颠倒。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const statusText = t({
    id: 'fp-e13-status',
    name: '检查结果动态文本',
    x: 1020,
    y: 730,
    width: 780,
    height: 46,
    text: '检查结果：{{fp_ext_sort == "1" ? "顺序全部正确，入职流程已通关" : (fp_ext_sort == "0" ? "顺序还不对，看看右侧口诀再试" : "尚未提交检查")}}',
    background: { type: 'solid', color: '#FFFFFF' },
    padding: 10,
    radius: 14,
    style: { fontSize: 19, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const hintText = t({
    id: 'fp-e13-hint',
    name: '排序提示',
    x: 1020,
    y: 786,
    width: 780,
    height: 34,
    visible: false,
    text: '小提示：账号权限排在任务清单之前，导师带教在入职当天安排，试用期提醒最后。',
    style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const hintBtn = btn({
    id: 'fp-e13-btn-hint',
    name: '看提示按钮',
    x: 1020,
    y: 834,
    width: 220,
    height: 56,
    label: '看提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const resetBtn = btn({
    id: 'fp-e13-btn-reset',
    name: '重置本页按钮',
    x: 1260,
    y: 834,
    width: 220,
    height: 56,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const navHint = t({
    id: 'fp-e13-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回敲地鼠 · 2 进入排障挑战',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e13-foot', 13, '试炼关 · 入职流程排序：建人 → 开权 → 派任务', false);
  const badge = extBadge('fp-e13-badge', 13, false);

  interact(hintBtn, 'click', [act.toggle('fp-e13-hint', 'fade')]);
  interact(resetBtn, 'click', [act.setVar('fp_ext_sort', ''), act.resetPage()]);
  extPress(hintBtn);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e13-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e13-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_sort', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-whack')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-diag')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e13-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, sortNode, tipCard, flip1, hotspotNode, statusText, hintText, hintBtn, resetBtn, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 200 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 380 });
  animate(hotspotNode, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 580 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(tipCard.children[1], 'sway', { startMode: 'delay', delay: 620, duration: 3400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是入职流程拖拽排序。左侧 5 张卡片被打乱了顺序，请把它们拖成正确流程：① 收到 Offer，录入员工档案；② 自动创建邮箱、账号与系统权限；③ 推送入职任务清单与首日日程；④ 分配导师并开启 30 天带教计划；⑤ 试用期里程碑到期自动提醒。判断依据是有依赖关系：没有员工档案就无法开账号，没有账号就无法推送任务与日程，所以「建人 → 开权 → 派任务」不能颠倒。排好后点「提交检查」，右侧结果栏会显示对错；点「看提示」可以展开提示，点「重置本页」可以打乱重排。右侧翻转卡再补充一句：账号是任务的载体。',
    goal: '通过拖拽排序理解流程步骤之间的依赖关系，掌握「先建人、再开权、后派任务」的上手顺序。',
    points: [
      '五步入职流程：录入员工档案 → 创建账号与权限 → 推送任务清单与日程 → 分配导师带教 → 试用期里程碑提醒。',
      '排序的关键是找依赖：没有档案就不能开权限，没有权限就不能派任务。',
      '排序结果写入变量 fp_ext_sort（1 正确 / 0 错误），右侧状态栏会实时切换文字。',
    ],
    question: '如果公司临时决定先给新同事发电脑和工牌，这一步应该插在流程的哪个位置？',
    answer: '参考答案：插在「收到 Offer 并录入档案」之后、「推送任务清单」之前，属于入职准备环节，不影响后续账号与任务。',
    operation: '拖动左侧 5 个条目按正确顺序排列，点「提交检查」查看对错；点击右侧翻卡查看「为什么先建账号再派任务」；点击金色热点查看排序思路；点「看提示」展开提示，点「重置本页」打乱重来；按 1 回敲地鼠页，按 2 进入排障挑战；点击空白背景收起快捷键提示。',
    board: '板书：建人 → 开权 → 派任务 → 配导师 → 到期提醒。',
    transition: '顺序排好了，下一关加一点难度：限时 45 秒，找出审批卡壳的原因。',
  });
  return p;
}

// 第 14 页：45 秒限时排障挑战（试炼关 · 计时 + 选择题 + 线索热点）
function buildExtDiagPage(): Page {
  const p = page(
    'fp-ext-diag',
    '限时排障挑战',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e14-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '14 · 试炼关 · 限时排障',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e14-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '45 秒排障挑战：审批为什么卡在第 3 步？',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e14-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '计时开始后，对照三条线索，找出报销审批流程停摆的最可能原因。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e14-btn-next', '进入收益计算器', 'fp-ext-roi', false);

  // 左列：45 秒倒计时与排障方法
  const countdown = timer({
    id: 'fp-e14-timer',
    name: '45 秒排障计时器',
    x: 120,
    y: 272,
    width: 480,
    height: 180,
    mode: 'countdown',
    duration: 45,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！对照右侧线索继续排查',
    style: { color: INK, bg: '#FFFFFF', borderColor: '#DCE6E3', accent: CORAL, fontSize: 52, radius: 24 },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const timerNote = t({
    id: 'fp-e14-timernote',
    name: '排障方法说明',
    x: 120,
    y: 468,
    width: 480,
    height: 116,
    text: '排障方法：先看日志报错，再看哪个环节耗时最长，最后核对负责人配置。',
    padding: 16,
    background: { type: 'solid', color: '#FFFFFF' },
    radius: 18,
    style: { fontSize: 19, color: MUTED_LIGHT, lineHeight: 1.55, valign: 'middle' },
  });
  const hintBtn = btn({
    id: 'fp-e14-btn-hint',
    name: '看排障口诀按钮',
    x: 120,
    y: 600,
    width: 240,
    height: 56,
    label: '看排障口诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 14, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const flowBtn = btn({
    id: 'fp-e14-btn-flow',
    name: '启用超时转交规则按钮',
    x: 120,
    y: 670,
    width: 480,
    height: 64,
    label: '把经验写进流程：启用超时转交',
    icon: 'clock',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: TEAL, hoverBackground: '#17524B', textColor: CREAM, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 18 },
  });
  const hintText = t({
    id: 'fp-e14-hint',
    name: '排障口诀',
    x: 120,
    y: 748,
    width: 480,
    height: 116,
    visible: false,
    text: '排障口诀：先定位「卡在哪一步」→ 再读日志关键词 → 最后查配置与权限。',
    padding: 14,
    background: { type: 'solid', color: '#EAF4F1' },
    radius: 18,
    style: { fontSize: 19, fontWeight: 600, color: '#13544D', lineHeight: 1.55, valign: 'middle' },
  });
  const statusText = t({
    id: 'fp-e14-status',
    name: '排障结果动态文本',
    x: 120,
    y: 888,
    width: 480,
    height: 46,
    text: '排障结果：{{fp_ext_diag == "correct" ? "定位正确 · 审批人配置问题" : (fp_ext_diag == "wrong" ? "尚未定位，对照线索再试" : "待作答")}}',
    background: { type: 'solid', color: '#FFFFFF' },
    padding: 10,
    radius: 14,
    style: { fontSize: 19, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });

  // 中列：限时排障选择题
  const quizNode = quiz({
    id: 'fp-e14-quiz',
    name: '排障原因选择题',
    x: 640,
    y: 272,
    width: 660,
    height: 600,
    prefix: '限时排障 · 单选题',
    question: '报销审批流程停在第 3 步，日志停在「等待审批人」，最可能的原因是？',
    options: [
      { id: 'fp-e14-opt-a', text: '审批人角色未配置，或审批人休假且没有转交', correct: true },
      { id: 'fp-e14-opt-b', text: '浏览器缓存导致页面卡顿', correct: false },
      { id: 'fp-e14-opt-c', text: '表单字段没有填写完整', correct: false },
      { id: 'fp-e14-opt-d', text: '数据库磁盘空间不足', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fp_ext_diag',
    explanation: '日志停在「等待审批人」且已等待 6 小时，说明流程在等人而不是等系统：应检查审批角色是否配置、审批人是否休假，以及有没有设置超时转交。',
    correctText: '排查正确！先查审批人配置与超时转交规则。',
    wrongText: '再看看三条线索：日志说的是「等审批人」，不是系统报错。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      optionBg: '#F3F8F6',
      optionHoverBg: '#E8F2EF',
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const confirmChip = t({
    id: 'fp-e14-confirm',
    name: '规则启用确认',
    x: 640,
    y: 892,
    width: 660,
    height: 44,
    visible: false,
    text: '已启用：超时 2 小时自动转交备选审批人',
    background: { type: 'solid', color: '#123B3A' },
    radius: 22,
    style: { fontSize: 19, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  // 右列：三条排障线索（分组卡片 + 热点）
  const clues = [
    {
      id: 'fp-e14-clue1',
      y: 296,
      title: '线索 1 · 运行日志',
      desc: '日志最后一行：waiting for approver，已等待 6 小时。',
      tip: '日志没有报错，只是停在「等待审批人」：说明流程不是在等系统，而是在等人。',
    },
    {
      id: 'fp-e14-clue2',
      y: 456,
      title: '线索 2 · 节点耗时',
      desc: '前两步共耗时 12 秒，第 3 步已停留 6 小时。',
      tip: '前两步 12 秒就完成了，只有第 3 步停在等待审批；耗时集中点就是卡点。',
    },
    {
      id: 'fp-e14-clue3',
      y: 616,
      title: '线索 3 · 负责人配置',
      desc: '审批角色 finance_manager 只绑定 1 人，该同事本周休假。',
      tip: '审批角色只绑定了 1 位负责人且本周休假，又没有设置超时转交，流程自然卡住。',
    },
  ];
  const clueCards = clues.map((clue) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 460,
          height: 140,
          fill: { type: 'solid', color: '#FFFFFF' },
          stroke: { color: '#DCE6E3', width: 2 },
          radius: 20,
          shadow: { enabled: true, color: INK, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.07 },
        }),
        t({
          x: 24,
          y: 16,
          width: 400,
          height: 34,
          text: clue.title,
          style: { fontSize: 20, fontWeight: 700, color: TEAL, lineHeight: 1.3 },
        }),
        t({
          x: 24,
          y: 56,
          width: 412,
          height: 72,
          text: clue.desc,
          style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.5 },
        }),
      ],
      { id: clue.id, name: clue.title, x: 1340, y: clue.y, width: 460, height: 140 },
    ),
  );
  const clueHotspots = clues.map((clue, index) =>
    hotspot({
      id: `${clue.id}-hs`,
      name: `${clue.title}热点`,
      x: 1740,
      y: clue.y + 14,
      width: 44,
      height: 44,
      label: `线索 ${index + 1}`,
      tip: clue.tip,
      color: MARIGOLD,
      labelColor: INK,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 300,
    }),
  );
  const clueHint = t({
    id: 'fp-e14-cluehint',
    name: '线索串联说明',
    x: 1340,
    y: 786,
    width: 460,
    height: 74,
    text: '把三条线索连起来：日志说「等人」→ 耗时停在这一步 → 负责人休假且没有转交规则。',
    style: { fontSize: 18, color: MUTED_LIGHT, lineHeight: 1.55 },
  });

  const spark = effect({
    id: 'fp-e14-spark',
    name: '规则生效星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD],
    count: 24,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e14-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回排序挑战 · 2 进入收益计算器',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e14-foot', 14, '试炼关 · 限时排障：日志 → 耗时 → 负责人配置', false);
  const badge = extBadge('fp-e14-badge', 14, false);

  interact(hintBtn, 'click', [act.toggle('fp-e14-hint', 'fade')]);
  interact(flowBtn, 'click', [
    act.hide('fp-e14-confirm', 'fade'),
    act.wait(80),
    act.show('fp-e14-confirm', 'pop'),
    act.show('fp-e14-spark', 'none'),
    act.audio('fp-asset-chime'),
  ]);
  extPress(hintBtn);
  extPress(flowBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e14-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e14-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_diag', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-sort')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-roi')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e14-navhint', 'fade')]);

  p.nodes.push(
    spark,
    kicker,
    title,
    subtitle,
    btnNext,
    countdown,
    timerNote,
    hintBtn,
    flowBtn,
    hintText,
    statusText,
    quizNode,
    confirmChip,
    ...clueCards,
    ...clueHotspots,
    clueHint,
    navHint,
    foot,
    badge,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(countdown, 'zoomIn', { startMode: 'delay', delay: 180 });
  animate(timerNote, 'fadeIn', { startMode: 'delay', delay: 260 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 260 });
  animate(clueCards[0], 'riseIn', { startMode: 'delay', delay: 340 });
  animate(clueCards[1], 'riseIn', { startMode: 'delay', delay: 410 });
  animate(clueCards[2], 'riseIn', { startMode: 'delay', delay: 480 });
  animate(clueHotspots[0], 'zoomIn', { startMode: 'delay', delay: 450 });
  animate(clueHotspots[1], 'zoomIn', { startMode: 'delay', delay: 510 });
  animate(clueHotspots[2], 'zoomIn', { startMode: 'delay', delay: 570 });
  animate(clueHint, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(flowBtn, 'riseIn', { startMode: 'delay', delay: 740 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 780 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是 45 秒限时排障挑战。请一位同学点击左侧计时器的开始键，然后在 45 秒内对照右侧三条线索找出原因：线索 1 运行日志最后一行的关键词是 waiting for approver，已等待 6 小时，说明流程在等人而不是等系统；线索 2 节点耗时显示前两步只花了 12 秒，第 3 步停留 6 小时，卡点就在这一步；线索 3 负责人配置显示审批角色 finance_manager 只绑定了 1 人，而这位同事本周休假。三条线索连起来，答案就是 A：审批人角色未配置或审批人休假且没有转交。答对后左下角动态文字会显示「定位正确」。最后点击「把经验写进流程：启用超时转交」，把这次的排障结论固化成规则。',
    goal: '用限时情境训练「看日志 → 看耗时 → 查配置」的排障顺序，并把经验固化为超时转交规则。',
    points: [
      '排障顺序：先定位卡在哪一步，再读日志关键词，最后核对负责人配置与权限。',
      '日志停在「等待审批人」属于等人而非等系统，优先查审批角色、休假与超时转交。',
      '把排障结论写回流程：超时自动转交备选审批人，避免同一个坑再踩第二次。',
    ],
    question: '如果审批角色绑定的是 3 位同事，但都没有超时转交规则，流程还可能卡住吗？',
    answer: '参考答案：可能。如果 3 位审批人同时出差或没人认领，流程仍会等待；所以「多审批人 + 超时转交」要一起配置。',
    operation: '点击计时器上的开始按钮开启 45 秒倒计时；点击线索卡右上角的金色热点查看每条线索的解读；在中间选择题中选出最可能原因；点「看排障口诀」可切换口诀提示；点「把经验写进流程：启用超时转交」会弹出确认条并播放星光特效与提示音；按 1 回排序挑战，按 2 进入收益计算器。',
    board: '板书：卡点 = 日志关键词 + 耗时最长节点 + 负责人配置。',
    transition: '排障靠经验，算账靠数据：下一页用滑块算清每月到底能省多少小时。',
  });
  return p;
}

// 第 15 页：ROI 收益计算器（试炼关 · 滑块 + 动态公式）
function buildExtRoiPage(): Page {
  const p = page(
    'fp-ext-roi',
    'ROI 收益计算器',
    { type: 'gradient', color: LIGHT_BG, color2: '#EAF3F0', angle: 160 },
    { type: 'slideRight', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e15-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '15 · 试炼关 · 收益计算器',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e15-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '拖一拖：每月到底能省下多少小时？',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e15-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '拖动三个滑块改变假设，右侧实时算出每月、每年的节省工时与人力成本。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e15-btn-next', '进入功能寻宝', 'fp-ext-hunt', false);

  const resetBtn = btn({
    id: 'fp-e15-btn-reset',
    name: '重置假设按钮',
    x: 332,
    y: 540,
    width: 160,
    height: 60,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: INK, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 14, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const calcBtn = btn({
    id: 'fp-e15-btn-calc',
    name: '生成落地建议按钮',
    x: 32,
    y: 540,
    width: 280,
    height: 60,
    label: '生成落地建议',
    icon: 'target',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 16 },
  });

  const leftPanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 720,
        height: 640,
        fill: { type: 'solid', color: '#FFFFFF' },
        stroke: { color: '#DCE6E3', width: 2 },
        radius: 28,
        shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.07 },
      }),
      t({
        x: 32,
        y: 26,
        width: 560,
        height: 40,
        text: '假设条件',
        style: { fontSize: 24, fontWeight: 700, color: INK, lineHeight: 1.3 },
      }),
      t({
        x: 32,
        y: 76,
        width: 656,
        height: 48,
        text: '周均重复 {{fp_roi_flows}} 次 · 单次 {{fp_roi_min}} 分钟 · 可自动化 {{fp_roi_rate}}%',
        background: { type: 'solid', color: '#EAF4F1' },
        padding: 8,
        radius: 12,
        style: { fontSize: 19, fontWeight: 700, color: '#13544D', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      slider({
        id: 'fp-e15-slider-flows',
        name: '每周重复流程次数滑块',
        x: 32,
        y: 136,
        width: 656,
        height: 104,
        label: '每周重复流程次数',
        min: 1,
        max: 30,
        step: 1,
        value: 12,
        unit: '次/周',
        decimals: 0,
        showValue: true,
        variableName: 'fp_roi_flows',
        syncFromVariable: false,
        trackColor: '#E1EBE8',
        fillColor: TEAL,
        thumbColor: MARIGOLD,
        textColor: INK,
        fontSize: 20,
      }),
      slider({
        id: 'fp-e15-slider-min',
        name: '单次人工耗时滑块',
        x: 32,
        y: 248,
        width: 656,
        height: 104,
        label: '单次人工耗时',
        min: 5,
        max: 60,
        step: 5,
        value: 20,
        unit: '分钟',
        decimals: 0,
        showValue: true,
        variableName: 'fp_roi_min',
        syncFromVariable: false,
        trackColor: '#E1EBE8',
        fillColor: MARIGOLD,
        thumbColor: TEAL,
        textColor: INK,
        fontSize: 20,
      }),
      slider({
        id: 'fp-e15-slider-rate',
        name: '可自动化比例滑块',
        x: 32,
        y: 360,
        width: 656,
        height: 104,
        label: '可自动化比例',
        min: 10,
        max: 100,
        step: 10,
        value: 70,
        unit: '%',
        decimals: 0,
        showValue: true,
        variableName: 'fp_roi_rate',
        syncFromVariable: false,
        trackColor: '#E1EBE8',
        fillColor: CORAL,
        thumbColor: TEAL,
        textColor: INK,
        fontSize: 20,
      }),
      t({
        x: 32,
        y: 470,
        width: 656,
        height: 32,
        text: '按每月 4 周、人力成本 ¥80/小时估算（演示示例）。',
        style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.4 },
      }),
      calcBtn,
      resetBtn,
      hotspot({
        id: 'fp-e15-hs',
        name: '计算口径热点',
        x: 648,
        y: 24,
        width: 44,
        height: 44,
        label: '计算口径',
        tip: '公式：每周次数 × 4 周 × 单次耗时 × 自动化比例 ÷ 60 = 每月节省小时；再乘以 12 与 ¥80/小时，得到年节省工时与人力成本（演示示例）。',
        color: MARIGOLD,
        labelColor: INK,
        labelPosition: 'left',
        pulse: true,
        tipWidth: 300,
      }),
    ],
    { id: 'fp-e15-left', name: '假设条件面板', x: 120, y: 272, width: 720, height: 640 },
  );

  const rightPanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 920,
        height: 640,
        fill: { type: 'linear', color: '#12343A', color2: '#0B1F24', angle: 145 },
        stroke: { color: '#275159', width: 2 },
        radius: 28,
      }),
      t({
        x: 32,
        y: 26,
        width: 460,
        height: 34,
        text: '实时估算结果',
        style: { fontFamily: MONO, fontSize: 22, fontWeight: 700, color: MINT, lineHeight: 1.3 },
      }),
      t({
        x: 32,
        y: 76,
        width: 856,
        height: 112,
        text: '{{round(fp_roi_flows * 4 * fp_roi_min * fp_roi_rate / 100 / 60, 1)}} 小时',
        style: { fontSize: 72, fontWeight: 800, color: MINT, lineHeight: 1.2, valign: 'middle', wrap: false },
      }),
      t({
        x: 32,
        y: 190,
        width: 420,
        height: 34,
        text: '每月节省工时',
        style: { fontSize: 22, color: MUTED_DARK, lineHeight: 1.3 },
      }),
      t({
        x: 32,
        y: 242,
        width: 430,
        height: 56,
        text: '年节省 {{round(fp_roi_flows * 4 * fp_roi_min * fp_roi_rate / 100 / 60 * 12, 0)}} 小时',
        style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.3, wrap: false },
      }),
      t({
        x: 470,
        y: 242,
        width: 426,
        height: 56,
        text: '年省成本 ¥{{round(fp_roi_flows * 4 * fp_roi_min * fp_roi_rate / 100 / 60 * 12 * 80, 0)}}',
        style: { fontSize: 28, fontWeight: 700, color: MARIGOLD, lineHeight: 1.3, wrap: false },
      }),
      shape('rect', { x: 32, y: 324, width: 856, height: 2, fill: { type: 'solid', color: '#2A555B' } }),
      t({
        id: 'fp-e15-placeholder',
        name: '建议占位文本',
        x: 32,
        y: 352,
        width: 856,
        height: 150,
        text: '点击左侧「生成落地建议」，按当前假设给出试点排期建议。',
        padding: 14,
        background: { type: 'solid', color: '#12303A' },
        radius: 16,
        style: { fontSize: 21, color: '#8FBDB7', lineHeight: 1.5, valign: 'middle' },
      }),
      t({
        id: 'fp-e15-rec-high',
        name: '高自动化比例建议',
        x: 32,
        y: 352,
        width: 856,
        height: 150,
        visible: false,
        text: '建议：自动化比例高于 60%，把这条流程排进本月试点计划，\n同步度量交付周期与人工工时两项指标。',
        padding: 14,
        background: { type: 'solid', color: '#123B3A' },
        radius: 16,
        style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
      }),
      t({
        id: 'fp-e15-rec-mid',
        name: '中自动化比例建议',
        x: 32,
        y: 352,
        width: 856,
        height: 150,
        visible: false,
        text: '建议：自动化比例在 30%–60% 之间，先把规则最固定的环节自动化，\n再逐步扩展到审批与回写。',
        padding: 14,
        background: { type: 'solid', color: '#123B3A' },
        radius: 16,
        style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
      }),
      t({
        id: 'fp-e15-rec-low',
        name: '低自动化比例建议',
        x: 32,
        y: 352,
        width: 856,
        height: 150,
        visible: false,
        text: '建议：自动化比例低于 30%，先梳理流程规则与表单字段，\n把可规则化的步骤提纯后再上线。',
        padding: 14,
        background: { type: 'solid', color: '#123B3A' },
        radius: 16,
        style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
      }),
      t({
        x: 32,
        y: 520,
        width: 856,
        height: 88,
        text: '小知识：ROI = 年节省收益 ÷ 年投入成本；先把「省下的时间」算清，再谈扩容与推广。',
        style: { fontSize: 19, color: '#8FBDB7', lineHeight: 1.55 },
      }),
    ],
    { id: 'fp-e15-right', name: '实时估算结果面板', x: 880, y: 272, width: 920, height: 640 },
  );

  const spark = effect({
    id: 'fp-e15-spark',
    name: '建议生成星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 24,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e15-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回排障挑战 · 2 进入功能寻宝',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e15-foot', 15, '试炼关 · ROI 收益：周次数 × 单次耗时 × 自动化比例', false);
  const badge = extBadge('fp-e15-badge', 15, false);

  interact(calcBtn, 'click', [
    act.hide('fp-e15-placeholder', 'fade'),
    act.hide('fp-e15-rec-high', 'fade'),
    act.hide('fp-e15-rec-mid', 'fade'),
    act.hide('fp-e15-rec-low', 'fade'),
    act.wait(120),
    act.branch(
      when('fp_roi_rate', 'gte', '60'),
      [act.show('fp-e15-rec-high', 'pop')],
      [
        act.branch(
          when('fp_roi_rate', 'gte', '30'),
          [act.show('fp-e15-rec-mid', 'pop')],
          [act.show('fp-e15-rec-low', 'pop')],
        ),
      ],
    ),
    act.show('fp-e15-spark', 'none'),
    act.audio('fp-asset-sparkle'),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('fp_roi_flows', '12'),
    act.setVar('fp_roi_min', '20'),
    act.setVar('fp_roi_rate', '70'),
    act.resetPage(),
  ]);
  extPress(calcBtn);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e15-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e15-navhint', 'fade')]);
  interact(p, 'pageEnter', [
    act.setVar('fp_roi_flows', '12'),
    act.setVar('fp_roi_min', '20'),
    act.setVar('fp_roi_rate', '70'),
  ]);
  interact(p, 'keyDown', [act.goto('fp-ext-diag')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-hunt')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e15-navhint', 'fade')]);

  p.nodes.push(spark, kicker, title, subtitle, btnNext, leftPanel, rightPanel, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(leftPanel, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(rightPanel, 'slideInRight', { startMode: 'delay', delay: 240 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是 ROI 收益计算器。左侧三个滑块分别控制三个假设：每周重复流程次数（默认 12 次/周）、单次人工耗时（默认 20 分钟）、可自动化比例（默认 70%）。公式是：每周次数 × 4 周 × 单次耗时 × 自动化比例 ÷ 60，得到每月节省小时。按默认值算：12 × 4 = 48 次/月，48 × 20 = 960 分钟，乘以 70% 是 672 分钟，也就是 11.2 小时/月；一年约 134 小时，按每小时 ¥80 的人力成本折算约 ¥10,752。请现场拖动滑块，看右侧数字实时变化；再点「生成落地建议」，按自动化比例给出高、中、低三档建议。提醒听众：汇报 ROI 时一定要把假设口径写清楚。',
    goal: '用滑块建立「假设 → 公式 → 结果」的量化思维，学会把节省工时换算成可汇报的收益。',
    points: [
      '计算公式：每月节省小时 = 每周次数 × 4 周 × 单次耗时 × 自动化比例 ÷ 60。',
      '年节省 = 每月节省 × 12；年省成本 = 年节省小时 × ¥80/小时（演示示例）。',
      '汇报 ROI 要同时写清三个假设：频次、单次耗时与可自动化比例，结论才站得住。',
    ],
    question: '如果把「可自动化比例」从 70% 调到 30%，每月节省的小时数会变成原来的几分之几？',
    answer: '参考答案：变成原来的 3/7；因为其他条件不变时，节省工时与自动化比例成正比。',
    operation: '拖动三个滑块观察左侧假设栏与右侧「每月节省工时 / 年节省 / 年省成本」实时变化；点「生成落地建议」按当前自动化比例弹出高、中、低三档建议；点「重置」恢复默认假设；点右上角热点查看计算口径；按 1 回排障挑战，按 2 进入功能寻宝。',
    board: '板书：每月节省 = 周次数 × 4 × 单次分钟 × 自动化% ÷ 60；再 × 12 × 80 得年成本。',
    transition: '会算账之后，去工作台里找一找：还有哪些功能能帮你省时间？',
  });
  return p;
}

// 第 16 页：功能寻宝（试炼关 · 热点收集）
function buildExtHuntPage(): Page {
  const p = page(
    'fp-ext-hunt',
    '功能寻宝',
    { type: 'gradient', color: INK, color2: '#0F2A2F', angle: 150 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e16-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '16 · 试炼关 · 功能寻宝',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e16-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '功能寻宝：工作台里藏着 5 个自动化彩蛋',
    style: { fontSize: 52, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e16-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '点击工作台示意图上的 5 个金色热点，把每个功能的用途收进右侧寻宝清单。',
    style: { fontSize: 24, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e16-btn-next', '进入应用关', 'fp-ext-industry', true);

  // 左侧：工作台示意（底板 + 顶栏 + 5 张功能卡 + 说明卡）
  const wsBg = shape('roundRect', {
    id: 'fp-e16-wsbg',
    name: '工作台示意图底板',
    x: 120,
    y: 272,
    width: 1000,
    height: 620,
    fill: { type: 'solid', color: '#102A30' },
    stroke: { color: '#28545B', width: 2 },
    radius: 26,
  });
  const topBar = shape('roundRect', {
    id: 'fp-e16-topbar',
    name: '工作台顶栏',
    x: 140,
    y: 292,
    width: 960,
    height: 50,
    fill: { type: 'solid', color: '#15373F' },
    radius: 14,
  });
  const dotA = shape('ellipse', { id: 'fp-e16-dot-a', name: '顶栏红点', x: 158, y: 311, width: 12, height: 12, fill: { type: 'solid', color: CORAL } });
  const dotB = shape('ellipse', { id: 'fp-e16-dot-b', name: '顶栏黄点', x: 178, y: 311, width: 12, height: 12, fill: { type: 'solid', color: MARIGOLD } });
  const dotC = shape('ellipse', { id: 'fp-e16-dot-c', name: '顶栏绿点', x: 198, y: 311, width: 12, height: 12, fill: { type: 'solid', color: MINT } });
  const topText = t({
    id: 'fp-e16-toptext',
    name: '工作台标题',
    x: 222,
    y: 300,
    width: 520,
    height: 34,
    text: 'FlowPilot 工作台 · 流程模块',
    style: { fontSize: 18, fontWeight: 600, color: CREAM, lineHeight: 1.3 },
  });

  const tilesData = [
    { id: 'fp-e16-tile1', x: 156, y: 360, iconName: 'clock', accent: MARIGOLD, title: '定时触发器', desc: '每天到点自动检查待办并提醒负责人。' },
    { id: 'fp-e16-tile2', x: 636, y: 360, iconName: 'layers', accent: MINT, title: '条件分支', desc: '按金额与部门自动走不同审批路径。' },
    { id: 'fp-e16-tile3', x: 156, y: 498, iconName: 'bell', accent: CORAL, title: '超时提醒', desc: '超时自动提醒并可转交备选审批人。' },
    { id: 'fp-e16-tile4', x: 636, y: 498, iconName: 'send', accent: MINT, title: '自动回写', desc: '流程完成后自动更新 CRM 与表格并通知。' },
    { id: 'fp-e16-tile5', x: 156, y: 636, iconName: 'file', accent: MARIGOLD, title: '运行日志', desc: '每步留痕，可回放、告警与断点重试。' },
  ];
  const tiles = tilesData.map((tile) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 452,
          height: 118,
          fill: { type: 'solid', color: '#143239' },
          stroke: { color: '#2A555B', width: 2 },
          radius: 18,
        }),
        icon({ x: 20, y: 34, width: 44, height: 44, icon: tile.iconName, color: tile.accent, strokeWidth: 2 }),
        t({
          x: 80,
          y: 16,
          width: 340,
          height: 34,
          text: tile.title,
          style: { fontSize: 22, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
        }),
        t({
          x: 80,
          y: 54,
          width: 356,
          height: 52,
          text: tile.desc,
          style: { fontSize: 16, color: MUTED_DARK, lineHeight: 1.45 },
        }),
      ],
      { id: tile.id, name: `功能卡：${tile.title}`, x: tile.x, y: tile.y, width: 452, height: 118 },
    ),
  );
  const placeCard = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 452,
        height: 118,
        fill: { type: 'solid', color: '#0F2A30' },
        stroke: { color: '#2A555B', width: 2 },
        radius: 18,
      }),
      t({
        x: 24,
        y: 18,
        width: 404,
        height: 82,
        text: '金色热点 = 可点击彩蛋\n点一下，把功能收进右侧清单',
        style: { fontSize: 18, color: '#8FBDB7', align: 'center', valign: 'middle', lineHeight: 1.5 },
      }),
    ],
    { id: 'fp-e16-place', name: '寻宝说明卡', x: 636, y: 636, width: 452, height: 118 },
  );
  const bottomIcon = icon({
    id: 'fp-e16-tipicon',
    name: '寻宝线索图标',
    x: 156,
    y: 796,
    width: 32,
    height: 32,
    icon: 'lightbulb',
    color: MARIGOLD,
    strokeWidth: 2,
  });
  const bottomTip = t({
    id: 'fp-e16-bottomtip',
    name: '寻宝线索',
    x: 200,
    y: 790,
    width: 880,
    height: 60,
    text: '寻宝线索：越靠近「自动」与「提醒」的功能，越能替团队省下交接与等待的时间。',
    style: { fontSize: 18, color: '#8FBDB7', lineHeight: 1.5, valign: 'middle' },
  });

  // 5 个功能热点与对应的寻宝清单条目
  const huntSpots = [
    {
      id: 'fp-e16-hs1',
      x: 552,
      y: 372,
      label: '彩蛋 1',
      tip: '定时触发器：每天 9:00 自动检查待办并提醒负责人，适合日报与巡检类流程。',
      found: '① 定时触发器 · 到点自动提醒，不用人盯',
    },
    {
      id: 'fp-e16-hs2',
      x: 1032,
      y: 372,
      label: '彩蛋 2',
      tip: '条件分支：按金额、部门或客户等级自动走不同审批路径，无需写代码。',
      found: '② 条件分支 · 规则自动分流，不写代码',
    },
    {
      id: 'fp-e16-hs3',
      x: 552,
      y: 510,
      label: '彩蛋 3',
      tip: '超时提醒：节点超过时限自动提醒，并可转交给备选审批人，减少流程卡壳。',
      found: '③ 超时提醒 · 卡住自动催办或转交',
    },
    {
      id: 'fp-e16-hs4',
      x: 1032,
      y: 510,
      label: '彩蛋 4',
      tip: '自动回写：流程完成后自动更新 CRM 与表格，再推送消息通知相关同事。',
      found: '④ 自动回写 · 结果自动同步业务系统',
    },
    {
      id: 'fp-e16-hs5',
      x: 552,
      y: 648,
      label: '彩蛋 5',
      tip: '运行日志：每一步执行都留痕，可回放、可告警，并支持断点重试。',
      found: '⑤ 运行日志 · 每步留痕，可查可告警',
    },
  ];
  const spots = huntSpots.map((spot) =>
    hotspot({
      id: spot.id,
      name: `${spot.label}热点`,
      x: spot.x,
      y: spot.y,
      width: 44,
      height: 44,
      label: spot.label,
      tip: spot.tip,
      color: MARIGOLD,
      labelColor: CREAM,
      labelPosition: 'left',
      pulse: true,
      tipWidth: 300,
    }),
  );

  // 右侧：寻宝清单面板（分组构建）
  const foundCards = huntSpots.map((spot, index) =>
    t({
      id: `fp-e16-found-${index + 1}`,
      name: `已找到功能 ${index + 1}`,
      x: 28,
      y: 140 + index * 64,
      width: 584,
      height: 56,
      visible: false,
      text: spot.found,
      background: { type: 'solid', color: '#123B3A' },
      padding: 8,
      radius: 12,
      style: { fontSize: 18, color: '#CFE7E3', lineHeight: 1.3, valign: 'middle', wrap: false },
    }),
  );
  const winBanner = t({
    id: 'fp-e16-win',
    name: '寻宝完成横幅',
    x: 28,
    y: 460,
    width: 584,
    height: 70,
    visible: false,
    text: '5 个彩蛋全部找到！工作台核心功能已摸清。',
    background: { type: 'solid', color: MARIGOLD },
    radius: 14,
    style: { fontSize: 22, fontWeight: 800, color: INK, align: 'center', valign: 'middle', lineHeight: 1.3 },
  });
  const resetBtn = btn({
    id: 'fp-e16-btn-reset',
    name: '重新寻找按钮',
    x: 28,
    y: 548,
    width: 280,
    height: 56,
    label: '重新寻找',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#1A444C', hoverBackground: '#235A63', textColor: CREAM, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });
  const chimeBtn = btn({
    id: 'fp-e16-btn-chime',
    name: '提示音按钮',
    x: 328,
    y: 548,
    width: 280,
    height: 56,
    label: '提示音',
    icon: 'music',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: MINT, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });
  const sidePanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 640,
        height: 620,
        fill: { type: 'solid', color: '#12303A' },
        stroke: { color: '#2A555B', width: 2 },
        radius: 26,
      }),
      t({
        x: 28,
        y: 24,
        width: 400,
        height: 38,
        text: '寻宝清单',
        style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
      }),
      t({
        x: 28,
        y: 70,
        width: 584,
        height: 54,
        text: '已找到 {{fp_ht_found}} / 5 个功能',
        background: { type: 'solid', color: '#0F3238' },
        padding: 8,
        radius: 14,
        style: { fontSize: 30, fontWeight: 800, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      ...foundCards,
      winBanner,
      resetBtn,
      chimeBtn,
    ],
    { id: 'fp-e16-side', name: '寻宝清单面板', x: 1160, y: 272, width: 640, height: 620 },
  );

  const confetti = effect({
    id: 'fp-e16-confetti',
    name: '寻宝完成彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e16-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回收益计算器 · 2 进入应用关',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e16-foot', 16, '试炼关 · 功能寻宝：5 个自动化彩蛋一次找齐', true);
  const badge = extBadge('fp-e16-badge', 16, true);

  spots.forEach((spot, index) => {
    interact(spot, 'click', [
      act.hide(spot.id, 'none'),
      act.show(`fp-e16-found-${index + 1}`, 'pop'),
      act.addVar('fp_ht_found', '1'),
      act.audio('fp-asset-sparkle'),
      act.branch(when('fp_ht_found', 'eq', '5'), [
        act.show('fp-e16-win', 'pop'),
        act.show('fp-e16-confetti', 'none'),
        act.audio('fp-asset-chime'),
      ]),
    ]);
  });
  interact(resetBtn, 'click', [
    act.setVar('fp_ht_found', '0'),
    act.hide('fp-e16-win', 'fade'),
    act.hide('fp-e16-confetti', 'none'),
    ...huntSpots.map((spot, index) => act.hide(`fp-e16-found-${index + 1}`, 'fade')),
    ...huntSpots.map((spot) => act.show(spot.id, 'pop')),
  ]);
  interact(chimeBtn, 'click', [act.audio('fp-asset-chime')]);
  extPress(resetBtn);
  extPress(chimeBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e16-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e16-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ht_found', '0')]);
  interact(p, 'keyDown', [act.goto('fp-ext-roi')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-industry')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e16-navhint', 'fade')]);

  p.nodes.push(
    confetti,
    kicker,
    title,
    subtitle,
    btnNext,
    wsBg,
    topBar,
    dotA,
    dotB,
    dotC,
    topText,
    ...tiles,
    placeCard,
    bottomIcon,
    bottomTip,
    ...spots,
    sidePanel,
    navHint,
    foot,
    badge,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(wsBg, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(topBar, 'fadeIn', { startMode: 'delay', delay: 200 });
  animate(topText, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(tiles[0], 'riseIn', { startMode: 'delay', delay: 240 });
  animate(tiles[1], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(tiles[2], 'riseIn', { startMode: 'delay', delay: 360 });
  animate(tiles[3], 'riseIn', { startMode: 'delay', delay: 420 });
  animate(tiles[4], 'riseIn', { startMode: 'delay', delay: 480 });
  animate(placeCard, 'fadeIn', { startMode: 'delay', delay: 480 });
  animate(bottomTip, 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(bottomIcon, 'fadeIn', { startMode: 'delay', delay: 520 });
  spots.forEach((spot, index) => {
    animate(spot, 'zoomIn', { startMode: 'delay', delay: 520 + index * 40 });
  });
  animate(sidePanel, 'slideInRight', { startMode: 'delay', delay: 260 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });
  animate(sidePanel.children[1], 'sway', { startMode: 'delay', delay: 640, duration: 3400 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是「功能寻宝」。左侧是 FlowPilot 工作台示意图，5 张功能卡右上角各有一个金色热点，点击后会弹出该功能的解释，并把对应条目收进右侧寻宝清单：① 定时触发器——到点自动检查待办并提醒负责人；② 条件分支——按金额与部门自动走不同审批路径；③ 超时提醒——节点超时自动提醒并可转交备选审批人；④ 自动回写——流程完成后自动更新 CRM 与表格并通知相关同事；⑤ 运行日志——每一步执行都留痕，可回放、告警并支持断点重试。每找到一个，右上角计数加一；找齐 5 个会弹出完成横幅与彩带。点「重新寻找」清空清单并恢复全部热点。记得强调：这 5 个功能就是前面流程能自动跑起来的全部零件。',
    goal: '在工作台情境中认识 5 个核心自动化功能，形成「功能 → 用途」的对应记忆。',
    points: [
      '5 个核心功能：定时触发器、条件分支、超时提醒、自动回写、运行日志。',
      '每个热点点击后会在右侧清单出现一条记录，计数为「已找到 x / 5 个功能」。',
      '找齐 5 个触发完成横幅与彩带；「重新寻找」会把计数清零并恢复全部热点。',
    ],
    question: '如果一条流程经常因为「审批人忘了看消息」卡住，你会优先打开上面哪两个功能？',
    answer: '参考答案：超时提醒 + 条件分支，必要时再加上定时触发器做每日巡检。',
    operation: '逐个点击工作台卡片右上角的 5 个金色热点，观察右侧寻宝清单逐条点亮与计数变化；找齐 5 个后弹出完成横幅与彩带；点「重新寻找」清空清单并恢复热点；点「提示音」播放提示音；按 1 回收益计算器，按 2 进入第 7 章应用关。',
    board: '板书：触发（定时/表单）→ 分流（条件）→ 催办（超时）→ 回写（CRM）→ 留痕（日志）。',
    transition: '试炼关通关！下一关走进真实行业：看看不同行业的自动化切口在哪里。',
  });
  return p;
}

// 第 17 页：应用关章节页（章节 07，浅色）
function buildExtIndustryPage(): Page {
  const p = page(
    'fp-ext-industry',
    '应用关',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  const ring = shape('ellipse', {
    id: 'fp-e17-ring',
    name: '章节装饰圆环',
    x: 1520,
    y: 110,
    width: 300,
    height: 300,
    fill: { type: 'none' },
    stroke: { color: TEAL, width: 3, opacity: 0.22 },
  });
  const star = shape('star', {
    id: 'fp-e17-star',
    name: '章节装饰星',
    x: 1654,
    y: 136,
    width: 96,
    height: 96,
    fill: { type: 'solid', color: MARIGOLD },
    opacity: 0.92,
  });
  const chapterTag = t({
    id: 'fp-e17-tag',
    name: '章节眉标',
    x: 120,
    y: 112,
    width: 620,
    height: 44,
    text: 'CHAPTER 07 / 08 · 应用关',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 1 },
  });
  const bigNum = t({
    id: 'fp-e17-num',
    name: '章节大序号',
    x: 112,
    y: 164,
    width: 360,
    height: 190,
    text: '07',
    style: { fontFamily: MONO, fontSize: 150, fontWeight: 800, color: TEAL, lineHeight: 1.2, letterSpacing: -4 },
  });
  const title = t({
    id: 'fp-e17-title',
    name: '章节标题',
    x: 470,
    y: 190,
    width: 720,
    height: 110,
    text: '应用关',
    style: { fontSize: 84, fontWeight: 800, color: INK, lineHeight: 1.2 },
  });
  const subtitle = t({
    id: 'fp-e17-sub',
    name: '章节副标题',
    x: 474,
    y: 316,
    width: 960,
    height: 52,
    text: '各行各业，把自动化用在刀刃上',
    style: { fontSize: 32, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const goal = t({
    id: 'fp-e17-goal',
    name: '本关任务',
    x: 474,
    y: 396,
    width: 900,
    height: 96,
    text: '本关任务：看懂 4 个行业切口，按团队规模选方案，再完成一次案例连线。',
    padding: 16,
    background: { type: 'solid', color: '#FFFFFF' },
    radius: 18,
    style: { fontSize: 22, color: '#263532', lineHeight: 1.5, valign: 'middle' },
  });
  const goalHotspot = hotspot({
    id: 'fp-e17-hs',
    name: '行业选择提示热点',
    x: 1328,
    y: 420,
    width: 44,
    height: 44,
    label: '选行业',
    tip: '判断一条流程值不值得先做自动化：频次高、跨系统多、规则清晰、结果可度量——满足越多，越适合排进第一批。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const cards = [
    { id: 'fp-e17-card1', iconName: 'cpu', accent: TEAL, tint: '#E2F6F2', title: '制造业', desc: '交付周期长、跨部门审批多：优先自动化采购审批与生产交付跟踪。' },
    { id: 'fp-e17-card2', iconName: 'briefcase', accent: '#B98412', tint: '#FFF3D9', title: '零售与电商', desc: '大促订单洪峰、补货靠人工对表：优先自动化异常处置与补货汇总。' },
    { id: 'fp-e17-card3', iconName: 'monitor', accent: '#D95B3A', tint: '#FFEDE6', title: '互联网服务', desc: '客户入驻与工单流转跨多个系统：优先自动化账号开通与工单分派。' },
  ];
  const indCards = cards.map((card, index) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 536,
          height: 250,
          fill: { type: 'solid', color: '#FFFFFF' },
          stroke: { color: '#DCE6E3', width: 2 },
          radius: 24,
          shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
        }),
        shape('roundRect', { x: 32, y: 32, width: 64, height: 64, fill: { type: 'solid', color: card.tint }, radius: 18 }),
        icon({ x: 48, y: 48, width: 36, height: 36, icon: card.iconName, color: card.accent, strokeWidth: 2 }),
        t({
          x: 32,
          y: 118,
          width: 460,
          height: 40,
          text: card.title,
          style: { fontSize: 28, fontWeight: 700, color: INK, lineHeight: 1.3 },
        }),
        t({
          x: 32,
          y: 168,
          width: 472,
          height: 66,
          text: card.desc,
          style: { fontSize: 19, color: MUTED_LIGHT, lineHeight: 1.5 },
        }),
      ],
      { id: card.id, name: `行业卡：${card.title}`, x: 120 + index * 572, y: 528, width: 536, height: 250 },
    ),
  );

  const startBtn = btn({
    id: 'fp-e17-btn-start',
    name: '进入行业图鉴按钮',
    x: 120,
    y: 830,
    width: 360,
    height: 72,
    label: '进入行业图鉴',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: TEAL, hoverBackground: '#17524B', textColor: CREAM, fontSize: 24, fontWeight: 700, radius: 16, paddingX: 24 },
  });
  interact(startBtn, 'click', [act.goto('fp-ext-team')]);
  extPress(startBtn);
  const backBtn = btn({
    id: 'fp-e17-btn-back',
    name: '回到试炼关按钮',
    x: 500,
    y: 830,
    width: 320,
    height: 72,
    label: '回到试炼关',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: INK, fontSize: 23, fontWeight: 600, radius: 16, paddingX: 22, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  interact(backBtn, 'click', [act.goto('fp-ext-lab')]);
  extPress(backBtn);
  const navHint = t({
    id: 'fp-e17-navhint',
    name: '快捷键提示',
    x: 120,
    y: 928,
    width: 1200,
    height: 30,
    visible: false,
    text: '快捷键：按 1 回到试炼关功能寻宝，按 2 直接进入团队规模选型。',
    style: { fontSize: 17, color: MUTED_LIGHT, lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e17-foot', 17, '章节 07 · 应用关：各行各业，把自动化用在刀刃上', false);
  const badge = extBadge('fp-e17-badge', 17, false);

  interact(startBtn, 'hoverEnter', [act.show('fp-e17-navhint', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('fp-e17-navhint', 'fade')]);
  interact(backBtn, 'hoverEnter', [act.show('fp-e17-navhint', 'fade')]);
  interact(backBtn, 'hoverLeave', [act.hide('fp-e17-navhint', 'fade')]);
  interact(p, 'keyDown', [act.goto('fp-ext-hunt')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-team')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e17-navhint', 'fade')]);

  p.nodes.push(ring, star, chapterTag, bigNum, title, subtitle, goal, goalHotspot, ...indCards, startBtn, backBtn, navHint, foot, badge);

  animate(chapterTag, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0 });
  animate(ring, 'fadeIn', { startMode: 'delay', delay: 60, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 150 });
  animate(goal, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(indCards[0], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(indCards[1], 'riseIn', { startMode: 'delay', delay: 380 });
  animate(indCards[2], 'riseIn', { startMode: 'delay', delay: 460 });
  animate(goalHotspot, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(backBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(star, 'sway', { startMode: 'delay', delay: 520, duration: 3200 });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 7 章「应用关」。前面试炼关练的是通用能力，这一关把镜头对准真实的行业场景：制造业最痛的是交付周期与跨部门采购审批；零售与电商最痛的是大促订单洪峰和补货夜间人工对表；互联网服务最痛的是客户入驻要跨 9 个系统开通账号与权限。判断一个行业切口值不值得先做，可以用四条标准：频次高不高、跨几个系统、规则是否清晰、结果能否度量。本关会用 6 页带你走完：团队规模选型、客户案例连线、现场投票、行业自动化切口、电商大促异常处置，以及用填空题算自动化率与 ROI。',
    goal: '建立「不同行业有不同切口」的认知，并说明应用关 6 页的任务路线。',
    points: [
      '制造业切口：采购审批与交付跟踪；零售电商切口：异常订单处置与补货汇总；互联网切口：账号开通与工单分派。',
      '选行业切口的四条标准：高频、跨系统、规则清晰、结果可度量。',
      '应用关依次包含 6 页：团队规模选型、客户案例连线、现场投票、行业切口、电商大促处置、自动化率计算。',
    ],
    question: '你们所在的行业，最常出现「重复搬运数据」的环节是什么？每周大概发生几次？',
    answer: '参考答案：可以是报销核对、订单对账、客户资料录入、库存盘点等；引导听众用「频次 + 跨系统数」快速估个量级。',
    operation: '点击「进入行业图鉴」进入第 18 页团队规模选型；点击「回到试炼关」回到第 11 页；悬停按钮会显示快捷键提示；按 1 回试炼关功能寻宝，按 2 直达团队规模选型；点击空白背景可收起提示。',
    transition: '先解决一个现实问题：不同规模的团队，第一套方案该怎么选？',
  });
  return p;
}

// 第 18 页：团队规模选型（应用关 · 条件分支三选一）
function buildExtTeamPage(): Page {
  const p = page(
    'fp-ext-team',
    '团队规模选型',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'push', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e18-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '18 · 应用关 · 规模选型',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e18-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '按团队规模，选对第一套方案',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e18-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '点击你们团队所在的规模区间，看看推荐的套餐与第一步动作。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e18-btn-next', '进入客户案例连线', 'fp-ext-match', false);

  const dynText = t({
    id: 'fp-e18-dyn',
    name: '当前选择动态文本',
    x: 120,
    y: 386,
    width: 1680,
    height: 40,
    text: '当前选择：{{fp_adv_team == "small" ? "1—10 人 · 起步版 Starter" : (fp_adv_team == "mid" ? "11—50 人 · 团队版 Team" : (fp_adv_team == "large" ? "51 人以上 · 企业版 Enterprise" : "尚未选择，请点击上方规模区间"))}}',
    style: { fontSize: 20, fontWeight: 600, color: TEAL, lineHeight: 1.3, valign: 'middle' },
  });

  const optionDefs = [
    { key: 'small', id: 'fp-e18-opt-small', x: 120, label: '1—10 人 · 小团队', iconName: 'users' },
    { key: 'mid', id: 'fp-e18-opt-mid', x: 680, label: '11—50 人 · 成长团队', iconName: 'briefcase' },
    { key: 'large', id: 'fp-e18-opt-large', x: 1240, label: '51 人以上 · 大型组织', iconName: 'globe' },
  ];
  const optionBtns = optionDefs.map((option) =>
    btn({
      id: option.id,
      name: `规模选项：${option.label}`,
      x: option.x,
      y: 272,
      width: 520,
      height: 96,
      label: option.label,
      icon: option.iconName,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#FFFFFF',
        hoverBackground: '#EAF4F1',
        textColor: INK,
        fontSize: 25,
        fontWeight: 700,
        radius: 18,
        paddingX: 24,
        borderColor: '#CBD7D3',
        borderWidth: 2,
      },
    }),
  );

  const plans = [
    {
      key: 'small',
      id: 'fp-e18-panel-small',
      accent: '#128C7E',
      title: '起步版 · Starter',
      fit: '适合 1—10 人团队',
      bullets: '首选理由：\n• 5 条流程与基础提醒，先用表单跑通第一条流程\n• 按人计费，¥16/人 + ¥0.18/条（示例）\n• 预计月费约 ¥300 起，一周内即可上线',
      step: '推荐第一步\n把「请假 / 报销」审批做成第一条流程',
      cycle: '上线周期\n约 1 周（半天配置 + 半天试运行）',
      tip: '起步版：¥16/人/月 + ¥0.18/条，最低 ¥299/月；适合 1—10 人团队先跑通第一条流程。',
    },
    {
      key: 'mid',
      id: 'fp-e18-panel-mid',
      accent: '#B98412',
      title: '团队版 · Team',
      fit: '适合 11—50 人团队',
      bullets: '首选理由：\n• 30 条流程、并行审批与角色权限\n• 含审计日志与 3 个应用集成，¥14/人 + ¥0.12/条（示例）\n• 预计月费约 ¥1,000 起，2 周内完成首个部门上线',
      step: '推荐第一步\n跨部门审批与客户入驻两条流程并行试点',
      cycle: '上线周期\n约 2 周（第 1 周配置，第 2 周试运行）',
      tip: '团队版：¥14/人/月 + ¥0.12/条，最低 ¥899/月；适合 11—50 人团队做跨部门流程。',
    },
    {
      key: 'large',
      id: 'fp-e18-panel-large',
      accent: '#D95B3A',
      title: '企业版 · Enterprise',
      fit: '适合 51 人以上组织',
      bullets: '首选理由：\n• 不限流程、SSO 单点登录与专属实施顾问\n• 支持私有化部署，¥12/人 + ¥0.10/条（示例）\n• 按年度合同评估，4 周分阶段全量上线',
      step: '推荐第一步\n先打通 SSO 与核心系统，再按业务单元复制流程',
      cycle: '上线周期\n约 4 周（分部门推广并复盘）',
      tip: '企业版：¥12/人/月 + ¥0.10/条，支持私有化部署与专属实施顾问；按年度合同评估。',
    },
  ];
  const panels = plans.map((plan) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 1680,
          height: 450,
          fill: { type: 'linear', color: '#FFFFFF', color2: '#F4F9F7', angle: 160 },
          stroke: { color: '#DCE6E3', width: 2 },
          radius: 28,
          shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
        }),
        shape('roundRect', { x: 24, y: 32, width: 12, height: 386, fill: { type: 'solid', color: plan.accent }, radius: 6 }),
        t({
          x: 56,
          y: 32,
          width: 900,
          height: 60,
          text: plan.title,
          style: { fontSize: 40, fontWeight: 800, color: INK, lineHeight: 1.25 },
        }),
        t({
          x: 56,
          y: 104,
          width: 440,
          height: 42,
          text: plan.fit,
          background: { type: 'solid', color: '#E2F6F2' },
          radius: 21,
          style: { fontSize: 20, fontWeight: 700, color: '#0F5F56', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
        }),
        t({
          x: 56,
          y: 170,
          width: 760,
          height: 240,
          text: plan.bullets,
          style: { fontSize: 22, color: '#3B4D49', lineHeight: 1.7 },
        }),
        t({
          x: 860,
          y: 168,
          width: 380,
          height: 116,
          text: plan.step,
          padding: 14,
          background: { type: 'solid', color: '#F3F8F6' },
          radius: 16,
          style: { fontSize: 19, color: '#263532', lineHeight: 1.5, valign: 'middle' },
        }),
        t({
          x: 1260,
          y: 168,
          width: 360,
          height: 116,
          text: plan.cycle,
          padding: 14,
          background: { type: 'solid', color: '#F3F8F6' },
          radius: 16,
          style: { fontSize: 19, color: '#263532', lineHeight: 1.5, valign: 'middle' },
        }),
        t({
          x: 56,
          y: 346,
          width: 1564,
          height: 66,
          text: `选型提醒：套餐与价格为演示示例；先按人数选档位，再按实际流程数与集成需求微调。`,
          style: { fontSize: 18, color: MUTED_LIGHT, lineHeight: 1.5, valign: 'middle' },
        }),
        hotspot({
          x: 1612,
          y: 26,
          width: 44,
          height: 44,
          label: '计费口径',
          tip: plan.tip,
          color: MARIGOLD,
          labelColor: INK,
          labelPosition: 'left',
          pulse: true,
          tipWidth: 300,
        }),
      ],
      { id: plan.id, name: `${plan.title}推荐面板`, x: 120, y: 456, width: 1680, height: 450, visible: false },
    ),
  );

  const placeholder = t({
    id: 'fp-e18-placeholder',
    name: '选型占位文本',
    x: 120,
    y: 456,
    width: 1680,
    height: 450,
    text: '请在上方选择团队规模，查看对应的套餐建议与第一步动作。',
    padding: 24,
    background: { type: 'solid', color: '#FFFFFF' },
    radius: 28,
    style: { fontSize: 28, fontWeight: 600, color: MUTED_LIGHT, align: 'center', valign: 'middle', lineHeight: 1.5 },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.06 },
  });

  const resetBtn = btn({
    id: 'fp-e18-btn-reset',
    name: '重置选择按钮',
    x: 120,
    y: 922,
    width: 240,
    height: 54,
    label: '重置选择',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 14, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  interact(resetBtn, 'click', [act.setVar('fp_adv_team', ''), act.resetPage()]);
  extPress(resetBtn);

  optionDefs.forEach((option, index) => {
    const optionNode = optionBtns[index];
    const targetPanel = plans[index].id;
    interact(optionNode, 'click', [
      act.setVar('fp_adv_team', option.key),
      ...panels.map((panel) => act.hide(panel.id, 'fade')),
      act.hide('fp-e18-placeholder', 'fade'),
      act.wait(120),
      act.show(targetPanel, 'pop'),
      act.audio('fp-asset-sparkle'),
    ]);
    extPress(optionNode);
  });

  const navHint = t({
    id: 'fp-e18-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回应用关 · 2 进入客户案例连线',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e18-foot', 18, '应用关 · 规模选型：按人数选档位，按流程微调', false);
  const badge = extBadge('fp-e18-badge', 18, false);

  interact(btnNext, 'hoverEnter', [act.show('fp-e18-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e18-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_adv_team', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-industry')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-match')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e18-navhint', 'fade')]);

  p.nodes.push(...optionBtns, dynText, ...panels, placeholder, resetBtn, kicker, title, subtitle, btnNext, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(optionBtns[0], 'riseIn', { startMode: 'delay', delay: 180 });
  animate(optionBtns[1], 'riseIn', { startMode: 'delay', delay: 240 });
  animate(optionBtns[2], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(dynText, 'fadeIn', { startMode: 'delay', delay: 340 });
  animate(placeholder, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页按团队规模选方案。请听众举手或直接点击对应的规模区间：1—10 人的小团队推荐起步版 Starter，5 条流程与基础提醒，先用表单跑通第一条流程，预计月费约 ¥300 起、一周内上线；11—50 人的成长团队推荐团队版 Team，带并行审批、角色权限、审计日志与 3 个应用集成，2 周内完成首个部门上线；51 人以上的大型组织推荐企业版 Enterprise，支持 SSO 单点登录、私有化部署与专属实施顾问，4 周分阶段全量上线。点击后上方「当前选择」会同步更新，下方弹出对应推荐面板。注意提醒：套餐与价格为演示示例，实际以合同为准。',
    goal: '学会按团队规模与需求选择套餐，理解「先用小套餐跑通第一条流程，再按需升级」的上线策略。',
    points: [
      '起步版适合 1—10 人：¥16/人 + ¥0.18/条，先跑通第一条表单流程。',
      '团队版适合 11—50 人：¥14/人 + ¥0.12/条，含并行审批、角色权限与审计日志。',
      '企业版适合 51 人以上：¥12/人 + ¥0.10/条，含 SSO、私有化部署与专属实施顾问。',
    ],
    question: '一个 25 人的团队，第一个月只想先自动化「报销审批」一条流程，应该选哪个版本？',
    answer: '参考答案：团队版 Team 的起步档，2 周内即可上线；如果只是验证想法，也可以先用起步版试跑再升级。',
    operation: '点击上方三个规模按钮之一，下方会切换到对应的套餐推荐面板，同时「当前选择」动态文本随之更新；点「重置选择」恢复初始状态；点击面板右上角金色热点可查看计费口径；按 1 回应用关章节页，按 2 进入客户案例连线。',
    board: '板书：规模定档位 —— 10 人以下起步版 / 11—50 团队版 / 51 以上企业版。',
    transition: '选好方案，再看三个真实客户：把场景和成效连起来。',
  });
  return p;
}

// 第 19 页：客户案例连线（应用关 · 连线配对 + 翻卡）
function buildExtMatchPage(): Page {
  const p = page(
    'fp-ext-match',
    '客户案例连线',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e19-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '19 · 应用关 · 案例连线',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e19-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '客户案例连线：场景 × 成效',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e19-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '把左侧的客户场景，连到右侧对应的落地成效；全部配对正确才算通过。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e19-btn-next', '进入现场投票', 'fp-ext-vote', false);

  const matchNode = matching({
    id: 'fp-e19-match',
    name: '客户案例连线配对',
    x: 120,
    y: 272,
    width: 1040,
    height: 640,
    prompt: '连线配对：把客户场景对应到落地成效',
    leftTitle: '客户 / 场景',
    rightTitle: '落地成效',
    pairs: [
      { id: 'fp-e19-pair-1', left: '华东精密制造 · 采购审批', right: '交付周期缩短 68%（5.2 天 → 1.7 天）' },
      { id: 'fp-e19-pair-2', left: '星野零售 · 门店补货', right: '补货效率提升 3.4 倍，缺货率 -41%' },
      { id: 'fp-e19-pair-3', left: '云帆科技 · 客户入驻', right: '9 步开通串联，入驻时长降至 18 分钟' },
      { id: 'fp-e19-pair-4', left: '共享服务中心 · 费用报销', right: '审批时长 -74%（3.5 天 → 0.9 天）' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'fp_ext_match',
    explanation: '制造看交付周期、零售看补货效率、互联网看入驻时长、职能看审批时长；都是高频、跨系统、规则清晰才适合先自动化。',
    correctText: '连线全对啦！三个客户案例都对应上了。',
    wrongText: '还有配对不正确，抓住行业关键词再连一次。',
    style: {
      promptColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      activeColor: '#EAF4F1',
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      accent: TEAL,
      fontSize: 19,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });

  const statusText = t({
    id: 'fp-e19-status',
    name: '连线结果动态文本',
    x: 1200,
    y: 272,
    width: 600,
    height: 64,
    text: '连线结果：{{fp_ext_match == "1" ? "全部配对正确，案例已掌握" : (fp_ext_match == "0" ? "还有配对不正确，再试一次" : "尚未提交检查")}}',
    background: { type: 'solid', color: '#FFFFFF' },
    padding: 10,
    radius: 16,
    style: { fontSize: 19, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const flip1 = flip({
    id: 'fp-e19-flip1',
    name: '案例启示翻卡一',
    x: 1200,
    y: 356,
    width: 600,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 三家客户有什么共同点？', body: '「为什么它们都先选审批与入驻？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A · 高频 × 跨系统', body: '都是高频、跨系统、规则清晰，才最适合先自动化。', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-e19-flip2',
    name: '案例启示翻卡二',
    x: 1200,
    y: 606,
    width: 600,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 成效该怎么量？', body: '「上线后先盯哪两个数？」', background: '#FFFFFF', color: INK, accent: '#D95B3A' },
    back: { title: 'A · 时长与效率', body: '交付周期、审批时长、入驻时长，加上自动化率。', background: CORAL, color: INK, accent: INK },
  });
  const hotspotNode = hotspot({
    id: 'fp-e19-hs',
    name: '配对技巧热点',
    x: 1744,
    y: 370,
    width: 44,
    height: 44,
    label: '配对技巧',
    tip: '先连最有把握的一对：制造 → 交付周期，零售 → 补货效率，互联网 → 入驻时长，职能 → 报销审批时长。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const hintText = t({
    id: 'fp-e19-hint',
    name: '连线提示',
    x: 1200,
    y: 852,
    width: 600,
    height: 34,
    visible: false,
    text: '小提示：制造看「交付」、零售看「补货」、科技看「入驻」、财务看「报销」。',
    style: { fontSize: 16, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const hintBtn = btn({
    id: 'fp-e19-btn-hint',
    name: '看提示按钮',
    x: 1200,
    y: 892,
    width: 190,
    height: 48,
    label: '看提示',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: TEAL, fontSize: 18, fontWeight: 600, radius: 12, paddingX: 12, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const resetBtn = btn({
    id: 'fp-e19-btn-reset',
    name: '重置本页按钮',
    x: 1410,
    y: 892,
    width: 190,
    height: 48,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 18, fontWeight: 600, radius: 12, paddingX: 12, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const navHint = t({
    id: 'fp-e19-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回规模选型 · 2 进入现场投票',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e19-foot', 19, '应用关 · 客户案例连线：制造 / 零售 / 互联网 / 共享服务', false);
  const badge = extBadge('fp-e19-badge', 19, false);

  interact(hintBtn, 'click', [act.toggle('fp-e19-hint', 'fade')]);
  interact(resetBtn, 'click', [act.setVar('fp_ext_match', ''), act.resetPage()]);
  extPress(hintBtn);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e19-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e19-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_match', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-team')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-vote')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e19-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, matchNode, statusText, flip1, flip2, hotspotNode, hintText, hintBtn, resetBtn, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(matchNode, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 260 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 320 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(hotspotNode, 'zoomIn', { startMode: 'delay', delay: 460 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 590 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是客户案例连线配对。请同学在左侧点击配对：华东精密制造 · 采购审批，对应交付周期缩短 68%（5.2 天 → 1.7 天）；星野零售 · 门店补货，对应补货效率提升 3.4 倍、缺货率 -41%；云帆科技 · 客户入驻，对应 9 步开通串联、入驻时长降至 18 分钟；共享服务中心 · 费用报销，对应审批时长 -74%（3.5 天 → 0.9 天）。全部配对后提交检查，右上角状态栏会显示结果。右侧两张翻卡回答两个追问：为什么三家客户都先选审批与入驻？因为它们高频、跨系统、规则清晰；成效该怎么量？看时长、效率指标，再加一个自动化率。',
    goal: '通过连线配对把「行业场景」与「落地成效」建立对应，并总结可复用的成效度量口径。',
    points: [
      '制造 → 交付周期 -68%；零售 → 补货效率 3.4 倍；互联网 → 入驻 18 分钟；职能 → 报销审批 -74%。',
      '共同点：高频、跨系统、规则清晰，所以最适合先自动化。',
      '成效度量口径：交付周期、审批时长、入驻时长，再配合自动化率。',
    ],
    question: '如果只能向老板汇报一个数字，你会选「交付周期」还是「自动化率」？为什么？',
    answer: '参考答案：向业务负责人汇报交付周期更有体感；向 IT 或财务汇报可补充自动化率，两者配合更完整。',
    operation: '在左侧连线配对中依次点击左侧场景与右侧成效完成配对，点「提交检查」查看对错；点击右侧两张翻卡查看启示；点击翻卡右上角金色热点查看配对技巧；点「看提示」展开关键词提示，点「重置本页」清空重连；按 1 回规模选型，按 2 进入现场投票。',
    board: '板书：场景关键词 → 成效指标：制造·交付 / 零售·补货 / 科技·入驻 / 职能·审批。',
    transition: '案例看完了，来投一票：你们团队最想先自动化哪类流程？',
  });
  return p;
}

// 第 20 页：现场投票与实时计票（应用关 · 投票 + 动态计票）
function buildExtVotePage(): Page {
  const p = page(
    'fp-ext-vote',
    '现场投票',
    { type: 'gradient', color: INK, color2: '#12303A', angle: 155 },
    { type: 'slideDown', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e20-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '20 · 应用关 · 现场投票',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e20-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '投一票：你最想先自动化哪类流程？',
    style: { fontSize: 52, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e20-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '点击下方任一选项投票，大屏实时计票；可以请两三位同学说说自己的理由。',
    style: { fontSize: 24, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e20-btn-next', '进入行业切口', 'fp-ext-cuts', true);

  const voteDefs = [
    { id: 'fp-e20-vote-a', name: '报销审批', iconName: 'file', caption: '3.5 天 → 0.9 天', stat: 'fp_vote_a', color: MINT },
    { id: 'fp-e20-vote-b', name: '客户入驻', iconName: 'users', caption: '9 步 → 自动串联', stat: 'fp_vote_b', color: MARIGOLD },
    { id: 'fp-e20-vote-c', name: '库存补货', iconName: 'layers', caption: '补货效率 3.4×', stat: 'fp_vote_c', color: CORAL },
    { id: 'fp-e20-vote-d', name: '数据报表', iconName: 'chartBar', caption: '6 小时 → 30 分钟', stat: 'fp_vote_d', color: CREAM },
  ];
  const voteBtns = voteDefs.map((vote, index) =>
    btn({
      id: vote.id,
      name: `投票选项：${vote.name}`,
      x: 120 + index * 430,
      y: 300,
      width: 390,
      height: 120,
      label: vote.name,
      icon: vote.iconName,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#12303A',
        hoverBackground: '#1B4650',
        textColor: CREAM,
        fontSize: 28,
        fontWeight: 700,
        radius: 18,
        paddingX: 22,
        borderColor: '#2E6068',
        borderWidth: 2,
      },
    }),
  );
  const captions = voteDefs.map((vote, index) =>
    t({
      id: `fp-e20-cap-${index + 1}`,
      name: `选项说明：${vote.name}`,
      x: 120 + index * 430,
      y: 436,
      width: 390,
      height: 32,
      text: vote.caption,
      style: { fontSize: 17, color: '#8FBDB7', align: 'center', lineHeight: 1.3 },
    }),
  );

  const tallyBg = shape('roundRect', {
    id: 'fp-e20-tally-bg',
    name: '实时计票底板',
    x: 120,
    y: 500,
    width: 1680,
    height: 330,
    fill: { type: 'solid', color: '#102A30' },
    stroke: { color: '#28545B', width: 2 },
    radius: 26,
  });
  const countTexts = voteDefs.map((vote, index) =>
    t({
      id: `fp-e20-count-${index + 1}`,
      name: `${vote.name}票数`,
      x: 176 + index * 400,
      y: 532,
      width: 360,
      height: 60,
      text: `{{${vote.stat}}} 票`,
      style: { fontFamily: MONO, fontSize: 54, fontWeight: 800, color: vote.color, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
  );
  const countLabels = voteDefs.map((vote, index) =>
    t({
      id: `fp-e20-label-${index + 1}`,
      name: `${vote.name}标签`,
      x: 176 + index * 400,
      y: 596,
      width: 360,
      height: 30,
      text: vote.name,
      style: { fontSize: 20, color: MUTED_DARK, align: 'center', lineHeight: 1.3 },
    }),
  );
  const totalText = t({
    id: 'fp-e20-total',
    name: '总票数动态文本',
    x: 176,
    y: 654,
    width: 800,
    height: 36,
    text: '已收到 {{fp_vote_a + fp_vote_b + fp_vote_c + fp_vote_d}} 票 · 每人可投多票',
    style: { fontSize: 20, color: '#8FBDB7', lineHeight: 1.4, valign: 'middle' },
  });
  const leaderText = t({
    id: 'fp-e20-leader',
    name: '领先项动态文本',
    x: 176,
    y: 706,
    width: 1568,
    height: 56,
    text: '{{fp_vote_a + fp_vote_b + fp_vote_c + fp_vote_d == 0 ? "等待投票：点击上方四个选项开始计票" : (fp_vote_a >= fp_vote_b && fp_vote_a >= fp_vote_c && fp_vote_a >= fp_vote_d ? "当前领先：报销审批" : (fp_vote_b >= fp_vote_c && fp_vote_b >= fp_vote_d ? "当前领先：客户入驻" : (fp_vote_c >= fp_vote_d ? "当前领先：库存补货" : "当前领先：数据报表")))}}',
    background: { type: 'solid', color: '#0F3238' },
    padding: 10,
    radius: 14,
    style: { fontSize: 30, fontWeight: 800, color: MARIGOLD, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });

  const resetBtn = btn({
    id: 'fp-e20-btn-reset',
    name: '清零重投按钮',
    x: 120,
    y: 852,
    width: 240,
    height: 60,
    label: '清零重投',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });
  const backBtn = btn({
    id: 'fp-e20-btn-back',
    name: '回客户案例连线按钮',
    x: 384,
    y: 852,
    width: 280,
    height: 60,
    label: '回客户案例连线',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: MINT, fontSize: 20, fontWeight: 600, radius: 14, paddingX: 16, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(backBtn, 'click', [act.goto('fp-ext-match')]);
  extPress(backBtn);

  const spark = effect({
    id: 'fp-e20-spark',
    name: '投票星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 26,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e20-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回案例连线 · 2 进入行业切口',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e20-foot', 20, '应用关 · 现场投票与实时计票：投出你最想先自动化的流程', true);
  const badge = extBadge('fp-e20-badge', 20, true);

  voteBtns.forEach((voteBtn, index) => {
    interact(voteBtn, 'click', [
      act.addVar(voteDefs[index].stat, '1'),
      act.audio('fp-asset-sparkle'),
      act.show('fp-e20-spark', 'none'),
    ]);
    extPress(voteBtn);
  });
  interact(resetBtn, 'click', [
    act.setVar('fp_vote_a', '0'),
    act.setVar('fp_vote_b', '0'),
    act.setVar('fp_vote_c', '0'),
    act.setVar('fp_vote_d', '0'),
    act.hide('fp-e20-spark', 'none'),
  ]);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e20-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e20-navhint', 'fade')]);
  interact(p, 'pageEnter', [
    act.setVar('fp_vote_a', '0'),
    act.setVar('fp_vote_b', '0'),
    act.setVar('fp_vote_c', '0'),
    act.setVar('fp_vote_d', '0'),
  ]);
  interact(p, 'keyDown', [act.goto('fp-ext-match')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-cuts')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e20-navhint', 'fade')]);

  p.nodes.push(
    spark,
    kicker,
    title,
    subtitle,
    btnNext,
    ...voteBtns,
    ...captions,
    tallyBg,
    ...countTexts,
    ...countLabels,
    totalText,
    leaderText,
    resetBtn,
    backBtn,
    navHint,
    foot,
    badge,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(voteBtns[0], 'riseIn', { startMode: 'delay', delay: 180 });
  animate(voteBtns[1], 'riseIn', { startMode: 'delay', delay: 240 });
  animate(voteBtns[2], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(voteBtns[3], 'riseIn', { startMode: 'delay', delay: 360 });
  animate(captions[0], 'fadeIn', { startMode: 'delay', delay: 400 });
  animate(captions[1], 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(captions[2], 'fadeIn', { startMode: 'delay', delay: 440 });
  animate(captions[3], 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(tallyBg, 'riseIn', { startMode: 'delay', delay: 460 });
  animate(countTexts[0], 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(countTexts[1], 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(countTexts[2], 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(countTexts[3], 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(countLabels[0], 'fadeIn', { startMode: 'delay', delay: 540 });
  animate(countLabels[1], 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(countLabels[2], 'fadeIn', { startMode: 'delay', delay: 580 });
  animate(countLabels[3], 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(totalText, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(leaderText, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(backBtn, 'riseIn', { startMode: 'delay', delay: 700 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是现场投票和实时计票。题目是「你最想先自动化哪类流程」：报销审批（3.5 天 → 0.9 天）、客户入驻（9 步 → 自动串联）、库存补货（补货效率 3.4 倍）、数据报表（6 小时 → 30 分钟）。请两三位同学各投一票，也可以请一位同学连投两票演示计数。每点一次，下方对应票数加一，底部「已收到 x 票」与「当前领先：xx」会实时刷新，并伴随星光特效。讲的时候可以把投票结果和刚才的选型联系起来：票数最高的流程，通常就是高频、跨系统、最容易量出成效的那一条；投完点「清零重投」可以重新开始。',
    goal: '用现场投票收集听众的真实偏好，并用动态文本演示「投票 → 计票 → 领先项」的实时数据反馈。',
    points: [
      '四个投票选项分别对应四类高频流程：报销审批、客户入驻、库存补货、数据报表。',
      '每次点击累计一票，票数与总票数由变量计数并实时渲染到动态文本。',
      '领先项按票数自动判断：先比总票数是否为 0，再按顺序比较四个候选。',
    ],
    question: '投票结果里票数最高的那一项，符合「高频、跨系统、规则清」三条标准吗？为什么大家会选它？',
    answer: '参考答案：票数高的往往是每天都会碰到、受够了的流程；这也说明「痛感」本身就是很好的选型信号。',
    operation: '点击上方四个投票按钮之一为对应流程投票，可多次点击；观察下方票数、总票数与「当前领先」文本实时变化及星光特效；点「清零重投」把所有票数归零；点「回客户案例连线」返回第 19 页；按 1 回案例连线，按 2 进入行业切口。',
    board: '板书：投票 → 计数 → 领先项：先比总票数，再按票数排序。',
    transition: '投票结果各不相同，因为每个行业最痛的地方不一样——下一站看四个行业的自动化切口。',
  });
  return p;
}

// 第 21 页：四个行业的自动化切口（应用关 · 标签页 + 翻卡）
function buildExtCutsPage(): Page {
  const p = page(
    'fp-ext-cuts',
    '行业自动化切口',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e21-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '21 · 应用关 · 行业切口',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e21-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '四个行业，四个自动化切口',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e21-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '切换上方标签，看看每个行业最值得先做的那一件事。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e21-btn-next', '进入电商大促', 'fp-ext-ecom', false);

  const industryTabs = tabs({
    id: 'fp-e21-tabs',
    name: '行业自动化切口标签页',
    x: 120,
    y: 268,
    width: 1680,
    height: 380,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'fp-e21-tab-1',
        label: '制造业',
        icon: 'cpu',
        title: '制造 · 交付与采购协同',
        body: '交付周期长、采购审批跨部门：自动化采购申请 → 价格比对 → 审批 → 下单回写 ERP，再用运行日志跟踪每个节点耗时，交付周期平均缩短 68%。',
      },
      {
        id: 'fp-e21-tab-2',
        label: '零售电商',
        icon: 'briefcase',
        title: '零售与电商 · 库存与补货',
        body: '门店多、SKU 多，补货靠人工对表：设置库存阈值自动生成补货单，异常订单自动冻结并通知运营；补货效率提升 3.4 倍，缺货率下降 41%。',
      },
      {
        id: 'fp-e21-tab-3',
        label: '互联网',
        icon: 'monitor',
        title: '互联网 · 客户入驻与工单',
        body: '客户入驻要跨 9 个系统开通账号与权限：自动串联开通步骤、推送欢迎包、分配客服并在工单超时前提醒；入驻时长从 4.5 小时降到 18 分钟。',
      },
      {
        id: 'fp-e21-tab-4',
        label: '职能中台',
        icon: 'folder',
        title: '职能中台 · 报销与报表',
        body: '报销审批与月度报表重复量最大：表单触发后按金额自动分支，超时转交备选审批人，月底自动汇总并推送报表；审批时长下降 74%。',
      },
    ],
    style: {
      accent: TEAL,
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      tabBg: '#E8F0EE',
      activeTabColor: '#0F5F56',
      tabColor: MUTED_LIGHT,
      titleColor: INK,
      bodyColor: '#3B4D49',
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
  });

  const flip1 = flip({
    id: 'fp-e21-flip1',
    name: '切口判断翻卡',
    x: 120,
    y: 676,
    width: 820,
    height: 220,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 怎么判断先做哪个行业切口？', body: '「三条判断标准是什么？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A · 高频 · 多系统 · 规则清晰', body: '满足两条就值得做；再加上结果可度量，就更容易拿到继续推广的预算。', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-e21-flip2',
    name: '例外处理翻卡',
    x: 980,
    y: 676,
    width: 820,
    height: 220,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 自动化会不会让判断变得僵硬？', body: '「遇到例外情况怎么办？」', background: '#FFFFFF', color: INK, accent: '#B98412' },
    back: { title: 'A · 例外交给人工分支', body: '把规则清晰的 80% 交给自动流程，把例外 20% 路由给负责人并留下审计记录。', background: MARIGOLD, color: INK, accent: INK },
  });
  const hotspotNode = hotspot({
    id: 'fp-e21-hs',
    name: '选择标准热点',
    x: 866,
    y: 690,
    width: 44,
    height: 44,
    label: '选择标准',
    tip: '判断顺序：① 每周发生几次（频次） ② 要跨几个系统或几个人（交接） ③ 规则能不能写成「如果…就…」（规则度）。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const mnemonic = t({
    id: 'fp-e21-mnemonic',
    name: '选型口诀',
    x: 120,
    y: 916,
    width: 1320,
    height: 40,
    text: '选型口诀：高频试、多系统、规则清——先做最容易量出成效的那一条。',
    style: { fontSize: 20, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const navHint = t({
    id: 'fp-e21-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回现场投票 · 2 进入电商大促',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e21-foot', 21, '应用关 · 行业切口：制造 / 零售电商 / 互联网 / 职能中台', false);
  const badge = extBadge('fp-e21-badge', 21, false);

  interact(btnNext, 'hoverEnter', [act.show('fp-e21-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e21-navhint', 'fade')]);
  interact(p, 'keyDown', [act.goto('fp-ext-vote')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-ecom')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e21-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, industryTabs, flip1, flip2, hotspotNode, mnemonic, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(industryTabs, 'riseIn', { startMode: 'delay', delay: 180 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 300 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 380 });
  animate(hotspotNode, 'zoomIn', { startMode: 'delay', delay: 440 });
  animate(mnemonic, 'fadeIn', { startMode: 'delay', delay: 500 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页用标签页看四个行业的自动化切口。制造业：交付周期长、采购审批跨部门，优先自动化采购申请 → 价格比对 → 审批 → 下单回写 ERP；零售与电商：门店多、补货靠人工对表，用库存阈值自动生成补货单、异常订单自动冻结并通知运营；互联网：客户入驻要跨 9 个系统开通账号与权限，自动串联后入驻时长从 4.5 小时降到 18 分钟；职能中台：报销审批与月度报表重复量最大，表单触发按金额自动分支、超时转交，审批时长下降 74%。下方两张翻卡补充两个关键判断：怎么选切口（高频、多系统、规则清晰），以及遇到例外怎么办（80% 规则清晰的交给自动流程，20% 例外路由给负责人）。',
    goal: '用标签页对比四个行业的自动化切口，并掌握选择切口的判断标准与例外处理原则。',
    points: [
      '四个行业切口：制造（采购与交付）、零售电商（异常与补货）、互联网（入驻与工单）、职能中台（报销与报表）。',
      '选切口三问：每周发生几次？跨几个系统？规则能不能写成「如果…就…」？',
      '例外处理：规则清晰的 80% 自动化，例外 20% 路由给负责人并留审计记录。',
    ],
    question: '零售和电商行业，为什么把「库存阈值」作为自动化的触发条件特别合适？',
    answer: '参考答案：库存数字本身就在系统里、阈值规则清晰可量化，触发后生成补货单几乎不需要人工判断，最容易做出成效。',
    operation: '点击上方四个标签切换行业内容；点击下方两张翻转卡查看判断标准与例外处理原则；点击两张翻卡之间的金色热点查看「选择标准」三步判断；按 1 回现场投票，按 2 进入电商大促处置。',
    board: '板书：选切口 = 高频 × 多系统 × 规则清晰 × 结果可度量。',
    transition: '把镜头拉到一个具体夜晚：电商大促，3 万单涌进来，异常怎么自动处置？',
  });
  return p;
}

// 第 22 页：电商大促异常自动处置（应用关 · 情境题 + 步骤条 + 翻卡）
function buildExtEcomPage(): Page {
  const p = page(
    'fp-ext-ecom',
    '电商大促处置',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e22-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '22 · 应用关 · 电商大促',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e22-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '电商大促夜：3 万单里的异常怎么自动处置？',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e22-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '看左侧流程，读右侧情境题：如果 0:12 触发库存超卖告警，第一步该做什么？',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e22-btn-next', '进入自动化率计算', 'fp-ext-formula', false);

  const ecomFlow = stepper({
    id: 'fp-e22-stepper',
    name: '大促异常处置流程步骤条',
    x: 120,
    y: 272,
    width: 760,
    height: 520,
    orientation: 'vertical',
    activeIndex: 0,
    clickable: true,
    variableName: 'fp_ecom_step',
    steps: [
      { id: 'fp-e22-step-1', title: '20:00 · 订单洪峰', desc: '3 万单涌入，支付超时与地址异常开始出现。', icon: 'zap' },
      { id: 'fp-e22-step-2', title: '20:05 · 规则分流', desc: '按金额、地区与支付状态自动分流到正常单 / 异常单。', icon: 'layers' },
      { id: 'fp-e22-step-3', title: '00:12 · 超卖告警', desc: '库存跌破安全线：自动冻结超卖订单并通知运营。', icon: 'warning' },
      { id: 'fp-e22-step-4', title: '次日 09:00 · 复盘', desc: '汇总异常原因与处理时效，更新补货与限购规则。', icon: 'chartLine' },
    ],
    style: {
      accent: TEAL,
      doneColor: '#1F9D6B',
      lineColor: '#D5E1DD',
      titleColor: INK,
      descColor: MUTED_LIGHT,
      cardBg: '#FFFFFF',
      borderColor: '#DCE6E3',
      titleSize: 21,
      descSize: 17,
      radius: 16,
    },
  });
  const flowHotspot = hotspot({
    id: 'fp-e22-hs-flow',
    name: '大促口诀热点',
    x: 824,
    y: 288,
    width: 44,
    height: 44,
    label: '大促口诀',
    tip: '大促异常处置三步：先冻结（止损）→ 再通知（同步决策）→ 后复盘（更新规则）；不要一上来就全店下架。',
    color: CORAL,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const flowTip = t({
    id: 'fp-e22-flowtip',
    name: '分流收益说明',
    x: 120,
    y: 812,
    width: 760,
    height: 76,
    text: '分流收益：异常单处理从 40 分钟缩短到 2 分钟，运营只处理 5% 需要判断的例外。',
    padding: 12,
    background: { type: 'solid', color: '#FFFFFF' },
    radius: 14,
    style: { fontSize: 18, color: MUTED_LIGHT, lineHeight: 1.5, valign: 'middle' },
  });

  const quizNode = quiz({
    id: 'fp-e22-quiz',
    name: '大促应急情境题',
    x: 920,
    y: 272,
    width: 880,
    height: 450,
    prefix: '情境题 · 大促应急',
    question: '0:12 触发库存超卖告警，第一步最合理的自动化动作是？',
    options: [
      { id: 'fp-e22-opt-a', text: '自动冻结超卖订单，并通知运营确认补货或改约', correct: true },
      { id: 'fp-e22-opt-b', text: '等第二天早班同事上班再处理', correct: false },
      { id: 'fp-e22-opt-c', text: '立即把全店商品下架', correct: false },
      { id: 'fp-e22-opt-d', text: '关闭库存告警，避免打扰', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fp_ext_ecom',
    explanation: '先止损再处理：冻结超卖订单能避免错误履约与赔付扩大，同时通知运营在 5 分钟内决策补货或改约；全店下架与关闭告警都会造成更大损失。',
    correctText: '处置正确！先冻结止损，再通知运营决策。',
    wrongText: '再想想：大促夜里最重要的是先止损、再同步决策。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      optionBg: '#F3F8F6',
      optionHoverBg: '#E8F2EF',
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const flip1 = flip({
    id: 'fp-e22-flip1',
    name: '止损原则翻卡',
    x: 920,
    y: 746,
    width: 880,
    height: 180,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: 'Q · 为什么不全店下架？', body: '「下架不是更安全吗？」', background: '#FFFFFF', color: INK, accent: '#D95B3A' },
    back: { title: 'A · 止损也要算代价', body: '全店下架会误伤正常订单；按规则只冻结超卖 SKU 的异常单，损失最小。', background: CORAL, color: INK, accent: INK },
  });
  const flipHotspot = hotspot({
    id: 'fp-e22-hs-flip',
    name: '止损原则热点',
    x: 1744,
    y: 760,
    width: 44,
    height: 44,
    label: '止损原则',
    tip: '止损也分范围：只冻结出问题的 SKU 与订单，保留正常履约；同时通知运营在 5 分钟内决定补货还是改约。',
    color: CORAL,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const navHint = t({
    id: 'fp-e22-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回行业切口 · 2 进入自动化率计算',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e22-foot', 22, '应用关 · 电商大促：规则分流 → 超卖告警 → 冻结与复盘', false);
  const badge = extBadge('fp-e22-badge', 22, false);

  interact(btnNext, 'hoverEnter', [act.show('fp-e22-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e22-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_ecom', ''), act.setVar('fp_ecom_step', '0')]);
  interact(p, 'keyDown', [act.goto('fp-ext-cuts')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-formula')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e22-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, ecomFlow, flowHotspot, flowTip, quizNode, flip1, flipHotspot, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(ecomFlow, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(flowHotspot, 'zoomIn', { startMode: 'delay', delay: 260 });
  animate(flowTip, 'fadeIn', { startMode: 'delay', delay: 300 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 240 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 360 });
  animate(flipHotspot, 'zoomIn', { startMode: 'delay', delay: 420 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是一个电商大促的情境任务。左侧步骤条讲了一整晚的异常处置流程：20:00 订单洪峰，3 万单涌入，支付超时与地址异常开始出现；20:05 规则分流，按金额、地区与支付状态自动分流到正常单与异常单；00:12 库存跌破安全线触发超卖告警，自动冻结超卖订单并通知运营；次日 09:00 复盘，汇总异常原因与处理时效，更新补货与限购规则。请同学做右侧情境题：0:12 触发超卖告警，第一步最合理的是自动冻结超卖订单并通知运营确认补货或改约，而不是等早班、全店下架或关闭告警。下方翻卡补充：止损也要算代价，只冻结出问题的 SKU 与订单，保留正常履约。点击步骤条可以逐段高亮讲解。',
    goal: '在电商大促情境中理解「规则分流 → 超卖告警 → 冻结止损 → 复盘更新」的异常处置闭环。',
    points: [
      '大促流程四阶段：订单洪峰 → 规则分流 → 超卖告警 → 次日复盘。',
      '处置顺序：先冻结止损，再通知运营决策，最后复盘更新补货与限购规则。',
      '自动化分流的收益：异常单处理从 40 分钟缩短到 2 分钟，运营只处理 5% 例外。',
    ],
    question: '如果超卖订单里混入了「已支付且仓库有货」的正常订单，自动化规则应该怎么区分？',
    answer: '参考答案：按库存扣减结果与订单状态组合分支：真正超卖的冻结，已锁定库存的正常发货；复杂争议路由给运营人工处理并留日志。',
    operation: '点击左侧步骤条任意步骤查看对应阶段；点击步骤条右上角「大促口诀」热点与下方翻卡右上角「止损原则」热点；在右侧情境题中选择最合理的动作；点击下方翻卡查看「为什么不全店下架」；按 1 回行业切口，按 2 进入自动化率计算。',
    board: '板书：大促异常三步走 —— 先冻结止损 → 再通知决策 → 后复盘改规则。',
    transition: '处置得好不好，要用数字说话：下一题一起算自动化率与每月节省。',
  });
  return p;
}

// 第 23 页：自动化率算一算（应用关 · 填空题 + 计算表）
function buildExtFormulaPage(): Page {
  const p = page(
    'fp-ext-formula',
    '自动化率算一算',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e23-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '23 · 应用关 · 算一算',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e23-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '算一算：自动化率与每月节省',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e23-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '先想清楚分子和分母，再把数字填进左边填空题，右侧是完整计算过程。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e23-btn-next', '进入共创关', 'fp-ext-workshop', false);

  const blankNode = fillBlank({
    id: 'fp-e23-blank',
    name: '自动化率公式填空',
    x: 120,
    y: 272,
    width: 820,
    height: 540,
    prefix: '计算填空 · 自动化率',
    question: '某团队月处理 1200 单，其中 900 单自动完成：自动化率 = ______ ÷ 总单量 × 100% = ______%。',
    blanks: [
      { id: 'fp-e23-blank-1', label: '第 1 空 · 分子', placeholder: '如：自动完成单量', answers: ['自动完成单量', '自动完成数', '自动完成单数', '自动化单量', '900', '900 单'], width: 200 },
      { id: 'fp-e23-blank-2', label: '第 2 空 · 结果', placeholder: '如：75', answers: ['75', '75%', '百分之七十五'], width: 150 },
    ],
    explanation: '自动化率 = 自动完成单量 ÷ 总单量 × 100% = 900 ÷ 1200 × 100% = 75%；每月节省 = 900 单 × 12 分钟 ÷ 60 = 180 小时。',
    correctText: '全部填对！分子是自动完成单量，结果是 75%。',
    wrongText: '再检查一下：分子是 900 还是 1200？900 ÷ 1200 × 100% 等于多少？',
    variableName: 'fp_ext_formula',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      inputBg: '#F4F8F7',
      inputBorder: '#CBD7D3',
      focusColor: TEAL,
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 18,
      questionSize: 23,
      radius: 18,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const statusText = t({
    id: 'fp-e23-status',
    name: '作答状态动态文本',
    x: 120,
    y: 830,
    width: 820,
    height: 46,
    text: '作答状态：{{fp_ext_formula == "1" ? "计算正确 · 已掌握公式" : (fp_ext_formula == "0" ? "还有空没填对，看看右侧计算过程" : "待提交")}}',
    background: { type: 'solid', color: '#FFFFFF' },
    padding: 10,
    radius: 14,
    style: { fontSize: 19, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const hintText = t({
    id: 'fp-e23-hint',
    name: '公式口诀',
    x: 120,
    y: 892,
    width: 820,
    height: 40,
    visible: false,
    text: '口诀：率 = 部分 ÷ 总量；先算比例，再乘月单量与单次耗时。',
    style: { fontSize: 18, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });

  const calcTable = table({
    id: 'fp-e23-table',
    name: '每月节省计算过程表',
    x: 980,
    y: 272,
    width: 800,
    height: 380,
    columns: ['指标', '计算式', '结果'],
    rows: [
      ['自动化单量', '1200 单 × 75%', '900 单'],
      ['每月节省时长', '900 单 × 12 分钟 ÷ 60', '180 小时'],
      ['折合人力成本', '180 小时 × ¥80 / 小时', '¥14,400 / 月'],
      ['全年节省成本', '¥14,400 × 12 个月', '¥17.28 万 / 年'],
    ],
    columnWeights: [1.1, 1.9, 1.2],
    style: {
      headerBg: '#15373F',
      headerColor: MINT,
      rowBg: '#FFFFFF',
      altRowBg: '#F4F9F7',
      borderColor: '#DCE6E3',
      borderWidth: 1,
      textColor: '#263532',
      fontSize: 19,
      headerFontSize: 19,
      paddingX: 18,
      rowHeight: 64,
      headerHeight: 56,
      radius: 20,
      align: 'left',
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });
  const keyCard = t({
    id: 'fp-e23-keycard',
    name: '关键理解卡片',
    x: 980,
    y: 676,
    width: 800,
    height: 130,
    text: '关键理解：自动化率说的是「多少比例的工作由系统完成」，不是「裁掉多少人」。\n它和耗时、单价一起，才组成可汇报的 ROI。',
    padding: 16,
    background: { type: 'solid', color: '#FFFFFF' },
    radius: 18,
    style: { fontSize: 21, color: '#263532', lineHeight: 1.55, valign: 'middle' },
    shadow: { enabled: true, color: INK, blur: 24, offsetX: 0, offsetY: 10, opacity: 0.06 },
  });
  const hotspotNode = hotspot({
    id: 'fp-e23-hs',
    name: '口径说明热点',
    x: 1736,
    y: 758,
    width: 44,
    height: 44,
    label: '口径说明',
    tip: '自动化率与 ROI 均为演示示例口径：自动化率 = 自动完成单量 ÷ 总单量；ROI = 年节省收益 ÷ 年投入成本。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const hintBtn = btn({
    id: 'fp-e23-btn-hint',
    name: '看公式口诀按钮',
    x: 980,
    y: 824,
    width: 260,
    height: 56,
    label: '看公式口诀',
    icon: 'lightbulb',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#FFFFFF', hoverBackground: '#EEF5F3', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 14, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const resetBtn = btn({
    id: 'fp-e23-btn-reset',
    name: '重置本页按钮',
    x: 1260,
    y: 824,
    width: 200,
    height: 56,
    label: '重置本页',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#E8F0EE', hoverBackground: '#DCEAE6', textColor: TEAL, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 14, borderColor: '#CBD7D3', borderWidth: 2 },
  });
  const navHint = t({
    id: 'fp-e23-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回电商大促 · 2 进入共创关',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e23-foot', 23, '应用关 · 自动化率计算：900 ÷ 1200 × 100% = 75%', false);
  const badge = extBadge('fp-e23-badge', 23, false);

  interact(hintBtn, 'click', [act.toggle('fp-e23-hint', 'fade')]);
  interact(resetBtn, 'click', [act.setVar('fp_ext_formula', ''), act.resetPage()]);
  extPress(hintBtn);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e23-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e23-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_formula', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-ecom')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-workshop')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e23-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, blankNode, statusText, hintText, calcTable, keyCard, hotspotNode, hintBtn, resetBtn, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(blankNode, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(calcTable, 'slideInRight', { startMode: 'delay', delay: 240 });
  animate(keyCard, 'riseIn', { startMode: 'delay', delay: 320 });
  animate(hotspotNode, 'zoomIn', { startMode: 'delay', delay: 380 });
  animate(statusText, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(hintText, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(hintBtn, 'riseIn', { startMode: 'delay', delay: 500 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把自动化率算清楚。题目：某团队每月处理 1200 单，其中 900 单由系统自动完成，问自动化率和每月节省。先想公式：自动化率 = 自动完成单量 ÷ 总单量 × 100%，所以第 1 空填「自动完成单量」（或者直接填 900），第 2 空算 900 ÷ 1200 × 100% = 75%。再看右边表格的完整过程：自动化单量 900 单；若每单节省 12 分钟，每月节省 900 × 12 ÷ 60 = 180 小时；按 ¥80/小时折算约 ¥14,400/月，全年约 ¥17.28 万。强调两个易错点：分子是「自动完成的量」不是「总单量」；自动化率不是裁员率，它和耗时、单价一起才组成可汇报的 ROI。',
    goal: '通过填空题掌握自动化率的公式与计算，并理解它与耗时、单价如何共同组成 ROI。',
    points: [
      '自动化率 = 自动完成单量 ÷ 总单量 × 100% = 900 ÷ 1200 × 100% = 75%。',
      '每月节省 = 900 单 × 12 分钟 ÷ 60 = 180 小时；全年约 ¥17.28 万（演示示例）。',
      '自动化率不是裁员率：它说明系统承担了多少重复工作，收益要结合时长与成本一起看。',
    ],
    question: '如果自动完成单量不变、总单量增长到 1500 单，自动化率会变高还是变低？',
    answer: '参考答案：变低，900 ÷ 1500 × 100% = 60%；分子不变、分母变大，比例就下降。',
    operation: '在左侧填空题的第 1 空输入「自动完成单量」或「900」，第 2 空输入「75」，然后点「提交检查」查看对错；点「看公式口诀」切换口诀提示；点「重置本页」清空重填；点右下角「口径说明」热点查看公式口径；按 1 回电商大促，按 2 进入第 8 章共创关。',
    board: '板书：率 = 部分 ÷ 总量 = 900 ÷ 1200 = 75%；节省 = 900 × 12 ÷ 60 = 180 小时。',
    transition: '算清了率和收益，进入最后一章：共创关，一起做上线体检、选试点、拿结业认证。',
  });
  return p;
}

// 第 24 页：共创关章节页（章节 08）
function buildExtWorkshopPage(): Page {
  const p = page(
    'fp-ext-workshop',
    '共创关',
    { type: 'gradient', color: INK, color2: '#0E2A2F', angle: 150 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  const sparkles = effect({
    id: 'fp-e24-sparkles',
    name: '章节星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 22,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });
  const ring = shape('ellipse', {
    id: 'fp-e24-ring',
    name: '章节装饰圆环',
    x: 1280,
    y: 130,
    width: 420,
    height: 420,
    fill: { type: 'none' },
    stroke: { color: MINT, width: 2, opacity: 0.3 },
  });
  const star = shape('star', {
    id: 'fp-e24-star',
    name: '章节装饰星',
    x: 1660,
    y: 130,
    width: 84,
    height: 84,
    fill: { type: 'solid', color: CORAL },
    opacity: 0.92,
  });
  const chapterTag = t({
    id: 'fp-e24-tag',
    name: '章节眉标',
    x: 120,
    y: 112,
    width: 620,
    height: 44,
    text: 'CHAPTER 08 / 08 · 共创关',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 1 },
  });
  const bigNum = t({
    id: 'fp-e24-num',
    name: '章节大序号',
    x: 112,
    y: 164,
    width: 360,
    height: 190,
    text: '08',
    style: { fontFamily: MONO, fontSize: 150, fontWeight: 800, color: MINT, lineHeight: 1.2, letterSpacing: -4 },
  });
  const title = t({
    id: 'fp-e24-title',
    name: '章节标题',
    x: 470,
    y: 190,
    width: 720,
    height: 110,
    text: '共创关',
    style: { fontSize: 84, fontWeight: 800, color: CREAM, lineHeight: 1.2 },
  });
  const subtitle = t({
    id: 'fp-e24-sub',
    name: '章节副标题',
    x: 474,
    y: 316,
    width: 960,
    height: 52,
    text: '体检、选型、结业，签下落地计划',
    style: { fontSize: 32, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const goal = t({
    id: 'fp-e24-goal',
    name: '本关任务',
    x: 474,
    y: 396,
    width: 900,
    height: 96,
    text: '本关任务：五项体检、试点选型、结业测验，最后带走 90 天落地路线图。',
    padding: 16,
    background: { type: 'solid', color: '#12303A' },
    radius: 18,
    style: { fontSize: 22, color: '#CFE7E3', lineHeight: 1.5, valign: 'middle' },
  });
  const goalHotspot = hotspot({
    id: 'fp-e24-hs',
    name: '本关目标热点',
    x: 1328,
    y: 420,
    width: 44,
    height: 44,
    label: '本关目标',
    tip: '共创关共 5 页：上线前五项体检清单、试点流程选择、结业认证测验、异议拆解站与 90 天落地路线图；全部完成后即可签下上线令。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const tasks = [
    { id: 'fp-e24-card1', x: 120, iconName: 'shield', accent: MINT, title: '01 上线体检', desc: '五项检查逐一确认，缺一项都不算准备好。' },
    { id: 'fp-e24-card2', x: 692, iconName: 'target', accent: MARIGOLD, title: '02 试点选型', desc: '用耗时图表选出最值得先自动化的那条流程。' },
    { id: 'fp-e24-card3', x: 1264, iconName: 'trophy', accent: CORAL, title: '03 结业与路线图', desc: '通过结业测验，把 90 天落地计划带回团队。' },
  ];
  const taskCards = tasks.map((task) =>
    group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 536,
          height: 220,
          fill: { type: 'solid', color: '#12303A' },
          stroke: { color: '#2A555B', width: 2 },
          radius: 24,
        }),
        icon({ x: 32, y: 32, width: 48, height: 48, icon: task.iconName, color: task.accent, strokeWidth: 2 }),
        t({
          x: 96,
          y: 34,
          width: 400,
          height: 44,
          text: task.title,
          style: { fontSize: 28, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
        }),
        t({
          x: 32,
          y: 104,
          width: 472,
          height: 96,
          text: task.desc,
          style: { fontSize: 20, color: MUTED_DARK, lineHeight: 1.55 },
        }),
      ],
      { id: task.id, name: `本关任务：${task.title}`, x: task.x, y: 560, width: 536, height: 220 },
    ),
  );

  const startBtn = btn({
    id: 'fp-e24-btn-start',
    name: '开始上线体检按钮',
    x: 120,
    y: 830,
    width: 360,
    height: 76,
    label: '开始上线体检',
    icon: 'play',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 26, fontWeight: 700, radius: 16, paddingX: 26 },
  });
  interact(startBtn, 'click', [act.goto('fp-ext-check')]);
  extPress(startBtn);
  const backBtn = btn({
    id: 'fp-e24-btn-back',
    name: '回看应用关按钮',
    x: 508,
    y: 830,
    width: 320,
    height: 76,
    label: '回看应用关',
    icon: 'arrowLeft',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 24, fontWeight: 600, radius: 16, paddingX: 22, borderColor: '#2E6068', borderWidth: 2 },
  });
  interact(backBtn, 'click', [act.goto('fp-ext-formula')]);
  extPress(backBtn);
  const navHint = t({
    id: 'fp-e24-navhint',
    name: '快捷键提示',
    x: 120,
    y: 928,
    width: 1200,
    height: 30,
    visible: false,
    text: '快捷键：按 1 回应用关自动化率计算，按 2 直接进入上线前体检清单。',
    style: { fontSize: 17, color: '#8FBDB7', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e24-foot', 24, '章节 08 · 共创关：体检、选型、结业，签下落地计划', true);
  const badge = extBadge('fp-e24-badge', 24, true);

  interact(startBtn, 'hoverEnter', [act.show('fp-e24-navhint', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('fp-e24-navhint', 'fade')]);
  interact(backBtn, 'hoverEnter', [act.show('fp-e24-navhint', 'fade')]);
  interact(backBtn, 'hoverLeave', [act.hide('fp-e24-navhint', 'fade')]);
  interact(p, 'keyDown', [act.goto('fp-ext-formula')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-check')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e24-navhint', 'fade')]);

  p.nodes.push(
    sparkles,
    ring,
    star,
    chapterTag,
    bigNum,
    title,
    subtitle,
    goal,
    goalHotspot,
    ...taskCards,
    startBtn,
    backBtn,
    navHint,
    foot,
    badge,
  );

  animate(chapterTag, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0 });
  animate(ring, 'fadeIn', { startMode: 'delay', delay: 60, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 150 });
  animate(goal, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(taskCards[0], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(taskCards[1], 'riseIn', { startMode: 'delay', delay: 380 });
  animate(taskCards[2], 'riseIn', { startMode: 'delay', delay: 460 });
  animate(goalHotspot, 'zoomIn', { startMode: 'delay', delay: 520 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(backBtn, 'riseIn', { startMode: 'delay', delay: 620 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(star, 'sway', { startMode: 'delay', delay: 520, duration: 3200 });

  richNotes(p, {
    minutes: 2,
    script:
      '进入最后一章「共创关」，这一关的目标不是学新知识，而是带着团队一起把上线计划定下来。三件事：第一，完成上线前五项体检——流程清单、角色权限、测试试运行、监控告警、复盘指标，缺一项都不算准备好；第二，用耗时图表从 4 条候选流程里选出最值得先自动化的那条试点；第三，通过结业测验拿到流程指挥官认证，再化解老板、IT、一线员工三类角色的顾虑，最后带走一张 90 天落地路线图。点击「开始上线体检」进入第 25 页；点击「回看应用关」回到自动化率计算页。',
    goal: '说明共创关的三项任务与最终产出（上线令 + 90 天落地计划），为收尾行动号召做铺垫。',
    points: [
      '共创关三件事：上线前五项体检、试点流程选型、结业认证与 90 天落地路线图。',
      '前面的试炼关练能力、应用关看行业，共创关负责把能力落成一份团队可执行的计划。',
      '章节序号为 08 / 08，本关最后一页（第 29 页）再进入结尾行动号召。',
    ],
    question: '上线前如果时间只够做三项体检，你会保留哪三项？',
    answer: '参考答案：保留「角色权限」「测试试运行」「监控告警」——它们分别管住权限风险、结果正确与上线后可发现异常。',
    operation: '点击「开始上线体检」进入第 25 页体检清单；点击「回看应用关」跳到第 23 页自动化率计算；悬停按钮显示快捷键提示；按 1 回自动化率计算，按 2 直达体检清单；点击空白背景收起提示。',
    transition: '先做体检：五项检查逐项确认，一项都不能少。',
  });
  return p;
}

// 第 25 页：上线前五项体检清单（共创关 · 勾选计数 + 过关反馈）
function buildExtCheckPage(): Page {
  const p = page(
    'fp-ext-check',
    '上线前体检清单',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideLeft', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e25-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '25 · 共创关 · 上线体检',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e25-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '上线前五项体检：一项都不能少',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e25-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '逐个点击「确认完成」，五项全部确认后即可进入试点选型。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e25-btn-next', '进入试点选型', 'fp-ext-pick', false);

  const checkItems = [
    { id: 'fp-e25-card1', x: 120, y: 272, iconName: 'list', accent: TEAL, title: '流程清单已梳理', desc: '列出触发条件、审批节点与回写系统，确认没有遗漏的例外分支。' },
    { id: 'fp-e25-card2', x: 120, y: 452, iconName: 'shield', accent: '#B98412', title: '角色与权限已配置', desc: '审批人、备选人与管理员权限到人，离职或休假时可自动转交。' },
    { id: 'fp-e25-card3', x: 120, y: 632, iconName: 'flask', accent: '#D95B3A', title: '测试数据已试运行', desc: '用 3 组真实样例跑通流程，确认分支、通知与回写结果正确。' },
    { id: 'fp-e25-card4', x: 980, y: 272, iconName: 'bell', accent: TEAL, title: '监控与告警已开启', desc: '设置超时提醒与失败告警，指定接收人与处理时限。' },
    { id: 'fp-e25-card5', x: 980, y: 452, iconName: 'chartLine', accent: '#B98412', title: '复盘指标已约定', desc: '提前定好交付周期、自动化率与节省工时三个可量化指标。' },
  ];
  const cardBtns: ButtonNode[] = [];
  const cardGroups = checkItems.map((item, index) => {
    const confirmBtn = btn({
      id: `fp-e25-btn-${index + 1}`,
      name: `确认完成：${item.title}`,
      x: 560,
      y: 52,
      width: 232,
      height: 62,
      label: '确认完成',
      icon: 'check',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#F3F8F6',
        hoverBackground: '#E4F0EC',
        textColor: TEAL,
        fontSize: 20,
        fontWeight: 700,
        radius: 14,
        paddingX: 14,
        borderColor: '#CBD7D3',
        borderWidth: 2,
      },
    });
    cardBtns.push(confirmBtn);
    return group(
      [
        shape('roundRect', {
          x: 0,
          y: 0,
          width: 820,
          height: 166,
          fill: { type: 'solid', color: '#FFFFFF' },
          stroke: { color: '#DCE6E3', width: 2 },
          radius: 22,
          shadow: { enabled: true, color: INK, blur: 26, offsetX: 0, offsetY: 10, opacity: 0.07 },
        }),
        icon({ x: 28, y: 34, width: 48, height: 48, icon: item.iconName, color: item.accent, strokeWidth: 2 }),
        t({
          x: 92,
          y: 24,
          width: 440,
          height: 40,
          text: item.title,
          style: { fontSize: 24, fontWeight: 700, color: INK, lineHeight: 1.3 },
        }),
        t({
          x: 92,
          y: 72,
          width: 440,
          height: 72,
          text: item.desc,
          style: { fontSize: 18, color: MUTED_LIGHT, lineHeight: 1.5 },
        }),
        confirmBtn,
        t({
          id: `fp-e25-mark-${index + 1}`,
          name: `已完成标记 ${index + 1}`,
          x: 560,
          y: 52,
          width: 232,
          height: 62,
          visible: false,
          text: '✓ 已完成',
          background: { type: 'solid', color: '#1F9D6B' },
          radius: 14,
          style: { fontSize: 21, fontWeight: 700, color: '#FFFFFF', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
        }),
      ],
      { id: item.id, name: `体检项：${item.title}`, x: item.x, y: item.y, width: 820, height: 166 },
    );
  });

  const panelResetBtn = btn({
    id: 'fp-e25-btn-reset',
    name: '重置体检按钮',
    x: 410,
    y: 20,
    width: 160,
    height: 56,
    label: '重置',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#1A444C', hoverBackground: '#235A63', textColor: CREAM, fontSize: 19, fontWeight: 600, radius: 14, paddingX: 12, borderColor: '#2E6068', borderWidth: 2 },
  });
  const panelGoBtn = btn({
    id: 'fp-e25-btn-go',
    name: '去选试点按钮',
    x: 584,
    y: 20,
    width: 190,
    height: 56,
    label: '去选试点',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'glow',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 20, fontWeight: 700, radius: 14, paddingX: 14 },
  });
  interact(panelGoBtn, 'click', [act.goto('fp-ext-pick')]);
  extPress(panelGoBtn);

  const controlPanel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 820,
        height: 166,
        fill: { type: 'linear', color: '#12343A', color2: '#0B1F24', angle: 145 },
        stroke: { color: '#275159', width: 2 },
        radius: 22,
      }),
      t({
        x: 24,
        y: 20,
        width: 360,
        height: 46,
        text: '已确认 {{fp_check_done}} / 5 项',
        background: { type: 'solid', color: '#0F3238' },
        padding: 6,
        radius: 12,
        style: { fontSize: 28, fontWeight: 800, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        x: 24,
        y: 76,
        width: 380,
        height: 32,
        text: '五项全部确认后自动解锁过关提示',
        style: { fontSize: 16, color: MUTED_DARK, lineHeight: 1.4, valign: 'middle' },
      }),
      panelResetBtn,
      panelGoBtn,
    ],
    { id: 'fp-e25-panel', name: '体检控制面板', x: 980, y: 632, width: 820, height: 166 },
  );

  const winBanner = t({
    id: 'fp-e25-win',
    name: '体检通过横幅',
    x: 560,
    y: 872,
    width: 800,
    height: 76,
    visible: false,
    text: '五项体检全部通过！可以放心进入试点选型。',
    background: { type: 'solid', color: MARIGOLD },
    radius: 18,
    style: { fontSize: 26, fontWeight: 800, color: INK, align: 'center', valign: 'middle', lineHeight: 1.3 },
  });
  const confetti = effect({
    id: 'fp-e25-confetti',
    name: '体检通过彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e25-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回共创关 · 2 进入试点选型',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e25-foot', 25, '共创关 · 上线前五项体检：清单 / 权限 / 试运行 / 告警 / 指标', false);
  const badge = extBadge('fp-e25-badge', 25, false);

  cardBtns.forEach((confirmBtn) => {
    interact(confirmBtn, 'click', [
      act.hide(confirmBtn.id, 'none'),
      act.show(confirmBtn.id.replace('btn', 'mark'), 'pop'),
      act.addVar('fp_check_done', '1'),
      act.audio('fp-asset-sparkle'),
      act.branch(when('fp_check_done', 'eq', '5'), [
        act.show('fp-e25-win', 'pop'),
        act.show('fp-e25-confetti', 'none'),
        act.audio('fp-asset-chime'),
      ]),
    ]);
    extPress(confirmBtn);
  });
  interact(panelResetBtn, 'click', [
    act.setVar('fp_check_done', '0'),
    ...cardBtns.map((confirmBtn, index) => act.show(confirmBtn.id, 'fade')),
    ...cardBtns.map((confirmBtn, index) => act.hide(`fp-e25-mark-${index + 1}`, 'fade')),
    act.hide('fp-e25-win', 'fade'),
    act.hide('fp-e25-confetti', 'none'),
  ]);
  extPress(panelResetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e25-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e25-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_check_done', '0')]);
  interact(p, 'keyDown', [act.goto('fp-ext-workshop')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-pick')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e25-navhint', 'fade')]);

  p.nodes.push(confetti, kicker, title, subtitle, btnNext, ...cardGroups, controlPanel, winBanner, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(cardGroups[0], 'riseIn', { startMode: 'delay', delay: 180 });
  animate(cardGroups[1], 'riseIn', { startMode: 'delay', delay: 220 });
  animate(cardGroups[2], 'riseIn', { startMode: 'delay', delay: 260 });
  animate(cardGroups[3], 'riseIn', { startMode: 'delay', delay: 300 });
  animate(cardGroups[4], 'riseIn', { startMode: 'delay', delay: 340 });
  animate(controlPanel, 'slideInRight', { startMode: 'delay', delay: 400 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是上线前五项体检清单，请听讲的同学和演讲者一起逐项确认：① 流程清单已梳理——列出触发条件、审批节点与回写系统，确认没有遗漏的例外分支；② 角色与权限已配置——审批人、备选人与管理员权限到人，离职或休假时可自动转交；③ 测试数据已试运行——用 3 组真实样例跑通流程，确认分支、通知与回写结果正确；④ 监控与告警已开启——设置超时提醒与失败告警并指定接收人；⑤ 复盘指标已约定——提前定好交付周期、自动化率与节省工时三个可量化指标。每点一项，「确认完成」会变成绿色「已完成」，右上角计数加一；五项全部确认后弹出过关横幅与彩带。点「重置」可以重新体检。',
    goal: '用清单勾选的方式确认上线前必须完成的五项准备工作，建立「准备充分再上线」的发布纪律。',
    points: [
      '五项体检：流程清单、角色权限、测试试运行、监控告警、复盘指标。',
      '每确认一项计数加一，显示为「已确认 x / 5 项」，并播放提示音与星光反馈。',
      '五项全部确认后触发过关横幅与彩带，表示可以进入试点选型。',
    ],
    question: '五项体检里，哪一项最容易被忽略，却在上线后最容易出问题？',
    answer: '参考答案：「监控与告警」和「复盘指标」最容易被跳过；前者决定出问题时能不能第一时间发现，后者决定上线后能不能证明成效。',
    operation: '逐个点击五张卡片右侧的「确认完成」按钮，观察按钮变为「已完成」、计数变化与过关横幅；点「重置」恢复五项待确认状态；点「去选试点」或右上角按钮进入第 26 页；点「重置」下方提示；按 1 回共创关章节页，按 2 进入试点选型。',
    board: '板书：上线五件套 —— 清单、权限、试运行、告警、指标。',
    transition: '体检通过！下一步从 4 条候选流程里选出最值得先自动化的试点。',
  });
  return p;
}

// 第 26 页：试点流程选择（共创关 · 耗时图表 + 动态推荐）
function buildExtPickPage(): Page {
  const p = page(
    'fp-ext-pick',
    '试点流程选择',
    { type: 'gradient', color: INK, color2: '#0F2A2F', angle: 150 },
    { type: 'slideUp', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e26-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '26 · 共创关 · 试点选型',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: MINT, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e26-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '选一条最值得先自动化的流程',
    style: { fontSize: 52, fontWeight: 800, color: CREAM, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e26-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '左图是 4 条候选流程的每月手工耗时；点击右侧任一流程，查看推荐理由与第一步建议。',
    style: { fontSize: 24, color: '#B8D8D3', lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e26-btn-next', '进入结业测验', 'fp-ext-quiz', true);

  const costChart = chart({
    id: 'fp-e26-chart',
    name: '候选流程每月手工耗时图表',
    x: 120,
    y: 272,
    width: 880,
    height: 560,
    chartType: 'bar',
    title: '4 条候选流程的每月手工耗时（小时）',
    categories: ['报销审批', '客户入驻', '库存补货', '月度报表'],
    series: [{ name: '每月手工耗时', values: [42, 36, 28, 24], color: CHART_PALETTE_DARK[1] }],
    options: {
      palette: [...CHART_PALETTE_DARK],
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: false,
      valuePrefix: '',
      valueSuffix: ' 小时',
      fontSize: 16,
      titleSize: 24,
      titleColor: CREAM,
      textColor: '#B8D8D3',
      axisColor: '#3B666C',
      gridColor: '#1E3F45',
      barRadius: 8,
      donutInner: 0.58,
      background: '#11292F',
      radius: 24,
      padding: 28,
      legendPosition: 'top',
    },
    shadow: { enabled: true, color: '#000000', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.24 },
  });
  const chartHotspot = hotspot({
    id: 'fp-e26-hs',
    name: '数据口径热点',
    x: 956,
    y: 284,
    width: 44,
    height: 44,
    label: '数据口径',
    tip: '耗时数据为演示示例：报销审批 42 小时/月、客户入驻 36 小时/月、库存补货 28 小时/月、月度报表 24 小时/月；可按你们团队的实际数据替换。',
    color: MARIGOLD,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const pickDefs = [
    { key: 'reimburse', id: 'fp-e26-pick-1', x: 28, y: 80, label: '报销审批', iconName: 'file' },
    { key: 'onboard', id: 'fp-e26-pick-2', x: 392, y: 80, label: '客户入驻', iconName: 'users' },
    { key: 'stock', id: 'fp-e26-pick-3', x: 28, y: 180, label: '库存补货', iconName: 'layers' },
    { key: 'report', id: 'fp-e26-pick-4', x: 392, y: 180, label: '月度报表', iconName: 'chartBar' },
  ];
  const pickBtns = pickDefs.map((pick) =>
    btn({
      id: pick.id,
      name: `候选流程：${pick.label}`,
      x: pick.x,
      y: pick.y,
      width: 340,
      height: 84,
      label: pick.label,
      icon: pick.iconName,
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: '#1A444C',
        hoverBackground: '#235A63',
        textColor: CREAM,
        fontSize: 22,
        fontWeight: 700,
        radius: 16,
        paddingX: 18,
        borderColor: '#2E6068',
        borderWidth: 2,
      },
    }),
  );
  const reasonText = t({
    id: 'fp-e26-reason',
    name: '推荐理由动态文本',
    x: 28,
    y: 288,
    width: 704,
    height: 150,
    text: '{{fp_pick_process == "reimburse" ? "报销审批｜每月 42 小时，跨财务与 3 个业务系统，规则清晰。\\n建议第一步：表单触发 → 按金额自动分支 → 并行审批。" : (fp_pick_process == "onboard" ? "客户入驻｜9 个开通步骤串行等待，自动串联后从 4.5 小时降到 18 分钟。\\n建议第一步：账号开通与欢迎通知先自动化。" : (fp_pick_process == "stock" ? "库存补货｜门店每晚人工对表，自动化后补货效率提升 3.4 倍、缺货率 -41%。\\n建议第一步：库存阈值触发自动补货单。" : (fp_pick_process == "report" ? "月度报表｜数据分散在 4 个表格，规则化汇总最适合交给定时任务。\\n建议第一步：每月 1 日自动汇总并推送。" : "点击上方任意候选流程，查看它的推荐理由与第一步建议。")))}}',
    padding: 14,
    background: { type: 'solid', color: '#0F3238' },
    radius: 16,
    style: { fontSize: 19, color: '#CFE7E3', lineHeight: 1.55, valign: 'middle' },
  });
  const chipText = t({
    id: 'fp-e26-chip',
    name: '加入试点确认条',
    x: 28,
    y: 448,
    width: 704,
    height: 36,
    visible: false,
    text: '已加入试点清单：下一步进入结业测验',
    background: { type: 'solid', color: '#123B3A' },
    radius: 18,
    style: { fontSize: 18, fontWeight: 600, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const warnText = t({
    id: 'fp-e26-warn',
    name: '未选择提示条',
    x: 28,
    y: 448,
    width: 704,
    height: 36,
    visible: false,
    text: '请先点击上方任意一条候选流程，再确认。',
    background: { type: 'solid', color: '#FFEFE9' },
    radius: 18,
    style: { fontSize: 18, fontWeight: 600, color: '#A0472E', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const confirmBtn = btn({
    id: 'fp-e26-btn-confirm',
    name: '确认加入试点清单按钮',
    x: 28,
    y: 496,
    width: 280,
    height: 50,
    label: '确认加入试点清单',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: MINT, hoverBackground: '#7FE0D4', textColor: INK, fontSize: 19, fontWeight: 700, radius: 14, paddingX: 14 },
  });
  const resetBtn = btn({
    id: 'fp-e26-btn-reset',
    name: '重选按钮',
    x: 324,
    y: 496,
    width: 160,
    height: 50,
    label: '重选',
    icon: 'refresh',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: '#12303A', hoverBackground: '#1A444C', textColor: CREAM, fontSize: 18, fontWeight: 600, radius: 14, paddingX: 12, borderColor: '#2E6068', borderWidth: 2 },
  });
  const panel = group(
    [
      shape('roundRect', {
        x: 0,
        y: 0,
        width: 760,
        height: 560,
        fill: { type: 'solid', color: '#12303A' },
        stroke: { color: '#2A555B', width: 2 },
        radius: 26,
      }),
      t({
        x: 28,
        y: 24,
        width: 520,
        height: 38,
        text: '候选流程 · 点击查看理由',
        style: { fontSize: 24, fontWeight: 700, color: CREAM, lineHeight: 1.3 },
      }),
      ...pickBtns,
      reasonText,
      chipText,
      warnText,
      confirmBtn,
      resetBtn,
    ],
    { id: 'fp-e26-panel', name: '试点选型面板', x: 1040, y: 272, width: 760, height: 560 },
  );

  const navHint = t({
    id: 'fp-e26-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回体检清单 · 2 进入结业测验',
    style: { fontSize: 16, color: '#6F9893', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e26-foot', 26, '共创关 · 试点选型：耗时越高的流程，越值得先自动化', true);
  const badge = extBadge('fp-e26-badge', 26, true);

  pickDefs.forEach((pick, index) => {
    const pickBtn = pickBtns[index];
    interact(pickBtn, 'click', [
      act.setVar('fp_pick_process', pick.key),
      act.hide('fp-e26-chip', 'fade'),
      act.hide('fp-e26-warn', 'fade'),
      act.audio('fp-asset-sparkle'),
    ]);
    extPress(pickBtn);
  });
  interact(confirmBtn, 'click', [
    act.branch(
      when('fp_pick_process', 'neq', ''),
      [act.hide('fp-e26-warn', 'fade'), act.show('fp-e26-chip', 'pop'), act.audio('fp-asset-chime')],
      [act.hide('fp-e26-chip', 'fade'), act.show('fp-e26-warn', 'rise')],
    ),
  ]);
  interact(resetBtn, 'click', [
    act.setVar('fp_pick_process', ''),
    act.hide('fp-e26-chip', 'fade'),
    act.hide('fp-e26-warn', 'fade'),
  ]);
  extPress(confirmBtn);
  extPress(resetBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e26-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e26-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_pick_process', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-check')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-quiz')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e26-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, costChart, chartHotspot, panel, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(costChart, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 240 });
  animate(chartHotspot, 'zoomIn', { startMode: 'delay', delay: 320 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是试点流程选择。左侧柱状图比较 4 条候选流程的每月手工耗时：报销审批 42 小时、客户入驻 36 小时、库存补货 28 小时、月度报表 24 小时。请同学点击右侧任意一条候选流程，系统会给出推荐理由与第一步建议：报销审批跨财务与 3 个业务系统、规则清晰，建议表单触发后按金额自动分支、并行审批；客户入驻 9 个步骤串行等待，先做账号开通与欢迎通知；库存补货先设库存阈值触发自动补货单；月度报表适合定时自动汇总推送。选好后点「确认加入试点清单」，再进入结业测验。提醒听众：耗时最高不等于一定先做，还要看规则是否清晰、能否度量成效。',
    goal: '用图表与动态推荐理由练习试点选型：从耗时、跨系统数与规则清晰度综合判断先做哪一条。',
    points: [
      '4 条候选流程每月手工耗时：报销审批 42 小时、客户入驻 36 小时、库存补货 28 小时、月度报表 24 小时。',
      '选试点原则：耗时高、跨系统多、规则清晰、成效可度量。',
      '点击流程后，右上角面板会动态切换推荐理由与第一步建议；确认后加入试点清单。',
    ],
    question: '如果报销审批耗时最高但规则特别复杂、例外很多，你会立刻选它吗？',
    answer: '参考答案：不会。例外多的流程可以先做「半自动化」：规则清晰的部分自动流转，例外路由给负责人；或者改选规则更清晰的客户入驻先做试点。',
    operation: '点击右侧 4 个候选流程按钮，查看中间推荐理由动态切换；点「确认加入试点清单」显示确认条（未选择时提示先选流程）；点「重选」清除选择；点图表右上角「数据口径」热点查看假设；按 1 回体检清单，按 2 进入结业测验。',
    board: '板书：选试点 = 耗时 × 跨系统 × 规则清晰度；先做最容易量出成效的一条。',
    transition: '试点选定，最后一题检验今天的学习成果：流程指挥官结业测验。',
  });
  return p;
}

// 第 27 页：结业认证测验（共创关 · 选择题 + 徽章领取）
function buildExtQuizPage(): Page {
  const p = page(
    'fp-ext-quiz',
    '结业认证测验',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e27-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '27 · 共创关 · 结业测验',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e27-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '结业测验：流程指挥官认证',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e27-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '一题定音：选出最能说明「自动化率提升」带来直接收益的选项，再领取认证徽章。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e27-btn-next', '进入异议拆解站', 'fp-ext-objection', false);

  const quizNode = quiz({
    id: 'fp-e27-quiz',
    name: '流程指挥官结业测验',
    x: 120,
    y: 272,
    width: 900,
    height: 560,
    prefix: '结业测验 · 流程指挥官',
    question: '以下哪一项最能说明「自动化率提升」带来的直接收益？',
    options: [
      { id: 'fp-e27-opt-a', text: '团队人数立刻减少一半', correct: false },
      { id: 'fp-e27-opt-b', text: '同样人力完成更多业务，交付周期与处理时长缩短', correct: true },
      { id: 'fp-e27-opt-c', text: '公司采购的系统数量变多', correct: false },
      { id: 'fp-e27-opt-d', text: '每天的会议数量明显增加', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'fp_ext_quiz',
    explanation: '自动化率提升的直接收益是「同样的人力完成更多业务」并缩短交付周期；是否减员取决于业务量增长，不是自动化的直接结果。',
    correctText: '正确！同样人力做更多业务，交付更快。',
    wrongText: '再想想：自动化首先替代的是重复流转，而不是立刻减少团队人数。',
    style: {
      questionColor: INK,
      textColor: '#263532',
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      optionBg: '#F3F8F6',
      optionHoverBg: '#E8F2EF',
      accent: TEAL,
      correctColor: '#1F9D6B',
      wrongColor: '#E05252',
      fontSize: 19,
      questionSize: 24,
      radius: 20,
    },
    shadow: { enabled: true, color: INK, blur: 28, offsetX: 0, offsetY: 12, opacity: 0.08 },
  });

  const certStatus = t({
    id: 'fp-e27-cert-status',
    name: '认证状态动态文本',
    x: 1060,
    y: 272,
    width: 740,
    height: 76,
    text: '认证状态：{{fp_ext_quiz == "correct" ? "已通过 · 流程指挥官认证解锁" : (fp_ext_quiz == "wrong" ? "未通过 · 读一遍题干还能再试一次" : "待作答 · 完成左侧测验后领取徽章")}}',
    background: { type: 'solid', color: '#FFFFFF' },
    padding: 12,
    radius: 18,
    style: { fontSize: 21, fontWeight: 700, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const flip1 = flip({
    id: 'fp-e27-flip1',
    name: '自动化率与裁员翻卡',
    x: 1060,
    y: 368,
    width: 740,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 自动化率 ≠ 裁员率？', body: '「效率提升后，人会怎样？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A · 把时间还给判断', body: '系统接管重复流转，人专注例外处理、客户沟通与规则优化。', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-e27-flip2',
    name: '结业带走三件事翻卡',
    x: 1060,
    y: 618,
    width: 740,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: 'Q · 结业带走的三件事？', body: '「今天最该记住什么？」', background: '#FFFFFF', color: INK, accent: '#B98412' },
    back: { title: 'A · 看清 → 算清 → 跑通', body: '看清流程卡点，算清收益，用小范围试点跑通第一条流程。', background: MARIGOLD, color: INK, accent: INK },
  });
  const certHotspot = hotspot({
    id: 'fp-e27-hs',
    name: '认证说明热点',
    x: 1744,
    y: 382,
    width: 44,
    height: 44,
    label: '认证说明',
    tip: '答对左侧结业测验即解锁「流程指挥官」认证徽章；答错可以重试，题目可重复作答。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const claimBtn = btn({
    id: 'fp-e27-btn-claim',
    name: '领取通关徽章按钮',
    x: 1060,
    y: 872,
    width: 320,
    height: 66,
    label: '领取通关徽章',
    icon: 'trophy',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 16, paddingX: 20 },
  });
  const badgeChip = t({
    id: 'fp-e27-badge-chip',
    name: '认证徽章提示',
    x: 1410,
    y: 878,
    width: 390,
    height: 54,
    visible: false,
    text: '流程指挥官 · 已解锁',
    background: { type: 'solid', color: '#123B3A' },
    radius: 27,
    style: { fontSize: 22, fontWeight: 700, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const warnText = t({
    id: 'fp-e27-warn',
    name: '未通过提示',
    x: 1410,
    y: 878,
    width: 390,
    height: 54,
    visible: false,
    text: '先答对左侧测验，再来领取徽章',
    background: { type: 'solid', color: '#FFEFE9' },
    radius: 27,
    style: { fontSize: 19, fontWeight: 600, color: '#A0472E', align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const confetti = effect({
    id: 'fp-e27-confetti',
    name: '认证通过彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [MINT, MARIGOLD, CORAL, CREAM],
    count: 32,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e27-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回试点选型 · 2 进入异议拆解站',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e27-foot', 27, '共创关 · 结业认证：同样人力完成更多业务，交付更快', false);
  const badge = extBadge('fp-e27-badge', 27, false);

  interact(claimBtn, 'click', [
    act.branch(
      when('fp_ext_quiz', 'eq', 'correct'),
      [
        act.hide('fp-e27-warn', 'fade'),
        act.show('fp-e27-badge-chip', 'pop'),
        act.show('fp-e27-confetti', 'none'),
        act.audio('fp-asset-chime'),
      ],
      [act.hide('fp-e27-badge-chip', 'fade'), act.show('fp-e27-warn', 'rise')],
    ),
  ]);
  extPress(claimBtn);
  interact(claimBtn, 'hoverEnter', [act.show('fp-e27-navhint', 'fade')]);
  interact(claimBtn, 'hoverLeave', [act.hide('fp-e27-navhint', 'fade')]);
  interact(btnNext, 'hoverEnter', [act.show('fp-e27-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e27-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_ext_quiz', '')]);
  interact(p, 'keyDown', [act.goto('fp-ext-pick')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-objection')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e27-navhint', 'fade')]);

  p.nodes.push(confetti, kicker, title, subtitle, btnNext, quizNode, certStatus, flip1, flip2, certHotspot, claimBtn, badgeChip, warnText, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(quizNode, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(certStatus, 'fadeIn', { startMode: 'delay', delay: 260 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 320 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(certHotspot, 'zoomIn', { startMode: 'delay', delay: 460 });
  animate(claimBtn, 'riseIn', { startMode: 'delay', delay: 520 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是结业认证测验。题干问「以下哪一项最能说明自动化率提升带来的直接收益」。逐项分析：A 团队人数立刻减少一半——自动化替代的是重复流转，是否减员取决于业务量增长，不是直接结果；B 同样人力完成更多业务，交付周期与处理时长缩短——正确；C 系统数量变多和 D 会议数量增加都是手段或副作用，不是收益。答对后右侧认证状态会变成「已通过 · 流程指挥官认证解锁」，再点「领取通关徽章」，就会弹出徽章提示、彩带并播放通关提示音；还没答对时会提示先完成测验。最后请听众翻两张卡：自动化率不等于裁员率，今天带走的是「看清 → 算清 → 跑通」三步。',
    goal: '通过结业测验检验对自动化收益的理解，并完成认证徽章领取的仪式感收尾。',
    points: [
      '自动化率提升的直接收益：同样人力完成更多业务，交付周期与处理时长缩短。',
      '自动化率 ≠ 裁员率：系统接管重复流转，人专注例外处理与规则优化。',
      '结业带走三步：看清流程卡点 → 算清收益 → 用小范围试点跑通。',
    ],
    question: '如果你要向同事解释「自动化率不是裁员率」，你会用今天哪个例子？',
    answer: '参考答案：用页面 23 的例子：900 单自动完成后，团队每月省下 180 小时，这些时间可以承接更多订单或专注例外处理。',
    operation: '在左侧选择题中选出正确选项，可重复作答；答对后点「领取通关徽章」查看徽章提示与彩带；答错时会提示先完成测验；点击右侧两张翻卡查看关键理解；点击翻卡右上角「认证说明」热点；按 1 回试点选型，按 2 进入异议拆解站。',
    board: '板书：直接收益 = 同样人力 × 更多业务 × 更短周期。',
    transition: '拿到认证只是开始，回到团队还要回应三类角色的顾虑——下一站异议拆解站。',
  });
  return p;
}

// 第 28 页：异议拆解站（共创关 · 标签页 + 翻卡）
function buildExtObjectionPage(): Page {
  const p = page(
    'fp-ext-objection',
    '异议拆解站',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'slideRight', duration: 420, easing: 'easeInOutCubic' },
  );

  const kicker = t({
    id: 'fp-e28-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '28 · 共创关 · 异议拆解',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e28-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '异议拆解站：三类角色最担心什么？',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e28-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '点开标签看不同角色的真实顾虑，再翻卡看回应话术，把阻力变成支持。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e28-btn-next', '进入 90 天路线图', 'fp-ext-roadmap', false);

  const objectionTabs = tabs({
    id: 'fp-e28-tabs',
    name: '三类角色异议标签页',
    x: 120,
    y: 268,
    width: 1680,
    height: 360,
    layout: 'top',
    activeIndex: 0,
    items: [
      {
        id: 'fp-e28-tab-1',
        label: '老板',
        icon: 'briefcase',
        title: '老板：投入多久能回本？',
        body: '担心花了预算看不到回报。回应：先用一条高频流程试点，4 周上线，用「每月节省工时 × 人力成本」算清 ROI，再决定是否扩容。',
      },
      {
        id: 'fp-e28-tab-2',
        label: 'IT',
        icon: 'shield',
        title: 'IT：安全和集成谁负责？',
        body: '担心数据安全、权限与系统改造成本。回应：SSO、角色权限、字段脱敏与审计日志开箱即用；通过 Webhook / API 接入，不改动原有系统。',
      },
      {
        id: 'fp-e28-tab-3',
        label: '一线员工',
        icon: 'users',
        title: '员工：会不会增加我的负担？',
        body: '担心又多一套系统要学。回应：员工收到的是待办与提醒，不用学编排；规则由流程管理员可视化配置，一线只需在卡片上处理例外。',
      },
    ],
    style: {
      accent: TEAL,
      cardBg: '#FFFFFF',
      cardBorder: '#DCE6E3',
      tabBg: '#E8F0EE',
      activeTabColor: '#0F5F56',
      tabColor: MUTED_LIGHT,
      titleColor: INK,
      bodyColor: '#3B4D49',
      tabRadius: 12,
      cardRadius: 22,
      fontSize: 21,
      titleSize: 28,
      tabSize: 20,
    },
  });

  const flip1 = flip({
    id: 'fp-e28-flip1',
    name: '岗位替代异议翻卡',
    x: 120,
    y: 660,
    width: 820,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: '异议：自动化后我会被替代吗？', body: '「一线同事最常问的一句话」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: '回应：把时间还给判断', body: '重复流转交给系统，人的价值转向例外处理、客户沟通与规则优化。', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-e28-flip2',
    name: '数据安全异议翻卡',
    x: 980,
    y: 660,
    width: 820,
    height: 230,
    radius: 22,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻面',
    front: { title: '异议：数据放在云端安全吗？', body: '「IT 负责人最关心的底线」', background: '#FFFFFF', color: INK, accent: '#B98412' },
    back: { title: '回应：权限 + 审计双保险', body: 'SSO 单点登录、字段脱敏、角色最小权限，所有操作留痕可追溯。', background: TEAL, color: CREAM, accent: MINT },
  });
  const hotspotNode = hotspot({
    id: 'fp-e28-hs',
    name: '回应原则热点',
    x: 866,
    y: 674,
    width: 44,
    height: 44,
    label: '回应原则',
    tip: '回应异议三步：先认同顾虑（不是反驳）→ 再给证据（数据 / 安全清单）→ 最后给一个小范围试点的出口。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });
  const mnemonic = t({
    id: 'fp-e28-mnemonic',
    name: '异议回应口诀',
    x: 120,
    y: 912,
    width: 1320,
    height: 40,
    text: '口诀：先认同，再举证，最后给试点。',
    style: { fontSize: 20, fontWeight: 600, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const navHint = t({
    id: 'fp-e28-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回结业测验 · 2 进入 90 天路线图',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e28-foot', 28, '共创关 · 异议拆解：老板 / IT / 一线员工', false);
  const badge = extBadge('fp-e28-badge', 28, false);

  interact(btnNext, 'hoverEnter', [act.show('fp-e28-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e28-navhint', 'fade')]);
  interact(p, 'keyDown', [act.goto('fp-ext-quiz')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-ext-roadmap')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e28-navhint', 'fade')]);

  p.nodes.push(kicker, title, subtitle, btnNext, objectionTabs, flip1, flip2, hotspotNode, mnemonic, navHint, foot, badge);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(objectionTabs, 'riseIn', { startMode: 'delay', delay: 180 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 320 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(hotspotNode, 'zoomIn', { startMode: 'delay', delay: 460 });
  animate(mnemonic, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页是异议拆解站。推行自动化时，三类角色各有担心：老板担心投入多久能回本，回应是先用一条高频流程试点、4 周上线，用每月节省工时乘人力成本算清 ROI 再谈扩容；IT 担心安全、权限与系统改造成本，回应是 SSO、角色权限、字段脱敏与审计日志开箱即用，通过 Webhook / API 接入且不改原有系统；一线员工担心又多一套系统要学，回应是他们只需要处理待办与例外，规则由流程管理员可视化配置。下方两张翻卡补充两个最常被问到的问题：会不会被替代、数据放云端安全吗。请记住口诀：先认同，再举证，最后给试点。',
    goal: '预判上线阻力，掌握对老板、IT 与一线员工三类角色的回应话术与「先认同、再举证、给试点」原则。',
    points: [
      '老板关心回本：用 4 周试点 + 每月节省工时 × 人力成本讲 ROI。',
      'IT 关心安全与改造：SSO、权限、脱敏、审计开箱即用，Webhook / API 接入不改原系统。',
      '员工关心负担：只处理待办与例外，规则由管理员可视化配置。',
    ],
    question: '如果一线员工说「这又是上面加的新系统」，你会怎么用三句话回应？',
    answer: '参考答案：先认同他的感受 → 说明你只需要在待办里点确认、例外才需要处理 → 邀请他参加两周试点并提出修改意见。',
    operation: '点击上方三个标签切换老板、IT、一线员工的顾虑与回应；点击下方两张翻转卡查看常见异议的回应话术；点击两张翻卡之间的「回应原则」热点查看三步回应法；按 1 回结业测验，按 2 进入 90 天落地路线图。',
    board: '板书：回应异议三步 —— 先认同 → 再举证 → 给试点。',
    transition: '顾虑化解了，最后把这 90 天要做的事画成一张路线图带回去。',
  });
  return p;
}

// 第 29 页：90 天落地路线图（共创关 · 步骤条 + 翻卡 + 计划确认）
function buildExtRoadmapPage(): Page {
  const p = page(
    'fp-ext-roadmap',
    '90 天落地路线图',
    { type: 'gradient', color: LIGHT_BG, color2: '#E9F2EF', angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'fp-e29-kicker',
    name: '章节眉标',
    x: 120,
    y: 92,
    width: 640,
    height: 34,
    text: '29 · 共创关 · 落地路线',
    style: { fontFamily: MONO, fontSize: 24, fontWeight: 600, color: TEAL, lineHeight: 1.3, letterSpacing: 0.5 },
  });
  const title = t({
    id: 'fp-e29-title',
    name: '页面标题',
    x: 120,
    y: 130,
    width: 1320,
    height: 80,
    text: '带走你的 90 天自动化落地路线图',
    style: { fontSize: 52, fontWeight: 800, color: INK, lineHeight: 1.25 },
  });
  const subtitle = t({
    id: 'fp-e29-sub',
    name: '副标题',
    x: 120,
    y: 216,
    width: 1320,
    height: 40,
    text: '四步走完从选流程到复盘；点击步骤条切换阶段，翻卡看每个阶段的关键动作。',
    style: { fontSize: 24, color: MUTED_LIGHT, lineHeight: 1.4 },
  });
  const btnNext = extNextBtn('fp-e29-btn-next', '进入结尾页', 'fp-cta', false);

  const roadStepper = stepper({
    id: 'fp-e29-stepper',
    name: '90 天落地路线四步步骤条',
    x: 120,
    y: 272,
    width: 1680,
    height: 220,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'fp_road_step',
    steps: [
      { id: 'fp-e29-step-1', title: '第 1—2 周 · 选流程', desc: '选一条高频、跨系统、规则清晰且可度量的流程。', icon: 'target' },
      { id: 'fp-e29-step-2', title: '第 3—4 周 · 算收益', desc: '用 ROI 计算器算清每月节省工时与人力成本。', icon: 'chartLine' },
      { id: 'fp-e29-step-3', title: '第 5—8 周 · 做试点', desc: '选 1 个团队试运行，按运行日志修正规则。', icon: 'flask' },
      { id: 'fp-e29-step-4', title: '第 9—12 周 · 铺开与复盘', desc: '推广到更多团队，周度复盘并固化指标。', icon: 'rocket' },
    ],
    style: {
      accent: TEAL,
      doneColor: '#1F9D6B',
      lineColor: '#D5E1DD',
      titleColor: INK,
      descColor: MUTED_LIGHT,
      cardBg: '#FFFFFF',
      borderColor: '#DCE6E3',
      titleSize: 20,
      descSize: 15,
      radius: 16,
    },
  });
  const roadHotspot = hotspot({
    id: 'fp-e29-hs',
    name: '路线提示热点',
    x: 1744,
    y: 292,
    width: 44,
    height: 44,
    label: '路线提示',
    tip: '90 天路线按「选流程 → 算收益 → 做试点 → 铺开复盘」推进；每个阶段结束都有可检查的产出物：流程清单、ROI 估算表、试运行日志与复盘指标。',
    color: MARIGOLD,
    labelColor: INK,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 300,
  });

  const flip1 = flip({
    id: 'fp-e29-flip1',
    name: '工具一：流程评分表翻卡',
    x: 120,
    y: 520,
    width: 536,
    height: 220,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: '工具 1 · 流程评分表', body: '「怎么选第一条流程？」', background: '#FFFFFF', color: INK, accent: TEAL },
    back: { title: 'A · 三个维度打分', body: '频次 × 跨系统数 × 规则清晰度，得分最高者先做。', background: INK, color: CREAM, accent: MINT },
  });
  const flip2 = flip({
    id: 'fp-e29-flip2',
    name: '工具二：ROI 计算器翻卡',
    x: 692,
    y: 520,
    width: 536,
    height: 220,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: '工具 2 · ROI 计算器', body: '「怎么向老板汇报收益？」', background: '#FFFFFF', color: INK, accent: '#B98412' },
    back: { title: 'A · 工时 × 单价', body: '每月节省工时 × 人力成本 = 可量化的年收益。', background: MARIGOLD, color: INK, accent: INK },
  });
  const flip3 = flip({
    id: 'fp-e29-flip3',
    name: '工具三：上线体检清单翻卡',
    x: 1264,
    y: 520,
    width: 536,
    height: 220,
    radius: 22,
    titleSize: 23,
    bodySize: 16,
    hint: '点击翻面',
    front: { title: '工具 3 · 上线体检清单', body: '「上线前怎么确认准备好了？」', background: '#FFFFFF', color: INK, accent: '#D95B3A' },
    back: { title: 'A · 五项体检', body: '清单、权限、试运行、告警、指标，一项都不能少。', background: CORAL, color: INK, accent: INK },
  });

  const planBtn = btn({
    id: 'fp-e29-btn-plan',
    name: '加入我的 90 天计划按钮',
    x: 120,
    y: 796,
    width: 420,
    height: 66,
    label: '加入我的 90 天计划',
    icon: 'check',
    iconPosition: 'left',
    hoverEffect: 'glow',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 16, paddingX: 20 },
  });
  const chipText = t({
    id: 'fp-e29-chip',
    name: '计划确认条',
    x: 560,
    y: 796,
    width: 640,
    height: 66,
    visible: false,
    text: '已生成：先选流程 → 算清收益 → 8 周试点 → 复盘铺开',
    background: { type: 'solid', color: '#12343A' },
    radius: 18,
    style: { fontSize: 21, fontWeight: 700, color: MINT, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const goBtn = btn({
    id: 'fp-e29-btn-go',
    name: '进入结尾页按钮',
    x: 1220,
    y: 796,
    width: 320,
    height: 66,
    label: '进入结尾：立即开始',
    icon: 'rocket',
    iconPosition: 'left',
    hoverEffect: 'lift',
    style: { background: TEAL, hoverBackground: '#17524B', textColor: CREAM, fontSize: 22, fontWeight: 700, radius: 16, paddingX: 20 },
  });
  interact(goBtn, 'click', [act.goto('fp-cta')]);
  extPress(goBtn);
  const mnemonic = t({
    id: 'fp-e29-mnemonic',
    name: '路线口诀',
    x: 120,
    y: 896,
    width: 1400,
    height: 40,
    text: '一页口诀：选得准、算得清、小步试、快复盘。',
    style: { fontSize: 22, fontWeight: 700, color: TEAL, lineHeight: 1.4, valign: 'middle' },
  });
  const spark = effect({
    id: 'fp-e29-spark',
    name: '计划生成星光',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [MINT, MARIGOLD, CREAM],
    count: 26,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });
  const navHint = t({
    id: 'fp-e29-navhint',
    name: '快捷键提示',
    x: 1450,
    y: 196,
    width: 350,
    height: 28,
    visible: false,
    text: '快捷键：1 回异议拆解站 · 2 进入结尾页',
    style: { fontSize: 16, color: '#6B7F7B', align: 'right', lineHeight: 1.3 },
  });
  const foot = extFoot('fp-e29-foot', 29, '共创关 · 90 天落地路线：选流程 → 算收益 → 做试点 → 铺开复盘', false);
  const badge = extBadge('fp-e29-badge', 29, false);

  interact(planBtn, 'click', [
    act.hide('fp-e29-chip', 'fade'),
    act.wait(80),
    act.show('fp-e29-chip', 'pop'),
    act.show('fp-e29-spark', 'none'),
    act.audio('fp-asset-chime'),
  ]);
  extPress(planBtn);
  interact(btnNext, 'hoverEnter', [act.show('fp-e29-navhint', 'fade')]);
  interact(btnNext, 'hoverLeave', [act.hide('fp-e29-navhint', 'fade')]);
  interact(p, 'pageEnter', [act.setVar('fp_road_step', '0')]);
  interact(p, 'keyDown', [act.goto('fp-ext-objection')], { key: '1' });
  interact(p, 'keyDown', [act.goto('fp-cta')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('fp-e29-navhint', 'fade')]);

  p.nodes.push(
    spark,
    kicker,
    title,
    subtitle,
    btnNext,
    roadStepper,
    roadHotspot,
    flip1,
    flip2,
    flip3,
    planBtn,
    chipText,
    goBtn,
    mnemonic,
    navHint,
    foot,
    badge,
  );

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 80 });
  animate(btnNext, 'slideInRight', { startMode: 'delay', delay: 120 });
  animate(roadStepper, 'slideInLeft', { startMode: 'delay', delay: 180 });
  animate(roadHotspot, 'zoomIn', { startMode: 'delay', delay: 260 });
  animate(flip1, 'zoomIn', { startMode: 'delay', delay: 300 });
  animate(flip2, 'zoomIn', { startMode: 'delay', delay: 360 });
  animate(flip3, 'zoomIn', { startMode: 'delay', delay: 420 });
  animate(planBtn, 'riseIn', { startMode: 'delay', delay: 480 });
  animate(goBtn, 'riseIn', { startMode: 'delay', delay: 540 });
  animate(mnemonic, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(foot, 'fadeIn', { startMode: 'delay', delay: 800 });
  animate(badge, 'fadeIn', { startMode: 'delay', delay: 840 });

  richNotes(p, {
    minutes: 2,
    script:
      '这一页把 90 天落地路线图带回去。四个阶段：第 1—2 周选流程，选一条高频、跨系统、规则清晰且可度量的流程，用「流程评分表」打分；第 3—4 周算收益，用 ROI 计算器算清每月节省工时与人力成本；第 5—8 周做试点，选 1 个团队试运行，按运行日志修正规则；第 9—12 周铺开与复盘，推广到更多团队并固化指标。点击步骤条可逐阶段高亮讲解，下方三张翻卡是今天带走的三件工具：流程评分表、ROI 计算器、上线体检清单。最后请每个人点击「加入我的 90 天计划」，生成自己的执行路线，再点「进入结尾：立即开始」进入最后一页。记住口诀：选得准、算得清、小步试、快复盘。',
    goal: '把 90 天落地路线与三件工具收束成可带走的行动计划，并自然过渡到结尾行动号召页。',
    points: [
      '90 天四阶段：第 1—2 周选流程、第 3—4 周算收益、第 5—8 周做试点、第 9—12 周铺开与复盘。',
      '带走的三件工具：流程评分表、ROI 计算器、上线体检清单。',
      '落地口诀：选得准、算得清、小步试、快复盘。',
    ],
    question: '回到团队后的第一周，你会先做哪一件事：找老板汇报，还是先找一位同事确认流程清单？',
    answer: '参考答案：先找流程负责人与一位一线使用者对齐流程清单，拿到真实数据；带着数据与 ROI 再去向老板汇报，说服力更强。',
    operation: '点击上方步骤条任意阶段查看该阶段说明；点击下方三张翻转卡查看三件工具的用法；点「加入我的 90 天计划」生成确认条并播放星光与提示音；点「进入结尾：立即开始」或右上角按钮进入第 30 页结尾行动号召；按 1 回异议拆解站，按 2 进入结尾页。',
    board: '板书：90 天 = 选流程（2 周）+ 算收益（2 周）+ 做试点（4 周）+ 铺开复盘（4 周）。',
    transition: '路线图已经在你手里——最后，把重复工作交给 FlowPilot。',
  });
  return p;
}

/** 创建 FlowPilot 产品功能演示模板项目 */
export function createFlowPilotTemplate(): Project {
  const project = makeProject({
    name: 'FlowPilot 产品功能演示',
    description:
      '虚构 SaaS 产品 FlowPilot（团队流程自动化协作平台）的 30 页发布会演示（约 69 分钟）：深色控制台与电光薄荷视觉，前 10 页覆盖痛点对比、产品界面模拟、三步核心流程、量化成效、客户之声与客户案例、按规模计价的方案页、四周实施与安全集成路线、现场互动与常见问答；新增 19 页分为试炼关（敲地鼠算术、入职流程排序、限时排障、ROI 计算器、功能寻宝）、应用关（团队规模选型、客户案例连线、现场投票、行业切口、电商大促处置、自动化率计算）与共创关（上线体检清单、试点选型、结业认证、异议拆解、90 天落地路线图），最后以行动号召页收尾；内嵌原创 SVG 看板与流程图示及 WAV 提示音。',
    templateId: 'flowpilot',
    pages: [
      buildCoverPage(),
      buildProblemPage(),
      buildProductPage(),
      buildFlowPage(),
      buildMetricsPage(),
      buildVoicesPage(),
      buildCasesPage(),
      buildPricingPage(),
      buildSecurityPage(),
      buildFaqPage(),
      buildExtLabPage(),
      buildExtWhackPage(),
      buildExtSortPage(),
      buildExtDiagPage(),
      buildExtRoiPage(),
      buildExtHuntPage(),
      buildExtIndustryPage(),
      buildExtTeamPage(),
      buildExtMatchPage(),
      buildExtVotePage(),
      buildExtCutsPage(),
      buildExtEcomPage(),
      buildExtFormulaPage(),
      buildExtWorkshopPage(),
      buildExtCheckPage(),
      buildExtPickPage(),
      buildExtQuizPage(),
      buildExtObjectionPage(),
      buildExtRoadmapPage(),
      buildCtaPage(),
    ],
    variables: vars(
      ['fp_trial_clicked', 'no'],
      ['fp_cases_match', '0'],
      ['fp_team_size', '20'],
      ['fp_task_volume', '1200'],
      ['fp_plan', '团队版 · Team'],
      ['fp_pricing_quiz', '0'],
      ['fp_sec_step', '0'],
      ['fp_sec_blank', '0'],
      ['fp_sec_match', '0'],
      ['fp_faq_order', ''],
      ['fp_faq_quiz', ''],
      ['fp_faq_tip_on', 'false'],
      ['fp_audio_count', '0'],
      ['fp_wm_hits', '0'],
      ['fp_roi_flows', '12'],
      ['fp_roi_min', '20'],
      ['fp_roi_rate', '70'],
      ['fp_ht_found', '0'],
      ['fp_adv_team', ''],
      ['fp_vote_a', '0'],
      ['fp_vote_b', '0'],
      ['fp_vote_c', '0'],
      ['fp_vote_d', '0'],
      ['fp_ecom_step', '0'],
      ['fp_check_done', '0'],
      ['fp_pick_process', ''],
      ['fp_road_step', '0'],
      ['fp_ext_sort', ''],
      ['fp_ext_diag', ''],
      ['fp_ext_match', ''],
      ['fp_ext_formula', ''],
      ['fp_ext_quiz', ''],
      ['fp_ext_ecom', ''],
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：FlowPilot 上线评审·流程指挥官玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    findPages: ['fp-ext-diag', 'fp-ext-hunt'],
    badges: [
      badge('badge-fp-commander', '流程指挥官', '连续 2 题首次作答正确', 'play', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-fp-diag', '诊断达人', '2 题以上首答正确率 80%', 'search', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 2 }),
      badge('badge-fp-data', '数据侦探', '2 题无提示全对', 'chartLine', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-fp-proof', '证据专家', '累计表现分达到 300', 'file', { kind: 'scoreAtLeast', points: 300 }),
      badge('badge-fp-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-fp-reviewer', '上线评审官', '经验等级达到 Lv.2', 'flag', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-fp-release', '上线令', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-fp-1', '痛点诊断', 'fp-problem'),
      pathNode('lp-fp-2', '产品体验', 'fp-product'),
      pathNode('lp-fp-3', '核心流程', 'fp-flow'),
      pathNode('lp-fp-4', '数据成效', 'fp-metrics'),
      pathNode('lp-fp-5', '客户案例', 'fp-cases'),
      pathNode('lp-fp-6', '安全上线', 'fp-security'),
      pathNode('lp-fp-7', '签发上线', 'fp-faq'),
    ],
    chapters: {
      'fp-problem': { index: '01', total: '08', title: '诊断关', subtitle: '找回团队被流程吞掉的时间' },
      'fp-product': { index: '02', total: '08', title: '体验关', subtitle: '工作台与三步自动化机制' },
      'fp-metrics': { index: '03', total: '08', title: '实证关', subtitle: '用数据证明流程收益' },
      'fp-pricing': { index: '04', total: '08', title: '决策关', subtitle: '选对套餐，准备上线' },
      'fp-faq': { index: '05', total: '08', title: '签发关', subtitle: '审核安全集成并签发上线令' },
      'fp-ext-lab': { index: '06', total: '08', title: '试炼关', subtitle: '五个小游戏，练熟自动化思维' },
      'fp-ext-industry': { index: '07', total: '08', title: '应用关', subtitle: '各行各业，把自动化用在刀刃上' },
      'fp-ext-workshop': { index: '08', total: '08', title: '共创关', subtitle: '体检、选型、结业，签下落地计划' },
    },
    transitions: {
      'fp-product': 'zoom',
      'fp-flow': 'push',
      'fp-metrics': 'slideUp',
      'fp-voices': 'slideRight',
      'fp-cases': 'circle',
      'fp-security': 'cube',
      'fp-ext-whack': 'slideLeft',
      'fp-ext-sort': 'slideUp',
      'fp-ext-diag': 'flip',
      'fp-ext-roi': 'slideRight',
      'fp-ext-hunt': 'zoom',
      'fp-ext-team': 'push',
      'fp-ext-match': 'circle',
      'fp-ext-vote': 'slideDown',
      'fp-ext-cuts': 'cube',
      'fp-ext-ecom': 'blinds',
      'fp-ext-formula': 'wipe',
      'fp-ext-check': 'slideLeft',
      'fp-ext-pick': 'slideUp',
      'fp-ext-quiz': 'flip',
      'fp-ext-objection': 'slideRight',
      'fp-ext-roadmap': 'zoom',
    },
    goalCard: {
      title: '目标：签发 FlowPilot 上线令',
      points: ['讲清 4.5 小时耗在哪', '用数据证明流程收益', '闯过试炼与应用两关，签下 90 天落地计划'],
      minutes: 69,
      rewardPreview: '流程指挥官徽章',
    },
    hook: { text: '200 人的公司，4.5 小时耗在哪些流程？', x: 1240, y: 800, width: 560, height: 64 },
  });
  return project;
}

