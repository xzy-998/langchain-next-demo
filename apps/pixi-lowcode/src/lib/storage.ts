/**
 * 本地项目存储适配层：
 * - 桌面端（window.pixiDesktop）：通过 Electron 主进程把项目、版本与模板写入本地数据目录；
 * - Vite 开发服务：通过 /__dev/pixi-storage 接口读写项目内 .pixi-data 目录；
 * - 生产网页端：沿用 IndexedDB 保存完整项目与历史版本（localStorage 保存我的模板与我的组件）。
 * 读取时统一做数据规范化，损坏记录会被跳过。
 */

import { normalizeProject } from '../shared/validation';
import type { Project } from '../shared/types';
import {
  detectFileBackend,
  flushSnippetWrites,
  getDesktopStorageBridge,
  getFileBackend,
  getStorageInitError,
  markDesktopStorageReady,
  notifyStorageError,
  onStorageError,
  registerDesktopFlush,
  setFileBackend,
  setSnippetWritesBlocked,
  type FileBackend,
} from './fileBackend';
import { COMPONENT_SNIPPET_STORAGE_KEY, parseSavedComponents, primeSavedComponents } from './componentSnippets';
import { PAGE_TEMPLATE_STORAGE_KEY, parseSavedPageTemplates, primeSavedPageTemplates } from './snippets';
import type { ProjectVersionRecord, SnippetKind, StorageInfo, StorageStats } from './storageTypes';

export type { ProjectVersionRecord, StorageInfo, StorageStats } from './storageTypes';
export { flushSnippetWrites as flushStorageWrites, getStorageInitError, markDesktopStorageReady, onStorageError, registerDesktopFlush };

const DB_NAME = 'pixi-lowcode-workshop';
const DB_VERSION = 2;
const STORE_NAME = 'projects';
const VERSIONS_STORE_NAME = 'versions';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前环境不支持本地项目存储'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    let settled = false;
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      // v2 新增历史版本仓库，按项目 ID 查询同一项目的快照列表
      if (!db.objectStoreNames.contains(VERSIONS_STORE_NAME)) {
        const versionStore = db.createObjectStore(VERSIONS_STORE_NAME, { keyPath: 'id' });
        versionStore.createIndex('projectId', 'projectId', { unique: false });
      }
    };
    // 旧标签页仍占用低版本连接时浏览器会阻塞升级：直接报错提示关闭旧页面，避免列表加载一直挂起
    request.onblocked = () => {
      if (settled) return;
      settled = true;
      dbPromise = null;
      reject(new Error('本地存储被其他标签页占用，请关闭其他标签页后重试'));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (settled) {
        db.close();
        return;
      }
      settled = true;
      // 新标签页请求升级数据库时主动关闭旧连接，避免阻塞新版本页面打开
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      if (settled) return;
      settled = true;
      dbPromise = null;
      reject(request.error ?? new Error('无法打开本地项目数据库'));
    };
  });
  dbPromise = opening;
  // 打开失败（含被阻塞或版本升级失败）后清除缓存，允许用户稍后重试
  opening.catch(() => {
    if (dbPromise === opening) dbPromise = null;
  });
  return opening;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('本地存储操作失败'));
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 规范化项目列表并过滤损坏记录，按更新时间倒序排列 */
function normalizeProjectList(items: unknown[]): Project[] {
  const list = items
    .map((item) => {
      try {
        return normalizeProject(item);
      } catch {
        return null;
      }
    })
    .filter((item): item is Project => item !== null);
  list.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
  return list;
}

/** 过滤并规范化指定项目的版本记录，按 createdAt 倒序返回；损坏记录会被跳过 */
function collectVersionRecords(items: unknown[], projectId: string): ProjectVersionRecord[] {
  const list: ProjectVersionRecord[] = [];
  for (const item of items) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string' || !item.id.trim()) continue;
    if (typeof item.projectId !== 'string' || item.projectId !== projectId) continue;
    if (typeof item.createdAt !== 'number' || !Number.isFinite(item.createdAt)) continue;
    if (typeof item.label !== 'string') continue;
    if (!isRecord(item.project)) continue;
    try {
      const project = normalizeProject(item.project);
      list.push({
        id: item.id,
        projectId: item.projectId,
        createdAt: item.createdAt,
        label: item.label.trim() || '未命名版本',
        project,
      });
    } catch {
      // 损坏版本数据直接跳过，避免影响其他历史版本展示
    }
  }
  list.sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
  return list;
}

/** 列出全部本地项目，按更新时间倒序排列 */
export async function listProjects(): Promise<Project[]> {
  const fileBackend = getFileBackend();
  if (fileBackend) {
    const raw = await fileBackend.listProjects();
    return normalizeProjectList(Array.isArray(raw) ? raw : []);
  }
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(normalizeProjectList(request.result as unknown[]));
    request.onerror = () => reject(request.error ?? new Error('读取本地项目列表失败'));
  });
}

/** 按项目 ID 读取项目，不存在时返回 null */
export async function getProject(id: string): Promise<Project | null> {
  const fileBackend = getFileBackend();
  if (fileBackend) {
    const record = await fileBackend.getProject(id);
    if (!record) return null;
    try {
      return normalizeProject(record);
    } catch {
      return null;
    }
  }
  const db = await openDatabase();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const record = await requestToPromise(tx.objectStore(STORE_NAME).get(id));
  if (!record) return null;
  try {
    return normalizeProject(record);
  } catch {
    return null;
  }
}

/** 写入或更新项目记录 */
export async function putProject(project: Project): Promise<void> {
  const normalized = { ...project, updatedAt: project.updatedAt || new Date().toISOString() };
  const fileBackend = getFileBackend();
  if (fileBackend) {
    await fileBackend.putProject(normalized);
    return;
  }
  const db = await openDatabase();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await requestToPromise(tx.objectStore(STORE_NAME).put(normalized));
}

/** 删除指定项目，同时清理其历史版本 */
export async function deleteProject(id: string): Promise<void> {
  const fileBackend = getFileBackend();
  if (fileBackend) {
    await fileBackend.deleteProject(id);
    return;
  }
  const db = await openDatabase();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await requestToPromise(tx.objectStore(STORE_NAME).delete(id));
  await deleteProjectVersionsOfProject(id);
}

/** 列出指定项目的全部历史版本，按 createdAt 倒序返回；损坏或规范化失败的记录会被跳过 */
export async function listProjectVersions(projectId: string): Promise<ProjectVersionRecord[]> {
  if (!projectId) return [];
  const fileBackend = getFileBackend();
  if (fileBackend) {
    const raw = await fileBackend.listVersions(projectId);
    return collectVersionRecords(Array.isArray(raw) ? raw : [], projectId);
  }
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VERSIONS_STORE_NAME, 'readonly');
    const index = tx.objectStore(VERSIONS_STORE_NAME).index('projectId');
    const request = index.getAll(projectId);
    request.onsuccess = () => resolve(collectVersionRecords(request.result as unknown[], projectId));
    request.onerror = () => reject(request.error ?? new Error('读取项目历史版本失败'));
  });
}

/** 写入一条项目历史版本记录 */
export async function putProjectVersion(record: ProjectVersionRecord): Promise<void> {
  const fileBackend = getFileBackend();
  if (fileBackend) {
    await fileBackend.putVersion(record);
    return;
  }
  const db = await openDatabase();
  const tx = db.transaction(VERSIONS_STORE_NAME, 'readwrite');
  await requestToPromise(tx.objectStore(VERSIONS_STORE_NAME).put(record));
}

/** 按 ID 删除一条项目历史版本 */
export async function deleteProjectVersion(id: string): Promise<void> {
  const fileBackend = getFileBackend();
  if (fileBackend) {
    await fileBackend.deleteVersion(id);
    return;
  }
  const db = await openDatabase();
  const tx = db.transaction(VERSIONS_STORE_NAME, 'readwrite');
  await requestToPromise(tx.objectStore(VERSIONS_STORE_NAME).delete(id));
}

/** 删除某个项目的全部历史版本（删除项目或清理快照时使用） */
export async function deleteProjectVersionsOfProject(projectId: string): Promise<void> {
  if (!projectId) return;
  const fileBackend = getFileBackend();
  if (fileBackend) {
    await fileBackend.deleteVersions(projectId);
    return;
  }
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(VERSIONS_STORE_NAME, 'readwrite');
    const store = tx.objectStore(VERSIONS_STORE_NAME);
    const request = store.index('projectId').getAllKeys(projectId);
    request.onsuccess = () => {
      // 在同一事务回调中同步发出删除请求，避免事务提前提交
      for (const key of request.result) store.delete(key);
    };
    request.onerror = () => reject(request.error ?? new Error('读取项目历史版本失败'));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('清理项目历史版本失败'));
    tx.onabort = () => reject(tx.error ?? new Error('清理项目历史版本已中止'));
  });
}

let storageInitialized = false;
let activeKind: StorageInfo['kind'] = 'browser';
let activeLabel = '浏览器本地存储（IndexedDB）';
let activeDirectory = '';

/** 安全读取浏览器 localStorage 的旧数据，用于首次启用文件存储时迁移 */
function readLegacyLocalStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 移除已迁移到文件的旧 localStorage 键，避免重复存储 */
function removeLegacyLocalStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // 清理旧键失败不影响文件存储使用
  }
}

/** 文件模式下标错/我的模板缓存写入口，统一封装两类资产的初始化逻辑 */
function primeSnippets(kind: SnippetKind, records: unknown[]): void {
  if (kind === 'page-templates') primeSavedPageTemplates(records);
  else primeSavedComponents(records);
}

/** 解析旧 localStorage 中的模板/组件文本 */
function parseLegacySnippets(kind: SnippetKind, raw: string | null): unknown[] {
  return kind === 'page-templates' ? parseSavedPageTemplates(raw) : parseSavedComponents(raw);
}

/**
 * 读取文件存储中的我的模板/我的组件并初始化缓存：
 * 文件不存在时把旧 localStorage 数据迁移到文件并移除旧键；读取失败时以空列表启动并提示界面。
 */
async function initSnippetFileStorage(backend: FileBackend, kind: SnippetKind): Promise<void> {
  const label = kind === 'page-templates' ? '我的模板' : '我的组件';
  const legacyKey = kind === 'page-templates' ? PAGE_TEMPLATE_STORAGE_KEY : COMPONENT_SNIPPET_STORAGE_KEY;
  try {
    const records = await backend.readSnippets(kind);
    if (records !== null) {
      primeSnippets(kind, Array.isArray(records) ? records : []);
      setSnippetWritesBlocked(kind, false);
      return;
    }
    const legacy = parseLegacySnippets(kind, readLegacyLocalStorage(legacyKey));
    primeSnippets(kind, legacy);
    setSnippetWritesBlocked(kind, false);
    if (legacy.length === 0) return;
    try {
      await backend.writeSnippets(kind, legacy);
      removeLegacyLocalStorage(legacyKey);
    } catch (error) {
      notifyStorageError(`迁移${label}到本地文件失败：${error instanceof Error ? error.message : '未知错误'}`);
    }
  } catch (error) {
    primeSnippets(kind, []);
    // 读取失败时暂停写回，避免后续保存用空缓存生成的列表覆盖原文件
    setSnippetWritesBlocked(kind, true);
    notifyStorageError(
      `读取${label}文件失败：${error instanceof Error ? error.message : '未知错误'}；为避免覆盖原文件，本次会话已暂停保存${label}`,
    );
  }
}

/**
 * 应用启动前初始化存储：优先检测桌面端与开发服务的本地文件存储，
 * 读取我的模板与我的组件后完成初始化；都不可用时回退到浏览器 IndexedDB / localStorage。
 */
export async function initStorage(): Promise<void> {
  if (storageInitialized) return;
  storageInitialized = true;
  const backend = await detectFileBackend();
  if (backend) {
    setFileBackend(backend);
    activeKind = backend.kind;
    activeLabel = backend.kind === 'desktop' ? '桌面端本地文件存储' : '开发服务器本地文件存储';
    try {
      const info = await backend.info();
      activeDirectory = info && typeof info.directory === 'string' ? info.directory : '';
    } catch (error) {
      notifyStorageError(`读取数据目录失败：${error instanceof Error ? error.message : '未知错误'}`);
    }
    await initSnippetFileStorage(backend, 'page-templates');
    await initSnippetFileStorage(backend, 'components');
    return;
  }
  activeKind = 'browser';
  activeLabel = '浏览器本地存储（IndexedDB）';
  activeDirectory = '';
  const initError = getStorageInitError();
  if (initError) notifyStorageError(initError);
}

/** 返回当前存储后端信息，供首页数据存储弹窗展示 */
export function getStorageInfo(): StorageInfo {
  return {
    kind: activeKind,
    label: activeLabel,
    directory: activeDirectory,
    canChangeDirectory: activeKind === 'desktop',
    canOpenDirectory: activeKind === 'desktop',
  };
}

/** 读取当前存储用量：文件模式返回数据目录、项目数、版本数与占用字节；浏览器模式返回 null */
export async function getStorageStats(): Promise<StorageStats | null> {
  const backend = getFileBackend();
  if (!backend) return null;
  const stats = await backend.stats();
  if (stats && typeof stats.directory === 'string' && stats.directory) activeDirectory = stats.directory;
  return stats;
}

/** 打开系统目录选择框（仅桌面端），用户取消时返回空字符串 */
export async function chooseDataDirectory(): Promise<string> {
  const backend = getFileBackend();
  const bridge = getDesktopStorageBridge();
  if (!backend || backend.kind !== 'desktop' || !bridge) throw new Error('仅桌面端支持更换数据目录');
  return (await bridge.chooseDirectory()) || '';
}

/** 更换数据存储目录（仅桌面端）：等待待写模板落盘后搬迁数据并记录新目录，返回新目录路径 */
export async function changeDataDirectory(target: string): Promise<string> {
  const backend = getFileBackend();
  const bridge = getDesktopStorageBridge();
  if (!backend || backend.kind !== 'desktop' || !bridge) throw new Error('仅桌面端支持更换数据目录');
  await flushSnippetWrites();
  const directory = await bridge.setDirectory(target);
  if (directory) activeDirectory = directory;
  return directory;
}

/** 在系统文件管理器中打开当前数据目录（仅桌面端） */
export async function openDataDirectory(): Promise<void> {
  const backend = getFileBackend();
  const bridge = getDesktopStorageBridge();
  if (!backend || backend.kind !== 'desktop' || !bridge) throw new Error('仅桌面端支持打开数据目录');
  await bridge.openDirectory();
}

/** 读取用于列表展示的精简信息，减少首页不必要的完整反序列化开销 */
export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  createdAt: string;
  pageCount: number;
  thumbnail?: {
    background: string;
    background2: string;
    gradient: boolean;
    marks: { x: number; y: number; w: number; h: number; color: string; radius: number }[];
    canvasWidth: number;
    canvasHeight: number;
  };
}
