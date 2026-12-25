/**
 * 本地文件存储后端适配：
 * - 桌面端通过 preload 暴露的 IPC 桥接调用 Electron 主进程文件存储；
 * - Vite 开发服务通过 /__dev/pixi-storage 接口读写项目内 .pixi-data 目录；
 * 两者都不可用时返回 null，由 storage.ts 回退到浏览器 IndexedDB / localStorage。
 */

import type { SnippetKind, StorageStats } from './storageTypes';

/** 桌面端 preload 暴露的存储桥接接口（与 electron/preload.cjs 保持一致） */
export interface DesktopStorageBridge {
  info(): Promise<{ directory: string }>;
  stats(): Promise<StorageStats>;
  listProjects(): Promise<unknown[]>;
  getProject(id: string): Promise<unknown | null>;
  putProject(project: unknown): Promise<void>;
  deleteProject(id: string): Promise<void>;
  listVersions(projectId: string): Promise<unknown[]>;
  putVersion(record: unknown): Promise<void>;
  deleteVersion(id: string): Promise<void>;
  deleteVersions(projectId: string): Promise<void>;
  readSnippets(kind: SnippetKind): Promise<unknown[] | null>;
  writeSnippets(kind: SnippetKind, list: unknown[]): Promise<void>;
  chooseDirectory(): Promise<string>;
  setDirectory(target: string): Promise<string>;
  openDirectory(): Promise<void>;
  ready(): Promise<void>;
  onFlush(callback: () => Promise<void> | void): () => void;
}

/** 桌面端在 window 上挂载的桥接对象 */
export interface DesktopBridge {
  isDesktop: boolean;
  platform: string;
  storage: DesktopStorageBridge;
}

export type FileBackendKind = 'desktop' | 'dev-file';

/** 文件存储后端统一接口：桌面端 IPC 与开发服务 HTTP 接口实现同一套方法 */
export interface FileBackend {
  kind: FileBackendKind;
  info(): Promise<{ directory: string }>;
  stats(): Promise<StorageStats>;
  listProjects(): Promise<unknown[]>;
  getProject(id: string): Promise<unknown | null>;
  putProject(project: unknown): Promise<void>;
  deleteProject(id: string): Promise<void>;
  listVersions(projectId: string): Promise<unknown[]>;
  putVersion(record: unknown): Promise<void>;
  deleteVersion(id: string): Promise<void>;
  deleteVersions(projectId: string): Promise<void>;
  readSnippets(kind: SnippetKind): Promise<unknown[] | null>;
  writeSnippets(kind: SnippetKind, list: unknown[]): Promise<void>;
}

const DEV_STORAGE_BASE = '/__dev/pixi-storage';

let activeBackend: FileBackend | null = null;
let storageInitError = '';
let pendingSnippetWrites: Promise<void> = Promise.resolve();
let pendingErrors: string[] = [];
const blockedSnippetKinds = new Set<SnippetKind>();
const storageErrorListeners = new Set<(message: string) => void>();

/** 深拷贝纯数据，去掉 Vue 响应式代理后再跨 IPC / JSON 传输 */
function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 读取当前生效的文件存储后端；浏览器模式返回 null */
export function getFileBackend(): FileBackend | null {
  return activeBackend;
}

/** 设置当前生效的文件存储后端（由 storage.ts 初始化时调用） */
export function setFileBackend(backend: FileBackend | null): void {
  activeBackend = backend;
}

/** 读取桌面端文件存储检测失败时的错误信息 */
export function getStorageInitError(): string {
  return storageInitError;
}

/** 读取桌面端桥接对象（仅当检测到桌面端存储时返回） */
export function getDesktopStorageBridge(): DesktopStorageBridge | null {
  if (typeof window === 'undefined') return null;
  const desktop = (window as Window & { pixiDesktop?: DesktopBridge }).pixiDesktop;
  return desktop?.storage && typeof desktop.storage.chooseDirectory === 'function' ? desktop.storage : null;
}

/** 订阅存储错误提示；订阅时补发初始化阶段积压的错误信息 */
export function onStorageError(listener: (message: string) => void): () => void {
  storageErrorListeners.add(listener);
  if (pendingErrors.length > 0) {
    const queued = pendingErrors;
    pendingErrors = [];
    for (const message of queued) {
      try {
        listener(message);
      } catch {
        // 忽略监听器自身异常
      }
    }
  }
  return () => {
    storageErrorListeners.delete(listener);
  };
}

/** 通知界面显示存储错误；尚无监听器时暂存，待订阅后补发 */
export function notifyStorageError(message: string): void {
  if (!message) return;
  if (storageErrorListeners.size === 0) {
    pendingErrors = [...pendingErrors.slice(-4), message];
    return;
  }
  for (const listener of storageErrorListeners) {
    try {
      listener(message);
    } catch {
      // 忽略监听器自身异常
    }
  }
}

/** 桌面端实现：每次写入前做纯数据克隆，避免响应式代理无法跨上下文传输 */
function createDesktopBackend(bridge: DesktopStorageBridge): FileBackend {
  return {
    kind: 'desktop',
    info: () => bridge.info(),
    stats: () => bridge.stats(),
    listProjects: () => bridge.listProjects(),
    getProject: (id) => bridge.getProject(id),
    putProject: (project) => bridge.putProject(clonePlain(project)),
    deleteProject: (id) => bridge.deleteProject(id),
    listVersions: (projectId) => bridge.listVersions(projectId),
    putVersion: (record) => bridge.putVersion(clonePlain(record)),
    deleteVersion: (id) => bridge.deleteVersion(id),
    deleteVersions: (projectId) => bridge.deleteVersions(projectId),
    readSnippets: (kind) => bridge.readSnippets(kind),
    writeSnippets: (kind, list) => bridge.writeSnippets(kind, clonePlain(list)),
  };
}

/** 调用开发服务本地存储接口；携带自定义请求头与 JSON 内容类型以满足开发接口的来源校验 */
async function requestDevStorage<T>(base: string, route: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'X-Pixi-Storage': '1' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response: Response;
  try {
    response =
      body === undefined
        ? await fetch(`${base}${route}`, { method: 'GET', cache: 'no-store', headers })
        : await fetch(`${base}${route}`, {
            method: 'POST',
            cache: 'no-store',
            headers,
            body: JSON.stringify(body),
          });
  } catch (error) {
    throw new Error(`无法连接本地存储服务：${error instanceof Error ? error.message : '网络错误'}`);
  }
  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    if (response.ok) throw new Error('本地存储服务响应格式无效');
  }
  if (!response.ok) {
    const detail =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : '';
    throw new Error(detail || `本地存储请求失败（${response.status}）`);
  }
  return payload as T;
}

/** Vite 开发服务实现：与 electron/dev-middleware.cjs 的路由一一对应 */
function createDevFileBackend(base = DEV_STORAGE_BASE): FileBackend {
  return {
    kind: 'dev-file',
    info: () => requestDevStorage<{ directory: string }>(base, '/info'),
    stats: () => requestDevStorage<StorageStats>(base, '/stats', {}),
    listProjects: () => requestDevStorage<unknown[]>(base, '/list-projects', {}),
    getProject: (id) => requestDevStorage<unknown | null>(base, '/get-project', { id }),
    putProject: async (project) => {
      await requestDevStorage<{ ok: boolean }>(base, '/put-project', { project });
    },
    deleteProject: async (id) => {
      await requestDevStorage<{ ok: boolean }>(base, '/delete-project', { id });
    },
    listVersions: (projectId) => requestDevStorage<unknown[]>(base, '/list-versions', { projectId }),
    putVersion: async (record) => {
      await requestDevStorage<{ ok: boolean }>(base, '/put-version', { record });
    },
    deleteVersion: async (id) => {
      await requestDevStorage<{ ok: boolean }>(base, '/delete-version', { id });
    },
    deleteVersions: async (projectId) => {
      await requestDevStorage<{ ok: boolean }>(base, '/delete-versions', { projectId });
    },
    readSnippets: (kind) => requestDevStorage<unknown[] | null>(base, '/read-snippets', { kind }),
    writeSnippets: async (kind, list) => {
      await requestDevStorage<{ ok: boolean }>(base, '/write-snippets', { kind, list });
    },
  };
}

/** 检测可用文件后端：桌面端优先，其次 Vite 开发服务；都不可用时返回 null */
export async function detectFileBackend(): Promise<FileBackend | null> {
  storageInitError = '';
  if (typeof window === 'undefined') return null;
  const desktop = (window as Window & { pixiDesktop?: DesktopBridge }).pixiDesktop;
  if (desktop?.storage && typeof desktop.storage.info === 'function' && typeof desktop.storage.chooseDirectory === 'function') {
    const backend = createDesktopBackend(desktop.storage);
    try {
      await backend.info();
      return backend;
    } catch (error) {
      storageInitError = `桌面端文件存储不可用，已回退浏览器本地存储：${error instanceof Error ? error.message : '未知错误'}`;
      return null;
    }
  }
  const isDev = Boolean(import.meta.env && import.meta.env.DEV);
  if (!isDev) return null;
  try {
    const payload = await requestDevStorage<{ directory?: unknown }>(DEV_STORAGE_BASE, '/info');
    if (payload && typeof payload.directory === 'string' && payload.directory) return createDevFileBackend();
  } catch {
    // 开发接口未启用时回退到浏览器本地存储
  }
  return null;
}

/**
 * 标记某类模板文件的写入是否暂停：启动读取失败（文件损坏或被占用）时暂停写回，
 * 避免以空缓存覆盖原文件导致历史模板/组件丢失；成功读取或迁移后恢复写入。
 */
export function setSnippetWritesBlocked(kind: SnippetKind, blocked: boolean): void {
  if (blocked) blockedSnippetKinds.add(kind);
  else blockedSnippetKinds.delete(kind);
}

/** 把我的模板/我的组件写入文件存储并串行排队；失败时通知界面但不阻断后续写入 */
export function queueSnippetWrite(kind: SnippetKind, list: unknown[]): Promise<void> {
  const backend = activeBackend;
  if (!backend) return Promise.resolve();
  const label = kind === 'page-templates' ? '我的模板' : '我的组件';
  if (blockedSnippetKinds.has(kind)) {
    notifyStorageError(`保存${label}失败：原文件读取失败，已暂停写入以避免覆盖数据目录中的文件`);
    return Promise.resolve();
  }
  const snapshot = clonePlain(list);
  const operation = pendingSnippetWrites.then(async () => {
    try {
      await backend.writeSnippets(kind, snapshot);
    } catch (error) {
      notifyStorageError(`保存${label}失败：${error instanceof Error ? error.message : '未知错误'}`);
    }
  });
  pendingSnippetWrites = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

/** 等待全部待写的模板与组件文件落盘 */
export async function flushSnippetWrites(): Promise<void> {
  await pendingSnippetWrites;
}

/** 桌面端注册关闭/刷新前的落盘握手回调；非桌面端返回 null */
export function registerDesktopFlush(callback: () => Promise<void> | void): (() => void) | null {
  if (activeBackend?.kind !== 'desktop') return null;
  const bridge = getDesktopStorageBridge();
  if (!bridge) return null;
  return bridge.onFlush(callback);
}

/** 通知主进程页面已注册好落盘回调，可以拦截窗口关闭与刷新 */
export async function markDesktopStorageReady(): Promise<void> {
  if (activeBackend?.kind !== 'desktop') return;
  try {
    await getDesktopStorageBridge()?.ready();
  } catch {
    // 页面就绪通知失败不影响正常使用
  }
}
