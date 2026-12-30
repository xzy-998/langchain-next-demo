/**
 * 滑块节点视图：静态绘制标签、滑轨、填充进度、滑块圆点与当前值。
 * 运行时支持点击/拖动滑轨或滑块调整取值，并可将数值同步到项目变量。
 * 配置目标区间（targetMin / targetMax）时在滑轨上标出目标带并实时显示是否命中。
 */

import { Container, Graphics, Rectangle } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import type { SliderNode } from '@/shared/types';
import { createText, roundRectPath } from './draw';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

/** 兼容宿主后续可能扩展的变量读取钩子，缺失时自动降级为节点初始值 */
interface VariableHooks {
  getVariables?: () => Record<string, string> | Map<string, string> | null | undefined;
  getVariable?: (name: string) => string | null | undefined;
  variables?: Map<string, string> | Record<string, string>;
}

function readVariable(hooks: SceneBuildContext['hooks'], name: string): string | undefined {
  if (!hooks || !name) return undefined;
  const extended = hooks as unknown as VariableHooks;
  if (typeof extended.getVariable === 'function') {
    const single = extended.getVariable(name);
    if (typeof single === 'string') return single;
  }
  let source: Record<string, string> | Map<string, string> | null | undefined;
  if (typeof extended.getVariables === 'function') {
    source = extended.getVariables();
  } else {
    source = extended.variables;
  }
  if (!source) return undefined;
  if (source instanceof Map) {
    const value = source.get(name);
    return typeof value === 'string' ? value : undefined;
  }
  const value = (source as Record<string, string>)[name];
  return typeof value === 'string' ? value : undefined;
}

export function createSliderView(node: SliderNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H } = node;

  const min = Math.min(node.min, node.max);
  let max = Math.max(node.min, node.max);
  if (max === min) max = min + 1;
  const step = Number.isFinite(node.step) && node.step > 0 ? node.step : 1;
  const decimals = Math.max(0, Math.min(10, Math.round(Number.isFinite(node.decimals) ? node.decimals : 0)));

  const formatNumber = (value: number): string => {
    const fixed = value.toFixed(decimals);
    return Number(fixed).toString();
  };

  const clampValue = (raw: number): number => {
    const safe = Number.isFinite(raw) ? raw : min;
    const clamped = Math.max(min, Math.min(max, safe));
    return Number(clamped.toFixed(decimals));
  };

  const snapValue = (raw: number): number => {
    const clamped = clampValue(raw);
    const snapped = min + Math.round((clamped - min) / step) * step;
    return clampValue(snapped);
  };

  // 目标区间：两项都在滑块范围内且上限大于下限时启用
  const rawTargetMin = typeof node.targetMin === 'number' && Number.isFinite(node.targetMin) ? node.targetMin : NaN;
  const rawTargetMax = typeof node.targetMax === 'number' && Number.isFinite(node.targetMax) ? node.targetMax : NaN;
  const hasTarget = Number.isFinite(rawTargetMin) && Number.isFinite(rawTargetMax);
  const targetLow = hasTarget ? clampValue(Math.min(rawTargetMin, rawTargetMax)) : min;
  const targetHigh = hasTarget ? clampValue(Math.max(rawTargetMin, rawTargetMax)) : max;
  const targetEnabled = hasTarget && targetHigh > targetLow;
  const targetLabel = (node.targetLabel || '目标区间').trim() || '目标区间';
  const TARGET_COLOR = '#1F9D6B';

  const initialValue = (): number => {
    if (!ctx.editorMode && node.syncFromVariable && node.variableName) {
      const raw = readVariable(ctx.hooks, node.variableName);
      if (raw !== undefined) {
        const trimmed = raw.trim();
        if (trimmed !== '') {
          const parsed = Number(trimmed);
          if (Number.isFinite(parsed)) return clampValue(parsed);
        }
      }
    }
    return clampValue(node.value);
  };

  let currentValue = initialValue();

  const formatDisplay = (value: number): string => {
    const unit = node.unit ? ` ${node.unit}` : '';
    return `${formatNumber(value)}${unit}`;
  };

  // 裁切层保证超长标签或数值不会溢出节点边界
  const clipLayer = new Container();
  content.addChild(clipLayer);
  const clipMask = new Graphics();
  clipMask.rect(0, 0, W, H);
  clipMask.fill({ color: '#ffffff' });
  clipLayer.addChild(clipMask);
  clipLayer.mask = clipMask;

  const fontFamily = '"Microsoft YaHei", "PingFang SC", sans-serif';
  const fontSize = node.fontSize;
  const padX = Math.max(10, Math.min(24, W * 0.04));
  const padY = Math.max(8, Math.min(16, H * 0.12));

  const valueReserve = node.showValue ? fontSize * 6 : 0;
  const labelWrapWidth = Math.max(40, W - padX * 2 - valueReserve);
  const labelText = node.label
    ? createText(node.label, {
        color: node.textColor,
        fontSize,
        fontWeight: 600,
        fontFamily,
        align: 'left',
        wrap: true,
        wrapWidth: labelWrapWidth,
        lineHeight: Math.round(fontSize * 1.35),
        resolution: 2,
      })
    : null;
  if (labelText) {
    labelText.position.set(padX, padY);
    clipLayer.addChild(labelText);
  }

  const valueText = node.showValue
    ? createText(formatDisplay(currentValue), {
        color: node.textColor,
        fontSize,
        fontWeight: 700,
        fontFamily,
        align: 'right',
        resolution: 2,
      })
    : null;
  if (valueText) {
    valueText.anchor.set(1, 0);
    valueText.position.set(W - padX, padY);
    clipLayer.addChild(valueText);
  }

  // 目标区间提示行：显示目标范围或命中状态
  const targetText = targetEnabled
    ? createText(formatDisplay(targetLow) + ' – ' + formatDisplay(targetHigh), {
        color: node.textColor,
        fontSize: Math.max(11, Math.round(fontSize * 0.64)),
        fontWeight: 600,
        fontFamily,
        resolution: 2,
      })
    : null;
  if (targetText) {
    targetText.alpha = 0.72;
    targetText.position.set(padX, padY + Math.max(labelText ? labelText.height : 0, 0) + 2);
    clipLayer.addChild(targetText);
  }

  // 顶部文字（含目标提示行）占用的高度决定滑轨区域的起点
  const topRowH = Math.max(labelText ? labelText.height : 0, valueText ? valueText.height : 0);
  const hasTopRow = topRowH > 0;
  const targetRowH = targetText ? targetText.height + 2 : 0;
  const trackZoneTop = (hasTopRow ? padY + topRowH + 2 : padY) + targetRowH + (targetText ? 4 : 8);
  const trackZoneBottom = H - padY;
  const trackZoneH = Math.max(16, trackZoneBottom - trackZoneTop);

  let thumbR = Math.min(
    20,
    Math.max(8, H * 0.18),
    Math.max(6, trackZoneH / 2 - 2),
    Math.max(6, (W - padX * 2) / 4),
  );
  thumbR = Math.max(6, thumbR);
  const trackH = Math.max(8, Math.min(12, H * 0.1));
  const trackX = padX + thumbR;
  const trackW = Math.max(1, W - padX * 2 - thumbR * 2);
  const trackCenterY = trackZoneTop + trackZoneH / 2;

  const drawLayer = new Container();
  clipLayer.addChild(drawLayer);
  const graphics = new Graphics();
  drawLayer.addChild(graphics);

  /** 当前取值是否落在目标区间内（未启用目标区间时始终为 false） */
  const inTarget = (): boolean => targetEnabled && currentValue >= targetLow - 1e-9 && currentValue <= targetHigh + 1e-9;

  const updateValueText = (): void => {
    if (!valueText) return;
    const next = formatDisplay(currentValue);
    if (valueText.text !== next) valueText.text = next;
    if (targetText) {
      const hit = inTarget();
      const nextTarget = hit ? `✓ 已命中${targetLabel}` : `${targetLabel} ${formatDisplay(targetLow)} – ${formatDisplay(targetHigh)}`;
      if (targetText.text !== nextTarget) targetText.text = nextTarget;
      targetText.style.fill = hit ? TARGET_COLOR : node.textColor;
      targetText.alpha = hit ? 1 : 0.72;
    }
  };

  const drawSlider = (): void => {
    graphics.clear();
    const ratio = (currentValue - min) / (max - min);
    const progress = Math.max(0, Math.min(1, ratio));
    const trackTop = trackCenterY - trackH / 2;

    // 底层滑轨
    roundRectPath(graphics, trackX, trackTop, trackW, trackH, trackH / 2);
    graphics.fill({ color: node.trackColor });

    // 按当前值比例填充的进度条
    const fillW = trackW * progress;
    if (fillW > 0.5) {
      roundRectPath(graphics, trackX, trackTop, fillW, trackH, Math.min(trackH / 2, fillW / 2));
      graphics.fill({ color: node.fillColor });
    }

    // 目标区间色带：覆盖在滑轨上并略微加高，左右端带刻度帽；命中时加粗描边
    if (targetEnabled) {
      const bandX1 = trackX + trackW * ((targetLow - min) / (max - min));
      const bandX2 = trackX + trackW * ((targetHigh - min) / (max - min));
      const bandW = Math.max(trackH, bandX2 - bandX1);
      const hit = inTarget();
      roundRectPath(graphics, bandX1, trackTop - 3, bandW, trackH + 6, (trackH + 6) / 2);
      graphics.fill({ color: TARGET_COLOR, alpha: hit ? 0.34 : 0.2 });
      graphics.stroke({ color: TARGET_COLOR, width: hit ? 2.2 : 1.5, alpha: hit ? 0.95 : 0.62, alignment: 0.5 });
      graphics.moveTo(bandX1, trackTop - 6);
      graphics.lineTo(bandX1, trackTop + trackH + 6);
      graphics.moveTo(bandX2, trackTop - 6);
      graphics.lineTo(bandX2, trackTop + trackH + 6);
      graphics.stroke({ color: TARGET_COLOR, width: 2, alpha: 0.8, cap: 'round' });
    }

    const thumbX = trackX + trackW * progress;
    // 滑块阴影与白色外圈，保证在深色/浅色背景上都清晰；命中目标区间时外加成功色光环
    graphics.circle(thumbX, trackCenterY + 2, thumbR);
    graphics.fill({ color: '#000000', alpha: 0.18 });
    if (inTarget()) {
      graphics.circle(thumbX, trackCenterY, thumbR + 5);
      graphics.fill({ color: TARGET_COLOR, alpha: 0.16 });
      graphics.circle(thumbX, trackCenterY, thumbR + 5);
      graphics.stroke({ color: TARGET_COLOR, width: 2, alpha: 0.85, alignment: 0.5 });
    }
    graphics.circle(thumbX, trackCenterY, thumbR + 2);
    graphics.fill({ color: '#FFFFFF' });
    graphics.circle(thumbX, trackCenterY, thumbR);
    graphics.fill({ color: node.thumbColor });
    graphics.circle(thumbX, trackCenterY, thumbR);
    graphics.stroke({ color: '#000000', alpha: 0.08, width: 1, alignment: 0.5 });

    updateValueText();
  };

  drawSlider();

  const writeVariable = (): void => {
    if (!node.variableName) return;
    ctx.hooks?.setVariable(node.variableName, formatNumber(currentValue));
  };

  if (!ctx.editorMode) {
    const hitLayer = new Container();
    hitLayer.eventMode = 'static';
    hitLayer.cursor = 'pointer';
    hitLayer.hitArea = new Rectangle(0, 0, W, H);
    content.addChild(hitLayer);

    let dragging = false;
    let listenersAttached = false;

    const applyPointer = (event: FederatedPointerEvent): void => {
      const local = event.getLocalPosition(content);
      const fraction = trackW > 0 ? (local.x - trackX) / trackW : 0;
      const clampedFraction = Math.max(0, Math.min(1, fraction));
      const raw = min + clampedFraction * (max - min);
      const next = snapValue(raw);
      if (next !== currentValue) {
        currentValue = next;
        drawSlider();
      } else {
        updateValueText();
      }
      writeVariable();
      // 滑块落入目标区间即视为本节点互动完成（探索完成度 / 门禁统计）
      if (targetEnabled && inTarget()) ctx.hooks?.markActivityDone?.(node.id);
      ctx.requestRender();
    };

    const onDragMove = (event: FederatedPointerEvent): void => {
      if (!dragging) return;
      applyPointer(event);
    };

    const onDragEnd = (event: FederatedPointerEvent): void => {
      if (!dragging) return;
      dragging = false;
      event.stopPropagation();
      detachDragListeners();
    };

    const attachDragListeners = (): void => {
      if (listenersAttached) return;
      listenersAttached = true;
      hitLayer.on('globalpointermove', onDragMove);
      hitLayer.on('pointerup', onDragEnd);
      hitLayer.on('pointerupoutside', onDragEnd);
      hitLayer.on('pointercancel', onDragEnd);
    };

    const detachDragListeners = (): void => {
      if (!listenersAttached) return;
      listenersAttached = false;
      hitLayer.off('globalpointermove', onDragMove);
      hitLayer.off('pointerup', onDragEnd);
      hitLayer.off('pointerupoutside', onDragEnd);
      hitLayer.off('pointercancel', onDragEnd);
    };

    hitLayer.on('pointerdown', (event) => {
      event.stopPropagation();
      dragging = true;
      attachDragListeners();
      applyPointer(event);
    });
    // 吞掉点击事件，避免触发节点级点击/滑动等交互
    hitLayer.on('pointertap', (event) => {
      event.stopPropagation();
    });

    const resetValue = (): void => {
      dragging = false;
      detachDragListeners();
      currentValue = initialValue();
      drawSlider();
      ctx.requestRender();
    };
    if (targetEnabled) {
      /** 读屏摘要：播报当前值与目标区间是否命中 */
      view.accessibleText = () => [
        `${node.label || '滑块'}：${formatDisplay(currentValue)}`,
        inTarget() ? `已命中${targetLabel}` : `${targetLabel} ${formatDisplay(targetLow)} – ${formatDisplay(targetHigh)}`,
      ];
    }
    view.onEnter = resetValue;
    view.restart = resetValue;
    view.dispose = () => {
      dragging = false;
      detachDragListeners();
    };
  }

  return view;
}
