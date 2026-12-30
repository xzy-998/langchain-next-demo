/**
 * 连线配对节点视图：纯 Pixi 实现左右两列卡片与贝塞尔连线，
 * 支持点击选中配对、替换冲突连线、检查判定与重做重置。
 */

import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import { mixHex } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { MatchPair, MatchingNode } from '@/shared/types';
import { clearContainer, createText, roundRectPath } from './draw';
import {
  buildPlayCardSkinSvg,
  cordEndpointColors,
  playCardSkinKey,
  type PlayCardSkinInput,
} from './playSkin';
import { createQuestionController } from './questionUi';
import { bindSkinSprite, createSkinSlot } from './skinSlot';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

/** 运行时可选扩展钩子：不同代理并行实现，这里做断言访问 */
interface ExtendedHooks {
  setVariable?: (name: string, value: string) => void;
}

interface Link {
  /** 左侧卡片索引（与 pairs 索引一致） */
  left: number;
  /** 右侧卡片位置索引（对应 rightOrder 下标） */
  right: number;
}

/** 基于字符串生成确定性伪随机数发生器（FNV-1a 哈希 + mulberry32） */
function createRng(seedText: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 按种子文本洗牌索引数组（Fisher-Yates） */
function shuffledIndexes(count: number, seedText: string): number[] {
  const rng = createRng(seedText);
  const result = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

export function createMatchingView(node: MatchingNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const skinSlot = createSkinSlot(ctx);
  const { width: W, height: H, style } = node;
  // 拖拽连线模式：按住卡片拖到对侧卡片落线；仍保留点选两下的键盘/触屏替代操作
  const dragMode = node.mode === 'drag';
  const hooks = (ctx.hooks ?? null) as ExtendedHooks | null;
  const editable = !ctx.editorMode;
  const pairs: MatchPair[] = node.pairs;
  const pad = Math.max(18, Math.min(30, Math.round(Math.min(W, H) * 0.055)));
  const innerW = Math.max(40, W - pad * 2);

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'matching',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '配对全部正确！',
    defaultWrongText: '有配对不正确，再检查一下。',
    onChange: (output) => handleStateChange(output),
  });
  const explanationMessage = question.explanationMessage();
  const hasExplanation = explanationMessage.trim().length > 0;
  const hasHints = question.hintTotal > 0;
  // 解析或提示至少有一项时预留第二行反馈区（提示与解析复用同一文本区域）
  const hasSecondary = hasExplanation || hasHints;
  // 以最长的候选文本预量高度，保证任意提示或解析展示时都能落在预留区域内
  const secondaryPreview =
    [explanationMessage, ...question.behavior.hints].reduce((longest, text) => (text.length > longest.length ? text : longest), ' ') || ' ';

  // ---------- 卡片背景 ----------
  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);
  const card = new Graphics();
  roundRectPath(card, 0, 0, W, H, style.radius);
  card.fill({ color: style.cardBg });
  if (style.cardBorder) card.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
  content.addChild(card);

  // ---------- 顶部题干 ----------
  const headerLayer = new Container();
  content.addChild(headerLayer);
  let top = pad;
  if (node.prompt.trim()) {
    const promptSize = Math.max(16, Math.round(style.fontSize * 1.22));
    const promptText = createText(node.prompt, {
      color: style.promptColor,
      fontSize: promptSize,
      fontWeight: 700,
      wrap: true,
      wrapWidth: innerW,
      lineHeight: Math.round(promptSize * 1.35),
      resolution: 2,
    });
    promptText.position.set(pad, top);
    headerLayer.addChild(promptText);
    top += promptText.height + 10;
  }

  // ---------- 左右列几何 ----------
  const colGap = Math.max(48, Math.min(120, Math.round(innerW * 0.1)));
  const colW = Math.max(60, (innerW - colGap) / 2);
  const leftX = pad;
  const rightX = pad + colW + colGap;

  const hasTitles = node.leftTitle.trim().length > 0 || node.rightTitle.trim().length > 0;
  const titleSize = Math.max(12, Math.round(style.fontSize * 0.78));
  const titleH = hasTitles ? Math.ceil(titleSize * 1.6) : 0;
  if (hasTitles) {
    const titleY = top + titleH / 2;
    if (node.leftTitle.trim()) {
      const leftTitle = createText(node.leftTitle, {
        color: style.accent,
        fontSize: titleSize,
        fontWeight: 700,
        resolution: 2,
      });
      leftTitle.anchor.set(0.5);
      leftTitle.position.set(leftX + colW / 2, titleY);
      headerLayer.addChild(leftTitle);
    }
    if (node.rightTitle.trim()) {
      const rightTitle = createText(node.rightTitle, {
        color: style.accent,
        fontSize: titleSize,
        fontWeight: 700,
        resolution: 2,
      });
      rightTitle.anchor.set(0.5);
      rightTitle.position.set(rightX + colW / 2, titleY);
      headerLayer.addChild(rightTitle);
    }
  }
  const columnsTop = top + (hasTitles ? titleH + 6 : 0);

  // ---------- 底部反馈与按钮几何 ----------
  const buttonH = Math.max(32, Math.min(44, Math.round(style.fontSize * 2.0)));
  const buttonFont = Math.max(13, Math.min(18, Math.round(style.fontSize * 0.85)));
  const feedbackFont = Math.max(13, Math.round(style.fontSize * 0.95));
  const feedbackH = Math.ceil(feedbackFont * 1.5);
  const explFont = Math.max(12, Math.round(style.fontSize * 0.78));
  const explLineH = Math.round(explFont * 1.4);
  const maxExplH = Math.max(0, Math.min(explLineH * 2, Math.round(H * 0.15)));

  const explanationText = createText(secondaryPreview, {
    color: style.textColor,
    fontSize: explFont,
    fontWeight: 400,
    wrap: true,
    wrapWidth: innerW,
    lineHeight: explLineH,
    resolution: 2,
  });
  if (hasSecondary && maxExplH > 0) {
    let explSize = explFont;
    while (explanationText.height > maxExplH && explSize > 10) {
      explSize -= 1;
      explanationText.style.fontSize = explSize;
      explanationText.style.lineHeight = Math.round(explSize * 1.4);
    }
  }
  const explBlockH = hasSecondary ? Math.min(explanationText.height, maxExplH || explanationText.height) : 0;

  const buttonsY = H - pad - buttonH;
  const explY = hasSecondary ? buttonsY - 10 - explBlockH : buttonsY - 10;
  const feedbackY = explY - (hasSecondary ? 6 : 0) - feedbackH;
  const footerTop = Math.max(columnsTop + 20, feedbackY);

  // ---------- 卡片行几何 ----------
  const count = pairs.length;
  const columnsBottom = Math.max(columnsTop + 24, footerTop - 12);
  const available = Math.max(24, columnsBottom - columnsTop);
  const gapBase = count > 1 ? Math.min(14, Math.max(4, Math.round(available * 0.035))) : 0;
  let cardHeight = count > 0 ? (available - gapBase * (count - 1)) / count : available;
  cardHeight = Math.max(28, Math.min(76, cardHeight));
  let rowGap = gapBase;
  if (count > 1 && count * cardHeight + rowGap * (count - 1) > available + 0.5) {
    rowGap = Math.max(2, (available - count * cardHeight) / (count - 1));
  }
  const contentBottom = columnsTop + count * cardHeight + Math.max(0, count - 1) * rowGap;
  const needMask = contentBottom > columnsBottom + 0.5;

  // ---------- 连线层、卡片层与底部层 ----------
  const linesLayer = new Container();
  const cardsLayer = new Container();
  content.addChild(linesLayer, cardsLayer);
  // 拖拽临时连线层：位于卡片之上，不参与命中测试
  const dragLayer = new Container();
  dragLayer.eventMode = 'none';
  content.addChild(dragLayer);

  if (needMask) {
    const makeClip = (): Graphics => {
      const mask = new Graphics();
      mask.rect(pad, columnsTop, innerW, available);
      mask.fill({ color: '#ffffff' });
      content.addChild(mask);
      return mask;
    };
    linesLayer.mask = makeClip();
    cardsLayer.mask = makeClip();
  }

  const feedbackText = createText(' ', {
    color: style.textColor,
    fontSize: feedbackFont,
    fontWeight: 700,
    resolution: 2,
  });
  feedbackText.position.set(pad, feedbackY + Math.max(0, (feedbackH - feedbackText.height) / 2));
  feedbackText.visible = false;
  content.addChild(feedbackText);

  if (hasSecondary) {
    explanationText.position.set(pad, explY);
    explanationText.alpha = 0.88;
    explanationText.visible = false;
    content.addChild(explanationText);
    if (explanationText.height > explBlockH + 0.5) {
      const explMask = new Graphics();
      explMask.rect(pad, explY, innerW, explBlockH);
      explMask.fill({ color: '#ffffff' });
      content.addChild(explMask);
      explanationText.mask = explMask;
    }
  }

  const buttonLayer = new Container();
  content.addChild(buttonLayer);

  // ---------- 确定性洗牌 ----------
  const shuffleSeed = `${node.id}|${pairs.map((pair) => pair.id).join('|')}`;
  const buildInitialRightOrder = (): number[] => {
    if (ctx.editorMode || !node.shuffleRight || pairs.length === 0) return pairs.map((_, index) => index);
    const order = shuffledIndexes(pairs.length, shuffleSeed);
    const sameAsLeft = order.every((pairIndex, position) => pairIndex === position);
    // 洗牌后仍与左列逐项对应时交换前两项，避免直接呈现答案
    if (sameAsLeft && order.length >= 2) {
      const tmp = order[0];
      order[0] = order[1];
      order[1] = tmp;
    }
    return order;
  };

  // ---------- 交互状态 ----------
  let rightOrder: number[] = buildInitialRightOrder();
  let links: Link[] = [];
  let selected: { side: 'left' | 'right'; index: number } | null = null;
  let checked = false;

  const writeVariable = (value: '0' | '1'): void => {
    if (ctx.editorMode) return;
    if (node.variableName && hooks?.setVariable) hooks.setVariable(node.variableName, value);
  };

  /** 按当前判定阶段写入项目变量：答对写 1，答错或揭示写 0，进行中不改写 */
  const writeOutcomeVariable = (): void => {
    const phase = question.state().phase;
    if (phase === 'correct') writeVariable('1');
    else if (phase === 'wrong' || phase === 'revealed') writeVariable('0');
  };

  const isLinkCorrect = (link: Link): boolean => rightOrder[link.right] === link.left;

  const findLinkByLeft = (left: number): Link | undefined => links.find((link) => link.left === left);
  const findLinkByRight = (right: number): Link | undefined => links.find((link) => link.right === right);

  /** 按判定状态刷新反馈主行与第二行（答错/作答中显示提示，答对/揭示后显示解析） */
  function renderFeedback(): void {
    feedbackText.visible = false;
    explanationText.visible = false;
    if (ctx.editorMode) return;
    const phase = question.state().phase;
    if (phase === 'correct') {
      feedbackText.text = question.correctMessage();
      feedbackText.style.fill = style.correctColor;
      feedbackText.visible = true;
      if (hasExplanation) {
        explanationText.text = explanationMessage;
        explanationText.style.fill = style.textColor;
        explanationText.style.fontWeight = '400';
        explanationText.visible = true;
      }
      return;
    }
    if (phase === 'revealed') {
      feedbackText.text = question.revealMessage();
      feedbackText.style.fill = style.accent;
      feedbackText.visible = true;
      if (hasExplanation) {
        explanationText.text = explanationMessage;
        explanationText.style.fill = style.textColor;
        explanationText.style.fontWeight = '400';
        explanationText.visible = true;
      }
      return;
    }
    if (phase === 'wrong' && checked) {
      feedbackText.text = `${question.wrongMessage()}${question.remainingClause()}`;
      feedbackText.style.fill = style.wrongColor;
      feedbackText.visible = true;
    }
    const hintMessage = question.hintMessage();
    if (!question.isLocked() && hintMessage) {
      explanationText.text = `提示：${hintMessage}`;
      explanationText.style.fill = style.accent;
      explanationText.style.fontWeight = '600';
      explanationText.visible = true;
    }
  }

  const rowTopOf = (index: number): number => columnsTop + index * (cardHeight + rowGap);

  // ---------- 拖拽连线状态与几何 ----------
  interface DragState {
    side: 'left' | 'right';
    index: number;
    curX: number;
    curY: number;
    moved: boolean;
  }
  let dragState: DragState | null = null;
  /** 拖拽结束后短暂屏蔽 pointertap，避免同一手势既连线又被当成点选 */
  let suppressTapUntil = 0;
  let dragCleanup: (() => void) | null = null;

  /** 穿线孔圆心（与重建时的连线端点保持一致） */
  const eyeletPoint = (side: 'left' | 'right', index: number): { x: number; y: number } => {
    const eyeletR = Math.max(3, Math.min(6, Math.round(Math.min(cardHeight * 0.17, 6))));
    const inset = eyeletR + 0.6;
    return {
      x: side === 'left' ? leftX + colW - inset : rightX + inset,
      y: rowTopOf(index) + cardHeight / 2,
    };
  };

  /** 查找落点所在的对侧卡片索引（超出可见区域返回 null） */
  const findDropTarget = (side: 'left' | 'right', x: number, y: number): number | null => {
    const targetSide = side === 'left' ? 'right' : 'left';
    const x0 = targetSide === 'right' ? rightX : leftX;
    if (x < x0 || x > x0 + colW) return null;
    const rowCount = targetSide === 'right' ? rightOrder.length : count;
    for (let i = 0; i < rowCount; i += 1) {
      const top = rowTopOf(i);
      if (top >= columnsBottom - 0.5) break;
      const visibleH = Math.min(cardHeight, columnsBottom - top);
      if (y >= top && y <= top + visibleH) return i;
    }
    return null;
  };

  /** 重绘拖动中的临时连线与落点高亮 */
  const drawDragOverlay = (): void => {
    clearContainer(dragLayer);
    if (!dragState) return;
    const start = eyeletPoint(dragState.side, dragState.index);
    const hover = findDropTarget(dragState.side, dragState.curX, dragState.curY);
    const g = new Graphics();
    if (hover !== null) {
      const targetSide = dragState.side === 'left' ? 'right' : 'left';
      const top = rowTopOf(hover);
      const tx = targetSide === 'right' ? rightX : leftX;
      roundRectPath(g, tx - 1.5, top - 1.5, colW + 3, cardHeight + 3, Math.min(style.radius, colW / 2, cardHeight / 2));
      g.stroke({ color: style.accent, width: 2.5, alpha: 0.9 });
    }
    const end = hover !== null ? eyeletPoint(dragState.side === 'left' ? 'right' : 'left', hover) : { x: dragState.curX, y: dragState.curY };
    const ctrlOffset = Math.max(18, Math.abs(end.x - start.x) * 0.4);
    g.moveTo(start.x, start.y);
    if (dragState.side === 'left') g.bezierCurveTo(start.x + ctrlOffset, start.y, end.x - ctrlOffset, end.y, end.x, end.y);
    else g.bezierCurveTo(start.x - ctrlOffset, start.y, end.x + ctrlOffset, end.y, end.x, end.y);
    g.stroke({ color: style.accent, width: 2.6, cap: 'round', alpha: 0.85 });
    g.circle(end.x, end.y, 5).fill({ color: style.accent });
    dragLayer.addChild(g);
  };

  /** 把窗口坐标换算为节点本地内容坐标（经舞台缩放与偏移） */
  const toContentPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const transform = ctx.hooks?.getStageTransform?.();
    const host = ctx.hooks?.getOverlayHost?.();
    if (!transform || !host) return null;
    const rect = host.getBoundingClientRect();
    const designX = (clientX - rect.left - transform.offsetX) / transform.scale;
    const designY = (clientY - rect.top - transform.offsetY) / transform.scale;
    // 节点默认不旋转缩放，设计坐标减去节点原点即内容坐标
    return { x: designX - node.x, y: designY - node.y };
  };

  /** 结束拖拽并清理全局监听 */
  const finishDrag = (): void => {
    dragCleanup?.();
    dragCleanup = null;
    if (!dragState) return;
    const moved = dragState.moved;
    dragState = null;
    clearContainer(dragLayer);
    if (moved) suppressTapUntil = performance.now() + 160;
    ctx.requestRender();
  };

  /** 拖拽移动：更新临时连线与落点高亮 */
  const handleDragMove = (event: PointerEvent): void => {
    if (!dragState) return;
    const point = toContentPoint(event.clientX, event.clientY);
    if (!point) return;
    dragState.curX = point.x;
    dragState.curY = point.y;
    const start = eyeletPoint(dragState.side, dragState.index);
    if (!dragState.moved && Math.hypot(point.x - start.x, point.y - start.y) > 8) dragState.moved = true;
    if (dragState.moved) drawDragOverlay();
  };

  /** 拖拽结束：落在对侧卡片上则建立连线，未移动则交回点选处理 */
  const handleDragEnd = (event: PointerEvent): void => {
    if (!dragState) return;
    const state = dragState;
    const point = toContentPoint(event.clientX, event.clientY) ?? { x: state.curX, y: state.curY };
    const wasMoved = state.moved;
    const target = wasMoved ? findDropTarget(state.side, point.x, point.y) : null;
    finishDrag();
    if (!wasMoved || target === null || question.isLocked() || ctx.editorMode) return;
    const leftIndex = state.side === 'left' ? state.index : target;
    const rightIndex = state.side === 'right' ? state.index : target;
    connectPair(leftIndex, rightIndex);
  };

  /** 开始在卡片上拖拽：挂载窗口级 pointermove / pointerup 监听 */
  const startDrag = (side: 'left' | 'right', index: number, event: FederatedPointerEvent): void => {
    if (!editable || question.isLocked()) return;
    finishDrag();
    const start = eyeletPoint(side, index);
    let cur = start;
    try {
      const local = content.toLocal(event.global);
      cur = { x: local.x, y: local.y };
    } catch {
      // 视口换算失败时以孔心为起点
    }
    dragState = { side, index, curX: cur.x, curY: cur.y, moved: false };
    const onMove = (ev: PointerEvent): void => handleDragMove(ev);
    const onUp = (ev: PointerEvent): void => handleDragEnd(ev);
    const onCancel = (): void => finishDrag();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    dragCleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  };

  /** 建立一条 left→right 连线（清除冲突旧线；可与点选和拖拽共用） */
  const connectPair = (leftIndex: number, rightIndex: number): void => {
    if (!editable || question.isLocked()) return;
    if (checked) {
      checked = false;
      renderFeedback();
    }
    const existing = links.find((link) => link.left === leftIndex && link.right === rightIndex);
    links = links.filter((link) => link.left !== leftIndex && link.right !== rightIndex);
    if (!existing) links.push({ left: leftIndex, right: rightIndex });
    selected = null;
    rebuild();
    ctx.requestRender();
  };

  const handleCardTap = (side: 'left' | 'right', index: number): void => {
    if (!editable || question.isLocked()) return;
    if (checked) {
      checked = false;
      renderFeedback();
    }
    if (selected) {
      if (selected.side === side) {
        // 同侧再次点击：点自己取消选中，点其他卡片改选
        selected = selected.index === index ? null : { side, index };
        rebuild();
        ctx.requestRender();
        return;
      }
      const leftIndex = side === 'left' ? index : selected.index;
      const rightIndex = side === 'right' ? index : selected.index;
      // 清除与本次配对冲突的旧连线（每张卡只保留一条线）
      connectPair(leftIndex, rightIndex);
      return;
    }
    selected = { side, index };
    rebuild();
    ctx.requestRender();
  };

  const buildCardNode = (
    side: 'left' | 'right',
    index: number,
    text: string,
    rowTop: number,
    visibleH: number,
    fillColor: string,
    borderColor: string,
    borderWidth: number,
    tone: 'idle' | 'selected' | 'linked',
  ): void => {
    const x = side === 'left' ? leftX : rightX;
    const cardNode = new Container();
    cardNode.position.set(x, rowTop);
    cardNode.eventMode = editable ? 'static' : 'passive';
    cardNode.cursor = editable && !question.isLocked() ? 'pointer' : 'default';
    cardNode.hitArea = new Rectangle(0, 0, colW, visibleH);
    if (editable) {
      cardNode.on('pointertap', (event: FederatedPointerEvent) => {
        event.stopPropagation();
        if (performance.now() < suppressTapUntil) return;
        handleCardTap(side, index);
      });
      if (dragMode) {
        cardNode.on('pointerdown', (event: FederatedPointerEvent) => {
          event.stopPropagation();
          startDrag(side, index, event);
        });
      }
    }
    cardsLayer.addChild(cardNode);

    // 纸签材质底图：靠列间距一侧带黄铜穿线孔，连线从孔心引出
    const skinInput: PlayCardSkinInput = {
      material: 'paper',
      width: colW,
      height: cardHeight,
      radius: Math.min(style.radius, colW / 2, cardHeight / 2),
      base: style.cardBg,
      border: style.cardBorder,
      accent: style.accent,
      eyelet: side === 'left' ? 'right' : 'left',
      seed: 41,
    };
    const skinTexture = skinSlot.get(
      {
        key: playCardSkinKey(skinInput),
        svg: buildPlayCardSkinSvg(skinInput),
        width: Math.max(4, Math.round(colW)),
        height: Math.max(4, Math.round(cardHeight)),
      },
      () => {
        rebuild();
        ctx.requestRender();
      },
    );
    if (skinTexture) {
      const skinSprite = new Sprite();
      bindSkinSprite(skinSprite, skinTexture, colW, cardHeight);
      cardNode.addChild(skinSprite);
    }

    const bg = new Graphics();
    roundRectPath(bg, 0, 0, colW, cardHeight, Math.min(style.radius, colW / 2, cardHeight / 2));
    if (skinTexture) {
      // 有材质底图时仅叠加低透明度状态色，保留纸签原有底色与纹理
      if (tone === 'selected') bg.fill({ color: style.activeColor, alpha: 0.52 });
      else if (tone === 'linked') bg.fill({ color: borderColor, alpha: 0.1 });
    } else {
      bg.fill({ color: fillColor });
    }
    bg.stroke({ color: borderColor, width: borderWidth, alignment: 0.5 });
    cardNode.addChild(bg);

    const padX = Math.max(10, Math.round(colW * 0.035));
    // 穿线孔一侧留出 5px 内缩，避免文字压到孔位
    const textX = side === 'right' ? padX + 5 : padX;
    const textW = Math.max(30, colW - padX * 2 - 5);
    let fontSize = Math.max(11, Math.min(style.fontSize, Math.round(cardHeight * 0.42), 22));
    const selectedHere = selected !== null && selected.side === side && selected.index === index;
    const label = createText(text || ' ', {
      color: style.textColor,
      fontSize,
      fontWeight: selectedHere ? 600 : 500,
      wrap: true,
      wrapWidth: textW,
      lineHeight: Math.round(fontSize * 1.3),
      resolution: 2,
    });
    while (label.height > cardHeight - 6 && fontSize > 10) {
      fontSize -= 1;
      label.style.fontSize = fontSize;
      label.style.lineHeight = Math.round(fontSize * 1.3);
    }
    label.position.set(textX, Math.max(3, (cardHeight - label.height) / 2));
    cardNode.addChild(label);

    // 选中卡片加重色条（放在远离穿线孔的外侧边），增强可读性
    if (selectedHere) {
      const accentBar = new Graphics();
      const barH = Math.max(12, cardHeight - 16);
      const barX = side === 'right' ? colW - 8 : 4;
      roundRectPath(accentBar, barX, (cardHeight - barH) / 2, 4, barH, 2);
      accentBar.fill({ color: style.accent });
      cardNode.addChild(accentBar);
    }
  };

  const rebuild = (): void => {
    clearContainer(linesLayer);
    clearContainer(cardsLayer);

    // 连线绘制在卡片下层，避免遮挡文字
    // 穿线孔圆心与皮肤底图保持一致，让细绳从孔位引出
    const eyeletR = Math.max(3, Math.min(6, Math.round(Math.min(cardHeight * 0.17, 6))));
    const eyeletInset = eyeletR + 0.6;
    links.forEach((link) => {
      const leftTop = rowTopOf(link.left);
      const rightTop = rowTopOf(link.right);
      if (leftTop >= columnsBottom - 0.5 || rightTop >= columnsBottom - 0.5) return;
      const startX = leftX + colW - eyeletInset;
      const startY = leftTop + cardHeight / 2;
      const endX = rightX + eyeletInset;
      const endY = rightTop + cardHeight / 2;
      const ctrlOffset = Math.max(18, colGap * 0.5 - eyeletInset);
      let color = style.accent;
      if (checked) color = isLinkCorrect(link) ? style.correctColor : style.wrongColor;
      const line = new Graphics();
      const drawCord = (): void => {
        line.moveTo(startX, startY);
        line.bezierCurveTo(startX + ctrlOffset, startY, endX - ctrlOffset, endY, endX, endY);
      };
      // 三遍描边：暗色底影 + 主色细绳 + 上缘高光
      drawCord();
      line.stroke({ color: mixHex(color, '#2A2117', 0.35), width: 4, cap: 'round', join: 'round', alpha: 0.28 });
      drawCord();
      line.stroke({ color, width: 2.4, cap: 'round', join: 'round' });
      drawCord();
      line.stroke({ color: mixHex(color, '#FFFFFF', 0.45), width: 1, cap: 'round', join: 'round', alpha: 0.45 });
      // 两端黄铜穿线端子，与卡片孔位同心
      const ends = cordEndpointColors(color);
      for (const point of [{ x: startX, y: startY }, { x: endX, y: endY }]) {
        line.circle(point.x, point.y, 3.6).fill({ color: ends.rim });
        line.circle(point.x, point.y, 2.9).fill({ color: ends.fill });
        line.circle(point.x - 0.8, point.y - 0.9, 1).fill({ color: ends.gloss, alpha: 0.6 });
      }
      linesLayer.addChild(line);
    });

    for (let leftIndex = 0; leftIndex < count; leftIndex += 1) {
      const rowTop = rowTopOf(leftIndex);
      if (rowTop >= columnsBottom - 0.5) continue;
      const visibleH = Math.max(1, Math.min(cardHeight, columnsBottom - rowTop));
      const pair = pairs[leftIndex];
      const link = findLinkByLeft(leftIndex);
      const isSelected = selected !== null && selected.side === 'left' && selected.index === leftIndex;
      let fillColor = style.cardBg;
      let borderColor = style.cardBorder;
      let borderWidth = 1.5;
      let tone: 'idle' | 'selected' | 'linked' = 'idle';
      if (isSelected) {
        fillColor = style.activeColor;
        borderColor = style.accent;
        borderWidth = 2;
        tone = 'selected';
      } else if (link) {
        tone = 'linked';
        if (checked) {
          borderColor = isLinkCorrect(link) ? style.correctColor : style.wrongColor;
          fillColor = mixHex(style.cardBg, borderColor, 0.07);
        } else {
          borderColor = style.accent;
          fillColor = mixHex(style.cardBg, style.accent, 0.05);
        }
        borderWidth = 2;
      }
      buildCardNode('left', leftIndex, pair?.left ?? '', rowTop, visibleH, fillColor, borderColor, borderWidth, tone);
    }

    for (let rightIndex = 0; rightIndex < rightOrder.length; rightIndex += 1) {
      const rowTop = rowTopOf(rightIndex);
      if (rowTop >= columnsBottom - 0.5) continue;
      const visibleH = Math.max(1, Math.min(cardHeight, columnsBottom - rowTop));
      const pair = pairs[rightOrder[rightIndex]];
      const link = findLinkByRight(rightIndex);
      const isSelected = selected !== null && selected.side === 'right' && selected.index === rightIndex;
      let fillColor = style.cardBg;
      let borderColor = style.cardBorder;
      let borderWidth = 1.5;
      let tone: 'idle' | 'selected' | 'linked' = 'idle';
      if (isSelected) {
        fillColor = style.activeColor;
        borderColor = style.accent;
        borderWidth = 2;
        tone = 'selected';
      } else if (link) {
        tone = 'linked';
        if (checked) {
          borderColor = isLinkCorrect(link) ? style.correctColor : style.wrongColor;
          fillColor = mixHex(style.cardBg, borderColor, 0.07);
        } else {
          borderColor = style.accent;
          fillColor = mixHex(style.cardBg, style.accent, 0.05);
        }
        borderWidth = 2;
      }
      buildCardNode('right', rightIndex, pair?.right ?? '', rowTop, visibleH, fillColor, borderColor, borderWidth, tone);
    }
  };

  // ---------- 检查与重做 ----------
  const runCheck = (): void => {
    if (ctx.editorMode || question.isLocked()) return;
    checked = true;
    const allMatched = count === 0 ? true : links.length === count;
    const allCorrectLinks = links.every((link) => isLinkCorrect(link));
    selected = null;
    // 分量判定：逐左侧配对正确性与部分分（仅 behavior.partialCredit 开启时随上报写入）
    const parts = pairs.map((_, left) => {
      const link = links.find((item) => item.left === left);
      return !!link && isLinkCorrect(link);
    });
    const partialScore = parts.length > 0 ? parts.filter(Boolean).length / parts.length : 0;
    question.submitDetailed(allMatched && allCorrectLinks, parts, partialScore);
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 重做 / 再做一次：清空连线并恢复变量，不计分重试（保留已用次数） */
  const resetMatching = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    links = [];
    selected = null;
    checked = false;
    rightOrder = buildInitialRightOrder();
    writeVariable('0');
    question.retry();
  };

  /** 状态机变化后的统一刷新：揭示时补齐正确连线、写变量、刷新反馈与按钮、重建卡片并刷新读屏 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    const phase = question.state().phase;
    if (output !== null) writeOutcomeVariable();
    if (phase === 'revealed') {
      // 揭示答案：补齐全部正确连线并标绿，反馈区显示提示与解析
      links = pairs
        .map((_, left) => ({ left, right: rightOrder.indexOf(left) }))
        .filter((link) => link.right >= 0);
      selected = null;
      checked = true;
    } else if (phase === 'correct') {
      checked = true;
    } else if (phase === 'wrong') {
      // 答错保留本次检查状态；请求提示时维持当前清除状态
      if (output !== null && output.kind === 'wrong') checked = true;
    } else {
      checked = false;
    }
    renderFeedback();
    rebuildButtons();
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  // ---------- 底部按钮 ----------
  const buttonPadX = Math.max(16, Math.round(style.fontSize * 0.9));
  const buttonGap = 12;
  const buttonRadius = Math.max(6, Math.min(style.radius, buttonH / 2, 12));

  /** 按当前状态重建底部按钮（检查 / 提示 / 重做或再做一次） */
  const rebuildButtons = (): void => {
    clearContainer(buttonLayer);
    const locked = question.isLocked();
    const specs: { label: string; primary: boolean; enabled: boolean; action: () => void }[] = [
      { label: '检查', primary: true, enabled: !locked, action: runCheck },
    ];
    if (hasHints) {
      specs.push({
        label: question.hintButtonLabel() || '提示',
        primary: false,
        enabled: !locked && question.canHint(),
        action: requestHint,
      });
    }
    specs.push({ label: locked ? '再做一次' : '重做', primary: false, enabled: !locked || question.canRetry(), action: resetMatching });
    const metrics = specs.map((spec) => {
      const measure = createText(spec.label, {
        color: '#FFFFFF',
        fontSize: buttonFont,
        fontWeight: spec.primary ? 700 : 600,
        resolution: 2,
      });
      const width = Math.max(spec.primary ? 88 : 76, Math.ceil(measure.width) + buttonPadX * 2);
      measure.destroy();
      return width;
    });
    const totalWidth = metrics.reduce((sum, width) => sum + width, 0) + buttonGap * (specs.length - 1);
    if (totalWidth > innerW) {
      const factor = Math.max(0.4, innerW / totalWidth);
      for (let i = 0; i < metrics.length; i += 1) metrics[i] = Math.max(46, Math.floor(metrics[i] * factor));
    }
    let buttonX = pad;
    specs.forEach((spec, index) => {
      const btnW = metrics[index];
      const button = new Container();
      button.position.set(buttonX, buttonsY);
      buttonX += btnW + buttonGap;
      if (editable) {
        button.eventMode = 'static';
        button.cursor = spec.enabled ? 'pointer' : 'default';
        button.hitArea = new Rectangle(0, 0, btnW, buttonH);
        button.on('pointertap', (event: FederatedPointerEvent) => {
          event.stopPropagation();
          if (!spec.enabled) return;
          spec.action();
        });
      }
      const pill = new Graphics();
      roundRectPath(pill, 0, 0, btnW, buttonH, buttonRadius);
      if (spec.primary) {
        pill.fill({ color: style.accent, alpha: spec.enabled ? 1 : 0.42 });
      } else {
        pill.fill({ color: style.accent, alpha: spec.enabled ? 0.12 : 0.06 });
        pill.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
      }
      button.addChild(pill);
      const label = createText(spec.label, {
        color: spec.primary ? '#FFFFFF' : style.accent,
        fontSize: buttonFont,
        fontWeight: spec.primary ? 700 : 600,
        resolution: 2,
      });
      label.anchor.set(0.5);
      label.position.set(btnW / 2, buttonH / 2);
      label.alpha = spec.enabled ? 1 : 0.55;
      button.addChild(label);
      buttonLayer.addChild(button);
    });
  };

  /** 重置为未作答状态：进入页面或重新开始时调用，清空连线与变量 */
  const resetFull = (): void => {
    finishDrag();
    links = [];
    selected = null;
    checked = false;
    rightOrder = buildInitialRightOrder();
    question.reset(true);
    writeVariable('0');
    renderFeedback();
    rebuildButtons();
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  rebuildButtons();
  rebuild();

  if (editable) {
    /** 生成当前配对状态下的读屏文本，包含操作说明、连线情况、判题反馈、剩余次数、提示与解析 */
    view.accessibleText = (): string[] => {
      const texts: string[] = [];
      if (node.prompt.trim()) texts.push(node.prompt);
      if (!question.isLocked()) {
        texts.push(
          dragMode
            ? '拖动左侧卡片到右侧对应卡片建立连线（也可以依次点击两侧卡片），完成后点击检查'
            : '依次点击左侧与右侧卡片建立连线，完成后点击检查',
        );
      }
      pairs.forEach((pair, leftIndex) => {
        const link = findLinkByLeft(leftIndex);
        const connected = link ? pairs[rightOrder[link.right]]?.right ?? '' : '';
        texts.push(`${pair.left}：${connected ? `已连接 ${connected}` : '未连接'}`);
      });
      const rightTexts = rightOrder.map((pairIndex) => pairs[pairIndex]?.right ?? '').filter(Boolean);
      if (rightTexts.length > 0) texts.push(`右侧卡片：${rightTexts.join('、')}`);
      texts.push(...question.feedbackLines());
      return texts;
    };
    /** 推进限时倒计时（配置了 timeLimitSec 时生效） */
    view.tick = (dtMs: number): void => {
      // 提示冷却倒计时始终推进；思考窗 / 限时倒计时按需推进（思考窗结束由 onChange 通知视图解锁）
      question.tick(dtMs);
    };
    /** 提示冷却、思考窗或限时计时中需要逐帧推进 */
    view.isBusy = () => question.isHintCooling() || question.isThinking() || (question.behavior.timeLimitSec > 0 && question.isTiming());
    view.onEnter = () => {
      resetFull();
    };
    view.onLeave = () => {
      finishDrag();
      if (selected === null) return;
      selected = null;
      rebuild();
      ctx.requestRender();
    };
    view.dispose = () => {
      finishDrag();
      selected = null;
      skinSlot.dispose();
    };
  } else {
    view.onEnter = () => {
      rightOrder = buildInitialRightOrder();
      rebuild();
    };
    view.onLeave = () => {};
    view.dispose = () => {
      skinSlot.dispose();
    };
  }

  return view;
}
