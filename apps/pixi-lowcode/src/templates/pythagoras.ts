/**
 * 内置模板：勾股定理：直角三角形三边的关系
 * 人教版八年级数学互动课件，同时作为产品旗舰示例项目：
 * 方格纸 + 墨蓝 + 朱红的手写数学笔记视觉，10 页覆盖 20 类节点
 * （原 15 类 + 步骤条、滑块、填空题、拖拽排序、连线配对）、
 * 全部 15 种交互动作、6 类节点事件、4 类页面事件（pageEnter / pageLeave /
 * keyDown / backgroundClick）与 6 组动画预设。
 * 第 9 页「数学史：赵爽弦图与勾股数」与第 10 页「分层闯关：勾股定理练习」
 * 为新增拓展页，分别承载数学史故事与分层互动练习。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type { Asset, ButtonNode, GroupNode, Page, Project, SceneNode, TextNode } from '@/shared/types';
import {
  act, add, animate, btn, chart, effect, fillBlank, flip, group, hotspot, icon, img, interact,
  makeProject, matching, page, progress, quiz, richNotes, shape, slider, sortable, stepper, t, table, tabs, timer, vars, when,
  applyTemplateGameFeel, badge, pathNode,
} from './helpers';

// ---------------------------------------------------------------- 配色与通用样式
/** 方格纸 + 墨蓝 + 朱红：数学笔记配色 */
const C = {
  paper: '#F7F1E3',
  card: '#FFFDF7',
  ink: '#1F2D4A',
  inkSoft: '#4A5875',
  vermilion: '#E4572E',
  teal: '#2A9D8F',
  tealDark: '#1F7A70',
  tealLight: '#45C4B5',
  gold: '#F2B134',
  goldDark: '#B07A10',
  goldInk: '#7A4E0B',
  line: '#D9CDB8',
  dark: '#18243D',
  dark2: '#22345A',
  onDark: '#F7F1E3',
  onDarkMuted: '#B9C3D8',
  note: '#FDF3D9',
  noteLine: '#E6CF9A',
  track: '#E8DCC4',
  cardLine: '#E2D6BF',
  cardAlt: '#F5EEDF',
  muted: '#8A7E6A',
} as const;

const FONT_MONO = '"Cascadia Code", Consolas, "Courier New", monospace';
const cardShadow = { enabled: true, color: '#1F2D4A', blur: 26, offsetX: 0, offsetY: 10, opacity: 0.08 };

// 素材数据（构建时内嵌为 Base64，保证离线播放；详见文件末尾的素材清单）
const ASSET_GRID_URL = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxOTIwIDEwODAiIHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiPjxkZWZzPjxwYXR0ZXJuIGlkPSJhIiB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0wIDBINjBNMCAwVjYwIiBmaWxsPSJub25lIiBzdHJva2U9IiNGN0YxRTMiIHN0cm9rZS1vcGFjaXR5PSIuMDU1IiBzdHJva2Utd2lkdGg9IjIiLz48L3BhdHRlcm4+PHBhdHRlcm4gaWQ9ImIiIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNMCAwSDMwME0wIDBWMzAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNGN0YxRTMiIHN0cm9rZS1vcGFjaXR5PSIuMDY1IiBzdHJva2Utd2lkdGg9IjMiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9IiMxODI0M0QiLz48cmVjdCB3aWR0aD0iMTkyMCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSJ1cmwoI2EpIi8+PHJlY3Qgd2lkdGg9IjE5MjAiIGhlaWdodD0iMTA4MCIgZmlsbD0idXJsKCNiKSIvPjxjaXJjbGUgY3g9IjE1NDAiIGN5PSI4NjAiIHI9IjM2MCIgZmlsbD0iI0YyQjEzNCIgZmlsbC1vcGFjaXR5PSIuMDM1Ii8+PGNpcmNsZSBjeD0iMjQwIiBjeT0iMTgwIiByPSIyODAiIGZpbGw9IiMyQTlEOEYiIGZpbGwtb3BhY2l0eT0iLjA0Ii8+PC9zdmc+';
const ASSET_COVER_ART_URL = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1NjAgNTYwIiB3aWR0aD0iNTYwIiBoZWlnaHQ9IjU2MCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJhIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRjA2QTQzIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjQzk0MzFGIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGN0JFNDUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNEMzk3MUMiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iYyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzNCQjdBOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzFGN0E3MCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxnIHN0cm9rZT0iI0Y3RjFFMyIgc3Ryb2tlLW9wYWNpdHk9Ii44IiBzdHJva2Utd2lkdGg9IjMiPjxyZWN0IHg9IjUyIiB5PSIyMDIiIHdpZHRoPSIxMzgiIGhlaWdodD0iMTM4IiBmaWxsPSJ1cmwoI2EpIiBmaWxsLW9wYWNpdHk9Ii45Ii8+PHJlY3QgeD0iMTkwIiB5PSIzNDAiIHdpZHRoPSIxODQiIGhlaWdodD0iMTg0IiBmaWxsPSJ1cmwoI2IpIiBmaWxsLW9wYWNpdHk9Ii45Ii8+PHBhdGggZD0iTTE5MCAyMDJMMzc0IDM0MEw1MTIgMTU2TDMyOCAxOFoiIGZpbGw9InVybCgjYykiIGZpbGwtb3BhY2l0eT0iLjkiLz48L2c+PHBhdGggZD0iTTk4IDIwMlYzNDBNMTQ0IDIwMlYzNDBNNTIgMjQ4SDE5ME01MiAyOTRIMTkwTTIzNiAzNDBWNTI0TTI4MiAzNDBWNTI0TTMyOCAzNDBWNTI0TTE5MCAzODZIMzc0TTE5MCA0MzJIMzc0TTE5MCA0NzhIMzc0TTIyNi44IDIyOS42TDM2NC44IDQ1LjZNMjYzLjYgMjU3LjJMNDAxLjYgNzMuMk0zMDAuNCAyODQuOEw0MzguNCAxMDAuOE0zMzcuMiAzMTIuNEw0NzUuMiAxMjguNE0yMTcuNiAxNjUuMkw0MDEuNiAzMDMuMk0yNDUuMiAxMjguNEw0MjkuMiAyNjYuNE0yNzIuOCA5MS42TDQ1Ni44IDIyOS42TTMwMC40IDU0LjhMNDg0LjQgMTkyLjgiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI0ZGRkRGNyIgc3Ryb2tlLW9wYWNpdHk9Ii40IiBzdHJva2Utd2lkdGg9IjEuNSIvPjxwb2x5Z29uIHBvaW50cz0iMTkwLDIwMiAzNzQsMzQwIDE5MCwzNDAiIGZpbGw9IiNGRkZERjciIGZpbGwtb3BhY2l0eT0iLjE0IiBzdHJva2U9IiNGN0YxRTMiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwb2x5bGluZSBwb2ludHM9IjE5MCwzMTYgMjE0LDMxNiAyMTQsMzQwIiBmaWxsPSJub25lIiBzdHJva2U9IiNGN0YxRTMiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGcgZmlsbD0iI0Y3RjFFMyIgc3Ryb2tlPSIjMUYyRDRBIiBzdHJva2Utd2lkdGg9IjIuNSI+PGNpcmNsZSBjeD0iMTkwIiBjeT0iMjAyIiByPSI4Ii8+PGNpcmNsZSBjeD0iMzc0IiBjeT0iMzQwIiByPSI4Ii8+PGNpcmNsZSBjeD0iMTkwIiBjeT0iMzQwIiByPSI4Ii8+PC9nPjwvc3ZnPg==';
const ASSET_ZHAOSHUANG_URL = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1NjAgNTYwIiB3aWR0aD0iNTYwIiBoZWlnaHQ9IjU2MCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJhIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRUY2QTQzIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjQzk0MzFGIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMzNUIzQTQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxRjdBNzAiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iYyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0Y3QkU0NSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0QzOTcxQyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJkIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjM0Q1NDhDIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMjIzNDVBIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3QgeD0iMzAiIHk9IjMwIiB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMUYyRDRBIiBzdHJva2Utd2lkdGg9IjUiLz48ZyBzdHJva2U9IiNGN0YxRTMiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBvbHlnb24gcG9pbnRzPSIzMCwzMCA1MzAsMzAgMjEwLDI3MCIgZmlsbD0idXJsKCNhKSIgZmlsbC1vcGFjaXR5PSIuOTMiLz48cG9seWdvbiBwb2ludHM9IjUzMCwzMCA1MzAsNTMwIDI5MCwyMTAiIGZpbGw9InVybCgjYikiIGZpbGwtb3BhY2l0eT0iLjkzIi8+PHBvbHlnb24gcG9pbnRzPSI1MzAsNTMwIDMwLDUzMCAzNTAsMjkwIiBmaWxsPSJ1cmwoI2MpIiBmaWxsLW9wYWNpdHk9Ii45MyIvPjxwb2x5Z29uIHBvaW50cz0iMzAsNTMwIDMwLDMwIDI3MCwzNTAiIGZpbGw9InVybCgjZCkiIGZpbGwtb3BhY2l0eT0iLjkzIi8+PC9nPjxwYXRoIGQ9Ik0xOTYuOCAyNTIuNEwyMTQuNCAyMzkuMkwyMjcuNiAyNTYuOE0zMDcuNiAxOTYuOEwzMjAuOCAyMTQuNEwzMDMuMiAyMjcuNk0zNjMuMiAzMDcuNkwzNDUuNiAzMjAuOEwzMzIuNCAzMDMuMk0yNTIuNCAzNjMuMkwyMzkuMiAzNDUuNkwyNTYuOCAzMzIuNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjRjdGMUUzIiBzdHJva2Utb3BhY2l0eT0iLjkiIHN0cm9rZS13aWR0aD0iMy41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cG9seWdvbiBwb2ludHM9IjIxMCwyNzAgMjkwLDIxMCAzNTAsMjkwIDI3MCwzNTAiIGZpbGw9IiNGN0YxRTMiIHN0cm9rZT0iIzFGMkQ0QSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGcgZmlsbD0iIzFGMkQ0QSI+PGNpcmNsZSBjeD0iMjEwIiBjeT0iMjcwIiByPSI1Ii8+PGNpcmNsZSBjeD0iMjkwIiBjeT0iMjEwIiByPSI1Ii8+PGNpcmNsZSBjeD0iMzUwIiBjeT0iMjkwIiByPSI1Ii8+PGNpcmNsZSBjeD0iMjcwIiBjeT0iMzUwIiByPSI1Ii8+PC9nPjwvc3ZnPg==';
const ASSET_CHIME_URL = 'data:audio/wav;base64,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';

/** 页码：统一位于右上角 */
function pageNum(id: string, text: string, dark = false): TextNode {
  return t({
    id, name: `页码 ${text}`, x: 1620, y: 82, width: 180, height: 38, text,
    style: { fontSize: 20, fontWeight: 600, color: dark ? C.onDarkMuted : C.muted, align: 'right', valign: 'middle', letterSpacing: 2, lineHeight: 1.3, wrap: false },
  });
}

/** 栏目眉标 */
function kicker(id: string, text: string, color: string = C.vermilion): TextNode {
  return t({
    id, name: '栏目眉标', x: 120, y: 82, width: 900, height: 36, text,
    style: { fontSize: 20, fontWeight: 700, color, letterSpacing: 4, valign: 'middle', lineHeight: 1.3 },
  });
}

/** 页面标题：宋体标题统一 52~58px */
function titleNode(id: string, text: string, width = 1460, fontSize = 54, color: string = C.ink): TextNode {
  return t({
    id, name: '页面标题', x: 120, y: 120, width, height: 76, text,
    style: { fontFamily: SERIF_FONT, fontSize, fontWeight: 800, color, lineHeight: 1.25, valign: 'top' },
  });
}

/** 内容页统一底部的深墨蓝主按钮（y=904，与各页保持同一基线） */
function ctaBtn(id: string, label: string, x: number, width: number): ButtonNode {
  return btn({
    id, name: `${label}按钮`, x, y: 904, width, height: 68, label, icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.ink, hoverBackground: '#2E4166', textColor: C.onDark, fontSize: 27, fontWeight: 700, radius: 34, borderColor: C.ink, borderWidth: 0, paddingX: 30 },
  });
}

type SoftTone = 'ink' | 'teal' | 'gold' | 'vermilion' | 'plain';
const SOFT_TONES: Record<SoftTone, { background: string; hoverBackground: string; textColor: string; borderColor: string; borderWidth: number }> = {
  ink: { background: C.ink, hoverBackground: '#2E4166', textColor: C.onDark, borderColor: C.ink, borderWidth: 0 },
  teal: { background: C.teal, hoverBackground: '#35B3A4', textColor: '#FFFFFF', borderColor: C.teal, borderWidth: 0 },
  gold: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, borderColor: C.gold, borderWidth: 0 },
  vermilion: { background: C.vermilion, hoverBackground: '#EF6E47', textColor: '#FFFFFF', borderColor: C.vermilion, borderWidth: 0 },
  plain: { background: C.card, hoverBackground: '#F3EAD9', textColor: C.ink, borderColor: '#C9B99E', borderWidth: 2 },
};

/** 小尺寸圆角按钮（面板与工具栏用） */
function softBtn(input: {
  id: string; label: string; x: number; y: number; width: number; height?: number;
  icon?: string; iconPosition?: 'left' | 'right'; tone?: SoftTone; fontSize?: number; radius?: number; name?: string;
}): ButtonNode {
  const height = input.height ?? 46;
  return btn({
    id: input.id, name: input.name ?? `${input.label}按钮`, x: input.x, y: input.y, width: input.width, height, label: input.label,
    icon: input.icon ?? '', iconPosition: input.iconPosition ?? 'left', hoverEffect: 'lift',
    style: { ...SOFT_TONES[input.tone ?? 'ink'], fontSize: input.fontSize ?? 19, fontWeight: 600, radius: input.radius ?? 12, paddingX: 16 },
  });
}

/** 由实线小方格组成的正方形分组（用于探究一的面积示意） */
function squareBlock(input: {
  id: string; name: string; x: number; y: number; size: number; cells: number;
  fill: string; fillOpacity: number; stroke: string; gridColor: string; gridOpacity: number; rotation?: number;
}): GroupNode {
  const children: SceneNode[] = [
    shape('rect', {
      id: `${input.id}-bg`, name: '正方形底色', x: 0, y: 0, width: input.size, height: input.size,
      fill: { type: 'solid', color: input.fill, opacity: input.fillOpacity }, stroke: { color: input.stroke, width: 3, opacity: 0.9 },
    }),
  ];
  const step = input.size / input.cells;
  for (let i = 1; i < input.cells; i += 1) {
    const pos = step * i;
    children.push(
      shape('rect', { id: `${input.id}-gv-${i}`, name: '纵向网格线', x: pos - 1, y: 0, width: 2, height: input.size, fill: { type: 'solid', color: input.gridColor, opacity: input.gridOpacity } }),
      shape('rect', { id: `${input.id}-gh-${i}`, name: '横向网格线', x: 0, y: pos - 1, width: input.size, height: 2, fill: { type: 'solid', color: input.gridColor, opacity: input.gridOpacity } }),
    );
  }
  return group(children, { id: input.id, name: input.name, x: input.x, y: input.y, width: input.size, height: input.size, rotation: input.rotation ?? 0 });
}

// ---------------------------------------------------------------- 01 封面
function buildCoverPage(): Page {
  const p = page(
    'pyth-cover', '封面',
    { type: 'image', color: C.dark, color2: C.dark2, angle: 140, imageAssetId: 'asset-grid', imageFit: 'cover', overlayColor: '#101B33', overlayOpacity: 0.2 },
    { type: 'fade', duration: 520, easing: 'easeOutCubic' },
  );

  const num = pageNum('pyth-cv-num', '01 / 10', true);
  const kick = t({
    id: 'pyth-cv-kicker', name: '栏目眉标', x: 130, y: 190, width: 760, height: 42, text: '人教版八年级数学 · 第 17 章',
    style: { fontSize: 26, fontWeight: 600, color: C.gold, letterSpacing: 4, valign: 'middle', lineHeight: 1.3 },
  });
  const title = t({
    id: 'pyth-cv-title', name: '主标题', x: 120, y: 242, width: 880, height: 174, text: '勾股定理',
    style: { fontFamily: SERIF_FONT, fontSize: 132, fontWeight: 900, color: C.onDark, letterSpacing: 8, lineHeight: 1.15 },
  });
  const sub = t({
    id: 'pyth-cv-subtitle', name: '副标题', x: 130, y: 430, width: 800, height: 82, text: '直角三角形三边的关系',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 700, color: C.gold, letterSpacing: 2, lineHeight: 1.25, valign: 'middle' },
  });

  // 主公式卡片：a² + b² = c²（朱红 / 金 / 青三色）与直角标记
  const formula = group(
    [
      shape('roundRect', {
        id: 'pyth-cv-formula-bg', name: '公式卡片底板', x: 0, y: 0, width: 620, height: 136, radius: 24,
        fill: { type: 'linear', color: '#15213B', color2: '#1E3054', angle: 150, opacity: 1 },
        stroke: { color: '#3C5180', width: 2 },
        shadow: { enabled: true, color: '#08132A', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.38 },
      }),
      t({ id: 'pyth-cv-a2', name: '公式 a²', x: 28, y: 24, width: 112, height: 88, text: 'a²', style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.vermilion, valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-cv-plus', name: '公式加号', x: 142, y: 26, width: 54, height: 84, text: '+', style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 600, color: C.onDarkMuted, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-cv-b2', name: '公式 b²', x: 198, y: 24, width: 112, height: 88, text: 'b²', style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.gold, valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-cv-eq', name: '公式等号', x: 312, y: 26, width: 54, height: 84, text: '=', style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 600, color: C.onDarkMuted, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-cv-c2', name: '公式 c²', x: 368, y: 24, width: 124, height: 88, text: 'c²', style: { fontFamily: SERIF_FONT, fontSize: 64, fontWeight: 800, color: C.tealLight, valign: 'middle', lineHeight: 1.1, wrap: false } }),
      shape('rect', { id: 'pyth-cv-mark-h', name: '直角标记横线', x: 546, y: 34, width: 34, height: 4, fill: { type: 'solid', color: C.onDarkMuted, opacity: 0.85 } }),
      shape('rect', { id: 'pyth-cv-mark-v', name: '直角标记竖线', x: 576, y: 34, width: 4, height: 34, fill: { type: 'solid', color: C.onDarkMuted, opacity: 0.85 } }),
    ],
    { id: 'pyth-cv-formula', name: '主公式卡片', x: 132, y: 538, width: 620, height: 136 },
  );

  const desc = t({
    id: 'pyth-cv-desc', name: '课程简介', x: 132, y: 704, width: 812, height: 106,
    text: '从方格纸上的三个正方形出发，发现两条直角边的平方和等于斜边的平方；再用赵爽弦图说明为什么，最后用它解决梯子与旗杆的问题。',
    style: { fontSize: 24, fontWeight: 400, color: C.onDarkMuted, lineHeight: 1.8, wrap: true },
  });

  const startBtn = btn({
    id: 'pyth-cv-cta', name: '开始探究按钮', x: 132, y: 846, width: 280, height: 74, label: '开始探究', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 28, fontWeight: 700, radius: 37, borderColor: C.gold, borderWidth: 0, paddingX: 30 },
  });
  interact(startBtn, 'click', [act.next()]);

  const fullBtn = btn({
    id: 'pyth-cv-fullscreen', name: '全屏演示按钮', x: 436, y: 846, width: 240, height: 74, label: '全屏演示', icon: 'monitor', iconPosition: 'left', hoverEffect: 'glow',
    style: { background: '#1D2F52', hoverBackground: '#294273', textColor: C.onDark, fontSize: 26, fontWeight: 600, radius: 37, borderColor: '#5B74A6', borderWidth: 2, paddingX: 26 },
  });
  interact(fullBtn, 'click', [act.fullscreen(false)]);

  const hint = t({
    id: 'pyth-cv-hint', name: '操作提示', x: 700, y: 866, width: 400, height: 36, text: '点击开始探究 · 共 10 页',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  // 右侧主视觉：光晕 + 装饰圆环 + 3-4-5 示意图，图片带缓慢漂浮循环
  const halo = shape('ellipse', { id: 'pyth-cv-halo', name: '背景光晕', x: 10, y: 10, width: 640, height: 640, fill: { type: 'solid', color: C.teal, opacity: 0.1 } });
  const ring = shape('ellipse', { id: 'pyth-cv-ring', name: '装饰圆环', x: 40, y: 40, width: 580, height: 580, fill: { type: 'none' }, stroke: { color: C.gold, width: 2, opacity: 0.35 } });
  const art = img({
    id: 'pyth-cv-art', name: '勾股定理示意图', alt: '勾股定理示意图：以直角三角形三边向外作正方形，展示两条直角边平方和等于斜边平方的面积关系', x: 50, y: 50, width: 560, height: 560, assetId: 'asset-cover-art', fit: 'contain', radius: 0,
    border: { color: '#FFFFFF', width: 0 }, shadow: { enabled: true, color: '#050D1F', blur: 36, offsetX: 0, offsetY: 16, opacity: 0.35 },
  });
  const decoSq = shape('roundRect', { id: 'pyth-cv-deco-sq', name: '装饰金色方块', x: 590, y: 112, width: 28, height: 28, radius: 6, rotation: 18, fill: { type: 'solid', color: C.gold, opacity: 0.9 } });
  const decoDot = shape('ellipse', { id: 'pyth-cv-deco-dot', name: '装饰朱红圆点', x: 32, y: 524, width: 20, height: 20, fill: { type: 'solid', color: C.vermilion, opacity: 0.9 } });
  const decoSq2 = shape('roundRect', { id: 'pyth-cv-deco-sq2', name: '装饰青色方块', x: 598, y: 520, width: 18, height: 18, radius: 4, rotation: 30, fill: { type: 'solid', color: C.tealLight, opacity: 0.85 } });
  const hero = group([halo, ring, art, decoSq, decoDot, decoSq2], { id: 'pyth-cv-hero', name: '封面主视觉', x: 1130, y: 210, width: 660, height: 660 });

  add(p, kick, title, sub, formula, desc, startBtn, fullBtn, hint, num, hero);

  // 入场节奏：约 1.7 秒错峰呈现，右侧主视觉带漂浮 / 呼吸 / 脉冲循环
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 560 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 90, duration: 700 });
  animate(sub, 'riseIn', { startMode: 'delay', delay: 210, duration: 560 });
  animate(formula, 'riseIn', { startMode: 'delay', delay: 350, duration: 620 });
  animate(desc, 'fadeIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(startBtn, 'zoomIn', { startMode: 'delay', delay: 640, duration: 500 });
  animate(fullBtn, 'riseIn', { startMode: 'delay', delay: 700, duration: 500 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 520 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(hero, 'zoomIn', { startMode: 'delay', delay: 260, duration: 700 });
  animate(halo, 'breathe', { startMode: 'delay', delay: 0, duration: 5200 });
  animate(art, 'float', { startMode: 'delay', delay: 420, duration: 4200 });
  animate(decoDot, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 1800 });

  richNotes(p, {
    minutes: 1,
    opening: true,
    script: '先看右侧 3-4-5 示意图：三条边外侧正方形面积分别是 9、16、25。本节课为人教版八年级数学第 17 章《勾股定理》，共 10 页。请先猜一猜两个小正方形面积之和与大正方形的关系，再点击「开始探究」（使用 gotoPage next 翻到下一页）；可点「全屏演示」或按 F 全屏。本课件也是平台功能示例，第 7 页可体验所有交互动作。今天的路线是：先数方格发现规律，再用赵爽弦图说明为什么，接着解决梯子与旗杆问题，最后走进数学史并完成分层闯关。',
    goal: '用 3-4-5 示意图激发猜想，明确本课主题 a² + b² = c² 与 10 页学习路线。',
    points: [
      '右侧示意图中三个正方形面积分别为 9、16、25，先让学生猜两个小正方形面积之和与大正方形面积的关系。',
      '本课共 10 页：封面、学习目标、探究一、探究二、应用与勾股数、随堂测验、交互演示台、课堂小结、数学史拓展、分层闯关。',
      '第 9 页讲《周髀算经》与赵爽弦图，第 10 页是基础关、提升关、挑战关三层练习。',
      '操作入口：点击「开始探究」翻到下一页，点击「全屏演示」或按 F 进入全屏。',
    ],
    question: '观察右侧三个正方形，两个小正方形的面积之和与大正方形面积之间，可能藏着什么关系？',
    answer: '3² + 4² = 9 + 16 = 25 = 5²，两个小正方形面积之和恰好等于大正方形面积。',
    operation: '点击「开始探究」进入第 2 页；投影时点击「全屏演示」或按键盘 F 进入全屏，按 Esc 退出；第 7 页交互演示台可体验全部交互动作。',
    transition: '带着这个猜想，我们先用 1.5 分钟明确本节课要弄懂的四件事。',
    board: 'Rt△ABC 中，∠C = 90° ⇒ a² + b² = c²（c 为斜边）',
  });
  return p;
}

// ---------------------------------------------------------------- 02 学习目标
function buildGoalsPage(): Page {
  const p = page(
    'pyth-goals', '学习目标',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'slideLeft', duration: 480, easing: 'easeInOutCubic' },
  );

  const num = pageNum('pyth-gl-num', '02 / 10');
  const kick = kicker('pyth-gl-kicker', '学习目标 · LEARNING GOALS');
  const title = titleNode('pyth-gl-title', '这节课，我们要弄懂四件事', 1100);
  const lead = t({
    id: 'pyth-gl-lead', name: '目标引导语', x: 122, y: 204, width: 700, height: 42, text: '学完本课，你将能够——',
    style: { fontSize: 22, fontWeight: 500, color: C.inkSoft, lineHeight: 1.4 },
  });

  const goalData = [
    { key: 'see', num: '01', title: '看得见', iconName: 'eye', accent: C.vermilion, tint: '#FBE6DE', body: '观察三边围成的正方形，\n发现面积之间的等量关系。' },
    { key: 'say', num: '02', title: '说得清', iconName: 'message', accent: C.teal, tint: '#DFF3F0', body: '认准斜边——直角所对的边，\n会用 a²+b²=c² 表示三边关系。' },
    { key: 'use', num: '03', title: '用得上', iconName: 'rocket', accent: C.goldDark, tint: '#FDF1D2', body: '已知两边求第三边，\n解决梯子、旗杆等实际问题。' },
    { key: 'prove', num: '04', title: '会验证', iconName: 'shield', accent: '#2F4370', tint: '#E4EAF6', body: '了解赵爽弦图与面积割补，\n明白定理为什么成立。' },
  ] as const;

  const cards = goalData.map((g, i) => {
    const id = `pyth-gl-card-${i + 1}`;
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '目标卡片底板', x: 0, y: 0, width: 402, height: 392, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
        icon({ id: `${id}-icon`, name: `目标图标 · ${g.title}`, x: 30, y: 30, width: 72, height: 72, icon: g.iconName, color: g.accent, strokeWidth: 2, background: { type: 'solid', color: g.tint }, radius: 20 }),
        t({ id: `${id}-num`, name: '目标序号', x: 268, y: 36, width: 104, height: 48, text: g.num, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#C9B99E', align: 'right', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-title`, name: '目标标题', x: 30, y: 130, width: 342, height: 58, text: g.title, style: { fontSize: 34, fontWeight: 700, color: C.ink, lineHeight: 1.3 } }),
        shape('rect', { id: `${id}-rule`, name: '强调短线', x: 30, y: 194, width: 48, height: 6, radius: 3, fill: { type: 'solid', color: g.accent } }),
        t({ id: `${id}-body`, name: '目标说明', x: 30, y: 220, width: 342, height: 142, text: g.body, style: { fontSize: 22, fontWeight: 400, color: C.inkSoft, lineHeight: 1.7, wrap: true } }),
      ],
      { id, name: `学习目标 ${g.num} · ${g.title}`, x: 120 + i * 426, y: 266, width: 402, height: 392 },
    );
  });

  // 定理成立的条件便签
  const note = group(
    [
      shape('roundRect', { id: 'pyth-gl-note-bg', name: '便签底板', x: 0, y: 0, width: 920, height: 180, radius: 24, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-gl-note-icon', name: '便签图标', x: 28, y: 26, width: 52, height: 52, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2, background: { type: 'solid', color: '#FBE6B8' }, radius: 15 }),
      t({ id: 'pyth-gl-note-title', name: '便签标题', x: 98, y: 24, width: 420, height: 50, text: '定理成立的条件', style: { fontSize: 28, fontWeight: 700, color: C.goldInk, lineHeight: 1.4 } }),
      t({ id: 'pyth-gl-note-text', name: '定理条件正文', x: 32, y: 80, width: 856, height: 90, text: '在 Rt△ABC 中，∠C = 90°，则 a² + b² = c²（a、b 为直角边，c 为斜边）。', style: { fontSize: 24, fontWeight: 500, color: '#56431D', lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'pyth-gl-note', name: '定理条件便签', x: 120, y: 684, width: 920, height: 180 },
  );

  // 使用小贴士：告诉新用户课件里哪些东西可以点
  const tips = group(
    [
      shape('roundRect', { id: 'pyth-gl-tips-bg', name: '贴士底板', x: 0, y: 0, width: 736, height: 180, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-gl-tips-icon', name: '贴士图标', x: 28, y: 26, width: 50, height: 50, icon: 'keyboard', color: C.tealDark, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 14 }),
      t({ id: 'pyth-gl-tips-title', name: '贴士标题', x: 94, y: 24, width: 360, height: 48, text: '使用小贴士', style: { fontSize: 26, fontWeight: 700, color: C.ink, lineHeight: 1.4 } }),
      t({ id: 'pyth-gl-tips-text', name: '贴士正文', x: 30, y: 82, width: 676, height: 86, text: '键盘 ←/→ 翻页、F 全屏、目录按钮跳页；\n遇到热点、翻转卡片、标签页、按钮都可以点一点。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, lineHeight: 1.6, wrap: true } }),
    ],
    { id: 'pyth-gl-tips', name: '使用小贴士卡片', x: 1064, y: 684, width: 736, height: 180 },
  );

  const back = btn({
    id: 'pyth-gl-back', name: '返回封面按钮', x: 120, y: 904, width: 220, height: 68, label: '返回封面', icon: 'arrowLeft', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.card, hoverBackground: '#F3EAD9', textColor: C.ink, fontSize: 24, fontWeight: 600, radius: 34, borderColor: '#C9B99E', borderWidth: 2, paddingX: 22 },
  });
  interact(back, 'click', [act.prev()]);
  const cta = ctaBtn('pyth-gl-cta', '进入探究', 364, 300);
  interact(cta, 'click', [act.goto('pyth-explore')]);
  const hint = t({
    id: 'pyth-gl-hint', name: '操作提示', x: 708, y: 922, width: 600, height: 36, text: '点击按钮进入探究一，或用键盘方向键翻页',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });
  const summaryBtn = softBtn({
    id: 'pyth-gl-summary', label: '直达课堂小结', x: 1536, y: 910, width: 264, height: 56,
    icon: 'book', tone: 'plain', fontSize: 20, radius: 28, name: '直达课堂小结按钮',
  });
  interact(summaryBtn, 'click', [act.goto('pyth-summary')]);

  add(p, kick, num, title, lead, ...cards, note, tips, back, cta, hint, summaryBtn);

  // 四个目标卡片依次上浮；返回与进入按钮同拍出现（withPrev），提示接续其后（afterPrev）
  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 70, duration: 600 }));
  animate(note, 'riseIn', { startMode: 'delay', delay: 520, duration: 580 });
  animate(tips, 'riseIn', { startMode: 'delay', delay: 580, duration: 580 });
  animate(back, 'riseIn', { startMode: 'delay', delay: 680, duration: 520 });
  animate(cta, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 30, duration: 520 });
  animate(summaryBtn, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 520 });

  richNotes(p, {
    minutes: 1.5,
    script: '请四位同学各读一条目标，圈出四个动词：看得见、说得清、用得上、会验证。强调：斜边是直角所对的边，也是最长边；勾股定理只适用于直角三角形，便签里的“在 Rt△ABC 中”不能丢。可顺手让学生试试方向键、F 键与目录按钮。读完点击「进入探究」；「返回封面」使用 gotoPage prev 动作，右下角「直达课堂小结」使用 gotoPage page 直接跳到第 8 页。【编辑提示】本页演示分组卡片、图标节点与 delay / withPrev / afterPrev 穿插入场。',
    goal: '明确本课四条学习目标，知道斜边的定义与勾股定理的适用条件。',
    points: [
      '四个动词：看得见、说得清、用得上、会验证，分别对应观察、表述、应用与证明。',
      '斜边是直角所对的边，也是三角形中最长的边；两条直角边夹着直角。',
      '定理只适用于直角三角形，书写时不能丢掉「在 Rt△ABC 中，∠C = 90°」。',
      '入门操作：方向键翻页、F 全屏、目录按钮跳页，热点、翻转卡片、标签页与按钮都可以点。',
    ],
    question: '在 Rt△ABC 中，∠C = 90°，斜边是哪一条边？它有什么特点？',
    answer: '斜边是直角所对的边 AB，也是三条边中最长的一条；两条直角边是 AC 与 BC。',
    operation: '请四位同学轮流朗读目标卡片；点击「进入探究」前往第 3 页，点击「返回封面」回到第 1 页，点击右下角「直达课堂小结」直接跳到第 8 页。编辑提示：本页演示分组卡片、图标节点与 delay / withPrev / afterPrev 穿插入场。',
    transition: '目标清楚了，下面进入探究一：在方格纸上数一数三个正方形的面积。',
    board: 'Rt△ABC，∠C = 90° ⇒ a² + b² = c²；斜边：直角所对、最长',
  });
  return p;
}

// ---------------------------------------------------------------- 03 探究一：面积秘密
function buildExplorePage(): Page {
  const p = page(
    'pyth-explore', '探究一：面积秘密',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'slideUp', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-ex-kicker', '探究一 · EXPLORE');
  const num = pageNum('pyth-ex-num', '03 / 10');
  const title = titleNode('pyth-ex-title', '直角边上的两个正方形，拼得出斜边上的正方形吗？', 1500);

  // 左侧几何图（分组内使用相对坐标，1 单位 = 46px）：3-4-5 直角三角形与三边正方形
  const sqA = squareBlock({ id: 'pyth-ex-sq-a', name: '正方形 a²（3×3）', x: 42, y: 198, size: 138, cells: 3, fill: C.vermilion, fillOpacity: 0.16, stroke: C.vermilion, gridColor: C.vermilion, gridOpacity: 0.34 });
  const sqB = squareBlock({ id: 'pyth-ex-sq-b', name: '正方形 b²（4×4）', x: 180, y: 336, size: 184, cells: 4, fill: C.gold, fillOpacity: 0.22, stroke: '#C8920F', gridColor: '#C8920F', gridOpacity: 0.44 });
  const sqC = squareBlock({ id: 'pyth-ex-sq-c', name: '正方形 c²（5×5）', x: 226, y: 60, size: 230, cells: 5, fill: C.teal, fillOpacity: 0.16, stroke: C.teal, gridColor: C.teal, gridOpacity: 0.38, rotation: 36.87 });

  const sideA = shape('line', { id: 'pyth-ex-side-a', name: '直角边 a 线段', x: 111, y: 257, width: 138, height: 20, rotation: 90, fill: { type: 'none' }, stroke: { color: C.ink, width: 7, opacity: 1 } });
  const sideB = shape('line', { id: 'pyth-ex-side-b', name: '直角边 b 线段', x: 180, y: 326, width: 184, height: 20, fill: { type: 'none' }, stroke: { color: C.ink, width: 7, opacity: 1 } });
  const sideC = shape('line', { id: 'pyth-ex-side-c', name: '斜边 c 线段', x: 157, y: 257, width: 230, height: 20, rotation: 36.87, fill: { type: 'none' }, stroke: { color: C.ink, width: 7, opacity: 1 } });

  const raH = shape('rect', { id: 'pyth-ex-ra-h', name: '直角标记横线', x: 180, y: 310, width: 24, height: 4, fill: { type: 'solid', color: C.ink, opacity: 0.82 } });
  const raV = shape('rect', { id: 'pyth-ex-ra-v', name: '直角标记竖线', x: 202, y: 312, width: 4, height: 24, fill: { type: 'solid', color: C.ink, opacity: 0.82 } });

  const labelA = t({ id: 'pyth-ex-label-a', name: '标签 · 直角边 a', x: 0, y: 342, width: 178, height: 40, text: '直角边 a = 3', style: { fontSize: 22, fontWeight: 700, color: C.vermilion, valign: 'middle', lineHeight: 1.3, wrap: false } });
  const labelB = t({ id: 'pyth-ex-label-b', name: '标签 · 直角边 b', x: 190, y: 526, width: 240, height: 40, text: '直角边 b = 4', style: { fontSize: 22, fontWeight: 700, color: '#A06C0A', valign: 'middle', lineHeight: 1.3, wrap: false } });
  const labelC = t({ id: 'pyth-ex-label-c', name: '标签 · 斜边 c', x: 384, y: 336, width: 210, height: 40, text: '斜边 c = 5', style: { fontSize: 22, fontWeight: 700, color: C.tealDark, valign: 'middle', lineHeight: 1.3, wrap: false } });

  // 三个热点：分别说明 a²=9、b²=16、c²=25 与 9+16=25
  const hsA = hotspot({
    id: 'pyth-ex-hs-a', name: '热点 · a² 面积', x: 89, y: 284, width: 44, height: 44, label: 'a² = 9', labelColor: C.ink, labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 340,
    tip: '直角边 a = 3，以它为边长的正方形面积是 a² = 3² = 9，图中可以数出 9 个小方格。',
  });
  const hsB = hotspot({
    id: 'pyth-ex-hs-b', name: '热点 · b² 面积', x: 250, y: 472, width: 44, height: 44, label: 'b² = 16', labelColor: C.ink, labelPosition: 'top', color: '#D79B11', pulse: true, tipWidth: 340,
    tip: '直角边 b = 4，以它为边长的正方形面积是 b² = 4² = 16，共 16 个小方格。',
  });
  const hsC = hotspot({
    id: 'pyth-ex-hs-c', name: '热点 · c² 面积', x: 348, y: 148, width: 44, height: 44, label: 'c² = 25', labelColor: C.ink, labelPosition: 'bottom', color: C.teal, pulse: true, tipWidth: 360,
    tip: '斜边 c = 5，以它为边长的正方形面积是 c² = 5² = 25。9 + 16 = 25：两直角边上的正方形面积之和，恰好等于斜边上的正方形面积。',
  });

  const diagram = group(
    [sqA, sqB, sqC, sideA, sideB, sideC, raH, raV, labelA, labelB, labelC, hsA, hsB, hsC],
    { id: 'pyth-ex-diagram', name: '直角三角形与三个正方形', x: 120, y: 224, width: 600, height: 570 },
  );

  // 数格子小贴士卡片（带悬停上浮片段）
  const tipCard = group(
    [
      shape('roundRect', { id: 'pyth-ex-tip-bg', name: '贴士底板', x: 0, y: 0, width: 600, height: 68, radius: 18, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'pyth-ex-tip-icon', name: '贴士图标', x: 16, y: 16, width: 36, height: 36, icon: 'lightbulb', color: C.goldDark, strokeWidth: 2.2 }),
      t({ id: 'pyth-ex-tip-text', name: '贴士正文', x: 62, y: 12, width: 524, height: 44, text: '每格记 1：a² = 9 格，b² = 16 格，c² = 25 格。', style: { fontSize: 20, fontWeight: 500, color: '#56431D', valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'pyth-ex-tip', name: '数格子小贴士卡片', x: 120, y: 806, width: 600, height: 68 },
  );

  // 右侧：柱状图对比三个正方形面积
  const chartNode = chart({
    id: 'pyth-ex-chart', name: '正方形面积对比柱状图', x: 744, y: 224, width: 720, height: 372,
    chartType: 'bar', title: '正方形面积对比', categories: ['a² (3×3)', 'b² (4×4)', 'c² (5×5)'],
    series: [{ name: '正方形面积（平方单位）', values: [9, 16, 25], color: C.vermilion }],
    options: {
      showLegend: false, showValues: true, showGrid: true, showAxis: true, yMin: 0, yMax: 30, smooth: false,
      valuePrefix: '', valueSuffix: '', fontSize: 18, titleSize: 26, titleColor: C.ink, textColor: C.inkSoft,
      axisColor: '#B9AC93', gridColor: '#E9DFCC', barRadius: 10, background: C.card, radius: 24, padding: 26, legendPosition: 'top',
    },
    shadow: cardShadow,
  });

  // 环形图：9、16、25 在总面积 50 中的占比（18% / 32% / 50%）
  const donutChart = chart({
    id: 'pyth-ex-donut', name: '三个正方形面积占比环形图', x: 1488, y: 224, width: 312, height: 372,
    chartType: 'donut', title: '面积占比', categories: ['a²', 'b²', 'c²'],
    series: [{ name: '面积（格）', values: [9, 16, 25], color: C.teal }],
    options: {
      palette: [C.vermilion, C.gold, C.teal],
      showLegend: true, showValues: true, showGrid: false, showAxis: false, smooth: false,
      valuePrefix: '', valueSuffix: '', fontSize: 14, titleSize: 22, titleColor: C.ink, textColor: C.inkSoft,
      axisColor: '#B9AC93', gridColor: '#E9DFCC', barRadius: 8, donutInner: 0.62, background: C.card, radius: 24, padding: 18, legendPosition: 'bottom',
    },
    shadow: cardShadow,
  });

  // 探究进度：自定义关键帧片段手动从 0 填充到 1
  const progressLabel = t({
    id: 'pyth-ex-progress-label', name: '进度标题', x: 744, y: 610, width: 420, height: 38, text: '探究进度 · 数格子找关系',
    style: { fontSize: 21, fontWeight: 600, color: C.ink, valign: 'middle', lineHeight: 1.4 },
  });
  const progressNode = progress({
    id: 'pyth-ex-progress', name: '探究进度', x: 744, y: 652, width: 540, height: 32, value: 100, orientation: 'horizontal',
    trackColor: C.track, fillColor: C.teal, fillColor2: C.tealLight, radius: 16, showLabel: true, labelColor: C.ink, fontSize: 20, labelPosition: 'right',
  });
  const progressClip = createBlankClip();
  progressClip.name = '探究进度填充';
  progressClip.trigger = 'manual';
  progressClip.startMode = 'delay';
  progressClip.delay = 0;
  progressClip.duration = 1600;
  progressClip.easing = 'easeInOutCubic';
  progressClip.repeat = 0;
  progressClip.yoyo = false;
  progressClip.keyframes = [{ time: 0, props: { progress: 0 } }, { time: 1, props: { progress: 1 } }];
  progressNode.animations.push(progressClip);

  const replayBtn = softBtn({ id: 'pyth-ex-replay', label: '重播进度动画', x: 1308, y: 622, width: 206, height: 50, icon: 'refresh', tone: 'teal', fontSize: 20, radius: 14 });
  interact(replayBtn, 'click', [act.play('pyth-ex-progress', progressClip.id)]);
  const toggleBtn = softBtn({ id: 'pyth-ex-toggle', label: '显示 / 隐藏推导', x: 1534, y: 622, width: 266, height: 50, icon: 'layers', tone: 'ink', fontSize: 20, radius: 14 });
  interact(toggleBtn, 'click', [act.toggle('pyth-ex-conclusion', 'rise')]);

  // 隐藏的探究结论卡片：由“显示 / 隐藏推导”按钮切换
  const fStyle = { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, valign: 'middle' as const, lineHeight: 1.1, wrap: false };
  const conclusion = group(
    [
      shape('roundRect', { id: 'pyth-ex-conclusion-bg', name: '结论卡片底板', x: 0, y: 0, width: 1056, height: 180, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: '#E7C7A2', width: 2 }, shadow: cardShadow }),
      shape('rect', { id: 'pyth-ex-conclusion-bar', name: '结论强调条', x: 26, y: 28, width: 6, height: 124, radius: 3, fill: { type: 'solid', color: C.vermilion } }),
      t({ id: 'pyth-ex-conclusion-a', name: '结论 a²', x: 52, y: 22, width: 100, height: 80, text: 'a²', style: { ...fStyle, color: C.vermilion } }),
      t({ id: 'pyth-ex-conclusion-plus', name: '结论加号', x: 152, y: 26, width: 44, height: 72, text: '+', style: { ...fStyle, fontWeight: 600, color: C.inkSoft, align: 'center' } }),
      t({ id: 'pyth-ex-conclusion-b', name: '结论 b²', x: 198, y: 22, width: 100, height: 80, text: 'b²', style: { ...fStyle, color: C.goldDark } }),
      t({ id: 'pyth-ex-conclusion-eq', name: '结论等号', x: 300, y: 26, width: 46, height: 72, text: '=', style: { ...fStyle, fontWeight: 600, color: C.inkSoft, align: 'center' } }),
      t({ id: 'pyth-ex-conclusion-c', name: '结论 c²', x: 348, y: 22, width: 108, height: 80, text: 'c²', style: { ...fStyle, color: C.teal } }),
      t({ id: 'pyth-ex-conclusion-sub', name: '结论数值验证', x: 54, y: 112, width: 470, height: 42, text: '3² + 4² = 5²，也就是 9 + 16 = 25', style: { fontSize: 23, fontWeight: 600, color: C.inkSoft, valign: 'middle', lineHeight: 1.4, wrap: false } }),
      t({ id: 'pyth-ex-conclusion-desc', name: '结论说明', x: 548, y: 24, width: 480, height: 88, text: '两直角边上的正方形面积之和，恰好等于斜边上的正方形面积。', style: { fontSize: 23, fontWeight: 500, color: C.ink, lineHeight: 1.65, wrap: true } }),
      t({ id: 'pyth-ex-conclusion-note', name: '结论追问', x: 548, y: 120, width: 480, height: 38, text: '由此猜想：a² + b² = c²。', style: { fontSize: 21, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ex-conclusion', name: '探究结论推导卡片', x: 744, y: 696, width: 1056, height: 180, visible: false },
  );

  const cta = ctaBtn('pyth-ex-cta', '为什么一定成立？', 120, 340);
  interact(cta, 'click', [act.goto('pyth-proof')]);
  // 页面离开事件：记录已完成探究一，供第 4 页 pageEnter 条件读取
  interact(p, 'pageLeave', [act.setVar('explore_done', 'yes')]);
  const hint = t({
    id: 'pyth-ex-hint', name: '操作提示', x: 490, y: 922, width: 760, height: 36, text: '先点热点看面积，再用按钮验证 9 + 16 = 25',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });

  add(p, kick, num, title, diagram, tipCard, chartNode, donutChart, progressLabel, progressNode, replayBtn, toggleBtn, conclusion, cta, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70 });
  animate(diagram, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 620 });
  animate(chartNode, 'chartReveal', { startMode: 'delay', delay: 220, duration: 1100 });
  animate(donutChart, 'chartReveal', { startMode: 'delay', delay: 300, duration: 1100 });
  animate(progressLabel, 'fadeIn', { startMode: 'delay', delay: 420 });
  animate(progressNode, 'fadeIn', { startMode: 'delay', delay: 460, duration: 520 });
  animate(replayBtn, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(toggleBtn, 'riseIn', { startMode: 'delay', delay: 560, duration: 520 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 640, duration: 560 });
  animate(tipCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 720, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780, duration: 520 });
  [hsA, hsB, hsC].forEach((item) => animate(item, 'pop', { trigger: 'click', duration: 520 }));

  richNotes(p, {
    minutes: 4,
    script: '看图：直角边 a = 3、b = 4，斜边 c = 5，三个正方形方格数为 9、16、25。依次点击三个热点核对 a² = 9、b² = 16、c² = 25（点击时触发 pop 反馈），并说明 9 + 16 = 25。看柱状图与右侧环形图：三个面积合计 50 格，占比分别为 18%、32%、50%，斜边正方形正好占一半。追问：这是巧合吗？点击「显示 / 隐藏推导」展开结论卡片，点击「重播进度动画」看进度从 0 填到 100%。最后追问“换一个直角三角形还成立吗？”，点击「为什么一定成立？」。本页 pageLeave 会写入 explore_done = yes，第 4 页据此展示接续提示。【编辑提示】本页演示柱状图与环形图 chartReveal、进度条手动关键帧片段、热点气泡、隐藏分组 toggle + rise 与悬停 hoverLift、页面级 pageLeave；进度条自定义片段可在属性面板预览。',
    goal: '通过数方格发现 a² + b² = c² 的面积模型，会读取柱状图与环形图比较面积，并提出“是否普遍成立”的问题。',
    points: [
      '直角边 a = 3、b = 4，斜边 c = 5，三个正方形分别有 9、16、25 个小方格。',
      '9 + 16 = 25，两直角边上的正方形面积之和等于斜边上的正方形面积。',
      '柱状图对比 9、16、25；环形图显示三块面积合计 50 格，占比 18%、32%、50%，斜边正方形占一半。',
      '“换一个直角三角形还成立吗？”需要证明回答；离开本页会写入 explore_done = yes，第 4 页据此显示接续提示。',
    ],
    question: '观察柱状图与环形图，两个小正方形面积之和与大正方形面积有什么关系？这只是 3-4-5 的巧合吗？',
    answer: '9 + 16 = 25，两个小正方形面积之和等于大正方形面积；换一个直角三角形仍成立，需要用证明说明。',
    operation: '依次点击三个热点查看 a²、b²、c² 的面积说明；点击「显示 / 隐藏推导」切换结论卡片；点击「重播进度动画」观看进度条从 0 填到 100%；最后点击「为什么一定成立？」进入第 4 页。编辑提示：本页演示柱状图与环形图 chartReveal、进度条手动关键帧片段、热点气泡、隐藏分组 toggle + rise 与悬停 hoverLift、页面级 pageLeave；进度条自定义片段可在属性面板预览。',
    transition: '猜想有了，为什么任意直角三角形都成立？我们进入探究二，看赵爽弦图的证法。',
    board: 'a² = 9，b² = 16，c² = 25；9 + 16 = 25，猜想 a² + b² = c²',
  });
  return p;
}

// ---------------------------------------------------------------- 04 探究二：证明思路
function buildProofPage(): Page {
  const p = page(
    'pyth-proof', '探究二：证明思路',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'zoom', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-pr-kicker', '探究二 · PROVE');
  const num = pageNum('pyth-pr-num', '04 / 10');
  const title = titleNode('pyth-pr-title', '为什么一定是 a² + b² = c²？', 1300);
  const keyHint = t({
    id: 'pyth-pr-keyhint', name: '按键提示', x: 1210, y: 82, width: 390, height: 36, text: '按 H 键显示 / 隐藏证明关键三步',
    style: { fontSize: 20, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 左侧赵爽弦图：图片节点使用自定义 3 关键帧片段缓慢往复摆动
  const zhao = img({
    id: 'pyth-pr-zhaoshuang', name: '赵爽弦图', alt: '赵爽弦图：四个全等直角三角形围成一个大正方形，中间留出边长为斜边 c 的小正方形', x: 20, y: 20, width: 560, height: 560, assetId: 'asset-zhaoshuang', fit: 'contain', radius: 16,
    border: { color: '#FFFFFF', width: 0 }, shadow: { enabled: true, color: '#3A2A12', blur: 22, offsetX: 0, offsetY: 10, opacity: 0.14 },
  });
  const swayClip = createBlankClip();
  swayClip.name = '弦图轻摆';
  swayClip.trigger = 'enter';
  swayClip.startMode = 'delay';
  swayClip.delay = 420;
  swayClip.duration = 3600;
  swayClip.easing = 'easeInOutSine';
  swayClip.repeat = -1;
  swayClip.yoyo = false;
  swayClip.keyframes = [
    { time: 0, props: { rotation: -1.5 } },
    { time: 0.5, props: { rotation: 1.5 } },
    { time: 1, props: { rotation: -1.5 } },
  ];
  zhao.animations.push(swayClip);
  const caption = t({
    id: 'pyth-pr-caption', name: '图注', x: 20, y: 572, width: 560, height: 38, text: '赵爽弦图（三国·赵爽）',
    style: { fontSize: 21, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const figure = group(
    [
      shape('roundRect', { id: 'pyth-pr-figure-bg', name: '图卡底板', x: 0, y: 0, width: 600, height: 630, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      zhao,
      caption,
    ],
    { id: 'pyth-pr-figure', name: '赵爽弦图卡片', x: 120, y: 230, width: 600, height: 630 },
  );

  // 三种证明思路：标签页
  const proofTabs = tabs({
    id: 'pyth-pr-tabs', name: '三种证明思路', x: 760, y: 230, width: 1040, height: 384, layout: 'top', activeIndex: 0,
    items: [
      {
        id: 'pyth-pr-tab-1', label: '赵爽弦图', icon: 'grid', title: '赵爽弦图：四个全等三角形拼出大正方形',
        body: '4 个全等直角三角形拼成边长为 c 的大正方形，中间留出边长为 (b − a) 的小正方形：\nc² = 4 × ½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²。\n所以 a² + b² = c²。',
      },
      {
        id: 'pyth-pr-tab-2', label: '总统证法', icon: 'layers', title: '总统证法（梯形法）：两个全等直角三角形与一个等腰直角三角形拼成梯形',
        body: '两个全等直角三角形（直角边 a、b，斜边 c）与一个腰长为 c 的等腰直角三角形拼成梯形：\n梯形上底 a、下底 b、高 a + b，面积 ½(a + b)(a + b) = 2 × ½ab + ½c²\n展开得 a² + 2ab + b² = 2ab + c²，化简得 a² + b² = c²。\n这是美国总统加菲尔德给出的证法。',
      },
      {
        id: 'pyth-pr-tab-3', label: '面积割补', icon: 'edit', title: '面积割补（网格法）：方格纸上数格子',
        body: '在方格纸上以直角三角形三边向外作正方形，通过剪拼、平移把两个小正方形补成大正方形：\n当直角边为 3、4 时，3-4-5 的情形有 9 + 16 = 25；\n对任意直角三角形，两直角边上的正方形面积之和总等于斜边上的正方形面积。',
      },
    ],
    style: {
      accent: C.vermilion, cardBg: C.card, cardBorder: C.line, tabBg: '#EFE6D4', activeTabColor: '#B5401C', tabColor: C.inkSoft,
      titleColor: C.ink, bodyColor: '#3E4B66', tabRadius: 12, cardRadius: 22, fontSize: 21, titleSize: 30, tabSize: 20,
    },
    shadow: cardShadow,
  });

  // 数字滚动：400+ 种证明方法
  const counter = t({
    id: 'pyth-pr-counter', name: '证明方法数字', x: 760, y: 622, width: 300, height: 104, text: '400+',
    counter: { from: 0, to: 400, decimals: 0, separator: false, prefix: '', suffix: '+' },
    style: { fontFamily: SERIF_FONT, fontSize: 82, fontWeight: 800, color: C.vermilion, lineHeight: 1.15, valign: 'middle', wrap: false },
  });
  const counterLabel = t({ id: 'pyth-pr-counter-label', name: '证明方法标题', x: 762, y: 730, width: 280, height: 46, text: '种证明方法', style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.4 } });
  const counterDesc = t({
    id: 'pyth-pr-counter-desc', name: '证明方法说明', x: 760, y: 780, width: 280, height: 74, text: '目前已知的勾股定理证明方法\n超过 400 种。',
    style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, lineHeight: 1.6, wrap: true },
  });

  // 翻转卡片：勾股定理的名字
  const nameFlip = flip({
    id: 'pyth-pr-name-flip', name: '小知识：勾股定理的名字', x: 1060, y: 630, width: 424, height: 254, radius: 24, titleSize: 24, bodySize: 20, hint: '点击翻转', shadow: cardShadow,
    front: {
      title: '小知识：勾股定理的名字', body: '它还有别的名字吗？\n点击卡片翻面看看。',
      background: C.card, color: C.ink, accent: C.vermilion,
    },
    back: {
      title: '商高定理 · 毕达哥拉斯定理', body: '商高定理 / 毕达哥拉斯定理\n《周髀算经》「勾三股四弦五」',
      background: C.ink, color: C.onDark, accent: C.gold,
    },
  });

  // 隐藏的「证明关键三步」提示卡：按 H 键切换
  const steps = group(
    [
      shape('roundRect', { id: 'pyth-pr-steps-bg', name: '步骤卡片底板', x: 0, y: 0, width: 296, height: 268, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-pr-steps-title', name: '步骤标题', x: 22, y: 12, width: 252, height: 42, text: '证明关键三步', style: { fontSize: 23, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.4 } }),
      t({ id: 'pyth-pr-steps-1', name: '步骤一', x: 22, y: 54, width: 252, height: 56, text: '① 拼图：4 个全等直角三角形\n拼出大正方形。', style: { fontSize: 16, fontWeight: 500, color: '#56431D', lineHeight: 1.5, wrap: true } }),
      t({ id: 'pyth-pr-steps-2', name: '步骤二', x: 22, y: 114, width: 252, height: 56, text: '② 等面积：同一大正方形\n用两种算法表示面积。', style: { fontSize: 16, fontWeight: 500, color: '#56431D', lineHeight: 1.5, wrap: true } }),
      t({ id: 'pyth-pr-steps-3', name: '步骤三', x: 22, y: 174, width: 252, height: 56, text: '③ 化简：消去 2ab，得到\na² + b² = c²。', style: { fontSize: 16, fontWeight: 500, color: '#56431D', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'pyth-pr-steps', name: '证明关键三步提示卡', x: 1504, y: 620, width: 296, height: 268, visible: false },
  );

  // 接续提示：第 3 页 pageLeave 写入 explore_done，本页 pageEnter 按条件淡入显示
  const continueBadge = group(
    [
      shape('roundRect', { id: 'pyth-pr-continue-bg', name: '接续徽章底板', x: 0, y: 0, width: 380, height: 48, radius: 24, fill: { type: 'solid', color: '#DFF3F0' }, stroke: { color: '#A9DAD4', width: 1.5 } }),
      icon({ id: 'pyth-pr-continue-icon', name: '接续徽章图标', x: 16, y: 12, width: 24, height: 24, icon: 'check', color: C.tealDark, strokeWidth: 2.4 }),
      t({ id: 'pyth-pr-continue-text', name: '接续徽章文字', x: 50, y: 6, width: 314, height: 36, text: '从探究一继续：9 + 16 = 25', style: { fontSize: 19, fontWeight: 600, color: '#145A52', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-pr-continue', name: '来自探究一的接续提示（按条件显示）', x: 1420, y: 916, width: 380, height: 48, visible: false },
  );

  const cta = ctaBtn('pyth-pr-cta', '用一用', 120, 280);
  interact(cta, 'click', [act.goto('pyth-apply')]);
  const hint = t({
    id: 'pyth-pr-hint', name: '操作提示', x: 424, y: 922, width: 620, height: 36, text: '切换标签页看三种证明，按 H 键显示证明关键三步',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });

  add(p, kick, num, title, keyHint, figure, proofTabs, counter, counterLabel, counterDesc, nameFlip, steps, cta, hint, continueBadge);

  // 页面级按键交互：按 H 切换隐藏的「证明关键三步」卡片（右侧滑入 / 滑出）
  interact(p, 'keyDown', [act.toggle('pyth-pr-steps', 'slideRight')], { key: 'h' });
  // 页面进入条件：若从探究一离开（explore_done = yes），显示接续提示
  interact(p, 'pageEnter', [act.show('pyth-pr-continue', 'fade')], { condition: when('explore_done', 'eq', 'yes') });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70 });
  animate(keyHint, 'fadeIn', { startMode: 'delay', delay: 140 });
  animate(figure, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 620 });
  animate(proofTabs, 'slideInRight', { startMode: 'delay', delay: 300, duration: 620 });
  animate(counter, 'counterUp', { startMode: 'delay', delay: 520, duration: 1500 });
  animate(counterLabel, 'fadeIn', { startMode: 'delay', delay: 600, duration: 520 });
  animate(counterDesc, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 520 });
  animate(nameFlip, 'riseIn', { startMode: 'delay', delay: 660, duration: 560 });
  animate(nameFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 760, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 820, duration: 520 });

  richNotes(p, {
    minutes: 5,
    script: '看左侧赵爽弦图：大正方形边长 c、面积 c²，由 4 个全等直角三角形与边长为 (b − a) 的小正方形拼成，故 c² = 4 × ½ab + (b − a)² = a² + b²。依次点击三个标签页：赵爽弦图、总统证法（梯形法）、面积割补（网格法），归纳“拼图 → 等面积 → 化简”。数字滚动显示 400+ 种证明；按 H 键显示或隐藏「证明关键三步」；点击翻转卡片查看商高定理与《周髀算经》“勾三股四弦五”。从第 3 页进入时，页面级 pageEnter 读取 explore_done 条件并在右下角淡入接续提示。【编辑提示】本页演示 tabs、counterUp、flipCard、图片 3 关键帧自定义循环片段、页面级 pageEnter 条件与 keyDown 交互（slideRight 显隐）。',
    goal: '理解赵爽弦图、总统证法与面积割补三种证明思路，掌握“拼图 → 等面积 → 化简”的证明思想。',
    points: [
      '赵爽弦图：c² = 4 × ½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²。',
      '总统证法（梯形法）：½(a + b)² = 2 × ½ab + ½c²，化简同样得到 a² + b² = c²。',
      '面积割补（网格法）通过剪拼与平移，把两个小正方形补成斜边上的大正方形。',
      '三种证法共同套路：拼图 → 等面积 → 化简；按 H 键可切换「证明关键三步」，pageEnter 按 explore_done 条件显示接续提示。',
    ],
    question: '赵爽弦图中的大正方形面积，可以用哪两种方式表示？怎样化简出 a² + b² = c²？',
    answer: '一是整体计算 c²；二是四个全等直角三角形面积 4 × ½ab 加上中间小正方形面积 (b − a)²。两者相等：c² = 2ab + b² − 2ab + a² = a² + b²。',
    operation: '依次点击三个标签页查看赵爽弦图、总统证法与面积割补；按 H 键切换「证明关键三步」卡片；点击翻转卡片查看商高定理与《周髀算经》。编辑提示：本页演示 tabs、counterUp、flipCard、图片 3 关键帧自定义循环片段、页面级 pageEnter 条件与 keyDown 交互（slideRight 显隐）。',
    transition: '定理已经验证，接下来把它用到实际问题里，并认识常见勾股数。',
    board: 'c² = 4 × ½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²',
  });
  return p;
}

// ---------------------------------------------------------------- 05 应用与勾股数
function buildApplyPage(): Page {
  const p = page(
    'pyth-apply', '应用与勾股数',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'push', duration: 500, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-ap-kicker', '学以致用 · APPLY');
  const num = pageNum('pyth-ap-num', '05 / 10');
  const title = titleNode('pyth-ap-title', '常见勾股数与生活中的直角三角形', 1400);

  // 常见勾股数表格
  const tableNode = table({
    id: 'pyth-ap-table', name: '常见勾股数表格', x: 120, y: 228, width: 760, height: 300,
    columns: ['勾 a', '股 b', '弦 c', '验证'],
    rows: [
      ['3', '4', '5', '9+16=25'],
      ['6', '8', '10', '36+64=100'],
      ['5', '12', '13', '25+144=169'],
      ['8', '15', '17', '64+225=289'],
      ['7', '24', '25', '49+576=625'],
    ],
    columnWeights: [0.8, 0.8, 0.8, 2.2],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: C.cardAlt, borderColor: C.line, borderWidth: 1,
      textColor: C.ink, fontSize: 20, headerFontSize: 20, paddingX: 18, rowHeight: 50, headerHeight: 54, radius: 20, align: 'center',
    },
    shadow: cardShadow,
  });
  const tableCaption = t({
    id: 'pyth-ap-table-caption', name: '表格说明', x: 122, y: 538, width: 760, height: 36,
    text: '勾股数：满足 a² + b² = c² 的三个正整数；同乘一个正整数仍成立。',
    style: { fontSize: 20, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 },
  });

  // 折线图：a = 3 时，c 随 b 的变化
  const lineChart = chart({
    id: 'pyth-ap-chart', name: '斜边 c 随 b 变化折线图', x: 916, y: 228, width: 884, height: 326,
    chartType: 'line', title: '当直角边 a = 3 时，斜边 c 随 b 的变化',
    categories: ['b=1', 'b=2', 'b=3', 'b=4', 'b=5', 'b=6', 'b=7', 'b=8'],
    series: [{ name: '斜边 c', values: [3.2, 3.6, 4.2, 5, 5.8, 6.7, 7.6, 8.5], color: C.teal }],
    options: {
      showLegend: false, showValues: true, showGrid: true, showAxis: true, yMin: 0, yMax: 10, smooth: true,
      valuePrefix: '', valueSuffix: '', fontSize: 17, titleSize: 24, titleColor: C.ink, textColor: C.inkSoft,
      axisColor: '#B9AC93', gridColor: '#E9DFCC', barRadius: 8, background: C.card, radius: 24, padding: 24, legendPosition: 'top',
    },
    shadow: cardShadow,
  });
  const chartNote = t({
    id: 'pyth-ap-chart-note', name: '折线图结论', x: 920, y: 560, width: 640, height: 38,
    text: 'c = √(3² + b²)：b 越大，c 的增长越来越快。',
    style: { fontSize: 20, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.4 },
  });

  // 两张翻转卡片：梯子问题与旗杆问题
  const ladderFlip = flip({
    id: 'pyth-ap-ladder', name: '翻转卡片 · 梯子问题', x: 120, y: 604, width: 828, height: 276, radius: 24, titleSize: 30, bodySize: 22, hint: '点击卡片翻面看解答', shadow: cardShadow,
    front: {
      title: '梯子问题',
      body: '一架 2.5 m 长的梯子斜靠在墙上，底端离墙 0.7 m，梯子顶端离地面多高？',
      background: C.card, color: C.ink, accent: C.vermilion,
    },
    back: {
      title: '梯子问题 · 解答',
      body: '设顶端离地 h m：h² + 0.7² = 2.5²，h² = 6.25 − 0.49 = 5.76，\nh = 2.4 m。（梯子长 2.5 m 是斜边）',
      background: C.ink, color: C.onDark, accent: C.gold,
    },
  });
  const flagFlip = flip({
    id: 'pyth-ap-flag', name: '翻转卡片 · 旗杆问题', x: 972, y: 604, width: 828, height: 276, radius: 24, titleSize: 30, bodySize: 22, hint: '点击卡片翻面看解答', shadow: cardShadow,
    front: {
      title: '旗杆问题',
      body: '旗杆在离地 3 m 处折断，杆顶落在离杆脚 4 m 处，旗杆原来多高？',
      background: C.card, color: C.ink, accent: C.teal,
    },
    back: {
      title: '旗杆问题 · 解答',
      body: '折断部分为斜边：√(3² + 4²) = 5 m；\n原高 = 3 + 5 = 8 m，别忘了加上未断的 3 m！',
      background: C.tealDark, color: C.onDark, accent: C.gold,
    },
  });

  const cta = ctaBtn('pyth-ap-cta', '随堂测验', 120, 300);
  interact(cta, 'click', [act.goto('pyth-quiz')]);
  const hint = t({
    id: 'pyth-ap-hint', name: '操作提示', x: 444, y: 922, width: 760, height: 36, text: '先自己算一算，再翻卡片核对；难点是分清斜边',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });

  add(p, kick, num, title, tableNode, tableCaption, lineChart, chartNote, ladderFlip, flagFlip, cta, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70 });
  animate(tableNode, 'slideInLeft', { startMode: 'delay', delay: 140, duration: 600 });
  animate(tableCaption, 'fadeIn', { startMode: 'delay', delay: 320, duration: 520 });
  animate(lineChart, 'chartReveal', { startMode: 'delay', delay: 200, duration: 1100 });
  animate(chartNote, 'fadeIn', { startMode: 'delay', delay: 420, duration: 520 });
  animate(ladderFlip, 'riseIn', { startMode: 'delay', delay: 380, duration: 600 });
  animate(flagFlip, 'riseIn', { startMode: 'withPrev', delay: 0, duration: 600 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 620, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 680, duration: 520 });

  richNotes(p, {
    minutes: 4,
    script: '先读表：3、4、5；6、8、10；5、12、13；8、15、17；7、24、25，并验证最后一列等式；强调勾股数须为三个正整数，同乘一个正整数仍成立。看折线图：a = 3 固定，b 从 1 增到 8 时 c 从约 3.2 增到 8.5，曲线越来越陡，增长越来越快。再完成两道应用题：梯子长 2.5 m 是斜边，h = 2.4 m；旗杆折断部分为斜边，√(3² + 4²) = 5 m，原高 = 3 + 5 = 8 m。先独立计算，再点击翻转卡片核对。【编辑提示】本页演示表格、折线图、翻转卡片及 withPrev 同时入场。',
    goal: '认识常见勾股数，会用勾股定理解决梯子与旗杆两类实际问题，分清哪条边是斜边。',
    points: [
      '常见勾股数：3,4,5；6,8,10；5,12,13；8,15,17；7,24,25。三个数须为正整数，同乘一个正整数仍成立。',
      '折线图：a = 3 固定，b 从 1 增到 8 时 c 从约 3.2 增到 8.5，曲线越来越陡，增长越来越快。',
      '梯子问题：2.5 m 梯子是斜边，h² + 0.7² = 2.5²，h = 2.4 m。',
      '旗杆问题：折断部分是斜边 √(3² + 4²) = 5 m，原高 = 3 + 5 = 8 m，别漏掉未断的 3 m。',
    ],
    question: '梯子问题中 2.5 m 和 0.7 m 分别对应直角三角形的哪条边？旗杆问题最后为什么还要再加 3 m？',
    answer: '梯子长 2.5 m 是斜边，墙脚距离 0.7 m 是直角边，顶端高度 h 是另一直角边，所以 h = √(2.5² − 0.7²) = 2.4 m；旗杆折断部分只是斜边 5 m，原高还要加上未折断的 3 m，等于 8 m。',
    operation: '先读勾股数表并口算最后一列验证；再看折线图观察 c 随 b 的变化；独立计算两道应用题后，点击翻转卡片核对答案。编辑提示：本页演示表格、折线图、翻转卡片及 withPrev 同时入场。',
    transition: '方法掌握了，我们用 4 分钟做一次随堂小测，检查是否找准斜边。',
    board: '梯子：h = √(2.5² − 0.7²) = 2.4 m；旗杆：原高 = 3 + √(3² + 4²) = 8 m',
  });
  return p;
}

// ---------------------------------------------------------------- 06 随堂测验
function buildQuizPage(): Page {
  const p = page(
    'pyth-quiz', '随堂测验',
    { type: 'gradient', color: '#F6F0E2', color2: '#EAE0CC', angle: 155 },
    { type: 'slideRight', duration: 480, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-qz-kicker', '随堂测验 · QUICK CHECK');
  const num = pageNum('pyth-qz-num', '06 / 10');
  const title = titleNode('pyth-qz-title', '随堂小测：找准斜边，用对公式', 1200);

  // 隐藏徽章：进入本页时若条件成立则自动点亮
  const badge = group(
    [
      shape('roundRect', { id: 'pyth-qz-badge-bg', name: '徽章底板', x: 0, y: 0, width: 260, height: 48, radius: 24, fill: { type: 'solid', color: C.teal } }),
      icon({ id: 'pyth-qz-badge-icon', name: '徽章图标', x: 16, y: 10, width: 28, height: 28, icon: 'check', color: C.onDark, strokeWidth: 2.6 }),
      t({ id: 'pyth-qz-badge-text', name: '徽章文字', x: 52, y: 6, width: 194, height: 36, text: '已完成随堂测验', style: { fontSize: 21, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-qz-badge', name: '已完成随堂测验徽章', x: 1340, y: 84, width: 260, height: 48, visible: false },
  );

  // 主选择题：即时判题，写入变量 quiz_score
  const quizNode = quiz({
    id: 'pyth-qz-quiz', name: '勾股定理随堂选择题', x: 120, y: 240, width: 1080, height: 640,
    prefix: '随堂测验 · 第 1 题',
    question: '在 Rt△ABC 中，∠C = 90°，AC = 6，BC = 8，那么斜边 AB 的长是多少？',
    options: [
      { id: 'pyth-qz-opt-a', text: '6', correct: false },
      { id: 'pyth-qz-opt-b', text: '8', correct: false },
      { id: 'pyth-qz-opt-c', text: '10', correct: true },
      { id: 'pyth-qz-opt-d', text: '14', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '∠C = 90°，所以直角所对的 AB 是斜边。AB² = AC² + BC² = 36 + 64 = 100，得 AB = 10。注意不能把两条直角边直接相加！',
    correctText: '回答正确！AB = 10，斜边找对了。',
    wrongText: '再想一想：∠C 所对的边才是斜边，先算平方和再开方。',
    style: {
      questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: C.cardAlt, optionHoverBg: '#EDE2CC',
      accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 21, questionSize: 34, radius: 22,
    },
    shadow: cardShadow,
  });

  // 右侧解题便签、倒计时与计分演示
  const tips = group(
    [
      shape('roundRect', { id: 'pyth-qz-tips-bg', name: '便签底板', x: 0, y: 0, width: 560, height: 272, radius: 26, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-qz-tips-icon', name: '便签图标', x: 32, y: 30, width: 54, height: 54, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2, background: { type: 'solid', color: '#FBE6B8' }, radius: 16 }),
      t({ id: 'pyth-qz-tips-title', name: '便签标题', x: 104, y: 32, width: 400, height: 48, text: '解题两步走', style: { fontSize: 28, fontWeight: 700, color: C.goldInk, lineHeight: 1.4 } }),
      t({ id: 'pyth-qz-tips-text', name: '便签正文', x: 34, y: 106, width: 492, height: 150, text: '① 先找斜边——最长边、直角所对的边；\n② 再套公式——两直角边平方和等于斜边平方，\n开方取正数。', style: { fontSize: 22, fontWeight: 400, color: '#56431D', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'pyth-qz-tips', name: '解题两步走便签', x: 1240, y: 240, width: 560, height: 272 },
  );

  const quizTimer = timer({
    id: 'pyth-qz-timer', name: '课堂作答倒计时', x: 1240, y: 530, width: 560, height: 150,
    mode: 'countdown', duration: 60, autoStart: false, showControls: true, finishedText: '时间到！请先独立作答',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.vermilion, fontSize: 44, radius: 24 },
    shadow: cardShadow,
  });

  // 计分演示卡：把变量 quiz_score 设为 1，并演示 badge 的显示
  const recordBtn = softBtn({ id: 'pyth-qz-record', label: '答对记 1 分', x: 24, y: 132, width: 196, height: 44, icon: 'check', tone: 'teal', fontSize: 19 });
  interact(recordBtn, 'click', [act.setVar('quiz_score', '1'), act.show('pyth-qz-badge', 'pop')]);
  const scoreCard = group(
    [
      shape('roundRect', { id: 'pyth-qz-score-bg', name: '计分演示底板', x: 0, y: 0, width: 560, height: 184, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-qz-score-icon', name: '计分图标', x: 24, y: 14, width: 40, height: 40, icon: 'target', color: C.vermilion, strokeWidth: 2.1 }),
      t({ id: 'pyth-qz-score-title', name: '计分标题', x: 76, y: 12, width: 460, height: 44, text: '计分演示 · 变量与条件', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.4 } }),
      t({ id: 'pyth-qz-score-desc', name: '计分说明', x: 24, y: 60, width: 512, height: 66, text: '点击按钮把 quiz_score 设为 1；重新进入本页，条件 ≥ 1 时右上角徽章自动点亮。', style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true } }),
      recordBtn,
      t({ id: 'pyth-qz-score-tag', name: '计分标签', x: 236, y: 138, width: 300, height: 32, text: 'setVariable · 演示', style: { fontFamily: FONT_MONO, fontSize: 16, fontWeight: 600, color: C.muted, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-qz-score', name: '计分演示卡片', x: 1240, y: 696, width: 560, height: 184 },
  );

  const resetBtn = softBtn({ id: 'pyth-qz-reset', label: '重置本页作答', x: 120, y: 904, width: 260, height: 68, icon: 'refresh', tone: 'plain', fontSize: 23, radius: 34 });
  interact(resetBtn, 'click', [act.resetPage()]);
  const cta = ctaBtn('pyth-qz-cta', '看看更多互动', 404, 340);
  interact(cta, 'click', [act.goto('pyth-lab')]);
  const hint = t({
    id: 'pyth-qz-hint', name: '操作提示', x: 768, y: 922, width: 720, height: 36, text: '完成作答后，去交互演示台亲手试一试每一种交互动作',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });

  add(p, kick, num, title, badge, quizNode, tips, quizTimer, scoreCard, resetBtn, cta, hint);

  // 页面进入条件：quiz_score >= 1（计分演示按钮写入）或 quiz_score === 'correct'（答对时选择题自带写入）时点亮徽章
  interact(p, 'pageEnter', [act.show('pyth-qz-badge', 'pop')], { condition: when('quiz_score', 'gte', '1') });
  interact(p, 'pageEnter', [act.show('pyth-qz-badge', 'pop')], { condition: when('quiz_score', 'eq', 'correct') });

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70 });
  animate(quizNode, 'zoomIn', { startMode: 'delay', delay: 140, duration: 580 });
  animate(tips, 'riseIn', { startMode: 'delay', delay: 280, duration: 560 });
  animate(quizTimer, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(scoreCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(resetBtn, 'fadeIn', { startMode: 'delay', delay: 600, duration: 520 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 660, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 720, duration: 520 });

  richNotes(p, {
    minutes: 4,
    script: '学生独立作答，可点计时器开始 60 秒倒计时（autoStart = false，需手动开始）。答案为 C（10）：∠C = 90°，AB 是斜边，AB² = 6² + 8² = 100，AB = 10；D（14）是误把两直角边直接相加。答错可看解析后再试，或用「重置本页作答」（resetPage）重建整页。计分演示按钮把 quiz_score 设为 1 演示 setVariable；pageEnter 条件在 quiz_score >= 1 或答对（quiz_score = correct）时点亮右上角徽章。点击「看看更多互动」进入演示台。【编辑提示】本页演示选择题 quizChoice（写变量、即时判题、解析反馈）、timer、pageEnter + condition 与 resetPage。',
    goal: '限时独立完成一道选择题，准确识别斜边并正确开方，理解计分变量与条件徽章。',
    points: [
      '第 1 题答案 C（10）：∠C = 90°，AB 为斜边，AB² = 6² + 8² = 100，所以 AB = 10。',
      'D（14）是把 6 与 8 直接相加的典型错误；解题前先判断谁是对着直角的斜边。',
      '计时器为 60 秒倒计时，autoStart = false 需要手动点击开始；倒计时结束会提示“时间到！请先独立作答”。',
      '计分按钮把 quiz_score 设为 1；pageEnter 在 quiz_score >= 1 或 quiz_score = correct 时点亮徽章；resetPage 重建整页作答。',
    ],
    question: '在 Rt△ABC 中，∠C = 90°，AC = 6，BC = 8，斜边 AB 是多少？为什么不是 14？',
    answer: 'AB = √(6² + 8²) = √(36 + 64) = √100 = 10；不能用 6 + 8 = 14，因为斜边不是两条直角边之和。',
    operation: '点击计时器上的开始按钮开启 60 秒倒计时；完成选择题后点击「答对记 1 分」体验 setVariable；点击「重置本页作答」重建整页；完成后点击「看看更多互动」进入第 7 页。编辑提示：本页演示选择题 quizChoice（写变量、即时判题、解析反馈）、timer、pageEnter + condition 与 resetPage。',
    transition: '测验过关，我们去交互演示台亲手试一试 13 种基础交互动作和 6 种节点事件。',
    board: 'AB² = AC² + BC² = 6² + 8² = 36 + 64 = 100 ⇒ AB = 10',
  });
  return p;
}

// ---------------------------------------------------------------- 07 交互演示台
interface PanelInput {
  id: string; name: string; x: number; y: number; title: string; code: string; codeWidth: number; desc: string;
  iconName: string; accent: string; tint: string; children: SceneNode[];
}

/** 演示面板：820×216 白色卡片，标题 + 动作代码标签 + 说明 + 自定义演示内容 */
function demoPanel(input: PanelInput): GroupNode {
  const pillX = 796 - input.codeWidth;
  const titleW = Math.max(160, pillX - 76 - 12);
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: '面板底板', x: 0, y: 0, width: 820, height: 216, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.cardLine, width: 2 }, shadow: cardShadow }),
      icon({ id: `${input.id}-icon`, name: '面板图标', x: 24, y: 12, width: 40, height: 40, icon: input.iconName, color: input.accent, strokeWidth: 2.1, background: { type: 'solid', color: input.tint }, radius: 12 }),
      t({ id: `${input.id}-title`, name: '面板标题', x: 76, y: 10, width: titleW, height: 44, text: input.title, style: { fontSize: 25, fontWeight: 700, color: C.ink, lineHeight: 1.4, valign: 'middle' } }),
      t({
        id: `${input.id}-code`, name: '动作代码标签', x: pillX, y: 18, width: input.codeWidth, height: 30, text: input.code,
        background: { type: 'solid', color: '#F1E8D6' }, radius: 15, padding: 4,
        style: { fontFamily: FONT_MONO, fontSize: 15, fontWeight: 600, color: '#6B5E48', align: 'right', valign: 'middle', lineHeight: 1.2, wrap: false },
      }),
      t({ id: `${input.id}-desc`, name: '面板说明', x: 24, y: 56, width: 772, height: 34, text: input.desc, style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, lineHeight: 1.4, valign: 'middle' } }),
      ...input.children,
    ],
    { id: input.id, name: input.name, x: input.x, y: input.y, width: 820, height: 216 },
  );
}

/** 指针事件反馈卡片（隐藏分组）：图标 + 两行说明 */
function pointerNote(id: string, name: string, x: number, y: number, bg: string, border: string, iconName: string, iconColor: string, textColor: string, text: string): GroupNode {
  return group(
    [
      shape('roundRect', { id: `${id}-bg`, name: '反馈底板', x: 0, y: 0, width: 336, height: 106, radius: 16, fill: { type: 'solid', color: bg }, stroke: { color: border, width: 1.5 } }),
      icon({ id: `${id}-icon`, name: '反馈图标', x: 16, y: 16, width: 28, height: 28, icon: iconName, color: iconColor, strokeWidth: 2.2 }),
      t({ id: `${id}-text`, name: '反馈文字', x: 54, y: 14, width: 268, height: 78, text, style: { fontSize: 18, fontWeight: 600, color: textColor, lineHeight: 1.5, wrap: true } }),
    ],
    { id, name, x, y, width: 336, height: 106, visible: false },
  );
}

function buildLabPage(): Page {
  const p = page(
    'pyth-lab', '交互演示台',
    { type: 'gradient', color: '#F1E9D8', color2: '#E5DAC3', angle: 155 },
    { type: 'wipe', duration: 520, easing: 'easeInOutCubic' },
  );

  const kick = t({
    id: 'pyth-lab-kicker', name: '栏目眉标', x: 120, y: 56, width: 600, height: 36, text: '交互演示台 · PLAYGROUND',
    style: { fontSize: 20, fontWeight: 700, color: C.vermilion, letterSpacing: 4, valign: 'middle', lineHeight: 1.3 },
  });
  const num = pageNum('pyth-lab-num', '07 / 10');
  num.y = 56;
  const title = t({
    id: 'pyth-lab-title', name: '页面标题', x: 120, y: 94, width: 1400, height: 72, text: '交互演示台：点一点，看看课件还能怎么玩',
    style: { fontFamily: SERIF_FONT, fontSize: 54, fontWeight: 800, color: C.ink, lineHeight: 1.2 },
  });
  const intro = t({
    id: 'pyth-lab-intro', name: '页面说明', x: 120, y: 170, width: 1500, height: 38, text: '下面每个按钮都对应一种交互动作，打开编辑器就能照着设置；点击空白处可收起小贴士卡片。',
    style: { fontSize: 21, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 },
  });

  // ---------- 面板 A：显隐切换（show / hide / toggle）----------
  const tipCard = group(
    [
      shape('roundRect', { id: 'pyth-lab-tip-bg', name: '小贴士底板', x: 0, y: 0, width: 364, height: 96, radius: 16, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 } }),
      icon({ id: 'pyth-lab-tip-icon', name: '小贴士图标', x: 18, y: 31, width: 34, height: 34, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2 }),
      t({ id: 'pyth-lab-tip-text', name: '小贴士文字', x: 64, y: 12, width: 282, height: 72, text: '小贴士：直角三角形中，\n斜边最长。', style: { fontSize: 20, fontWeight: 600, color: '#6B4A0B', lineHeight: 1.5, valign: 'middle', wrap: true } }),
    ],
    { id: 'pyth-lab-tip-card', name: '小贴士卡片（初始隐藏）', x: 432, y: 92, width: 364, height: 96, visible: false },
  );
  const btnShow = softBtn({ id: 'pyth-lab-btn-show', label: '显示', x: 24, y: 98, width: 112, height: 46, icon: 'eye', tone: 'teal' });
  interact(btnShow, 'click', [act.show('pyth-lab-tip-card', 'zoom')]);
  const btnHide = softBtn({ id: 'pyth-lab-btn-hide', label: '隐藏', x: 148, y: 98, width: 112, height: 46, icon: 'eyeOff', tone: 'plain' });
  interact(btnHide, 'click', [act.hide('pyth-lab-tip-card', 'fade')]);
  const btnToggle = softBtn({ id: 'pyth-lab-btn-toggle', label: '切换显示', x: 272, y: 98, width: 150, height: 46, icon: 'refresh', tone: 'ink' });
  interact(btnToggle, 'click', [act.toggle('pyth-lab-tip-card', 'rise')]);
  const panelA = demoPanel({
    id: 'pyth-lab-panel-a', name: '面板 A · 显隐切换', x: 120, y: 214, title: '显隐切换', code: 'show · hide · toggle', codeWidth: 230,
    iconName: 'eye', accent: C.vermilion, tint: '#FBE6DE',
    desc: '三个按钮分别执行 show、hide、toggle，右侧小贴士卡片初始隐藏。',
    children: [btnShow, btnHide, btnToggle, tipCard],
  });

  // ---------- 面板 B：动画控制（playAnimation / stopAnimation）----------
  const badge = group(
    [
      shape('roundRect', { id: 'pyth-lab-badge-bg', name: '动画目标底板', x: 0, y: 0, width: 108, height: 108, radius: 26, fill: { type: 'linear', color: '#2E9E90', color2: C.tealDark, angle: 140, opacity: 1 }, stroke: { color: C.gold, width: 2.5 } }),
      icon({ id: 'pyth-lab-badge-icon', name: '动画目标图标', x: 26, y: 26, width: 56, height: 56, icon: 'star', color: '#FFE39B', strokeWidth: 2 }),
    ],
    { id: 'pyth-lab-anim-badge', name: '动画目标徽章', x: 24, y: 92, width: 108, height: 108 },
  );
  const pulseClip = animate(badge, 'pulse', { startMode: 'delay', delay: 0, trigger: 'manual', duration: 600, name: '强调 · 脉冲弹跳' });
  const exitClip = animate(badge, 'zoomOut', { startMode: 'delay', delay: 0, trigger: 'manual', duration: 480, name: '退出 · 缩小淡出' });
  const btnPlay = softBtn({ id: 'pyth-lab-btn-play', label: '播放动画', x: 156, y: 98, width: 164, height: 46, icon: 'play', tone: 'teal' });
  interact(btnPlay, 'click', [act.stop('pyth-lab-anim-badge'), act.play('pyth-lab-anim-badge', pulseClip.id)]);
  const btnStop = softBtn({ id: 'pyth-lab-btn-stop', label: '停止并复位', x: 330, y: 98, width: 176, height: 46, icon: 'stop', tone: 'plain' });
  interact(btnStop, 'click', [act.stop('pyth-lab-anim-badge')]);
  const btnExit = softBtn({ id: 'pyth-lab-btn-exit', label: '收起动画', x: 516, y: 98, width: 150, height: 46, icon: 'zoomOut', tone: 'ink' });
  interact(btnExit, 'click', [act.stop('pyth-lab-anim-badge'), act.play('pyth-lab-anim-badge', exitClip.id)]);
  const animCaption = t({
    id: 'pyth-lab-anim-caption', name: '动画说明', x: 156, y: 154, width: 620, height: 34, text: '脉冲＝强调预设，缩小＝退出预设；停止后恢复原状。',
    style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 },
  });
  const panelB = demoPanel({
    id: 'pyth-lab-panel-b', name: '面板 B · 动画控制', x: 980, y: 214, title: '动画控制', code: 'playAnimation · stopAnimation', codeWidth: 310,
    iconName: 'zap', accent: C.goldDark, tint: '#FDF1D2',
    desc: '播放脉冲强调片段、播放缩小退出片段，或停止并复位到初始状态。',
    children: [badge, btnPlay, btnStop, btnExit, animCaption],
  });

  // ---------- 面板 C：声音（playAudio / stopAudio）----------
  const btnAudioPlay = softBtn({ id: 'pyth-lab-btn-audio-play', label: '播放提示音', x: 24, y: 98, width: 180, height: 46, icon: 'play', tone: 'teal' });
  interact(btnAudioPlay, 'click', [act.audio('asset-chime', false)]);
  const btnAudioStop = softBtn({ id: 'pyth-lab-btn-audio-stop', label: '停止提示音', x: 216, y: 98, width: 180, height: 46, icon: 'stop', tone: 'plain' });
  interact(btnAudioStop, 'click', [act.stopAudio()]);
  const audioCaption = t({
    id: 'pyth-lab-audio-caption', name: '音效说明', x: 24, y: 154, width: 640, height: 36, text: '音效内嵌在 HTML 中，离线也能播放。',
    style: { fontSize: 19, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 },
  });
  const musicDeco = icon({ id: 'pyth-lab-audio-deco', name: '音乐装饰图标', x: 684, y: 92, width: 96, height: 96, icon: 'music', color: C.teal, strokeWidth: 1.6, opacity: 0.18 });
  const panelC = demoPanel({
    id: 'pyth-lab-panel-c', name: '面板 C · 声音', x: 120, y: 440, title: '声音', code: 'playAudio · stopAudio', codeWidth: 230,
    iconName: 'music', accent: C.teal, tint: '#DFF3F0',
    desc: '播放与停止内嵌的课堂提示音，音频资源随项目一起打包。',
    children: [btnAudioPlay, btnAudioStop, audioCaption, musicDeco],
  });

  // ---------- 面板 D：指针事件（doubleClick / hover / press）----------
  const chipStyle = (border: string) => ({
    background: C.card, hoverBackground: '#FBF3E1', textColor: C.ink, fontSize: 21, fontWeight: 700, radius: 24, borderColor: border, borderWidth: 2, paddingX: 20,
  });
  const chipDbl = btn({ id: 'pyth-lab-chip-dbl', name: '双击我', x: 24, y: 98, width: 132, height: 48, label: '双击我', icon: '', iconPosition: 'left', hoverEffect: 'lift', style: chipStyle(C.vermilion) });
  const chipHover = btn({ id: 'pyth-lab-chip-hover', name: '悬停我', x: 168, y: 98, width: 132, height: 48, label: '悬停我', icon: '', iconPosition: 'left', hoverEffect: 'lift', style: chipStyle(C.teal) });
  const chipPress = btn({ id: 'pyth-lab-chip-press', name: '按住我', x: 312, y: 98, width: 132, height: 48, label: '按住我', icon: '', iconPosition: 'left', hoverEffect: 'lift', style: chipStyle('#C8920F') });

  const dblNote = pointerNote('pyth-lab-dbl-note', '双击反馈', 460, 94, '#FBE6DE', '#E8B7A2', 'check', C.vermilion, '#8C3419', '双击已触发：\n显示 / 隐藏这条提示。');
  const hoverNote = pointerNote('pyth-lab-hover-note', '悬停反馈', 460, 94, '#DFF3F0', '#A9DAD4', 'info', C.tealDark, '#145A52', '悬停提示：移入时显示，\n移出时隐藏。');
  const pressNote = pointerNote('pyth-lab-press-note', '按住反馈', 460, 94, '#FDF1D2', '#E8D090', 'zap', '#A06C0A', '#5B430B', '按住反馈：按下时显示，\n松开时隐藏。');
  interact(chipDbl, 'doubleClick', [act.toggle('pyth-lab-dbl-note', 'pop')]);
  interact(chipHover, 'hoverEnter', [act.show('pyth-lab-hover-note', 'fade')]);
  interact(chipHover, 'hoverLeave', [act.hide('pyth-lab-hover-note', 'fade')]);
  interact(chipPress, 'pressDown', [act.show('pyth-lab-press-note', 'zoom')]);
  interact(chipPress, 'pressUp', [act.hide('pyth-lab-press-note', 'fade')]);
  interact(chipPress, 'hoverLeave', [act.hide('pyth-lab-press-note', 'fade')]);

  const ptrPlaceholder = shape('roundRect', { id: 'pyth-lab-ptr-placeholder', name: '反馈占位底板', x: 460, y: 94, width: 336, height: 106, radius: 16, fill: { type: 'solid', color: '#F6EFDF' }, stroke: { color: C.cardLine, width: 1.5 } });
  const ptrIdle = t({ id: 'pyth-lab-ptr-idle', name: '反馈占位文字', x: 474, y: 118, width: 308, height: 58, text: '互动反馈会显示在这里', style: { fontSize: 18, fontWeight: 500, color: '#6B5E48', align: 'center', valign: 'middle', lineHeight: 1.4, wrap: false } });
  const ptrCaption = t({ id: 'pyth-lab-ptr-caption', name: '指针事件说明', x: 24, y: 156, width: 426, height: 34, text: '双击、悬停、按住，各自触发不同反馈。', style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } });
  const panelD = demoPanel({
    id: 'pyth-lab-panel-d', name: '面板 D · 指针事件', x: 980, y: 440, title: '指针事件', code: 'doubleClick · hoverEnter · pressDown', codeWidth: 390,
    iconName: 'cursor', accent: '#2F4370', tint: '#E4EAF6',
    desc: '双击、悬停、按住——三种指针事件各自触发反馈。',
    children: [ptrPlaceholder, ptrIdle, chipDbl, chipHover, chipPress, dblNote, hoverNote, pressNote, ptrCaption],
  });

  // ---------- 面板 E：变量与条件（setVariable + condition）----------
  const btnLike = softBtn({ id: 'pyth-lab-btn-like', label: '点赞 +1', x: 24, y: 98, width: 140, height: 46, icon: 'thumbsUp', tone: 'vermilion' });
  interact(btnLike, 'click', [act.addVar('demo_likes', '1')]);
  animate(btnLike, 'pulse', { trigger: 'click', duration: 420 });
  const btnCheck = softBtn({ id: 'pyth-lab-btn-check', label: '查看点赞奖励', x: 176, y: 98, width: 196, height: 46, icon: 'heart', tone: 'ink' });
  interact(btnCheck, 'click', [act.hide('pyth-lab-like-hint', 'fade'), act.show('pyth-lab-reward', 'pop')], { condition: when('demo_likes', 'gte', '3') });
  interact(btnCheck, 'click', [act.hide('pyth-lab-reward', 'fade'), act.show('pyth-lab-like-hint', 'rise')], { condition: when('demo_likes', 'lt', '3') });
  const btnResetLike = softBtn({ id: 'pyth-lab-btn-reset-like', label: '重置点赞', x: 384, y: 98, width: 140, height: 46, icon: 'refresh', tone: 'plain' });
  interact(btnResetLike, 'click', [act.setVar('demo_likes', '0'), act.hide('pyth-lab-reward', 'fade'), act.hide('pyth-lab-like-hint', 'fade')]);
  const likeHint = t({ id: 'pyth-lab-like-tip', name: '点赞提示', x: 540, y: 102, width: 256, height: 36, text: '点 3 次再查看奖励', style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } });

  const reward = group(
    [
      shape('roundRect', { id: 'pyth-lab-reward-bg', name: '奖励条底板', x: 0, y: 0, width: 772, height: 50, radius: 14, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: '#E6C77B', width: 1.5 } }),
      icon({ id: 'pyth-lab-reward-icon', name: '奖杯图标', x: 48, y: 11, width: 28, height: 28, icon: 'trophy', color: '#B98412', strokeWidth: 2.2 }),
      t({ id: 'pyth-lab-reward-text', name: '奖励文字', x: 88, y: 6, width: 400, height: 38, text: '解锁成就：累计点赞 3 次！', style: { fontSize: 21, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.4, wrap: false } }),
      t({ id: 'pyth-lab-reward-cond', name: '奖励条件', x: 496, y: 9, width: 252, height: 32, text: '条件：demo_likes ≥ 3', style: { fontFamily: FONT_MONO, fontSize: 16, fontWeight: 600, color: '#8A6A28', align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-lab-reward', name: '点赞奖励分组（初始隐藏）', x: 24, y: 150, width: 772, height: 50, visible: false },
  );
  const likeHintGroup = group(
    [
      shape('roundRect', { id: 'pyth-lab-like-hint-bg', name: '提示条底板', x: 0, y: 0, width: 772, height: 50, radius: 14, fill: { type: 'solid', color: '#DFF3F0' }, stroke: { color: '#A9DAD4', width: 1.5 } }),
      icon({ id: 'pyth-lab-like-hint-icon', name: '提示图标', x: 48, y: 11, width: 28, height: 28, icon: 'heart', color: C.tealDark, strokeWidth: 2.2 }),
      t({ id: 'pyth-lab-like-hint-text', name: '提示文字', x: 88, y: 6, width: 400, height: 38, text: '还差一些赞，继续点一点～', style: { fontSize: 21, fontWeight: 600, color: '#145A52', valign: 'middle', lineHeight: 1.4, wrap: false } }),
      t({ id: 'pyth-lab-like-hint-cond', name: '提示条件', x: 496, y: 9, width: 252, height: 32, text: '条件：demo_likes < 3', style: { fontFamily: FONT_MONO, fontSize: 16, fontWeight: 600, color: C.tealDark, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-lab-like-hint', name: '点赞提示分组（初始隐藏）', x: 24, y: 150, width: 772, height: 50, visible: false },
  );
  const panelE = demoPanel({
    id: 'pyth-lab-panel-e', name: '面板 E · 变量与条件', x: 120, y: 666, title: '变量与条件', code: 'setVariable · condition', codeWidth: 250,
    iconName: 'target', accent: C.vermilion, tint: '#FBE6DE',
    desc: '「点赞 +1」累加 demo_likes；查看奖励时按 ≥ 3 或 < 3 分别显示不同结果。',
    children: [btnLike, btnCheck, btnResetLike, likeHint, reward, likeHintGroup],
  });

  // ---------- 面板 F：系统动作（fullscreen / resetPage / restart / openUrl）----------
  const btnFsEnter = softBtn({ id: 'pyth-lab-btn-fs-enter', label: '进入全屏', x: 24, y: 98, width: 150, height: 44, icon: 'monitor', tone: 'ink' });
  interact(btnFsEnter, 'click', [act.fullscreen(false)]);
  const btnFsExit = softBtn({ id: 'pyth-lab-btn-fs-exit', label: '退出全屏', x: 184, y: 98, width: 150, height: 44, icon: 'close', tone: 'plain' });
  interact(btnFsExit, 'click', [act.fullscreen(true)]);
  const btnResetPage = softBtn({ id: 'pyth-lab-btn-reset-page', label: '重置本页', x: 344, y: 98, width: 150, height: 44, icon: 'refresh', tone: 'plain' });
  interact(btnResetPage, 'click', [act.resetPage()]);
  const btnRestart = softBtn({ id: 'pyth-lab-btn-restart', label: '重新开始放映', x: 24, y: 152, width: 196, height: 44, icon: 'rotate', tone: 'teal' });
  interact(btnRestart, 'click', [act.restart()]);
  const btnUrl = softBtn({ id: 'pyth-lab-btn-url', label: '打开 PixiJS 官网', x: 232, y: 152, width: 232, height: 44, icon: 'globe', tone: 'plain' });
  interact(btnUrl, 'click', [act.url('https://pixijs.com', true)]);
  const panelF = demoPanel({
    id: 'pyth-lab-panel-f', name: '面板 F · 系统动作', x: 980, y: 666, title: '系统动作', code: 'fullscreen · resetPage · restart · openUrl', codeWidth: 420,
    iconName: 'settings', accent: C.ink, tint: '#E4EAF6',
    desc: '全屏、重置本页、重新开始放映与打开外部链接；openUrl 会调用系统浏览器。',
    children: [btnFsEnter, btnFsExit, btnResetPage, btnRestart, btnUrl],
  });

  const cta = ctaBtn('pyth-lab-cta', '课堂小结', 120, 280);
  interact(cta, 'click', [act.goto('pyth-summary')]);
  const hint = t({
    id: 'pyth-lab-hint', name: '操作提示', x: 432, y: 922, width: 1000, height: 36, text: '本页覆盖全部 13 种交互动作、6 类节点事件与点击触发动画，编辑器里可照着配置',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle' },
  });

  add(p, kick, num, title, intro, panelA, panelB, panelC, panelD, panelE, panelF, cta, hint);

  // 页面级背景点击：点击空白画布收起面板 A 的小贴士卡片
  interact(p, 'backgroundClick', [act.hide('pyth-lab-tip-card', 'fade')]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 60 });
  animate(intro, 'fadeIn', { startMode: 'delay', delay: 120 });
  [panelA, panelB, panelC, panelD, panelE, panelF].forEach((panel, i) => animate(panel, 'riseIn', { startMode: 'delay', delay: 170 + i * 55, duration: 540 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 540, duration: 520 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 600, duration: 520 });

  richNotes(p, {
    minutes: 5,
    script: '本页是交互演示台，各面板代码标签对应编辑器里的配置位置。A 显隐切换：小贴士卡片 visible = false，show 用 zoom、hide 用 fade、toggle 用 rise；点击空白画布触发页面级 backgroundClick 收起卡片。B 动画控制：徽章挂两个 manual 片段（强调脉冲、退出缩小），播放前先 stopAnimation 复位。C 声音：playAudio 播放内嵌 asset-chime（loop = false），stopAudio 停止；Base64 WAV 离线可播。D 指针事件：doubleClick 切换提示，hoverEnter / hoverLeave 显隐，pressDown / pressUp 显隐，按住后移出按钮也由 hoverLeave 收起反馈。E 变量与条件：点赞用 setVariable（add）累加 demo_likes，按钮另挂 click 触发的脉冲片段；查看奖励两条 click 交互分别判断 demo_likes >= 3 与 < 3；重置设回 0 并收起提示。F 系统动作：fullscreen 进出全屏、resetPage 重建本页、restart 重置变量回第 1 页、openUrl 调用系统浏览器打开 https://pixijs.com。点击「课堂小结」进入第 8 页。',
    goal: '认识并亲手体验 13 种基础交互动作、6 类节点事件与 4 类页面事件在编辑器中的配置方式。',
    points: [
      '面板 A：show / hide / toggle 与小贴士卡片 visible = false 的初始隐藏状态；页面级 backgroundClick 可收起卡片。',
      '面板 B：徽章挂两个 manual 片段，播放前先 stopAnimation 复位；面板 C：playAudio / stopAudio 播放内嵌 WAV，离线可播。',
      '面板 D：doubleClick、hoverEnter / hoverLeave、pressDown / pressUp 五类指针事件各自触发不同反馈。',
      '面板 E：setVariable 的 add、set 与条件分支；面板 F：fullscreen、resetPage、restart、openUrl 四类系统动作。',
    ],
    question: '如果一个提示卡片希望一开始不显示、点击按钮才出现，应该怎样设置节点属性和交互动作？',
    answer: '在编辑器里把分组节点的 visible = false，再为按钮配置 click 交互，动作选择 show，并挑选 zoom、fade 或 rise 等出现效果；如需反复切换可改用 toggle。',
    operation: '依次体验六个面板；重点关注小贴士卡片 visible = false 的初始状态、徽章的两个 manual 片段、内嵌提示音播放与停止、指针事件的显隐反馈、点赞累加与条件奖励、系统动作与打开外链。编辑提示：各面板代码标签对应编辑器属性面板和交互面板中的配置位置，可照着搭建自己的交互。',
    transition: '所有交互都体验完了，我们用两分钟回到课堂小结，把知识装进口袋。',
    board: 'visible = false + show / hide / toggle；setVariable(set / add / toggle)；playAudio / stopAudio',
  });
  return p;
}

// ---------------------------------------------------------------- 08 课堂小结
function buildSummaryPage(): Page {
  const p = page(
    'pyth-summary', '课堂小结',
    { type: 'image', color: C.dark, color2: C.dark2, angle: 140, imageAssetId: 'asset-grid', imageFit: 'cover', overlayColor: '#101B33', overlayOpacity: 0.26 },
    { type: 'fade', duration: 560, easing: 'easeInOutCubic' },
  );

  // 彩带粒子：进入页面自动播放一次，位于所有内容下层
  const confetti = effect({
    id: 'pyth-sm-confetti', name: '庆祝彩带', x: 0, y: 0, width: 1920, height: 1080,
    kind: 'confetti', colors: [C.vermilion, C.gold, C.tealLight, C.onDark], count: 32, speed: 0.9, size: 0.9, loop: false, autoPlay: true,
  });

  const kick = t({
    id: 'pyth-sm-kicker', name: '栏目眉标', x: 120, y: 82, width: 600, height: 36, text: '课堂小结 · TAKEAWAYS',
    style: { fontSize: 20, fontWeight: 700, color: C.gold, letterSpacing: 4, valign: 'middle', lineHeight: 1.3 },
  });
  const num = pageNum('pyth-sm-num', '08 / 10', true);
  const title = t({
    id: 'pyth-sm-title', name: '页面标题', x: 120, y: 120, width: 1480, height: 82, text: '把直角三角形的秘密装进口袋',
    style: { fontFamily: SERIF_FONT, fontSize: 56, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });

  // 2×2 小结卡片：半透明深色卡片 + 彩色强调条
  const summaryCards = [
    { icon: 'book', accent: C.vermilion, title: '定理内容', body: '直角三角形两直角边的平方和等于斜边的平方：a² + b² = c²。' },
    { icon: 'target', accent: C.gold, title: '认准斜边', body: '斜边是直角所对的边，也是最长边；\n已知两边求第三边，先想清楚谁是斜边。' },
    { icon: 'list', accent: C.tealLight, title: '常见勾股数', body: '3、4、5；6、8、10；5、12、13；8、15、17；7、24、25。\n同乘正整数仍成立。' },
    { icon: 'layers', accent: '#93A9E0', title: '证明思想', body: '拼图 → 等面积 → 化简。赵爽弦图、总统证法与面积割补，\n都在说明同一个等式。' },
  ] as const;

  const cards = summaryCards.map((item, i) => {
    const id = `pyth-sm-card-${i + 1}`;
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '小结卡片底板', x: 0, y: 0, width: 826, height: 188, radius: 24, fill: { type: 'linear', color: '#213356', color2: '#1B2B49', angle: 145, opacity: 0.94 }, stroke: { color: '#3C5180', width: 1.5 } }),
        shape('rect', { id: `${id}-bar`, name: '卡片强调条', x: 24, y: 28, width: 6, height: 132, radius: 3, fill: { type: 'solid', color: item.accent } }),
        icon({ id: `${id}-icon`, name: '卡片图标', x: 50, y: 32, width: 64, height: 64, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: '#2B4168' }, radius: 18 }),
        t({ id: `${id}-title`, name: '卡片标题', x: 134, y: 24, width: 460, height: 52, text: item.title, style: { fontSize: 30, fontWeight: 700, color: C.onDark, lineHeight: 1.4 } }),
        t({ id: `${id}-body`, name: '卡片正文', x: 134, y: 80, width: 650, height: 86, text: item.body, style: { fontSize: 22, fontWeight: 400, color: '#C9D4E6', lineHeight: 1.65, wrap: true } }),
      ],
      { id, name: `小结卡片 ${i + 1} · ${item.title}`, x: i % 2 === 0 ? 120 : 974, y: i < 2 ? 234 : 444, width: 826, height: 188 },
    );
  });

  const closing = t({
    id: 'pyth-sm-closing', name: '结课金句', x: 120, y: 670, width: 1680, height: 62,
    text: '数学之美，在于一个简洁的式子，解释了千万个直角三角形。',
    style: { fontFamily: SERIF_FONT, fontSize: 38, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle', letterSpacing: 1, lineHeight: 1.35, wrap: false },
  });
  const watermark = t({
    id: 'pyth-sm-watermark', name: '公式水印', x: 360, y: 760, width: 1200, height: 128, text: 'a² + b² = c²',
    style: { fontFamily: SERIF_FONT, fontSize: 96, fontWeight: 800, color: C.gold, align: 'center', valign: 'middle', letterSpacing: 2, lineHeight: 1.2, wrap: false },
    opacity: 0.16,
  });

  const replayBtn = btn({
    id: 'pyth-sm-replay', name: '再学一遍按钮', x: 120, y: 904, width: 240, height: 68, label: '再学一遍', icon: 'refresh', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 26, fontWeight: 700, radius: 34, borderColor: C.gold, borderWidth: 0, paddingX: 28 },
  });
  interact(replayBtn, 'click', [act.goto('pyth-explore')]);
  const backBtn = btn({
    id: 'pyth-sm-cover', name: '回到封面按钮', x: 384, y: 904, width: 240, height: 68, label: '回到封面', icon: 'home', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#22345A', hoverBackground: '#2C446F', textColor: C.onDark, fontSize: 25, fontWeight: 600, radius: 34, borderColor: '#4B6392', borderWidth: 2, paddingX: 26 },
  });
  interact(backBtn, 'click', [act.first()]);
  const restartBtn = btn({
    id: 'pyth-sm-restart', name: '重新开始放映按钮', x: 648, y: 904, width: 280, height: 68, label: '重新开始放映', icon: 'rotate', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.teal, hoverBackground: '#35B3A4', textColor: '#FFFFFF', fontSize: 25, fontWeight: 600, radius: 34, borderColor: C.teal, borderWidth: 0, paddingX: 26 },
  });
  interact(restartBtn, 'click', [act.restart()]);
  const hint = t({
    id: 'pyth-sm-hint', name: '操作提示', x: 976, y: 922, width: 700, height: 36, text: '「再学一遍」回到探究一，或「重新开始放映」重置变量从头播放',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  add(p, confetti, kick, title, num, ...cards, closing, watermark, replayBtn, backBtn, restartBtn, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80, duration: 620 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 60, duration: 560 }));
  animate(closing, 'riseIn', { startMode: 'delay', delay: 500, duration: 600 });
  animate(watermark, 'fadeIn', { startMode: 'delay', delay: 620, duration: 700 });
  animate(replayBtn, 'zoomIn', { startMode: 'delay', delay: 700, duration: 500 });
  animate(backBtn, 'zoomIn', { startMode: 'delay', delay: 740, duration: 500 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 780, duration: 500 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 840, duration: 520 });

  richNotes(p, {
    minutes: 2,
    script: '对照四张卡片小结：定理内容、认准斜边、常见勾股数、证明思想（拼图 → 等面积 → 化简）。请学生合上笔记用一句话复述勾股定理，并说出斜边的两个特征：直角所对、最长。带读金句“数学之美，在于一个简洁的式子，解释了千万个直角三角形”。「再学一遍」回第 3 页；「回到封面」使用 gotoPage first 回第 1 页；「重新开始放映」调用 restart 重置变量并从头播放。进入本页时彩带自动播放一次（effect：autoPlay = true、loop = false）。',
    goal: '用四张卡片收束全课，能一句话复述勾股定理，并说出斜边特征、常见勾股数与证明思想。',
    points: [
      '定理内容：直角三角形两直角边的平方和等于斜边的平方，即 a² + b² = c²。',
      '认准斜边：斜边是直角所对的边，也是最长的边；已知两边求第三边时先判断谁是斜边。',
      '常见勾股数：3,4,5；6,8,10；5,12,13；8,15,17；7,24,25，同乘正整数仍成立。',
      '证明思想：拼图 → 等面积 → 化简；赵爽弦图、总统证法与面积割补都在说明同一个等式。',
    ],
    question: '合上笔记，用一句话说说勾股定理，并说出斜边的两个特征。',
    answer: '直角三角形两条直角边的平方和等于斜边的平方，即 a² + b² = c²；斜边是直角所对的边，也是最长边。',
    operation: '带读金句后，请学生齐声复述定理；点击「再学一遍」回第 3 页，点击「回到封面」使用 gotoPage first 回第 1 页，点击「重新开始放映」调用 restart 重置变量并从头播放。进入本页时彩带特效自动播放一次（autoPlay = true、loop = false）。',
    transition: '课堂小结之后还有数学史拓展：第 9 页我们去看《周髀算经》与赵爽弦图，第 10 页挑战三关练习。',
    board: 'a² + b² = c²；斜边：直角所对、最长；勾股数：3,4,5 / 5,12,13 / 8,15,17 / 7,24,25',
  });
  return p;
}

// ---------------------------------------------------------------- 09 数学史：赵爽弦图与勾股数
function buildHistoryPage(): Page {
  const p = page(
    'pyth-history', '数学史：赵爽弦图与勾股数',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'circle', duration: 540, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-hs-kicker', '数学史 · HISTORY');
  const num = pageNum('pyth-hs-num', '09 / 10');
  const title = titleNode('pyth-hs-title', '数学史：赵爽弦图与勾股数', 1500);
  const lead = t({
    id: 'pyth-hs-lead', name: '页面导语', x: 122, y: 200, width: 1560, height: 36,
    text: '从《周髀算经》的「勾三股四弦五」到三国赵爽的弦图，看中国数学家如何跨越千年，把一个特例变成对任意直角三角形都成立的定理。',
    style: { fontSize: 22, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
  });

  // 左上：赵爽弦图卡片 + 两个热点 + 结构说明
  const figBg = shape('roundRect', { id: 'pyth-hs-figure-bg', name: '弦图卡片底板', x: 0, y: 0, width: 520, height: 332, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow });
  const zhaoImg = img({
    id: 'pyth-hs-zhao-img', name: '赵爽弦图配图',
    alt: '赵爽弦图：四个全等直角三角形围成边长为 c 的大正方形，中间留下边长为 b − a 的小正方形',
    x: 18, y: 30, width: 264, height: 264, assetId: 'asset-zhaoshuang', fit: 'contain', radius: 12,
    border: { color: '#FFFFFF', width: 0 }, shadow: { enabled: true, color: '#3A2A12', blur: 16, offsetX: 0, offsetY: 8, opacity: 0.12 },
  });
  const figCaption = t({ id: 'pyth-hs-zhao-caption', name: '弦图图注', x: 18, y: 298, width: 264, height: 28, text: '赵爽弦图（三国 · 赵爽）', style: { fontSize: 16, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } });
  const figTitle = t({ id: 'pyth-hs-zhao-title', name: '弦图说明标题', x: 300, y: 24, width: 200, height: 38, text: '赵爽弦图', style: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: 800, color: C.ink, valign: 'middle', lineHeight: 1.25, wrap: false } });
  const figLegend = t({
    id: 'pyth-hs-zhao-legend', name: '弦图结构说明', x: 300, y: 64, width: 200, height: 186,
    text: '· 四个全等直角三角形\n  （朱、青、金、蓝）\n· 大正方形边长 = c\n· 中间小正方形边长\n  = b − a\n· 面积：c² = 4×½ab + (b−a)²',
    style: { fontSize: 16, fontWeight: 500, color: C.inkSoft, lineHeight: 1.55, wrap: true },
  });
  const figFormula = t({
    id: 'pyth-hs-zhao-formula', name: '弦图化简结论', x: 300, y: 256, width: 200, height: 54,
    text: '化简得 a² + b² = c²', background: { type: 'solid', color: '#DFF3F0' }, radius: 12, padding: 4,
    style: { fontSize: 17, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: true },
  });
  const hsCenter = hotspot({
    id: 'pyth-hs-hs-center', name: '热点 · 中间小正方形', x: 128, y: 140, width: 44, height: 44,
    label: '中间小正方形', labelColor: C.ink, labelPosition: 'bottom', color: C.gold, pulse: true, tipWidth: 320,
    tip: '中间小正方形边长是两直角边之差 b − a，面积 (b − a)²；四个直角三角形每个面积 ½ab。',
  });
  const hsTri = hotspot({
    id: 'pyth-hs-hs-tri', name: '热点 · 四个全等直角三角形', x: 212, y: 58, width: 44, height: 44,
    label: '全等三角形', labelColor: C.ink, labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 320,
    tip: '四个直角三角形全等：两条直角边分别为 a、b，斜边为 c，每个面积都是 ½ab；绕中心旋转即可互相重合。',
  });
  const figure = group(
    [figBg, zhaoImg, figCaption, figTitle, figLegend, figFormula, hsCenter, hsTri],
    { id: 'pyth-hs-figure', name: '赵爽弦图卡片', x: 120, y: 250, width: 520, height: 332 },
  );

  // 左下：商高与赵爽故事翻转卡
  const storyFlip = flip({
    id: 'pyth-hs-story-flip', name: '商高与赵爽故事翻转卡', x: 120, y: 598, width: 520, height: 298,
    radius: 24, titleSize: 25, bodySize: 19, hint: '点击翻面看故事', shadow: cardShadow,
    front: {
      title: '商高答周公：勾三股四弦五',
      body: '《周髀算经》里，商高用矩尺向周公说明「勾三股四弦五」。这只是一个特例，还是所有直角三角形都适用的规律？点击翻面。',
      background: C.note, color: C.ink, accent: C.vermilion,
    },
    back: {
      title: '从特例到定理：赵爽弦图',
      body: '三国赵爽作弦图注：用四个全等三角形与一个边长 (b − a) 的小正方形拼成大正方形，由面积相等得 c² = 4×½ab + (b−a)² = a² + b²，特例由此成为定理。',
      background: C.ink, color: C.onDark, accent: C.gold,
    },
  });

  // 中上：勾股数表
  const tripleTable = table({
    id: 'pyth-hs-table', name: '勾股数表', x: 660, y: 250, width: 560, height: 232,
    columns: ['勾 a', '股 b', '弦 c', '验证 a² + b² = c²'],
    rows: [
      ['3', '4', '5', '9 + 16 = 25'],
      ['5', '12', '13', '25 + 144 = 169'],
      ['8', '15', '17', '64 + 225 = 289'],
      ['7', '24', '25', '49 + 576 = 625'],
    ],
    columnWeights: [0.7, 0.7, 0.7, 2.4],
    style: {
      headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: C.cardAlt, borderColor: C.line, borderWidth: 1,
      textColor: C.ink, fontSize: 19, headerFontSize: 18, paddingX: 12, rowHeight: 46, headerHeight: 46, radius: 18, align: 'center',
    },
    shadow: cardShadow,
  });
  const tripleCaption = t({
    id: 'pyth-hs-table-caption', name: '勾股数说明', x: 662, y: 490, width: 556, height: 28,
    text: '勾股数：满足 a² + b² = c² 的三个正整数，同乘正整数仍成立。',
    style: { fontSize: 17, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
  });

  // 中下：勾股数按斜边排序
  const sortItems = [
    { id: 'pyth-hs-sort-1', text: '3、4、5（斜边 5）' },
    { id: 'pyth-hs-sort-2', text: '5、12、13（斜边 13）' },
    { id: 'pyth-hs-sort-3', text: '8、15、17（斜边 17）' },
    { id: 'pyth-hs-sort-4', text: '7、24、25（斜边 25）' },
  ];
  const tripleSort = sortable({
    id: 'pyth-hs-sort', name: '勾股数按斜边排序', x: 660, y: 526, width: 560, height: 370,
    prompt: '把四组勾股数按斜边 c 从小到大排列',
    items: sortItems,
    correctOrder: sortItems.map((item) => item.id),
    orientation: 'vertical', shuffle: true, variableName: '',
    explanation: '按斜边排序：5 < 13 < 17 < 25。',
    correctText: '排序正确！四组勾股数按斜边排好了。',
    wrongText: '顺序还不对，先比较每组斜边 c 的大小。',
    style: {
      promptColor: C.ink, itemBg: C.card, itemBorder: C.line, itemTextColor: C.ink,
      activeBg: C.note, activeBorder: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B',
      accent: C.vermilion, fontSize: 18, radius: 14,
    },
    shadow: cardShadow,
  });

  // 右上：人物 / 著作与贡献连线配对
  const historyMatch = matching({
    id: 'pyth-hs-match', name: '人物著作与贡献连线配对', x: 1240, y: 250, width: 560, height: 414,
    prompt: '连线配对：把人物 / 著作与贡献对应起来',
    leftTitle: '人物 / 著作', rightTitle: '主要贡献',
    pairs: [
      { id: 'pyth-hs-pair-1', left: '赵爽', right: '以弦图证明勾股定理' },
      { id: 'pyth-hs-pair-2', left: '商高', right: '提出「勾三股四弦五」' },
      { id: 'pyth-hs-pair-3', left: '《周髀算经》', right: '记载勾股定理的古籍' },
      { id: 'pyth-hs-pair-4', left: '刘徽', right: '青朱出入图割补证明' },
    ],
    shuffleRight: true, mode: 'click', variableName: '',
    explanation: '赵爽、商高、刘徽与《周髀算经》共同留下勾股定理的中国印记。',
    correctText: '配对全部正确！',
    wrongText: '还有配对不正确，再想想谁提出了什么。',
    style: {
      promptColor: C.ink, textColor: C.ink, cardBg: C.card, cardBorder: C.line, activeColor: C.note,
      correctColor: '#1F9D6B', wrongColor: '#D9483B', accent: C.teal, fontSize: 18, radius: 16,
    },
    shadow: cardShadow,
  });

  // 右下：史海拾贝卡片（提示音、小测入口、变量标记切换）
  const hsAudioBtn = softBtn({ id: 'pyth-hs-audio', label: '播放提示音', x: 24, y: 148, width: 156, height: 48, icon: 'music', tone: 'teal', fontSize: 17, radius: 24, name: '播放提示音按钮' });
  const hsQuizOpenBtn = softBtn({ id: 'pyth-hs-quiz-open', label: '开始历史小测', x: 190, y: 148, width: 190, height: 48, icon: 'target', tone: 'vermilion', fontSize: 18, radius: 24, name: '开始历史小测按钮' });
  const hsFlagBtn = softBtn({ id: 'pyth-hs-flag', label: '切换标记', x: 390, y: 148, width: 146, height: 48, icon: 'bookmark', tone: 'plain', fontSize: 16, radius: 24, name: '切换复习标记按钮' });
  const hsFlagText = t({
    id: 'pyth-hs-flag-text', name: '复习标记动态文本', x: 360, y: 10, width: 180, height: 40,
    text: '标记：{{explore_done}}',
    style: { fontSize: 15, fontWeight: 600, color: C.tealDark, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const hsStoryCard = group(
    [
      shape('roundRect', { id: 'pyth-hs-story-bg', name: '史话卡片底板', x: 0, y: 0, width: 560, height: 216, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-hs-story-icon', name: '史话图标', x: 20, y: 12, width: 42, height: 42, icon: 'book', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 12 }),
      t({ id: 'pyth-hs-story-title', name: '史话标题', x: 72, y: 8, width: 286, height: 44, text: '史海拾贝 · 小测入口', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      hsFlagText,
      t({ id: 'pyth-hs-story-body', name: '史话正文', x: 24, y: 54, width: 512, height: 86, text: '《周髀算经》记载商高答周公「勾三股四弦五」；三国赵爽作弦图注，用四个全等三角形与一个小正方形，把特例变成对任意直角三角形都成立的定理。历史小测共 1 题、即时判分。', style: { fontSize: 16.5, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true } }),
      hsAudioBtn,
      hsQuizOpenBtn,
      hsFlagBtn,
    ],
    { id: 'pyth-hs-story-card', name: '史海拾贝与小测入口卡片', x: 1240, y: 680, width: 560, height: 216 },
  );

  // 悬浮提示条（初始隐藏）
  const hsStoryTip = group(
    [
      shape('roundRect', { id: 'pyth-hs-story-tip-bg', name: '史话提示底板', x: 0, y: 0, width: 560, height: 46, radius: 23, fill: { type: 'solid', color: C.ink }, stroke: { color: C.gold, width: 1.5 } }),
      icon({ id: 'pyth-hs-story-tip-icon', name: '史话提示图标', x: 16, y: 11, width: 24, height: 24, icon: 'info', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'pyth-hs-story-tip-text', name: '史话提示文字', x: 50, y: 6, width: 494, height: 34, text: '提示音内嵌在 HTML 中，离线也能播放；小测答案写入 quiz_score。', style: { fontSize: 16, fontWeight: 500, color: C.onDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-hs-story-tip', name: '史话提示条（初始隐藏）', x: 1240, y: 630, width: 560, height: 46, visible: false },
  );

  // 页脚开场流程提示（初始隐藏，pageEnter 中延迟出现）
  const hsIntroTip = group(
    [
      shape('roundRect', { id: 'pyth-hs-intro-tip-bg', name: '开场提示底板', x: 0, y: 0, width: 370, height: 52, radius: 26, fill: { type: 'solid', color: '#DFF3F0' }, stroke: { color: '#A9DAD4', width: 1.5 } }),
      icon({ id: 'pyth-hs-intro-tip-icon', name: '开场提示图标', x: 16, y: 12, width: 28, height: 28, icon: 'check', color: C.tealDark, strokeWidth: 2.4 }),
      t({ id: 'pyth-hs-intro-tip-text', name: '开场提示文字', x: 52, y: 8, width: 304, height: 36, text: '先读史 · 再配对 · 后小测', style: { fontSize: 18, fontWeight: 600, color: '#145A52', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-hs-intro-tip', name: '开场流程提示（初始隐藏）', x: 1430, y: 908, width: 370, height: 52, visible: false },
  );

  // 历史小测弹层（初始隐藏，由按钮或双击打开）
  const hsQuiz = quiz({
    id: 'pyth-hs-quiz', name: '历史小测选择题', x: 44, y: 126, width: 1152, height: 536,
    prefix: '历史小测 · 第 1 题',
    question: '赵爽弦图中，四个全等直角三角形围成的大正方形边长是 c，中间小正方形的边长是多少？',
    options: [
      { id: 'pyth-hs-opt-a', text: 'b − a', correct: true },
      { id: 'pyth-hs-opt-b', text: 'a + b', correct: false },
      { id: 'pyth-hs-opt-c', text: 'c − a', correct: false },
      { id: 'pyth-hs-opt-d', text: 'b', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '大正方形边长是斜边 c，四个直角三角形的直角边差为 b − a，所以中间小正方形边长为 b − a；由 c² = 4×½ab + (b−a)² 化简得 a² + b² = c²。',
    correctText: '答对了！中间小正方形边长正是 b − a。',
    wrongText: '再想想：四个三角形斜边围成大正方形，中间空隙的边长是两直角边之差。',
    style: {
      questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: C.cardAlt, optionHoverBg: '#EDE2CC',
      accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 26, radius: 22,
    },
    shadow: { enabled: true, color: '#1F2D4A', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.06 },
  });
  const hsQuizNote = t({
    id: 'pyth-hs-quiz-note', name: '小测弦图口诀', x: 44, y: 670, width: 1152, height: 32,
    text: '小贴士：赵爽弦图以形证数——四个全等三角形面积 4×½ab 加上小正方形 (b−a)²，恰好等于大正方形 c²。',
    style: { fontSize: 16, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const hsPassAudio = softBtn({ id: 'pyth-hs-pass-audio', label: '通关提示音', x: 830, y: 24, width: 190, height: 48, icon: 'music', tone: 'gold', fontSize: 18, radius: 24, name: '通关提示音按钮' });
  const hsQuizClose = softBtn({ id: 'pyth-hs-quiz-close', label: '收起小测', x: 1040, y: 24, width: 160, height: 48, icon: 'close', tone: 'plain', fontSize: 18, radius: 24, name: '收起小测按钮' });
  const hsQuizSub = t({
    id: 'pyth-hs-quiz-sub', name: '小测面板说明', x: 64, y: 62, width: 720, height: 48,
    text: '小贴士：答对即写入 quiz_score 变量，回到第 6 页可点亮随堂测验徽章；赵爽用弦图把特例变成了定理。点击「收起小测」回到史话卡片。',
    style: { fontSize: 17, fontWeight: 500, color: C.inkSoft, lineHeight: 1.4, wrap: true },
  });
  const hsPassBadge = group(
    [
      shape('roundRect', { id: 'pyth-hs-pass-badge-bg', name: '通关提示音徽章底板', x: 0, y: 0, width: 370, height: 42, radius: 21, fill: { type: 'solid', color: '#DFF3F0' }, stroke: { color: '#A9DAD4', width: 1.5 } }),
      icon({ id: 'pyth-hs-pass-badge-icon', name: '通关提示音徽章图标', x: 12, y: 9, width: 24, height: 24, icon: 'music', color: C.tealDark, strokeWidth: 2.2 }),
      t({ id: 'pyth-hs-pass-badge-text', name: '通关提示音徽章文字', x: 44, y: 4, width: 316, height: 34, text: '已播放通关提示音 · 可继续完成小测', style: { fontSize: 17, fontWeight: 600, color: '#145A52', valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-hs-pass-badge', name: '通关提示音反馈徽章（初始隐藏）', x: 830, y: 76, width: 370, height: 42, visible: false },
  );
  const hsQuizPanel = group(
    [
      shape('roundRect', { id: 'pyth-hs-quiz-panel-bg', name: '历史小测面板底板', x: 0, y: 0, width: 1240, height: 712, radius: 32, fill: { type: 'solid', color: C.card }, stroke: { color: C.vermilion, width: 2.5 }, shadow: cardShadow }),
      shape('rect', { id: 'pyth-hs-quiz-panel-bar', name: '小测标题强调条', x: 44, y: 22, width: 6, height: 42, radius: 3, fill: { type: 'solid', color: C.vermilion } }),
      t({ id: 'pyth-hs-quiz-title', name: '小测面板标题', x: 64, y: 18, width: 640, height: 46, text: '历史小测 · 赵爽弦图中的小正方形', style: { fontSize: 28, fontWeight: 800, color: C.ink, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      hsQuizSub,
      hsPassAudio,
      hsQuizClose,
      hsPassBadge,
      hsQuiz,
      hsQuizNote,
    ],
    { id: 'pyth-hs-quiz-panel', name: '历史小测弹层（初始隐藏）', x: 340, y: 184, width: 1240, height: 712, visible: false },
  );

  // 页脚导航
  const hsBack = softBtn({ id: 'pyth-hs-back', label: '回到课堂小结', x: 120, y: 908, width: 260, height: 64, icon: 'book', tone: 'plain', fontSize: 22, radius: 32, name: '回到课堂小结按钮' });
  interact(hsBack, 'click', [act.goto('pyth-summary')]);
  const hsLast = softBtn({ id: 'pyth-hs-last', label: '直达分层闯关', x: 396, y: 908, width: 260, height: 64, icon: 'arrowRight', iconPosition: 'right', tone: 'ink', fontSize: 22, radius: 32, name: '直达分层闯关按钮' });
  interact(hsLast, 'click', [act.last()]);
  const hsHint = t({
    id: 'pyth-hs-hint', name: '操作提示', x: 690, y: 922, width: 690, height: 36,
    text: '先读史、再配对与排序，最后点「开始历史小测」检验收获',
    style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const hsFooter = t({
    id: 'pyth-hs-footer', name: '页脚品牌', x: 700, y: 994, width: 520, height: 28,
    text: '勾股定理 · 数学史拓展 · 第 9 页 · 赵爽弦图与勾股数',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', letterSpacing: 1, lineHeight: 1.3, wrap: false },
  });

  // 交给按钮的交互：提示音、小测弹层、变量切换、指针反馈
  const hsAudioClip = animate(hsAudioBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 360, name: '按下强调 · 提示音' });
  const hsOpenClip = animate(hsQuizOpenBtn, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按下强调 · 开始小测' });
  interact(hsAudioBtn, 'click', [act.audio('asset-chime', false)]);
  interact(hsAudioBtn, 'hoverEnter', [act.show('pyth-hs-story-tip', 'fade')]);
  interact(hsAudioBtn, 'hoverLeave', [act.hide('pyth-hs-story-tip', 'fade')]);
  interact(hsAudioBtn, 'pressDown', [act.play('pyth-hs-audio', hsAudioClip.id), act.show('pyth-hs-story-tip', 'fade')]);
  interact(hsAudioBtn, 'pressUp', [act.stop('pyth-hs-audio', hsAudioClip.id, true)]);
  interact(hsAudioBtn, 'doubleClick', [act.audio('asset-chime', false), act.show('pyth-hs-story-tip', 'pop')]);

  interact(hsQuizOpenBtn, 'click', [act.show('pyth-hs-quiz-panel', 'zoom'), act.hide('pyth-hs-story-tip', 'fade')]);
  interact(hsQuizOpenBtn, 'hoverEnter', [act.show('pyth-hs-story-tip', 'fade')]);
  interact(hsQuizOpenBtn, 'hoverLeave', [act.hide('pyth-hs-story-tip', 'fade')]);
  interact(hsQuizOpenBtn, 'pressDown', [act.play('pyth-hs-quiz-open', hsOpenClip.id), act.show('pyth-hs-story-tip', 'fade')]);
  interact(hsQuizOpenBtn, 'pressUp', [act.stop('pyth-hs-quiz-open', hsOpenClip.id, true)]);
  interact(hsQuizOpenBtn, 'doubleClick', [act.show('pyth-hs-quiz-panel', 'zoom'), act.audio('asset-chime', false)]);

  interact(hsFlagBtn, 'click', [act.toggleVar('explore_done')]);
  interact(hsQuizClose, 'click', [act.hide('pyth-hs-quiz-panel', 'fade')]);
  interact(hsPassAudio, 'click', [act.audio('asset-chime', false), act.show('pyth-hs-pass-badge', 'pop')]);
  interact(hsPassAudio, 'doubleClick', [act.audio('asset-chime', false)]);

  interact(p, 'pageEnter', [
    act.hide('pyth-hs-quiz-panel', 'fade'),
    act.hide('pyth-hs-story-tip', 'fade'),
    act.hide('pyth-hs-intro-tip', 'fade'),
    act.wait(700),
    act.show('pyth-hs-intro-tip', 'rise'),
    act.wait(2800),
    act.hide('pyth-hs-intro-tip', 'fade'),
  ]);
  interact(p, 'backgroundClick', [
    act.hide('pyth-hs-quiz-panel', 'fade'),
    act.hide('pyth-hs-story-tip', 'fade'),
    act.hide('pyth-hs-intro-tip', 'fade'),
  ]);

  add(
    p,
    kick, num, title, lead,
    figure, storyFlip,
    tripleTable, tripleCaption, tripleSort,
    historyMatch,
    hsStoryCard, hsStoryTip, hsIntroTip, hsQuizPanel,
    hsBack, hsLast, hsHint, hsFooter,
  );

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(figure, 'slideInLeft', { startMode: 'delay', delay: 200, duration: 620 });
  animate(tripleTable, 'riseIn', { startMode: 'delay', delay: 260, duration: 580 });
  animate(tripleCaption, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(tripleSort, 'riseIn', { startMode: 'delay', delay: 340, duration: 580 });
  animate(historyMatch, 'slideInRight', { startMode: 'delay', delay: 320, duration: 620 });
  animate(hsStoryCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 580 });
  animate(storyFlip, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(hsBack, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(hsLast, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hsHint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(hsFooter, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 760, duration: 480 });
  animate(figure, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(storyFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  [hsCenter, hsTri].forEach((item) => animate(item, 'pop', { trigger: 'click', duration: 520 }));

  richNotes(p, {
    minutes: 4,
    script: '先读左上角赵爽弦图：大正方形边长为 c，由四个全等直角三角形和中间边长为 (b − a) 的小正方形拼成，点击图上两个热点分别查看中间小正方形与全等三角形的说明。接着读中间四组勾股数：3、4、5；5、12、13；8、15、17；7、24、25，并在「验证」一列口算平方和。请一位同学把四组勾股数按斜边 c 从小到大拖拽排序（5 < 13 < 17 < 25）。再完成右侧连线配对：赵爽以弦图证明勾股定理、商高提出「勾三股四弦五」、《周髀算经》是记载勾股定理的古籍、刘徽用青朱出入图割补证明。最后点击「开始历史小测」打开选择题，答对会写入 quiz_score 变量；也可以点「播放提示音」试听内嵌音效，点「切换标记」观察动态文本中 explore_done 的变化。',
    goal: '了解《周髀算经》、商高定理与赵爽弦图的历史地位，能配对人物著作、识别勾股数规律并完成历史小测。',
    points: [
      '赵爽弦图：四个全等直角三角形加一个边长 (b − a) 的小正方形拼成边长 c 的大正方形，c² = 4×½ab + (b−a)²。',
      '《周髀算经》记载商高答周公「勾三股四弦五」，后来赵爽作弦图注、刘徽用青朱出入图继续给出割补证明。',
      '四组勾股数 3,4,5、5,12,13、8,15,17、7,24,25 按斜边 5 < 13 < 17 < 25 从小到大排列。',
      '历史小测正确答案是 b − a；小测只使用已有变量 quiz_score，不新增变量；「切换标记」用 toggle 操作切换 explore_done。',
    ],
    question: '赵爽弦图中，中间小正方形的边长是多少？为什么它能帮助证明 a² + b² = c²？',
    answer: '中间小正方形边长是两直角边之差 b − a，面积 (b − a)²；大正方形面积 c² 等于四个三角形面积 4×½ab 加小正方形面积 (b − a)²，化简得 c² = a² + b²。',
    operation: '点击弦图上的两个热点查看说明；拖动中间四组勾股数完成排序；点击右侧连线完成四组配对；点击「开始历史小测」弹出选择题，答对写入 quiz_score；点击「播放提示音」或「通关提示音」试听内嵌音频；点击「切换标记」可看到右上角动态文本 {{explore_done}} 同步变化；点击页面空白处可收起小测与提示。',
    transition: '历史故事讲完了，最后一页我们进入分层闯关：基础关填空、提升关滑块、挑战关限时选择。',
    board: '赵爽弦图：c² = 4×½ab + (b−a)² = a² + b²；《周髀算经》「勾三股四弦五」',
  });
  return p;
}

// ---------------------------------------------------------------- 10 分层闯关：勾股定理练习
function buildChallengePage(): Page {
  const p = page(
    'pyth-challenge', '分层闯关：勾股定理练习',
    { type: 'gradient', color: '#F5EFE0', color2: '#EAE2CE', angle: 155 },
    { type: 'cube', duration: 560, easing: 'easeInOutCubic' },
  );

  const kick = kicker('pyth-ch-kicker', '分层闯关 · CHALLENGE');
  const num = pageNum('pyth-ch-num', '10 / 10');
  const title = titleNode('pyth-ch-title', '分层闯关：勾股定理练习', 1400);
  const lead = t({
    id: 'pyth-ch-lead', name: '页面导语', x: 122, y: 200, width: 1200, height: 36,
    text: '三关逐级进阶：基础关求斜边与直角边，提升关拖动滑块看变化，挑战关限时选择；先独立思考，再核对答案。',
    style: { fontSize: 22, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const shortcutHint = t({
    id: 'pyth-ch-shortcut-hint', name: '快捷键提示', x: 1360, y: 200, width: 440, height: 36,
    text: '快捷键：F 全屏 · 1 小结 · 2 封面 · H 提示',
    style: { fontSize: 16, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const chFooter = t({
    id: 'pyth-ch-footer', name: '页脚品牌', x: 660, y: 994, width: 600, height: 28,
    text: '勾股定理 · 分层闯关 · 第 10 页',
    style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', letterSpacing: 1, lineHeight: 1.3, wrap: false },
  });

  // 顶部：解题步骤条（不带变量，点击只切换高亮）
  const chStepper = stepper({
    id: 'pyth-ch-stepper', name: '解题步骤条', x: 120, y: 240, width: 1680, height: 122,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'pyth-ch-step-1', title: '① 找斜边', desc: '直角所对、最长的那条边', icon: 'target' },
      { id: 'pyth-ch-step-2', title: '② 套公式', desc: 'a² + b² = c² 写出来', icon: 'edit' },
      { id: 'pyth-ch-step-3', title: '③ 算平方', desc: '先平方再求和或差', icon: 'layers' },
      { id: 'pyth-ch-step-4', title: '④ 开方作答', desc: '取正平方根并检验', icon: 'check' },
    ],
    style: {
      accent: C.vermilion, doneColor: C.teal, lineColor: '#D9CDB8', titleColor: C.ink, descColor: C.inkSoft,
      cardBg: C.card, borderColor: C.line, titleSize: 20, descSize: 16, radius: 16,
    },
    shadow: cardShadow,
  });

  // 基础关：填空题
  const chFill = fillBlank({
    id: 'pyth-ch-fill', name: '基础关填空题', x: 120, y: 374, width: 620, height: 480,
    prefix: '基础关 · 求斜边与直角边',
    question: '在 Rt△ABC 中，∠C = 90°。（1）若 a = 6，b = 8，则斜边 c = ____；（2）若 a = 5，c = 13，则直角边 b = ____。',
    blanks: [
      { id: 'pyth-ch-blank-1', label: '第 1 空 · 斜边 c =', placeholder: '输入数字', answers: ['10'], width: 150 },
      { id: 'pyth-ch-blank-2', label: '第 2 空 · 直角边 b =', placeholder: '输入数字', answers: ['12'], width: 150 },
    ],
    explanation: '（1）斜边 c = √(6² + 8²) = √100 = 10；（2）b = √(13² − 5²) = √144 = 12，已知斜边时要用减法。',
    correctText: '两空全对！斜边用加法，求直角边用减法。',
    wrongText: '再检查一下：先判断谁是斜边，再决定加还是减。',
    variableName: '',
    style: {
      questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, inputBg: C.cardAlt, inputBorder: '#C9B99E',
      focusColor: C.vermilion, accent: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 24, radius: 22,
    },
    shadow: cardShadow,
  });
  const chFillHint = t({
    id: 'pyth-ch-fill-hint', name: '基础关提示', x: 122, y: 864, width: 616, height: 30,
    text: '基础关：先独立填写，再点「提交检查」；答对后到提升关观察斜边变化。',
    style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 提升关：滑块 + 斜边对照
  const chSlider = slider({
    id: 'pyth-ch-slider', name: '直角边 b 长度滑块', x: 20, y: 60, width: 460, height: 90,
    label: '直角边 b（a = 3 固定）', min: 1, max: 15, step: 1, value: 4, unit: 'cm', decimals: 0,
    showValue: true, variableName: '', syncFromVariable: false,
    trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 19,
  });
  const chSliderFormula = t({
    id: 'pyth-ch-slider-formula', name: '斜边公式标签', x: 20, y: 158, width: 180, height: 36,
    text: 'c = √(3² + b²)', background: { type: 'solid', color: '#DFF3F0' }, radius: 10, padding: 4,
    style: { fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const chSliderNote = t({
    id: 'pyth-ch-slider-note', name: '斜边对照说明', x: 210, y: 154, width: 270, height: 88,
    text: 'b = 4 → c = 5；b = 8 → c ≈ 8.5；b = 12 → c ≈ 12.4。b 越大，c 增长越快。',
    style: { fontSize: 16, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true },
  });
  const chSliderCard = group(
    [
      shape('roundRect', { id: 'pyth-ch-slider-card-bg', name: '提升关卡片底板', x: 0, y: 0, width: 500, height: 252, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ch-slider-card-icon', name: '提升关图标', x: 20, y: 12, width: 42, height: 42, icon: 'zoomIn', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 12 }),
      t({ id: 'pyth-ch-slider-card-title', name: '提升关标题', x: 72, y: 10, width: 408, height: 44, text: '提升关 · 拖动滑块观察斜边', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      chSlider,
      chSliderFormula,
      chSliderNote,
    ],
    { id: 'pyth-ch-slider-card', name: '提升关滑块卡片', x: 760, y: 374, width: 500, height: 252 },
  );

  // 挑战关：倒计时 + 选择题
  const chTimer = timer({
    id: 'pyth-ch-timer', name: '挑战关 120 秒倒计时', x: 760, y: 638, width: 500, height: 140,
    mode: 'countdown', duration: 120, autoStart: false, showControls: true, finishedText: '时间到！先回到步骤条复盘',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.vermilion, fontSize: 40, radius: 22 },
    shadow: cardShadow,
  });
  const chQuiz = quiz({
    id: 'pyth-ch-quiz', name: '挑战关选择题', x: 1280, y: 374, width: 520, height: 522,
    prefix: '挑战关 · 限时选择',
    question: '直角三角形的两条直角边分别是 9 和 12，它的斜边是多少？',
    options: [
      { id: 'pyth-ch-opt-a', text: '15', correct: true },
      { id: 'pyth-ch-opt-b', text: '21', correct: false },
      { id: 'pyth-ch-opt-c', text: '13', correct: false },
      { id: 'pyth-ch-opt-d', text: '108', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'quiz_score',
    explanation: '斜边 c = √(9² + 12²) = √(81 + 144) = √225 = 15；不能把两条直角边直接相加。',
    correctText: '回答正确！9-12-15 是 3-4-5 的 3 倍。',
    wrongText: '再想想：先算 9² + 12²，再开平方；21 是把两边直接相加。',
    style: {
      questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: C.cardAlt, optionHoverBg: '#EDE2CC',
      accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 24, radius: 22,
    },
    shadow: cardShadow,
  });

  // 操作按钮：提示音、解题提示、通关庆祝
  const chAudioPlay = softBtn({ id: 'pyth-ch-audio-play', label: '播放提示音', x: 760, y: 790, width: 240, height: 46, icon: 'play', tone: 'teal', fontSize: 18, radius: 23, name: '播放提示音按钮' });
  const chAudioStop = softBtn({ id: 'pyth-ch-audio-stop', label: '停止提示音', x: 1012, y: 790, width: 248, height: 46, icon: 'stop', tone: 'plain', fontSize: 18, radius: 23, name: '停止提示音按钮' });
  const chHintBtn = softBtn({ id: 'pyth-ch-hint-btn', label: '解题提示', x: 760, y: 846, width: 240, height: 46, icon: 'lightbulb', tone: 'ink', fontSize: 18, radius: 23, name: '解题提示按钮' });
  const chCheer = softBtn({ id: 'pyth-ch-cheer', label: '通关庆祝', x: 1012, y: 846, width: 248, height: 46, icon: 'trophy', tone: 'gold', fontSize: 18, radius: 23, name: '通关庆祝按钮' });

  // 隐藏的悬停提示条
  const chTip = group(
    [
      shape('roundRect', { id: 'pyth-ch-tip-bg', name: '悬停提示底板', x: 0, y: 0, width: 500, height: 54, radius: 14, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: '#E6C77B', width: 1.5 } }),
      icon({ id: 'pyth-ch-tip-icon', name: '悬停提示图标', x: 14, y: 14, width: 26, height: 26, icon: 'info', color: '#A06C0A', strokeWidth: 2.2 }),
      t({ id: 'pyth-ch-tip-text', name: '悬停提示文字', x: 50, y: 8, width: 440, height: 38, text: '提示：点击或双击按钮可播放提示音；按 H 查看解题提示。', style: { fontSize: 16, fontWeight: 500, color: '#5B430B', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ch-tip', name: '按钮悬停提示条（初始隐藏）', x: 760, y: 724, width: 500, height: 54, visible: false },
  );

  // 隐藏的解题提示卡（H 键 / 按钮切换）
  const chHintClose = softBtn({ id: 'pyth-ch-hint-close', label: '知道了', x: 608, y: 20, width: 132, height: 44, icon: 'check', tone: 'gold', fontSize: 17, radius: 22, name: '收起解题提示按钮' });
  const chHintCard = group(
    [
      shape('roundRect', { id: 'pyth-ch-hint-card-bg', name: '解题提示卡底板', x: 0, y: 0, width: 760, height: 228, radius: 24, fill: { type: 'solid', color: C.ink }, stroke: { color: C.gold, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ch-hint-card-icon', name: '解题提示图标', x: 26, y: 20, width: 44, height: 44, icon: 'lightbulb', color: C.gold, strokeWidth: 2.2, background: { type: 'solid', color: '#2B4168' }, radius: 12 }),
      t({ id: 'pyth-ch-hint-card-title', name: '解题提示标题', x: 84, y: 16, width: 500, height: 44, text: '解题提示 · 四步通关', style: { fontSize: 26, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      chHintClose,
      t({
        id: 'pyth-ch-hint-card-body', name: '解题提示正文', x: 28, y: 74, width: 704, height: 134,
        text: '① 找斜边：直角所对、最长的那条边，题中常用 AB 或 c 表示，先圈出斜边。\n② 套公式：a² + b² = c²；已知斜边求直角边时，改写成 b² = c² − a²。\n③ 算平方：先平方再求和或差，切忌把两条直角边直接相加当成斜边。\n④ 开方作答：结果取正平方根，并代回原式检验，最后别漏写单位。',
        style: { fontSize: 19, fontWeight: 500, color: '#C9D4E6', lineHeight: 1.55, wrap: true },
      }),
    ],
    { id: 'pyth-ch-hint-card', name: '解题提示卡（初始隐藏）', x: 580, y: 286, width: 760, height: 228, visible: false },
  );

  // 隐藏的通关 / 待巩固反馈
  const chSuccess = group(
    [
      shape('roundRect', { id: 'pyth-ch-success-bg', name: '通关反馈底板', x: 0, y: 0, width: 500, height: 84, radius: 18, fill: { type: 'solid', color: '#ECFDF5' }, stroke: { color: '#34D399', width: 2 } }),
      icon({ id: 'pyth-ch-success-icon', name: '通关反馈图标', x: 18, y: 22, width: 40, height: 40, icon: 'trophy', color: '#047857', strokeWidth: 2.2 }),
      t({ id: 'pyth-ch-success-text', name: '通关反馈文字', x: 70, y: 10, width: 412, height: 64, text: '闯关成功！三关练习全部完成。\n记得回到课堂小结复述公式与四步法。', style: { fontSize: 20, fontWeight: 600, color: '#065F46', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'pyth-ch-success', name: '通关成功反馈（初始隐藏）', x: 760, y: 506, width: 500, height: 84, visible: false },
  );
  const chRetry = group(
    [
      shape('roundRect', { id: 'pyth-ch-retry-bg', name: '待巩固反馈底板', x: 0, y: 0, width: 500, height: 84, radius: 18, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: '#E6C77B', width: 2 } }),
      icon({ id: 'pyth-ch-retry-icon', name: '待巩固反馈图标', x: 18, y: 22, width: 40, height: 40, icon: 'target', color: '#A06C0A', strokeWidth: 2.2 }),
      t({ id: 'pyth-ch-retry-text', name: '待巩固反馈文字', x: 70, y: 10, width: 412, height: 64, text: '挑战关还没答对：先完成右侧选择题。\n再点「通关庆祝」，系统会按 quiz_score 给出反馈。', style: { fontSize: 19, fontWeight: 600, color: '#5B430B', lineHeight: 1.5, wrap: true } }),
    ],
    { id: 'pyth-ch-retry', name: '待巩固反馈（初始隐藏）', x: 760, y: 506, width: 500, height: 84, visible: false },
  );

  // 隐藏的欢迎提示（pageEnter 中延迟出现再收起）
  const chWelcome = group(
    [
      shape('roundRect', { id: 'pyth-ch-welcome-bg', name: '欢迎提示底板', x: 0, y: 0, width: 760, height: 52, radius: 26, fill: { type: 'solid', color: C.ink }, stroke: { color: C.gold, width: 1.5 }, shadow: cardShadow }),
      icon({ id: 'pyth-ch-welcome-icon', name: '欢迎提示图标', x: 18, y: 12, width: 28, height: 28, icon: 'sparkles', color: C.gold, strokeWidth: 2.2 }),
      t({ id: 'pyth-ch-welcome-text', name: '欢迎提示文字', x: 54, y: 8, width: 690, height: 36, text: '闯关开始！按 1 去课堂小结、按 2 回封面、按 H 查看解题提示，祝你好运！', style: { fontSize: 18, fontWeight: 600, color: C.onDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-ch-welcome', name: '闯关欢迎提示（初始隐藏）', x: 640, y: 252, width: 760, height: 52, visible: false },
  );

  // 页脚导航
  const chBackSummary = softBtn({ id: 'pyth-ch-back-summary', label: '回到课堂小结', x: 120, y: 908, width: 256, height: 64, icon: 'book', tone: 'plain', fontSize: 22, radius: 32, name: '回到课堂小结按钮' });
  const chCover = softBtn({ id: 'pyth-ch-cover', label: '返回封面', x: 392, y: 908, width: 220, height: 64, icon: 'home', tone: 'ink', fontSize: 22, radius: 32, name: '返回封面按钮' });
  const chReset = softBtn({ id: 'pyth-ch-reset', label: '重置本页', x: 628, y: 908, width: 200, height: 64, icon: 'refresh', tone: 'teal', fontSize: 22, radius: 32, name: '重置本页按钮' });
  const chPrev = softBtn({ id: 'pyth-ch-prev', label: '上一页：数学史', x: 1540, y: 908, width: 260, height: 64, icon: 'arrowLeft', tone: 'plain', fontSize: 21, radius: 32, name: '上一页数学史按钮' });
  const chHintText = t({
    id: 'pyth-ch-hint-text', name: '操作提示', x: 856, y: 922, width: 660, height: 36,
    text: '按 H 显示解题提示 · 点击空白处收起提示 · 按 1 / 2 跳转小结 / 封面 · F 全屏',
    style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3, wrap: false },
  });

  // 手动强调片段（按下缩放）
  const audioPlayClip = animate(chAudioPlay, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 360, name: '按下强调 · 播放提示音' });
  const audioStopClip = animate(chAudioStop, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 360, name: '按下强调 · 停止提示音' });
  const hintPressClip = animate(chHintBtn, 'pop', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 360, name: '按下强调 · 解题提示' });
  const cheerPressClip = animate(chCheer, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 420, name: '按下强调 · 通关庆祝' });
  const resetPressClip = animate(chReset, 'pulse', { trigger: 'manual', startMode: 'delay', delay: 0, duration: 320, name: '按下强调 · 重置本页' });

  // 提示音按钮：click / doubleClick 播放、hover 显示提示、pressDown 缩放、pressUp 复位
  interact(chAudioPlay, 'click', [act.audio('asset-chime', false)]);
  interact(chAudioPlay, 'doubleClick', [act.audio('asset-chime', false), act.show('pyth-ch-tip', 'pop')]);
  interact(chAudioPlay, 'hoverEnter', [act.show('pyth-ch-tip', 'fade')]);
  interact(chAudioPlay, 'hoverLeave', [act.hide('pyth-ch-tip', 'fade')]);
  interact(chAudioPlay, 'pressDown', [act.play('pyth-ch-audio-play', audioPlayClip.id), act.show('pyth-ch-tip', 'fade')]);
  interact(chAudioPlay, 'pressUp', [act.stop('pyth-ch-audio-play', audioPlayClip.id, true)]);

  interact(chAudioStop, 'click', [act.stopAudio()]);
  interact(chAudioStop, 'hoverEnter', [act.show('pyth-ch-tip', 'fade')]);
  interact(chAudioStop, 'hoverLeave', [act.hide('pyth-ch-tip', 'fade')]);
  interact(chAudioStop, 'pressDown', [act.play('pyth-ch-audio-stop', audioStopClip.id)]);
  interact(chAudioStop, 'pressUp', [act.stop('pyth-ch-audio-stop', audioStopClip.id, true)]);

  interact(chHintBtn, 'click', [act.toggle('pyth-ch-hint-card', 'rise')]);
  interact(chHintBtn, 'doubleClick', [act.audio('asset-chime', false), act.show('pyth-ch-hint-card', 'pop')]);
  interact(chHintBtn, 'hoverEnter', [act.show('pyth-ch-tip', 'fade')]);
  interact(chHintBtn, 'hoverLeave', [act.hide('pyth-ch-tip', 'fade')]);
  interact(chHintBtn, 'pressDown', [act.play('pyth-ch-hint-btn', hintPressClip.id)]);
  interact(chHintBtn, 'pressUp', [act.stop('pyth-ch-hint-btn', hintPressClip.id, true)]);

  interact(chCheer, 'click', [
    act.audio('asset-chime', false),
    act.branch(
      when('quiz_score', 'eq', 'correct'),
      [act.show('pyth-ch-success', 'pop'), act.hide('pyth-ch-retry', 'fade')],
      [act.show('pyth-ch-retry', 'pop'), act.hide('pyth-ch-success', 'fade')],
    ),
    act.wait(2600),
    act.hide('pyth-ch-success', 'fade'),
    act.hide('pyth-ch-retry', 'fade'),
  ]);
  interact(chCheer, 'hoverEnter', [act.show('pyth-ch-tip', 'fade')]);
  interact(chCheer, 'hoverLeave', [act.hide('pyth-ch-tip', 'fade')]);
  interact(chCheer, 'pressDown', [act.play('pyth-ch-cheer', cheerPressClip.id)]);
  interact(chCheer, 'pressUp', [act.stop('pyth-ch-cheer', cheerPressClip.id, true)]);

  interact(chReset, 'click', [act.setVar('quiz_score', '0'), act.resetPage()]);
  interact(chReset, 'hoverEnter', [act.show('pyth-ch-tip', 'fade')]);
  interact(chReset, 'hoverLeave', [act.hide('pyth-ch-tip', 'fade')]);
  interact(chReset, 'pressDown', [act.play('pyth-ch-reset', resetPressClip.id)]);
  interact(chReset, 'pressUp', [act.stop('pyth-ch-reset', resetPressClip.id, true)]);

  interact(chBackSummary, 'click', [act.goto('pyth-summary')]);
  interact(chCover, 'click', [act.first()]);
  interact(chPrev, 'click', [act.prev()]);
  interact(chHintClose, 'click', [act.hide('pyth-ch-hint-card', 'fade')]);

  // 页面级交互：pageEnter 自动编排（含 wait）、backgroundClick 重置显隐、keyDown 快捷键
  interact(p, 'pageEnter', [
    act.setVar('quiz_score', '0'),
    act.hide('pyth-ch-hint-card', 'fade'),
    act.hide('pyth-ch-tip', 'fade'),
    act.hide('pyth-ch-success', 'fade'),
    act.hide('pyth-ch-retry', 'fade'),
    act.wait(650),
    act.show('pyth-ch-welcome', 'rise'),
    act.wait(2800),
    act.hide('pyth-ch-welcome', 'fade'),
  ]);
  interact(p, 'backgroundClick', [
    act.hide('pyth-ch-hint-card', 'fade'),
    act.hide('pyth-ch-tip', 'fade'),
    act.hide('pyth-ch-success', 'fade'),
    act.hide('pyth-ch-retry', 'fade'),
    act.hide('pyth-ch-welcome', 'fade'),
  ]);
  interact(p, 'keyDown', [act.fullscreen(false)], { key: 'f' });
  interact(p, 'keyDown', [act.goto('pyth-summary')], { key: '1' });
  interact(p, 'keyDown', [act.first()], { key: '2' });
  interact(p, 'keyDown', [act.toggle('pyth-ch-hint-card', 'rise')], { key: 'h' });

  add(
    p,
    kick, num, title, lead, shortcutHint, chStepper,
    chFill, chFillHint, chSliderCard, chTimer, chAudioPlay, chAudioStop, chHintBtn, chCheer, chQuiz,
    chTip, chHintCard, chSuccess, chRetry, chWelcome,
    chBackSummary, chCover, chReset, chHintText, chPrev, chFooter,
  );

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0, duration: 480 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 580 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 520 });
  animate(shortcutHint, 'fadeIn', { startMode: 'delay', delay: 180, duration: 520 });
  animate(chStepper, 'slideInLeft', { startMode: 'delay', delay: 210, duration: 620 });
  animate(chFill, 'slideInLeft', { startMode: 'delay', delay: 300, duration: 620 });
  animate(chFillHint, 'fadeIn', { startMode: 'afterPrev', delay: 20, duration: 460 });
  animate(chSliderCard, 'riseIn', { startMode: 'delay', delay: 360, duration: 600 });
  animate(chTimer, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(chQuiz, 'slideInRight', { startMode: 'delay', delay: 380, duration: 620 });
  animate(chAudioPlay, 'riseIn', { startMode: 'delay', delay: 520, duration: 480 });
  animate(chAudioStop, 'riseIn', { startMode: 'withPrev', delay: 60, duration: 480 });
  animate(chHintBtn, 'riseIn', { startMode: 'withPrev', delay: 120, duration: 480 });
  animate(chCheer, 'riseIn', { startMode: 'withPrev', delay: 180, duration: 480 });
  animate(chBackSummary, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(chCover, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(chReset, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(chPrev, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(chHintText, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(chFooter, 'fadeIn', { startMode: 'withPrev', delay: 120, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 760, duration: 480 });

  richNotes(p, {
    minutes: 5,
    script: '先看顶部步骤条，带学生复述解题四步：找斜边 → 套公式 → 算平方 → 开方作答，可点击步骤切换高亮。基础关：在 Rt△ABC 中，∠C = 90°，若 a = 6、b = 8，则斜边 c = 10；若 a = 5、c = 13，则直角边 b = 12；填完后点「提交检查」，错题先看解析再重做。提升关：拖动「直角边 b（a = 3 固定）」滑块，观察显示的 b 值与右侧斜边对照：b = 4 时 c = 5，b = 8 时 c ≈ 8.5，b = 12 时 c ≈ 12.4，b 越大 c 增长越快。挑战关：独立完成选择题（答案 15，因为 9² + 12² = 225，√225 = 15），可点击计时器开始 120 秒倒计时。按 H 键、点击「解题提示」或按 1 / 2 跳转到课堂小结 / 封面；点击空白处收起提示；「播放提示音」「通关庆祝」可试听内嵌音频，双击按钮也会播放提示音。',
    goal: '分层完成斜边与直角边计算、滑块观察与限时选择，形成「找斜边 → 套公式 → 算平方 → 开方作答」的稳定解题流程。',
    points: [
      '基础关：a = 6、b = 8 时 c = 10；a = 5、c = 13 时 b = 12，已知斜边求直角边要用减法。',
      '提升关：a = 3 固定时 c = √(9 + b²)，b = 4 时 c = 5，b 越大 c 增长越快。',
      '挑战关：9-12-15 是 3-4-5 的 3 倍，答案 15；答题结果写入 quiz_score，通关庆祝按 quiz_score = correct 分支给出反馈。',
      '快捷键：F 全屏、1 跳到课堂小结、2 返回封面、H 显示或隐藏解题提示；点击空白处收起全部提示与反馈。',
    ],
    question: '当已知斜边 13 和一条直角边 5 时，求另一条直角边应使用加法还是减法？为什么？',
    answer: '用减法：b² = c² − a² = 13² − 5² = 169 − 25 = 144，所以 b = 12；因为 13 已是斜边，不能再用加法。',
    operation: '先完成左侧填空并点「提交检查」，再拖动滑块对照斜边数值，最后完成右侧选择题并可开启倒计时；按 H 或点「解题提示」显示四步法提示卡，点击空白处收起；「通关庆祝」会播放提示音并按 quiz_score 给出分支反馈；底部按钮可回到课堂小结、返回封面、重置本页或返回上一页数学史。',
    transition: '三关全部通过后，请回到课堂小结复述公式，并把「找斜边 → 套公式 → 算平方 → 开方作答」用到新的题目里。',
    board: 'a=6,b=8 ⇒ c=10；a=5,c=13 ⇒ b=12；9²+12²=225 ⇒ c=15',
  });
  return p;
}

/** 创建“勾股定理：直角三角形三边的关系”课件兼功能示例模板项目（10 页，1920×1080） */
export function createPythagorasTemplate(): Project {
  const pages = [
    buildCoverPage(),
    buildGoalsPage(),
    buildExplorePage(),
    buildProofPage(),
    buildApplyPage(),
    buildQuizPage(),
    buildLabPage(),
    buildSummaryPage(),
    buildHistoryPage(),
    buildChallengePage(),
  ];

  const project = makeProject({
    name: '勾股定理：直角三角形三边的关系',
    description: '人教版八年级数学互动课件，同时作为产品功能示例：10 页覆盖 20 类节点（原 15 类加步骤条、滑块、填空题、拖拽排序、连线配对）、全部 15 种交互动作、6 类节点事件、4 类页面事件、6 组动画预设与内嵌 SVG / 音频素材；在原有 8 页基础上新增数学史拓展页与分层闯关练习页。',
    templateId: 'pythagoras',
    pages,
    variables: vars(['quiz_score', '0'], ['demo_likes', '0'], ['explore_done', 'no']),
  });

  project.assets = [
    { id: 'asset-grid', name: '方格纸背景.svg', kind: 'image', mime: 'image/svg+xml', dataUrl: ASSET_GRID_URL, width: 1920, height: 1080 },
    { id: 'asset-cover-art', name: '勾股定理示意图.svg', kind: 'image', mime: 'image/svg+xml', dataUrl: ASSET_COVER_ART_URL, width: 560, height: 560 },
    { id: 'asset-zhaoshuang', name: '赵爽弦图.svg', kind: 'image', mime: 'image/svg+xml', dataUrl: ASSET_ZHAOSHUANG_URL, width: 560, height: 560 },
    { id: 'asset-chime', name: '课堂提示音.wav', kind: 'audio', mime: 'audio/wav', dataUrl: ASSET_CHIME_URL, size: 10924 },
  ] satisfies Asset[];

  // 游戏化后处理：勾股密室玩法（主题、徽章、学习路径、按拍入场、语义转场与题目行为）
  applyTemplateGameFeel(project, {
    theme: 'classroom',
    badges: [
      badge('badge-area', '面积侦探', '连续 2 题首次作答正确', 'search', { kind: 'firstTryStreak', count: 2 }),
      badge('badge-chord', '弦图解密者', '2 题以上首答正确率 80%', 'shapes', { kind: 'firstTryAccuracy', min: 0.8, minQuestions: 2 }),
      badge('badge-zhaoshuang', '赵爽之印', '3 题无提示全对', 'star', { kind: 'noHintPerfect', minQuestions: 3 }),
      badge('badge-triple', '勾股数猎人', '累计表现分达到 450', 'target', { kind: 'scoreAtLeast', points: 450 }),
      badge('badge-museum', '史料馆馆长', '经验等级达到 Lv.2', 'book', { kind: 'levelAtLeast', level: 2 }),
      badge('badge-combo', '连击达人', '达成 3 连击', 'fire', { kind: 'comboPeak', count: 3 }),
      badge('badge-master', '密室大师', '完成全部必答题', 'trophy', { kind: 'completeAll' }),
    ],
    path: [
      pathNode('lp-pyth-1', '入口简报', 'pyth-goals'),
      pathNode('lp-pyth-2', '面积密室', 'pyth-explore'),
      pathNode('lp-pyth-3', '弦图密室', 'pyth-proof'),
      pathNode('lp-pyth-4', '应用回廊', 'pyth-apply'),
      pathNode('lp-pyth-5', '随堂试炼', 'pyth-quiz'),
      pathNode('lp-pyth-6', '史料馆', 'pyth-history'),
      pathNode('lp-pyth-7', '终极闯关', 'pyth-challenge'),
    ],
    chapters: {
      'pyth-explore': { index: '01', total: '04', title: '面积密室', subtitle: '用面积拼图发现三边关系' },
      'pyth-proof': { index: '02', total: '04', title: '弦图密室', subtitle: '用赵爽弦图证明勾股定理' },
      'pyth-quiz': { index: '03', total: '04', title: '随堂试炼', subtitle: '随堂测验检验探究成果' },
      'pyth-challenge': { index: '04', total: '04', title: '终极闯关', subtitle: '分层闯关挑战勾股定理' },
    },
    transitions: {
      'pyth-goals': 'slideLeft',
      'pyth-apply': 'push',
      'pyth-lab': 'zoom',
      'pyth-history': 'slideRight',
    },
    goalCard: {
      title: '目标：破解勾股密室机关',
      points: ['发现 a²+b²=c²', '用弦图说明为什么', '闯过三层练习'],
      minutes: 40,
      rewardPreview: '密室大师徽章',
    },
    hook: { text: '9 + 16 为什么恰好等于 25？', x: 1180, y: 900, width: 600, height: 64 },
  });

  return project;
}
