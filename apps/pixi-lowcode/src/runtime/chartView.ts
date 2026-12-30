/**
 * 数据图表节点视图：支持柱状图、条形图、折线图、面积图、饼图、环形图、雷达图与散点图。
 * 使用单一数值轴、固定顺序分类色板、克制的网格与坐标轴，并支持进度动画逐段展开。
 */

import { Container, FillGradient, Graphics, Text } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import type { ChartNode, ChartOptions, ChartSeries, PageBackground } from '@/shared/types';
import { hexToRgba } from '@/shared/palette';
import { resolveChartNode } from '@/shared/expressionBindings';
import { createText, roundRectPath } from './draw';
import { clearContainer } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

interface Point {
  x: number;
  y: number;
}

interface Domain {
  min: number;
  max: number;
  ticks: number[];
}

function formatValue(value: number, options: ChartOptions): string {
  let text: string;
  const abs = Math.abs(value);
  if (abs >= 1000) {
    text = value.toLocaleString('zh-CN', { maximumFractionDigits: 1 });
  } else if (Math.abs(value - Math.round(value)) < 0.0001) {
    text = String(Math.round(value));
  } else {
    text = String(Number(value.toFixed(2)));
  }
  return `${options.valuePrefix}${text}${options.valueSuffix}`;
}

function formatTick(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) {
    if (abs >= 10000 && abs % 1000 === 0) return `${value / 1000}k`;
    return value.toLocaleString('zh-CN', { maximumFractionDigits: 1 });
  }
  if (Math.abs(value - Math.round(value)) < 0.0001) return String(Math.round(value));
  return String(Number(value.toFixed(2)));
}

function niceStep(range: number, targetCount = 4): number {
  if (range <= 0 || !Number.isFinite(range)) return 1;
  const rough = range / targetCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const normalized = rough / magnitude;
  let step: number;
  if (normalized <= 1) step = 1;
  else if (normalized <= 2) step = 2;
  else if (normalized <= 2.5) step = 2.5;
  else if (normalized <= 5) step = 5;
  else step = 10;
  return step * magnitude;
}

function buildDomain(values: number[], options: ChartOptions): Domain {
  const finite = values.filter((value) => Number.isFinite(value));
  let dataMin = finite.length ? Math.min(...finite) : 0;
  let dataMax = finite.length ? Math.max(...finite) : 1;
  if (dataMin === dataMax) {
    if (dataMax === 0) dataMax = 1;
    else dataMin = Math.min(0, dataMin);
  }
  let min: number;
  let max: number;
  if (options.yMin !== null && options.yMin !== undefined) min = options.yMin;
  else min = dataMin >= 0 ? 0 : dataMin;
  if (options.yMax !== null && options.yMax !== undefined) max = options.yMax;
  else {
    const stepPreview = niceStep(Math.max(1e-6, dataMax - min) * 1.08, 4);
    max = Math.ceil((dataMax * 1.06) / stepPreview) * stepPreview;
    if (max <= dataMax) max = dataMax + stepPreview;
  }
  if (max <= min) max = min + 1;
  const step = niceStep(max - min, 4);
  const ticks: number[] = [];
  const start = Math.ceil(min / step - 1e-9) * step;
  for (let value = start; value <= max + step * 1e-6; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  return { min, max, ticks };
}

/** 雷达图维度轴角度：从正上方开始顺时针均分 */
function radarAngle(index: number, count: number): number {
  return -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(1, count);
}

/** 文本超过指定宽度时逐字截断并追加省略号 */
function fitTextWidth(text: Text, source: string, maxWidth: number): void {
  if (maxWidth <= 0 || text.width <= maxWidth || source.length <= 1) return;
  let end = source.length;
  while (end > 1) {
    end -= 1;
    text.text = `${source.slice(0, end)}…`;
    if (text.width <= maxWidth) return;
  }
  text.text = '…';
}

/** 散点图数值型 x 轴自动刻度：数据两侧留边并取整到合适步长 */
function buildScatterXDomain(values: number[]): Domain {
  const finite = values.filter((value) => Number.isFinite(value));
  let dataMin = finite.length ? Math.min(...finite) : 0;
  let dataMax = finite.length ? Math.max(...finite) : 1;
  if (dataMin === dataMax) {
    dataMin -= 1;
    dataMax += 1;
  }
  const span = dataMax - dataMin;
  const step = niceStep(span * 1.12, 4);
  let min = Number((Math.floor((dataMin - span * 0.06) / step) * step).toFixed(6));
  let max = Number((Math.ceil((dataMax + span * 0.06) / step) * step).toFixed(6));
  if (max <= min) max = Number((min + step).toFixed(6));
  const ticks: number[] = [];
  const start = Math.ceil(min / step - 1e-9) * step;
  for (let value = start; value <= max + step * 1e-6; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  if (ticks.length < 2) ticks.push(max);
  return { min, max, ticks };
}

function roundedBarPath(
  g: Graphics,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  corners: { tl?: boolean; tr?: boolean; br?: boolean; bl?: boolean },
): void {
  const w = Math.max(0.5, width);
  const h = Math.max(0.5, height);
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  if (r <= 0.1) {
    g.rect(x, y, w, h);
    return;
  }
  const tl = corners.tl ? r : 0;
  const tr = corners.tr ? r : 0;
  const br = corners.br ? r : 0;
  const bl = corners.bl ? r : 0;
  g.moveTo(x + tl, y);
  g.lineTo(x + w - tr, y);
  if (tr > 0) g.quadraticCurveTo(x + w, y, x + w, y + tr);
  g.lineTo(x + w, y + h - br);
  if (br > 0) g.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  g.lineTo(x + bl, y + h);
  if (bl > 0) g.quadraticCurveTo(x, y + h, x, y + h - bl);
  g.lineTo(x, y + tl);
  if (tl > 0) g.quadraticCurveTo(x, y, x + tl, y);
  g.closePath();
}

function slicePath(cx: number, cy: number, outer: number, inner: number, startAngle: number, endAngle: number): number[] | null {
  if (endAngle - startAngle <= 0.0001) return null;
  return [cx, cy, outer, inner, startAngle, endAngle];
}

function drawSector(
  g: Graphics,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  startAngle: number,
  endAngle: number,
): void {
  if (endAngle - startAngle <= 0.0005) return;
  const ox0 = cx + Math.cos(startAngle) * outer;
  const oy0 = cy + Math.sin(startAngle) * outer;
  g.moveTo(ox0, oy0);
  g.arc(cx, cy, outer, startAngle, endAngle, false);
  if (inner > 0.5) {
    const ix1 = cx + Math.cos(endAngle) * inner;
    const iy1 = cy + Math.sin(endAngle) * inner;
    g.lineTo(ix1, iy1);
    g.arc(cx, cy, inner, endAngle, startAngle, true);
  } else {
    g.lineTo(cx, cy);
  }
  g.closePath();
}

function surfaceOf(ctx: SceneBuildContext, options: ChartOptions): string {
  if (options.background) return options.background;
  return pageSurfaceColor(ctx.page.background);
}

function pageSurfaceColor(background: PageBackground): string {
  if (background.type === 'image') return '#0B1220';
  return background.color || '#F7F8F5';
}

/** 按进度截取折线路径点，用于“图表展开”沿路径生长 */
function partialLinePoints(points: Point[], progress: number): Point[] {
  if (points.length === 0) return [];
  if (progress >= 0.999) return points;
  const lengths: number[] = [0];
  for (let index = 1; index < points.length; index += 1) {
    const dx = points[index].x - points[index - 1].x;
    const dy = points[index].y - points[index - 1].y;
    lengths.push(lengths[index - 1] + Math.hypot(dx, dy));
  }
  const total = lengths[lengths.length - 1];
  if (total <= 0.0001) return [points[0]];
  const target = total * Math.max(0, progress);
  const result: Point[] = [points[0]];
  for (let index = 1; index < points.length; index += 1) {
    if (lengths[index] <= target) {
      result.push(points[index]);
      continue;
    }
    const span = lengths[index] - lengths[index - 1];
    const ratio = span <= 0 ? 0 : (target - lengths[index - 1]) / span;
    const from = points[index - 1];
    const to = points[index];
    result.push({ x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio });
    break;
  }
  return result;
}

function traceCurve(g: Graphics, points: Point[], smooth: boolean): void {
  if (points.length === 0) return;
  g.moveTo(points[0].x, points[0].y);
  if (points.length < 2) return;
  if (!smooth || points.length < 3) {
    for (let index = 1; index < points.length; index += 1) {
      g.lineTo(points[index].x, points[index].y);
    }
    return;
  }
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    g.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
  }
}

/** 按已解析的图表数据构建视图内部实现（不包含变量刷新包装） */
function buildChartView(node: ChartNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = node.width;
  const H = node.height;
  const options = node.options;
  const pad = Math.max(0, options.padding);
  const surface = surfaceOf(ctx, options);
  const isPie = node.chartType === 'pie' || node.chartType === 'donut';
  const isHorizontal = node.chartType === 'hbar';
  const isRadar = node.chartType === 'radar';
  const isScatter = node.chartType === 'scatter';

  const shadow = createBlockShadow(node, { radius: options.radius });
  if (shadow) content.addChild(shadow);

  if (options.background) {
    const bg = new Graphics();
    roundRectPath(bg, 0, 0, W, H, options.radius);
    bg.fill({ color: options.background });
    content.addChild(bg);
  }

  const staticLayer = new Container();
  const dynamicGraphics = new Graphics();
  const valueLayer = new Container();
  content.addChild(staticLayer, dynamicGraphics, valueLayer);

  const palette = options.palette && options.palette.length > 0 ? options.palette : ['#257de0', '#f47230', '#00b894'];
  const seriesColor = (series: ChartSeries, index: number): string =>
    series.color || palette[index % palette.length];

  // 标题
  let titleHeight = 0;
  if (node.title) {
    const title = createText(node.title, {
      color: options.titleColor,
      fontSize: options.titleSize,
      fontWeight: 700,
      resolution: 2,
    });
    title.position.set(pad, pad - 2);
    staticLayer.addChild(title);
    titleHeight = title.height + 10;
  }
  const contentTop = pad + titleHeight;

  // 无数据提示（散点图允许分类为空，仅凭数值序列按索引生成刻度）
  const hasData = isScatter
    ? node.series.length > 0 &&
      node.series.some((series) => Array.isArray(series.values) && series.values.some((value) => Number.isFinite(value)))
    : Array.isArray(node.categories) && node.categories.length > 0 && node.series.length > 0;
  if (!hasData) {
    const empty = createText('暂无图表数据，请在右侧属性面板填写分类与数值', {
      color: options.textColor,
      fontSize: Math.max(16, options.fontSize),
      fontWeight: 500,
      align: 'center',
      resolution: 2,
    });
    empty.anchor.set(0.5);
    empty.position.set(W / 2, H / 2);
    staticLayer.addChild(empty);
    return view;
  }

  // ---------------- 图例 ----------------
  const useLegend = options.showLegend && (isPie ? node.categories.length > 1 : node.series.length > 1);
  let legendItems: { label: string; color: string }[] = [];
  if (isPie) {
    const values = node.series[0]?.values ?? [];
    const total = values.reduce((sum, value) => sum + (Number.isFinite(value) ? Math.max(0, value) : 0), 0);
    legendItems = node.categories.map((category, index) => {
      const value = values[index] ?? 0;
      const color = palette[index % palette.length];
      const percent = total > 0 ? Math.round((Math.max(0, value) / total) * 100) : 0;
      const label = options.showValues ? `${category}  ${formatValue(value, options)}（${percent}%）` : category;
      return { label, color };
    });
  } else {
    legendItems = node.series.map((series, index) => ({ label: series.name || `系列 ${index + 1}`, color: seriesColor(series, index) }));
  }

  const legendFontSize = Math.max(12, Math.round(options.fontSize * 0.92));
  let legendHeight = 0;
  if (useLegend && legendItems.length > 0) {
    const swatchSize = 11;
    const swatchGap = 7;
    const itemGap = 22;
    const rowHeight = Math.round(legendFontSize * 1.9);
    let cursorX = pad;
    let row = 0;
    for (const item of legendItems) {
      const text = createText(item.label, {
        color: options.textColor,
        fontSize: legendFontSize,
        fontWeight: 500,
        resolution: 2,
      });
      const itemWidth = swatchSize + swatchGap + text.width;
      if (cursorX + itemWidth > W - pad && cursorX > pad) {
        row += 1;
        cursorX = pad;
      }
      const baseY = (options.legendPosition === 'bottom' ? H - pad - 0 : 0) + row * rowHeight;
      text.position.set(cursorX + swatchSize + swatchGap, baseY + (rowHeight - text.height) / 2 - 1);
      const swatch = new Graphics();
      roundRectPath(swatch, cursorX, baseY + (rowHeight - swatchSize) / 2, swatchSize, swatchSize, 3);
      swatch.fill({ color: item.color });
      staticLayer.addChild(swatch, text);
      cursorX += itemWidth + itemGap;
    }
    legendHeight = (row + 1) * rowHeight;
    const offsetY = options.legendPosition === 'bottom' ? H - pad - legendHeight + 4 : contentTop;
    // 图例元素按最终垂直位置平移（先创建再统一偏移，避免重复测量）
    const legendNodes = staticLayer.children.slice(-legendItems.length * 2);
    for (const child of legendNodes) child.y += offsetY;
    if (options.legendPosition === 'top') legendHeight += 6;
  }

  const plotTop = contentTop + (options.legendPosition === 'top' && useLegend ? legendHeight : 0);
  const plotBottomBase = H - pad - (options.legendPosition === 'bottom' && useLegend ? legendHeight : 0);

  // ---------------- 饼图 / 环形图 ----------------
  if (isPie) {
    const values = (node.series[0]?.values ?? []).map((value) => (Number.isFinite(value) ? Math.max(0, value) : 0));
    const total = values.reduce((sum, value) => sum + value, 0);
    const areaTop = plotTop;
    const areaBottom = plotBottomBase;
    const areaHeight = Math.max(40, areaBottom - areaTop);
    const radius = Math.max(10, Math.min((W - pad * 2) / 2, areaHeight / 2) * 0.88);
    const cx = pad + (W - pad * 2) / 2;
    const cy = areaTop + areaHeight / 2;
    const outer = radius;
    const inner = node.chartType === 'donut' ? outer * Math.max(0.2, Math.min(0.85, options.donutInner)) : 0;
    const maxSweep = Math.PI * 2;
    const rawSweeps = values.map((value) => (total > 0 ? (value / total) * maxSweep : 0));
    const gapAngle = values.length > 1 ? Math.min(0.02, (Math.min(...rawSweeps.filter((v) => v > 0)) || 0.02) * 0.12) : 0;

    let cumBefore = 0;
    const slices = rawSweeps.map((sweep, index) => {
      const start = cumBefore;
      cumBefore += sweep;
      return { start, sweep, color: palette[index % palette.length] };
    });

    if (inner > 0 && options.showValues && total > 0) {
      const totalLabel = createText(formatValue(total, options), {
        color: options.titleColor,
        fontSize: Math.max(20, Math.round(outer * 0.2)),
        fontWeight: 700,
        align: 'center',
        resolution: 2,
      });
      totalLabel.anchor.set(0.5);
      totalLabel.position.set(cx, cy - outer * 0.06);
      const caption = createText(node.series[0]?.name || '总计', {
        color: options.textColor,
        fontSize: Math.max(12, Math.round(outer * 0.085)),
        fontWeight: 500,
        align: 'center',
        resolution: 2,
      });
      caption.anchor.set(0.5);
      caption.position.set(cx, cy + outer * 0.1);
      valueLayer.addChild(totalLabel, caption);
    }

    const drawPie = (progress: number): void => {
      dynamicGraphics.clear();
      const currentAngle = maxSweep * progress;
      slices.forEach((slice) => {
        if (slice.sweep <= 0) return;
        const visible = Math.max(0, Math.min(slice.sweep, currentAngle - slice.start));
        if (visible <= 0.001) return;
        const a0 = -Math.PI / 2 + slice.start + gapAngle / 2;
        const a1 = -Math.PI / 2 + slice.start + visible - gapAngle / 2;
        if (a1 - a0 <= 0.001) return;
        if (visible <= 0.0001) return;
        const shape = slicePath(cx, cy, outer, inner, a0, a1);
        if (!shape) return;
        drawSector(dynamicGraphics, cx, cy, outer, inner, a0, a1);
        dynamicGraphics.fill({ color: slice.color });
      });
    };

    let lastPie = -1;
    const updatePieValueAlpha = (progress: number): void => {
      valueLayer.alpha = Math.max(0, Math.min(1, (progress - 0.78) / 0.22));
    };
    drawPie(1);
    updatePieValueAlpha(1);
    view.update = (state: ComposedNodeState) => {
      if (Math.abs(state.progress - lastPie) > 0.002) {
        lastPie = state.progress;
        drawPie(state.progress);
        updatePieValueAlpha(state.progress);
      }
    };
    return view;
  }

  // ---------------- 雷达图 ----------------
  if (isRadar) {
    const radarCategories = node.categories.slice(0, 10);
    const dimCount = radarCategories.length;
    const areaLeft = pad;
    const areaRight = W - pad;
    const areaTop = plotTop;
    const areaBottom = plotBottomBase;
    const areaW = Math.max(20, areaRight - areaLeft);
    const areaH = Math.max(20, areaBottom - areaTop);
    const cx = areaLeft + areaW / 2;
    const cy = areaTop + areaH / 2;
    const showAxis = options.showAxis;

    // 维度标签：维度较多或高度局促时缩小字号，超宽时截断，避免超出卡片边界
    const heightCap = Math.max(10, Math.floor(areaH / 7));
    const baseLabelSize = dimCount > 8
      ? Math.max(10, Math.round(options.fontSize * 0.85))
      : Math.max(10, options.fontSize);
    const labelFontSize = Math.min(baseLabelSize, heightCap);
    const maxLabelWidth = Math.max(options.fontSize * 2, areaW * 0.3);
    const dimensionLabels: Text[] = [];
    if (showAxis) {
      radarCategories.forEach((category) => {
        const raw = String(category);
        const label = createText(raw, {
          color: options.textColor,
          fontSize: labelFontSize,
          fontWeight: 500,
          resolution: 2,
        });
        fitTextWidth(label, raw, maxLabelWidth);
        dimensionLabels.push(label);
      });
    }

    // 根据标签在四周的实际占用反推最大半径，保证标签留在绘图区内
    const labelOffset = 16;
    let radius = Math.min(areaW, areaH) * 0.44;
    if (showAxis) {
      dimensionLabels.forEach((label, index) => {
        const angle = radarAngle(index, dimCount);
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const halfW = label.width / 2 + 4;
        const halfH = label.height / 2 + 4;
        if (c > 0.05) radius = Math.min(radius, (areaW / 2 - halfW) / c - labelOffset);
        if (c < -0.05) radius = Math.min(radius, (areaW / 2 - halfW) / -c - labelOffset);
        if (s > 0.05) radius = Math.min(radius, (areaH / 2 - halfH) / s - labelOffset);
        if (s < -0.05) radius = Math.min(radius, (areaH / 2 - halfH) / -s - labelOffset);
      });
    }
    radius = Math.max(10, Math.min(radius, Math.min(areaW, areaH) / 2 - 1));

    // 统一最大刻度：取各系列在各维度上的最大值（至少 1），yMax 提供时以其为准
    let radarMax = 1;
    for (const series of node.series) {
      for (let index = 0; index < dimCount; index += 1) {
        const value = series.values[index];
        if (Number.isFinite(value)) radarMax = Math.max(radarMax, value);
      }
    }
    if (options.yMax !== null && options.yMax !== undefined && Number.isFinite(options.yMax) && options.yMax > 0) {
      radarMax = options.yMax;
    }
    if (!Number.isFinite(radarMax) || radarMax <= 0) radarMax = 1;

    // 网格与轴线（静态层，位于系列下方）
    const radarAxisGraphics = new Graphics();
    const gridLevels = 5;
    if (options.showGrid) {
      for (let level = 1; level <= gridLevels; level += 1) {
        const ringRadius = radius * (level / gridLevels);
        if (options.radarShape === 'circle') {
          radarAxisGraphics.circle(cx, cy, ringRadius);
        } else {
          for (let index = 0; index < dimCount; index += 1) {
            const angle = radarAngle(index, dimCount);
            const x = cx + Math.cos(angle) * ringRadius;
            const y = cy + Math.sin(angle) * ringRadius;
            if (index === 0) radarAxisGraphics.moveTo(x, y);
            else radarAxisGraphics.lineTo(x, y);
          }
          radarAxisGraphics.closePath();
        }
        radarAxisGraphics.stroke({ color: options.gridColor, width: 1, alpha: 0.9 });
      }
    }
    if (showAxis) {
      for (let index = 0; index < dimCount; index += 1) {
        const angle = radarAngle(index, dimCount);
        radarAxisGraphics.moveTo(cx, cy);
        radarAxisGraphics.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      }
      radarAxisGraphics.stroke({ color: options.axisColor, width: 1, alpha: 0.8 });
    }
    staticLayer.addChildAt(radarAxisGraphics, 0);

    if (showAxis) {
      dimensionLabels.forEach((label, index) => {
        const angle = radarAngle(index, dimCount);
        label.anchor.set(0.5, 0.5);
        label.position.set(cx + Math.cos(angle) * (radius + labelOffset), cy + Math.sin(angle) * (radius + labelOffset));
        staticLayer.addChild(label);
      });
    }

    const pointRadius = Math.max(2, Number.isFinite(options.pointRadius) ? options.pointRadius : 5);
    const seriesPoints = node.series.map((series) =>
      radarCategories.map((_, index) => {
        const raw = series.values[index];
        const value = Number.isFinite(raw) ? raw : 0;
        const ratio = Math.max(0, Math.min(1, value / radarMax));
        const angle = radarAngle(index, dimCount);
        return {
          angle,
          value,
          ratio,
          x: cx + Math.cos(angle) * radius * ratio,
          y: cy + Math.sin(angle) * radius * ratio,
        };
      }),
    );

    // 数据系列：按进度从中心缩放进入，progress=0 时不绘制
    const drawRadar = (progress: number): void => {
      dynamicGraphics.clear();
      const scale = Math.max(0, Math.min(1, progress));
      if (scale <= 0.001) return;
      node.series.forEach((series, seriesIndex) => {
        const color = seriesColor(series, seriesIndex);
        const fullPoints = seriesPoints[seriesIndex];
        if (!fullPoints || fullPoints.length === 0) return;
        const points = fullPoints.map((point) => ({
          x: cx + (point.x - cx) * scale,
          y: cy + (point.y - cy) * scale,
        }));
        dynamicGraphics.moveTo(points[0].x, points[0].y);
        for (let index = 1; index < points.length; index += 1) {
          dynamicGraphics.lineTo(points[index].x, points[index].y);
        }
        dynamicGraphics.closePath();
        dynamicGraphics.fill({ color, alpha: 0.18 });

        dynamicGraphics.moveTo(points[0].x, points[0].y);
        for (let index = 1; index < points.length; index += 1) {
          dynamicGraphics.lineTo(points[index].x, points[index].y);
        }
        dynamicGraphics.closePath();
        dynamicGraphics.stroke({ color, width: 2, join: 'round' });

        const dotRadius = Math.max(0.5, pointRadius * scale);
        points.forEach((point) => {
          dynamicGraphics.circle(point.x, point.y, dotRadius);
          dynamicGraphics.fill({ color });
          dynamicGraphics.circle(point.x, point.y, dotRadius);
          dynamicGraphics.stroke({ color: surface, width: Math.max(0.5, Math.min(2, dotRadius * 0.6)) });
        });
      });
    };

    if (options.showValues) {
      const valueFontSize = Math.max(11, Math.round(options.fontSize * 0.82));
      node.series.forEach((series, seriesIndex) => {
        const fullPoints = seriesPoints[seriesIndex];
        fullPoints.forEach((point, index) => {
          const rawText = formatValue(point.value, options);
          const label = createText(rawText, {
            color: options.textColor,
            fontSize: valueFontSize,
            fontWeight: 600,
            resolution: 2,
          });
          fitTextWidth(label, rawText, Math.max(24, areaW * 0.5));
          // 数值标签沿半径向内收进，避免与外侧维度标签重叠
          const dist = Math.hypot(point.x - cx, point.y - cy);
          const inward = pointRadius + valueFontSize * 0.55 + 4;
          let labelX: number;
          let labelY: number;
          if (dist > inward + 0.5) {
            const factor = (dist - inward) / dist;
            labelX = cx + (point.x - cx) * factor;
            labelY = cy + (point.y - cy) * factor;
          } else {
            const angle = radarAngle(index, dimCount);
            const outward = dist + pointRadius + valueFontSize * 0.6 + 2;
            labelX = cx + Math.cos(angle) * outward;
            labelY = cy + Math.sin(angle) * outward;
          }
          labelX = Math.min(Math.max(labelX, pad + label.width / 2), W - pad - label.width / 2);
          labelY = Math.min(Math.max(labelY, plotTop + label.height / 2), plotBottomBase - label.height / 2);
          label.anchor.set(0.5, 0.5);
          label.position.set(labelX, labelY);
          valueLayer.addChild(label);
        });
      });
    }

    const updateRadarValueAlpha = (progress: number): void => {
      valueLayer.alpha = Math.max(0, Math.min(1, (progress - 0.82) / 0.18));
    };
    drawRadar(1);
    updateRadarValueAlpha(1);
    let lastRadar = -1;
    view.update = (state: ComposedNodeState) => {
      if (Math.abs(state.progress - lastRadar) > 0.002) {
        lastRadar = state.progress;
        drawRadar(state.progress);
        updateRadarValueAlpha(state.progress);
      }
    };
    return view;
  }

  // ---------------- 直角坐标系图表 ----------------
  const fontSize = options.fontSize;
  const categories = node.categories;

  // ---------------- 散点图 ----------------
  if (isScatter) {
    const rawCategories = Array.isArray(node.categories) ? node.categories : [];
    const numericX =
      rawCategories.length > 0 &&
      rawCategories.every((category) => {
        const text = String(category).trim();
        return text.length > 0 && Number.isFinite(Number(text));
      });

    let xCount: number;
    let xValues: number[];
    let xDomain: Domain;
    let xTickValues: number[];
    let xTickTexts: string[];
    if (numericX) {
      xCount = rawCategories.length;
      xValues = rawCategories.map((category) => Number(String(category).trim()));
      xDomain = buildScatterXDomain(xValues);
      xTickValues = xDomain.ticks;
      xTickTexts = xDomain.ticks.map(formatTick);
    } else if (rawCategories.length > 0) {
      xCount = rawCategories.length;
      xValues = rawCategories.map((_, index) => index);
      xDomain = { min: -0.5, max: xCount - 0.5, ticks: xValues.slice() };
      xTickValues = xDomain.ticks;
      xTickTexts = rawCategories.map((category) => String(category));
    } else {
      let maxCount = 0;
      for (const series of node.series) {
        if (Array.isArray(series.values)) maxCount = Math.max(maxCount, series.values.length);
      }
      xCount = maxCount;
      xValues = Array.from({ length: xCount }, (_, index) => index);
      xDomain = { min: -0.5, max: Math.max(0.5, xCount - 0.5), ticks: xValues.slice() };
      xTickValues = xDomain.ticks;
      xTickTexts = xValues.map((index) => String(index));
    }

    const scatterValues: number[] = [];
    for (const series of node.series) {
      for (let index = 0; index < xCount; index += 1) {
        const value = series.values[index];
        if (Number.isFinite(value)) scatterValues.push(value);
      }
    }
    const yDomain = buildDomain(scatterValues, options);

    const tickLabelObjects: { value: number; text: Text }[] = [];
    let tickLabelWidth = 0;
    if (options.showAxis) {
      for (const tick of yDomain.ticks) {
        const text = createText(formatTick(tick), {
          color: options.textColor,
          fontSize,
          fontWeight: 500,
          align: 'right',
          resolution: 2,
        });
        tickLabelObjects.push({ value: tick, text });
        tickLabelWidth = Math.max(tickLabelWidth, text.width);
      }
    }

    const plotLeft = pad + (options.showAxis ? tickLabelWidth + 12 : 0);
    const plotRight = W - pad;
    const plotTopY = plotTop;
    const plotBottom = plotBottomBase - (options.showAxis ? Math.round(fontSize * 1.35) + 14 : 0);
    const plotWidth = Math.max(10, plotRight - plotLeft);
    const plotHeight = Math.max(10, plotBottom - plotTopY);

    const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
    const xToCoord = (value: number): number =>
      plotLeft + plotWidth * clamp01((value - xDomain.min) / (xDomain.max - xDomain.min));
    const yToCoord = (value: number): number =>
      plotTopY + plotHeight * (1 - clamp01((value - yDomain.min) / (yDomain.max - yDomain.min)));

    // 网格与坐标轴
    const axisGraphics = new Graphics();
    staticLayer.addChildAt(axisGraphics, 0);
    if (options.showGrid) {
      for (const tick of yDomain.ticks) {
        const y = yToCoord(tick);
        axisGraphics.moveTo(plotLeft, y);
        axisGraphics.lineTo(plotRight, y);
      }
      for (const tick of xTickValues) {
        const x = xToCoord(tick);
        if (x < plotLeft - 0.5 || x > plotRight + 0.5) continue;
        axisGraphics.moveTo(x, plotTopY);
        axisGraphics.lineTo(x, plotBottom);
      }
      axisGraphics.stroke({ color: options.gridColor, width: 1, alpha: 0.9 });
    }
    if (options.showAxis) {
      axisGraphics.moveTo(plotLeft, plotTopY);
      axisGraphics.lineTo(plotLeft, plotBottom);
      axisGraphics.lineTo(plotRight, plotBottom);
      axisGraphics.stroke({ color: options.axisColor, width: 1.5 });
    }

    if (options.showAxis) {
      tickLabelObjects.forEach(({ value, text }) => {
        text.anchor.set(1, 0.5);
        text.position.set(plotLeft - 10, yToCoord(value));
        staticLayer.addChild(text);
      });

      // x 轴刻度：过多时按步长省略，单标签超宽时截断，保证不越出卡片边界
      if (xTickValues.length > 0) {
        const maxVisible = Math.max(1, Math.floor(plotWidth / Math.max(36, fontSize * 3)));
        const stride = Math.max(1, Math.ceil(xTickValues.length / maxVisible));
        const visibleCount = Math.ceil(xTickValues.length / stride);
        const maxLabelWidth = Math.max(fontSize * 1.5, plotWidth / Math.max(1, visibleCount) - 10);
        for (let index = 0; index < xTickValues.length; index += stride) {
          const raw = xTickTexts[index] ?? formatTick(xTickValues[index]);
          const text = createText(raw, {
            color: options.textColor,
            fontSize,
            fontWeight: 500,
            align: 'center',
            resolution: 2,
          });
          fitTextWidth(text, raw, maxLabelWidth);
          const x = xToCoord(xTickValues[index]);
          const halfWidth = text.width / 2 + 2;
          text.anchor.set(0.5, 0);
          let labelX = x;
          if (labelX - halfWidth < plotLeft) {
            text.anchor.set(0, 0);
            labelX = plotLeft;
          } else if (labelX + halfWidth > plotRight) {
            text.anchor.set(1, 0);
            labelX = plotRight;
          }
          text.position.set(labelX, plotBottom + 10);
          staticLayer.addChild(text);
        }
      }
    }

    const pointRadius = Math.max(2, Number.isFinite(options.pointRadius) ? options.pointRadius : 5);
    const scatterPoints: { x: number; y: number; value: number; color: string }[] = [];
    node.series.forEach((series, seriesIndex) => {
      const color = seriesColor(series, seriesIndex);
      for (let index = 0; index < xCount; index += 1) {
        const value = series.values[index];
        if (!Number.isFinite(value)) continue;
        const xValue = xValues[index] ?? index;
        scatterPoints.push({ x: xToCoord(xValue), y: yToCoord(value), value, color });
      }
    });

    // 散点按进度依次放大淡入，progress=0 时不绘制，1 时全部完整显示
    const drawScatter = (progress: number): void => {
      dynamicGraphics.clear();
      const total = scatterPoints.length;
      if (total === 0) return;
      const shown = Math.max(0, Math.min(1, progress)) * total;
      scatterPoints.forEach((point, index) => {
        const local = Math.max(0, Math.min(1, shown - index));
        if (local <= 0.001) return;
        const eased = 1 - Math.pow(1 - local, 2);
        const radius = pointRadius * (0.55 + 0.45 * eased);
        const alpha = Math.min(1, local * 1.15);
        dynamicGraphics.circle(point.x, point.y, Math.max(1, radius));
        dynamicGraphics.fill({ color: point.color, alpha });
        if (pointRadius >= 3) {
          dynamicGraphics.circle(point.x, point.y, Math.max(1, radius));
          dynamicGraphics.stroke({ color: surface, width: 1.5, alpha });
        }
      });
    };

    if (options.showValues) {
      const valueFontSize = Math.max(12, Math.round(fontSize * 0.9));
      for (const point of scatterPoints) {
        const rawText = formatValue(point.value, options);
        const label = createText(rawText, {
          color: options.textColor,
          fontSize: valueFontSize,
          fontWeight: 600,
          resolution: 2,
        });
        fitTextWidth(label, rawText, Math.max(20, W - pad * 2));
        label.anchor.set(0.5, 1);
        const halfWidth = label.width / 2;
        const labelX = Math.min(Math.max(point.x, pad + halfWidth), W - pad - halfWidth);
        const labelY = Math.max(point.y - pointRadius - 6, pad + label.height);
        label.position.set(labelX, labelY);
        valueLayer.addChild(label);
      }
    }

    const updateScatterValueAlpha = (progress: number): void => {
      valueLayer.alpha = Math.max(0, Math.min(1, (progress - 0.82) / 0.18));
    };
    drawScatter(1);
    updateScatterValueAlpha(1);
    let lastScatter = -1;
    view.update = (state: ComposedNodeState) => {
      if (Math.abs(state.progress - lastScatter) > 0.002) {
        lastScatter = state.progress;
        drawScatter(state.progress);
        updateScatterValueAlpha(state.progress);
      }
    };
    return view;
  }

  const allValues: number[] = [];
  for (const series of node.series) {
    for (const value of series.values) allValues.push(Number.isFinite(value) ? value : 0);
  }
  const domain = buildDomain(allValues, options);

  // 预先测量坐标轴标签宽度
  const tickLabelObjects: { value: number; text: Text }[] = [];
  let tickLabelWidth = 0;
  let tickLabelHeight = 0;
  if (options.showAxis) {
    for (const tick of domain.ticks) {
      const text = createText(formatTick(tick), {
        color: options.textColor,
        fontSize,
        fontWeight: 500,
        align: 'right',
        resolution: 2,
      });
      tickLabelObjects.push({ value: tick, text });
      tickLabelWidth = Math.max(tickLabelWidth, text.width);
      tickLabelHeight = text.height;
    }
  }

  const categoryLabels: Text[] = [];
  let categoryLabelWidth = 0;
  let categoryLabelHeight = Math.round(fontSize * 1.25);
  if (options.showAxis) {
    for (const category of categories) {
      const text = createText(category, {
        color: options.textColor,
        fontSize,
        fontWeight: 500,
        align: isHorizontal ? 'right' : 'center',
        resolution: 2,
      });
      categoryLabels.push(text);
      categoryLabelWidth = Math.max(categoryLabelWidth, text.width);
      categoryLabelHeight = Math.max(categoryLabelHeight, text.height);
    }
  }

  let plotLeft: number;
  let plotTopEdge = plotTop;
  let plotRight: number;
  let plotBottom: number;

  if (isHorizontal) {
    plotLeft = pad + (options.showAxis ? categoryLabelWidth + 14 : 0);
    plotRight = W - pad - (options.showValues ? Math.max(fontSize * 4.2, 64) : 8);
    plotBottom = plotBottomBase - (options.showAxis ? categoryLabelHeight + 16 : 0);
  } else {
    plotLeft = pad + (options.showAxis ? tickLabelWidth + 12 : 0);
    plotRight = W - pad;
    plotBottom = plotBottomBase - (options.showAxis ? categoryLabelHeight + 14 : 0);
  }
  const plotTopY = plotTopEdge;
  const plotWidth = Math.max(10, plotRight - plotLeft);
  const plotHeight = Math.max(10, plotBottom - plotTopY);

  const valueToCoord = (value: number): number => {
    const ratio = (value - domain.min) / (domain.max - domain.min);
    if (isHorizontal) return plotLeft + plotWidth * Math.max(0, Math.min(1, ratio));
    return plotTopY + plotHeight * (1 - Math.max(0, Math.min(1, ratio)));
  };
  const zeroValue = Math.max(domain.min, Math.min(domain.max, 0));
  const baseline = valueToCoord(zeroValue);

  // 网格与坐标轴（静态、克制）
  const axisGraphics = new Graphics();
  staticLayer.addChildAt(axisGraphics, 0);
  if (options.showAxis) {
    if (options.showGrid) {
      for (const tick of domain.ticks) {
        if (isHorizontal) {
          const x = valueToCoord(tick);
          axisGraphics.moveTo(x, plotTopY);
          axisGraphics.lineTo(x, plotBottom);
        } else {
          const y = valueToCoord(tick);
          axisGraphics.moveTo(plotLeft, y);
          axisGraphics.lineTo(plotRight, y);
        }
      }
      axisGraphics.stroke({ color: options.gridColor, width: 1, alpha: 0.9 });
    }
    axisGraphics.moveTo(plotLeft, plotTopY);
    axisGraphics.lineTo(plotLeft, plotBottom);
    axisGraphics.lineTo(plotRight, plotBottom);
    axisGraphics.stroke({ color: options.axisColor, width: 1.5 });
  }

  if (options.showAxis) {
    tickLabelObjects.forEach(({ value, text }) => {
      if (isHorizontal) {
        const x = valueToCoord(value);
        text.anchor.set(0.5, 0);
        text.position.set(x, plotBottom + 10);
      } else {
        const y = valueToCoord(value);
        text.anchor.set(1, 0.5);
        text.position.set(plotLeft - 10, y);
      }
      staticLayer.addChild(text);
    });
    categoryLabels.forEach((text, index) => {
      const groupWidth = plotWidth / categories.length;
      if (isHorizontal) {
        const y = plotTopY + plotHeight * ((index + 0.5) / categories.length);
        text.anchor.set(1, 0.5);
        text.position.set(plotLeft - 12, y);
      } else {
        const x = plotLeft + groupWidth * (index + 0.5);
        text.anchor.set(0.5, 0);
        text.position.set(x, plotBottom + 10);
      }
      staticLayer.addChild(text);
    });
  }

  const barRadius = Math.max(0, options.barRadius);

  // 柱状图 / 条形图
  if (node.chartType === 'bar' || node.chartType === 'hbar') {
    const groupSize = (isHorizontal ? plotHeight : plotWidth) / categories.length;
    const seriesCount = node.series.length;
    const slotSize = groupSize * 0.68;
    const gap = seriesCount > 1 ? Math.max(2, slotSize * 0.05) : 0;
    const barSize = Math.max(3, (slotSize - gap * (seriesCount - 1)) / seriesCount);
    const valueLabels: { text: Text; x: number; y: number; anchorX: number; anchorY: number }[] = [];

    const drawBars = (progress: number): void => {
      dynamicGraphics.clear();
      node.series.forEach((series, seriesIndex) => {
        const color = seriesColor(series, seriesIndex);
        categories.forEach((_, categoryIndex) => {
          const rawValue = series.values[categoryIndex];
          const value = Number.isFinite(rawValue) ? rawValue : 0;
          const groupStart = (isHorizontal ? plotTopY : plotLeft) + groupSize * categoryIndex;
          const offsetInGroup = (groupSize - slotSize) / 2 + seriesIndex * (barSize + gap);
          if (isHorizontal) {
            const y = groupStart + offsetInGroup;
            const target = valueToCoord(value);
            const length = Math.abs(target - baseline) * progress;
            if (length < 0.3) return;
            const x = value >= 0 ? baseline : baseline - length;
            const corners = value >= 0 ? { tr: true, br: true } : { tl: true, bl: true };
            roundedBarPath(dynamicGraphics, x, y, length, barSize, barRadius, corners);
            dynamicGraphics.fill({ color });
          } else {
            const x = groupStart + offsetInGroup;
            const target = valueToCoord(value);
            const length = Math.abs(target - baseline) * progress;
            if (length < 0.3) return;
            const y = value >= 0 ? baseline - length : baseline;
            const corners = value >= 0 ? { tl: true, tr: true } : { bl: true, br: true };
            roundedBarPath(dynamicGraphics, x, y, barSize, length, barRadius, corners);
            dynamicGraphics.fill({ color });
          }
        });
      });
    };

    if (options.showValues) {
      node.series.forEach((series, seriesIndex) => {
        categories.forEach((_, categoryIndex) => {
          const rawValue = series.values[categoryIndex];
          const value = Number.isFinite(rawValue) ? rawValue : 0;
          const groupStart = (isHorizontal ? plotTopY : plotLeft) + groupSize * categoryIndex;
          const offsetInGroup = (groupSize - slotSize) / 2 + seriesIndex * (barSize + gap) + barSize / 2;
          const label = createText(formatValue(value, options), {
            color: options.textColor,
            fontSize: Math.max(12, Math.round(fontSize * 0.9)),
            fontWeight: 600,
            resolution: 2,
          });
          if (isHorizontal) {
            const coord = valueToCoord(value);
            label.anchor.set(value >= 0 ? 0 : 1, 0.5);
            const x = coord + (value >= 0 ? 8 : -8);
            const y = groupStart + offsetInGroup;
            label.position.set(x, y);
            valueLayer.addChild(label);
          } else {
            const coord = valueToCoord(value);
            label.anchor.set(0.5, value >= 0 ? 1 : 0);
            const x = groupStart + offsetInGroup;
            const y = coord + (value >= 0 ? -8 : 8);
            label.position.set(x, y);
            valueLayer.addChild(label);
          }
        });
      });
    }

    const updateValueLayer = (progress: number): void => {
      valueLayer.alpha = Math.max(0, Math.min(1, (progress - 0.82) / 0.18));
    };
    drawBars(1);
    updateValueLayer(1);
    let lastProgress = 1;
    view.update = (state: ComposedNodeState) => {
      if (Math.abs(state.progress - lastProgress) > 0.002) {
        lastProgress = state.progress;
        drawBars(state.progress);
        updateValueLayer(state.progress);
      }
    };
    return view;
  }

  // 折线图 / 面积图
  const groupWidth = plotWidth / categories.length;
  const pointSets: Point[][] = node.series.map((series) =>
    categories.map((_, index) => {
      const value = Number.isFinite(series.values[index]) ? series.values[index] : 0;
      return {
        x: isHorizontal ? valueToCoord(value) : plotLeft + groupWidth * (index + 0.5),
        y: isHorizontal ? plotTopY + plotHeight * ((index + 0.5) / categories.length) : valueToCoord(value),
      };
    }),
  );

  const lineWidth = 3;
  const markerRadius = 5;

  const drawLines = (progress: number): void => {
    dynamicGraphics.clear();
    node.series.forEach((series, seriesIndex) => {
      const color = seriesColor(series, seriesIndex);
      const fullPoints = pointSets[seriesIndex];
      const visiblePoints = partialLinePoints(fullPoints, progress);
      if (visiblePoints.length === 0) return;

      if (node.chartType === 'area' && visiblePoints.length >= 2) {
        const first = visiblePoints[0];
        const last = visiblePoints[visiblePoints.length - 1];
        traceCurve(dynamicGraphics, visiblePoints, options.smooth);
        dynamicGraphics.lineTo(last.x, baseline);
        dynamicGraphics.lineTo(first.x, baseline);
        dynamicGraphics.closePath();
        dynamicGraphics.fill({ color, alpha: 0.16 });
      }

      traceCurve(dynamicGraphics, visiblePoints, options.smooth);
      dynamicGraphics.stroke({ color, width: lineWidth, cap: 'round', join: 'round' });

      // 标记点：已完全显露的数据点绘制圆点与表面色描边
      const rawLengths: number[] = [0];
      for (let index = 1; index < fullPoints.length; index += 1) {
        rawLengths.push(
          rawLengths[index - 1] + Math.hypot(fullPoints[index].x - fullPoints[index - 1].x, fullPoints[index].y - fullPoints[index - 1].y),
        );
      }
      const totalLength = rawLengths[rawLengths.length - 1];
      const reached = progress >= 0.999 ? Number.POSITIVE_INFINITY : totalLength * progress;
      fullPoints.forEach((point, pointIndex) => {
        if (rawLengths[pointIndex] > reached + 0.001) return;
        if (fullPoints.length > 12 && pointIndex % 2 === 1) return;
        dynamicGraphics.circle(point.x, point.y, markerRadius);
        dynamicGraphics.fill({ color });
        dynamicGraphics.circle(point.x, point.y, markerRadius);
        dynamicGraphics.stroke({ color: surface, width: 2 });
      });
    });
  };

  if (options.showValues) {
    node.series.forEach((series, seriesIndex) => {
      const fullPoints = pointSets[seriesIndex];
      const lastPoint = fullPoints[fullPoints.length - 1];
      const value = series.values[fullPoints.length - 1];
      if (!lastPoint || !Number.isFinite(value)) return;
      const label = createText(formatValue(value, options), {
        color: options.textColor,
        fontSize: Math.max(13, Math.round(fontSize * 0.95)),
        fontWeight: 700,
        resolution: 2,
      });
      label.anchor.set(0.5, 1);
      label.position.set(lastPoint.x, lastPoint.y - markerRadius - 9);
      valueLayer.addChild(label);
    });
  }
  const updateLineValueLayer = (progress: number): void => {
    valueLayer.alpha = Math.max(0, Math.min(1, (progress - 0.85) / 0.15));
  };
  drawLines(1);
  updateLineValueLayer(1);
  let lastLineProgress = 1;
  view.update = (state: ComposedNodeState) => {
    if (Math.abs(state.progress - lastLineProgress) > 0.002) {
      lastLineProgress = state.progress;
      drawLines(state.progress);
      updateLineValueLayer(state.progress);
    }
  };
  return view;
}

/** 图表解析结果签名：标题、分类与各系列数值变化时才重建内容 */
function chartSignature(node: ChartNode): string {
  return JSON.stringify([
    node.title,
    node.categories,
    node.series.map((item) => [item.name, item.values, item.color]),
  ]);
}

/**
 * 图表节点视图入口：运行时先按变量解析（标题/分类插值、categoriesExpr、系列 expr 采样）再构建；
 * 变量刷新时重新解析，结果未变化不重建，变化时替换内容并沿用最后一次动画进度。
 */
export function createChartView(node: ChartNode, ctx: SceneBuildContext): NodeView {
  const readVars = (): Record<string, string> | null => {
    if (ctx.editorMode || typeof ctx.hooks?.getVariables !== 'function') return null;
    try {
      return ctx.hooks.getVariables() ?? null;
    } catch {
      return null;
    }
  };
  const initialVars = readVars();
  if (!initialVars) {
    const editorView = buildChartView(node, ctx);
    return editorView;
  }
  const initialResolved = resolveChartNode(node, initialVars);
  let signature = chartSignature(initialResolved);
  const view = buildChartView(initialResolved, ctx);
  // 原始节点：交互、显隐与尺寸都以项目数据为准
  view.node = node;
  let lastState: ComposedNodeState | null = null;
  const firstUpdate = view.update;
  view.update = (state: ComposedNodeState) => {
    lastState = state;
    firstUpdate?.(state);
  };
  view.refresh = () => {
    const vars = readVars();
    if (!vars) return;
    const resolved = resolveChartNode(node, vars);
    const nextSignature = chartSignature(resolved);
    if (nextSignature === signature) return;
    signature = nextSignature;
    const fresh = buildChartView(resolved, ctx);
    // 清空旧内容，移除滤镜与遮罩引用，再搬移新内容子节点
    clearContainer(view.content);
    view.content.filters = null;
    view.content.mask = null;
    delete view.visuals;
    for (const child of [...fresh.content.children]) {
      fresh.content.removeChild(child);
      view.content.addChild(child);
    }
    try {
      fresh.slot.destroy({ children: false });
    } catch {
      // 空壳容器释放失败不影响运行
    }
    view.update = (state: ComposedNodeState) => {
      lastState = state;
      fresh.update?.(state);
    };
    view.tick = fresh.tick;
    view.isBusy = fresh.isBusy;
    view.handleKey = fresh.handleKey;
    view.dispose = fresh.dispose;
    if (lastState) view.update(lastState);
  };
  return view;
}
