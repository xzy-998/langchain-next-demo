/**
 * 拖拽分类节点视图（SortableNode 的 classify 模式）：纯 Pixi 实现分类框布局与卡片拖放，
 * 支持「拖拽投放」与「先点卡片再点分类框」两种操作以及数字键投放；即时判定模式下
 * 放对即锁定打勾、放错抖动弹回并按作答次数推进引导提示，统一判定模式下点击检查分类
 * 只保留放对的卡片、退回放错的卡片；判定与计分复用 QuestionController 上报游戏会话。
 */

import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import { mixHex, tintForBackground } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { SortableCategory, SortableItem, SortableNode } from '@/shared/types';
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

/** 视图内部使用的分类结构：accepts 使用集合便于判定 */
interface ResolvedCategory {
  id: string;
  label: string;
  accepts: Set<string>;
  color: string;
  rect: { x: number; y: number; w: number; h: number };
}

interface ChipRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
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

/** 测量单行文本宽度（创建临时文本后立即销毁） */
function measureTextWidth(text: string, fontSize: number, fontWeight = 600): number {
  const temp = createText(text || ' ', {
    color: '#000000',
    fontSize,
    fontWeight,
    resolution: 2,
  });
  const width = temp.width;
  temp.destroy();
  return width;
}

/** 生成单行自适应字号文本：超出最大宽度时逐级缩小字号，至少保留 minSize */
function createFitText(
  text: string,
  color: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  fontWeight: number,
  align: 'left' | 'center' = 'center',
): ReturnType<typeof createText> {
  let size = Math.max(minSize, Math.round(startSize));
  const label = createText(text || ' ', {
    color,
    fontSize: size,
    fontWeight,
    align,
    resolution: 2,
  });
  while (label.width > maxWidth && size > minSize) {
    size -= 1;
    label.style.fontSize = size;
  }
  return label;
}

/** 把带宽度条目按行流式排布，返回每项矩形与总高度 */
function flowLayout(entries: { id: string; w: number }[], maxWidth: number, h: number, gap: number): { rects: ChipRect[]; height: number } {
  const rects: ChipRect[] = [];
  let x = 0;
  let y = 0;
  for (const entry of entries) {
    const w = Math.min(entry.w, maxWidth);
    if (x > 0 && x + w > maxWidth + 0.5) {
      x = 0;
      y += h + gap;
    }
    rects.push({ id: entry.id, x, y, w, h });
    x += w + gap;
  }
  const height = rects.length > 0 ? y + h : 0;
  return { rects, height };
}

/** 绘制勾选标记 */
function drawCheckMark(g: Graphics, cx: number, cy: number, color: string, scale = 1): void {
  g.moveTo(cx - 6 * scale, cy);
  g.lineTo(cx - 1.5 * scale, cy + 4.5 * scale);
  g.lineTo(cx + 6.5 * scale, cy - 4.5 * scale);
  g.stroke({ color, width: 2.6 * scale, cap: 'round', join: 'round' });
}

/** 解析分类配置：过滤非法分类并保证至少 2 组，否则返回空数组由调用方回退排序视图 */
function resolveCategories(categories: SortableCategory[] | undefined, styleAccent: string): ResolvedCategory[] {
  const list: ResolvedCategory[] = [];
  for (const cat of categories ?? []) {
    if (list.length >= 4) break;
    if (!cat || typeof cat.id !== 'string') continue;
    if (list.some((entry) => entry.id === cat.id)) continue;
    list.push({
      id: cat.id,
      label: (cat.label || `分类 ${list.length + 1}`).trim() || `分类 ${list.length + 1}`,
      accepts: new Set(Array.isArray(cat.accepts) ? cat.accepts : []),
      color: cat.color || styleAccent,
      rect: { x: 0, y: 0, w: 0, h: 0 },
    });
  }
  return list.length >= 2 ? list : [];
}

export function createClassifyView(node: SortableNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const skinSlot = createSkinSlot(ctx);
  const { width: W, height: H, style } = node;
  const hooks = (ctx.hooks ?? null) as ExtendedHooks | null;
  const items = node.items;
  const editable = !ctx.editorMode;
  const instantCheck = node.instantCheck !== false;
  const pad = Math.max(18, Math.min(30, Math.round(Math.min(W, H) * 0.055)));
  const innerW = Math.max(40, W - pad * 2);

  const categories = resolveCategories(node.categories, style.accent);
  const categoryOfItem = new Map<string, string>();
  for (const cat of categories) {
    for (const id of cat.accepts) {
      if (!categoryOfItem.has(id)) categoryOfItem.set(id, cat.id);
    }
  }
  const categoryById = new Map(categories.map((cat) => [cat.id, cat]));
  const itemById = new Map(items.map((item) => [item.id, item]));

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'sortable',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '分类正确！',
    defaultWrongText: '还有卡片放错了，再检查一下。',
    onChange: (output) => handleStateChange(output),
  });
  const explanationMessage = question.explanationMessage();
  const hasExplanation = explanationMessage.trim().length > 0;
  const hasHints = question.hintTotal > 0;
  const hasSecondary = hasExplanation || hasHints;
  const secondaryPreview =
    [explanationMessage, ...question.behavior.hints].reduce((longest, text) => (text.length > longest.length ? text : longest), ' ') || ' ';

  /** 生成初始待分类区顺序：编辑器按原顺序，运行时按需确定性洗牌 */
  const buildInitialPool = (): string[] => {
    if (items.length === 0) return [];
    if (ctx.editorMode || !node.shuffle) return items.map((item) => item.id);
    return shuffledIndexes(items.length, node.id).map((index) => items[index].id);
  };

  // ---------- 卡片背景与顶部题干 ----------
  const cardBg = tintForBackground(style.itemBg, 0.05);
  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);
  const card = new Graphics();
  roundRectPath(card, 0, 0, W, H, style.radius);
  card.fill({ color: cardBg });
  if (style.itemBorder) card.stroke({ color: style.itemBorder, width: 1.2, alpha: 0.8, alignment: 0.5 });
  content.addChild(card);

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
  const hintCopy = instantCheck
    ? '把卡片拖进正确的分类框；也可以先点卡片，再点分类框'
    : '把卡片放进分类框，全部放好后点击「检查分类」';
  const hintText = createText(hintCopy, {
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

  // ---------- 分类区域布局（待分类区 + 分类框网格） ----------
  const areaTop = top;
  const areaBottom = Math.max(areaTop + 40, footerTop - 12);
  const availH = Math.max(40, areaBottom - areaTop);
  const chipGap = 8;
  /** 按当前可用空间计算待分类区字号、卡片高度与流式布局；条目较多时自动缩小字号 */
  const computePoolLayout = (): { fontSize: number; chipH: number; rects: ChipRect[]; height: number } => {
    let fontSize = Math.max(14, Math.min(style.fontSize, Math.round(style.fontSize * 0.95)));
    const maxH = Math.max(40, Math.round(availH * 0.42));
    for (let guard = 0; guard < 8; guard += 1) {
      const padX = Math.max(10, Math.round(fontSize * 0.75));
      const entries = items.map((item) => ({
        id: item.id,
        w: Math.max(46, Math.min(innerW, Math.ceil(measureTextWidth(item.text || ' ', fontSize, 600)) + padX * 2)),
      }));
      const chipH = Math.max(28, Math.round(fontSize * 1.95));
      const layout = flowLayout(entries, innerW, chipH, chipGap);
      if (layout.height <= maxH || fontSize <= 10) {
        return { fontSize, chipH, rects: layout.rects, height: layout.height };
      }
      fontSize -= 1;
    }
    const fallbackEntries = items.map((item) => ({ id: item.id, w: Math.min(innerW, 120) }));
    const fallbackH = Math.max(28, Math.round(fontSize * 1.95));
    const fallback = flowLayout(fallbackEntries, innerW, fallbackH, chipGap);
    return { fontSize, chipH: fallbackH, rects: fallback.rects, height: fallback.height };
  };
  const poolLayoutBase = computePoolLayout();
  const poolFont = poolLayoutBase.fontSize;
  const poolChipH = poolLayoutBase.chipH;
  const poolHeight = Math.max(poolChipH, Math.min(poolLayoutBase.height, Math.round(availH * 0.44)));
  const poolTop = areaTop;
  const binGap = 10;
  const binAreaTop = poolTop + poolHeight + 10;
  const binAreaH = Math.max(56, areaBottom - binAreaTop);
  const cols = categories.length <= 3 ? categories.length : 2;
  const rows = Math.ceil(categories.length / cols);
  const binW = Math.max(60, (innerW - binGap * (cols - 1)) / cols);
  const binH = Math.max(48, (binAreaH - binGap * (rows - 1)) / rows);
  categories.forEach((cat, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    cat.rect = {
      x: pad + col * (binW + binGap),
      y: binAreaTop + row * (binH + binGap),
      w: binW,
      h: binH,
    };
  });

  const poolLayer = new Container();
  const binsLayer = new Container();
  const hoverLayer = new Container();
  const dragLayer = new Container();
  content.addChild(poolLayer, binsLayer, hoverLayer, dragLayer);

  // ---------- 交互状态 ----------
  let pool: string[] = buildInitialPool();
  let placed: Record<string, string> = {};
  let checkedCorrect = new Set<string>();
  let selectedId: string | null = null;
  let localMessage: string | null = null;
  let lastWrongBinId: string | null = null;
  let pressId: string | null = null;
  let pressPos = { x: 0, y: 0 };
  let dragPos = { x: 0, y: 0 };
  let activePointerId: number | null = null;
  let dragging = false;
  let dragGhost: Container | null = null;
  let recentPointer = false;
  let recentTimer: number | null = null;

  /** 写入分类结果变量：答对写 1，答错 / 揭示 / 重来写 0 */
  const writeVariable = (value: '0' | '1'): void => {
    if (ctx.editorMode) return;
    if (node.variableName && hooks?.setVariable) hooks.setVariable(node.variableName, value);
  };

  /** 按当前状态机阶段写入项目变量 */
  const writeOutcomeVariable = (): void => {
    const phase = question.state().phase;
    if (phase === 'correct') writeVariable('1');
    else if (phase === 'wrong' || phase === 'revealed') writeVariable('0');
  };

  /** 是否处于锁定态：答对或揭示后禁止继续拖动与投放 */
  const isLocked = (): boolean => question.isLocked();

  /** 按判定状态刷新反馈主行与第二行（本地提示、对错反馈、剩余次数、提示与解析） */
  function renderFeedback(): void {
    feedbackText.visible = false;
    explanationText.visible = false;
    if (ctx.editorMode) return;
    if (localMessage) {
      feedbackText.text = localMessage;
      feedbackText.style.fill = style.accent;
      feedbackText.visible = true;
      return;
    }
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
    if (phase === 'wrong') {
      feedbackText.text = `${question.wrongMessage()}${question.remainingClause()}`;
      feedbackText.style.fill = style.wrongColor;
      feedbackText.visible = true;
    }
    const hintMessage = question.hintMessage();
    if (!isLocked() && hintMessage) {
      explanationText.text = `提示：${hintMessage}`;
      explanationText.style.fill = style.accent;
      explanationText.style.fontWeight = '600';
      explanationText.visible = true;
    }
  }

  /** 取某个条目所属的正确分类 ID（未配置时返回空串） */
  const correctCategoryOf = (itemId: string): string => categoryOfItem.get(itemId) ?? categories[0]?.id ?? '';

  /** 把所有条目放入各自正确分类（揭示答案 / 判定完成时使用） */
  const placeAllCorrect = (): void => {
    const next: Record<string, string> = {};
    for (const item of items) {
      const catId = correctCategoryOf(item.id) || categories[0].id;
      next[item.id] = catId;
    }
    placed = next;
    pool = [];
    checkedCorrect = new Set(items.map((item) => item.id));
    selectedId = null;
    lastWrongBinId = null;
  };

  /** 统计某个分类框内已放置的条目数量 */
  const placedCountIn = (catId: string): number => items.filter((item) => placed[item.id] === catId).length;

  /** 统计应归入某个分类框的条目总数 */
  const expectedCountIn = (catId: string): number => items.filter((item) => correctCategoryOf(item.id) === catId).length;

  /** 绘制一个待分类区卡片（使用纸签材质底图与按下/选中/拖动状态叠色） */
  const drawPoolChip = (rect: ChipRect, item: SortableItem): void => {
    const isSelected = selectedId === item.id;
    const isDragged = dragging && pressId === item.id;
    const active = isSelected || isDragged;
    const skinInput: PlayCardSkinInput = {
      material: 'paper',
      width: rect.w,
      height: rect.h,
      radius: Math.min(style.radius, rect.h / 2),
      base: style.itemBg,
      border: style.itemBorder,
      accent: style.accent,
      seed: 37,
    };
    const skinTexture = skinSlot.get(
      {
        key: playCardSkinKey(skinInput),
        svg: buildPlayCardSkinSvg(skinInput),
        width: Math.max(4, Math.round(rect.w)),
        height: Math.max(4, Math.round(rect.h)),
      },
      () => {
        rebuildBoard();
        ctx.requestRender();
      },
    );
    const chip = new Container();
    chip.position.set(rect.x, rect.y);
    chip.alpha = isDragged ? 0.32 : 1;
    chip.eventMode = editable ? 'static' : 'passive';
    chip.cursor = editable ? (isDragged ? 'grabbing' : 'grab') : 'default';
    chip.hitArea = new Rectangle(0, 0, rect.w, rect.h);
    if (editable) {
      chip.on('pointerdown', (event: FederatedPointerEvent) => {
        event.stopPropagation();
        beginPress(item.id, event);
      });
    }
    poolLayer.addChild(chip);

    if (skinTexture) {
      const sprite = new Sprite();
      bindSkinSprite(sprite, skinTexture, rect.w, rect.h);
      chip.addChild(sprite);
    }
    const bg = new Graphics();
    roundRectPath(bg, 0, 0, rect.w, rect.h, Math.min(style.radius, rect.h / 2));
    if (skinTexture) {
      if (active) bg.fill({ color: style.activeBg, alpha: 0.6 });
    } else {
      bg.fill({ color: active ? style.activeBg : style.itemBg });
    }
    bg.stroke({
      color: active ? style.activeBorder : style.itemBorder,
      width: active ? 2 : 1.5,
      alignment: 0.5,
    });
    chip.addChild(bg);

    const textW = Math.max(20, rect.w - 24);
    const label = createFitText(item.text || ' ', style.itemTextColor, textW, poolFont, 10, active ? 700 : 600, 'center');
    label.anchor.set(0.5);
    label.position.set(rect.w / 2, rect.h / 2);
    chip.addChild(label);
  };

  /** 绘制单个分类框：底卡、分类色点与名称、已放置数量、放入的卡片 */
  const drawBin = (cat: ResolvedCategory): void => {
    const { x, y, w, h } = cat.rect;
    const bin = new Container();
    bin.position.set(x, y);
    bin.eventMode = editable ? 'static' : 'passive';
    bin.cursor = editable && selectedId ? 'pointer' : 'default';
    bin.hitArea = new Rectangle(0, 0, w, h);
    if (editable) {
      bin.on('pointertap', (event: FederatedPointerEvent) => {
        event.stopPropagation();
        if (selectedId) {
          recentPointer = false;
          attemptPlace(selectedId, cat.id);
        }
      });
    }
    binsLayer.addChild(bin);

    const isWrongBin = lastWrongBinId === cat.id && !isLocked() && question.state().phase === 'wrong';
    const placedIds = items.filter((item) => placed[item.id] === cat.id).map((item) => item.id);
    const expected = expectedCountIn(cat.id);
    const radius = Math.min(style.radius, 16);
    const fillColor = mixHex(style.itemBg, cat.color, 0.08);
    const bg = new Graphics();
    roundRectPath(bg, 0, 0, w, h, radius);
    bg.fill({ color: fillColor, alpha: 0.92 });
    bg.stroke({
      color: isWrongBin ? style.wrongColor : style.itemBorder,
      width: isWrongBin ? 2.5 : 1.5,
      alignment: 0.5,
    });
    bin.addChild(bg);

    // 顶部标题条：分类色块 + 名称 + 计数
    const headerH = Math.max(24, Math.min(34, Math.round(h * 0.26)));
    const dotR = Math.max(4, Math.min(6, headerH * 0.2));
    const dot = new Graphics();
    dot.circle(12 + dotR, headerH / 2, dotR);
    dot.fill({ color: cat.color });
    bin.addChild(dot);
    const labelW = Math.max(20, w - (24 + dotR * 2) - 54);
    const label = createFitText(cat.label, style.promptColor, labelW, Math.max(12, Math.min(style.fontSize * 0.9, 18)), 10, 700, 'left');
    label.position.set(12 + dotR * 2 + 6, (headerH - label.height) / 2);
    bin.addChild(label);
    const countText = createText(`${placedIds.length}/${expected}`, {
      color: style.itemTextColor,
      fontSize: Math.max(11, Math.round(style.fontSize * 0.72)),
      fontWeight: 600,
      resolution: 2,
    });
    countText.anchor.set(1, 0);
    countText.alpha = 0.7;
    countText.position.set(w - 10, (headerH - countText.height) / 2);
    bin.addChild(countText);

    const bodyX = 8;
    const bodyTop = headerH + 4;
    const bodyW = Math.max(24, w - bodyX * 2);
    const bodyH = Math.max(16, h - bodyTop - 8);
    if (placedIds.length === 0) {
      const emptyText = createFitText('把卡片放到这里', style.itemTextColor, bodyW, Math.max(11, Math.round(style.fontSize * 0.72)), 9, 400, 'center');
      emptyText.anchor.set(0.5);
      emptyText.alpha = 0.36;
      emptyText.position.set(w / 2, bodyTop + bodyH / 2);
      bin.addChild(emptyText);
      return;
    }
    // 已放置卡片：按可用空间自适应字号并流式换行
    let binFont = Math.max(11, Math.min(Math.round(style.fontSize * 0.78), 17));
    let layout = flowLayout([], bodyW, 0, 6);
    const gap = 6;
    for (let guard = 0; guard < 6; guard += 1) {
      const padX = Math.max(8, Math.round(binFont * 0.65));
      const entries = placedIds.map((id) => ({
        id,
        w: Math.max(36, Math.min(bodyW, Math.ceil(measureTextWidth(itemById.get(id)?.text || ' ', binFont, 600)) + padX * 2 + 18)),
      }));
      const chipH = Math.max(22, Math.round(binFont * 1.85));
      layout = flowLayout(entries, bodyW, chipH, gap);
      if (layout.height <= bodyH || binFont <= 9) break;
      binFont -= 1;
    }
    for (const rect of layout.rects) {
      const item = itemById.get(rect.id);
      if (!item) continue;
      const locked = isLocked() || checkedCorrect.has(item.id);
      const shownCorrect = locked && (question.state().phase === 'correct' || question.state().phase === 'revealed' || checkedCorrect.has(item.id));
      const chip = new Container();
      chip.position.set(bodyX + rect.x, bodyTop + rect.y);
      chip.eventMode = editable && !locked && !instantCheck ? 'static' : 'passive';
      chip.cursor = editable && !locked && !instantCheck ? 'pointer' : 'default';
      if (editable && !locked && !instantCheck) {
        chip.hitArea = new Rectangle(0, 0, rect.w, rect.h);
        chip.on('pointertap', (event: FederatedPointerEvent) => {
          event.stopPropagation();
          // 统一判定模式下未锁定前可点取回待分类区重新归类
          if (isLocked() || checkedCorrect.has(item.id)) return;
          delete placed[item.id];
          if (!pool.includes(item.id)) pool.push(item.id);
          selectedId = null;
          localMessage = null;
          renderFeedback();
          rebuildBoard();
          ctx.requestRender();
        });
      }
      bin.addChild(chip);
      const chipBg = new Graphics();
      roundRectPath(chipBg, 0, 0, rect.w, rect.h, Math.min(style.radius, rect.h / 2, 10));
      chipBg.fill({
        color: shownCorrect ? style.correctColor : style.activeBg,
        alpha: shownCorrect ? 0.16 : 0.75,
      });
      chipBg.stroke({
        color: shownCorrect ? style.correctColor : style.activeBorder,
        width: shownCorrect ? 1.6 : 1.2,
        alpha: shownCorrect ? 0.9 : 0.55,
        alignment: 0.5,
      });
      chip.addChild(chipBg);
      const textMax = Math.max(16, rect.w - 22 - (shownCorrect ? 12 : 0));
      const label = createFitText(item.text || ' ', style.itemTextColor, textMax, binFont, 9, 600, 'center');
      label.anchor.set(0.5);
      label.position.set((rect.w - (shownCorrect ? 8 : 0)) / 2, rect.h / 2);
      chip.addChild(label);
      if (shownCorrect) {
        const mark = new Graphics();
        drawCheckMark(mark, rect.w - 11, rect.h / 2, style.correctColor, 0.62);
        chip.addChild(mark);
      }
    }
  };

  /** 重建待分类区与分类框（以及空待分类区提示），供状态变化与拖拽换位时统一刷新 */
  function rebuildBoard(): void {
    clearContainer(poolLayer);
    clearContainer(binsLayer);

    const poolRects = new Map<string, ChipRect>();
    const poolEntries = pool
      .map((id) => itemById.get(id))
      .filter((item): item is SortableItem => !!item)
      .map((item) => {
        const padX = Math.max(10, Math.round(poolFont * 0.75));
        return {
          id: item.id,
          w: Math.max(46, Math.min(innerW, Math.ceil(measureTextWidth(item.text || ' ', poolFont, 600)) + padX * 2)),
        };
      });
    const poolFlow = flowLayout(poolEntries, innerW, poolChipH, chipGap);
    if (pool.length === 0) {
      const doneCopy =
        question.state().phase === 'correct' || question.state().phase === 'revealed' ? '全部卡片已归位' : '全部卡片已放入分类框';
      const done = createText(doneCopy, {
        color: style.itemTextColor,
        fontSize: Math.max(12, Math.round(style.fontSize * 0.8)),
        fontWeight: 500,
        resolution: 2,
      });
      done.anchor.set(0, 0.5);
      done.alpha = 0.5;
      done.position.set(pad, poolTop + poolHeight / 2);
      poolLayer.addChild(done);
    } else {
      for (const rect of poolFlow.rects) {
        const item = itemById.get(rect.id);
        if (!item) continue;
        const abs: ChipRect = { id: rect.id, x: pad + rect.x, y: poolTop + rect.y, w: rect.w, h: rect.h };
        poolRects.set(item.id, abs);
        drawPoolChip(abs, item);
      }
    }
    for (const cat of categories) drawBin(cat);
  }

  // ---------- 指针交互 ----------
  /** 记录最近一次指针操作，用于吞掉节点级点击事件避免误触发 */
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

  /** 清除拖拽悬停高亮圈 */
  const clearHover = (): void => {
    clearContainer(hoverLayer);
    ctx.requestRender();
  };

  /** 绘制拖拽悬停分类框的高亮描边与提示色块 */
  const updateHover = (pos: { x: number; y: number } | null): void => {
    clearContainer(hoverLayer);
    if (pos && dragging && pressId) {
      const target = binAt(pos);
      if (target) {
        const { x, y, w, h } = target.rect;
        const correct = correctCategoryOf(pressId) === target.id;
        const g = new Graphics();
        roundRectPath(g, x, y, w, h, Math.min(style.radius, 16));
        g.fill({ color: correct ? style.correctColor : style.accent, alpha: 0.08 });
        g.stroke({ color: style.activeBorder, width: 3, alpha: 0.9, alignment: 0.5 });
        hoverLayer.addChild(g);
      }
    }
    ctx.requestRender();
  };

  /** 构建拖拽跟随的浮动卡片（居中跟随指针，放大 1.04 倍） */
  const buildDragGhost = (itemId: string): void => {
    destroyDragGhost();
    const item = itemById.get(itemId);
    if (!item) return;
    const padX = Math.max(10, Math.round(poolFont * 0.75));
    const ghostW = Math.max(46, Math.min(innerW, Math.ceil(measureTextWidth(item.text || ' ', poolFont, 700)) + padX * 2));
    const ghost = new Container();
    const shadowG = new Graphics();
    roundRectPath(shadowG, 0, 4, ghostW, poolChipH, Math.min(style.radius, poolChipH / 2));
    shadowG.fill({ color: '#000000', alpha: 0.18 });
    ghost.addChild(shadowG);
    const bg = new Graphics();
    roundRectPath(bg, 0, 0, ghostW, poolChipH, Math.min(style.radius, poolChipH / 2));
    bg.fill({ color: style.activeBg });
    bg.stroke({ color: style.activeBorder, width: 2.2, alignment: 0.5 });
    ghost.addChild(bg);
    const label = createFitText(item.text || ' ', style.itemTextColor, Math.max(20, ghostW - 24), poolFont, 10, 700, 'center');
    label.anchor.set(0.5);
    label.position.set(ghostW / 2, poolChipH / 2);
    ghost.addChild(label);
    ghost.scale.set(1.04);
    ghost.position.set(dragPos.x - ghostW / 2, dragPos.y - poolChipH / 2);
    ghost.alpha = 0.96;
    dragGhost = ghost;
    dragLayer.addChild(ghost);
  };

  /** 销毁拖拽跟随卡片 */
  function destroyDragGhost(): void {
    if (!dragGhost) return;
    if (dragGhost.parent) dragGhost.parent.removeChild(dragGhost);
    dragGhost.destroy({ children: true });
    dragGhost = null;
  }

  /** 判断指针位置落在哪个分类框上（返回分类配置，未命中返回 null） */
  function binAt(pos: { x: number; y: number }): ResolvedCategory | null {
    for (const cat of categories) {
      const r = cat.rect;
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) return cat;
    }
    return null;
  }

  /** 把待分类区卡片放入指定分类框：即时模式立即判定对错，统一判定模式先记录再由检查分类统一结算 */
  const attemptPlace = (itemId: string, binId: string): void => {
    if (ctx.editorMode || isLocked()) return;
    if (!pool.includes(itemId)) return;
    if (!categoryById.has(binId)) return;
    selectedId = null;
    localMessage = null;
    const correct = correctCategoryOf(itemId) === binId;
    if (instantCheck) {
      if (correct) {
        placed[itemId] = binId;
        pool = pool.filter((id) => id !== itemId);
        lastWrongBinId = null;
        if (pool.length === 0) {
          // 最后一张卡片归位：交由状态机提交正确结果并上报游戏会话
          rebuildBoard();
          question.submit(true);
          ctx.requestRender();
          return;
        }
        ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
        renderFeedback();
        rebuildBoard();
        ctx.requestRender();
        return;
      }
      // 放错分类：记录错框高亮并消耗一次作答机会（次数用尽时状态机会自动揭示答案）
      lastWrongBinId = binId;
      rebuildBoard();
      if (!question.isLocked()) question.submit(false);
      else ctx.requestRender();
      return;
    }
    placed[itemId] = binId;
    pool = pool.filter((id) => id !== itemId);
    renderFeedback();
    rebuildBoard();
    ctx.requestRender();
  };

  /** 开始按压某张待分类区卡片：记录按压位置并挂接窗口级兜底释放监听 */
  function beginPress(itemId: string, event: FederatedPointerEvent): void {
    if (!editable || isLocked()) return;
    pressId = itemId;
    pressPos = event.getLocalPosition(content);
    dragPos = { ...pressPos };
    activePointerId = typeof event.pointerId === 'number' ? event.pointerId : null;
    dragging = false;
    markRecentPointer();
    detachWindowListeners();
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
  }

  /** 结束本次按压：未拖动视作点选/取消选中，拖动视作投放；释放位置在分类框上则尝试归类 */
  const finishInteraction = (dropPos?: { x: number; y: number }): void => {
    if (!pressId) return;
    detachWindowListeners();
    markRecentPointer();
    const itemId = pressId;
    const wasDragging = dragging;
    pressId = null;
    activePointerId = null;
    dragging = false;
    destroyDragGhost();
    clearContainer(hoverLayer);
    if (!wasDragging) {
      selectedId = selectedId === itemId ? null : itemId;
      localMessage = null;
      renderFeedback();
      rebuildBoard();
      ctx.requestRender();
      return;
    }
    selectedId = null;
    if (dropPos) {
      const target = binAt(dropPos);
      if (target) {
        attemptPlace(itemId, target.id);
        return;
      }
    }
    rebuildBoard();
    ctx.requestRender();
  };

  /** 浏览器级兜底：拖动过程中卡片容器被重建、释放到画布外时仍能可靠结束拖动 */
  function handleWindowPointerEnd(event: PointerEvent): void {
    if (!pressId) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    finishInteraction(dragging ? dragPos : undefined);
  }

  const handleMove = (event: FederatedPointerEvent): void => {
    if (!pressId) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    markRecentPointer();
    const pos = event.getLocalPosition(content);
    if (!dragging) {
      if (Math.hypot(pos.x - pressPos.x, pos.y - pressPos.y) < 7) return;
      dragging = true;
      selectedId = null;
      localMessage = null;
      dragPos = pos;
      buildDragGhost(pressId);
      rebuildBoard();
    }
    dragPos = pos;
    if (dragGhost) {
      const ghostW = dragGhost.width || 100;
      dragGhost.position.set(pos.x - ghostW / 2, pos.y - poolChipH / 2);
    }
    updateHover(pos);
    ctx.requestRender();
  };

  const handleUp = (event: FederatedPointerEvent): void => {
    if (!pressId) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    const pos = event.getLocalPosition(content);
    finishInteraction(dragging ? pos : undefined);
  };

  const handleCancel = (event: FederatedPointerEvent): void => {
    if (!pressId) return;
    if (activePointerId !== null && typeof event.pointerId === 'number' && event.pointerId !== activePointerId) return;
    detachWindowListeners();
    pressId = null;
    activePointerId = null;
    dragging = false;
    destroyDragGhost();
    clearContainer(hoverLayer);
    rebuildBoard();
    ctx.requestRender();
  };

  /** 吞掉节点上的交互点击，避免操作卡片与分类框时触发节点级点击事件 */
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
  /** 统一判定模式：检查分类（未全部放入时给出本地提示，不消耗次数） */
  const runCheck = (): void => {
    if (ctx.editorMode || isLocked()) return;
    if (pool.length > 0) {
      localMessage = `还有 ${pool.length} 张卡片没有分类`;
      renderFeedback();
      ctx.requestRender();
      return;
    }
    localMessage = null;
    const wrongIds: string[] = [];
    for (const item of items) {
      if (placed[item.id] !== correctCategoryOf(item.id)) wrongIds.push(item.id);
    }
    if (wrongIds.length === 0) {
      for (const item of items) checkedCorrect.add(item.id);
      question.submit(true);
      return;
    }
    // 放错的卡片退回待分类区，放对的卡片锁定保留；状态机按一次错误尝试推进提示
    for (const id of wrongIds) {
      delete placed[id];
      if (!pool.includes(id)) pool.push(id);
    }
    for (const item of items) {
      if (!wrongIds.includes(item.id)) checkedCorrect.add(item.id);
    }
    lastWrongBinId = null;
    question.submit(false);
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 重来 / 再做一次：清空所有放置状态并恢复初始打乱顺序，不计分重试（保留已用次数） */
  const resetBoard = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    detachWindowListeners();
    destroyDragGhost();
    pool = buildInitialPool();
    placed = {};
    checkedCorrect = new Set();
    selectedId = null;
    localMessage = null;
    lastWrongBinId = null;
    pressId = null;
    activePointerId = null;
    dragging = false;
    writeVariable('0');
    question.retry();
    ctx.requestRender();
  };

  /** 状态机变化后的统一刷新：揭示时自动归位全部卡片、写变量、刷新反馈与按钮、重建分类区并刷新读屏 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    const phase = question.state().phase;
    if (output !== null) writeOutcomeVariable();
    if (phase === 'revealed') {
      placeAllCorrect();
    } else if (phase === 'correct') {
      placeAllCorrect();
    } else if (phase === 'wrong') {
      // 即时模式答错：保留当前待分类区与分类框状态，等待继续作答或请求提示
      if (output !== null && output.kind === 'wrong') {
        selectedId = null;
        localMessage = null;
      }
    }
    renderFeedback();
    rebuildButtons();
    rebuildBoard();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  /** 构建底部按钮（Pixi 绘制，运行时绑定 pointertap）；文案与可用性随判定状态变化 */
  const buttonLayer = new Container();
  content.addChild(buttonLayer);
  const buttonPadX = Math.max(16, Math.round(style.fontSize * 0.9));
  const buttonGap = 12;
  const buttonRadius = Math.max(6, Math.min(style.radius, buttonH / 2, 12));

  function rebuildButtons(): void {
    clearContainer(buttonLayer);
    const locked = isLocked();
    const specs: { label: string; primary: boolean; enabled: boolean; action: () => void }[] = [];
    if (!instantCheck) {
      specs.push({ label: '检查分类', primary: true, enabled: !locked, action: runCheck });
    }
    if (hasHints) {
      specs.push({
        label: question.hintButtonLabel() || '提示',
        primary: false,
        enabled: !locked && question.canHint(),
        action: requestHint,
      });
    }
    specs.push({ label: locked ? '再做一次' : '重来', primary: false, enabled: !locked || question.canRetry(), action: resetBoard });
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
  }

  /** 重置为未作答状态：进入页面或重新开始时调用，恢复初始打乱顺序与变量 */
  const resetFull = (): void => {
    detachWindowListeners();
    destroyDragGhost();
    clearContainer(hoverLayer);
    pool = buildInitialPool();
    placed = {};
    checkedCorrect = new Set();
    selectedId = null;
    localMessage = null;
    lastWrongBinId = null;
    pressId = null;
    activePointerId = null;
    dragging = false;
    if (recentTimer !== null) {
      window.clearTimeout(recentTimer);
      recentTimer = null;
    }
    recentPointer = false;
    question.reset(true);
    writeVariable('0');
    renderFeedback();
    rebuildButtons();
    rebuildBoard();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  // 回退兜底：分类配置不足 2 组时退化为纯展示布局（避免无法归类）
  if (categories.length < 2) {
    view.onEnter = () => rebuildBoard();
    view.onLeave = () => {};
    view.dispose = () => {
      skinSlot.dispose();
    };
    return view;
  }

  rebuildButtons();
  rebuildBoard();

  if (editable) {
    view.root.eventMode = 'static';
    view.root.cursor = 'default';
    view.root.hitArea = new Rectangle(0, 0, W, H);
    view.root.on('globalpointermove', handleMove);
    view.root.on('pointerup', handleUp);
    view.root.on('pointerupoutside', handleUp);
    view.root.on('pointercancel', handleCancel);
    view.root.on('pointertap', handleRootTap);

    /** 生成当前分类状态下的读屏文本：题目、操作说明、分类框与已放卡片、待分类卡片及判题反馈 */
    view.accessibleText = (): string[] => {
      const texts: string[] = [];
      if (node.prompt.trim()) texts.push(node.prompt);
      if (!isLocked()) {
        texts.push(
          `把卡片放进正确的分类框，可拖动卡片或先点卡片再点分类框，选中卡片后也可按数字键 1 到 ${categories.length} 放置`,
        );
      }
      categories.forEach((cat, index) => {
        const names = items
          .filter((item) => placed[item.id] === cat.id)
          .map((item) => item.text)
          .join('、');
        texts.push(`分类 ${index + 1} ${cat.label}：${names || '空'}`);
      });
      if (pool.length > 0) {
        texts.push(`待分类卡片：${pool.map((id) => itemById.get(id)?.text ?? '').filter(Boolean).join('、')}`);
      }
      texts.push(...question.feedbackLines());
      return texts;
    };
    /** 键盘作答：选中卡片后按数字键 1–4 放入对应分类框，Esc 取消选中 */
    view.handleKey = (key: string): boolean => {
      if (ctx.editorMode || isLocked()) return false;
      if (key === 'Escape') {
        if (!selectedId) return false;
        selectedId = null;
        rebuildBoard();
        ctx.requestRender();
        ctx.hooks?.requestAccessibleRefresh?.();
        return true;
      }
      if (!selectedId) return false;
      const index = Number(key) - 1;
      if (!Number.isInteger(index) || index < 0 || index >= categories.length) return false;
      attemptPlace(selectedId, categories[index].id);
      ctx.hooks?.requestAccessibleRefresh?.();
      return true;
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
      destroyDragGhost();
      pressId = null;
      activePointerId = null;
      dragging = false;
      clearContainer(hoverLayer);
      rebuildBoard();
      ctx.requestRender();
    };
    view.dispose = () => {
      detachWindowListeners();
      destroyDragGhost();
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
      pool = buildInitialPool();
      placed = {};
      checkedCorrect = new Set();
      selectedId = null;
      localMessage = null;
      lastWrongBinId = null;
      rebuildBoard();
    };
    view.onLeave = () => {};
    view.dispose = () => {
      skinSlot.dispose();
    };
  }

  return view;
}
