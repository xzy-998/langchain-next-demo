/**
 * 拖拽排序节点视图：纯 Pixi 实现，支持纵向与横向卡片布局、拖动换位、点击选中交换、
 * 检查顺序与重排重置；判题结果可写入项目变量。
 */

import { Container, Graphics, Rectangle } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import { tintForBackground } from '@/shared/palette';
import type { SortableItem, SortableNode } from '@/shared/types';
import { clearContainer, createText, roundRectPath } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

/** 运行时可选扩展钩子：不同代理并行实现，这里做安全断言访问 */
interface ExtendedHooks {
  setVariable?: (name: string, value: string) => void;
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

function drawCheckMark(g: Graphics, cx: number, cy: number, color: string, scale = 1): void {
  g.moveTo(cx - 6 * scale, cy);
  g.lineTo(cx - 1.5 * scale, cy + 4.5 * scale);
  g.lineTo(cx + 6.5 * scale, cy - 4.5 * scale);
  g.stroke({ color, width: 2.6 * scale, cap: 'round', join: 'round' });
}

function drawCrossMark(g: Graphics, cx: number, cy: number, color: string, scale = 1): void {
  g.moveTo(cx - 5 * scale, cy - 5 * scale);
  g.lineTo(cx + 5 * scale, cy + 5 * scale);
  g.moveTo(cx + 5 * scale, cy - 5 * scale);
  g.lineTo(cx - 5 * scale, cy + 5 * scale);
  g.stroke({ color, width: 2.6 * scale, cap: 'round' });
}

export function createSortableView(node: SortableNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H, style } = node;
  const hooks = (ctx.hooks ?? null) as ExtendedHooks | null;
  const items = node.items;
  const editable = !ctx.editorMode;
  const pad = Math.max(18, Math.min(30, Math.round(Math.min(W, H) * 0.055)));
  const innerW = Math.max(40, W - pad * 2);
  const horizontal = node.orientation === 'horizontal';

  // 正确顺序：以 correctOrder 为准，缺失的条目按 items 原顺序补齐
  const correctIds: string[] = [];
  const allIds = items.map((item) => item.id);
  for (const id of node.correctOrder ?? []) {
    if (allIds.includes(id) && !correctIds.includes(id)) correctIds.push(id);
  }
  for (const id of allIds) {
    if (!correctIds.includes(id)) correctIds.push(id);
  }

  /** 生成初始展示顺序：编辑器按原顺序，运行时按需确定性洗牌 */
  const buildInitialOrder = (): SortableItem[] => {
    if (items.length === 0) return [];
    if (ctx.editorMode || !node.shuffle) return items.slice();
    const indexes = shuffledIndexes(items.length, node.id);
    const shuffled = indexes.map((index) => items[index]);
    const sameAsCorrect =
      shuffled.length === correctIds.length && shuffled.every((item, index) => item.id === correctIds[index]);
    // 洗出的顺序恰好等于正确顺序时交换前两项，避免直接给出答案
    if (sameAsCorrect && shuffled.length >= 2) {
      const tmp = shuffled[0];
      shuffled[0] = shuffled[1];
      shuffled[1] = tmp;
    }
    return shuffled;
  };

  // ---------- 卡片背景 ----------
  const cardBg = tintForBackground(style.itemBg, 0.05);
  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);
  const card = new Graphics();
  roundRectPath(card, 0, 0, W, H, style.radius);
  card.fill({ color: cardBg });
  if (style.itemBorder) card.stroke({ color: style.itemBorder, width: 1.2, alpha: 0.8, alignment: 0.5 });
  content.addChild(card);

  // ---------- 顶部题干与提示 ----------
  let top = pad;
  const hasPrompt = node.prompt.trim().length > 0;
  if (hasPrompt) {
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
    content.addChild(promptText);
    top += promptText.height + 6;
  }
  const hintSize = Math.max(12, Math.round(style.fontSize * 0.72));
  const hintText = createText('拖动调整顺序，点击检查', {
    color: style.itemTextColor,
    fontSize: hintSize,
    fontWeight: 400,
    resolution: 2,
  });
  hintText.alpha = 0.62;
  hintText.position.set(pad, top);
  content.addChild(hintText);
  top += hintText.height + 12;

  // ---------- 底部反馈与按钮区域 ----------
  const hasExplanation = node.explanation.trim().length > 0;
  const buttonH = Math.max(32, Math.min(44, Math.round(style.fontSize * 2.0)));
  const buttonFont = Math.max(13, Math.min(18, Math.round(style.fontSize * 0.85)));
  const feedbackFont = Math.max(13, Math.round(style.fontSize * 0.95));
  const feedbackH = Math.ceil(feedbackFont * 1.5);
  const explFont = Math.max(12, Math.round(style.fontSize * 0.78));
  const explLineH = Math.round(explFont * 1.4);
  const maxExplH = Math.max(0, Math.min(explLineH * 2, Math.round(H * 0.15)));

  const explanationText = createText(node.explanation || ' ', {
    color: style.itemTextColor,
    fontSize: explFont,
    fontWeight: 400,
    wrap: true,
    wrapWidth: innerW,
    lineHeight: explLineH,
    resolution: 2,
  });
  if (hasExplanation && maxExplH > 0) {
    let explSize = explFont;
    while (explanationText.height > maxExplH && explSize > 10) {
      explSize -= 1;
      explanationText.style.fontSize = explSize;
      explanationText.style.lineHeight = Math.round(explSize * 1.4);
    }
  }
  const explBlockH = hasExplanation ? Math.min(explanationText.height, maxExplH || explanationText.height) : 0;

  const buttonsY = H - pad - buttonH;
  const explY = hasExplanation ? buttonsY - 10 - explBlockH : buttonsY - 10;
  const feedbackY = explY - (hasExplanation ? 6 : 0) - feedbackH;
  const footerTop = Math.max(top, feedbackY);

  const feedbackText = createText(' ', {
    color: style.itemTextColor,
    fontSize: feedbackFont,
    fontWeight: 700,
    resolution: 2,
  });
  feedbackText.position.set(pad, feedbackY + Math.max(0, (feedbackH - feedbackText.height) / 2));
  feedbackText.visible = false;
  content.addChild(feedbackText);

  if (hasExplanation) {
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

  // ---------- 条目区域尺寸 ----------
  const itemsTop = top;
  const itemsBottom = Math.max(itemsTop + 24, footerTop - 12);
  const available = Math.max(24, itemsBottom - itemsTop);

  // 纵向布局参数
  let itemH = 0;
  let itemGap = 0;
  // 横向布局参数
  let cardW = 0;
  let cardH = 0;
  let cardGap = 0;
  let cardTop = itemsTop;

  if (horizontal) {
    cardGap = items.length > 1 ? 12 : 0;
    cardW = items.length > 0 ? (innerW - cardGap * (items.length - 1)) / items.length : innerW;
    cardW = Math.max(56, cardW);
    cardH = Math.max(36, Math.min(available, 190));
    cardTop = itemsTop + Math.max(0, (available - cardH) / 2);
  } else {
    itemGap = items.length > 1 ? Math.min(14, Math.max(4, Math.round(available * 0.035))) : 0;
    itemH = items.length > 0 ? (available - itemGap * (items.length - 1)) / items.length : available;
    itemH = Math.max(28, Math.min(76, itemH));
    if (items.length > 1 && items.length * itemH + itemGap * (items.length - 1) > available + 0.5) {
      itemGap = Math.max(2, (available - items.length * itemH) / (items.length - 1));
    }
  }

  const itemsLayer = new Container();
  content.addChild(itemsLayer);

  // 仅当条目超出可用区域时启用裁剪
  const needMask = horizontal
    ? items.length * cardW + Math.max(0, items.length - 1) * cardGap > innerW + 0.5 || cardH > available + 0.5
    : itemsTop + items.length * itemH + Math.max(0, items.length - 1) * itemGap > itemsBottom + 0.5;
  if (needMask) {
    const itemsMask = new Graphics();
    itemsMask.rect(pad, itemsTop, innerW, available);
    itemsMask.fill({ color: '#ffffff' });
    content.addChild(itemsMask);
    itemsLayer.mask = itemsMask;
  }

  // ---------- 按钮 ----------
  const buttonLayer = new Container();
  content.addChild(buttonLayer);
  const buttonPadX = Math.max(16, Math.round(style.fontSize * 0.9));
  const buttonGap = 12;
  const buttonRadius = Math.max(6, Math.min(style.radius, buttonH / 2, 12));

  // ---------- 交互状态 ----------
  let order: SortableItem[] = buildInitialOrder();
  let selectedIndex: number | null = null;
  let pressIndex: number | null = null;
  let pressPos = { x: 0, y: 0 };
  let activePointerId: number | null = null;
  let dragging = false;
  let dragIndex: number | null = null;
  let checked = false;
  let checkedCorrect = false;
  let statusByOrder: ('correct' | 'wrong' | null)[] = [];
  let recentPointer = false;
  let recentTimer: number | null = null;

  const writeVariable = (value: '0' | '1'): void => {
    if (ctx.editorMode) return;
    if (node.variableName && hooks?.setVariable) hooks.setVariable(node.variableName, value);
  };

  const renderFeedback = (): void => {
    if (ctx.editorMode || !checked) {
      feedbackText.visible = false;
      explanationText.visible = false;
      return;
    }
    feedbackText.text = checkedCorrect
      ? node.correctText.trim() || '排序正确！'
      : node.wrongText.trim() || '顺序还不对，再调整试试。';
    feedbackText.style.fill = checkedCorrect ? style.correctColor : style.wrongColor;
    feedbackText.visible = true;
    if (hasExplanation) explanationText.visible = true;
  };

  /** 清除判题结果与反馈，保留当前顺序 */
  const clearChecked = (): void => {
    if (!checked) return;
    checked = false;
    checkedCorrect = false;
    statusByOrder = [];
    renderFeedback();
  };

  /** 根据指针在设计坐标中的位置计算目标索引 */
  const targetIndexAt = (pos: { x: number; y: number }): number => {
    if (order.length === 0) return -1;
    if (horizontal) {
      const raw = Math.floor((pos.x - pad + cardGap / 2) / (cardW + cardGap));
      return Math.max(0, Math.min(order.length - 1, raw));
    }
    const raw = Math.floor((pos.y - itemsTop + itemGap / 2) / (itemH + itemGap));
    return Math.max(0, Math.min(order.length - 1, raw));
  };

  const rebuildItems = (): void => {
    clearContainer(itemsLayer);
    order.forEach((item, index) => {
      const isSelected = index === selectedIndex;
      const isDragged = dragging && dragIndex === index;
      const active = isSelected || isDragged;
      const status = checked ? statusByOrder[index] ?? null : null;
      let borderColor = active ? style.activeBorder : style.itemBorder;
      let borderWidth = active ? 2 : 1.5;
      const fillColor = active ? style.activeBg : style.itemBg;
      if (status === 'correct') {
        borderColor = style.correctColor;
        borderWidth = 2;
      } else if (status === 'wrong') {
        borderColor = style.wrongColor;
        borderWidth = 2;
      }

      if (horizontal) {
        const left = pad + index * (cardW + cardGap);
        // 完全超出可见区域的条目不再创建，避免遮挡其他区域的可点击性
        if (left >= pad + innerW - 0.5) return;
        const visibleW = Math.max(1, Math.min(cardW, pad + innerW - left));
        const cardNode = new Container();
        cardNode.position.set(left, cardTop);
        cardNode.eventMode = editable ? 'static' : 'passive';
        cardNode.cursor = editable ? (isDragged ? 'grabbing' : 'grab') : 'default';
        cardNode.hitArea = new Rectangle(0, 0, visibleW, cardH);
        if (editable) {
          cardNode.on('pointerdown', (event: FederatedPointerEvent) => {
            event.stopPropagation();
            beginPress(index, event);
          });
        }
        itemsLayer.addChild(cardNode);

        const bg = new Graphics();
        roundRectPath(bg, 0, 0, cardW, cardH, Math.min(style.radius, cardW / 2, cardH / 2));
        bg.fill({ color: fillColor });
        bg.stroke({ color: borderColor, width: borderWidth, alignment: 0.5 });
        cardNode.addChild(bg);

        const badgeR = Math.max(9, Math.min(14, Math.min(cardW, cardH) * 0.13));
        const badgeCx = cardW / 2;
        const badgeCy = 12 + badgeR;
        const badgeColor =
          status === 'correct'
            ? style.correctColor
            : status === 'wrong'
              ? style.wrongColor
              : active
                ? style.activeBorder
                : style.accent;
        const badgeBg = new Graphics();
        badgeBg.circle(badgeCx, badgeCy, badgeR);
        badgeBg.fill({ color: badgeColor, alpha: status ? 1 : 0.14 });
        cardNode.addChild(badgeBg);
        const num = createText(String(index + 1), {
          color: status ? '#FFFFFF' : badgeColor,
          fontSize: Math.max(11, Math.round(badgeR * 1.15)),
          fontWeight: 700,
          resolution: 2,
        });
        num.anchor.set(0.5);
        num.position.set(badgeCx, badgeCy);
        cardNode.addChild(num);

        const textTop = badgeCy + badgeR + 8;
        const textW = Math.max(24, cardW - 20);
        const textMaxH = Math.max(12, cardH - textTop - 8);
        let itemFontSize = Math.max(10, Math.min(style.fontSize, Math.round(cardH * 0.26), 22));
        const label = createText(item.text || ' ', {
          color: style.itemTextColor,
          fontSize: itemFontSize,
          fontWeight: active || status ? 600 : 500,
          align: 'center',
          wrap: true,
          wrapWidth: textW,
          lineHeight: Math.round(itemFontSize * 1.3),
          resolution: 2,
        });
        while (label.height > textMaxH && itemFontSize > 9) {
          itemFontSize -= 1;
          label.style.fontSize = itemFontSize;
          label.style.lineHeight = Math.round(itemFontSize * 1.3);
        }
        label.anchor.set(0.5, 0);
        label.position.set(cardW / 2, textTop);
        cardNode.addChild(label);

        if (status && cardW >= 64) {
          const mark = new Graphics();
          if (status === 'correct') drawCheckMark(mark, cardW - 16, 16, style.correctColor, 0.85);
          else drawCrossMark(mark, cardW - 16, 16, style.wrongColor, 0.85);
          cardNode.addChild(mark);
        }
        return;
      }

      const rowTop = itemsTop + index * (itemH + itemGap);
      if (rowTop >= itemsBottom - 0.5) return;
      const visibleH = Math.max(1, Math.min(itemH, itemsBottom - rowTop));
      const row = new Container();
      row.position.set(pad, rowTop);
      row.eventMode = editable ? 'static' : 'passive';
      row.cursor = editable ? (isDragged ? 'grabbing' : 'grab') : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, visibleH);
      if (editable) {
        row.on('pointerdown', (event: FederatedPointerEvent) => {
          event.stopPropagation();
          beginPress(index, event);
        });
      }
      itemsLayer.addChild(row);

      const bg = new Graphics();
      roundRectPath(bg, 0, 0, innerW, itemH, Math.min(style.radius, itemH / 2));
      bg.fill({ color: fillColor });
      bg.stroke({ color: borderColor, width: borderWidth, alignment: 0.5 });
      row.addChild(bg);

      const badgeR = Math.max(9, Math.min(14, itemH / 2 - 6, style.fontSize * 0.62));
      const badgeCx = 14 + badgeR;
      const badgeCy = itemH / 2;
      const badgeColor =
        status === 'correct'
          ? style.correctColor
          : status === 'wrong'
            ? style.wrongColor
            : active
              ? style.activeBorder
              : style.accent;
      const badgeBg = new Graphics();
      badgeBg.circle(badgeCx, badgeCy, badgeR);
      badgeBg.fill({ color: badgeColor, alpha: status ? 1 : 0.14 });
      row.addChild(badgeBg);
      const num = createText(String(index + 1), {
        color: status ? '#FFFFFF' : badgeColor,
        fontSize: Math.max(11, Math.round(badgeR * 1.15)),
        fontWeight: 700,
        resolution: 2,
      });
      num.anchor.set(0.5);
      num.position.set(badgeCx, badgeCy);
      row.addChild(num);

      const textX = 14 + badgeR * 2 + 12;
      const textW = Math.max(30, innerW - textX - (status ? 42 : 16));
      let itemFontSize = Math.max(11, Math.min(style.fontSize, Math.round(itemH * 0.42), 24));
      const label = createText(item.text || ' ', {
        color: style.itemTextColor,
        fontSize: itemFontSize,
        fontWeight: active || status ? 600 : 500,
        wrap: true,
        wrapWidth: textW,
        lineHeight: Math.round(itemFontSize * 1.3),
        resolution: 2,
      });
      while (label.height > itemH - 6 && itemFontSize > 10) {
        itemFontSize -= 1;
        label.style.fontSize = itemFontSize;
        label.style.lineHeight = Math.round(itemFontSize * 1.3);
      }
      label.position.set(textX, Math.max(3, (itemH - label.height) / 2));
      row.addChild(label);

      if (status) {
        const mark = new Graphics();
        if (status === 'correct') drawCheckMark(mark, innerW - 22, itemH / 2, style.correctColor, 1);
        else drawCrossMark(mark, innerW - 22, itemH / 2, style.wrongColor, 1);
        row.addChild(mark);
      }
    });
  };

  // ---------- 指针交互 ----------
  const markRecentPointer = (): void => {
    recentPointer = true;
    if (recentTimer !== null) window.clearTimeout(recentTimer);
    recentTimer = window.setTimeout(() => {
      recentPointer = false;
      recentTimer = null;
    }, 600);
  };

  const detachWindowListeners = (): void => {
    window.removeEventListener('pointerup', handleWindowPointerEnd);
    window.removeEventListener('pointercancel', handleWindowPointerEnd);
  };

  /** 结束本次按压：位移很小视为点击选择/交换，否则保留拖动后的顺序 */
  const finishInteraction = (): void => {
    if (pressIndex === null) return;
    detachWindowListeners();
    markRecentPointer();
    const wasDragging = dragging;
    const index = pressIndex;
    pressIndex = null;
    activePointerId = null;
    if (!wasDragging) {
      // 指针位移很小，视作点击：首次点击选中，再点另一项交换，重复点击取消选中
      if (selectedIndex === null) {
        selectedIndex = index;
      } else if (selectedIndex === index) {
        selectedIndex = null;
      } else {
        const a = selectedIndex;
        const b = index;
        if (a >= 0 && a < order.length && b >= 0 && b < order.length) {
          const tmp = order[a];
          order[a] = order[b];
          order[b] = tmp;
        }
        selectedIndex = null;
      }
      clearChecked();
      dragging = false;
      dragIndex = null;
      rebuildItems();
      ctx.requestRender();
      return;
    }
    // 结束拖动，保留当前顺序
    dragging = false;
    dragIndex = null;
    clearChecked();
    rebuildItems();
    ctx.requestRender();
  };

  /** 浏览器级兜底：拖动过程中行容器可能被重建，释放到画布外时仍需可靠结束拖动 */
  function handleWindowPointerEnd(event: PointerEvent): void {
    if (pressIndex === null) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    finishInteraction();
  }

  function beginPress(index: number, event: FederatedPointerEvent): void {
    if (!editable) return;
    pressIndex = index;
    pressPos = event.getLocalPosition(content);
    activePointerId = typeof event.pointerId === 'number' ? event.pointerId : null;
    dragging = false;
    dragIndex = null;
    markRecentPointer();
    detachWindowListeners();
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
  }

  const handleMove = (event: FederatedPointerEvent): void => {
    if (pressIndex === null) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    markRecentPointer();
    const pos = event.getLocalPosition(content);
    if (!dragging) {
      if (Math.hypot(pos.x - pressPos.x, pos.y - pressPos.y) < 7) return;
      dragging = true;
      dragIndex = pressIndex;
      selectedIndex = null;
      clearChecked();
      rebuildItems();
      ctx.requestRender();
    }
    if (dragIndex === null) dragIndex = pressIndex;
    const target = targetIndexAt(pos);
    if (target >= 0 && target < order.length && target !== dragIndex) {
      const [moved] = order.splice(dragIndex, 1);
      order.splice(target, 0, moved);
      dragIndex = target;
      pressIndex = target;
      rebuildItems();
      ctx.requestRender();
    }
  };

  const handleUp = (event: FederatedPointerEvent): void => {
    if (pressIndex === null) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    finishInteraction();
  };

  const handleCancel = (event: FederatedPointerEvent): void => {
    if (pressIndex === null) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    detachWindowListeners();
    pressIndex = null;
    activePointerId = null;
    dragging = false;
    dragIndex = null;
    rebuildItems();
    ctx.requestRender();
  };

  /** 吞掉节点上的交互点击，避免操作卡片时触发节点级点击事件 */
  const handleRootTap = (event: FederatedPointerEvent): void => {
    if (!recentPointer) return;
    recentPointer = false;
    if (recentTimer !== null) {
      window.clearTimeout(recentTimer);
      recentTimer = null;
    }
    event.stopImmediatePropagation();
    event.stopPropagation();
  };

  // ---------- 判题与重置 ----------
  const runCheck = (): void => {
    if (ctx.editorMode) return;
    detachWindowListeners();
    statusByOrder = order.map((item, index) => (item.id === correctIds[index] ? 'correct' : 'wrong'));
    checked = true;
    checkedCorrect = statusByOrder.every((status) => status === 'correct');
    selectedIndex = null;
    dragging = false;
    dragIndex = null;
    pressIndex = null;
    activePointerId = null;
    writeVariable(checkedCorrect ? '1' : '0');
    renderFeedback();
    rebuildItems();
    ctx.requestRender();
  };

  const resetOrder = (): void => {
    detachWindowListeners();
    order = buildInitialOrder();
    selectedIndex = null;
    dragging = false;
    dragIndex = null;
    pressIndex = null;
    activePointerId = null;
    checked = false;
    checkedCorrect = false;
    statusByOrder = [];
    writeVariable('0');
    renderFeedback();
    rebuildItems();
    ctx.requestRender();
  };

  // 构建按钮（Pixi 绘制，运行时绑定 pointertap）
  const buttonSpecs: { label: string; primary: boolean; action: () => void }[] = [
    { label: '检查顺序', primary: true, action: runCheck },
    { label: '重排', primary: false, action: resetOrder },
  ];
  const buttonMetrics = buttonSpecs.map((spec) => {
    const measure = createText(spec.label, {
      color: '#FFFFFF',
      fontSize: buttonFont,
      fontWeight: spec.primary ? 700 : 600,
      resolution: 2,
    });
    const width = Math.max(spec.primary ? 100 : 76, Math.ceil(measure.width) + buttonPadX * 2);
    measure.destroy();
    return width;
  });
  let totalButtonW = buttonMetrics.reduce((sum, width) => sum + width, 0) + buttonGap * (buttonSpecs.length - 1);
  if (totalButtonW > innerW) {
    const factor = innerW / totalButtonW;
    totalButtonW = innerW;
    for (let i = 0; i < buttonMetrics.length; i += 1) buttonMetrics[i] = Math.max(48, Math.floor(buttonMetrics[i] * factor));
  }
  let buttonX = pad;
  buttonSpecs.forEach((spec, index) => {
    const btnW = buttonMetrics[index];
    const button = new Container();
    button.position.set(buttonX, buttonsY);
    buttonX += btnW + buttonGap;
    if (editable) {
      button.eventMode = 'static';
      button.cursor = 'pointer';
      button.hitArea = new Rectangle(0, 0, btnW, buttonH);
      button.on('pointertap', (event: FederatedPointerEvent) => {
        event.stopPropagation();
        recentPointer = false;
        spec.action();
      });
    }
    const pill = new Graphics();
    roundRectPath(pill, 0, 0, btnW, buttonH, buttonRadius);
    if (spec.primary) {
      pill.fill({ color: style.accent });
    } else {
      pill.fill({ color: style.accent, alpha: 0.12 });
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
    button.addChild(label);
    buttonLayer.addChild(button);
  });

  rebuildItems();

  if (editable) {
    view.root.eventMode = 'static';
    view.root.cursor = 'default';
    view.root.hitArea = new Rectangle(0, 0, W, H);
    view.root.on('globalpointermove', handleMove);
    view.root.on('pointerup', handleUp);
    view.root.on('pointerupoutside', handleUp);
    view.root.on('pointercancel', handleCancel);
    view.root.on('pointertap', handleRootTap);

    view.onEnter = () => {
      detachWindowListeners();
      order = buildInitialOrder();
      selectedIndex = null;
      dragging = false;
      dragIndex = null;
      pressIndex = null;
      activePointerId = null;
      checked = false;
      checkedCorrect = false;
      statusByOrder = [];
      if (recentTimer !== null) {
        window.clearTimeout(recentTimer);
        recentTimer = null;
      }
      recentPointer = false;
      writeVariable('0');
      renderFeedback();
      rebuildItems();
      ctx.requestRender();
    };
    view.onLeave = () => {
      detachWindowListeners();
      pressIndex = null;
      activePointerId = null;
      dragging = false;
      dragIndex = null;
      rebuildItems();
      ctx.requestRender();
    };
    view.dispose = () => {
      detachWindowListeners();
      if (recentTimer !== null) {
        window.clearTimeout(recentTimer);
        recentTimer = null;
      }
      view.root.off('globalpointermove', handleMove);
      view.root.off('pointerup', handleUp);
      view.root.off('pointerupoutside', handleUp);
      view.root.off('pointercancel', handleCancel);
      view.root.off('pointertap', handleRootTap);
    };
  } else {
    view.onEnter = () => {
      order = buildInitialOrder();
      rebuildItems();
    };
    view.onLeave = () => {};
    view.dispose = () => {};
  }

  return view;
}
