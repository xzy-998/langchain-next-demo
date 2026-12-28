/**
 * 内置模板：At the Airport：机场出行英语情景课
 * 旅行海报 / 登机牌视觉：海军蓝 #132B3E、珊瑚橙 #F25C3D、米白登机牌卡片与薄荷绿点缀；
 * 11 页结构：封面登机牌 → 词汇翻卡与配对 → 三幕值机对话 → 登机牌信息表 → 安检情景（对话补全 / 流程排序 / 情景热点 / 词汇翻卡 / 听力小测 / 计时）
 * → 登机与广播（广播句式标签页 / 英文提示配对 / 自评滑块 + 动态文本 / 掌握度柱状图 / 登机口插画）
 * → 行程时间线与口语打卡 → 角色扮演挑战 → 随堂检测 → 到达与转机（情景对话 / 对话排序 / 登机牌补全 / 转机小测 / 课堂流程步骤条 / 分层口语作业）
 * → 课堂小结。内嵌原创 SVG 插画与 WAV 提示音，中英双语标注，登机牌与数据均为教学示例。
 */

import { SERIF_FONT } from '@/shared/palette';
import type { Action, ButtonNode, FlipCardNode, GroupNode, Page, Project, SceneNode, ShapeNode, TextNode } from '@/shared/types';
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
import { chimeAsset, svgAsset } from './assets';

// ---------------------------------------------------------------- 配色与通用样式

/** 旅行海报 / 登机牌配色：海军蓝、珊瑚橙、米白、薄荷绿 */
const C = {
  navy: '#132B3E',
  navyDeep: '#0A1C2A',
  navySoft: '#183B50',
  navyMid: '#143440',
  coral: '#F25C3D',
  coralHover: '#FF7A5C',
  coralInk: '#C9432A',
  coralSoft: '#FDE3DA',
  coralPale: '#FDE7DF',
  cream: '#F6F0E4',
  paper: '#FFFDF8',
  creamSoft: '#F1E8D8',
  mint: '#7ED9C4',
  mintDeep: '#1E8F77',
  mintSoft: '#DDF4EC',
  gold: '#F2C14E',
  goldDeep: '#A9780C',
  goldSoft: '#FBF0D2',
  ink: '#17242F',
  body: '#435466',
  muted: '#6B7D8A',
  onDark: '#F6F0E4',
  onDarkSoft: '#C8D9E3',
  onDarkMuted: '#9DB7C4',
  line: '#E4D8C2',
  lineDark: '#2C5262',
  ok: '#1F9D6B',
  err: '#D9532E',
  track: '#E6DAC6',
  tealDeep: '#0B2833',
  tealMid: '#174B58',
  tealCard: '#103440',
  tealLine: '#2E6272',
  mintPale: '#E6F7F1',
  borderMint: '#C9E2D8',
  inkSoft: '#3F5163',
} as const;

const LATIN_SERIF = '"Georgia", "Times New Roman", serif';
const MONO_FONT = '"Cascadia Code", Consolas, "Courier New", monospace';

/** 模板内嵌素材 ID：图片 2 张 + 提示音 2 段 */
const ASSET_SECURITY = 'air-asset-security';
const ASSET_TERMINAL = 'air-asset-terminal';
const AUDIO_CHIME = 'air-audio-chime';
const AUDIO_SUCCESS = 'air-audio-success';

/** 原创 SVG 插画 1：安检情景（X 光机、托盘与电脑、安检门、工作人员核验） */
const SECURITY_SCENE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <defs>
    <linearGradient id="secBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#123E4C"/>
      <stop offset="1" stop-color="#0A222C"/>
    </linearGradient>
    <linearGradient id="secFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0D2B37"/>
      <stop offset="1" stop-color="#081A22"/>
    </linearGradient>
    <linearGradient id="secMetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3A6A7A"/>
      <stop offset="0.55" stop-color="#21495A"/>
      <stop offset="1" stop-color="#153642"/>
    </linearGradient>
    <linearGradient id="secArch" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4E8F9E"/>
      <stop offset="1" stop-color="#1D4E5E"/>
    </linearGradient>
    <linearGradient id="secBelt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#316270"/>
      <stop offset="1" stop-color="#1B3E4A"/>
    </linearGradient>
  </defs>
  <rect width="800" height="480" fill="url(#secBg)"/>
  <rect x="0" y="0" width="800" height="62" fill="#0B222B"/>
  <rect x="120" y="20" width="120" height="10" rx="5" fill="#7ED9C4" opacity="0.5"/>
  <rect x="340" y="20" width="120" height="10" rx="5" fill="#7ED9C4" opacity="0.4"/>
  <rect x="560" y="20" width="120" height="10" rx="5" fill="#7ED9C4" opacity="0.35"/>
  <rect x="0" y="390" width="800" height="90" fill="url(#secFloor)"/>
  <rect x="0" y="388" width="800" height="4" fill="#2E6272"/>
  <line x1="230" y1="436" x2="600" y2="436" stroke="#F2C14E" stroke-width="4" stroke-dasharray="16 12" opacity="0.55"/>
  <!-- 安全检查指示牌 -->
  <rect x="40" y="26" width="296" height="58" rx="14" fill="#F25C3D"/>
  <path d="M70 40 L86 45 L86 57 C86 66 79 72 70 75 C61 72 54 66 54 57 L54 45 Z" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linejoin="round"/>
  <path d="M63 58 L68 63 L78 52" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="100" y="63" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="23" font-weight="700" fill="#FFFDF8">SECURITY 安全检查</text>
  <!-- X 光机 -->
  <rect x="58" y="166" width="212" height="176" rx="20" fill="url(#secMetal)" stroke="#4E8F9E" stroke-width="2.5"/>
  <rect x="76" y="178" width="176" height="8" rx="4" fill="#7ED9C4" opacity="0.5"/>
  <rect x="160" y="214" width="96" height="112" rx="14" fill="#06141B"/>
  <rect x="172" y="226" width="72" height="88" rx="8" fill="#0C2A33"/>
  <rect x="186" y="226" width="5" height="88" fill="#7ED9C4" opacity="0.6"/>
  <rect x="201" y="226" width="5" height="88" fill="#7ED9C4" opacity="0.4"/>
  <rect x="216" y="226" width="5" height="88" fill="#7ED9C4" opacity="0.6"/>
  <circle cx="96" cy="202" r="9" fill="#7ED9C4"/>
  <text x="114" y="208" font-family="Consolas, monospace" font-size="16" font-weight="700" letter-spacing="2" fill="#C8D9E3">X-RAY</text>
  <!-- 传送带 -->
  <rect x="28" y="300" width="388" height="34" rx="17" fill="url(#secBelt)" stroke="#4E8F9E" stroke-width="2"/>
  <rect x="80" y="334" width="18" height="48" rx="4" fill="#173B47"/>
  <rect x="330" y="334" width="18" height="48" rx="4" fill="#173B47"/>
  <circle cx="56" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="108" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="160" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="212" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="264" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="316" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="368" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <circle cx="404" cy="317" r="7" fill="#0D2B37" stroke="#5A93A2" stroke-width="2"/>
  <!-- 托盘、笔记本电脑与液体袋 -->
  <rect x="222" y="276" width="126" height="26" rx="8" fill="#E9E2D2" stroke="#B9AC94" stroke-width="2"/>
  <rect x="250" y="226" width="64" height="42" rx="4" fill="#9FDDE8" stroke="#F6F0E4" stroke-width="2.5"/>
  <rect x="258" y="234" width="48" height="26" rx="2" fill="#6FB9C9" opacity="0.7"/>
  <rect x="244" y="266" width="74" height="8" rx="3" fill="#C9D4DC"/>
  <rect x="316" y="244" width="34" height="42" rx="8" fill="#7ED9C4" opacity="0.28" stroke="#7ED9C4" stroke-width="2"/>
  <rect x="327" y="254" width="12" height="26" rx="4" fill="#F6F0E4" opacity="0.85"/>
  <!-- 安检门 -->
  <text x="452" y="94" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="18" font-weight="700" fill="#7ED9C4">安检门</text>
  <rect x="406" y="104" width="176" height="300" rx="46" fill="url(#secArch)" stroke="#7ED9C4" stroke-width="3"/>
  <rect x="436" y="154" width="116" height="250" rx="26" fill="#0A222C"/>
  <rect x="448" y="120" width="92" height="24" rx="10" fill="#0A222C" opacity="0.75"/>
  <circle cx="474" cy="132" r="4" fill="#F2C14E"/>
  <circle cx="494" cy="132" r="4" fill="#7ED9C4"/>
  <circle cx="514" cy="132" r="4" fill="#7ED9C4" opacity="0.45"/>
  <rect x="414" y="190" width="8" height="120" rx="4" fill="#7ED9C4" opacity="0.55"/>
  <rect x="566" y="190" width="8" height="120" rx="4" fill="#7ED9C4" opacity="0.55"/>
  <!-- 正在通过安检门的旅客 -->
  <circle cx="494" cy="210" r="18" fill="#EBDCC4"/>
  <rect x="468" y="234" width="52" height="88" rx="20" fill="#F25C3D"/>
  <rect x="476" y="318" width="14" height="46" rx="6" fill="#143440"/>
  <rect x="500" y="318" width="14" height="46" rx="6" fill="#143440"/>
  <!-- 工作人员与提示气泡 -->
  <rect x="590" y="52" width="188" height="64" rx="18" fill="#FFFDF8" stroke="#F25C3D" stroke-width="2.5"/>
  <polygon points="612,114 624,134 636,114" fill="#FFFDF8"/>
  <text x="606" y="80" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" font-weight="700" fill="#132B3E">Please take off</text>
  <text x="606" y="102" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" font-weight="700" fill="#132B3E">your coat.</text>
  <circle cx="676" cy="180" r="20" fill="#EBDCC4"/>
  <rect x="654" y="156" width="44" height="14" rx="6" fill="#132B3E"/>
  <circle cx="676" cy="163" r="4" fill="#F2C14E"/>
  <rect x="646" y="204" width="60" height="108" rx="18" fill="#1D5B6C" stroke="#7ED9C4" stroke-width="2"/>
  <text x="658" y="246" font-family="Consolas, monospace" font-size="13" font-weight="700" letter-spacing="2" fill="#FFFDF8">STAFF</text>
  <rect x="628" y="228" width="22" height="64" rx="11" fill="#1D5B6C"/>
  <rect x="600" y="246" width="40" height="26" rx="5" fill="#FFFDF8" stroke="#F25C3D" stroke-width="1.5"/>
  <line x1="607" y1="255" x2="633" y2="255" stroke="#9DB7C4" stroke-width="2"/>
  <line x1="607" y1="263" x2="626" y2="263" stroke="#9DB7C4" stroke-width="2"/>
  <rect x="656" y="312" width="16" height="62" rx="7" fill="#143440"/>
  <rect x="680" y="312" width="16" height="62" rx="7" fill="#143440"/>
  <text x="270" y="458" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" font-weight="600" fill="#9DB7C4">请提前取出电脑与液体，放入托盘过检</text>
</svg>`;

/** 原创 SVG 插画 2：登机口场景（B12 登机口、航班信息屏、候机座椅与窗外客机） */
const TERMINAL_SCENE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480">
  <defs>
    <linearGradient id="termSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1B4F72"/>
      <stop offset="0.62" stop-color="#4F86A0"/>
      <stop offset="1" stop-color="#F2A65A"/>
    </linearGradient>
    <linearGradient id="termWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#123447"/>
      <stop offset="1" stop-color="#0A222C"/>
    </linearGradient>
    <linearGradient id="termFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#18455A"/>
      <stop offset="1" stop-color="#0B2632"/>
    </linearGradient>
  </defs>
  <rect width="800" height="480" fill="url(#termWall)"/>
  <!-- 落地窗与窗外景色 -->
  <rect x="36" y="56" width="728" height="252" rx="20" fill="url(#termSky)" stroke="#4E8F9E" stroke-width="3"/>
  <circle cx="636" cy="196" r="34" fill="#FFE2A8" opacity="0.9"/>
  <ellipse cx="150" cy="118" rx="56" ry="16" fill="#E8F2F7" opacity="0.55"/>
  <ellipse cx="205" cy="106" rx="38" ry="13" fill="#E8F2F7" opacity="0.5"/>
  <ellipse cx="470" cy="98" rx="48" ry="14" fill="#E8F2F7" opacity="0.4"/>
  <rect x="36" y="266" width="728" height="44" fill="#234A60"/>
  <rect x="36" y="286" width="728" height="4" fill="#F2C14E" opacity="0.45"/>
  <rect x="70" y="230" width="28" height="38" fill="#1A3E52"/>
  <rect x="108" y="214" width="20" height="54" fill="#1A3E52"/>
  <rect x="140" y="240" width="34" height="28" fill="#1A3E52"/>
  <rect x="330" y="244" width="52" height="24" fill="#1A3E52"/>
  <!-- 窗外客机 -->
  <polygon points="606,160 650,110 668,110 648,160" fill="#F25C3D"/>
  <polygon points="612,200 668,220 650,220 604,206" fill="#F25C3D"/>
  <rect x="392" y="160" width="238" height="46" rx="23" fill="#FFFDF8"/>
  <polygon points="466,198 560,250 606,250 532,198" fill="#D8E6EE"/>
  <ellipse cx="524" cy="222" rx="25" ry="12" fill="#174B58"/>
  <rect x="398" y="170" width="34" height="16" rx="8" fill="#174B58"/>
  <circle cx="440" cy="180" r="6" fill="#174B58"/>
  <circle cx="462" cy="180" r="6" fill="#174B58"/>
  <circle cx="484" cy="180" r="6" fill="#174B58"/>
  <circle cx="506" cy="180" r="6" fill="#174B58"/>
  <text x="536" y="188" font-family="Georgia, serif" font-size="14" font-weight="700" letter-spacing="2" fill="#132B3E">SKYWAY</text>
  <!-- 登机廊桥 -->
  <polygon points="286,214 402,186 402,216 286,248" fill="#E7DCC7" stroke="#C9B99B" stroke-width="2"/>
  <line x1="316" y1="206" x2="316" y2="240" stroke="#C9B99B" stroke-width="2"/>
  <line x1="346" y1="199" x2="346" y2="232" stroke="#C9B99B" stroke-width="2"/>
  <rect x="330" y="248" width="10" height="44" fill="#C9B99B"/>
  <!-- 窗框 -->
  <rect x="36" y="56" width="728" height="12" fill="#0E2D3D"/>
  <rect x="36" y="296" width="728" height="12" fill="#0E2D3D"/>
  <rect x="208" y="56" width="10" height="252" fill="#0E2D3D"/>
  <rect x="388" y="56" width="10" height="252" fill="#0E2D3D"/>
  <rect x="568" y="56" width="10" height="252" fill="#0E2D3D"/>
  <!-- 登机口吊牌 -->
  <rect x="64" y="72" width="214" height="64" rx="14" fill="#132B3E" stroke="#7ED9C4" stroke-width="2"/>
  <text x="84" y="116" font-family="Georgia, serif" font-size="38" font-weight="800" fill="#F25C3D">B12</text>
  <text x="160" y="104" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="18" font-weight="700" fill="#F6F0E4">登机口 Gate</text>
  <text x="160" y="124" font-family="Consolas, monospace" font-size="12" fill="#9DB7C4">BOARDING</text>
  <!-- 航班信息屏 -->
  <rect x="596" y="70" width="168" height="154" rx="12" fill="#0A1C2A" stroke="#7ED9C4" stroke-width="2"/>
  <text x="610" y="94" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="13" font-weight="700" fill="#7ED9C4">DEPARTURES 出发</text>
  <line x1="608" y1="102" x2="752" y2="102" stroke="#2E6272" stroke-width="1.5"/>
  <text x="608" y="122" font-family="Consolas, monospace" font-size="11.5" fill="#F6F0E4">EN-2026  LONDON</text>
  <text x="608" y="137" font-family="Consolas, monospace" font-size="11.5" fill="#7ED9C4">08:40  B12  ON TIME</text>
  <text x="608" y="160" font-family="Consolas, monospace" font-size="11.5" fill="#F6F0E4">EN-3088  MANCHESTER</text>
  <text x="608" y="175" font-family="Consolas, monospace" font-size="11.5" fill="#7ED9C4">09:25  B15  ON TIME</text>
  <text x="608" y="198" font-family="Consolas, monospace" font-size="11.5" fill="#F6F0E4">EN-4102  PARIS</text>
  <text x="608" y="213" font-family="Consolas, monospace" font-size="11.5" fill="#F2C14E">DELAYED  +30 MIN</text>
  <!-- 地面 -->
  <rect x="0" y="410" width="800" height="70" fill="url(#termFloor)"/>
  <rect x="0" y="408" width="800" height="4" fill="#2E6272"/>
  <line x1="300" y1="444" x2="640" y2="444" stroke="#F25C3D" stroke-width="4" stroke-dasharray="16 12" opacity="0.65"/>
  <!-- 登机柜台 -->
  <circle cx="244" cy="296" r="18" fill="#EBDCC4"/>
  <rect x="224" y="274" width="40" height="13" rx="6" fill="#132B3E"/>
  <rect x="216" y="318" width="56" height="56" rx="16" fill="#174B58"/>
  <rect x="64" y="330" width="230" height="84" rx="14" fill="#F6F0E4" stroke="#D9C9AE" stroke-width="2"/>
  <rect x="64" y="330" width="230" height="14" rx="7" fill="#F25C3D"/>
  <text x="84" y="374" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="18" font-weight="700" fill="#132B3E">登机柜台</text>
  <text x="84" y="396" font-family="Consolas, monospace" font-size="12" fill="#6B7D8A">CHECK-IN / BOARDING</text>
  <!-- 旅客与登机箱 -->
  <circle cx="374" cy="300" r="16" fill="#EBDCC4"/>
  <rect x="352" y="320" width="44" height="74" rx="16" fill="#F25C3D"/>
  <rect x="358" y="392" width="12" height="42" rx="6" fill="#143440"/>
  <rect x="378" y="392" width="12" height="42" rx="6" fill="#143440"/>
  <rect x="404" y="356" width="36" height="64" rx="8" fill="#132B3E" stroke="#7ED9C4" stroke-width="2"/>
  <line x1="412" y1="356" x2="416" y2="332" stroke="#9DB7C4" stroke-width="3" stroke-linecap="round"/>
  <circle cx="412" cy="424" r="5" fill="#0A1C2A" stroke="#9DB7C4" stroke-width="2"/>
  <circle cx="434" cy="424" r="5" fill="#0A1C2A" stroke="#9DB7C4" stroke-width="2"/>
  <!-- 候机座椅 -->
  <rect x="476" y="340" width="50" height="58" rx="12" fill="#1E5E6E" stroke="#7ED9C4" stroke-width="1.5"/>
  <rect x="538" y="340" width="50" height="58" rx="12" fill="#1E5E6E" stroke="#7ED9C4" stroke-width="1.5"/>
  <rect x="600" y="340" width="50" height="58" rx="12" fill="#1E5E6E" stroke="#7ED9C4" stroke-width="1.5"/>
  <rect x="662" y="340" width="50" height="58" rx="12" fill="#1E5E6E" stroke="#7ED9C4" stroke-width="1.5"/>
  <rect x="468" y="392" width="252" height="14" rx="7" fill="#2E6272"/>
  <rect x="486" y="406" width="12" height="18" fill="#174B58"/>
  <rect x="692" y="406" width="12" height="18" fill="#174B58"/>
  <text x="564" y="460" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="15" font-weight="600" fill="#9DB7C4">候机区 · 前往 B12 登机口</text>
</svg>`;

const shadowLight = { enabled: true, color: '#6B3B1E', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };
const shadowNavy = { enabled: true, color: '#0B2230', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.16 };
const shadowDark = { enabled: true, color: '#02101A', blur: 32, offsetX: 0, offsetY: 14, opacity: 0.32 };

/** 右上角页码 */
function pageNum(id: string, text: string, color: string): TextNode {
  return t({
    id, name: `页码 ${text}`, x: 1620, y: 68, width: 180, height: 34, text,
    style: { fontSize: 20, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 2, lineHeight: 1.3, wrap: false },
  });
}

/** 左上角栏目眉标 */
function pageKicker(id: string, text: string, color: string, width = 1000): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 68, width, height: 34, text,
    style: { fontSize: 22, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 页面主标题 */
function pageTitle(id: string, text: string, color: string, width = 1340): TextNode {
  return t({
    id, name: '页面主标题', x: 120, y: 104, width, height: 74, text,
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 页面导语 */
function pageSub(id: string, text: string, color: string, width = 1400): TextNode {
  return t({
    id, name: '页面导语', x: 122, y: 180, width, height: 40, text,
    style: { fontSize: 22, fontWeight: 400, color, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
}

/** 用多条短圆角矩形模拟虚线撕口 */
function dashedRow(
  prefix: string,
  x: number,
  y: number,
  width: number,
  count: number,
  color: string,
  options: { height?: number; opacity?: number; radius?: number } = {},
): ShapeNode[] {
  const height = options.height ?? 4;
  const radius = options.radius ?? height / 2;
  const step = width / count;
  const dashWidth = Math.max(6, Math.round(step * 0.62));
  const nodes: ShapeNode[] = [];
  for (let i = 0; i < count; i += 1) {
    nodes.push(
      shape('roundRect', {
        id: `${prefix}-${i + 1}`, name: '虚线短条',
        x: Math.round(x + i * step), y, width: dashWidth, height, radius,
        fill: { type: 'solid', color, opacity: options.opacity ?? 0.9 },
      }),
    );
  }
  return nodes;
}

/** 登机牌底部条码：24 根高低错落的竖线 */
function barcodeRow(prefix: string, x: number, y: number, width: number, maxHeight: number, color: string): ShapeNode[] {
  const step = width / 24;
  const nodes: ShapeNode[] = [];
  for (let i = 0; i < 24; i += 1) {
    const barWidth = i % 5 === 1 ? Math.max(2, Math.round(step * 0.3)) : Math.round(step * 0.62);
    const barHeight = i % 4 === 1 ? Math.round(maxHeight * 0.78) : i % 4 === 3 ? Math.round(maxHeight * 0.88) : maxHeight;
    nodes.push(
      shape('rect', {
        id: `${prefix}-${i + 1}`, name: '条码竖线',
        x: Math.round(x + i * step), y: y + (maxHeight - barHeight), width: barWidth, height: barHeight,
        fill: { type: 'solid', color },
      }),
    );
  }
  return nodes;
}

type NavTone = 'coral' | 'navy' | 'light' | 'darkGhost';

const NAV_TONES: Record<NavTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
  coral: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', borderColor: C.coral, borderWidth: 0 },
  navy: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, borderColor: C.navy, borderWidth: 0 },
  light: { background: '#FFFDF8', hoverBackground: '#F4E9D8', textColor: C.navy, borderColor: '#D9C9AE', borderWidth: 2 },
  darkGhost: { background: '#173A4B', hoverBackground: '#22506A', textColor: C.cream, borderColor: C.mint, borderWidth: 2 },
};

/** 底部导航按钮 */
function navBtn(input: {
  id: string;
  name?: string;
  label: string;
  x: number;
  y?: number;
  width: number;
  height?: number;
  icon?: string;
  iconPosition?: 'left' | 'right';
  tone?: NavTone;
  fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 66;
  const y = input.y ?? 922;
  return btn({
    id: input.id, name: input.name ?? `${input.label}按钮`, x: input.x, y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'lift',
    style: { ...NAV_TONES[input.tone ?? 'navy'], fontSize: input.fontSize ?? 23, fontWeight: 700, radius: height / 2, paddingX: 24 },
  });
}

// ---------------------------------------------------------------- 01 封面

/** 封面超大登机牌卡片（航司标志、撕口虚线、邮戳与条码） */
function buildBoardingPassCard(): GroupNode {
  const children: SceneNode[] = [];

  children.push(
    shape('roundRect', {
      id: 'cv-pass-bg', name: '登机牌卡片底板', x: 0, y: 0, width: 790, height: 780, radius: 32,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#D9C9AE', width: 2 }, shadow: shadowDark,
    }),
    shape('ellipse', {
      id: 'cv-pass-logo-bg', name: '航司标志圆形', x: 44, y: 38, width: 72, height: 72,
      fill: { type: 'solid', color: C.coral },
    }),
    icon({ id: 'cv-pass-logo-icon', name: '航司标志纸飞机', x: 61, y: 55, width: 38, height: 38, icon: 'send', color: '#FFFDF8', strokeWidth: 2.2 }),
    t({
      id: 'cv-pass-airline', name: '航司名称', x: 132, y: 26, width: 300, height: 50, text: 'SKYWAY',
      style: { fontFamily: LATIN_SERIF, fontSize: 36, fontWeight: 800, color: C.navy, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-airline-sub', name: '航司副标', x: 132, y: 78, width: 300, height: 34, text: 'AIRLINES · 国际航空',
      style: { fontSize: 20, fontWeight: 600, color: C.muted, letterSpacing: 2, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-title-en', name: '登机牌英文标题', x: 420, y: 32, width: 326, height: 42, text: 'BOARDING PASS',
      style: { fontSize: 26, fontWeight: 800, color: C.navy, letterSpacing: 2, align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-title-zh', name: '登机牌中文标题', x: 420, y: 76, width: 326, height: 34, text: '登机牌 · 请妥善保管',
      style: { fontSize: 20, fontWeight: 600, color: C.coralInk, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    shape('rect', { id: 'cv-pass-rule-1', name: '登机牌顶部分隔线', x: 44, y: 128, width: 702, height: 2, fill: { type: 'solid', color: '#D9C9AE' } }),
    t({
      id: 'cv-pass-from-label', name: '出发地标签', x: 44, y: 148, width: 240, height: 30, text: 'FROM 出发地',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-from-city', name: '出发城市', x: 44, y: 178, width: 270, height: 46, text: 'SHANGHAI',
      style: { fontFamily: LATIN_SERIF, fontSize: 30, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-from-airport', name: '出发机场', x: 44, y: 226, width: 280, height: 32, text: 'PVG · 浦东国际机场',
      style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
    icon({ id: 'cv-pass-arrow', name: '航程箭头', x: 306, y: 184, width: 42, height: 42, icon: 'arrowRight', color: C.coral, strokeWidth: 2.4 }),
    t({
      id: 'cv-pass-to-label', name: '目的地标签', x: 372, y: 148, width: 240, height: 30, text: 'TO 目的地',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-to-city', name: '目的城市', x: 372, y: 174, width: 330, height: 60, text: 'LONDON',
      style: { fontFamily: LATIN_SERIF, fontSize: 44, fontWeight: 800, color: C.coralInk, valign: 'middle', lineHeight: 1.15, wrap: false },
    }),
    t({
      id: 'cv-pass-to-airport', name: '目的机场', x: 372, y: 236, width: 320, height: 32, text: 'LHR · 希思罗机场',
      style: { fontSize: 18, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  );

  const fields = [
    { key: 'FLIGHT', zh: '航班号', value: 'EN-2026' },
    { key: 'GATE', zh: '登机口', value: 'B12' },
    { key: 'BOARDING', zh: '登机', value: '08:40' },
    { key: 'SEAT', zh: '座位', value: '18A' },
  ];
  fields.forEach((field, index) => {
    const x = 44 + index * 172;
    children.push(
      t({
        id: `cv-pass-field-${index + 1}-label`, name: `${field.key} 标签`, x, y: 284, width: 164, height: 30, text: `${field.key} ${field.zh}`,
        style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `cv-pass-field-${index + 1}-value`, name: `${field.key} 值`, x: x - 1, y: 316, width: 170, height: 48, text: field.value,
        style: { fontFamily: MONO_FONT, fontSize: 32, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
    );
  });

  children.push(
    shape('ellipse', { id: 'cv-pass-notch-l', name: '撕口左缺口', x: -18, y: 360, width: 36, height: 36, fill: { type: 'solid', color: '#0F2A3C' } }),
    shape('ellipse', { id: 'cv-pass-notch-r', name: '撕口右缺口', x: 772, y: 360, width: 36, height: 36, fill: { type: 'solid', color: '#0F2A3C' } }),
    ...dashedRow('cv-pass-tear', 44, 376, 702, 18, '#C2AE8F', { height: 4, opacity: 0.95 }),
  );

  const stubFields = [
    { key: 'DATE 日期', value: '24 DEC 2026', x: 44, width: 230, fontSize: 24 },
    { key: 'PASSENGER 乘客', value: 'YOU · 旅客', x: 284, width: 230, fontSize: 26 },
    { key: 'CLASS 舱位', value: 'ECONOMY', x: 524, width: 180, fontSize: 26 },
  ];
  stubFields.forEach((field, index) => {
    children.push(
      t({
        id: `cv-pass-stub-${index + 1}-label`, name: `${field.key} 标签`, x: field.x, y: 412, width: field.width, height: 30, text: field.key,
        style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
      }),
      t({
        id: `cv-pass-stub-${index + 1}-value`, name: `${field.key} 值`, x: field.x, y: 444, width: field.width, height: 42, text: field.value,
        style: { fontSize: field.fontSize, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
    );
  });

  children.push(
    t({
      id: 'cv-pass-status-label', name: '航班状态标签', x: 44, y: 510, width: 240, height: 30, text: 'STATUS 航班状态',
      style: { fontSize: 18, fontWeight: 700, color: C.muted, letterSpacing: 1.2, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'cv-pass-status-value', name: '航班状态值', x: 44, y: 542, width: 420, height: 48, text: 'ON TIME · 准时起飞',
      style: { fontSize: 28, fontWeight: 800, color: C.mintDeep, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'cv-pass-route-summary', name: '航线摘要', x: 44, y: 596, width: 480, height: 36, text: 'PVG → LHR · 直飞 12h 30m',
      style: { fontSize: 20, fontWeight: 600, color: C.navy, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
    ...barcodeRow('cv-pass-bar', 44, 650, 430, 42, C.navy),
    t({
      id: 'cv-pass-code', name: '登机牌编码', x: 44, y: 700, width: 460, height: 32, text: 'SKYWAY · EN-2026 · GATE B12 · SEAT 18A',
      style: { fontFamily: MONO_FONT, fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  );

  // 邮戳印章：双圆环 + APPROVED + 小星形
  const stampChildren: SceneNode[] = [
    shape('ellipse', { id: 'cv-pass-stamp-ring-1', name: '邮戳外圈', x: 0, y: 0, width: 172, height: 172, fill: { type: 'none' }, stroke: { color: C.coral, width: 4, opacity: 0.9 } }),
    shape('ellipse', { id: 'cv-pass-stamp-ring-2', name: '邮戳内圈', x: 11, y: 11, width: 150, height: 150, fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.75 } }),
    t({
      id: 'cv-pass-stamp-approved', name: '邮戳英文', x: 16, y: 40, width: 140, height: 36, text: 'APPROVED',
      style: { fontSize: 22, fontWeight: 800, color: C.coralInk, letterSpacing: 2, align: 'center', valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: 'cv-pass-stamp-zh', name: '邮戳中文', x: 16, y: 78, width: 140, height: 30, text: '登机口已核验',
      style: { fontSize: 18, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    shape('star', { id: 'cv-pass-stamp-star', name: '邮戳星形', x: 73, y: 114, width: 26, height: 26, sides: 5, innerRadius: 0.45, fill: { type: 'solid', color: C.coralInk } }),
  ];
  children.push(group(stampChildren, {
    id: 'cv-pass-stamp', name: '邮戳印章', x: 566, y: 492, width: 172, height: 172, rotation: -10,
  }));

  return group(children, { id: 'cv-pass', name: '登机牌卡片', x: 1010, y: 150, width: 790, height: 780 });
}

function buildCoverPage(): Page {
  const p = page(
    'air-cover', '封面',
    { type: 'gradient', color: C.navyDeep, color2: '#1A3F57', angle: 135 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 底层装饰
  const haloRing = shape('ellipse', {
    id: 'cv-halo-ring', name: '背景装饰圆环', x: 1480, y: 40, width: 500, height: 500,
    fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.2 },
  });
  const mintDot = shape('ellipse', {
    id: 'cv-mint-dot', name: '薄荷装饰圆点', x: 1180, y: 944, width: 22, height: 22,
    fill: { type: 'solid', color: C.mint, opacity: 0.8 },
  });
  const coralDot = shape('ellipse', {
    id: 'cv-coral-dot', name: '珊瑚装饰圆点', x: 932, y: 172, width: 16, height: 16,
    fill: { type: 'solid', color: C.coral, opacity: 0.85 },
  });

  // 左侧标题区
  const kicker = t({
    id: 'cv-kicker', name: '封面眉标', x: 120, y: 146, width: 820, height: 40, text: 'TRAVEL ENGLISH · 情景英语',
    style: { fontSize: 24, fontWeight: 700, color: C.coral, letterSpacing: 4, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const title = t({
    id: 'cv-title', name: '英文主标题', x: 116, y: 202, width: 880, height: 124, text: 'At the Airport',
    style: { fontFamily: LATIN_SERIF, fontSize: 96, fontWeight: 800, color: C.onDark, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const passCard = buildBoardingPassCard();

  const sub = t({
    id: 'cv-sub', name: '中文副标题', x: 120, y: 338, width: 840, height: 78, text: '机场出行英语情景课',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 700, color: C.cream, letterSpacing: 2, valign: 'middle', lineHeight: 1.25, wrap: false },
  });
  const desc = t({
    id: 'cv-desc', name: '课程简介', x: 122, y: 436, width: 800, height: 120,
    text: '从值机、安检到登机与到达，用 11 页互动情景，把机场里最常用的英文一次说清楚，让每一次出发都更从容。',
    style: { fontSize: 26, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.8, wrap: true },
  });

  const chips = [
    t({
      id: 'cv-chip-1', name: '环节标签 · 值机', x: 120, y: 588, width: 210, height: 52, text: '值机 Check-in',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
    t({
      id: 'cv-chip-2', name: '环节标签 · 安检', x: 342, y: 588, width: 220, height: 52, text: '安检 Security',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
    t({
      id: 'cv-chip-3', name: '环节标签 · 登机', x: 574, y: 588, width: 210, height: 52, text: '登机 Boarding',
      style: { fontSize: 22, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
      background: { type: 'solid', color: C.navySoft }, padding: 8, radius: 26,
    }),
  ];

  const startBtn = btn({
    id: 'cv-start', name: '开始旅程按钮', x: 120, y: 696, width: 400, height: 78,
    label: 'Start your journey', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.coral, borderWidth: 0, paddingX: 34 },
  });
  interact(startBtn, 'click', [act.goto('air-vocab')]);

  const hint = t({
    id: 'cv-hint', name: '操作提示', x: 544, y: 716, width: 420, height: 40, text: '点击开始 · 共 11 页 · 约 45 分钟',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 封面互动：登机牌三看翻卡、提示音与全屏按钮、悬停 / 按下提示
  const coverFlip = flip({
    id: 'cv-flip', name: '封面翻卡 · 登机牌三看', x: 560, y: 778, width: 400, height: 190, radius: 20,
    titleSize: 22, bodySize: 16, hint: '', shadow: shadowDark,
    front: { title: '登机牌先看哪三项？', body: '点击翻面，看看起飞前最容易忽略的信息。', background: C.cream, color: C.navy, accent: C.coral },
    back: { title: '三看：航班号、登机口、时间', body: 'Flight EN-2026 · Gate B12\nBoarding 08:40 · Seat 18A', background: C.navy, color: C.cream, accent: C.mint },
  });
  const audioBtn = btn({
    id: 'cv-audio', name: '播放提示音按钮', x: 120, y: 808, width: 220, height: 58,
    label: '播放提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#173A4B', hoverBackground: '#22506A', textColor: C.cream, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.mint, borderWidth: 2, paddingX: 20 },
  });
  const fullBtn = btn({
    id: 'cv-full', name: '全屏演示按钮', x: 360, y: 808, width: 190, height: 58,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 22, fontWeight: 700, radius: 29, borderColor: C.coral, borderWidth: 0, paddingX: 20 },
  });
  const startTip = t({
    id: 'cv-start-tip', name: '开始按钮悬停提示', x: 544, y: 650, width: 420, height: 36, visible: false,
    text: '点击进入第 2 页 · 词汇登机牌',
    style: { fontSize: 18, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: '#173A4B' }, padding: 6, radius: 12,
  });
  const audioTip = t({
    id: 'cv-audio-tip', name: '提示音播放说明', x: 120, y: 878, width: 440, height: 34, visible: false,
    text: '已播放课堂提示音：请留意登机广播。',
    style: { fontSize: 18, fontWeight: 500, color: C.mint, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const coverNote = t({
    id: 'cv-note', name: '封面资源说明', x: 120, y: 650, width: 400, height: 34,
    text: '原创插画与提示音已内嵌 · 离线可用，导出可播',
    style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.35, wrap: false },
  });

  // 底部航线装饰
  const routeLabel = t({
    id: 'cv-route-label', name: '航线说明', x: 120, y: 976, width: 600, height: 36, text: 'PVG → LHR · 12h 30m · 示例登机牌',
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkMuted, letterSpacing: 1, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const routeDashes = dashedRow('cv-route-dash', 760, 992, 970, 12, C.mint, { height: 4, opacity: 0.35 });
  const routePlane = icon({
    id: 'cv-route-plane', name: '航线纸飞机', x: 1744, y: 974, width: 40, height: 40, icon: 'send', color: C.mint, strokeWidth: 2,
  });

  add(p, haloRing, mintDot, coralDot, kicker, title, passCard, sub, desc, ...chips, startBtn, hint, coverNote, coverFlip, audioBtn, fullBtn, startTip, audioTip, routeLabel, ...routeDashes, routePlane);

  // 入场节奏：先标题，再登机牌，随后副标题与按钮
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 620 });
  animate(passCard, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 700 });
  animate(sub, 'riseIn', { duration: 480 });
  animate(desc, 'fadeIn', { duration: 440 });
  animate(chips[0], 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(chips[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(chips[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(startBtn, 'zoomIn', { startMode: 'withPrev', delay: 180, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 360 });
  animate(coverNote, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  animate(coverFlip, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 460 });
  animate(coverFlip, 'hoverLift');
  animate(audioBtn, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(fullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(routePlane, 'float-x', { startMode: 'delay', delay: 2600, duration: 3400 });

  // 关键按钮的悬停、按下与双击反馈
  const startClip = animate(startBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  const audioClip = animate(audioBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  const fullClip = animate(fullBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(startBtn, 'hoverEnter', [act.show('cv-start-tip', 'fade')]);
  interact(startBtn, 'hoverLeave', [act.hide('cv-start-tip', 'fade')]);
  interact(startBtn, 'pressDown', [act.play('cv-start', startClip.id)]);
  interact(startBtn, 'pressUp', [act.stop('cv-start', startClip.id, true)]);
  interact(audioBtn, 'click', [act.audio(AUDIO_CHIME), act.show('cv-audio-tip', 'fade')]);
  interact(audioBtn, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);
  interact(audioBtn, 'pressDown', [act.play('cv-audio', audioClip.id)]);
  interact(audioBtn, 'pressUp', [act.stop('cv-audio', audioClip.id, true)]);
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  interact(fullBtn, 'pressDown', [act.play('cv-full', fullClip.id)]);
  interact(fullBtn, 'pressUp', [act.stop('cv-full', fullClip.id, true)]);
  interact(passCard, 'doubleClick', [act.audio(AUDIO_CHIME), act.show('cv-audio-tip', 'fade')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('cv-start-tip', 'fade'), act.hide('cv-audio-tip', 'fade')]);

  richNotes(p, {
    opening: true,
    minutes: 1,
    script: '欢迎来到「At the Airport」机场出行英语情景课。先带学生看右侧这张示例登机牌：航司 SKYWAY、航班号 EN-2026、目的地 LONDON、登机口 Gate B12、登机时间 08:40、座位 18A（信息为教学示意）。本课共 11 页，约 45 分钟，从词汇、值机对话、安检情景、登机广播到到达与转机，一步一步学会机场出行高频表达。请学生猜一猜 Gate 和 Boarding time 分别是什么意思，再点击右侧翻卡核对「三看」，然后点击「Start your journey」进入词汇登机牌页；也可按 F 键全屏演示、点击「播放提示音」试听课堂提示音，双击登机牌同样会播放提示音。',
    goal: '认识本课主题与登机牌关键字段，明确 11 页学习路线与课堂操作方式。',
    points: [
      '登机牌六个字段：Flight 航班号、Destination 目的地、Gate 登机口、Boarding time 登机时间、Seat 座位、Status 航班状态。',
      '本课路线：词汇登机牌 → 值机对话 → 信息读取 → 安检情景 → 登机与广播 → 行程时间线 → 角色扮演 → 随堂检测 → 到达与转机 → 课堂小结。',
      '操作方式：点击按钮翻页、点击卡片翻面、点击热点看说明；按 F 全屏、按 H 查看小贴士、按 R 重置本页。',
    ],
    question: '登机牌上的 Gate 和 Boarding time 分别是什么意思？',
    answer: 'Gate 是登机口，Boarding time 是开始登机的时间；08:40 开始登机，并不是飞机起飞时间。',
    operation: '点击「播放提示音」试听，双击登机牌卡片也可播放；点击翻卡查看「三看」要点；点击「全屏演示」或按 F 键进入全屏；再点「Start your journey」进入第 2 页。',
    transition: '接下来进入第 2 页「词汇登机牌」，先翻卡认识 6 个高频词，再用连线配对巩固。',
    board: '本课 11 页 · 约 45 分钟；登机牌三看：Flight 航班号 · Gate 登机口 · Boarding time 登机时间。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 词汇登机牌

interface VocabCardSpec {
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  frontTip: string;
  icon: string;
  accent: string;
}

const VOCAB_CARDS: VocabCardSpec[] = [
  {
    word: 'boarding pass', phonetic: '/ˈbɔːdɪŋ pɑːs/', meaning: '登机牌', example: 'Please show your boarding pass.',
    frontTip: '登机凭证\n先核对航班、登机口和时间。', icon: 'tag', accent: C.coral,
  },
  {
    word: 'passport', phonetic: '/ˈpɑːspɔːt/', meaning: '护照', example: 'May I see your passport?',
    frontTip: '出国旅行的身份证明。\n值机和安检都会用到。', icon: 'book', accent: C.mint,
  },
  {
    word: 'gate', phonetic: '/ɡeɪt/', meaning: '登机口', example: 'Boarding starts at Gate B12.',
    frontTip: '登机前在这里等候与排队。\n留意电子屏和广播。', icon: 'flag', accent: C.gold,
  },
  {
    word: 'luggage', phonetic: '/ˈlʌɡɪdʒ/', meaning: '行李', example: 'How much luggage can I check in?',
    frontTip: '托运行李与随身行李。\n超重需要额外付费。', icon: 'briefcase', accent: C.coral,
  },
  {
    word: 'security check', phonetic: '/sɪˈkjʊərəti tʃek/', meaning: '安全检查', example: 'Please go through security check.',
    frontTip: '进入候机区前的安全检查。\n液体和电脑要提前取出。', icon: 'shield', accent: C.mint,
  },
  {
    word: 'departure', phonetic: '/dɪˈpɑːtʃə(r)/', meaning: '出发；离境', example: 'Departure is at 09:10.',
    frontTip: '出发 · 离境。\n机场的出发层叫 Departures。', icon: 'send', accent: C.gold,
  },
];

function buildVocabPage(): Page {
  const p = page(
    'air-vocab', '词汇登机牌',
    { type: 'gradient', color: '#FBF6EC', color2: '#F2E7D5', angle: 150 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('voc-kicker', '词汇登机牌 · WORD BOARDING PASS', C.coralInk, 900);
  const num = pageNum('voc-num', '02 / 11', C.muted);
  const title = pageTitle('voc-title', '六个高频词，翻卡记住它', C.navy);
  const sub = pageSub('voc-sub', '点击卡片翻面：正面英文，背面音标、中文释义与例句；鼠标移入卡片会轻轻上浮。右侧把英文和中文释义配对。', C.body, 1480);

  // 6 张翻转卡：3 列 × 2 行
  const cardGroups: GroupNode[] = VOCAB_CARDS.map((spec, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const flipNode: FlipCardNode = flip({
      id: `voc-flip-${index + 1}`, name: `翻转卡 · ${spec.word}`,
      x: 0, y: 0, width: 320, height: 280, radius: 22, titleSize: 26, bodySize: 18, hint: '点击翻面',
      front: {
        title: spec.word,
        body: `${spec.frontTip}`,
        background: C.paper, color: C.navy, accent: C.coral,
      },
      back: {
        title: spec.word,
        body: `${spec.phonetic}\n${spec.meaning}\n例：${spec.example}`,
        background: C.navy, color: C.cream, accent: spec.accent,
      },
      shadow: shadowLight,
    });
    const cornerIcon = icon({
      id: `voc-card-${index + 1}-icon`, name: `词汇图标 · ${spec.word}`,
      x: 20, y: 216, width: 44, height: 44, icon: spec.icon, color: C.coralInk, strokeWidth: 2.1,
      background: { type: 'solid', color: C.mintSoft }, radius: 13,
    });
    return group([flipNode, cornerIcon], {
      id: `voc-card-${index + 1}`, name: `词汇卡 · ${spec.word}`,
      x: 120 + col * 342, y: 268 + row * 304, width: 320, height: 280,
    });
  });

  // 右侧配对练习：将 4 个英文词汇与中文释义配对
  const matchNode = matching({
    id: 'voc-match', name: '词汇配对练习', x: 1152, y: 268, width: 648, height: 584,
    prompt: '把英文词汇与中文释义配对', leftTitle: 'English', rightTitle: '中文释义',
    pairs: [
      { id: 'voc-pair-1', left: 'boarding pass', right: '登机牌' },
      { id: 'voc-pair-2', left: 'passport', right: '护照' },
      { id: 'voc-pair-3', left: 'gate', right: '登机口' },
      { id: 'voc-pair-4', left: 'luggage', right: '行李' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'quiz_match',
    explanation: 'boarding pass 登机牌；passport 护照；gate 登机口；luggage 行李。',
    correctText: '配对全部正确！', wrongText: '有配对不正确，再检查一下吧。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 20, radius: 16,
    },
  });

  const prevBtn = navBtn({ id: 'voc-prev', label: '上一页', x: 120, width: 200, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.prev()]);
  const nextBtn = navBtn({ id: 'voc-next', label: '下一页：值机对话', x: 1480, width: 320, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-dialogue')]);
  const hint = t({
    id: 'voc-hint', name: '操作提示', x: 348, y: 938, width: 740, height: 38, text: '先翻转 6 张词汇卡，再完成右侧配对练习；点击卡片即可看到背面。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, ...cardGroups, matchNode, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 翻卡依次上浮 → 右侧配对面板 → 底部导航
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  cardGroups.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 500 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
    animate(card, 'hoverLift');
  });
  animate(matchNode, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 260, duration: 460 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 380 });

  // 词汇卡双击播放提示音；下一页按钮加入按下发光反馈
  interact(cardGroups[0], 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(cardGroups[1], 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(matchNode, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);
  const vocabNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('voc-next', vocabNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('voc-next', vocabNextClip.id, true)]);

  richNotes(p, {
    minutes: 4,
    script: '先让学生独立点击 6 张翻转卡片：正面读英文单词，翻到背面看音标、中文释义和例句，重点带读 boarding pass、security check 与 departure 的重音（信息为教学示例）。随后请学生完成右侧 4 组词汇配对，可以两人一组互相报英文、对方说中文。提醒学生注意 gate 和 luggage 的拼写，以及 boarding pass 是由 boarding 和 pass 组成的合成词。拓展环节请学生把 6 个词按「证件—地点—物品—流程」分类，并用 luggage 造一句 How much luggage can I check in?；双击词汇卡或配对面板可以播放提示音，给课堂增加反馈感。',
    goal: '认读并记住 6 个机场高频词，能完成英文与中文释义的连线配对。',
    points: [
      'boarding pass 登机牌、passport 护照：值机、安检、登机都会用到。',
      'gate 登机口、departure 出发；注意 gate 与 luggage 的拼写和重音。',
      'security check 安全检查；液体与电脑要提前取出。',
      'boarding pass 是由 boarding 和 pass 组成的合成词；luggage 为不可数名词。',
    ],
    question: 'boarding pass 和 passport 分别在什么时候用到？',
    answer: '值机时同时出示护照和登机牌；安检与登机时工作人员会说 May I see your passport? / May I see your boarding pass? 两者都要放在随手可取的位置。',
    operation: '点击每张卡片翻面；鼠标移入卡片会上浮；右侧配对先点英文再点中文释义；双击卡片或配对面板播放提示音；完成后点「下一页：值机对话」。',
    transition: '记住词汇后，进入第 3 页值机对话，用三幕情景把这些词串成完整句子。',
    board: 'boarding pass 登机牌 · passport 护照 · gate 登机口 · luggage 行李 · security check 安全检查 · departure 出发。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 值机对话

type DialogueRole = 'staff' | 'you';

interface DialogueTurn {
  role: DialogueRole;
  line: string;
}

interface PatternSpec {
  label: string;
  tip: string;
  note: string;
  color: string;
}

/** 构建一幕对话：4 个对话气泡 + 右侧高频句型热点卡 */
function buildDialogueAct(prefix: string, groupId: string, name: string, visible: boolean, turns: DialogueTurn[], patterns: PatternSpec[]): GroupNode {
  const children: SceneNode[] = [];
  turns.forEach((turn, index) => {
    const rowY = index * 120;
    const isStaff = turn.role === 'staff';
    const bubbleX = isStaff ? 0 : 320;
    const role = t({
      id: `${prefix}-role-${index + 1}`, name: isStaff ? '工作人员角色标签' : '旅客角色标签',
      x: isStaff ? 0 : 760, y: rowY, width: 300, height: 30,
      text: isStaff ? 'STAFF · 工作人员' : 'YOU · 旅客',
      style: { fontSize: 18, fontWeight: 700, color: isStaff ? C.mint : '#FFB4A0', letterSpacing: 2, align: isStaff ? 'left' : 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    });
    const bubble = shape('bubble', {
      id: `${prefix}-bubble-${index + 1}`, name: isStaff ? `工作人员气泡 ${index + 1}` : `旅客气泡 ${index + 1}`,
      x: bubbleX, y: rowY + 30, width: 760, height: 86, radius: 24,
      fill: { type: 'solid', color: isStaff ? C.mintSoft : C.coralSoft },
      stroke: { color: isStaff ? C.mint : C.coral, width: 2, opacity: 0.95 },
      shadow: { enabled: true, color: '#04131D', blur: 16, offsetX: 0, offsetY: 6, opacity: 0.18 },
    });
    const line = t({
      id: `${prefix}-line-${index + 1}`, name: `对话文本 ${index + 1}`,
      x: bubbleX + 24, y: rowY + 36, width: 712, height: 74, text: turn.line,
      style: { fontSize: 23, fontWeight: 500, color: C.navy, lineHeight: 1.35, valign: 'middle', wrap: true },
    });
    children.push(role, bubble, line);
  });

  children.push(
    shape('roundRect', {
      id: `${prefix}-pattern-bg`, name: '高频句型卡片底板', x: 1120, y: 0, width: 560, height: 480, radius: 26,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#D9C9AE', width: 2 }, shadow: { enabled: true, color: '#04131D', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.25 },
    }),
    t({
      id: `${prefix}-pattern-title`, name: '高频句型标题', x: 1152, y: 26, width: 480, height: 40, text: '高频句型 · KEY PATTERNS',
      style: { fontSize: 26, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    t({
      id: `${prefix}-pattern-sub`, name: '高频句型提示', x: 1152, y: 68, width: 480, height: 34, text: '点击热点圆点，查看用法与替换说法。',
      style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  );

  patterns.forEach((pattern, index) => {
    const y = 136 + index * 118;
    children.push(
      hotspot({
        id: `${prefix}-hot-${index + 1}`, name: `高频句型热点 · ${pattern.label}`,
        x: 1152, y, width: 50, height: 50, label: pattern.label, tip: pattern.tip,
        color: pattern.color, labelColor: C.navy, labelPosition: 'right', pulse: true, tipWidth: 320,
      }),
      t({
        id: `${prefix}-pattern-note-${index + 1}`, name: '句型中文提示',
        x: 1152, y: y + 56, width: 480, height: 36, text: pattern.note,
        style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
    );
  });

  return group(children, { id: groupId, name, x: 120, y: 330, width: 1680, height: 500, visible });
}

function buildDialoguePage(): Page {
  const p = page(
    'air-dialogue', '值机对话',
    { type: 'gradient', color: '#0D2436', color2: '#1B4358', angle: 140 },
    { type: 'blinds', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('dlg-kicker', '值机对话 · AT THE CHECK-IN DESK', C.mint, 1000);
  const num = pageNum('dlg-num', '03 / 11', C.onDarkMuted);
  const title = pageTitle('dlg-title', '三幕情景对话：从值机到登机', C.onDark, 1320);
  const sub = pageSub('dlg-sub', '点击上方按钮或按键盘 1 / 2 / 3 切换 值机 / 安检 / 登机 三幕；点击右侧高频句型热点，查看用法与替换说法。', C.onDarkSoft, 1460);

  const tabSpecs = [
    { id: 'dlg-tab-1', label: '值机 Check-in', icon: 'user' },
    { id: 'dlg-tab-2', label: '安检 Security', icon: 'shield' },
    { id: 'dlg-tab-3', label: '登机 Boarding', icon: 'send' },
  ];
  const tabBtns: ButtonNode[] = tabSpecs.map((spec, index) => btn({
    id: spec.id, name: `切换对话 · ${spec.label}`, x: 120 + index * 314, y: 234, width: 290, height: 58,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#173A4C', hoverBackground: '#235069', textColor: C.cream, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.mint, borderWidth: 2, paddingX: 22 },
  }));
  const tabBars: ShapeNode[] = [0, 1, 2].map((index) => shape('roundRect', {
    id: `dlg-bar-${index + 1}`, name: `激活标签指示条 ${index + 1}`,
    x: 140 + index * 314, y: 300, width: 250, height: 6, radius: 3,
    fill: { type: 'solid', color: C.coral }, visible: index === 0,
  }));

  const act1 = buildDialogueAct(
    'dlg-a1', 'dlg-act-1', '第一幕 · 值机 Check-in', true,
    [
      { role: 'staff', line: 'Good morning. May I see your passport? ' },
      { role: 'you', line: "Here you are. I'm checking in for Flight EN-2026." },
      { role: 'staff', line: 'Thank you. Would you like a window seat or an aisle seat?' },
      { role: 'you', line: 'A window seat, please. How many bags can I check in?' },
    ],
    [
      { label: 'Could you repeat that?', tip: '礼貌请求对方重复：Could you repeat that, please? 也可以说 Could you say that again?', note: '请求对方重复 · 礼貌表达', color: C.coral },
      { label: 'Here you are.', tip: '把护照或登机牌递给对方时说 Here you are.；对方常回答 Thank you. 也可以说 Here you go.', note: '递出物品时说 · 对方答 Thank you.', color: C.mintDeep },
      { label: 'Would you like ...?', tip: '询问对方意愿：Would you like a window seat? 回答 Yes, please. / No, thank you.', note: '询问选择 · 回答 Yes, please.', color: C.goldDeep },
    ],
  );

  const act2 = buildDialogueAct(
    'dlg-a2', 'dlg-act-2', '第二幕 · 安检 Security', false,
    [
      { role: 'staff', line: 'Please put your bag on the belt and take off your coat.' },
      { role: 'you', line: 'Sure. Do I need to take out my laptop?' },
      { role: 'staff', line: 'Yes, please. Do you have any liquids in your bag?' },
      { role: 'you', line: 'Only this small bottle. Is it OK?' },
    ],
    [
      { label: 'Please take off ...', tip: '安检常用祈使句：Please take off your coat. 请脱下外套；Please take out your laptop. 请取出笔记本电脑。', note: '安检指令 · 表示“请脱下 / 取出”', color: C.coral },
      { label: 'Do you have any ...?', tip: '询问是否携带某物：Do you have any liquids? 回答 Yes, I do. / No, I don\'t.', note: '询问携带物品 · 回答 Yes, I do.', color: C.mintDeep },
      { label: 'Go ahead, please.', tip: '表示“请往前走 / 请继续”，工作人员常用来示意通过安检。', note: '示意通过 · 请往前走', color: C.goldDeep },
    ],
  );

  const act3 = buildDialogueAct(
    'dlg-a3', 'dlg-act-3', '第三幕 · 登机 Boarding', false,
    [
      { role: 'staff', line: 'May I see your boarding pass and passport?' },
      { role: 'you', line: 'Here you are. Could you tell me where Seat 18A is?' },
      { role: 'staff', line: 'Of course. Go straight and turn left. Enjoy your flight!' },
      { role: 'you', line: 'Thank you very much!' },
    ],
    [
      { label: 'May I see ...?', tip: '工作人员礼貌请求出示证件：May I see your boarding pass? 回答 Here you are.', note: '请求出示证件 · 回答 Here you are.', color: C.coral },
      { label: 'Could you tell me ...?', tip: '礼貌问路：Could you tell me where Seat 18A is? 也可以说 Where is Gate B12, please?', note: '礼貌问路 · 询问座位或登机口', color: C.mintDeep },
      { label: 'Enjoy your flight!', tip: '祝您旅途愉快！回答 Thank you! 也可以说 You too!', note: '登机祝福 · 回答 Thank you!', color: C.goldDeep },
    ],
  );

  // 三幕标签切换：显示对应幕，隐藏其余两幕并同步激活指示条
  tabBtns.forEach((tab, index) => {
    const actions = [];
    for (let i = 0; i < 3; i += 1) {
      actions.push(i === index ? act.show(`dlg-act-${i + 1}`, 'rise') : act.hide(`dlg-act-${i + 1}`, 'fade'));
      actions.push(i === index ? act.show(`dlg-bar-${i + 1}`, 'none') : act.hide(`dlg-bar-${i + 1}`, 'none'));
    }
    interact(tab, 'click', actions);
    animate(tab, 'pop');
  });

  const prevBtn = navBtn({ id: 'dlg-prev', label: '上一页：词汇', x: 120, y: 928, width: 250, icon: 'arrowLeft', tone: 'darkGhost' });
  interact(prevBtn, 'click', [act.prev()]);
  const nextBtn = navBtn({ id: 'dlg-next', label: '下一页：读懂登机牌', x: 1470, y: 928, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-info')]);
  const hint = t({
    id: 'dlg-hint', name: '操作提示', x: 420, y: 944, width: 980, height: 38, text: '切换三幕，分角色朗读对话；点击右侧热点可查看句型用法与替换说法。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, ...tabBtns, ...tabBars, act1, act2, act3, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 三幕标签 → 第一幕对话 → 底部导航
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn', { duration: 420 });
  tabBtns.forEach((tab, index) => {
    if (index === 0) animate(tab, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 460 });
    else animate(tab, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 460 });
  });
  animate(act1, 'riseIn', { startMode: 'withPrev', delay: 170, duration: 600 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 240, duration: 460 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 380 });

  // 键盘 1 / 2 / 3 快速切换三幕；下一页按钮加入按下发光反馈
  const dlgSwitch = (index: number): Action[] => {
    const list: Action[] = [];
    for (let i = 0; i < 3; i += 1) {
      list.push(i === index ? act.show(`dlg-act-${i + 1}`, 'rise') : act.hide(`dlg-act-${i + 1}`, 'fade'));
      list.push(i === index ? act.show(`dlg-bar-${i + 1}`, 'none') : act.hide(`dlg-bar-${i + 1}`, 'none'));
    }
    return list;
  };
  interact(p, 'keyDown', dlgSwitch(0), { key: '1' });
  interact(p, 'keyDown', dlgSwitch(1), { key: '2' });
  interact(p, 'keyDown', dlgSwitch(2), { key: '3' });
  const dlgNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('dlg-next', dlgNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('dlg-next', dlgNextClip.id, true)]);

  richNotes(p, {
    minutes: 5,
    script: '本页用上方三个标签或键盘 1 / 2 / 3 切换值机、安检、登机三幕。第一幕值机对话重点操练 May I see your passport? 与 Here you are.，并请学生注意 Could you repeat that? 的礼貌请求；第二幕安检重点听祈使句 Please take off... / Please take out...；第三幕登机重点练习 May I see your boarding pass? 与问路句型 Could you tell me where...?。每幕右侧都有三个热点，分别展示高频句型、用法说明和替换说法，建议先两人分角色朗读，再点击热点核对。可请一组学生上台，一人演旅客、一人演工作人员，把三幕连起来表演；教师提示学生留意 STAFF 与 YOU 的气泡颜色，跟读升调与礼貌语气。',
    goal: '能在值机、安检、登机三幕情景中分角色朗读并运用高频句型完成简单应答。',
    points: [
      '值机：May I see your passport? / Would you like a window seat or an aisle seat? / Here you are.',
      '安检祈使句：Please put your bag on the belt. / Please take off your coat. / Please take out your laptop.',
      '登机与问路：May I see your boarding pass? / Could you tell me where Seat 18A is? / Enjoy your flight!',
      '礼貌请求重复：Could you repeat that, please? 也可以说 Could you say that again?',
    ],
    question: '如果没听清工作人员的问题，可以怎么礼貌地请对方重复？',
    answer: 'Could you repeat that, please? 或 Could you say that again? 对方通常会放慢语速再说一遍。',
    operation: '点击上方三幕按钮或按 1 / 2 / 3 切换；每幕右侧 3 个热点可点击查看句型用法与替换说法；分角色朗读后点击「下一页：读懂登机牌」。',
    transition: '对话里出现了航班号、登机口、登机时间与座位，接下来到第 4 页把这些信息读明白。',
    board: 'Could you repeat that? · Here you are. · Would you like ...? · Please take off / take out · May I see ...? · Enjoy your flight!',
  });
  return p;
}

// ---------------------------------------------------------------- 04 信息读取

function buildInfoPage(): Page {
  const p = page(
    'air-info', '信息读取',
    { type: 'gradient', color: '#FAF4E9', color2: '#EFE2CE', angle: 150 },
    { type: 'slideLeft', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('info-kicker', '信息读取 · READ YOUR BOARDING PASS', C.coralInk, 1000);
  const num = pageNum('info-num', '04 / 11', C.muted);
  const title = pageTitle('info-title', '读懂登机牌：6 个关键信息', C.navy, 1320);
  const sub = pageSub('info-sub', '把表格和登机牌对照着读：先看航班号和目的地，再核对登机口、登机时间、座位与状态。', C.body, 1420);

  const boardTable = table({
    id: 'info-table', name: '登机牌信息表', x: 120, y: 250, width: 880, height: 434,
    columns: ['Field 信息项', 'Details 内容', '核对提示'],
    rows: [
      ['Flight 航班号', 'EN-2026', '认准航司与航班号'],
      ['Destination 目的地', 'LONDON (LHR)', '希思罗机场 · 直飞'],
      ['Gate 登机口', 'B12', '留意临时变更广播'],
      ['Boarding time 登机时间', '08:40', '提前 30 分钟到达'],
      ['Seat 座位', '18A', '靠窗 · 对号入座'],
      ['Status 状态', 'ON TIME', '准时 · 留意广播'],
    ],
    columnWeights: [1.45, 1.05, 1.35],
    style: {
      headerBg: C.navy, headerColor: C.cream, rowBg: C.paper, altRowBg: '#F6EEE0',
      borderColor: C.line, borderWidth: 1, textColor: C.ink, fontSize: 21, headerFontSize: 21,
      paddingX: 20, rowHeight: 62, headerHeight: 62, radius: 20, align: 'left',
    },
    shadow: shadowLight,
  });

  // 四个热点：分别对准航班号、登机口、登机时间、座位四行
  const hotspots = [
    {
      id: 'info-hot-1', x: 1014, y: 318, label: '数字 · 航班 EN-2026', color: C.coral,
      tip: 'Flight 是航班号，EN-2026 中的字母代表航司，数字是具体航班。值与登机牌、屏幕核对一致，避免走错柜台。',
    },
    {
      id: 'info-hot-2', x: 1014, y: 442, label: '登机口 · Gate B12', color: C.mintDeep,
      tip: 'Gate 是登机口，B12 表示 B 区 12 号登机口。登机口有时会临时变更，请以机场大屏和广播为准。',
    },
    {
      id: 'info-hot-3', x: 1014, y: 504, label: '时间 · 08:40 登机', color: C.goldDeep,
      tip: 'Boarding time 08:40 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，预留安检与步行时间。',
    },
    {
      id: 'info-hot-4', x: 1014, y: 566, label: '座位 · Seat 18A', color: C.coral,
      tip: 'Seat 是座位号，18A 表示第 18 排 A 座，通常靠窗。登机后按排号与字母对号入座即可。',
    },
  ].map((spec) => hotspot({
    id: spec.id, name: `热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 50, height: 50,
    label: spec.label, tip: spec.tip, color: spec.color, labelColor: C.navy, labelPosition: 'right', pulse: true, tipWidth: 320,
  }));

  // 右侧标签页：出行提醒
  const tipsTabs = tabs({
    id: 'info-tabs', name: '出行提醒标签页', x: 1320, y: 250, width: 480, height: 562,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'info-tab-1', label: '证件', icon: 'shield', title: '证件：护照 + 登机牌',
        body: '护照用来核对身份，登机牌记录航班、登机口与座位。两者放在随手可取的位置，值机、安检和登机都会用到。',
      },
      {
        id: 'info-tab-2', label: '时间', icon: 'clock', title: '时间：登机别卡点',
        body: 'Boarding time 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，并预留安检与步行时间。',
      },
      {
        id: 'info-tab-3', label: '登机口', icon: 'flag', title: '登机口：看清 B12',
        body: 'Gate B12 中的字母与数字都要核对。到达登机口后先看屏幕确认航班号 EN-2026，再排队出示登机牌。',
      },
    ],
    style: {
      accent: C.navy, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 20, titleSize: 25, tabSize: 20,
    },
  });

  // 左下总结条：把 6 项信息读成一句英文
  const summaryBand = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1160, height: 102, radius: 22, fill: { type: 'solid', color: C.navy }, shadow: shadowNavy }),
      icon({ id: 'info-band-icon', name: '总结条图标', x: 28, y: 29, width: 44, height: 44, icon: 'message', color: C.mint, strokeWidth: 2.1 }),
      t({
        id: 'info-band-label', name: '总结条标签', x: 90, y: 8, width: 500, height: 30, text: '一句话读登机牌',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'info-band-sentence', name: '总结条英文句', x: 90, y: 42, width: 1040, height: 44,
        text: 'Flight EN-2026 to London boards at Gate B12 at 08:40 — seat 18A.',
        style: { fontSize: 23, fontWeight: 600, color: C.cream, valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
    ],
    { id: 'info-band', name: '一句话读登机牌', x: 120, y: 712, width: 1160, height: 102 },
  );

  const footnote = t({
    id: 'info-note', name: '数据说明', x: 122, y: 824, width: 700, height: 34, text: '示例登机牌 · 航班、时间与座位信息均为教学示意。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const prevBtn = navBtn({ id: 'info-prev', label: '上一页：值机对话', x: 120, y: 918, width: 280, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-dialogue')]);
  const nextBtn = navBtn({ id: 'info-next', label: '下一页：安检情景', x: 1470, y: 918, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-security')]);
  const hint = t({
    id: 'info-hint', name: '操作提示', x: 430, y: 936, width: 980, height: 38, text: '点击右侧标签查看出行提醒，点击圆点热点核对关键字段；读完后进入下一页安检情景。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, boardTable, ...hotspots, tipsTabs, summaryBand, footnote, prevBtn, nextBtn, hint);

  // 热点点击时手动播放弹性动画，同时保留内置提示气泡
  hotspots.forEach((hot) => {
    animate(hot, 'pulse', { trigger: 'manual' });
    interact(hot, 'click', [act.play(hot.id)]);
  });
  interact(hotspots[0], 'doubleClick', [act.audio(AUDIO_CHIME)]);

  // 入场节奏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(boardTable, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(hotspots[0], 'zoomIn', { startMode: 'withPrev', delay: 430, duration: 380 });
  animate(hotspots[1], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(hotspots[2], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(hotspots[3], 'zoomIn', { startMode: 'withPrev', delay: 90, duration: 380 });
  animate(tipsTabs, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(summaryBand, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 520 });
  animate(footnote, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 340 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 280, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  const infoNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('info-next', infoNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('info-next', infoNextClip.id, true)]);

  richNotes(p, {
    minutes: 4,
    script: '先带学生逐行读表格：Flight EN-2026 是航班号，Destination LONDON (LHR) 是目的地，Gate B12 是登机口，Boarding time 08:40 是开始登机的时间，Seat 18A 是座位，Status ON TIME 表示准点（信息为教学示例）。然后依次点击四个热点，强调数字、登机口与时间三项最容易出错：登机口可能临时变更，Boarding time 不是起飞时间，座位要按排号和字母对号入座。最后齐读左下方英文总结句 Flight EN-2026 to London boards at Gate B12 at 08:40 — seat 18A，再请学生切换右侧三个标签，用中文复述自己出行前会检查什么；双击任一热点可试听提示音。',
    goal: '能读懂登机牌上的 6 项关键信息，并用一句完整英文读出航班、登机口、时间与座位。',
    points: [
      'Flight 航班号 EN-2026；Destination 目的地 LONDON（LHR 希思罗机场）。',
      'Gate 登机口 B12；登机口可能临时变更，以机场大屏和广播为准。',
      'Boarding time 08:40 是开始登机的时间，不是起飞时间，建议提前约 30 分钟到达登机口。',
      'Seat 18A 是第 18 排 A 座（靠窗）；Status ON TIME 表示准点。',
    ],
    question: '登机牌上最容易读错的三个字段是什么？为什么？',
    answer: '登机口 Gate、登机时间 Boarding time 与座位 Seat。登机口会临时变更；Boarding time 不是起飞时间；座位要区分排号与字母。',
    operation: '点击右侧三个标签切换出行提醒；点击四个热点弹出版块说明，双击热点播放提示音；完成后点「下一页：安检情景」或下一页按钮。',
    transition: '读明白登机牌后，进入第 5 页「安检情景」，把证件与随身物品准备好，顺利通过安检。',
    board: 'Flight EN-2026 · Destination LONDON (LHR) · Gate B12 · Boarding 08:40 · Seat 18A · Status ON TIME。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 行程时间线

function buildTimelinePage(): Page {
  const p = page(
    'air-timeline', '行程时间线',
    { type: 'gradient', color: '#0C2832', color2: '#1A464C', angle: 150 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('tl-kicker', '行程时间线 · YOUR AIRPORT JOURNEY', C.mint, 1000);
  const num = pageNum('tl-num', '07 / 11', C.onDarkMuted);
  const title = pageTitle('tl-title', '机场四步走：从值机到登机', C.onDark, 1320);
  const sub = pageSub('tl-sub', '用 First / Then / After that / Finally 把四个步骤串成一段行程；完成口语打卡，进度条会一步步前进。', C.onDarkSoft, 1450);

  const journeyStepper = stepper({
    id: 'tl-stepper', name: '机场行程步骤条', x: 120, y: 228, width: 1680, height: 196,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'tl-step-1', title: 'First · Check in', desc: '出示护照与登机牌，托运行李', icon: 'edit' },
      { id: 'tl-step-2', title: 'Then · Security', desc: '排队安检，取出电脑和液体', icon: 'shield' },
      { id: 'tl-step-3', title: 'After that · Gate', desc: '到登机口等候，留意广播', icon: 'clock' },
      { id: 'tl-step-4', title: 'Finally · Board', desc: '听到广播后排队登机', icon: 'send' },
    ],
    style: {
      accent: C.coral, doneColor: C.mint, lineColor: '#345C66', titleColor: C.onDark, descColor: '#A9C6CF',
      cardBg: '#12323D', borderColor: '#2E5762', titleSize: 21, descSize: 16, radius: 18,
    },
  });

  const stepSpecs = [
    {
      en: 'First, check in', zh: '出示护照和登机牌，办理值机并托运行李。', phrase: '值机柜台 · Check-in desk',
      icon: 'edit', accent: C.coral,
    },
    {
      en: 'Then, security', zh: '排队安检，取出电脑和液体，脱掉外套。', phrase: '安检口 · Security',
      icon: 'shield', accent: C.mint,
    },
    {
      en: 'After that, wait', zh: '在登机口等候，留意广播和屏幕信息。', phrase: '登机口 · Gate B12',
      icon: 'clock', accent: C.gold,
    },
    {
      en: 'Finally, board', zh: '听到广播后排队，出示登机牌登机。', phrase: '登机 · Boarding',
      icon: 'send', accent: '#FF9B82',
    },
  ];

  const stepCards = stepSpecs.map((spec, index) => group([
    shape('roundRect', {
      x: 0, y: 0, width: 372, height: 250, radius: 24,
      fill: { type: 'solid', color: C.navyMid }, stroke: { color: C.lineDark, width: 1.5 },
      shadow: { enabled: true, color: '#03121B', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.28 },
    }),
    t({
      id: `tl-card-${index + 1}-step`, name: `步骤编号 ${index + 1}`, x: 26, y: 16, width: 200, height: 30, text: `STEP 0${index + 1}`,
      style: { fontSize: 18, fontWeight: 700, color: C.coral, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    icon({
      id: `tl-card-${index + 1}-icon`, name: `步骤图标 ${index + 1}`, x: 292, y: 16, width: 54, height: 54,
      icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 16,
    }),
    t({
      id: `tl-card-${index + 1}-title`, name: `步骤英文 ${index + 1}`, x: 26, y: 54, width: 320, height: 44, text: spec.en,
      style: { fontSize: 30, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.25, wrap: false },
    }),
    shape('rect', { id: `tl-card-${index + 1}-line`, name: '步骤强调线', x: 26, y: 108, width: 48, height: 4, radius: 2, fill: { type: 'solid', color: spec.accent } }),
    t({
      id: `tl-card-${index + 1}-desc`, name: `步骤说明 ${index + 1}`, x: 26, y: 122, width: 320, height: 84, text: spec.zh,
      style: { fontSize: 20, fontWeight: 400, color: '#C3D8DF', lineHeight: 1.6, wrap: true },
    }),
    t({
      id: `tl-card-${index + 1}-phrase`, name: `场景短语 ${index + 1}`, x: 26, y: 212, width: 320, height: 32, text: spec.phrase,
      style: { fontSize: 18, fontWeight: 600, color: spec.accent, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
  ], {
    id: `tl-card-${index + 1}`, name: `行程步骤卡 ${index + 1}`, x: 120 + index * 436, y: 438, width: 372, height: 250,
  }));

  const chevrons: ShapeNode[] = [0, 1, 2].map((index) => shape('chevron', {
    id: `tl-chev-${index + 1}`, name: `步骤连接箭头 ${index + 1}`,
    x: 506 + index * 436, y: 539, width: 36, height: 48,
    fill: { type: 'solid', color: C.mint, opacity: 0.85 },
  }));

  // 口语打卡面板：进度条 / 数值 / 四个顺序按钮 / 完成提示
  const tickIcons = [0, 1, 2, 3].map((index) => icon({
    id: `tl-tick-${index + 1}`, name: `口语打卡对勾 ${index + 1}`, x: 1120 + index * 44, y: 22, width: 36, height: 36,
    icon: 'check', color: '#FFFFFF', strokeWidth: 2.4, background: { type: 'solid', color: C.mintDeep }, radius: 18, visible: false,
  }));

  const progressBars = [20, 40, 60, 80, 100].map((value) => progress({
    id: `tl-pg-${value}`, name: `口语任务进度 ${value}%`, x: 460, y: 62, width: 600, height: 28,
    value, orientation: 'horizontal', trackColor: '#234754', fillColor: C.coral, fillColor2: '#FFB199',
    radius: 14, showLabel: true, labelColor: C.cream, fontSize: 22, labelPosition: 'right', visible: value === 20,
  }));

  const speakButtons = [
    { label: '打卡 1 · First, check in' },
    { label: '打卡 2 · Then, security' },
    { label: '打卡 3 · After that, gate' },
    { label: '打卡 4 · Finally, board' },
  ].map((spec, index) => btn({
    id: `tl-btn-${index + 1}`, name: `口语打卡按钮 ${index + 1}`, x: 1120, y: 84, width: 520, height: 64,
    label: spec.label, icon: 'check', iconPosition: 'left', hoverEffect: 'lift', visible: index === 0,
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 23, fontWeight: 700, radius: 32, borderColor: C.coral, borderWidth: 0, paddingX: 24 },
  }));

  const speakDone = t({
    id: 'tl-speak-done', name: '口语任务完成提示', x: 1120, y: 84, width: 520, height: 64, visible: false,
    text: '四步打卡完成！口语任务通关',
    style: { fontSize: 24, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.mint }, padding: 8, radius: 32,
  });

  // 顺序打卡：每次 addVar +20，切换进度条并显示对勾与下一步按钮
  speakButtons.forEach((button, index) => {
    const currentValue = [20, 40, 60, 80][index];
    const nextValue = [40, 60, 80, 100][index];
    const actions = [
      act.audio(AUDIO_CHIME),
      act.addVar('speak_done', '20'),
      act.hide(`tl-pg-${currentValue}`, 'fade'),
      act.show(`tl-pg-${nextValue}`, 'fade'),
      act.hide(`tl-btn-${index + 1}`, 'none'),
      act.show(`tl-tick-${index + 1}`, 'pop'),
    ];
    if (index < 3) actions.push(act.show(`tl-btn-${index + 2}`, 'fade'));
    else actions.push(act.show('tl-speak-done', 'pop'), act.audio(AUDIO_SUCCESS));
    interact(button, 'click', actions);
  });

  const progressPanel = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 1680, height: 176, radius: 24,
        fill: { type: 'solid', color: '#102E39' }, stroke: { color: C.lineDark, width: 1.5 },
      }),
      t({
        id: 'tl-progress-label', name: '进度面板标题', x: 32, y: 14, width: 480, height: 32, text: '口语任务完成度 · SPEAKING PROGRESS',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'tl-speak-value', name: '口语完成度数值', x: 32, y: 48, width: 400, height: 64, text: '{{speak_done}}%',
        style: { fontSize: 44, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'tl-speak-caption', name: '口语进度说明', x: 32, y: 116, width: 400, height: 34, text: '每步打卡 +20%，完成四步满分',
        style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...progressBars,
      t({
        id: 'tl-progress-note', name: '进度条下方说明', x: 460, y: 112, width: 640, height: 34, text: '当前进度：{{speak_done}} / 100 · 完成全部 4 步获得口语满分',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...tickIcons,
      t({
        id: 'tl-tick-caption', name: '打卡提示', x: 1304, y: 22, width: 352, height: 36, text: '依次打卡，每步 +20%',
        style: { fontSize: 20, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      ...speakButtons,
      speakDone,
    ],
    { id: 'tl-progress', name: '口语任务打卡面板', x: 120, y: 708, width: 1680, height: 176 },
  );

  const prevBtn = navBtn({ id: 'tl-prev', label: '上一页：登机与广播', x: 120, y: 922, width: 280, icon: 'arrowLeft', tone: 'darkGhost' });
  interact(prevBtn, 'click', [act.goto('air-boarding')]);
  const nextBtn = navBtn({ id: 'tl-next', label: '下一页：角色扮演', x: 1470, y: 922, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-roleplay')]);
  const hint = t({
    id: 'tl-hint', name: '操作提示', x: 430, y: 938, width: 1000, height: 38, text: '按顺序打卡四步口语任务，看看进度条能走到多少；打卡完成后进入角色扮演。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 每次进入本页重置口语进度变量，与初始进度条保持一致
  interact(p, 'pageEnter', [act.setVar('speak_done', '20')]);

  add(p, kicker, num, title, sub, journeyStepper, ...stepCards, ...chevrons, progressPanel, prevBtn, nextBtn, hint);

  // 入场节奏：标题 → 步骤条 → 四张步骤卡 → 连接箭头 → 打卡面板 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(journeyStepper, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(stepCards[0], 'riseIn', { duration: 500 });
  animate(stepCards[1], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(stepCards[2], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(stepCards[3], 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  animate(chevrons[0], 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(chevrons[1], 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(chevrons[2], 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(progressPanel, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 260, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  const timelineNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('tl-next', timelineNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('tl-next', timelineNextClip.id, true)]);

  richNotes(p, {
    minutes: 4,
    script: '先带学生看顶部步骤条，用 First、Then、After that、Finally 四个顺序词把机场流程串起来：First, check in → Then, security → After that, wait at the gate → Finally, board the plane。接着请学生逐张朗读四张步骤卡下方的英文，并用自己的话补一句细节。然后在下方口语打卡面板依次点击四个按钮，每点击一次 speak_done 变量 +20、进度条前进一段并播放提示音，可请四位学生各完成一步；进度到 100% 时会出现通关提示并播放通关音效。最后让学生两人一组，用四个顺序词复述完整行程，并和上一页听到的广播句式 Now boarding at Gate B12 连起来说一遍。',
    goal: '能用 First / Then / After that / Finally 四个顺序词完整复述机场四步流程，并完成口语打卡。',
    points: [
      'First, check in：出示护照与登机牌，办理值机并托运行李。',
      'Then, security：排队安检，取出电脑和液体，脱掉外套。',
      'After that, wait：在登机口等候，留意广播和屏幕信息。',
      'Finally, board：听到广播后排队，出示登机牌登机。',
      'speak_done 变量从 20 开始，每步 +20，四步完成到 100%。',
    ],
    question: '用四个顺序词，把从值机到登机的过程连成一段话。',
    answer: 'First, check in. Then, go through security. After that, wait at the gate. Finally, board the plane.',
    operation: '点击步骤条或四张步骤卡复习；在下方依次点击 4 个打卡按钮，每步 +20%，可请四位学生接力完成；完成后点击「下一页：角色扮演」。',
    transition: '流程清楚后，进入第 8 页「角色扮演挑战」，把四步变成真实对话并限时完成。',
    board: 'First, check in → Then, security → After that, wait at the gate → Finally, board the plane。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 角色扮演挑战

interface RoleTaskSpec {
  id: number;
  buttonLabel: string;
  zhTitle: string;
  desc: string;
  icon: string;
  tint: string;
  iconColor: string;
  btnBg: string;
  btnHover: string;
  btnText: string;
  btnBorder: string;
}

const ROLE_TASKS: RoleTaskSpec[] = [
  {
    id: 1, buttonLabel: 'Show passport', zhTitle: '出示护照', desc: '向工作人员出示护照和登机牌，说 Here you are.',
    icon: 'user', tint: C.coralSoft, iconColor: C.coralInk, btnBg: C.coral, btnHover: C.coralHover, btnText: '#FFFFFF', btnBorder: C.coral,
  },
  {
    id: 2, buttonLabel: 'Check in luggage', zhTitle: '托运行李', desc: '把行李放到传送带上，回答工作人员的问题。',
    icon: 'briefcase', tint: C.mintSoft, iconColor: C.mintDeep, btnBg: C.mintDeep, btnHover: '#27A88E', btnText: '#FFFFFF', btnBorder: C.mintDeep,
  },
  {
    id: 3, buttonLabel: 'Answer questions', zhTitle: '回答问题', desc: '听清安检与登机口的问题，并礼貌作答。',
    icon: 'message', tint: C.goldSoft, iconColor: C.goldDeep, btnBg: C.gold, btnHover: '#FFD36B', btnText: C.navy, btnBorder: C.gold,
  },
  {
    id: 4, buttonLabel: 'Board the plane', zhTitle: '登机出发', desc: '出示登机牌，找到座位，说 Enjoy your flight!',
    icon: 'send', tint: '#DCE8EF', iconColor: C.navy, btnBg: C.navy, btnHover: '#1E425B', btnText: C.cream, btnBorder: C.navy,
  },
];

function buildRoleplayPage(): Page {
  const p = page(
    'air-roleplay', '角色扮演挑战',
    { type: 'gradient', color: '#FFF6EE', color2: '#FBE3D4', angle: 150 },
    { type: 'zoom', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('rp-kicker', '角色扮演 · ROLE PLAY CHALLENGE', C.coralInk, 1000);
  const num = pageNum('rp-num', '08 / 11', C.muted);
  const title = pageTitle('rp-title', '轮到你了：4 个登机任务挑战', C.navy, 1300);
  const sub = pageSub('rp-sub', '点击任务按钮完成挑战；每完成一项，已完成数 +1。全部完成即可领取起飞徽章。', C.body, 1250);

  const countdown = timer({
    id: 'rp-timer', name: '90 秒挑战倒计时', x: 1460, y: 108, width: 340, height: 136,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.cream, bg: C.navy, borderColor: C.coral, accent: C.mint, fontSize: 40, radius: 24 },
  });
  const timerHint = t({
    id: 'rp-timer-hint', name: '计时器说明', x: 1460, y: 248, width: 340, height: 34, text: '限时 90 秒 · 点击开始计时',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 4 张任务卡
  const taskCards: GroupNode[] = ROLE_TASKS.map((task) => {
    const index = task.id - 1;
    const cardChildren: SceneNode[] = [
      shape('roundRect', {
        x: 0, y: 0, width: 390, height: 286, radius: 24,
        fill: { type: 'solid', color: '#FFFDF9' }, stroke: { color: '#EAD6C4', width: 1.5 }, shadow: shadowLight,
      }),
      icon({
        id: `rp-icon-${task.id}`, name: `任务图标 ${task.id}`, x: 24, y: 24, width: 60, height: 60,
        icon: task.icon, color: task.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: task.tint }, radius: 19,
      }),
      t({
        id: `rp-tasknum-${task.id}`, name: `任务编号 ${task.id}`, x: 104, y: 20, width: 170, height: 28, text: `TASK 0${task.id}`,
        style: { fontSize: 18, fontWeight: 700, color: C.coralInk, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: `rp-taskzh-${task.id}`, name: `任务中文小标 ${task.id}`, x: 104, y: 50, width: 170, height: 28, text: `任务${['一', '二', '三', '四'][index]}`,
        style: { fontSize: 18, fontWeight: 600, color: C.muted, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: `rp-title-${task.id}`, name: `任务标题 ${task.id}`, x: 28, y: 92, width: 334, height: 44, text: task.zhTitle,
        style: { fontSize: 28, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
      }),
      t({
        id: `rp-desc-${task.id}`, name: `任务说明 ${task.id}`, x: 28, y: 140, width: 334, height: 74, text: task.desc,
        style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.45, wrap: true },
      }),
      btn({
        id: `rp-btn-${task.id}`, name: `完成任务按钮 ${task.id}`, x: 28, y: 218, width: 334, height: 52,
        label: task.buttonLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
        style: { background: task.btnBg, hoverBackground: task.btnHover, textColor: task.btnText, fontSize: 22, fontWeight: 700, radius: 26, borderColor: task.btnBorder, borderWidth: 0, paddingX: 20 },
      }),
      t({
        id: `rp-done-${task.id}`, name: `完成状态 ${task.id}`, x: 28, y: 218, width: 334, height: 52, visible: false,
        text: '已完成 · Done',
        style: { fontSize: 22, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
        background: { type: 'solid', color: C.mintSoft }, padding: 6, radius: 26,
      }),
      icon({
        id: `rp-check-${task.id}`, name: `打勾状态 ${task.id}`, x: 316, y: 24, width: 48, height: 48, visible: false,
        icon: 'check', color: '#FFFFFF', strokeWidth: 2.4, background: { type: 'solid', color: C.mintDeep }, radius: 24,
      }),
    ];
    return group(cardChildren, {
      id: `rp-card-${task.id}`, name: `任务卡 ${task.id} · ${task.zhTitle}`,
      x: 120 + index * 426, y: 292, width: 390, height: 286,
    });
  });

  // 进度面板：动态计数文本 + 4 段进度格 + 检查按钮
  const segmentBases: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `rp-seg-base-${index + 1}`, name: `进度格底槽 ${index + 1}`, x: 560 + index * 138, y: 56, width: 120, height: 22, radius: 11,
    fill: { type: 'solid', color: '#244856' },
  }));
  const segmentFills: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `rp-seg-${index + 1}`, name: `进度格点亮 ${index + 1}`, x: 560 + index * 138, y: 56, width: 120, height: 22, radius: 11,
    fill: { type: 'solid', color: C.mint }, visible: false,
  }));
  const checkBtn = btn({
    id: 'rp-check-btn', name: '检查完成度按钮', x: 1300, y: 42, width: 340, height: 60,
    label: '检查完成度', icon: 'check', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.mint, hoverBackground: '#9BE6D4', textColor: C.navy, fontSize: 24, fontWeight: 700, radius: 30, borderColor: C.mint, borderWidth: 0, paddingX: 26 },
  });
  // 用两个条件交互分别处理“已完成 4 项”和“尚未完成”
  interact(checkBtn, 'click', [act.show('rp-badge', 'pop'), act.hide('rp-reminder', 'none'), act.audio(AUDIO_SUCCESS)], { condition: when('tasks_done', 'gte', '4') });
  interact(checkBtn, 'click', [act.show('rp-reminder', 'rise'), act.hide('rp-badge', 'fade'), act.audio(AUDIO_CHIME)], { condition: when('tasks_done', 'lt', '4') });

  const progressPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1680, height: 148, radius: 24, fill: { type: 'solid', color: C.navy }, shadow: shadowNavy }),
      t({
        id: 'rp-progress-label', name: '挑战进度标题', x: 32, y: 14, width: 420, height: 32, text: '挑战进度 · CHALLENGE PROGRESS',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'rp-count', name: '已完成任务数', x: 32, y: 48, width: 520, height: 60, text: '已完成 {{tasks_done}} / 4',
        style: { fontSize: 36, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      ...segmentBases,
      ...segmentFills,
      t({
        id: 'rp-seg-caption', name: '进度格说明', x: 560, y: 86, width: 620, height: 34, text: '每完成一项任务，进度点亮一格；全部点亮后检查完成度。',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
      }),
      checkBtn,
      t({
        id: 'rp-check-hint', name: '检查按钮提示', x: 1300, y: 106, width: 350, height: 34, text: '全部完成即可领取起飞徽章',
        style: { fontSize: 20, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false },
      }),
    ],
    { id: 'rp-progress', name: '挑战进度面板', x: 120, y: 606, width: 1680, height: 148 },
  );

  // 底部说明、徽章与未完成提醒
  const bottomHint = t({
    id: 'rp-bottom-hint', name: '底部提示', x: 120, y: 782, width: 690, height: 76,
    text: '完成 4 项任务后，点击「检查完成度」领取起飞徽章；也可以点「重新挑战」再来一次。',
    style: { fontSize: 20, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true },
  });

  const badge = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 800, height: 86, radius: 43,
        fill: { type: 'solid', color: C.mint }, stroke: { color: C.mintDeep, width: 2 },
        shadow: { enabled: true, color: '#0B4D3E', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.25 },
      }),
      icon({ id: 'rp-badge-icon', name: '徽章纸飞机', x: 28, y: 21, width: 44, height: 44, icon: 'send', color: C.navy, strokeWidth: 2.2 }),
      shape('star', { id: 'rp-badge-star', name: '徽章星形', x: 86, y: 29, width: 28, height: 28, sides: 5, innerRadius: 0.45, fill: { type: 'solid', color: C.navy } }),
      t({
        id: 'rp-badge-text', name: '起飞徽章文案', x: 132, y: 20, width: 630, height: 48, text: 'Ready for take-off! 准备起飞！',
        style: { fontSize: 32, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false },
      }),
    ],
    { id: 'rp-badge', name: 'Ready for take-off 徽章', x: 840, y: 772, width: 800, height: 86, visible: false },
  );

  const reminder = t({
    id: 'rp-reminder', name: '未完成提醒', x: 840, y: 790, width: 800, height: 50, visible: false,
    text: '还有任务未完成，继续加油！',
    style: { fontSize: 24, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.coralPale }, padding: 8, radius: 25,
  });

  // 每个任务按钮：计数 +1、打勾、点亮进度格，并在全部完成后尝试立即显示徽章
  taskCards.forEach((card, index) => {
    const task = ROLE_TASKS[index];
    const button = card.children.find((child) => child.id === `rp-btn-${task.id}`) as ButtonNode;
    interact(button, 'click', [
      act.audio(AUDIO_CHIME),
      act.addVar('tasks_done', '1'),
      act.hide(`rp-btn-${task.id}`, 'none'),
      act.show(`rp-check-${task.id}`, 'pop'),
      act.show(`rp-done-${task.id}`, 'fade'),
      act.show(`rp-seg-${task.id}`, 'fade'),
      act.wait(120),
      act.branch(
        when('tasks_done', 'gte', '4'),
        [act.show('rp-badge', 'pop'), act.hide('rp-reminder', 'none'), act.audio(AUDIO_SUCCESS)],
        [],
      ),
    ]);
  });

  const prevBtn = navBtn({ id: 'rp-prev', label: '上一页：时间线', x: 120, y: 920, width: 240, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-timeline')]);
  const resetBtn = navBtn({ id: 'rp-reset', label: '重新挑战', x: 384, y: 920, width: 200, icon: 'refresh', tone: 'light', fontSize: 22 });
  interact(resetBtn, 'click', [act.setVar('tasks_done', '0'), act.resetPage()]);
  const nextBtn = navBtn({ id: 'rp-next', label: '下一页：随堂检测', x: 1470, y: 920, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-quiz')]);
  const navHint = t({
    id: 'rp-nav-hint', name: '底部导航提示', x: 620, y: 936, width: 800, height: 38, text: '完成挑战后点击「检查完成度」，4 项全亮即可领取徽章。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 每次进入本页重置任务计数并隐藏徽章/提醒；按 R 键也可重新挑战
  interact(p, 'pageEnter', [act.setVar('tasks_done', '0'), act.hide('rp-badge', 'none'), act.hide('rp-reminder', 'none')]);
  interact(p, 'keyDown', [act.setVar('tasks_done', '0'), act.resetPage()], { key: 'r' });

  add(p, kicker, num, title, sub, countdown, timerHint, ...taskCards, progressPanel, bottomHint, badge, reminder, prevBtn, resetBtn, nextBtn, navHint);

  // 入场节奏：标题 → 计时器 → 四张任务卡依次入场 → 进度面板 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(countdown, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 500 });
  animate(timerHint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  taskCards.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { duration: 500 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 90, duration: 500 });
  });
  animate(progressPanel, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 560 });
  animate(bottomHint, 'fadeIn', { startMode: 'withPrev', delay: 240, duration: 380 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(navHint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  const roleplayNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('rp-next', roleplayNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('rp-next', roleplayNextClip.id, true)]);

  richNotes(p, {
    minutes: 5,
    script: '本页是角色扮演挑战，右上角有 90 秒倒计时，点击开始后学生需要在限定时间内完成四项任务。四个按钮分别对应 Show passport / Check in luggage / Answer questions / Board the plane；每点击一次，tasks_done 变量 +1 并播放提示音，卡片右上角出现打勾、按钮变成「已完成」，下方进度格点亮一格，动态文本「已完成 {{tasks_done}} / 4」同步更新。全部完成后可点击「检查完成度」，条件满足 tasks_done ≥ 4 时出现「Ready for take-off!」徽章并播放通关提示音；若未完成则出现提醒。建议两人一组：A 当旅客点击任务并说英文，B 当工作人员回应，四张卡完成后再互换角色。点击「重新挑战」或按 R 键可将计数清零并重玩本页。',
    goal: '在限时情景中完成四项登机任务，能主动出示证件、托运行李、回答问题并登机出发。',
    points: [
      'Show passport：Here you are. / This is my passport and boarding pass.',
      'Check in luggage：How many bags can I check in? / Please put your bag on the belt.',
      'Answer questions：Yes, please. / No, thank you. / I have only this small bottle.',
      'Board the plane：May I see your boarding pass? / Enjoy your flight!',
      '全部 4 项完成后 tasks_done ≥ 4，可领取「Ready for take-off!」起飞徽章。',
    ],
    question: '在值机柜台和安检口分别要说什么？各说一句。',
    answer: '值机：Here you are. I am checking in for Flight EN-2026. 安检：Sure. I will take out my laptop and put my bag on the belt.',
    operation: '点击右上角计时器开始 90 秒挑战；依次点击 4 个任务按钮；完成后点「检查完成度」领取徽章并播放提示音；点「重新挑战」或按 R 重置。',
    transition: '角色扮演结束后，进入第 9 页「随堂检测」，用两道选择题检验登机牌信息与时间理解。',
    board: 'Show passport · Check in luggage · Answer questions · Board the plane；tasks_done 从 0 累加到 4。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 随堂检测

function buildQuizPage(): Page {
  const p = page(
    'air-quiz', '随堂检测',
    { type: 'gradient', color: '#F7F1E6', color2: '#EFE4D3', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('qz-kicker', '随堂检测 · QUICK CHECK', C.coralInk, 900);
  const num = pageNum('qz-num', '09 / 11', C.muted);
  const title = pageTitle('qz-title', '登机前，先过一遍英语小测', C.navy, 1300);
  const sub = pageSub('qz-sub', '限时 60 秒：独立完成两道选择题，点击选项即可看到即时反馈与解析。', C.body, 1220);

  const countdown = timer({
    id: 'qz-timer', name: '60 秒随堂检测倒计时', x: 1460, y: 108, width: 340, height: 136,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.navy, bg: C.paper, borderColor: C.line, accent: C.coralInk, fontSize: 40, radius: 24 },
  });
  const timerHint = t({
    id: 'qz-timer-hint', name: '计时器说明', x: 1460, y: 248, width: 340, height: 34, text: '60 秒倒计时 · 点击开始',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  const quizStyle = {
    questionColor: C.navy,
    textColor: C.ink,
    cardBg: C.paper,
    cardBorder: C.line,
    optionBg: '#F7EFE2',
    optionHoverBg: C.coralSoft,
    accent: C.coralInk,
    correctColor: C.ok,
    wrongColor: C.err,
    fontSize: 22,
    questionSize: 28,
    radius: 20,
  };

  const quiz1 = quiz({
    id: 'qz-q1', name: '第 1 题 · 信息读取', x: 120, y: 292, width: 820, height: 530,
    prefix: '第 1 题 · 信息读取',
    question: '你在登机牌上看到 Gate B12，它表示什么？',
    options: [
      { id: 'qz-q1-opt-a', text: '航班号 Flight', correct: false },
      { id: 'qz-q1-opt-b', text: '登机口 Gate', correct: true },
      { id: 'qz-q1-opt-c', text: '座位号 Seat', correct: false },
      { id: 'qz-q1-opt-d', text: '登机时间 Boarding time', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_q1',
    explanation: 'Gate 指登机口，B12 是登机口编号。登机前请再次核对登机口，留意临时变更广播。',
    correctText: '回答正确！Gate 就是登机口。',
    wrongText: '再想一想：Gate 和 Flight、Seat 分别指什么？',
    style: quizStyle,
    shadow: shadowLight,
  });

  const quiz2 = quiz({
    id: 'qz-q2', name: '第 2 题 · 时间核对', x: 980, y: 292, width: 820, height: 530,
    prefix: '第 2 题 · 时间核对',
    question: 'Boarding time 08:40 表示什么？',
    options: [
      { id: 'qz-q2-opt-a', text: '飞机 08:40 起飞', correct: false },
      { id: 'qz-q2-opt-b', text: '08:40 开始登机', correct: true },
      { id: 'qz-q2-opt-c', text: '08:40 到达伦敦', correct: false },
      { id: 'qz-q2-opt-d', text: '08:40 开始安检', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_q2',
    explanation: 'Boarding time 是开始登机的时间，不是起飞时间。建议提前约 30 分钟到达登机口，以免错过广播。',
    correctText: '正确！Boarding time 是开始登机的时间。',
    wrongText: '注意区分 boarding time、departure time 和 arrival time。',
    style: quizStyle,
    shadow: shadowLight,
  });

  const footnote = t({
    id: 'qz-note', name: '题目说明', x: 122, y: 836, width: 1100, height: 34, text: '题目为教学示例，考查登机牌信息与登机时间理解。',
    style: { fontSize: 18, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const prevBtn = navBtn({ id: 'qz-prev', label: '上一页：角色扮演', x: 120, y: 920, width: 260, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-roleplay')]);
  const resetBtn = navBtn({ id: 'qz-reset', label: '重新作答', x: 400, y: 920, width: 210, icon: 'refresh', tone: 'light', fontSize: 22 });
  interact(resetBtn, 'click', [act.resetPage()]);
  const nextBtn = navBtn({ id: 'qz-next', label: '下一页：到达与转机', x: 1470, y: 920, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'navy' });
  interact(nextBtn, 'click', [act.goto('air-arrival')]);
  const hint = t({
    id: 'qz-hint', name: '操作提示', x: 640, y: 936, width: 800, height: 38, text: '不确定时按 1 回看第 4 页登机牌信息表，再回来作答；按 H 显示或隐藏本提示。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, countdown, timerHint, quiz1, quiz2, footnote, prevBtn, resetBtn, nextBtn, hint);

  // 入场节奏：标题 → 计时器 → 两张题卡 → 说明与底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(countdown, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'withPrev', delay: 110, duration: 340 });
  animate(quiz1, 'riseIn', { duration: 520 });
  animate(quiz2, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(footnote, 'fadeIn', { startMode: 'withPrev', delay: 280, duration: 340 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 200, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 340 });

  // 快捷键：1 回看第 4 页信息表，H 显示 / 隐藏操作提示；下一页按钮加入按下发光反馈
  interact(p, 'keyDown', [act.goto('air-info')], { key: '1' });
  interact(p, 'keyDown', [act.toggle('qz-hint', 'fade')], { key: 'h' });
  const quizNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('qz-next', quizNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('qz-next', quizNextClip.id, true)]);

  richNotes(p, {
    minutes: 4,
    script: '请学生先独立作答，可点击右上角计时器开始 60 秒倒计时。第 1 题考查登机牌字段：Gate B12 中的 Gate 是登机口，正确答案是 B；第 2 题考查时间表达：Boarding time 08:40 是开始登机的时间，不是起飞时间，正确答案也是 B。每题点击选项后会出现即时反馈与解析，必要时可按 1 键回看第 4 页的信息表，再回来作答；按 H 键可显示或隐藏底部操作提示。两道题都完成后请学生用一句话总结登机牌上最重要的三项信息：航班号、登机口和登机时间，然后点击「下一页：到达与转机」继续第 10 页。',
    goal: '通过两道选择题检验登机牌字段与时间表达的理解，能说出登机牌三项核心信息。',
    points: [
      'Gate B12 表示登机口，不是航班号、座位号或登机时间。',
      'Boarding time 08:40 是开始登机的时间，不是起飞时间，也不是到达或安检时间。',
      '登机牌三要素：Flight 航班号、Gate 登机口、Boarding time 登机时间。',
      '答题技巧：先圈出题干关键词，再排除与字段含义不符的选项。',
    ],
    question: '登机牌上最重要的三项信息是什么？',
    answer: '航班号 Flight、登机口 Gate 与登机时间 Boarding time；出发前还应核对座位与航班状态。',
    operation: '点击计时器开始 60 秒倒计时；点击选项即时判题；按 1 回看第 4 页信息表，按 H 隐藏 / 显示提示；完成后点「下一页：到达与转机」。',
    transition: '检测通过后，进入第 10 页「到达与转机」，学习入境问答、转机表达与分层口语作业。',
    board: 'Gate = 登机口；Boarding time = 开始登机时间；Flight = 航班号；Seat = 座位。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 课堂小结

interface SummaryCardSpec {
  kicker: string;
  phrase: string;
  body: string;
  pattern: string;
  icon: string;
  accent: string;
  tint: string;
}

const SUMMARY_CARDS: SummaryCardSpec[] = [
  {
    kicker: '礼貌请求 · REQUEST',
    phrase: 'Could you...?',
    body: '礼貌地请别人帮忙或重复信息。\n例：Could you spell that, please?\n回答：Sure. / Of course.',
    pattern: '句型：Could you + 动词原形...?',
    icon: 'message', accent: C.coralInk, tint: C.coralSoft,
  },
  {
    kicker: '递出物品 · GIVING',
    phrase: 'Here you are.',
    body: '把护照、登机牌或行李递给对方时说。\n例：Here is your boarding pass.\n同义：Here you go.',
    pattern: '句型：Here you are. / Here is ...',
    icon: 'check', accent: C.mintDeep, tint: C.mintSoft,
  },
  {
    kicker: '礼貌询问 · CHECKING',
    phrase: 'May I see...?',
    body: '工作人员请你出示证件时的常用句。\n例：May I see your passport, please?\n回答：Here you are.',
    pattern: '句型：May I see + 名词...?',
    icon: 'eye', accent: C.goldDeep, tint: C.goldSoft,
  },
];

function buildSummaryPage(): Page {
  const p = page(
    'air-summary', '课堂小结',
    { type: 'gradient', color: '#091A27', color2: '#163B52', angle: 140 },
    { type: 'cube', duration: 620, easing: 'easeInOutCubic' },
  );

  // 庆祝彩带位于最底层，进入页面自动播放一次
  const confetti = effect({
    id: 'sum-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.cream, '#FF9B82'],
    count: 60, speed: 1, size: 1, loop: false, autoPlay: true,
  });

  const ringBig = shape('ellipse', {
    id: 'sum-ring-big', name: '背景装饰大圆环', x: 1470, y: 30, width: 400, height: 400,
    fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.18 },
  });
  const ringSmall = shape('ellipse', {
    id: 'sum-ring-small', name: '背景装饰小圆环', x: 1040, y: 960, width: 180, height: 180,
    fill: { type: 'none' }, stroke: { color: C.mint, width: 2, opacity: 0.16 },
  });

  const kicker = pageKicker('sum-kicker', '课堂小结 · WRAP-UP', C.mint, 900);
  const num = pageNum('sum-num', '11 / 11', C.onDarkMuted);
  const title = pageTitle('sum-title', '带这三句话，从容出发', C.onDark, 1340);
  const sub = pageSub('sum-sub', '三张句型速记卡，把机场最常用的礼貌表达装进口袋，再按课堂流程完成四段活动与课后作业。', C.onDarkSoft, 1300);

  const cards: GroupNode[] = SUMMARY_CARDS.map((spec, index) => group([
    shape('roundRect', {
      x: 0, y: 0, width: 540, height: 380, radius: 26,
      fill: { type: 'solid', color: C.cream }, stroke: { color: '#E0D1B9', width: 1.5 }, shadow: shadowDark,
    }),
    icon({
      id: `sum-card-${index + 1}-icon`, name: `句型图标 ${index + 1}`, x: 32, y: 28, width: 64, height: 64,
      icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 20,
    }),
    t({
      id: `sum-card-${index + 1}-kicker`, name: `卡片眉标 ${index + 1}`, x: 112, y: 38, width: 390, height: 34, text: spec.kicker,
      style: { fontSize: 20, fontWeight: 700, color: spec.accent, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: `sum-card-${index + 1}-phrase`, name: `核心句型 ${index + 1}`, x: 30, y: 106, width: 480, height: 68, text: spec.phrase,
      style: { fontFamily: LATIN_SERIF, fontSize: 44, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    shape('rect', { id: `sum-card-${index + 1}-line`, name: '卡片强调线', x: 32, y: 184, width: 60, height: 5, radius: 2.5, fill: { type: 'solid', color: spec.accent } }),
    t({
      id: `sum-card-${index + 1}-body`, name: `句型说明 ${index + 1}`, x: 32, y: 200, width: 476, height: 124, text: spec.body,
      style: { fontSize: 21, fontWeight: 400, color: '#3F5163', lineHeight: 1.65, wrap: true },
    }),
    t({
      id: `sum-card-${index + 1}-pattern`, name: `句型公式 ${index + 1}`, x: 32, y: 334, width: 476, height: 36, text: spec.pattern,
      style: { fontSize: 19, fontWeight: 700, color: spec.accent, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], {
    id: `sum-card-${index + 1}`, name: `句型速记卡 ${index + 1}`, x: 120 + index * 570, y: 260, width: 540, height: 380,
  }));

  // 课堂活动流程与分组建议
  const flowChips = [
    '① 词汇与对话 · 翻卡配对',
    '② 信息与安检 · 补全排序',
    '③ 登机与时间线 · 广播自评',
    '④ 挑战检测 · 到达作业',
  ].map((text, index) => t({
    id: `sum-flow-chip-${index + 1}`, name: `活动流程 ${index + 1}`, x: 32 + index * 318, y: 74, width: 300, height: 54, text,
    style: { fontSize: 20, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: '#1E4658' }, padding: 6, radius: 27,
  }));

  const flowPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1680, height: 180, radius: 26, fill: { type: 'solid', color: '#143747' }, stroke: { color: '#2B5568', width: 1.5 } }),
      t({
        id: 'sum-flow-title', name: '活动流程标题', x: 32, y: 20, width: 500, height: 32, text: '课堂活动流程 · CLASS FLOW',
        style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      ...flowChips,
      shape('rect', { id: 'sum-flow-divider', name: '流程与分组分隔线', x: 1316, y: 24, width: 2, height: 132, fill: { type: 'solid', color: '#2B5568' } }),
      t({
        id: 'sum-group-title', name: '分组建议标题', x: 1344, y: 20, width: 310, height: 32, text: '分组建议 · GROUP WORK',
        style: { fontSize: 20, fontWeight: 700, color: C.coral, letterSpacing: 1.5, valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({
        id: 'sum-group-body', name: '分组建议正文', x: 1344, y: 56, width: 306, height: 112,
        text: '2 人一组：A 扮演旅客，B 扮演工作人员；完成 4 项任务后互换角色，再练一轮。',
        style: { fontSize: 20, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'sum-flow', name: '课堂活动流程与分组建议', x: 120, y: 668, width: 1680, height: 180 },
  );

  // 三张句型卡的热点：点击播放弹性动画，双击试听提示音
  const summaryHotspots = [
    { id: 'sum-hot-1', x: 590, y: 278, label: '礼貌请求', color: C.coral, tip: 'Could you...? 后接动词原形，句尾用升调更礼貌；回答用 Sure. / Of course. 例如 Could you spell your name, please?' },
    { id: 'sum-hot-2', x: 1160, y: 278, label: '递出物品', color: C.mint, tip: '把护照、登机牌或行李递给对方时说 Here you are.；对方常回答 Thank you.，也可以说 Here you go.' },
    { id: 'sum-hot-3', x: 1730, y: 278, label: '出示证件', color: C.gold, tip: 'May I see...? 是工作人员请出示证件的礼貌说法；回答 Here you are. 登机前再核对登机口与航班号。' },
  ].map((spec) => {
    const node = hotspot({
      id: spec.id, name: `句型热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 56, height: 56,
      label: spec.label, tip: spec.tip, color: spec.color, labelColor: C.cream,
      labelPosition: 'top', pulse: true, tipWidth: 320,
    });
    animate(node, 'pulse', { trigger: 'manual' });
    interact(node, 'click', [act.play(node.id)]);
    interact(node, 'doubleClick', [act.audio(AUDIO_CHIME)]);
    return node;
  });

  const replayBtn = navBtn({ id: 'sum-replay', label: '再次练习', x: 120, y: 900, width: 260, icon: 'refresh', tone: 'coral', fontSize: 26, height: 70 });
  interact(replayBtn, 'click', [act.goto('air-roleplay')]);
  const coverBtn = navBtn({ id: 'sum-cover', label: '回到封面', x: 404, y: 900, width: 260, icon: 'home', tone: 'darkGhost', fontSize: 26, height: 70 });
  interact(coverBtn, 'click', [act.goto('air-cover')]);
  const restartBtn = navBtn({ id: 'sum-restart', label: '重新开始', x: 1580, y: 900, width: 220, icon: 'rotate', tone: 'light', fontSize: 24, height: 70 });
  interact(restartBtn, 'click', [act.restart()]);
  interact(coverBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  const hint = t({
    id: 'sum-hint', name: '操作提示', x: 696, y: 918, width: 860, height: 36, text: '「再次练习」回角色扮演，「回到封面」重看全课，「重新开始」一键重置全部变量。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const homeworkNote = t({
    id: 'sum-homework-note', name: '课后作业说明', x: 120, y: 860, width: 1680, height: 30,
    text: '课后作业：基础 · 跟读录音 3 组机场对话；提高 · 双人分角色表演到达与转机；挑战 · 用 3 句话英文播报一次飞行行程并录制，下次课带来分享与互评，计入过程性评价。',
    style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const bottomNote = t({
    id: 'sum-bottom-note', name: '课程信息与离线说明', x: 120, y: 978, width: 1680, height: 30,
    text: 'At the Airport · 共 11 页 · 约 45 分钟 · 全课含原创插画与提示音，支持离线导出 HTML 与全屏演示，导出后也可发给学生课后复习，建议 2 人一组轮换角色。',
    style: { fontSize: 18, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, confetti, ringBig, ringSmall, kicker, num, title, sub, ...cards, ...summaryHotspots, flowPanel, homeworkNote, replayBtn, coverBtn, restartBtn, hint, bottomNote);

  // 入场节奏：标题 → 三张句型卡依次入场 → 活动流程 → 底部按钮
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  cards.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { duration: 540 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 540 });
    animate(card, 'hoverLift');
  });
  summaryHotspots.forEach((hot, index) => {
    if (index === 0) animate(hot, 'zoomIn', { startMode: 'withPrev', delay: 220, duration: 360 });
    else animate(hot, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  });
  animate(flowPanel, 'riseIn', { startMode: 'withPrev', delay: 220, duration: 540 });
  animate(homeworkNote, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  animate(replayBtn, 'riseIn', { startMode: 'withPrev', delay: 340, duration: 460 });
  animate(coverBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(restartBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 340 });
  animate(bottomNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 340 });

  const replayClip = animate(replayBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  const restartClip = animate(restartBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(replayBtn, 'pressDown', [act.play('sum-replay', replayClip.id)]);
  interact(replayBtn, 'pressUp', [act.stop('sum-replay', replayClip.id, true)]);
  interact(restartBtn, 'pressDown', [act.play('sum-restart', restartClip.id)]);
  interact(restartBtn, 'pressUp', [act.stop('sum-restart', restartClip.id, true)]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });

  richNotes(p, {
    minutes: 2,
    script: '用三张句型速记卡收束全课：Could you...? 用于礼貌请求，Here you are. 用于递出物品，May I see...? 是工作人员请求出示证件时的常用句。可以点击三张卡片右上角的热点，播放弹性动画并查看更多例句，双击热点还能试听提示音。课堂活动流程建议按「词汇与对话 → 信息与安检 → 登机与时间线 → 挑战检测与到达作业」推进；分组建议为 2 人一组，A 扮演旅客、B 扮演工作人员，完成 4 项任务后互换角色再练一轮。最后请学生合上书，用这三句话编一段 4 句的机场对话并上台展示，并完成第 10 页的分层口语作业。点击「再次练习」回到第 8 页角色扮演，「回到封面」重新看整节课，或点「重新开始」/按 R 键重置全部变量。',
    goal: '用三句核心礼貌句型收束全课，明确课堂活动流程、分组方式与课后分层口语作业。',
    points: [
      'Could you...? 礼貌请求，回答 Sure. / Of course.',
      'Here you are. 递出物品，同义 Here you go.；对方常答 Thank you.',
      'May I see...? 请出示证件，回答 Here you are.；登机前核对航班号、登机口与时间。',
      '全课 11 页覆盖：词汇、对话、信息、安检、广播、时间线、角色扮演、检测、到达与作业。',
      '课后作业三档：基础跟读录音、提高对话表演、挑战英文播报。',
    ],
    question: '用 Could you...?、Here you are.、May I see...? 三句话编一段机场对话，你会怎么说？',
    answer: 'May I see your passport, please? — Here you are. — Could you tell me where Gate B12 is? — Go straight and turn left. Enjoy your flight!',
    operation: '点击三张卡片右上角热点查看更多例句，双击热点播放提示音；点击「再次练习」回第 8 页，「回到封面」回第 1 页，「重新开始」或按 R 键重置全部变量。',
    transition: '本课到此结束。课后请按分层作业要求完成录音、对话表演或英文播报，下次课带来分享。',
    board: 'Could you...? · Here you are. · May I see...?；全课 11 页、约 45 分钟。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 安检情景

function buildSecurityPage(): Page {
  const p = page(
    'air-security', '安检情景',
    { type: 'gradient', color: C.tealDeep, color2: C.tealMid, angle: 150 },
    { type: 'flip', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('sec-kicker', '安检情景 · SECURITY CHECK', C.mint, 900);
  const num = pageNum('sec-num', '05 / 11', C.onDarkMuted);
  const title = pageTitle('sec-title', '过安检：听懂指令，从容通过', C.onDark, 1340);
  const sub = pageSub('sec-sub', '先看安检情景图，点热点认识 4 个关键动作；再补全对话、排好流程、翻卡记词并完成小测，点「查看小测结果」核对三项闯关。', C.onDarkSoft, 1340);

  const countdown = timer({
    id: 'sec-timer', name: '安检闯关 150 秒倒计时', x: 1500, y: 104, width: 300, height: 114,
    mode: 'countdown', duration: 150, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.cream, bg: '#0F3440', borderColor: C.mint, accent: C.coral, fontSize: 38, radius: 22 },
    shadow: shadowDark,
  });
  const timerHint = t({
    id: 'sec-timer-hint', name: '计时器说明', x: 1500, y: 220, width: 300, height: 26, text: '150 秒限时闯关 · 点击开始',
    style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 左列：安检情景图 + 4 个热点
  const scene = img({
    id: 'sec-scene', name: '安检情景插画', x: 120, y: 232, width: 540, height: 324,
    assetId: ASSET_SECURITY, fit: 'cover', radius: 22,
    alt: '安检情景插画：旅客将行李放上传送带，把笔记本电脑与液体放进托盘，走过安检门接受工作人员核验。',
    border: { color: C.mint, width: 2, opacity: 0.5 }, shadow: shadowDark,
  });
  const sceneNote = t({
    id: 'sec-scene-note', name: '情景图提示音说明', x: 132, y: 244, width: 360, height: 40, visible: false,
    text: '已播放课堂提示音 · 双击图片也可试听',
    style: { fontSize: 17, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: '#0B2833', opacity: 0.92 }, padding: 6, radius: 12,
  });
  const hotspotSpecs = [
    { id: 'sec-hot-1', x: 203, y: 373, label: 'X 光机', color: C.coral, position: 'left' as const, tip: 'X 光机检查托运行李与随身行李。请把包平放在传送带上，电脑、液体等要单独取出过检。' },
    { id: 'sec-hot-2', x: 284, y: 381, label: '托盘与电脑', color: C.mint, position: 'right' as const, tip: '请把笔记本电脑、平板和液体放进托盘：take out your laptop；液体每瓶不超过 100ml，装入透明袋。' },
    { id: 'sec-hot-3', x: 425, y: 339, label: '安检门', color: C.gold, position: 'top' as const, tip: '走过安检门时不要携带违禁品；工作人员会用 Please go ahead. 示意通过，回答 Thank you. 即可。' },
    { id: 'sec-hot-4', x: 548, y: 346, label: '核验登机牌', color: '#FF9B82', position: 'bottom' as const, tip: '工作人员常说 Please show your boarding pass. 或 Please take off your coat. 配合检查并回答 OK / Sure。' },
  ];
  const securityHotspots = hotspotSpecs.map((spec) => {
    const node = hotspot({
      id: spec.id, name: `安检热点 · ${spec.label}`, x: spec.x, y: spec.y, width: 56, height: 56,
      label: spec.label, tip: spec.tip, color: spec.color, labelColor: C.onDark,
      labelPosition: spec.position, pulse: true, tipWidth: 330,
    });
    animate(node, 'pulse', { trigger: 'manual' });
    interact(node, 'click', [act.play(node.id)]);
    interact(node, 'doubleClick', [act.audio(AUDIO_CHIME)]);
    return node;
  });

  // 3 张安检词汇翻卡
  const wordSpecs = [
    { word: 'liquid', front: '液体\n装透明袋', back: '/ˈlɪkwɪd/\n液体\n100ml 以内', accent: C.mint },
    { word: 'laptop', front: '笔记本\n电脑', back: '/ˈlæptɒp/\n笔记本电脑\n请单独取出', accent: C.gold },
    { word: 'belt', front: '传送带\n行李放上去', back: '/belt/\n传送带\nPut on the belt.', accent: C.coral },
  ];
  const flipCards = wordSpecs.map((spec, index) => {
    const card = flip({
      id: `sec-flip-${index + 1}`, name: `安检词汇翻卡 · ${spec.word}`,
      x: 120 + index * 180, y: 568, width: index === 2 ? 180 : 170, height: 200,
      radius: 20, titleSize: 22, bodySize: 15, hint: '',
      front: { title: spec.word, body: spec.front, background: '#FFFDF8', color: C.navy, accent: C.coral },
      back: { title: spec.word, body: spec.back, background: C.navy, color: C.cream, accent: spec.accent },
      shadow: { enabled: true, color: '#02101A', blur: 22, offsetX: 0, offsetY: 10, opacity: 0.3 },
    });
    animate(card, 'hoverLift');
    return card;
  });
  const wordTipDefault = t({
    id: 'sec-word-default', name: '翻卡操作提示', x: 120, y: 776, width: 540, height: 70,
    text: '把鼠标移到卡片上查看记忆提示，点击卡片翻面看音标、释义和例句；双击卡片还能试听提示音，边听边跟读。',
    style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.5, wrap: true, valign: 'middle' },
    background: { type: 'solid', color: '#103440' }, padding: 8, radius: 14,
  });
  const wordTips = [
    { id: 'sec-word-tip-1', text: 'liquid 液体：每瓶不超过 100ml，装进透明袋；Do you have any liquids?' },
    { id: 'sec-word-tip-2', text: 'laptop 笔记本电脑：Please take out your laptop. 电脑要单独放进托盘过检。' },
    { id: 'sec-word-tip-3', text: 'belt 传送带：Please put your bag on the belt. 把行李平放在传送带上。' },
  ].map((spec) => t({
    id: spec.id, name: `词汇提示 ${spec.id}`, x: 120, y: 780, width: 540, height: 58, visible: false,
    text: spec.text,
    style: { fontSize: 17, fontWeight: 600, color: C.cream, lineHeight: 1.5, wrap: true, valign: 'middle' },
    background: { type: 'solid', color: '#1A4E5C' }, padding: 8, radius: 14,
  }));
  const tipActions = (tipId: string): Action[] => {
    const list: Action[] = [act.hide('sec-word-default', 'none')];
    wordTips.forEach((item) => {
      if (item.id !== tipId) list.push(act.hide(item.id, 'none'));
    });
    list.push(act.show(tipId, 'fade'));
    return list;
  };
  flipCards.forEach((card, index) => {
    const tipId = `sec-word-tip-${index + 1}`;
    interact(card, 'hoverEnter', tipActions(tipId));
    interact(card, 'hoverLeave', [act.hide(tipId, 'fade'), act.show('sec-word-default', 'none')]);
    interact(card, 'doubleClick', [act.audio(AUDIO_CHIME), ...tipActions(tipId)]);
  });

  const audioBtn = btn({
    id: 'sec-audio-btn', name: '播放安检提示音按钮', x: 120, y: 854, width: 250, height: 50,
    label: '播放提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#173A4B', hoverBackground: '#22506A', textColor: C.cream, fontSize: 20, fontWeight: 600, radius: 25, borderColor: C.mint, borderWidth: 2, paddingX: 18 },
  });
  const stopBtn = btn({
    id: 'sec-stop-btn', name: '停止提示音按钮', x: 386, y: 854, width: 170, height: 50,
    label: '停止提示音', icon: 'stop', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1D4B58', hoverBackground: '#28606F', textColor: C.cream, fontSize: 19, fontWeight: 600, radius: 25, borderColor: C.tealLine, borderWidth: 2, paddingX: 14 },
  });
  interact(scene, 'doubleClick', [act.audio(AUDIO_CHIME), act.show('sec-scene-note', 'fade'), act.wait(1500), act.hide('sec-scene-note', 'fade')]);
  interact(audioBtn, 'click', [act.audio(AUDIO_CHIME), act.show('sec-scene-note', 'fade'), act.wait(1500), act.hide('sec-scene-note', 'fade')]);
  interact(stopBtn, 'click', [act.stopAudio(), act.hide('sec-scene-note', 'none')]);

  // 中列：对话补全 + 流程排序
  const fillNode = fillBlank({
    id: 'sec-fill', name: '安检对话补全填空', x: 700, y: 232, width: 540, height: 346,
    prefix: '对话补全 · FILL IN THE BLANKS',
    question: '补全安检对话，把 3 个空填完整：',
    blanks: [
      { id: 'sec-blank-1', label: '① put bag on the ______.', placeholder: '如 belt', answers: ['belt'], width: 170 },
      { id: 'sec-blank-2', label: '② take out your ______.', placeholder: '如 laptop', answers: ['laptop'], width: 170 },
      { id: 'sec-blank-3', label: '③ any ______ in bag?', placeholder: '如 liquids', answers: ['liquids', 'liquid'], width: 170 },
    ],
    explanation: 'belt 传送带；laptop 笔记本电脑；liquids 液体。',
    correctText: '全部填对！安检对话记住了。',
    wrongText: '还有空没填对，再听一遍关键词。',
    variableName: 'sec_fill',
    style: {
      questionColor: C.onDark, textColor: '#E4EEF3', cardBg: C.tealCard, cardBorder: C.mint,
      inputBg: '#0A222C', inputBorder: '#3E7482', focusColor: C.coral, accent: C.mint,
      correctColor: '#5FE0A8', wrongColor: '#FF9B82', fontSize: 19, questionSize: 22, radius: 20,
    },
    shadow: shadowDark,
  });
  const sortNode = sortable({
    id: 'sec-sort', name: '安检流程步骤排序', x: 700, y: 590, width: 540, height: 326,
    prompt: '把安检流程按正确顺序排好：',
    items: [
      { id: 'sec-sort-1', text: '排队进入安检区，准备好登机牌' },
      { id: 'sec-sort-2', text: '取出电脑、液体，脱掉外套放托盘' },
      { id: 'sec-sort-3', text: '把行李放上传送带通过 X 光机' },
      { id: 'sec-sort-4', text: '走过安检门，取回物品并整理行李' },
    ],
    correctOrder: ['sec-sort-1', 'sec-sort-2', 'sec-sort-3', 'sec-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'sec_sort',
    explanation: '先排队准备，再取物脱外套，行李过机，最后过门取回。',
    correctText: '排序正确！安检流程记清楚了。',
    wrongText: '顺序还不对，想想哪一步应该先做。',
    style: {
      promptColor: C.onDark, itemBg: '#123A47', itemBorder: '#2E6272', itemTextColor: '#E4EEF3',
      activeBg: '#1D5261', activeBorder: C.mint, correctColor: '#5FE0A8', wrongColor: '#FF9B82',
      accent: C.coral, fontSize: 16, radius: 14,
    },
    shadow: shadowDark,
  });

  // 右列：听力小测 + 反馈面板
  const quizNode = quiz({
    id: 'sec-quiz', name: '安检听力小测', x: 1260, y: 252, width: 540, height: 478,
    prefix: '听力小测 · LISTENING CHECK',
    question: '听到 Please take off your coat. 工作人员希望你做什么？',
    options: [
      { id: 'sec-quiz-a', text: '脱掉外套 · Take off your coat.', correct: true },
      { id: 'sec-quiz-b', text: '把包放上传送带 · Put on the belt.', correct: false },
      { id: 'sec-quiz-c', text: '出示登机牌 · Show your pass.', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'sec_quiz',
    explanation: 'take off 是“脱下”，Please take off your coat. 即“请脱下外套”。',
    correctText: '答对了！take off 就是“脱下”。',
    wrongText: '再听一次：take off your coat 是让您脱下外套。',
    style: {
      questionColor: C.onDark, textColor: '#E4EEF3', cardBg: C.tealCard, cardBorder: C.mint,
      optionBg: '#123A47', optionHoverBg: '#1D5261', accent: C.coral,
      correctColor: '#5FE0A8', wrongColor: '#FF9B82', fontSize: 19, questionSize: 22, radius: 20,
    },
    shadow: shadowDark,
  });
  const checkBtn = btn({
    id: 'sec-check-btn', name: '查看小测结果按钮', x: 20, y: 48, width: 220, height: 46,
    label: '查看小测结果', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 20, fontWeight: 700, radius: 23, borderColor: C.coral, borderWidth: 0, paddingX: 16 },
  });
  const checkPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 540, height: 170, radius: 22, fill: { type: 'solid', color: C.tealCard }, stroke: { color: C.tealLine, width: 1.5 } }),
      t({ id: 'sec-panel-title', name: '小测反馈标题', x: 20, y: 10, width: 300, height: 30, text: '小测反馈 · CHECK', style: { fontSize: 20, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'sec-panel-sub', name: '小测反馈说明', x: 300, y: 12, width: 220, height: 26, text: '答对将播放通关提示音', style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      checkBtn,
      t({ id: 'sec-default', name: '小测反馈默认提示', x: 254, y: 48, width: 266, height: 46, text: '先完成填空、排序和听力小测', style: { fontSize: 15, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'sec-ok', name: '全对反馈', x: 254, y: 48, width: 266, height: 46, visible: false, text: '三项全对！可以自信过安检了。', style: { fontSize: 16, fontWeight: 700, color: '#8FF0D0', align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: '#184A3E' }, padding: 6, radius: 14 }),
      t({ id: 'sec-retry', name: '待补做反馈', x: 254, y: 48, width: 266, height: 46, visible: false, text: '还有任务没完成，按提示补一补。', style: { fontSize: 16, fontWeight: 700, color: '#FFC0AE', align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: '#5A2E24' }, padding: 6, radius: 14 }),
      t({ id: 'sec-short-hint', name: '安检小贴士默认提示', x: 20, y: 104, width: 500, height: 56, text: '按 H 显示 / 隐藏小贴士；点击图片或「播放提示音」都能试听，双击图片也会播放，按 R 重置本页。', style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: true } }),
      t({ id: 'sec-short-tip', name: '安检小贴士内容', x: 20, y: 108, width: 500, height: 46, visible: false, text: '小贴士：液体每瓶不超过 100ml，电脑要单独取出过安检。', style: { fontSize: 17, fontWeight: 600, color: C.cream, valign: 'middle', lineHeight: 1.4, wrap: false }, background: { type: 'solid', color: '#173A4B' }, padding: 8, radius: 12 }),
    ],
    { id: 'sec-check-panel', name: '安检小测反馈面板', x: 1260, y: 744, width: 540, height: 170 },
  );

  const retrySecurity = (): Action[] => [act.show('sec-retry', 'rise'), act.hide('sec-ok', 'none'), act.audio(AUDIO_CHIME)];
  interact(checkBtn, 'click', [
    act.hide('sec-default', 'fade'),
    act.hide('sec-ok', 'fade'),
    act.hide('sec-retry', 'fade'),
    act.wait(250),
    act.branch(
      when('sec_quiz', 'eq', 'correct'),
      [
        act.branch(
          when('sec_fill', 'eq', '1'),
          [
            act.branch(
              when('sec_sort', 'eq', '1'),
              [act.show('sec-ok', 'pop'), act.audio(AUDIO_SUCCESS)],
              retrySecurity(),
            ),
          ],
          retrySecurity(),
        ),
      ],
      retrySecurity(),
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);

  const prevBtn = navBtn({ id: 'sec-prev', label: '上一页：信息读取', x: 120, y: 930, width: 240, tone: 'darkGhost' });
  interact(prevBtn, 'click', [act.goto('air-info')]);
  const resetBtn = navBtn({ id: 'sec-reset', label: '重置本页', x: 376, y: 930, width: 180, icon: 'refresh', tone: 'darkGhost', fontSize: 21 });
  interact(resetBtn, 'click', [act.setVar('sec_fill', '0'), act.setVar('sec_sort', '0'), act.setVar('sec_quiz', ''), act.resetPage()]);
  const nextBtn = navBtn({ id: 'sec-next', label: '下一页：登机与广播', x: 1470, y: 930, width: 330, tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-boarding')]);
  const hint = t({
    id: 'sec-hint', name: '操作提示', x: 572, y: 946, width: 870, height: 34, text: '补全对话 → 排序流程 → 翻卡记词 → 完成听力小测；按 H 查看小贴士，按 R 可重置本页。',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, countdown, timerHint, scene, sceneNote, ...securityHotspots, ...flipCards, wordTipDefault, ...wordTips, audioBtn, stopBtn, fillNode, sortNode, quizNode, checkPanel, prevBtn, resetBtn, nextBtn, hint);

  // 入场节奏：标题 → 计时器与情景图 → 热点 → 填空与排序 → 翻卡与小测 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(countdown, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 340 });
  animate(scene, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 540 });
  securityHotspots.forEach((hot, index) => {
    if (index === 0) animate(hot, 'zoomIn', { startMode: 'withPrev', delay: 360, duration: 360 });
    else animate(hot, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 360 });
  });
  animate(fillNode, 'slideInRight', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(sortNode, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(quizNode, 'slideInLeft', { startMode: 'withPrev', delay: 120, duration: 520 });
  flipCards.forEach((card, index) => {
    if (index === 0) animate(card, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 480 });
    else animate(card, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 480 });
  });
  animate(wordTipDefault, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 360 });
  animate(audioBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 400 });
  animate(stopBtn, 'riseIn', { startMode: 'withPrev', delay: 50, duration: 400 });
  animate(checkPanel, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 520 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 220, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  // 按下 / 松开反馈动画与按键交互
  const audioClip = animate(audioBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(audioBtn, 'pressDown', [act.play('sec-audio-btn', audioClip.id)]);
  interact(audioBtn, 'pressUp', [act.stop('sec-audio-btn', audioClip.id, true)]);
  const checkClip = animate(checkBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 380 });
  interact(checkBtn, 'pressDown', [act.play('sec-check-btn', checkClip.id)]);
  interact(checkBtn, 'pressUp', [act.stop('sec-check-btn', checkClip.id, true)]);
  const secNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('sec-next', secNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('sec-next', secNextClip.id, true)]);

  interact(p, 'pageEnter', [
    act.setVar('sec_fill', '0'),
    act.setVar('sec_sort', '0'),
    act.setVar('sec_quiz', ''),
    act.hide('sec-ok', 'none'),
    act.hide('sec-retry', 'none'),
    act.hide('sec-scene-note', 'none'),
    act.hide('sec-short-tip', 'none'),
    act.show('sec-default', 'none'),
    act.show('sec-short-hint', 'none'),
    act.wait(400),
    act.hide('sec-scene-note', 'fade'),
  ]);
  interact(p, 'keyDown', [act.toggle('sec-short-tip', 'fade'), act.toggle('sec-short-hint', 'fade')], { key: 'h' });
  interact(p, 'keyDown', [act.setVar('sec_fill', '0'), act.setVar('sec_sort', '0'), act.setVar('sec_quiz', ''), act.resetPage()], { key: 'r' });
  interact(p, 'backgroundClick', [
    act.hide('sec-ok', 'fade'),
    act.hide('sec-retry', 'fade'),
    act.show('sec-default', 'none'),
    act.hide('sec-short-tip', 'fade'),
    act.show('sec-short-hint', 'none'),
    act.hide('sec-scene-note', 'fade'),
  ]);

  richNotes(p, {
    minutes: 5,
    script: '先看左侧安检情景图，双击图片可播放提示音，依次点击 4 个热点认识 X 光机、托盘与电脑、安检门和核验登机牌。接着完成三项闯关：中间上方补全对话（belt / laptop / liquids，填完点「提交检查」），下方把安检流程拖拽排序（排队准备 → 取出电脑液体并脱外套 → 行李过 X 光机 → 走过安检门取回物品），左侧三张翻卡记液体、电脑、传送带，右侧单项听力小测问 Please take off your coat. 应该怎么做（答案：脱掉外套）。右上角有 150 秒计时器可做限时挑战。最后点「查看小测结果」，系统会按 sec_quiz、sec_fill、sec_sort 三个变量逐层判断：三项全对弹出成功提示并播放通关提示音，否则提示补做。按 H 可显示 / 隐藏小贴士，按 R 重置本页；可请两组学生比赛看哪组先完成。',
    goal: '听懂安检祈使句，能用英文补全安检对话，按正确顺序复述安检四步流程并记住三个关键词。',
    points: [
      '安检高频指令：Please put your bag on the belt. / Please take out your laptop. / Please take off your coat.',
      '询问携带物品：Do you have any liquids? 回答 Yes, I do. / No, I don’t.',
      '安检四步：排队准备 → 取出电脑、液体并脱外套 → 行李过 X 光机 → 走过安检门取回物品。',
      '关键词：liquid 液体（每瓶不超过 100ml）、laptop 笔记本电脑、belt 传送带、tray 托盘。',
      '三项全对后 sec_quiz = correct、sec_fill = 1、sec_sort = 1，可解锁通关提示音。',
    ],
    question: '听到 Please take off your coat. 你应该怎么做？',
    answer: '脱下外套放进托盘接受检查，并回答 OK / Sure；这是安检人员的礼貌指令，配合检查即可快速通过。',
    operation: '双击情景图或点「播放提示音」试听，点「停止提示音」停止；点击 4 个热点；补全对话后点「提交检查」；拖拽排序后点「检查」；完成小测后点「查看小测结果」。按 H 显示 / 隐藏小贴士，按 R 重置本页。',
    transition: '通过安检后，进入第 6 页「登机与广播」，听懂机场广播里的航班号、登机口与时间。',
    board: 'belt 传送带 · laptop 笔记本电脑 · liquid 液体 · take off 脱下 · take out 取出 · go ahead 请往前走。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 登机与广播

function buildBoardingPage(): Page {
  const p = page(
    'air-boarding', '登机与广播',
    { type: 'gradient', color: '#FBF6EC', color2: '#F1E4CF', angle: 150 },
    { type: 'push', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('brd-kicker', '登机与广播 · BOARDING & ANNOUNCEMENTS', C.coralInk, 1000);
  const num = pageNum('brd-num', '06 / 11', C.muted);
  const title = pageTitle('brd-title', '登机与广播：听懂机场的每一次提醒', C.navy, 1360);
  const sub = pageSub('brd-sub', '切换 4 种常见广播句式，配对英文提示与中文含义，拖动滑块为自己打分，再看图认识 B12 登机口，最后看柱状图查漏补缺。', C.body, 1500);

  // 左列：登机口插画 + 广播句式标签页
  const gateImg = img({
    id: 'brd-gate-img', name: '登机口场景插画', x: 120, y: 226, width: 540, height: 324,
    assetId: ASSET_TERMINAL, fit: 'cover', radius: 22,
    alt: '登机口场景插画：B12 登机口柜台、候机座椅、航班信息屏与落地窗外的 SKYWAY 客机。',
    border: { color: '#E4D3B8', width: 2, opacity: 1 }, shadow: shadowLight,
  });
  const gateNote = t({
    id: 'brd-img-note', name: '登机口图片说明', x: 132, y: 238, width: 390, height: 40, visible: false,
    text: 'B12 登机口 · 航班信息屏显示 EN-2026 08:40',
    style: { fontSize: 17, fontWeight: 600, color: C.cream, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.navy, opacity: 0.94 }, padding: 6, radius: 12,
  });
  interact(gateImg, 'hoverEnter', [act.show('brd-img-note', 'fade')]);
  interact(gateImg, 'hoverLeave', [act.hide('brd-img-note', 'fade')]);
  interact(gateImg, 'doubleClick', [act.audio(AUDIO_CHIME), act.show('brd-img-note', 'fade'), act.wait(1600), act.hide('brd-img-note', 'fade')]);

  const announcementTabs = tabs({
    id: 'brd-tabs', name: '常见广播句式标签页', x: 120, y: 562, width: 540, height: 348,
    activeIndex: 0, layout: 'top',
    items: [
      {
        id: 'brd-tab-1', label: '登机', icon: 'bell', title: '开始登机 · Now boarding',
        body: 'Flight EN-2026 to London is now boarding at Gate B12.\n前往伦敦的 EN-2026 航班正在 B12 登机口登机。',
      },
      {
        id: 'brd-tab-2', label: '最后召集', icon: 'clock', title: '最后召集 · Final call',
        body: 'This is the final call for Flight EN-2026. Please proceed to Gate B12 immediately.\n这是 EN-2026 最后一次登机广播，请立即前往 B12 登机口。',
      },
      {
        id: 'brd-tab-3', label: '延误', icon: 'warning', title: '航班延误 · Delayed',
        body: 'Flight EN-2026 is delayed by 30 minutes. New boarding time is 09:10.\nEN-2026 航班延误 30 分钟，新的登机时间为 09:10。',
      },
      {
        id: 'brd-tab-4', label: '改登机口', icon: 'flag', title: '登机口变更 · Gate change',
        body: 'Attention please: Gate B12 has changed to Gate B15. Please check the screen again.\n请注意：B12 登机口变更为 B15，请再次核对屏幕。',
      },
    ],
    style: {
      accent: C.coral, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 18, titleSize: 23, tabSize: 17,
    },
    shadow: shadowLight,
  });

  // 中列：广播提示连线配对 + 关键词提示面板
  const matchNode = matching({
    id: 'brd-match', name: '广播提示配对练习', x: 700, y: 226, width: 540, height: 450,
    prompt: '把英文广播提示与中文含义配对', leftTitle: 'English', rightTitle: '中文含义',
    pairs: [
      { id: 'brd-pair-1', left: 'Now boarding at B12', right: '正在 B12 登机' },
      { id: 'brd-pair-2', left: 'Final call · EN-2026', right: 'EN-2026 最后召集' },
      { id: 'brd-pair-3', left: 'Delayed · 30 min', right: '航班延误 30 分钟' },
      { id: 'brd-pair-4', left: 'Gate change · B15', right: '登机口改至 B15' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'brd_match',
    explanation: 'boarding 登机；final call 最后召集；delayed 延误；gate change 登机口变更。',
    correctText: '配对全部正确！广播句式听懂了。',
    wrongText: '有配对不正确，再听一遍广播关键词。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 17, radius: 16,
    },
    shadow: shadowLight,
  });

  const tipToggleBtn = btn({
    id: 'brd-tip-btn', name: '切换广播小贴士按钮', x: 20, y: 52, width: 230, height: 48,
    label: '切换广播小贴士', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, fontSize: 18, fontWeight: 600, radius: 24, borderColor: C.navy, borderWidth: 0, paddingX: 16 },
  });
  const chimeBtn = btn({
    id: 'brd-audio-btn', name: '播放广播提示音按钮', x: 266, y: 52, width: 130, height: 48,
    label: '提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 18, fontWeight: 700, radius: 24, borderColor: C.coral, borderWidth: 0, paddingX: 12 },
  });
  const stopChimeBtn = btn({
    id: 'brd-stop-btn', name: '停止广播提示音按钮', x: 408, y: 52, width: 112, height: 48,
    label: '停止', icon: 'stop', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#F0E5D2', hoverBackground: '#E4D5BC', textColor: C.navy, fontSize: 18, fontWeight: 600, radius: 24, borderColor: '#D9C9AE', borderWidth: 2, paddingX: 10 },
  });
  const tipPanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 540, height: 218, radius: 22, fill: { type: 'solid', color: C.paper }, stroke: { color: C.line, width: 2 }, shadow: shadowLight }),
      t({ id: 'brd-tip-title', name: '关键词面板标题', x: 20, y: 12, width: 290, height: 30, text: '广播关键词 · KEY WORDS', style: { fontSize: 20, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: 'brd-tip-state', name: '提示切换状态', x: 320, y: 14, width: 200, height: 26, text: '按 H 切换 · {{tip_open}}', style: { fontSize: 15.5, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      tipToggleBtn, chimeBtn, stopChimeBtn,
      t({ id: 'brd-key-hint', name: '广播关键词提示', x: 20, y: 112, width: 500, height: 88, text: '听广播先抓三样：航班号、登机口与时间。\n例：Flight EN-2026 · Gate B12 · boarding time 08:40。\n口诀：先听航班号，再找登机口，最后核对时间。', style: { fontSize: 17, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true } }),
      t({ id: 'brd-hidden-tip', name: '广播小贴士内容', x: 20, y: 112, width: 500, height: 88, visible: false, text: '广播三听：Now boarding（开始登机）· Final call（最后召集）· Gate change（登机口变更）。', style: { fontSize: 17, fontWeight: 600, color: C.navy, lineHeight: 1.55, wrap: true }, background: { type: 'solid', color: C.goldSoft }, padding: 8, radius: 12 }),
    ],
    { id: 'brd-tip-panel', name: '广播关键词提示面板', x: 700, y: 692, width: 540, height: 218 },
  );

  // 右列：自评滑块 + 动态文本 + 掌握度柱状图
  const scoreSlider = slider({
    id: 'brd-score-slider', name: '口语自评得分滑块', x: 22, y: 56, width: 496, height: 116,
    label: '练习得分', min: 0, max: 100, step: 5, value: 60, unit: '分', decimals: 0,
    showValue: true, variableName: 'brd_score', syncFromVariable: false,
    trackColor: '#E6DAC6', fillColor: C.coral, thumbColor: C.gold, textColor: C.navy, fontSize: 20,
  });
  const scoreCheckBtn = btn({
    id: 'brd-score-check', name: '查看自评反馈按钮', x: 22, y: 224, width: 220, height: 46,
    label: '查看自评反馈', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, fontSize: 19, fontWeight: 700, radius: 23, borderColor: C.navy, borderWidth: 0, paddingX: 14 },
  });
  const scorePanel = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 540, height: 284, radius: 22, fill: { type: 'solid', color: C.paper }, stroke: { color: C.line, width: 2 }, shadow: shadowLight }),
      t({ id: 'brd-score-title', name: '自评面板标题', x: 22, y: 14, width: 300, height: 32, text: '口语自评 · SELF CHECK', style: { fontSize: 21, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: 'brd-score-sub', name: '自评分数范围', x: 322, y: 16, width: 200, height: 28, text: '0 ~ 100 分 · 每档 5 分', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      scoreSlider,
      t({ id: 'brd-score-readout', name: '练习得分动态文本', x: 22, y: 176, width: 496, height: 38, text: '当前练习得分：{{brd_score}} 分 · 目标 ≥ 80 分', style: { fontSize: 22, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      scoreCheckBtn,
      t({ id: 'brd-score-default', name: '自评默认提示', x: 254, y: 226, width: 266, height: 44, text: '自评完成后点击左侧按钮', style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'brd-praise', name: '自评高分反馈', x: 254, y: 226, width: 266, height: 44, visible: false, text: '太棒了！目标达成，保持自信。', style: { fontSize: 16.5, fontWeight: 700, color: C.mintDeep, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: C.mintSoft }, padding: 6, radius: 22 }),
      t({ id: 'brd-encourage', name: '自评鼓励反馈', x: 254, y: 226, width: 266, height: 44, visible: false, text: '再练一遍，向 80 分冲刺！', style: { fontSize: 16.5, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: C.coralPale }, padding: 6, radius: 22 }),
    ],
    { id: 'brd-score-panel', name: '口语自评面板', x: 1260, y: 226, width: 540, height: 284 },
  );

  const progressChart = chart({
    id: 'brd-chart', name: '各环节掌握度柱状图', x: 1260, y: 526, width: 540, height: 330,
    chartType: 'bar', title: '各环节掌握度（示例数据）',
    categories: ['值机', '安检', '登机', '到达'],
    series: [{ name: '掌握度', values: [88, 84, 80, 86], color: C.coral }],
    options: {
      palette: [C.coral, C.mint, C.gold, C.navy],
      showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 100, smooth: false, pointRadius: 4, valuePrefix: '', valueSuffix: '%',
      fontSize: 16, titleSize: 21, titleColor: C.navy, textColor: C.body,
      axisColor: '#D9C9AE', gridColor: '#EFE5D4', barRadius: 10,
      background: C.paper, radius: 22, padding: 22, legendPosition: 'top',
    },
    shadow: shadowLight,
  });
  const chartNote = t({
    id: 'brd-chart-note', name: '图表读图提示', x: 1260, y: 866, width: 540, height: 42,
    text: '读图提示：掌握度低于 85% 的环节，回看对应页面再练一遍。',
    style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 交互：切换提示 / 提示音 / 停止 / 自评反馈分支
  const toggleTipActions = (): Action[] => [act.toggleVar('tip_open'), act.toggle('brd-hidden-tip', 'fade'), act.toggle('brd-key-hint', 'fade'), act.audio(AUDIO_CHIME)];
  interact(tipToggleBtn, 'click', toggleTipActions());
  interact(chimeBtn, 'click', [act.audio(AUDIO_CHIME), act.setVar('tip_open', '1'), act.show('brd-hidden-tip', 'fade'), act.hide('brd-key-hint', 'fade')]);
  interact(chimeBtn, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);
  interact(stopChimeBtn, 'click', [act.stopAudio()]);
  interact(scoreCheckBtn, 'click', [
    act.hide('brd-score-default', 'fade'),
    act.hide('brd-praise', 'fade'),
    act.hide('brd-encourage', 'fade'),
    act.wait(200),
    act.branch(
      when('brd_score', 'gte', '80'),
      [act.show('brd-praise', 'pop'), act.audio(AUDIO_SUCCESS)],
      [act.show('brd-encourage', 'pop'), act.audio(AUDIO_CHIME)],
    ),
  ]);
  interact(scoreCheckBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);

  const prevBtn = navBtn({ id: 'brd-prev', label: '上一页：安检情景', x: 120, y: 930, width: 240, icon: 'arrowLeft', tone: 'light' });
  interact(prevBtn, 'click', [act.goto('air-security')]);
  const resetBtn = navBtn({ id: 'brd-reset', label: '重置本页', x: 376, y: 930, width: 180, icon: 'refresh', tone: 'light', fontSize: 21 });
  interact(resetBtn, 'click', [
    act.setVar('brd_score', '60'),
    act.setVar('brd_match', ''),
    act.setVar('tip_open', '0'),
    act.hide('brd-praise', 'none'),
    act.hide('brd-encourage', 'none'),
    act.show('brd-score-default', 'none'),
    act.hide('brd-hidden-tip', 'none'),
    act.show('brd-key-hint', 'none'),
    act.resetPage(),
  ]);
  const nextBtn = navBtn({ id: 'brd-next', label: '下一页：行程时间线', x: 1470, y: 930, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-timeline')]);
  const hint = t({
    id: 'brd-hint', name: '操作提示', x: 580, y: 946, width: 860, height: 34, text: '切换标签听广播，完成配对与自评，按 H 切换提示，再进入行程时间线，离线导出也能用。',
    style: { fontSize: 20, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(p, kicker, num, title, sub, gateImg, gateNote, announcementTabs, matchNode, tipPanel, scorePanel, progressChart, chartNote, prevBtn, resetBtn, nextBtn, hint);

  // 入场节奏：标题 → 登机口图与标签页 → 配对与提示面板 → 自评与图表 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { duration: 540 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(gateImg, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 540 });
  animate(announcementTabs, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 520 });
  animate(matchNode, 'slideInRight', { startMode: 'withPrev', delay: 100, duration: 540 });
  animate(tipPanel, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 500 });
  animate(scorePanel, 'riseIn', { startMode: 'withPrev', delay: 160, duration: 520 });
  animate(progressChart, 'chartReveal', { startMode: 'withPrev', delay: 140, duration: 900 });
  animate(chartNote, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 220, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  // 按下 / 松开反馈与按键交互
  const chimeClip = animate(chimeBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(chimeBtn, 'pressDown', [act.play('brd-audio-btn', chimeClip.id)]);
  interact(chimeBtn, 'pressUp', [act.stop('brd-audio-btn', chimeClip.id, true)]);
  const scoreClip = animate(scoreCheckBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(scoreCheckBtn, 'pressDown', [act.play('brd-score-check', scoreClip.id)]);
  interact(scoreCheckBtn, 'pressUp', [act.stop('brd-score-check', scoreClip.id, true)]);
  const brdNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('brd-next', brdNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('brd-next', brdNextClip.id, true)]);

  interact(p, 'pageEnter', [
    act.setVar('brd_score', '60'),
    act.setVar('tip_open', '0'),
    act.setVar('brd_match', ''),
    act.hide('brd-praise', 'none'),
    act.hide('brd-encourage', 'none'),
    act.hide('brd-hidden-tip', 'none'),
    act.hide('brd-img-note', 'none'),
    act.show('brd-score-default', 'none'),
    act.show('brd-key-hint', 'none'),
    act.wait(300),
    act.hide('brd-img-note', 'fade'),
  ]);
  interact(p, 'keyDown', toggleTipActions(), { key: 'h' });
  interact(p, 'backgroundClick', [
    act.hide('brd-praise', 'fade'),
    act.hide('brd-encourage', 'fade'),
    act.show('brd-score-default', 'none'),
    act.hide('brd-img-note', 'fade'),
  ]);

  richNotes(p, {
    minutes: 5,
    script: '先看左侧登机口插画：柜台、候机座椅、航班信息屏与落地窗外的客机；把鼠标移到图上或双击图片，可以查看提示并播放提示音。随后切换 4 个标签学习常见广播句式：开始登机 Now boarding、最后召集 Final call、航班延误 Delayed、登机口变更 Gate change；再完成中间连线配对，把英文提示与中文含义对应。拖动右侧「练习得分」滑块给自己自评（0~100 分），动态文本会实时显示 {{brd_score}} 分，点击「查看自评反馈」，≥80 分会播放通关提示音并显示表扬，否则显示鼓励语。底部柱状图展示各环节掌握度（示例数据），可据此安排复习。点击「切换广播小贴士」或按 H 可切换关键词提示，按「停止」可停止提示音。最后请学生用一句话播报：Flight EN-2026 to London is now boarding at Gate B12.',
    goal: '熟悉四种常见机场广播句式，能快速听出航班号、登机口与时间三类关键信息，并能用一句话播报登机信息。',
    points: [
      'Now boarding at B12：正在 B12 登机口登机。',
      'Final call for Flight EN-2026：EN-2026 最后一次登机广播，需立即前往登机口。',
      'Flight delayed by 30 minutes：航班延误 30 分钟；Gate has changed to B15：登机口变更为 B15。',
      '听广播抓三要素：Flight 航班号、Gate 登机口、Boarding time / Delay 时间。',
      '自评得分 brd_score 由滑块写入，≥ 80 分触发高分反馈与通关提示音。',
    ],
    question: '如果听到 Final call for Flight EN-2026 at Gate B12，你应该怎么做？',
    answer: '立刻带好护照和登机牌前往 B12 登机口；Final call 是最后一次登机广播，不能再停留或购物。',
    operation: '在登机口插画上悬停或双击查看提示；点击 4 个标签切换广播句式；完成配对；拖动滑块并点「查看自评反馈」；点提示音 / 停止按钮试听；按 H 切换广播小贴士。',
    transition: '听懂广播后，进入第 7 页「行程时间线」，用 First / Then / After that / Finally 把整个机场流程串起来。',
    board: 'boarding 登机 · final call 最后召集 · delayed 延误 · gate change 登机口变更 · Gate B12 / B15。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 到达与转机

function buildArrivalPage(): Page {
  const p = page(
    'air-arrival', '到达与转机',
    { type: 'gradient', color: '#F4FBF8', color2: '#E2F1EB', angle: 150 },
    { type: 'slideDown', duration: 500, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('arr-kicker', '到达与转机 · ARRIVAL & DEPARTURE', C.mintDeep, 1000);
  const num = pageNum('arr-num', '10 / 11', C.muted);
  const title = pageTitle('arr-title', '顺利抵达：入境、转机与课后作业', C.navy, 1360);
  const sub = pageSub('arr-sub', '切换到达与转机两段情景对话，完成登机牌补全、对话排序与转机小测，最后查看课堂流程并领取分层口语作业，用英文顺利通关，自信出发。', C.body, 1520);

  // 左列：可切换情景对话 + 分层口语作业 + 打卡与提示音
  const sceneBtn1 = btn({
    id: 'arr-scene-btn-1', name: '到达对话场景按钮', x: 286, y: 10, width: 112, height: 38,
    label: '到达 Arrival', hoverEffect: 'lift',
    style: { background: C.mintDeep, hoverBackground: '#177765', textColor: '#FFFFFF', fontSize: 14.5, fontWeight: 700, radius: 19, borderColor: C.mintDeep, borderWidth: 0, paddingX: 8 },
  });
  const sceneBtn2 = btn({
    id: 'arr-scene-btn-2', name: '转机对话场景按钮', x: 406, y: 10, width: 112, height: 38,
    label: '转机 Transfer', hoverEffect: 'lift',
    style: { background: '#F2F7F3', hoverBackground: '#E3F1EB', textColor: C.navy, fontSize: 14.5, fontWeight: 600, radius: 19, borderColor: C.borderMint, borderWidth: 2, paddingX: 8 },
  });
  const dialogPanel = group(
    [
      shape('roundRect', { id: 'arr-dialog-bg', name: '情景对话面板背景', x: 0, y: 0, width: 540, height: 316, radius: 22, fill: { type: 'solid', color: C.paper }, stroke: { color: C.borderMint, width: 2 }, shadow: shadowLight }),
      t({ id: 'arr-dialog-title', name: '情景对话标题', x: 24, y: 10, width: 250, height: 30, text: '情景对话 · DIALOG', style: { fontSize: 20, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      sceneBtn1, sceneBtn2,
      shape('rect', { id: 'arr-scene-bar-1', name: '到达场景指示条', x: 296, y: 51, width: 92, height: 4, radius: 2, fill: { type: 'solid', color: C.mintDeep } }),
      shape('rect', { id: 'arr-scene-bar-2', name: '转机场景指示条', x: 416, y: 51, width: 92, height: 4, radius: 2, visible: false, fill: { type: 'solid', color: C.mintDeep } }),
    ],
    { id: 'arr-dialog', name: '情景对话切换面板', x: 120, y: 226, width: 540, height: 316 },
  );

  interface DialogueTurn {
    role: string;
    text: string;
    who: 'officer' | 'you';
  }

  /** 生成一组情景对话气泡：role 小标签 + 圆角气泡 + 英文台词 */
  const buildSceneBubbles = (
    prefix: string,
    groupId: string,
    name: string,
    turns: DialogueTurn[],
    visible: boolean,
  ): GroupNode => {
    const children: SceneNode[] = [];
    turns.forEach((turn, index) => {
      const rowY = 64 + index * 60;
      const officer = turn.who === 'officer';
      children.push(
        t({
          id: `${prefix}-role-${index + 1}`, name: `对话角色 ${index + 1}`, x: 26, y: rowY, width: 260, height: 16,
          text: turn.role,
          style: { fontSize: 12.5, fontWeight: 700, color: officer ? C.coralInk : C.mintDeep, valign: 'middle', lineHeight: 1.2, wrap: false },
        }),
        shape('roundRect', {
          id: `${prefix}-bubble-${index + 1}`, name: `对话气泡 ${index + 1}`, x: 20, y: rowY + 16, width: 500, height: 42, radius: 14,
          fill: { type: 'solid', color: officer ? '#F4EBDD' : '#DDF2EA' },
          stroke: { color: officer ? '#E8D9BE' : '#B9DFD2', width: 1.2 },
        }),
        t({
          id: `${prefix}-line-${index + 1}`, name: `对话台词 ${index + 1}`, x: 34, y: rowY + 18, width: 472, height: 38,
          text: turn.text,
          style: { fontSize: 15.5, fontWeight: 500, color: C.navy, valign: 'middle', lineHeight: 1.35, wrap: true },
        }),
      );
    });
    return group(children, { id: groupId, name, x: 120, y: 226, width: 540, height: 316, visible });
  };

  const arrivalScene = buildSceneBubbles('arr-arr', 'arr-scene-arr', '到达情景对话', [
    { role: '工作人员 · Officer', text: 'Welcome to London! May I see your passport, please?', who: 'officer' },
    { role: '旅客 · You', text: 'Here you are. I am here for a short holiday.', who: 'you' },
    { role: '工作人员 · Officer', text: 'How long will you stay in London?', who: 'officer' },
    { role: '旅客 · You', text: 'For ten days. Where can I collect my luggage?', who: 'you' },
  ], true);
  const transferScene = buildSceneBubbles('arr-tr', 'arr-scene-trans', '转机情景对话', [
    { role: '工作人员 · Officer', text: 'Are you transferring to another flight?', who: 'officer' },
    { role: '旅客 · You', text: 'Yes. I am flying to Manchester with Flight EN-3088.', who: 'you' },
    { role: '工作人员 · Officer', text: 'Please follow the Transfer sign and go to Gate B15.', who: 'officer' },
    { role: '旅客 · You', text: 'Thank you. Do I need to check in again?', who: 'you' },
  ], false);

  const homeworkSpecs = [
    { icon: 'mic', color: C.mintDeep, bg: '#E6F7F1', text: '基础 · 跟读录音：朗读 3 组机场对话，注意语音语调。' },
    { icon: 'users', color: C.coral, bg: '#FDE7DF', text: '提高 · 双人表演：分角色表演到达与转机对话。' },
    { icon: 'bell', color: C.navy, bg: '#ECE4D4', text: '挑战 · 英文播报：用 3 句话播报你的一次飞行行程。' },
  ];
  const homeworkChildren: SceneNode[] = [
    shape('roundRect', { id: 'arr-homework-bg', name: '口语作业面板背景', x: 0, y: 0, width: 540, height: 204, radius: 22, fill: { type: 'solid', color: C.paper }, stroke: { color: C.borderMint, width: 2 }, shadow: shadowLight }),
    t({ id: 'arr-homework-title', name: '口语作业标题', x: 22, y: 12, width: 300, height: 30, text: '分层口语作业 · HOMEWORK', style: { fontSize: 20, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: 'arr-homework-sub', name: '口语作业说明', x: 300, y: 14, width: 218, height: 26, text: '任选一档，建议三档全做', style: { fontSize: 14, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
  ];
  homeworkSpecs.forEach((spec, index) => {
    const rowY = 48 + index * 50;
    homeworkChildren.push(
      shape('roundRect', { id: `arr-homework-row-${index + 1}`, name: `作业条目背景 ${index + 1}`, x: 20, y: rowY, width: 500, height: 42, radius: 12, fill: { type: 'solid', color: '#F7F2E7' }, stroke: { color: '#E8DCC6', width: 1.2 } }),
      icon({ id: `arr-homework-icon-${index + 1}`, name: `作业图标 ${index + 1}`, x: 30, y: rowY + 5, width: 32, height: 32, icon: spec.icon, color: spec.color, strokeWidth: 2, background: { type: 'solid', color: spec.bg }, radius: 10 }),
      t({ id: `arr-homework-line-${index + 1}`, name: `作业内容 ${index + 1}`, x: 74, y: rowY + 4, width: 432, height: 34, text: spec.text, style: { fontSize: 15.5, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.35, wrap: false } }),
    );
  });
  const homework = group(homeworkChildren, { id: 'arr-homework', name: '分层口语作业面板', x: 120, y: 550, width: 540, height: 204 });

  const checkBtn = btn({
    id: 'arr-check-btn', name: '完成打卡按钮', x: 20, y: 44, width: 210, height: 44,
    label: '完成打卡', icon: 'check', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 19, fontWeight: 700, radius: 22, borderColor: C.coral, borderWidth: 0, paddingX: 14 },
  });
  const audioBtn = btn({
    id: 'arr-audio-btn', name: '播放提示音按钮', x: 242, y: 44, width: 130, height: 44,
    label: '提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.mintDeep, hoverBackground: '#177765', textColor: '#FFFFFF', fontSize: 18, fontWeight: 700, radius: 22, borderColor: C.mintDeep, borderWidth: 0, paddingX: 12 },
  });
  const stopBtn = btn({
    id: 'arr-stop-btn', name: '停止提示音按钮', x: 384, y: 44, width: 136, height: 44,
    label: '停止', icon: 'stop', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#EFE7D8', hoverBackground: '#E2D7C1', textColor: C.navy, fontSize: 18, fontWeight: 600, radius: 22, borderColor: '#D9C9AE', borderWidth: 2, paddingX: 10 },
  });
  const actionPanel = group(
    [
      shape('roundRect', { id: 'arr-action-bg', name: '打卡面板背景', x: 0, y: 0, width: 540, height: 148, radius: 22, fill: { type: 'solid', color: C.paper }, stroke: { color: C.borderMint, width: 2 }, shadow: shadowLight }),
      t({ id: 'arr-action-title', name: '打卡面板标题', x: 20, y: 10, width: 260, height: 30, text: '完成打卡与提示音', style: { fontSize: 20, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: 'arr-action-sub', name: '打卡面板说明', x: 240, y: 12, width: 280, height: 26, text: '按 R 重置本页 · 按 S 停止提示音', style: { fontSize: 14, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      checkBtn, audioBtn, stopBtn,
      t({ id: 'arr-hint-default', name: '打卡默认提示', x: 20, y: 94, width: 500, height: 44, text: '完成三项练习后点「完成打卡」，全部正确会播放通关提示音。', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'arr-ok', name: '打卡全对反馈', x: 20, y: 94, width: 500, height: 44, visible: false, text: '三项全对！到达与转机流程全部掌握。', style: { fontSize: 16, fontWeight: 700, color: '#EAFBF5', align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: C.mintDeep }, padding: 6, radius: 14 }),
      t({ id: 'arr-retry', name: '打卡待补做反馈', x: 20, y: 94, width: 500, height: 44, visible: false, text: '还有任务没完成，检查填空、排序和转机小测。', style: { fontSize: 16, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false }, background: { type: 'solid', color: C.coralPale }, padding: 6, radius: 14 }),
    ],
    { id: 'arr-action-panel', name: '打卡与提示音面板', x: 120, y: 766, width: 540, height: 148 },
  );

  // 中列：登机牌信息补全 + 到达对话排序
  const passFill = fillBlank({
    id: 'arr-fill', name: '登机牌信息补全填空', x: 700, y: 226, width: 540, height: 346,
    prefix: '登机牌 BOARDING PASS：EN-2026 · B12 · 18A · 18 JUL',
    question: '根据登机牌补全 3 个信息（填英文或数字）：',
    blanks: [
      { id: 'arr-blank-1', label: '① Flight 航班号', placeholder: '如 EN-2026', answers: ['EN-2026', 'en-2026', 'EN2026'], width: 170 },
      { id: 'arr-blank-2', label: '② Gate 登机口', placeholder: '如 B12', answers: ['B12', 'b12'], width: 170 },
      { id: 'arr-blank-3', label: '③ Seat 座位', placeholder: '如 18A', answers: ['18A', '18a'], width: 170 },
    ],
    explanation: 'EN-2026 是航班号，B12 是登机口，18A 是座位号。',
    correctText: '登机牌信息全对！出发前记得核对这三项。',
    wrongText: '还有信息填错了，对照登机牌再检查一遍。',
    variableName: 'arr_fill',
    style: {
      questionColor: C.navy, textColor: C.body, cardBg: C.paper, cardBorder: C.borderMint,
      inputBg: '#F7FBF9', inputBorder: '#A9CEC1', focusColor: C.mintDeep, accent: C.mintDeep,
      correctColor: '#1E8F6A', wrongColor: C.coral, fontSize: 19, questionSize: 21, radius: 22,
    },
    shadow: shadowLight,
  });

  const dialogueSort = sortable({
    id: 'arr-sort', name: '到达大厅对话排序', x: 700, y: 584, width: 540, height: 332,
    prompt: '把到达大厅的对话按先后顺序排好：',
    items: [
      { id: 'arr-sort-1', text: 'Officer: Welcome to London! May I see your passport?' },
      { id: 'arr-sort-2', text: 'You: Here you are. I am here for a short holiday.' },
      { id: 'arr-sort-3', text: 'Officer: How long will you stay in London?' },
      { id: 'arr-sort-4', text: 'You: For ten days. Where can I collect my luggage?' },
    ],
    correctOrder: ['arr-sort-1', 'arr-sort-2', 'arr-sort-3', 'arr-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'arr_sort',
    explanation: '到达 → 入境问答 → 提取行李 → 转机柜台。',
    correctText: '顺序正确！到达对话衔接自然。',
    wrongText: '顺序还不对，先问好再逐句作答。',
    style: {
      promptColor: C.navy, itemBg: '#FFFFFF', itemBorder: '#BFDCD2', itemTextColor: C.ink,
      activeBg: '#EAF6F1', activeBorder: C.mintDeep, correctColor: C.ok, wrongColor: C.err,
      accent: C.coral, fontSize: 16, radius: 14,
    },
    shadow: shadowLight,
  });

  // 右列：转机小测 + 课堂流程步骤条
  const transferQuiz = quiz({
    id: 'arr-quiz', name: '转机情景小测', x: 1260, y: 226, width: 540, height: 470,
    prefix: '转机小测 · TRANSFER CHECK',
    question: '在转机柜台，工作人员问 Are you transferring? 你应该怎么回答？',
    options: [
      { id: 'arr-quiz-a', text: 'Yes, I am transferring to EN-3088.', correct: true },
      { id: 'arr-quiz-b', text: 'No, I am going to collect my bags.', correct: false },
      { id: 'arr-quiz-c', text: 'Here is my passport and boarding pass.', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'arr_quiz',
    explanation: '转机要听 Transfer 指示牌，并记住下一程航班号 EN-3088。',
    correctText: '答对了！转机时说明下一程航班号。',
    wrongText: '再想想：工作人员问你是否转机，应回答下一程航班。',
    style: {
      questionColor: C.navy, textColor: C.body, cardBg: C.paper, cardBorder: C.borderMint,
      optionBg: '#F7FBF9', optionHoverBg: '#EAF6F1', accent: C.mintDeep,
      correctColor: C.ok, wrongColor: C.err, fontSize: 18, questionSize: 21, radius: 22,
    },
    shadow: shadowLight,
  });

  const flowStepper = stepper({
    id: 'arr-stepper', name: '课堂流程步骤条', x: 1260, y: 714, width: 540, height: 202,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'flow_step',
    steps: [
      { id: 'arr-step-1', title: '① 词汇与值机', desc: '翻卡配对 · 值机对话', icon: 'book' },
      { id: 'arr-step-2', title: '② 安检与登机', desc: '补全排序 · 广播自评', icon: 'shield' },
      { id: 'arr-step-3', title: '③ 时间线与挑战', desc: '行程排序 · 角色扮演', icon: 'flag' },
      { id: 'arr-step-4', title: '④ 到达与作业', desc: '到达转机 · 口语作业', icon: 'send' },
    ],
    style: {
      accent: C.mintDeep, doneColor: '#2F8E79', lineColor: C.borderMint, titleColor: C.navy, descColor: C.body,
      cardBg: C.paper, borderColor: C.borderMint, titleSize: 17, descSize: 13, radius: 16,
    },
  });

  const prevBtn = navBtn({ id: 'arr-prev', label: '上一页：随堂检测', x: 120, y: 930, width: 230, icon: 'arrowLeft', tone: 'light', fontSize: 20 });
  interact(prevBtn, 'click', [act.goto('air-quiz')]);
  const resetBtn = navBtn({ id: 'arr-reset', label: '重置本页', x: 364, y: 930, width: 170, icon: 'refresh', tone: 'light', fontSize: 20 });
  const homeBtn = navBtn({ id: 'arr-home', label: '封面', x: 548, y: 930, width: 150, icon: 'home', tone: 'light', fontSize: 20 });
  interact(homeBtn, 'click', [act.goto('air-cover')]);
  const nextBtn = navBtn({ id: 'arr-next', label: '下一页：课堂小结', x: 1470, y: 930, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-summary')]);
  const hint = t({
    id: 'arr-hint', name: '操作提示', x: 716, y: 946, width: 740, height: 34, text: '三项练习后点「完成打卡」，按 R 重置本页，按 S 停止提示音，再进入课堂小结。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  add(
    p, kicker, num, title, sub,
    dialogPanel, arrivalScene, transferScene, homework, actionPanel,
    passFill, dialogueSort, transferQuiz, flowStepper,
    prevBtn, resetBtn, homeBtn, nextBtn, hint,
  );

  // 交互：切换到达 / 转机情景
  const resetArrivalView = (): Action[] => [
    act.show('arr-scene-arr', 'none'),
    act.hide('arr-scene-trans', 'none'),
    act.show('arr-scene-bar-1', 'none'),
    act.hide('arr-scene-bar-2', 'none'),
  ];
  interact(sceneBtn1, 'click', [
    act.audio(AUDIO_CHIME),
    act.show('arr-scene-arr', 'fade'),
    act.hide('arr-scene-trans', 'fade'),
    act.show('arr-scene-bar-1', 'none'),
    act.hide('arr-scene-bar-2', 'none'),
  ]);
  interact(sceneBtn2, 'click', [
    act.audio(AUDIO_CHIME),
    act.show('arr-scene-trans', 'fade'),
    act.hide('arr-scene-arr', 'fade'),
    act.show('arr-scene-bar-2', 'none'),
    act.hide('arr-scene-bar-1', 'none'),
  ]);
  interact(homework, 'doubleClick', [act.audio(AUDIO_CHIME)]);

  // 交互：完成打卡条件分支 / 提示音 / 停止
  const retryArrival = (): Action[] => [act.hide('arr-ok', 'none'), act.show('arr-retry', 'rise'), act.audio(AUDIO_CHIME)];
  interact(checkBtn, 'click', [
    act.hide('arr-hint-default', 'fade'),
    act.hide('arr-ok', 'fade'),
    act.hide('arr-retry', 'fade'),
    act.wait(250),
    act.branch(
      when('arr_quiz', 'eq', 'correct'),
      [
        act.branch(
          when('arr_fill', 'eq', '1'),
          [
            act.branch(
              when('arr_sort', 'eq', '1'),
              [act.hide('arr-retry', 'none'), act.show('arr-ok', 'pop'), act.audio(AUDIO_SUCCESS)],
              retryArrival(),
            ),
          ],
          retryArrival(),
        ),
      ],
      retryArrival(),
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(audioBtn, 'click', [act.audio(AUDIO_CHIME)]);
  interact(audioBtn, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);
  interact(stopBtn, 'click', [act.stopAudio()]);

  interact(resetBtn, 'click', [
    act.setVar('arr_fill', '0'),
    act.setVar('arr_sort', '0'),
    act.setVar('arr_quiz', ''),
    act.setVar('flow_step', '0'),
    act.hide('arr-ok', 'none'),
    act.hide('arr-retry', 'none'),
    act.show('arr-hint-default', 'none'),
    ...resetArrivalView(),
    act.resetPage(),
  ]);

  // 按下 / 松开反馈与按键交互
  const checkClip = animate(checkBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(checkBtn, 'pressDown', [act.play('arr-check-btn', checkClip.id)]);
  interact(checkBtn, 'pressUp', [act.stop('arr-check-btn', checkClip.id, true)]);
  const audioClip = animate(audioBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(audioBtn, 'pressDown', [act.play('arr-audio-btn', audioClip.id)]);
  interact(audioBtn, 'pressUp', [act.stop('arr-audio-btn', audioClip.id, true)]);
  const arrNextClip = animate(nextBtn, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(nextBtn, 'pressDown', [act.play('arr-next', arrNextClip.id)]);
  interact(nextBtn, 'pressUp', [act.stop('arr-next', arrNextClip.id, true)]);
  const sceneClip = animate(sceneBtn2, 'hover-glow', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420 });
  interact(sceneBtn2, 'pressDown', [act.play('arr-scene-btn-2', sceneClip.id)]);
  interact(sceneBtn2, 'pressUp', [act.stop('arr-scene-btn-2', sceneClip.id, true)]);

  interact(p, 'pageEnter', [
    act.setVar('arr_fill', '0'),
    act.setVar('arr_sort', '0'),
    act.setVar('arr_quiz', ''),
    act.setVar('flow_step', '0'),
    act.hide('arr-ok', 'none'),
    act.hide('arr-retry', 'none'),
    act.show('arr-hint-default', 'none'),
    ...resetArrivalView(),
    act.wait(300),
    act.show('arr-scene-arr', 'none'),
  ]);
  interact(p, 'keyDown', [
    act.setVar('arr_fill', '0'),
    act.setVar('arr_sort', '0'),
    act.setVar('arr_quiz', ''),
    act.setVar('flow_step', '0'),
    act.hide('arr-ok', 'none'),
    act.hide('arr-retry', 'none'),
    act.show('arr-hint-default', 'none'),
    ...resetArrivalView(),
    act.resetPage(),
  ], { key: 'r' });
  interact(p, 'keyDown', [act.stopAudio()], { key: 's' });
  interact(p, 'backgroundClick', [
    act.hide('arr-ok', 'fade'),
    act.hide('arr-retry', 'fade'),
    act.show('arr-hint-default', 'none'),
  ]);

  // 入场节奏：标题 → 对话与作业 → 练习区 → 流程条 → 底栏
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 460 });
  animate(title, 'riseIn', { duration: 520 });
  animate(sub, 'fadeIn', { duration: 420 });
  animate(dialogPanel, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 520 });
  animate(arrivalScene, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 460 });
  animate(homework, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 500 });
  animate(actionPanel, 'riseIn', { startMode: 'withPrev', delay: 150, duration: 500 });
  animate(passFill, 'slideInRight', { startMode: 'withPrev', delay: 100, duration: 540 });
  animate(dialogueSort, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(transferQuiz, 'slideInLeft', { startMode: 'withPrev', delay: 100, duration: 540 });
  animate(flowStepper, 'riseIn', { startMode: 'withPrev', delay: 140, duration: 520 });
  animate(prevBtn, 'riseIn', { startMode: 'withPrev', delay: 220, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(homeBtn, 'riseIn', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 360 });

  richNotes(p, {
    minutes: 6,
    script: '本页先做两段情景对话：点击「到达 Arrival」和「转机 Transfer」切换员工与旅客的四句问答，重点跟读 passport、holiday、how long、luggage、transferring、Flight EN-3088 与 Transfer sign。接着在中间「登机牌信息」补全 3 个空：Flight 航班号 EN-2026、Gate 登机口 B12、Seat 座位 18A；再把到达大厅的 4 句对话按先后顺序排好，理清“到达 → 入境问答 → 提取行李 → 转机柜台”。右侧完成「转机小测」：工作人员问 Are you transferring? 要回答 Yes, I am transferring to EN-3088. 下方课堂流程步骤条可点击回顾四个学习环节；左下方查看分三档的口语作业（基础跟读录音、提高双人表演、挑战英文播报）。三项练习完成后点击「完成打卡」，全部正确会播放通关提示音；按提示音按钮可单独试听，按「停止」或 S 键可停止提示音，按 R 重置本页。',
    goal: '能在入境与转机场景中听懂并用英文完成基本问答，读懂登机牌上的航班号、登机口与座位号，并明确课后分层口语作业。',
    points: [
      '到达入境：May I see your passport? — Here you are. / How long will you stay? — For ten days.',
      '提取行李：Where can I collect my luggage? 行李提取处通常跟随 Baggage claim 指示牌。',
      '转机：Are you transferring? — Yes, I am flying to Manchester with Flight EN-3088.',
      '登机牌三要素：Flight 航班号 EN-2026、Gate 登机口 B12、Seat 座位 18A。',
      '分层作业：基础跟读录音、提高双人对话表演、挑战 3 句英文行程播报。',
    ],
    question: '在转机柜台，工作人员问 Are you transferring? 你应该怎么回答？',
    answer: 'Yes, I am transferring to EN-3088. 然后按工作人员指引跟随 Transfer 指示牌前往 B15 登机口；如有疑问可问 Do I need to check in again?',
    operation: '点击「到达 / 转机」切换对话；完成登机牌填空与对话排序；完成转机小测；点击流程步骤条回顾环节；点「完成打卡」查看反馈；点「提示音 / 停止」或按 S 试听与停止；按 R 重置本页。',
    transition: '下一站进入第 11 页「课堂小结」，回看四段学习旅程与课后任务，并可直接回到封面重新开课。',
    board: 'arrival 到达 · transfer 转机 · passport 护照 · luggage 行李 · Transfer sign 转机指示牌 · Gate B15。',
  });
  return p;
}

/** 创建「At the Airport：机场出行英语情景课」内置模板项目（11 页，1920×1080） */
export function createEnglishAirportTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildVocabPage(),
    buildDialoguePage(),
    buildInfoPage(),
    buildSecurityPage(),
    buildBoardingPage(),
    buildTimelinePage(),
    buildRoleplayPage(),
    buildQuizPage(),
    buildArrivalPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: 'At the Airport：机场出行英语情景课',
    description: '机场出行英语情景互动课件：登机牌视觉贯穿 11 页，覆盖词汇翻卡与配对、三幕值机对话热点、登机牌信息表、安检情景（对话补全 / 流程排序 / 情景热点 / 词汇翻卡 / 听力小测）、登机与广播（句式标签页 / 匹配 / 自评滑块与动态文本 / 掌握度柱状图）、行程时间线与口语打卡、角色扮演挑战、随堂检测、到达与转机（情景对话 / 对话排序 / 登机牌补全 / 转机小测 / 课堂流程 / 分层口语作业）与课堂小结，内嵌原创插画与提示音，适合中学英语情景课投影互动。',
    templateId: 'english-airport',
    pages,
    variables: vars(
      ['speak_done', '20'],
      ['tasks_done', '0'],
      ['quiz_match', ''],
      ['quiz_q1', ''],
      ['quiz_q2', ''],
      ['sec_fill', '0'],
      ['sec_sort', '0'],
      ['sec_quiz', ''],
      ['brd_match', ''],
      ['brd_score', '60'],
      ['tip_open', '0'],
      ['arr_fill', '0'],
      ['arr_sort', '0'],
      ['arr_quiz', ''],
      ['flow_step', '0'],
    ),
    assets: [
      svgAsset({ id: ASSET_SECURITY, name: '安检情景插画.svg', svg: SECURITY_SCENE_SVG }),
      svgAsset({ id: ASSET_TERMINAL, name: '登机口场景插画.svg', svg: TERMINAL_SCENE_SVG }),
      chimeAsset({ id: AUDIO_CHIME, name: '课堂提示音.wav', variant: 'chime' }),
      chimeAsset({ id: AUDIO_SUCCESS, name: '通关提示音.wav', variant: 'success' }),
    ],
  });

  // 游戏化后处理：SKYWAY 航空通关玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'playful',
    badges: [
      badge('badge-air-first', '首飞旅客', '连续 2 题首次作答正确', 'rocket', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-air-vocab', '词汇达人', '3 题以上首答正确率 80%', 'book', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-air-security', '安检通关', '2 题无提示全对', 'shield', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-air-roleplay', '情景演员', '累计表现分达到 500', 'mic', { kind: 'scoreAtLeast', points: 500 }),
      badge('badge-air-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-air-listener', '广播听手', '经验等级达到 Lv.3', 'bell', { kind: 'levelAtLeast', level: 3 }),
      badge('badge-air-gold', '金色登机牌', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-air-1', '出发词汇', 'air-vocab'),
      pathNode('lp-air-2', '值机对话', 'air-dialogue'),
      pathNode('lp-air-3', '安检情景', 'air-security'),
      pathNode('lp-air-4', '登机广播', 'air-boarding'),
      pathNode('lp-air-5', '随堂检测', 'air-quiz'),
      pathNode('lp-air-6', '到达转机', 'air-arrival'),
      pathNode('lp-air-7', '课堂小结', 'air-summary'),
    ],
    chapters: {
      'air-vocab': { index: '01', total: '04', title: '出发大厅', subtitle: '认读登机牌与核心词汇' },
      'air-security': { index: '02', total: '04', title: '安检通道', subtitle: '听、填、排三任务通关' },
      'air-roleplay': { index: '03', total: '04', title: '角色扮演', subtitle: '综合运用机场情景对话' },
      'air-arrival': { index: '04', total: '04', title: '到达与转机', subtitle: '到达对话与随堂检测' },
    },
    transitions: {
      'air-dialogue': 'flip',
      'air-info': 'slideLeft',
      'air-boarding': 'push',
      'air-timeline': 'slideUp',
      'air-quiz': 'wipe',
    },
    goalCard: {
      title: '目标：集齐 6 枚通关章',
      points: ['配对机场核心词汇', '完成安检三任务', '随堂检测答对两题'],
      minutes: 45,
      rewardPreview: '金色登机牌',
    },
    hook: { text: '航班 EN-2026 即将起飞，登机牌看懂了吗？', x: 1000, y: 932, width: 680, height: 60 },
  });
  return project;
}
