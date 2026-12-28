/**
 * 内置模板：光合作用：把阳光变成养分
 * 高中生物必修一互动课件，植物学手账 / 实验室标本视觉：
 * 深森林绿封面与小结、鼠尾草纸色内容页，万寿菊黄、叶绿与暖珊瑚点缀。
 *
 * 页面结构（共 11 页，1920×1080）：
 * 01 封面 — 阳光与叶片主视觉、开始学习、全屏演示与提示音按钮、入场提示编排；
 * 02 学习目标 — 四条核心素养目标卡片（可点击弹动并播放点击音）；
 * 03 反应总览 — 反应式拆解 + 三个术语热点 + 口诀便签，可按 1 切换口诀；
 * 04 光反应与暗反应 — 两张翻转卡片与三条结论胶囊；
 * 05 过程对比 — 四维对比表格、四步步骤条、叶绿体结构示意图与两张联系翻转卡；
 * 06 影响因素 — 光照强度 / CO₂ 浓度 / 温度三因素切换与示意曲线、最适温度数字滚动；
 * 07 影响因素探究室 — 光照与 CO₂ 双滑块、对照曲线、限制因素条件判断、追问小测与倒计时；
 * 08 光合作用与农业生产 — 大棚情境示意图与热点、反应式填空、措施配对与物质转化排序；
 * 09 随堂测验 — 选择题、解题提示便签、60 秒计时器与提示音；
 * 10 教学流程与分层作业 — 五步课堂流程步骤条、三档作业卡片、小测与音频反馈；
 * 11 课堂小结 — 四条小结、点赞计数、彩带特效与再学一遍 / 回到封面。
 *
 * 使用到的新能力：image（内嵌 SVG）、slider、stepper、fillBlank、matching、sortable、table、
 * 动态文本 {{变量}}、act.branch、act.wait、页面级 pageEnter / keyDown / backgroundClick 与 circle / blinds / wipe / cube 转场。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { CHART_PALETTE, SERIF_FONT } from '@/shared/palette';
import type {
  Action, AnimationClip, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode,
} from '@/shared/types';
import { chimeAsset, svgAsset } from './assets';
import {
  act, add, animate, btn, chart, effect, fillBlank, flip, group, hotspot, icon, img, interact,
  makeProject, matching, page, progress, quiz, richNotes, shape, slider, sortable, stepper, t, table,
  timer, vars, when,
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

/** 模板配色：深森林绿、叶绿、万寿菊黄、鼠尾草纸与墨色文字 */
const C = {
  forest: '#14532D',
  forestDeep: '#0F3B2E',
  forestSoft: '#1B5B42',
  leaf: '#2F9E7A',
  leafDark: '#1F7A5C',
  leafLight: '#5FD3C4',
  mint: '#6FD6B6',
  marigold: '#F4B740',
  marigoldDeep: '#B07A10',
  marigoldInk: '#7A4E0B',
  coral: '#FF7A59',
  paper: '#F3F6EE',
  cream: '#FBFCF7',
  note: '#FDF3D9',
  noteLine: '#ECD9A4',
  ink: '#16211F',
  body: '#3F504B',
  muted: '#6B7E77',
  rule: '#D5E2D4',
  track: '#DCE7DA',
  onDark: '#F7FAF5',
  onDarkSoft: '#C9DDD1',
  onDarkMuted: '#A9C7B6',
} as const;

/** 内容页卡片柔和投影（与节点默认 shadow 结构一致） */
const cardShadow = { enabled: true, color: '#14532D', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.1 };

/** 进度与页码角标文本，统一右上角位置 */
function pageNum(id: string, text: string, color: string) {
  return t({
    id, x: 1620, y: 102, width: 180, height: 36, text,
    style: { fontSize: 22, fontWeight: 600, color, align: 'right', valign: 'middle', letterSpacing: 3 },
  });
}

/** 内容页栏目眉标（左侧，y≈96） */
function pageKicker(id: string, text: string): TextNode {
  return t({
    id, x: 120, y: 96, width: 720, height: 40, text,
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
}

/** 内容页页脚（居中，y≈1002） */
function pageFooter(id: string, text: string): TextNode {
  return t({
    id, x: 120, y: 1002, width: 1680, height: 28, text,
    style: { fontSize: 17, fontWeight: 400, color: C.muted, align: 'center', valign: 'middle', letterSpacing: 1 },
  });
}

/** 按压反馈手动片段：按下一瞬间缩放并提亮，松开后由 stopAnimation 复位 */
function pressClip(node: SceneNode, name: string): AnimationClip {
  const clip = createBlankClip();
  clip.name = name;
  clip.trigger = 'manual';
  clip.startMode = 'delay';
  clip.delay = 0;
  clip.duration = 180;
  clip.easing = 'easeOutQuad';
  clip.repeat = 0;
  clip.yoyo = false;
  clip.keyframes = [
    { time: 0, props: { scaleX: 1, scaleY: 1, brightness: 1 } },
    { time: 1, props: { scaleX: 0.94, scaleY: 0.94, brightness: 1.16 } },
  ];
  node.animations.push(clip);
  return clip;
}

/** 统一主操作按钮（深森林绿胶囊，上浮悬停） */
function primaryBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 62;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? 'arrowRight', iconPosition: input.iconPosition ?? 'right',
    hoverEffect: 'lift',
    style: {
      background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: input.fontSize ?? 26,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.forest, paddingX: 28,
    },
  });
}

/** 轻量次按钮（纸白底、叶绿描边） */
function ghostBtn(input: {
  id: string; name: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; fontSize?: number;
}): ButtonNode {
  const height = input.height ?? 62;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label, icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left',
    hoverEffect: 'lift',
    style: {
      background: C.cream, hoverBackground: '#EAF3EC', textColor: C.forest, fontSize: input.fontSize ?? 23,
      fontWeight: 600, radius: Math.round(height / 2), borderColor: '#B9D0C4', borderWidth: 2, paddingX: 22,
    },
  });
}

/** 小巧的提示音按钮（可单击、双击、按住反馈） */
function soundBtn(input: { id: string; name: string; x: number; y: number; width: number; height: number; label?: string; fontSize?: number }): ButtonNode {
  const height = input.height;
  return btn({
    id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height,
    label: input.label ?? '提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: {
      background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: input.fontSize ?? 22,
      fontWeight: 700, radius: Math.round(height / 2), borderColor: C.forest, paddingX: 18,
    },
  });
}

// ---------------------------------------------------------------- 内嵌原创 SVG 图示

/** 叶绿体结构与光反应示意图：类囊体堆叠、基质、光能与物质去向，供第 5 页图片节点使用 */
const CHLOROPLAST_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460" width="800" height="460">
  <defs>
    <linearGradient id="chBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBFCF7"/>
      <stop offset="1" stop-color="#EDF4E8"/>
    </linearGradient>
    <linearGradient id="chBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EAF7F0"/>
      <stop offset="1" stop-color="#D3ECDD"/>
    </linearGradient>
    <marker id="chArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#F4B740"/></marker>
    <marker id="chArrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1F7A5C"/></marker>
    <marker id="chArrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#D95B3F"/></marker>
    <marker id="chArrowGray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#5E7169"/></marker>
    <marker id="chArrowBrown" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#B07A10"/></marker>
  </defs>
  <rect x="2" y="2" width="796" height="456" rx="26" fill="url(#chBg)" stroke="#D5E2D4" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="28" y="42" font-size="25" font-weight="800" fill="#14532D">叶绿体结构与光反应示意图</text>
    <text x="28" y="68" font-size="14" fill="#5E7169">光反应在类囊体薄膜上进行，暗反应在叶绿体基质中进行</text>

    <!-- 太阳与光能 -->
    <circle cx="706" cy="70" r="30" fill="#FBE6B8" stroke="#F4B740" stroke-width="3"/>
    <g stroke="#F4B740" stroke-width="3" stroke-linecap="round">
      <line x1="706" y1="24" x2="706" y2="34"/>
      <line x1="706" y1="106" x2="706" y2="116"/>
      <line x1="660" y1="70" x2="670" y2="70"/>
      <line x1="742" y1="70" x2="752" y2="70"/>
      <line x1="674" y1="38" x2="681" y2="45"/>
      <line x1="731" y1="95" x2="738" y2="102"/>
      <line x1="738" y1="38" x2="731" y2="45"/>
      <line x1="681" y1="95" x2="674" y2="102"/>
    </g>
    <text x="676" y="138" font-size="15" font-weight="700" fill="#B07A10">光能</text>
    <path d="M 676 92 Q 620 140 534 172" fill="none" stroke="#F4B740" stroke-width="4" stroke-linecap="round" marker-end="url(#chArrowGold)"/>

    <!-- 类囊体薄膜（光反应场所）标注 -->
    <text x="32" y="152" font-size="15" font-weight="700" fill="#14532D">类囊体薄膜</text>
    <text x="32" y="172" font-size="14" fill="#1F7A5C">（光反应场所）</text>
    <line x1="138" y1="166" x2="214" y2="214" stroke="#14532D" stroke-width="2"/>
    <circle cx="216" cy="216" r="4" fill="#14532D"/>

    <!-- 叶绿体主体与基质 -->
    <ellipse cx="350" cy="270" rx="250" ry="140" fill="url(#chBody)" stroke="#1F7A5C" stroke-width="4"/>
    <text x="252" y="398" font-size="14" font-weight="700" fill="#1F7A5C">叶绿体基质（暗反应场所）</text>

    <!-- 基粒：三叠类囊体 -->
    <rect x="208" y="170" width="78" height="26" rx="13" fill="#14532D"/>
    <text x="247" y="188" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">光反应</text>
    <g stroke="#14532D" stroke-width="1.5">
      <rect x="194" y="212" width="92" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="202" y="230" width="92" height="14" rx="7" fill="#5FD3C4"/>
      <rect x="194" y="248" width="92" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="202" y="266" width="92" height="14" rx="7" fill="#5FD3C4"/>
      <rect x="194" y="284" width="92" height="14" rx="7" fill="#2F9E7A"/>
    </g>
    <g stroke="#14532D" stroke-width="1.5">
      <rect x="328" y="190" width="94" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="336" y="208" width="94" height="14" rx="7" fill="#5FD3C4"/>
      <rect x="328" y="226" width="94" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="336" y="244" width="94" height="14" rx="7" fill="#5FD3C4"/>
      <rect x="328" y="262" width="94" height="14" rx="7" fill="#2F9E7A"/>
    </g>
    <g stroke="#14532D" stroke-width="1.5">
      <rect x="458" y="222" width="92" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="466" y="240" width="92" height="14" rx="7" fill="#5FD3C4"/>
      <rect x="458" y="258" width="92" height="14" rx="7" fill="#2F9E7A"/>
      <rect x="466" y="276" width="92" height="14" rx="7" fill="#5FD3C4"/>
    </g>

    <!-- 物质与能量去向 -->
    <text x="236" y="336" font-size="15" font-weight="700" fill="#1F7A5C">CO₂ → C₃ → 糖类</text>
    <path d="M 384 284 Q 396 320 428 342" fill="none" stroke="#B07A10" stroke-width="3" stroke-linecap="round" marker-end="url(#chArrowBrown)"/>
    <rect x="380" y="346" width="138" height="26" rx="13" fill="#FDF3D9" stroke="#ECD9A4" stroke-width="1.5"/>
    <text x="449" y="364" font-size="13" font-weight="700" fill="#7A4E0B" text-anchor="middle">ATP · NADPH</text>

    <!-- 水与氧气 -->
    <text x="40" y="274" font-size="20" font-weight="700" fill="#1F7A5C">H₂O</text>
    <path d="M 96 268 L 158 264" fill="none" stroke="#1F7A5C" stroke-width="3" stroke-linecap="round" marker-end="url(#chArrowGreen)"/>
    <text x="36" y="300" font-size="13" fill="#5E7169">水的光解</text>
    <text x="52" y="354" font-size="20" font-weight="700" fill="#D95B3F">O₂</text>
    <path d="M 162 340 L 104 348" fill="none" stroke="#D95B3F" stroke-width="3" stroke-linecap="round" marker-end="url(#chArrowCoral)"/>
    <text x="38" y="380" font-size="13" fill="#D95B3F">释放 O₂</text>

    <!-- 二氧化碳 -->
    <text x="330" y="444" font-size="20" font-weight="700" fill="#5E7169">CO₂</text>
    <path d="M 352 426 L 352 402" fill="none" stroke="#5E7169" stroke-width="3" stroke-linecap="round" marker-end="url(#chArrowGray)"/>
    <text x="372" y="442" font-size="13" fill="#5E7169">CO₂ 进入</text>

    <!-- 图例与要点 -->
    <text x="620" y="214" font-size="16" font-weight="700" fill="#14532D">图例与要点</text>
    <rect x="620" y="226" width="30" height="12" rx="6" fill="#2F9E7A" stroke="#14532D" stroke-width="1"/>
    <text x="656" y="238" font-size="13" fill="#3F504B">类囊体薄膜（光反应）</text>
    <rect x="620" y="250" width="30" height="12" rx="6" fill="#E6F5EC" stroke="#1F7A5C" stroke-width="1.5"/>
    <text x="656" y="262" font-size="13" fill="#3F504B">叶绿体基质（暗反应）</text>
    <rect x="620" y="274" width="30" height="12" rx="6" fill="#F4B740"/>
    <text x="656" y="286" font-size="13" fill="#B07A10">光能</text>
    <line x1="620" y1="302" x2="788" y2="302" stroke="#D5E2D4" stroke-width="1.5"/>
    <text x="608" y="326" font-size="13" fill="#7A4E0B">光反应：光能→ATP、NADPH</text>
    <text x="608" y="348" font-size="13" fill="#1F7A5C">暗反应：CO₂→C₃→糖类</text>
    <text x="608" y="370" font-size="13" fill="#14532D">总能量：光能→化学能</text>
    <text x="608" y="392" font-size="13" fill="#B07A10">两阶段：相互依存联系</text>
  </g>
</svg>`;

/** 光合速率与农业大棚情境图：温室、作物、CO₂ 气肥、补光灯与温度计，供第 8 页图片节点使用 */
const GREENHOUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 344" width="800" height="344">
  <defs>
    <linearGradient id="ghBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7FBF2"/>
      <stop offset="1" stop-color="#E8F4EC"/>
    </linearGradient>
    <linearGradient id="ghDome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F2FBF6"/>
      <stop offset="1" stop-color="#D9F0E2"/>
    </linearGradient>
    <marker id="ghArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#F4B740"/></marker>
  </defs>
  <rect x="2" y="2" width="796" height="340" rx="24" fill="url(#ghBg)" stroke="#D5E2D4" stroke-width="2"/>
  <g font-family="'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif">
    <text x="24" y="38" font-size="23" font-weight="800" fill="#14532D">光合速率与农业大棚情境图</text>
    <text x="24" y="60" font-size="13" fill="#5E7169">合理密植 · 增施 CO₂ · 补光控温，让光合速率更高</text>

    <!-- 太阳与延长光照 -->
    <circle cx="706" cy="62" r="26" fill="#FBE6B8" stroke="#F4B740" stroke-width="3"/>
    <g stroke="#F4B740" stroke-width="3" stroke-linecap="round">
      <line x1="706" y1="22" x2="706" y2="30"/>
      <line x1="706" y1="94" x2="706" y2="102"/>
      <line x1="666" y1="62" x2="674" y2="62"/>
      <line x1="738" y1="62" x2="746" y2="62"/>
      <line x1="678" y1="34" x2="684" y2="40"/>
      <line x1="728" y1="84" x2="734" y2="90"/>
      <line x1="734" y1="34" x2="728" y2="40"/>
      <line x1="684" y1="84" x2="678" y2="90"/>
    </g>
    <text x="666" y="118" font-size="13" font-weight="700" fill="#B07A10">延长光照</text>
    <path d="M 676 84 Q 650 100 630 114" fill="none" stroke="#F4B740" stroke-width="3" stroke-linecap="round" marker-end="url(#ghArrow)"/>

    <!-- 温室穹顶与骨架 -->
    <path d="M 120 296 L 120 192 Q 120 104 390 88 Q 660 104 660 192 L 660 296 Z" fill="url(#ghDome)" stroke="#1F7A5C" stroke-width="4" stroke-linejoin="round"/>
    <g stroke="#9CC9B5" stroke-width="2" fill="none">
      <line x1="210" y1="118" x2="210" y2="296"/>
      <line x1="300" y1="100" x2="300" y2="296"/>
      <line x1="390" y1="88" x2="390" y2="296"/>
      <line x1="480" y1="100" x2="480" y2="296"/>
      <line x1="570" y1="118" x2="570" y2="296"/>
      <path d="M 146 158 Q 390 122 634 158"/>
    </g>

    <!-- 地面 -->
    <rect x="112" y="292" width="556" height="12" rx="6" fill="#C9A66B"/>
    <rect x="112" y="301" width="556" height="6" rx="3" fill="#A9744A" opacity="0.55"/>

    <!-- 合理密植：七株作物 -->
    <g stroke-linecap="round">
      <line x1="230" y1="292" x2="230" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="218" cy="268" rx="13" ry="6" transform="rotate(-28 218 268)" fill="#2F9E7A"/>
      <ellipse cx="242" cy="268" rx="13" ry="6" transform="rotate(28 242 268)" fill="#5FD3C4"/>
      <line x1="286" y1="292" x2="286" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="274" cy="268" rx="13" ry="6" transform="rotate(-28 274 268)" fill="#5FD3C4"/>
      <ellipse cx="298" cy="268" rx="13" ry="6" transform="rotate(28 298 268)" fill="#2F9E7A"/>
      <line x1="342" y1="292" x2="342" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="330" cy="268" rx="13" ry="6" transform="rotate(-28 330 268)" fill="#2F9E7A"/>
      <ellipse cx="354" cy="268" rx="13" ry="6" transform="rotate(28 354 268)" fill="#5FD3C4"/>
      <line x1="398" y1="292" x2="398" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="386" cy="268" rx="13" ry="6" transform="rotate(-28 386 268)" fill="#5FD3C4"/>
      <ellipse cx="410" cy="268" rx="13" ry="6" transform="rotate(28 410 268)" fill="#2F9E7A"/>
      <line x1="454" y1="292" x2="454" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="442" cy="268" rx="13" ry="6" transform="rotate(-28 442 268)" fill="#2F9E7A"/>
      <ellipse cx="466" cy="268" rx="13" ry="6" transform="rotate(28 466 268)" fill="#5FD3C4"/>
      <line x1="510" y1="292" x2="510" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="498" cy="268" rx="13" ry="6" transform="rotate(-28 498 268)" fill="#5FD3C4"/>
      <ellipse cx="522" cy="268" rx="13" ry="6" transform="rotate(28 522 268)" fill="#2F9E7A"/>
      <line x1="566" y1="292" x2="566" y2="262" stroke="#1F7A5C" stroke-width="3"/>
      <ellipse cx="554" cy="268" rx="13" ry="6" transform="rotate(-28 554 268)" fill="#2F9E7A"/>
      <ellipse cx="578" cy="268" rx="13" ry="6" transform="rotate(28 578 268)" fill="#5FD3C4"/>
    </g>

    <!-- 增施 CO₂：气肥罐、管道与气泡 -->
    <rect x="146" y="224" width="44" height="64" rx="8" fill="#FDF3D9" stroke="#B07A10" stroke-width="2.5"/>
    <text x="168" y="252" font-size="13" font-weight="700" fill="#7A4E0B" text-anchor="middle">CO₂</text>
    <text x="168" y="270" font-size="11" font-weight="700" fill="#7A4E0B" text-anchor="middle">气肥</text>
    <rect x="190" y="246" width="406" height="5" rx="2.5" fill="#E0B45C" stroke="#B07A10" stroke-width="1"/>
    <circle cx="250" cy="224" r="11" fill="#FDF3D9" stroke="#B07A10" stroke-width="1.5"/>
    <text x="250" y="228" font-size="9" font-weight="700" fill="#7A4E0B" text-anchor="middle">CO₂</text>
    <circle cx="330" cy="212" r="9" fill="#FDF3D9" stroke="#B07A10" stroke-width="1.5"/>
    <circle cx="416" cy="218" r="10" fill="#FDF3D9" stroke="#B07A10" stroke-width="1.5"/>
    <circle cx="498" cy="210" r="8" fill="#FDF3D9" stroke="#B07A10" stroke-width="1.5"/>

    <!-- 补光灯 -->
    <line x1="520" y1="140" x2="520" y2="148" stroke="#5E7169" stroke-width="2.5"/>
    <rect x="496" y="148" width="48" height="16" rx="7" fill="#F4B740" stroke="#B07A10" stroke-width="2"/>
    <g stroke="#F4B740" stroke-width="2.5" stroke-linecap="round">
      <line x1="506" y1="166" x2="498" y2="180"/>
      <line x1="520" y1="168" x2="520" y2="184"/>
      <line x1="534" y1="166" x2="542" y2="180"/>
    </g>
    <text x="486" y="200" font-size="12" font-weight="700" fill="#B07A10">补光灯</text>

    <!-- 温度计与控温 -->
    <rect x="628" y="210" width="16" height="58" rx="8" fill="#FBFCF7" stroke="#5E7169" stroke-width="2"/>
    <rect x="632" y="220" width="8" height="38" rx="4" fill="#FF7A59"/>
    <circle cx="636" cy="270" r="8" fill="#FF7A59"/>
    <text x="600" y="282" font-size="12" font-weight="700" fill="#5E7169">控温</text>

    <!-- 底部说明 -->
    <text x="140" y="326" font-size="13" font-weight="700" fill="#7A4E0B">增施 CO₂：提高暗反应速率</text>
    <text x="340" y="326" font-size="13" font-weight="700" fill="#1F7A5C">合理密植：充分利用光能</text>
    <text x="548" y="326" font-size="13" font-weight="700" fill="#B07A10">补光控温：增加有机物积累</text>
  </g>
</svg>`;

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'bio-cover', '封面',
    { type: 'gradient', color: C.forestDeep, color2: '#1A5A3C', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 右侧阳光与叶片装饰（先添加，位于文字下层）
  const halo = shape('ellipse', {
    id: 'cover-halo', name: '太阳光晕', x: 1240, y: 100, width: 500, height: 500,
    fill: { type: 'solid', color: C.marigold, opacity: 0.12 },
  });
  const sun = icon({
    id: 'cover-sun', name: '装饰太阳', x: 1280, y: 140, width: 420, height: 420,
    icon: 'sun', color: C.marigold, strokeWidth: 1.6,
  });
  const leafBig = icon({
    id: 'cover-leaf-a', name: '漂浮叶片 · 大', x: 1470, y: 590, width: 250, height: 250,
    icon: 'leaf', color: C.mint, strokeWidth: 1.8, rotation: 16,
  });
  const leafSmall = icon({
    id: 'cover-leaf-b', name: '漂浮叶片 · 小', x: 1170, y: 716, width: 156, height: 156,
    icon: 'leaf', color: C.leaf, strokeWidth: 2, rotation: -22,
  });

  // 左侧标题区与主按钮
  const ruleLine = shape('rect', {
    id: 'cover-rule', name: '标题引导线', x: 164, y: 268, width: 48, height: 6, radius: 3,
    fill: { type: 'solid', color: C.marigold },
  });
  const kicker = t({
    id: 'cover-kicker', x: 230, y: 246, width: 420, height: 44, text: '高中生物 · 必修一',
    style: { fontSize: 28, fontWeight: 600, color: C.marigold, letterSpacing: 5, valign: 'middle' },
  });
  const title = t({
    id: 'cover-title', x: 156, y: 318, width: 1000, height: 214, text: '光合作用',
    style: { fontFamily: SERIF_FONT, fontSize: 168, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const sub = t({
    id: 'cover-sub', x: 164, y: 552, width: 780, height: 92, text: '把阳光变成养分',
    style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 700, color: C.marigold, letterSpacing: 2, lineHeight: 1.2 },
  });
  const desc = t({
    id: 'cover-desc', x: 166, y: 656, width: 820, height: 150,
    text: '从一束光、一滴水，到一口呼吸——走进叶绿体，看植物如何把光能变成化学能，把阳光变成养分。本课共 11 页，大约 35 分钟，一起动手探究光合作用的每个环节。',
    style: { fontSize: 26, fontWeight: 400, color: '#CFE3D7', lineHeight: 1.85, wrap: true },
  });
  const cta = btn({
    id: 'cover-cta', name: '开始学习按钮', x: 164, y: 822, width: 292, height: 78,
    label: '开始学习', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.marigold, paddingX: 32 },
  });
  const ctaPress = pressClip(cta, '开始学习按压反馈');
  interact(cta, 'click', [act.goto('bio-goals')]);
  interact(cta, 'hoverEnter', [act.show('photo-cover-start-tip', 'rise')]);
  interact(cta, 'hoverLeave', [act.hide('photo-cover-start-tip', 'fade')]);
  interact(cta, 'pressDown', [act.play('cover-cta', ctaPress.id)]);
  interact(cta, 'pressUp', [act.stop('cover-cta', ctaPress.id, true)]);

  const fullBtn = btn({
    id: 'photo-cover-fullscreen', name: '全屏演示按钮', x: 478, y: 836, width: 176, height: 54,
    label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 21, fontWeight: 600, radius: 27, borderColor: C.leaf, borderWidth: 2, paddingX: 16 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const soundNode = soundBtn({ id: 'photo-cover-sound', name: '提示音按钮', x: 672, y: 836, width: 168, height: 54, fontSize: 21 });
  const soundPress = pressClip(soundNode, '提示音按钮按压反馈');
  interact(soundNode, 'click', [
    act.toggleVar('photo_sound'),
    act.branch(
      when('photo_sound', 'truthy'),
      [act.audio('photo-asset-chime', false), act.show('photo-cover-sound-tip', 'fade')],
      [act.stopAudio(), act.hide('photo-cover-sound-tip', 'fade')],
    ),
  ]);
  interact(soundNode, 'doubleClick', [
    act.setVar('photo_sound', 'on'),
    act.stopAudio(),
    act.audio('photo-asset-success', false),
    act.show('photo-cover-sound-tip', 'fade'),
  ]);
  interact(soundNode, 'hoverEnter', [act.show('photo-cover-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('photo-cover-sound-tip', 'fade')]);
  interact(soundNode, 'pressDown', [act.play('photo-cover-sound', soundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('photo-cover-sound', soundPress.id, true)]);

  const hint = t({
    id: 'cover-hint', x: 164, y: 912, width: 720, height: 34, text: '点击「开始学习」进入学习目标 · 共 11 页 · F 全屏 · 1 快速开始',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('cover-num', '01 / 11', C.onDarkMuted);

  // 两张初始隐藏的操作提示卡（悬停或点击按钮时出现）
  const startTip = group(
    [
      shape('roundRect', { id: 'photo-cover-start-tip-bg', name: '开始学习提示底板', x: 0, y: 0, width: 304, height: 104, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.marigold, width: 2 } }),
      icon({ id: 'photo-cover-start-tip-icon', name: '开始学习提示图标', x: 14, y: 16, width: 34, height: 34, icon: 'keyboard', color: C.forest, strokeWidth: 2.1 }),
      t({ id: 'photo-cover-start-tip-text', name: '开始学习提示文字', x: 58, y: 12, width: 232, height: 82, text: '按数字键 1 或点击「开始学习」进入下一页；按 F 键切换全屏演示。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'photo-cover-start-tip', name: '开始学习提示卡（初始隐藏）', x: 1000, y: 456, width: 304, height: 104, visible: false },
  );
  const soundTip = group(
    [
      shape('roundRect', { id: 'photo-cover-sound-tip-bg', name: '提示音说明底板', x: 0, y: 0, width: 304, height: 104, radius: 20, fill: { type: 'solid', color: C.cream }, stroke: { color: C.marigold, width: 2 } }),
      icon({ id: 'photo-cover-sound-tip-icon', name: '提示音说明图标', x: 14, y: 16, width: 34, height: 34, icon: 'music', color: C.forest, strokeWidth: 2.1 }),
      t({ id: 'photo-cover-sound-tip-text', name: '提示音说明文字', x: 58, y: 12, width: 232, height: 82, text: '单击开关课堂提示音，双击播放答对反馈音；按住按钮可查看缩放反馈。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'photo-cover-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1000, y: 572, width: 304, height: 104, visible: false },
  );
  const bgToast = t({
    id: 'photo-cover-bg-toast', x: 910, y: 914, width: 720, height: 34, text: '已收起提示卡片，点击按钮或按数字键 1 继续学习。',
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: C.marigold, align: 'right', valign: 'middle' },
  });
  const footer = t({
    id: 'photo-cover-footer', x: 164, y: 1002, width: 1300, height: 28, text: '光合作用：把阳光变成养分 · 高中生物必修一互动课件 · 共 11 页',
    style: { fontSize: 17, fontWeight: 400, color: '#7FA590', valign: 'middle', letterSpacing: 1 },
  });

  add(p, halo, sun, leafBig, leafSmall, ruleLine, kicker, title, sub, desc, cta, fullBtn, soundNode, hint, num, startTip, soundTip, bgToast, footer);

  // 入场节奏与循环装饰
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 0, duration: 640 });
  animate(kicker, 'riseIn', { startMode: 'delay', delay: 160 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 240, duration: 760 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 540, duration: 640 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 660 });
  animate(fullBtn, 'zoomIn', { startMode: 'delay', delay: 740 });
  animate(soundNode, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 460 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(sun, 'spinLoop', { startMode: 'delay', delay: 0, duration: 64000, easing: 'linear' });
  animate(leafBig, 'float', { startMode: 'delay', delay: 240, duration: 5600 });
  animate(leafSmall, 'sway', { startMode: 'delay', delay: 420, duration: 6200 });

  // 页面级交互：快捷键、空白处收起提示、进入时自动编排（act.wait 展示与收起提示卡）
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('bio-goals')], { key: '1' });
  interact(p, 'backgroundClick', [
    act.hide('photo-cover-start-tip', 'fade'),
    act.hide('photo-cover-sound-tip', 'fade'),
    act.show('photo-cover-bg-toast', 'pop'),
    act.wait(1800),
    act.hide('photo-cover-bg-toast', 'fade'),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('photo_sound', 'off'),
    act.wait(900),
    act.show('photo-cover-start-tip', 'fade'),
    act.wait(3200),
    act.hide('photo-cover-start-tip', 'fade'),
  ]);

  richNotes(p, {
    minutes: 1,
    opening: true,
    script: '同学们好！先看右侧这轮“太阳”和两片叶子。光合作用是地球上最重要的化学反应之一：它把光能变成化学能，也为几乎所有生物提供食物和氧气。本课共 11 页，大约 35 分钟，我们会一起完成反应式拆解、光反应与暗反应对比、影响因素探究、农业生产应用和随堂检测。请一位同学说说：你见过植物在阳光下“工作”的样子吗？随后点击「开始学习」，或按数字键 1 进入学习目标页；按 F 可以切换全屏演示。',
    goal: '用生活化的提问开场，点明“光能 → 化学能 → 有机物”的主线，并说明本课 11 页、约 35 分钟的结构。',
    points: [
      '从“阳光与叶片”的直觉出发，引发学生对植物在阳光下“忙什么”的好奇。',
      '点明主线：从一束光、一滴水，到一口呼吸，光合作用把光能变成化学能。',
      '介绍本课结构：反应式、过程对比、因素探究、农业应用、随堂测验与分层作业。',
      '演示封面按钮：单击「提示音」开关声音，双击播放答对反馈音，按住可看到缩放反馈。',
    ],
    question: '你见过植物在阳光下“工作”的样子吗？它可能在完成什么变化？',
    answer: '叶片在阳光下吸收光能，把水和二氧化碳转化成有机物并释放氧气，这就是光合作用。',
    operation: '单击「开始学习」或按数字键 1 进入第 2 页；按 F 切换全屏；单击右下角「提示音」开关铃声，双击播放答对反馈音；点击空白处可收起提示卡片并看到一条短提示。',
    transition: '带着这个问题，我们进入学习目标页，看看这节课要弄懂哪四件事。',
  });
  return p;
}

// ---------------------------------------------------------------- 02 学习目标
function buildGoalsPage(): Page {
  const p = page(
    'bio-goals', '学习目标',
    { type: 'gradient', color: '#F5F8F0', color2: '#EBF2E4', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const leafDeco = icon({
    id: 'goals-leaf', name: '装饰叶片', x: 1640, y: 190, width: 150, height: 150,
    icon: 'leaf', color: '#D3E2CD', strokeWidth: 1.6, rotation: 18,
  });
  const kicker = t({
    id: 'goals-kicker', x: 120, y: 102, width: 560, height: 40, text: '学习目标 · LEARNING GOALS',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('goals-num', '02 / 11', '#7A8C85');
  const title = t({
    id: 'goals-title', x: 120, y: 150, width: 1100, height: 92, text: '这节课，我们要弄懂四件事',
    style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.forest, lineHeight: 1.2 },
  });
  const lead = t({
    id: 'goals-lead', x: 122, y: 250, width: 700, height: 40, text: '学完本课后，你将能够——',
    style: { fontSize: 24, color: '#5E7169' },
  });
  const intro = t({
    id: 'photo-goals-intro', x: 122, y: 300, width: 1040, height: 34,
    text: '课堂约定：先猜后验、动手操作、用证据说话；每完成一个互动，就在学案上记下一个关键词。',
    style: { fontSize: 21, fontWeight: 400, color: '#4E615A', valign: 'middle' },
  });

  // 四条核心素养目标：图标 + 序号 + 标题 + 短句，微微错落的四列手账卡片
  const goals = [
    { icon: 'leaf', accent: C.leaf, tint: '#E2F2EA', title: '生命观念', body: '理解光合作用把光能转变成化学能，是生物圈能量流动与物质循环的起点。' },
    { icon: 'target', accent: '#C98A12', tint: '#FBF0D3', title: '科学思维', body: '通过“光照强度—光合速率”曲线，学会归纳变量关系与实验结论。' },
    { icon: 'flask', accent: C.leafDark, tint: '#E0F1EC', title: '科学探究', body: '读懂实验设计中的自变量、因变量与对照组，尝试提出可检验的假设。' },
    { icon: 'globe', accent: '#D96A45', tint: '#FDE8DF', title: '社会责任', body: '关注粮食安全与“碳达峰、碳中和”，体会光合作用与人类可持续发展的联系。' },
  ] as const;

  const cards = goals.map((g, i) => group(
    [
      shape('roundRect', { x: 0, y: 0, width: 390, height: 420, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: '#DDE7D8', width: 2 }, shadow: cardShadow }),
      icon({ x: 32, y: 36, width: 76, height: 76, icon: g.icon, color: g.accent, strokeWidth: 2, background: { type: 'solid', color: g.tint }, radius: 22 }),
      t({ x: 256, y: 42, width: 102, height: 42, text: `0${i + 1}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#B7C9BD', align: 'right' } }),
      t({ x: 32, y: 144, width: 326, height: 52, text: g.title, style: { fontSize: 34, fontWeight: 700, color: C.forest, lineHeight: 1.3 } }),
      shape('rect', { x: 32, y: 208, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: g.accent } }),
      t({ x: 32, y: 234, width: 326, height: 152, text: g.body, style: { fontSize: 22, fontWeight: 400, color: C.body, lineHeight: 1.75, wrap: true } }),
    ],
    { id: `goal-card-${i + 1}`, name: `学习目标卡片 ${i + 1}`, x: 120 + i * 430, y: i % 2 === 0 ? 352 : 388, width: 390, height: 420 },
  ));

  // 点击目标卡片：弹动一下并播放点击提示音
  cards.forEach((card) => {
    animate(card, 'pop', { trigger: 'click', duration: 420 });
    interact(card, 'click', [act.audio('photo-asset-click', false)]);
  });

  const cta = btn({
    id: 'goals-cta', name: '看反应总览按钮', x: 120, y: 900, width: 300, height: 74,
    label: '看反应总览', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-overview')]);
  const hint = t({
    id: 'goals-hint', x: 488, y: 920, width: 560, height: 36, text: '点击按钮，进入光合作用反应总览',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-goals-footer', '光合作用：把阳光变成养分 · 02 / 11 · 学习目标');

  add(p, leafDeco, kicker, num, title, lead, intro, ...cards, cta, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 220 });
  animate(intro, 'fadeIn', { startMode: 'delay', delay: 260 });
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7200 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 320 + i * 110, duration: 620 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 1,
    script: '先带学生读四条学习目标，不必逐字念，可以请四位同学各读一条。强调本课不是背方程式，而是用“场所—条件—物质变化—能量变化”的框架去理解光合作用。提醒学生重点关注第三点：后面会用曲线图练习读图，这也是随堂测验的考点。读完点击「看反应总览」，进入反应式拆解。',
    goal: '明确本课四条核心素养目标，并约定“先猜后验、动手操作、用证据说话”的课堂规则。',
    points: [
      '生命观念：理解光合作用把光能转变成化学能，是能量流动与物质循环的起点。',
      '科学思维：借助“光照强度—光合速率”曲线，学会归纳变量关系与实验结论。',
      '科学探究：分清自变量、因变量与对照组，尝试提出可检验的假设。',
      '社会责任：联系粮食安全与“碳达峰、碳中和”，体会光合作用与可持续发展的关系。',
    ],
    question: '四条目标里，你觉得哪一条最难做到？可以怎样在课堂上练习？',
    answer: '多数同学会觉得“科学思维”和“科学探究”较难；可以在后面的曲线读图和“影响因素探究室”里，用滑动变量、观察曲线的方式一步步练习。',
    operation: '点击任意一张目标卡片，卡片会弹动一下并播放点击提示音；读完四条目标后点击「看反应总览」或按右方向键进入第 3 页。',
    transition: '明确了目标，我们先回到光合作用的总反应式，把条件和产物标清楚。',
  });
  return p;
}

// ---------------------------------------------------------------- 03 反应总览
function buildOverviewPage(): Page {
  const p = page(
    'bio-overview', '反应总览',
    { type: 'gradient', color: '#F7FAF2', color2: '#EAF2E3', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'ov-kicker', x: 120, y: 98, width: 540, height: 40, text: '反应总览 · THE EQUATION',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('ov-num', '03 / 11', '#7A8C85');
  const title = t({
    id: 'ov-title', x: 120, y: 140, width: 1200, height: 90, text: '一个反应式，读懂光合作用',
    style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });

  // 反应式底板
  const band = shape('roundRect', {
    id: 'eq-band', name: '反应式底板', x: 120, y: 282, width: 1680, height: 300, radius: 36,
    fill: { type: 'linear', color: C.cream, color2: '#EAF3EC', angle: 160, opacity: 1 },
    stroke: { color: C.rule, width: 2 }, shadow: cardShadow,
  });

  // 反应式：6CO₂ + 6H₂O →(光能 · 叶绿体) C₆H₁₂O₆ + 6O₂
  const termStyle = { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 700, color: C.forest, align: 'center' as const, valign: 'middle' as const, lineHeight: 1.1 };
  const plusStyle = { ...termStyle, fontWeight: 500, color: '#7A8C85' };
  const subLabel = t({
    id: 'eq-sub', name: '反应条件', x: 746, y: 326, width: 250, height: 54, text: '光能 · 叶绿体',
    style: { fontSize: 24, fontWeight: 600, color: '#8A5A0B', align: 'center', valign: 'middle' },
    background: { type: 'solid', color: C.note }, padding: 8, radius: 24,
  });
  const co2 = t({ id: 'eq-co2', name: '反应物 6CO₂', x: 230, y: 384, width: 240, height: 84, text: '6CO₂', style: termStyle });
  const plus1 = t({ id: 'eq-plus1', x: 476, y: 384, width: 60, height: 84, text: '+', style: plusStyle });
  const water = t({ id: 'eq-h2o', name: '反应物 6H₂O', x: 540, y: 384, width: 240, height: 84, text: '6H₂O', style: termStyle });
  const arrow = shape('arrow', {
    id: 'eq-arrow', name: '反应箭头', x: 806, y: 419, width: 190, height: 22,
    stroke: { color: C.forest, width: 7, opacity: 1 },
    fill: { type: 'none', color: C.forest, color2: C.forest, angle: 0, opacity: 1 },
    arrowStart: false, arrowEnd: true,
  });
  const glucose = t({ id: 'eq-glucose', name: '产物 C₆H₁₂O₆', x: 1024, y: 384, width: 400, height: 84, text: 'C₆H₁₂O₆', style: termStyle });
  const plus2 = t({ id: 'eq-plus2', x: 1428, y: 384, width: 60, height: 84, text: '+', style: plusStyle });
  const oxygen = t({ id: 'eq-o2', name: '产物 6O₂', x: 1492, y: 384, width: 200, height: 84, text: '6O₂', style: termStyle });

  // 三个术语热点（点击弹出解释，同时触发弹性放大）
  const hsCo2 = hotspot({
    id: 'hs-co2', name: '热点 · CO₂ 来源', x: 326, y: 484, width: 48, height: 48,
    label: 'CO₂ 的来源', labelColor: C.forest, labelPosition: 'right', color: C.leaf, pulse: true, tipWidth: 320,
    tip: '空气中的 CO₂ 通过叶片气孔进入，在叶绿体基质中被固定，是暗反应的重要原料。',
  });
  const hsLight = hotspot({
    id: 'hs-light', name: '热点 · 条件与场所', x: 877, y: 484, width: 48, height: 48,
    label: '条件与场所', labelColor: C.forest, labelPosition: 'right', color: C.marigold, pulse: true, tipWidth: 320,
    tip: '光能在类囊体薄膜上被色素捕获；叶绿体是光合作用的场所，光能与叶绿体缺一不可。',
  });
  const hsO2 = hotspot({
    id: 'hs-o2', name: '热点 · O₂ 去向', x: 1568, y: 484, width: 48, height: 48,
    label: 'O₂ 的去向', labelColor: C.forest, labelPosition: 'right', color: C.coral, pulse: true, tipWidth: 320,
    tip: '光反应中水被分解产生 O₂，经气孔释放到空气中，供包括我们在内的生物进行呼吸作用。',
  });
  [hsCo2, hsLight, hsO2].forEach((h) => animate(h, 'pop'));

  // 左下记忆口诀便签
  const noteCard = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 1000, height: 196, radius: 26, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ x: 36, y: 34, width: 56, height: 56, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE6B8' }, radius: 16 }),
      t({ x: 112, y: 28, width: 360, height: 44, text: '记忆口诀', style: { fontSize: 28, fontWeight: 700, color: C.marigoldInk, lineHeight: 1.4 } }),
      t({ x: 112, y: 86, width: 852, height: 100, text: '六份二氧化碳，六份水，光能与叶绿体齐上阵；\n造出葡萄糖，放出六份氧气。', style: { fontSize: 26, fontWeight: 400, color: '#56431D', lineHeight: 1.75, wrap: true } }),
    ],
    { id: 'ov-note', name: '记忆口诀便签', x: 120, y: 648, width: 1000, height: 196 },
  );

  const hint = t({
    id: 'ov-hint', x: 1340, y: 664, width: 460, height: 32, text: '点击进入下一环节 · 按 1 可切换口诀便签',
    style: { fontSize: 20, color: C.muted },
  });
  const cta = btn({
    id: 'ov-cta', name: '继续：光反应与暗反应按钮', x: 1340, y: 706, width: 460, height: 78,
    label: '继续：光反应与暗反应', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 39, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('bio-light')]);

  // 新增：提示音按钮、说明卡与页脚
  const soundNode = soundBtn({ id: 'photo-ov-sound', name: '反应总览提示音按钮', x: 1340, y: 802, width: 240, height: 60, fontSize: 24 });
  const ovSoundPress = pressClip(soundNode, '反应总览提示音按压反馈');
  interact(soundNode, 'click', [act.audio('photo-asset-chime', false)]);
  interact(soundNode, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false), act.show('photo-ov-sound-tip', 'rise')]);
  interact(soundNode, 'hoverEnter', [act.show('photo-ov-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('photo-ov-sound-tip', 'fade')]);
  interact(soundNode, 'pressDown', [act.play('photo-ov-sound', ovSoundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('photo-ov-sound', ovSoundPress.id, true)]);

  const soundTip = group(
    [
      shape('roundRect', { id: 'photo-ov-sound-tip-bg', name: '反应总览提示音说明底板', x: 0, y: 0, width: 660, height: 68, radius: 20, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'photo-ov-sound-tip-icon', name: '反应总览提示音说明图标', x: 18, y: 16, width: 36, height: 36, icon: 'music', color: C.marigoldDeep, strokeWidth: 2.1 }),
      t({ id: 'photo-ov-sound-tip-text', name: '反应总览提示音说明文字', x: 64, y: 14, width: 580, height: 40, text: '单击播放课堂铃声，双击播放答对反馈音；边听边读记忆口诀。', style: { fontSize: 18, fontWeight: 500, color: '#56431D', valign: 'middle' } }),
    ],
    { id: 'photo-ov-sound-tip', name: '反应总览提示音说明卡（初始隐藏）', x: 1140, y: 878, width: 660, height: 68, visible: false },
  );
  const footer = pageFooter('photo-ov-footer', '光合作用：把阳光变成养分 · 03 / 11 · 反应总览 · 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂（光能 · 叶绿体）');

  add(p, kicker, num, title, band, subLabel, co2, plus1, water, arrow, glucose, plus2, oxygen, hsCo2, hsLight, hsO2, noteCard, hint, cta, soundNode, soundTip, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80 });
  animate(band, 'wipeIn', { startMode: 'delay', delay: 180, duration: 760 });
  animate(co2, 'riseIn', { startMode: 'delay', delay: 300 });
  animate(plus1, 'riseIn', { startMode: 'delay', delay: 350 });
  animate(water, 'riseIn', { startMode: 'delay', delay: 400 });
  animate(arrow, 'drawLine', { startMode: 'delay', delay: 460, duration: 760 });
  animate(subLabel, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(glucose, 'riseIn', { startMode: 'delay', delay: 980 });
  animate(plus2, 'riseIn', { startMode: 'delay', delay: 1040 });
  animate(oxygen, 'riseIn', { startMode: 'delay', delay: 1090 });
  animate(hsCo2, 'zoomIn', { startMode: 'delay', delay: 1320 });
  animate(hsLight, 'zoomIn', { startMode: 'delay', delay: 1420 });
  animate(hsO2, 'zoomIn', { startMode: 'delay', delay: 1520 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 1360, duration: 640 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 1620 });
  animate(soundNode, 'zoomIn', { startMode: 'delay', delay: 1680 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1740, duration: 420 });

  // 页面级交互：按 1 切换口诀便签，按 F 全屏，点击空白处收起说明卡
  interact(p, 'keyDown', [act.toggle('ov-note', 'rise')], { key: '1' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('photo-ov-sound-tip', 'fade')]);

  richNotes(p, {
    minutes: 3,
    script: '先不急着讲，请学生齐读反应式：6CO₂ + 6H₂O 在光能和叶绿体的作用下，生成 C₆H₁₂O₆ 和 6O₂。强调“光能 · 叶绿体”写在箭头上方，是反应条件而不是反应物。接着依次点击三个热点：CO₂ 的来源（气孔进入、基质固定）、条件与场所（光能 + 叶绿体）、O₂ 的去向（水的光解产生，供呼吸）。最后带读左下角记忆口诀，帮助学生当堂记住系数“6”；需要时可以按数字键 1 临时收起或显示口诀便签，再点开右下角「提示音」按钮听听课堂铃声（双击播放答对反馈音）。',
    goal: '从总反应式出发，读准反应物、条件、产物与系数，能用“来源—去向”说清 CO₂ 和 O₂。',
    points: [
      '反应式：6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂，箭头上方写“光能 · 叶绿体”表示条件。',
      '点击三个热点分别讲清 CO₂ 的来源、条件与场所、O₂ 的去向。',
      '带读记忆口诀，把系数“6”和产物“葡萄糖、氧气”当堂记牢。',
      '提醒易错点：箭头上方是条件，不能当作反应物写进方程式左边。',
    ],
    question: '反应式箭头上方的“光能 · 叶绿体”为什么不算反应物？',
    answer: '它们提供反应所需的条件与场所：光能提供能量，叶绿体中的色素和酶完成反应；反应前后它们的量不发生消耗，所以不写在反应物一侧。',
    operation: '点击三个圆形热点查看术语解释；按数字键 1 切换记忆口诀便签的显示与隐藏；点击右下角「提示音」播放铃声，双击播放答对反馈音；按 F 切换全屏。',
    transition: '读懂了总反应式，我们把它拆成两个阶段，看看光反应与暗反应如何分工。',
  });
  return p;
}

// ---------------------------------------------------------------- 04 光反应与暗反应
function buildLightPage(): Page {
  const p = page(
    'bio-light', '光反应与暗反应',
    { type: 'gradient', color: C.paper, color2: '#E9F1E5', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'light-kicker', x: 120, y: 98, width: 560, height: 40, text: '核心过程 · TWO STAGES',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('light-num', '04 / 11', '#7A8C85');
  const title = t({
    id: 'light-title', x: 120, y: 140, width: 1340, height: 86, text: '光反应与暗反应：分工不同，目标一致',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const guide = t({
    id: 'photo-light-guide', x: 120, y: 228, width: 1200, height: 30,
    text: '先猜后翻：想一想每个阶段发生在哪里、需要什么、生成什么，再点击卡片核对答案。',
    style: { fontSize: 21, fontWeight: 400, color: '#4E615A', valign: 'middle' },
  });

  // 两张翻转卡片：正面为概念，背面为场所 / 条件 / 物质变化 / 能量变化
  const flipLight = flip({
    id: 'flip-light', name: '翻转卡片 · 光反应', x: 120, y: 268, width: 800, height: 448,
    radius: 28, titleSize: 46, bodySize: 22, hint: '点击卡片翻面',
    front: {
      title: '光反应',
      body: '类囊体薄膜上的“光能捕手”。\n点击翻面，查看场所、条件与产物。',
      background: C.forest, color: C.onDark, accent: C.marigold,
    },
    back: {
      title: '光反应 · 要点',
      body: '场所：类囊体薄膜；\n条件：光能、色素和酶；\n物质变化：水光解，释放 O₂，生成 ATP、NADPH；\n能量变化：光能 → 化学能。',
      background: C.cream, color: C.ink, accent: C.leaf,
    },
  });
  const flipDark = flip({
    id: 'flip-dark', name: '翻转卡片 · 暗反应', x: 1000, y: 268, width: 800, height: 448,
    radius: 28, titleSize: 46, bodySize: 22, hint: '点击卡片翻面',
    front: {
      title: '暗反应',
      body: '叶绿体基质里的“碳工厂”。\n点击翻面，看 CO₂ 如何变成糖。',
      background: C.marigold, color: '#1F2A1B', accent: C.forest,
    },
    back: {
      title: '暗反应 · 要点',
      body: '场所：叶绿体基质；\n条件：多种酶、ATP 和 NADPH；\n物质变化：CO₂ 的固定与 C₃ 的还原，生成糖类；\n能量变化：ATP 中活跃化学能 → 有机物中稳定化学能。',
      background: C.forestDeep, color: C.onDark, accent: C.marigold,
    },
  });

  // 三条课堂结论胶囊
  const chipLight = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 520, height: 84, radius: 42, fill: { type: 'solid', color: C.note }, stroke: { color: '#EDD9A2', width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'zap', color: '#A8720E', strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 414, height: 48, text: '光反应：生成 ATP 与 NADPH', style: { fontSize: 24, fontWeight: 600, color: '#5B3F0A', valign: 'middle' } }),
    ],
    { id: 'chip-light', name: '要点 · 光反应产物', x: 120, y: 772, width: 520, height: 84 },
  );
  const chipDark = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 500, height: 84, radius: 42, fill: { type: 'solid', color: '#E2F2EA' }, stroke: { color: '#BFE0D0', width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'refresh', color: C.leafDark, strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 396, height: 48, text: '暗反应：卡尔文循环固定 CO₂', style: { fontSize: 24, fontWeight: 600, color: C.forest, valign: 'middle' } }),
    ],
    { id: 'chip-dark', name: '要点 · 暗反应循环', x: 680, y: 772, width: 500, height: 84 },
  );
  const chipTotal = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 580, height: 84, radius: 42, fill: { type: 'solid', color: C.forest }, stroke: { color: C.forest, width: 2 } }),
      icon({ x: 26, y: 22, width: 40, height: 40, icon: 'sun', color: C.marigold, strokeWidth: 2.2 }),
      t({ x: 82, y: 18, width: 466, height: 48, text: '整体：光能 → 有机物中的化学能', style: { fontSize: 24, fontWeight: 600, color: C.onDark, valign: 'middle' } }),
    ],
    { id: 'chip-total', name: '要点 · 能量转换', x: 1220, y: 772, width: 580, height: 84 },
  );

  const cta = btn({
    id: 'light-cta', name: '继续：过程对比按钮', x: 120, y: 902, width: 480, height: 74,
    label: '继续：过程对比', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 32 },
  });
  interact(cta, 'click', [act.goto('photo-compare')]);
  const hint = t({
    id: 'light-hint', x: 634, y: 922, width: 610, height: 36, text: '翻卡核对要点 · 按 R 重置卡片 · 按 F 全屏 · 点按钮进入对比',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const easyError = t({
    id: 'photo-light-easy-error', x: 1260, y: 888, width: 540, height: 66,
    text: '易错提醒：暗反应不直接需要光，但离不开光反应提供的 ATP 和 NADPH。',
    style: { fontSize: 20, fontWeight: 500, color: '#B0452B', lineHeight: 1.55, wrap: true },
  });
  const footer = pageFooter('photo-light-footer', '光合作用：把阳光变成养分 · 04 / 11 · 光反应与暗反应');

  add(p, kicker, num, title, guide, flipLight, flipDark, chipLight, chipDark, chipTotal, cta, hint, easyError, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(guide, 'fadeIn', { startMode: 'delay', delay: 160 });
  animate(flipLight, 'zoomIn', { startMode: 'delay', delay: 220, duration: 620 });
  animate(flipDark, 'zoomIn', { startMode: 'delay', delay: 320, duration: 620 });
  animate(chipLight, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(chipDark, 'riseIn', { startMode: 'delay', delay: 580, duration: 560 });
  animate(chipTotal, 'riseIn', { startMode: 'delay', delay: 680, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 820 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880 });
  animate(easyError, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  // 页面级交互：按 R 重置两张翻转卡片，按 F 切换全屏
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 4,
    script: '这一页用两张翻转卡片对比两个阶段。先请学生猜一猜“光反应”和“暗反应”分别发生在叶绿体的哪里，再点击卡片翻面核对答案：光反应在类囊体薄膜，需要光和色素，水光解产生 O₂、ATP 和 NADPH；暗反应在叶绿体基质，需要多种酶，完成 CO₂ 的固定和 C₃ 的还原。特别澄清一个常见误区：暗反应不是“晚上才进行”，它只是不直接需要光，但离不开光反应提供的 ATP 和 NADPH。最后齐读下方三条结论，帮助学生把“光能 → 化学能”的主线串起来。',
    goal: '通过翻转卡片记住光反应与暗反应的场所、条件、物质变化与能量变化，并纠正“暗反应只在晚上进行”的误区。',
    points: [
      '光反应在类囊体薄膜上进行，需要光能、色素和酶，水光解产生 O₂ 并生成 ATP、NADPH。',
      '暗反应在叶绿体基质中进行，需要多种酶，完成 CO₂ 的固定与 C₃ 的还原，生成糖类。',
      '暗反应不直接需要光，但离不开光反应提供的 ATP 和 NADPH，所以晚上也会随之减弱。',
      '三条结论胶囊概括了产物、循环与整体能量变化，可让学生齐读一遍。',
    ],
    question: '暗反应不直接需要光，为什么说它仍然离不开光？',
    answer: '暗反应需要消耗 ATP 和 NADPH 来还原 C₃；这些物质由光反应提供，一旦没有光，光反应停止，ATP 和 NADPH 很快耗尽，暗反应也就无法继续。',
    operation: '点击两张翻转卡片查看正反面的要点；翻完后按 R 键可把卡片重置回正面，按 F 键切换全屏；读完三条结论后点击「继续：过程对比」进入第 5 页，或按右方向键前进。',
    transition: '两个阶段各有哪些要点？下一页我们把它放进同一张表格，逐项对比。',
  });
  return p;
}

// ---------------------------------------------------------------- 05 过程对比（新增）
function buildComparePage(): Page {
  const p = page(
    'photo-compare', '过程对比',
    { type: 'gradient', color: C.paper, color2: '#E7F0E2', angle: 160 },
    { type: 'blinds', duration: 520, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('photo-compare-kicker', '过程对比 · COMPARE THE STAGES');
  const num = pageNum('photo-compare-num', '05 / 11', '#7A8C85');
  const status = t({
    id: 'photo-compare-status', x: 1060, y: 102, width: 530, height: 36,
    text: '当前步骤：{{photo_stage}} / 3 · 0 光能捕获 → 3 C₃ 还原',
    style: { fontSize: 18, fontWeight: 600, color: C.body, align: 'right', valign: 'middle' },
  });
  const title = t({
    id: 'photo-compare-title', x: 120, y: 138, width: 1400, height: 84,
    text: '光反应与暗反应：四个维度逐项对比',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'photo-compare-sub', x: 120, y: 224, width: 1560, height: 34,
    text: '把两个阶段放到同一张表里比较场所、条件、物质变化与能量变化，再点击步骤条梳理物质与能量的流转顺序。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });
  const tableLabel = t({
    id: 'photo-compare-table-label', x: 120, y: 262, width: 1000, height: 28,
    text: '表 1 · 光反应与暗反应四维对比（课堂归纳）',
    style: { fontSize: 18, fontWeight: 600, color: C.leafDark, valign: 'middle' },
  });

  const compareTable = table({
    id: 'photo-compare-table', name: '光反应与暗反应四维对比表', x: 120, y: 292, width: 1000, height: 400,
    columns: ['对比维度', '光反应', '暗反应'],
    rows: [
      ['场所', '类囊体薄膜', '叶绿体基质'],
      ['条件', '光能、色素和酶', '多种酶、ATP 和 NADPH'],
      ['物质变化', '水光解产生 O₂，合成 ATP 与 NADPH', 'CO₂ 固定为 C₃，C₃ 还原成糖类'],
      ['能量变化', '光能 → ATP、NADPH 中活跃的化学能', '活跃化学能 → 有机物中稳定的化学能'],
      ['阶段联系', '为暗反应提供 ATP 和 NADPH', '为光反应提供 ADP、Pi 和 NADP⁺'],
    ],
    columnWeights: [0.85, 1.9, 1.9],
    style: {
      headerBg: C.forest, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F3F8F1',
      borderColor: C.rule, borderWidth: 1, textColor: '#263532', fontSize: 20, headerFontSize: 20,
      paddingX: 14, rowHeight: 68, headerHeight: 54, radius: 22, align: 'left',
    },
    shadow: cardShadow,
  });

  const caption = t({
    id: 'photo-compare-caption', x: 120, y: 698, width: 1000, height: 28,
    text: '对比口诀：光反应“抓光造能”，暗反应“固碳造糖”，二者相互依存、缺一不可。',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' },
  });

  const stageStepper = stepper({
    id: 'photo-compare-stepper', name: '光合作用物质与能量流转步骤条', x: 120, y: 732, width: 1000, height: 156,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_stage',
    steps: [
      { id: 'photo-step-1', title: '光能捕获', desc: '色素吸收光能，激发电子', icon: 'sun' },
      { id: 'photo-step-2', title: '水的光解', desc: 'H₂O 分解，释放 O₂ 与 H⁺', icon: 'zap' },
      { id: 'photo-step-3', title: 'CO₂ 固定', desc: 'CO₂ 与 C₅ 结合生成 C₃', icon: 'cloud' },
      { id: 'photo-step-4', title: 'C₃ 还原', desc: 'ATP 与 NADPH 供能生成糖类', icon: 'refresh' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 20, descSize: 15, radius: 18,
    },
    shadow: cardShadow,
  });

  const image = img({
    id: 'photo-compare-img', name: '叶绿体结构与光反应示意图', x: 1140, y: 292, width: 660, height: 380,
    assetId: 'photo-asset-chloroplast', fit: 'contain', radius: 22,
    alt: '叶绿体结构与光反应示意图：类囊体薄膜堆叠成基粒，光能驱动水的光解并产生 O₂，同时生成 ATP 与 NADPH 供叶绿体基质中的暗反应把 CO₂ 还原成糖类',
    border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
  });

  const linkTip = group(
    [
      shape('roundRect', { id: 'photo-compare-link-tip-bg', name: '阶段联系提示底板', x: 0, y: 0, width: 560, height: 72, radius: 18, fill: { type: 'solid', color: C.forest }, stroke: { color: C.marigold, width: 2 } }),
      icon({ id: 'photo-compare-link-tip-icon', name: '阶段联系提示图标', x: 16, y: 18, width: 36, height: 36, icon: 'refresh', color: C.marigold, strokeWidth: 2.2 }),
      t({ id: 'photo-compare-link-tip-text', name: '阶段联系提示文字', x: 64, y: 10, width: 484, height: 56, text: '阶段联系：光反应供给 ATP、NADPH；暗反应回送 ADP、Pi 与 NADP⁺，形成循环。', style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'photo-compare-link-tip', name: '阶段联系提示卡（初始隐藏）', x: 1156, y: 584, width: 560, height: 72, visible: false },
  );

  const flipA = flip({
    id: 'photo-compare-flip-a', name: '翻转卡 · 光反应送什么', x: 1140, y: 686, width: 320, height: 202,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '光反应给暗反应送什么？', body: '提示：从“能量”和“还原剂”两个角度想一想。', background: C.forest, color: C.onDark, accent: C.marigold },
    back: { title: '送来 ATP 与 NADPH', body: 'ATP 提供能量，NADPH 提供还原剂，共同推动 C₃ 的还原。', background: C.cream, color: C.ink, accent: C.leaf },
  });
  const flipB = flip({
    id: 'photo-compare-flip-b', name: '翻转卡 · 暗反应回什么', x: 1480, y: 686, width: 320, height: 202,
    radius: 22, titleSize: 20, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '暗反应给光反应回什么？', body: '提示：光反应要持续进行，需要哪些“回料”？', background: C.marigold, color: '#1F2A1B', accent: C.forest },
    back: { title: '回送 ADP、Pi 和 NADP⁺', body: 'ATP 与 NADPH 被消耗后，ADP、Pi 和 NADP⁺ 回到光反应。', background: C.forestDeep, color: C.onDark, accent: C.marigold },
  });

  const cta = primaryBtn({ id: 'photo-compare-cta', name: '继续：影响因素按钮', label: '继续：影响因素', x: 120, y: 904, width: 320, height: 62, icon: 'arrowRight', iconPosition: 'right' });
  interact(cta, 'click', [act.goto('bio-factor')]);
  const prev = ghostBtn({ id: 'photo-compare-prev', name: '上一页按钮', label: '上一页', x: 456, y: 904, width: 170, height: 62, icon: 'arrowLeft', iconPosition: 'left', fontSize: 22 });
  interact(prev, 'click', [act.prev()]);
  const soundNode = soundBtn({ id: 'photo-compare-sound', name: '过程对比提示音按钮', x: 642, y: 904, width: 180, height: 62, fontSize: 21 });
  const compareSoundPress = pressClip(soundNode, '过程对比提示音按压反馈');
  interact(soundNode, 'click', [act.audio('photo-asset-chime', false)]);
  interact(soundNode, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false)]);
  interact(soundNode, 'pressDown', [act.play('photo-compare-sound', compareSoundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('photo-compare-sound', compareSoundPress.id, true)]);
  const hint = t({
    id: 'photo-compare-hint', x: 842, y: 916, width: 640, height: 38,
    text: '点击步骤条切换环节；鼠标移到插图可查看阶段联系提示。',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-compare-footer', '光合作用：把阳光变成养分 · 05 / 11 · 光反应与暗反应对比');

  add(p, kicker, num, status, title, sub, tableLabel, compareTable, caption, stageStepper, image, linkTip, flipA, flipB, cta, prev, soundNode, hint, footer);

  // 悬停示意图显示阶段联系提示
  interact(image, 'hoverEnter', [act.show('photo-compare-link-tip', 'rise')]);
  interact(image, 'hoverLeave', [act.hide('photo-compare-link-tip', 'fade')]);
  // 页面交互：按 F 全屏；点击空白处收起联系提示
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('photo-compare-link-tip', 'fade')]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(status, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(tableLabel, 'fadeIn');
  animate(compareTable, 'slideInLeft', { duration: 560 });
  animate(caption, 'fadeIn');
  animate(stageStepper, 'riseIn', { duration: 600 });
  animate(image, 'zoomIn', { duration: 640 });
  animate(flipA, 'card-flip', { duration: 720 });
  animate(flipB, 'card-flip', { duration: 720 });
  animate(cta, 'zoomIn');
  animate(prev, 'riseIn');
  animate(soundNode, 'riseIn');
  animate(hint, 'fadeIn');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1300, duration: 420 });
  animate(flipA, 'hoverLift');
  animate(flipB, 'hoverLift');

  richNotes(p, {
    minutes: 4,
    script: '先请学生横着读表格的四个维度：场所、条件、物质变化和能量变化，再逐列对比光反应与暗反应。特别关注最后一行“阶段联系”：光反应为暗反应提供 ATP 和 NADPH，暗反应把 ADP、Pi 和 NADP⁺ 送回光反应，两个阶段像两条咬合的齿轮。接着点击步骤条，按“光能捕获 → 水的光解 → CO₂ 固定 → C₃ 还原”的顺序梳理物质和能量的流转，右上角会动态显示当前步骤索引。再把鼠标移到右侧“叶绿体结构与光反应示意图”上，查看阶段联系提示；最后翻看两张卡片，核对“送什么、回什么”。可以追问：如果光反应突然停止，暗反应还能继续吗？请学生用今天学到的联系来解释。',
    goal: '用“四维对比表 + 流转步骤条 + 联系翻转卡”把光反应与暗反应结构化地联系起来，能说清两种物质和能量的循环关系。',
    points: [
      '四维对比：场所（类囊体薄膜 / 叶绿体基质）、条件、物质变化、能量变化逐项对照。',
      '阶段联系：光反应提供 ATP 与 NADPH；暗反应回送 ADP、Pi 与 NADP⁺，二者相互依存。',
      '物质流转顺序：光能捕获 → 水的光解 → CO₂ 固定 → C₃ 还原，点击步骤条可以逐步聚焦。',
      '能量主线：光能先变成 ATP、NADPH 中活跃的化学能，再变成有机物中稳定的化学能。',
    ],
    question: '如果光反应突然停止，暗反应还能继续吗？为什么？',
    answer: '不能继续。暗反应需要光反应提供的 ATP 和 NADPH；光反应停止后这两种物质很快耗尽，CO₂ 的固定和 C₃ 的还原都会受阻，暗反应也会停止。',
    operation: '点击步骤条四步切换高亮，右上角动态显示当前步骤索引；把鼠标移到右侧示意图上查看阶段联系提示，移出后自动收起；点击两张翻转卡片翻面；点击「提示音」播放铃声，双击播放答对反馈音；按 F 切换全屏。',
    transition: '两个阶段的分工和联系都理清了，接下来到影响因素页，看看哪些条件在限制光合速率。',
  });
  return p;
}

// ---------------------------------------------------------------- 06 影响因素
function buildFactorPage(): Page {
  const p = page(
    'bio-factor', '影响因素',
    { type: 'gradient', color: '#F5F8F0', color2: '#E8F1E1', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'factor-kicker', x: 120, y: 96, width: 540, height: 40, text: '科学探究 · FACTORS',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('factor-num', '06 / 11', '#7A8C85');
  const title = t({
    id: 'factor-title', x: 120, y: 136, width: 1200, height: 86, text: '哪些因素在影响光合速率？',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'factor-sub', x: 120, y: 224, width: 1060, height: 40,
    text: '横轴为光照强度（lx），纵轴为相对速率；再点击右侧按钮或按数字键 1 / 2 / 3 切换其他因素。',
    style: { fontSize: 24, color: '#4E615A' },
  });

  // 左侧折线图：光合速率先升后稳，呼吸速率恒定，交点即光补偿点
  const chartNode = chart({
    id: 'factor-chart', name: '光照强度与光合速率折线图', x: 120, y: 290, width: 980, height: 592,
    chartType: 'line', title: '光照强度与光合速率（示意）',
    categories: ['0', '200', '400', '600', '800', '1000', '1200'],
    series: [
      { name: '光合速率', values: [0, 3.0, 5.4, 6.9, 7.6, 7.8, 7.8], color: CHART_PALETTE[0] },
      { name: '呼吸速率', values: [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6], color: CHART_PALETTE[1] },
    ],
    options: {
      showLegend: true, showValues: false, showGrid: true, showAxis: true,
      yMin: 0, yMax: 9, smooth: true, titleSize: 26, fontSize: 17,
      titleColor: C.forest, textColor: '#4E615A', axisColor: '#A9BFB4', gridColor: '#DDE8DA',
      background: C.cream, radius: 28, padding: 30, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右侧三个因素切换按钮
  const btnStyle = (active: boolean) => ({
    background: active ? C.forest : C.cream,
    hoverBackground: active ? '#1E6A46' : '#E8F2EA',
    textColor: active ? C.cream : C.forest,
    fontSize: 22, fontWeight: 600, radius: 30,
    borderColor: active ? C.forest : '#B9D0C4',
    borderWidth: active ? 0 : 2,
  });
  const btnLight = btn({
    id: 'btn-factor-light', name: '切换 · 光照强度', x: 1140, y: 296, width: 200, height: 60,
    label: '光照强度', icon: 'sun', hoverEffect: 'lift', style: btnStyle(true),
  });
  const btnCo2 = btn({
    id: 'btn-factor-co2', name: '切换 · CO₂ 浓度', x: 1370, y: 296, width: 200, height: 60,
    label: 'CO₂ 浓度', icon: 'cloud', hoverEffect: 'lift', style: btnStyle(false),
  });
  const btnTemp = btn({
    id: 'btn-factor-temp', name: '切换 · 温度', x: 1600, y: 296, width: 200, height: 60,
    label: '温度', icon: 'fire', hoverEffect: 'lift', style: btnStyle(false),
  });

  interact(btnLight, 'click', [act.show('factor-light', 'fade'), act.hide('factor-co2', 'fade'), act.hide('factor-temp', 'fade')]);
  interact(btnCo2, 'click', [act.show('factor-co2', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-temp', 'fade')]);
  interact(btnTemp, 'click', [act.show('factor-temp', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-co2', 'fade')]);
  [btnLight, btnCo2, btnTemp].forEach((b) => animate(b, 'pop'));

  // 三个说明面板叠放于同一位置，初始只显示光照强度
  const panelSpecs = [
    { id: 'factor-light', acc: '#C98A12', tint: '#FBF0D3', ico: 'sun', title: '光照强度', visible: true,
      body: '在一定范围内，光照越强，光反应越旺盛，光合速率越快；超过光饱和点后，受色素和酶的数量限制，速率不再上升。' },
    { id: 'factor-co2', acc: C.leaf, tint: '#E2F2EA', ico: 'cloud', title: 'CO₂ 浓度', visible: false,
      body: 'CO₂ 是暗反应的原料。浓度适当升高，CO₂ 的固定加快，光合速率提高；但浓度过高会抑制细胞呼吸，反而不利于植物生长。' },
    { id: 'factor-temp', acc: '#D96A45', tint: '#FDE8DF', ico: 'fire', title: '温度', visible: false,
      body: '温度通过影响酶的活性来影响光合作用。在最适温度附近速率最高，过低或过高都会使酶活性下降，甚至破坏叶绿体结构。' },
  ];
  const panels = panelSpecs.map((spec) => {
    const panel = group(
      [
        shape('roundRect', { x: 0, y: 0, width: 660, height: 244, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
        shape('rect', { x: 24, y: 36, width: 8, height: 172, radius: 4, fill: { type: 'solid', color: spec.acc } }),
        icon({ x: 52, y: 32, width: 54, height: 54, icon: spec.ico, color: spec.acc, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 16 }),
        t({ x: 124, y: 34, width: 480, height: 48, text: spec.title, style: { fontSize: 30, fontWeight: 700, color: C.forest, lineHeight: 1.35 } }),
        t({ x: 52, y: 100, width: 560, height: 128, text: spec.body, style: { fontSize: 22, fontWeight: 400, color: C.body, lineHeight: 1.75, wrap: true } }),
      ],
      { id: spec.id, name: `影响因素 · ${spec.title}`, x: 1140, y: 382, width: 660, height: 244, visible: spec.visible },
    );
    if (spec.visible) animate(panel, 'riseIn', { startMode: 'delay', delay: 580, duration: 600 });
    return panel;
  });

  // 最适温度数字滚动与两条示意进度条
  const counterLabel = t({
    id: 'factor-counter-label', x: 1140, y: 650, width: 420, height: 34, text: '最适温度：酶活性最高时的温度',
    style: { fontSize: 22, fontWeight: 600, color: '#4E615A' },
  });
  const counter = t({
    id: 'factor-counter', name: '最适温度数字', x: 1140, y: 684, width: 330, height: 98, text: '25 ℃',
    counter: { from: 0, to: 25, decimals: 0, separator: false, prefix: '', suffix: ' ℃' },
    style: { fontFamily: SERIF_FONT, fontSize: 72, fontWeight: 800, color: C.forest, valign: 'middle', lineHeight: 1.2 },
  });
  const counterDesc = t({
    id: 'factor-counter-desc', x: 1490, y: 714, width: 310, height: 74,
    text: '温度过高或过低，都会使酶活性下降，光合速率随之降低。',
    style: { fontSize: 21, fontWeight: 400, color: '#5E7169', lineHeight: 1.6, wrap: true },
  });

  const bar1Label = t({
    id: 'factor-bar1-label', x: 1140, y: 800, width: 300, height: 30, text: '光补偿点（约 100 lx）',
    style: { fontSize: 20, fontWeight: 600, color: C.ink },
  });
  const bar1 = progress({
    id: 'factor-bar1', name: '光补偿点进度', x: 1140, y: 840, width: 250, height: 24,
    value: 15, orientation: 'horizontal', trackColor: C.track, fillColor: C.leaf, fillColor2: C.leafLight,
    radius: 12, showLabel: true, labelColor: C.forest, fontSize: 18, labelPosition: 'right',
  });
  const bar2Label = t({
    id: 'factor-bar2-label', x: 1480, y: 800, width: 320, height: 30, text: '最适温度下的酶活性（25 ℃）',
    style: { fontSize: 20, fontWeight: 600, color: C.ink },
  });
  const bar2 = progress({
    id: 'factor-bar2', name: '最适温度酶活性进度', x: 1480, y: 840, width: 250, height: 24,
    value: 92, orientation: 'horizontal', trackColor: C.track, fillColor: '#E0A22B', fillColor2: C.marigold,
    radius: 12, showLabel: true, labelColor: C.forest, fontSize: 18, labelPosition: 'right',
  });

  const cta = btn({
    id: 'factor-cta', name: '继续：探究影响因素按钮', x: 120, y: 904, width: 340, height: 74,
    label: '继续：探究影响因素', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 26, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 28 },
  });
  interact(cta, 'click', [act.goto('photo-lab')]);
  const hint = t({
    id: 'factor-hint', x: 500, y: 924, width: 660, height: 36, text: '先用按钮或键盘 1 / 2 / 3 切换三种因素，再进入探究室亲手调一调',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const summary = t({
    id: 'photo-factor-summary', x: 1180, y: 906, width: 620, height: 60,
    text: '小结：光照、CO₂ 浓度与温度都会影响光合速率，生产中要综合调控、寻找最适条件。',
    style: { fontSize: 19, fontWeight: 500, color: C.body, lineHeight: 1.55, wrap: true },
  });
  const footer = pageFooter('photo-factor-footer', '光合作用：把阳光变成养分 · 06 / 11 · 影响光合作用的因素');

  add(p, kicker, num, title, sub, chartNode, btnLight, btnCo2, btnTemp, ...panels, counterLabel, counter, counterDesc, bar1Label, bar1, bar2Label, bar2, cta, hint, summary, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(sub, 'fadeIn', { startMode: 'delay', delay: 180 });
  animate(chartNode, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1300 });
  animate(btnLight, 'riseIn', { startMode: 'delay', delay: 380, duration: 540 });
  animate(btnCo2, 'riseIn', { startMode: 'delay', delay: 450, duration: 540 });
  animate(btnTemp, 'riseIn', { startMode: 'delay', delay: 520, duration: 540 });
  animate(counterLabel, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(counter, 'counterUp', { startMode: 'delay', delay: 820, duration: 1400 });
  animate(counterDesc, 'fadeIn', { startMode: 'delay', delay: 960 });
  animate(bar1Label, 'fadeIn', { startMode: 'delay', delay: 1000 });
  animate(bar1, 'barFill', { startMode: 'delay', delay: 1040, duration: 1100 });
  animate(bar2Label, 'fadeIn', { startMode: 'delay', delay: 1080 });
  animate(bar2, 'barFill', { startMode: 'delay', delay: 1120, duration: 1100 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 1280 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1340 });
  animate(summary, 'fadeIn', { startMode: 'delay', delay: 1380 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1420, duration: 420 });

  // 页面级交互：数字键 1 / 2 / 3 切换因素面板，F 切换全屏
  interact(p, 'keyDown', [act.show('factor-light', 'fade'), act.hide('factor-co2', 'fade'), act.hide('factor-temp', 'fade')], { key: '1' });
  interact(p, 'keyDown', [act.show('factor-co2', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-temp', 'fade')], { key: '2' });
  interact(p, 'keyDown', [act.show('factor-temp', 'fade'), act.hide('factor-light', 'fade'), act.hide('factor-co2', 'fade')], { key: '3' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 5,
    script: '先带学生读图：横轴是光照强度，纵轴是光合速率；蓝色曲线上升到 800 lx 左右后趋于平缓，说明存在光饱和点；橙色横线是呼吸速率，两线交点就是光补偿点（光合速率 = 呼吸速率）。然后依次点击右上角三个按钮或按数字键 1 / 2 / 3 切换说明：光照强度、CO₂ 浓度、温度。每切换一个因素，就请学生用“限制因素”的思路解释曲线为什么先升后稳。最后看数字滚动出的最适温度 25 ℃ 与两条示意进度条，强调“最适”而不是“越强越好”。接下来请学生带着这三个因素，进入下一页的探究室亲自动手调一调。',
    goal: '读懂光照强度—光合速率曲线，理解光补偿点、光饱和点与限制因素，并知道温度通过酶活性影响光合作用。',
    points: [
      '光补偿点：光合速率与呼吸速率相等时的光照强度，位于两条曲线交点处。',
      '光饱和点：光照超过一定强度后，受色素和酶的数量限制，光合速率不再上升。',
      'CO₂ 浓度与温度分别影响暗反应原料和酶活性，都存在“最适”范围。',
      '读曲线的方法：先看坐标轴，再看趋势与拐点，最后用限制因素解释平台。',
    ],
    question: '为什么光照增强到一定程度后，光合速率不再继续上升？',
    answer: '此时光反应已经达到饱和，叶绿体中色素和酶的数量有限，暗反应的速率也跟不上，因此继续增强光照并不能提高光合速率，光饱和点后曲线趋于平缓。',
    operation: '点击右上角三个按钮或按键盘 1 / 2 / 3 切换光照强度、CO₂ 浓度、温度说明面板；按 F 切换全屏；点击「继续：探究影响因素」进入第 7 页探究室。',
    transition: '知道了三个因素的影响规律，下一页我们亲手拖动滑块，判断到底是谁在“拖后腿”。',
  });
  return p;
}

// ---------------------------------------------------------------- 07 影响因素探究室（新增）

/** 探究室结论卡：icon + 标题 + 说明，初始隐藏，由条件分支控制显示 */
function labOutcomeCard(id: string, name: string, iconName: string, accent: string, title: string, body: string, visible: boolean): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${id}-bg`, name: `${name}底板`, x: 0, y: 0, width: 580, height: 156, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: accent, width: 2 }, shadow: cardShadow }),
      shape('rect', { id: `${id}-bar`, name: `${name}强调条`, x: 0, y: 24, width: 8, height: 108, radius: 4, fill: { type: 'solid', color: accent } }),
      icon({ id: `${id}-icon`, name: `${name}图标`, x: 26, y: 22, width: 44, height: 44, icon: iconName, color: accent, strokeWidth: 2.1, background: { type: 'solid', color: '#F3F7EE' }, radius: 14 }),
      t({ id: `${id}-title`, name: `${name}标题`, x: 84, y: 14, width: 480, height: 36, text: title, style: { fontSize: 23, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${id}-body`, name: `${name}正文`, x: 84, y: 52, width: 476, height: 94, text: body, style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
    ],
    { id, name, x: 120, y: 716, width: 580, height: 156, visible },
  );
}

function buildLabPage(): Page {
  const p = page(
    'photo-lab', '影响因素探究室',
    { type: 'gradient', color: '#F1F8F3', color2: '#E3F0E6', angle: 160 },
    { type: 'circle', duration: 560, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('photo-lab-kicker', '探究实验室 · FACTOR LAB');
  const num = pageNum('photo-lab-num', '07 / 11', '#7A8C85');
  const title = t({
    id: 'photo-lab-title', x: 120, y: 136, width: 1400, height: 86, text: '影响因素探究室：动手调一调，谁在限制光合速率？',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'photo-lab-sub', x: 120, y: 222, width: 1580, height: 38,
    text: '拖动左侧两个滑块改变光照强度与 CO₂ 浓度，观察右侧曲线，再点击「判断限制因素」让课件按规则给出结论。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：调节面板
  const lightSlider = slider({
    id: 'photo-lab-slider-light', name: '光照强度滑块', x: 32, y: 68, width: 516, height: 108,
    label: '光照强度', min: 0, max: 100, step: 5, value: 50, unit: '%', decimals: 0,
    showValue: true, variableName: 'photo_light', syncFromVariable: true,
    trackColor: C.track, fillColor: C.marigold, thumbColor: C.coral, textColor: C.forest, fontSize: 20,
  });
  const co2Slider = slider({
    id: 'photo-lab-slider-co2', name: 'CO₂ 浓度滑块', x: 32, y: 184, width: 516, height: 108,
    label: 'CO₂ 浓度', min: 0, max: 100, step: 5, value: 50, unit: '%', decimals: 0,
    showValue: true, variableName: 'photo_co2', syncFromVariable: true,
    trackColor: C.track, fillColor: C.leaf, thumbColor: C.marigold, textColor: C.forest, fontSize: 20,
  });
  const panel = group(
    [
      shape('roundRect', { id: 'photo-lab-panel-bg', name: '调节面板底板', x: 0, y: 0, width: 580, height: 428, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'photo-lab-panel-icon', name: '调节面板图标', x: 32, y: 18, width: 44, height: 44, icon: 'settings', color: C.forest, strokeWidth: 2.1, background: { type: 'solid', color: '#E2F2EA' }, radius: 14 }),
      t({ id: 'photo-lab-panel-title', name: '调节面板标题', x: 88, y: 18, width: 320, height: 44, text: '① 调节两个变量', style: { fontSize: 28, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'photo-lab-panel-note', name: '调节面板提示', x: 400, y: 24, width: 148, height: 32, text: '拖动即更新', style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      lightSlider,
      co2Slider,
      t({ id: 'photo-lab-readout', name: '当前设定动态读数', x: 32, y: 300, width: 516, height: 44, text: '当前设定：光照 {{photo_light}}% · CO₂ {{photo_co2}}%', background: { type: 'solid', color: C.note }, radius: 14, padding: 4, style: { fontSize: 22, fontWeight: 700, color: C.forest, align: 'center', valign: 'middle' } }),
    ],
    { id: 'photo-lab-panel', name: '光照与 CO₂ 调节面板', x: 120, y: 272, width: 580, height: 428 },
  );

  const analyzeBtn = btn({
    id: 'photo-lab-analyze', name: '判断限制因素按钮', x: 152, y: 630, width: 300, height: 50,
    label: '判断限制因素', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 22, fontWeight: 700, radius: 25, borderColor: C.forest, paddingX: 20 },
  });
  const resetBtn = ghostBtn({ id: 'photo-lab-reset', name: '重置参数按钮', label: '重置参数', x: 464, y: 630, width: 204, height: 50, icon: 'refresh', iconPosition: 'left', fontSize: 20 });

  // 初始显示的操作提示卡 + 三张隐藏的结论卡（同一位置叠放）
  const hintCard = labOutcomeCard(
    'photo-lab-hint', '操作提示卡', 'lightbulb', C.marigoldDeep,
    '操作提示 · 先调变量再判断',
    '拖动两个滑块后点击「判断限制因素」。规则：光照 < 60% 判为光照限制；光照 ≥ 60% 且 CO₂ < 60% 判为 CO₂ 限制；两者都 ≥ 60% 判为接近饱和。',
    true,
  );
  const outLight = labOutcomeCard(
    'photo-lab-out-light', '光照限制结论卡', 'sun', '#C98A12',
    '判断结果：光照强度是主要限制因素',
    '光照不足时，光反应生成的 ATP 与 NADPH 减少，暗反应随之受限；适当补光或延长光照时间能明显提高光合速率。',
    false,
  );
  const outCo2 = labOutcomeCard(
    'photo-lab-out-co2', 'CO₂ 限制结论卡', 'cloud', C.leaf,
    '判断结果：CO₂ 浓度是主要限制因素',
    '光照充足但 CO₂ 偏低时，CO₂ 的固定不足，C₃ 生成减少；农业生产中可通过增施 CO₂ 气肥提高产量。',
    false,
  );
  const outSat = labOutcomeCard(
    'photo-lab-out-sat', '接近饱和结论卡', 'shield', C.coral,
    '判断结果：接近饱和，留意其他因素',
    '光照与 CO₂ 都较充足，曲线趋于平缓；此时温度、酶活性和色素含量成为主要限制因素，应避免高温灼伤叶片。',
    false,
  );

  // 右上：不同 CO₂ 浓度下的光照强度—光合速率对照曲线
  const chartNode = chart({
    id: 'photo-lab-chart', name: '不同 CO₂ 浓度下光合速率对照曲线', x: 720, y: 272, width: 1080, height: 272,
    chartType: 'line', title: '光照强度与光合速率曲线（横轴：光照 %，纵轴：相对速率 · 示意）',
    categories: ['0', '20', '40', '60', '80', '100'],
    series: [
      { name: '低 CO₂ 0.03%', values: [0, 2.2, 4.0, 5.1, 5.5, 5.7], color: '#C98A12' },
      { name: '高 CO₂ 0.10%', values: [0, 3.4, 6.2, 8.0, 8.9, 9.1], color: C.leaf },
    ],
    options: {
      showLegend: true, showValues: false, showGrid: true, showAxis: true, yMin: 0, yMax: 10, smooth: true,
      pointRadius: 4, fontSize: 15, titleSize: 21, titleColor: C.forest, textColor: '#4E615A',
      axisColor: '#A9BFB4', gridColor: '#DDE8DA', valuePrefix: '', valueSuffix: '',
      background: C.cream, radius: 24, padding: 20, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右下：追问小测 + 倒计时 + 读图提示卡与提示音按钮
  const labQuiz = quiz({
    id: 'photo-lab-quiz', name: '限制因素追问小测', x: 720, y: 558, width: 740, height: 400,
    prefix: '追问 · 限制因素',
    question: '光照充足、CO₂ 偏低时，限制光合速率的主要因素是？',
    options: [
      { id: 'photo-lab-opt-a', text: '光照强度', correct: false },
      { id: 'photo-lab-opt-b', text: 'CO₂ 浓度', correct: true },
      { id: 'photo-lab-opt-c', text: '温度', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'photo_lab_quiz',
    explanation: '',
    correctText: '答对了！光照充足时，CO₂ 浓度成为主要限制因素。',
    wrongText: '再想想：光照已经充足，曲线平台偏低与哪种原料有关？',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      fontSize: 20, questionSize: 22, radius: 20,
    },
    shadow: cardShadow,
  });

  const labTimer = timer({
    id: 'photo-lab-timer', name: '读图思考 30 秒倒计时', x: 1480, y: 558, width: 320, height: 150,
    mode: 'countdown', duration: 30, autoStart: false, showControls: true, finishedText: '时间到！请先独立作答',
    style: { color: C.forest, bg: C.cream, borderColor: C.rule, accent: C.leaf, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });

  const labSoundBtn = btn({
    id: 'photo-lab-sound', name: '读图提示音按钮', x: 20, y: 174, width: 280, height: 46,
    label: '试听提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 20, fontWeight: 700, radius: 23, borderColor: C.forest, paddingX: 18 },
  });
  interact(labSoundBtn, 'click', [act.audio('photo-asset-chime', false)]);
  interact(labSoundBtn, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false)]);

  const tipsCard = group(
    [
      shape('roundRect', { id: 'photo-lab-tips-bg', name: '读图提示卡底板', x: 0, y: 0, width: 320, height: 234, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'photo-lab-tips-icon', name: '读图提示图标', x: 20, y: 16, width: 38, height: 38, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'photo-lab-tips-title', name: '读图提示标题', x: 70, y: 14, width: 230, height: 40, text: '读图三步', style: { fontSize: 24, fontWeight: 700, color: C.marigoldInk, valign: 'middle' } }),
      t({ id: 'photo-lab-tips-body', name: '读图提示正文', x: 20, y: 58, width: 280, height: 108, text: '① 横轴为光照强度；\n② 曲线先升后稳，平台即光饱和；\n③ 高 CO₂ 曲线平台更高。', style: { fontSize: 17, fontWeight: 400, color: '#56431D', lineHeight: 1.55, wrap: true } }),
      labSoundBtn,
    ],
    { id: 'photo-lab-tips', name: '读图提示与提示音卡片', x: 1480, y: 724, width: 320, height: 234 },
  );

  const prev = ghostBtn({ id: 'photo-lab-prev', name: '上一页按钮', label: '上一页', x: 120, y: 900, width: 170, height: 62, icon: 'arrowLeft', iconPosition: 'left', fontSize: 22 });
  interact(prev, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'photo-lab-cta', name: '继续：走进农业生产按钮', label: '继续：走进农业生产', x: 306, y: 900, width: 394, height: 62 });
  interact(cta, 'click', [act.goto('photo-agri')]);
  const footer = pageFooter('photo-lab-footer', '光合作用：把阳光变成养分 · 07 / 11 · 影响因素探究室');

  // 点击「判断限制因素」：按 photo_light / photo_co2 的范围执行条件分支，给出对应结论卡（先收起其余卡，再展示当前结论）
  const hideOutcome = (nodeId: string): Action => act.hide(nodeId, 'fade');
  const hideHint = (): Action => act.hide('photo-lab-hint', 'fade');
  interact(analyzeBtn, 'click', [
    act.audio('photo-asset-click', false),
    act.branch(
      when('photo_light', 'lt', '60'),
      [hideOutcome('photo-lab-out-co2'), hideOutcome('photo-lab-out-sat'), act.show('photo-lab-out-light', 'rise'), hideHint()],
      [
        act.branch(
          when('photo_co2', 'lt', '60'),
          [hideOutcome('photo-lab-out-light'), hideOutcome('photo-lab-out-sat'), act.show('photo-lab-out-co2', 'rise'), hideHint()],
          [hideOutcome('photo-lab-out-light'), hideOutcome('photo-lab-out-co2'), act.show('photo-lab-out-sat', 'rise'), hideHint()],
        ),
      ],
    ),
  ]);
  animate(analyzeBtn, 'pulse', { trigger: 'click', duration: 320 });
  interact(resetBtn, 'click', [act.setVar('photo_light', '50'), act.setVar('photo_co2', '50'), act.resetPage()]);

  add(p, kicker, num, title, sub, panel, analyzeBtn, resetBtn, hintCard, outLight, outCo2, outSat, chartNode, labQuiz, labTimer, tipsCard, prev, cta, footer);

  // 页面级交互：进入时重置参数与结论卡；点击空白处恢复提示卡；R 重置、F 全屏
  interact(p, 'pageEnter', [
    act.setVar('photo_light', '50'),
    act.setVar('photo_co2', '50'),
    act.show('photo-lab-hint', 'none'),
    act.hide('photo-lab-out-light', 'none'),
    act.hide('photo-lab-out-co2', 'none'),
    act.hide('photo-lab-out-sat', 'none'),
  ]);
  interact(p, 'backgroundClick', [
    act.show('photo-lab-hint', 'fade'),
    act.hide('photo-lab-out-light', 'fade'),
    act.hide('photo-lab-out-co2', 'fade'),
    act.hide('photo-lab-out-sat', 'fade'),
  ]);
  interact(p, 'keyDown', [act.setVar('photo_light', '50'), act.setVar('photo_co2', '50'), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(panel, 'slideInLeft', { duration: 600 });
  animate(analyzeBtn, 'riseIn');
  animate(resetBtn, 'riseIn');
  animate(hintCard, 'riseIn', { duration: 560 });
  animate(chartNode, 'chartReveal', { duration: 1200 });
  animate(labQuiz, 'slideInRight', { duration: 600 });
  animate(labTimer, 'riseIn', { duration: 520 });
  animate(tipsCard, 'riseIn', { duration: 560 });
  animate(prev, 'riseIn');
  animate(cta, 'zoomIn');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1350, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script: '先请学生读图：横轴是光照强度，纵轴是相对速率，两条曲线分别对应低 CO₂ 与高 CO₂。两条曲线都先升后稳，高 CO₂ 曲线平台更高，说明光照和 CO₂ 都可能限制光合速率。再请一位同学拖动左侧两个滑块，动态读数会实时显示光照与 CO₂ 浓度；点击「判断限制因素」，课件按规则给出结论：光照小于 60% 判为光照限制；光照大于等于 60% 且 CO₂ 小于 60% 判为 CO₂ 限制；两者都大于等于 60% 判为接近饱和。接着追问：为什么曲线会“先升后稳”？因为色素和酶的数量有限。最后完成右侧小测：光照充足、CO₂ 偏低时，限制因素是 CO₂ 浓度；可以点计时器做 30 秒思考。',
    goal: '通过滑块与曲线体会“限制因素”的含义，能根据光照和 CO₂ 的相对高低判断主要限制因素，并完成一道追问小测。',
    points: [
      '两条曲线的平台高度不同：高 CO₂ 下平台更高，说明 CO₂ 浓度也会限制光合速率。',
      '滑块实时写入变量，动态读数同步显示光照与 CO₂ 浓度，判断按钮依据两个变量的范围分支。',
      '判断规则：光照 < 60% → 光照限制；光照 ≥ 60% 且 CO₂ < 60% → CO₂ 限制；两者都 ≥ 60% → 接近饱和。',
      '追问小测：光照充足、CO₂ 偏低时，主要限制因素是 CO₂ 浓度。',
    ],
    question: '把光照调到 80%、CO₂ 调到 30%，此时主要限制因素是什么？如果两者都调到 80% 呢？',
    answer: '光照 80%、CO₂ 30% 时，CO₂ 浓度是主要限制因素；两者都调到 80% 时接近饱和，曲线趋于平缓，此时温度、酶活性和色素含量成为主要限制因素。',
    operation: '拖动左侧两个滑块，动态读数实时变化；点击「判断限制因素」查看对应结论卡；点击空白处或「重置参数」可恢复提示卡；按 R 键重置参数，按 F 键切换全屏；右下角「试听提示音」单击铃声、双击答对反馈音。',
    transition: '摸清了限制因素，我们走进农业大棚，看看这些规律怎样变成增产办法。',
  });
  return p;
}

// ---------------------------------------------------------------- 08 光合作用与农业生产（新增）
function buildAgriPage(): Page {
  const p = page(
    'photo-agri', '光合作用与农业生产',
    { type: 'gradient', color: '#F7F9F1', color2: '#EAF3E2', angle: 160 },
    { type: 'wipe', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('photo-agri-kicker', '农业应用 · PHOTOSYNTHESIS IN FARMING');
  const num = pageNum('photo-agri-num', '08 / 11', '#7A8C85');
  const title = t({
    id: 'photo-agri-title', x: 120, y: 134, width: 1400, height: 80, text: '光合作用与农业生产：把原理用到田间',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'photo-agri-sub', x: 120, y: 216, width: 1580, height: 34,
    text: '观察温室示意图，完成「措施与原理」配对、物质转化排序和反应式填空，把课堂知识变成田间办法。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左上：温室大棚情境示意图 + 三个措施热点
  const image = img({
    id: 'photo-agri-img', name: '光合速率与农业大棚情境图', x: 120, y: 258, width: 690, height: 296,
    assetId: 'photo-asset-greenhouse', fit: 'contain', radius: 20,
    alt: '光合速率与农业大棚情境图：温室大棚内合理密植的作物、CO₂ 气肥罐与管道、补光灯和温度计，下方标注增施 CO₂、合理密植与补光控温三项增产措施',
    border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
  });
  const hsCo2 = hotspot({
    id: 'photo-agri-hs-co2', name: '热点 · 增施 CO₂', x: 319, y: 425, width: 48, height: 48,
    label: '增施 CO₂', labelColor: C.forest, labelPosition: 'right', color: C.marigoldDeep, pulse: true, tipWidth: 330,
    tip: '大棚里用 CO₂ 气肥把浓度提高到约 0.1%，CO₂ 的固定加快，C₃ 生成增多，光合速率提高、产量增加。',
  });
  const hsPlant = hotspot({
    id: 'photo-agri-hs-plant', name: '热点 · 合理密植', x: 481, y: 465, width: 48, height: 48,
    label: '合理密植', labelColor: C.forest, labelPosition: 'right', color: C.leaf, pulse: true, tipWidth: 330,
    tip: '合理密植让叶片错落分布、充分受光，提高光能利用率；过密会互相遮阴、通风不良，反而降低光合速率。',
  });
  const hsLight = hotspot({
    id: 'photo-agri-hs-light', name: '热点 · 补光与控温', x: 605, y: 398, width: 48, height: 48,
    label: '补光与控温', labelColor: C.forest, labelPosition: 'bottom', color: C.coral, pulse: true, tipWidth: 330,
    tip: '补光灯延长光照时间以增强光反应；白天适当升温、夜间适当降温，减少呼吸消耗，有利于有机物积累。',
  });
  [hsCo2, hsPlant, hsLight].forEach((h) => animate(h, 'pop'));
  const imgTip = group(
    [
      shape('roundRect', { id: 'photo-agri-img-tip-bg', name: '温室观察提示底板', x: 0, y: 0, width: 500, height: 74, radius: 18, fill: { type: 'solid', color: C.forest }, stroke: { color: C.marigold, width: 2 } }),
      icon({ id: 'photo-agri-img-tip-icon', name: '温室观察提示图标', x: 14, y: 19, width: 34, height: 34, icon: 'info', color: C.marigold, strokeWidth: 2.2 }),
      t({ id: 'photo-agri-img-tip-text', name: '温室观察提示文字', x: 58, y: 10, width: 426, height: 56, text: '点击图上的圆点，查看每项农业措施背后的光合原理；鼠标移出图片后自动收起。', style: { fontSize: 18, fontWeight: 500, color: C.onDark, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'photo-agri-img-tip', name: '温室观察提示卡（初始隐藏）', x: 136, y: 268, width: 500, height: 74, visible: false },
  );
  // 热点圆点叠在示意图之上，单独给图片绑定时指针移到热点会触发 hoverLeave 让提示消失，因此图片与三个热点共用同一组悬停显隐
  [image, hsCo2, hsPlant, hsLight].forEach((node) => {
    interact(node, 'hoverEnter', [act.show('photo-agri-img-tip', 'rise')]);
    interact(node, 'hoverLeave', [act.hide('photo-agri-img-tip', 'fade')]);
  });

  // 右上：任务三 · 反应式填空
  const agriBlank = fillBlank({
    id: 'photo-agri-blank', name: '光合作用反应式填空', x: 830, y: 258, width: 970, height: 312,
    prefix: '任务三 · 反应式填空',
    question: '光反应为暗反应提供 ____ 和 NADPH，CO₂ 被固定后先形成 ____。',
    blanks: [
      { id: 'photo-agri-blank-1', label: '第 1 空 · 光反应提供能量的物质（除 NADPH 外）', placeholder: '如：ATP', answers: ['ATP', 'atp'], width: 160 },
      { id: 'photo-agri-blank-2', label: '第 2 空 · CO₂ 固定后先形成的三碳化合物', placeholder: '如：C₃', answers: ['C₃', 'C3', 'c₃', 'c3', '三碳化合物'], width: 170 },
    ],
    explanation: '光反应在类囊体薄膜上生成 ATP 与 NADPH，供暗反应还原 C₃；CO₂ 被固定后首先形成 C₃。',
    correctText: '两空全对！反应式与两个阶段的联系都理清了。',
    wrongText: '还有空没填对，想一想光反应给暗反应提供了什么、CO₂ 先变成什么。',
    variableName: 'photo_agri_blank',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F1F6EE', inputBorder: '#B9D0C4', focusColor: C.leaf, accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 19, questionSize: 22, radius: 22,
    },
    shadow: cardShadow,
  });

  // 下排左：连线配对（措施 ↔ 原理）
  const agriMatch = matching({
    id: 'photo-agri-match', name: '农业措施与光合原理连线配对', x: 120, y: 576, width: 540, height: 328,
    prompt: '连线：把「农业措施」与对应的「光合原理」连起来',
    leftTitle: '', rightTitle: '',
    pairs: [
      { id: 'photo-agri-pair-1', left: '合理密植', right: '叶片充分受光' },
      { id: 'photo-agri-pair-2', left: '增施 CO₂', right: '加快 CO₂ 固定' },
      { id: 'photo-agri-pair-3', left: '延长光照', right: '增强光反应' },
      { id: 'photo-agri-pair-4', left: '夜间降温', right: '减少有机物消耗' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'photo_agri_match',
    explanation: '',
    correctText: '四组配对全部正确！措施与原理一一对应。',
    wrongText: '还有措施没配对正确，再想想它主要影响哪个环节。',
    style: {
      promptColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#FFF7E4', correctColor: '#1F9D6B', wrongColor: '#D95B3F', accent: C.leaf,
      fontSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 下排中：拖拽排序（农业措施对应物质转化顺序）
  const agriSort = sortable({
    id: 'photo-agri-sort', name: '大棚增产措施排序', x: 690, y: 576, width: 540, height: 328,
    prompt: '排序：把大棚增产措施按物质转化顺序排好',
    items: [
      { id: 'photo-agri-sort-1', text: '补光与合理密植：色素捕获光能' },
      { id: 'photo-agri-sort-2', text: '合理灌溉：水光解产生 O₂ 和 H⁺' },
      { id: 'photo-agri-sort-3', text: '大棚增施 CO₂：CO₂ 被固定为 C₃' },
      { id: 'photo-agri-sort-4', text: '控温通风：C₃ 在酶催化下还原成糖类' },
    ],
    correctOrder: ['photo-agri-sort-1', 'photo-agri-sort-2', 'photo-agri-sort-3', 'photo-agri-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'photo_agri_sort',
    explanation: '',
    correctText: '顺序正确！光能捕获 → 水的光解 → CO₂ 固定 → C₃ 还原。',
    wrongText: '顺序还不对，按“光反应在前、暗反应在后”再排一次。',
    style: {
      promptColor: C.forest, itemBg: C.cream, itemBorder: '#C7DCCB', itemTextColor: '#263532',
      activeBg: '#FFF7E4', activeBorder: C.marigold, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      accent: C.leaf, fontSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 下排右：任务说明卡 + 汇总检查 + 试听提示音
  const checkBtn = btn({
    id: 'photo-agri-check', name: '汇总检查按钮', x: 22, y: 238, width: 238, height: 48,
    label: '汇总检查', icon: 'trophy', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 21, fontWeight: 700, radius: 24, borderColor: C.forest, paddingX: 18 },
  });
  const soundNode = btn({
    id: 'photo-agri-sound', name: '农业应用提示音按钮', x: 274, y: 238, width: 244, height: 48,
    label: '试听提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 21, fontWeight: 700, radius: 24, borderColor: C.marigold, paddingX: 18 },
  });
  interact(soundNode, 'click', [act.audio('photo-asset-chime', false)]);
  interact(soundNode, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false)]);

  const taskCard = group(
    [
      shape('roundRect', { id: 'photo-agri-card-bg', name: '任务说明卡底板', x: 0, y: 0, width: 540, height: 328, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'photo-agri-card-icon', name: '任务说明卡图标', x: 22, y: 18, width: 42, height: 42, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'photo-agri-card-title', name: '任务说明卡标题', x: 76, y: 14, width: 440, height: 38, text: '完成任务，记住三条', style: { fontSize: 24, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'photo-agri-card-body', name: '任务说明卡正文', x: 22, y: 62, width: 496, height: 116, text: '① 配对：措施对应光反应或暗反应；\n② 排序：光能捕获 → 水的光解 → CO₂ 固定 → C₃ 还原；\n③ 填空：ATP、NADPH 与 C₃ 串起两个阶段。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      t({ id: 'photo-agri-card-hint', name: '任务说明卡提示', x: 22, y: 188, width: 496, height: 30, text: '三项任务全部完成后点击「汇总检查」。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' } }),
      checkBtn,
      soundNode,
    ],
    { id: 'photo-agri-card', name: '任务说明与检查卡片', x: 1260, y: 576, width: 540, height: 328 },
  );

  // 汇总检查的通过 / 未完成提示条（初始隐藏，居中弹出后自动收起）；
  // 右上填空卡在运行时由 DOM 输入层覆盖，提示条改放在左侧示意图上方空白区，避免被输入框与按钮盖住
  const badge = group(
    [
      shape('roundRect', { id: 'photo-agri-badge-bg', name: '全部完成提示底板', x: 0, y: 0, width: 720, height: 100, radius: 24, fill: { type: 'solid', color: '#E8F8EF' }, stroke: { color: '#34D399', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'photo-agri-badge-icon', name: '全部完成提示图标', x: 20, y: 26, width: 48, height: 48, icon: 'trophy', color: '#15803D', strokeWidth: 2.2 }),
      t({ id: 'photo-agri-badge-title', name: '全部完成提示标题', x: 84, y: 14, width: 600, height: 36, text: '三项任务全部完成！', style: { fontSize: 24, fontWeight: 700, color: '#166534', valign: 'middle' } }),
      t({ id: 'photo-agri-badge-body', name: '全部完成提示正文', x: 84, y: 52, width: 610, height: 36, text: '你已掌握“措施—原理”的对应关系，可以进入随堂小测了。', style: { fontSize: 18, fontWeight: 400, color: '#1F5B3A', valign: 'middle' } }),
    ],
    { id: 'photo-agri-badge', name: '全部完成提示条（初始隐藏）', x: 100, y: 262, width: 720, height: 100, visible: false },
  );
  const warn = group(
    [
      shape('roundRect', { id: 'photo-agri-warn-bg', name: '未完成提示底板', x: 0, y: 0, width: 720, height: 100, radius: 24, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: '#F4B740', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'photo-agri-warn-icon', name: '未完成提示图标', x: 20, y: 26, width: 48, height: 48, icon: 'warning', color: C.marigoldDeep, strokeWidth: 2.2 }),
      t({ id: 'photo-agri-warn-title', name: '未完成提示标题', x: 84, y: 14, width: 600, height: 36, text: '还有任务未全部完成', style: { fontSize: 24, fontWeight: 700, color: C.marigoldInk, valign: 'middle' } }),
      t({ id: 'photo-agri-warn-body', name: '未完成提示正文', x: 84, y: 52, width: 610, height: 36, text: '请先完成配对、排序与填空，全部正确后再点「汇总检查」。', style: { fontSize: 18, fontWeight: 400, color: '#6B4308', valign: 'middle' } }),
    ],
    { id: 'photo-agri-warn', name: '未完成提示条（初始隐藏）', x: 100, y: 262, width: 720, height: 100, visible: false },
  );

  // 汇总检查：三层嵌套条件分支判断三项任务是否全部为 1
  const warnActions = (): Action[] => [
    act.show('photo-agri-warn', 'rise'),
    act.hide('photo-agri-badge', 'fade'),
    act.wait(2600),
    act.hide('photo-agri-warn', 'fade'),
  ];
  const doneActions = (): Action[] => [
    act.show('photo-agri-badge', 'pop'),
    act.hide('photo-agri-warn', 'fade'),
    act.audio('photo-asset-success', false),
    act.wait(2600),
    act.hide('photo-agri-badge', 'fade'),
  ];
  interact(checkBtn, 'click', [
    act.audio('photo-asset-click', false),
    act.branch(when('photo_agri_match', 'eq', '1'), [
      act.branch(when('photo_agri_sort', 'eq', '1'), [
        act.branch(when('photo_agri_blank', 'eq', '1'), doneActions(), warnActions()),
      ], warnActions()),
    ], warnActions()),
  ]);

  const prev = ghostBtn({ id: 'photo-agri-prev', name: '上一页按钮', label: '上一页', x: 120, y: 916, width: 170, height: 58, icon: 'arrowLeft', iconPosition: 'left', fontSize: 22 });
  interact(prev, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'photo-agri-cta', name: '继续：随堂小测按钮', label: '继续：随堂小测', x: 306, y: 916, width: 330, height: 58 });
  interact(cta, 'click', [act.goto('bio-quiz')]);
  const hint = t({
    id: 'photo-agri-hint', x: 660, y: 928, width: 1080, height: 34,
    text: '先把「措施—原理」配对、物质转化排序与反应式填空全部做对，再点右侧卡片里的「汇总检查」。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-agri-footer', '光合作用：把阳光变成养分 · 08 / 11 · 光合作用与农业生产');

  add(p, kicker, num, title, sub, image, hsCo2, hsPlant, hsLight, imgTip, agriBlank, agriMatch, agriSort, taskCard, badge, warn, prev, cta, hint, footer);

  // 页面级交互：点击空白处收起提示与反馈；F 切换全屏
  interact(p, 'backgroundClick', [
    act.hide('photo-agri-img-tip', 'fade'),
    act.hide('photo-agri-badge', 'fade'),
    act.hide('photo-agri-warn', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(image, 'zoomIn', { duration: 620 });
  animate(agriBlank, 'slideInRight', { duration: 600 });
  animate(agriMatch, 'slideInLeft', { duration: 560 });
  animate(agriSort, 'riseIn', { duration: 560 });
  animate(taskCard, 'riseIn', { duration: 560 });
  animate(prev, 'riseIn');
  animate(cta, 'zoomIn');
  animate(hint, 'fadeIn');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1300, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script: '先看左上角的大棚示意图，把鼠标移上去会出现操作提示，再依次点击三个圆点：增施 CO₂、合理密植、补光与控温，分别讲清它们对应光反应还是暗反应。接着完成三项任务：连线配对——合理密植对应叶片充分受光，增施 CO₂ 对应加快 CO₂ 固定，延长光照对应增强光反应，夜间降温对应减少有机物消耗；拖拽排序——按“补光与合理密植（色素捕获光能）→ 合理灌溉（水光解产生 O₂ 和 H⁺）→ 大棚增施 CO₂（CO₂ 被固定为 C₃）→ 控温通风（C₃ 在酶催化下还原成糖类）”排好；反应式填空——光反应为暗反应提供 ATP 和 NADPH，CO₂ 被固定后先形成 C₃。三项全部正确后点击「汇总检查」，会出现全部完成提示并播放答对反馈音；有遗漏时则提醒先补全。最后点击「继续：随堂小测」进入检测。',
    goal: '把光合作用的原理迁移到农业生产：能解释合理密植、增施 CO₂、延长光照、夜间降温等措施的作用，并完成配对、排序与填空三项任务。',
    points: [
      '增施 CO₂ 气肥：提高 CO₂ 浓度，加快 CO₂ 的固定，提高暗反应速率与产量。',
      '合理密植：让叶片错落分布、充分受光，提高光能利用率；过密会遮阴且通风不良。',
      '延长光照与夜间降温：增强光反应、减少呼吸消耗，有利于有机物积累。',
      '物质转化顺序：光能捕获 → 水的光解 → CO₂ 固定 → C₃ 还原，农业措施要对应到具体环节。',
    ],
    question: '为什么大棚增施 CO₂ 能提高产量？浓度是不是越高越好？',
    answer: 'CO₂ 是暗反应的原料，适当提高浓度能加快 CO₂ 的固定，生成更多 C₃，合成更多糖类，从而提高产量。但浓度过高会抑制细胞呼吸、影响植物正常生长，而且光照不足时效果也会受限，所以并不是越高越好。',
    operation: '把鼠标移入大棚示意图查看操作提示，点击三个圆形热点查看原理；完成连线配对、拖拽排序和反应式填空；三项全对后点击「汇总检查」，单击「试听提示音」播放铃声，双击播放答对反馈音；点击空白处收起提示，按 F 切换全屏。',
    transition: '田间的办法都对应到原理了，接下来进入随堂小测，检验一下掌握情况。',
  });
  return p;
}

// ---------------------------------------------------------------- 09 随堂测验
function buildQuizPage(): Page {
  const p = page(
    'bio-quiz', '随堂测验',
    { type: 'gradient', color: '#F7FAF2', color2: '#EDF4E7', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'quiz-kicker', x: 120, y: 98, width: 540, height: 40, text: '随堂测验 · QUICK CHECK',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('quiz-num', '09 / 11', '#7A8C85');
  const title = t({
    id: 'quiz-title', x: 120, y: 140, width: 1160, height: 86, text: '随堂小测：检一检你的理解',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const intro = t({
    id: 'quiz-intro', x: 120, y: 230, width: 960, height: 36,
    text: '作答后系统会记录你的得分；即使答错也没关系，解析会说明原因。',
    style: { fontSize: 22, color: '#4E615A' },
  });

  // 主测验题：即时反馈，记录到变量 quiz_score
  const quizNode = quiz({
    id: 'quiz-main', name: '随堂选择题', x: 120, y: 286, width: 1100, height: 604,
    prefix: '随堂测验 · 第 1 题',
    question: '下列关于光反应与暗反应的说法，正确的是哪一项？',
    options: [
      { id: 'quiz-opt-a', text: '光反应在叶绿体基质中进行，暗反应在类囊体薄膜上进行', correct: false },
      { id: 'quiz-opt-b', text: '光反应把光能转化为 ATP 和 NADPH 中的化学能，供暗反应利用', correct: true },
      { id: 'quiz-opt-c', text: '暗反应不需要光，也不消耗 ATP 和 NADPH', correct: false },
      { id: 'quiz-opt-d', text: '光反应产生的 O₂ 来自 CO₂ 的分解', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '光反应在类囊体薄膜上把光能转化为 ATP 和 NADPH 中的化学能；暗反应在叶绿体基质中利用它们还原 CO₂。',
    correctText: '太棒了，思路清晰！', wrongText: '再想一想光反应与暗反应的场所和能量变化。',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 24, questionSize: 34, radius: 20,
    },
  });

  // 右侧解题提示便签 + 可选倒计时 + 提示语
  const tips = group(
    [
      shape('roundRect', { x: 0, y: 0, width: 550, height: 270, radius: 26, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ x: 34, y: 32, width: 58, height: 58, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 16 }),
      t({ x: 110, y: 38, width: 380, height: 44, text: '解题两步走', style: { fontSize: 30, fontWeight: 700, color: C.marigoldInk, lineHeight: 1.4 } }),
      t({ x: 34, y: 110, width: 482, height: 150, text: '① 先看场所：光反应在类囊体薄膜，\n　 暗反应在叶绿体基质；\n② 再看能量：光反应把光能存入 ATP 和 NADPH，\n　 供暗反应还原 CO₂。', style: { fontSize: 19, fontWeight: 400, color: '#56431D', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'quiz-tips', name: '解题提示便签', x: 1250, y: 286, width: 550, height: 270 },
  );
  const quizTimer = timer({
    id: 'quiz-timer', name: '课堂思考倒计时', x: 1250, y: 580, width: 550, height: 154,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请先独立作答',
    style: { color: C.forest, bg: C.cream, borderColor: C.rule, accent: C.leaf, fontSize: 44, radius: 24 },
  });
  const timerHint = t({
    id: 'quiz-tips-hint', x: 1250, y: 756, width: 540, height: 36, text: '答题记录：{{quiz_score == \'correct\' ? \'答对\' : quiz_score == \'wrong\' ? \'答错\' : \'待作答\'}} ｜ 点击选项查看反馈与解析',
    style: { fontSize: 20, color: C.muted },
  });
  const leafDeco = icon({
    id: 'quiz-leaf', name: '装饰叶片', x: 1640, y: 806, width: 132, height: 132,
    icon: 'leaf', color: '#D5E3CF', strokeWidth: 1.6, rotation: 20,
  });

  // 新增：提示音按钮与说明卡
  const soundNode = soundBtn({ id: 'photo-quiz-sound', name: '测验提示音按钮', x: 1250, y: 798, width: 220, height: 56, fontSize: 22 });
  const quizSoundPress = pressClip(soundNode, '测验提示音按压反馈');
  interact(soundNode, 'click', [act.audio('photo-asset-chime', false)]);
  interact(soundNode, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false)]);
  interact(soundNode, 'hoverEnter', [act.show('photo-quiz-sound-tip', 'rise')]);
  interact(soundNode, 'hoverLeave', [act.hide('photo-quiz-sound-tip', 'fade')]);
  interact(soundNode, 'pressDown', [act.play('photo-quiz-sound', quizSoundPress.id)]);
  interact(soundNode, 'pressUp', [act.stop('photo-quiz-sound', quizSoundPress.id, true)]);
  const soundTip = group(
    [
      shape('roundRect', { id: 'photo-quiz-sound-tip-bg', name: '测验提示音说明底板', x: 0, y: 0, width: 372, height: 70, radius: 18, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'photo-quiz-sound-tip-icon', name: '测验提示音说明图标', x: 14, y: 16, width: 34, height: 34, icon: 'music', color: C.marigoldDeep, strokeWidth: 2.1 }),
      t({ id: 'photo-quiz-sound-tip-text', name: '测验提示音说明文字', x: 56, y: 10, width: 304, height: 52, text: '单击播放课堂铃声，双击播放答对反馈音；答错别灰心，看解析再试一次。', style: { fontSize: 17, fontWeight: 500, color: '#56431D', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'photo-quiz-sound-tip', name: '测验提示音说明卡（初始隐藏）', x: 1250, y: 868, width: 372, height: 70, visible: false },
  );

  const cta = btn({
    id: 'quiz-cta', name: '继续：教学流程与作业按钮', x: 120, y: 902, width: 440, height: 74,
    label: '继续：教学流程与作业', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 27, fontWeight: 700, radius: 37, borderColor: C.forest, paddingX: 30 },
  });
  interact(cta, 'click', [act.goto('photo-teaching')]);
  const hint = t({
    id: 'quiz-hint', x: 590, y: 922, width: 640, height: 36, text: '完成作答后可查看得分记录，点击按钮进入教学流程与分层作业',
    style: { fontSize: 20, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-quiz-footer', '光合作用：把阳光变成养分 · 09 / 11 · 随堂测验');

  add(p, kicker, num, title, intro, quizNode, tips, quizTimer, timerHint, soundNode, soundTip, leafDeco, cta, hint, footer);

  // 页面级交互：R 重置本页，F 切换全屏，点击空白处收起说明卡并停止音频
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('photo-quiz-sound-tip', 'fade'), act.stopAudio()]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90 });
  animate(intro, 'fadeIn', { startMode: 'delay', delay: 180 });
  animate(quizNode, 'zoomIn', { startMode: 'delay', delay: 260, duration: 620 });
  animate(tips, 'riseIn', { startMode: 'delay', delay: 420, duration: 600 });
  animate(quizTimer, 'riseIn', { startMode: 'delay', delay: 540, duration: 600 });
  animate(timerHint, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(soundNode, 'riseIn', { startMode: 'delay', delay: 700, duration: 520 });
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 900, duration: 420 });

  richNotes(p, {
    minutes: 4,
    script: '请学生先独立作答，可点击右侧计时器开始 60 秒倒计时。题目考查两个核心：一是光反应与暗反应的场所和能量联系，二是 O₂ 的来源。正确答案是第二项——光反应把光能转化为 ATP 和 NADPH 中的化学能，供暗反应利用。若学生选了第四项，要提醒：光反应释放的 O₂ 来自水的光解，而不是 CO₂。答完后结合解析再追问：“暗反应不直接需要光，为什么晚上仍不能一直进行？”引导学生说出“缺少光反应提供的 ATP 和 NADPH”。右下角的动态“答题记录”会显示作答结果，需要重做时可以按 R 键重置本页；也可以用「提示音」按钮播放铃声，双击播放答对反馈音。',
    goal: '通过一道核心选择题检测对两个阶段场所、能量联系与 O₂ 来源的理解，并借助解析完成二次纠错。',
    points: [
      '正确选项：光反应把光能转化为 ATP 和 NADPH 中的化学能，供暗反应利用。',
      '逐项辨析：A 把场所写反；C 忽略了暗反应对 ATP、NADPH 的依赖；D 把 O₂ 来源误认为 CO₂。',
      '解析强调：光反应释放的 O₂ 来自水的光解，暗反应利用光反应提供的能量还原 CO₂。',
      '答题过程中留意“答题记录”动态文本与计时器，养成先独立作答、再看解析的习惯。',
    ],
    question: '暗反应不直接需要光，为什么晚上仍不能一直进行？',
    answer: '晚上没有光，光反应停止，不能继续产生 ATP 和 NADPH；暗反应缺少能量和还原剂，很快就会停止或减弱。',
    operation: '点击右侧计时器开始 60 秒倒计时；点击选项即时判题并显示解析；按 R 键重置本页作答，按 F 键切换全屏；点击「提示音」播放铃声，双击播放答对反馈音；点击空白处收起说明卡并停止音频。',
    transition: '检测完成后，我们一起回顾整节课的教学流程，并看看分层作业怎么选。',
  });
  return p;
}

// ---------------------------------------------------------------- 10 教学流程与分层作业（新增）

/** 分层作业卡片：徽标 + 图标 + 标题 + 要求 + 建议用时 */
function homeworkCard(input: {
  index: number; badge: string; title: string; body: string; tag: string;
  iconName: string; accent: string; tint: string; x: number;
}): GroupNode {
  return group(
    [
      shape('roundRect', { id: `photo-hw-${input.index}-bg`, name: `作业卡片 ${input.index} 底板`, x: 0, y: 0, width: 300, height: 300, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('rect', { id: `photo-hw-${input.index}-bar`, name: `作业卡片 ${input.index} 顶部色条`, x: 22, y: 0, width: 256, height: 8, radius: 4, fill: { type: 'solid', color: input.accent } }),
      t({ id: `photo-hw-${input.index}-badge`, name: `作业卡片 ${input.index} 徽标`, x: 22, y: 22, width: 104, height: 30, text: input.badge, background: { type: 'solid', color: input.tint }, radius: 15, padding: 4, style: { fontSize: 15, fontWeight: 700, color: input.accent, align: 'center', valign: 'middle' } }),
      icon({ id: `photo-hw-${input.index}-icon`, name: `作业卡片 ${input.index} 图标`, x: 220, y: 16, width: 60, height: 60, icon: input.iconName, color: input.accent, strokeWidth: 2.1, background: { type: 'solid', color: input.tint }, radius: 16 }),
      t({ id: `photo-hw-${input.index}-title`, name: `作业卡片 ${input.index} 标题`, x: 22, y: 70, width: 256, height: 42, text: input.title, style: { fontSize: 23, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `photo-hw-${input.index}-body`, name: `作业卡片 ${input.index} 要求`, x: 22, y: 116, width: 256, height: 132, text: input.body, style: { fontSize: 16, fontWeight: 400, color: C.body, lineHeight: 1.55, wrap: true } }),
      t({ id: `photo-hw-${input.index}-tag`, name: `作业卡片 ${input.index} 建议用时`, x: 22, y: 256, width: 256, height: 30, text: input.tag, style: { fontSize: 15, fontWeight: 700, color: input.accent, valign: 'middle' } }),
    ],
    { id: `photo-hw-card-${input.index}`, name: `分层作业卡片 ${input.index} · ${input.title}`, x: input.x, y: 518, width: 300, height: 300 },
  );
}

function buildTeachingPage(): Page {
  const p = page(
    'photo-teaching', '教学流程与分层作业',
    { type: 'gradient', color: '#F6F9F1', color2: '#E9F2E4', angle: 160 },
    { type: 'cube', duration: 540, easing: 'easeInOutCubic' },
  );

  const kicker = pageKicker('photo-teach-kicker', '教学流程与分层作业 · FLOW & HOMEWORK');
  const num = pageNum('photo-teach-num', '10 / 11', '#7A8C85');
  const title = t({
    id: 'photo-teach-title', x: 120, y: 138, width: 1400, height: 86, text: '教学流程回顾与分层作业',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'photo-teach-sub', x: 120, y: 226, width: 1580, height: 36,
    text: '回顾本课五个环节，按掌握程度选择分层作业；再用一道小测检验“措施与原理”，看看大家是否真正学懂。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：五步课堂流程步骤条
  const flowStepper = stepper({
    id: 'photo-teach-stepper', name: '本课五步教学流程步骤条', x: 120, y: 276, width: 960, height: 190,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_flow',
    steps: [
      { id: 'photo-flow-step-1', title: '情境导入', desc: '从阳光与叶片进入课题', icon: 'sun' },
      { id: 'photo-flow-step-2', title: '反应拆解', desc: '读反应式，标条件与产物', icon: 'layers' },
      { id: 'photo-flow-step-3', title: '过程对比', desc: '四维对比两个阶段', icon: 'refresh' },
      { id: 'photo-flow-step-4', title: '因素探究', desc: '滑块与曲线找限制因素', icon: 'chartLine' },
      { id: 'photo-flow-step-5', title: '应用检测', desc: '农业应用、测验与作业', icon: 'trophy' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 18, descSize: 14, radius: 16,
    },
    shadow: cardShadow,
  });

  const sectionTitle = t({
    id: 'photo-teach-section', x: 120, y: 470, width: 520, height: 36, text: '分层作业 · 按掌握程度选择一档',
    style: { fontSize: 24, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 },
  });
  const flowStatus = t({
    id: 'photo-teach-flow', x: 640, y: 472, width: 440, height: 34, text: '当前流程索引：{{photo_flow}} / 4',
    style: { fontSize: 18, fontWeight: 600, color: C.body, align: 'right', valign: 'middle' },
  });

  // 三档分层作业卡片
  const hw1 = homeworkCard({
    index: 1, badge: '基础巩固', title: '必做 · 夯实基础',
    body: '①默写光合作用反应式，标出场所与条件；\n②用一句话说明光反应与暗反应的物质联系。',
    tag: '建议用时：10 分钟', iconName: 'book', accent: C.leaf, tint: '#E2F2EA', x: 120,
  });
  const hw2 = homeworkCard({
    index: 2, badge: '能力提升', title: '选做 · 能力提升',
    body: '① 画出光照强度—光合速率曲线，标出光补偿点与光饱和点；\n② 解释大棚为什么要增施 CO₂。',
    tag: '建议用时：15 分钟', iconName: 'chartLine', accent: C.marigoldDeep, tint: '#FBF0D3', x: 450,
  });
  const hw3 = homeworkCard({
    index: 3, badge: '拓展探究', title: '挑战 · 拓展探究',
    body: '设计一个“探究 CO₂ 浓度对光合速率影响”的简易方案，写出自变量、因变量与对照组。',
    tag: '建议用时：20 分钟', iconName: 'flask', accent: '#C2522F', tint: '#FDE8DF', x: 780,
  });

  // 悬停作业卡显示说明条
  const hwTip = group(
    [
      shape('roundRect', { id: 'photo-teach-hw-tip-bg', name: '分层作业说明底板', x: 0, y: 0, width: 960, height: 60, radius: 18, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'photo-teach-hw-tip-icon', name: '分层作业说明图标', x: 16, y: 14, width: 32, height: 32, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.1 }),
      t({ id: 'photo-teach-hw-tip-text', name: '分层作业说明文字', x: 58, y: 12, width: 886, height: 36, text: '三档作业对应“基础巩固—能力提升—拓展探究”，可按掌握程度选做；基础档为必做，建议先完成再挑战。', style: { fontSize: 17, fontWeight: 500, color: '#56431D', valign: 'middle' } }),
    ],
    { id: 'photo-teach-hw-tip', name: '分层作业说明条（初始隐藏）', x: 120, y: 826, width: 960, height: 60, visible: false },
  );
  [hw1, hw2, hw3].forEach((card) => {
    interact(card, 'hoverEnter', [act.show('photo-teach-hw-tip', 'rise')]);
    interact(card, 'hoverLeave', [act.hide('photo-teach-hw-tip', 'fade')]);
  });

  // 右：随堂小测（投票式检验）
  const teachQuiz = quiz({
    id: 'photo-teach-quiz', name: '大棚增产措施检验小测', x: 1120, y: 276, width: 680, height: 450,
    prefix: '随堂检测 · 第 2 题',
    question: '下列关于大棚增产措施的解释，正确的是？',
    options: [
      { id: 'photo-teach-opt-a', text: '增施 CO₂ 气肥可提高暗反应速率', correct: true },
      { id: 'photo-teach-opt-b', text: '夜间适当升温能减少有机物消耗', correct: false },
      { id: 'photo-teach-opt-c', text: '合理密植越密越好，不必通风', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'photo_vote',
    explanation: '增施 CO₂ 加快 CO₂ 固定，提高暗反应速率；夜间应适当降温减少呼吸消耗。',
    correctText: '回答正确！增施 CO₂ 提高的是暗反应速率。',
    wrongText: '再想想：夜间升温会加快呼吸消耗，密植过密还会遮阴不通风。',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 20, questionSize: 26, radius: 20,
    },
    shadow: cardShadow,
  });

  // 音频反馈卡
  const audioBtn = btn({
    id: 'photo-teach-audio', name: '课堂提示音按钮', x: 22, y: 96, width: 200, height: 44,
    label: '播放提示音', icon: 'music', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 20, fontWeight: 700, radius: 22, borderColor: C.forest, paddingX: 18 },
  });
  const audioPress = pressClip(audioBtn, '课堂提示音按压反馈');
  interact(audioBtn, 'click', [act.audio('photo-asset-chime', false)]);
  interact(audioBtn, 'doubleClick', [act.stopAudio(), act.audio('photo-asset-success', false)]);
  interact(audioBtn, 'pressDown', [act.play('photo-teach-audio', audioPress.id)]);
  interact(audioBtn, 'pressUp', [act.stop('photo-teach-audio', audioPress.id, true)]);

  const audioCard = group(
    [
      shape('roundRect', { id: 'photo-teach-audio-bg', name: '音频反馈卡底板', x: 0, y: 0, width: 680, height: 154, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'photo-teach-audio-icon', name: '音频反馈图标', x: 22, y: 16, width: 42, height: 42, icon: 'music', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'photo-teach-audio-title', name: '音频反馈标题', x: 74, y: 12, width: 440, height: 36, text: '音频反馈 · 课堂提示音', style: { fontSize: 23, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'photo-teach-audio-body', name: '音频反馈说明', x: 22, y: 60, width: 636, height: 30, text: '单击播放提示音，双击播放答对反馈音并停止前一段；按住可看缩放反馈。', style: { fontSize: 17, fontWeight: 400, color: '#56431D', valign: 'middle' } }),
      audioBtn,
      t({ id: 'photo-teach-audio-hint', name: '音频反馈快捷键提示', x: 238, y: 104, width: 420, height: 30, text: '按 R 键重播整课 · 按 F 键切换全屏', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'photo-teach-audio-card', name: '音频反馈卡片', x: 1120, y: 742, width: 680, height: 154 },
  );

  // 底部导航与重播 / 返回封面
  const prev = ghostBtn({ id: 'photo-teach-prev', name: '上一页按钮', label: '上一页', x: 120, y: 912, width: 160, height: 58, icon: 'arrowLeft', iconPosition: 'left', fontSize: 22 });
  interact(prev, 'click', [act.prev()]);
  const replay = btn({
    id: 'photo-teach-replay', name: '重播本课按钮', x: 296, y: 912, width: 190, height: 58,
    label: '重播本课', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 22, fontWeight: 700, radius: 29, borderColor: C.marigold, paddingX: 20 },
  });
  interact(replay, 'click', [act.restart()]);
  const coverBtn = ghostBtn({ id: 'photo-teach-cover', name: '返回封面按钮', label: '返回封面', x: 500, y: 912, width: 180, height: 58, icon: 'home', iconPosition: 'left', fontSize: 22 });
  interact(coverBtn, 'click', [act.goto('bio-cover')]);
  const cta = primaryBtn({ id: 'photo-teach-cta', name: '继续：课堂小结按钮', label: '继续：课堂小结', x: 696, y: 912, width: 360, height: 58, icon: 'arrowRight', iconPosition: 'right', fontSize: 25 });
  interact(cta, 'click', [act.goto('bio-summary')]);
  const toggleBtn = ghostBtn({ id: 'photo-teach-toggle', name: '作业说明切换按钮', label: '作业说明', x: 1076, y: 912, width: 200, height: 58, icon: 'info', iconPosition: 'left', fontSize: 21 });
  interact(toggleBtn, 'click', [act.toggle('photo-teach-hw-tip', 'rise')]);
  const hint = t({
    id: 'photo-teach-hint', x: 1296, y: 924, width: 490, height: 34, text: '悬停作业卡可看说明，点「作业说明」可切换显示',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-teach-footer', '光合作用：把阳光变成养分 · 10 / 11 · 教学流程与分层作业');

  add(p, kicker, num, title, sub, flowStepper, sectionTitle, flowStatus, hw1, hw2, hw3, hwTip, teachQuiz, audioCard, prev, replay, coverBtn, cta, toggleBtn, hint, footer);

  // 页面级交互：进入时重置流程索引；R 重播整课，F 全屏，点击空白处收起说明并停止音频
  interact(p, 'pageEnter', [act.setVar('photo_flow', '0'), act.setVar('photo_vote', '')]);
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'backgroundClick', [act.hide('photo-teach-hw-tip', 'fade'), act.stopAudio()]);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(flowStepper, 'slideInLeft', { duration: 600 });
  animate(sectionTitle, 'fadeIn');
  animate(flowStatus, 'fadeIn');
  animate(hw1, 'riseIn', { duration: 560 });
  animate(hw2, 'riseIn', { duration: 560 });
  animate(hw3, 'riseIn', { duration: 560 });
  animate(teachQuiz, 'slideInRight', { duration: 600 });
  animate(audioCard, 'riseIn', { duration: 540 });
  animate(prev, 'riseIn');
  animate(replay, 'riseIn');
  animate(coverBtn, 'riseIn');
  animate(cta, 'zoomIn');
  animate(toggleBtn, 'riseIn');
  animate(hint, 'fadeIn');
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1400, duration: 420 });

  richNotes(p, {
    minutes: 3,
    script: '先带学生回顾顶部五步课堂流程：情境导入、反应拆解、过程对比、因素探究、应用检测。可以点击步骤条任意环节，右上角的“当前流程索引”会同步变化，方便老师强调每个环节对应的页面。接着说明三档分层作业：基础巩固为必做，能力提升为选做，拓展探究为挑战，同学们可以按掌握程度选择；把鼠标停在作业卡上会出现说明条，也可以点击底部「作业说明」切换显示。然后完成右侧小测：下列关于大棚增产措施的解释，正确的是——增施 CO₂ 气肥可提高暗反应速率；夜间升温会加快呼吸消耗、减少有机物积累，合理密植过密还会遮阴不通风。最后可以点「播放提示音」播放课堂铃声，双击播放答对反馈音；按 R 键重播整课，按 F 键切换全屏，或点击「返回封面」「继续：课堂小结」。',
    goal: '梳理本课五步教学流程，明确三档分层作业的选做要求，并用一道小测检验农业措施与光合原理的对应关系。',
    points: [
      '课堂流程五步：情境导入 → 反应拆解 → 过程对比 → 因素探究 → 应用检测。',
      '分层作业三档：基础巩固（必做）、能力提升（选做）、拓展探究（挑战），按掌握程度选择。',
      '小测要点：增施 CO₂ 提高暗反应速率；夜间应降温减少呼吸消耗；合理密植要保证通风透光。',
      '音视频反馈与快捷键：单击提示音、双击答对反馈音，R 重播整课，F 切换全屏。',
    ],
    question: '如果只能选一项作业，你会选哪一档？为什么？',
    answer: '根据自己掌握程度选择：基础薄弱先做基础巩固，把反应式和阶段联系写扎实；能读懂曲线就选能力提升；想继续探究实验设计就挑战拓展探究。',
    operation: '点击步骤条切换课堂环节，右上角动态显示流程索引；把鼠标停在作业卡上查看说明，点击底部「作业说明」可切换说明条；点击「播放提示音」或双击播放反馈音，按住可看缩放反馈；按 R 重播整课，按 F 切换全屏；点击空白处收起说明并停止音频。',
    transition: '流程和作业都清楚了，最后用四条课堂小结收束全课。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'bio-summary', '课堂小结',
    { type: 'gradient', color: C.forestDeep, color2: C.forest, angle: 140 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  // 右下角装饰叶片（位于文字区之外）
  const leafA = icon({
    id: 'sum-leaf-a', name: '装饰叶片 · 大', x: 1520, y: 720, width: 280, height: 280,
    icon: 'leaf', color: '#1F6347', strokeWidth: 1.8, rotation: -14, opacity: 0.95,
  });
  const leafB = icon({
    id: 'sum-leaf-b', name: '装饰叶片 · 小', x: 1400, y: 878, width: 100, height: 100,
    icon: 'leaf', color: C.leaf, strokeWidth: 1.8, rotation: 22, opacity: 0.85,
  });

  const kicker = t({
    id: 'sum-kicker', x: 120, y: 98, width: 560, height: 40, text: '课堂小结 · TAKEAWAYS',
    style: { fontSize: 22, fontWeight: 600, color: C.marigold, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('sum-num', '11 / 11', C.onDarkMuted);
  const title = t({
    id: 'sum-title', x: 120, y: 140, width: 1360, height: 86, text: '把阳光变成养分，我们带走了什么？',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });

  // 四条小结：色条 + 图标 + 标题 + 短句，2×2 手账条目
  const items = [
    { icon: 'sun', accent: C.marigold, title: '能量起点', body: '光能被色素捕获，转化为 ATP 与 NADPH 中的化学能。' },
    { icon: 'layers', accent: C.leafLight, title: '两幕分工', body: '光反应在类囊体薄膜，暗反应在叶绿体基质，两者紧密衔接。' },
    { icon: 'chartLine', accent: C.coral, title: '速率有界', body: '光照、CO₂ 浓度与温度都会影响光合速率，存在最适条件。' },
    { icon: 'globe', accent: '#8FDDBA', title: '生命之基', body: '光合作用制造有机物、释放 O₂，是生物圈能量流动的起点。' },
  ] as const;

  const itemGroups = items.map((item, i) => group(
    [
      shape('rect', { x: 0, y: 22, width: 6, height: 120, radius: 3, fill: { type: 'solid', color: item.accent } }),
      icon({ x: 34, y: 22, width: 72, height: 72, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: C.forestSoft }, radius: 20 }),
      t({ x: 130, y: 20, width: 640, height: 44, text: item.title, style: { fontSize: 30, fontWeight: 700, color: C.onDark, lineHeight: 1.35 } }),
      t({ x: 130, y: 72, width: 664, height: 80, text: item.body, style: { fontSize: 22, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
    ],
    {
      id: `sum-item-${i + 1}`, name: `小结要点 ${i + 1} · ${item.title}`,
      x: i % 2 === 0 ? 120 : 990, y: i < 2 ? 298 : 482, width: 810, height: 164,
    },
  ));

  const thanks = t({
    id: 'sum-thanks', name: '致谢语', x: 120, y: 686, width: 1180, height: 56,
    text: '谢谢聆听 · 愿每一片叶子，都记得今天的光',
    style: { fontFamily: SERIF_FONT, fontSize: 36, fontWeight: 700, color: C.marigold, letterSpacing: 2, lineHeight: 1.35 },
  });
  const think = t({
    id: 'sum-think', name: '课后思考', x: 122, y: 752, width: 1180, height: 40,
    text: '课后思考：如果大棚里 CO₂ 浓度翻倍，光合速率会一直上升吗？',
    style: { fontSize: 22, fontWeight: 400, color: '#B7D2C3' },
  });

  const replay = btn({
    id: 'sum-replay', name: '再学一遍按钮', x: 120, y: 878, width: 280, height: 74,
    label: '再学一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.marigold, paddingX: 32 },
  });
  interact(replay, 'click', [act.goto('bio-goals')]);
  const backCover = btn({
    id: 'sum-cover', name: '回到封面按钮', x: 430, y: 878, width: 280, height: 74,
    label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 26, fontWeight: 600, radius: 37, borderColor: C.leaf, borderWidth: 2, paddingX: 30 },
  });
  interact(backCover, 'click', [act.goto('bio-cover')]);
  const hint = t({
    id: 'sum-hint', x: 750, y: 898, width: 560, height: 36, text: '点击「再学一遍」复习目标，或回到封面重新开始',
    style: { fontSize: 20, color: '#8FB59A', valign: 'middle' },
  });

  // 新增：点赞按钮与动态点赞数
  const likeBtn = btn({
    id: 'photo-sum-like', name: '为课堂点赞按钮', x: 750, y: 804, width: 236, height: 62,
    label: '为课堂点赞', icon: 'thumbsUp', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1F6347', hoverBackground: '#26786D', textColor: C.onDark, fontSize: 23, fontWeight: 700, radius: 31, borderColor: C.marigold, borderWidth: 2, paddingX: 22 },
  });
  animate(likeBtn, 'pop', { trigger: 'click', duration: 420 });
  interact(likeBtn, 'click', [act.addVar('photo_likes', '1'), act.audio('photo-asset-click', false)]);
  const likes = t({
    id: 'photo-sum-likes', name: '课堂点赞动态计数', x: 1006, y: 818, width: 380, height: 36, text: '课堂点赞：{{photo_likes}} 次',
    style: { fontSize: 22, fontWeight: 600, color: C.marigold, valign: 'middle' },
  });
  const footer = t({
    id: 'photo-sum-footer', x: 120, y: 1002, width: 1680, height: 28, text: '光合作用：把阳光变成养分 · 本课共 11 页 · 约 35 分钟',
    style: { fontSize: 17, fontWeight: 400, color: '#7FA590', align: 'center', valign: 'middle', letterSpacing: 1 },
  });

  // 庆祝彩带：进入页面自动播放一次，覆盖整页
  const confetti = effect({
    id: 'sum-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'],
    count: 40, speed: 1, size: 1, loop: false, autoPlay: true,
  });

  add(p, leafA, leafB, kicker, num, title, ...itemGroups, thanks, think, likeBtn, likes, replay, backCover, hint, footer, confetti);

  // 页面级交互：R 重新开始整课，F 切换全屏
  interact(p, 'keyDown', [act.restart()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 100 });
  itemGroups.forEach((g, i) => animate(g, 'riseIn', { startMode: 'delay', delay: 240 + i * 100, duration: 600 }));
  animate(thanks, 'riseIn', { startMode: 'delay', delay: 720, duration: 640 });
  animate(think, 'fadeIn', { startMode: 'delay', delay: 820 });
  animate(replay, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(backCover, 'zoomIn', { startMode: 'delay', delay: 940 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 1000 });
  animate(likeBtn, 'zoomIn', { startMode: 'delay', delay: 1040 });
  animate(likes, 'fadeIn', { startMode: 'delay', delay: 1100 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1160, duration: 420 });
  animate(leafA, 'float', { startMode: 'delay', delay: 200, duration: 6000 });
  animate(leafB, 'sway', { startMode: 'delay', delay: 400, duration: 6800 });

  richNotes(p, {
    minutes: 2,
    script: '对照四条小结收束全课：光合作用以光能为起点，在叶绿体里分两步完成；它的速率受光照、CO₂ 浓度和温度等因素影响，有“最适”而不是“越强越好”；最终制造有机物并释放 O₂，支撑着生物圈的能量流动。可以请学生合上笔记本，用一句话复述“光能是怎样变成化学能的”。最后布置课后思考：大棚里 CO₂ 浓度翻倍，光合速率会一直上升吗？提示从“光饱和点”和“其他限制因素”角度回答。点击「再学一遍」可回到学习目标，或点击「回到封面」重新开始；也可以点一下「为课堂点赞」，看看点赞计数；按 R 键可重新开始整课，按 F 键切换全屏。',
    goal: '用四条小结收束全课，把“光能 → 化学能 → 有机物”的主线和影响因素整合起来，并留下课后思考。',
    points: [
      '能量起点：光能被色素捕获，转化为 ATP 与 NADPH 中的化学能。',
      '两幕分工：光反应在类囊体薄膜，暗反应在叶绿体基质，两者通过 ATP、NADPH 与 ADP、Pi 衔接。',
      '速率有界：光照、CO₂ 浓度与温度共同影响光合速率，存在最适条件与限制因素。',
      '生命之基：光合作用制造有机物、释放 O₂，是生物圈能量流动与物质循环的起点。',
    ],
    question: '如果大棚里 CO₂ 浓度翻倍，光合速率会一直上升吗？',
    answer: '不会。CO₂ 浓度提高后，一开始光合速率会上升；但光照强度、温度、色素和酶的数量都会成为新的限制因素，达到 CO₂ 饱和点后速率就不再上升，浓度过高还可能抑制呼吸、伤害植物。',
    operation: '点击「再学一遍」回到学习目标，点击「回到封面」重新开始，点击「为课堂点赞」可累加点数并观看动态计数；按 R 键重新开始整课，按 F 键切换全屏。',
    transition: '本课到此结束，课后请按分层作业要求完成练习，并把今天的“光能 → 化学能”讲给家人听。',
  });
  return p;
}

/** 创建“光合作用：把阳光变成养分”互动课件模板项目（11 页，1920×1080） */
export function createPhotosynthesisTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildGoalsPage(),
    buildOverviewPage(),
    buildLightPage(),
    buildComparePage(),
    buildFactorPage(),
    buildLabPage(),
    buildAgriPage(),
    buildQuizPage(),
    buildTeachingPage(),
    buildSummaryPage(),
  ];

  // 内嵌素材：2 张原创 SVG 图示 + 3 段 WAV 提示音，全部为 data URL，随导出的离线 HTML 一起内嵌
  const assets: Asset[] = [
    svgAsset({ id: 'photo-asset-chloroplast', name: '叶绿体结构与光反应示意图.svg', svg: CHLOROPLAST_SVG, width: 800, height: 460 }),
    svgAsset({ id: 'photo-asset-greenhouse', name: '光合速率与农业大棚情境图.svg', svg: GREENHOUSE_SVG, width: 800, height: 344 }),
    chimeAsset({ id: 'photo-asset-chime', name: '课堂提示音.wav', variant: 'chime' }),
    chimeAsset({ id: 'photo-asset-success', name: '答对反馈音.wav', variant: 'success' }),
    chimeAsset({ id: 'photo-asset-click', name: '按钮点击音.wav', variant: 'click' }),
  ];

  const project = makeProject({
    name: '光合作用：把阳光变成养分',
    description: '高中生物必修一互动课件（11 页）：反应式拆解、光反应与暗反应四维对比、影响因素探究室、农业生产应用、随堂测验与分层作业，含内嵌 SVG 图示、提示音、8 类互动题型与条件分支判断，适合高一课堂投影互动。',
    templateId: 'photosynthesis',
    pages,
    assets,
    variables: vars(
      ['quiz_score', '0'],
      ['photo_stage', '0'],
      ['photo_light', '50'],
      ['photo_co2', '50'],
      ['photo_lab_quiz', ''],
      ['photo_agri_match', ''],
      ['photo_agri_sort', ''],
      ['photo_agri_blank', ''],
      ['photo_vote', ''],
      ['photo_flow', '0'],
      ['photo_likes', '0'],
      ['photo_sound', 'off'],
    ),
  });

  // 游戏化后处理：叶绿体能量工厂玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-blueprint', '蓝图解读员', '连续 2 题首次作答正确', 'book', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-inspect', '双线巡检员', '答错后在本题重试答对', 'layers', { kind: 'retryRecovery', count: 1 }),
      badge('badge-curve', '曲线读图师', '累计表现分达到 350', 'chartLine', { kind: 'scoreAtLeast', points: 350 }),
      badge('badge-tuner', '调参大师', '经验等级达到 Lv.2', 'flask', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-greenhouse', '大棚顾问', '3 题以上首答正确率 80%', 'leaf', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 3 }),
      badge('badge-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-nohint', '零提示学者', '4 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 4 }),
      badge('badge-cert', '光合认证', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-bio-1', '入职简报', 'bio-goals'),
      pathNode('lp-bio-2', '能量总览', 'bio-overview'),
      pathNode('lp-bio-3', '车间巡检', 'bio-light'),
      pathNode('lp-bio-4', '调参实验', 'photo-lab'),
      pathNode('lp-bio-5', '温室顾问', 'photo-agri'),
      pathNode('lp-bio-6', '资格认证', 'bio-quiz'),
      pathNode('lp-bio-7', '课堂小结', 'bio-summary'),
    ],
    chapters: {
      'bio-goals': { index: '01', total: '04', title: '入职简报', subtitle: '明确任务与能量工厂总览' },
      'bio-light': { index: '02', total: '04', title: '车间巡检', subtitle: '光反应与暗反应两条产线' },
      'photo-lab': { index: '03', total: '04', title: '调参实验室', subtitle: '探究影响光合作用的因素' },
      'bio-quiz': { index: '04', total: '04', title: '资格认证', subtitle: '随堂测验检验学习成果' },
    },
    transitions: {
      'bio-overview': 'slideLeft',
      'photo-compare': 'zoom',
      'bio-factor': 'slideLeft',
      'photo-agri': 'wipe',
      'photo-teaching': 'cube',
    },
    goalCard: {
      title: '目标：考取光合工程师认证',
      points: ['完成 3 个农业应用任务', '在探究室试出最佳条件', '随堂测验一次答对'],
      minutes: 35,
      rewardPreview: '光合工程师认证徽章',
    },
    hook: { text: '只有阳光，植物怎样造出养分？', x: 940, y: 950, width: 780, height: 48 },
  });
  return project;
}
