// 第五轮对抗性审计修复回归测试：覆盖命运之门全史诗保底、弹幕精确周期、每日词缀锚点前日期、护送取整校验、恩赐筛选、备份事务恢复、发布时间与索引写入、恢复快照返回值、教练提示与导出文案。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import { RULE_CROSS_CHECKS, autoFixRuleGroups } from '../src/game/rule-meta.ts';
import {
  createGateDraftState,
  createSurvivalTimelineState,
  rollDailyModifierIds,
  rollGateDraft,
  survivalTimelineTick,
} from '../src/game/rule-mechanics.ts';
import { createRng } from '../src/game/rng.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { drawBoons } from '../src/game/progression.ts';
import { applyBackup, lastAutoBackupAt, parseBackup } from '../src/game/backup.ts';
import { coachTipsForConfig } from '../src/game/coach.ts';

// 每个测试前清空伪 localStorage，并允许按需让指定键的写入或移除失败。
const localBacking = new Map();
let failWhen = null;
let failRemoveWhen = null;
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
    if (failWhen && failWhen(String(key))) throw new Error('quota exceeded');
    localBacking.set(String(key), String(value));
  },
  removeItem(key) {
    if (failRemoveWhen && failRemoveWhen(String(key))) throw new Error('remove denied');
    localBacking.delete(key);
  },
};
globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');
const { appStorage } = await import('../src/game/prefs.ts');

beforeEach(() => {
  localBacking.clear();
  // 清空 appStorage 内存兜底，避免失败写入用例留下的键跨测试污染后续读取。
  for (const key of appStorage.keys()) appStorage.removeItem(key);
  failWhen = null;
  failRemoveWhen = null;
  delete globalThis.window.pixiArpgDesktop;
});

// 按标识查找规则交叉检查条目。
function crossCheck(id) {
  const item = RULE_CROSS_CHECKS.find((entry) => entry.id === id);
  assert.ok(item, `缺少规则交叉检查 ${id}`);
  return item;
}

// 生成导出说明 HTML 文本，便于断言语案随配置动态变化。
function guideHtml(templateId, mutate) {
  const config = buildGameFromTemplate(templateId, { id: `r5-${templateId}`, title: templateId });
  if (mutate) mutate(config);
  return buildStandaloneHtml(config, '/*engine*/');
}

// 按标识读取教练提示文本。
function coachText(config, id) {
  const tip = coachTipsForConfig(config).find((item) => item.id === id);
  assert.ok(tip, `缺少教练提示 ${id}`);
  return tip.text;
}

test('命运之门整组史诗时仍保证恩赐保底并把最后一扇门降为稀有', () => {
  const config = createDefaultGameConfig();
  const rules = config.rules;
  rules.gateDraft.enabled = true;
  rules.gateDraft.guaranteeBoonWithin = 1;
  rules.gateDraft.noDuplicateTypes = true;
  rules.gateDraft.curseGateChance = 0;
  rules.gateDraft.rarityTier1 = [0, 0, 100];
  rules.gateDraft.rarityTier2 = [0, 0, 100];
  rules.gateDraft.rarityTier3 = [0, 0, 100];
  for (let seed = 1; seed <= 20; seed += 1) {
    const state = createGateDraftState(rules);
    const choices = rollGateDraft(createRng(seed * 13), rules, 1, state, { count: 3 });
    assert.equal(choices.length, 3);
    const boonChoices = choices.filter((item) => item.gate.id === 'boon');
    assert.equal(boonChoices.length, 1, `种子 ${seed} 应恰好一扇恩赐门`);
    assert.equal(boonChoices[0].rarity, 1, '保底门为降档后的稀有');
    assert.ok(choices.slice(0, 2).every((item) => item.rarity === 2));
    assert.equal(state.boonGateCounter, 0, '出现恩赐门后保底计数复位');
    assert.equal(new Set(choices.filter((item) => item.gate.id !== 'curse').map((item) => item.gate.id)).size, 3);
  }
});

test('弹幕在 1/60 步长下周期严格等于配置间隔且预警早于齐射 warn 秒', () => {
  const rules = {
    ...DEFAULT_RULE_GROUPS.survivalTimeline,
    supplyAtPct: [],
    eliteSurgeAtPct: 0.99,
    eliteSurgeAdvanceWarnSeconds: 0,
    eliteSurgeWarnSeconds: 0,
    finaleSeconds: 0,
    barrageStartPct: 0.1,
    barrageInterval: 0.5,
    barrageWarnSeconds: 0.3,
  };
  const total = 20;
  const dt = 1 / 60;
  const state = createSurvivalTimelineState();
  const volleys = [];
  const warns = [];
  for (let tick = 0; tick < total / dt; tick += 1) {
    const time = (tick + 1) * dt;
    for (const event of survivalTimelineTick(state, dt, total, rules)) {
      if (event.type === 'barrage-volley') volleys.push(time);
      if (event.type === 'barrage-warn') warns.push(time);
    }
  }
  assert.ok(volleys.length >= 34, `20 秒内应有 30+ 轮齐射，实际 ${volleys.length}`);
  assert.equal(state.barrageRounds, volleys.length);
  for (let index = 1; index < volleys.length; index += 1) {
    const gap = volleys[index] - volleys[index - 1];
    assert.ok(Math.abs(gap - 0.5) < 1e-6, `齐射间隔应严格 0.5 秒，实际 ${gap}`);
  }
  assert.ok(Math.abs(volleys[volleys.length - 1] - (volleys[0] + (volleys.length - 1) * 0.5)) < 1e-6, '长时间运行无周期漂移');
  assert.ok(Math.abs(volleys[0] - 2.5) < 1e-6, `首轮齐射约 2.5 秒，实际 ${volleys[0]}`);
  assert.equal(warns.length, volleys.length);
  for (let index = 0; index < volleys.length; index += 1) {
    assert.ok(Math.abs(volleys[index] - warns[index] - 0.3) < 1e-6, `第 ${index + 1} 轮预警应早 0.3 秒`);
  }
});

test('弹幕单帧跨过多个周期时补发对应轮次并结转超时', () => {
  const rules = {
    ...DEFAULT_RULE_GROUPS.survivalTimeline,
    supplyAtPct: [],
    eliteSurgeAtPct: 0.99,
    eliteSurgeAdvanceWarnSeconds: 0,
    eliteSurgeWarnSeconds: 0,
    finaleSeconds: 0,
    barrageStartPct: 0.05,
    barrageInterval: 0.5,
    barrageWarnSeconds: 0.3,
  };
  const state = createSurvivalTimelineState();
  const first = survivalTimelineTick(state, 1.2, 10, rules);
  assert.equal(first.filter((event) => event.type === 'barrage-volley').length, 1, '触发帧只按超过起始进度点的时间推进，1.2 秒首帧结算 1 轮齐射');
  let totalRounds = 0;
  totalRounds += first.filter((event) => event.type === 'barrage-volley').length;
  for (let tick = 0; tick < 8; tick += 1) {
    const events = survivalTimelineTick(state, 1.2, 10, rules);
    totalRounds += events.filter((event) => event.type === 'barrage-volley').length;
  }
  // 起始进度点 0.5 秒，首轮 1.0 秒，之后每 0.5 秒一轮；前 8 帧推进到 9.6 秒共 18 轮，第 9 帧到 10.8 秒已过终点不再齐射。
  assert.equal(totalRounds, 18, `大步长下总轮次不丢失，实际 ${totalRounds}`);
  assert.equal(state.barrageRounds, totalRounds);
});

test('每日挑战词缀对 2020 锚点之前的日期也能抽取且相邻两日不重复', () => {
  const day1 = rollDailyModifierIds('1999-12-30', 2, 3);
  const day2 = rollDailyModifierIds('1999-12-31', 2, 3);
  assert.equal(day1.length, 3);
  assert.equal(day2.length, 3);
  assert.equal(new Set(day1).size, 3);
  assert.equal(new Set(day2).size, 3);
  assert.ok(day2.every((id) => !day1.includes(id)), '锚点前相邻两日词缀不应重复');
  assert.deepEqual(day1, rollDailyModifierIds('1999-12-30', 2, 3));
});

test('护送检查点交叉校验按运行时取整口径比较并修复越界配置', () => {
  const config = createDefaultGameConfig();
  const check = crossCheck('escortpush-checkpoint-layout');
  config.rules.escortPush.enabled = true;
  config.rules.escortPush.segments = 2.2;
  config.rules.escortPush.checkpoints = 1.6;
  assert.match(check.check(config.rules, config) ?? '', /小于推进段数/);
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  assert.equal(config.rules.escortPush.checkpoints, 1);
  assert.equal(check.check(config.rules, config), null);
  // 取整后合法的尾数不应误报。
  config.rules.escortPush.segments = 4.4;
  config.rules.escortPush.checkpoints = 1.2;
  assert.equal(check.check(config.rules, config), null);
});

test('恩赐抽取按实际塔防模式与旧炮塔阵列判断核心与霜噬是否可用', () => {
  const pickIds = (mutate) => {
    const config = createDefaultGameConfig();
    config.rules.mode = 'defense';
    config.rules.combatStyle = 'ember';
    config.rules.tower.enabled = true;
    config.rules.tower.enabledKinds = ['arrow'];
    config.rules.towerCount = 0;
    config.rules.towerKindsEnabled = false;
    config.rules.towerKindMode = 'cycle';
    mutate(config);
    return new Set(drawBoons(createRng(9), config, {}, 999).map((boon) => boon.id));
  };
  // 自由建塔只启用箭塔：有炮塔核心，无冰霜来源。
  const laneArrow = pickIds((config) => {
    config.rules.tower.path = 'lane';
  });
  assert.ok(laneArrow.has('core'));
  assert.ok(!laneArrow.has('rime'));
  // 自由建塔（指挥官塔防）只保留对建塔与全局收益有效的恩赐：霜噬等只强化主角的恩赐不再进入三选一池。
  const laneFrost = pickIds((config) => {
    config.rules.tower.path = 'snake';
    config.rules.tower.enabledKinds = ['arrow', 'frost'];
  });
  assert.ok(laneFrost.has('core'), '塔芯（防御塔伤害）在指挥官塔防中可用');
  assert.ok(!laneFrost.has('rime'), '霜噬（减速增伤）对指挥官塔防无效，应被过滤');
  const commanderPool = drawBoons(createRng(11), (() => {
    const config = createDefaultGameConfig();
    config.rules.mode = 'defense';
    config.rules.combatStyle = 'ember';
    config.rules.tower.enabled = true;
    config.rules.tower.enabledKinds = ['arrow'];
    config.rules.tower.path = 'lane';
    return config;
  })(), {}, 999);
  assert.ok(commanderPool.length > 0, '指挥官塔防应有三选一恩赐池');
  for (const boon of commanderPool) {
    const effects = [boon.effect, ...(boon.extraEffects ?? [])];
    assert.ok(
      effects.every(
        (effect) =>
          effect.kind === 'rule' ||
          (effect.kind === 'stat' && effect.key === 'bossDamage') ||
          (effect.kind === 'special' && (effect.key === 'towerPower' || effect.key === 'goldGain' || effect.key === 'xpGain')),
      ),
      `指挥官塔防恩赐池不应包含无效恩赐：${boon.id}`,
    );
  }
  // 径直冲刺走旧炮塔阵列：关闭旧塔或 0 座时不提供核心与霜噬。
  const directNone = pickIds((config) => {
    config.rules.tower.path = 'direct';
  });
  assert.ok(!directNone.has('core'));
  assert.ok(!directNone.has('rime'));
  // 旧阵列循环模式 2 座只有快速与重炮，3 座起出现冰霜塔。
  const directTwo = pickIds((config) => {
    config.rules.tower.path = 'direct';
    config.rules.towerCount = 2;
    config.rules.towerKindsEnabled = true;
    config.rules.towerKindMode = 'cycle';
  });
  assert.ok(directTwo.has('core'));
  assert.ok(!directTwo.has('rime'));
  const directThree = pickIds((config) => {
    config.rules.tower.path = 'direct';
    config.rules.towerCount = 3;
    config.rules.towerKindsEnabled = true;
    config.rules.towerKindMode = 'cycle';
  });
  assert.ok(directThree.has('rime'));
});

test('备份恢复示例配置写入失败时事务回滚并返回 baseFailed', () => {
  const oldDraft = createDefaultGameConfig();
  oldDraft.meta.title = '旧示例草稿';
  const oldActive = createDefaultGameConfig();
  oldActive.meta.title = '旧正式配置';
  assert.equal(storage.saveDraftConfig(oldDraft), true);
  assert.equal(storage.saveActiveConfig(oldActive), true);
  const newDraft = createDefaultGameConfig();
  newDraft.meta.title = '新示例草稿';
  const newActive = createDefaultGameConfig();
  newActive.meta.title = '新正式配置';
  const backup = {
    format: 'ember-maker-backup',
    version: 1,
    exportedAt: 1,
    projects: [],
    base: { draft: newDraft, active: newActive, history: [] },
  };
  failWhen = (key) => key === storage.ACTIVE_GAME_KEY;
  const result = applyBackup(backup, { restoreBase: true });
  failWhen = null;
  assert.equal(result.baseRestored, false);
  assert.equal(result.baseFailed, true);
  assert.equal(result.failed, 0);
  assert.equal(storage.loadDraftConfig().meta.title, '旧示例草稿', '正式配置移除失败时草稿恢复应回滚');
  assert.equal(storage.loadActiveConfig().meta.title, '旧正式配置');
});

test('备份恢复示例配置成功时返回 baseRestored 且不附带 baseFailed', () => {
  const oldActive = createDefaultGameConfig();
  oldActive.meta.title = '待移除正式配置';
  storage.saveActiveConfig(oldActive);
  const draft = createDefaultGameConfig();
  draft.meta.title = '恢复的示例草稿';
  const historyConfig = createDefaultGameConfig();
  historyConfig.meta.title = '历史版本';
  const backup = {
    format: 'ember-maker-backup',
    version: 1,
    exportedAt: 1,
    projects: [],
    base: { draft, active: null, history: [{ at: 100, config: historyConfig }] },
  };
  const result = applyBackup(backup, { restoreBase: true });
  assert.equal(result.baseRestored, true);
  assert.equal('baseFailed' in result, false);
  assert.equal(storage.loadDraftConfig().meta.title, '恢复的示例草稿');
  assert.equal(storage.hasActiveConfig(), false);
  assert.equal(storage.loadDraftHistory().length, 1);
  assert.equal(storage.loadDraftHistory()[0].config.meta.title, '历史版本');
});

test('恢复快照写入与清理返回布尔值，失败时不再伪装成功', () => {
  const config = createDefaultGameConfig();
  failWhen = (key) => key.startsWith('ember-rift-editor-recovery');
  assert.equal(storage.saveRecoveryDraft(null, config), false);
  failWhen = (key) => key.startsWith('ember-maker-project-') && key.endsWith('-recovery-v1');
  assert.equal(storage.saveRecoveryDraft('proj-r5', config), false);
  failWhen = null;
  assert.equal(storage.saveRecoveryDraft('proj-r5', config), true);
  failRemoveWhen = (key) => key === 'ember-maker-project-proj-r5-recovery-v1';
  assert.equal(storage.clearRecoveryDraft('proj-r5'), false);
  failRemoveWhen = null;
  assert.equal(storage.clearRecoveryDraft('proj-r5'), true);
  failRemoveWhen = (key) => key === storage.ACTIVE_GAME_KEY;
  assert.equal(storage.clearActiveConfig(), false);
  failRemoveWhen = null;
  failWhen = (key) => key === 'ember-rift-editor-history-v1';
  assert.equal(storage.saveDraftHistory([{ at: 1, config }]), false);
  failWhen = null;
  assert.equal(storage.saveDraftHistory([{ at: 1, config }]), true);
});

test('备份恢复清理旧发布版失败时回滚并返回 false', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '旧发布' });
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  assert.equal(storage.publishProject(record.id, config), true);
  const next = buildGameFromTemplate('standard', { id: record.id, title: '新草稿' });
  failRemoveWhen = (key) => key === `ember-maker-project-${record.id}-published-v1`;
  const restored = storage.restoreProjectBackup({ meta: { ...record, publishedAt: Date.now() }, draft: next, published: null, history: [] });
  failRemoveWhen = null;
  assert.equal(restored, false);
  assert.ok(storage.loadProjectPublished(record.id), '旧发布版仍在');
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '旧发布');
});

test('草稿内容未变化时重复保存不推进 updatedAt，变化后才更新', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '稳定草稿' });
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  const index = storage.loadProjectIndex();
  const target = index.find((item) => item.id === record.id);
  target.updatedAt = 1234;
  assert.equal(storage.saveProjectIndex(index), true);
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  assert.equal(storage.loadProjectIndex().find((item) => item.id === record.id).updatedAt, 1234, '内容相同不刷新修改时间');
  const changed = buildGameFromTemplate('standard', { id: record.id, title: '改动草稿' });
  assert.equal(storage.saveProjectDraft(record.id, changed), true);
  assert.ok(storage.loadProjectIndex().find((item) => item.id === record.id).updatedAt > 1234);
});

test('发布时索引写入失败会回滚发布配置并返回 false', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '发布失败' });
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  failWhen = (key) => key === storage.PROJECT_INDEX_KEY;
  const published = storage.publishProject(record.id, config);
  failWhen = null;
  assert.equal(published, false);
  assert.equal(storage.loadProjectPublished(record.id), null, '索引失败时发布键应回滚移除');
  // 浏览器兜底会把失败的索引写入留在内存中，这里检查真正落盘的 localStorage 索引仍为未发布。
  const diskIndex = JSON.parse(localBacking.get(storage.PROJECT_INDEX_KEY));
  assert.equal(diskIndex.find((item) => item.id === record.id).publishedAt, null);
});

test('备份恢复补齐缺失发布时间，并在内容一致时收敛未来 updatedAt', () => {
  const record = storage.createProjectRecord('standard');
  const draft = buildGameFromTemplate('standard', { id: record.id, title: '草稿内容' });
  const published = buildGameFromTemplate('standard', { id: record.id, title: '发布内容' });
  const before = Date.now();
  assert.equal(
    storage.restoreProjectBackup({ meta: { ...record, updatedAt: 1, publishedAt: null }, draft, published, history: [] }),
    true,
  );
  const meta = storage.loadProjectIndex().find((item) => item.id === record.id);
  assert.ok(meta.restoredAt >= before);
  assert.equal(meta.publishedAt, meta.restoredAt, '已发布配置存在时缺失发布时间补记恢复时间');
  assert.ok(Number.isFinite(meta.publishedAt));
  // 内容一致且备份 updatedAt 在未来：updatedAt 与 publishedAt 同步为 restoredAt。
  const future = Date.now() + 10 * 86400000;
  assert.equal(
    storage.restoreProjectBackup({ meta: { ...record, updatedAt: future, publishedAt: 1000 }, draft: published, published, history: [] }),
    true,
  );
  const meta2 = storage.loadProjectIndex().find((item) => item.id === record.id);
  assert.equal(meta2.updatedAt, meta2.restoredAt);
  assert.equal(meta2.publishedAt, meta2.restoredAt);
  assert.equal(meta2.updatedAt > meta2.publishedAt, false);
});

test('索引时间戳校验拒绝无穷与超出 Date 范围的值，解析备份直接报错', () => {
  const record = storage.createProjectRecord('standard');
  assert.equal(storage.isProjectMeta({ ...record, publishedAt: Infinity }), false);
  assert.equal(storage.isProjectMeta({ ...record, publishedAt: 1e308 }), false);
  assert.equal(storage.isProjectMeta({ ...record, updatedAt: 1e308 }), false);
  assert.equal(storage.isProjectMeta({ ...record, restoredAt: Number.NaN }), false);
  assert.equal(storage.isProjectMeta({ ...record, publishedAt: 0 }), true);
  const backup = {
    format: 'ember-maker-backup',
    version: 1,
    exportedAt: 1,
    projects: [{ meta: { ...record, publishedAt: null }, draft: createDefaultGameConfig(), published: null, history: [] }],
    base: null,
  };
  const raw = JSON.stringify(backup).replace('"publishedAt":null', '"publishedAt":1e999');
  const parsed = parseBackup(raw);
  assert.equal(parsed.ok, false);
});

test('最近自动备份时间对未来时间戳按 0 展示', () => {
  localBacking.set('ember-auto-backup-last-v1', String(Date.now() + 3600 * 1000));
  assert.equal(lastAutoBackupAt(), 0);
  localBacking.set('ember-auto-backup-last-v1', '1700000000000');
  assert.equal(lastAutoBackupAt(), 1700000000000);
});

test('教练提示按开关分支：预告、诅咒门、无尽词缀起始轮、狂暴继承与精英词缀上限', () => {
  // 塔防关闭预告且节奏规则组未开启时不再承诺查看下一波预告。
  const defense = createDefaultGameConfig();
  defense.rules.mode = 'defense';
  defense.rules.tower.enabled = true;
  defense.rules.tower.path = 'lane';
  defense.rules.tower.previewEnabled = false;
  defense.rules.pacing.enabled = false;
  defense.rules.siege.enabled = false;
  assert.ok(!coachText(defense, 'tower-4').includes('预告'));
  defense.rules.tower.previewEnabled = true;
  assert.ok(coachText(defense, 'tower-4').includes('预告'));

  // 血誓之门关闭时命运之门提示不再说诅咒门替换选项。
  const gate = createDefaultGameConfig();
  gate.rules.mode = 'gate';
  gate.rules.gateCurseEnabled = false;
  gate.rules.gateDraft.enabled = true;
  gate.rules.gateDraft.curseGateChance = 0.5;
  assert.ok(!coachText(gate, 'gate-4').includes('诅咒门会替换'));

  // 无尽轮换词缀按起始轮描述；关闭宝箱后不提示存分撤离。
  const endless = createDefaultGameConfig();
  endless.rules.mode = 'endless';
  endless.rules.endlessCycle.enabled = true;
  endless.rules.endlessCycle.modifierEnabled = true;
  endless.rules.endlessCycle.modifierStartCycle = 5;
  endless.rules.endlessCycle.chestEnabled = false;
  endless.rules.endlessCycle.bankEnabled = true;
  endless.rules.endlessCycle.softCapCycle = 12;
  assert.ok(coachText(endless, 'endless-2').includes('第 5 轮起'));
  assert.ok(coachText(endless, 'endless-4').includes('折算'));
  assert.ok(!coachText(endless, 'endless-4').includes('存分撤离'));

  // 双王关闭继承招式后提示不再说继承招式。
  const twin = createDefaultGameConfig();
  twin.rules.mode = 'bossrush';
  twin.rules.bossRush.enabled = true;
  twin.rules.twinBoss.enabled = true;
  twin.rules.twinBoss.inheritMove = false;
  assert.ok(!coachText(twin, 'twinboss-3').includes('继承招式'));
  twin.rules.twinBoss.inheritMove = true;
  assert.ok(coachText(twin, 'twinboss-3').includes('继承招式'));

  // 精英狂欢：词缀上限动态、王波越界时改通用提示、关闭的新词缀不点名。
  const elite = createDefaultGameConfig();
  elite.rules.mode = 'standard';
  elite.rules.killRush.enabled = false;
  elite.rules.curseTrial.enabled = false;
  elite.rules.eliteCarnival.enabled = true;
  elite.rules.eliteCarnival.affixMaxCount = 4;
  elite.rules.eliteCarnival.kingEnabled = true;
  elite.rules.eliteCarnival.kingWave = 60;
  elite.rules.eliteCarnival.frostRingEnabled = false;
  elite.rules.eliteCarnival.mortarEnabled = false;
  elite.rules.eliteCarnival.regenEnabled = true;
  assert.ok(coachText(elite, 'elitecarnival-1').includes('1–4 条'));
  const tip3 = coachText(elite, 'elitecarnival-3');
  assert.ok(!tip3.includes('精英之王'));
  assert.ok(tip3.includes('再生'));
  assert.ok(!tip3.includes('冰环') && !tip3.includes('投石'));
});

test('导出说明按开关与配置动态生成：诅咒门、喘息时长、词缀上限、定向套装与双王遭遇', () => {
  const gateHtml = guideHtml('gate', (config) => {
    config.rules.gateCurseEnabled = false;
    config.rules.gateDraft.curseGateChance = 0.5;
  });
  assert.ok(!gateHtml.includes('概率替换普通选项'));
  assert.ok(gateHtml.includes('血誓诅咒之门已关闭'));

  const endlessHtml = guideHtml('endless', (config) => {
    config.rules.endlessCycle.chestEnabled = false;
    config.rules.endlessCycle.cycleStartRestSeconds = 9;
    config.rules.endlessCycle.cycleStartHealPct = 0.1;
  });
  assert.ok(!endlessHtml.includes('喘息 9 秒'));
  assert.ok(endlessHtml.includes('每轮开始回复 10% 生命（轮间沿用清波休整）'));

  const eliteHtml = guideHtml('elitecarnival', (config) => {
    config.rules.eliteCarnival.affixMaxCount = 4;
    config.rules.eliteCarnival.minWaveFor3 = 3;
  });
  assert.ok(eliteHtml.includes('精英至多携带 4 条词缀（第 3 波前 1–2 条、之后 2–4 条'));

  const curseHtml = guideHtml('cursetrial');
  assert.ok(curseHtml.includes('血月契约'));

  const farmHtml = guideHtml('standard', (config) => {
    config.rules.lootRules.enabled = true;
    config.rules.lootRules.targetFarmEnabled = true;
  });
  assert.ok(farmHtml.includes('背包内可按 T 切换定向套装掉落'));
  assert.ok(!farmHtml.includes('祭坛可定向掉落套装'));

  const twinHtml = guideHtml('twinboss');
  assert.ok(!twinHtml.includes('场遭遇'));
  assert.ok(twinHtml.includes('遭遇组合表最多'));

  const siegeHtml = guideHtml('siege', (config) => {
    config.rules.siege.dualBossFinaleEnabled = false;
    config.rules.siege.previewEnabled = true;
    config.rules.tower.previewEnabled = false;
    config.rules.siege.waves = 10;
  });
  assert.ok(siegeHtml.includes('终局双王同场已关闭'));
  assert.ok(!siegeHtml.includes('两位首领同时现身'));
  assert.ok(siegeHtml.includes('最多预告至第 10 波'));
});
