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
import { isDarkColor, mixHex } from '@/shared/palette';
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

  // 内容容器围绕中心缩放与上浮，保证悬停动效不改变布局原点
  content.pivot.set(width / 2, height / 2);
  content.position.set(width / 2, height / 2);

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const bg = new Graphics();
  content.addChild(bg);

  const iconName = node.icon && ICONS[node.icon] ? node.icon : '';
  const iconSize = style.fontSize * 1.2;
  const gap = 10;
  const label = createText(node.label || ' ', {
    color: style.textColor,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    align: 'left',
    dropShadow: textShadowOf(node),
    resolution: 2,
  });
  const labelWidth = node.label ? label.width : 0;
  const iconReserve = iconName ? iconSize + (node.label ? gap : 0) : 0;
  const totalWidth = labelWidth + iconReserve;
  let startX = (width - totalWidth) / 2;
  const centerY = height / 2;
  const iconSprite = new Sprite();
  iconSprite.anchor.set(0);
  iconSprite.position.set(startX, centerY - iconSize / 2);
  iconSprite.visible = false;
  content.addChild(iconSprite);

  if (iconName) {
    const pixelSize = Math.min(256, Math.max(48, Math.ceil((iconSize * 2) / 16) * 16));
    watchTexture(
      ctx,
      view,
      () => ctx.textures.getIconTexture(iconName, style.textColor, 2.1, pixelSize),
      (texture) => {
        iconSprite.texture = texture;
        iconSprite.width = iconSize;
        iconSprite.height = iconSize;
        iconSprite.visible = true;
      },
    );
  }

  if (node.label) {
    const labelX = node.iconPosition === 'right' ? startX : startX + iconReserve;
    label.position.set(labelX, centerY - label.height / 2);
    content.addChild(label);
  }
  if (node.iconPosition === 'right' && iconName) {
    iconSprite.position.set(startX + labelWidth + gap, centerY - iconSize / 2);
  }

  let hovered = false;
  let pressed = false;
  let currentBackground = style.background;

  const drawBackground = (): void => {
    bg.clear();
    roundRectPath(bg, 0, 0, width, height, style.radius);
    bg.fill({ color: currentBackground });
    if (style.borderWidth > 0) {
      bg.stroke({ color: style.borderColor, width: style.borderWidth, alignment: 0.5, join: 'round' });
    }
  };
  drawBackground();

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
    const nextBackground = hovered ? style.hoverBackground || style.background : style.background;
    if (nextBackground !== currentBackground) {
      currentBackground = nextBackground;
      drawBackground();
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

  let lastFraction = -1;
  let lastLabel = '';
  const render = (progress: number): void => {
    const fraction = Math.max(0, Math.min(1, (node.value / 100) * progress));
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
      const text = `${Math.round(node.value * progress)}%`;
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
  return view;
}

// ---------------- 热点 ----------------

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

  let labelLayer: Container | null = null;
  if (node.label) {
    labelLayer = new Container();
    const text = createText(node.label, {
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
      ctx.hooks?.showHotspotTip(node, view);
      // 热点点击属于揭晓类动作，派发 reveal 事件触发粒子与音效反馈
      ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
    });
    if (node.pulse) {
      view.tick = (dtMs: number) => {
        // 减少动效偏好下保持静态光圈，不运行扩散脉冲
        if (ctx.reducedMotion?.()) {
          if (elapsed > 0) {
            elapsed = 0;
            drawStaticRings();
          }
          return;
        }
        elapsed += dtMs;
        drawPulse();
      };
      /** 未开启减少动效时脉冲持续运行，播放器需保持逐帧渲染 */
      view.isBusy = () => !ctx.reducedMotion?.();
    }
  }

  return view;
}

// ---------------- 翻转卡片 ----------------

function buildFlipFace(face: FlipFace, node: FlipCardNode, hintText: string): Container {
  const container = new Container();
  const width = node.width;
  const height = node.height;
  const pad = Math.max(22, Math.min(36, width * 0.085));

  const bg = new Graphics();
  roundRectPath(bg, 0, 0, width, height, node.radius);
  bg.fill({ color: face.background });
  // 内描边增强边界清晰度，深色背景上更稳定
  bg.stroke({ color: mixHex(face.background, isDarkColor(face.background) ? '#FFFFFF' : '#000000', 0.12), width: 1.5, alignment: 0.5 });
  container.addChild(bg);

  const accentBar = new Graphics();
  roundRectPath(accentBar, pad, pad, 46, 5, 2.5);
  accentBar.fill({ color: face.accent });
  container.addChild(accentBar);

  const title = createText(face.title || ' ', {
    color: face.color,
    fontSize: node.titleSize,
    fontWeight: 700,
    wrap: true,
    wrapWidth: Math.max(40, width - pad * 2),
    lineHeight: node.titleSize * 1.25,
    resolution: 2,
  });
  title.position.set(pad, pad + 24);
  container.addChild(title);

  const body = createText(face.body || ' ', {
    color: face.color,
    fontSize: node.bodySize,
    fontWeight: 400,
    wrap: true,
    wrapWidth: Math.max(40, width - pad * 2),
    lineHeight: node.bodySize * 1.55,
    resolution: 2,
  });
  body.position.set(pad, pad + 24 + title.height + 14);
  container.addChild(body);

  if (hintText) {
    const hintSize = Math.max(13, Math.round(node.bodySize * 0.72));
    const hint = createText(hintText, {
      color: face.color,
      fontSize: hintSize,
      fontWeight: 500,
      align: 'left',
      resolution: 2,
    });
    const pillPadX = 10;
    const pillPadY = 5;
    const pillW = hint.width + pillPadX * 2;
    const pillH = hint.height + pillPadY * 2;
    const pill = new Graphics();
    roundRectPath(pill, 0, 0, pillW, pillH, pillH / 2);
    pill.fill({ color: face.color, alpha: isDarkColor(face.color) ? 0.14 : 0.12 });
    const hintLayer = new Container();
    hint.position.set(pillPadX, pillPadY - 1);
    hintLayer.addChild(pill, hint);
    hintLayer.position.set(width - pad - pillW, height - pad - pillH);
    container.addChild(hintLayer);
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

  const front = buildFlipFace(node.front, node, node.hint);
  const back = buildFlipFace(node.back, node, node.hint ? '点击翻回' : '');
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
        if (flipped) ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
        // 页面静止时渲染循环已暂停，主动请求重绘让正反面切换立即呈现
        ctx.requestRender();
        return;
      }
      flipping = true;
      swapped = false;
      flipTime = 0;
      targetFlipped = !flipped;
      // 翻开到背面视为揭晓，派发 reveal 事件触发粒子与音效反馈
      if (targetFlipped) ctx.hooks?.dispatchEvent?.({ type: 'reveal', nodeId: node.id });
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
