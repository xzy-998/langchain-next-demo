/**
 * 素材引用与动作树遍历工具：
 * 递归检查页面背景、旁白、图片节点与交互动作（含条件分支）对素材的引用，
 * 并在删除素材时安全清理引用，避免悬空 assetId。
 */

import { flattenNodes } from './animation';
import { createId } from './ids';
import type { Action, Asset, Interaction, Page, SceneNode } from './types';

/** 深度优先遍历动作列表（含条件分支的 then / else 子动作） */
export function forEachAction(actions: Action[], visit: (action: Action) => void): void {
  for (const action of actions) {
    visit(action);
    if (action.type === 'branch') {
      forEachAction(action.then ?? [], visit);
      forEachAction(action.else ?? [], visit);
    }
  }
}

/** 判断动作列表（含分支）是否引用了指定素材 */
export function actionsReferenceAsset(actions: Action[], assetId: string): boolean {
  let found = false;
  forEachAction(actions, (action) => {
    if (action.type === 'playAudio' && action.assetId === assetId) found = true;
  });
  return found;
}

/** 判断交互列表（含动作条件分支）是否引用了指定素材 */
export function interactionsReferenceAsset(interactions: Interaction[], assetId: string): boolean {
  return interactions.some((interaction) => actionsReferenceAsset(interaction.actions ?? [], assetId));
}

/** 删除动作列表中指向指定素材的播放音频动作，递归处理分支并保持其他动作不变 */
export function cleanAssetReferencesInActions(actions: Action[], assetId: string): Action[] {
  const result: Action[] = [];
  for (const action of actions) {
    if (action.type === 'playAudio' && action.assetId === assetId) continue;
    if (action.type === 'branch') {
      result.push({
        ...action,
        then: cleanAssetReferencesInActions(action.then ?? [], assetId),
        else: cleanAssetReferencesInActions(action.else ?? [], assetId),
      });
    } else {
      result.push(action);
    }
  }
  return result;
}

/** 清理交互列表中所有指向被删素材的播放音频动作 */
export function cleanAssetReferencesInInteractions(interactions: Interaction[], assetId: string): void {
  for (const interaction of interactions) {
    interaction.actions = cleanAssetReferencesInActions(interaction.actions ?? [], assetId);
  }
}

/** 判断页面（背景、旁白、节点与交互动作）是否引用了指定素材 */
export function pageReferencesAsset(page: Page, assetId: string): boolean {
  if (page.background.type === 'image' && page.background.imageAssetId === assetId) return true;
  if (page.narration && page.narration.assetId === assetId) return true;
  for (const node of flattenNodes(page.nodes)) {
    if (node.type === 'image' && node.assetId === assetId) return true;
    if (interactionsReferenceAsset(node.interactions ?? [], assetId)) return true;
  }
  return interactionsReferenceAsset(page.interactions ?? [], assetId);
}

/** 收集节点树（含分组子节点、图片与交互动作）引用的全部素材 ID */
export function collectNodeAssetIds(nodes: SceneNode[]): string[] {
  const ids = new Set<string>();
  for (const node of flattenNodes(nodes)) {
    if (node.type === 'image' && node.assetId) ids.add(node.assetId);
    for (const interaction of node.interactions ?? []) {
      forEachAction(interaction.actions ?? [], (action) => {
        if (action.type === 'playAudio' && action.assetId) ids.add(action.assetId);
      });
    }
  }
  return [...ids];
}

/** 收集页面背景、旁白、节点与页面交互引用的全部素材 ID */
export function collectPageAssetIds(page: Pick<Page, 'background' | 'narration' | 'nodes' | 'interactions'>): string[] {
  const ids = new Set<string>(collectNodeAssetIds(page.nodes ?? []));
  if (page.background?.type === 'image' && page.background.imageAssetId) ids.add(page.background.imageAssetId);
  if (page.narration?.assetId) ids.add(page.narration.assetId);
  for (const interaction of page.interactions ?? []) {
    forEachAction(interaction.actions ?? [], (action) => {
      if (action.type === 'playAudio' && action.assetId) ids.add(action.assetId);
    });
  }
  return [...ids];
}

/** 深拷贝动作，并按素材 ID 映射重写 playAudio 动作的素材引用 */
function remapActionsAssetIds(actions: Action[], idMap: Map<string, string>): Action[] {
  return actions.map((action) => {
    if (action.type === 'branch') {
      return {
        ...action,
        then: remapActionsAssetIds(action.then ?? [], idMap),
        else: remapActionsAssetIds(action.else ?? [], idMap),
      };
    }
    if (action.type === 'playAudio') {
      const mapped = idMap.get(action.assetId);
      return mapped ? { ...action, assetId: mapped } : action;
    }
    return action;
  });
}

/** 原地重映射节点树中图片与交互动作的素材引用（用于模板/组件实例化后的副本） */
export function remapNodeAssetReferences(nodes: SceneNode[], idMap: Map<string, string>): void {
  if (idMap.size === 0) return;
  for (const node of nodes) {
    if (node.type === 'image') {
      const mapped = idMap.get(node.assetId);
      if (mapped) node.assetId = mapped;
    }
    for (const interaction of node.interactions) {
      if (interaction.actions.length === 0) continue;
      const next = remapActionsAssetIds(interaction.actions, idMap);
      interaction.actions = next;
    }
    if (node.type === 'group') remapNodeAssetReferences(node.children, idMap);
  }
}

/** 原地重映射页面背景、节点与页面交互中的素材引用 */
export function remapPageAssetReferences(page: Pick<Page, 'background' | 'nodes' | 'interactions'>, idMap: Map<string, string>): void {
  if (idMap.size === 0) return;
  if (page.background.type === 'image') {
    const mapped = idMap.get(page.background.imageAssetId);
    if (mapped) page.background.imageAssetId = mapped;
  }
  remapNodeAssetReferences(page.nodes, idMap);
  for (const interaction of page.interactions ?? []) {
    interaction.actions = remapActionsAssetIds(interaction.actions ?? [], idMap);
  }
}

/**
 * 把模板/组件携带的素材合并进目标项目：目标项目已有同 ID 且内容相同的素材时直接复用，
 * 否则生成新 ID 加入项目，返回新增素材列表与旧 ID→新 ID 映射。
 */
export function mergeTemplateAssets(
  templateAssets: Asset[] | undefined,
  existing: Asset[],
): { added: Asset[]; idMap: Map<string, string> } {
  const idMap = new Map<string, string>();
  const added: Asset[] = [];
  for (const asset of templateAssets ?? []) {
    if (!asset || !asset.id) continue;
    const same = existing.find((item) => item.id === asset.id && item.dataUrl === asset.dataUrl);
    if (same) {
      idMap.set(asset.id, same.id);
      continue;
    }
    const newId = createId('asset');
    idMap.set(asset.id, newId);
    const copy: Asset = { ...asset, id: newId };
    added.push(copy);
    existing.push(copy);
  }
  return { added, idMap };
}
