import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { createDefaultGameConfig, normalizeGameConfig, parseGameConfig, stringifyGameConfig } from '../src/game/schema.ts';
import { COMBAT_STYLES, getCombatStyle } from '../src/game/modes.ts';
import { autoFixGameConfig, validateGameConfig, summarizeIssues } from '../src/game/validate.ts';
import { RULE_PRESETS, applyRulePreset, randomizeGameplay } from '../src/game/presets.ts';
import {
  DEFAULT_GAMEPAD_BINDINGS,
  GAMEPAD_DEADZONE,
  emptyGamepadReading,
  findActiveGamepad,
  findGamepadBindingConflict,
  gamepadPressedEdges,
  pulseGamepad,
  readGamepad,
  sanitizeGamepadBindings,
} from '../src/game/gamepad.ts';
import { buildCoverSvg, buildStandaloneHtml, formatFileSize, titleFirstGlyph } from '../src/game/html-export.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';

const require = createRequire(import.meta.url);
const { STORE_FILE, resolveDataDir, createStorage, readDataDirConfig, writeDataDirConfig, clearDataDirConfig } = require('../electron/storage.cjs');
const { createBackupStore } = require('../electron/backups.cjs');
const { PROJECT_INDEX_KEY, PROJECT_TOMBSTONES_KEY, mergeStorageSnapshots, copyBackupFiles } = require('../electron/migrate.cjs');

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
    localBacking.delete(String(key));
  },
};

globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');
const backup = await import('../src/game/backup.ts');
const prefs = await import('../src/game/prefs.ts');

// 每个测试前清空伪 localStorage，避免作品与历史快照互相污染。
beforeEach(() => {
  localBacking.clear();
});

// 使用固定种子的线性同余随机数生成器，保证随机测试结果可复现。
function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('配置体检能识别空波次、重名恩赐、首领缺失与正常配置', () => {
  const healthy = createDefaultGameConfig();
  const healthyIssues = validateGameConfig(healthy);
  assert.equal(summarizeIssues(healthyIssues).errors, 0, JSON.stringify(healthyIssues));

  const broken = createDefaultGameConfig();
  broken.meta.title = '';
  broken.waves = [];
  broken.boons = [
    { ...broken.boons[0], id: 'dup', name: '第一项' },
    { ...broken.boons[1], id: 'dup', name: '第二项' },
  ];
  broken.loot.baseGoldMin = 50;
  broken.loot.baseGoldMax = 10;
  const issues = validateGameConfig(broken);
  const summary = summarizeIssues(issues);
  assert.ok(summary.errors >= 4);
  assert.ok(issues.some((issue) => issue.section === 'meta' && issue.severity === 'error'));
  assert.ok(issues.some((issue) => issue.section === 'waves' && issue.message.includes('至少需要编排 1 个波次')));
  assert.ok(issues.some((issue) => issue.section === 'boons' && issue.message.includes('重复')));
  assert.ok(issues.some((issue) => issue.section === 'loot' && issue.message.includes('金币下限')));

  const bossOnly = buildGameFromTemplate('bossrush', { id: 'boss-check', title: '首领校验' });
  bossOnly.waves = bossOnly.waves.map((wave) => ({ ...wave, entries: wave.entries.filter((entry) => !entry.type.startsWith('boss-')) }));
  const bossIssues = validateGameConfig(bossOnly);
  assert.ok(bossIssues.some((issue) => issue.section === 'rules' && issue.message.includes('首领连战')));

  const emptyTower = buildGameFromTemplate('defense', { id: 'defense-check', title: '防御校验' });
  emptyTower.rules.towerCount = 0;
  const defenseIssues = validateGameConfig(emptyTower);
  assert.ok(defenseIssues.some((issue) => issue.severity === 'warn' && issue.message.includes('防御塔数量为 0')));

  const badChallenge = buildGameFromTemplate('challenge', { id: 'challenge-check', title: '挑战校验' });
  badChallenge.rules.challengeSeconds = 5;
  const challengeIssues = validateGameConfig(badChallenge);
  assert.ok(challengeIssues.some((issue) => issue.section === 'rules' && issue.message.includes('挑战时限')));
  const longEndless = buildGameFromTemplate('endless', { id: 'endless-check', title: '无尽校验' });
  longEndless.waves = Array.from({ length: 14 }, (_, index) => longEndless.waves[index % longEndless.waves.length]);
  const endlessIssues = validateGameConfig(longEndless);
  assert.ok(endlessIssues.some((issue) => issue.severity === 'warn' && issue.message.includes('单轮编排了 14 波')));

  // 占点玩法的纯站桩时间接近总时限时需提醒，常规模板配置则不应误报。
  const captureTpl = buildGameFromTemplate('capture', { id: 'capture-check', title: '占点校验' });
  assert.ok(!validateGameConfig(captureTpl).some((issue) => issue.message.includes('接近总时限')));
  captureTpl.rules.captureZones = 4;
  captureTpl.rules.captureSeconds = 30;
  captureTpl.rules.captureTimeLimit = 150;
  assert.ok(validateGameConfig(captureTpl).some((issue) => issue.severity === 'warn' && issue.message.includes('接近总时限')));
});

test('规则预设保留作品内容并按要求缩放数值', () => {
  const presets = RULE_PRESETS.map((item) => item.id);
  assert.deepEqual(presets, ['balanced', 'relaxed', 'hardcore']);

  const base = createDefaultGameConfig();
  base.meta.title = '预设测试';
  base.theme.accent = 0x123456;
  base.rules.combatStyle = 'frost';
  base.rules.obstacleCount = 6;
  base.rules.killStreakEnabled = false;
  base.rules.autoEquipEnabled = false;
  const contentSnapshot = JSON.stringify({
    meta: base.meta,
    theme: base.theme,
    waves: base.waves,
    boons: base.boons,
    loot: base.loot,
    enemies: base.enemies,
    bosses: base.bosses,
  });

  const balanced = applyRulePreset(base, 'balanced');
  assert.equal(balanced.rules.combatStyle, 'frost');
  assert.equal(balanced.rules.obstacleCount, 6);
  assert.equal(balanced.rules.killStreakEnabled, false);
  assert.equal(balanced.rules.autoEquipEnabled, false);
  assert.equal(balanced.player.baseHp, createDefaultGameConfig().player.baseHp);
  assert.equal(
    JSON.stringify({
      meta: balanced.meta,
      theme: balanced.theme,
      waves: balanced.waves,
      boons: balanced.boons,
      loot: balanced.loot,
      enemies: balanced.enemies,
      bosses: balanced.bosses,
    }),
    contentSnapshot,
  );

  const relaxed = applyRulePreset(base, 'relaxed');
  const hardcore = applyRulePreset(base, 'hardcore');
  assert.ok(relaxed.player.baseHp > balanced.player.baseHp);
  assert.ok(relaxed.player.baseDefense > balanced.player.baseDefense);
  assert.ok(relaxed.scaling.enemyHpPerWave < balanced.scaling.enemyHpPerWave);
  assert.ok(hardcore.player.baseHp < balanced.player.baseHp);
  assert.ok(hardcore.scaling.enemyHpPerWave > balanced.scaling.enemyHpPerWave);
  assert.equal(hardcore.rules.combatStyle, 'frost');
  assert.equal(hardcore.rules.obstacleCount, 6);
  assert.equal(relaxed.rules.autoEquipEnabled, false);
  assert.equal(hardcore.rules.autoEquipEnabled, false);
  for (const preset of [relaxed, hardcore]) {
    for (const item of COMBAT_STYLES) {
      assert.ok(getCombatStyle(item.id).name.length > 0);
    }
    assert.equal(summarizeIssues(validateGameConfig(preset)).errors, 0, JSON.stringify(validateGameConfig(preset)));
  }
});

test('规则预设覆盖挑战与无尽模式的专属参数并保留词缀与首领开关', () => {
  const challenge = buildGameFromTemplate('challenge', { id: 'preset-challenge', title: '挑战预设' });
  // 玩家自定义词缀：缩放预设保留当前词缀选择，均衡预设回退到模板默认词缀。
  challenge.rules.challengeModifierIds = ['gold_rush'];
  const balanced = applyRulePreset(challenge, 'balanced', 'challenge');
  const relaxed = applyRulePreset(challenge, 'relaxed', 'challenge');
  const hardcore = applyRulePreset(challenge, 'hardcore', 'challenge');
  assert.equal(balanced.rules.challengeSeconds, 210);
  assert.ok(relaxed.rules.challengeSeconds > balanced.rules.challengeSeconds);
  assert.ok(hardcore.rules.challengeSeconds < balanced.rules.challengeSeconds);
  assert.deepEqual(relaxed.rules.challengeModifierIds, ['gold_rush'], '缩放预设应保留当前挑战词缀');
  assert.deepEqual(hardcore.rules.challengeModifierIds, ['gold_rush'], '硬核预设应保留当前挑战词缀');
  assert.deepEqual(balanced.rules.challengeModifierIds, ['frenzy', 'elite_invasion'], '均衡预设应回退模板默认词缀');
  for (const preset of [balanced, relaxed, hardcore]) {
    assert.ok(preset.rules.challengeModifierIds.length >= 1);
    assert.equal(summarizeIssues(validateGameConfig(preset)).errors, 0, JSON.stringify(validateGameConfig(preset)));
  }

  const endless = buildGameFromTemplate('endless', { id: 'preset-endless', title: '无尽预设' });
  const eBalanced = applyRulePreset(endless, 'balanced', 'endless');
  const eRelaxed = applyRulePreset(endless, 'relaxed', 'endless');
  const eHardcore = applyRulePreset(endless, 'hardcore', 'endless');
  assert.equal(eBalanced.rules.endlessExtraPerCycle, endless.rules.endlessExtraPerCycle);
  assert.ok(eRelaxed.rules.endlessElitePerCycle <= eBalanced.rules.endlessElitePerCycle);
  assert.ok(eHardcore.rules.endlessExtraPerCycle > eBalanced.rules.endlessExtraPerCycle);
  assert.ok(eHardcore.rules.endlessElitePerCycle > eBalanced.rules.endlessElitePerCycle);
  assert.equal(eHardcore.rules.endlessBossEnabled, true);
  assert.equal(summarizeIssues(validateGameConfig(eHardcore)).errors, 0, JSON.stringify(validateGameConfig(eHardcore)));
});

test('随机生成玩法参数保持内容与结构有效', () => {
  for (const templateId of ['standard', 'bossrush', 'defense', 'survival', 'bounty', 'challenge', 'endless']) {
    const base = buildGameFromTemplate(templateId, { id: `rand-${templateId}`, title: `随机-${templateId}` });
    const result = randomizeGameplay(base, seededRng(20261224));
    assert.equal(result.rules.mode, templateId === 'standard' ? 'standard' : templateId);
    assert.equal(result.meta.title, base.meta.title);
    assert.deepEqual(result.theme, base.theme);
    assert.deepEqual(result.waves, base.waves);
    assert.deepEqual(result.boons, base.boons);
    assert.deepEqual(result.loot, base.loot);
    assert.ok(COMBAT_STYLES.some((item) => item.id === result.rules.combatStyle));
    assert.ok(result.rules.obstacleCount >= 0 && result.rules.obstacleCount <= 8);
    if (templateId === 'challenge') {
      assert.ok(result.rules.challengeSeconds >= 240 && result.rules.challengeSeconds <= 480);
      assert.ok(result.rules.challengeModifierIds.length >= 1 && result.rules.challengeModifierIds.length <= 3);
      assert.equal(new Set(result.rules.challengeModifierIds).size, result.rules.challengeModifierIds.length);
    }
    if (templateId === 'endless') {
      assert.ok(result.rules.endlessExtraPerCycle >= 0 && result.rules.endlessExtraPerCycle <= 4);
      assert.ok(result.rules.endlessElitePerCycle >= 0 && result.rules.endlessElitePerCycle <= 2);
    }
    const issues = validateGameConfig(result);
    assert.equal(summarizeIssues(issues).errors, 0, `${templateId}: ${JSON.stringify(issues)}`);
  }
});

test('手柄映射处理径向死区、按键与边沿触发', () => {
  const neutral = emptyGamepadReading();
  assert.equal(neutral.connected, false);
  assert.equal(readGamepad(null).connected, false);
  assert.equal(readGamepad({ connected: false, axes: [1, 1], buttons: [] }).connected, false);

  const insideDeadzone = readGamepad({ axes: [GAMEPAD_DEADZONE * 0.5, GAMEPAD_DEADZONE * 0.5], buttons: [] });
  assert.equal(insideDeadzone.moveX, 0);
  assert.equal(insideDeadzone.moveY, 0);
  assert.equal(insideDeadzone.connected, true);

  const fullMove = readGamepad({ axes: [1, 0, 0, 0], buttons: [] });
  assert.equal(fullMove.moveX, 1);
  assert.equal(fullMove.moveY, 0);
  assert.equal(fullMove.aimActive, false);

  const diagonal = readGamepad({ axes: [0.6, 0.8, 0, -1], buttons: [] });
  assert.ok(Math.hypot(diagonal.moveX, diagonal.moveY) <= 1.000001);
  assert.ok(diagonal.moveX > 0 && diagonal.moveY > 0);
  assert.equal(diagonal.aimActive, true);
  assert.ok(diagonal.aimY < -0.99);

  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
  buttons[0].pressed = true;
  buttons[2].pressed = true;
  buttons[3].pressed = true;
  buttons[1].pressed = true;
  buttons[8].pressed = true;
  buttons[9].pressed = true;
  buttons[7].pressed = true;
  const pressed = readGamepad({ id: 'test-pad', axes: [0, 0, 0, 0], buttons });
  assert.equal(pressed.id, 'test-pad');
  assert.equal(pressed.attack, true);
  assert.equal(pressed.q, true);
  assert.equal(pressed.e, true);
  assert.equal(pressed.dash, true);
  assert.equal(pressed.confirm, true);
  assert.equal(pressed.inventory, true);
  assert.equal(pressed.pause, true);

  const analog = readGamepad({ axes: [], buttons: [{ pressed: false, value: 0.9 }] });
  assert.equal(analog.attack, true);
  assert.equal(analog.confirm, true);

  const edges = gamepadPressedEdges(pressed, { ...neutral, connected: true });
  assert.equal(edges.q, true);
  assert.equal(edges.e, true);
  assert.equal(edges.dash, true);
  assert.equal(edges.pause, true);
  assert.equal(edges.confirm, true);
  assert.equal(edges.inventory, true);
  const heldEdges = gamepadPressedEdges(pressed, pressed);
  assert.equal(heldEdges.q, false);
  assert.equal(heldEdges.e, false);
  assert.equal(heldEdges.dash, false);

  assert.equal(findActiveGamepad(null), null);
  assert.equal(findActiveGamepad([null, { connected: false, axes: [], buttons: [] }]), null);
  const active = { connected: true, id: 'slot-1', axes: [0, 0], buttons: [] };
  assert.equal(findActiveGamepad([null, { connected: false, axes: [], buttons: [] }, active]), active);
});

test('手柄确认键只对应 A 键，Start 仅承担暂停与返回语义', () => {
  const makeButtons = (pressedIndex) => Array.from({ length: 17 }, (_, index) => ({ pressed: index === pressedIndex, value: index === pressedIndex ? 1 : 0 }));
  const startOnly = readGamepad({ axes: [0, 0, 0, 0], buttons: makeButtons(9) });
  assert.equal(startOnly.pause, true);
  assert.equal(startOnly.confirm, false);
  assert.equal(startOnly.attack, false);
  const confirmOnly = readGamepad({ axes: [0, 0, 0, 0], buttons: makeButtons(0) });
  assert.equal(confirmOnly.confirm, true);
  assert.equal(confirmOnly.pause, false);
  const edges = gamepadPressedEdges(startOnly, { ...emptyGamepadReading(), connected: true });
  assert.equal(edges.pause, true);
  assert.equal(edges.confirm, false);
});

test('草稿历史版本、作品备份恢复与本地挑战榜工作正常', () => {
  const first = createDefaultGameConfig();
  first.meta.title = '历史第一版';
  storage.saveDraftConfig(first);
  const second = createDefaultGameConfig();
  second.meta.title = '历史第二版';
  second.rules.combatStyle = 'frost';
  storage.saveDraftConfig(second);
  let history = storage.loadDraftHistory();
  assert.equal(history.length, 1);
  assert.equal(history[0].config.meta.title, '历史第一版');
  storage.saveDraftConfig(second);
  assert.equal(storage.loadDraftHistory().length, 1);

  const record = storage.createProjectRecord('standard');
  const projectConfig = createDefaultGameConfig();
  projectConfig.meta.id = record.id;
  projectConfig.meta.title = '备份作品';
  projectConfig.rules.combatStyle = 'storm';
  projectConfig.rules.obstacleCount = 5;
  storage.saveProjectDraft(record.id, projectConfig);
  projectConfig.meta.title = '备份作品二版';
  storage.saveProjectDraft(record.id, projectConfig);
  storage.publishProject(record.id, projectConfig);
  assert.equal(storage.loadProjectHistory(record.id).length, 1);

  const snapshot = backup.createBackup();
  assert.equal(snapshot.format, backup.BACKUP_FORMAT);
  assert.equal(snapshot.projects.length, 1);
  assert.equal(snapshot.base.draft.meta.title, '历史第二版');
  const text = backup.stringifyBackup(snapshot);
  assert.match(backup.backupFileName(new Date(2026, 11, 24, 9, 5)), /^ember-maker-backup-20261224-0905\.json$/);

  const parsed = backup.parseBackup(text);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.backup.projects[0].draft.rules.combatStyle, 'storm');
  assert.equal(parsed.backup.projects[0].published.meta.id, record.id);

  storage.deleteProject(record.id);
  assert.equal(storage.loadProjectIndex().length, 0);
  const firstRestore = backup.applyBackup(parsed.backup, { overwrite: true, restoreBase: true });
  assert.deepEqual(firstRestore, { added: 1, updated: 0, skipped: 0, failed: 0, baseRestored: true });
  assert.equal(storage.loadProjectIndex().length, 1);
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '备份作品二版');
  assert.equal(storage.loadProjectPublished(record.id).meta.title, '备份作品二版');
  assert.equal(storage.loadProjectHistory(record.id).length, 1);
  assert.equal(storage.loadDraftConfig().meta.title, '历史第二版');

  const skippedRestore = backup.applyBackup(parsed.backup, { overwrite: false, restoreBase: false });
  assert.deepEqual(skippedRestore, { added: 0, updated: 0, skipped: 1, failed: 0, baseRestored: false });
  const overwriteRestore = backup.applyBackup(parsed.backup, { overwrite: true, restoreBase: false });
  assert.deepEqual(overwriteRestore, { added: 0, updated: 1, skipped: 0, failed: 0, baseRestored: false });

  const dup = parsed.backup.projects[0];
  const duplicateBackup = { ...parsed.backup, projects: [dup, dup] };
  assert.equal(backup.parseBackup(JSON.stringify(duplicateBackup)).ok, false);
  assert.equal(backup.parseBackup('{ broken').ok, false);
  assert.equal(backup.parseBackup(JSON.stringify({ format: 'other', version: 1, projects: [] })).ok, false);
  assert.equal(backup.parseBackup(JSON.stringify({ format: backup.BACKUP_FORMAT, version: 99, projects: [] })).ok, false);

  const runA = { at: 1000, score: 120, victory: false, wave: 2, level: 3, kills: 10, gold: 40, power: 80, time: 50 };
  const runB = { at: 2000, score: 880, victory: true, wave: 5, level: 9, kills: 60, gold: 300, power: 420, time: 240 };
  const runC = { at: 3000, score: 500, victory: false, wave: 4, level: 6, kills: 30, gold: 120, power: 200, time: 120 };
  assert.equal(storage.addRunHistory('ember-rift', runA).rank, 1);
  assert.equal(storage.addRunHistory('ember-rift', runB).rank, 1);
  const ranked = storage.addRunHistory('ember-rift', runC);
  assert.equal(ranked.rank, 2);
  assert.deepEqual(
    storage.loadRunHistory('ember-rift').map((entry) => entry.score),
    [880, 500, 120],
  );
  assert.equal(storage.loadRunHistory('other-game').length, 0);
});

test('桌面文件存储解析数据目录并持久化键值', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-storage-'));
  try {
    const customDir = path.join(temp, 'custom');
    const fromCustom = resolveDataDir({
      isPackaged: true,
      exePath: path.join(temp, 'app', 'game.exe'),
      userDataDir: path.join(temp, 'user'),
      env: { PIXI_ARPG_DATA_DIR: customDir },
    });
    assert.equal(fromCustom.mode, 'custom');
    assert.equal(fromCustom.dir, path.resolve(customDir));

    const appDir = path.join(temp, 'portable');
    fs.mkdirSync(appDir, { recursive: true });
    const portable = resolveDataDir({
      isPackaged: true,
      exePath: path.join(appDir, 'game.exe'),
      userDataDir: path.join(temp, 'user'),
      env: {},
    });
    assert.equal(portable.mode, 'portable');
    assert.equal(portable.dir, path.join(appDir, 'data'));

    const blocker = path.join(temp, 'blocked');
    fs.writeFileSync(blocker, 'file');
    const fallback = resolveDataDir({
      isPackaged: true,
      exePath: path.join(blocker, 'game.exe'),
      userDataDir: path.join(temp, 'user'),
      env: {},
    });
    assert.equal(fallback.mode, 'user');
    assert.equal(fallback.dir, path.join(temp, 'user', 'data'));

    const storeDir = path.join(temp, 'store');
    const store = createStorage(storeDir, 'user');
    assert.equal(store.info().mode, 'user');
    assert.equal(store.getItem('missing'), null);
    store.setItem('ember-test', '{"n":1}');
    assert.equal(store.getItem('ember-test'), '{"n":1}');
    assert.ok(fs.existsSync(path.join(storeDir, STORE_FILE)));
    store.setItem('second', '值');
    store.removeItem('ember-test');
    assert.equal(store.getItem('ember-test'), null);
    assert.throws(() => store.setItem(123, 'x'), TypeError);

    const reloaded = createStorage(storeDir, 'custom');
    assert.equal(reloaded.getItem('second'), '值');
    assert.equal(reloaded.getItem('ember-test'), null);

    const brokenDir = path.join(temp, 'broken');
    fs.mkdirSync(brokenDir, { recursive: true });
    fs.writeFileSync(path.join(brokenDir, STORE_FILE), '{not json');
    const recovered = createStorage(brokenDir, 'user');
    assert.equal(recovered.getItem('anything'), null);
    recovered.setItem('ok', 'yes');
    assert.equal(createStorage(brokenDir, 'user').getItem('ok'), 'yes');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('导出 HTML 包含标题、封面、操作说明、流派配置与内联引擎', () => {
  assert.equal(formatFileSize(0), '0 KB');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');

  const config = buildGameFromTemplate('defense', { id: 'export-demo', title: '导出的堡垒' });
  config.meta.tagline = '守住最后一道火线';
  config.rules.combatStyle = 'storm';
  config.rules.obstacleCount = 4;
  const coverSvg = buildCoverSvg(config);
  assert.match(coverSvg, /width="1200" height="630"/);
  assert.ok(coverSvg.includes('导出的堡垒'));
  assert.ok(coverSvg.includes('核心守卫'));
  assert.ok(coverSvg.includes('雷刃'));

  const engine = 'window.__OK__=1;console.log("</script>");';
  const html = buildStandaloneHtml(config, engine, { coverDataUrl: 'data:image/jpeg;base64,AAAA' });
  assert.ok(html.includes('<title>导出的堡垒</title>'));
  assert.ok(html.includes('property="og:image" content="data:image/svg+xml'));
  assert.ok(html.includes('class="boot-cover" src="data:image/jpeg;base64,AAAA"'));
  assert.ok(html.includes('export-guide-toggle'));
  assert.ok(html.includes('键鼠'));
  assert.ok(html.includes('触控'));
  assert.ok(html.includes('手柄'));
  assert.ok(html.includes('玩法要点'));
  assert.ok(html.includes('建塔点'));
  assert.ok(html.includes('雷刃攻速更快'));
  assert.ok(html.includes('.control-dock'));
  assert.ok(html.includes('导出的堡垒'));
  assert.ok(html.includes('雷刃'));
  assert.ok(html.includes('"obstacleCount":4'));
  assert.ok(html.includes('window.__EMBER_RIFT_CONFIG__'));
  assert.ok(html.includes('window.__OK__=1;console.log("<\\/script>");'));
  assert.ok(!html.includes('<script src='));
  assert.ok(!html.includes('rel="stylesheet" href='));

  const fallback = buildStandaloneHtml(config, '/*engine*/');
  assert.ok(fallback.includes('data:image/svg+xml'));
  assert.ok(fallback.includes('rel="icon"'));
});

test('一键修复会自动补全配置并显著减少体检问题', () => {
  const broken = createDefaultGameConfig();
  broken.meta.id = 'INVALID ID!';
  broken.meta.title = '';
  broken.waves = [];
  broken.boons = [];
  broken.loot.baseGoldMin = 50;
  broken.loot.baseGoldMax = 10;
  broken.rules.towerCount = 0;
  const beforeIssues = validateGameConfig(broken);
  const beforeErrors = summarizeIssues(beforeIssues).errors;
  assert.ok(beforeErrors >= 3);
  const result = autoFixGameConfig(broken);
  assert.equal(result.changed, true);
  assert.ok(result.fixed >= 3, `fixed=${result.fixed}`);
  assert.match(result.config.meta.id, /^[a-z0-9][a-z0-9-]{1,31}$/);
  assert.ok(result.config.meta.title.length > 0);
  assert.ok(result.config.waves.length >= 1);
  assert.ok(result.config.boons.length >= 1);
  assert.ok(result.config.loot.baseGoldMin <= result.config.loot.baseGoldMax);
  assert.ok(result.remaining.length < beforeIssues.length, `remaining=${JSON.stringify(result.remaining)}`);
  assert.equal(summarizeIssues(result.remaining).errors, 0, JSON.stringify(result.remaining));
  const again = autoFixGameConfig(result.config);
  assert.equal(again.changed, false);
  assert.equal(again.fixed, 0);
});

test('操控偏好支持键位冲突校验、手柄重映射、死区震动与音量归一化', () => {
  const defaults = prefs.loadControlPrefs();
  assert.equal(defaults.showTouchControls, 'auto');
  assert.equal(defaults.keyBindings.q, 'KeyQ');
  assert.equal(defaults.gamepadBindings.attack[0], 7);
  assert.equal(prefs.findKeyBindingConflict(defaults.keyBindings, 'q', 'KeyW'), '与固定键「向上移动」冲突');
  assert.equal(prefs.findKeyBindingConflict(defaults.keyBindings, 'q', 'KeyE'), '与「焚天斩」冲突');
  assert.equal(prefs.findKeyBindingConflict(defaults.keyBindings, 'q', 'KeyR'), null);
  const updated = prefs.saveControlPrefs({
    keyBindings: { q: 'KeyR', dash: 'KeyW', e: 'KeyR' },
    gamepadDeadzone: 2,
    sfxVolume: 0.4,
    musicVolume: 0,
    reducedMotion: true,
    screenShake: false,
  });
  assert.equal(updated.keyBindings.q, 'KeyR');
  assert.equal(updated.keyBindings.dash, 'Space');
  assert.equal(updated.keyBindings.e, 'KeyE');
  assert.equal(updated.gamepadDeadzone, 0.5);
  assert.equal(updated.sfxVolume, 0.4);
  assert.equal(updated.musicVolume, 0);
  assert.equal(updated.reducedMotion, true);
  assert.equal(updated.screenShake, false);
  assert.equal(prefs.matchesActionKey('KeyR', 'q', updated), true);
  assert.equal(prefs.matchesActionKey('KeyQ', 'e', updated), false);
  assert.equal(prefs.matchesActionKey('KeyP', 'pause', prefs.normalizeControlPrefs({})), true);
  // matchesCustomActionKey：仅当按键被自定义为某个动作的改键时返回 true，供固定玩法快捷键让位。
  assert.equal(prefs.matchesCustomActionKey('KeyN', prefs.normalizeControlPrefs({})), false);
  assert.equal(prefs.matchesCustomActionKey('KeyR', updated), true, 'q 改到 KeyR 后 KeyR 属于自定义动作键');
  assert.equal(prefs.matchesCustomActionKey('KeyQ', updated), false, '默认键位不算自定义占用');
  assert.equal(prefs.matchesCustomActionKey('KeyF', prefs.normalizeControlPrefs({ keyBindings: { q: 'KeyF' } })), true);
  assert.equal(prefs.matchesCustomActionKey('KeyF', prefs.normalizeControlPrefs({})), false);
  assert.equal(prefs.keyLabel('Space'), '空格');
  assert.equal(prefs.keyLabel('KeyR'), 'R');

  assert.equal(findGamepadBindingConflict(DEFAULT_GAMEPAD_BINDINGS, 'dash', 0), 'attack');
  assert.equal(findGamepadBindingConflict(DEFAULT_GAMEPAD_BINDINGS, 'dash', 10), null);
  const sanitized = sanitizeGamepadBindings({ attack: [99, 7, 7], q: [], dash: [3, 'x'] });
  assert.deepEqual(sanitized.attack, [7]);
  assert.deepEqual(sanitized.q, DEFAULT_GAMEPAD_BINDINGS.q);
  assert.deepEqual(sanitized.dash, [3]);

  const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  buttons[3].pressed = true;
  const custom = readGamepad(
    { connected: true, axes: [0.3, 0, 0, 0], buttons },
    { bindings: { ...DEFAULT_GAMEPAD_BINDINGS, dash: [3] }, deadzone: 0.5 },
  );
  assert.equal(custom.moveX, 0);
  assert.equal(custom.dash, true);
  assert.equal(custom.attack, false);

  let effect = null;
  const pad = {
    connected: true,
    axes: [0, 0],
    buttons: [],
    vibrationActuator: {
      playEffect(type, params) {
        effect = { type, params };
        return Promise.resolve('complete');
      },
    },
  };
  assert.equal(pulseGamepad([pad], 0.8, 120), true);
  assert.equal(effect.type, 'dual-rumble');
  assert.equal(effect.params.duration, 120);
  assert.ok(effect.params.strongMagnitude > 0.79);
  assert.equal(pulseGamepad([null], 0.5, 50), false);
});

test('自动模式触控按钮按设备类型识别：手机与平板显示，电脑与触屏笔记本隐藏', () => {
  const desktopUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
  const base = {
    desktopApp: false,
    userAgent: desktopUa,
    mediaSupported: true,
    coarsePointer: false,
    finePointer: true,
    noHover: false,
    maxTouchPoints: 0,
  };
  // 普通电脑与触屏笔记本（主指针仍是鼠标，仅额外报告触控点数）都不显示触控按钮。
  assert.equal(prefs.prefersTouchControls(base), false);
  assert.equal(prefs.prefersTouchControls({ ...base, maxTouchPoints: 10 }), false);
  // Electron 桌面端始终按电脑处理，即使运行环境带有移动 UA 或触屏信号。
  assert.equal(
    prefs.prefersTouchControls({
      ...base,
      desktopApp: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
      coarsePointer: true,
      finePointer: false,
      noHover: true,
      maxTouchPoints: 5,
    }),
    false,
  );
  // 安卓手机与平板按 UA 识别为触屏设备。
  const mobileUa = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
  const tabletUa = 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
  assert.equal(prefs.prefersTouchControls({ ...base, userAgent: mobileUa, coarsePointer: true, finePointer: false, noHover: true, maxTouchPoints: 5 }), true);
  assert.equal(prefs.prefersTouchControls({ ...base, userAgent: tabletUa, coarsePointer: true, finePointer: false, noHover: true, maxTouchPoints: 5 }), true);
  // 没有移动 UA 时按主指针能力判断：触屏为主且无悬停、或不存在精细指针时显示；存在精细指针时按电脑处理。
  assert.equal(prefs.prefersTouchControls({ ...base, coarsePointer: true, finePointer: false, noHover: true, maxTouchPoints: 5 }), true);
  assert.equal(prefs.prefersTouchControls({ ...base, coarsePointer: true, finePointer: false, noHover: false, maxTouchPoints: 5 }), true);
  assert.equal(prefs.prefersTouchControls({ ...base, coarsePointer: true, finePointer: true, noHover: false, maxTouchPoints: 5 }), false);
  // iPad 桌面版界面的 UA 与 Mac 相同，用触控点数区分。
  const ipadUa = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
  assert.equal(prefs.prefersTouchControls({ ...base, userAgent: ipadUa, finePointer: true, maxTouchPoints: 5 }), true);
  assert.equal(prefs.prefersTouchControls({ ...base, userAgent: ipadUa, finePointer: true, maxTouchPoints: 0 }), false);
  // 无法查询指针能力时退回触控点数判断。
  assert.equal(prefs.prefersTouchControls({ ...base, mediaSupported: false, finePointer: false, maxTouchPoints: 5 }), true);
  assert.equal(prefs.prefersTouchControls({ ...base, mediaSupported: false, finePointer: false, maxTouchPoints: 0 }), false);
});

test('历史版本备注与固定保留、崩溃恢复草稿、备份序列化均正常工作', () => {
  const make = (title) => {
    const config = createDefaultGameConfig();
    config.meta.title = title;
    return config;
  };
  storage.saveDraftConfig(make('scope-0'));
  for (let index = 1; index <= 12; index += 1) storage.saveDraftConfig(make(`scope-${index}`));
  let history = storage.loadDraftHistory();
  assert.ok(history.length <= 11, `history length=${history.length}`);
  const oldest = history[history.length - 1];
  storage.updateDraftHistoryEntry(oldest.at, { note: '里程碑版本', pinned: true });
  for (let index = 13; index <= 26; index += 1) storage.saveDraftConfig(make(`scope-${index}`));
  history = storage.loadDraftHistory();
  const pinned = history.find((entry) => entry.pinned);
  assert.ok(pinned, '固定版本应被保留');
  assert.equal(pinned.note, '里程碑版本');
  const normal = history.filter((entry) => !entry.pinned);
  assert.ok(normal.length <= 10, `normal=${normal.length}`);
  assert.ok(history.length <= 11, `total=${history.length}`);

  const recoveryConfig = make('崩溃恢复内容');
  storage.saveRecoveryDraft(null, recoveryConfig);
  assert.equal(storage.loadRecoveryDraft(null).config.meta.title, '崩溃恢复内容');
  storage.clearRecoveryDraft(null);
  assert.equal(storage.loadRecoveryDraft(null), null);

  const record = storage.createProjectRecord('standard');
  const pconfig = make('恢复快照作品');
  pconfig.meta.id = record.id;
  storage.saveProjectDraft(record.id, pconfig);
  storage.saveRecoveryDraft(record.id, pconfig);
  assert.ok(storage.loadRecoveryDraft(record.id));
  storage.deleteProject(record.id);
  assert.equal(storage.loadRecoveryDraft(record.id), null);

  const snapshot = backup.createBackup();
  assert.ok(snapshot.base.history.some((entry) => entry.pinned && entry.note === '里程碑版本'));
  const parsed = backup.parseBackup(backup.stringifyBackup(snapshot));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  const parsedPinned = parsed.backup.base.history.find((entry) => entry.pinned);
  assert.ok(parsedPinned);
  assert.equal(parsedPinned.note, '里程碑版本');
});

test('桌面存储支持导出替换占用统计、自定义目录配置与自动备份轮换', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-store2-'));
  try {
    const storeDir = path.join(temp, 'store');
    const store = createStorage(storeDir, 'user');
    store.setItem('ember-a', '1');
    store.setItem('ember-b', '2');
    assert.deepEqual(store.exportAll(), { 'ember-a': '1', 'ember-b': '2' });
    const usage = store.usage();
    assert.equal(usage.keys, 2);
    assert.ok(usage.bytes > 0);
    store.replaceAll({ 'ember-c': '3' });
    assert.equal(store.getItem('ember-a'), null);
    assert.equal(store.getItem('ember-c'), '3');

    const userData = path.join(temp, 'user-data');
    assert.equal(readDataDirConfig(userData), null);
    writeDataDirConfig(userData, path.join(temp, 'custom-data'));
    assert.equal(readDataDirConfig(userData), path.resolve(temp, 'custom-data'));
    const resolved = resolveDataDir({
      isPackaged: true,
      exePath: path.join(temp, 'app', 'game.exe'),
      userDataDir: userData,
      env: {},
      customDataDir: readDataDirConfig(userData),
    });
    assert.equal(resolved.mode, 'custom');
    assert.equal(resolved.dir, path.resolve(temp, 'custom-data'));
    clearDataDirConfig(userData);
    assert.equal(readDataDirConfig(userData), null);

    const backups = createBackupStore(storeDir, 3);
    const baseTime = Date.UTC(2026, 11, 24, 12, 0, 0);
    for (let index = 0; index < 5; index += 1) {
      const saved = backups.save(JSON.stringify({ index }), baseTime + index * 1000);
      assert.equal(saved.ok, true);
    }
    const list = backups.list();
    assert.equal(list.length, 3);
    assert.ok(list[0].name >= list[list.length - 1].name);
    const latest = fs.readFileSync(list[0].path, 'utf8');
    assert.equal(JSON.parse(latest).index, 4);

    const sameSecond = createBackupStore(path.join(temp, 'same-second'), 3);
    const fixedTime = Date.UTC(2026, 11, 24, 13, 0, 0);
    for (let index = 0; index < 4; index += 1) {
      assert.equal(sameSecond.save(JSON.stringify({ index }), fixedTime).ok, true);
    }
    const sameList = sameSecond.list();
    assert.equal(sameList.length, 3);
    assert.equal(JSON.parse(fs.readFileSync(sameList[0].path, 'utf8')).index, 3);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('轻量导出以 gzip 压缩嵌入引擎并保留启动封面背景', () => {
  const config = buildGameFromTemplate('survival', { id: 'lite-demo', title: '轻量导出测试' });
  const engine = 'window.__LITE_RAW__=1;';
  const compressed = gzipSync(Buffer.from(engine, 'utf8')).toString('base64');
  const html = buildStandaloneHtml(config, engine, {
    mode: 'lite',
    engineGzipBase64: compressed,
    coverDataUrl: 'data:image/jpeg;base64,BBBB',
  });
  assert.ok(html.includes('ember-engine-gzip'));
  assert.ok(html.includes('DecompressionStream'));
  assert.ok(html.includes('<img class="boot-cover" src="data:image/jpeg;base64,BBBB" alt="" />'));
  assert.ok(html.includes(compressed));
  assert.ok(!html.includes('window.__LITE_RAW__'));
  assert.ok(html.includes('轻量') || html.includes('操作说明'));
  const full = buildStandaloneHtml(config, engine);
  assert.ok(full.includes('window.__LITE_RAW__=1;'));
  assert.ok(!full.includes('DecompressionStream'));
});

test('配置 JSON 可完整往返并支持单作品导出导入', () => {
  const config = buildGameFromTemplate('bossrush', { id: 'roundtrip', title: '往返测试' });
  const text = stringifyGameConfig(config);
  const parsed = parseGameConfig(text);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.config.meta.id, 'roundtrip');
  assert.equal(parsed.config.rules.mode, 'bossrush');
  assert.equal(createDefaultGameConfig().version, 6);
  assert.equal(stringifyGameConfig(parsed.config), text);
});

test('键位归一化允许合法交换与循环改键，并回退保留键与冲突键', () => {
  const swapped = prefs.normalizeControlPrefs({ keyBindings: { q: 'KeyE', e: 'KeyQ' } });
  assert.equal(swapped.keyBindings.q, 'KeyE');
  assert.equal(swapped.keyBindings.e, 'KeyQ');

  const cycled = prefs.normalizeControlPrefs({
    keyBindings: { q: 'KeyR', e: 'KeyQ', dash: 'KeyE', inventory: 'KeyB', pause: 'Escape', mute: 'KeyM' },
  });
  assert.equal(cycled.keyBindings.q, 'KeyR');
  assert.equal(cycled.keyBindings.e, 'KeyQ');
  assert.equal(cycled.keyBindings.dash, 'KeyE');

  const fallback = prefs.normalizeControlPrefs({ keyBindings: { q: 'KeyW', dash: 'F3', mute: 'Tab' } });
  assert.equal(fallback.keyBindings.q, 'KeyQ');
  assert.equal(fallback.keyBindings.dash, 'Space');
  assert.equal(fallback.keyBindings.mute, 'KeyM');

  const duplicate = prefs.normalizeControlPrefs({ keyBindings: { q: 'KeyR', e: 'KeyR' } });
  assert.equal(duplicate.keyBindings.q, 'KeyR');
  assert.equal(duplicate.keyBindings.e, 'KeyE');
});

test('一键修复重建四波首领连战并保留警告项原值', () => {
  const rush = buildGameFromTemplate('bossrush', { id: 'rush-fix', title: '首领修复' });
  rush.waves = rush.waves.map((wave) => ({
    ...wave,
    entries: wave.entries.filter((entry) => !entry.type.startsWith('boss-')),
  }));
  assert.ok(validateGameConfig(rush).some((issue) => issue.severity === 'error'));
  const fixed = autoFixGameConfig(rush);
  assert.equal(fixed.config.rules.mode, 'bossrush');
  assert.equal(fixed.config.waves.length, 4);
  const bossTypes = fixed.config.waves.map((wave) => wave.entries.find((entry) => entry.type.startsWith('boss-'))?.type);
  assert.ok(bossTypes.every(Boolean));
  assert.equal(new Set(bossTypes).size, 4);
  assert.equal(summarizeIssues(fixed.remaining).errors, 0);

  const warned = createDefaultGameConfig();
  warned.player.attackInterval = 2.5;
  const warnBefore = validateGameConfig(warned).filter((issue) => issue.severity === 'warn');
  assert.ok(warnBefore.some((issue) => issue.message.includes('基础攻击间隔偏长')));
  const warnFixed = autoFixGameConfig(warned);
  assert.equal(warnFixed.config.player.attackInterval, 2.5);
  const warnAfter = validateGameConfig(warnFixed.config).filter((issue) => issue.severity === 'warn');
  assert.equal(warnAfter.length, warnBefore.length);
});

test('删除作品只清理自身存档并保留同前缀其他作品数据', () => {
  storage.touchProjectRecord('proj', { templateId: 'standard' });
  storage.touchProjectRecord('proj-2', { templateId: 'standard' });
  const ownKeys = [
    'ember-rift-record-proj',
    'ember-rift-record-proj:daily:2026-12-24',
    'ember-rift-runs-proj-v1',
    'ember-rift-runs-proj:daily:2026-12-24-v1',
  ];
  const siblingKeys = [
    'ember-rift-record-proj-2',
    'ember-rift-record-proj-2:daily:2026-12-24',
    'ember-rift-runs-proj-2-v1',
    'ember-rift-runs-proj-2:daily:2026-12-24-v1',
  ];
  for (const key of [...ownKeys, ...siblingKeys]) localBacking.set(key, '{"x":1}');
  storage.deleteProject('proj');
  for (const key of ownKeys) assert.equal(fakeLocalStorage.getItem(key), null, `${key} 应被清理`);
  for (const key of siblingKeys) assert.ok(fakeLocalStorage.getItem(key), `${key} 应被保留`);
  assert.deepEqual(storage.loadProjectIndex().map((item) => item.id), ['proj-2']);
});

test('备份应用可还原作品与草稿历史，并在备份无激活配置时清除当前激活项', () => {
  const earlier = createDefaultGameConfig();
  earlier.meta.title = '更早草稿';
  storage.saveDraftConfig(earlier);
  const draft = createDefaultGameConfig();
  draft.meta.title = '备份草稿';
  storage.saveDraftConfig(draft);
  storage.saveActiveConfig(draft);
  const record = storage.createProjectRecord('defense');
  const projectConfig = buildGameFromTemplate('defense', { id: record.id, title: '备份堡垒' });
  storage.saveProjectDraft(record.id, projectConfig);
  assert.equal(storage.publishProject(record.id, projectConfig), true);
  const snapshot = backup.createBackup();
  const parsed = backup.parseBackup(backup.stringifyBackup(snapshot));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const other = createDefaultGameConfig();
  other.meta.title = '当前其他';
  storage.saveDraftConfig(other);
  storage.saveActiveConfig(other);
  storage.deleteProject(record.id);
  parsed.backup.base.active = null;
  const result = backup.applyBackup(parsed.backup, { overwrite: true, restoreBase: true });
  assert.equal(result.baseRestored, true);
  assert.equal(result.added, 1);
  assert.equal(storage.hasActiveConfig(), false);
  assert.equal(storage.loadDraftConfig().meta.title, '备份草稿');
  assert.ok(storage.loadDraftHistory().some((entry) => entry.config.meta.title === '更早草稿'));
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '备份堡垒');
  assert.equal(storage.loadProjectPublished(record.id)?.meta.title, '备份堡垒');
});

test('桌面自动备份在空数据时跳过、有内容后写入并受间隔节流', () => {
  const saved = [];
  const bridgeStorage = {
    getItem: (key) => fakeLocalStorage.getItem(key),
    setItem: (key, value) => fakeLocalStorage.setItem(key, value),
    removeItem: (key) => fakeLocalStorage.removeItem(key),
    keys: () => Array.from(localBacking.keys()),
  };
  window.pixiArpgDesktop = {
    storage: bridgeStorage,
    backups: {
      save(content) {
        saved.push(content);
        return { ok: true, path: 'backup.json', count: 1 };
      },
      list() {
        return [{ name: 'backup.json', path: 'backup.json', size: saved[0]?.length ?? 0, mtime: 1 }];
      },
      read(name) {
        return name === 'backup.json' ? { ok: true, content: saved[0] } : { ok: false, error: '未找到' };
      },
      openDir() {
        return { ok: true };
      },
    },
  };
  try {
    const empty = backup.runAutoBackup(true);
    assert.equal(empty.ok, true);
    assert.equal(empty.skipped, true);
    assert.equal(saved.length, 0);

    const config = createDefaultGameConfig();
    config.meta.title = '自动备份内容';
    storage.saveDraftConfig(config);
    const first = backup.runAutoBackup(true);
    assert.equal(first.ok, true);
    assert.equal(saved.length, 1);
    assert.ok(saved[0].includes('自动备份内容'));
    assert.ok(backup.lastAutoBackupAt() > 0);
    const throttled = backup.runAutoBackup(false);
    assert.equal(throttled.skipped, true);
    assert.equal(saved.length, 1);

    const listed = prefs.listDesktopBackups();
    assert.equal(listed.length, 1);
    assert.equal(listed[0].name, 'backup.json');
    const content = prefs.readDesktopBackup('backup.json');
    assert.equal(content.ok, true);
    assert.equal(content.content, saved[0]);
    assert.equal(prefs.readDesktopBackup('missing.json').ok, false);
  } finally {
    delete window.pixiArpgDesktop;
  }
});

test('导出操作说明按规则开关动态生成，封面长标题自动缩放', () => {
  const defense = buildGameFromTemplate('defense', { id: 'guide-defense', title: '无塔堡垒' });
  defense.rules.tower.enabled = false;
  defense.rules.towerCount = 0;
  defense.rules.towerKindsEnabled = false;
  defense.rules.coreRepairEnabled = false;
  defense.rules.killStreakEnabled = false;
  const defenseHtml = buildStandaloneHtml(defense, '/*engine*/');
  assert.ok(defenseHtml.includes('未布置防御塔'));
  assert.ok(defenseHtml.includes('核心不会自动修复'));
  assert.ok(!defenseHtml.includes('自动协防'));
  assert.ok(!defenseHtml.includes('连杀赏金'));
  assert.ok(!defenseHtml.includes('清空波次与击败首领可修复核心'));

  const survival = buildGameFromTemplate('survival', { id: 'guide-survival', title: '静默生存' });
  survival.rules.survivalTimeline.enabled = false;
  survival.rules.survivalSupplyEnabled = false;
  survival.rules.survivalEliteSurgeEnabled = false;
  survival.rules.survivalBarrageEnabled = false;
  survival.rules.killStreakEnabled = false;
  const survivalHtml = buildStandaloneHtml(survival, '/*engine*/');
  assert.ok(survivalHtml.includes('本玩法不释放边缘弹幕'));
  assert.ok(!survivalHtml.includes('空投补给'));
  assert.ok(!survivalHtml.includes('精英潮'));

  const standard = buildGameFromTemplate('standard', { id: 'guide-standard', title: '连杀试炼' });
  standard.rules.killStreakEnabled = true;
  assert.ok(buildStandaloneHtml(standard, '/*engine*/').includes('连杀赏金'));

  const challenge = buildGameFromTemplate('challenge', { id: 'guide-challenge', title: '无词缀挑战' });
  challenge.rules.challengeModifierIds = [];
  const challengeHtml = buildStandaloneHtml(challenge, '/*engine*/');
  assert.ok(challengeHtml.includes('倒计时归零即失败'));
  assert.ok(challengeHtml.includes('本挑战未附加额外词缀'));
  assert.ok(!challengeHtml.includes('挑战词缀：'));

  const endless = buildGameFromTemplate('endless', { id: 'guide-endless', title: '无王无尽' });
  endless.rules.endlessBossEnabled = false;
  const endlessHtml = buildStandaloneHtml(endless, '/*engine*/');
  assert.ok(endlessHtml.includes('循环往复、永不终结'));
  assert.ok(endlessHtml.includes('每波都会在每个普通出怪组中追加 2 只敌人并略微收紧出怪间隔、额外追加 1 名精英'));
  assert.ok(endlessHtml.includes('敌人随波次编号持续增强'));
  assert.ok(!endlessHtml.includes('末波追加一位轮换首领'));
  assert.ok(!endlessHtml.includes('轮换首领'));
  assert.ok(endlessHtml.includes('余烬祭坛'));

  const longTitle = createDefaultGameConfig();
  longTitle.meta.title = '余烬裂隙之无尽试炼远征';
  longTitle.meta.tagline = '一段足够长的副标题用于测试封面文字自适应缩放效果';
  const cover = buildCoverSvg(longTitle);
  assert.ok(cover.includes('textLength="680"'));
  assert.ok(cover.includes('lengthAdjust="spacingAndGlyphs"'));
});

test('数据目录合并迁移：同标识按更新时间取较新内容，已删除作品不复活', () => {
  const draftKey = (id) => `ember-maker-project-${id}-draft-v1`;
  const pubKey = (id) => `ember-maker-project-${id}-published-v1`;
  const histKey = (id) => `ember-maker-project-${id}-history-v1`;
  const runsKey = (id) => `ember-rift-runs-${id}-v1`;
  const entry = (id, updatedAt, publishedAt = null) => ({ id, templateId: 'standard', createdAt: 10, updatedAt, publishedAt });
  const existing = {
    [PROJECT_INDEX_KEY]: JSON.stringify([entry('p-new', 300, 250), entry('p-del', 50), entry('p-pub', 150, 140)]),
    [draftKey('p-new')]: 'target-new-draft',
    [pubKey('p-new')]: 'target-new-pub',
    [histKey('p-new')]: '["target-new-hist"]',
    [draftKey('p-del')]: 'deleted-draft',
    [pubKey('p-del')]: 'deleted-pub',
    [runsKey('p-del')]: '{"old":true}',
    'ember-rift-runs-p-del:daily:2026-12-24-v1': '{"old":true}',
    [draftKey('p-pub')]: 'old-draft',
    [pubKey('p-pub')]: 'kept-pub',
    'ember-theme-v1': 'existing-theme',
  };
  const current = {
    [PROJECT_INDEX_KEY]: JSON.stringify([entry('p-new', 200, 180), entry('p-del', 40), entry('p-pub', 200, null), entry('p-added', 500)]),
    [draftKey('p-new')]: 'source-old-draft',
    [pubKey('p-new')]: 'source-old-pub',
    [histKey('p-new')]: '["source-old-hist"]',
    [draftKey('p-added')]: 'added-draft',
    [draftKey('p-pub')]: 'new-draft',
    [PROJECT_TOMBSTONES_KEY]: JSON.stringify({ 'p-del': 1000 }),
    'ember-theme-v1': 'current-theme',
  };
  const merged = mergeStorageSnapshots(existing, current);
  const index = JSON.parse(merged[PROJECT_INDEX_KEY]);
  assert.deepEqual(index.map((item) => item.id).sort(), ['p-added', 'p-new', 'p-pub']);
  const newer = index.find((item) => item.id === 'p-new');
  assert.equal(newer.updatedAt, 300);
  assert.equal(newer.publishedAt, 250);
  // 目标目录更新时间更晚：保留目标草稿、历史与已发布版本，不被旧目录覆盖。
  assert.equal(merged[draftKey('p-new')], 'target-new-draft');
  assert.equal(merged[pubKey('p-new')], 'target-new-pub');
  assert.equal(merged[histKey('p-new')], '["target-new-hist"]');
  // 已删除作品：清理目标目录残留内容与战绩，索引与合并结果中保留删除记录。
  assert.equal(merged[draftKey('p-del')], undefined);
  assert.equal(merged[pubKey('p-del')], undefined);
  assert.equal(merged[runsKey('p-del')], undefined);
  assert.equal(merged['ember-rift-runs-p-del:daily:2026-12-24-v1'], undefined);
  assert.deepEqual(JSON.parse(merged[PROJECT_TOMBSTONES_KEY]), { 'p-del': 1000 });
  assert.equal(merged[draftKey('p-added')], 'added-draft');
  // 只有一边有发布版时保留发布版，草稿取更新时间较新的一边。
  const pPub = index.find((item) => item.id === 'p-pub');
  assert.equal(pPub.updatedAt, 200);
  assert.equal(pPub.publishedAt, 140);
  assert.equal(merged[draftKey('p-pub')], 'new-draft');
  assert.equal(merged[pubKey('p-pub')], 'kept-pub');
  assert.equal(merged['ember-theme-v1'], 'current-theme');

  // 当前目录作品更新时间更晚：以当前目录内容覆盖目标目录旧版本。
  const reverse = mergeStorageSnapshots(
    { [PROJECT_INDEX_KEY]: JSON.stringify([entry('p', 100, 90)]), [draftKey('p')]: 'old', [pubKey('p')]: 'oldpub' },
    { [PROJECT_INDEX_KEY]: JSON.stringify([entry('p', 200, 180)]), [draftKey('p')]: 'new', [pubKey('p')]: 'newpub' },
  );
  assert.equal(reverse[draftKey('p')], 'new');
  assert.equal(reverse[pubKey('p')], 'newpub');
  assert.equal(JSON.parse(reverse[PROJECT_INDEX_KEY])[0].updatedAt, 200);
});

test('删除作品写入删除记录，备份恢复后清除记录', () => {
  const record = storage.createProjectRecord('standard');
  assert.equal(storage.loadProjectTombstones()[record.id], undefined);
  storage.deleteProject(record.id);
  assert.equal(typeof storage.loadProjectTombstones()[record.id], 'number');
  const config = buildGameFromTemplate('standard', { id: record.id, title: '恢复作品' });
  storage.restoreProjectBackup({ meta: record, draft: config, published: null, history: [] });
  assert.equal(storage.loadProjectTombstones()[record.id], undefined);
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '恢复作品');
});

test('数据目录迁移拷贝自动备份并裁剪到最近 5 份', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ember-migrate-'));
  try {
    const from = path.join(temp, 'from');
    const to = path.join(temp, 'to');
    fs.mkdirSync(path.join(from, 'backups'), { recursive: true });
    fs.mkdirSync(path.join(to, 'backups'), { recursive: true });
    const sourceNames = ['20261228-010000', '20261228-020000', '20261228-030000'];
    const targetNames = ['20261228-000000', '20261228-040000', '20261228-050000', '20261228-060000'];
    for (const name of sourceNames) fs.writeFileSync(path.join(from, 'backups', `auto-backup-${name}.json`), name);
    for (const name of targetNames) fs.writeFileSync(path.join(to, 'backups', `auto-backup-${name}.json`), name);
    const copied = copyBackupFiles(from, to, 5);
    assert.equal(copied, 3);
    const remaining = fs.readdirSync(path.join(to, 'backups')).filter((name) => name.startsWith('auto-backup-')).sort();
    assert.equal(remaining.length, 5);
    assert.ok(!remaining.includes('auto-backup-20261228-000000.json'));
    assert.ok(!remaining.includes('auto-backup-20261228-010000.json'));
    assert.ok(remaining.includes('auto-backup-20261228-030000.json'));
    assert.ok(remaining.includes('auto-backup-20261228-060000.json'));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('本地挑战榜已满且未进榜时名次返回 0', () => {
  const gameId = 'rank-check';
  for (let index = 0; index < 20; index += 1) {
    storage.addRunHistory(gameId, { score: 1000 + index, wave: 1, level: 1, kills: 1, gold: 0, power: 0, time: 10, at: index, victory: true });
  }
  const missed = storage.addRunHistory(gameId, { score: 1, wave: 1, level: 1, kills: 1, gold: 0, power: 0, time: 10, at: 99, victory: false });
  assert.equal(missed.rank, 0);
  assert.equal(missed.entries.length, 20);
  assert.ok(missed.entries.every((item) => item.score > 1));
  const top = storage.addRunHistory(gameId, { score: 99999, wave: 1, level: 1, kills: 1, gold: 0, power: 0, time: 10, at: 100, victory: true });
  assert.equal(top.rank, 1);
  assert.equal(top.entries[0].score, 99999);
});

test('规则预设以模板构建为基准，起始牌组与塔防等级边界配置可通过体检与修复', () => {
  // 标准模板线性成长归零：带 templateId 的预设沿用模板调校，避免与 pacing 指数成长双重叠加。
  const standard = buildGameFromTemplate('standard', { id: 'preset-standard', title: '预设基准' });
  assert.equal(standard.scaling.enemyHpPerWave, 0);
  const hardWithTemplate = applyRulePreset(standard, 'hardcore', 'standard');
  assert.equal(hardWithTemplate.scaling.enemyHpPerWave, 0);
  const hardWithoutTemplate = applyRulePreset(standard, 'hardcore');
  assert.ok(hardWithoutTemplate.scaling.enemyHpPerWave > 0);

  // 起始牌组张数允许 1–1200，不再被旧元数据夹到 5–30，实际张数 40 可正常校验与自动修复。
  const deck = buildGameFromTemplate('deck', { id: 'deck-size', title: '牌组张数' });
  deck.deck.startingDeck = [
    { cardId: 'strike', count: 20 },
    { cardId: 'defend', count: 20 },
  ];
  deck.rules.deck.startingDeckSize = 40;
  const deckFixed = autoFixGameConfig(deck);
  assert.equal(deckFixed.config.rules.deck.startingDeckSize, 40);
  assert.ok(!validateGameConfig(deckFixed.config).some((issue) => issue.message.includes('起始牌组张数')));

  // 塔防最高等级 1：升级列表允许为空并通过体检；遗留多余列表可被一键修复截断为空。
  const oneLevel = buildGameFromTemplate('defense', { id: 'tower-one-level', title: '单级塔防' });
  oneLevel.rules.tower.maxLevel = 1;
  oneLevel.rules.tower.upgradeCostPct = [];
  oneLevel.rules.tower.upgradeDamageMul = [];
  oneLevel.rules.tower.upgradeRangeBonus = [];
  oneLevel.rules.tower.upgradeHasteBonus = [];
  const oneLevelIssues = validateGameConfig(normalizeGameConfig(oneLevel));
  assert.ok(!oneLevelIssues.some((issue) => issue.message.includes('最高等级')));
  const toFix = buildGameFromTemplate('defense', { id: 'tower-one-fix', title: '单级修复' });
  toFix.rules.tower.maxLevel = 1;
  const fixed = autoFixGameConfig(toFix);
  assert.deepEqual(fixed.config.rules.tower.upgradeCostPct, []);
  assert.deepEqual(fixed.config.rules.tower.upgradeDamageMul, []);
  assert.deepEqual(fixed.config.rules.tower.upgradeRangeBonus, []);
  assert.deepEqual(fixed.config.rules.tower.upgradeHasteBonus, []);
  assert.ok(fixed.fixed >= 1);
  assert.ok(!validateGameConfig(fixed.config).some((issue) => issue.message.includes('最高等级')));
});

test('牌组起始牌组编号与卡牌编号使用同一套清洗规则', () => {
  const config = buildGameFromTemplate('deck', { id: 'deck-card-id', title: '牌组编号' });
  config.deck.cards = [
    { ...config.deck.cards[0], id: '火球Strike', name: '火球打击' },
    { ...config.deck.cards[1], id: 'defend', name: '防御' },
  ];
  config.deck.startingDeck = [
    { cardId: '火球Strike', count: 3 },
    { cardId: 'defend', count: 2 },
  ];
  const normalized = normalizeGameConfig(config);
  const cardIds = normalized.deck.cards.map((card) => card.id);
  assert.ok(cardIds.includes('--Strike'));
  assert.deepEqual(normalized.deck.startingDeck, [
    { cardId: '--Strike', count: 3 },
    { cardId: 'defend', count: 2 },
  ]);
});

test('HTML 导出首字按完整字符截取，玩法说明与引擎门槛及波次公式一致', () => {
  assert.equal(titleFirstGlyph('🔥余烬测试'), '🔥');
  assert.equal(titleFirstGlyph('余烬裂隙'), '余');
  assert.equal(titleFirstGlyph(''), '烬');
  const emoji = createDefaultGameConfig();
  emoji.meta.title = '🔥余烬测试';
  const cover = buildCoverSvg(emoji);
  assert.ok(cover.includes('>🔥</text>'));
  assert.doesNotThrow(() => encodeURIComponent(cover));
  const emojiHtml = buildStandaloneHtml(emoji, '/*engine*/');
  assert.ok(emojiHtml.includes('<div class="boot-mark">🔥</div>'));

  // 标准模板启用波次节奏：喘息波按 breatherAfterWave + 1 展示，清波金币按 ×波 计算。
  const standard = buildGameFromTemplate('standard', { id: 'guide-standard', title: '节奏说明' });
  const standardHtml = buildStandaloneHtml(standard, '/*engine*/');
  assert.ok(standardHtml.includes('×(波-1)') === false);
  assert.ok(standardHtml.includes('清波金币 '));
  assert.ok(standardHtml.includes(`第 ${standard.rules.pacing.breatherAfterWave + 1} 波为喘息波`));

  // 塔防说明：路径改为 direct 时不再进入自由建塔说明，回退旧炮塔协防描述。
  const defense = buildGameFromTemplate('defense', { id: 'guide-defense', title: '塔防说明' });
  defense.rules.siege.enabled = true;
  defense.rules.siege.bossAttacksTower = true;
  const laneHtml = buildStandaloneHtml(defense, '/*engine*/');
  assert.ok(laneHtml.includes('建塔点'));
  assert.ok(laneHtml.includes('×波 金币'));
  assert.ok(laneHtml.includes('首领靠近会停下攻击防御塔'));
  defense.rules.siege.bossAttacksTower = false;
  const noSiegeBossHtml = buildStandaloneHtml(defense, '/*engine*/');
  assert.ok(noSiegeBossHtml.includes('攻城机制'));
  assert.ok(!noSiegeBossHtml.includes('首领靠近会停下攻击防御塔'));
  defense.rules.tower.path = 'direct';
  const directHtml = buildStandaloneHtml(defense, '/*engine*/');
  assert.ok(!directHtml.includes('建塔点'));
  assert.ok(directHtml.includes('座防御塔自动协防'));
});
