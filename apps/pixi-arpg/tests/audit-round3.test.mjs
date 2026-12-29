// 第三轮对抗性审计修复回归测试：覆盖规则校验/修复、评分与生存时间轴、偏好与手柄、配置清洗、存储墓碑、备份与迁移合并、预览负载与模板骨架。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  BOON_PACKS,
  applyBoonPackToConfig,
  createDefaultGameConfig,
  normalizeGameConfig,
} from '../src/game/schema.ts';
import { cloneRuleGroups } from '../src/game/rule-groups.ts';
import { RULE_CROSS_CHECKS, autoFixRuleGroups, isRuleGroupActive } from '../src/game/rule-meta.ts';
import {
  createSurvivalTimelineState,
  evaluateChallengeScore,
  rollDailyModifierIds,
  survivalTimelineTick,
} from '../src/game/rule-mechanics.ts';
import { DEFAULT_KEY_BINDINGS, appStorage, findKeyBindingConflict, isValidKeyCode, sanitizeKeyBindings } from '../src/game/prefs.ts';
import { DEFAULT_GAMEPAD_BINDINGS, findGamepadBindingConflict } from '../src/game/gamepad.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import {
  PREVIEW_PAYLOAD_KEY,
  PREVIEW_PAYLOAD_TTL_MS,
  consumePreviewPayload,
  writePreviewPayload,
} from '../src/game/preview-payload.ts';
import { parseBackup, applyBackup } from '../src/game/backup.ts';

const require = createRequire(import.meta.url);
const { PROJECT_INDEX_KEY, PROJECT_TOMBSTONES_KEY, mergeStorageSnapshots } = require('../electron/migrate.cjs');
const { createBackupStore } = require('../electron/backups.cjs');

// 每个测试前清空伪 localStorage，避免作品、墓碑与预览负载互相污染。
const localBacking = new Map();
const fakeLocalStorage = {
  get length() {
    return localBacking.size;
  },
  key(index) {
    return Array.from(localBacking.keys())[index] ?? null;
  },
  getItem(key) {
    return localBacking.has(key) ? localBacking.get(key) : null;
  },
  setItem(key, value) {
    localBacking.set(String(key), String(value));
  },
  removeItem(key) {
    localBacking.delete(key);
  },
};
globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');

beforeEach(() => {
  localBacking.clear();
});

// 按标识查找规则交叉检查条目，便于直接验证检查与修复函数。
function crossCheck(id) {
  const item = RULE_CROSS_CHECKS.find((entry) => entry.id === id);
  assert.ok(item, `缺少规则交叉检查 ${id}`);
  return item;
}

test('牌组权重自动修复：首项为 0 时仍把舍入差摊到合法项，权重之和精确等于 100', () => {
  const config = createDefaultGameConfig();
  config.rules.deck.enabled = true;
  config.rules.deck.rarityWeights = [0, 60, 100];
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  const weights = config.rules.deck.rarityWeights;
  assert.equal(weights.reduce((sum, item) => sum + item, 0), 100);
  assert.ok(weights.every((item) => item >= 0 && item <= 100));
  assert.equal(weights[0], 0);
});

test('塔防升级列表长度校验与自动修复按取整后的最高等级计算', () => {
  const config = createDefaultGameConfig();
  config.rules.tower.enabled = true;
  config.rules.tower.maxLevel = 3.4;
  const lengthCheck = crossCheck('tower-upgrade-length');
  assert.equal(lengthCheck.check(config.rules, config), null);
  config.rules.tower.maxLevel = 3.6;
  assert.match(lengthCheck.check(config.rules, config) ?? '', /需要 3 项/);
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  assert.equal(lengthCheck.check(config.rules, config), null);
  assert.equal(config.rules.tower.upgradeCostPct.length, 3);
  assert.equal(config.rules.tower.upgradeDamageMul.length, 3);
  assert.equal(config.rules.tower.upgradeRangeBonus.length, 3);
  assert.equal(config.rules.tower.upgradeHasteBonus.length, 3);
});

test('精英潮进度与补给点冲突时自动修复会避开全部补给点并消除错误', () => {
  const config = createDefaultGameConfig();
  config.rules.survivalTimeline.enabled = true;
  config.rules.survivalTimeline.supplyAtPct = [0.28, 0.5, 0.95];
  config.rules.survivalTimeline.eliteSurgeAtPct = 0.95;
  const check = crossCheck('survival-elite-supply-conflict');
  assert.ok(check.check(config.rules, config));
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  assert.equal(check.check(config.rules, config), null);
  assert.equal(config.rules.survivalTimeline.eliteSurgeAtPct, 0.94);
  assert.ok(!config.rules.survivalTimeline.supplyAtPct.includes(config.rules.survivalTimeline.eliteSurgeAtPct));
});

test('喘息波与首领波重叠校验按 breatherAfterWave + 1 判断', () => {
  const config = createDefaultGameConfig();
  config.rules.pacing.enabled = true;
  config.rules.pacing.breatherEnabled = true;
  config.rules.pacing.breatherAfterWave = 5;
  config.rules.pacing.bossWave = 6;
  const check = crossCheck('pacing-breather-not-boss');
  assert.match(check.check(config.rules, config) ?? '', /第 6 波/);
  config.rules.pacing.bossWave = 10;
  assert.equal(check.check(config.rules, config), null);
});

test('无伤项权重为 0 时不计入 S 级达标分项', () => {
  const rules = cloneRuleGroups().challengeScore;
  rules.enabled = true;
  rules.weightTime = 45;
  rules.weightSurvival = 30;
  rules.weightCombo = 25;
  rules.weightNoHit = 0;
  rules.rankS = 95;
  rules.rankSMinCategories = 4;
  rules.rankSMinCategoryPct = 0.8;
  const input = {
    cleared: true,
    remainingRatio: 0.5,
    damageTakenPct: 0,
    maxCombo: 500,
    totalKills: 100,
    wavesCleared: 5,
    totalWaves: 5,
  };
  const zeroWeight = evaluateChallengeScore(input, rules);
  assert.equal(zeroWeight.noHit.max, 0);
  assert.equal(zeroWeight.noHit.pct, 0);
  assert.equal(zeroWeight.sEligible, false);
  assert.equal(zeroWeight.rankKey, 'A');
  // 对照：补回无伤权重并保持四项总和 100、满分时四项均达标才可评为 S。
  rules.weightTime = 35;
  rules.weightNoHit = 15;
  const fullWeight = evaluateChallengeScore(input, rules);
  assert.equal(fullWeight.sEligible, true);
  assert.equal(fullWeight.rankKey, 'S');
});

test('生存时间轴关闭归零清场时只发出一次清场结算事件', () => {
  const rules = { ...cloneRuleGroups().survivalTimeline, enabled: true };
  const cleanupState = createSurvivalTimelineState();
  const first = survivalTimelineTick(cleanupState, 999, 10, { ...rules, clearOnTimer: false });
  assert.deepEqual(
    first.filter((event) => event.type === 'cleanup-start' || event.type === 'clear'),
    [{ type: 'cleanup-start' }],
  );
  assert.equal(cleanupState.cleanup, true);
  assert.equal(cleanupState.cleared, false);
  assert.deepEqual(survivalTimelineTick(cleanupState, 1, 10, { ...rules, clearOnTimer: false }), []);
  const clearState = createSurvivalTimelineState();
  const cleared = survivalTimelineTick(clearState, 999, 10, { ...rules, clearOnTimer: true });
  assert.deepEqual(
    cleared.filter((event) => event.type === 'clear' || event.type === 'cleanup-start'),
    [{ type: 'clear' }],
  );
  assert.equal(clearState.cleared, true);
  assert.equal(clearState.cleanup, false);
});

test('每日词缀滚动抽取结果确定且相邻两天不重复', () => {
  const day1 = rollDailyModifierIds('2026-12-28', 2, 2);
  const day2 = rollDailyModifierIds('2026-12-29', 2, 2);
  assert.equal(day1.length, 2);
  assert.equal(day2.length, 2);
  assert.deepEqual(day1, rollDailyModifierIds('2026-12-28', 2, 2));
  for (const id of day1) assert.ok(!day2.includes(id));
});

test('Enter 与 NumpadEnter 为保留键，不能绑定到动作键', () => {
  assert.equal(isValidKeyCode('Enter'), false);
  assert.equal(isValidKeyCode('NumpadEnter'), false);
  assert.ok(findKeyBindingConflict(DEFAULT_KEY_BINDINGS, 'q', 'Enter'));
  assert.ok(findKeyBindingConflict(DEFAULT_KEY_BINDINGS, 'mute', 'Enter'));
  const sanitized = sanitizeKeyBindings({ ...DEFAULT_KEY_BINDINGS, q: 'Enter', mute: 'NumpadEnter' });
  assert.equal(sanitized.q, DEFAULT_KEY_BINDINGS.q);
  assert.equal(sanitized.mute, DEFAULT_KEY_BINDINGS.mute);
});

test('手柄改键冲突检测把按钮 0 视为固定确认键', () => {
  // 默认普攻占用 A（按钮 0），其他动作改绑到 A 首先报告与普攻冲突。
  assert.equal(findGamepadBindingConflict(DEFAULT_GAMEPAD_BINDINGS, 'q', 0), 'attack');
  // 普攻改绑到其他按键后，其余动作仍不能占用固定确认键 A。
  const reboundAttack = { ...DEFAULT_GAMEPAD_BINDINGS, attack: [7, 5] };
  assert.equal(findGamepadBindingConflict(reboundAttack, 'q', 0), 'confirm');
  assert.equal(findGamepadBindingConflict(reboundAttack, 'dash', 0), 'confirm');
  assert.equal(findGamepadBindingConflict(reboundAttack, 'attack', 0), null);
  assert.equal(findGamepadBindingConflict(DEFAULT_GAMEPAD_BINDINGS, 'q', 1), 'dash');
});

test('浏览器存储写入失败时内存兜底可被读取、枚举与移除', () => {
  const previousWindow = globalThis.window;
  const throwingLocal = {
    length: 0,
    key: () => null,
    getItem: () => null,
    setItem: () => {
      throw new Error('quota exceeded');
    },
    removeItem: () => {},
  };
  globalThis.window = { localStorage: throwingLocal, location: { search: '' } };
  try {
    assert.equal(appStorage.setItem('audit-memory-fallback-key', 'kept'), false);
    assert.equal(appStorage.getItem('audit-memory-fallback-key'), 'kept');
    assert.ok(appStorage.keys().includes('audit-memory-fallback-key'));
    appStorage.removeItem('audit-memory-fallback-key');
    assert.equal(appStorage.getItem('audit-memory-fallback-key'), null);
  } finally {
    globalThis.window = previousWindow;
  }
});

test('配置文本清洗在长度截断时丢弃孤立代理项', () => {
  const cut = createDefaultGameConfig();
  cut.meta.title = `${'a'.repeat(15)}😀`;
  const cutTitle = normalizeGameConfig(cut).meta.title;
  assert.equal(cutTitle, 'a'.repeat(15));
  for (let index = 0; index < cutTitle.length; index += 1) {
    const code = cutTitle.charCodeAt(index);
    assert.ok(code < 0xd800 || code > 0xdfff);
  }
  const leading = createDefaultGameConfig();
  leading.meta.title = '\udc00余烬';
  assert.equal(normalizeGameConfig(leading).meta.title, '余烬');
});

test('恩赐组合套用遵守恩赐池 40 项上限', () => {
  const config = createDefaultGameConfig();
  const pack = BOON_PACKS.find((item) => item.boonIds.length >= 3);
  assert.ok(pack);
  const base = config.boons[0];
  config.boons = Array.from({ length: 38 }, (_, index) => ({ ...base, id: `audit-pad-${index}`, name: `占位 ${index}` }));
  const added = applyBoonPackToConfig(config, pack.id);
  assert.equal(added, 2);
  assert.equal(config.boons.length, 40);
  assert.equal(applyBoonPackToConfig(config, pack.id), 0);
});

test('空白骨架选择牌组或赌坊玩法时自动启用对应规则组', () => {
  const deck = buildGameFromTemplate('blank', { id: 'audit-blank-deck', title: '空白牌组', mode: 'deck' });
  assert.equal(deck.rules.mode, 'deck');
  assert.equal(deck.rules.deck.enabled, true);
  assert.equal(isRuleGroupActive(deck.rules, 'deck'), true);
  const gamble = buildGameFromTemplate('blank', { id: 'audit-blank-gamble', title: '空白赌坊', mode: 'gamble' });
  assert.equal(gamble.rules.mode, 'gamble');
  assert.equal(gamble.rules.gamble.enabled, true);
  assert.equal(isRuleGroupActive(gamble.rules, 'gamble'), true);
});

test('已删除作品的编辑页自动保存与重复发布被拒绝，索引不会复活', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '待删除作品' });
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  storage.deleteProject(record.id);
  assert.equal(storage.saveProjectDraft(record.id, config), false);
  assert.equal(storage.publishProject(record.id, config), false);
  storage.touchProjectRecord(record.id, { templateId: 'standard' });
  assert.equal(storage.loadProjectIndex().some((item) => item.id === record.id), false);
  assert.equal(typeof storage.loadProjectTombstones()[record.id], 'number');
});

test('备份恢复写入当前更新时间与恢复标记并清除删除记录', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '恢复后的作品' });
  storage.deleteProject(record.id);
  const before = Date.now();
  storage.restoreProjectBackup({
    meta: { ...record, updatedAt: 1 },
    draft: config,
    published: null,
    history: [],
  });
  const meta = storage.loadProjectIndex().find((item) => item.id === record.id);
  assert.ok(meta);
  assert.ok(meta.updatedAt >= before);
  assert.ok(typeof meta.restoredAt === 'number' && meta.restoredAt >= before);
  assert.equal(storage.loadProjectTombstones()[record.id], undefined);
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '恢复后的作品');
});

test('合并迁移：删除记录按恢复标记判定，未来更新时间不会让已删除作品复活', () => {
  const draftKey = (id) => `ember-maker-project-${id}-draft-v1`;
  const entry = (id, extra = {}) => ({ id, templateId: 'standard', createdAt: 10, updatedAt: 20, publishedAt: null, ...extra });
  // 其他目录的已删除作品即使携带远在将来的 updatedAt，没有恢复标记仍按已删除处理。
  const futureDeleted = mergeStorageSnapshots(
    { [PROJECT_INDEX_KEY]: JSON.stringify([entry('p-future', { updatedAt: Date.now() + 10 * 365 * 86400000 })]), [draftKey('p-future')]: 'stale' },
    { [PROJECT_TOMBSTONES_KEY]: JSON.stringify({ 'p-future': 1000 }) },
  );
  assert.equal(JSON.parse(futureDeleted[PROJECT_INDEX_KEY]).some((item) => item.id === 'p-future'), false);
  assert.equal(futureDeleted[draftKey('p-future')], undefined);
  assert.deepEqual(JSON.parse(futureDeleted[PROJECT_TOMBSTONES_KEY]), { 'p-future': 1000 });
  // 在目标目录从备份恢复（restoredAt 晚于另一目录的删除记录）的作品合并后保留内容并清除删除记录。
  const restored = mergeStorageSnapshots(
    { [PROJECT_INDEX_KEY]: JSON.stringify([entry('p-restored', { updatedAt: 100, restoredAt: 5000 })]), [draftKey('p-restored')]: 'restored' },
    { [PROJECT_INDEX_KEY]: '[]', [PROJECT_TOMBSTONES_KEY]: JSON.stringify({ 'p-restored': 2000 }) },
  );
  const mergedIndex = JSON.parse(restored[PROJECT_INDEX_KEY]);
  assert.equal(mergedIndex.some((item) => item.id === 'p-restored'), true);
  assert.equal(mergedIndex.find((item) => item.id === 'p-restored').restoredAt, 5000);
  assert.equal(restored[draftKey('p-restored')], 'restored');
  assert.equal(restored[PROJECT_TOMBSTONES_KEY], undefined);
});

test('备份解析缺少 base 时保持 base 为 null，应用备份不会覆盖当前示例草稿与正式配置', () => {
  const draft = createDefaultGameConfig();
  draft.meta.title = '保留的草稿';
  const active = createDefaultGameConfig();
  active.meta.title = '保留的正式配置';
  storage.saveDraftConfig(draft);
  storage.saveActiveConfig(active);
  const parsed = parseBackup(JSON.stringify({ format: 'ember-maker-backup', version: 1, exportedAt: 1, projects: [] }));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.backup.base, null);
  const result = applyBackup(parsed.backup);
  assert.equal(result.baseRestored, false);
  assert.equal(storage.loadDraftConfig().meta.title, '保留的草稿');
  assert.equal(storage.loadActiveConfig()?.meta.title, '保留的正式配置');
});

test('自动备份轮换在系统时钟回拨时仍保留刚写入的备份', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ember-backup-rollback-'));
  try {
    const store = createBackupStore(temp, 3);
    const newer = [new Date(2026, 11, 28, 10, 0, 0), new Date(2026, 11, 28, 11, 0, 0), new Date(2026, 11, 28, 12, 0, 0)];
    for (const at of newer) assert.equal(store.save(`content-${at.getHours()}`, at.getTime()).ok, true);
    // 模拟时钟回拨：新写入的备份时间戳比已有文件都旧。
    const rollback = store.save('content-rollback', new Date(2026, 11, 27, 9, 0, 0).getTime());
    assert.equal(rollback.ok, true);
    assert.equal(fs.existsSync(rollback.path), true);
    const names = store.list().map((item) => item.name);
    assert.equal(names.length, 3);
    assert.ok(names.includes(path.basename(rollback.path)));
    assert.equal(names.includes('auto-backup-20261228-120000.json'), true);
    assert.equal(names.includes('auto-backup-20261228-110000.json'), true);
    assert.equal(names.includes('auto-backup-20261228-100000.json'), false);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('预览负载按作品归属与有效期消费，不匹配或过期时不会串味', () => {
  const config = createDefaultGameConfig();
  config.meta.title = '预览负载配置';
  writePreviewPayload(config, 'proj-a');
  assert.notEqual(window.localStorage.getItem(PREVIEW_PAYLOAD_KEY), null);
  assert.equal(consumePreviewPayload('proj-b'), null);
  assert.notEqual(window.localStorage.getItem(PREVIEW_PAYLOAD_KEY), null);
  const consumed = consumePreviewPayload('proj-a');
  assert.equal(consumed?.meta.title, '预览负载配置');
  assert.equal(window.localStorage.getItem(PREVIEW_PAYLOAD_KEY), null);
  // 过期负载即使归属一致也会被清理且不返回配置。
  window.localStorage.setItem(PREVIEW_PAYLOAD_KEY, JSON.stringify({ at: 1000, projectId: 'proj-a', config }));
  assert.equal(consumePreviewPayload('proj-a', 1000 + PREVIEW_PAYLOAD_TTL_MS + 1), null);
  assert.equal(window.localStorage.getItem(PREVIEW_PAYLOAD_KEY), null);
  // 恰好达到有效期边界时仍可消费。
  window.localStorage.setItem(PREVIEW_PAYLOAD_KEY, JSON.stringify({ at: 1000, projectId: 'proj-a', config }));
  assert.equal(consumePreviewPayload('proj-a', 1000 + PREVIEW_PAYLOAD_TTL_MS)?.meta.title, '预览负载配置');
  assert.equal(window.localStorage.getItem(PREVIEW_PAYLOAD_KEY), null);
});
