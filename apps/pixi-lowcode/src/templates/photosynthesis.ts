/**
 * 内置模板：光合作用：把阳光变成养分
 * 高中生物必修一互动课件，植物学手账 / 实验室标本视觉：
 * 深森林绿封面与小结、鼠尾草纸色内容页，万寿菊黄、叶绿与暖珊瑚点缀。
 *
 * 页面结构（共 30 页，1920×1080）：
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
  act, add, animate, btn, chart, codeBlock, effect, fillBlank, flip, group, hotspot, icon, img, interact,
  makeProject, matching, page, progress, quiz, richNotes, shape, slider, sortable, stepper, t, table, tabs,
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
    'bio-cover', '阳光入叶',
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
    text: '从一束光、一滴水，到一口呼吸——走进叶绿体，看植物如何把光能变成化学能，把阳光变成养分。本课共 30 页，大约 73 分钟，一起动手探究光合作用的每个环节。',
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
    id: 'cover-hint', x: 164, y: 912, width: 720, height: 34, text: '点击「开始学习」进入学习目标 · 共 30 页 · F 全屏 · 1 快速开始',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const num = pageNum('cover-num', '01 / 30', C.onDarkMuted);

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
      t({ id: 'photo-cover-sound-tip-text', name: '提示音说明文字', x: 58, y: 12, width: 232, height: 82, text: '单击开关叶片提示音，双击试听答对反馈音；按住按钮可查看缩放反馈。', style: { fontSize: 17, fontWeight: 500, color: C.ink, lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'photo-cover-sound-tip', name: '提示音说明卡（初始隐藏）', x: 1000, y: 572, width: 304, height: 104, visible: false },
  );
  const bgToast = t({
    id: 'photo-cover-bg-toast', x: 910, y: 914, width: 720, height: 34, text: '叶片提示已收起，点按钮或按数字键 1 继续探究。',
    visible: false,
    style: { fontSize: 19, fontWeight: 600, color: C.marigold, align: 'right', valign: 'middle' },
  });
  const footer = t({
    id: 'photo-cover-footer', x: 164, y: 1002, width: 1300, height: 28, text: '光合作用：把阳光变成养分 · 高中生物必修一互动课件 · 共 30 页',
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
    script: '同学们好！先看右侧这轮“太阳”和两片叶子。光合作用是地球上最重要的化学反应之一：它把光能变成化学能，也为几乎所有生物提供食物和氧气。本课共 30 页，大约 73 分钟，我们会一起完成反应式拆解、光反应与暗反应对比、影响因素探究、农业生产应用和随堂检测。请一位同学说说：你见过植物在阳光下“工作”的样子吗？随后点击「开始学习」，或按数字键 1 进入学习目标页；按 F 可以切换全屏演示。',
    goal: '用生活化的提问开场，点明“光能 → 化学能 → 有机物”的主线，并说明本课 30 页、约 73 分钟的结构。',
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
    'bio-goals', '光合目标',
    { type: 'gradient', color: '#F5F8F0', color2: '#EBF2E4', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const leafDeco = icon({
    id: 'goals-leaf', name: '装饰叶片', x: 1640, y: 190, width: 150, height: 150,
    icon: 'leaf', color: '#D3E2CD', strokeWidth: 1.6, rotation: 18,
  });
  const kicker = t({
    id: 'goals-kicker', x: 120, y: 102, width: 560, height: 40, text: '本课目标 · PHOTO GOALS',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('goals-num', '02 / 30', '#7A8C85');
  const title = t({
    id: 'goals-title', x: 120, y: 150, width: 1100, height: 92, text: '这节课，弄懂四个光合问题',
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
  const footer = pageFooter('photo-goals-footer', '光合作用：把阳光变成养分 · 02 / 30 · 学习目标');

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
  const num = pageNum('ov-num', '03 / 30', '#7A8C85');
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
  const footer = pageFooter('photo-ov-footer', '光合作用：把阳光变成养分 · 03 / 30 · 反应总览 · 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂（光能 · 叶绿体）');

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
  const num = pageNum('light-num', '04 / 30', '#7A8C85');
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
  const footer = pageFooter('photo-light-footer', '光合作用：把阳光变成养分 · 04 / 30 · 光反应与暗反应');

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
    script: '这一页用两张翻转卡片对比两个阶段。先请学生猜一猜“光反应”和“暗反应”分别发生在叶绿体的哪里，再翻卡片对答案答案：光反应在类囊体薄膜，需要光和色素，水光解产生 O₂、ATP 和 NADPH；暗反应在叶绿体基质，需要多种酶，完成 CO₂ 的固定和 C₃ 的还原。特别澄清一个常见误区：暗反应不是“晚上才进行”，它只是不直接需要光，但离不开光反应提供的 ATP 和 NADPH。最后齐读下方三条结论，帮助学生把“光能 → 化学能”的主线串起来。',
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
  const num = pageNum('photo-compare-num', '05 / 30', '#7A8C85');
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
  const footer = pageFooter('photo-compare-footer', '光合作用：把阳光变成养分 · 05 / 30 · 光反应与暗反应对比');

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
  const num = pageNum('factor-num', '06 / 30', '#7A8C85');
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
  const footer = pageFooter('photo-factor-footer', '光合作用：把阳光变成养分 · 06 / 30 · 影响光合作用的因素');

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
  const num = pageNum('photo-lab-num', '07 / 30', '#7A8C85');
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
  const footer = pageFooter('photo-lab-footer', '光合作用：把阳光变成养分 · 07 / 30 · 影响因素探究室');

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
  const num = pageNum('photo-agri-num', '08 / 30', '#7A8C85');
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
    correctText: '四组农艺配对全对！措施与原理一一对应。',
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
  const footer = pageFooter('photo-agri-footer', '光合作用：把阳光变成养分 · 08 / 30 · 光合作用与农业生产');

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
    'bio-quiz', '光合速测',
    { type: 'gradient', color: '#F7FAF2', color2: '#EDF4E7', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = t({
    id: 'quiz-kicker', x: 120, y: 98, width: 540, height: 40, text: '随堂速测 · PHOTO QUIZ',
    style: { fontSize: 22, fontWeight: 600, color: C.leaf, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('quiz-num', '09 / 30', '#7A8C85');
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
      t({ x: 110, y: 38, width: 380, height: 44, text: '解题看两步', style: { fontSize: 30, fontWeight: 700, color: C.marigoldInk, lineHeight: 1.4 } }),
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
  const footer = pageFooter('photo-quiz-footer', '光合作用：把阳光变成养分 · 09 / 30 · 随堂测验');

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
  const num = pageNum('photo-teach-num', '10 / 30', '#7A8C85');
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
  const cta = primaryBtn({ id: 'photo-teach-cta', name: '继续：分子探秘按钮', label: '继续：分子探秘', x: 696, y: 912, width: 360, height: 58, icon: 'arrowRight', iconPosition: 'right', fontSize: 25 });
  interact(cta, 'click', [act.goto('photo-ch5')]);
  const toggleBtn = ghostBtn({ id: 'photo-teach-toggle', name: '作业说明切换按钮', label: '作业说明', x: 1076, y: 912, width: 200, height: 58, icon: 'info', iconPosition: 'left', fontSize: 21 });
  interact(toggleBtn, 'click', [act.toggle('photo-teach-hw-tip', 'rise')]);
  const hint = t({
    id: 'photo-teach-hint', x: 1296, y: 924, width: 490, height: 34, text: '悬停作业卡可看说明，点「作业说明」可切换显示',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });
  const footer = pageFooter('photo-teach-footer', '光合作用：把阳光变成养分 · 10 / 30 · 教学流程与分层作业');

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
    script: '先带学生回顾顶部五步课堂流程：情境导入、反应拆解、过程对比、因素探究、应用检测。可以点击步骤条任意环节，右上角的“当前流程索引”会同步变化，方便老师强调每个环节对应的页面。接着说明三档分层作业：基础巩固为必做，能力提升为选做，拓展探究为挑战，同学们可以按掌握程度选择；把鼠标停在作业卡上会出现说明条，也可以点击底部「作业说明」切换显示。然后完成右侧小测：下列关于大棚增产措施的解释，正确的是——增施 CO₂ 气肥可提高暗反应速率；夜间升温会加快呼吸消耗、减少有机物积累，合理密植过密还会遮阴不通风。最后可以点「播放提示音」播放课堂铃声，双击播放答对反馈音；按 R 键重播整课，按 F 键切换全屏，或点击「返回封面」「继续：分子探秘」进入第五站拓展关卡。',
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
    transition: '流程和作业都清楚了，接下来进入第五站「分子探秘」，用三个小挑战把微观过程玩明白。',
  });
  return p;
}

// ---------------------------------------------------------------- 11 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'bio-summary', '光合复盘',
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
    id: 'sum-kicker', x: 120, y: 98, width: 560, height: 40, text: '光合复盘 · LEAF NOTES',
    style: { fontSize: 22, fontWeight: 600, color: C.marigold, letterSpacing: 4, valign: 'middle' },
  });
  const num = pageNum('sum-num', '30 / 30', C.onDarkMuted);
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
    id: 'photo-sum-footer', x: 120, y: 1002, width: 1680, height: 28, text: '光合作用：把阳光变成养分 · 本课共 30 页 · 约 73 分钟',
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

// ================================================================ 拓展页通用助手（11–29 页）

/** 新页页码角标：统一写 30 页分母，编号按页序传入 */
function extPageNum(id: string, index: number, color = '#7A8C85'): TextNode {
  return pageNum(id, `${String(index).padStart(2, '0')} / 30`, color);
}

/** 新页页脚：统一写 30 页分母与栏目名 */
function extFooter(id: string, index: number, label: string): TextNode {
  return pageFooter(id, `光合作用：把阳光变成养分 · ${String(index).padStart(2, '0')} / 30 · ${label}`);
}

/** 章节页眉标（深色底、万寿菊黄字母间距） */
function chapterKicker(id: string, text: string): TextNode {
  return t({
    id, x: 120, y: 136, width: 760, height: 44, text,
    style: { fontSize: 24, fontWeight: 600, color: C.marigold, letterSpacing: 5, valign: 'middle' },
  });
}

/** 新页底部导航：上一页按钮 + 继续下一页按钮（统一位置与交互） */
function extNav(input: { prefix: string; nextLabel: string; nextPageId: string; ctaWidth?: number; y?: number }): { prev: ButtonNode; cta: ButtonNode } {
  const y = input.y ?? 916;
  const prev = ghostBtn({ id: `${input.prefix}-prev`, name: '上一页按钮', label: '上一页', x: 120, y, width: 150, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  interact(prev, 'click', [act.prev()]);
  const cta = primaryBtn({ id: `${input.prefix}-cta`, name: `继续：${input.nextLabel}按钮`, label: input.nextLabel, x: 286, y, width: input.ctaWidth ?? 380, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 23 });
  interact(cta, 'click', [act.goto(input.nextPageId)]);
  return { prev, cta };
}

/** 初始隐藏的提示横幅：图标 + 标题 + 正文，用于通关或检查结果的临时弹出 */
function extBanner(input: {
  id: string; name: string; x: number; y: number; width: number; height: number;
  iconName: string; accent: string; bg: string; stroke: string;
  title: string; body: string; titleColor: string; bodyColor: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height, radius: 24, fill: { type: 'solid', color: input.bg }, stroke: { color: input.stroke, width: 2.5 }, shadow: cardShadow }),
      icon({ id: `${input.id}-icon`, name: `${input.name}图标`, x: 20, y: Math.round(input.height / 2) - 24, width: 48, height: 48, icon: input.iconName, color: input.accent, strokeWidth: 2.2, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
      t({ id: `${input.id}-title`, name: `${input.name}标题`, x: 84, y: 14, width: input.width - 106, height: 38, text: input.title, style: { fontSize: 25, fontWeight: 700, color: input.titleColor, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${input.id}-body`, name: `${input.name}正文`, x: 84, y: 54, width: input.width - 106, height: input.height - 66, text: input.body, style: { fontSize: 18, fontWeight: 400, color: input.bodyColor, lineHeight: 1.5, wrap: true } }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: false },
  );
}

/** 可切换的说明面板（含图标、标题、正文），默认叠放在同一位置，由按钮或分支控制显隐 */
function extPanel(input: {
  id: string; name: string; x: number; y: number; width: number; height: number; visible?: boolean;
  iconName: string; accent: string; tint: string; title: string; body: string;
  titleColor?: string; bodyColor?: string; stroke?: string;
}): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: `${input.name}底板`, x: 0, y: 0, width: input.width, height: input.height, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: input.stroke ?? C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: `${input.id}-icon`, name: `${input.name}图标`, x: 22, y: 20, width: 46, height: 46, icon: input.iconName, color: input.accent, strokeWidth: 2.1, background: { type: 'solid', color: input.tint }, radius: 14 }),
      t({ id: `${input.id}-title`, name: `${input.name}标题`, x: 82, y: 18, width: input.width - 104, height: 38, text: input.title, style: { fontSize: 24, fontWeight: 700, color: input.titleColor ?? C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${input.id}-body`, name: `${input.name}正文`, x: 82, y: 60, width: input.width - 104, height: input.height - 72, text: input.body, style: { fontSize: 19, fontWeight: 400, color: input.bodyColor ?? C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: input.width, height: input.height, visible: input.visible ?? false },
  );
}

// ---------------------------------------------------------------- 11 第五站 · 分子探秘（章节过场）

function buildChapter5Page(): Page {
  const p = page(
    'photo-ch5', '第五站 · 分子探秘',
    { type: 'gradient', color: C.forestDeep, color2: '#1A5A3C', angle: 135 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  // 背景装饰：光晕、太阳与两片漂浮叶
  const halo = shape('ellipse', {
    id: 'p11-halo', name: '光晕装饰', x: 1180, y: 110, width: 560, height: 560,
    fill: { type: 'solid', color: C.marigold, opacity: 0.1 },
  });
  const sun = icon({ id: 'p11-sun', name: '装饰太阳', x: 1290, y: 146, width: 316, height: 316, icon: 'sun', color: C.marigold, strokeWidth: 1.5, opacity: 0.9 });
  const leafA = icon({ id: 'p11-leaf-a', name: '漂浮叶片 · 大', x: 1560, y: 560, width: 224, height: 224, icon: 'leaf', color: C.mint, strokeWidth: 1.8, rotation: 16 });
  const leafB = icon({ id: 'p11-leaf-b', name: '漂浮叶片 · 小', x: 1180, y: 704, width: 140, height: 140, icon: 'leaf', color: C.leaf, strokeWidth: 2, rotation: -20 });

  const kicker = chapterKicker('p11-kicker', 'CHAPTER 05 · 分子探秘');
  const num = extPageNum('p11-num', 11, C.onDarkMuted);
  const bigIndex = t({
    id: 'p11-index', name: '章节大序号', x: 118, y: 180, width: 420, height: 208, text: '05', opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.marigold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p11-title', name: '章节标题', x: 120, y: 398, width: 780, height: 122, text: '分子探秘',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p11-rule', name: '标题引导线', x: 126, y: 544, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.marigold } });
  const subtitle = t({
    id: 'p11-sub', name: '章节副标题', x: 200, y: 520, width: 760, height: 54, text: '走进叶绿体，追踪光与电的旅程',
    style: { fontSize: 32, fontWeight: 600, color: C.marigold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p11-desc', name: '章节导语', x: 124, y: 598, width: 730, height: 96,
    text: '上一站我们看懂了“是什么”；这一站把镜头拉近：认色素、追电子、数产物，用三个小挑战把微观过程玩明白。',
    style: { fontSize: 23, fontWeight: 400, color: '#CFE3D7', lineHeight: 1.75, wrap: true },
  });

  // 右侧任务卡
  const mission = group(
    [
      shape('roundRect', { id: 'p11-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 720, height: 360, radius: 30, fill: { type: 'solid', color: C.forestSoft }, stroke: { color: C.leaf, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p11-mission-icon', name: '章节任务图标', x: 30, y: 28, width: 56, height: 56, icon: 'target', color: C.marigold, strokeWidth: 2.1, background: { type: 'solid', color: '#1B6B4C' }, radius: 16 }),
      t({ id: 'p11-mission-title', name: '章节任务标题', x: 104, y: 32, width: 520, height: 48, text: '本章任务 · 三项探究', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p11-mission-body', name: '章节任务正文', x: 34, y: 108, width: 652, height: 220, text: '① 认全四种光合色素，说出它们吸收哪种光；\n② 追踪光反应：光能怎样变成 ATP 与 NADPH；\n③ 完成「打地鼠数数」与「产物归位」两个小游戏。', style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 2.0, wrap: true } }),
    ],
    { id: 'p11-mission', name: '本关任务卡', x: 1060, y: 300, width: 720, height: 360 },
  );

  // 三个关键词热点：先看大意，再选路线
  const hsPigment = hotspot({
    id: 'p11-hs-pigment', name: '热点 · 光合色素', x: 148, y: 760, width: 48, height: 48,
    label: '光合色素', labelColor: C.onDark, labelPosition: 'right', color: C.marigold, pulse: true, tipWidth: 340,
    tip: '叶绿体中的色素包括叶绿素 a、叶绿素 b、胡萝卜素和叶黄素，它们负责吸收、传递和转换光能。',
  });
  const hsElectron = hotspot({
    id: 'p11-hs-electron', name: '热点 · 电子传递', x: 420, y: 760, width: 48, height: 48,
    label: '电子传递', labelColor: C.onDark, labelPosition: 'right', color: C.leafLight, pulse: true, tipWidth: 340,
    tip: '光能激发色素中的电子，电子沿类囊体薄膜上的传递链转移，释放的能量用于合成 ATP 和 NADPH。',
  });
  const hsProduct = hotspot({
    id: 'p11-hs-product', name: '热点 · O₂ 与糖', x: 692, y: 760, width: 48, height: 48,
    label: 'O₂ 与糖', labelColor: C.onDark, labelPosition: 'right', color: C.coral, pulse: true, tipWidth: 340,
    tip: '水光解产生 O₂；暗反应把 CO₂ 固定并还原成糖类。数一数反应式里的系数，就是下一个小游戏的答案。',
  });

  const cta = btn({
    id: 'p11-cta', name: '开始探秘：色素与光谱按钮', x: 120, y: 862, width: 420, height: 70,
    label: '开始探秘：色素与光谱', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 27, fontWeight: 700, radius: 35, borderColor: C.marigold, paddingX: 30 },
  });
  interact(cta, 'click', [act.goto('photo-pigment')]);
  const skip = btn({
    id: 'p11-skip', name: '直接去闯关按钮', x: 566, y: 868, width: 320, height: 58,
    label: '直接去闯关：打地鼠', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.leaf, borderWidth: 2, paddingX: 20 },
  });
  interact(skip, 'click', [act.goto('photo-whack')]);
  const hint = t({
    id: 'p11-hint', x: 916, y: 880, width: 720, height: 34, text: '点三处探秘热点先看要点，再选光合路线出发。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = extFooter('p11-footer', 11, '第五站 · 分子探秘（章节过场）');

  add(p, halo, sun, leafA, leafB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, mission, hsPigment, hsElectron, hsProduct, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 340, duration: 640 });
  animate(hsPigment, 'pop', { startMode: 'delay', delay: 620 });
  animate(hsElectron, 'pop', { startMode: 'delay', delay: 680 });
  animate(hsProduct, 'pop', { startMode: 'delay', delay: 740 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 700 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(sun, 'spinLoop', { startMode: 'delay', delay: 0, duration: 64000, easing: 'linear' });
  animate(leafA, 'float', { startMode: 'delay', delay: 260, duration: 5600 });
  animate(leafB, 'sway', { startMode: 'delay', delay: 420, duration: 6400 });
  animate(cta, 'pop', { trigger: 'click', duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '同学们，欢迎来到第五站“分子探秘”。前面我们把光合作用当成一个整体来认识，现在要把镜头推近到叶绿体内部：先认一认四种光合色素，看看它们各自喜欢吸收什么颜色的光；再沿着类囊体薄膜追踪电子，弄明白光能怎样变成 ATP 和 NADPH；最后用「打地鼠数数」和「产物归位」两个小游戏检验自己。先请两位同学分别点击左下方的“光合色素”和“电子传递”热点，各读一句提示；想直接挑战的同学可以点右侧「直接去闯关：打地鼠」，也可以点「开始探秘：色素与光谱」按顺序学习。',
    goal: '明确第五站的三项任务，建立“色素 → 光能 → 电子 → ATP 与 NADPH”的微观主线，并知道接下来有两个小游戏检验。',
    points: [
      '本关主线：认色素、追电子、数产物，三个环节层层递进。',
      '光合色素包括叶绿素 a、叶绿素 b、胡萝卜素和叶黄素，负责吸收、传递和转换光能。',
      '光能激发电子，电子沿类囊体薄膜上的传递链转移，驱动 ATP 与 NADPH 的合成。',
      '水光解产生 O₂，暗反应把 CO₂ 固定并还原成糖类，反应式的系数藏着下一关的答案。',
    ],
    question: '如果叶绿体里没有色素，植物还能把光能变成化学能吗？',
    answer: '不能。色素负责吸收光能并把能量传递给电子；没有色素，光能就无从捕获，后面的电子传递和 ATP、NADPH 的合成都无法进行。',
    operation: '单击左下三个圆形热点查看关键词提示；单击「开始探秘：色素与光谱」进入第 12 页，或单击「直接去闯关：打地鼠」跳到第 14 页；按 F 切换全屏。',
    transition: '先跟着第一件任务出发，去认识四位“追光者”——光合色素。',
  });
  return p;
}

// ---------------------------------------------------------------- 12 色素与吸收光谱

function buildPigmentPage(): Page {
  const p = page(
    'photo-pigment', '色素与吸收光谱',
    { type: 'gradient', color: '#F6FAF1', color2: '#E8F2E2', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p12-kicker', '微观探秘 · PIGMENTS & LIGHT');
  const num = extPageNum('p12-num', 12);
  const title = t({
    id: 'p12-title', x: 120, y: 136, width: 1400, height: 86, text: '四位“追光者”：光合色素与吸收光谱',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p12-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '点击色谱带上的四个热点认识它们的“脾气”；再切换光源，看叶绿素对不同色光的吸收差异。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：纸层析色谱带（四条色带 + 说明）
  const bands = [
    { id: 'p12-band-1', y: 64, color: '#F59E0B', label: '胡萝卜素' },
    { id: 'p12-band-2', y: 134, color: '#F0C64B', label: '叶黄素' },
    { id: 'p12-band-3', y: 204, color: '#2F9E7A', label: '叶绿素 a' },
    { id: 'p12-band-4', y: 274, color: '#7CB65A', label: '叶绿素 b' },
  ];
  const strip = group(
    [
      shape('roundRect', { id: 'p12-strip-bg', name: '色谱带底板', x: 0, y: 0, width: 540, height: 424, radius: 24, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'p12-strip-title', name: '色谱带标题', x: 24, y: 14, width: 430, height: 34, text: '纸层析色谱带 · 自上而下', style: { fontSize: 20, fontWeight: 700, color: C.leafDark, valign: 'middle' } }),
      ...bands.map((band) => shape('roundRect', { id: band.id, name: `色带 · ${band.label}`, x: 24, y: band.y, width: 492, height: 56, radius: 16, fill: { type: 'solid', color: band.color } })),
      t({ id: 'p12-strip-caption', name: '色谱带说明', x: 24, y: 346, width: 492, height: 66, text: '扩散最快的是胡萝卜素（橙黄），最慢的是叶绿素 b（黄绿）；含量最多的是叶绿素 a。', style: { fontSize: 16, fontWeight: 500, color: C.muted, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p12-strip', name: '纸层析色谱带', x: 150, y: 300, width: 540, height: 424 },
  );

  // 四个色素热点，与四条色带一一对齐
  const hotspots = [
    hotspot({ id: 'p12-hs-car', name: '热点 · 胡萝卜素', x: 546, y: 368, width: 44, height: 44, label: '胡萝卜素', labelColor: C.marigoldInk, labelPosition: 'right', color: '#F59E0B', pulse: true, tipWidth: 330, tip: '橙黄色，扩散最快；主要吸收蓝紫光，对红光吸收很少，还能保护叶绿素免受强光伤害。' }),
    hotspot({ id: 'p12-hs-lutein', name: '热点 · 叶黄素', x: 546, y: 438, width: 44, height: 44, label: '叶黄素', labelColor: C.marigoldInk, labelPosition: 'right', color: '#F0C64B', pulse: true, tipWidth: 330, tip: '黄色，扩散速度仅次于胡萝卜素；同样主要吸收蓝紫光，是类胡萝卜素家族的重要成员。' }),
    hotspot({ id: 'p12-hs-chla', name: '热点 · 叶绿素 a', x: 546, y: 508, width: 44, height: 44, label: '叶绿素 a', labelColor: C.forest, labelPosition: 'right', color: C.leaf, pulse: true, tipWidth: 330, tip: '蓝绿色，含量最多；在蓝紫光和红光区各有一个吸收峰，是光反应中直接参与光能转换的核心色素。' }),
    hotspot({ id: 'p12-hs-chlb', name: '热点 · 叶绿素 b', x: 546, y: 578, width: 44, height: 44, label: '叶绿素 b', labelColor: C.forest, labelPosition: 'right', color: '#7CB65A', pulse: true, tipWidth: 330, tip: '黄绿色，扩散最慢；吸收蓝紫光与红光，吸收峰与叶绿素 a 略有不同，二者配合扩大吸收范围。' }),
  ];

  // 右上：吸收光谱柱状图
  const spectrum = chart({
    id: 'p12-spectrum', name: '色素吸收光谱柱状图', x: 840, y: 286, width: 960, height: 360,
    chartType: 'bar', title: '四种色光下的相对吸收量（示意）',
    categories: ['蓝紫光', '绿光', '黄橙光', '红光'],
    series: [
      { name: '叶绿素 a', values: [0.95, 0.16, 0.22, 0.86], color: C.leaf },
      { name: '叶绿素 b', values: [0.78, 0.2, 0.33, 0.58], color: '#7CB65A' },
      { name: '类胡萝卜素', values: [0.86, 0.3, 0.24, 0.1], color: '#F0B429' },
    ],
    options: {
      showLegend: true, showValues: false, showGrid: true, showAxis: true, yMin: 0, yMax: 1, smooth: false,
      fontSize: 15, titleSize: 21, titleColor: C.forest, textColor: '#4E615A',
      axisColor: '#A9BFB4', gridColor: '#DDE8DA', background: C.cream, radius: 24, padding: 22, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 右中：三个光源切换按钮
  const lightBtnStyle = {
    background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 21, fontWeight: 700,
    radius: 27, borderColor: C.forest, paddingX: 16,
  };
  const btnWhite = btn({ id: 'p12-btn-white', name: '切换光源 · 白光', x: 840, y: 670, width: 200, height: 54, label: '白光照射', icon: 'sun', hoverEffect: 'lift', style: lightBtnStyle });
  const btnGreen = btn({ id: 'p12-btn-green', name: '切换光源 · 绿光', x: 1056, y: 670, width: 200, height: 54, label: '绿光照射', icon: 'leaf', hoverEffect: 'lift', style: { ...lightBtnStyle, background: '#3E8E5A', hoverBackground: '#4DA36B' } });
  const btnRed = btn({ id: 'p12-btn-red', name: '切换光源 · 红光', x: 1272, y: 670, width: 200, height: 54, label: '红光照射', icon: 'zap', hoverEffect: 'lift', style: { ...lightBtnStyle, background: '#C2563A', hoverBackground: '#D96A45' } });
  const lightHint = t({
    id: 'p12-light-hint', x: 1496, y: 682, width: 304, height: 30, text: '切换光源，看看哪种光更“高效”', style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  // 右下：三张叠放的光源说明面板
  const panelSpecs = [
    { id: 'p12-panel-white', iconName: 'sun', accent: '#C98A12', tint: '#FBF0D3', title: '白光：七色齐全，叶片为啥是绿的？', body: '白光包含各种色光：叶绿素大量吸收蓝紫光和红光，对绿光吸收最少，绿光被反射出来，所以叶片看上去是绿色的。', visible: true },
    { id: 'p12-panel-green', iconName: 'leaf', accent: C.leaf, tint: '#E2F2EA', title: '绿光：光合的“低效光”', body: '叶绿素几乎不吸收绿光。用绿光照射时，色素吸收的光能最少，光合速率明显偏低——这就是“绿色植物反而不爱绿光”的原因。', visible: false },
    { id: 'p12-panel-red', iconName: 'zap', accent: '#D96A45', tint: '#FDE8DF', title: '红蓝光：高效补光组合', body: '红光和蓝紫光被色素大量吸收。温室补光灯、组培灯常选红蓝组合，用更少的电换来更高的光合速率。', visible: false },
  ];
  const panels = panelSpecs.map((spec) => extPanel({
    id: spec.id, name: `光源说明 · ${spec.title}`, x: 840, y: 740, width: 960, height: 156, visible: spec.visible,
    iconName: spec.iconName, accent: spec.accent, tint: spec.tint, title: spec.title, body: spec.body,
  }));
  const panelIds = panelSpecs.map((spec) => spec.id);
  const switchPanel = (target: string): Action[] => [
    act.audio('photo-asset-click', false),
    ...panelIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'fade'),
  ];
  interact(btnWhite, 'click', switchPanel('p12-panel-white'));
  interact(btnGreen, 'click', switchPanel('p12-panel-green'));
  interact(btnRed, 'click', switchPanel('p12-panel-red'));
  [btnWhite, btnGreen, btnRed].forEach((item) => animate(item, 'pop', { trigger: 'click', duration: 360 }));

  const leafDeco = icon({ id: 'p12-leaf', name: '装饰叶片', x: 1724, y: 158, width: 76, height: 76, icon: 'leaf', color: '#CFE0C9', strokeWidth: 1.6, rotation: 18 });

  const { prev, cta } = extNav({ prefix: 'p12', nextLabel: '继续：光反应微观', nextPageId: 'photo-thylakoid' });
  const hint = t({
    id: 'p12-hint', x: 700, y: 928, width: 600, height: 34, text: '点热点认识四种色素；切换光源面板，比较三种光照下的光合效率。', style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p12-footer', 12, '色素与吸收光谱');

  add(p, kicker, num, title, sub, strip, ...hotspots, spectrum, btnWhite, btnGreen, btnRed, lightHint, ...panels, leafDeco, prev, cta, hint, footer);

  // 页面级交互：数字键 1 / 2 / 3 切换光源面板，进入时复位为白光
  interact(p, 'pageEnter', [
    act.show('p12-panel-white', 'none'),
    act.hide('p12-panel-green', 'none'),
    act.hide('p12-panel-red', 'none'),
  ]);
  interact(p, 'keyDown', switchPanel('p12-panel-white'), { key: '1' });
  interact(p, 'keyDown', switchPanel('p12-panel-green'), { key: '2' });
  interact(p, 'keyDown', switchPanel('p12-panel-red'), { key: '3' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(strip, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 620 });
  animate(spectrum, 'chartReveal', { startMode: 'delay', delay: 300, duration: 1100 });
  hotspots.forEach((item, i) => animate(item, 'pop', { startMode: 'delay', delay: 420 + i * 70 }));
  animate(btnWhite, 'riseIn', { startMode: 'delay', delay: 560 });
  animate(btnGreen, 'riseIn', { startMode: 'delay', delay: 610 });
  animate(btnRed, 'riseIn', { startMode: 'delay', delay: 660 });
  animate(lightHint, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(panels[0], 'riseIn', { startMode: 'delay', delay: 720, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '先看左边这条纸层析色谱带：从上往下依次是胡萝卜素（橙黄）、叶黄素（黄）、叶绿素 a（蓝绿）、叶绿素 b（黄绿），扩散最快的是胡萝卜素，含量最多的是叶绿素 a。请四位同学依次点击色带上的热点，读出每个色素的特点。再看右上角的吸收光谱柱状图：三种色素在蓝紫光区吸收都很强，在绿光区吸收都很弱；叶绿素 a 与 b 在红光区也有明显吸收峰。接着点「白光照射」「绿光照射」「红光照射」三个按钮（或按数字键 1、2、3）：白光下叶片显绿，是因为绿光被反射；绿光照射时光合速率最低；红蓝光吸收最多，所以温室补光灯常选红蓝组合。',
    goal: '认识叶绿体中四种光合色素的颜色与层析顺序，读懂吸收光谱，理解“叶片呈绿色”和“红蓝补光”的原理。',
    points: [
      '色素组成：叶绿素 a（蓝绿）、叶绿素 b（黄绿）、胡萝卜素（橙黄）、叶黄素（黄），前两者含量更多。',
      '吸收特点：叶绿素主要吸收蓝紫光和红光，对绿光吸收最少；类胡萝卜素主要吸收蓝紫光。',
      '叶片呈绿色的原因：绿光被反射（透射）出来，而不是被大量吸收。',
      '生产应用：红蓝光是光合的高效光，温室和组培常用红蓝组合补光灯。',
    ],
    question: '为什么用绿光照射植物，光合速率反而最低？',
    answer: '叶绿素对绿光的吸收最少，大部分绿光被反射或透射出去，色素捕获到的光能最少，所以光反应弱、光合速率低。',
    operation: '点击色谱带上的四个圆形热点查看色素特点；点击「白光照射」「绿光照射」「红光照射」按钮或按数字键 1 / 2 / 3 切换说明面板；按 F 切换全屏。',
    transition: '认识了“追光者”，我们走进类囊体薄膜，看光能被捕获后电子怎样流动。',
  });
  return p;
}

// ---------------------------------------------------------------- 13 光反应微观流水线

function buildThylakoidPage(): Page {
  const p = page(
    'photo-thylakoid', '光反应微观流水线',
    { type: 'gradient', color: '#F2F8F3', color2: '#E4F0E7', angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p13-kicker', '光反应微观 · INSIDE THE THYLAKOID');
  const num = extPageNum('p13-num', 13);
  const title = t({
    id: 'p13-title', x: 120, y: 136, width: 1400, height: 86, text: '光反应微观：类囊体上的能量流水线',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p13-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '点击四步步骤条切换环节，再点「解读当前环节」看这一步到底发生了什么；两个热点带你认结构。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  const image = img({
    id: 'p13-img', name: '叶绿体结构与光反应示意图', x: 120, y: 282, width: 780, height: 448,
    assetId: 'photo-asset-chloroplast', fit: 'contain', radius: 22,
    alt: '叶绿体结构与光反应示意图：基粒中类囊体薄膜堆叠，色素吸收光能，水光解产生 O₂，同时生成 ATP 与 NADPH 供基质中的暗反应还原 CO₂',
    border: { color: '#FFFFFF', width: 0 }, shadow: cardShadow,
  });
  const hsThylakoid = hotspot({
    id: 'p13-hs-thy', name: '热点 · 类囊体薄膜', x: 330, y: 468, width: 44, height: 44,
    label: '类囊体薄膜', labelColor: C.forest, labelPosition: 'top', color: C.forest, pulse: true, tipWidth: 320,
    tip: '类囊体薄膜上分布着色素、电子传递链和 ATP 合酶，是光反应的场所。',
  });
  const hsStroma = hotspot({
    id: 'p13-hs-stroma', name: '热点 · 叶绿体基质', x: 552, y: 586, width: 44, height: 44,
    label: '叶绿体基质', labelColor: C.forest, labelPosition: 'right', color: C.leaf, pulse: true, tipWidth: 320,
    tip: '叶绿体基质是暗反应的场所：CO₂ 在这里被固定为 C₃，再还原成糖类。',
  });

  // 左下：易错提醒卡（可切换显示）
  const note = group(
    [
      shape('roundRect', { id: 'p13-note-bg', name: '易错提醒底板', x: 0, y: 0, width: 780, height: 146, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p13-note-icon', name: '易错提醒图标', x: 22, y: 22, width: 46, height: 46, icon: 'warning', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p13-note-title', name: '易错提醒标题', x: 82, y: 20, width: 600, height: 36, text: '易错提醒 · 别把产物张冠李戴', style: { fontSize: 24, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p13-note-body', name: '易错提醒正文', x: 82, y: 62, width: 676, height: 74, text: 'O₂ 来自水的光解，不是 CO₂；NADPH 既是还原剂也携带能量；ATP 在光反应生成、在暗反应消耗。', style: { fontSize: 19, fontWeight: 400, color: '#56431D', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p13-note', name: '易错提醒卡', x: 120, y: 746, width: 780, height: 146 },
  );

  // 右：四步步骤条 + 动态状态 + 解读按钮
  const etcStepper = stepper({
    id: 'p13-stepper', name: '光反应四步步骤条', x: 940, y: 282, width: 860, height: 188,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_etc_step',
    steps: [
      { id: 'p13-step-1', title: '光能捕获', desc: '色素吸收蓝紫光与红光', icon: 'sun' },
      { id: 'p13-step-2', title: '水的光解', desc: 'H₂O 分解，释放 O₂ 与 H⁺', icon: 'zap' },
      { id: 'p13-step-3', title: '电子传递', desc: '电子沿传递链逐级“下坡”', icon: 'share' },
      { id: 'p13-step-4', title: '合成同化力', desc: '生成 ATP 与 NADPH', icon: 'refresh' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 19, descSize: 13, radius: 16,
    },
    shadow: cardShadow,
  });
  const status = t({
    id: 'p13-status', x: 940, y: 480, width: 568, height: 44,
    text: `当前环节：{{photo_etc_step == "0" ? "① 光能捕获" : photo_etc_step == "1" ? "② 水的光解" : photo_etc_step == "2" ? "③ 电子传递" : "④ 合成 ATP 与 NADPH"}}`,
    style: { fontSize: 18, fontWeight: 600, color: C.body, valign: 'middle' },
  });
  const analyzeBtn = btn({
    id: 'p13-analyze', name: '解读当前环节按钮', x: 1520, y: 476, width: 280, height: 54,
    label: '解读当前环节', icon: 'search', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.forest, paddingX: 18 },
  });

  // 四张叠放的环节解读卡，由「解读当前环节」按 photo_etc_step 分支切换
  const stepSpecs = [
    { id: 'p13-detail-0', iconName: 'sun', accent: '#C98A12', tint: '#FBF0D3', title: '① 光能捕获：色素被“点亮”', body: '叶绿素 a、叶绿素 b 与类胡萝卜素吸收蓝紫光和红光，电子吸收能量后激发跃迁，光能转化成电子的活跃化学能。', visible: true },
    { id: 'p13-detail-1', iconName: 'zap', accent: C.leaf, tint: '#E2F2EA', title: '② 水的光解：O₂ 从这里来', body: '在类囊体腔一侧，水在光下分解为 H⁺、电子和 O₂：2H₂O → 4H⁺ + 4e⁻ + O₂。释放的 O₂ 经气孔排出，H⁺ 留在腔内。', visible: false },
    { id: 'p13-detail-2', iconName: 'share', accent: '#2F6FA8', tint: '#E4EEF9', title: '③ 电子传递：给 H⁺ 泵“充电”', body: '激发电子沿类囊体薄膜上的电子传递链逐级传递，释放的能量把 H⁺ 从基质泵进类囊体腔，形成跨膜的 H⁺ 浓度梯度。', visible: false },
    { id: 'p13-detail-3', iconName: 'refresh', accent: '#D96A45', tint: '#FDE8DF', title: '④ 合成同化力：ATP 与 NADPH', body: 'H⁺ 顺浓度梯度经 ATP 合酶回流，驱动 ADP 与 Pi 合成 ATP；NADP⁺ 接受电子和 H⁺ 生成 NADPH，一起送进基质供暗反应使用。', visible: false },
  ];
  const details = stepSpecs.map((spec) => extPanel({
    id: spec.id, name: `环节解读 · ${spec.title.slice(0, 8)}`, x: 940, y: 556, width: 860, height: 246, visible: spec.visible,
    iconName: spec.iconName, accent: spec.accent, tint: spec.tint, title: spec.title, body: spec.body,
  }));
  const detailIds = stepSpecs.map((spec) => spec.id);
  const showDetail = (target: string): Action[] => [
    ...detailIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'rise'),
  ];
  interact(analyzeBtn, 'click', [
    act.audio('photo-asset-click', false),
    act.branch(when('photo_etc_step', 'eq', '0'), showDetail(detailIds[0]), [
      act.branch(when('photo_etc_step', 'eq', '1'), showDetail(detailIds[1]), [
        act.branch(when('photo_etc_step', 'eq', '2'), showDetail(detailIds[2]), showDetail(detailIds[3])),
      ]),
    ]),
  ]);
  animate(analyzeBtn, 'pop', { trigger: 'click', duration: 360 });

  const noteToggle = ghostBtn({ id: 'p13-note-toggle', name: '易错提醒显隐按钮', label: '易错提醒', x: 700, y: 916, width: 230, height: 54, icon: 'info', iconPosition: 'left', fontSize: 21 });
  interact(noteToggle, 'click', [act.audio('photo-asset-click', false), act.toggle('p13-note', 'fade')]);
  animate(noteToggle, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p13', nextLabel: '挑战：打地鼠数数', nextPageId: 'photo-whack' });
  const hint = t({
    id: 'p13-hint', x: 960, y: 926, width: 560, height: 34, text: '点步骤条选环节，再点「解读当前环节」看讲解；按 F 全屏。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p13-footer', 13, '光反应微观流水线');

  add(p, kicker, num, title, sub, image, hsThylakoid, hsStroma, note, etcStepper, status, analyzeBtn, ...details, noteToggle, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('photo_etc_step', '0'),
    act.show('p13-detail-0', 'none'),
    act.hide('p13-detail-1', 'none'),
    act.hide('p13-detail-2', 'none'),
    act.hide('p13-detail-3', 'none'),
    act.show('p13-note', 'none'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.setVar('photo_etc_step', '0')], { key: '1' });
  interact(p, 'keyDown', [act.setVar('photo_etc_step', '1')], { key: '2' });
  interact(p, 'keyDown', [act.setVar('photo_etc_step', '2')], { key: '3' });
  interact(p, 'keyDown', [act.setVar('photo_etc_step', '3')], { key: '4' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(image, 'zoomIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(hsThylakoid, 'pop', { startMode: 'delay', delay: 460 });
  animate(hsStroma, 'pop', { startMode: 'delay', delay: 520 });
  animate(etcStepper, 'slideInRight', { startMode: 'delay', delay: 260, duration: 620 });
  animate(status, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(analyzeBtn, 'zoomIn', { startMode: 'delay', delay: 560 });
  animate(details[0], 'riseIn', { startMode: 'delay', delay: 600, duration: 560 });
  animate(note, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(noteToggle, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页把光反应拆成四步。先请学生看左侧示意图，点击两个热点：类囊体薄膜是光反应的场所，叶绿体基质是暗反应的场所。再点右侧步骤条，从第 0 步到第 3 步依次切换，每选一步就点「解读当前环节」：①色素吸收蓝紫光和红光，把电子激发；②水在光下分解，放出 O₂ 和 H⁺；③电子沿传递链转移，能量把 H⁺ 泵进类囊体腔；④H⁺ 经 ATP 合酶回流合成 ATP，NADP⁺ 接受电子生成 NADPH。可以按数字键 1–4 快速切换步骤。最后带读左下“易错提醒”：O₂ 来自水的光解，不是 CO₂；按「易错提醒」按钮可以把提醒卡收起，方便提问。',
    goal: '能按顺序说出光反应的四步过程，理解光能如何转化成 ATP 与 NADPH 中的活跃化学能，并纠正 O₂ 来源的常见错误。',
    points: [
      '光能捕获：色素吸收蓝紫光与红光，电子被激发跃迁。',
      '水的光解：2H₂O → 4H⁺ + 4e⁻ + O₂，O₂ 来自水而不是 CO₂。',
      '电子传递：电子沿类囊体薄膜传递链逐级传递，能量用于形成 H⁺ 浓度梯度。',
      '合成同化力：H⁺ 经 ATP 合酶回流合成 ATP，NADP⁺ 接受电子生成 NADPH。',
    ],
    question: '如果突然停止光照，ATP 和 NADPH 的生成会怎样变化？暗反应会受到什么影响？',
    answer: '停止光照后，电子失去激发来源，电子传递和 H⁺ 浓度梯度很快消失，ATP 与 NADPH 的生成停止；暗反应因缺少能量和还原剂，C₃ 的还原受阻，也会随之停止。',
    operation: '点击右侧四步步骤条切换环节，动态状态会显示当前环节；点击「解读当前环节」查看该步讲解；点击左侧示意图上的两个热点认识结构；点击「易错提醒」可收起或显示提醒卡；按数字键 1–4 快速切换步骤，按 F 切换全屏。',
    transition: '微观过程看清楚了，轮到同学们上手检验——去玩「打地鼠数数」，用系数说话！',
  });
  return p;
}

// ---------------------------------------------------------------- 14 打地鼠数数挑战（小游戏）

function buildWhackPage(): Page {
  const p = page(
    'photo-whack', '产氧敲击关',
    { type: 'gradient', color: '#F4F9EF', color2: '#E6F2E0', angle: 160 },
    { type: 'zoom', duration: 460, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p14-kicker', '光合敲击 · O₂ COUNT');
  const num = extPageNum('p14-num', 14);
  const title = t({
    id: 'p14-title', x: 120, y: 136, width: 1460, height: 86, text: '打地鼠数数：6CO₂ + 6H₂O 能放出几分子 O₂？',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p14-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '算一算、敲一敲：算式的结果是几，就敲几只地鼠。每敲一只，左侧计数会加 1，敲满即通关！',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：题面与计数面板
  const cardBg = shape('roundRect', { id: 'p14-card-bg', name: '题面底板', x: 120, y: 280, width: 540, height: 600, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const badgeText = t({
    id: 'p14-badge', name: '关卡徽标', x: 150, y: 304, width: 250, height: 36, text: '敲击关卡 · 数氧气',
    background: { type: 'solid', color: C.note }, radius: 18, padding: 4,
    style: { fontSize: 18, fontWeight: 700, color: C.marigoldInk, align: 'center', valign: 'middle' },
  });
  const eqReactant = t({
    id: 'p14-eq-reactant', name: '反应式 · 反应物', x: 150, y: 356, width: 480, height: 56, text: '6CO₂ + 6H₂O',
    style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 700, color: C.forest, align: 'center', valign: 'middle', lineHeight: 1.2 },
  });
  const eqProduct = t({
    id: 'p14-eq-product', name: '反应式 · 产物与问号', x: 150, y: 416, width: 480, height: 56, text: '→ C₆H₁₂O₆ + ? O₂',
    style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 700, color: C.forest, align: 'center', valign: 'middle', lineHeight: 1.2 },
  });
  const eqCond = t({
    id: 'p14-eq-cond', name: '反应条件', x: 150, y: 478, width: 480, height: 28, text: '（条件：光能 · 叶绿体）',
    style: { fontSize: 18, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle' },
  });
  const ask = t({
    id: 'p14-ask', name: '题目', x: 150, y: 514, width: 480, height: 66, text: '问：生成几分子 O₂？生成几分子，就敲几只地鼠。',
    style: { fontSize: 22, fontWeight: 600, color: C.body, align: 'center', valign: 'middle', lineHeight: 1.45, wrap: true },
  });
  const counter = t({
    id: 'p14-counter', name: '已敲击动态计数', x: 150, y: 594, width: 480, height: 56,
    text: '已敲击 {{photo_whack_hits}} / 6 只',
    background: { type: 'solid', color: C.note }, radius: 16, padding: 4,
    style: { fontSize: 30, fontWeight: 800, color: C.forest, align: 'center', valign: 'middle' },
  });
  const stateText = t({
    id: 'p14-state', name: '通关状态动态提示', x: 150, y: 658, width: 480, height: 34,
    text: `{{photo_whack_hits == "6" ? "达标！6 分子 O₂ 全敲齐" : "继续敲，别漏了 O₂"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.leafDark, align: 'center', valign: 'middle' },
  });

  const resetBtn = btn({
    id: 'p14-reset', name: '重新开始按钮', x: 150, y: 716, width: 210, height: 54,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.marigold, paddingX: 18 },
  });
  const tipBtn = ghostBtn({ id: 'p14-tip-btn', name: '看提示按钮', label: '看提示', x: 374, y: 716, width: 176, height: 54, icon: 'lightbulb', iconPosition: 'left', fontSize: 20 });

  const tipCard = group(
    [
      shape('roundRect', { id: 'p14-tip-bg', name: '配平提示底板', x: 0, y: 0, width: 480, height: 88, radius: 18, fill: { type: 'solid', color: '#E8F4EC' }, stroke: { color: '#BFE0D0', width: 2 } }),
      icon({ id: 'p14-tip-icon', name: '配平提示图标', x: 14, y: 26, width: 36, height: 36, icon: 'lightbulb', color: C.leafDark, strokeWidth: 2.1 }),
      t({ id: 'p14-tip-text', name: '配平提示文字', x: 58, y: 10, width: 410, height: 68, text: '配平提示：产物 O₂ 的系数与左边 H₂O 的系数相同，都是 6；数一数 H₂O 前面写了几个。', style: { fontSize: 17, fontWeight: 500, color: '#2C4A3A', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p14-tip', name: '配平提示卡（初始隐藏）', x: 150, y: 786, width: 480, height: 88, visible: false },
  );

  // 右：3×3 地鼠场地
  const boardBg = shape('roundRect', {
    id: 'p14-board-bg', name: '地鼠场地底板', x: 700, y: 272, width: 1120, height: 660, radius: 32,
    fill: { type: 'linear', color: '#EAF6E4', color2: '#CFE9CF', angle: 160, opacity: 1 },
    stroke: { color: '#B7D9B0', width: 2 }, shadow: cardShadow,
  });
  const boardStatus = t({
    id: 'p14-board-status', name: '场地动态计数', x: 900, y: 284, width: 720, height: 46,
    text: '已敲击 {{photo_whack_hits}} / 6 只 · 达标即通关',
    style: { fontSize: 28, fontWeight: 800, color: C.forest, align: 'center', valign: 'middle' },
  });
  const boardLeaf = icon({ id: 'p14-board-leaf', name: '场地装饰叶片', x: 1724, y: 296, width: 76, height: 76, icon: 'leaf', color: '#9CC9A8', strokeWidth: 1.8, rotation: 18 });

  const molePositions = [
    { x: 900, y: 352 }, { x: 1160, y: 352 }, { x: 1420, y: 352 },
    { x: 900, y: 540 }, { x: 1160, y: 540 }, { x: 1420, y: 540 },
    { x: 900, y: 728 }, { x: 1160, y: 728 }, { x: 1420, y: 728 },
  ];
  const moleLayer: SceneNode[] = [];
  const moleButtons: ButtonNode[] = [];
  molePositions.forEach((pos, i) => {
    const n = i + 1;
    const moleId = `p14-mole-${n}`;
    moleLayer.push(shape('ellipse', {
      id: `p14-mound-${n}`, name: `地鼠洞 ${n}`, x: pos.x + 6, y: pos.y + 62, width: 188, height: 62,
      fill: { type: 'solid', color: '#7A5233' }, stroke: { color: '#5C3C24', width: 2 },
    }));
    const mole = btn({
      id: moleId, name: `地鼠 ${n}`, x: pos.x, y: pos.y, width: 200, height: 104,
      label: '地鼠', icon: 'target', iconPosition: 'left', hoverEffect: 'scale',
      style: { background: '#A07A55', hoverBackground: '#B98E63', textColor: '#FFF8EC', fontSize: 24, fontWeight: 700, radius: 40, borderColor: '#6B4C33', borderWidth: 3, paddingX: 16 },
    });
    moleButtons.push(mole);
    moleLayer.push(mole);
  });

  // 通关横幅与粒子特效
  const winBanner = extBanner({
    id: 'p14-win', name: '通关成功横幅', x: 900, y: 500, width: 720, height: 132,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '通关成功！6 只地鼠全部敲中', body: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂：6 分子水光解正好放出 6 分子 O₂。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const sparkEffect = effect({
    id: 'p14-spark', name: '敲击星光特效', x: 700, y: 272, width: 1120, height: 660,
    kind: 'sparkles', colors: [C.marigold, C.leafLight, '#F3F6EE'], count: 16, speed: 1.1, size: 0.9, loop: false, autoPlay: false, visible: false,
  });
  const confettiEffect = effect({
    id: 'p14-confetti', name: '通关彩带特效', x: 700, y: 272, width: 1120, height: 660,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 每只地鼠：点击 → 计数 +1 并缩回洞中；敲满 6 只 → 通关横幅 + 彩带；已达标后再点则摇晃提醒
  moleButtons.forEach((mole) => {
    const shakeClip = animate(mole, 'shake', { trigger: 'click' });
    interact(mole, 'click', [
      act.audio('photo-asset-click', false),
      act.branch(when('photo_whack_hits', 'lt', '6'), [
        act.addVar('photo_whack_hits', '1'),
        act.hide(mole.id, 'pop'),
        act.show('p14-spark', 'none'),
        act.branch(when('photo_whack_hits', 'gte', '6'), [
          act.show('p14-win', 'pop'),
          act.show('p14-confetti', 'none'),
          act.audio('photo-asset-success', false),
        ], []),
      ], [
        act.play(mole.id, shakeClip.id),
      ]),
    ]);
  });

  const resetWhack = (): Action[] => [
    act.audio('photo-asset-click', false),
    act.setVar('photo_whack_hits', '0'),
    act.hide('p14-win', 'fade'),
    act.hide('p14-spark', 'none'),
    act.hide('p14-confetti', 'none'),
    act.hide('p14-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetWhack());
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  interact(tipBtn, 'click', [act.audio('photo-asset-click', false), act.toggle('p14-tip', 'rise')]);
  animate(tipBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p14', nextLabel: '下一关：产物归位', nextPageId: 'photo-prodgame', ctaWidth: 400 });
  const hint = t({
    id: 'p14-hint', x: 700, y: 944, width: 1080, height: 30, text: '6 只敲满就通关；点「重新开始」计数归零，地鼠全钻回洞。',
    style: { fontSize: 18, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p14-footer', 14, '打地鼠数数挑战');

  add(
    p, kicker, num, title, sub, cardBg, badgeText, eqReactant, eqProduct, eqCond, ask, counter, stateText,
    resetBtn, tipBtn, tipCard, boardBg, boardStatus, boardLeaf, ...moleLayer, winBanner, sparkEffect, confettiEffect,
    prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('photo_whack_hits', '0'),
    act.hide('p14-win', 'none'),
    act.hide('p14-spark', 'none'),
    act.hide('p14-confetti', 'none'),
    act.hide('p14-tip', 'none'),
    ...moleButtons.map((mole) => act.show(mole.id, 'none')),
  ]);
  interact(p, 'keyDown', resetWhack(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(cardBg, 'slideInLeft', { startMode: 'delay', delay: 220, duration: 600 });
  animate(badgeText, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(eqReactant, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(eqProduct, 'riseIn', { startMode: 'delay', delay: 500 });
  animate(eqCond, 'fadeIn', { startMode: 'delay', delay: 560 });
  animate(ask, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(counter, 'zoomIn', { startMode: 'delay', delay: 640 });
  animate(stateText, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(tipBtn, 'riseIn', { startMode: 'delay', delay: 760 });
  animate(boardBg, 'zoomIn', { startMode: 'delay', delay: 240, duration: 620 });
  animate(boardStatus, 'fadeIn', { startMode: 'delay', delay: 460 });
  animate(boardLeaf, 'sway', { startMode: 'delay', delay: 320, duration: 7000 });
  moleButtons.forEach((mole, i) => animate(mole, 'pop', { startMode: 'delay', delay: 520 + i * 45, duration: 460 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 920 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 960 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '同学们，来玩一关“打地鼠数数”。左边给出了光合作用总反应式：6CO₂ + 6H₂O 在光能和叶绿体的作用下生成 C₆H₁₂O₆ 和 ? O₂。先请学生独立数一数、配一平：左边有 6 个 H₂O，水光解后对应 6 个 O₂，所以问号处是 6。规则是：结果是几，就敲几只地鼠。请一位同学上来点击地鼠，每敲一只，题目下方的“已敲击 x / 6 只”就会加 1；敲满 6 只时会出现通关横幅并撒下彩带。若还没数清，可以先点「看提示」；想重新挑战，点「重新开始」或按 R 键，计数会清零、地鼠全部回洞。敲多了也没关系，再点地鼠只会摇晃提醒，不会扣分。',
    goal: '通过“数一数、敲一敲”的小游戏巩固反应式配平，记住 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ 的系数关系。',
    points: [
      '反应式配平：6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂，条件是光能与叶绿体。',
      'H₂O 前的系数 6 对应产物 O₂ 的系数 6，这是口诀“六份水放六份氧”的来源。',
      '规则：结果等于几就敲几只地鼠；动态计数实时显示“已敲击 x / 6 只”。',
      '达到目标后触发通关横幅与彩带，可点「重新开始」或按 R 重玩。',
    ],
    question: '如果反应物改成 12 分子 H₂O（按总反应式配平），能放出几分子 O₂？该敲几只地鼠？',
    answer: '按 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ 的比例放大：12 分子 H₂O 对应 12 分子 O₂，应该敲 12 只地鼠（系数同比例翻倍）。',
    operation: '点击 9 只地鼠中的任意一只进行敲击，左侧“已敲击 x / 6 只”与场地顶部计数同步更新；点「看提示」查看配平提示；点「重新开始」或按 R 重置计数与地鼠；按 F 切换全屏。',
    transition: '数清了 O₂ 的来路，下一关我们把光反应和暗反应的产物分门别类送回各自的“产线”。',
  });
  return p;
}

// ---------------------------------------------------------------- 15 产物归位分类赛（小游戏）

function buildProdGamePage(): Page {
  const p = page(
    'photo-prodgame', '产物归位分类赛',
    { type: 'gradient', color: '#F6F9F1', color2: '#E9F2E4', angle: 160 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p15-kicker', '玩法闯关 · SORT THE PRODUCTS');
  const num = extPageNum('p15-num', 15);
  const title = t({
    id: 'p15-title', x: 120, y: 136, width: 1460, height: 86, text: '产物归位：光反应与暗反应的分工对决',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p15-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '点击中间「待归位词条」，把它送回真正的产线：光反应（类囊体薄膜）或暗反应（叶绿体基质）；8 条全部归位即通关。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左右两条产线
  const lightBin = group(
    [
      shape('roundRect', { id: 'p15-lightbin-bg', name: '光反应产线底板', x: 0, y: 0, width: 470, height: 420, radius: 28, fill: { type: 'linear', color: '#EAF6EF', color2: '#DDF1E4', angle: 160, opacity: 1 }, stroke: { color: '#B7DCC6', width: 2 }, shadow: cardShadow }),
      icon({ id: 'p15-lightbin-icon', name: '光反应产线图标', x: 22, y: 18, width: 48, height: 48, icon: 'sun', color: C.leafDark, strokeWidth: 2.1, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
      t({ id: 'p15-lightbin-title', name: '光反应产线标题', x: 82, y: 16, width: 330, height: 40, text: '光反应产线', style: { fontSize: 27, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p15-lightbin-sub', name: '光反应产线说明', x: 24, y: 70, width: 420, height: 28, text: '场所：类囊体薄膜', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'p15-lightbin', name: '光反应产线', x: 120, y: 280, width: 470, height: 420 },
  );
  const darkBin = group(
    [
      shape('roundRect', { id: 'p15-darkbin-bg', name: '暗反应产线底板', x: 0, y: 0, width: 470, height: 420, radius: 28, fill: { type: 'linear', color: '#FCF3DE', color2: '#F8EAC7', angle: 160, opacity: 1 }, stroke: { color: '#E7C98A', width: 2 }, shadow: cardShadow }),
      icon({ id: 'p15-darkbin-icon', name: '暗反应产线图标', x: 22, y: 18, width: 48, height: 48, icon: 'refresh', color: C.marigoldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
      t({ id: 'p15-darkbin-title', name: '暗反应产线标题', x: 82, y: 16, width: 330, height: 40, text: '暗反应产线', style: { fontSize: 27, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p15-darkbin-sub', name: '暗反应产线说明', x: 24, y: 70, width: 420, height: 28, text: '场所：叶绿体基质', style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }),
    ],
    { id: 'p15-darkbin', name: '暗反应产线', x: 1330, y: 280, width: 470, height: 420 },
  );

  // 中间词条池
  const poolBg = shape('roundRect', { id: 'p15-pool-bg', name: '词条池底板', x: 620, y: 280, width: 680, height: 424, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const poolTitle = t({
    id: 'p15-pool-title', x: 644, y: 294, width: 630, height: 38, text: '待投递词条 · 点击进产线',
    style: { fontSize: 22, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 },
  });

  const classItems = [
    { key: 'water', text: '水的光解', iconName: 'zap', bin: 'light', slot: 0 },
    { key: 'co2fix', text: 'CO₂ 的固定', iconName: 'cloud', bin: 'dark', slot: 0 },
    { key: 'o2', text: 'O₂ 的释放', iconName: 'sparkles', bin: 'light', slot: 1 },
    { key: 'c3reduce', text: 'C₃ 的还原', iconName: 'refresh', bin: 'dark', slot: 1 },
    { key: 'atp', text: 'ATP 的合成', iconName: 'target', bin: 'light', slot: 2 },
    { key: 'sugar', text: '糖类的生成', iconName: 'leaf', bin: 'dark', slot: 2 },
    { key: 'nadph', text: 'NADPH 的生成', iconName: 'layers', bin: 'light', slot: 3 },
    { key: 'c5', text: 'C₅ 的再生', iconName: 'rotate', bin: 'dark', slot: 3 },
  ] as const;
  const lightSlots = [{ x: 146, y: 396 }, { x: 366, y: 396 }, { x: 146, y: 512 }, { x: 366, y: 512 }];
  const darkSlots = [{ x: 1356, y: 396 }, { x: 1576, y: 396 }, { x: 1356, y: 512 }, { x: 1576, y: 512 }];

  // 归位成功后显示的词条副本（初始隐藏）
  const slotNodes = classItems.map((item) => {
    const pos = (item.bin === 'light' ? lightSlots : darkSlots)[item.slot];
    return t({
      id: `p15-slot-${item.key}`, name: `归位结果 · ${item.text}`, x: pos.x, y: pos.y, width: 200, height: 104, text: item.text, visible: false,
      background: { type: 'solid', color: '#F6FAF3' }, radius: 16, padding: 8,
      style: { fontSize: 21, fontWeight: 700, color: C.forest, align: 'center', valign: 'middle', lineHeight: 1.35 },
    });
  });

  const chipButtons = classItems.map((item, i) => btn({
    id: `p15-chip-${item.key}`, name: `待归位词条 · ${item.text}`,
    x: 640 + (i % 2) * 326, y: 348 + Math.floor(i / 2) * 84, width: 314, height: 72,
    label: item.text, icon: item.iconName, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#F1F6EE', hoverBackground: '#E1F0E6', textColor: C.forest, fontSize: 21, fontWeight: 600, radius: 20, borderColor: '#C7DCCB', borderWidth: 2, paddingX: 16 },
  }));

  const statusMain = t({
    id: 'p15-status', x: 620, y: 714, width: 330, height: 44, text: '已归位 {{photo_class_done}} / 8',
    style: { fontSize: 30, fontWeight: 800, color: C.forest, valign: 'middle' },
  });
  const statusState = t({
    id: 'p15-state', x: 950, y: 720, width: 350, height: 34,
    text: `{{photo_class_done == "8" ? "两线满产，通关成功！" : "点击词条，送它回产线"}}`,
    style: { fontSize: 20, fontWeight: 600, color: C.leafDark, align: 'right', valign: 'middle' },
  });

  const resetBtn = btn({
    id: 'p15-reset', name: '重新开始按钮', x: 620, y: 780, width: 196, height: 54,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 21, fontWeight: 700, radius: 27, borderColor: C.marigold, paddingX: 18 },
  });
  const hint = t({
    id: 'p15-hint', x: 836, y: 792, width: 470, height: 30, text: '词条会直接显示正确归属，边点边记；点「重新开始」可全部重来。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  const winBanner = extBanner({
    id: 'p15-win', name: '归位通关横幅', x: 640, y: 486, width: 640, height: 132,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '两条产线全部满产！', body: '光反应：水的光解、O₂ 释放、ATP 与 NADPH 生成；暗反应：CO₂ 固定、C₃ 还原、糖类生成与 C₅ 再生。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confettiEffect = effect({
    id: 'p15-confetti', name: '归位通关彩带', x: 120, y: 280, width: 1680, height: 640,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 词条点击：隐藏词条 → 在正确产线显示副本 → 计数 +1 → 满 8 条触发通关
  const finishClass = (): Action[] => [
    act.branch(when('photo_class_done', 'gte', '8'), [
      act.show('p15-win', 'pop'),
      act.show('p15-confetti', 'none'),
      act.audio('photo-asset-success', false),
    ], []),
  ];
  chipButtons.forEach((chip, i) => {
    const slot = slotNodes[i];
    interact(chip, 'click', [
      act.audio('photo-asset-click', false),
      act.hide(chip.id, 'zoom'),
      act.show(slot.id, 'pop'),
      act.addVar('photo_class_done', '1'),
      ...finishClass(),
    ]);
  });

  const resetClass = (): Action[] => [
    act.audio('photo-asset-click', false),
    act.setVar('photo_class_done', '0'),
    act.hide('p15-win', 'fade'),
    act.hide('p15-confetti', 'none'),
    ...slotNodes.map((slot) => act.hide(slot.id, 'fade')),
    ...chipButtons.map((chip) => act.show(chip.id, 'pop')),
  ];
  interact(resetBtn, 'click', resetClass());
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p15', nextLabel: '继续：概念记忆翻牌', nextPageId: 'photo-cardflip' });
  const navHint = t({
    id: 'p15-nav-hint', x: 700, y: 928, width: 600, height: 34, text: '8 条词条全部归位即通关；按 R 可以重新开始本关。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p15-footer', 15, '产物归位分类赛');

  add(
    p, kicker, num, title, sub, lightBin, darkBin, poolBg, poolTitle, ...chipButtons, ...slotNodes,
    statusMain, statusState, resetBtn, hint, winBanner, confettiEffect, prev, cta, navHint, footer,
  );

  interact(p, 'pageEnter', [
    act.setVar('photo_class_done', '0'),
    act.hide('p15-win', 'none'),
    act.hide('p15-confetti', 'none'),
    ...slotNodes.map((slot) => act.hide(slot.id, 'none')),
    ...chipButtons.map((chip) => act.show(chip.id, 'none')),
  ]);
  interact(p, 'keyDown', resetClass(), { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(lightBin, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(darkBin, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(poolBg, 'zoomIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(poolTitle, 'fadeIn', { startMode: 'delay', delay: 380 });
  chipButtons.forEach((chip, i) => animate(chip, 'pop', { startMode: 'delay', delay: 400 + i * 45, duration: 460 }));
  animate(statusMain, 'fadeIn', { startMode: 'delay', delay: 660 });
  animate(statusState, 'fadeIn', { startMode: 'delay', delay: 700 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(navHint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });
  animate(lightBin, 'hoverLift');
  animate(darkBin, 'hoverLift');

  richNotes(p, {
    minutes: 2,
    script: '这一关考“分工”。左右两条产线分别是光反应（类囊体薄膜）和暗反应（叶绿体基质），中间 8 个词条被打乱了。请同学依次点击词条：水的光解、O₂ 的释放、ATP 的合成、NADPH 的生成属于光反应；CO₂ 的固定、C₃ 的还原、糖类的生成、C₅ 的再生属于暗反应。每点击一个，词条就会“飞”进对应产线，下方“已归位 x / 8”同步加 1；8 条全部归位时出现通关横幅并撒彩带。可以追问：为什么“ATP 的合成”属于光反应，而“ATP 的消耗”却发生在暗反应？引导学生说出两个阶段通过 ATP 和 NADPH 相互连接。想重玩可以点「重新开始」或按 R 键。',
    goal: '通过归类游戏分清光反应与暗反应的典型过程与产物，为后续卡尔文循环的细节学习打基础。',
    points: [
      '光反应（类囊体薄膜）：水的光解、O₂ 的释放、ATP 的合成、NADPH 的生成。',
      '暗反应（叶绿体基质）：CO₂ 的固定、C₃ 的还原、糖类的生成、C₅ 的再生。',
      '两个阶段通过 ATP 与 NADPH 相连：光反应“造”，暗反应“用”。',
      '点击词条会立即显示正确归属，归位计数达到 8 条即通关。',
    ],
    question: '为什么“ATP 的合成”归光反应，而“ATP 的消耗”却归暗反应？',
    answer: '光反应利用光能驱动电子传递和 H⁺ 回流，把 ADP 与 Pi 合成 ATP；暗反应则消耗这些 ATP 来还原 C₃，把活跃化学能转移到有机物中。同一物质在两个阶段一“造”一“用”。',
    operation: '依次点击中间 8 个词条，观察它们归入左右产线、下方“已归位 x / 8”递增；点「重新开始」或按 R 可重置本关；点「继续：概念记忆翻牌」进入第 16 页；按 F 切换全屏。',
    transition: '分类做对了，下一页我们把六个最容易混的概念做成翻牌，考考记忆力。',
  });
  return p;
}

// ---------------------------------------------------------------- 16 概念记忆翻牌

function buildCardFlipPage(): Page {
  const p = page(
    'photo-cardflip', '概念记忆翻牌',
    { type: 'gradient', color: '#F7FAF2', color2: '#EAF2E3', angle: 160 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p16-kicker', '叶片翻牌 · LEAF RECALL');
  const num = extPageNum('p16-num', 16);
  const title = t({
    id: 'p16-title', x: 120, y: 136, width: 1460, height: 86, text: '记忆翻牌：把六个关键概念翻个面',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p16-sub', x: 120, y: 222, width: 1500, height: 36,
    text: '先读正面的问题，想好答案再翻卡片对答案；翻完按 R 可全部复位，重新抽背。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });
  const leafDeco = icon({ id: 'p16-leaf', name: '装饰叶片', x: 1704, y: 160, width: 92, height: 92, icon: 'leaf', color: '#CFE0C9', strokeWidth: 1.6, rotation: 16 });

  const cardSpecs = [
    {
      id: 'p16-card-1', name: '翻牌 1 · 叶片为什么是绿的',
      frontTitle: '叶片为什么呈绿色？', frontBody: '提示：色素喜欢吸收哪些光？', frontBg: C.forest, frontColor: C.onDark, frontAccent: C.marigold,
      backTitle: '绿光被反射出来了', backBody: '叶绿素吸收蓝紫光和红光，对绿光吸收最少；绿光被反射（透射）出来，所以叶片呈绿色。', backBg: C.cream, backColor: C.ink, backAccent: C.leaf,
    },
    {
      id: 'p16-card-2', name: '翻牌 2 · O₂ 中的氧来自哪里',
      frontTitle: 'O₂ 中的氧来自哪里？', frontBody: '提示：光解的是水，还是 CO₂？', frontBg: C.marigold, frontColor: '#1F2A1B', frontAccent: C.forest,
      backTitle: '来自水的光解', backBody: '类囊体薄膜上水被光解，释放出 O₂；CO₂ 中的氧最终进入合成的有机物。', backBg: C.forestDeep, backColor: C.onDark, backAccent: C.marigold,
    },
    {
      id: 'p16-card-3', name: '翻牌 3 · ATP 与 NADPH 在哪里生成',
      frontTitle: 'ATP 与 NADPH 在哪里生成？', frontBody: '提示：它们属于光反应还是暗反应？', frontBg: '#1B5B42', frontColor: C.onDark, frontAccent: C.leafLight,
      backTitle: '在类囊体薄膜（光反应）', backBody: '光能驱动电子传递，H⁺ 回流经 ATP 合酶合成 ATP；NADP⁺ 接受电子和 H⁺ 生成 NADPH。', backBg: C.cream, backColor: C.ink, backAccent: C.leaf,
    },
    {
      id: 'p16-card-4', name: '翻牌 4 · CO₂ 固定后先变成什么',
      frontTitle: 'CO₂ 被固定后先变成什么？', frontBody: '提示：一个 CO₂ 接上一个 C₅……', frontBg: '#C2563A', frontColor: '#FFF7EC', frontAccent: C.marigold,
      backTitle: '首先生成 2 分子 C₃', backBody: 'CO₂ 与 C₅ 结合生成 2 分子 C₃；这一步在叶绿体基质中进行，需要酶，不直接消耗光能。', backBg: C.cream, backColor: C.ink, backAccent: C.marigoldDeep,
    },
    {
      id: 'p16-card-5', name: '翻牌 5 · 暗反应为什么离不开光',
      frontTitle: '暗反应不直接需要光，晚上为啥停？', frontBody: '提示：C₃ 的还原需要什么？', frontBg: C.forest, frontColor: C.onDark, frontAccent: C.leafLight,
      backTitle: '因为缺 ATP 和 NADPH', backBody: '暗反应要消耗光反应提供的 ATP 和 NADPH；没有光，它们很快耗尽，C₃ 的还原随之中断。', backBg: C.cream, backColor: C.ink, backAccent: C.leaf,
    },
    {
      id: 'p16-card-6', name: '翻牌 6 · 光饱和点之后为何不升',
      frontTitle: '光饱和点后为什么不再上升？', frontBody: '提示：什么数量限制了速率？', frontBg: C.leafDark, frontColor: C.onDark, frontAccent: C.marigold,
      backTitle: '色素和酶的数量有限', backBody: '光反应已达上限，暗反应也跟不上；此时 CO₂ 浓度、温度或酶的数量成为新的限制因素。', backBg: C.cream, backColor: C.ink, backAccent: C.leaf,
    },
  ];
  const cards = cardSpecs.map((spec, i) => flip({
    id: spec.id, name: spec.name,
    x: 120 + (i % 3) * 580, y: i < 3 ? 276 : 546, width: 520, height: 250,
    radius: 24, titleSize: 24, bodySize: 17, hint: '点击卡片翻面', shadow: cardShadow,
    front: { title: spec.frontTitle, body: spec.frontBody, background: spec.frontBg, color: spec.frontColor, accent: spec.frontAccent },
    back: { title: spec.backTitle, body: spec.backBody, background: spec.backBg, color: spec.backColor, accent: spec.backAccent },
  }));

  // 底部口诀便签（可隐藏）
  const noteStrip = group(
    [
      shape('roundRect', { id: 'p16-note-bg', name: '口诀便签底板', x: 0, y: 0, width: 1680, height: 88, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p16-note-icon', name: '口诀便签图标', x: 22, y: 22, width: 44, height: 44, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p16-note-text', name: '口诀便签正文', x: 82, y: 14, width: 1570, height: 60, text: '口诀：色素抓光、水解放氧、电子传能、ATP 与 NADPH 送暗；CO₂ 固定成 C₃，C₃ 还原变糖类。', style: { fontSize: 21, fontWeight: 600, color: '#56431D', valign: 'middle', lineHeight: 1.5 } }),
    ],
    { id: 'p16-note', name: '记忆口诀便签', x: 120, y: 812, width: 1680, height: 88 },
  );

  const toggleNote = ghostBtn({ id: 'p16-note-toggle', name: '口诀便签显隐按钮', label: '口诀便签', x: 662, y: 916, width: 200, height: 56, icon: 'book', iconPosition: 'left', fontSize: 21 });
  interact(toggleNote, 'click', [act.audio('photo-asset-click', false), act.toggle('p16-note', 'fade')]);
  animate(toggleNote, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p16', nextLabel: '继续：第六站 碳的旅程', nextPageId: 'photo-ch6', ctaWidth: 360 });
  const hint = t({
    id: 'p16-hint', x: 880, y: 928, width: 720, height: 34, text: '翻卡片对答案；按 R 复位全部卡片，按 F 切换全屏。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p16-footer', 16, '概念记忆翻牌');

  add(p, kicker, num, title, sub, leafDeco, ...cards, noteStrip, toggleNote, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.show('p16-note', 'none')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 280, duration: 7000 });
  cards.forEach((card, i) => animate(card, 'card-flip', { startMode: 'delay', delay: 220 + i * 70, duration: 700 }));
  animate(noteStrip, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(toggleNote, 'riseIn', { startMode: 'delay', delay: 720 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页用六张翻转卡片做当堂抽背。先请学生只看正面，把答案说给同桌听，再点击翻面核对：①叶片呈绿是因为绿光被反射；②O₂ 中的氧来自水的光解；③ATP 与 NADPH 在类囊体薄膜上生成；④CO₂ 被固定后先形成 2 分子 C₃；⑤暗反应不直接需要光，但离不开 ATP 和 NADPH；⑥光饱和点后色素和酶的数量有限，速率不再上升。六张都翻完后，可以点「口诀便签」显示或收起记忆口诀，带全班齐读一遍；想重新抽背，按 R 键把卡片全部复位。',
    goal: '通过“先想后翻”的卡片自测，巩固色素、光反应、暗反应与限制因素四个高频考点，形成可复述的语言。',
    points: [
      '叶片呈绿色：叶绿素对绿光吸收最少，绿光被反射出来。',
      'O₂ 来自水的光解；CO₂ 中的氧进入有机物。',
      'ATP 与 NADPH 在类囊体薄膜生成，在叶绿体基质中被消耗。',
      'CO₂ 固定生成 2 分子 C₃；光饱和后受色素与酶的数量限制。',
    ],
    question: '六张卡片里，哪一张最容易被答错？错在哪里？',
    answer: '多数同学会把 O₂ 的来源答成 CO₂，或认为暗反应只在夜间进行。前者错在没抓住“水光解”，后者错在混淆了“不直接需要光”和“不需要光反应产物”。',
    operation: '点击任意卡片翻面查看答案；点击「口诀便签」显示或收起口诀；按 R 键复位全部卡片，按 F 键切换全屏；点击「继续：第六站 碳的旅程」进入下一章。',
    transition: '微观概念都过关了，我们一起进入第六站“碳的旅程”，看 CO₂ 怎样一步步变成葡萄糖。',
  });
  return p;
}

// ---------------------------------------------------------------- 17 第六站 · 碳的旅程（章节过场）

function buildChapter6Page(): Page {
  const p = page(
    'photo-ch6', '第六站 · 碳的旅程',
    { type: 'gradient', color: C.forestDeep, color2: '#174C3A', angle: 150 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p17-halo', name: '光晕装饰', x: 1120, y: 96, width: 620, height: 620, fill: { type: 'solid', color: C.leafLight, opacity: 0.1 } });
  const cloudDeco = icon({ id: 'p17-cloud', name: '装饰云朵', x: 1340, y: 150, width: 240, height: 240, icon: 'cloud', color: C.leafLight, strokeWidth: 1.4, opacity: 0.28 });
  const leafA = icon({ id: 'p17-leaf-a', name: '漂浮叶片 · 大', x: 1560, y: 590, width: 220, height: 220, icon: 'leaf', color: C.mint, strokeWidth: 1.8, rotation: 14 });
  const leafB = icon({ id: 'p17-leaf-b', name: '漂浮叶片 · 小', x: 1170, y: 730, width: 140, height: 140, icon: 'leaf', color: C.leaf, strokeWidth: 2, rotation: -18 });

  const kicker = chapterKicker('p17-kicker', 'CHAPTER 06 · 碳的旅程');
  const num = extPageNum('p17-num', 17, C.onDarkMuted);
  const bigIndex = t({
    id: 'p17-index', name: '章节大序号', x: 118, y: 180, width: 420, height: 208, text: '06', opacity: 0.32,
    style: { fontFamily: SERIF_FONT, fontSize: 190, fontWeight: 900, color: C.marigold, lineHeight: 1.05 },
  });
  const title = t({
    id: 'p17-title', name: '章节标题', x: 120, y: 398, width: 780, height: 122, text: '碳的旅程',
    style: { fontFamily: SERIF_FONT, fontSize: 104, fontWeight: 900, color: C.onDark, letterSpacing: 6, lineHeight: 1.15 },
  });
  const ruleLine = shape('rect', { id: 'p17-rule', name: '标题引导线', x: 126, y: 544, width: 54, height: 6, radius: 3, fill: { type: 'solid', color: C.marigold } });
  const subtitle = t({
    id: 'p17-sub', name: '章节副标题', x: 200, y: 520, width: 760, height: 54, text: '从 CO₂ 到葡萄糖的还原之路',
    style: { fontSize: 32, fontWeight: 600, color: C.marigold, valign: 'middle', letterSpacing: 1 },
  });
  const desc = t({
    id: 'p17-desc', name: '章节导语', x: 124, y: 598, width: 730, height: 96,
    text: '光反应造好了 ATP 与 NADPH，这一站我们跟着碳原子走：看 CO₂ 怎样被固定、还原、再生，最后变成一颗葡萄糖。',
    style: { fontSize: 23, fontWeight: 400, color: '#CFE3D7', lineHeight: 1.75, wrap: true },
  });
  const noteLine = t({
    id: 'p17-note', name: '章节关键词', x: 124, y: 712, width: 740, height: 68,
    text: '关键词：固定用酶不耗光，还原要 ATP 与 NADPH，C₅ 再生让循环不停。',
    style: { fontSize: 21, fontWeight: 500, color: C.onDarkMuted, lineHeight: 1.6, wrap: true },
  });

  // 右：碳的路线图
  const chainChips = [
    { label: 'CO₂', sub: '原料', x: 30 },
    { label: 'C₃', sub: '三碳化合物', x: 240 },
    { label: 'C₅', sub: '再生', x: 450 },
    { label: '糖类', sub: '产物', x: 660 },
  ];
  const chainCard = group(
    [
      shape('roundRect', { id: 'p17-chain-bg', name: '碳路线图底板', x: 0, y: 0, width: 880, height: 280, radius: 30, fill: { type: 'solid', color: C.forestSoft }, stroke: { color: C.leaf, width: 2 }, shadow: cardShadow }),
      t({ id: 'p17-chain-title', name: '碳路线图标题', x: 28, y: 16, width: 600, height: 38, text: '卡尔文循环 · 碳的路线图', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      ...chainChips.flatMap((chip, i) => [
        shape('roundRect', { id: `p17-chip-${i + 1}-bg`, name: `碳路线节点 · ${chip.label}`, x: chip.x, y: 92, width: 150, height: 110, radius: 26, fill: { type: 'solid', color: '#14532D' }, stroke: { color: C.marigold, width: 2 } }),
        t({ id: `p17-chip-${i + 1}-label`, name: `碳路线节点文字 · ${chip.label}`, x: chip.x, y: 104, width: 150, height: 58, text: chip.label, style: { fontFamily: SERIF_FONT, fontSize: 30, fontWeight: 700, color: C.onDark, align: 'center', valign: 'middle', lineHeight: 1.2 } }),
        t({ id: `p17-chip-${i + 1}-sub`, name: `碳路线节点说明 · ${chip.sub}`, x: chip.x, y: 208, width: 150, height: 30, text: chip.sub, style: { fontSize: 15, fontWeight: 500, color: C.onDarkSoft, align: 'center', valign: 'middle' } }),
      ]),
      ...[186, 396, 606].map((ax, i) => shape('arrow', {
        id: `p17-arrow-${i + 1}`, name: `碳路线箭头 ${i + 1}`, x: ax, y: 136, width: 46, height: 22,
        stroke: { color: C.marigold, width: 5, opacity: 1 },
        fill: { type: 'none', color: C.marigold, color2: C.marigold, angle: 0, opacity: 1 },
        arrowStart: false, arrowEnd: true,
      })),
    ],
    { id: 'p17-chain', name: '卡尔文循环碳路线图', x: 900, y: 280, width: 880, height: 280 },
  );

  const hsFix = hotspot({
    id: 'p17-hs-fix', name: '热点 · CO₂ 固定', x: 983, y: 405, width: 44, height: 44,
    label: 'CO₂ 固定', labelColor: C.onDark, labelPosition: 'bottom', color: C.marigold, pulse: true, tipWidth: 330,
    tip: 'CO₂ 与 1 分子 C₅ 结合，生成 2 分子 C₃——这一步叫 CO₂ 的固定，在叶绿体基质中进行。',
  });
  const hsSugar = hotspot({
    id: 'p17-hs-sugar', name: '热点 · C₃ 还原', x: 1613, y: 405, width: 44, height: 44,
    label: 'C₃ 还原', labelColor: C.onDark, labelPosition: 'bottom', color: C.coral, pulse: true, tipWidth: 330,
    tip: 'C₃ 接受 ATP 提供的能量和 NADPH 提供的氢，被还原成三碳糖，再合成葡萄糖等有机物。',
  });

  // 右下：本关任务卡
  const mission = group(
    [
      shape('roundRect', { id: 'p17-mission-bg', name: '章节任务卡底板', x: 0, y: 0, width: 880, height: 290, radius: 30, fill: { type: 'solid', color: C.forestSoft }, stroke: { color: C.leaf, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p17-mission-icon', name: '章节任务图标', x: 30, y: 26, width: 54, height: 54, icon: 'target', color: C.marigold, strokeWidth: 2.1, background: { type: 'solid', color: '#1B6B4C' }, radius: 16 }),
      t({ id: 'p17-mission-title', name: '章节任务标题', x: 100, y: 30, width: 700, height: 44, text: '本章任务 · 三项探究', style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p17-mission-body', name: '章节任务正文', x: 34, y: 100, width: 812, height: 172, text: '① 走一遍卡尔文循环：固定 → 还原 → 再生；\n② 对比 C₃、C₄ 与 CAM 三类植物的固碳策略；\n③ 完成「流水线顺序连点」与「暗反应速测」两关。', style: { fontSize: 24, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.95, wrap: true } }),
    ],
    { id: 'p17-mission', name: '本关任务卡', x: 900, y: 586, width: 880, height: 290 },
  );

  const cta = btn({
    id: 'p17-cta', name: '进入：卡尔文循环按钮', x: 120, y: 862, width: 420, height: 70,
    label: '进入：卡尔文循环', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 27, fontWeight: 700, radius: 35, borderColor: C.marigold, paddingX: 30 },
  });
  interact(cta, 'click', [act.goto('photo-calvin')]);
  const skip = btn({
    id: 'p17-skip', name: '直接去闯关按钮', x: 566, y: 868, width: 320, height: 58,
    label: '直接去闯关：流水线', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.leaf, borderWidth: 2, paddingX: 20 },
  });
  interact(skip, 'click', [act.goto('photo-pipeline')]);
  const hint = t({
    id: 'p17-hint', x: 916, y: 880, width: 720, height: 34, text: '点击路线图上的两个热点先看一眼关键步骤，再选路线出发。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = extFooter('p17-footer', 17, '第六站 · 碳的旅程（章节过场）');

  add(p, halo, cloudDeco, leafA, leafB, kicker, num, bigIndex, title, ruleLine, subtitle, desc, noteLine, chainCard, hsFix, hsSugar, mission, cta, skip, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(bigIndex, 'zoomIn', { startMode: 'delay', delay: 120, duration: 620 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 200, duration: 640 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(subtitle, 'riseIn', { startMode: 'delay', delay: 420 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 520 });
  animate(noteLine, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(chainCard, 'slideInRight', { startMode: 'delay', delay: 340, duration: 640 });
  animate(hsFix, 'pop', { startMode: 'delay', delay: 620 });
  animate(hsSugar, 'pop', { startMode: 'delay', delay: 680 });
  animate(mission, 'slideInRight', { startMode: 'delay', delay: 500, duration: 620 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720 });
  animate(skip, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 860 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 920, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5400 });
  animate(cloudDeco, 'float-x', { startMode: 'delay', delay: 200, duration: 5200 });
  animate(leafA, 'float', { startMode: 'delay', delay: 280, duration: 5800 });
  animate(cta, 'pop', { trigger: 'click', duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第六站“碳的旅程”。光反应已经造好了 ATP 和 NADPH，现在轮到暗反应登场：它发生在叶绿体基质里，又叫卡尔文循环。先看右边的碳路线图——点击“CO₂ 固定”和“C₃ 还原”两个热点：CO₂ 与 C₅ 结合生成 2 分子 C₃，接着 C₃ 接受 ATP 的能量和 NADPH 的氢，被还原成糖类，同时一部分产物再生出 C₅，让循环继续。本关有三件小任务：走一遍卡尔文循环，对比 C₃、C₄、CAM 三种植物，再挑战流水线顺序连点和暗反应速测。点「进入：卡尔文循环」按顺序学习，或点「直接去闯关：流水线」先玩起来。',
    goal: '进入暗反应主题，明确“CO₂ → C₃ → 糖类，同时 C₅ 再生”的碳路线，知道本关的三个任务。',
    points: [
      '卡尔文循环在叶绿体基质中进行，不需要光直接参与，但需要多种酶。',
      'CO₂ 与 C₅ 结合生成 2 分子 C₃；C₃ 接受 ATP 与 NADPH 被还原成糖类。',
      '部分三碳糖再生为 C₅，使循环能够持续进行。',
      '本关任务：卡尔文循环、C₃/C₄/CAM 对比、流水线闯关与暗反应速测。',
    ],
    question: 'CO₂ 被固定时，C₅ 是“催化剂”吗？为什么？',
    answer: '不是传统意义上的催化剂。C₅ 确实在反应中被消耗，但会通过后续反应再生；它是循环的“起点兼终点”，让碳的固定可以持续进行。',
    operation: '点击路线图上的两个热点查看关键步骤；点击「进入：卡尔文循环」进入第 18 页，或点击「直接去闯关：流水线」跳到第 20 页；按 F 切换全屏。',
    transition: '带着这张碳路线图，我们一步步走进叶绿体基质里的卡尔文循环。',
  });
  return p;
}

// ---------------------------------------------------------------- 18 卡尔文循环

function buildCalvinPage(): Page {
  const p = page(
    'photo-calvin', '卡尔文循环',
    { type: 'gradient', color: '#F5F8F0', color2: '#E8F1E1', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p18-kicker', '暗反应 · THE CALVIN CYCLE');
  const num = extPageNum('p18-num', 18);
  const title = t({
    id: 'p18-title', x: 120, y: 136, width: 1460, height: 86, text: '卡尔文循环：CO₂ 怎样变成糖',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p18-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '点击四步步骤条按顺序走一遍“固定 → 还原 → 生成糖类 → 再生 C₅”，再切换右侧标签页看每一步的细节。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：步骤条 + 动态说明
  const calvinStepper = stepper({
    id: 'p18-stepper', name: '卡尔文循环四步步骤条', x: 120, y: 282, width: 1000, height: 176,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_calvin_step',
    steps: [
      { id: 'p18-step-1', title: 'CO₂ 固定', desc: 'CO₂ 与 C₅ 结合生成 2 个 C₃', icon: 'cloud' },
      { id: 'p18-step-2', title: 'C₃ 还原', desc: 'ATP 供能、NADPH 供氢', icon: 'refresh' },
      { id: 'p18-step-3', title: '糖类生成', desc: '三碳糖合成为葡萄糖', icon: 'leaf' },
      { id: 'p18-step-4', title: 'C₅ 再生', desc: '循环闭合，继续固定 CO₂', icon: 'rotate' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 19, descSize: 13, radius: 16,
    },
    shadow: cardShadow,
  });
  const calvinStatus = t({
    id: 'p18-status', x: 120, y: 462, width: 1000, height: 32,
    text: `{{photo_calvin_step == "0" ? "当前：CO₂ 固定 —— 把气态碳“抓”进有机物" : photo_calvin_step == "1" ? "当前：C₃ 还原 —— 用 ATP 与 NADPH 供能供氢" : photo_calvin_step == "2" ? "当前：糖类生成 —— 三碳糖合成为葡萄糖" : "当前：C₅ 再生 —— 循环得以继续"}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.leafDark, valign: 'middle' },
  });

  // 左中：碳原子账本
  const carbonLedger = group(
    [
      shape('roundRect', { id: 'p18-ledger-bg', name: '碳原子账本底板', x: 0, y: 0, width: 1000, height: 164, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p18-ledger-icon', name: '碳原子账本图标', x: 22, y: 20, width: 44, height: 44, icon: 'database', color: C.marigoldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p18-ledger-title', name: '碳原子账本标题', x: 82, y: 18, width: 600, height: 38, text: '碳原子账本 · 每 6 个 CO₂ 的旅程', style: { fontSize: 24, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p18-ledger-body', name: '碳原子账本正文', x: 82, y: 62, width: 890, height: 88, text: '6 个 CO₂ 被固定 → 生成 12 个 C₃ → 其中 2 个 C₃ 合成 1 个葡萄糖，其余 10 个 C₃ 经一系列反应再生出 6 个 C₅，循环继续。', style: { fontSize: 19, fontWeight: 400, color: '#56431D', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p18-ledger', name: '碳原子账本', x: 120, y: 506, width: 1000, height: 164 },
  );

  // 左下：两张翻转卡
  const flipCycle = flip({
    id: 'p18-flip-cycle', name: '翻转卡 · 为什么叫循环', x: 120, y: 690, width: 480, height: 196,
    radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '卡尔文循环为什么叫“循环”？', body: '提示：起点和终点是同一种物质吗？', background: C.forest, color: C.onDark, accent: C.marigold },
    back: { title: 'C₅ 既是起点又是终点', body: 'CO₂ 与 C₅ 结合后经还原，大部分产物重新生成 C₅，循环往复、持续固定 CO₂。', background: C.cream, color: C.ink, accent: C.leaf },
  });
  const flipNight = flip({
    id: 'p18-flip-night', name: '翻转卡 · 夜间暗反应会怎样', x: 640, y: 690, width: 480, height: 196,
    radius: 22, titleSize: 21, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '夜间暗反应为什么也会停？', body: '提示：光照停止后缺了什么？', background: C.marigold, color: '#1F2A1B', accent: C.forest },
    back: { title: '缺 ATP 与 NADPH', body: '暗反应不直接需要光，但要消耗光反应提供的 ATP 与 NADPH；没有光，它们很快耗尽，暗反应也随之停止。', background: C.forestDeep, color: C.onDark, accent: C.marigold },
  });

  // 右：三个细节标签页 + 易错提醒
  const calvinTabs = tabs({
    id: 'p18-tabs', name: '卡尔文循环细节标签页', x: 1140, y: 280, width: 660, height: 480,
    activeIndex: 0, layout: 'top',
    items: [
      { id: 'p18-tab-1', label: 'CO₂ 固定', title: '① CO₂ 的固定：不耗 ATP，要酶催化', body: 'CO₂ 与 1 分子 C₅ 结合，生成 2 分子 C₃。这一步在叶绿体基质中进行，需要酶的催化，不直接消耗光能，也不需要 ATP。', icon: 'cloud' },
      { id: 'p18-tab-2', label: 'C₃ 还原', title: '② C₃ 的还原：耗能又耗氢', body: 'C₃ 接受 ATP 提供的能量和 NADPH 提供的氢，被还原为三碳糖；ATP 变成 ADP 与 Pi，NADPH 变成 NADP⁺，回到光反应“再充电”。', icon: 'refresh' },
      { id: 'p18-tab-3', label: 'C₅ 再生', title: '③ C₅ 的再生：让循环闭合', body: '大部分三碳糖继续参与一系列反应，重新生成 C₅，让循环能够持续；少量三碳糖则用于合成葡萄糖等有机物，成为植物生长的原料。', icon: 'rotate' },
    ],
    style: {
      accent: C.forest, cardBg: C.cream, cardBorder: C.rule, tabBg: '#E7EFEA', activeTabColor: C.forest,
      tabColor: '#5A6D67', titleColor: C.ink, bodyColor: C.body, tabRadius: 12, cardRadius: 20,
      fontSize: 19, titleSize: 23, tabSize: 17,
    },
    shadow: cardShadow,
  });

  const notice = group(
    [
      shape('roundRect', { id: 'p18-notice-bg', name: '易错提醒底板', x: 0, y: 0, width: 660, height: 140, radius: 22, fill: { type: 'solid', color: '#FDE8DF' }, stroke: { color: '#F4B7A0', width: 2 } }),
      icon({ id: 'p18-notice-icon', name: '易错提醒图标', x: 20, y: 22, width: 42, height: 42, icon: 'warning', color: '#C2522F', strokeWidth: 2.2, background: { type: 'solid', color: '#FFF3EC' }, radius: 12 }),
      t({ id: 'p18-notice-title', name: '易错提醒标题', x: 76, y: 18, width: 540, height: 34, text: '易错提醒 · “不需要光”不等于“不需要光反应”', style: { fontSize: 21, fontWeight: 700, color: '#8F3A20', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p18-notice-body', name: '易错提醒正文', x: 76, y: 56, width: 560, height: 72, text: '暗反应本身不直接需要光，但离不开光反应提供的 ATP 与 NADPH；停止光照，暗反应很快也会停止。', style: { fontSize: 17, fontWeight: 400, color: '#7A3A24', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p18-notice', name: '易错提醒卡', x: 1140, y: 780, width: 660, height: 140 },
  );

  const { prev, cta } = extNav({ prefix: 'p18', nextLabel: '继续：C₃ C₄ CAM 植物', nextPageId: 'photo-c4cam', ctaWidth: 360 });
  const hint = t({
    id: 'p18-hint', x: 700, y: 928, width: 600, height: 34, text: '点步骤条切换环节，切换右侧标签页看细节；按 R 可复位翻卡。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p18-footer', 18, '卡尔文循环');

  add(p, kicker, num, title, sub, calvinStepper, calvinStatus, carbonLedger, flipCycle, flipNight, calvinTabs, notice, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('photo_calvin_step', '0')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(calvinStepper, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(calvinStatus, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(carbonLedger, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(flipCycle, 'card-flip', { startMode: 'delay', delay: 520, duration: 700 });
  animate(flipNight, 'card-flip', { startMode: 'delay', delay: 590, duration: 700 });
  animate(calvinTabs, 'slideInRight', { startMode: 'delay', delay: 260, duration: 620 });
  animate(notice, 'riseIn', { startMode: 'delay', delay: 620, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '现在走进叶绿体基质，把卡尔文循环过一遍。先点左侧步骤条（或依次引导学生看四步）：第一步 CO₂ 固定——CO₂ 与 1 分子 C₅ 结合，生成 2 分子 C₃，这一步要酶但不耗 ATP；第二步 C₃ 还原——C₃ 接受 ATP 的能量和 NADPH 的氢，还原成三碳糖；第三步糖类生成——三碳糖进一步合成为葡萄糖等有机物；第四步 C₅ 再生——大部分三碳糖重新生成 C₅，让循环闭合。接着切换右侧三个标签页，逐条讲解每一步的细节。最后看“碳原子账本”：6 个 CO₂ → 12 个 C₃ → 2 个 C₃ 合成 1 个葡萄糖，其余 10 个 C₃ 再生 6 个 C₅。可以点两张翻转卡做自测，并强调易错点：暗反应不直接需要光，但离不开 ATP 与 NADPH。',
    goal: '能按“固定 → 还原 → 生成糖类 → 再生 C₅”的顺序复述卡尔文循环，并说清每个阶段消耗或产生什么物质。',
    points: [
      'CO₂ 固定：CO₂ 与 C₅ 结合生成 2 分子 C₃，需要酶、不直接耗光。',
      'C₃ 还原：ATP 供能、NADPH 供氢，C₃ 被还原为三碳糖。',
      '糖类生成与 C₅ 再生：部分三碳糖合成葡萄糖，其余再生 C₅ 闭合循环。',
      '碳原子账本：6 CO₂ → 12 C₃ → 1 个葡萄糖 + 6 个 C₅ 再生。',
    ],
    question: '如果突然把 CO₂ 浓度降到很低，卡尔文循环会怎样？C₃ 和 C₅ 的含量会如何变化？',
    answer: 'CO₂ 不足时，CO₂ 的固定减慢，C₃ 的生成减少，而原有的 C₃ 仍在被还原消耗，所以 C₃ 含量下降；同时 C₅ 因消耗减少、再生继续而相对积累，C₅ 含量上升。',
    operation: '点击四步步骤条切换环节，上方动态文字会显示当前环节说明；切换右侧标签页查看每一步细节；点击两张翻转卡做自测；按 R 复位翻卡与标签页，按 F 切换全屏。',
    transition: '卡尔文循环是大多数植物的“默认路线”，但有些植物在高温和干旱下另辟蹊径——下一页认识 C₃、C₄ 和 CAM 植物。',
  });
  return p;
}

// ---------------------------------------------------------------- 19 C₃ C₄ CAM 植物对比

function buildC4CamPage(): Page {
  const p = page(
    'photo-c4cam', 'C₃ C₄ CAM 植物',
    { type: 'gradient', color: '#F7FAF2', color2: '#EAF2E3', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p19-kicker', '植物策略 · C₃ · C₄ · CAM');
  const num = extPageNum('p19-num', 19);
  const title = t({
    id: 'p19-title', x: 120, y: 136, width: 1460, height: 86, text: 'C₃、C₄ 与 CAM 植物：三种“固碳策略”',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p19-sub', x: 120, y: 222, width: 1500, height: 36,
    text: '同样把 CO₂ 变成糖，不同植物各有一招：点击三张卡片翻面看特点，再读表格、完成连线配对。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });
  const leafDeco = icon({ id: 'p19-leaf', name: '装饰叶片', x: 1746, y: 150, width: 70, height: 70, icon: 'leaf', color: '#CFE0C9', strokeWidth: 1.6, rotation: 18 });

  // 上排：三张翻转卡
  const flipC3 = flip({
    id: 'p19-flip-c3', name: '翻转卡 · C₃ 植物', x: 120, y: 280, width: 520, height: 250,
    radius: 24, titleSize: 26, bodySize: 17, hint: '点击卡片翻面', shadow: cardShadow,
    front: { title: 'C₃ 植物 · 大多数植物', body: '水稻、小麦、大豆……\n点击翻面，看它的固碳特点。', background: C.forest, color: C.onDark, accent: C.marigold },
    back: { title: 'C₃ 途径 · 一步到位', body: '在叶肉细胞里，CO₂ 与 C₅ 结合生成 C₃，直接进入卡尔文循环。高温强光下气孔关闭、CO₂ 供应不足时，光合速率下降。', background: C.cream, color: C.ink, accent: C.leaf },
  });
  const flipC4 = flip({
    id: 'p19-flip-c4', name: '翻转卡 · C₄ 植物', x: 700, y: 280, width: 520, height: 250,
    radius: 24, titleSize: 26, bodySize: 17, hint: '点击卡片翻面', shadow: cardShadow,
    front: { title: 'C₄ 植物 · 高效“碳泵”', body: '玉米、甘蔗、高粱……\n点击翻面，看它为何耐高温。', background: C.marigold, color: '#1F2A1B', accent: C.forest },
    back: { title: 'C₄ 途径 · 先固定、再释放', body: '先在叶肉细胞把 CO₂ 固定为 C₄，再运到维管束鞘细胞释放 CO₂ 进入卡尔文循环。高温强光下效率高、产量高。', background: C.forestDeep, color: C.onDark, accent: C.marigold },
  });
  const flipCam = flip({
    id: 'p19-flip-cam', name: '翻转卡 · CAM 植物', x: 1280, y: 280, width: 520, height: 250,
    radius: 24, titleSize: 26, bodySize: 17, hint: '点击卡片翻面', shadow: cardShadow,
    front: { title: 'CAM 植物 · 夜间开门', body: '仙人掌、菠萝、景天……\n点击翻面，看它如何对抗干旱。', background: '#1B5B42', color: C.onDark, accent: C.leafLight },
    back: { title: 'CAM 途径 · 夜间存、白天用', body: '夜间气孔打开，把 CO₂ 固定成有机酸储存在液泡；白天关闭气孔减少水分散失，再释放 CO₂ 供卡尔文循环使用。', background: C.cream, color: C.ink, accent: C.leaf },
  });

  // 左下：四维对比表
  const compareTable = table({
    id: 'p19-table', name: 'C₃ C₄ CAM 植物对比表', x: 120, y: 554, width: 1000, height: 336,
    columns: ['对比维度', 'C₃ 植物', 'C₄ 植物', 'CAM 植物'],
    rows: [
      ['代表植物', '水稻、小麦、大豆', '玉米、甘蔗、高粱', '仙人掌、菠萝、景天'],
      ['固碳初产物', 'C₃（3-磷酸甘油酸）', 'C₄（草酰乙酸等）', '夜间固定为有机酸'],
      ['气孔开闭', '白天开放', '白天开放', '夜间开放、白天关闭'],
      ['适应环境', '温和湿润', '高温强光', '干旱荒漠'],
    ],
    columnWeights: [0.85, 1.35, 1.35, 1.35],
    style: {
      headerBg: C.forest, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F3F8F1',
      borderColor: C.rule, borderWidth: 1, textColor: '#263532', fontSize: 18, headerFontSize: 18,
      paddingX: 12, rowHeight: 62, headerHeight: 52, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  // 右下：连线配对
  const plantMatch = matching({
    id: 'p19-match', name: '植物与固碳策略连线配对', x: 1140, y: 554, width: 660, height: 336,
    prompt: '连线：给每类植物找到它的“固碳名片”',
    leftTitle: '', rightTitle: '',
    pairs: [
      { id: 'p19-pair-1', left: 'C₃ 植物', right: '水稻、小麦、大豆' },
      { id: 'p19-pair-2', left: 'C₄ 植物', right: '玉米、甘蔗、高粱' },
      { id: 'p19-pair-3', left: 'CAM 植物', right: '仙人掌、菠萝、景天' },
      { id: 'p19-pair-4', left: '共同归宿', right: '卡尔文循环合成糖类' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'photo_c4_match',
    explanation: '',
    correctText: '四组植物配对全对！三类植物最终都汇入卡尔文循环。',
    wrongText: '还有没配对正确的，再想想它们的气孔开闭时间与适应环境。',
    style: {
      promptColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#FFF7E4', correctColor: '#1F9D6B', wrongColor: '#D95B3F', accent: C.leaf,
      fontSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  const { prev, cta } = extNav({ prefix: 'p19', nextLabel: '继续：流水线闯关', nextPageId: 'photo-pipeline' });
  const hint = t({
    id: 'p19-hint', x: 700, y: 928, width: 600, height: 34, text: '翻转三张卡片看特点，读完表格再完成右侧连线；按 R 可复位翻卡。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p19-footer', 19, 'C₃、C₄ 与 CAM 植物');

  add(p, kicker, num, title, sub, leafDeco, flipC3, flipC4, flipCam, compareTable, plantMatch, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('photo_c4_match', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(flipC3, 'card-flip', { startMode: 'delay', delay: 200, duration: 700 });
  animate(flipC4, 'card-flip', { startMode: 'delay', delay: 270, duration: 700 });
  animate(flipCam, 'card-flip', { startMode: 'delay', delay: 340, duration: 700 });
  animate(compareTable, 'slideInLeft', { startMode: 'delay', delay: 440, duration: 600 });
  animate(plantMatch, 'slideInRight', { startMode: 'delay', delay: 500, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '同样是光合作用，不同植物适应环境的方式不一样。先请学生翻三张卡片：C₃ 植物（水稻、小麦、大豆）直接把 CO₂ 固定成 C₃ 进入卡尔文循环；C₄ 植物（玉米、甘蔗、高粱）先在叶肉细胞把 CO₂ 固定成 C₄，再运到维管束鞘细胞释放 CO₂，相当于给卡尔文循环装了一台“碳泵”，高温强光下效率更高；CAM 植物（仙人掌、菠萝、景天）则选择夜间打开气孔固定 CO₂、白天关闭气孔保水，特别适应干旱荒漠。接着横读对比表，从代表植物、固碳初产物、气孔开闭与适应环境四个维度巩固。最后完成右下连线配对，四组全部正确会出现答对反馈。',
    goal: '知道 C₃、C₄、CAM 三类植物固碳途径的差异，能举例说明它们与环境的适应关系，并理解它们最终都通过卡尔文循环合成糖类。',
    points: [
      'C₃ 植物：CO₂ 直接与 C₅ 结合生成 C₃，代表有水稻、小麦、大豆。',
      'C₄ 植物：先固定成 C₄ 再释放 CO₂，适应高温强光，代表有玉米、甘蔗、高粱。',
      'CAM 植物：夜间开气孔固碳、白天关气孔保水，适应干旱，代表有仙人掌、菠萝。',
      '共同点：三类植物最终都通过卡尔文循环合成糖类。',
    ],
    question: '沙漠里的仙人掌白天为什么要把气孔关闭？它怎么保证还能进行光合作用？',
    answer: '白天关闭气孔是为了减少水分散失；它在夜间打开气孔吸收 CO₂ 并固定成有机酸储存起来，白天再把 CO₂ 释放出来供给卡尔文循环，从而在保水的同时完成光合作用。',
    operation: '分别点击三张翻转卡片查看正反面要点；阅读左下对比表；在右下连线配对中点击左右词条完成四组配对；按 R 复位翻卡，按 F 切换全屏。',
    transition: '植物各有妙招，下一页换成你来闯关：把光合流水线的五道工序按顺序点亮。',
  });
  return p;
}

// ---------------------------------------------------------------- 20 光合流水线顺序连点（小游戏）

function buildPipelinePage(): Page {
  const p = page(
    'photo-pipeline', '光合流水线闯关',
    { type: 'gradient', color: '#F4F9EF', color2: '#E6F2E0', angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p20-kicker', '玩法闯关 · THE PIPELINE');
  const num = extPageNum('p20-num', 20);
  const title = t({
    id: 'p20-title', x: 120, y: 136, width: 1460, height: 86, text: '光合流水线：按顺序点亮五道工序',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p20-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '流水线被打乱了顺序！从“色素捕获光能”开始，依次点击正确的下一道工序；点错会摇晃提醒，点对才会点亮。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 传送带与五个工位
  const bandBg = shape('roundRect', {
    id: 'p20-band-bg', name: '流水线传送带底板', x: 120, y: 286, width: 1680, height: 268, radius: 30,
    fill: { type: 'linear', color: '#EEF7EA', color2: '#DCEEDC', angle: 160, opacity: 1 },
    stroke: { color: '#B7D9B0', width: 2 }, shadow: cardShadow,
  });
  const bandLabel = t({
    id: 'p20-band-label', x: 150, y: 300, width: 700, height: 34, text: '传送带 · 点击正确的下一道工序',
    style: { fontSize: 20, fontWeight: 700, color: C.leafDark, valign: 'middle' },
  });

  // 被打乱的五个工位：stepIndex 表示它在正确顺序中的位置（0 起）
  const stations = [
    { slot: 0, stepIndex: 3, label: '④ CO₂ 的固定', iconName: 'cloud' },
    { slot: 1, stepIndex: 0, label: '① 色素捕获光能', iconName: 'sun' },
    { slot: 2, stepIndex: 2, label: '③ 电子传递', iconName: 'share' },
    { slot: 3, stepIndex: 4, label: '⑤ C₃ 还原成糖', iconName: 'leaf' },
    { slot: 4, stepIndex: 1, label: '② 水的光解', iconName: 'zap' },
  ];
  const stationButtons: ButtonNode[] = [];
  const checkTexts: TextNode[] = [];
  stations.forEach((station, i) => {
    const x = 170 + i * 320;
    const stationBtn = btn({
      id: `p20-station-${i + 1}`, name: `工位按钮 · ${station.label}`, x, y: 356, width: 300, height: 88,
      label: station.label, icon: station.iconName, iconPosition: 'left', hoverEffect: 'lift',
      style: { background: C.cream, hoverBackground: '#E1F0E6', textColor: C.forest, fontSize: 21, fontWeight: 700, radius: 24, borderColor: '#B9D0C4', borderWidth: 2, paddingX: 14 },
    });
    const checkText = t({
      id: `p20-check-${i + 1}`, name: `工位状态 · ${station.label}`, x, y: 452, width: 300, height: 32, text: '✓ 已点亮', visible: false,
      style: { fontSize: 19, fontWeight: 700, color: '#1F9D6B', align: 'center', valign: 'middle' },
    });
    stationButtons.push(stationBtn);
    checkTexts.push(checkText);
  });

  // 左下：进度卡
  const progressCard = shape('roundRect', { id: 'p20-progress-bg', name: '流水线进度卡底板', x: 120, y: 574, width: 820, height: 304, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow });
  const progressIcon = icon({ id: 'p20-progress-icon', name: '流水线进度图标', x: 144, y: 596, width: 48, height: 48, icon: 'target', color: C.forest, strokeWidth: 2.1, background: { type: 'solid', color: '#E2F2EA' }, radius: 14 });
  const progressTitle = t({
    id: 'p20-progress-title', x: 204, y: 594, width: 500, height: 44, text: '流水线进度',
    style: { fontSize: 26, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 },
  });
  const progressValue = t({
    id: 'p20-progress-value', x: 150, y: 648, width: 600, height: 72, text: '流水线进度：{{photo_pipe}} / 5',
    style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.forest, valign: 'middle', lineHeight: 1.2 },
  });
  const progressGuide = t({
    id: 'p20-progress-guide', x: 150, y: 726, width: 760, height: 44,
    text: `{{photo_pipe == "0" ? "从 ① 开始：谁先抓住光能？" : photo_pipe == "1" ? "② 下一步：水被分解成什么？" : photo_pipe == "2" ? "③ 下一步：电子传递造出了什么？" : photo_pipe == "3" ? "④ 下一步：CO₂ 先被固定成什么？" : photo_pipe == "4" ? "⑤ 最后一步：C₃ 怎样变成糖？" : "五道工序全部点亮，流水线运转成功！"}}`,
    style: { fontSize: 21, fontWeight: 600, color: C.leafDark, valign: 'middle' },
  });
  const progressHint = t({
    id: 'p20-progress-hint', x: 150, y: 782, width: 760, height: 32, text: '每点对一步，工位下方出现“已点亮”并播放提示音；点错工位摇晃并提示。',
    style: { fontSize: 17, color: C.muted, valign: 'middle' },
  });

  // 右下：排序口诀
  const ruleCard = group(
    [
      shape('roundRect', { id: 'p20-rule-bg', name: '排序口诀底板', x: 0, y: 0, width: 840, height: 304, radius: 28, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p20-rule-icon', name: '排序口诀图标', x: 24, y: 22, width: 46, height: 46, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p20-rule-title', name: '排序口诀标题', x: 84, y: 20, width: 600, height: 42, text: '排序口诀 · 先抓光，后造糖', style: { fontSize: 25, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p20-rule-body', name: '排序口诀正文', x: 30, y: 84, width: 780, height: 196, text: '先“抓光”再“放氧”，电子传递造 ATP 与 NADPH；\n随后“固碳”成 C₃，最后用 ATP、NADPH 把 C₃ 还原成糖。\n光反应在前、暗反应在后，两阶段靠 ATP 与 NADPH 相连。', style: { fontSize: 21, fontWeight: 400, color: '#56431D', lineHeight: 1.9, wrap: true } }),
    ],
    { id: 'p20-rule', name: '排序口诀卡', x: 960, y: 574, width: 840, height: 304 },
  );

  // 点错时的临时提醒条与通关横幅
  const wrongToast = group(
    [
      shape('roundRect', { id: 'p20-wrong-bg', name: '点错提醒底板', x: 0, y: 0, width: 560, height: 84, radius: 22, fill: { type: 'solid', color: '#FFF4E5' }, stroke: { color: '#F4B740', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'p20-wrong-icon', name: '点错提醒图标', x: 18, y: 20, width: 44, height: 44, icon: 'warning', color: C.marigoldDeep, strokeWidth: 2.2 }),
      t({ id: 'p20-wrong-text', name: '点错提醒文字', x: 76, y: 16, width: 464, height: 52, text: '顺序不对，再想想先抓光还是先固碳！', style: { fontSize: 21, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'p20-wrong', name: '点错提醒条（临时出现）', x: 680, y: 378, width: 560, height: 84, visible: false },
  );
  const winBanner = extBanner({
    id: 'p20-win', name: '流水线通关横幅', x: 640, y: 660, width: 640, height: 132,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '五道工序全部点亮！', body: '光能捕获 → 水的光解 → 电子传递 → CO₂ 固定 → C₃ 还原成糖，流水线开始运转。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confettiEffect = effect({
    id: 'p20-confetti', name: '流水线通关彩带', x: 120, y: 286, width: 1680, height: 600,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  // 每个工位：当前进度正好等于它的正确序号 → 点亮；否则摇晃提示
  stationButtons.forEach((stationBtn, i) => {
    const station = stations[i];
    const popClip = animate(stationBtn, 'pop', { trigger: 'click', duration: 360 });
    const shakeClip = animate(stationBtn, 'shake', { trigger: 'click' });
    interact(stationBtn, 'click', [
      act.branch(when('photo_pipe', 'eq', String(station.stepIndex)), [
        act.addVar('photo_pipe', '1'),
        act.play(stationBtn.id, popClip.id),
        act.show(checkTexts[i].id, 'pop'),
        act.audio('photo-asset-click', false),
        act.branch(when('photo_pipe', 'gte', '5'), [
          act.show('p20-win', 'pop'),
          act.show('p20-confetti', 'none'),
          act.audio('photo-asset-success', false),
        ], []),
      ], [
        act.branch(when('photo_pipe', 'lt', '5'), [
          act.play(stationBtn.id, shakeClip.id),
          act.audio('photo-asset-click', false),
          act.show('p20-wrong', 'pop'),
          act.wait(1100),
          act.hide('p20-wrong', 'fade'),
        ], [
          act.play(stationBtn.id, shakeClip.id),
        ]),
      ]),
    ]);
  });

  const resetPipe = (effectKind: 'fade' | 'none'): Action[] => [
    act.setVar('photo_pipe', '0'),
    ...checkTexts.map((item) => act.hide(item.id, effectKind)),
    act.hide('p20-win', effectKind),
    act.hide('p20-wrong', effectKind),
    act.hide('p20-confetti', 'none'),
  ];
  const resetBtn = btn({
    id: 'p20-reset', name: '重新开始按钮', x: 120, y: 916, width: 190, height: 56,
    label: '重新开始', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 21, fontWeight: 700, radius: 28, borderColor: C.marigold, paddingX: 18 },
  });
  interact(resetBtn, 'click', [act.audio('photo-asset-click', false), ...resetPipe('fade')]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });
  const prevBtn = ghostBtn({ id: 'p20-prev', name: '上一页按钮', label: '上一页', x: 326, y: 916, width: 150, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  interact(prevBtn, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'p20-cta', name: '继续：暗反应速测按钮', label: '继续：暗反应速测', x: 492, y: 916, width: 370, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 23 });
  interact(cta, 'click', [act.goto('photo-darkquiz')]);
  const hint = t({
    id: 'p20-hint', x: 884, y: 928, width: 560, height: 34, text: '按正确顺序点击工位；点「重新开始」或按 R 可以清空进度重来。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p20-footer', 20, '光合流水线闯关');

  add(
    p, kicker, num, title, sub, bandBg, bandLabel, ...stationButtons, ...checkTexts,
    progressCard, progressIcon, progressTitle, progressValue, progressGuide, progressHint,
    ruleCard, wrongToast, winBanner, confettiEffect, resetBtn, prevBtn, cta, hint, footer,
  );

  interact(p, 'pageEnter', resetPipe('none'));
  interact(p, 'keyDown', [act.audio('photo-asset-click', false), ...resetPipe('fade')], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(bandBg, 'zoomIn', { startMode: 'delay', delay: 200, duration: 600 });
  animate(bandLabel, 'fadeIn', { startMode: 'delay', delay: 380 });
  stationButtons.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 420 + i * 60, duration: 520 }));
  animate(progressCard, 'slideInLeft', { startMode: 'delay', delay: 460, duration: 600 });
  animate(progressIcon, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(progressTitle, 'fadeIn', { startMode: 'delay', delay: 640 });
  animate(progressValue, 'zoomIn', { startMode: 'delay', delay: 660 });
  animate(progressGuide, 'fadeIn', { startMode: 'delay', delay: 720 });
  animate(progressHint, 'fadeIn', { startMode: 'delay', delay: 760 });
  animate(ruleCard, 'slideInRight', { startMode: 'delay', delay: 520, duration: 600 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(prevBtn, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '第五道小关是“光合流水线”。传送带上的五道工序被打乱了顺序，请同学找出第一步：① 色素捕获光能；然后依次点亮 ② 水的光解、③ 电子传递（生成 ATP 与 NADPH）、④ CO₂ 的固定、⑤ C₃ 还原成糖。每点对一步，工位下方会出现“已点亮”，左侧“流水线进度 x / 5”同步加 1；点错了工位会摇晃，并弹出“顺序不对，再想想先抓光还是先固碳”的提醒。可以故意先点“CO₂ 的固定”，让学生体会“没有光反应提供的 ATP、NADPH，暗反应根本进行不了”。五步全部点亮后会出现通关横幅并撒彩带。要重玩可以点「重新开始」或按 R 键。',
    goal: '通过顺序连点闯关，把光合作用的五道工序按逻辑串成一条完整流水线，理解光反应与暗反应的先后与联系。',
    points: [
      '正确顺序：色素捕获光能 → 水的光解 → 电子传递（产 ATP、NADPH）→ CO₂ 固定 → C₃ 还原成糖。',
      '光反应在前、暗反应在后，两阶段靠 ATP 与 NADPH 相连。',
      '点对工位会出现“已点亮”，进度同步递增；点错会摇晃并弹出提醒。',
      '五步全部点亮后触发通关横幅与彩带，可点「重新开始」或按 R 重玩。',
    ],
    question: '为什么“CO₂ 的固定”不能排在“水的光解”之前？',
    answer: '因为 CO₂ 固定后生成的 C₃ 需要 ATP 与 NADPH 才能被还原；ATP 与 NADPH 来自光反应，而水的光解正是光反应释放电子、推动 ATP 与 NADPH 生成的关键一步。',
    operation: '按正确顺序依次点击五个工位按钮；点错会摇晃并短暂弹出提醒；点「重新开始」或按 R 清空进度；点「继续：暗反应速测」进入第 21 页；按 F 切换全屏。',
    transition: '整条流水线都点亮了，接下来用一组速测检验暗反应的关键细节。',
  });
  return p;
}

// ---------------------------------------------------------------- 21 暗反应速测

function buildDarkQuizPage(): Page {
  const p = page(
    'photo-darkquiz', '暗反应速测',
    { type: 'gradient', color: '#F7FAF2', color2: '#EDF4E7', angle: 160 },
    { type: 'slideRight', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p21-kicker', '暗反应速测 · QUICK CHECK');
  const num = extPageNum('p21-num', 21);
  const title = t({
    id: 'p21-title', x: 120, y: 136, width: 1460, height: 86, text: '暗反应速测：三问检验“碳的账本”',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p21-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '先用细节题检查反应场所与物质变化，再用填空题补全卡尔文循环的关键词；右下角计时器帮你控制时间。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：选择题
  const darkQuiz = quiz({
    id: 'p21-quiz', name: '暗反应细节选择题', x: 120, y: 280, width: 860, height: 500,
    prefix: '速测 · 第 1 题',
    question: '关于暗反应（卡尔文循环），下列说法正确的是？',
    options: [
      { id: 'p21-opt-a', text: 'CO₂ 被固定后首先形成的是 C₅', correct: false },
      { id: 'p21-opt-b', text: 'CO₂ 与 C₅ 结合生成 2 分子 C₃，这一步不需要光直接参与', correct: true },
      { id: 'p21-opt-c', text: '暗反应只在夜间进行，白天完全停止', correct: false },
      { id: 'p21-opt-d', text: 'C₃ 的还原只消耗 ATP，不需要 NADPH', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'photo_dark_quiz',
    explanation: '暗反应在叶绿体基质中进行：CO₂ 与 C₅ 结合生成 2 分子 C₃，这一步不直接需要光；但 C₃ 的还原要消耗光反应提供的 ATP 和 NADPH。',
    correctText: '答对了！CO₂ 的固定生成 C₃，不直接需要光参与。',
    wrongText: '再想一想：CO₂ 固定后生成的是 C₃ 还是 C₅？还原需要哪些物质？',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      fontSize: 21, questionSize: 27, radius: 20,
    },
  });

  // 左下：卡尔文循环三步便签
  const cycleNote = group(
    [
      shape('roundRect', { id: 'p21-note-bg', name: '循环三步便签底板', x: 0, y: 0, width: 860, height: 104, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p21-note-icon', name: '循环三步便签图标', x: 18, y: 28, width: 42, height: 42, icon: 'refresh', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'p21-note-text', name: '循环三步便签正文', x: 72, y: 10, width: 770, height: 84, text: '卡尔文循环三步：固定（CO₂ + C₅ → 2C₃）→ 还原（ATP + NADPH 供能供氢）→ 再生（C₅ 循环）。', style: { fontSize: 19, fontWeight: 500, color: '#56431D', lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { id: 'p21-note', name: '卡尔文循环三步便签', x: 120, y: 796, width: 860, height: 104 },
  );

  // 右上：填空题
  const darkBlank = fillBlank({
    id: 'p21-blank', name: '暗反应关键词填空', x: 1010, y: 280, width: 790, height: 380,
    prefix: '速测 · 第 2 题',
    question: '光反应为暗反应提供 ____ 和 NADPH；CO₂ 被固定后先形成 ____，再被还原为糖类。',
    blanks: [
      { id: 'p21-blank-1', label: '第 1 空 · 光反应提供能量的物质（除 NADPH 外）', placeholder: '如：ATP', answers: ['ATP', 'atp'], width: 150 },
      { id: 'p21-blank-2', label: '第 2 空 · CO₂ 固定后先形成的三碳化合物', placeholder: '如：C₃', answers: ['C₃', 'C3', 'c₃', 'c3', '三碳化合物'], width: 170 },
    ],
    explanation: '光反应生成 ATP 与 NADPH，供暗反应还原 C₃；CO₂ 被固定后首先形成 C₃。',
    correctText: '两空全对！光反应与暗反应的物质联系理清了。',
    wrongText: '还有空没填对：想一想光反应给暗反应送来了什么、CO₂ 先变成什么。',
    variableName: 'photo_dark_blank',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F1F6EE', inputBorder: '#B9D0C4', focusColor: C.leaf, accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 19, questionSize: 22, radius: 22,
    },
    shadow: cardShadow,
  });

  // 中下：倒计时与答题锦囊
  const darkTimer = timer({
    id: 'p21-timer', name: '暗反应速测倒计时', x: 1010, y: 690, width: 330, height: 150,
    mode: 'countdown', duration: 45, autoStart: false, showControls: true, finishedText: '时间到！请先独立作答',
    style: { color: C.forest, bg: C.cream, borderColor: C.rule, accent: C.leaf, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  const tipsCard = group(
    [
      shape('roundRect', { id: 'p21-tips-bg', name: '答题锦囊底板', x: 0, y: 0, width: 440, height: 150, radius: 22, fill: { type: 'solid', color: '#E2F2EA' }, stroke: { color: '#BFE0D0', width: 2 } }),
      icon({ id: 'p21-tips-icon', name: '答题锦囊图标', x: 18, y: 20, width: 40, height: 40, icon: 'lightbulb', color: C.leafDark, strokeWidth: 2.1 }),
      t({ id: 'p21-tips-text', name: '答题锦囊正文', x: 70, y: 12, width: 352, height: 126, text: '答题锦囊：看到“固定”想 C₅ → C₃；看到“还原”想 ATP + NADPH；看到“再生”想 C₅ 循环。', style: { fontSize: 17, fontWeight: 500, color: '#2C4A3A', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'p21-tips', name: '答题锦囊卡', x: 1360, y: 690, width: 440, height: 150 },
  );

  const feedback = t({
    id: 'p21-feedback', x: 1010, y: 854, width: 790, height: 36,
    text: `选择：{{photo_dark_quiz == "correct" ? "✓ 答对" : photo_dark_quiz == "wrong" ? "✗ 再试" : "待作答"}} · 填空：{{photo_dark_blank == "1" ? "✓ 全对" : photo_dark_blank == "0" ? "✗ 再检查" : "待提交"}}`,
    style: { fontSize: 19, fontWeight: 600, color: C.body, valign: 'middle' },
  });

  const { prev, cta } = extNav({ prefix: 'p21', nextLabel: '继续：光合与呼吸', nextPageId: 'photo-respire' });
  const hint = t({
    id: 'p21-hint', x: 700, y: 928, width: 600, height: 34, text: '点选项即时判题，填空写好后提交；按 R 可重做本页。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p21-footer', 21, '暗反应速测');

  add(p, kicker, num, title, sub, darkQuiz, cycleNote, darkBlank, darkTimer, tipsCard, feedback, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('photo_dark_quiz', ''), act.setVar('photo_dark_blank', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(darkQuiz, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(cycleNote, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(darkBlank, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(darkTimer, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(tipsCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(feedback, 'fadeIn', { startMode: 'delay', delay: 620 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 780 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 840 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '请学生先独立完成左侧选择题：CO₂ 被固定后先形成的是 C₃ 而不是 C₅；这一步不需要光直接参与，但 C₃ 的还原要消耗 ATP 和 NADPH；暗反应白天也能进行，只是不直接需要光。解析会逐项说明其余选项错在哪里。接着完成右侧填空题：光反应提供 ATP 和 NADPH，CO₂ 被固定后先形成 C₃。可以点计时器做 45 秒限时挑战，右下角“选择 / 填空”动态记录会实时显示作答状态。需要重做时按 R 键重置本页。',
    goal: '通过一道选择题和一道填空题，检验对暗反应场所、CO₂ 固定产物、ATP 与 NADPH 作用等细节的掌握。',
    points: [
      'CO₂ 与 C₅ 结合生成 2 分子 C₃，这一步不直接需要光，需要酶。',
      'C₃ 的还原需要 ATP 供能和 NADPH 供氢，两者都来自光反应。',
      '暗反应白天也在进行，夜间只是因缺少 ATP 与 NADPH 而停止。',
      '固定 → 还原 → 再生 三步循环，是卡尔文循环的骨架。',
    ],
    question: '为什么说“暗反应只在夜间进行”是错误的？',
    answer: '暗反应不直接需要光，白天有光时同样在进行；夜晚因为光反应停止、ATP 与 NADPH 耗尽，暗反应才随之停止。它依赖的是光反应的产物，而不是黑暗本身。',
    operation: '点击左侧选项即时判题查看解析；在右侧输入框填写两个空后点击提交；点击右侧计时器开始 45 秒倒计时；按 R 重置本页作答，按 F 切换全屏。',
    transition: '暗反应的账算清了，下一页把光合作用和细胞呼吸放在一起，看看同一个细胞里的“两本账”。',
  });
  return p;
}

// ---------------------------------------------------------------- 22 光合与呼吸对比

function buildRespirePage(): Page {
  const p = page(
    'photo-respire', '光合与呼吸对比',
    { type: 'gradient', color: '#F6F9F1', color2: '#E9F2E4', angle: 160 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p22-kicker', '光合与呼吸 · TWO LEDGERS');
  const num = extPageNum('p22-num', 22);
  const title = t({
    id: 'p22-title', x: 120, y: 136, width: 1480, height: 86, text: '光合作用 vs 细胞呼吸：同一个细胞的“两本账”',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p22-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '一张表看清原料、场所、条件与能量变化；再切换一天中的四个时段，看大棚里的 CO₂ 浓度曲线怎样变化。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：对比表
  const compareTable = table({
    id: 'p22-table', name: '光合作用与细胞呼吸对比表', x: 120, y: 280, width: 900, height: 388,
    columns: ['对比项', '光合作用', '细胞呼吸'],
    rows: [
      ['原料与产物', 'CO₂ + H₂O → 有机物 + O₂', '有机物 + O₂ → CO₂ + H₂O'],
      ['场所', '叶绿体（类囊体薄膜、基质）', '细胞质基质与线粒体'],
      ['条件', '需要光能、色素和酶', '有光无光都能进行，需要酶'],
      ['能量变化', '光能 → 有机物中化学能', '有机物中化学能 → ATP 与热能'],
      ['两者联系', '制造有机物、储存能量', '分解有机物、释放能量'],
    ],
    columnWeights: [0.8, 1.55, 1.55],
    style: {
      headerBg: C.forest, headerColor: C.onDark, rowBg: C.cream, altRowBg: '#F3F8F1',
      borderColor: C.rule, borderWidth: 1, textColor: '#263532', fontSize: 18, headerFontSize: 19,
      paddingX: 12, rowHeight: 64, headerHeight: 52, radius: 20, align: 'left',
    },
    shadow: cardShadow,
  });

  const noteCard = group(
    [
      shape('roundRect', { id: 'p22-note-bg', name: '一句话区分底板', x: 0, y: 0, width: 900, height: 110, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p22-note-icon', name: '一句话区分图标', x: 20, y: 32, width: 44, height: 44, icon: 'lightbulb', color: C.marigoldDeep, strokeWidth: 2.2, background: { type: 'solid', color: '#FBE7BC' }, radius: 12 }),
      t({ id: 'p22-note-text', name: '一句话区分正文', x: 80, y: 12, width: 800, height: 86, text: '一句话区分：光合作用“存”能量，细胞呼吸“用”能量；白天两者同时进行，夜晚只有呼吸在消耗有机物。', style: { fontSize: 20, fontWeight: 500, color: '#56431D', lineHeight: 1.55, wrap: true, valign: 'middle' } }),
    ],
    { id: 'p22-note', name: '一句话区分卡', x: 120, y: 688, width: 900, height: 110 },
  );

  const formulaCard = group(
    [
      shape('roundRect', { id: 'p22-formula-bg', name: '总光合公式底板', x: 0, y: 0, width: 900, height: 72, radius: 20, fill: { type: 'solid', color: '#E2F2EA' }, stroke: { color: '#BFE0D0', width: 2 } }),
      icon({ id: 'p22-formula-icon', name: '总光合公式图标', x: 18, y: 18, width: 36, height: 36, icon: 'chartLine', color: C.leafDark, strokeWidth: 2.1 }),
      t({ id: 'p22-formula-text', name: '总光合公式正文', x: 66, y: 10, width: 810, height: 52, text: '总光合速率 = 净光合速率 + 呼吸速率（“净光合”才是我们能测到的 CO₂ 吸收量）', style: { fontSize: 19, fontWeight: 600, color: C.forest, valign: 'middle', wrap: true } }),
    ],
    { id: 'p22-formula', name: '总光合公式条', x: 120, y: 816, width: 900, height: 72 },
  );

  // 右：24 小时 CO₂ 浓度曲线
  const dayChart = chart({
    id: 'p22-chart', name: '大棚 24 小时 CO₂ 浓度曲线', x: 1060, y: 280, width: 740, height: 340,
    chartType: 'line', title: '大棚内 24 小时 CO₂ 浓度变化（示意）',
    categories: ['0时', '4时', '8时', '12时', '16时', '20时', '24时'],
    series: [{ name: 'CO₂ 浓度（相对值）', values: [430, 468, 436, 348, 326, 392, 428], color: C.leaf }],
    options: {
      showLegend: false, showValues: false, showGrid: true, showAxis: true, yMin: 300, yMax: 500, smooth: true,
      fontSize: 15, titleSize: 21, titleColor: C.forest, textColor: '#4E615A',
      axisColor: '#A9BFB4', gridColor: '#DDE8DA', background: C.cream, radius: 24, padding: 22, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 四个时段按钮与对应说明面板
  const periodBtns = [
    { id: 'p22-btn-dawn', name: '切换时段 · 清晨', label: '清晨 6 时', icon: 'cloud' },
    { id: 'p22-btn-noon', name: '切换时段 · 正午', label: '正午 12 时', icon: 'sun' },
    { id: 'p22-btn-dusk', name: '切换时段 · 黄昏', label: '黄昏 18 时', icon: 'leaf' },
    { id: 'p22-btn-night', name: '切换时段 · 深夜', label: '深夜 0 时', icon: 'star' },
  ].map((spec, i) => btn({
    id: spec.id, name: spec.name, x: 1060 + i * 190, y: 632, width: 170, height: 52,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 19, fontWeight: 700, radius: 26, borderColor: C.forest, paddingX: 12 },
  }));

  const panelSpecs = [
    { id: 'p22-panel-dawn', iconName: 'cloud', accent: '#C98A12', tint: '#FBF0D3', title: '清晨 6 时 · 光合刚“开机”', body: '光照渐强，光合速率开始超过呼吸速率，大棚内积累了一夜的 CO₂ 被大量吸收，浓度从夜间的最高点快速下降。', visible: false },
    { id: 'p22-panel-noon', iconName: 'sun', accent: C.leafDark, tint: '#E2F2EA', title: '正午 12 时 · 净光合高峰', body: '光照强、气孔开放，光合速率远大于呼吸速率，CO₂ 浓度降到一天最低；这是作物积累有机物效率最高的黄金时段。', visible: true },
    { id: 'p22-panel-dusk', iconName: 'leaf', accent: '#C98A12', tint: '#FBF0D3', title: '黄昏 18 时 · 接近光补偿点', body: '光照减弱，光合速率下降到与呼吸速率接近（光补偿点附近），CO₂ 浓度开始回升；此后净光合转为负值。', visible: false },
    { id: 'p22-panel-night', iconName: 'star', accent: '#5B6B8A', tint: '#E7ECF7', title: '深夜 0 时 · 只有呼吸在“烧”', body: '没有光照，只有呼吸作用消耗有机物并释放 CO₂，大棚内 CO₂ 浓度持续回升——所以温室夜间要适当降温，减少消耗。', visible: false },
  ];
  const periodPanels = panelSpecs.map((spec) => extPanel({
    id: spec.id, name: `时段说明 · ${spec.title.slice(0, 8)}`, x: 1060, y: 700, width: 740, height: 190, visible: spec.visible,
    iconName: spec.iconName, accent: spec.accent, tint: spec.tint, title: spec.title, body: spec.body,
  }));
  const panelIds = panelSpecs.map((spec) => spec.id);
  const switchPeriod = (target: string): Action[] => [
    act.audio('photo-asset-click', false),
    ...panelIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'fade'),
  ];
  periodBtns.forEach((item, i) => {
    interact(item, 'click', switchPeriod(panelIds[i]));
    animate(item, 'pop', { trigger: 'click', duration: 360 });
  });

  const leafDeco = icon({ id: 'p22-leaf', name: '装饰叶片', x: 1740, y: 152, width: 72, height: 72, icon: 'leaf', color: '#CFE0C9', strokeWidth: 1.6, rotation: 18 });

  const { prev, cta } = extNav({ prefix: 'p22', nextLabel: '进入：第七站 田野与未来', nextPageId: 'photo-ch7', ctaWidth: 400 });
  const hint = t({
    id: 'p22-hint', x: 700, y: 928, width: 700, height: 34, text: '点四个时段按钮（或按键盘 1–4）切换说明面板，对照上方曲线理解净光合。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p22-footer', 22, '光合与呼吸对比');

  add(p, kicker, num, title, sub, compareTable, noteCard, formulaCard, dayChart, ...periodBtns, ...periodPanels, leafDeco, prev, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.hide('p22-panel-dawn', 'none'),
    act.show('p22-panel-noon', 'none'),
    act.hide('p22-panel-dusk', 'none'),
    act.hide('p22-panel-night', 'none'),
  ]);
  interact(p, 'keyDown', switchPeriod('p22-panel-dawn'), { key: '1' });
  interact(p, 'keyDown', switchPeriod('p22-panel-noon'), { key: '2' });
  interact(p, 'keyDown', switchPeriod('p22-panel-dusk'), { key: '3' });
  interact(p, 'keyDown', switchPeriod('p22-panel-night'), { key: '4' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(compareTable, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(noteCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(formulaCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(dayChart, 'chartReveal', { startMode: 'delay', delay: 260, duration: 1100 });
  periodBtns.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 440 + i * 60, duration: 520 }));
  animate(periodPanels[1], 'riseIn', { startMode: 'delay', delay: 560, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一页把光合作用和细胞呼吸放在一起对比。先横读左侧表格：原料与产物正好互为“反向”，场所分别是叶绿体和细胞质基质、线粒体，条件上光合需要光能而呼吸有光无光都能进行，能量变化则是“光合存、呼应用”。特别提醒：白天两种作用同时进行，只有夜晚才主要靠呼吸。再看右边曲线：凌晨 4 时 CO₂ 浓度最高，正午 12 时降到最低，因为白天光合大于呼吸；请学生依次点四个时段按钮（或按键盘 1–4）切换说明：清晨“光合刚开机”、正午“净光合高峰”、黄昏“接近光补偿点”、深夜“只有呼吸在烧有机物”。最后记住公式：总光合速率 = 净光合速率 + 呼吸速率。',
    goal: '能用对比表区分光合作用与细胞呼吸的原料、场所、条件和能量变化，并能读懂 24 小时 CO₂ 浓度曲线解释净光合。',
    points: [
      '原料与产物互为反向：光合“吸 CO₂ 放 O₂”，呼吸“吸 O₂ 放 CO₂”。',
      '场所不同：叶绿体（类囊体薄膜、基质）vs 细胞质基质与线粒体。',
      '条件不同：需要光能、色素和酶 vs 有光无光都能进行。',
      '总光合速率 = 净光合速率 + 呼吸速率；夜间只进行呼吸，CO₂ 浓度回升。',
    ],
    question: '为什么大棚内 CO₂ 浓度在凌晨 4 时最高、正午 12 时最低？',
    answer: '夜间和凌晨没有光照，只有呼吸作用释放 CO₂，所以浓度持续升高到最高；白天光照增强，光合速率超过呼吸速率，大量吸收 CO₂，正午积累最多，浓度降到最低。',
    operation: '点击四个时段按钮或按键盘 1–4 切换说明面板，对照曲线理解净光合；点击「进入：第七站 田野与未来」进入下一章；按 F 切换全屏。',
    transition: '把两本账都对清楚了，我们走向最后一站“田野与未来”，让光合作用服务粮食安全与碳中和。',
  });
  return p;
}

// ---------------------------------------------------------------- 23 第七站 · 田野与未来（章节过场）

function buildChapter7Page(): Page {
  const p = page(
    'photo-ch7', '第七站 · 田野与未来',
    { type: 'gradient', color: C.forestDeep, color2: '#1D5E3F', angle: 155 },
    { type: 'fade', duration: 480, easing: 'easeOutCubic' },
  );

  const halo = shape('ellipse', { id: 'p23-halo', name: '中央光晕装饰', x: 660, y: 60, width: 600, height: 600, fill: { type: 'solid', color: C.marigold, opacity: 0.08 } });
  const sun = icon({ id: 'p23-sun', name: '中央太阳装饰', x: 730, y: 100, width: 460, height: 460, icon: 'sun', color: C.marigold, strokeWidth: 1.2, opacity: 0.16 });
  const leafA = icon({ id: 'p23-leaf-a', name: '漂浮叶片 · 大', x: 1560, y: 600, width: 220, height: 220, icon: 'leaf', color: C.mint, strokeWidth: 1.8, rotation: 14 });
  const leafB = icon({ id: 'p23-leaf-b', name: '漂浮叶片 · 小', x: 136, y: 650, width: 150, height: 150, icon: 'leaf', color: C.leaf, strokeWidth: 2, rotation: -18 });

  const kicker = t({
    id: 'p23-kicker', x: 120, y: 118, width: 1680, height: 44, text: 'CHAPTER 07 · 田野与未来',
    style: { fontSize: 26, fontWeight: 600, color: C.marigold, letterSpacing: 5, align: 'center', valign: 'middle' },
  });
  const num = extPageNum('p23-num', 23, C.onDarkMuted);
  const title = t({
    id: 'p23-title', x: 120, y: 176, width: 1680, height: 140, text: '田野与未来',
    style: { fontFamily: SERIF_FONT, fontSize: 112, fontWeight: 900, color: C.onDark, align: 'center', valign: 'middle', letterSpacing: 10, lineHeight: 1.15 },
  });
  const subtitle = t({
    id: 'p23-sub', x: 360, y: 330, width: 1200, height: 56, text: '让光合作用服务粮食安全与碳中和',
    style: { fontSize: 34, fontWeight: 600, color: C.marigold, align: 'center', valign: 'middle', letterSpacing: 2 },
  });
  const ruleLine = shape('rect', { id: 'p23-rule', name: '中央引导线', x: 936, y: 408, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: C.marigold } });
  const desc = t({
    id: 'p23-desc', name: '章节导语', x: 410, y: 426, width: 1100, height: 34, text: '最后一站，我们把镜头拉远：从一间温室、一片田野，到整个星球的碳循环。',
    style: { fontSize: 22, fontWeight: 400, color: '#CFE3D7', align: 'center', valign: 'middle' },
  });

  // 三张任务卡
  const cardSpecs = [
    { id: 'p23-card-1', iconName: 'flask', accent: C.marigold, tint: '#FBF0D3', title: '温室调参挑战', body: '拖动光照与 CO₂ 滑块，限时 60 秒把两项参数都调进最优区，拿下“调参大师”称号。', hotspotLabel: '玩法', tip: '玩法：拖动光照与 CO₂ 滑块，把两项都调到 70% 以上，在 60 秒倒计时内点击「提交调参」即可通关。' },
    { id: 'p23-card-2', iconName: 'globe', accent: C.leafLight, tint: '#DDF5F0', title: '碳中和与人工光合', body: '从“碳达峰、碳中和”到人工光合作用，看一片叶子如何连接国家战略与前沿科技。', hotspotLabel: '背景', tip: '背景：我国提出 2030 年前碳达峰、2060 年前碳中和；植树造林、保护湿地都是增加“碳汇”的重要途径。' },
    { id: 'p23-card-3', iconName: 'target', accent: C.coral, tint: '#FFE8E0', title: '实验设计与复盘', body: '用变量控制法设计实验，再用知识网络把整课串成一张“能量地图”，完成收官。', hotspotLabel: '复盘', tip: '复盘：先完成流水线排序与填空，再翻卡自测；三关全部通过，本课收官。' },
  ];
  const cards = cardSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `${spec.id}-bg`, name: `任务卡 ${i + 1} 底板`, x: 0, y: 0, width: 500, height: 270, radius: 28, fill: { type: 'solid', color: C.forestSoft }, stroke: { color: C.leaf, width: 2 }, shadow: cardShadow }),
      icon({ id: `${spec.id}-icon`, name: `任务卡 ${i + 1} 图标`, x: 28, y: 26, width: 56, height: 56, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: '#1B6B4C' }, radius: 16 }),
      t({ id: `${spec.id}-title`, name: `任务卡 ${i + 1} 标题`, x: 28, y: 102, width: 444, height: 46, text: spec.title, style: { fontSize: 28, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: `${spec.id}-body`, name: `任务卡 ${i + 1} 正文`, x: 28, y: 156, width: 444, height: 98, text: spec.body, style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
      hotspot({ id: `${spec.id}-hs`, name: `热点 · ${spec.title}`, x: 430, y: 22, width: 44, height: 44, label: spec.hotspotLabel, labelColor: C.onDark, labelPosition: 'left', color: spec.accent, pulse: true, tipWidth: 330, tip: spec.tip }),
    ],
    { id: spec.id, name: `第七站任务卡 ${i + 1} · ${spec.title}`, x: 120 + i * 590, y: 466, width: 500, height: 270 },
  ));

  const cta = btn({
    id: 'p23-cta', name: '进入：温室调参挑战按钮', x: 120, y: 852, width: 420, height: 70,
    label: '进入：温室调参挑战', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.marigold, hoverBackground: '#FFD166', textColor: '#143224', fontSize: 27, fontWeight: 700, radius: 35, borderColor: C.marigold, paddingX: 30 },
  });
  interact(cta, 'click', [act.goto('photo-greenchallenge')]);
  const skipCarbon = btn({
    id: 'p23-skip-carbon', name: '快进：碳中和按钮', x: 566, y: 858, width: 280, height: 58,
    label: '快进：碳中和', icon: 'globe', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.leaf, borderWidth: 2, paddingX: 20 },
  });
  interact(skipCarbon, 'click', [act.goto('photo-carbon')]);
  const skipReview = btn({
    id: 'p23-skip-review', name: '快进：知识网络复盘按钮', x: 866, y: 858, width: 260, height: 58,
    label: '快进：复盘', icon: 'layers', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forestSoft, hoverBackground: '#26786D', textColor: C.onDark, fontSize: 22, fontWeight: 600, radius: 29, borderColor: C.leaf, borderWidth: 2, paddingX: 20 },
  });
  interact(skipReview, 'click', [act.goto('photo-review')]);
  const hint = t({
    id: 'p23-hint', x: 1150, y: 870, width: 600, height: 34, text: '三张任务卡右上角有热点，可以先点开看简介再出发。',
    style: { fontSize: 19, color: C.onDarkMuted, valign: 'middle' },
  });
  const footer = extFooter('p23-footer', 23, '第七站 · 田野与未来（章节过场）');

  add(p, halo, sun, leafA, leafB, kicker, num, title, subtitle, ruleLine, desc, ...cards, cta, skipCarbon, skipReview, hint, footer);

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { startMode: 'delay', delay: 120, duration: 680 });
  animate(subtitle, 'fadeIn', { startMode: 'delay', delay: 300 });
  animate(ruleLine, 'wipeIn', { startMode: 'delay', delay: 380, duration: 520 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 440 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 480 + i * 100, duration: 620 }));
  cards.forEach((card, i) => animate(card.children[card.children.length - 1], 'pop', { startMode: 'delay', delay: 760 + i * 60 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 760 });
  animate(skipCarbon, 'riseIn', { startMode: 'delay', delay: 820 });
  animate(skipReview, 'riseIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 900 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 960, duration: 420 });
  animate(halo, 'pulseLoop', { startMode: 'delay', delay: 0, duration: 5400 });
  animate(sun, 'spinLoop', { startMode: 'delay', delay: 0, duration: 64000, easing: 'linear' });
  animate(leafA, 'float', { startMode: 'delay', delay: 260, duration: 5600 });
  animate(cta, 'pop', { trigger: 'click', duration: 420 });

  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到最后一站“田野与未来”。我们把镜头从叶绿体拉远：一间温室、一片田野，再到整个地球的碳循环。这一站有三件事：先在「温室调参挑战」里拖动光照和 CO₂ 滑块，限时 60 秒把两项都调进 70% 以上的最优区；接着在「碳中和与人工光合」中理解碳达峰、碳中和与光合作用的关系；最后用「实验设计与复盘」检验变量控制思路，并把整课串成一张能量地图。三张任务卡右上角都有热点，可以点开看简介；点「进入：温室调参挑战」开始，或者用「快进」按钮直接跳到碳中和或复盘页。',
    goal: '明确最后一站的三项任务，把光合作用从细胞微观延伸到农业生产、国家“双碳”目标与个人生活。',
    points: [
      '第一件事：温室调参挑战，用滑块把光照和 CO₂ 都调到 70% 以上。',
      '第二件事：理解“碳达峰、碳中和”，知道植树造林、保护湿地是增加碳汇的重要途径。',
      '第三件事：用变量控制法设计实验，并用知识网络完成全课复盘。',
      '主线回收：光能 → 化学能 → 有机物，光合作用是生物圈能量流动的起点。',
    ],
    question: '如果你是一座城市的“碳中和顾问”，你会提出哪些与光合作用有关的“增汇”建议？',
    answer: '可以建议扩大城市绿地与立体绿化、保护湿地与林地、推广高光效作物与精准温室管理、减少夜间不必要的升温等，都是为了增加 CO₂ 的固定量或减少有机物的额外消耗。',
    operation: '点击三张任务卡右上角的热点查看简介；点击「进入：温室调参挑战」进入第 24 页，或点击「快进：碳中和」「快进：复盘」跳到对应页面；按 F 切换全屏。',
    transition: '先来玩玩第一件事——限时 60 秒的「温室调参挑战」。',
  });
  return p;
}

// ---------------------------------------------------------------- 24 温室调参计时挑战（小游戏）

function buildGreenChallengePage(): Page {
  const p = page(
    'photo-greenchallenge', '温室调参计时挑战',
    { type: 'gradient', color: '#F1F8F3', color2: '#E3F0E6', angle: 160 },
    { type: 'zoom', duration: 380, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p24-kicker', '玩法闯关 · GREENHOUSE TUNING');
  const num = extPageNum('p24-num', 24);
  const title = t({
    id: 'p24-title', x: 120, y: 136, width: 1480, height: 86, text: '温室调参挑战：限时 60 秒，把参数调进“最优区”',
    style: { fontFamily: SERIF_FONT, fontSize: 50, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p24-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '拖动光照强度与 CO₂ 浓度两个滑块，让两项都达到 70% 以上，再点「提交调参」；倒计时给你一点压力，可以多次提交。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：调节面板
  const lightSlider = slider({
    id: 'p24-slider-light', name: '光照强度滑块', x: 32, y: 68, width: 536, height: 108,
    label: '光照强度', min: 0, max: 100, step: 5, value: 30, unit: '%', decimals: 0,
    showValue: true, variableName: 'photo_green_light', syncFromVariable: true,
    trackColor: C.track, fillColor: C.marigold, thumbColor: C.coral, textColor: C.forest, fontSize: 20,
  });
  const co2Slider = slider({
    id: 'p24-slider-co2', name: 'CO₂ 浓度滑块', x: 32, y: 184, width: 536, height: 108,
    label: 'CO₂ 浓度', min: 0, max: 100, step: 5, value: 30, unit: '%', decimals: 0,
    showValue: true, variableName: 'photo_green_co2', syncFromVariable: true,
    trackColor: C.track, fillColor: C.leaf, thumbColor: C.marigold, textColor: C.forest, fontSize: 20,
  });
  const panel = group(
    [
      shape('roundRect', { id: 'p24-panel-bg', name: '调节面板底板', x: 0, y: 0, width: 600, height: 440, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p24-panel-icon', name: '调节面板图标', x: 32, y: 18, width: 44, height: 44, icon: 'settings', color: C.forest, strokeWidth: 2.1, background: { type: 'solid', color: '#E2F2EA' }, radius: 14 }),
      t({ id: 'p24-panel-title', name: '调节面板标题', x: 88, y: 18, width: 320, height: 44, text: '① 调节两个变量', style: { fontSize: 28, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p24-panel-note', name: '调节面板提示', x: 416, y: 24, width: 152, height: 32, text: '拖动即更新', style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle' } }),
      lightSlider,
      co2Slider,
      t({ id: 'p24-readout', name: '当前设定动态读数', x: 32, y: 300, width: 536, height: 44, text: '当前设定：光照 {{photo_green_light}}% · CO₂ {{photo_green_co2}}%', background: { type: 'solid', color: C.note }, radius: 14, padding: 4, style: { fontSize: 22, fontWeight: 700, color: C.forest, align: 'center', valign: 'middle' } }),
      t({ id: 'p24-panel-goal', name: '面板通关条件', x: 32, y: 358, width: 536, height: 56, text: '通关条件：光照 ≥ 70% 且 CO₂ ≥ 70%，两项同时达标才算成功。', style: { fontSize: 19, fontWeight: 600, color: C.leafDark, lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p24-panel', name: '温室参数调节面板', x: 120, y: 280, width: 600, height: 440 },
  );

  const ledgerNote = group(
    [
      shape('roundRect', { id: 'p24-ledger-bg', name: '温室小账本底板', x: 0, y: 0, width: 600, height: 150, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p24-ledger-icon', name: '温室小账本图标', x: 20, y: 22, width: 44, height: 44, icon: 'chartLine', color: C.marigoldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p24-ledger-title', name: '温室小账本标题', x: 78, y: 18, width: 480, height: 36, text: '温室小账本', style: { fontSize: 23, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p24-ledger-body', name: '温室小账本正文', x: 78, y: 58, width: 500, height: 76, text: '净光合速率 = 总光合速率 − 呼吸速率；温室“白天升温、夜间降温”能减少呼吸消耗，帮作物多攒有机物。', style: { fontSize: 17, fontWeight: 400, color: '#56431D', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'p24-ledger', name: '温室小账本', x: 120, y: 740, width: 600, height: 150 },
  );

  // 右上：通关条件卡 + 计时器
  const goalCard = group(
    [
      shape('roundRect', { id: 'p24-goal-bg', name: '通关条件卡底板', x: 0, y: 0, width: 620, height: 200, radius: 28, fill: { type: 'solid', color: '#EAF6EF' }, stroke: { color: '#B7DCC6', width: 2 }, shadow: cardShadow }),
      icon({ id: 'p24-goal-icon', name: '通关条件卡图标', x: 26, y: 24, width: 50, height: 50, icon: 'target', color: C.leafDark, strokeWidth: 2.1, background: { type: 'solid', color: '#FFFFFF' }, radius: 14 }),
      t({ id: 'p24-goal-title', name: '通关条件卡标题', x: 92, y: 22, width: 420, height: 42, text: '通关条件 · 最优区', style: { fontSize: 26, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p24-goal-desc', name: '通关条件卡说明', x: 92, y: 68, width: 500, height: 36, text: '两项都要达到 70% 以上才算成功', style: { fontSize: 20, fontWeight: 500, color: C.body, valign: 'middle' } }),
      t({ id: 'p24-goal-pill-1', name: '通关条件 · 光照', x: 92, y: 124, width: 220, height: 48, text: '光照 ≥ 70%', background: { type: 'solid', color: '#FBF0D3' }, radius: 24, padding: 4, style: { fontSize: 20, fontWeight: 700, color: C.marigoldInk, align: 'center', valign: 'middle' } }),
      t({ id: 'p24-goal-pill-2', name: '通关条件 · CO₂', x: 328, y: 124, width: 220, height: 48, text: 'CO₂ ≥ 70%', background: { type: 'solid', color: '#E2F2EA' }, radius: 24, padding: 4, style: { fontSize: 20, fontWeight: 700, color: C.leafDark, align: 'center', valign: 'middle' } }),
    ],
    { id: 'p24-goal', name: '通关条件卡', x: 760, y: 280, width: 620, height: 200 },
  );
  const greenTimer = timer({
    id: 'p24-timer', name: '调参 60 秒倒计时', x: 1420, y: 280, width: 380, height: 200,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！再提交试试吧',
    style: { color: C.forest, bg: C.cream, borderColor: C.rule, accent: C.leaf, fontSize: 46, radius: 24 },
    shadow: cardShadow,
  });

  const submitBtn = btn({
    id: 'p24-submit', name: '提交调参按钮', x: 760, y: 500, width: 260, height: 58,
    label: '提交调参', icon: 'target', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 24, fontWeight: 700, radius: 29, borderColor: C.forest, paddingX: 20 },
  });
  const resetBtn = ghostBtn({ id: 'p24-reset', name: '重置参数按钮', label: '重置参数', x: 1040, y: 500, width: 200, height: 58, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  const triesText = t({
    id: 'p24-tries', x: 1260, y: 510, width: 540, height: 40, text: '已提交：{{photo_green_tries}} 次',
    style: { fontSize: 21, fontWeight: 600, color: C.body, valign: 'middle' },
  });

  // 四张叠放的提交结果面板
  const resultSpecs: {
    id: string; iconName: string; accent: string; tint: string; title: string; body: string; visible: boolean;
    titleColor?: string; bodyColor?: string; stroke?: string;
  }[] = [
    { id: 'p24-res-win', iconName: 'trophy', accent: '#15803D', tint: '#E8F8EF', title: '挑战成功！光照与 CO₂ 双达标', body: '两项都进入 70% 以上，光合速率接近饱和；此时温度、酶活性和色素含量成为新的限制因素，可继续优化。', visible: false, titleColor: '#166534', bodyColor: '#1F5B3A', stroke: '#34D399' },
    { id: 'p24-res-light', iconName: 'sun', accent: '#C98A12', tint: '#FBF0D3', title: '还差一步：光照不足', body: '光照低于 70%，光反应产能不足，先把光照滑块往右拉；回忆光饱和点曲线：在平台之前，光照是主要限制因素。', visible: false },
    { id: 'p24-res-co2', iconName: 'cloud', accent: C.leaf, tint: '#E2F2EA', title: '还差一步：CO₂ 不足', body: 'CO₂ 低于 70%，暗反应原料不足，C₃ 生成减少；农业生产中可通过增施 CO₂ 气肥解决。', visible: false },
    { id: 'p24-res-both', iconName: 'warning', accent: '#C2522F', tint: '#FDE8DF', title: '起步阶段：两项都偏低', body: '光照和 CO₂ 都低于 70%，先把两个滑块都拉起来，再点击「提交调参」看看结果。', visible: true, stroke: '#F4B7A0' },
  ];
  const results = resultSpecs.map((spec) => extPanel({
    id: spec.id, name: `调参结果 · ${spec.title.slice(0, 8)}`, x: 760, y: 578, width: 1040, height: 210, visible: spec.visible,
    iconName: spec.iconName, accent: spec.accent, tint: spec.tint, title: spec.title, body: spec.body,
    titleColor: spec.titleColor, bodyColor: spec.bodyColor, stroke: spec.stroke,
  }));
  const resultIds = resultSpecs.map((spec) => spec.id);
  const showResult = (target: string): Action[] => [
    ...resultIds.filter((id) => id !== target).map((id) => act.hide(id, 'fade')),
    act.show(target, 'pop'),
  ];

  const suggestion = t({
    id: 'p24-suggestion', x: 760, y: 802, width: 1040, height: 60,
    text: '建议路线：把光照调到 80% 左右，再把 CO₂ 调到 80% 左右，然后提交——再想一想，此时还能继续提高的限制因素是什么？',
    style: { fontSize: 18, color: C.muted, lineHeight: 1.5, wrap: true },
  });
  const confettiEffect = effect({
    id: 'p24-confetti', name: '调参成功彩带', x: 120, y: 280, width: 1680, height: 600,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  interact(submitBtn, 'click', [
    act.audio('photo-asset-click', false),
    act.addVar('photo_green_tries', '1'),
    act.branch(when('photo_green_light', 'gte', '70'), [
      act.branch(when('photo_green_co2', 'gte', '70'), [
        ...showResult('p24-res-win'),
        act.show('p24-confetti', 'none'),
        act.audio('photo-asset-success', false),
      ], [ ...showResult('p24-res-co2') ]),
    ], [
      act.branch(when('photo_green_co2', 'gte', '70'), [ ...showResult('p24-res-light') ], [ ...showResult('p24-res-both') ]),
    ]),
  ]);
  animate(submitBtn, 'pop', { trigger: 'click', duration: 360 });

  const clearGreenPanels = (effectKind: 'fade' | 'none'): Action[] => [
    act.hide('p24-res-win', effectKind),
    act.hide('p24-res-light', effectKind),
    act.hide('p24-res-co2', effectKind),
    act.show('p24-res-both', 'none'),
    act.hide('p24-confetti', 'none'),
  ];
  const resetGreen = (): Action[] => [
    act.setVar('photo_green_light', '30'),
    act.setVar('photo_green_co2', '30'),
    act.setVar('photo_green_tries', '0'),
    ...clearGreenPanels('fade'),
  ];
  // 进入页面时只复位结果面板与提交次数，保留上次的滑块设定（滑块构建时按变量初始化，避免读数与滑块不同步）
  const enterGreen = (): Action[] => [
    act.setVar('photo_green_tries', '0'),
    ...clearGreenPanels('none'),
  ];
  interact(resetBtn, 'click', [act.audio('photo-asset-click', false), ...resetGreen(), act.resetPage()]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p24', nextLabel: '继续：碳中和', nextPageId: 'photo-carbon', ctaWidth: 360 });
  const hint = t({
    id: 'p24-hint', x: 700, y: 928, width: 600, height: 34, text: '点「重置参数」或按 R 回到初始设定（30% / 30%）；按 F 切换全屏。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p24-footer', 24, '温室调参计时挑战');

  add(
    p, kicker, num, title, sub, panel, ledgerNote, goalCard, greenTimer, submitBtn, resetBtn, triesText,
    ...results, suggestion, confettiEffect, prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', enterGreen());
  interact(p, 'keyDown', [act.audio('photo-asset-click', false), ...resetGreen(), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(panel, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 600 });
  animate(ledgerNote, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(goalCard, 'zoomIn', { startMode: 'delay', delay: 240, duration: 560 });
  animate(greenTimer, 'riseIn', { startMode: 'delay', delay: 300, duration: 560 });
  animate(submitBtn, 'zoomIn', { startMode: 'delay', delay: 400 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 440 });
  animate(triesText, 'fadeIn', { startMode: 'delay', delay: 480 });
  animate(results[3], 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(suggestion, 'fadeIn', { startMode: 'delay', delay: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关把“限制因素”变成了一次限时挑战。先请学生动手拖动两个滑块：左边是光照强度，右边是 CO₂ 浓度，动态读数会实时显示“当前设定：光照 xx% · CO₂ xx%”。通关条件是两项都要达到 70% 以上，可以点右侧计时器开始 60 秒倒计时。点「提交调参」会立刻按规则给出结果：两项都达标 → 挑战成功并撒彩带；光照不足 → 提示先补光；CO₂ 不足 → 提示增施 CO₂ 气肥；两项都偏低 → 提示先拉起来。每次提交都会记录“已提交 x 次”。可以追问：两项都调到 80% 以后，还能靠什么继续提高光合速率？答案是温度、酶活性、色素含量等其他限制因素。想重来点「重置参数」或按 R 键。',
    goal: '在限时调参中体验“限制因素”与“最适条件”的思想，能根据提交结果判断主要限制因素并说出改进方向。',
    points: [
      '通关条件：光照与 CO₂ 浓度同时达到 70% 以上。',
      '光照不足时，光反应产能不足，光照是主要限制因素；CO₂ 不足时，暗反应原料不足。',
      '两项都达标后接近饱和，温度、酶活性与色素含量成为新的限制因素。',
      '每次提交都会计入“已提交 x 次”，可反复调整参数试验。',
    ],
    question: '如果光照、CO₂ 都调到 90%，光合速率还会继续明显上升吗？为什么？',
    answer: '不会明显上升。此时光照与 CO₂ 已经较充足，曲线接近饱和平台；温度、酶的数量与活性、色素含量等成为新的限制因素，继续加大光照或 CO₂ 收益很小，还可能带来高温灼伤等副作用。',
    operation: '拖动左侧两个滑块调整光照强度与 CO₂ 浓度；点击右侧「提交调参」查看结果面板，点击计时器开始 60 秒倒计时；点击「重置参数」或按 R 回到 30% / 30%；按 F 切换全屏。',
    transition: '温室里的“调参”只是开始，下一页把视野放大到整个星球的碳循环与“双碳”目标。',
  });
  return p;
}

// ---------------------------------------------------------------- 25 光合作用与碳中和

function buildCarbonPage(): Page {
  const p = page(
    'photo-carbon', '光合作用与碳中和',
    { type: 'gradient', color: '#F5F9F1', color2: '#E7F1E1', angle: 160 },
    { type: 'slideUp', duration: 480, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p25-kicker', '跨学科 · CARBON NEUTRALITY');
  const num = extPageNum('p25-num', 25);
  const title = t({
    id: 'p25-title', x: 120, y: 136, width: 1480, height: 86, text: '从一片叶子到一座星球：光合作用与碳中和',
    style: { fontFamily: SERIF_FONT, fontSize: 50, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p25-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '“碳达峰、碳中和”目标里，每一片叶子都在参与碳循环；读一读数据卡、走一遍碳流向，再检验你的理解。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 上排：三张数据卡
  const statSpecs = [
    { iconName: 'globe', accent: C.leaf, tint: '#E2F2EA', big: '≈ 1000 亿吨', label: '全球每年光合作用固定的碳量（数量级估算）', hotspotLabel: '碳汇数据', tip: '全球光合作用每年固定约 1000 亿吨碳（数量级估算），远大于人类活动年排放量，是地球碳循环的“主力泵”。' },
    { iconName: 'cloud', accent: '#C98A12', tint: '#FBF0D3', big: '≈ 21%', label: '大气中的氧气占比，几乎全部来自光合作用', hotspotLabel: '氧气来源', tip: '大气中约 21% 是氧气，其中绝大部分来自光合作用中水的光解——“保护森林就是保护呼吸”。' },
    { iconName: 'target', accent: C.coral, tint: '#FDE8DF', big: '2060', label: '我国计划实现碳中和的年份（2030 年前碳达峰）', hotspotLabel: '双碳目标', tip: '我国提出 2030 年前实现碳达峰、2060 年前实现碳中和；减排与增汇并举，光合作用是“增汇”的核心。' },
  ];
  const statCards = statSpecs.map((spec, i) => group(
    [
      shape('roundRect', { id: `p25-stat-${i + 1}-bg`, name: `数据卡 ${i + 1} 底板`, x: 0, y: 0, width: 520, height: 184, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      shape('rect', { id: `p25-stat-${i + 1}-bar`, name: `数据卡 ${i + 1} 色条`, x: 0, y: 26, width: 8, height: 132, radius: 4, fill: { type: 'solid', color: spec.accent } }),
      icon({ id: `p25-stat-${i + 1}-icon`, name: `数据卡 ${i + 1} 图标`, x: 26, y: 20, width: 46, height: 46, icon: spec.iconName, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.tint }, radius: 14 }),
      t({ id: `p25-stat-${i + 1}-big`, name: `数据卡 ${i + 1} 数值`, x: 26, y: 74, width: 390, height: 58, text: spec.big, style: { fontFamily: SERIF_FONT, fontSize: 42, fontWeight: 800, color: C.forest, valign: 'middle', lineHeight: 1.2 } }),
      t({ id: `p25-stat-${i + 1}-label`, name: `数据卡 ${i + 1} 说明`, x: 26, y: 134, width: 450, height: 36, text: spec.label, style: { fontSize: 17, fontWeight: 500, color: C.muted, valign: 'middle' } }),
      hotspot({ id: `p25-stat-${i + 1}-hs`, name: `热点 · ${spec.hotspotLabel}`, x: 450, y: 18, width: 44, height: 44, label: spec.hotspotLabel, labelColor: C.forest, labelPosition: 'left', color: spec.accent, pulse: true, tipWidth: 320, tip: spec.tip }),
    ],
    { id: `p25-stat-${i + 1}`, name: `碳中和数据卡 ${i + 1}`, x: 120 + i * 580, y: 278, width: 520, height: 184 },
  ));

  // 左下：选择题
  const carbonQuiz = quiz({
    id: 'p25-quiz', name: '碳中和与光合作用选择题', x: 120, y: 490, width: 880, height: 400,
    prefix: '跨学科 · 第 1 题',
    question: '下列关于“碳中和”与光合作用的说法，正确的是？',
    options: [
      { id: 'p25-opt-a', text: '植树造林、保护湿地可增加碳汇，有助于实现碳中和', correct: true },
      { id: 'p25-opt-b', text: '光合作用只释放 CO₂，对碳平衡没有影响', correct: false },
      { id: 'p25-opt-c', text: '只要夜间升温，就能增加作物有机物的积累', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'photo_carbon_quiz',
    explanation: '绿色植物通过光合作用固定 CO₂，是陆地碳汇的核心；植树造林、保护湿地、提高光合效率都能增汇，而夜间升温会增加呼吸消耗。',
    correctText: '答对了！光合作用是“增汇”的核心。',
    wrongText: '再想想：光合作用是吸收还是释放 CO₂？夜间升温会怎样？',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      fontSize: 20, questionSize: 26, radius: 20,
    },
  });

  // 右中：碳流向步骤条
  const carbonFlow = stepper({
    id: 'p25-stepper', name: '碳中和碳流向步骤条', x: 1030, y: 490, width: 770, height: 190,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_carbon_flow',
    steps: [
      { id: 'p25-step-1', title: '排放 CO₂', desc: '化石燃料燃烧释放温室气体', icon: 'fire' },
      { id: 'p25-step-2', title: '光合固碳', desc: '植物把 CO₂ 固定为有机物', icon: 'leaf' },
      { id: 'p25-step-3', title: '减排增汇', desc: '减排与碳汇并举实现中和', icon: 'shield' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 18, descSize: 13, radius: 16,
    },
    shadow: cardShadow,
  });

  // 右下：增汇三招
  const actionCard = group(
    [
      shape('roundRect', { id: 'p25-action-bg', name: '增汇三招底板', x: 0, y: 0, width: 770, height: 190, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p25-action-icon', name: '增汇三招图标', x: 22, y: 20, width: 44, height: 44, icon: 'leaf', color: C.marigoldDeep, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE7BC' }, radius: 14 }),
      t({ id: 'p25-action-title', name: '增汇三招标题', x: 80, y: 18, width: 400, height: 38, text: '增汇三招 · 让叶子多“吃”碳', style: { fontSize: 23, fontWeight: 700, color: C.marigoldInk, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p25-action-body', name: '增汇三招正文', x: 80, y: 64, width: 660, height: 112, text: '① 植树造林、退耕还林，扩大绿色“碳库”；\n② 保护湿地与海洋生态系统，守住天然碳汇；\n③ 选育高光效作物、推广温室精准管理。', style: { fontSize: 18, fontWeight: 400, color: '#56431D', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'p25-action', name: '增汇三招卡', x: 1030, y: 700, width: 770, height: 190 },
  );

  const { prev, cta } = extNav({ prefix: 'p25', nextLabel: '继续：实验设计闯关', nextPageId: 'photo-expdesign', ctaWidth: 340 });
  const hint = t({
    id: 'p25-hint', x: 660, y: 928, width: 620, height: 34, text: '点数据卡热点看补充说明，点步骤条梳理“排放 → 固碳 → 中和”。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p25-footer', 25, '光合作用与碳中和');

  add(
    p, kicker, num, title, sub, ...statCards, carbonQuiz, carbonFlow, actionCard, prev, cta, hint, footer,
  );

  interact(p, 'pageEnter', [act.setVar('photo_carbon_quiz', ''), act.setVar('photo_carbon_flow', '0')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  statCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 90, duration: 600 }));
  statCards.forEach((card, i) => animate(card.children[card.children.length - 1], 'pop', { startMode: 'delay', delay: 520 + i * 60 }));
  animate(carbonQuiz, 'slideInLeft', { startMode: 'delay', delay: 380, duration: 600 });
  animate(carbonFlow, 'slideInRight', { startMode: 'delay', delay: 440, duration: 600 });
  animate(actionCard, 'riseIn', { startMode: 'delay', delay: 540, duration: 560 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '把视野放到整个星球：光合作用是地球碳循环的“主力泵”。先看三张数据卡并点击热点：全球光合作用每年固定约 1000 亿吨碳（数量级估算）；大气中约 21% 的氧气几乎全部来自水的光解；我国提出 2030 年前碳达峰、2060 年前碳中和。再点右侧步骤条，按“排放 CO₂ → 光合固碳 → 减排增汇”梳理碳流向，可以追问：为什么说“碳中和”不是简单“种树抵消”？引导学生说出减排与增汇并举、还涉及产业结构与能源转型。接着看“增汇三招”，最后完成选择题：正确答案是植树造林、保护湿地可增加碳汇；光合作用吸收 CO₂ 而不是释放，夜间升温还会增加呼吸消耗。',
    goal: '理解光合作用在碳循环与“双碳”目标中的核心地位，知道碳达峰、碳中和的含义以及植树造林、保护湿地等增汇途径。',
    points: [
      '光合作用每年固定约 1000 亿吨碳（数量级估算），是地球碳循环的主力。',
      '大气中约 21% 的氧气几乎全部来自光合作用的水光解。',
      '我国目标：2030 年前碳达峰、2060 年前碳中和，减排与增汇并举。',
      '增汇三招：植树造林、保护湿地与海洋、选育高光效作物与温室精准管理。',
    ],
    question: '为什么说“保护森林就是保护我们的呼吸”？',
    answer: '森林等绿色植物通过光合作用吸收 CO₂、释放 O₂，大气中的氧气几乎全部来自光合作用；森林减少会让 CO₂ 吸收减少、O₂ 供应减少，同时破坏碳汇，影响气候稳定。',
    operation: '点击三张数据卡上的热点查看补充说明；点击右侧步骤条切换环节；在左下选择题中作答查看解析；按 R 重置本页作答，按 F 切换全屏。',
    transition: '理解了“为什么”，下一页我们练习“怎样证明”：用变量控制法完成一次实验设计闯关。',
  });
  return p;
}

// ---------------------------------------------------------------- 26 实验设计闯关（小游戏）

function buildExpDesignPage(): Page {
  const p = page(
    'photo-expdesign', '实验设计闯关',
    { type: 'gradient', color: '#F5F9F2', color2: '#E6F1E0', angle: 160 },
    { type: 'cube', duration: 400, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p26-kicker', '玩法闯关 · EXPERIMENT DESIGN');
  const num = extPageNum('p26-num', 26);
  const title = t({
    id: 'p26-title', x: 120, y: 136, width: 1500, height: 86, text: '实验设计闯关：用变量控制法设计一次“光强影响光合速率”实验',
    style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p26-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '三步做出决策：选材分组、控制无关变量、处理数据与结论。每一步选对会立刻给出反馈，三步全对即通关。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左：探究任务卡（深绿底，与内容页形成反差）
  const missionCard = group(
    [
      shape('roundRect', { id: 'p26-mission-bg', name: '探究任务底板', x: 0, y: 0, width: 500, height: 600, radius: 28, fill: { type: 'linear', color: C.forest, color2: '#1B5B42', angle: 160, opacity: 1 }, stroke: { color: C.leaf, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p26-mission-icon', name: '探究任务图标', x: 28, y: 28, width: 56, height: 56, icon: 'flask', color: C.marigold, strokeWidth: 2.1, background: { type: 'solid', color: '#1B6B4C' }, radius: 16 }),
      t({ id: 'p26-mission-title', name: '探究任务标题', x: 28, y: 100, width: 444, height: 46, text: '探究任务', style: { fontSize: 30, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'p26-mission-body', name: '探究任务正文', x: 28, y: 154, width: 444, height: 150, text: '探究“光照强度对光合速率的影响”。自变量是光照强度，因变量是光合速率（可用单位时间 O₂ 释放量表示）。', style: { fontSize: 19, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.65, wrap: true } }),
      t({ id: 'p26-mission-rule', name: '变量三问', x: 28, y: 320, width: 444, height: 158, text: '变量三问：\n① 自变量 —— 我们要改变什么？\n② 因变量 —— 我们要测什么？\n③ 无关变量 —— 必须保持相同且适宜。', style: { fontSize: 18, fontWeight: 400, color: C.onDarkSoft, lineHeight: 1.7, wrap: true } }),
      t({ id: 'p26-score', name: '设计进度动态文本', x: 28, y: 496, width: 444, height: 52, text: '设计进度：{{photo_exp_score}} / 3 步', background: { type: 'solid', color: '#1B6B4C' }, radius: 16, padding: 4, style: { fontSize: 22, fontWeight: 700, color: C.marigold, align: 'center', valign: 'middle' } }),
      t({ id: 'p26-state', name: '设计状态动态提示', x: 28, y: 556, width: 444, height: 34, text: `{{photo_exp_score == "3" ? "设计通关！可以开始实验了" : "按顺序完成三步设计"}}`, style: { fontSize: 18, fontWeight: 500, color: '#B7D2C3', align: 'center', valign: 'middle' } }),
    ],
    { id: 'p26-mission', name: '实验设计任务卡', x: 120, y: 280, width: 500, height: 600 },
  );

  // 右：三步决策
  const stepRows = [
    { key: 's1', label: '第 1 步 · 选材与分组', y: 280, options: [
      { key: 'a', label: '只取 1 株健壮植物直接测', correct: false },
      { key: 'b', label: '多株长势相同，随机均分，每组 ≥3 株', correct: true },
      { key: 'c', label: '取大小不同的植株各 2 株', correct: false },
    ], feedback: `第 1 步 · 选材与分组：{{photo_exp_s1 == "1" ? "✓ 正确：多株、长势相同、随机均分、每组 ≥3 株，可以减小偶然误差。" : photo_exp_s1 == "0" ? "✗ 再想想：样本太少或分组不均，结果偶然性太大。" : "选择你认为最科学的取材与分组方案。"}}` },
    { key: 's2', label: '第 2 步 · 控制无关变量', y: 500, options: [
      { key: 'a', label: '各组温度、CO₂ 浓度相同且适宜', correct: true },
      { key: 'b', label: '让各组温度随光照一起升高', correct: false },
      { key: 'c', label: 'CO₂ 浓度随意设置，不必统一', correct: false },
    ], feedback: `第 2 步 · 控制无关变量：{{photo_exp_s2 == "1" ? "✓ 正确：温度、CO₂ 浓度等无关变量要保持相同且适宜。" : photo_exp_s2 == "0" ? "✗ 再想想：无关变量必须控制相同，否则分不清是谁在起作用。" : "选择你认为最合理的变量控制方案。"}}` },
    { key: 's3', label: '第 3 步 · 数据处理与结论', y: 720, options: [
      { key: 'a', label: '只看一株、一次的数据就下结论', correct: false },
      { key: 'b', label: '取各组平均值、重复实验并画曲线', correct: true },
      { key: 'c', label: '把各组数值直接相加作为结果', correct: false },
    ], feedback: `第 3 步 · 数据处理与结论：{{photo_exp_s3 == "1" ? "✓ 正确：取平均值、重复实验、绘制曲线，能减小误差并看出趋势。" : photo_exp_s3 == "0" ? "✗ 再想想：单株单次偶然性大，数据也不能直接相加。" : "选择你认为最科学的处理与结论方式。"}}` },
  ];

  const optionButtons: ButtonNode[] = [];
  const feedbackTexts: TextNode[] = [];
  const labels: TextNode[] = [];
  stepRows.forEach((row) => {
    labels.push(t({
      id: `p26-${row.key}-label`, name: `决策步骤标题 · ${row.label}`, x: 660, y: row.y, width: 1140, height: 34, text: row.label,
      style: { fontSize: 21, fontWeight: 700, color: C.leafDark, valign: 'middle', letterSpacing: 1 },
    }));
    row.options.forEach((opt, index) => {
      const button = btn({
        id: `p26-${row.key}-opt-${opt.key}`, name: `选项 · ${opt.label}`, x: 660 + index * 390, y: row.y + 40, width: 350, height: 58,
        label: opt.label, icon: '', iconPosition: 'left', hoverEffect: 'lift',
        style: { background: C.cream, hoverBackground: '#E1F0E6', textColor: C.forest, fontSize: 16, fontWeight: 600, radius: 20, borderColor: '#B9D0C4', borderWidth: 2, paddingX: 12 },
      });
      optionButtons.push(button);
      const popClip = animate(button, 'pop', { trigger: 'click', duration: 360 });
      const shakeClip = animate(button, 'shake', { trigger: 'click' });
      const varName = `photo_exp_${row.key}`;
      const guard = { condition: when(varName, 'neq', '1') };
      if (opt.correct) {
        interact(button, 'click', [
          act.setVar(varName, '1'),
          act.addVar('photo_exp_score', '1'),
          act.play(button.id, popClip.id),
          act.audio('photo-asset-success', false),
          act.branch(when('photo_exp_score', 'gte', '3'), [
            act.show('p26-badge', 'pop'),
            act.show('p26-confetti', 'none'),
          ], []),
        ], guard);
      } else {
        interact(button, 'click', [
          act.setVar(varName, '0'),
          act.play(button.id, shakeClip.id),
          act.audio('photo-asset-click', false),
        ], guard);
      }
    });
    feedbackTexts.push(t({
      id: `p26-${row.key}-feedback`, name: `步骤反馈 · ${row.label}`, x: 660, y: row.y + 108, width: 1140, height: 52, text: row.feedback,
      style: { fontSize: 18, fontWeight: 500, color: C.body, lineHeight: 1.45, wrap: true, valign: 'middle' },
    }));
  });

  const winBanner = extBanner({
    id: 'p26-badge', name: '实验设计通关横幅', x: 850, y: 440, width: 760, height: 136,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '三步全部选对，实验设计通关！', body: '单一变量、控制无关变量、重复取平均——你已掌握对照实验的设计要点。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const confettiEffect = effect({
    id: 'p26-confetti', name: '实验设计通关彩带', x: 120, y: 280, width: 1680, height: 600,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 40, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const resetExp = (effectKind: 'fade' | 'none'): Action[] => [
    act.setVar('photo_exp_s1', ''),
    act.setVar('photo_exp_s2', ''),
    act.setVar('photo_exp_s3', ''),
    act.setVar('photo_exp_score', '0'),
    act.hide('p26-badge', effectKind),
    act.hide('p26-confetti', 'none'),
  ];
  const resetBtn = ghostBtn({ id: 'p26-reset', name: '重新开始按钮', label: '重新开始', x: 672, y: 916, width: 190, height: 56, icon: 'refresh', iconPosition: 'left', fontSize: 21 });
  interact(resetBtn, 'click', [act.audio('photo-asset-click', false), ...resetExp('fade')]);
  animate(resetBtn, 'pop', { trigger: 'click', duration: 360 });

  const { prev, cta } = extNav({ prefix: 'p26', nextLabel: '继续：食物链与能量', nextPageId: 'photo-foodchain', ctaWidth: 370 });
  const hint = t({
    id: 'p26-hint', x: 880, y: 928, width: 640, height: 34, text: '每步只选一次最科学的方案；选对后本步锁定，按 R 可重置三步。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p26-footer', 26, '实验设计闯关');

  add(p, kicker, num, title, sub, missionCard, ...labels, ...optionButtons, ...feedbackTexts, winBanner, confettiEffect, prev, cta, resetBtn, hint, footer);

  interact(p, 'pageEnter', resetExp('none'));
  interact(p, 'keyDown', [act.audio('photo-asset-click', false), ...resetExp('fade')], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(missionCard, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  labels.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 300 + i * 90, duration: 520 }));
  optionButtons.forEach((item, i) => animate(item, 'riseIn', { startMode: 'delay', delay: 340 + i * 45, duration: 520 }));
  feedbackTexts.forEach((item, i) => animate(item, 'fadeIn', { startMode: 'delay', delay: 420 + i * 90 }));
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(resetBtn, 'riseIn', { startMode: 'delay', delay: 900 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 940 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 1000, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '这一关用“做决策”的方式复习变量控制法。右上有三道决策：第 1 步选材与分组——要取多株长势相同的同种植物、随机均分、每组至少 3 株，才能减小偶然误差；第 2 步控制无关变量——温度、CO₂ 浓度等无关变量必须各组相同且适宜，不能随光照一起变化；第 3 步处理数据与结论——取各组平均值、重复实验并绘制曲线，才能看出“光照强度—光合速率”的趋势。每一步点对会显示绿色对勾反馈并锁定，点错会给出纠正提示，可以再选；三步全对会弹出通关横幅并撒彩带。最后可以追问：如果实验结果是“光照越强光合越快”，这个结论严谨吗？引导学生补充“一定范围内”和“光饱和点”。',
    goal: '能在具体情境中运用“单一变量、控制无关变量、重复取平均”的对照实验原则，并体会科学探究的严谨性。',
    points: [
      '选材与分组：多株、长势相同、随机均分、每组不少于 3 株。',
      '控制无关变量：温度、CO₂ 浓度、植物种类等保持一致且适宜。',
      '数据处理：取平均值、重复实验、绘制曲线，注意“一定范围内”的表述。',
      '三步全对即通关，点错后可重新选择，按 R 可重置全部步骤。',
    ],
    question: '如果测得“光照越强，光合速率越高”，这个结论有什么问题？应该怎样表述？',
    answer: '没有考虑光饱和点。应表述为：在一定范围内，随着光照强度增强，光合速率逐渐增大；超过光饱和点后，受色素和酶的数量等因素限制，光合速率不再继续上升。',
    operation: '在右侧三步决策中各点击一个选项：选对会显示对勾反馈并锁定本步，选错会摇晃并给出纠正提示；点「重新开始」或按 R 重置三步；点「继续：食物链与能量」进入第 27 页；按 F 切换全屏。',
    transition: '实验设计过关了，下一页把光合作用放进整个生态系统，看看能量怎样从叶片走到餐桌。',
  });
  return p;
}

// ---------------------------------------------------------------- 27 从叶片到餐桌

function buildFoodChainPage(): Page {
  const p = page(
    'photo-foodchain', '食物链与能量流动',
    { type: 'gradient', color: '#F7FAF2', color2: '#EAF2E3', angle: 160 },
    { type: 'blinds', duration: 360, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p27-kicker', '生态视野 · FROM LEAF TO TABLE');
  const num = extPageNum('p27-num', 27);
  const title = t({
    id: 'p27-title', x: 120, y: 136, width: 1480, height: 86, text: '从叶片到餐桌：光合作用撑起整条食物链',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p27-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '追踪能量从阳光到餐桌的旅程，再把每个营养级与它的能量来源连一连，并想一想食物链为什么不能太长。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });
  const leafDeco = icon({ id: 'p27-leaf', name: '装饰叶片', x: 1736, y: 150, width: 72, height: 72, icon: 'leaf', color: '#CFE0C9', strokeWidth: 1.6, rotation: 18 });

  // 左：能量金字塔
  const tierBars = [
    { id: 'p27-tier-1', x: 300, y: 84, width: 300, color: '#F4B740', textColor: '#143224', label: '太阳能 · 100%' },
    { id: 'p27-tier-2', x: 240, y: 174, width: 420, color: C.leaf, textColor: C.onDark, label: '生产者（植物）· 光合固定' },
    { id: 'p27-tier-3', x: 180, y: 264, width: 540, color: '#1F7A5C', textColor: C.onDark, label: '初级消费者（食草动物）· 约 10%' },
    { id: 'p27-tier-4', x: 120, y: 354, width: 660, color: '#14532D', textColor: C.onDark, label: '次级消费者（人 / 肉食动物）· 约 1%' },
  ];
  const pyramid = group(
    [
      shape('roundRect', { id: 'p27-chain-bg', name: '能量金字塔底板', x: 0, y: 0, width: 900, height: 560, radius: 28, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      t({ id: 'p27-chain-title', name: '能量金字塔标题', x: 28, y: 20, width: 700, height: 40, text: '能量金字塔 · 每一级只剩约 10%', style: { fontSize: 25, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      ...tierBars.flatMap((bar) => [
        shape('roundRect', { id: bar.id, name: `能量阶梯 · ${bar.label}`, x: bar.x, y: bar.y, width: bar.width, height: 72, radius: 18, fill: { type: 'solid', color: bar.color } }),
        t({ id: `${bar.id}-text`, name: `能量阶梯文字 · ${bar.label}`, x: bar.x, y: bar.y, width: bar.width, height: 72, text: bar.label, style: { fontSize: 21, fontWeight: 700, color: bar.textColor, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      ]),
      t({ id: 'p27-chain-caption', name: '能量金字塔说明', x: 28, y: 452, width: 844, height: 88, text: '能量沿食物链单向流动、逐级递减：每一营养级只有约 10% 的能量传给下一级，所以食物链一般不超过 4～5 级，人类以植物性食物为主也更节能。', style: { fontSize: 18, fontWeight: 400, color: C.body, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'p27-chain', name: '能量金字塔', x: 120, y: 290, width: 900, height: 560 },
  );
  const hsProducer = hotspot({
    id: 'p27-hs-producer', name: '热点 · 生产者', x: 700, y: 468, width: 44, height: 44,
    label: '生产者', labelColor: C.forest, labelPosition: 'right', color: C.marigoldDeep, pulse: true, tipWidth: 320,
    tip: '生产者把光能转化为有机物中的化学能，是生态系统的能量入口；所有其他生物的能量最终都来自这里。',
  });
  const hsConsumer = hotspot({
    id: 'p27-hs-consumer', name: '热点 · 次级消费者', x: 816, y: 650, width: 44, height: 44,
    label: '次级消费者', labelColor: C.forest, labelPosition: 'right', color: C.coral, pulse: true, tipWidth: 320,
    tip: '能量沿食物链逐级递减，约 10% 传到下一营养级；人类以植物性食物为主，能量利用效率更高。',
  });

  // 右上：连线配对
  const foodMatch = matching({
    id: 'p27-match', name: '营养级与能量来源连线配对', x: 1060, y: 290, width: 740, height: 400,
    prompt: '连线：把营养级与它的能量来源连起来',
    leftTitle: '', rightTitle: '',
    pairs: [
      { id: 'p27-pair-1', left: '生产者', right: '通过光合作用固定太阳能' },
      { id: 'p27-pair-2', left: '初级消费者', right: '吃植物获得有机物中的化学能' },
      { id: 'p27-pair-3', left: '次级消费者', right: '吃食草动物获得能量' },
      { id: 'p27-pair-4', left: '分解者', right: '分解遗体，把能量释放为热能' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'photo_food_match',
    explanation: '',
    correctText: '四组全部正确！能量沿食物链逐级传递、逐级递减。',
    wrongText: '还有没配对正确的，再想想每种生物靠什么获得能量。',
    style: {
      promptColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      activeColor: '#FFF7E4', correctColor: '#1F9D6B', wrongColor: '#D95B3F', accent: C.leaf,
      fontSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 右下：翻转卡
  const foodFlip = flip({
    id: 'p27-flip', name: '翻转卡 · 食物链为什么只有 4~5 级', x: 1060, y: 710, width: 740, height: 180,
    radius: 22, titleSize: 22, bodySize: 16, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么食物链一般只有 4～5 个营养级？', body: '提示：能量传递效率大约是多少？点击翻面看答案。', background: C.forest, color: C.onDark, accent: C.marigold },
    back: { title: '能量逐级递减，约 10% 传下去', body: '每一级只有约 10% 的能量传给下一级，到第五级已所剩无几，难以养活更多消费者，所以食物链一般不超过 4～5 级。', background: C.cream, color: C.ink, accent: C.leaf },
  });

  const { prev, cta } = extNav({ prefix: 'p27', nextLabel: '继续：跨学科视角', nextPageId: 'photo-cross', ctaWidth: 360 });
  const hint = t({
    id: 'p27-hint', x: 700, y: 928, width: 600, height: 34, text: '点金字塔上的热点看原理；完成连线配对，再翻卡检验对能量递减的理解。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p27-footer', 27, '从叶片到餐桌');

  add(p, kicker, num, title, sub, leafDeco, pyramid, hsProducer, hsConsumer, foodMatch, foodFlip, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('photo_food_match', '')]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(leafDeco, 'sway', { startMode: 'delay', delay: 300, duration: 7000 });
  animate(pyramid, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  animate(hsProducer, 'pop', { startMode: 'delay', delay: 500 });
  animate(hsConsumer, 'pop', { startMode: 'delay', delay: 560 });
  animate(foodMatch, 'slideInRight', { startMode: 'delay', delay: 260, duration: 620 });
  animate(foodFlip, 'card-flip', { startMode: 'delay', delay: 480, duration: 700 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '光合作用不只影响一片叶子，它是整个生态系统的能量入口。看左侧能量金字塔：太阳能被生产者（植物）固定成有机物中的化学能，再依次传给初级消费者和次级消费者；每上升一级，只有约 10% 的能量传下去，所以金字塔越往上越“瘦”。可以点击“生产者”和“次级消费者”两个热点听一听原理。接着完成右侧连线：生产者对应“通过光合作用固定太阳能”，初级消费者对应“吃植物获得能量”，次级消费者对应“吃食草动物获得能量”，分解者对应“分解遗体，把能量释放为热能”。最后翻看翻转卡：为什么食物链一般只有 4～5 级？因为能量逐级递减，到第五级已经所剩无几。',
    goal: '理解光合作用是生态系统能量的总入口，能说明能量沿食物链单向流动、逐级递减，并用“约 10% 传递效率”解释食物链的长度。',
    points: [
      '生产者通过光合作用把光能固定为有机物中的化学能，是能量入口。',
      '能量沿食物链单向流动、逐级递减，相邻营养级传递效率约 10%。',
      '分解者把遗体和粪便中的有机物分解，能量以热能形式散失。',
      '食物链一般不超过 4～5 级；以植物性食物为主能量利用效率更高。',
    ],
    question: '如果人类全部改吃牛肉，和以谷物为主食相比，需要的粮食总量会如何变化？',
    answer: '会大幅增加。植物性食物到牛再到人，中间经过一级能量传递，只有约 10% 的能量被保留下来；同样的粮食直接给人吃，能养活的能量或人数约多 10 倍。',
    operation: '点击能量金字塔上的两个热点查看原理；在右侧连线配对中点击左右词条完成四组配对；点击翻转卡翻面看答案；按 R 可复位翻卡，按 F 切换全屏。',
    transition: '看清了生态系统的能量流动，下一页换一个角度：用物理、化学和信息技术的语言给光合作用“算一笔账”。',
  });
  return p;
}

// ---------------------------------------------------------------- 28 跨学科视角：效率与数据

function buildCrossPage(): Page {
  const p = page(
    'photo-cross', '效率与数据：跨学科视角',
    { type: 'gradient', color: '#F4F9F1', color2: '#E7F2E1', angle: 160 },
    { type: 'slideDown', duration: 300, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p28-kicker', '跨学科 · EFFICIENCY & DATA');
  const num = extPageNum('p28-num', 28);
  const title = t({
    id: 'p28-title', x: 120, y: 136, width: 1480, height: 86, text: '跨学科视角：光能利用率与“光合数据”',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p28-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '从物理、化学到信息技术：用百分比、公式和一张数据表，看看光合作用到底有多“高效”，再读一读温度与酶活性。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 左上：光能利用率柱状图
  const efficiencyChart = chart({
    id: 'p28-chart', name: '光能利用率对比柱状图', x: 120, y: 280, width: 860, height: 380,
    chartType: 'bar', title: '光能利用率对比（示意）',
    categories: ['自然植被', 'C₄ 玉米', '温室优化', '人工光合'],
    series: [{ name: '光能利用率', values: [0.5, 2, 3, 10], color: C.leaf }],
    options: {
      showLegend: false, showValues: true, showGrid: true, showAxis: true, yMin: 0, yMax: 12,
      fontSize: 15, titleSize: 21, titleColor: C.forest, textColor: '#4E615A', valueSuffix: '%',
      axisColor: '#A9BFB4', gridColor: '#DDE8DA', background: C.cream, radius: 24, padding: 22, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 左下：温度滑块卡
  const tempSlider = slider({
    id: 'p28-slider-temp', name: '温度滑块', x: 24, y: 72, width: 470, height: 108,
    label: '温度', min: 0, max: 50, step: 5, value: 25, unit: ' ℃', decimals: 0,
    showValue: true, variableName: 'photo_temp', syncFromVariable: true,
    targetMin: 10, targetMax: 35, targetLabel: '适宜温度',
    trackColor: C.track, fillColor: C.coral, thumbColor: C.marigold, textColor: C.forest, fontSize: 20,
  });
  const tempCard = group(
    [
      shape('roundRect', { id: 'p28-temp-bg', name: '温度与酶活性底板', x: 0, y: 0, width: 860, height: 210, radius: 26, fill: { type: 'solid', color: C.cream }, stroke: { color: C.rule, width: 2 }, shadow: cardShadow }),
      icon({ id: 'p28-temp-icon', name: '温度与酶活性图标', x: 22, y: 20, width: 46, height: 46, icon: 'fire', color: '#D96A45', strokeWidth: 2.1, background: { type: 'solid', color: '#FDE8DF' }, radius: 14 }),
      t({ id: 'p28-temp-title', name: '温度与酶活性标题', x: 80, y: 18, width: 600, height: 42, text: '温度与酶活性：拖一拖温度滑块', style: { fontSize: 23, fontWeight: 700, color: C.forest, valign: 'middle', lineHeight: 1.3 } }),
      tempSlider,
      t({ id: 'p28-temp-status', name: '温度动态解读文本', x: 520, y: 76, width: 316, height: 112, text: `当前温度：{{photo_temp}} ℃\n{{photo_temp < 10 ? "过低：酶活性很弱，光合速率低" : photo_temp <= 35 ? "适宜：酶活性较高，光合速率快" : "过高：酶活性下降，甚至破坏叶绿体结构"}}`, background: { type: 'solid', color: C.note }, radius: 14, padding: 8, style: { fontSize: 18, fontWeight: 600, color: '#56431D', lineHeight: 1.6, wrap: true, valign: 'middle' } }),
    ],
    { id: 'p28-temp', name: '温度与酶活性调节卡', x: 120, y: 680, width: 860, height: 210 },
  );

  // 右上：公式代码块
  const formulaCode = codeBlock({
    id: 'p28-code', name: '光合效率公式代码块', x: 1010, y: 280, width: 790, height: 250,
    language: 'plaintext', filename: '光合效率公式.txt',
    showHeader: true, showLineNumbers: true, wrap: false, highlightLines: [2, 5],
    code: ['光合效率（光能利用率）', '= 有机物中储存的能量 ÷ 叶片接收的太阳能 × 100%', '', '净光合速率 = 总光合速率 − 呼吸速率', '光合总量 = 净光合量 + 呼吸消耗量'].join('\n'),
    style: {
      background: '#0F3B2E', headerBg: '#14532D', headerColor: C.onDarkSoft, textColor: '#E2F0E8',
      lineNumberColor: '#7FA590', accent: C.marigold, fontSize: 18, lineHeight: 1.65, radius: 20, padding: 20,
    },
    shadow: cardShadow,
  });

  // 右下：计算题
  const crossQuiz = quiz({
    id: 'p28-quiz', name: '净光合速率计算题', x: 1010, y: 550, width: 790, height: 340,
    prefix: '跨学科 · 算一算',
    question: '某作物总光合速率为 12、呼吸速率为 4（相对单位），它的净光合速率是多少？',
    options: [
      { id: 'p28-opt-a', text: '8', correct: true },
      { id: 'p28-opt-b', text: '16', correct: false },
      { id: 'p28-opt-c', text: '4', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'photo_cross_quiz',
    explanation: '净光合速率 = 总光合速率 − 呼吸速率 = 12 − 4 = 8。',
    correctText: '算对了！净光合 = 总光合 − 呼吸。',
    wrongText: '再算一次：净光合 = 总光合 − 呼吸。',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      optionBg: '#F1F6EE', optionHoverBg: '#E1F0E6', accent: C.leaf, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      fontSize: 20, questionSize: 24, radius: 20,
    },
  });

  const { prev, cta } = extNav({ prefix: 'p28', nextLabel: '继续：知识网络复盘', nextPageId: 'photo-review', ctaWidth: 360 });
  const hint = t({
    id: 'p28-hint', x: 700, y: 928, width: 620, height: 34, text: '拖动温度滑块看酶活性变化；读公式代码块，再算一算净光合速率。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p28-footer', 28, '效率与数据：跨学科视角');

  add(p, kicker, num, title, sub, efficiencyChart, tempCard, formulaCode, crossQuiz, prev, cta, hint, footer);

  interact(p, 'pageEnter', [act.setVar('photo_cross_quiz', '')]);
  interact(p, 'keyDown', [act.setVar('photo_temp', '25'), act.setVar('photo_cross_quiz', ''), act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(efficiencyChart, 'chartReveal', { startMode: 'delay', delay: 200, duration: 1100 });
  animate(tempCard, 'slideInLeft', { startMode: 'delay', delay: 360, duration: 600 });
  animate(formulaCode, 'slideInRight', { startMode: 'delay', delay: 260, duration: 600 });
  animate(crossQuiz, 'riseIn', { startMode: 'delay', delay: 440, duration: 600 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 860 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '跳出生物课本，用物理、化学和信息技术的眼光再看光合作用。先看左上柱状图：自然植被的光能利用率约 0.5%，C₄ 玉米可达 2% 左右，温室优化能到 3% 左右，而实验室人工光合可以做到约 10%——这组数字说明提高光能利用率还有很大空间。再看右上公式块：光能利用率 = 有机物中储存的能量 ÷ 叶片接收的太阳能 × 100%；净光合速率 = 总光合速率 − 呼吸速率。接着请学生拖动左下温度滑块，观察“当前温度：xx ℃”对应的酶活性解读：低于 10 ℃ 活性很弱、10～35 ℃ 适宜、高于 35 ℃ 活性下降甚至破坏叶绿体结构。最后完成右下计算题：总光合 12、呼吸 4，净光合 = 12 − 4 = 8。',
    goal: '能用百分比与公式表达光能利用率和净光合速率，并结合温度—酶活性关系解释光合速率的变化，体会跨学科的数据思维。',
    points: [
      '光能利用率 = 有机物中储存的能量 ÷ 叶片接收的太阳能 × 100%。',
      '自然植被约 0.5%，C₄ 作物约 2%，温室优化约 3%，人工光合可达 10% 量级（示意数据）。',
      '温度通过影响酶活性影响光合作用：过低或过高都会降低酶活性。',
      '净光合速率 = 总光合速率 − 呼吸速率（本例：12 − 4 = 8）。',
    ],
    question: '为什么“光能利用率”通常只有百分之几，甚至更低？',
    answer: '因为叶片只吸收部分波长的光（如绿光被反射），反射、透射与散热会损失大量能量；同时光饱和、CO₂ 浓度、温度与酶活性等因素也会限制暗反应，使许多光能没有被固定到有机物中。',
    operation: '阅读左上柱状图与右上公式代码块；拖动温度滑块观察“当前温度”与酶活性解读的实时变化；点击右下计算题选项查看解析；按 R 重置本页作答，按 F 切换全屏。',
    transition: '公式与数据都理清了，最后一页我们把整课串成一张知识网络，完成收官复盘。',
  });
  return p;
}

// ---------------------------------------------------------------- 29 知识网络复盘

function buildReviewPage(): Page {
  const p = page(
    'photo-review', '全课知识网络复盘',
    { type: 'gradient', color: '#F5F9F1', color2: '#E7F1E1', angle: 160 },
    { type: 'push', duration: 320, easing: 'easeOutCubic' },
  );

  const kicker = pageKicker('p29-kicker', '全课复盘 · KNOWLEDGE MAP');
  const num = extPageNum('p29-num', 29);
  const title = t({
    id: 'p29-title', x: 120, y: 136, width: 1480, height: 86, text: '知识网络复盘：把整课装进一张“能量地图”',
    style: { fontFamily: SERIF_FONT, fontSize: 52, fontWeight: 800, color: C.forest, lineHeight: 1.25 },
  });
  const sub = t({
    id: 'p29-sub', x: 120, y: 222, width: 1580, height: 36,
    text: '先完成路径排序，再补全能量转换的关键词，最后翻卡自测；三关全部通过，本课收官。',
    style: { fontSize: 22, color: '#4E615A', valign: 'middle' },
  });

  // 顶部：四步能量地图步骤条
  const reviewStepper = stepper({
    id: 'p29-stepper', name: '全课能量地图步骤条', x: 120, y: 280, width: 1680, height: 160,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: 'photo_review_step',
    steps: [
      { id: 'p29-step-1', title: '光能捕获', desc: '色素吸收蓝紫光与红光', icon: 'sun' },
      { id: 'p29-step-2', title: '同化力生成', desc: '光反应造出 ATP 与 NADPH', icon: 'zap' },
      { id: 'p29-step-3', title: 'CO₂ 固定', desc: 'CO₂ 与 C₅ 结合生成 C₃', icon: 'cloud' },
      { id: 'p29-step-4', title: '有机物合成', desc: 'C₃ 还原成糖类，储存稳定化学能', icon: 'leaf' },
    ],
    style: {
      accent: C.forest, doneColor: C.leaf, lineColor: '#C7DCCB', titleColor: C.forest,
      descColor: C.body, cardBg: C.cream, borderColor: C.rule, titleSize: 20, descSize: 14, radius: 18,
    },
    shadow: cardShadow,
  });
  const reviewStatus = t({
    id: 'p29-status', x: 120, y: 446, width: 1680, height: 26,
    text: `复盘进度：排序 {{photo_review_sort == "1" ? "已通过" : "待检查"}} · 填空 {{photo_review_blank == "1" ? "已通过" : "待检查"}} · 翻卡自测`,
    style: { fontSize: 17, fontWeight: 600, color: C.muted, valign: 'middle' },
  });

  // 左：排序
  const reviewSort = sortable({
    id: 'p29-sort', name: '光合作用能量转换路径排序', x: 120, y: 476, width: 540, height: 400,
    prompt: '排序：把光合作用的能量转换路径排好',
    items: [
      { id: 'p29-sort-1', text: '光能被色素捕获，电子被激发' },
      { id: 'p29-sort-2', text: '水光解，释放 O₂ 并传递电子' },
      { id: 'p29-sort-3', text: '生成 ATP 与 NADPH（活跃化学能）' },
      { id: 'p29-sort-4', text: 'CO₂ 固定为 C₃，再还原成糖类（稳定化学能）' },
    ],
    correctOrder: ['p29-sort-1', 'p29-sort-2', 'p29-sort-3', 'p29-sort-4'],
    orientation: 'vertical', shuffle: true, variableName: 'photo_review_sort',
    explanation: '',
    correctText: '顺序正确！光能 → 活跃化学能 → 稳定化学能。',
    wrongText: '顺序还不对，按“光反应在前、暗反应在后”再排一次。',
    style: {
      promptColor: C.forest, itemBg: C.cream, itemBorder: '#C7DCCB', itemTextColor: '#263532',
      activeBg: '#FFF7E4', activeBorder: C.marigold, correctColor: '#1F9D6B', wrongColor: '#D95B3F',
      accent: C.leaf, fontSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 中：填空
  const reviewBlank = fillBlank({
    id: 'p29-blank', name: '能量转换主线填空', x: 690, y: 476, width: 540, height: 400,
    prefix: '复盘 · 填空',
    question: '光反应把光能转化为 ____ 和 NADPH 中的化学能；暗反应把这些能量用于还原 C₃，最终储存在 ____ 中。',
    blanks: [
      { id: 'p29-blank-1', label: '第 1 空 · 光反应生成的供能物质（除 NADPH 外）', placeholder: '如：ATP', answers: ['ATP', 'atp'], width: 150 },
      { id: 'p29-blank-2', label: '第 2 空 · 能量最终储存的有机物', placeholder: '如：糖类', answers: ['有机物', '糖类', '葡萄糖', '有机物中', '糖类等有机物', '有机物（糖类）'], width: 160 },
    ],
    explanation: '光反应生成 ATP 与 NADPH，暗反应把活跃化学能转移到糖类等有机物中，变成稳定的化学能。',
    correctText: '两空全对！能量转换的主线完整了。',
    wrongText: '还有空没填对：想一想光反应生成什么、能量最后储存在哪类物质里。',
    variableName: 'photo_review_blank',
    style: {
      questionColor: C.forest, textColor: '#263532', cardBg: C.cream, cardBorder: C.rule,
      inputBg: '#F1F6EE', inputBorder: '#B9D0C4', focusColor: C.leaf, accent: C.leaf,
      correctColor: '#1F9D6B', wrongColor: '#D95B3F', fontSize: 18, questionSize: 21, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右：终极一问翻转卡
  const reviewFlip = flip({
    id: 'p29-flip', name: '翻转卡 · 终极一问', x: 1260, y: 476, width: 540, height: 400,
    radius: 24, titleSize: 28, bodySize: 19, hint: '点击卡片翻面', shadow: cardShadow,
    front: { title: '终极一问：光能怎样变成化学能？', body: '先在心里把整条主线复述一遍，再点击卡片翻面对照。', background: C.forest, color: C.onDark, accent: C.marigold },
    back: { title: '一条主线，串起全课', body: '光能 → 色素捕获 → 水的光解与电子传递 → ATP、NADPH → CO₂ 固定为 C₃ → C₃ 还原成糖类 → 有机物中稳定的化学能。', background: C.cream, color: C.ink, accent: C.leaf },
  });

  // 汇总检查结果横幅
  const okBanner = extBanner({
    id: 'p29-ok', name: '复盘通过横幅', x: 560, y: 620, width: 800, height: 132,
    iconName: 'trophy', accent: '#15803D', bg: '#E8F8EF', stroke: '#34D399',
    title: '复盘全部通过！', body: '排序与填空都正确，说明你已经把“光能 → 化学能 → 有机物”的主线串起来了。',
    titleColor: '#166534', bodyColor: '#1F5B3A',
  });
  const warnBanner = extBanner({
    id: 'p29-warn', name: '复盘未通过提示', x: 560, y: 620, width: 800, height: 132,
    iconName: 'warning', accent: C.marigoldDeep, bg: '#FFF4E5', stroke: '#F4B740',
    title: '还有关卡没过', body: '请先完成左侧排序与中间填空；全部正确后再点「汇总检查」。',
    titleColor: C.marigoldInk, bodyColor: '#6B4308',
  });
  const confettiEffect = effect({
    id: 'p29-confetti', name: '复盘通关彩带', x: 120, y: 280, width: 1680, height: 600,
    kind: 'confetti', colors: [C.marigold, C.leafLight, C.coral, '#F3F6EE', '#8FDDBA'], count: 44, speed: 1, size: 1, loop: false, autoPlay: false, visible: false,
  });

  const remind = (): Action[] => [
    act.show('p29-warn', 'rise'),
    act.hide('p29-ok', 'fade'),
    act.wait(2600),
    act.hide('p29-warn', 'fade'),
  ];
  const passed = (): Action[] => [
    act.show('p29-ok', 'pop'),
    act.hide('p29-warn', 'fade'),
    act.show('p29-confetti', 'none'),
    act.audio('photo-asset-success', false),
    act.wait(2800),
    act.hide('p29-ok', 'fade'),
  ];
  const checkBtn = btn({
    id: 'p29-check', name: '汇总检查按钮', x: 286, y: 916, width: 210, height: 56,
    label: '汇总检查', icon: 'trophy', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: C.forest, hoverBackground: '#1E6A46', textColor: C.cream, fontSize: 22, fontWeight: 700, radius: 28, borderColor: C.forest, paddingX: 18 },
  });
  interact(checkBtn, 'click', [
    act.audio('photo-asset-click', false),
    act.branch(when('photo_review_sort', 'eq', '1'), [
      act.branch(when('photo_review_blank', 'eq', '1'), passed(), remind()),
    ], remind()),
  ]);
  animate(checkBtn, 'pop', { trigger: 'click', duration: 360 });

  const prev = ghostBtn({ id: 'p29-prev', name: '上一页按钮', label: '上一页', x: 120, y: 916, width: 150, height: 56, icon: 'arrowLeft', iconPosition: 'left', fontSize: 21 });
  interact(prev, 'click', [act.prev()]);
  const cta = primaryBtn({ id: 'p29-cta', name: '进入：课堂小结按钮', label: '进入：课堂小结', x: 512, y: 916, width: 350, height: 56, icon: 'arrowRight', iconPosition: 'right', fontSize: 23 });
  interact(cta, 'click', [act.goto('bio-summary')]);
  const hint = t({
    id: 'p29-hint', x: 880, y: 928, width: 760, height: 34, text: '三关全部通过后点「汇总检查」；按 R 可重置本页任务，按 F 切换全屏。',
    style: { fontSize: 19, color: C.muted, valign: 'middle' },
  });
  const footer = extFooter('p29-footer', 29, '全课知识网络复盘');

  add(p, kicker, num, title, sub, reviewStepper, reviewStatus, reviewSort, reviewBlank, reviewFlip, okBanner, warnBanner, confettiEffect, prev, checkBtn, cta, hint, footer);

  interact(p, 'pageEnter', [
    act.setVar('photo_review_step', '0'),
    act.setVar('photo_review_sort', ''),
    act.setVar('photo_review_blank', ''),
    act.hide('p29-ok', 'none'),
    act.hide('p29-warn', 'none'),
    act.hide('p29-confetti', 'none'),
  ]);
  interact(p, 'keyDown', [act.resetPage()], { key: 'r' });
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });

  animate(kicker, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(num, 'fadeIn');
  animate(title, 'riseIn', { duration: 560 });
  animate(sub, 'fadeIn');
  animate(reviewStepper, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  animate(reviewStatus, 'fadeIn', { startMode: 'delay', delay: 380 });
  animate(reviewSort, 'slideInLeft', { startMode: 'delay', delay: 320, duration: 600 });
  animate(reviewBlank, 'riseIn', { startMode: 'delay', delay: 400, duration: 600 });
  animate(reviewFlip, 'card-flip', { startMode: 'delay', delay: 460, duration: 720 });
  animate(prev, 'riseIn', { startMode: 'delay', delay: 800 });
  animate(checkBtn, 'zoomIn', { startMode: 'delay', delay: 840 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 880 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 920 });
  animate(footer, 'fadeIn', { startMode: 'delay', delay: 980, duration: 420 });

  richNotes(p, {
    minutes: 2,
    script: '最后一页把整课收成一张“能量地图”。先看顶部四步：光能捕获 → 同化力生成 → CO₂ 固定 → 有机物合成，可以点步骤条复述每一步。接着完成三关：左边排序——光能被色素捕获、水光解放氧并传递电子、生成 ATP 与 NADPH、CO₂ 固定为 C₃ 再还原成糖类；中间填空——光反应把光能转化为 ATP 和 NADPH 中的化学能，暗反应最终储存在糖类等有机物中；右边翻转卡“终极一问”，请学生先口述整条主线再翻面对照。三关都完成后点击「汇总检查」：排序与填空都正确会出现通关横幅并撒彩带；还有漏项则会弹出提醒。按 R 可以重置本页任务，最后点击「进入：课堂小结」收束全课。',
    goal: '用“排序 + 填空 + 翻卡”三关复盘全课，把“光能 → 活跃化学能 → 有机物中稳定化学能”的主线完整表达出来。',
    points: [
      '能量路径：光能捕获 → 同化力（ATP、NADPH）→ CO₂ 固定为 C₃ → 还原成糖类。',
      '光能先变成 ATP 与 NADPH 中活跃的化学能，再变成有机物中稳定的化学能。',
      '光反应与暗反应分工协作，由 ATP、NADPH 与 ADP、Pi、NADP⁺ 相连。',
      '排序与填空全部正确后点「汇总检查」，触发通关反馈。',
    ],
    question: '请用一句话把整课的主线说给同桌听：光能怎样一步步变成我们能吃的能量？',
    answer: '叶绿体中的色素捕获光能，光反应把光能变成 ATP 与 NADPH 中的活跃化学能；暗反应固定 CO₂ 为 C₃，再用 ATP 与 NADPH 把 C₃ 还原成糖类，能量就以稳定的化学能储存在有机物里，通过食物链进入其他生物。',
    operation: '点击顶部步骤条复述能量路径；在左侧排序节点中拖动或点击调整顺序；在中间填空的输入框填写两个空并提交；点击右侧翻转卡查看答案；全部通过后点「汇总检查」；按 R 重置本页，按 F 切换全屏。',
    transition: '复盘完成了，进入最后的课堂小结，把今天的收获带走。',
  });
  return p;
}

/** 创建“光合作用：把阳光变成养分”互动课件模板项目（30 页，1920×1080） */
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
    buildChapter5Page(),
    buildPigmentPage(),
    buildThylakoidPage(),
    buildWhackPage(),
    buildProdGamePage(),
    buildCardFlipPage(),
    buildChapter6Page(),
    buildCalvinPage(),
    buildC4CamPage(),
    buildPipelinePage(),
    buildDarkQuizPage(),
    buildRespirePage(),
    buildChapter7Page(),
    buildGreenChallengePage(),
    buildCarbonPage(),
    buildExpDesignPage(),
    buildFoodChainPage(),
    buildCrossPage(),
    buildReviewPage(),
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
    description: '高中生物必修一互动课件（30 页）：反应式拆解、光反应与暗反应四维对比、影响因素探究室、农业生产应用、随堂测验与分层作业，并拓展色素与吸收光谱、光反应微观流水线、卡尔文循环、C₃/C₄/CAM 植物、碳中和与实验设计；含打地鼠数数、产物归位、概念记忆翻牌、流水线顺序闯关、温室调参计时挑战、实验设计决策与知识网络复盘等互动玩法，内嵌 SVG 图示、提示音与条件分支判断，适合高一课堂投影互动。',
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
      // 拓展页（11–29 页）新增变量
      ['photo_etc_step', '0'],
      ['photo_whack_hits', '0'],
      ['photo_class_done', '0'],
      ['photo_calvin_step', '0'],
      ['photo_c4_match', ''],
      ['photo_pipe', '0'],
      ['photo_dark_quiz', ''],
      ['photo_dark_blank', ''],
      ['photo_green_light', '30'],
      ['photo_green_co2', '30'],
      ['photo_green_tries', '0'],
      ['photo_carbon_quiz', ''],
      ['photo_carbon_flow', '0'],
      ['photo_exp_s1', ''],
      ['photo_exp_s2', ''],
      ['photo_exp_s3', ''],
      ['photo_exp_score', '0'],
      ['photo_food_match', ''],
      ['photo_temp', '25'],
      ['photo_cross_quiz', ''],
      ['photo_review_step', '0'],
      ['photo_review_sort', ''],
      ['photo_review_blank', ''],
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
      pathNode('lp-bio-2', '车间巡检', 'bio-light'),
      pathNode('lp-bio-3', '调参实验', 'photo-lab'),
      pathNode('lp-bio-4', '分子探秘', 'photo-ch5'),
      pathNode('lp-bio-5', '碳的旅程', 'photo-ch6'),
      pathNode('lp-bio-6', '田野未来', 'photo-ch7'),
      pathNode('lp-bio-7', '课堂小结', 'bio-summary'),
    ],
    chapters: {
      'bio-goals': { index: '01', total: '07', title: '入职简报', subtitle: '明确任务与能量工厂总览' },
      'bio-light': { index: '02', total: '07', title: '车间巡检', subtitle: '光反应与暗反应两条产线' },
      'photo-lab': { index: '03', total: '07', title: '调参实验室', subtitle: '探究影响光合作用的因素' },
      'bio-quiz': { index: '04', total: '07', title: '资格认证', subtitle: '随堂测验检验学习成果' },
      'photo-ch5': { index: '05', total: '07', title: '分子探秘', subtitle: '走进叶绿体，追踪光与电的旅程' },
      'photo-ch6': { index: '06', total: '07', title: '碳的旅程', subtitle: '从 CO₂ 到葡萄糖的还原之路' },
      'photo-ch7': { index: '07', total: '07', title: '田野与未来', subtitle: '让光合作用服务粮食安全与碳中和' },
    },
    transitions: {
      'bio-overview': 'slideLeft',
      'photo-compare': 'zoom',
      'bio-factor': 'slideLeft',
      'photo-agri': 'wipe',
      'photo-teaching': 'cube',
      'photo-pigment': 'slideLeft',
      'photo-thylakoid': 'slideRight',
      'photo-whack': 'zoom',
      'photo-prodgame': 'flip',
      'photo-cardflip': 'push',
      'photo-calvin': 'slideLeft',
      'photo-c4cam': 'slideUp',
      'photo-pipeline': 'wipe',
      'photo-darkquiz': 'slideRight',
      'photo-respire': 'circle',
      'photo-greenchallenge': 'zoom',
      'photo-carbon': 'slideUp',
      'photo-expdesign': 'cube',
      'photo-foodchain': 'blinds',
      'photo-cross': 'slideDown',
      'photo-review': 'push',
    },
    goalCard: {
      title: '目标：考取光合工程师认证',
      points: ['在打地鼠数数中敲中 6 只', '通关流水线与温室调参挑战', '随堂测验一次答对'],
      minutes: 73,
      rewardPreview: '光合工程师认证徽章',
    },
    hook: { text: '只有阳光，植物怎样造出养分？', x: 940, y: 950, width: 780, height: 48 },
  });
  return project;
}
