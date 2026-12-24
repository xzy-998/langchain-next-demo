/**
 * 文本节点视图：支持字体样式、换行对齐、背景底板、数字滚动计数器与打字机逐字显现。
 */

import { Graphics } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import { formatCounterValue } from '@/shared/format';
import { interpolateText } from '@/shared/templateText';
import type { TextNode } from '@/shared/types';
import { createText, paintFill, paintStroke, roundRectPath, textBuildOptionsFromStyle } from './draw';
import { createShell, textShadowOf } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

export function createTextView(node: TextNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width, height, style, padding } = node;
  const editorMode = ctx.editorMode;
  const hooks = ctx.hooks;

  if (node.background && node.background.type !== 'none') {
    const background = new Graphics();
    roundRectPath(background, 0, 0, width, height, node.radius);
    paintFill(background, node.background);
    content.addChild(background);
  }

  const wrapWidth = Math.max(16, width - padding * 2);
  // 编辑器模式展示原始模板，运行时按当前变量插值；结果缓存到变量刷新时重建
  let cachedTemplate: string | null = null;
  const templateText = (): string => {
    if (cachedTemplate !== null) return cachedTemplate;
    const raw = node.text || '';
    cachedTemplate = editorMode || !hooks?.getVariables ? raw : interpolateText(raw, hooks.getVariables());
    return cachedTemplate;
  };
  // 计数器优先于模板插值；打字机逐字切片作用于插值后的展示文本
  const displayTextFor = (progress: number, countProgress: number): string => {
    if (node.counter) return formatCounterValue(node.counter, countProgress) || ' ';
    const raw = templateText();
    if (progress < 0.999) {
      const count = Math.round(raw.length * Math.max(0, Math.min(1, progress)));
      return raw.slice(0, count) || ' ';
    }
    return raw || ' ';
  };
  let lastProgress = 1;
  let lastCountProgress = 1;
  const fullText = displayTextFor(lastProgress, lastCountProgress);
  const text = createText(
    fullText,
    textBuildOptionsFromStyle(style, {
      wrapWidth,
      dropShadow: textShadowOf(node),
      resolution: 2,
    }),
  );

  // 文本宽度取当前排版后的实际宽度：换行文本以最长行为准，便于居中与右对齐
  const placeText = (): void => {
    const textWidth = Math.min(text.width, style.wrap ? wrapWidth : text.width);
    if (style.align === 'center') {
      text.x = Math.max(padding, (width - textWidth) / 2);
    } else if (style.align === 'right') {
      text.x = Math.max(padding, width - padding - textWidth);
    } else {
      text.x = padding;
    }
    if (style.valign === 'middle') {
      text.y = (height - text.height) / 2;
    } else if (style.valign === 'bottom') {
      text.y = height - padding - text.height;
    } else {
      text.y = padding;
    }
  };
  placeText();
  content.addChild(text);

  let lastText = fullText;
  view.update = (state: ComposedNodeState) => {
    lastProgress = state.progress;
    lastCountProgress = state.countProgress;
    const next = displayTextFor(state.progress, state.countProgress);
    if (next !== lastText) {
      lastText = next;
      text.text = next;
      placeText();
    }
  };
  // 变量变化时重建展示文本，并基于最新文本宽度重新对齐
  view.refresh = () => {
    cachedTemplate = null;
    const next = displayTextFor(lastProgress, lastCountProgress);
    lastText = next;
    text.text = next;
    placeText();
  };

  return view;
}
