import type { GameConfig } from './types.ts';
import { isValidGameId, normalizeGameConfig, createDefaultGameConfig, stringifyGameConfig } from './schema.ts';
import {
  clearActiveConfig,
  hasActiveConfig,
  isProjectMeta,
  loadActiveConfig,
  loadDraftConfig,
  loadDraftHistory,
  loadProjectDraft,
  loadProjectHistory,
  loadProjectIndex,
  loadProjectPublished,
  normalizeHistoryEntries,
  restoreProjectBackup,
  saveActiveConfig,
  saveDraftConfig,
  saveDraftHistory,
  type ConfigHistoryEntry,
  type ProjectMeta,
} from './storage.ts';
import { appStorage, listDesktopBackups, saveAutoBackupFile, type DesktopBackupItem } from './prefs.ts';

export const BACKUP_FORMAT = 'ember-maker-backup';
export const BACKUP_VERSION = 1;

export interface BackupProject {
  meta: ProjectMeta;
  draft: GameConfig;
  published: GameConfig | null;
  history: ConfigHistoryEntry[];
}

export interface BackupBase {
  draft: GameConfig;
  active: GameConfig | null;
  history: ConfigHistoryEntry[];
}

export interface MakerBackup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: number;
  projects: BackupProject[];
  base: BackupBase;
}

export interface BackupImportOptions {
  overwrite?: boolean;
  restoreBase?: boolean;
}

export interface BackupImportResult {
  added: number;
  updated: number;
  skipped: number;
  baseRestored: boolean;
}

// 判断任意值是否为非空对象，便于备份 JSON 结构校验。
function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// 校验并归一化备份中的历史快照数组，保备注与置顶状态。
function parseHistory(value: unknown): ConfigHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: ConfigHistoryEntry[] = [];
  for (const item of value) {
    if (!isRecord(item) || !isRecord(item.config)) continue;
    const at = Number(item.at);
    if (!Number.isFinite(at)) continue;
    const entry: ConfigHistoryEntry = { at, config: normalizeGameConfig(item.config) };
    if (typeof item.note === 'string' && item.note.trim()) entry.note = item.note.trim().slice(0, 80);
    if (item.pinned === true) entry.pinned = true;
    entries.push(entry);
  }
  return normalizeHistoryEntries(entries);
}

// 将本地全部作品与示例配置收集为备份结构。
export function createBackup(): MakerBackup {
  const projects: BackupProject[] = loadProjectIndex()
    .slice()
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((meta) => ({
      meta: { ...meta },
      draft: loadProjectDraft(meta.id),
      published: loadProjectPublished(meta.id),
      history: loadProjectHistory(meta.id),
    }));
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    projects,
    base: {
      draft: loadDraftConfig(),
      active: hasActiveConfig() ? loadActiveConfig() : null,
      history: loadDraftHistory(),
    },
  };
}

// 将备份结构格式化为便于阅读和存储的 JSON 文本。
export function stringifyBackup(backup: MakerBackup): string {
  return JSON.stringify(backup, null, 2);
}

// 生成带本地时间戳的备份文件名。
export function backupFileName(date = new Date()): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `ember-maker-backup-${stamp}.json`;
}

// 解析并校验备份 JSON 文本，返回标准化后的备份数据或明确错误信息。
export function parseBackup(text: string): { ok: true; backup: MakerBackup } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'JSON 解析失败，请检查文件是否完整。' };
  }
  if (!isRecord(parsed)) return { ok: false, error: '备份文件内容不是有效对象。' };
  if (parsed.format !== BACKUP_FORMAT) return { ok: false, error: '这不是小游戏工坊的备份文件（缺少 format 标识）。' };
  const version = Number(parsed.version);
  if (!Number.isFinite(version) || version < 1 || version > BACKUP_VERSION) {
    return { ok: false, error: `不支持的备份版本：${String(parsed.version)}。` };
  }
  if (!Array.isArray(parsed.projects)) return { ok: false, error: '备份缺少作品列表 projects。' };
  const projects: BackupProject[] = [];
  const seenIds = new Set<string>();
  for (let index = 0; index < parsed.projects.length; index += 1) {
    const raw = parsed.projects[index];
    const label = `第 ${index + 1} 部作品`;
    if (!isRecord(raw)) return { ok: false, error: `${label}结构无效。` };
    if (!isProjectMeta(raw.meta)) return { ok: false, error: `${label}的索引信息无效。` };
    if (!isValidGameId(raw.meta.id)) return { ok: false, error: `${label}的作品标识不合法：${raw.meta.id}。` };
    if (seenIds.has(raw.meta.id)) return { ok: false, error: `备份中存在重复的作品标识：${raw.meta.id}。` };
    seenIds.add(raw.meta.id);
    if (!isRecord(raw.draft)) return { ok: false, error: `${label}（${raw.meta.id}）缺少草稿配置。` };
    let published: GameConfig | null = null;
    if (raw.published !== null && raw.published !== undefined) {
      if (!isRecord(raw.published)) return { ok: false, error: `${label}（${raw.meta.id}）的已发布配置无效。` };
      published = normalizeGameConfig(raw.published);
    }
    const draft = normalizeGameConfig(raw.draft);
    draft.meta.id = raw.meta.id;
    if (published) published.meta.id = raw.meta.id;
    projects.push({
      meta: {
        id: raw.meta.id,
        templateId: raw.meta.templateId,
        createdAt: raw.meta.createdAt,
        updatedAt: raw.meta.updatedAt,
        publishedAt: raw.meta.publishedAt,
      },
      draft,
      published,
      history: parseHistory(raw.history),
    });
  }
  let base: BackupBase = { draft: normalizeGameConfig({}), active: null, history: [] };
  if (isRecord(parsed.base)) {
    base = {
      draft: isRecord(parsed.base.draft) ? normalizeGameConfig(parsed.base.draft) : normalizeGameConfig({}),
      active: isRecord(parsed.base.active) ? normalizeGameConfig(parsed.base.active) : null,
      history: parseHistory(parsed.base.history),
    };
  }
  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: Number.isFinite(Number(parsed.exportedAt)) ? Number(parsed.exportedAt) : Date.now(),
      projects,
      base,
    },
  };
}

// 应用备份：按选项覆盖同标识作品，并可同时恢复示例游戏草稿与正式配置。
export function applyBackup(backup: MakerBackup, options: BackupImportOptions = {}): BackupImportResult {
  const overwrite = options.overwrite !== false;
  const restoreBase = options.restoreBase !== false;
  const existing = new Set(loadProjectIndex().map((item) => item.id));
  let added = 0;
  let updated = 0;
  let skipped = 0;
  for (const project of backup.projects) {
    const exists = existing.has(project.meta.id);
    if (exists && !overwrite) {
      skipped += 1;
      continue;
    }
    restoreProjectBackup(project);
    if (exists) updated += 1;
    else added += 1;
    existing.add(project.meta.id);
  }
  let baseRestored = false;
  if (restoreBase && backup.base) {
    saveDraftConfig(backup.base.draft);
    if (backup.base.active) saveActiveConfig(backup.base.active);
    else clearActiveConfig();
    saveDraftHistory(backup.base.history);
    baseRestored = true;
  }
  return { added, updated, skipped, baseRestored };
}

export const AUTO_BACKUP_INTERVAL_MS = 15 * 60 * 1000;
const LAST_AUTO_BACKUP_KEY = 'ember-auto-backup-last-v1';
let autoBackupStarted = false;

export interface AutoBackupResult {
  ok: boolean;
  skipped?: boolean;
  path?: string;
  count?: number;
  at?: number;
  error?: string;
}

// 将当前作品与示例配置写入桌面端自动备份目录，按间隔节流并轮换旧文件。
export function runAutoBackup(force = false): AutoBackupResult {
  if (typeof window === 'undefined' || !window.pixiArpgDesktop?.backups) {
    return { ok: false, error: '仅桌面端支持自动备份文件' };
  }
  const now = Date.now();
  if (!force) {
    const last = Number(appStorage.getItem(LAST_AUTO_BACKUP_KEY)) || 0;
    if (now - last < AUTO_BACKUP_INTERVAL_MS) return { ok: true, skipped: true, at: last };
  }
  try {
    const backup = createBackup();
    // 数据为空且未改动过示例草稿时跳过备份，避免空备份轮换掉有价值的旧备份。
    const untouchedBase =
      backup.projects.length === 0 &&
      !hasActiveConfig() &&
      backup.base.history.length === 0 &&
      stringifyGameConfig(backup.base.draft) === stringifyGameConfig(createDefaultGameConfig());
    if (untouchedBase) return { ok: true, skipped: true, at: lastAutoBackupAt() };
    const content = stringifyBackup(backup);
    const saved = saveAutoBackupFile(content);
    if (!saved.ok) return { ok: false, error: saved.error || '自动备份写入失败' };
    appStorage.setItem(LAST_AUTO_BACKUP_KEY, String(now));
    return { ok: true, path: saved.path, count: saved.count, at: now };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 读取最近一次自动备份时间戳，用于设置页展示。
export function lastAutoBackupAt(): number {
  return Number(appStorage.getItem(LAST_AUTO_BACKUP_KEY)) || 0;
}

// 列出桌面端自动备份文件与时间信息。
export function listAutoBackups(): DesktopBackupItem[] {
  return listDesktopBackups();
}

// 启动全局自动备份调度：启动后不久尝试一次，并每三分钟检查间隔。
export function startAutoBackup(): void {
  if (autoBackupStarted || typeof window === 'undefined') return;
  autoBackupStarted = true;
  const tick = (): void => {
    runAutoBackup(false);
  };
  window.setTimeout(tick, 1500);
  window.setInterval(tick, 3 * 60 * 1000);
  window.addEventListener('beforeunload', () => {
    runAutoBackup(false);
  });
}
