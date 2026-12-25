/**
 * 页面缩略图数据：把页面背景与节点包围盒浓缩为归一化色块，
 * 供首页项目卡片、页面列表与模板预览绘制轻量 SVG 缩略图。
 */

import { isDarkColor, normalizeHex } from '@/shared/palette';
import { collectWorldNodeRects } from '@/shared/nodeOps';
import type { Page, Project, SceneNode } from '@/shared/types';

export interface ThumbMark {
  /** 归一化坐标 0~1 */
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  radius: number;
  opacity: number;
}

export interface PageThumb {
  background: string;
  background2: string;
  gradient: boolean;
  marks: ThumbMark[];
}

function nodeMarkColor(node: SceneNode): { color: string; opacity: number } {
  switch (node.type) {
    case 'text':
      return { color: node.style.color, opacity: 0.9 };
    case 'shape':
      if (node.fill.type !== 'none' && node.fill.opacity > 0.05) return { color: node.fill.color, opacity: Math.max(0.25, node.fill.opacity) };
      return { color: node.stroke.color, opacity: Math.max(0.35, node.stroke.opacity) };
    case 'image':
      return { color: '#8FA6A1', opacity: 0.8 };
    case 'icon':
      return { color: node.color, opacity: 0.85 };
    case 'button':
      return { color: node.style.background, opacity: 1 };
    case 'chart':
      return { color: node.series[0]?.color ?? '#257de0', opacity: 0.85 };
    case 'table':
      return { color: node.style.headerBg, opacity: 0.9 };
    case 'progress':
      return { color: node.fillColor, opacity: 0.9 };
    case 'hotspot':
      return { color: node.color, opacity: 0.9 };
    case 'flipCard':
      return { color: node.front.background, opacity: 0.95 };
    case 'quizChoice':
      return { color: node.style.accent, opacity: 0.75 };
    case 'tabs':
      return { color: node.style.accent, opacity: 0.75 };
    case 'timer':
      return { color: node.style.accent, opacity: 0.8 };
    case 'effect':
      return { color: node.colors[0] ?? '#F4B740', opacity: 0.6 };
    case 'group':
      return { color: '#6B7E79', opacity: 0.35 };
    default:
      return { color: '#6B7E79', opacity: 0.5 };
  }
}

/** 生成单页缩略图描述 */
export function pageThumb(page: Page, project: Project): PageThumb {
  const cw = Math.max(1, project.canvas.width);
  const ch = Math.max(1, project.canvas.height);
  const bg = page.background;
  let background = '#F7F8F5';
  let background2 = '#E8F0EC';
  let gradient = false;
  if (bg.type === 'gradient') {
    background = normalizeHex(bg.color, '#F7F8F5');
    background2 = normalizeHex(bg.color2 || bg.color, background);
    gradient = true;
  } else if (bg.type === 'image') {
    background = normalizeHex(bg.color, '#16302D');
    background2 = background;
  } else {
    background = normalizeHex(bg.color, '#F7F8F5');
    background2 = background;
  }
  const marks: ThumbMark[] = [];
  // 按分组世界坐标换算后的位置绘制，避免分组内子节点按相对坐标偏到左上角
  const flat = collectWorldNodeRects(page.nodes);
  for (const { node, x: worldX, y: worldY, width: worldWidth, height: worldHeight, opacity: worldOpacity } of flat) {
    if (marks.length >= 48) break;
    const { color, opacity } = nodeMarkColor(node);
    const x = Math.max(0, Math.min(1, worldX / cw));
    const y = Math.max(0, Math.min(1, worldY / ch));
    let width = Math.max(0.004, Math.min(1 - x, worldWidth / cw));
    let height = Math.max(0.004, Math.min(1 - y, worldHeight / ch));
    if (node.type === 'text') {
      const charsPerLine = Math.max(1, Math.floor(node.width / Math.max(8, node.style.fontSize * 0.95)));
      const explicitLines = node.text.split('\n');
      const lines = node.style.wrap
        ? explicitLines.reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / charsPerLine)), 0)
        : explicitLines.length;
      const textHeight = Math.min(node.height, lines * node.style.fontSize * Math.max(1.1, node.style.lineHeight));
      height = Math.max(0.006, Math.min(1 - y, textHeight / ch));
    }
    marks.push({
      x,
      y,
      w: width,
      h: height,
      color,
      radius: node.type === 'shape' ? Math.min(0.5, (node.radius / Math.max(1, Math.min(node.width, node.height))) * 0.9) : 0.18,
      opacity: Math.max(0, Math.min(1, opacity * worldOpacity)),
    });
  }
  if (bg.overlayOpacity && bg.overlayOpacity > 0) {
    marks.push({ x: 0, y: 0, w: 1, h: 1, color: bg.overlayColor || '#000000', radius: 0, opacity: bg.overlayOpacity });
  }
  return { background, background2, gradient, marks };
}

/** 判断缩略图页面是否偏暗，便于界面选择文字对比色 */
export function thumbIsDark(thumb: PageThumb): boolean {
  return isDarkColor(thumb.background);
}

export interface ProjectThumbInfo {
  pageName: string;
  thumb: PageThumb;
}

/** 生成项目卡片使用的封面缩略图（取第一页） */
export function projectThumb(project: Project): ProjectThumbInfo {
  const first = project.pages[0];
  if (!first) {
    return {
      pageName: '',
      thumb: { background: '#EDF2EE', background2: '#EDF2EE', gradient: false, marks: [] },
    };
  }
  return { pageName: first.name, thumb: pageThumb(first, project) };
}
