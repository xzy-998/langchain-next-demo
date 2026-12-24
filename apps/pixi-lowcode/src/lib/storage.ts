/**
 * 本地项目存储：使用 IndexedDB 保存完整项目（含内嵌图片与音频），
 * 避免 localStorage 的容量限制，并在读写时统一做数据规范化。
 */

import { normalizeProject } from '../shared/validation';
import type { Project } from '../shared/types';

const DB_NAME = 'pixi-lowcode-workshop';
const DB_VERSION = 1;
const STORE_NAME = 'projects';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前环境不支持本地项目存储'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('无法打开本地项目数据库'));
    };
  });
  return dbPromise;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('本地存储操作失败'));
  });
}

/** 列出全部本地项目，按更新时间倒序排列 */
export async function listProjects(): Promise<Project[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      const list = (request.result as unknown[])
        .map((item) => {
          try {
            return normalizeProject(item);
          } catch {
            return null;
          }
        })
        .filter((item): item is Project => item !== null);
      list.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
      resolve(list);
    };
    request.onerror = () => reject(request.error ?? new Error('读取本地项目列表失败'));
  });
}

/** 按项目 ID 读取项目，不存在时返回 null */
export async function getProject(id: string): Promise<Project | null> {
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
  const db = await openDatabase();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const record = { ...project, updatedAt: project.updatedAt || new Date().toISOString() };
  await requestToPromise(tx.objectStore(STORE_NAME).put(record));
}

/** 删除指定项目 */
export async function deleteProject(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await requestToPromise(tx.objectStore(STORE_NAME).delete(id));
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
