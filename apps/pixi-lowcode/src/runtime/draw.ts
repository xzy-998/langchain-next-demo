/**
 * Pixi Graphics 绘制辅助：统一处理纯色/线性渐变填充、描边、圆角、虚线与文本创建。
 */

import { FillGradient, Graphics, Text, TextStyle } from 'pixi.js';
import type { FillInput } from 'pixi.js';
import type { FillStyle, StrokeStyle, TextStyleProps } from '@/shared/types';
import { hexToRgba } from '@/shared/palette';

/** 根据填充配置生成 Pixi 可用的填充输入；无填充时返回 null */
export function resolveFill(fill: FillStyle): { color: string | number; alpha: number } | FillGradient | null {
  if (!fill || fill.type === 'none') return null;
  const alpha = Math.max(0, Math.min(1, fill.opacity ?? 1));
  if (alpha <= 0) return null;
  if (fill.type === 'linear') {
    const rad = ((fill.angle ?? 0) * Math.PI) / 180;
    const dx = Math.cos(rad) * 0.5;
    const dy = Math.sin(rad) * 0.5;
    return new FillGradient({
      type: 'linear',
      start: { x: 0.5 - dx, y: 0.5 - dy },
      end: { x: 0.5 + dx, y: 0.5 + dy },
      colorStops: [
        { offset: 0, color: hexToRgba(fill.color, alpha) },
        { offset: 1, color: hexToRgba(fill.color2 || fill.color, alpha) },
      ],
      textureSpace: 'local',
    });
  }
  return { color: fill.color, alpha };
}

/** 返回填充输入，便于 graphics.fill(...) 直接接收 */
export function fillInputOf(fill: FillStyle): FillInput | null {
  const resolved = resolveFill(fill);
  if (!resolved) return null;
  if (resolved instanceof FillGradient) return resolved;
  return resolved;
}

/** 对当前路径应用填充，返回是否实际执行了填充 */
export function paintFill(graphics: Graphics, fill: FillStyle): boolean {
  const input = fillInputOf(fill);
  if (!input) return false;
  graphics.fill(input);
  return true;
}

/** 对当前路径应用描边，返回是否实际执行了描边 */
export function paintStroke(graphics: Graphics, stroke: StrokeStyle, forceWidth?: number): boolean {
  const width = forceWidth ?? stroke?.width ?? 0;
  if (!stroke || width <= 0) return false;
  const alpha = Math.max(0, Math.min(1, stroke.opacity ?? 1));
  if (alpha <= 0) return false;
  graphics.stroke({ color: stroke.color, alpha, width, alignment: 0.5, join: 'round', cap: 'round' });
  return true;
}

/** 绘制圆角矩形路径（自动限制圆角半径不超过短边一半） */
export function roundRectPath(graphics: Graphics, x: number, y: number, width: number, height: number, radius: number): void {
  const safeW = Math.max(0.01, width);
  const safeH = Math.max(0.01, height);
  const r = Math.max(0, Math.min(radius || 0, safeW / 2, safeH / 2));
  if (r <= 0.01) graphics.rect(x, y, safeW, safeH);
  else graphics.roundRect(x, y, safeW, safeH, r);
}

/** 绘制虚线矩形框，用于编辑器中的占位与选中提示 */
export function drawDashedRect(
  graphics: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  options: { width?: number; dash?: number; gap?: number; alpha?: number } = {},
): void {
  const lineWidth = options.width ?? 1.5;
  const dash = options.dash ?? 10;
  const gap = options.gap ?? 7;
  const alpha = options.alpha ?? 1;
  const step = dash + gap;
  const corners = [
    { x, y, dx: 1, dy: 0, len: width },
    { x: x + width, y, dx: 0, dy: 1, len: height },
    { x: x + width, y: y + height, dx: -1, dy: 0, len: width },
    { x, y: y + height, dx: 0, dy: -1, len: height },
  ];
  for (const edge of corners) {
    for (let offset = 0; offset < edge.len; offset += step) {
      const end = Math.min(edge.len, offset + dash);
      graphics.moveTo(edge.x + edge.dx * offset, edge.y + edge.dy * offset);
      graphics.lineTo(edge.x + edge.dx * end, edge.y + edge.dy * end);
    }
  }
  graphics.stroke({ color, alpha, width: lineWidth, cap: 'round' });
}

/** 将数字字重转换为 Pixi TextStyle 要求的字符串字重 */
export function toFontWeight(weight: number): '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900' {
  const rounded = Math.round((weight || 400) / 100) * 100;
  const clamped = Math.max(100, Math.min(900, rounded));
  return String(clamped) as '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
}

export interface TextBuildOptions {
  color: string;
  fontSize: number;
  fontWeight?: number;
  fontFamily?: string;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  wrap?: boolean;
  wrapWidth?: number;
  strokeColor?: string;
  strokeWidth?: number;
  dropShadow?: { color: string; alpha: number; blur: number; distance: number; angle: number } | null;
  padding?: number;
  resolution?: number;
}

/** 构建 PixiJS 文本对象，统一处理字体、描边、阴影与换行 */
export function createText(content: string, options: TextBuildOptions): Text {
  const style: Record<string, unknown> = {
    fontFamily: options.fontFamily || '"Microsoft YaHei", "PingFang SC", sans-serif',
    fontSize: options.fontSize,
    fontWeight: toFontWeight(options.fontWeight ?? 400),
    fontStyle: options.italic ? 'italic' : 'normal',
    fill: options.color,
    align: options.align ?? 'left',
    letterSpacing: options.letterSpacing ?? 0,
    whiteSpace: 'pre-line',
    padding: options.padding ?? 2,
  };
  if (typeof options.lineHeight === 'number' && options.lineHeight > 0) {
    style.lineHeight = options.lineHeight;
  }
  if (options.wrap) {
    style.wordWrap = true;
    style.wordWrapWidth = Math.max(16, options.wrapWidth ?? 300);
    style.breakWords = true;
  }
  if (options.strokeWidth && options.strokeWidth > 0) {
    style.stroke = {
      color: options.strokeColor || '#000000',
      width: options.strokeWidth,
      join: 'round',
    };
  }
  if (options.dropShadow) {
    style.dropShadow = {
      color: options.dropShadow.color,
      alpha: options.dropShadow.alpha,
      blur: options.dropShadow.blur,
      distance: options.dropShadow.distance,
      angle: options.dropShadow.angle,
    };
  }
  return new Text({
    text: content,
    style: new TextStyle(style as ConstructorParameters<typeof TextStyle>[0]),
    resolution: options.resolution ?? 2,
  });
}

/** 从节点文本样式构建 Pixi 文本选项 */
export function textBuildOptionsFromStyle(style: TextStyleProps, options: {
  wrapWidth?: number;
  dropShadow?: TextBuildOptions['dropShadow'];
  resolution?: number;
} = {}): TextBuildOptions {
  return {
    color: style.color,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    fontFamily: style.fontFamily,
    italic: style.italic,
    align: style.align,
    lineHeight: style.fontSize * style.lineHeight,
    letterSpacing: style.letterSpacing,
    wrap: style.wrap,
    wrapWidth: options.wrapWidth,
    strokeColor: style.strokeColor,
    strokeWidth: style.strokeWidth,
    dropShadow: options.dropShadow ?? null,
    padding: 2,
    resolution: options.resolution ?? 2,
  };
}

/** 清空容器子节点并销毁其显示对象，避免内存泄漏 */
export function clearContainer(container: { removeChildren: () => unknown[]; children: unknown[] }): void {
  const children = container.removeChildren() as { destroy: (options?: unknown) => void }[];
  for (const child of children) {
    try {
      child.destroy({ children: true });
    } catch {
      // 已销毁的显示对象忽略
    }
  }
}
