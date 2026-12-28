/**
 * 内置模板：山居秋暝：在王维的诗里看见一幅画
 * 教学课件 · 古诗词赏析（11 页，1920×1080，约 44 分钟）。
 *
 * 视觉定位：米白宣纸底 + 墨色文字 + 朱砂印章 + 淡墨青远山，
 * 以留白、窄栏诗句、水墨意象场景与印章构成东方诗画气质；
 * 正文以楷体、宋体衬线字体优先，避免现代高饱和色块。
 * 内嵌 2 张原创 SVG（山居秋暝意境图、王维诗意图与意象卡片）与古风提示音。
 *
 * 页面结构（共 11 页）：
 * 01 封面：宣纸远山、朱砂印章与「进入诗境」
 * 02 作者与背景：王维「诗佛」身份卡、三张写作背景翻转卡、生字词热点
 * 03 朗读与节奏：四联逐句显现、四联朗读提示切换、60 秒朗读计时器
 * 04 诵读与情感曲线：朗读四步步骤条、语速与情感强度滑块、30 秒计时、进度条、朗读小测与分支建议
 * 05 意象寻踪：形状拼出的水墨场景、六个意象热点、四联赏析标签页
 * 06 意象与画面：诗中有画：意境 SVG、五个意象热点、连线配对、画中诗翻转卡
 * 07 手法赏析：意象感官分布横向条形图（教学示意）、三张手法翻转卡
 * 08 主旨探究：四联偏好投票、四张点评卡即时切换、等待与条件分支演示
 * 09 随堂检测：单项选择题、60 秒计时器、颔联默写填空题
 * 10 诗与远方：诗人对比表格、诗句画面排序、迁移默写、延伸阅读与分层作业
 * 11 课堂小结：四条要点卡、金句逐字显现、学习星点赞、彩带庆祝与回看导航
 */

import type { Action, Asset, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, btn, chart, effect, fillBlank, flip, group, hotspot, icon, img, interact,
  makeProject, matching, page, progress, quiz, richNotes, shape, slider, sortable, stepper, t, table,
  tabs, timer, vars, when,
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

// ---------------------------------------------------------------- 配色与字体
const C = {
  paper: '#F5EFE3',
  paperWarm: '#EFE5D3',
  paperLight: '#FBF7EF',
  paperDeep: '#E7DBC5',
  ink: '#2B2620',
  inkDeep: '#1C1A17',
  inkSoft: '#544B40',
  inkMuted: '#857968',
  cinnabar: '#B33A2B',
  cinnabarDeep: '#8E2A1F',
  cinnabarSoft: '#F0D9D3',
  teal: '#6E8F8A',
  tealDeep: '#4B6F6A',
  tealSoft: '#A9C0BB',
  tealPale: '#DCE7E3',
  gold: '#C7A05A',
  goldSoft: '#F2E6CE',
  border: '#D8CCB8',
  mist: '#DCD3C3',
} as const;

const KAI = '"KaiTi", "STKaiti", "Kaiti SC", "Songti SC", serif';
const SONG = '"Songti SC", "SimSun", "Source Han Serif SC", "STSong", serif';

const cardShadow = { enabled: true, color: '#4A3F2E', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.1 };

// ---------------------------------------------------------------- 原创 SVG 图示
/** 山居秋暝意境图：空山新雨、明月松间、清泉石上、竹喧山居（原创矢量插画） */
const POEM_LANDSCAPE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 520" width="880" height="520">
  <defs>
    <linearGradient id="poemSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FBF7EF"/>
      <stop offset="1" stop-color="#EFE4D0"/>
    </linearGradient>
    <linearGradient id="poemWater" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#DCE7E3"/>
      <stop offset="1" stop-color="#A9C0BB"/>
    </linearGradient>
  </defs>
  <rect width="880" height="520" fill="url(#poemSky)"/>
  <rect x="14" y="14" width="852" height="492" rx="18" fill="none" stroke="#D8CCB8" stroke-width="2"/>
  <circle cx="704" cy="112" r="86" fill="#DCE7E3" opacity="0.5"/>
  <circle cx="704" cy="112" r="52" fill="#FBF7EF" stroke="#D8C9A9" stroke-width="2.5"/>
  <text x="704" y="198" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#4B6F6A">明月松间照</text>
  <polygon points="40,330 230,148 420,330" fill="#DDD4C4" opacity="0.86"/>
  <polygon points="280,330 520,112 760,330" fill="#D4CAB8" opacity="0.82"/>
  <polygon points="590,340 760,182 880,340" fill="#CFC6B3" opacity="0.78"/>
  <polygon points="70,392 250,232 430,392" fill="#A9C0BB" opacity="0.58"/>
  <polygon points="350,392 560,214 770,392" fill="#6E8F8A" opacity="0.5"/>
  <polygon points="620,392 780,250 900,392" fill="#4B6F6A" opacity="0.4"/>
  <ellipse cx="280" cy="368" rx="240" ry="34" fill="#F7F1E5" opacity="0.78"/>
  <ellipse cx="650" cy="392" rx="230" ry="30" fill="#F7F1E5" opacity="0.7"/>
  <text x="300" y="182" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#6B5E4D">空山新雨</text>
  <rect x="690" y="402" width="64" height="44" rx="4" fill="#EFE5D3" stroke="#A99B84" stroke-width="2"/>
  <polygon points="680,404 722,372 764,404" fill="#8E7B5E" opacity="0.9"/>
  <rect x="712" y="420" width="18" height="26" fill="#7A5F43"/>
  <text x="722" y="470" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="20" fill="#857968">山居</text>
  <rect x="170" y="430" width="10" height="58" fill="#6B5A44"/>
  <polygon points="175,322 102,442 248,442" fill="#4B6F6A" opacity="0.88"/>
  <polygon points="175,372 94,472 256,472" fill="#3F615C" opacity="0.86"/>
  <rect x="296" y="438" width="9" height="52" fill="#6B5A44"/>
  <polygon points="300,346 234,446 366,446" fill="#5F827D" opacity="0.88"/>
  <polygon points="300,392 228,474 372,474" fill="#4B6F6A" opacity="0.84"/>
  <text x="236" y="316" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#4B6F6A">松林</text>
  <path d="M320 468 C420 446 480 502 570 478 C640 460 702 484 780 466 L780 506 L320 506 Z" fill="url(#poemWater)" opacity="0.9"/>
  <ellipse cx="420" cy="492" rx="42" ry="6" fill="#FBF7EF" opacity="0.92"/>
  <ellipse cx="540" cy="494" rx="52" ry="6" fill="#FBF7EF" opacity="0.9"/>
  <ellipse cx="660" cy="486" rx="38" ry="5" fill="#FBF7EF" opacity="0.86"/>
  <ellipse cx="500" cy="488" rx="26" ry="13" fill="#C9BEA9" stroke="#A99B84" stroke-width="1.5"/>
  <ellipse cx="610" cy="500" rx="32" ry="14" fill="#D4CAB8" stroke="#A99B84" stroke-width="1.5"/>
  <text x="520" y="444" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#4B6F6A">清泉石上流</text>
  <rect x="796" y="332" width="6" height="168" rx="3" fill="#5E7B5F"/>
  <rect x="818" y="356" width="6" height="150" rx="3" fill="#4F6C52"/>
  <rect x="840" y="340" width="6" height="160" rx="3" fill="#5E7B5F"/>
  <ellipse cx="782" cy="360" rx="24" ry="8" transform="rotate(-28 782 360)" fill="#6E9A72"/>
  <ellipse cx="826" cy="388" rx="24" ry="8" transform="rotate(24 826 388)" fill="#7FA884"/>
  <ellipse cx="808" cy="428" rx="24" ry="8" transform="rotate(-22 808 428)" fill="#6E9A72"/>
  <ellipse cx="846" cy="452" rx="22" ry="7" transform="rotate(26 846 452)" fill="#7FA884"/>
  <text x="818" y="316" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#4B6F6A">竹喧</text>
  <text x="66" y="56" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="24" fill="#857968">山居秋暝 · 王维</text>
  <text x="66" y="104" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="40" font-weight="700" fill="#2B2620">空山新雨后</text>
  <text x="66" y="142" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="24" fill="#544B40">天气晚来秋</text>
  <rect x="800" y="38" width="54" height="54" rx="8" fill="#B33A2B"/>
  <text x="827" y="75" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="34" font-weight="700" fill="#FBF7EF">诗</text>
</svg>
`.trim();

/** 王维诗意图与意象卡片：左侧诗卷 + 右侧四幅意象小窗（原创矢量插画） */
const POEM_CARD_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 520" width="880" height="520">
  <defs>
    <linearGradient id="cardPaper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF7EF"/>
      <stop offset="1" stop-color="#EFE4D0"/>
    </linearGradient>
  </defs>
  <rect width="880" height="520" fill="url(#cardPaper)"/>
  <rect x="14" y="14" width="852" height="492" rx="18" fill="none" stroke="#D8CCB8" stroke-width="2"/>
  <rect x="30" y="38" width="320" height="14" rx="7" fill="#A99B84"/>
  <rect x="30" y="468" width="320" height="14" rx="7" fill="#A99B84"/>
  <rect x="40" y="44" width="300" height="432" rx="12" fill="#FBF7EF" stroke="#D8CCB8" stroke-width="2"/>
  <text x="190" y="120" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="44" font-weight="700" fill="#1C1A17">山居秋暝</text>
  <text x="190" y="168" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="24" fill="#857968">唐 · 王维</text>
  <text x="190" y="232" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">空山新雨后，天气晚来秋。</text>
  <text x="190" y="270" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">明月松间照，清泉石上流。</text>
  <text x="190" y="308" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">竹喧归浣女，莲动下渔舟。</text>
  <text x="190" y="346" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">随意春芳歇，王孙自可留。</text>
  <text x="168" y="430" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="24" fill="#4B6F6A">诗中有画</text>
  <rect x="252" y="394" width="52" height="52" rx="8" fill="#B33A2B"/>
  <text x="278" y="432" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="32" font-weight="700" fill="#FBF7EF">诗</text>
  <rect x="370" y="52" width="220" height="190" rx="14" fill="#F5EFE3" stroke="#D8CCB8" stroke-width="2"/>
  <circle cx="480" cy="108" r="32" fill="#FBF7EF" stroke="#D8C9A9" stroke-width="2"/>
  <polygon points="430,208 470,122 510,208" fill="#6E8F8A"/>
  <polygon points="474,208 522,142 570,208" fill="#4B6F6A"/>
  <text x="480" y="230" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">明月松间</text>
  <rect x="606" y="52" width="220" height="190" rx="14" fill="#F5EFE3" stroke="#D8CCB8" stroke-width="2"/>
  <polygon points="626,204 690,102 760,204" fill="#D4CAB8"/>
  <polygon points="700,204 760,124 826,204" fill="#A9C0BB"/>
  <path d="M648 72 L640 96 M676 66 L668 90 M704 74 L696 98 M732 68 L724 92 M760 74 L752 98 M788 70 L780 94" stroke="#6E8F8A" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
  <text x="716" y="230" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">空山新雨</text>
  <rect x="370" y="264" width="220" height="190" rx="14" fill="#F5EFE3" stroke="#D8CCB8" stroke-width="2"/>
  <path d="M390 356 C440 346 470 382 520 364 C552 354 572 372 590 362 L590 408 C540 418 500 398 460 410 C430 418 405 404 390 410 Z" fill="#A9C0BB" opacity="0.85"/>
  <ellipse cx="440" cy="376" rx="26" ry="4" fill="#FBF7EF" opacity="0.9"/>
  <ellipse cx="530" cy="380" rx="30" ry="4" fill="#FBF7EF" opacity="0.9"/>
  <ellipse cx="482" cy="392" rx="20" ry="10" fill="#C9BEA9" stroke="#A99B84" stroke-width="1.5"/>
  <text x="480" y="440" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">清泉石上流</text>
  <rect x="606" y="264" width="220" height="190" rx="14" fill="#F5EFE3" stroke="#D8CCB8" stroke-width="2"/>
  <rect x="632" y="294" width="6" height="126" rx="3" fill="#5E7B5F"/>
  <rect x="660" y="316" width="6" height="110" rx="3" fill="#4F6C52"/>
  <rect x="688" y="300" width="6" height="124" rx="3" fill="#5E7B5F"/>
  <ellipse cx="622" cy="322" rx="20" ry="7" transform="rotate(-28 622 322)" fill="#6E9A72"/>
  <ellipse cx="670" cy="352" rx="20" ry="7" transform="rotate(24 670 352)" fill="#7FA884"/>
  <ellipse cx="650" cy="388" rx="20" ry="7" transform="rotate(-22 650 388)" fill="#6E9A72"/>
  <ellipse cx="760" cy="408" rx="42" ry="15" fill="#6E8F8A" opacity="0.85"/>
  <ellipse cx="760" cy="398" rx="8" ry="12" fill="#D98C8C"/>
  <text x="716" y="440" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#2B2620">竹喧莲动</text>
  <text x="724" y="486" text-anchor="middle" font-family="KaiTi, STKaiti, Songti SC, serif" font-size="22" fill="#B33A2B">诗中有画 · 画中有诗</text>
</svg>
`.trim();

/** 生成内嵌 SVG 与 WAV 素材（所有素材在模板内均被引用） */
function buildPoemAssets(): Asset[] {
  return [
    svgAsset({ id: 'asset-poem-landscape', name: '山居秋暝意境图.svg', svg: POEM_LANDSCAPE_SVG, width: 880, height: 520 }),
    svgAsset({ id: 'asset-poem-card', name: '王维诗意图与意象卡片.svg', svg: POEM_CARD_SVG, width: 880, height: 520 }),
    chimeAsset({ id: 'asset-poem-gong', name: '古风锣声提示音.wav', variant: 'gong' }),
    chimeAsset({ id: 'asset-poem-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'asset-poem-success', name: '答对提示音.wav', variant: 'success' }),
  ];
}

// ---------------------------------------------------------------- 通用辅助
/** 页眉引导语（左上角） */
function pageKicker(text: string): TextNode {
  return t({
    name: '页眉引导语', x: 120, y: 78, width: 1100, height: 32, text, padding: 0,
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 600, color: C.cinnabar, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 页面主标题 */
function pageTitle(text: string, dark = false): TextNode {
  return t({
    name: '页面主标题', x: 120, y: 114, width: 1420, height: 72, text, padding: 0,
    style: { fontFamily: KAI, fontSize: 54, fontWeight: 700, color: dark ? C.paper : C.inkDeep, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.25 },
  });
}

/** 右上角页码 */
function pageNum(text: string, dark = false): TextNode {
  return t({
    name: `页码 ${text}`, x: 1620, y: 76, width: 180, height: 36, text, padding: 0,
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 600, color: dark ? '#BFB3A0' : C.inkMuted, align: 'right', valign: 'middle', letterSpacing: 2, wrap: false, lineHeight: 1.3 },
  });
}

/** 通用底部导航：上一页 / 下一页 / 中间提示 */
function addFooter(p: Page, opts: { prevLabel: string; nextLabel: string; hint: string }): void {
  const prev = btn({
    name: `导航 · ${opts.prevLabel}`, x: 120, y: 948, width: 240, height: 64,
    label: opts.prevLabel, icon: 'arrowLeft', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep,
      fontSize: 25, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 24,
    },
  });
  interact(prev, 'click', [act.prev()]);
  const next = btn({
    name: `导航 · ${opts.nextLabel}`, x: 1560, y: 948, width: 240, height: 64,
    label: opts.nextLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF',
      fontSize: 25, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 24,
    },
  });
  interact(next, 'click', [act.next()]);
  const hint = t({
    name: '底部提示', x: 600, y: 966, width: 720, height: 32, text: opts.hint, padding: 0,
    style: { fontFamily: SONG, fontSize: 20, color: C.inkMuted, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  add(p, prev, next, hint);
  animate(prev, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 320 });
  animate(next, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(prev, 'pop');
  animate(next, 'pop');
}

/** 朱砂印章：方形印面 + 印文，vertical 为 true 时印文竖排 */
function sealStamp(text: string, x: number, y: number, size = 88, vertical = false): GroupNode {
  const display = vertical ? text.split('').join('\n') : text;
  return group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: size, height: size, radius: Math.round(size * 0.1),
        fill: { type: 'solid', color: C.cinnabar },
        stroke: { color: '#FBF7EF', width: 2, opacity: 0.6 },
      }),
      t({
        x: 0, y: 0, width: size, height: size, text: display, padding: 0,
        style: {
          fontFamily: KAI,
          fontSize: vertical ? Math.round(size * 0.38) : Math.round(size * 0.6),
          fontWeight: 700, color: '#FBF7EF', align: 'center', valign: 'middle', wrap: false,
          lineHeight: vertical ? 1.08 : 1.0,
        },
      }),
    ],
    { name: `朱砂印章 · ${text}`, x, y, width: size, height: size },
  );
}

/** 小节标题：朱砂色 22px，用于新增内容页的区域分栏 */
function sectionLabel(text: string, x: number, y: number, width = 760): TextNode {
  return t({
    name: `小节标题 · ${text}`, x, y, width, height: 32, text, padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 700, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
}

/** 小尺寸辅助按钮：用于内容页的快捷操作（全屏、重置、提示音等） */
function miniBtn(input: { name: string; x: number; y: number; width: number; height?: number; label: string; icon?: string; tone?: 'ghost' | 'cinnabar' | 'teal' }): ReturnType<typeof btn> {
  const height = input.height ?? 54;
  const tone = input.tone ?? 'ghost';
  const palette = tone === 'cinnabar'
    ? { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', borderColor: C.cinnabarDeep, borderWidth: 0 }
    : tone === 'teal'
      ? { background: C.tealDeep, hoverBackground: '#3F615C', textColor: '#FBF7EF', borderColor: '#3F615C', borderWidth: 0 }
      : { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, borderColor: C.border, borderWidth: 2 };
  return btn({
    name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: 'left', hoverEffect: 'lift',
    style: { ...palette, fontSize: 21, fontWeight: 600, radius: 14, paddingX: 16 },
  });
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'poem-cover', '封面',
    { type: 'gradient', color: '#F7F1E5', color2: '#EFE4D0', angle: 160 },
    { type: 'fade', duration: 520, easing: 'easeInOutCubic' },
  );

  // 远山淡墨与明月：先添加，位于文字下层
  const halo = shape('ellipse', {
    name: '月晕', x: 1290, y: 120, width: 300, height: 300,
    fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 },
    stroke: { color: C.tealSoft, width: 2, opacity: 0.6 },
  });
  const moon = shape('ellipse', {
    name: '明月', x: 1344, y: 172, width: 196, height: 196,
    fill: { type: 'solid', color: '#FBF7EF' },
    stroke: { color: '#D8CBB5', width: 3, opacity: 1 },
  });
  const far1 = shape('triangle', {
    name: '远山 · 一', x: 1000, y: 480, width: 440, height: 340,
    fill: { type: 'solid', color: '#DDD4C4', opacity: 0.8 },
  });
  const far2 = shape('triangle', {
    name: '远山 · 二', x: 1250, y: 440, width: 560, height: 400,
    fill: { type: 'solid', color: '#D4CAB8', opacity: 0.78 },
  });
  const mid1 = shape('triangle', {
    name: '中景山 · 一', x: 1110, y: 570, width: 420, height: 280,
    fill: { type: 'solid', color: C.tealSoft, opacity: 0.55 },
  });
  const mid2 = shape('triangle', {
    name: '中景山 · 二', x: 1360, y: 540, width: 460, height: 320,
    fill: { type: 'solid', color: C.teal, opacity: 0.5 },
  });
  const near = shape('triangle', {
    name: '近山', x: 1240, y: 660, width: 580, height: 250,
    fill: { type: 'solid', color: C.teal, opacity: 0.32 },
  });
  const mist1 = shape('ellipse', {
    name: '山岚 · 一', x: 1040, y: 720, width: 640, height: 110,
    fill: { type: 'solid', color: C.paper, opacity: 0.75 },
  });
  const mist2 = shape('ellipse', {
    name: '山岚 · 二', x: 1340, y: 790, width: 440, height: 80,
    fill: { type: 'solid', color: C.paper, opacity: 0.65 },
  });

  // 左侧文字区
  const accentBar = shape('rect', {
    name: '朱砂竖条', x: 144, y: 276, width: 8, height: 200, radius: 4,
    fill: { type: 'solid', color: C.cinnabar },
  });
  const kicker = t({
    name: '封面眉题', x: 184, y: 212, width: 640, height: 42, text: '唐 · 王维  ·  五言律诗', padding: 0,
    style: { fontFamily: SONG, fontSize: 24, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 4, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const title = t({
    name: '诗题 · 山居秋暝', x: 180, y: 268, width: 820, height: 168, text: '山居秋暝', padding: 0,
    style: { fontFamily: KAI, fontSize: 132, fontWeight: 700, color: C.inkDeep, letterSpacing: 14, valign: 'middle', wrap: false, lineHeight: 1.15 },
  });
  const seal = sealStamp('诗', 792, 300, 96);
  const subtitle = t({
    name: '副标题', x: 184, y: 468, width: 820, height: 64, text: '王维 · 五言律诗赏析', padding: 0,
    style: { fontFamily: KAI, fontSize: 40, fontWeight: 600, color: C.ink, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const desc = t({
    name: '封面引言', x: 186, y: 560, width: 760, height: 108,
    text: '空山、新雨、明月、清泉——\n八句四十字，写尽秋夜山居的清幽与自在。',
    style: { fontFamily: KAI, fontSize: 26, fontWeight: 400, color: C.inkSoft, lineHeight: 1.75, wrap: true },
  });
  const coverTip = t({
    name: '封面快捷键提示（初始隐藏）', x: 960, y: 600, width: 600, height: 68, visible: false,
    text: '按 F 全屏 · 按 1 进入作者页 · 按 2 直达意象寻踪\n悬停印章或双击印章，可听古风提示音。',
    padding: 10, radius: 12,
    background: { type: 'solid', color: C.paperLight },
    style: { fontFamily: SONG, fontSize: 19, fontWeight: 500, color: C.inkDeep, lineHeight: 1.5, wrap: true, valign: 'middle' },
  });
  const cta = btn({
    name: '开始按钮 · 进入诗境', x: 184, y: 716, width: 300, height: 78,
    label: '进入诗境', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF',
      fontSize: 28, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 30,
    },
  });
  const ctaPopClip = animate(cta, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 320 });
  interact(cta, 'click', [act.next()]);
  interact(cta, 'hoverEnter', [act.show(coverTip.id, 'fade')]);
  interact(cta, 'hoverLeave', [act.hide(coverTip.id, 'fade')]);
  interact(cta, 'pressDown', [act.play(cta.id, ctaPopClip.id)]);
  interact(cta, 'pressUp', [act.stop(cta.id, ctaPopClip.id, true)]);
  interact(seal, 'hoverEnter', [act.show(coverTip.id, 'fade')]);
  interact(seal, 'hoverLeave', [act.hide(coverTip.id, 'fade')]);
  interact(seal, 'doubleClick', [act.audio('asset-poem-gong'), act.show(coverTip.id, 'rise')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('poem-author')], { key: '1' });
  interact(p, 'keyDown', [act.goto('poem-imagery')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide(coverTip.id, 'fade')]);
  animate(cta, 'pop');
  const hint = t({
    name: '封面提示', x: 516, y: 736, width: 460, height: 38, text: '点击进入 · 共 11 页 · 约 44 分钟', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const learningPath = t({
    name: '封面学习路线', x: 184, y: 836, width: 920, height: 86,
    text: '学习路线：读准字音 → 读出节奏与情感 → 寻找意象 → 走进画境 → 品味手法 → 悟出主旨 → 当堂检测 → 迁移写作 → 课堂小结。每一步都配有互动，读一读、点一点、拖一拖，让诗里的画慢慢亮起来。',
    style: { fontFamily: KAI, fontSize: 19, fontWeight: 400, color: C.inkMuted, lineHeight: 1.55 },
  });
  const bottomRule = shape('rect', {
    name: '封面底线', x: 184, y: 930, width: 1552, height: 2,
    fill: { type: 'solid', color: C.border, opacity: 0.75 },
  });
  const bottomText = t({
    name: '封面落款', x: 184, y: 948, width: 620, height: 32, text: '山居秋暝 · 王维 · 教学课件', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, color: C.inkMuted, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('01 / 11');

  add(p, halo, moon, far1, far2, mid1, mid2, near, mist1, mist2, accentBar, kicker, title, seal, subtitle, desc, cta, hint, learningPath, coverTip, bottomRule, bottomText, num);

  // 入场：远山淡墨先铺开，题字与印章随后落定
  animate(halo, 'fadeIn', { startMode: 'delay', delay: 0, duration: 600 });
  animate(moon, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(far1, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(far2, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(mid1, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(mid2, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(near, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 600 });
  animate(mist1, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 420 });
  animate(mist2, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(accentBar, 'wipeIn', { startMode: 'afterPrev', delay: 40, duration: 400 });
  animate(kicker, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(title, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 600 });
  animate(seal, 'zoomIn', { startMode: 'withPrev', delay: 280, duration: 400 });
  animate(subtitle, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 400 });
  animate(desc, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 340 });
  animate(hint, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(learningPath, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 360 });
  animate(bottomRule, 'wipeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(bottomText, 'fadeIn', { startMode: 'withPrev', delay: 70, duration: 280 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 70, duration: 280 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script: '同学们好！今天我们一起走进王维的《山居秋暝》。先看右侧这幅水墨意境：一轮明月、几重远山、一抹淡青，这正是王维笔下“诗中有画”的秋夜山居。王维晚年隐居蓝田辋川，把山居生活的清幽与自在写进短短四十个字里。提问：看到“空山”“新雨”这些词，你脑海中浮现出怎样的声音和颜色？随后点击「进入诗境」或按键盘右方向键，开始学习。本课共 11 页，大约 44 分钟；把鼠标移到印章上可查看快捷键，双击印章还能听到古风提示音。',
    goal: '用“诗中有画”的第一印象开启学习，明确本课的页数、时长与学习路线。',
    points: [
      '《山居秋暝》是王维的五言律诗，八句四十字，写秋夜山居的清幽与自在。',
      '右侧水墨意境对应“空山、新雨、明月、清泉”等核心意象，为后续寻象与入画埋下伏笔。',
      '本课共 11 页、约 44 分钟，学习路线为“读准—读情—寻象—入画—品法—悟旨—检测—迁移—小结”。',
      '快捷键：按 F 全屏，按 1 进入作者页，按 2 直达意象寻踪；双击印章播放古风提示音。',
    ],
    question: '看到“空山”“新雨”这些词，你脑海中浮现出怎样的声音和颜色？',
    answer: '引导学生说出雨后的清凉、山林的寂静、松间月光的清亮、泉水的淙淙声，以及淡淡的青灰与月白。',
    operation: '点击「进入诗境」或按右方向键翻页；悬停印章或「进入诗境」查看快捷键提示；双击印章播放古风提示音；按 F 全屏，按 1、2 快捷跳转；点击空白画布收起提示。',
    transition: '进入诗境之前，先认识写下这幅画的诗人——王维。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 作者与背景
function buildAuthorPage(): Page {
  const p = page(
    'poem-author', '作者与背景',
    { type: 'gradient', color: '#F6F0E4', color2: '#EEE4D2', angle: 158 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  // 背景淡墨装饰（底层）
  const deco1 = shape('ellipse', {
    name: '淡墨衬底 · 一', x: 1400, y: 70, width: 420, height: 420,
    fill: { type: 'solid', color: C.paperDeep, opacity: 0.4 },
  });
  const deco2 = shape('ellipse', {
    name: '淡墨衬底 · 二', x: 250, y: 690, width: 420, height: 240,
    fill: { type: 'solid', color: C.goldSoft, opacity: 0.5 },
  });

  // 页眉
  const kicker = pageKicker('作者与背景 · THE POET & CONTEXT');
  const title = pageTitle('王维：诗中有画的“诗佛”');
  const num = pageNum('02 / 11');

  // 左：王维身份卡
  const profileCard = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 660, height: 480, radius: 18,
        fill: { type: 'solid', color: C.paperLight },
        stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      shape('rect', { x: 0, y: 22, width: 8, height: 436, radius: 4, fill: { type: 'solid', color: C.cinnabar } }),
      icon({
        name: '作者头像徽章', x: 34, y: 34, width: 76, height: 76, icon: 'user', color: C.tealDeep, strokeWidth: 2,
        background: { type: 'solid', color: C.tealPale }, radius: 20,
      }),
      t({
        name: '作者姓名', x: 130, y: 36, width: 140, height: 56, text: '王维', padding: 0,
        style: { fontFamily: KAI, fontSize: 40, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        name: '生卒年', x: 224, y: 46, width: 340, height: 38, text: '（701—761）', padding: 0,
        style: { fontFamily: SONG, fontSize: 24, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '字号籍贯', x: 132, y: 98, width: 490, height: 34, text: '字摩诘，号摩诘居士，河东蒲州人。', padding: 0,
        style: { fontFamily: SONG, fontSize: 22, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      shape('rect', { x: 34, y: 148, width: 592, height: 2, fill: { type: 'solid', color: C.border } }),
      t({
        name: '信息标签 · 称号', x: 34, y: 170, width: 100, height: 34, text: '称号', padding: 0,
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 700, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '信息正文 · 称号与诗派', x: 144, y: 166, width: 476, height: 84,
        text: '“诗佛”。与孟浩然并称“王孟”，是盛唐山水田园诗派代表诗人。',
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 400, color: C.ink, lineHeight: 1.6, wrap: true },
      }),
      t({
        name: '信息标签 · 仕隐', x: 34, y: 266, width: 100, height: 34, text: '仕隐', padding: 0,
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 700, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '信息正文 · 生平', x: 144, y: 262, width: 476, height: 84,
        text: '开元年间进士，官至尚书右丞；晚年隐居蓝田辋川，过着半官半隐的生活。',
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 400, color: C.ink, lineHeight: 1.6, wrap: true },
      }),
      t({
        name: '信息标签 · 评价', x: 34, y: 362, width: 100, height: 34, text: '评价', padding: 0,
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 700, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '信息正文 · 苏轼评价', x: 144, y: 358, width: 476, height: 84,
        text: '苏轼赞：“味摩诘之诗，诗中有画；观摩诘之画，画中有诗。”',
        style: { fontFamily: SONG, fontSize: 22, fontWeight: 400, color: C.ink, lineHeight: 1.6, wrap: true },
      }),
    ],
    { name: '王维身份卡', x: 120, y: 220, width: 660, height: 480 },
  );

  // 左下：生字词卡片底与标题（热点单独放在页面层，方便弹注释）
  const wordCard = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 660, height: 200, radius: 16,
        fill: { type: 'solid', color: '#F1E7D5' },
        stroke: { color: C.border, width: 2 },
      }),
      icon({ name: '生字词图标', x: 28, y: 22, width: 40, height: 40, icon: 'book', color: C.cinnabarDeep, strokeWidth: 2.1 }),
      t({
        name: '生字词标题', x: 80, y: 18, width: 540, height: 40, text: '生字词 · 点击红点看注释', padding: 0,
        style: { fontFamily: KAI, fontSize: 28, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { name: '生字词卡片', x: 120, y: 716, width: 660, height: 200 },
  );

  const hsMing = hotspot({
    name: '热点 · 暝', x: 235, y: 820, width: 50, height: 50,
    label: '暝 · míng', labelPosition: 'bottom', color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '暝（míng）：日暮、傍晚。“山居秋暝”即秋日傍晚的山中居所。',
  });
  const hsHuan = hotspot({
    name: '热点 · 浣女', x: 425, y: 820, width: 50, height: 50,
    label: '浣女 · huàn', labelPosition: 'bottom', color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '浣（huàn）女：洗衣服的女子。浣，洗涤；诗中指山中溪边洗衣归来的女子。',
  });
  const hsXie = hotspot({
    name: '热点 · 歇', x: 615, y: 820, width: 50, height: 50,
    label: '歇 · xiē', labelPosition: 'bottom', color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '歇（xiē）：消散、凋谢。诗中“春芳歇”指春天的花草凋零。',
  });

  // 右：写作背景翻转卡片
  const bgLabel = t({
    name: '背景卡片小标题', x: 840, y: 210, width: 620, height: 34, text: '写作背景 · 点击卡片翻面', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const bgCard1 = flip({
    name: '背景翻转卡 · 隐居辋川', x: 840, y: 264, width: 304, height: 468, radius: 18, titleSize: 32, bodySize: 21,
    hint: '点击翻面',
    front: {
      title: '隐居辋川', body: '王维晚年的隐居之地。\n点击翻面，看看他住在哪里。',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '辋川别业', body: '王维晚年隐居蓝田辋川，购得宋之问旧居，筑别业而居。他亦官亦隐，啸咏山林，《山居秋暝》便写于这一时期。',
      background: C.tealDeep, color: C.paperLight, accent: C.gold,
    },
  });
  const bgCard2 = flip({
    name: '背景翻转卡 · 秋雨初霁', x: 1168, y: 264, width: 304, height: 468, radius: 18, titleSize: 32, bodySize: 21,
    hint: '点击翻面',
    front: {
      title: '秋雨初霁', body: '一场新雨过后，\n山中秋意更浓。',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '新雨空山', body: '一场新雨洗过空山，傍晚凉意渐生，秋意顿浓。山间明月清泉、浣女渔舟，构成宁静和谐的秋山晚景。',
      background: C.cinnabar, color: '#FBF7EF', accent: C.gold,
    },
  });
  const bgCard3 = flip({
    name: '背景翻转卡 · 诗佛心境', x: 1496, y: 264, width: 304, height: 468, radius: 18, titleSize: 32, bodySize: 21,
    hint: '点击翻面',
    front: {
      title: '诗佛心境', body: '“诗佛”的山水田园诗，\n为什么读来像一幅画？',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '诗中有画', body: '王维被后世称为“诗佛”，其诗空灵澄澈、富有禅意。苏轼赞其“诗中有画，画中有诗”，正是这首诗的绝佳注脚。',
      background: C.inkDeep, color: C.paperLight, accent: C.gold,
    },
  });

  const bgNote = t({
    name: '背景小贴士', x: 840, y: 762, width: 960, height: 90,
    text: '《山居秋暝》写于王维隐居辋川时期。了解他“半官半隐”的经历，更容易读懂尾联“王孙自可留”的从容。',
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 400, color: C.inkSoft, lineHeight: 1.7, wrap: true },
  });
  const readTip = t({
    name: '读诗方法提示', x: 840, y: 862, width: 960, height: 64,
    text: '学法提示：读诗先读人——把王维“半官半隐”的经历与苏轼“诗中有画”的评价连起来看，再回到诗句中寻找“空山”“明月”的影子。',
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 500, color: C.cinnabarDeep, lineHeight: 1.55, wrap: true },
  });

  interact(bgCard1, 'doubleClick', [act.audio('asset-poem-chime')]);

  add(p, deco1, deco2, kicker, title, num, profileCard, wordCard, bgLabel, bgNote, readTip, bgCard1, bgCard2, bgCard3, hsMing, hsHuan, hsXie);
  addFooter(p, { prevLabel: '返回封面', nextLabel: '朗读全诗', hint: '点击卡片翻面，再点击红点查看生字词注释；双击第一张卡片可听提示音' });

  // 入场：标题与卡片依次落位
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(profileCard, 'slideInLeft', { startMode: 'afterPrev', delay: 50, duration: 480 });
  animate(wordCard, 'riseIn', { startMode: 'afterPrev', delay: 50, duration: 400 });
  animate(bgLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(bgNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 300 });
  animate(readTip, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 300 });
  animate(bgCard1, 'card-flip', { startMode: 'afterPrev', delay: 40, duration: 440 });
  animate(bgCard2, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 440 });
  animate(bgCard3, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 440 });
  animate(hsMing, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsHuan, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsXie, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });

  richNotes(p, {
    minutes: 4,
    script: '先介绍作者：王维（701—761），字摩诘，号摩诘居士，盛唐山水田园诗派代表，与孟浩然并称“王孟”，后世称他为“诗佛”。再请学生依次点击三张背景卡片翻面，了解他晚年隐居蓝田辋川、亦官亦隐的生活，以及苏轼“诗中有画，画中有诗”的评价；双击第一张背景卡，可以听到课堂提示音。最后点击“暝”“浣女”“歇”三个生字词红点，读准字音、理解字义，为朗读扫清障碍。写作背景结合教材注释讲解即可，卡片内容为教学梳理。讲完请学生用一句话概括：为什么说王维的诗里藏着一幅画？',
    goal: '了解王维的生平、称号与诗派归属，读懂“半官半隐”的经历与“诗中有画”的评价，扫清生字词障碍。',
    points: [
      '王维字摩诘，号摩诘居士，盛唐山水田园诗派代表，与孟浩然并称“王孟”，后世称“诗佛”。',
      '晚年隐居蓝田辋川，购得宋之问旧居筑别业，过着亦官亦隐的生活。',
      '《山居秋暝》写于隐居辋川时期，理解“半官半隐”才能读懂尾联“王孙自可留”的从容。',
      '生字词：暝（míng）指日暮、傍晚；浣（huàn）女指洗衣服的女子；歇（xiē）指消散、凋谢。',
    ],
    question: '王维被称为“诗佛”，苏轼又说他“诗中有画，画中有诗”，这两句评价之间有什么联系？',
    answer: '参考答案：“诗佛”强调其诗空灵澄澈、富有禅意；“诗中有画”强调其诗善于用意象构图、设色、布光，两者都指向他恬淡自然、物我相融的山水田园诗风。',
    operation: '依次点击三张背景卡片翻面；双击第一张背景卡播放课堂提示音；点击“暝”“浣女”“歇”三个红点查看生字词注释；底部按钮可翻页。',
    transition: '读准字音之后，我们一起走进朗读与节奏，把这首诗读出声音。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 朗读与节奏
function buildRecitePage(): Page {
  const p = page(
    'poem-recite', '朗读与节奏',
    { type: 'gradient', color: '#F6F0E3', color2: '#EDE2CE', angle: 155 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  // 页眉
  const kicker = pageKicker('朗读与节奏 · READ ALOUD');
  const title = pageTitle('读准节奏，读出秋山的静与动');
  const num = pageNum('03 / 11');

  // 左侧诗卷
  const poemCard = shape('roundRect', {
    name: '诗卷底卡', x: 120, y: 212, width: 1040, height: 696, radius: 18,
    fill: { type: 'linear', color: C.paperLight, color2: '#F3EBDD', angle: 160 },
    stroke: { color: C.border, width: 2 }, shadow: cardShadow,
  });
  const poemBar = shape('rect', {
    name: '朱砂诗卷竖条', x: 164, y: 300, width: 6, height: 388, radius: 3,
    fill: { type: 'solid', color: C.cinnabar },
  });
  const poemKicker = t({
    name: '诗卷眉题', x: 204, y: 244, width: 520, height: 36, text: '五言律诗 · 四联八句 · 唐 · 王维', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.inkMuted, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const poemDivider = shape('rect', {
    name: '诗卷分隔线', x: 204, y: 708, width: 800, height: 2,
    fill: { type: 'solid', color: C.border, opacity: 0.9 },
  });
  const line1 = t({
    name: '首联诗句', x: 204, y: 300, width: 880, height: 76, text: '空山新雨后，天气晚来秋。', padding: 0,
    style: { fontFamily: KAI, fontSize: 42, fontWeight: 600, color: C.inkDeep, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const line2 = t({
    name: '颔联诗句', x: 204, y: 404, width: 880, height: 76, text: '明月松间照，清泉石上流。', padding: 0,
    style: { fontFamily: KAI, fontSize: 42, fontWeight: 600, color: C.inkDeep, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const line3 = t({
    name: '颈联诗句', x: 204, y: 508, width: 880, height: 76, text: '竹喧归浣女，莲动下渔舟。', padding: 0,
    style: { fontFamily: KAI, fontSize: 42, fontWeight: 600, color: C.inkDeep, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const line4 = t({
    name: '尾联诗句', x: 204, y: 612, width: 880, height: 76, text: '随意春芳歇，王孙自可留。', padding: 0,
    style: { fontFamily: KAI, fontSize: 42, fontWeight: 600, color: C.inkDeep, letterSpacing: 3, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });
  const poemNote = t({
    name: '朗读节奏说明', x: 204, y: 740, width: 800, height: 88,
    text: '朗读节奏：五言诗句常作“二二一”或“二三”停顿。\n如：空山 / 新雨 / 后，天气 / 晚来 / 秋。',
    style: { fontFamily: KAI, fontSize: 23, fontWeight: 400, color: C.inkSoft, lineHeight: 1.6, wrap: true },
  });
  const poemSeal = sealStamp('诵', 1036, 788, 72);

  // 右栏：朗读计时器
  const timerLabel = t({
    name: '朗读计时标题', x: 1220, y: 212, width: 580, height: 34, text: '朗读计时 · 限时 60 秒', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const readTimer = timer({
    name: '60 秒朗读计时器', x: 1220, y: 252, width: 580, height: 176,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请停一停，回味诗意',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 44, radius: 16 },
    shadow: cardShadow,
  });

  // 右栏：四联朗读提示按钮与提示卡
  const guideHeader = t({
    name: '朗读提示标题', x: 1220, y: 452, width: 360, height: 32, text: '朗读提示 · 点击四联切换', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const rhythmNow = t({
    name: '当前朗读联动态文本', x: 1580, y: 452, width: 220, height: 32, text: '当前：{{rhythm}}', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 600, color: C.cinnabarDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const panelSpecs = [
    {
      label: '首联',
      rhythm: '空山 / 新雨 / 后，天气 / 晚来 / 秋。',
      title: '首联 · 起笔点题',
      body: '“空山”并非无人，而是空灵幽静；“新雨后”点明时间与清新气息。语速舒缓，读出雨后山林的清爽；重音落在“新”“晚”。',
      icon: 'cloud',
    },
    {
      label: '颔联',
      rhythm: '明月 / 松间 / 照，清泉 / 石上 / 流。',
      title: '颔联 · 明月清泉',
      body: '一“照”一“流”，静中有动；月白、松青、泉清，画面空明澄澈。前句高远、后句清越，语调轻柔，读出以动衬静的禅意。',
      icon: 'sun',
    },
    {
      label: '颈联',
      rhythm: '竹喧 / 归 / 浣女，莲动 / 下 / 渔舟。',
      title: '颈联 · 竹喧莲动',
      body: '先闻其声，后见其人；先见莲动，后知舟来。动态描写充满生活气息，语调可稍明快，读出山居的淳朴与生气。',
      icon: 'leaf',
    },
    {
      label: '尾联',
      rhythm: '随意 / 春芳 / 歇，王孙 / 自可 / 留。',
      title: '尾联 · 春芳可歇',
      body: '化用《楚辞·招隐士》语意，反其意而用之：任凭春花凋谢，山中秋色同样值得流连。语气从容自适，读出归隐山林的欣悦。',
      icon: 'home',
    },
  ] as const;

  const panelNodes = panelSpecs.map((spec, index) => group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 580, height: 304, radius: 16,
        fill: { type: 'solid', color: C.paperLight },
        stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      shape('rect', { x: 0, y: 30, width: 7, height: 92, radius: 3, fill: { type: 'solid', color: C.cinnabar } }),
      t({
        x: 28, y: 22, width: 380, height: 40, text: spec.title, padding: 0,
        style: { fontFamily: KAI, fontSize: 28, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      icon({
        x: 516, y: 20, width: 38, height: 38, icon: spec.icon, color: C.cinnabarDeep, strokeWidth: 2.1,
        background: { type: 'solid', color: C.cinnabarSoft }, radius: 10,
      }),
      t({
        x: 28, y: 68, width: 524, height: 42, text: spec.rhythm, padding: 0,
        style: { fontFamily: KAI, fontSize: 24, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.4 },
      }),
      shape('rect', { x: 28, y: 118, width: 524, height: 2, fill: { type: 'solid', color: C.border, opacity: 0.85 } }),
      t({
        x: 28, y: 132, width: 524, height: 152, text: spec.body,
        style: { fontFamily: SONG, fontSize: 21, fontWeight: 400, color: C.inkSoft, lineHeight: 1.65, wrap: true },
      }),
    ],
    { name: `朗读提示卡 · ${spec.label}`, x: 1220, y: 568, width: 580, height: 304, visible: index === 0 },
  ));

  const guideButtons = panelSpecs.map((spec, index) => btn({
    name: `四联按钮 · ${spec.label}`, x: 1220 + index * 148, y: 492, width: 136, height: 52,
    label: spec.label, hoverEffect: 'lift',
    style: {
      background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep,
      fontSize: 24, fontWeight: 600, radius: 10, borderColor: C.border, borderWidth: 2, paddingX: 18,
    },
  }));
  const panelIds = panelNodes.map((node) => node.id);
  guideButtons.forEach((button, index) => {
    const actions = [
      act.setVar('rhythm', panelSpecs[index].label),
      act.show(panelIds[index], 'rise'),
      ...panelIds.filter((_, other) => other !== index).map((id) => act.hide(id, 'fade')),
    ];
    interact(button, 'click', actions);
    animate(button, 'pop');
  });

  const readTip = t({
    name: '朗读小窍门', x: 1220, y: 884, width: 580, height: 40,
    text: '朗读小窍门：先默读正音，再小声跟读，最后放声朗读；每联读完稍停一拍。',
    style: { fontFamily: SONG, fontSize: 19, fontWeight: 500, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.4 },
  });

  interact(poemSeal, 'doubleClick', [act.audio('asset-poem-gong')]);

  add(
    p, kicker, title, num, poemCard, poemBar, poemKicker, poemDivider,
    line1, line2, line3, line4, poemNote, poemSeal,
    timerLabel, readTimer, guideHeader, rhythmNow, ...guideButtons, ...panelNodes, readTip,
  );
  addFooter(p, { prevLabel: '作者背景', nextLabel: '情感曲线', hint: '点击右侧计时器开始 60 秒朗读，再点四联按钮看提示；双击印章可听古风提示音' });

  // 入场：诗卷先展开，四联逐句显现，工具与按钮随后到位
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(poemCard, 'wipeIn', { startMode: 'afterPrev', delay: 50, duration: 460 });
  animate(poemBar, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(poemKicker, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(poemDivider, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(line1, 'typewriter', { startMode: 'afterPrev', delay: 60, duration: 560 });
  animate(line2, 'typewriter', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(line3, 'typewriter', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(line4, 'typewriter', { startMode: 'withPrev', delay: 120, duration: 560 });
  animate(poemNote, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 360 });
  animate(poemSeal, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 360 });
  animate(timerLabel, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 360 });
  animate(readTimer, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(guideHeader, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(rhythmNow, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(guideButtons[0], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(guideButtons[1], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(guideButtons[2], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(guideButtons[3], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 340 });
  animate(panelNodes[0], 'riseIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(readTip, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 320 });

  richNotes(p, {
    minutes: 4,
    script: '先由教师范读全诗，再请学生借助右侧 60 秒计时器自由朗读。五言律诗每句五言，通常按“二二一”或“二三”停顿，如“空山 / 新雨 / 后，天气 / 晚来 / 秋”。随后依次点击首联、颔联、颈联、尾联四个按钮，对应提示卡会切换：首联舒缓清新，颔联轻柔空明，颈联略明快，尾联从容自适。请学生边读边体会“明月松间照，清泉石上流”的以动衬静，以及“竹喧归浣女，莲动下渔舟”的生活气息，为下一环节找意象做准备。双击右下角“诵”字印章，可以听到古风提示音，提醒学生收拢注意力。',
    goal: '读准五言律诗的停顿与节奏，能借助四联朗读提示读出语速、重音与情感的变化。',
    points: [
      '五言诗句常作“二二一”或“二三”停顿，如“空山 / 新雨 / 后，天气 / 晚来 / 秋”。',
      '首联舒缓清新、颔联轻柔空明、颈联略明快、尾联从容自适，四联语气各不相同。',
      '颔联“明月松间照，清泉石上流”一静一动，以动衬静；颈联“竹喧归浣女，莲动下渔舟”先声后人、充满生活气息。',
      '计时器限时 60 秒，可用于自由朗读与小组接龙，帮助建立朗读节奏感。',
    ],
    question: '四联中哪一联最需要放慢语速？为什么？',
    answer: '参考答案：尾联“随意春芳歇，王孙自可留”宜放慢收束，读出从容自适与流连山居的余味；颔联也需轻柔，但颈联可稍明快。',
    operation: '点击右侧计时器开始或暂停 60 秒倒计时；依次点击“首联 / 颔联 / 颈联 / 尾联”按钮切换提示卡与“当前朗读联”动态文本；双击“诵”字印章播放古风提示音。',
    transition: '仅仅读准还不够，下一站我们用滑块调节语速与情感强度，画出声音里的情感曲线。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 意象寻踪
function buildImageryPage(): Page {
  const p = page(
    'poem-imagery', '意象寻踪',
    { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 150 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  // 页眉
  const kicker = pageKicker('意象寻踪 · IMAGERY MAP');
  const title = pageTitle('走进诗中的山水画');
  const num = pageNum('05 / 11');

  // 左：场景底卡
  const sceneCard = shape('roundRect', {
    name: '意象场景底卡', x: 120, y: 212, width: 1100, height: 700, radius: 18,
    fill: { type: 'linear', color: C.paperLight, color2: '#EFE6D5', angle: 160 },
    stroke: { color: C.border, width: 2 }, shadow: cardShadow,
  });

  // 月与远山组
  const mountainGroup = group(
    [
      shape('ellipse', {
        name: '月晕', x: 704, y: 30, width: 300, height: 300,
        fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 },
        stroke: { color: C.tealSoft, width: 2, opacity: 0.6 },
      }),
      shape('ellipse', {
        name: '明月', x: 780, y: 76, width: 168, height: 168,
        fill: { type: 'solid', color: '#F8F1DF' }, stroke: { color: '#D8C9A9', width: 3 },
      }),
      shape('triangle', {
        name: '远山 · 一', x: 160, y: 210, width: 420, height: 280,
        fill: { type: 'solid', color: '#DDD4C4', opacity: 0.85 },
      }),
      shape('triangle', {
        name: '远山 · 二', x: 420, y: 180, width: 500, height: 320,
        fill: { type: 'solid', color: '#D4CAB8', opacity: 0.8 },
      }),
      shape('triangle', {
        name: '远山 · 三', x: 280, y: 290, width: 420, height: 250,
        fill: { type: 'solid', color: '#BCC8C2', opacity: 0.6 },
      }),
      shape('ellipse', {
        name: '山岚 · 一', x: 120, y: 420, width: 560, height: 110,
        fill: { type: 'solid', color: '#F7F1E5', opacity: 0.75 },
      }),
      shape('ellipse', {
        name: '山岚 · 二', x: 500, y: 500, width: 460, height: 90,
        fill: { type: 'solid', color: '#F7F1E5', opacity: 0.65 },
      }),
    ],
    { name: '山月与远山', x: 120, y: 212, width: 1100, height: 700 },
  );

  // 松林
  const pineGroup = group(
    [
      shape('triangle', { name: '松 · 后一', x: 80, y: 10, width: 150, height: 270, fill: { type: 'solid', color: C.teal, opacity: 0.55 } }),
      shape('triangle', { name: '松 · 后二', x: 190, y: 0, width: 170, height: 290, fill: { type: 'solid', color: '#5F827D', opacity: 0.6 } }),
      shape('triangle', { name: '松 · 中一', x: 10, y: 80, width: 150, height: 230, fill: { type: 'solid', color: C.tealDeep, opacity: 0.72 } }),
      shape('triangle', { name: '松 · 中二', x: 140, y: 60, width: 170, height: 250, fill: { type: 'solid', color: '#3F615C', opacity: 0.68 } }),
      shape('triangle', { name: '松 · 前一', x: 240, y: 110, width: 140, height: 200, fill: { type: 'solid', color: C.ink, opacity: 0.55 } }),
    ],
    { name: '松林', x: 280, y: 480, width: 380, height: 330 },
  );

  // 竹林
  const bambooGroup = group(
    [
      shape('rect', { name: '竹竿 · 一', x: 18, y: 0, width: 6, height: 270, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.75 } }),
      shape('rect', { name: '竹竿 · 二', x: 58, y: 24, width: 6, height: 260, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.7 } }),
      shape('rect', { name: '竹竿 · 三', x: 98, y: 8, width: 6, height: 280, radius: 3, fill: { type: 'solid', color: '#4F6C52', opacity: 0.75 } }),
      shape('ellipse', { name: '竹叶 · 一', x: 4, y: 40, width: 42, height: 14, rotation: -30, fill: { type: 'solid', color: '#6E9A72', opacity: 0.85 } }),
      shape('ellipse', { name: '竹叶 · 二', x: 54, y: 70, width: 40, height: 14, rotation: 25, fill: { type: 'solid', color: '#6E9A72', opacity: 0.8 } }),
      shape('ellipse', { name: '竹叶 · 三', x: 88, y: 30, width: 42, height: 14, rotation: -20, fill: { type: 'solid', color: '#7FA884', opacity: 0.85 } }),
      shape('ellipse', { name: '竹叶 · 四', x: 26, y: 120, width: 38, height: 13, rotation: 30, fill: { type: 'solid', color: '#6E9A72', opacity: 0.8 } }),
      shape('ellipse', { name: '竹叶 · 五', x: 96, y: 140, width: 38, height: 13, rotation: -25, fill: { type: 'solid', color: '#6E9A72', opacity: 0.8 } }),
      shape('ellipse', { name: '竹叶 · 六', x: 50, y: 182, width: 36, height: 12, rotation: -35, fill: { type: 'solid', color: '#7FA884', opacity: 0.8 } }),
    ],
    { name: '竹林', x: 650, y: 500, width: 140, height: 300 },
  );

  // 清泉
  const springGroup = group(
    [
      shape('ellipse', { name: '清泉涟漪 · 一', x: 0, y: 30, width: 300, height: 60, fill: { type: 'none', color: C.teal, color2: C.teal, angle: 0, opacity: 1 }, stroke: { color: C.teal, width: 4, opacity: 0.75 } }),
      shape('ellipse', { name: '清泉涟漪 · 二', x: 50, y: 48, width: 230, height: 40, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 3, opacity: 0.9 } }),
      shape('ellipse', { name: '清泉涟漪 · 三', x: 130, y: 20, width: 250, height: 56, fill: { type: 'none', color: C.tealDeep, color2: C.tealDeep, angle: 0, opacity: 1 }, stroke: { color: C.tealDeep, width: 3, opacity: 0.55 } }),
      shape('ellipse', { name: '清泉涟漪 · 四', x: 240, y: 66, width: 160, height: 34, fill: { type: 'none', color: C.teal, color2: C.teal, angle: 0, opacity: 1 }, stroke: { color: C.teal, width: 3, opacity: 0.7 } }),
      shape('ellipse', { name: '泉面高光 · 一', x: 90, y: 51, width: 70, height: 10, fill: { type: 'solid', color: '#FBF7EF', opacity: 0.9 } }),
      shape('ellipse', { name: '泉面高光 · 二', x: 300, y: 74, width: 58, height: 8, fill: { type: 'solid', color: '#FBF7EF', opacity: 0.85 } }),
      shape('ellipse', { name: '溪石', x: 330, y: 42, width: 90, height: 48, fill: { type: 'solid', color: '#C9BEA9' }, stroke: { color: '#A99B84', width: 2 } }),
    ],
    { name: '清泉石上流', x: 420, y: 740, width: 440, height: 130 },
  );

  // 莲舟
  const boatGroup = group(
    [
      shape('ellipse', { name: '莲叶 · 一', x: 10, y: 150, width: 130, height: 52, fill: { type: 'solid', color: C.teal, opacity: 0.75 } }),
      shape('ellipse', { name: '莲叶 · 二', x: 110, y: 172, width: 120, height: 46, fill: { type: 'solid', color: '#5C807B', opacity: 0.7 } }),
      shape('ellipse', { name: '莲叶 · 三', x: 40, y: 200, width: 110, height: 40, fill: { type: 'solid', color: '#7FA29C', opacity: 0.65 } }),
      shape('ellipse', { name: '莲叶 · 四', x: 190, y: 186, width: 90, height: 34, fill: { type: 'solid', color: C.teal, opacity: 0.65 } }),
      shape('ellipse', { name: '莲瓣 · 左', x: 144, y: 110, width: 22, height: 44, rotation: -25, fill: { type: 'solid', color: '#D98C8C' } }),
      shape('ellipse', { name: '莲瓣 · 中', x: 160, y: 104, width: 22, height: 46, fill: { type: 'solid', color: '#E3A0A0' } }),
      shape('ellipse', { name: '莲瓣 · 右', x: 176, y: 110, width: 22, height: 44, rotation: 25, fill: { type: 'solid', color: '#D98C8C' } }),
      shape('ellipse', { name: '莲蓬', x: 160, y: 136, width: 16, height: 18, fill: { type: 'solid', color: '#E8C26B' } }),
      shape('ellipse', { name: '舟下水纹', x: 70, y: 156, width: 190, height: 26, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 2.5, opacity: 0.8 } }),
      shape('roundRect', { name: '渔舟船身', x: 96, y: 128, width: 156, height: 26, radius: 13, fill: { type: 'solid', color: '#5B4634' } }),
      shape('ellipse', { name: '舟篷', x: 152, y: 102, width: 54, height: 28, fill: { type: 'solid', color: '#7A5F43' } }),
      shape('ellipse', { name: '舟中人影', x: 124, y: 102, width: 20, height: 22, fill: { type: 'solid', color: C.inkSoft } }),
    ],
    { name: '莲动下渔舟', x: 860, y: 620, width: 300, height: 250 },
  );

  const sceneCaption = t({
    name: '场景题句', x: 164, y: 240, width: 560, height: 40, text: '空山新雨后 · 天气晚来秋', padding: 0,
    style: { fontFamily: KAI, fontSize: 28, fontWeight: 600, color: C.inkSoft, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右侧：四联赏析标签页
  const imageryTabs = tabs({
    name: '四联赏析标签页', x: 1260, y: 212, width: 540, height: 480,
    activeIndex: 0, layout: 'top', shadow: cardShadow,
    items: [
      {
        id: 'poem-tab-1', label: '首联', icon: 'cloud', title: '首联：空山新雨后',
        body: '“新雨”洗净尘埃，“空山”空灵幽静。开篇点明时间与地点，为全诗铺开一幅清新澄澈的秋山晚景。',
      },
      {
        id: 'poem-tab-2', label: '颔联', icon: 'sun', title: '颔联：明月松间照',
        body: '明月穿过松林洒下清辉，清泉在石上轻轻流淌。一静一动，有声有色，构成全诗最明净的画面。',
      },
      {
        id: 'poem-tab-3', label: '颈联', icon: 'leaf', title: '颈联：竹喧归浣女',
        body: '竹林喧响，浣女归来；莲叶摇动，渔舟顺流。由景及人，让幽静山林充满生活的温暖与生机。',
      },
      {
        id: 'poem-tab-4', label: '尾联', icon: 'home', title: '尾联：随意春芳歇',
        body: '任凭春花凋零，山中秋色同样值得流连。化用《楚辞》典故，反其意而用之，表达诗人归隐山林的欣悦。',
      },
    ],
    style: {
      accent: C.cinnabar, cardBg: C.paperLight, cardBorder: C.border, tabBg: '#EFE6D5',
      activeTabColor: C.cinnabar, tabColor: C.inkSoft, titleColor: C.inkDeep, bodyColor: C.inkSoft,
      tabRadius: 10, cardRadius: 14, fontSize: 22, titleSize: 28, tabSize: 20,
    },
  });

  // 右下列表图例
  const legendGroup = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 540, height: 200, radius: 16,
        fill: { type: 'solid', color: C.paperLight },
        stroke: { color: C.border, width: 2 },
      }),
      t({
        x: 28, y: 18, width: 480, height: 40, text: '六大意象 · 点一点场景红点', padding: 0,
        style: { fontFamily: KAI, fontSize: 28, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({ x: 28, y: 76, width: 156, height: 30, text: '空山 · 空灵', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 192, y: 76, width: 156, height: 30, text: '明月 · 高洁', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 356, y: 76, width: 156, height: 30, text: '松林 · 坚贞', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 28, y: 122, width: 156, height: 30, text: '清泉 · 澄澈', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 192, y: 122, width: 156, height: 30, text: '竹林 · 生机', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({ x: 356, y: 122, width: 156, height: 30, text: '莲舟 · 归趣', padding: 0, style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 } }),
      t({
        name: '当前意象动态文本', x: 28, y: 158, width: 484, height: 32,
        text: '当前意象：{{imagery_focus|点击场景红点，开始探索六大意象}}', padding: 0,
        style: { fontFamily: SONG, fontSize: 18, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { name: '意象图例卡', x: 1260, y: 712, width: 540, height: 200 },
  );

  // 场景中的六个意象热点
  const hsKong = hotspot({
    name: '热点 · 空山', x: 430, y: 360, width: 52, height: 52, label: '空山', labelPosition: 'right',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '“空山”并非荒无人烟，而是山林空灵、远离尘嚣；“新雨后”更添清新湿润，映照诗人澄明的心境。',
  });
  const hsMoon = hotspot({
    name: '热点 · 明月', x: 960, y: 386, width: 50, height: 50, label: '明月', labelPosition: 'bottom',
    color: '#B88A3E', labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '明月高悬，清辉穿过松林洒落山间。月之皎洁与松之高洁相互映照，营造出空明澄净的意境。',
  });
  const hsPine = hotspot({
    name: '热点 · 松林', x: 470, y: 650, width: 52, height: 52, label: '松林', labelPosition: 'right',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '松树挺拔常青，象征高洁坚贞。月光穿过松枝形成斑驳光影，画面静中有动、清幽深邃。',
  });
  const hsBamboo = hotspot({
    name: '热点 · 竹林', x: 676, y: 530, width: 50, height: 50, label: '竹林', labelPosition: 'right',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '“竹喧”先写声音，再点出“浣女归”。竹林沙沙作响，让幽静山居一下子有了生活的声响与温度。',
  });
  const hsSpring = hotspot({
    name: '热点 · 清泉', x: 676, y: 800, width: 50, height: 50, label: '清泉', labelPosition: 'bottom',
    color: C.teal, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '清泉在石上淙淙流淌，既写水之澄澈，也写水声之清脆；一“流”字化静为动，更显山林幽静。',
  });
  const hsBoat = hotspot({
    name: '热点 · 莲舟', x: 1034, y: 650, width: 50, height: 50, label: '莲舟', labelPosition: 'top',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '莲叶摇动，渔舟顺流而下。莲与舟点染出清雅的水乡意趣，也写出山居生活的自在与安宁。',
  });

  interact(hsKong, 'click', [act.setVar('imagery_focus', '空山'), act.audio('asset-poem-chime')]);
  interact(hsMoon, 'click', [act.setVar('imagery_focus', '明月'), act.audio('asset-poem-chime')]);
  interact(hsPine, 'click', [act.setVar('imagery_focus', '松林'), act.audio('asset-poem-chime')]);
  interact(hsBamboo, 'click', [act.setVar('imagery_focus', '竹林'), act.audio('asset-poem-chime')]);
  interact(hsSpring, 'click', [act.setVar('imagery_focus', '清泉'), act.audio('asset-poem-chime')]);
  interact(hsBoat, 'click', [act.setVar('imagery_focus', '莲舟'), act.audio('asset-poem-chime')]);

  add(
    p, kicker, title, num,
    sceneCard, mountainGroup, pineGroup, bambooGroup, springGroup, boatGroup, sceneCaption,
    imageryTabs, legendGroup, hsKong, hsMoon, hsPine, hsBamboo, hsSpring, hsBoat,
  );
  addFooter(p, { prevLabel: '情感曲线', nextLabel: '诗中有画', hint: '点击场景红点看意象赏析并记录当前意象，切换右侧标签读四联赏析' });

  // 入场：先出页眉，再铺山水，最后出标签与热点
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(sceneCard, 'wipeIn', { startMode: 'afterPrev', delay: 40, duration: 520 });
  animate(mountainGroup, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 400 });
  animate(pineGroup, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 360 });
  animate(bambooGroup, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 360 });
  animate(springGroup, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 360 });
  animate(boatGroup, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 360 });
  animate(sceneCaption, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 320 });
  animate(imageryTabs, 'riseIn', { startMode: 'afterPrev', delay: 60, duration: 380 });
  animate(legendGroup, 'riseIn', { startMode: 'withPrev', delay: 100, duration: 380 });
  animate(hsKong, 'zoomIn', { startMode: 'afterPrev', delay: 50, duration: 340 });
  animate(hsMoon, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 340 });
  animate(hsPine, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 340 });
  animate(hsBamboo, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 340 });
  animate(hsSpring, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 340 });
  animate(hsBoat, 'zoomIn', { startMode: 'withPrev', delay: 70, duration: 340 });

  richNotes(p, {
    minutes: 5,
    script: '先看左侧这幅用形状拼出的“诗中之画”：远山、明月、松林、清泉、竹林、莲舟。请学生按诗句顺序依次点击六个红点，读出对应诗句，再说说这个意象带来的画面感和心境；每点一个红点，右下角“当前意象”会同步记录，并响起课堂提示音。右侧四个标签可切换四联赏析，边点边归纳：首联写环境，颔联写静景，颈联写人物活动，尾联抒发归隐之情。追问：诗中既有静景又有动态，为什么反而让人觉得更安静？为下一页“诗中有画”做铺垫。',
    goal: '找出诗中的六大意象，能按四联顺序说出意象构成的画面与情感，建立“意象—画面—心境”的联系。',
    points: [
      '六大意象：空山、明月、松林、清泉、竹林、莲舟，分别对应空灵、高洁、坚贞、澄澈、生机、归趣。',
      '首联写环境、颔联写静景、颈联写人物活动、尾联抒发归隐之情，四联层层推进。',
      '“空山”并非荒无人烟，而是空灵幽静；“新雨后”点明时间与清新气息。',
      '诗中的静景与动态并非矛盾：细微的动反而衬出山居整体的幽静。',
    ],
    question: '诗中既有静景又有动态，为什么反而让人觉得更安静？',
    answer: '参考答案：泉流、竹喧、莲动都是细微、短暂的动态，它们以动衬静，反衬出山居的空寂清幽，也让画面更有生活气息。',
    operation: '依次点击场景中的六个红点，观察右下角“当前意象”动态文本变化并听提示音；切换右侧“首联 / 颔联 / 颈联 / 尾联”标签阅读赏析；使用底部按钮翻页。',
    transition: '找出了意象，我们把这些意象请进一幅完整的山居秋暝意境图，继续“诗中有画”的探索。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 手法赏析
function buildTechniquePage(): Page {
  const p = page(
    'poem-technique', '手法赏析',
    { type: 'gradient', color: '#F6F1E5', color2: '#EDE2CF', angle: 152 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const deco = shape('ellipse', {
    name: '淡墨衬底', x: 1400, y: 90, width: 420, height: 420,
    fill: { type: 'solid', color: C.paperDeep, opacity: 0.38 },
  });
  const kicker = pageKicker('手法赏析 · POETIC CRAFT');
  const title = pageTitle('以动衬静，视听交融');
  const num = pageNum('07 / 11');

  // 左：意象感官分布横向条形图（教学示意数据）
  const senseChart = chart({
    name: '意象感官分布条形图', x: 120, y: 236, width: 800, height: 500,
    chartType: 'hbar', title: '意象的感官分布（教学示意）',
    categories: ['视觉', '听觉', '触觉', '嗅觉'],
    series: [{ name: '意象数量', values: [8, 4, 3, 3], color: C.tealDeep }],
    options: {
      palette: [C.tealDeep, C.cinnabar, C.gold, '#9C8B6B'],
      showLegend: false, showValues: true, showGrid: true, showAxis: true,
      yMin: 0, yMax: 10, smooth: false, valuePrefix: '', valueSuffix: ' 处',
      fontSize: 18, titleSize: 28, titleColor: C.inkDeep, textColor: C.inkSoft,
      axisColor: '#B9AB94', gridColor: '#E6DCCB', barRadius: 8,
      background: C.paperLight, radius: 18, padding: 28, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartNote = t({
    name: '图表数据说明', x: 120, y: 748, width: 800, height: 96,
    text: '数据说明：上图为教学示意，按视觉、听觉、触觉、嗅觉对诗中意象作大致归类，统计口径不同略有差异。读图时先看最长的视觉条，再横向比较其他感官，思考诗人为何要让画面“有色有声”。',
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: C.inkMuted, lineHeight: 1.55, wrap: true },
  });
  const takeawayLeft = t({
    name: '读图结论', x: 122, y: 850, width: 800, height: 44, text: '一眼看出：视觉意象为骨架，听觉、触觉、嗅觉层层点染。', padding: 0,
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 右：三张手法翻转卡片，带悬停上浮与点击翻面
  const rightHeading = t({
    name: '手法卡片小标题', x: 980, y: 210, width: 820, height: 34, text: '写法解码 · 点击卡片翻面', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  const flipDynamic = flip({
    name: '手法翻转卡 · 以动衬静', x: 980, y: 264, width: 260, height: 520, radius: 16, titleSize: 30, bodySize: 19,
    hint: '点击翻面',
    front: {
      title: '以动衬静', body: '竹喧、莲动、泉流……\n这些“动”为何让山更静？\n\n点击翻面',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '以动衬静', body: '竹喧、莲动、泉流，\n都是细微的“动”。\n它们反衬出山居的\n空寂与清幽；\n人声舟影一闪而过，\n山更显宁静悠远。',
      background: C.tealDeep, color: C.paperLight, accent: C.gold,
    },
  });
  const flipSynesthesia = flip({
    name: '手法翻转卡 · 视听结合', x: 1260, y: 264, width: 260, height: 520, radius: 16, titleSize: 30, bodySize: 19,
    hint: '点击翻面',
    front: {
      title: '视听结合', body: '有月、有松、有泉，\n也有竹喧与水声。\n\n点击翻面',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '视听结合', body: '明月、松林、清泉、\n莲叶是所见之色；\n泉流、竹喧、浣女是\n所闻之声。\n视听交织，画面\n更立体，如临其境。',
      background: C.cinnabar, color: '#FBF7EF', accent: C.gold,
    },
  });
  const flipFeel = flip({
    name: '手法翻转卡 · 情景交融', x: 1540, y: 264, width: 260, height: 520, radius: 16, titleSize: 30, bodySize: 19,
    hint: '点击翻面',
    front: {
      title: '情景交融', body: '山居之景里，\n藏着诗人怎样的心？\n\n点击翻面',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '情景交融', body: '空灵秋山映照澄明\n心境；“随意春芳歇，\n王孙自可留”借楚辞\n典故反其意而用，\n把热爱山居、归隐之志\n融于景物之中。',
      background: C.inkDeep, color: C.paperLight, accent: C.gold,
    },
  });

  const discussGroup = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 820, height: 76, radius: 14,
        fill: { type: 'solid', color: '#F2E7D2' }, stroke: { color: '#D8C7A8', width: 2 },
      }),
      icon({ name: '讨论图标', x: 20, y: 21, width: 34, height: 34, icon: 'message', color: C.cinnabarDeep, strokeWidth: 2.1 }),
      t({
        x: 68, y: 20, width: 730, height: 36, text: '想一想：若把“竹喧归浣女”改为“竹静无人语”，画面会少了什么？', padding: 0,
        style: { fontFamily: KAI, fontSize: 21, fontWeight: 600, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { name: '课堂微讨论', x: 980, y: 804, width: 820, height: 76 },
  );

  const techniqueTip = t({
    name: '手法易错提醒', x: 120, y: 896, width: 800, height: 32,
    text: '易错提醒：以动衬静不是“越动越静”，而是细微的动反衬整体的静；视听结合则让画面有光、有声、有温度。',
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  interact(senseChart, 'doubleClick', [act.audio('asset-poem-gong')]);

  add(p, deco, kicker, title, num, senseChart, chartNote, takeawayLeft, techniqueTip, rightHeading, flipDynamic, flipSynesthesia, flipFeel, discussGroup);
  addFooter(p, { prevLabel: '诗中有画', nextLabel: '主旨探究', hint: '点击卡片翻面看手法解析，双击条形图可听古风提示音，思考下方课堂微讨论' });

  // 入场：标题、图表与三张手法卡片依次展开
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(senseChart, 'chartReveal', { startMode: 'afterPrev', delay: 50, duration: 520 });
  animate(chartNote, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(takeawayLeft, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(techniqueTip, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(rightHeading, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(flipDynamic, 'card-flip', { startMode: 'afterPrev', delay: 50, duration: 560 });
  animate(flipSynesthesia, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(flipFeel, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(discussGroup, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  // 悬停反馈（hover 触发，不参与入场排布）
  animate(flipDynamic, 'hoverLift');
  animate(flipSynesthesia, 'hoverLift');
  animate(flipFeel, 'hoverLift');

  richNotes(p, {
    minutes: 5,
    script: '左侧条形图把诗中的意象按感官粗略分类：视觉意象最多，听觉、触觉、嗅觉依次点染（数据为教学示意，仅帮助理解，不是严格统计）。请学生分别从图中找出对应诗句，再依次点击三张翻转卡：以动衬静——竹喧、莲动、泉流反而让山更静；视听结合——明月松泉是画面，泉流竹喧是声音；情景交融——尾联借楚辞典故表达归隐之志。最后讨论：把“竹喧归浣女”改成“竹静无人语”，画面会失去什么？引导学生体会动态描写带来的生活气息。双击左侧条形图可以听到古风提示音，作为进入讨论的课堂信号。',
    goal: '理解“以动衬静、视听结合、情景交融”三种手法，能结合具体诗句分析其表达效果。',
    points: [
      '意象按感官分布：视觉为骨架，听觉、触觉、嗅觉层层点染（教学示意数据，不是严格统计）。',
      '以动衬静：竹喧、莲动、泉流都是细微的“动”，反衬空山的空寂清幽。',
      '视听结合：明月、松林、清泉、莲叶是所见之色，泉流、竹喧、浣女是所闻之声。',
      '情景交融：尾联借《楚辞·招隐士》典故反其意而用，把热爱山居、归隐之志融于景物。',
    ],
    question: '若把“竹喧归浣女”改为“竹静无人语”，画面会少了什么？',
    answer: '参考答案：少了先声后人的动态与生活气息，山居会显得冷清孤寂，失去了淳朴温暖的人间烟火，也无法以动衬静。',
    operation: '双击左侧条形图播放古风提示音；依次点击三张翻转卡看正反面解析并悬停观察上浮反馈；组织学生讨论右下角“课堂微讨论”。',
    transition: '读懂了手法，下一站把课堂交给学生：投出你最喜欢的一联，并听听老师的针对性点评。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 主旨探究
function buildThemePage(): Page {
  const p = page(
    'poem-theme', '主旨探究',
    { type: 'gradient', color: '#F6F0E4', color2: '#ECE1CD', angle: 150 },
    { type: 'push', duration: 480, easing: 'easeOutCubic' },
  );

  const deco = shape('ellipse', {
    name: '淡墨衬底', x: 1360, y: 110, width: 460, height: 460,
    fill: { type: 'solid', color: C.paperDeep, opacity: 0.36 },
  });
  const kicker = pageKicker('主旨探究 · THEME POLL');
  const title = pageTitle('你最喜欢哪一联？说说理由');
  const num = pageNum('08 / 11');
  const intro = t({
    name: '投票引导语', x: 120, y: 208, width: 1660, height: 40, text: '读完全诗，请选出最打动你的一联，点击按钮投票，看看对应的解读。投票后可结合“画面、声音、情感”三个角度准备发言，再听老师的针对性点评。', padding: 0,
    style: { fontFamily: KAI, fontSize: 24, fontWeight: 400, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 四联偏好投票按钮
  const voteSpecs = [
    { value: '1', label: '① 首联 · 空山新雨' },
    { value: '2', label: '② 颔联 · 明月清泉' },
    { value: '3', label: '③ 颈联 · 竹喧莲动' },
    { value: '4', label: '④ 尾联 · 春芳可留' },
  ] as const;
  const voteButtons = voteSpecs.map((spec, index) => btn({
    name: `投票按钮 · ${spec.label}`, x: 120 + index * 420, y: 274, width: 400, height: 80,
    label: spec.label, hoverEffect: 'lift',
    style: {
      background: C.paperLight, hoverBackground: '#F3E9D7', textColor: C.inkDeep,
      fontSize: 26, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 24,
    },
  }));

  const voteNow = t({
    name: '当前选择动态文本', x: 120, y: 376, width: 400, height: 36, text: '当前选择：{{vote|尚未选择}}', padding: 0,
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const voteLabel = t({
    name: '当前选择诗句动态文本', x: 520, y: 376, width: 1280, height: 36,
    text: "{{if(vote == '1', '① 首联 · 空山新雨后，天气晚来秋', if(vote == '2', '② 颔联 · 明月松间照，清泉石上流', if(vote == '3', '③ 颈联 · 竹喧归浣女，莲动下渔舟', if(vote == '4', '④ 尾联 · 随意春芳歇，王孙自可留', '点击上方按钮，选择你最喜欢的一联'))))}}",
    padding: 0,
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 400, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 四张点评卡（初始隐藏，点击按钮后显示对应一张）
  const reviewSpecs = [
    {
      icon: 'cloud', title: '① 首联 · 空山新雨后，天气晚来秋。', tag: '起笔 · 定调',
      body: '“空山”空灵幽静，“新雨”洗净尘埃；一个“秋”字点明时令，也为全诗定下清新、凉爽的基调。看似平淡，却把读者一下带进雨后秋山的画境。',
    },
    {
      icon: 'sun', title: '② 颔联 · 明月松间照，清泉石上流。', tag: '静景 · 诗画',
      body: '明月、松林、清泉、山石，四种意象一静一动、一高一低；“照”与“流”让画面有了光与声，动静相衬，正是王维“诗中有画”的典型笔法。',
    },
    {
      icon: 'leaf', title: '③ 颈联 · 竹喧归浣女，莲动下渔舟。', tag: '动景 · 生活',
      body: '“竹喧”引出浣女，“莲动”带出渔舟，先声后人、由景及人。幽静山林因此有了生活气息，也反衬出山居的安宁与淳朴。',
    },
    {
      icon: 'home', title: '④ 尾联 · 随意春芳歇，王孙自可留。', tag: '用典 · 归隐',
      body: '诗人化用《楚辞·招隐士》的语意，反其意而用之：春花尽可凋谢，山中秋色却值得留住。尾联点出归隐之志，含蓄而有余味。',
    },
  ] as const;
  const reviewCards = reviewSpecs.map((spec) => group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 1660, height: 252, radius: 16,
        fill: { type: 'solid', color: C.paperLight }, stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      shape('rect', { x: 0, y: 28, width: 8, height: 196, radius: 4, fill: { type: 'solid', color: C.cinnabar } }),
      icon({
        x: 36, y: 30, width: 56, height: 56, icon: spec.icon, color: C.cinnabarDeep, strokeWidth: 2.1,
        background: { type: 'solid', color: C.cinnabarSoft }, radius: 16,
      }),
      t({
        x: 112, y: 30, width: 1080, height: 48, text: spec.title, padding: 0,
        style: { fontFamily: KAI, fontSize: 32, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        x: 1220, y: 38, width: 400, height: 34, text: spec.tag, padding: 0,
        style: { fontFamily: SONG, fontSize: 20, fontWeight: 600, color: C.cinnabarDeep, align: 'right', valign: 'middle', letterSpacing: 1, wrap: false, lineHeight: 1.3 },
      }),
      t({
        x: 112, y: 102, width: 1460, height: 124, text: spec.body,
        style: { fontFamily: SONG, fontSize: 24, fontWeight: 400, color: C.inkSoft, lineHeight: 1.7, wrap: true },
      }),
    ],
    { name: `四联点评卡 · ${spec.tag}`, x: 120, y: 432, width: 1660, height: 252, visible: false },
  ));

  // 投票交互：写入 vote，显示对应点评卡并收起其余卡片（即时切换）
  voteButtons.forEach((button, index) => {
    const actions = [
      act.setVar('vote', voteSpecs[index].value),
      act.setVar('talk', ''),
      act.show(reviewCards[index].id, 'rise'),
      ...reviewCards.filter((_, other) => other !== index).map((card) => act.hide(card.id, 'none')),
    ];
    interact(button, 'click', actions);
    animate(button, 'pop');
  });

  // 底部：等待 + 条件分支演示
  const demoGroup = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 1660, height: 180, radius: 16,
        fill: { type: 'solid', color: '#F1E6D3' }, stroke: { color: C.border, width: 2 },
      }),
      icon({
        x: 32, y: 26, width: 48, height: 48, icon: 'lightbulb', color: '#A8772E', strokeWidth: 2.2,
        background: { type: 'solid', color: C.goldSoft }, radius: 14,
      }),
      t({
        x: 96, y: 22, width: 600, height: 40, text: '课堂互动 · 听听点评', padding: 0,
        style: { fontFamily: KAI, fontSize: 28, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        x: 96, y: 68, width: 1000, height: 30, text: '选好一联后点击右侧按钮，等待约 0.7 秒，会按当前票选给出点评。', padding: 0,
        style: { fontFamily: SONG, fontSize: 20, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
    ],
    { name: '课堂互动底卡', x: 120, y: 708, width: 1660, height: 180 },
  );
  const checkBtn = btn({
    name: '查看点评按钮（等待与分支演示）', x: 1500, y: 754, width: 240, height: 64,
    label: '看看点评', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF',
      fontSize: 24, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 24,
    },
  });
  const feedbackText = t({
    name: '教师点评动态文本', x: 160, y: 816, width: 1320, height: 48,
    text: '{{talk|选择一联后点击「看看点评」，这里会给出针对性点评。}}',
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 600, color: C.cinnabarDeep, valign: 'middle', wrap: true, lineHeight: 1.5 },
  });
  interact(checkBtn, 'click', [
    act.setVar('talk', '正在为你整理点评…'),
    act.wait(700),
    act.branch(
      when('vote', 'eq', '1'),
      [act.setVar('talk', '首联点评：起笔清新，点明时令与环境，基调舒缓明朗。')],
      [
        act.branch(
          when('vote', 'eq', '2'),
          [act.setVar('talk', '颔联点评：明月清泉，一静一动，是全诗最澄澈的画面。')],
          [
            act.branch(
              when('vote', 'eq', '3'),
              [act.setVar('talk', '颈联点评：先声后人，以生活气息反衬山居的幽静。')],
              [
                act.branch(
                  when('vote', 'eq', '4'),
                  [act.setVar('talk', '尾联点评：化用楚辞，归隐之志含蓄有余味。')],
                  [act.setVar('talk', '还没有投票：请先选择最喜欢的一联，再听听点评。')],
                ),
              ],
            ),
          ],
        ),
      ],
    ),
  ]);
  animate(checkBtn, 'pop');

  const themeTip = t({
    name: '点评说明', x: 120, y: 896, width: 1400, height: 32,
    text: '点评说明：点评为教学参考，鼓励学生从画面、声音、情感三个角度提出不同理解，只要言之有据即可。发言时先引用诗句，再说明画面或情感依据。',
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  interact(checkBtn, 'doubleClick', [act.audio('asset-poem-chime')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(
    p, deco, kicker, title, num, intro, ...voteButtons, voteNow, voteLabel,
    ...reviewCards, demoGroup, checkBtn, feedbackText, themeTip,
  );
  addFooter(p, { prevLabel: '手法赏析', nextLabel: '随堂检测', hint: '先投出你的一票，再点「看看点评」听老师怎么说；双击按钮可听提示音' });

  // 入场：标题、投票按钮与互动区依次出现
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(voteButtons[0], 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(voteButtons[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(voteButtons[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(voteButtons[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(voteNow, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(voteLabel, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(demoGroup, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(checkBtn, 'zoomIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(feedbackText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(themeTip, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });

  richNotes(p, {
    minutes: 4,
    script: '这一页把课堂交给学生：请四位同学分别代表一联，说说自己最喜欢哪一句、为什么，再点击上方按钮投票。每张点评卡会随选择即时出现，可结合“画面、声音、情感”三个角度补充。随后点击「看看点评」，按钮会先等待约 0.7 秒，再根据当前票选用条件分支给出针对性点评——这里演示了“等待”与“条件分支”两种交互动作。双击「看看点评」按钮可听课堂提示音；按 F 键可进入全屏展示。点评为教学参考，鼓励学生提出不同理解，只要言之有据即可。',
    goal: '通过投票与点评，引导学生表达对四联的理解，学会从画面、声音、情感三个角度赏析诗句。',
    points: [
      '首联起笔清新，点明时令与环境；颔联明月清泉，是全诗最澄澈的画面。',
      '颈联先声后人、由景及人，以生活气息反衬山居幽静；尾联化用楚辞，归隐之志含蓄有余味。',
      '点评卡随投票即时切换；「看看点评」先等待 0.7 秒，再用条件分支按当前票选给出针对性点评。',
      '赏析要言之有据：可以抓意象、说画面、谈声音、品情感，鼓励多元而有依据的理解。',
    ],
    question: '你最喜欢哪一联？它打动你的是画面、声音还是情感？',
    answer: '开放题：如选颔联，可答“明月松间照，清泉石上流”一静一动、有声有色，画面空明澄澈；选颈联，可答先闻竹喧再见浣女、先见莲动再知渔舟，充满生活气息。',
    operation: '点击四个投票按钮之一，观察“当前选择”动态文本与对应点评卡；点击「看看点评」触发等待与条件分支；双击按钮听提示音；按 F 全屏。',
    transition: '理解得怎么样？下面用两道随堂检测检验：一道选择题、一道名句默写。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 随堂检测
function buildQuizPage(): Page {
  const p = page(
    'poem-quiz', '随堂检测',
    { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 },
    { type: 'blinds', duration: 600, easing: 'easeInOutCubic' },
  );

  const deco = shape('ellipse', {
    name: '淡墨衬底', x: 1400, y: 110, width: 420, height: 420,
    fill: { type: 'solid', color: C.paperDeep, opacity: 0.34 },
  });
  const kicker = pageKicker('随堂检测 · QUICK CHECK');
  const title = pageTitle('当堂检测：读懂诗眼与手法');
  const num = pageNum('09 / 11');

  // 左：单项选择题（考查尾联典故与主旨）
  const quizNode = quiz({
    name: '随堂选择题 · 诗眼与主旨', x: 120, y: 220, width: 900, height: 648,
    prefix: '随堂检测 · 第 1 题', multi: false, checkMode: 'instant', variableName: 'quiz_score',
    question: '下列对《山居秋暝》的理解，不正确的一项是：',
    options: [
      { id: 'poem-quiz-a', text: '“空山新雨后”写雨后山林空灵清新，暗示山中人迹罕至。', correct: false },
      { id: 'poem-quiz-b', text: '“竹喧归浣女，莲动下渔舟”先写声响、再写人物，以动衬静。', correct: false },
      { id: 'poem-quiz-c', text: '“随意春芳歇，王孙自可留”表达了诗人对官场生活的热切向往。', correct: true },
      { id: 'poem-quiz-d', text: '全诗把明月、清泉、竹林、莲舟等意象融为一体，诗中有画。', correct: false },
    ],
    explanation: '尾联反用《楚辞·招隐士》之意：山中秋色值得王孙留居，表达归隐山居之志，并非向往官场。',
    correctText: '回答正确！你读懂了尾联“反用典故”的深意。',
    wrongText: '再想一想：尾联是在留恋山居，还是向往官场？',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      optionBg: '#F3EBDD', optionHoverBg: '#EDE0CB', accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 22, questionSize: 28, radius: 16,
    },
    shadow: cardShadow,
  });

  // 右：60 秒计时器
  const quizTimer = timer({
    name: '随堂检测 60 秒计时器', x: 1060, y: 220, width: 340, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 40, radius: 16 },
    shadow: cardShadow,
  });

  // 右上：答题提示卡
  const hintGroup = group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 380, height: 150, radius: 16,
        fill: { type: 'solid', color: '#F1E6D3' }, stroke: { color: C.border, width: 2 },
      }),
      icon({ name: '提示图标', x: 22, y: 20, width: 38, height: 38, icon: 'lightbulb', color: '#A8772E', strokeWidth: 2.2 }),
      t({
        x: 70, y: 18, width: 292, height: 40, text: '答题小提示', padding: 0,
        style: { fontFamily: KAI, fontSize: 28, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        x: 24, y: 68, width: 332, height: 72, text: '先独立完成两题，再对照解析。\n默写注意“松间照”“石上流”。',
        style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { name: '答题提示卡', x: 1420, y: 220, width: 380, height: 150 },
  );

  // 右下：颔联默写填空题
  const writeBlank = fillBlank({
    name: '名句默写填空题', x: 1060, y: 400, width: 740, height: 470,
    prefix: '随堂检测 · 第 2 题 · 名句默写',
    question: '补写出《山居秋暝》颔联的空缺部分。',
    blanks: [
      { id: 'poem-blank-1', label: '① 明月 ______，', placeholder: '填三字', answers: ['松间照'], width: 240 },
      { id: 'poem-blank-2', label: '② 清泉 ______。', placeholder: '填三字', answers: ['石上流'], width: 240 },
    ],
    explanation: '颔联为“明月松间照，清泉石上流”。“照”写月光穿过松林的静影，“流”写泉水在石上流淌的动声，动静相衬，画面澄澈。',
    correctText: '默写全对！“松间照”“石上流”已印在心里。',
    wrongText: '再想一想：上句写月光，下句写泉声。',
    variableName: 'fill_score',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      inputBg: C.paper, inputBorder: '#B9AB94', focusColor: C.cinnabar, accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 20, questionSize: 26, radius: 16,
    },
    shadow: cardShadow,
  });

  const quizReset = miniBtn({ name: '重置本页按钮', x: 1420, y: 884, width: 180, height: 46, label: '重置本页', icon: 'refresh', tone: 'ghost' });
  interact(quizReset, 'click', [act.setVar('quiz_score', ''), act.setVar('fill_score', '0'), act.resetPage()]);
  const quizFull = miniBtn({ name: '全屏展示按钮', x: 1620, y: 884, width: 180, height: 46, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  interact(quizFull, 'click', [act.fullscreen(false)]);
  const quizTip = t({
    name: '检测快捷操作提示', x: 1060, y: 890, width: 340, height: 34,
    text: '快捷操作：按 F 全屏，可随时重置作答。',
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  interact(quizTimer, 'doubleClick', [act.audio('asset-poem-gong')]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  add(p, deco, kicker, title, num, quizNode, quizTimer, hintGroup, writeBlank, quizTip, quizReset, quizFull);
  addFooter(p, { prevLabel: '主旨探究', nextLabel: '诗与远方', hint: '独立作答后点击选项与「提交检查」，查看解析；双击计时器可听提示音' });

  // 入场：题目、计时器与提示先出现（默写题含 DOM 输入层，保持常显，不加位移动画）
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(quizNode, 'zoomIn', { startMode: 'afterPrev', delay: 50, duration: 460 });
  animate(quizTimer, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 380 });
  animate(hintGroup, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });
  animate(quizTip, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(quizReset, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(quizFull, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 320 });

  richNotes(p, {
    minutes: 5,
    script: '先给学生 60 秒独立完成练习，教师可用右上角计时器计时；双击计时器可以听到古风提示音。第 1 题答案是 C：尾联化用《楚辞·招隐士》，反其意而用之，表达对山居生活的喜爱与归隐之志，并非向往官场。第 2 题默写颔联，注意“松间照”“石上流”不要写错字，提交后系统会显示解析。核对后请全班齐读颔联，体会明月、松林、清泉、山石构成的澄澈画面，并请两名学生说说“照”与“流”的表达效果。右下角「重置本页」可清空作答并重建页面，按 F 可全屏，方便投影讲评。',
    goal: '当堂检测学生对诗眼、主旨与名句默写的掌握情况，能准确辨析选项并规范默写颔联。',
    points: [
      '第 1 题选 C：尾联反用《楚辞·招隐士》之意，表达归隐山居之志，并非向往官场。',
      '“空山新雨后”写山林空灵清新；“竹喧归浣女，莲动下渔舟”先声后人、以动衬静。',
      '颔联默写为“明月松间照，清泉石上流”，“照”写月光静影，“流”写泉水动声。',
      '交代易错点：“松间照”“石上流”不要写错别字；选项判断要回到原句语境。',
    ],
    question: '尾联“随意春芳歇，王孙自可留”表达的是向往官场，还是留恋山居？为什么？',
    answer: '参考答案：留恋山居、归隐山林。诗人反用《楚辞·招隐士》“王孙兮归来，山中兮不可以久留”之意，说山中秋色同样值得王孙留下。',
    operation: '点击右上角计时器开始 60 秒倒计时；完成左侧选择题与右侧填空题；点击「重置本页」清空作答；按 F 全屏；双击计时器听提示音。',
    transition: '检测过关后，我们走出《山居秋暝》，去认识王维、孟浩然、陶渊明，也写下属于自己的山水田园。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'poem-summary', '课堂小结',
    { type: 'gradient', color: '#2B2620', color2: '#151311', angle: 140 },
    { type: 'circle', duration: 620, easing: 'easeInOutCubic' },
  );

  // 装饰：月色与山影（深色底）
  const moonHalo = shape('ellipse', {
    name: '月轮外环', x: 1410, y: 540, width: 300, height: 300,
    fill: { type: 'none', color: '#5A4F40', color2: '#5A4F40', angle: 0, opacity: 1 },
    stroke: { color: '#5A4F40', width: 3, opacity: 0.8 },
  });
  const moonGlow = shape('ellipse', {
    name: '月轮', x: 1460, y: 590, width: 200, height: 200,
    fill: { type: 'solid', color: '#3B342B', opacity: 0.95 },
  });

  const kicker = pageKicker('课堂小结 · TAKEAWAYS');
  kicker.style.color = '#D9B26E';
  const title = pageTitle('把一幅画，读成一颗心', true);
  const headerRule = shape('rect', {
    name: '标题下金线', x: 120, y: 198, width: 88, height: 4, radius: 2,
    fill: { type: 'solid', color: '#C7A05A' },
  });
  const num = pageNum('11 / 11', true);

  // 四条要点卡
  const cardSpecs = [
    {
      icon: 'image', accent: '#D9B26E', title: '意象 · 立体画卷',
      body: '明月、松林、清泉、竹林、莲舟，由高到低、由静到动，共同组成一幅清幽的秋山晚景图。读诗时先圈出意象，再给它们排好远近高低。',
    },
    {
      icon: 'layers', accent: '#A9C0BB', title: '手法 · 以动衬静',
      body: '视听结合、动静相生；以竹喧、莲动、泉流之“动”，反衬空山的幽静深远。答题时点明“以动衬静”，再引原句作证。',
    },
    {
      icon: 'heart', accent: '#E0806C', title: '情感 · 归隐之志',
      body: '尾联化用楚辞典故，写出对山居生活的热爱与从容自适的归隐情怀。“春芳歇”反衬山中秋色更值得留恋。',
    },
    {
      icon: 'book', accent: '#B9D3CD', title: '背诵 · 四联八句',
      body: '五言律诗，四联八句。抓“雨后—月照—人归—自留”的画面顺序，当堂熟读成诵。默写时注意“松间照”“石上流”等易错字。',
    },
  ] as const;
  const summaryCards = cardSpecs.map((spec, index) => group(
    [
      shape('roundRect', {
        x: 0, y: 0, width: 402, height: 330, radius: 16,
        fill: { type: 'solid', color: '#332D26' }, stroke: { color: '#5A4E40', width: 2 },
        shadow: { enabled: true, color: '#000000', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.28 },
      }),
      shape('rect', { x: 28, y: 28, width: 48, height: 5, radius: 2.5, fill: { type: 'solid', color: spec.accent } }),
      icon({
        x: 28, y: 44, width: 60, height: 60, icon: spec.icon, color: spec.accent, strokeWidth: 2,
        background: { type: 'solid', color: '#3F382F' }, radius: 16,
      }),
      t({
        x: 300, y: 42, width: 74, height: 44, text: `0${index + 1}`, padding: 0,
        style: { fontFamily: SONG, fontSize: 32, fontWeight: 700, color: '#6B5E4D', align: 'right', valign: 'middle', wrap: false, lineHeight: 1.2 },
      }),
      t({
        x: 28, y: 120, width: 346, height: 46, text: spec.title, padding: 0,
        style: { fontFamily: KAI, fontSize: 32, fontWeight: 700, color: '#F5EFE3', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        x: 28, y: 176, width: 346, height: 132, text: spec.body,
        style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: '#D6CBB9', lineHeight: 1.6, wrap: true },
      }),
    ],
    { name: `小结要点卡 ${index + 1} · ${spec.title}`, x: 120 + index * 426, y: 232, width: 402, height: 330 },
  ));

  // 金句与印章
  const quoteMark = t({
    name: '引号装饰', x: 164, y: 566, width: 100, height: 130, text: '“', padding: 0,
    style: { fontFamily: KAI, fontSize: 120, fontWeight: 700, color: '#B65545', valign: 'top', wrap: false, lineHeight: 1 },
  });
  const quoteText = t({
    name: '金句 · 诗中有画', x: 240, y: 596, width: 1000, height: 104, text: '诗中有画，画中有诗。', padding: 0,
    style: { fontFamily: KAI, fontSize: 70, fontWeight: 700, color: '#F5EFE3', letterSpacing: 6, valign: 'middle', wrap: false, lineHeight: 1.2 },
  });
  const attribution = t({
    name: '金句出处', x: 244, y: 708, width: 760, height: 40, text: '——苏轼《书摩诘蓝田烟雨图》', padding: 0,
    style: { fontFamily: SONG, fontSize: 24, fontWeight: 400, color: '#BFB3A0', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  // 条件显隐示例：只有在本课投票页做过选择时，回到小结才显示这一行回顾
  const voteRecap = t({
    name: '投票回顾条件文本', x: 244, y: 762, width: 1100, height: 36, visible: false, padding: 0,
    text: "{{if(vote == '1', '你选的是：① 首联 · 空山新雨后', if(vote == '2', '你选的是：② 颔联 · 明月松间照', if(vote == '3', '你选的是：③ 颈联 · 竹喧归浣女', if(vote == '4', '你选的是：④ 尾联 · 随意春芳歇', ''))))}}",
    style: { fontFamily: SONG, fontSize: 22, fontWeight: 600, color: '#D9B26E', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const quoteSeal = sealStamp('诗画', 1140, 588, 88, true);

  // 底部按钮
  const replay = btn({
    name: '再读一遍按钮', x: 120, y: 906, width: 286, height: 72,
    label: '再读一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#C24A3A', textColor: '#F5EFE3',
      fontSize: 26, fontWeight: 700, radius: 14, borderColor: '#D06A58', borderWidth: 0, paddingX: 28,
    },
  });
  interact(replay, 'click', [act.goto('poem-recite')]);
  animate(replay, 'pop');

  const backCover = btn({
    name: '回到封面按钮', x: 430, y: 906, width: 286, height: 72,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: '#3A332B', hoverBackground: '#4B4238', textColor: '#F5EFE3',
      fontSize: 26, fontWeight: 600, radius: 14, borderColor: '#8B7B66', borderWidth: 2, paddingX: 28,
    },
  });
  interact(backCover, 'click', [act.goto('poem-cover')]);
  animate(backCover, 'pop');

  const bottomHint = t({
    name: '结尾提示', x: 750, y: 924, width: 500, height: 36, text: '点击「再读一遍」回到朗读页，或回到封面重新开始', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: '#BFB3A0', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const homework = t({
    name: '课后作业提示', x: 244, y: 804, width: 1000, height: 82,
    text: '课后作业：① 选一联，用三五句话写一段赏析；② 为诗句配一幅简笔画；③ 有兴趣的同学比较王维《鹿柴》中“空山”的意境。写作提示：先列意象清单，再用“我仿佛看见……”开头写画面。',
    style: { fontFamily: SONG, fontSize: 21, fontWeight: 400, color: '#D6CBB9', lineHeight: 1.55, wrap: true },
  });
  const starText = t({
    name: '学习星计数动态文本', x: 1274, y: 872, width: 242, height: 30,
    text: '已点亮 {{study_stars}} 颗学习星', padding: 0,
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 600, color: '#D9B26E', align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const likeBtn = btn({
    name: '点亮学习星按钮', x: 1274, y: 906, width: 242, height: 72,
    label: '点亮学习星', icon: 'star', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: '#3A332B', hoverBackground: '#4B4238', textColor: '#F5EFE3',
      fontSize: 24, fontWeight: 600, radius: 14, borderColor: '#D9B26E', borderWidth: 2, paddingX: 20,
    },
  });
  interact(likeBtn, 'click', [act.addVar('study_stars', '1')]);
  animate(likeBtn, 'pop');
  const restartBtn = btn({
    name: '重新开始按钮', x: 1540, y: 906, width: 240, height: 72,
    label: '重新开始', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#C24A3A', textColor: '#F5EFE3',
      fontSize: 25, fontWeight: 700, radius: 14, borderColor: '#D06A58', borderWidth: 0, paddingX: 22,
    },
  });
  interact(restartBtn, 'click', [act.restart()]);
  animate(restartBtn, 'pop');
  interact(quoteSeal, 'doubleClick', [act.audio('asset-poem-gong')]);

  // 庆祝彩带：进入页面自动播放一次，覆盖整页
  const confetti = effect({
    name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.cinnabar, '#D9B26E', C.tealSoft, '#F5EFE3', '#E0806C'],
    count: 60, speed: 1, size: 0.9, loop: false, autoPlay: true,
  });

  add(
    p, moonHalo, moonGlow, kicker, title, headerRule, num, ...summaryCards,
    quoteMark, quoteText, attribution, voteRecap, quoteSeal, homework, starText, replay, backCover, likeBtn, restartBtn, bottomHint, confetti,
  );
  interact(p, 'pageEnter', [act.show(voteRecap.id, 'fade')], { condition: when('vote', 'neq', '') });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide(voteRecap.id, 'fade')]);

  // 入场：要点卡依次浮起，金句逐字写出，按钮与彩带收束
  animate(moonHalo, 'fadeIn', { startMode: 'delay', delay: 0, duration: 500 });
  animate(moonGlow, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(kicker, 'riseIn', { startMode: 'afterPrev', delay: 30, duration: 360 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 30, duration: 420 });
  animate(headerRule, 'wipeIn', { startMode: 'withPrev', delay: 0, duration: 300 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 280 });
  animate(summaryCards[0], 'riseIn', { startMode: 'afterPrev', delay: 30, duration: 300 });
  animate(summaryCards[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(summaryCards[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(summaryCards[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(quoteMark, 'fadeIn', { startMode: 'afterPrev', delay: 30, duration: 260 });
  animate(quoteText, 'typewriter', { startMode: 'withPrev', delay: 50, duration: 850 });
  animate(attribution, 'fadeIn', { startMode: 'withPrev', delay: 700, duration: 240 });
  animate(quoteSeal, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 260 });
  animate(homework, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 260 });
  animate(starText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 240 });
  animate(replay, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 280 });
  animate(backCover, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(likeBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(bottomHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 240 });

  richNotes(p, {
    minutes: 2,
    script: '用四张卡片收束全课：意象组成画卷，手法让画卷“活”起来，情感让画卷有了温度，最后落到背诵积累。请学生看着四张卡，按“山雨—明月—人归—自留”的顺序试背全诗，再齐读苏轼名句“诗中有画，画中有诗”。布置作业：选一联，用三五句话写一段赏析，或为诗句配一幅简笔画；有兴趣的同学再比较《鹿柴》中“空山”的意境。点击「再读一遍」可回到朗读页，点击「回到封面」重新开始；点击「点亮学习星」可以累加学习星，双击“诗画”印章可听古风提示音；按 F 全屏，点击空白画布可收起投票回顾。',
    goal: '梳理全课要点，熟读成诵并完成分层作业，带着“诗中有画，画中有诗”的审美体验走出课堂。',
    points: [
      '意象 · 立体画卷：明月、松林、清泉、竹林、莲舟，由高到低、由静到动，组成清幽的秋山晚景。',
      '手法 · 以动衬静：视听结合、动静相生，以竹喧、莲动、泉流之“动”反衬空山的幽静深远。',
      '情感 · 归隐之志：尾联化用楚辞典故，写出对山居生活的热爱与从容自适的归隐情怀。',
      '背诵 · 四联八句：抓“雨后—月照—人归—自留”的画面顺序，当堂熟读成诵。',
    ],
    question: '合上课本，你能按“山雨—明月—人归—自留”的顺序背出全诗吗？',
    answer: '参考：空山新雨后，天气晚来秋。明月松间照，清泉石上流。竹喧归浣女，莲动下渔舟。随意春芳歇，王孙自可留。',
    operation: '点击「再读一遍」跳到朗读页，点击「回到封面」回到第 1 页，「点亮学习星」累加 study_stars 变量，「重新开始」重置变量回到封面；双击“诗画”印章听古风提示音；按 F 全屏；点击空白画布收起投票回顾。',
    transition: '本课到此结束，愿同学们在今后的山水诗里，继续看见画、听见声、读出心。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 诵读与情感曲线
function buildEmotionPage(): Page {
  const p = page(
    'poem-emotion', '诵读与情感曲线',
    { type: 'gradient', color: '#F6F0E4', color2: '#ECE1CD', angle: 150 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('诵读与情感曲线 · VOICE & FEELING');
  const title = pageTitle('让声音跟着画面走');
  const num = pageNum('04 / 11');
  const intro = t({
    name: '诵读页导语', x: 120, y: 196, width: 1560, height: 38,
    text: '朗读四步：读准字音 → 读对停顿 → 读出节奏 → 读出情感。先拖动滑块调节语速与情感强度，再点击按钮查看朗读建议。',
    padding: 0,
    style: { fontFamily: KAI, fontSize: 23, fontWeight: 400, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左：朗读四步步骤条
  const stepLabel = sectionLabel('① 朗读四步 · 点击步骤可切换', 120, 246, 620);
  const reciteStepper = stepper({
    name: '朗读四步步骤条', x: 120, y: 282, width: 780, height: 176,
    orientation: 'horizontal', activeIndex: 1, clickable: true, variableName: 'recite_step',
    steps: [
      { id: 'poem-step-1', title: '读准字音', desc: '扫清生字词障碍', icon: 'book' },
      { id: 'poem-step-2', title: '读对停顿', desc: '二二一或二三', icon: 'alignLeft' },
      { id: 'poem-step-3', title: '读出节奏', desc: '轻重缓急有变化', icon: 'music' },
      { id: 'poem-step-4', title: '读出情感', desc: '情随景迁', icon: 'heart' },
    ],
    style: {
      accent: C.cinnabar, doneColor: C.tealDeep, lineColor: C.border, titleColor: C.inkDeep,
      descColor: C.inkSoft, cardBg: C.paperLight, borderColor: C.border,
      titleSize: 19, descSize: 15, radius: 14,
    },
    shadow: cardShadow,
  });

  // 左：语速与情感强度滑块卡
  const paceSlider = slider({
    name: '朗读语速滑块', x: 24, y: 64, width: 732, height: 104,
    label: '朗读语速', min: 1, max: 5, step: 1, value: 3, unit: '档', decimals: 0,
    showValue: true, variableName: 'read_pace', syncFromVariable: true,
    trackColor: '#E7DBC5', fillColor: C.cinnabar, thumbColor: C.gold, textColor: C.inkDeep, fontSize: 21,
  });
  const emotionSlider = slider({
    name: '情感强度滑块', x: 24, y: 170, width: 732, height: 104,
    label: '情感强度', min: 0, max: 100, step: 5, value: 60, unit: '%', decimals: 0,
    showValue: true, variableName: 'emotion_level', syncFromVariable: true,
    trackColor: '#E7DBC5', fillColor: C.tealDeep, thumbColor: C.gold, textColor: C.inkDeep, fontSize: 21,
  });
  const liveReadout = t({
    name: '语速与情感动态读数', x: 24, y: 274, width: 732, height: 30,
    text: '当前节奏：语速 {{read_pace}} 档 · 情感强度 {{emotion_level}}%', padding: 0,
    style: { fontFamily: SONG, fontSize: 21, fontWeight: 700, color: C.cinnabarDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const adviceText = t({
    name: '朗读建议动态文本', x: 24, y: 306, width: 732, height: 46,
    text: '{{emotion_advice|拖动滑块后点击下方「朗读建议」，这里会给出针对性的朗读建议。}}',
    padding: 0,
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkSoft, lineHeight: 1.45, wrap: true },
  });
  const sliderCard = group(
    [
      shape('roundRect', {
        name: '滑块卡片底板', x: 0, y: 0, width: 780, height: 360, radius: 16,
        fill: { type: 'solid', color: C.paperLight }, stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      t({
        name: '滑块卡片标题', x: 24, y: 16, width: 480, height: 36, text: '② 调节语速与情感强度', padding: 0,
        style: { fontFamily: KAI, fontSize: 26, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '滑块卡片提示', x: 420, y: 18, width: 336, height: 32, text: '拖动滑块，下方读数实时变化', padding: 0,
        style: { fontFamily: SONG, fontSize: 18, color: C.inkMuted, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      paceSlider,
      emotionSlider,
      liveReadout,
      adviceText,
    ],
    { name: '语速与情感滑块卡', x: 120, y: 474, width: 780, height: 360 },
  );

  // 左：操作按钮与提示
  const adviceBtn = btn({
    name: '朗读建议按钮', x: 120, y: 844, width: 230, height: 56,
    label: '朗读建议', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF',
      fontSize: 23, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 18,
    },
  });
  interact(adviceBtn, 'click', [
    act.setVar('emotion_advice', '正在根据你的语速和情感强度生成朗读建议…'),
    act.wait(450),
    act.branch(
      when('read_pace', 'gte', '4'),
      [act.setVar('emotion_advice', '语速偏快：五言诗句容易“赶拍”。建议把每句读成“二二一”或“二三”停顿，句尾稍作延长。')],
      [
        act.branch(
          when('emotion_level', 'gte', '70'),
          [act.setVar('emotion_advice', '情感饱满：声调可以更有起伏，但颔联“明月松间照，清泉石上流”宜收轻，读出空明澄澈。')],
          [
            act.branch(
              when('read_pace', 'lte', '2'),
              [act.setVar('emotion_advice', '语速偏慢：停顿虽稳但略显拖沓，可把颈联读得稍明快，读出浣女归来的生活气息。')],
              [act.setVar('emotion_advice', '节奏适中、情感含蓄：按四联“起—承—转—合”渐次推进，尾联放慢收束，读出从容自适。')],
            ),
          ],
        ),
      ],
    ),
  ]);
  interact(adviceBtn, 'hoverEnter', [act.show('poem-em-tip', 'fade')]);
  interact(adviceBtn, 'hoverLeave', [act.hide('poem-em-tip', 'fade')]);
  animate(adviceBtn, 'pop');

  const checkBtn = btn({
    name: '答对反馈按钮', x: 366, y: 844, width: 240, height: 56,
    label: '答对反馈', icon: 'check', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.tealDeep, hoverBackground: '#3F615C', textColor: '#FBF7EF',
      fontSize: 23, fontWeight: 700, radius: 14, borderColor: '#3F615C', borderWidth: 0, paddingX: 18,
    },
  });
  interact(checkBtn, 'click', [
    act.setVar('emotion_advice', '正在核对选择题答案…'),
    act.wait(400),
    act.branch(
      when('emotion_quiz', 'eq', 'correct'),
      [
        act.audio('asset-poem-success'),
        act.setVar('emotion_advice', '答对啦！颔联要读得轻而缓，让“明月松间照，清泉石上流”像月光一样慢慢铺开。'),
      ],
      [act.setVar('emotion_advice', '还没答对：再想想颔联写的是静景还是动景？重新选择后再来核对。')],
    ),
  ]);
  animate(checkBtn, 'pop');

  const resetBtn = btn({
    name: '重置本页按钮', x: 632, y: 844, width: 268, height: 56,
    label: '重置本页', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep,
      fontSize: 22, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 18,
    },
  });
  interact(resetBtn, 'click', [
    act.setVar('read_pace', '3'),
    act.setVar('emotion_level', '60'),
    act.setVar('emotion_advice', ''),
    act.setVar('emotion_quiz', ''),
    act.setVar('recite_step', '1'),
    act.resetPage(),
  ]);

  const emHint = t({
    name: '诵读页操作提示', x: 120, y: 906, width: 780, height: 28,
    text: '提示：按 F 全屏，按 1 返回朗读节奏，按 2 进入意象寻踪；点击空白处收起小贴士。',
    padding: 0,
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const emoTip = t({
    id: 'poem-em-tip', name: '诵读小贴士（初始隐藏）', x: 1040, y: 430, width: 560, height: 64, visible: false,
    text: '朗读小贴士：先深吸一口气再起句，句尾留一点余韵；颔联要读得轻而缓。重音落在“照”“流”“喧”“动”上，声音就有画面。',
    padding: 10, radius: 12,
    background: { type: 'solid', color: C.paperLight },
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkDeep, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });

  // 右：计时器
  const timerLabel = t({
    name: '朗读计时标题', x: 940, y: 202, width: 380, height: 30, text: '朗读计时 · 限时 30 秒', padding: 0,
    style: { fontFamily: SONG, fontSize: 21, fontWeight: 600, color: C.cinnabarDeep, letterSpacing: 1, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const readTimer = timer({
    name: '30 秒诵读计时器', x: 940, y: 240, width: 380, height: 150,
    mode: 'countdown', duration: 30, autoStart: false, showControls: true, finishedText: '时间到！停一停，回味诗意',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 40, radius: 16 },
    shadow: cardShadow,
  });

  // 右：四联朗读进度条卡
  const emProgress = progress({
    id: 'poem-em-progress', name: '四联朗读进度条', x: 22, y: 74, width: 396, height: 28,
    value: 75, orientation: 'horizontal', trackColor: '#E7DBC5', fillColor: C.cinnabar, fillColor2: C.gold,
    radius: 14, showLabel: true, labelColor: C.cinnabarDeep, fontSize: 19, labelPosition: 'right',
  });
  const progressCard = group(
    [
      shape('roundRect', {
        name: '进度卡底板', x: 0, y: 0, width: 440, height: 188, radius: 16,
        fill: { type: 'solid', color: C.paperLight }, stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      t({
        name: '进度卡标题', x: 22, y: 16, width: 300, height: 34, text: '朗读进度 · 四联推进', padding: 0,
        style: { fontFamily: KAI, fontSize: 24, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '进度目标', x: 300, y: 18, width: 118, height: 28, text: '目标 100%', padding: 0,
        style: { fontFamily: SONG, fontSize: 18, color: C.cinnabarDeep, align: 'right', valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      emProgress,
      t({
        name: '进度说明', x: 22, y: 118, width: 396, height: 56,
        text: '首联 → 颔联 → 颈联 → 尾联\n每读完一联，在心里为自己记一次节拍。', padding: 0,
        style: { fontFamily: SONG, fontSize: 18, color: C.inkSoft, lineHeight: 1.6, wrap: true },
      }),
    ],
    { name: '朗读进度卡', x: 1360, y: 202, width: 440, height: 188 },
  );

  // 右：朗读小测
  const emotionQuiz = quiz({
    id: 'poem-em-quiz', name: '朗读小测 · 颔联语气', x: 940, y: 408, width: 860, height: 512,
    prefix: '朗读小测 · 第 1 题',
    question: '朗读颔联“明月松间照，清泉石上流”时，应该怎样读？',
    options: [
      { id: 'poem-em-opt-a', text: '急促高亢，读出奔放豪迈之情', correct: false },
      { id: 'poem-em-opt-b', text: '轻缓柔和，读出空明澄澈之境', correct: true },
      { id: 'poem-em-opt-c', text: '低沉哀伤，读出漂泊孤独之苦', correct: false },
      { id: 'poem-em-opt-d', text: '跳跃欢快，读出孩童嬉戏之趣', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'emotion_quiz',
    explanation: '颔联写月照松林、泉流石上，画面空明澄澈，应以轻缓柔和的语调读出以动衬静的禅意。',
    correctText: '回答正确！轻缓柔和，才有月照泉流之境。',
    wrongText: '再想一想：这两句是静景还是动景？画面是明亮还是凄清？',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      optionBg: '#F3EBDD', optionHoverBg: '#EDE0CB', accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 20, questionSize: 25, radius: 16,
    },
    shadow: cardShadow,
  });

  add(
    p, kicker, title, num, intro, stepLabel, reciteStepper, sliderCard,
    adviceBtn, checkBtn, resetBtn, emHint, timerLabel, readTimer, progressCard, emotionQuiz, emoTip,
  );
  addFooter(p, { prevLabel: '朗读节奏', nextLabel: '意象寻踪', hint: '拖动滑块调节语速与情感强度，点「朗读建议」查看建议；按 F 全屏' });

  // 页面级交互：进入自动编排、快捷键与空白点击重置显隐
  interact(p, 'pageEnter', [
    act.wait(160),
    act.setVar('recite_step', '1'),
    act.wait(240),
    act.setVar('emotion_advice', '欢迎来到诵读环节：先点「朗读四步」，再拖动滑块调整语速与情感强度。'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('poem-recite')], { key: '1' });
  interact(p, 'keyDown', [act.goto('poem-imagery')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('poem-em-tip', 'fade'), act.setVar('emotion_advice', '')]);

  // 入场：标题 → 步骤条 → 滑块卡 → 按钮与右侧工具 → 小测
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(stepLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(reciteStepper, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 420 });
  animate(sliderCard, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(adviceBtn, 'zoomIn', { startMode: 'afterPrev', delay: 60, duration: 320 });
  animate(checkBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(resetBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(emHint, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 280 });
  animate(timerLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(readTimer, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(progressCard, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 400 });
  animate(emProgress, 'barFill', { startMode: 'delay', delay: 1500, duration: 900 });
  animate(emotionQuiz, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 460 });

  richNotes(p, {
    minutes: 5,
    script: '这一页把“读准”推进到“读情”。先看左侧朗读四步步骤条，点击步骤可以切换“读准字音、读对停顿、读出节奏、读出情感”。再请学生拖动“朗读语速”滑块（1—5 档）和“情感强度”滑块（0—100%），观察动态读数“语速 {{read_pace}} 档 · 情感强度 {{emotion_level}}%”。点击「朗读建议」，系统先等待片刻，再用条件分支按语速与情感强度给出不同建议；点击右上角计时器进行 30 秒诵读；完成右侧朗读小测（答案 B：轻缓柔和），再点「答对反馈」核对，答对会响起成功提示音。按 F 全屏，按 1 回朗读节奏，按 2 进意象寻踪。',
    goal: '能借助步骤条与滑块把语速、情感强度外显为可控的朗读变量，并按四联内容调整朗读语气。',
    points: [
      '朗读四步：读准字音 → 读对停顿 → 读出节奏 → 读出情感，四步层层递进。',
      '语速 1—5 档：3 档适中；4 档以上偏快，容易“赶拍”，需要加强“二二一”停顿。',
      '情感强度 0—100%：60% 左右含蓄适中；70% 以上情感饱满，但颔联仍需收轻，读出空明澄澈。',
      '朗读小测答案 B：颔联“明月松间照，清泉石上流”应以轻缓柔和的语调读出，以动衬静。',
    ],
    question: '如果把朗读语速调到 4 档以上，五言律诗最容易出现什么问题？你会怎样调整？',
    answer: '参考答案：容易赶拍、吞字，破坏“二二一”或“二三”停顿；应放慢语速，在每句末字稍作延长，并把颔联读得轻缓。',
    operation: '点击步骤条切换四步；拖动两个滑块观察动态读数；点击「朗读建议」触发等待与多层条件分支；点击「答对反馈」按 emotion_quiz 判断并播放成功提示音；点击「重置本页」恢复初值并重建页面；按 F 全屏、按 1/2 快捷跳转；点击空白处收起小贴士并清空建议。',
    transition: '有了语速和情感的意识，我们再到诗中的山居秋暝里寻找具体的意象。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 意象与画面：诗中有画
function buildPaintingPage(): Page {
  const p = page(
    'poem-painting', '意象与画面：诗中有画',
    { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 152 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('意象与画面 · POETRY IN PAINTING');
  const title = pageTitle('诗中有画：为意象找到画面与情感');
  const num = pageNum('06 / 11');
  const intro = t({
    name: '诗画页导语', x: 120, y: 196, width: 1680, height: 38,
    text: '王维的山水诗像一幅徐徐展开的画卷：每一种意象都有色彩、有声音，也有情感。点击画面红点找意象，再完成配对与翻转卡。注意画面中的远近、明暗与动静。',
    padding: 0,
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 400, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左：意境 SVG 插画与五个意象热点
  const sceneLabel = sectionLabel('① 诗中有画 · 意境图：点击画面红点，唤醒诗中的意象', 120, 240, 880);
  const sceneImage = img({
    id: 'poem-paint-image', name: '山居秋暝意境图（原创 SVG）', x: 120, y: 276, width: 880, height: 520,
    assetId: 'asset-poem-landscape', fit: 'contain', radius: 18,
    border: { color: C.border, width: 2, opacity: 1 },
    alt: '山居秋暝意境图：远山、明月、松林、清泉、山居与竹影，图上标注空山新雨、明月松间照、清泉石上流与竹喧。',
  });
  const hsEmpty = hotspot({
    name: '热点 · 空山', x: 526, y: 512, width: 48, height: 48, label: '空山', labelPosition: 'right',
    color: C.cinnabar, labelColor: '#FBF7EF', pulse: true, tipWidth: 340,
    tip: '空山：并非荒无人烟，而是山林空灵、远离尘嚣。新雨过后，山色更清、空气更润，映照诗人澄明的心境。',
  });
  const hsMoonPaint = hotspot({
    name: '热点 · 明月', x: 800, y: 364, width: 48, height: 48, label: '明月', labelPosition: 'bottom',
    color: '#B88A3E', labelColor: '#FBF7EF', pulse: true, tipWidth: 340,
    tip: '明月：清辉穿过松林洒落山间。月之皎洁与松之高洁相互映照，营造出空明澄净、宁静高远的意境。',
  });
  const hsPinePaint = hotspot({
    name: '热点 · 松林', x: 332, y: 652, width: 48, height: 48, label: '松林', labelPosition: 'right',
    color: C.tealDeep, labelColor: '#FBF7EF', pulse: true, tipWidth: 340,
    tip: '松林：松树挺拔常青，象征高洁坚贞。月光透过松枝形成斑驳光影，画面静中有动、清幽深邃。',
  });
  const hsSpringPaint = hotspot({
    name: '热点 · 清泉', x: 636, y: 746, width: 48, height: 48, label: '清泉', labelPosition: 'top',
    color: C.teal, labelColor: '#FBF7EF', pulse: true, tipWidth: 340,
    tip: '清泉：泉水在石上淙淙流淌，既写水之澄澈，也写水声之清脆；一“流”字化静为动，更显山林幽静。',
  });
  const hsBambooPaint = hotspot({
    name: '热点 · 竹喧', x: 914, y: 652, width: 48, height: 48, label: '竹喧', labelPosition: 'left',
    color: '#5E7B5F', labelColor: '#FBF7EF', pulse: true, tipWidth: 340,
    tip: '竹喧：先闻竹林沙沙作响，再见浣女归来。竹喧让幽静山居有了生活的声响与温度，是以动衬静的妙笔。',
  });
  interact(hsEmpty, 'click', [act.setVar('painting_focus', '空山')]);
  interact(hsMoonPaint, 'click', [act.setVar('painting_focus', '明月')]);
  interact(hsPinePaint, 'click', [act.setVar('painting_focus', '松林')]);
  interact(hsSpringPaint, 'click', [act.setVar('painting_focus', '清泉')]);
  interact(hsBambooPaint, 'click', [act.setVar('painting_focus', '竹喧')]);

  const focusBar = t({
    name: '当前意象动态栏', x: 120, y: 806, width: 880, height: 44,
    text: '当前意象：{{painting_focus|点击画面上的红点，逐一唤醒诗中的意象}} · 可双击画面切换注记', padding: 10, radius: 12,
    background: { type: 'solid', color: '#F1E7D5' },
    style: { fontFamily: SONG, fontSize: 21, fontWeight: 600, color: C.cinnabarDeep, align: 'center', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const noteLine = t({
    name: '画中诗注记动态文本', x: 120, y: 856, width: 880, height: 28,
    text: '{{painting_note|双击画面或「聆听提示音」按钮，可切换「画中诗」注记；点击空白处可清空。}}', padding: 0,
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const paintTip = t({
    id: 'poem-paint-tip', name: '意境图操作小贴士（初始隐藏）', x: 636, y: 286, width: 344, height: 76, visible: false,
    text: '点击听古风锣声；双击听课堂提示音，并切换「画中诗」注记。悬停可查看提示。',
    padding: 10, radius: 12,
    background: { type: 'solid', color: C.paperLight },
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkDeep, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });

  const paintAudioBtn = miniBtn({ name: '聆听提示音按钮', x: 120, y: 890, width: 240, height: 44, label: '聆听提示音', icon: 'music', tone: 'cinnabar' });
  paintAudioBtn.style.fontSize = 20;
  const paintAudioPress = animate(paintAudioBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 280 });
  const toggleNoteActions: Action[] = [
    act.branch(
      when('painting_note', 'eq', ''),
      [act.setVar('painting_note', '画中诗：明月松间照，清泉石上流——一静一动，声色相生，空明澄澈。')],
      [act.setVar('painting_note', '')],
    ),
  ];
  interact(paintAudioBtn, 'click', [act.audio('asset-poem-gong')]);
  interact(paintAudioBtn, 'doubleClick', [act.audio('asset-poem-chime'), ...toggleNoteActions]);
  interact(paintAudioBtn, 'hoverEnter', [act.show('poem-paint-tip', 'fade')]);
  interact(paintAudioBtn, 'hoverLeave', [act.hide('poem-paint-tip', 'fade')]);
  interact(paintAudioBtn, 'pressDown', [act.play(paintAudioBtn.id, paintAudioPress.id)]);
  interact(paintAudioBtn, 'pressUp', [act.stop(paintAudioBtn.id, paintAudioPress.id, true)]);
  animate(paintAudioBtn, 'pop');

  const paintResetBtn = miniBtn({ name: '重置本页按钮', x: 376, y: 890, width: 190, height: 44, label: '重置本页', icon: 'refresh', tone: 'ghost' });
  paintResetBtn.style.fontSize = 20;
  interact(paintResetBtn, 'click', [
    act.setVar('painting_focus', ''),
    act.setVar('painting_note', ''),
    act.setVar('paint_match', ''),
    act.resetPage(),
  ]);
  const paintFullBtn = miniBtn({ name: '全屏展示按钮', x: 582, y: 890, width: 190, height: 44, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  paintFullBtn.style.fontSize = 20;
  interact(paintFullBtn, 'click', [act.fullscreen(false)]);
  const paintHint = t({
    name: '诗画页快捷提示', x: 788, y: 894, width: 212, height: 36,
    text: '按 F 全屏 · 按 1/2 跳页', padding: 0,
    style: { fontFamily: SONG, fontSize: 17, fontWeight: 500, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  interact(sceneImage, 'doubleClick', [act.audio('asset-poem-chime'), ...toggleNoteActions]);

  // 右：连线配对 + 画中诗翻转卡
  const pairLabel = sectionLabel('② 连线配对：把意象与画面、情感连起来', 1040, 240, 760);
  const paintMatch = matching({
    name: '意象与画面情感连线配对', x: 1040, y: 276, width: 760, height: 408,
    prompt: '连线配对：把意象与它唤起的画面、情感连起来',
    leftTitle: '意象', rightTitle: '画面与情感',
    pairs: [
      { id: 'poem-pair-1', left: '空山', right: '空灵幽静，雨后清新' },
      { id: 'poem-pair-2', left: '明月', right: '皎洁高远，松间清辉' },
      { id: 'poem-pair-3', left: '清泉', right: '澄澈灵动，石上淙淙' },
      { id: 'poem-pair-4', left: '竹喧', right: '浣女归来，生活气息' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'paint_match',
    explanation: '空山写环境空灵，明月与清泉写静景澄澈，竹喧写人物活动与生活气息——意象不同，唤起的画面与情感也各有侧重。',
    correctText: '配对全部正确！意象与画面、情感一一对应。',
    wrongText: '还有意象没连对，再想想它唤起的画面和情感。',
    style: {
      promptColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      activeColor: '#F0D9D3', correctColor: '#3F7A5A', wrongColor: C.cinnabar, accent: C.cinnabar,
      fontSize: 20, radius: 16,
    },
    shadow: cardShadow,
  });

  const flipLabel = sectionLabel('③ 画中诗翻转卡：点击翻面，读出动静之美', 1040, 694, 760);
  const paintFlip1 = flip({
    name: '画中诗翻转卡 · 静景', x: 1040, y: 730, width: 370, height: 188, radius: 16, titleSize: 23, bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '画中诗 · 静景', body: '“明月松间照，清泉石上流”\n一静一动，画面为何如此澄澈？点击翻面。',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '静景 · 明月清泉', body: '月照松间，泉流石上：一高一低、一静一动，有色有声，构成全诗最明净的画面。',
      background: C.tealDeep, color: C.paperLight, accent: C.gold,
    },
  });
  const paintFlip2 = flip({
    name: '画中诗翻转卡 · 动景', x: 1430, y: 730, width: 370, height: 188, radius: 16, titleSize: 23, bodySize: 15,
    hint: '点击翻面',
    front: {
      title: '画中诗 · 动景', body: '“竹喧归浣女，莲动下渔舟”\n先闻其声，还是先见其人？点击翻面。',
      background: C.paperLight, color: C.inkDeep, accent: C.cinnabar,
    },
    back: {
      title: '动景 · 竹喧莲动', body: '先闻竹喧，再见浣女；先见莲动，方知渔舟。细微的动，让幽静山居充满生活气息。',
      background: C.cinnabar, color: '#FBF7EF', accent: C.gold,
    },
  });
  animate(paintFlip1, 'hoverLift');
  animate(paintFlip2, 'hoverLift');

  add(
    p, kicker, title, num, intro, sceneLabel, sceneImage,
    hsEmpty, hsMoonPaint, hsPinePaint, hsSpringPaint, hsBambooPaint,
    focusBar, noteLine, paintAudioBtn, paintResetBtn, paintFullBtn, paintHint, paintTip,
    pairLabel, paintMatch, flipLabel, paintFlip1, paintFlip2,
  );
  addFooter(p, { prevLabel: '意象寻踪', nextLabel: '手法赏析', hint: '点击红点与连线配对，双击画面切换画中诗注记；按 F 全屏' });

  // 页面级交互：快捷键与空白点击重置显隐
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('poem-imagery')], { key: '1' });
  interact(p, 'keyDown', [act.goto('poem-technique')], { key: '2' });
  interact(p, 'backgroundClick', [
    act.hide('poem-paint-tip', 'fade'),
    act.setVar('painting_focus', ''),
    act.setVar('painting_note', ''),
  ]);

  // 入场：标题 → 意境图 → 热点 → 动态栏与按钮 → 配对与翻转卡
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(sceneLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(sceneImage, 'zoomIn', { startMode: 'afterPrev', delay: 50, duration: 500 });
  animate(hsEmpty, 'zoomIn', { startMode: 'withPrev', delay: 160, duration: 320 });
  animate(hsMoonPaint, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsPinePaint, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsSpringPaint, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsBambooPaint, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(focusBar, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 320 });
  animate(noteLine, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(paintAudioBtn, 'riseIn', { startMode: 'afterPrev', delay: 60, duration: 320 });
  animate(paintResetBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(paintFullBtn, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(paintHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(pairLabel, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(paintMatch, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(flipLabel, 'fadeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(paintFlip1, 'card-flip', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(paintFlip2, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 440 });

  richNotes(p, {
    minutes: 5,
    script: '先看左侧原创意境图：远山、明月、松林、清泉、山居与竹影，把《山居秋暝》的四联画面收进同一幅画。请学生依次点击“空山、明月、松林、清泉、竹喧”五个红点，说出对应诗句与画面感受，下方“当前意象”会同步记录。然后完成右侧连线配对：空山—空灵幽静，明月—皎洁高远，清泉—澄澈灵动，竹喧—浣女归来；配对后可读解析。最后点击两张“画中诗”翻转卡，比较静景与动景的写法；双击画面或「聆听提示音」按钮，可以切换“画中诗”注记，按 F 全屏，按 1 回意象寻踪，按 2 进手法赏析。',
    goal: '借助原创意境图与连线配对，把意象、画面与情感建立对应关系，体会“诗中有画”的构图与动静之美。',
    points: [
      '意境图中的空山、明月、松林、清泉、竹喧五个意象，分别对应诗句与不同画面。',
      '连线配对：空山—空灵幽静，明月—皎洁高远，清泉—澄澈灵动，竹喧—浣女归来。',
      '静景卡“明月松间照，清泉石上流”一高一低、一静一动，是全诗最明净的画面。',
      '动景卡“竹喧归浣女，莲动下渔舟”先声后人、先见莲动方知渔舟，细微的动让山居更有生活气息。',
    ],
    question: '如果把“明月松间照，清泉石上流”改成“明月当空照，清泉缓缓流”，画面会少了什么？',
    answer: '参考答案：少了“松间”的斑驳光影与“石上”的清脆声响，画面失去层次与声音，也不如原句凝练、有动感。',
    operation: '点击五个意象红点；完成连线配对；点击翻转卡翻面；双击意境图或「聆听提示音」按钮切换画中诗注记并听课堂提示音；点击「聆听提示音」听古风锣声；悬停查看小贴士；按 F 全屏、按 1/2 跳页；点击空白处收起提示并清空当前意象。',
    transition: '意象与画面已经就位，下一站我们回到全诗，从语言手法角度读出“以动衬静、视听交融”。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 诗与远方：王维与山水田园
function buildDistantPage(): Page {
  const p = page(
    'poem-distant', '诗与远方：王维与山水田园',
    { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 154 },
    { type: 'slideDown', duration: 520, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('诗与远方 · POET & IMMERSION');
  const title = pageTitle('走进王维的山水田园，也写下你的诗');
  const num = pageNum('10 / 11');
  const intro = t({
    name: '诗与远方导语', x: 120, y: 196, width: 1680, height: 38,
    text: '从一首诗出发，认识山水田园诗派；再把名句迁移到自己的表达里，写下属于你的“诗与远方”。先在表格中比较三位诗人，再完成默写、排序与分层写作。',
    padding: 0,
    style: { fontFamily: KAI, fontSize: 22, fontWeight: 400, color: C.inkSoft, valign: 'middle', wrap: false, lineHeight: 1.35 },
  });

  // 左：王维诗意图 SVG + 诗人身份卡
  const distantImage = img({
    id: 'poem-distant-image', name: '王维诗意图与意象卡片（原创 SVG）', x: 120, y: 236, width: 300, height: 178,
    assetId: 'asset-poem-card', fit: 'contain', radius: 16,
    border: { color: C.border, width: 2, opacity: 1 },
    alt: '王维诗意图与意象卡片：左侧是《山居秋暝》诗卷与“诗中有画”题字，右侧是明月松间、空山新雨、清泉石上流、竹喧莲动四幅意象小窗。',
  });
  const poetCard = group(
    [
      shape('roundRect', {
        name: '诗人卡底板', x: 0, y: 0, width: 464, height: 178, radius: 16,
        fill: { type: 'solid', color: C.paperLight }, stroke: { color: C.border, width: 2 }, shadow: cardShadow,
      }),
      icon({ name: '诗人图标', x: 20, y: 16, width: 40, height: 40, icon: 'user', color: C.tealDeep, strokeWidth: 2, background: { type: 'solid', color: C.tealPale }, radius: 12 }),
      t({
        name: '诗人卡标题', x: 72, y: 16, width: 370, height: 36, text: '王维 · 山水田园诗派', padding: 0,
        style: { fontFamily: KAI, fontSize: 25, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '诗人卡正文', x: 24, y: 62, width: 416, height: 104,
        text: '字摩诘，号摩诘居士，后世称“诗佛”。\n与孟浩然并称“王孟”，同为盛唐山水田园诗派代表。\n苏轼评：“味摩诘之诗，诗中有画；观摩诘之画，画中有诗。”',
        padding: 0,
        style: { fontFamily: SONG, fontSize: 17, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true },
      }),
    ],
    { name: '王维身份卡（诗与远方）', x: 436, y: 236, width: 464, height: 178 },
  );

  // 左：诗人对比表格
  const poetTable = table({
    name: '山水田园诗人对比表', x: 120, y: 428, width: 780, height: 208,
    columns: ['诗人', '称号 / 流派', '代表名句', '风格关键词'],
    rows: [
      ['王维', '“诗佛” · 山水田园', '明月松间照，清泉石上流', '诗中有画，空灵澄澈'],
      ['孟浩然', '与王维并称“王孟”', '绿树村边合，青山郭外斜', '清淡自然，田园气息'],
      ['陶渊明', '田园诗开山者', '采菊东篱下，悠然见南山', '质朴冲淡，归隐情怀'],
    ],
    columnWeights: [0.8, 1.6, 2.2, 1.6],
    style: {
      headerBg: C.cinnabar, headerColor: '#FBF7EF', rowBg: C.paperLight, altRowBg: '#F3EBDD',
      borderColor: C.border, borderWidth: 1, textColor: C.inkDeep, fontSize: 19, headerFontSize: 19,
      paddingX: 14, rowHeight: 50, headerHeight: 44, radius: 14, align: 'center',
    },
    shadow: cardShadow,
  });
  const tableNote = t({
    name: '诗人对比表说明', x: 120, y: 640, width: 780, height: 26,
    text: '表格为教学归纳与示例整理：三位诗人的代表名句与风格关键词，便于比较山水田园一脉。',
    padding: 0,
    style: { fontFamily: SONG, fontSize: 17, fontWeight: 400, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 左：迁移写作与分层作业卡 + 隐藏写作支架卡
  const taskCard = group(
    [
      shape('roundRect', {
        name: '作业卡底板', x: 0, y: 0, width: 780, height: 126, radius: 16,
        fill: { type: 'solid', color: '#F1E6D3' }, stroke: { color: C.border, width: 2 },
      }),
      icon({ name: '作业图标', x: 20, y: 16, width: 36, height: 36, icon: 'lightbulb', color: '#A8772E', strokeWidth: 2.1, background: { type: 'solid', color: C.goldSoft }, radius: 12 }),
      t({
        name: '作业卡标题', x: 68, y: 14, width: 520, height: 34, text: '诗与远方 · 迁移写作与分层作业', padding: 0,
        style: { fontFamily: KAI, fontSize: 24, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '作业卡正文', x: 68, y: 52, width: 690, height: 64,
        text: '基础：背诵并默写全诗，标出四联停顿；\n提升：选一联写 80 字赏析；拓展：读《鹿柴》，比较两首“空山”的意境。',
        padding: 0,
        style: { fontFamily: SONG, fontSize: 18, fontWeight: 400, color: C.inkSoft, lineHeight: 1.5, wrap: true },
      }),
    ],
    { name: '迁移写作与分层作业卡', x: 120, y: 678, width: 780, height: 126 },
  );
  const extraCard = group(
    [
      shape('roundRect', {
        name: '写作支架底板', x: 0, y: 0, width: 780, height: 126, radius: 16,
        fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.tealDeep, width: 2 },
      }),
      icon({ name: '写作支架图标', x: 20, y: 16, width: 36, height: 36, icon: 'edit', color: C.tealDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBF7EF' }, radius: 12 }),
      t({
        name: '写作支架标题', x: 68, y: 14, width: 520, height: 34, text: '写作支架 · 把诗句变成自己的画面', padding: 0,
        style: { fontFamily: KAI, fontSize: 24, fontWeight: 700, color: C.inkDeep, valign: 'middle', wrap: false, lineHeight: 1.3 },
      }),
      t({
        name: '写作支架正文', x: 68, y: 52, width: 690, height: 64,
        text: '① 抓意象：选 2—3 个意象（明月、松林、清泉、竹林）；② 加感官：写颜色、声音与触感；③ 融情感：把安宁、自在或归隐之情放进景物。',
        padding: 0,
        style: { fontFamily: SONG, fontSize: 18, fontWeight: 400, color: C.inkDeep, lineHeight: 1.5, wrap: true },
      }),
    ],
    { id: 'poem-distant-extra', name: '写作支架卡（初始隐藏）', x: 120, y: 678, width: 780, height: 126, visible: false },
  );

  const distantTip = t({
    id: 'poem-distant-tip', name: '诗与远方操作小贴士（初始隐藏）', x: 456, y: 252, width: 424, height: 68, visible: false,
    text: '提示：点击「延伸阅读」打开古诗文网；按 F 全屏；双击画面可显示写作支架。',
    padding: 10, radius: 12,
    background: { type: 'solid', color: C.paperLight },
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkDeep, lineHeight: 1.45, wrap: true, valign: 'middle' },
  });

  // 左：功能按钮与提示
  const readBtn = miniBtn({ name: '延伸阅读按钮', x: 120, y: 818, width: 200, height: 54, label: '延伸阅读', icon: 'book', tone: 'cinnabar' });
  readBtn.style.fontSize = 21;
  interact(readBtn, 'click', [act.url('https://www.gushiwen.cn/', true)]);
  interact(readBtn, 'hoverEnter', [act.show('poem-distant-tip', 'fade')]);
  interact(readBtn, 'hoverLeave', [act.hide('poem-distant-tip', 'fade')]);

  const distantAudioBtn = miniBtn({ name: '播放提示音按钮', x: 332, y: 818, width: 190, height: 54, label: '播放提示音', icon: 'music', tone: 'teal' });
  distantAudioBtn.style.fontSize = 20;
  const distantAudioPress = animate(distantAudioBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 280 });
  interact(distantAudioBtn, 'click', [act.audio('asset-poem-gong')]);
  interact(distantAudioBtn, 'doubleClick', [act.audio('asset-poem-chime')]);
  interact(distantAudioBtn, 'hoverEnter', [act.show('poem-distant-tip', 'fade')]);
  interact(distantAudioBtn, 'hoverLeave', [act.hide('poem-distant-tip', 'fade')]);
  interact(distantAudioBtn, 'pressDown', [act.play(distantAudioBtn.id, distantAudioPress.id)]);
  interact(distantAudioBtn, 'pressUp', [act.stop(distantAudioBtn.id, distantAudioPress.id, true)]);
  animate(distantAudioBtn, 'pop');

  const distantStopBtn = miniBtn({ name: '停止提示音按钮', x: 534, y: 818, width: 170, height: 54, label: '停止提示音', icon: 'stop', tone: 'ghost' });
  distantStopBtn.style.fontSize = 19;
  interact(distantStopBtn, 'click', [act.stopAudio()]);

  const distantToggleBtn = miniBtn({ name: '切换写作支架按钮', x: 716, y: 818, width: 184, height: 54, label: '切换支架', icon: 'layers', tone: 'ghost' });
  distantToggleBtn.style.fontSize = 20;
  interact(distantToggleBtn, 'click', [act.toggleVar('extra_open'), act.toggle('poem-distant-extra', 'rise')]);

  const distantHint = t({
    name: '诗与远方操作提示', x: 120, y: 884, width: 560, height: 34,
    text: '双击画面显示写作支架；按 F 全屏，按 1 回检测，按 2 到小结。',
    padding: 0,
    style: { fontFamily: SONG, fontSize: 18, fontWeight: 500, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const distantFullBtn = miniBtn({ name: '全屏展示按钮', x: 700, y: 876, width: 200, height: 46, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  distantFullBtn.style.fontSize = 20;
  interact(distantFullBtn, 'click', [act.fullscreen(false)]);

  interact(distantImage, 'doubleClick', [act.audio('asset-poem-gong'), act.show('poem-distant-extra', 'rise')]);

  // 右：迁移默写填空题 + 画面推进排序
  const transferBlank = fillBlank({
    id: 'poem-transfer-blank', name: '名句迁移默写填空题', x: 920, y: 236, width: 880, height: 392,
    prefix: '迁移默写 · 王维山水诗名句',
    question: '从王维的山水诗中迁移名句，补全下面的对句。',
    blanks: [
      { id: 'poem-transfer-1', label: '① 空山不见人，但闻 ______。（《鹿柴》）', placeholder: '填三字', answers: ['人语响'], width: 190 },
      { id: 'poem-transfer-2', label: '② 深林人不知，明月 ______。（《竹里馆》）', placeholder: '填三字', answers: ['来相照'], width: 190 },
      { id: 'poem-transfer-3', label: '③ 明月松间照，清泉 ______。（《山居秋暝》）', placeholder: '填三字', answers: ['石上流'], width: 190 },
    ],
    explanation: '《鹿柴》“空山不见人，但闻人语响”以声衬静；《竹里馆》“深林人不知，明月来相照”写独处清幽；《山居秋暝》“清泉石上流”以动写静。',
    correctText: '迁移默写全对！王维的“空山”与“明月”已走进你的积累。',
    wrongText: '再对照原句想一想：注意“人语响”“来相照”“石上流”。',
    variableName: 'transfer_score',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      inputBg: C.paper, inputBorder: '#B9AB94', focusColor: C.cinnabar, accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 19, questionSize: 24, radius: 16,
    },
    shadow: cardShadow,
  });

  const orderSort = sortable({
    id: 'poem-order-sort', name: '诗句画面推进拖拽排序', x: 920, y: 644, width: 880, height: 284,
    prompt: '把《山居秋暝》的画面推进顺序排好：从“起笔”到“收束”。',
    items: [
      { id: 'poem-sort-1', text: '起笔 · 空山新雨' },
      { id: 'poem-sort-2', text: '承接 · 明月清泉' },
      { id: 'poem-sort-3', text: '转折 · 竹喧莲动' },
      { id: 'poem-sort-4', text: '收束 · 春芳可留' },
    ],
    correctOrder: ['poem-sort-1', 'poem-sort-2', 'poem-sort-3', 'poem-sort-4'],
    orientation: 'horizontal', shuffle: true, variableName: 'poem_order',
    explanation: '四联按“起笔点题—静景铺展—人物入画—收束言志”推进：先写雨后空山，再写明月清泉，接着竹喧莲动，最后以“王孙自可留”点出归隐之志。',
    correctText: '排序正确！四联的画面推进一清二楚。',
    wrongText: '顺序还不对：先写雨后空山，再写静景与人物，最后收束言志。',
    style: {
      promptColor: C.inkDeep, itemBg: '#FBF7EF', itemBorder: C.border, itemTextColor: C.inkDeep,
      activeBg: '#F0D9D3', activeBorder: C.cinnabar, correctColor: '#3F7A5A', wrongColor: C.cinnabar,
      accent: C.cinnabar, fontSize: 18, radius: 14,
    },
    shadow: cardShadow,
  });

  add(
    p, kicker, title, num, intro, distantImage, poetCard, poetTable, tableNote,
    taskCard, extraCard, readBtn, distantAudioBtn, distantStopBtn, distantToggleBtn,
    distantHint, distantFullBtn, distantTip, transferBlank, orderSort,
  );
  addFooter(p, { prevLabel: '随堂检测', nextLabel: '课堂小结', hint: '完成表格、排序与迁移默写，再进入课堂小结；按 F 全屏' });

  // 页面级交互：进入自动编排、快捷键与空白点击重置显隐
  interact(p, 'pageEnter', [
    act.wait(200),
    act.hide('poem-distant-extra', 'none'),
    act.setVar('extra_open', '0'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('poem-quiz')], { key: '1' });
  interact(p, 'keyDown', [act.goto('poem-summary')], { key: '2' });
  interact(p, 'backgroundClick', [act.hide('poem-distant-extra', 'fade'), act.setVar('extra_open', '0')]);

  // 入场：标题 → 诗意图与身份卡 → 表格 → 作业卡与按钮 → 迁移默写与排序
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(distantImage, 'zoomIn', { startMode: 'afterPrev', delay: 50, duration: 420 });
  animate(poetCard, 'riseIn', { startMode: 'afterPrev', delay: 60, duration: 420 });
  animate(poetTable, 'slideInLeft', { startMode: 'afterPrev', delay: 60, duration: 460 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(taskCard, 'riseIn', { startMode: 'afterPrev', delay: 60, duration: 380 });
  animate(readBtn, 'zoomIn', { startMode: 'afterPrev', delay: 60, duration: 300 });
  animate(distantAudioBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(distantStopBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(distantToggleBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(distantHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 260 });
  animate(distantFullBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(transferBlank, 'zoomIn', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(orderSort, 'slideInRight', { startMode: 'afterPrev', delay: 80, duration: 460 });

  richNotes(p, {
    minutes: 4,
    script: '先看左上的王维诗意图与身份卡，再读诗人对比表（教学归纳）：王维“诗佛”，与孟浩然并称“王孟”，同为盛唐山水田园诗派代表；陶渊明是田园诗开山者。右侧迁移默写请学生补全三句王维山水诗名句：“人语响”“来相照”“石上流”；再完成“四联画面推进”拖拽排序：起笔空山新雨 → 承接明月清泉 → 转折竹喧莲动 → 收束春芳可留。点击「切换支架」或双击画面，可在分层作业与写作支架之间切换；「延伸阅读」会打开古诗文网；「播放提示音」听古风锣声，双击听课堂提示音，「停止提示音」可停止播放。按 F 全屏，按 1 回随堂检测，按 2 进课堂小结。',
    goal: '把《山居秋暝》放进山水田园诗脉中比较，完成名句迁移默写与画面顺序梳理，并明确分层写作任务。',
    points: [
      '王维号摩诘居士，后世称“诗佛”，与孟浩然并称“王孟”，同为盛唐山水田园诗派代表；陶渊明是田园诗开山者。',
      '迁移默写：空山不见人，但闻“人语响”；深林人不知，明月“来相照”；清泉“石上流”。',
      '四联画面推进：起笔空山新雨 → 承接明月清泉 → 转折竹喧莲动 → 收束春芳可留。',
      '写作支架：抓意象、加感官、融情感；分层作业包含背诵默写、选联赏析和《鹿柴》比较阅读。',
    ],
    question: '王维、孟浩然、陶渊明的山水田园诗，风格关键词上有什么相同与不同？',
    answer: '参考答案：相同点是都写自然与田园、语言清淡；不同在于王维“诗中有画，空灵澄澈”，孟浩然“清淡自然，田园气息”，陶渊明“质朴冲淡，归隐情怀”。',
    operation: '观察 SVG 诗意图并在画面任意处双击显示写作支架；完成迁移默写并提交；拖动排序后检查；点击「延伸阅读」打开古诗文网；点击「播放提示音」「停止提示音」；悬停按钮查看小贴士；点击「切换支架」用 toggle 在作业卡与写作支架间切换；按 F 全屏、按 1/2 跳转；点击空白处收起写作支架。',
    transition: '走出诗人的山水田园，我们回到今天的课堂，用四张要点卡收束全课。',
  });
  return p;
}

// ---------------------------------------------------------------- 节点 ID 统一前缀
/**
 * 把模板内所有节点 ID 统一为 poem- 前缀（页面 ID 本身已是 poem-）。
 * 现有页面节点沿用自动生成的短 ID，这里统一重命名，并同步改写交互动作里的节点引用，
 * 保证节点 ID 全局唯一、不与页面 ID 冲突，且动作引用仍可解析。
 */
function prefixPoemNodeIds(project: Project): void {
  const used = new Set<string>(project.pages.map((pg) => pg.id));
  const flattenNodes = (nodes: SceneNode[]): SceneNode[] => {
    const out: SceneNode[] = [];
    for (const node of nodes) {
      out.push(node);
      if (node.type === 'group') out.push(...flattenNodes(node.children));
    }
    return out;
  };
  const allNodes = project.pages.flatMap((pg) => flattenNodes(pg.nodes));
  // 先登记显式以 poem- 开头的节点 ID（新增页面的语义化 ID），其余节点统一改为 poem-node-N
  const reserved = new Set<string>();
  for (const node of allNodes) {
    if (node.id.startsWith('poem-') && !used.has(node.id) && !reserved.has(node.id)) reserved.add(node.id);
  }
  const remap = new Map<string, string>();
  let seq = 0;
  for (const node of allNodes) {
    if (reserved.has(node.id)) {
      used.add(node.id);
      continue;
    }
    let next = '';
    do {
      seq += 1;
      next = `poem-node-${seq}`;
    } while (used.has(next) || reserved.has(next));
    used.add(next);
    remap.set(node.id, next);
    node.id = next;
  }
  const remapAction = (action: Action): void => {
    if ('nodeId' in action && typeof action.nodeId === 'string') {
      const mapped = remap.get(action.nodeId);
      if (mapped) action.nodeId = mapped;
    }
    if (action.type === 'branch') {
      action.then.forEach(remapAction);
      action.else.forEach(remapAction);
    }
  };
  for (const pg of project.pages) {
    for (const inter of pg.interactions) inter.actions.forEach(remapAction);
    for (const node of flattenNodes(pg.nodes)) {
      for (const inter of node.interactions) inter.actions.forEach(remapAction);
    }
  }
}

// ---------------------------------------------------------------- 模板导出
/** 创建“山居秋暝：在王维的诗里看见一幅画”教学课件模板项目（11 页，1920×1080，约 44 分钟） */
export function createPoemMountainAutumnTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildAuthorPage(),
    buildRecitePage(),
    buildEmotionPage(),
    buildImageryPage(),
    buildPaintingPage(),
    buildTechniquePage(),
    buildThemePage(),
    buildQuizPage(),
    buildDistantPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '山居秋暝：在王维的诗里看见一幅画',
    description: '古诗词教学课件（11 页，约 44 分钟）：从作者背景、朗读节奏与诵读情感曲线，到意象寻踪、诗中有画配对、手法赏析、投票点评（等待与条件分支）、随堂检测、诗人对比与迁移写作，配内嵌水墨 SVG 与古风提示音，帮助学生在诗句中看见画面。',
    templateId: 'poem-mountain-autumn',
    pages,
    variables: vars(
      ['vote', ''],
      ['rhythm', '首联'],
      ['talk', ''],
      ['quiz_score', ''],
      ['fill_score', '0'],
      ['read_pace', '3'],
      ['emotion_level', '60'],
      ['emotion_advice', ''],
      ['emotion_quiz', ''],
      ['recite_step', '1'],
      ['imagery_focus', ''],
      ['painting_focus', ''],
      ['painting_note', ''],
      ['paint_match', ''],
      ['transfer_score', '0'],
      ['poem_order', ''],
      ['extra_open', '0'],
      ['study_stars', '0'],
    ),
    assets: buildPoemAssets(),
  });

  prefixPoemNodeIds(project);

  // 游戏化后处理：诗境寻宝玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'calm',
    badges: [
      badge('badge-poem-enter', '入境画师', '连续 2 题首次作答正确', 'sun', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-poem-recite', '吟诵达人', '2 题以上首答正确率 80%', 'music', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 2 }),
      badge('badge-poem-seal', '印章收藏家', '2 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 2 }),
      badge('badge-poem-paint', '妙笔连线', '累计表现分达到 250', 'link', { kind: 'scoreAtLeast', points: 250 }),
      badge('badge-poem-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-poem-scholar', '诗心学者', '经验等级达到 Lv.2', 'book', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-poem-master', '月下画师', '完成全部必答题', 'graduationCap', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-poem-1', '入境寻诗', 'poem-author'),
      pathNode('lp-poem-2', '吟诵台', 'poem-recite'),
      pathNode('lp-poem-3', '意象秘境', 'poem-imagery'),
      pathNode('lp-poem-4', '画境拼图', 'poem-painting'),
      pathNode('lp-poem-5', '手法解码', 'poem-technique'),
      pathNode('lp-poem-6', '诗心试炼', 'poem-quiz'),
      pathNode('lp-poem-7', '课堂小结', 'poem-summary'),
    ],
    chapters: {
      'poem-recite': { index: '01', total: '04', title: '吟诵台', subtitle: '读准节奏，读出情感曲线' },
      'poem-imagery': { index: '02', total: '04', title: '意象秘境', subtitle: '收集六个意象印章' },
      'poem-technique': { index: '03', total: '04', title: '手法解码', subtitle: '赏析动静与表现手法' },
      'poem-quiz': { index: '04', total: '04', title: '诗心试炼', subtitle: '随堂检测检验诗境收获' },
    },
    transitions: {
      'poem-author': 'slideLeft',
      'poem-emotion': 'zoom',
      'poem-painting': 'cube',
      'poem-theme': 'push',
      'poem-distant': 'slideDown',
    },
    goalCard: {
      title: '目标：点亮诗中有画长卷',
      points: ['读出颔联节奏', '收集六个意象印章', '随堂检测一次答对'],
      minutes: 44,
      rewardPreview: '月下画师认证',
    },
    hook: { text: '四十字的画没有颜色，月光藏在哪？', x: 1150, y: 910, width: 650, height: 64, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
