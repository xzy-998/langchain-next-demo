/**
 * 「我的模板」页面存取：把当前页保存为页面模板，
 * 浏览器模式写入 localStorage；桌面端与开发服务模式由 storage.ts 读取文件后初始化缓存，
 * 读写走内存缓存并经 fileBackend 异步落盘到本地文件。
 * 实例化时对页面 ID、节点 ID、动画与交互引用做全量重映射，合并变量时生成新变量 ID。
 */

import { collectNodeAssetIds } from '@/shared/assetReferences';
import { createId } from '@/shared/ids';
import { clonePage } from '@/shared/nodeOps';
import type { Asset, Page, PageBackground, PageTransition, SceneNode, Variable } from '@/shared/types';
import { queueSnippetWrite } from './fileBackend';

/** 已保存的页面模板：保存页面名称、背景、过渡与全部节点，以及需要的项目变量与引用素材 */
export interface SavedPageTemplate {
  id: string;
  name: string;
  createdAt: string;
  page: {
    name: string;
    background: PageBackground;
    transition: PageTransition;
    nodes: SceneNode[];
  };
  variables: Variable[];
  /** 模板节点与背景图片引用的素材快照，用于跨项目复用 */
  assets?: Asset[];
}

/** localStorage 中保存页面模板的键名 */
export const PAGE_TEMPLATE_STORAGE_KEY = 'pixi-lowcode.page-templates.v1';

/** 文件存储模式标记：应用启动读取文件后置为 true，此时读写走内存缓存并异步落盘 */
let fileBacked = false;
/** 文件存储模式下的模板内存缓存，避免每次读取都走异步 IPC */
let fileTemplates: SavedPageTemplate[] = [];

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

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** 校验节点基本形状：包含 ID、类型、名称、有效位置尺寸，以及实例化所需的动画/交互数组与分组子节点 */
function isNodeShape(value: unknown): value is SceneNode {
  if (!isRecord(value)) return false;
  if (!isString(value.id) || !value.id.trim()) return false;
  if (!isString(value.type) || !value.type) return false;
  if (!isString(value.name)) return false;
  if (!isFiniteNumber(value.x) || !isFiniteNumber(value.y) || !isFiniteNumber(value.width) || !isFiniteNumber(value.height)) return false;
  if (!Array.isArray(value.animations) || !Array.isArray(value.interactions)) return false;
  if (value.type === 'group') {
    if (!Array.isArray(value.children) || !value.children.every(isNodeShape)) return false;
  }
  return true;
}

/** 校验页面背景基本形状 */
function isBackgroundShape(value: unknown): value is PageBackground {
  if (!isRecord(value)) return false;
  return isString(value.type) && isString(value.color) && isString(value.color2);
}

/** 校验页面过渡基本形状 */
function isTransitionShape(value: unknown): value is PageTransition {
  if (!isRecord(value)) return false;
  return isString(value.type) && isFiniteNumber(value.duration) && isString(value.easing);
}

/** 校验变量基本形状 */
function isVariableShape(value: unknown): value is Variable {
  if (!isRecord(value)) return false;
  return isString(value.id) && isString(value.name) && isString(value.initial);
}

/** 校验素材快照基本形状 */
function isAssetShape(value: unknown): value is Asset {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.name) &&
    (value.kind === 'image' || value.kind === 'audio') &&
    isString(value.mime) &&
    isString(value.dataUrl)
  );
}

/** 校验已保存模板的基本结构，过滤损坏或手工篡改的坏数据 */
function isSavedPageTemplate(value: unknown): value is SavedPageTemplate {
  if (!isRecord(value)) return false;
  if (!isString(value.id) || !value.id.trim()) return false;
  if (!isString(value.name)) return false;
  if (!isString(value.createdAt)) return false;
  if (!isRecord(value.page)) return false;
  const page = value.page;
  if (!isString(page.name)) return false;
  if (!isBackgroundShape(page.background)) return false;
  if (!isTransitionShape(page.transition)) return false;
  if (!Array.isArray(page.nodes) || !page.nodes.every(isNodeShape)) return false;
  if (!Array.isArray(value.variables) || !value.variables.every(isVariableShape)) return false;
  if (value.assets !== undefined && (!Array.isArray(value.assets) || !value.assets.every(isAssetShape))) return false;
  return true;
}

/** 解析页面模板 JSON 文本，过滤损坏或手工篡改的坏数据 */
export function parseSavedPageTemplates(raw: string | null): SavedPageTemplate[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedPageTemplate);
  } catch {
    return [];
  }
}

/** 用文件存储读取的列表初始化内存缓存；结构不合法的条目会被过滤 */
export function primeSavedPageTemplates(list: unknown[]): void {
  fileBacked = true;
  fileTemplates = Array.isArray(list) ? list.filter(isSavedPageTemplate) : [];
}

/** 退出文件存储模式并清空缓存（供单元测试与初始化失败回退使用） */
export function resetFileBackedPageTemplates(): void {
  fileBacked = false;
  fileTemplates = [];
}

/** 写入模板列表；返回是否成功写入（存储不可用或超出配额时返回 false，文件模式异步落盘失败时通知界面） */
function writeTemplates(list: SavedPageTemplate[]): boolean {
  if (fileBacked) {
    fileTemplates = list;
    void queueSnippetWrite('page-templates', list);
    return true;
  }
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(PAGE_TEMPLATE_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    // 隐私模式禁用存储或配额不足时忽略写入失败
    return false;
  }
}

/** 读取全部已保存页面模板；文件模式返回缓存副本，浏览器模式读取 localStorage（异常或结构不符时返回空数组并过滤坏条目） */
export function loadSavedPageTemplates(): SavedPageTemplate[] {
  if (fileBacked) return cloneJson(fileTemplates);
  const storage = getStorage();
  if (!storage) return [];
  let raw: string | null = null;
  try {
    raw = storage.getItem(PAGE_TEMPLATE_STORAGE_KEY);
  } catch {
    return [];
  }
  return parseSavedPageTemplates(raw);
}

/** 把当前页保存为新的页面模板：深拷贝页面、变量与引用素材后追加到存储并返回新模板 */
export function savePageAsTemplate(name: string, page: Page, variables: Variable[], assets: Asset[] = []): SavedPageTemplate {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  const referenced = new Set(collectNodeAssetIds(page.nodes));
  if (page.background.type === 'image' && page.background.imageAssetId) referenced.add(page.background.imageAssetId);
  const template: SavedPageTemplate = {
    id: createId('ptpl'),
    name: trimmed || `${page.name} 模板`,
    createdAt: new Date().toISOString(),
    page: {
      name: page.name,
      background: cloneJson(page.background),
      transition: cloneJson(page.transition),
      nodes: cloneJson(page.nodes),
    },
    variables: cloneJson(variables),
    assets: cloneJson((assets ?? []).filter((asset) => referenced.has(asset.id))),
  };
  const list = loadSavedPageTemplates();
  writeTemplates([...list, template]);
  return template;
}

/** 按 ID 删除已保存的页面模板 */
export function deleteSavedPageTemplate(id: string): void {
  if (!id) return;
  const list = loadSavedPageTemplates().filter((item) => item.id !== id);
  writeTemplates(list);
}

/**
 * 由已保存模板生成可插入项目的页面与变量：
 * 通过 clonePage 重映射页面 ID、节点 ID、动画与交互引用；变量生成新 ID 并保留名称与初始值。
 */
export function instantiateSavedTemplate(template: SavedPageTemplate): { page: Page; variables: Variable[]; assets: Asset[] } {
  const sourcePage: Page = {
    id: createId('p'),
    name: template.page.name,
    background: cloneJson(template.page.background),
    nodes: template.page.nodes,
    transition: cloneJson(template.page.transition),
    interactions: [],
    notes: '',
    autoAdvanceSec: 0,
    narration: null,
  };
  const page = clonePage(sourcePage, template.page.name);
  const variables: Variable[] = template.variables.map((variable) => ({
    id: createId('v'),
    name: variable.name,
    initial: variable.initial,
  }));
  const assets: Asset[] = cloneJson(template.assets ?? []);
  return { page, variables, assets };
}
