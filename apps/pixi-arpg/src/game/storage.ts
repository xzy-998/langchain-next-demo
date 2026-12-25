import type { GameConfig, RunRecordEntry } from './types.ts';
import {
  createDefaultGameConfig,
  normalizeGameConfig,
  parseGameConfig,
  stringifyGameConfig,
} from './schema.ts';
import { appStorage } from './prefs.ts';
import {
  META_PROGRESS_KEY,
  emptyMetaProgress,
  normalizeMetaProgress,
  type MetaProgress,
} from './achievements.ts';

export const ACTIVE_GAME_KEY = 'ember-rift-active-game-v1';
export const EDITOR_DRAFT_KEY = 'ember-rift-editor-draft-v1';
export const MUTE_KEY = 'ember-rift-mute-v1';
export const PROJECT_INDEX_KEY = 'ember-maker-project-index-v1';

const BASE_DRAFT_HISTORY_KEY = 'ember-rift-editor-history-v1';
const HISTORY_LIMIT = 10;
const RUNS_STORE_LIMIT = 20;

export interface ConfigHistoryEntry {
  at: number;
  config: GameConfig;
  note?: string;
  pinned?: boolean;
}

export interface RecoveryDraft {
  at: number;
  config: GameConfig;
}

// 根据游戏标识生成独立的最佳战绩存档键，默认模板沿用旧存档键。
export function recordKeyFor(gameId: string): string {
  return gameId === 'ember-rift' ? 'ember-rift-record-v1' : `ember-rift-record-${gameId}`;
}

// 根据游戏标识生成本地挑战榜存档键，默认模板沿用短键。
function runHistoryKeyFor(gameId: string): string {
  return gameId === 'ember-rift' ? 'ember-rift-runs-v1' : `ember-rift-runs-${gameId}-v1`;
}

// 从本地存储读取并校验游戏配置，损坏或缺失时回退到默认模板。
export function loadStoredConfig(key: string): GameConfig {
  try {
    const raw = appStorage.getItem(key);
    if (!raw) return createDefaultGameConfig();
    const parsed = parseGameConfig(raw);
    return parsed.ok ? parsed.config : createDefaultGameConfig();
  } catch {
    return createDefaultGameConfig();
  }
}

// 将配置归一化并序列化，供存储、历史快照与备份复用。
function serializeConfig(config: GameConfig): string {
  return stringifyGameConfig(normalizeGameConfig(config));
}

// 将已序列化文本直接写入本地存储，返回是否写入成功。
function writeStoredConfigText(key: string, text: string): boolean {
  try {
    return appStorage.setItem(key, text);
  } catch {
    // 本地存储不可用时返回失败，由上层保留恢复快照并提示用户。
    return false;
  }
}

// 将游戏配置写入本地存储，返回是否写入成功。
export function saveStoredConfig(key: string, config: GameConfig): boolean {
  return writeStoredConfigText(key, serializeConfig(config));
}

// 读取正式游戏配置：玩家通过低代码工坊应用后生效。
export function loadActiveConfig(): GameConfig {
  return loadStoredConfig(ACTIVE_GAME_KEY);
}

// 保存正式游戏配置。
export function saveActiveConfig(config: GameConfig): boolean {
  return saveStoredConfig(ACTIVE_GAME_KEY, config);
}

// 清除已应用的正式配置，恢复示例游戏默认配置。
export function clearActiveConfig(): void {
  try {
    appStorage.removeItem(ACTIVE_GAME_KEY);
  } catch {
    // 忽略移除异常。
  }
}

// 读取低代码工坊草稿配置，供编辑器与预览画布共用。
export function loadDraftConfig(): GameConfig {
  return loadStoredConfig(EDITOR_DRAFT_KEY);
}

// 按固定版本与置顶优先规则裁剪历史列表，置顶版本不会被新快照挤出。
export function normalizeHistoryEntries(entries: ConfigHistoryEntry[]): ConfigHistoryEntry[] {
  const sorted = [...entries].sort((a, b) => b.at - a.at);
  const pinned = sorted.filter((entry) => entry.pinned);
  const normal = sorted.filter((entry) => !entry.pinned);
  const kept = [...pinned, ...normal.slice(0, HISTORY_LIMIT)];
  return kept.sort((a, b) => b.at - a.at);
}

// 解析历史快照数组，过滤结构异常的条目并按时间倒序返回。
function readHistory(historyKey: string): ConfigHistoryEntry[] {
  try {
    const raw = appStorage.getItem(historyKey);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const entries: ConfigHistoryEntry[] = [];
    for (const item of data) {
      if (!item || typeof item !== 'object') continue;
      const record = item as { at?: unknown; config?: unknown; note?: unknown; pinned?: unknown };
      const at = Number(record.at);
      if (!Number.isFinite(at) || !record.config || typeof record.config !== 'object') continue;
      const entry: ConfigHistoryEntry = { at, config: normalizeGameConfig(record.config) };
      if (typeof record.note === 'string' && record.note.trim()) entry.note = record.note.trim().slice(0, 80);
      if (record.pinned === true) entry.pinned = true;
      entries.push(entry);
    }
    return normalizeHistoryEntries(entries);
  } catch {
    return [];
  }
}

// 写入历史快照列表，保留置顶版本并限制普通版本数量。
function writeHistory(historyKey: string, entries: ConfigHistoryEntry[]): void {
  try {
    appStorage.setItem(historyKey, JSON.stringify(normalizeHistoryEntries(entries)));
  } catch {
    // 历史快照写入失败不影响当前草稿保存。
  }
}

// 将一份历史配置压入快照列表，自动去重；内容已存在时保留原条目的固定与备注信息。
function pushHistory(historyKey: string, config: GameConfig): void {
  const normalized = normalizeGameConfig(config);
  const serialized = stringifyGameConfig(normalized);
  const existing = readHistory(historyKey);
  const duplicate = existing.find((entry) => stringifyGameConfig(entry.config) === serialized);
  if (duplicate) {
    const rest = existing.filter((entry) => entry !== duplicate);
    rest.unshift(duplicate);
    writeHistory(historyKey, rest);
    return;
  }
  existing.unshift({ at: Date.now(), config: normalized });
  writeHistory(historyKey, existing);
}

// 按历史键更新指定快照的备注与置顶状态。
function patchHistoryEntry(historyKey: string, at: number, patch: { note?: string; pinned?: boolean }): void {
  const entries = readHistory(historyKey);
  const target = entries.find((entry) => entry.at === at);
  if (!target) return;
  if (patch.note !== undefined) {
    const note = patch.note.trim().slice(0, 80);
    if (note) target.note = note;
    else delete target.note;
  }
  if (patch.pinned !== undefined) {
    if (patch.pinned) target.pinned = true;
    else delete target.pinned;
  }
  writeHistory(historyKey, entries);
}

// 更新示例游戏草稿历史版本的备注或置顶状态。
export function updateDraftHistoryEntry(at: number, patch: { note?: string; pinned?: boolean }): void {
  patchHistoryEntry(BASE_DRAFT_HISTORY_KEY, at, patch);
}

// 更新指定作品草稿历史版本的备注或置顶状态。
export function updateProjectHistoryEntry(projectId: string, at: number, patch: { note?: string; pinned?: boolean }): void {
  patchHistoryEntry(projectHistoryKey(projectId), at, patch);
}

// 生成指定作用域的崩溃恢复草稿存储键。
function recoveryKeyFor(projectId: string | null): string {
  return projectId ? `ember-maker-project-${projectId}-recovery-v1` : 'ember-rift-editor-recovery-v1';
}

// 在编辑过程中即时写入恢复快照，避免异常退出丢失尚未落盘的修改。
export function saveRecoveryDraft(projectId: string | null, config: GameConfig): void {
  try {
    appStorage.setItem(
      recoveryKeyFor(projectId),
      JSON.stringify({ at: Date.now(), config: normalizeGameConfig(config) } satisfies RecoveryDraft),
    );
  } catch {
    // 恢复快照写入失败不影响编辑。
  }
}

// 读取上次异常退出时遗留的恢复快照。
export function loadRecoveryDraft(projectId: string | null): RecoveryDraft | null {
  try {
    const raw = appStorage.getItem(recoveryKeyFor(projectId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: unknown; config?: unknown };
    const at = Number(parsed.at);
    if (!Number.isFinite(at) || !parsed.config || typeof parsed.config !== 'object') return null;
    return { at, config: normalizeGameConfig(parsed.config) };
  } catch {
    return null;
  }
}

// 清除已恢复或已正常保存的恢复快照。
export function clearRecoveryDraft(projectId: string | null): void {
  try {
    appStorage.removeItem(recoveryKeyFor(projectId));
  } catch {
    // 忽略清理异常。
  }
}

// 在覆盖草稿前把旧草稿收入历史快照，内容相同或距上次快照过近时合并跳过，避免输入半成品刷屏。
const HISTORY_SNAPSHOT_COOLDOWN_MS = 2500;
function recordDraftHistory(historyKey: string, previousRaw: string | null, nextRaw: string): void {
  if (!previousRaw || previousRaw === nextRaw) return;
  const parsed = parseGameConfig(previousRaw);
  if (!parsed.ok) return;
  const existing = readHistory(historyKey);
  const newest = existing[0];
  if (newest && !newest.pinned && Date.now() - newest.at < HISTORY_SNAPSHOT_COOLDOWN_MS) return;
  pushHistory(historyKey, parsed.config);
}

// 读取示例游戏草稿的历史版本列表。
export function loadDraftHistory(): ConfigHistoryEntry[] {
  return readHistory(BASE_DRAFT_HISTORY_KEY);
}

// 恢复示例游戏草稿历史版本列表，保留备注与固定状态。
export function saveDraftHistory(entries: ConfigHistoryEntry[]): void {
  writeHistory(BASE_DRAFT_HISTORY_KEY, entries);
}

// 保存低代码工坊草稿配置，并在覆盖前保留上一版本快照，返回是否写入成功。
export function saveDraftConfig(config: GameConfig): boolean {
  const nextText = serializeConfig(config);
  const previousRaw = appStorage.getItem(EDITOR_DRAFT_KEY);
  const ok = writeStoredConfigText(EDITOR_DRAFT_KEY, nextText);
  if (ok) recordDraftHistory(BASE_DRAFT_HISTORY_KEY, previousRaw, nextText);
  return ok;
}

// 判断本地是否已有已应用的自定义配置。
export function hasActiveConfig(): boolean {
  try {
    return Boolean(appStorage.getItem(ACTIVE_GAME_KEY));
  } catch {
    return false;
  }
}

// 读取全局静音设置。
export function loadMutedSetting(): boolean {
  try {
    return appStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

// 保存全局静音设置。
export function saveMutedSetting(muted: boolean): void {
  try {
    appStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // 忽略存储不可用异常。
  }
}

export interface ProjectMeta {
  id: string;
  templateId: string;
  createdAt: number;
  updatedAt: number;
  publishedAt: number | null;
}

// 判断对象是否为结构完整的作品索引条目。
export function isProjectMeta(value: unknown): value is ProjectMeta {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<ProjectMeta>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.templateId === 'string' &&
    typeof item.createdAt === 'number' &&
    Number.isFinite(item.createdAt) &&
    typeof item.updatedAt === 'number' &&
    Number.isFinite(item.updatedAt) &&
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

function projectHistoryKey(projectId: string): string {
  return `ember-maker-project-${projectId}-history-v1`;
}

// 读取全部作品索引条目。
export function loadProjectIndex(): ProjectMeta[] {
  try {
    const raw = appStorage.getItem(PROJECT_INDEX_KEY);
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
    appStorage.setItem(PROJECT_INDEX_KEY, JSON.stringify(index));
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

// 将配置规格化为属于指定作品的版本，确保作品始终使用内部作品标识隔离战绩与挑战榜。
function asProjectConfig(projectId: string, config: GameConfig): GameConfig {
  const normalized = normalizeGameConfig(config, projectId);
  normalized.meta.id = projectId;
  return normalized;
}

// 保存指定作品的草稿配置，并在覆盖前记录上一版本历史快照，返回是否写入成功。
export function saveProjectDraft(projectId: string, config: GameConfig): boolean {
  const key = projectDraftKey(projectId);
  const nextText = serializeConfig(asProjectConfig(projectId, config));
  const previousRaw = appStorage.getItem(key);
  const ok = writeStoredConfigText(key, nextText);
  if (ok) {
    recordDraftHistory(projectHistoryKey(projectId), previousRaw, nextText);
    touchProjectRecord(projectId);
  }
  return ok;
}

// 读取指定作品的草稿配置，缺失或损坏时按作品标识生成回退配置，避免与示例游戏共用存档。
export function loadProjectDraft(projectId: string): GameConfig {
  try {
    const raw = appStorage.getItem(projectDraftKey(projectId));
    if (!raw) {
      const fallback = createDefaultGameConfig();
      fallback.meta.id = projectId;
      return fallback;
    }
    const parsed = parseGameConfig(raw);
    if (!parsed.ok) {
      const fallback = createDefaultGameConfig();
      fallback.meta.id = projectId;
      return fallback;
    }
    parsed.config.meta.id = projectId;
    return parsed.config;
  } catch {
    const fallback = createDefaultGameConfig();
    fallback.meta.id = projectId;
    return fallback;
  }
}

// 读取指定作品的历史版本列表。
export function loadProjectHistory(projectId: string): ConfigHistoryEntry[] {
  return readHistory(projectHistoryKey(projectId));
}

// 发布作品：写入已发布配置并记录发布时间，返回是否写入成功。
export function publishProject(projectId: string, config: GameConfig): boolean {
  const ok = writeStoredConfigText(projectPublishedKey(projectId), serializeConfig(asProjectConfig(projectId, config)));
  if (ok) touchProjectRecord(projectId, { publishedAt: Date.now() });
  return ok;
}

// 读取作品已发布配置，未发布时返回 null；读取后强制绑定作品标识。
export function loadProjectPublished(projectId: string): GameConfig | null {
  try {
    const raw = appStorage.getItem(projectPublishedKey(projectId));
    if (!raw) return null;
    const parsed = parseGameConfig(raw);
    if (!parsed.ok) return null;
    parsed.config.meta.id = projectId;
    return parsed.config;
  } catch {
    return null;
  }
}

// 备份恢复：按原始作品标识写回索引、草稿、发布版与历史版本，不触发新快照。
export function restoreProjectBackup(project: {
  meta: ProjectMeta;
  draft: GameConfig;
  published: GameConfig | null;
  history: ConfigHistoryEntry[];
}): void {
  const index = loadProjectIndex();
  const existingIndex = index.findIndex((item) => item.id === project.meta.id);
  const meta: ProjectMeta = {
    id: project.meta.id,
    templateId: project.meta.templateId || 'imported',
    createdAt: project.meta.createdAt,
    updatedAt: project.meta.updatedAt,
    publishedAt: project.meta.publishedAt,
  };
  if (existingIndex >= 0) index[existingIndex] = meta;
  else index.push(meta);
  saveProjectIndex(index);
  writeStoredConfigText(projectDraftKey(project.meta.id), serializeConfig(project.draft));
  if (project.published) writeStoredConfigText(projectPublishedKey(project.meta.id), serializeConfig(project.published));
  else appStorage.removeItem(projectPublishedKey(project.meta.id));
  if (project.history.length > 0) writeHistory(projectHistoryKey(project.meta.id), project.history);
  else appStorage.removeItem(projectHistoryKey(project.meta.id));
  appStorage.removeItem(recoveryKeyFor(project.meta.id));
}

// 删除作品及其草稿、已发布配置、历史版本、恢复快照与相关战绩/挑战榜存档。
export function deleteProject(projectId: string): void {
  try {
    appStorage.removeItem(projectDraftKey(projectId));
    appStorage.removeItem(projectPublishedKey(projectId));
    appStorage.removeItem(projectHistoryKey(projectId));
    appStorage.removeItem(recoveryKeyFor(projectId));
    const recordKey = recordKeyFor(projectId);
    const dailyRecordPrefix = `${recordKey}:daily:`;
    const historyKey = runHistoryKeyFor(projectId);
    const dailyRunsPrefix = `ember-rift-runs-${projectId}:daily:`;
    for (const key of appStorage.keys()) {
      if (key === recordKey || key.startsWith(dailyRecordPrefix) || key === historyKey || key.startsWith(dailyRunsPrefix)) {
        appStorage.removeItem(key);
      }
    }
  } catch {
    // 忽略存储异常，继续清理索引。
  }
  saveProjectIndex(loadProjectIndex().filter((item) => item.id !== projectId));
}

// 读取本地挑战榜，按分数从高到低排序并过滤异常条目。
export function loadRunHistory(gameId: string): RunRecordEntry[] {
  try {
    const raw = appStorage.getItem(runHistoryKeyFor(gameId));
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const entries: RunRecordEntry[] = [];
    for (const item of data) {
      if (!item || typeof item !== 'object') continue;
      const record = item as Partial<RunRecordEntry>;
      const score = Number(record.score);
      const wave = Number(record.wave);
      const level = Number(record.level);
      const kills = Number(record.kills);
      const gold = Number(record.gold);
      const power = Number(record.power);
      const time = Number(record.time);
      const at = Number(record.at);
      if (![score, wave, level, kills, gold, power, time, at].every(Number.isFinite)) continue;
      entries.push({ score, wave, level, kills, gold, power, time, at, victory: Boolean(record.victory) });
    }
    return entries.sort((a, b) => b.score - a.score || b.at - a.at).slice(0, RUNS_STORE_LIMIT);
  } catch {
    return [];
  }
}

// 追加一条本地挑战榜记录，返回最新榜单与本次名次（未进榜返回 0）。
export function addRunHistory(gameId: string, entry: RunRecordEntry): { entries: RunRecordEntry[]; rank: number } {
  const existing = loadRunHistory(gameId);
  const sorted = [...existing, entry].sort((a, b) => b.score - a.score || b.at - a.at);
  const rank = sorted.findIndex((item) => item.at === entry.at && item.score === entry.score) + 1;
  const entries = sorted.slice(0, RUNS_STORE_LIMIT);
  try {
    appStorage.setItem(runHistoryKeyFor(gameId), JSON.stringify(entries));
  } catch {
    // 榜单写入失败时仍返回本次排序结果。
  }
  return { entries, rank };
}

// 读取本地图鉴与成就进度，损坏或缺失时返回空进度。
export function loadMetaProgress(): MetaProgress {
  try {
    const raw = appStorage.getItem(META_PROGRESS_KEY);
    if (!raw) return emptyMetaProgress();
    const parsed: unknown = JSON.parse(raw);
    return normalizeMetaProgress(parsed);
  } catch {
    return emptyMetaProgress();
  }
}

// 保存图鉴与成就进度，返回是否写入成功。
export function saveMetaProgress(progress: MetaProgress): boolean {
  try {
    return appStorage.setItem(META_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return false;
  }
}
