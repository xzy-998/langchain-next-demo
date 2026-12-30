/**
 * 拖拽排序节点视图：纯 Pixi 实现，支持纵向与横向卡片布局、拖动换位、点击选中交换、
 * 检查顺序与重排重置；判题结果可写入项目变量。
 */

import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import { mixHex, tintForBackground } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { SortableItem, SortableNode } from '@/shared/types';
import { clearContainer, createText, roundRectPath } from './draw';
import { buildPlayCardSkinSvg, playCardSkinKey, type PlayCardSkinInput } from './playSkin';
import { createQuestionController } from './questionUi';
import { bindSkinSprite, createSkinSlot } from './skinSlot';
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
  const skinSlot = createSkinSlot(ctx);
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

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'sortable',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '排序正确！',
    defaultWrongText: '顺序还不对，再调整试试。',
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
  const buttonH = Math.max(32, Math.min(44, Math.round(style.fontSize * 2.0)));
  const buttonFont = Math.max(13, Math.min(18, Math.round(style.fontSize * 0.85)));
  const feedbackFont = Math.max(13, Math.round(style.fontSize * 0.95));
  const feedbackH = Math.ceil(feedbackFont * 1.5);
  const explFont = Math.max(12, Math.round(style.fontSize * 0.78));
  const explLineH = Math.round(explFont * 1.4);
  const maxExplH = Math.max(0, Math.min(explLineH * 2, Math.round(H * 0.15)));

  const explanationText = createText(secondaryPreview, {
    color: style.itemTextColor,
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
  let statusByOrder: ('correct' | 'wrong' | null)[] = [];
  let recentPointer = false;
  let recentTimer: number | null = null;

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
        explanationText.style.fill = style.itemTextColor;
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
        explanationText.style.fill = style.itemTextColor;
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

  /** 清除判题结果与反馈，保留当前顺序（不改变状态机，重试后再次提交才计新的一次尝试） */
  const clearChecked = (): void => {
    if (!checked) return;
    checked = false;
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
    // 条目纸签材质底图：横向卡片与纵向行分别按各自尺寸取纹理，就绪后重绘
    const hSkinInput: PlayCardSkinInput = {
      material: 'paper',
      width: cardW,
      height: cardH,
      radius: Math.min(style.radius, cardW / 2, cardH / 2),
      base: style.itemBg,
      border: style.itemBorder,
      accent: style.accent,
      seed: 37,
    };
    const hSkinTexture = horizontal
      ? skinSlot.get(
          {
            key: playCardSkinKey(hSkinInput),
            svg: buildPlayCardSkinSvg(hSkinInput),
            width: Math.max(4, Math.round(cardW)),
            height: Math.max(4, Math.round(cardH)),
          },
          () => {
            rebuildItems();
            ctx.requestRender();
          },
        )
      : null;
    const vSkinInput: PlayCardSkinInput = {
      material: 'paper',
      width: innerW,
      height: itemH,
      radius: Math.min(style.radius, itemH / 2),
      base: style.itemBg,
      border: style.itemBorder,
      accent: style.accent,
      seed: 43,
    };
    const vSkinTexture = horizontal
      ? null
      : skinSlot.get(
          {
            key: playCardSkinKey(vSkinInput),
            svg: buildPlayCardSkinSvg(vSkinInput),
            width: Math.max(4, Math.round(innerW)),
            height: Math.max(4, Math.round(itemH)),
          },
          () => {
            rebuildItems();
            ctx.requestRender();
          },
        );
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
      // 有材质底图时的状态叠色：选中淡叠 activeBg，判题结果淡叠对错色
      const skinOverlay: { color: string; alpha: number } | null = active
        ? { color: style.activeBg, alpha: 0.6 }
        : status === 'correct'
          ? { color: style.correctColor, alpha: 0.12 }
          : status === 'wrong'
            ? { color: style.wrongColor, alpha: 0.12 }
            : null;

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

        if (hSkinTexture) {
          const skinSprite = new Sprite();
          bindSkinSprite(skinSprite, hSkinTexture, cardW, cardH);
          cardNode.addChild(skinSprite);
        }
        const bg = new Graphics();
        roundRectPath(bg, 0, 0, cardW, cardH, Math.min(style.radius, cardW / 2, cardH / 2));
        if (hSkinTexture) {
          if (skinOverlay) bg.fill(skinOverlay);
        } else {
          bg.fill({ color: fillColor });
        }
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
        const badgeAlpha = status ? 1 : 0.14;
        const badgeBg = new Graphics();
        badgeBg.circle(badgeCx, badgeCy, badgeR);
        badgeBg.fill({ color: badgeColor, alpha: badgeAlpha });
        // 徽章压边环与光泽点：单独绘制，保持数字本身清晰
        badgeBg.circle(badgeCx, badgeCy, badgeR + 0.6).stroke({
          color: mixHex(badgeColor, '#2A2117', 0.42),
          alpha: 0.34 * badgeAlpha,
          width: 1.2,
        });
        if (status) {
          badgeBg.circle(badgeCx, badgeCy, Math.max(2, badgeR - 1.5)).stroke({ color: '#FFFFFF', alpha: 0.28, width: 1 });
          badgeBg.circle(badgeCx - badgeR * 0.32, badgeCy - badgeR * 0.34, Math.max(1.2, badgeR * 0.24)).fill({ color: '#FFFFFF', alpha: 0.26 });
        }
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

      if (vSkinTexture) {
        const skinSprite = new Sprite();
        bindSkinSprite(skinSprite, vSkinTexture, innerW, itemH);
        row.addChild(skinSprite);
      }
      const bg = new Graphics();
      roundRectPath(bg, 0, 0, innerW, itemH, Math.min(style.radius, itemH / 2));
      if (vSkinTexture) {
        if (skinOverlay) bg.fill(skinOverlay);
      } else {
        bg.fill({ color: fillColor });
      }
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
      const badgeAlpha = status ? 1 : 0.14;
      const badgeBg = new Graphics();
      badgeBg.circle(badgeCx, badgeCy, badgeR);
      badgeBg.fill({ color: badgeColor, alpha: badgeAlpha });
      // 徽章压边环与光泽点：单独绘制，保持数字本身清晰
      badgeBg.circle(badgeCx, badgeCy, badgeR + 0.6).stroke({
        color: mixHex(badgeColor, '#2A2117', 0.42),
        alpha: 0.34 * badgeAlpha,
        width: 1.2,
      });
      if (status) {
        badgeBg.circle(badgeCx, badgeCy, Math.max(2, badgeR - 1.5)).stroke({ color: '#FFFFFF', alpha: 0.28, width: 1 });
        badgeBg.circle(badgeCx - badgeR * 0.32, badgeCy - badgeR * 0.34, Math.max(1.2, badgeR * 0.24)).fill({ color: '#FFFFFF', alpha: 0.26 });
      }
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
    if (!editable || question.isLocked()) return;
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
    if (ctx.editorMode || question.isLocked()) return;
    detachWindowListeners();
    // 先算好本次判定的逐项对错，状态机回调据此着色与显示反馈
    statusByOrder = order.map((item, index) => (item.id === correctIds[index] ? 'correct' : 'wrong'));
    checked = true;
    selectedIndex = null;
    dragging = false;
    dragIndex = null;
    pressIndex = null;
    activePointerId = null;
    const correct = statusByOrder.every((status) => status === 'correct');
    // 分量判定：逐位对错与部分分（仅 behavior.partialCredit 开启时随上报写入）
    const parts = statusByOrder.map((status) => status === 'correct');
    const partialScore = parts.length > 0 ? parts.filter(Boolean).length / parts.length : 0;
    question.submitDetailed(correct, parts, partialScore);
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 重排 / 再做一次：恢复初始乱序并恢复变量，不计分重试（保留已用次数） */
  const resetOrder = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    detachWindowListeners();
    order = buildInitialOrder();
    selectedIndex = null;
    dragging = false;
    dragIndex = null;
    pressIndex = null;
    activePointerId = null;
    checked = false;
    statusByOrder = [];
    writeVariable('0');
    question.retry();
  };

  /** 状态机变化后的统一刷新：揭示时排成正确顺序、写变量、刷新反馈与按钮、重建条目并刷新读屏 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    const phase = question.state().phase;
    if (output !== null) writeOutcomeVariable();
    if (phase === 'revealed') {
      // 揭示答案：条目排成正确顺序并清除对错标记，反馈区显示答案提示与解析
      const byId = new Map(items.map((item) => [item.id, item]));
      order = correctIds.map((id) => byId.get(id)).filter((item): item is SortableItem => !!item);
      statusByOrder = [];
      checked = false;
    } else if (phase === 'correct') {
      statusByOrder = order.map((item, index) => (item.id === correctIds[index] ? 'correct' : 'wrong'));
      checked = true;
    } else if (phase === 'wrong') {
      // 答错保留本次对错标记；请求提示时维持当前清除状态
      if (output !== null && output.kind === 'wrong') checked = true;
    } else {
      checked = false;
      statusByOrder = [];
    }
    renderFeedback();
    rebuildButtons();
    rebuildItems();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  // 构建按钮（Pixi 绘制，运行时绑定 pointertap）；文案与可用性随判定状态变化
  const rebuildButtons = (): void => {
    clearContainer(buttonLayer);
    const locked = question.isLocked();
    const specs: { label: string; primary: boolean; enabled: boolean; action: () => void }[] = [
      { label: '检查顺序', primary: true, enabled: !locked, action: runCheck },
    ];
    if (hasHints) {
      specs.push({
        label: question.hintButtonLabel() || '提示',
        primary: false,
        enabled: !locked && question.canHint(),
        action: requestHint,
      });
    }
    specs.push({ label: locked ? '再做一次' : '重排', primary: false, enabled: !locked || question.canRetry(), action: resetOrder });
    const metrics = specs.map((spec) => {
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
    const totalWidth = metrics.reduce((sum, width) => sum + width, 0) + buttonGap * (specs.length - 1);
    if (totalWidth > innerW) {
      const factor = Math.max(0.4, innerW / totalWidth);
      for (let i = 0; i < metrics.length; i += 1) metrics[i] = Math.max(46, Math.floor(metrics[i] * factor));
    }
    let cursorX = pad;
    specs.forEach((spec, index) => {
      const btnW = metrics[index];
      const button = new Container();
      button.position.set(cursorX, buttonsY);
      cursorX += btnW + buttonGap;
      if (editable) {
        button.eventMode = 'static';
        button.cursor = spec.enabled ? 'pointer' : 'default';
        button.hitArea = new Rectangle(0, 0, btnW, buttonH);
        button.on('pointertap', (event: FederatedPointerEvent) => {
          event.stopPropagation();
          recentPointer = false;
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

  /** 重置为未作答状态：进入页面或重新开始时调用，恢复初始乱序与变量 */
  const resetFull = (): void => {
    detachWindowListeners();
    order = buildInitialOrder();
    selectedIndex = null;
    dragging = false;
    dragIndex = null;
    pressIndex = null;
    activePointerId = null;
    checked = false;
    statusByOrder = [];
    if (recentTimer !== null) {
      window.clearTimeout(recentTimer);
      recentTimer = null;
    }
    recentPointer = false;
    question.reset(true);
    writeVariable('0');
    renderFeedback();
    rebuildButtons();
    rebuildItems();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  rebuildButtons();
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

    /** 生成当前排序状态下的读屏文本，包含操作说明、当前顺序、判题反馈、剩余次数、提示与解析 */
    view.accessibleText = (): string[] => {
      const texts: string[] = [];
      if (node.prompt.trim()) texts.push(node.prompt);
      if (!question.isLocked()) texts.push('拖动条目或依次点击两项交换顺序，然后点击检查顺序');
      order.forEach((item, index) => texts.push(`${index + 1}. ${item.text}`));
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
    view.onEnter = resetFull;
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
      skinSlot.dispose();
    };
  } else {
    view.onEnter = () => {
      order = buildInitialOrder();
      rebuildItems();
    };
    view.onLeave = () => {};
    view.dispose = () => {
      skinSlot.dispose();
    };
  }

  return view;
}
