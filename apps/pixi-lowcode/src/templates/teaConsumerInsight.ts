/**
 * 内置模板：2026 新茶饮消费趋势调研
 * 视觉语言：明黄波普信息图 —— 明黄 #FFD84D、墨绿 #0F3D3E、珊瑚橙 #FF7A59、奶白 #FFF8E7，
 * 波点、贴纸徽章、大色块几何拼贴，奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出。
 * 页面结构（11 页）：封面 → 调研背景与方法 → 市场规模 → 价格带与品类 →
 * 人群画像（按钮切换 + 动态文本）→ 消费动机与场景 → 消费场景与价格带（新增）→
 * 竞争格局（雷达图 / 连线配对 / 机会弹层）→ 品牌机会与人群洞察（滑块 / 步骤条 / 排序 / 投票，新增）→
 * 趋势与建议 → 调研方法与口径问答（口径表 / 配对 / 限时问答 / Q&A 翻转，新增）。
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
  TextNode,
} from '@/shared/types';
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
    '封面',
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
      text: '11 页速读',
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
    text: '一份写给品牌、门店与投资人的趋势速读 · 共 11 页 · 约 37 分钟',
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
    text: '01 / 11 · 新茶饮消费趋势调研 · 示例数据',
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
      '欢迎来到《2026 新茶饮消费趋势调研》。本次分享以 2,400 份消费者问卷与 12 座城市样本为基础，所有数据均为教学示例，用于演示如何从价格、人群、场景与竞争四个角度读懂一杯茶的生意。整份报告共 11 页，约 37 分钟：先交代调研方法，再看市场规模、价格带、人群画像、消费场景、竞争格局，最后落到品牌机会、趋势建议与口径问答。点击“翻开报告”进入下一页，右侧的几何奶茶杯由圆角矩形、杯盖、吸管与珍珠圆点拼出，可作为形状拼贴版式的参考；点一下杯子旁的热点，还能看到拆解说明。',
    goal: '用一杯茶的视觉符号引入主题，说明样本规模、报告结构（共 11 页、约 37 分钟）与互动方式，建立整场汇报的阅读预期。',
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
  addFooter(p, 'm', '02 / 11 · 调研背景与方法', {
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
  addFooter(p, 'mk', '03 / 11 · 市场规模（示例数据）', {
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
  addFooter(p, 'pr', '04 / 11 · 价格带与品类', {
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
  addFooter(p, 'ps', '05 / 11 · 人群画像', {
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
  addFooter(p, 'sc', '06 / 11 · 消费动机与场景', {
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
    correctText: '配对全部正确！',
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
  addFooter(p, 'rv', '08 / 11 · 竞争格局（数据匿名化示意）', {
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

  // 前往答疑与作业页按钮
  const qaButton = pillButton({
    id: 'tr-qa-btn',
    name: '去答疑与作业按钮',
    label: '去答疑与作业',
    x: 1310,
    y: 820,
    width: 330,
    height: 68,
    tone: 'coral',
    icon: 'help',
    iconPosition: 'left',
    fontSize: 26,
  });
  interact(qaButton, 'click', [act.goto('tea-qa')]);
  animate(qaButton, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 360 });

  // 底部操作提示（初始隐藏，pageEnter 延迟弹出，H 键切换）
  const trendTip = t({
    id: 'tr-tip',
    name: '趋势页操作提示（初始隐藏）',
    x: 120,
    y: 892,
    width: 1680,
    height: 40,
    text: '操作提示：点击翻转卡看应对动作 · 按 H 开关提示 · 按 1 进入答疑与作业页 · 按 F 全屏',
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
    text: '10 / 11 · 趋势与建议',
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
  interact(p, 'keyDown', [act.goto('tea-qa')], { key: '1' });
  interact(p, 'keyDown', [act.goto('tea-cover')], { key: '2' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('tr-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script:
      '这一页把前面的洞察收束为四大趋势与三条行动建议：健康化、联名社交、下沉市场与即时零售。四张翻转卡片正面是趋势判断，点击翻面可看到对应的应对动作；下方三条建议分别从产品、价格与渠道落地：产品把健康做成默认选项，价格用 8~14 元与 20 元以上双价格带卡位，渠道做门店与即时零售双轮驱动。结语“好喝是入场券，健康与场景是复购的理由”可作为收束金句。点击“重新阅读”回到方法页，点击“重新开始”重置变量并回到封面，点击“去答疑与作业”进入新增的第 11 页。本页所有判断与数据均为教学示意。',
    goal: '把前九页的调研洞察收束为四大趋势、三条行动建议与一句可记忆的结语，并衔接答疑与作业页。',
    points: [
      '四大趋势：健康化（无糖与原叶成标配）、联名社交（一杯茶成为内容）、下沉市场（县域与校园增量）、即时零售（30 分钟到杯）。',
      '三条建议：产品把健康做成默认选项；价格用 8~14 元与 20 元以上双价格带卡位；渠道做门店密度 + 即时配送双轮。',
      '结语金句：“好喝是入场券，健康与场景是复购的理由”，回扣口味第一动机与场景/健康趋势。',
      '收尾操作：重新阅读回方法页、重新开始重置变量回封面、去答疑与作业进入第 11 页。',
    ],
    question: '如果资源只够做一件事，你会优先做健康化产品，还是即时零售渠道？说说你的判断依据。',
    answer: '参考思路：如果品牌在写字楼与商圈场景已有门店密度，优先做即时零售，用渠道覆盖办公室与居家场景；如果主力人群是健康控与宝妈，优先把无糖、原叶与热量标示做成产品默认项。',
    operation: '点击四张翻转卡逐一看趋势与应对动作；点击“重新阅读”回第 2 页，“重新开始”重置并回封面，“去答疑与作业”进入第 11 页；按 H 开关底部提示，按 1 进入答疑与作业页，按 2 回封面，按 F 全屏，点击空白画布收起提示。',
    transition: '汇报到这里，趋势与建议已经讲完。最后留一页做口径问答、限时讨论与课后作业，把方法与结论再对齐一次。',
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

  addFooter(p, 'tea-sp', '07 / 11 · 消费场景与价格带（示例数据）', {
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

  addFooter(p, 'tea-br', '09 / 11 · 品牌机会与人群洞察（示例测算）', {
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
// 11 调研方法与口径问答（新增）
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
    correctText: '配对全部正确！方法与作用一一对应。',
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
    text: '通关：连线配对全部正确，方法与口径掌握扎实！',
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

  addFooter(p, 'tea-qa', '11 / 11 · 调研方法与口径问答（示例调研）', {
    prevPageId: 'tea-trends',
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
  interact(p, 'keyDown', [act.goto('tea-trends')], { key: '1' });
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
      '最后一页做调研方法与口径问答，把整份报告的方法再对齐一次。左上表格列出四条口径：有效样本 2,400 份（回收 2,680 份，剔除无效 280 份）；覆盖城市 12 座，按一线到三线及以下分层配额；调研周期 4 周（2026 年 3—4 月滚动投放）；样本偏差是线上偏年轻，结论仅供趋势参考，不能直接外推。右上翻转卡回答最常被问到的问题：线上样本以线上活跃用户和高线城市为主，用来判断趋势可以，但不能代表线下全量人群。左下连线配对请把线上问卷、分层配额、逻辑校验、交叉分析四种方法与作用连起来；完成后点击“通关校验”，配对全部正确会弹出绿色通关徽章并播放成功提示音。中间是 45 秒限时问答：请同学说出一个 2026 新茶饮趋势，并用本报告中的一个数据支撑它；先点计时器开始，再请两位同学回答。右下的讨论题是：样本偏线上年轻用户，若要外推到线下中老年消费者，你会补充哪些方法？提示可以往拦截访问、深访、门店观察与联合样本方向想。课后分析作业有三项：用 3 个数据写一段 200 字结论；选 1 类人群完成 3 场访谈；画“场景 × 价格带”矩阵并标出两个机会位。底部与页面级按钮支持播放提示音、静音与恢复、进入与退出全屏、重置本页、返回封面与返回趋势页。',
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
    operation: '在左侧连线配对中把四种方法连到对应作用，点击检查后按“通关校验”查看通关徽章与提示音；点击右上 Q&A 卡翻面查看口径边界；点击计时器开始 45 秒限时问答；点击“提示音”播放提示音、“静音 / 恢复”切换音效、“进入全屏”或按 F 全屏、按 E 退出全屏、“重置本页”重置问答页、“返回封面 / 返回趋势页”跳转；按 1 回趋势页、按 2 回封面、按 M 播放提示音、按 H 开关快捷键提示，点击空白画布收起提示与徽章。',
    transition: '方法与口径到这里全部交代完毕。请带着课后作业继续分析：用数据写结论、用深访补足样本、用矩阵找机会。感谢聆听！',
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
  );
  const project = makeProject({
    name: '2026 新茶饮消费趋势调研',
    description:
      '明黄波普信息图风格的内容汇报模板，共 11 页：用几何奶茶杯、波点贴纸与高饱和色块，依次呈现调研方法、市场规模、价格带与品类、四类人群按钮切换画像、消费动机与场景、消费场景与价格带、竞争格局、品牌机会与人群洞察、趋势建议与调研口径问答；内嵌茶饮杯与风味轮、消费场景与门店两张原创 SVG 插画与两段 WAV 提示音，配合滑块、步骤条、拖拽排序、投票、填空、连线配对与翻转卡形成完整互动链。',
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
      qaPage(),
    ],
    variables,
    assets: buildAssets(),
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
    ],
    chapters: {
      'tea-method': { index: '01', total: '04', title: '接案·样本', subtitle: '调研背景与研究方法' },
      'tea-market': { index: '02', total: '04', title: '看盘·价格', subtitle: '市场规模与价格带' },
      'tea-persona': { index: '03', total: '04', title: '读人·人群', subtitle: '人群画像与消费场景' },
      'tea-brand': { index: '04', total: '04', title: '竞对·结案', subtitle: '竞争格局与品牌机会' },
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
    },
    practice: ['tea-br-quiz'],
    goalCard: {
      title: '目标：交出一份品牌机会企划',
      points: ['读懂调研样本', '拆解人群与价格带', '找出品牌机会点'],
      minutes: 28,
      rewardPreview: '趋势观察员徽章',
    },
    hook: { text: '2400 份问卷里，年轻人为什么还在买茶？', x: 1020, y: 940, width: 780, height: 60, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
