/**
 * 基础媒体与交互节点视图：图片、图标、按钮、进度条、热点与翻转卡片。
 */

import {
  Container,
  FillGradient,
  Graphics,
  Rectangle,
  Sprite,
  Texture,
  Text,
} from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import { ICONS } from '@/shared/icons';
import { resolveHotspotNode, resolveProgressValue } from '@/shared/expressionBindings';
import { hexToRgba, isDarkColor } from '@/shared/palette';
import type {
  ButtonNode,
  FlipCardNode,
  FlipFace,
  HotspotNode,
  IconNode,
  ImageNode,
  ProgressNode,
} from '@/shared/types';
import { createText, drawDashedRect, paintFill, paintStroke, roundRectPath } from './draw';
import { buildFlipSkinLayout, resolveFlipSkinKind } from './flipSkin';
import { buildButtonSkinLayout, isButtonSkin } from './buttonSkin';
import { createBlockShadow, createShell, hitAreaFor, textShadowOf } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

/** 订阅纹理就绪后设置，避免视图在纹理加载完成后仍显示占位内容 */
function watchTexture(
  ctx: SceneBuildContext,
  view: NodeView,
  getter: () => Texture | null,
  apply: (texture: Texture) => void,
): void {
  const ready = getter();
  if (ready) {
    apply(ready);
    return;
  }
  let active = true;
  const unsubscribe = ctx.textures.subscribe(() => {
    if (!active) return;
    const texture = getter();
    if (texture) {
      active = false;
      unsubscribe();
      apply(texture);
      ctx.requestRender();
    }
  });
  const previousDispose = view.dispose;
  view.dispose = () => {
    active = false;
    unsubscribe();
    previousDispose?.();
  };
}

// ---------------- 图片 ----------------

export function createImageView(node: ImageNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const width = node.width;
  const height = node.height;

  const shadow = createBlockShadow(node, { radius: node.radius });
  if (shadow) content.addChild(shadow);

  const placeholder = new Graphics();
  roundRectPath(placeholder, 0, 0, width, height, node.radius);
  placeholder.fill({ color: '#E4EBE9' });
  drawDashedRect(placeholder, 1, 1, width - 2, height - 2, '#A6B7B2', { width: 1.5, dash: 10, gap: 7 });
  content.addChild(placeholder);

  const hasAsset = !!node.assetId && !!ctx.textures.getAssetMeta(node.assetId);
  const placeholderText = createText(hasAsset ? '图片载入中…' : node.assetId ? '图片资源缺失' : '尚未选择图片', {
    color: '#6C807B',
    fontSize: Math.max(14, Math.min(24, Math.min(width, height) * 0.12)),
    fontWeight: 500,
    align: 'center',
  });
  placeholderText.anchor.set(0.5);
  placeholderText.position.set(width / 2, height / 2);
  content.addChild(placeholderText);

  const sprite = new Sprite();
  sprite.visible = false;
  // Sprite 属于叶节点，遮罩需作用在包裹它的容器上
  const spriteWrap = new Container();
  spriteWrap.addChild(sprite);
  content.addChild(spriteWrap);

  let maskGraphics: Graphics | null = null;
  if (node.fit === 'cover' || node.radius > 0) {
    maskGraphics = new Graphics();
    roundRectPath(maskGraphics, 0, 0, width, height, node.radius);
    maskGraphics.fill({ color: '#ffffff' });
    content.addChild(maskGraphics);
    spriteWrap.mask = maskGraphics;
  }

  const applyFit = (): void => {
    const texture = sprite.texture;
    const intrinsicWidth = Math.max(1, texture.width || 1);
    const intrinsicHeight = Math.max(1, texture.height || 1);
    sprite.anchor.set(0);
    if (node.fit === 'fill') {
      sprite.position.set(0, 0);
      sprite.width = width;
      sprite.height = height;
    } else {
      const scale =
        node.fit === 'cover'
          ? Math.max(width / intrinsicWidth, height / intrinsicHeight)
          : Math.min(width / intrinsicWidth, height / intrinsicHeight);
      const drawWidth = intrinsicWidth * scale;
      const drawHeight = intrinsicHeight * scale;
      sprite.position.set((width - drawWidth) / 2, (height - drawHeight) / 2);
      sprite.width = drawWidth;
      sprite.height = drawHeight;
    }
  };

  if (hasAsset) {
    watchTexture(
      ctx,
      view,
      () => ctx.textures.getAssetTexture(node.assetId),
      (texture) => {
        sprite.texture = texture;
        applyFit();
        sprite.visible = true;
        placeholder.visible = false;
        placeholderText.visible = false;
      },
    );
  }

  if (node.border.width > 0) {
    const border = new Graphics();
    roundRectPath(border, 0, 0, width, height, node.radius);
    paintStroke(border, { color: node.border.color, width: node.border.width, opacity: node.border.opacity });
    content.addChild(border);
  }

  return view;
}

// ---------------- 图标 ----------------

export function createIconView(node: IconNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const width = node.width;
  const height = node.height;
  const hasBackground = node.background && node.background.type !== 'none';

  const shadow = createBlockShadow(node, { radius: node.radius });
  if (shadow) content.addChild(shadow);

  if (hasBackground) {
    const bg = new Graphics();
    roundRectPath(bg, 0, 0, width, height, node.radius);
    paintFill(bg, node.background);
    content.addChild(bg);
  }

  const inset = hasBackground ? Math.min(width, height) * 0.22 : 0;
  const iconSize = Math.max(8, Math.min(width - inset * 2, height - inset * 2));
  const iconX = (width - iconSize) / 2;
  const iconY = (height - iconSize) / 2;

  const placeholder = new Graphics();
  if (ctx.editorMode) {
    drawDashedRect(placeholder, iconX + 4, iconY + 4, iconSize - 8, iconSize - 8, '#9DB0AB', {
      width: 1.2,
      dash: 7,
      gap: 5,
      alpha: 0.8,
    });
    content.addChild(placeholder);
  }

  const sprite = new Sprite();
  sprite.anchor.set(0);
  sprite.position.set(iconX, iconY);
  sprite.visible = false;
  content.addChild(sprite);

  const iconName = ICONS[node.icon] ? node.icon : 'sparkles';
  const pixelSize = Math.min(512, Math.max(64, Math.ceil((iconSize * 2) / 32) * 32));
  watchTexture(
    ctx,
    view,
    () => ctx.textures.getIconTexture(iconName, node.color, node.strokeWidth, pixelSize),
    (texture) => {
      sprite.texture = texture;
      sprite.width = iconSize;
      sprite.height = iconSize;
      sprite.visible = true;
      placeholder.visible = false;
    },
  );

  return view;
}

// ---------------- 按钮 ----------------

export function createButtonView(node: ButtonNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width, height, style } = node;
  const iconName = node.icon && ICONS[node.icon] ? node.icon : '';
  const skin = isButtonSkin(node.skin)
    ? buildButtonSkinLayout({
        kind: node.skin,
        width,
        height,
        radius: style.radius,
        hasIcon: !!iconName,
        iconPosition: node.iconPosition,
        baseFontSize: style.fontSize,
        baseFontWeight: style.fontWeight,
      })
    : null;

  // 内容容器围绕中心缩放与上浮，保证悬停动效不改变布局原点
  content.pivot.set(width / 2, height / 2);
  content.position.set(width / 2, height / 2);

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const bg = new Graphics();
  content.addChild(bg);

  // 皮肤底图：SVG 纹理就绪后覆盖兜底底板；悬停 / 按压用一层半透明遮罩表现提亮与压暗
  const skinSprite = new Sprite();
  skinSprite.visible = false;
  const skinOverlay = new Graphics();
  if (skin) {
    content.addChild(skinSprite);
    content.addChild(skinOverlay);
    const cacheKey = `btn:${skin.kind}:${Math.round(width)}x${Math.round(height)}:r${Math.round(style.radius)}:m${skin.medallion ? Math.round(skin.medallion.r) : 0}`;
    watchTexture(
      ctx,
      view,
      () => ctx.textures.getSvgTexture(cacheKey, skin.svg, width, height),
      (texture) => {
        skinSprite.texture = texture;
        skinSprite.width = width;
        skinSprite.height = height;
        skinSprite.visible = true;
      },
    );
  }

  const iconSize = skin ? skin.iconSize : style.fontSize * 1.2;
  const gap = skin ? Math.max(6, Math.round(skin.fontSize * 0.42)) : 10;
  const label = createText(node.label || ' ', {
    color: skin ? skin.textColor : style.textColor,
    fontSize: skin ? skin.fontSize : style.fontSize,
    fontWeight: skin ? skin.fontWeight : style.fontWeight,
    align: 'left',
    dropShadow: skin ? undefined : textShadowOf(node),
    resolution: 2,
  });
  // 皮肤文字过长时逐级缩小字号，避免溢出牌面
  if (skin && node.label) {
    const available = skin.centered
      ? Math.max(20, width - 24 - (iconName ? iconSize + gap : 0))
      : skin.textMaxWidth;
    let fontSize = skin.fontSize;
    while (label.width > available && fontSize > 11) {
      fontSize -= 1;
      label.style.fontSize = fontSize;
    }
  }
  const labelWidth = node.label ? label.width : 0;
  const iconReserve = iconName ? iconSize + (node.label ? gap : 0) : 0;
  const totalWidth = labelWidth + iconReserve;
  const startX = (width - totalWidth) / 2;
  const centerY = skin ? skin.centerY : height / 2;
  const iconSprite = new Sprite();
  iconSprite.anchor.set(0);
  iconSprite.position.set(startX, centerY - iconSize / 2);
  iconSprite.visible = false;
  content.addChild(iconSprite);

  if (iconName) {
    const pixelSize = Math.min(256, Math.max(48, Math.ceil((iconSize * 2) / 16) * 16));
    const iconColor = skin ? skin.iconColor : style.textColor;
    watchTexture(
      ctx,
      view,
      () => ctx.textures.getIconTexture(iconName, iconColor, skin ? 2.2 : 2.1, pixelSize),
      (texture) => {
        iconSprite.texture = texture;
        iconSprite.width = iconSize;
        iconSprite.height = iconSize;
        iconSprite.visible = true;
      },
    );
  }

  let labelX = node.iconPosition === 'right' ? startX : startX + iconReserve;
  const labelY = centerY - label.height / 2;
  if (skin && skin.medallion) {
    // 珐琅牌：图标居中放进黄铜圆徽，文字排在圆徽右侧
    iconSprite.position.set(skin.medallion.cx - iconSize / 2, skin.medallion.cy - iconSize / 2);
    labelX = skin.textLeft;
  } else if (node.iconPosition === 'right' && iconName) {
    iconSprite.position.set(startX + labelWidth + gap, centerY - iconSize / 2);
  } else if (skin) {
    iconSprite.position.set(startX, centerY - iconSize / 2);
  }

  if (node.label) {
    label.position.set(labelX, labelY);
    content.addChild(label);
  }

  let hovered = false;
  let pressed = false;
  let currentBackground = style.background;

  const drawBackground = (): void => {
    bg.clear();
    if (skin) {
      // 兜底底板：与皮肤主色一致的圆角牌面，纹理加载完成前使用
      roundRectPath(bg, 2, 2, Math.max(1, width - 4), Math.max(1, height - 10), skin.fallbackRadius);
      bg.fill({ color: skin.fallbackFill });
      bg.stroke({ color: skin.fallbackBorder, width: skin.fallbackStrokeWidth, alignment: 0.5, join: 'round' });
      return;
    }
    roundRectPath(bg, 0, 0, width, height, style.radius);
    bg.fill({ color: currentBackground });
    if (style.borderWidth > 0) {
      bg.stroke({ color: style.borderColor, width: style.borderWidth, alignment: 0.5, join: 'round' });
    }
  };
  drawBackground();

  const drawSkinOverlay = (): void => {
    if (!skin) return;
    skinOverlay.clear();
    if (pressed) {
      roundRectPath(skinOverlay, 2, 2, Math.max(1, width - 4), Math.max(1, height - 10), skin.fallbackRadius);
      skinOverlay.fill({ color: '#000000', alpha: skin.pressAlpha });
    } else if (hovered) {
      roundRectPath(skinOverlay, 2, 2, Math.max(1, width - 4), Math.max(1, height - 10), skin.fallbackRadius);
      skinOverlay.fill({ color: '#ffffff', alpha: skin.hoverAlpha });
    }
  };

  const refreshVisual = (): void => {
    let offsetY = 0;
    let scale = 1;
    if (pressed) {
      offsetY = 1.5;
      scale = 0.975;
    } else if (hovered) {
      if (node.hoverEffect === 'lift') offsetY = -4;
      else if (node.hoverEffect === 'scale') scale = 1.045;
      else if (node.hoverEffect === 'glow') scale = 1.02;
    }
    content.position.set(width / 2, height / 2 + offsetY);
    content.scale.set(scale, scale);
    if (skin) {
      drawSkinOverlay();
    } else {
      const nextBackground = hovered ? style.hoverBackground || style.background : style.background;
      if (nextBackground !== currentBackground) {
        currentBackground = nextBackground;
        drawBackground();
      }
    }
    // 悬停与按压会改变内容偏移、缩放或底色，渲染循环可能已静止，需主动请求重绘
    ctx.requestRender();
  };

  if (!ctx.editorMode) {
    view.root.eventMode = 'static';
    view.root.cursor = 'pointer';
    view.root.hitArea = hitAreaFor(node);
    view.root.on('pointerover', () => {
      hovered = true;
      refreshVisual();
    });
    view.root.on('pointerout', () => {
      hovered = false;
      pressed = false;
      refreshVisual();
    });
    view.root.on('pointerdown', () => {
      pressed = true;
      refreshVisual();
    });
    view.root.on('pointerup', () => {
      pressed = false;
      refreshVisual();
    });
    // 按钮按下派发 buttonPress 游戏事件，由反馈层播放轻量点击音效与弹性反馈
    view.root.on('pointertap', () => {
      ctx.hooks?.dispatchEvent?.({ type: 'buttonPress', nodeId: node.id, pageId: ctx.page.id });
    });
  }

  return view;
}

// ---------------- 进度条 ----------------

export function createProgressView(node: ProgressNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width, height, orientation, radius: rawRadius, fontSize } = node;

  const shadow = createBlockShadow(node, { radius: Math.min(rawRadius, Math.min(width, height) / 2) });
  if (shadow) content.addChild(shadow);

  const graphics = new Graphics();
  content.addChild(graphics);

  const label = createText('0%', {
    color: node.labelColor,
    fontSize,
    fontWeight: 700,
    align: 'left',
    resolution: 2,
  });
  label.visible = node.showLabel;
  content.addChild(label);

  interface Layout {
    barX: number;
    barY: number;
    barW: number;
    barH: number;
  }

  const computeLayout = (): Layout => {
    if (orientation === 'vertical') {
      const barW = Math.min(width, 64);
      if (node.showLabel) {
        label.anchor.set(0, 0.5);
        label.position.set(barW + 16, height / 2);
      }
      return { barX: 0, barY: 0, barW, barH: height };
    }
    if (!node.showLabel || node.labelPosition === 'inside') {
      label.anchor.set(1, 0.5);
      label.position.set(width - 14, height / 2);
      return { barX: 0, barY: 0, barW: width, barH: height };
    }
    if (node.labelPosition === 'top') {
      const reserve = Math.ceil(fontSize * 1.55);
      label.anchor.set(1, 0);
      label.position.set(width, 0);
      return { barX: 0, barY: reserve, barW: width, barH: Math.max(8, height - reserve) };
    }
    const reserve = Math.ceil(fontSize * 3.4) + 12;
    const barW = Math.max(12, width - reserve);
    label.anchor.set(1, 0.5);
    label.position.set(width, height / 2);
    return { barX: 0, barY: 0, barW, barH: height };
  };
  const layout = computeLayout();

  // 渐变纹理在进度动画中复用，避免每帧创建新的渐变资源
  const fillGradient = new FillGradient({
    type: 'linear',
    start: orientation === 'vertical' ? { x: 0.5, y: 1 } : { x: 0, y: 0.5 },
    end: orientation === 'vertical' ? { x: 0.5, y: 0 } : { x: 1, y: 0.5 },
    colorStops: [
      { offset: 0, color: node.fillColor },
      { offset: 1, color: node.fillColor2 || node.fillColor },
    ],
    textureSpace: 'local',
  });

  // 运行时读取变量绑定：valueExpr 表达式优先，编辑器模式下沿用静态 value
  const readProgressVars = (): Record<string, string> | null => {
    if (ctx.editorMode || typeof ctx.hooks?.getVariables !== 'function') return null;
    try {
      return ctx.hooks.getVariables() ?? null;
    } catch {
      return null;
    }
  };
  const initialVars = readProgressVars();
  let currentValue = initialVars ? resolveProgressValue(node, initialVars) : node.value;

  let lastFraction = 1;
  let lastLabel = '';
  const render = (progress: number): void => {
    const fraction = Math.max(0, Math.min(1, (currentValue / 100) * progress));
    graphics.clear();
    const barRadius = Math.min(rawRadius, layout.barW / 2, layout.barH / 2);
    roundRectPath(graphics, layout.barX, layout.barY, layout.barW, layout.barH, barRadius);
    graphics.fill({ color: node.trackColor });

    if (fraction > 0.0005) {
      if (orientation === 'vertical') {
        const fillH = Math.max(0.5, layout.barH * fraction);
        roundRectPath(graphics, layout.barX, layout.barY + layout.barH - fillH, layout.barW, fillH, Math.min(barRadius, fillH / 2));
      } else {
        const fillW = Math.max(0.5, layout.barW * fraction);
        roundRectPath(graphics, layout.barX, layout.barY, fillW, layout.barH, Math.min(barRadius, fillW / 2));
      }
      graphics.fill(fillGradient);
    }

    if (node.showLabel) {
      const text = `${Math.round(currentValue * progress)}%`;
      if (text !== lastLabel) {
        lastLabel = text;
        label.text = text;
      }
    }
  };

  render(1);
  lastFraction = 1;
  view.update = (state: ComposedNodeState) => {
    if (Math.abs(state.progress - lastFraction) > 0.0005) {
      lastFraction = state.progress;
      render(state.progress);
    }
  };
  // 变量变化后按 valueExpr 重新求值并重绘当前进度
  view.refresh = () => {
    const vars = readProgressVars();
    if (!vars) return;
    const next = resolveProgressValue(node, vars);
    if (next === currentValue) return;
    currentValue = next;
    lastFraction = 1;
    render(1);
  };
  return view;
}

// ---------------- 热点 ----------------

/** 找一找模式找到目标的成功色（与全站正确反馈色一致） */
const FIND_SUCCESS_COLOR = '#1F9D6B';

export function createHotspotView(node: HotspotNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const width = node.width;
  const height = node.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const dotRadius = Math.min(width, height) * 0.21;

  const rings = new Graphics();
  content.addChild(rings);

  const dot = new Graphics();
  dot.circle(centerX, centerY, dotRadius + 3);
  dot.fill({ color: '#FFFFFF' });
  dot.circle(centerX, centerY, dotRadius);
  dot.fill({ color: node.color });
  dot.circle(centerX, centerY, dotRadius * 0.34);
  dot.fill({ color: '#FFFFFF' });
  content.addChild(dot);

  // 变量绑定：热点标签与提示支持 {{ }} 插值，点击时按当前变量解析提示文案
  const readHotspotVars = (): Record<string, string> | null => {
    if (ctx.editorMode || typeof ctx.hooks?.getVariables !== 'function') return null;
    try {
      return ctx.hooks.getVariables() ?? null;
    } catch {
      return null;
    }
  };
  const initialHotspotVars = readHotspotVars();
  const boundHotspot = initialHotspotVars ? resolveHotspotNode(node, initialHotspotVars) : node;
  let labelLayer: Container | null = null;
  let labelText: Text | null = null;
  if (node.label) {
    labelLayer = new Container();
    const text = createText(boundHotspot.label, {
      color: node.labelColor,
      fontSize: 20,
      fontWeight: 600,
      resolution: 2,
    });
    const padX = 12;
    const padY = 7;
    const pillW = text.width + padX * 2;
    const pillH = text.height + padY * 2;
    const pill = new Graphics();
    roundRectPath(pill, 0, 0, pillW, pillH, 9);
    pill.fill({ color: '#FFFFFF', alpha: 0.95 });
    pill.stroke({ color: isDarkColor('#FFFFFF') ? '#E2E8F0' : '#D8E3E0', width: 1.2, alignment: 0.5 });
    text.position.set(padX, padY - 1);
    labelText = text;
    labelLayer.addChild(pill, text);

    const gap = dotRadius + 12;
    if (node.labelPosition === 'left') {
      labelLayer.position.set(centerX - gap - pillW, centerY - pillH / 2);
    } else if (node.labelPosition === 'top') {
      labelLayer.position.set(centerX - pillW / 2, centerY - gap - pillH);
    } else if (node.labelPosition === 'bottom') {
      labelLayer.position.set(centerX - pillW / 2, centerY + gap);
    } else {
      labelLayer.position.set(centerX + gap, centerY - pillH / 2);
    }
    content.addChild(labelLayer);
  }

  const drawStaticRings = (): void => {
    rings.clear();
    rings.circle(centerX, centerY, dotRadius * 1.9);
    rings.stroke({ color: node.color, alpha: 0.22, width: 2.5 });
    rings.circle(centerX, centerY, dotRadius * 1.35);
    rings.stroke({ color: node.color, alpha: 0.38, width: 2.5 });
  };
  drawStaticRings();

  // 「找一找」模式状态：找到的目标点切换为打勾徽章并停止扩散脉冲，干扰项点错时局部抖动
  const findMode = node.mode === 'find';
  const isFindTarget = node.isTarget !== false;
  let found = false;
  const foundBadge = new Graphics();
  foundBadge.visible = false;
  content.addChild(foundBadge);
  const SHAKE_MS = 220;
  let shakeElapsed = 0;

  /** 绘制已找到目标的打勾徽章与静态绿色光圈 */
  const drawFoundState = (): void => {
    rings.clear();
    rings.circle(centerX, centerY, dotRadius * 1.5);
    rings.stroke({ color: FIND_SUCCESS_COLOR, alpha: 0.9, width: 3 });
    const badgeR = Math.max(9, dotRadius * 0.62);
    const bx = centerX + dotRadius * 0.95;
    const by = centerY - dotRadius * 0.95;
    foundBadge.clear();
    foundBadge.circle(bx, by, badgeR + 2);
    foundBadge.fill({ color: '#FFFFFF' });
    foundBadge.circle(bx, by, badgeR);
    foundBadge.fill({ color: FIND_SUCCESS_COLOR });
    foundBadge.moveTo(bx - badgeR * 0.42, by);
    foundBadge.lineTo(bx - badgeR * 0.1, by + badgeR * 0.32);
    foundBadge.lineTo(bx + badgeR * 0.46, by - badgeR * 0.34);
    foundBadge.stroke({ color: '#FFFFFF', width: Math.max(2, badgeR * 0.24), cap: 'round', join: 'round' });
    foundBadge.visible = true;
    dot.alpha = 0.9;
  };

  let elapsed = 0;
  const drawPulse = (): void => {
    rings.clear();
    const period = 1900;
    for (let index = 0; index < 2; index += 1) {
      const phase = ((elapsed / period) + index * 0.5) % 1;
      const radius = dotRadius + phase * dotRadius * 2.6;
      const alpha = Math.max(0, (1 - phase) * 0.5);
      rings.circle(centerX, centerY, radius);
      rings.stroke({ color: node.color, alpha, width: 2.5 });
    }
  };

  if (!ctx.editorMode) {
    view.root.eventMode = 'static';
    view.root.cursor = 'pointer';
    view.root.hitArea = hitAreaFor(node);
    view.root.on('pointertap', () => {
      const currentVars = readHotspotVars();
      const current = currentVars ? resolveHotspotNode(node, currentVars) : node;
      if (findMode) {
        // 干扰项：弹出错误提示并局部抖动，不计入发现进度也不播放找到反馈音
        if (!isFindTarget) {
          ctx.hooks?.showHotspotTip(node, view, (current.wrongTip ?? '').trim() || current.tip);
          shakeElapsed = SHAKE_MS;
          ctx.requestRender();
          return;
        }
        // 已找到过的目标：仅再次展示说明，不重复计数
        if (found) {
          ctx.hooks?.showHotspotTip(node, view, (current.foundTip ?? '').trim() || current.tip);
          return;
        }
        found = true;
        drawFoundState();
        ctx.hooks?.hotspotFound?.(node);
        ctx.hooks?.showHotspotTip(node, view, (current.foundTip ?? '').trim() || current.tip);
        // 找到目标属于揭晓类动作，派发 reveal 事件触发粒子与音效反馈
        ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
        ctx.requestRender();
        return;
      }
      ctx.hooks?.showHotspotTip(node, view, current.tip);
      // 热点点击属于揭晓类动作，派发 reveal 事件触发粒子与音效反馈
      ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
    });
    if (node.pulse || findMode) {
      /** 脉冲运行条件：开启脉冲且未处于减少动效；找一找模式下已找到的目标停止脉冲 */
      const pulseActive = (): boolean => !!node.pulse && !ctx.reducedMotion?.() && !(findMode && isFindTarget && found);
      view.tick = (dtMs: number) => {
        // 干扰项抖动：对本地内容容器做衰减正弦位移（不影响节点自身坐标与动画）
        if (shakeElapsed > 0) {
          shakeElapsed = Math.max(0, shakeElapsed - dtMs);
          const t = 1 - shakeElapsed / SHAKE_MS;
          content.x = Math.sin(t * Math.PI * 6) * 5 * (1 - t);
          if (shakeElapsed <= 0) content.x = 0;
        }
        // 减少动效偏好或已找到目标：保持静态光圈，不运行扩散脉冲
        if (pulseActive()) {
          elapsed += dtMs;
          drawPulse();
        } else if (elapsed > 0) {
          elapsed = 0;
          if (!found) drawStaticRings();
        }
      };
      /** 抖动或脉冲进行中时播放器保持逐帧渲染 */
      view.isBusy = () => shakeElapsed > 0 || pulseActive();
    }
  }

  // 变量刷新：标签文本随变量插值更新
  view.refresh = () => {
    if (!labelText) return;
    const vars = readHotspotVars();
    if (!vars) return;
    const next = resolveHotspotNode(node, vars);
    if (next.label !== labelText.text) labelText.text = next.label;
  };
  return view;
}

// ---------------- 翻转卡片 ----------------

/** 对皮肤底图做轻量哈希，作为纹理缓存键的一部分（尺寸、配色与标签宽度不同则各自缓存） */
function hashSkinSvg(svg: string): string {
  let hash = 2166136261;
  for (let index = 0; index < svg.length; index += 1) {
    hash ^= svg.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function buildFlipFace(
  face: FlipFace,
  node: FlipCardNode,
  hintText: string,
  ctx: SceneBuildContext,
  side: 'front' | 'back',
  view: NodeView,
): Container {
  const container = new Container();
  const width = node.width;
  const height = node.height;
  // 浅色页面统一用羊皮纸、深色页面统一用皮革材质；同一页正反面保持同一材质语言
  const kind = resolveFlipSkinKind(ctx.page, face);
  const layout = buildFlipSkinLayout({
    node,
    face,
    side,
    hintText,
    kind,
    measure: (spec) => {
      const probe = createText(spec.text || ' ', {
        color: '#000000',
        fontSize: spec.fontSize,
        fontFamily: spec.fontFamily,
        fontWeight: spec.fontWeight,
        wrap: spec.wrap,
        wrapWidth: spec.wrapWidth,
        lineHeight: spec.lineHeight,
        resolution: 2,
      });
      const size = { width: probe.width, height: probe.height };
      probe.destroy();
      return size;
    },
  });

  // 兜底底板：与皮肤主色一致的圆角矩形，纹理就绪后由 SVG 装饰底图覆盖
  const fallback = new Graphics();
  roundRectPath(fallback, 3, 2, Math.max(1, width - 6), Math.max(1, height - 10), layout.fallbackRadius);
  fallback.fill({ color: layout.fallbackColor });
  fallback.stroke({ color: layout.fallbackBorder, width: 1.2, alpha: 0.7, alignment: 0.5 });
  container.addChild(fallback);

  const skin = new Sprite();
  skin.visible = false;
  container.addChild(skin);
  const cacheKey = `flip:${kind}:${side}:${Math.round(width)}x${Math.round(height)}:${hashSkinSvg(layout.svg)}`;
  watchTexture(
    ctx,
    view,
    () => ctx.textures.getSvgTexture(cacheKey, layout.svg, width, height),
    (texture) => {
      skin.texture = texture;
      skin.width = width;
      skin.height = height;
      skin.visible = true;
    },
  );

  // 装饰细线：羊皮纸 / 皮革背面的通栏金线，或正面的强调色短烫金线
  const rule = layout.rule;
  const lineWidth = Math.max(0.5, rule.x2 - rule.x1);
  const ruleStops = rule.mode === 'accent'
    ? [
        { offset: 0, color: hexToRgba(rule.color, 0.95) },
        { offset: 0.65, color: hexToRgba(rule.color, 0.55) },
        { offset: 1, color: hexToRgba(rule.color, 0) },
      ]
    : side === 'front'
      ? [
          { offset: 0, color: hexToRgba(rule.color, 0.8) },
          { offset: 0.7, color: hexToRgba(rule.color, 0.25) },
          { offset: 1, color: hexToRgba(rule.color, 0) },
        ]
      : [
          { offset: 0, color: hexToRgba(rule.color, 0) },
          { offset: 0.1, color: hexToRgba(rule.color, 0.72) },
          { offset: 0.9, color: hexToRgba(rule.color, 0.72) },
          { offset: 1, color: hexToRgba(rule.color, 0) },
        ];
  const ruleGfx = new Graphics();
  roundRectPath(ruleGfx, rule.x1, rule.y - rule.width / 2, lineWidth, rule.width, rule.width / 2);
  ruleGfx.fill(
    new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0.5 },
      end: { x: 1, y: 0.5 },
      colorStops: ruleStops,
      textureSpace: 'local',
    }),
  );
  container.addChild(ruleGfx);

  const title = createText(layout.title.text, {
    color: layout.title.color,
    fontSize: layout.title.fontSize,
    fontFamily: layout.title.fontFamily,
    fontWeight: layout.title.fontWeight,
    wrap: true,
    wrapWidth: layout.title.wrapWidth,
    lineHeight: layout.title.lineHeight,
    resolution: 2,
  });
  title.position.set(layout.title.x, layout.title.y);
  container.addChild(title);

  const body = createText(layout.body.text, {
    color: layout.body.color,
    fontSize: layout.body.fontSize,
    fontFamily: layout.body.fontFamily,
    fontWeight: layout.body.fontWeight,
    wrap: true,
    wrapWidth: layout.body.wrapWidth,
    lineHeight: layout.body.lineHeight,
    resolution: 2,
  });
  body.position.set(layout.body.x, layout.body.y);
  container.addChild(body);

  if (layout.hint) {
    const hint = createText(layout.hint.text, {
      color: layout.hint.color,
      fontSize: layout.hint.fontSize,
      fontWeight: 600,
      align: 'left',
      resolution: 2,
    });
    hint.position.set(layout.hint.x, layout.hint.y);
    container.addChild(hint);
  }
  return container;
}

export function createFlipCardView(node: FlipCardNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const width = node.width;
  const height = node.height;

  const shadow = createBlockShadow(node, { radius: node.radius });
  if (shadow) content.addChild(shadow);

  // 使用中心轴容器做水平翻转，避免影响节点根的动画缩放
  const flipper = new Container();
  flipper.pivot.set(width / 2, height / 2);
  flipper.position.set(width / 2, height / 2);
  content.addChild(flipper);

  const front = buildFlipFace(node.front, node, node.hint, ctx, 'front', view);
  const back = buildFlipFace(node.back, node, node.hint ? '点击翻回' : '', ctx, 'back', view);
  back.visible = false;
  flipper.addChild(front, back);

  let flipped = false;
  let flipping = false;
  let flipTime = 0;
  let targetFlipped = false;
  let swapped = false;
  const halfDuration = 220;

  const syncFaces = (): void => {
    front.visible = !flipped;
    back.visible = flipped;
  };
  syncFaces();

  if (!ctx.editorMode) {
    view.root.eventMode = 'static';
    view.root.cursor = 'pointer';
    view.root.hitArea = hitAreaFor(node);
    view.root.on('pointertap', () => {
      if (flipping) return;
      // 减少动效偏好下直接切换正反面，不播放 3D 翻转过程
      if (ctx.reducedMotion?.()) {
        flipped = !flipped;
        targetFlipped = flipped;
        flipping = false;
        flipper.scale.x = 1;
        syncFaces();
        // 翻开到背面视为揭晓，派发 reveal 事件触发反馈
        if (flipped) {
          ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
          // 翻到背面即视为翻牌互动完成（探索完成度 / 门禁统计）
          ctx.hooks?.markActivityDone?.(node.id);
        }
        // 页面静止时渲染循环已暂停，主动请求重绘让正反面切换立即呈现
        ctx.requestRender();
        return;
      }
      flipping = true;
      swapped = false;
      flipTime = 0;
      targetFlipped = !flipped;
      // 翻开到背面视为揭晓，派发 reveal 事件触发粒子与音效反馈
      if (targetFlipped) {
        ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
        // 翻到背面即视为翻牌互动完成（探索完成度 / 门禁统计）
        ctx.hooks?.markActivityDone?.(node.id);
      }
      // 唤醒渲染循环并立即重绘首帧，避免闲置后首次点击无响应
      ctx.requestRender();
    });
    view.tick = (dtMs: number) => {
      if (!flipping) return;
      if (ctx.reducedMotion?.()) {
        // 偏好在中途开启时直接完成翻转，避免停在半翻状态
        flipping = false;
        swapped = true;
        flipped = targetFlipped;
        flipTime = halfDuration * 2;
        flipper.scale.x = 1;
        syncFaces();
        return;
      }
      flipTime += dtMs;
      const half = halfDuration;
      if (flipTime < half) {
        const t = flipTime / half;
        flipper.scale.x = Math.max(0.02, 1 - t);
      } else if (flipTime < half * 2) {
        if (!swapped) {
          swapped = true;
          flipped = targetFlipped;
          syncFaces();
        }
        const t = (flipTime - half) / half;
        flipper.scale.x = Math.max(0.02, t);
      } else {
        flipping = false;
        flipper.scale.x = 1;
        flipped = targetFlipped;
        syncFaces();
      }
    };
    /** 仅在翻牌过程中需要逐帧推进 */
    view.isBusy = () => flipping;
    view.onEnter = () => {
      flipping = false;
      flipped = false;
      targetFlipped = false;
      flipTime = 0;
      flipper.scale.x = 1;
      syncFaces();
    };
    view.restart = () => {
      flipping = false;
      flipped = false;
      targetFlipped = false;
      flipTime = 0;
      flipper.scale.x = 1;
      syncFaces();
    };
  }

  return view;
}

/** 通用空命中区域（供场景装配交互使用） */
export function defaultHitArea(node: { width: number; height: number }): Rectangle {
  return new Rectangle(0, 0, Math.max(1, node.width), Math.max(1, node.height));
}
