/**
 * 内置模板：山居秋暝：在王维的诗里看见一幅画
 * 教学课件 · 古诗词赏析（30 页，1920×1080，约 82 分钟）。
 *
 * 视觉定位：米白宣纸底 + 墨色文字 + 朱砂印章 + 淡墨青远山，
 * 以留白、窄栏诗句、水墨意象场景与印章构成东方诗画气质；
 * 正文以楷体、宋体衬线字体优先，避免现代高饱和色块。
 * 内嵌 2 张原创 SVG（山居秋暝意境图、王维诗意图与意象卡片）与古风提示音。
 *
 * 页面结构（共 30 页）：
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
 * 11 章节页 · 诗画工坊：三张任务卡与章节入口
 * 12 诗中调色盘：主色选择色卡、冷暖滑块与分支配色建议
 * 13 构图板：远近高低：六个构图热点、构图四步步骤条、构图赏析选择题
 * 14 为诗配画：题画诗工坊：三张题画诗翻转卡、三选一投票、题画诗三绝标签页
 * 15 诗画拼图：四联归位：顺序点击拼图、成功彩带与重新开始
 * 16 章节页 · 诗心竞技场：四关闯关入口
 * 17 松间数鼠：打地鼠算术（3 × 4 − 4 = 8，敲击 8 只地鼠，成功横幅与彩带）
 * 18 飞花令：含「月」诗句限时连点挑战（45 秒计时、误点统计、成功彩带）
 * 19 诗人名片：记忆翻牌（六张名片翻牌计数、通关彩带）
 * 20 意象连线配对：五组诗句与画面连线（计分题）与配对锦囊翻转卡
 * 21 限时默写闯关：四处易错字默写填空（计分题）、60 秒计时与易错字翻转卡
 * 22 章节页 · 诗韵生活：跨学科与生活应用入口
 * 23 诗与音乐：三种配乐乐器选择、配乐节奏滑块与朗读建议分支、两张吟诵翻转卡
 * 24 秋暝物候：自然观察笔记：六处物候热点、物候翻转卡、夜幕萤火特效
 * 25 一句诗的生活文案：场景 / 心情 / 意象三组选择生成秋日文案与推荐语
 * 26 小小讲解员：讲解四步步骤条、动态讲解稿、60 秒计时与三张讲解锦囊
 * 27 比较阅读：王维的「空山」：三首王维诗对比表格、三首诗「空」标签页、投票与点评分支
 * 28 文化寻根：山水田园诗脉：四位诗人名片切换、诗脉步骤条与两张文化翻转卡
 * 29 诗画长卷：学习成果展：闯关数据回顾、点亮长卷彩带与回看导航
 * 30 课堂小结：四条要点卡、金句逐字显现、学习星点赞、彩带庆祝与回看导航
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
    'poem-cover', '秋暝开卷',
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
    name: '封面提示', x: 516, y: 736, width: 520, height: 38, text: '点击进入 · 共 30 页 · 约 82 分钟', padding: 0,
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
  const num = pageNum('01 / 30');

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
    script: '同学们好！今天我们一起走进王维的《山居秋暝》。先看右侧这幅水墨意境：一轮明月、几重远山、一抹淡青，这正是王维笔下“诗中有画”的秋夜山居。王维晚年隐居蓝田辋川，把山居生活的清幽与自在写进短短四十个字里。提问：看到“空山”“新雨”这些词，你脑海中浮现出怎样的声音和颜色？随后点击「进入诗境」或按键盘右方向键，开始学习。本课共 30 页，大约 82 分钟；把鼠标移到印章上可查看快捷键，双击印章还能听到古风提示音。',
    goal: '用“诗中有画”的第一印象开启学习，明确本课的页数、时长与学习路线。',
    points: [
      '《山居秋暝》是王维的五言律诗，八句四十字，写秋夜山居的清幽与自在。',
      '右侧水墨意境对应“空山、新雨、明月、清泉”等核心意象，为后续寻象与入画埋下伏笔。',
      '本课共 30 页、约 82 分钟，学习路线为“读准—读情—寻象—入画—品法—悟旨—检测—迁移—工坊—竞技—生活—小结”。',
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
  const num = pageNum('02 / 30');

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
  const num = pageNum('03 / 30');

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
  const num = pageNum('05 / 30');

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
  const num = pageNum('07 / 30');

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
  const num = pageNum('08 / 30');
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
    'poem-quiz', '诗眼当堂测',
    { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 },
    { type: 'blinds', duration: 600, easing: 'easeInOutCubic' },
  );

  const deco = shape('ellipse', {
    name: '淡墨衬底', x: 1400, y: 110, width: 420, height: 420,
    fill: { type: 'solid', color: C.paperDeep, opacity: 0.34 },
  });
  const kicker = pageKicker('诗眼当堂测 · POEM QUIZ');
  const title = pageTitle('当堂检测：读懂诗眼与手法');
  const num = pageNum('09 / 30');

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
    'poem-summary', '秋暝回望',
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

  const kicker = pageKicker('秋暝回望 · POEM NOTES');
  kicker.style.color = '#D9B26E';
  const title = pageTitle('把一幅画，读成一颗心', true);
  const headerRule = shape('rect', {
    name: '标题下金线', x: 120, y: 198, width: 88, height: 4, radius: 2,
    fill: { type: 'solid', color: '#C7A05A' },
  });
  const num = pageNum('30 / 30', true);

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
  const num = pageNum('04 / 30');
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
  const num = pageNum('06 / 30');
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
    correctText: '意象全连对啦！意象与画面、情感一一对应。',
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
  const num = pageNum('10 / 30');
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

// ---------------------------------------------------------------- 扩展页通用辅助（30 页版）
interface ExtTextOptions {
  size?: number;
  color?: string;
  weight?: number;
  song?: boolean;
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
  lineHeight?: number;
  wrap?: boolean;
  letterSpacing?: number;
  name?: string;
  id?: string;
  visible?: boolean;
  bg?: string;
  radius?: number;
  padding?: number;
}

/** 扩展页文本快捷构造：统一字体栈与默认样式，减少重复样板代码 */
function nt(text: string, x: number, y: number, width: number, height: number, options: ExtTextOptions = {}): TextNode {
  return t({
    ...(options.id ? { id: options.id } : {}),
    name: options.name ?? `文本 · ${text.replace(/\s+/g, ' ').slice(0, 14)}`,
    x, y, width, height, text,
    padding: options.padding ?? 0,
    ...(options.visible === false ? { visible: false } : {}),
    ...(options.bg ? { background: { type: 'solid' as const, color: options.bg }, radius: options.radius ?? 12 } : {}),
    style: {
      fontFamily: options.song ? SONG : KAI,
      fontSize: options.size ?? 22,
      fontWeight: options.weight ?? 500,
      color: options.color ?? C.ink,
      align: options.align ?? 'left',
      valign: options.valign ?? 'middle',
      lineHeight: options.lineHeight ?? 1.5,
      wrap: options.wrap ?? true,
      letterSpacing: options.letterSpacing ?? 0,
    },
  });
}

/** 扩展页卡片底板：宣纸色圆角卡片 + 细边 + 柔和投影 */
function panel(x: number, y: number, width: number, height: number, options: { fill?: string; radius?: number; stroke?: string; shadow?: boolean; name?: string; id?: string } = {}): ReturnType<typeof shape> {
  return shape('roundRect', {
    ...(options.id ? { id: options.id } : {}),
    name: options.name ?? '卡片底板',
    x, y, width, height,
    radius: options.radius ?? 16,
    fill: { type: 'solid', color: options.fill ?? C.paperLight },
    stroke: { color: options.stroke ?? C.border, width: 2 },
    ...(options.shadow === false ? {} : { shadow: cardShadow }),
  });
}

/** 扩展页粒子特效：默认隐藏、不自动播放，由交互动作 show 触发 */
function extEffect(
  id: string,
  name: string,
  kind: 'confetti' | 'sparkles' | 'fireflies' | 'bubbles',
  colors: string[],
  count: number,
  box: { x: number; y: number; width: number; height: number } = { x: 0, y: 0, width: 1920, height: 1080 },
): ReturnType<typeof effect> {
  return effect({ id, name, x: box.x, y: box.y, width: box.width, height: box.height, kind, colors, count, speed: 1, size: 0.9, loop: false, autoPlay: false, visible: false });
}

// ---------------------------------------------------------------- 扩展章节 05：诗画工坊（11–15）
/** 11 章节页 · 诗画工坊：四站任务单与入口按钮 */
function buildExtWorkshopPage(): Page {
  const p = page('poem-workshop', '诗画工坊', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('第五章 · 诗画工坊 · ART WORKSHOP');
  const title = pageTitle('诗画工坊：把诗里的画亲手画出来');
  const num = pageNum('11 / 30');
  const intro = nt('欢迎来到诗画工坊！前面我们读诗、寻象、品法，这一章换个身份当“小画师”：先给诗句上色，再安排画面层次，最后为画题诗，把四联拼回原位。', 120, 200, 1680, 44, { size: 23, color: C.inkSoft });

  const leftPanel = panel(120, 270, 760, 600, { name: '工坊任务单底板' });
  const leftHeader = nt('工坊任务单 · 建议按顺序完成', 150, 284, 620, 40, { size: 25, weight: 700, color: C.inkDeep });
  const bigNo = nt('05', 752, 280, 100, 44, { size: 34, song: true, weight: 700, color: '#C9BCA5', align: 'right', lineHeight: 1.15 });

  const taskSpecs = [
    { title: '第 1 站 · 诗中调色盘', desc: '从“月白、松青、泉碧、朱砂”里找颜色，拖动冷暖滑块看画面变化。', icon: 'sparkles', tone: 'cinnabar', go: 'poem-palette' },
    { title: '第 2 站 · 构图板', desc: '找出远山、明月、松林、清泉、竹喧、渔舟在画面里的层次。', icon: 'layers', tone: 'teal', go: 'poem-composition' },
    { title: '第 3 站 · 题画诗工坊', desc: '学题画诗三法，为《山居秋暝》诗意图选一句最合适的题诗。', icon: 'edit', tone: 'gold', go: 'poem-inscription' },
    { title: '加练 · 诗画拼图', desc: '把打乱的四联按“起笔—承接—转折—收束”排回原位。', icon: 'grid', tone: 'teal', go: 'poem-jigsaw' },
  ] as const;

  const taskRows = taskSpecs.map((spec, index) => group(
    [
      shape('roundRect', { x: 0, y: 0, width: 700, height: 112, radius: 14, fill: { type: 'solid', color: '#F3EADB' }, stroke: { color: C.border, width: 2 } }),
      icon({
        name: `任务图标 · ${spec.title}`, x: 22, y: 24, width: 62, height: 62, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale },
        radius: 16,
      }),
      nt(`0${index + 1}`, 594, 10, 82, 34, { size: 24, weight: 700, song: true, color: '#B9AB94', align: 'right' }),
      nt(spec.title, 102, 14, 500, 40, { size: 27, weight: 700, color: C.inkDeep }),
      nt(spec.desc, 102, 56, 576, 44, { size: 18, song: true, color: C.inkSoft, lineHeight: 1.45 }),
    ],
    { name: `工坊任务卡 ${index + 1} · ${spec.title}`, x: 150, y: 338 + index * 124, width: 700, height: 112 },
  ));

  const rightPanel = panel(920, 270, 880, 600, { name: '工坊路线底板' });
  const rightHeader = nt('工坊路线 · 点击按钮直达', 952, 284, 640, 40, { size: 25, weight: 700, color: C.inkDeep });
  const enterButtons = taskSpecs.map((spec, index) => btn({
    name: `工坊入口按钮 · ${spec.title}`, x: 960, y: 338 + index * 108, width: 800, height: 90,
    label: `进入 ${spec.title}`, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: {
      background: index === 3 ? C.tealPale : C.paperLight, hoverBackground: index === 3 ? '#D0E0DC' : '#F2E7D3',
      textColor: C.inkDeep, fontSize: 25, fontWeight: 600, radius: 14,
      borderColor: index === 3 ? C.tealDeep : C.border, borderWidth: 2, paddingX: 28,
    },
  }));
  enterButtons.forEach((button, index) => interact(button, 'click', [act.goto(taskSpecs[index].go)]));

  const rightHint = nt('完成工坊三站与拼图加练后，下一章进入「诗心竞技场」闯关；闯关数据会汇总到第 29 页的诗画长卷。', 960, 782, 800, 60, { size: 19, song: true, color: C.inkMuted, lineHeight: 1.55 });

  const hsGoal = hotspot({
    name: '热点 · 本章目标', x: 804, y: 290, width: 44, height: 44, label: '本章目标', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 360,
    tip: '本章目标：从色彩、构图、题画与拼图四个角度，把《山居秋暝》读成一幅可以“动手”的画。',
  });
  const hsEval = hotspot({
    name: '热点 · 成果记录', x: 804, y: 790, width: 44, height: 44, label: '成果记录', labelPosition: 'left',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 360,
    tip: '每完成一站，可回到第 29 页「诗画长卷」查看自己的闯关记录与学习成果。',
  });
  const sparkles = extEffect('poem-workshop-sparkles', '工坊星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 36, { x: 120, y: 270, width: 760, height: 600 });
  interact(hsGoal, 'click', [act.show(sparkles.id, 'none')]);
  interact(hsEval, 'click', [act.audio('asset-poem-chime')]);

  add(
    p, kicker, title, num, intro, leftPanel, leftHeader, bigNo, ...taskRows,
    rightPanel, rightHeader, ...enterButtons, rightHint, hsGoal, hsEval, sparkles,
  );
  addFooter(p, { prevLabel: '诗与远方', nextLabel: '诗中调色盘', hint: '点击右侧按钮进入工坊各站，或直接点底部「下一页」开始调色' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 50, duration: 450 });
  animate(leftHeader, 'riseIn', { startMode: 'delay', delay: 420, duration: 320 });
  animate(bigNo, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(taskRows[0], 'riseIn', { startMode: 'withPrev', delay: 30, duration: 380 });
  animate(taskRows[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(taskRows[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(taskRows[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(rightHeader, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(enterButtons[0], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(enterButtons[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(enterButtons[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(enterButtons[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(rightHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(hsGoal, 'zoomIn', { startMode: 'withPrev', delay: 100, duration: 320 });
  animate(hsEval, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsGoal, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1600 });

  richNotes(p, {
    minutes: 2,
    script: '同学们，前面我们已经在诗里找到了意象、看懂了手法，这一章换个身份——当一回“小画师”。请看左侧工坊任务单：第一站给诗句上色，第二站安排画面层次，第三站学习题画诗，最后用拼图把四联排回原位。每个任务卡右上角都有编号，大家可以按 1、2、3 的顺序完成，也可以先点右侧按钮挑最感兴趣的一站。做完一站回到这里，再点下一站；全部完成后，还可以去第 29 页的诗画长卷看看自己的闯关记录。提问：如果只给你三种颜色画《山居秋暝》的秋夜，你会选哪三种？',
    goal: '了解诗画工坊的四站学习任务，明确“色彩—构图—题画—拼图”的学习路径，并选择第一站进入。',
    points: [
      '诗画工坊共四站：诗中调色盘、构图板、题画诗工坊与诗画拼图加练。',
      '调色盘从诗句中取色：月白、松青、泉碧为画面基色，朱砂是题款与印章的点睛色。',
      '构图板关注远近高低与留白，题画诗关注诗与画的互相成就。',
      '工坊结束后进入「诗心竞技场」，闯关数据会记录到第 29 页的诗画长卷。',
    ],
    question: '如果只给你三种颜色来画《山居秋暝》的秋夜，你会选哪三种？为什么？',
    answer: '参考答案：月白、松青、泉碧（或加一点朱砂点睛）——月白写月光、松青写松林、泉碧写清泉，画面清冷而有层次。',
    operation: '点击右侧「进入 第 1 站 · 诗中调色盘」等四个按钮可直接跳转对应页面；点击左侧“本章目标”“成果记录”两个红点查看提示并触发星光特效；也可用底部按钮翻页。',
    transition: '先走进第一站「诗中调色盘」，从诗句里找出王维没有直接写出的颜色。',
  });
  return p;
}

/** 12 诗中调色盘：主色色卡选择 + 冷暖滑块 + 配色建议分支 */
function buildExtPalettePage(): Page {
  const p = page('poem-palette', '诗中调色盘', { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 152 });

  const kicker = pageKicker('诗画工坊 · 第一站 · 诗中调色盘');
  const title = pageTitle('给秋夜上色：诗中的调色盘');
  const num = pageNum('12 / 30');
  const intro = nt('王维没有直接说颜色，却让明月、松林、清泉、竹林自己“发光”。先为诗句点选一个主色，再拖动冷暖滑块，看看画面会发生什么变化。', 120, 200, 1680, 44, { size: 23, color: C.inkSoft });

  const leftPanel = panel(120, 270, 780, 600, { name: '调色盘操作底板' });
  const leftHeader = nt('① 点选主色 · 从诗句里取色', 150, 284, 620, 40, { size: 25, weight: 700, color: C.inkDeep });

  const colorSpecs = [
    { name: '月白', label: '月白 · 空山新雨', bg: '#EDE4D2', hover: '#E1D5BD', text: '#2B2620', swatch: '#F3ECDC', title: '月白 · 秋夜的主色', body: '“明月松间照”——月光洒在松针上，清冷而不刺眼。月白是整幅画的底色，留白处都是它的呼吸。' },
    { name: '松青', label: '松青 · 明月松间', bg: C.tealDeep, hover: '#3F615C', text: '#FBF7EF', swatch: '#4B6F6A', title: '松青 · 月光的衬底', body: '“明月松间照”——松林是墨绿偏青的“松青”。松色越深，越衬出月光亮、山夜静。' },
    { name: '泉碧', label: '泉碧 · 清泉石上流', bg: '#7FA29C', hover: '#6C8F89', text: '#FBF7EF', swatch: '#A9C0BB', title: '泉碧 · 流动的亮色', body: '“清泉石上流”——泉水映着月色，清透见底，是带一点青的“泉碧”，让画面有了流动感。' },
    { name: '朱砂', label: '朱砂 · 诗中有画', bg: C.cinnabar, hover: '#9C3124', text: '#FBF7EF', swatch: C.cinnabar, title: '朱砂 · 画卷的点睛', body: '“诗中有画，画中有诗”——朱砂不是诗句里的颜色，却是题款与印章的颜色，一点朱红让整幅画活起来。' },
  ] as const;

  const colorButtons = colorSpecs.map((spec, index) => btn({
    name: `主色按钮 · ${spec.label}`, x: 150 + (index % 2) * 370, y: 336 + Math.floor(index / 2) * 108, width: 340, height: 88,
    label: spec.label, hoverEffect: 'lift',
    style: { background: spec.bg, hoverBackground: spec.hover, textColor: spec.text, fontSize: 23, fontWeight: 700, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 20 },
  }));

  const colorNow = nt('当前主色：{{pm_palette_color|点击上方色块，为诗句选一个主色}}', 150, 556, 720, 42, { size: 23, weight: 700, color: C.cinnabarDeep });

  const warmSlider = slider({
    name: '画面冷暖滑块', x: 150, y: 606, width: 720, height: 104,
    label: '画面冷暖', min: 0, max: 100, step: 10, value: 60, unit: '%', decimals: 0,
    showValue: true, variableName: 'pm_color_warm', syncFromVariable: true,
    trackColor: '#E7DBC5', fillColor: C.tealDeep, thumbColor: C.gold, textColor: C.inkDeep, fontSize: 20,
  });

  const adviceBtn = btn({
    name: '配色建议按钮', x: 150, y: 730, width: 210, height: 54,
    label: '配色建议', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 18 },
  });
  const adviceText = nt('{{pm_palette_advice|调好颜色后，点「配色建议」，看看你的配色适合哪一联。}}', 376, 724, 500, 92, { size: 18, song: true, color: C.inkSoft, lineHeight: 1.45 });

  interact(adviceBtn, 'click', [
    act.setVar('pm_palette_advice', '正在根据主色与冷暖调配画面建议…'),
    act.wait(400),
    act.branch(
      when('pm_color_warm', 'gte', '70'),
      [act.setVar('pm_palette_advice', '偏暖配色：画面像秋阳余晖，温暖明亮；但《山居秋暝》写的是秋夜，建议把暖色压到 30% 以下，只留朱砂做点睛。')],
      [
        act.branch(
          when('pm_color_warm', 'lte', '30'),
          [act.setVar('pm_palette_advice', '偏冷配色：月白、松青、泉碧占主导，山夜清幽空明；再加一枚朱砂印章，冷中带暖，画面就活了。')],
          [act.setVar('pm_palette_advice', '冷暖适中：月白作底、松青压暗、泉碧提亮，再用朱砂点睛——这正是“诗中有画”的配色章法。')],
        ),
      ],
    ),
  ]);
  animate(adviceBtn, 'pop');

  const rightPanel = panel(940, 270, 860, 600, { name: '色卡释义底板' });
  const rightHeader = nt('② 色卡释义 · 点左侧色块查看', 970, 284, 560, 40, { size: 25, weight: 700, color: C.inkDeep });
  const resetBtn = miniBtn({ name: '重置调色盘按钮', x: 1540, y: 280, width: 230, height: 46, label: '重置调色盘', icon: 'refresh', tone: 'ghost' });
  resetBtn.style.fontSize = 19;
  interact(resetBtn, 'click', [
    act.setVar('pm_palette_color', ''),
    act.setVar('pm_color_warm', '60'),
    act.setVar('pm_palette_advice', ''),
    act.resetPage(),
  ]);

  const placeholder = group(
    [
      panel(0, 0, 800, 470, { fill: '#F3EADB', shadow: false }),
      nt('点击左侧任意色块，这里会出现对应的色卡释义与诗句出处。', 60, 170, 680, 130, { size: 24, song: true, color: C.inkMuted, align: 'center' }),
    ],
    { name: '色卡占位提示', x: 970, y: 336, width: 800, height: 470 },
  );

  const colorCards = colorSpecs.map((spec, index) => group(
    [
      panel(0, 0, 800, 116, { fill: '#F3EADB', shadow: false }),
      shape('roundRect', { name: `色块 · ${spec.name}`, x: 20, y: 28, width: 60, height: 60, radius: 12, fill: { type: 'solid', color: spec.swatch }, stroke: { color: '#FFFFFF', width: 2 } }),
      nt(spec.title, 100, 12, 670, 36, { size: 23, weight: 700, color: C.inkDeep }),
      nt(spec.body, 100, 48, 678, 62, { size: 17.5, song: true, color: C.inkSoft, lineHeight: 1.45, valign: 'top' }),
    ],
    { name: `色卡释义 · ${spec.name}`, x: 970, y: 336 + index * 118, width: 800, height: 116, visible: false },
  ));

  const sparkles = extEffect('poem-palette-sparkles', '调色星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 40, { x: 120, y: 270, width: 780, height: 600 });

  colorButtons.forEach((button, index) => {
    interact(button, 'click', [
      act.setVar('pm_palette_color', colorSpecs[index].name),
      act.setVar('pm_palette_advice', ''),
      act.show(colorCards[index].id, 'rise'),
      ...colorCards.filter((_, other) => other !== index).map((card) => act.hide(card.id, 'none')),
      act.show(sparkles.id, 'none'),
    ]);
    animate(button, 'pop');
  });

  add(
    p, kicker, title, num, intro, leftPanel, leftHeader,
    ...colorButtons, colorNow, resetBtn, warmSlider, adviceBtn, adviceText,
    rightPanel, rightHeader, placeholder, ...colorCards, sparkles,
  );
  addFooter(p, { prevLabel: '诗画工坊', nextLabel: '构图板', hint: '点色块看色卡释义，拖滑块调冷暖，再点「配色建议」看分支配色提示' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 50, duration: 450 });
  animate(leftHeader, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(rightHeader, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(placeholder, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 340 });
  animate(colorButtons[0], 'riseIn', { startMode: 'delay', delay: 520, duration: 340 });
  animate(colorButtons[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(colorButtons[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(colorButtons[3], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(colorNow, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(resetBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(warmSlider, 'riseIn', { startMode: 'delay', delay: 820, duration: 380 });
  animate(adviceBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(adviceText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '王维写《山居秋暝》几乎不直接说颜色，却处处有颜色。请学生依次点击“月白、松青、泉碧、朱砂”四张色卡：月白是秋夜的底色，松青是月光的衬底，泉碧让画面流动起来，朱砂则是题款与印章的点睛。接着拖动“画面冷暖”滑块：越靠近 0 越冷，越靠近 100 越暖，再点「配色建议」，系统会根据冷暖给出不同的配色提示（这里再次用到等待与条件分支）。最后请学生说一说：为什么一幅秋夜山水画，往往“冷色打底、一点朱砂”？',
    goal: '能从诗句中提取色彩意象并为画面配色，理解冷色打底、暖色点睛的用色道理。',
    points: [
      '月白来自“明月松间照”，是秋夜的主色与留白底色。',
      '松青来自松林，深色衬托月光，让画面更亮更静；泉碧来自“清泉石上流”，让画面流动。',
      '朱砂不是诗句中的颜色，而是题款与印章的颜色，起“点睛”作用。',
      '配色没有唯一答案：冷色打底、暖色点睛，是《山居秋暝》“清幽而不冷清”的关键。',
    ],
    question: '为什么说“冷色打底、一点朱砂”，最能表现《山居秋暝》的意境？',
    answer: '参考答案：秋夜山居以清冷空明为主调，月白、松青、泉碧能写出清幽；一点朱砂像印章与灯火，带来温度，画面清而不冷、静而不寂。',
    operation: '点击四个色块切换色卡并触发星光特效；拖动“画面冷暖”滑块观察数值与建议变化；点击「配色建议」触发等待与多层条件分支；点击「重置调色盘」恢复初始状态并重建页面。',
    transition: '颜色调好了，下一步要把景物摆进画面——去构图板看看远近高低怎么安排。',
  });
  return p;
}

/** 13 构图板：远近高低：六个构图热点 + 构图四步步骤条 + 构图赏析选择题 */
function buildExtCompositionPage(): Page {
  const p = page('poem-composition', '构图板：远近高低', { type: 'gradient', color: '#F6F1E5', color2: '#EDE2CF', angle: 152 });

  const kicker = pageKicker('诗画工坊 · 第二站 · 构图板');
  const title = pageTitle('构图板：把诗句摆进远近高低');
  const num = pageNum('13 / 30');
  const intro = nt('中国画讲究“经营位置”：主景放哪里、远近怎么排、哪里留白，都有讲究。点击左侧红点找出每处景物所在的层次，再点上方步骤条读懂构图四步。', 120, 194, 1680, 42, { size: 22, color: C.inkSoft });

  const compStepper = stepper({
    name: '构图四步步骤条', x: 120, y: 240, width: 1680, height: 156,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'pm_comp_step',
    steps: [
      { id: 'poem-comp-step-1', title: '取景', desc: '框定诗句的画面范围', icon: 'search' },
      { id: 'poem-comp-step-2', title: '定主次', desc: '主景醒目，次景衬托', icon: 'target' },
      { id: 'poem-comp-step-3', title: '分层次', desc: '高下、远近、动静', icon: 'layers' },
      { id: 'poem-comp-step-4', title: '留白', desc: '空处也是画的一部分', icon: 'image' },
    ],
    style: {
      accent: C.cinnabar, doneColor: C.tealDeep, lineColor: C.border, titleColor: C.inkDeep,
      descColor: C.inkSoft, cardBg: C.paperLight, borderColor: C.border,
      titleSize: 20, descSize: 15, radius: 14,
    },
    shadow: cardShadow,
  });

  const boardPanel = panel(120, 416, 900, 388, { name: '构图板底板' });
  const boardLabel = nt('画面骨架 · 点红点看层次', 150, 428, 500, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep });

  // 远山与明月
  const far1 = shape('triangle', { name: '远山 · 一', x: 170, y: 548, width: 250, height: 160, fill: { type: 'solid', color: '#DDD4C4', opacity: 0.86 } });
  const far2 = shape('triangle', { name: '远山 · 二', x: 340, y: 520, width: 290, height: 190, fill: { type: 'solid', color: '#D4CAB8', opacity: 0.82 } });
  const far3 = shape('triangle', { name: '远山 · 三', x: 560, y: 566, width: 230, height: 146, fill: { type: 'solid', color: '#BCC8C2', opacity: 0.6 } });
  const moonHalo = shape('ellipse', { name: '明月光晕', x: 742, y: 432, width: 168, height: 168, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 2, opacity: 0.6 } });
  const moon = shape('ellipse', { name: '明月', x: 782, y: 472, width: 88, height: 88, fill: { type: 'solid', color: '#F8F1DF' }, stroke: { color: '#D8C9A9', width: 3 } });

  // 松林
  const pine1 = shape('triangle', { name: '松 · 一', x: 286, y: 612, width: 92, height: 150, fill: { type: 'solid', color: C.teal, opacity: 0.62 } });
  const pine2 = shape('triangle', { name: '松 · 二', x: 356, y: 588, width: 116, height: 174, fill: { type: 'solid', color: '#5F827D', opacity: 0.66 } });
  const pine3 = shape('triangle', { name: '松 · 三', x: 446, y: 622, width: 86, height: 140, fill: { type: 'solid', color: C.tealDeep, opacity: 0.62 } });

  // 清泉、溪石、渔舟与竹林
  const spring1 = shape('ellipse', { name: '清泉水纹', x: 604, y: 742, width: 220, height: 44, fill: { type: 'none', color: C.teal, color2: C.teal, angle: 0, opacity: 1 }, stroke: { color: C.teal, width: 4, opacity: 0.8 } });
  const spring2 = shape('ellipse', { name: '清泉高光', x: 640, y: 756, width: 130, height: 24, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 3, opacity: 0.9 } });
  const springStone = shape('ellipse', { name: '溪石', x: 760, y: 748, width: 52, height: 26, fill: { type: 'solid', color: '#C9BEA9' }, stroke: { color: '#A99B84', width: 1.5 } });
  const boat = shape('ellipse', { name: '渔舟船身', x: 492, y: 768, width: 100, height: 20, fill: { type: 'solid', color: '#5B4634' } });
  const boatCanopy = shape('ellipse', { name: '渔舟船篷', x: 526, y: 754, width: 40, height: 18, fill: { type: 'solid', color: '#7A5F43' } });
  const bamboo1 = shape('rect', { name: '竹竿 · 一', x: 842, y: 560, width: 6, height: 190, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.82 } });
  const bamboo2 = shape('rect', { name: '竹竿 · 二', x: 868, y: 586, width: 6, height: 164, radius: 3, fill: { type: 'solid', color: '#4F6C52', opacity: 0.82 } });
  const bamboo3 = shape('rect', { name: '竹竿 · 三', x: 894, y: 570, width: 6, height: 180, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.82 } });
  const bambooLeaf1 = shape('ellipse', { name: '竹叶 · 一', x: 830, y: 596, width: 40, height: 12, rotation: -28, fill: { type: 'solid', color: '#6E9A72' } });
  const bambooLeaf2 = shape('ellipse', { name: '竹叶 · 二', x: 882, y: 622, width: 38, height: 12, rotation: 24, fill: { type: 'solid', color: '#7FA884' } });

  const layerSpecs = [
    { key: '远山', x: 300, y: 594, labelPos: 'right', color: C.cinnabar, layer: '远景 · 淡墨最远', tip: '远山在画面最远处，用淡墨与三角形概括，色调最浅；它交代了“空山”的大环境。' },
    { key: '明月', x: 804, y: 482, labelPos: 'bottom', color: '#B88A3E', layer: '高处 · 主景光源', tip: '明月挂在画面上方高处，是整幅画的光源，也是“明月松间照”的主景。' },
    { key: '松林', x: 372, y: 660, labelPos: 'right', color: C.tealDeep, layer: '中景 · 主景', tip: '松林位于中景，颜色最深最实；它接住月光，形成斑驳的明暗，是画面主景。' },
    { key: '竹喧', x: 856, y: 594, labelPos: 'left', color: '#5E7B5F', layer: '中景 · 声音入画', tip: '竹林在中景偏右，“竹喧”先写声音，让画面有了生活的声响；可配“浣女”点景。' },
    { key: '清泉', x: 700, y: 730, labelPos: 'bottom', color: C.teal, layer: '近景 · 流动细节', tip: '清泉在画面下方近景，用几道水纹与溪石写出流动感，是以动衬静的细节。' },
    { key: '渔舟', x: 528, y: 716, labelPos: 'top', color: C.cinnabar, layer: '近景 · 人物点景', tip: '渔舟在近景水面，是“莲动下渔舟”的点景人物：小小一舟，让静景有了生气。' },
  ] as const;

  const layerHotspots = layerSpecs.map((spec) => hotspot({
    name: `热点 · ${spec.key}`, x: spec.x, y: spec.y, width: 44, height: 44,
    label: spec.key, labelPosition: spec.labelPos, color: spec.color, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: spec.tip,
  }));
  layerHotspots.forEach((spot, index) => {
    interact(spot, 'click', [act.setVar('pm_layer_focus', `${layerSpecs[index].key} · ${layerSpecs[index].layer}`), act.audio('asset-poem-chime')]);
  });

  const layerText = nt('当前观察：{{pm_layer_focus|点击构图板上的红点，找出每处景物所在层次}}', 120, 814, 900, 44, { size: 20, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' });

  const compQuiz = quiz({
    name: '构图理解选择题', x: 1050, y: 416, width: 770, height: 474,
    prefix: '构图小测 · 第 1 题', multi: false, checkMode: 'instant', variableName: 'pm_comp_quiz',
    question: '下列对《山居秋暝》画面“层次与构图”的理解，不正确的一项是：',
    options: [
      { id: 'poem-comp-opt-a', text: '“空山新雨后，天气晚来秋”从大处落笔，先铺开雨后秋山的整体氛围。', correct: false },
      { id: 'poem-comp-opt-b', text: '“明月松间照，清泉石上流”把高处的月与低处的泉并置，画面有高下层次。', correct: false },
      { id: 'poem-comp-opt-c', text: '“竹喧归浣女，莲动下渔舟”先写声与动，再引出人物，画面由景及人。', correct: false },
      { id: 'poem-comp-opt-d', text: '“随意春芳歇，王孙自可留”写春花凋零的萧瑟，全诗基调由此转向悲凉。', correct: true },
    ],
    explanation: '尾联化用《楚辞·招隐士》并反其意而用之：春花尽可凋谢，山中秋色却值得王孙留居，表达的是从容与留恋，并非悲凉。',
    correctText: '答对了！尾联是反用典故，写的是留居山居的从容。',
    wrongText: '再读尾联：诗人是悲叹春光凋零，还是留恋秋山？',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      optionBg: '#F3EBDD', optionHoverBg: '#EDE0CB', accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 18, questionSize: 22, radius: 16,
    },
    shadow: cardShadow,
  });

  add(
    p, kicker, title, num, intro, compStepper, boardPanel, boardLabel,
    far1, far2, far3, moonHalo, moon, pine1, pine2, pine3,
    spring1, spring2, springStone, boat, boatCanopy, bamboo1, bamboo2, bamboo3, bambooLeaf1, bambooLeaf2,
    ...layerHotspots, layerText, compQuiz,
  );
  addFooter(p, { prevLabel: '诗中调色盘', nextLabel: '题画诗工坊', hint: '点红点看景物层次，点步骤条切换构图四步，再完成右侧构图小测' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(compStepper, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(boardPanel, 'wipeIn', { startMode: 'delay', delay: 440, duration: 440 });
  animate(boardLabel, 'fadeIn', { startMode: 'withPrev', delay: 20, duration: 300 });
  animate(far1, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(far2, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(far3, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(moonHalo, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(moon, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(pine1, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(pine2, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(pine3, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(spring1, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(spring2, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(springStone, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(boat, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(boatCanopy, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(bamboo1, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(bamboo2, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(bamboo3, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(bambooLeaf1, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(bambooLeaf2, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  layerHotspots.forEach((spot, index) => animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 80 : 50, duration: 320 }));
  animate(layerText, 'fadeIn', { startMode: 'delay', delay: 900, duration: 320 });
  animate(compQuiz, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 440 });

  richNotes(p, {
    minutes: 2,
    script: '这一页我们学“经营位置”。先点击左侧构图板上的六个红点：远山是远景，色调最淡；明月挂在画面高处，是主景的光源；松林在中景最实，接住月光；竹林偏右，用声音入画；清泉与渔舟在近景，一个写流动，一个点人物。点完红点，再看上方“取景、定主次、分层次、留白”四步步骤条，可以逐一点击切换，看看每一步要做什么。最后独立完成右侧构图小测——注意尾联“随意春芳歇，王孙自可留”是反用典故，表达的是留恋而不是悲凉。',
    goal: '能从远近、高下、主次与留白四个角度分析《山居秋暝》的画面层次，并完成一道构图理解选择题。',
    points: [
      '远景：远山淡墨，交代空山大环境；高处：明月是全画光源与主景。',
      '中景：松林颜色最实，竹林以“竹喧”声音入画；近景：清泉写流动，渔舟点人物。',
      '构图四步：取景 → 定主次 → 分层次 → 留白；留白让画面有呼吸与想象空间。',
      '尾联化用《楚辞·招隐士》反其意而用之，表达留恋山居的从容，而非悲凉。',
    ],
    question: '如果把“清泉石上流”的泉水移到画面正中、画得又大又满，画面会有什么变化？',
    answer: '参考答案：会喧宾夺主，破坏“以动衬静”的空灵；泉水宜放在近景一角、用几笔水纹点出，留出大片空山与月色。',
    operation: '依次点击构图板上的六个红点，观察下方“当前观察”动态文本与提示；点击上方步骤条切换构图四步；完成右侧选择题。',
    transition: '构图有了骨架，再为这幅画题上一句诗吧——走进题画诗工坊。',
  });
  return p;
}

/** 14 为诗配画：题画诗工坊：SVG 诗意图 + 三选一题诗 + 题画诗三法翻转卡 */
function buildExtInscriptionPage(): Page {
  const p = page('poem-inscription', '为诗配画：题画诗工坊', { type: 'gradient', color: '#F5EFE3', color2: '#EADFCB', angle: 154 });

  const kicker = pageKicker('诗画工坊 · 第三站 · 题画诗工坊');
  const title = pageTitle('为诗配画：把诗句题在画上');
  const num = pageNum('14 / 30');
  const intro = nt('古人画完一幅画，常在空白处题诗、落款、钤印，这叫“题画”。看看这幅《山居秋暝》诗意图：如果让你在画上题一句诗，你会选哪一句？', 120, 200, 1680, 44, { size: 23, color: C.inkSoft });

  const inscriptionImage = img({
    id: 'poem-inscribe-image', name: '王维诗意图与意象卡片（原创 SVG）', x: 120, y: 258, width: 600, height: 354,
    assetId: 'asset-poem-card', fit: 'contain', radius: 16,
    border: { color: C.border, width: 2, opacity: 1 },
    alt: '王维诗意图与意象卡片：左侧《山居秋暝》诗卷与“诗中有画”题字，右侧明月松间、空山新雨、清泉石上流、竹喧莲动四幅意象小窗。',
  });
  const inscriptionSeal = sealStamp('题画', 650, 532, 60, true);
  const hsScroll = hotspot({
    name: '热点 · 诗卷', x: 196, y: 398, width: 44, height: 44, label: '诗卷', labelPosition: 'right',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '题画诗多写在画面留白处：既不夺主景，又能与画互相生发。诗卷上的《山居秋暝》就是“诗中有画”的最好注脚。',
  });
  const hsWindow = hotspot({
    name: '热点 · 意象窗', x: 500, y: 332, width: 44, height: 44, label: '意象窗', labelPosition: 'bottom',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '右侧四幅小窗：明月松间、空山新雨、清泉石上流、竹喧莲动——正好对应诗的四联意象。',
  });
  interact(inscriptionSeal, 'doubleClick', [act.audio('asset-poem-gong')]);

  const voteLabel = sectionLabel('如果你来题画，会题哪一句？', 120, 638, 700);
  const pickSpecs = [
    { pick: '明月松间照', label: '题 · 明月松间照' },
    { pick: '清泉石上流', label: '题 · 清泉石上流' },
    { pick: '竹喧归浣女', label: '题 · 竹喧归浣女' },
  ] as const;
  const pickButtons = pickSpecs.map((spec, index) => btn({
    name: `题画投票按钮 · ${spec.label}`, x: 120 + index * 300, y: 678, width: 280, height: 70,
    label: spec.label, hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 24, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 18 },
  }));
  const pickText = nt(
    "{{if(pm_inscribe_pick == '明月松间照', '题“明月松间照”：清冷的月光最适合做主光，一题上去，满纸皆明，画面立刻有了高处的光源。', if(pm_inscribe_pick == '清泉石上流', '题“清泉石上流”：泉声让静态的画“活”起来，题在泉边，仿佛能听见水声。', if(pm_inscribe_pick == '竹喧归浣女', '题“竹喧归浣女”：先声后人，画面一下有了生活气息，最适合题在竹林一侧。', '点击上方诗句，为这幅画题一句诗，看看题画小建议。')))}}",
    120, 768, 960, 84, { size: 21, song: true, color: C.inkDeep, lineHeight: 1.55, bg: '#F1E7D5', padding: 10 },
  );
  const pickReset = miniBtn({ name: '重置题画按钮', x: 120, y: 864, width: 180, height: 44, label: '重置题画', icon: 'refresh', tone: 'ghost' });
  pickReset.style.fontSize = 19;
  interact(pickReset, 'click', [act.setVar('pm_inscribe_pick', ''), act.resetPage()]);
  const pickFull = miniBtn({ name: '全屏展示按钮（题画）', x: 316, y: 864, width: 180, height: 44, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  pickFull.style.fontSize = 19;
  interact(pickFull, 'click', [act.fullscreen(false)]);

  const sparkles = extEffect('poem-inscribe-sparkles', '题画星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 40, { x: 120, y: 258, width: 960, height: 600 });
  pickButtons.forEach((button, index) => {
    interact(button, 'click', [act.setVar('pm_inscribe_pick', pickSpecs[index].pick), act.show(sparkles.id, 'none'), act.audio('asset-poem-chime')]);
    animate(button, 'pop');
  });

  const flipSpecs = [
    {
      title: '题画诗 · 题在哪里', frontTitle: '题在哪里？', frontBody: '留白处、云天一角、画面边缘……\n点击翻面看题画的位置讲究。',
      backTitle: '题在留白处', backBody: '题画诗多写在画面留白处：既补画意，又不夺主景。题款与印章相呼应，是整幅画的“眼睛”。',
      backBg: C.tealDeep,
    },
    {
      title: '题画诗 · 写什么', frontTitle: '写什么内容？', frontBody: '写景、抒情、点题……\n点击翻面看诗与画如何互相成就。',
      backTitle: '诗画互答', backBody: '题画诗可点出画面意境，也可补充画外之音。苏轼评王维“诗中有画，画中有诗”，说的正是诗与画互相成就。',
      backBg: C.cinnabar,
    },
    {
      title: '题画诗 · 朱砂印', frontTitle: '为什么盖印章？', frontBody: '一枚朱砂印章，为何能点亮整幅画？\n点击翻面。',
      backTitle: '朱砂点睛', backBody: '印章常与题款相伴，朱砂红在墨色与青绿间点亮画面，也让作品有了“落款”的归属。',
      backBg: C.inkDeep,
    },
  ] as const;
  const inscFlips = flipSpecs.map((spec, index) => flip({
    name: `题画翻转卡 · ${spec.title}`, x: 1120, y: 260 + index * 206, width: 680, height: 190, radius: 16, titleSize: 24, bodySize: 16,
    hint: '点击翻面',
    front: { title: spec.frontTitle, body: spec.frontBody, background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
    back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.paperLight, accent: C.gold },
  }));

  add(
    p, kicker, title, num, intro, inscriptionImage, inscriptionSeal, hsScroll, hsWindow,
    voteLabel, ...pickButtons, pickText, pickReset, pickFull, ...inscFlips, sparkles,
  );
  addFooter(p, { prevLabel: '构图板', nextLabel: '诗画拼图', hint: '点红点读题画小知识，选一句题诗看建议，再点右侧卡片翻面学题画三法' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(inscriptionImage, 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 500 });
  animate(inscriptionSeal, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 360 });
  animate(hsScroll, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(hsWindow, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(voteLabel, 'riseIn', { startMode: 'delay', delay: 480, duration: 320 });
  animate(pickButtons[0], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(pickButtons[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(pickButtons[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(pickText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(pickReset, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(pickFull, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(inscFlips[0], 'card-flip', { startMode: 'delay', delay: 760, duration: 440 });
  animate(inscFlips[1], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(inscFlips[2], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 440 });
  animate(inscFlips[0], 'hoverLift');
  animate(inscFlips[1], 'hoverLift');
  animate(inscFlips[2], 'hoverLift');

  richNotes(p, {
    minutes: 2,
    script: '“题画诗”是古人画完画后题在空白处的诗。先看左侧原创意境图：诗卷与四幅意象小窗并置，点击“诗卷”“意象窗”两个红点读出题画的位置与意象对应；双击右下“题画”印章可以听古风锣声。接着请学生投票：如果让你在画上题一句诗，会选“明月松间照”“清泉石上流”还是“竹喧归浣女”？每选一句，下方会给出对应的题画小建议。最后依次点击右侧三张翻转卡，了解题画诗“题在哪里、写什么、为什么盖印章”三件事。',
    goal: '了解题画诗的位置、内容与印章常识，能为《山居秋暝》诗意图选择一句合适的题诗并说明理由。',
    points: [
      '题画诗多写在画面留白处，不夺主景，与画互相生发。',
      '题画诗可以点出画面意境，也可以补充画外之音。',
      '印章与题款相伴，朱砂红在墨色青绿间点亮画面。',
      '苏轼“诗中有画，画中有诗”正是诗画互相成就的经典评价。',
    ],
    question: '如果只能题一句诗，你会选哪一句？它最适合放在画面的哪个位置？',
    answer: '开放题：如选“明月松间照”，可题在画面高处月光旁；选“清泉石上流”，可题在泉边近景；选“竹喧归浣女”，可题在竹林一侧。',
    operation: '点击意境图上的“诗卷”“意象窗”红点；点击三个题诗按钮查看下方动态建议并触发星光特效；点击右侧三张翻转卡翻面；双击“题画”印章听古风锣声；可点「重置题画」清空选择。',
    transition: '会题画了，最后一关把打乱的四联摆回原位——去挑战诗画拼图。',
  });
  return p;
}

/** 15 诗画拼图：四联归位：顺序点击拼图，成功彩带与重新开始 */
function buildExtJigsawPage(): Page {
  const p = page('poem-jigsaw', '诗画拼图：四联归位', { type: 'gradient', color: '#F5EFE2', color2: '#E9DEC9', angle: 150 });

  const kicker = pageKicker('诗画工坊 · 加练 · 诗画拼图');
  const title = pageTitle('诗画拼图：把四联放回原位');
  const num = pageNum('15 / 30');
  const intro = nt('画有构图，诗有顺序。四联被打乱了：请在右侧按“起笔 → 承接 → 转折 → 收束”的顺序依次点选诗句，让它们回到左侧画屏的四个位置。', 120, 200, 1680, 44, { size: 23, color: C.inkSoft });

  const leftLabel = sectionLabel('画屏四格 · 等待四联归位', 120, 218, 600);

  const slotSpecs = [
    { label: '① 首联 · 起笔', line: '空山新雨后，天气晚来秋。' },
    { label: '② 颔联 · 承接', line: '明月松间照，清泉石上流。' },
    { label: '③ 颈联 · 转折', line: '竹喧归浣女，莲动下渔舟。' },
    { label: '④ 尾联 · 收束', line: '随意春芳歇，王孙自可留。' },
  ] as const;

  const placeholders: TextNode[] = [];
  const lines: TextNode[] = [];
  const checks: ReturnType<typeof icon>[] = [];
  const slotGroups = slotSpecs.map((spec, index) => {
    const placeholder = nt('点选右侧正确诗句，让它归位', 24, 56, 860, 52, { size: 22, song: true, color: C.inkMuted });
    const line = nt(spec.line, 24, 48, 900, 66, { size: 34, weight: 700, color: C.inkDeep, letterSpacing: 2, visible: false });
    const check = icon({ name: `归位对勾 ${index + 1}`, x: 924, y: 16, width: 44, height: 44, icon: 'check', color: '#3F7A5A', strokeWidth: 2.2, background: { type: 'solid', color: C.tealPale }, radius: 12, visible: false });
    placeholders.push(placeholder);
    lines.push(line);
    checks.push(check);
    return group(
      [
        panel(0, 0, 1000, 130, { fill: '#F3EADB', shadow: false }),
        nt(spec.label, 24, 12, 400, 32, { size: 20, weight: 700, song: true, color: C.cinnabarDeep }),
        placeholder, line, check,
      ],
      { name: `拼图格 ${index + 1} · ${spec.label}`, x: 120, y: 256 + index * 144, width: 1000, height: 130 },
    );
  });

  const successBanner = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1000, height: 48, radius: 12, fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.tealDeep, width: 2 } }),
      icon({ name: '成功对勾图标', x: 12, y: 9, width: 30, height: 30, icon: 'check', color: C.tealDeep, strokeWidth: 2.4 }),
      nt('四联归位！起笔 → 承接 → 转折 → 收束，一首诗就是一幅画。', 52, 6, 920, 36, { size: 19, weight: 600, song: true, color: C.tealDeep }),
    ],
    { name: '拼图成功横幅（初始隐藏）', x: 120, y: 884, width: 1000, height: 48, visible: false },
  );

  const rightPanel = panel(1160, 256, 640, 600, { name: '拼图操作底板' });
  const rightHeader = nt('打乱的诗句 · 按顺序点选', 1184, 270, 560, 36, { size: 22, weight: 700, song: true, color: C.cinnabarDeep });

  const shuffleSpecs = [
    { slot: 1, label: '颔联 · 明月松间照，清泉石上流。', wrong: '还没轮到颔联：先找第一联——起笔点题。' },
    { slot: 3, label: '尾联 · 随意春芳歇，王孙自可留。', wrong: '收束要放最后：先依次放好前三联。' },
    { slot: 0, label: '首联 · 空山新雨后，天气晚来秋。', wrong: '顺序不对：开头应找“起笔”的首联。' },
    { slot: 2, label: '颈联 · 竹喧归浣女，莲动下渔舟。', wrong: '还没轮到颈联：先放首联与颔联，再放转折的颈联。' },
  ] as const;
  const okMessages = [
    '首联归位！空山新雨，起笔就点明时令与氛围。',
    '颔联归位！明月松间、清泉石上，一静一动。',
    '颈联归位！竹喧莲动，画面一下有了生活气息。',
    '尾联归位！春芳可歇，王孙自留，收束全诗。',
  ] as const;

  const confetti = extEffect('poem-jigsaw-confetti', '拼图成功彩带', 'confetti', [C.cinnabar, C.gold, C.tealSoft, '#FBF7EF'], 64);
  const sparkles = extEffect('poem-jigsaw-sparkles', '归位星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 36, { x: 120, y: 250, width: 1000, height: 580 });

  const jigsawButtons = shuffleSpecs.map((spec, index) => btn({
    name: `拼图诗句按钮 ${index + 1} · ${spec.label.slice(0, 2)}`, x: 1184, y: 318 + index * 100, width: 592, height: 84,
    label: spec.label, hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 22, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 18 },
  }));
  const jigsawShakes = jigsawButtons.map((button) => animate(button, 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 }));

  jigsawButtons.forEach((button, index) => {
    const spec = shuffleSpecs[index];
    const slot = spec.slot;
    const isLast = slot === 3;
    const successActions: Action[] = [
      act.setVar('pm_jigsaw_step', String(slot + 1)),
      act.hide(button.id, 'fade'),
      act.hide(placeholders[slot].id, 'fade'),
      act.show(lines[slot].id, 'rise'),
      act.show(checks[slot].id, 'pop'),
      act.show(sparkles.id, 'none'),
      act.audio('asset-poem-chime'),
      act.setVar('pm_jigsaw_msg', okMessages[slot]),
      ...(isLast ? [act.show(successBanner.id, 'pop'), act.show(confetti.id, 'none'), act.audio('asset-poem-success')] : []),
    ];
    interact(button, 'click', [
      act.branch(
        when('pm_jigsaw_step', 'eq', String(slot)),
        successActions,
        [act.play(button.id, jigsawShakes[index].id), act.setVar('pm_jigsaw_msg', spec.wrong)],
      ),
    ]);
  });

  const stepText = nt('已归位：{{pm_jigsaw_step}} / 4 联', 1184, 722, 320, 38, { size: 21, weight: 700, color: C.cinnabarDeep });
  const restartBtn = btn({
    name: '拼图重新开始按钮', x: 1184, y: 772, width: 210, height: 52,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 21, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 18 },
  });
  interact(restartBtn, 'click', [
    act.setVar('pm_jigsaw_step', '0'),
    act.setVar('pm_jigsaw_msg', ''),
    act.resetPage(),
  ]);
  animate(restartBtn, 'pop');
  const jigsawHint = nt('点错会有提示，别急，慢慢想。', 1412, 776, 380, 46, { size: 18, song: true, color: C.inkMuted });
  const msgText = nt('{{pm_jigsaw_msg|先想一想：全诗的第一联是哪两句？点右侧按钮开始拼图。}}', 120, 830, 1000, 48, { size: 21, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' });

  add(
    p, kicker, title, num, intro, leftLabel, ...slotGroups, rightPanel, rightHeader,
    ...jigsawButtons, stepText, restartBtn, jigsawHint, msgText, successBanner, confetti, sparkles,
  );
  addFooter(p, { prevLabel: '题画诗工坊', nextLabel: '诗心竞技场', hint: '按“起笔→承接→转折→收束”的顺序点选右侧诗句，点错会摇晃提示' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(slotGroups[0], 'riseIn', { startMode: 'delay', delay: 440, duration: 360 });
  animate(slotGroups[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 360 });
  animate(slotGroups[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 360 });
  animate(slotGroups[3], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 360 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(rightHeader, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(jigsawButtons[0], 'riseIn', { startMode: 'delay', delay: 760, duration: 340 });
  animate(jigsawButtons[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(jigsawButtons[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(jigsawButtons[3], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 340 });
  animate(stepText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(jigsawHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(msgText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '这一页是诗画工坊的拼图加练。请学生先读一读右侧四句被打乱的诗句，按“起笔—承接—转折—收束”的顺序依次点选：应先点“空山新雨后，天气晚来秋”的首联，再点颔联、颈联，最后点尾联。点对一句，右侧按钮会淡出、左侧画屏对应格子里浮出诗句并出现对勾；点错时按钮会摇晃并给出提示。每点对一句，下方会显示“已归位 x / 4 联”。四联全部归位后会出现成功横幅与彩带，并播放成功提示音。想重新挑战，点「重新开始」即可清零重来。',
    goal: '通过顺序拼图掌握《山居秋暝》四联的先后顺序与“起承转合”的结构，能完整背诵全诗。',
    points: [
      '全诗四联顺序：首联“空山新雨后”→ 颔联“明月松间照”→ 颈联“竹喧归浣女”→ 尾联“随意春芳歇”。',
      '四联结构对应“起笔—承接—转折—收束”，画面由环境到静景，再到人物，最后抒情言志。',
      '点错会摇晃并提示当前该找哪一联，帮助学生自我纠正。',
      '每次点对都有对勾与星光反馈，四联归位后有成功横幅与彩带庆祝。',
    ],
    question: '为什么“竹喧归浣女，莲动下渔舟”这一联放在第三联，而不是第一联？',
    answer: '参考答案：诗的结构是“起—承—转—合”：首联写雨后环境，颔联写静景，颈联由静景转到人物活动（转折），尾联再收束抒情，所以颈联在第三联。',
    operation: '按正确顺序点击右侧四个诗句按钮（是打乱顺序的）；点对后左侧对应格子显示诗句，点错会摇晃并提示；点「重新开始」清除进度并重建页面；成功后出现彩带与成功音。',
    transition: '诗画工坊到此收官！接下来进入「诗心竞技场」，用闯关的方式检验你的诗画功底。',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展章节 06：诗心竞技场（16–21）
/** 16 章节页 · 诗心竞技场：四关闯关卡片与入口按钮 */
function buildExtArenaPage(): Page {
  const p = page('poem-arena', '诗心竞技场', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('第六章 · 诗心竞技场 · POETRY ARENA');
  const title = pageTitle('诗心竞技场：四关闯关，把诗背进心里');
  const num = pageNum('16 / 30');
  const intro = nt('欢迎来到诗心竞技场！这里没有枯燥的背诵，只有好玩的挑战：算术打地鼠、飞花令找“月”、记忆翻牌、意象连线，最后还有限时默写把关。', 120, 198, 1680, 42, { size: 22, color: C.inkSoft });

  const arenaSpecs = [
    { stage: '第 1 关 · 算术打地鼠', name: '松间数鼠', desc: '算一算“3 × 4 − 4 = ?”，得数是几就敲几只地鼠；只能敲对数量，敲多也会失败。', icon: 'target', tone: 'cinnabar', go: 'poem-mole', btnLabel: '去打地鼠' },
    { stage: '第 2 关 · 飞花令', name: '含“月”诗句挑战', desc: '限时 45 秒，在九句诗中找出所有含“月”的诗句，误点会被记录次数。', icon: 'sun', tone: 'gold', go: 'poem-feihua', btnLabel: '去飞花令' },
    { stage: '第 3 关 · 记忆翻牌', name: '诗人名片翻翻看', desc: '翻开六张诗人名片，记住称号、名句与故事；六张全部翻开即通关。', icon: 'user', tone: 'teal', go: 'poem-memory', btnLabel: '去翻名片' },
    { stage: '第 4 关 · 意象连线', name: '诗句与画面配对', desc: '把五句诗与它唤起的画面连起来，五组全部连对才算过关，连错可以重试。', icon: 'link', tone: 'teal', go: 'poem-match', btnLabel: '去连线' },
  ] as const;

  const arenaCards = arenaSpecs.map((spec, index) => group(
    [
      panel(0, 0, 800, 244, { name: `闯关卡底板 · ${spec.name}` }),
      shape('rect', { name: '朱砂竖条', x: 0, y: 28, width: 8, height: 188, radius: 4, fill: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabar : spec.tone === 'gold' ? C.gold : C.tealDeep } }),
      icon({
        name: `闯关图标 · ${spec.name}`, x: 26, y: 28, width: 68, height: 68, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale },
        radius: 18,
      }),
      nt(spec.stage, 114, 22, 480, 32, { size: 19, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 }),
      nt(spec.name, 114, 54, 520, 46, { size: 30, weight: 700, color: C.inkDeep }),
      nt(spec.desc, 28, 112, 600, 78, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.55, valign: 'top' }),
      nt(`0${index + 1}`, 640, 14, 132, 68, { size: 46, weight: 700, song: true, color: '#D9CCB6', align: 'right' }),
    ],
    { name: `闯关卡 ${index + 1} · ${spec.name}`, x: 120 + (index % 2) * 840, y: 268 + Math.floor(index / 2) * 264, width: 800, height: 244 },
  ));

  const arenaButtons = arenaSpecs.map((spec, index) => btn({
    name: `闯关入口按钮 · ${spec.name}`, x: 656 + (index % 2) * 840, y: 430 + Math.floor(index / 2) * 264, width: 240, height: 58,
    label: spec.btnLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 20 },
  }));
  arenaButtons.forEach((button, index) => interact(button, 'click', [act.goto(arenaSpecs[index].go)]));

  const arenaNote = nt('闯关顺序建议：算术打地鼠 → 飞花令 → 记忆翻牌 → 意象连线 → 限时默写。每关都会留下记录，第 29 页「诗画长卷」见！', 120, 802, 1320, 52, { size: 19, song: true, color: C.inkMuted, lineHeight: 1.5 });
  const fifthBtn = miniBtn({ name: '第五关入口按钮 · 限时默写', x: 1480, y: 800, width: 290, height: 56, label: '第 5 关 · 限时默写', icon: 'edit', tone: 'cinnabar' });
  fifthBtn.style.fontSize = 21;
  interact(fifthBtn, 'click', [act.goto('poem-dictation')]);
  const arenaSeal = sealStamp('竞', 1712, 870, 56);
  interact(arenaSeal, 'doubleClick', [act.audio('asset-poem-gong')]);

  add(p, kicker, title, num, intro, ...arenaCards, ...arenaButtons, arenaNote, fifthBtn, arenaSeal);
  addFooter(p, { prevLabel: '诗画拼图', nextLabel: '松间数鼠', hint: '点击「去打地鼠」等按钮进入各关，也可以直接点底部「下一页」开始第 1 关' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(arenaCards[0], 'riseIn', { startMode: 'delay', delay: 380, duration: 380 });
  animate(arenaCards[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(arenaCards[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(arenaCards[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(arenaButtons[0], 'zoomIn', { startMode: 'delay', delay: 720, duration: 320 });
  animate(arenaButtons[1], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(arenaButtons[2], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(arenaButtons[3], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(arenaNote, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(fifthBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(arenaSeal, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(arenaSeal, 'float', { startMode: 'delay', delay: 1000, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '现在进入「诗心竞技场」。这里安排了四关有趣的挑战：第一关“松间数鼠”是算术打地鼠——先算 3 × 4 − 4 的得数，再敲击同样数量的地鼠；第二关“飞花令”要在 45 秒内找出九句诗里所有含“月”的诗句；第三关“诗人名片”要翻开六张记忆翻牌；第四关“意象连线”把诗句和画面配成五组。最后还有第 5 关“限时默写”，60 秒补全四处易错字。请大家先看卡片上的规则，再点右下按钮进入对应关卡；每闯完一关可以回到第 29 页“诗画长卷”查看成果。',
    goal: '了解诗心竞技场各关的玩法与规则，选择关卡开始闯关，激发背诵与积累的兴趣。',
    points: [
      '第 1 关算术打地鼠：先算“3 × 4 − 4 = 8”，再敲击 8 只地鼠，敲多也会失败。',
      '第 2 关飞花令：限时 45 秒找出所有含“月”的诗句；第 3 关记忆翻牌：六张诗人名片全部翻开即通关。',
      '第 4 关意象连线：五组诗句与画面全部连对过关；第 5 关限时默写：60 秒补写四处易错字。',
      '各关的记录会汇总到第 29 页“诗画长卷”，鼓励学生回头查看自己的学习成果。',
    ],
    question: '五关里你最想先挑战哪一关？为什么？',
    answer: '开放题：如“打地鼠”，因为可以边算边玩；如“飞花令”，因为想看看自己记住了多少含“月”的诗句。',
    operation: '点击四张闯关卡上的「去打地鼠」「去飞花令」「去翻名片」「去连线」按钮，或点击右下「第 5 关 · 限时默写」按钮跳转；双击“竞”字印章可听古风锣声。',
    transition: '先热身第 1 关——“松间数鼠”，算对结果，再敲准数量！',
  });
  return p;
}

/** 17 松间数鼠：算术打地鼠（题目 3 × 4 − 4 = 8，敲击 8 只地鼠过关） */
function buildExtMolePage(): Page {
  const p = page('poem-mole', '松间数鼠：打地鼠算术', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('诗心竞技场 · 第 1 关 · 算术打地鼠');
  const title = pageTitle('松间数鼠：算对结果，敲准数量');
  const num = pageNum('17 / 30');
  const intro = nt('“明月松间照”，松林里藏着一窝小地鼠！先算出左侧算式的得数，得数是几，就敲击几只地鼠；敲多了也会失败哦。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  // 左：任务算式与操作区
  const leftPanel = panel(120, 252, 660, 660, { name: '打地鼠任务底板' });
  const taskLabel = nt('任务算式', 150, 268, 300, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 2 });
  const formula = nt('3 × 4 − 4 = ?', 150, 304, 600, 118, { size: 66, weight: 700, color: C.inkDeep, align: 'center', letterSpacing: 3 });
  const taskDesc = nt('得数是几，就敲击几只地鼠；只能敲对数量，敲多了同样失败。', 150, 428, 600, 54, { size: 20, song: true, color: C.inkSoft, align: 'center' });
  const divider = shape('rect', { name: '任务分隔线', x: 150, y: 494, width: 600, height: 2, fill: { type: 'solid', color: C.border } });
  const hitText = nt('已敲击 {{pm_mole_hits}} / 8 只', 150, 506, 600, 62, { size: 40, weight: 700, color: C.cinnabarDeep, align: 'center' });
  const moleMsg = nt('{{pm_mole_msg|先算出得数，再去右侧草坡敲地鼠。}}', 150, 572, 600, 80, { size: 19, song: true, color: C.inkSoft, align: 'center', lineHeight: 1.5 });

  const hintBtn = btn({
    name: '打地鼠看提示按钮', x: 150, y: 664, width: 220, height: 54,
    label: '看提示', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.tealDeep, hoverBackground: '#3F615C', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: '#3F615C', borderWidth: 0, paddingX: 18 },
  });
  interact(hintBtn, 'click', [act.setVar('pm_mole_msg', '提示：先算 3 × 4 = 12，再算 12 − 4 = 8。得数 8 就是你要敲的地鼠数量。')]);
  animate(hintBtn, 'pop');

  const restartBtn = btn({
    name: '打地鼠重新开始按钮', x: 386, y: 664, width: 240, height: 54,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 22, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 18 },
  });
  interact(restartBtn, 'click', [act.setVar('pm_mole_hits', '0'), act.setVar('pm_mole_msg', ''), act.resetPage()]);
  animate(restartBtn, 'pop');

  const moleTimer = timer({
    name: '打地鼠 30 秒计时器', x: 150, y: 738, width: 400, height: 150,
    mode: 'countdown', duration: 30, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 38, radius: 16 },
    shadow: cardShadow,
  });
  interact(moleTimer, 'doubleClick', [act.audio('asset-poem-gong')]);
  const timerTip = nt('挑战提示：手快也要数准，敲多一只就失败。', 570, 756, 190, 96, { size: 17, song: true, color: C.inkMuted, lineHeight: 1.5 });

  // 右：草坡与 10 只地鼠
  const rightPanel = panel(840, 252, 960, 660, { name: '草坡游戏区底板' });
  const grass = shape('ellipse', { name: '草坡', x: 880, y: 330, width: 880, height: 390, fill: { type: 'solid', color: '#E9DFCB', opacity: 0.85 } });
  const rightLabel = nt('松林草坡 · 点一只少一只', 870, 266, 520, 36, { size: 22, weight: 700, song: true, color: C.cinnabarDeep });
  const rightSub = nt('得数 = 敲击目标 · 千万别多敲', 1480, 268, 290, 32, { size: 18, song: true, color: C.inkMuted, align: 'right' });

  const moleShades = ['#8B6B4A', '#9C7A52', '#7E6044', '#A07E52', '#8A6E4B'];
  const moleButtons: ReturnType<typeof btn>[] = [];
  const moleGroups = Array.from({ length: 10 }, (_, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    const shade = moleShades[index % moleShades.length];
    const button = btn({
      name: `地鼠按钮 ${index + 1}`, x: 0, y: 16, width: 140, height: 96,
      label: `地鼠 ${index + 1}`, hoverEffect: 'lift',
      style: { background: shade, hoverBackground: '#B08D62', textColor: '#FBF7EF', fontSize: 21, fontWeight: 700, radius: 48, borderColor: '#6E5638', borderWidth: 0, paddingX: 10 },
    });
    moleButtons.push(button);
    return group(
      [
        shape('ellipse', { name: `地鼠耳朵 · 左 ${index + 1}`, x: 22, y: 0, width: 32, height: 32, fill: { type: 'solid', color: shade }, stroke: { color: '#6E5638', width: 1.5 } }),
        shape('ellipse', { name: `地鼠耳朵 · 右 ${index + 1}`, x: 86, y: 0, width: 32, height: 32, fill: { type: 'solid', color: shade }, stroke: { color: '#6E5638', width: 1.5 } }),
        button,
      ],
      { name: `地鼠 ${index + 1}`, x: 900 + col * 172, y: 372 + row * 168, width: 140, height: 112 },
    );
  });

  const successBanner = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 840, height: 96, radius: 16, fill: { type: 'solid', color: C.tealDeep }, stroke: { color: C.gold, width: 2 } }),
      icon({ name: '成功对勾图标', x: 24, y: 24, width: 48, height: 48, icon: 'check', color: '#FBF7EF', strokeWidth: 2.6 }),
      nt('数对啦！8 只地鼠全部归位', 88, 12, 720, 40, { size: 28, weight: 700, color: '#FBF7EF' }),
      nt('3 × 4 − 4 = 8：先算 3 × 4 = 12，再减 4，得 8。', 88, 52, 720, 32, { size: 19, song: true, color: '#DCE7E3' }),
    ],
    { name: '打地鼠成功横幅（初始隐藏）', x: 900, y: 700, width: 840, height: 96, visible: false },
  );

  const sparkles = extEffect('poem-mole-sparkles', '敲击星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 32, { x: 840, y: 252, width: 960, height: 660 });
  const confetti = extEffect('poem-mole-confetti', '打地鼠成功彩带', 'confetti', [C.cinnabar, C.gold, C.tealSoft, '#FBF7EF'], 64);

  moleButtons.forEach((button, index) => {
    interact(button, 'click', [
      act.hide(moleGroups[index].id, 'pop'),
      act.addVar('pm_mole_hits', '1'),
      act.show(sparkles.id, 'none'),
      act.branch(
        when('pm_mole_hits', 'gte', '8'),
        [
          act.branch(
            when('pm_mole_hits', 'gt', '8'),
            [
              act.setVar('pm_mole_msg', '敲过头啦！算式结果是 8，你多敲了一只。点「重新开始」再来一次。'),
              act.hide(successBanner.id, 'fade'),
              act.hide(confetti.id, 'none'),
            ],
            [
              act.setVar('pm_mole_msg', '太棒了！正好 8 只——3 × 4 − 4 = 8，算得准，敲得也准！'),
              act.show(successBanner.id, 'pop'),
              act.show(confetti.id, 'none'),
              act.audio('asset-poem-success'),
            ],
          ),
        ],
        [act.setVar('pm_mole_msg', '继续数：还差几只？看看「已敲击」就知道啦。'), act.audio('asset-poem-chime')],
      ),
    ]);
  });

  add(
    p, kicker, title, num, intro, leftPanel, taskLabel, formula, taskDesc, divider, hitText, moleMsg,
    hintBtn, restartBtn, moleTimer, timerTip, rightPanel, grass, rightLabel, rightSub,
    ...moleGroups, successBanner, sparkles, confetti,
  );
  addFooter(p, { prevLabel: '诗心竞技场', nextLabel: '飞花令', hint: '先算得数再敲地鼠；点「看提示」看算法，点「重新开始」清零重来' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(taskLabel, 'fadeIn', { startMode: 'delay', delay: 420, duration: 300 });
  animate(formula, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(taskDesc, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(divider, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hitText, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(moleMsg, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(moleTimer, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(timerTip, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 60, duration: 420 });
  animate(grass, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(rightLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(rightSub, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  moleGroups.forEach((mole, index) => {
    animate(mole, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 80 : 40, duration: 320 });
  });

  richNotes(p, {
    minutes: 2,
    script: '第 1 关“松间数鼠”把算术和名句放在一起玩。先看左侧算式：3 × 4 − 4 = ?。请学生口算：3 × 4 = 12，12 − 4 = 8，所以目标是敲 8 只地鼠。等学生算出 8 以后，再到右侧草坡上数着敲：每敲一只地鼠，它就会缩回草坡，“已敲击 x / 8 只”的数字加 1；敲到第 8 只时，会出现成功横幅和彩带，并播放成功提示音。如果敲了第 9 只，就会提示“敲过头啦”，这时可以点「重新开始」把地鼠请回来再挑战一次。也可以点「看提示」查看算法，或用右上角 30 秒计时器给自己计时。提问：为什么游戏要求“只能敲对数量”？——因为诗里的一字一句也要“数准、写准”，多一字少一字都不是原诗。',
    goal: '通过“算得数—敲地鼠”的游戏复习五言律诗“八句四十字”的数量关系，练习专注计数与按数取物。',
    points: [
      '算式 3 × 4 − 4 = 8：先乘后减，结果是 8。',
      '得数是几就敲几只地鼠，敲到 8 只即通关；敲多一只视为失败，需重新开始。',
      '每敲一只地鼠会消失并计数加 1，动态文本显示“已敲击 x / 8 只”。',
      '通关条件是数量准确，而不是单纯比快：细心与准确同样重要。',
    ],
    question: '算式 3 × 4 − 4 的得数是多少？你打算怎样数地鼠才不容易数错？',
    answer: '参考答案：8。可以按“两只一组”或“五只一数”的方式计数，每敲一只停一下，对照“已敲击 x / 8 只”确认进度。',
    operation: '点击右侧任意地鼠按钮敲击，它会缩回草坡并累计“已敲击 x / 8 只”；敲到 8 只触发成功横幅、彩带与成功音；敲到第 9 只会提示“敲过头啦”；点击「看提示」查看算法，点击「重新开始」清零并重建本页；点击 30 秒计时器可计时；双击计时器听古风锣声。',
    transition: '算得快、敲得准！下一关“飞花令”要考考你记住了多少含“月”的诗句。',
  });
  return p;
}

/** 18 飞花令：含“月”诗句限时连点挑战 */
function buildExtFeihuaPage(): Page {
  const p = page('poem-feihua', '飞花令：月字接句挑战', { type: 'gradient', color: '#F6F0E4', color2: '#ECE1CD', angle: 150 });

  const kicker = pageKicker('诗心竞技场 · 第 2 关 · 飞花令');
  const title = pageTitle('飞花令：含“月”诗句限时连点');
  const num = pageNum('18 / 30');
  const intro = nt('飞花令是古人行酒令的一种：指定一个字，轮流说出含这个字的诗句。今天的令字是“月”——在 45 秒内，把九句诗里所有含“月”的句子都点出来！', 120, 196, 1680, 40, { size: 22, color: C.inkSoft });

  const infoPanel = panel(120, 244, 1150, 92, { name: '飞花令状态底板' });
  const foundText = nt('已找到 {{pm_fh_found}} / 5 句含“月”诗句', 150, 256, 560, 40, { size: 26, weight: 700, color: C.cinnabarDeep });
  const wrongText = nt('误点 {{pm_fh_wrong}} 次', 850, 260, 190, 34, { size: 20, weight: 600, color: C.inkMuted, align: 'right' });
  const hintBtn = miniBtn({ name: '飞花令看提示按钮', x: 1060, y: 262, width: 180, height: 56, label: '看提示', icon: 'lightbulb', tone: 'teal' });
  hintBtn.style.fontSize = 21;
  interact(hintBtn, 'click', [act.setVar('pm_fh_msg', '提示：找带“月”字的诗句——“明月”“月是故乡明”“月落乌啼”都算；注意有两句写景诗里没有“月”。')]);

  const fhTimer = timer({
    name: '飞花令 45 秒计时器', x: 1300, y: 238, width: 340, height: 150,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 38, radius: 16 },
    shadow: cardShadow,
  });
  interact(fhTimer, 'doubleClick', [act.audio('asset-poem-gong')]);
  const fhMsg = nt('{{pm_fh_msg|点击含“月”的诗句把它找出来；点错会记录误点次数。}}', 120, 350, 1160, 44, { size: 20, song: true, color: C.cinnabarDeep });

  const poemSpecs = [
    { text: '明月松间照，清泉石上流。— 王维', hit: true },
    { text: '空山不见人，但闻人语响。— 王维', hit: false },
    { text: '海上生明月，天涯共此时。— 张九龄', hit: true },
    { text: '采菊东篱下，悠然见南山。— 陶渊明', hit: false },
    { text: '深林人不知，明月来相照。— 王维', hit: true },
    { text: '大漠孤烟直，长河落日圆。— 王维', hit: false },
    { text: '露从今夜白，月是故乡明。— 杜甫', hit: true },
    { text: '绿树村边合，青山郭外斜。— 孟浩然', hit: false },
    { text: '月落乌啼霜满天，江枫渔火对愁眠。— 张继', hit: true },
  ] as const;

  const gridButtons = poemSpecs.map((spec, index) => btn({
    name: `飞花令诗句按钮 ${index + 1}`, x: 140 + (index % 3) * 544, y: 412 + Math.floor(index / 3) * 154, width: 520, height: 140,
    label: spec.text, hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 22, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 16 },
  }));
  const foundCards = poemSpecs.map((spec, index) => group(
    [
      panel(0, 0, 520, 140, { fill: C.tealPale, stroke: C.tealDeep, shadow: false }),
      icon({ name: '已找到对勾', x: 20, y: 22, width: 40, height: 40, icon: 'check', color: '#3F7A5A', strokeWidth: 2.4 }),
      nt('找到含“月”句', 72, 18, 420, 32, { size: 18, weight: 700, song: true, color: C.tealDeep }),
      nt(spec.text, 72, 54, 430, 70, { size: 21, weight: 700, color: C.inkDeep, lineHeight: 1.45 }),
    ],
    { name: `已找到诗句卡 ${index + 1}`, x: 140 + (index % 3) * 544, y: 412 + Math.floor(index / 3) * 154, width: 520, height: 140, visible: false },
  ));
  const wrongShakes = poemSpecs.map((spec, index) => (spec.hit ? null : animate(gridButtons[index], 'shake', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 480 })));

  const successBanner = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 700, height: 48, radius: 12, fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.tealDeep, width: 2 } }),
      icon({ name: '飞花令成功图标', x: 12, y: 9, width: 30, height: 30, icon: 'check', color: C.tealDeep, strokeWidth: 2.4 }),
      nt('五句全找到！飞花令通关！', 52, 6, 620, 36, { size: 19, weight: 700, song: true, color: C.tealDeep }),
    ],
    { name: '飞花令成功横幅（初始隐藏）', x: 700, y: 872, width: 700, height: 48, visible: false },
  );
  const sparkles = extEffect('poem-fh-sparkles', '找到星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 36, { x: 140, y: 412, width: 1608, height: 448 });
  const confetti = extEffect('poem-fh-confetti', '飞花令成功彩带', 'confetti', [C.cinnabar, C.gold, C.tealSoft, '#FBF7EF'], 64);

  gridButtons.forEach((button, index) => {
    const spec = poemSpecs[index];
    if (spec.hit) {
      interact(button, 'click', [
        act.hide(button.id, 'fade'),
        act.show(foundCards[index].id, 'pop'),
        act.addVar('pm_fh_found', '1'),
        act.show(sparkles.id, 'none'),
        act.audio('asset-poem-chime'),
        act.branch(
          when('pm_fh_found', 'gte', '5'),
          [
            act.setVar('pm_fh_msg', '五句含“月”的诗句全部找到！飞花令通关！'),
            act.show(successBanner.id, 'pop'),
            act.show(confetti.id, 'none'),
            act.audio('asset-poem-success'),
          ],
          [act.setVar('pm_fh_msg', '找到一句！继续找含“月”的诗句，共 5 句。')],
        ),
      ]);
    } else {
      const shake = wrongShakes[index];
      interact(button, 'click', [
        act.addVar('pm_fh_wrong', '1'),
        ...(shake ? [act.play(button.id, shake.id)] : []),
        act.setVar('pm_fh_msg', '这一句里没有“月”字哦，再读一读，换一句试试。'),
      ]);
    }
  });

  const restartBtn = btn({
    name: '飞花令重新开始按钮', x: 140, y: 872, width: 200, height: 48,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 20, fontWeight: 700, radius: 12, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 16 },
  });
  interact(restartBtn, 'click', [act.setVar('pm_fh_found', '0'), act.setVar('pm_fh_wrong', '0'), act.setVar('pm_fh_msg', ''), act.resetPage()]);
  animate(restartBtn, 'pop');
  const fullBtn = miniBtn({ name: '飞花令全屏按钮', x: 356, y: 872, width: 180, height: 48, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  fullBtn.style.fontSize = 19;
  interact(fullBtn, 'click', [act.fullscreen(false)]);
  const fhTip = nt('找到 5 句即通关 · 误点不扣分但会记录', 1420, 876, 380, 40, { size: 18, song: true, color: C.inkMuted, align: 'right' });

  add(
    p, kicker, title, num, intro, infoPanel, foundText, wrongText, hintBtn, fhTimer, fhMsg,
    ...gridButtons, ...foundCards, restartBtn, fullBtn, successBanner, fhTip, sparkles, confetti,
  );
  addFooter(p, { prevLabel: '松间数鼠', nextLabel: '诗人名片', hint: '限时 45 秒找出 5 句含“月”的诗；点错会摇晃计数，点「重新开始」可重来' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(infoPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(foundText, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(wrongText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hintBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(fhTimer, 'riseIn', { startMode: 'delay', delay: 440, duration: 380 });
  animate(fhMsg, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(gridButtons[0], 'riseIn', { startMode: 'delay', delay: 720, duration: 340 });
  gridButtons.slice(1).forEach((button, index) => animate(button, 'riseIn', { startMode: 'withPrev', delay: index % 3 === 0 ? 60 : 40, duration: 340 }));
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(fullBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(fhTip, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '“飞花令”是古人行酒令时的一种文字游戏：定一个字，轮流吟出含这个字的诗句。这一关的令字是“月”。右侧九句诗里藏着五句含“月”的诗句：王维“明月松间照”“深林人不知，明月来相照”、张九龄“海上生明月”、杜甫“月是故乡明”、张继“月落乌啼霜满天”。另外四句——王维“空山不见人”、陶渊明“采菊东篱下”、孟浩然“绿树村边合”、王维“大漠孤烟直”——都不含“月”字，是干扰项。请学生上台点击，点对会变成绿色“已找到”卡片并计数，找齐 5 句出现成功横幅和彩带；点错会摇晃并累计误点次数。右上角 45 秒计时器可用来限时挑战。',
    goal: '在限时找句游戏中积累含“月”的诗句，提高辨识与记忆能力，感受“飞花令”这一传统文字游戏的趣味。',
    points: [
      '含“月”的五句：明月松间照；深林人不知，明月来相照；海上生明月，天涯共此时；露从今夜白，月是故乡明；月落乌啼霜满天。',
      '干扰项均不含“月”：空山不见人、采菊东篱下、绿树村边合、大漠孤烟直（写“日”不写“月”）。',
      '每找对一句计数加 1，找齐 5 句通关并出现彩带；点错会摇晃并累计误点次数，不影响继续作答。',
      '计时器限时 45 秒，可组织小组比拼；点「重新开始」可清零并重新计时。',
    ],
    question: '“大漠孤烟直，长河落日圆”里写的是“日”还是“月”？为什么不能选它？',
    answer: '参考答案：写的是“落日”的“日”，不是“月”；飞花令要求句中必须出现令字“月”，所以不能选。',
    operation: '点击九张诗句卡片；含“月”的句子会变成“已找到”卡片并累计计数，不含“月”的会摇晃并累计误点；右上角 45 秒计时器可开始倒计时；点击「看提示」看找句提示；点击「重新开始」清零并重建页面；双击计时器听古风锣声。',
    transition: '飞花令热身完毕，接下来翻一翻诗人名片，把王维与他的朋友们记在心里。',
  });
  return p;
}

/** 19 诗人名片：记忆翻牌（六张卡片全部翻开通关） */
function buildExtMemoryPage(): Page {
  const p = page('poem-memory', '诗人名片：记忆翻牌', { type: 'gradient', color: '#F6F0E4', color2: '#ECE1CD', angle: 152 });

  const kicker = pageKicker('诗心竞技场 · 第 3 关 · 记忆翻牌');
  const title = pageTitle('诗人名片：翻一翻，记住他们');
  const num = pageNum('19 / 30');
  const intro = nt('六张诗人名片背面对着大家。依次点击卡片翻面，记住每张名片的称号、名句与故事；六张全部翻开，就完成记忆挑战。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const openText = nt('已翻开 {{pm_mem_open}} / 6 张名片', 120, 252, 460, 44, { size: 26, weight: 700, color: C.cinnabarDeep });
  const memMsg = nt('{{pm_mem_msg|点一点卡片翻面，记一记诗人名片。}}', 600, 254, 900, 40, { size: 20, song: true, color: C.inkSoft, align: 'right' });
  const restartBtn = miniBtn({ name: '记忆翻牌重新开始按钮', x: 1560, y: 250, width: 220, height: 48, label: '重新开始', icon: 'refresh', tone: 'cinnabar' });
  restartBtn.style.fontSize = 20;
  interact(restartBtn, 'click', [
    act.setVar('pm_mem_1', '0'), act.setVar('pm_mem_2', '0'), act.setVar('pm_mem_3', '0'),
    act.setVar('pm_mem_4', '0'), act.setVar('pm_mem_5', '0'), act.setVar('pm_mem_6', '0'),
    act.setVar('pm_mem_open', '0'), act.setVar('pm_mem_msg', ''), act.resetPage(),
  ]);

  const cardSpecs = [
    { frontTitle: '① 谁是“诗佛”？', frontBody: '后世称谁为“诗佛”？\n点击翻面，看诗人名片。', backTitle: '王维 · 诗佛', backBody: '王维字摩诘，号摩诘居士，盛唐山水田园诗派代表，与孟浩然并称“王孟”。', backBg: C.tealDeep },
    { frontTitle: '② “王孟”指谁？', frontBody: '与王维并称“王孟”的诗人是谁？\n点击翻面。', backTitle: '孟浩然 · 王孟', backBody: '孟浩然，盛唐山水田园诗派代表，与王维并称“王孟”。名句“绿树村边合，青山郭外斜”。', backBg: C.cinnabar },
    { frontTitle: '③ 田园诗开山者', frontBody: '被誉为田园诗开山者的诗人是谁？\n点击翻面。', backTitle: '陶渊明 · 田园诗', backBody: '东晋诗人陶渊明，田园诗的开创者。名句“采菊东篱下，悠然见南山”。', backBg: C.inkDeep },
    { frontTitle: '④ 诗中有画', frontBody: '“诗中有画，画中有诗”是谁对王维的评价？\n点击翻面。', backTitle: '苏轼 · 经典评价', backBody: '苏轼《书摩诘蓝田烟雨图》：“味摩诘之诗，诗中有画；观摩诘之画，画中有诗。”', backBg: C.tealDeep },
    { frontTitle: '⑤ 隐居辋川', frontBody: '《山居秋暝》写于王维人生哪一段时期？\n点击翻面。', backTitle: '辋川别业 · 半官半隐', backBody: '王维晚年隐居蓝田辋川，购得宋之问旧居筑别业，《山居秋暝》即写于这一时期。', backBg: C.cinnabar },
    { frontTitle: '⑥ 字与号', frontBody: '王维的字和号分别是什么？\n点击翻面。', backTitle: '字摩诘 · 号摩诘居士', backBody: '王维，字摩诘，号摩诘居士，河东蒲州人，开元年间进士，官至尚书右丞。', backBg: C.inkDeep },
  ] as const;

  const memCards = cardSpecs.map((spec, index) => flip({
    name: `诗人名片翻转卡 ${index + 1} · ${spec.backTitle}`, x: 170 + (index % 3) * 540, y: 308 + Math.floor(index / 3) * 292, width: 500, height: 278,
    radius: 18, titleSize: 28, bodySize: 18, hint: '点击翻面',
    front: { title: spec.frontTitle, body: spec.frontBody, background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
    back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.paperLight, accent: C.gold },
  }));

  const successBanner = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 920, height: 44, radius: 12, fill: { type: 'solid', color: C.tealPale }, stroke: { color: C.tealDeep, width: 2 } }),
      icon({ name: '记忆翻牌成功图标', x: 12, y: 7, width: 30, height: 30, icon: 'check', color: C.tealDeep, strokeWidth: 2.4 }),
      nt('六张名片全部翻开，记忆挑战通关！', 52, 4, 840, 36, { size: 19, weight: 700, song: true, color: C.tealDeep }),
    ],
    { name: '记忆翻牌成功横幅（初始隐藏）', x: 500, y: 878, width: 920, height: 44, visible: false },
  );
  const sparkles = extEffect('poem-mem-sparkles', '翻牌星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 32, { x: 140, y: 292, width: 1640, height: 600 });
  const confetti = extEffect('poem-mem-confetti', '记忆翻牌成功彩带', 'confetti', [C.cinnabar, C.gold, C.tealSoft, '#FBF7EF'], 64);

  memCards.forEach((card, index) => {
    interact(card, 'click', [
      act.setVar(`pm_mem_${index + 1}`, '1'),
      act.addVar('pm_mem_open', '1'),
      act.show(sparkles.id, 'none'),
      act.audio('asset-poem-chime'),
      act.branch(
        when('pm_mem_open', 'gte', '6'),
        [
          act.setVar('pm_mem_msg', '六张名片全部翻开，记忆挑战通关！'),
          act.show(successBanner.id, 'pop'),
          act.show(confetti.id, 'none'),
          act.audio('asset-poem-success'),
        ],
        [act.setVar('pm_mem_msg', '名片已翻开，记住称号与名句，继续翻下一张。')],
      ),
    ], { condition: when(`pm_mem_${index + 1}`, 'neq', '1') });
    animate(card, 'hoverLift');
  });

  add(p, kicker, title, num, intro, openText, memMsg, restartBtn, ...memCards, successBanner, sparkles, confetti);
  addFooter(p, { prevLabel: '飞花令', nextLabel: '意象连线', hint: '点击卡片翻面，六张全部翻开即通关；再次点击可翻回背面，但不重复计数' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(openText, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(memMsg, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(restartBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(memCards[0], 'card-flip', { startMode: 'delay', delay: 460, duration: 440 });
  animate(memCards[1], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(memCards[2], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(memCards[3], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(memCards[4], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 440 });
  animate(memCards[5], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 440 });

  richNotes(p, {
    minutes: 2,
    script: '第 3 关是记忆翻牌。六张卡片背面朝上，每张背面都藏着一个关于诗人与《山居秋暝》的小问题：谁是“诗佛”？“王孟”指谁？田园诗的开山者是谁？谁评价王维“诗中有画，画中有诗”？《山居秋暝》写于哪一段时期？王维的字和号是什么？请学生逐张点击翻面，翻到正面后大声读出答案，再翻下一张。每翻开一张新卡片，“已翻开 x / 6 张名片”会增加 1；翻回背面不重复计数。六张全部翻开，就会出现成功横幅与彩带，并播放成功提示音。',
    goal: '通过记忆翻牌巩固王维及山水田园诗派的核心文学常识，形成“诗人—称号—名句—背景”的知识网络。',
    points: [
      '王维字摩诘，号摩诘居士，被后世称为“诗佛”，与孟浩然并称“王孟”。',
      '孟浩然是盛唐山水田园诗派代表；陶渊明是田园诗的开创者。',
      '苏轼《书摩诘蓝田烟雨图》评价：“味摩诘之诗，诗中有画；观摩诘之画，画中有诗。”',
      '王维晚年隐居蓝田辋川，《山居秋暝》正写于半官半隐的辋川时期。',
    ],
    question: '六张名片里，哪一张最能帮你读懂“随意春芳歇，王孙自可留”？为什么？',
    answer: '参考答案：“辋川别业 · 半官半隐”名片——了解王维晚年隐居辋川、亦官亦隐的生活，就能读懂他留恋山居、从容自适的心境。',
    operation: '依次点击六张翻转卡翻面，每张首次翻开时计数加 1 并触发星光特效；翻回背面不重复计数；六张全部翻开触发成功横幅、彩带与成功音；点击「重新开始」清零并重建页面。',
    transition: '名片记住了，下一关用连线把诗句和画面连起来——意象连线！',
  });
  return p;
}

/** 20 意象连线配对：五组诗句与画面连线（计分题） + 配对锦囊翻转卡 */
function buildExtMatchPage(): Page {
  const p = page('poem-match', '意象连线配对', { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 154 });

  const kicker = pageKicker('诗心竞技场 · 第 4 关 · 意象连线');
  const title = pageTitle('意象连线：把诗句与画面连起来');
  const num = pageNum('20 / 30');
  const intro = nt('左边是诗句，右边是它唤起的画面。点击左右两侧，把五组诗句与画面一一连起来；五组全部连对才算过关，连错可以重试。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const matchNode = matching({
    name: '诗句与画面连线配对', x: 120, y: 248, width: 900, height: 620,
    prompt: '连线配对：把诗句与它唤起的画面连起来',
    leftTitle: '诗句', rightTitle: '画面',
    pairs: [
      { id: 'poem-match-pair-1', left: '空山新雨后', right: '雨洗空山，秋意清新' },
      { id: 'poem-match-pair-2', left: '明月松间照', right: '月照松林，清辉斑驳' },
      { id: 'poem-match-pair-3', left: '清泉石上流', right: '泉流石上，清脆有声' },
      { id: 'poem-match-pair-4', left: '竹喧归浣女', right: '竹声先至，浣女归来' },
      { id: 'poem-match-pair-5', left: '莲动下渔舟', right: '莲叶摇动，渔舟顺流' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'pm_match',
    explanation: '首联写雨后空山；颔联一静一动，写明月与清泉；颈联先声后人、先见莲动方知渔舟，写浣女与渔舟——每一句诗都对应一幅画面，这正是“诗中有画”。',
    correctText: '五组全部连对！诗句与画面一一对应。',
    wrongText: '还有没连对的：再读读诗句，想一想它写了什么画面。',
    style: {
      promptColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      activeColor: '#F0D9D3', correctColor: '#3F7A5A', wrongColor: C.cinnabar, accent: C.cinnabar,
      fontSize: 19, radius: 16,
    },
    shadow: cardShadow,
  });

  const tipsLabel = sectionLabel('配对锦囊 · 点击翻面看方法', 1060, 250, 700);
  const tipSpecs = [
    { title: '第一步 · 圈意象', frontTitle: '先看意象', frontBody: '一句诗里藏着哪些意象？\n点击翻面。', backTitle: '第一步 · 圈意象', backBody: '先圈出诗句中的名词：空山、新雨、明月、松林、清泉、竹喧、莲动……', backBg: C.tealDeep },
    { title: '第二步 · 想画面', frontTitle: '再想画面', frontBody: '这些意象构成什么画面？\n点击翻面。', backTitle: '第二步 · 想画面', backBody: '把意象连成一幅画：雨后的山、松间的月、石上的泉、归来的浣女与渔舟。', backBg: C.cinnabar },
    { title: '第三步 · 品情感', frontTitle: '最后读情', frontBody: '画面里藏着什么心情？\n点击翻面。', backTitle: '第三步 · 品情感', backBody: '清幽空明里有生活的暖意，也有“王孙自可留”的从容与归隐之志。', backBg: C.inkDeep },
  ] as const;
  const tipFlips = tipSpecs.map((spec, index) => flip({
    name: `配对锦囊翻转卡 · ${spec.title}`, x: 1060 + index * 250, y: 292, width: 240, height: 300, radius: 16, titleSize: 22, bodySize: 15,
    hint: '点击翻面',
    front: { title: spec.frontTitle, body: spec.frontBody, background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
    back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: C.paperLight, accent: C.gold },
  }));
  tipFlips.forEach((card) => animate(card, 'hoverLift'));

  const matchStatus = nt(
    "配对状态：{{if(pm_match == '1', '全部连对，闯关成功！', if(pm_match == '0', '还有连错，再调整一下。', '尚未提交，加油！'))}}",
    1060, 612, 740, 46, { size: 21, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' },
  );
  const matchReset = miniBtn({ name: '连线配对重置按钮', x: 1060, y: 676, width: 200, height: 50, label: '重置本页', icon: 'refresh', tone: 'ghost' });
  matchReset.style.fontSize = 20;
  interact(matchReset, 'click', [act.setVar('pm_match', ''), act.resetPage()]);
  const matchFull = miniBtn({ name: '连线配对全屏按钮', x: 1276, y: 676, width: 200, height: 50, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  matchFull.style.fontSize = 20;
  interact(matchFull, 'click', [act.fullscreen(false)]);
  const matchHint = nt('小提示：先连最有把握的一组，再逐个排除；连错时两侧卡片会变红提示，修改后重新提交即可。', 1060, 744, 740, 64, { size: 18, song: true, color: C.inkMuted, lineHeight: 1.5 });

  add(p, kicker, title, num, intro, matchNode, tipsLabel, ...tipFlips, matchStatus, matchReset, matchFull, matchHint);
  addFooter(p, { prevLabel: '诗人名片', nextLabel: '限时默写', hint: '先点左侧诗句，再点右侧画面即可连线；全部连对后点「提交检查」看解析' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(matchNode, 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 460 });
  animate(tipsLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(tipFlips[0], 'card-flip', { startMode: 'delay', delay: 460, duration: 420 });
  animate(tipFlips[1], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(tipFlips[2], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(matchStatus, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(matchReset, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(matchFull, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(matchHint, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '第 4 关“意象连线”把诗句和画面配成五组。先请学生读左侧诗句：“空山新雨后”“明月松间照”“清泉石上流”“竹喧归浣女”“莲动下渔舟”，再想每句诗写了什么画面：“雨洗空山，秋意清新”“月照松林，清辉斑驳”“泉流石上，清脆有声”“竹声先至，浣女归来”“莲叶摇动，渔舟顺流”。操作时先点左侧诗句，再点右侧画面即可连线；全部连对后提交，会显示正确反馈与解析；若有连错，卡片会变红提示，修改后重新提交即可。右侧三张“配对锦囊”翻转卡教方法：先圈意象，再想画面，最后品情感。',
    goal: '能准确说出五句诗各自描绘的画面，掌握“圈意象—想画面—品情感”的赏析方法，完成连线配对计分题。',
    points: [
      '空山新雨后—雨洗空山，秋意清新；明月松间照—月照松林，清辉斑驳；清泉石上流—泉流石上，清脆有声。',
      '竹喧归浣女—竹声先至，浣女归来；莲动下渔舟—莲叶摇动，渔舟顺流。',
      '赏析三步：圈意象 → 想画面 → 品情感。',
      '连线是计分题：全部连对得分，连错可重试，作答时先找最有把握的一组。',
    ],
    question: '“竹喧归浣女”为什么不是先看到浣女，而是先听到“竹喧”？',
    answer: '参考答案：诗人先写竹林喧响的声音，再引出浣女归来，先声后人，既写出山居的幽静，又让画面有了生活气息，是以动衬静。',
    operation: '点击左侧诗句与右侧画面完成连线，全部连对后点「提交检查」；右侧三张翻转卡可点击翻面查看配对方法；点击「重置本页」清空作答并重建页面；点击「全屏展示」可全屏。',
    transition: '意象连线过关！最后一关是限时默写，60 秒把易错字写正确。',
  });
  return p;
}

/** 21 限时默写闯关：四处易错字默写填空（计分题） + 60 秒计时 + 易错字翻转卡 */
function buildExtDictationPage(): Page {
  const p = page('poem-dictation', '限时默写闯关', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('诗心竞技场 · 第 5 关 · 限时默写');
  const title = pageTitle('限时默写：把易错字写正确');
  const num = pageNum('21 / 30');
  const intro = nt('最后一关是限时默写：60 秒内补全四句诗的空缺。注意“照、渔舟、王孙、秋”这些字，写错一笔都不算对。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const dictBlank = fillBlank({
    name: '限时默写填空题', x: 120, y: 248, width: 1040, height: 620,
    prefix: '限时默写 · 第 1 题',
    question: '补写《山居秋暝》中的空缺诗句。',
    blanks: [
      { id: 'poem-dict-1', label: '① 明月松间 ______，清泉石上流。', placeholder: '填一字', answers: ['照'], width: 110 },
      { id: 'poem-dict-2', label: '② 竹喧归浣女，莲动下 ______。', placeholder: '填两字', answers: ['渔舟'], width: 130 },
      { id: 'poem-dict-3', label: '③ 随意春芳歇，______ 自可留。', placeholder: '填两字', answers: ['王孙'], width: 130 },
      { id: 'poem-dict-4', label: '④ 空山新雨后，天气晚来 ______。', placeholder: '填一字', answers: ['秋'], width: 110 },
    ],
    explanation: '① “照”写月光穿过松林；② “渔舟”顺流而下；③ “王孙”是诗人自指；④ “秋”点明时令。注意“照”“渔”“王孙”不要写错别字。',
    correctText: '四处全对！易错字“照、渔舟、王孙、秋”都写对了。',
    wrongText: '还有空没填对：再想想每句诗的上下文。',
    variableName: 'pm_fill',
    style: {
      questionColor: C.inkDeep, textColor: C.inkDeep, cardBg: C.paperLight, cardBorder: C.border,
      inputBg: C.paper, inputBorder: '#B9AB94', focusColor: C.cinnabar, accent: C.cinnabar,
      correctColor: '#3F7A5A', wrongColor: C.cinnabar, fontSize: 20, questionSize: 25, radius: 16,
    },
    shadow: cardShadow,
  });

  const timerLabel = nt('限时 60 秒 · 写完点「提交检查」', 1200, 214, 400, 30, { size: 21, weight: 600, song: true, color: C.cinnabarDeep, letterSpacing: 1 });
  const dictTimer = timer({
    name: '默写 60 秒计时器', x: 1200, y: 252, width: 340, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 40, radius: 16 },
    shadow: cardShadow,
  });
  interact(dictTimer, 'doubleClick', [act.audio('asset-poem-gong')]);

  const hintCard = group(
    [
      panel(0, 0, 600, 170, { fill: '#F1E6D3', shadow: false }),
      icon({ name: '默写提示图标', x: 22, y: 20, width: 38, height: 38, icon: 'lightbulb', color: '#A8772E', strokeWidth: 2.2 }),
      nt('默写小提示', 70, 16, 300, 40, { size: 26, weight: 700, color: C.inkDeep }),
      nt('先默读全诗，再逐空填写；写完后点「提交检查」，系统会告诉你哪一空要改。注意“照、渔舟、王孙、秋”的写法。', 24, 64, 520, 86, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.55, valign: 'top' }),
    ],
    { name: '默写提示卡', x: 1200, y: 420, width: 600, height: 170 },
  );
  const hsTip = hotspot({
    name: '热点 · 默写口诀', x: 1738, y: 436, width: 44, height: 44, label: '默写口诀', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 360,
    tip: '默写口诀：首联雨后空山，颔联月照泉流，颈联竹喧莲动，尾联春芳可留。易错字：照、渔、歇、留，写时看清偏旁。',
  });
  const sparkles = extEffect('poem-dict-sparkles', '默写星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 28, { x: 1200, y: 420, width: 600, height: 170 });
  interact(hsTip, 'click', [act.show(sparkles.id, 'none'), act.audio('asset-poem-chime')]);

  const dictFlips = [
    flip({
      name: '易错字翻转卡 · 照与渔', x: 1200, y: 610, width: 290, height: 280, radius: 16, titleSize: 23, bodySize: 15,
      hint: '点击翻面',
      front: { title: '易错字 ①', body: '“松间照”的“照”和“渔舟”的“渔”，\n哪里容易写错？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '照 · 渔', body: '“照”下部是四点底，不要写成“昭”；“渔”是三点水加“鱼”，指捕鱼，不是“鱼舟”。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '易错字翻转卡 · 歇与留', x: 1510, y: 610, width: 290, height: 280, radius: 16, titleSize: 23, bodySize: 15,
      hint: '点击翻面',
      front: { title: '易错字 ②', body: '“春芳歇”的“歇”和“王孙自可留”的“留”，\n怎样记牢？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '歇 · 留', body: '“歇”是停歇，引申为凋谢消散；“留”是留下——春花尽可凋谢，山中秋色却值得留下。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
  ];
  dictFlips.forEach((card) => animate(card, 'hoverLift'));

  const dictReset = miniBtn({ name: '默写重置按钮', x: 1200, y: 896, width: 180, height: 42, label: '重置默写', icon: 'refresh', tone: 'ghost' });
  dictReset.style.fontSize = 19;
  interact(dictReset, 'click', [act.setVar('pm_fill', '0'), act.resetPage()]);
  const dictFull = miniBtn({ name: '默写全屏按钮', x: 1400, y: 896, width: 180, height: 42, label: '全屏展示', icon: 'monitor', tone: 'ghost' });
  dictFull.style.fontSize = 19;
  interact(dictFull, 'click', [act.fullscreen(false)]);
  const dictHint = nt('按 F 全屏 · 可随时重置', 1600, 898, 200, 36, { size: 17, song: true, color: C.inkMuted });

  add(p, kicker, title, num, intro, dictBlank, timerLabel, dictTimer, hintCard, hsTip, ...dictFlips, dictReset, dictFull, dictHint, sparkles);
  addFooter(p, { prevLabel: '意象连线', nextLabel: '诗韵生活', hint: '60 秒内补全四处诗句并点「提交检查」；注意“照、渔舟、王孙、秋”的写法' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(timerLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(dictTimer, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(hintCard, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(hsTip, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(dictFlips[0], 'card-flip', { startMode: 'delay', delay: 520, duration: 420 });
  animate(dictFlips[1], 'card-flip', { startMode: 'withPrev', delay: 90, duration: 420 });
  animate(dictReset, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(dictFull, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(dictHint, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '第 5 关“限时默写”考查最容易写错的字。请学生先看题干，在 60 秒内补全四处空缺：①“明月松间照”，填“照”；②“莲动下渔舟”，填“渔舟”；③“王孙自可留”，填“王孙”；④“天气晚来秋”，填“秋”。写完点「提交检查」，系统会指出哪一空需要修改；答题时也可以点右上角计时器计 60 秒。右侧两张“易错字”翻转卡可点击翻面：提醒“照”下部是四点底，“渔”是三点水加“鱼”，“歇”是停歇、引申为凋谢，“留”是留下。点击“默写口诀”红点可看提示。',
    goal: '当堂默写《山居秋暝》中的四处关键空缺，辨析“照、渔、歇、留、王孙、秋”等易错字，养成规范书写的习惯。',
    points: [
      '四处答案：① 照；② 渔舟；③ 王孙；④ 秋。',
      '易错字：“照”下部是四点底，不要写成“昭”；“渔”是三点水加“鱼”，不要写成“鱼舟”。',
      '“歇”是停歇、引申为凋谢消散；“王孙”是诗人自指。',
      '限时 60 秒作答，提交后可查看解析；点「重置默写」可清空重做。',
    ],
    question: '为什么“渔舟”的“渔”不能写成“鱼”？“王孙自可留”的“王孙”指的是谁？',
    answer: '参考答案：“渔舟”指捕鱼的船，“渔”是动词“捕鱼”，所以有三点水；“王孙”原指贵族子弟，这里诗人借指自己。',
    operation: '在四处空格中填写答案后点击「提交检查」；点击右上角 60 秒计时器开始倒计时；点击“默写口诀”红点看提示并触发星光；点击两张易错字卡片翻面；点击「重置默写」清空作答并重建页面；双击计时器听古风锣声。',
    transition: '五关全部闯完！接下来离开竞技场，去看看《山居秋暝》怎样走进音乐、自然与我们的生活。',
  });
  return p;
}

// ---------------------------------------------------------------- 扩展章节 07：诗韵生活（22–29）
/** 22 章节页 · 诗韵生活：跨学科与生活应用入口 */
function buildExtLifePage(): Page {
  const p = page('poem-life', '诗韵生活', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('第七章 · 诗韵生活 · POETRY IN LIFE');
  const title = pageTitle('诗韵生活：让《山居秋暝》走进今天');
  const num = pageNum('22 / 30');
  const intro = nt('一首好诗不只停在课本里。这一章，我们给它配上音乐，去山间做一次自然观察，为生活写一句文案，当一回小小讲解员，再把王维的“空山”读深、读广。', 120, 198, 1680, 42, { size: 22, color: C.inkSoft });

  const lifeSpecs = [
    { stage: '第一站 · 诗与音乐', name: '给秋夜配一段音乐', desc: '选古琴、竹笛或编钟，调节配乐速度，再读两张吟诵小知识卡。', icon: 'music', tone: 'teal', go: 'poem-music', btnLabel: '去配乐' },
    { stage: '第二站 · 秋暝物候', name: '在诗里做自然观察', desc: '点击六处景物红点，记录秋雨、明月、松林、清泉的物候小知识。', icon: 'leaf', tone: 'gold', go: 'poem-nature', btnLabel: '去观察' },
    { stage: '第三站 · 生活文案', name: '把诗写进今天的文案', desc: '选场景、心情与意象，自动生成你的秋日文案，再听推荐语。', icon: 'edit', tone: 'cinnabar', go: 'poem-copywrite', btnLabel: '写文案' },
    { stage: '第四站 · 小小讲解员', name: '练一段解说词', desc: '跟着讲解四步搭框架，用 60 秒计时练习，当一回小小讲解员。', icon: 'mic', tone: 'teal', go: 'poem-guide', btnLabel: '去讲解' },
  ] as const;

  const lifeCards = lifeSpecs.map((spec, index) => group(
    [
      panel(0, 0, 800, 244, { name: `生活站底板 · ${spec.name}` }),
      shape('rect', { name: '朱砂竖条', x: 0, y: 28, width: 8, height: 188, radius: 4, fill: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabar : spec.tone === 'gold' ? C.gold : C.tealDeep } }),
      icon({
        name: `生活站图标 · ${spec.name}`, x: 26, y: 28, width: 68, height: 68, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale },
        radius: 18,
      }),
      nt(spec.stage, 114, 22, 480, 32, { size: 19, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 }),
      nt(spec.name, 114, 54, 540, 46, { size: 30, weight: 700, color: C.inkDeep }),
      nt(spec.desc, 28, 112, 600, 78, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.55, valign: 'top' }),
      nt(`0${index + 1}`, 640, 14, 132, 68, { size: 46, weight: 700, song: true, color: '#D9CCB6', align: 'right' }),
    ],
    { name: `生活站卡片 ${index + 1} · ${spec.name}`, x: 120 + (index % 2) * 840, y: 268 + Math.floor(index / 2) * 264, width: 800, height: 244 },
  ));

  const lifeButtons = lifeSpecs.map((spec, index) => btn({
    name: `生活站入口按钮 · ${spec.name}`, x: 656 + (index % 2) * 840, y: 430 + Math.floor(index / 2) * 264, width: 240, height: 58,
    label: spec.btnLabel, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 20 },
  }));
  lifeButtons.forEach((button, index) => interact(button, 'click', [act.goto(lifeSpecs[index].go)]));

  const stripSpecs = [
    { label: '比较阅读 · 第 27 页', go: 'poem-compare' },
    { label: '文化寻根 · 第 28 页', go: 'poem-culture' },
    { label: '诗画长卷 · 第 29 页', go: 'poem-gallery' },
  ] as const;
  const stripButtons = stripSpecs.map((spec, index) => btn({
    name: `拓展入口按钮 · ${spec.label}`, x: 120 + index * 420, y: 800, width: 400, height: 56,
    label: spec.label, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 21, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 20 },
  }));
  stripButtons.forEach((button, index) => interact(button, 'click', [act.goto(stripSpecs[index].go)]));
  const stripNote = nt('也可以按顺序走完整章，最后到诗画长卷看成果。', 1380, 802, 400, 52, { size: 18, song: true, color: C.inkMuted });
  const lifeSeal = sealStamp('韵', 1712, 870, 56);
  interact(lifeSeal, 'doubleClick', [act.audio('asset-poem-gong')]);

  add(p, kicker, title, num, intro, ...lifeCards, ...lifeButtons, ...stripButtons, stripNote, lifeSeal);
  addFooter(p, { prevLabel: '限时默写', nextLabel: '诗与音乐', hint: '点击卡片上的「去配乐」等按钮进入各站，或按底部「下一页」从第一站开始' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(lifeCards[0], 'riseIn', { startMode: 'delay', delay: 380, duration: 380 });
  animate(lifeCards[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(lifeCards[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(lifeCards[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 380 });
  animate(lifeButtons[0], 'zoomIn', { startMode: 'delay', delay: 720, duration: 320 });
  animate(lifeButtons[1], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(lifeButtons[2], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(lifeButtons[3], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(stripButtons[0], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(stripButtons[1], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(stripButtons[2], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(stripNote, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(lifeSeal, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(lifeSeal, 'float', { startMode: 'delay', delay: 1100, duration: 2600 });

  richNotes(p, {
    minutes: 2,
    script: '这一章我们把《山居秋暝》带出课本，走进生活。请看四张卡片：第一站“诗与音乐”，为秋夜选一件乐器、调一调配乐速度；第二站“秋暝物候”，在诗里做一次自然观察；第三站“生活文案”，把诗句写进今天的表达；第四站“小小讲解员”，练一段属于自己的解说词。下面还有三个拓展入口：比较阅读王维的“空山”、文化寻根看山水田园诗脉、最后到“诗画长卷”看学习成果。请大家按自己的兴趣点按钮进入，也可以一路按顺序走完整章。',
    goal: '了解“诗韵生活”章节的跨学科与生活应用任务，选择喜欢的站点进入，感受古诗与今天的联系。',
    points: [
      '第一站诗与音乐：选乐器、调配乐速度，了解平仄与押韵；第二站秋暝物候：从自然角度观察诗中景物。',
      '第三站生活文案：把诗句化用进日常表达；第四站小小讲解员：练习口头解说。',
      '拓展入口：比较阅读（王维的“空山”）、文化寻根（山水田园诗脉）、诗画长卷（学习成果展）。',
      '这一章强调跨学科与生活应用：诗可以和音乐、自然、表达连在一起。',
    ],
    question: '如果把《山居秋暝》推荐给一位没读过它的人，你会从音乐、画面还是生活感悟入手？为什么？',
    answer: '开放题：如从音乐入手，古琴的清微淡远最适合“明月松间照，清泉石上流”；如从画面入手，可讲“诗中有画”；如从生活感悟入手，可谈“王孙自可留”的从容。',
    operation: '点击四张卡片右下方的「去配乐」「去观察」「写文案」「去讲解」按钮跳转相应页面；点击底部三个拓展入口按钮可直达第 27、28、29 页；双击“韵”字印章听古风锣声。',
    transition: '先走进第一站“诗与音乐”，给《山居秋暝》选一件最合适的乐器。',
  });
  return p;
}

/** 23 诗与音乐：三种配乐乐器选择 + 配乐速度滑块与建议分支 + 两张吟诵翻转卡 */
function buildExtMusicPage(): Page {
  const p = page('poem-music', '诗与音乐：为秋暝配乐', { type: 'gradient', color: '#F5EFE3', color2: '#EAE0CD', angle: 152 });

  const kicker = pageKicker('诗韵生活 · 第一站 · 诗与音乐');
  const title = pageTitle('给秋夜配乐：三种乐器，一段吟诵');
  const num = pageNum('23 / 30');
  const intro = nt('古人读诗常要吟诵，甚至配乐而歌。如果为《山居秋暝》配乐，你会选古琴、竹笛还是编钟？先选乐器，再拖动滑块调节配乐速度。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const leftPanel = panel(120, 250, 840, 640, { name: '配乐选择底板' });
  const leftHeader = nt('① 选择配乐乐器 · 点击试听', 150, 264, 600, 40, { size: 24, weight: 700, color: C.inkDeep });

  const instSpecs = [
    {
      pick: '古琴', label: '古琴 · 清微淡远', icon: 'music', tone: 'teal', audio: 'asset-poem-chime',
      title: '古琴 · 清微淡远', body: '古琴音色清、淡、远，余音悠长。最适合“明月松间照，清泉石上流”的空明澄澈：琴声像月光一样慢慢铺开，留给听众大片留白。',
    },
    {
      pick: '竹笛', label: '竹笛 · 清脆悠扬', icon: 'mic', tone: 'gold', audio: 'asset-poem-chime',
      title: '竹笛 · 清脆悠扬', body: '竹笛音色明亮清脆，带一点山野气息。适合“竹喧归浣女，莲动下渔舟”：笛声一起，竹林沙沙、浣女归来的画面就活了。',
    },
    {
      pick: '编钟', label: '编钟 · 庄重古朴', icon: 'bell', tone: 'cinnabar', audio: 'asset-poem-gong',
      title: '编钟 · 庄重古朴', body: '编钟音色庄重浑厚，余韵悠长。适合开篇“空山新雨后，天气晚来秋”的时空定调：一声钟响，秋意与暮色一起落下来。',
    },
  ] as const;

  const instButtons = instSpecs.map((spec, index) => btn({
    name: `配音乐器按钮 · ${spec.pick}`, x: 150 + index * 260, y: 316, width: 240, height: 62,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 20, fontWeight: 700, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 14 },
  }));

  const instPlaceholder = group(
    [
      panel(0, 0, 760, 220, { fill: '#F3EADB', shadow: false }),
      nt('点击上方乐器按钮，这里会出现对应的配乐理由。', 60, 74, 640, 70, { size: 23, song: true, color: C.inkMuted, align: 'center' }),
    ],
    { name: '配乐理由占位提示', x: 150, y: 404, width: 760, height: 220 },
  );

  const instCards = instSpecs.map((spec, index) => group(
    [
      panel(0, 0, 760, 220, { fill: '#F3EADB', shadow: false }),
      icon({
        name: `乐器图标 · ${spec.pick}`, x: 22, y: 24, width: 56, height: 56, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale }, radius: 14,
      }),
      nt(spec.title, 92, 26, 640, 42, { size: 27, weight: 700, color: C.inkDeep }),
      nt(spec.body, 24, 88, 712, 112, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.6, valign: 'top' }),
    ],
    { name: `配乐理由卡 · ${spec.pick}`, x: 150, y: 404, width: 760, height: 220, visible: false },
  ));

  const pickText = nt('当前配乐：{{pm_music_pick|点击上方乐器按钮，为秋夜选一件乐器}}', 150, 640, 760, 42, { size: 23, weight: 700, color: C.cinnabarDeep });

  const leftFlips = [
    flip({
      name: '吟诵翻转卡 · 平仄', x: 150, y: 700, width: 360, height: 184, radius: 16, titleSize: 22, bodySize: 14,
      hint: '点击翻面',
      front: { title: '平仄是什么？', body: '读古诗为什么要讲“平仄”？\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '平仄 · 声调起伏', body: '古汉语字音分平声与仄声。五言律诗讲究平仄相间，读来高低起伏、朗朗上口；诵读不必死记，读出节奏即可。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '吟诵翻转卡 · 押韵', x: 530, y: 700, width: 380, height: 184, radius: 16, titleSize: 22, bodySize: 14,
      hint: '点击翻面',
      front: { title: '这首诗押什么韵？', body: '《山居秋暝》的韵脚在哪里？\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '韵脚 · 秋、流、舟、留', body: '“秋、流、舟、留”同押一个韵部，每联末字相押，读来回环动听，也把四联串成一体。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
  ];
  leftFlips.forEach((card) => animate(card, 'hoverLift'));

  const rightPanel = panel(1000, 250, 800, 640, { name: '配乐速度底板' });
  const rightHeader = nt('② 调节配乐速度 · 拖动滑块', 1030, 264, 600, 40, { size: 24, weight: 700, color: C.inkDeep });
  const tempoSlider = slider({
    name: '配乐速度滑块', x: 1030, y: 316, width: 740, height: 110,
    label: '配乐速度', min: 40, max: 120, step: 10, value: 70, unit: '拍/分', decimals: 0,
    showValue: true, variableName: 'pm_music_tempo', syncFromVariable: true,
    trackColor: '#E7DBC5', fillColor: C.cinnabar, thumbColor: C.gold, textColor: C.inkDeep, fontSize: 20,
  });
  const tempoReadout = nt('当前速度：{{pm_music_tempo}} 拍/分 · 五言诗句按“二二一”停顿', 1030, 436, 740, 36, { size: 20, weight: 600, color: C.cinnabarDeep });
  const adviceBtn = btn({
    name: '配乐建议按钮', x: 1030, y: 486, width: 230, height: 54,
    label: '配乐建议', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 18 },
  });
  interact(adviceBtn, 'click', [
    act.setVar('pm_music_advice', '正在听你的配乐速度…'),
    act.wait(400),
    act.branch(
      when('pm_music_tempo', 'gte', '100'),
      [act.setVar('pm_music_advice', '偏快：像赶路的脚步。五言诗宜从容，建议降到 70 拍/分左右，句尾留一点余音。')],
      [
        act.branch(
          when('pm_music_tempo', 'lte', '50'),
          [act.setVar('pm_music_advice', '偏慢：容易拖沓。可以保持深情，但注意每句“二二一”停顿，让节奏有呼吸。')],
          [act.setVar('pm_music_advice', '速度适中：70 拍/分左右，正好读出“空山新雨后”的舒缓与“明月松间照”的宁静。')],
        ),
      ],
    ),
  ]);
  animate(adviceBtn, 'pop');
  const adviceText = nt('{{pm_music_advice|调好速度后点「配乐建议」，系统会给出节奏建议。}}', 1280, 480, 490, 104, { size: 18, song: true, color: C.inkSoft, lineHeight: 1.5 });

  const mixCard = panel(1030, 606, 740, 244, { name: '配乐搭配小抄底板', fill: '#F3EADB', shadow: false });
  const mixHeader = nt('配乐搭配小抄', 1060, 618, 500, 36, { size: 24, weight: 700, color: C.inkDeep });
  const mixRows = [
    '古琴 → 颔联：明月松间照，清泉石上流',
    '竹笛 → 颈联：竹喧归浣女，莲动下渔舟',
    '编钟 → 首联：空山新雨后，天气晚来秋',
  ].map((text, index) => nt(text, 1060, 662 + index * 48, 620, 40, { size: 20, song: true, color: C.inkDeep }));
  const mixTip = nt('吟诵提示：读诗句要“二二一”停顿，尾联放慢收束。', 1060, 808, 620, 30, { size: 17, song: true, color: C.inkMuted });
  const hsMix = hotspot({
    name: '热点 · 配乐搭配', x: 1720, y: 622, width: 40, height: 40, label: '搭配', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '古琴清微淡远配颔联“明月松间照，清泉石上流”；竹笛清脆悠扬配颈联“竹喧归浣女，莲动下渔舟”；编钟庄重古朴配首联“空山新雨后，天气晚来秋”。',
  });
  const hsYin = hotspot({
    name: '热点 · 吟诵提示', x: 1720, y: 802, width: 40, height: 40, label: '吟诵', labelPosition: 'left',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '吟诵古诗先读准节奏：五言多作“二二一”，如“空山 / 新雨 / 后”；再把颔联读轻、颈联读活、尾联读缓。',
  });
  interact(hsMix, 'click', [act.audio('asset-poem-chime')]);
  interact(hsYin, 'click', [act.audio('asset-poem-chime')]);

  const sparkles = extEffect('poem-music-sparkles', '配乐星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 36, { x: 150, y: 404, width: 760, height: 220 });

  instButtons.forEach((button, index) => {
    interact(button, 'click', [
      act.setVar('pm_music_pick', instSpecs[index].pick),
      act.show(instCards[index].id, 'rise'),
      ...instCards.filter((_, other) => other !== index).map((card) => act.hide(card.id, 'none')),
      act.show(sparkles.id, 'none'),
      act.audio(instSpecs[index].audio),
    ]);
    animate(button, 'pop');
  });

  add(
    p, kicker, title, num, intro, leftPanel, leftHeader,
    ...instButtons, instPlaceholder, ...instCards, pickText, ...leftFlips,
    rightPanel, rightHeader, tempoSlider, tempoReadout, adviceBtn, adviceText,
    mixCard, mixHeader, ...mixRows, mixTip, hsMix, hsYin, sparkles,
  );
  addFooter(p, { prevLabel: '诗韵生活', nextLabel: '秋暝物候', hint: '选乐器看配乐理由，拖滑块调速度，点「配乐建议」听节奏建议，再翻两张吟诵卡' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(leftHeader, 'riseIn', { startMode: 'delay', delay: 420, duration: 320 });
  animate(instButtons[0], 'riseIn', { startMode: 'withPrev', delay: 30, duration: 320 });
  animate(instButtons[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(instButtons[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(instPlaceholder, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(pickText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(leftFlips[0], 'card-flip', { startMode: 'withPrev', delay: 70, duration: 400 });
  animate(leftFlips[1], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 400 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(rightHeader, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(tempoSlider, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(tempoReadout, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(adviceBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(adviceText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(mixCard, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(mixHeader, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  mixRows.forEach((row) => animate(row, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 }));
  animate(mixTip, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(hsMix, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(hsYin, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '给《山居秋暝》配乐，要先想“哪件乐器的音色最像这句诗”。请学生依次点古琴、竹笛、编钟三个按钮：古琴清微淡远，适合颔联“明月松间照，清泉石上流”的空明；竹笛清脆悠扬，适合颈联“竹喧归浣女，莲动下渔舟”的灵动；编钟庄重古朴，适合首联的时空定调。选好后，拖动“配乐速度”滑块（40—120 拍/分），再点「配乐建议」，系统会按速度给出不同建议。最后请学生翻一翻左下的两张吟诵卡：一张讲平仄，一张讲押韵——“秋、流、舟、留”同押一个韵部，所以读来回环动听。',
    goal: '能从音色与意境的角度为诗句选择合适的配乐，了解五言律诗的节奏、平仄与押韵常识，并能为配乐调整合适的速度。',
    points: [
      '古琴清微淡远配颔联，竹笛清脆悠扬配颈联，编钟庄重古朴配首联。',
      '配乐速度 70 拍/分左右较适合朗诵五言诗；过快会赶拍，过慢会拖沓。',
      '平仄让诗句读来高低起伏；《山居秋暝》韵脚“秋、流、舟、留”同押一个韵部。',
      '吟诵时每句按“二二一”停顿，颔联读轻、颈联读活、尾联读缓。',
    ],
    question: '为什么古琴更适合“明月松间照，清泉石上流”，而不是“竹喧归浣女，莲动下渔舟”？',
    answer: '参考答案：古琴音色清、淡、远，余音悠长，适合空明澄澈的静景；竹笛清脆明亮，更有生活气息，更适合“竹喧”“莲动”的灵动画面。',
    operation: '点击三个乐器按钮，切换配乐理由卡并听提示音（编钟为古风锣声）；拖动“配乐速度”滑块；点击「配乐建议」触发等待与条件分支；点击两张吟诵翻转卡翻面；点击右侧“搭配”“吟诵”红点看提示。',
    transition: '配好了音乐，下一站我们去山间做一次自然观察，看看诗里的秋雨、明月与松林。',
  });
  return p;
}

/** 24 秋暝物候：自然观察笔记（六个物候热点 + 三张物候翻转卡 + 夜幕萤火） */
function buildExtNaturePage(): Page {
  const p = page('poem-nature', '秋暝物候：自然观察笔记', { type: 'gradient', color: '#F5EFE3', color2: '#EADFCB', angle: 154 });

  const kicker = pageKicker('诗韵生活 · 第二站 · 秋暝物候');
  const title = pageTitle('秋暝物候：在诗里做一次自然观察');
  const num = pageNum('24 / 30');
  const intro = nt('《山居秋暝》像一份秋天傍晚的观察记录：雨、月、松、泉、竹、莲，各有各的变化。点击左侧观察站的六个红点，记录每一处景物背后的自然小知识。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const boardPanel = panel(120, 250, 900, 620, { name: '自然观察站底板' });
  const boardLabel = nt('自然观察站 · 点红点记录物候', 150, 264, 600, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep });

  const cloud1 = shape('ellipse', { name: '雨云 · 一', x: 170, y: 318, width: 170, height: 74, fill: { type: 'solid', color: '#C4D1CC' } });
  const cloud2 = shape('ellipse', { name: '雨云 · 二', x: 215, y: 296, width: 118, height: 62, fill: { type: 'solid', color: '#D5DFDB' } });
  const rain1 = shape('rect', { name: '雨丝 · 一', x: 200, y: 402, width: 4, height: 26, radius: 2, fill: { type: 'solid', color: C.teal, opacity: 0.7 } });
  const rain2 = shape('rect', { name: '雨丝 · 二', x: 232, y: 416, width: 4, height: 22, radius: 2, fill: { type: 'solid', color: C.teal, opacity: 0.7 } });
  const rain3 = shape('rect', { name: '雨丝 · 三', x: 264, y: 400, width: 4, height: 26, radius: 2, fill: { type: 'solid', color: C.teal, opacity: 0.7 } });
  const rain4 = shape('rect', { name: '雨丝 · 四', x: 296, y: 414, width: 4, height: 22, radius: 2, fill: { type: 'solid', color: C.teal, opacity: 0.7 } });
  const moonHalo = shape('ellipse', { name: '明月光晕', x: 672, y: 292, width: 160, height: 160, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 2, opacity: 0.6 } });
  const moon = shape('ellipse', { name: '明月', x: 708, y: 328, width: 92, height: 92, fill: { type: 'solid', color: '#F8F1DF' }, stroke: { color: '#D8C9A9', width: 3 } });
  const pine1 = shape('triangle', { name: '松 · 一', x: 400, y: 430, width: 100, height: 150, fill: { type: 'solid', color: C.teal, opacity: 0.58 } });
  const pine2 = shape('triangle', { name: '松 · 二', x: 470, y: 408, width: 124, height: 172, fill: { type: 'solid', color: '#5F827D', opacity: 0.64 } });
  const pine3 = shape('triangle', { name: '松 · 三', x: 566, y: 442, width: 86, height: 136, fill: { type: 'solid', color: C.tealDeep, opacity: 0.62 } });
  const bamboo1 = shape('rect', { name: '竹竿 · 一', x: 770, y: 440, width: 6, height: 180, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.82 } });
  const bamboo2 = shape('rect', { name: '竹竿 · 二', x: 796, y: 462, width: 6, height: 158, radius: 3, fill: { type: 'solid', color: '#4F6C52', opacity: 0.82 } });
  const bamboo3 = shape('rect', { name: '竹竿 · 三', x: 822, y: 448, width: 6, height: 172, radius: 3, fill: { type: 'solid', color: '#5E7B5F', opacity: 0.82 } });
  const bambooLeaf1 = shape('ellipse', { name: '竹叶 · 一', x: 758, y: 480, width: 36, height: 12, rotation: -28, fill: { type: 'solid', color: '#6E9A72' } });
  const bambooLeaf2 = shape('ellipse', { name: '竹叶 · 二', x: 806, y: 520, width: 36, height: 12, rotation: 24, fill: { type: 'solid', color: '#7FA884' } });
  const bambooLeaf3 = shape('ellipse', { name: '竹叶 · 三', x: 784, y: 560, width: 34, height: 11, rotation: -22, fill: { type: 'solid', color: '#6E9A72' } });
  const spring1 = shape('ellipse', { name: '泉面水纹', x: 500, y: 700, width: 180, height: 44, fill: { type: 'none', color: C.teal, color2: C.teal, angle: 0, opacity: 1 }, stroke: { color: C.teal, width: 4, opacity: 0.8 } });
  const spring2 = shape('ellipse', { name: '泉面高光', x: 536, y: 714, width: 104, height: 24, fill: { type: 'none', color: C.tealSoft, color2: C.tealSoft, angle: 0, opacity: 1 }, stroke: { color: C.tealSoft, width: 3, opacity: 0.9 } });
  const stone = shape('ellipse', { name: '溪石', x: 636, y: 706, width: 50, height: 24, fill: { type: 'solid', color: '#C9BEA9' }, stroke: { color: '#A99B84', width: 1.5 } });
  const lotusLeaf1 = shape('ellipse', { name: '莲叶 · 一', x: 300, y: 716, width: 104, height: 32, fill: { type: 'solid', color: C.teal, opacity: 0.72 } });
  const lotusLeaf2 = shape('ellipse', { name: '莲叶 · 二', x: 372, y: 730, width: 88, height: 28, fill: { type: 'solid', color: '#5C807B', opacity: 0.7 } });
  const boat = shape('ellipse', { name: '渔舟船身', x: 336, y: 684, width: 90, height: 20, fill: { type: 'solid', color: '#5B4634' } });
  const petal1 = shape('ellipse', { name: '莲瓣 · 左', x: 356, y: 656, width: 18, height: 34, rotation: -20, fill: { type: 'solid', color: '#D98C8C' } });
  const petal2 = shape('ellipse', { name: '莲瓣 · 中', x: 372, y: 652, width: 18, height: 36, fill: { type: 'solid', color: '#E3A0A0' } });
  const petal3 = shape('ellipse', { name: '莲瓣 · 右', x: 388, y: 656, width: 18, height: 34, rotation: 20, fill: { type: 'solid', color: '#D98C8C' } });

  const natureSpecs = [
    { key: '秋雨', x: 250, y: 372, labelPos: 'bottom', color: C.tealDeep, focus: '秋雨 · 雨后空气洁净，山色更清', tip: '“空山新雨后”：秋季雨后空气湿润洁净，尘埃被雨水带走，山色更清；雨后降温，也带来“晚来秋”的凉意。' },
    { key: '明月', x: 744, y: 356, labelPos: 'bottom', color: '#B88A3E', focus: '明月 · 秋夜空气干燥，月色更亮', tip: '“明月松间照”：秋天空气干燥、云量较少，月光显得格外清亮。松林是常绿针叶树，深色树冠衬得月色更明。' },
    { key: '松林', x: 500, y: 556, labelPos: 'right', color: C.tealDeep, focus: '松林 · 常绿针叶，四季常青', tip: '松树四季常青、耐寒耐旱，是山居常见的树种。月光穿过松枝，形成斑驳光影——古人说“松间”，正是这层光影。' },
    { key: '竹喧', x: 856, y: 520, labelPos: 'left', color: '#5E7B5F', focus: '竹喧 · 竹叶细长，风过有声', tip: '“竹喧归浣女”：竹子中空、叶片细长，风过或人穿行时会沙沙作响。先闻竹声、再见浣女，是“先声后人”的写法。' },
    { key: '清泉', x: 560, y: 690, labelPos: 'bottom', color: C.teal, focus: '清泉 · 雨后泉水量增，水声清脆', tip: '“清泉石上流”：新雨之后山泉水量增加，水流清冽；泉水在石上流过，发出清脆声响，是以动衬静的细节。' },
    { key: '莲舟', x: 360, y: 690, labelPos: 'top', color: C.cinnabar, focus: '莲舟 · 初秋莲叶尚存，舟行叶动', tip: '“莲动下渔舟”：莲是夏秋开花的水生植物，初秋莲叶尚存；莲叶摇动，才知有渔舟顺流而下——先见动、后见舟。' },
  ] as const;
  const natureHotspots = natureSpecs.map((spec) => hotspot({
    name: `热点 · ${spec.key}`, x: spec.x, y: spec.y, width: 44, height: 44, label: spec.key, labelPosition: spec.labelPos,
    color: spec.color, labelColor: C.inkDeep, pulse: true, tipWidth: 340, tip: spec.tip,
  }));
  const natureSparkles = extEffect('poem-nature-sparkles', '观察星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 28, { x: 120, y: 250, width: 900, height: 620 });
  natureHotspots.forEach((spot, index) => {
    interact(spot, 'click', [act.setVar('pm_nature_focus', natureSpecs[index].focus), act.audio('asset-poem-chime'), act.show(natureSparkles.id, 'none')]);
  });

  const natureNow = nt('当前观察：{{pm_nature_focus|点击观察站红点，记录一处物候观察}}', 120, 880, 900, 42, { size: 20, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' });

  const noteLabel = sectionLabel('物候笔记 · 点击翻面看解释', 1040, 250, 700);
  const noteFlips = [
    flip({
      name: '物候翻转卡 · 雨后空气', x: 1040, y: 294, width: 760, height: 170, radius: 16, titleSize: 23, bodySize: 16,
      hint: '点击翻面',
      front: { title: '为什么雨后山色更清？', body: '“空山新雨后”——新雨洗去尘埃，远山为什么看起来更清？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '雨后的空气', body: '雨水会带走空气中的尘埃，雨后空气湿润洁净，远山看起来更清、更绿；同时气温下降，所以“天气晚来秋”。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '物候翻转卡 · 秋夜月光', x: 1040, y: 476, width: 760, height: 170, radius: 16, titleSize: 23, bodySize: 16,
      hint: '点击翻面',
      front: { title: '为什么秋天的月亮特别亮？', body: '“明月松间照”——秋天的月亮真的更亮吗？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '秋夜月色', body: '秋季空气干燥、水汽与云量较少，月光透过空气时损失更少，看起来更清亮；加上深色松林衬托，月色更显皎洁。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
    flip({
      name: '物候翻转卡 · 初秋莲叶', x: 1040, y: 658, width: 760, height: 170, radius: 16, titleSize: 23, bodySize: 16,
      hint: '点击翻面',
      front: { title: '初秋为什么还有莲叶？', body: '“莲动下渔舟”——不是夏天才赏莲吗？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '初秋的莲', body: '莲是夏秋开花的水生植物，初秋莲叶尚存。莲叶随水波或舟行摇动，诗人先写“莲动”，再引“渔舟”，画面由静到动。', background: C.inkDeep, color: C.paperLight, accent: C.gold },
    }),
  ];
  noteFlips.forEach((card) => animate(card, 'hoverLift'));

  const fireflies = extEffect('poem-nature-fireflies', '山间萤火', 'fireflies', ['#F4D06F', '#D9B26E', '#BFD8C4', '#FBF7EF'], 40, { x: 120, y: 250, width: 900, height: 620 });
  const nightBtn = miniBtn({ name: '夜幕观察按钮', x: 1040, y: 848, width: 240, height: 52, label: '夜幕观察', icon: 'eye', tone: 'teal' });
  nightBtn.style.fontSize = 21;
  interact(nightBtn, 'click', [
    act.branch(
      when('pm_nature_night', 'eq', '0'),
      [
        act.setVar('pm_nature_night', '1'),
        act.show(fireflies.id, 'none'),
        act.setVar('pm_nature_msg', '夜幕降临：萤火点点，月光更显清亮——“明月松间照”的山夜就是这样安静。'),
        act.audio('asset-poem-chime'),
      ],
      [
        act.setVar('pm_nature_night', '0'),
        act.hide(fireflies.id, 'fade'),
        act.setVar('pm_nature_msg', '夜深了，把萤火收起来，让山居回到安静。'),
      ],
    ),
  ]);
  const nightMsg = nt('{{pm_nature_msg|点「夜幕观察」，点亮山间萤火，看看夜晚的山居。}}', 1300, 842, 500, 66, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.5 });

  add(
    p, kicker, title, num, intro, boardPanel, boardLabel,
    cloud1, cloud2, rain1, rain2, rain3, rain4, moonHalo, moon, pine1, pine2, pine3,
    bamboo1, bamboo2, bamboo3, bambooLeaf1, bambooLeaf2, bambooLeaf3,
    spring1, spring2, stone, lotusLeaf1, lotusLeaf2, boat, petal1, petal2, petal3,
    ...natureHotspots, natureNow, noteLabel, ...noteFlips, nightBtn, nightMsg, natureSparkles, fireflies,
  );
  addFooter(p, { prevLabel: '诗与音乐', nextLabel: '生活文案', hint: '点观察站上六个红点记录物候，翻三张物候笔记，再点「夜幕观察」点亮萤火' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(boardPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(boardLabel, 'riseIn', { startMode: 'delay', delay: 420, duration: 300 });
  const natureShapes = [cloud1, cloud2, rain1, rain2, rain3, rain4, moonHalo, moon, pine1, pine2, pine3, bamboo1, bamboo2, bamboo3, bambooLeaf1, bambooLeaf2, bambooLeaf3, spring1, spring2, stone, lotusLeaf1, lotusLeaf2, boat, petal1, petal2, petal3];
  natureShapes.forEach((item, index) => animate(item, 'fadeIn', { startMode: 'withPrev', delay: index === 0 ? 40 : 24, duration: 300 }));
  natureHotspots.forEach((spot, index) => animate(spot, 'zoomIn', { startMode: 'withPrev', delay: index === 0 ? 80 : 40, duration: 320 }));
  animate(natureNow, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(noteLabel, 'fadeIn', { startMode: 'delay', delay: 760, duration: 300 });
  animate(noteFlips[0], 'card-flip', { startMode: 'withPrev', delay: 40, duration: 420 });
  animate(noteFlips[1], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(noteFlips[2], 'card-flip', { startMode: 'withPrev', delay: 80, duration: 420 });
  animate(nightBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(nightMsg, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });

  richNotes(p, {
    minutes: 2,
    script: '《山居秋暝》也能当成一份秋天傍晚的自然观察记录。请学生依次点击观察站上的六个红点：秋雨带来洁净空气与凉爽；秋天的空气干燥、云少，月色更清亮；松树常绿耐寒，松间才见斑驳光影；竹叶细长，风过有声；新雨后山泉水量增加，泉水在石上发出清脆水声；莲是夏秋开花的水生植物，初秋莲叶尚存，莲叶摇动才知渔舟顺流。点击红点后，“当前观察”会记录这条物候知识。再看右侧三张“物候笔记”翻转卡，最后点击「夜幕观察」，点亮山间萤火，感受夜晚的山居。',
    goal: '从自然与物候的角度重新观察《山居秋暝》中的景物，体会古诗与自然科学的联系，培养细致的观察与表达能力。',
    points: [
      '“空山新雨后”：雨水带走尘埃、空气洁净，雨后降温带来秋凉。',
      '“明月松间照”：秋季空气干燥、云量少，月色更清亮；松树常绿，深色松林衬出月光。',
      '“竹喧归浣女”：竹叶细长，风过或人穿行沙沙作响，先声后人。',
      '“清泉石上流”：雨后泉水更丰，水声清脆；“莲动下渔舟”：初秋莲叶尚存，先见莲动再知渔舟。',
    ],
    question: '为什么诗人说“空山新雨后，天气晚来秋”，而不是“天气午来秋”？',
    answer: '参考答案：一场新雨过后，傍晚气温下降，凉意渐生，秋意才真正显出来；同时傍晚光线渐暗，月色与山色更清幽，所以“晚来秋”更贴合观察。',
    operation: '依次点击观察站六个红点，观察下方“当前观察”变化并听提示音、触发星光；点击三张“物候笔记”翻转卡翻面；点击「夜幕观察」切换萤火特效与提示；点击底部按钮翻页。',
    transition: '看完了诗里的自然，我们也学着用一句诗，写一条属于今天的生活文案。',
  });
  return p;
}

/** 25 一句诗的生活文案：场景 / 心情 / 意象三组选择 + 动态文案生成 + 推荐语分支 */
function buildExtCopywritePage(): Page {
  const p = page('poem-copywrite', '一句诗的生活文案', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('诗韵生活 · 第三站 · 生活文案');
  const title = pageTitle('一句诗的生活文案：把秋暝写进今天');
  const num = pageNum('25 / 30');
  const intro = nt('古诗也可以很“生活”。选一个场景、一种心情、一个意象，看看《山居秋暝》怎样变成你的秋日文案；再点「生成推荐语」，听听为什么这样搭配。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const leftPanel = panel(120, 250, 700, 660, { name: '文案选择底板' });
  const sceneLabel = nt('① 选场景', 150, 264, 400, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 });
  const moodLabel = nt('② 选心情', 150, 378, 400, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 });
  const imageLabel = nt('③ 选意象', 150, 492, 400, 34, { size: 22, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 });

  const sparkles = extEffect('poem-copy-sparkles', '文案星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 36, { x: 870, y: 306, width: 900, height: 310 });

  const choiceButtons: ReturnType<typeof btn>[] = [];
  const addChoice = (label: string, x: number, y: number, variable: string, name: string): void => {
    const button = btn({
      name, x, y, width: 168, height: 54, label, hoverEffect: 'lift',
      style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 21, fontWeight: 600, radius: 12, borderColor: C.border, borderWidth: 2, paddingX: 10 },
    });
    interact(button, 'click', [act.setVar(variable, label), act.show(sparkles.id, 'none'), act.audio('asset-poem-chime')]);
    animate(button, 'pop');
    choiceButtons.push(button);
  };
  const sceneOptions = ['晚自习后', '周末登山', '中秋夜读'];
  const moodOptions = ['想安静', '想家', '很治愈'];
  const imageOptions = ['明月', '清泉', '竹喧'];
  sceneOptions.forEach((label, index) => addChoice(label, 150 + index * 176, 306, 'pm_copy_scene', `场景按钮 · ${label}`));
  moodOptions.forEach((label, index) => addChoice(label, 150 + index * 176, 420, 'pm_copy_mood', `心情按钮 · ${label}`));
  imageOptions.forEach((label, index) => addChoice(label, 150 + index * 176, 534, 'pm_copy_image', `意象按钮 · ${label}`));

  const adviceBtn = btn({
    name: '生成推荐语按钮', x: 150, y: 616, width: 250, height: 56,
    label: '生成推荐语', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 21, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 16 },
  });
  const resetBtn = btn({
    name: '文案重新选择按钮', x: 424, y: 616, width: 206, height: 56,
    label: '重新选择', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 21, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 16 },
  });
  interact(resetBtn, 'click', [
    act.setVar('pm_copy_scene', ''), act.setVar('pm_copy_mood', ''), act.setVar('pm_copy_image', ''), act.setVar('pm_copy_advice', ''),
    act.resetPage(),
  ]);
  const adviceText = nt('{{pm_copy_advice|选好三项后点「生成推荐语」，系统会告诉你这句文案为什么适合你。}}', 150, 688, 640, 96, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.55 });
  const tipText = nt('小贴士：好文案 = 真实的场景 + 具体的心情 + 恰当的诗句。引用诗句时记得加引号并注明作者。', 150, 800, 640, 86, { size: 18, song: true, color: C.inkMuted, lineHeight: 1.55 });

  interact(adviceBtn, 'click', [
    act.setVar('pm_copy_advice', '正在分析你的文案搭配…'),
    act.wait(400),
    act.branch(
      when('pm_copy_scene', 'eq', ''),
      [act.setVar('pm_copy_advice', '先选一个场景吧——晚自习后、周末登山或中秋夜读，文案才有着落。')],
      [
        act.branch(
          when('pm_copy_mood', 'eq', ''),
          [act.setVar('pm_copy_advice', '场景选好了，再选一种心情：想安静、想家，还是觉得很治愈？')],
          [
            act.branch(
              when('pm_copy_image', 'eq', ''),
              [act.setVar('pm_copy_advice', '最后选一个意象——明月、清泉或竹喧，诗句才会“有画面”。')],
              [
                act.branch(
                  when('pm_copy_image', 'eq', '明月'),
                  [act.setVar('pm_copy_advice', '配“明月”很合适：“明月松间照”自带清冷月光，放在夜晚的场景最动人。记得加引号并注明王维。')],
                  [
                    act.branch(
                      when('pm_copy_image', 'eq', '清泉'),
                      [act.setVar('pm_copy_advice', '配“清泉”很合适：“清泉石上流”让人听见水声，适合“想安静”“很治愈”的心情。')],
                      [act.setVar('pm_copy_advice', '配“竹喧”很合适：“竹喧归浣女”先声后人，画面有生活气，文案一下有了温度。')],
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ],
    ),
  ]);
  animate(adviceBtn, 'pop');
  animate(resetBtn, 'pop');

  const rightPanel = panel(840, 250, 960, 660, { name: '文案展示底板' });
  const rightHeader = nt('我的秋日文案', 870, 262, 500, 36, { size: 23, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 });
  const hsTip = hotspot({
    name: '热点 · 文案锦囊', x: 1720, y: 256, width: 40, height: 40, label: '锦囊', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '文案小锦囊：场景具体一点、心情真实一点、诗句贴合一点——就能写出不油腻的“生活文案”。',
  });
  const postcard = group(
    [
      panel(0, 0, 900, 310, { fill: '#FBF7EF', stroke: C.border }),
      shape('rect', { name: '文案竖条', x: 0, y: 0, width: 8, height: 310, radius: 4, fill: { type: 'solid', color: C.cinnabar } }),
      nt(
        '{{if(pm_copy_scene == \'晚自习后\', \'晚自习下课，风里有了秋意。\', if(pm_copy_scene == \'周末登山\', \'周末登山，雨后山色正好。\', if(pm_copy_scene == \'中秋夜读\', \'中秋夜读，月光落在书页上。\', \'先选“场景”，文案会自动生成。\')))}}',
        36, 26, 820, 56, { size: 28, weight: 600, color: C.inkDeep },
      ),
      nt(
        '{{if(pm_copy_mood == \'想安静\', \'想借一句“空山新雨后”，把心放静。\', if(pm_copy_mood == \'想家\', \'忽然读懂“王孙自可留”：心有所安处，便是归处。\', if(pm_copy_mood == \'很治愈\', \'被“明月松间照，清泉石上流”治愈了。\', \'再选一种“心情”。\')))}}',
        36, 90, 820, 56, { size: 28, weight: 600, color: C.inkDeep },
      ),
      nt(
        '{{if(pm_copy_image == \'明月\', \'今夜月色很好，想分享给你。\', if(pm_copy_image == \'清泉\', \'听一听山泉的声音，烦恼就流走了。\', if(pm_copy_image == \'竹喧\', \'竹叶沙沙，像有人在远处轻轻说话。\', \'最后选一个“意象”。\')))}}',
        36, 154, 820, 56, { size: 28, weight: 600, color: C.inkDeep },
      ),
      nt('—— 王维《山居秋暝》', 36, 240, 820, 44, { size: 22, song: true, color: C.inkMuted, align: 'right' }),
    ],
    { name: '秋日文案明信片', x: 870, y: 306, width: 900, height: 310 },
  );

  const copyFlips = [
    flip({
      name: '文案翻转卡 · 借景', x: 870, y: 644, width: 430, height: 240, radius: 16, titleSize: 24, bodySize: 16,
      hint: '点击翻面',
      front: { title: '怎样让文案有画面？', body: '“晚自习下课，风里有了秋意”\n用了什么方法？点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '借景入园', body: '先写眼前的景物：风、月、山色、泉声，让读者“看见”场景；再把诗句放进来，画面就有了古意。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '文案翻转卡 · 化用', x: 1320, y: 644, width: 450, height: 240, radius: 16, titleSize: 24, bodySize: 16,
      hint: '点击翻面',
      front: { title: '引用诗句要注意什么？', body: '直接抄一句诗就够了？\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '引用要“合身”', body: '先看诗句与场景、心情是否契合：写安静可用“空山新雨后”，写月光可用“明月松间照”；引用时加引号并注明作者更规范。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
  ];
  copyFlips.forEach((card) => animate(card, 'hoverLift'));

  add(
    p, kicker, title, num, intro, leftPanel, sceneLabel, moodLabel, imageLabel,
    ...choiceButtons, adviceBtn, resetBtn, adviceText, tipText,
    rightPanel, rightHeader, hsTip, postcard, ...copyFlips, sparkles,
  );
  addFooter(p, { prevLabel: '秋暝物候', nextLabel: '小小讲解员', hint: '分别点选场景、心情、意象，看右侧文案自动生成；再点「生成推荐语」听点评' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(leftPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(sceneLabel, 'riseIn', { startMode: 'delay', delay: 420, duration: 300 });
  animate(choiceButtons[0], 'riseIn', { startMode: 'withPrev', delay: 30, duration: 300 });
  animate(choiceButtons[1], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(choiceButtons[2], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(moodLabel, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(choiceButtons[3], 'riseIn', { startMode: 'withPrev', delay: 30, duration: 300 });
  animate(choiceButtons[4], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(choiceButtons[5], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(imageLabel, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(choiceButtons[6], 'riseIn', { startMode: 'withPrev', delay: 30, duration: 300 });
  animate(choiceButtons[7], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(choiceButtons[8], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(adviceBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(resetBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(adviceText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(tipText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(rightPanel, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(rightHeader, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hsTip, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(postcard, 'riseIn', { startMode: 'withPrev', delay: 50, duration: 400 });
  animate(copyFlips[0], 'card-flip', { startMode: 'delay', delay: 780, duration: 420 });
  animate(copyFlips[1], 'card-flip', { startMode: 'withPrev', delay: 90, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '古诗离我们并不远。这一页让学生用《山居秋暝》写一条今天的朋友圈文案。先请一位学生分别点选“场景、心情、意象”三组按钮：比如“晚自习后 + 想安静 + 明月”，右侧明信片会实时拼出三行文案，再落款“——王维《山居秋暝》”。选完点「生成推荐语」，系统会先等待再按选择给出针对性的理由，并提醒引用诗句要加引号、注明作者。最后请学生翻一翻下方两张翻转卡：一张讲“借景”，先写眼前景物再放诗句；一张讲“化用”，引用要贴合场景与心情，不能生搬硬套。',
    goal: '能把古诗自然化用到生活表达中，写出有场景、有心情、有意象的生活文案，并懂得规范引用诗句。',
    points: [
      '三组选择：场景（晚自习后 / 周末登山 / 中秋夜读）、心情（想安静 / 想家 / 很治愈）、意象（明月 / 清泉 / 竹喧）。',
      '文案写法：先写具体场景与真实心情，再让诗句自然“落”进来。',
      '引用诗句要“合身”：写安静可用“空山新雨后”，写月光可用“明月松间照”。',
      '规范引用：给诗句加引号，并注明作者或出处。',
    ],
    question: '“晚自习下课，风里有了秋意”这句文案，为什么比直接写“今天很凉快”更有味道？',
    answer: '参考答案：它用具体的场景和轻微的细节（风里的秋意）唤起画面与感受，再配合诗句就有了意境，不空泛也不说教。',
    operation: '分别点选场景、心情、意象三组按钮（共 9 个），观察右侧明信片三行文案实时变化并触发星光；点击「生成推荐语」触发等待与多层条件分支；点击「重新选择」清空并重建页面；点击两张翻转卡翻面；点击“锦囊”红点看提示。',
    transition: '文案写好了，如果让你站到讲台上把它讲出来呢？下一站练一练小小讲解员。',
  });
  return p;
}

/** 26 小小讲解员：讲解四步步骤条 + 动态讲解稿 + 60 秒计时 + 三张讲解锦囊 */
function buildExtGuidePage(): Page {
  const p = page('poem-guide', '小小讲解员：解说词挑战', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('诗韵生活 · 第四站 · 小小讲解员');
  const title = pageTitle('小小讲解员：为《山居秋暝》写一段解说词');
  const num = pageNum('26 / 30');
  const intro = nt('博物馆里、课堂上，都需要有人把一首诗讲给大家听。跟着“讲解四步”搭好框架，再用 60 秒计时练习，你也能当一回小小讲解员。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const guideStepper = stepper({
    name: '讲解四步步骤条', x: 120, y: 250, width: 900, height: 176,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'pm_guide_step',
    steps: [
      { id: 'poem-guide-step-1', title: '定对象', desc: '诗题、作者与背景', icon: 'target' },
      { id: 'poem-guide-step-2', title: '抓画面', desc: '按诗句顺序说画面', icon: 'image' },
      { id: 'poem-guide-step-3', title: '讲手法', desc: '引诗句说表现手法', icon: 'layers' },
      { id: 'poem-guide-step-4', title: '传情感', desc: '点出主旨与收获', icon: 'heart' },
    ],
    style: {
      accent: C.cinnabar, doneColor: C.tealDeep, lineColor: C.border, titleColor: C.inkDeep,
      descColor: C.inkSoft, cardBg: C.paperLight, borderColor: C.border,
      titleSize: 20, descSize: 15, radius: 14,
    },
    shadow: cardShadow,
  });

  const guideCard = panel(120, 450, 900, 310, { name: '讲解稿框架底板' });
  const guideText = nt(
    `{{if(pm_guide_step == '0', '① 定对象：先介绍诗题、作者与背景——“《山居秋暝》是唐代王维的五言律诗，写于他隐居辋川时期。”', if(pm_guide_step == '1', '② 抓画面：按诗句顺序说出画面——雨后的空山、松间的明月、石上的清泉、归来的浣女与渔舟。', if(pm_guide_step == '2', '③ 讲手法：点出以动衬静、视听结合、情景交融，并引用诗句作证。', '④ 传情感：用两三句话收束——诗人借秋山晚景表达对山居生活的热爱与归隐之志。')))}}`,
    150, 468, 740, 224, { size: 26, weight: 600, color: C.inkDeep, lineHeight: 1.7, valign: 'top' },
  );
  const guideStepText = nt(
    "{{if(pm_guide_step == '0', '当前步骤：① 定对象', if(pm_guide_step == '1', '当前步骤：② 抓画面', if(pm_guide_step == '2', '当前步骤：③ 讲手法', '当前步骤：④ 传情感')))}}",
    150, 702, 740, 36, { size: 20, weight: 600, color: C.cinnabarDeep },
  );
  const hsOpen = hotspot({
    name: '热点 · 开场示范', x: 930, y: 466, width: 44, height: 44, label: '开场', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '开场可以这样讲：“同学们好，今天我要为大家介绍一首唐诗——王维的《山居秋暝》。”',
  });
  const hsClose = hotspot({
    name: '热点 · 结尾示范', x: 930, y: 700, width: 44, height: 44, label: '结尾', labelPosition: 'left',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 340,
    tip: '结尾可以这样收束：“一首《山居秋暝》，八句四十字，写尽秋夜山居的清幽与自在。”',
  });
  const guideSparkles = extEffect('poem-guide-sparkles', '讲解台星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 28, { x: 120, y: 450, width: 900, height: 310 });
  interact(hsOpen, 'click', [act.show(guideSparkles.id, 'none'), act.audio('asset-poem-chime')]);
  interact(hsClose, 'click', [act.show(guideSparkles.id, 'none'), act.audio('asset-poem-chime')]);
  const guideNote = nt('讲解小诀窍：先自己说一遍，再对着计时器练习；语速放慢，句尾留一点停顿，听众才跟得上。', 120, 788, 900, 60, { size: 19, song: true, color: C.inkMuted, lineHeight: 1.5 });

  const timerLabel = nt('讲解计时 · 限时 60 秒', 1060, 214, 400, 30, { size: 21, weight: 600, song: true, color: C.cinnabarDeep, letterSpacing: 1 });
  const guideTimer = timer({
    name: '讲解 60 秒计时器', x: 1060, y: 250, width: 340, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.inkDeep, bg: C.paperLight, borderColor: C.border, accent: C.cinnabar, fontSize: 40, radius: 16 },
    shadow: cardShadow,
  });
  interact(guideTimer, 'doubleClick', [act.audio('asset-poem-gong')]);

  const hintCard = group(
    [
      panel(0, 0, 380, 160, { fill: '#F1E6D3', shadow: false }),
      icon({ name: '讲解提示图标', x: 20, y: 18, width: 36, height: 36, icon: 'lightbulb', color: '#A8772E', strokeWidth: 2.2 }),
      nt('讲解小提示', 66, 14, 280, 40, { size: 24, weight: 700, color: C.inkDeep }),
      nt('先一句话介绍诗题与作者，再按四联顺序讲画面，最后点出手法与情感。', 22, 60, 336, 90, { size: 18, song: true, color: C.inkSoft, lineHeight: 1.5, valign: 'top' }),
    ],
    { name: '讲解提示卡', x: 1420, y: 250, width: 380, height: 160 },
  );

  const guideFlips = [
    flip({
      name: '讲解锦囊翻转卡 · 开场', x: 1060, y: 430, width: 350, height: 250, radius: 16, titleSize: 22, bodySize: 15,
      hint: '点击翻面',
      front: { title: '怎样开场吸引人？', body: '从一个问题或一幅画面开始……\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '开场三句话', body: '“同学们好，今天我要介绍一首诗——王维的《山居秋暝》。先看这幅画：空山、新雨、明月、清泉……它们都藏在八句诗里。”', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '讲解锦囊翻转卡 · 引诗句', x: 1430, y: 430, width: 370, height: 250, radius: 16, titleSize: 22, bodySize: 15,
      hint: '点击翻面',
      front: { title: '怎样引用诗句？', body: '背得磕磕绊绊怎么办？\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '引用要“三对”', body: '引对字、引对句、引对讲解点：讲“以动衬静”就引“竹喧归浣女，莲动下渔舟”，引完再用自己的话说一遍。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
    flip({
      name: '讲解锦囊翻转卡 · 收束', x: 1060, y: 700, width: 740, height: 200, radius: 16, titleSize: 22, bodySize: 15,
      hint: '点击翻面',
      front: { title: '怎样收尾有余味？', body: '最后一句该说什么？点击翻面，挑一种收束方式。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '收束三选一', body: '① 用苏轼“诗中有画，画中有诗”收束；② 用“王孙自可留”谈归隐之志；③ 向听众提一个问题，把诗留给生活。', background: C.inkDeep, color: C.paperLight, accent: C.gold },
    }),
  ];
  guideFlips.forEach((card) => animate(card, 'hoverLift'));

  add(
    p, kicker, title, num, intro, guideStepper, guideCard, guideText, guideStepText, hsOpen, hsClose, guideNote,
    timerLabel, guideTimer, hintCard, ...guideFlips, guideSparkles,
  );
  addFooter(p, { prevLabel: '生活文案', nextLabel: '比较阅读', hint: '点步骤条切换讲解四步，看左侧讲解稿；用 60 秒计时练习，再翻三张讲解锦囊' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(guideStepper, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(guideCard, 'wipeIn', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(guideText, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 340 });
  animate(guideStepText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hsOpen, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(hsClose, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(guideNote, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(timerLabel, 'fadeIn', { startMode: 'delay', delay: 420, duration: 300 });
  animate(guideTimer, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 380 });
  animate(hintCard, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 360 });
  animate(guideFlips[0], 'card-flip', { startMode: 'delay', delay: 720, duration: 420 });
  animate(guideFlips[1], 'card-flip', { startMode: 'withPrev', delay: 90, duration: 420 });
  animate(guideFlips[2], 'card-flip', { startMode: 'withPrev', delay: 90, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '当小小讲解员，先把“讲什么”想清楚。请学生点击上方“讲解四步”步骤条：第一步定对象，介绍诗题、作者与背景；第二步抓画面，按四联顺序说画面；第三步讲手法，引用诗句谈以动衬静、视听结合；第四步传情感，点出归隐之志。每切换一步，左侧讲解稿框架会给出对应的提示句，学生可以照着说一说。右侧 60 秒计时器可用于练习讲解；点两张“开场”“引诗句”和一张“收束”翻转卡，学习开场、引用与结尾的示范句式。',
    goal: '能按照“定对象—抓画面—讲手法—传情感”的讲解四步，口头组织一段完整的《山居秋暝》解说词。',
    points: [
      '讲解四步：定对象（诗题、作者、背景）→ 抓画面（按诗句顺序）→ 讲手法（引诗句作证）→ 传情感（点明主旨）。',
      '开场可以从画面或问题入手；引用诗句要“三对”：引对字、引对句、引对讲解点。',
      '收束可以借苏轼“诗中有画，画中有诗”，或用“王孙自可留”谈归隐之志。',
      '讲解时语速放慢、句尾留停顿，用 60 秒计时器练习时间感。',
    ],
    question: '如果给你 60 秒讲解《山居秋暝》，你会把时间分给哪几步？哪一步最重要？',
    answer: '参考答案：可用约 10 秒定对象、20 秒抓画面、20 秒讲手法、10 秒传情感；最重要的是“抓画面”，因为“诗中有画”正是这首诗的特色。',
    operation: '点击上方四个步骤切换讲解四步，观察左侧讲解稿与“当前步骤”变化；点击“开场”“结尾”红点看示范并触发星光；点击 60 秒计时器开始练习；点击三张讲解锦囊翻转卡翻面；双击计时器听古风锣声。',
    transition: '练完讲解，再把王维的“空山”放在一起比一比——走进比较阅读。',
  });
  return p;
}

/** 27 比较阅读：王维的“空山”（对比表格 + 三首诗标签页 + 投票与点评分支 + 两张翻转卡） */
function buildExtComparePage(): Page {
  const p = page('poem-compare', '比较阅读：王维的“空山”', { type: 'gradient', color: '#F5EFE3', color2: '#EADFCB', angle: 152 });

  const kicker = pageKicker('诗韵生活 · 第五站 · 比较阅读');
  const title = pageTitle('比较阅读：王维的三首“空山”');
  const num = pageNum('27 / 30');
  const intro = nt('王维很爱写“空山”与“明月”。《山居秋暝》《鹿柴》《竹里馆》三首诗，同样写山居，意境有什么同与不同？先读表格，再完成投票与标签页探究。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const compareTable = table({
    name: '王维三首山水诗对比表', x: 120, y: 246, width: 1060, height: 286,
    columns: ['诗题', '名句', '画面', '意境 / 手法'],
    rows: [
      ['《山居秋暝》', '明月松间照，清泉石上流', '月照松林，泉流石上，浣女渔舟', '清幽而有生气；以动衬静'],
      ['《鹿柴》', '空山不见人，但闻人语响', '空山深林，一缕人语', '空寂幽远；以声衬静'],
      ['《竹里馆》', '深林人不知，明月来相照', '月夜竹林，独坐弹琴', '独处自适；物我相融'],
    ],
    columnWeights: [1.15, 2.1, 2.2, 1.95],
    style: {
      headerBg: C.cinnabar, headerColor: '#FBF7EF', rowBg: C.paperLight, altRowBg: '#F3EBDD',
      borderColor: C.border, borderWidth: 1, textColor: C.inkDeep, fontSize: 18, headerFontSize: 18,
      paddingX: 12, rowHeight: 56, headerHeight: 46, radius: 14, align: 'center',
    },
    shadow: cardShadow,
  });
  const tableNote = nt('表格为教学归纳：《鹿柴》《竹里馆》均选自《辋川集》，与《山居秋暝》同为王维山水诗代表作。', 120, 544, 1060, 28, { size: 17, song: true, color: C.inkMuted });

  const voteLabel = sectionLabel('投票：哪一首的“空山”最打动你？', 120, 592, 700);
  const voteSpecs = [
    { value: '1', label: '①《山居秋暝》· 空山有生气' },
    { value: '2', label: '②《鹿柴》· 空山闻人语' },
    { value: '3', label: '③《竹里馆》· 明月来相照' },
  ] as const;
  const voteButtons = voteSpecs.map((spec, index) => btn({
    name: `比较投票按钮 · ${spec.label}`, x: 120 + index * 360, y: 636, width: 340, height: 64,
    label: spec.label, hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 21, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 16 },
  }));
  const sparkles = extEffect('poem-compare-sparkles', '投票星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 28, { x: 120, y: 600, width: 1060, height: 200 });
  voteButtons.forEach((button, index) => {
    interact(button, 'click', [act.setVar('pm_compare_vote', voteSpecs[index].value), act.setVar('pm_compare_comment', ''), act.show(sparkles.id, 'none'), act.audio('asset-poem-chime')]);
    animate(button, 'pop');
  });
  const voteText = nt(
    "{{if(pm_compare_vote == '1', '你投给《山居秋暝》：空山不空，有明月清泉，也有浣女渔舟的生活气息。', if(pm_compare_vote == '2', '你投给《鹿柴》：空山不见人，却闻人语响，以声衬静，更显空寂。', if(pm_compare_vote == '3', '你投给《竹里馆》：深林无人知，明月来相照，独处而自适。', '点击上方按钮投票，选出最打动你的“空山”。')))}}",
    120, 714, 1060, 46, { size: 20, song: true, color: C.inkDeep, bg: '#F1E7D5', padding: 8 },
  );
  const commentBtn = btn({
    name: '比较阅读听点评按钮', x: 120, y: 780, width: 230, height: 54,
    label: '听点评', icon: 'lightbulb', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 18 },
  });
  const commentText = nt('{{pm_compare_comment|选好一票后点「听点评」，这里会给出比较阅读的提示。}}', 370, 776, 810, 92, { size: 18, song: true, color: C.inkSoft, lineHeight: 1.55 });
  interact(commentBtn, 'click', [
    act.setVar('pm_compare_comment', '正在比较三首诗的“空山”…'),
    act.wait(500),
    act.branch(
      when('pm_compare_vote', 'eq', '1'),
      [act.setVar('pm_compare_comment', '《山居秋暝》的“空山”是“空灵”：有明月、清泉、竹喧、莲动，静中有生气，体现“诗中有画”。')],
      [
        act.branch(
          when('pm_compare_vote', 'eq', '2'),
          [act.setVar('pm_compare_comment', '《鹿柴》的“空山”是“空寂”：以“人语响”这一声反衬整座山的静，是以声衬静的名句。')],
          [
            act.branch(
              when('pm_compare_vote', 'eq', '3'),
              [act.setVar('pm_compare_comment', '《竹里馆》的“空山”是“空明”：深林无人，明月来照，写独处时的自在与物我相融。')],
              [act.setVar('pm_compare_comment', '还没有投票：先选一首你最喜欢的，再听点评。')],
            ),
          ],
        ),
      ],
    ),
  ]);
  animate(commentBtn, 'pop');

  const compareTabs = tabs({
    name: '三首诗“空”标签页', x: 1200, y: 246, width: 600, height: 420,
    activeIndex: 0, layout: 'top', shadow: cardShadow,
    items: [
      { id: 'poem-compare-tab-1', label: '空山', icon: 'cloud', title: '《山居秋暝》· 空山新雨后', body: '“空山”不是荒无人烟，而是空灵幽静。雨后的山色、松间的明月、石上的清泉，让空山充满生机与清幽。' },
      { id: 'poem-compare-tab-2', label: '人语', icon: 'message', title: '《鹿柴》· 空山不见人', body: '“空山不见人，但闻人语响”：以一声人语反衬空山之静，以声衬静，空寂中透出悠远。' },
      { id: 'poem-compare-tab-3', label: '明月', icon: 'sun', title: '《竹里馆》· 明月来相照', body: '“深林人不知，明月来相照”：深林无人，唯明月相伴，写诗人独坐时的自在与物我相融。' },
    ],
    style: {
      accent: C.cinnabar, cardBg: C.paperLight, cardBorder: C.border, tabBg: '#EFE6D5',
      activeTabColor: C.cinnabar, tabColor: C.inkSoft, titleColor: C.inkDeep, bodyColor: C.inkSoft,
      tabRadius: 10, cardRadius: 14, fontSize: 20, titleSize: 25, tabSize: 19,
    },
  });

  const compareFlips = [
    flip({
      name: '比较发现翻转卡 · 同', x: 1200, y: 690, width: 280, height: 210, radius: 16, titleSize: 22, bodySize: 15,
      hint: '点击翻面',
      front: { title: '三首诗有什么相同？', body: '都写“空山”与月夜山林……\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '同 · 空山与明月', body: '都写空山、深林、明月，语言清淡，画面幽静；都把自然景物与诗人的心境融为一体。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
    }),
    flip({
      name: '比较发现翻转卡 · 异', x: 1500, y: 690, width: 280, height: 210, radius: 16, titleSize: 22, bodySize: 15,
      hint: '点击翻面',
      front: { title: '三首诗有什么不同？', body: '同是空山，意境一样吗？\n点击翻面。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
      back: { title: '异 · 空而不空', body: '《山居秋暝》清幽而有生活气息；《鹿柴》空寂以声衬静；《竹里馆》空明写独处自适。', background: C.cinnabar, color: '#FBF7EF', accent: C.gold },
    }),
  ];
  compareFlips.forEach((card) => animate(card, 'hoverLift'));

  add(
    p, kicker, title, num, intro, compareTable, tableNote, voteLabel, ...voteButtons, voteText, commentBtn, commentText,
    compareTabs, ...compareFlips, sparkles,
  );
  addFooter(p, { prevLabel: '小小讲解员', nextLabel: '文化寻根', hint: '读表格比同异，切换右侧标签，再投一票并点「听点评」看比较阅读提示' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(compareTable, 'slideInLeft', { startMode: 'withPrev', delay: 40, duration: 450 });
  animate(tableNote, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(voteLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });
  animate(voteButtons[0], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(voteButtons[1], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(voteButtons[2], 'riseIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(voteText, 'fadeIn', { startMode: 'withPrev', delay: 50, duration: 300 });
  animate(commentBtn, 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 300 });
  animate(commentText, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(compareTabs, 'riseIn', { startMode: 'delay', delay: 460, duration: 420 });
  animate(compareFlips[0], 'card-flip', { startMode: 'delay', delay: 780, duration: 420 });
  animate(compareFlips[1], 'card-flip', { startMode: 'withPrev', delay: 90, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页进行比较阅读。先读表格：三首诗都写“空山”“明月”，但意境各不相同——《山居秋暝》清幽而有生气，《鹿柴》空寂以声衬静，《竹里馆》空明写独处自适。请学生切换右侧三个标签，分别读一读每首诗的“空”。再请大家投票：哪一首的“空山”最打动你？投票后点「听点评」，系统会按票选给出针对性的比较提示。最后翻一翻“同”“异”两张翻转卡，试着用一句话把三首诗连起来说。',
    goal: '能通过表格、标签页与投票比较王维三首山水诗的异同，学会“同中求异、异中求同”的比较阅读方法，并能表达自己的阅读感受。',
    points: [
      '同：都写空山、深林、明月，语言清淡，画面幽静，情景交融。',
      '异：《山居秋暝》清幽而有生活气息；《鹿柴》空寂、以声衬静；《竹里馆》空明、独处自适。',
      '比较阅读方法：抓共同点找规律，抓不同点品个性，用诗句作依据。',
      '三首诗均与辋川有关，《鹿柴》《竹里馆》出自《辋川集》。',
    ],
    question: '同是写“空山”，为什么《鹿柴》给人空寂之感，《山居秋暝》却显得有生气？',
    answer: '参考答案：《鹿柴》只写“人语响”一声，以声衬静，没有人影与活动；《山居秋暝》则写了浣女归来、渔舟顺流，静中有生活气息。',
    operation: '切换右侧“空山 / 人语 / 明月”标签页；点击三个投票按钮，再点「听点评」触发等待与条件分支；点击两张“同 / 异”翻转卡；点击底部按钮翻页。',
    transition: '把三首诗放回诗史的长河里，我们再去认识山水田园诗脉里的更多名字。',
  });
  return p;
}

/** 28 文化寻根：山水田园诗脉（四位诗人名片切换 + 诗脉步骤条 + 辋川别业翻转卡） */
function buildExtCulturePage(): Page {
  const p = page('poem-culture', '文化寻根：山水田园诗脉', { type: 'gradient', color: '#F6F0E4', color2: '#EDE2CE', angle: 150 });

  const kicker = pageKicker('诗韵生活 · 第六站 · 文化寻根');
  const title = pageTitle('文化寻根：山水田园诗脉里的王维');
  const num = pageNum('28 / 30');
  const intro = nt('从东晋的陶渊明，到南朝的谢灵运，再到盛唐的王维与孟浩然——山水田园诗一脉相承。点一点诗人按钮，认一认这些名字；再走一走右侧的诗脉时间轴。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const personSpecs = [
    { name: '陶渊明', label: '陶渊明 · 东晋', icon: 'leaf', tone: 'teal', card: 0 },
    { name: '谢灵运', label: '谢灵运 · 南朝宋', icon: 'image', tone: 'gold', card: 1 },
    { name: '王维', label: '王维 · 盛唐', icon: 'sparkles', tone: 'cinnabar', card: 2 },
    { name: '孟浩然', label: '孟浩然 · 盛唐', icon: 'book', tone: 'teal', card: 3 },
  ] as const;
  const personButtons = personSpecs.map((spec, index) => btn({
    name: `诗人按钮 · ${spec.label}`, x: 120 + index * 260, y: 246, width: 240, height: 60,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 21, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 14 },
  }));

  const cardSpecs = [
    {
      title: '陶渊明：田园诗的开山者', tag: '东晋 · 田园诗开创者', icon: 'leaf', tone: 'teal',
      body: '陶渊明，东晋诗人，不满官场黑暗，辞官归隐田园。他的田园诗写农事、写村居、写归隐之乐，语言质朴自然，开创了田园诗一派。',
      quote: '名句：“采菊东篱下，悠然见南山。”——《饮酒（其五）》',
    },
    {
      title: '谢灵运：山水诗的开创者', tag: '南朝宋 · 山水诗鼻祖', icon: 'image', tone: 'gold',
      body: '谢灵运，南朝宋诗人，大量创作山水诗，细致描摹山川景物，被称为山水诗的开创者。山水诗与田园诗一起，为唐代山水田园诗派打下基础。',
      quote: '名句：“池塘生春草，园柳变鸣禽。”——《登池上楼》',
    },
    {
      title: '王维：诗中有画，画中有诗', tag: '盛唐 · 诗佛', icon: 'sparkles', tone: 'cinnabar',
      body: '王维，字摩诘，号摩诘居士，盛唐山水田园诗派代表，与孟浩然并称“王孟”。苏轼评其“味摩诘之诗，诗中有画；观摩诘之画，画中有诗”。',
      quote: '名句：“明月松间照，清泉石上流。”——《山居秋暝》',
    },
    {
      title: '孟浩然：清淡自然的田园诗人', tag: '盛唐 · 王孟', icon: 'book', tone: 'teal',
      body: '孟浩然，盛唐诗人，一生大半隐居鹿门山，诗风清淡自然，多写山水田园与隐逸生活，与王维并称“王孟”。',
      quote: '名句：“绿树村边合，青山郭外斜。”——《过故人庄》',
    },
  ] as const;

  const cultureCards = cardSpecs.map((spec, index) => group(
    [
      panel(0, 0, 1020, 380, { fill: '#F3EADB', stroke: C.border }),
      shape('rect', { name: '朱砂竖条', x: 0, y: 30, width: 8, height: 240, radius: 4, fill: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabar : spec.tone === 'gold' ? C.gold : C.tealDeep } }),
      icon({
        name: `诗人图标 · ${spec.title}`, x: 32, y: 30, width: 72, height: 72, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale },
        radius: 18,
      }),
      nt(spec.title, 128, 24, 640, 50, { size: 34, weight: 700, color: C.inkDeep }),
      nt(spec.tag, 780, 32, 212, 34, { size: 19, weight: 700, song: true, color: C.cinnabarDeep, align: 'right' }),
      nt(spec.body, 128, 96, 800, 140, { size: 22, song: true, color: C.inkSoft, lineHeight: 1.75, valign: 'top' }),
      nt(spec.quote, 128, 250, 800, 96, { size: 23, weight: 600, color: C.cinnabarDeep, lineHeight: 1.6, valign: 'top' }),
    ],
    { name: `诗人名片 · ${spec.title}`, x: 120, y: 326, width: 1020, height: 380, visible: index === 0 },
  ));

  const sparkles = extEffect('poem-culture-sparkles', '诗脉星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 32, { x: 120, y: 326, width: 1020, height: 380 });
  personButtons.forEach((button, index) => {
    interact(button, 'click', [
      act.setVar('pm_culture_person', personSpecs[index].name),
      act.show(cultureCards[index].id, 'rise'),
      ...cultureCards.filter((_, other) => other !== index).map((card) => act.hide(card.id, 'none')),
      act.show(sparkles.id, 'none'),
      act.audio('asset-poem-chime'),
    ]);
    animate(button, 'pop');
  });

  const cultureNow = nt('当前人物：{{pm_culture_person|点击上方按钮，认识山水田园诗脉的四位诗人}}', 120, 724, 1020, 44, { size: 22, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' });
  const hsLine = hotspot({
    name: '热点 · 诗脉源流', x: 1070, y: 350, width: 44, height: 44, label: '诗脉', labelPosition: 'left',
    color: C.cinnabar, labelColor: C.inkDeep, pulse: true, tipWidth: 360,
    tip: '山水田园诗脉：陶渊明开田园诗，谢灵运开山水诗，到盛唐王维、孟浩然合流为山水田园诗派。',
  });
  const hsEval = hotspot({
    name: '热点 · 诗中有画评价', x: 1070, y: 560, width: 44, height: 44, label: '评价', labelPosition: 'left',
    color: C.tealDeep, labelColor: C.inkDeep, pulse: true, tipWidth: 360,
    tip: '“诗中有画，画中有诗”出自苏轼《书摩诘蓝田烟雨图》，是对王维诗画成就的经典评价。',
  });

  const relayGroup = group(
    [
      panel(0, 0, 1020, 140, { fill: '#F3EADB', stroke: C.border, shadow: false }),
      nt('陶渊明 · 田园诗', 24, 26, 280, 40, { size: 23, weight: 700, color: C.inkDeep }),
      nt('→', 300, 26, 50, 40, { size: 26, weight: 700, color: C.cinnabarDeep, align: 'center' }),
      nt('谢灵运 · 山水诗', 360, 26, 280, 40, { size: 23, weight: 700, color: C.inkDeep }),
      nt('→', 636, 26, 50, 40, { size: 26, weight: 700, color: C.cinnabarDeep, align: 'center' }),
      nt('王维 / 孟浩然 · 山水田园', 696, 26, 310, 40, { size: 21, weight: 700, color: C.inkDeep }),
      nt('由田园到山水，再到山水田园合流：盛唐王维把“诗”与“画”融为一体。', 24, 84, 960, 40, { size: 19, song: true, color: C.inkSoft }),
    ],
    { name: '诗脉接力卡', x: 120, y: 786, width: 1020, height: 140 },
  );

  const rightPanel = panel(1180, 246, 620, 660, { name: '诗脉时间轴底板' });
  const stepHeader = nt('诗脉时间轴 · 点击步骤切换', 1206, 260, 560, 36, { size: 22, weight: 700, song: true, color: C.cinnabarDeep });
  const cultureStepper = stepper({
    name: '诗脉时间轴步骤条', x: 1206, y: 304, width: 560, height: 340,
    orientation: 'vertical', activeIndex: 0, clickable: true, variableName: 'pm_culture_step',
    steps: [
      { id: 'poem-culture-step-1', title: '陶渊明 · 东晋', desc: '田园诗开创者：采菊东篱下，悠然见南山', icon: 'leaf' },
      { id: 'poem-culture-step-2', title: '谢灵运 · 南朝宋', desc: '山水诗开创者：池塘生春草，园柳变鸣禽', icon: 'image' },
      { id: 'poem-culture-step-3', title: '王维 · 盛唐', desc: '诗佛：明月松间照，清泉石上流', icon: 'sun' },
      { id: 'poem-culture-step-4', title: '孟浩然 · 盛唐', desc: '王孟并称：绿树村边合，青山郭外斜', icon: 'book' },
    ],
    style: {
      accent: C.cinnabar, doneColor: C.tealDeep, lineColor: C.border, titleColor: C.inkDeep,
      descColor: C.inkSoft, cardBg: C.paperLight, borderColor: C.border,
      titleSize: 18, descSize: 13, radius: 14,
    },
    shadow: cardShadow,
  });
  const cultureFlip = flip({
    name: '辋川别业翻转卡', x: 1206, y: 668, width: 568, height: 216, radius: 16, titleSize: 23, bodySize: 16,
    hint: '点击翻面',
    front: { title: '辋川别业是什么？', body: '王维隐居的地方长什么样？\n点击翻面，认识辋川别业。', background: C.paperLight, color: C.inkDeep, accent: C.cinnabar },
    back: { title: '辋川别业', body: '王维晚年隐居蓝田辋川，购得宋之问旧居筑别业而居，与友人裴迪唱和，写下《辋川集》二十首（含《鹿柴》《竹里馆》）。', background: C.tealDeep, color: C.paperLight, accent: C.gold },
  });
  animate(cultureFlip, 'hoverLift');

  add(
    p, kicker, title, num, intro, ...personButtons, ...cultureCards, cultureNow, hsLine, hsEval, relayGroup,
    rightPanel, stepHeader, cultureStepper, cultureFlip, sparkles,
  );
  addFooter(p, { prevLabel: '比较阅读', nextLabel: '诗画长卷', hint: '点上方诗人按钮切换名片，点右侧时间轴切换四步，再翻一翻辋川别业卡片' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(personButtons[0], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(personButtons[1], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(personButtons[2], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(personButtons[3], 'riseIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(cultureCards[0], 'riseIn', { startMode: 'delay', delay: 420, duration: 400 });
  animate(cultureNow, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(hsLine, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(hsEval, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(relayGroup, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(rightPanel, 'wipeIn', { startMode: 'delay', delay: 700, duration: 450 });
  animate(stepHeader, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(cultureStepper, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 400 });
  animate(cultureFlip, 'card-flip', { startMode: 'withPrev', delay: 80, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '把《山居秋暝》放回诗史里看。请学生依次点击陶渊明、谢灵运、王维、孟浩然四个按钮：陶渊明是东晋诗人，开创田园诗；谢灵运是南朝宋诗人，开创山水诗；王维是盛唐山水田园诗派代表，被称“诗佛”；孟浩然与他并称“王孟”。右侧“诗脉时间轴”可以逐一点击，按时间顺序把四位诗人串起来。再点击右下“辋川别业”翻转卡，了解王维隐居蓝田辋川、与裴迪唱和写下《辋川集》的故事。',
    goal: '了解山水田园诗脉的代表诗人与源流关系，知道王维“诗佛”“诗中有画”评价的由来，能按时间顺序梳理诗脉。',
    points: [
      '陶渊明：东晋，田园诗开创者；谢灵运：南朝宋，山水诗开创者。',
      '王维：盛唐山水田园诗派代表，字摩诘，号摩诘居士，被称“诗佛”，与孟浩然并称“王孟”。',
      '苏轼《书摩诘蓝田烟雨图》：“味摩诘之诗，诗中有画；观摩诘之画，画中有诗。”',
      '王维晚年隐居蓝田辋川，筑辋川别业，与裴迪唱和写下《辋川集》，含《鹿柴》《竹里馆》。',
    ],
    question: '为什么说王维把山水诗与田园诗“合流”了？',
    answer: '参考答案：陶渊明开田园诗、谢灵运开山水诗，王维既写山水之景（明月松间、清泉石上），又写田园人事（浣女、渔舟、山居生活），把两者融为一体。',
    operation: '点击四个诗人按钮切换名片并触发星光；点击“诗脉”“评价”红点看提示；点击右侧时间轴步骤切换四步；点击“辋川别业”翻转卡翻面；点击底部按钮翻页。',
    transition: '诗脉走完，最后回到这一课本身——到“诗画长卷”看看你的学习成果。',
  });
  return p;
}

/** 29 诗画长卷：学习成果展（闯关数据回顾 + 点亮长卷彩带 + 回看导航） */
function buildExtGalleryPage(): Page {
  const p = page('poem-gallery', '诗画长卷：学习成果展', { type: 'gradient', color: '#F5EFE3', color2: '#E8DCC6', angle: 150 });

  const kicker = pageKicker('诗韵生活 · 第七站 · 学习成果展');
  const title = pageTitle('诗画长卷：把这一课装进记忆里');
  const num = pageNum('29 / 30');
  const intro = nt('诗画工坊的四站任务、诗心竞技场的五关挑战，都在这幅长卷上留下了印记。看看你的闯关数据，点亮长卷，再带着问题走进课堂小结。', 120, 198, 1680, 40, { size: 22, color: C.inkSoft });

  const galleryImage = img({
    id: 'poem-gallery-image', name: '山居秋暝意境图（原创 SVG）', x: 120, y: 250, width: 880, height: 520,
    assetId: 'asset-poem-landscape', fit: 'contain', radius: 18,
    border: { color: C.border, width: 2, opacity: 1 },
    alt: '山居秋暝意境图：远山、明月、松林、清泉、山居与竹影，图上标注空山新雨、明月松间照、清泉石上流与竹喧。',
  });

  const gallerySpecs = [
    { key: '空山', x: 526, y: 486, labelPos: 'right', color: C.cinnabar, focus: '空山 · 一切从“空山新雨后”开始', tip: '空山新雨，是这一课的第一印象：从“读准字音”到“诗画拼图”，我们把四十个字读成了一幅画。' },
    { key: '明月', x: 802, y: 340, labelPos: 'bottom', color: '#B88A3E', focus: '明月 · 在游戏里记住含“月”的诗句', tip: '“明月松间照”——在打地鼠与飞花令里，我们数清了诗的字数，也记住了许多含“月”的诗句。' },
    { key: '清泉', x: 640, y: 716, labelPos: 'left', color: C.teal, focus: '清泉 · 带着诗眼去生活', tip: '“清泉石上流”——愿你带着“诗中有画”的眼睛，在生活中发现更多诗意。' },
  ] as const;
  const galleryHotspots = gallerySpecs.map((spec) => hotspot({
    name: `热点 · ${spec.key}`, x: spec.x, y: spec.y, width: 44, height: 44, label: spec.key, labelPosition: spec.labelPos,
    color: spec.color, labelColor: C.inkDeep, pulse: true, tipWidth: 340, tip: spec.tip,
  }));
  const sparkles = extEffect('poem-gallery-sparkles', '长卷星光', 'sparkles', [C.gold, C.cinnabar, C.tealSoft, '#FBF7EF'], 40, { x: 120, y: 250, width: 880, height: 520 });
  galleryHotspots.forEach((spot, index) => {
    interact(spot, 'click', [act.setVar('pm_gallery_focus', gallerySpecs[index].focus), act.show(sparkles.id, 'none'), act.audio('asset-poem-chime')]);
  });
  const focusText = nt('{{pm_gallery_focus|点击画面红点，回看这一课的诗画之旅}}', 120, 782, 880, 44, { size: 20, weight: 600, color: C.cinnabarDeep, align: 'center', bg: '#F1E7D5' });
  const backWorkshop = miniBtn({ name: '回到诗画工坊按钮', x: 120, y: 844, width: 230, height: 48, label: '回到诗画工坊', icon: 'edit', tone: 'ghost' });
  backWorkshop.style.fontSize = 19;
  interact(backWorkshop, 'click', [act.goto('poem-workshop')]);
  const backArena = miniBtn({ name: '回到竞技场按钮', x: 366, y: 844, width: 210, height: 48, label: '回到竞技场', icon: 'target', tone: 'ghost' });
  backArena.style.fontSize = 19;
  interact(backArena, 'click', [act.goto('poem-arena')]);

  const statSpecs = [
    { label: '第 1 关 · 打地鼠', stat: '{{pm_mole_hits}} / 8 只', foot: '第 17 页可再挑战', icon: 'target', tone: 'cinnabar' },
    { label: '第 2 关 · 飞花令', stat: '{{pm_fh_found}} / 5 句', foot: '第 18 页可再挑战', icon: 'sun', tone: 'gold' },
    { label: '第 3 关 · 记忆翻牌', stat: '{{pm_mem_open}} / 6 张', foot: '第 19 页可再挑战', icon: 'user', tone: 'teal' },
    { label: '第 4 关 · 意象连线', stat: "{{if(pm_match == '1', '全部连对', if(pm_match == '0', '还有连错', '待挑战'))}}", foot: '第 20 页可再挑战', icon: 'link', tone: 'teal' },
  ] as const;
  const statCards = statSpecs.map((spec, index) => group(
    [
      panel(0, 0, 370, 160, { name: `成果卡底板 · ${spec.label}` }),
      icon({
        name: `成果卡图标 · ${spec.label}`, x: 20, y: 20, width: 50, height: 50, icon: spec.icon, strokeWidth: 2.1,
        color: spec.tone === 'cinnabar' ? C.cinnabarDeep : spec.tone === 'gold' ? '#A8772E' : C.tealDeep,
        background: { type: 'solid', color: spec.tone === 'cinnabar' ? C.cinnabarSoft : spec.tone === 'gold' ? C.goldSoft : C.tealPale }, radius: 14,
      }),
      nt(spec.label, 84, 16, 270, 32, { size: 17, weight: 700, song: true, color: C.cinnabarDeep, letterSpacing: 1 }),
      nt(spec.stat, 24, 66, 326, 52, { size: 32, weight: 700, color: C.inkDeep }),
      nt(spec.foot, 24, 122, 326, 26, { size: 15, song: true, color: C.inkMuted }),
    ],
    { name: `学习成果卡 ${index + 1} · ${spec.label}`, x: 1040 + (index % 2) * 390, y: 250 + Math.floor(index / 2) * 174, width: 370, height: 160 },
  ));

  const giftPanel = panel(1040, 604, 760, 296, { name: '点亮长卷底板', fill: '#F3EADB', shadow: false });
  const giftHeader = nt('点亮长卷 · 写下这一课的收获', 1070, 618, 700, 36, { size: 24, weight: 700, color: C.inkDeep });
  const giftMsg = nt('{{pm_gallery_msg|点「点亮长卷」，让彩带为这一课画上句号；也可以把最想记住的一句诗写进笔记。}}', 1070, 664, 700, 76, { size: 19, song: true, color: C.inkSoft, lineHeight: 1.55 });
  const confetti = extEffect('poem-gallery-confetti', '点亮长卷彩带', 'confetti', [C.cinnabar, C.gold, C.tealSoft, '#FBF7EF', '#E0806C'], 72);

  const lightBtn = btn({
    name: '点亮长卷按钮', x: 1070, y: 752, width: 230, height: 58,
    label: '点亮长卷', icon: 'sparkles', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF', fontSize: 23, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 20 },
  });
  interact(lightBtn, 'click', [
    act.branch(
      when('pm_gallery_done', 'eq', '0'),
      [
        act.setVar('pm_gallery_done', '1'),
        act.setVar('pm_gallery_msg', '长卷已点亮！从“读准字音”到“诗画长卷”，这一课你一共走过 30 页——愿你把“诗中有画”带进生活。'),
        act.show(confetti.id, 'none'),
        act.show(sparkles.id, 'none'),
        act.audio('asset-poem-success'),
      ],
      [
        act.setVar('pm_gallery_done', '0'),
        act.setVar('pm_gallery_msg', '长卷收起，随时可以再点亮。'),
        act.hide(confetti.id, 'fade'),
      ],
    ),
  ]);
  animate(lightBtn, 'pop');
  const coverBtn = btn({
    name: '成果展回到封面按钮', x: 1320, y: 752, width: 200, height: 58,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.paperLight, hoverBackground: '#F2E7D3', textColor: C.inkDeep, fontSize: 22, fontWeight: 600, radius: 14, borderColor: C.border, borderWidth: 2, paddingX: 18 },
  });
  interact(coverBtn, 'click', [act.goto('poem-cover')]);
  const summaryBtn = btn({
    name: '去课堂小结按钮', x: 1540, y: 752, width: 240, height: 58,
    label: '去课堂小结', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.tealDeep, hoverBackground: '#3F615C', textColor: '#FBF7EF', fontSize: 22, fontWeight: 700, radius: 14, borderColor: '#3F615C', borderWidth: 0, paddingX: 18 },
  });
  interact(summaryBtn, 'click', [act.goto('poem-summary')]);
  const giftTip = nt('提示：各关数据来自你刚才的挑战记录；没玩过的关卡显示为 0 或“待挑战”，可以回去补闯。', 1070, 824, 700, 60, { size: 17, song: true, color: C.inkMuted, lineHeight: 1.5 });

  add(
    p, kicker, title, num, intro, galleryImage, ...galleryHotspots, focusText, backWorkshop, backArena,
    ...statCards, giftPanel, giftHeader, giftMsg, lightBtn, coverBtn, summaryBtn, giftTip, sparkles, confetti,
  );
  addFooter(p, { prevLabel: '文化寻根', nextLabel: '课堂小结', hint: '点画面红点回看旅程，点「点亮长卷」触发彩带；也可跳到工坊或竞技场再挑战' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(intro, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(galleryImage, 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 460 });
  animate(galleryHotspots[0], 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(galleryHotspots[1], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(galleryHotspots[2], 'zoomIn', { startMode: 'withPrev', delay: 50, duration: 320 });
  animate(focusText, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(backWorkshop, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 300 });
  animate(backArena, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(statCards[0], 'riseIn', { startMode: 'delay', delay: 440, duration: 360 });
  animate(statCards[1], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(statCards[2], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(statCards[3], 'riseIn', { startMode: 'withPrev', delay: 60, duration: 360 });
  animate(giftPanel, 'wipeIn', { startMode: 'delay', delay: 760, duration: 420 });
  animate(giftHeader, 'riseIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(giftMsg, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(lightBtn, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(coverBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(summaryBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 320 });
  animate(giftTip, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 280 });

  richNotes(p, {
    minutes: 2,
    script: '这是本课的“学习成果展”。左侧这幅《山居秋暝》意境图陪你走完了整课：点击“空山”“明月”“清泉”三个红点，回看这一课的诗画之旅。右侧四张成果卡会显示你在竞技场里的记录：打地鼠敲了多少只、飞花令找到几句含“月”的诗、记忆翻牌翻开几张、意象连线是否全部连对——没玩过的关卡显示为 0 或“待挑战”，可以点下方按钮回去补闯。请学生点击「点亮长卷」，让彩带为这一课画上句号；也可以点「回到诗画工坊」「回到竞技场」「回到封面」，或直接点「去课堂小结」进入最后一页。',
    goal: '回顾本课的闯关数据与学习旅程，用“点亮长卷”完成仪式感小结，并带着收获进入课堂小结。',
    points: [
      '四张成果卡对应四关记录：打地鼠、飞花令、记忆翻牌、意象连线。',
      '点击画面红点可回看“空山—明月—清泉”的诗画线索。',
      '「点亮长卷」用条件分支切换彩带与提示语，可反复点亮。',
      '可从这里跳回诗画工坊、诗心竞技场、封面或进入课堂小结。',
    ],
    question: '这一课里，你最有成就感的一关是哪一关？还有什么想再挑战一次？',
    answer: '开放题：引导学生结合成果卡数据回答，并说出理由；鼓励对未完成的关卡制定一个小目标。',
    operation: '点击画面三个红点并触发星光；点击「点亮长卷」切换彩带与提示语；点击「回到封面」「去课堂小结」或底部按钮跳转；点击「回到诗画工坊」「回到竞技场」回顾内容。',
    transition: '带着这一课的收获，我们走进最后一页课堂小结，把《山居秋暝》装进心里。',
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
/** 创建“山居秋暝：在王维的诗里看见一幅画”教学课件模板项目（30 页，1920×1080，约 82 分钟） */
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
    buildExtWorkshopPage(),
    buildExtPalettePage(),
    buildExtCompositionPage(),
    buildExtInscriptionPage(),
    buildExtJigsawPage(),
    buildExtArenaPage(),
    buildExtMolePage(),
    buildExtFeihuaPage(),
    buildExtMemoryPage(),
    buildExtMatchPage(),
    buildExtDictationPage(),
    buildExtLifePage(),
    buildExtMusicPage(),
    buildExtNaturePage(),
    buildExtCopywritePage(),
    buildExtGuidePage(),
    buildExtComparePage(),
    buildExtCulturePage(),
    buildExtGalleryPage(),
    buildSummaryPage(),
  ];

  const project = makeProject({
    name: '山居秋暝：在王维的诗里看见一幅画',
    description: '古诗词教学课件（30 页，约 82 分钟）：从作者背景、朗读节奏与诵读情感曲线，到意象寻踪、诗中有画配对、手法赏析、投票点评（等待与条件分支）、随堂检测、诗人对比与迁移写作；新增诗画工坊（调色盘、构图板、题画诗、四联拼图）、诗心竞技场（打地鼠算术、飞花令、记忆翻牌、连线配对、限时默写）与诗韵生活（配乐、物候、生活文案、小小讲解员、比较阅读、文化寻根、成果展），配内嵌水墨 SVG 与古风提示音，帮助学生在诗句中看见画面。',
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
      ['pm_palette_color', ''],
      ['pm_color_warm', '60'],
      ['pm_palette_advice', ''],
      ['pm_comp_step', '0'],
      ['pm_comp_quiz', ''],
      ['pm_layer_focus', ''],
      ['pm_inscribe_pick', ''],
      ['pm_jigsaw_step', '0'],
      ['pm_jigsaw_msg', ''],
      ['pm_mole_hits', '0'],
      ['pm_mole_msg', ''],
      ['pm_fh_found', '0'],
      ['pm_fh_wrong', '0'],
      ['pm_fh_msg', ''],
      ['pm_mem_open', '0'],
      ['pm_mem_msg', ''],
      ['pm_mem_1', '0'],
      ['pm_mem_2', '0'],
      ['pm_mem_3', '0'],
      ['pm_mem_4', '0'],
      ['pm_mem_5', '0'],
      ['pm_mem_6', '0'],
      ['pm_match', ''],
      ['pm_fill', ''],
      ['pm_music_pick', ''],
      ['pm_music_tempo', '70'],
      ['pm_music_advice', ''],
      ['pm_nature_focus', ''],
      ['pm_nature_night', '0'],
      ['pm_nature_msg', ''],
      ['pm_copy_scene', ''],
      ['pm_copy_mood', ''],
      ['pm_copy_image', ''],
      ['pm_copy_advice', ''],
      ['pm_guide_step', '0'],
      ['pm_compare_vote', ''],
      ['pm_compare_comment', ''],
      ['pm_culture_person', '陶渊明'],
      ['pm_culture_step', '0'],
      ['pm_gallery_focus', ''],
      ['pm_gallery_msg', ''],
      ['pm_gallery_done', '0'],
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
      'poem-recite': { index: '01', total: '07', title: '吟诵台', subtitle: '读准节奏，读出情感曲线' },
      'poem-imagery': { index: '02', total: '07', title: '意象秘境', subtitle: '收集六个意象印章' },
      'poem-technique': { index: '03', total: '07', title: '手法解码', subtitle: '赏析动静与表现手法' },
      'poem-quiz': { index: '04', total: '07', title: '诗心试炼', subtitle: '随堂检测检验诗境收获' },
      'poem-workshop': { index: '05', total: '07', title: '诗画工坊', subtitle: '给意象上色，为诗句构图' },
      'poem-arena': { index: '06', total: '07', title: '诗心竞技场', subtitle: '诗词闯关：打地鼠、飞花令与拼图' },
      'poem-life': { index: '07', total: '07', title: '诗韵生活', subtitle: '从课本走向音乐、自然与表达' },
    },
    transitions: {
      'poem-author': 'slideLeft',
      'poem-emotion': 'zoom',
      'poem-painting': 'cube',
      'poem-theme': 'push',
      'poem-distant': 'slideDown',
      'poem-palette': 'wipe',
      'poem-composition': 'slideUp',
      'poem-inscription': 'flip',
      'poem-jigsaw': 'zoom',
      'poem-mole': 'slideDown',
      'poem-feihua': 'push',
      'poem-memory': 'cube',
      'poem-match': 'slideLeft',
      'poem-dictation': 'blinds',
      'poem-music': 'circle',
      'poem-nature': 'slideRight',
      'poem-copywrite': 'fade',
      'poem-guide': 'slideLeft',
      'poem-compare': 'slideDown',
      'poem-culture': 'wipe',
      'poem-gallery': 'zoom',
    },
    goalCard: {
      title: '目标：点亮诗中有画长卷',
      points: ['读出颔联节奏', '收集六个意象印章', '随堂检测一次答对'],
      minutes: 82,
      rewardPreview: '月下画师认证',
    },
    hook: { text: '四十字的画没有颜色，月光藏在哪？', x: 1150, y: 910, width: 650, height: 64, fill: '#1D5C54', color: '#FFF8EC' },
  });
  return project;
}
