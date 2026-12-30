/**
 * 写实打地鼠皮肤：把全部内置模板中打地鼠页的纯色地鼠按钮与拼装简笔地鼠，
 * 统一替换为同一 600×300 场景坐标系下的写实洞口与地鼠图片节点：
 * 洞口图层在下、地鼠图层在上，两图层共用同一矩形坐标严丝合缝叠放；
 * 敲击时只隐藏地鼠图层露出空洞口，原有交互、动画、显隐与重置逻辑保持不变。
 */

import { createNode } from '@/shared/defaults';
import type { Action, AnimationClip, GroupNode, ImageNode, Interaction, Page, Project, SceneNode } from '@/shared/types';
import { svgAsset } from './assets';

export const WHACK_BURROW_ASSET_ID = 'whack-skin-burrow';
export const WHACK_MOLE_ASSET_ID = 'whack-skin-mole';

/** 场景原始尺寸（洞口与地鼠图层共用） */
const SCENE_WIDTH = 600;
const SCENE_HEIGHT = 300;

/** 地鼠形象画稿（520×400 原始坐标，通过外层 transform 放入 600×300 场景） */
const MOLE_ART = `
  <defs>
    <radialGradient id="fur" cx="38%" cy="20%" r="88%">
      <stop offset="0" stop-color="#d09a64"/>
      <stop offset=".22" stop-color="#b07a4c"/>
      <stop offset=".5" stop-color="#875530"/>
      <stop offset=".78" stop-color="#613a1d"/>
      <stop offset="1" stop-color="#3a200d"/>
    </radialGradient>
    <linearGradient id="furBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".62" stop-color="#1f1006" stop-opacity="0"/>
      <stop offset="1" stop-color="#1a0c04" stop-opacity=".62"/>
    </linearGradient>
    <radialGradient id="belly" cx="50%" cy="44%" r="62%">
      <stop offset="0" stop-color="#eec092" stop-opacity=".92"/>
      <stop offset=".55" stop-color="#dba672" stop-opacity=".52"/>
      <stop offset="1" stop-color="#dba672" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="earOuter" cx="36%" cy="28%" r="80%">
      <stop offset="0" stop-color="#b58053"/>
      <stop offset=".55" stop-color="#7c4d29"/>
      <stop offset="1" stop-color="#4a2b14"/>
    </radialGradient>
    <radialGradient id="earInner" cx="42%" cy="34%" r="70%">
      <stop offset="0" stop-color="#f8c3b7"/>
      <stop offset=".6" stop-color="#e08d81"/>
      <stop offset="1" stop-color="#b5645c"/>
    </radialGradient>
    <radialGradient id="eye" cx="36%" cy="30%" r="78%">
      <stop offset="0" stop-color="#5d4a3a"/>
      <stop offset=".3" stop-color="#22160d"/>
      <stop offset=".7" stop-color="#0c0704"/>
      <stop offset="1" stop-color="#050302"/>
    </radialGradient>
    <radialGradient id="blush" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#f08d72" stop-opacity=".5"/>
      <stop offset=".6" stop-color="#f08d72" stop-opacity=".2"/>
      <stop offset="1" stop-color="#f08d72" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="muzzle" cx="50%" cy="46%" r="56%">
      <stop offset="0" stop-color="#f0c699" stop-opacity=".72"/>
      <stop offset=".62" stop-color="#e7b381" stop-opacity=".3"/>
      <stop offset="1" stop-color="#e7b381" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nose" cx="36%" cy="28%" r="80%">
      <stop offset="0" stop-color="#ffd9ce"/>
      <stop offset=".34" stop-color="#f7a79c"/>
      <stop offset=".72" stop-color="#e07f79"/>
      <stop offset="1" stop-color="#b65555"/>
    </radialGradient>
    <linearGradient id="paw" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bd8455"/>
      <stop offset=".55" stop-color="#935d35"/>
      <stop offset="1" stop-color="#6a3f1f"/>
    </linearGradient>
    <linearGradient id="claw" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6e8"/>
      <stop offset="1" stop-color="#d8bfa3"/>
    </linearGradient>
    <radialGradient id="headLight" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff3dc" stop-opacity=".32"/>
      <stop offset="1" stop-color="#fff3dc" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="70" cy="134" r="44" fill="url(#earOuter)"/>
  <circle cx="74" cy="138" r="25" fill="url(#earInner)"/>
  <path d="M 54 126 A 24 24 0 0 1 78 116" fill="none" stroke="#ffe3d8" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
  <circle cx="450" cy="134" r="44" fill="url(#earOuter)"/>
  <circle cx="446" cy="138" r="25" fill="url(#earInner)"/>
  <path d="M 430 116 A 24 24 0 0 1 454 124" fill="none" stroke="#ffe3d8" stroke-opacity=".42" stroke-width="5" stroke-linecap="round"/>
  <path d="M 238 56 L 246 26 L 261 48 L 272 22 L 283 50 L 292 36 L 290 62 Z" fill="#8a5933"/>
  <path d="M 260 48 C 352 48 422 98 449 178 C 471 240 480 308 470 364 C 465 388 444 400 410 400 L 110 400 C 76 400 55 388 50 364 C 40 308 49 240 71 178 C 98 98 168 48 260 48 Z" fill="url(#fur)"/>
  <path d="M 260 48 C 352 48 422 98 449 178 C 471 240 480 308 470 364 C 465 388 444 400 410 400 L 110 400 C 76 400 55 388 50 364 C 40 308 49 240 71 178 C 98 98 168 48 260 48 Z" fill="url(#furBottom)"/>
  <ellipse cx="230" cy="112" rx="150" ry="72" fill="url(#headLight)"/>
  <path d="M 116 164 C 146 104 198 70 262 62" fill="none" stroke="#ffe3b8" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>
  <path d="M 138 150 C 164 108 204 84 250 74" fill="none" stroke="#fff0d4" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>
  <g fill="none" stroke-linecap="round">
    <path d="M 214 86 q 6 18 20 28" stroke="#4a2a12" stroke-opacity=".38" stroke-width="4"/>
    <path d="M 252 78 q 2 18 14 30" stroke="#4a2a12" stroke-opacity=".34" stroke-width="4"/>
    <path d="M 290 82 q -4 18 -16 28" stroke="#4a2a12" stroke-opacity=".34" stroke-width="4"/>
    <path d="M 328 96 q -8 16 -22 26" stroke="#4a2a12" stroke-opacity=".36" stroke-width="4"/>
    <path d="M 186 110 q 10 16 24 24" stroke="#f4cda0" stroke-opacity=".4" stroke-width="4"/>
    <path d="M 262 96 q 0 16 6 28" stroke="#f4cda0" stroke-opacity=".34" stroke-width="4"/>
    <path d="M 342 122 q -12 14 -26 22" stroke="#f4cda0" stroke-opacity=".32" stroke-width="4"/>
    <path d="M 86 248 q 18 6 30 20" stroke="#3f220e" stroke-opacity=".42" stroke-width="5"/>
    <path d="M 70 292 q 22 2 38 12" stroke="#3f220e" stroke-opacity=".36" stroke-width="5"/>
    <path d="M 434 248 q -18 6 -30 20" stroke="#3f220e" stroke-opacity=".42" stroke-width="5"/>
    <path d="M 450 292 q -22 2 -38 12" stroke="#3f220e" stroke-opacity=".36" stroke-width="5"/>
    <path d="M 452 214 q -16 4 -26 14" stroke="#f4cda0" stroke-opacity=".26" stroke-width="4"/>
    <path d="M 68 214 q 16 4 26 14" stroke="#f4cda0" stroke-opacity=".3" stroke-width="4"/>
  </g>
  <ellipse cx="260" cy="342" rx="132" ry="90" fill="url(#belly)"/>
  <ellipse cx="128" cy="290" rx="58" ry="42" fill="url(#blush)"/>
  <ellipse cx="392" cy="290" rx="58" ry="42" fill="url(#blush)"/>
  <ellipse cx="260" cy="262" rx="94" ry="60" fill="url(#muzzle)"/>
  <circle cx="180" cy="212" r="33" fill="#2a1708" fill-opacity=".28"/>
  <circle cx="178" cy="214" r="25" fill="url(#eye)"/>
  <circle cx="170" cy="205" r="8.5" fill="#ffffff" fill-opacity=".95"/>
  <circle cx="187" cy="223" r="3.4" fill="#ffffff" fill-opacity=".55"/>
  <path d="M 158 228 A 25 25 0 0 0 198 230" fill="none" stroke="#a9794d" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
  <circle cx="342" cy="212" r="33" fill="#2a1708" fill-opacity=".28"/>
  <circle cx="342" cy="214" r="25" fill="url(#eye)"/>
  <circle cx="334" cy="205" r="8.5" fill="#ffffff" fill-opacity=".95"/>
  <circle cx="351" cy="223" r="3.4" fill="#ffffff" fill-opacity=".55"/>
  <path d="M 322 230 A 25 25 0 0 0 362 228" fill="none" stroke="#a9794d" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>
  <g fill="none" stroke="#f7e3cd" stroke-opacity=".62" stroke-width="3.2" stroke-linecap="round">
    <path d="M 150 266 C 118 256 86 250 50 248"/>
    <path d="M 148 282 C 114 282 78 285 42 294"/>
    <path d="M 152 298 C 122 306 92 316 64 332"/>
    <path d="M 370 266 C 402 256 434 250 470 248"/>
    <path d="M 372 282 C 406 282 442 285 478 294"/>
    <path d="M 368 298 C 398 306 428 316 456 332"/>
  </g>
  <ellipse cx="260" cy="246" rx="31" ry="24" fill="url(#nose)" stroke="#a94f4e" stroke-opacity=".5" stroke-width="2"/>
  <ellipse cx="249" cy="237" rx="11" ry="6" fill="#ffffff" fill-opacity=".72" transform="rotate(-18 249 237)"/>
  <ellipse cx="248" cy="252" rx="5.2" ry="4.2" fill="#8a3a3c"/>
  <ellipse cx="272" cy="252" rx="5.2" ry="4.2" fill="#8a3a3c"/>
  <g fill="none" stroke="#592c18" stroke-width="5" stroke-linecap="round">
    <path d="M 260 270 C 252 284 238 286 230 276"/>
    <path d="M 260 270 C 268 284 282 286 290 276"/>
  </g>
  <rect x="247" y="281" width="12.5" height="23" rx="4.5" fill="#fffaf0" stroke="#d6bfa2" stroke-width="1.6"/>
  <rect x="260.5" y="281" width="12.5" height="23" rx="4.5" fill="#fffaf0" stroke="#d6bfa2" stroke-width="1.6"/>
  <path d="M 92 360 C 106 332 148 322 178 336 C 198 346 202 374 190 392 C 174 404 124 404 104 390 C 92 380 86 370 92 360 Z" fill="url(#paw)"/>
  <path d="M 104 350 C 120 336 148 330 170 338" fill="none" stroke="#e3b07f" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
  <g stroke="#c9b197" stroke-width="1.4" fill="url(#claw)">
    <rect x="104" y="326" width="13" height="28" rx="6.5" transform="rotate(-22 110 340)"/>
    <rect x="122" y="318" width="13" height="30" rx="6.5" transform="rotate(-8 128 333)"/>
    <rect x="141" y="318" width="13" height="30" rx="6.5" transform="rotate(6 147 333)"/>
  </g>
  <path d="M 428 360 C 414 332 372 322 342 336 C 322 346 318 374 330 392 C 346 404 396 404 416 390 C 428 380 434 370 428 360 Z" fill="url(#paw)"/>
  <path d="M 416 350 C 400 336 372 330 350 338" fill="none" stroke="#e3b07f" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
  <g stroke="#c9b197" stroke-width="1.4" fill="url(#claw)">
    <rect x="403" y="326" width="13" height="28" rx="6.5" transform="rotate(22 410 340)"/>
    <rect x="385" y="318" width="13" height="30" rx="6.5" transform="rotate(8 392 333)"/>
    <rect x="366" y="318" width="13" height="30" rx="6.5" transform="rotate(-6 373 333)"/>
  </g>`;

/** 洞口图层渐变定义 */
const BURROW_DEFS = `
  <defs>
    <radialGradient id="bSh" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#1b0f07" stop-opacity=".42"/>
      <stop offset=".62" stop-color="#1b0f07" stop-opacity=".18"/>
      <stop offset="1" stop-color="#1b0f07" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bMound" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c5915d"/>
      <stop offset=".42" stop-color="#9d6a3b"/>
      <stop offset="1" stop-color="#5e3a1c"/>
    </linearGradient>
    <radialGradient id="bMoundHi" cx="34%" cy="18%" r="72%">
      <stop offset="0" stop-color="#f6d3a4" stop-opacity=".78"/>
      <stop offset=".48" stop-color="#e6b27a" stop-opacity=".2"/>
      <stop offset="1" stop-color="#e6b27a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bHole" cx="50%" cy="40%" r="64%">
      <stop offset="0" stop-color="#070402"/>
      <stop offset=".52" stop-color="#180e07"/>
      <stop offset=".84" stop-color="#2f1c0d"/>
      <stop offset="1" stop-color="#482c15"/>
    </radialGradient>
    <linearGradient id="bRim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e0b07a"/>
      <stop offset=".5" stop-color="#ab7744"/>
      <stop offset="1" stop-color="#6f4724"/>
    </linearGradient>
    <linearGradient id="bLip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a56f3d"/>
      <stop offset=".55" stop-color="#7d5029"/>
      <stop offset="1" stop-color="#4b2d14"/>
    </linearGradient>
    <linearGradient id="bGrass" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#2c5f25"/>
      <stop offset=".55" stop-color="#4d9339"/>
      <stop offset="1" stop-color="#86c862"/>
    </linearGradient>
    <linearGradient id="bGrass2" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#224d1e"/>
      <stop offset="1" stop-color="#5aa843"/>
    </linearGradient>
  </defs>`;

/** 洞口完整图层（600×300 场景）：阴影、草叶、土堆、土沿、深洞与前排土唇 */
export const WHACK_BURROW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="600" height="300">${BURROW_DEFS}
  <ellipse cx="300" cy="268" rx="256" ry="22" fill="url(#bSh)"/>
  <g fill="url(#bGrass2)">
    <path d="M 122 186 Q 104 140 126 106 Q 134 146 150 184 Z"/>
    <path d="M 160 176 Q 152 134 174 104 Q 178 142 190 174 Z"/>
    <path d="M 442 176 Q 450 132 470 102 Q 470 140 480 174 Z"/>
    <path d="M 480 186 Q 494 146 520 116 Q 514 154 504 188 Z"/>
  </g>
  <ellipse cx="300" cy="228" rx="236" ry="56" fill="url(#bMound)"/>
  <ellipse cx="300" cy="228" rx="236" ry="56" fill="url(#bMoundHi)"/>
  <g>
    <ellipse cx="152" cy="254" rx="12" ry="6.5" fill="#c99a69" transform="rotate(-10 152 254)"/>
    <ellipse cx="152" cy="257" rx="10" ry="3.6" fill="#6a4626" opacity=".55" transform="rotate(-10 152 257)"/>
    <ellipse cx="448" cy="256" rx="10" ry="5.5" fill="#d0a373" transform="rotate(12 448 256)"/>
    <ellipse cx="448" cy="259" rx="8" ry="3" fill="#5f3c1f" opacity=".55" transform="rotate(12 448 259)"/>
    <circle cx="110" cy="232" r="3.2" fill="#5b391c" opacity=".6"/>
    <circle cx="204" cy="274" r="2.6" fill="#4f2f16" opacity=".55"/>
    <circle cx="398" cy="278" r="3" fill="#4f2f16" opacity=".55"/>
    <circle cx="492" cy="234" r="2.6" fill="#5b391c" opacity=".55"/>
    <circle cx="234" cy="190" r="2.4" fill="#f6d3a4" opacity=".65"/>
    <circle cx="362" cy="184" r="2.2" fill="#4f2f16" opacity=".5"/>
    <circle cx="300" cy="178" r="2" fill="#f6d3a4" opacity=".55"/>
    <circle cx="252" cy="286" r="2.4" fill="#4f2f16" opacity=".45"/>
  </g>
  <ellipse cx="300" cy="224" rx="180" ry="50" fill="url(#bRim)"/>
  <ellipse cx="300" cy="224" rx="180" ry="50" fill="none" stroke="#6b4422" stroke-opacity=".45" stroke-width="3"/>
  <path d="M 134 202 A 174 46 0 0 1 300 176" fill="none" stroke="#f8d9ae" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="300" cy="226" rx="152" ry="36" fill="url(#bHole)"/>
  <ellipse cx="300" cy="226" rx="152" ry="36" fill="none" stroke="#0d0703" stroke-opacity=".65" stroke-width="6"/>
  <path d="M 158 218 A 150 34 0 0 1 442 218" fill="none" stroke="#b98a58" stroke-opacity=".34" stroke-width="4" stroke-linecap="round"/>
  <path d="M 120 224 A 180 50 0 0 0 480 224 A 152 36 0 0 1 120 224 Z" fill="url(#bLip)"/>
  <path d="M 128 236 A 172 47 0 0 0 472 236" fill="none" stroke="#e2b480" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
  <path d="M 84 262 C 130 280 206 292 300 294 C 394 292 470 280 516 262 C 506 282 420 298 300 299 C 180 298 94 282 84 262 Z" fill="#4a2c15" opacity=".5"/>
  <g fill="url(#bGrass)">
    <path d="M 70 268 Q 50 226 66 192 Q 76 228 92 266 Z"/>
    <path d="M 100 278 Q 92 236 108 202 Q 112 240 124 274 Z"/>
    <path d="M 516 270 Q 540 228 528 192 Q 516 228 498 268 Z"/>
    <path d="M 486 278 Q 496 238 484 204 Q 476 240 464 274 Z"/>
  </g>
  <g fill="url(#bGrass2)" opacity=".9">
    <path d="M 86 276 Q 80 250 92 226 Q 96 250 104 276 Z"/>
    <path d="M 506 276 Q 514 250 502 226 Q 498 250 490 276 Z"/>
  </g>
</svg>`;

/**
 * 地鼠叠加图层（600×300 场景）：与洞口图层共用同一坐标系，
 * 下沿按洞口下弧裁剪，叠在洞口图层上方时前唇自然挡住地鼠下半身。
 */
export const WHACK_MOLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 300" width="600" height="300">
  <defs>
    <clipPath id="moleClip">
      <path d="M 0 0 H 600 V 226 H 452 A 152 36 0 0 1 148 226 H 0 Z"/>
    </clipPath>
  </defs>
  <g clip-path="url(#moleClip)">
    <g transform="translate(96.2 -1.05) scale(0.775)">
      ${MOLE_ART}
    </g>
  </g>
</svg>`;

/** 地鼠按钮命名匹配：名称/ID/文案含地鼠类词条 */
const MOLE_NAME_RE = /地鼠|沙鼠|土拨鼠|鼹鼠/;
/** 排除入口、提示、重置等非地鼠控件 */
const MOLE_EXCLUDE_RE = /重新开始|提示|下一|开始|进入|继续|挑战|再玩|去敲|直达|核对|重置|提交|说明|规则|玩法|全部|完成|收起|关闭|音效|计时/;
/** 旧版扁平洞口/土堆椭圆命名匹配 */
const OLD_MOUND_RE = /地鼠洞|沙鼠洞口|地洞|土堆|洞口|(?:^|[-_])(?:mound|burrow|hole)(?:[-_]|$)/i;

/** 递归遍历动作树（含 branch 的 then/else） */
function walkActions(actions: Action[], visit: (action: Action) => void): void {
  for (const action of actions) {
    visit(action);
    if (action.type === 'branch') {
      walkActions(action.then, visit);
      walkActions(action.else, visit);
    }
  }
}

/** 判断按钮是否为打地鼠页中的地鼠按钮 */
function isMoleButton(node: SceneNode): boolean {
  if (node.type !== 'button') return false;
  const text = `${node.id} ${node.name} ${node.label}`;
  if (!MOLE_NAME_RE.test(text) || MOLE_EXCLUDE_RE.test(text)) return false;
  let hasBranch = false;
  let hidesSelf = false;
  let navigates = false;
  for (const interaction of node.interactions) {
    walkActions(interaction.actions, (action) => {
      if (action.type === 'branch') hasBranch = true;
      if (action.type === 'gotoPage') navigates = true;
      if ((action.type === 'hide' || action.type === 'toggle') && action.nodeId === node.id) hidesSelf = true;
    });
  }
  return !navigates && (hasBranch || hidesSelf);
}

/** 把动作树（及嵌套分支）中对 fromId 的节点引用改写为 toId */
function remapActionRefs(actions: Action[], fromId: string, toId: string): void {
  if (fromId === toId) return;
  walkActions(actions, (action) => {
    if ('nodeId' in action && action.nodeId === fromId) action.nodeId = toId;
  });
}

/** 收集页面上所有交互动作里被引用的节点 ID */
function collectReferencedIds(page: Page): Set<string> {
  const ids = new Set<string>();
  const walkNodes = (nodes: SceneNode[]): void => {
    for (const node of nodes) {
      if (node.type === 'group') walkNodes(node.children);
      for (const interaction of node.interactions) {
        walkActions(interaction.actions, (action) => {
          if ('nodeId' in action && typeof action.nodeId === 'string') ids.add(action.nodeId);
        });
      }
    }
  };
  walkNodes(page.nodes);
  return ids;
}

/** 收集页面全部节点 ID（用于新节点 ID 去重） */
function collectNodeIds(nodes: SceneNode[], out: Set<string> = new Set()): Set<string> {
  for (const node of nodes) {
    out.add(node.id);
    if (node.type === 'group') collectNodeIds(node.children, out);
  }
  return out;
}

/** 在一组坐标中提取最小正间距（用于推算网格列距/行距），不足两个不同值时返回 null */
function minPositiveGap(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  const uniq: number[] = [];
  for (const value of sorted) {
    if (uniq.length === 0 || Math.abs(value - uniq[uniq.length - 1]) > 1.5) uniq.push(value);
  }
  if (uniq.length < 2) return null;
  let gap = Infinity;
  for (let i = 1; i < uniq.length; i += 1) gap = Math.min(gap, uniq[i] - uniq[i - 1]);
  return Number.isFinite(gap) && gap > 0 ? gap : null;
}

interface MoleHit {
  /** 地鼠按钮节点 */
  button: SceneNode & { type: 'button' };
  /** 按钮所在分组（顶层时为 null） */
  parent: GroupNode | null;
  /** 新图片节点在所属数组中的本地坐标原点（世界坐标）：单地鼠分组取分组所在数组的原点，其余取按钮所在数组的原点 */
  originX: number;
  originY: number;
  /** 是否为「单地鼠分组」：分组内仅一只地鼠且含拼装图形的形状子节点 */
  groupMole: boolean;
  /** 地鼠世界坐标中心（单地鼠分组取分组中心，其余取按钮中心），用于网格间距推算与场景定位 */
  anchorX: number;
  anchorY: number;
}

/** 扫描页面节点树，收集地鼠按钮及其所在分组信息 */
function collectMoleHits(page: Page): MoleHit[] {
  const hits: MoleHit[] = [];
  /**
   * @param nodes 当前遍历的节点数组
   * @param parent 当前数组所属分组（顶层为 null）
   * @param arrayWorldX/Y 当前数组原点的世界坐标
   * @param outerWorldX/Y 当前数组所属分组（parent）所在上一级数组原点的世界坐标
   */
  const walk = (nodes: SceneNode[], parent: GroupNode | null, arrayWorldX: number, arrayWorldY: number, outerWorldX: number, outerWorldY: number): void => {
    const molesHere = nodes.filter(isMoleButton) as (SceneNode & { type: 'button' })[];
    // 分组内只有一只地鼠且带形状子节点时，视为「单地鼠分组」（含简笔地鼠拼装图形）
    const groupMole = !!parent && molesHere.length === 1 && parent.children.some((child) => child.type === 'shape');
    for (const button of molesHere) {
      const worldCx = arrayWorldX + button.x + button.width / 2;
      const worldCy = arrayWorldY + button.y + button.height / 2;
      const isGroup = groupMole && !!parent;
      hits.push({
        button,
        parent,
        originX: isGroup ? outerWorldX : arrayWorldX,
        originY: isGroup ? outerWorldY : arrayWorldY,
        groupMole,
        anchorX: isGroup && parent ? arrayWorldX + parent.width / 2 : worldCx,
        anchorY: isGroup && parent ? arrayWorldY + parent.height / 2 : worldCy,
      });
    }
    for (const node of nodes) {
      if (node.type === 'group') {
        walk(node.children, node, arrayWorldX + node.x, arrayWorldY + node.y, arrayWorldX, arrayWorldY);
      }
    }
  };
  walk(page.nodes, null, 0, 0, 0, 0);
  return hits;
}

/** 为单个地鼠页生成替换方案：洞口+地鼠图片节点对、旧节点替换映射 */
interface PageSkinPlan {
  /** 旧节点（地鼠按钮或单地鼠分组）→ 新节点对 [洞口, 地鼠] */
  replacements: Map<SceneNode, ImageNode[]>;
}

/** 创建场景图层节点（洞口或地鼠） */
function makeSceneImageNode(
  id: string,
  name: string,
  assetId: string,
  alt: string,
  rect: { x: number; y: number; width: number; height: number },
  extra: { visible?: boolean; animations?: AnimationClip[]; interactions?: Interaction[] },
): ImageNode {
  return createNode('image', {
    id,
    name,
    assetId,
    fit: 'contain',
    radius: 0,
    alt,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    visible: extra.visible ?? true,
    animations: extra.animations ?? [],
    interactions: extra.interactions ?? [],
  });
}

/** 为单个页面规划写实皮肤替换 */
function planPageSkin(page: Page, nextId: (base: string) => string): PageSkinPlan | null {
  const hits = collectMoleHits(page);
  if (hits.length === 0) return null;

  // 按格子中心推算列距/行距，统一本页场景尺寸，保证相邻场景不重叠（点击热区互不遮挡）
  const dx = minPositiveGap(hits.map((hit) => hit.anchorX));
  const dy = minPositiveGap(hits.map((hit) => hit.anchorY));
  let sceneW: number;
  if (dx !== null && dy !== null) sceneW = Math.min(dx, dy * 1.88);
  else if (dx !== null) sceneW = dx;
  else if (dy !== null) sceneW = dy * 1.88;
  else sceneW = Math.max(hits[0].button.width * 1.5, 200);
  sceneW = Math.max(140, Math.round(sceneW));
  const sceneH = Math.round(sceneW / 2);

  // 单地鼠分组：把页面上对按钮自身 ID 的引用统一改为分组 ID（分组 ID 由地鼠图层继承）
  const remapPageRefs = (fromId: string, toId: string): void => {
    if (fromId === toId) return;
    const visit = (nodes: SceneNode[]): void => {
      for (const node of nodes) {
        if (node.type === 'group') visit(node.children);
        for (const interaction of node.interactions) remapActionRefs(interaction.actions, fromId, toId);
      }
    };
    visit(page.nodes);
  };
  for (const hit of hits) {
    if (hit.groupMole && hit.parent) remapPageRefs(hit.button.id, hit.parent.id);
  }

  const replacements = new Map<SceneNode, ImageNode[]>();
  for (const hit of hits) {
    const container: SceneNode = hit.groupMole && hit.parent ? hit.parent : hit.button;
    const moleId = container.id;
    const moleName = container.name;
    const x = Math.round(hit.anchorX - sceneW / 2 - hit.originX);
    const y = Math.round(hit.anchorY - sceneH / 2 - hit.originY);
    const rect = { x, y, width: sceneW, height: sceneH };
    const burrowNode = makeSceneImageNode(
      nextId(`${moleId}-burrow`),
      `写实洞口 · ${moleName}`,
      WHACK_BURROW_ASSET_ID,
      '地鼠洞口',
      rect,
      {},
    );
    const animations: AnimationClip[] = hit.groupMole && hit.parent
      ? [...hit.parent.animations, ...hit.button.animations]
      : [...hit.button.animations];
    const moleNode = makeSceneImageNode(moleId, moleName, WHACK_MOLE_ASSET_ID, '地鼠', rect, {
      visible: container.visible,
      animations,
      interactions: hit.button.interactions,
    });
    replacements.set(container, [burrowNode, moleNode]);
  }
  return { replacements };
}

/** 按替换映射重建节点数组（单地鼠分组整体替换、共享盘面内逐只替换） */
function rebuildNodes(nodes: SceneNode[], replacements: Map<SceneNode, ImageNode[]>): SceneNode[] {
  const next: SceneNode[] = [];
  for (const node of nodes) {
    const replaced = replacements.get(node);
    if (replaced) {
      next.push(...replaced);
      continue;
    }
    if (node.type === 'group') node.children = rebuildNodes(node.children, replacements);
    next.push(node);
  }
  return next;
}

/** 递归移除旧版扁平洞口/土堆椭圆（未被交互引用时才移除） */
function stripOldMounds(nodes: SceneNode[], referenced: Set<string>): SceneNode[] {
  const next: SceneNode[] = [];
  for (const node of nodes) {
    if (node.type === 'shape' && node.shape === 'ellipse') {
      const text = `${node.id} ${node.name}`;
      if (OLD_MOUND_RE.test(text) && !referenced.has(node.id)) continue;
    }
    if (node.type === 'group') node.children = stripOldMounds(node.children, referenced);
    next.push(node);
  }
  return next;
}

/** 确保项目素材库中有写实洞口与地鼠两张内嵌 SVG 素材 */
function ensureSkinAssets(project: Project): void {
  const exists = new Set(project.assets.map((asset) => asset.id));
  if (!exists.has(WHACK_BURROW_ASSET_ID)) {
    project.assets.push(svgAsset({ id: WHACK_BURROW_ASSET_ID, name: '写实地鼠洞口.svg', svg: WHACK_BURROW_SVG }));
  }
  if (!exists.has(WHACK_MOLE_ASSET_ID)) {
    project.assets.push(svgAsset({ id: WHACK_MOLE_ASSET_ID, name: '写实地鼠.svg', svg: WHACK_MOLE_SVG }));
  }
}

/**
 * 模板写实打地鼠皮肤统一后处理（就地修改项目）：
 * 扫描全部页面中的地鼠按钮与拼装的单地鼠分组，替换为同矩形叠放的洞口图层与地鼠图层；
 * 保留原有交互动作、动画片段、显隐状态与重置引用，移除旧版扁平洞口椭圆，并补充两张内嵌素材。
 * 返回处理的地鼠页数量。
 */
export function applyRealisticWhackSkin(project: Project): number {
  let skinnedPages = 0;
  // 生成新节点 ID 时的全局去重表（跨页面唯一更稳妥）
  const usedIds = new Set<string>();
  for (const page of project.pages) collectNodeIds(page.nodes, usedIds);
  const nextId = (base: string): string => {
    let candidate = base;
    let suffix = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(candidate);
    return candidate;
  };

  for (const page of project.pages) {
    const plan = planPageSkin(page, nextId);
    if (!plan) continue;
    page.nodes = rebuildNodes(page.nodes, plan.replacements);
    const referenced = collectReferencedIds(page);
    page.nodes = stripOldMounds(page.nodes, referenced);
    skinnedPages += 1;
  }

  if (skinnedPages > 0) ensureSkinAssets(project);
  return skinnedPages;
}
