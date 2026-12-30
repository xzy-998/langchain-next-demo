/**
 * 内置模板：At the Airport：机场出行英语情景课
 * 旅行海报 / 登机牌视觉：海军蓝 #132B3E、珊瑚橙 #F25C3D、米白登机牌卡片与薄荷绿点缀；
 * 30 页结构：封面登机牌 → 词汇翻卡与配对 → 三幕值机对话 → 登机牌信息表 → 安检情景（对话补全 / 流程排序 / 情景热点 / 词汇翻卡 / 听力小测 / 计时）
 * → 登机与广播（广播句式标签页 / 英文提示配对 / 自评滑块 + 动态文本 / 掌握度柱状图 / 登机口插画）
 * → 行程时间线与口语打卡 → 角色扮演挑战 → 随堂检测 → 到达与转机（情景对话 / 对话排序 / 登机牌补全 / 转机小测 / 课堂流程步骤条 / 分层口语作业）
 * → 第 05 章闯关游戏厅（打地鼠算术 / 值机流程排序 / 行李称重滑块 / 登机四步连点 / 单词翻牌记忆）
 * → 第 06 章情境任务站（值机对话补全 / 安检提示配对 / 登机口广播听辨 / 入境问答 / 机场咖啡店）
 * → 第 07 章拓展与复盘（航班时刻推算 / 机场礼仪 / 广播跟读打卡 / 全课复盘路线 / 高频句速查 / 自评护照）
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
    'air-cover', '登机口启程',
    { type: 'gradient', color: C.navyDeep, color2: '#1A3F57', angle: 135 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 底层装饰
  const haloRing = shape('ellipse', {
    id: 'cv-halo-ring', name: '背景装饰圆环', x: 1440, y: 70, width: 460, height: 460,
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
    text: '从值机、安检到登机与到达，用 30 页互动情景，把机场里最常用的英文一次说清楚，让每一次出发都更从容。',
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
    id: 'cv-hint', name: '操作提示', x: 544, y: 716, width: 420, height: 40, text: '点击开始 · 共 30 页 · 约 83 分钟',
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
  const num = pageNum('cv-num', '01 / 30', C.onDarkMuted);

  add(p, haloRing, mintDot, coralDot, kicker, num, title, passCard, sub, desc, ...chips, startBtn, hint, coverNote, coverFlip, audioBtn, fullBtn, startTip, audioTip, routeLabel, ...routeDashes, routePlane);

  // 入场节奏：先标题，再登机牌，随后副标题与按钮
  animate(kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 0, duration: 420 });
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
    script: '欢迎来到「At the Airport」机场出行英语情景课。先带学生看右侧这张示例登机牌：航司 SKYWAY、航班号 EN-2026、目的地 LONDON、登机口 Gate B12、登机时间 08:40、座位 18A（信息为教学示意）。本课共 30 页，约 83 分钟，从词汇、值机对话、安检情景、登机广播到到达与转机，一步一步学会机场出行高频表达。请学生猜一猜 Gate 和 Boarding time 分别是什么意思，再点击右侧翻卡核对「三看」，然后点击「Start your journey」进入词汇登机牌页；也可按 F 键全屏演示、点击「播放提示音」试听课堂提示音，双击登机牌同样会播放提示音。',
    goal: '认识本课主题与登机牌关键字段，明确 30 页学习路线与课堂操作方式。',
    points: [
      '登机牌六个字段：Flight 航班号、Destination 目的地、Gate 登机口、Boarding time 登机时间、Seat 座位、Status 航班状态。',
      '本课路线：词汇登机牌 → 值机对话 → 信息读取 → 安检情景 → 登机与广播 → 行程时间线 → 角色扮演 → 随堂检测 → 到达与转机 → 闯关游戏厅 → 情境任务站 → 拓展与复盘 → 课堂小结。',
      '操作方式：点击按钮翻页、点击卡片翻面、点击热点看说明；按 F 全屏、按 H 查看小贴士、按 R 重置本页。',
    ],
    question: '登机牌上的 Gate 和 Boarding time 分别是什么意思？',
    answer: 'Gate 是登机口，Boarding time 是开始登机的时间；08:40 开始登机，并不是飞机起飞时间。',
    operation: '点击「播放提示音」试听，双击登机牌卡片也可播放；点击翻卡查看「三看」要点；点击「全屏演示」或按 F 键进入全屏；再点「Start your journey」进入第 2 页。',
    transition: '接下来进入第 2 页「词汇登机牌」，先翻卡认识 6 个高频词，再用连线配对巩固。',
    board: '本课 30 页 · 约 83 分钟；登机牌三看：Flight 航班号 · Gate 登机口 · Boarding time 登机时间。',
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
  const num = pageNum('voc-num', '02 / 30', C.muted);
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
    correctText: '机场配对全对！', wrongText: '有配对不正确，再检查一下吧。',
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
  const num = pageNum('dlg-num', '03 / 30', C.onDarkMuted);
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
  const num = pageNum('info-num', '04 / 30', C.muted);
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
  const num = pageNum('tl-num', '07 / 30', C.onDarkMuted);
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
  const num = pageNum('rp-num', '08 / 30', C.muted);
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
    'air-quiz', '登机小测',
    { type: 'gradient', color: '#F7F1E6', color2: '#EFE4D3', angle: 150 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('qz-kicker', '登机小测 · FLIGHT CHECK', C.coralInk, 900);
  const num = pageNum('qz-num', '09 / 30', C.muted);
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
    'air-summary', '航程复盘',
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
    id: 'sum-ring-small', name: '背景装饰小圆环', x: 1040, y: 900, width: 180, height: 180,
    fill: { type: 'none' }, stroke: { color: C.mint, width: 2, opacity: 0.16 },
  });

  const kicker = pageKicker('sum-kicker', '课堂小结 · WRAP-UP', C.mint, 900);
  const num = pageNum('sum-num', '30 / 30', C.onDarkMuted);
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
    text: 'At the Airport · 共 30 页 · 约 83 分钟 · 全课含原创插画与提示音，支持离线导出 HTML 与全屏演示，导出后也可发给学生课后复习，建议 2 人一组轮换角色。',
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
      '全课 30 页覆盖：词汇、对话、信息、安检、广播、时间线、角色扮演、检测、到达与作业。',
      '课后作业三档：基础跟读录音、提高对话表演、挑战英文播报。',
    ],
    question: '用 Could you...?、Here you are.、May I see...? 三句话编一段机场对话，你会怎么说？',
    answer: 'May I see your passport, please? — Here you are. — Could you tell me where Gate B12 is? — Go straight and turn left. Enjoy your flight!',
    operation: '点击三张卡片右上角热点查看更多例句，双击热点播放提示音；点击「再次练习」回第 8 页，「回到封面」回第 1 页，「重新开始」或按 R 键重置全部变量。',
    transition: '本课到此结束。课后请按分层作业要求完成录音、对话表演或英文播报，下次课带来分享。',
    board: 'Could you...? · Here you are. · May I see...?；全课 30 页、约 83 分钟。',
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
  const num = pageNum('sec-num', '05 / 30', C.onDarkMuted);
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
    wrongText: '流程先后没排对，再理一理步骤。',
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
  const num = pageNum('brd-num', '06 / 30', C.muted);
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
    correctText: '机场配对全对！广播句式听懂了。',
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
    targetMin: 80, targetMax: 100, targetLabel: '达标区',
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
  const num = pageNum('arr-num', '10 / 30', C.muted);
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
  const nextBtn = navBtn({ id: 'arr-next', label: '下一页：闯关游戏厅', x: 1470, y: 930, width: 330, icon: 'arrowRight', iconPosition: 'right', tone: 'coral' });
  interact(nextBtn, 'click', [act.goto('air-ext-ch05')]);
  const hint = t({
    id: 'arr-hint', name: '操作提示', x: 716, y: 946, width: 740, height: 34, text: '三项练习后点「完成打卡」，按 R 重置本页，按 S 停止提示音，再进入闯关游戏厅。',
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
    transition: '下一站进入第 11 页「闯关游戏厅」，先在打地鼠算术与流程排序中巩固词句，再走完三章拓展关卡，最后回到第 30 页课堂小结。',
    board: 'arrival 到达 · transfer 转机 · passport 护照 · luggage 行李 · Transfer sign 转机指示牌 · Gate B15。',
  });
  return p;
}

// ---------------------------------------------------------------- 扩充章节（第 11–29 页）：通用构建助手

/** 扩充页统一卡片底板（按位置传底色、描边、圆角与投影） */
function extCard(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string = C.paper,
  stroke: string = C.line,
  radius = 24,
  shadow: typeof shadowLight = shadowLight,
): ShapeNode {
  return shape('roundRect', {
    id, name: `${id} 卡片底板`, x, y, width, height, radius,
    fill: { type: 'solid', color: fill },
    stroke: { color: stroke, width: 2 },
    shadow,
  });
}

/** 扩充页胶囊标签（带底色与圆角） */
function extChip(id: string, text: string, x: number, y: number, width: number, height: number, bg: string, color: string, fontSize = 20): TextNode {
  return t({
    id, name: `胶囊标签 · ${text.slice(0, 12)}`, x, y, width, height, text,
    style: { fontSize, fontWeight: 700, color, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: bg }, padding: 8, radius: height / 2,
  });
}

/** 扩充页小标题文字 */
function extLabel(id: string, text: string, x: number, y: number, width: number, color: string, fontSize = 20, height = 32): TextNode {
  return t({
    id, name: `小标题 · ${text.slice(0, 12)}`, x, y, width, height, text,
    style: { fontSize, fontWeight: 700, color, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
}

/** 扩充页小号动作按钮 */
function extActionBtn(
  id: string, label: string, x: number, y: number, width: number, height: number,
  bg: string, hover: string, textColor: string, icon = 'arrowRight', fontSize = 21,
): ButtonNode {
  return btn({
    id, name: `${label}按钮`, x, y, width, height, label, icon, iconPosition: 'right', hoverEffect: 'lift',
    style: { background: bg, hoverBackground: hover, textColor, fontSize, fontWeight: 700, radius: height / 2, borderColor: bg, borderWidth: 0, paddingX: 18 },
  });
}

/** 扩充页页头（眉标 / 页码 / 主标题 / 导语） */
function extHeader(
  prefix: string, numText: string, kicker: string, title: string, sub: string,
  options: { dark?: boolean; titleWidth?: number } = {},
): { kicker: TextNode; num: TextNode; title: TextNode; sub: TextNode } {
  const dark = options.dark === true;
  return {
    kicker: pageKicker(`${prefix}-kicker`, kicker, dark ? C.mint : C.coralInk, 1100),
    num: pageNum(`${prefix}-num`, numText, dark ? C.onDarkMuted : C.muted),
    title: pageTitle(`${prefix}-title`, title, dark ? C.onDark : C.navy, options.titleWidth ?? 1360),
    sub: pageSub(`${prefix}-sub`, sub, dark ? C.onDarkSoft : C.body, 1500),
  };
}

/** 扩充页页头入场：眉标 → 标题 → 导语同属首拍，首屏约 520ms 完成 */
function extEnterHeader(header: { kicker: TextNode; title: TextNode; sub: TextNode }): void {
  animate(header.kicker, 'fadeIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(header.title, 'riseIn', { startMode: 'delay', delay: 0, duration: 540 });
  animate(header.sub, 'fadeIn', { startMode: 'delay', delay: 0, duration: 420 });
}

/** 扩充页底部导航：上一页 / 下一页（自动绑定 gotoPage） */
function extNav(
  prefix: string, prevLabel: string, prevPageId: string, nextLabel: string, nextPageId: string,
  options: { dark?: boolean; nextTone?: NavTone } = {},
): { prevBtn: ButtonNode; nextBtn: ButtonNode } {
  const dark = options.dark === true;
  const prevBtn = navBtn({ id: `${prefix}-prev`, label: prevLabel, x: 120, y: 930, width: 330, icon: 'arrowLeft', tone: dark ? 'darkGhost' : 'light' });
  interact(prevBtn, 'click', [act.goto(prevPageId)]);
  const nextBtn = navBtn({ id: `${prefix}-next`, label: nextLabel, x: 1430, y: 930, width: 370, icon: 'arrowRight', iconPosition: 'right', tone: options.nextTone ?? (dark ? 'coral' : 'navy') });
  interact(nextBtn, 'click', [act.goto(nextPageId)]);
  return { prevBtn, nextBtn };
}

/** 扩充页「重新开始」按钮：重置指定变量并重播本页 */
function extResetBtn(
  prefix: string, resets: [string, string][], options: { dark?: boolean; x?: number; y?: number } = {},
): ButtonNode {
  const node = navBtn({
    id: `${prefix}-reset`, label: '重新开始', x: options.x ?? 470, y: options.y ?? 930, width: 200, icon: 'refresh',
    tone: options.dark ? 'darkGhost' : 'light', fontSize: 21,
  });
  interact(node, 'click', [...resets.map(([name, value]) => act.setVar(name, value)), act.resetPage()]);
  return node;
}

// ---------------------------------------------------------------- 11 章节页 05 · 闯关游戏厅

function buildExtChapter05(): Page {
  const p = page(
    'air-ext-ch05', '闯关游戏厅',
    { type: 'gradient', color: '#0B2230', color2: '#1C4B5C', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('ech5', '11 / 30', 'CHAPTER 05 · 闯关游戏厅', '闯关游戏厅：四关挑战等你来', '算术、排序、称重、连点四个小游戏，把词汇、流程与数字表达玩着学会。', { dark: true });
  const spark = effect({
    id: 'ech5-spark', name: '章节星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.mint, C.gold, C.coral, C.cream], count: 34, speed: 0.85, size: 0.9, loop: false, autoPlay: true,
  });
  const haloRing = shape('ellipse', { id: 'ech5-halo', name: '章节装饰圆环', x: 1440, y: 70, width: 400, height: 400, fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.28 } });
  const bigNum = t({
    id: 'ech5-big', name: '章节大数字 05', x: 116, y: 244, width: 560, height: 256, text: '05',
    style: { fontFamily: LATIN_SERIF, fontSize: 210, fontWeight: 800, color: C.coral, letterSpacing: 4, valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'ech5-chapter-title', name: '章节中文标题', x: 120, y: 510, width: 600, height: 88, text: '闯关游戏厅',
    style: { fontFamily: SERIF_FONT, fontSize: 70, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'ech5-chapter-sub', name: '章节副标题', x: 122, y: 606, width: 600, height: 44, text: '四关小游戏：算术、排序、称重、连点',
    style: { fontSize: 27, fontWeight: 600, color: C.mint, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'ech5-desc', name: '章节导语', x: 122, y: 664, width: 540, height: 150,
    text: '每一关都对应一个真实场景：数清单词字母、排好值机流程、称一称行李，再按顺序完成登机四步。每关都能重新开始，放心试错。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'ech5-hot', name: '章节玩法热点', x: 636, y: 286, width: 56, height: 56, label: '四关说明', tip: '四关依次是：① 打地鼠算术（数 CHECK-IN 的字母）② 值机流程排序 ③ 行李称重滑块 ④ 登机四步连点解锁。点击下方卡片可直接进入对应关卡。',
    color: C.gold, labelColor: C.cream, labelPosition: 'right', pulse: true, tipWidth: 360,
  });

  const chapterCards = [
    { id: 'ech5-card-1', title: '第 1 关 · 字母敲地鼠', desc: '数一数 CHECK-IN 有几个字母，再敲中同样数量的地鼠。', icon: 'target', tint: '#5A2E24', iconColor: C.coral, bg: C.coral, hover: C.coralHover, text: '#FFFFFF', pageId: 'air-ext-mole' },
    { id: 'ech5-card-2', title: '第 2 关 · 四步排序', desc: '把打乱的值机 4 步拖成正确顺序，60 秒内挑战完成。', icon: 'drag', tint: '#184A3E', iconColor: C.mint, bg: C.mint, hover: '#9BE6D4', text: C.navy, pageId: 'air-ext-sort' },
    { id: 'ech5-card-3', title: '第 3 关 · 行李称重', desc: '拖动滑块称行李，看懂免费托运、超重与分装三档。', icon: 'briefcase', tint: '#4A3D14', iconColor: C.gold, bg: C.gold, hover: '#FFD36B', text: C.navy, pageId: 'air-ext-weight' },
    { id: 'ech5-card-4', title: '第 4 关 · 登机连点', desc: '按顺序依次解锁登机 4 步，点亮「登机成功」徽章。', icon: 'send', tint: '#1D4159', iconColor: C.cream, bg: C.navy, hover: '#1E425B', text: C.cream, pageId: 'air-ext-unlock' },
  ].map((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const goBtn = extActionBtn(`${spec.id}-go`, '去挑战', 28, 152, 176, 50, spec.bg, spec.hover, spec.text, 'arrowRight', 20);
    interact(goBtn, 'click', [act.goto(spec.pageId)]);
    return group([
      extCard(`${spec.id}-bg`, 0, 0, 520, 220, '#12323D', '#2E6272', 24, shadowNavy),
      icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 28, y: 26, width: 64, height: 64, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
      t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 112, y: 24, width: 390, height: 42, text: spec.title, style: { fontSize: 28, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 112, y: 68, width: 388, height: 68, text: spec.desc, style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
      goBtn,
    ], { id: spec.id, name: `关卡入口卡 ${index + 1}`, x: 700 + col * 550, y: 240 + row * 236, width: 520, height: 220 });
  });

  const { prevBtn, nextBtn } = extNav('ech5', '上一页：到达与转机', 'air-arrival', '进入第 1 关：打地鼠', 'air-ext-mole', { dark: true });
  const plane = icon({ id: 'ech5-plane', name: '纸飞机装饰', x: 1728, y: 152, width: 60, height: 60, icon: 'send', color: C.mint, strokeWidth: 2 });

  add(p, spark, haloRing, header.kicker, header.num, header.title, header.sub, bigNum, chapterTitle, chapterSub, desc, ...chapterCards, hot, prevBtn, nextBtn, plane);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  chapterCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    animate(card, 'hoverLift');
  });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });
  void hotClip;

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第五章节「闯关游戏厅」。本页是章节导入：左边的大号 05 和四张关卡入口卡，说明接下来四个小游戏的玩法。请先点击「四关说明」热点或用一句话介绍：第 1 关打地鼠算术考单词字母计数，第 2 关四步排序考值机流程，第 3 关称重滑块考重量与托运规则，第 4 关连点解锁考登机顺序。可以让学生用 10 秒快速浏览四张卡，猜一猜每关的答案，再点击卡片上的「去挑战」或右下角「进入第 1 关：打地鼠」开始闯关；想回到上一章节可点「上一页：到达与转机」。',
    goal: '明确第五章节四关小游戏的玩法与顺序，激发学生带着任务进入游戏化巩固环节。',
    points: [
      '第 1 关打地鼠算术：数清单词字母，把数字变成动作。',
      '第 2 关四步排序：按真实值机顺序排列步骤。',
      '第 3 关行李称重：理解 23 kg 免费额度与超重处理。',
      '第 4 关登机连点：按顺序解锁登机四步，强化过程记忆。',
    ],
    question: '如果你在机场值机，最先要做的是哪一步？',
    answer: '先到值机柜台出示护照与登机牌；再托运行李、确认登机口与登机时间，最后前往安检口。',
    operation: '点击「四关说明」热点查看玩法；点击任意关卡卡片的「去挑战」直接进入该关；也可点右下角「进入第 1 关：打地鼠」按顺序闯关。',
    transition: '接下来进入第 1 关「打地鼠算术」，数一数 CHECK-IN 一共有几个字母。',
    board: '第 05 章 · 闯关游戏厅：算术 → 排序 → 称重 → 连点。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 打地鼠算术（闯关第 1 关）

function buildExtMolePage(): Page {
  const p = page(
    'air-ext-mole', '打地鼠算术',
    { type: 'gradient', color: '#FBF6EC', color2: '#F1E4CE', angle: 150 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const header = extHeader('emole', '12 / 30', '闯关第 1 关 · WHACK-A-MOLE MATH', '打地鼠算术：CHECK-IN 有几个字母？', '数清 CHECK-IN 的字母个数，再敲击同样数量的地鼠：敲满自动通关，敲多了就要重新开始。');

  const questionPanel = group([
    extCard('emole-q-bg', 0, 0, 620, 230),
    extLabel('emole-q-label', '字母数一数 · HOW MANY', 28, 18, 420, C.coralInk),
    t({
      id: 'emole-q-text', name: '题目主文案', x: 28, y: 54, width: 564, height: 68, text: 'CHECK-IN 有几个字母？',
      style: { fontFamily: LATIN_SERIF, fontSize: 46, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'emole-q-hint', name: '题目提示', x: 28, y: 132, width: 564, height: 78,
      text: '把 CHECK-IN 的字母一个一个数出来，连字符 - 不算字母。数到几，就敲几只地鼠。',
      style: { fontSize: 21, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
    }),
  ], { id: 'emole-question', name: '题目卡片', x: 120, y: 236, width: 620, height: 230 });

  const flipCard = flip({
    id: 'emole-flip', name: '数一数提示翻卡', x: 120, y: 484, width: 620, height: 172, radius: 22, titleSize: 23, bodySize: 17, hint: '点击翻面',
    front: { title: '数不清怎么办？', body: '点一下卡片，看看字母应该怎么数。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: 'C-H-E-C-K-I-N = 7 个字母', body: '连字符 - 不算字母；check-in 就是「办理登机手续」。', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const progressPanel = group([
    extCard('emole-prog-bg', 0, 0, 620, 120, C.navy, C.navy, 24, shadowNavy),
    extLabel('emole-prog-label', '敲中进度 · TAPS', 28, 10, 320, C.mint, 19),
    t({
      id: 'emole-prog-text', name: '敲击进度动态文本', x: 28, y: 42, width: 400, height: 56, text: '已敲击 {{air_mole_hits}} / 7',
      style: { fontSize: 38, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
    }),
    t({
      id: 'emole-prog-note', name: '敲击剩余提示', x: 360, y: 58, width: 240, height: 34, text: '还差 {{air_mole_hits >= 7 ? 0 : 7 - air_mole_hits}} 只',
      style: { fontSize: 20, fontWeight: 600, color: C.gold, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
  ], { id: 'emole-progress', name: '敲击进度面板', x: 120, y: 672, width: 620, height: 120 });

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 620, height: 92, radius: 46, fill: { type: 'solid', color: C.mint }, stroke: { color: C.mintDeep, width: 2 } }),
    icon({ id: 'emole-win-icon', name: '通关奖杯图标', x: 20, y: 22, width: 48, height: 48, icon: 'trophy', color: C.navy, strokeWidth: 2.2 }),
    t({
      id: 'emole-win-text', name: '通关文案', x: 80, y: 14, width: 520, height: 64, text: '答对了！CHECK-IN 正好 7 个字母，7 只地鼠全部敲中！',
      style: { fontSize: 21, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.4, wrap: true },
    }),
  ], { id: 'emole-win', name: '通关横幅', x: 120, y: 806, width: 620, height: 92, visible: false });

  const overHint = t({
    id: 'emole-over', name: '敲多提示', x: 800, y: 820, width: 1000, height: 48, visible: false,
    text: '敲多啦！目标只有 7 只地鼠，点「重新开始」再数一遍 CHECK-IN。',
    style: { fontSize: 21, fontWeight: 700, color: C.coralInk, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.coralPale }, padding: 8, radius: 24,
  });

  const moleGroups: GroupNode[] = [];
  for (let index = 0; index < 9; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const moleBtn = btn({
      id: `emole-btn-${index + 1}`, name: `地鼠 ${index + 1} 敲击按钮`, x: 55, y: 100, width: 130, height: 42,
      label: '敲它', icon: '', iconPosition: 'left', hoverEffect: 'scale',
      style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 19, fontWeight: 700, radius: 21, borderColor: C.coral, borderWidth: 0, paddingX: 14 },
    });
    interact(moleBtn, 'click', [
      act.audio(AUDIO_CHIME),
      act.addVar('air_mole_hits', '1'),
      act.hide(`emole-g-${index + 1}`, 'pop'),
      act.branch(
        when('air_mole_hits', 'eq', '7'),
        [act.show('emole-win', 'pop'), act.show('emole-confetti', 'none'), act.audio(AUDIO_SUCCESS)],
        [act.branch(when('air_mole_hits', 'gt', '7'), [act.show('emole-over', 'rise'), act.hide('emole-win', 'none')], [])],
      ),
    ]);
    const mole = group([
      shape('ellipse', { id: `emole-shadow-${index + 1}`, name: `地鼠影子 ${index + 1}`, x: 20, y: 116, width: 200, height: 24, fill: { type: 'solid', color: '#02101A', opacity: 0.42 } }),
      shape('ellipse', { id: `emole-ear-l-${index + 1}`, name: `地鼠左耳 ${index + 1}`, x: 2, y: 2, width: 42, height: 42, fill: { type: 'solid', color: '#DBA77A' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `emole-ear-r-${index + 1}`, name: `地鼠右耳 ${index + 1}`, x: 196, y: 2, width: 42, height: 42, fill: { type: 'solid', color: '#DBA77A' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `emole-body-${index + 1}`, name: `地鼠身体 ${index + 1}`, x: 12, y: 0, width: 216, height: 118, fill: { type: 'solid', color: '#C98B5A' }, stroke: { color: '#7A4A2A', width: 2 } }),
      shape('ellipse', { id: `emole-eye-l-${index + 1}`, name: `地鼠左眼 ${index + 1}`, x: 66, y: 34, width: 24, height: 24, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: `emole-eye-r-${index + 1}`, name: `地鼠右眼 ${index + 1}`, x: 150, y: 34, width: 24, height: 24, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: `emole-nose-${index + 1}`, name: `地鼠鼻子 ${index + 1}`, x: 108, y: 62, width: 24, height: 16, fill: { type: 'solid', color: C.coral } }),
      shape('rect', { id: `emole-tooth-l-${index + 1}`, name: `地鼠门牙左 ${index + 1}`, x: 108, y: 82, width: 10, height: 12, radius: 3, fill: { type: 'solid', color: C.cream } }),
      shape('rect', { id: `emole-tooth-r-${index + 1}`, name: `地鼠门牙右 ${index + 1}`, x: 122, y: 82, width: 10, height: 12, radius: 3, fill: { type: 'solid', color: C.cream } }),
      moleBtn,
    ], {
      id: `emole-g-${index + 1}`, name: `地鼠 ${index + 1}`, x: 100 + col * 280, y: 56 + row * 172, width: 240, height: 145,
    });
    moleGroups.push(mole);
  }

  const board = group([
    extCard('emole-board-bg', 0, 0, 1000, 570, '#0F2E3C', C.mint, 28, shadowNavy),
    t({ id: 'emole-board-label', name: '敲击区标题', x: 34, y: 14, width: 500, height: 30, text: 'CHECK-IN TAP · 敲击区', style: { fontSize: 19, fontWeight: 700, color: C.mint, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false } }),
    t({ id: 'emole-board-tip', name: '敲击区提示', x: 560, y: 14, width: 410, height: 30, text: '点一只地鼠，记一个字母', style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false } }),
    ...moleGroups,
  ], { id: 'emole-board', name: '地鼠敲击盘面', x: 800, y: 236, width: 1000, height: 570 });

  const confetti = effect({
    id: 'emole-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.navy, '#FF9B82'], count: 54, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const ring = shape('ellipse', { id: 'emole-ring', name: '右上装饰圆环', x: 1560, y: 150, width: 240, height: 240, fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.25 } });
  const plane = icon({ id: 'emole-plane', name: '纸飞机装饰', x: 1734, y: 168, width: 56, height: 56, icon: 'send', color: C.coral, strokeWidth: 2 });

  const { prevBtn, nextBtn } = extNav('emole', '上一页：闯关游戏厅', 'air-ext-ch05', '下一页：四步排序', 'air-ext-sort');
  const resetBtn = extResetBtn('emole', [['air_mole_hits', '0']]);
  const hint = t({
    id: 'emole-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '点一下地鼠即可计数；敲满 7 只自动通关，按 R 可重新开始。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_mole_hits', '0'), act.hide('emole-win', 'none'), act.hide('emole-over', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_mole_hits', '0'), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, questionPanel, flipCard, progressPanel, winBanner, board, overHint, ring, plane, confetti, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(questionPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(progressPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(board, 'zoomIn', { startMode: 'delay', delay: 220, duration: 520 });
  moleGroups.forEach((mole) => {
    animate(mole, 'riseIn', { startMode: 'delay', delay: 280, duration: 460 });
  });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是闯关第 1 关「打地鼠算术」。题目是：CHECK-IN 有几个字母？请学生一起用手指着数：C-H-E-C-K-I-N，一共 7 个字母，连字符 - 不算字母。接着请 7 位学生轮流上台点一下地鼠，每敲一只，动态文本「已敲击 x / 7」就加 1；敲到第 7 只时会出现通关横幅、彩带特效与通关提示音。如果敲多了，页面会提示敲多啦，此时点击「重新开始」或按 R 键，变量清零、地鼠全部复位。可以翻看左侧「数一数提示」卡，或追问学生：boarding pass 去掉空格有几个字母（11 个），把计数游戏延伸到新词。',
    goal: '通过数 CHECK-IN 的字母并敲击对应数量的地鼠，练习英文单词的字母计数，体验「数字—动作」联动。',
    points: [
      'CHECK-IN 由 C-H-E-C-K-I-N 组成，共 7 个字母；连字符 - 不算字母。',
      '变量 air_mole_hits 每次点地鼠 +1，动态文本实时显示「已敲击 x / 7」。',
      '敲到 7 只触发通关横幅与彩带；超过 7 只提示敲多，需要重新开始。',
      '拓展：boarding pass 去掉空格是 11 个字母，可以继续用同样的方法数一数。',
    ],
    question: 'CHECK-IN 一共有几个字母？你是怎么数的？',
    answer: '7 个：C、H、E、C、K、I、N；连字符 - 不是字母，不计入数量。',
    operation: '点击地鼠计数；敲满 7 只自动通关并出现彩带；点击「重新开始」或按 R 重置计数与地鼠；点击左侧翻卡可查看数法提示。',
    transition: '数完字母，下一关进入第 2 关「值机流程排序」，把值机的四步排成正确顺序。',
    board: 'CHECK-IN = 7 个字母（C-H-E-C-K-I-N）；敲 7 只地鼠通关。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 值机流程拖拽排序（闯关第 2 关）

function buildExtSortPage(): Page {
  const p = page(
    'air-ext-sort', '值机流程排序',
    { type: 'gradient', color: '#0E2C3A', color2: '#1C4B5C', angle: 150 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('esort', '13 / 30', '闯关第 2 关 · FLOW ORDER CHALLENGE', '值机流程排序：四步走对不迷路', '把被打乱的 4 个值机步骤拖成正确顺序，拖好后点「核对顺序」；也可以开 60 秒计时，挑战一下自己。', { dark: true });

  const sortNode = sortable({
    id: 'esort-node', name: '值机流程拖拽排序', x: 120, y: 236, width: 760, height: 560,
    prompt: '把值机流程按正确顺序排好：',
    items: [
      { id: 'esort-i1', text: '在值机柜台出示护照与登机牌' },
      { id: 'esort-i2', text: '把行李放上传送带办理托运' },
      { id: 'esort-i3', text: '确认登机口与登机时间，收好登机牌' },
      { id: 'esort-i4', text: '走向安检口，准备安全检查' },
    ],
    correctOrder: ['esort-i1', 'esort-i2', 'esort-i3', 'esort-i4'],
    orientation: 'vertical', shuffle: true, variableName: 'air_sort_flow',
    explanation: '先递证件 → 托运行李 → 确认登机口与时间 → 前往安检口。',
    correctText: '排序正确！值机四步记住了。', wrongText: '流程先后没排对，再理一理步骤。',
    style: {
      promptColor: C.onDark, itemBg: '#123A47', itemBorder: '#2E6272', itemTextColor: '#E4EEF3',
      activeBg: '#1D5261', activeBorder: C.mint, correctColor: '#5FE0A8', wrongColor: '#FF9B82',
      accent: C.coral, fontSize: 19, radius: 16,
    },
    shadow: shadowDark,
  });
  const sortNote = t({
    id: 'esort-note', name: '排序提示', x: 122, y: 812, width: 756, height: 36,
    text: '小提示：先递证件，再托运行李；拿到登机牌后先看登机口和时间，再前往安检。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  const flipCard = flip({
    id: 'esort-flip', name: '值机开场白翻卡', x: 920, y: 236, width: 480, height: 230, radius: 22, titleSize: 22, bodySize: 17, hint: '点击翻面',
    front: { title: '值机第一句说什么？', body: '点一下卡片，学一句最实用的开场白。', background: '#123A47', color: C.cream, accent: C.mint },
    back: { title: 'Good morning! I would like to check in.', body: '早上好！我要办理值机。\n接着递上护照：Here is my passport.', background: C.cream, color: C.navy, accent: C.coral },
    shadow: shadowDark,
  });
  animate(flipCard, 'hoverLift');

  const countdown = timer({
    id: 'esort-timer', name: '60 秒排序挑战倒计时', x: 1440, y: 236, width: 360, height: 130,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.cream, bg: '#103440', borderColor: C.coral, accent: C.mint, fontSize: 38, radius: 24 },
  });
  const timerHint = t({
    id: 'esort-timer-hint', name: '计时器说明', x: 1440, y: 372, width: 360, height: 32, text: '60 秒挑战 · 点击开始计时',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  const checkBtn = btn({
    id: 'esort-check', name: '查看排序结果按钮', x: 20, y: 56, width: 224, height: 50,
    label: '查看排序结果', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 21, fontWeight: 700, radius: 25, borderColor: C.coral, borderWidth: 0, paddingX: 18 },
  });
  const feedbackPanel = group([
    extCard('esort-panel-bg', 0, 0, 880, 176, '#12323D', C.lineDark, 24, shadowNavy),
    extLabel('esort-panel-label', '排序反馈 · CHECK', 20, 12, 320, C.mint, 20),
    t({ id: 'esort-panel-sub', name: '排序反馈说明', x: 540, y: 12, width: 320, height: 30, text: '先点排序卡里的「检查顺序」', style: { fontSize: 16, fontWeight: 500, color: C.onDarkMuted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    checkBtn,
    t({
      id: 'esort-default', name: '排序反馈默认提示', x: 258, y: 54, width: 600, height: 54, text: '先在左侧排好顺序，点卡片里的「检查顺序」，再点这里看结果。',
      style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
    t({
      id: 'esort-ok', name: '排序正确反馈', x: 258, y: 54, width: 600, height: 54, visible: false, text: '顺序正确！值机四步已经排好，去下一关试试称重吧。',
      style: { fontSize: 17.5, fontWeight: 700, color: '#8FF0D0', valign: 'middle', lineHeight: 1.35, wrap: false },
      background: { type: 'solid', color: '#184A3E' }, padding: 6, radius: 14,
    }),
    t({
      id: 'esort-retry', name: '排序待重试反馈', x: 258, y: 54, width: 600, height: 54, visible: false, text: '顺序还不对：先递证件，再托运行李，最后才去安检。',
      style: { fontSize: 17.5, fontWeight: 700, color: '#FFC0AE', valign: 'middle', lineHeight: 1.35, wrap: false },
      background: { type: 'solid', color: '#5A2E24' }, padding: 6, radius: 14,
    }),
    t({
      id: 'esort-panel-hint', name: '排序反馈操作提示', x: 20, y: 120, width: 840, height: 36, text: '排序题也可以直接点「核对」查看解析；按 R 可重置本页。',
      style: { fontSize: 16.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'esort-panel', name: '排序反馈面板', x: 920, y: 486, width: 880, height: 176 });

  const linkingWords = ['First', 'Then', 'After that', 'Finally'];
  const wordChips = linkingWords.map((word, index) => extChip(
    `esort-word-${index + 1}`, word, 24 + index * 212, 52, 198, 52, index % 2 === 0 ? '#1D4350' : '#2A4C3C', index % 2 === 0 ? C.mint : '#B6E8C9', 21,
  ));
  const wordsPanel = group([
    extCard('esort-words-bg', 0, 0, 880, 158, '#102E39', C.lineDark, 24, shadowNavy),
    extLabel('esort-words-label', '顺序连接词 · LINKING WORDS', 24, 12, 500, C.mint, 20),
    ...wordChips,
    t({
      id: 'esort-words-note', name: '连接词例句', x: 24, y: 112, width: 840, height: 34, text: '例：First, show your passport. → Then, check in. → After that, confirm your gate. → Finally, security.',
      style: { fontSize: 15.5, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'esort-words', name: '顺序连接词面板', x: 920, y: 682, width: 880, height: 158 });

  const confetti = effect({
    id: 'esort-confetti', name: '排序通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.cream, '#FF9B82'], count: 46, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const plane = icon({ id: 'esort-plane', name: '纸飞机装饰', x: 1730, y: 150, width: 56, height: 56, icon: 'send', color: C.mint, strokeWidth: 2 });

  const { prevBtn, nextBtn } = extNav('esort', '上一页：打地鼠算术', 'air-ext-mole', '下一页：行李称重', 'air-ext-weight', { dark: true });
  const resetBtn = extResetBtn('esort', [['air_sort_flow', '0']], { dark: true });
  const hint = t({
    id: 'esort-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '拖动卡片排序并点「检查顺序」，再点右侧「查看排序结果」；按 R 重置。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(checkBtn, 'click', [
    act.hide('esort-default', 'fade'),
    act.hide('esort-ok', 'fade'),
    act.hide('esort-retry', 'fade'),
    act.wait(180),
    act.branch(
      when('air_sort_flow', 'eq', '1'),
      [act.show('esort-ok', 'pop'), act.show('esort-confetti', 'none'), act.audio(AUDIO_SUCCESS)],
      [act.show('esort-retry', 'rise'), act.audio(AUDIO_CHIME)],
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(sortNode, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(p, 'pageEnter', [act.setVar('air_sort_flow', '0')]);
  interact(p, 'keyDown', [act.setVar('air_sort_flow', '0'), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, sortNode, sortNote, flipCard, countdown, timerHint, feedbackPanel, wordsPanel, plane, confetti, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(sortNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(countdown, 'riseIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'delay', delay: 140, duration: 340 });
  animate(feedbackPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(wordsPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是闯关第 2 关「值机流程排序」。请学生先看左侧四张被打乱的卡片，拖成正确顺序：先到值机柜台出示护照与登机牌，再把行李放上传送带办理托运，然后确认登机口与登机时间并收好登机牌，最后走向安检口。排好后先点排序卡里的「检查顺序」，再点右侧「查看排序结果」：变量 air_sort_flow 为 1 时出现成功反馈、彩带和通关提示音，否则提示重试。可以点击右上角计时器开始 60 秒挑战，也可以在完成后翻看「值机开场白」翻卡，带读 Good morning! I would like to check in. 并用 First / Then / After that / Finally 复述流程。',
    goal: '能按真实顺序排列值机四步，并用 First / Then / After that / Finally 口头复述流程。',
    points: [
      '第一步在值机柜台出示护照与登机牌（Here you are.）。',
      '第二步把行李放上传送带办理托运（I have one bag to check in.）。',
      '第三步确认登机口与登机时间并收好登机牌。',
      '第四步前往安检口，准备安全检查。',
      '顺序连接词：First → Then → After that → Finally。',
    ],
    question: '值机时，出示证件和托运行李，哪一步在前？',
    answer: '先出示护照与登机牌，再托运行李；工作人员确认后会把登机牌递还给你。',
    operation: '拖动左侧 4 张卡片排序，或使用卡片上的上移 / 下移按钮；点排序卡里的「检查顺序」判题，再点右侧「查看排序结果」查看反馈；点右上角计时器开始 60 秒挑战；点「重新开始」或按 R 重置本页。',
    transition: '流程排好后，进入第 3 关「行李称重」，拖动滑块看看 23 kg 的免费额度怎么算。',
    board: 'First 出示证件 → Then 托运行李 → After that 确认登机口 → Finally 前往安检。',
  });
  return p;
}

// ---------------------------------------------------------------- 14 行李称重滑块（闯关第 3 关）

function buildExtWeightPage(): Page {
  const p = page(
    'air-ext-weight', '行李称重探究',
    { type: 'gradient', color: '#FBF6EC', color2: '#F0E3CF', angle: 150 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('ewt', '14 / 30', '闯关第 3 关 · LUGGAGE WEIGH-IN', '行李称重：拖动滑块，看看行李怎么托运', '拖动滑块调整行李重量（0–40 kg），点「称重判定」看它属于哪一档：≤23 kg 免费托运，24–32 kg 加收超重费，超过 32 kg 需要分装。');

  const scalePanel = group([
    extCard('ewt-scale-bg', 0, 0, 640, 640, C.navy, C.navy, 28, shadowNavy),
    extLabel('ewt-scale-label', '行李称重台 · LUGGAGE SCALE', 32, 18, 460, C.mint, 20),
    icon({ id: 'ewt-scale-icon', name: '行李图标', x: 544, y: 18, width: 64, height: 64, icon: 'briefcase', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 18 }),
    t({
      id: 'ewt-weight-text', name: '行李重量大数字', x: 32, y: 72, width: 576, height: 116, text: '{{air_weight}} kg',
      style: { fontFamily: LATIN_SERIF, fontSize: 96, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.15, wrap: false },
    }),
    t({
      id: 'ewt-weight-note', name: '免费额度说明', x: 32, y: 190, width: 576, height: 32, text: '经济舱常见免费额度：23 kg（具体以航空公司规定为准）',
      style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
    }),
    slider({
      id: 'ewt-slider', name: '行李重量滑块', x: 36, y: 232, width: 568, height: 120,
      label: '拖动调节行李重量', min: 0, max: 40, step: 1, value: 20, unit: 'kg', decimals: 0,
      showValue: true, variableName: 'air_weight', syncFromVariable: true,
      trackColor: '#234754', fillColor: C.coral, thumbColor: C.gold, textColor: C.cream, fontSize: 20,
    }),
    extChip('ewt-chip-1', '0–23 免费', 36, 366, 176, 46, '#184A3E', '#8FF0D0', 19),
    extChip('ewt-chip-2', '24–32 超重', 224, 366, 176, 46, '#4A3D14', C.gold, 19),
    extChip('ewt-chip-3', '33–40 分装', 412, 366, 176, 46, '#5A2E24', '#FFC0AE', 19),
    t({
      id: 'ewt-band-text', name: '当前档位动态文本', x: 36, y: 420, width: 568, height: 42,
      text: "当前档位：{{air_weight <= 23 ? '免费托运' : (air_weight <= 32 ? '超重加费' : '需要分装')}}",
      style: { fontSize: 23, fontWeight: 800, color: C.gold, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({
      id: 'ewt-read-tip', name: 'kg 读法提示', x: 36, y: 540, width: 568, height: 40,
      text: '读法：23 kg = twenty-three kilograms；kg 是 kilogram 的缩写。',
      style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'ewt-scale', name: '行李称重面板', x: 120, y: 236, width: 640, height: 640 });

  const checkBtn = btn({
    id: 'ewt-check', name: '称重判定按钮', x: 36, y: 474, width: 260, height: 58,
    label: '称重判定', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 22, fontWeight: 700, radius: 29, borderColor: C.coral, borderWidth: 0, paddingX: 20 },
  });
  const resetScaleBtn = btn({
    id: 'ewt-reset-scale', name: '重置 20 kg 按钮', x: 316, y: 474, width: 204, height: 58,
    label: '重置 20 kg', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#1D4350', hoverBackground: '#2A5A6D', textColor: C.cream, fontSize: 20, fontWeight: 600, radius: 29, borderColor: C.mint, borderWidth: 2, paddingX: 16 },
  });
  interact(resetScaleBtn, 'click', [act.setVar('air_weight', '20'), act.resetPage()]);
  // 两个按钮挂到称重面板内部坐标
  scalePanel.children.push(checkBtn, resetScaleBtn);

  const tierSpecs = [
    { id: 'ewt-tier-1', title: '0 – 23 kg · 免费托运', desc: '在免费额度内，直接放上传送带即可：Here is my luggage. / How much can I check in?', icon: 'check', iconBg: C.mintDeep, iconColor: '#FFFFFF', fill: C.mintSoft, stroke: C.borderMint },
    { id: 'ewt-tier-2', title: '24 – 32 kg · 加收超重费', desc: '超出免费额度需要额外付费：Your bag is over the limit. You need to pay extra.', icon: 'warning', iconBg: '#E9B93F', iconColor: '#5C4405', fill: C.goldSoft, stroke: '#E8D39A' },
    { id: 'ewt-tier-3', title: '33 – 40 kg · 需要分装', desc: '过重行李请分装或改走货运：Sorry, this bag is too heavy. Please repack it.', icon: 'close', iconBg: C.coral, iconColor: '#FFFFFF', fill: C.coralSoft, stroke: '#F3C3B4' },
  ];
  const tierCards = tierSpecs.map((spec, index) => group([
    extCard(`${spec.id}-bg`, 0, 0, 1000, 152, spec.fill, spec.stroke, 24, shadowLight),
    icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 24, y: 40, width: 68, height: 68, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.3, background: { type: 'solid', color: spec.iconBg }, radius: 20 }),
    t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 116, y: 18, width: 850, height: 44, text: spec.title, style: { fontSize: 28, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 116, y: 64, width: 856, height: 72, text: spec.desc, style: { fontSize: 20, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
  ], { id: spec.id, name: `托运档位卡 ${index + 1}`, x: 800, y: 236 + index * 168, width: 1000, height: 152 }));
  tierCards.forEach((card) => animate(card, 'hoverLift'));

  const resultTexts = [
    t({ id: 'ewt-fb-1', name: '免费托运反馈', x: 24, y: 14, width: 860, height: 104, visible: false, text: '免费托运！在 23 kg 以内，你可以说：Here is my luggage. — Thank you.', style: { fontSize: 23, fontWeight: 800, color: C.mintDeep, valign: 'middle', lineHeight: 1.4, wrap: true }, background: { type: 'solid', color: C.mintPale }, padding: 10, radius: 16 }),
    t({ id: 'ewt-fb-2', name: '超重加费反馈', x: 24, y: 14, width: 860, height: 104, visible: false, text: '超重啦！24–32 kg 需要支付超重费：Your bag is over the limit. You need to pay extra.', style: { fontSize: 23, fontWeight: 800, color: C.goldDeep, valign: 'middle', lineHeight: 1.4, wrap: true }, background: { type: 'solid', color: C.goldSoft }, padding: 10, radius: 16 }),
    t({ id: 'ewt-fb-3', name: '需要分装反馈', x: 24, y: 14, width: 860, height: 104, visible: false, text: '超过 32 kg，需要分装行李：Sorry, this bag is too heavy. Please repack it.', style: { fontSize: 23, fontWeight: 800, color: C.coralInk, valign: 'middle', lineHeight: 1.4, wrap: true }, background: { type: 'solid', color: C.coralPale }, padding: 10, radius: 16 }),
  ];
  const feedbackPanel = group([
    extCard('ewt-fb-bg', 0, 0, 1000, 132),
    t({ id: 'ewt-fb-default', name: '称重反馈默认提示', x: 24, y: 20, width: 860, height: 92, text: '拖动左侧滑块选好重量，再点「称重判定」，看看你的行李能怎么托运。', style: { fontSize: 21, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.55, wrap: true } }),
    ...resultTexts,
  ], { id: 'ewt-feedback', name: '称重结果反馈面板', x: 800, y: 744, width: 1000, height: 132 });

  const hot = hotspot({
    id: 'ewt-hot', name: '称重规则热点', x: 1736, y: 790, width: 48, height: 48, label: '规则说明', tip: '免费额度由航空公司规定：多数国际航线经济舱为 23 kg，部分为 30 kg；超重费按航司标准收取，出发前可在官网查询。',
    color: C.gold, labelColor: C.goldDeep, labelPosition: 'top', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const { prevBtn, nextBtn } = extNav('ewt', '上一页：流程排序', 'air-ext-sort', '下一页：登机连点', 'air-ext-unlock');
  const hint = t({
    id: 'ewt-hint', name: '操作提示', x: 480, y: 940, width: 920, height: 36, text: '拖动滑块改变重量，观察大数字与档位文本变化；点「称重判定」查看三档反馈。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(checkBtn, 'click', [
    act.hide('ewt-fb-default', 'fade'),
    act.hide('ewt-fb-1', 'fade'),
    act.hide('ewt-fb-2', 'fade'),
    act.hide('ewt-fb-3', 'fade'),
    act.wait(150),
    act.branch(
      when('air_weight', 'lte', '23'),
      [act.show('ewt-fb-1', 'pop'), act.audio(AUDIO_SUCCESS)],
      [act.branch(
        when('air_weight', 'lte', '32'),
        [act.show('ewt-fb-2', 'rise'), act.audio(AUDIO_CHIME)],
        [act.show('ewt-fb-3', 'rise'), act.audio(AUDIO_CHIME)],
      )],
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(p, 'pageEnter', [act.setVar('air_weight', '20'), act.hide('ewt-fb-1', 'none'), act.hide('ewt-fb-2', 'none'), act.hide('ewt-fb-3', 'none'), act.show('ewt-fb-default', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_weight', '20'), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, scalePanel, ...tierCards, feedbackPanel, hot, prevBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(scalePanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  tierCards.forEach((card) => animate(card, 'riseIn', { startMode: 'delay', delay: 140, duration: 480 }));
  animate(feedbackPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是闯关第 3 关「行李称重」。左侧是一台行李称重台，拖动滑块可以改变行李重量（0–40 kg），大数字与「当前档位」动态文本会同步变化。请学生先猜一猜：23 kg 是免费额度吗？然后依次拖动到 18 kg、28 kg、35 kg，每次点击「称重判定」，观察三档反馈：≤23 kg 免费托运（Here is my luggage.）；24–32 kg 需要支付超重费（Your bag is over the limit.）；超过 32 kg 需要分装（Please repack it.）。顺便带读 23 kg 的英文读法 twenty-three kilograms，并提醒学生：不同航空公司免费额度可能不同，出发前先查官网。点击「重置 20 kg」或按 R 可以回到初始重量。',
    goal: '通过滑块探究行李重量与托运规则的关系，能用简单英语表达免费托运、超重与分装。',
    points: [
      '经济舱常见免费托运额度为 23 kg，具体以航空公司规定为准。',
      '0–23 kg：免费托运，Here is my luggage.',
      '24–32 kg：超重加收费用，Your bag is over the limit.',
      '33–40 kg：需要分装或改走货运，Please repack it.',
      '23 kg 读作 twenty-three kilograms；kg 是 kilogram 的缩写。',
    ],
    question: '行李称出来是 28 kg，会属于哪一档？应该怎么和工作人员说？',
    answer: '属于 24–32 kg 的超重档，需要支付超重费；可以说 My bag is over the limit. How much should I pay?',
    operation: '拖动滑块改变行李重量；点「称重判定」查看三档反馈；点「重置 20 kg」或按 R 回到初始重量；点击右侧热点查看航空公司额度说明。',
    transition: '称好行李，进入第 4 关「登机四步连点解锁」，按顺序完成登机流程。',
    board: '≤23 kg 免费 · 24–32 kg 超重加费 · >32 kg 分装；23 kg = twenty-three kilograms。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 登机四步连点解锁（闯关第 4 关）

function buildExtUnlockPage(): Page {
  const p = page(
    'air-ext-unlock', '登机四步连点解锁',
    { type: 'gradient', color: '#0B2230', color2: '#1D4558', angle: 150 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const header = extHeader('eunlock', '15 / 30', '闯关第 4 关 · BOARDING UNLOCK', '登机四步连点解锁：按顺序点亮流程', '从出示登机牌到找到座位，按正确顺序依次点击 4 个步骤按钮；每解锁一步进度 +1，全部点亮解锁「登机成功」徽章。', { dark: true });

  const stepSpecs = [
    { title: '出示登机牌', desc: 'May I see your boarding pass? — Here you are.', icon: 'tag', accent: C.coral },
    { title: '扫描登机牌', desc: 'Please scan your boarding pass here. — Sure.', icon: 'target', accent: C.mint },
    { title: '走过廊桥', desc: 'Welcome on board! Your seat is 18A.', icon: 'send', accent: C.gold },
    { title: '找到座位', desc: 'Excuse me, this is my seat. / Enjoy your flight!', icon: 'user', accent: '#FF9B82' },
  ];

  const stepCards: GroupNode[] = stepSpecs.map((spec, index) => {
    const n = index + 1;
    const stepBtn = btn({
      id: `eunlock-btn-${n}`, name: `第 ${n} 步解锁按钮`, x: 26, y: 232, width: 348, height: 52, visible: n === 1,
      label: '解锁这一步', icon: 'unlock', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 21, fontWeight: 700, radius: 26, borderColor: C.coral, borderWidth: 0, paddingX: 18 },
    });
    interact(stepBtn, 'click', [
      act.audio(AUDIO_CHIME),
      act.addVar('air_board_step', '1'),
      act.hide(`eunlock-btn-${n}`, 'none'),
      act.show(`eunlock-done-${n}`, 'pop'),
      act.show(`eunlock-seg-${n}`, 'fade'),
      ...(n < 4
        ? [
            act.hide(`eunlock-lock-${n + 1}`, 'fade'),
            act.hide(`eunlock-wait-${n + 1}`, 'fade'),
            act.show(`eunlock-btn-${n + 1}`, 'pop'),
          ]
        : [act.show('eunlock-win', 'pop'), act.show('eunlock-confetti', 'none'), act.audio(AUDIO_SUCCESS)]),
    ]);
    const children: SceneNode[] = [
      extCard(`eunlock-card-bg-${n}`, 0, 0, 400, 300, '#11323F', C.lineDark, 24, shadowNavy),
      t({ id: `eunlock-step-${n}`, name: `第 ${n} 步编号`, x: 26, y: 16, width: 200, height: 28, text: `STEP 0${n}`, style: { fontSize: 18, fontWeight: 700, color: C.coral, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      icon({ id: `eunlock-icon-${n}`, name: `第 ${n} 步图标`, x: 314, y: 18, width: 60, height: 60, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 18 }),
      t({ id: `eunlock-title-${n}`, name: `第 ${n} 步标题`, x: 26, y: 84, width: 350, height: 44, text: spec.title, style: { fontSize: 28, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: `eunlock-desc-${n}`, name: `第 ${n} 步例句`, x: 26, y: 134, width: 350, height: 84, text: spec.desc, style: { fontSize: 18, fontWeight: 400, color: '#C3D8DF', lineHeight: 1.5, wrap: true } }),
      stepBtn,
      t({ id: `eunlock-done-${n}`, name: `第 ${n} 步已完成状态`, x: 26, y: 232, width: 348, height: 52, visible: false, text: '已解锁 · Unlocked', style: { fontSize: 21, fontWeight: 800, color: '#8FF0D0', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false }, background: { type: 'solid', color: '#184A3E' }, padding: 6, radius: 26 }),
    ];
    if (n > 1) {
      children.push(
        icon({ id: `eunlock-lock-${n}`, name: `第 ${n} 步锁图标`, x: 136, y: 240, width: 38, height: 38, icon: 'lock', color: C.onDarkMuted, strokeWidth: 2 }),
        t({ id: `eunlock-wait-${n}`, name: `第 ${n} 步等待解锁提示`, x: 186, y: 240, width: 170, height: 38, text: '等待上一步解锁', style: { fontSize: 18, fontWeight: 600, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      );
    }
    return group(children, { id: `eunlock-card-${n}`, name: `登机步骤卡 ${n} · ${spec.title}`, x: 120 + index * 430, y: 236, width: 400, height: 300 });
  });

  const segBases: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `eunlock-seg-base-${index + 1}`, name: `解锁进度底槽 ${index + 1}`, x: 640 + index * 220, y: 56, width: 190, height: 24, radius: 12,
    fill: { type: 'solid', color: '#234754' },
  }));
  const segFills: ShapeNode[] = [0, 1, 2, 3].map((index) => shape('roundRect', {
    id: `eunlock-seg-${index + 1}`, name: `解锁进度点亮 ${index + 1}`, x: 640 + index * 220, y: 56, width: 190, height: 24, radius: 12,
    fill: { type: 'solid', color: C.mint }, visible: false,
  }));
  const progressPanel = group([
    extCard('eunlock-progress-bg', 0, 0, 1680, 160, '#12323D', C.lineDark, 24, shadowNavy),
    extLabel('eunlock-progress-label', '解锁进度 · UNLOCK PROGRESS', 32, 14, 480, C.mint, 20),
    t({ id: 'eunlock-count', name: '已解锁步骤动态文本', x: 32, y: 48, width: 560, height: 64, text: '已解锁 {{air_board_step}} / 4', style: { fontSize: 42, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false } }),
    ...segBases,
    ...segFills,
    t({ id: 'eunlock-progress-note', name: '进度面板说明', x: 640, y: 96, width: 1000, height: 36, text: '按顺序解锁才能点亮下一格；全部点亮即触发「登机成功」徽章。', style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false } }),
  ], { id: 'eunlock-progress', name: '解锁进度面板', x: 120, y: 572, width: 1680, height: 160 });

  const winBanner = group([
    shape('roundRect', { x: 0, y: 0, width: 1680, height: 112, radius: 56, fill: { type: 'solid', color: C.mint }, stroke: { color: C.mintDeep, width: 2 } }),
    icon({ id: 'eunlock-win-icon', name: '登机成功奖杯', x: 30, y: 26, width: 60, height: 60, icon: 'trophy', color: C.navy, strokeWidth: 2.2 }),
    t({ id: 'eunlock-win-text', name: '登机成功文案', x: 110, y: 18, width: 1540, height: 76, text: '登机成功！Welcome on board · Seat 18A，你已顺利解锁登机四步。', style: { fontSize: 32, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.3, wrap: false } }),
  ], { id: 'eunlock-win', name: '登机成功横幅', x: 120, y: 752, width: 1680, height: 112, visible: false });

  const tip = t({
    id: 'eunlock-tip', name: '登机小贴士', x: 122, y: 878, width: 1676, height: 32,
    text: '小贴士：登机时请准备好登机牌，按座位排号分批登机；上飞机后把随身行李放进行李架。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const confetti = effect({
    id: 'eunlock-confetti', name: '登机成功彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.cream, '#FF9B82'], count: 56, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const plane = icon({ id: 'eunlock-plane', name: '纸飞机装饰', x: 1730, y: 150, width: 56, height: 56, icon: 'send', color: C.gold, strokeWidth: 2 });

  const { prevBtn, nextBtn } = extNav('eunlock', '上一页：行李称重', 'air-ext-weight', '下一页：翻牌记忆', 'air-ext-memory', { dark: true });
  const resetBtn = extResetBtn('eunlock', [['air_board_step', '0']], { dark: true });
  const hint = t({
    id: 'eunlock-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '按顺序点击出现的「解锁这一步」按钮；按 R 可重新挑战本关。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_board_step', '0'), act.hide('eunlock-win', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_board_step', '0'), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, ...stepCards, progressPanel, winBanner, tip, plane, confetti, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  stepCards.forEach((card) => animate(card, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 }));
  animate(progressPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(tip, 'fadeIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float-x', { startMode: 'delay', delay: 900, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '本页是闯关第 4 关「登机四步连点解锁」。四个步骤卡依次是：出示登机牌（May I see your boarding pass? — Here you are.）、扫描登机牌、走过廊桥（Welcome on board! Your seat is 18A.）、找到座位。请学生按顺序点击当前出现的「解锁这一步」按钮：每点一次，air_board_step 变量 +1，动态文本「已解锁 x / 4」刷新，进度面板点亮一格；点错顺序是点不到的，因为下一步按钮只有解锁后才会出现。全部 4 步点亮后弹出「登机成功」横幅、彩带和通关提示音。可请 4 位学生接力，每人解锁一步并说一句对应英语；点「重新开始」或按 R 可以重新挑战。',
    goal: '按正确顺序复述并点亮登机四步，掌握登机环节的关键英语表达。',
    points: [
      '出示登机牌：May I see your boarding pass? — Here you are.',
      '扫描登机牌：Please scan your boarding pass here.',
      '走过廊桥：Welcome on board! Your seat is 18A.',
      '找到座位：Excuse me, this is my seat. / Enjoy your flight!',
      'air_board_step 每解锁一步 +1，达到 4 时出现登机成功横幅与彩带。',
    ],
    question: '上飞机后，怎么用英文请别人让一下，让自己坐进 18A 座位？',
    answer: 'Excuse me, this is my seat — 18A. Could I get to my seat, please? 对方让开后记得说 Thank you.',
    operation: '依次点击卡片中出现的第一、二、三、四步「解锁这一步」按钮；完成 4 步查看登机成功横幅；点「重新开始」或按 R 重置本页。',
    transition: '登机成功后，最后一关是「单词翻牌记忆」，用翻卡把 4 组机场词汇记牢。',
    board: '登机四步：出示登机牌 → 扫描登机牌 → 走过廊桥 → 找到座位。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 单词翻牌记忆（闯关第 5 关）

interface ExtMemoryPair {
  en: string;
  zh: string;
  example: string;
}

const EXT_MEMORY_PAIRS: ExtMemoryPair[] = [
  { en: 'boarding pass', zh: '登机牌', example: 'Please show your boarding pass.' },
  { en: 'luggage', zh: '行李', example: 'How much luggage can I check in?' },
  { en: 'security check', zh: '安全检查', example: 'Please go through security check.' },
  { en: 'departure', zh: '出发；离境', example: 'Departure is at 09:10.' },
];

function buildExtMemoryPage(): Page {
  const p = page(
    'air-ext-memory', '单词翻牌记忆',
    { type: 'gradient', color: '#F7F4EA', color2: '#E4F2EC', angle: 150 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const header = extHeader('emem', '16 / 30', '闯关第 5 关 · MEMORY MATCH', '单词翻牌记忆：把 4 组机场词汇翻出来', '每张卡片正面是英文或中文，点击翻面；先翻一翻记住 4 组词，再到右侧完成配对检测，45 秒内完成更棒。');

  const spark = effect({
    id: 'emem-spark', name: '词汇星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.mint, C.gold, C.coral, C.cream], count: 28, speed: 0.8, size: 0.9, loop: false, autoPlay: true,
  });

  const memoryCards: FlipCardNode[] = [];
  EXT_MEMORY_PAIRS.forEach((pair, pairIndex) => {
    const n = pairIndex + 1;
    const isEnFirst = pairIndex % 2 === 0;
    const cardSpecs = [
      {
        suffix: 'en', frontTitle: pair.en, frontBody: 'English · 点击翻面看中文',
        backTitle: pair.zh, backBody: `例：${pair.example}`,
      },
      {
        suffix: 'zh', frontTitle: pair.zh, frontBody: '中文 · 点击翻面看英文',
        backTitle: pair.en, backBody: `例：${pair.example}`,
      },
    ];
    cardSpecs.forEach((spec, faceIndex) => {
      const order = memoryCards.length;
      const col = order % 4;
      const row = Math.floor(order / 4);
      const card = flip({
        id: `emem-flip-${spec.suffix}-${n}`, name: `记忆词卡 ${n} · ${spec.frontTitle}`,
        x: 120 + col * 276, y: 268 + row * 216, width: 260, height: 200, radius: 20, titleSize: 22, bodySize: 15, hint: '点击翻面',
        front: { title: spec.frontTitle, body: spec.frontBody, background: C.paper, color: C.navy, accent: isEnFirst ? C.coral : C.mintDeep },
        back: { title: spec.backTitle, body: spec.backBody, background: C.navy, color: C.cream, accent: isEnFirst ? C.mint : C.coral },
        shadow: shadowLight,
      });
      animate(card, 'hoverLift');
      memoryCards.push(card);
      void faceIndex;
    });
  });

  const tipPanel = group([
    extCard('emem-tip-bg', 0, 0, 1090, 200),
    extLabel('emem-tip-label', '巧记小卡片 · MEMORY TIPS', 24, 14, 500, C.coralInk, 20),
    extChip('emem-tip-chip-1', 'boarding board 登机 + pass 通行证', 24, 58, 340, 50, C.coralPale, C.navy, 18),
    extChip('emem-tip-chip-2', 'security 安全 + check 检查', 378, 58, 340, 50, C.mintSoft, C.navy, 18),
    extChip('emem-tip-chip-3', 'departure = depart 出发 + -ure', 732, 58, 334, 50, C.goldSoft, C.navy, 18),
    t({
      id: 'emem-tip-note', name: '记忆方法说明', x: 24, y: 124, width: 1040, height: 62,
      text: '合成词拆开记更快：boarding pass 是「登机凭证」，security check 是「安全检查」；departure 是动词 depart 加后缀 -ure 变成的名词。',
      style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
    }),
  ], { id: 'emem-tips', name: '巧记小卡片面板', x: 120, y: 704, width: 1090, height: 200 });

  const countdown = timer({
    id: 'emem-timer', name: '45 秒记忆倒计时', x: 1250, y: 236, width: 340, height: 130,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.navy, bg: C.paper, borderColor: C.line, accent: C.coralInk, fontSize: 38, radius: 24 },
  });
  const timerHint = t({
    id: 'emem-timer-hint', name: '计时器说明', x: 1250, y: 372, width: 340, height: 30, text: '45 秒记忆倒计时 · 点击开始',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  const matchNode = matching({
    id: 'emem-match', name: '词汇记忆配对检测', x: 1250, y: 412, width: 550, height: 470,
    prompt: '把英文词汇与中文释义配对', leftTitle: 'English', rightTitle: '中文释义',
    pairs: EXT_MEMORY_PAIRS.map((pair, index) => ({ id: `emem-pair-${index + 1}`, left: pair.en, right: pair.zh })),
    shuffleRight: true, mode: 'click', variableName: 'air_match_memory',
    explanation: 'boarding pass 登机牌；luggage 行李；security check 安全检查；departure 出发；离境。',
    correctText: '机场配对全对！词汇记忆满分。', wrongText: '有配对不正确，再翻一次词卡记一记。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 19, radius: 16,
    },
    shadow: shadowLight,
  });

  const { prevBtn, nextBtn } = extNav('emem', '上一页：登机连点', 'air-ext-unlock', '下一页：情境任务站', 'air-ext-ch06');
  const resetBtn = extResetBtn('emem', [['air_match_memory', '']]);
  const hint = t({
    id: 'emem-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '先翻开 8 张词卡记一记，再在右侧把 4 组英文与中文配对；按 R 重置本页。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_match_memory', '')]);
  interact(p, 'keyDown', [act.setVar('air_match_memory', ''), act.resetPage()], { key: 'r' });

  add(p, spark, header.kicker, header.num, header.title, header.sub, ...memoryCards, tipPanel, countdown, timerHint, matchNode, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  memoryCards.forEach((card) => animate(card, 'riseIn', { startMode: 'delay', delay: 140, duration: 460 }));
  animate(tipPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(countdown, 'riseIn', { startMode: 'delay', delay: 140, duration: 480 });
  animate(timerHint, 'fadeIn', { startMode: 'delay', delay: 140, duration: 340 });
  animate(matchNode, 'riseIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是闯关第 5 关「单词翻牌记忆」。左侧 8 张卡片分别对应 4 组词：boarding pass 登机牌、luggage 行李、security check 安全检查、departure 出发；每张卡正面是英文或中文，点击翻面就能看到另一种语言和例句。可以先点右上角计时器，给学生 45 秒翻看记忆时间。记忆时建议用拆词法：boarding（登机）+ pass（通行证）、security（安全）+ check（检查）、departure 由 depart 加 -ure 构成。随后请学生完成右侧配对检测，把 4 组英文与中文一一配对，全部正确会显示成功提示；配对完成后再点击「下一页：情境任务站」进入下一章节。',
    goal: '借由翻牌记忆与配对检测，巩固 4 个机场核心词汇的拼写、读音与中文释义。',
    points: [
      'boarding pass 登机牌；boarding 登机 + pass 通行证。',
      'luggage 行李（不可数名词）；security check 安全检查。',
      'departure 出发；离境，由动词 depart 加 -ure 构成。',
      '拆词记忆 + 例句记忆：Please show your boarding pass.',
    ],
    question: 'boarding pass 和 security check 分别可以拆成哪两个词来记？',
    answer: 'boarding pass = boarding（登机）+ pass（通行证）；security check = security（安全）+ check（检查）。',
    operation: '点击左侧 8 张翻卡查看正反面；点右上角计时器开始 45 秒记忆；在右侧完成 4 组配对检测；点「重新开始」或按 R 重置本页。',
    transition: '五关游戏全部完成，下一站进入第六章节「情境任务站」，在真实场景里继续练习。',
    board: 'boarding pass 登机牌 · luggage 行李 · security check 安全检查 · departure 出发。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 章节页 06 · 情境任务站

function buildExtChapter06(): Page {
  const p = page(
    'air-ext-ch06', '情境任务站',
    { type: 'gradient', color: '#FBF6EC', color2: '#F3E4CE', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('ech6', '17 / 30', 'CHAPTER 06 · 情境任务站', '情境任务站：四站闯关，真实开口', '把英语放进值机、安检、登机与入境的真实场景：补全对话、配对提示、听辨广播、回答入境官，再去机场咖啡店点一杯饮品。');
  const bubbles = effect({
    id: 'ech6-bubbles', name: '章节气泡粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'bubbles', colors: [C.coral, C.mint, C.gold, '#FFB199'], count: 26, speed: 0.7, size: 0.9, loop: false, autoPlay: true,
  });
  const haloRing = shape('ellipse', { id: 'ech6-halo', name: '章节装饰圆环', x: 1440, y: 70, width: 400, height: 400, fill: { type: 'none' }, stroke: { color: C.coral, width: 2, opacity: 0.28 } });
  const bigNum = t({
    id: 'ech6-big', name: '章节大数字 06', x: 116, y: 244, width: 520, height: 256, text: '06',
    style: { fontFamily: LATIN_SERIF, fontSize: 210, fontWeight: 800, color: C.coral, letterSpacing: 4, valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'ech6-chapter-title', name: '章节中文标题', x: 120, y: 510, width: 600, height: 88, text: '情境任务站',
    style: { fontFamily: SERIF_FONT, fontSize: 70, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'ech6-chapter-sub', name: '章节副标题', x: 122, y: 606, width: 560, height: 44, text: '值机、安检、登机、入境四站闯关',
    style: { fontSize: 27, fontWeight: 700, color: C.coralInk, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'ech6-desc', name: '章节导语', x: 122, y: 664, width: 500, height: 150,
    text: '四站任务分别对应补全对话、提示配对、广播听辨与入境问答；每一站完成后都有即时反馈，最后还有彩蛋关卡「机场咖啡店」。',
    style: { fontSize: 21, fontWeight: 400, color: C.body, lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'ech6-hot', name: '章节任务热点', x: 596, y: 286, width: 56, height: 56, label: '任务说明', tip: '四站任务：① 值机柜台 · 对话补全 ② 安检通道 · 提示配对 ③ 登机口 · 广播听辨 ④ 入境大厅 · 问答挑战；另有彩蛋关卡「机场咖啡店」。',
    color: C.coral, labelColor: C.navy, labelPosition: 'right', pulse: true, tipWidth: 340,
  });

  const stationCards = [
    { id: 'ech6-card-1', title: '第 1 站 · 值机柜台', desc: '补全 3 句值机对话，学会递证件、托运行李与选座位。', icon: 'tag', tint: C.coralSoft, iconColor: C.coralInk, bg: C.coral, hover: C.coralHover, text: '#FFFFFF', pageId: 'air-ext-checkin' },
    { id: 'ech6-card-2', title: '第 2 站 · 安检通道', desc: '配对 4 句安检指令与中文动作，完成 1 道情景选择题。', icon: 'shield', tint: C.mintSoft, iconColor: C.mintDeep, bg: C.mintDeep, hover: '#27A88E', text: '#FFFFFF', pageId: 'air-ext-security' },
    { id: 'ech6-card-3', title: '第 3 站 · 登机口', desc: '切换 4 条广播，抓住航班号、登机口与时间三个关键信息。', icon: 'bell', tint: C.goldSoft, iconColor: C.goldDeep, bg: C.gold, hover: '#FFD36B', text: C.navy, pageId: 'air-ext-radio' },
    { id: 'ech6-card-4', title: '第 4 站 · 入境大厅', desc: '补全入境三问，把下飞机到出关的四步排好顺序。', icon: 'user', tint: '#DCE8EF', iconColor: C.navy, bg: C.navy, hover: '#1E425B', text: C.cream, pageId: 'air-ext-arrival' },
  ].map((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const goBtn = extActionBtn(`${spec.id}-go`, '去完成', 28, 148, 170, 48, spec.bg, spec.hover, spec.text, 'arrowRight', 20);
    interact(goBtn, 'click', [act.goto(spec.pageId)]);
    return group([
      extCard(`${spec.id}-bg`, 0, 0, 520, 214, C.paper, C.line, 24, shadowLight),
      icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 26, y: 24, width: 62, height: 62, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
      t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 104, y: 22, width: 390, height: 42, text: spec.title, style: { fontSize: 27, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 104, y: 66, width: 392, height: 68, text: spec.desc, style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.5, wrap: true } }),
      goBtn,
    ], { id: spec.id, name: `任务站入口卡 ${index + 1}`, x: 680 + col * 560, y: 240 + row * 232, width: 520, height: 214 });
  });

  const cafeBtn = extActionBtn('ech6-cafe-go', '去咖啡店', 860, 28, 200, 52, C.coral, C.coralHover, '#FFFFFF', 'arrowRight', 21);
  interact(cafeBtn, 'click', [act.goto('air-ext-cafe')]);
  const cafeStrip = group([
    extCard('ech6-cafe-bg', 0, 0, 1100, 108, C.navy, C.navy, 24, shadowNavy),
    icon({ id: 'ech6-cafe-icon', name: '咖啡店彩蛋图标', x: 24, y: 24, width: 60, height: 60, icon: 'music', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 18 }),
    t({ id: 'ech6-cafe-title', name: '咖啡店彩蛋标题', x: 104, y: 16, width: 520, height: 38, text: '彩蛋关卡 · 机场咖啡店', style: { fontSize: 25, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: 'ech6-cafe-desc', name: '咖啡店彩蛋说明', x: 104, y: 54, width: 660, height: 40, text: '看菜单点一杯饮品，练一练点单、外带与结账三句英文。', style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false } }),
    cafeBtn,
  ], { id: 'ech6-cafe', name: '咖啡店彩蛋入口条', x: 680, y: 712, width: 1100, height: 108 });

  const { prevBtn, nextBtn } = extNav('ech6', '上一页：翻牌记忆', 'air-ext-memory', '进入第 1 站：值机补全', 'air-ext-checkin');
  const plane = icon({ id: 'ech6-plane', name: '纸飞机装饰', x: 1728, y: 152, width: 60, height: 60, icon: 'send', color: C.coral, strokeWidth: 2 });

  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  add(p, bubbles, haloRing, header.kicker, header.num, header.title, header.sub, bigNum, chapterTitle, chapterSub, desc, ...stationCards, cafeStrip, hot, prevBtn, nextBtn, plane);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  stationCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    animate(card, 'hoverLift');
  });
  animate(cafeStrip, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是第六章节「情境任务站」。四张任务站入口卡对应四个情景任务：值机柜台对话补全、安检通道提示配对、登机口广播听辨、入境大厅问答挑战；下方深色条是彩蛋关卡「机场咖啡店」。请学生用一分钟预览四站任务，猜一猜每一站会考哪句英文，再点击任意卡片的「去完成」直接进入该站，或点右下角「进入第 1 站：值机补全」按顺序完成；点击「任务说明」热点可再次查看四站玩法。提示学生：这一章的重点是「在情景里用出来」，每站都有即时反馈，答错可以重做。',
    goal: '明确第六章节四站情境任务与彩蛋关卡的内容与顺序，准备在真实场景中完成任务。',
    points: [
      '第 1 站值机柜台：补全 3 句值机对话，学习递证件、托运行李与选座位。',
      '第 2 站安检通道：配对 4 句安检指令，分清 take out / put / take off。',
      '第 3 站登机口：听辨 4 条广播，抓住航班号、登机口与时间。',
      '第 4 站入境大厅：补全入境三问，排序下飞机到出关四步。',
      '彩蛋关卡机场咖啡店：点单、外带与结账表达。',
    ],
    question: '入境官问 What is the purpose of your visit? 时，你要回答哪一类信息？',
    answer: '回答来访目的：Sightseeing. / Business. / Study. 例如观光就答 Sightseeing.',
    operation: '点击任意任务站卡片的「去完成」若进入对应页面；点击「去咖啡店」进入彩蛋关卡；点击「任务说明」热点查看四站玩法；点右下角按顺序进入第 1 站。',
    transition: '接下来进入第 1 站「值机柜台 · 对话补全」，把 3 个空填完整。',
    board: '第 06 章 · 情境任务站：值机 → 安检 → 登机 → 入境；彩蛋：机场咖啡店。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 值机对话补全（情境任务站第 1 站）

function buildExtCheckinPage(): Page {
  const p = page(
    'air-ext-checkin', '值机对话补全',
    { type: 'gradient', color: '#FBF6EC', color2: '#EFE4D3', angle: 150 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('echeck', '18 / 30', '情境任务站 · STATION 1 · CHECK-IN', '值机柜台：把 3 句对话补完整', '旅客正在 SKYWAY 值机柜台办理手续。先补全 3 个空，再切换标签听柜台高频句，最后翻卡学一段完整开场白。');

  const fillNode = fillBlank({
    id: 'echeck-fill', name: '值机对话补全填空', x: 120, y: 236, width: 730, height: 420,
    prefix: '值机对话补全 · FILL IN THE BLANKS',
    question: '补全值机对话，把 3 个空填完整：',
    blanks: [
      { id: 'echeck-blank-1', label: '① May I see your ______ and boarding pass?', placeholder: '如 passport', answers: ['passport'], width: 180 },
      { id: 'echeck-blank-2', label: '② How many bags will you ______?', placeholder: '如 check', answers: ['check'], width: 160 },
      { id: 'echeck-blank-3', label: '③ Your gate is B12 and your ______ is 18A.', placeholder: '如 seat', answers: ['seat'], width: 150 },
    ],
    explanation: 'passport 护照；check 托运（check in）；seat 座位号。',
    correctText: '全部填对！值机对话说得很顺。', wrongText: '还有空没填对，再读一遍句子找线索。',
    variableName: 'air_fill_checkin',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      inputBg: '#FFFDF8', inputBorder: '#D9C9AE', focusColor: C.coral, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 18, questionSize: 22, radius: 20,
    },
    shadow: shadowLight,
  });

  const tabsNode = tabs({
    id: 'echeck-tabs', name: '值机柜台高频句标签页', x: 880, y: 236, width: 490, height: 340,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'echeck-tab-1', label: '递证件', icon: 'tag', title: '递出证件 · Here you are', body: 'May I see your passport, please? — Here you are.\n请出示护照。— 给您。' },
      { id: 'echeck-tab-2', label: '托运行李', icon: 'briefcase', title: '托运行李 · Check in luggage', body: 'I have one suitcase to check in.\n我有一件行李箱要托运。' },
      { id: 'echeck-tab-3', label: '选座位', icon: 'flag', title: '选座位 · Window or aisle?', body: 'Would you like a window seat or an aisle seat? — A window seat, please.\n您要靠窗还是靠过道？— 靠窗，谢谢。' },
    ],
    style: {
      accent: C.coral, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 16.5, titleSize: 20, tabSize: 16,
    },
    shadow: shadowLight,
  });

  const numbersCard = group([
    extCard('echeck-numbers-bg', 0, 0, 400, 340, C.navy, C.navy, 24, shadowNavy),
    extLabel('echeck-numbers-label', '值机三数字 · 三看', 24, 16, 300, C.mint, 19),
    t({ id: 'echeck-numbers-1', name: '航班号信息', x: 24, y: 64, width: 340, height: 40, text: 'Flight 航班号：EN-2026', style: { fontSize: 21, fontWeight: 700, color: C.cream, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: 'echeck-numbers-2', name: '登机口信息', x: 24, y: 118, width: 340, height: 40, text: 'Gate 登机口：B12', style: { fontSize: 21, fontWeight: 700, color: C.cream, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: 'echeck-numbers-3', name: '座位号信息', x: 24, y: 172, width: 340, height: 40, text: 'Seat 座位号：18A', style: { fontSize: 21, fontWeight: 700, color: C.cream, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: 'echeck-numbers-note', name: '三看提示', x: 24, y: 228, width: 340, height: 84, text: '拿到登机牌先看三样：航班号、登机口与登机时间，确认无误再收好。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
  ], { id: 'echeck-numbers', name: '值机数字卡片', x: 1400, y: 236, width: 400, height: 340 });

  const flipCard = flip({
    id: 'echeck-flip', name: '值机三步开场白翻卡', x: 880, y: 600, width: 920, height: 240, radius: 22, titleSize: 22, bodySize: 18, hint: '点击翻面',
    front: { title: '值机三步怎么开口？', body: '点一下卡片，看看递证件、托运行李和选座位的三句英文。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: '1 递证件 · 2 托运行李 · 3 选座位', body: 'Here you are. / I have one suitcase to check in. / A window seat, please.', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const audioBtn = btn({
    id: 'echeck-audio', name: '播放值机提示音按钮', x: 512, y: 12, width: 194, height: 42,
    label: '播放提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, fontSize: 17, fontWeight: 600, radius: 21, borderColor: C.navy, borderWidth: 0, paddingX: 14 },
  });
  interact(audioBtn, 'click', [act.audio(AUDIO_CHIME)]);
  interact(audioBtn, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);

  const tipPanel = group([
    extCard('echeck-tip-bg', 0, 0, 730, 162, C.mintSoft, C.borderMint, 24, shadowLight),
    extLabel('echeck-tip-label', '词块速记 · WORD CHUNKS', 24, 12, 440, C.mintDeep, 19),
    audioBtn,
    extChip('echeck-tip-chip-1', 'passport 护照', 24, 56, 214, 46, C.paper, C.navy, 18),
    extChip('echeck-tip-chip-2', 'boarding pass 登机牌', 250, 56, 232, 46, C.paper, C.navy, 18),
    extChip('echeck-tip-chip-3', 'seat 座位', 494, 56, 212, 46, C.paper, C.navy, 18),
    t({ id: 'echeck-tip-note', name: '词块补充', x: 24, y: 110, width: 684, height: 40, text: 'check in 办理值机 · luggage 行李 · window seat 靠窗座位 · aisle seat 靠过道座位', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false } }),
  ], { id: 'echeck-tip', name: '值机词块速记面板', x: 120, y: 676, width: 730, height: 162 });

  const hot = hotspot({
    id: 'echeck-hot', name: '登机牌三看热点', x: 1744, y: 248, width: 48, height: 48, label: '登机牌三看', tip: '登机牌三看：Flight 航班号 EN-2026、Gate 登机口 B12、Boarding time 登机时间 08:40；另外 Seat 座位 18A 也要核对。',
    color: C.gold, labelColor: C.goldDeep, labelPosition: 'top', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const { prevBtn, nextBtn } = extNav('echeck', '上一页：情境任务站', 'air-ext-ch06', '下一页：安检配对', 'air-ext-security');
  const resetBtn = extResetBtn('echeck', [['air_fill_checkin', '']]);
  const hint = t({
    id: 'echeck-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '在 3 个空里填入英文单词后提交判题；切换标签学高频句，翻卡看三句开场白。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_fill_checkin', '')]);
  interact(p, 'keyDown', [act.setVar('air_fill_checkin', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, fillNode, tabsNode, numbersCard, flipCard, tipPanel, hot, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(numbersCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(tipPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是情境任务站第 1 站「值机对话补全」。请学生读左侧三句对话并填空：① May I see your passport and boarding pass? 填 passport；② How many bags will you check? 填 check，表示托运行李；③ Your gate is B12 and your seat is 18A. 填 seat。填完提交即可看到判题反馈，答错会给出提示，可再试。随后切换右侧标签页，带读「递出证件 Here you are」「托运行李 I have one suitcase to check in」「选座位 A window seat, please」三组高频句，并点击「播放提示音」营造柜台场景；最后翻看「值机三步开场白」翻卡，请同桌两人分角色把三步连起来说一遍。',
    goal: '在值机对话语境中正确使用 passport、check、seat 三个关键词，并掌握三组值机高频句。',
    points: [
      'May I see your passport and boarding pass? 是工作人员请出示证件。',
      'check 在值机语境里表示「托运」：check in luggage / check a bag。',
      'seat 座位号：Your seat is 18A.；gate 登机口：Your gate is B12.',
      '选座问答：Would you like a window seat or an aisle seat? — A window seat, please.',
    ],
    question: '工作人员问 Would you like a window seat or an aisle seat? 你想靠窗，应该怎么说？',
    answer: 'A window seat, please. 如果喜欢方便进出，也可以说 An aisle seat, please.',
    operation: '在 3 个空格输入英文单词并提交判题；切换 3 个标签查看高频句；点「播放提示音」试听，双击可听通关提示音；点击翻卡查看三句开场白；点「重新开始」或按 R 重置本页。',
    transition: '值机完成后，进入第 2 站「安检通道」，把 4 句安检指令与中文动作配对。',
    board: 'passport 护照 · check 托运 · seat 座位；Here you are. / A window seat, please.',
  });
  return p;
}

// ---------------------------------------------------------------- 19 安检提示配对（情境任务站第 2 站）

function buildExtSecurityPage(): Page {
  const p = page(
    'air-ext-security', '安检提示配对',
    { type: 'gradient', color: '#FBF6EC', color2: '#EFE2CF', angle: 150 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const header = extHeader('esec', '19 / 30', '情境任务站 · STATION 2 · SECURITY', '安检通道：听懂 4 句现场指令', '把安检员常说的英文指令与中文动作配对；再完成 1 道情景选择题，翻卡查看哪些东西要随身带。');

  const matchNode = matching({
    id: 'esec-match', name: '安检指令配对练习', x: 120, y: 236, width: 760, height: 520,
    prompt: '把安检指令与中文含义配对', leftTitle: 'Officer 安检员说', rightTitle: '你的动作 / 含义',
    pairs: [
      { id: 'esec-p1', left: 'Please take out your laptop.', right: '请取出笔记本电脑' },
      { id: 'esec-p2', left: 'Put your bag on the belt.', right: '把包放上传送带' },
      { id: 'esec-p3', left: 'Please take off your coat.', right: '请脱下外套' },
      { id: 'esec-p4', left: 'Any liquids in your bag?', right: '包里有液体吗？' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'air_match_sec',
    explanation: 'take out 取出；belt 传送带；take off 脱下；liquids 液体。',
    correctText: '机场配对全对！安检指令听懂了。', wrongText: '有配对不正确，再读一遍指令里的关键词。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 18, radius: 16,
    },
    shadow: shadowLight,
  });

  const quizNode = quiz({
    id: 'esec-quiz', name: '安检情景选择题', x: 920, y: 236, width: 460, height: 450,
    prefix: '安检小测 · SECURITY CHECK',
    question: '听到 Please take out your laptop. 你应该怎么做？',
    options: [
      { id: 'esec-quiz-a', text: '把笔记本电脑单独取出放托盘', correct: true },
      { id: 'esec-quiz-b', text: '把电脑放进托运行李箱', correct: false },
      { id: 'esec-quiz-c', text: '脱掉外套再进安检门', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'air_quiz_sec',
    explanation: 'take out 是「取出」：把笔记本电脑单独取出放托盘过 X 光机；脱外套是 take off your coat。',
    correctText: '答对了！take out 就是把电脑取出来。', wrongText: '再听一次：take out your laptop 是取出笔记本电脑。',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      optionBg: '#F7EFE2', optionHoverBg: C.coralSoft, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 19, questionSize: 21, radius: 20,
    },
    shadow: shadowLight,
  });

  const flipCard = flip({
    id: 'esec-flip', name: '随身与托运翻卡', x: 1400, y: 236, width: 400, height: 250, radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面',
    front: { title: '哪些东西要随身带？', body: '点一下卡片，分清随身携带与托运的物品。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: '随身：电脑 · 锂电池 · 充电宝 · 小液体', body: '托运：大瓶液体、剪刀、日常用品。\n小液体每瓶 ≤100ml，放透明袋。', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const packPanel = group([
    extCard('esec-pack-bg', 0, 0, 400, 180, C.goldSoft, '#E8D39A', 24, shadowLight),
    extLabel('esec-pack-label', '安检口诀', 24, 14, 300, C.goldDeep, 19),
    t({ id: 'esec-pack-text', name: '安检口诀正文', x: 24, y: 52, width: 352, height: 100, text: '取电脑 · 放托盘\n脱外套 · 过安检门\n有液体 · 主动说', style: { fontSize: 25, fontWeight: 800, color: C.navy, lineHeight: 1.5, wrap: true } }),
  ], { id: 'esec-pack', name: '安检口诀面板', x: 1400, y: 506, width: 400, height: 180 });

  const phrasesPanel = group([
    extCard('esec-phrases-bg', 0, 0, 1680, 170, C.navy, C.navy, 24, shadowNavy),
    extLabel('esec-phrases-label', '安检四句 · SECURITY PHRASES', 24, 14, 600, C.mint, 20),
    t({
      id: 'esec-phrases-text', name: '安检四句正文', x: 24, y: 54, width: 1200, height: 100,
      text: 'Take out your laptop. · Put your bag on the belt.\nTake off your coat. · Any liquids in your bag?',
      style: { fontSize: 23, fontWeight: 600, color: C.cream, lineHeight: 1.7, wrap: true },
    }),
  ], { id: 'esec-phrases', name: '安检四句面板', x: 120, y: 710, width: 1680, height: 170 });

  const hot = hotspot({
    id: 'esec-hot', name: '安检小规则热点', x: 1720, y: 764, width: 50, height: 50, label: '100ml 规则', tip: '随身液体每瓶不超过 100ml，并放在透明袋中；电脑、锂电池与充电宝要单独取出，充电宝不能托运。',
    color: C.mint, labelColor: C.mint, labelPosition: 'left', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const { prevBtn, nextBtn } = extNav('esec', '上一页：值机补全', 'air-ext-checkin', '下一页：广播听辨', 'air-ext-radio');
  const resetBtn = extResetBtn('esec', [['air_match_sec', ''], ['air_quiz_sec', '']]);
  const hint = t({
    id: 'esec-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '先在左侧把 4 组指令配对，再完成右侧选择题；翻卡分清随身与托运。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_match_sec', ''), act.setVar('air_quiz_sec', '')]);
  interact(p, 'keyDown', [act.setVar('air_match_sec', ''), act.setVar('air_quiz_sec', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, matchNode, quizNode, flipCard, packPanel, phrasesPanel, hot, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(matchNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(packPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(phrasesPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是情境任务站第 2 站「安检提示配对」。请学生先读左侧 4 句安检员指令，再与右侧中文含义逐一配对：take out your laptop = 取出笔记本电脑，put your bag on the belt = 把包放上传送带，take off your coat = 脱下外套，any liquids in your bag = 包里有液体吗。机场配对全对后会出现成功提示。接着完成右侧选择题：听到 Please take out your laptop. 应该把笔记本电脑单独取出放托盘，而不是放进托运行李。最后翻看「随身与托运」翻卡，记住电脑、锂电池、充电宝要随身带，小液体每瓶不超过 100ml，大瓶液体和剪刀要托运；可点击热点查看 100ml 规则。',
    goal: '听懂并配对 4 句安检现场指令，区分 take out / put ... on / take off 等动作表达，了解随身与托运物品规则。',
    points: [
      'take out your laptop：把笔记本电脑单独取出放托盘。',
      'put your bag on the belt：把包放上传送带。',
      'take off your coat：脱下外套；take off 与 put on 相反。',
      'Any liquids in your bag? 是询问包里有没有液体。',
      '随身：电脑、锂电池、充电宝、≤100ml 小液体；托运：大瓶液体、剪刀等。',
    ],
    question: '安检员说 Take off your coat, please. 是什么意思？你要怎么做？',
    answer: '请脱下外套；把外套放进托盘过 X 光机，然后走过安检门。',
    operation: '在左侧点选英文再点中文完成 4 组配对；完成右侧选择题查看解析；点击翻卡与热点查看随身 / 托运规则；点「重新开始」或按 R 重置本页。',
    transition: '安检过关后，进入第 3 站「登机口广播听辨」，抓住广播里的航班号、登机口与时间。',
    board: 'take out 取出 · put on the belt 放上传送带 · take off 脱下 · liquids 液体。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 登机口广播听辨（情境任务站第 3 站）

function buildExtRadioPage(): Page {
  const p = page(
    'air-ext-radio', '广播听辨',
    { type: 'gradient', color: '#0C2832', color2: '#1A464C', angle: 150 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  const header = extHeader('eradio', '20 / 30', '情境任务站 · STATION 3 · GATE ANNOUNCEMENTS', '登机口广播：听关键词，选对信息', '切换 4 条广播，圈出航班号、登机口与时间；再完成 1 道听辨题，看看能不能抓住关键信息。', { dark: true });

  const tabsNode = tabs({
    id: 'eradio-tabs', name: '登机口广播标签页', x: 120, y: 236, width: 820, height: 400,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'eradio-tab-1', label: '登机', icon: 'bell', title: 'Now boarding · Gate B12', body: 'Attention please. Flight EN-2026 to London is now boarding at Gate B12.\n请注意：前往伦敦的 EN-2026 航班正在 B12 登机口登机。' },
      { id: 'eradio-tab-2', label: '延误', icon: 'clock', title: 'Delayed · 30 minutes', body: 'Flight EN-2026 is delayed by 30 minutes. New boarding time is 09:10.\nEN-2026 航班延误 30 分钟，新的登机时间是 09:10。' },
      { id: 'eradio-tab-3', label: '改口', icon: 'flag', title: 'Gate change · B15', body: 'Gate B12 has changed to Gate B15. Please check the screen again.\nB12 登机口变更为 B15，请再次核对屏幕。' },
      { id: 'eradio-tab-4', label: '召集', icon: 'warning', title: 'Final call · Proceed now', body: 'This is the final call for Flight EN-2026. Please proceed to Gate B15 immediately.\n这是 EN-2026 最后一次登机广播，请立即前往 B15 登机口。' },
    ],
    style: {
      accent: C.coral, cardBg: '#12323D', cardBorder: '#2E6272', tabBg: '#0A222C',
      activeTabColor: C.mint, tabColor: C.onDarkMuted, titleColor: C.cream, bodyColor: '#C3D8DF',
      tabRadius: 12, cardRadius: 20, fontSize: 16.5, titleSize: 21, tabSize: 16,
    },
    shadow: shadowNavy,
  });

  const keysPanel = group([
    extCard('eradio-keys-bg', 0, 0, 820, 220, '#102E39', C.lineDark, 24, shadowNavy),
    extLabel('eradio-keys-label', '广播三听 · LISTEN FOR', 24, 14, 420, C.mint, 20),
    extChip('eradio-key-1', '① 航班号 Flight EN-2026', 24, 54, 254, 54, '#1D4350', C.cream, 18),
    extChip('eradio-key-2', '② 登机口 Gate B12', 292, 54, 244, 54, '#1D4350', C.cream, 18),
    extChip('eradio-key-3', '③ 时间 Boarding 08:40', 550, 54, 246, 54, '#1D4350', C.cream, 18),
    t({
      id: 'eradio-keys-note', name: '广播三听说明', x: 24, y: 122, width: 772, height: 84,
      text: '听到 Gate change 要立刻看屏幕确认新登机口；听到 Final call 请马上前往登机口，不要错过最后召集。',
      style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true },
    }),
  ], { id: 'eradio-keys', name: '广播关键词面板', x: 120, y: 660, width: 820, height: 220 });

  const quizNode = quiz({
    id: 'eradio-quiz', name: '广播听辨小测', x: 980, y: 236, width: 820, height: 480,
    prefix: '听辨小测 · LISTENING CHECK',
    question: '广播说：Gate B12 has changed to Gate B15. 你应该去哪里登机？',
    options: [
      { id: 'eradio-quiz-a', text: 'Gate B15', correct: true },
      { id: 'eradio-quiz-b', text: 'Gate B12', correct: false },
      { id: 'eradio-quiz-c', text: 'Gate 18A', correct: false },
      { id: 'eradio-quiz-d', text: 'Gate EN-2026', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'air_quiz_board',
    explanation: 'Gate change 表示登机口变更：B12 → B15，请前往 B15 登机口并再次核对屏幕。',
    correctText: '答对了！登机口变更要去 B15。', wrongText: '再听一次：has changed to Gate B15，目的地是 B15。',
    style: {
      questionColor: C.onDark, textColor: '#E4EEF3', cardBg: C.tealCard, cardBorder: C.mint,
      optionBg: '#123A47', optionHoverBg: '#1D5261', accent: C.coral,
      correctColor: '#5FE0A8', wrongColor: '#FF9B82', fontSize: 19, questionSize: 23, radius: 20,
    },
    shadow: shadowDark,
  });

  const audioBtn = btn({
    id: 'eradio-audio', name: '播放广播提示音按钮', x: 980, y: 744, width: 250, height: 56,
    label: '播放提示音', icon: 'bell', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#173A4B', hoverBackground: '#22506A', textColor: C.cream, fontSize: 20, fontWeight: 600, radius: 28, borderColor: C.mint, borderWidth: 2, paddingX: 18 },
  });
  const audioNote = t({
    id: 'eradio-note', name: '广播提示音说明', x: 1250, y: 744, width: 550, height: 56, text: '点击提示音模拟机场广播，双击可听通关提示音。',
    style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const playNote = t({
    id: 'eradio-play-note', name: '广播播放提示文本', x: 980, y: 814, width: 820, height: 52, visible: false,
    text: 'Airport announcement: Please listen carefully and check the screen.',
    style: { fontSize: 20, fontWeight: 700, color: C.mint, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: '#173A4B' }, padding: 8, radius: 26,
  });
  interact(audioBtn, 'click', [act.audio(AUDIO_CHIME), act.show('eradio-play-note', 'fade')]);
  interact(audioBtn, 'doubleClick', [act.audio(AUDIO_SUCCESS)]);
  interact(quizNode, 'doubleClick', [act.audio(AUDIO_CHIME)]);

  const { prevBtn, nextBtn } = extNav('eradio', '上一页：安检配对', 'air-ext-security', '下一页：入境问答', 'air-ext-arrival', { dark: true });
  const resetBtn = extResetBtn('eradio', [['air_quiz_board', '']], { dark: true });
  const hint = t({
    id: 'eradio-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '切换左侧 4 条广播，抓住航班号、登机口与时间；完成右侧听辨题。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const plane = icon({ id: 'eradio-plane', name: '纸飞机装饰', x: 1734, y: 150, width: 56, height: 56, icon: 'send', color: C.gold, strokeWidth: 2 });

  interact(p, 'pageEnter', [act.setVar('air_quiz_board', ''), act.hide('eradio-play-note', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_quiz_board', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, tabsNode, keysPanel, quizNode, audioBtn, audioNote, playNote, plane, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(keysPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(audioBtn, 'riseIn', { startMode: 'delay', delay: 300, duration: 480 });
  animate(audioNote, 'fadeIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是情境任务站第 3 站「登机口广播听辨」。请学生依次切换左侧 4 个标签：登机 Now boarding at Gate B12、延误 Delayed 30 minutes、改登机口 Gate change to B15、最后召集 Final call。每读一条，请学生圈出航班号 EN-2026、登机口 B12 / B15 与时间 08:40 / 09:10，并把中文意思说出来。然后用右侧听辨题检测：广播说 Gate B12 has changed to Gate B15，正确登机口是 B15。可以点击「播放提示音」模拟机场广播，或双击听通关提示音。最后请学生用中文总结「广播三听」：先听航班号，再找登机口，最后核对时间。',
    goal: '能在 4 条常见登机口广播中提取航班号、登机口与时间信息，并正确应答登机口变更类问题。',
    points: [
      'Now boarding：正在登机；Final call：最后召集，需立即前往登机口。',
      'Delayed：延误；new boarding time 是新的登机时间。',
      'Gate change：登机口变更，要立即核对屏幕上的新登机口。',
      '广播三听：航班号 Flight、登机口 Gate、时间 Boarding time。',
    ],
    question: '广播说 This is the final call for Flight EN-2026. 你应该怎么做？',
    answer: '这是最后召集，要立即前往登机口（Gate B15）登机，不能再停留或购物。',
    operation: '点击 4 个标签切换广播并朗读；完成右侧听辨选择题；点击「播放提示音」试听，双击可听通关提示音；点「重新开始」或按 R 重置本页。',
    transition: '登机广播听完，进入第 4 站「入境大厅」，准备回答入境官的三个问题。',
    board: 'Now boarding · Delayed · Gate change · Final call；三听：航班号、登机口、时间。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 入境问答挑战（情境任务站第 4 站）

function buildExtArrivalPage(): Page {
  const p = page(
    'air-ext-arrival', '入境问答挑战',
    { type: 'gradient', color: '#F6F6EE', color2: '#E3EFE9', angle: 150 },
    { type: 'slideDown', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('earr', '21 / 30', '情境任务站 · STATION 4 · ARRIVAL & TRANSFER', '入境大厅：3 句问答，顺利过关', '入境官只问 3 个问题：来做什么、待多久、住在哪里。先补全回答，再把旅客的行程按顺序排好，最后读一读标准回答。');

  const fillNode = fillBlank({
    id: 'earr-fill', name: '入境问答补全填空', x: 120, y: 236, width: 760, height: 420,
    prefix: '入境问答补全 · FILL IN THE BLANKS',
    question: '补全入境问答，把 3 个空填完整：',
    blanks: [
      { id: 'earr-blank-1', label: '① What is the ______ of your visit?', placeholder: '如 purpose', answers: ['purpose'], width: 170 },
      { id: 'earr-blank-2', label: '② How long will you ______?', placeholder: '如 stay', answers: ['stay'], width: 150 },
      { id: 'earr-blank-3', label: '③ Where are you staying? — At the Hilton ______.', placeholder: '如 Hotel', answers: ['hotel'], width: 150 },
    ],
    explanation: 'purpose 目的；stay 停留；hotel 酒店。入境三问：purpose / how long / where staying。',
    correctText: '全部填对！入境问答很流利。', wrongText: '还有空没填对，看看问句里的关键词。',
    variableName: 'air_fill_arrival',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      inputBg: '#FFFDF8', inputBorder: '#D9C9AE', focusColor: C.coral, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 18, questionSize: 22, radius: 20,
    },
    shadow: shadowLight,
  });

  const sortNode = sortable({
    id: 'earr-sort', name: '入境行程四步排序', x: 920, y: 236, width: 880, height: 420,
    prompt: '把入境旅客的 4 个步骤按先后顺序排好：',
    items: [
      { id: 'earr-i1', text: '下飞机后跟随 Arrivals 指示牌' },
      { id: 'earr-i2', text: '在入境柜台回答入境官的问题' },
      { id: 'earr-i3', text: '到 Baggage claim 行李提取处取行李' },
      { id: 'earr-i4', text: '走绿色通道出关，前往到达大厅' },
    ],
    correctOrder: ['earr-i1', 'earr-i2', 'earr-i3', 'earr-i4'],
    orientation: 'vertical', shuffle: true, variableName: 'air_sort_arrival',
    explanation: '下飞机 → 入境问答 → 提取行李 → 出关到到达大厅。',
    correctText: '排序正确！入境流程记清楚了。', wrongText: '顺序还不对，想想是先取行李还是先过入境柜台。',
    style: {
      promptColor: C.navy, itemBg: C.paper, itemBorder: C.line, itemTextColor: C.ink,
      activeBg: C.coralPale, activeBorder: C.coral, correctColor: C.ok, wrongColor: C.err,
      accent: C.coral, fontSize: 18, radius: 14,
    },
    shadow: shadowLight,
  });

  const modelPanel = group([
    extCard('earr-model-bg', 0, 0, 840, 204, C.navy, C.navy, 24, shadowNavy),
    extLabel('earr-model-label', '标准回答 · MODEL ANSWERS', 28, 14, 520, C.mint, 20),
    t({
      id: 'earr-model-text', name: '入境标准回答正文', x: 28, y: 52, width: 790, height: 132,
      text: 'What is the purpose of your visit? — Sightseeing.\nHow long will you stay? — For ten days.\nWhere are you staying? — At the Hilton Hotel.',
      style: { fontSize: 21, fontWeight: 600, color: C.cream, lineHeight: 1.7, wrap: true },
    }),
  ], { id: 'earr-model', name: '入境标准回答面板', x: 120, y: 676, width: 840, height: 204 });

  const flipCard = flip({
    id: 'earr-flip', name: '转机旅客翻卡', x: 980, y: 676, width: 820, height: 204, radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面',
    front: { title: '转机旅客怎么说？', body: '点一下卡片，看看转机时最常用的两句英文。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: 'I am transferring to Flight EN-3088 to Manchester.', body: 'Where is the transfer desk? 转机柜台在哪里？', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const hot = hotspot({
    id: 'earr-hot', name: '入境礼仪热点', x: 906, y: 694, width: 46, height: 46, label: '入境礼仪', tip: '回答入境官问题时保持简明、如实：purpose 答 sightseeing / business / study；how long 答 for ten days；where 答 at the Hilton Hotel。',
    color: C.gold, labelColor: C.coralInk, labelPosition: 'top', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const { prevBtn, nextBtn } = extNav('earr', '上一页：广播听辨', 'air-ext-radio', '下一页：机场咖啡店', 'air-ext-cafe');
  const resetBtn = extResetBtn('earr', [['air_fill_arrival', ''], ['air_sort_arrival', '']]);
  const hint = t({
    id: 'earr-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '先补全入境问答，再给右侧四个步骤排序；点击热点看入境礼仪小贴士。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_fill_arrival', ''), act.setVar('air_sort_arrival', '')]);
  interact(p, 'keyDown', [act.setVar('air_fill_arrival', ''), act.setVar('air_sort_arrival', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, fillNode, sortNode, modelPanel, flipCard, hot, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(sortNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(modelPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是情境任务站第 4 站「入境问答挑战」。先请学生补全三句入境问答：What is the purpose of your visit? 填 purpose（目的）；How long will you stay? 填 stay（停留）；Where are you staying? — At the Hilton Hotel. 填 hotel。提交后查看判题反馈。接着把右侧四步按顺序排好：下飞机跟随 Arrivals 指示牌 → 在入境柜台回答问题 → 到 Baggage claim 取行李 → 走绿色通道出关。最后带读底部「标准回答」三句：Sightseeing. / For ten days. / At the Hilton Hotel.，并翻看转机翻卡，学一句 I am transferring to Flight EN-3088 to Manchester. 提醒学生回答入境官问题时简明、如实。',
    goal: '能在入境场景中听懂并回答 purpose / how long / where 三类问题，并正确排序到达后的四个步骤。',
    points: [
      'purpose 目的：Sightseeing. / Business. / Study.',
      'How long will you stay? — For ten days.',
      'Where are you staying? — At the Hilton Hotel.',
      '入境流程：下飞机 → 入境问答 → 提取行李 → 出关到达。',
      '转机：I am transferring to Flight EN-3088 to Manchester.',
    ],
    question: '入境官问 Where are you staying? 你应该怎么回答？',
    answer: 'At the Hilton Hotel. 也可以补一句 I have a booking. 出示酒店预订信息。',
    operation: '补全 3 个空并提交判题；在右侧拖动 4 个步骤排序；点击「入境礼仪」热点查看小贴士；翻卡查看转机例句；点「重新开始」或按 R 重置本页。',
    transition: '入境顺利过关！下一站是彩蛋关卡「机场咖啡店」，学一学点单、外带与结账。',
    board: 'purpose 目的 · stay 停留 · hotel 酒店；下飞机 → 入境问答 → 取行李 → 出关。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 机场咖啡店（情境任务站彩蛋关卡）

function buildExtCafePage(): Page {
  const p = page(
    'air-ext-cafe', '机场咖啡店',
    { type: 'gradient', color: '#FFF6EE', color2: '#F9E4D2', angle: 150 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  const header = extHeader('ecafe', '22 / 30', '情境任务站 · STATION 5 · AIRPORT CAFÉ', '机场咖啡店：点一杯咖啡要说什么？', '看菜单点一杯饮品，用英文完成点单；再切换 3 个点单场景标签，最后完成 1 道点单小测。');

  const menuSpecs = [
    { label: 'Americano', zh: '美式', price: '¥28', value: 'an Americano', bg: C.coral, hover: C.coralHover, text: '#FFFFFF', tint: C.coralSoft },
    { label: 'Latte', zh: '拿铁', price: '¥32', value: 'a latte', bg: C.coral, hover: C.coralHover, text: '#FFFFFF', tint: C.coralSoft },
    { label: 'Green tea', zh: '绿茶', price: '¥22', value: 'a green tea', bg: C.mintDeep, hover: '#27A88E', text: '#FFFFFF', tint: C.mintSoft },
    { label: 'Sandwich', zh: '三明治', price: '¥38', value: 'a sandwich', bg: C.gold, hover: '#FFD36B', text: C.navy, tint: C.goldSoft },
  ];
  const menuRows: SceneNode[] = [];
  menuSpecs.forEach((item, index) => {
    const rowY = 92 + index * 74;
    const orderBtn = extActionBtn(`ecafe-item-${index + 1}`, '点这个', 362, rowY, 162, 54, item.bg, item.hover, item.text, 'plus', 19);
    interact(orderBtn, 'click', [
      act.setVar('air_cafe_pick', item.value),
      act.audio(AUDIO_CHIME),
      act.show('ecafe-toast', 'pop'),
      act.wait(1100),
      act.hide('ecafe-toast', 'fade'),
    ]);
    menuRows.push(
      t({ id: `ecafe-item-${index + 1}-name`, name: `菜单项 · ${item.label}`, x: 28, y: rowY, width: 330, height: 54, text: `${item.label}  ${item.zh}  ${item.price}`, style: { fontSize: 24, fontWeight: 700, color: C.cream, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      orderBtn,
    );
  });
  const menuToast = t({
    id: 'ecafe-toast', name: '点单成功提示', x: 26, y: 398, width: 508, height: 44, visible: false,
    text: '已加入订单 · Added to your order!',
    style: { fontSize: 19, fontWeight: 800, color: C.navy, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
    background: { type: 'solid', color: C.mint }, padding: 6, radius: 22,
  });
  const menuPanel = group([
    extCard('ecafe-menu-bg', 0, 0, 560, 470, C.navy, C.navy, 28, shadowNavy),
    extLabel('ecafe-menu-label', 'AIRPORT CAFÉ · 今日菜单', 28, 14, 400, C.gold, 22),
    t({ id: 'ecafe-menu-note', name: '咖啡店问候语', x: 28, y: 48, width: 500, height: 30, text: 'Hi, what would you like? 你好，要点什么？', style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ...menuRows,
    menuToast,
  ], { id: 'ecafe-menu', name: '咖啡店菜单面板', x: 120, y: 236, width: 560, height: 470 });

  const orderPanel = group([
    extCard('ecafe-order-bg', 0, 0, 560, 154),
    extLabel('ecafe-order-label', '已点单 · YOUR ORDER', 24, 12, 320, C.coralInk, 19),
    t({ id: 'ecafe-order-text', name: '已点饮品动态文本', x: 24, y: 46, width: 512, height: 52, text: '已点：{{air_cafe_pick}}', style: { fontSize: 28, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: 'ecafe-order-note', name: '点单句型提示', x: 24, y: 104, width: 512, height: 36, text: '英文点单：I would like a latte, please. — Sure.', style: { fontSize: 17, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false } }),
  ], { id: 'ecafe-order', name: '已点单面板', x: 120, y: 722, width: 560, height: 154 });

  const tabsNode = tabs({
    id: 'ecafe-tabs', name: '咖啡店点单场景标签页', x: 700, y: 236, width: 520, height: 324,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'ecafe-tab-1', label: '点单', icon: 'message', title: '点单 · Ordering', body: 'Hi, could I have a latte, please? — Sure. Anything else?\n你好，我要一杯拿铁。— 好的，还要别的吗？' },
      { id: 'ecafe-tab-2', label: '外带', icon: 'briefcase', title: '外带 · To go', body: 'For here or to go? — To go, please.\n在这儿喝还是带走？— 带走，谢谢。' },
      { id: 'ecafe-tab-3', label: '结账', icon: 'tag', title: '结账 · Paying', body: 'That will be 32 yuan. — Can I pay by card?\n一共 32 元。— 可以刷卡吗？' },
    ],
    style: {
      accent: C.coral, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 16, titleSize: 20, tabSize: 16,
    },
    shadow: shadowLight,
  });

  const flipCard = flip({
    id: 'ecafe-flip', name: '外带问答翻卡', x: 700, y: 580, width: 520, height: 296, radius: 22, titleSize: 22, bodySize: 17, hint: '点击翻面',
    front: { title: 'For here or to go? 怎么答？', body: '点一下卡片，看看堂食和外带分别怎么说。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: '堂食 For here, please. · 外带 To go, please.', body: '店员还会问 Anything else? 可以答 No, that is all. Thank you.', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const quizNode = quiz({
    id: 'ecafe-quiz', name: '咖啡店点单小测', x: 1240, y: 236, width: 560, height: 540,
    prefix: '点单小测 · ORDERING CHECK',
    question: '店员问 For here or to go?，你想外带，应该怎么说？',
    options: [
      { id: 'ecafe-quiz-a', text: 'To go, please.', correct: true },
      { id: 'ecafe-quiz-b', text: 'For here, please.', correct: false },
      { id: 'ecafe-quiz-c', text: 'Here you are.', correct: false },
      { id: 'ecafe-quiz-d', text: 'Enjoy your flight!', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'air_quiz_cafe',
    explanation: 'For here or to go? 是问堂食还是外带；外带回答 To go, please.，堂食回答 For here, please.。',
    correctText: '答对了！外带就说 To go, please.', wrongText: '注意：for here 是堂食，to go 是外带。',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      optionBg: '#F7EFE2', optionHoverBg: C.coralSoft, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 19, questionSize: 21, radius: 20,
    },
    shadow: shadowLight,
  });
  const quizNote = t({
    id: 'ecafe-quiz-note', name: '点单流程提示', x: 1240, y: 792, width: 560, height: 80,
    text: '点单三步：先问候 → 说饮品（I would like ...）→ 确认堂食 / 外带再付款。',
    style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });

  const { prevBtn, nextBtn } = extNav('ecafe', '上一页：入境问答', 'air-ext-arrival', '下一页：拓展与复盘', 'air-ext-ch07');
  const resetBtn = extResetBtn('ecafe', [['air_cafe_pick', '还未点单'], ['air_quiz_cafe', '']]);
  const hint = t({
    id: 'ecafe-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '点菜单里的「点这个」完成英文点单；切换标签学句型，翻卡区分堂食与外带。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_cafe_pick', '还未点单'), act.setVar('air_quiz_cafe', ''), act.hide('ecafe-toast', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_cafe_pick', '还未点单'), act.setVar('air_quiz_cafe', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, menuPanel, orderPanel, tabsNode, flipCard, quizNode, quizNote, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(menuPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(orderPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNote, 'fadeIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是情境任务站彩蛋关卡「机场咖啡店」。先请学生看左侧菜单：Americano 美式 ¥28、Latte 拿铁 ¥32、Green tea 绿茶 ¥22、Sandwich 三明治 ¥38。每点一行「点这个」，变量 air_cafe_pick 就会更新，下方「已点」动态文本实时显示你点的饮品，并弹出提示「已加入订单」。接着切换 3 个标签学三组对话：点单 Hi, could I have a latte, please?、外带 For here or to go? — To go, please.、结账 That will be 32 yuan. — Can I pay by card?。翻看「外带问答」翻卡，区分 for here 与 to go；最后完成点单小测，确认外带要答 To go, please.。',
    goal: '能在机场咖啡店用英文完成点单、选择堂食或外带并结账的基本对话。',
    points: [
      '点单：Hi, could I have a latte, please? / I would like a latte, please.',
      '确认堂食或外带：For here or to go? — For here, please. / To go, please.',
      '结账：That will be 32 yuan. — Can I pay by card?',
      '追加询问：Anything else? — No, that is all. Thank you.',
    ],
    question: '在咖啡店想点一杯拿铁并外带，完整说法是什么？',
    answer: 'Hi, could I have a latte, please? — For here or to go? — To go, please.',
    operation: '点击菜单每行的「点这个」完成点单并观察动态文本变化；切换 3 个标签学句型；翻卡区分堂食与外带；完成点单小测；点「重新开始」或按 R 重置本页。',
    transition: '咖啡喝完，机场情境任务全部完成！下一站进入第七章节「拓展与复盘」，做一次跨学科推算与全课复盘。',
    board: '点单 I would like ... · 外带 To go, please. · 堂食 For here, please. · 结账 That will be 32 yuan.',
  });
  return p;
}

// ---------------------------------------------------------------- 23 章节页 07 · 拓展与复盘

function buildExtChapter07(): Page {
  const p = page(
    'air-ext-ch07', '拓展与复盘',
    { type: 'gradient', color: '#0C2832', color2: '#234F56', angle: 140 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const header = extHeader('ech7', '23 / 30', 'CHAPTER 07 · 拓展与复盘', '拓展与复盘：跨学科推算，全课复盘', '用数学推算航班到达时间，学机场礼仪与广播跟读，走一遍全课通关路线，最后给自己写一份机场英语护照。', { dark: true });
  const fireflies = effect({
    id: 'ech7-fireflies', name: '章节萤火粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'fireflies', colors: [C.mint, C.gold, C.cream, C.coral], count: 26, speed: 0.8, size: 1, loop: false, autoPlay: true,
  });
  const haloRing = shape('ellipse', { id: 'ech7-halo', name: '章节装饰圆环', x: 1440, y: 70, width: 400, height: 400, fill: { type: 'none' }, stroke: { color: C.gold, width: 2, opacity: 0.3 } });
  const bigNum = t({
    id: 'ech7-big', name: '章节大数字 07', x: 116, y: 244, width: 560, height: 256, text: '07',
    style: { fontFamily: LATIN_SERIF, fontSize: 210, fontWeight: 800, color: C.gold, letterSpacing: 4, valign: 'middle', lineHeight: 1.1, wrap: false },
  });
  const chapterTitle = t({
    id: 'ech7-chapter-title', name: '章节中文标题', x: 120, y: 510, width: 600, height: 88, text: '拓展与复盘',
    style: { fontFamily: SERIF_FONT, fontSize: 70, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false },
  });
  const chapterSub = t({
    id: 'ech7-chapter-sub', name: '章节副标题', x: 122, y: 606, width: 560, height: 44, text: '跨学科推算、礼仪、跟读与复盘自评',
    style: { fontSize: 27, fontWeight: 700, color: C.mint, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const desc = t({
    id: 'ech7-desc', name: '章节导语', x: 122, y: 664, width: 520, height: 150,
    text: '把机场英语用在更多地方：和数学一起算到达时间，和礼仪一起学礼貌表达，用影子跟读练语音，再走一遍通关路线给自己打分。',
    style: { fontSize: 21, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true },
  });
  const hot = hotspot({
    id: 'ech7-hot', name: '章节说明热点', x: 640, y: 286, width: 56, height: 56, label: '章节说明', tip: '本章路线：① 跨学科航班时刻推算 ② 机场礼仪与礼貌表达 ③ 广播跟读打卡 ④ 全课复盘路线 ⑤ 高频句速查 ⑥ 我的机场英语护照。',
    color: C.gold, labelColor: C.cream, labelPosition: 'right', pulse: true, tipWidth: 360,
  });

  const chapterCards = [
    { id: 'ech7-card-1', title: '跨学科 · 航班时刻推算', desc: '上海 09:10 起飞，飞行 12 小时 30 分，伦敦几点到？', icon: 'clock', tint: '#4A3D14', iconColor: C.gold, bg: C.gold, hover: '#FFD36B', text: C.navy, pageId: 'air-ext-clock' },
    { id: 'ech7-card-2', title: '文化拓展 · 机场礼仪', desc: '排队、安检、求助、道别四个场景的礼貌表达。', icon: 'users', tint: '#5A2E24', iconColor: C.coral, bg: C.coral, hover: C.coralHover, text: '#FFFFFF', pageId: 'air-ext-etiquette' },
    { id: 'ech7-card-3', title: '口语进阶 · 广播跟读', desc: '影子跟读 3 句机场广播，逐句打卡领徽章。', icon: 'mic', tint: '#184A3E', iconColor: C.mint, bg: C.mintDeep, hover: '#27A88E', text: '#FFFFFF', pageId: 'air-ext-shadow' },
    { id: 'ech7-card-4', title: '全课复盘 · 通关路线', desc: '六站路线回顾 + 复盘题，检验全课掌握度。', icon: 'trophy', tint: '#1D4159', iconColor: C.cream, bg: C.navy, hover: '#1E425B', text: C.cream, pageId: 'air-ext-review' },
  ].map((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const goBtn = extActionBtn(`${spec.id}-go`, '去完成', 28, 148, 170, 48, spec.bg, spec.hover, spec.text, 'arrowRight', 20);
    interact(goBtn, 'click', [act.goto(spec.pageId)]);
    return group([
      extCard(`${spec.id}-bg`, 0, 0, 520, 214, '#12323D', '#2E6272', 24, shadowNavy),
      icon({ id: `${spec.id}-icon`, name: `${spec.title}图标`, x: 26, y: 24, width: 62, height: 62, icon: spec.icon, color: spec.iconColor, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 18 }),
      t({ id: `${spec.id}-title`, name: `${spec.title}标题`, x: 104, y: 22, width: 392, height: 42, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.25, wrap: false } }),
      t({ id: `${spec.id}-desc`, name: `${spec.title}说明`, x: 104, y: 66, width: 392, height: 68, text: spec.desc, style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.5, wrap: true } }),
      goBtn,
    ], { id: spec.id, name: `拓展入口卡 ${index + 1}`, x: 680 + col * 560, y: 240 + row * 232, width: 520, height: 214 });
  });

  const phraseGo = extActionBtn('ech7-phrase-go', '高频句速查', 500, 28, 220, 52, C.gold, '#FFD36B', C.navy, 'book', 20);
  interact(phraseGo, 'click', [act.goto('air-ext-phrases')]);
  const passGo = extActionBtn('ech7-pass-go', '我的口语护照', 740, 28, 240, 52, C.coral, C.coralHover, '#FFFFFF', 'trophy', 20);
  interact(passGo, 'click', [act.goto('air-ext-passport')]);
  const extraStrip = group([
    extCard('ech7-extra-bg', 0, 0, 1100, 108, '#102E39', C.lineDark, 24, shadowNavy),
    t({ id: 'ech7-extra-title', name: '速查与自评入口标题', x: 24, y: 12, width: 440, height: 34, text: '最后两站 · 速查与自评', style: { fontSize: 23, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.25, wrap: false } }),
    t({ id: 'ech7-extra-desc', name: '速查与自评入口说明', x: 24, y: 50, width: 450, height: 44, text: '8 句高频表达随身速查，再给自己的表现打一个分。', style: { fontSize: 17, fontWeight: 400, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false } }),
    phraseGo,
    passGo,
  ], { id: 'ech7-extra', name: '速查与自评入口条', x: 680, y: 712, width: 1100, height: 108 });

  const { prevBtn, nextBtn } = extNav('ech7', '上一页：机场咖啡店', 'air-ext-cafe', '进入第 1 站：航班推算', 'air-ext-clock', { dark: true });
  const plane = icon({ id: 'ech7-plane', name: '纸飞机装饰', x: 1728, y: 152, width: 60, height: 60, icon: 'send', color: C.gold, strokeWidth: 2 });

  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  add(p, fireflies, haloRing, header.kicker, header.num, header.title, header.sub, bigNum, chapterTitle, chapterSub, desc, ...chapterCards, extraStrip, hot, prevBtn, nextBtn, plane);

  extEnterHeader(header);
  animate(bigNum, 'zoomIn', { startMode: 'delay', delay: 0, duration: 520 });
  animate(chapterTitle, 'riseIn', { startMode: 'delay', delay: 110, duration: 520 });
  animate(chapterSub, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 110, duration: 420 });
  chapterCards.forEach((card) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
    animate(card, 'hoverLift');
  });
  animate(extraStrip, 'riseIn', { startMode: 'delay', delay: 250, duration: 480 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 250, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 480, duration: 440 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是第七章节「拓展与复盘」。四张入口卡带学生进入本章前四站：跨学科航班时刻推算（上海 09:10 起飞、飞行 12 小时 30 分、伦敦比上海晚 8 小时，算一算几点到）、机场礼仪与礼貌表达、广播跟读打卡、全课复盘路线；下方入口条还有「高频句速查」与「我的口语护照」两站。请学生先用 15 秒扫一眼四张卡的标题与描述，猜一猜航班推算的答案，再点击「去完成」或右下角「进入第 1 站：航班推算」开始本章。点击「章节说明」热点可以随时回看本章路线。',
    goal: '明确第七章节的拓展内容与复盘安排，了解跨学科、文化、口语与复盘四条学习线索。',
    points: [
      '跨学科航班时刻推算：起飞时间 + 飞行时长 − 时差 = 到达当地时间。',
      '机场礼仪：排队、安检、求助、道别四个场景的礼貌表达。',
      '广播跟读：影子跟读 3 句广播并打卡，领取「广播达人」徽章。',
      '全课复盘：六站通关路线 + 复盘题；高频句速查与口语护照自评。',
    ],
    question: '飞机 09:10 从上海起飞，飞行 12 小时 30 分，到达时上海时间是几点？',
    answer: '09:10 加 12 小时 30 分等于 21:40（上海时间）；如果伦敦比上海晚 8 小时，伦敦当地就是 13:40。',
    operation: '点击任意入口卡片的「去完成」进入对应页面；点「高频句速查」「我的口语护照」直达后两站；点「章节说明」热点查看全章路线；点右下角进入第 1 站。',
    transition: '先进入第 1 站「跨学科 · 航班时刻推算」，一起算一算飞机会几点到伦敦。',
    board: '第 07 章 · 拓展与复盘：航班推算 → 机场礼仪 → 广播跟读 → 全课复盘 → 速查 → 自评护照。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 跨学科 · 航班时刻推算

function buildExtClockPage(): Page {
  const p = page(
    'air-ext-clock', '航班时刻推算',
    { type: 'gradient', color: '#FBF6EC', color2: '#EFE4D3', angle: 150 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const header = extHeader('eclock', '24 / 30', '拓展 · CROSS-CURRICULAR · TIME & MATH', '跨学科推算：飞机几点到伦敦？', '已知：上海 09:10 起飞，飞行 12 小时 30 分，伦敦比上海晚 8 小时。跟着三步算一算，再选出伦敦当地到达时间。');

  const stepSpecs = [
    {
      title: '先加飞行时长',
      prompt: '09:10 + 12 小时 30 分 = ?',
      button: '算一算',
      result: '= 21:40（上海时间）',
      resultSize: 24,
      step: 'STEP 1',
    },
    {
      title: '再减时差 8 小时',
      prompt: '21:40 − 8 小时 = ?',
      button: '算一算',
      result: '= 13:40（伦敦时间）',
      resultSize: 24,
      step: 'STEP 2',
    },
    {
      title: '写成完整英文句',
      prompt: '到达时间用英文怎么说？',
      button: '看英文',
      result: 'The flight arrives in London at 13:40 local time.',
      resultSize: 17,
      step: 'STEP 3',
    },
  ];
  const stepCards: GroupNode[] = stepSpecs.map((spec, index) => {
    const n = index + 1;
    const stepBtn = btn({
      id: `eclock-step-btn-${n}`, name: `第 ${n} 步计算按钮`, x: 22, y: 136, width: 190, height: 50,
      label: spec.button, icon: 'plus', iconPosition: 'left', hoverEffect: 'glow',
      style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 20, fontWeight: 700, radius: 25, borderColor: C.coral, borderWidth: 0, paddingX: 16 },
    });
    const resultText = t({
      id: `eclock-step-res-${n}`, name: `第 ${n} 步计算结果`, x: 22, y: 136, width: 306, height: 50, visible: false, text: spec.result,
      style: { fontSize: spec.resultSize, fontWeight: 800, color: C.mintDeep, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: true },
      background: { type: 'solid', color: C.mintPale }, padding: 6, radius: 14,
    });
    interact(stepBtn, 'click', [act.hide(`eclock-step-btn-${n}`, 'fade'), act.show(`eclock-step-res-${n}`, 'pop'), act.audio(AUDIO_CHIME)]);
    return group([
      extCard(`eclock-step-bg-${n}`, 0, 0, 350, 204),
      extLabel(`eclock-step-label-${n}`, `${spec.step} · ${spec.title}`, 22, 14, 306, C.coralInk, 18),
      t({ id: `eclock-step-text-${n}`, name: `第 ${n} 步算式`, x: 22, y: 52, width: 306, height: 72, text: spec.prompt, style: { fontSize: 23, fontWeight: 700, color: C.navy, lineHeight: 1.4, wrap: true } }),
      stepBtn,
      resultText,
    ], { id: `eclock-step-${n}`, name: `推算步骤卡 ${n}`, x: 120 + index * 375, y: 236, width: 350, height: 204 });
  });

  const planeIcon = icon({ id: 'eclock-plane', name: '时间轴小飞机', x: 520, y: 58, width: 48, height: 48, icon: 'send', color: C.mint, strokeWidth: 2.1 });
  const timeline = group([
    extCard('eclock-timeline-bg', 0, 0, 1100, 210, C.navy, C.navy, 24, shadowNavy),
    extLabel('eclock-timeline-label', '时间轴 · TIMELINE', 28, 14, 400, C.mint, 20),
    extChip('eclock-dep', '上海 PVG · 09:10 起飞', 28, 64, 260, 56, '#1D4350', C.cream, 20),
    shape('arrow', { id: 'eclock-arrow', name: '航程箭头线', x: 300, y: 76, width: 490, height: 30, fill: { type: 'none', color: C.mint }, stroke: { color: C.mint, width: 4 }, arrowEnd: true }),
    planeIcon,
    extChip('eclock-arr', '伦敦 LHR · 13:40 到达', 812, 64, 260, 56, C.coral, '#FFFFFF', 20),
    t({
      id: 'eclock-timeline-note', name: '时间轴说明', x: 28, y: 142, width: 1044, height: 44,
      text: '飞行 12 小时 30 分 · 时差 −8 小时 · 09:10 + 12h30m = 21:40（上海）→ 21:40 − 8h = 13:40（伦敦）',
      style: { fontSize: 19, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'eclock-timeline', name: '航程时间轴面板', x: 120, y: 470, width: 1100, height: 210 });

  const formulaPanel = group([
    extCard('eclock-formula-bg', 0, 0, 1100, 156, C.goldSoft, '#E8D39A', 24, shadowLight),
    extLabel('eclock-formula-label', '计算口诀 · THREE STEPS', 24, 12, 480, C.goldDeep, 19),
    extChip('eclock-formula-chip-1', '① 起飞时间 + 飞行时长', 24, 54, 316, 50, C.paper, C.navy, 19),
    extChip('eclock-formula-chip-2', '② 减去时差', 356, 54, 250, 50, C.paper, C.navy, 19),
    extChip('eclock-formula-chip-3', '③ 得到当地时间', 622, 54, 300, 50, C.paper, C.navy, 19),
    t({
      id: 'eclock-formula-note', name: '时差说明', x: 24, y: 110, width: 1044, height: 36,
      text: '为什么要减 8 小时？伦敦在零时区（UTC+0），上海在东八区（UTC+8），伦敦比上海晚 8 小时。',
      style: { fontSize: 17.5, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.4, wrap: false },
    }),
  ], { id: 'eclock-formula', name: '计算口诀面板', x: 120, y: 704, width: 1100, height: 156 });

  const hot = hotspot({
    id: 'eclock-hot', name: '时差小贴士热点', x: 1150, y: 482, width: 48, height: 48, label: '时差小贴士', tip: '上海在东八区（UTC+8），伦敦在零时区（UTC+0），伦敦比上海晚 8 小时；所以用上海时间减去 8 小时，得到伦敦当地时间。',
    color: C.gold, labelColor: C.mint, labelPosition: 'top', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const quizNode = quiz({
    id: 'eclock-quiz', name: '到达时间推算选择题', x: 1300, y: 236, width: 500, height: 510,
    prefix: '推算小测 · TIME CHECK',
    question: '伦敦当地到达时间是几点？',
    options: [
      { id: 'eclock-quiz-a', text: '13:40', correct: true },
      { id: 'eclock-quiz-b', text: '21:40', correct: false },
      { id: 'eclock-quiz-c', text: '17:40', correct: false },
      { id: 'eclock-quiz-d', text: '05:10', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'air_quiz_clock',
    explanation: '09:10 + 12 小时 30 分 = 21:40（上海时间）；伦敦比上海晚 8 小时，21:40 − 8 小时 = 13:40（伦敦时间）。',
    correctText: '答对了！伦敦当地 13:40 到达。', wrongText: '别忘了先加飞行时长，再减去 8 小时时差。',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      optionBg: '#F7EFE2', optionHoverBg: C.coralSoft, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 20, questionSize: 22, radius: 20,
    },
    shadow: shadowLight,
  });
  const quizNote = t({
    id: 'eclock-quiz-note', name: '推算提示', x: 1300, y: 766, width: 500, height: 100,
    text: '小贴士：跨时区计算分两步——先加飞行时间，再换算时差；记口诀「东加西减」，向东飞加时差，向西飞减时差。',
    style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.6, wrap: true },
  });

  const { prevBtn, nextBtn } = extNav('eclock', '上一页：拓展与复盘', 'air-ext-ch07', '下一页：机场礼仪', 'air-ext-etiquette');
  const resetBtn = extResetBtn('eclock', [['air_quiz_clock', '']]);
  const hint = t({
    id: 'eclock-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '依次点三步的「算一算」看结果，再完成右侧选择题；点热点看时差说明。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_quiz_clock', '')]);
  interact(p, 'keyDown', [act.setVar('air_quiz_clock', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, ...stepCards, timeline, formulaPanel, hot, quizNode, quizNote, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  stepCards.forEach((card) => animate(card, 'riseIn', { startMode: 'delay', delay: 140, duration: 480 }));
  animate(timeline, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(formulaPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNote, 'fadeIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(planeIcon, 'float-x', { startMode: 'delay', delay: 900, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '本页是跨学科拓展「航班时刻推算」。题目给出三个条件：上海 09:10 起飞（东八区）、飞行 12 小时 30 分、伦敦比上海晚 8 小时（零时区）。请学生依次点击左侧三步的「算一算」：第一步 09:10 + 12 小时 30 分 = 21:40（上海时间）；第二步 21:40 − 8 小时 = 13:40（伦敦当地时间）；第三步看英文完整句 The flight arrives in London at 13:40 local time.。然后用右侧选择题检验：正确选项是 13:40。提醒学生易错点是直接用 09:10 加 12 小时 30 分就当成到达时间，忘了换算时差；口诀是「东加西减」。最后可让学生把 13:40 用英文读出来：thirteen forty。',
    goal: '能结合飞行时长与时差推算到达时间，并用英文完整表达到达时间。',
    points: [
      '第一步：09:10 + 12 小时 30 分 = 21:40（上海时间）。',
      '第二步：伦敦比上海晚 8 小时，21:40 − 8 小时 = 13:40（伦敦时间）。',
      '易错点：忘记换算时差，直接答 21:40。',
      '英文表达：The flight arrives in London at 13:40 local time.',
      '时区口诀：东加西减（向东飞加时差，向西飞减时差）。',
    ],
    question: '为什么用上海时间减去 8 小时才是伦敦当地时间？',
    answer: '因为上海在东八区（UTC+8），伦敦在零时区（UTC+0），伦敦比上海晚 8 小时，所以上海时间减 8 小时就是伦敦当地时间。',
    operation: '依次点击三步的「算一算」按钮查看结果；点击右侧选择题作答；点时间轴上的热点查看时差说明；点「重新开始」或按 R 重置本页。',
    transition: '算清到达时间后，进入「机场礼仪」页，学一学如何在机场礼貌表达。',
    board: '09:10 + 12h30m = 21:40（上海）→ −8h → 13:40（伦敦）；口诀：东加西减。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 文化拓展 · 机场礼仪与礼貌表达

function buildExtEtiquettePage(): Page {
  const p = page(
    'air-ext-etiquette', '机场礼仪与礼貌',
    { type: 'gradient', color: '#FBF6EC', color2: '#F2E5D2', angle: 150 },
    { type: 'slideRight', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('eetic', '25 / 30', '文化拓展 · AIRPORT ETIQUETTE', '机场礼仪：礼貌表达，让你更从容', '切换 4 个情境标签，看看在排队、安检、求助和道别时怎么说更得体；再把英文礼貌表达与中文配对。');

  const tabsNode = tabs({
    id: 'eetic-tabs', name: '机场礼仪场景标签页', x: 120, y: 236, width: 820, height: 420,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'eetic-tab-1', label: '排队', icon: 'users', title: '排队与等候 · Queue politely', body: 'Please wait in line. · Keep behind the yellow line.\n请排队等候，站在黄线后面；办完手续及时收好证件，不要挡住后面的人。' },
      { id: 'eetic-tab-2', label: '安检', icon: 'shield', title: '配合安检 · Cooperate', body: 'Sure, I will take out my laptop and liquids.\n主动配合并把托盘整理好；回答 Sure. / Of course. 会显得更礼貌。' },
      { id: 'eetic-tab-3', label: '求助', icon: 'help', title: '寻求帮助 · Ask for help', body: 'Excuse me, could you tell me where Gate B12 is?\n用 Excuse me 开头、Could you ...? 提出请求，比直接发问更礼貌。' },
      { id: 'eetic-tab-4', label: '道别', icon: 'thumbsUp', title: '感谢与道别 · Thank & say goodbye', body: 'Thank you for your help. Have a nice day! / Enjoy your flight!\n对方帮你递票或指路后，记得说 Thank you.。' },
    ],
    style: {
      accent: C.coral, cardBg: C.paper, cardBorder: C.line, tabBg: '#F0E5D2',
      activeTabColor: C.navy, tabColor: C.muted, titleColor: C.navy, bodyColor: C.body,
      tabRadius: 12, cardRadius: 20, fontSize: 17, titleSize: 21, tabSize: 16,
    },
    shadow: shadowLight,
  });

  const matchNode = matching({
    id: 'eetic-match', name: '礼貌表达配对练习', x: 980, y: 236, width: 820, height: 420,
    prompt: '把英文礼貌表达与中文含义配对', leftTitle: 'Polite English', rightTitle: '中文含义',
    pairs: [
      { id: 'eetic-p1', left: 'Excuse me, could you help me?', right: '打扰一下，您能帮我吗？' },
      { id: 'eetic-p2', left: 'Please wait behind the yellow line.', right: '请站在黄线后面等候。' },
      { id: 'eetic-p3', left: 'Thank you for your help.', right: '谢谢您的帮助。' },
      { id: 'eetic-p4', left: 'Have a nice day!', right: '祝您愉快！' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'air_match_polite',
    explanation: 'Excuse me 打扰一下；wait in line 排队；Thank you for your help. 谢谢您的帮助；Have a nice day! 祝您愉快。',
    correctText: '机场配对全对！礼貌表达记住了。', wrongText: '有配对不正确，再读一遍英文关键词。',
    style: {
      promptColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      activeColor: C.coralPale, correctColor: C.ok, wrongColor: C.err, accent: C.coral,
      fontSize: 18, radius: 16,
    },
    shadow: shadowLight,
  });

  const flipCard = flip({
    id: 'eetic-flip', name: '说错了怎么补救翻卡', x: 120, y: 676, width: 540, height: 204, radius: 22, titleSize: 22, bodySize: 17, hint: '点击翻面',
    front: { title: '说错了怎么补救？', body: '点一下卡片，学两句化解尴尬的礼貌表达。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: 'Could you say that again, please?', body: '能再说一遍吗？\nCould you speak slowly? 能说慢一点吗？', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const magicPanel = group([
    extCard('eetic-magic-bg', 0, 0, 1120, 204, C.mintSoft, C.borderMint, 24, shadowLight),
    extLabel('eetic-magic-label', '礼貌三件套 · MAGIC WORDS', 24, 12, 480, C.mintDeep, 20),
    extChip('eetic-magic-1', 'Please · 请', 24, 56, 208, 50, C.paper, C.navy, 19),
    extChip('eetic-magic-2', 'Thank you · 谢谢', 246, 56, 244, 50, C.paper, C.navy, 19),
    extChip('eetic-magic-3', 'Excuse me · 打扰一下', 504, 56, 280, 50, C.paper, C.navy, 19),
    extChip('eetic-magic-4', 'Sorry · 对不起', 798, 56, 230, 50, C.paper, C.navy, 19),
    t({
      id: 'eetic-magic-note', name: '礼貌表达补充', x: 24, y: 118, width: 1040, height: 66,
      text: '说英文时放慢语速、看着对方；递东西用双手并说 Here you are.；对方帮忙后说 Thank you for your help.。',
      style: { fontSize: 18.5, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
    }),
  ], { id: 'eetic-magic', name: '礼貌三件套面板', x: 680, y: 676, width: 1120, height: 204 });

  const hot = hotspot({
    id: 'eetic-hot', name: '礼仪小贴士热点', x: 1728, y: 698, width: 48, height: 48, label: '礼仪小贴士', tip: '在机场排队保持距离、不越过黄线；安检时主动配合把物品放进托盘；遇到问题先说 Excuse me，再用 Could you ...? 提出请求。',
    color: C.coral, labelColor: C.mintDeep, labelPosition: 'top', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const { prevBtn, nextBtn } = extNav('eetic', '上一页：航班推算', 'air-ext-clock', '下一页：广播跟读', 'air-ext-shadow');
  const resetBtn = extResetBtn('eetic', [['air_match_polite', '']]);
  const hint = t({
    id: 'eetic-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '切换标签看 4 个礼仪场景，在右侧完成 4 组配对；翻卡学补救表达，点热点看礼仪贴士。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_match_polite', '')]);
  interact(p, 'keyDown', [act.setVar('air_match_polite', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, tabsNode, matchNode, flipCard, magicPanel, hot, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(tabsNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(matchNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(magicPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });

  richNotes(p, {
    minutes: 2,
    script: '本页是文化拓展「机场礼仪与礼貌表达」。先请学生依次切换左侧 4 个标签：排队 Please wait in line. / Keep behind the yellow line.、安检 Sure, I will take out my laptop and liquids.、求助 Excuse me, could you tell me where Gate B12 is?、道别 Thank you for your help. / Enjoy your flight!。每读一个场景，请学生说说「这样说为什么更礼貌」。接着完成右侧配对：Excuse me, could you help me?、Please wait behind the yellow line.、Thank you for your help.、Have a nice day!。最后翻看「说错了怎么补救」翻卡，带读 Could you say that again, please? / Could you speak slowly?，并点热点补充排队、安检与求助的礼仪细节。',
    goal: '了解机场常见场景的礼仪规范，能用 Please / Thank you / Excuse me 等礼貌表达得体交流。',
    points: [
      '排队：Please wait in line. / Keep behind the yellow line.',
      '安检：Sure. / Of course. 主动配合，把物品放托盘。',
      '求助：Excuse me, could you ...? 比直接发问更礼貌。',
      '道别与感谢：Thank you for your help. / Have a nice day! / Enjoy your flight!',
      '没听清时：Could you say that again, please?',
    ],
    question: '你想问路，开口第一句应该怎么说更礼貌？',
    answer: '先说 Excuse me,，再用 Could you tell me where Gate B12 is? 提出请求，比直接说 Where is Gate B12? 更礼貌。',
    operation: '点击 4 个标签切换礼仪场景；在右侧完成 4 组礼貌表达配对；点击翻卡查看补救表达；点击热点查看礼仪小贴士；点「重新开始」或按 R 重置本页。',
    transition: '礼仪学会了，下一站用「影子跟读」把 3 句机场广播读得更地道。',
    board: 'Please · Thank you · Excuse me · Could you ...? · Here you are.',
  });
  return p;
}

// ---------------------------------------------------------------- 26 口语进阶 · 广播跟读打卡

interface ShadowSentenceSpec {
  en: string;
  pause: string;
  zh: string;
  tip: string;
  icon: string;
  accent: string;
}

const SHADOW_SENTENCES: ShadowSentenceSpec[] = [
  {
    en: 'Attention please. Flight EN-2026 to London is now boarding at Gate B12.',
    pause: 'Attention please. / Flight EN-2026 / to London / is now boarding at Gate B12.',
    zh: '请注意：前往伦敦的 EN-2026 航班正在 B12 登机口登机。',
    tip: '重读 EN-2026 与 B12；在斜线处稍作停顿。',
    icon: 'bell', accent: C.coral,
  },
  {
    en: 'This is the final call for Flight EN-2026. Please proceed to Gate B15 immediately.',
    pause: 'This is the final call / for Flight EN-2026. / Please proceed to Gate B15 / immediately.',
    zh: '这是 EN-2026 的最后召集，请立即前往 B15 登机口。',
    tip: '重读 final call 与 immediately；proceed to 连读。',
    icon: 'warning', accent: C.gold,
  },
  {
    en: 'We apologize for the delay. Boarding will begin at 09:10.',
    pause: 'We apologize for the delay. / Boarding will begin / at 09:10.',
    zh: '我们对延误深表歉意，将在 09:10 开始登机。',
    tip: 'apologize 重音在 -pol-；delay 与 begin 读清楚。',
    icon: 'clock', accent: C.mint,
  },
];

function buildExtShadowPage(): Page {
  const p = page(
    'air-ext-shadow', '广播跟读打卡',
    { type: 'gradient', color: '#0C2832', color2: '#1B4750', angle: 150 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('eshadow', '26 / 30', '口语进阶 · SHADOWING PRACTICE', '影子跟读：跟读 3 句机场广播', '先看停顿与重音提示，再逐句跟读并打卡；3 句全部打卡成功，获得「广播达人」徽章。', { dark: true });

  const sentenceCards: GroupNode[] = SHADOW_SENTENCES.map((spec, index) => {
    const n = index + 1;
    const speakBtn = btn({
      id: `eshadow-btn-${n}`, name: `第 ${n} 句跟读打卡按钮`, x: 24, y: 298, width: 372, height: 56,
      label: '跟读打卡', icon: 'mic', iconPosition: 'left', hoverEffect: 'lift',
      style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 22, fontWeight: 700, radius: 28, borderColor: C.coral, borderWidth: 0, paddingX: 20 },
    });
    interact(speakBtn, 'click', [
      act.audio(AUDIO_CHIME),
      act.addVar('air_shadow_done', '1'),
      act.hide(`eshadow-btn-${n}`, 'none'),
      act.show(`eshadow-done-${n}`, 'pop'),
      act.show(`eshadow-seg-${n}`, 'fade'),
      act.branch(
        when('air_shadow_done', 'gte', '3'),
        [act.show('eshadow-badge', 'pop'), act.show('eshadow-confetti', 'none'), act.audio(AUDIO_SUCCESS)],
        [],
      ),
    ]);
    return group([
      extCard(`eshadow-card-bg-${n}`, 0, 0, 420, 400, '#11323F', C.lineDark, 24, shadowNavy),
      t({ id: `eshadow-step-${n}`, name: `第 ${n} 句编号`, x: 24, y: 14, width: 240, height: 28, text: `SENTENCE 0${n}`, style: { fontSize: 18, fontWeight: 700, color: spec.accent, letterSpacing: 2, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      icon({ id: `eshadow-icon-${n}`, name: `第 ${n} 句场景图标`, x: 342, y: 14, width: 54, height: 54, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 16 }),
      t({ id: `eshadow-pause-${n}`, name: `第 ${n} 句停顿标记`, x: 24, y: 52, width: 372, height: 122, text: spec.pause, style: { fontSize: 21, fontWeight: 700, color: C.cream, lineHeight: 1.45, wrap: true } }),
      t({ id: `eshadow-zh-${n}`, name: `第 ${n} 句中文`, x: 24, y: 176, width: 372, height: 56, text: spec.zh, style: { fontSize: 16.5, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.45, wrap: true } }),
      t({ id: `eshadow-tip-${n}`, name: `第 ${n} 句跟读要点`, x: 24, y: 238, width: 372, height: 46, text: `跟读要点：${spec.tip}`, style: { fontSize: 15.5, fontWeight: 600, color: spec.accent, lineHeight: 1.45, wrap: true } }),
      speakBtn,
      t({ id: `eshadow-done-${n}`, name: `第 ${n} 句已完成状态`, x: 24, y: 298, width: 372, height: 56, visible: false, text: '已跟读 · Done', style: { fontSize: 22, fontWeight: 800, color: '#8FF0D0', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false }, background: { type: 'solid', color: '#184A3E' }, padding: 6, radius: 28 }),
    ], { id: `eshadow-card-${n}`, name: `跟读句子卡 ${n}`, x: 120 + index * 440, y: 240, width: 420, height: 400 });
  });

  const stepsPanel = group([
    extCard('eshadow-steps-bg', 0, 0, 340, 400, '#102E39', C.lineDark, 24, shadowNavy),
    extLabel('eshadow-steps-label', '跟读三步 · HOW TO', 24, 14, 292, C.mint, 19),
    extChip('eshadow-steps-1', '① 听：看停顿斜线', 24, 60, 292, 50, '#1D4350', C.cream, 18),
    extChip('eshadow-steps-2', '② 跟：慢半拍跟读', 24, 124, 292, 50, '#1D4350', C.cream, 18),
    extChip('eshadow-steps-3', '③ 说：完整说一遍', 24, 188, 292, 50, '#1D4350', C.cream, 18),
    t({ id: 'eshadow-steps-note', name: '影子跟读说明', x: 24, y: 256, width: 292, height: 120, text: '影子跟读就是「慢半拍」模仿：听清重音与停顿，再跟着说；读不顺就放慢速度多读两遍。', style: { fontSize: 17, fontWeight: 500, color: C.onDarkSoft, lineHeight: 1.55, wrap: true } }),
  ], { id: 'eshadow-steps', name: '跟读三步面板', x: 1460, y: 240, width: 340, height: 400 });

  const segBases: ShapeNode[] = [0, 1, 2].map((index) => shape('roundRect', {
    id: `eshadow-seg-base-${index + 1}`, name: `跟读进度底槽 ${index + 1}`, x: 520 + index * 150, y: 58, width: 128, height: 24, radius: 12,
    fill: { type: 'solid', color: '#234754' },
  }));
  const segFills: ShapeNode[] = [0, 1, 2].map((index) => shape('roundRect', {
    id: `eshadow-seg-${index + 1}`, name: `跟读进度点亮 ${index + 1}`, x: 520 + index * 150, y: 58, width: 128, height: 24, radius: 12,
    fill: { type: 'solid', color: C.mint }, visible: false,
  }));
  const badge = group([
    shape('roundRect', { x: 0, y: 0, width: 600, height: 108, radius: 54, fill: { type: 'solid', color: C.mint }, stroke: { color: C.mintDeep, width: 2 } }),
    icon({ id: 'eshadow-badge-icon', name: '广播达人奖杯', x: 22, y: 26, width: 56, height: 56, icon: 'trophy', color: C.navy, strokeWidth: 2.2 }),
    t({ id: 'eshadow-badge-text', name: '广播达人徽章文案', x: 92, y: 18, width: 490, height: 72, text: '广播达人！3 句广播全部跟读完成', style: { fontSize: 26, fontWeight: 800, color: C.navy, valign: 'middle', lineHeight: 1.3, wrap: false } }),
  ], { id: 'eshadow-badge', name: '广播达人徽章', x: 1040, y: 24, width: 600, height: 108, visible: false });

  const progressPanel = group([
    extCard('eshadow-progress-bg', 0, 0, 1680, 156, '#12323D', C.lineDark, 24, shadowNavy),
    extLabel('eshadow-progress-label', '跟读进度 · SHADOWING PROGRESS', 32, 14, 480, C.mint, 20),
    t({ id: 'eshadow-count', name: '已跟读句数动态文本', x: 32, y: 46, width: 480, height: 62, text: '已跟读 {{air_shadow_done}} / 3', style: { fontSize: 40, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false } }),
    ...segBases,
    ...segFills,
    t({ id: 'eshadow-progress-note', name: '跟读进度说明', x: 520, y: 96, width: 500, height: 36, text: '每读完一句点「跟读打卡」，3 句点亮领取徽章。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.4, wrap: false } }),
    badge,
  ], { id: 'eshadow-progress', name: '跟读进度面板', x: 120, y: 666, width: 1680, height: 156 });

  const hot = hotspot({
    id: 'eshadow-hot', name: '跟读小贴士热点', x: 1724, y: 598, width: 48, height: 48, label: '跟读小贴士', tip: '跟读时先听一遍原句，再慢半拍模仿；注意斜线处的停顿与加粗词的重读，录音回听更容易发现进步。',
    color: C.gold, labelColor: C.gold, labelPosition: 'left', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const confetti = effect({
    id: 'eshadow-confetti', name: '跟读通关彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.coral, C.mint, C.gold, C.cream, '#FF9B82'], count: 52, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const plane = icon({ id: 'eshadow-plane', name: '纸飞机装饰', x: 1734, y: 150, width: 56, height: 56, icon: 'send', color: C.mint, strokeWidth: 2 });

  const { prevBtn, nextBtn } = extNav('eshadow', '上一页：机场礼仪', 'air-ext-etiquette', '下一页：全课复盘', 'air-ext-review', { dark: true });
  const resetBtn = extResetBtn('eshadow', [['air_shadow_done', '0']], { dark: true });
  const hint = t({
    id: 'eshadow-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '按停顿提示逐句跟读，读完点「跟读打卡」；按 R 可重新跟读。',
    style: { fontSize: 19, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('air_shadow_done', '0'), act.hide('eshadow-badge', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_shadow_done', '0'), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, ...sentenceCards, stepsPanel, progressPanel, hot, plane, confetti, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  sentenceCards.forEach((card) => animate(card, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 }));
  animate(stepsPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 500 });
  animate(progressPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是口语进阶「影子跟读」。三张句子卡分别是开始登机、最后召集与延误广播；每张卡上都用斜线标出停顿位置，并给出重读要点。请学生先看停顿读一遍，再慢半拍跟着模仿：① Attention please. / Flight EN-2026 / to London / is now boarding at Gate B12. ② This is the final call / for Flight EN-2026. / Please proceed to Gate B15 / immediately. ③ We apologize for the delay. / Boarding will begin / at 09:10.。每读完一句点击「跟读打卡」，air_shadow_done 变量 +1，进度文本与进度格同步更新；3 句全部打卡后出现「广播达人」徽章、彩带与通关提示音。可以请学生两人一组互读互评，再用「重新开始」或 R 键重来。',
    goal: '通过影子跟读掌握 3 句机场广播的停顿与重音，提升语音语调与口语流利度。',
    points: [
      '斜线 / 表示停顿处；重读航班号 EN-2026、登机口 B12 / B15 等关键信息。',
      'proceed to 连读；apologize 重音在 -pol-，delay 与 begin 读饱满。',
      '每读完一句点「跟读打卡」，air_shadow_done 累加到 3 即通关。',
      '影子跟读要领：先听、慢半拍跟、再自己完整说一遍。',
    ],
    question: '跟读时遇到读不顺的长句，应该怎么办？',
    answer: '放慢速度，按斜线停顿把句子拆成小块，先读顺每一小块，再连起来完整读一遍。',
    operation: '逐张读句子卡上的停顿标记；每读完一句点击「跟读打卡」；3 句完成后领取「广播达人」徽章与彩带；点「重新开始」或按 R 重置本页。',
    transition: '跟读完成后，进入「全课复盘」，走一遍六站通关路线检验掌握度。',
    board: '跟读三句：Now boarding at B12 · Final call to B15 · Delayed · Boarding at 09:10。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 全课复盘 · 机场通关路线

function buildExtReviewPage(): Page {
  const p = page(
    'air-ext-review', '全课复盘路线',
    { type: 'gradient', color: '#FBF6EC', color2: '#EFE4D3', angle: 150 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const header = extHeader('ereview', '27 / 30', '全课复盘 · ROUTE REVIEW', '全课复盘：从出发到到达，六站通关', '点击路线上的站点回到对应页面复习；再完成 1 道复盘题，检验你是否真的掌握了机场英语全流程。');

  const stationSpecs = [
    { label: '① 词汇登机牌', icon: 'tag', pageId: 'air-vocab', bg: C.navy, hover: '#1D4159', text: C.cream },
    { label: '② 值机对话', icon: 'message', pageId: 'air-dialogue', bg: C.coral, hover: C.coralHover, text: '#FFFFFF' },
    { label: '③ 安检情景', icon: 'shield', pageId: 'air-security', bg: C.mintDeep, hover: '#27A88E', text: '#FFFFFF' },
    { label: '④ 登机与广播', icon: 'bell', pageId: 'air-boarding', bg: C.gold, hover: '#FFD36B', text: C.navy },
    { label: '⑤ 到达与转机', icon: 'send', pageId: 'air-arrival', bg: C.navy, hover: '#1D4159', text: C.cream },
    { label: '⑥ 游戏闯关', icon: 'target', pageId: 'air-ext-mole', bg: C.coral, hover: C.coralHover, text: '#FFFFFF' },
  ];
  const stationButtons: ButtonNode[] = stationSpecs.map((spec, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const stationBtn = btn({
      id: `ereview-station-${index + 1}`, name: `复习站点 ${index + 1} · ${spec.label}`, x: 28 + col * 354, y: 88 + row * 158, width: 330, height: 126,
      label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: spec.bg, hoverBackground: spec.hover, textColor: spec.text, fontSize: 23, fontWeight: 700, radius: 20, borderColor: spec.bg, borderWidth: 0, paddingX: 20 },
    });
    interact(stationBtn, 'click', [act.goto(spec.pageId)]);
    return stationBtn;
  });
  const routeMap = group([
    extCard('ereview-map-bg', 0, 0, 760, 620, C.paper, C.line, 28, shadowLight),
    extLabel('ereview-map-label', '通关路线 · YOUR ROUTE', 28, 14, 460, C.coralInk, 20),
    t({ id: 'ereview-map-sub', name: '路线说明', x: 28, y: 48, width: 700, height: 30, text: '点击任意站点可回到对应页面复习，再回来继续复盘。', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ...stationButtons,
    t({ id: 'ereview-map-note', name: '路线站点说明', x: 28, y: 556, width: 704, height: 50, text: '六站对应全课六个环节：出发大厅、值机对话、安检情景、登机广播、到达转机与游戏闯关。', style: { fontSize: 16.5, fontWeight: 500, color: C.body, lineHeight: 1.5, wrap: true } }),
  ], { id: 'ereview-map', name: '全课通关路线图', x: 120, y: 236, width: 760, height: 620 });

  const quizNode = quiz({
    id: 'ereview-quiz', name: '全课复盘选择题', x: 920, y: 236, width: 880, height: 480,
    prefix: '复盘小测 · REVIEW CHECK',
    question: '以下哪一句是在通知「登机口变更」？',
    options: [
      { id: 'ereview-quiz-a', text: 'Gate B12 has changed to Gate B15.', correct: true },
      { id: 'ereview-quiz-b', text: 'Please put your bag on the belt.', correct: false },
      { id: 'ereview-quiz-c', text: 'Here is my passport.', correct: false },
      { id: 'ereview-quiz-d', text: 'Enjoy your flight!', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'air_quiz_review',
    explanation: 'Gate change 表示登机口变更；put your bag on the belt 是安检指令，Here is my passport 是递证件，Enjoy your flight 是道别祝福。',
    correctText: '答对了！Gate B12 has changed to Gate B15. 就是登机口变更。', wrongText: '再读一遍选项：哪一句里出现了 gate change / has changed？',
    style: {
      questionColor: C.navy, textColor: C.ink, cardBg: C.paper, cardBorder: C.line,
      optionBg: '#F7EFE2', optionHoverBg: C.coralSoft, accent: C.coralInk,
      correctColor: C.ok, wrongColor: C.err, fontSize: 19, questionSize: 22, radius: 20,
    },
    shadow: shadowLight,
  });

  const takeawayPanel = group([
    extCard('ereview-takeaway-bg', 0, 0, 880, 144, C.navy, C.navy, 24, shadowNavy),
    extLabel('ereview-takeaway-label', '通关口诀 · TAKEAWAYS', 24, 12, 420, C.mint, 20),
    t({
      id: 'ereview-takeaway-text', name: '通关口诀正文', x: 24, y: 46, width: 830, height: 90,
      text: '① 证件与登机牌随手可取：Here you are.   ② 安检听关键词：take out / belt / take off.\n③ 广播三听：航班号、登机口、时间。',
      style: { fontSize: 19.5, fontWeight: 600, color: C.cream, lineHeight: 1.65, wrap: true },
    }),
  ], { id: 'ereview-takeaway', name: '通关口诀面板', x: 920, y: 736, width: 880, height: 144 });

  const { prevBtn, nextBtn } = extNav('ereview', '上一页：广播跟读', 'air-ext-shadow', '下一页：高频句速查', 'air-ext-phrases');
  const resetBtn = extResetBtn('ereview', [['air_quiz_review', '']]);
  const hint = t({
    id: 'ereview-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '点击 6 个站点回到对应页面复习；完成右侧复盘选择题，读一读通关口诀。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const plane = icon({ id: 'ereview-plane', name: '纸飞机装饰', x: 1734, y: 150, width: 56, height: 56, icon: 'send', color: C.coral, strokeWidth: 2 });

  interact(p, 'pageEnter', [act.setVar('air_quiz_review', '')]);
  interact(p, 'keyDown', [act.setVar('air_quiz_review', ''), act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, routeMap, quizNode, takeawayPanel, plane, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(routeMap, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(takeawayPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是「全课复盘 · 机场通关路线」。左侧六个站点按钮分别对应全课六个环节：词汇登机牌、值机对话、安检情景、登机与广播、到达与转机、游戏闯关；点击任意站点可以跳回对应页面复习，复习完再点浏览器返回或本页按钮回来。请学生先快速过一遍六个站点，说说每一站学到了哪一句英文。接着完成右侧复盘选择题：以下哪一句是在通知「登机口变更」？正确答案 Gate B12 has changed to Gate B15.；其余三项分别是安检指令、递证件和道别祝福。最后齐读底部通关口诀，把全课要点收进脑袋。',
    goal: '回顾全课六个学习环节，能辨别并说出各环节的代表句型，完成复盘检测。',
    points: [
      '词汇：boarding pass / passport / gate / luggage / security check / departure。',
      '值机：Here you are. / I have one suitcase to check in.',
      '安检：take out your laptop / put your bag on the belt / take off your coat。',
      '登机与到达：Now boarding · Gate change · Final call；Are you transferring?',
      'Gate change 类句子用于通知登机口变更。',
    ],
    question: '听到 Gate B12 has changed to Gate B15. 乘客需要做什么？',
    answer: '立即前往新的 B15 登机口，并再次核对机场屏幕上的航班信息。',
    operation: '点击左侧 6 个站点按钮回到对应页面复习；完成右侧复盘选择题；齐读通关口诀；点「重新开始」或按 R 重置本页。',
    transition: '复盘完成后，进入「高频句速查」，把 8 句最常用的机场表达随身带走。',
    board: '六站：词汇 → 值机 → 安检 → 登机 → 到达 → 游戏；Gate change = 登机口变更。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 随身速查 · 机场高频句速查卡

interface PhraseCardSpec {
  en: string;
  zh: string;
  scene: string;
}

const EXT_PHRASE_CARDS: PhraseCardSpec[] = [
  { en: 'Where is Gate B12?', zh: 'B12 登机口在哪里？', scene: '问路 · 登机口' },
  { en: 'Here is my passport.', zh: '这是我的护照。', scene: '递证件 · 值机与安检' },
  { en: 'I have one bag to check in.', zh: '我有一件行李要托运。', scene: '值机柜台' },
  { en: 'Could you help me, please?', zh: '您能帮我一下吗？', scene: '寻求帮助' },
  { en: 'What time is boarding?', zh: '几点开始登机？', scene: '核对登机时间' },
  { en: 'Please take out your laptop.', zh: '请取出笔记本电脑。', scene: '安检指令' },
  { en: 'I am transferring to EN-3088.', zh: '我要转乘 EN-3088。', scene: '转机' },
  { en: 'Enjoy your flight!', zh: '祝您旅途愉快！', scene: '登机与道别' },
];

function buildExtPhrasesPage(): Page {
  const p = page(
    'air-ext-phrases', '机场高频句速查',
    { type: 'gradient', color: '#FBF6EC', color2: '#F1E4CF', angle: 150 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const header = extHeader('ephrase', '28 / 30', '速查卡 · POCKET PHRASEBOOK', '随身速查：8 句机场高频表达', '点击卡片翻面看中文与使用场景；把最常用的 4 句读熟，出行时大声说出来。');

  const phraseCards: FlipCardNode[] = EXT_PHRASE_CARDS.map((spec, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const card = flip({
      id: `ephrase-flip-${index + 1}`, name: `高频句翻卡 ${index + 1} · ${spec.scene}`,
      x: 120 + col * 420, y: 250 + row * 262, width: 400, height: 240, radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面',
      front: { title: spec.en, body: `点击翻面看中文与场景\n场景：${spec.scene}`, background: C.paper, color: C.navy, accent: C.coral },
      back: { title: spec.zh, body: `场景：${spec.scene}\n例：${spec.en}`, background: C.navy, color: C.cream, accent: C.mint },
      shadow: shadowLight,
    });
    animate(card, 'hoverLift');
    return card;
  });
  interact(phraseCards[0], 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(phraseCards[7], 'doubleClick', [act.audio(AUDIO_SUCCESS)]);

  const strip = group([
    extCard('ephrase-strip-bg', 0, 0, 1680, 108, C.navy, C.navy, 24, shadowNavy),
    extLabel('ephrase-strip-label', '使用场景 · CONTEXTS', 24, 10, 420, C.mint, 18),
    extChip('ephrase-ctx-1', '① 问路 Where is ...?', 24, 50, 300, 44, '#1D4350', C.cream, 16.5),
    extChip('ephrase-ctx-2', '② 递证件 Here is ...', 340, 50, 370, 44, '#1D4350', C.cream, 16.5),
    extChip('ephrase-ctx-3', '③ 求助 Could you ...?', 726, 50, 290, 44, '#1D4350', C.cream, 16.5),
    extChip('ephrase-ctx-4', '④ 安检 Take out / Take off', 1032, 50, 330, 44, '#1D4350', C.cream, 16.5),
    extChip('ephrase-ctx-5', '⑤ 转机 I am transferring to ...', 1378, 50, 278, 44, '#1D4350', C.cream, 15.5),
  ], { id: 'ephrase-strip', name: '高频句场景条', x: 120, y: 776, width: 1680, height: 108 });

  const { prevBtn, nextBtn } = extNav('ephrase', '上一页：全课复盘', 'air-ext-review', '下一页：我的口语护照', 'air-ext-passport');
  const hint = t({
    id: 'ephrase-hint', name: '操作提示', x: 470, y: 940, width: 940, height: 36, text: '逐张点击 8 张卡片翻面，读英文再想中文；右下角两张卡片双击可试听提示音。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const plane = icon({ id: 'ephrase-plane', name: '纸飞机装饰', x: 1734, y: 150, width: 56, height: 56, icon: 'send', color: C.coral, strokeWidth: 2 });

  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });

  add(p, header.kicker, header.num, header.title, header.sub, ...phraseCards, strip, plane, prevBtn, nextBtn, hint);

  extEnterHeader(header);
  phraseCards.forEach((card, index) => {
    animate(card, 'riseIn', { startMode: 'delay', delay: index < 4 ? 140 : 260, duration: 480 });
  });
  animate(strip, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是「随身速查：8 句机场高频表达」，也是出行前最值得带走的一页。请学生逐张点击翻卡：正面读英文，翻面看中文与场景——Where is Gate B12?（问路）、Here is my passport.（递证件）、I have one bag to check in.（值机托运）、Could you help me, please?（求助）、What time is boarding?（核对时间）、Please take out your laptop.（安检）、I am transferring to EN-3088.（转机）、Enjoy your flight!（道别）。可以按场景分组带读：问路、证件、值机、安检、转机各挑一句，请学生大声读出来。右下角两张卡片双击还能试听提示音。最后请学生选 4 句最常用的抄在笔记本上，回家练到脱口而出。',
    goal: '能读熟并说出 8 句机场高频表达，知道每句话适用的场景，形成随身可查的口语清单。',
    points: [
      '问路：Where is Gate B12? — 可用 Go straight and turn left. 指路。',
      '证件与值机：Here is my passport. / I have one bag to check in.',
      '求助与时间：Could you help me, please? / What time is boarding?',
      '安检与转机：Please take out your laptop. / I am transferring to EN-3088.',
      '道别：Enjoy your flight! 回应 Thank you!',
    ],
    question: '想在机场请别人帮忙，用哪一句最礼貌？',
    answer: 'Could you help me, please? 或 Excuse me, could you help me?，开头加 Excuse me 更礼貌。',
    operation: '逐张点击 8 张翻卡查看中英文；双击第 1 张或第 8 张卡片试听提示音；点击底部场景条核对使用场景；按 R 可重置本页。',
    transition: '最后停在自己的「机场英语护照」，给今天的表现打一个分，再进入课堂小结。',
    board: 'Where is ...? · Here is ... · Could you ...? · Take out ... · I am transferring to ...',
  });
  return p;
}

// ---------------------------------------------------------------- 29 自评与目标 · 我的机场英语护照

function buildExtPassportPage(): Page {
  const p = page(
    'air-ext-passport', '我的机场英语护照',
    { type: 'gradient', color: '#FFF8EB', color2: '#FCEBD2', angle: 150 },
    { type: 'fade', duration: 260, easing: 'easeOutCubic' },
  );

  const header = extHeader('epass', '29 / 30', '自评与目标 · MY AIRPORT PASSPORT', '我的机场英语护照：给自己打个分', '拖动滑块为今天的表现自评（0–100 分），点击「生成评语」查看反馈；写下下一站目标，再打开下一页的课堂小结。');

  const spark = effect({
    id: 'epass-spark', name: '护照星光粒子', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'sparkles', colors: [C.gold, C.coral, C.mint, C.cream], count: 26, speed: 0.8, size: 0.9, loop: false, autoPlay: true,
  });

  const passportCard = group([
    extCard('epass-card-bg', 0, 0, 700, 620, C.navy, C.navy, 28, shadowNavy),
    extLabel('epass-card-label', 'AIRPORT ENGLISH PASSPORT', 32, 20, 460, C.gold, 22),
    icon({ id: 'epass-card-icon', name: '护照纸飞机图标', x: 606, y: 18, width: 58, height: 58, icon: 'send', color: C.gold, strokeWidth: 2.1, background: { type: 'solid', color: '#1D4350' }, radius: 18 }),
    t({ id: 'epass-card-title', name: '护照中文标题', x: 32, y: 64, width: 520, height: 56, text: '机场英语护照', style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 800, color: C.cream, valign: 'middle', lineHeight: 1.2, wrap: false } }),
    t({ id: 'epass-card-sub', name: '护照英文副标', x: 32, y: 124, width: 520, height: 30, text: 'PASSPORT · EN-2026 · 24 DEC 2026', style: { fontSize: 18, fontWeight: 600, color: C.onDarkMuted, letterSpacing: 2, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    shape('ellipse', { id: 'epass-stamp-ring-1', name: '登机牌章外圈', x: 32, y: 176, width: 132, height: 132, fill: { type: 'none' }, stroke: { color: C.coral, width: 3 } }),
    t({ id: 'epass-stamp-text-1', name: '登机牌章文字', x: 32, y: 216, width: 132, height: 52, text: '登机牌', style: { fontSize: 22, fontWeight: 800, color: C.coral, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    shape('ellipse', { id: 'epass-stamp-ring-2', name: '安检章外圈', x: 186, y: 176, width: 132, height: 132, fill: { type: 'none' }, stroke: { color: C.mint, width: 3 } }),
    t({ id: 'epass-stamp-text-2', name: '安检章文字', x: 186, y: 216, width: 132, height: 52, text: '安检', style: { fontSize: 22, fontWeight: 800, color: C.mint, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    shape('ellipse', { id: 'epass-stamp-ring-3', name: '登机章外圈', x: 340, y: 176, width: 132, height: 132, fill: { type: 'none' }, stroke: { color: C.gold, width: 3 } }),
    t({ id: 'epass-stamp-text-3', name: '登机章文字', x: 340, y: 216, width: 132, height: 52, text: '登机', style: { fontSize: 22, fontWeight: 800, color: C.gold, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    t({ id: 'epass-card-row', name: '护照旅客信息', x: 32, y: 334, width: 636, height: 34, text: '旅客 YOU · 航班 EN-2026 · 目的地 LONDON', style: { fontSize: 19, fontWeight: 600, color: C.onDarkSoft, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    shape('rect', { id: 'epass-card-line', name: '护照信息分隔线', x: 32, y: 380, width: 636, height: 2, fill: { type: 'solid', color: C.lineDark } }),
    slider({
      id: 'epass-slider', name: '今日表现自评滑块', x: 36, y: 398, width: 628, height: 120,
      label: '我的表现自评', min: 0, max: 100, step: 5, value: 70, unit: '分', decimals: 0,
      showValue: true, variableName: 'air_self_score', syncFromVariable: true,
      trackColor: '#234754', fillColor: C.mint, thumbColor: C.gold, textColor: C.cream, fontSize: 20,
    }),
    t({
      id: 'epass-score-text', name: '自评得分动态文本', x: 36, y: 524, width: 628, height: 52,
      text: "自评得分：{{air_self_score}} 分 · {{air_self_score >= 80 ? '优秀' : (air_self_score >= 60 ? '良好' : '继续加油')}}",
      style: { fontSize: 27, fontWeight: 800, color: C.gold, valign: 'middle', lineHeight: 1.3, wrap: false },
    }),
    t({ id: 'epass-card-note', name: '自评说明', x: 36, y: 578, width: 628, height: 30, text: '每完成一关就来这里刷新一次自评，看看自己的进步。', style: { fontSize: 17, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } }),
  ], { id: 'epass-card', name: '机场英语护照卡', x: 120, y: 236, width: 700, height: 620 });

  const checkBtn = btn({
    id: 'epass-check', name: '生成评语按钮', x: 24, y: 54, width: 210, height: 52,
    label: '生成评语', icon: 'sparkles', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.coral, hoverBackground: C.coralHover, textColor: '#FFFFFF', fontSize: 21, fontWeight: 700, radius: 26, borderColor: C.coral, borderWidth: 0, paddingX: 16 },
  });
  const reviewBtn = btn({
    id: 'epass-review-btn', name: '回看复盘页按钮', x: 24, y: 118, width: 210, height: 46,
    label: '回看复盘页', icon: 'undo', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.navy, hoverBackground: '#1D4159', textColor: C.cream, fontSize: 18, fontWeight: 600, radius: 23, borderColor: C.navy, borderWidth: 0, paddingX: 14 },
  });
  interact(reviewBtn, 'click', [act.goto('air-ext-review')]);
  const feedbackPanel = group([
    extCard('epass-fb-bg', 0, 0, 940, 250),
    extLabel('epass-fb-label', '生成评语 · FEEDBACK', 24, 14, 400, C.coralInk, 20),
    checkBtn,
    reviewBtn,
    t({ id: 'epass-fb-default', name: '评语默认提示', x: 254, y: 54, width: 660, height: 56, text: '拖动滑块选好分数，点「生成评语」看看你的评价。', style: { fontSize: 19, fontWeight: 500, color: C.body, valign: 'middle', lineHeight: 1.45, wrap: true } }),
    t({ id: 'epass-fb-high', name: '优秀评语', x: 254, y: 54, width: 660, height: 56, visible: false, text: '出色！你已经能从容应对机场主要情景，试试挑战 3 句英文行程播报。', style: { fontSize: 18, fontWeight: 700, color: C.mintDeep, valign: 'middle', lineHeight: 1.45, wrap: true }, background: { type: 'solid', color: C.mintSoft }, padding: 8, radius: 14 }),
    t({ id: 'epass-fb-mid', name: '良好评语', x: 254, y: 54, width: 660, height: 56, visible: false, text: '不错！再练一遍安检与广播关键词，你会更自信。', style: { fontSize: 18, fontWeight: 700, color: C.goldDeep, valign: 'middle', lineHeight: 1.45, wrap: true }, background: { type: 'solid', color: C.goldSoft }, padding: 8, radius: 14 }),
    t({ id: 'epass-fb-low', name: '继续加油评语', x: 254, y: 54, width: 660, height: 56, visible: false, text: '别灰心！回到第 2 页词汇和第 5 页安检，跟着提示再练一轮。', style: { fontSize: 18, fontWeight: 700, color: C.coralInk, valign: 'middle', lineHeight: 1.45, wrap: true }, background: { type: 'solid', color: C.coralPale }, padding: 8, radius: 14 }),
    t({ id: 'epass-fb-rule', name: '评语规则说明', x: 24, y: 180, width: 892, height: 44, text: '评语规则：≥80 分优秀，60–79 分良好，<60 分继续加油；可随时拖动滑块重新生成。', style: { fontSize: 17.5, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false } }),
  ], { id: 'epass-feedback', name: '评语反馈面板', x: 860, y: 236, width: 940, height: 250 });

  const flipCard = flip({
    id: 'epass-flip', name: '下一站目标翻卡', x: 860, y: 506, width: 450, height: 290, radius: 22, titleSize: 22, bodySize: 18, hint: '点击翻面',
    front: { title: '下一站目标 · MY NEXT STEP', body: '点一下卡片，写下你的下一步学习目标。', background: C.navy, color: C.cream, accent: C.mint },
    back: { title: '我的下一站目标', body: '① 每天跟读 1 条机场广播\n② 背熟 8 句高频表达\n③ 和同伴练一次值机对话', background: C.paper, color: C.navy, accent: C.coral },
    shadow: shadowLight,
  });
  animate(flipCard, 'hoverLift');

  const checklist = ['□ 护照 + 登机牌', '□ 登机口与登机时间', '□ 液体每瓶 ≤100ml', '□ 提前 30 分钟到登机口'];
  const listPanel = group([
    extCard('epass-list-bg', 0, 0, 470, 290, C.mintSoft, C.borderMint, 24, shadowLight),
    extLabel('epass-list-label', '出发前检查清单', 24, 14, 380, C.mintDeep, 20),
    ...checklist.map((text, index) => t({
      id: `epass-list-item-${index + 1}`, name: `检查清单项 ${index + 1}`, x: 24, y: 54 + index * 48, width: 420, height: 40, text,
      style: { fontSize: 21, fontWeight: 700, color: C.navy, valign: 'middle', lineHeight: 1.3, wrap: false },
    })),
  ], { id: 'epass-list', name: '出发前检查清单面板', x: 1330, y: 506, width: 470, height: 290 });

  const hot = hotspot({
    id: 'epass-hot', name: '打包提醒热点', x: 1734, y: 742, width: 44, height: 44, label: '打包提醒', tip: '出发前打包清单：护照、登机牌、充电宝（随身）、液体 ≤100ml 透明袋；托运行李不超过 23 kg，随身行李放好证件。',
    color: C.coral, labelColor: C.mintDeep, labelPosition: 'left', pulse: true, tipWidth: 340,
  });
  const hotClip = animate(hot, 'pulse', { trigger: 'manual' });
  interact(hot, 'click', [act.play(hot.id)]);
  interact(hot, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  void hotClip;

  const confetti = effect({
    id: 'epass-confetti', name: '优秀评语彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.gold, C.coral, C.mint, C.cream, '#FF9B82'], count: 52, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });
  const plane = icon({ id: 'epass-plane', name: '纸飞机装饰', x: 1734, y: 150, width: 56, height: 56, icon: 'send', color: C.gold, strokeWidth: 2 });

  const { prevBtn, nextBtn } = extNav('epass', '上一页：高频句速查', 'air-ext-phrases', '下一页：课堂小结', 'air-summary');
  const resetBtn = extResetBtn('epass', [['air_self_score', '70']]);
  const hint = t({
    id: 'epass-hint', name: '操作提示', x: 690, y: 940, width: 720, height: 36, text: '拖动滑块自评，点「生成评语」查看反馈；翻卡写下下一站目标，再进入课堂小结。',
    style: { fontSize: 19, fontWeight: 400, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  interact(checkBtn, 'click', [
    act.hide('epass-fb-default', 'fade'),
    act.hide('epass-fb-high', 'fade'),
    act.hide('epass-fb-mid', 'fade'),
    act.hide('epass-fb-low', 'fade'),
    act.wait(150),
    act.branch(
      when('air_self_score', 'gte', '80'),
      [act.show('epass-fb-high', 'pop'), act.show('epass-confetti', 'none'), act.audio(AUDIO_SUCCESS)],
      [act.branch(
        when('air_self_score', 'gte', '60'),
        [act.show('epass-fb-mid', 'pop'), act.audio(AUDIO_CHIME)],
        [act.show('epass-fb-low', 'pop'), act.audio(AUDIO_CHIME)],
      )],
    ),
  ]);
  interact(checkBtn, 'doubleClick', [act.audio(AUDIO_CHIME)]);
  interact(p, 'pageEnter', [act.setVar('air_self_score', '70'), act.hide('epass-fb-high', 'none'), act.hide('epass-fb-mid', 'none'), act.hide('epass-fb-low', 'none'), act.show('epass-fb-default', 'none')]);
  interact(p, 'keyDown', [act.setVar('air_self_score', '70'), act.resetPage()], { key: 'r' });

  add(p, spark, header.kicker, header.num, header.title, header.sub, passportCard, feedbackPanel, flipCard, listPanel, hot, plane, confetti, prevBtn, resetBtn, nextBtn, hint);

  extEnterHeader(header);
  animate(passportCard, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(feedbackPanel, 'riseIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(flipCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(listPanel, 'riseIn', { startMode: 'delay', delay: 300, duration: 500 });
  animate(hot, 'zoomIn', { startMode: 'delay', delay: 300, duration: 360 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(nextBtn, 'riseIn', { startMode: 'delay', delay: 540, duration: 440 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 540, duration: 360 });
  animate(plane, 'float', { startMode: 'delay', delay: 900, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '本页是「我的机场英语护照」自评与目标页。请学生拖动左侧护照卡上的滑块，给自己今天的表现打一个 0–100 分的分数（每档 5 分），大数字与「自评得分：x 分 · 优秀 / 良好 / 继续加油」会实时变化。点击「生成评语」查看反馈：≥80 分显示优秀评语并播放彩带与通关提示音，60–79 分显示良好评语，低于 60 分给出回看第 2 页词汇与第 5 页安检的建议。随后翻看「下一站目标」翻卡，写下三条自己的下一步目标；再对照右侧出发前检查清单核对护照、登机牌、液体与到达时间。需要复习时点「回看复盘页」，最后点击「下一页：课堂小结」结束本课。',
    goal: '能对自己的学习表现进行自评，明确下一站学习目标，并掌握出发前的检查清单。',
    points: [
      '自评 0–100 分：≥80 优秀，60–79 良好，<60 继续加油。',
      'air_self_score 变量随滑块变化，动态文本实时显示分数与档位。',
      '下一站目标：每天跟读 1 条广播、背熟 8 句高频表达、和同伴练一次值机对话。',
      '出发前检查：护照与登机牌、登机口与时间、液体 ≤100ml、提前 30 分钟到登机口。',
    ],
    question: '你给自己的表现打几分？下一站最想提升哪一项？',
    answer: '答案开放：例如 80 分，下一站想提升「广播听辨」——每天跟读 1 条机场广播并记录生词。',
    operation: '拖动护照卡上的滑块自评；点「生成评语」查看三档反馈；翻卡写下下一站目标；点热点查看打包提醒；点「回看复盘页」复习；点「下一页：课堂小结」结束。',
    transition: '点击「下一页：课堂小结」，用三句核心句型收束全课，并布置课后分层口语作业。',
    board: '自评 ≥80 优秀 · 60–79 良好 · <60 继续加油；出发前检查四件事。',
  });
  return p;
}

/** 创建「At the Airport：机场出行英语情景课」内置模板项目（30 页，1920×1080） */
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
    buildExtChapter05(),
    buildExtMolePage(),
    buildExtSortPage(),
    buildExtWeightPage(),
    buildExtUnlockPage(),
    buildExtMemoryPage(),
    buildExtChapter06(),
    buildExtCheckinPage(),
    buildExtSecurityPage(),
    buildExtRadioPage(),
    buildExtArrivalPage(),
    buildExtCafePage(),
    buildExtChapter07(),
    buildExtClockPage(),
    buildExtEtiquettePage(),
    buildExtShadowPage(),
    buildExtReviewPage(),
    buildExtPhrasesPage(),
    buildExtPassportPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: 'At the Airport：机场出行英语情景课',
    description: '机场出行英语情景互动课件：登机牌视觉贯穿 30 页：词汇翻卡与配对、三幕值机对话热点、登机牌信息表、安检情景（对话补全 / 流程排序 / 情景热点 / 词汇翻卡 / 听力小测）、登机与广播（句式标签页 / 匹配 / 自评滑块与动态文本 / 掌握度柱状图）、行程时间线与口语打卡、角色扮演挑战、随堂检测、到达与转机（情景对话 / 对话排序 / 登机牌补全 / 转机小测 / 课堂流程 / 分层口语作业），以及新增的闯关游戏厅（打地鼠算术 / 值机流程排序 / 行李称重滑块 / 登机四步连点 / 单词翻牌记忆）、情境任务站（值机补全 / 安检配对 / 广播听辨 / 入境问答 / 机场咖啡店）与拓展复盘（航班时刻推算 / 机场礼仪 / 广播跟读 / 全课复盘 / 高频句速查 / 自评护照），内嵌原创插画与提示音，适合中学英语情景课投影互动。',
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
      ['air_mole_hits', '0'],
      ['air_sort_flow', '0'],
      ['air_weight', '20'],
      ['air_board_step', '0'],
      ['air_match_memory', ''],
      ['air_fill_checkin', ''],
      ['air_match_sec', ''],
      ['air_quiz_sec', ''],
      ['air_quiz_board', ''],
      ['air_fill_arrival', ''],
      ['air_sort_arrival', '0'],
      ['air_cafe_pick', '还未点单'],
      ['air_quiz_cafe', ''],
      ['air_quiz_clock', ''],
      ['air_match_polite', ''],
      ['air_shadow_done', '0'],
      ['air_quiz_review', ''],
      ['air_self_score', '70'],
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
      'air-vocab': { index: '01', total: '07', title: '出发大厅', subtitle: '认读登机牌与核心词汇' },
      'air-security': { index: '02', total: '07', title: '安检通道', subtitle: '听、填、排三任务通关' },
      'air-roleplay': { index: '03', total: '07', title: '角色扮演', subtitle: '综合运用机场情景对话' },
      'air-arrival': { index: '04', total: '07', title: '到达与转机', subtitle: '到达对话与随堂检测' },
      'air-ext-ch05': { index: '05', total: '07', title: '闯关游戏厅', subtitle: '四关小游戏：算术、排序、称重、连点' },
      'air-ext-ch06': { index: '06', total: '07', title: '情境任务站', subtitle: '值机、安检、登机、入境与咖啡店' },
      'air-ext-ch07': { index: '07', total: '07', title: '拓展与复盘', subtitle: '跨学科推算、礼仪、跟读与复盘自评' },
    },
    transitions: {
      'air-dialogue': 'flip',
      'air-info': 'slideLeft',
      'air-boarding': 'push',
      'air-timeline': 'slideUp',
      'air-quiz': 'wipe',
      'air-ext-mole': 'zoom',
      'air-ext-sort': 'slideRight',
      'air-ext-weight': 'slideUp',
      'air-ext-unlock': 'flip',
      'air-ext-memory': 'circle',
      'air-ext-checkin': 'slideLeft',
      'air-ext-security': 'push',
      'air-ext-radio': 'blinds',
      'air-ext-arrival': 'slideDown',
      'air-ext-cafe': 'cube',
      'air-ext-clock': 'wipe',
      'air-ext-etiquette': 'slideRight',
      'air-ext-shadow': 'slideUp',
      'air-ext-review': 'slideLeft',
      'air-ext-phrases': 'circle',
      'air-ext-passport': 'fade',
    },
    goalCard: {
      title: '目标：集齐 6 枚通关章 · 玩转四关挑战',
      points: ['配对机场核心词汇', '完成安检三任务与随堂检测', '玩转四关挑战并完成复盘自评'],
      minutes: 83,
      rewardPreview: '金色登机牌',
    },
    hook: { text: '航班 EN-2026 即将起飞，登机牌看懂了吗？', x: 1000, y: 932, width: 680, height: 60 },
  });
  return project;
}
