/**
 * 内置模板：勾股定理：直角三角形三边的关系
 * 人教版八年级数学互动课件，同时作为产品旗舰示例项目：
 * 方格纸 + 墨蓝 + 朱红的手写数学笔记视觉，30 页覆盖 20 类节点
 * （原 15 类 + 步骤条、滑块、填空题、拖拽排序、连线配对）、
 * 全部 15 种交互动作、6 类节点事件、4 类页面事件（pageEnter / pageLeave /
 * keyDown / backgroundClick）与 6 组动画预设。
 * 第 9 页「数学史：赵爽弦图与勾股数」、第 10–29 页三章拓展
 * （04 勾股游乐场 / 05 生活测量局 / 06 思维挑战营）与第 30 页「分层闯关」
 * 共同构成完整体验；全课 30 页，共约 76 分钟。
 */

import { createBlankClip } from '@/shared/animationPresets';
import { SERIF_FONT } from '@/shared/palette';
import type { Action, Asset, ButtonNode, GroupNode, Page, Project, SceneNode, ShapeNode, TextNode } from '@/shared/types';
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

  const num = pageNum('pyth-cv-num', '01 / 30', true);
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
    id: 'pyth-cv-hint', name: '操作提示', x: 700, y: 866, width: 400, height: 36, text: '点击开始探究 · 共 30 页',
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
    script: '先看右侧 3-4-5 示意图：三条边外侧正方形面积分别是 9、16、25。本节课为人教版八年级数学第 17 章《勾股定理》，共 30 页。请先猜一猜两个小正方形面积之和与大正方形的关系，再点击「开始探究」（使用 gotoPage next 翻到下一页）；可点「全屏演示」或按 F 全屏。本课件也是平台功能示例，第 7 页可体验所有交互动作。今天的路线是：先数方格发现规律，再用赵爽弦图说明为什么，接着解决梯子与旗杆问题，然后走进数学史，并在三章拓展中闯荡勾股游乐场、生活测量局与思维挑战营，最后完成分层闯关。',
    goal: '用 3-4-5 示意图激发猜想，明确本课主题 a² + b² = c² 与 30 页学习路线。',
    points: [
      '右侧示意图中三个正方形面积分别为 9、16、25，先让学生猜两个小正方形面积之和与大正方形面积的关系。',
      '本课共 30 页：先完成前 9 页基础探究，再进入三章拓展（勾股游乐场、生活测量局、思维挑战营），最后到第 30 页分层闯关。',
      '第 9 页讲《周髀算经》与赵爽弦图；第 10–29 页是三章共 20 页拓展，第 30 页是基础关、提升关、挑战关三层练习。',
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

  const num = pageNum('pyth-gl-num', '02 / 30');
  const kick = kicker('pyth-gl-kicker', '勾股四问 · LEARNING MAP');
  const title = titleNode('pyth-gl-title', '勾股定理，四件事先弄明白', 1100);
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
  const num = pageNum('pyth-ex-num', '03 / 30');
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
  const num = pageNum('pyth-pr-num', '04 / 30');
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
  const num = pageNum('pyth-ap-num', '05 / 30');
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

  const kick = kicker('pyth-qz-kicker', '勾股小测 · SIDE CHECK');
  const num = pageNum('pyth-qz-num', '06 / 30');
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
      t({ id: 'pyth-qz-tips-title', name: '便签标题', x: 104, y: 32, width: 400, height: 48, text: '勾股两步法', style: { fontSize: 28, fontWeight: 700, color: C.goldInk, lineHeight: 1.4 } }),
      t({ id: 'pyth-qz-tips-text', name: '便签正文', x: 34, y: 106, width: 492, height: 150, text: '① 先找斜边——最长边、直角所对的边；\n② 再套公式——两直角边平方和等于斜边平方，\n开方取正数。', style: { fontSize: 22, fontWeight: 400, color: '#56431D', lineHeight: 1.7, wrap: true } }),
    ],
    { id: 'pyth-qz-tips', name: '勾股两步法便签', x: 1240, y: 240, width: 560, height: 272 },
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
  const num = pageNum('pyth-lab-num', '07 / 30');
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
  interact(btnShow, 'click', [act.show('pyth-lab-tip-card', 'zoom'), act.report('correct', { source: 'exploration', label: 'pyth-lab-tip', scoreWeight: 0.5 }), act.setState('pyth-lab-tip-card', 'shown')]);
  const btnHide = softBtn({ id: 'pyth-lab-btn-hide', label: '隐藏', x: 148, y: 98, width: 112, height: 46, icon: 'eyeOff', tone: 'plain' });
  interact(btnHide, 'click', [act.hide('pyth-lab-tip-card', 'fade'), act.setState('pyth-lab-tip-card', 'hidden')]);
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
  interact(btnResetPage, 'click', [act.resetScenario([]), act.resetPage()]);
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
    id: 'pyth-sm-kicker', name: '栏目眉标', x: 120, y: 82, width: 600, height: 36, text: '勾股要点 · KEY NOTES',
    style: { fontSize: 20, fontWeight: 700, color: C.gold, letterSpacing: 4, valign: 'middle', lineHeight: 1.3 },
  });
  const num = pageNum('pyth-sm-num', '08 / 30', true);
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
  const nextBtn = btn({
    id: 'pyth-sm-next', name: '继续：数学史按钮', x: 976, y: 904, width: 280, height: 68, label: '继续：数学史', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.tealLight, hoverBackground: '#7CE8DC', textColor: C.dark, fontSize: 25, fontWeight: 700, radius: 34, borderColor: C.tealLight, borderWidth: 0, paddingX: 26 },
  });
  interact(nextBtn, 'click', [act.goto('pyth-history')]);
  const hint = t({
    id: 'pyth-sm-hint', name: '操作提示', x: 1284, y: 922, width: 520, height: 36, text: '「继续：数学史」进入拓展，或「重新开始放映」从头播放',
    style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle' },
  });

  add(p, confetti, kick, title, num, ...cards, closing, watermark, replayBtn, backBtn, restartBtn, nextBtn, hint);
  // 点击空白画布打开本页段末小结（演示 showSummary 动作与 section 配置）
  interact(p, 'backgroundClick', [act.showSummary('pyth-summary')]);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 80, duration: 620 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 180 + i * 60, duration: 560 }));
  animate(closing, 'riseIn', { startMode: 'delay', delay: 500, duration: 600 });
  animate(watermark, 'fadeIn', { startMode: 'delay', delay: 620, duration: 700 });
  animate(replayBtn, 'zoomIn', { startMode: 'delay', delay: 700, duration: 500 });
  animate(backBtn, 'zoomIn', { startMode: 'delay', delay: 740, duration: 500 });
  animate(restartBtn, 'zoomIn', { startMode: 'delay', delay: 780, duration: 500 });
  animate(nextBtn, 'zoomIn', { startMode: 'delay', delay: 820, duration: 500 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 880, duration: 520 });

  richNotes(p, {
    minutes: 2,
    script: '对照四张卡片小结：定理内容、认准斜边、常见勾股数、证明思想（拼图 → 等面积 → 化简）。请学生合上笔记用一句话复述勾股定理，并说出斜边的两个特征：直角所对、最长。带读金句“数学之美，在于一个简洁的式子，解释了千万个直角三角形”。「再学一遍」回第 3 页；「回到封面」使用 gotoPage first 回第 1 页；「继续：数学史」进入第 9 页数学史拓展；「重新开始放映」调用 restart 重置变量并从头播放。进入本页时彩带自动播放一次（effect：autoPlay = true、loop = false）。',
    goal: '用四张卡片收束全课，能一句话复述勾股定理，并说出斜边特征、常见勾股数与证明思想。',
    points: [
      '定理内容：直角三角形两直角边的平方和等于斜边的平方，即 a² + b² = c²。',
      '认准斜边：斜边是直角所对的边，也是最长的边；已知两边求第三边时先判断谁是斜边。',
      '常见勾股数：3,4,5；6,8,10；5,12,13；8,15,17；7,24,25，同乘正整数仍成立。',
      '证明思想：拼图 → 等面积 → 化简；赵爽弦图、总统证法与面积割补都在说明同一个等式。',
    ],
    question: '合上笔记，用一句话说说勾股定理，并说出斜边的两个特征。',
    answer: '直角三角形两条直角边的平方和等于斜边的平方，即 a² + b² = c²；斜边是直角所对的边，也是最长边。',
    operation: '带读金句后，请学生齐声复述定理；点击「再学一遍」回第 3 页，点击「回到封面」使用 gotoPage first 回第 1 页，点击「继续：数学史」进入第 9 页，点击「重新开始放映」调用 restart 重置变量并从头播放。进入本页时彩带特效自动播放一次（autoPlay = true、loop = false）。',
    transition: '课堂小结之后还有数学史拓展：第 9 页我们去看《周髀算经》与赵爽弦图；随后是三章共 20 页拓展玩法，第 30 页挑战三关练习。',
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
  const num = pageNum('pyth-hs-num', '09 / 30');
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
    correctText: '勾股史料全对！',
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
  const hsLast = softBtn({ id: 'pyth-hs-last', label: '继续：勾股游乐场', x: 396, y: 908, width: 300, height: 64, icon: 'arrowRight', iconPosition: 'right', tone: 'ink', fontSize: 22, radius: 32, name: '继续：勾股游乐场按钮' });
  interact(hsLast, 'click', [act.goto('pyth-ext10-chapter')]);
  const hsEnd = softBtn({ id: 'pyth-hs-end', label: '直达分层闯关', x: 1470, y: 908, width: 240, height: 64, icon: 'target', tone: 'plain', fontSize: 20, radius: 32, name: '直达分层闯关按钮' });
  interact(hsEnd, 'click', [act.last()]);
  const hsHint = t({
    id: 'pyth-hs-hint', name: '操作提示', x: 716, y: 922, width: 660, height: 36,
    text: '先读史、再配对与排序，点「开始历史小测」检验收获，再进勾股游乐场',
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
    hsBack, hsLast, hsEnd, hsHint, hsFooter,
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
  animate(hsEnd, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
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
    operation: '点击弦图上的两个热点查看说明；拖动中间四组勾股数完成排序；点击右侧连线完成四组配对；点击「开始历史小测」弹出选择题，答对写入 quiz_score；点击「播放提示音」或「通关提示音」试听内嵌音频；点击「切换标记」可看到右上角动态文本 {{explore_done}} 同步变化；点「继续：勾股游乐场」进入第 10 页章节过场；点击页面空白处可收起小测与提示。',
    transition: '历史故事讲完了，接下来进入三章拓展：先在勾股游乐场玩六关，再到生活测量局做任务，最后在思维挑战营把勾股定理用得更远，第 30 页还有分层闯关等着你。',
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
  const num = pageNum('pyth-ch-num', '30 / 30');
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
    text: '勾股定理 · 分层闯关 · 第 30 页',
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

// ================================================================ 拓展页（第 10–29 页）
// 三章共 20 页：04 勾股游乐场（10–15）、05 生活测量局（16–22）、06 思维挑战营（23–29）。
// 每页均为 2 分钟微课，含动态文本、分支、计分题与通关反馈；原“分层闯关”页顺延为第 30 页。

/** 拓展页眉标三件套：栏目眉标 + 页码角标 + 页面标题 */
function extHeader(prefix: string, numText: string, kickerText: string, titleText: string, options: { dark?: boolean; kickerColor?: string; titleWidth?: number; titleSize?: number } = {}): { kick: TextNode; num: TextNode; title: TextNode } {
  const dark = options.dark ?? false;
  const kick = kicker(`${prefix}-kicker`, kickerText, options.kickerColor ?? C.vermilion);
  const num = pageNum(`${prefix}-num`, numText, dark);
  const title = titleNode(`${prefix}-title`, titleText, options.titleWidth ?? 1420, options.titleSize ?? 54, dark ? C.onDark : C.ink);
  return { kick, num, title };
}

/** 拓展页导语（单行，位于标题下方） */
function extLead(id: string, text: string, width = 1540, color: string = C.inkSoft): TextNode {
  return t({
    id, name: '页面导语', x: 122, y: 200, width, height: 40, text,
    style: { fontSize: 22, fontWeight: 500, color, valign: 'middle', lineHeight: 1.4, wrap: false },
  });
}

/** 通关成功横幅（初始隐藏，由交互 show 触发；可带“下一步”按钮） */
function extSuccessBanner(input: { id: string; x: number; y: number; width: number; height: number; title: string; body: string; button?: { id: string; label: string; pageId: string } }): GroupNode {
  const hasButton = !!input.button;
  const children: SceneNode[] = [
    shape('roundRect', { id: `${input.id}-bg`, name: '成功横幅底板', x: 0, y: 0, width: input.width, height: input.height, radius: 28, fill: { type: 'solid', color: '#ECFDF5' }, stroke: { color: '#34D399', width: 2.5 }, shadow: cardShadow }),
    icon({ id: `${input.id}-icon`, name: '成功横幅图标', x: 28, y: 26, width: 68, height: 68, icon: 'trophy', color: '#047857', strokeWidth: 2.2, background: { type: 'solid', color: '#D1FAE5' }, radius: 20 }),
    t({ id: `${input.id}-title`, name: '成功横幅标题', x: 116, y: 22, width: input.width - 150, height: 46, text: input.title, style: { fontSize: 31, fontWeight: 800, color: '#065F46', lineHeight: 1.35, valign: 'middle', wrap: false } }),
    t({ id: `${input.id}-body`, name: '成功横幅说明', x: 116, y: 72, width: input.width - 150, height: hasButton ? input.height - 136 : input.height - 90, text: input.body, style: { fontSize: 21, fontWeight: 600, color: '#065F46', lineHeight: 1.55, wrap: true } }),
  ];
  if (input.button) {
    const b = softBtn({ id: input.button.id, label: input.button.label, x: 116, y: input.height - 60, width: 280, height: 46, icon: 'arrowRight', iconPosition: 'right', tone: 'teal', fontSize: 19, radius: 23, name: '成功横幅下一步按钮' });
    interact(b, 'click', [act.goto(input.button.pageId)]);
    children.push(b);
  }
  return group(children, { id: input.id, name: '通关成功横幅（初始隐藏）', x: input.x, y: input.y, width: input.width, height: input.height, visible: false });
}

/** 提示条（初始隐藏，由分支或按钮 show / hide） */
function extHintBar(input: { id: string; x: number; y: number; width: number; height?: number; text: string; tone?: 'amber' | 'teal' | 'rose'; icon?: string }): GroupNode {
  const tone = input.tone ?? 'amber';
  const palette = tone === 'teal'
    ? { bg: '#DFF3F0', border: '#A9DAD4', color: '#145A52', iconColor: C.tealDark }
    : tone === 'rose'
      ? { bg: '#FBE6DE', border: '#E8B7A2', color: '#8C3419', iconColor: C.vermilion }
      : { bg: '#FDF1D2', border: '#E6C77B', color: '#5B430B', iconColor: '#A06C0A' };
  const height = input.height ?? 64;
  return group(
    [
      shape('roundRect', { id: `${input.id}-bg`, name: '提示条底板', x: 0, y: 0, width: input.width, height, radius: 16, fill: { type: 'solid', color: palette.bg }, stroke: { color: palette.border, width: 1.6 } }),
      icon({ id: `${input.id}-icon`, name: '提示条图标', x: 18, y: Math.round((height - 30) / 2), width: 30, height: 30, icon: input.icon ?? 'info', color: palette.iconColor, strokeWidth: 2.2 }),
      t({ id: `${input.id}-text`, name: '提示条文字', x: 60, y: 8, width: input.width - 80, height: height - 16, text: input.text, style: { fontSize: 20, fontWeight: 600, color: palette.color, valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: input.id, name: '提示条（初始隐藏）', x: input.x, y: input.y, width: input.width, height, visible: false },
  );
}

/** 打地鼠按钮（木牌风格，居中放在洞口上方） */
function moleButton(input: { id: string; label: string; x: number; y: number; width?: number; height?: number }): ButtonNode {
  return btn({
    id: input.id, name: `地鼠按钮 · ${input.label}`, x: input.x, y: input.y, width: input.width ?? 190, height: input.height ?? 136,
    label: input.label, icon: 'target', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: '#A97142', hoverBackground: '#C08351', textColor: '#FFF8EC', fontSize: 24, fontWeight: 700, radius: 28, borderColor: '#7A4E2B', borderWidth: 3, paddingX: 18 },
  });
}

/** 地鼠洞口（椭圆土坑，位于地鼠下方） */
function moleHole(id: string, x: number, y: number): ShapeNode {
  return shape('ellipse', { id, name: '地鼠洞口', x, y, width: 180, height: 56, fill: { type: 'solid', color: '#3B2C1E', opacity: 0.88 }, stroke: { color: '#2A1E14', width: 2, opacity: 0.5 } });
}

/** 地鼠敲击动作：缩回洞里 → 计数 +1 → 达标弹出成功横幅与彩带，超数弹出提示 */
function moleHitActions(moleId: string, counterVar: string, target: number, successId: string, overshootId: string, confettiId: string): Action[] {
  return [
    act.hide(moleId, 'zoom'),
    act.addVar(counterVar, '1'),
    act.branch(when(counterVar, 'eq', String(target)), [act.show(successId, 'pop'), act.show(confettiId, 'none'), act.hide(overshootId, 'fade'), act.audio('asset-chime', false)], []),
    act.branch(when(counterVar, 'gt', String(target)), [act.hide(successId, 'fade'), act.show(overshootId, 'rise')], []),
  ];
}

// ---------------------------------------------------------------- 10 章节 04：勾股游乐场
function buildExt10ChapterPage(): Page {
  const p = page(
    'pyth-ext10-chapter', '章节 04 · 勾股游乐场',
    { type: 'image', color: C.dark, color2: C.dark2, angle: 140, imageAssetId: 'asset-grid', imageFit: 'cover', overlayColor: '#101B33', overlayOpacity: 0.32 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext10-kicker', '章节 04 · 勾股游乐场 · PLAYGROUND', C.gold);
  const num = pageNum('pyth-ext10-num', '10 / 30', true);
  const title = t({
    id: 'pyth-ext10-title', name: '页面标题', x: 120, y: 126, width: 1440, height: 84, text: '勾股游乐场：六关玩转 a² + b² = c²',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });
  const lead = t({
    id: 'pyth-ext10-lead', name: '页面导语', x: 122, y: 222, width: 1500, height: 42, text: '把公式变成手感：敲地鼠、拼弦图、配勾股数、调坡度——六页六种玩法，越玩越熟。',
    style: { fontSize: 24, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4 },
  });

  const cardData = [
    { key: 1, title: '勾股敲地鼠', icon: 'target', accent: C.gold, body: '√(3² + 4²) 得几？得几就敲几只地鼠。两关连打：一关练加法，一关练减法。', label: '开始第 1 关', pageId: 'pyth-ext11-mole1', tone: 'gold' as SoftTone },
    { key: 2, title: '弦图拼图 · 速配', icon: 'shapes', accent: C.tealLight, body: '揭开四块拼图还原赵爽弦图，再到速配站把已知直角边和斜边连起来。', label: '进入拼图挑战', pageId: 'pyth-ext13-puzzle', tone: 'teal' as SoftTone },
    { key: 3, title: '坡度滑块实验室', icon: 'zoomIn', accent: C.vermilion, body: '拖一拖滑块，看斜边怎样跟着 b 变化，再挑战让斜边 c 正好等于 5 m。', label: '打开实验室', pageId: 'pyth-ext15-slope', tone: 'vermilion' as SoftTone },
  ];
  const cards = cardData.map((item, index) => {
    const id = `pyth-ext10-card-${item.key}`;
    const entry = softBtn({ id: `pyth-ext10-card-${item.key}-btn`, label: item.label, x: 30, y: 232, width: 236, height: 52, icon: 'arrowRight', iconPosition: 'right', tone: item.tone, fontSize: 20, radius: 26, name: `${item.title}入口按钮` });
    interact(entry, 'click', [act.goto(item.pageId)]);
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '关卡卡片底板', x: 0, y: 0, width: 540, height: 310, radius: 26, fill: { type: 'linear', color: '#213356', color2: '#1B2B49', angle: 145, opacity: 0.94 }, stroke: { color: '#3C5180', width: 1.5 } }),
        icon({ id: `${id}-icon`, name: '关卡图标', x: 26, y: 24, width: 62, height: 62, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: '#2B4168' }, radius: 17 }),
        t({ id: `${id}-num`, name: '关卡序号', x: 430, y: 30, width: 84, height: 44, text: `0${item.key}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#4E6390', align: 'right', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-title`, name: '关卡标题', x: 104, y: 30, width: 320, height: 50, text: item.title, style: { fontSize: 29, fontWeight: 700, color: C.onDark, lineHeight: 1.35, valign: 'middle', wrap: false } }),
        t({ id: `${id}-body`, name: '关卡说明', x: 26, y: 104, width: 488, height: 108, text: item.body, style: { fontSize: 20, fontWeight: 400, color: '#C9D4E6', lineHeight: 1.65, wrap: true } }),
        entry,
      ],
      { id, name: `关卡预览卡片 ${item.key} · ${item.title}`, x: 120 + index * 570, y: 296, width: 540, height: 310 },
    );
  });

  const steps = stepper({
    id: 'pyth-ext10-steps', name: '章节玩法路线', x: 120, y: 646, width: 1680, height: 128,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'pyth-ext10-step-1', title: '① 打地鼠 1', desc: '√(3² + 4²) = ?', icon: 'target' },
      { id: 'pyth-ext10-step-2', title: '② 打地鼠 2', desc: '√(5² − 3²) = ?', icon: 'target' },
      { id: 'pyth-ext10-step-3', title: '③ 弦图拼图', desc: '四块拼出 c²', icon: 'shapes' },
      { id: 'pyth-ext10-step-4', title: '④ 勾股数速配', desc: '连线 5 组勾股数', icon: 'link' },
      { id: 'pyth-ext10-step-5', title: '⑤ 坡度实验室', desc: '拖动滑块找 c = 5', icon: 'zoomIn' },
    ],
    style: { accent: C.gold, doneColor: C.tealLight, lineColor: '#3C5180', titleColor: C.onDark, descColor: C.onDarkMuted, cardBg: '#213356', borderColor: '#3C5180', titleSize: 19, descSize: 15, radius: 14 },
    shadow: { enabled: true, color: '#050D1F', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.25 },
  });

  const decoStar = icon({ id: 'pyth-ext10-deco-star', name: '装饰星光', x: 1740, y: 800, width: 60, height: 60, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.62 });
  const decoRing = shape('ellipse', { id: 'pyth-ext10-deco-ring', name: '装饰光环', x: 70, y: 800, width: 110, height: 110, fill: { type: 'none' }, stroke: { color: C.tealLight, width: 2, opacity: 0.28 } });

  const back = softBtn({ id: 'pyth-ext10-back', label: '回到数学史', x: 120, y: 908, width: 240, height: 62, icon: 'arrowLeft', tone: 'plain', fontSize: 22, radius: 31, name: '回到数学史按钮' });
  interact(back, 'click', [act.goto('pyth-history')]);
  const start = btn({
    id: 'pyth-ext10-start', name: '进入打地鼠第 1 关按钮', x: 380, y: 904, width: 340, height: 68, label: '进入打地鼠 · 第 1 关', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 25, fontWeight: 700, radius: 34, borderColor: C.gold, borderWidth: 0, paddingX: 26 },
  });
  interact(start, 'click', [act.goto('pyth-ext11-mole1')]);
  const hint = t({ id: 'pyth-ext10-hint', name: '操作提示', x: 750, y: 922, width: 830, height: 36, text: '点击卡片或步骤条直接进入对应玩法，也可以从第 1 关开始逐关闯。', style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } });
  const nextChapter = softBtn({ id: 'pyth-ext10-next-chapter', label: '直达第 5 章', x: 1606, y: 908, width: 194, height: 62, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 20, radius: 31, name: '直达第 5 章按钮' });
  interact(nextChapter, 'click', [act.goto('pyth-ext16-chapter')]);

  add(p, kick, num, title, lead, ...cards, steps, decoStar, decoRing, back, start, hint, nextChapter);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 60, duration: 580 }));
  animate(steps, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(back, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(start, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(nextChapter, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 600, duration: 3200 });
  animate(decoRing, 'pulseLoop', { startMode: 'delay', delay: 800, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到第 4 章「勾股游乐场」。这一章用 6 页把公式练成手感：先连打两关勾股敲地鼠（第 11、12 页），一关练「已知直角边求斜边用加法」，一关练「已知斜边求直角边用减法」；再到第 13 页揭开四块拼图还原赵爽弦图，第 14 页在速配站连上 5 组勾股数，第 15 页拖滑块研究坡度与斜边的关系。请学生先看三张关卡卡片，说出自己最想先玩哪一关，再点击「进入打地鼠 · 第 1 关」或直接点卡片进入。',
    goal: '明确第 4 章的六页玩法路线：勾股敲地鼠两关、弦图拼图、勾股数速配与坡度滑块实验室。',
    points: [
      '第 10–15 页为第 4 章「勾股游乐场」：打地鼠第 1 关、第 2 关、赵爽弦图拼图、勾股数速配、坡度滑块实验室。',
      '两关打地鼠分别练两个方向：求斜边用加法 √(3² + 4²) = 5；已知斜边求直角边用减法 √(5² − 3²) = 4。',
      '拼图与速配用游戏复现赵爽弦图与常见勾股数；滑块实验室动态观察 c = √(3² + b²) 的变化。',
      '操作入口：三张关卡卡片各有跳转按钮，底部按钮可进入第 1 关或直达第 5 章，步骤条可点击切换高亮。',
    ],
    question: '这一章的六页里，哪一关最能帮你记住「求斜边用加法、求直角边用减法」？',
    answer: '两关勾股敲地鼠：第 1 关 √(3² + 4²) = 5 用加法；第 2 关 √(5² − 3²) = 4 用减法。',
    operation: '点击任意关卡卡片上的按钮或底部「进入打地鼠 · 第 1 关」开始闯关；点击步骤条切换高亮查看路线；右下角「直达第 5 章」跳到生活测量局。',
    transition: '先热身：第一关的打地鼠题面是 √(3² + 4²)，得数是多少？记住，结果是几就敲几只地鼠！',
    board: '勾股游乐场：打地鼠 ×2 · 弦图拼图 · 勾股数速配 · 坡度实验室',
  });
  return p;
}

// ---------------------------------------------------------------- 11 勾股敲地鼠 · 第 1 关
function buildExt11Mole1Page(): Page {
  const p = page(
    'pyth-ext11-mole1', '打地鼠算术 · 第 1 关',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'slideUp', duration: 300, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext11-kicker', '勾股游乐场 · 勾股敲地鼠 第 1 关');
  const num = pageNum('pyth-ext11-num', '11 / 30');
  const title = titleNode('pyth-ext11-title', '勾股敲地鼠：结果是几，就敲几只', 1400);
  const lead = extLead('pyth-ext11-lead', '看清算式 √(3² + 4²) 的得数：得几就敲几只地鼠；敲多了要重新开始，不多不少才算通关。');

  const qIcon = icon({ id: 'pyth-ext11-q-icon', name: '目标图标', x: 26, y: 24, width: 52, height: 52, icon: 'target', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 15 });
  const qCard = group(
    [
      shape('roundRect', { id: 'pyth-ext11-q-bg', name: '题面卡片底板', x: 0, y: 0, width: 540, height: 560, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      qIcon,
      t({ id: 'pyth-ext11-q-label', name: '关卡标签', x: 92, y: 28, width: 320, height: 44, text: '第 1 关 · 题面', style: { fontSize: 25, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext11-q-formula', name: '算式', x: 24, y: 98, width: 492, height: 116, text: '√(3² + 4²) = ?', style: { fontFamily: SERIF_FONT, fontSize: 70, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-ext11-q-hint', name: '算式提示', x: 24, y: 222, width: 492, height: 40, text: '先算 3² + 4² = 9 + 16 = ?', style: { fontSize: 22, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.4 } }),
      shape('rect', { id: 'pyth-ext11-q-rule', name: '分隔线', x: 40, y: 274, width: 460, height: 2, fill: { type: 'solid', color: C.line } }),
      t({ id: 'pyth-ext11-count-label', name: '敲击计数标签', x: 24, y: 288, width: 492, height: 30, text: '本关目标：敲中 5 只地鼠', style: { fontSize: 19, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext11-count', name: '敲击计数动态文本', x: 24, y: 322, width: 492, height: 78, text: '已敲击 {{pyth_mole1}} / 5 只', style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'pyth-ext11-status', name: '状态动态文本', x: 24, y: 404, width: 492, height: 52, text: "{{pyth_mole1 == '5' ? '完美！不多不少，刚好 5 只' : (pyth_mole1 > 5 ? '敲多啦！点「重新开始」再来一次' : '看准得数再敲，每次敲一只')}}", style: { fontSize: 20, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'pyth-ext11-q', name: '地鼠算术题面卡片', x: 120, y: 244, width: 540, height: 560 },
  );

  const board = shape('roundRect', { id: 'pyth-ext11-board', name: '打地鼠游戏盘', x: 660, y: 236, width: 1140, height: 660, radius: 30, fill: { type: 'solid', color: '#F4E7CE' }, stroke: { color: C.line, width: 2.5 }, shadow: cardShadow });
  const moles: ButtonNode[] = [];
  const holes: ShapeNode[] = [];
  for (let i = 0; i < 8; i += 1) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cellX = 690 + col * 270;
    const cellY = 266 + row * 300;
    holes.push(moleHole(`pyth-ext11-hole-${i + 1}`, cellX + 45, cellY + 176));
    moles.push(moleButton({ id: `pyth-ext11-mole-${i + 1}`, label: `地鼠 ${i + 1}`, x: cellX + 40, y: cellY + 26 }));
  }

  const success = extSuccessBanner({
    id: 'pyth-ext11-success', x: 740, y: 430, width: 1020, height: 220,
    title: '第 1 关敲定！√(3² + 4²) = 5',
    body: '9 + 16 = 25，开方得 5 —— 敲了 5 只，不多不少刚刚好。',
    button: { id: 'pyth-ext11-success-next', label: '进入第 2 关', pageId: 'pyth-ext12-mole2' },
  });
  const overshoot = extHintBar({ id: 'pyth-ext11-over', x: 740, y: 700, width: 1020, height: 64, text: '敲多啦！点「重新开始」把计数清零，再来一次。', tone: 'amber', icon: 'warning' });
  const confetti = effect({ id: 'pyth-ext11-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.vermilion, C.gold, C.tealLight, C.onDark], count: 56, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  const restart = softBtn({ id: 'pyth-ext11-restart', label: '重新开始', x: 120, y: 828, width: 250, height: 64, icon: 'refresh', tone: 'vermilion', fontSize: 23, radius: 32, name: '重新开始按钮' });
  interact(restart, 'click', [act.setVar('pyth_mole1', '0'), act.resetPage()]);
  const next = softBtn({ id: 'pyth-ext11-next', label: '进入第 2 关', x: 386, y: 828, width: 250, height: 64, icon: 'arrowRight', iconPosition: 'right', tone: 'ink', fontSize: 23, radius: 32, name: '进入第 2 关按钮' });
  interact(next, 'click', [act.goto('pyth-ext12-mole2')]);
  const chapterBtn = softBtn({ id: 'pyth-ext11-chapter', label: '回到章节页', x: 1520, y: 908, width: 280, height: 56, icon: 'back', tone: 'plain', fontSize: 20, radius: 28, name: '回到章节页按钮' });
  interact(chapterBtn, 'click', [act.goto('pyth-ext10-chapter')]);
  const hint = t({ id: 'pyth-ext11-hint', name: '操作提示', x: 660, y: 922, width: 830, height: 36, text: '点地鼠＝敲一下；敲中后地鼠缩回洞里，计数 +1。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  moles.forEach((mole) => {
    interact(mole, 'click', moleHitActions(mole.id, 'pyth_mole1', 5, 'pyth-ext11-success', 'pyth-ext11-over', 'pyth-ext11-confetti'));
  });
  interact(p, 'pageEnter', [
    act.setVar('pyth_mole1', '0'),
    act.hide('pyth-ext11-success', 'fade'),
    act.hide('pyth-ext11-over', 'fade'),
    act.hide('pyth-ext11-confetti', 'fade'),
  ]);

  add(p, kick, num, title, lead, qCard, board, ...holes, ...moles, success, overshoot, confetti, restart, next, chapterBtn, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(qCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(board, 'slideInRight', { startMode: 'delay', delay: 200, duration: 600 });
  moles.forEach((mole, i) => animate(mole, 'bounceIn', { startMode: 'delay', delay: 280 + i * 50, duration: 520 }));
  animate(restart, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(next, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(chapterBtn, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(qCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(qIcon, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2200 });

  richNotes(p, {
    minutes: 2,
    script: '先读题：√(3² + 4²) = √(9 + 16) = √25 = 5，所以目标是敲 5 只地鼠。请学生先口算，再请一位同学到台前点击地鼠：每敲中一只，地鼠缩回洞里，左侧「已敲击 x / 5 只」的计数加 1；敲到第 5 只时弹出成功横幅并撒彩带。如果敲多了，页面会提示「敲多啦」，此时点「重新开始」把计数清零并重置全部地鼠，再试一次。可以追问：为什么是 5 只而不是 7 只？（7 是把两条直角边直接相加。）',
    goal: '在游戏中巩固「求斜边用加法」：√(3² + 4²) = 5，并理解得数与敲击数量必须一一对应。',
    points: [
      '√(3² + 4²) = √(9 + 16) = √25 = 5：先平方、再相加、后开方。',
      '敲中一只地鼠会隐藏并让计数变量 pyth_mole1 加 1，动态文本「已敲击 x / 5 只」实时更新。',
      '计数等于 5 时弹出成功横幅与彩带；大于 5 时提示敲多了，需要重新开始。',
      '「重新开始」把 pyth_mole1 设回 0 并重建本页，8 只地鼠全部回到洞口。',
    ],
    question: '√(3² + 4²) 等于几？如果敲了 6 只，说明哪里出错了？',
    answer: '9 + 16 = 25，√25 = 5，应该只敲 5 只；敲 6 只是把得数数错了，点「重新开始」清零重来。',
    operation: '点击右侧游戏盘里的任意地鼠进行敲击；达到 5 只后弹出成功横幅，点「进入第 2 关」继续；敲多了或想重来点「重新开始」。',
    transition: '第 1 关顺利通过！第 2 关反过来考你：已知斜边和一条直角边，该用加法还是减法？',
    board: '√(3² + 4²) = √25 = 5（求斜边用加法）',
  });
  return p;
}

// ---------------------------------------------------------------- 12 勾股敲地鼠 · 第 2 关
function buildExt12Mole2Page(): Page {
  const p = page(
    'pyth-ext12-mole2', '打地鼠算术 · 第 2 关',
    { type: 'gradient', color: '#F6F0E2', color2: '#EAE0CC', angle: 155 },
    { type: 'slideLeft', duration: 300, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext12-kicker', '勾股游乐场 · 勾股敲地鼠 第 2 关');
  const num = pageNum('pyth-ext12-num', '12 / 30');
  const title = titleNode('pyth-ext12-title', '勾股敲地鼠 · 第 2 关：已知斜边求直角边', 1460);
  const lead = extLead('pyth-ext12-lead', '这次反过来想：斜边是 5，一条直角边是 3，另一条直角边是几？得几就敲几只地鼠。');

  const qIcon = icon({ id: 'pyth-ext12-q-icon', name: '目标图标', x: 26, y: 24, width: 52, height: 52, icon: 'target', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 15 });
  const qCard = group(
    [
      shape('roundRect', { id: 'pyth-ext12-q-bg', name: '题面卡片底板', x: 0, y: 0, width: 500, height: 560, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      qIcon,
      t({ id: 'pyth-ext12-q-label', name: '关卡标签', x: 92, y: 28, width: 300, height: 44, text: '第 2 关 · 题面', style: { fontSize: 25, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext12-q-formula', name: '算式', x: 20, y: 100, width: 460, height: 108, text: '√(5² − 3²) = ?', style: { fontFamily: SERIF_FONT, fontSize: 60, fontWeight: 800, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.1, wrap: false } }),
      t({ id: 'pyth-ext12-q-hint', name: '算式提示', x: 20, y: 218, width: 460, height: 40, text: '先算 5² − 3² = 25 − 9 = ?', style: { fontSize: 22, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.4 } }),
      shape('rect', { id: 'pyth-ext12-q-rule', name: '分隔线', x: 36, y: 274, width: 428, height: 2, fill: { type: 'solid', color: C.line } }),
      t({ id: 'pyth-ext12-count-label', name: '敲击计数标签', x: 20, y: 288, width: 460, height: 30, text: '本关目标：敲中 4 只地鼠', style: { fontSize: 19, fontWeight: 600, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext12-count', name: '敲击计数动态文本', x: 20, y: 322, width: 460, height: 78, text: '已敲击 {{pyth_mole2}} / 4 只', style: { fontFamily: SERIF_FONT, fontSize: 46, fontWeight: 800, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'pyth-ext12-status', name: '状态动态文本', x: 20, y: 404, width: 460, height: 52, text: "{{pyth_mole2 == '4' ? '通关！已知斜边要用减法' : (pyth_mole2 > 4 ? '敲多啦！点「重新开始」再来' : '先算 25 − 9，再开方')}}", style: { fontSize: 20, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: true } }),
    ],
    { id: 'pyth-ext12-q', name: '地鼠算术第 2 关题面卡片', x: 1300, y: 244, width: 500, height: 560 },
  );

  const board = shape('roundRect', { id: 'pyth-ext12-board', name: '打地鼠游戏盘', x: 120, y: 236, width: 1140, height: 660, radius: 30, fill: { type: 'solid', color: '#F4E7CE' }, stroke: { color: C.line, width: 2.5 }, shadow: cardShadow });
  const moles: ButtonNode[] = [];
  const holes: ShapeNode[] = [];
  for (let i = 0; i < 8; i += 1) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cellX = 150 + col * 270;
    const cellY = 266 + row * 300;
    holes.push(moleHole(`pyth-ext12-hole-${i + 1}`, cellX + 45, cellY + 176));
    moles.push(moleButton({ id: `pyth-ext12-mole-${i + 1}`, label: `地鼠 ${i + 1}`, x: cellX + 40, y: cellY + 26 }));
  }

  const success = extSuccessBanner({
    id: 'pyth-ext12-success', x: 140, y: 430, width: 1020, height: 220,
    title: '第 2 关算准！√(5² − 3²) = 4',
    body: '25 − 9 = 16，开方得 4 —— 敲了 4 只，已知斜边用减法！',
    button: { id: 'pyth-ext12-success-next', label: '进入弦图拼图', pageId: 'pyth-ext13-puzzle' },
  });
  const overshoot = extHintBar({ id: 'pyth-ext12-over', x: 140, y: 700, width: 1020, height: 64, text: '敲多啦！第 2 关只需要 4 只，点「重新开始」再试一次。', tone: 'amber', icon: 'warning' });
  const confetti = effect({ id: 'pyth-ext12-confetti', name: '通关彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.tealLight, C.gold, C.vermilion, C.onDark], count: 56, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  const restart = softBtn({ id: 'pyth-ext12-restart', label: '重新开始', x: 1300, y: 828, width: 236, height: 64, icon: 'refresh', tone: 'vermilion', fontSize: 22, radius: 32, name: '重新开始按钮' });
  interact(restart, 'click', [act.setVar('pyth_mole2', '0'), act.resetPage()]);
  const next = softBtn({ id: 'pyth-ext12-next', label: '进入下一关', x: 1552, y: 828, width: 248, height: 64, icon: 'arrowRight', iconPosition: 'right', tone: 'ink', fontSize: 22, radius: 32, name: '进入下一关按钮' });
  interact(next, 'click', [act.goto('pyth-ext13-puzzle')]);
  const chapterBtn = softBtn({ id: 'pyth-ext12-chapter', label: '回到章节页', x: 1560, y: 908, width: 240, height: 56, icon: 'back', tone: 'plain', fontSize: 19, radius: 28, name: '回到章节页按钮' });
  interact(chapterBtn, 'click', [act.goto('pyth-ext10-chapter')]);
  const hint = t({ id: 'pyth-ext12-hint', name: '操作提示', x: 122, y: 922, width: 1140, height: 36, text: '点地鼠＝敲一下；目标是 4 只，敲多会提示重新开始，章节页可随时返回。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  moles.forEach((mole) => {
    interact(mole, 'click', moleHitActions(mole.id, 'pyth_mole2', 4, 'pyth-ext12-success', 'pyth-ext12-over', 'pyth-ext12-confetti'));
  });
  interact(p, 'pageEnter', [
    act.setVar('pyth_mole2', '0'),
    act.hide('pyth-ext12-success', 'fade'),
    act.hide('pyth-ext12-over', 'fade'),
    act.hide('pyth-ext12-confetti', 'fade'),
  ]);

  add(p, kick, num, title, lead, board, ...holes, ...moles, qCard, success, overshoot, confetti, restart, next, chapterBtn, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(board, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(qCard, 'slideInRight', { startMode: 'delay', delay: 200, duration: 600 });
  moles.forEach((mole, i) => animate(mole, 'bounceIn', { startMode: 'delay', delay: 280 + i * 50, duration: 520 }));
  animate(restart, 'zoomIn', { startMode: 'delay', delay: 640, duration: 480 });
  animate(next, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(chapterBtn, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'delay', delay: 780, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 820, duration: 460 });
  animate(qCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(qIcon, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2200 });

  richNotes(p, {
    minutes: 2,
    script: '先读题：斜边 5、一条直角边 3，求另一直角边要用减法：√(5² − 3²) = √(25 − 9) = √16 = 4，所以目标是敲 4 只地鼠。请学生先在草稿上算，再由一位同学点击地鼠；左侧「已敲击 x / 4 只」实时更新，第 4 只敲下时弹出成功横幅。若第 5 只被敲中，会出现「敲多啦」提示并撤下横幅，点「重新开始」把 pyth_mole2 归零重建。对比第 1 关追问：什么时候用加、什么时候用减？（求斜边用加法；已知斜边求直角边用减法。）',
    goal: '在游戏中巩固「已知斜边求直角边用减法」：√(5² − 3²) = 4，并与加法区分清楚。',
    points: [
      '已知斜边 5、直角边 3：√(5² − 3²) = √(25 − 9) = √16 = 4，只有斜边已知时才用减法。',
      '敲中地鼠会让变量 pyth_mole2 加 1；计数等于 4 时成功横幅与彩带出现，大于 4 时弹出「敲多啦」。',
      '第 1 关与第 2 关分别对应求斜边用加法、求直角边用减法，可放在一起对比。',
      '「重新开始」将 pyth_mole2 设回 0 并重建本页；底部按钮可回章节页或直接进入弦图拼图。',
    ],
    question: '为什么第 2 关要用减法？如果误用加法 5 + 3 = 8，错在哪里？',
    answer: '因为 5 已经是斜边（最长边），另一条直角边必须用 c² − a² 再开方：25 − 9 = 16，√16 = 4；5 + 3 = 8 是把斜边和直角边直接相加，勾股定理不是加法公式。',
    operation: '点击左侧游戏盘里的地鼠敲击；敲满 4 只弹出成功横幅，点「进入弦图拼图」继续；敲多或想重来时点「重新开始」。',
    transition: '两关地鼠都打完了，接下来把四块拼图揭开，亲手还原赵爽弦图！',
    board: '√(5² − 3²) = √16 = 4（已知斜边求直角边用减法）',
  });
  return p;
}

// ---------------------------------------------------------------- 13 赵爽弦图拼图挑战
function buildExt13PuzzlePage(): Page {
  const p = page(
    'pyth-ext13-puzzle', '赵爽弦图拼图挑战',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext13', '13 / 30', '勾股游乐场 · 弦图拼图挑战', '赵爽弦图拼图：四块拼出 c²', { titleWidth: 1440 });
  const lead = extLead('pyth-ext13-lead', '四块拼图盖住了赵爽弦图。点一块揭开一块，拼齐后看看大正方形与中间小正方形的面积关系。');

  const board = shape('roundRect', { id: 'pyth-ext13-board', name: '拼图板底板', x: 120, y: 240, width: 640, height: 640, radius: 30, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2.5 }, shadow: cardShadow });
  const zhaoImg = img({
    id: 'pyth-ext13-img', name: '赵爽弦图（拼齐后显示）',
    alt: '赵爽弦图：四个全等直角三角形围成边长为 c 的大正方形，中间留出边长为 b − a 的小正方形',
    x: 160, y: 280, width: 560, height: 560, assetId: 'asset-zhaoshuang', fit: 'contain', radius: 16,
    border: { color: '#FFFFFF', width: 0 }, shadow: { enabled: true, color: '#3A2A12', blur: 18, offsetX: 0, offsetY: 8, opacity: 0.12 }, visible: false,
  });
  const tileSpecs = [
    { key: 1, label: '① 朱红三角形', icon: 'shapes', bg: '#FBE6DE', fg: '#8C3419', border: C.vermilion, x: 165, y: 285 },
    { key: 2, label: '② 青色三角形', icon: 'layers', bg: '#DFF3F0', fg: '#145A52', border: C.teal, x: 445, y: 285 },
    { key: 3, label: '③ 金色三角形', icon: 'star', bg: '#FDF1D2', fg: '#5B430B', border: '#D9A441', x: 165, y: 565 },
    { key: 4, label: '④ 中间小正方形', icon: 'grid', bg: '#E4EAF6', fg: '#2F4370', border: '#5B74A6', x: 445, y: 565 },
  ];
  const tiles = tileSpecs.map((spec) => btn({
    id: `pyth-ext13-tile-${spec.key}`, name: `拼图片 ${spec.key} · ${spec.label}`, x: spec.x, y: spec.y, width: 270, height: 270,
    label: spec.label, icon: spec.icon, iconPosition: 'left', hoverEffect: 'lift',
    style: { background: spec.bg, hoverBackground: '#FFFDF7', textColor: spec.fg, fontSize: 22, fontWeight: 700, radius: 20, borderColor: spec.border, borderWidth: 2.5, paddingX: 18 },
  }));
  const hs = hotspot({
    id: 'pyth-ext13-hs', name: '热点 · 弦图秘密', x: 388, y: 520, width: 56, height: 56, label: '弦图秘密', labelColor: C.ink, labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 380,
    tip: '大正方形边长 c、面积 c²；四个全等直角三角形面积 4×½ab；中间小正方形边长 b − a、面积 (b − a)²。c² = 4×½ab + (b − a)² = a² + b²。', visible: false,
  });
  const sparkles = effect({ id: 'pyth-ext13-sparkles', name: '拼图完成星光', x: 120, y: 240, width: 640, height: 640, kind: 'sparkles', colors: [C.gold, C.tealLight, C.vermilion, '#FFFFFF'], count: 34, speed: 1, size: 1, loop: false, autoPlay: false });
  sparkles.visible = false;

  const panelIcon = icon({ id: 'pyth-ext13-panel-icon', name: '任务图标', x: 28, y: 24, width: 54, height: 54, icon: 'shapes', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 15 });
  const panel = group(
    [
      shape('roundRect', { id: 'pyth-ext13-panel-bg', name: '任务卡片底板', x: 0, y: 0, width: 1000, height: 396, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      panelIcon,
      t({ id: 'pyth-ext13-panel-title', name: '任务标题', x: 96, y: 26, width: 620, height: 50, text: '拼图任务 · 还原赵爽弦图', style: { fontSize: 29, fontWeight: 800, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext13-panel-body', name: '任务说明', x: 30, y: 98, width: 940, height: 96, text: '赵爽用四个全等直角三角形（直角边 a、b，斜边 c）和一个小正方形，拼成边长为 c 的大正方形。依次点左侧四块拼图片把它们揭开，观察中间小正方形的边长是什么？', style: { fontSize: 21, fontWeight: 400, color: C.inkSoft, lineHeight: 1.65, wrap: true } }),
      t({ id: 'pyth-ext13-progress', name: '拼图进度动态文本', x: 30, y: 206, width: 460, height: 62, text: '已拼好 {{pyth_puzzle}} / 4 块', style: { fontFamily: SERIF_FONT, fontSize: 40, fontWeight: 800, color: C.tealDark, valign: 'middle', lineHeight: 1.2, wrap: false } }),
      t({ id: 'pyth-ext13-panel-hint', name: '拼图提示动态文本', x: 30, y: 280, width: 940, height: 44, text: "{{pyth_puzzle >= 4 ? '拼图完成！c² = 4×½ab + (b − a)² = a² + b²' : '还差几步：把四块拼图片全部揭开，完整弦图就会浮现。'}}", style: { fontSize: 22, fontWeight: 600, color: C.ink, valign: 'middle', lineHeight: 1.4, wrap: false } }),
      t({ id: 'pyth-ext13-panel-foot', name: '任务备注', x: 30, y: 336, width: 940, height: 34, text: '提示：揭开后点弦图上的热点，看大正方形、四个三角形与中间小正方形的关系。', style: { fontSize: 18, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext13-panel', name: '拼图任务卡片', x: 800, y: 240, width: 1000, height: 396 },
  );

  const midFlip = flip({
    id: 'pyth-ext13-flip', name: '翻转卡片 · 中间小正方形', x: 800, y: 652, width: 480, height: 232, radius: 22, titleSize: 24, bodySize: 19, hint: '点击翻面看答案', shadow: cardShadow,
    front: { title: '中间小正方形的边长是多少？', body: '四个全等直角三角形的直角边分别为 a、b，斜边都是 c。点击卡片翻面核对。', background: C.card, color: C.ink, accent: C.teal },
    back: { title: '边长 b − a，面积 (b − a)²', body: 'c² = 4 × ½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const guide = group(
    [
      shape('roundRect', { id: 'pyth-ext13-guide-bg', name: '解锁条件底板', x: 0, y: 0, width: 500, height: 232, radius: 22, fill: { type: 'solid', color: C.cardAlt }, stroke: { color: C.line, width: 2 } }),
      icon({ id: 'pyth-ext13-guide-icon', name: '解锁图标', x: 22, y: 20, width: 44, height: 44, icon: 'lock', color: C.muted, strokeWidth: 2.1, background: { type: 'solid', color: '#EFE6D4' }, radius: 12 }),
      t({ id: 'pyth-ext13-guide-title', name: '解锁条件标题', x: 78, y: 18, width: 390, height: 46, text: '解锁条件 · 还有三步', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext13-guide-1', name: '解锁条件一', x: 28, y: 78, width: 444, height: 34, text: '① 揭开全部 4 块拼图片', style: { fontSize: 20, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } }),
      t({ id: 'pyth-ext13-guide-2', name: '解锁条件二', x: 28, y: 118, width: 444, height: 34, text: '② 完整弦图与「弦图秘密」热点出现', style: { fontSize: 20, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } }),
      t({ id: 'pyth-ext13-guide-3', name: '解锁条件三', x: 28, y: 158, width: 444, height: 34, text: '③ 解锁下一站「勾股数速配站」', style: { fontSize: 20, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'pyth-ext13-guide', name: '拼图解谜条件卡片', x: 1300, y: 652, width: 500, height: 232 },
  );
  const successBtn = softBtn({ id: 'pyth-ext13-success-btn', label: '去勾股数速配站', x: 24, y: 168, width: 240, height: 46, icon: 'arrowRight', iconPosition: 'right', tone: 'teal', fontSize: 19, radius: 23, name: '去勾股数速配站按钮' });
  interact(successBtn, 'click', [act.goto('pyth-ext14-match')]);
  const success = group(
    [
      shape('roundRect', { id: 'pyth-ext13-success-bg', name: '拼图完成底板', x: 0, y: 0, width: 500, height: 232, radius: 22, fill: { type: 'solid', color: '#ECFDF5' }, stroke: { color: '#34D399', width: 2.5 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext13-success-icon', name: '拼图完成图标', x: 22, y: 18, width: 48, height: 48, icon: 'trophy', color: '#047857', strokeWidth: 2.2, background: { type: 'solid', color: '#D1FAE5' }, radius: 13 }),
      t({ id: 'pyth-ext13-success-title', name: '拼图完成标题', x: 82, y: 16, width: 396, height: 46, text: '拼图完成！c² = a² + b²', style: { fontSize: 25, fontWeight: 800, color: '#065F46', valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext13-success-body', name: '拼图完成说明', x: 24, y: 76, width: 452, height: 84, text: '大正方形面积 c² = 4×½ab + (b − a)²，化简正好是 a² + b²。点弦图热点还能再看一遍推导。', style: { fontSize: 18, fontWeight: 500, color: '#065F46', lineHeight: 1.55, wrap: true } }),
      successBtn,
    ],
    { id: 'pyth-ext13-success', name: '拼图完成反馈（初始隐藏）', x: 1300, y: 652, width: 500, height: 232, visible: false },
  );

  tiles.forEach((tile) => {
    interact(tile, 'click', [
      act.hide(tile.id, 'zoom'),
      act.addVar('pyth_puzzle', '1'),
      act.branch(when('pyth_puzzle', 'gte', '4'), [
        act.show('pyth-ext13-img', 'zoom'),
        act.show('pyth-ext13-hs', 'pop'),
        act.show('pyth-ext13-sparkles', 'none'),
        act.show('pyth-ext13-success', 'pop'),
        act.hide('pyth-ext13-guide', 'fade'),
        act.audio('asset-chime', false),
      ], []),
    ]);
  });
  interact(p, 'pageEnter', [
    act.setVar('pyth_puzzle', '0'),
    act.hide('pyth-ext13-success', 'fade'),
    act.hide('pyth-ext13-sparkles', 'fade'),
  ]);

  const restart = softBtn({ id: 'pyth-ext13-restart', label: '重新开始', x: 120, y: 904, width: 240, height: 64, icon: 'refresh', tone: 'plain', fontSize: 22, radius: 32, name: '重新开始拼图按钮' });
  interact(restart, 'click', [act.setVar('pyth_puzzle', '0'), act.resetPage()]);
  const cta = ctaBtn('pyth-ext13-cta', '进入勾股数速配站', 384, 360);
  interact(cta, 'click', [act.goto('pyth-ext14-match')]);
  const hint = t({ id: 'pyth-ext13-hint', name: '操作提示', x: 768, y: 922, width: 730, height: 36, text: '揭开四块拼图后，点弦图热点看弦图秘密，再翻卡核对。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const chapterBtn = softBtn({ id: 'pyth-ext13-chapter', label: '回到章节页', x: 1520, y: 908, width: 280, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(chapterBtn, 'click', [act.goto('pyth-ext10-chapter')]);

  add(p, kick, num, title, lead, board, zhaoImg, ...tiles, hs, sparkles, panel, midFlip, guide, success, restart, cta, hint, chapterBtn);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(board, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  tiles.forEach((tile, i) => animate(tile, 'zoomIn', { startMode: 'delay', delay: 260 + i * 70, duration: 480 }));
  animate(panel, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(midFlip, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(guide, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(restart, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(chapterBtn, 'fadeIn', { startMode: 'delay', delay: 660, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(midFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(panel, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(panelIcon, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2200 });

  richNotes(p, {
    minutes: 2,
    script: '先读任务：赵爽用四个全等直角三角形和一个小正方形拼出边长为 c 的大正方形。请四位同学依次点击左侧四块拼图片（朱红、青、金三个三角形与中间小正方形），每揭开一块，右侧进度「已拼好 x / 4 块」加 1；第四块揭开后，完整赵爽弦图以缩放动画出现，同时弹出「弦图秘密」热点与成功卡片，并撒出星光。请学生点击热点读推导：c² = 4×½ab + (b − a)² = a² + b²；再翻中间的小正方形翻转卡核对中间小正方形边长是 b − a。最后点「进入勾股数速配站」继续，或「重新开始」复位重拼。',
    goal: '在拼图游戏中复现赵爽弦图的构造，理解 c² = 4×½ab + (b − a)² = a² + b² 的面积关系。',
    points: [
      '四块拼图对应四个全等直角三角形（直角边 a、b，斜边 c）与中间边长 b − a 的小正方形。',
      '每揭开一块，变量 pyth_puzzle 加 1，动态文本「已拼好 x / 4 块」实时更新。',
      '计数达到 4 时，完整弦图、弦图秘密热点与成功卡片一起出现，并播放星光特效。',
      '点击热点可查看推导：c² = 4×½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²。',
    ],
    question: '四块拼图拼成的大正方形边长是多少？中间小正方形的边长又是多少？',
    answer: '大正方形边长是斜边 c，面积 c²；中间小正方形边长是两直角边之差 b − a，面积 (b − a)²。',
    operation: '依次点击左侧四块拼图片揭开拼图；拼齐后点击弦图上的「弦图秘密」热点查看推导；翻动「中间小正方形」卡片核对答案；点「重新开始」可复位重拼。',
    transition: '弦图拼好了，去速配站看看：给你两条直角边，你能马上说出斜边吗？',
    board: 'c² = 4×½ab + (b − a)² = a² + b²',
  });
  return p;
}

// ---------------------------------------------------------------- 14 勾股数速配站
function buildExt14MatchPage(): Page {
  const p = page(
    'pyth-ext14-match', '勾股数速配站',
    { type: 'gradient', color: '#F6F0E2', color2: '#EAE0CC', angle: 155 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext14', '14 / 30', '勾股游乐场 · 勾股数速配站', '勾股数速配站：给已知两边找到斜边', { titleWidth: 1460 });
  const lead = extLead('pyth-ext14-lead', '把左边的两条直角边与右边对应的斜边连起来，5 组全对并判对，就算速配成功。');

  const matchNode = matching({
    id: 'pyth-ext14-match-node', name: '勾股数速配连线', x: 120, y: 240, width: 900, height: 600,
    prompt: '速配挑战：已知两条直角边 a、b，找到对应的斜边 c',
    leftTitle: '已知两条直角边', rightTitle: '斜边 c',
    pairs: [
      { id: 'pyth-ext14-pair-1', left: '3 和 4', right: 'c = 5' },
      { id: 'pyth-ext14-pair-2', left: '6 和 8', right: 'c = 10' },
      { id: 'pyth-ext14-pair-3', left: '5 和 12', right: 'c = 13' },
      { id: 'pyth-ext14-pair-4', left: '8 和 15', right: 'c = 17' },
      { id: 'pyth-ext14-pair-5', left: '7 和 24', right: 'c = 25' },
    ],
    shuffleRight: true, mode: 'click', variableName: 'pyth_match_done',
    explanation: '3-4-5 是最基本的勾股数，6-8-10 是它的 2 倍；5-12-13、8-15-17、7-24-25 也都是常见勾股数。',
    correctText: '5 组勾股数全连对！', wrongText: '还有配对不对，想一想谁是谁的两条直角边。',
    style: { promptColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, activeColor: C.note, correctColor: '#1F9D6B', wrongColor: '#D9483B', accent: C.teal, fontSize: 19, radius: 15 },
    shadow: cardShadow,
  });

  const timerNode = timer({
    id: 'pyth-ext14-timer', name: '速配倒计时 90 秒', x: 1050, y: 240, width: 380, height: 148,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.vermilion, fontSize: 38, radius: 22 }, shadow: cardShadow,
  });
  const resultCard = group(
    [
      shape('roundRect', { id: 'pyth-ext14-result-bg', name: '战况卡片底板', x: 0, y: 0, width: 350, height: 148, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext14-result-icon', name: '战况图标', x: 18, y: 16, width: 40, height: 40, icon: 'target', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 11 }),
      t({ id: 'pyth-ext14-result-title', name: '战况标题', x: 68, y: 16, width: 260, height: 40, text: '速配战况', style: { fontSize: 22, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext14-status', name: '速配结果动态文本', x: 20, y: 62, width: 310, height: 72, text: "{{pyth_match_done == '1' ? '全部正确！5 组速配完成' : '待完成：连好 5 组并点检查'}}", style: { fontSize: 21, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.45, wrap: true } }),
    ],
    { id: 'pyth-ext14-result', name: '速配战况卡片', x: 1450, y: 240, width: 350, height: 148 },
  );

  const ruleIcon = icon({ id: 'pyth-ext14-rule-icon', name: '口诀图标', x: 20, y: 16, width: 38, height: 38, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2, background: { type: 'solid', color: '#FBE6B8' }, radius: 11 });
  const ruleCard = group(
    [
      shape('roundRect', { id: 'pyth-ext14-rule-bg', name: '口诀卡片底板', x: 0, y: 0, width: 750, height: 140, radius: 22, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 2 }, shadow: cardShadow }),
      ruleIcon,
      t({ id: 'pyth-ext14-rule-title', name: '口诀标题', x: 68, y: 14, width: 620, height: 40, text: '速配口诀', style: { fontSize: 22, fontWeight: 700, color: C.goldInk, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext14-rule-body', name: '口诀正文', x: 24, y: 58, width: 702, height: 70, text: '同乘一个正整数仍是勾股数：3-4-5 → 6-8-10 → 9-12-15；看到 5-12-13、8-15-17、7-24-25 也要能秒答。', style: { fontSize: 18, fontWeight: 500, color: '#56431D', lineHeight: 1.55, wrap: true } }),
    ],
    { id: 'pyth-ext14-rule', name: '速配口诀卡片', x: 1050, y: 404, width: 750, height: 140 },
  );

  const trapFlip = flip({
    id: 'pyth-ext14-flip', name: '翻转卡片 · 速配陷阱', x: 1050, y: 560, width: 360, height: 280, radius: 22, titleSize: 22, bodySize: 18, hint: '点击翻面', shadow: cardShadow,
    front: { title: '陷阱：斜边能直接相加吗？', body: '3 和 4 的斜边是 3 + 4 = 7 吗？点击翻面看看。', background: C.card, color: C.ink, accent: C.vermilion },
    back: { title: '先平方和，再开方', body: 'c = √(3² + 4²) = √25 = 5，不是 7。两条直角边直接相加一定比斜边大。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const checkBtn = softBtn({ id: 'pyth-ext14-check', label: '验收速配成果', x: 24, y: 206, width: 322, height: 52, icon: 'check', tone: 'teal', fontSize: 21, radius: 26, name: '验收速配成果按钮' });
  const verifyCard = group(
    [
      shape('roundRect', { id: 'pyth-ext14-verify-bg', name: '验收卡片底板', x: 0, y: 0, width: 370, height: 280, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext14-verify-icon', name: '验收图标', x: 22, y: 18, width: 50, height: 50, icon: 'trophy', color: C.goldDark, strokeWidth: 2.1, background: { type: 'solid', color: '#FDF1D2' }, radius: 13 }),
      t({ id: 'pyth-ext14-verify-title', name: '验收标题', x: 84, y: 16, width: 270, height: 46, text: '验收速配成果', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext14-verify-body', name: '验收说明', x: 24, y: 76, width: 322, height: 110, text: '5 组连线全部连好并判定正确后，点下面按钮看看有没有惊喜。', style: { fontSize: 18, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true } }),
      checkBtn,
    ],
    { id: 'pyth-ext14-verify', name: '验收速配成果卡片', x: 1430, y: 560, width: 370, height: 280 },
  );

  const success = extSuccessBanner({
    id: 'pyth-ext14-success', x: 420, y: 440, width: 1080, height: 220,
    title: '速配通关！5 组勾股数全部正确',
    body: '3-4-5 / 6-8-10 / 5-12-13 / 8-15-17 / 7-24-25，同乘一个正整数仍然是勾股数。',
    button: { id: 'pyth-ext14-success-next', label: '去坡度实验室', pageId: 'pyth-ext15-slope' },
  });
  const hintBar = extHintBar({ id: 'pyth-ext14-hint-bar', x: 460, y: 690, width: 1000, height: 64, text: '还没全部配对吧？先把 5 组连线都连好，并点「检查」判对，再来验收。', tone: 'amber', icon: 'info' });
  const confetti = effect({ id: 'pyth-ext14-confetti', name: '速配成功彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.tealLight, C.gold, C.vermilion, C.onDark], count: 56, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  const cta = ctaBtn('pyth-ext14-cta', '前往坡度滑块实验室', 120, 420);
  interact(cta, 'click', [act.goto('pyth-ext15-slope')]);
  const chapterBtn = softBtn({ id: 'pyth-ext14-chapter', label: '回到章节页', x: 560, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(chapterBtn, 'click', [act.goto('pyth-ext10-chapter')]);
  const hint = t({ id: 'pyth-ext14-hint', name: '操作提示', x: 824, y: 922, width: 700, height: 36, text: '点左侧与右侧卡片连线，5 组连好后点「检查」判分。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const reset = softBtn({ id: 'pyth-ext14-reset', label: '重新开始', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重新开始按钮' });
  interact(reset, 'click', [act.setVar('pyth_match_done', '0'), act.resetPage()]);

  interact(checkBtn, 'click', [
    act.branch(when('pyth_match_done', 'eq', '1'), [
      act.show('pyth-ext14-success', 'pop'),
      act.show('pyth-ext14-confetti', 'none'),
      act.hide('pyth-ext14-hint-bar', 'fade'),
      act.audio('asset-chime', false),
    ], [
      act.hide('pyth-ext14-success', 'fade'),
      act.show('pyth-ext14-hint-bar', 'rise'),
    ]),
  ]);
  interact(p, 'pageEnter', [
    act.hide('pyth-ext14-success', 'fade'),
    act.hide('pyth-ext14-hint-bar', 'fade'),
    act.hide('pyth-ext14-confetti', 'fade'),
  ]);

  add(p, kick, num, title, lead, matchNode, timerNode, resultCard, ruleCard, trapFlip, verifyCard, success, hintBar, confetti, cta, chapterBtn, hint, reset);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(matchNode, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(timerNode, 'riseIn', { startMode: 'delay', delay: 260, duration: 520 });
  animate(resultCard, 'riseIn', { startMode: 'delay', delay: 300, duration: 520 });
  animate(ruleCard, 'riseIn', { startMode: 'delay', delay: 360, duration: 540 });
  animate(trapFlip, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(verifyCard, 'riseIn', { startMode: 'delay', delay: 480, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(chapterBtn, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 660, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(trapFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(ruleCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(ruleIcon, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2200 });

  richNotes(p, {
    minutes: 2,
    script: '先看速配口诀：同乘一个正整数仍是勾股数。左侧有 5 组已知直角边，右侧是打乱顺序的斜边；请学生依次点击左右卡片连线，5 组连好后点击配对面板下方的「检查」判分。可开启右侧 90 秒倒计时进行限时挑战。勾股史料全对后，变量 pyth_match_done 变为 1，右侧「速配战况」动态文本更新为「全部正确！」；此时点「验收速配成果」，通过分支判定弹出成功横幅与彩带。若还没全对就点验收，会提示先完成配对。最后翻一翻「速配陷阱」卡片：斜边不是两条直角边直接相加。',
    goal: '熟记 5 组常见勾股数并能快速由两条直角边说出斜边，巩固「平方和再开方」的运算。',
    points: [
      '5 组速配：3-4-5、6-8-10、5-12-13、8-15-17、7-24-25；同乘正整数仍成立。',
      '连线配对判对后 pyth_match_done 写为 1，动态文本同步显示「全部正确！5 组速配完成」。',
      '点「验收速配成果」按条件分支给出两种反馈：通过时弹成功横幅并撒彩带，未通过时出提示条。',
      '计时器为 90 秒倒计时，可手动开始；「重新开始」重建本页并清空连线。',
    ],
    question: '已知两条直角边是 6 和 8，斜边是多少？为什么不是 6 + 8 = 14？',
    answer: 'c = √(6² + 8²) = √(36 + 64) = √100 = 10。6-8-10 是 3-4-5 的 2 倍；14 只是把两条直角边直接相加，不等于斜边。',
    operation: '依次点击左侧与右侧卡片建立连线，连好 5 组后点配对面板的「检查」；再点右侧「验收速配成果」查看分支反馈；可点计时器开始 90 秒倒计时；「重新开始」重置配对。',
    transition: '速配全部正确！最后一站，我们去坡度实验室拖一拖滑块，让斜边正好等于 5 m。',
    board: '3-4-5 / 6-8-10 / 5-12-13 / 8-15-17 / 7-24-25',
  });
  return p;
}

// ---------------------------------------------------------------- 15 坡度滑块实验室
function buildExt15SlopePage(): Page {
  const p = page(
    'pyth-ext15-slope', '坡度滑块实验室',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 158 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext15', '15 / 30', '勾股游乐场 · 坡度滑块实验室', '坡度实验室：拖一拖滑块，斜边怎么变？', { titleWidth: 1460 });
  const lead = extLead('pyth-ext15-lead', '高度固定 3 m，拖动水平距离 b，看斜边 c 怎样变化——再挑战让 c 正好等于 5 m，找出隐藏的勾股数。');

  const sliderNode = slider({
    id: 'pyth-ext15-slider', name: '水平距离 b 滑块', x: 30, y: 90, width: 720, height: 92,
    label: '水平距离 b（高度 a = 3 m 固定）', min: 1, max: 9, step: 1, value: 2, unit: 'm', decimals: 0,
    showValue: true, variableName: 'pyth_slope_b', syncFromVariable: true,
    targetMin: 3, targetMax: 6, targetLabel: '坡度适中',
    trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 20,
  });
  const formulaText = t({
    id: 'pyth-ext15-formula', name: '斜边公式动态文本', x: 30, y: 194, width: 720, height: 58,
    text: '斜边 c = √(3² + {{pyth_slope_b}}²) ≈ {{round(sqrt(9 + pyth_slope_b * pyth_slope_b), 2)}} m',
    background: { type: 'solid', color: '#DFF3F0' }, radius: 14, padding: 8,
    style: { fontSize: 24, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false },
  });
  const moodText = t({
    id: 'pyth-ext15-mood', name: '坡度感受动态文本', x: 30, y: 264, width: 720, height: 46,
    text: "{{pyth_slope_b <= 2 ? '太陡了：滑梯几乎垂直，危险！' : (pyth_slope_b >= 7 ? '太平缓：滑不动，还很占地方。' : '坡度适中：既安全又好玩。')}}",
    style: { fontSize: 23, fontWeight: 600, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.4, wrap: false },
  });
  const taskText = t({ id: 'pyth-ext15-task', name: '挑战任务文字', x: 30, y: 320, width: 720, height: 40, text: '挑战：把滑块调到几，斜边 c 正好等于 5 m？', style: { fontSize: 21, fontWeight: 700, color: C.inkSoft, valign: 'middle', lineHeight: 1.4 } });
  const checkBtn = softBtn({ id: 'pyth-ext15-check', label: '检验目标', x: 30, y: 370, width: 220, height: 56, icon: 'target', tone: 'teal', fontSize: 21, radius: 28, name: '检验目标按钮' });
  const resetBtn = softBtn({ id: 'pyth-ext15-reset', label: '重置实验', x: 268, y: 370, width: 210, height: 56, icon: 'refresh', tone: 'plain', fontSize: 21, radius: 28, name: '重置实验按钮' });
  const liveText = t({ id: 'pyth-ext15-live', name: '当前取值动态文本', x: 492, y: 370, width: 258, height: 56, text: '当前：b = {{pyth_slope_b}} m', style: { fontSize: 20, fontWeight: 600, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } });

  const sliderIcon = icon({ id: 'pyth-ext15-card-icon', name: '实验室图标', x: 26, y: 22, width: 50, height: 50, icon: 'zoomIn', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 14 });
  const leftCard = group(
    [
      shape('roundRect', { id: 'pyth-ext15-card-bg', name: '实验室卡片底板', x: 0, y: 0, width: 780, height: 462, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      sliderIcon,
      t({ id: 'pyth-ext15-card-title', name: '实验室标题', x: 90, y: 22, width: 560, height: 50, text: '滑梯模型 · 高度 a = 3 m 固定', style: { fontSize: 27, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      sliderNode, formulaText, moodText, taskText, checkBtn, resetBtn, liveText,
    ],
    { id: 'pyth-ext15-left', name: '坡度滑块实验室卡片', x: 120, y: 240, width: 780, height: 462 },
  );

  const vLine = shape('line', { id: 'pyth-ext15-vline', name: '高度直角边', x: 150, y: 260, width: 300, height: 20, rotation: 90, fill: { type: 'none' }, stroke: { color: C.ink, width: 7, opacity: 1 } });
  const hLine = shape('line', { id: 'pyth-ext15-hline', name: '水平直角边', x: 300, y: 410, width: 400, height: 20, fill: { type: 'none' }, stroke: { color: C.goldDark, width: 7, opacity: 1 } });
  const hyp = shape('line', { id: 'pyth-ext15-hyp', name: '斜边', x: 250, y: 260, width: 500, height: 20, rotation: 36.87, fill: { type: 'none' }, stroke: { color: C.teal, width: 7, opacity: 1 } });
  const raH = shape('rect', { id: 'pyth-ext15-ra-h', name: '直角标记横线', x: 300, y: 394, width: 22, height: 4, fill: { type: 'solid', color: C.ink, opacity: 0.82 } });
  const raV = shape('rect', { id: 'pyth-ext15-ra-v', name: '直角标记竖线', x: 318, y: 398, width: 4, height: 22, fill: { type: 'solid', color: C.ink, opacity: 0.82 } });
  const hsA = hotspot({ id: 'pyth-ext15-hs-a', name: '热点 · 高度 a', x: 278, y: 188, width: 44, height: 44, label: '高度 a = 3 m', labelColor: C.ink, labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 320, tip: '高度固定 a = 3 m，是直角三角形的一条直角边；另一条直角边是水平距离 b。' });
  const hsB = hotspot({ id: 'pyth-ext15-hs-b', name: '热点 · 水平 b', x: 488, y: 398, width: 44, height: 44, label: '水平距离 b', labelColor: C.ink, labelPosition: 'bottom', color: '#C8920F', pulse: true, tipWidth: 320, tip: '水平距离 b 是另一条直角边，拖动左侧滑块就能改变它；b 越大，滑梯占地越长。' });
  const hsC = hotspot({ id: 'pyth-ext15-hs-c', name: '热点 · 斜边 c', x: 528, y: 246, width: 44, height: 44, label: '滑梯长 c', labelColor: C.ink, labelPosition: 'top', color: C.teal, pulse: true, tipWidth: 340, tip: '滑梯长度是斜边 c：c² = 3² + b²，c = √(9 + b²)。当 b = 4 时 c = 5；b = 8 时 c ≈ 8.54。' });
  const glowDot = shape('ellipse', { id: 'pyth-ext15-glow', name: '装饰光斑', x: 716, y: 28, width: 96, height: 96, fill: { type: 'solid', color: C.gold, opacity: 0.2 } });
  const rightCard = group(
    [
      shape('roundRect', { id: 'pyth-ext15-right-bg', name: '示意图卡片底板', x: 0, y: 0, width: 860, height: 462, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-ext15-right-title', name: '示意图标题', x: 30, y: 18, width: 620, height: 46, text: '直角三角形滑梯（高度固定 3 m）', style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      glowDot, vLine, hLine, hyp, raH, raV, hsA, hsB, hsC,
      t({ id: 'pyth-ext15-right-note', name: '示意图备注', x: 30, y: 400, width: 800, height: 36, text: '当 b = 4 时 c = 5（3-4-5）；b 越大，c 增长越快。', style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.35 } }),
    ],
    { id: 'pyth-ext15-right', name: '滑梯直角三角形示意图', x: 940, y: 240, width: 860, height: 462 },
  );

  const successBar = group(
    [
      shape('roundRect', { id: 'pyth-ext15-success-bg', name: '成功反馈底板', x: 0, y: 0, width: 780, height: 76, radius: 18, fill: { type: 'solid', color: '#ECFDF5' }, stroke: { color: '#34D399', width: 2 } }),
      icon({ id: 'pyth-ext15-success-icon', name: '成功反馈图标', x: 18, y: 18, width: 40, height: 40, icon: 'trophy', color: '#047857', strokeWidth: 2.2 }),
      t({ id: 'pyth-ext15-success-text', name: '成功反馈文字', x: 70, y: 8, width: 690, height: 60, text: '挑战成功！b = 4，c = 5 —— 3-4-5 勾股数！', style: { fontSize: 22, fontWeight: 700, color: '#065F46', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext15-success', name: '挑战成功反馈（初始隐藏）', x: 120, y: 726, width: 780, height: 76, visible: false },
  );
  const failBar = extHintBar({ id: 'pyth-ext15-fail', x: 120, y: 726, width: 780, height: 76, text: '还没到 5 m：c² = 3² + b²，若 c = 5，则 b² = 25 − 9 = 16，想一想 b 应该是几？', tone: 'amber', icon: 'lightbulb' });
  const sparkles = effect({ id: 'pyth-ext15-sparkles', name: '挑战成功星光', x: 940, y: 240, width: 860, height: 462, kind: 'sparkles', colors: [C.gold, C.tealLight, C.vermilion, '#FFFFFF'], count: 28, speed: 1, size: 1, loop: false, autoPlay: false });
  sparkles.visible = false;

  interact(checkBtn, 'click', [
    act.branch(when('pyth_slope_b', 'eq', '4'), [
      act.setVar('pyth_slope_ok', '1'),
      act.show('pyth-ext15-success', 'pop'),
      act.show('pyth-ext15-sparkles', 'none'),
      act.hide('pyth-ext15-fail', 'fade'),
      act.audio('asset-chime', false),
    ], [
      act.setVar('pyth_slope_ok', '0'),
      act.hide('pyth-ext15-success', 'fade'),
      act.show('pyth-ext15-fail', 'rise'),
    ]),
  ]);
  interact(resetBtn, 'click', [act.setVar('pyth_slope_b', '2'), act.setVar('pyth_slope_ok', '0'), act.resetPage()]);
  interact(p, 'pageEnter', [
    act.setVar('pyth_slope_ok', '0'),
    act.hide('pyth-ext15-success', 'fade'),
    act.hide('pyth-ext15-fail', 'fade'),
    act.hide('pyth-ext15-sparkles', 'fade'),
  ]);

  const cta = ctaBtn('pyth-ext15-cta', '下一站 · 生活测量局', 120, 360);
  interact(cta, 'click', [act.goto('pyth-ext16-chapter')]);
  const chapterBtn = softBtn({ id: 'pyth-ext15-chapter', label: '回到章节页', x: 500, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(chapterBtn, 'click', [act.goto('pyth-ext10-chapter')]);
  const hint = t({ id: 'pyth-ext15-hint', name: '操作提示', x: 764, y: 922, width: 760, height: 36, text: '拖动滑块看斜边变化；让 c = 5 后点「检验目标」。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, leftCard, rightCard, successBar, failBar, sparkles, cta, chapterBtn, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(leftCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(rightCard, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(sliderNode, 'fadeIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(chapterBtn, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 660, duration: 460 });
  animate(leftCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(glowDot, 'breathe', { startMode: 'delay', delay: 900, duration: 2800 });
  [hsA, hsB, hsC].forEach((item) => animate(item, 'pop', { trigger: 'click', duration: 480 }));

  richNotes(p, {
    minutes: 2,
    script: '先看右侧示意图：高度固定 3 m，水平距离 b 是另一条直角边，滑梯长度是斜边 c。请一位同学拖动左侧滑块（初始 b = 2）：动态公式实时显示 c = √(3² + b²) 的近似值，例如 b = 2 时 c ≈ 3.61，b = 3 时 c ≈ 4.24，b = 4 时 c = 5，b = 8 时 c ≈ 8.54。追问：b 变大时 c 怎样变？（越大，且增长越来越快。）接着提出挑战：让 c 正好等于 5 m，应把 b 调到几？学生算出 b² = 25 − 9 = 16，b = 4，拖到 4 后点「检验目标」，成功时出现成功条并撒星光；若没到 4 则弹出提示条。最后点三个热点看高度、水平距离与斜边的说明，「重置实验」回到 b = 2。',
    goal: '用滑块探究 c = √(3² + b²) 的变化规律，并通过目标挑战发现 3-4-5 这组勾股数。',
    points: [
      '高度 a = 3 m 固定时，斜边 c = √(3² + b²)，b 越大 c 越大、增长越快。',
      '滑块变量 pyth_slope_b 驱动公式、坡度感受与「当前 b」三处动态文本实时刷新。',
      '让 c = 5 需 b² = 25 − 9 = 16，即 b = 4：点「检验目标」通过分支判断弹出成功或提示。',
      '三个热点分别解释高度、水平距离与斜边；「重置实验」把 b 设回 2 并重建本页。',
    ],
    question: '当高度 a = 3 m、水平距离 b = 4 m 时，滑梯长是多少？如果 b 继续增大，c 会怎样变化？',
    answer: 'c = √(3² + 4²) = √25 = 5 m；b 越大，c 越大，而且增长得越来越快。',
    operation: '拖动「水平距离 b」滑块观察动态公式与坡度评价；把滑块调到 4 后点击「检验目标」；点击示意图上的三个热点查看说明；点「重置实验」回到初始 b = 2。',
    transition: '勾股游乐场的六页全部通关！下一章我们走出教室，进入第 5 章「生活测量局」。',
    board: 'c = √(3² + b²)；b = 4 ⇒ c = 5（3-4-5）',
  });
  return p;
}

// ---------------------------------------------------------------- 16 章节 05：生活测量局
function buildExt16ChapterPage(): Page {
  const p = page(
    'pyth-ext16-chapter', '章节 05 · 生活测量局',
    { type: 'gradient', color: '#0F2F2C', color2: '#1C4841', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext16-kicker', '章节 05 · 生活测量局 · MEASURE', C.gold);
  const num = pageNum('pyth-ext16-num', '16 / 30', true);
  const title = t({
    id: 'pyth-ext16-title', name: '页面标题', x: 120, y: 126, width: 1500, height: 84, text: '生活测量局：把勾股定理带到身边',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });
  const lead = t({
    id: 'pyth-ext16-lead', name: '页面导语', x: 122, y: 222, width: 1540, height: 42, text: '屏幕对角线、纸盒上蚂蚁的路线、海图上的两地距离——生活里的直角三角形，都可以用勾股定理解开。',
    style: { fontSize: 24, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4 },
  });

  const cardData = [
    { key: 1, title: '屏幕尺寸的秘密', icon: 'monitor', accent: C.tealLight, body: '宽 60 cm、高 45 cm 的电视屏幕，对角线是多少厘米？又相当于多少英寸？先算斜边再换算。', label: '去量屏幕', pageId: 'pyth-ext17-screen', tone: 'teal' as SoftTone },
    { key: 2, title: '蚂蚁爬行最短路径', icon: 'leaf', accent: C.gold, body: '长方体纸盒长 30、宽 20、高 15 cm。蚂蚁从 A 沿表面爬到 B，展开成平面比一比谁最短。', label: '看蚂蚁路线', pageId: 'pyth-ext18-ant', tone: 'gold' as SoftTone },
    { key: 3, title: '航海定位与坐标距离', icon: 'globe', accent: '#F3A17F', body: '船从港口向东 6 海里、再向北 8 海里，离港口多远？在坐标里，它就是两点之间的距离。', label: '去掌舵航海', pageId: 'pyth-ext19-sea', tone: 'vermilion' as SoftTone },
  ];
  const cards = cardData.map((item, index) => {
    const id = `pyth-ext16-card-${item.key}`;
    const entry = softBtn({ id: `pyth-ext16-card-${item.key}-btn`, label: item.label, x: 30, y: 294, width: 236, height: 52, icon: 'arrowRight', iconPosition: 'right', tone: item.tone, fontSize: 20, radius: 26, name: `${item.title}入口按钮` });
    interact(entry, 'click', [act.goto(item.pageId)]);
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '任务卡片底板', x: 0, y: 0, width: 540, height: 372, radius: 26, fill: { type: 'linear', color: '#1B4A44', color2: '#153C37', angle: 145, opacity: 0.95 }, stroke: { color: '#2F6A62', width: 1.5 } }),
        icon({ id: `${id}-icon`, name: '任务图标', x: 26, y: 24, width: 62, height: 62, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: '#24574F' }, radius: 17 }),
        t({ id: `${id}-num`, name: '任务序号', x: 430, y: 30, width: 84, height: 44, text: `0${item.key}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#4E857C', align: 'right', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-title`, name: '任务标题', x: 104, y: 30, width: 330, height: 50, text: item.title, style: { fontSize: 29, fontWeight: 700, color: C.onDark, lineHeight: 1.35, valign: 'middle', wrap: false } }),
        t({ id: `${id}-body`, name: '任务说明', x: 26, y: 106, width: 488, height: 160, text: item.body, style: { fontSize: 20, fontWeight: 400, color: '#C4D8D2', lineHeight: 1.65, wrap: true } }),
        entry,
      ],
      { id, name: `生活任务卡片 ${item.key} · ${item.title}`, x: 120 + index * 570, y: 292, width: 540, height: 372 },
    );
  });

  const steps = stepper({
    id: 'pyth-ext16-steps', name: '生活测量局任务路线', x: 120, y: 680, width: 1680, height: 116,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'pyth-ext16-step-1', title: '① 量屏幕', desc: '对角线 = 斜边', icon: 'monitor' },
      { id: 'pyth-ext16-step-2', title: '② 看蚂蚁', desc: '展开比三路线', icon: 'leaf' },
      { id: 'pyth-ext16-step-3', title: '③ 去航海', desc: '坐标距离 6-8-10', icon: 'globe' },
      { id: 'pyth-ext16-step-4', title: '④ 限时闯关', desc: '90 秒解两把锁', icon: 'clock' },
      { id: 'pyth-ext16-step-5', title: '⑤ 赏勾股树', desc: '分形里的面积守恒', icon: 'sparkles' },
      { id: 'pyth-ext16-step-6', title: '⑥ 错题门诊', desc: '四步法与三个误区', icon: 'lightbulb' },
    ],
    style: { accent: C.gold, doneColor: C.tealLight, lineColor: '#2F6A62', titleColor: C.onDark, descColor: C.onDarkMuted, cardBg: '#1B4A44', borderColor: '#2F6A62', titleSize: 18, descSize: 14, radius: 14 },
    shadow: { enabled: true, color: '#04201C', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.25 },
  });

  const decoStar = icon({ id: 'pyth-ext16-deco-star', name: '装饰星光', x: 1738, y: 806, width: 60, height: 60, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.6 });
  const decoRing = shape('ellipse', { id: 'pyth-ext16-deco-ring', name: '装饰光环', x: 66, y: 822, width: 104, height: 104, fill: { type: 'none' }, stroke: { color: C.tealLight, width: 2, opacity: 0.28 } });

  const back = softBtn({ id: 'pyth-ext16-back', label: '回到坡度实验室', x: 120, y: 908, width: 280, height: 62, icon: 'arrowLeft', tone: 'plain', fontSize: 21, radius: 31, name: '回到坡度实验室按钮' });
  interact(back, 'click', [act.goto('pyth-ext15-slope')]);
  const start = btn({
    id: 'pyth-ext16-start', name: '进入屏幕秘密按钮', x: 420, y: 904, width: 330, height: 68, label: '进入屏幕尺寸的秘密', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 24, fontWeight: 700, radius: 34, borderColor: C.gold, borderWidth: 0, paddingX: 24 },
  });
  interact(start, 'click', [act.goto('pyth-ext17-screen')]);
  const hint = t({ id: 'pyth-ext16-hint', name: '操作提示', x: 780, y: 922, width: 800, height: 36, text: '点击任务卡片或步骤条进入对应页面，也可以从「屏幕尺寸的秘密」开始逐页探究。', style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } });
  const nextChapter = softBtn({ id: 'pyth-ext16-next-chapter', label: '直达第 6 章', x: 1606, y: 908, width: 194, height: 62, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 20, radius: 31, name: '直达第 6 章按钮' });
  interact(nextChapter, 'click', [act.goto('pyth-ext23-chapter')]);

  add(p, kick, num, title, lead, ...cards, steps, decoStar, decoRing, back, start, hint, nextChapter);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 60, duration: 580 }));
  animate(steps, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(back, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(start, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(nextChapter, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 600, duration: 3200 });
  animate(decoRing, 'pulseLoop', { startMode: 'delay', delay: 800, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '进入第 5 章「生活测量局」。这一章共 7 页：第 17 页量屏幕算对角线并换算英寸，第 18 页把长方体纸盒展开，比较蚂蚁爬行的三条表面路线，第 19 页在海图上把「向东 6 海里、向北 8 海里」变成坐标距离，第 20 页用 90 秒限时闯关检验两项基本功，第 21 页欣赏勾股树与分形里的面积守恒，第 22 页用「错题门诊」总结解题四步法和三个常见误区。请学生先浏览三张任务卡片，说出自己想先探究哪一件生活物品，再点击「进入屏幕尺寸的秘密」或任意卡片按钮出发。',
    goal: '了解第 5 章「生活测量局」的六个任务，感受勾股定理在测量、最短路径与坐标距离中的实际应用。',
    points: [
      '第 16–22 页为第 5 章「生活测量局」：屏幕尺寸、蚂蚁爬行、航海定位、限时闯关、勾股树、错题门诊。',
      '三个生活模型分别对应：屏幕对角线（60-45-75）、纸盒展开最短路线、坐标距离（6-8-10）。',
      '第 20 页为限时闯关，第 21 页为分形欣赏与逐层生长互动，第 22 页用四步法整理错题。',
      '操作入口：三张任务卡片各有跳转按钮，底部按钮可进入第 1 个任务或直达第 6 章，步骤条可点击切换高亮。',
    ],
    question: '屏幕、纸盒、海图看起来完全不同，它们有什么共同点？',
    answer: '都藏着直角三角形：屏幕对角线、展开图上的最短路线、港口到终点的直线，都是两条互相垂直的直角边所对应的斜边。',
    operation: '点击任意任务卡片上的按钮或底部「进入屏幕尺寸的秘密」开始；点击步骤条切换高亮查看路线；右下角「直达第 6 章」跳转到思维挑战营。',
    transition: '先看屏幕：宽 60 cm、高 45 cm 的电视，它的「30 英寸」是怎么算出来的？点进去量一量。',
    board: '生活测量局：屏幕对角线 · 纸盒展开最短路线 · 坐标距离',
  });
  return p;
}

// ---------------------------------------------------------------- 17 屏幕尺寸的秘密
function buildExt17ScreenPage(): Page {
  const p = page(
    'pyth-ext17-screen', '屏幕尺寸的秘密',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 160 },
    { type: 'slideRight', duration: 320, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext17', '17 / 30', '生活测量局 · 屏幕尺寸的秘密', '屏幕尺寸的秘密：对角线就是斜边', { titleWidth: 1480 });
  const lead = extLead('pyth-ext17-lead', '电视、手机说的「多少英寸」量的是屏幕对角线。先算出厘米数，再换算成英寸。');

  const tvFrame = shape('roundRect', { id: 'pyth-ext17-frame', name: '电视外框', x: 80, y: 84, width: 560, height: 320, radius: 16, fill: { type: 'solid', color: '#1F2A44' }, stroke: { color: '#0F1A30', width: 3 }, shadow: cardShadow });
  const tvScreen = shape('roundRect', { id: 'pyth-ext17-screen-bg', name: '电视屏幕', x: 96, y: 100, width: 528, height: 288, radius: 8, fill: { type: 'linear', color: '#2F6F78', color2: '#1B4458', angle: 140 } });
  const diagLine = shape('line', { id: 'pyth-ext17-diag', name: '屏幕对角线', x: 60, y: 236, width: 600, height: 16, rotation: 28.6, fill: { type: 'none' }, stroke: { color: C.gold, width: 5, opacity: 1 } });
  const hsW = hotspot({ id: 'pyth-ext17-hs-w', name: '热点 · 屏幕宽', x: 92, y: 364, width: 44, height: 44, label: '宽 60 cm', labelColor: C.ink, labelPosition: 'left', color: '#C8920F', pulse: true, tipWidth: 300, tip: '屏幕的宽 60 cm，是直角三角形的一条直角边。' });
  const hsH = hotspot({ id: 'pyth-ext17-hs-h', name: '热点 · 屏幕高', x: 632, y: 222, width: 44, height: 44, label: '高 45 cm', labelColor: C.ink, labelPosition: 'bottom', color: C.vermilion, pulse: true, tipWidth: 300, tip: '屏幕的高 45 cm，是另一条直角边。' });
  const hsD = hotspot({ id: 'pyth-ext17-hs-d', name: '热点 · 屏幕对角线', x: 338, y: 222, width: 44, height: 44, label: '对角线 c = ?', labelColor: C.ink, labelPosition: 'top', color: C.teal, pulse: true, tipWidth: 330, tip: '对角线是斜边：c = √(60² + 45²) = √(3600 + 2025) = √5625 = 75 cm。' });

  const leftCard = group(
    [
      shape('roundRect', { id: 'pyth-ext17-card-bg', name: '电视屏幕卡片底板', x: 0, y: 0, width: 720, height: 560, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-ext17-card-title', name: '电视卡片标题', x: 30, y: 18, width: 560, height: 44, text: '电视屏幕（16:9 宽屏）', style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      tvFrame, tvScreen, diagLine, hsW, hsH, hsD,
      t({ id: 'pyth-ext17-formula', name: '对角线公式结果', x: 50, y: 424, width: 620, height: 36, text: '对角线 c = √(60² + 45²) = 75 cm', style: { fontSize: 22, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'pyth-ext17-convert', name: '英寸换算说明', x: 40, y: 466, width: 640, height: 68, text: '1 英寸 = 2.54 cm：75 ÷ 2.54 ≈ 29.5，所以这台电视标称约 30 英寸。', style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.55 } }),
    ],
    { id: 'pyth-ext17-left', name: '电视屏幕示意图卡片', x: 120, y: 240, width: 720, height: 560 },
  );

  const quizNode = quiz({
    id: 'pyth-ext17-quiz', name: '屏幕对角线选择题', x: 880, y: 240, width: 920, height: 560,
    prefix: '生活测量 · 屏幕尺寸', question: '一台电视屏幕宽 60 cm、高 45 cm，它的对角线是多少厘米？',
    options: [
      { id: 'pyth-ext17-opt-1', text: '75 cm', correct: true },
      { id: 'pyth-ext17-opt-2', text: '105 cm', correct: false },
      { id: 'pyth-ext17-opt-3', text: '72 cm', correct: false },
      { id: 'pyth-ext17-opt-4', text: '90 cm', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'pyth_q_tv',
    correctText: '答对了！√5625 = 75 cm。', wrongText: '再想想：对角线是斜边，不是两条边相加。',
    explanation: '对角线是直角三角形的斜边：√(60² + 45²) = √(3600 + 2025) = √5625 = 75 cm。105 是把 60 与 45 直接相加，是常见错误。',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: '#FBF6EC', optionHoverBg: '#F3EAD9', accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 25, radius: 22 },
    shadow: cardShadow,
  });

  const lightIcon = icon({ id: 'pyth-ext17-result-icon', name: '结果提示图标', x: 16, y: 19, width: 32, height: 32, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2 });
  const resultBar = group(
    [
      shape('roundRect', { id: 'pyth-ext17-result-bg', name: '结果提示底板', x: 0, y: 0, width: 920, height: 70, radius: 16, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 1.5 } }),
      lightIcon,
      t({ id: 'pyth-ext17-result-text', name: '结果动态文本', x: 58, y: 6, width: 846, height: 58, text: "{{pyth_q_tv == 'correct' ? '答对了！75 ÷ 2.54 ≈ 29.5，这台电视约 30 英寸。' : (pyth_q_tv == 'wrong' ? '再想想：对角线是斜边，先算 60² + 45² = 5625，再开方。' : '选一个答案，看看这台电视是多少英寸、属于什么尺寸段。')}}", style: { fontSize: 20, fontWeight: 600, color: '#5B430B', valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ext17-result', name: '屏幕尺寸结果提示条', x: 880, y: 800, width: 920, height: 70 },
  );

  interact(p, 'pageEnter', [act.setVar('pyth_q_tv', '0')]);

  const back = softBtn({ id: 'pyth-ext17-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const cta = ctaBtn('pyth-ext17-cta', '下一站 · 蚂蚁爬行', 384, 380);
  interact(cta, 'click', [act.goto('pyth-ext18-ant')]);
  const reset = softBtn({ id: 'pyth-ext17-reset', label: '重做本题', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重做本题按钮' });
  interact(reset, 'click', [act.setVar('pyth_q_tv', '0'), act.resetPage()]);
  const hint = t({ id: 'pyth-ext17-hint', name: '操作提示', x: 784, y: 922, width: 700, height: 36, text: '点电视屏幕上的三个热点看边长，再完成右侧选择题。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const decoStar = icon({ id: 'pyth-ext17-deco-star', name: '装饰星光', x: 1736, y: 112, width: 56, height: 56, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.66 });

  add(p, kick, num, title, lead, leftCard, quizNode, resultBar, back, cta, reset, hint, decoStar);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(leftCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(hsW, 'bounceIn', { startMode: 'delay', delay: 340, duration: 480 });
  animate(hsH, 'bounceIn', { startMode: 'delay', delay: 400, duration: 480 });
  animate(hsD, 'bounceIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(resultBar, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(leftCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 700, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '先抛出生活问题：家里电视常说「55 英寸」，这个尺寸量的是哪里？引导得出：量的是屏幕对角线。左侧电视屏幕宽 60 cm、高 45 cm，宽和高互相垂直，正好是直角三角形的两条直角边，对角线就是斜边。请学生先自己算：60² + 45² = 3600 + 2025 = 5625，√5625 = 75 cm。再点击屏幕上的三个热点核对：宽 60 cm、高 45 cm、对角线 c = 75 cm。接着请学生在右侧选择题中选出 75 cm，提醒 60 + 45 = 105 是常见错误，因为斜边不是两条直角边直接相加。最后换算：1 英寸 = 2.54 cm，75 ÷ 2.54 ≈ 29.5，约 30 英寸。',
    goal: '用勾股定理计算屏幕对角线，理解「英寸」是对角线长度并完成厘米与英寸的换算。',
    points: [
      '屏幕的宽与高互相垂直，对角线是直角三角形的斜边：c = √(60² + 45²) = √5625 = 75 cm。',
      '右侧选择题把结果写入变量 pyth_q_tv（correct / wrong），下方提示条随作答动态变化。',
      '1 英寸 = 2.54 cm，75 ÷ 2.54 ≈ 29.5，这台电视约 30 英寸。',
      '三个热点分别标注宽、高与对角线，便于核对「谁是直角边、谁是斜边」。',
    ],
    question: '宽 60 cm、高 45 cm 的屏幕，对角线是 105 cm 吗？为什么？',
    answer: '不是。宽和高是两条直角边，对角线是斜边：√(60² + 45²) = 75 cm；105 只是把宽和高直接相加，比斜边大。',
    operation: '点击电视屏幕上的「宽 60 cm」「高 45 cm」「对角线 c = ?」三个热点查看说明；在右侧选择题作答后观察下方提示条；点「重做本题」可清空重选。',
    transition: '屏幕量完了，难题来了：纸盒面上爬来爬去的蚂蚁，走哪条路最短？',
    board: '屏幕对角线 = √(60² + 45²) = 75 cm ≈ 29.5 英寸',
  });
  return p;
}

// ---------------------------------------------------------------- 18 蚂蚁爬行最短路径
function buildExt18AntPage(): Page {
  const p = page(
    'pyth-ext18-ant', '蚂蚁爬行最短路径',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'cube', duration: 380, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext18', '18 / 30', '生活测量局 · 蚂蚁爬行最短路径', '蚂蚁爬行最短路径：把纸盒展开成平面', { titleWidth: 1500 });
  const lead = extLead('pyth-ext18-lead', '长方体纸盒长 30 cm、宽 20 cm、高 15 cm。蚂蚁从 A 点沿表面爬到对角的 B 点，怎样走最短？');

  const routeLine = shape('line', { id: 'pyth-ext18-route', name: '展开最短路线 AB', x: 30, y: 267, width: 461, height: 16, rotation: -49.4, fill: { type: 'none' }, stroke: { color: C.vermilion, width: 5, opacity: 1 } });
  const hsA = hotspot({ id: 'pyth-ext18-hs-a', name: '热点 · A 起点', x: 90, y: 430, width: 44, height: 44, label: 'A 起点', labelColor: C.ink, labelPosition: 'left', color: C.vermilion, pulse: true, tipWidth: 300, tip: 'A 点在长方体的前左下角，蚂蚁从这里出发。' });
  const hsB = hotspot({ id: 'pyth-ext18-hs-b', name: '热点 · B 终点', x: 384, y: 76, width: 44, height: 44, label: 'B 终点', labelColor: C.ink, labelPosition: 'top', color: C.teal, pulse: true, tipWidth: 300, tip: 'B 点在后右上角，是蚂蚁要到达的目的地。' });

  const leftCard = group(
    [
      shape('roundRect', { id: 'pyth-ext18-card-bg', name: '展开图卡片底板', x: 0, y: 0, width: 780, height: 600, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-ext18-card-title', name: '展开图标题', x: 24, y: 17, width: 520, height: 44, text: '展开方案 A：前面 + 上面', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext18-card-unit', name: '单位备注', x: 640, y: 17, width: 116, height: 44, text: '单位：cm', style: { fontSize: 17, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.35 } }),
      shape('rect', { id: 'pyth-ext18-top', name: '上面 30 × 20', x: 110, y: 100, width: 300, height: 200, fill: { type: 'solid', color: '#FDF1D2', opacity: 0.9 }, stroke: { color: '#D9A441', width: 3 } }),
      t({ id: 'pyth-ext18-top-label', name: '上面标注', x: 120, y: 182, width: 280, height: 32, text: '上面 30 × 20', style: { fontSize: 19, fontWeight: 700, color: '#5B430B', align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      shape('rect', { id: 'pyth-ext18-front', name: '前面 30 × 15', x: 110, y: 300, width: 300, height: 150, fill: { type: 'solid', color: '#DFF3F0', opacity: 0.94 }, stroke: { color: C.teal, width: 3 } }),
      t({ id: 'pyth-ext18-front-label', name: '前面标注', x: 120, y: 358, width: 280, height: 32, text: '前面 30 × 15', style: { fontSize: 19, fontWeight: 700, color: '#145A52', align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      routeLine,
      shape('ellipse', { id: 'pyth-ext18-dot-a', name: 'A 点', x: 96, y: 436, width: 28, height: 28, fill: { type: 'solid', color: C.vermilion }, stroke: { color: '#FFFFFF', width: 2 } }),
      shape('ellipse', { id: 'pyth-ext18-dot-b', name: 'B 点', x: 396, y: 86, width: 28, height: 28, fill: { type: 'solid', color: C.teal }, stroke: { color: '#FFFFFF', width: 2 } }),
      hsA, hsB,
      t({ id: 'pyth-ext18-formula', name: '最短路线计算', x: 30, y: 486, width: 720, height: 44, text: '展开后 AB = √(30² + 35²) = √2125 ≈ 46.10 cm', style: { fontSize: 23, fontWeight: 700, color: C.vermilion, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'pyth-ext18-note', name: '展开法说明', x: 30, y: 536, width: 720, height: 36, text: '沿表面走的最短路线，在展开图里一定是一条直线段。', style: { fontSize: 19, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext18-left', name: '纸盒展开图卡片', x: 120, y: 240, width: 780, height: 600 },
  );

  const sortNode = sortable({
    id: 'pyth-ext18-sort', name: '三种展开路线排序', x: 940, y: 240, width: 860, height: 360,
    prompt: '把三种展开路线按「爬行距离从短到长」排序',
    items: [
      { id: 'pyth-ext18-r1', text: '前 + 上展开：√(30² + 35²) ≈ 46.10 cm' },
      { id: 'pyth-ext18-r2', text: '左 + 上展开：√(20² + 45²) ≈ 49.24 cm' },
      { id: 'pyth-ext18-r3', text: '前 + 右展开：√(50² + 15²) ≈ 52.20 cm' },
    ],
    correctOrder: ['pyth-ext18-r1', 'pyth-ext18-r2', 'pyth-ext18-r3'],
    orientation: 'vertical', shuffle: true, variableName: 'pyth_ant_sort',
    explanation: '把经过的两个面展开到同一平面，连接 A、B 的线段长就是爬行距离：最短是「前 + 上」展开，√2125 ≈ 46.10 cm。',
    correctText: '排序正确！最短路线是「前 + 上」展开，约 46.10 cm。',
    wrongText: '顺序还不对：把每种展开的两条直角边平方相加，再开方比一比。',
    style: { promptColor: C.ink, itemBg: C.card, itemBorder: C.line, itemTextColor: '#2B3750', activeBg: '#DFF3F0', activeBorder: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', accent: C.teal, fontSize: 19, radius: 15 },
    shadow: cardShadow,
  });

  const antFlip = flip({
    id: 'pyth-ext18-flip', name: '翻转卡片 · 为什么展开', x: 940, y: 618, width: 420, height: 222, radius: 22, titleSize: 22, bodySize: 18, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么沿表面要展开？', body: '把经过的两个面摊平到同一平面，曲面路径就变成平面上的线段。', background: C.card, color: C.ink, accent: C.vermilion },
    back: { title: '两点之间线段最短', body: '展开后连接 A、B 的线段就是最短路线，长度用勾股定理算。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const tipCard = group(
    [
      shape('roundRect', { id: 'pyth-ext18-tip-bg', name: '排序结果底板', x: 0, y: 0, width: 420, height: 222, radius: 22, fill: { type: 'solid', color: C.cardAlt }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext18-tip-icon', name: '排序结果图标', x: 20, y: 18, width: 42, height: 42, icon: 'target', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 12 }),
      t({ id: 'pyth-ext18-tip-title', name: '排序结果标题', x: 74, y: 16, width: 300, height: 44, text: '排序结果', style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext18-tip-dynamic', name: '排序结果动态文本', x: 22, y: 70, width: 376, height: 76, text: "{{pyth_ant_sort == '1' ? '排序正确！最短路线：前 + 上展开，约 46.10 cm。' : '提示：先把每种展开的两条直角边平方相加，再开方比较大小。'}}", style: { fontSize: 19, fontWeight: 600, color: C.tealDark, lineHeight: 1.5 } }),
      t({ id: 'pyth-ext18-tip-static', name: '三种距离对照', x: 22, y: 154, width: 376, height: 50, text: '√2125 ≈ 46.10 ＜ √2425 ≈ 49.24 ＜ √2725 ≈ 52.20', style: { fontFamily: FONT_MONO, fontSize: 16, fontWeight: 500, color: C.inkSoft, lineHeight: 1.5 } }),
    ],
    { id: 'pyth-ext18-tip', name: '蚂蚁路线排序结果卡片', x: 1380, y: 618, width: 420, height: 222 },
  );

  interact(p, 'pageEnter', [act.setVar('pyth_ant_sort', '0')]);

  const back = softBtn({ id: 'pyth-ext18-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const cta = ctaBtn('pyth-ext18-cta', '下一站 · 航海定位', 384, 380);
  interact(cta, 'click', [act.goto('pyth-ext19-sea')]);
  const reset = softBtn({ id: 'pyth-ext18-reset', label: '重新排序', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重新排序按钮' });
  interact(reset, 'click', [act.setVar('pyth_ant_sort', '0'), act.resetPage()]);
  const hint = t({ id: 'pyth-ext18-hint', name: '操作提示', x: 784, y: 922, width: 700, height: 36, text: '拖动卡片排序后点「检查」；再翻卡看为什么沿表面要展开。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const decoStar = icon({ id: 'pyth-ext18-deco-star', name: '装饰星光', x: 1736, y: 112, width: 56, height: 56, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.66 });

  add(p, kick, num, title, lead, leftCard, sortNode, antFlip, tipCard, back, cta, reset, hint, decoStar);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(leftCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(sortNode, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(hsA, 'bounceIn', { startMode: 'delay', delay: 340, duration: 480 });
  animate(hsB, 'bounceIn', { startMode: 'delay', delay: 400, duration: 480 });
  animate(antFlip, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(tipCard, 'riseIn', { startMode: 'delay', delay: 500, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(leftCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(antFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 700, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '先看情境：长方体纸盒长 30、宽 20、高 15 cm，蚂蚁在 A 点（前左下角），要沿表面爬到 B 点（后右上角），能不能直接穿过去？不能，只能沿表面爬。关键方法：把蚂蚁经过的两个面展开到同一平面，最短路线就变成一条直线段。左侧演示的是「前面 + 上面」展开：前面 30 × 15，上面 30 × 20，拼成 30 × 35 的长方形，AB = √(30² + 35²) = √2125 ≈ 46.10 cm。请学生再看另外两种展开：「前 + 右」得到 50 × 15，√2725 ≈ 52.20 cm；「左 + 上」得到 20 × 45，√2425 ≈ 49.24 cm。请学生拖动右侧三张路线卡片，按距离从短到长排序，再点「检查」；排序正确后，右下「排序结果」动态文本更新为最短路线结论。最后翻一翻翻转卡，追问为什么展开后线段最短。',
    goal: '掌握「展开成平面、用勾股定理算最短路线」的方法，并能比较不同展开方案的长度。',
    points: [
      '沿表面求最短路径：把经过的面展开到同一平面，连接两点得线段，再用勾股定理计算。',
      '三种展开：前 + 上 √(30² + 35²) ≈ 46.10 cm；左 + 上 √(20² + 45²) ≈ 49.24 cm；前 + 右 √(50² + 15²) ≈ 52.20 cm。',
      '最短路线是「前 + 上」展开，约 46.10 cm；排序结果写入变量 pyth_ant_sort 并驱动动态文本。',
      '展开图上的两个热点分别标出起点 A 与终点 B；翻转卡解释「两点之间线段最短」。',
    ],
    question: '为什么不直接在立体图上连 A、B？为什么要展开？',
    answer: '蚂蚁只能沿纸盒表面爬，不能穿过盒子内部；立体表面上的路线弯折难比较，把经过的面展开成平面后，路线变成直线段，两点之间线段最短。',
    operation: '点击展开图上的「A 起点」「B 终点」热点；在右侧拖拽三张路线卡片排序并点「检查」；翻动「为什么沿表面要展开」卡片；点「重新排序」可复位。',
    transition: '蚂蚁走最短路线靠展开，接下来到海上：向东 6 海里、向北 8 海里，离港口多远？',
    board: '最短路线 = √(30² + 35²) = √2125 ≈ 46.10 cm（展开为平面）',
  });
  return p;
}

// ---------------------------------------------------------------- 19 航海定位与坐标距离
function buildExt19SeaPage(): Page {
  const p = page(
    'pyth-ext19-sea', '航海定位与坐标距离',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 158 },
    { type: 'slideUp', duration: 320, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext19', '19 / 30', '生活测量局 · 航海定位与坐标距离', '航海定位：向东 6 海里，向北 8 海里', { titleWidth: 1500 });
  const lead = extLead('pyth-ext19-lead', '船从港口 O 向东航行 6 海里，再向北航行 8 海里到达 P。它离港口有多远？在坐标系里，这也是勾股定理。');

  const hypLine = shape('line', { id: 'pyth-ext19-hyp', name: '斜边 OP', x: 80, y: 292, width: 450, height: 16, rotation: -53.13, fill: { type: 'none' }, stroke: { color: C.tealLight, width: 5, opacity: 1 } });
  const hsO = hotspot({ id: 'pyth-ext19-hs-o', name: '热点 · 港口 O', x: 148, y: 458, width: 44, height: 44, label: '港口 O', labelColor: '#FFFFFF', labelPosition: 'left', color: '#D9A441', pulse: true, tipWidth: 320, tip: '港口 O 是出发点：先向东 6 海里到拐点，再向北 8 海里到 P。' });
  const hsP = hotspot({ id: 'pyth-ext19-hs-p', name: '热点 · 终点 P', x: 420, y: 100, width: 44, height: 44, label: '终点 P', labelColor: '#FFFFFF', labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 320, tip: '终点 P 在港口 O 的东北方向，OP 就是直角三角形斜边。' });
  const hsCorner = hotspot({ id: 'pyth-ext19-hs-corner', name: '热点 · 直角拐点', x: 412, y: 452, width: 44, height: 44, label: '直角拐点', labelColor: C.ink, labelPosition: 'right', color: C.tealLight, pulse: true, tipWidth: 320, tip: '向东与向北两条航线互相垂直，在拐点处成直角，所以 OA、AP 是两条直角边。' });

  const legend = group(
    [
      shape('roundRect', { id: 'pyth-ext19-legend-bg', name: '航线读数底板', x: 0, y: 0, width: 212, height: 270, radius: 18, fill: { type: 'solid', color: '#153559' }, stroke: { color: '#2C5079', width: 1.5 } }),
      t({ id: 'pyth-ext19-legend-title', name: '航线读数标题', x: 18, y: 12, width: 176, height: 34, text: '航线读数', style: { fontSize: 20, fontWeight: 700, color: C.gold, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext19-legend-1', name: '向东读数', x: 18, y: 52, width: 182, height: 30, text: '向东 OP₁ = 6 海里', style: { fontSize: 17, fontWeight: 500, color: '#D6E2F2', valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext19-legend-2', name: '向北读数', x: 18, y: 88, width: 182, height: 30, text: '向北 P₁P = 8 海里', style: { fontSize: 17, fontWeight: 500, color: '#D6E2F2', valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext19-legend-3', name: '离港距离', x: 18, y: 124, width: 182, height: 30, text: '离港 OP = ?', style: { fontSize: 17, fontWeight: 600, color: '#D6E2F2', valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext19-legend-4', name: '距离平方', x: 18, y: 160, width: 182, height: 30, text: 'OP² = 6² + 8² = 100', style: { fontSize: 16, fontWeight: 600, color: C.tealLight, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext19-legend-5', name: '距离结果', x: 18, y: 204, width: 182, height: 40, text: 'OP = 10 海里', style: { fontSize: 22, fontWeight: 800, color: C.gold, valign: 'middle', lineHeight: 1.3, wrap: false } }),
    ],
    { id: 'pyth-ext19-legend', name: '航线读数小卡片', x: 560, y: 110, width: 212, height: 270 },
  );

  const leftCard = group(
    [
      shape('roundRect', { id: 'pyth-ext19-card-bg', name: '海图卡片底板', x: 0, y: 0, width: 800, height: 590, radius: 28, fill: { type: 'solid', color: '#102B4A' }, stroke: { color: '#24466E', width: 2.5 }, shadow: cardShadow }),
      t({ id: 'pyth-ext19-card-title', name: '海图标题', x: 28, y: 18, width: 520, height: 42, text: '海图 · O → P 航线', style: { fontSize: 24, fontWeight: 700, color: C.onDark, valign: 'middle', lineHeight: 1.35 } }),
      shape('rect', { id: 'pyth-ext19-leg-east', name: '向东航线', x: 170, y: 476, width: 270, height: 8, fill: { type: 'solid', color: '#E5B85C' } }),
      shape('rect', { id: 'pyth-ext19-leg-north', name: '向北航线', x: 436, y: 120, width: 8, height: 360, fill: { type: 'solid', color: '#E5B85C' } }),
      hypLine,
      shape('rect', { id: 'pyth-ext19-ra-h', name: '直角标记横线', x: 412, y: 462, width: 22, height: 4, fill: { type: 'solid', color: '#C9D4E6', opacity: 0.85 } }),
      shape('rect', { id: 'pyth-ext19-ra-v', name: '直角标记竖线', x: 430, y: 464, width: 4, height: 22, fill: { type: 'solid', color: '#C9D4E6', opacity: 0.85 } }),
      shape('ellipse', { id: 'pyth-ext19-dot-o', name: '港口 O 点', x: 152, y: 462, width: 36, height: 36, fill: { type: 'solid', color: '#E5B85C' }, stroke: { color: '#102B4A', width: 2 } }),
      shape('ellipse', { id: 'pyth-ext19-dot-p', name: '终点 P 点', x: 422, y: 102, width: 36, height: 36, fill: { type: 'solid', color: C.vermilion }, stroke: { color: '#102B4A', width: 2 } }),
      t({ id: 'pyth-ext19-label-east', name: '向东航程标注', x: 196, y: 424, width: 220, height: 36, text: '向东 6 海里', style: { fontSize: 19, fontWeight: 700, color: C.gold, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext19-label-north', name: '向北航程标注', x: 456, y: 282, width: 140, height: 36, text: '向北 8 海里', style: { fontSize: 19, fontWeight: 700, color: C.gold, valign: 'middle', lineHeight: 1.3 } }),
      hsO, hsP, hsCorner, legend,
      t({ id: 'pyth-ext19-note', name: '坐标系说明', x: 28, y: 530, width: 744, height: 44, text: '把港口 O 看作原点 (0, 0)，终点 P 的坐标就是 (6, 8)：距离 OP = √(6² + 8²) = 10。', style: { fontSize: 18, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4 } }),
    ],
    { id: 'pyth-ext19-left', name: '海图航线卡片', x: 120, y: 240, width: 800, height: 590 },
  );

  const quizNode = quiz({
    id: 'pyth-ext19-quiz', name: '航海定位选择题', x: 960, y: 240, width: 840, height: 540,
    prefix: '生活测量 · 坐标距离', question: '船从港口 O 向东航行 6 海里，再向北航行 8 海里到达 P。它离港口多少海里？',
    options: [
      { id: 'pyth-ext19-opt-1', text: '10 海里', correct: true },
      { id: 'pyth-ext19-opt-2', text: '14 海里', correct: false },
      { id: 'pyth-ext19-opt-3', text: '12 海里', correct: false },
      { id: 'pyth-ext19-opt-4', text: '9 海里', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'pyth_q_sea',
    correctText: '答对了！OP = √(6² + 8²) = 10 海里。', wrongText: '再想想：6 和 8 是两条直角边，OP 是斜边。',
    explanation: 'OP 是直角边 6 和 8 的斜边：√(6² + 8²) = √100 = 10 海里。14 是直接把 6 和 8 相加，忽略了直角。',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: '#FBF6EC', optionHoverBg: '#F3EAD9', accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 25, radius: 22 },
    shadow: cardShadow,
  });

  const resultBar = group(
    [
      shape('roundRect', { id: 'pyth-ext19-result-bg', name: '坐标解法底板', x: 0, y: 0, width: 840, height: 76, radius: 16, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 1.5 } }),
      icon({ id: 'pyth-ext19-result-icon', name: '坐标解法图标', x: 16, y: 22, width: 32, height: 32, icon: 'globe', color: '#A8720E', strokeWidth: 2.2 }),
      t({ id: 'pyth-ext19-result-text', name: '坐标解法动态文本', x: 58, y: 8, width: 766, height: 60, text: "{{pyth_q_sea == 'correct' ? '答对了！O(0, 0)、P(6, 8)，两点距离 OP = √(6² + 8²) = 10 海里。' : (pyth_q_sea == 'wrong' ? '再想想：6 和 8 是两条直角边，OP 是斜边，应算 √(6² + 8²)。' : '提示：把港口放在原点 O(0, 0)，终点 P 的坐标就是 (6, 8)。')}}", style: { fontSize: 19, fontWeight: 600, color: '#5B430B', valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ext19-result', name: '坐标距离结果提示条', x: 960, y: 792, width: 840, height: 76 },
  );

  interact(p, 'pageEnter', [act.setVar('pyth_q_sea', '0')]);

  const back = softBtn({ id: 'pyth-ext19-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const cta = ctaBtn('pyth-ext19-cta', '下一站 · 限时闯关', 384, 380);
  interact(cta, 'click', [act.goto('pyth-ext20-unlock')]);
  const reset = softBtn({ id: 'pyth-ext19-reset', label: '重做本题', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重做本题按钮' });
  interact(reset, 'click', [act.setVar('pyth_q_sea', '0'), act.resetPage()]);
  const hint = t({ id: 'pyth-ext19-hint', name: '操作提示', x: 784, y: 922, width: 700, height: 36, text: '点海图上的三个热点看航线，再完成右侧选择题。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, leftCard, quizNode, resultBar, back, cta, reset, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(leftCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(hsO, 'bounceIn', { startMode: 'delay', delay: 340, duration: 480 });
  animate(hsP, 'bounceIn', { startMode: 'delay', delay: 400, duration: 480 });
  animate(hsCorner, 'bounceIn', { startMode: 'delay', delay: 460, duration: 480 });
  animate(resultBar, 'riseIn', { startMode: 'delay', delay: 520, duration: 520 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(leftCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(hsP, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '先看海图：船从港口 O 出发向东航行 6 海里到达拐点，再向北航行 8 海里到达 P。请学生指出图中哪个角是直角（向东与向北方向互相垂直，拐点处是直角），从而 OA = 6、AP = 8 是两条直角边，OP 是斜边。请学生口算：OP² = 6² + 8² = 36 + 64 = 100，OP = 10 海里。点击海图上的「港口 O」「终点 P」「直角拐点」三个热点核对；右侧「航线读数」小卡片也给出读数。再请学生完成右侧选择题，提醒 6 + 8 = 14 是常见错误，因为斜边必须用平方和开方。最后把港口看作原点 O(0, 0)，终点 P 的坐标就是 (6, 8)，两点间距离公式在直角三角形里就是勾股定理。',
    goal: '能在航海与平面直角坐标系情境中识别直角三角形，用勾股定理求两点距离，并建立「坐标距离」的初步认识。',
    points: [
      '向东与向北的航线互相垂直，6 和 8 是两条直角边，离港距离 OP 是斜边：√(6² + 8²) = 10 海里。',
      '把港口放在原点 O(0, 0)，终点 P 的坐标为 (6, 8)，OP 就是两点间的距离。',
      '选择题结果写入变量 pyth_q_sea，下方提示条随「correct / wrong / 未作答」动态变化。',
      '热点分别标出港口 O、终点 P 与直角拐点，帮助识别直角边与斜边。',
    ],
    question: '船从港口向东 6 海里、向北 8 海里，离港口 14 海里吗？为什么？',
    answer: '不是。向东和向北两条航线互相垂直，离港距离是斜边：√(6² + 8²) = √100 = 10 海里；14 是把两条直角边直接相加。',
    operation: '点击海图上的「港口 O」「终点 P」「直角拐点」三个热点查看说明；在右侧选择题作答并观察下方提示条；点「重做本题」可清空重选。',
    transition: '海图上的 6-8-10 你算对了。下一站限时 90 秒，用 9-12-15 闯过两把锁！',
    board: 'OP = √(6² + 8²) = 10 海里；O(0, 0) → P(6, 8)',
  });
  return p;
}

// ---------------------------------------------------------------- 20 限时闯关 · 勾股解锁
function buildExt20UnlockPage(): Page {
  const p = page(
    'pyth-ext20-unlock', '限时闯关 · 勾股解锁',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'zoom', duration: 340, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext20', '20 / 30', '生活测量局 · 限时闯关', '限时闯关：90 秒内解开两道锁', { titleWidth: 1400 });
  const lead = extLead('pyth-ext20-lead', '两把锁都解开才能进入下一站：先做对选择题，再填对填空题，然后点「提交并解锁」。需要时点计时器的开始按钮，挑战 90 秒完成。');

  const steps = stepper({
    id: 'pyth-ext20-steps', name: '限时闯关步骤', x: 120, y: 220, width: 1200, height: 100,
    orientation: 'horizontal', activeIndex: 0, clickable: false, variableName: '',
    steps: [
      { id: 'pyth-ext20-step-1', title: '① 审题', desc: '找出直角边与斜边', icon: 'search' },
      { id: 'pyth-ext20-step-2', title: '② 选一选', desc: '9 和 12 的斜边', icon: 'target' },
      { id: 'pyth-ext20-step-3', title: '③ 填一填', desc: '补全 9-12-15', icon: 'edit' },
      { id: 'pyth-ext20-step-4', title: '④ 解锁', desc: '两项全对过关', icon: 'unlock' },
    ],
    style: { accent: C.vermilion, doneColor: C.teal, lineColor: '#D9CDB8', titleColor: C.ink, descColor: C.inkSoft, cardBg: C.card, borderColor: C.line, titleSize: 19, descSize: 15, radius: 15 },
    shadow: cardShadow,
  });

  const timerNode = timer({
    id: 'pyth-ext20-timer', name: '限时 90 秒倒计时', x: 1340, y: 220, width: 460, height: 128,
    mode: 'countdown', duration: 90, autoStart: false, showControls: true, finishedText: '时间到！',
    style: { color: C.ink, bg: C.card, borderColor: C.line, accent: C.vermilion, fontSize: 36, radius: 22 }, shadow: cardShadow,
  });

  const quizNode = quiz({
    id: 'pyth-ext20-quiz', name: '第 1 道锁选择题', x: 120, y: 356, width: 870, height: 540,
    prefix: '第 1 道锁 · 选择题', question: '一个直角三角形的两条直角边分别是 9 和 12，它的斜边是多少？',
    options: [
      { id: 'pyth-ext20-opt-1', text: '15', correct: true },
      { id: 'pyth-ext20-opt-2', text: '21', correct: false },
      { id: 'pyth-ext20-opt-3', text: '14', correct: false },
      { id: 'pyth-ext20-opt-4', text: '13', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'pyth_unlock_quiz',
    correctText: '第 1 道锁解开！√(9² + 12²) = 15。', wrongText: '再算算：9² + 12² = 81 + 144 = 225，开方得多少？',
    explanation: '√(9² + 12²) = √(81 + 144) = √225 = 15。9-12-15 是 3-4-5 的三倍。',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: '#FBF6EC', optionHoverBg: '#F3EAD9', accent: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 25, radius: 22 },
    shadow: cardShadow,
  });

  const fillNode = fillBlank({
    id: 'pyth-ext20-fill', name: '第 2 道锁填空题', x: 1014, y: 356, width: 786, height: 540,
    prefix: '第 2 道锁 · 填空题',
    question: '同一组勾股数：直角三角形的两条直角边是 9 和 12，斜边 c = ____。',
    blanks: [
      { id: 'pyth-ext20-blank-1', label: '斜边 c =', placeholder: '输入数字', answers: ['15'], width: 200 },
    ],
    explanation: '9² + 12² = 81 + 144 = 225，c = √225 = 15。',
    correctText: '第 2 道锁解开！9-12-15 是 3-4-5 的三倍。',
    wrongText: '再检查：斜边 c = √(9² + 12²) = √225。',
    variableName: 'pyth_unlock_fill',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, inputBg: C.cardAlt, inputBorder: '#C9B99E', focusColor: C.vermilion, accent: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });

  const success = extSuccessBanner({
    id: 'pyth-ext20-success', x: 420, y: 420, width: 1080, height: 230,
    title: '两道锁全部解开！',
    body: '9-12-15 与 15：90 秒限时闯关成功，勾股定理已为你解锁下一站。',
    button: { id: 'pyth-ext20-success-next', label: '前往勾股树', pageId: 'pyth-ext21-tree' },
  });
  const hintBar = extHintBar({ id: 'pyth-ext20-hint-bar', x: 480, y: 730, width: 960, height: 64, text: '还差一点：选择题要选对，填空题填 15 并点检查，两项都通过再点「提交并解锁」。', tone: 'amber', icon: 'info' });
  const confetti = effect({ id: 'pyth-ext20-confetti', name: '解锁成功彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.vermilion, C.gold, C.tealLight, C.onDark], count: 60, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  const unlockBtn = btn({
    id: 'pyth-ext20-unlock-btn', name: '提交并解锁按钮', x: 380, y: 904, width: 340, height: 68, label: '提交并解锁', icon: 'unlock', iconPosition: 'left', hoverEffect: 'lift',
    style: { background: C.vermilion, hoverBackground: '#EF6E47', textColor: '#FFFFFF', fontSize: 25, fontWeight: 700, radius: 34, borderColor: C.vermilion, borderWidth: 0, paddingX: 26 },
  });
  interact(unlockBtn, 'click', [
    act.branch(when('pyth_unlock_quiz', 'eq', 'correct'), [
      act.branch(when('pyth_unlock_fill', 'eq', '1'), [
        act.setVar('pyth_unlock_ok', '1'),
        act.show('pyth-ext20-success', 'pop'),
        act.show('pyth-ext20-confetti', 'none'),
        act.hide('pyth-ext20-hint-bar', 'fade'),
        act.audio('asset-chime', false),
      ], [
        act.hide('pyth-ext20-success', 'fade'),
        act.show('pyth-ext20-hint-bar', 'rise'),
      ]),
    ], [
      act.hide('pyth-ext20-success', 'fade'),
      act.show('pyth-ext20-hint-bar', 'rise'),
    ]),
  ]);

  const back = softBtn({ id: 'pyth-ext20-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const reset = softBtn({ id: 'pyth-ext20-reset', label: '重置闯关', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重置闯关按钮' });
  interact(reset, 'click', [
    act.setVar('pyth_unlock_quiz', '0'),
    act.setVar('pyth_unlock_fill', '0'),
    act.setVar('pyth_unlock_ok', '0'),
    act.resetPage(),
  ]);
  const hint = t({ id: 'pyth-ext20-hint', name: '操作提示', x: 752, y: 922, width: 770, height: 36, text: '两道题都通过后点「提交并解锁」，成功后由弹窗按钮进入勾股树。', style: { fontSize: 19, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  interact(p, 'pageEnter', [
    act.setVar('pyth_unlock_quiz', '0'),
    act.setVar('pyth_unlock_fill', '0'),
    act.setVar('pyth_unlock_ok', '0'),
    act.hide('pyth-ext20-success', 'fade'),
    act.hide('pyth-ext20-hint-bar', 'fade'),
    act.hide('pyth-ext20-confetti', 'fade'),
  ]);

  add(p, kick, num, title, lead, steps, timerNode, quizNode, fillNode, success, hintBar, confetti, unlockBtn, back, reset, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(steps, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 560 });
  animate(timerNode, 'slideInRight', { startMode: 'delay', delay: 200, duration: 560 });
  animate(quizNode, 'riseIn', { startMode: 'delay', delay: 260, duration: 580 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 320, duration: 580 });
  animate(unlockBtn, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 660, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(unlockBtn, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '宣布规则：这是 90 秒限时闯关，有两把锁。第 1 把锁是选择题：直角边 9 和 12，斜边是多少？9² + 12² = 81 + 144 = 225，√225 = 15，选 15（不是 9 + 12 = 21）。第 2 把锁是填空题：把 9-12-15 补完整，斜边填 15，点填空题的检查按钮。请学生可以先点右上角计时器的开始按钮进行限时挑战，也可以不限时仔细作答。两项都通过后，点击底部「提交并解锁」：页面用嵌套分支判断选择题变量 pyth_unlock_quiz 是否为 correct、填空题变量 pyth_unlock_fill 是否为 1；都通过就弹出成功横幅并撒彩带，点成功横幅上的「前往勾股树」进入下一站；只要有一项没通过，就弹出提示条。点「重置闯关」可把三个变量清零并重来。',
    goal: '在限时压力下同时完成「求斜边」的选择题与填空题，体验用变量与条件分支判定通关的逻辑。',
    points: [
      '9-12-15 是 3-4-5 的三倍：√(9² + 12²) = √225 = 15；9 + 12 = 21 是错误选项。',
      '选择题写入 pyth_unlock_quiz，填空题写入 pyth_unlock_fill；点「提交并解锁」用嵌套条件分支判定两把锁是否都解开。',
      '两项都通过时显示成功横幅、彩带与提示音；任一未通过则显示提示条，不出现成功横幅。',
      '计时器为 90 秒倒计时，开始与暂停由学生控制；「重置闯关」会把三个变量清零并重建本页。',
    ],
    question: '为什么斜边是 15，而不是 9 + 12 = 21？',
    answer: '两条直角边要先平方再相加：9² + 12² = 81 + 144 = 225，再开平方得 15；直接相加 21 比斜边大，不符合勾股定理。',
    operation: '在左侧选择题点选答案；在右侧填空题输入 15 并点检查；两项都通过后点「提交并解锁」；成功后点横幅上的「前往勾股树」；可点计时器开始 90 秒倒计时，「重置闯关」清零重来。',
    transition: '限时闯关解锁成功！下一站不考试，去看一棵会生长的分形树——勾股树。',
    board: '9-12-15：√(9² + 12²) = √225 = 15',
  });
  return p;
}

// ---------------------------------------------------------------- 21 勾股树 · 分形之美
interface TreeSquare { cx: number; cy: number; size: number; rotation: number; }
interface TreeSeg { x: number; y: number; length: number; rotation: number; }

/** 按勾股树规则递归生成第 1–3 层正方形与三角形边（图形坐标相对卡片左上角） */
function pythagorasTreeLevelGroups(prefix: string, originX: number, originY: number): GroupNode[] {
  const levels: { squares: TreeSquare[]; segs: TreeSeg[] }[] = [
    { squares: [], segs: [] },
    { squares: [], segs: [] },
    { squares: [], segs: [] },
  ];
  const round = (n: number): number => Math.round(n * 100) / 100;
  const addSquare = (level: number, ax: number, ay: number, bx: number, by: number, size: number): void => {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    levels[level - 1].squares.push({
      cx: round((ax + bx) / 2 + nx * size / 2),
      cy: round((ay + by) / 2 + ny * size / 2),
      size: round(size),
      rotation: round(Math.atan2(dy, dx) * 180 / Math.PI),
    });
  };
  const addSeg = (level: number, ax: number, ay: number, bx: number, by: number): void => {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    levels[level - 1].segs.push({
      x: round((ax + bx) / 2 - len / 2),
      y: round((ay + by) / 2 - 7),
      length: round(len),
      rotation: round(Math.atan2(dy, dx) * 180 / Math.PI),
    });
  };
  const grow = (ax: number, ay: number, bx: number, by: number, size: number, level: number): void => {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const apexX = (ax + bx) / 2 - nx * size / 2;
    const apexY = (ay + by) / 2 - ny * size / 2;
    addSeg(level, ax, ay, apexX, apexY);
    addSeg(level, apexX, apexY, bx, by);
    const childSize = size / Math.SQRT2;
    addSquare(level, apexX, apexY, ax, ay, childSize);
    addSquare(level, bx, by, apexX, apexY, childSize);
    if (level >= 3) return;
    const leftDx = ax - apexX;
    const leftDy = ay - apexY;
    const leftLen = Math.hypot(leftDx, leftDy) || 1;
    const leftNx = -leftDy / leftLen;
    const leftNy = leftDx / leftLen;
    grow(ax + leftNx * childSize, ay + leftNy * childSize, apexX + leftNx * childSize, apexY + leftNy * childSize, childSize, level + 1);
    const rightDx = apexX - bx;
    const rightDy = apexY - by;
    const rightLen = Math.hypot(rightDx, rightDy) || 1;
    const rightNx = -rightDy / rightLen;
    const rightNy = rightDx / rightLen;
    grow(apexX + rightNx * childSize, apexY + rightNy * childSize, bx + rightNx * childSize, by + rightNy * childSize, childSize, level + 1);
  };
  grow(320, 450, 440, 450, 120, 1);

  const fills = ['#8FD4CB', '#F3CE7F', '#F0A48A'];
  return levels.map((lv, i) => {
    const children: SceneNode[] = [];
    lv.segs.forEach((seg, idx) => {
      children.push(shape('line', {
        id: `${prefix}-l${i + 1}-seg-${idx + 1}`, name: '勾股树三角形边', x: seg.x, y: seg.y, width: seg.length, height: 14, rotation: seg.rotation,
        fill: { type: 'none' }, stroke: { color: '#8A6A3E', width: 3, opacity: 1 },
      }));
    });
    lv.squares.forEach((sq, idx) => {
      children.push(shape('rect', {
        id: `${prefix}-l${i + 1}-sq-${idx + 1}`, name: '勾股树正方形', x: round(sq.cx - sq.size / 2), y: round(sq.cy - sq.size / 2), width: sq.size, height: sq.size, rotation: sq.rotation,
        fill: { type: 'solid', color: fills[i] }, stroke: { color: '#FFFFFF', width: 2, opacity: 0.9 },
      }));
    });
    return group(children, { id: `${prefix}-level-${i + 1}`, name: `勾股树第 ${i + 1} 层（初始隐藏）`, x: originX, y: originY, width: 760, height: 620, visible: false });
  });
}

function buildExt21TreePage(): Page {
  const p = page(
    'pyth-ext21-tree', '勾股树 · 分形之美',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'blinds', duration: 380, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext21', '21 / 30', '生活测量局 · 勾股树与分形之美', '勾股树：在三条边上各画一个正方形', { titleWidth: 1500 });
  const lead = extLead('pyth-ext21-lead', '在直角三角形的三条边上各画一个正方形，再在斜边正方形上重复——点「让它长一层」，看勾股树一层层长出来。');

  const cardBg = shape('roundRect', { id: 'pyth-ext21-card-bg', name: '勾股树展示板底板', x: 120, y: 240, width: 760, height: 620, radius: 30, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2.5 }, shadow: cardShadow });
  const cardTitle = t({ id: 'pyth-ext21-card-title', name: '勾股树展示板标题', x: 150, y: 258, width: 700, height: 44, text: '种子正方形 + 逐层生长', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } });
  const ruleText1 = t({ id: 'pyth-ext21-rule-1', name: '面积守恒规则', x: 150, y: 302, width: 700, height: 38, text: '斜边正方形的面积 = 两条直角边上正方形面积之和', style: { fontSize: 20, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.35 } });
  const ruleText2 = t({ id: 'pyth-ext21-rule-2', name: '生长规则说明', x: 150, y: 342, width: 700, height: 34, text: '每长一层，新正方形的数量翻倍，但面积之和保持不变。', style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.35 } });

  const rootSquare = shape('rect', { id: 'pyth-ext21-root', name: '种子正方形 c²', x: 320, y: 450, width: 120, height: 120, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: '#D9A441', width: 3 } });
  const rootLabel = t({ id: 'pyth-ext21-root-label', name: '种子正方形标注', x: 320, y: 490, width: 120, height: 40, text: 'c²', style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 800, color: '#8A6414', align: 'center', valign: 'middle', lineHeight: 1.3 } });
  const baseGroup = group([rootSquare, rootLabel], { id: 'pyth-ext21-base', name: '勾股树 · 种子正方形', x: 120, y: 240, width: 760, height: 620 });
  const levelGroups = pythagorasTreeLevelGroups('pyth-ext21', 120, 240);
  const bottomNote = t({ id: 'pyth-ext21-bottom-note', name: '勾股树图注', x: 150, y: 818, width: 700, height: 32, text: '左图：从 1 个种子正方形开始，逐层长出的勾股树（每层面积守恒）。', style: { fontSize: 18, fontWeight: 500, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3 } });
  const fireflies = effect({ id: 'pyth-ext21-fireflies', name: '长满三层萤火光效', x: 120, y: 240, width: 760, height: 620, kind: 'fireflies', colors: ['#F6C453', '#7ED6CB', '#FFFFFF'], count: 22, speed: 0.7, size: 0.9, loop: false, autoPlay: false });
  fireflies.visible = false;

  const levelText = t({
    id: 'pyth-ext21-level-text', name: '生长层数动态文本', x: 24, y: 142, width: 560, height: 42,
    text: "{{pyth_tree_level == '0' ? '第 0 层：只有种子正方形' : (pyth_tree_level == '1' ? '第 1 层：新长出 2 个正方形' : (pyth_tree_level == '2' ? '第 2 层：新长出 4 个正方形' : '第 3 层：新长出 8 个正方形，长满啦！'))}}",
    style: { fontSize: 23, fontWeight: 700, color: C.tealDark, valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const growBtn = softBtn({ id: 'pyth-ext21-grow', label: '让它长一层', x: 24, y: 196, width: 232, height: 54, icon: 'zap', tone: 'teal', fontSize: 21, radius: 27, name: '让它长一层按钮' });
  const resetBtn = softBtn({ id: 'pyth-ext21-reset', label: '重新生长', x: 272, y: 196, width: 180, height: 54, icon: 'refresh', tone: 'plain', fontSize: 21, radius: 27, name: '重新生长按钮' });

  const badgeIcon = icon({ id: 'pyth-ext21-badge-icon', name: '长满徽章星标', x: 12, y: 14, width: 32, height: 32, icon: 'star', color: '#A8720E', strokeWidth: 2.2 });
  const badge = group(
    [
      shape('roundRect', { id: 'pyth-ext21-badge-bg', name: '长满徽章底板', x: 0, y: 0, width: 372, height: 60, radius: 16, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: '#D9A441', width: 1.5 } }),
      badgeIcon,
      t({ id: 'pyth-ext21-badge-text', name: '长满徽章文字', x: 50, y: 8, width: 312, height: 44, text: '三层长满！分形之美达成', style: { fontSize: 19, fontWeight: 700, color: '#8A6414', valign: 'middle', lineHeight: 1.35 } }),
    ],
    { id: 'pyth-ext21-badge', name: '三层长满徽章（初始隐藏）', x: 484, y: 190, width: 372, height: 60, visible: false },
  );

  const introCard = group(
    [
      shape('roundRect', { id: 'pyth-ext21-intro-bg', name: '生长控制卡底板', x: 0, y: 0, width: 880, height: 270, radius: 24, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext21-intro-icon', name: '分形图标', x: 24, y: 20, width: 48, height: 48, icon: 'sparkles', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 13 }),
      t({ id: 'pyth-ext21-intro-title', name: '生长控制卡标题', x: 84, y: 18, width: 560, height: 44, text: '勾股树 · 分形之美', style: { fontSize: 27, fontWeight: 800, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext21-intro-body', name: '分形说明', x: 24, y: 76, width: 836, height: 60, text: '每个等腰直角三角形都向外长出两个正方形：两条直角边上正方形面积之和，正好等于斜边正方形的面积。', style: { fontSize: 19, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true } }),
      levelText, growBtn, resetBtn, badge,
    ],
    { id: 'pyth-ext21-intro', name: '勾股树生长控制卡', x: 920, y: 240, width: 880, height: 270 },
  );

  const fractalTabs = tabs({
    id: 'pyth-ext21-tabs', name: '分形知识标签页', x: 920, y: 526, width: 880, height: 330, layout: 'top', activeIndex: 0,
    items: [
      { id: 'pyth-ext21-tab-1', label: '勾股树', icon: 'shapes', title: '勾股树：面积逐层守恒', body: '每个等腰直角三角形都长出两个新正方形，两条直角边上正方形面积之和恰好是斜边正方形的面积：a² + b² = c²。层数越多，树冠越密。' },
      { id: 'pyth-ext21-tab-2', label: '√2 螺旋', icon: 'rotate', title: '√2 螺旋：斜边接力', body: '从边长为 1 的正方形出发，依次以斜边为直角边继续作等腰直角三角形，斜边长度依次是 √1、√2、√2、√4……串成一条像鹦鹉螺一样的螺旋线。' },
      { id: 'pyth-ext21-tab-3', label: '自然分形', icon: 'leaf', title: '自然分形：几何在生长', body: '树枝分叉、雪花晶体、海岸线都有「局部像整体」的分形特征。勾股树是最好画、最好讲的一种分形，用勾股定理就能一层层长出来。' },
    ],
    style: { accent: C.teal, cardBg: C.card, cardBorder: C.line, tabBg: '#EFE6D4', activeTabColor: C.tealDark, tabColor: C.inkSoft, titleColor: C.ink, bodyColor: C.inkSoft, tabRadius: 12, cardRadius: 22, fontSize: 20, titleSize: 25, tabSize: 20 },
    shadow: cardShadow,
  });

  interact(growBtn, 'click', [
    act.branch(when('pyth_tree_level', 'lt', '3'), [
      act.branch(when('pyth_tree_level', 'lt', '1'), [
        act.show('pyth-ext21-level-1', 'pop'),
        act.addVar('pyth_tree_level', '1'),
      ], [
        act.branch(when('pyth_tree_level', 'lt', '2'), [
          act.show('pyth-ext21-level-2', 'pop'),
          act.addVar('pyth_tree_level', '1'),
        ], [
          act.show('pyth-ext21-level-3', 'pop'),
          act.addVar('pyth_tree_level', '1'),
          act.show('pyth-ext21-fireflies', 'none'),
          act.show('pyth-ext21-badge', 'pop'),
          act.audio('asset-chime', false),
        ]),
      ]),
    ], [
      act.show('pyth-ext21-badge', 'pop'),
      act.show('pyth-ext21-fireflies', 'none'),
    ]),
  ]);
  interact(resetBtn, 'click', [act.setVar('pyth_tree_level', '0'), act.resetPage()]);
  interact(p, 'pageEnter', [
    act.setVar('pyth_tree_level', '0'),
    act.hide('pyth-ext21-badge', 'fade'),
    act.hide('pyth-ext21-fireflies', 'fade'),
  ]);

  const back = softBtn({ id: 'pyth-ext21-back', label: '回到章节页', x: 120, y: 908, width: 250, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const cta = ctaBtn('pyth-ext21-cta', '下一站 · 错题门诊', 386, 380);
  interact(cta, 'click', [act.goto('pyth-ext22-clinic')]);
  const hint = t({ id: 'pyth-ext21-hint', name: '操作提示', x: 790, y: 922, width: 740, height: 36, text: '点击「让它长一层」最多长三层；再切换下方标签页看 √2 螺旋与自然分形。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, cardBg, cardTitle, ruleText1, ruleText2, baseGroup, ...levelGroups, bottomNote, fireflies, introCard, fractalTabs, back, cta, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(cardBg, 'zoomIn', { startMode: 'delay', delay: 180, duration: 560 });
  animate(baseGroup, 'zoomIn', { startMode: 'delay', delay: 220, duration: 560 });
  animate(cardTitle, 'riseIn', { startMode: 'delay', delay: 240, duration: 520 });
  animate(ruleText1, 'fadeIn', { startMode: 'delay', delay: 280, duration: 460 });
  animate(ruleText2, 'fadeIn', { startMode: 'delay', delay: 320, duration: 460 });
  animate(bottomNote, 'fadeIn', { startMode: 'delay', delay: 380, duration: 460 });
  animate(introCard, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(fractalTabs, 'slideInRight', { startMode: 'delay', delay: 320, duration: 600 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(introCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(rootSquare, 'breathe', { startMode: 'delay', delay: 900, duration: 2800 });

  richNotes(p, {
    minutes: 2,
    script: '先看左图：只有一个金色的「种子正方形 c²」。点击右侧「让它长一层」：按钮用嵌套条件分支判断变量 pyth_tree_level——小于 1 时显示第 1 层，小于 2 时显示第 2 层，再点一次显示第 3 层，每次只把层数加 1。请学生观察：每长一层，新长出的正方形数量翻倍（2 个、4 个、8 个），动态文本「第 n 层」同步更新；但无论哪一层，新长出的小正方形面积之和都等于上一层的面积——这正是 a² + b² = c²。长满三层时出现萤火光效与「三层长满」徽章。最后切换下方标签页，看看 √2 螺旋和自然中的分形；点「重新生长」把层数归零重新开始。',
    goal: '在勾股树的逐层生长中体会 a² + b² = c² 的面积守恒，感受分形「局部与整体相似」的美。',
    points: [
      '勾股树规则：在直角三角形两条直角边上各作正方形，其面积之和等于斜边上正方形的面积。',
      '每点一次「让它长一层」，变量 pyth_tree_level 加 1，依次显示第 1、2、3 层（2、4、8 个新正方形）。',
      '长满三层触发萤火光效与「三层长满」徽章；动态文本「第 n 层」与按钮分支判定同步。',
      '标签页补充 √2 螺旋与自然分形两个例子；「重新生长」把 pyth_tree_level 设回 0 并重建本页。',
    ],
    question: '每长一层，正方形个数翻倍，为什么新正方形的面积之和始终不变？',
    answer: '因为每个新三角形都是等腰直角三角形，它的两条直角边正好是上一层正方形的边按 1/√2 缩小；两个新正方形面积之和等于上一层那一个正方形的面积，一层层往下都守恒。',
    operation: '连续点击「让它长一层」观察第 1、2、3 层逐层出现，直到弹出「三层长满」徽章；点击下方「勾股树 / √2 螺旋 / 自然分形」标签页切换知识；点「重新生长」复位。',
    transition: '分形很美，做题也要细心。下一站去错题门诊：把步骤排对，再看三个最容易踩的坑。',
    board: '每层新正方形面积之和 = 上一层正方形面积（a² + b² = c²）',
  });
  return p;
}

// ---------------------------------------------------------------- 22 错题门诊 · 解题四步
function buildExt22ClinicPage(): Page {
  const p = page(
    'pyth-ext22-clinic', '错题门诊 · 解题四步',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 158 },
    { type: 'slideDown', duration: 320, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext22', '22 / 30', '生活测量局 · 错题门诊', '错题门诊：勾股定理解题四步法', { titleWidth: 1460 });
  const lead = extLead('pyth-ext22-lead', '拿到题目先别急着算：把四步解题顺序排对，再翻开三张「门诊卡」，看看最容易犯的三个错误和处方。');

  const sortNode = sortable({
    id: 'pyth-ext22-sort', name: '勾股定理解题四步排序', x: 120, y: 240, width: 640, height: 560,
    prompt: '把勾股定理解题步骤排成正确顺序（拖动卡片）',
    items: [
      { id: 'pyth-ext22-s1', text: '辨认直角，找出斜边（直角所对的边）' },
      { id: 'pyth-ext22-s2', text: '写出勾股定理：a² + b² = c²' },
      { id: 'pyth-ext22-s3', text: '代入已知数据，缺谁就设谁为 x' },
      { id: 'pyth-ext22-s4', text: '解方程并检验，最后写答' },
    ],
    correctOrder: ['pyth-ext22-s1', 'pyth-ext22-s2', 'pyth-ext22-s3', 'pyth-ext22-s4'],
    orientation: 'vertical', shuffle: true, variableName: 'pyth_clinic_sort',
    explanation: '四步法：先辨认直角并找出斜边，再写出 a² + b² = c²，接着代入数据（缺谁设 x），最后解方程、检验并写答。',
    correctText: '步骤排序正确！按四步法做，勾股题不容易错。',
    wrongText: '顺序还不对：第一步一定是先辨认直角、找出斜边。',
    style: { promptColor: C.ink, itemBg: C.card, itemBorder: C.line, itemTextColor: '#2B3750', activeBg: '#FDF1D2', activeBorder: '#D9A441', correctColor: '#1F9D6B', wrongColor: '#D9483B', accent: C.vermilion, fontSize: 19, radius: 15 },
    shadow: cardShadow,
  });

  const flipSpecs = [
    {
      key: 1, accent: C.vermilion,
      front: { title: '错题 1：把直角边当成斜边', body: '已知直角边 3、4，斜边写成 3 + 4 = 7？错在哪？' },
      back: { title: '处方：先找直角所对的边', body: '斜边 c = √(3² + 4²) = 5；a + b = 7 比斜边还长，不可能是斜边。' },
    },
    {
      key: 2, accent: '#C8920F',
      front: { title: '错题 2：把两条直角边直接相加', body: '求斜边时用 a + b 代替 √(a² + b²)，结果偏大。' },
      back: { title: '处方：先平方求和，再开方', body: 'c = √(6² + 8²) = √100 = 10，不是 6 + 8 = 14。' },
    },
    {
      key: 3, accent: C.teal,
      front: { title: '错题 3：忘记开方，把 c² 当 c', body: '算出 9² + 12² = 225 就直接写斜边 225？' },
      back: { title: '处方：平方和之后记得开方', body: 'c² = 225，斜边 c = √225 = 15，记得取正平方根。' },
    },
  ];
  const flips = flipSpecs.map((spec, index) => flip({
    id: `pyth-ext22-flip-${spec.key}`, name: `翻转卡片 · 错题 ${spec.key}`, x: 800, y: 240 + index * 188, width: 1000, height: 172, radius: 20, titleSize: 22, bodySize: 18, shadow: cardShadow,
    front: { title: spec.front.title, body: spec.front.body, background: C.card, color: C.ink, accent: spec.accent },
    back: { title: spec.back.title, body: spec.back.body, background: C.ink, color: C.onDark, accent: C.gold },
  }));

  const dynCard = group(
    [
      shape('roundRect', { id: 'pyth-ext22-dyn-bg', name: '排序结果提示底板', x: 0, y: 0, width: 1000, height: 80, radius: 16, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 1.5 } }),
      icon({ id: 'pyth-ext22-dyn-icon', name: '排序结果提示图标', x: 18, y: 22, width: 36, height: 36, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2 }),
      t({ id: 'pyth-ext22-dyn-text', name: '排序结果动态文本', x: 66, y: 6, width: 916, height: 68, text: "{{pyth_clinic_sort == '1' ? '步骤排序正确！四步法：辨直角 → 写公式 → 代数据 → 检验写答。' : '提示：先确认哪条边是斜边，再写公式，最后代入求解；三张门诊卡记得逐张翻面看处方。'}}", style: { fontSize: 20, fontWeight: 600, color: '#5B430B', valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ext22-dyn', name: '错题门诊排序结果提示', x: 800, y: 808, width: 1000, height: 80 },
  );

  interact(p, 'pageEnter', [act.setVar('pyth_clinic_sort', '0')]);

  const back = softBtn({ id: 'pyth-ext22-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext16-chapter')]);
  const cta = ctaBtn('pyth-ext22-cta', '进入第 6 章 · 思维挑战营', 384, 450);
  interact(cta, 'click', [act.goto('pyth-ext23-chapter')]);
  const reset = softBtn({ id: 'pyth-ext22-reset', label: '重新排序', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重新排序按钮' });
  interact(reset, 'click', [act.setVar('pyth_clinic_sort', '0'), act.resetPage()]);
  const hint = t({ id: 'pyth-ext22-hint', name: '操作提示', x: 850, y: 922, width: 670, height: 36, text: '拖动左侧四张步骤卡排序并点检查；逐张点击右侧门诊卡翻面看处方。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, sortNode, ...flips, dynCard, back, cta, reset, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(sortNode, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  flips.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 260 + i * 60, duration: 560 }));
  animate(dynCard, 'fadeIn', { startMode: 'delay', delay: 480, duration: 480 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(flips[0], 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(sortNode, 'hoverLift', { startMode: 'delay', delay: 0 });

  richNotes(p, {
    minutes: 2,
    script: '先给学生 30 秒：把左侧四张解题步骤卡片排成你认为正确的顺序，再点「检查」。正确顺序是：辨认直角、找出斜边 → 写出勾股定理 a² + b² = c² → 代入已知数据（缺谁设 x）→ 解方程、检验并写答。排序正确后下方提示条变为「步骤排序正确」。接着逐张点击右侧三张「门诊卡」翻面看处方：错题 1 把直角边当斜边，处方是先找直角所对的边，斜边 c = √(3² + 4²) = 5；错题 2 把两条直角边直接相加，处方是先平方求和再开方，6² + 8² = 100，c = 10；错题 3 忘记开方，把 c² = 225 当成斜边，处方是记得开平方，c = √225 = 15。最后回到第 5 章的「四步法」口诀收束，点击「进入第 6 章 · 思维挑战营」继续。',
    goal: '总结勾股定理解题四步法与三个最常见的错误，形成规范的审题与检验习惯。',
    points: [
      '解题四步：辨认直角找斜边 → 写公式 a² + b² = c² → 代入数据（缺谁设 x）→ 解方程、检验并写答。',
      '三个高频错误：把直角边当斜边、两条直角边直接相加、忘记开方把 c² 当 c；每张门诊卡翻面给好处方。',
      '排序结果写入 pyth_clinic_sort，下方提示条按排序是否全对动态变化；「重新排序」可复位。',
      '第 5 章（第 16–22 页）至此结束，下一页进入第 6 章「思维挑战营」。',
    ],
    question: '如果算出来「斜边」比已知的一条直角边还短，说明哪里出了问题？',
    answer: '说明把斜边认错了或把加减法用反了。斜边是直角所对的最长边，一定比任何一条直角边都长；先回头辨认直角，再按四步法重做。',
    operation: '拖动左侧四张步骤卡片排序并点检查；逐张点击右侧三张门诊卡翻面查看处方；点「重新排序」复位；点底部按钮进入第 6 章。',
    transition: '四步法和三个坑都记牢了，欢迎来到第 6 章「思维挑战营」——逆定理、勾股数与 3D 空间等你来战。',
    board: '四步法：辨直角 → 写公式 → 代数据 → 检验写答',
  });
  return p;
}

// ---------------------------------------------------------------- 23 章节 06：思维挑战营
function buildExt23ChapterPage(): Page {
  const p = page(
    'pyth-ext23-chapter', '章节 06 · 思维挑战营',
    { type: 'gradient', color: '#1E1B3A', color2: '#2E2A5C', angle: 150 },
    { type: 'chapter', duration: 480, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext23-kicker', '章节 06 · 思维挑战营 · CHALLENGE', C.gold);
  const num = pageNum('pyth-ext23-num', '23 / 30', true);
  const title = t({
    id: 'pyth-ext23-title', name: '页面标题', x: 120, y: 126, width: 1520, height: 84, text: '思维挑战营：逆定理、勾股数与空间想象',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });
  const lead = t({
    id: 'pyth-ext23-lead', name: '页面导语', x: 122, y: 222, width: 1560, height: 42, text: '最后一章把勾股定理反过来用、推向空间：鉴定逆定理、开动勾股数工厂、举起跨学科望远镜，再挑战折叠方程与长方体对角线。',
    style: { fontSize: 24, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4 },
  });

  const cardData = [
    { key: 1, title: '逆定理鉴定所', icon: 'shield', accent: C.tealLight, body: '三边 6、8、10 能组成直角三角形吗？5、11、12 呢？用逆定理当一回鉴定师，再完成一道选择题。', label: '进入鉴定所', pageId: 'pyth-ext24-inverse', tone: 'teal' as SoftTone },
    { key: 2, title: '勾股数工厂', icon: 'cpu', accent: C.gold, body: '拖一拖原料 m、n 两个滑块，看 2mn、m² − n²、m² + n² 怎样造出一组组勾股数，并挑战 20-21-29。', label: '开动工厂', pageId: 'pyth-ext25-triple', tone: 'gold' as SoftTone },
    { key: 3, title: '跨学科望远镜', icon: 'flask', accent: '#F3A17F', body: '物理的位移、建筑的斜梁、编程的两点距离——切换标签、翻卡片、换起点，看看勾股定理有多通用。', label: '举起望远镜', pageId: 'pyth-ext26-cross', tone: 'vermilion' as SoftTone },
  ];
  const cards = cardData.map((item, index) => {
    const id = `pyth-ext23-card-${item.key}`;
    const entry = softBtn({ id: `pyth-ext23-card-${item.key}-btn`, label: item.label, x: 30, y: 294, width: 236, height: 52, icon: 'arrowRight', iconPosition: 'right', tone: item.tone, fontSize: 20, radius: 26, name: `${item.title}入口按钮` });
    interact(entry, 'click', [act.goto(item.pageId)]);
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '挑战卡片底板', x: 0, y: 0, width: 540, height: 372, radius: 26, fill: { type: 'linear', color: '#2C2958', color2: '#232049', angle: 145, opacity: 0.95 }, stroke: { color: '#4A4683', width: 1.5 } }),
        icon({ id: `${id}-icon`, name: '挑战图标', x: 26, y: 24, width: 62, height: 62, icon: item.icon, color: item.accent, strokeWidth: 2, background: { type: 'solid', color: '#3A366E' }, radius: 17 }),
        t({ id: `${id}-num`, name: '挑战序号', x: 430, y: 30, width: 84, height: 44, text: `0${item.key}`, style: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: 700, color: '#6A66A6', align: 'right', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-title`, name: '挑战标题', x: 104, y: 30, width: 330, height: 50, text: item.title, style: { fontSize: 29, fontWeight: 700, color: C.onDark, lineHeight: 1.35, valign: 'middle', wrap: false } }),
        t({ id: `${id}-body`, name: '挑战说明', x: 26, y: 106, width: 488, height: 160, text: item.body, style: { fontSize: 20, fontWeight: 400, color: '#C9C5E4', lineHeight: 1.65, wrap: true } }),
        entry,
      ],
      { id, name: `思维挑战卡片 ${item.key} · ${item.title}`, x: 120 + index * 570, y: 292, width: 540, height: 372 },
    );
  });

  const steps = stepper({
    id: 'pyth-ext23-steps', name: '思维挑战营任务路线', x: 120, y: 680, width: 1680, height: 116,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'pyth-ext23-step-1', title: '① 逆定理', desc: '三边平方判直角', icon: 'shield' },
      { id: 'pyth-ext23-step-2', title: '② 勾股数', desc: 'm、n 造勾股数', icon: 'cpu' },
      { id: 'pyth-ext23-step-3', title: '③ 跨学科', desc: '物理建筑编程', icon: 'flask' },
      { id: 'pyth-ext23-step-4', title: '④ 折叠方程', desc: '设 x 列方程', icon: 'edit' },
      { id: 'pyth-ext23-step-5', title: '⑤ 空间对角线', desc: '勾股用两次', icon: 'blocks' },
      { id: 'pyth-ext23-step-6', title: '⑥ 记忆宫殿', desc: '点亮四间记忆房', icon: 'home' },
    ],
    style: { accent: C.gold, doneColor: C.tealLight, lineColor: '#4A4683', titleColor: C.onDark, descColor: C.onDarkMuted, cardBg: '#2C2958', borderColor: '#4A4683', titleSize: 18, descSize: 14, radius: 14 },
    shadow: { enabled: true, color: '#0B0A20', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.25 },
  });

  const decoStar = icon({ id: 'pyth-ext23-deco-star', name: '装饰星光', x: 1738, y: 806, width: 60, height: 60, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.6 });
  const decoRing = shape('ellipse', { id: 'pyth-ext23-deco-ring', name: '装饰光环', x: 66, y: 822, width: 104, height: 104, fill: { type: 'none' }, stroke: { color: C.tealLight, width: 2, opacity: 0.28 } });

  const back = softBtn({ id: 'pyth-ext23-back', label: '回到错题门诊', x: 120, y: 908, width: 280, height: 62, icon: 'arrowLeft', tone: 'plain', fontSize: 21, radius: 31, name: '回到错题门诊按钮' });
  interact(back, 'click', [act.goto('pyth-ext22-clinic')]);
  const start = btn({
    id: 'pyth-ext23-start', name: '进入逆定理鉴定所按钮', x: 420, y: 904, width: 340, height: 68, label: '进入逆定理鉴定所', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 24, fontWeight: 700, radius: 34, borderColor: C.gold, borderWidth: 0, paddingX: 24 },
  });
  interact(start, 'click', [act.goto('pyth-ext24-inverse')]);
  const hint = t({ id: 'pyth-ext23-hint', name: '操作提示', x: 790, y: 922, width: 770, height: 36, text: '点击挑战卡片或步骤条进入对应页面，也可以从「逆定理鉴定所」开始逐页挑战。', style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } });
  const nextChapter = softBtn({ id: 'pyth-ext23-review', label: '直达全课复盘', x: 1590, y: 908, width: 210, height: 62, icon: 'arrowRight', iconPosition: 'right', tone: 'gold', fontSize: 20, radius: 31, name: '直达全课复盘按钮' });
  interact(nextChapter, 'click', [act.goto('pyth-ext29-review')]);

  add(p, kick, num, title, lead, ...cards, steps, decoStar, decoRing, back, start, hint, nextChapter);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 620 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 480 });
  cards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 200 + i * 60, duration: 580 }));
  animate(steps, 'slideInLeft', { startMode: 'delay', delay: 420, duration: 600 });
  animate(back, 'zoomIn', { startMode: 'delay', delay: 560, duration: 480 });
  animate(start, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(nextChapter, 'fadeIn', { startMode: 'withPrev', delay: 60, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 600, duration: 3200 });
  animate(decoRing, 'pulseLoop', { startMode: 'delay', delay: 800, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '欢迎来到最后一章「思维挑战营」，第 23–29 页共 7 页。第 24 页在逆定理鉴定所判断三组线段能否组成直角三角形，第 25 页用滑块 m、n 在勾股数工厂里造出勾股数并挑战 20-21-29，第 26 页用跨学科望远镜看物理、建筑、编程里的勾股定理，第 27 页把折叠问题设 x 列方程，第 28 页把勾股定理用两次求长方体空间对角线，第 29 页点亮四间「记忆房」完成全课复盘。请学生说说自己最想挑战哪一关，再点击「进入逆定理鉴定所」或卡片按钮出发。',
    goal: '明确第 6 章六个挑战任务，从逆用、生成、跨学科、方程、空间多个角度拓展勾股定理。',
    points: [
      '第 23–29 页为第 6 章「思维挑战营」：逆定理鉴定、勾股数工厂、跨学科应用、折叠与方程、空间对角线、全课复盘。',
      '本章是整课的拔高：既反向判定直角（逆定理），也向空间推广（d = √(a² + b² + c²)）。',
      '第 29 页把全课 30 页收束成四间记忆房，并为第 30 页终极闯关做好铺垫。',
      '操作入口：三张挑战卡片各有跳转按钮，底部按钮可进入第 1 关或直达全课复盘，步骤条可点击切换高亮。',
    ],
    question: '「勾股定理」和「勾股定理的逆定理」有什么不同？',
    answer: '勾股定理是已知直角三角形推出 a² + b² = c²；逆定理是已知三边满足 a² + b² = c²，推出这个三角形是直角三角形。条件和结论正好反过来。',
    operation: '点击任意挑战卡片上的按钮或底部「进入逆定理鉴定所」开始；点击步骤条切换高亮查看路线；右下角「直达全课复盘」跳到第 29 页。',
    transition: '第一关：给你三条边，你能快速判断它是不是直角三角形吗？记住先找最大边！',
    board: '思维挑战营：逆定理 · 勾股数 · 跨学科 · 折叠方程 · 空间对角线',
  });
  return p;
}

// ---------------------------------------------------------------- 24 逆定理鉴定所
function buildExt24InversePage(): Page {
  const p = page(
    'pyth-ext24-inverse', '逆定理鉴定所',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 158 },
    { type: 'flip', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext24', '24 / 30', '思维挑战营 · 逆定理鉴定所', '逆定理鉴定所：三边满足 a² + b² = c² 吗？', { titleWidth: 1600 });
  const lead = extLead('pyth-ext24-lead', '如果三角形三边 a、b、c 满足 a² + b² = c²（c 为最大边），它就是直角三角形。来当鉴定师，逐件破案！');

  const caseSpecs = [
    { key: 1, title: '案件 1 · 三边 6、8、10', sub: '最大边 10² = 100，另两边 6² + 8² = ?', yes: true, icon: 'target', result: '是直角三角形：10² = 100 = 6² + 8²，最大边 10 所对的角是直角。' },
    { key: 2, title: '案件 2 · 三边 5、11、12', sub: '最大边 12² = 144，另两边 5² + 11² = 25 + 121 = ?', yes: false, icon: 'shield', result: '不是直角三角形：5² + 11² = 146 ≠ 144，最大边 12 不是斜边。' },
    { key: 3, title: '案件 3 · 三边 9、12、15', sub: '最大边 15² = 225，另两边 9² + 12² = 81 + 144 = ?', yes: true, icon: 'lock', result: '是直角三角形：9² + 12² = 225 = 15²，9-12-15 是 3-4-5 的三倍。' },
  ];
  const caseNodes = caseSpecs.map((spec, index) => {
    const gid = `pyth-ext24-case-${spec.key}`;
    const rid = `pyth-ext24-result-${spec.key}`;
    const cid = `pyth-ext24-check-${spec.key}`;
    const checkBtn = softBtn({ id: cid, label: '鉴定一下', x: 420, y: 22, width: 216, height: 46, icon: 'search', tone: 'teal', fontSize: 19, radius: 23, name: `鉴定案件 ${spec.key} 按钮` });
    const result = group(
      [
        shape('roundRect', { id: `${rid}-bg`, name: '鉴定结果底板', x: 0, y: 0, width: 616, height: 82, radius: 14, fill: { type: 'solid', color: spec.yes ? '#ECFDF5' : '#FBE6DE' }, stroke: { color: spec.yes ? '#34D399' : '#E8B7A2', width: 1.5 } }),
        icon({ id: `${rid}-icon`, name: '鉴定结果图标', x: 14, y: 23, width: 36, height: 36, icon: spec.yes ? 'check' : 'close', color: spec.yes ? '#047857' : '#B5401C', strokeWidth: 2.4 }),
        t({ id: `${rid}-text`, name: '鉴定结果文字', x: 60, y: 6, width: 540, height: 70, text: spec.result, style: { fontSize: 19, fontWeight: 600, color: spec.yes ? '#065F46' : '#8C3419', valign: 'middle', lineHeight: 1.45, wrap: true } }),
      ],
      { id: rid, name: `案件 ${spec.key} 鉴定结果（初始隐藏）`, x: 22, y: 104, width: 616, height: 82, visible: false },
    );
    const detVar = `pyth_det_${spec.key}`;
    interact(checkBtn, 'click', [
      act.branch(when(detVar, 'eq', '0'), [
        act.setVar(detVar, 'yes'),
        act.addVar('pyth_detective', '1'),
        act.show(rid, 'pop'),
        act.branch(when('pyth_detective', 'gte', '3'), [
          act.show('pyth-ext24-success', 'pop'),
          act.show('pyth-ext24-confetti', 'none'),
          act.audio('asset-chime', false),
        ], []),
      ], [act.show(rid, 'pop')]),
    ]);
    return group(
      [
        shape('roundRect', { id: `${gid}-bg`, name: '案件卡片底板', x: 0, y: 0, width: 660, height: 200, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
        icon({ id: `${gid}-icon`, name: '案件图标', x: 22, y: 22, width: 48, height: 48, icon: spec.icon, color: spec.yes ? C.teal : C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: spec.yes ? '#DFF3F0' : '#FBE6DE' }, radius: 13 }),
        t({ id: `${gid}-title`, name: '案件标题', x: 86, y: 20, width: 330, height: 42, text: spec.title, style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35, wrap: false } }),
        t({ id: `${gid}-sub`, name: '案件线索', x: 86, y: 64, width: 540, height: 32, text: spec.sub, style: { fontSize: 18, fontWeight: 500, color: C.inkSoft, valign: 'middle', lineHeight: 1.35, wrap: false } }),
        checkBtn,
        result,
      ],
      { id: gid, name: `逆定理案件 ${spec.key} · ${spec.title}`, x: 120, y: 232 + index * 212, width: 660, height: 200 },
    );
  });

  const progress = t({ id: 'pyth-ext24-progress', name: '破案进度动态文本', x: 120, y: 864, width: 660, height: 32, text: '已破案 {{pyth_detective}} / 3 件（每件只计一次）', style: { fontSize: 19, fontWeight: 600, color: C.inkSoft, valign: 'middle', lineHeight: 1.35, wrap: false } });

  const quizNode = quiz({
    id: 'pyth-ext24-quiz', name: '逆定理选择题', x: 820, y: 232, width: 980, height: 560,
    prefix: '逆定理 · 快速鉴定', question: '下列三组线段中，哪一组能组成直角三角形？',
    options: [
      { id: 'pyth-ext24-opt-1', text: '6、8、10', correct: true },
      { id: 'pyth-ext24-opt-2', text: '4、5、6', correct: false },
      { id: 'pyth-ext24-opt-3', text: '2、3、4', correct: false },
      { id: 'pyth-ext24-opt-4', text: '5、6、7', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'pyth_q_inverse',
    correctText: '鉴定正确！6² + 8² = 100 = 10²。', wrongText: '再验算：把最大边平方，与另两边的平方和比一比。',
    explanation: '6² + 8² = 36 + 64 = 100 = 10²，满足 a² + b² = c²，所以 6、8、10 能组成直角三角形；4² + 5² = 41 ≠ 36，2² + 3² = 13 ≠ 16，5² + 6² = 61 ≠ 49。',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: '#FBF6EC', optionHoverBg: '#F3EAD9', accent: C.teal, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 25, radius: 22 },
    shadow: cardShadow,
  });

  const noteGroup = group(
    [
      shape('roundRect', { id: 'pyth-ext24-note-bg', name: '判定口诀底板', x: 0, y: 0, width: 980, height: 72, radius: 16, fill: { type: 'solid', color: C.note }, stroke: { color: C.noteLine, width: 1.5 } }),
      icon({ id: 'pyth-ext24-note-icon', name: '判定口诀图标', x: 16, y: 20, width: 32, height: 32, icon: 'lightbulb', color: '#A8720E', strokeWidth: 2.2 }),
      t({ id: 'pyth-ext24-note-text', name: '判定口诀文字', x: 58, y: 6, width: 906, height: 60, text: '判定口诀：先找最大边 c，再看 a² + b² 是否等于 c²；相等才是直角三角形，c 所对的角是直角。', style: { fontSize: 19, fontWeight: 600, color: '#5B430B', valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ext24-note', name: '逆定理判定口诀卡片', x: 820, y: 808, width: 980, height: 72 },
  );

  const success = extSuccessBanner({
    id: 'pyth-ext24-success', x: 420, y: 420, width: 1080, height: 210,
    title: '三件案子全部侦破！',
    body: '6-8-10 与 9-12-15 都是直角三角形，5-11-12 不是。逆定理：a² + b² = c² ⇒ 直角三角形。',
    button: { id: 'pyth-ext24-success-next', label: '去勾股数工厂', pageId: 'pyth-ext25-triple' },
  });
  const confetti = effect({ id: 'pyth-ext24-confetti', name: '破案成功彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.tealLight, C.gold, C.vermilion, C.onDark], count: 56, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  interact(p, 'pageEnter', [
    act.setVar('pyth_det_1', '0'),
    act.setVar('pyth_det_2', '0'),
    act.setVar('pyth_det_3', '0'),
    act.setVar('pyth_detective', '0'),
    act.setVar('pyth_q_inverse', '0'),
    act.hide('pyth-ext24-success', 'fade'),
    act.hide('pyth-ext24-confetti', 'fade'),
  ]);

  const back = softBtn({ id: 'pyth-ext24-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = ctaBtn('pyth-ext24-cta', '下一站 · 勾股数工厂', 384, 400);
  interact(cta, 'click', [act.goto('pyth-ext25-triple')]);
  const reset = softBtn({ id: 'pyth-ext24-reset', label: '重开鉴定所', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重开鉴定所按钮' });
  interact(reset, 'click', [
    act.setVar('pyth_det_1', '0'),
    act.setVar('pyth_det_2', '0'),
    act.setVar('pyth_det_3', '0'),
    act.setVar('pyth_detective', '0'),
    act.setVar('pyth_q_inverse', '0'),
    act.resetPage(),
  ]);
  const hint = t({ id: 'pyth-ext24-hint', name: '操作提示', x: 804, y: 922, width: 740, height: 36, text: '逐件点「鉴定一下」破案，三件全破自动弹出通关横幅。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const decoStar = icon({ id: 'pyth-ext24-deco-star', name: '装饰星光', x: 1748, y: 112, width: 52, height: 52, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.66 });

  add(p, kick, num, title, lead, ...caseNodes, progress, quizNode, noteGroup, success, confetti, back, cta, reset, hint, decoStar);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  caseNodes.forEach((node, i) => animate(node, 'slideInLeft', { startMode: 'delay', delay: 180 + i * 50, duration: 560 }));
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(noteGroup, 'riseIn', { startMode: 'delay', delay: 480, duration: 520 });
  animate(progress, 'fadeIn', { startMode: 'delay', delay: 520, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(caseNodes[0], 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 700, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '先讲清逆定理：如果三角形三边 a、b、c 满足 a² + b² = c²（c 是最大边），那么这个三角形是直角三角形，c 所对的角是直角。左侧三个案件请学生先口算再点「鉴定一下」：案件 1 三边 6、8、10，最大边 10² = 100，6² + 8² = 36 + 64 = 100，相等，是直角三角形；案件 2 三边 5、11、12，最大边 12² = 144，5² + 11² = 25 + 121 = 146 ≠ 144，不是直角三角形；案件 3 三边 9、12、15，最大边 15² = 225，9² + 12² = 81 + 144 = 225，是直角三角形（3-4-5 的三倍）。每件只计一次破案，三件全破自动弹出成功横幅并撒彩带。再请学生完成右侧选择题（6、8、10 能组成直角三角形）；下方口诀强调「先找最大边」。',
    goal: '理解并会应用勾股定理的逆定理：先找最大边，再验证两短边平方和是否等于最大边的平方。',
    points: [
      '逆定理：三角形三边 a、b、c 满足 a² + b² = c²（c 为最大边）⇔ 三角形是直角三角形。',
      '三件案件：6-8-10 是；5-11-12 不是（146 ≠ 144）；9-12-15 是（3-4-5 的三倍）。',
      '每件案件首次点击「鉴定一下」写变量 pyth_det_i 为 yes 并让 pyth_detective 加 1；三件全破自动弹出成功横幅与彩带。',
      '右侧选择题把结果写入 pyth_q_inverse；下方口诀卡提醒「先找最大边 c」。',
    ],
    question: '判断 5、11、12 能否组成直角三角形时，为什么不能拿 5 和 11 当斜边？',
    answer: '斜边是三角形中最长的边，一定是 12。所以只能验证 5² + 11² = 25 + 121 = 146 是否等于 12² = 144；146 ≠ 144，所以不是直角三角形。',
    operation: '依次点击左栏三张案件卡上的「鉴定一下」；全破后自动弹出成功横幅，点横幅上的「去勾股数工厂」继续；右侧完成选择题；点「重开鉴定所」清零重来。',
    transition: '逆定理鉴定完毕！下一站去工厂当工程师：用 m、n 两个原料造出勾股数。',
    board: '逆定理：a² + b² = c²（c 为最大边）⇔ 直角三角形',
  });
  return p;
}

// ---------------------------------------------------------------- 25 勾股数工厂
function buildExt25TriplePage(): Page {
  const p = page(
    'pyth-ext25-triple', '勾股数工厂',
    { type: 'gradient', color: '#F7F2E6', color2: '#EEE4CF', angle: 158 },
    { type: 'push', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext25', '25 / 30', '思维挑战营 · 勾股数工厂', '勾股数工厂：用 m、n 造出勾股数', { titleWidth: 1500 });
  const lead = extLead('pyth-ext25-lead', '勾股数工厂的配方：取 m > n > 0，三边 2mn、m² − n²、m² + n² 一定构成勾股数。拖一拖滑块，看工厂实时出货。');

  const consoleIcon = icon({ id: 'pyth-ext25-console-icon', name: '工厂控制台图标', x: 26, y: 22, width: 50, height: 50, icon: 'cpu', color: C.goldDark, strokeWidth: 2.1, background: { type: 'solid', color: '#FDF1D2' }, radius: 14 });
  const sliderM = slider({
    id: 'pyth-ext25-slider-m', name: '原料 m 滑块', x: 30, y: 84, width: 840, height: 90,
    label: '原料 m（取 4 ~ 8）', min: 4, max: 8, step: 1, value: 4, unit: '', decimals: 0,
    showValue: true, variableName: 'pyth_gen_m', syncFromVariable: true,
    trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 20,
  });
  const sliderN = slider({
    id: 'pyth-ext25-slider-n', name: '原料 n 滑块', x: 30, y: 176, width: 840, height: 90,
    label: '原料 n（取 1 ~ 3，且 n < m）', min: 1, max: 3, step: 1, value: 1, unit: '', decimals: 0,
    showValue: true, variableName: 'pyth_gen_n', syncFromVariable: true,
    trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 20,
  });
  const f1 = t({ id: 'pyth-ext25-f1', name: '配方一 2mn', x: 30, y: 272, width: 840, height: 44, text: '① 2mn = 2 × {{pyth_gen_m}} × {{pyth_gen_n}} = {{2 * pyth_gen_m * pyth_gen_n}}', background: { type: 'solid', color: C.cardAlt }, radius: 12, padding: 6, style: { fontSize: 22, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } });
  const f2 = t({ id: 'pyth-ext25-f2', name: '配方二 m² − n²', x: 30, y: 322, width: 840, height: 44, text: '② m² − n² = {{pyth_gen_m}}² − {{pyth_gen_n}}² = {{pyth_gen_m * pyth_gen_m - pyth_gen_n * pyth_gen_n}}', background: { type: 'solid', color: C.cardAlt }, radius: 12, padding: 6, style: { fontSize: 22, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } });
  const f3 = t({ id: 'pyth-ext25-f3', name: '配方三 m² + n²', x: 30, y: 372, width: 840, height: 44, text: '③ m² + n² = {{pyth_gen_m}}² + {{pyth_gen_n}}² = {{pyth_gen_m * pyth_gen_m + pyth_gen_n * pyth_gen_n}}', background: { type: 'solid', color: C.cardAlt }, radius: 12, padding: 6, style: { fontSize: 22, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } });
  const verifyText = t({
    id: 'pyth-ext25-verify', name: '质检验证动态文本', x: 30, y: 422, width: 840, height: 42,
    text: '验证：a² + b² = {{pow(2 * pyth_gen_m * pyth_gen_n, 2) + pow(pyth_gen_m * pyth_gen_m - pyth_gen_n * pyth_gen_n, 2)}}，c² = {{pow(pyth_gen_m * pyth_gen_m + pyth_gen_n * pyth_gen_n, 2)}}',
    style: { fontSize: 20, fontWeight: 600, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const liveText = t({ id: 'pyth-ext25-live', name: '当前原料动态文本', x: 30, y: 468, width: 840, height: 38, text: '当前原料：m = {{pyth_gen_m}}，n = {{pyth_gen_n}} → 三边 ({{2 * pyth_gen_m * pyth_gen_n}}, {{pyth_gen_m * pyth_gen_m - pyth_gen_n * pyth_gen_n}}, {{pyth_gen_m * pyth_gen_m + pyth_gen_n * pyth_gen_n}})', style: { fontSize: 19, fontWeight: 600, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } });
  const checkBtn = softBtn({ id: 'pyth-ext25-check', label: '质检并出货', x: 30, y: 514, width: 220, height: 54, icon: 'check', tone: 'teal', fontSize: 21, radius: 27, name: '质检并出货按钮' });
  const resetBtn = softBtn({ id: 'pyth-ext25-reset', label: '重置原料', x: 266, y: 514, width: 180, height: 54, icon: 'refresh', tone: 'plain', fontSize: 21, radius: 27, name: '重置原料按钮' });
  const consoleHint = t({ id: 'pyth-ext25-console-hint', name: '工厂提示', x: 464, y: 514, width: 410, height: 54, text: '提示：m = 4、n = 1 → 8-15-17；m = 5、n = 2 → 20-21-29。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.45, wrap: true } });

  const consoleCard = group(
    [
      shape('roundRect', { id: 'pyth-ext25-console-bg', name: '控制台卡片底板', x: 0, y: 0, width: 900, height: 636, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      consoleIcon,
      t({ id: 'pyth-ext25-console-title', name: '控制台标题', x: 90, y: 22, width: 600, height: 48, text: '控制台 · 原料 m 与 n', style: { fontSize: 26, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      sliderM, sliderN, f1, f2, f3, verifyText, liveText, checkBtn, resetBtn, consoleHint,
    ],
    { id: 'pyth-ext25-console', name: '勾股数工厂控制台', x: 120, y: 240, width: 900, height: 636 },
  );

  const tableNode = table({
    id: 'pyth-ext25-table', name: '勾股数工厂成品表', x: 1060, y: 240, width: 740, height: 250,
    columns: ['m', 'n', 'a = 2mn', 'b = m² − n²', 'c = m² + n²'],
    rows: [
      ['4', '1', '8', '15', '17'],
      ['4', '3', '24', '7', '25'],
      ['5', '2', '20', '21', '29'],
      ['6', '1', '12', '35', '37'],
      ['7', '2', '28', '45', '53'],
    ],
    columnWeights: [0.55, 0.55, 1.15, 1.3, 1.3],
    style: { headerBg: C.ink, headerColor: C.onDark, rowBg: C.card, altRowBg: '#F7F1E5', borderColor: C.line, borderWidth: 1, textColor: '#2B3750', fontSize: 18, headerFontSize: 18, paddingX: 12, rowHeight: 41, headerHeight: 45, radius: 18, align: 'center' },
  });

  const tripleFlip = flip({
    id: 'pyth-ext25-flip', name: '翻转卡片 · 配方验证', x: 1060, y: 510, width: 350, height: 300, radius: 22, titleSize: 21, bodySize: 17, hint: '点击翻面看验证', shadow: cardShadow,
    front: { title: '为什么这三条边能成勾股数？', body: '取 m > n > 0 试试看：两条较短边的平方和，是否等于最长边的平方？', background: C.card, color: C.ink, accent: C.vermilion },
    back: { title: '配方验证', body: 'a² + b² = 4m²n² + (m² − n²)² = (m² + n²)² = c²。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const challengeCard = group(
    [
      shape('roundRect', { id: 'pyth-ext25-challenge-bg', name: '挑战卡片底板', x: 0, y: 0, width: 370, height: 300, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext25-challenge-icon', name: '挑战图标', x: 20, y: 18, width: 46, height: 46, icon: 'target', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 12 }),
      t({ id: 'pyth-ext25-challenge-title', name: '挑战标题', x: 78, y: 16, width: 278, height: 44, text: '挑战：造出 20-21-29', style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'pyth-ext25-challenge-body', name: '挑战说明', x: 20, y: 74, width: 330, height: 62, text: '把原料调到合适的一组，再点左侧「质检并出货」：三边正好是 20、21、29。', style: { fontSize: 17, fontWeight: 400, color: C.inkSoft, lineHeight: 1.55, wrap: true } }),
      t({ id: 'pyth-ext25-challenge-dyn', name: '挑战状态动态文本', x: 20, y: 146, width: 330, height: 82, text: "{{pyth_gen_m == '5' ? (pyth_gen_n == '2' ? '原料正确！点「质检并出货」试试。' : 'm 对了，n 还要调一调。') : '继续调 m、n 两个滑块，凑出 20-21-29。'}}", style: { fontSize: 18, fontWeight: 600, color: C.tealDark, lineHeight: 1.5 } }),
      t({ id: 'pyth-ext25-challenge-foot', name: '挑战流程备注', x: 20, y: 250, width: 330, height: 36, text: '流程：调滑块 → 点质检 → 弹成功横幅与星光。', style: { fontSize: 15, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.4, wrap: false } }),
    ],
    { id: 'pyth-ext25-challenge', name: '勾股数工厂出货挑战卡', x: 1430, y: 510, width: 370, height: 300 },
  );

  const success = extSuccessBanner({
    id: 'pyth-ext25-success', x: 420, y: 420, width: 1080, height: 210,
    title: '出货成功！20-21-29 是勾股数',
    body: 'm = 5、n = 2：2mn = 20，m² − n² = 21，m² + n² = 29，20² + 21² = 29²。',
    button: { id: 'pyth-ext25-success-next', label: '去跨学科望远镜', pageId: 'pyth-ext26-cross' },
  });
  const hintBar = extHintBar({ id: 'pyth-ext25-hint-bar', x: 420, y: 700, width: 1080, height: 64, text: '还没出货：要让 2mn = 20、m² − n² = 21，说明 m = 5、n = 2；也可以先看右侧成品表找灵感。', tone: 'amber', icon: 'lightbulb' });
  const sparkles = effect({ id: 'pyth-ext25-sparkles', name: '出货成功星光', x: 120, y: 240, width: 900, height: 636, kind: 'sparkles', colors: [C.gold, C.tealLight, C.vermilion, '#FFFFFF'], count: 30, speed: 1, size: 1, loop: false, autoPlay: false });
  sparkles.visible = false;

  interact(checkBtn, 'click', [
    act.branch(when('pyth_gen_m', 'eq', '5'), [
      act.branch(when('pyth_gen_n', 'eq', '2'), [
        act.show('pyth-ext25-success', 'pop'),
        act.show('pyth-ext25-sparkles', 'none'),
        act.hide('pyth-ext25-hint-bar', 'fade'),
        act.audio('asset-chime', false),
      ], [
        act.hide('pyth-ext25-success', 'fade'),
        act.show('pyth-ext25-hint-bar', 'rise'),
      ]),
    ], [
      act.hide('pyth-ext25-success', 'fade'),
      act.show('pyth-ext25-hint-bar', 'rise'),
    ]),
  ]);
  interact(resetBtn, 'click', [act.setVar('pyth_gen_m', '4'), act.setVar('pyth_gen_n', '1'), act.resetPage()]);
  interact(p, 'pageEnter', [
    act.hide('pyth-ext25-success', 'fade'),
    act.hide('pyth-ext25-hint-bar', 'fade'),
    act.hide('pyth-ext25-sparkles', 'fade'),
  ]);

  const back = softBtn({ id: 'pyth-ext25-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = ctaBtn('pyth-ext25-cta', '下一站 · 跨学科望远镜', 384, 430);
  interact(cta, 'click', [act.goto('pyth-ext26-cross')]);
  const hint = t({ id: 'pyth-ext25-hint', name: '操作提示', x: 836, y: 922, width: 700, height: 36, text: '拖动 m、n 滑块观察三行配方，调到目标后点「质检并出货」。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, consoleCard, tableNode, tripleFlip, challengeCard, success, hintBar, sparkles, back, cta, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(consoleCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(tableNode, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(tripleFlip, 'riseIn', { startMode: 'delay', delay: 360, duration: 560 });
  animate(challengeCard, 'riseIn', { startMode: 'delay', delay: 420, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(consoleCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(tripleFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(consoleIcon, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '先看右侧成品表：m = 4、n = 1 时三边是 8、15、17；m = 4、n = 3 时是 24、7、25；m = 5、n = 2 时是 20、21、29。规律是配方三行：2mn、m² − n²、m² + n²。请学生拖动左侧两个滑块（m 取 4~8，n 取 1~3），三行配方与「验证 a² + b² = …，c² = …」动态文本会实时刷新，看到两边始终相等。接着提出挑战：调出 20-21-29。学生先想 2mn = 20 → mn = 10 → m = 5、n = 2（m > n）；调好后点「质检并出货」，页面用嵌套分支判断 m = 5 且 n = 2：成功时弹出横幅并撒星光，否则弹出提示条。最后翻一翻「配方验证」卡片：4m²n² + (m² − n²)² = (m² + n²)²；点「重置原料」回到 m = 4、n = 1。',
    goal: '了解勾股数的 m、n 生成公式，会通过公式计算与验证勾股数，并在挑战中逆向求解 m、n。',
    points: [
      '勾股数配方：m > n > 0 时，2mn、m² − n²、m² + n² 必定满足 a² + b² = c²。',
      '成品表列举 8-15-17（4,1）、7-24-25（4,3）、20-21-29（5,2）、12-35-37（6,1）、28-45-53（7,2）。',
      '挑战目标 20-21-29：由 2mn = 20 得 m = 5、n = 2；「质检并出货」用嵌套分支判断并给出横幅/提示反馈。',
      '滑块变量 pyth_gen_m、pyth_gen_n 驱动三行配方、验证等式与挑战状态动态文本。',
    ],
    question: '要造出 20-21-29，怎样快速确定 m 和 n？',
    answer: '因为 2mn = 20，所以 mn = 10；又 m > n > 0，只有 m = 5、n = 2（m = 10、n = 1 超出滑块范围，且 m² − n² = 99 不对）。',
    operation: '拖动「原料 m」「原料 n」两个滑块；调到 m = 5、n = 2 后点「质检并出货」；成功后点横幅上的「去跨学科望远镜」；点「重置原料」恢复初始 m = 4、n = 1。',
    transition: '工厂出货成功！举起望远镜看看：物理、建筑、编程里，勾股定理都在悄悄上班。',
    board: '2mn、m² − n²、m² + n²；m = 5、n = 2 → 20-21-29',
  });
  return p;
}

// ---------------------------------------------------------------- 26 跨学科望远镜
function buildExt26CrossPage(): Page {
  const p = page(
    'pyth-ext26-cross', '跨学科望远镜',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'circle', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext26', '26 / 30', '思维挑战营 · 跨学科望远镜', '跨学科望远镜：物理、建筑、编程里的勾股', { titleWidth: 1600 });
  const lead = extLead('pyth-ext26-lead', '换一副望远镜看勾股定理：物理的位移、建筑的楼梯与屋顶、编程的屏幕坐标，都在用它。');

  const subjectTabs = tabs({
    id: 'pyth-ext26-tabs', name: '跨学科知识标签页', x: 120, y: 240, width: 1040, height: 400, layout: 'top', activeIndex: 0,
    items: [
      { id: 'pyth-ext26-tab-1', label: '物理', icon: 'zap', title: '物理：位移与合力', body: '物体先向东移动 6 m，再向北移动 8 m，位移大小是 √(6² + 8²) = 10 m。\n两个互相垂直的力合成时，合力大小同样用勾股定理计算：F = √(F₁² + F₂²)。' },
      { id: 'pyth-ext26-tab-2', label: '建筑', icon: 'home', title: '建筑：楼梯与屋顶', body: '楼梯每级高 20 cm、宽 30 cm，一级斜板长 √(20² + 30²) ≈ 36.06 cm。\n人字屋顶半跨度 6 m、高 3.5 m，斜梁长 √(6² + 3.5²) ≈ 6.95 m。' },
      { id: 'pyth-ext26-tab-3', label: '编程', icon: 'cpu', title: '编程：坐标与距离', body: '游戏里判断两个角色是否碰到，常用两点距离：d = √((x₂ − x₁)² + (y₂ − y₁)²)。\n屏幕像素坐标（向右 x 增大、向下 y 增大）里，勾股定理照样成立。' },
    ],
    style: { accent: C.teal, cardBg: C.card, cardBorder: C.line, tabBg: '#EFE6D4', activeTabColor: C.tealDark, tabColor: C.inkSoft, titleColor: C.ink, bodyColor: C.inkSoft, tabRadius: 12, cardRadius: 22, fontSize: 21, titleSize: 28, tabSize: 20 },
    shadow: cardShadow,
  });

  const sameFlip = flip({
    id: 'pyth-ext26-flip', name: '翻转卡片 · 同一道题三种说法', x: 1200, y: 240, width: 600, height: 240, radius: 22, titleSize: 22, bodySize: 18, hint: '点击翻面', shadow: cardShadow,
    front: { title: '同一道题，三种说法', body: '物理说「位移大小」，建筑说「斜梁长度」，编程说「两点距离」——数学里都是斜边。', background: C.card, color: C.ink, accent: C.vermilion },
    back: { title: '工具：勾股定理', body: '只要找到互相垂直的两条直角边，斜边 c = √(a² + b²) 就能把三个学科串起来。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const roleBtnA = softBtn({ id: 'pyth-ext26-role-a', label: '起点 A(0, 0)', x: 22, y: 84, width: 210, height: 48, icon: 'target', tone: 'teal', fontSize: 19, radius: 24, name: '选择起点 A 按钮' });
  const roleBtnB = softBtn({ id: 'pyth-ext26-role-b', label: '起点 B(1, 2)', x: 250, y: 84, width: 210, height: 48, icon: 'cursor', tone: 'plain', fontSize: 19, radius: 24, name: '选择起点 B 按钮' });
  interact(roleBtnA, 'click', [act.setVar('pyth_role_point', 'a')]);
  interact(roleBtnB, 'click', [act.setVar('pyth_role_point', 'b')]);

  const distanceCard = group(
    [
      shape('roundRect', { id: 'pyth-ext26-distance-bg', name: '坐标距离卡片底板', x: 0, y: 0, width: 600, height: 280, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext26-distance-icon', name: '坐标距离图标', x: 22, y: 18, width: 44, height: 44, icon: 'cursor', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 12 }),
      t({ id: 'pyth-ext26-distance-title', name: '坐标距离卡片标题', x: 78, y: 16, width: 380, height: 44, text: '坐标距离实验', style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      roleBtnA, roleBtnB,
      t({ id: 'pyth-ext26-distance-dyn', name: '坐标距离动态文本', x: 22, y: 144, width: 556, height: 84, text: "{{pyth_role_point == 'a' ? 'A(0, 0) → P(6, 8)：Δx = 6，Δy = 8，距离 = √(6² + 8²) = 10。' : (pyth_role_point == 'b' ? 'B(1, 2) → P(7, 10)：Δx = 6，Δy = 8，距离 = √(6² + 8²) = 10，与 A 一样！' : '点上方按钮，选择起点 A 或 B，看坐标距离怎么算。')}}", style: { fontSize: 19, fontWeight: 600, color: C.tealDark, lineHeight: 1.5, wrap: true } }),
      t({ id: 'pyth-ext26-distance-foot', name: '坐标距离结论', x: 22, y: 240, width: 556, height: 30, text: '平移后 Δx、Δy 不变，距离也不变。', style: { fontSize: 16, fontWeight: 500, color: C.muted, valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext26-distance', name: '坐标距离实验卡片', x: 1200, y: 500, width: 600, height: 280 },
  );

  const miniSpecs = [
    { key: 1, title: '物理 · 位移', icon: 'zap', big: '6、8 → 10 m', desc: '先东后北，位移是斜边', bg: '#EAF7F5', stroke: '#A9DAD4', accent: C.tealDark, iconBg: '#CFEDE8' },
    { key: 2, title: '建筑 · 楼梯', icon: 'home', big: '20、30 → 36.06 cm', desc: '踏步高与宽是两条直角边', bg: '#FDF6E3', stroke: '#E6C77B', accent: '#8A6414', iconBg: '#FAE8B8' },
    { key: 3, title: '编程 · 距离', icon: 'cpu', big: 'Δx=6, Δy=8 → 10', desc: '两点距离公式就是勾股定理', bg: '#FCEDE7', stroke: '#E8B7A2', accent: '#8C3419', iconBg: '#FAD9CC' },
  ];
  const miniCards = miniSpecs.map((spec, index) => {
    const id = `pyth-ext26-mini-${spec.key}`;
    return group(
      [
        shape('roundRect', { id: `${id}-bg`, name: '学科小卡底板', x: 0, y: 0, width: 330, height: 190, radius: 22, fill: { type: 'solid', color: spec.bg }, stroke: { color: spec.stroke, width: 2 }, shadow: cardShadow }),
        icon({ id: `${id}-icon`, name: '学科小卡图标', x: 18, y: 16, width: 42, height: 42, icon: spec.icon, color: spec.accent, strokeWidth: 2.1, background: { type: 'solid', color: spec.iconBg }, radius: 12 }),
        t({ id: `${id}-title`, name: '学科小卡标题', x: 72, y: 14, width: 240, height: 42, text: spec.title, style: { fontSize: 20, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
        t({ id: `${id}-big`, name: '学科小卡算式', x: 14, y: 68, width: 302, height: 42, text: spec.big, style: { fontSize: 20, fontWeight: 800, color: spec.accent, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${id}-desc`, name: '学科小卡说明', x: 16, y: 118, width: 298, height: 56, text: spec.desc, style: { fontSize: 16, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.5, wrap: true } }),
      ],
      { id, name: `学科小卡 ${spec.key} · ${spec.title}`, x: 120 + index * 360, y: 664, width: 330, height: 190 },
    );
  });

  interact(p, 'pageEnter', [act.setVar('pyth_role_point', 'none')]);

  const back = softBtn({ id: 'pyth-ext26-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = ctaBtn('pyth-ext26-cta', '下一站 · 折叠与方程', 384, 400);
  interact(cta, 'click', [act.goto('pyth-ext27-fold')]);
  const hint = t({ id: 'pyth-ext26-hint', name: '操作提示', x: 804, y: 922, width: 740, height: 36, text: '切换左侧标签页看三个学科；再翻卡片、点起点按钮验证距离。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });
  const decoStar = icon({ id: 'pyth-ext26-deco-star', name: '装饰星光', x: 1744, y: 112, width: 52, height: 52, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.66 });

  add(p, kick, num, title, lead, subjectTabs, sameFlip, distanceCard, ...miniCards, back, cta, hint, decoStar);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(subjectTabs, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(sameFlip, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(distanceCard, 'slideInRight', { startMode: 'delay', delay: 280, duration: 600 });
  miniCards.forEach((card, i) => animate(card, 'riseIn', { startMode: 'delay', delay: 360 + i * 60, duration: 540 }));
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 700, duration: 460 });
  animate(sameFlip, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(distanceCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 700, duration: 3000 });

  richNotes(p, {
    minutes: 2,
    script: '先用左侧标签页带学生跨学科看勾股定理：物理——先向东 6 m 再向北 8 m，位移大小 √(6² + 8²) = 10 m，两个垂直力的合力同理；建筑——楼梯每级高 20 cm、宽 30 cm，斜板长 √(20² + 30²) ≈ 36.06 cm，人字屋顶半跨度 6 m、高 3.5 m，斜梁长 √(6² + 3.5²) ≈ 6.95 m；编程——两点距离 d = √((x₂ − x₁)² + (y₂ − y₁)²)，屏幕坐标里同样成立。再翻右侧「同一道题，三种说法」卡片，最后在「坐标距离实验」里点「起点 A(0, 0)」与「起点 B(1, 2)」两个按钮：A→P(6, 8) 与 B→P(7, 10) 的 Δx 都是 6、Δy 都是 8，距离都是 10，说明平移不改变距离。',
    goal: '能在物理、建筑、编程情境中识别「互相垂直的两条直角边」，用勾股定理或两点距离公式解决问题。',
    points: [
      '物理：位移与合力都是两个垂直分量的合成，大小用 √(a² + b²) 计算。',
      '建筑：楼梯斜板、屋顶斜梁都是直角三角形的斜边。',
      '编程：屏幕上两点距离 d = √((x₂ − x₁)² + (y₂ − y₁)²)，本质是勾股定理。',
      '「坐标距离实验」点击起点 A/B 切换 pyth_role_point，动态文本给出两种起点的距离，Δx、Δy 均为 6、8。',
    ],
    question: '为什么起点从 A(0, 0) 换成 B(1, 2)，到终点的距离还是 10？',
    answer: '因为终点也一起平移了：从 (6, 8) 变成 (7, 10)，横向差 Δx = 7 − 1 = 6、纵向差 Δy = 10 − 2 = 8，与原来完全相同，所以距离 √(6² + 8²) = 10 不变。',
    operation: '点击左上标签页「物理 / 建筑 / 编程」切换学科；翻动右上翻转卡；在右下坐标距离实验点「起点 A(0, 0)」或「起点 B(1, 2)」按钮，观察动态文本变化。',
    transition: '跨学科都能用！下一站难度升级：折叠一张矩形纸片，设未知数 x 列方程。',
    board: '位移 / 斜梁 / 两点距离，本质都是 c = √(a² + b²)',
  });
  return p;
}

// ---------------------------------------------------------------- 27 折叠与方程
function buildExt27FoldPage(): Page {
  const p = page(
    'pyth-ext27-fold', '折叠与方程',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'wipe', duration: 360, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext27', '27 / 30', '思维挑战营 · 折叠与方程', '折叠与方程：设未知数 x 列勾股方程', { titleWidth: 1540 });
  const lead = extLead('pyth-ext27-lead', '矩形纸片沿对角线折叠，重叠部分藏着等腰三角形与直角三角形。设 AE = x，用勾股定理列方程，就能求出线段长度。');

  const foldLineA = shape('line', { id: 'pyth-ext27-fold-a', name: '折叠边 A B′', x: 32, y: 399, width: 160, height: 14, rotation: -126.87, fill: { type: 'none' }, stroke: { color: C.vermilion, width: 4, opacity: 1 } });
  const foldLineB = shape('line', { id: 'pyth-ext27-fold-b', name: '折叠边 B′C', x: 32, y: 239, width: 320, height: 14, rotation: -36.87, fill: { type: 'none' }, stroke: { color: C.vermilion, width: 4, opacity: 1 } });
  const diagLine = shape('line', { id: 'pyth-ext27-diag', name: '折痕 AC', x: 61.12, y: 303, width: 357.77, height: 14, rotation: -63.43, fill: { type: 'none' }, stroke: { color: C.teal, width: 4, opacity: 1 } });
  const ecLine = shape('line', { id: 'pyth-ext27-ec', name: '等长线段 EC', x: 140, y: 203, width: 200, height: 14, rotation: -36.87, fill: { type: 'none' }, stroke: { color: '#D9A441', width: 5, opacity: 1 } });

  const hsE = hotspot({ id: 'pyth-ext27-hs-e', name: '热点 · 折点 E', x: 138, y: 250, width: 44, height: 44, label: '折点 E', labelColor: C.ink, labelPosition: 'left', color: C.vermilion, pulse: true, tipWidth: 330, tip: '折叠后 B′C 与 AD 交于 E。由折叠与平行可知 ∠ECA = ∠CAD，所以 AE = EC（等腰三角形）。' });
  const hsTri = hotspot({ id: 'pyth-ext27-hs-tri', name: '热点 · Rt△CDE', x: 190, y: 180, width: 44, height: 44, label: 'Rt△CDE', labelColor: C.ink, labelPosition: 'right', color: '#C8920F', pulse: true, tipWidth: 340, tip: '在 Rt△CDE 中，∠D = 90°：ED² + CD² = EC²，即 (8 − x)² + 4² = x²，解得 x = 5。' });
  const hsHyp = hotspot({ id: 'pyth-ext27-hs-hyp', name: '热点 · 折痕 AC', x: 240, y: 320, width: 44, height: 44, label: '折痕 AC', labelColor: C.ink, labelPosition: 'bottom', color: C.teal, pulse: true, tipWidth: 320, tip: '矩形对角线 AC 是折痕；折叠前后对应边相等、对应角相等，这是找出等腰三角形的关键。' });

  const foldCard = group(
    [
      shape('roundRect', { id: 'pyth-ext27-card-bg', name: '折叠示意图卡片底板', x: 0, y: 0, width: 720, height: 560, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-ext27-card-title', name: '折叠示意图标题', x: 24, y: 16, width: 600, height: 40, text: '折叠示意图（AB = 4，BC = 8）', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      shape('rect', { id: 'pyth-ext27-rect', name: '矩形 ABCD', x: 160, y: 150, width: 160, height: 320, fill: { type: 'solid', color: '#F6F0E2', opacity: 0.88 }, stroke: { color: '#B8A88C', width: 2.5 } }),
      shape('rect', { id: 'pyth-ext27-ed', name: '线段 ED', x: 157, y: 150, width: 6, height: 120, fill: { type: 'solid', color: '#D9A441' } }),
      shape('rect', { id: 'pyth-ext27-cd', name: '线段 CD', x: 160, y: 147, width: 160, height: 6, fill: { type: 'solid', color: '#D9A441' } }),
      foldLineA, foldLineB, ecLine, diagLine,
      shape('rect', { id: 'pyth-ext27-ra-h', name: '直角标记横线', x: 160, y: 166, width: 18, height: 4, fill: { type: 'solid', color: '#B88A2E' } }),
      shape('rect', { id: 'pyth-ext27-ra-v', name: '直角标记竖线', x: 174, y: 150, width: 4, height: 18, fill: { type: 'solid', color: '#B88A2E' } }),
      shape('ellipse', { id: 'pyth-ext27-dot-a', name: '点 A', x: 152, y: 462, width: 16, height: 16, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: 'pyth-ext27-dot-b', name: '点 B（折叠前）', x: 312, y: 462, width: 16, height: 16, fill: { type: 'solid', color: '#B8A88C' } }),
      shape('ellipse', { id: 'pyth-ext27-dot-c', name: '点 C', x: 312, y: 142, width: 16, height: 16, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: 'pyth-ext27-dot-d', name: '点 D', x: 152, y: 142, width: 16, height: 16, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: 'pyth-ext27-dot-e', name: '点 E', x: 152, y: 262, width: 16, height: 16, fill: { type: 'solid', color: '#C8920F' } }),
      shape('ellipse', { id: 'pyth-ext27-dot-bp', name: '点 B′', x: 56, y: 334, width: 16, height: 16, fill: { type: 'solid', color: C.vermilion } }),
      t({ id: 'pyth-ext27-label-a', name: '标注 A', x: 128, y: 476, width: 30, height: 30, text: 'A', style: { fontSize: 20, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext27-label-b', name: '标注 B', x: 332, y: 458, width: 30, height: 30, text: 'B', style: { fontSize: 20, fontWeight: 700, color: C.muted, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext27-label-c', name: '标注 C', x: 332, y: 132, width: 30, height: 30, text: 'C', style: { fontSize: 20, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext27-label-d', name: '标注 D', x: 128, y: 128, width: 30, height: 30, text: 'D', style: { fontSize: 20, fontWeight: 700, color: C.ink, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext27-label-bp', name: '标注 B′', x: 22, y: 326, width: 38, height: 30, text: 'B′', style: { fontSize: 20, fontWeight: 700, color: C.vermilion, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      t({ id: 'pyth-ext27-label-ae', name: '标注 AE = x', x: 56, y: 352, width: 96, height: 28, text: 'AE = x', style: { fontSize: 17, fontWeight: 700, color: C.vermilion, align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'pyth-ext27-label-ed', name: '标注 ED = 8 − x', x: 24, y: 196, width: 126, height: 28, text: 'ED = 8 − x', style: { fontSize: 17, fontWeight: 700, color: '#8C3419', align: 'right', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'pyth-ext27-label-cd', name: '标注 CD = 4', x: 190, y: 116, width: 100, height: 28, text: 'CD = 4', style: { fontSize: 17, fontWeight: 700, color: '#8A6414', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      hsE, hsTri, hsHyp,
      t({ id: 'pyth-ext27-caption', name: '折叠图说明', x: 24, y: 510, width: 672, height: 32, text: '沿对角线 AC 折叠，B 落到 B′，B′C 交 AD 于 E（AB = 4，BC = 8）。', style: { fontSize: 16, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext27-card', name: '矩形折叠示意图卡片', x: 120, y: 240, width: 720, height: 560 },
  );

  const steps = stepper({
    id: 'pyth-ext27-steps', name: '折叠方程四步', x: 880, y: 240, width: 920, height: 112,
    orientation: 'horizontal', activeIndex: 0, clickable: true, variableName: '',
    steps: [
      { id: 'pyth-ext27-step-1', title: '① 找等腰', desc: 'AE = EC = x', icon: 'search' },
      { id: 'pyth-ext27-step-2', title: '② 表未知', desc: 'ED = 8 − x', icon: 'edit' },
      { id: 'pyth-ext27-step-3', title: '③ 列方程', desc: '(8 − x)² + 4² = x²', icon: 'layers' },
      { id: 'pyth-ext27-step-4', title: '④ 解检验', desc: 'x = 5，ED = 3', icon: 'check' },
    ],
    style: { accent: C.vermilion, doneColor: C.teal, lineColor: '#D9CDB8', titleColor: C.ink, descColor: C.inkSoft, cardBg: C.card, borderColor: C.line, titleSize: 19, descSize: 14, radius: 15 },
    shadow: cardShadow,
  });

  const fillNode = fillBlank({
    id: 'pyth-ext27-fill', name: '折叠方程填空题', x: 880, y: 366, width: 920, height: 490,
    prefix: '折叠方程 · 填空求值',
    question: '矩形 ABCD 中 AB = 4，BC = 8。沿对角线 AC 折叠，B 落在 B′，B′C 交 AD 于 E。设 AE = x，则 EC = x，ED = 8 − x。在 Rt△CDE 中由 (8 − x)² + 4² = x² 解得 x = 5。请填空：AE = ____，ED = ____。',
    blanks: [
      { id: 'pyth-ext27-blank-1', label: 'AE =', placeholder: '填数字', answers: ['5'], width: 150 },
      { id: 'pyth-ext27-blank-2', label: 'ED =', placeholder: '填数字', answers: ['3'], width: 150 },
    ],
    explanation: '设 AE = x，则 EC = x，ED = 8 − x。在 Rt△CDE 中：(8 − x)² + 4² = x²，64 − 16x + x² + 16 = x²，80 = 16x，x = 5。所以 AE = 5，ED = 8 − 5 = 3。',
    correctText: '两空全对！AE = 5，ED = 3，Rt△CDE 是 3-4-5 直角三角形。',
    wrongText: '再检查：ED = 8 − x，方程是 (8 − x)² + 4² = x²。',
    variableName: 'pyth_q_fold',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, inputBg: C.cardAlt, inputBorder: '#C9B99E', focusColor: C.vermilion, accent: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 20, questionSize: 22, radius: 22 },
    shadow: cardShadow,
  });

  const liveText = t({
    id: 'pyth-ext27-live', name: '方程结论动态文本', x: 880, y: 862, width: 920, height: 34,
    text: "{{pyth_q_fold == '1' ? '两空全对！AE = EC = 5，ED = 3，Rt△CDE 是 3-4-5 直角三角形。' : '提示：先设 AE = x，则 EC = x，ED = 8 − x，再在 Rt△CDE 中用勾股定理列方程。'}}",
    style: { fontSize: 18, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.35, wrap: false },
  });

  interact(p, 'pageEnter', [act.setVar('pyth_q_fold', '0')]);

  const back = softBtn({ id: 'pyth-ext27-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = ctaBtn('pyth-ext27-cta', '下一站 · 空间对角线', 384, 400);
  interact(cta, 'click', [act.goto('pyth-ext28-3d')]);
  const reset = softBtn({ id: 'pyth-ext27-reset', label: '重做本题', x: 1540, y: 908, width: 260, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重做本题按钮' });
  interact(reset, 'click', [act.setVar('pyth_q_fold', '0'), act.resetPage()]);
  const hint = t({ id: 'pyth-ext27-hint', name: '操作提示', x: 804, y: 922, width: 740, height: 36, text: '点示意图上的三个热点看折叠线索，再在右侧填空求 AE 与 ED。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, foldCard, steps, fillNode, liveText, back, cta, reset, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(foldCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(steps, 'slideInRight', { startMode: 'delay', delay: 220, duration: 580 });
  animate(hsE, 'bounceIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(hsTri, 'bounceIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(hsHyp, 'bounceIn', { startMode: 'delay', delay: 440, duration: 480 });
  animate(fillNode, 'riseIn', { startMode: 'delay', delay: 280, duration: 600 });
  animate(liveText, 'fadeIn', { startMode: 'delay', delay: 520, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(reset, 'fadeIn', { startMode: 'delay', delay: 680, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 740, duration: 460 });
  animate(foldCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(hsE, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '这是一道经典的折叠方程题。矩形 ABCD 中 AB = 4，BC = 8，沿对角线 AC 折叠，点 B 落到 B′，B′C 与 AD 交于 E。第一步找等腰：由折叠 ∠B′CA = ∠BCA，又 AD ∥ BC，所以 ∠BCA = ∠CAD，于是 ∠ECA = ∠CAD，得 AE = EC。设 AE = x，则 EC = x，ED = AD − AE = 8 − x，CD = AB = 4。第二步找直角三角形：∠D = 90°，在 Rt△CDE 中 ED² + CD² = EC²，即 (8 − x)² + 4² = x²。第三步解方程：64 − 16x + x² + 16 = x²，80 = 16x，x = 5。第四步检验：ED = 8 − 5 = 3，且 3² + 4² = 25 = 5² ✓。请学生点击图中三个热点看提示，在右侧填写 AE = 5、ED = 3 并提交。',
    goal: '掌握折叠问题中「找等腰 → 设未知数 → 找直角三角形列方程 → 解并检验」的方法。',
    points: [
      '折叠 + 平行 → 等腰：∠ECA = ∠CAD ⇒ AE = EC；设 AE = x，则 EC = x、ED = 8 − x、CD = 4。',
      '在 Rt△CDE 中列方程：(8 − x)² + 4² = x²，展开得 80 = 16x，x = 5。',
      '求得 AE = 5、ED = 3，验证 3² + 4² = 5²，Rt△CDE 是 3-4-5 直角三角形。',
      '填空题两空结果写入 pyth_q_fold，下方动态文本随作答给出结论或提示。',
    ],
    question: '为什么 AE 等于 EC？折叠和解方程哪个更难想到？',
    answer: '折叠使 ∠B′CA = ∠BCA，而 AD ∥ BC 使 ∠BCA = ∠CAD，所以 ∠ECA = ∠CAD，等角对等边得 AE = EC。先把等边关系找出来，设 x 后就能在 Rt△CDE 中用勾股定理。',
    operation: '点击折叠图上的「折点 E」「Rt△CDE」「折痕 AC」三个热点查看线索；在右侧填空题中填入 AE 与 ED 并点「提交检查」；点「重做本题」可清空重填。',
    transition: '平面折叠难不倒你，最后一站把战场搬到三维：长方体里画一条空间对角线！',
    board: '设 AE = x ⇒ (8 − x)² + 4² = x² ⇒ x = 5，ED = 3',
  });
  return p;
}

// ---------------------------------------------------------------- 28 长方体与空间对角线
function buildExt28SpacePage(): Page {
  const p = page(
    'pyth-ext28-3d', '长方体与空间对角线',
    { type: 'gradient', color: '#F8F2E5', color2: '#EFE4CE', angle: 160 },
    { type: 'cube', duration: 380, easing: 'easeOutCubic' },
  );

  const { kick, num, title } = extHeader('pyth-ext28', '28 / 30', '思维挑战营 · 长方体与空间对角线', '长方体与空间对角线：勾股定理用两次', { titleWidth: 1620 });
  const lead = extLead('pyth-ext28-lead', '长方体长 a、宽 b、高 c，空间对角线 d = √(a² + b² + c²)。先在底面用一次勾股定理，再在竖直截面用第二次。');

  const hsBase = hotspot({ id: 'pyth-ext28-hs-base', name: '热点 · 底面斜边', x: 262, y: 474, width: 44, height: 44, label: '底面斜边', labelColor: C.ink, labelPosition: 'left', color: '#C8920F', pulse: true, tipWidth: 330, tip: '底面是长 a、宽 b 的长方形：底面对角线 = √(a² + b²)。这是第一次用勾股定理。' });
  const hsHeight = hotspot({ id: 'pyth-ext28-hs-height', name: '热点 · 高 c', x: 632, y: 308, width: 44, height: 44, label: '高 c', labelColor: C.ink, labelPosition: 'left', color: '#C8920F', pulse: true, tipWidth: 330, tip: '高 c 与底面互相垂直；它与底面斜边正好是第二个直角三角形的两条直角边。' });
  const hsSpace = hotspot({ id: 'pyth-ext28-hs-space', name: '热点 · 空间对角线 d', x: 430, y: 368, width: 44, height: 44, label: '空间对角线 d', labelColor: C.ink, labelPosition: 'top', color: C.vermilion, pulse: true, tipWidth: 350, tip: 'd = √(a² + b² + c²) = √(底面斜边² + c²)：第二次用勾股定理就得到空间对角线。' });

  const boxCard = group(
    [
      shape('roundRect', { id: 'pyth-ext28-card-bg', name: '长方体示意图卡片底板', x: 0, y: 0, width: 760, height: 590, radius: 28, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      t({ id: 'pyth-ext28-card-title', name: '长方体示意图标题', x: 24, y: 16, width: 540, height: 40, text: '长方体与空间对角线（示意图）', style: { fontSize: 23, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext28-card-note', name: '不按比例备注', x: 600, y: 18, width: 140, height: 36, text: '不按比例', style: { fontSize: 15, fontWeight: 500, color: C.muted, align: 'right', valign: 'middle', lineHeight: 1.35 } }),
      t({ id: 'pyth-ext28-card-formula', name: '空间对角线动态公式', x: 24, y: 60, width: 712, height: 44, text: 'd = √({{pyth_3d_a}}² + {{pyth_3d_b}}² + {{pyth_3d_c}}²) = √{{pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b + pyth_3d_c * pyth_3d_c}} ≈ {{round(sqrt(pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b + pyth_3d_c * pyth_3d_c), 2)}}', background: { type: 'solid', color: '#FBE6DE' }, radius: 12, padding: 6, style: { fontSize: 19, fontWeight: 700, color: '#8C3419', align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      shape('rect', { id: 'pyth-ext28-front', name: '前面（a × c）', x: 220, y: 360, width: 320, height: 160, fill: { type: 'solid', color: '#F6F0E2', opacity: 0.9 }, stroke: { color: '#B8A88C', width: 2.5 } }),
      shape('line', { id: 'pyth-ext28-edge-1', name: '深度棱 1', x: 203.93, y: 309, width: 142.13, height: 12, rotation: -39.29, fill: { type: 'none' }, stroke: { color: '#B8A88C', width: 2.5, opacity: 1 } }),
      shape('line', { id: 'pyth-ext28-edge-2', name: '深度棱 2', x: 523.93, y: 309, width: 142.13, height: 12, rotation: -39.29, fill: { type: 'none' }, stroke: { color: '#B8A88C', width: 2.5, opacity: 1 } }),
      shape('line', { id: 'pyth-ext28-edge-3', name: '深度棱 3', x: 523.93, y: 469, width: 142.13, height: 12, rotation: -39.29, fill: { type: 'none' }, stroke: { color: '#B8A88C', width: 2.5, opacity: 1 } }),
      shape('rect', { id: 'pyth-ext28-back-top', name: '后上棱', x: 330, y: 268, width: 320, height: 3, fill: { type: 'solid', color: '#B8A88C' } }),
      shape('rect', { id: 'pyth-ext28-back-right', name: '后右棱', x: 648, y: 270, width: 3, height: 160, fill: { type: 'solid', color: '#B8A88C' } }),
      shape('rect', { id: 'pyth-ext28-back-left', name: '后左棱（可见段）', x: 328, y: 270, width: 3, height: 96, fill: { type: 'solid', color: '#B8A88C' } }),
      shape('rect', { id: 'pyth-ext28-leg-a', name: '底面长 a', x: 220, y: 516, width: 320, height: 6, fill: { type: 'solid', color: C.teal } }),
      shape('line', { id: 'pyth-ext28-leg-b', name: '底面宽 b', x: 523.93, y: 468, width: 142.13, height: 14, rotation: -39.29, fill: { type: 'none' }, stroke: { color: C.teal, width: 4, opacity: 1 } }),
      shape('rect', { id: 'pyth-ext28-height-c', name: '高 c', x: 646, y: 270, width: 6, height: 160, fill: { type: 'solid', color: '#C8920F' } }),
      shape('line', { id: 'pyth-ext28-base-diag', name: '底面斜边', x: 215.34, y: 468, width: 439.32, height: 14, rotation: -11.82, fill: { type: 'none' }, stroke: { color: '#D9A441', width: 4, opacity: 1 } }),
      shape('line', { id: 'pyth-ext28-space-diag', name: '空间对角线 d', x: 186.3, y: 387, width: 497.39, height: 16, rotation: -30.17, fill: { type: 'none' }, stroke: { color: C.vermilion, width: 5, opacity: 1 } }),
      shape('ellipse', { id: 'pyth-ext28-dot-f1', name: '顶点 F1', x: 212, y: 512, width: 16, height: 16, fill: { type: 'solid', color: C.ink } }),
      shape('ellipse', { id: 'pyth-ext28-dot-b2', name: '顶点 B2', x: 642, y: 422, width: 16, height: 16, fill: { type: 'solid', color: '#C8920F' } }),
      shape('ellipse', { id: 'pyth-ext28-dot-b4', name: '顶点 B4', x: 642, y: 262, width: 16, height: 16, fill: { type: 'solid', color: C.vermilion } }),
      t({ id: 'pyth-ext28-label-a', name: '长 a 标注', x: 300, y: 524, width: 160, height: 26, text: 'a = {{pyth_3d_a}}', style: { fontSize: 18, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'pyth-ext28-label-b', name: '宽 b 标注', x: 606, y: 438, width: 120, height: 28, text: 'b = {{pyth_3d_b}}', style: { fontSize: 18, fontWeight: 700, color: C.tealDark, valign: 'middle', lineHeight: 1.3, wrap: false } }),
      t({ id: 'pyth-ext28-label-c', name: '高 c 标注', x: 660, y: 330, width: 90, height: 28, text: 'c = {{pyth_3d_c}}', style: { fontSize: 18, fontWeight: 700, color: '#8A6414', valign: 'middle', lineHeight: 1.3, wrap: false } }),
      hsBase, hsHeight, hsSpace,
      t({ id: 'pyth-ext28-card-foot', name: '两次勾股说明', x: 24, y: 556, width: 712, height: 28, text: '第一次：底面斜边 = √(a² + b²)；第二次：d = √(底面斜边² + c²)。', style: { fontSize: 17, fontWeight: 500, color: C.inkSoft, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext28-card', name: '长方体空间对角线示意图卡片', x: 120, y: 240, width: 760, height: 590 },
  );

  const sliderA = slider({ id: 'pyth-ext28-slider-a', name: '长 a 滑块', x: 28, y: 64, width: 824, height: 86, label: '长 a（1 ~ 6）', min: 1, max: 6, step: 1, value: 3, unit: '', decimals: 0, showValue: true, variableName: 'pyth_3d_a', syncFromVariable: true, trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 19 });
  const sliderB = slider({ id: 'pyth-ext28-slider-b', name: '宽 b 滑块', x: 28, y: 150, width: 824, height: 86, label: '宽 b（1 ~ 6）', min: 1, max: 6, step: 1, value: 4, unit: '', decimals: 0, showValue: true, variableName: 'pyth_3d_b', syncFromVariable: true, trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 19 });
  const sliderC = slider({ id: 'pyth-ext28-slider-c', name: '高 c 滑块', x: 28, y: 236, width: 824, height: 86, label: '高 c（1 ~ 12）', min: 1, max: 12, step: 1, value: 12, unit: '', decimals: 0, showValue: true, variableName: 'pyth_3d_c', syncFromVariable: true, trackColor: C.track, fillColor: C.teal, thumbColor: C.gold, textColor: C.ink, fontSize: 19 });
  const baseStepText = t({
    id: 'pyth-ext28-base-step', name: '第一步底面斜边动态文本', x: 28, y: 328, width: 824, height: 40,
    text: '① 底面斜边 = √({{pyth_3d_a}}² + {{pyth_3d_b}}²) = √{{pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b}} ≈ {{round(sqrt(pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b), 2)}}',
    style: { fontSize: 18, fontWeight: 700, color: C.tealDark, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const spaceStepText = t({
    id: 'pyth-ext28-space-step', name: '第二步空间对角线动态文本', x: 28, y: 370, width: 824, height: 40,
    text: '② 空间对角线 d = √({{pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b}} + {{pyth_3d_c}}²) = √{{pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b + pyth_3d_c * pyth_3d_c}} ≈ {{round(sqrt(pyth_3d_a * pyth_3d_a + pyth_3d_b * pyth_3d_b + pyth_3d_c * pyth_3d_c), 2)}}',
    style: { fontSize: 18, fontWeight: 700, color: C.vermilion, align: 'center', valign: 'middle', lineHeight: 1.35, wrap: false },
  });
  const sliderCard = group(
    [
      shape('roundRect', { id: 'pyth-ext28-slider-bg', name: '参数面板底板', x: 0, y: 0, width: 880, height: 420, radius: 26, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext28-slider-icon', name: '参数面板图标', x: 24, y: 18, width: 46, height: 46, icon: 'blocks', color: C.teal, strokeWidth: 2.1, background: { type: 'solid', color: '#DFF3F0' }, radius: 13 }),
      t({ id: 'pyth-ext28-slider-title', name: '参数面板标题', x: 80, y: 16, width: 600, height: 44, text: '调整长、宽、高，观察空间对角线', style: { fontSize: 24, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35 } }),
      sliderA, sliderB, sliderC, baseStepText, spaceStepText,
    ],
    { id: 'pyth-ext28-slider-card', name: '长方体参数滑块面板', x: 920, y: 240, width: 880, height: 420 },
  );

  const checkBtn = softBtn({ id: 'pyth-ext28-check', label: '检验 d = 11', x: 20, y: 154, width: 190, height: 50, icon: 'target', tone: 'teal', fontSize: 19, radius: 25, name: '检验空间对角线按钮' });
  const resetBtn = softBtn({ id: 'pyth-ext28-reset', label: '重置 3-4-12', x: 224, y: 154, width: 186, height: 50, icon: 'refresh', tone: 'plain', fontSize: 18, radius: 25, name: '重置长宽高按钮' });
  const challengeCard = group(
    [
      shape('roundRect', { id: 'pyth-ext28-challenge-bg', name: '挑战卡片底板', x: 0, y: 0, width: 430, height: 220, radius: 22, fill: { type: 'solid', color: C.card }, stroke: { color: C.line, width: 2 }, shadow: cardShadow }),
      icon({ id: 'pyth-ext28-challenge-icon', name: '挑战图标', x: 20, y: 16, width: 42, height: 42, icon: 'target', color: C.vermilion, strokeWidth: 2.1, background: { type: 'solid', color: '#FBE6DE' }, radius: 12 }),
      t({ id: 'pyth-ext28-challenge-title', name: '挑战标题', x: 72, y: 14, width: 320, height: 42, text: '挑战：让空间对角线 d = 11', style: { fontSize: 21, fontWeight: 700, color: C.ink, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      t({ id: 'pyth-ext28-challenge-body', name: '挑战说明', x: 20, y: 62, width: 390, height: 52, text: '调一调 a、b、c，让空间对角线正好等于 11（整数），再点「检验」。', style: { fontSize: 17, fontWeight: 400, color: C.inkSoft, lineHeight: 1.5, wrap: true } }),
      t({ id: 'pyth-ext28-challenge-dyn', name: '挑战状态动态文本', x: 20, y: 114, width: 390, height: 32, text: "{{pyth_3d_c == '9' ? (pyth_3d_a == '6' ? (pyth_3d_b == '2' ? '参数对了！点「检验 d = 11」。' : '高对了，再调长和宽。') : '高对了，再把长调到 6。') : '先把高 c 调到 9 试试。'}}", style: { fontSize: 16, fontWeight: 600, color: C.tealDark, valign: 'middle', lineHeight: 1.35, wrap: false } }),
      checkBtn, resetBtn,
    ],
    { id: 'pyth-ext28-challenge', name: '空间对角线挑战卡片', x: 920, y: 674, width: 430, height: 220 },
  );

  const spaceFlip = flip({
    id: 'pyth-ext28-flip', name: '翻转卡片 · 两次勾股', x: 1370, y: 674, width: 430, height: 220, radius: 22, titleSize: 21, bodySize: 17, hint: '点击翻面', shadow: cardShadow,
    front: { title: '为什么空间对角线要算两次勾股？', body: '先看底面：长方形对角线 = √(a² + b²)。', background: C.card, color: C.ink, accent: C.vermilion },
    back: { title: '第一次 + 第二次', body: '底面斜边与高 c 垂直：d² = (a² + b²) + c²，所以 d = √(a² + b² + c²)。', background: C.ink, color: C.onDark, accent: C.gold },
  });

  const success = extSuccessBanner({
    id: 'pyth-ext28-success', x: 480, y: 440, width: 960, height: 210,
    title: '挑战成功！d = 11',
    body: 'a = 6、b = 2、c = 9：6² + 2² + 9² = 36 + 4 + 81 = 121，√121 = 11。',
    button: { id: 'pyth-ext28-success-next', label: '去全课复盘', pageId: 'pyth-ext29-review' },
  });
  const hintBar = extHintBar({ id: 'pyth-ext28-hint-bar', x: 480, y: 690, width: 960, height: 64, text: '还没到 11：试试高 c = 9，再让 a² + b² = 121 − 81 = 40，也就是 a = 6、b = 2。', tone: 'amber', icon: 'lightbulb' });
  const sparkles = effect({ id: 'pyth-ext28-sparkles', name: '挑战成功星光', x: 120, y: 240, width: 760, height: 590, kind: 'sparkles', colors: [C.gold, C.tealLight, C.vermilion, '#FFFFFF'], count: 28, speed: 1, size: 1, loop: false, autoPlay: false });
  sparkles.visible = false;

  const okActions = (): Action[] => [
    act.show('pyth-ext28-success', 'pop'),
    act.show('pyth-ext28-sparkles', 'none'),
    act.hide('pyth-ext28-hint-bar', 'fade'),
    act.audio('asset-chime', false),
  ];
  const noActions = (): Action[] => [
    act.hide('pyth-ext28-success', 'fade'),
    act.show('pyth-ext28-hint-bar', 'rise'),
  ];
  interact(checkBtn, 'click', [
    act.branch(when('pyth_3d_a', 'eq', '6'), [
      act.branch(when('pyth_3d_b', 'eq', '2'), [
        act.branch(when('pyth_3d_c', 'eq', '9'), okActions(), noActions()),
      ], noActions()),
    ], noActions()),
  ]);
  interact(resetBtn, 'click', [act.setVar('pyth_3d_a', '3'), act.setVar('pyth_3d_b', '4'), act.setVar('pyth_3d_c', '12'), act.resetPage()]);
  interact(p, 'pageEnter', [
    act.hide('pyth-ext28-success', 'fade'),
    act.hide('pyth-ext28-hint-bar', 'fade'),
    act.hide('pyth-ext28-sparkles', 'fade'),
  ]);

  const back = softBtn({ id: 'pyth-ext28-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = ctaBtn('pyth-ext28-cta', '下一站 · 全课复盘', 384, 400);
  interact(cta, 'click', [act.goto('pyth-ext29-review')]);
  const hint = t({ id: 'pyth-ext28-hint', name: '操作提示', x: 804, y: 922, width: 740, height: 36, text: '拖动三个滑块看两条动态算式；点示意图热点看推导，再挑战 d = 11。', style: { fontSize: 20, fontWeight: 400, color: C.inkSoft, valign: 'middle', lineHeight: 1.3 } });

  add(p, kick, num, title, lead, boxCard, sliderCard, challengeCard, spaceFlip, success, hintBar, sparkles, back, cta, hint);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  animate(boxCard, 'slideInLeft', { startMode: 'delay', delay: 180, duration: 600 });
  animate(sliderCard, 'slideInRight', { startMode: 'delay', delay: 220, duration: 600 });
  animate(hsBase, 'bounceIn', { startMode: 'delay', delay: 320, duration: 480 });
  animate(hsHeight, 'bounceIn', { startMode: 'delay', delay: 380, duration: 480 });
  animate(hsSpace, 'bounceIn', { startMode: 'delay', delay: 440, duration: 480 });
  animate(challengeCard, 'riseIn', { startMode: 'delay', delay: 380, duration: 560 });
  animate(spaceFlip, 'riseIn', { startMode: 'delay', delay: 440, duration: 560 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(boxCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(challengeCard, 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(hsSpace, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '先看图：长方体的长 a、宽 b 在底面，高 c 竖直向上。求从顶点 F₁ 到对角顶点 B₄ 的空间对角线 d，需要把勾股定理用两次。第一次在底面：底面是 a × b 的长方形，底面对角线 = √(a² + b²)；第二次在竖直截面：底面对角线与高 c 互相垂直，d² = (底面斜边)² + c²，所以 d = √(a² + b² + c²)。请学生拖动右侧三个滑块：默认 a = 3、b = 4、c = 12 时，底面斜边 √25 = 5，d = √(25 + 144) = √169 = 13。再提出挑战：让 d 正好等于 11，即 a² + b² + c² = 121。引导学生先试 c = 12（超过 121 不行），c = 9 时 a² + b² = 40，得 a = 6、b = 2。调好后点「检验 d = 11」，成功弹出横幅并撒星光，失败弹出提示条。最后翻看「为什么空间对角线要算两次勾股？」卡片。',
    goal: '理解空间对角线的两次勾股推导，会用 d = √(a² + b² + c²) 计算并能逆向配出整数对角线。',
    points: [
      '空间对角线公式：d = √(a² + b² + c²)，由底面斜边 √(a² + b²) 与高 c 再作一次勾股得到。',
      '默认 a = 3、b = 4、c = 12：底面斜边 5，d = √169 = 13。',
      '挑战 d = 11：a² + b² + c² = 121；取 c = 9、a = 6、b = 2 得 36 + 4 + 81 = 121。',
      '三个滑块变量 pyth_3d_a/b/c 驱动示意图标注、两条动态算式与挑战状态文本；「检验」用嵌套分支判断，成功后横幅与星光。',
    ],
    question: '为什么不能直接拿 a² + b² + c² 说「三条边互相垂直」？底面斜边与高 c 为什么垂直？',
    answer: '底面斜边在底面上，高 c 垂直于整个底面，所以也垂直于底面上的任何一条线（包括底面斜边），于是底面斜边与 c 构成直角三角形的两条直角边。',
    operation: '拖动「长 a」「宽 b」「高 c」三个滑块观察动态算式；点击示意图上的三个热点查看推导；把参数调成 6、2、9 后点「检验 d = 11」；点「重置 3-4-12」恢复默认。',
    transition: '空间对角线也拿下了！最后一页，把整趟 30 页的勾股之旅收进四间记忆房，点亮它们，再去终极闯关。',
    board: 'd = √(a² + b² + c²)；3、4、12 ⇒ d = 13',
  });
  return p;
}

// ---------------------------------------------------------------- 29 全课复盘 · 勾股记忆宫殿
function buildExt29ReviewPage(): Page {
  const p = page(
    'pyth-ext29-review', '全课复盘 · 勾股记忆宫殿',
    { type: 'gradient', color: '#141A2E', color2: '#1F2A46', angle: 150 },
    { type: 'blinds', duration: 380, easing: 'easeOutCubic' },
  );

  const kick = kicker('pyth-ext29-kicker', '思维挑战营 · 全课复盘 · MEMORY PALACE', C.gold);
  const num = pageNum('pyth-ext29-num', '29 / 30', true);
  const title = t({
    id: 'pyth-ext29-title', name: '页面标题', x: 120, y: 126, width: 1520, height: 84, text: '全课复盘：点亮勾股记忆宫殿',
    style: { fontFamily: SERIF_FONT, fontSize: 58, fontWeight: 800, color: C.onDark, lineHeight: 1.25 },
  });
  const lead = t({
    id: 'pyth-ext29-lead', name: '页面导语', x: 122, y: 222, width: 1560, height: 42, text: '30 页勾股之旅即将结束。点击四间「记忆房」把它们点亮，再答对最后一题，就能推开终极闯关的大门。',
    style: { fontSize: 24, fontWeight: 500, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.4 },
  });

  const roomSpecs = [
    { key: 1, title: '01 · 面积密室', sub: '发现：a² + b² = c²', icon: 'search', color: C.tealLight, body: '以直角三角形三边向外作正方形：两条直角边上正方形面积之和，恰好等于斜边上正方形的面积。', tip: '面积密室：3² + 4² = 9 + 16 = 25 = 5²，两直角边上正方形面积之和等于斜边上正方形面积。' },
    { key: 2, title: '02 · 弦图密室', sub: '证明：赵爽弦图与总统证法', icon: 'shapes', color: C.gold, body: '四个全等直角三角形拼出大正方形：c² = 4×½ab + (b − a)² = a² + b²；梯形法也能证明。', tip: '弦图密室：c² = 4×½ab + (b − a)² = 2ab + b² − 2ab + a² = a² + b²。' },
    { key: 3, title: '03 · 生活测量局', sub: '应用：屏幕、纸盒与坐标', icon: 'monitor', color: '#F3A17F', body: '屏幕对角线 √(60² + 45²) = 75 cm；纸盒展开最短路线 √(30² + 35²) ≈ 46.10 cm；坐标距离 √(6² + 8²) = 10。', tip: '生活测量局：屏幕 60-45-75、航海 6-8-10、长方体空间对角线 d = √(a² + b² + c²)。' },
    { key: 4, title: '04 · 思维挑战营', sub: '拓展：逆定理、勾股数、方程', icon: 'shield', color: '#B9A6FF', body: '逆定理：a² + b² = c² ⇒ 直角三角形；勾股数配方 2mn、m² − n²、m² + n²；折叠问题设 x 列方程。', tip: '思维挑战营：逆定理先找最大边 c；勾股数由 m > n > 0 生成；折叠设 AE = x，列 (8 − x)² + 4² = x²。' },
  ];
  const rooms = roomSpecs.map((spec, index) => {
    const gid = `pyth-ext29-room-${spec.key}`;
    const lid = `pyth-ext29-lit-${spec.key}`;
    const hid = `pyth-ext29-hs-${spec.key}`;
    const roomVar = `pyth_room_${spec.key}`;
    const hs = hotspot({ id: hid, name: `热点 · 点亮记忆房 ${spec.key}`, x: 440, y: 190, width: 56, height: 56, label: '点亮记忆房', labelColor: C.dark, labelPosition: 'left', color: C.gold, pulse: true, tipWidth: 360, tip: spec.tip });
    interact(hs, 'click', [
      act.branch(when(roomVar, 'eq', '0'), [
        act.setVar(roomVar, '1'),
        act.addVar('pyth_review_light', '1'),
        act.show(lid, 'pop'),
        act.audio('asset-chime', false),
      ], []),
    ]);
    const lit = group(
      [
        shape('roundRect', { id: `${lid}-frame`, name: '点亮边框', x: 0, y: 0, width: 520, height: 260, radius: 24, fill: { type: 'none' }, stroke: { color: C.gold, width: 3 } }),
        shape('roundRect', { id: `${lid}-pill`, name: '已点亮标签底板', x: 24, y: 196, width: 124, height: 40, radius: 20, fill: { type: 'solid', color: C.gold } }),
        t({ id: `${lid}-text`, name: '已点亮标签文字', x: 24, y: 196, width: 124, height: 40, text: '已点亮', style: { fontSize: 18, fontWeight: 800, color: C.dark, align: 'center', valign: 'middle', lineHeight: 1.3 } }),
      ],
      { id: lid, name: `记忆房 ${spec.key} 已点亮标记（初始隐藏）`, x: 0, y: 0, width: 520, height: 260, visible: false },
    );
    return group(
      [
        shape('roundRect', { id: `${gid}-bg`, name: '记忆房底板', x: 0, y: 0, width: 520, height: 260, radius: 24, fill: { type: 'linear', color: '#213356', color2: '#1A2742', angle: 145, opacity: 0.96 }, stroke: { color: '#3C5180', width: 1.8 } }),
        icon({ id: `${gid}-icon`, name: '记忆房图标', x: 24, y: 22, width: 56, height: 56, icon: spec.icon, color: spec.color, strokeWidth: 2, background: { type: 'solid', color: '#2B4168' }, radius: 16 }),
        t({ id: `${gid}-title`, name: '记忆房标题', x: 94, y: 22, width: 330, height: 42, text: spec.title, style: { fontSize: 26, fontWeight: 800, color: C.onDark, valign: 'middle', lineHeight: 1.35, wrap: false } }),
        t({ id: `${gid}-sub`, name: '记忆房副标题', x: 94, y: 66, width: 380, height: 30, text: spec.sub, style: { fontSize: 16, fontWeight: 600, color: spec.color, valign: 'middle', lineHeight: 1.3, wrap: false } }),
        t({ id: `${gid}-body`, name: '记忆房正文', x: 24, y: 104, width: 472, height: 86, text: spec.body, style: { fontSize: 16, fontWeight: 400, color: '#C9D4E6', lineHeight: 1.55, wrap: true } }),
        lit,
        hs,
      ],
      { id: gid, name: `勾股记忆房 ${spec.key} · ${spec.title}`, x: 120 + (index % 2) * 540, y: 232 + Math.floor(index / 2) * 276, width: 520, height: 260 },
    );
  });

  const lightText = t({ id: 'pyth-ext29-light-text', name: '点亮进度动态文本', x: 120, y: 796, width: 420, height: 44, text: '已点亮记忆房：{{pyth_review_light}} / 4', style: { fontSize: 26, fontWeight: 800, color: C.gold, valign: 'middle', lineHeight: 1.35, wrap: false } });
  const claimBtn = softBtn({ id: 'pyth-ext29-claim', label: '验收点亮成果', x: 556, y: 788, width: 270, height: 58, icon: 'star', tone: 'gold', fontSize: 21, radius: 29, name: '验收点亮成果按钮' });
  const badge = group(
    [
      shape('roundRect', { id: 'pyth-ext29-badge-bg', name: '全亮徽章底板', x: 0, y: 0, width: 334, height: 58, radius: 16, fill: { type: 'solid', color: '#FDF1D2' }, stroke: { color: C.gold, width: 2 } }),
      icon({ id: 'pyth-ext29-badge-icon', name: '全亮徽章星标', x: 12, y: 13, width: 32, height: 32, icon: 'star', color: '#A8720E', strokeWidth: 2.2 }),
      t({ id: 'pyth-ext29-badge-text', name: '全亮徽章文字', x: 50, y: 7, width: 272, height: 44, text: '记忆宫殿全部点亮！', style: { fontSize: 20, fontWeight: 800, color: '#8A6414', valign: 'middle', lineHeight: 1.35, wrap: false } }),
    ],
    { id: 'pyth-ext29-badge', name: '记忆宫殿全亮徽章（初始隐藏）', x: 846, y: 788, width: 334, height: 58, visible: false },
  );
  const hintBar = extHintBar({ id: 'pyth-ext29-hint', x: 420, y: 440, width: 1080, height: 64, text: '还有记忆房没点亮！依次点击四间房右下角的「点亮记忆房」热点，再回来验收。', tone: 'amber', icon: 'info' });
  const confetti = effect({ id: 'pyth-ext29-confetti', name: '记忆宫殿点亮彩带', x: 0, y: 0, width: 1920, height: 1080, kind: 'confetti', colors: [C.gold, C.tealLight, C.vermilion, C.onDark], count: 60, speed: 0.95, size: 0.95, loop: false, autoPlay: false });
  confetti.visible = false;

  const quizNode = quiz({
    id: 'pyth-ext29-quiz', name: '全课复盘终极选择题', x: 1220, y: 232, width: 580, height: 560,
    prefix: '全课复盘 · 终极选择题', question: '勾股定理的逆定理告诉我们：三角形三边满足什么条件时，它是直角三角形？',
    options: [
      { id: 'pyth-ext29-opt-1', text: '两短边的平方和等于最长边的平方', correct: true },
      { id: 'pyth-ext29-opt-2', text: '两条短边之和等于最长边', correct: false },
      { id: 'pyth-ext29-opt-3', text: '三条边都相等', correct: false },
      { id: 'pyth-ext29-opt-4', text: '最长边等于最短边的 2 倍', correct: false },
    ],
    multi: false, checkMode: 'instant', variableName: 'pyth_q_review',
    correctText: '答对了！a² + b² = c² ⇒ 直角三角形。', wrongText: '再想想：逆定理是用三边的平方关系判定直角。',
    explanation: '逆定理：若三角形三边 a、b、c 满足 a² + b² = c²（c 为最长边），则它是直角三角形，c 所对的角是直角。',
    style: { questionColor: C.ink, textColor: '#2B3750', cardBg: C.card, cardBorder: C.line, optionBg: '#FBF6EC', optionHoverBg: '#F3EAD9', accent: C.vermilion, correctColor: '#1F9D6B', wrongColor: '#D9483B', fontSize: 19, questionSize: 24, radius: 22 },
    shadow: cardShadow,
  });
  const quizResult = t({
    id: 'pyth-ext29-quiz-result', name: '终极选择题结果动态文本', x: 1220, y: 804, width: 580, height: 74,
    text: "{{pyth_q_review == 'correct' ? '最后一题答对啦！带上勾股定理去闯终极关。' : (pyth_q_review == 'wrong' ? '最后一题再想想：逆定理由三边平方关系判定直角。' : '完成右侧最后一题，为 30 页旅程收尾。')}}",
    style: { fontSize: 20, fontWeight: 600, color: C.onDarkMuted, lineHeight: 1.5, wrap: true },
  });

  interact(claimBtn, 'click', [
    act.branch(when('pyth_review_light', 'gte', '4'), [
      act.show('pyth-ext29-badge', 'pop'),
      act.show('pyth-ext29-confetti', 'none'),
      act.hide('pyth-ext29-hint', 'fade'),
      act.audio('asset-chime', false),
    ], [
      act.hide('pyth-ext29-badge', 'fade'),
      act.show('pyth-ext29-hint', 'rise'),
    ]),
  ]);
  interact(p, 'pageEnter', [
    act.setVar('pyth_room_1', '0'),
    act.setVar('pyth_room_2', '0'),
    act.setVar('pyth_room_3', '0'),
    act.setVar('pyth_room_4', '0'),
    act.setVar('pyth_review_light', '0'),
    act.setVar('pyth_q_review', '0'),
    act.hide('pyth-ext29-lit-1', 'fade'),
    act.hide('pyth-ext29-lit-2', 'fade'),
    act.hide('pyth-ext29-lit-3', 'fade'),
    act.hide('pyth-ext29-lit-4', 'fade'),
    act.hide('pyth-ext29-badge', 'fade'),
    act.hide('pyth-ext29-hint', 'fade'),
    act.hide('pyth-ext29-confetti', 'fade'),
  ]);

  const back = softBtn({ id: 'pyth-ext29-back', label: '回到章节页', x: 120, y: 908, width: 240, height: 60, icon: 'back', tone: 'plain', fontSize: 20, radius: 30, name: '回到章节页按钮' });
  interact(back, 'click', [act.goto('pyth-ext23-chapter')]);
  const cta = btn({
    id: 'pyth-ext29-cta', name: '进入终极闯关按钮', x: 380, y: 904, width: 320, height: 68, label: '进入终极闯关', icon: 'arrowRight', iconPosition: 'right', hoverEffect: 'lift',
    style: { background: C.gold, hoverBackground: '#FFC857', textColor: C.dark, fontSize: 25, fontWeight: 700, radius: 34, borderColor: C.gold, borderWidth: 0, paddingX: 26 },
  });
  interact(cta, 'click', [act.goto('pyth-challenge')]);
  const coverBtn = softBtn({ id: 'pyth-ext29-cover', label: '回到封面', x: 720, y: 908, width: 200, height: 60, icon: 'home', tone: 'plain', fontSize: 20, radius: 30, name: '回到封面按钮' });
  interact(coverBtn, 'click', [act.goto('pyth-cover')]);
  const reset = softBtn({ id: 'pyth-ext29-reset', label: '重新点亮', x: 940, y: 908, width: 220, height: 60, icon: 'refresh', tone: 'plain', fontSize: 20, radius: 30, name: '重新点亮按钮' });
  interact(reset, 'click', [
    act.setVar('pyth_room_1', '0'),
    act.setVar('pyth_room_2', '0'),
    act.setVar('pyth_room_3', '0'),
    act.setVar('pyth_room_4', '0'),
    act.setVar('pyth_review_light', '0'),
    act.setVar('pyth_q_review', '0'),
    act.resetPage(),
  ]);
  const hint = t({ id: 'pyth-ext29-footer-hint', name: '操作提示', x: 1184, y: 922, width: 620, height: 36, text: '点亮四间记忆房并答对最后一题，再进入终极闯关。', style: { fontSize: 20, fontWeight: 400, color: C.onDarkMuted, valign: 'middle', lineHeight: 1.3, wrap: false } });
  const decoStar = icon({ id: 'pyth-ext29-deco-star', name: '装饰星光', x: 1738, y: 112, width: 56, height: 56, icon: 'sparkles', color: C.gold, strokeWidth: 1.8, opacity: 0.62 });

  add(p, kick, num, title, lead, ...rooms, lightText, claimBtn, badge, hintBar, confetti, quizNode, quizResult, back, cta, coverBtn, reset, hint, decoStar);

  animate(kick, 'riseIn', { startMode: 'delay', delay: 0 });
  animate(title, 'riseIn', { startMode: 'delay', delay: 70, duration: 600 });
  animate(lead, 'fadeIn', { startMode: 'delay', delay: 140, duration: 460 });
  rooms.forEach((room, i) => animate(room, 'riseIn', { startMode: 'delay', delay: 200 + i * 60, duration: 560 }));
  animate(quizNode, 'slideInRight', { startMode: 'delay', delay: 240, duration: 600 });
  animate(lightText, 'fadeIn', { startMode: 'delay', delay: 420, duration: 460 });
  animate(claimBtn, 'riseIn', { startMode: 'delay', delay: 460, duration: 500 });
  animate(quizResult, 'fadeIn', { startMode: 'delay', delay: 480, duration: 460 });
  animate(cta, 'zoomIn', { startMode: 'delay', delay: 600, duration: 480 });
  animate(back, 'zoomIn', { startMode: 'withPrev', delay: 0, duration: 480 });
  animate(coverBtn, 'zoomIn', { startMode: 'withPrev', delay: 40, duration: 480 });
  animate(reset, 'fadeIn', { startMode: 'withPrev', delay: 80, duration: 460 });
  animate(hint, 'fadeIn', { startMode: 'afterPrev', delay: 0, duration: 460 });
  animate(num, 'fadeIn', { startMode: 'delay', delay: 720, duration: 460 });
  animate(rooms[0], 'hoverLift', { startMode: 'delay', delay: 0 });
  animate(decoStar, 'float', { startMode: 'delay', delay: 700, duration: 3000 });
  animate(claimBtn, 'pulseLoop', { startMode: 'delay', delay: 900, duration: 2400 });

  richNotes(p, {
    minutes: 2,
    script: '全课复盘：把 30 页的勾股之旅收进四间记忆房。第一间「面积密室」——以三边向外作正方形，两直角边上正方形面积之和等于斜边上正方形的面积，3² + 4² = 25 = 5²；第二间「弦图密室」——赵爽弦图：c² = 4×½ab + (b − a)² = a² + b²；第三间「生活测量局」——屏幕 60-45-75、纸箱展开最短路线 √(30² + 35²) ≈ 46.10、航海坐标 6-8-10，以及长方体 d = √(a² + b² + c²)；第四间「思维挑战营」——逆定理、勾股数工厂、折叠方程。请学生依次点击四间房右下角的「点亮记忆房」热点，每间只计一次，右下「已点亮记忆房 x / 4」动态更新，全部点亮后点「验收点亮成果」，分支判定点亮数 ≥ 4，弹出「记忆宫殿全部点亮」徽章并撒彩带。再完成右侧最后一题（逆定理），然后点击金色的「进入终极闯关」前往第 30 页。',
    goal: '用四间记忆房系统回顾全课 30 页的核心知识，完成最后一题并明确终极闯关的目标。',
    points: [
      '四间记忆房：面积密室（发现）、弦图密室（证明）、生活测量局（应用）、思维挑战营（拓展）。',
      '每间房首次点击热点会写入 pyth_room_i = 1 并让 pyth_review_light 加 1；动态文本显示「已点亮记忆房 x / 4」。',
      '点「验收点亮成果」：当 pyth_review_light ≥ 4 时显示全亮徽章并撒彩带，否则提示还有房间没点亮。',
      '最后一题巩固逆定理；底部「进入终极闯关」、回到封面、重新点亮三个按钮收尾，第 30 页为分层闯关。',
    ],
    question: '如果只能带走勾股定理的一张「卡片」，你会选面积图、弦图、生活中的应用，还是逆定理？为什么？',
    answer: '开放回答。面积图帮助理解「为什么」；弦图帮助记住证明；生活应用帮助建立模型；逆定理帮助反向判断。四者合起来才是完整的勾股定理。',
    operation: '依次点击四间记忆房右下角的「点亮记忆房」热点；四间全亮后点「验收点亮成果」；在右侧完成最后一题；点金色「进入终极闯关」进入第 30 页，或「重新点亮」把四间房复位。',
    transition: '记忆宫殿已经点亮！最后一关——第 30 页「分层闯关」，把整节课的收获变成一场闯关挑战吧。',
    board: '勾股记忆宫殿：面积密室 → 弦图密室 → 生活测量局 → 思维挑战营',
  });
  return p;
}

/** 创建“勾股定理：直角三角形三边的关系”课件兼功能示例模板项目（30 页，1920×1080） */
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
    buildExt10ChapterPage(),
    buildExt11Mole1Page(),
    buildExt12Mole2Page(),
    buildExt13PuzzlePage(),
    buildExt14MatchPage(),
    buildExt15SlopePage(),
    buildExt16ChapterPage(),
    buildExt17ScreenPage(),
    buildExt18AntPage(),
    buildExt19SeaPage(),
    buildExt20UnlockPage(),
    buildExt21TreePage(),
    buildExt22ClinicPage(),
    buildExt23ChapterPage(),
    buildExt24InversePage(),
    buildExt25TriplePage(),
    buildExt26CrossPage(),
    buildExt27FoldPage(),
    buildExt28SpacePage(),
    buildExt29ReviewPage(),
    buildChallengePage(),
  ];

  const project = makeProject({
    name: '勾股定理：直角三角形三边的关系',
    description: '人教版八年级数学互动课件，同时作为产品功能示例：30 页覆盖 20 类节点（原 15 类加步骤条、滑块、填空题、拖拽排序、连线配对）、全部 15 种交互动作、6 类节点事件、4 类页面事件、6 组动画预设与内嵌 SVG / 音频素材；共约 76 分钟：前 9 页完成探究、证明、应用、随堂测验、实验与总结，第 10–29 页为三章拓展（04 勾股游乐场、05 生活测量局、06 思维挑战营，含勾股敲地鼠、弦图拼图、勾股数速配、坡度滑块、屏幕测量、蚂蚁最短路径、航海坐标、限时闯关、勾股树、错题门诊、逆定理鉴定、勾股数工厂、跨学科、折叠方程、空间对角线与记忆宫殿），第 30 页为分层闯关终页。',
    templateId: 'pythagoras',
    pages,
    variables: vars(
      ['quiz_score', '0'], ['demo_likes', '0'], ['explore_done', 'no'],
      ['pyth_mole1', '0'], ['pyth_mole2', '0'], ['pyth_puzzle', '0'], ['pyth_match_done', '0'],
      ['pyth_slope_b', '2'], ['pyth_slope_ok', '0'], ['pyth_q_tv', '0'], ['pyth_ant_sort', '0'], ['pyth_q_sea', '0'],
      ['pyth_unlock_quiz', '0'], ['pyth_unlock_fill', '0'], ['pyth_unlock_ok', '0'], ['pyth_tree_level', '0'], ['pyth_clinic_sort', '0'],
      ['pyth_detective', '0'], ['pyth_det_1', '0'], ['pyth_det_2', '0'], ['pyth_det_3', '0'], ['pyth_q_inverse', '0'],
      ['pyth_gen_m', '4'], ['pyth_gen_n', '1'], ['pyth_role_point', 'none'], ['pyth_q_fold', '0'],
      ['pyth_3d_a', '3'], ['pyth_3d_b', '4'], ['pyth_3d_c', '12'],
      ['pyth_room_1', '0'], ['pyth_room_2', '0'], ['pyth_room_3', '0'], ['pyth_room_4', '0'],
      ['pyth_review_light', '0'], ['pyth_q_review', '0'],
    ),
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
      pathNode('lp-pyth-4', '勾股游乐场', 'pyth-ext10-chapter'),
      pathNode('lp-pyth-5', '生活测量局', 'pyth-ext16-chapter'),
      pathNode('lp-pyth-6', '思维挑战营', 'pyth-ext23-chapter'),
      pathNode('lp-pyth-7', '终极闯关', 'pyth-challenge'),
    ],
    chapters: {
      'pyth-explore': { index: '01', total: '07', title: '面积密室', subtitle: '用面积拼图发现三边关系' },
      'pyth-proof': { index: '02', total: '07', title: '弦图密室', subtitle: '用赵爽弦图证明勾股定理' },
      'pyth-quiz': { index: '03', total: '07', title: '随堂试炼', subtitle: '随堂测验检验探究成果' },
      'pyth-ext10-chapter': { index: '04', total: '07', title: '勾股游乐场', subtitle: '用游戏把 a² + b² = c² 练成直觉' },
      'pyth-ext16-chapter': { index: '05', total: '07', title: '生活测量局', subtitle: '屏幕、纸盒与航线里的直角三角形' },
      'pyth-ext23-chapter': { index: '06', total: '07', title: '思维挑战营', subtitle: '逆定理、勾股数与空间想象' },
      'pyth-challenge': { index: '07', total: '07', title: '终极闯关', subtitle: '分层闯关挑战勾股定理' },
    },
    transitions: {
      'pyth-goals': 'slideLeft',
      'pyth-apply': 'push',
      'pyth-lab': 'zoom',
      'pyth-history': 'slideRight',
      'pyth-ext11-mole1': 'slideUp',
      'pyth-ext12-mole2': 'slideLeft',
      'pyth-ext13-puzzle': 'circle',
      'pyth-ext14-match': 'flip',
      'pyth-ext15-slope': 'wipe',
      'pyth-ext17-screen': 'slideRight',
      'pyth-ext18-ant': 'cube',
      'pyth-ext19-sea': 'slideUp',
      'pyth-ext20-unlock': 'zoom',
      'pyth-ext21-tree': 'blinds',
      'pyth-ext22-clinic': 'slideDown',
      'pyth-ext24-inverse': 'flip',
      'pyth-ext25-triple': 'push',
      'pyth-ext26-cross': 'circle',
      'pyth-ext27-fold': 'wipe',
      'pyth-ext28-3d': 'cube',
      'pyth-ext29-review': 'blinds',
    },
    goalCard: {
      title: '目标：破解勾股密室机关',
      points: ['发现 a²+b²=c²', '用弦图说明为什么', '闯过三章拓展与终极闯关'],
      minutes: 76,
      rewardPreview: '密室大师徽章',
    },
    hook: { text: '9 + 16 为什么恰好等于 25？', x: 1180, y: 900, width: 600, height: 64 },
  });

  return project;
}
