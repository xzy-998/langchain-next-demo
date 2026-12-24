/**
 * 内置模板：山居秋暝：在王维的诗里看见一幅画
 * 教学课件 · 古诗词赏析（8 页，1920×1080）。
 *
 * 视觉定位：米白宣纸底 + 墨色文字 + 朱砂印章 + 淡墨青远山，
 * 以留白、窄栏诗句、水墨意象场景与印章构成东方诗画气质；
 * 正文以楷体、宋体衬线字体优先，避免现代高饱和色块。
 *
 * 页面结构：
 * 01 封面：宣纸远山、朱砂印章与「进入诗境」
 * 02 作者与背景：王维「诗佛」身份卡、三张写作背景翻转卡、生字词热点
 * 03 朗读与节奏：四联逐句显现、四联朗读提示切换、60 秒朗读计时器
 * 04 意象寻踪：形状拼出的水墨场景、六个意象热点、四联赏析标签页
 * 05 手法赏析：意象感官分布横向条形图（教学示意）、三张手法翻转卡
 * 06 主旨探究：四联偏好投票、四张点评卡即时切换、等待与条件分支演示
 * 07 随堂检测：单项选择题、60 秒计时器、颔联默写填空题
 * 08 课堂小结：四条要点卡、金句逐字显现、彩带庆祝与回看导航
 */

import type { GroupNode, Page, Project, TextNode } from '@/shared/types';
import {
  act, add, animate, btn, chart, effect, fillBlank, flip, group, hotspot, icon, interact,
  makeProject, notes, page, quiz, shape, t, tabs, timer, vars, when,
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
  const cta = btn({
    name: '开始按钮 · 进入诗境', x: 184, y: 716, width: 300, height: 78,
    label: '进入诗境', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: {
      background: C.cinnabar, hoverBackground: '#9C3124', textColor: '#FBF7EF',
      fontSize: 28, fontWeight: 700, radius: 14, borderColor: C.cinnabarDeep, borderWidth: 0, paddingX: 30,
    },
  });
  interact(cta, 'click', [act.next()]);
  animate(cta, 'pop');
  const hint = t({
    name: '封面提示', x: 516, y: 736, width: 460, height: 38, text: '点击进入 · 共 8 页 · 约 20 分钟', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, color: C.inkMuted, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const bottomRule = shape('rect', {
    name: '封面底线', x: 184, y: 930, width: 1552, height: 2,
    fill: { type: 'solid', color: C.border, opacity: 0.75 },
  });
  const bottomText = t({
    name: '封面落款', x: 184, y: 948, width: 620, height: 32, text: '山居秋暝 · 王维 · 教学课件', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, color: C.inkMuted, letterSpacing: 2, valign: 'middle', wrap: false, lineHeight: 1.3 },
  });
  const num = pageNum('01 / 08');

  add(p, halo, moon, far1, far2, mid1, mid2, near, mist1, mist2, accentBar, kicker, title, seal, subtitle, desc, cta, hint, bottomRule, bottomText, num);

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
  animate(bottomRule, 'wipeIn', { startMode: 'withPrev', delay: 100, duration: 300 });
  animate(bottomText, 'fadeIn', { startMode: 'withPrev', delay: 70, duration: 280 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 70, duration: 280 });

  notes(p, '【开场约 1 分钟】同学们好！今天我们一起走进王维的《山居秋暝》。先看右侧这幅水墨意境：一轮明月、几重远山、一抹淡青，这正是王维笔下“诗中有画”的秋夜山居。王维晚年隐居蓝田辋川，把山居生活的清幽与自在写进短短四十个字里。提问：看到“空山”“新雨”这些词，你脑海中浮现出怎样的声音和颜色？随后点击「进入诗境」或按键盘右方向键，开始学习。');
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
  const num = pageNum('02 / 08');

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

  add(p, deco1, deco2, kicker, title, num, profileCard, wordCard, bgLabel, bgNote, bgCard1, bgCard2, bgCard3, hsMing, hsHuan, hsXie);
  addFooter(p, { prevLabel: '返回封面', nextLabel: '朗读全诗', hint: '点击卡片翻面，再点击红点查看生字词注释' });

  // 入场：标题与卡片依次落位
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(profileCard, 'slideInLeft', { startMode: 'afterPrev', delay: 50, duration: 480 });
  animate(wordCard, 'riseIn', { startMode: 'afterPrev', delay: 50, duration: 400 });
  animate(bgLabel, 'fadeIn', { startMode: 'withPrev', delay: 40, duration: 300 });
  animate(bgNote, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 300 });
  animate(bgCard1, 'card-flip', { startMode: 'afterPrev', delay: 40, duration: 440 });
  animate(bgCard2, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 440 });
  animate(bgCard3, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 440 });
  animate(hsMing, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsHuan, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });
  animate(hsXie, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 320 });

  notes(p, '【约 4 分钟】先介绍作者：王维（701—761），字摩诘，号摩诘居士，盛唐山水田园诗派代表，与孟浩然并称“王孟”，后世称他为“诗佛”。再请学生依次点击三张背景卡片翻面，了解他晚年隐居蓝田辋川、亦官亦隐的生活，以及苏轼“诗中有画，画中有诗”的评价。最后点击“暝”“浣女”“歇”三个生字词红点，读准字音、理解字义，为朗读扫清障碍。写作背景结合教材注释讲解即可，卡片内容为教学梳理。');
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
  const num = pageNum('03 / 08');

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

  add(
    p, kicker, title, num, poemCard, poemBar, poemKicker, poemDivider,
    line1, line2, line3, line4, poemNote, poemSeal,
    timerLabel, readTimer, guideHeader, rhythmNow, ...guideButtons, ...panelNodes,
  );
  addFooter(p, { prevLabel: '作者背景', nextLabel: '意象寻踪', hint: '点击右侧计时器开始 60 秒朗读，再点四联按钮看提示' });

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

  notes(p, '【约 4 分钟】先由教师范读全诗，再请学生借助右侧 60 秒计时器自由朗读。五言律诗每句五言，通常按“二二一”或“二三”停顿，如“空山 / 新雨 / 后”。随后依次点击首联、颔联、颈联、尾联四个按钮，对应提示卡会切换：首联舒缓清新，颔联轻柔空明，颈联略明快，尾联从容自适。请学生边读边体会“明月松间照，清泉石上流”的以动衬静，以及“竹喧归浣女，莲动下渔舟”的生活气息，为下一环节找意象做准备。');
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
  const num = pageNum('04 / 08');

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

  add(
    p, kicker, title, num,
    sceneCard, mountainGroup, pineGroup, bambooGroup, springGroup, boatGroup, sceneCaption,
    imageryTabs, legendGroup, hsKong, hsMoon, hsPine, hsBamboo, hsSpring, hsBoat,
  );
  addFooter(p, { prevLabel: '朗读节奏', nextLabel: '手法赏析', hint: '点击场景红点看意象赏析，切换右侧标签读四联赏析' });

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

  notes(p, '【约 5 分钟】先看左侧这幅用形状拼出的“诗中之画”：远山、明月、松林、清泉、竹林、莲舟。请学生按诗句顺序依次点击六个红点，读出对应诗句，再说说这个意象带来的画面感和心境。右侧四个标签可切换四联赏析，边点边归纳：首联写环境，颔联写静景，颈联写人物活动，尾联抒发归隐之情。追问：诗中既有静景又有动态，为什么反而让人觉得更安静？为下一页“手法赏析”做铺垫。');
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
  const num = pageNum('05 / 08');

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
    name: '图表数据说明', x: 120, y: 752, width: 800, height: 84,
    text: '数据说明：上图为教学示意，按视觉、听觉、触觉、嗅觉对诗中意象作大致归类，统计口径不同略有差异。',
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: C.inkMuted, lineHeight: 1.6, wrap: true },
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

  add(p, deco, kicker, title, num, senseChart, chartNote, takeawayLeft, rightHeading, flipDynamic, flipSynesthesia, flipFeel, discussGroup);
  addFooter(p, { prevLabel: '意象寻踪', nextLabel: '主旨探究', hint: '点击卡片翻面看手法解析，思考下方课堂微讨论' });

  // 入场：标题、图表与三张手法卡片依次展开
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(senseChart, 'chartReveal', { startMode: 'afterPrev', delay: 50, duration: 520 });
  animate(chartNote, 'fadeIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  animate(takeawayLeft, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(rightHeading, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 340 });
  animate(flipDynamic, 'card-flip', { startMode: 'afterPrev', delay: 50, duration: 560 });
  animate(flipSynesthesia, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(flipFeel, 'card-flip', { startMode: 'withPrev', delay: 100, duration: 560 });
  animate(discussGroup, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 340 });
  // 悬停反馈（hover 触发，不参与入场排布）
  animate(flipDynamic, 'hoverLift');
  animate(flipSynesthesia, 'hoverLift');
  animate(flipFeel, 'hoverLift');

  notes(p, '【约 5 分钟】左侧条形图把诗中的意象按感官粗略分类：视觉意象最多，听觉、触觉、嗅觉依次点染（数据为教学示意，仅帮助理解，不是严格统计）。请学生分别从图中找出对应诗句，再依次点击三张翻转卡：以动衬静——竹喧、莲动、泉流反而让山更静；视听结合——明月松泉是画面，泉流竹喧是声音；情景交融——尾联借楚辞典故表达归隐之志。最后讨论：把“竹喧归浣女”改成“竹静无人语”，画面会失去什么？引导学生体会动态描写带来的生活气息。');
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
  const num = pageNum('06 / 08');
  const intro = t({
    name: '投票引导语', x: 120, y: 208, width: 1400, height: 40, text: '读完全诗，请选出最打动你的一联，点击按钮投票，看看对应的解读。', padding: 0,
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

  add(
    p, deco, kicker, title, num, intro, ...voteButtons, voteNow, voteLabel,
    ...reviewCards, demoGroup, checkBtn, feedbackText,
  );
  addFooter(p, { prevLabel: '手法赏析', nextLabel: '随堂检测', hint: '先投出你的一票，再点「看看点评」听老师怎么说' });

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

  notes(p, '【约 4 分钟】这一页把课堂交给学生：请四位同学分别代表一联，说说自己最喜欢哪一句、为什么，再点击上方按钮投票。每张点评卡会随选择即时出现，可结合“画面、声音、情感”三个角度补充。随后点击「看看点评」，按钮会先等待约 0.7 秒，再根据当前票选用条件分支给出针对性点评——这里演示了“等待”与“条件分支”两种交互动作。点评为教学参考，鼓励学生提出不同理解，只要言之有据即可。');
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
  const num = pageNum('07 / 08');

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

  add(p, deco, kicker, title, num, quizNode, quizTimer, hintGroup, writeBlank);
  addFooter(p, { prevLabel: '主旨探究', nextLabel: '课堂小结', hint: '独立作答后点击选项与「提交检查」，查看解析' });

  // 入场：题目、计时器与提示先出现（默写题含 DOM 输入层，保持常显，不加位移动画）
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'withPrev', delay: 0, duration: 380 });
  animate(quizNode, 'zoomIn', { startMode: 'afterPrev', delay: 50, duration: 460 });
  animate(quizTimer, 'riseIn', { startMode: 'afterPrev', delay: 40, duration: 380 });
  animate(hintGroup, 'riseIn', { startMode: 'withPrev', delay: 80, duration: 380 });

  notes(p, '【约 5 分钟】先给学生 60 秒独立完成练习，教师可用右上角计时器计时。第 1 题答案是 C：尾联化用《楚辞·招隐士》，反其意而用之，表达对山居生活的喜爱与归隐之志，并非向往官场。第 2 题默写颔联，注意“松间照”“石上流”不要写错字，提交后系统会显示解析。核对后请全班齐读颔联，体会明月、松林、清泉、山石构成的澄澈画面，并请两名学生说说“照”与“流”的表达效果。');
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
  const num = pageNum('08 / 08', true);

  // 四条要点卡
  const cardSpecs = [
    {
      icon: 'image', accent: '#D9B26E', title: '意象 · 立体画卷',
      body: '明月、松林、清泉、竹林、莲舟，由高到低、由静到动，共同组成一幅清幽的秋山晚景图。',
    },
    {
      icon: 'layers', accent: '#A9C0BB', title: '手法 · 以动衬静',
      body: '视听结合、动静相生；以竹喧、莲动、泉流之“动”，反衬空山的幽静深远。',
    },
    {
      icon: 'heart', accent: '#E0806C', title: '情感 · 归隐之志',
      body: '尾联化用楚辞典故，写出对山居生活的热爱与从容自适的归隐情怀。',
    },
    {
      icon: 'book', accent: '#B9D3CD', title: '背诵 · 四联八句',
      body: '五言律诗，四联八句。抓“雨后—月照—人归—自留”的画面顺序，当堂熟读成诵。',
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
        style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: '#D6CBB9', lineHeight: 1.7, wrap: true },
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
    name: '结尾提示', x: 750, y: 924, width: 780, height: 36, text: '点击「再读一遍」回到朗读页，或回到封面重新开始', padding: 0,
    style: { fontFamily: SONG, fontSize: 20, fontWeight: 400, color: '#BFB3A0', valign: 'middle', wrap: false, lineHeight: 1.3 },
  });

  // 庆祝彩带：进入页面自动播放一次，覆盖整页
  const confetti = effect({
    name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.cinnabar, '#D9B26E', C.tealSoft, '#F5EFE3', '#E0806C'],
    count: 60, speed: 1, size: 0.9, loop: false, autoPlay: true,
  });

  add(
    p, moonHalo, moonGlow, kicker, title, headerRule, num, ...summaryCards,
    quoteMark, quoteText, attribution, voteRecap, quoteSeal, replay, backCover, bottomHint, confetti,
  );
  interact(p, 'pageEnter', [act.show(voteRecap.id, 'fade')], { condition: when('vote', 'neq', '') });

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
  animate(replay, 'zoomIn', { startMode: 'withPrev', delay: 120, duration: 280 });
  animate(backCover, 'zoomIn', { startMode: 'withPrev', delay: 60, duration: 280 });
  animate(bottomHint, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 240 });

  notes(p, '【约 2 分钟】用四张卡片收束全课：意象组成画卷，手法让画卷“活”起来，情感让画卷有了温度，最后落到背诵积累。请学生看着四张卡，按“山雨—明月—人归—自留”的顺序试背全诗，再齐读苏轼名句“诗中有画，画中有诗”。布置作业：选一联，用三五句话写一段赏析，或为诗句配一幅简笔画。点击「再读一遍」可回到朗读页，点击「回到封面」重新开始。');
  return p;
}

// ---------------------------------------------------------------- 模板导出
/** 创建“山居秋暝：在王维的诗里看见一幅画”教学课件模板项目（8 页，1920×1080） */
export function createPoemMountainAutumnTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildAuthorPage(),
    buildRecitePage(),
    buildImageryPage(),
    buildTechniquePage(),
    buildThemePage(),
    buildQuizPage(),
    buildSummaryPage(),
  ];

  return makeProject({
    name: '山居秋暝：在王维的诗里看见一幅画',
    description: '古诗词教学课件：作者与背景、朗读节奏与 60 秒计时、意象场景热点、四联赏析标签页、手法翻转卡与感官条形图、投票点评（等待与条件分支）、随堂检测与名句默写、课堂小结。',
    templateId: 'poem-mountain-autumn',
    pages,
    variables: vars(
      ['vote', ''],
      ['rhythm', '首联'],
      ['talk', ''],
      ['quiz_score', ''],
      ['fill_score', '0'],
    ),
  });
}
