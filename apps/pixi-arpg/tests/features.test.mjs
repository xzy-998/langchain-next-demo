import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { createDefaultGameConfig, parseGameConfig, stringifyGameConfig } from '../src/game/schema.ts';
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
import { buildCoverSvg, buildStandaloneHtml, formatFileSize } from '../src/game/html-export.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';

const require = createRequire(import.meta.url);
const { STORE_FILE, resolveDataDir, createStorage, readDataDirConfig, writeDataDirConfig, clearDataDirConfig } = require('../electron/storage.cjs');
const { createBackupStore } = require('../electron/backups.cjs');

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
  assert.deepEqual(firstRestore, { added: 1, updated: 0, skipped: 0, baseRestored: true });
  assert.equal(storage.loadProjectIndex().length, 1);
  assert.equal(storage.loadProjectDraft(record.id).meta.title, '备份作品二版');
  assert.equal(storage.loadProjectPublished(record.id).meta.title, '备份作品二版');
  assert.equal(storage.loadProjectHistory(record.id).length, 1);
  assert.equal(storage.loadDraftConfig().meta.title, '历史第二版');

  const skippedRestore = backup.applyBackup(parsed.backup, { overwrite: false, restoreBase: false });
  assert.deepEqual(skippedRestore, { added: 0, updated: 0, skipped: 1, baseRestored: false });
  const overwriteRestore = backup.applyBackup(parsed.backup, { overwrite: true, restoreBase: false });
  assert.deepEqual(overwriteRestore, { added: 0, updated: 1, skipped: 0, baseRestored: false });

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
  assert.ok(coverSvg.includes('守护核心'));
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
  assert.ok(html.includes('防御塔自动协防'));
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
  assert.equal(createDefaultGameConfig().version, 5);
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
