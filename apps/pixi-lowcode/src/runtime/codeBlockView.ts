/**
 * 代码块节点视图：圆角面板、可选窗口标题栏、行号列、行高亮与自动换行。
 * 内容按可用高度裁切，不绑定交互，静态创建一次即可。
 */

import { Container, Graphics, Text } from 'pixi.js';
import type { CodeBlockNode } from '@/shared/types';
import { createText, roundRectPath } from './draw';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

/** 代码文本需要保留连续空格与缩进，覆盖 createText 默认的 pre-line 规则 */
function preserveWhitespace(text: Text): Text {
  text.style.whiteSpace = 'pre';
  return text;
}

/** 单行文本超出最大宽度时按字符二分截断并追加省略号 */
function fitSingleLine(text: string, maxWidth: number, make: (value: string) => Text): Text {
  const full = make(text);
  if (maxWidth <= 0 || full.width <= maxWidth) return full;
  full.destroy();
  let low = 0;
  let high = text.length;
  let best = make('…');
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = make(`${text.slice(0, mid)}…`);
    if (candidate.width <= maxWidth) {
      best.destroy();
      best = candidate;
      low = mid + 1;
    } else {
      candidate.destroy();
      high = mid - 1;
    }
  }
  return best;
}

interface LineLayout {
  lineNo: number;
  text: Text | null;
  y: number;
  height: number;
  highlighted: boolean;
}

export function createCodeBlockView(node: CodeBlockNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H, style } = node;

  const panelRadius = Math.max(0, Math.min(style.radius, W / 2, H / 2));
  const monoFamily = '"JetBrains Mono", "Cascadia Code", Consolas, "Courier New", monospace';
  const uiFamily = '"Microsoft YaHei", "PingFang SC", sans-serif';
  const fontSize = style.fontSize;
  const lineH = Math.max(1, fontSize * style.lineHeight);

  // 圆角面板背景
  const panel = new Graphics();
  roundRectPath(panel, 0, 0, W, H, panelRadius);
  panel.fill({ color: style.background });
  content.addChild(panel);

  // 标题栏：高度随字号缩放并限制在 44~52 之间
  const requestedHeaderH = Math.max(44, Math.min(52, Math.round(fontSize * 2.4)));
  const bodyTop = node.showHeader ? Math.min(requestedHeaderH, Math.max(0, H - 4)) : 0;

  if (node.showHeader && bodyTop > 0) {
    const header = new Graphics();
    const headerRadius = Math.min(panelRadius, bodyTop / 2);
    roundRectPath(header, 0, 0, W, bodyTop, headerRadius);
    header.fill({ color: style.headerBg });
    // 补齐下缘直角，避免标题栏底部出现圆角
    if (headerRadius > 0 && bodyTop > headerRadius) {
      header.rect(0, bodyTop - headerRadius, W, headerRadius);
      header.fill({ color: style.headerBg });
    }
    if (bodyTop < H) {
      header.rect(0, bodyTop - 1, W, 1);
      header.fill({ color: style.headerColor, alpha: 0.16 });
    }
    content.addChild(header);

    // 左侧红黄绿三个窗口圆点
    const dotR = Math.max(4, Math.min(6.5, bodyTop * 0.14));
    const dotY = bodyTop / 2;
    const dotSpacing = dotR * 2 + 8;
    const sidePad = Math.max(12, Math.min(22, W * 0.025));
    const dotStartX = sidePad + dotR;
    const dotColors = ['#FF5F57', '#FEBC2E', '#28C840'];
    const dots = new Graphics();
    dotColors.forEach((color, index) => {
      dots.circle(dotStartX + index * dotSpacing, dotY, dotR);
      dots.fill({ color });
    });
    content.addChild(dots);

    // 标题优先显示文件名，为空时显示语言大写
    const titleSource = node.filename.trim() || node.language.toUpperCase() || 'CODE';
    const titleX = dotStartX + dotSpacing * 2 + dotR + 14;
    const titleMaxW = W - titleX - sidePad;
    if (titleMaxW > 8) {
      const title = fitSingleLine(titleSource, titleMaxW, (value) =>
        preserveWhitespace(
          createText(value, {
            color: style.headerColor,
            fontSize: Math.max(12, Math.min(20, Math.round(fontSize * 0.85))),
            fontWeight: 600,
            fontFamily: uiFamily,
            padding: 0,
            resolution: 2,
          }),
        ),
      );
      title.anchor.set(0, 0.5);
      title.position.set(titleX, dotY);
      content.addChild(title);
    }
  }

  // 正文区域与内边距
  const bodyH = Math.max(0, H - bodyTop);
  const rawPad = Math.max(0, style.padding);
  const padX = Math.min(rawPad, Math.max(0, W * 0.18));
  const padTop = Math.min(rawPad, Math.max(0, bodyH * 0.2));
  const padBottom = padTop;
  const innerX = padX;
  const innerY = bodyTop + padTop;
  const innerW = Math.max(1, W - padX * 2);
  const innerH = Math.max(0, bodyH - padTop - padBottom);

  const lines = (node.code || '').split(/\r?\n/);
  const highlightSet = new Set<number>(node.highlightLines || []);

  // 行号列宽度按最大行号位数测量
  let gutterW = 0;
  let numberRightX = innerX;
  if (node.showLineNumbers) {
    const digitCount = Math.max(1, String(lines.length).length);
    const sample = createText('0'.repeat(digitCount), {
      color: style.lineNumberColor,
      fontSize,
      fontFamily: monoFamily,
      padding: 0,
      resolution: 2,
    });
    const numberWidth = sample.width;
    sample.destroy();
    const gutterGap = Math.max(8, Math.round(fontSize * 0.85));
    const maxGutter = innerW * 0.35;
    if (numberWidth + gutterGap > maxGutter) {
      gutterW = maxGutter;
      numberRightX = innerX + Math.max(0, gutterW - 2);
    } else {
      gutterW = numberWidth + gutterGap;
      numberRightX = innerX + numberWidth;
    }
  }
  const codeX = innerX + gutterW;
  const codeW = Math.max(1, innerW - gutterW);

  // 正文裁切层：超宽、超高内容由矩形遮罩裁剪，不产生滚动
  const bodyLayer = new Container();
  content.addChild(bodyLayer);
  const bodyMask = new Graphics();
  bodyMask.rect(innerX, innerY, Math.max(0.01, innerW), Math.max(0.01, innerH));
  bodyMask.fill({ color: '#ffffff' });
  bodyLayer.addChild(bodyMask);
  bodyLayer.mask = bodyMask;

  const layout: LineLayout[] = [];
  if (innerH > 0.5) {
    if (node.wrap) {
      // 换行模式：逐逻辑行创建自动换行文本，行号只显示在逻辑行首行
      let cursorY = innerY;
      const bottom = innerY + innerH;
      for (let i = 0; i < lines.length; i += 1) {
        if (cursorY >= bottom - 0.5 || layout.length >= 400) break;
        const rawLine = lines[i];
        const text = rawLine.length > 0
          ? preserveWhitespace(
              createText(rawLine, {
                color: style.textColor,
                fontSize,
                fontFamily: monoFamily,
                padding: 0,
                lineHeight: lineH,
                wrap: true,
                wrapWidth: codeW,
                resolution: 2,
              }),
            )
          : null;
        const height = Math.max(lineH, text ? text.height : lineH);
        layout.push({
          lineNo: i + 1,
          text,
          y: cursorY,
          height,
          highlighted: highlightSet.has(i + 1),
        });
        cursorY += height;
      }
    } else {
      // 不换行模式：超出宽度的行由遮罩裁切，超出高度的行不再绘制
      const maxRows = Math.max(1, Math.floor(innerH / lineH));
      const visibleRows = Math.min(lines.length, maxRows);
      for (let i = 0; i < visibleRows; i += 1) {
        const rawLine = lines[i];
        const text = rawLine.length > 0
          ? preserveWhitespace(
              createText(rawLine, {
                color: style.textColor,
                fontSize,
                fontFamily: monoFamily,
                padding: 0,
                lineHeight: lineH,
                resolution: 2,
              }),
            )
          : null;
        layout.push({
          lineNo: i + 1,
          text,
          y: innerY + i * lineH,
          height: lineH,
          highlighted: highlightSet.has(i + 1),
        });
      }
    }
  }

  // 先绘制整行高亮底色，再叠加行号与代码文本
  const highlightG = new Graphics();
  let hasHighlight = false;
  for (const entry of layout) {
    if (!entry.highlighted) continue;
    roundRectPath(highlightG, innerX, entry.y, innerW, entry.height, Math.min(6, entry.height / 2));
    highlightG.fill({ color: style.accent, alpha: 0.18 });
    hasHighlight = true;
  }
  if (hasHighlight) bodyLayer.addChild(highlightG);

  for (const entry of layout) {
    if (node.showLineNumbers && gutterW > 0) {
      const lineNumber = createText(String(entry.lineNo), {
        color: style.lineNumberColor,
        fontSize,
        fontFamily: monoFamily,
        padding: 0,
        lineHeight: lineH,
        resolution: 2,
      });
      lineNumber.anchor.set(1, 0);
      lineNumber.position.set(numberRightX, entry.y);
      bodyLayer.addChild(lineNumber);
    }
    if (entry.text) {
      entry.text.position.set(codeX, entry.y);
      bodyLayer.addChild(entry.text);
    }
  }

  return view;
}
