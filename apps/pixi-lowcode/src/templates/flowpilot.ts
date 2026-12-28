/**
 * 内置模板：FlowPilot 产品功能演示。
 * 虚构 SaaS 产品「FlowPilot · 团队流程自动化协作平台」的发布演示模板，
 * 深色控制台 + 电光薄荷视觉，共 11 页：封面、痛点、产品界面、核心流程、数据成效、
 * 客户之声、客户案例、方案与价格、安全集成与上手路线、演示流程与常见问答、行动号召。
 */

import { CHART_PALETTE_DARK } from '@/shared/palette';
import type { Asset, GroupNode, Page, ProgressNode, Project, SceneNode, TextNode } from '@/shared/types';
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
    '封面',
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
    x: 1436,
    y: 154,
    width: 364,
    height: 34,
    text: '共 11 页 · 产品发布会全流程演示',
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
      '开场先抛定位：FlowPilot 是一个团队流程自动化协作平台，主张是「让每一条业务流程自动向前」。右侧卡片用三步链路预告产品逻辑——触发、编排、交付。提示听众后续会看到真实界面模拟、三步流程拆解和上线 6 个月的量化成效；本次发布演示共 11 页，在痛点对比与数据成效之后，还会依次看到客户案例、方案与价格、安全集成与上手路线，以及演示流程与常见问答；底部按钮可随时跳到痛点页或直接看数据，按数字键 1、2 也能快速跳页。',
    goal: '用一句话建立产品定位与整场演示的路线图，让听众清楚接下来 11 页的内容结构。',
    points: [
      'FlowPilot 的定位是团队流程自动化协作平台，核心主张是「让每一条业务流程自动向前」。',
      '右侧三步链路：01 触发事件（表单 / 邮件 / Webhook）→ 02 智能编排（条件分支 / 并行审批）→ 03 自动交付（回写 CRM / 生成报表）。',
      '整场演示共 11 页，后半程补充客户案例、按规模计费方案、安全与集成路线、上手流程与常见问答。',
    ],
    question: '如果一个流程要经过 3 个系统和 4 位审批人，你们团队每天要手工搬运多少次数据？',
    answer: '让听众随口报一个数字即可，顺势指出：这些节点之间的交接，正是 FlowPilot 要接管的重复流转。',
    operation: '点击「观看功能演示」进入痛点与方案页，或点击「数据成效」直接跳到第 5 页；鼠标悬停按钮会出现快捷键提示，双击按钮可听到提示音；按 1 / 2 键也能快速跳页。',
    transition: '我们先把镜头拉回到日常工作：看看流程在人工流转时究竟卡在哪几步。',
  });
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
    text: 'P.02 / 11 · FlowPilot 产品功能演示 · 4.5 小时 → 18 分钟为 6 个团队平均值（示例数据）',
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
    text: 'P.03 / 11 · FlowPilot 产品功能演示 · 界面为演示模拟，指标为示例数据',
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
    text: 'P.04 / 11 · FlowPilot 产品功能演示 · 触发 → 编排 → 交付 三步闭环',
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
    text: 'P.05 / 11 · FlowPilot 产品功能演示 · 数据来源：客户 6 个月使用统计（示例数据）',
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
    text: 'P.06 / 11 · FlowPilot 产品功能演示 · 客户之声：制造 / 零售 / 互联网',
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
    correctText: '配对全部正确！四个场景都已对上成效。',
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
    text: 'P.07 / 11 · FlowPilot 产品功能演示 · 案例指标为演示示例，已获授权展示',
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
      '这一页把镜头拉到三个团队的真实 90 天。三张翻转卡正面是团队原话，背面是量化成果：华东精密制造交付周期缩短 68%，星野零售补货效率提升 3.4 倍，云帆科技客户入驻时长降到 18 分钟。右侧是我截取的客户成功看板示意图，四个指标数字把交付、补货、入驻串成一条线。讲完卡片，请听众完成左下角的连线配对——把采购审批、补货汇总、客户入驻、月度报表四个业务场景，和对应的落地成效连起来；配对全部正确才算通过。',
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
    text: 'P.08 / 11 · FlowPilot 产品功能演示 · 套餐与价格为演示示例，实际以合同为准',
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
    correctText: '配对全部正确！集成与安全的价值都对应上了。',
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
    text: 'P.09 / 11 · FlowPilot 产品功能演示 · 接入代码与实施周期为演示示例，实际以项目评估为准',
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
    name: '进入结尾页',
    x: 1520,
    y: 124,
    width: 280,
    height: 64,
    label: '进入结尾页',
    icon: 'arrowRight',
    iconPosition: 'right',
    hoverEffect: 'lift',
    style: { background: INK, hoverBackground: '#17383C', textColor: LIGHT_BG, fontSize: 22, fontWeight: 700, radius: 14, paddingX: 24 },
  });
  interact(btnNext, 'click', [act.goto('fp-cta')]);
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

  // 左下控制条：提示音 / 提示开关 / 重置 / 返回封面 / 进入结尾页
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
    name: '继续到结尾行动号召',
    x: 790,
    y: 22,
    width: 328,
    height: 54,
    label: '继续：结尾行动号召',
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
    act.goto('fp-cta'),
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
    text: 'P.10 / 11 · FlowPilot 产品功能演示 · 现场互动：排序 / 测验 / 翻卡答疑',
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
  interact(p, 'keyDown', [act.goto('fp-cta')], { key: '2' });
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
      '这一页是现场互动与答疑。左侧拖拽排序：请把 FlowPilot 的 5 步上手路线排成正确顺序——创建租户并邀请成员、连接第一个触发源、拖拽编排条件分支与审批人、用测试数据试运行并检查日志、发布流程并开启监控提醒。中间随堂测验问「上线前最应该先做哪一步」，正确答案是用测试数据试运行并检查日志；答对后进入结尾页时会触发通关提示音。右侧三张 Q&A 翻转卡回答最常见的三个问题：数据安全、是否需要开发、多久能上线，点击翻面即可看到答案。底部控制条提供提示音、提示开关、重置本页、返回封面与进入结尾页五个按钮。',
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
    transition: '最后，我们把整场演示收个尾：把重复工作交给 FlowPilot。',
  });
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
    text: 'P.11 / 11 · 共 11 页',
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
    goal: '把前面 10 页的内容收束成一句行动号召，并给出下一步可立即执行的三个动作。',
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
  return p;
}

/** 创建 FlowPilot 产品功能演示模板项目 */
export function createFlowPilotTemplate(): Project {
  const project = makeProject({
    name: 'FlowPilot 产品功能演示',
    description:
      '虚构 SaaS 产品 FlowPilot（团队流程自动化协作平台）的 11 页发布会演示：深色控制台与电光薄荷视觉，覆盖痛点对比、产品界面模拟、三步核心流程、量化成效、客户之声与客户案例，并加入按规模计价的方案页、四周实施与安全集成路线、现场互动与常见问答；内嵌原创 SVG 看板与流程图示及 WAV 提示音。',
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
    ),
    assets: buildAssets(),
  });

  // 游戏化后处理：FlowPilot 上线评审·流程指挥官玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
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
      'fp-problem': { index: '01', total: '05', title: '诊断关', subtitle: '找回团队被流程吞掉的时间' },
      'fp-product': { index: '02', total: '05', title: '体验关', subtitle: '工作台与三步自动化机制' },
      'fp-metrics': { index: '03', total: '05', title: '实证关', subtitle: '用数据证明流程收益' },
      'fp-pricing': { index: '04', total: '05', title: '决策关', subtitle: '选对套餐，准备上线' },
      'fp-faq': { index: '05', total: '05', title: '签发关', subtitle: '审核安全集成并签发上线令' },
    },
    transitions: {
      'fp-product': 'zoom',
      'fp-flow': 'push',
      'fp-metrics': 'slideUp',
      'fp-voices': 'slideRight',
      'fp-cases': 'circle',
      'fp-security': 'cube',
    },
    goalCard: {
      title: '目标：签发 FlowPilot 上线令',
      points: ['讲清 4.5 小时耗在哪', '用数据证明流程收益', '选对套餐并完成安全接入'],
      minutes: 30,
      rewardPreview: '流程指挥官徽章',
    },
    hook: { text: '200 人的公司，4.5 小时耗在哪些流程？', x: 1240, y: 800, width: 560, height: 64 },
  });
  return project;
}

