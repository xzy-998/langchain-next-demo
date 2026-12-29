// 数据目录迁移：合并两份存储快照，按作品粒度选择较新内容，并尊重删除记录与备份数量上限。

const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_LIMIT } = require('./backups.cjs');

const PROJECT_INDEX_KEY = 'ember-maker-project-index-v1';
const PROJECT_TOMBSTONES_KEY = 'ember-maker-project-tombstones-v1';
const BACKUP_NAME_RE = /^auto-backup-(\d{8}-\d{6})(?:-(\d+))?\.json$/;

// 判断值是否为普通对象。
function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

// 解析作品索引 JSON，只保留形如 { id: string } 的条目。
function parseProjectList(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter((item) => isPlainObject(item) && typeof item.id === 'string' && item.id) : [];
  } catch {
    return [];
  }
}

// 解析删除记录 JSON，返回 { 作品标识: 删除时间戳 } 映射。
function parseTombstones(raw) {
  try {
    const data = JSON.parse(raw);
    if (!isPlainObject(data)) return {};
    const result = {};
    for (const [id, value] of Object.entries(data)) {
      const at = Number(value);
      if (Number.isFinite(at) && at > 0) result[id] = at;
    }
    return result;
  } catch {
    return {};
  }
}

// 生成指定作品的草稿、已发布、历史与恢复快照存储键。
function projectContentKeys(id) {
  return {
    draft: `ember-maker-project-${id}-draft-v1`,
    published: `ember-maker-project-${id}-published-v1`,
    history: `ember-maker-project-${id}-history-v1`,
    recovery: `ember-maker-project-${id}-recovery-v1`,
  };
}

// 生成指定作品的战绩与挑战榜存储键前缀，与渲染进程 storage.ts 保持一致。
function projectRunKeys(id) {
  const recordKey = id === 'ember-rift' ? 'ember-rift-record-v1' : `ember-rift-record-${id}`;
  const runsKey = id === 'ember-rift' ? 'ember-rift-runs-v1' : `ember-rift-runs-${id}-v1`;
  return {
    recordKey,
    runsKey,
    recordDailyPrefix: `${recordKey}:daily:`,
    runsDailyPrefix: `ember-rift-runs-${id}:daily:`,
  };
}

// 从主/备存储快照中挑选同一个键：优先主快照，主快照缺失时回退备用快照。
function pickPresence(primary, secondary, key) {
  if (Object.prototype.hasOwnProperty.call(primary, key)) return { present: true, value: primary[key] };
  if (Object.prototype.hasOwnProperty.call(secondary, key)) return { present: true, value: secondary[key] };
  return { present: false, value: undefined };
}

// 合并两份作品索引 JSON：按作品标识去重并保留最近更新的一条。
function mergeProjectIndexJson(existingRaw, currentRaw) {
  const merged = new Map();
  for (const item of [...parseProjectList(existingRaw), ...parseProjectList(currentRaw)]) {
    const previous = merged.get(item.id);
    if (!previous || Number(item.updatedAt || 0) >= Number(previous.updatedAt || 0)) merged.set(item.id, item);
  }
  return JSON.stringify(Array.from(merged.values()));
}

/**
 * 合并当前目录与目标目录的存储快照。
 * 普通键沿用当前目录覆盖目标目录；作品按标识合并：
 * - 存在删除记录（tombstone）时，仅当作品有草稿或发布内容且备份恢复标记 restoredAt 严格晚于删除记录才视为已恢复，否则按已删除处理并清理两边残留内容；
 * - 同标识作品按索引 updatedAt 取较新一份的草稿、历史与恢复快照，已发布版本按 publishedAt 取较新一份；
 * - 索引条目的 publishedAt 取两边较新的非空值，避免合并后丢失发布标记。
 */
function mergeStorageSnapshots(existingRaw, currentRaw) {
  const existing = isPlainObject(existingRaw) ? existingRaw : {};
  const current = isPlainObject(currentRaw) ? currentRaw : {};
  const merged = { ...existing, ...current };
  const existingList = parseProjectList(existing[PROJECT_INDEX_KEY]);
  const currentList = parseProjectList(current[PROJECT_INDEX_KEY]);
  const tombstones = {};
  for (const raw of [existing[PROJECT_TOMBSTONES_KEY], current[PROJECT_TOMBSTONES_KEY]]) {
    for (const [id, at] of Object.entries(parseTombstones(raw))) {
      tombstones[id] = Math.max(tombstones[id] || 0, at);
    }
  }
  const existingMap = new Map(existingList.map((item) => [item.id, item]));
  const currentMap = new Map(currentList.map((item) => [item.id, item]));
  const ids = new Set([...existingMap.keys(), ...currentMap.keys(), ...Object.keys(tombstones)]);
  const mergedList = [];
  // 记录合并后仍保留的作品：这些作品视为已恢复或从未删除，合并结果会清除其删除记录。
  const survivingIds = new Set();
  for (const id of ids) {
    const existingEntry = existingMap.get(id);
    const currentEntry = currentMap.get(id);
    const contentKeys = projectContentKeys(id);
    const runKeys = projectRunKeys(id);
    const maxUpdated = Math.max(Number(existingEntry?.updatedAt) || 0, Number(currentEntry?.updatedAt) || 0);
    const restoredAt = Math.max(Number(existingEntry?.restoredAt) || 0, Number(currentEntry?.restoredAt) || 0);
    const tombstoneAt = tombstones[id];
    if (tombstoneAt !== undefined) {
      // 有删除记录时，只有确实存在草稿或发布内容且恢复标记（restoreProjectBackup 写入的 restoredAt）严格晚于删除记录才视为已恢复；
      // 不再依赖 updatedAt，避免其他目录时钟超前产生的未来更新时间让已删除作品复活；没有内容的索引残留或未晚于删除记录时仍按已删除处理。
      const hasContent =
        Object.prototype.hasOwnProperty.call(existing, contentKeys.draft) ||
        Object.prototype.hasOwnProperty.call(current, contentKeys.draft) ||
        Object.prototype.hasOwnProperty.call(existing, contentKeys.published) ||
        Object.prototype.hasOwnProperty.call(current, contentKeys.published);
      if (restoredAt <= tombstoneAt || !hasContent) {
        // 已删除作品：移除目标目录中残留的作品内容与相关战绩，并在合并结果中保留删除记录。
        for (const key of [...Object.values(contentKeys), runKeys.recordKey, runKeys.runsKey]) delete merged[key];
        for (const key of Object.keys(merged)) {
          if (key.startsWith(runKeys.recordDailyPrefix) || key.startsWith(runKeys.runsDailyPrefix)) delete merged[key];
        }
        continue;
      }
    }
    if (!existingEntry && !currentEntry) continue;
    for (const key of Object.values(contentKeys)) delete merged[key];
    // 时间相同时保留目标目录已有内容，仅当当前目录作品更新时间严格更新时才覆盖。
    const preferCurrent = Boolean(currentEntry) && (!existingEntry || Number(currentEntry.updatedAt || 0) > Number(existingEntry.updatedAt || 0));
    const primary = preferCurrent ? current : existing;
    const secondary = preferCurrent ? existing : current;
    const primaryEntry = preferCurrent ? currentEntry : existingEntry;
    const secondaryEntry = preferCurrent ? existingEntry : currentEntry;
    const draft = pickPresence(primary, secondary, contentKeys.draft);
    if (draft.present) merged[contentKeys.draft] = draft.value;
    const recovery = pickPresence(primary, secondary, contentKeys.recovery);
    if (recovery.present) merged[contentKeys.recovery] = recovery.value;
    const history = pickPresence(primary, secondary, contentKeys.history);
    if (history.present) merged[contentKeys.history] = history.value;
    // 已发布配置：两边都有时按 publishedAt 取较新一份，只有一边有时沿用存在的一边。
    const existingPubKey = Object.prototype.hasOwnProperty.call(existing, contentKeys.published);
    const currentPubKey = Object.prototype.hasOwnProperty.call(current, contentKeys.published);
    let publishedSource = null;
    if (existingPubKey && currentPubKey) {
      const existingPublishedAt = Number(existingEntry?.publishedAt);
      const currentPublishedAt = Number(currentEntry?.publishedAt);
      const currentPublishedNewer =
        Number.isFinite(currentPublishedAt) && (!Number.isFinite(existingPublishedAt) || currentPublishedAt > existingPublishedAt);
      publishedSource = currentPublishedNewer ? current : existing;
    } else if (currentPubKey) {
      publishedSource = current;
    } else if (existingPubKey) {
      publishedSource = existing;
    }
    if (publishedSource) merged[contentKeys.published] = publishedSource[contentKeys.published];
    // 合并索引条目：保留较新条目的模板与时间，并按两边非空发布时间取较新值。
    const publishedCandidates = [existingEntry?.publishedAt, currentEntry?.publishedAt].filter(
      (value) => typeof value === 'number' && Number.isFinite(value),
    );
    const createdAtPrimary = Number(primaryEntry?.createdAt);
    const createdAtSecondary = Number(secondaryEntry?.createdAt);
    let createdAt = Number.isFinite(createdAtPrimary) ? createdAtPrimary : createdAtSecondary;
    if (Number.isFinite(createdAtPrimary) && Number.isFinite(createdAtSecondary)) createdAt = Math.min(createdAtPrimary, createdAtSecondary);
    const mergedEntry = {
      ...primaryEntry,
      id,
      templateId: (primaryEntry && primaryEntry.templateId) || (secondaryEntry && secondaryEntry.templateId) || 'imported',
      createdAt: Number.isFinite(createdAt) ? createdAt : Date.now(),
      updatedAt: maxUpdated,
      publishedAt: publishedCandidates.length > 0 ? Math.max(...publishedCandidates) : null,
    };
    delete mergedEntry.restoredAt;
    if (restoredAt > 0) mergedEntry.restoredAt = restoredAt;
    mergedList.push(mergedEntry);
    survivingIds.add(id);
  }
  // 合并后保留的作品不再携带删除记录，防止另一个目录的旧删除记录在下一次迁移时把已恢复作品删掉。
  for (const id of survivingIds) delete tombstones[id];
  if (Object.keys(tombstones).length > 0) merged[PROJECT_TOMBSTONES_KEY] = JSON.stringify(tombstones);
  else delete merged[PROJECT_TOMBSTONES_KEY];
  if (existing[PROJECT_INDEX_KEY] !== undefined || current[PROJECT_INDEX_KEY] !== undefined) {
    merged[PROJECT_INDEX_KEY] = JSON.stringify(mergedList);
  }
  return merged;
}

// 按备份文件名中的时间戳与同秒序号倒序比较，最新备份排在前面。
function compareBackupNames(left, right) {
  const leftMatch = BACKUP_NAME_RE.exec(left);
  const rightMatch = BACKUP_NAME_RE.exec(right);
  const leftStamp = leftMatch ? leftMatch[1] : '';
  const rightStamp = rightMatch ? rightMatch[1] : '';
  if (leftStamp !== rightStamp) return rightStamp.localeCompare(leftStamp);
  const leftSeq = leftMatch && leftMatch[2] ? Number(leftMatch[2]) : 0;
  const rightSeq = rightMatch && rightMatch[2] ? Number(rightMatch[2]) : 0;
  return rightSeq - leftSeq;
}

// 将旧数据目录中的自动备份复制到新目录，保留目标目录已有且更新的文件，并按上限裁剪旧备份。
function copyBackupFiles(fromDir, toDir, limit = DEFAULT_LIMIT) {
  if (!fromDir || !toDir || path.resolve(fromDir) === path.resolve(toDir)) return 0;
  const sourceDir = path.join(fromDir, 'backups');
  const targetDir = path.join(toDir, 'backups');
  const maxFiles = Math.max(1, Math.floor(Number(limit) || DEFAULT_LIMIT));
  let count = 0;
  try {
    if (!fs.existsSync(sourceDir)) return 0;
    fs.mkdirSync(targetDir, { recursive: true });
    for (const name of fs.readdirSync(sourceDir)) {
      if (!BACKUP_NAME_RE.test(name)) continue;
      const target = path.join(targetDir, name);
      if (fs.existsSync(target)) continue;
      fs.copyFileSync(path.join(sourceDir, name), target);
      count += 1;
    }
    const names = fs
      .readdirSync(targetDir)
      .filter((name) => BACKUP_NAME_RE.test(name))
      .sort(compareBackupNames);
    for (let index = maxFiles; index < names.length; index += 1) {
      try {
        fs.unlinkSync(path.join(targetDir, names[index]));
      } catch {
        // 单个旧备份清理失败时继续处理其余文件。
      }
    }
  } catch {
    // 备份文件复制失败时不阻断数据目录切换。
  }
  return count;
}

module.exports = {
  PROJECT_INDEX_KEY,
  PROJECT_TOMBSTONES_KEY,
  projectContentKeys,
  projectRunKeys,
  mergeProjectIndexJson,
  mergeStorageSnapshots,
  copyBackupFiles,
};
