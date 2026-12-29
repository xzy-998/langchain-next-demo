/**
 * 内置模板：2026 新茶饮消费趋势调研
 * 视觉语言：明黄波普信息图 —— 明黄 #FFD84D、墨绿 #0F3D3E、珊瑚橙 #FF7A59、奶白 #FFF8E7，
 * 波点、贴纸徽章、大色块几何拼贴，奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出。
 * 页面结构（30 页）：封面 → 调研背景与方法 → 市场规模 → 价格带与品类 →
 * 人群画像（按钮切换 + 动态文本）→ 消费动机与场景 → 消费场景与价格带 →
 * 竞争格局（雷达图 / 连线配对 / 机会弹层）→ 品牌机会与人群洞察（滑块 / 步骤条 / 排序 / 投票）→
 * 趋势与建议 → 实战闯关工坊（打地鼠算术 / 现场投票计票 / 价格带滑块 / 场景排序 / 画像偏好配对 /
 * 读图快问快答 / 限时调研闯关）→ 数据课堂（定位象限热点 / 代码算账 / 电商 GMV 漏斗 /
 * 图表陷阱 / 一页纸汇报）→ 落地路演（跨行业地图 / 选址模拟 / 综合复盘 / 一页纸路演）→
 * 调研方法与口径问答（口径表 / 配对 / 限时问答 / Q&A 翻转，收尾页）。
 * 内嵌 2 张原创 SVG 插画（茶饮杯与风味轮、消费场景与门店）与 2 段 WAV 提示音，
 * 每页均配备页面级交互（pageEnter / keyDown / backgroundClick）与演讲者备注。
 * 所有调研数据均为示例数据，仅用于教学展示与模板演示。
 */

import type {
  Action,
  ButtonNode,
  ChartOptions,
  GroupNode,
  Page,
  Project,
  SceneNode,
  ShapeNode,
  TextNode,
} from '@/shared/types';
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

// ---------------- 配色与通用样式 ----------------
const YELLOW = '#FFD84D';
const YELLOW_LIGHT = '#FFE88C';
const YELLOW_PALE = '#FFF3C4';
const GREEN = '#0F3D3E';
const GREEN_DEEP = '#0A2E2F';
const GREEN_CARD = '#0B3233';
const TEAL = '#1F7A70';
const CORAL = '#FF7A59';
const CORAL_DEEP = '#D9532E';
const CREAM = '#FFF8E7';
const PAPER = '#FFFDF6';
const INK = '#12302F';
const MUTED_LIGHT = '#5E6B56';
const MUTED_DARK = '#A9C7BC';
const BORDER = '#E4D8B2';

const SHADOW_CARD = {
  enabled: true,
  color: GREEN,
  blur: 26,
  offsetX: 0,
  offsetY: 10,
  opacity: 0.14,
};
const SHADOW_SOFT = {
  enabled: true,
  color: GREEN,
  blur: 18,
  offsetX: 0,
  offsetY: 8,
  opacity: 0.1,
};

// 浅色页面图表统一配置，各页只覆盖少量字段
const lightChartBase: Partial<ChartOptions> = {
  palette: [GREEN, CORAL, '#D99A00', '#2A9D8F', YELLOW],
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
  fontSize: 18,
  titleSize: 26,
  titleColor: GREEN,
  textColor: '#3F4F45',
  axisColor: '#C9BC93',
  gridColor: '#E7DDB8',
  barRadius: 10,
  donutInner: 0.6,
  background: PAPER,
  radius: 28,
  padding: 26,
  legendPosition: 'bottom',
};

// 深色页面图表统一配置
const darkChartBase: Partial<ChartOptions> = {
  palette: [YELLOW, CORAL, '#5FD3C4', '#FFE88C'],
  showLegend: true,
  showValues: true,
  showGrid: true,
  showAxis: true,
  yMin: 0,
  yMax: null,
  smooth: true,
  radarShape: 'polygon',
  pointRadius: 5,
  valuePrefix: '',
  valueSuffix: '',
  fontSize: 16,
  titleSize: 24,
  titleColor: CREAM,
  textColor: '#CFE3D8',
  axisColor: '#3E6A65',
  gridColor: '#24524F',
  barRadius: 8,
  donutInner: 0.6,
  background: GREEN_CARD,
  radius: 24,
  padding: 24,
  legendPosition: 'bottom',
};

// ---------------- 内嵌原创插画与提示音素材 ----------------

/** 原创 SVG 插画一：茶饮杯与六维风味轮（横版 800×480，含中文标注） */
const TEA_CUP_WHEEL_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480">
  <defs>
    <linearGradient id="teaCwBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF8E7"/>
      <stop offset="1" stop-color="#FFEAB6"/>
    </linearGradient>
    <linearGradient id="teaCwCup" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFDF6"/>
      <stop offset="1" stop-color="#FFE9C2"/>
    </linearGradient>
    <linearGradient id="teaCwMilk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F7C97A"/>
      <stop offset="1" stop-color="#E7A84E"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="800" height="480" rx="36" fill="url(#teaCwBg)"/>
  <rect x="8" y="8" width="784" height="464" rx="30" fill="none" stroke="#0F3D3E" stroke-width="3" opacity="0.25"/>
  <circle cx="356" cy="436" r="16" fill="#FF7A59" opacity="0.35"/>
  <circle cx="46" cy="366" r="13" fill="#0F3D3E" opacity="0.16"/>
  <circle cx="762" cy="58" r="19" fill="#FFD84D" opacity="0.9"/>
  <circle cx="744" cy="90" r="10" fill="#0F3D3E" opacity="0.18"/>
  <text x="40" y="52" font-size="27" font-weight="900" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">茶饮杯与风味轮</text>
  <text x="40" y="78" font-size="15" font-weight="600" fill="#5E6B56" font-family="'Microsoft YaHei','PingFang SC',sans-serif">原创插画 · 从一杯茶拆解风味偏好</text>
  <circle cx="190" cy="262" r="142" fill="#FF7A59"/>
  <circle cx="190" cy="262" r="142" fill="none" stroke="#0F3D3E" stroke-width="6"/>
  <circle cx="190" cy="262" r="112" fill="none" stroke="#FFF8E7" stroke-width="3" opacity="0.5"/>
  <g transform="rotate(16 306 140)">
    <rect x="292" y="42" width="28" height="196" rx="14" fill="#FFD84D" stroke="#0F3D3E" stroke-width="7"/>
  </g>
  <rect x="148" y="128" width="112" height="34" rx="17" fill="#FF7A59" stroke="#0F3D3E" stroke-width="6"/>
  <rect x="104" y="158" width="200" height="46" rx="23" fill="#0F3D3E"/>
  <path d="M118 204 L290 204 L272 416 Q268 436 248 436 L160 436 Q140 436 136 416 Z" fill="url(#teaCwCup)" stroke="#0F3D3E" stroke-width="8" stroke-linejoin="round"/>
  <path d="M132 262 L276 262 L264 404 Q261 420 245 420 L163 420 Q147 420 144 404 Z" fill="url(#teaCwMilk)"/>
  <ellipse cx="204" cy="262" rx="72" ry="17" fill="#FFF4D6"/>
  <circle cx="166" cy="392" r="17" fill="#3D2A1D"/>
  <circle cx="204" cy="404" r="17" fill="#3D2A1D"/>
  <circle cx="242" cy="390" r="17" fill="#3D2A1D"/>
  <circle cx="186" cy="366" r="15" fill="#3D2A1D"/>
  <circle cx="226" cy="362" r="15" fill="#3D2A1D"/>
  <circle cx="172" cy="386" r="5" fill="#FFF4D6"/>
  <circle cx="210" cy="398" r="5" fill="#FFF4D6"/>
  <circle cx="248" cy="384" r="5" fill="#FFF4D6"/>
  <rect x="146" y="300" width="122" height="46" rx="16" fill="#FFD84D" stroke="#0F3D3E" stroke-width="4"/>
  <text x="207" y="332" text-anchor="middle" font-size="21" font-weight="900" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">续命水</text>
  <path d="M62 190 l10 22 24 3 -18 16 5 24 -21 -12 -21 12 5 -24 -18 -16 24 -3 Z" fill="#FFF8E7" stroke="#0F3D3E" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="312" cy="318" r="15" fill="#FFF8E7" opacity="0.9"/>
  <circle cx="330" cy="250" r="9" fill="#FFD84D"/>
  <g font-family="'Microsoft YaHei','PingFang SC',sans-serif" text-anchor="middle">
    <path d="M570 132 A130 130 0 0 1 682.6 197 L623.7 231 A62 62 0 0 0 570 200 Z" fill="#FFD84D" stroke="#FFFDF6" stroke-width="4"/>
    <path d="M682.6 197 A130 130 0 0 1 682.6 327 L623.7 293 A62 62 0 0 0 623.7 231 Z" fill="#FF7A59" stroke="#FFFDF6" stroke-width="4"/>
    <path d="M682.6 327 A130 130 0 0 1 570 392 L570 324 A62 62 0 0 0 623.7 293 Z" fill="#1F7A70" stroke="#FFFDF6" stroke-width="4"/>
    <path d="M570 392 A130 130 0 0 1 457.4 327 L516.3 293 A62 62 0 0 0 570 324 Z" fill="#2A9D8F" stroke="#FFFDF6" stroke-width="4"/>
    <path d="M457.4 327 A130 130 0 0 1 457.4 197 L516.3 231 A62 62 0 0 0 516.3 293 Z" fill="#0F3D3E" stroke="#FFFDF6" stroke-width="4"/>
    <path d="M457.4 197 A130 130 0 0 1 570 132 L570 200 A62 62 0 0 0 516.3 231 Z" fill="#D99A00" stroke="#FFFDF6" stroke-width="4"/>
    <circle cx="570" cy="262" r="50" fill="#FFFDF6" stroke="#0F3D3E" stroke-width="5"/>
    <text x="570" y="258" font-size="20" font-weight="900" fill="#0F3D3E">风味轮</text>
    <text x="570" y="282" font-size="14" font-weight="700" fill="#5E6B56">6 个维度</text>
    <text x="621" y="180" font-size="18" font-weight="800" fill="#0F3D3E">果香</text>
    <text x="672" y="268" font-size="18" font-weight="800" fill="#FFFDF6">茶香</text>
    <text x="621" y="356" font-size="18" font-weight="800" fill="#FFFDF6">奶香</text>
    <text x="519" y="356" font-size="18" font-weight="800" fill="#FFFDF6">花香</text>
    <text x="468" y="268" font-size="18" font-weight="800" fill="#FFD84D">清爽</text>
    <text x="519" y="180" font-size="18" font-weight="800" fill="#FFFDF6">甜度</text>
  </g>
  <rect x="384" y="420" width="384" height="38" rx="19" fill="#FFFDF6" stroke="#E4D8B2" stroke-width="2"/>
  <text x="576" y="445" text-anchor="middle" font-size="14" font-weight="600" fill="#40523F" font-family="'Microsoft YaHei','PingFang SC',sans-serif">从甜度到茶香，拆解一杯茶的风味偏好（示意）</text>
</svg>
`;

/** 原创 SVG 插画二：消费场景与门店（竖版 720×624，含中文标注） */
const TEA_STORE_SCENE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 624" width="720" height="624">
  <defs>
    <linearGradient id="teaSsBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF8E7"/>
      <stop offset="1" stop-color="#FFE8B5"/>
    </linearGradient>
    <linearGradient id="teaSsGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#DFF4F0"/>
      <stop offset="1" stop-color="#9FD8CE"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="624" rx="32" fill="url(#teaSsBg)"/>
  <rect x="8" y="8" width="704" height="608" rx="26" fill="none" stroke="#0F3D3E" stroke-width="3" opacity="0.25"/>
  <text x="32" y="50" font-size="25" font-weight="900" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">消费场景与门店</text>
  <text x="32" y="76" font-size="14" font-weight="600" fill="#5E6B56" font-family="'Microsoft YaHei','PingFang SC',sans-serif">原创插画 · 校园、写字楼、商圈与即时到家</text>
  <circle cx="648" cy="110" r="34" fill="#FFD84D" opacity="0.85"/>
  <ellipse cx="566" cy="128" rx="42" ry="18" fill="#FFFDF6" opacity="0.9"/>
  <ellipse cx="608" cy="118" rx="30" ry="15" fill="#FFFDF6" opacity="0.9"/>
  <rect x="24" y="486" width="672" height="30" rx="15" fill="#0F3D3E" opacity="0.12"/>
  <line x1="24" y1="486" x2="696" y2="486" stroke="#0F3D3E" stroke-width="4" opacity="0.35"/>
  <rect x="38" y="176" width="304" height="310" rx="18" fill="#FFFDF6" stroke="#0F3D3E" stroke-width="7"/>
  <path d="M30 176 L350 176 L370 238 L10 238 Z" fill="#FF7A59" stroke="#0F3D3E" stroke-width="7" stroke-linejoin="round"/>
  <path d="M30 176 L110 176 L118 238 L10 238 Z" fill="#FFD84D" opacity="0.95"/>
  <path d="M190 176 L270 176 L282 238 L172 238 Z" fill="#FFD84D" opacity="0.95"/>
  <rect x="96" y="120" width="188" height="56" rx="16" fill="#0F3D3E"/>
  <text x="190" y="157" text-anchor="middle" font-size="25" font-weight="900" fill="#FFD84D" font-family="'Microsoft YaHei','PingFang SC',sans-serif">一杯茶 · 门店</text>
  <rect x="66" y="268" width="140" height="128" rx="14" fill="url(#teaSsGlass)" stroke="#0F3D3E" stroke-width="6"/>
  <rect x="96" y="326" width="34" height="50" rx="10" fill="#FFF8E7" stroke="#0F3D3E" stroke-width="4"/>
  <rect x="100" y="314" width="26" height="14" rx="7" fill="#FFD84D" stroke="#0F3D3E" stroke-width="4"/>
  <rect x="144" y="326" width="34" height="50" rx="10" fill="#FFE3B0" stroke="#0F3D3E" stroke-width="4"/>
  <rect x="148" y="314" width="26" height="14" rx="7" fill="#FF7A59" stroke="#0F3D3E" stroke-width="4"/>
  <text x="136" y="416" text-anchor="middle" font-size="15" font-weight="700" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">门店现制 · 出杯快</text>
  <rect x="238" y="300" width="78" height="186" rx="12" fill="#E4F2EC" stroke="#0F3D3E" stroke-width="6"/>
  <circle cx="252" cy="394" r="6" fill="#0F3D3E"/>
  <rect x="238" y="300" width="78" height="40" rx="12" fill="#FFD84D" stroke="#0F3D3E" stroke-width="6"/>
  <text x="277" y="328" text-anchor="middle" font-size="17" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">营业中</text>
  <rect x="352" y="392" width="12" height="94" rx="6" fill="#0F3D3E"/>
  <circle cx="358" cy="358" r="44" fill="#2A9D8F"/>
  <circle cx="332" cy="378" r="26" fill="#1F7A70"/>
  <circle cx="384" cy="382" r="24" fill="#1F7A70"/>
  <rect x="424" y="118" width="156" height="368" rx="12" fill="#1F7A70" stroke="#0F3D3E" stroke-width="7"/>
  <rect x="446" y="142" width="112" height="34" rx="10" fill="#FFF8E7" stroke="#0F3D3E" stroke-width="4"/>
  <text x="502" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">写字楼</text>
  <g fill="#FFD84D" stroke="#0F3D3E" stroke-width="4">
    <rect x="444" y="196" width="34" height="28" rx="6"/>
    <rect x="494" y="196" width="34" height="28" rx="6"/>
    <rect x="444" y="242" width="34" height="28" rx="6"/>
    <rect x="494" y="242" width="34" height="28" rx="6"/>
  </g>
  <g fill="#FFE3B0" stroke="#0F3D3E" stroke-width="4">
    <rect x="444" y="288" width="34" height="28" rx="6"/>
    <rect x="494" y="288" width="34" height="28" rx="6"/>
    <rect x="444" y="334" width="34" height="28" rx="6"/>
    <rect x="494" y="334" width="34" height="28" rx="6"/>
  </g>
  <rect x="458" y="410" width="88" height="76" rx="10" fill="#0B3233" stroke="#0F3D3E" stroke-width="5"/>
  <text x="502" y="454" text-anchor="middle" font-size="15" font-weight="700" fill="#FFD84D" font-family="'Microsoft YaHei','PingFang SC',sans-serif">18~25 元</text>
  <rect x="598" y="360" width="82" height="86" rx="14" fill="#FF7A59" stroke="#0F3D3E" stroke-width="6"/>
  <rect x="612" y="380" width="54" height="32" rx="8" fill="#FFF8E7" stroke="#0F3D3E" stroke-width="4"/>
  <text x="639" y="402" text-anchor="middle" font-size="15" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">外卖</text>
  <circle cx="612" cy="466" r="22" fill="none" stroke="#0F3D3E" stroke-width="7"/>
  <circle cx="676" cy="466" r="22" fill="none" stroke="#0F3D3E" stroke-width="7"/>
  <path d="M628 452 L660 452 L664 436 L642 436" fill="none" stroke="#0F3D3E" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="42" y="512" width="112" height="38" rx="19" fill="#FFD84D" stroke="#0F3D3E" stroke-width="3"/>
  <text x="98" y="538" text-anchor="middle" font-size="16" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">校园门店</text>
  <rect x="170" y="512" width="112" height="38" rx="19" fill="#FFFDF6" stroke="#0F3D3E" stroke-width="3"/>
  <text x="226" y="538" text-anchor="middle" font-size="16" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">商圈社交</text>
  <rect x="298" y="512" width="112" height="38" rx="19" fill="#FF7A59" stroke="#0F3D3E" stroke-width="3"/>
  <text x="354" y="538" text-anchor="middle" font-size="16" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">居家囤货</text>
  <rect x="426" y="512" width="112" height="38" rx="19" fill="#FFFDF6" stroke="#0F3D3E" stroke-width="3"/>
  <text x="482" y="538" text-anchor="middle" font-size="16" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">即时零售</text>
  <rect x="554" y="512" width="112" height="38" rx="19" fill="#FFD84D" stroke="#0F3D3E" stroke-width="3"/>
  <text x="610" y="538" text-anchor="middle" font-size="16" font-weight="800" fill="#0F3D3E" font-family="'Microsoft YaHei','PingFang SC',sans-serif">写字楼</text>
  <rect x="42" y="562" width="656" height="38" rx="19" fill="#0F3D3E"/>
  <text x="370" y="587" text-anchor="middle" font-size="15" font-weight="700" fill="#FFD84D" font-family="'Microsoft YaHei','PingFang SC',sans-serif">同一杯茶，在不同场景里被需要的方式不同</text>
</svg>
`;

/** 内嵌素材清单：2 张原创 SVG 图示 + 2 段 WAV 提示音，全部随项目离线打包 */
function buildAssets() {
  return [
    svgAsset({ id: 'tea-asset-cup-wheel', name: '茶饮杯与风味轮插画.svg', svg: TEA_CUP_WHEEL_SVG }),
    svgAsset({ id: 'tea-asset-store-scene', name: '消费场景与门店插画.svg', svg: TEA_STORE_SCENE_SVG }),
    chimeAsset({ id: 'tea-asset-chime', name: '茶饮课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'tea-asset-success', name: '答题通关反馈音.wav', variant: 'success' }),
  ];
}

// ---------------- 通用辅助函数 ----------------

/** 生成波点装饰形状（底层静物，不参与入场动画） */
function polka(
  prefix: string,
  dots: { x: number; y: number; size: number; color: string; opacity?: number }[],
): SceneNode[] {
  return dots.map((dot, index) =>
    shape('ellipse', {
      id: `${prefix}-dot-${index + 1}`,
      name: '波点装饰',
      x: dot.x,
      y: dot.y,
      width: dot.size,
      height: dot.size,
      fill: { type: 'solid', color: dot.color, opacity: dot.opacity ?? 1 },
    }),
  );
}

/** 页面横幅页眉：眉标、主标题、装饰条与可选贴纸；首个入场片段固定为 delay 0 */
function addHeader(
  p: Page,
  prefix: string,
  kickerText: string,
  titleText: string,
  options: {
    dark?: boolean;
    titleWidth?: number;
    kickerWidth?: number;
    accent?: string;
    /** 传入导语时启用紧凑页眉：标题上移，装饰条下方增加一行导语 */
    intro?: string;
    introWidth?: number;
    sticker?: {
      text: string;
      x: number;
      y: number;
      width: number;
      bg: string;
      color: string;
      rotation?: number;
    };
  } = {},
): void {
  const dark = !!options.dark;
  const hasIntro = typeof options.intro === 'string' && options.intro.trim().length > 0;
  const kicker = t({
    id: `${prefix}-kicker`,
    name: '栏目眉标',
    x: 120,
    y: hasIntro ? 56 : 72,
    width: options.kickerWidth ?? 1040,
    height: hasIntro ? 32 : 36,
    text: kickerText,
    style: {
      fontSize: hasIntro ? 20 : 22,
      fontWeight: 800,
      color: dark ? YELLOW : GREEN,
      letterSpacing: 3,
      lineHeight: 1.3,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 280 });

  const title = t({
    id: `${prefix}-title`,
    name: '页面主标题',
    x: 120,
    y: hasIntro ? 84 : 106,
    width: options.titleWidth ?? 1320,
    height: hasIntro ? 64 : 72,
    text: titleText,
    style: {
      fontSize: hasIntro ? 50 : 54,
      fontWeight: 900,
      color: dark ? CREAM : GREEN,
      lineHeight: 1.2,
      letterSpacing: 1,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(title, 'riseIn', { duration: 420 });

  const rule = shape('roundRect', {
    id: `${prefix}-rule`,
    name: '标题装饰条',
    x: 120,
    y: hasIntro ? 156 : 184,
    width: 120,
    height: 10,
    radius: 5,
    fill: { type: 'solid', color: options.accent ?? (dark ? YELLOW : CORAL), opacity: 1 },
  });
  animate(rule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 320 });

  const nodes: SceneNode[] = [kicker, title, rule];

  if (hasIntro) {
    const intro = t({
      id: `${prefix}-intro`,
      name: '页面导语',
      x: 120,
      y: 166,
      width: options.introWidth ?? 1440,
      height: 32,
      text: options.intro as string,
      style: {
        fontSize: 20,
        fontWeight: 600,
        color: dark ? '#CFE3D8' : '#4F5A3F',
        lineHeight: 1.35,
        valign: 'middle',
        wrap: false,
      },
    });
    animate(intro, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });
    nodes.push(intro);
  }

  if (options.sticker) {
    const spec = options.sticker;
    const sticker = t({
      id: `${prefix}-sticker`,
      name: '数据贴纸',
      x: spec.x,
      y: spec.y,
      width: spec.width,
      height: 44,
      text: spec.text,
      rotation: spec.rotation ?? 0,
      padding: 8,
      radius: 22,
      background: { type: 'solid', color: spec.bg, opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 800,
        color: spec.color,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    });
    animate(sticker, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 320 });
    nodes.push(sticker);
  }

  add(p, ...nodes);
}

type NavTone = 'green' | 'yellow' | 'coral' | 'outline' | 'ghostDark';

const NAV_TONES: Record<
  NavTone,
  { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }
> = {
  green: {
    background: GREEN,
    hoverBackground: '#1A5656',
    textColor: CREAM,
    borderColor: GREEN,
    borderWidth: 0,
  },
  yellow: {
    background: YELLOW,
    hoverBackground: '#FFE88C',
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 2,
  },
  coral: {
    background: CORAL,
    hoverBackground: '#FF967E',
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 2,
  },
  outline: {
    background: PAPER,
    hoverBackground: YELLOW_LIGHT,
    textColor: GREEN,
    borderColor: GREEN,
    borderWidth: 3,
  },
  ghostDark: {
    background: GREEN_CARD,
    hoverBackground: '#174C49',
    textColor: CREAM,
    borderColor: '#7FB0A5',
    borderWidth: 2,
  },
};

/** 统一风格的胶囊按钮 */
function pillButton(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: NavTone;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fontSize?: number;
  radius?: number;
  paddingX?: number;
}): ButtonNode {
  const tone = NAV_TONES[input.tone];
  const height = input.height;
  return btn({
    id: input.id,
    name: input.name ?? `${input.label}按钮`,
    x: input.x,
    y: input.y,
    width: input.width,
    height,
    label: input.label,
    icon: input.icon ?? '',
    iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: tone.background,
      hoverBackground: tone.hoverBackground,
      textColor: tone.textColor,
      fontSize: input.fontSize ?? 24,
      fontWeight: 800,
      radius: input.radius ?? Math.min(36, Math.round(height / 2)),
      borderColor: tone.borderColor,
      borderWidth: tone.borderWidth,
      paddingX: input.paddingX ?? 26,
    },
  });
}

/** 统一底部导航：左侧页码/章节，右侧上一页、下一页 */
function addFooter(
  p: Page,
  prefix: string,
  label: string,
  options: {
    dark?: boolean;
    prevPageId?: string;
    nextPageId?: string;
    nextLabel?: string;
    nextTone?: NavTone;
    prevTone?: NavTone;
    nextIcon?: string;
    /** 页脚文字与翻页按钮位置（默认沿用旧页面的 950 / 938） */
    footerY?: number;
    buttonY?: number;
    buttonHeight?: number;
    prevX?: number;
    prevWidth?: number;
    nextX?: number;
    nextWidth?: number;
  } = {},
): void {
  const dark = !!options.dark;
  const footerY = options.footerY ?? 950;
  const buttonY = options.buttonY ?? 938;
  const buttonHeight = options.buttonHeight ?? 64;
  const footer = t({
    id: `${prefix}-footer`,
    name: '页码',
    x: 120,
    y: footerY,
    width: 1050,
    height: 40,
    text: label,
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: dark ? '#9FC2B8' : '#5C6546',
      letterSpacing: 1.5,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const nodes: SceneNode[] = [footer];

  if (options.prevPageId) {
    const prev = pillButton({
      id: `${prefix}-prev`,
      name: '上一页按钮',
      label: '上一页',
      x: options.prevX ?? 1270,
      y: buttonY,
      width: options.prevWidth ?? 180,
      height: buttonHeight,
      tone: options.prevTone ?? (dark ? 'ghostDark' : 'outline'),
      icon: 'arrowLeft',
      iconPosition: 'left',
      fontSize: buttonHeight < 60 ? 21 : 23,
    });
    interact(prev, 'click', [act.goto(options.prevPageId)]);
    nodes.push(prev);
  }

  if (options.nextPageId) {
    const next = pillButton({
      id: `${prefix}-next`,
      name: '下一页按钮',
      label: options.nextLabel ?? '下一页',
      x: options.nextX ?? 1470,
      y: buttonY,
      width: options.nextWidth ?? 330,
      height: buttonHeight,
      tone: options.nextTone ?? (dark ? 'yellow' : 'green'),
      icon: options.nextIcon ?? 'arrowRight',
      iconPosition: 'right',
      fontSize: buttonHeight < 60 ? 22 : 24,
    });
    interact(next, 'click', [act.goto(options.nextPageId)]);
    nodes.push(next);
  }

  add(p, ...nodes);
}

// ================================================================
// 01 封面
// ================================================================
function coverPage(): Page {
  const p = page(
    'tea-cover',
    '一杯茶的生意',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层波点与大色块
  const bgDots = polka('cv', [
    { x: 70, y: 70, size: 34, color: GREEN, opacity: 0.16 },
    { x: 250, y: 96, size: 22, color: CORAL, opacity: 0.3 },
    { x: 1010, y: 62, size: 26, color: GREEN, opacity: 0.16 },
    { x: 1160, y: 112, size: 44, color: CORAL, opacity: 0.28 },
    { x: 1830, y: 300, size: 32, color: GREEN, opacity: 0.18 },
    { x: 1850, y: 670, size: 26, color: CORAL, opacity: 0.28 },
    { x: 1080, y: 1000, size: 30, color: GREEN, opacity: 0.16 },
    { x: 700, y: 1010, size: 22, color: CORAL, opacity: 0.26 },
    { x: 58, y: 480, size: 28, color: CORAL, opacity: 0.22 },
    { x: 42, y: 900, size: 36, color: GREEN, opacity: 0.14 },
    { x: 960, y: 944, size: 18, color: CORAL, opacity: 0.22 },
    { x: 1650, y: 1000, size: 24, color: GREEN, opacity: 0.15 },
  ]);
  const backdrop = shape('ellipse', {
    id: 'cv-backdrop',
    name: '奶白背景圆',
    x: 1390,
    y: 560,
    width: 500,
    height: 500,
    fill: { type: 'solid', color: CREAM, opacity: 0.36 },
  });
  const bigRing = shape('ellipse', {
    id: 'cv-big-ring',
    name: '波普圆环',
    x: 1080,
    y: 760,
    width: 300,
    height: 300,
    fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
    stroke: { color: GREEN, width: 14, opacity: 0.16 },
  });
  add(p, ...bgDots, backdrop, bigRing);

  // 左侧贴纸标题区
  const kicker = t({
    id: 'cv-kicker',
    name: '报告贴纸',
    x: 20,
    y: 12,
    width: 600,
    height: 48,
    text: '2026 TREND REPORT · 新茶饮',
    rotation: -2,
    padding: 10,
    radius: 24,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 22,
      fontWeight: 800,
      color: YELLOW,
      letterSpacing: 2,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });

  const titleCard = group(
    [
      shape('roundRect', {
        id: 'cv-title-bg',
        name: '标题贴纸底',
        x: 0,
        y: 0,
        width: 860,
        height: 236,
        radius: 34,
        fill: { type: 'solid', color: CREAM, opacity: 1 },
        stroke: { color: GREEN, width: 5, opacity: 1 },
        shadow: SHADOW_CARD,
      }),
      t({
        id: 'cv-title',
        name: '主标题',
        x: 36,
        y: 44,
        width: 720,
        height: 148,
        text: '一杯茶的生意',
        style: {
          fontSize: 112,
          fontWeight: 900,
          color: GREEN,
          lineHeight: 1.12,
          letterSpacing: 2,
          valign: 'middle',
          wrap: false,
        },
      }),
      shape('star', {
        id: 'cv-title-star',
        name: '标题星形贴纸',
        x: 772,
        y: 26,
        width: 58,
        height: 58,
        sides: 5,
        innerRadius: 0.45,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
      }),
    ],
    {
      id: 'cv-title-card',
      name: '标题贴纸卡',
      x: 0,
      y: 96,
      width: 860,
      height: 236,
      rotation: -2,
    },
  );

  const subtitle = t({
    id: 'cv-sub',
    name: '副标题贴纸',
    x: 20,
    y: 364,
    width: 720,
    height: 76,
    text: '2026 新茶饮消费趋势调研',
    rotation: 1.5,
    padding: 14,
    radius: 24,
    background: { type: 'solid', color: CORAL, opacity: 1 },
    style: {
      fontSize: 36,
      fontWeight: 800,
      color: GREEN,
      letterSpacing: 1,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
  });

  const desc = t({
    id: 'cv-desc',
    name: '报告导语',
    x: 24,
    y: 470,
    width: 700,
    height: 118,
    text: '基于 2,400 份消费者问卷与 12 座城市样本，\n拆解一杯新茶饮背后的价格、人群、场景与机会。\n本次新增消费场景、品牌机会与口径问答 3 页互动内容。',
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: '#173D38',
      lineHeight: 1.6,
      wrap: true,
    },
  });

  const badges = [
    t({
      id: 'cv-badge-1',
      name: '速读贴纸',
      x: 24,
      y: 600,
      width: 180,
      height: 46,
      text: '30 页速读',
      rotation: -1.5,
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: GREEN, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: YELLOW, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-badge-2',
      name: '人群贴纸',
      x: 224,
      y: 600,
      width: 180,
      height: 46,
      text: '4 类人群',
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: CORAL, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: GREEN, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-badge-3',
      name: '趋势贴纸',
      x: 424,
      y: 600,
      width: 180,
      height: 46,
      text: '3 大趋势',
      rotation: 1.5,
      padding: 8,
      radius: 23,
      background: { type: 'solid', color: PAPER, opacity: 1 },
      style: { fontSize: 22, fontWeight: 800, color: GREEN, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
  ];

  const caption = t({
    id: 'cv-caption',
    name: '报告定位说明',
    x: 24,
    y: 676,
    width: 820,
    height: 40,
    text: '一份写给品牌、门店与投资人的趋势速读 · 共 30 页 · 约 75 分钟',
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: '#1C3F37',
      valign: 'middle',
      wrap: false,
    },
  });

  // 封面操作提示（初始隐藏，由 pageEnter / 悬停 / H 键控制显隐）
  const coverTip = t({
    id: 'cv-tip',
    name: '封面操作提示（初始隐藏）',
    x: 24,
    y: 730,
    width: 820,
    height: 56,
    text: '点右侧热点拆解奶茶杯 · 按 F 全屏 · 按 1 翻开报告 · 按 H 开关提示',
    padding: 10,
    radius: 20,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: YELLOW,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  const cta = pillButton({
    id: 'cv-cta',
    name: '翻开报告按钮',
    label: '翻开报告',
    x: 20,
    y: 800,
    width: 310,
    height: 76,
    tone: 'green',
    icon: 'arrowRight',
    iconPosition: 'right',
    fontSize: 28,
    radius: 38,
  });
  interact(cta, 'click', [act.goto('tea-method')]);
  interact(cta, 'doubleClick', [act.audio('tea-asset-chime', false), act.show('cv-tip', 'pop')]);
  interact(cta, 'hoverEnter', [act.show('cv-tip', 'fade')]);
  interact(cta, 'hoverLeave', [act.hide('cv-tip', 'fade')]);
  interact(cta, 'pressDown', [act.show('cv-tip', 'pop')]);
  interact(cta, 'pressUp', [act.hide('cv-tip', 'fade')]);

  const hero = group([kicker, titleCard, subtitle, desc, ...badges, caption, coverTip, cta], {
    id: 'cv-hero',
    name: '封面标题与按钮',
    x: 130,
    y: 100,
    width: 860,
    height: 880,
  });
  animate(hero, 'riseIn', { startMode: 'delay', delay: 0, duration: 620 });

  // 右侧几何奶茶杯：杯身、杯盖、吸管、珍珠圆点全部由形状拼出
  const cup = group(
    [
      shape('ellipse', {
        id: 'cv-cup-backdrop',
        name: '杯后珊瑚圆',
        x: 150,
        y: 30,
        width: 440,
        height: 440,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-greenblock',
        name: '墨绿几何块',
        x: 70,
        y: 380,
        width: 300,
        height: 300,
        radius: 54,
        rotation: 12,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-straw',
        name: '吸管',
        x: 392,
        y: 16,
        width: 42,
        height: 310,
        radius: 21,
        rotation: 16,
        fill: { type: 'solid', color: YELLOW, opacity: 1 },
        stroke: { color: GREEN, width: 8, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-body',
        name: '杯身',
        x: 180,
        y: 320,
        width: 350,
        height: 430,
        radius: 46,
        fill: { type: 'linear', color: CREAM, color2: '#FFE3A0', angle: 90, opacity: 1 },
        stroke: { color: GREEN, width: 10, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-liquid',
        name: '奶茶液面',
        x: 196,
        y: 458,
        width: 318,
        height: 276,
        radius: 40,
        fill: { type: 'solid', color: '#F2BE66', opacity: 1 },
      }),
      shape('ellipse', {
        id: 'cv-cup-foam',
        name: '奶盖泡沫',
        x: 196,
        y: 422,
        width: 318,
        height: 104,
        fill: { type: 'solid', color: '#FFF4D6', opacity: 1 },
      }),
      shape('ellipse', { id: 'cv-pearl-1', name: '珍珠 1', x: 222, y: 620, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-2', name: '珍珠 2', x: 292, y: 648, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-3', name: '珍珠 3', x: 368, y: 616, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-4', name: '珍珠 4', x: 438, y: 650, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-5', name: '珍珠 5', x: 250, y: 676, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-6', name: '珍珠 6', x: 324, y: 686, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-7', name: '珍珠 7', x: 400, y: 676, width: 54, height: 54, fill: { type: 'solid', color: '#3D2A1D', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-1', name: '珍珠高光 1', x: 232, y: 630, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-2', name: '珍珠高光 2', x: 302, y: 658, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('ellipse', { id: 'cv-pearl-shine-3', name: '珍珠高光 3', x: 378, y: 626, width: 14, height: 14, fill: { type: 'solid', color: '#FFF4D6', opacity: 1 } }),
      shape('roundRect', {
        id: 'cv-cup-lid',
        name: '杯盖',
        x: 156,
        y: 288,
        width: 398,
        height: 64,
        radius: 32,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
      }),
      shape('roundRect', {
        id: 'cv-cup-lid-top',
        name: '杯盖顶',
        x: 236,
        y: 254,
        width: 238,
        height: 48,
        radius: 24,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
        stroke: { color: GREEN, width: 8, opacity: 1 },
      }),
      t({
        id: 'cv-cup-label',
        name: '杯身贴纸',
        x: 270,
        y: 520,
        width: 170,
        height: 72,
        text: '续命水',
        rotation: -7,
        padding: 6,
        radius: 20,
        background: { type: 'solid', color: CORAL, opacity: 1 },
        style: {
          fontSize: 30,
          fontWeight: 900,
          color: GREEN,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.2,
          wrap: false,
        },
      }),
      shape('ellipse', { id: 'cv-cup-bubble-1', name: '气泡 1', x: 540, y: 310, width: 36, height: 36, fill: { type: 'solid', color: CREAM, opacity: 0.85 } }),
      shape('ellipse', { id: 'cv-cup-bubble-2', name: '气泡 2', x: 44, y: 270, width: 26, height: 26, fill: { type: 'solid', color: CREAM, opacity: 0.9 } }),
      shape('ellipse', { id: 'cv-cup-bubble-3', name: '气泡 3', x: 558, y: 600, width: 22, height: 22, fill: { type: 'solid', color: YELLOW, opacity: 1 } }),
      shape('star', {
        id: 'cv-cup-star',
        name: '奶茶星标',
        x: 94,
        y: 470,
        width: 56,
        height: 56,
        sides: 5,
        innerRadius: 0.45,
        fill: { type: 'solid', color: CREAM, opacity: 1 },
      }),
    ],
    {
      id: 'cv-cup',
      name: '几何奶茶杯',
      x: 1190,
      y: 130,
      width: 620,
      height: 800,
    },
  );
  animate(cup, 'bounce-entrance', { startMode: 'withPrev', delay: 180, duration: 900 });

  // 奶茶杯热点：点开可查看几何拼贴拆解与元素清单
  const cupHotspot = hotspot({
    id: 'cv-hs-cup',
    name: '奶茶杯拆解热点',
    x: 1716,
    y: 628,
    width: 56,
    height: 56,
    label: '拆解奶茶杯',
    tip: '右侧奶茶杯由圆角矩形杯身、杯盖、吸管、奶盖椭圆与七颗珍珠圆点拼出；在编辑器里选中「几何奶茶杯」分组即可逐个调整形状与配色。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 330,
  });
  animate(cupHotspot, 'zoomIn', { startMode: 'delay', delay: 1080, duration: 360 });

  const reportBadge = t({
    id: 'cv-report-badge',
    name: '示例调研贴纸',
    x: 1540,
    y: 84,
    width: 280,
    height: 46,
    text: '示例调研 · 教学示意',
    rotation: 2,
    padding: 8,
    radius: 23,
    background: { type: 'solid', color: CREAM, opacity: 1 },
    style: {
      fontSize: 20,
      fontWeight: 800,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
  });
  animate(reportBadge, 'zoomIn', { delay: 80, duration: 420 });

  const footer = t({
    id: 'cv-footer',
    name: '页码',
    x: 150,
    y: 994,
    width: 800,
    height: 40,
    text: '01 / 30 · 新茶饮消费趋势调研 · 示例数据',
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: '#36441C',
      letterSpacing: 1.2,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  animate(footer, 'fadeIn', { duration: 260 });

  // 最后放置的脉冲星形（无限循环片段位于节点顺序末尾，不影响入场总时长）
  const sparkStar = shape('star', {
    id: 'cv-spark-star',
    name: '漂浮星标',
    x: 1700,
    y: 136,
    width: 66,
    height: 66,
    sides: 5,
    innerRadius: 0.45,
    rotation: 10,
    fill: { type: 'solid', color: CREAM, opacity: 1 },
    stroke: { color: CORAL, width: 5, opacity: 1 },
  });
  animate(sparkStar, 'pulseLoop', { startMode: 'delay', delay: 1100, duration: 1600 });

  // 页面级交互：进入时延迟弹出操作提示，快捷键 F 全屏 / 1 翻开 / H 开关提示，点击空白收起提示
  interact(p, 'pageEnter', [act.wait(600), act.show('cv-tip', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('tea-method')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('cv-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [act.hide('cv-tip', 'fade')]);

  add(p, hero, cup, cupHotspot, reportBadge, footer, sparkStar);

  richNotes(p, {
    minutes: 2,
    opening: true,
    script:
      '欢迎来到《2026 新茶饮消费趋势调研》。本次分享以 2,400 份消费者问卷与 12 座城市样本为基础，所有数据均为教学示例，用于演示如何从价格、人群、场景与竞争四个角度读懂一杯茶的生意。整份报告共 30 页，约 75 分钟：先交代调研方法，再看市场规模、价格带、人群画像、消费场景、竞争格局，最后落到品牌机会、趋势建议与口径问答。点击“翻开报告”进入下一页，右侧的几何奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出，可作为形状拼贴版式的参考；点一下杯子旁的热点，还能看到拆解说明。',
    goal: '用一杯茶的视觉符号引入主题，说明样本规模、报告结构（共 30 页、约 75 分钟）与互动方式，建立整场汇报的阅读预期。',
    points: [
      '样本基础：2,400 份有效消费者问卷，覆盖 12 座城市，所有数据均为教学示例。',
      '报告主线：调研方法 → 市场规模 → 价格带与品类 → 人群画像 → 消费场景 → 竞争格局 → 品牌机会 → 趋势建议 → 口径问答。',
      '互动方式：点击“翻开报告”进入下一页；悬停、按住或双击按钮会显示操作提示并播放提示音；按 F 全屏、按 1 直接开始、按 H 开关提示。',
      '视觉语言：明黄、墨绿与珊瑚橙的波普信息图，奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼贴而成。',
    ],
    question: '如果只能用一个数字概括这杯茶的生意，你会选哪个？为什么？',
    answer: '参考答案：5,250 亿元的市场规模，或 7.4% 的同比增速；前者说明盘子够大，后者说明行业从高速增长转向平稳增长，两者要结合来看。',
    operation: '点击“翻开报告”进入第 2 页；点击右侧“拆解奶茶杯”热点查看形状拼贴说明；按 F 进入全屏，按 1 直接翻开，按 H 开关封面提示，点击空白画布收起提示。',
    transition: '在看数字之前，先把调研口径交代清楚：这 2,400 份样本从哪里来、怎么选、有什么局限。我们进入第 2 页。',
  });
  return p;
}

// ================================================================
// 02 调研背景与方法
// ================================================================
function methodPage(): Page {
  const p = page(
    'tea-method',
    '调研背景与方法',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    ...polka('m', [
      { x: 1580, y: 40, size: 46, color: YELLOW, opacity: 0.75 },
      { x: 1730, y: 330, size: 30, color: CORAL, opacity: 0.28 },
      { x: 70, y: 820, size: 60, color: CORAL, opacity: 0.2 },
      { x: 56, y: 180, size: 22, color: GREEN, opacity: 0.16 },
      { x: 1840, y: 720, size: 26, color: GREEN, opacity: 0.18 },
    ]),
  );

  addHeader(p, 'm', '01 / METHODOLOGY', '调研背景与方法：2,400 份样本怎么来', {
    sticker: { text: '示例调研 · 教学示意', x: 1470, y: 84, width: 330, bg: YELLOW, color: GREEN, rotation: -1.5 },
  });

  // 三张数字卡（counterUp）
  const kpis = [
    {
      id: 'm-kpi-1',
      label: '有效问卷',
      counterText: '2,400 份',
      to: 2400,
      suffix: ' 份',
      decimals: 0,
      separator: true,
      note: '线上回收 2,680 份，剔除无效 280 份',
      bg: YELLOW,
      border: GREEN,
      labelColor: GREEN,
      valueColor: GREEN,
      noteColor: '#24443A',
      iconName: 'file',
      iconColor: GREEN,
    },
    {
      id: 'm-kpi-2',
      label: '覆盖城市',
      counterText: '12 座城市',
      to: 12,
      suffix: ' 座城市',
      decimals: 0,
      separator: false,
      note: '一线到三线及以下，按线级分层抽样',
      bg: CORAL,
      border: GREEN,
      labelColor: GREEN,
      valueColor: GREEN,
      noteColor: '#24443A',
      iconName: 'globe',
      iconColor: GREEN,
    },
    {
      id: 'm-kpi-3',
      label: '调研周期',
      counterText: '4 周',
      to: 4,
      suffix: ' 周',
      decimals: 0,
      separator: false,
      note: '2026 年 3—4 月滚动投放与回收',
      bg: GREEN,
      border: '#2E7770',
      labelColor: YELLOW,
      valueColor: CREAM,
      noteColor: '#CFE6D8',
      iconName: 'calendar',
      iconColor: YELLOW,
    },
  ];

  kpis.forEach((kpi, index) => {
    const counter = t({
      id: `${kpi.id}-counter`,
      name: `${kpi.label}数字`,
      x: 30,
      y: 54,
      width: 400,
      height: 88,
      text: kpi.counterText,
      counter: {
        from: 0,
        to: kpi.to,
        decimals: kpi.decimals,
        separator: kpi.separator,
        prefix: '',
        suffix: kpi.suffix,
      },
      style: {
        fontSize: 68,
        fontWeight: 900,
        color: kpi.valueColor,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    });
    const card = group(
      [
        shape('roundRect', {
          id: `${kpi.id}-bg`,
          name: `${kpi.label}卡片底`,
          x: 0,
          y: 0,
          width: 520,
          height: 180,
          radius: 26,
          fill: { type: 'solid', color: kpi.bg, opacity: 1 },
          stroke: { color: kpi.border, width: 3, opacity: 1 },
          shadow: SHADOW_SOFT,
        }),
        t({
          id: `${kpi.id}-label`,
          name: `${kpi.label}标签`,
          x: 30,
          y: 14,
          width: 320,
          height: 38,
          text: kpi.label,
          style: { fontSize: 24, fontWeight: 800, color: kpi.labelColor, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        icon({
          id: `${kpi.id}-icon`,
          name: `${kpi.label}图标`,
          x: 444,
          y: 18,
          width: 44,
          height: 44,
          icon: kpi.iconName,
          color: kpi.iconColor,
          strokeWidth: 2,
        }),
        counter,
        t({
          id: `${kpi.id}-note`,
          name: `${kpi.label}说明`,
          x: 30,
          y: 142,
          width: 460,
          height: 34,
          text: kpi.note,
          style: { fontSize: 20, fontWeight: 600, color: kpi.noteColor, lineHeight: 1.3, valign: 'middle', wrap: false },
        }),
      ],
      {
        id: kpi.id,
        name: `${kpi.label}数字卡`,
        x: 120 + index * 580,
        y: 220,
        width: 520,
        height: 180,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { duration: 380 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 400 });
    }
    animate(counter, 'counterUp', { startMode: 'delay', delay: 900 + index * 180, duration: 1100 });
    add(p, card);
  });

  // 样本城市线级分布环形图
  const tierDonut = chart({
    id: 'm-donut',
    name: '城市线级分布环形图',
    x: 120,
    y: 428,
    width: 860,
    height: 440,
    chartType: 'donut',
    title: '样本城市线级分布（份，示例）',
    categories: ['一线城市', '新一线', '二线', '三线及以下'],
    series: [
      {
        name: '样本数',
        values: [528, 744, 648, 480],
        color: GREEN,
      },
    ],
    options: {
      ...lightChartBase,
      palette: [GREEN, CORAL, '#D99A00', '#1F8A84'],
      showGrid: false,
      showAxis: false,
      smooth: false,
      valueSuffix: ' 份',
      fontSize: 18,
      titleSize: 26,
      padding: 26,
      donutInner: 0.6,
      background: PAPER,
      radius: 28,
    },
  });
  animate(tierDonut, 'chartReveal', { startMode: 'delay', delay: 1050, duration: 950 });

  const tierHotspot = hotspot({
    id: 'm-hs-tier',
    name: '线级口径热点',
    x: 888,
    y: 440,
    width: 52,
    height: 52,
    label: '线级口径',
    tip: '城市线级参考商业资源集聚度、城市枢纽性、城市人活跃度等维度划分；三线及以下城市合并统计（示例口径）。',
    color: GREEN,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(tierHotspot, 'zoomIn', { startMode: 'withPrev', delay: 800, duration: 320 });

  // 右侧调研方法面板（含方法局限热点）
  const methodHotspot = hotspot({
    id: 'm-hs-method',
    name: '方法与局限热点',
    x: 684,
    y: 22,
    width: 56,
    height: 56,
    label: '方法与局限',
    tip: '本次调研为教学示意：线上问卷投放 4 周，回收有效样本 2,400 份，覆盖 12 座城市；样本以线上活跃用户为主，不完全代表线下消费者，结论仅供趋势参考。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  const methodItems = [
    {
      y: 100,
      iconName: 'edit',
      badgeBg: '#E7F1EA',
      iconColor: GREEN,
      title: '线上问卷 · 4 周滚动投放',
      desc: '通过社交平台与会员社群招募，覆盖 12 座城市与 4 个年龄层。',
    },
    {
      y: 190,
      iconName: 'users',
      badgeBg: '#FFE4D9',
      iconColor: '#B35A3E',
      title: '分层配额 · 城市线级均衡',
      desc: '一线 22%、新一线 31%、二线 27%、三线及以下 20%。',
    },
    {
      y: 280,
      iconName: 'shield',
      badgeBg: '#FFF0BF',
      iconColor: '#7A5B00',
      title: '质量校验 · 剔除无效作答',
      desc: '逻辑校验 + 重复设备过滤，最终保留 2,400 份有效样本。',
    },
  ];

  const methodChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'm-method-bg',
      name: '方法面板底',
      x: 0,
      y: 0,
      width: 780,
      height: 440,
      radius: 28,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: BORDER, width: 2, opacity: 1 },
      shadow: SHADOW_SOFT,
    }),
    t({
      id: 'm-method-title',
      name: '方法面板标题',
      x: 32,
      y: 20,
      width: 520,
      height: 46,
      text: '调研怎么做的',
      style: { fontSize: 28, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    methodHotspot,
  ];

  methodItems.forEach((item, index) => {
    methodChildren.push(
      shape('roundRect', {
        id: `m-item-${index + 1}-badge`,
        name: '方法图标底',
        x: 32,
        y: item.y,
        width: 56,
        height: 56,
        radius: 16,
        fill: { type: 'solid', color: item.badgeBg, opacity: 1 },
      }),
      icon({
        id: `m-item-${index + 1}-icon`,
        name: '方法图标',
        x: 42,
        y: item.y + 10,
        width: 36,
        height: 36,
        icon: item.iconName,
        color: item.iconColor,
        strokeWidth: 2,
      }),
      t({
        id: `m-item-${index + 1}-title`,
        name: '方法标题',
        x: 108,
        y: item.y,
        width: 620,
        height: 40,
        text: item.title,
        style: { fontSize: 24, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `m-item-${index + 1}-desc`,
        name: '方法说明',
        x: 108,
        y: item.y + 40,
        width: 640,
        height: 36,
        text: item.desc,
        style: { fontSize: 20, fontWeight: 500, color: '#41534A', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    );
  });

  methodChildren.push(
    t({
      id: 'm-method-limit',
      name: '局限提示',
      x: 32,
      y: 372,
      width: 716,
      height: 48,
      text: '局限：线上样本偏年轻、高线城市居多，结论仅供趋势参考（教学示意）。',
      padding: 8,
      radius: 14,
      background: { type: 'solid', color: '#FFEDB5', opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 700,
        color: '#5B4A00',
        align: 'center',
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
    }),
  );

  const methodPanel = group(methodChildren, {
    id: 'm-method',
    name: '调研方法面板',
    x: 1020,
    y: 428,
    width: 780,
    height: 440,
  });
  animate(methodPanel, 'riseIn', { duration: 380 });
  animate(methodHotspot, 'zoomIn', { duration: 320 });

  // 页面操作提示（初始隐藏，pageEnter 延迟弹出，H 键切换）
  const methodTip = t({
    id: 'm-tip',
    name: '方法页操作提示（初始隐藏）',
    x: 120,
    y: 882,
    width: 1680,
    height: 44,
    text: '互动提示：点击环形图的「线级口径」与方法面板的「方法与局限」热点查看说明；按 H 开关提示，按 1 直达市场规模。',
    padding: 8,
    radius: 22,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 19,
      fontWeight: 700,
      color: YELLOW,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  add(p, tierDonut, tierHotspot, methodPanel, methodTip);
  addFooter(p, 'm', '02 / 30 · 调研背景与方法', {
    prevPageId: 'tea-cover',
    nextPageId: 'tea-market',
    nextLabel: '下一页：市场规模',
  });

  // 页面级交互：进入延迟显示提示，H 开关提示，1 跳转市场规模，点击空白收起
  interact(p, 'pageEnter', [act.wait(500), act.show('m-tip', 'pop')]);
  interact(p, 'keyDown', [act.toggle('m-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('tea-market')], { key: '1' });
  interact(p, 'backgroundClick', [act.hide('m-tip', 'fade')]);

  richNotes(p, {
    minutes: 3.5,
    script:
      '第二页先交代调研口径：本次示例调研在 2026 年 3—4 月通过线上问卷回收 2,680 份，经过逻辑校验与重复设备过滤后保留 2,400 份有效样本，覆盖 12 座城市。样本按城市线级分层：一线 22%、新一线 31%、二线 27%、三线及以下 20%。三张数字卡分别是有效问卷 2,400 份、覆盖城市 12 座与调研周期 4 周；下方环形图展示线级分布，右侧面板说明线上投放、分层配额与质量校验三步做法。需要向听众强调，这是线上样本为主的教学示意数据，结论用于理解调研方法，不代表全量线下消费者。可点击右侧两个热点查看口径与局限说明。',
    goal: '交代样本来源、抽样结构与方法局限，让学生明白后续所有趋势判断都建立在“2,400 份线上样本”的口径之上。',
    points: [
      '样本口径：线上回收 2,680 份，剔除 280 份无效作答后保留 2,400 份有效样本。',
      '抽样结构：覆盖 12 座城市，按一线、新一线、二线、三线及以下分层配额（22% / 31% / 27% / 20%）。',
      '质量校验：逻辑校验 + 重复设备过滤，保证每份问卷可用于交叉分析。',
      '方法局限：线上样本偏年轻与高线城市，结论仅供趋势参考，不能直接外推到线下全量人群。',
    ],
    question: '为什么不能让样本全部来自一线城市？如果全是一线城市，会高估还是低估哪类价格带？',
    answer: '全部来自一线城市会高估 20 元以上的高端价格带与联名消费；分层配额能让三线及以下城市的平价高频需求进入样本，价格带判断才不失真。',
    operation: '点击环形图上的「线级口径」热点查看城市线级划分口径；点击右侧「方法与局限」热点查看抽样与局限说明；按 H 开关底部提示条，按 1 直接跳到第 3 页市场规模，点击空白画布收起提示。',
    transition: '口径交代完毕，下面看最受关注的问题：这杯茶的生意到底有多大？我们进入市场规模页。',
  });
  return p;
}

// ================================================================
// 03 市场规模
// ================================================================
function marketPage(): Page {
  const p = page(
    'tea-market',
    '市场规模',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'slideUp', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层几何装饰
  add(
    p,
    ...polka('mk', [
      { x: 60, y: 260, size: 40, color: YELLOW, opacity: 0.12 },
      { x: 1830, y: 520, size: 34, color: CORAL, opacity: 0.22 },
      { x: 1710, y: 930, size: 52, color: YELLOW, opacity: 0.12 },
    ]),
    shape('ellipse', {
      id: 'mk-bg-circle',
      name: '背景圆',
      x: 1500,
      y: 650,
      width: 380,
      height: 380,
      fill: { type: 'solid', color: '#1A5653', opacity: 0.45 },
    }),
  );

  addHeader(p, 'mk', '02 / MARKET SIZE', '市场规模：一杯茶的长坡厚雪', {
    dark: true,
    titleWidth: 860,
    kickerWidth: 640,
    accent: YELLOW,
  });

  // 右上角两个关键数字
  const kpiSpecs = [
    {
      id: 'mk-kpi-1',
      x: 1020,
      width: 360,
      label: '2026E 市场规模',
      counterText: '5,250 亿元',
      to: 5250,
      suffix: ' 亿元',
      bg: YELLOW,
      iconName: 'chartLine',
    },
    {
      id: 'mk-kpi-2',
      x: 1420,
      width: 380,
      label: '2026E 同比增速',
      counterText: '7.4%',
      to: 7.4,
      suffix: '%',
      decimals: 1,
      separator: false,
      bg: CORAL,
      iconName: 'zap',
    },
  ];

  const counters: TextNode[] = [];
  kpiSpecs.forEach((spec, index) => {
    const counter = t({
      id: `${spec.id}-counter`,
      name: `${spec.label}数字`,
      x: 16,
      y: 42,
      width: spec.width - 32,
      height: 60,
      text: spec.counterText,
      counter: {
        from: 0,
        to: spec.to,
        decimals: spec.decimals ?? 0,
        separator: spec.separator ?? true,
        prefix: '',
        suffix: spec.suffix,
      },
      style: {
        fontSize: 42,
        fontWeight: 900,
        color: GREEN,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    });
    counters.push(counter);
    const card = group(
      [
        shape('roundRect', {
          id: `${spec.id}-bg`,
          name: '关键数字底',
          x: 0,
          y: 0,
          width: spec.width,
          height: 108,
          radius: 24,
          fill: { type: 'solid', color: spec.bg, opacity: 1 },
          stroke: { color: GREEN, width: 2, opacity: 0.35 },
          shadow: { enabled: true, color: GREEN_DEEP, blur: 18, offsetX: 0, offsetY: 8, opacity: 0.3 },
        }),
        t({
          id: `${spec.id}-label`,
          name: '关键数字标签',
          x: 18,
          y: 8,
          width: spec.width - 90,
          height: 32,
          text: spec.label,
          style: { fontSize: 20, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        icon({
          id: `${spec.id}-icon`,
          name: '关键数字图标',
          x: spec.width - 54,
          y: 14,
          width: 36,
          height: 36,
          icon: spec.iconName,
          color: GREEN,
          strokeWidth: 2,
        }),
        counter,
      ],
      {
        id: spec.id,
        name: spec.label,
        x: spec.x,
        y: 76,
        width: spec.width,
        height: 108,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 360 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 360 });
    }
    animate(counter, 'counterUp', { startMode: 'delay', delay: 800 + index * 180, duration: 1100 });
    add(p, card);
  });

  // 2019—2026 市场规模面积图
  const area = chart({
    id: 'mk-area',
    name: '市场规模面积图',
    x: 120,
    y: 212,
    width: 940,
    height: 430,
    chartType: 'area',
    title: '2019—2026 市场规模（亿元，示例）',
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026E'],
    series: [
      {
        name: '市场规模',
        values: [2150, 2360, 2780, 3080, 3560, 4120, 4890, 5250],
        color: YELLOW,
      },
    ],
    options: {
      ...darkChartBase,
      showLegend: false,
      showValues: false,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 6000,
      smooth: true,
      fontSize: 16,
      titleSize: 24,
      pointRadius: 4,
      valueSuffix: ' 亿',
      background: GREEN_CARD,
      radius: 24,
      padding: 24,
    },
  });
  animate(area, 'chartReveal', { startMode: 'delay', delay: 880, duration: 1000 });

  // 年度增速柱状图
  const growth = chart({
    id: 'mk-bar',
    name: '年度增速柱状图',
    x: 1100,
    y: 212,
    width: 700,
    height: 430,
    chartType: 'bar',
    title: '年度增速（%，示例）',
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026E'],
    series: [
      {
        name: '同比增速',
        values: [9.3, 9.8, 17.8, 10.8, 15.6, 15.7, 18.7, 7.4],
        color: CORAL,
      },
    ],
    options: {
      ...darkChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 12,
      smooth: false,
      valueSuffix: '%',
      fontSize: 15,
      titleSize: 24,
      pointRadius: 4,
      barRadius: 8,
      background: GREEN_CARD,
      radius: 24,
      padding: 24,
    },
  });
  animate(growth, 'chartReveal', { startMode: 'delay', delay: 980, duration: 1000 });

  // 三种统计口径标签页
  const scopeTabs = tabs({
    id: 'mk-tabs',
    name: '茶饮口径标签页',
    x: 120,
    y: 660,
    width: 1680,
    height: 242,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'mk-tab-1',
        label: '现制茶饮',
        icon: 'fire',
        title: '现制茶饮：5,250 亿元，增长主引擎',
        body: '2026E 规模约 5,250 亿元，同比 +7.4%；鲜果鲜奶、季节上新与联名营销驱动客单价与频次双升。',
      },
      {
        id: 'mk-tab-2',
        label: '瓶装茶饮',
        icon: 'layers',
        title: '瓶装茶饮：1,180 亿元，健康化换挡',
        body: '2026E 规模约 1,180 亿元，同比 +4.6%；无糖茶与低糖果茶成为增长主力，即饮场景持续扩容。',
      },
      {
        id: 'mk-tab-3',
        label: '即时零售',
        icon: 'smartphone',
        title: '即时零售：680 亿元，最快增长渠道',
        body: '2026E 规模约 680 亿元，同比 +21.5%；外卖与即时配送让“线上下单、30 分钟到杯”成为日常。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: CREAM,
      cardBorder: '#E8D9A6',
      tabBg: '#1A5250',
      activeTabColor: GREEN,
      tabColor: '#DCEBE2',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
  });
  animate(scopeTabs, 'riseIn', { duration: 400 });

  // 图下口径小结
  const marketSummary = t({
    id: 'mk-summary',
    name: '市场规模口径小结',
    x: 120,
    y: 910,
    width: 1680,
    height: 30,
    text: '数据校验：第 i 年增速 = 当年规模 ÷ 上年规模 − 1；2026E 为预测值，所有数字均为示例数据。',
    style: { fontSize: 17, fontWeight: 600, color: '#CFE3D8', lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  add(p, area, growth, scopeTabs, marketSummary);
  animate(marketSummary, 'fadeIn', { startMode: 'delay', delay: 1180, duration: 360 });
  addFooter(p, 'mk', '03 / 30 · 市场规模（示例数据）', {
    dark: true,
    prevPageId: 'tea-method',
    nextPageId: 'tea-price',
    nextLabel: '下一页：价格带与品类',
    nextTone: 'yellow',
    prevTone: 'ghostDark',
  });

  // 页面级交互：记录浏览进度，快捷键 1 下一页 / 2 回方法页 / F 全屏
  interact(p, 'pageEnter', [act.wait(250), act.setVar('tea_last_page', 'market')]);
  interact(p, 'keyDown', [act.goto('tea-price')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-method')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 3.5,
    script:
      '市场规模部分用两张图对照：左侧面积图展示 2019—2026 年现制茶饮市场规模从约 2,150 亿元增长到 5,250 亿元的示例轨迹，右侧柱状图展示年度增速：2025 年达到 18.7% 的阶段高点后，2026E 回落至 7.4%，进入平稳增长阶段。需要提醒听众，这里所有数字均为示例数据。两张图之间有一条校验关系：面积图每年的同比增长，正好等于增速柱状图当年的数值。下方三个标签页区分现制茶饮、瓶装茶饮与即时零售三种口径：现制茶饮规模最大，即时零售增速最快。可点击标签逐一展开讲解。',
    goal: '用“规模面积图 + 增速柱状图”组合说明行业从高速增长转入平稳增长，并辨析三种茶饮统计口径的差异。',
    points: [
      '规模轨迹：2019 年约 2,150 亿元增长到 2026E 的 5,250 亿元，七年复合增长保持中高速。',
      '增速变化：2025 年同比 18.7% 为阶段高点，2026E 回落至 7.4%，行业进入存量竞争与结构升级阶段。',
      '口径差异：现制茶饮 5,250 亿元规模最大；瓶装茶饮 1,180 亿元健康化换挡；即时零售 680 亿元增速最快（+21.5%）。',
      '数据校验：第 i 年增速 = 面积图当年规模 ÷ 上年规模 − 1，两张图互为印证。',
    ],
    question: '增速从 18.7% 回落到 7.4%，是不是说明新茶饮生意不好做了？请用规模和增速两个角度回答。',
    answer: '不是。规模仍在增长，只是从高速扩张转向平稳增长；行业机会从“抢新客、铺门店”转向结构升级，比如健康化产品、下沉市场与即时零售渠道。',
    operation: '点击下方三个标签页切换现制茶饮、瓶装茶饮与即时零售口径；按 1 进入价格带与品类页，按 2 回到方法页，按 F 进入全屏；面积图与增速柱状图会依次做图表揭示动画。',
    transition: '盘子还在变大，但增速放缓意味着竞争更看细节。消费者到底愿意为一杯茶花多少钱？我们看价格带与品类。',
  });
  return p;
}

// ================================================================
// 04 价格带与品类
// ================================================================
function pricePage(): Page {
  const p = page(
    'tea-price',
    '价格带与品类',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'pr-bg-circle',
      name: '奶白背景圆',
      x: 1470,
      y: 20,
      width: 420,
      height: 420,
      fill: { type: 'solid', color: CREAM, opacity: 0.5 },
    }),
    ...polka('pr', [
      { x: 60, y: 120, size: 34, color: GREEN, opacity: 0.16 },
      { x: 64, y: 880, size: 48, color: CORAL, opacity: 0.24 },
      { x: 1050, y: 80, size: 26, color: CORAL, opacity: 0.28 },
      { x: 1830, y: 610, size: 28, color: GREEN, opacity: 0.18 },
      { x: 1090, y: 930, size: 24, color: GREEN, opacity: 0.16 },
    ]),
  );

  addHeader(p, 'pr', '03 / PRICE & CATEGORY', '价格带与品类：谁在为好茶买单', {
    titleWidth: 1280,
    accent: GREEN,
    sticker: { text: '示例数据 · 教学示意', x: 1480, y: 84, width: 320, bg: GREEN, color: YELLOW, rotation: 1.5 },
  });

  // 主流价格带分布环形图
  const priceDonut = chart({
    id: 'pr-donut',
    name: '价格带分布环形图',
    x: 120,
    y: 204,
    width: 720,
    height: 420,
    chartType: 'donut',
    title: '主流价格带分布（份，示例）',
    categories: ['10 元以下', '10-15 元', '15-20 元', '20 元以上'],
    series: [
      {
        name: '样本数',
        values: [384, 816, 744, 456],
        color: GREEN,
      },
    ],
    options: {
      ...lightChartBase,
      palette: [GREEN, CORAL, '#D99A00', '#1F8A84'],
      showGrid: false,
      showAxis: false,
      smooth: false,
      valueSuffix: ' 份',
      fontSize: 18,
      titleSize: 26,
      padding: 26,
      donutInner: 0.6,
      background: PAPER,
      radius: 28,
    },
  });
  animate(priceDonut, 'chartReveal', { startMode: 'delay', delay: 650, duration: 950 });

  // 品类偏好横向条形图
  const categoryBar = chart({
    id: 'pr-hbar',
    name: '品类偏好横向条形图',
    x: 880,
    y: 204,
    width: 920,
    height: 420,
    chartType: 'hbar',
    title: '品类偏好（选择率 %，多选，示例）',
    categories: ['水果茶', '原叶纯茶', '轻乳茶', '茶咖混搭', '经典奶茶'],
    series: [
      {
        name: '选择率',
        values: [68, 56, 52, 41, 37],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 80,
      smooth: false,
      valueSuffix: '%',
      fontSize: 18,
      titleSize: 26,
      barRadius: 10,
      background: PAPER,
      radius: 28,
      padding: 26,
    },
  });
  animate(categoryBar, 'chartReveal', { startMode: 'delay', delay: 750, duration: 950 });

  // 两张翻转卡片：高端策略 / 平价策略
  const premiumFlip = flip({
    id: 'pr-flip-premium',
    name: '高端策略翻转卡',
    x: 120,
    y: 650,
    width: 470,
    height: 262,
    radius: 26,
    titleSize: 29,
    bodySize: 20,
    hint: '点击翻看高端打法',
    front: {
      title: '高端策略 · 价值感优先',
      body: '20 元以上：真材实料、联名限定与第三空间，把茶做成生活方式。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '高端打法拆解',
      body: '客单价 24~32 元；靠会员体系、限定联名与空间体验支撑复购。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });
  animate(premiumFlip, 'riseIn', { duration: 540 });

  const valueFlip = flip({
    id: 'pr-flip-value',
    name: '平价策略翻转卡',
    x: 620,
    y: 650,
    width: 470,
    height: 262,
    radius: 26,
    titleSize: 29,
    bodySize: 20,
    hint: '点击翻看平价打法',
    front: {
      title: '平价策略 · 规模优先',
      body: '8~14 元：标准化供应链、高频上新与外卖密度，把性价比做到极致。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
    back: {
      title: '平价打法拆解',
      body: '客单价 8~14 元；靠出杯效率、门店密度与校园商圈高频复购盈利。',
      background: CORAL,
      color: GREEN,
      accent: GREEN,
    },
  });
  animate(valueFlip, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 540 });

  // 代表性产品价格锚点面板（含热点标注）
  const productHotspot = hotspot({
    id: 'pr-hs-product',
    name: '代表产品热点',
    x: 600,
    y: 16,
    width: 52,
    height: 52,
    label: '代表产品',
    tip: '高端代表：鲜果茶 / 茶咖 24~32 元；平价代表：柠檬水 / 轻乳茶 8~14 元；健康代表：无糖原叶纯茶 12~18 元。价格为 12 城示例调研均价。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });

  const products = [
    { name: '鲜果茶 / 茶咖', price: '24~32 元', tag: '高端 · 真果现制', color: CORAL },
    { name: '轻乳茶', price: '16~22 元', tag: '中端 · 奶香清爽', color: YELLOW },
    { name: '柠檬水 / 原叶纯茶', price: '8~14 元', tag: '平价 · 高频解渴', color: GREEN },
  ];

  const productChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'pr-products-bg',
      name: '代表产品面板底',
      x: 0,
      y: 0,
      width: 680,
      height: 262,
      radius: 26,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: GREEN, width: 3, opacity: 1 },
      shadow: SHADOW_CARD,
    }),
    t({
      id: 'pr-products-title',
      name: '代表产品标题',
      x: 28,
      y: 18,
      width: 420,
      height: 44,
      text: '代表性产品 · 价格锚点',
      style: { fontSize: 26, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    productHotspot,
  ];

  products.forEach((item, index) => {
    const y = 74 + index * 48;
    productChildren.push(
      shape('roundRect', {
        id: `pr-product-${index + 1}-dot`,
        name: '产品色条',
        x: 28,
        y: y + 6,
        width: 8,
        height: 24,
        radius: 4,
        fill: { type: 'solid', color: item.color, opacity: 1 },
      }),
      t({
        id: `pr-product-${index + 1}-name`,
        name: '产品名称',
        x: 52,
        y,
        width: 230,
        height: 40,
        text: item.name,
        style: { fontSize: 22, fontWeight: 700, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `pr-product-${index + 1}-price`,
        name: '产品价格',
        x: 290,
        y,
        width: 170,
        height: 40,
        text: item.price,
        style: { fontSize: 22, fontWeight: 800, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `pr-product-${index + 1}-tag`,
        name: '产品定位',
        x: 468,
        y,
        width: 190,
        height: 40,
        text: item.tag,
        style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
    );
  });

  productChildren.push(
    t({
      id: 'pr-products-note',
      name: '价格口径说明',
      x: 28,
      y: 216,
      width: 624,
      height: 34,
      text: '注：价格为 12 城样本均价，仅用于教学示意。',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
  );

  const productPanel = group(productChildren, {
    id: 'pr-products',
    name: '代表产品面板',
    x: 1120,
    y: 650,
    width: 680,
    height: 262,
  });
  animate(productPanel, 'riseIn', { duration: 400 });

  // 页底一句话结论
  const priceSummary = t({
    id: 'pr-summary',
    name: '价格带品类小结',
    x: 120,
    y: 916,
    width: 1680,
    height: 28,
    text: '一句话结论：10~20 元是主流价格带，水果茶、原叶纯茶与轻乳茶最受欢迎；点击翻转卡查看高端与平价打法。',
    style: { fontSize: 17, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  add(p, priceDonut, categoryBar, premiumFlip, valueFlip, productPanel, priceSummary);
  animate(priceSummary, 'fadeIn', { startMode: 'delay', delay: 1060, duration: 360 });
  addFooter(p, 'pr', '04 / 30 · 价格带与品类', {
    prevPageId: 'tea-market',
    nextPageId: 'tea-persona',
    nextLabel: '下一页：人群画像',
  });

  // 页面级交互：记录浏览进度，快捷键 1 下一页 / 2 回市场页 / F 全屏
  interact(p, 'pageEnter', [act.wait(250), act.setVar('tea_last_page', 'price')]);
  interact(p, 'keyDown', [act.goto('tea-persona')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-market')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 3,
    script:
      '价格带与品类这一页回答“消费者愿意花多少钱、爱喝什么”。环形图显示 10—15 元与 15—20 元是主流价格带，合计约占 65%；横向条形图显示水果茶、原叶纯茶与轻乳茶是最受欢迎的三大品类。两张翻转卡片对比高端策略与平价策略，点击可翻面查看各自打法；右侧面板用热点标注了高端、平价与健康三类代表产品的价格锚点。讲解时可以先问大家平时点单的价位，再回到图上看 10—20 元区间为什么最拥挤。以上数据均为示例调研。',
    goal: '读懂主流价格带与品类偏好，理解高端、平价与健康三类价格锚点背后的打法差异。',
    points: [
      '价格带结构：10 元以下约 16%、10—15 元约 34%、15—20 元约 31%、20 元以上约 19%，主流集中在 10—20 元。',
      '品类偏好：水果茶 68%、原叶纯茶 56%、轻乳茶 52% 位居前三，茶咖混搭与经典奶茶紧随其后。',
      '高端打法：20 元以上靠真材实料、联名限定与第三空间，客单价 24~32 元，支撑来自会员与体验。',
      '平价打法：8~14 元靠标准化供应链、高频上新与门店密度，通过出杯效率与校园商圈复购盈利。',
    ],
    question: '如果你要新开一家门店，会选择 10~15 元还是 20 元以上？请说出对应的人群与场景理由。',
    answer: '参考思路：选 10~15 元，对应学生党与社区高频需求，靠出杯效率与门店密度；选 20 元以上，对应白领与商圈社交，靠真果现制、联名与空间体验支撑客单价。',
    operation: '点击两张翻转卡片分别翻看高端策略与平价策略的打法拆解；点击右侧面板的「代表产品」热点查看三类价格锚点；按 1 进入人群画像页，按 2 回市场规模页，按 F 全屏。',
    transition: '价格带告诉我们“花多少钱”，但同一价位背后是不同的人群理由。接下来用四个按钮切换四类典型人群。',
  });
  return p;
}

// ================================================================
// 05 人群画像（核心互动）
// ================================================================
interface PersonaSpec {
  key: string;
  name: string;
  tag: string;
  accent: string;
  accentInk: string;
  iconName: string;
  share: string;
  price: string;
  freq: string;
  motive: string;
  motiveNote: string;
  quote: string;
  repurchase: number;
  barColor: string;
  barColor2: string;
  toast: string;
}

const PERSONAS: PersonaSpec[] = [
  {
    key: 'student',
    name: '学生党',
    tag: '校园里的快乐水',
    accent: CORAL,
    accentInk: GREEN,
    iconName: 'graduationCap',
    share: '26%',
    price: '15~20 元',
    freq: '每周 2.4 杯',
    motive: '好喝不贵',
    motiveNote: '拍照分享，同学拼单',
    quote: '“下课和室友拼单，颜值高、价格不心疼。”',
    repurchase: 78,
    barColor: CORAL,
    barColor2: YELLOW,
    toast: '已切换到 学生党 · 关键词：好喝不贵、能拍照',
  },
  {
    key: 'white',
    name: '白领',
    tag: '续命提神的刚需',
    accent: GREEN,
    accentInk: CREAM,
    iconName: 'briefcase',
    share: '34%',
    price: '22~28 元',
    freq: '每周 3.1 杯',
    motive: '提神解压',
    motiveNote: '品质稳定，出杯要快',
    quote: '“上午一杯茶咖，是进入工作状态的开关。”',
    repurchase: 86,
    barColor: GREEN,
    barColor2: '#2A8C7F',
    toast: '已切换到 白领 · 关键词：提神、品质、出杯快',
  },
  {
    key: 'mom',
    name: '宝妈',
    tag: '少糖也要好喝',
    accent: YELLOW,
    accentInk: GREEN,
    iconName: 'heart',
    share: '22%',
    price: '16~22 元',
    freq: '每周 1.6 杯',
    motive: '少糖安心',
    motiveNote: '亲子共享，配料干净',
    quote: '“带娃逛街来一杯少糖鲜果茶，解渴没负担。”',
    repurchase: 74,
    barColor: '#D99A00',
    barColor2: CORAL,
    toast: '已切换到 宝妈 · 关键词：少糖、安心、可分享',
  },
  {
    key: 'health',
    name: '健康控',
    tag: '成分党与轻负担',
    accent: TEAL,
    accentInk: CREAM,
    iconName: 'leaf',
    share: '18%',
    price: '18~24 元',
    freq: '每周 2.0 杯',
    motive: '原叶控糖',
    motiveNote: '0 卡糖，真茶底',
    quote: '“先看配料表，0 卡糖和原叶茶底才愿意复购。”',
    repurchase: 81,
    barColor: TEAL,
    barColor2: GREEN,
    toast: '已切换到 健康控 · 关键词：原叶、控糖、看配料',
  },
];

function personaCardNode(spec: PersonaSpec, index: number): { group: GroupNode; progressClipId: string } {
  const progressId = `ps-card-${index + 1}-bar`;
  const bar = progress({
    id: progressId,
    name: `${spec.name}复购意愿进度条`,
    x: 520,
    y: 410,
    width: 1120,
    height: 36,
    value: spec.repurchase,
    orientation: 'horizontal',
    trackColor: '#EDE4C7',
    fillColor: spec.barColor,
    fillColor2: spec.barColor2,
    radius: 18,
    showLabel: true,
    labelColor: GREEN,
    fontSize: 28,
    labelPosition: 'right',
  });
  const clip = animate(bar, 'barFill', { trigger: 'manual', duration: 900 });

  const statBlocks = [
    { label: '客单价', value: spec.price, note: '单杯实付均价', tint: '#FFF1BF' },
    { label: '消费频次', value: spec.freq, note: '近 30 天购买频次', tint: '#FFE2D6' },
    { label: '核心动机', value: spec.motive, note: spec.motiveNote, tint: '#E4F2EC' },
  ];

  const children: SceneNode[] = [
    shape('roundRect', {
      id: `ps-card-${index + 1}-bg`,
      name: '画像卡底',
      x: 0,
      y: 0,
      width: 1680,
      height: 544,
      radius: 36,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: GREEN, width: 4, opacity: 1 },
      shadow: SHADOW_CARD,
    }),
    shape('roundRect', {
      id: `ps-card-${index + 1}-panel`,
      name: '画像色块',
      x: 0,
      y: 0,
      width: 460,
      height: 544,
      radius: 36,
      fill: { type: 'solid', color: spec.accent, opacity: 1 },
    }),
    shape('rect', {
      id: `ps-card-${index + 1}-panel-flat`,
      name: '画像色块平边',
      x: 400,
      y: 0,
      width: 60,
      height: 544,
      fill: { type: 'solid', color: spec.accent, opacity: 1 },
    }),
    shape('ellipse', {
      id: `ps-card-${index + 1}-orb`,
      name: '色块装饰圆',
      x: 280,
      y: 24,
      width: 220,
      height: 220,
      fill: { type: 'solid', color: CREAM, opacity: 0.18 },
    }),
    icon({
      id: `ps-card-${index + 1}-icon`,
      name: '人群图标',
      x: 44,
      y: 44,
      width: 84,
      height: 84,
      icon: spec.iconName,
      color: GREEN,
      strokeWidth: 2,
      background: { type: 'solid', color: CREAM, opacity: 1 },
      radius: 26,
    }),
    t({
      id: `ps-card-${index + 1}-name`,
      name: '人群名称',
      x: 44,
      y: 156,
      width: 380,
      height: 92,
      text: spec.name,
      style: {
        fontSize: 64,
        fontWeight: 900,
        color: spec.accentInk,
        lineHeight: 1.15,
        valign: 'middle',
        wrap: false,
      },
    }),
    t({
      id: `ps-card-${index + 1}-tag`,
      name: '人群标签',
      x: 44,
      y: 258,
      width: 380,
      height: 76,
      text: spec.tag,
      style: {
        fontSize: 26,
        fontWeight: 700,
        color: spec.accentInk,
        lineHeight: 1.45,
        wrap: true,
      },
    }),
    t({
      id: `ps-card-${index + 1}-share`,
      name: '样本占比',
      x: 44,
      y: 452,
      width: 300,
      height: 50,
      text: `样本占比 ${spec.share}`,
      padding: 8,
      radius: 25,
      background: { type: 'solid', color: CREAM, opacity: 1 },
      style: {
        fontSize: 24,
        fontWeight: 800,
        color: GREEN,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    }),
  ];

  statBlocks.forEach((stat, statIndex) => {
    const x = 520 + statIndex * 384;
    children.push(
      shape('roundRect', {
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-bg`,
        name: '指标块底',
        x,
        y: 44,
        width: 352,
        height: 140,
        radius: 24,
        fill: { type: 'solid', color: stat.tint, opacity: 1 },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-label`,
        name: '指标名称',
        x: x + 24,
        y: 54,
        width: 304,
        height: 34,
        text: stat.label,
        style: { fontSize: 20, fontWeight: 700, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-value`,
        name: '指标数值',
        x: x + 24,
        y: 88,
        width: 304,
        height: 54,
        text: stat.value,
        style: { fontSize: 36, fontWeight: 900, color: GREEN, lineHeight: 1.2, valign: 'middle', wrap: false },
      }),
      t({
        id: `ps-card-${index + 1}-stat-${statIndex + 1}-note`,
        name: '指标说明',
        x: x + 24,
        y: 142,
        width: 304,
        height: 32,
        text: stat.note,
        style: { fontSize: 20, fontWeight: 600, color: '#6B7861', lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
    );
  });

  children.push(
    shape('roundRect', {
      id: `ps-card-${index + 1}-quote-bg`,
      name: '用户原话底',
      x: 520,
      y: 206,
      width: 1120,
      height: 136,
      radius: 24,
      fill: { type: 'solid', color: '#FFF2CC', opacity: 1 },
    }),
    shape('roundRect', {
      id: `ps-card-${index + 1}-quote-bar`,
      name: '用户原话强调条',
      x: 520,
      y: 226,
      width: 8,
      height: 96,
      radius: 4,
      fill: { type: 'solid', color: CORAL, opacity: 1 },
    }),
    t({
      id: `ps-card-${index + 1}-quote-label`,
      name: '用户原话标签',
      x: 552,
      y: 216,
      width: 200,
      height: 32,
      text: '用户原话',
      style: { fontSize: 20, fontWeight: 800, color: '#A85338', lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    t({
      id: `ps-card-${index + 1}-quote`,
      name: '用户原话',
      x: 552,
      y: 250,
      width: 1040,
      height: 78,
      text: spec.quote,
      style: {
        fontSize: 28,
        fontWeight: 600,
        color: GREEN,
        lineHeight: 1.45,
        wrap: true,
      },
    }),
    t({
      id: `ps-card-${index + 1}-repurchase-label`,
      name: '复购意愿标签',
      x: 520,
      y: 358,
      width: 220,
      height: 42,
      text: '复购意愿',
      style: { fontSize: 26, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    t({
      id: `ps-card-${index + 1}-repurchase-caption`,
      name: '复购意愿说明',
      x: 744,
      y: 362,
      width: 420,
      height: 34,
      text: '未来 3 个月仍会购买',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
    bar,
    t({
      id: `ps-card-${index + 1}-repurchase-note`,
      name: '复购意愿口径',
      x: 520,
      y: 458,
      width: 1120,
      height: 34,
      text: '复购意愿 = 很愿意 + 比较愿意的比例（示例调研，每类约 600 份）',
      style: { fontSize: 20, fontWeight: 600, color: '#6B7861', lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
  );

  const card = group(children, {
    id: `ps-card-${index + 1}`,
    name: `${spec.name}画像卡`,
    x: 120,
    y: 282,
    width: 1680,
    height: 544,
    visible: false,
  });

  return { group: card, progressClipId: clip.id };
}

function personaPage(): Page {
  const p = page(
    'tea-persona',
    '人群画像',
    { type: 'gradient', color: CREAM, color2: '#FFF6DE', angle: 135 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'ps-bg-circle',
      name: '明黄背景圆',
      x: 1460,
      y: 20,
      width: 360,
      height: 360,
      fill: { type: 'solid', color: YELLOW, opacity: 0.6 },
    }),
    ...polka('ps', [
      { x: 64, y: 120, size: 32, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 30, color: GREEN, opacity: 0.18 },
      { x: 54, y: 880, size: 42, color: GREEN, opacity: 0.16 },
      { x: 990, y: 70, size: 22, color: CORAL, opacity: 0.25 },
    ]),
  );

  addHeader(p, 'ps', '04 / PERSONA LAB', '人群画像：一杯茶背后的四种理由', {
    titleWidth: 1320,
    sticker: { text: '示例调研 · 教学示意', x: 1480, y: 84, width: 320, bg: CORAL, color: GREEN, rotation: -1.5 },
  });

  // 动态文本：随变量显示当前人群
  const currentPill = t({
    id: 'ps-current',
    name: '当前人群动态文本',
    x: 1180,
    y: 204,
    width: 620,
    height: 64,
    text: '当前人群：{{personaName|学生党}} · {{personaTag|校园里的快乐水}}',
    padding: 16,
    radius: 32,
    background: { type: 'solid', color: GREEN, opacity: 1 },
    style: {
      fontSize: 24,
      fontWeight: 800,
      color: CREAM,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  animate(currentPill, 'riseIn', { duration: 400 });

  // 四个人群切换按钮
  const personaButtons: ButtonNode[] = PERSONAS.map((spec, index) =>
    pillButton({
      id: `ps-btn-${spec.key}`,
      name: `切换${spec.name}按钮`,
      label: spec.name,
      x: 120 + index * 258,
      y: 204,
      width: 240,
      height: 64,
      tone: 'outline',
      icon: spec.iconName,
      iconPosition: 'left',
      fontSize: 26,
      radius: 32,
      paddingX: 18,
    }),
  );
  personaButtons.forEach((button, index) => {
    if (index === 0) {
      animate(button, 'riseIn', { duration: 400 });
    } else {
      animate(button, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 400 });
    }
  });

  // 初始占位卡
  const placeholder = group(
    [
      shape('roundRect', {
        id: 'ps-placeholder-bg',
        name: '占位卡底',
        x: 0,
        y: 0,
        width: 1680,
        height: 544,
        radius: 36,
        fill: { type: 'solid', color: '#FFF6D8', opacity: 1 },
        stroke: { color: '#D9C16F', width: 3, opacity: 1 },
      }),
      icon({
        id: 'ps-placeholder-icon',
        name: '占位图标',
        x: 792,
        y: 118,
        width: 96,
        height: 96,
        icon: 'users',
        color: GREEN,
        strokeWidth: 2,
        background: { type: 'solid', color: YELLOW, opacity: 1 },
        radius: 28,
      }),
      t({
        id: 'ps-placeholder-title',
        name: '占位标题',
        x: 140,
        y: 252,
        width: 1400,
        height: 66,
        text: '选一个人群，看看他们为什么为一杯茶买单',
        style: {
          fontSize: 40,
          fontWeight: 900,
          color: GREEN,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.25,
          wrap: false,
        },
      }),
      t({
        id: 'ps-placeholder-sub',
        name: '占位说明',
        x: 140,
        y: 340,
        width: 1400,
        height: 44,
        text: '点击上方四个按钮，切换学生党 / 白领 / 宝妈 / 健康控的画像卡',
        style: {
          fontSize: 24,
          fontWeight: 600,
          color: MUTED_LIGHT,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.3,
          wrap: false,
        },
      }),
    ],
    {
      id: 'ps-placeholder',
      name: '人群画像占位卡',
      x: 120,
      y: 282,
      width: 1680,
      height: 544,
    },
  );
  animate(placeholder, 'riseIn', { duration: 440 });

  // 四张画像卡初始隐藏
  const cards = PERSONAS.map((spec, index) => personaCardNode(spec, index));

  // 四张切换反馈贴纸初始隐藏
  const toasts = PERSONAS.map((spec, index) => {
    const toast = t({
      id: `ps-toast-${spec.key}`,
      name: `${spec.name}切换反馈`,
      x: 340,
      y: 842,
      width: 1240,
      height: 50,
      text: spec.toast,
      padding: 8,
      radius: 25,
      background: { type: 'solid', color: YELLOW, opacity: 1 },
      style: {
        fontSize: 22,
        fontWeight: 800,
        color: GREEN,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.3,
        wrap: false,
      },
      visible: false,
    });
    return toast;
  });

  const cardIds = cards.map((item) => item.group.id);
  const toastIds = toasts.map((item) => item.id);

  // 人群口径热点：悬停在提示条右侧的空白区，不遮挡画像卡与切换反馈
  const shareHotspot = hotspot({
    id: 'ps-hs-share',
    name: '人群样本口径热点',
    x: 1616,
    y: 840,
    width: 48,
    height: 48,
    label: '人群口径',
    tip: '每类人群约 600 份样本，四类占比合计 100%：白领 34%、学生党 26%、宝妈 22%、健康控 18%；复购意愿为“很愿意 + 比较愿意”的比例（示例调研）。',
    color: GREEN,
    labelColor: GREEN,
    labelPosition: 'bottom',
    pulse: true,
    tipWidth: 330,
  });
  animate(shareHotspot, 'zoomIn', { startMode: 'delay', delay: 1020, duration: 320 });

  // 页底切换逻辑说明
  const personaSummary = t({
    id: 'ps-summary',
    name: '人群切换逻辑说明',
    x: 120,
    y: 906,
    width: 1480,
    height: 30,
    text: '切换逻辑：点击按钮写入 persona 变量 → 显隐画像卡 → 播放复购进度条 → 等待 200 毫秒 → 条件分支显示反馈贴纸。',
    style: { fontSize: 17, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  // 按钮交互：setVar + 显隐画像卡 + 播放进度条 + wait/branch 切换反馈
  personaButtons.forEach((button, index) => {
    const spec = PERSONAS[index];
    const card = cards[index];
    const toast = toasts[index];
    const actions: Action[] = [
      act.setVar('persona', spec.key),
      act.setVar('personaName', spec.name),
      act.setVar('personaTag', spec.tag),
      ...cardIds.map((id) => act.hide(id, 'fade')),
      act.show(card.group.id, 'rise'),
      act.play(`ps-card-${index + 1}-bar`, card.progressClipId),
      ...toastIds.map((id) => act.hide(id, 'fade')),
      act.hide('ps-placeholder', 'fade'),
      act.wait(200),
      act.branch(when('persona', 'eq', spec.key), [act.show(toast.id, 'pop')], [act.hide(toast.id, 'fade')]),
    ];
    interact(button, 'click', actions);
  });

  add(
    p,
    currentPill,
    ...personaButtons,
    placeholder,
    ...cards.map((item) => item.group),
    ...toasts,
    shareHotspot,
    personaSummary,
  );
  animate(personaSummary, 'fadeIn', { startMode: 'delay', delay: 1120, duration: 360 });
  addFooter(p, 'ps', '05 / 30 · 人群画像', {
    prevPageId: 'tea-price',
    nextPageId: 'tea-scene',
    nextLabel: '下一页：消费动机与场景',
  });

  // 页面级交互：记录浏览进度，H 开关人群口径热点，1 进入场景页，点击空白恢复热点显示
  interact(p, 'pageEnter', [act.wait(250), act.setVar('tea_last_page', 'persona')]);
  interact(p, 'keyDown', [act.toggle('ps-hs-share', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('tea-scene')], { key: '1' });
  interact(p, 'backgroundClick', [act.show('ps-hs-share', 'fade')]);

  richNotes(p, {
    minutes: 4,
    script:
      '这一页是互动核心：四类典型人群分别对应不同的价格敏感度、消费频次与复购理由。请依次点击“学生党、白领、宝妈、健康控”四个按钮，观察顶部动态文本、画像卡与复购意愿进度条的变化。每次切换会写入 persona 变量，并在等待 200 毫秒后通过条件分支显示对应的切换反馈贴纸。讲解时重点对比白领的高频高客单与宝妈的少糖安心诉求：白领每周 3.1 杯、客单价 22~28 元，复购意愿 86%；宝妈每周 1.6 杯，但更看重配料干净与亲子共享。所有数据均为示例调研，每类人群约 600 份样本，可点击右下角的“人群口径”热点查看说明。',
    goal: '通过按钮切换与动态文本联动，对比四类典型人群的价格敏感度、消费频次与核心复购理由。',
    points: [
      '学生党：样本占比 26%，客单价 15~20 元，每周 2.4 杯，核心动机是“好喝不贵、能拍照分享”。',
      '白领：样本占比 34%，客单价 22~28 元，每周 3.1 杯，复购意愿 86%，看重提神、品质稳定与出杯速度。',
      '宝妈与健康控：宝妈重少糖安心与亲子共享（22%）；健康控重原叶茶底与控糖配料（18%），复购意愿 81%。',
      '交互逻辑：点击按钮依次执行 setVariable（persona / personaName / personaTag）→ 显隐画像卡 → 播放复购进度条 → wait 200ms → branch 显示对应反馈贴纸。',
    ],
    question: '白领客单价最高、消费频次也最高，为什么复购意愿反而没有健康控高？',
    answer: '白领选择多、品牌切换成本低，提神需求容易被咖啡或其他茶饮替代；健康控一旦认准原叶茶底与配料表，决策更稳定，因此复购意愿更高。',
    operation: '依次点击“学生党 / 白领 / 宝妈 / 健康控”四个按钮，观察动态文本、画像卡、复购进度条与底部反馈贴纸；点击右下角「人群口径」热点查看样本占比口径；按 H 可暂时隐藏热点，点击空白画布恢复显示，按 1 进入消费动机与场景页。',
    transition: '人群画出了“谁在买”，接下来看“在什么时刻、为了什么而买”，以及不同场景愿意付出多少价格。',
  });
  return p;
}

// ================================================================
// 06 消费动机与场景
// ================================================================
function scenePage(): Page {
  const p = page(
    'tea-scene',
    '消费动机与场景',
    { type: 'gradient', color: CREAM, color2: '#FFF2CC', angle: 135 },
    { type: 'slideRight', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'sc-bg-circle',
      name: '明黄背景圆',
      x: 1510,
      y: 24,
      width: 340,
      height: 340,
      fill: { type: 'solid', color: YELLOW, opacity: 0.55 },
    }),
    shape('ellipse', {
      id: 'sc-bg-ring',
      name: '装饰圆环',
      x: 44,
      y: 760,
      width: 200,
      height: 200,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: GREEN, width: 10, opacity: 0.16 },
    }),
    ...polka('sc', [
      { x: 66, y: 120, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1020, y: 84, size: 22, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 28, color: GREEN, opacity: 0.16 },
      { x: 1080, y: 932, size: 26, color: CORAL, opacity: 0.22 },
    ]),
  );

  addHeader(p, 'sc', '05 / MOTIVATION & OCCASION', '消费动机与场景：一杯茶在什么时刻被需要', {
    titleWidth: 1320,
    sticker: { text: '示例调研 · 教学示意', x: 1460, y: 84, width: 340, bg: GREEN, color: YELLOW, rotation: 1.5 },
  });

  // 购买动机横向条形图
  const motiveBar = chart({
    id: 'sc-hbar',
    name: '购买动机横向条形图',
    x: 120,
    y: 204,
    width: 800,
    height: 400,
    chartType: 'hbar',
    title: '购买动机 Top 6（选择率 %，示例）',
    categories: ['口味好喝', '提神醒脑', '社交分享', '情绪疗愈', '健康低糖', '性价比'],
    series: [
      {
        name: '选择率',
        values: [72, 48, 41, 38, 35, 30],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 80,
      smooth: false,
      valueSuffix: '%',
      fontSize: 17,
      titleSize: 24,
      barRadius: 10,
      background: PAPER,
      radius: 28,
      padding: 24,
    },
  });
  animate(motiveBar, 'chartReveal', { startMode: 'delay', delay: 600, duration: 1000 });

  // 健康低糖热点
  const healthHotspot = hotspot({
    id: 'sc-hs-health',
    name: '健康低糖热点',
    x: 856,
    y: 216,
    width: 52,
    height: 52,
    label: '健康低糖',
    tip: '健康低糖选择率 35%，在 25~35 岁女性中升至 52%；无糖 / 少糖选项已成为点单标配（示例数据）。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  animate(healthHotspot, 'zoomIn', { startMode: 'withPrev', delay: 800, duration: 320 });

  // 场景对比表格
  const sceneTable = table({
    id: 'sc-table',
    name: '消费场景对比表',
    x: 960,
    y: 204,
    width: 840,
    height: 400,
    columns: ['场景', '频次', '客单价', '偏好品类', '备注'],
    rows: [
      ['办公室', '2.8 次/周', '18~25 元', '茶咖/轻乳茶', '上午提神'],
      ['逛街', '1.9 次/周', '15~22 元', '鲜果茶', '边走边喝'],
      ['社交', '1.5 次/周', '20~28 元', '联名限定', '拍照分享'],
      ['居家', '1.2 次/周', '12~18 元', '瓶装/袋泡', '囤货到家'],
    ],
    columnWeights: [0.85, 1.0, 1.0, 1.2, 1.25],
    style: {
      headerBg: GREEN,
      headerColor: YELLOW,
      rowBg: PAPER,
      altRowBg: '#FFF4D6',
      borderColor: '#E8DDB8',
      borderWidth: 1,
      textColor: INK,
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 14,
      rowHeight: 86,
      headerHeight: 56,
      radius: 22,
      align: 'left',
    },
  });
  animate(sceneTable, 'riseIn', { duration: 440 });

  // 场景洞察标签页
  const sceneTabs = tabs({
    id: 'sc-tabs',
    name: '场景洞察标签页',
    x: 120,
    y: 618,
    width: 1680,
    height: 286,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'sc-tab-1',
        label: '办公室',
        icon: 'briefcase',
        title: '办公室：上午 10 点的续命刚需',
        body: '茶咖与轻乳茶最受欢迎，客单价 18~25 元；拼单免配送费与会员券显著提升工作日复购。',
      },
      {
        id: 'sc-tab-2',
        label: '社交打卡',
        icon: 'share',
        title: '社交场景：一杯茶也是社交货币',
        body: '联名杯套、限定周边与高颜值包装带动拍照分享；周末下午 2—5 点是社交订单高峰。',
      },
      {
        id: 'sc-tab-3',
        label: '即时到家',
        icon: 'send',
        title: '即时零售：把茶馆搬进客厅',
        body: '外卖与即时配送占比升至 31%；居家场景偏爱瓶装、袋泡与大容量分享装，囤货属性明显。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: '#E6D9B5',
      tabBg: '#F3E8C6',
      activeTabColor: GREEN,
      tabColor: '#6E7558',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 20,
      titleSize: 28,
      tabSize: 20,
    },
  });
  animate(sceneTabs, 'riseIn', { duration: 440 });

  // 页底场景结论小结
  const sceneSummary = t({
    id: 'sc-summary',
    name: '场景结论小结',
    x: 120,
    y: 914,
    width: 1680,
    height: 28,
    text: '场景结论：办公室做效率与拼单，社交场景做联名与话题，即时到家做囤货装与履约速度；健康低糖是复购的隐性门槛。',
    style: { fontSize: 17, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  add(p, motiveBar, healthHotspot, sceneTable, sceneTabs, sceneSummary);
  animate(sceneSummary, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 360 });
  addFooter(p, 'sc', '06 / 30 · 消费动机与场景', {
    prevPageId: 'tea-persona',
    nextPageId: 'tea-sceneprice',
    nextLabel: '下一页：场景与价格带',
  });

  // 页面级交互：记录浏览进度，快捷键 1 进入场景价格带页 / 2 回人群页 / F 全屏
  interact(p, 'pageEnter', [act.wait(250), act.setVar('tea_last_page', 'scene')]);
  interact(p, 'keyDown', [act.goto('tea-sceneprice')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-persona')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 3,
    script:
      '消费动机与场景页先看“为什么买”：口味好喝仍是第一动机，选择率约 72%，提神醒脑与社交分享紧随其后；健康低糖虽排第五，但在年轻女性中快速上升，可点击热点查看。右侧表格横向对比办公室、逛街、社交、居家四类场景的频次、客单价与偏好品类：办公室每周 2.8 次、客单价 18~25 元；社交场景客单价最高，达到 20~28 元。下方标签页补充三类场景洞察：办公室看重效率与拼单，社交场景看重颜值与限定，即时到家则带来瓶装与分享装机会。',
    goal: '理解消费者“为什么买”的动机排序，以及办公室、社交、即时到家三类核心场景的差异。',
    points: [
      '动机排序：口味好喝 72% 排第一，提神醒脑 48%、社交分享 41% 紧随其后，健康低糖 35% 在年轻女性中升至 52%。',
      '场景对比：办公室高频（2.8 次/周）且客单价 18~25 元；社交场景客单价最高（20~28 元），但频次只有 1.5 次/周。',
      '即时到家：外卖与即时配送占比升至 31%，居家场景偏爱瓶装、袋泡与大容量分享装。',
      '场景打法：办公室做拼单与效率，社交场景做联名与话题，即时到家做囤货装与履约速度。',
    ],
    question: '健康低糖的选择率只有 35%，是不是说明消费者其实不在乎健康？',
    answer: '不是。健康是“隐性门槛”而不是“显性第一理由”：口味仍然决定第一次购买，但一旦做不好少糖与原叶茶底，会直接影响复购与口碑；在 25~35 岁女性中健康低糖选择率已升至 52%。',
    operation: '点击「健康低糖」热点查看分人群数据；点击右侧表格对比四类场景；点击下方标签页依次查看办公室、社交打卡与即时到家的场景洞察；按 1 进入新增的消费场景与价格带页，按 2 回人群画像页，按 F 全屏。',
    transition: '把动机再往前推一步：同一杯茶，在不同的价格带和消费场景里，会被赋予完全不同的价值。下一页我们把场景与价格带放在一张图上对照。',
  });
  return p;
}

// ================================================================
// 08 竞争格局
// ================================================================
function rivalPage(): Page {
  const p = page(
    'tea-rival',
    '竞争格局',
    { type: 'gradient', color: CREAM, color2: '#FFF0C2', angle: 135 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('roundRect', {
      id: 'rv-bg-block',
      name: '背景色块',
      x: 1480,
      y: 34,
      width: 320,
      height: 320,
      radius: 64,
      rotation: -8,
      fill: { type: 'solid', color: YELLOW, opacity: 0.4 },
    }),
    ...polka('rv', [
      { x: 62, y: 120, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1030, y: 82, size: 24, color: CORAL, opacity: 0.26 },
      { x: 1840, y: 620, size: 28, color: CORAL, opacity: 0.24 },
      { x: 58, y: 900, size: 40, color: GREEN, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'rv', '07 / COMPETITIVE LANDSCAPE', '竞争格局：头部品牌如何占据心智', {
    titleWidth: 1280,
    sticker: { text: '匿名化对比 · 示例数据', x: 1450, y: 84, width: 350, bg: YELLOW, color: GREEN, rotation: -1.5 },
  });

  // 头部品牌对比表格（匿名化 + 示例）
  const rivalTable = table({
    id: 'rv-table',
    name: '头部品牌对比表',
    x: 120,
    y: 204,
    width: 1000,
    height: 280,
    columns: ['品牌类型', '价格带', '门店规模', '招牌品类', '城市布局'],
    rows: [
      ['A · 鲜果高端', '22~32 元', '6,800 家', '鲜果茶/茶咖', '一二线为主'],
      ['B · 轻乳茶新贵', '15~22 元', '4,200 家', '轻乳茶', '新一线扩张'],
      ['C · 平价街边', '8~14 元', '12,500 家', '柠檬茶/奶茶', '下沉市场'],
      ['D · 区域深耕', '12~20 元', '3,600 家', '地方特色茶', '区域密集'],
    ],
    columnWeights: [1.2, 0.9, 0.9, 1.1, 1.2],
    style: {
      headerBg: GREEN,
      headerColor: YELLOW,
      rowBg: PAPER,
      altRowBg: '#FFF4D6',
      borderColor: '#E8DDB8',
      borderWidth: 1,
      textColor: INK,
      fontSize: 20,
      headerFontSize: 20,
      paddingX: 14,
      rowHeight: 58,
      headerHeight: 48,
      radius: 20,
      align: 'left',
    },
  });
  animate(rivalTable, 'riseIn', { duration: 440 });

  // 门店规模柱状图
  const storeBar = chart({
    id: 'rv-bar',
    name: '门店规模柱状图',
    x: 1140,
    y: 204,
    width: 660,
    height: 280,
    chartType: 'bar',
    title: '门店规模（家，示例）',
    categories: ['C 平价', 'A 高端', 'B 轻乳茶', 'D 区域'],
    series: [
      {
        name: '门店数',
        values: [12500, 6800, 4200, 3600],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: null,
      smooth: false,
      fontSize: 15,
      titleSize: 22,
      padding: 20,
      barRadius: 10,
      background: PAPER,
      radius: 24,
    },
  });
  animate(storeBar, 'chartReveal', { duration: 1000 });

  // 品牌 / 人群心智雷达图
  const radarChart = chart({
    id: 'rv-radar',
    name: '品牌心智雷达图',
    x: 120,
    y: 500,
    width: 480,
    height: 414,
    chartType: 'radar',
    title: '品牌心智雷达（示例）',
    categories: ['口味', '价格', '健康', '社交', '便利'],
    series: [
      { name: '高端 A', values: [8.6, 5.8, 7.2, 8.9, 7.8], color: CORAL },
      { name: '平价 C', values: [7.2, 9.3, 6.1, 7.4, 8.8], color: GREEN },
    ],
    options: {
      ...lightChartBase,
      palette: [CORAL, GREEN],
      showValues: false,
      showLegend: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 10,
      smooth: false,
      radarShape: 'polygon',
      fontSize: 16,
      titleSize: 22,
      padding: 20,
      background: PAPER,
      radius: 24,
    },
  });
  animate(radarChart, 'chartReveal', { startMode: 'delay', delay: 950, duration: 1000 });

  // 人群 ↔ 核心需求连线配对
  const demandMatching = matching({
    id: 'rv-matching',
    name: '人群需求连线配对',
    x: 616,
    y: 500,
    width: 704,
    height: 414,
    prompt: '把人群与他们的核心需求连起来',
    leftTitle: '人群',
    rightTitle: '核心需求',
    pairs: [
      { id: 'rv-pair-1', left: '学生党', right: '好喝不贵，拍照能出片' },
      { id: 'rv-pair-2', left: '白领', right: '提神稳品质，出杯要快' },
      { id: 'rv-pair-3', left: '宝妈', right: '少糖少添加，亲子能共享' },
      { id: 'rv-pair-4', left: '健康控', right: '原叶真茶底，控糖看配料' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: '',
    explanation: '学生党重性价比与分享，白领重效率与品质，宝妈重少糖与安心，健康控重配料与控糖。',
    correctText: '茶饮配对全中！',
    wrongText: '有配对不正确，再想想各类人群的核心诉求。',
    style: {
      promptColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      activeColor: YELLOW_LIGHT,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: GREEN,
      fontSize: 20,
      radius: 16,
    },
  });
  animate(demandMatching, 'riseIn', { startMode: 'delay', delay: 1050, duration: 480 });

  // 品牌打法速读卡（含热点）
  const brandHotspot = hotspot({
    id: 'rv-hs-brand',
    name: '品牌打法热点',
    x: 384,
    y: 18,
    width: 52,
    height: 52,
    label: '品牌打法',
    tip: '高端 A 以联名与空间体验锚定 22~32 元价格带；平价 C 用 8~14 元与 12,500 家门店密度筑起规模壁垒；轻乳茶 B 靠大单品与高频上新抢占新一线。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  const insightGroup = group(
    [
      shape('roundRect', {
        id: 'rv-insight-bg',
        name: '打法速读卡底',
        x: 0,
        y: 0,
        width: 460,
        height: 200,
        radius: 26,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
        stroke: { color: '#2D6B65', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'rv-insight-title',
        name: '打法速读标题',
        x: 28,
        y: 18,
        width: 300,
        height: 44,
        text: '品牌打法速读',
        style: { fontSize: 26, fontWeight: 900, color: YELLOW, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      brandHotspot,
      t({
        id: 'rv-insight-line-1',
        name: '高端打法',
        x: 28,
        y: 78,
        width: 408,
        height: 34,
        text: '· 高端系：联名 + 空间体验守住高价带',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'rv-insight-line-2',
        name: '平价打法',
        x: 28,
        y: 112,
        width: 408,
        height: 34,
        text: '· 平价系：低价 + 门店密度做规模',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'rv-insight-line-3',
        name: '新贵打法',
        x: 28,
        y: 146,
        width: 408,
        height: 34,
        text: '· 新贵系：大单品 + 高频上新抢心智',
        style: { fontSize: 20, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    ],
    {
      id: 'rv-insight',
      name: '品牌打法速读卡',
      x: 1340,
      y: 500,
      width: 460,
      height: 200,
    },
  );
  animate(insightGroup, 'riseIn', { duration: 440 });

  // 展开机会按钮与提示
  const openButton = pillButton({
    id: 'rv-open',
    name: '展开机会按钮',
    label: '展开我们的机会',
    x: 1340,
    y: 714,
    width: 460,
    height: 64,
    tone: 'coral',
    icon: 'sparkles',
    iconPosition: 'left',
    fontSize: 25,
  });
  animate(openButton, 'riseIn', { duration: 360 });

  const openHint = t({
    id: 'rv-open-hint',
    name: '机会提示',
    x: 1340,
    y: 792,
    width: 460,
    height: 48,
    text: '点击展开：人群 × 需求 × 场景的 3 个切入位',
    style: {
      fontSize: 20,
      fontWeight: 600,
      color: MUTED_LIGHT,
      lineHeight: 1.4,
      wrap: true,
    },
  });
  animate(openHint, 'fadeIn', { duration: 260 });

  // 隐藏结论卡：遮罩 + 机会弹层
  const oppBackdrop = shape('rect', {
    id: 'rv-opp-backdrop',
    name: '机会弹层遮罩',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    fill: { type: 'solid', color: GREEN_DEEP, opacity: 0.66 },
    visible: false,
  });

  const closeButton = pillButton({
    id: 'rv-opp-close',
    name: '收起机会弹层按钮',
    label: '收起',
    x: 968,
    y: 34,
    width: 180,
    height: 52,
    tone: 'green',
    icon: 'close',
    iconPosition: 'left',
    fontSize: 22,
  });
  interact(closeButton, 'click', [act.hide('rv-opp', 'zoom'), act.hide('rv-opp-backdrop', 'fade')]);

  const opportunities = [
    {
      badge: CORAL,
      ink: GREEN,
      title: '健康化产品线：把“少糖”做成标准选项',
      desc: '无糖原叶 + 真果现制，覆盖健康控与白领，预计提升复购 6~8 个百分点（示例测算）。',
    },
    {
      badge: YELLOW,
      ink: GREEN,
      title: '校园与下沉市场：用平价小杯型做高频',
      desc: '8~14 元价格带叠加校园与社区网点，承接学生党与价格敏感人群的增量（示例测算）。',
    },
    {
      badge: GREEN,
      ink: CREAM,
      title: '即时零售：把“30 分钟到杯”做成第二门店',
      desc: '上线外卖专属小瓶装与拼单套餐，抓住办公室与居家场景，提升非堂食时段销量（示例测算）。',
    },
  ];

  const oppChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'rv-opp-bg',
      name: '机会弹层底',
      x: 0,
      y: 0,
      width: 1200,
      height: 620,
      radius: 32,
      fill: { type: 'solid', color: CREAM, opacity: 1 },
      stroke: { color: YELLOW, width: 6, opacity: 1 },
      shadow: { enabled: true, color: GREEN_DEEP, blur: 40, offsetX: 0, offsetY: 18, opacity: 0.35 },
    }),
    t({
      id: 'rv-opp-kicker',
      name: '机会弹层眉标',
      x: 52,
      y: 38,
      width: 430,
      height: 42,
      text: 'OUR OPPORTUNITY · 机会清单',
      padding: 8,
      radius: 21,
      background: { type: 'solid', color: CORAL, opacity: 1 },
      style: {
        fontSize: 20,
        fontWeight: 800,
        color: GREEN,
        letterSpacing: 1.5,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
    }),
    closeButton,
    t({
      id: 'rv-opp-title',
      name: '机会弹层标题',
      x: 52,
      y: 98,
      width: 1080,
      height: 58,
      text: '我们的机会：3 个可落地的切入位',
      style: {
        fontSize: 38,
        fontWeight: 900,
        color: GREEN,
        lineHeight: 1.25,
        valign: 'middle',
        wrap: false,
      },
    }),
  ];

  opportunities.forEach((item, index) => {
    const y = 176 + index * 110;
    oppChildren.push(
      shape('roundRect', {
        id: `rv-opp-num-${index + 1}-bg`,
        name: '机会序号底',
        x: 52,
        y: y + 8,
        width: 60,
        height: 60,
        radius: 18,
        fill: { type: 'solid', color: item.badge, opacity: 1 },
      }),
      t({
        id: `rv-opp-num-${index + 1}`,
        name: '机会序号',
        x: 52,
        y: y + 8,
        width: 60,
        height: 60,
        text: `0${index + 1}`,
        style: {
          fontSize: 26,
          fontWeight: 900,
          color: item.ink,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.2,
          wrap: false,
        },
      }),
      t({
        id: `rv-opp-title-${index + 1}`,
        name: '机会标题',
        x: 136,
        y,
        width: 1000,
        height: 46,
        text: item.title,
        style: { fontSize: 27, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `rv-opp-desc-${index + 1}`,
        name: '机会说明',
        x: 136,
        y: y + 46,
        width: 1010,
        height: 36,
        text: item.desc,
        style: { fontSize: 20, fontWeight: 600, color: '#40523F', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    );
  });

  oppChildren.push(
    t({
      id: 'rv-opp-note',
      name: '机会测算说明',
      x: 52,
      y: 514,
      width: 1090,
      height: 34,
      text: '注：以上测算为教学示意，用于说明“人群—需求—场景”的匹配方法。',
      style: { fontSize: 20, fontWeight: 600, color: MUTED_LIGHT, valign: 'middle', wrap: false },
    }),
  );

  const oppGroup = group(oppChildren, {
    id: 'rv-opp',
    name: '机会结论弹层',
    x: 360,
    y: 230,
    width: 1200,
    height: 620,
    visible: false,
  });
  interact(openButton, 'click', [act.show('rv-opp-backdrop', 'fade'), act.show('rv-opp', 'zoom')]);
  interact(openButton, 'doubleClick', [act.audio('tea-asset-chime', false), act.show('rv-opp-backdrop', 'fade'), act.show('rv-opp', 'zoom')]);

  add(
    p,
    rivalTable,
    storeBar,
    radarChart,
    demandMatching,
    insightGroup,
    openButton,
    openHint,
    oppBackdrop,
    oppGroup,
  );
  addFooter(p, 'rv', '08 / 30 · 竞争格局（数据匿名化示意）', {
    prevPageId: 'tea-sceneprice',
    nextPageId: 'tea-brand',
    nextLabel: '下一页：品牌与人群洞察',
  });

  // 页面级交互：Esc / 点击空白收起机会弹层，快捷键 1 进入品牌机会页，F 全屏
  interact(p, 'pageEnter', [act.wait(250), act.setVar('tea_last_page', 'rival')]);
  interact(p, 'keyDown', [act.hide('rv-opp', 'fade'), act.hide('rv-opp-backdrop', 'fade')], { key: 'Escape' });
  interact(p, 'keyDown', [act.goto('tea-brand')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('rv-opp', 'fade'), act.hide('rv-opp-backdrop', 'fade')]);

  richNotes(p, {
    minutes: 3.5,
    script:
      '竞争格局页用四种匿名化品牌类型做对比：高端鲜果系、轻乳茶新贵、平价街边系与区域深耕系，表格给出价格带、门店规模、招牌品类与城市布局，门店柱状图直观显示平价系的规模优势——12,500 家门店，是高端系的近两倍。左下雷达图从口味、价格、健康、社交、便利五个维度对比高端 A 与平价 C：高端在口味与社交上领先，平价在价格与便利上更突出；中间连线配对把四类人群和核心需求连起来，可让现场听众尝试作答。右侧热点解读品牌打法，点击“展开我们的机会”可查看三条行动机会，按 Esc 或点击空白画布可以收起弹层。以上品牌与数据均为教学示例，不代表真实企业。',
    goal: '用匿名化品牌对比与雷达图理解不同价格带玩家的竞争位，并通过连线配对把人群与核心需求对应起来。',
    points: [
      '四类玩家：A 鲜果高端（22~32 元，6,800 家）、B 轻乳茶新贵（15~22 元，4,200 家）、C 平价街边（8~14 元，12,500 家）、D 区域深耕（12~20 元，3,600 家）。',
      '心智雷达：高端 A 在口味（8.6）与社交（8.9）领先；平价 C 在价格（9.3）与便利（8.8）领先，健康维度双方接近。',
      '人群需求：学生党要好喝不贵能出片，白领要提神稳品质出杯快，宝妈要少糖安心，健康控要原叶控糖看配料。',
      '机会弹层：健康化产品线、校园与下沉市场、即时零售三个可落地的切入位。',
    ],
    question: '高端 A 在“价格”维度只有 5.8 分，这是劣势还是策略？为什么它仍然能维持 22~32 元的客单价？',
    answer: '这是主动选择：高端品牌不拼绝对低价，而是靠真果现制、联名限定与空间体验支撑价值感；价格分低不代表卖不动，而是目标客群愿意为口味与社交价值买单。',
    operation: '点击「展开我们的机会」查看三条机会清单，按 Esc 或点击空白画布收起弹层；在中间连线配对中把四类人群与核心需求连起来并点检查；点击「品牌打法」热点查看速读；按 1 进入新增的品牌机会与人群洞察页，按 F 全屏。',
    transition: '看清了别人怎么打，回到我们自己：哪些机会位值得切入？下一页把人群、价格带与场景放在一起，用滑块和排序推导品牌策略。',
  });
  return p;
}

// ================================================================
// 10 趋势与建议
// ================================================================
function trendPage(): Page {
  const p = page(
    'tea-trends',
    '趋势与建议',
    { type: 'gradient', color: GREEN, color2: '#14504C', angle: 135 },
    { type: 'cube', duration: 640, easing: 'easeInOutCubic' },
  );

  // 底层波点与色块
  add(
    p,
    shape('ellipse', {
      id: 'tr-bg-circle-1',
      name: '背景圆 1',
      x: 1500,
      y: 20,
      width: 360,
      height: 360,
      fill: { type: 'solid', color: YELLOW, opacity: 0.14 },
    }),
    shape('ellipse', {
      id: 'tr-bg-circle-2',
      name: '背景圆 2',
      x: 40,
      y: 760,
      width: 240,
      height: 240,
      fill: { type: 'solid', color: CORAL, opacity: 0.18 },
    }),
    ...polka('tr', [
      { x: 64, y: 260, size: 34, color: YELLOW, opacity: 0.14 },
      { x: 1030, y: 80, size: 22, color: CREAM, opacity: 0.16 },
      { x: 1840, y: 640, size: 30, color: CORAL, opacity: 0.24 },
      { x: 1100, y: 930, size: 24, color: YELLOW, opacity: 0.16 },
    ]),
  );

  addHeader(p, 'tr', '09 / TRENDS & ACTIONS', '趋势与建议：下一杯茶的机会在哪', {
    dark: true,
    titleWidth: 1320,
    accent: CORAL,
    sticker: { text: '示例调研 · 行动清单', x: 1470, y: 84, width: 330, bg: CORAL, color: GREEN, rotation: 1.5 },
  });

  // 四大趋势翻转卡片
  const trendCards = [
    flip({
      id: 'tr-flip-1',
      name: '健康化趋势卡',
      x: 120,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '健康化',
        body: '无糖、少糖、原叶真茶底成为点单标配，配料表走进决策。',
        background: YELLOW,
        color: GREEN,
        accent: CORAL,
      },
      back: {
        title: '应对动作',
        body: '建立“无糖可选 + 热量标示”的产品矩阵，把健康写进菜单。',
        background: GREEN,
        color: CREAM,
        accent: YELLOW,
      },
    }),
    flip({
      id: 'tr-flip-2',
      name: '联名社交趋势卡',
      x: 545,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '联名社交',
        body: 'IP 联名与限定包装制造话题，一杯茶成为社交内容。',
        background: CORAL,
        color: GREEN,
        accent: GREEN,
      },
      back: {
        title: '应对动作',
        body: '围绕节令与圈层做小步快跑联名，配可拍照的杯套与话题。',
        background: CREAM,
        color: GREEN,
        accent: CORAL,
      },
    }),
    flip({
      id: 'tr-flip-3',
      name: '下沉市场趋势卡',
      x: 970,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '下沉市场',
        body: '县域与校园成为增量市场，平价高频是核心逻辑。',
        background: CREAM,
        color: GREEN,
        accent: CORAL,
      },
      back: {
        title: '应对动作',
        body: '用 8~14 元小杯型与轻门店模型，进入县域和校园商圈。',
        background: YELLOW,
        color: GREEN,
        accent: CORAL,
      },
    }),
    flip({
      id: 'tr-flip-4',
      name: '即时零售趋势卡',
      x: 1395,
      y: 204,
      width: 405,
      height: 270,
      radius: 26,
      titleSize: 30,
      bodySize: 20,
      hint: '点击翻看动作',
      front: {
        title: '即时零售',
        body: '外卖与即时配送持续渗透，30 分钟到杯成为日常。',
        background: TEAL,
        color: CREAM,
        accent: YELLOW,
      },
      back: {
        title: '应对动作',
        body: '上线外卖专属小瓶装与拼单套餐，抓住办公室与居家场景。',
        background: CORAL,
        color: GREEN,
        accent: GREEN,
      },
    }),
  ];
  trendCards.forEach((card, index) => {
    if (index === 0) {
      animate(card, 'riseIn', { duration: 540 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 540 });
    }
  });

  // 三条行动建议卡
  const advices = [
    {
      id: 'tr-advice-1',
      x: 120,
      badge: CORAL,
      badgeInk: GREEN,
      num: '01',
      title: '产品：把健康做成默认选项',
      desc: '无糖/少糖不加价，原叶茶底与热量标示上菜单，让健康控与白领一眼看懂。',
    },
    {
      id: 'tr-advice-2',
      x: 690,
      badge: YELLOW,
      badgeInk: GREEN,
      num: '02',
      title: '价格：双价格带卡位',
      desc: '8~14 元小杯型负责高频拉新，20 元以上鲜果与联名款负责利润与话题。',
    },
    {
      id: 'tr-advice-3',
      x: 1260,
      badge: GREEN,
      badgeInk: CREAM,
      num: '03',
      title: '渠道：门店 + 即时零售双轮',
      desc: '校园与县域做门店密度，办公室与居家做即时配送，30 分钟到杯提升复购。',
    },
  ];

  const adviceGroups: GroupNode[] = advices.map((item, index) => {
    const card = group(
      [
        shape('roundRect', {
          id: `${item.id}-bg`,
          name: '行动建议卡底',
          x: 0,
          y: 0,
          width: 540,
          height: 208,
          radius: 26,
          fill: { type: 'solid', color: PAPER, opacity: 1 },
          stroke: { color: '#E6D9B5', width: 2, opacity: 1 },
          shadow: SHADOW_SOFT,
        }),
        shape('roundRect', {
          id: `${item.id}-bar`,
          name: '行动建议装饰条',
          x: 28,
          y: 28,
          width: 44,
          height: 6,
          radius: 3,
          fill: { type: 'solid', color: item.badge, opacity: 1 },
        }),
        shape('roundRect', {
          id: `${item.id}-num-bg`,
          name: '行动建议序号底',
          x: 28,
          y: 54,
          width: 62,
          height: 62,
          radius: 18,
          fill: { type: 'solid', color: item.badge, opacity: 1 },
        }),
        t({
          id: `${item.id}-num`,
          name: '行动建议序号',
          x: 28,
          y: 54,
          width: 62,
          height: 62,
          text: item.num,
          style: {
            fontSize: 30,
            fontWeight: 900,
            color: item.badgeInk,
            align: 'center',
            valign: 'middle',
            lineHeight: 1.2,
            wrap: false,
          },
        }),
        t({
          id: `${item.id}-title`,
          name: '行动建议标题',
          x: 110,
          y: 54,
          width: 404,
          height: 46,
          text: item.title,
          style: { fontSize: 27, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
        }),
        t({
          id: `${item.id}-desc`,
          name: '行动建议说明',
          x: 28,
          y: 126,
          width: 484,
          height: 68,
          text: item.desc,
          style: { fontSize: 20, fontWeight: 500, color: '#40523F', lineHeight: 1.5, wrap: true },
        }),
      ],
      {
        id: item.id,
        name: `行动建议 ${item.num}`,
        x: item.x,
        y: 496,
        width: 540,
        height: 208,
      },
    );
    if (index === 0) {
      animate(card, 'riseIn', { duration: 420 });
    } else {
      animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 420 });
    }
    return card;
  });

  // 结语金句
  const quote = t({
    id: 'tr-quote',
    name: '结语金句',
    x: 260,
    y: 722,
    width: 1400,
    height: 64,
    text: '“好喝是入场券，健康与场景是复购的理由。”',
    style: {
      fontSize: 40,
      fontWeight: 900,
      color: YELLOW,
      letterSpacing: 1.5,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
  });
  animate(quote, 'wipeIn', { startMode: 'withPrev', delay: 360, duration: 460 });

  // 结尾按钮：重新阅读 → 第 2 页；重新开始 → restart
  const replay = pillButton({
    id: 'tr-replay',
    name: '重新阅读按钮',
    label: '重新阅读',
    x: 650,
    y: 820,
    width: 280,
    height: 68,
    tone: 'coral',
    icon: 'book',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(replay, 'click', [act.goto('tea-method')]);
  animate(replay, 'riseIn', { duration: 360 });

  const restart = pillButton({
    id: 'tr-restart',
    name: '重新开始按钮',
    label: '重新开始',
    x: 970,
    y: 820,
    width: 300,
    height: 68,
    tone: 'yellow',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(restart, 'click', [act.restart()]);
  animate(restart, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  // 前往第 5 章实战闯关工坊按钮
  const qaButton = pillButton({
    id: 'tr-qa-btn',
    name: '进入实战工坊按钮',
    label: '进入实战工坊',
    x: 1310,
    y: 820,
    width: 330,
    height: 68,
    tone: 'coral',
    icon: 'help',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(qaButton, 'click', [act.goto('tea-ch05')]);
  animate(qaButton, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 360 });

  // 底部操作提示（初始隐藏，pageEnter 延迟弹出，H 键切换）
  const trendTip = t({
    id: 'tr-tip',
    name: '趋势页操作提示（初始隐藏）',
    x: 120,
    y: 892,
    width: 1680,
    height: 40,
    text: '操作提示：点击翻转卡看应对动作 · 按 H 开关提示 · 按 1 进入实战闯关工坊 · 按 F 全屏',
    padding: 8,
    radius: 20,
    background: { type: 'solid', color: '#1A5653', opacity: 1 },
    style: {
      fontSize: 18,
      fontWeight: 700,
      color: CREAM,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  // 底部页码与上一页
  const footer = t({
    id: 'tr-footer',
    name: '页码',
    x: 120,
    y: 950,
    width: 1050,
    height: 40,
    text: '10 / 30 · 趋势与建议',
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: '#9FC2B8',
      letterSpacing: 1.5,
      lineHeight: 1.25,
      valign: 'middle',
      wrap: false,
    },
  });
  const prev = pillButton({
    id: 'tr-prev',
    name: '上一页按钮',
    label: '上一页',
    x: 1590,
    y: 938,
    width: 210,
    height: 64,
    tone: 'ghostDark',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 23,
  });
  interact(prev, 'click', [act.goto('tea-brand')]);

  // 彩带粒子特效（自动播放一次，置于最上层）
  const confetti = effect({
    id: 'tr-confetti',
    name: '结语彩带',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 60,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: true,
  });

  add(p, ...trendCards, ...adviceGroups, quote, replay, restart, qaButton, trendTip, footer, prev, confetti);

  // 页面级交互：进入延迟弹出提示，H 开关提示，1 进入答疑与作业页，2 回封面，F 全屏，点击空白收起
  interact(p, 'pageEnter', [act.wait(600), act.show('tr-tip', 'pop')]);
  interact(p, 'keyDown', [act.toggle('tr-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('tea-ch05')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-cover')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('tr-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '这一页把前面的洞察收束为四大趋势与三条行动建议：健康化、联名社交、下沉市场与即时零售。四张翻转卡片正面是趋势判断，点击翻面可看到对应的应对动作；下方三条建议分别从产品、价格与渠道落地：产品把健康做成默认选项，价格用 8~14 元与 20 元以上双价格带卡位，渠道做门店与即时零售双轮驱动。结语“好喝是入场券，健康与场景是复购的理由”可作为收束金句。点击“重新阅读”回到方法页，点击“重新开始”重置变量并回到封面，点击“进入实战工坊”进入第 11 页，开启第 5 章数据闯关工坊。本页所有判断与数据均为教学示意。',
    goal: '把前九页的调研洞察收束为四大趋势、三条行动建议与一句可记忆的结语，并衔接答疑与作业页。',
    points: [
      '四大趋势：健康化（无糖与原叶成标配）、联名社交（一杯茶成为内容）、下沉市场（县域与校园增量）、即时零售（30 分钟到杯）。',
      '三条建议：产品把健康做成默认选项；价格用 8~14 元与 20 元以上双价格带卡位；渠道做门店密度 + 即时配送双轮。',
      '结语金句：“好喝是入场券，健康与场景是复购的理由”，回扣口味第一动机与场景/健康趋势。',
      '收尾操作：重新阅读回方法页、重新开始重置变量回封面、进入实战工坊进入第 11 页。',
    ],
    question: '如果资源只够做一件事，你会优先做健康化产品，还是即时零售渠道？说说你的判断依据。',
    answer: '参考思路：如果品牌在写字楼与商圈场景已有门店密度，优先做即时零售，用渠道覆盖办公室与居家场景；如果主力人群是健康控与宝妈，优先把无糖、原叶与热量标示做成产品默认项。',
    operation: '点击四张翻转卡逐一看趋势与应对动作；点击“重新阅读”回第 2 页，“重新开始”重置并回封面，“进入实战工坊”进入第 11 页；按 H 开关底部提示，按 1 进入第 11 页实战闯关工坊，按 2 回封面，按 F 全屏，点击空白画布收起提示。',
    transition: '汇报到这里，趋势与建议已经讲完。接下来先把方法用起来：进入第 5 章实战闯关工坊，用五个小游戏检验前面的调研结论。',
  });
  return p;
}

// ================================================================
// 07 消费场景与价格带（新增）
// ================================================================
function scenePricePage(): Page {
  const p = page(
    'tea-sceneprice',
    '消费场景与价格带',
    { type: 'gradient', color: CREAM, color2: '#FFE6A8', angle: 135 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  // 底层波点与大色块
  add(
    p,
    shape('ellipse', {
      id: 'tea-sp-bg-circle',
      name: '明黄背景圆',
      x: 1480,
      y: 24,
      width: 360,
      height: 360,
      fill: { type: 'solid', color: YELLOW, opacity: 0.55 },
    }),
    ...polka('tea-sp', [
      { x: 62, y: 120, size: 32, color: GREEN, opacity: 0.16 },
      { x: 1060, y: 88, size: 24, color: CORAL, opacity: 0.26 },
      { x: 1842, y: 700, size: 30, color: GREEN, opacity: 0.16 },
      { x: 58, y: 880, size: 42, color: CORAL, opacity: 0.22 },
    ]),
  );

  addHeader(p, 'tea-sp', '06 / SCENE × PRICE', '消费场景与价格带：谁在什么时刻、花多少钱', {
    intro: '同一杯茶在不同场景里被需要的方式不同：本页把主流价格带与周消费频次画进一张图，再用填空、翻卡与印章收束结论。',
    introWidth: 1200,
    titleWidth: 1300,
    accent: GREEN,
    sticker: { text: '示例数据 · 教学示意', x: 1460, y: 84, width: 340, bg: GREEN, color: YELLOW, rotation: 1.5 },
  });

  // 顶部操作提示（初始隐藏，pageEnter 延迟弹出，H 键切换）
  const tip = t({
    id: 'tea-sp-tip',
    name: '场景价格带操作提示（初始隐藏）',
    x: 1340,
    y: 140,
    width: 460,
    height: 40,
    text: '点场景圆点看洞察 · H 提示开关 · S 印章开关',
    padding: 8,
    radius: 20,
    background: { type: 'solid', color: PAPER, opacity: 1 },
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  // 左上：消费场景与价格带柱状图
  const scenePriceChart = chart({
    id: 'tea-sp-chart',
    name: '消费场景价格带周频次柱状图',
    x: 120,
    y: 212,
    width: 760,
    height: 378,
    chartType: 'bar',
    title: '消费场景 × 价格带周频次（次/周，示例）',
    categories: ['校园 10-15元', '居家 12-18元', '社区 14-20元', '写字楼 18-25元', '商圈 20-28元'],
    series: [
      {
        name: '周消费频次',
        values: [2.1, 1.2, 1.4, 2.8, 1.9],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      showGrid: true,
      showAxis: true,
      yMin: 0,
      yMax: 3.2,
      smooth: false,
      valueSuffix: ' 次',
      fontSize: 16,
      titleSize: 23,
      barRadius: 10,
      background: PAPER,
      radius: 28,
      padding: 22,
    },
  });

  // 中上：消费场景与门店原创插画
  const sceneImage = img({
    id: 'tea-sp-image',
    name: '消费场景与门店插画',
    alt: '原创消费场景与门店插画：左侧为茶饮门店与现制橱窗，右侧为写字楼、外卖配送与校园商圈标签，说明同一杯茶在不同场景被需要',
    x: 900,
    y: 212,
    width: 440,
    height: 378,
    assetId: 'tea-asset-store-scene',
    fit: 'contain',
    radius: 24,
    border: { color: GREEN, width: 3, opacity: 1 },
    shadow: SHADOW_SOFT,
  });

  // 右上：三张高频场景卡片（各带一个热点圆点）
  const sceneSpecs = [
    {
      key: 'campus',
      title: '校园门店',
      desc: '10~15 元 · 周频次 2.1 次\n下课拼单、拍照分享',
      tint: '#FFF1BF',
      tip: '校园场景：主流价格带 10~15 元，学生党每周约买 2.1 杯；拼单免配送费与高颜值杯套最带动复购（示例数据）。',
    },
    {
      key: 'office',
      title: '写字楼',
      desc: '18~25 元 · 周频次 2.8 次\n上午提神、出杯要快',
      tint: '#FFE3D8',
      tip: '写字楼场景：主流价格带 18~25 元，白领每周约买 2.8 杯；茶咖与轻乳茶是主力，出杯速度与拼单优惠最影响选择。',
    },
    {
      key: 'social',
      title: '商圈社交',
      desc: '20~28 元 · 周频次 1.9 次\n联名限定、边走边喝',
      tint: '#E4F2EC',
      tip: '商圈社交场景：主流价格带 20~28 元，周末下午 2—5 点为订单高峰；联名限定与高颜值包装带来拍照分享。',
    },
  ];

  const sceneChildren: SceneNode[] = [
    shape('roundRect', {
      id: 'tea-sp-scenes-bg',
      name: '场景卡片面板底',
      x: 0,
      y: 0,
      width: 440,
      height: 378,
      radius: 28,
      fill: { type: 'solid', color: PAPER, opacity: 1 },
      stroke: { color: BORDER, width: 2, opacity: 1 },
      shadow: SHADOW_SOFT,
    }),
    t({
      id: 'tea-sp-scenes-title',
      name: '场景卡片面板标题',
      x: 24,
      y: 16,
      width: 392,
      height: 36,
      text: '高频场景卡片 · 点圆点看洞察',
      style: { fontSize: 22, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
    }),
  ];

  sceneSpecs.forEach((spec, index) => {
    const cardY = 64 + index * 104;
    sceneChildren.push(
      shape('roundRect', {
        id: `tea-sp-card-${index + 1}-bg`,
        name: `${spec.title}卡片底`,
        x: 20,
        y: cardY,
        width: 400,
        height: 96,
        radius: 20,
        fill: { type: 'solid', color: spec.tint, opacity: 1 },
      }),
      hotspot({
        id: `tea-sp-hs-${spec.key}`,
        name: `${spec.title}热点`,
        x: 30,
        y: cardY + 24,
        width: 48,
        height: 48,
        label: '',
        tip: spec.tip,
        color: CORAL,
        labelColor: GREEN,
        labelPosition: 'right',
        pulse: true,
        tipWidth: 310,
      }),
      t({
        id: `tea-sp-card-${index + 1}-title`,
        name: `${spec.title}标题`,
        x: 92,
        y: cardY + 8,
        width: 316,
        height: 32,
        text: spec.title,
        style: { fontSize: 21, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: `tea-sp-card-${index + 1}-desc`,
        name: `${spec.title}说明`,
        x: 92,
        y: cardY + 40,
        width: 316,
        height: 50,
        text: spec.desc,
        style: { fontSize: 16, fontWeight: 600, color: '#4A5438', lineHeight: 1.35, wrap: true },
      }),
    );
  });

  const sceneCards = group(sceneChildren, {
    id: 'tea-sp-scenes',
    name: '高频场景卡片面板',
    x: 1360,
    y: 212,
    width: 440,
    height: 378,
  });

  // 左下：趋势结论填空
  const blank = fillBlank({
    id: 'tea-sp-blank',
    name: '场景与价格带趋势结论填空',
    x: 120,
    y: 604,
    width: 760,
    height: 344,
    prefix: '趋势结论 · 填空',
    question: '读上方柱状图（示例数据），把两条趋势结论补充完整：',
    blanks: [
      {
        id: 'tea-sp-blank-1',
        label: '① 周频次最高的场景是写字楼，约每周 ____ 次',
        placeholder: '如：2.8',
        answers: ['2.8', '2.8次', '2.8 次'],
        width: 180,
      },
      {
        id: 'tea-sp-blank-2',
        label: '② 10~15 元平价高频的机会集中在 ____ 与社区门店',
        placeholder: '如：校园',
        answers: ['校园', '校园门店', '校园市场'],
        width: 180,
      },
    ],
    explanation: '柱状图显示：写字楼（18~25 元）周频次最高，约 2.8 次/周；校园（10~15 元）约 2.1 次/周，是平价高频机会的核心场景。',
    correctText: '全部填对！场景与价格带的对应关系看清了。',
    wrongText: '还有空没填对，对照柱状图再想一想。',
    variableName: 'tea_sp_blank',
    style: {
      questionColor: GREEN,
      textColor: '#3C4E45',
      cardBg: PAPER,
      cardBorder: BORDER,
      inputBg: '#FFFDF3',
      inputBorder: '#C9BC93',
      focusColor: CORAL,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 19,
      questionSize: 24,
      radius: 24,
    },
    shadow: SHADOW_SOFT,
  });

  // 中下：场景结论翻转卡
  const sceneFlip = flip({
    id: 'tea-sp-flip',
    name: '写字楼场景打法翻转卡',
    x: 900,
    y: 604,
    width: 430,
    height: 220,
    radius: 24,
    titleSize: 25,
    bodySize: 18,
    hint: '点击翻看场景打法',
    shadow: SHADOW_SOFT,
    front: {
      title: '场景结论：写字楼高频高客单',
      body: '18~25 元、每周 2.8 次；上午 10 点是下单高峰。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '场景打法拆解',
      body: '茶咖与轻乳茶做主力，拼单免配送费；把出杯速度写进考核，工作日复购更稳。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });

  // 右下：价格带 × 场景三条结论
  const conclusion = group(
    [
      shape('roundRect', {
        id: 'tea-sp-conclusion-bg',
        name: '结论面板底',
        x: 0,
        y: 0,
        width: 454,
        height: 220,
        radius: 26,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
        stroke: { color: '#2D6B65', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'tea-sp-conclusion-title',
        name: '结论面板标题',
        x: 24,
        y: 16,
        width: 320,
        height: 36,
        text: '价格带 × 场景三条结论',
        style: { fontSize: 23, fontWeight: 900, color: YELLOW, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-sp-conclusion-line-1',
        name: '结论一',
        x: 24,
        y: 62,
        width: 406,
        height: 32,
        text: '· 10~15 元：校园与社区做高频拉新',
        style: { fontSize: 18, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-sp-conclusion-line-2',
        name: '结论二',
        x: 24,
        y: 100,
        width: 406,
        height: 32,
        text: '· 18~25 元：写字楼做提神与出餐效率',
        style: { fontSize: 18, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-sp-conclusion-line-3',
        name: '结论三',
        x: 24,
        y: 138,
        width: 406,
        height: 32,
        text: '· 20~28 元：商圈做联名与社交分享',
        style: { fontSize: 18, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-sp-conclusion-note',
        name: '结论口径说明',
        x: 24,
        y: 174,
        width: 406,
        height: 40,
        text: '口径：周频次为近 30 天平均，价格为 12 城样本均价，均为示例数据。',
        style: { fontSize: 14, fontWeight: 600, color: MUTED_DARK, lineHeight: 1.35, wrap: true },
      }),
    ],
    {
      id: 'tea-sp-conclusion',
      name: '价格带场景结论面板',
      x: 1346,
      y: 604,
      width: 454,
      height: 220,
    },
  );

  // 印章徽章：初始隐藏，由「盖章强调」显示并触发手动动画
  const stamp = t({
    id: 'tea-sp-stamp',
    name: '结论确认印章（初始隐藏）',
    x: 1712,
    y: 612,
    width: 88,
    height: 40,
    text: '已确认',
    rotation: -8,
    padding: 6,
    radius: 12,
    background: { type: 'solid', color: CORAL, opacity: 1 },
    style: {
      fontSize: 20,
      fontWeight: 900,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.2,
      wrap: false,
    },
    visible: false,
  });
  const stampClip = animate(stamp, 'pulse', {
    startMode: 'delay',
    delay: 0,
    trigger: 'manual',
    duration: 640,
    name: '印章强调弹跳',
  });

  // 操作按钮行
  const stampBtn = pillButton({
    id: 'tea-sp-btn-stamp',
    name: '盖章强调按钮',
    label: '盖章强调',
    x: 900,
    y: 856,
    width: 205,
    height: 60,
    tone: 'coral',
    icon: 'star',
    iconPosition: 'left',
    fontSize: 21,
  });
  const stopBtn = pillButton({
    id: 'tea-sp-btn-stop',
    name: '收起强调按钮',
    label: '收起强调',
    x: 1117,
    y: 856,
    width: 205,
    height: 60,
    tone: 'outline',
    icon: 'close',
    iconPosition: 'left',
    fontSize: 21,
  });
  const audioBtn = pillButton({
    id: 'tea-sp-btn-audio',
    name: '播放提示音按钮',
    label: '提示音',
    x: 1334,
    y: 856,
    width: 195,
    height: 60,
    tone: 'green',
    icon: 'bell',
    iconPosition: 'left',
    fontSize: 21,
  });
  const resetBtn = pillButton({
    id: 'tea-sp-btn-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 1541,
    y: 856,
    width: 259,
    height: 60,
    tone: 'yellow',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  // 按钮上方的场景结论小结
  const caption = t({
    id: 'tea-sp-caption',
    name: '场景结论小结',
    x: 900,
    y: 830,
    width: 900,
    height: 22,
    text: '场景结论：写字楼高频高客单，校园与社区承接平价高频；点翻转卡看打法，点「盖章强调」为结论盖章。',
    style: { fontSize: 15, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  add(
    p,
    scenePriceChart,
    sceneImage,
    sceneCards,
    blank,
    sceneFlip,
    conclusion,
    stamp,
    caption,
    stampBtn,
    stopBtn,
    audioBtn,
    resetBtn,
    tip,
  );

  // 入场节奏：页眉首个片段为 delay 0，其余依次接续
  animate(scenePriceChart, 'chartReveal', { startMode: 'delay', delay: 420, duration: 900 });
  animate(sceneImage, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(sceneCards, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(blank, 'riseIn', { startMode: 'delay', delay: 820, duration: 520 });
  animate(sceneFlip, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(conclusion, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(stampBtn, 'riseIn', { startMode: 'delay', delay: 980, duration: 360 });
  animate(caption, 'fadeIn', { startMode: 'delay', delay: 1120, duration: 320 });
  animate(stopBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 360 });
  animate(audioBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 360 });

  // 节点交互：盖章 / 收起 / 提示音 / 重置
  interact(stampBtn, 'click', [
    act.setVar('tea_stamp_on', 'on'),
    act.show('tea-sp-stamp', 'pop'),
    act.play('tea-sp-stamp', stampClip.id),
    act.audio('tea-asset-success', false),
  ]);
  interact(stampBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(stopBtn, 'click', [
    act.setVar('tea_stamp_on', 'off'),
    act.stop('tea-sp-stamp', stampClip.id, true),
    act.hide('tea-sp-stamp', 'fade'),
    act.stopAudio(),
  ]);
  interact(audioBtn, 'click', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [act.stopAudio(), act.setVar('tea_stamp_on', 'off'), act.resetPage()]);

  addFooter(p, 'tea-sp', '07 / 30 · 消费场景与价格带（示例数据）', {
    prevPageId: 'tea-scene',
    nextPageId: 'tea-rival',
    nextLabel: '下一页：竞争格局',
    footerY: 986,
    buttonY: 970,
    buttonHeight: 60,
  });

  // 页面级交互：进入延迟显示提示，H 开关提示，S 切换印章，1 下一页，2 回上一页，F 全屏，点击空白收起
  interact(p, 'pageEnter', [act.wait(450), act.show('tea-sp-tip', 'pop')]);
  interact(p, 'keyDown', [act.toggle('tea-sp-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.toggle('tea-sp-stamp', 'pop')], { key: 's' });
  interact(p, 'keyDown', [act.goto('tea-rival')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-scene')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('tea-sp-tip', 'fade'), act.hide('tea-sp-stamp', 'fade')]);

  richNotes(p, {
    minutes: 3.5,
    script:
      '这一页把消费场景与价格带放在一起看。左侧柱状图按主流价格带排列了五类消费场景的周消费频次：写字楼以每周约 2.8 次排在第一位，校园约 2.1 次紧随其后；商圈社交虽然客单价最高，但频次只有约 1.9 次；居家和社区相对低频。右侧三张场景卡片分别对应校园门店、写字楼与商圈社交，点击卡片左边的圆点可以查看每类场景的价格带、频次与关键打法。中间的门店插画把校园、写字楼、商圈与即时到家放在同一张图里。下方填空请同学们补全两条趋势结论：写字楼周频次约 2.8 次；10~15 元平价高频机会集中在校园与社区门店。右下翻转卡补充写字楼的打法拆解，点击“盖章强调”可以给结论盖上一枚“已确认”印章。',
    goal: '把消费场景与主流价格带对应起来，读出“高频场景在哪里、高客单场景在哪里”，并用填空检验结论是否读懂。',
    points: [
      '频次排序：写字楼（18~25 元）约 2.8 次/周最高；校园（10~15 元）约 2.1 次/周；商圈社交（20~28 元）约 1.9 次/周；社区与居家偏低。',
      '价格带与场景匹配：10~15 元做校园与社区高频拉新；18~25 元做写字楼提神与出餐效率；20~28 元做商圈联名与社交分享。',
      '场景打法：写字楼用茶咖与轻乳茶做主力，拼单免配送费并把出杯速度写进考核；校园靠拼单与高颜值杯套；商圈靠联名与限定。',
      '结论校验：填空两空答案分别为 2.8 次与校园，可结合柱状图与场景卡片互相印证。',
    ],
    question: '为什么商圈客单价最高，周频次却不如写字楼和校园？',
    answer: '因为商圈消费更偏周末与社交，频次天然低于工作日刚需；写字楼与校园属于高频日常场景，所以更适合做复购与出杯效率，商圈更适合做高客单与话题。',
    operation: '点击三张场景卡片上的圆点查看场景洞察；在「趋势结论 · 填空」里输入 2.8 与校园并点提交检查；点击右上翻转卡查看写字楼打法；点击「盖章强调」播放印章动画与通关提示音，「收起强调」复位并停止声音；按 S 切换印章，按 H 开关提示，按 1 进入竞争格局页，按 2 回场景页，按 F 全屏，点击空白画布收起提示与印章。',
    transition: '场景与价格带的配对已经清楚，接下来看玩家：头部品牌分别占据哪一段价格带与心智？',
  });
  return p;
}

// ================================================================
// 09 品牌机会与人群洞察（新增）
// ================================================================
function brandPage(): Page {
  const p = page(
    'tea-brand',
    '品牌机会与人群洞察',
    { type: 'gradient', color: '#FFF3D4', color2: '#FFE0CF', angle: 140 },
    { type: 'push', duration: 540, easing: 'easeInOutCubic' },
  );

  // 底层波点与大色块
  add(
    p,
    shape('ellipse', {
      id: 'tea-br-bg-circle',
      name: '珊瑚背景圆',
      x: 1480,
      y: 18,
      width: 350,
      height: 350,
      fill: { type: 'solid', color: CORAL, opacity: 0.16 },
    }),
    ...polka('tea-br', [
      { x: 58, y: 140, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1040, y: 86, size: 24, color: CORAL, opacity: 0.26 },
      { x: 1844, y: 690, size: 30, color: GREEN, opacity: 0.16 },
      { x: 56, y: 874, size: 40, color: YELLOW, opacity: 0.7 },
    ]),
  );

  addHeader(p, 'tea-br', '08 / BRAND OPPORTUNITY', '品牌机会与人群洞察：把变量变成策略', {
    intro: '拖动滑块调节健康关注度与价格敏感度，按阈值分支输出人群策略；再用排序与投票，把四类人群的优先级排清楚。',
    introWidth: 1200,
    titleWidth: 1300,
    accent: CORAL,
    sticker: { text: '示例测算 · 教学示意', x: 1470, y: 84, width: 340, bg: CORAL, color: GREEN, rotation: -1.5 },
  });

  // 顶部操作提示（初始隐藏）
  const tip = t({
    id: 'tea-br-tip',
    name: '品牌页操作提示（初始隐藏）',
    x: 1340,
    y: 140,
    width: 460,
    height: 40,
    text: '拖动滑块后点「生成人群策略」· H 开关提示',
    padding: 8,
    radius: 20,
    background: { type: 'solid', color: PAPER, opacity: 1 },
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  // 左上：茶饮杯与风味轮原创插画
  const art = img({
    id: 'tea-br-image',
    name: '茶饮杯与风味轮插画',
    alt: '原创茶饮杯与风味轮插画：左侧是一杯带吸管与珍珠的奶茶，右侧为六维风味轮，标注果香、茶香、奶香、花香、清爽与甜度',
    x: 120,
    y: 212,
    width: 520,
    height: 310,
    assetId: 'tea-asset-cup-wheel',
    fit: 'contain',
    radius: 24,
    border: { color: GREEN, width: 3, opacity: 1 },
    shadow: SHADOW_SOFT,
  });

  // 左下：人群优先级拖拽排序
  const prioritySort = sortable({
    id: 'tea-br-sortable',
    name: '人群优先级拖拽排序',
    x: 120,
    y: 536,
    width: 520,
    height: 412,
    prompt: '按样本占比从高到低，拖拽排列四类人群',
    items: [
      { id: 'tea-br-sort-white', text: '白领 · 34%' },
      { id: 'tea-br-sort-student', text: '学生党 · 26%' },
      { id: 'tea-br-sort-mom', text: '宝妈 · 22%' },
      { id: 'tea-br-sort-health', text: '健康控 · 18%' },
    ],
    correctOrder: ['tea-br-sort-white', 'tea-br-sort-student', 'tea-br-sort-mom', 'tea-br-sort-health'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'tea_priority',
    explanation: '占比：白领 > 学生党 > 宝妈 > 健康控',
    correctText: '排序正确！人群优先级与样本占比一致。',
    wrongText: '顺序还不对，按样本占比从高到低再排一次。',
    style: {
      promptColor: GREEN,
      itemBg: PAPER,
      itemBorder: BORDER,
      itemTextColor: INK,
      activeBg: YELLOW_LIGHT,
      activeBorder: GREEN,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: CORAL,
      fontSize: 20,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 中上：人群策略调节台（双滑块 + 动态文本 + 分支生成策略）
  const healthSlider = slider({
    id: 'tea-br-slider-health',
    name: '健康关注度滑块',
    x: 26,
    y: 84,
    width: 508,
    height: 88,
    label: '健康关注度',
    min: 0,
    max: 100,
    step: 5,
    value: 70,
    unit: '分',
    decimals: 0,
    showValue: true,
    variableName: 'tea_health',
    syncFromVariable: true,
    trackColor: '#EDE4C7',
    fillColor: TEAL,
    thumbColor: CORAL,
    textColor: GREEN,
    fontSize: 20,
  });
  const priceSlider = slider({
    id: 'tea-br-slider-price',
    name: '价格敏感度滑块',
    x: 26,
    y: 178,
    width: 508,
    height: 88,
    label: '价格敏感度',
    min: 0,
    max: 100,
    step: 5,
    value: 50,
    unit: '分',
    decimals: 0,
    showValue: true,
    variableName: 'tea_price_sens',
    syncFromVariable: true,
    trackColor: '#EDE4C7',
    fillColor: CORAL,
    thumbColor: GREEN,
    textColor: GREEN,
    fontSize: 20,
  });
  const readout = t({
    id: 'tea-br-readout',
    name: '滑块读数动态文本',
    x: 26,
    y: 270,
    width: 508,
    height: 38,
    text: '健康 {{tea_health}} 分 · 价格敏感度 {{tea_price_sens}} 分',
    style: { fontSize: 20, fontWeight: 800, color: GREEN, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const genBtn = pillButton({
    id: 'tea-br-gen',
    name: '生成人群策略按钮',
    label: '生成人群策略',
    x: 26,
    y: 314,
    width: 250,
    height: 58,
    tone: 'green',
    icon: 'sparkles',
    iconPosition: 'left',
    fontSize: 21,
  });
  const badgeSpecs = [
    {
      id: 'tea-br-badge-a',
      text: '健康优先 · 原叶控糖型',
      bg: TEAL,
      color: CREAM,
    },
    {
      id: 'tea-br-badge-b',
      text: '性价比优先 · 平价高频型',
      bg: CORAL,
      color: GREEN,
    },
    {
      id: 'tea-br-badge-c',
      text: '均衡体验 · 品质尝鲜型',
      bg: YELLOW,
      color: GREEN,
    },
  ];
  const strategyBadges = badgeSpecs.map((spec) =>
    t({
      id: spec.id,
      name: `策略徽章 · ${spec.text}（初始隐藏）`,
      x: 290,
      y: 314,
      width: 246,
      height: 58,
      text: spec.text,
      padding: 8,
      radius: 20,
      background: { type: 'solid', color: spec.bg, opacity: 1 },
      style: {
        fontSize: 18,
        fontWeight: 900,
        color: spec.color,
        align: 'center',
        valign: 'middle',
        lineHeight: 1.25,
        wrap: false,
      },
      visible: false,
    }),
  );
  const strategyText = t({
    id: 'tea-br-strategy-text',
    name: '人群策略动态文本',
    x: 26,
    y: 375,
    width: 508,
    height: 34,
    text: '人群策略：{{tea_strategy}}',
    style: { fontSize: 21, fontWeight: 900, color: CORAL_DEEP, lineHeight: 1.3, valign: 'middle', wrap: false },
  });
  const strategyRule = t({
    id: 'tea-br-strategy-rule',
    name: '策略分支口径',
    x: 26,
    y: 412,
    width: 508,
    height: 24,
    text: '口径：健康关注度 ≥ 70 优先；否则价格敏感度 ≥ 60；其余均衡型',
    style: { fontSize: 14, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  const strategyPanel = group(
    [
      shape('roundRect', {
        id: 'tea-br-strategy-bg',
        name: '策略调节台底',
        x: 0,
        y: 0,
        width: 560,
        height: 440,
        radius: 28,
        fill: { type: 'solid', color: PAPER, opacity: 1 },
        stroke: { color: BORDER, width: 2, opacity: 1 },
        shadow: SHADOW_CARD,
      }),
      t({
        id: 'tea-br-strategy-title',
        name: '策略调节台标题',
        x: 26,
        y: 16,
        width: 360,
        height: 40,
        text: '人群策略调节台',
        style: { fontSize: 25, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-br-strategy-hint',
        name: '策略调节台说明',
        x: 26,
        y: 52,
        width: 508,
        height: 26,
        text: '拖动滑块后点击按钮，按阈值输出人群策略（示例）',
        style: { fontSize: 16, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      healthSlider,
      priceSlider,
      readout,
      genBtn,
      ...strategyBadges,
      strategyText,
      strategyRule,
    ],
    {
      id: 'tea-br-strategy',
      name: '人群策略调节台',
      x: 664,
      y: 212,
      width: 560,
      height: 440,
    },
  );

  // 中下：调研洞察步骤条
  const insightStepper = stepper({
    id: 'tea-br-stepper',
    name: '调研洞察四步步骤条',
    x: 664,
    y: 660,
    width: 560,
    height: 280,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'tea_step',
    steps: [
      { id: 'tea-br-step-1', title: '样本洞察', desc: '2,400 份问卷拆出四类人群', icon: 'users' },
      { id: 'tea-br-step-2', title: '动机归因', desc: '好喝、提神、少糖与分享', icon: 'search' },
      { id: 'tea-br-step-3', title: '机会定位', desc: '价格带 × 场景 × 人群匹配', icon: 'target' },
      { id: 'tea-br-step-4', title: '动作落地', desc: '产品、价格与渠道三条线', icon: 'rocket' },
    ],
    style: {
      accent: GREEN,
      doneColor: TEAL,
      lineColor: '#E0D5AF',
      titleColor: GREEN,
      descColor: '#55614D',
      cardBg: PAPER,
      borderColor: BORDER,
      titleSize: 19,
      descSize: 14,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 右上：投票选择题（你最看重哪一点）
  const voteQuiz = quiz({
    id: 'tea-br-quiz',
    name: '人群洞察投票选择题',
    x: 1250,
    y: 212,
    width: 550,
    height: 512,
    prefix: '投票 · 人群洞察',
    question: '投票：喝茶时，你最看重哪一点？',
    options: [
      { id: 'tea-br-opt-a', text: '口味好喝，喝着开心', correct: true },
      { id: 'tea-br-opt-b', text: '健康低糖，配料干净', correct: false },
      { id: 'tea-br-opt-c', text: '拍照好看，有社交话题', correct: false },
      { id: 'tea-br-opt-d', text: '价格实惠，性价比高', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tea_vote',
    explanation: '投票没有标准答案；本次示例调研中「口味好喝」选择率 72%，是多数人的第一理由。',
    correctText: '投得准！口味好喝在样本中选择率 72%。',
    wrongText: '好理由！样本中选择率最高的其实是「口味好喝」72%。',
    style: {
      questionColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      optionBg: '#FFF8E7',
      optionHoverBg: YELLOW_LIGHT,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 19,
      questionSize: 26,
      radius: 22,
    },
    shadow: SHADOW_SOFT,
  });

  // 投票揭晓与重置按钮
  const voteBtn = pillButton({
    id: 'tea-br-vote-btn',
    name: '揭晓样本投票按钮',
    label: '揭晓样本投票',
    x: 1250,
    y: 738,
    width: 260,
    height: 58,
    tone: 'coral',
    icon: 'chartBar',
    iconPosition: 'left',
    fontSize: 21,
  });
  const resetBtn = pillButton({
    id: 'tea-br-reset',
    name: '品牌页重置本页按钮',
    label: '重置本页',
    x: 1530,
    y: 738,
    width: 270,
    height: 58,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  // 隐藏的样本投票解读卡
  const voteCard = group(
    [
      shape('roundRect', {
        id: 'tea-br-vote-card-bg',
        name: '投票解读卡底',
        x: 0,
        y: 0,
        width: 550,
        height: 132,
        radius: 22,
        fill: { type: 'solid', color: '#FFF1BF', opacity: 1 },
        stroke: { color: '#E4C560', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'tea-br-vote-card-title',
        name: '投票解读标题',
        x: 22,
        y: 12,
        width: 506,
        height: 34,
        text: '样本投票 · 口味好喝 72%',
        style: { fontSize: 22, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-br-vote-card-body',
        name: '投票解读正文',
        x: 22,
        y: 50,
        width: 506,
        height: 68,
        text: '提神醒脑 48% · 社交分享 41% · 健康低糖 35% · 性价比 30%（示例数据，多选）',
        style: { fontSize: 17, fontWeight: 600, color: '#4E5636', lineHeight: 1.45, wrap: true },
      }),
    ],
    {
      id: 'tea-br-vote-card',
      name: '样本投票解读卡（初始隐藏）',
      x: 1250,
      y: 810,
      width: 550,
      height: 132,
      visible: false,
    },
  );

  add(p, art, prioritySort, strategyPanel, insightStepper, voteQuiz, voteBtn, resetBtn, voteCard, tip);

  // 入场节奏：页眉首个片段为 delay 0，其余依次接续
  animate(art, 'slideInLeft', { startMode: 'delay', delay: 360, duration: 600 });
  animate(strategyPanel, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(prioritySort, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(insightStepper, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(voteQuiz, 'slideInRight', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(voteBtn, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 400 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 400 });

  // 节点交互：生成策略（嵌套条件分支 + 动态文本 + 成功提示音）
  interact(genBtn, 'click', [
    act.wait(120),
    act.branch(
      when('tea_health', 'gte', '70'),
      [
        act.setVar('tea_strategy', '健康优先 · 原叶控糖型'),
        act.hide('tea-br-badge-b', 'fade'),
        act.hide('tea-br-badge-c', 'fade'),
        act.show('tea-br-badge-a', 'pop'),
        act.audio('tea-asset-success', false),
      ],
      [
        act.branch(
          when('tea_price_sens', 'gte', '60'),
          [
            act.setVar('tea_strategy', '性价比优先 · 平价高频型'),
            act.hide('tea-br-badge-a', 'fade'),
            act.hide('tea-br-badge-c', 'fade'),
            act.show('tea-br-badge-b', 'pop'),
            act.audio('tea-asset-success', false),
          ],
          [
            act.setVar('tea_strategy', '均衡体验 · 品质尝鲜型'),
            act.hide('tea-br-badge-a', 'fade'),
            act.hide('tea-br-badge-b', 'fade'),
            act.show('tea-br-badge-c', 'pop'),
            act.audio('tea-asset-success', false),
          ],
        ),
      ],
    ),
  ]);
  interact(genBtn, 'hoverEnter', [act.show('tea-br-tip', 'fade')]);
  interact(genBtn, 'hoverLeave', [act.hide('tea-br-tip', 'fade')]);
  interact(genBtn, 'pressDown', [act.show('tea-br-tip', 'pop')]);
  interact(genBtn, 'pressUp', [act.hide('tea-br-tip', 'fade')]);
  interact(genBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);

  interact(voteBtn, 'click', [act.show('tea-br-vote-card', 'rise'), act.audio('tea-asset-chime', false)]);
  interact(voteBtn, 'doubleClick', [act.audio('tea-asset-success', false), act.show('tea-br-vote-card', 'pop')]);

  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.hide('tea-br-vote-card', 'fade'),
    act.setVar('tea_strategy', '待生成：拖动滑块后点击按钮'),
    act.resetPage(),
  ]);

  addFooter(p, 'tea-br', '09 / 30 · 品牌机会与人群洞察（示例测算）', {
    prevPageId: 'tea-rival',
    nextPageId: 'tea-trends',
    nextLabel: '下一页：趋势与建议',
    footerY: 986,
    buttonY: 970,
    buttonHeight: 60,
  });

  // 页面级交互：进入延迟显示提示，H 开关提示，1/2 跳页，F 全屏，点击空白重置显隐
  interact(p, 'pageEnter', [act.wait(450), act.show('tea-br-tip', 'pop')]);
  interact(p, 'keyDown', [act.toggle('tea-br-tip', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.goto('tea-trends')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-rival')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('tea-br-tip', 'fade'),
    act.hide('tea-br-vote-card', 'fade'),
    act.hide('tea-br-badge-a', 'fade'),
    act.hide('tea-br-badge-b', 'fade'),
    act.hide('tea-br-badge-c', 'fade'),
  ]);

  richNotes(p, {
    minutes: 4,
    script:
      '这一页把人群洞察变成可以操作的策略工具。左侧是茶饮杯与六维风味轮插画，提醒我们口味偏好可以拆成茶香、果香、奶香、花香、甜度与清爽六个维度。中间的人群策略调节台有两个滑块：健康关注度默认 70 分，价格敏感度默认 50 分；拖动滑块，下方动态文本会实时显示两个变量的当前值。点击“生成人群策略”后，系统按条件分支判断：健康关注度不低于 70 分，输出“健康优先 · 原叶控糖型”；否则若价格敏感度不低于 60 分，输出“性价比优先 · 平价高频型”；两者都不满足时输出“均衡体验 · 品质尝鲜型”，并显示对应徽章与通关提示音。左下的拖拽排序请按样本占比从高到低排列四类人群：白领 34%、学生党 26%、宝妈 22%、健康控 18%。右上是投票选择题：喝茶时你最看重哪一点？可以先收集现场投票，再点“揭晓样本投票”查看样本结果：口味好喝 72% 排第一。右下四步步骤条对应“样本洞察 → 动机归因 → 机会定位 → 动作落地”。',
    goal: '用滑块、条件分支、排序与投票，把人群洞察转成可量化、可解释的人群策略与优先级。',
    points: [
      '变量调节：健康关注度 tea_health 与价格敏感度 tea_price_sens 分别由两个滑块写入，读数区域用 {{tea_health}} 与 {{tea_price_sens}} 动态显示。',
      '分支逻辑：优先级为 健康关注度 ≥ 70 → 健康优先型；否则 价格敏感度 ≥ 60 → 性价比优先型；否则 → 均衡体验型；三种结果分别显示不同徽章并播放提示音。',
      '人群优先级：按样本占比白领 34% > 学生党 26% > 宝妈 22% > 健康控 18% 排序，拖拽后可点检查校验。',
      '投票洞察：现场投票后揭晓样本数据——口味好喝 72%、提神醒脑 48%、社交分享 41%、健康低糖 35%、性价比 30%（多选，示例数据）。',
      '调研洞察四步：样本洞察 → 动机归因 → 机会定位 → 动作落地，步骤条点击会写入 tea_step。',
    ],
    question: '如果健康关注度调到 80、价格敏感度调到 70，会输出哪种策略？如果反过来呢？',
    answer: '健康关注度 80 已满足 ≥ 70 的第一个条件，优先输出“健康优先 · 原叶控糖型”；若健康关注度降到 60、价格敏感度升到 70，则进入第二分支输出“性价比优先 · 平价高频型”；两者都低时输出“均衡体验 · 品质尝鲜型”。',
    operation: '拖动两个滑块观察读数动态文本变化，点击“生成人群策略”查看分支结果与徽章；在左下拖拽排序中按占比排列并点检查；在右上投票选择题中选一项，再点“揭晓样本投票”查看样本数据；点击步骤条切换洞察步骤；按 H 开关提示，按 1 进入趋势与建议页，按 2 回竞争格局页，按 F 全屏，点击空白画布重置徽章、投票卡与提示的显隐。',
    transition: '人群策略已经算出来，接下来回到整份报告：这些人群、场景与价格带的机会，会汇成哪几条趋势与行动建议？',
  });
  return p;
}

// ================================================================
// 30 调研方法与口径问答（收尾页）
// ================================================================
function qaPage(): Page {
  const p = page(
    'tea-qa',
    '调研方法与口径问答',
    { type: 'gradient', color: '#FFF6E0', color2: '#FFE9C4', angle: 140 },
    { type: 'flip', duration: 620, easing: 'easeInOutCubic' },
  );

  // 底层波点与大色块
  add(
    p,
    shape('ellipse', {
      id: 'tea-qa-bg-circle',
      name: '明黄背景圆',
      x: 1490,
      y: 22,
      width: 340,
      height: 340,
      fill: { type: 'solid', color: YELLOW, opacity: 0.55 },
    }),
    shape('ellipse', {
      id: 'tea-qa-bg-ring',
      name: '装饰圆环',
      x: 44,
      y: 760,
      width: 180,
      height: 180,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: GREEN, width: 10, opacity: 0.14 },
    }),
    ...polka('tea-qa', [
      { x: 60, y: 124, size: 30, color: GREEN, opacity: 0.16 },
      { x: 1040, y: 88, size: 22, color: CORAL, opacity: 0.26 },
      { x: 1842, y: 640, size: 28, color: GREEN, opacity: 0.16 },
      { x: 60, y: 900, size: 38, color: CORAL, opacity: 0.22 },
    ]),
  );

  addHeader(p, 'tea-qa', '10 / METHOD & Q&A', '调研方法与口径问答：把方法讲清楚', {
    intro: '调研口径决定结论边界：本页用一张口径表、一组连线配对与限时问答，把方法与数据再对齐一次，并留下课后分析作业。',
    introWidth: 1200,
    titleWidth: 1280,
    accent: CORAL,
    sticker: { text: '示例调研 · 口径说明', x: 1460, y: 84, width: 340, bg: YELLOW, color: GREEN, rotation: 1.5 },
  });

  // 顶部操作提示（初始隐藏）
  const tip = t({
    id: 'tea-qa-tip',
    name: '问答页快捷键提示（初始隐藏）',
    x: 1340,
    y: 140,
    width: 460,
    height: 40,
    text: '快捷键：F 全屏 · 1 趋势页 · 2 封面 · M 音效',
    padding: 8,
    radius: 20,
    background: { type: 'solid', color: PAPER, opacity: 1 },
    style: {
      fontSize: 17,
      fontWeight: 800,
      color: GREEN,
      align: 'center',
      valign: 'middle',
      lineHeight: 1.3,
      wrap: false,
    },
    visible: false,
  });

  // 左上：样本与口径对照表
  const sampleTable = table({
    id: 'tea-qa-table',
    name: '样本与口径对照表',
    x: 120,
    y: 212,
    width: 740,
    height: 264,
    columns: ['口径项', '本次调研', '说明'],
    rows: [
      ['有效样本', '2,400 份', '回收 2,680 份，剔除无效 280 份'],
      ['覆盖城市', '12 座', '一线到三线及以下分层配额'],
      ['调研周期', '4 周', '2026 年 3—4 月滚动投放'],
      ['样本偏差', '线上偏年轻', '结论仅供趋势参考，不外推'],
    ],
    columnWeights: [0.8, 1.0, 2.0],
    style: {
      headerBg: GREEN,
      headerColor: YELLOW,
      rowBg: PAPER,
      altRowBg: '#FFF4D6',
      borderColor: '#E8DDB8',
      borderWidth: 1,
      textColor: INK,
      fontSize: 17,
      headerFontSize: 18,
      paddingX: 12,
      rowHeight: 52,
      headerHeight: 46,
      radius: 20,
      align: 'left',
    },
    shadow: SHADOW_SOFT,
  });

  // 中上：常被问到 Q&A 翻转卡
  const qaFlip = flip({
    id: 'tea-qa-flip',
    name: 'Q&A 口径边界翻转卡',
    x: 880,
    y: 212,
    width: 440,
    height: 264,
    radius: 24,
    titleSize: 24,
    bodySize: 18,
    hint: '点击翻面看口径',
    shadow: SHADOW_SOFT,
    front: {
      title: '常被问到：线上样本能代表谁？',
      body: '点击翻面，看本次调研的口径边界与适用范围。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '口径边界',
      body: '样本以线上活跃用户与高线城市为主；用于趋势判断，不能直接外推线下全量人群。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });

  // 右上：茶饮杯与风味轮插画（复用原创素材，配 alt）
  const art = img({
    id: 'tea-qa-art',
    name: '问答页茶饮杯与风味轮插画',
    alt: '茶饮杯与风味轮原创插画：左侧为奶茶杯，右侧为六维风味轮，用于问答页回顾调研主题与风味偏好维度',
    x: 1340,
    y: 212,
    width: 460,
    height: 264,
    assetId: 'tea-asset-cup-wheel',
    fit: 'contain',
    radius: 22,
    border: { color: GREEN, width: 2, opacity: 1 },
    shadow: SHADOW_SOFT,
  });

  // 左下：调研方法与作用连线配对
  const methodMatch = matching({
    id: 'tea-qa-match',
    name: '调研方法与作用连线配对',
    x: 120,
    y: 492,
    width: 740,
    height: 372,
    prompt: '连线配对：把调研方法与它的作用连起来',
    leftTitle: '调研方法',
    rightTitle: '主要作用',
    pairs: [
      { id: 'tea-qa-pair-1', left: '线上问卷', right: '快速回收 2,400 份偏好数据' },
      { id: 'tea-qa-pair-2', left: '分层配额', right: '保证城市线级与年龄层均衡' },
      { id: 'tea-qa-pair-3', left: '逻辑校验', right: '剔除无效作答与重复设备' },
      { id: 'tea-qa-pair-4', left: '交叉分析', right: '把人群、场景与价格带连起来' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'tea_qa_match',
    explanation: '线上问卷负责规模，分层配额保证结构，逻辑校验守住质量，交叉分析把人群、场景与价格带连成结论。',
    correctText: '茶饮配对全中！方法与作用一一对应。',
    wrongText: '有配对不正确，再想想每种方法解决什么问题。',
    style: {
      promptColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      activeColor: YELLOW_LIGHT,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: GREEN,
      fontSize: 18,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 中右：45 秒限时问答计时器
  const qaTimer = timer({
    id: 'tea-qa-timer',
    name: '45 秒限时问答计时器',
    x: 900,
    y: 492,
    width: 260,
    height: 150,
    mode: 'countdown',
    duration: 45,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！请停笔',
    style: { color: GREEN, bg: PAPER, borderColor: BORDER, accent: CORAL, fontSize: 40, radius: 22 },
    shadow: SHADOW_SOFT,
  });

  // 限时问答说明卡
  const questionCard = group(
    [
      shape('roundRect', {
        id: 'tea-qa-question-bg',
        name: '限时问答卡底',
        x: 0,
        y: 0,
        width: 620,
        height: 150,
        radius: 24,
        fill: { type: 'solid', color: '#FFF3C4', opacity: 1 },
        stroke: { color: '#E4C560', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'tea-qa-question-title',
        name: '限时问答标题',
        x: 22,
        y: 12,
        width: 360,
        height: 34,
        text: '限时问答 · 45 秒',
        style: { fontSize: 21, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-qa-question-body',
        name: '限时问答题目',
        x: 22,
        y: 46,
        width: 576,
        height: 56,
        text: '说出一个 2026 新茶饮趋势，并用本报告中的一个数据支撑它；先点计时器，再请两位同学回答。',
        style: { fontSize: 17, fontWeight: 600, color: '#4E5636', lineHeight: 1.45, wrap: true },
      }),
    ],
    {
      id: 'tea-qa-question',
      name: '限时问答说明卡',
      x: 1180,
      y: 492,
      width: 620,
      height: 150,
    },
  );

  // 通关反馈徽章（初始隐藏，由「通关校验」按 tea_qa_match 分支显示）
  const passBadge = t({
    id: 'tea-qa-pass',
    name: '通关反馈徽章（初始隐藏）',
    x: 1212,
    y: 598,
    width: 556,
    height: 38,
    text: '通关：连线茶饮配对全中，方法与口径掌握扎实！',
    padding: 8,
    radius: 19,
    background: { type: 'solid', color: '#DDF5EA', opacity: 1 },
    style: {
      fontSize: 18,
      fontWeight: 800,
      color: '#0F5A3E',
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
    visible: false,
  });
  const retryBadge = t({
    id: 'tea-qa-retry',
    name: '待完成提示徽章（初始隐藏）',
    x: 1212,
    y: 598,
    width: 556,
    height: 38,
    text: '还差一点：先完成左侧连线配对，再回来校验。',
    padding: 8,
    radius: 19,
    background: { type: 'solid', color: '#FFEDB5', opacity: 1 },
    style: {
      fontSize: 18,
      fontWeight: 800,
      color: '#5B4A00',
      align: 'center',
      valign: 'middle',
      lineHeight: 1.25,
      wrap: false,
    },
    visible: false,
  });

  // 右下两块卡片：课堂讨论题与课后分析作业
  const discussCard = group(
    [
      shape('roundRect', {
        id: 'tea-qa-discuss-bg',
        name: '讨论题卡底',
        x: 0,
        y: 0,
        width: 430,
        height: 206,
        radius: 24,
        fill: { type: 'solid', color: CREAM, opacity: 1 },
        stroke: { color: BORDER, width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      icon({
        id: 'tea-qa-discuss-icon',
        name: '讨论题图标',
        x: 20,
        y: 20,
        width: 38,
        height: 38,
        icon: 'message',
        color: CORAL,
        strokeWidth: 2.2,
      }),
      t({
        id: 'tea-qa-discuss-title',
        name: '讨论题标题',
        x: 68,
        y: 18,
        width: 340,
        height: 40,
        text: '讨论题',
        style: { fontSize: 23, fontWeight: 900, color: GREEN, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-qa-discuss-body',
        name: '讨论题正文',
        x: 20,
        y: 66,
        width: 390,
        height: 76,
        text: '样本偏线上年轻用户。若要外推到线下中老年消费者，你会补充哪些调研方法？',
        style: { fontSize: 18, fontWeight: 600, color: '#40523F', lineHeight: 1.5, wrap: true },
      }),
      t({
        id: 'tea-qa-discuss-hint',
        name: '讨论题提示',
        x: 20,
        y: 150,
        width: 390,
        height: 40,
        text: '提示：拦截访问、深访、门店观察、联合样本',
        style: { fontSize: 16, fontWeight: 600, color: '#6B7861', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    ],
    {
      id: 'tea-qa-discuss',
      name: '课堂讨论题卡片',
      x: 900,
      y: 658,
      width: 430,
      height: 206,
    },
  );

  const homeworkCard = group(
    [
      shape('roundRect', {
        id: 'tea-qa-homework-bg',
        name: '课后作业卡底',
        x: 0,
        y: 0,
        width: 454,
        height: 206,
        radius: 24,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
        stroke: { color: '#2D6B65', width: 2, opacity: 1 },
        shadow: SHADOW_SOFT,
      }),
      t({
        id: 'tea-qa-homework-title',
        name: '课后作业标题',
        x: 20,
        y: 14,
        width: 320,
        height: 38,
        text: '课后分析作业',
        style: { fontSize: 23, fontWeight: 900, color: YELLOW, lineHeight: 1.25, valign: 'middle', wrap: false },
      }),
      icon({
        id: 'tea-qa-homework-icon',
        name: '课后作业图标',
        x: 402,
        y: 18,
        width: 32,
        height: 32,
        icon: 'edit',
        color: YELLOW,
        strokeWidth: 2.2,
      }),
      t({
        id: 'tea-qa-homework-1',
        name: '作业一',
        x: 20,
        y: 58,
        width: 414,
        height: 40,
        text: '① 数据摘要：用 3 个数据写一段 200 字结论',
        style: { fontSize: 16, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-qa-homework-2',
        name: '作业二',
        x: 20,
        y: 104,
        width: 414,
        height: 40,
        text: '② 小样本深访：选 1 类人群完成 3 场访谈',
        style: { fontSize: 16, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
      t({
        id: 'tea-qa-homework-3',
        name: '作业三',
        x: 20,
        y: 150,
        width: 414,
        height: 40,
        text: '③ 矩阵图：画“场景 × 价格带”矩阵并标机会',
        style: { fontSize: 16, fontWeight: 600, color: '#E7F1E8', lineHeight: 1.3, valign: 'middle', wrap: false },
      }),
    ],
    {
      id: 'tea-qa-homework',
      name: '课后分析作业卡片',
      x: 1346,
      y: 658,
      width: 454,
      height: 206,
    },
  );

  // 底部操作按钮行（提示音 / 静音 / 全屏 / 通关校验 / 重置 / 返回）
  const audioBtn = pillButton({
    id: 'tea-qa-audio',
    name: '提示音按钮',
    label: '提示音',
    x: 120,
    y: 880,
    width: 210,
    height: 58,
    tone: 'green',
    icon: 'bell',
    iconPosition: 'left',
    fontSize: 21,
  });
  const muteBtn = pillButton({
    id: 'tea-qa-mute',
    name: '静音与恢复按钮',
    label: '静音 / 恢复',
    x: 346,
    y: 880,
    width: 220,
    height: 58,
    tone: 'outline',
    icon: 'music',
    iconPosition: 'left',
    fontSize: 21,
  });
  const fullBtn = pillButton({
    id: 'tea-qa-full',
    name: '进入全屏按钮',
    label: '进入全屏',
    x: 582,
    y: 880,
    width: 200,
    height: 58,
    tone: 'yellow',
    icon: 'monitor',
    iconPosition: 'left',
    fontSize: 21,
  });
  const checkBtn = pillButton({
    id: 'tea-qa-check',
    name: '通关校验按钮',
    label: '通关校验',
    x: 798,
    y: 880,
    width: 230,
    height: 58,
    tone: 'coral',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 21,
  });
  const resetBtn = pillButton({
    id: 'tea-qa-reset',
    name: '重置本页按钮',
    label: '重置本页',
    x: 1044,
    y: 880,
    width: 230,
    height: 58,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });
  const coverBtn = pillButton({
    id: 'tea-qa-cover',
    name: '返回封面按钮',
    label: '返回封面',
    x: 1290,
    y: 880,
    width: 230,
    height: 58,
    tone: 'green',
    icon: 'home',
    iconPosition: 'left',
    fontSize: 21,
  });
  const backBtn = pillButton({
    id: 'tea-qa-back',
    name: '返回趋势页按钮',
    label: '返回趋势页',
    x: 1536,
    y: 880,
    width: 240,
    height: 58,
    tone: 'yellow',
    icon: 'arrowLeft',
    iconPosition: 'left',
    fontSize: 21,
  });

  // 底部动态提示音计数
  const counter = t({
    id: 'tea-qa-counter',
    name: '提示音计数动态文本',
    x: 1180,
    y: 988,
    width: 430,
    height: 32,
    text: '提示音 {{tea_audio_count}} 次 · 静音 {{tea_muted}}',
    style: { fontSize: 16, fontWeight: 600, color: MUTED_LIGHT, lineHeight: 1.3, valign: 'middle', wrap: false },
  });

  add(
    p,
    sampleTable,
    qaFlip,
    art,
    methodMatch,
    qaTimer,
    questionCard,
    passBadge,
    retryBadge,
    discussCard,
    homeworkCard,
    audioBtn,
    muteBtn,
    fullBtn,
    checkBtn,
    resetBtn,
    coverBtn,
    backBtn,
    counter,
    tip,
  );

  // 入场节奏：页眉首个片段为 delay 0，其余依次接续
  animate(sampleTable, 'riseIn', { startMode: 'delay', delay: 360, duration: 520 });
  animate(qaFlip, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(art, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(methodMatch, 'slideInLeft', { startMode: 'withPrev', delay: 140, duration: 560 });
  animate(qaTimer, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(questionCard, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(discussCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(homeworkCard, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(audioBtn, 'riseIn', { startMode: 'delay', delay: 980, duration: 360 });
  animate(muteBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(checkBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(coverBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(backBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(counter, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });

  // 节点交互：提示音 / 静音切换 / 全屏 / 通关校验 / 重置 / 返回
  interact(audioBtn, 'click', [act.addVar('tea_audio_count', '1'), act.audio('tea-asset-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.addVar('tea_audio_count', '1'), act.audio('tea-asset-success', false)]);
  interact(audioBtn, 'hoverEnter', [act.show('tea-qa-tip', 'fade')]);
  interact(audioBtn, 'hoverLeave', [act.hide('tea-qa-tip', 'fade')]);
  interact(audioBtn, 'pressDown', [act.show('tea-qa-tip', 'pop')]);
  interact(audioBtn, 'pressUp', [act.hide('tea-qa-tip', 'fade')]);

  interact(muteBtn, 'click', [
    act.toggleVar('tea_muted'),
    act.branch(
      when('tea_muted', 'eq', 'true'),
      [act.stopAudio()],
      [act.addVar('tea_audio_count', '1'), act.audio('tea-asset-chime', false)],
    ),
  ]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(checkBtn, 'click', [
    act.wait(120),
    act.branch(
      when('tea_qa_match', 'eq', '1'),
      [
        act.hide('tea-qa-retry', 'fade'),
        act.show('tea-qa-pass', 'pop'),
        act.audio('tea-asset-success', false),
      ],
      [
        act.hide('tea-qa-pass', 'fade'),
        act.show('tea-qa-retry', 'rise'),
        act.audio('tea-asset-chime', false),
      ],
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [act.stopAudio(), act.resetPage()]);
  interact(coverBtn, 'click', [act.stopAudio(), act.goto('tea-cover')]);
  interact(backBtn, 'click', [act.stopAudio(), act.goto('tea-trends')]);

  addFooter(p, 'tea-qa', '30 / 30 · 调研方法与口径问答（示例调研）', {
    prevPageId: 'tea-pitch',
    footerY: 986,
    buttonY: 978,
    buttonHeight: 52,
    prevX: 1620,
    prevWidth: 180,
  });

  // 页面级交互：进入延迟显示快捷键提示，F/E 全屏与退出，1/2 跳页，M 提示音，H 开关提示，点击空白收起
  interact(p, 'pageEnter', [act.wait(450), act.show('tea-qa-tip', 'pop')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.fullscreen(true)], { key: 'e' });
  interact(p, 'keyDown', [act.goto('tea-pitch')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-cover')], { key: '2' });
  interact(p, 'keyDown', [act.addVar('tea_audio_count', '1'), act.audio('tea-asset-chime', false)], { key: 'm' });
  interact(p, 'keyDown', [act.toggle('tea-qa-tip', 'fade')], { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('tea-qa-tip', 'fade'),
    act.hide('tea-qa-pass', 'fade'),
    act.hide('tea-qa-retry', 'fade'),
  ]);

  richNotes(p, {
    minutes: 4,
    script:
      '最后一页做调研方法与口径问答，把整份报告的方法再对齐一次。左上表格列出四条口径：有效样本 2,400 份（回收 2,680 份，剔除无效 280 份）；覆盖城市 12 座，按一线到三线及以下分层配额；调研周期 4 周（2026 年 3—4 月滚动投放）；样本偏差是线上偏年轻，结论仅供趋势参考，不能直接外推。右上翻转卡回答最常被问到的问题：线上样本以线上活跃用户和高线城市为主，用来判断趋势可以，但不能代表线下全量人群。左下连线配对请把线上问卷、分层配额、逻辑校验、交叉分析四种方法与作用连起来；完成后点击“通关校验”，茶饮配对全中会弹出绿色通关徽章并播放成功提示音。中间是 45 秒限时问答：请同学说出一个 2026 新茶饮趋势，并用本报告中的一个数据支撑它；先点计时器开始，再请两位同学回答。右下的讨论题是：样本偏线上年轻用户，若要外推到线下中老年消费者，你会补充哪些方法？提示可以往拦截访问、深访、门店观察与联合样本方向想。课后分析作业有三项：用 3 个数据写一段 200 字结论；选 1 类人群完成 3 场访谈；画“场景 × 价格带”矩阵并标出两个机会位。底部与页面级按钮支持播放提示音、静音与恢复、进入与退出全屏、重置本页、返回封面与返回趋势页。',
    goal: '集中回应调研口径与样本边界的高频问题，通过配对、限时问答与讨论题检验方法理解，并布置可执行的课后分析作业。',
    points: [
      '四条口径：有效样本 2,400 份、覆盖 12 座城市、调研周期 4 周、样本偏线上年轻，结论不外推全量。',
      'Q&A 核心：线上样本能代表“线上活跃用户与高线城市”的偏好，适合判断趋势方向，不适合直接估算线下中老年人群规模。',
      '方法配对：线上问卷→快速回收偏好数据；分层配额→保证线级与年龄均衡；逻辑校验→剔除无效与重复设备；交叉分析→把人群、场景与价格带连起来。',
      '限时问答与讨论：45 秒内说出一个趋势并给出数据支撑；讨论外推线下人群的补充方法，如拦截访问、深访、门店观察、联合样本。',
      '课后作业：数据摘要 200 字、1 类人群 3 场深访、“场景 × 价格带”机会矩阵图。',
    ],
    question: '线上样本不能代表线下中老年消费者，那这份报告还有价值吗？如果要外推到线下，你最先补充哪种方法？',
    answer: '有价值：报告的目标是判断趋势方向与结构差异，而不是估算全量规模。若要外推线下中老年，优先补充线下门店拦截访问与社区深访，再叠加联合样本校正年龄与城市结构，最后做分人群加权。',
    operation: '在左侧连线配对中把四种方法连到对应作用，点击检查后按“通关校验”查看通关徽章与提示音；点击右上 Q&A 卡翻面查看口径边界；点击计时器开始 45 秒限时问答；点击“提示音”播放提示音、“静音 / 恢复”切换音效、“进入全屏”或按 F 全屏、按 E 退出全屏、“重置本页”重置问答页、“返回封面 / 返回趋势页”跳转；按 1 回上一页路演模板、按 2 回封面、按 M 播放提示音、按 H 开关快捷键提示，点击空白画布收起提示与徽章。',
    transition: '方法与口径到这里全部交代完毕。请带着课后作业继续分析：用数据写结论、用深访补足样本、用矩阵找机会。感谢聆听！',
  });
  return p;
}

// ================================================================
// 第 5—7 章扩展页（11—29 页）通用小组件
// ================================================================

/** 扩展页卡片底板：奶白圆角卡片 + 浅描边 + 柔和投影 */
function extCard(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { fill?: string; stroke?: string; strokeWidth?: number; radius?: number; shadow?: boolean } = {},
): ShapeNode {
  return shape('roundRect', {
    id,
    name,
    x,
    y,
    width,
    height,
    radius: options.radius ?? 28,
    fill: { type: 'solid', color: options.fill ?? PAPER, opacity: 1 },
    stroke: { color: options.stroke ?? BORDER, width: options.strokeWidth ?? 2, opacity: 1 },
    ...(options.shadow === false ? {} : { shadow: SHADOW_SOFT }),
  });
}

/** 扩展页文本：默认左对齐、垂直居中、单行不换行，可覆盖任意文字样式 */
function extText(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  style: Partial<TextNode['style']> = {},
): TextNode {
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    style: {
      fontSize: 20,
      fontWeight: 600,
      color: INK,
      lineHeight: 1.35,
      align: 'left',
      valign: 'middle',
      wrap: false,
      ...style,
    },
  });
}

/** 扩展页贴纸胶囊：带圆角底色的单行文字节点 */
function extChip(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  background: string,
  color: string,
  style: Partial<TextNode['style']> = {},
): TextNode {
  return t({
    id,
    name,
    x,
    y,
    width,
    height,
    text,
    padding: 8,
    radius: Math.min(28, Math.round(height / 2)),
    background: { type: 'solid', color: background, opacity: 1 },
    style: {
      fontSize: 20,
      fontWeight: 800,
      color,
      lineHeight: 1.25,
      align: 'center',
      valign: 'middle',
      wrap: false,
      ...style,
    },
  });
}

// ================================================================
// 11 章节五 · 实战闯关工坊（扩展章节过场页）
// ================================================================
function extCh05Page(): Page {
  const p = page(
    'tea-ch05',
    '章节五 · 实战闯关工坊',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeInOutCubic' },
  );

  // 底层波点与几何装饰
  add(
    p,
    ...polka('e11', [
      { x: 60, y: 120, size: 40, color: YELLOW, opacity: 0.14 },
      { x: 1820, y: 80, size: 46, color: CORAL, opacity: 0.35 },
      { x: 1840, y: 760, size: 34, color: YELLOW, opacity: 0.18 },
      { x: 80, y: 880, size: 30, color: CORAL, opacity: 0.22 },
    ]),
    shape('ellipse', {
      id: 'e11-bg-circle',
      name: '背景深绿圆',
      x: 660,
      y: 280,
      width: 760,
      height: 760,
      fill: { type: 'solid', color: '#1A5653', opacity: 0.45 },
    }),
    shape('ellipse', {
      id: 'e11-bg-ring',
      name: '背景圆环',
      x: 880,
      y: 650,
      width: 300,
      height: 300,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: YELLOW, width: 12, opacity: 0.18 },
    }),
  );

  // 左侧章节主视觉
  const kicker = extText('e11-kicker', '章节眉标', 130, 148, 700, 40, 'CHAPTER 05 · 实战篇', {
    fontSize: 25,
    fontWeight: 800,
    color: YELLOW,
    letterSpacing: 4,
  });
  const bigNum = extText('e11-bignum', '章节大数字 05', 118, 194, 480, 232, '05', {
    fontSize: 200,
    fontWeight: 900,
    color: CORAL,
    lineHeight: 1.05,
  });
  const title = extText('e11-title', '章节标题', 130, 438, 980, 108, '数据闯关工坊', {
    fontSize: 86,
    fontWeight: 900,
    color: CREAM,
    lineHeight: 1.15,
  });
  const subtitle = extText(
    'e11-subtitle',
    '章节副标题',
    132,
    556,
    900,
    52,
    '把调研方法变成 7 关小游戏：敲地鼠、现场计票、调价格带、排场景、记偏好、抢快答、限时闯关',
    { fontSize: 24, fontWeight: 600, color: '#CFE3D8', wrap: true, lineHeight: 1.45 },
  );
  const note = extText('e11-note', '章节提示', 132, 648, 900, 34, '过关提示：每关都能重玩；计分题的首答正确率与连击会影响最终徽章。', {
    fontSize: 20,
    fontWeight: 600,
    color: MUTED_DARK,
  });

  // 右侧任务清单面板
  const ch05Tasks = [
    { icon: 'target', title: '第 1 关 · 数杯敲地鼠', desc: '36 ÷ 4 = ? 敲出正确答案的数量' },
    { icon: 'chartBar', title: '第 2 关 · 现场投票计票', desc: '三款新品现场投票，票数与占比实时更新' },
    { icon: 'chartLine', title: '第 3 关 · 价格带实验台', desc: '双滑块调价，毛利率实时算，生成定价建议' },
    { icon: 'layers', title: '第 4 关 · 消费场景排序', desc: '按周频次拖动排列五类消费场景' },
    { icon: 'users', title: '第 5 关 · 画像偏好配对', desc: '翻开人群卡记偏好，再完成连线配对' },
    { icon: 'clock', title: '第 6 关 · 读图快问快答', desc: '60 秒计时抢答：市场规模与增速' },
    { icon: 'zap', title: '第 7 关 · 限时调研闯关', desc: '两空填空 + 领取闯关徽章 + 彩带通关' },
  ];
  const taskRows: SceneNode[] = ch05Tasks.flatMap((task, index) => {
    const top = 90 + index * 72;
    return [
      shape('roundRect', {
        id: `e11-task-${index + 1}-bg`,
        name: `任务 ${index + 1} 底`,
        x: 28,
        y: top,
        width: 624,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: '#FFF6DC', opacity: 1 },
        stroke: { color: '#E8D9A6', width: 1.5, opacity: 1 },
      }),
      icon({
        id: `e11-task-${index + 1}-icon`,
        name: `任务 ${index + 1} 图标`,
        x: 46,
        y: top + 15,
        width: 34,
        height: 34,
        icon: task.icon,
        color: GREEN,
        strokeWidth: 2.2,
      }),
      extText(`e11-task-${index + 1}-title`, `任务 ${index + 1} 名称`, 94, top + 5, 540, 28, task.title, {
        fontSize: 19,
        fontWeight: 800,
        color: GREEN,
      }),
      extText(`e11-task-${index + 1}-desc`, `任务 ${index + 1} 说明`, 94, top + 33, 540, 24, task.desc, {
        fontSize: 15,
        fontWeight: 600,
        color: '#55614D',
      }),
    ];
  });
  const taskPanel = group(
    [
      extCard('e11-panel-bg', '任务清单面板底', 0, 0, 680, 640, { radius: 32 }),
      extText('e11-panel-title', '任务清单标题', 30, 22, 440, 44, '本章 7 关任务清单', {
        fontSize: 30,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e11-panel-chip', '章节号贴纸', 536, 22, 116, 38, '第 5 章', GREEN, YELLOW, { fontSize: 18 }),
      ...taskRows,
      extText('e11-panel-hint', '面板底部提示', 30, 596, 624, 28, '点「开始闯关」或按 1 键进入第 1 关，每关都可重新开始。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
      }),
    ],
    { id: 'e11-tasks', name: '第 5 章任务清单', x: 1120, y: 196, width: 680, height: 640 },
  );

  // 闯关规则热点（挂在面板右下角外侧）
  const ruleHotspot = hotspot({
    id: 'e11-hs-rule',
    name: '闯关规则热点',
    x: 1774,
    y: 856,
    width: 52,
    height: 52,
    label: '闯关规则',
    tip: '闯关规则：7 关都是独立小游戏，可反复重玩；答对计分题计入总分，连续首答正确会触发连击加成；全部完成后可去第 6 章继续数据课堂。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  // 开始按钮
  const startBtn = pillButton({
    id: 'e11-start',
    name: '开始闯关按钮',
    label: '开始闯关',
    x: 132,
    y: 704,
    width: 360,
    height: 76,
    tone: 'yellow',
    icon: 'play',
    iconPosition: 'left',
    fontSize: 30,
  });
  interact(startBtn, 'click', [act.audio('tea-asset-chime', false), act.goto('tea-mole')]);

  // 漂浮星标
  const star = shape('star', {
    id: 'e11-star',
    name: '漂浮星标',
    x: 980,
    y: 214,
    width: 74,
    height: 74,
    sides: 5,
    innerRadius: 0.45,
    rotation: 10,
    fill: { type: 'solid', color: YELLOW, opacity: 1 },
    stroke: { color: CORAL, width: 5, opacity: 1 },
  });

  add(p, kicker, bigNum, title, subtitle, note, taskPanel, ruleHotspot, startBtn, star);

  // 入场节奏：kicker 首片 delay 0，其余同一拍错峰；任务面板与按钮另起拍
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 280 });
  animate(bigNum, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(title, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });
  animate(note, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(taskPanel, 'riseIn', { startMode: 'delay', delay: 320, duration: 500 });
  animate(ruleHotspot, 'zoomIn', { startMode: 'withPrev', delay: 280, duration: 360 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 420 });
  animate(star, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1700 });

  // 页面级交互：记录进度，快捷键 1 开始闯关 / F 全屏
  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'ch05')]);
  interact(p, 'keyDown', [act.goto('tea-mole')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '我们进入第 5 章「数据闯关工坊」。这一章把前面讲过的调研方法变成 7 关小游戏：第 1 关打地鼠算术，用 36 ÷ 4 的算式决定要敲几只地鼠；第 2 关现场投票计票，为三款新品投票并实时看票数与占比；第 3 关价格带实验台，用双滑块调价、算毛利率并生成定价建议；第 4 关消费场景排序，按周频次拖动排列五类场景；第 5 关画像偏好配对，先翻人群卡记偏好，再做连线配对；第 6 关读图快问快答，60 秒内读懂市场规模与增速；第 7 关限时调研闯关，两空填空后领取闯关徽章。点击「开始闯关」或按 1 键进入第 1 关。',
    goal: '用章节任务清单建立闯关预期，说明 7 关分别训练哪一种调研能力，并引导进入第 1 关打地鼠算术。',
    points: [
      '第 1—3 关训练「数字敏感度」：算术计数、现场投票统计、定价与毛利率。',
      '第 4—5 关训练「结构化归类」：场景排序与人群偏好配对。',
      '第 6—7 关训练「限时决策」：读图抢答与综合填空闯关。',
      '闯关规则：可反复重玩，计分题计入总分，连续首答正确触发连击加成。',
    ],
    question: '7 关里你最想先挑战哪一关？猜一猜哪一关最难？',
    answer: '答案开放。通常第 3 关（价格带实验台）和第 6 关（读图快问快答）最容易出错：一个要理解毛利率公式，一个要在 60 秒内抓住规模与增速的区别。',
    operation: '点击右侧面板右下角的「闯关规则」热点查看规则说明；点击「开始闯关」按钮或按 1 键进入第 1 关打地鼠算术；按 F 进入全屏。',
    transition: '规则清楚了，先热身：算出 36 ÷ 4，敲出对应数量的地鼠，闯过第 1 关。',
  });
  return p;
}

// ================================================================
// 12 打地鼠算术关（核心玩法：算式结果 → 敲对应数量的地鼠）
// ================================================================
function extMolePage(): Page {
  const p = page(
    'tea-mole',
    '打地鼠算术关',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  // 底层波点
  add(
    p,
    ...polka('e12', [
      { x: 60, y: 300, size: 30, color: GREEN, opacity: 0.14 },
      { x: 1840, y: 420, size: 26, color: CORAL, opacity: 0.3 },
      { x: 1780, y: 940, size: 34, color: GREEN, opacity: 0.12 },
    ]),
  );

  addHeader(p, 'e12', 'LEVEL 01 · 打地鼠算术', '打地鼠算术：答案是几，就敲几只', {
    intro: '读题列式：36 杯轻乳茶平均分到 4 个高峰时段，每个时段多少杯？算出结果，敲击同样数量的地鼠。',
    introWidth: 1420,
    sticker: { text: '数学 × 市场调研', x: 1470, y: 84, width: 330, bg: GREEN, color: YELLOW, rotation: -1.5 },
  });

  // 左侧：题面卡
  const questionCard = group(
    [
      extCard('e12-q-bg', '题面卡底', 0, 0, 620, 330, { stroke: GREEN, strokeWidth: 3 }),
      extChip('e12-q-tag', '题面标签', 26, 22, 210, 38, '今日题面 · 单店模型', GREEN, YELLOW, { fontSize: 18 }),
      extText(
        'e12-q-title',
        '题面问题',
        26,
        74,
        568,
        96,
        '一家门店周四卖出 36 杯轻乳茶，平均分到 4 个高峰时段。每个时段平均卖出多少杯？',
        { fontSize: 25, fontWeight: 800, color: GREEN, wrap: true, lineHeight: 1.45 },
      ),
      extText('e12-q-formula', '算式', 26, 180, 568, 72, '36 ÷ 4 = ?', {
        fontSize: 56,
        fontWeight: 900,
        color: CORAL_DEEP,
      }),
      extText('e12-q-rule', '作答规则', 26, 258, 568, 52, '规则：算出「?」是几，就敲几只地鼠；敲中 9 只全部消失即通关，想清楚再下手。', {
        fontSize: 18,
        fontWeight: 700,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e12-question', name: '打地鼠题面卡', x: 120, y: 212, width: 620, height: 330 },
  );

  // 左侧：实时计分板
  const statusCard = group(
    [
      extCard('e12-hud-bg', '计分板底', 0, 0, 620, 240, {
        fill: GREEN,
        stroke: '#2D6B65',
        strokeWidth: 2,
        radius: 28,
      }),
      extText('e12-hud-label', '计分板标签', 28, 18, 360, 34, '敲击进度', {
        fontSize: 22,
        fontWeight: 800,
        color: YELLOW,
      }),
      extText('e12-hits', '已敲击动态文本', 28, 56, 564, 76, '已敲击 {{tea_ext_mole_hits}} / 9 只', {
        fontSize: 52,
        fontWeight: 900,
        color: CREAM,
      }),
      extText(
        'e12-hud-status',
        '敲击状态动态文本',
        28,
        138,
        564,
        44,
        "{{tea_ext_mole_hits == '9' ? '通关：36 ÷ 4 = 9，9 只全部敲中！' : '继续算：36 ÷ 4 等于几？差几只就再敲几只。'}}",
        { fontSize: 20, fontWeight: 700, color: '#CFE3D8' },
      ),
    ],
    { id: 'e12-status', name: '打地鼠计分板', x: 120, y: 566, width: 620, height: 240 },
  );

  // 计分板底部提示条（初始隐藏，由「算式提示」按钮切换）
  const hint = extChip(
    'e12-hint',
    '算式提示（初始隐藏）',
    148,
    758,
    564,
    34,
    '提示：36 ÷ 4 = 9，先敲 9 只；多敲或少敲都不算通关。',
    '#174C49',
    YELLOW,
    { fontSize: 17 },
  );
  hint.visible = false;

  // 左侧按钮
  const resetBtn = pillButton({
    id: 'e12-reset',
    name: '重新开始按钮',
    label: '重新开始',
    x: 120,
    y: 828,
    width: 300,
    height: 62,
    tone: 'coral',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 22,
  });
  const hintBtn = pillButton({
    id: 'e12-hint-btn',
    name: '算式提示按钮',
    label: '算式提示',
    x: 440,
    y: 828,
    width: 280,
    height: 62,
    tone: 'outline',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 22,
  });

  // 右侧：敲击区标题与 9 只地鼠
  const gridTitle = extText('e12-grid-title', '敲击区标题', 800, 248, 460, 42, '敲击区：9 只地鼠', {
    fontSize: 28,
    fontWeight: 900,
    color: GREEN,
  });
  const gridHint = extText('e12-grid-hint', '敲击区提示', 1160, 254, 560, 32, '每只地鼠只能敲一次，想清楚再下手', {
    fontSize: 18,
    fontWeight: 600,
    color: MUTED_LIGHT,
    align: 'right',
  });

  const moleTones = [
    { bg: CORAL, hover: '#FF967E', color: GREEN },
    { bg: YELLOW, hover: '#FFE88C', color: GREEN },
    { bg: GREEN, hover: '#1A5656', color: CREAM },
  ];
  const moleButtons: ButtonNode[] = [];
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const tone = moleTones[i % 3];
    const mole = btn({
      id: `e12-mole-${i + 1}`,
      name: `地鼠 ${i + 1}（点击敲击）`,
      x: 800 + col * 320,
      y: 320 + row * 170,
      width: 280,
      height: 140,
      label: `敲地鼠 ${i + 1}`,
      icon: 'zap',
      iconPosition: 'left',
      hoverEffect: 'lift',
      style: {
        background: tone.bg,
        hoverBackground: tone.hover,
        textColor: tone.color,
        fontSize: 24,
        fontWeight: 800,
        radius: 26,
        borderColor: GREEN,
        borderWidth: 3,
        paddingX: 18,
      },
      shadow: SHADOW_SOFT,
    });
    animate(mole, 'shake', { trigger: 'click', startMode: 'delay', delay: 0, duration: 320 });
    interact(mole, 'click', [
      act.addVar('tea_ext_mole_hits', '1'),
      act.audio('tea-asset-chime', false),
      act.wait(160),
      act.hide(mole.id, 'pop'),
      act.branch(
        when('tea_ext_mole_hits', 'gte', '9'),
        [
          act.show('e12-success', 'pop'),
          act.show('e12-fx', 'none'),
          act.audio('tea-asset-success', false),
        ],
        [],
      ),
    ]);
    moleButtons.push(mole);
  }

  // 通关横幅（初始隐藏）
  const againBtn = pillButton({
    id: 'e12-again',
    name: '通关横幅再来一局按钮',
    label: '再来一局',
    x: 280,
    y: 168,
    width: 300,
    height: 60,
    tone: 'yellow',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 22,
  });
  const successBanner = group(
    [
      extCard('e12-success-bg', '通关横幅底', 0, 0, 860, 250, {
        fill: GREEN,
        stroke: YELLOW,
        strokeWidth: 4,
        radius: 32,
      }),
      extText('e12-success-title', '通关横幅标题', 24, 18, 812, 76, '通关！36 ÷ 4 = 9', {
        fontSize: 54,
        fontWeight: 900,
        color: YELLOW,
        align: 'center',
      }),
      extText('e12-success-sub', '通关横幅副标题', 24, 96, 812, 44, '9 只地鼠全部敲中，算得又快又准！', {
        fontSize: 24,
        fontWeight: 700,
        color: CREAM,
        align: 'center',
      }),
      againBtn,
    ],
    { id: 'e12-success', name: '打地鼠通关横幅（初始隐藏）', x: 780, y: 300, width: 860, height: 250, visible: false },
  );

  // 彩带粒子特效（初始隐藏，由通关分支触发）
  const fx = effect({
    id: 'e12-fx',
    name: '通关彩带特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 70,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    questionCard,
    statusCard,
    hint,
    resetBtn,
    hintBtn,
    gridTitle,
    gridHint,
    ...moleButtons,
    successBanner,
    fx,
  );

  // 入场节奏：题面卡起拍 320ms，地鼠依次弹出；地鼠点击 shake 为点击触发，不占入场轨道
  animate(questionCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(statusCard, 'riseIn', { startMode: 'delay', delay: 400, duration: 480 });
  animate(gridTitle, 'fadeIn', { startMode: 'delay', delay: 360, duration: 320 });
  animate(gridHint, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 300 });
  moleButtons.forEach((mole, index) => {
    animate(mole, 'zoomIn', { startMode: 'delay', delay: 460 + index * 30, duration: 300 });
  });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 700, duration: 380 });
  animate(hintBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });

  // 节点交互：重新开始（清零变量 + 隐藏横幅与特效 + 重建本页）；提示切换
  const restartActions = [
    act.stopAudio(),
    act.setVar('tea_ext_mole_hits', '0'),
    act.hide('e12-success', 'fade'),
    act.hide('e12-fx', 'none'),
    act.resetPage(),
  ];
  interact(resetBtn, 'click', restartActions);
  interact(againBtn, 'click', restartActions);
  interact(hintBtn, 'click', [act.toggle('e12-hint', 'fade')]);

  addFooter(p, 'e12', '12 / 30 · 实战第 1 关 · 数杯敲地鼠', {
    prevPageId: 'tea-ch05',
    nextPageId: 'tea-poll',
    nextLabel: '下一页：现场计票台',
  });

  // 页面级交互：进入清零敲击数，快捷键 1 下一关 / 2 回章节 / H 提示 / F 全屏
  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'mole'), act.setVar('tea_ext_mole_hits', '0')]);
  interact(p, 'keyDown', [act.goto('tea-poll')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-ch05')], { key: '2' });
  interact(p, 'keyDown', [act.toggle('e12-hint', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e12-hint', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 1 关是打地鼠算术。题面是单店模型里最常见的一道除法：一家门店周四卖出 36 杯轻乳茶，平均分到 4 个高峰时段，每个时段平均卖出多少杯？列式 36 ÷ 4 = 9。右边有 9 只地鼠，算出结果是 9，就敲 9 只。每敲一只，左上计分板的「已敲击 x / 9 只」就会加 1；敲满 9 只，弹出通关横幅并撒下彩带。注意每只地鼠只能敲一次，想清楚再下手。如果一时算不出来，可以点「算式提示」按钮；点「重新开始」会把敲击数清零并把 9 只地鼠放回原位。',
    goal: '用打地鼠游戏把「算式结果 → 数量对应」练成条件反射，同时在情境中体会客单价与时段分布的单店模型。',
    points: [
      '读题列式：把「平均分到 4 个时段」翻译成除法 36 ÷ 4 = 9。',
      '数量对应：答案 9 对应敲击 9 只地鼠，计分板动态显示「已敲击 x / 9 只」。',
      '交互反馈：点击地鼠会抖动并隐藏，每敲一只播放提示音，变量 tea_ext_mole_hits 累加 1。',
      '通关条件：分支判断 tea_ext_mole_hits ≥ 9 时显示通关横幅并触发彩带特效。',
    ],
    question: '如果门店改成分到 6 个时段，每个时段平均卖出多少杯？要敲几只地鼠？',
    answer: '36 ÷ 6 = 6，每个时段平均 6 杯，应敲 6 只地鼠；可以用「重新开始」后再验证一次。',
    operation: '算一算 36 ÷ 4，点击右侧任意 9 只地鼠；点击「算式提示」或按 H 开关提示条；点击「重新开始」或通关横幅里的「再来一局」清零重玩；按 1 进入现场投票计票台，按 2 回第 5 章章节页，按 F 全屏。',
    transition: '算术热身完成，下一关把课堂变成投票现场：三款新品，你会把票投给谁？',
  });
  return p;
}

// ================================================================
// 13 现场投票计票台（现场问卷投票实时计票玩法）
// ================================================================
function extPollPage(): Page {
  const p = page(
    'tea-poll',
    '现场投票计票台',
    { type: 'gradient', color: '#FFF6E0', color2: '#FFE9C4', angle: 140 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e13', [
      { x: 60, y: 300, size: 32, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 120, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1820, y: 540, size: 24, color: CORAL, opacity: 0.28 },
    ]),
  );

  addHeader(p, 'e13', 'LEVEL 02 · 现场投票', '现场投票计票台：三款新品，谁最想喝？', {
    intro: '模拟一次现场问卷投票：每位同学点一下为喜欢的新品投票，票数与占比实时更新，最后揭晓 1,200 份样本结果。',
    introWidth: 1440,
    sticker: { text: '实时计票 · 0 票起', x: 1480, y: 84, width: 320, bg: CORAL, color: GREEN, rotation: 1.2 },
  });

  // 三张投票选项卡
  const pollOptions = [
    { key: 'a', title: '清爽柠檬茶', desc: '鲜果现制 · 18 元', icon: 'sun', color: TEAL, buttonTone: 'green' as NavTone, sample: '46%（552 票）', chipBg: TEAL, chipColor: CREAM },
    { key: 'b', title: '厚乳轻乳茶', desc: '原叶茶底 · 20 元', icon: 'heart', color: CORAL, buttonTone: 'coral' as NavTone, sample: '34%（408 票）', chipBg: CORAL, chipColor: GREEN },
    { key: 'c', title: '原叶纯茶', desc: '零糖零卡 · 14 元', icon: 'leaf', color: GREEN, buttonTone: 'yellow' as NavTone, sample: '20%（240 票）', chipBg: GREEN, chipColor: YELLOW },
  ];

  const voteCards: GroupNode[] = pollOptions.map((option, index) => {
    const voteBtn = pillButton({
      id: `e13-vote-${option.key}`,
      name: `为${option.title}投票按钮`,
      label: '投它一票',
      x: 28,
      y: 250,
      width: 464,
      height: 64,
      tone: option.buttonTone,
      icon: 'thumbsUp',
      iconPosition: 'left',
      fontSize: 24,
    });
    animate(voteBtn, 'pop', { trigger: 'click', startMode: 'delay', delay: 0, duration: 300 });
    interact(voteBtn, 'click', [
      act.addVar(`tea_ext_poll_${option.key}`, '1'),
      act.addVar('tea_ext_poll_total', '1'),
      act.audio('tea-asset-chime', false),
    ]);
    return group(
      [
        extCard(`e13-card-${option.key}-bg`, `${option.title}卡片底`, 0, 0, 520, 400, {
          stroke: GREEN,
          strokeWidth: 3,
          radius: 30,
        }),
        shape('ellipse', {
          id: `e13-card-${option.key}-icon-bg`,
          name: `${option.title}图标底`,
          x: 28,
          y: 26,
          width: 76,
          height: 76,
          fill: { type: 'solid', color: option.color, opacity: 1 },
        }),
        icon({
          id: `e13-card-${option.key}-icon`,
          name: `${option.title}图标`,
          x: 45,
          y: 43,
          width: 42,
          height: 42,
          icon: option.icon,
          color: CREAM,
          strokeWidth: 2.2,
        }),
        extText(`e13-card-${option.key}-title`, `${option.title}名称`, 124, 30, 372, 44, option.title, {
          fontSize: 31,
          fontWeight: 900,
          color: GREEN,
        }),
        extText(`e13-card-${option.key}-desc`, `${option.title}说明`, 124, 76, 372, 30, option.desc, {
          fontSize: 18,
          fontWeight: 600,
          color: MUTED_LIGHT,
        }),
        extText(
          `e13-card-${option.key}-count`,
          `${option.title}实时票数`,
          28,
          140,
          300,
          76,
          `{{tea_ext_poll_${option.key}}} 票`,
          { fontSize: 62, fontWeight: 900, color: GREEN },
        ),
        extText(
          `e13-card-${option.key}-pct`,
          `${option.title}实时占比`,
          326,
          148,
          166,
          58,
          `{{tea_ext_poll_total == '0' ? '0' : round(tea_ext_poll_${option.key} * 100 / tea_ext_poll_total)}}%`,
          { fontSize: 40, fontWeight: 900, color: CORAL_DEEP, align: 'right' },
        ),
        voteBtn,
        extText(`e13-card-${option.key}-note`, `${option.title}投票说明`, 28, 326, 464, 26, '1 次点击 = 1 位现场观众 1 票', {
          fontSize: 15,
          fontWeight: 600,
          color: MUTED_LIGHT,
          align: 'center',
        }),
      ],
      { id: `e13-card-${option.key}`, name: `${option.title}投票卡`, x: 120 + index * 560, y: 216, width: 520, height: 400 },
    );
  });

  // 实时计票条（深绿）
  const tallyBar = group(
    [
      extCard('e13-tally-bg', '实时计票条底', 0, 0, 1680, 150, {
        fill: GREEN,
        stroke: '#2D6B65',
        strokeWidth: 2,
        radius: 28,
      }),
      extText('e13-tally-label', '计票条标签', 28, 16, 200, 34, '实时计票', {
        fontSize: 22,
        fontWeight: 800,
        color: YELLOW,
      }),
      extText('e13-tally-total', '总票数动态文本', 28, 56, 420, 56, '总票数 {{tea_ext_poll_total}} 票', {
        fontSize: 40,
        fontWeight: 900,
        color: CREAM,
      }),
      extText(
        'e13-tally-lead',
        '当前领先动态文本',
        470,
        26,
        530,
        42,
        "{{if(tea_ext_poll_total == '0', '当前领先：等待第一票', if(tea_ext_poll_a >= tea_ext_poll_b && tea_ext_poll_a >= tea_ext_poll_c, '当前领先：清爽柠檬茶', if(tea_ext_poll_b >= tea_ext_poll_c, '当前领先：厚乳轻乳茶', '当前领先：原叶纯茶')))}}",
        { fontSize: 24, fontWeight: 800, color: YELLOW },
      ),
      extText('e13-tally-rule', '计票口径说明', 470, 78, 530, 36, '计票口径：1 次点击 = 1 票；占比 = 该款票数 ÷ 总票数', {
        fontSize: 18,
        fontWeight: 600,
        color: '#CFE3D8',
      }),
    ],
    { id: 'e13-tally', name: '实时计票条', x: 120, y: 648, width: 1680, height: 150 },
  );

  // 计票口径热点（计票条中部）
  const tallyHotspot = hotspot({
    id: 'e13-hs-rule',
    name: '计票口径热点',
    x: 1146,
    y: 690,
    width: 52,
    height: 52,
    label: '计票口径',
    tip: '计票口径：1 次点击 = 1 位现场观众 1 票；同一设备可重复点击模拟多人投票；样本结果来自 1,200 份现场问卷，仅代表参考样本，不代表全量人群。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'top',
    pulse: true,
    tipWidth: 340,
  });

  // 操作按钮（叠放在计票条右侧）
  const revealBtn = pillButton({
    id: 'e13-reveal',
    name: '揭晓样本结果按钮',
    label: '揭晓样本结果',
    x: 1236,
    y: 682,
    width: 270,
    height: 62,
    tone: 'coral',
    icon: 'chartBar',
    iconPosition: 'left',
    fontSize: 22,
  });
  const resetBtn = pillButton({
    id: 'e13-reset',
    name: '重置计票按钮',
    label: '重置计票',
    x: 1526,
    y: 682,
    width: 244,
    height: 62,
    tone: 'yellow',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 22,
  });

  // 样本结果卡（初始隐藏）
  const sampleCard = group(
    [
      extCard('e13-sample-bg', '样本结果卡底', 0, 0, 1680, 122, {
        fill: '#FFF1BF',
        stroke: '#E4C560',
        strokeWidth: 2,
        radius: 24,
      }),
      extText('e13-sample-title', '样本结果标题', 24, 10, 800, 30, '样本结果 · 1,200 份现场问卷（示例）', {
        fontSize: 20,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e13-sample-a', '样本结果清爽柠檬茶', 24, 48, 360, 42, `清爽柠檬茶 ${pollOptions[0].sample}`, TEAL, CREAM, { fontSize: 18 }),
      extChip('e13-sample-b', '样本结果厚乳轻乳茶', 400, 48, 360, 42, `厚乳轻乳茶 ${pollOptions[1].sample}`, CORAL, GREEN, { fontSize: 18 }),
      extChip('e13-sample-c', '样本结果原叶纯茶', 776, 48, 360, 42, `原叶纯茶 ${pollOptions[2].sample}`, GREEN, YELLOW, { fontSize: 18 }),
      extText('e13-sample-note', '样本结果说明', 1160, 46, 496, 48, '现场票数只代表本班样本；样本结果来自更大规模的 1,200 份问卷，用来对比现场投票是否一致。', {
        fontSize: 15,
        fontWeight: 600,
        color: '#4E5636',
        wrap: true,
        lineHeight: 1.35,
      }),
    ],
    { id: 'e13-sample', name: '样本结果卡（初始隐藏）', x: 120, y: 812, width: 1680, height: 122, visible: false },
  );

  // 星光粒子特效（初始隐藏）
  const fx = effect({
    id: 'e13-fx',
    name: '揭晓星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 48,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, ...voteCards, tallyBar, tallyHotspot, revealBtn, resetBtn, sampleCard, fx);

  // 入场节奏
  voteCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 300 + index * 60, duration: 460 });
  });
  animate(tallyBar, 'riseIn', { startMode: 'delay', delay: 500, duration: 460 });
  animate(tallyHotspot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 320 });
  animate(revealBtn, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 360 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 360 });

  // 节点交互：揭晓样本结果 / 重置计票
  interact(revealBtn, 'click', [
    act.show('e13-sample', 'rise'),
    act.show('e13-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(revealBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('tea_ext_poll_a', '0'),
    act.setVar('tea_ext_poll_b', '0'),
    act.setVar('tea_ext_poll_c', '0'),
    act.setVar('tea_ext_poll_total', '0'),
    act.hide('e13-sample', 'fade'),
    act.hide('e13-fx', 'none'),
    act.audio('tea-asset-chime', false),
  ]);

  addFooter(p, 'e13', '13 / 30 · 实战第 2 关 · 现场投票计票台', {
    prevPageId: 'tea-mole',
    nextPageId: 'tea-pricing',
    nextLabel: '下一页：价格带实验台',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'poll')]);
  interact(p, 'keyDown', [act.goto('tea-pricing')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-mole')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e13-sample', 'fade'), act.hide('e13-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 2 关是现场投票计票台。三张卡片分别是清爽柠檬茶（18 元）、厚乳轻乳茶（20 元）和原叶纯茶（14 元）。请现场的同学点「投它一票」，每点一次，票数加 1，总票数和每款占比会实时更新；中间「当前领先」那句动态文本会自动判断哪一款票数最高。投完以后点「揭晓样本结果」，下方会滑出 1,200 份现场问卷的样本结果：清爽柠檬茶 46%、厚乳轻乳茶 34%、原叶纯茶 20%，同时撒出星光特效。请对比一下：本班投票和样本结果一致吗？为什么会有差异？点「重置计票」可以把四张票数全部清零重新开始。',
    goal: '通过现场投票与实时计票，理解频数、总票数与占比三者之间的关系，并比较小样本现场投票与大样本调查结果的差异。',
    points: [
      '实时计票：变量 tea_ext_poll_a / b / c 与总票数 tea_ext_poll_total 由点击事件累加。',
      '占比计算：占比 = 该款票数 ÷ 总票数，动态文本用表达式实时计算并四舍五入到整数。',
      '领先判断：动态文本用条件表达式在平局或零票时给出不同提示。',
      '样本对照：1,200 份问卷样本结果为 46% / 34% / 20%，与现场投票对照，理解小样本波动。',
    ],
    question: '为什么本班 20 人的投票结果，和 1,200 份样本的占比可能完全不一样？',
    answer: '小样本随机波动大；本班同学在年龄、性别、城市线上高度相似，属于同质化样本，而 1,200 份问卷做了城市线级与年龄配额，结构更均衡。',
    operation: '点击三张卡片中的「投它一票」按钮模拟现场投票，观察票数、占比和「当前领先」动态文本；点击「揭晓样本结果」查看样本占比与星光特效；点击「重置计票」把票数清零；点击计票条上的「计票口径」热点查看口径说明；按 1 进入价格带实验台，按 2 回打地鼠关，按 F 全屏，点击空白隐藏样本结果卡。',
    transition: '投票告诉我们大家想要什么，接下来算算账：一杯茶定价多少、成本多少，毛利率才划得来？',
  });
  return p;
}

// ================================================================
// 14 价格带实验台（价格带探索滑块玩法）
// ================================================================
function extPricingPage(): Page {
  const p = page(
    'tea-pricing',
    '价格带实验台',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e14', [
      { x: 60, y: 260, size: 34, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 300, size: 30, color: GREEN, opacity: 0.14 },
      { x: 1820, y: 760, size: 38, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e14', 'LEVEL 03 · 价格带探索', '价格带实验台：18 元的一杯茶怎么算账', {
    intro: '拖动两个滑块：定价越高、成本越低，毛利率越高——但价格带决定了你卖给谁。调完点击按钮生成定价建议。',
    introWidth: 1440,
    sticker: { text: '双滑块 · 毛利率实时算', x: 1460, y: 84, width: 350, bg: TEAL, color: CREAM, rotation: -1.2 },
  });

  // 左侧：定价实验台
  const priceSlider = slider({
    id: 'e14-slider-price',
    name: '目标客单价滑块',
    x: 26,
    y: 82,
    width: 668,
    height: 96,
    label: '目标客单价',
    min: 10,
    max: 32,
    step: 1,
    value: 18,
    unit: '元',
    decimals: 0,
    showValue: true,
    variableName: 'tea_ext_price',
    syncFromVariable: true,
    trackColor: '#EDE4C7',
    fillColor: TEAL,
    thumbColor: CORAL,
    textColor: GREEN,
    fontSize: 21,
  });
  const costSlider = slider({
    id: 'e14-slider-cost',
    name: '单杯综合成本滑块',
    x: 26,
    y: 186,
    width: 668,
    height: 96,
    label: '单杯综合成本',
    min: 4,
    max: 16,
    step: 1,
    value: 8,
    unit: '元',
    decimals: 0,
    showValue: true,
    variableName: 'tea_ext_cost',
    syncFromVariable: true,
    trackColor: '#EDE4C7',
    fillColor: CORAL,
    thumbColor: GREEN,
    textColor: GREEN,
    fontSize: 21,
  });
  const readout = extText(
    'e14-readout',
    '定价成本读数动态文本',
    26,
    294,
    668,
    38,
    '定价 {{tea_ext_price}} 元 · 成本 {{tea_ext_cost}} 元 · 单杯毛利 {{tea_ext_price - tea_ext_cost}} 元',
    { fontSize: 21, fontWeight: 800, color: GREEN },
  );
  const marginText = extText(
    'e14-margin',
    '毛利率动态文本',
    26,
    336,
    668,
    42,
    '毛利率 =（定价 − 成本）÷ 定价 = {{round((tea_ext_price - tea_ext_cost) * 100 / tea_ext_price)}}%',
    { fontSize: 22, fontWeight: 900, color: CORAL_DEEP },
  );

  const genBtn = pillButton({
    id: 'e14-gen',
    name: '生成定价建议按钮',
    label: '生成定价建议',
    x: 26,
    y: 400,
    width: 300,
    height: 60,
    tone: 'green',
    icon: 'sparkles',
    iconPosition: 'left',
    fontSize: 22,
  });
  const resetBtn = pillButton({
    id: 'e14-reset',
    name: '价格带页重置按钮',
    label: '重置本页',
    x: 346,
    y: 400,
    width: 210,
    height: 60,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  const adviceText = extText('e14-advice', '定价建议动态文本', 26, 474, 668, 44, '定价建议：{{tea_ext_advice}}', {
    fontSize: 24,
    fontWeight: 900,
    color: GREEN,
  });

  const badgeSpecs = [
    { id: 'e14-badge-high', text: '高端体验型 · 22~32 元', bg: CORAL, color: GREEN },
    { id: 'e14-badge-mid', text: '质价比主力型 · 15~22 元', bg: YELLOW, color: GREEN },
    { id: 'e14-badge-low', text: '平价高频型 · 10~14 元', bg: TEAL, color: CREAM },
  ];
  const priceBadges = badgeSpecs.map((spec, index) => {
    const badgeNode = extChip(spec.id, `定价建议徽章 · ${spec.text}（初始隐藏）`, 26 + index * 226, 528, 220, 46, spec.text, spec.bg, spec.color, {
      fontSize: 15,
    });
    badgeNode.visible = false;
    return badgeNode;
  });

  const panelNote = extText('e14-panel-note', '毛利率口径说明', 26, 590, 668, 42, '口径：毛利率 =（客单价 − 单杯综合成本）÷ 客单价；成本含原料、包材与门店运营分摊（示例数据）。', {
    fontSize: 14,
    fontWeight: 600,
    color: MUTED_LIGHT,
    wrap: true,
    lineHeight: 1.4,
  });

  const panel = group(
    [
      extCard('e14-panel-bg', '实验台底板', 0, 0, 720, 660, { stroke: GREEN, strokeWidth: 3 }),
      extText('e14-panel-title', '实验台标题', 30, 16, 420, 44, '定价实验台', { fontSize: 30, fontWeight: 900, color: GREEN }),
      extChip('e14-panel-tag', '实验台标签', 540, 20, 150, 36, '实时联动', CORAL, GREEN, { fontSize: 17 }),
      priceSlider,
      costSlider,
      readout,
      marginText,
      genBtn,
      resetBtn,
      adviceText,
      ...priceBadges,
      panelNote,
    ],
    { id: 'e14-panel', name: '价格带实验台面板', x: 120, y: 212, width: 720, height: 660 },
  );

  // 右上：三档价格带订单占比柱状图
  const bandChart = chart({
    id: 'e14-chart',
    name: '三档价格带订单占比柱状图',
    x: 880,
    y: 212,
    width: 880,
    height: 360,
    chartType: 'bar',
    title: '三档价格带订单占比（%，示例）',
    categories: ['10~14 元', '15~22 元', '22~32 元'],
    series: [
      {
        name: '订单占比',
        values: [32, 48, 20],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 60,
      smooth: false,
      valueSuffix: '%',
      titleSize: 24,
      fontSize: 18,
    },
  });

  // 右下：翻转卡
  const priceFlip = flip({
    id: 'e14-flip',
    name: '主力价格带翻转卡',
    x: 880,
    y: 592,
    width: 420,
    height: 300,
    radius: 24,
    titleSize: 24,
    bodySize: 17,
    hint: '点击翻看定价逻辑',
    shadow: SHADOW_SOFT,
    front: {
      title: '主力价格带：15~22 元',
      body: '与白领 34% 的人群占比重合，订单占比 48% 居首，是「质价比」的主战场。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '定价不是越低越好',
      body: '低价换规模、中价拼性价比、高价卖体验；先选人群与场景，再定价格带。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });

  // 右下：三句口诀卡 + 热点
  const insightHotspot = hotspot({
    id: 'e14-hs-rule',
    name: '价格带口径热点',
    x: 388,
    y: 14,
    width: 52,
    height: 52,
    label: '价格带口径',
    tip: '价格带依据 12 城 2,400 份样本的支付意愿区间划分：10~14 元、15~22 元、22~32 元；订单占比为示例数据。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const insightCard = group(
    [
      extCard('e14-insight-bg', '价格带口诀卡底', 0, 0, 470, 300, { fill: GREEN, stroke: '#2D6B65', strokeWidth: 2, radius: 26 }),
      extText('e14-insight-title', '价格带口诀标题', 26, 18, 330, 44, '价格带三句口诀', { fontSize: 26, fontWeight: 900, color: YELLOW }),
      insightHotspot,
      extText('e14-insight-1', '价格带口诀一', 26, 76, 418, 36, '· 10~14 元：校园与社区做高频拉新', {
        fontSize: 19,
        fontWeight: 600,
        color: '#E7F1E8',
      }),
      extText('e14-insight-2', '价格带口诀二', 26, 116, 418, 36, '· 15~22 元：写字楼白领的质价比主力', {
        fontSize: 19,
        fontWeight: 600,
        color: '#E7F1E8',
      }),
      extText('e14-insight-3', '价格带口诀三', 26, 156, 418, 36, '· 22~32 元：商圈与联名做体验溢价', {
        fontSize: 19,
        fontWeight: 600,
        color: '#E7F1E8',
      }),
      extText('e14-insight-note', '价格带口诀补充', 26, 214, 418, 60, '先选人群与场景，再定价格带；同一品牌也可以用副牌做价格带矩阵。', {
        fontSize: 16,
        fontWeight: 600,
        color: MUTED_DARK,
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e14-insight', name: '价格带三句口诀卡', x: 1330, y: 592, width: 470, height: 300 },
  );

  // 生成建议时的星光特效（初始隐藏）
  const fx = effect({
    id: 'e14-fx',
    name: '生成建议星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, panel, bandChart, priceFlip, insightCard, fx);

  // 入场节奏
  animate(panel, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(bandChart, 'chartReveal', { startMode: 'delay', delay: 380, duration: 900 });
  animate(priceFlip, 'riseIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(insightCard, 'riseIn', { startMode: 'delay', delay: 520, duration: 480 });

  // 节点交互：生成定价建议（嵌套条件分支 + 动态文本 + 徽章 + 星光）
  interact(genBtn, 'click', [
    act.wait(100),
    act.branch(
      when('tea_ext_price', 'gte', '24'),
      [
        act.setVar('tea_ext_advice', '高端体验型 · 22~32 元'),
        act.hide('e14-badge-mid', 'fade'),
        act.hide('e14-badge-low', 'fade'),
        act.show('e14-badge-high', 'pop'),
        act.show('e14-fx', 'none'),
        act.audio('tea-asset-success', false),
      ],
      [
        act.branch(
          when('tea_ext_price', 'lt', '15'),
          [
            act.setVar('tea_ext_advice', '平价高频型 · 10~14 元'),
            act.hide('e14-badge-high', 'fade'),
            act.hide('e14-badge-mid', 'fade'),
            act.show('e14-badge-low', 'pop'),
            act.show('e14-fx', 'none'),
            act.audio('tea-asset-success', false),
          ],
          [
            act.setVar('tea_ext_advice', '质价比主力型 · 15~22 元'),
            act.hide('e14-badge-high', 'fade'),
            act.hide('e14-badge-low', 'fade'),
            act.show('e14-badge-mid', 'pop'),
            act.show('e14-fx', 'none'),
            act.audio('tea-asset-success', false),
          ],
        ),
      ],
    ),
  ]);
  interact(genBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('tea_ext_price', '18'),
    act.setVar('tea_ext_cost', '8'),
    act.setVar('tea_ext_advice', '待生成：拖动滑块后点击按钮'),
    act.hide('e14-badge-high', 'fade'),
    act.hide('e14-badge-mid', 'fade'),
    act.hide('e14-badge-low', 'fade'),
    act.hide('e14-fx', 'none'),
    act.resetPage(),
  ]);

  addFooter(p, 'e14', '14 / 30 · 实战第 3 关 · 价格带实验台', {
    prevPageId: 'tea-poll',
    nextPageId: 'tea-sceneorder',
    nextLabel: '下一页：场景排序关',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'pricing')]);
  interact(p, 'keyDown', [act.goto('tea-sceneorder')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-poll')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('e14-badge-high', 'fade'),
    act.hide('e14-badge-mid', 'fade'),
    act.hide('e14-badge-low', 'fade'),
    act.hide('e14-fx', 'none'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 3 关是价格带实验台。左边有两个滑块：上面调目标客单价（10~32 元，默认 18 元），下面调单杯综合成本（4~16 元，默认 8 元）。每拖动一次，两行读数实时更新：第一行显示单杯毛利，第二行用公式（定价 − 成本）÷ 定价算出毛利率。调好以后点击「生成定价建议」，系统会按条件分支给出判断：客单价 24 元及以上是「高端体验型 · 22~32 元」；低于 15 元是「平价高频型 · 10~14 元」；15~22 元之间是「质价比主力型 · 15~22 元」，并显示对应徽章。右边柱状图是三档价格带的订单占比：15~22 元占 48% 最高。请尝试把价格调到 26 元、成本压到 6 元，看看毛利率和定价建议怎么变。',
    goal: '通过双滑块实时计算毛利率，理解「定价、成本、毛利率」的关系，并用条件分支体验价格带定位的判断逻辑。',
    points: [
      '毛利率公式：毛利率 =（客单价 − 单杯综合成本）÷ 客单价，滑块数值由 tea_ext_price 与 tea_ext_cost 两个变量驱动。',
      '定价建议分支：≥24 元 → 高端体验型；<15 元 → 平价高频型；其余 → 质价比主力型。',
      '价格带与人群：10~14 元对应校园与社区，15~22 元对应写字楼白领，22~32 元对应商圈与联名体验。',
      '订单占比：三档价格带订单占比 32% / 48% / 20%，15~22 元是主力价格带（示例数据）。',
    ],
    question: '把定价调到 26 元、成本压到 6 元，毛利率是多少？如果成本升到 14 元，定价 26 元的毛利率还剩多少？',
    answer: '26 元、成本 6 元时毛利率 = (26−6)÷26 ≈ 77%；成本升到 14 元时毛利率 = (26−14)÷26 ≈ 46%，同样售价下成本每增加 1 元，毛利率下降约 3.8 个百分点。',
    operation: '拖动两个滑块观察两项动态文本变化，点击「生成定价建议」查看分支结果、徽章与星光特效；点击「重置本页」恢复默认；点击右下口诀卡的「价格带口径」热点查看口径；翻看「主力价格带」翻转卡；按 1 进入场景排序关，按 2 回投票计票台，按 F 全屏，点击空白收起徽章与特效。',
    transition: '价格带算清楚了，下一关换个角度：把一周里的消费场景按频次排个序。',
  });
  return p;
}

// ================================================================
// 15 消费场景排序关（拖拽排序 + 标签页解读）
// ================================================================
function extSceneOrderPage(): Page {
  const p = page(
    'tea-sceneorder',
    '消费场景排序关',
    { type: 'gradient', color: '#FFF6E0', color2: '#FFE9C4', angle: 140 },
    { type: 'slideUp', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e15', [
      { x: 60, y: 280, size: 32, color: GREEN, opacity: 0.12 },
      { x: 1840, y: 140, size: 36, color: CORAL, opacity: 0.26 },
      { x: 1830, y: 620, size: 26, color: GREEN, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'e15', 'LEVEL 04 · 场景排序', '消费场景排序：一周里，茶在哪儿被喝掉？', {
    intro: '读右侧三个场景的解读，把五类场景按「周消费频次从高到低」拖到正确顺序，再点检查提交。',
    introWidth: 1440,
    sticker: { text: '拖拽排序 · 计分题', x: 1470, y: 84, width: 340, bg: TEAL, color: CREAM, rotation: 1.2 },
  });

  // 左侧：拖拽排序题
  const sceneOrder = sortable({
    id: 'e15-sortable',
    name: '消费场景周频次排序',
    x: 120,
    y: 212,
    width: 700,
    height: 640,
    prompt: '按周消费频次从高到低，拖拽排列五类场景',
    items: [
      { id: 'e15-sort-office', text: '写字楼 · 2.8 次/周' },
      { id: 'e15-sort-campus', text: '校园 · 2.1 次/周' },
      { id: 'e15-sort-mall', text: '商圈 · 1.6 次/周' },
      { id: 'e15-sort-community', text: '社区 · 1.3 次/周' },
      { id: 'e15-sort-home', text: '居家囤货 · 0.9 次/周' },
    ],
    correctOrder: ['e15-sort-office', 'e15-sort-campus', 'e15-sort-mall', 'e15-sort-community', 'e15-sort-home'],
    orientation: 'vertical',
    shuffle: true,
    variableName: 'tea_ext_sceneorder',
    explanation: '周频次从高到低：写字楼 2.8 > 校园 2.1 > 商圈 1.6 > 社区 1.3 > 居家囤货 0.9（近 30 天平均，示例数据）。',
    correctText: '排序正确！场景频次与价格带一一对应。',
    wrongText: '顺序还不对，按周频次从高到低再排一次。',
    style: {
      promptColor: GREEN,
      itemBg: PAPER,
      itemBorder: BORDER,
      itemTextColor: INK,
      activeBg: YELLOW_LIGHT,
      activeBorder: GREEN,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: CORAL,
      fontSize: 20,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 右上：三类场景解读标签页
  const sceneTabs = tabs({
    id: 'e15-tabs',
    name: '消费场景解读标签页',
    x: 860,
    y: 212,
    width: 960,
    height: 344,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'e15-tab-office',
        label: '写字楼',
        icon: 'briefcase',
        title: '写字楼：高频高客单',
        body: '上午 10 点与下午 3 点双高峰，18~25 元为主，偏好轻乳茶与茶咖；拼单免配送费与快取速度是复购关键。',
      },
      {
        id: 'e15-tab-campus',
        label: '校园',
        icon: 'graduationCap',
        title: '校园：平价高频拉新',
        body: '课间与晚间是高峰，10~15 元为主，偏好鲜果茶与季节新品；高颜值杯身与校园联名带来分享传播。',
      },
      {
        id: 'e15-tab-home',
        label: '社区与居家',
        icon: 'home',
        title: '社区与居家：即时零售补位',
        body: '周末与晚间下单，15~22 元为主；外卖与即时配送贡献增量，会员日与囤货券提升复购频次。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: BORDER,
      tabBg: '#EFE3C0',
      activeTabColor: GREEN,
      tabColor: '#5F6B4E',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 19,
      titleSize: 26,
      tabSize: 19,
    },
  });

  // 右下：排序背后的三句话卡 + 热点
  const orderHotspot = hotspot({
    id: 'e15-hs-rule',
    name: '排序口径热点',
    x: 884,
    y: 14,
    width: 52,
    height: 52,
    label: '排序口径',
    tip: '排序口径：周频次为近 30 天平均到店或下单次数，来自 2,400 份问卷的回忆式回答，存在回忆偏差，属于示例数据。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const orderInsight = group(
    [
      extCard('e15-insight-bg', '排序洞察卡底', 0, 0, 960, 276, { radius: 26 }),
      extText('e15-insight-title', '排序洞察标题', 28, 14, 600, 40, '排序背后的三句话', { fontSize: 26, fontWeight: 900, color: GREEN }),
      orderHotspot,
      extText('e15-insight-1', '排序洞察一', 28, 62, 900, 34, '· 频次看「多久喝一次」：写字楼、校园是高频引擎。', {
        fontSize: 20,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e15-insight-2', '排序洞察二', 28, 102, 900, 34, '· 价格带看「愿意花多少」：10~15 元在校园，18~25 元在写字楼。', {
        fontSize: 20,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e15-insight-3', '排序洞察三', 28, 142, 900, 34, '· 排序不是绝对：周末与假期，社区与居家场景会反超。', {
        fontSize: 20,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e15-insight-note', '排序洞察提示', 28, 208, 900, 44, '提示：拖拽调整顺序后点击组件内「检查」提交；答对写入变量 tea_ext_sceneorder = 1 并计入总分。', {
        fontSize: 16,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e15-insight', name: '排序洞察卡', x: 860, y: 584, width: 960, height: 276 },
  );

  add(p, sceneOrder, sceneTabs, orderInsight);

  // 入场节奏
  animate(sceneOrder, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(sceneTabs, 'riseIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(orderInsight, 'riseIn', { startMode: 'delay', delay: 440, duration: 480 });
  animate(orderHotspot, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 320 });

  addFooter(p, 'e15', '15 / 30 · 实战第 4 关 · 消费场景排序', {
    prevPageId: 'tea-pricing',
    nextPageId: 'tea-memory',
    nextLabel: '下一页：偏好配对关',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'sceneorder')]);
  interact(p, 'keyDown', [act.goto('tea-memory')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-pricing')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '第 4 关是消费场景排序。左边是拖拽排序题，五个选项分别标注了周消费频次：写字楼 2.8 次/周、校园 2.1 次/周、商圈 1.6 次/周、社区 1.3 次/周、居家囤货 0.9 次/周。请按周频次从高到低把五类场景排好，然后点击组件里的「检查」提交。右上三个标签页分别解读三类场景：写字楼是高频高客单，校园是平价高频拉新，社区与居家靠即时零售补位。请思考：为什么排序高的场景，价格带反而不一定最高？因为频次和客单价是两个维度，写字楼既高频也可以做中高价，而居家囤货频次低但单次购买金额高。',
    goal: '通过排序与标签页解读，理解「消费频次」与「价格带」是两个独立维度，学会把场景特征用数据排序表达出来。',
    points: [
      '排序规则：按周消费频次从高到低，正确顺序为写字楼 > 校园 > 商圈 > 社区 > 居家囤货。',
      '价格带对应：校园 10~15 元、写字楼 18~25 元、社区与居家 15~22 元。',
      '频次与客单价分离：高频不等于高价，高客单也可能低频，要分场景组合产品。',
      '排序口径：周频次为近 30 天平均，来自 2,400 份问卷的回忆式回答，存在回忆偏差。',
    ],
    question: '如果只能选一个场景开新店，你会选排序第一的写字楼，还是排序最后的居家囤货？为什么？',
    answer: '参考思路：选写字楼看中高频与中高价，适合做品质轻乳茶；选居家囤货看中即时零售与高客单，适合做社区卫星店 + 外卖。关键不是排序名次，而是你的产品与价格带是否匹配这个场景的需求。',
    operation: '拖动五个场景卡片按周频次从高到低排序，点击「检查」提交；切换右上三个标签页查看场景解读；点击洞察卡右上「排序口径」热点查看口径；按 1 进入画像偏好配对关，按 2 回价格带实验台，按 F 全屏。',
    transition: '场景排好了，下一关把人放进来：四类人群，各自最在意什么？翻卡记住，再连线配对。',
  });
  return p;
}

// ================================================================
// 16 画像偏好配对关（翻牌记忆 + 连线配对 + 30 秒计时）
// ================================================================
function extMemoryPage(): Page {
  const p = page(
    'tea-memory',
    '画像偏好配对关',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e16', [
      { x: 60, y: 300, size: 34, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 260, size: 30, color: GREEN, opacity: 0.14 },
      { x: 1830, y: 800, size: 36, color: CORAL, opacity: 0.18 },
    ]),
  );

  addHeader(p, 'e16', 'LEVEL 05 · 画像配对', '画像偏好配对：翻卡记偏好，连线见真章', {
    intro: '先点四张人群卡翻面，记住每类人群的核心偏好；再用右侧连线配对作答，左下 30 秒计时器用来挑战记忆速度。',
    introWidth: 1440,
    sticker: { text: '记忆 + 连线 · 计分题', x: 1460, y: 84, width: 350, bg: CORAL, color: GREEN, rotation: -1.2 },
  });

  const flipCards = [
    {
      id: 'e16-flip-1',
      x: 120,
      y: 212,
      name: '学生党偏好翻转卡',
      frontTitle: '学生党',
      frontBody: '点击翻开：他们的核心偏好是什么？',
      backTitle: '学生党偏好',
      backBody: '好喝不贵、拍照出片：10~15 元，鲜果茶与季节新品。',
      frontBg: PAPER,
      frontColor: GREEN,
      frontAccent: CORAL,
      backBg: CORAL,
      backColor: GREEN,
      backAccent: GREEN,
    },
    {
      id: 'e16-flip-2',
      x: 420,
      y: 212,
      name: '白领偏好翻转卡',
      frontTitle: '白领',
      frontBody: '点击翻开：他们的核心偏好是什么？',
      backTitle: '白领偏好',
      backBody: '提神快取、品质稳定：18~25 元，轻乳茶与茶咖，上午 10 点高峰。',
      frontBg: PAPER,
      frontColor: GREEN,
      frontAccent: TEAL,
      backBg: GREEN,
      backColor: CREAM,
      backAccent: YELLOW,
    },
    {
      id: 'e16-flip-3',
      x: 120,
      y: 462,
      name: '宝妈偏好翻转卡',
      frontTitle: '宝妈',
      frontBody: '点击翻开：他们的核心偏好是什么？',
      backTitle: '宝妈偏好',
      backBody: '少糖安心、亲子共享：15~22 元，低糖低因与配料干净。',
      frontBg: PAPER,
      frontColor: GREEN,
      frontAccent: CORAL,
      backBg: TEAL,
      backColor: CREAM,
      backAccent: YELLOW,
    },
    {
      id: 'e16-flip-4',
      x: 420,
      y: 462,
      name: '健康控偏好翻转卡',
      frontTitle: '健康控',
      frontBody: '点击翻开：他们的核心偏好是什么？',
      backTitle: '健康控偏好',
      backBody: '原叶零糖、配料干净：15~25 元，原叶纯茶与无糖鲜奶茶。',
      frontBg: PAPER,
      frontColor: GREEN,
      frontAccent: TEAL,
      backBg: YELLOW,
      backColor: GREEN,
      backAccent: CORAL,
    },
  ];
  const flips = flipCards.map((spec) =>
    flip({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 280,
      height: 230,
      radius: 22,
      titleSize: 22,
      bodySize: 16,
      hint: '点击翻面',
      shadow: SHADOW_SOFT,
      front: {
        title: spec.frontTitle,
        body: spec.frontBody,
        background: spec.frontBg,
        color: spec.frontColor,
        accent: spec.frontAccent,
      },
      back: {
        title: spec.backTitle,
        body: spec.backBody,
        background: spec.backBg,
        color: spec.backColor,
        accent: spec.backAccent,
      },
    }),
  );

  // 左下：30 秒记忆计时器
  const memoryTimer = timer({
    id: 'e16-timer',
    name: '30 秒记忆计时器',
    x: 120,
    y: 722,
    width: 280,
    height: 160,
    mode: 'countdown',
    duration: 30,
    autoStart: false,
    showControls: true,
    finishedText: '记忆时间到！',
    style: { color: GREEN, bg: PAPER, borderColor: BORDER, accent: CORAL, fontSize: 40, radius: 22 },
    shadow: SHADOW_SOFT,
  });

  // 左下：记忆口诀卡
  const memoryTip = group(
    [
      extCard('e16-tip-bg', '记忆口诀卡底', 0, 0, 300, 160, { fill: YELLOW_PALE, stroke: '#E4C560', strokeWidth: 2, radius: 22 }),
      extText('e16-tip-title', '记忆口诀标题', 20, 12, 260, 32, '记忆口诀', { fontSize: 21, fontWeight: 900, color: GREEN }),
      extText('e16-tip-body', '记忆口诀正文', 20, 48, 260, 100, '学生党 10~15 元；白领 18~25 元；宝妈少糖；健康控原叶。', {
        fontSize: 16,
        fontWeight: 600,
        color: '#4E5636',
        wrap: true,
        lineHeight: 1.45,
      }),
    ],
    { id: 'e16-tip', name: '记忆口诀卡', x: 420, y: 722, width: 300, height: 160 },
  );

  // 右侧：连线配对
  const memoryMatch = matching({
    id: 'e16-matching',
    name: '人群偏好连线配对',
    x: 760,
    y: 212,
    width: 1040,
    height: 600,
    prompt: '把四类人群与他们的核心偏好连起来',
    leftTitle: '人群',
    rightTitle: '核心偏好',
    pairs: [
      { id: 'e16-pair-1', left: '学生党', right: '好喝不贵、拍照出片' },
      { id: 'e16-pair-2', left: '白领', right: '提神快取、品质稳定' },
      { id: 'e16-pair-3', left: '宝妈', right: '少糖安心、亲子共享' },
      { id: 'e16-pair-4', left: '健康控', right: '原叶零糖、配料干净' },
    ],
    shuffleRight: true,
    mode: 'click',
    variableName: 'tea_ext_memory',
    explanation: '学生党重性价比与分享，白领重效率与品质，宝妈重少糖与安心，健康控重原叶与配料。',
    correctText: '茶饮配对全中！四类人群的偏好记牢了。',
    wrongText: '有配对不正确，想想每类人群最在意什么。',
    style: {
      promptColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      activeColor: YELLOW_LIGHT,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      accent: GREEN,
      fontSize: 20,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 配对技巧热点
  const matchHotspot = hotspot({
    id: 'e16-hs-rule',
    name: '配对技巧热点',
    x: 1784,
    y: 842,
    width: 52,
    height: 52,
    label: '配对技巧',
    tip: '连线口诀：先看价格带与关键词——学生党重性价比与分享，白领重效率与品质，宝妈重少糖与安心，健康控重原叶与配料。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  add(p, ...flips, memoryTimer, memoryTip, memoryMatch, matchHotspot);

  // 入场节奏
  flips.forEach((card, index) => {
    animate(card, 'dropIn', { startMode: 'delay', delay: 300 + index * 60, duration: 420 });
  });
  animate(memoryTimer, 'riseIn', { startMode: 'delay', delay: 360, duration: 420 });
  animate(memoryTip, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(memoryMatch, 'riseIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(matchHotspot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 320 });

  addFooter(p, 'e16', '16 / 30 · 实战第 5 关 · 画像偏好配对', {
    prevPageId: 'tea-sceneorder',
    nextPageId: 'tea-readchart',
    nextLabel: '下一页：读图快问快答',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'memory')]);
  interact(p, 'keyDown', [act.goto('tea-readchart')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-sceneorder')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '第 5 关是画像偏好配对。左边四张翻转卡：先点一下把学生党、白领、宝妈、健康控四张卡翻面，记住背面写着各自的核心偏好——学生党 10~15 元、好喝不贵拍照出片；白领 18~25 元、提神快取品质稳定；宝妈 15~22 元、少糖安心亲子共享；健康控 15~25 元、原叶零糖配料干净。记完后用左下 30 秒计时器给自己限时挑战，再在右侧连线配对里把四类人群和他们的偏好连起来，点击检查提交。答对会写入 tea_ext_memory = 1。',
    goal: '用翻牌记忆建立「人群—价格带—核心偏好」的条件反射，再通过连线配对检验记忆与理解，形成可复用的人群画像卡片。',
    points: [
      '四类人群与偏好：学生党—好喝不贵拍照出片；白领—提神快取品质稳定；宝妈—少糖安心亲子共享；健康控—原叶零糖配料干净。',
      '价格带记忆：学生党 10~15 元、白领 18~25 元、宝妈 15~22 元、健康控 15~25 元。',
      '记忆方法：先记价格带区间，再记一个关键词，配对时用关键词反推。',
      '计时挑战：30 秒内翻完四张卡并完成连线，检验记忆速度。',
    ],
    question: '如果只记住一个关键词来区分四类人群，你会选哪四个词？',
    answer: '参考：学生党「出片」、白领「快取」、宝妈「少糖」、健康控「原叶」。关键词越短越容易记住，也越容易在汇报时复用。',
    operation: '依次点击四张翻转卡翻面记住偏好，点击「30 秒记忆计时器」的播放键开始限时挑战；在右侧连线配对中点击左右两侧卡片建立连线，完成后点击检查；点击右下「配对技巧」热点查看口诀；按 1 进入读图快问快答，按 2 回消费场景排序关，按 F 全屏。',
    transition: '人群偏好记牢了，下一关看数据：60 秒内读懂一张柱状图，抢答市场规模与增速的判断题。',
  });
  return p;
}

// ================================================================
// 17 读图快问快答（计时器 + 柱状图读图 + 选择题 + 抢答彩带）
// ================================================================
function extReadChartPage(): Page {
  const p = page(
    'tea-readchart',
    '60秒读图抢答',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e17', [
      { x: 60, y: 300, size: 30, color: YELLOW, opacity: 0.14 },
      { x: 1840, y: 480, size: 32, color: CORAL, opacity: 0.24 },
      { x: 1800, y: 900, size: 28, color: YELLOW, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'e17', 'LEVEL 06 · 读图快问快答', '读图快问快答：60 秒看懂规模与增速', {
    dark: true,
    titleWidth: 1100,
    intro: '先按计时器开始 60 秒倒计时，再读左侧柱状图，完成右侧快问快答；答完点「抢答完成」看彩带。',
    introWidth: 1440,
    accent: YELLOW,
    sticker: { text: '60 秒 · 限时抢答', x: 1480, y: 84, width: 320, bg: YELLOW, color: GREEN, rotation: 1.2 },
  });

  // 左侧：市场规模柱状图
  const scaleChart = chart({
    id: 'e17-chart',
    name: '现制茶饮市场规模柱状图',
    x: 120,
    y: 212,
    width: 620,
    height: 380,
    chartType: 'bar',
    title: '现制茶饮市场规模（亿元，示例）',
    categories: ['2024', '2025', '2026E'],
    series: [
      {
        name: '市场规模',
        values: [4120, 4890, 5250],
        color: YELLOW,
      },
    ],
    options: {
      ...darkChartBase,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 6000,
      smooth: false,
      fontSize: 16,
      titleSize: 22,
      pointRadius: 4,
      barRadius: 8,
    },
  });

  // 左下：60 秒倒计时
  const readTimer = timer({
    id: 'e17-timer',
    name: '60 秒读图倒计时',
    x: 120,
    y: 620,
    width: 280,
    height: 150,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！停笔',
    style: { color: CREAM, bg: GREEN_CARD, borderColor: '#24524F', accent: YELLOW, fontSize: 40, radius: 22 },
    shadow: SHADOW_SOFT,
  });

  // 左下：抢答规则卡 + 热点
  const readHotspot = hotspot({
    id: 'e17-hs-rule',
    name: '抢答规则热点',
    x: 256,
    y: 12,
    width: 46,
    height: 46,
    label: '规则',
    tip: '抢答规则：先按 60 秒计时器，再读图作答；选择题答完点「抢答完成」，会弹出抢答徽章并撒彩带；答错可以「再做一次」再选。',
    color: CORAL,
    labelColor: CREAM,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const readRules = group(
    [
      extCard('e17-rules-bg', '抢答规则卡底', 0, 0, 320, 150, {
        fill: GREEN_CARD,
        stroke: '#24524F',
        strokeWidth: 2,
        radius: 22,
      }),
      extText('e17-rules-title', '抢答规则标题', 20, 12, 200, 34, '抢答规则', { fontSize: 22, fontWeight: 900, color: YELLOW }),
      readHotspot,
      extText('e17-rules-body', '抢答规则正文', 20, 50, 280, 84, '① 先按计时器开始 60 秒；② 读图选答案；③ 答完点「抢答完成」触发彩带。', {
        fontSize: 15,
        fontWeight: 600,
        color: '#CFE3D8',
        wrap: true,
        lineHeight: 1.45,
      }),
    ],
    { id: 'e17-rules', name: '抢答规则卡', x: 420, y: 620, width: 320, height: 150 },
  );

  // 右侧：读图选择题
  const readQuiz = quiz({
    id: 'e17-quiz',
    name: '读图快问快答选择题',
    x: 780,
    y: 212,
    width: 1020,
    height: 560,
    prefix: '快问快答 · 读图题',
    question: '2026E 现制茶饮市场规模约 5,250 亿元，同比增速 7.4%。结合左侧柱状图，下列判断最准确的是？',
    options: [
      { id: 'e17-opt-a', text: '规模仍在增长，但增速从高位回落，行业进入平稳增长阶段', correct: true },
      { id: 'e17-opt-b', text: '2026E 规模比 2025 年下降，行业开始萎缩', correct: false },
      { id: 'e17-opt-c', text: '增速 7.4% 说明 2026E 与 2025 年的规模完全相同', correct: false },
      { id: 'e17-opt-d', text: '柱子越画越高，说明增速每年都在加快', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tea_ext_quiz_chart',
    explanation: '2025 年 4,890 亿元到 2026E 的 5,250 亿元，规模仍在增长；但 7.4% 的增速从此前高位回落，行业转入平稳增长与结构升级阶段。',
    correctText: '答对了！增长放缓 ≠ 停止增长。',
    wrongText: '再读一次图：柱子变高是规模增长，7.4% 才是同比增速。',
    style: {
      questionColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      optionBg: '#FFF8E7',
      optionHoverBg: YELLOW_LIGHT,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 19,
      questionSize: 25,
      radius: 22,
    },
    shadow: SHADOW_CARD,
  });

  // 抢答完成按钮、重置按钮与徽章
  const doneBtn = pillButton({
    id: 'e17-done',
    name: '抢答完成按钮',
    label: '抢答完成',
    x: 780,
    y: 800,
    width: 260,
    height: 62,
    tone: 'coral',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 22,
  });
  const resetBtn = pillButton({
    id: 'e17-reset',
    name: '读图页重置按钮',
    label: '重置本页',
    x: 1060,
    y: 800,
    width: 220,
    height: 62,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });
  const doneBadge = extChip(
    'e17-badge',
    '抢答完成徽章（初始隐藏）',
    1300,
    804,
    500,
    54,
    '抢答完成：增长放缓 ≠ 停止增长，规模与增速都看清！',
    YELLOW,
    GREEN,
    { fontSize: 19 },
  );
  doneBadge.visible = false;

  // 彩带特效（初始隐藏）
  const fx = effect({
    id: 'e17-fx',
    name: '抢答彩带特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 70,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, scaleChart, readTimer, readRules, readQuiz, doneBtn, resetBtn, doneBadge, fx);

  // 入场节奏
  animate(scaleChart, 'chartReveal', { startMode: 'delay', delay: 340, duration: 900 });
  animate(readTimer, 'riseIn', { startMode: 'delay', delay: 320, duration: 420 });
  animate(readRules, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(readQuiz, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });
  animate(doneBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(doneBadge, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 320 });
  animate(readHotspot, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 320 });

  // 节点交互：抢答完成 / 重置
  interact(doneBtn, 'click', [
    act.show('e17-badge', 'pop'),
    act.show('e17-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(doneBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.hide('e17-badge', 'fade'),
    act.hide('e17-fx', 'none'),
    act.setVar('tea_ext_quiz_chart', ''),
    act.resetPage(),
  ]);

  addFooter(p, 'e17', '17 / 30 · 实战第 6 关 · 读图快问快答', {
    prevPageId: 'tea-memory',
    nextPageId: 'tea-storm',
    nextLabel: '下一页：限时调研闯关',
    dark: true,
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'readchart')]);
  interact(p, 'keyDown', [act.goto('tea-storm')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-memory')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e17-badge', 'fade'), act.hide('e17-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 6 关是读图快问快答。先点左下角的「60 秒读图倒计时」开始计时，再读左侧柱状图：2024 年 4,120 亿元、2025 年 4,890 亿元、2026E 5,250 亿元。题目问：2026E 规模约 5,250 亿元、同比增速 7.4%，哪个判断最准确？正确答案是 A：规模仍在增长，但增速从高位回落，行业进入平稳增长阶段。注意区分「规模变大」（柱子更高）和「增速变化」（同比百分比）是两个不同的量。答完之后点「抢答完成」，会弹出抢答徽章并撒下彩带；答错可以点组件里的「再做一次」。',
    goal: '在限时压力下练习读图：能同时读出绝对规模与同比增速，并识别「增长放缓不等于停止增长」这一常见误读。',
    points: [
      '读规模：柱状图从 2024 年 4,120 亿到 2026E 5,250 亿，整体仍在增长。',
      '读增速：2026E 同比增速 7.4%，比此前高位回落，行业从高速扩张转向平稳增长。',
      '概念区分：规模是存量指标，增速是相对变化；柱子高不代表增速快。',
      '限时决策：先读题干的年份与单位，再对照图表找数据，避免被选项里的绝对词带偏。',
    ],
    question: '如果明年规模继续增长到 5,600 亿元，但增速降到 6.7%，这算好还是不好？',
    answer: '取决于视角：绝对规模仍在扩大，盘子更大了；但增速继续下降，说明竞争更激烈、拉新更难。汇报时要同时报规模和增速，才不会被单一数字误导。',
    operation: '点击「60 秒读图倒计时」的播放键开始计时；在右侧选择题中选择一项并提交，查看解析；点击「抢答完成」查看徽章与彩带；点击「重置本页」重来；点击规则卡上的「规则」热点查看抢答说明；按 1 进入限时调研闯关，按 2 回画像偏好配对关，按 F 全屏，点击空白收起徽章与彩带。',
    transition: '读图抢答过关，最后一关把节奏拉满：60 秒读简报，补全两个关键数字，再领取闯关徽章。',
  });
  return p;
}

// ================================================================
// 18 限时调研闯关（60 秒计时 + 两空填空 + 分支领徽章 + 彩带）
// ================================================================
function extStormPage(): Page {
  const p = page(
    'tea-storm',
    '限时调研闯关',
    { type: 'gradient', color: '#FFE9C4', color2: '#FFF6E0', angle: 120 },
    { type: 'push', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e18', [
      { x: 60, y: 260, size: 32, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 200, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1820, y: 820, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e18', 'LEVEL 07 · 限时调研闯关', '限时调研闯关：60 秒读简报，两空定胜负', {
    intro: '先按计时器，再读中间简报补全两个数字；提交全对后，点「领取闯关徽章」触发彩带。',
    introWidth: 1440,
    sticker: { text: '计时 60 秒 · 两空填空', x: 1470, y: 84, width: 340, bg: GREEN, color: YELLOW, rotation: -1.2 },
  });

  // 左侧：60 秒计时器
  const stormTimer = timer({
    id: 'e18-timer',
    name: '60 秒闯关计时器',
    x: 120,
    y: 212,
    width: 300,
    height: 160,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '时间到！停笔',
    style: { color: GREEN, bg: PAPER, borderColor: BORDER, accent: CORAL, fontSize: 40, radius: 22 },
    shadow: SHADOW_SOFT,
  });

  // 左侧：闯关规则卡
  const stormRules = group(
    [
      extCard('e18-rules-bg', '闯关规则卡底', 0, 0, 300, 232, { radius: 22 }),
      extText('e18-rules-title', '闯关规则标题', 20, 12, 240, 36, '闯关规则', { fontSize: 24, fontWeight: 900, color: GREEN }),
      extText('e18-rules-1', '闯关规则一', 20, 56, 260, 30, '① 按计时器开始 60 秒', { fontSize: 17, fontWeight: 700, color: '#3C4E45' }),
      extText('e18-rules-2', '闯关规则二', 20, 90, 260, 30, '② 在填空题补两个数字', { fontSize: 17, fontWeight: 700, color: '#3C4E45' }),
      extText('e18-rules-3', '闯关规则三', 20, 124, 260, 30, '③ 提交全对后点「领取」', { fontSize: 17, fontWeight: 700, color: '#3C4E45' }),
      extText('e18-rules-4', '闯关规则四', 20, 160, 260, 56, '提示：有效率保留整数，增速保留 1 位小数。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e18-rules', name: '限时调研闯关规则卡', x: 120, y: 392, width: 300, height: 232 },
  );

  // 中间：两空填空（计分题）
  const stormBlank = fillBlank({
    id: 'e18-blank',
    name: '调研简报两空填空',
    x: 450,
    y: 212,
    width: 760,
    height: 600,
    prefix: '限时闯关 · 两空填空',
    question: '读简报：有效样本 2,400 份（回收 2,680 份，剔除无效 280 份）；2026E 市场规模 5,250 亿元，2025 年为 4,890 亿元。补全两个关键数字：',
    blanks: [
      {
        id: 'e18-blank-1',
        label: '① 问卷有效率 = 2,400 ÷ 2,680 ≈ ____%（保留整数）',
        placeholder: '如：90',
        answers: ['90', '90%', '90％'],
        width: 150,
      },
      {
        id: 'e18-blank-2',
        label: '② 2026E 同比增速 =（5,250 − 4,890）÷ 4,890 ≈ ____%（保留 1 位小数）',
        placeholder: '如：7.4',
        answers: ['7.4', '7.4%', '7.4％', '7.36', '7.36%'],
        width: 150,
      },
    ],
    explanation: '问卷有效率 = 2,400 ÷ 2,680 ≈ 89.6%，保留整数为 90%；同比增速 =（5,250 − 4,890）÷ 4,890 ≈ 7.36%，保留 1 位小数为 7.4%。',
    correctText: '两空全对！数字口径掌握扎实。',
    wrongText: '还有空没填对，先看清分子分母再算一次。',
    variableName: 'tea_ext_storm_blank',
    style: {
      questionColor: GREEN,
      textColor: '#3C4E45',
      cardBg: PAPER,
      cardBorder: BORDER,
      inputBg: '#FFFDF3',
      inputBorder: '#C9BC93',
      focusColor: CORAL,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 19,
      questionSize: 22,
      radius: 24,
    },
    shadow: SHADOW_SOFT,
  });

  // 右侧：任务面板
  const stormTasks = [
    { icon: 'clock', text: '① 按下计时器，60 秒内完成填空' },
    { icon: 'check', text: '② 两空全对并提交，变量记为 1' },
    { icon: 'trophy', text: '③ 点击「领取闯关徽章」看彩带' },
  ];
  const stormTaskRows: SceneNode[] = stormTasks.flatMap((task, index) => {
    const top = 78 + index * 70;
    return [
      shape('roundRect', {
        id: `e18-task-${index + 1}-bg`,
        name: `闯关任务 ${index + 1} 底`,
        x: 28,
        y: top,
        width: 484,
        height: 60,
        radius: 16,
        fill: { type: 'solid', color: '#FFF6DC', opacity: 1 },
        stroke: { color: '#E8D9A6', width: 1.5, opacity: 1 },
      }),
      icon({
        id: `e18-task-${index + 1}-icon`,
        name: `闯关任务 ${index + 1} 图标`,
        x: 44,
        y: top + 14,
        width: 32,
        height: 32,
        icon: task.icon,
        color: GREEN,
        strokeWidth: 2.2,
      }),
      extText(`e18-task-${index + 1}-text`, `闯关任务 ${index + 1} 文本`, 90, top + 12, 410, 36, task.text, {
        fontSize: 17,
        fontWeight: 700,
        color: GREEN,
      }),
    ];
  });

  const claimBtn = pillButton({
    id: 'e18-claim',
    name: '领取闯关徽章按钮',
    label: '领取闯关徽章',
    x: 28,
    y: 318,
    width: 300,
    height: 64,
    tone: 'coral',
    icon: 'trophy',
    iconPosition: 'left',
    fontSize: 22,
  });
  const stormResetBtn = pillButton({
    id: 'e18-reset',
    name: '限时闯关重置按钮',
    label: '重置本关',
    x: 344,
    y: 318,
    width: 168,
    height: 64,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 20,
  });

  const stormBadge = extChip('e18-badge', '闯关成功徽章（初始隐藏）', 28, 406, 484, 58, '闯关成功：有效率 90% · 同比增速 7.4%', TEAL, CREAM, {
    fontSize: 19,
  });
  stormBadge.visible = false;
  const stormFail = extChip('e18-fail', '未通关提示（初始隐藏）', 28, 406, 484, 58, '还没通关：先把两空都填对并提交', '#FFE3DB', CORAL_DEEP, {
    fontSize: 19,
  });
  stormFail.visible = false;

  const stormPanel = group(
    [
      extCard('e18-panel-bg', '任务面板底', 0, 0, 540, 600, { stroke: GREEN, strokeWidth: 3 }),
      extText('e18-panel-title', '任务面板标题', 28, 16, 400, 44, '闯关任务', { fontSize: 30, fontWeight: 900, color: GREEN }),
      extChip('e18-panel-chip', '任务面板标签', 400, 20, 112, 36, '第 7 关', GREEN, YELLOW, { fontSize: 17 }),
      ...stormTaskRows,
      claimBtn,
      stormResetBtn,
      stormBadge,
      stormFail,
      extText('e18-panel-note', '任务面板底部提示', 28, 482, 484, 84, '提示：提交后如果答错，可以点组件里的「再做一次」；领取徽章会按 tea_ext_storm_blank 是否为 1 分支判定。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.45,
      }),
    ],
    { id: 'e18-panel', name: '限时闯关任务面板', x: 1260, y: 212, width: 540, height: 600 },
  );

  // 彩带特效（初始隐藏）
  const fx = effect({
    id: 'e18-fx',
    name: '闯关彩带特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 70,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, stormTimer, stormRules, stormBlank, stormPanel, fx);

  // 入场节奏
  animate(stormTimer, 'riseIn', { startMode: 'delay', delay: 320, duration: 440 });
  animate(stormRules, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(stormBlank, 'riseIn', { startMode: 'delay', delay: 360, duration: 500 });
  animate(stormPanel, 'riseIn', { startMode: 'delay', delay: 420, duration: 500 });
  animate(claimBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 360 });
  animate(stormResetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 360 });

  // 节点交互：领取徽章（按填空变量分支）/ 重置本关
  interact(claimBtn, 'click', [
    act.branch(
      when('tea_ext_storm_blank', 'eq', '1'),
      [
        act.hide('e18-fail', 'fade'),
        act.show('e18-badge', 'pop'),
        act.show('e18-fx', 'none'),
        act.audio('tea-asset-success', false),
      ],
      [
        act.hide('e18-badge', 'fade'),
        act.show('e18-fail', 'rise'),
        act.audio('tea-asset-chime', false),
      ],
    ),
  ]);
  interact(claimBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(stormResetBtn, 'click', [
    act.stopAudio(),
    act.setVar('tea_ext_storm_blank', ''),
    act.hide('e18-badge', 'fade'),
    act.hide('e18-fail', 'fade'),
    act.hide('e18-fx', 'none'),
    act.resetPage(),
  ]);

  addFooter(p, 'e18', '18 / 30 · 实战第 7 关 · 限时调研闯关', {
    prevPageId: 'tea-readchart',
    nextPageId: 'tea-ch06',
    nextLabel: '下一页：数据课堂',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'storm')]);
  interact(p, 'keyDown', [act.goto('tea-ch06')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-readchart')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('e18-badge', 'fade'),
    act.hide('e18-fail', 'fade'),
    act.hide('e18-fx', 'none'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '第 7 关是限时调研闯关，也是第 5 章的收官关。先按左侧「60 秒闯关计时器」，然后在中间填空题补全两个数字：第一空，问卷有效率等于有效样本 2,400 份除以回收 2,680 份，约 89.6%，保留整数是 90%；第二空，2026E 同比增速等于（5,250 − 4,890）÷ 4,890，约 7.36%，保留一位小数是 7.4%。提交后组件会反馈对错，答对时变量 tea_ext_storm_blank 记为 1；这时点击右边「领取闯关徽章」，系统按条件分支展示闯关徽章并撒彩带；如果还没全对，就提示先答对再来。点「重置本关」可以重新挑战。',
    goal: '在 60 秒限时情境中完成两空计算题，并用「提交 → 分支校验 → 领取奖励」的完整链路体验问卷数据质检与增速换算。',
    points: [
      '问卷有效率：有效率 = 有效样本 ÷ 回收样本 = 2,400 ÷ 2,680 ≈ 89.6%，四舍五入为 90%。',
      '同比增速：（当年 − 上年）÷ 上年 =（5,250 − 4,890）÷ 4,890 ≈ 7.36%，保留 1 位小数为 7.4%。',
      '分支领奖：只有 tea_ext_storm_blank 等于 1 时，点击领取才显示闯关徽章、彩带与成功提示音。',
      '注意事项：提交前检查分子分母顺序；增速是相对变化，不等于绝对规模。',
    ],
    question: '为什么问卷有效率是 2,400 ÷ 2,680，而不是 2,680 ÷ 2,400？',
    answer: '有效率 = 有效样本 ÷ 回收样本，表示回收来的问卷中真正可用的比例（约 89.6%）；反过来 2,680 ÷ 2,400 会大于 100%，没有意义。',
    operation: '点击计时器开始 60 秒倒计时；在中间填空题填写两个数字并点击提交检查，答错可点「再做一次」；全对后点击右侧「领取闯关徽章」触发彩带与成功音效；点击「重置本关」重来；按 1 进入第 6 章数据课堂，按 2 回读图快问快答，按 F 全屏，点击空白收起徽章与彩带。',
    transition: '第 5 章 7 关全部通关！带着前面积累的读数与算账直觉，进入第 6 章数据课堂，看品牌定位、代码算账与电商漏斗。',
  });
  return p;
}

// ================================================================
// 19 章节六 · 数据课堂（扩展章节过场页）
// ================================================================
function extCh06Page(): Page {
  const p = page(
    'tea-ch06',
    '章节六 · 数据课堂',
    { type: 'gradient', color: YELLOW, color2: '#FFE57A', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e19', [
      { x: 60, y: 120, size: 40, color: GREEN, opacity: 0.14 },
      { x: 1820, y: 80, size: 44, color: CORAL, opacity: 0.35 },
      { x: 1840, y: 760, size: 34, color: GREEN, opacity: 0.16 },
      { x: 80, y: 880, size: 30, color: CORAL, opacity: 0.24 },
    ]),
    shape('ellipse', {
      id: 'e19-bg-circle',
      name: '背景奶白圆',
      x: 660,
      y: 280,
      width: 760,
      height: 760,
      fill: { type: 'solid', color: CREAM, opacity: 0.45 },
    }),
    shape('ellipse', {
      id: 'e19-bg-ring',
      name: '背景圆环',
      x: 880,
      y: 650,
      width: 300,
      height: 300,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: GREEN, width: 12, opacity: 0.14 },
    }),
  );

  // 左侧章节主视觉
  const kicker = extText('e19-kicker', '章节眉标', 130, 148, 700, 40, 'CHAPTER 06 · 数据课堂', {
    fontSize: 25,
    fontWeight: 800,
    color: GREEN,
    letterSpacing: 4,
  });
  const bigNum = extText('e19-bignum', '章节大数字 06', 118, 194, 480, 232, '06', {
    fontSize: 200,
    fontWeight: 900,
    color: CORAL,
    lineHeight: 1.05,
  });
  const title = extText('e19-title', '章节标题', 130, 438, 980, 108, '数据课堂：读懂数字', {
    fontSize: 82,
    fontWeight: 900,
    color: GREEN,
    lineHeight: 1.15,
  });
  const subtitle = extText(
    'e19-subtitle',
    '章节副标题',
    132,
    556,
    900,
    56,
    '5 个小实验：定位象限、代码算账、电商漏斗、图表防坑、一页纸汇报',
    { fontSize: 25, fontWeight: 600, color: '#3C4E45', wrap: true, lineHeight: 1.45 },
  );
  const note = extText('e19-note', '章节提示', 132, 648, 900, 34, '课堂提示：每个小实验都有一个可操作的入口，先动手，再总结方法。', {
    fontSize: 20,
    fontWeight: 600,
    color: MUTED_LIGHT,
  });

  // 右侧任务清单面板
  const ch06Tasks = [
    { icon: 'target', title: '实验 1 · 品牌定位象限', desc: '点选 4 个品牌热点，再标记空白机会位' },
    { icon: 'cpu', title: '实验 2 · 代码算账', desc: '读 Python 代码，预测两个 print 输出' },
    { icon: 'chartBar', title: '实验 3 · 电商 GMV 漏斗', desc: '拆解曝光 → 支付，对比两个增长方案' },
    { icon: 'chartLine', title: '实验 4 · 数据防坑', desc: '双图对比截断纵轴，完成读图选择题' },
    { icon: 'file', title: '实验 5 · 一页纸汇报', desc: 'SCQA 步骤条 + 翻出摘要成稿' },
  ];
  const taskRows: SceneNode[] = ch06Tasks.flatMap((task, index) => {
    const top = 90 + index * 72;
    return [
      shape('roundRect', {
        id: `e19-task-${index + 1}-bg`,
        name: `实验 ${index + 1} 底`,
        x: 28,
        y: top,
        width: 624,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: '#FFF6DC', opacity: 1 },
        stroke: { color: '#E8D9A6', width: 1.5, opacity: 1 },
      }),
      icon({
        id: `e19-task-${index + 1}-icon`,
        name: `实验 ${index + 1} 图标`,
        x: 46,
        y: top + 15,
        width: 34,
        height: 34,
        icon: task.icon,
        color: GREEN,
        strokeWidth: 2.2,
      }),
      extText(`e19-task-${index + 1}-title`, `实验 ${index + 1} 名称`, 94, top + 5, 540, 28, task.title, {
        fontSize: 19,
        fontWeight: 800,
        color: GREEN,
      }),
      extText(`e19-task-${index + 1}-desc`, `实验 ${index + 1} 说明`, 94, top + 33, 540, 24, task.desc, {
        fontSize: 15,
        fontWeight: 600,
        color: '#55614D',
      }),
    ];
  });
  const taskPanel = group(
    [
      extCard('e19-panel-bg', '数据课堂任务面板底', 0, 0, 680, 640, { radius: 32 }),
      extText('e19-panel-title', '任务面板标题', 30, 22, 440, 44, '本章 5 个小实验', {
        fontSize: 30,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e19-panel-chip', '章节号贴纸', 536, 22, 116, 38, '第 6 章', GREEN, YELLOW, { fontSize: 18 }),
      ...taskRows,
      extText('e19-panel-quote', '章节金句', 30, 470, 624, 44, '会用数据讲故事的人，能让结论自己站出来。', {
        fontSize: 22,
        fontWeight: 800,
        color: TEAL,
      }),
      extText('e19-panel-hint', '面板底部提示', 30, 596, 624, 28, '点「开始第 6 章」或按 1 键进入实验 1：品牌定位象限。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
      }),
    ],
    { id: 'e19-tasks', name: '第 6 章任务清单', x: 1120, y: 196, width: 680, height: 640 },
  );

  const ruleHotspot = hotspot({
    id: 'e19-hs-rule',
    name: '课堂玩法热点',
    x: 1774,
    y: 856,
    width: 52,
    height: 52,
    label: '课堂玩法',
    tip: '课堂玩法：每个小实验都可以先让同学自己试，再点热点或按钮看结论；定位象限与数据防坑各有一道计分选择题，电商与代码页有独立互动。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  const startBtn = pillButton({
    id: 'e19-start',
    name: '开始第 6 章按钮',
    label: '开始第 6 章',
    x: 132,
    y: 704,
    width: 360,
    height: 76,
    tone: 'green',
    icon: 'play',
    iconPosition: 'left',
    fontSize: 30,
  });
  interact(startBtn, 'click', [act.audio('tea-asset-chime', false), act.goto('tea-quadrant')]);

  const star = shape('star', {
    id: 'e19-star',
    name: '漂浮星标',
    x: 980,
    y: 214,
    width: 74,
    height: 74,
    sides: 5,
    innerRadius: 0.45,
    rotation: 10,
    fill: { type: 'solid', color: CORAL, opacity: 1 },
    stroke: { color: GREEN, width: 5, opacity: 1 },
  });

  add(p, kicker, bigNum, title, subtitle, note, taskPanel, ruleHotspot, startBtn, star);

  // 入场节奏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 280 });
  animate(bigNum, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(title, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });
  animate(note, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(taskPanel, 'riseIn', { startMode: 'delay', delay: 320, duration: 500 });
  animate(ruleHotspot, 'zoomIn', { startMode: 'withPrev', delay: 280, duration: 360 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 420 });
  animate(star, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1700 });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'ch06')]);
  interact(p, 'keyDown', [act.goto('tea-quadrant')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 6 章「数据课堂」。这一章有 5 个小实验：实验 1 品牌定位象限，在四象限图上点选四个品牌热点，再找空白机会位；实验 2 代码算账，读一段 Python 代码，预测两个 print 的输出；实验 3 电商 GMV 漏斗，从曝光到支付逐层拆解，并对比「提转化率」和「提客单价」两个方案；实验 4 数据防坑，用两张图对比截断纵轴的陷阱；实验 5 一页纸汇报，用 SCQA 步骤条和弹层摘要把 29 页内容压成一页纸。点击「开始第 6 章」或按 1 键进入实验 1。',
    goal: '说明第 6 章 5 个实验的训练目标：定位、代码、电商、防坑与汇报，都是从「看数据」走向「用数据说话」的关键能力。',
    points: [
      '定位象限：把品牌放在「价格带 × 体验价值」坐标里看竞争格局。',
      '代码算账：用变量与运算验证单店模型的月营业额与复购杯数。',
      '电商漏斗：GMV = 支付单量 × 客单价，转化率与客单价都能涨 GMV。',
      '数据防坑：纵轴截断、绝对量与增速混淆，是汇报里最常见的两个坑。',
      '一页纸汇报：S 情境、C 冲突、Q 问题、A 答案，先结论后论据。',
    ],
    question: '如果把这一章 5 个实验浓缩成一句话，你会怎么说？',
    answer: '参考：数据课堂教的不是算数，而是把数字放进坐标系、放进公式、放进漏斗、放进图表和结构里，让结论站得住、讲得清。',
    operation: '点击右侧面板右下角「课堂玩法」热点查看说明；点击「开始第 6 章」按钮或按 1 键进入品牌定位象限图；按 F 全屏。',
    transition: '先做实验 1：把四个品牌放到「价格带 × 体验价值」的象限图上，看看哪里还有空白机会。',
  });
  return p;
}

// ================================================================
// 20 品牌定位象限图（象限热点选择 + 机会位标注）
// ================================================================
function extQuadrantPage(): Page {
  const p = page(
    'tea-quadrant',
    '品牌定位象限图',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'flip', duration: 600, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e20', [
      { x: 60, y: 300, size: 32, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 200, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 820, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e20', 'LEVEL 08 · 定位象限', '品牌定位象限：四个热点看懂竞争地图', {
    intro: '点选象限图上的品牌热点查看定位说明；再点「标记机会位」，标出「中价 × 高体验」的空白机会。',
    introWidth: 1420,
    sticker: { text: '象限图 · 热点选择', x: 1470, y: 84, width: 340, bg: TEAL, color: CREAM, rotation: -1.2 },
  });

  // 左侧：定位象限底板
  const matrixBg = extCard('e20-matrix-bg', '定位象限底板', 120, 228, 1080, 644, {
    stroke: GREEN,
    strokeWidth: 3,
    radius: 32,
  });

  // 四个象限底色
  const quadrantTints: SceneNode[] = [
    shape('roundRect', {
      id: 'e20-quad-tl',
      name: '左上象限底：平价 × 体验',
      x: 230,
      y: 288,
      width: 434,
      height: 258,
      radius: 18,
      fill: { type: 'solid', color: '#E8F5F1', opacity: 1 },
      stroke: { color: GREEN, width: 0, opacity: 0 },
    }),
    shape('roundRect', {
      id: 'e20-quad-tr',
      name: '右上象限底：高价 × 体验',
      x: 682,
      y: 288,
      width: 436,
      height: 258,
      radius: 18,
      fill: { type: 'solid', color: YELLOW_PALE, opacity: 1 },
      stroke: { color: GREEN, width: 0, opacity: 0 },
    }),
    shape('roundRect', {
      id: 'e20-quad-bl',
      name: '左下象限底：平价 × 功能',
      x: 230,
      y: 558,
      width: 434,
      height: 264,
      radius: 18,
      fill: { type: 'solid', color: '#F3F1E4', opacity: 1 },
      stroke: { color: GREEN, width: 0, opacity: 0 },
    }),
    shape('roundRect', {
      id: 'e20-quad-br',
      name: '右下象限底：高价 × 功能',
      x: 682,
      y: 558,
      width: 436,
      height: 264,
      radius: 18,
      fill: { type: 'solid', color: '#FFEFE8', opacity: 1 },
      stroke: { color: GREEN, width: 0, opacity: 0 },
    }),
  ];

  // 坐标轴与分割线
  const axisLines: SceneNode[] = [
    shape('rect', {
      id: 'e20-divider-v',
      name: '纵轴分割线',
      x: 670,
      y: 282,
      width: 6,
      height: 550,
      fill: { type: 'solid', color: GREEN, opacity: 0.25 },
    }),
    shape('rect', {
      id: 'e20-divider-h',
      name: '横轴分割线',
      x: 224,
      y: 550,
      width: 904,
      height: 6,
      fill: { type: 'solid', color: GREEN, opacity: 0.25 },
    }),
  ];

  const axisLabels = [
    extText('e20-axis-y', '纵轴标签', 148, 240, 520, 30, '↑ 体验 / 社交价值（功能 → 体验）', {
      fontSize: 18,
      fontWeight: 800,
      color: GREEN,
    }),
    extText('e20-axis-x', '横轴标签', 148, 840, 520, 28, '价格带（低 → 高）→', {
      fontSize: 18,
      fontWeight: 800,
      color: GREEN,
    }),
  ];

  const quadLabels = [
    extText('e20-quad-tl-label', '左上象限标题', 248, 298, 400, 30, '平价 × 社交体验', {
      fontSize: 19,
      fontWeight: 900,
      color: TEAL,
    }),
    extText('e20-quad-tl-sub', '左上象限说明', 248, 330, 400, 26, '学生下午茶与校园社交', {
      fontSize: 15,
      fontWeight: 600,
      color: MUTED_LIGHT,
    }),
    extText('e20-quad-tr-label', '右上象限标题', 700, 298, 400, 30, '高价 × 社交体验', {
      fontSize: 19,
      fontWeight: 900,
      color: CORAL_DEEP,
    }),
    extText('e20-quad-tr-sub', '右上象限说明', 700, 330, 400, 26, '高端 A 的主场：空间与联名', {
      fontSize: 15,
      fontWeight: 600,
      color: MUTED_LIGHT,
    }),
    extText('e20-quad-bl-label', '左下象限标题', 248, 570, 400, 30, '低价 × 功能效率', {
      fontSize: 19,
      fontWeight: 900,
      color: GREEN,
    }),
    extText('e20-quad-bl-sub', '左下象限说明', 248, 602, 400, 26, '平价 C 的规模阵地：密度与快取', {
      fontSize: 15,
      fontWeight: 600,
      color: MUTED_LIGHT,
    }),
    extText('e20-quad-br-label', '右下象限标题', 700, 570, 400, 30, '高价 × 功能效率', {
      fontSize: 19,
      fontWeight: 900,
      color: '#8A6D00',
    }),
    extText('e20-quad-br-sub', '右下象限说明', 700, 602, 400, 26, '精品茶饮与手冲原叶', {
      fontSize: 15,
      fontWeight: 600,
      color: MUTED_LIGHT,
    }),
  ];

  // 四个品牌热点
  const brandHotspots = [
    {
      id: 'e20-hs-a',
      name: '高端 A 热点',
      x: 950,
      y: 360,
      label: '高端 A',
      labelPosition: 'right' as const,
      tip: '高端 A：22~32 元，靠联名与门店空间体验守住高价带，主攻商圈与商务社交场景。',
    },
    {
      id: 'e20-hs-b',
      name: '轻乳 B 热点',
      x: 800,
      y: 430,
      label: '轻乳 B',
      labelPosition: 'right' as const,
      tip: '轻乳 B：中高价格带，靠大单品与高频上新抢占新一线白领心智，18~25 元为主。',
    },
    {
      id: 'e20-hs-d',
      name: '健康 D 热点',
      x: 560,
      y: 440,
      label: '健康 D',
      labelPosition: 'left' as const,
      tip: '健康 D：中价健康新锐，原叶茶底与控糖标签，15~25 元，主攻健康控与宝妈人群。',
    },
    {
      id: 'e20-hs-c',
      name: '平价 C 热点',
      x: 420,
      y: 690,
      label: '平价 C',
      labelPosition: 'right' as const,
      tip: '平价 C：8~14 元，12,500 家门店密度筑起规模壁垒，主攻校园与社区高频。',
    },
  ].map((spec) => ({
    ...spec,
    node: hotspot({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 60,
      height: 60,
      label: spec.label,
      tip: spec.tip,
      color: CORAL,
      labelColor: GREEN,
      labelPosition: spec.labelPosition,
      pulse: true,
      tipWidth: 330,
    }),
  }));

  // 机会位标注（初始隐藏）
  const oppMarker = group(
    [
      shape('star', {
        id: 'e20-opp-star',
        name: '机会位星标',
        x: 0,
        y: 0,
        width: 64,
        height: 64,
        sides: 5,
        innerRadius: 0.45,
        fill: { type: 'solid', color: YELLOW, opacity: 1 },
        stroke: { color: CORAL, width: 4, opacity: 1 },
      }),
      extChip('e20-opp-chip', '机会位标签', 0, 74, 290, 40, '机会位：中价 × 高体验', CORAL, GREEN, { fontSize: 17 }),
    ],
    { id: 'e20-opp', name: '机会位标注（初始隐藏）', x: 380, y: 430, width: 290, height: 114, visible: false },
  );

  // 右侧：读图面板
  const oppBtn = pillButton({
    id: 'e20-opp-btn',
    name: '标记机会位按钮',
    label: '标记机会位',
    x: 28,
    y: 390,
    width: 240,
    height: 60,
    tone: 'coral',
    icon: 'star',
    iconPosition: 'left',
    fontSize: 22,
  });
  const hideBtn = pillButton({
    id: 'e20-hide-btn',
    name: '收起机会位标注按钮',
    label: '收起标注',
    x: 286,
    y: 390,
    width: 200,
    height: 60,
    tone: 'outline',
    icon: 'close',
    iconPosition: 'left',
    fontSize: 21,
  });
  const oppBadge = extChip('e20-opp-badge', '机会位结论徽章（初始隐藏）', 28, 462, 504, 56, '机会位：中价 × 高体验，品牌集中度最低', CORAL, GREEN, {
    fontSize: 19,
  });
  oppBadge.visible = false;
  const readPanel = group(
    [
      extCard('e20-panel-bg', '象限解读面板底', 0, 0, 560, 644, { stroke: GREEN, strokeWidth: 3 }),
      extText('e20-panel-title', '象限解读标题', 28, 16, 420, 44, '象限怎么读？', { fontSize: 30, fontWeight: 900, color: GREEN }),
      extText('e20-line-1', '象限读法一', 28, 76, 504, 32, '· 横轴：价格带，从左到右由低到高', { fontSize: 18, fontWeight: 600, color: '#3C4E45' }),
      extText('e20-line-2', '象限读法二', 28, 114, 504, 32, '· 纵轴：体验与社交价值，从功能到体验', { fontSize: 18, fontWeight: 600, color: '#3C4E45' }),
      extText('e20-line-3', '象限读法三', 28, 152, 504, 32, '· 热点：四个品牌各占一个位置', { fontSize: 18, fontWeight: 600, color: '#3C4E45' }),
      extText('e20-line-4', '象限读法四', 28, 190, 504, 32, '· 点热点看定位，再找空白机会位', { fontSize: 18, fontWeight: 600, color: '#3C4E45' }),
      extText('e20-pick', '最近查看动态文本', 28, 244, 504, 44, '最近查看：{{tea_ext_quad_pick}}', {
        fontSize: 23,
        fontWeight: 900,
        color: CORAL_DEEP,
      }),
      extText('e20-panel-hint', '象限面板提示', 28, 296, 504, 64, '提示：一个象限里品牌越少，越可能是空白机会位；但机会越大，教育市场的成本也越高。', {
        fontSize: 16,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
      oppBtn,
      hideBtn,
      oppBadge,
      extText('e20-panel-note', '机会位判断依据', 28, 536, 504, 76, '判断依据：中价（15~22 元）× 高体验象限品牌密度最低，但需验证人群厚度与门店模型是否跑得通。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.45,
      }),
    ],
    { id: 'e20-panel', name: '象限解读面板', x: 1240, y: 228, width: 560, height: 644 },
  );

  // 机会位星光特效（初始隐藏）
  const fx = effect({
    id: 'e20-fx',
    name: '机会位星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(
    p,
    matrixBg,
    ...quadrantTints,
    ...axisLines,
    ...axisLabels,
    ...quadLabels,
    ...brandHotspots.map((item) => item.node),
    oppMarker,
    readPanel,
    fx,
  );

  // 入场节奏
  animate(matrixBg, 'riseIn', { startMode: 'delay', delay: 320, duration: 460 });
  quadrantTints.forEach((tint, index) => {
    animate(tint, 'wipeIn', { startMode: 'delay', delay: 360 + index * 70, duration: 420 });
  });
  axisLabels.forEach((label, index) => {
    animate(label, 'fadeIn', { startMode: 'delay', delay: 520 + index * 40, duration: 300 });
  });
  brandHotspots.forEach((item, index) => {
    animate(item.node, 'zoomIn', { startMode: 'delay', delay: 560 + index * 50, duration: 320 });
  });
  animate(readPanel, 'riseIn', { startMode: 'delay', delay: 400, duration: 480 });

  // 节点交互：热点点选写入最近查看；标记/收起机会位
  brandHotspots.forEach((item) => {
    interact(item.node, 'click', [
      act.setVar('tea_ext_quad_pick', item.label),
      act.audio('tea-asset-chime', false),
    ]);
  });
  interact(oppBtn, 'click', [
    act.show('e20-opp', 'pop'),
    act.show('e20-opp-badge', 'pop'),
    act.show('e20-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(oppBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(hideBtn, 'click', [
    act.stopAudio(),
    act.hide('e20-opp', 'fade'),
    act.hide('e20-opp-badge', 'fade'),
    act.hide('e20-fx', 'none'),
  ]);

  addFooter(p, 'e20', '20 / 30 · 数据课堂 1 · 品牌定位象限', {
    prevPageId: 'tea-ch06',
    nextPageId: 'tea-codecalc',
    nextLabel: '下一页：代码算账',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'quadrant')]);
  interact(p, 'keyDown', [act.goto('tea-codecalc')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-ch06')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('e20-opp', 'fade'),
    act.hide('e20-opp-badge', 'fade'),
    act.hide('e20-fx', 'none'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '实验 1 是品牌定位象限。横轴是价格带，从左到右由低到高；纵轴是体验与社交价值，从功能到体验。四个品牌热点分别是：右上角高端 A（22~32 元，靠联名与门店空间体验）、中上方的轻乳 B（18~25 元，靠大单品与高频上新）、左上方的健康 D（15~25 元，原叶茶底与控糖标签）、左下角的平价 C（8~14 元，12,500 家门店密度）。点任意热点会弹出定位说明，右上角「最近查看」动态文本同步更新。然后请思考：哪个象限的品牌密度最低？点「标记机会位」，图上会弹出星标「中价 × 高体验」，右侧给出机会位判断——但也要注意验证人群厚度和门店模型。',
    goal: '学会用「价格带 × 体验价值」二维坐标给品牌定位，并通过热点比较识别空白机会位，理解机会与教育成本并存。',
    points: [
      '四个品牌的位置：高端 A（高价 × 体验）、轻乳 B（中高价 × 体验）、健康 D（中价 × 体验）、平价 C（低价 × 功能）。',
      '热点互动：点击热点弹出定位说明，并把品牌名写入变量 tea_ext_quad_pick 供「最近查看」动态文本显示。',
      '机会位判断：中价 × 高体验象限品牌最少，但可能存在需求尚未被验证的风险。',
      '方法迁移：象限图可用于任意行业的竞争定位分析，关键是选出两个真正影响购买决策的维度。',
    ],
    question: '如果把纵轴换成「健康度」，四个品牌的位置会怎么变？空白机会位又会出现在哪？',
    answer: '参考：换成健康度后，健康 D 与轻乳 B 会往上移，平价 C 仍偏下；空白机会位可能变成「中价 × 高健康度」的日常健康茶饮，需要看健康控与宝妈人群的规模与支付意愿。',
    operation: '点击四个品牌热点查看定位说明，观察「最近查看」动态文本；点击「标记机会位」显示星标、结论徽章与星光特效；点击「收起标注」或空白画布收起；按 1 进入代码算账，按 2 回第 6 章章节页，按 F 全屏。',
    transition: '定位图告诉你机会在哪儿，接下来用代码验证这些判断靠不靠谱：算一算单店月营业额与复购杯数。',
  });
  return p;
}

// ================================================================
// 21 代码算账：复购率与客单价（代码块预测输出 + 填空计分）
// ================================================================
function extCodeCalcPage(): Page {
  const p = page(
    'tea-codecalc',
    '代码算账：复购率与客单价',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'cube', duration: 600, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e21', [
      { x: 60, y: 280, size: 32, color: TEAL, opacity: 0.2 },
      { x: 1840, y: 260, size: 34, color: CORAL, opacity: 0.24 },
      { x: 1826, y: 800, size: 28, color: GREEN, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'e21', 'LEVEL 09 · 代码算账', '代码算账：三行代码看懂单店模型', {
    intro: '读左侧 Python 代码，先心算两个 print 的输出，再点「运行代码」逐个验证，右侧填空写出预测结果。',
    introWidth: 1440,
    sticker: { text: 'Python · 预测输出', x: 1460, y: 84, width: 350, bg: GREEN, color: YELLOW, rotation: 1.2 },
  });

  // 左上：Python 代码块
  const code = codeBlock({
    id: 'e21-code',
    name: '单店模型 Python 代码',
    x: 120,
    y: 212,
    width: 800,
    height: 440,
    language: 'python',
    filename: 'tea_store_model.py',
    code: [
      '# 新茶饮单店月度模型（示例数据）',
      'price = 18            # 客单价（元）',
      'cups_per_day = 320    # 日均出杯',
      'days = 30             # 营业天数',
      'repeat_rate = 0.42    # 会员复购占比',
      '',
      'monthly_gmv = price * cups_per_day * days',
      'repeat_cups = int(cups_per_day * repeat_rate)',
      '',
      'print(monthly_gmv)    # 第 1 空',
      'print(repeat_cups)    # 第 2 空',
    ].join('\n'),
    showHeader: true,
    showLineNumbers: true,
    wrap: false,
    highlightLines: [7, 8],
    style: {
      background: '#0E1B1C',
      headerBg: '#172423',
      headerColor: '#B7F0E4',
      textColor: '#E8F0EC',
      lineNumberColor: '#5B6B67',
      accent: YELLOW,
      fontSize: 17,
      lineHeight: 1.62,
      radius: 20,
      padding: 20,
    },
    shadow: SHADOW_CARD,
  });

  // 左中：运行/清空按钮
  const runBtn = pillButton({
    id: 'e21-run',
    name: '运行代码按钮',
    label: '运行代码',
    x: 120,
    y: 668,
    width: 280,
    height: 58,
    tone: 'green',
    icon: 'play',
    iconPosition: 'left',
    fontSize: 22,
  });
  const clearBtn = pillButton({
    id: 'e21-clear',
    name: '清空输出按钮',
    label: '清空输出',
    x: 420,
    y: 668,
    width: 220,
    height: 58,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });

  // 左下：控制台输出
  const out1 = extText('e21-out-1', '第一行输出（初始隐藏）', 144, 800, 752, 42, 'print(monthly_gmv)  →  172800（元）', {
    fontSize: 26,
    fontWeight: 800,
    color: CREAM,
  });
  out1.visible = false;
  const out2 = extText('e21-out-2', '第二行输出（初始隐藏）', 144, 848, 752, 42, 'print(repeat_cups)  →  134（杯/日）', {
    fontSize: 26,
    fontWeight: 800,
    color: CREAM,
  });
  out2.visible = false;
  const consoleGroup = group(
    [
      extCard('e21-console-bg', '控制台底', 0, 0, 800, 152, {
        fill: GREEN_CARD,
        stroke: '#24524F',
        strokeWidth: 2,
        radius: 22,
      }),
      extText('e21-console-title', '控制台标题', 24, 12, 380, 30, '运行输出 · console', {
        fontSize: 18,
        fontWeight: 800,
        color: YELLOW,
        letterSpacing: 1,
      }),
      extText('e21-console-hint', '控制台提示', 420, 12, 356, 30, '点击「运行代码」查看逐行输出', {
        fontSize: 15,
        fontWeight: 600,
        color: '#9FC2B8',
        align: 'right',
      }),
    ],
    { id: 'e21-console', name: '代码运行控制台', x: 120, y: 738, width: 800, height: 152 },
  );

  // 右侧：预测输出填空（计分题）
  const codeBlank = fillBlank({
    id: 'e21-blank',
    name: '代码输出预测填空',
    x: 960,
    y: 212,
    width: 840,
    height: 520,
    prefix: '读代码 · 预测输出',
    question: '读左侧 Python 代码，写出两个 print 的输出：',
    blanks: [
      {
        id: 'e21-blank-1',
        label: '① print(monthly_gmv) 输出：____ 元',
        placeholder: '如：172800',
        answers: ['172800', '172,800', '172800元', '172800 元', '172,800 元'],
        width: 200,
      },
      {
        id: 'e21-blank-2',
        label: '② print(repeat_cups) 输出：____ 杯/日',
        placeholder: '如：134',
        answers: ['134', '134杯', '134 杯', '134杯/日', '134 杯/日'],
        width: 200,
      },
    ],
    explanation: 'monthly_gmv = 18 × 320 × 30 = 172800 元；repeat_cups = int(320 × 0.42) = int(134.4) = 134，int() 会直接截断小数。',
    correctText: '两个输出都预测对了！变量与运算顺序理解到位。',
    wrongText: '再算一次：乘法从左到右，注意 int() 会截断小数。',
    variableName: 'tea_ext_code_blank',
    style: {
      questionColor: GREEN,
      textColor: '#3C4E45',
      cardBg: PAPER,
      cardBorder: BORDER,
      inputBg: '#FFFDF3',
      inputBorder: '#C9BC93',
      focusColor: CORAL,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 19,
      questionSize: 22,
      radius: 24,
    },
    shadow: SHADOW_SOFT,
  });

  // 右下：读代码三个坑卡 + 热点
  const codeHotspot = hotspot({
    id: 'e21-hs-rule',
    name: '代码口径热点',
    x: 760,
    y: 10,
    width: 46,
    height: 46,
    label: '代码口径',
    tip: '代码口径：月营业额 = 客单价 × 日均出杯 × 营业天数；复购杯数用 int() 取整会截断小数，如需四舍五入可用 round()。所有数据均为示例。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const codeTips = group(
    [
      extCard('e21-tips-bg', '读代码提示卡底', 0, 0, 840, 140, { radius: 22 }),
      extText('e21-tips-title', '读代码提示标题', 24, 10, 420, 32, '读代码的三个坑', { fontSize: 21, fontWeight: 900, color: GREEN }),
      codeHotspot,
      extText(
        'e21-tips-body',
        '读代码提示正文',
        24,
        50,
        792,
        76,
        '① int(320 × 0.42) 会把 134.4 截断成 134；② 月营业额 = 客单价 × 日均出杯 × 营业天数；③ 变量名写清楚，汇报时别人一眼能懂。',
        { fontSize: 16, fontWeight: 600, color: '#3C4E45', wrap: true, lineHeight: 1.45 },
      ),
    ],
    { id: 'e21-tips', name: '读代码三个坑卡', x: 960, y: 748, width: 840, height: 140 },
  );

  // 星光特效（初始隐藏）
  const fx = effect({
    id: 'e21-fx',
    name: '运行成功星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, code, runBtn, clearBtn, consoleGroup, out1, out2, codeBlank, codeTips, fx);

  // 入场节奏
  animate(code, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(runBtn, 'riseIn', { startMode: 'delay', delay: 360, duration: 380 });
  animate(clearBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(consoleGroup, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 420 });
  animate(codeBlank, 'riseIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(codeTips, 'riseIn', { startMode: 'delay', delay: 460, duration: 440 });
  animate(codeHotspot, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 320 });

  // 节点交互：运行代码逐行输出 / 清空输出
  interact(runBtn, 'click', [
    act.show('e21-out-1', 'rise'),
    act.audio('tea-asset-chime', false),
    act.wait(420),
    act.show('e21-out-2', 'rise'),
    act.show('e21-fx', 'none'),
  ]);
  interact(runBtn, 'doubleClick', [act.audio('tea-asset-success', false)]);
  interact(clearBtn, 'click', [
    act.stopAudio(),
    act.hide('e21-out-1', 'fade'),
    act.hide('e21-out-2', 'fade'),
    act.hide('e21-fx', 'none'),
  ]);

  addFooter(p, 'e21', '21 / 30 · 数据课堂 2 · 代码算账', {
    prevPageId: 'tea-quadrant',
    nextPageId: 'tea-ecommerce',
    nextLabel: '下一页：电商课堂 GMV 漏斗',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'codecalc')]);
  interact(p, 'keyDown', [act.goto('tea-ecommerce')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-quadrant')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e21-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '实验 2 是代码算账。左边一段 Python 代码先定义四个变量：客单价 18 元、日均出杯 320 杯、营业 30 天、会员复购占比 0.42。第 7 行 monthly_gmv = price * cups_per_day * days，算的是 18 × 320 × 30 = 172800 元；第 8 行 repeat_cups = int(cups_per_day * repeat_rate)，320 × 0.42 = 134.4，int() 会截断小数得到 134。先自己心算两个 print 的输出，再点「运行代码」，代码块下方控制台会逐行出现 172800 与 134。然后在右侧填空题里写出两个输出并提交，答对会计入总分。注意 int() 截断与 round() 四舍五入的区别。',
    goal: '通过阅读与运行一段真实可理解的 Python 代码，把「变量、表达式、取整函数」与单店模型指标对应起来，训练代码阅读与预测输出的能力。',
    points: [
      '变量定义：price 18 元、cups_per_day 320 杯、days 30 天、repeat_rate 0.42 四个变量决定全部输出。',
      '月营业额：monthly_gmv = 18 × 320 × 30 = 172800 元。',
      '复购杯数：repeat_cups = int(320 × 0.42) = int(134.4) = 134，int() 直接截断小数。',
      '易错点：乘法从左到右；百分比要写成小数 0.42；取整函数的选择会影响结果。',
    ],
    question: '如果把复购占比从 0.42 提高到 0.5，repeat_cups 会变成多少？月营业额会变吗？',
    answer: 'repeat_cups = int(320 × 0.5) = 160 杯/日；月营业额 monthly_gmv 只由客单价、出杯数和天数决定，不会因为复购占比变化而改变——这正是模型需要关注的变量边界。',
    operation: '心算两个 print 输出后点击「运行代码」，观察控制台逐行输出与星光特效；点击「清空输出」隐藏结果；在右侧填空题填写两个输出并提交检查；点击提示卡上的「代码口径」热点查看说明；按 1 进入电商课堂，按 2 回品牌定位象限，按 F 全屏，点击空白收起星光。',
    transition: '单店模型算清楚了，下一步看线上：一杯茶从曝光到支付，中间要经过几层漏斗？',
  });
  return p;
}

// ================================================================
// 22 电商课堂：GMV 漏斗（漏斗拆解 + 标签页 + 双方案对比）
// ================================================================
function extEcommercePage(): Page {
  const p = page(
    'tea-ecommerce',
    '电商课堂：GMV 漏斗',
    { type: 'gradient', color: '#FFF6E0', color2: '#FFE9C4', angle: 140 },
    { type: 'slideRight', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e22', [
      { x: 60, y: 280, size: 30, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 120, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 760, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e22', 'LEVEL 10 · 电商课堂', '电商课堂：一杯茶从曝光到下单的漏斗', {
    intro: '拆解线上生意的漏斗：曝光 → 进店 → 加购 → 支付；再用两个按钮对比「提转化率」与「提客单价」的增长贡献。',
    introWidth: 1460,
    sticker: { text: 'GMV = 单量 × 客单价', x: 1460, y: 84, width: 350, bg: CORAL, color: GREEN, rotation: -1.2 },
  });

  // 左侧：漏斗卡
  const funnelHotspot = hotspot({
    id: 'e22-hs-rule',
    name: '漏斗口径热点',
    x: 724,
    y: 14,
    width: 48,
    height: 48,
    label: '口径',
    tip: '漏斗口径：曝光 → 进店 → 加购 → 支付为示例路径；进店率 = 进店 ÷ 曝光，支付率 = 支付 ÷ 加购；GMV = 支付单量 × 客单价。所有数字均为示例。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });
  const funnelCard = group(
    [
      extCard('e22-funnel-bg', '漏斗卡底', 0, 0, 800, 600, { stroke: GREEN, strokeWidth: 3 }),
      extText('e22-funnel-title', '漏斗标题', 28, 16, 480, 40, '曝光 → 支付漏斗（示例）', {
        fontSize: 26,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e22-funnel-chip', '漏斗示例标签', 520, 20, 130, 34, '示例数据', YELLOW, GREEN, { fontSize: 16 }),
      funnelHotspot,
      shape('roundRect', {
        id: 'e22-bar-1',
        name: '曝光条',
        x: 28,
        y: 78,
        width: 700,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: GREEN, opacity: 1 },
      }),
      extText('e22-bar-1-text', '曝光条文字', 48, 90, 500, 40, '① 曝光 100,000 次', {
        fontSize: 24,
        fontWeight: 800,
        color: CREAM,
      }),
      extText('e22-rate-1', '进店率', 560, 146, 184, 28, '进店率 12%', {
        fontSize: 17,
        fontWeight: 800,
        color: CORAL_DEEP,
        align: 'right',
      }),
      shape('roundRect', {
        id: 'e22-bar-2',
        name: '进店条',
        x: 28,
        y: 180,
        width: 500,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: TEAL, opacity: 1 },
      }),
      extText('e22-bar-2-text', '进店条文字', 48, 192, 440, 40, '② 进店 12,000 人', {
        fontSize: 24,
        fontWeight: 800,
        color: CREAM,
      }),
      extText('e22-rate-2', '加购率', 560, 250, 184, 28, '加购率 30%', {
        fontSize: 17,
        fontWeight: 800,
        color: CORAL_DEEP,
        align: 'right',
      }),
      shape('roundRect', {
        id: 'e22-bar-3',
        name: '加购条',
        x: 28,
        y: 284,
        width: 340,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: CORAL, opacity: 1 },
      }),
      extText('e22-bar-3-text', '加购条文字', 48, 296, 300, 40, '③ 加购 3,600 人', {
        fontSize: 24,
        fontWeight: 800,
        color: GREEN,
      }),
      extText('e22-rate-3', '支付率', 560, 354, 184, 28, '支付率 60%', {
        fontSize: 17,
        fontWeight: 800,
        color: CORAL_DEEP,
        align: 'right',
      }),
      shape('roundRect', {
        id: 'e22-bar-4',
        name: '支付条',
        x: 28,
        y: 388,
        width: 230,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: YELLOW, opacity: 1 },
        stroke: { color: GREEN, width: 2, opacity: 1 },
      }),
      extText('e22-bar-4-text', '支付条文字', 48, 400, 240, 40, '④ 支付 2,160 单', {
        fontSize: 22,
        fontWeight: 900,
        color: GREEN,
      }),
      extText('e22-formula', 'GMV 公式', 28, 476, 744, 44, 'GMV = 支付单量 × 客单价 = 2,160 × 18 = 38,880 元', {
        fontSize: 25,
        fontWeight: 900,
        color: GREEN,
      }),
      extText('e22-funnel-note', '漏斗说明', 28, 532, 744, 54, '读漏斗要抓住两个率：进店率 = 进店 ÷ 曝光；支付率 = 支付 ÷ 加购。', {
        fontSize: 16,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e22-funnel', name: '电商 GMV 漏斗卡', x: 120, y: 212, width: 800, height: 600 },
  );

  // 右上：三渠道标签页
  const shopTabs = tabs({
    id: 'e22-tabs',
    name: '线上渠道打法标签页',
    x: 960,
    y: 212,
    width: 840,
    height: 300,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'e22-tab-public',
        label: '公域投放',
        icon: 'send',
        title: '公域投放：买曝光',
        body: '抖音、小红书与外卖平台买曝光，按 CPC / CPM 计费；主图与短视频决定进店率，券后价决定加购率。',
      },
      {
        id: 'e22-tab-private',
        label: '私域复购',
        icon: 'message',
        title: '私域复购：提客单',
        body: '企微社群与会员日推「第二杯半价 + 加料券」，把支付率与客单价一起拉高；复购率是长期利润来源。',
      },
      {
        id: 'e22-tab-instant',
        label: '即时零售',
        icon: 'smartphone',
        title: '即时零售：抢时效',
        body: '外卖与即时配送覆盖写字楼与居家；30 分钟到杯，拼单免配送费提升下单频次，是增量最快的新渠道。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: BORDER,
      tabBg: '#EFE3C0',
      activeTabColor: GREEN,
      tabColor: '#5F6B4E',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 18,
    },
  });

  // 右下：两个增长方案按钮
  const rateBtn = pillButton({
    id: 'e22-rate-btn',
    name: '提高支付率方案按钮',
    label: '支付率 60% → 66%',
    x: 960,
    y: 536,
    width: 410,
    height: 62,
    tone: 'green',
    icon: 'chartLine',
    iconPosition: 'left',
    fontSize: 21,
  });
  const priceBtn = pillButton({
    id: 'e22-price-btn',
    name: '提高客单价方案按钮',
    label: '客单价 18 → 20 元',
    x: 1390,
    y: 536,
    width: 410,
    height: 62,
    tone: 'coral',
    icon: 'tag',
    iconPosition: 'left',
    fontSize: 21,
  });

  // 两个方案的隐藏结果卡
  const rateCard = group(
    [
      extCard('e22-rate-card-bg', '支付率方案结果卡底', 0, 0, 410, 112, {
        fill: '#E8F5F1',
        stroke: TEAL,
        strokeWidth: 2,
        radius: 20,
      }),
      extText('e22-rate-card-title', '支付率方案标题', 18, 8, 380, 30, '支付率 60% → 66%', {
        fontSize: 20,
        fontWeight: 900,
        color: TEAL,
      }),
      extText('e22-rate-card-body', '支付率方案结果', 18, 40, 380, 62, '3,600 × 66% = 2,376 单\n2,376 × 18 = 42,768 元（+3,888 元）', {
        fontSize: 17,
        fontWeight: 700,
        color: '#2A4A44',
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e22-rate-card', name: '支付率方案结果卡（初始隐藏）', x: 960, y: 616, width: 410, height: 112, visible: false },
  );
  const priceCard = group(
    [
      extCard('e22-price-card-bg', '客单价方案结果卡底', 0, 0, 410, 112, {
        fill: '#FFF0E8',
        stroke: CORAL,
        strokeWidth: 2,
        radius: 20,
      }),
      extText('e22-price-card-title', '客单价方案标题', 18, 8, 380, 30, '客单价 18 → 20 元', {
        fontSize: 20,
        fontWeight: 900,
        color: CORAL_DEEP,
      }),
      extText('e22-price-card-body', '客单价方案结果', 18, 40, 380, 62, '2,160 单 × 20 元 = 43,200 元\n较原来 +4,320 元', {
        fontSize: 17,
        fontWeight: 700,
        color: '#5A3A2A',
        wrap: true,
        lineHeight: 1.4,
      }),
    ],
    { id: 'e22-price-card', name: '客单价方案结果卡（初始隐藏）', x: 1390, y: 616, width: 410, height: 112, visible: false },
  );

  // 结论条（初始隐藏）
  const conclusion = extChip(
    'e22-conclusion',
    '两方案对比结论（初始隐藏）',
    960,
    748,
    840,
    52,
    '结论：客单价 +2 元的边际贡献更大，但能涨价的前提是产品与体验撑得住。',
    YELLOW,
    GREEN,
    { fontSize: 18 },
  );
  conclusion.visible = false;

  add(p, funnelCard, shopTabs, rateBtn, priceBtn, rateCard, priceCard, conclusion);

  // 入场节奏
  animate(funnelCard, 'riseIn', { startMode: 'delay', delay: 320, duration: 480 });
  ['e22-bar-1', 'e22-bar-2', 'e22-bar-3', 'e22-bar-4'].forEach((barId, index) => {
    const bar = p.nodes.find((node) => node.id === barId);
    if (bar) animate(bar, 'wipeIn', { startMode: 'delay', delay: 380 + index * 110, duration: 480 });
  });
  animate(shopTabs, 'riseIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(rateBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 380 });
  animate(priceBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(funnelHotspot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 320 });

  // 节点交互：两个方案对比
  interact(rateBtn, 'click', [
    act.hide('e22-price-card', 'fade'),
    act.show('e22-rate-card', 'rise'),
    act.show('e22-conclusion', 'fade'),
    act.audio('tea-asset-chime', false),
  ]);
  interact(priceBtn, 'click', [
    act.hide('e22-rate-card', 'fade'),
    act.show('e22-price-card', 'rise'),
    act.show('e22-conclusion', 'fade'),
    act.audio('tea-asset-chime', false),
  ]);
  interact(priceBtn, 'doubleClick', [act.audio('tea-asset-success', false)]);

  addFooter(p, 'e22', '22 / 30 · 数据课堂 3 · 电商 GMV 漏斗', {
    prevPageId: 'tea-codecalc',
    nextPageId: 'tea-charttrap',
    nextLabel: '下一页：图表防坑',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'ecommerce')]);
  interact(p, 'keyDown', [act.goto('tea-charttrap')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-codecalc')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('e22-rate-card', 'fade'),
    act.hide('e22-price-card', 'fade'),
    act.hide('e22-conclusion', 'fade'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '实验 3 是电商课堂的 GMV 漏斗。左边把线上生意拆成四层：曝光 100,000 次，进店率 12% 得进店 12,000 人；加购率 30% 得加购 3,600 人；支付率 60% 得支付 2,160 单。客单价 18 元，所以 GMV = 2,160 × 18 = 38,880 元。右上三个标签页分别讲公域投放、私域复购与即时零售三种渠道打法。重点在右下：两个增长方案都比一比。点「支付率 60% → 66%」，支付单量变成 3,600 × 66% = 2,376 单，GMV 42,768 元，增加 3,888 元；点「客单价 18 → 20 元」，GMV = 2,160 × 20 = 43,200 元，增加 4,320 元。结果客单价方案边际贡献更大，但前提是产品与体验撑得住。',
    goal: '理解 GMV = 支付单量 × 客单价的拆解逻辑，学会用漏斗定位流失环节，并比较不同增长杠杆的收益大小。',
    points: [
      '漏斗四层：曝光 100,000 → 进店 12,000（12%）→ 加购 3,600（30%）→ 支付 2,160（60%）。',
      'GMV 公式：GMV = 支付单量 × 客单价 = 2,160 × 18 = 38,880 元。',
      '方案 A 提支付率：3,600 × 66% = 2,376 单，GMV 42,768 元（+3,888 元）。',
      '方案 B 提客单价：2,160 × 20 = 43,200 元（+4,320 元），边际贡献更大，但受产品与价格带约束。',
      '渠道打法：公域买曝光、私域提复购、即时零售抢时效。',
    ],
    question: '为什么两个方案都能涨 GMV，但很多品牌还是优先做「提转化率」？',
    answer: '提转化率通常不改价格，不会伤到价格敏感人群；客单价提升需要产品升级或组合套餐，用户会重新比较「值不值」。实际经营中常用「先提支付率，再逐步提客单价」的组合拳。',
    operation: '点击右上三个标签页切换公域投放、私域复购与即时零售打法；点击「支付率 60% → 66%」或「客单价 18 → 20 元」按钮查看结果卡与结论条；点击漏斗卡右上角「口径」热点查看口径；按 1 进入数据防坑，按 2 回代码算账，按 F 全屏，点击空白收起结果卡。',
    transition: '电商漏斗讲完了，最后两个实验回到汇报本身：先看图表里的陷阱，再学一页纸汇报结构。',
  });
  return p;
}

// ================================================================
// 23 数据防坑：图表陷阱（双图对比 + 翻转卡 + 读图选择题）
// ================================================================
function extChartTrapPage(): Page {
  const p = page(
    'tea-charttrap',
    '数据防坑：图表陷阱',
    { type: 'gradient', color: CREAM, color2: '#FFE9C4', angle: 135 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e23', [
      { x: 60, y: 300, size: 30, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 220, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 800, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e23', 'LEVEL 11 · 数据防坑', '数据防坑：同一组数字，两种画法', {
    intro: '两张图用同一组数据：2025 年 4,890 亿元、2026E 5,250 亿元。对比两种纵轴画法，再在右侧完成读图选择题。',
    introWidth: 1440,
    sticker: { text: '图表会说话，也会骗人', x: 1450, y: 84, width: 360, bg: CORAL, color: GREEN, rotation: -1.2 },
  });

  // 左上：截断纵轴图 A
  const chartA = chart({
    id: 'e23-chart-a',
    name: '截断纵轴柱状图 A',
    x: 120,
    y: 212,
    width: 400,
    height: 300,
    chartType: 'bar',
    title: '图 A：纵轴从 4,500 起',
    categories: ['2025', '2026E'],
    series: [
      {
        name: '市场规模',
        values: [4890, 5250],
        color: CORAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      yMin: 4500,
      yMax: 5500,
      smooth: false,
      fontSize: 15,
      titleSize: 20,
      pointRadius: 4,
      barRadius: 8,
      padding: 18,
    },
  });

  // 左上：从 0 起图 B
  const chartB = chart({
    id: 'e23-chart-b',
    name: '从零起柱状图 B',
    x: 540,
    y: 212,
    width: 400,
    height: 300,
    chartType: 'bar',
    title: '图 B：纵轴从 0 起',
    categories: ['2025', '2026E'],
    series: [
      {
        name: '市场规模',
        values: [4890, 5250],
        color: TEAL,
      },
    ],
    options: {
      ...lightChartBase,
      showLegend: false,
      showValues: true,
      yMin: 0,
      yMax: 6000,
      smooth: false,
      fontSize: 15,
      titleSize: 20,
      pointRadius: 4,
      barRadius: 8,
      padding: 18,
    },
  });

  // 左中：两张翻转卡
  const trapFlip1 = flip({
    id: 'e23-flip-1',
    name: '截断纵轴陷阱翻转卡',
    x: 120,
    y: 530,
    width: 400,
    height: 270,
    radius: 24,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻看破解方法',
    shadow: SHADOW_SOFT,
    front: {
      title: '陷阱①：截断纵轴',
      body: '纵轴不从 0 开始，5,250 与 4,890 的差距被放大成「暴涨」。',
      background: PAPER,
      color: GREEN,
      accent: CORAL,
    },
    back: {
      title: '怎么破？先看纵轴起点',
      body: '遇到「暴增」先问一句：纵轴从 0 起吗？这张图从 4,500 起，差距被视觉放大了。',
      background: GREEN,
      color: CREAM,
      accent: YELLOW,
    },
  });
  const trapFlip2 = flip({
    id: 'e23-flip-2',
    name: '绝对量与增速陷阱翻转卡',
    x: 540,
    y: 530,
    width: 400,
    height: 270,
    radius: 24,
    titleSize: 23,
    bodySize: 17,
    hint: '点击翻看破解方法',
    shadow: SHADOW_SOFT,
    front: {
      title: '陷阱②：绝对量 vs 增速',
      body: '柱子变高说明规模在涨，不代表增速在加快。',
      background: PAPER,
      color: GREEN,
      accent: TEAL,
    },
    back: {
      title: '怎么破？量和率一起看',
      body: '2026E 规模 5,250 亿元在涨，但同比增速 7.4% 已从高位回落；量和率要同时报。',
      background: TEAL,
      color: CREAM,
      accent: YELLOW,
    },
  });

  // 中间读图提示热点（两栏之间的空隙，无文字标签避免遮挡）
  const chartHotspot = hotspot({
    id: 'e23-hs-read',
    name: '读图提示热点',
    x: 942,
    y: 226,
    width: 38,
    height: 38,
    label: '',
    tip: '读图提示：先看纵轴起点（图 A 从 4,500 起、图 B 从 0 起），再看横轴类别与单位，最后读数据标签。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'right',
    pulse: true,
    tipWidth: 320,
  });

  // 右侧：读图选择题（计分题）
  const trapQuiz = quiz({
    id: 'e23-quiz',
    name: '图表陷阱读图选择题',
    x: 980,
    y: 212,
    width: 820,
    height: 520,
    prefix: '读图 · 选择',
    question: '同一组数据（2025 年 4,890 亿 → 2026E 5,250 亿）画成图 A 与图 B，哪句话最准确？',
    options: [
      { id: 'e23-opt-a', text: '图 A 柱子高出一大截，说明 2026 年规模暴涨约 10 倍', correct: false },
      { id: 'e23-opt-b', text: '两张图数据相同，只是纵轴起点不同；从 0 起看，2026E 同比增速约 7.4%', correct: true },
      { id: 'e23-opt-c', text: '图 B 的柱子更矮，说明 2026 年规模缩水了', correct: false },
      { id: 'e23-opt-d', text: '纵轴截断只是排版习惯，不会影响读者判断', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tea_ext_trap_quiz',
    explanation: '图 A 把纵轴起点设为 4,500，5,250 与 4,890 的差距在视觉上被放大；从 0 起的图 B 更接近真实比例，2026E 同比增速 =（5,250 − 4,890）÷ 4,890 ≈ 7.4%。',
    correctText: '答对了！先看纵轴起点，再看增速。',
    wrongText: '再想想：数据一样，为什么柱子看起来差那么多？',
    style: {
      questionColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      optionBg: '#FFF8E7',
      optionHoverBg: YELLOW_LIGHT,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 18,
      questionSize: 23,
      radius: 22,
    },
    shadow: SHADOW_CARD,
  });

  // 右下：防坑口诀按钮与隐藏口诀条
  const trickBtn = pillButton({
    id: 'e23-trick-btn',
    name: '看防坑口诀按钮',
    label: '看防坑口诀',
    x: 980,
    y: 760,
    width: 280,
    height: 58,
    tone: 'green',
    icon: 'lightbulb',
    iconPosition: 'left',
    fontSize: 21,
  });
  const trickText = extChip(
    'e23-trick',
    '防坑口诀（初始隐藏）',
    1280,
    760,
    520,
    58,
    '防坑三问：纵轴从 0 起吗？看的是量还是率？样本代表谁？',
    YELLOW,
    GREEN,
    { fontSize: 18 },
  );
  trickText.visible = false;

  add(p, chartA, chartB, trapFlip1, trapFlip2, chartHotspot, trapQuiz, trickBtn, trickText);

  // 入场节奏
  animate(chartA, 'chartReveal', { startMode: 'delay', delay: 320, duration: 800 });
  animate(chartB, 'chartReveal', { startMode: 'delay', delay: 420, duration: 800 });
  animate(trapFlip1, 'dropIn', { startMode: 'delay', delay: 460, duration: 420 });
  animate(trapFlip2, 'dropIn', { startMode: 'delay', delay: 520, duration: 420 });
  animate(trapQuiz, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });
  animate(trickBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 380 });
  animate(trickText, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 320 });
  animate(chartHotspot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 320 });

  // 节点交互：防坑口诀切换
  interact(trickBtn, 'click', [act.toggle('e23-trick', 'fade'), act.audio('tea-asset-chime', false)]);
  interact(trickBtn, 'doubleClick', [act.audio('tea-asset-success', false)]);

  addFooter(p, 'e23', '23 / 30 · 数据课堂 4 · 数据防坑：图表陷阱', {
    prevPageId: 'tea-ecommerce',
    nextPageId: 'tea-report',
    nextLabel: '下一页：商业汇报',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'charttrap')]);
  interact(p, 'keyDown', [act.goto('tea-report')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-ecommerce')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e23-trick', 'fade')]);

  richNotes(p, {
    minutes: 2,
    script:
      '实验 4 是数据防坑。左边两张图用的是同一组数据：2025 年 4,890 亿元、2026E 5,250 亿元。图 A 的纵轴从 4,500 起，两根柱子看起来差了一大截，像「暴涨」；图 B 的纵轴从 0 起，两根柱子高度接近，才是真实比例。请先翻看下面两张翻转卡：陷阱①是截断纵轴，陷阱②是把绝对量和增速混为一谈。然后做右侧选择题：正确答案是 B，两张图数据相同，只是纵轴起点不同；从 0 起看，2026E 同比增速约 7.4%。最后点「看防坑口诀」，记住三问：纵轴从 0 起吗？看的是量还是率？样本代表谁？',
    goal: '识别汇报中最常见的两类图表误导——截断纵轴与混淆绝对量/增速，并掌握「先看坐标轴、再看量与率」的读图习惯。',
    points: [
      '截断纵轴：图 A 纵轴从 4,500 起，视觉上放大了 5,250 与 4,890 的差距；从 0 起更客观。',
      '绝对量与增速：规模 5,250 亿元仍在增长，同比增速 7.4% 已从高位回落，两者不能混用。',
      '选择题答案：B。两张图数据相同，纵轴起点不同；同比增速 =（5,250 − 4,890）÷ 4,890 ≈ 7.4%。',
      '防坑三问：纵轴从 0 起吗？看的是量还是率？样本代表谁？',
    ],
    question: '如果你在别人的汇报里看到「暴涨 10 倍」的柱状图，你会先检查哪三个地方？',
    answer: '一看纵轴起点是否从 0 开始；二看柱高代表绝对量还是变化率；三看样本与口径是否与结论匹配，比如是否只截取了有利年份。',
    operation: '切换对比左侧图 A 与图 B，点击「读图提示」热点查看读图顺序；点击两张翻转卡翻看破解方法；在右侧选择题中选择答案并提交；点击「看防坑口诀」显示/隐藏口诀；按 1 进入商业汇报一页纸，按 2 回电商课堂 GMV 漏斗，按 F 全屏，点击空白收起口诀。',
    transition: '看穿了图表的坑，就把整份报告收成一页纸：下一个实验用 SCQA 搭结构，再翻出摘要成稿。',
  });
  return p;
}

// ================================================================
// 24 商业汇报：一页纸结构（SCQA 步骤条 + 标签页 + 弹层成稿）
// ================================================================
function extReportPage(): Page {
  const p = page(
    'tea-report',
    '商业汇报：一页纸结构',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'slideUp', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e24', [
      { x: 60, y: 280, size: 32, color: TEAL, opacity: 0.2 },
      { x: 1840, y: 260, size: 34, color: CORAL, opacity: 0.22 },
      { x: 1826, y: 800, size: 28, color: GREEN, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'e24', 'LEVEL 12 · 商业汇报', '商业汇报：把整份报告压成一页纸', {
    intro: '先用 SCQA 步骤条理清结构，再切换四个汇报要点标签页；最后点「展开摘要成稿」看一页纸成稿示例。',
    introWidth: 1440,
    sticker: { text: 'SCQA · 一页纸', x: 1490, y: 84, width: 310, bg: GREEN, color: YELLOW, rotation: 1.2 },
  });

  // 顶部：SCQA 步骤条
  const scqaStepper = stepper({
    id: 'e24-stepper',
    name: 'SCQA 汇报结构步骤条',
    x: 120,
    y: 212,
    width: 1680,
    height: 216,
    orientation: 'horizontal',
    activeIndex: 0,
    clickable: true,
    variableName: 'tea_ext_report_step',
    steps: [
      { id: 'e24-step-s', title: 'S 情境', desc: '2,400 份问卷、12 城、5,250 亿元市场', icon: 'globe' },
      { id: 'e24-step-c', title: 'C 冲突', desc: '增速回落，健康与场景成新变量', icon: 'zap' },
      { id: 'e24-step-q', title: 'Q 问题', desc: '品牌如何接住健康化与即时零售？', icon: 'help' },
      { id: 'e24-step-a', title: 'A 答案', desc: '原叶轻乳茶 + 双价格带 + 即时零售', icon: 'lightbulb' },
    ],
    style: {
      accent: CORAL,
      doneColor: TEAL,
      lineColor: '#E0D5AF',
      titleColor: GREEN,
      descColor: '#55614D',
      cardBg: PAPER,
      borderColor: BORDER,
      titleSize: 20,
      descSize: 14,
      radius: 16,
    },
    shadow: SHADOW_SOFT,
  });

  // 左下：四个汇报要点标签页
  const reportTabs = tabs({
    id: 'e24-tabs',
    name: '商业汇报四要点标签页',
    x: 120,
    y: 470,
    width: 820,
    height: 386,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'e24-tab-1',
        label: '结论先行',
        icon: 'target',
        title: '结论先行：先说答案',
        body: '第一页就给出结论与三条建议，让听众带着结论听论据；标题写成「结论句」，而不是「市场分析」。',
      },
      {
        id: 'e24-tab-2',
        label: '数据支撑',
        icon: 'chartBar',
        title: '数据支撑：一个结论配一个数字',
        body: '每个结论后面跟 1 个最硬的数字：5,250 亿、7.4%、48%、72%；数字要能说清来源与口径。',
      },
      {
        id: 'e24-tab-3',
        label: '图表克制',
        icon: 'eye',
        title: '图表克制：一图一观点',
        body: '每张图只讲一件事；能标数值就不靠读者目测；纵轴默认从 0 起，避免截断放大差异。',
      },
      {
        id: 'e24-tab-4',
        label: '行动收尾',
        icon: 'rocket',
        title: '行动收尾：说清下一步',
        body: '结尾给出可执行动作：谁、在什么时间、做什么、看什么指标；把「建议」写成「计划」。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: BORDER,
      tabBg: '#EFE3C0',
      activeTabColor: GREEN,
      tabColor: '#5F6B4E',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 18,
      titleSize: 24,
      tabSize: 17,
    },
  });

  // 右下：一页纸摘要模板卡（含热点）
  const summaryBtn = pillButton({
    id: 'e24-summary-btn',
    name: '展开摘要成稿按钮',
    label: '展开摘要成稿',
    x: 28,
    y: 306,
    width: 270,
    height: 58,
    tone: 'coral',
    icon: 'file',
    iconPosition: 'left',
    fontSize: 21,
  });
  const scoreHotspot = hotspot({
    id: 'e24-hs-score',
    name: '汇报评分热点',
    x: 740,
    y: 16,
    width: 48,
    height: 48,
    label: '评分',
    tip: '汇报评分四问：结论是否先行？数据是否有来源？图表是否一图一观点？结尾是否有行动清单？',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 320,
  });
  const summaryCard = group(
    [
      extCard('e24-summary-bg', '一页纸摘要模板卡底', 0, 0, 820, 386, { stroke: GREEN, strokeWidth: 3 }),
      extText('e24-summary-title', '一页纸模板标题', 28, 16, 500, 44, '一页纸商业摘要模板', { fontSize: 28, fontWeight: 900, color: GREEN }),
      extChip('e24-summary-chip', '模板标签', 540, 20, 100, 34, '可复用', CORAL, GREEN, { fontSize: 16 }),
      scoreHotspot,
      extText('e24-summary-s', 'SCQA 模板 S', 28, 74, 764, 34, 'S 情境：新茶饮 2026E 市场 5,250 亿元，2,400 份问卷覆盖 12 城。', {
        fontSize: 18,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e24-summary-c', 'SCQA 模板 C', 28, 114, 764, 34, 'C 冲突：增速回落至 7.4%，健康化与即时零售成新变量。', {
        fontSize: 18,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e24-summary-q', 'SCQA 模板 Q', 28, 154, 764, 34, 'Q 问题：品牌如何用一条产品线接住健康与效率两个需求？', {
        fontSize: 18,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e24-summary-a', 'SCQA 模板 A', 28, 194, 764, 34, 'A 答案：原叶轻乳茶 + 15~22 元主力价格带 + 即时零售渠道。', {
        fontSize: 18,
        fontWeight: 600,
        color: '#3C4E45',
      }),
      extText('e24-summary-hint', '模板提示', 28, 244, 764, 44, '点击下方「展开摘要成稿」查看 150 字成稿示例，可直接替换成你自己的调研结论。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
        wrap: true,
        lineHeight: 1.4,
      }),
      summaryBtn,
    ],
    { id: 'e24-summary', name: '一页纸摘要模板卡', x: 980, y: 470, width: 820, height: 386 },
  );

  // 弹层：一页纸成稿示例（初始隐藏，覆盖下方两栏）
  const closeBtn = pillButton({
    id: 'e24-close-btn',
    name: '收起成稿按钮',
    label: '收起成稿',
    x: 1440,
    y: 306,
    width: 200,
    height: 58,
    tone: 'outline',
    icon: 'close',
    iconPosition: 'left',
    fontSize: 20,
  });
  const overlay = group(
    [
      extCard('e24-overlay-bg', '一页纸成稿弹层底', 0, 0, 1680, 386, {
        fill: '#FFFDF3',
        stroke: CORAL,
        strokeWidth: 3,
        radius: 28,
      }),
      extText('e24-overlay-title', '成稿弹层标题', 32, 20, 800, 44, '一页纸摘要成稿（示例）', {
        fontSize: 30,
        fontWeight: 900,
        color: CORAL_DEEP,
      }),
      extText('e24-overlay-line-1', '成稿情境', 32, 78, 1600, 36, '【情境】2026E 现制茶饮市场规模约 5,250 亿元，我们回收 2,400 份有效问卷、覆盖 12 座城市。', {
        fontSize: 20,
        fontWeight: 700,
        color: GREEN,
      }),
      extText('e24-overlay-line-2', '成稿冲突', 32, 122, 1600, 36, '【冲突】行业增速回落至 7.4%，但健康化与即时零售两条线增速更快，消费场景持续分化。', {
        fontSize: 20,
        fontWeight: 700,
        color: GREEN,
      }),
      extText('e24-overlay-line-3', '成稿问题', 32, 166, 1600, 36, '【问题】品牌如何用一条产品线同时接住「健康低糖」与「效率快取」两类需求？', {
        fontSize: 20,
        fontWeight: 700,
        color: GREEN,
      }),
      extText('e24-overlay-line-4', '成稿答案', 32, 210, 1600, 36, '【答案】推出原叶轻乳茶，锚定 15~22 元主力价格带；写字楼做快取、校园做平价、居家做即时零售。', {
        fontSize: 20,
        fontWeight: 700,
        color: GREEN,
      }),
      extText('e24-overlay-line-5', '成稿行动', 32, 254, 1600, 36, '【行动】3 个月上线 2 个 SKU、进 20 家门店、即时零售覆盖 5 城；月度跟踪复购率与支付率。', {
        fontSize: 20,
        fontWeight: 700,
        color: GREEN,
      }),
      extText('e24-overlay-formula', '一页纸公式', 32, 318, 1200, 44, '一页纸公式：结论句 + 3 个数字 + 1 张图 + 1 个行动清单。', {
        fontSize: 19,
        fontWeight: 800,
        color: TEAL,
      }),
      closeBtn,
    ],
    { id: 'e24-overlay', name: '一页纸成稿弹层（初始隐藏）', x: 120, y: 470, width: 1680, height: 386, visible: false },
  );
  // 弹层整体作为输入遮罩：点击弹层空白处只做一次空等待，避免误触下层标签页
  interact(overlay, 'click', [act.wait(0)]);

  // 成稿揭晓星光（初始隐藏）
  const fx = effect({
    id: 'e24-fx',
    name: '成稿星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 44,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, scqaStepper, reportTabs, summaryCard, overlay, fx);

  // 入场节奏
  animate(scqaStepper, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(reportTabs, 'riseIn', { startMode: 'delay', delay: 360, duration: 480 });
  animate(summaryCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 480 });
  animate(scoreHotspot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 320 });

  // 节点交互：展开成稿 / 收起成稿
  interact(summaryBtn, 'click', [
    act.show('e24-overlay', 'rise'),
    act.show('e24-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(summaryBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(closeBtn, 'click', [
    act.stopAudio(),
    act.hide('e24-overlay', 'fade'),
    act.hide('e24-fx', 'none'),
  ]);

  addFooter(p, 'e24', '24 / 30 · 数据课堂 5 · 商业汇报一页纸', {
    prevPageId: 'tea-charttrap',
    nextPageId: 'tea-ch07',
    nextLabel: '下一页：落地路演',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'report')]);
  interact(p, 'keyDown', [act.goto('tea-ch07')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-charttrap')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e24-overlay', 'fade'), act.hide('e24-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '实验 5 是商业汇报的一页纸结构。顶部是 SCQA 步骤条，点任意一步会写入变量 tea_ext_report_step：S 情境（2,400 份问卷、12 城、5,250 亿元市场）、C 冲突（增速回落，健康与场景成新变量）、Q 问题（品牌如何接住健康化与即时零售）、A 答案（原叶轻乳茶 + 双价格带 + 即时零售）。左下四个标签页分别是结论先行、数据支撑、图表克制、行动收尾四条汇报原则。右下是一页纸商业摘要模板，点「展开摘要成稿」，会用弹层展示一份 150 字成稿示例，包含情境、冲突、问题、答案与行动五段，最后记住一页纸公式：结论句 + 3 个数字 + 1 张图 + 1 个行动清单。',
    goal: '掌握 SCQA 汇报结构与「结论先行、数据支撑、图表克制、行动收尾」四条原则，并能照着模板写出一页纸商业摘要。',
    points: [
      'SCQA 结构：S 情境 → C 冲突 → Q 问题 → A 答案，最后补一段行动清单。',
      '四条原则：结论先行、一个结论配一个数字、一图一观点、行动收尾。',
      '一页纸公式：结论句 + 3 个数字 + 1 张图 + 1 个行动清单。',
      '成稿示例：原叶轻乳茶锚定 15~22 元主力价格带，写字楼快取、校园平价、居家即时零售。',
    ],
    question: '如果老板只有 30 秒听你汇报，你会用哪一句话作为开头？',
    answer: '参考：用「结论句」开头，例如「建议推出原叶轻乳茶，主攻 15~22 元价格带，因为 48% 的订单集中在这个区间，且健康控与白领两类人群重合」。先说结论、再给数字、最后要资源。',
    operation: '点击顶部 SCQA 步骤条切换四步结构；切换左下四个汇报要点标签页；点击「展开摘要成稿」查看弹层成稿与星光特效，点击「收起成稿」或空白画布收起；点击模板卡「评分」热点查看汇报评分四问；按 1 进入第 7 章落地路演，按 2 回数据防坑，按 F 全屏。',
    transition: '第 6 章 5 个实验完成！最后进入第 7 章落地篇：看跨界机会、做选址模拟、做综合复盘，最后交出一页纸路演。',
  });
  return p;
}

// ================================================================
// 25 章节七 · 落地路演（扩展章节过场页）
// ================================================================
function extCh07Page(): Page {
  const p = page(
    'tea-ch07',
    '章节七 · 落地路演',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e25', [
      { x: 60, y: 120, size: 40, color: YELLOW, opacity: 0.14 },
      { x: 1820, y: 80, size: 46, color: CORAL, opacity: 0.35 },
      { x: 1840, y: 760, size: 34, color: YELLOW, opacity: 0.18 },
      { x: 80, y: 880, size: 30, color: CORAL, opacity: 0.22 },
    ]),
    shape('ellipse', {
      id: 'e25-bg-circle',
      name: '背景深绿圆',
      x: 660,
      y: 280,
      width: 760,
      height: 760,
      fill: { type: 'solid', color: '#1A5653', opacity: 0.45 },
    }),
    shape('ellipse', {
      id: 'e25-bg-ring',
      name: '背景圆环',
      x: 880,
      y: 650,
      width: 300,
      height: 300,
      fill: { type: 'none', color: GREEN, color2: GREEN, angle: 0, opacity: 1 },
      stroke: { color: YELLOW, width: 12, opacity: 0.18 },
    }),
  );

  const kicker = extText('e25-kicker', '章节眉标', 130, 148, 700, 40, 'CHAPTER 07 · 落地篇', {
    fontSize: 25,
    fontWeight: 800,
    color: YELLOW,
    letterSpacing: 4,
  });
  const bigNum = extText('e25-bignum', '章节大数字 07', 118, 194, 480, 232, '07', {
    fontSize: 200,
    fontWeight: 900,
    color: CORAL,
    lineHeight: 1.05,
  });
  const title = extText('e25-title', '章节标题', 130, 438, 980, 108, '落地篇：把趋势写成方案', {
    fontSize: 80,
    fontWeight: 900,
    color: CREAM,
    lineHeight: 1.15,
  });
  const subtitle = extText(
    'e25-subtitle',
    '章节副标题',
    132,
    556,
    900,
    52,
    '4 个落地任务：跨行业地图、选址模拟、综合复盘、一页纸路演',
    { fontSize: 25, fontWeight: 600, color: '#CFE3D8', wrap: true, lineHeight: 1.45 },
  );
  const note = extText('e25-note', '章节提示', 132, 648, 900, 34, '通关提示：把前面 12 个玩法的方法都带进路演——先讲结论，再给数据，最后讲行动。', {
    fontSize: 20,
    fontWeight: 600,
    color: MUTED_DARK,
  });

  const ch07Tasks = [
    { icon: 'globe', title: '任务 1 · 跨界地图', desc: '6 张行业卡 + 6 个热点，看茶饮怎么进各行各业' },
    { icon: 'target', title: '任务 2 · 选址模拟器', desc: '三个点位 + 日均出杯滑块，生成选址建议' },
    { icon: 'book', title: '任务 3 · 结业复盘', desc: '四张复盘卡 + 综合选择题，查漏补缺' },
    { icon: 'rocket', title: '任务 4 · 一页纸路演', desc: '5 格商业画布 + 60 秒演练计时，彩带通关' },
  ];
  const taskRows: SceneNode[] = ch07Tasks.flatMap((task, index) => {
    const top = 90 + index * 72;
    return [
      shape('roundRect', {
        id: `e25-task-${index + 1}-bg`,
        name: `落地任务 ${index + 1} 底`,
        x: 28,
        y: top,
        width: 624,
        height: 64,
        radius: 16,
        fill: { type: 'solid', color: '#FFF6DC', opacity: 1 },
        stroke: { color: '#E8D9A6', width: 1.5, opacity: 1 },
      }),
      icon({
        id: `e25-task-${index + 1}-icon`,
        name: `落地任务 ${index + 1} 图标`,
        x: 46,
        y: top + 15,
        width: 34,
        height: 34,
        icon: task.icon,
        color: GREEN,
        strokeWidth: 2.2,
      }),
      extText(`e25-task-${index + 1}-title`, `落地任务 ${index + 1} 名称`, 94, top + 5, 540, 28, task.title, {
        fontSize: 19,
        fontWeight: 800,
        color: GREEN,
      }),
      extText(`e25-task-${index + 1}-desc`, `落地任务 ${index + 1} 说明`, 94, top + 33, 540, 24, task.desc, {
        fontSize: 15,
        fontWeight: 600,
        color: '#55614D',
      }),
    ];
  });
  const taskPanel = group(
    [
      extCard('e25-panel-bg', '落地任务面板底', 0, 0, 680, 640, { radius: 32 }),
      extText('e25-panel-title', '落地任务标题', 30, 22, 460, 44, '本章 4 个落地任务', {
        fontSize: 30,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e25-panel-chip', '章节号贴纸', 536, 22, 116, 38, '第 7 章', GREEN, YELLOW, { fontSize: 18 }),
      ...taskRows,
      extText('e25-panel-quote', '章节金句', 30, 430, 624, 44, '投资人记住的，不是你的数据，而是你的方案。', {
        fontSize: 23,
        fontWeight: 800,
        color: TEAL,
      }),
      extText('e25-panel-hint', '面板底部提示', 30, 596, 624, 28, '点「开始第 7 章」或按 1 键进入任务 1：跨界地图。', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
      }),
    ],
    { id: 'e25-tasks', name: '第 7 章任务清单', x: 1120, y: 196, width: 680, height: 640 },
  );

  const ruleHotspot = hotspot({
    id: 'e25-hs-rule',
    name: '路演建议热点',
    x: 1774,
    y: 856,
    width: 52,
    height: 52,
    label: '路演建议',
    tip: '路演建议：先用跨界地图找一个细分场景，再用选址模拟算一遍账，最后用一页纸路演模板把「问题—机会—方案—数据—行动」讲完。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 360,
  });

  const startBtn = pillButton({
    id: 'e25-start',
    name: '开始第 7 章按钮',
    label: '开始第 7 章',
    x: 132,
    y: 704,
    width: 360,
    height: 76,
    tone: 'yellow',
    icon: 'play',
    iconPosition: 'left',
    fontSize: 30,
  });
  interact(startBtn, 'click', [act.audio('tea-asset-chime', false), act.goto('tea-crossindustry')]);

  const star = shape('star', {
    id: 'e25-star',
    name: '漂浮星标',
    x: 980,
    y: 214,
    width: 74,
    height: 74,
    sides: 5,
    innerRadius: 0.45,
    rotation: 10,
    fill: { type: 'solid', color: YELLOW, opacity: 1 },
    stroke: { color: CORAL, width: 5, opacity: 1 },
  });

  add(p, kicker, bigNum, title, subtitle, note, taskPanel, ruleHotspot, startBtn, star);

  // 入场节奏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 280 });
  animate(bigNum, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(title, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(subtitle, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });
  animate(note, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(taskPanel, 'riseIn', { startMode: 'delay', delay: 320, duration: 500 });
  animate(ruleHotspot, 'zoomIn', { startMode: 'withPrev', delay: 280, duration: 360 });
  animate(startBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 420 });
  animate(star, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1700 });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'ch07')]);
  interact(p, 'keyDown', [act.goto('tea-crossindustry')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '进入第 7 章「落地篇」。这一章有 4 个落地任务：任务 1 跨界地图，6 张行业卡 + 6 个热点，看同一杯茶如何进入校园、写字楼、文旅、影院、便利店与健身房；任务 2 选址模拟器，在校园、写字楼、商圈三个点位里选一个，拖动日均出杯滑块生成选址建议；任务 3 结业复盘，四张复盘卡加一道综合选择题，查漏补缺；任务 4 一页纸路演，用五格商业画布和 60 秒计时完成结业路演。点击「开始第 7 章」或按 1 键进入跨界地图。',
    goal: '说明第 7 章从「会分析」走向「能落地」：跨行业迁移、选址算账、复盘检验与一页纸路演，形成完整的商业汇报闭环。',
    points: [
      '跨界地图：同一杯茶可以进入校园、写字楼、文旅、影院、便利店与健身房六类场景。',
      '选址模拟：不同点位的租金、客单价与客流量不同，要用算式与分支判断。',
      '结业复盘：四张复盘卡串起方法、市场、人群与渠道四条主线。',
      '一页纸路演：问题、机会、方案、数据、行动五格讲完一个商业故事。',
    ],
    question: '如果让你选一个最想切入的行业场景，你会选哪个？为什么？',
    answer: '答案开放。评价标准：是否能说清该场景的时段、价格带与人群需求，以及你的产品是否匹配。例如写字楼适合 18~25 元轻乳茶，校园适合 10~15 元鲜果茶。',
    operation: '点击右侧面板右下角「路演建议」热点查看说明；点击「开始第 7 章」按钮或按 1 键进入跨界地图；按 F 全屏。',
    transition: '先打开跨界地图：六张行业卡，六个场景热点，看看同一杯茶还能出现在哪些地方。',
  });
  return p;
}

// ================================================================
// 26 跨界地图：茶饮 × 各行各业（6 行业卡 + 6 个热点解读）
// ================================================================
function extCrossIndustryPage(): Page {
  const p = page(
    'tea-crossindustry',
    '跨界地图：茶饮 × 各行各业',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'slideLeft', duration: 520, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e26', [
      { x: 60, y: 300, size: 32, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 220, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 800, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e26', 'LEVEL 13 · 跨界地图', '跨界地图：茶饮怎么进入各行各业', {
    intro: '六张行业卡，六个场景热点：点卡片上的热点，看茶饮如何匹配不同行业的时段、价格带与人群需求。',
    introWidth: 1440,
    sticker: { text: '6 个行业 × 6 个热点', x: 1460, y: 84, width: 350, bg: TEAL, color: CREAM, rotation: -1.2 },
  });

  const industries = [
    {
      icon: 'graduationCap',
      title: '校园',
      chip: '10~15 元 · 平价高频',
      desc: '开学季联名 + 社团赞助 + 课间快取，考试周推提神茶咖，靠学生社群做口碑传播。',
      color: YELLOW,
      tip: '校园：开学季联名、社团赞助与课间快取；10~15 元平价高频，考试周推提神茶咖，靠学生社群做口碑传播。',
    },
    {
      icon: 'briefcase',
      title: '写字楼',
      chip: '18~25 元 · 高频高客单',
      desc: '上午 10 点与下午 3 点双高峰，企业团购与拼单免配送费，主打轻乳茶与茶咖。',
      color: TEAL,
      tip: '写字楼：上午 10 点与下午 3 点双高峰，企业团购与拼单免配送费；18~25 元，主打提神与品质稳定。',
    },
    {
      icon: 'flag',
      title: '文旅景区',
      chip: '22~32 元 · 体验溢价',
      desc: '城市限定杯 + 打卡盖章 + 联名文创，卖的是「到此一游」的体验与纪念感。',
      color: CORAL,
      tip: '文旅景区：城市限定杯、打卡盖章与联名文创；22~32 元，卖的是「到此一游」的体验溢价与纪念感。',
    },
    {
      icon: 'video',
      title: '影院',
      chip: '15~22 元 · 档期套餐',
      desc: '观影套餐「茶 + 爆米花」、小杯低糖，借暑期档与春节档做双人套餐。',
      color: GREEN,
      tip: '影院：观影套餐「茶 + 爆米花」、小杯低糖；15~22 元，借暑期档与春节档做双人套餐。',
    },
    {
      icon: 'grid',
      title: '便利店与加油站',
      chip: '8~14 元 · 点位密度',
      desc: '现泡机与预包装茶饮、即取即走，用点位密度换复购频次与即时需求。',
      color: TEAL,
      tip: '便利店与加油站：现泡机与预包装茶饮、即取即走；8~14 元，用点位密度换复购频次与即时需求。',
    },
    {
      icon: 'heart',
      title: '健身房与瑜伽馆',
      chip: '15~25 元 · 功能补给',
      desc: '运动后零糖电解质茶、低卡鲜果茶，主打配料干净与功能补给。',
      color: CORAL,
      tip: '健身房与瑜伽馆：运动后零糖电解质茶、低卡鲜果茶；15~25 元，主打配料干净与功能补给。',
    },
  ];

  const industryCards: GroupNode[] = industries.map((item, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const iconColor = item.color === YELLOW ? GREEN : CREAM;
    return group(
      [
        extCard(`e26-card-${index + 1}-bg`, `${item.title}行业卡底`, 0, 0, 540, 320, { stroke: GREEN, strokeWidth: 2.5 }),
        shape('ellipse', {
          id: `e26-card-${index + 1}-icon-bg`,
          name: `${item.title}图标底`,
          x: 28,
          y: 24,
          width: 76,
          height: 76,
          fill: { type: 'solid', color: item.color, opacity: 1 },
        }),
        icon({
          id: `e26-card-${index + 1}-icon`,
          name: `${item.title}图标`,
          x: 45,
          y: 41,
          width: 42,
          height: 42,
          icon: item.icon,
          color: iconColor,
          strokeWidth: 2.2,
        }),
        extText(`e26-card-${index + 1}-title`, `${item.title}标题`, 124, 26, 380, 44, item.title, {
          fontSize: 29,
          fontWeight: 900,
          color: GREEN,
        }),
        extChip(`e26-card-${index + 1}-chip`, `${item.title}价格带标签`, 124, 74, 250, 32, item.chip, YELLOW_PALE, GREEN, { fontSize: 15 }),
        extText(`e26-card-${index + 1}-desc`, `${item.title}场景说明`, 28, 124, 484, 86, item.desc, {
          fontSize: 18,
          fontWeight: 600,
          color: '#3C4E45',
          wrap: true,
          lineHeight: 1.5,
        }),
        hotspot({
          id: `e26-hs-${index + 1}`,
          name: `${item.title}打法热点`,
          x: 432,
          y: 232,
          width: 60,
          height: 60,
          label: '看打法',
          tip: item.tip,
          color: CORAL,
          labelColor: GREEN,
          labelPosition: 'left',
          pulse: true,
          tipWidth: 320,
        }),
        extText(`e26-card-${index + 1}-note`, `${item.title}补充`, 28, 248, 340, 44, '点右下热点看具体打法', {
          fontSize: 15,
          fontWeight: 600,
          color: MUTED_LIGHT,
        }),
      ],
      {
        id: `e26-card-${index + 1}`,
        name: `${item.title}行业卡`,
        x: 120 + col * 570,
        y: 212 + row * 340,
        width: 540,
        height: 320,
      },
    );
  });

  const summary = extText('e26-summary', '跨界本质总结', 120, 886, 1680, 34, '跨界本质：用同一杯茶，匹配不同场景的时段、价格带与人群需求。', {
    fontSize: 18,
    fontWeight: 700,
    color: MUTED_LIGHT,
    align: 'center',
  });

  add(p, ...industryCards, summary);

  // 入场节奏
  industryCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 300 + index * 50, duration: 460 });
  });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 700, duration: 360 });

  addFooter(p, 'e26', '26 / 30 · 落地任务 1 · 跨界地图', {
    prevPageId: 'tea-ch07',
    nextPageId: 'tea-location',
    nextLabel: '下一页：选址模拟器',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'crossindustry')]);
  interact(p, 'keyDown', [act.goto('tea-location')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-ch07')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script:
      '任务 1 是跨界地图：茶饮 × 各行各业。六张卡片对应六类行业场景。校园：10~15 元平价高频，靠开学季联名与社团赞助；写字楼：18~25 元高频高客单，上午 10 点是高峰，做企业团购与拼单免配送；文旅景区：22~32 元做体验溢价，城市限定杯与打卡盖章；影院：15~22 元借档期做双人套餐；便利店与加油站：8~14 元靠点位密度换复购；健身房与瑜伽馆：15~25 元打健康功能补给。请点每张卡右下角的「看打法」热点查看具体做法，再想一想：为什么同一杯茶进了不同行业，价格带和产品配置都要变？',
    goal: '建立跨行业迁移的思维：同一套茶饮供应链可以进入六类场景，但必须按场景的时段、价格带与人群需求重新配置产品与渠道。',
    points: [
      '六类行业：校园、写字楼、文旅景区、影院、便利店与加油站、健身房与瑜伽馆。',
      '价格带分布：8~14 元（便利店）、10~15 元（校园）、15~22 元（影院）、15~25 元（健身）、18~25 元（写字楼）、22~32 元（文旅）。',
      '跨界方法：先找场景的「时段与频次」，再定价格带与产品组合，最后设计渠道触点。',
      '共同底层：都需要一杯好喝、健康、出品稳定的茶，以及能算得过账的单店模型。',
    ],
    question: '同样一杯 18 元的轻乳茶，为什么在写字楼卖得动，到了校园却可能卖不动？',
    answer: '校园人群价格敏感度更高，支付意愿集中在 10~15 元；写字楼白领更看重新鲜、提神与效率，愿意为品质和时间付溢价。价格带是人群与场景共同决定的。',
    operation: '依次点击六张行业卡右下角的「看打法」热点查看该行业的时段、价格带与产品打法；按 1 进入选址模拟器，按 2 回第 7 章章节页，按 F 全屏。',
    transition: '看完六类场景，选一个最想做的：下一站是选址模拟器，算一算校园、写字楼还是商圈更合适。',
  });
  return p;
}

// ================================================================
// 27 选址模拟器：三选一（点位按钮 + 滑块测算 + 分支建议）
// ================================================================
function extLocationPage(): Page {
  const p = page(
    'tea-location',
    '选址模拟器：三选一',
    { type: 'gradient', color: '#FFF6E0', color2: '#FFE9C4', angle: 140 },
    { type: 'wipe', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e27', [
      { x: 60, y: 280, size: 30, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 140, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 760, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e27', 'LEVEL 14 · 选址模拟', '选址模拟器：校园、写字楼还是商圈？', {
    intro: '三类店型各有账本：点选点位，拖动日均出杯滑块，看月营业额与毛利，再点「生成选址建议」。',
    introWidth: 1440,
    sticker: { text: '三选一 + 滑块测算', x: 1470, y: 84, width: 340, bg: GREEN, color: YELLOW, rotation: -1.2 },
  });

  const sites = [
    {
      key: 'A',
      title: 'A · 校园店',
      icon: 'graduationCap',
      iconColor: GREEN,
      color: YELLOW,
      chip: '客单价 12 元 · 租金 1.8 万/月',
      desc: '课间与晚间双高峰，学生社群传播强；租金低，靠高频走量。',
      price: 12,
      tone: 'green' as NavTone,
    },
    {
      key: 'B',
      title: 'B · 写字楼店',
      icon: 'briefcase',
      iconColor: CREAM,
      color: TEAL,
      chip: '客单价 22 元 · 租金 4.5 万/月',
      desc: '工作日午间高峰，白领复购稳定；租金高，但客单价与品质溢价更高。',
      price: 22,
      tone: 'coral' as NavTone,
    },
    {
      key: 'C',
      title: 'C · 商圈店',
      icon: 'flag',
      iconColor: GREEN,
      color: CORAL,
      chip: '客单价 26 元 · 租金 7.0 万/月',
      desc: '周末与节假日客流爆棚，适合联名与体验；租金最高，波峰波谷明显。',
      price: 26,
      tone: 'yellow' as NavTone,
    },
  ];

  const siteCards: GroupNode[] = sites.map((site, index) => {
    const pickBtn = pillButton({
      id: `e27-pick-${site.key}`,
      name: `选择${site.title}按钮`,
      label: '选这个点位',
      x: 28,
      y: 208,
      width: 240,
      height: 56,
      tone: site.tone,
      icon: 'check',
      iconPosition: 'left',
      fontSize: 20,
    });
    interact(pickBtn, 'click', [
      act.setVar('tea_ext_site', site.key),
      act.setVar('tea_ext_site_price', String(site.price)),
      act.setVar('tea_ext_site_advice', `已选 ${site.title}，拖动滑块后点击「生成选址建议」`),
      act.hide('e27-badge-a', 'fade'),
      act.hide('e27-badge-b', 'fade'),
      act.hide('e27-badge-c', 'fade'),
      act.hide('e27-fx', 'none'),
      act.audio('tea-asset-chime', false),
    ]);
    return group(
      [
        extCard(`e27-card-${site.key}-bg`, `${site.title}卡片底`, 0, 0, 540, 290, { stroke: GREEN, strokeWidth: 2.5 }),
        shape('ellipse', {
          id: `e27-card-${site.key}-icon-bg`,
          name: `${site.title}图标底`,
          x: 28,
          y: 24,
          width: 72,
          height: 72,
          fill: { type: 'solid', color: site.color, opacity: 1 },
        }),
        icon({
          id: `e27-card-${site.key}-icon`,
          name: `${site.title}图标`,
          x: 44,
          y: 40,
          width: 40,
          height: 40,
          icon: site.icon,
          color: site.iconColor,
          strokeWidth: 2.2,
        }),
        extText(`e27-card-${site.key}-title`, `${site.title}名称`, 118, 26, 380, 44, site.title, {
          fontSize: 29,
          fontWeight: 900,
          color: GREEN,
        }),
        extChip(`e27-card-${site.key}-chip`, `${site.title}价格标签`, 118, 74, 300, 30, site.chip, YELLOW_PALE, GREEN, { fontSize: 14 }),
        extText(`e27-card-${site.key}-desc`, `${site.title}说明`, 28, 116, 484, 76, site.desc, {
          fontSize: 17,
          fontWeight: 600,
          color: '#3C4E45',
          wrap: true,
          lineHeight: 1.45,
        }),
        pickBtn,
        extText(`e27-card-${site.key}-note`, `${site.title}提示`, 288, 224, 224, 28, '点按钮把点位写入变量', {
          fontSize: 14,
          fontWeight: 600,
          color: MUTED_LIGHT,
        }),
      ],
      { id: `e27-card-${site.key}`, name: `${site.title}点位卡`, x: 120 + index * 570, y: 212, width: 540, height: 290 },
    );
  });

  // 底部：选址算账台
  const cupsSlider = slider({
    id: 'e27-slider-cups',
    name: '日均出杯预估滑块',
    x: 26,
    y: 78,
    width: 760,
    height: 96,
    label: '日均出杯预估',
    min: 100,
    max: 500,
    step: 20,
    value: 260,
    unit: '杯',
    decimals: 0,
    showValue: true,
    variableName: 'tea_ext_cups',
    syncFromVariable: true,
    trackColor: '#EDE4C7',
    fillColor: TEAL,
    thumbColor: CORAL,
    textColor: GREEN,
    fontSize: 20,
  });
  const revenueText = extText(
    'e27-revenue',
    '预估月营业额动态文本',
    26,
    190,
    760,
    40,
    '预估月营业额：{{tea_ext_cups * tea_ext_site_price * 30}} 元',
    { fontSize: 24, fontWeight: 900, color: GREEN },
  );
  const grossText = extText(
    'e27-gross',
    '预估月毛利动态文本',
    26,
    232,
    760,
    38,
    '预估月毛利（按 55% 毛利率）：{{round(tea_ext_cups * tea_ext_site_price * 30 * 0.55)}} 元',
    { fontSize: 20, fontWeight: 800, color: TEAL },
  );
  const calcNote = extText('e27-calc-note', '选址口径说明', 26, 278, 760, 30, '口径：月营业额 = 日均出杯 × 客单价 × 30 天；月毛利按 55% 毛利率估算（示例数据）。', {
    fontSize: 14,
    fontWeight: 600,
    color: MUTED_LIGHT,
  });

  const genBtn = pillButton({
    id: 'e27-gen',
    name: '生成选址建议按钮',
    label: '生成选址建议',
    x: 840,
    y: 78,
    width: 300,
    height: 62,
    tone: 'green',
    icon: 'sparkles',
    iconPosition: 'left',
    fontSize: 22,
  });
  const resetBtn = pillButton({
    id: 'e27-reset',
    name: '选址页重置按钮',
    label: '重置本页',
    x: 1160,
    y: 78,
    width: 220,
    height: 62,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 21,
  });
  const adviceText = extText('e27-advice', '选址建议动态文本', 840, 160, 800, 44, '选址建议：{{tea_ext_site_advice}}', {
    fontSize: 23,
    fontWeight: 900,
    color: CORAL_DEEP,
    wrap: true,
  });

  const badgeSpecs = [
    { id: 'e27-badge-a', text: '校园店 · 平价高频', bg: YELLOW, color: GREEN },
    { id: 'e27-badge-b', text: '写字楼店 · 品质快取', bg: TEAL, color: CREAM },
    { id: 'e27-badge-c', text: '商圈店 · 体验溢价', bg: CORAL, color: GREEN },
  ];
  const siteBadges = badgeSpecs.map((spec, index) => {
    const badgeNode = extChip(spec.id, `选址建议徽章 · ${spec.text}（初始隐藏）`, 840 + index * 264, 218, 250, 42, spec.text, spec.bg, spec.color, {
      fontSize: 16,
    });
    badgeNode.visible = false;
    return badgeNode;
  });

  const calcHotspot = hotspot({
    id: 'e27-hs-rule',
    name: '回本口径热点',
    x: 1600,
    y: 14,
    width: 48,
    height: 48,
    label: '回本口径',
    tip: '回本口径：月毛利 = 日均出杯 × 客单价 × 30 天 × 55% 毛利率；回本周期 ≈ 初始投入 ÷ 月毛利。此处数据仅作教学示例。',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  const calcPanel = group(
    [
      extCard('e27-panel-bg', '选址算账台底', 0, 0, 1680, 340, { stroke: GREEN, strokeWidth: 3 }),
      extText('e27-panel-title', '算账台标题', 28, 14, 220, 40, '选址算账台', { fontSize: 26, fontWeight: 900, color: GREEN }),
      extText('e27-site-readout', '当前点位动态文本', 300, 18, 620, 36, '当前点位：{{tea_ext_site}} · 客单价 {{tea_ext_site_price}} 元', {
        fontSize: 20,
        fontWeight: 800,
        color: CORAL_DEEP,
      }),
      calcHotspot,
      cupsSlider,
      revenueText,
      grossText,
      calcNote,
      genBtn,
      resetBtn,
      adviceText,
      ...siteBadges,
    ],
    { id: 'e27-panel', name: '选址算账台', x: 120, y: 530, width: 1680, height: 340 },
  );

  // 建议星光特效（初始隐藏）
  const fx = effect({
    id: 'e27-fx',
    name: '选址建议星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, ...siteCards, calcPanel, fx);

  // 入场节奏
  siteCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 300 + index * 50, duration: 460 });
  });
  animate(calcPanel, 'riseIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(calcHotspot, 'zoomIn', { startMode: 'withPrev', delay: 240, duration: 320 });

  // 节点交互：生成选址建议（嵌套条件分支 + 动态文本 + 徽章 + 星光）
  interact(genBtn, 'click', [
    act.wait(80),
    act.branch(
      when('tea_ext_site', 'eq', 'A'),
      [
        act.setVar('tea_ext_site_advice', '校园店：租金低、课间双高峰，适合 10~14 元平价高频'),
        act.hide('e27-badge-b', 'fade'),
        act.hide('e27-badge-c', 'fade'),
        act.show('e27-badge-a', 'pop'),
        act.show('e27-fx', 'none'),
        act.audio('tea-asset-success', false),
      ],
      [
        act.branch(
          when('tea_ext_site', 'eq', 'B'),
          [
            act.setVar('tea_ext_site_advice', '写字楼店：午间高峰、白领复购稳，适合 18~25 元品质快取'),
            act.hide('e27-badge-a', 'fade'),
            act.hide('e27-badge-c', 'fade'),
            act.show('e27-badge-b', 'pop'),
            act.show('e27-fx', 'none'),
            act.audio('tea-asset-success', false),
          ],
          [
            act.branch(
              when('tea_ext_site', 'eq', 'C'),
              [
                act.setVar('tea_ext_site_advice', '商圈店：周末客流爆、体验溢价高，适合 22~32 元联名店'),
                act.hide('e27-badge-a', 'fade'),
                act.hide('e27-badge-b', 'fade'),
                act.show('e27-badge-c', 'pop'),
                act.show('e27-fx', 'none'),
                act.audio('tea-asset-success', false),
              ],
              [
                act.setVar('tea_ext_site_advice', '先点上方任选一个点位，再拖动滑块'),
                act.hide('e27-badge-a', 'fade'),
                act.hide('e27-badge-b', 'fade'),
                act.hide('e27-badge-c', 'fade'),
                act.audio('tea-asset-chime', false),
              ],
            ),
          ],
        ),
      ],
    ),
  ]);
  interact(genBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('tea_ext_site', '未选择'),
    act.setVar('tea_ext_site_price', '12'),
    act.setVar('tea_ext_cups', '260'),
    act.setVar('tea_ext_site_advice', '待生成：先选择点位，再拖动滑块'),
    act.hide('e27-badge-a', 'fade'),
    act.hide('e27-badge-b', 'fade'),
    act.hide('e27-badge-c', 'fade'),
    act.hide('e27-fx', 'none'),
    act.resetPage(),
  ]);

  addFooter(p, 'e27', '27 / 30 · 落地任务 2 · 选址模拟器', {
    prevPageId: 'tea-crossindustry',
    nextPageId: 'tea-review',
    nextLabel: '下一页：结业复盘',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'location')]);
  interact(p, 'keyDown', [act.goto('tea-review')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-crossindustry')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [
    act.hide('e27-badge-a', 'fade'),
    act.hide('e27-badge-b', 'fade'),
    act.hide('e27-badge-c', 'fade'),
    act.hide('e27-fx', 'none'),
  ]);

  richNotes(p, {
    minutes: 2,
    script:
      '任务 2 是选址模拟器。上面三个点位：A 校园店，客单价 12 元、租金 1.8 万/月，课间与晚间双高峰，适合高频走量；B 写字楼店，客单价 22 元、租金 4.5 万/月，工作日午间高峰，白领复购稳定；C 商圈店，客单价 26 元、租金 7.0 万/月，周末与节假日客流爆棚，适合联名与体验。点「选这个点位」，变量 tea_ext_site 与客单价会同步更新，下方「当前点位」动态文本实时显示。再拖动「日均出杯预估」滑块（默认 260 杯），月营业额 = 日均出杯 × 客单价 × 30 天，月毛利按 55% 估算，两行数字实时联动。最后点「生成选址建议」，系统按点位走条件分支给出建议。',
    goal: '用真实感的单店账本练习「点位选择 → 变量写入 → 滑块测算 → 条件分支建议」的完整决策流，理解选址是客单价、租金与客流量的平衡。',
    points: [
      '三类点位：校园店（12 元、低租金、高频）、写字楼店（22 元、午间高峰、复购稳）、商圈店（26 元、周末爆、租金最高）。',
      '公式测算：月营业额 = 日均出杯 × 客单价 × 30 天；月毛利 = 月营业额 × 55%（示例）。',
      '分支逻辑：tea_ext_site 为 A / B / C 时分别显示对应建议与徽章；未选择时提示先选点位。',
      '决策思维：租金越高，需要越高的客单价或出杯量来摊薄；不要只看单一指标。',
    ],
    question: '如果商圈店租金 7 万/月，日均出杯只有 260 杯、客单价 26 元，月毛利够付租金吗？',
    answer: '月营业额 = 260 × 26 × 30 = 202,800 元；月毛利 = 202,800 × 55% ≈ 111,540 元，可以覆盖 7 万租金，但还要扣除其他固定成本；如果把日均出杯拖到 180 杯，月毛利约 77,220 元，压力明显增大。',
    operation: '点击三张点位卡的「选这个点位」按钮，观察「当前点位」动态文本；拖动「日均出杯预估」滑块观察月营业额与月毛利；点击「生成选址建议」查看分支建议、徽章与星光特效；点击「重置本页」恢复初始状态；点击算账台右上「回本口径」热点查看口径；按 1 进入结业复盘，按 2 回跨界地图，按 F 全屏，点击空白收起徽章与特效。',
    transition: '点位选好了，进入结业复盘：用四张复盘卡回顾整份报告，再做一道综合选择题检验自己。',
  });
  return p;
}

// ================================================================
// 28 结业复盘：综合小测（复盘翻转卡 + 综合选择题 + 结业清单）
// ================================================================
function extReviewPage(): Page {
  const p = page(
    'tea-review',
    '结业复盘：综合小测',
    { type: 'gradient', color: CREAM, color2: '#FFF1C7', angle: 135 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e28', [
      { x: 60, y: 300, size: 32, color: CORAL, opacity: 0.22 },
      { x: 1840, y: 220, size: 34, color: GREEN, opacity: 0.14 },
      { x: 1826, y: 800, size: 30, color: CORAL, opacity: 0.2 },
    ]),
  );

  addHeader(p, 'e28', 'LEVEL 15 · 结业复盘', '结业复盘：四张卡片串起整份报告', {
    intro: '先点四张复盘卡回忆每章主线，再完成右侧综合选择题，最后点「查看结业清单」对照四句结论。',
    introWidth: 1440,
    sticker: { text: '复盘 + 综合小测', x: 1470, y: 84, width: 340, bg: CORAL, color: GREEN, rotation: 1.2 },
  });

  const reviewFlipSpecs = [
    {
      id: 'e28-flip-1',
      x: 120,
      y: 212,
      name: '调研方法复盘卡',
      frontTitle: '复盘① 调研方法',
      frontBody: '2,400 份问卷、12 城、4 周：样本从哪来？',
      backTitle: '方法要点',
      backBody: '线上问卷 + 分层配额 + 逻辑校验 + 交叉分析；样本偏线上年轻，结论不外推。',
      frontAccent: TEAL,
      backBg: GREEN,
      backColor: CREAM,
      backAccent: YELLOW,
    },
    {
      id: 'e28-flip-2',
      x: 540,
      y: 212,
      name: '市场规模复盘卡',
      frontTitle: '复盘② 市场规模',
      frontBody: '2026E 的规模与增速分别是多少？',
      backTitle: '市场要点',
      backBody: '2026E 现制茶饮 5,250 亿元、同比 7.4%；规模仍增长，增速回落，进入平稳增长。',
      frontAccent: CORAL,
      backBg: CORAL,
      backColor: GREEN,
      backAccent: GREEN,
    },
    {
      id: 'e28-flip-3',
      x: 120,
      y: 480,
      name: '人群价格带复盘卡',
      frontTitle: '复盘③ 人群与价格带',
      frontBody: '谁在买？他们愿意花多少钱？',
      backTitle: '人群要点',
      backBody: '白领 34% 最大，15~22 元订单占 48%；健康控与宝妈重少糖，学生党重性价比。',
      frontAccent: TEAL,
      backBg: TEAL,
      backColor: CREAM,
      backAccent: YELLOW,
    },
    {
      id: 'e28-flip-4',
      x: 540,
      y: 480,
      name: '渠道趋势复盘卡',
      frontTitle: '复盘④ 渠道与趋势',
      frontBody: '增量从哪里来？未来往哪走？',
      backTitle: '渠道要点',
      backBody: '即时零售 +21.5% 增速最快；健康化、联名社交、下沉市场、即时零售四大趋势。',
      frontAccent: GREEN,
      backBg: YELLOW,
      backColor: GREEN,
      backAccent: CORAL,
    },
  ];
  const reviewFlips = reviewFlipSpecs.map((spec) =>
    flip({
      id: spec.id,
      name: spec.name,
      x: spec.x,
      y: spec.y,
      width: 400,
      height: 250,
      radius: 24,
      titleSize: 24,
      bodySize: 17,
      hint: '点击翻看要点',
      shadow: SHADOW_SOFT,
      front: {
        title: spec.frontTitle,
        body: spec.frontBody,
        background: PAPER,
        color: GREEN,
        accent: spec.frontAccent,
      },
      back: {
        title: spec.backTitle,
        body: spec.backBody,
        background: spec.backBg,
        color: spec.backColor,
        accent: spec.backAccent,
      },
    }),
  );

  // 左下：结业清单（初始隐藏）
  const summaryList = group(
    [
      extCard('e28-list-bg', '结业清单底', 0, 0, 820, 136, {
        fill: '#FFF1BF',
        stroke: '#E4C560',
        strokeWidth: 2,
        radius: 24,
      }),
      extText('e28-list-title', '结业清单标题', 20, 10, 500, 30, '结业清单 · 四句结论', { fontSize: 20, fontWeight: 900, color: GREEN }),
      extText('e28-list-1', '结业清单第一条', 20, 44, 780, 26, '① 样本 2,400 份、12 城 4 周，结论受线上样本限制', {
        fontSize: 16,
        fontWeight: 600,
        color: '#4E5636',
      }),
      extText('e28-list-2', '结业清单第二条', 20, 72, 780, 26, '② 2026E 现制茶饮 5,250 亿元、同比 7.4%', {
        fontSize: 16,
        fontWeight: 600,
        color: '#4E5636',
      }),
      extText('e28-list-3', '结业清单第三条', 20, 100, 780, 26, '③ 白领 34% 最大；15~22 元订单占 48%；即时零售 +21.5%', {
        fontSize: 16,
        fontWeight: 600,
        color: '#4E5636',
      }),
    ],
    { id: 'e28-list', name: '结业清单（初始隐藏）', x: 120, y: 752, width: 820, height: 136, visible: false },
  );

  // 右侧：综合选择题（计分题）
  const reviewQuiz = quiz({
    id: 'e28-quiz',
    name: '结业综合选择题',
    x: 980,
    y: 212,
    width: 820,
    height: 590,
    prefix: '综合复盘 · 选择',
    question: '综合判断：下面哪一条结论最能被本报告的数据支持？',
    options: [
      { id: 'e28-opt-a', text: '2026 年新茶饮行业将停止增长，规模开始萎缩', correct: false },
      { id: 'e28-opt-b', text: '健康化与即时零售是同时成立的增量方向，但结论受线上样本限制', correct: true },
      { id: 'e28-opt-c', text: '学生党是占比最高的人群，达到 34%', correct: false },
      { id: 'e28-opt-d', text: '10~15 元价格带已经消失，所有品牌都在涨价', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    variableName: 'tea_ext_review_quiz',
    explanation: 'A 与 5,250 亿元仍在增长矛盾；C 最大人群是白领 34%；D 与 10~15 元校园高频矛盾；B 同时符合健康化趋势、即时零售 +21.5% 增速与样本偏线上的边界提示。',
    correctText: '答对了！结论要同时看数据与边界。',
    wrongText: '再核对每个选项里的数字：5,250 亿元、34%、10~15 元…',
    style: {
      questionColor: GREEN,
      textColor: INK,
      cardBg: PAPER,
      cardBorder: BORDER,
      optionBg: '#FFF8E7',
      optionHoverBg: YELLOW_LIGHT,
      accent: CORAL,
      correctColor: '#1F9D6B',
      wrongColor: '#D94F3A',
      fontSize: 18,
      questionSize: 23,
      radius: 22,
    },
    shadow: SHADOW_CARD,
  });

  const listBtn = pillButton({
    id: 'e28-list-btn',
    name: '查看结业清单按钮',
    label: '查看结业清单',
    x: 980,
    y: 818,
    width: 270,
    height: 58,
    tone: 'coral',
    icon: 'check',
    iconPosition: 'left',
    fontSize: 21,
  });
  const resetBtn = pillButton({
    id: 'e28-reset',
    name: '复盘页重置按钮',
    label: '重置本页',
    x: 1270,
    y: 818,
    width: 210,
    height: 58,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 20,
  });

  // 星光特效（初始隐藏）
  const fx = effect({
    id: 'e28-fx',
    name: '结业清单星光特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'sparkles',
    colors: [YELLOW, CORAL, '#5FD3C4', CREAM],
    count: 40,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, ...reviewFlips, summaryList, reviewQuiz, listBtn, resetBtn, fx);

  // 入场节奏
  reviewFlips.forEach((card, index) => {
    animate(card, 'dropIn', { startMode: 'delay', delay: 300 + index * 50, duration: 420 });
  });
  animate(reviewQuiz, 'riseIn', { startMode: 'delay', delay: 380, duration: 500 });
  animate(listBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });

  // 节点交互：查看结业清单 / 重置
  interact(listBtn, 'click', [
    act.show('e28-list', 'rise'),
    act.show('e28-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(listBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.setVar('tea_ext_review_quiz', ''),
    act.hide('e28-list', 'fade'),
    act.hide('e28-fx', 'none'),
    act.resetPage(),
  ]);

  addFooter(p, 'e28', '28 / 30 · 落地任务 3 · 结业复盘', {
    prevPageId: 'tea-location',
    nextPageId: 'tea-pitch',
    nextLabel: '下一页：一页纸路演',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'review')]);
  interact(p, 'keyDown', [act.goto('tea-pitch')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-location')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e28-list', 'fade'), act.hide('e28-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '任务 3 是结业复盘。左边四张复盘卡对应整份报告的四条主线：① 调研方法：2,400 份问卷、12 城、4 周，线上问卷 + 分层配额 + 逻辑校验 + 交叉分析，样本偏线上年轻；② 市场规模：2026E 5,250 亿元、同比 7.4%，规模仍增长但增速回落；③ 人群与价格带：白领 34% 最大，15~22 元订单占 48%，健康控与宝妈重少糖；④ 渠道与趋势：即时零售 +21.5% 增速最快，四大趋势是健康化、联名社交、下沉市场与即时零售。依次点开四张卡回顾后，做右侧综合选择题，正确答案是 B：健康化与即时零售是同时成立的增量方向，但结论受线上样本限制。最后点「查看结业清单」把四句结论收进口袋。',
    goal: '用复盘卡串起方法、市场、人群与渠道四条主线，再用一道综合选择题检验「结论 + 边界」的完整表达，为结业路演做最后准备。',
    points: [
      '四条主线：调研方法（2,400 份 / 12 城）、市场规模（5,250 亿 / 7.4%）、人群价格带（白领 34% / 15~22 元占 48%）、渠道趋势（即时零售 +21.5%）。',
      '综合选择题答案 B：既看趋势方向，也要说明样本边界。',
      '干扰项识别：A「停止增长」、C「学生党 34%」、D「10~15 元消失」都与报告数据矛盾。',
      '复盘方法：每章只记 1 个核心数字 + 1 句结论，汇报时就能脱口而出。',
    ],
    question: '如果要给这份报告挑一个最薄弱的地方，你会挑哪里？为什么？',
    answer: '参考：样本偏线上年轻用户，对线下中老年人群的代表性不足；另外部分数据为示例值。改进方向是补充线下拦截访问与深访，并做分人群加权。',
    operation: '依次点击四张复盘卡翻面回顾要点；在右侧综合选择题中选择答案并提交，查看解析；点击「查看结业清单」显示四句结论与星光特效；点击「重置本页」重来；按 1 进入路演模板，按 2 回选址模拟器，按 F 全屏，点击空白收起清单与星光。',
    transition: '复盘完成，最后一步：带上你的结论与数据，用一页纸路演模板做一次 60 秒结业路演。',
  });
  return p;
}

// ================================================================
// 29 路演模板：一页纸商业计划（5 格商业画布 + 路演要点 + 计时 + 彩带）
// ================================================================
function extPitchPage(): Page {
  const p = page(
    'tea-pitch',
    '路演模板：一页纸商业计划',
    { type: 'gradient', color: GREEN, color2: '#0C4A48', angle: 135 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  add(
    p,
    ...polka('e29', [
      { x: 60, y: 300, size: 30, color: YELLOW, opacity: 0.14 },
      { x: 1840, y: 460, size: 32, color: CORAL, opacity: 0.24 },
      { x: 1800, y: 900, size: 28, color: YELLOW, opacity: 0.14 },
    ]),
  );

  addHeader(p, 'e29', 'LEVEL 16 · 结业路演', '结业路演：把整份报告讲成一页纸', {
    dark: true,
    titleWidth: 1180,
    intro: '用五格商业画布把「问题—机会—方案—数据—行动」讲完，再用右侧路演要点与 60 秒计时练习，点「完成路演」撒彩带。',
    introWidth: 1440,
    accent: YELLOW,
    sticker: { text: '一页纸路演 · 彩带通关', x: 1470, y: 84, width: 340, bg: YELLOW, color: GREEN, rotation: -1.2 },
  });

  const blockSpecs = [
    {
      id: 'e29-block-1',
      x: 30,
      y: 80,
      w: 500,
      h: 160,
      num: '01',
      title: '问题',
      body: '年轻人想喝茶又怕糖，健康与好喝难兼得；72% 把「好喝」排第一，35% 在意健康低糖。',
      bg: '#FFF0E8',
      numColor: CORAL_DEEP,
      titleColor: GREEN,
      bodyColor: '#3C4E45',
    },
    {
      id: 'e29-block-2',
      x: 560,
      y: 80,
      w: 490,
      h: 160,
      num: '02',
      title: '机会',
      body: '2026E 现制茶饮 5,250 亿元；健康化原叶与即时零售 +21.5% 是双引擎。',
      bg: YELLOW_PALE,
      numColor: '#8A6D00',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
    },
    {
      id: 'e29-block-3',
      x: 30,
      y: 258,
      w: 500,
      h: 160,
      num: '03',
      title: '方案',
      body: '推出原叶轻乳茶：锚定 15~22 元主力价格带，写字楼快取、校园平价、居家即时零售三场景。',
      bg: '#E8F5F1',
      numColor: TEAL,
      titleColor: GREEN,
      bodyColor: '#3C4E45',
    },
    {
      id: 'e29-block-4',
      x: 560,
      y: 258,
      w: 490,
      h: 160,
      num: '04',
      title: '数据',
      body: '2,400 份问卷、12 城；白领 34% 最大人群；15~22 元订单占 48%。',
      bg: '#F3F1E4',
      numColor: '#8A6D00',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
    },
    {
      id: 'e29-block-5',
      x: 30,
      y: 436,
      w: 1020,
      h: 156,
      num: '05',
      title: '行动',
      body: '3 个月上线 2 个 SKU、进 20 家门店、即时零售覆盖 5 城；月度跟踪复购率、支付率与客单价。',
      bg: GREEN,
      numColor: YELLOW,
      titleColor: YELLOW,
      bodyColor: '#E7F1E8',
    },
  ];

  const blockNodes: SceneNode[] = blockSpecs.flatMap((block) => [
    group(
      [
        shape('roundRect', {
          id: `${block.id}-bg`,
          name: `${block.title}画布格底`,
          x: 0,
          y: 0,
          width: block.w,
          height: block.h,
          radius: 20,
          fill: { type: 'solid', color: block.bg, opacity: 1 },
          stroke: block.bg === GREEN ? { color: YELLOW, width: 2, opacity: 0.9 } : { color: '#E4D8B2', width: 1.5, opacity: 1 },
        }),
        extText(`${block.id}-num`, `${block.title}序号`, 16, 10, 70, 44, block.num, {
          fontSize: 34,
          fontWeight: 900,
          color: block.numColor,
        }),
        extText(`${block.id}-title`, `${block.title}标题`, 88, 12, 380, 40, block.title, {
          fontSize: 24,
          fontWeight: 900,
          color: block.titleColor,
        }),
        extText(`${block.id}-body`, `${block.title}正文`, 18, 62, block.w - 36, block.h - 74, block.body, {
          fontSize: 17,
          fontWeight: 600,
          color: block.bodyColor,
          wrap: true,
          lineHeight: 1.45,
          valign: 'top',
        }),
      ],
      { id: block.id, name: `${block.title}画布格`, x: block.x, y: block.y, width: block.w, height: block.h },
    ),
  ]);

  const canvas = group(
    [
      extCard('e29-canvas-bg', '一页纸路演画布底', 0, 0, 1080, 640, {
        stroke: YELLOW,
        strokeWidth: 3,
        radius: 30,
      }),
      extText('e29-canvas-title', '路演画布标题', 30, 18, 760, 44, '新茶饮品牌机会 · 一页纸路演模板', {
        fontSize: 30,
        fontWeight: 900,
        color: GREEN,
      }),
      extChip('e29-canvas-chip', '画布标签', 870, 22, 170, 36, '结业交付物', CORAL, GREEN, { fontSize: 16 }),
      ...blockNodes,
      extText('e29-canvas-note', '画布底部提示', 30, 598, 1020, 28, '一页纸公式：问题 → 机会 → 方案 → 数据 → 行动（替换成你自己的结论即可）', {
        fontSize: 15,
        fontWeight: 600,
        color: MUTED_LIGHT,
      }),
    ],
    { id: 'e29-canvas', name: '一页纸路演画布', x: 120, y: 212, width: 1080, height: 640 },
  );

  // 右上：路演要点标签页
  const pitchTabs = tabs({
    id: 'e29-tabs',
    name: '路演要点标签页',
    x: 1240,
    y: 212,
    width: 560,
    height: 360,
    activeIndex: 0,
    layout: 'top',
    items: [
      {
        id: 'e29-tab-1',
        label: '开场 30 秒',
        icon: 'mic',
        title: '开场 30 秒：抛出冲突',
        body: '先用一句话说冲突「年轻人想喝茶又怕糖」，再一句给机会「5,250 亿市场，健康化与即时零售双引擎」。',
      },
      {
        id: 'e29-tab-2',
        label: '数据页',
        icon: 'chartBar',
        title: '数据页：三个数字定乾坤',
        body: '5,250 亿（市场）、7.4%（增速）、48%（15~22 元订单占比）；一个数字对应一个结论，不堆图。',
      },
      {
        id: 'e29-tab-3',
        label: '收尾 Q&A',
        icon: 'message',
        title: '收尾 & Q&A：要资源',
        body: '结尾讲清行动与资源：3 个月 2 个 SKU、20 家门店、5 城即时零售；准备回答样本边界与回本周期。',
      },
    ],
    style: {
      accent: CORAL,
      cardBg: PAPER,
      cardBorder: BORDER,
      tabBg: '#EFE3C0',
      activeTabColor: GREEN,
      tabColor: '#5F6B4E',
      titleColor: GREEN,
      bodyColor: '#3C4E45',
      tabRadius: 14,
      cardRadius: 22,
      fontSize: 17,
      titleSize: 23,
      tabSize: 16,
    },
  });

  // 右下：60 秒演练计时器
  const pitchTimer = timer({
    id: 'e29-timer',
    name: '60 秒路演计时器',
    x: 1240,
    y: 588,
    width: 260,
    height: 150,
    mode: 'countdown',
    duration: 60,
    autoStart: false,
    showControls: true,
    finishedText: '路演时间到！',
    style: { color: GREEN, bg: PAPER, borderColor: BORDER, accent: CORAL, fontSize: 40, radius: 22 },
    shadow: SHADOW_SOFT,
  });

  // 右下：路演提醒卡
  const remindCard = group(
    [
      extCard('e29-remind-bg', '路演提醒卡底', 0, 0, 280, 150, {
        fill: GREEN_CARD,
        stroke: '#24524F',
        strokeWidth: 2,
        radius: 22,
      }),
      extText('e29-remind-title', '路演提醒标题', 20, 10, 200, 32, '路演提醒', { fontSize: 21, fontWeight: 900, color: YELLOW }),
      extText('e29-remind-body', '路演提醒正文', 20, 46, 240, 86, '先讲结论，再给数据，最后讲行动；60 秒计时只练开场段。', {
        fontSize: 15,
        fontWeight: 600,
        color: '#CFE3D8',
        wrap: true,
        lineHeight: 1.45,
      }),
    ],
    { id: 'e29-remind', name: '路演提醒卡', x: 1520, y: 588, width: 280, height: 150 },
  );

  // 路演评分热点
  const pitchHotspot = hotspot({
    id: 'e29-hs-score',
    name: '路演评分热点',
    x: 1750,
    y: 868,
    width: 52,
    height: 52,
    label: '路演评分',
    tip: '路演评分四问：冲突是否一句话说清？数据是否支撑结论？方案是否具体到价格带与场景？行动是否可执行、可衡量？',
    color: CORAL,
    labelColor: GREEN,
    labelPosition: 'left',
    pulse: true,
    tipWidth: 340,
  });

  // 路演完成按钮、重置按钮与徽章
  const completeBtn = pillButton({
    id: 'e29-complete',
    name: '完成路演按钮',
    label: '完成路演',
    x: 120,
    y: 872,
    width: 280,
    height: 58,
    tone: 'yellow',
    icon: 'trophy',
    iconPosition: 'left',
    fontSize: 22,
  });
  const resetBtn = pillButton({
    id: 'e29-reset',
    name: '路演页重置按钮',
    label: '重置本页',
    x: 420,
    y: 872,
    width: 200,
    height: 58,
    tone: 'outline',
    icon: 'refresh',
    iconPosition: 'left',
    fontSize: 20,
  });
  const completeBadge = extChip(
    'e29-badge',
    '路演通关徽章（初始隐藏）',
    640,
    872,
    560,
    58,
    '路演通关：问题—机会—方案—数据—行动，一页纸讲完！',
    YELLOW,
    GREEN,
    { fontSize: 19 },
  );
  completeBadge.visible = false;

  // 彩带特效（初始隐藏）
  const fx = effect({
    id: 'e29-fx',
    name: '路演通关彩带特效（初始隐藏）',
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
    kind: 'confetti',
    colors: [YELLOW, CORAL, CREAM, '#2A9D8F'],
    count: 80,
    speed: 1,
    size: 1,
    loop: false,
    autoPlay: false,
    visible: false,
  });

  add(p, canvas, pitchTabs, pitchTimer, remindCard, pitchHotspot, completeBtn, resetBtn, completeBadge, fx);

  // 入场节奏
  animate(canvas, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  blockNodes.forEach((block, index) => {
    animate(block, 'riseIn', { startMode: 'delay', delay: 360 + index * 60, duration: 400 });
  });
  animate(pitchTabs, 'riseIn', { startMode: 'delay', delay: 360, duration: 480 });
  animate(pitchTimer, 'riseIn', { startMode: 'delay', delay: 420, duration: 420 });
  animate(remindCard, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(completeBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 380 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(pitchHotspot, 'zoomIn', { startMode: 'withPrev', delay: 200, duration: 320 });

  // 节点交互：完成路演 / 重置
  interact(completeBtn, 'click', [
    act.show('e29-badge', 'pop'),
    act.show('e29-fx', 'none'),
    act.audio('tea-asset-success', false),
  ]);
  interact(completeBtn, 'doubleClick', [act.audio('tea-asset-chime', false)]);
  interact(resetBtn, 'click', [
    act.stopAudio(),
    act.hide('e29-badge', 'fade'),
    act.hide('e29-fx', 'none'),
    act.resetPage(),
  ]);

  addFooter(p, 'e29', '29 / 30 · 落地任务 4 · 一页纸路演', {
    dark: true,
    prevPageId: 'tea-review',
    nextPageId: 'tea-qa',
    nextLabel: '下一页：口径问答',
  });

  interact(p, 'pageEnter', [act.setVar('tea_last_page', 'pitch')]);
  interact(p, 'keyDown', [act.goto('tea-qa')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-review')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('e29-badge', 'fade'), act.hide('e29-fx', 'none')]);

  richNotes(p, {
    minutes: 2,
    script:
      '任务 4 是结业路演，也是一页纸商业计划模板。左边五格画布就是一份完整路演：01 问题——年轻人想喝茶又怕糖；02 机会——2026E 现制茶饮 5,250 亿元，健康化与即时零售双引擎；03 方案——原叶轻乳茶锚定 15~22 元主力价格带，三场景落地；04 数据——2,400 份问卷、白领 34%、15~22 元订单占 48%；05 行动——3 个月 2 个 SKU、20 家门店、5 城即时零售。右边三个标签页对应开场 30 秒、数据页、收尾 Q&A 三段讲稿；60 秒计时器可以练开场段。最后点「完成路演」，会弹出通关徽章并撒彩带，然后进入最后一页答疑与作业。',
    goal: '用五格画布把整份报告的结论收成一页纸路演，掌握「问题—机会—方案—数据—行动」的商业表达结构，并完成结业演练。',
    points: [
      '五格画布：问题（想喝茶又怕糖）→ 机会（5,250 亿、双引擎）→ 方案（原叶轻乳茶、15~22 元）→ 数据（2,400 份、白领 34%、48%）→ 行动（2 SKU、20 店、5 城）。',
      '三段讲稿：开场 30 秒抛冲突，数据页一数字一结论，收尾 Q&A 讲行动与资源。',
      '演练技巧：先讲结论，再给数据，最后讲行动；60 秒计时只练开场段。',
      '交付意识：一页纸路演模板可以直接替换成任意行业或项目的结论与数据。',
    ],
    question: '如果在 Q&A 环节被问「为什么是 15~22 元」，你会怎么用一页纸里的数据回答？',
    answer: '参考：因为 15~22 元订单占比 48% 是最高的一档，白领人群占 34% 且集中在 18~25 元；定价 15~22 元既覆盖最大人群，也保留足够的毛利空间（示例数据）。',
    operation: '切换右侧三个标签页查看开场、数据页与收尾讲稿；点击「60 秒路演计时器」的播放键练习计时；点击「完成路演」显示通关徽章与彩带；点击「重置本页」重来；点击右下「路演评分」热点查看四问；按 1 进入最后一页答疑与作业，按 2 回结业复盘，按 F 全屏，点击空白收起徽章与彩带。',
    transition: '路演完成！最后一页回到调研方法与口径问答，做限时讨论与课后作业，把方法与结论再对齐一次。',
  });
  return p;
}

/** 创建「2026 新茶饮消费趋势调研」内置模板项目 */
export function createTeaConsumerInsightTemplate(): Project {
  const variables = vars(
    ['persona', 'student'],
    ['personaName', '学生党'],
    ['personaTag', '校园里的快乐水'],
    ['tea_last_page', 'cover'],
    ['tea_health', '70'],
    ['tea_price_sens', '50'],
    ['tea_strategy', '待生成：拖动滑块后点击按钮'],
    ['tea_priority', ''],
    ['tea_vote', ''],
    ['tea_step', '0'],
    ['tea_sp_blank', ''],
    ['tea_stamp_on', 'off'],
    ['tea_qa_match', ''],
    ['tea_audio_count', '0'],
    ['tea_muted', 'false'],
    // 第 5—7 章扩展玩法变量（ext 前缀：打地鼠 / 投票 / 价格带 / 排序 / 配对 / 快问快答 / 限时闯关 / 定位象限 / 代码 / 电商 / 防坑 / 汇报 / 选址 / 复盘）
    ['tea_ext_mole_hits', '0'],
    ['tea_ext_poll_a', '0'],
    ['tea_ext_poll_b', '0'],
    ['tea_ext_poll_c', '0'],
    ['tea_ext_poll_total', '0'],
    ['tea_ext_price', '18'],
    ['tea_ext_cost', '8'],
    ['tea_ext_advice', '待生成：拖动滑块后点击按钮'],
    ['tea_ext_sceneorder', ''],
    ['tea_ext_memory', ''],
    ['tea_ext_quiz_chart', ''],
    ['tea_ext_storm_blank', ''],
    ['tea_ext_code_blank', ''],
    ['tea_ext_quad_pick', '尚未点选品牌'],
    ['tea_ext_trap_quiz', ''],
    ['tea_ext_report_step', '0'],
    ['tea_ext_site', '未选择'],
    ['tea_ext_site_price', '12'],
    ['tea_ext_cups', '260'],
    ['tea_ext_site_advice', '待生成：先选择点位，再拖动滑块'],
    ['tea_ext_review_quiz', ''],
  );
  const project = makeProject({
    name: '2026 新茶饮消费趋势调研',
    description:
      '明黄波普信息图风格的内容汇报模板，共 30 页：用几何奶茶杯、波点贴纸与高饱和色块，依次呈现调研方法、市场规模、价格带与品类、四类人群按钮切换画像、消费动机与场景、消费场景与价格带、竞争格局、品牌机会与人群洞察、趋势建议，再进入第 5—7 章实战闯关工坊（打地鼠算术、现场投票计票、价格带滑块、场景排序、画像偏好配对、读图快问快答、限时调研闯关）、数据课堂（定位象限热点、代码算账、电商 GMV 漏斗、数据防坑、一页纸汇报）与落地路演（跨行业地图、选址模拟、结业复盘、一页纸路演），最后收在调研口径问答；内嵌茶饮杯与风味轮、消费场景与门店两张原创 SVG 插画与两段 WAV 提示音，配合滑块、步骤条、拖拽排序、投票、填空、连线配对、翻转卡、代码块与计时器形成完整互动链。',
    templateId: 'tea-consumer-insight',
    pages: [
      coverPage(),
      methodPage(),
      marketPage(),
      pricePage(),
      personaPage(),
      scenePage(),
      scenePricePage(),
      rivalPage(),
      brandPage(),
      trendPage(),
      extCh05Page(),
      extMolePage(),
      extPollPage(),
      extPricingPage(),
      extSceneOrderPage(),
      extMemoryPage(),
      extReadChartPage(),
      extStormPage(),
      extCh06Page(),
      extQuadrantPage(),
      extCodeCalcPage(),
      extEcommercePage(),
      extChartTrapPage(),
      extReportPage(),
      extCh07Page(),
      extCrossIndustryPage(),
      extLocationPage(),
      extReviewPage(),
      extPitchPage(),
      qaPage(),
    ],
    variables,
    assets: buildAssets(),
  });

  // 页码角标：为全部 30 页补齐统一的「NN / 30」角标贴纸（原有页面页脚同步改为 NN / 30）
  project.pages.forEach((pg, index) => {
    const suffix = String(index + 1).padStart(2, '0');
    const label = `${suffix} / 30`;
    pg.nodes.push(
      shape('roundRect', {
        id: `tea-pgnum-bg-${suffix}`,
        name: '页码角标底',
        x: 40,
        y: 1000,
        width: 78,
        height: 30,
        radius: 15,
        fill: { type: 'solid', color: YELLOW, opacity: 1 },
        stroke: { color: GREEN, width: 2, opacity: 1 },
      }),
      t({
        id: `tea-pgnum-${suffix}`,
        name: `页码角标 ${label}`,
        x: 40,
        y: 1000,
        width: 78,
        height: 30,
        padding: 2,
        text: label,
        style: {
          fontSize: 14,
          fontWeight: 800,
          color: GREEN,
          align: 'center',
          valign: 'middle',
          lineHeight: 1.2,
          wrap: false,
        },
      }),
    );
  });

  // 游戏化后处理：新茶饮趋势侦探社玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'playful',
    badges: [
      badge('badge-tea-observer', '消费观察员', '连续 2 题首次作答正确', 'search', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-tea-sample', '样本侦探', '2 题以上首答正确率 80%', 'check', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 2 }),
      badge('badge-tea-chart', '读图达人', '2 题无提示全对', 'chartBar', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-tea-trend', '趋势捕手', '累计表现分达到 300', 'chartLine', { kind: 'scoreAtLeast', points: 300 }),
      badge('badge-tea-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-tea-persona', '人群解码', '经验等级达到 Lv.2', 'users', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-tea-advisor', '趋势顾问', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-tea-1', '调研方法', 'tea-method'),
      pathNode('lp-tea-2', '市场规模', 'tea-market'),
      pathNode('lp-tea-3', '人群画像', 'tea-persona'),
      pathNode('lp-tea-4', '消费场景', 'tea-scene'),
      pathNode('lp-tea-5', '竞争格局', 'tea-rival'),
      pathNode('lp-tea-6', '品牌机会', 'tea-brand'),
      pathNode('lp-tea-7', '闯关实战', 'tea-mole'),
    ],
    chapters: {
      'tea-method': { index: '01', total: '07', title: '接案·样本', subtitle: '调研背景与研究方法' },
      'tea-market': { index: '02', total: '07', title: '看盘·价格', subtitle: '市场规模与价格带' },
      'tea-persona': { index: '03', total: '07', title: '读人·人群', subtitle: '人群画像与消费场景' },
      'tea-brand': { index: '04', total: '07', title: '竞对·结案', subtitle: '竞争格局与品牌机会' },
      'tea-ch05': { index: '05', total: '07', title: '实战·闯关', subtitle: '七关小游戏练透调研方法' },
      'tea-ch06': { index: '06', total: '07', title: '解码·数据', subtitle: '象限、代码、电商与图表课堂' },
      'tea-ch07': { index: '07', total: '07', title: '落地·路演', subtitle: '跨行业机会与一页纸路演' },
    },
    transitions: {
      'tea-market': 'slideUp',
      'tea-price': 'wipe',
      'tea-persona': 'circle',
      'tea-scene': 'slideRight',
      'tea-sceneprice': 'blinds',
      'tea-rival': 'zoom',
      'tea-trends': 'cube',
      'tea-qa': 'flip',
      'tea-mole': 'zoom',
      'tea-poll': 'slideLeft',
      'tea-pricing': 'wipe',
      'tea-sceneorder': 'slideUp',
      'tea-memory': 'circle',
      'tea-readchart': 'blinds',
      'tea-storm': 'push',
      'tea-quadrant': 'flip',
      'tea-codecalc': 'cube',
      'tea-ecommerce': 'slideRight',
      'tea-charttrap': 'zoom',
      'tea-report': 'slideUp',
      'tea-crossindustry': 'slideLeft',
      'tea-location': 'wipe',
      'tea-review': 'blinds',
      'tea-pitch': 'circle',
    },
    practice: ['tea-br-quiz'],
    goalCard: {
      title: '目标：交出一份品牌机会企划',
      points: ['读懂调研样本', '拆解人群与价格带', '写出品牌机会企划'],
      minutes: 75,
      rewardPreview: '趋势观察员徽章',
    },
    hook: { text: '2400 份问卷里，年轻人为什么还在买茶？', x: 1020, y: 940, width: 780, height: 60, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
