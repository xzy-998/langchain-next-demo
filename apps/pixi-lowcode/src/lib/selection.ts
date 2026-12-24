/**
 * 编辑器选区辅助：在文档恢复或节点删除后过滤已不存在的选中 ID。
 */

import { flattenNodes } from '@/shared/animation';
import type { SceneNode } from '@/shared/types';

/** 过滤掉当前页面中已不存在的节点 ID，保持原有选中顺序 */
export function sanitizeSelectedIds(nodes: SceneNode[], ids: string[]): string[] {
  if (ids.length === 0) return [];
  const existing = new Set(flattenNodes(nodes).map((node) => node.id));
  return ids.filter((id) => existing.has(id));
}
