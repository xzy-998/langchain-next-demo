/**
 * 「我的组件」存取：把一组顶层节点保存为可复用组件片段，
 * 浏览器模式写入 localStorage；桌面端与开发服务模式由 storage.ts 读取文件后初始化缓存，
 * 读写走内存缓存并经 fileBackend 异步落盘到本地文件。
 * 实例化时统一生成新节点/动画/交互 ID，并重映射批内节点与动画片段引用。
 */

import { collectNodeAssetIds } from '@/shared/assetReferences';
import { createId } from '@/shared/ids';
import { cloneNodeDeep, remapClonedReferences } from '@/shared/nodeOps';
import type { Action, Asset, SceneNode } from '@/shared/types';
import { queueSnippetWrite } from './fileBackend';

/** 已保存的可复用组件：节点坐标相对包围盒左上角，width/height 为整体包围盒尺寸 */
export interface SavedComponent {
  id: string;
  name: string;
  createdAt: string;
  width: number;
  height: number;
  nodes: SceneNode[];
  /** 组件内图片与音频动作引用的素材快照，用于跨项目复用 */
  assets?: Asset[];
}

/** 保存组件时可传入的模板数据 */
export interface SaveComponentInput {
  name: string;
  nodes: SceneNode[];
  width?: number;
  height?: number;
  createdAt?: string;
  /** 当前项目素材列表，保存时只保留组件实际引用的条目 */
  assets?: Asset[];
}

/** localStorage 中保存组件的键名 */
export const COMPONENT_SNIPPET_STORAGE_KEY = 'pixi-lowcode.component-snippets.v1';

/** 文件存储模式标记：应用启动读取文件后置为 true，此时读写走内存缓存并异步落盘 */
let fileBacked = false;
/** 文件存储模式下的组件内存缓存，避免每次读取都走异步 IPC */
let fileComponents: SavedComponent[] = [];

/** 深拷贝纯数据，避免把 Vue 响应式代理写入存储 */
function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 安全获取 localStorage；非浏览器环境或访问受限时返回 null */
function getStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function positiveDimension(value: unknown): number | null {
  return isFiniteNumber(value) && value > 0 ? value : null;
}

/** 校验节点基本形状，分组节点递归校验 children */
function isNodeShape(value: unknown): value is SceneNode {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || !value.id.trim()) return false;
  if (typeof value.type !== 'string' || !value.type) return false;
  if (typeof value.name !== 'string') return false;
  if (!isFiniteNumber(value.x) || !isFiniteNumber(value.y)) return false;
  if (!isFiniteNumber(value.width) || !isFiniteNumber(value.height)) return false;
  if (!Array.isArray(value.animations) || !Array.isArray(value.interactions)) return false;
  if (value.type === 'group') {
    if (!Array.isArray(value.children) || !value.children.every(isNodeShape)) return false;
  }
  return true;
}

/** 校验已保存组件的结构，过滤损坏记录 */
function isSavedComponent(value: unknown): value is SavedComponent {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || !value.id.trim()) return false;
  if (typeof value.name !== 'string') return false;
  if (typeof value.createdAt !== 'string' || !value.createdAt.trim()) return false;
  if (!isFiniteNumber(value.width) || value.width <= 0) return false;
  if (!isFiniteNumber(value.height) || value.height <= 0) return false;
  if (!Array.isArray(value.nodes) || value.nodes.length === 0) return false;
  if (!value.nodes.every(isNodeShape)) return false;
  if (value.assets !== undefined) {
    if (!Array.isArray(value.assets)) return false;
    for (const asset of value.assets) {
      if (!isRecord(asset)) return false;
      if (typeof asset.id !== 'string' || typeof asset.name !== 'string') return false;
      if (asset.kind !== 'image' && asset.kind !== 'audio') return false;
      if (typeof asset.mime !== 'string' || typeof asset.dataUrl !== 'string') return false;
    }
  }
  return true;
}

/** 计算顶层节点的整体视觉包围盒（计入旋转后的外接矩形） */
function boundsOfNodes(nodes: SceneNode[]): { x: number; y: number; width: number; height: number } {
  if (nodes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const node of nodes) {
    const rad = (node.rotation * Math.PI) / 180;
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    const halfW = (Math.abs(Math.cos(rad)) * node.width + Math.abs(Math.sin(rad)) * node.height) / 2;
    const halfH = (Math.abs(Math.sin(rad)) * node.width + Math.abs(Math.cos(rad)) * node.height) / 2;
    minX = Math.min(minX, cx - halfW);
    minY = Math.min(minY, cy - halfH);
    maxX = Math.max(maxX, cx + halfW);
    maxY = Math.max(maxY, cy + halfH);
  }
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/** 解析 localStorage 中的组件 JSON 文本，过滤结构不完整的记录 */
export function parseSavedComponents(raw: string | null): SavedComponent[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedComponent);
  } catch {
    return [];
  }
}

/** 用文件存储读取的列表初始化内存缓存；结构不完整的条目会被过滤 */
export function primeSavedComponents(list: unknown[]): void {
  fileBacked = true;
  fileComponents = Array.isArray(list) ? list.filter(isSavedComponent) : [];
}

/** 退出文件存储模式并清空缓存（供单元测试与初始化失败回退使用） */
export function resetFileBackedComponents(): void {
  fileBacked = false;
  fileComponents = [];
}

/** 写入组件列表；返回是否成功写入（存储不可用或超出配额时返回 false，文件模式异步落盘失败时通知界面） */
function writeComponents(list: SavedComponent[]): boolean {
  if (fileBacked) {
    fileComponents = list;
    void queueSnippetWrite('components', list);
    return true;
  }
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(COMPONENT_SNIPPET_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    // 隐私模式禁用存储或配额不足时忽略写入失败
    return false;
  }
}

/** 读取全部已保存组件；文件模式返回缓存副本，浏览器模式读取 localStorage（无存储环境返回空数组） */
export function loadSavedComponents(): SavedComponent[] {
  if (fileBacked) return cloneJson(fileComponents);
  const storage = getStorage();
  if (!storage) return [];
  try {
    return parseSavedComponents(storage.getItem(COMPONENT_SNIPPET_STORAGE_KEY));
  } catch {
    return [];
  }
}

/**
 * 把一组节点保存为组件模板：归一化顶层节点到相对坐标并记录整体宽高，
 * 写入存储后返回新模板；节点为空时返回空模板且不写入存储。
 */
export function saveComponentTemplate(name: string, nodes: SceneNode[]): SavedComponent;
export function saveComponentTemplate(input: SaveComponentInput): SavedComponent;
export function saveComponentTemplate(nameOrInput: string | SaveComponentInput, nodes?: SceneNode[]): SavedComponent {
  const input: SaveComponentInput =
    typeof nameOrInput === 'string'
      ? { name: nameOrInput, nodes: nodes ?? [] }
      : nameOrInput ?? { name: '', nodes: [] };
  const sourceNodes = Array.isArray(input.nodes) ? cloneJson(input.nodes) : [];
  const box = boundsOfNodes(sourceNodes);
  // 归一化坐标：平移顶层节点，使包围盒左上角落在 (0, 0)
  for (const node of sourceNodes) {
    node.x -= box.x;
    node.y -= box.y;
  }
  const trimmedName = typeof input.name === 'string' ? input.name.trim() : '';
  const referenced = new Set(collectNodeAssetIds(sourceNodes));
  const assets = cloneJson((input.assets ?? []).filter((asset) => referenced.has(asset.id)));
  const template: SavedComponent = {
    id: createId('cmp'),
    name: trimmedName || '未命名组件',
    createdAt: typeof input.createdAt === 'string' && input.createdAt ? input.createdAt : new Date().toISOString(),
    width: positiveDimension(input.width) ?? Math.round(box.width),
    height: positiveDimension(input.height) ?? Math.round(box.height),
    nodes: sourceNodes,
    assets,
  };
  if (template.nodes.length > 0) {
    const list = loadSavedComponents();
    writeComponents([...list, template]);
  }
  return template;
}

/** 按 ID 删除已保存组件 */
export function deleteSavedComponent(id: string): void {
  if (!id) return;
  const list = loadSavedComponents().filter((item) => item.id !== id);
  writeComponents(list);
}

/** 递归收集源节点与克隆节点的配对，建立旧节点 ID → 新节点 ID 与动画片段映射 */
function collectClipMaps(
  sources: SceneNode[],
  clones: SceneNode[],
  clipMaps: Map<string, Map<string, string>>,
): void {
  const visit = (source: SceneNode, clone: SceneNode): void => {
    const map = new Map<string, string>();
    source.animations.forEach((clip, index) => {
      const copy = clone.animations[index];
      if (copy) map.set(clip.id, copy.id);
    });
    clipMaps.set(source.id, map);
    if (source.type === 'group' && clone.type === 'group') {
      source.children.forEach((child, index) => {
        const childClone = clone.children[index];
        if (childClone) visit(child, childClone);
      });
    }
  };
  sources.forEach((source, index) => {
    const clone = clones[index];
    if (clone) visit(source, clone);
  });
}

/** 递归重映射动作中的节点引用与动画片段引用（含 condition branch 的 then/else） */
function remapActionReferences(
  action: Action,
  idMap: Map<string, string>,
  reverseIdMap: Map<string, string>,
  clipMaps: Map<string, Map<string, string>>,
): void {
  if (action.type === 'branch') {
    action.then.forEach((child) => remapActionReferences(child, idMap, reverseIdMap, clipMaps));
    action.else.forEach((child) => remapActionReferences(child, idMap, reverseIdMap, clipMaps));
    return;
  }
  if ('nodeId' in action && action.nodeId) {
    const mapped = idMap.get(action.nodeId);
    if (mapped) action.nodeId = mapped;
  }
  if (action.type === 'playAnimation' || action.type === 'stopAnimation') {
    if (!action.clipId) return;
    const oldNodeId = reverseIdMap.get(action.nodeId) ?? action.nodeId;
    const mappedClip = clipMaps.get(oldNodeId)?.get(action.clipId);
    if (mappedClip) action.clipId = mappedClip;
  }
}

/**
 * 补全一批深拷贝节点的引用映射：除节点 ID 外，同时把节点交互中
 * playAnimation / stopAnimation 的 clipId 映射到同批节点复制后的动画片段 ID。
 */
export function remapClonedBatchReferences(sources: SceneNode[], clones: SceneNode[], idMap: Map<string, string>): void {
  remapClonedReferences(clones, idMap);
  if (sources.length === 0 || clones.length === 0) return;
  const clipMaps = new Map<string, Map<string, string>>();
  collectClipMaps(sources, clones, clipMaps);
  const reverseIdMap = new Map<string, string>();
  for (const [oldId, newId] of idMap) reverseIdMap.set(newId, oldId);
  const visit = (node: SceneNode): void => {
    for (const interaction of node.interactions) {
      for (const action of interaction.actions) {
        remapActionReferences(action, idMap, reverseIdMap, clipMaps);
      }
    }
    if (node.type === 'group') node.children.forEach(visit);
  };
  clones.forEach(visit);
}

/**
 * 由已保存组件生成新节点数组：所有 ID 重新生成、引用重映射，
 * 并以 center 为包围盒中心放置；空模板或非法输入返回空数组。
 */
export function instantiateComponentTemplate(
  template: SavedComponent | null | undefined,
  center: { x: number; y: number } = { x: 0, y: 0 },
): SceneNode[] {
  if (!template || !Array.isArray(template.nodes) || template.nodes.length === 0) return [];
  const sources = cloneJson(template.nodes);
  const fallback = boundsOfNodes(sources);
  const width = positiveDimension(template.width) ?? fallback.width;
  const height = positiveDimension(template.height) ?? fallback.height;
  const centerX = isFiniteNumber(center?.x) ? center.x : 0;
  const centerY = isFiniteNumber(center?.y) ? center.y : 0;
  const offsetX = Math.round(centerX - width / 2);
  const offsetY = Math.round(centerY - height / 2);
  const idMap = new Map<string, string>();
  const clones = sources.map((source) => cloneNodeDeep(source, idMap, offsetX, offsetY));
  remapClonedBatchReferences(sources, clones, idMap);
  return clones;
}
