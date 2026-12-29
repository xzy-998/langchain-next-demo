// 第四轮对抗性审计修复回归测试：覆盖弹幕周期、门抽卡恩赐预留、护送检查点、权重自动修复、每日词缀池、备份恢复事务性与回滚、发布时间同步、自动备份节流、导出文案与恩赐筛选。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultGameConfig,
} from '../src/game/schema.ts';
import { DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import { RULE_CROSS_CHECKS, autoFixRuleGroups, validateRuleGroups } from '../src/game/rule-meta.ts';
import {
  createGateDraftState,
  createSurvivalTimelineState,
  curseTrialBossAffixCount,
  rollDailyModifierIds,
  rollGateDraft,
  survivalSupplyOptions,
  survivalTimelineTick,
} from '../src/game/rule-mechanics.ts';
import { createRng } from '../src/game/rng.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { drawBoons } from '../src/game/progression.ts';
import { applyBackup, runAutoBackup } from '../src/game/backup.ts';

// 每个测试前清空伪 localStorage，并允许按需让指定键写入失败以模拟配额满或磁盘只读。
const localBacking = new Map();
let failWhen = null;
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
    localBacking.delete(key);
  },
};
globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');

beforeEach(() => {
  localBacking.clear();
  failWhen = null;
  delete globalThis.window.pixiArpgDesktop;
});

// 按标识查找规则交叉检查条目。
function crossCheck(id) {
  const item = RULE_CROSS_CHECKS.find((entry) => entry.id === id);
  assert.ok(item, `缺少规则交叉检查 ${id}`);
  return item;
}

test('弹幕预警时长超过齐射间隔时按配置间隔齐射，不再被预警拖长周期', () => {
  const rules = {
    ...DEFAULT_RULE_GROUPS.survivalTimeline,
    supplyAtPct: [],
    eliteSurgeAtPct: 0.99,
    eliteSurgeAdvanceWarnSeconds: 0,
    eliteSurgeWarnSeconds: 0,
    finaleSeconds: 0,
    barrageStartPct: 0.2,
    barrageInterval: 3,
    barrageWarnSeconds: 9,
  };
  const total = 30;
  const dt = 0.1;
  const state = createSurvivalTimelineState();
  const volleys = [];
  for (let tick = 0; tick < total / dt; tick += 1) {
    const time = (tick + 1) * dt;
    for (const event of survivalTimelineTick(state, dt, total, rules)) {
      if (event.type === 'barrage-volley') volleys.push(Math.round(time * 100) / 100);
    }
  }
  assert.ok(volleys.length >= 3, `应至少三轮齐射，实际 ${volleys.length}`);
  // 首轮在起点 6 秒 + 预警 3 秒后触发，而不是等满 9 秒预警。
  assert.ok(volleys[0] <= 10.2, `首轮齐射应在约 9.2 秒，实际 ${volleys[0]}`);
  for (let index = 1; index < volleys.length; index += 1) {
    const gap = volleys[index] - volleys[index - 1];
    assert.ok(Math.abs(gap - 3) <= 0.25, `齐射间隔应约 3 秒，实际 ${gap.toFixed(2)}`);
  }
});

test('门抽卡保底恩赐触发时其他门不再重复出现恩赐', () => {
  const config = buildGameFromTemplate('gate', { id: 't-gate', title: '门抽卡' });
  const rules = config.rules;
  rules.gateDraft.enabled = true;
  rules.gateDraft.guaranteeBoonWithin = 2;
  rules.gateDraft.noDuplicateTypes = true;
  for (let seed = 1; seed <= 80; seed += 1) {
    const state = createGateDraftState(rules);
    state.boonGateCounter = 1;
    const choices = rollGateDraft(createRng(seed), rules, seed % 10 + 1, state, { count: 3 });
    const boons = choices.filter((choice) => choice.gate.id === 'boon');
    assert.equal(boons.length, 1, `种子 ${seed} 应恰好一扇恩赐门，实际 ${boons.length}`);
    // 诅咒门允许按概率替换多扇普通门；除诅咒门外，同组门类型不应重复。
    const nonCurse = choices.filter((choice) => choice.gate.id !== 'curse').map((choice) => choice.gate.id);
    assert.equal(new Set(nonCurse).size, nonCurse.length, `种子 ${seed} 的非诅咒门类型不应重复`);
  }
});

test('护送检查点数等于段数时校验报错，自动修复钳制为段数减一', () => {
  const config = createDefaultGameConfig();
  config.rules.escortPush.enabled = true;
  config.rules.escortPush.segments = 4;
  config.rules.escortPush.checkpoints = 4;
  const check = crossCheck('escortpush-checkpoint-layout');
  assert.match(check.check(config.rules, config) ?? '', /小于推进段数/);
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  assert.equal(config.rules.escortPush.checkpoints, 3);
  assert.equal(check.check(config.rules, config), null);
});

test('权重列表全为 0 时自动修复按目标总和均分并消除校验错误', () => {
  const config = createDefaultGameConfig();
  config.rules.deck.enabled = true;
  config.rules.deck.rarityWeights = [0, 0, 0];
  const collectWeightIssues = () => {
    const issues = [];
    validateRuleGroups(config.rules, (severity, message, path) => issues.push({ severity, message, path }));
    return issues.filter((issue) => issue.path === 'rules.deck.rarityWeights');
  };
  assert.ok(collectWeightIssues().some((issue) => issue.message.includes('之和必须等于 100')), '全 0 权重应命中校验错误');
  assert.equal(autoFixRuleGroups(config.rules, config), true);
  const weights = config.rules.deck.rarityWeights;
  assert.equal(weights.reduce((sum, item) => sum + item, 0), 100);
  assert.ok(weights.every((item) => item > 0));
  assert.ok(Math.max(...weights) - Math.min(...weights) <= 1);
  assert.equal(collectWeightIssues().length, 0);
});

test('诅咒试炼首领词缀默认从试炼等级 7 起触发', () => {
  const rules = createDefaultGameConfig().rules;
  assert.equal(rules.curseTrial.bossAffixAtTrialLevel, 7);
  assert.equal(curseTrialBossAffixCount(6, rules), 0);
  assert.equal(curseTrialBossAffixCount(7, rules), 1);
  assert.equal(curseTrialBossAffixCount(9, rules), 1);
});

test('每日挑战词缀池为 8 条：连续多日不再严格两天一循环且相邻两日不重复', () => {
  const dates = [];
  for (let day = 0; day < 12; day += 1) {
    const date = new Date(Date.UTC(2026, 11, 20 + day));
    dates.push(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`);
  }
  const sets = dates.map((date) => rollDailyModifierIds(date, 1, 3));
  for (const set of sets) {
    assert.equal(set.length, 3);
    assert.equal(new Set(set).size, 3);
  }
  // 旧 6 池选 3 时排除前一日只剩唯一互补解，只会出现两组交替；8 池选 3 应出现超过两组不同组合。
  const keys = new Set(sets.map((set) => [...set].sort().join(',')));
  assert.ok(keys.size > 2, `12 天内应出现超过 2 种组合，实际 ${keys.size}`);
  for (let index = 1; index < sets.length; index += 1) {
    const prev = new Set(sets[index - 1]);
    assert.ok(sets[index].every((id) => !prev.has(id)), `第 ${index + 1} 天词缀不应与前一天重复`);
  }
});

test('备份恢复草稿写入失败时返回 false、回滚且保留删除记录与旧草稿', () => {
  const record = storage.createProjectRecord('standard');
  const oldConfig = buildGameFromTemplate('standard', { id: record.id, title: '旧草稿' });
  storage.saveProjectDraft(record.id, oldConfig);
  storage.deleteProject(record.id);
  // 删除后制造一条墓碑，再模拟草稿键写入失败。
  storage.deleteProject(record.id);
  const newConfig = buildGameFromTemplate('standard', { id: record.id, title: '新草稿' });
  const draftKey = `ember-maker-project-${record.id}-draft-v1`;
  failWhen = (key) => key === draftKey;
  const restored = storage.restoreProjectBackup({ meta: record, draft: newConfig, published: null, history: [] });
  failWhen = null;
  assert.equal(restored, false);
  assert.ok(typeof storage.loadProjectTombstones()[record.id] === 'number');
  assert.equal(storage.loadProjectIndex().some((item) => item.id === record.id), false);
  // 写入失败后回滚为删除后的空状态，不残留新草稿。
  assert.equal(localBacking.has(draftKey), false);
  assert.notEqual(storage.loadProjectDraft(record.id).meta.title, '新草稿');
});

test('备份恢复索引写入失败时回滚已写入的草稿内容', () => {
  const record = storage.createProjectRecord('standard');
  const oldConfig = buildGameFromTemplate('standard', { id: record.id, title: '旧草稿' });
  assert.equal(storage.saveProjectDraft(record.id, oldConfig), true);
  const newConfig = buildGameFromTemplate('standard', { id: record.id, title: '新草稿' });
  failWhen = (key) => key === 'ember-maker-project-index-v1';
  const restored = storage.restoreProjectBackup({ meta: record, draft: newConfig, published: null, history: [] });
  failWhen = null;
  assert.equal(restored, false);
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '旧草稿');
});

test('备份恢复清除删除记录失败时回滚草稿与索引，作品不会处于被锁死状态', () => {
  const keep = storage.createProjectRecord('standard');
  const record = storage.createProjectRecord('standard');
  const oldConfig = buildGameFromTemplate('standard', { id: record.id, title: '旧草稿' });
  storage.saveProjectDraft(record.id, oldConfig);
  storage.deleteProject(keep.id);
  storage.deleteProject(record.id);
  const newConfig = buildGameFromTemplate('standard', { id: record.id, title: '新草稿' });
  failWhen = (key) => key === 'ember-maker-project-tombstones-v1';
  const restored = storage.restoreProjectBackup({ meta: record, draft: newConfig, published: null, history: [] });
  failWhen = null;
  assert.equal(restored, false);
  assert.ok(typeof storage.loadProjectTombstones()[record.id] === 'number');
  assert.equal(storage.loadProjectIndex().some((item) => item.id === record.id), false);
  assert.equal(localBacking.has(`ember-maker-project-${record.id}-draft-v1`), false);
  assert.notEqual(storage.loadProjectDraft(record.id).meta.title, '新草稿');
});

test('备份恢复时草稿与发布内容一致会同步刷新发布时间，不再被判定为有更新', () => {
  const record = storage.createProjectRecord('standard');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '同步作品' });
  assert.equal(storage.saveProjectDraft(record.id, config), true);
  assert.equal(storage.publishProject(record.id, config), true);
  const before = Date.now();
  const restored = storage.restoreProjectBackup({
    meta: { ...record, updatedAt: 1, publishedAt: 1000 },
    draft: config,
    published: config,
    history: [],
  });
  assert.equal(restored, true);
  const meta = storage.loadProjectIndex().find((item) => item.id === record.id);
  assert.ok(meta);
  assert.ok(meta.restoredAt >= before);
  assert.equal(meta.updatedAt, meta.restoredAt);
  assert.equal(meta.publishedAt, meta.restoredAt);
  assert.equal(meta.updatedAt > meta.publishedAt, false);
  // 草稿与发布内容不同时保留原发布时间，让工坊继续提示有更新。
  const changed = buildGameFromTemplate('standard', { id: record.id, title: '改动草稿' });
  const restored2 = storage.restoreProjectBackup({
    meta: { ...record, updatedAt: 1, publishedAt: 1000 },
    draft: changed,
    published: config,
    history: [],
  });
  assert.equal(restored2, true);
  const meta2 = storage.loadProjectIndex().find((item) => item.id === record.id);
  assert.equal(meta2.publishedAt, 1000);
  assert.ok(meta2.updatedAt > meta2.publishedAt);
});

test('应用备份时单部作品写入失败计入 failed 并继续恢复其余作品', () => {
  const first = storage.createProjectRecord('standard');
  const second = storage.createProjectRecord('standard');
  const draft1 = buildGameFromTemplate('standard', { id: first.id, title: '备份一' });
  const draft2 = buildGameFromTemplate('standard', { id: second.id, title: '备份二' });
  storage.saveProjectDraft(first.id, buildGameFromTemplate('standard', { id: first.id, title: '旧一' }));
  storage.saveProjectDraft(second.id, buildGameFromTemplate('standard', { id: second.id, title: '旧二' }));
  const backup = {
    format: 'ember-maker-backup',
    version: 1,
    exportedAt: 1,
    projects: [
      { meta: first, draft: draft1, published: null, history: [] },
      { meta: second, draft: draft2, published: null, history: [] },
    ],
    base: null,
  };
  failWhen = (key) => key === `ember-maker-project-${first.id}-draft-v1`;
  const res = applyBackup(backup, { restoreBase: false });
  failWhen = null;
  assert.equal(res.failed, 1);
  assert.equal(res.updated, 1);
  assert.equal(storage.loadProjectDraft(first.id).meta.title, '旧一');
  assert.equal(storage.loadProjectDraft(second.id).meta.title, '备份二');
});

test('自动备份记录时间为未来时间戳时按从未备份处理，不被节流永久跳过', () => {
  const memory = new Map();
  let savedCount = 0;
  const baseDraft = createDefaultGameConfig();
  baseDraft.meta.title = '有待备份内容';
  globalThis.window.pixiArpgDesktop = {
    storage: {
      getItem: (key) => (memory.has(key) ? memory.get(key) : null),
      setItem: (key, value) => {
        memory.set(key, String(value));
      },
      removeItem: (key) => {
        memory.delete(key);
      },
      keys: () => Array.from(memory.keys()),
    },
    backups: {
      save: () => {
        savedCount += 1;
        return { ok: true, path: 'C:/backups/auto.json', count: 1 };
      },
      list: () => [],
    },
  };
  // 通过桥接存储写入一条未来时间戳，并让当前示例草稿与默认不同以免被当作空备份跳过。
  const lastKey = 'ember-auto-backup-last-v1';
  memory.set(lastKey, String(Date.now() + 365 * 86400000));
  const { saveDraftConfig } = storage;
  saveDraftConfig(baseDraft);
  const result = runAutoBackup(false);
  assert.equal(result.ok, true);
  assert.notEqual(result.skipped, true);
  assert.equal(savedCount, 1);
  assert.ok(Number(memory.get(lastKey)) <= Date.now());
});

test('导出说明按实际补给选项与开关生成：2 选 1 不列强化、关闭宝箱提示存分不可用、单首领末波不宣称双王', () => {
  const engine = '/* test engine */';
  const options = { mode: 'lite', engineGzipBase64: 'AA==' };
  const survival = buildGameFromTemplate('survival', { id: 't-surv', title: '补给测试' });
  survival.rules.survivalTimeline.enabled = true;
  survival.rules.survivalTimeline.supplyChoiceCount = 2;
  assert.deepEqual(survivalSupplyOptions(survival.rules.survivalTimeline).map((item) => item.id), ['heal', 'shield']);
  const survHtml = buildStandaloneHtml(survival, engine, options);
  assert.match(survHtml, /2 选 1 补给（回复 [^）]*护盾 [^）]*）/);
  assert.ok(!/2 选 1 补给（[^）]*攻击与攻速/.test(survHtml), '2 选 1 时不应列出未提供的强化');

  const endless = buildGameFromTemplate('endless', { id: 't-endless', title: '轮回测试' });
  endless.rules.endlessCycle.enabled = true;
  endless.rules.endlessCycle.chestEnabled = false;
  endless.rules.endlessCycle.bankEnabled = true;
  const endlessHtml = buildStandaloneHtml(endless, engine, options);
  assert.ok(endlessHtml.includes('宝箱已关闭，存分撤离不可用'));
  assert.ok(!endlessHtml.includes('宝箱处可选择存分撤离'));

  const siege = buildGameFromTemplate('siege', { id: 't-siege', title: '攻城测试' });
  const multiHtml = buildStandaloneHtml(siege, engine, options);
  assert.ok(multiHtml.includes('双王同场'));
  const single = JSON.parse(JSON.stringify(siege));
  const lastWave = single.waves[single.waves.length - 1];
  const firstBossIndex = lastWave.entries.findIndex((entry) => entry.type.startsWith('boss-'));
  assert.ok(firstBossIndex >= 0);
  lastWave.entries = lastWave.entries.filter((entry, index) => !entry.type.startsWith('boss-') || index === firstBossIndex);
  const singleHtml = buildStandaloneHtml(single, engine, options);
  assert.ok(!singleHtml.includes('双王同场'), '单首领末波不应宣称双王同场');

  const loot = buildGameFromTemplate('standard', { id: 't-loot', title: '重铸测试' });
  loot.rules.lootRules.enabled = true;
  loot.rules.lootRules.forgeReforgeEnabled = true;
  const lootHtml = buildStandaloneHtml(loot, engine, options);
  assert.ok(lootHtml.includes('每波涨价'));
  assert.ok(!lootHtml.includes('每次涨价'));
});

test('命运之门开启共鸣时霜噬恩赐进入随机抽取池', () => {
  const gate = buildGameFromTemplate('gate', { id: 't-gate-rime', title: '共鸣测试' });
  gate.rules.gateDraft.enabled = true;
  gate.rules.gateDraft.resonanceEnabled = true;
  const seen = new Set();
  for (let seed = 1; seed <= 60; seed += 1) {
    for (const boon of drawBoons(createRng(seed), gate, {}, 6)) seen.add(boon.id);
  }
  assert.ok(seen.has('rime'), '开启共鸣时随机池应能抽到霜噬');
});
