/**
 * 数据表格节点视图：表头、斑马纹行、边框分隔与圆角裁切，单元格文字过长时自动省略。
 */

import { Container, Graphics, Text } from 'pixi.js';
import type { TableNode } from '@/shared/types';
import type { ComposedNodeState } from '@/shared/animation';
import { resolveTableNode } from '@/shared/expressionBindings';
import { createText } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

function fitCellText(textObj: Text, content: string, maxWidth: number): void {
  if (maxWidth <= 8) {
    textObj.text = '';
    return;
  }
  textObj.text = content;
  if (textObj.width <= maxWidth) return;
  let low = 0;
  let high = content.length;
  let best = '…';
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = `${content.slice(0, mid)}…`;
    textObj.text = candidate;
    if (textObj.width <= maxWidth) {
      best = candidate;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  textObj.text = best;
}

export function createTableView(node: TableNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = node.width;
  const H = node.height;
  const style = node.style;

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const wrap = new Container();
  content.addChild(wrap);
  if (style.radius > 0) {
    const mask = new Graphics();
    const r = Math.min(style.radius, W / 2, H / 2);
    mask.roundRect(0, 0, W, H, r);
    mask.fill({ color: '#ffffff' });
    wrap.addChild(mask);
    wrap.mask = mask;
  }

  const graphics = new Graphics();
  wrap.addChild(graphics);

  // 运行时读取变量表并解析表格文本：首帧即按变量渲染，变量变化后 refresh 重排单元格
  const readVars = (): Record<string, string> | null => {
    if (ctx.editorMode || typeof ctx.hooks?.getVariables !== 'function') return null;
    try {
      return ctx.hooks.getVariables() ?? null;
    } catch {
      return null;
    }
  };
  const initialVars = readVars();
  const initialColumns = initialVars ? resolveTableNode(node, initialVars).columns : node.columns;
  const initialRows = initialVars ? resolveTableNode(node, initialVars).rows : node.rows;
  const columns = initialColumns.length > 0 ? initialColumns : ['列 1'];
  const weights = columns.map((_, index) => {
    const weight = node.columnWeights?.[index];
    return typeof weight === 'number' && Number.isFinite(weight) && weight > 0 ? weight : 1;
  });
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const colWidths = weights.map((weight) => (weight / weightSum) * W);
  const colX: number[] = [];
  let cursor = 0;
  for (const width of colWidths) {
    colX.push(cursor);
    cursor += width;
  }

  const headerHeight = Math.min(style.headerHeight, Math.max(24, H * 0.4));
  const rowCount = initialRows.length;
  const availableRowsHeight = Math.max(0, H - headerHeight);
  const rowHeight = rowCount > 0 ? Math.max(26, Math.min(style.rowHeight > 0 ? availableRowsHeight / rowCount : availableRowsHeight / rowCount, availableRowsHeight / rowCount)) : style.rowHeight;

  // 背景与行底色
  graphics.rect(0, 0, W, H);
  graphics.fill({ color: style.rowBg });
  graphics.rect(0, 0, W, headerHeight);
  graphics.fill({ color: style.headerBg });
  for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
    if (rowIndex % 2 === 1) {
      const y = headerHeight + rowIndex * rowHeight;
      graphics.rect(0, y, W, Math.min(rowHeight, H - y));
      graphics.fill({ color: style.altRowBg });
    }
  }

  // 分隔线
  if (style.borderWidth > 0) {
    const lineColor = { color: style.borderColor, width: style.borderWidth, alpha: 0.95 };
    for (let rowIndex = 1; rowIndex <= rowCount; rowIndex += 1) {
      const y = headerHeight + rowIndex * rowHeight;
      if (y < H - 0.5) {
        graphics.moveTo(0, y);
        graphics.lineTo(W, y);
      }
    }
    graphics.stroke(lineColor);
    graphics.moveTo(0, headerHeight);
    graphics.lineTo(W, headerHeight);
    graphics.stroke({ color: style.borderColor, width: Math.max(1, style.borderWidth), alpha: 1 });
    if (columns.length > 1) {
      for (let colIndex = 1; colIndex < colX.length; colIndex += 1) {
        graphics.moveTo(colX[colIndex], 0);
        graphics.lineTo(colX[colIndex], H);
      }
      graphics.stroke({ color: style.borderColor, width: style.borderWidth, alpha: 0.6 });
    }
  }

  const placeCell = (text: Text, content: string, colIndex: number, rowY: number, rowH: number, color: string, align: typeof style.align): void => {
    const x = colX[colIndex];
    const width = colWidths[colIndex];
    const maxWidth = Math.max(8, width - style.paddingX * 2);
    text.style.fill = color;
    fitCellText(text, content, maxWidth);
    if (align === 'center') {
      text.x = x + (width - text.width) / 2;
    } else if (align === 'right') {
      text.x = x + width - style.paddingX - text.width;
    } else {
      text.x = x + style.paddingX;
    }
    text.y = rowY + (rowH - text.height) / 2;
  };

  // 表头
  const headerTexts: Text[] = [];
  for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
    const text = createText(' ', {
      color: style.headerColor,
      fontSize: style.headerFontSize,
      fontWeight: 700,
      resolution: 2,
    });
    placeCell(text, columns[colIndex] ?? '', colIndex, 0, headerHeight, style.headerColor, style.align);
    wrap.addChild(text);
    headerTexts.push(text);
  }

  // 数据行：记录每个单元格的文字对象与位置，供变量刷新时原地更新
  const cellEntries: { text: Text; rowIndex: number; colIndex: number; rowY: number }[] = [];
  for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
    const rowY = headerHeight + rowIndex * rowHeight;
    if (rowY >= H) break;
    const row = initialRows[rowIndex] ?? [];
    for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
      const text = createText(' ', {
        color: style.textColor,
        fontSize: style.fontSize,
        fontWeight: 500,
        resolution: 2,
      });
      placeCell(text, row[colIndex] ?? '', colIndex, rowY, rowHeight, style.textColor, style.align);
      wrap.addChild(text);
      cellEntries.push({ text, rowIndex, colIndex, rowY });
    }
  }

  // 变量刷新：重新解析表头与单元格文本，文本未变化时跳过重排
  let lastSignature = JSON.stringify([columns, initialRows]);
  view.refresh = () => {
    const vars = readVars();
    if (!vars) return;
    const resolved = resolveTableNode(node, vars);
    const nextColumns = resolved.columns.length > 0 ? resolved.columns : ['列 1'];
    const signature = JSON.stringify([nextColumns, resolved.rows]);
    if (signature === lastSignature) return;
    lastSignature = signature;
    for (let colIndex = 0; colIndex < headerTexts.length; colIndex += 1) {
      placeCell(headerTexts[colIndex], nextColumns[colIndex] ?? '', colIndex, 0, headerHeight, style.headerColor, style.align);
    }
    for (const entry of cellEntries) {
      const row = resolved.rows[entry.rowIndex] ?? [];
      placeCell(entry.text, row[entry.colIndex] ?? '', entry.colIndex, entry.rowY, rowHeight, style.textColor, style.align);
    }
  };

  return view;
}
