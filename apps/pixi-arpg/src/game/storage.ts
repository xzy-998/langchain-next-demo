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
export const PROJECT_TOMBSTONES_KEY = 'ember-maker-project-tombstones-v1';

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

// 清除已应用的正式配置，恢复示例游戏默认配置；返回是否确实移除成功。
export function clearActiveConfig(): boolean {
  try {
    return appStorage.removeItem(ACTIVE_GAME_KEY);
  } catch {
    // 移除异常时返回失败，由恢复流程决定是否回滚。
    return false;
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

// 写入历史快照列表，保留置顶版本并限制普通版本数量；返回是否写入成功。
function writeHistory(historyKey: string, entries: ConfigHistoryEntry[]): boolean {
  try {
    return appStorage.setItem(historyKey, JSON.stringify(normalizeHistoryEntries(entries)));
  } catch {
    // 历史快照写入失败不影响当前草稿保存，由需要感知结果的调用方按返回值处理。
    return false;
  }
}

// 判断持久化存储中的历史列表是否已包含指定序列化配置；仅存在于内存兜底的条目不视为已落盘。
function persistedHistoryHas(historyKey: string, serialized: string): boolean {
  const raw = appStorage.getPersistedItem(historyKey);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return false;
    return data.some((item) => {
      if (!item || typeof item !== 'object') return false;
      const config = (item as { config?: unknown }).config;
      if (!config || typeof config !== 'object') return false;
      try {
        return stringifyGameConfig(normalizeGameConfig(config)) === serialized;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}

// 将一份历史配置压入快照列表，自动去重；内容已存在时保留原条目的固定与备注信息，返回是否成功落盘。
function pushHistory(historyKey: string, config: GameConfig): boolean {
  const normalized = normalizeGameConfig(config);
  const serialized = stringifyGameConfig(normalized);
  const existing = readHistory(historyKey);
  const duplicate = existing.find((entry) => stringifyGameConfig(entry.config) === serialized);
  if (duplicate) {
    // 重复条目需要先调整排序：仅当持久化存储中确实已包含该版本时，写回失败也可按成功处理；
    // 只在内存兜底的重复条目必须真实写回持久化存储后再报告成功，避免误报历史已落盘。
    const rest = existing.filter((entry) => entry !== duplicate);
    rest.unshift(duplicate);
    if (persistedHistoryHas(historyKey, serialized)) {
      writeHistory(historyKey, rest);
      return true;
    }
    return writeHistory(historyKey, rest);
  }
  // 历史条目以 at 作为定位依据：新快照的 at 至少比现有最大时间戳大 1 毫秒，
  // 避免同一毫秒多条快照在备注/固定时互相串改，也避免未来时间戳条目占满普通容量后把新快照裁掉。
  const newestAt = existing.reduce((max, entry) => Math.max(max, entry.at), 0);
  existing.unshift({ at: Math.max(Date.now(), newestAt + 1), config: normalized });
  return writeHistory(historyKey, existing);
}

// 按历史键更新指定快照的备注与置顶状态，返回是否成功写入历史存储。
function patchHistoryEntry(historyKey: string, at: number, patch: { note?: string; pinned?: boolean }): boolean {
  const entries = readHistory(historyKey);
  const target = entries.find((entry) => entry.at === at);
  if (!target) return false;
  if (patch.note !== undefined) {
    const note = patch.note.trim().slice(0, 80);
    if (note) target.note = note;
    else delete target.note;
  }
  if (patch.pinned !== undefined) {
    if (patch.pinned) target.pinned = true;
    else delete target.pinned;
  }
  return writeHistory(historyKey, entries);
}

// 更新示例游戏草稿历史版本的备注或置顶状态，返回是否成功写入历史存储。
export function updateDraftHistoryEntry(at: number, patch: { note?: string; pinned?: boolean }): boolean {
  return patchHistoryEntry(BASE_DRAFT_HISTORY_KEY, at, patch);
}

// 更新指定作品草稿历史版本的备注或置顶状态，返回是否成功写入历史存储。
export function updateProjectHistoryEntry(projectId: string, at: number, patch: { note?: string; pinned?: boolean }): boolean {
  return patchHistoryEntry(projectHistoryKey(projectId), at, patch);
}

// 丢弃历史列表的内存兜底改动并回滚为持久化存储中的内容：历史更新失败后调用，确保界面不会展示未落盘的备注或固定状态。
export function rollbackHistoryMemory(projectId: string | null = null): void {
  const historyKey = projectId ? projectHistoryKey(projectId) : BASE_DRAFT_HISTORY_KEY;
  const persisted = appStorage.getPersistedItem(historyKey);
  if (persisted === null) appStorage.removeItem(historyKey);
  else appStorage.setItem(historyKey, persisted);
}

// 在整份替换草稿前把当前草稿快照写入历史（跳过快照冷却），返回是否已确认记入历史存储；供恢复历史版本等流程先保住旧稿。
export function recordDraftSnapshotToHistory(config: GameConfig, projectId: string | null = null): boolean {
  const historyKey = projectId ? projectHistoryKey(projectId) : BASE_DRAFT_HISTORY_KEY;
  const normalized = projectId ? asProjectConfig(projectId, config) : normalizeGameConfig(config);
  return pushHistory(historyKey, normalized);
}

// 生成指定作用域的崩溃恢复草稿存储键。
function recoveryKeyFor(projectId: string | null): string {
  return projectId ? `ember-maker-project-${projectId}-recovery-v1` : 'ember-rift-editor-recovery-v1';
}

// 在编辑过程中即时写入恢复快照，避免异常退出丢失尚未落盘的修改；返回是否写入成功，供失败提示判断能否宣称已保留快照。
export function saveRecoveryDraft(projectId: string | null, config: GameConfig): boolean {
  try {
    return appStorage.setItem(
      recoveryKeyFor(projectId),
      JSON.stringify({ at: Date.now(), config: normalizeGameConfig(config) } satisfies RecoveryDraft),
    );
  } catch {
    // 恢复快照写入失败不影响编辑，由调用方按返回值调整提示。
    return false;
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

// 清除已恢复或已正常保存的恢复快照；返回是否移除成功。
export function clearRecoveryDraft(projectId: string | null): boolean {
  try {
    return appStorage.removeItem(recoveryKeyFor(projectId));
  } catch {
    // 清理异常时返回失败，旧快照保留不会影响下次恢复。
    return false;
  }
}

// 在覆盖草稿前把旧草稿收入历史快照，内容相同或距上次快照过近时合并跳过，避免输入半成品刷屏；返回旧版本是否已被历史覆盖。
const HISTORY_SNAPSHOT_COOLDOWN_MS = 2500;
function recordDraftHistory(historyKey: string, previousRaw: string | null, nextRaw: string, force = false): boolean {
  if (!previousRaw || previousRaw === nextRaw) return true;
  const parsed = parseGameConfig(previousRaw);
  if (!parsed.ok) return true;
  const existing = readHistory(historyKey);
  // 冷却只参考已到期条目：头部未来时间戳不参与冷却，避免系统时钟回拨或恢复未来 at 后连续多次普通保存都跳过历史快照。
  const now = Date.now();
  const newestPast = existing.find((entry) => entry.at <= now);
  const age = newestPast ? now - newestPast.at : Infinity;
  // 强制模式（恢复历史版本、套用预设等整份替换前保留当前草稿）跳过 2.5 秒防抖冷却，保证承诺的当前草稿不被静默丢弃。
  if (!force && newestPast && !newestPast.pinned && age < HISTORY_SNAPSHOT_COOLDOWN_MS) return true;
  return pushHistory(historyKey, parsed.config);
}

// 草稿保存结果：saved 表示草稿是否落盘，historyRecorded 表示覆盖前的旧草稿是否已确认进入历史或无需记录，
// recordUpdated 表示作品模式下更新时间戳的作品索引是否写入成功（本体模式与未发生变更时为 true）。
export interface DraftSaveOutcome {
  saved: boolean;
  historyRecorded: boolean;
  recordUpdated?: boolean;
  /** 本次保存是否实际写入了与已持久化内容不同的新草稿；同文重复保存为 false。 */
  changed?: boolean;
}

// 读取示例游戏草稿的历史版本列表。
export function loadDraftHistory(): ConfigHistoryEntry[] {
  return readHistory(BASE_DRAFT_HISTORY_KEY);
}

// 恢复示例游戏草稿历史版本列表，保留备注与固定状态；返回是否写入成功。
export function saveDraftHistory(entries: ConfigHistoryEntry[]): boolean {
  return writeHistory(BASE_DRAFT_HISTORY_KEY, entries);
}

// 保存低代码工坊草稿配置并返回草稿与历史快照的落盘结果；forceHistory 用于整份替换前强制收录当前草稿。
export function saveDraftConfigDetailed(config: GameConfig, options: { forceHistory?: boolean } = {}): DraftSaveOutcome {
  const nextText = serializeConfig(config);
  // 比较基线取上一次成功持久化的值，避免失败写入留在内存兜底的中间版本导致重试成功时跳过历史与更新时间。
  const previousRaw = appStorage.getPersistedItem(EDITOR_DRAFT_KEY);
  const changed = previousRaw !== nextText;
  const ok = writeStoredConfigText(EDITOR_DRAFT_KEY, nextText);
  const historyRecorded = ok
    ? recordDraftHistory(BASE_DRAFT_HISTORY_KEY, previousRaw, nextText, options.forceHistory === true)
    : true;
  return { saved: ok, historyRecorded, recordUpdated: true, changed: ok && changed };
}

// 保存低代码工坊草稿配置，并在覆盖前保留上一版本快照，返回是否写入成功；forceHistory 用于恢复历史版本前强制收录当前草稿。
export function saveDraftConfig(config: GameConfig, options: { forceHistory?: boolean } = {}): boolean {
  return saveDraftConfigDetailed(config, options).saved;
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
  /** 备份恢复时间：仅由备份恢复写入，数据目录合并时作为晚于删除记录、允许作品恢复的依据。 */
  restoredAt?: number;
}

// 判断时间戳是否为可被 Date 正常表示且有限的毫秒数，避免 1e999 / 1e308 之类异常备份污染索引。
const MAX_DATE_MS = 8.64e15;
function isValidTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_DATE_MS;
}

// 判断对象是否为结构完整的作品索引条目。
export function isProjectMeta(value: unknown): value is ProjectMeta {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<ProjectMeta>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.templateId === 'string' &&
    isValidTimestamp(item.createdAt) &&
    isValidTimestamp(item.updatedAt) &&
    (item.publishedAt === null || isValidTimestamp(item.publishedAt)) &&
    (item.restoredAt === undefined || isValidTimestamp(item.restoredAt))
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

// 读取作品删除记录映射（作品标识 → 删除时间戳），供数据目录合并迁移时避免已删除作品复活。
export function loadProjectTombstones(): Record<string, number> {
  try {
    const raw = appStorage.getItem(PROJECT_TOMBSTONES_KEY);
    if (!raw) return {};
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const result: Record<string, number> = {};
    for (const [id, value] of Object.entries(data as Record<string, unknown>)) {
      const at = Number(value);
      if (id && Number.isFinite(at) && at > 0) result[id] = at;
    }
    return result;
  } catch {
    return {};
  }
}

// 记录一条作品删除事件，保留较新的删除时间戳。
function recordProjectTombstone(projectId: string): void {
  try {
    const tombstones = loadProjectTombstones();
    tombstones[projectId] = Math.max(tombstones[projectId] ?? 0, Date.now());
    appStorage.setItem(PROJECT_TOMBSTONES_KEY, JSON.stringify(tombstones));
  } catch {
    // 删除记录写入失败不影响作品删除本身。
  }
}

// 清除指定作品的删除记录，用于从备份恢复作品后解除合并迁移中的删除判定；返回是否写入成功。
function clearProjectTombstone(projectId: string): boolean {
  try {
    const tombstones = loadProjectTombstones();
    if (!(projectId in tombstones)) return true;
    delete tombstones[projectId];
    if (Object.keys(tombstones).length > 0) return appStorage.setItem(PROJECT_TOMBSTONES_KEY, JSON.stringify(tombstones));
    return appStorage.removeItem(PROJECT_TOMBSTONES_KEY);
  } catch {
    // 存储异常时返回失败，由恢复流程回滚并提示用户。
    return false;
  }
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

// 保存作品索引列表；返回是否写入成功。
export function saveProjectIndex(index: ProjectMeta[]): boolean {
  try {
    return appStorage.setItem(PROJECT_INDEX_KEY, JSON.stringify(index));
  } catch {
    // 本地存储不可用时返回失败，保持当前会话内数据可用，由需要感知结果的调用方处理。
    return false;
  }
}

// 仅移除指定作品的索引条目（不删除内容、不写入删除记录），用于创建/导入/复制写入失败时回滚索引。
export function removeProjectIndexEntry(projectId: string): void {
  saveProjectIndex(loadProjectIndex().filter((item) => item.id !== projectId));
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
): { meta: ProjectMeta; ok: boolean } {
  const index = loadProjectIndex();
  let meta = index.find((item) => item.id === projectId);
  const now = Date.now();
  // 已删除的作品不再重新写回索引，返回 ok=false 让调用方感知索引未落盘。
  if (!meta && loadProjectTombstones()[projectId] !== undefined) {
    return {
      meta: {
        id: projectId,
        templateId: patch.templateId ?? 'standard',
        createdAt: now,
        updatedAt: now,
        publishedAt: patch.publishedAt ?? null,
      },
      ok: false,
    };
  }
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
  const ok = saveProjectIndex(index);
  return { meta, ok };
}

// 将配置规格化为属于指定作品的版本，确保作品始终使用内部作品标识隔离战绩与挑战榜。
function asProjectConfig(projectId: string, config: GameConfig): GameConfig {
  const normalized = normalizeGameConfig(config, projectId);
  normalized.meta.id = projectId;
  return normalized;
}

// 保存指定作品的草稿配置并返回草稿与历史快照的落盘结果；已删除作品拒绝写入。
export function saveProjectDraftDetailed(projectId: string, config: GameConfig, options: { forceHistory?: boolean } = {}): DraftSaveOutcome {
  // 已删除的作品拒绝继续写入草稿与索引，避免仍打开的编辑器自动保存造成作品复活。
  if (loadProjectTombstones()[projectId] !== undefined) return { saved: false, historyRecorded: true, recordUpdated: true };
  const key = projectDraftKey(projectId);
  const nextText = serializeConfig(asProjectConfig(projectId, config));
  // 比较基线取上一次成功持久化的值：失败写入留在内存兜底的版本不应影响重试成功后的历史快照与更新时间推进。
  const previousRaw = appStorage.getPersistedItem(key);
  const changed = previousRaw !== nextText;
  const ok = writeStoredConfigText(key, nextText);
  let historyRecorded = true;
  let recordUpdated = true;
  if (ok) {
    // 仅内容真正变化时才记录历史与推进更新时间，避免试玩前重复落盘把已发布草稿误标为有更新。
    if (changed) {
      historyRecorded = recordDraftHistory(projectHistoryKey(projectId), previousRaw, nextText, options.forceHistory === true);
      // 作品索引更新时间戳失败时把结果透传给调用方，避免草稿已保存但作品索引未更新仍报告全部成功。
      recordUpdated = touchProjectRecord(projectId).ok;
    }
  }
  return { saved: ok, historyRecorded, recordUpdated, changed: ok && changed };
}

// 保存指定作品的草稿配置，并在覆盖前记录上一版本历史快照，返回是否写入成功。
export function saveProjectDraft(projectId: string, config: GameConfig, options: { forceHistory?: boolean } = {}): boolean {
  return saveProjectDraftDetailed(projectId, config, options).saved;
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

// 发布作品：写入已发布配置并记录发布时间，返回是否写入成功；已删除作品拒绝发布。
export function publishProject(projectId: string, config: GameConfig): boolean {
  if (loadProjectTombstones()[projectId] !== undefined) return false;
  const publishedKey = projectPublishedKey(projectId);
  // 回滚基线取已持久化的值，避免内存兜底中未落盘的旧失败写入在回滚时覆盖真正保存的发布版本。
  const previousPublished = appStorage.getPersistedItem(publishedKey);
  const previousIndexRaw = appStorage.getPersistedItem(PROJECT_INDEX_KEY);
  const rollbackPublished = (): void => {
    try {
      if (previousPublished === null) appStorage.removeItem(publishedKey);
      else appStorage.setItem(publishedKey, previousPublished);
    } catch {
      // 回滚失败不掩盖原始写入错误。
    }
  };
  const rollbackIndex = (): void => {
    try {
      // 索引写入失败时 saveProjectIndex 已在内存兜底留下带 publishedAt 的新索引，这里按持久化旧值一并还原。
      if (previousIndexRaw === null) appStorage.removeItem(PROJECT_INDEX_KEY);
      else appStorage.setItem(PROJECT_INDEX_KEY, previousIndexRaw);
    } catch {
      // 回滚失败不掩盖索引写入错误。
    }
  };
  const ok = writeStoredConfigText(publishedKey, serializeConfig(asProjectConfig(projectId, config)));
  if (!ok) {
    // 发布配置写入失败时清理内存兜底中的新发布文本，避免本次会话读到未落盘内容而刷新后回退。
    rollbackPublished();
    return false;
  }
  // 索引写入失败时回滚发布配置与索引，避免出现「已发布内容存在但 publishedAt 未落盘」的不一致状态。
  if (!touchProjectRecord(projectId, { publishedAt: Date.now() }).ok) {
    rollbackPublished();
    rollbackIndex();
    return false;
  }
  return true;
}

// 事务性恢复备份中的示例配置（草稿、正式配置与历史）：任一步写入或移除失败时回滚已写内容并返回 false。
export function restoreBaseBackup(base: {
  draft: GameConfig;
  active: GameConfig | null;
  history: ConfigHistoryEntry[];
}): boolean {
  const keys = [EDITOR_DRAFT_KEY, ACTIVE_GAME_KEY, BASE_DRAFT_HISTORY_KEY];
  // 回滚基线取已持久化值，避免内存兜底中未落盘的值在回滚时写入正式存储。
  const previous = new Map<string, string | null>(keys.map((key) => [key, appStorage.getPersistedItem(key)]));
  const restoreKey = (key: string): void => {
    try {
      const value = previous.get(key) ?? null;
      if (value === null) appStorage.removeItem(key);
      else appStorage.setItem(key, value);
    } catch {
      // 回滚失败不掩盖原始写入错误。
    }
  };
  const rollback = (): void => {
    for (const key of keys) restoreKey(key);
  };
  try {
    if (!writeStoredConfigText(EDITOR_DRAFT_KEY, serializeConfig(base.draft))) {
      rollback();
      return false;
    }
    if (base.active) {
      if (!writeStoredConfigText(ACTIVE_GAME_KEY, serializeConfig(base.active))) {
        rollback();
        return false;
      }
    } else if (!appStorage.removeItem(ACTIVE_GAME_KEY)) {
      rollback();
      return false;
    }
    if (base.history.length > 0) {
      if (!writeHistory(BASE_DRAFT_HISTORY_KEY, base.history)) {
        rollback();
        return false;
      }
    } else if (!appStorage.removeItem(BASE_DRAFT_HISTORY_KEY)) {
      rollback();
      return false;
    }
    return true;
  } catch {
    rollback();
    return false;
  }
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

// 备份恢复：按原始作品标识写回索引、草稿、发布版与历史版本，不触发新快照；任一步写入失败时回滚已写内容并返回 false。
export function restoreProjectBackup(project: {
  meta: ProjectMeta;
  draft: GameConfig;
  published: GameConfig | null;
  history: ConfigHistoryEntry[];
}): boolean {
  const id = project.meta.id;
  const draftKey = projectDraftKey(id);
  const publishedKey = projectPublishedKey(id);
  const historyKey = projectHistoryKey(id);
  const recoveryKey = recoveryKeyFor(id);
  // 记录恢复前已持久化的原始存储值，用于写入失败时回滚，避免内存兜底未落盘值或恢复半成品覆盖旧数据。
  const previous = new Map<string, string | null>([
    [draftKey, appStorage.getPersistedItem(draftKey)],
    [publishedKey, appStorage.getPersistedItem(publishedKey)],
    [historyKey, appStorage.getPersistedItem(historyKey)],
    [recoveryKey, appStorage.getPersistedItem(recoveryKey)],
    [PROJECT_INDEX_KEY, appStorage.getPersistedItem(PROJECT_INDEX_KEY)],
    [PROJECT_TOMBSTONES_KEY, appStorage.getPersistedItem(PROJECT_TOMBSTONES_KEY)],
  ]);
  // 将单个键还原为恢复前的值（null 表示原先不存在，直接移除）；回滚本身失败时尽力而为。
  const restoreKey = (key: string): void => {
    try {
      const value = previous.get(key) ?? null;
      if (value === null) appStorage.removeItem(key);
      else appStorage.setItem(key, value);
    } catch {
      // 回滚失败不掩盖原始写入错误。
    }
  };
  const rollback = (): void => {
    for (const key of previous.keys()) restoreKey(key);
  };
  try {
    const index = loadProjectIndex();
    const existingIndex = index.findIndex((item) => item.id === id);
    const restoredAt = Date.now();
    // 草稿与已发布内容完全一致时同步刷新发布时间，避免恢复后被误判为「有更新」。
    const publishedSynced =
      project.published !== null && stringifyGameConfig(project.draft) === stringifyGameConfig(project.published);
    // 已发布配置存在而发布时间缺失/无效时补记恢复时间；草稿与发布一致时同步 updatedAt 与 publishedAt，避免未来时间戳导致显示「有更新」。
    const publishedAt = project.published
      ? publishedSynced || !isValidTimestamp(project.meta.publishedAt)
        ? restoredAt
        : project.meta.publishedAt
      : null;
    const meta: ProjectMeta = {
      id,
      templateId: project.meta.templateId || 'imported',
      createdAt: project.meta.createdAt,
      // 备份恢复视为一次新的写入：更新时间与恢复标记都刷新到当前时间，数据目录合并时另一目录的旧删除记录不会再次删掉已恢复作品。
      updatedAt: publishedSynced ? restoredAt : Math.max(Number(project.meta.updatedAt) || 0, restoredAt),
      publishedAt,
      restoredAt,
    };
    if (existingIndex >= 0) index[existingIndex] = meta;
    else index.push(meta);
    if (!writeStoredConfigText(draftKey, serializeConfig(asProjectConfig(id, project.draft)))) {
      rollback();
      return false;
    }
    if (project.published) {
      if (!writeStoredConfigText(publishedKey, serializeConfig(asProjectConfig(id, project.published)))) {
        rollback();
        return false;
      }
    } else if (!appStorage.removeItem(publishedKey)) {
      rollback();
      return false;
    }
    if (project.history.length > 0) {
      if (!writeHistory(historyKey, project.history)) {
        rollback();
        return false;
      }
    } else if (!appStorage.removeItem(historyKey)) {
      rollback();
      return false;
    }
    if (!appStorage.removeItem(recoveryKey)) {
      rollback();
      return false;
    }
    if (!saveProjectIndex(index)) {
      rollback();
      return false;
    }
    if (!clearProjectTombstone(id)) {
      rollback();
      return false;
    }
    return true;
  } catch {
    rollback();
    return false;
  }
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
  recordProjectTombstone(projectId);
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
  const index = sorted.findIndex((item) => item.at === entry.at && item.score === entry.score);
  const entries = sorted.slice(0, RUNS_STORE_LIMIT);
  // 榜单已满且本局排在截断线之后时视为未进榜，避免结算页显示榜上不存在的名次。
  const rank = index >= 0 && index < RUNS_STORE_LIMIT ? index + 1 : 0;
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
