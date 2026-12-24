import type { GameConfig } from './types.ts';
import {
  createDefaultGameConfig,
  normalizeGameConfig,
  parseGameConfig,
  stringifyGameConfig,
} from './schema.ts';

export const ACTIVE_GAME_KEY = 'ember-rift-active-game-v1';
export const EDITOR_DRAFT_KEY = 'ember-rift-editor-draft-v1';
export const MUTE_KEY = 'ember-rift-mute-v1';

// 根据游戏标识生成独立的最佳战绩存档键，默认模板沿用旧存档键。
export function recordKeyFor(gameId: string): string {
  return gameId === 'ember-rift' ? 'ember-rift-record-v1' : `ember-rift-record-${gameId}`;
}

// 从本地存储读取并校验游戏配置，损坏或缺失时回退到默认模板。
export function loadStoredConfig(key: string): GameConfig {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return createDefaultGameConfig();
    const parsed = parseGameConfig(raw);
    return parsed.ok ? parsed.config : createDefaultGameConfig();
  } catch {
    return createDefaultGameConfig();
  }
}

// 将游戏配置写入本地存储。
export function saveStoredConfig(key: string, config: GameConfig): void {
  try {
    localStorage.setItem(key, stringifyGameConfig(normalizeGameConfig(config)));
  } catch {
    // 本地存储不可用时保持当前会话内的配置生效。
  }
}

// 读取正式游戏配置：玩家通过低代码工坊应用后生效。
export function loadActiveConfig(): GameConfig {
  return loadStoredConfig(ACTIVE_GAME_KEY);
}

// 保存正式游戏配置。
export function saveActiveConfig(config: GameConfig): void {
  saveStoredConfig(ACTIVE_GAME_KEY, config);
}

// 读取低代码工坊草稿配置，供编辑器与预览画布共用。
export function loadDraftConfig(): GameConfig {
  return loadStoredConfig(EDITOR_DRAFT_KEY);
}

// 保存低代码工坊草稿配置。
export function saveDraftConfig(config: GameConfig): void {
  saveStoredConfig(EDITOR_DRAFT_KEY, config);
}

// 判断本地是否已有已应用的自定义配置。
export function hasActiveConfig(): boolean {
  try {
    return Boolean(localStorage.getItem(ACTIVE_GAME_KEY));
  } catch {
    return false;
  }
}

// 读取全局静音设置。
export function loadMutedSetting(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

// 保存全局静音设置。
export function saveMutedSetting(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // 忽略存储不可用异常。
  }
}

export const PROJECT_INDEX_KEY = 'ember-maker-project-index-v1';

export interface ProjectMeta {
  id: string;
  templateId: string;
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
}

// 判断对象是否为结构完整的作品索引条目。
function isProjectMeta(value: unknown): value is ProjectMeta {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<ProjectMeta>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.templateId === 'string' &&
    typeof item.createdAt === 'number' &&
    typeof item.updatedAt === 'number' &&
    (item.publishedAt === null || typeof item.publishedAt === 'number')
  );
}

// 作品草稿与已发布配置分别使用独立存储键，按内部作品标识隔离。
function projectDraftKey(projectId: string): string {
  return `ember-maker-project-${projectId}-draft-v1`;
}

function projectPublishedKey(projectId: string): string {
  return `ember-maker-project-${projectId}-published-v1`;
}

// 读取全部作品索引条目。
export function loadProjectIndex(): ProjectMeta[] {
  try {
    const raw = localStorage.getItem(PROJECT_INDEX_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isProjectMeta).map((item) => ({ ...item }));
  } catch {
    return [];
  }
}

// 保存作品索引列表。
export function saveProjectIndex(index: ProjectMeta[]): void {
  try {
    localStorage.setItem(PROJECT_INDEX_KEY, JSON.stringify(index));
  } catch {
    // 本地存储不可用时保持当前会话内数据可用。
  }
}

// 新建作品索引条目并返回元数据，内部标识保证唯一。
export function createProjectRecord(templateId: string): ProjectMeta {
  const index = loadProjectIndex();
  let id = '';
  do {
    id = `game-${Date.now().toString(36)}-${Math.floor(Math.random() * 46656)
      .toString(36)
      .padStart(3, '0')}`;
  } while (index.some((item) => item.id === id));
  const now = Date.now();
  const meta: ProjectMeta = { id, templateId, createdAt: now, updatedAt: now, publishedAt: null };
  index.push(meta);
  saveProjectIndex(index);
  return meta;
}

// 更新作品元数据：记录最近编辑时间，可同步发布状态与模板编号。
export function touchProjectRecord(
  projectId: string,
  patch: Partial<Pick<ProjectMeta, 'publishedAt' | 'templateId'>> = {},
): ProjectMeta {
  const index = loadProjectIndex();
  let meta = index.find((item) => item.id === projectId);
  const now = Date.now();
  if (!meta) {
    meta = {
      id: projectId,
      templateId: patch.templateId ?? 'standard',
      createdAt: now,
      updatedAt: now,
      publishedAt: patch.publishedAt ?? null,
    };
    index.push(meta);
  }
  const publishedAtPatch = patch.publishedAt;
  if (publishedAtPatch !== undefined) meta.publishedAt = publishedAtPatch;
  if (patch.templateId !== undefined) meta.templateId = patch.templateId;
  meta.updatedAt = typeof publishedAtPatch === 'number' ? publishedAtPatch : now;
  saveProjectIndex(index);
  return meta;
}

// 保存指定作品的草稿配置。
export function saveProjectDraft(projectId: string, config: GameConfig): void {
  saveStoredConfig(projectDraftKey(projectId), config);
  touchProjectRecord(projectId);
}

// 读取指定作品的草稿配置，缺失或损坏时返回默认模板。
export function loadProjectDraft(projectId: string): GameConfig {
  return loadStoredConfig(projectDraftKey(projectId));
}

// 发布作品：写入已发布配置并记录发布时间。
export function publishProject(projectId: string, config: GameConfig): void {
  saveStoredConfig(projectPublishedKey(projectId), config);
  touchProjectRecord(projectId, { publishedAt: Date.now() });
}

// 读取作品已发布配置，未发布时返回 null。
export function loadProjectPublished(projectId: string): GameConfig | null {
  try {
    const raw = localStorage.getItem(projectPublishedKey(projectId));
    if (!raw) return null;
    const parsed = parseGameConfig(raw);
    return parsed.ok ? parsed.config : null;
  } catch {
    return null;
  }
}

// 删除作品及其草稿、已发布配置。
export function deleteProject(projectId: string): void {
  try {
    localStorage.removeItem(projectDraftKey(projectId));
    localStorage.removeItem(projectPublishedKey(projectId));
  } catch {
    // 忽略存储异常，继续清理索引。
  }
  saveProjectIndex(loadProjectIndex().filter((item) => item.id !== projectId));
}
