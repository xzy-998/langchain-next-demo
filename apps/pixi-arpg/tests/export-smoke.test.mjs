import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { getCombatStyle } from '../src/game/modes.ts';
import { withElectronLock } from './helpers/electron-lock.mjs';

const require = createRequire(import.meta.url);
const testsDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(testsDir, '..');
const SKIP = process.env.PIXI_ARPG_SKIP_ELECTRON_SMOKE === '1';

const HARNESS_SOURCE = `
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');
app.disableHardwareAcceleration();
const fs = require('node:fs');

const manifestPath = process.argv[process.argv.length - 1];
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const report = { ok: false, pages: [] };
const consoleErrors = [];
let currentMode = '';

function check(condition, message) {
  if (!condition) throw new Error('[' + currentMode + '] ' + message);
}
function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}
function writeReport(extra) {
  Object.assign(report, extra);
  try { fs.writeFileSync(manifest.resultPath, JSON.stringify(report), 'utf8'); } catch (error) {}
}
function fail(error) {
  writeReport({
    ok: false,
    error: String(error && error.message ? error.message : error),
    stack: String(error && error.stack ? error.stack : ''),
  });
  console.error(error);
  app.exit(1);
}
async function exec(win, fn) {
  const args = Array.prototype.slice.call(arguments, 2);
  const source = '(' + fn.toString() + ')(' + args.map(function (value) { return JSON.stringify(value); }).join(',') + ')';
  return win.webContents.executeJavaScript(source, true);
}
async function waitFor(fn, label, timeoutMs) {
  const started = Date.now();
  let last = '';
  while (Date.now() - started < timeoutMs) {
    try {
      if (await fn()) return;
    } catch (error) {
      last = String(error && error.message ? error.message : error);
    }
    await sleep(120);
  }
  throw new Error('等待超时：' + label + (last ? '（' + last + '）' : ''));
}

async function loadFileWithRetry(win, file) {
  var attempts = 3;
  for (var attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await win.loadFile(file, { query: { debug: '1' } });
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      try { await win.loadURL('about:blank'); } catch (resetError) {}
      await sleep(350 * attempt);
    }
  }
}

async function readInitial(win, scenario) {
  await loadFileWithRetry(win, scenario.file);
  await waitFor(async function () {
    return Boolean(await exec(win, function () { return Boolean(window.__EMBER_RIFT__); }));
  }, '调试接口 ' + scenario.mode, 30000);

  const initial = await exec(win, function () {
    var api = window.__EMBER_RIFT__;
    var s = api.getState();
    var btn = document.getElementById('export-guide-toggle');
    var guide = document.getElementById('export-guide');
    var hiddenBefore = guide ? guide.hidden : null;
    if (btn) btn.click();
    var hiddenAfter = guide ? guide.hidden : null;
    var dock = document.querySelector('.control-dock-toggle');
    var dockBefore = dock ? dock.parentElement.classList.contains('control-dock-open') : null;
    if (dock) dock.click();
    var dockAfter = dock ? dock.parentElement.classList.contains('control-dock-open') : null;
    var styleMeta = document.querySelector('meta[name="ember-rift-style"]');
    return {
      state: s.state,
      mode: s.mode,
      style: s.combatStyle,
      styleName: s.combatStyleName,
      obstacles: s.obstacles.length,
      documentTitle: document.title,
      hasGuide: Boolean(btn),
      hiddenBefore: hiddenBefore,
      hiddenAfter: hiddenAfter,
      hasDock: Boolean(dock),
      dockBefore: dockBefore,
      dockAfter: dockAfter,
      styleMeta: styleMeta ? styleMeta.content : null,
    };
  });
  check(initial.state === 'title', '初始应为标题页，实际 ' + initial.state);
  check(initial.mode === scenario.mode, '玩法应为 ' + scenario.mode + '，实际 ' + initial.mode);
  check(initial.style === scenario.style, '流派应为 ' + scenario.style + '，实际 ' + initial.style);
  check(initial.styleName === scenario.styleName, '流派名应为 ' + scenario.styleName + '，实际 ' + initial.styleName);
  check(initial.styleMeta === scenario.style, '导出 meta 流派不一致');
  check(initial.obstacles === 0, '标题页不应提前生成障碍物');
  check(initial.documentTitle === scenario.title, '文档标题应为 ' + scenario.title + '，实际 ' + initial.documentTitle);
  check(initial.hasGuide && initial.hiddenBefore === true && initial.hiddenAfter === false, '操作说明面板未正确展开');
  check(initial.hasDock && initial.dockBefore === false && initial.dockAfter === true, '操控设置面板未正确展开');
  return initial;
}

async function runScenario(win, scenario) {
  await readInitial(win, scenario);

  const started = await exec(win, function () {
    var api = window.__EMBER_RIFT__;
    api.start();
    return api.getState();
  });
  check(started.state === 'playing', '开局后应进入 playing，实际 ' + started.state);
  check(started.autoEquipEnabled === scenario.autoEquipEnabled, '自动穿戴默认值应由配置决定，实际 ' + started.autoEquipEnabled);
  check(started.obstacles.length === scenario.obstacleCount, '障碍物数量应为 ' + scenario.obstacleCount + '，实际 ' + started.obstacles.length);
  check(started.obstacles.every(function (o) { return o.hp > 0 && o.maxHp >= o.hp && o.kind; }), '障碍物状态无效');
  if (scenario.mode === 'defense') {
    check(started.core && started.core.alive, '守护核心玩法缺少核心');
    if (scenario.towerMode) {
      check(Array.isArray(started.defenseTowers), '塔防建造模式缺少防御塔列表');
      check(started.towerSpots && started.towerSpots.length === scenario.towerSpots, '塔防建塔点数量应为 ' + scenario.towerSpots + '，实际 ' + (started.towerSpots ? started.towerSpots.length : 0));
    } else {
      check(started.towers.length === scenario.towerCount, '防御塔数量应为 ' + scenario.towerCount + '，实际 ' + started.towers.length);
    }
  }
  if (scenario.mode === 'survival') check(started.survivalLeft > 0, '限时生存倒计时未启动');
  if (scenario.mode === 'bounty') check(started.bounty && started.bounty.round >= 1 && started.bounty.modifier, '悬赏契约未启动');
  if (scenario.mode === 'bossrush') check(started.totalWaves >= 1, '首领连战波次缺失');
  if (scenario.mode === 'escort') check(started.flame && started.flame.hp > 0 && started.flame.maxHp > 0 && started.flame.progress >= 0, '护送灵火玩法缺少灵火');
  if (scenario.mode === 'capture') check(started.zones.length === scenario.captureZones && started.captureLeft > 0, '占领据点玩法缺少据点或倒计时：' + JSON.stringify(started.zones));
  if (scenario.mode === 'gate') check(started.totalWaves >= 1, '命运之门波次缺失');
  if (scenario.mode === 'challenge') {
    check(started.challengeLeft > 0 && started.challengeLeft <= scenario.challengeSeconds, '挑战模式倒计时未启动：' + started.challengeLeft);
    check(started.challengeModifiers.length === 2, '挑战模式词缀未载入：' + JSON.stringify(started.challengeModifiers));
  }
  if (scenario.mode === 'endless') {
    check(started.totalWaves === scenario.endlessWaves && started.cycle === 1, '无尽模式初始循环状态异常：' + started.totalWaves + ' / ' + started.cycle);
  }
  if (scenario.mode === 'standard') {
    const features = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      api.startWithSeed(424242);
      var seeded = api.getState().seed;
      api.startDaily();
      var d1 = api.getState();
      api.startDaily();
      var d2 = api.getState();
      var loot = api.setLootPrefs({ autoSalvageBelow: 0, filterRarity: -1, filterSlot: 'all' });
      var lootReset = api.setLootPrefs({ autoSalvageBelow: -1, filterRarity: -1, filterSlot: 'all' });
      api.returnToTitle();
      api.openCodex();
      var codexOpen = api.getState();
      api.selectCodexTab('boss');
      var codexBoss = api.getState();
      api.selectCodexTab('achievement');
      var codexAch = api.getState();
      api.closeCodex();
      var codexClosed = api.getState();
      api.start();
      api.setInvincible(true);
      api.spawnAllTypes();
      var before = api.getState();
      var enemiesAfter = api.getEnemies();
      api.step(32);
      var after = api.getState();
      api.openAltar();
      var altarOpen = api.getState();
      api.moveChoice(1);
      var altarMoved = api.getState();
      api.chooseAltar(altarMoved.chosenIndex);
      var altarAfter = api.getState();
      api.openGateChoice();
      var gateOpen = api.getState();
      api.chooseGate(1);
      var gateAfter = api.getState();
      api.triggerWaveEvent('bloodmoon');
      var eventState = api.getState();
      api.start();
      return {
        seeded: seeded,
        daily: d1.dailyChallenge,
        dailyKey: d1.dailyKey,
        dailyModifiers: d1.dailyModifiers,
        sameSeed: d1.seed === d2.seed && d1.dailyKey === d2.dailyKey,
        loot: loot,
        lootReset: lootReset,
        spawned: before.enemies,
        perf: after.perf,
        codexOpen: codexOpen.state,
        codexReturn: codexOpen.codexReturn,
        codexTab: codexBoss.codexTab,
        codexAchTab: codexAch.codexTab,
        codexClosed: codexClosed.state,
        enemiesAfter: enemiesAfter,
        altarOpen: altarOpen.state,
        altarChoices: altarOpen.altarChoices.length,
        altarChosen: altarMoved.chosenIndex,
        altarAfter: altarAfter.state,
        altarsTaken: altarAfter.altarsTaken,
        gateOpen: gateOpen.state,
        gateChoices: gateOpen.gateChoices.length,
        gateAfter: gateAfter.state,
        event: eventState.waveEvent,
      };
    });
    check(features.seeded === 424242, '指定种子未生效：' + features.seeded);
    check(features.daily && features.sameSeed && /^\\d{4}-\\d{2}-\\d{2}$/.test(features.dailyKey), '每日挑战种子或日期异常：' + JSON.stringify(features));
    check(Array.isArray(features.dailyModifiers) && features.dailyModifiers.length === 2, '每日挑战应固定两条词缀：' + JSON.stringify(features.dailyModifiers));
    check(features.loot.autoSalvageBelow === 0 && features.lootReset.autoSalvageBelow === -1, '掉落自动分解设置未同步');
    check(features.spawned >= 9, '批量生成怪物失败：' + features.spawned);
    check(features.enemiesAfter.length >= 9, '九类怪物应全部生成：' + features.enemiesAfter.length);
    var seenTypes = {};
    features.enemiesAfter.forEach(function (item) { seenTypes[item.type] = true; });
    check(['flyer', 'totem', 'splitter'].every(function (type) { return seenTypes[type]; }), '新增怪物类型缺失：' + JSON.stringify(seenTypes));
    check(features.perf && features.perf.gridPairs >= 0 && features.perf.gridPairs <= 40, '网格碰撞统计异常：' + JSON.stringify(features.perf));
    check(features.codexOpen === 'codex' && features.codexTab === 'boss' && features.codexAchTab === 'achievement' && features.codexClosed === 'title', '图鉴分页与关闭异常：' + JSON.stringify(features));
    check(features.altarOpen === 'altar' && features.altarChoices === 3 && features.altarChosen === 1 && features.altarAfter === 'playing' && features.altarsTaken === 1, '余烬祭坛三选一异常：' + JSON.stringify(features));
    check(features.gateOpen === 'gate' && features.gateChoices === 3 && features.gateAfter === 'playing', '命运之门三选一异常：' + JSON.stringify(features));
    check(features.event === 'bloodmoon', '波次事件未写入状态：' + features.event);
  }

  if (scenario.mode === 'standard') {
    const autoEquip = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      api.startWithSeed(9090);
      api.setLootPrefs({ autoEquip: null });
      var starter = api.getState().equipped.weapon;
      var base = api.getState().autoEquipEnabled;
      var firstItem = api.generateItem(4, 'weapon');
      api.acquireItem(firstItem);
      var afterFirst = api.getState();
      api.setLootPrefs({ autoEquip: false });
      var offEnabled = api.getState().autoEquipEnabled;
      api.acquireItem(api.generateItem(4, 'armor'));
      api.acquireItem(api.generateItem(4, 'weapon'));
      var whileOff = api.getState();
      api.openInventory();
      var invState = api.getState().state;
      var toggledOn = api.toggleAutoEquip();
      var afterToggleOn = api.getState();
      var toggledOff = api.toggleAutoEquip();
      var afterToggleOff = api.getState();
      var reset = api.setLootPrefs({ autoEquip: null });
      var finalEnabled = api.getState().autoEquipEnabled;
      api.closeInventory();
      api.start();
      return {
        base: base,
        starter: starter,
        firstItemName: firstItem.name,
        firstEquipped: afterFirst.equipped.weapon,
        firstBag: afterFirst.bag.length,
        offEnabled: offEnabled,
        whileOffEquippedWeapon: whileOff.equipped.weapon,
        whileOffEquippedArmor: whileOff.equipped.armor || null,
        whileOffBag: whileOff.bag.length,
        invState: invState,
        toggledOn: toggledOn,
        afterToggleOnState: afterToggleOn.state,
        afterToggleOnEquippedArmor: afterToggleOn.equipped.armor,
        afterToggleOnBag: afterToggleOn.bag.length,
        toggledOff: toggledOff,
        afterToggleOffState: afterToggleOff.state,
        afterToggleOffEnabled: afterToggleOff.autoEquipEnabled,
        reset: reset,
        finalEnabled: finalEnabled,
      };
    });
    check(autoEquip.base === scenario.autoEquipEnabled, '自动穿戴初始状态应跟随作品配置：' + JSON.stringify(autoEquip));
    if (scenario.autoEquipEnabled) {
      check(autoEquip.firstEquipped.indexOf(autoEquip.firstItemName) === 0 && autoEquip.firstBag === 1, '默认开启时拾取更高战力装备应自动换上并换下旧装备：' + JSON.stringify(autoEquip));
    } else {
      check(autoEquip.firstEquipped === autoEquip.starter && autoEquip.firstBag === 1, '配置关闭自动穿戴时装备应先进入背包：' + JSON.stringify(autoEquip));
    }
    check(
      autoEquip.offEnabled === false &&
        autoEquip.whileOffEquippedWeapon === autoEquip.firstEquipped &&
        autoEquip.whileOffEquippedArmor === null &&
        autoEquip.whileOffBag === autoEquip.firstBag + 2,
      '关闭自动穿戴后新装备应收入背包且不替换当前装备：' + JSON.stringify(autoEquip),
    );
    check(
      autoEquip.toggledOn.autoEquip === true &&
        autoEquip.toggledOn.enabled === true &&
        autoEquip.invState === 'inventory' &&
        autoEquip.afterToggleOnState === 'inventory' &&
        Boolean(autoEquip.afterToggleOnEquippedArmor) &&
        autoEquip.afterToggleOnBag < autoEquip.whileOffBag,
      '背包界面切换开启自动穿戴后应立即换穿并留在背包界面：' + JSON.stringify(autoEquip),
    );
    check(
      autoEquip.toggledOff.autoEquip === false &&
        autoEquip.afterToggleOffState === 'inventory' &&
        autoEquip.afterToggleOffEnabled === false,
      '背包界面再次切换应关闭自动穿戴：' + JSON.stringify(autoEquip),
    );
    check(autoEquip.reset.autoEquip === null && autoEquip.finalEnabled === scenario.autoEquipEnabled, '恢复跟随配置后自动穿戴应回到作品默认值：' + JSON.stringify(autoEquip));
  }

  if (scenario.mode === 'standard') {
    const protection = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      // 生成一件指定部位且战力高于给定下限的装备，最多尝试 40 次避免随机波动造成偶发失败。
      function upgradeItem(slot, floorScore, rarity) {
        var best = null;
        for (var i = 0; i < 40; i += 1) {
          var item = api.generateItem(rarity, slot);
          if (item.score > floorScore && (!best || item.score > best.score)) best = item;
        }
        return best;
      }
      // 构造带指定评分的测试装备，用于套装保护等确定性场景。
      function craftItem(id, slot, name, score, setId) {
        var item = { id: id, slot: slot, name: name, rarity: 4, level: 1, stats: {}, score: score };
        if (setId) item.setId = setId;
        return item;
      }
      api.startWithSeed(5150);
      api.setLootPrefs({ autoEquip: null, autoEquipGuardSet: true, autoEquipMinRarity: -1 });
      var starterWeaponText = api.getState().equipped.weapon;
      var starterScore = Number((starterWeaponText.match(/\\((\\d+)\\)$/) || [0, 0])[1]);
      // 恢复跟随默认：从作品默认状态切换出覆盖值后重置，应清除覆盖并回到作品默认值。
      var toggledOverride = api.toggleAutoEquip();
      var resetResult = api.resetAutoEquipOverride();
      // 后续保护策略场景需要自动穿戴处于开启状态，显式开启以免受作品默认值影响。
      api.setLootPrefs({ autoEquip: true });
      // 最低稀有度循环：-1 不限 → 1 档。
      var cycleFirst = api.cycleAutoEquipMinRarity();
      api.setLootPrefs({ autoEquipMinRarity: -1 });
      // 部位锁定：锁定武器后更高战力武器只入包，且不计入待升级角标。
      var lockRes = api.toggleSlotLock('weapon');
      var upWeapon = upgradeItem('weapon', starterScore, 4);
      api.acquireItem(upWeapon);
      var lockedState = api.getState();
      var unlockRes = api.toggleSlotLock('weapon');
      var unlockedState = api.getState();
      var bestChanged = api.equipBestFromBag();
      var afterBest = api.getState();
      // 最低稀有度 3：稀有度 2 的升级装备被拦下，稀有度 4 正常自动穿戴。
      api.setLootPrefs({ autoEquipMinRarity: 3 });
      var lowArmor = api.generateItem(2, 'armor');
      api.acquireItem(lowArmor);
      var lowState = api.getState();
      var highArmor = api.generateItem(4, 'armor');
      api.acquireItem(highArmor);
      var highState = api.getState();
      api.setLootPrefs({ autoEquipMinRarity: -1 });
      // 套装保护：三件烬火套激活 3 档时，更高战力散件不自动替换；关闭保护后一键换装可替换。
      api.startWithSeed(6161);
      api.setLootPrefs({ autoEquip: true, autoEquipGuardSet: true, autoEquipMinRarity: -1 });
      api.acquireItem(craftItem(9101, 'weapon', '测试烬火剑', 9000, 'ember'));
      api.acquireItem(craftItem(9102, 'helm', '测试烬火盔', 9000, 'ember'));
      api.acquireItem(craftItem(9103, 'armor', '测试烬火甲', 9000, 'ember'));
      var nonSetWeapon = craftItem(9104, 'weapon', '测试破誓刃', 12000);
      api.acquireItem(nonSetWeapon);
      var guardState = api.getState();
      var guardOff = api.toggleAutoEquipGuard();
      var guardEquipChanged = api.equipBestFromBag();
      var guardAfter = api.getState();
      api.setLootPrefs({ autoEquipGuardSet: true, autoEquip: null });
      api.start();
      return {
        starterWeaponText: starterWeaponText,
        toggledOverride: toggledOverride,
        resetResult: resetResult,
        cycleFirst: cycleFirst,
        lockRes: lockRes,
        unlockRes: unlockRes,
        upWeaponName: upWeapon.name,
        lockedWeapon: lockedState.equipped.weapon,
        lockedBag: lockedState.bag.length,
        lockedPending: lockedState.autoEquip.pendingUpgrades,
        lockedSlots: lockedState.autoEquip.lockedSlots,
        unlockedPending: unlockedState.autoEquip.pendingUpgrades,
        bestChanged: bestChanged,
        afterBestWeapon: afterBest.equipped.weapon,
        lowArmorName: lowArmor.name,
        lowArmorEquipped: lowState.equipped.armor || null,
        lowPending: lowState.autoEquip.pendingUpgrades,
        highArmorName: highArmor.name,
        highArmorEquipped: highState.equipped.armor || null,
        guardWeapon: guardState.equipped.weapon,
        guardBagNames: guardState.bag.slice(),
        guardPending: guardState.autoEquip.pendingUpgrades,
        guardSet: guardState.autoEquip.guardSet,
        guardOff: guardOff,
        guardEquipChanged: guardEquipChanged,
        guardAfterWeapon: guardAfter.equipped.weapon,
      };
    });
    check(
      protection.toggledOverride.autoEquip === !scenario.autoEquipEnabled &&
        protection.toggledOverride.enabled === !scenario.autoEquipEnabled &&
        protection.resetResult.autoEquip === null &&
        protection.resetResult.enabled === scenario.autoEquipEnabled,
      '恢复跟随默认按钮应清除覆盖值并回到作品默认：' + JSON.stringify(protection),
    );
    check(protection.cycleFirst.autoEquipMinRarity === 1, '最低稀有度应从“不限”循环到首个可用稀有度档：' + JSON.stringify(protection.cycleFirst));
    check(
      protection.lockRes.lockedSlots.indexOf('weapon') >= 0 &&
        protection.lockedWeapon.indexOf(protection.starterWeaponText.split(' (')[0]) === 0 &&
        protection.lockedBag === 1 &&
        protection.lockedPending === 0,
      '锁定部位后更高战力武器应只入包且不计入待升级角标：' + JSON.stringify(protection),
    );
    check(
      protection.unlockRes.lockedSlots.length === 0 &&
        protection.unlockedPending === 1 &&
        protection.bestChanged === 1 &&
        protection.afterBestWeapon.indexOf(protection.upWeaponName) === 0,
      '解除锁定后应计入待升级并可一键换装：' + JSON.stringify(protection),
    );
    check(
      protection.lowArmorEquipped === null &&
        protection.lowPending >= 1 &&
        protection.highArmorEquipped &&
        protection.highArmorEquipped.indexOf(protection.highArmorName) === 0,
      '最低稀有度阈值应拦截低档升级装备并放行达标装备：' + JSON.stringify(protection),
    );
    check(
      protection.guardSet === true &&
        protection.guardWeapon.indexOf('测试烬火剑') === 0 &&
        protection.guardBagNames.some(function (name) { return name.indexOf('测试破誓刃') === 0; }) &&
        protection.guardPending >= 1,
      '套装保护应拦截会拆散三件套的散件并保留待升级提示：' + JSON.stringify(protection),
    );
    check(
      protection.guardOff.autoEquipGuardSet === false &&
        protection.guardEquipChanged === 1 &&
        protection.guardAfterWeapon.indexOf('测试破誓刃') === 0,
      '关闭套装保护后一键换装应可替换被保护的部位：' + JSON.stringify(protection),
    );
  }

  if (scenario.mode === 'defense' && scenario.towerMode) {
    const towerGear = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      var before = api.getState();
      var starterText = before.equipped.weapon || '';
      var starterScore = Number((starterText.match(/\\((\\d+)\\)$/) || [0, 0])[1]);
      // 塔防模式固定自动穿戴：即使玩家写入关闭覆盖值也不生效。
      api.setLootPrefs({ autoEquip: false });
      var enabledAfterDisable = api.getState().autoEquipEnabled;
      var item = api.generateItem(4, 'weapon');
      var best = item;
      for (var i = 0; i < 30; i += 1) {
        item = api.generateItem(4, 'weapon');
        if (item.score > best.score) best = item;
      }
      if (best.score <= starterScore) {
        // 极端波动下直接构造高战力装备，确保触发装备加成结算。
        best = { id: 9501, slot: 'weapon', name: '测试塔防圣剑', rarity: 4, level: 1, stats: {}, score: starterScore + 2500 };
      }
      api.acquireItem(best);
      var after = api.getState();
      api.setLootPrefs({ autoEquip: null });
      return {
        enabledAfterDisable: enabledAfterDisable,
        bonus0: before.autoEquip.towerBonus,
        core0: before.core.maxHp,
        bonus1: after.autoEquip.towerBonus,
        core1: after.core.maxHp,
        summary: after.autoEquip.towerSummary,
        weapon: after.equipped.weapon,
        itemName: best.name,
      };
    });
    check(towerGear.enabledAfterDisable === true, '塔防建造模式应忽略关闭覆盖值并保持自动穿戴：' + JSON.stringify(towerGear));
    check(
      towerGear.bonus1 && towerGear.bonus1.powerPct > 0 && towerGear.bonus1.coreHpPct > 0 &&
        towerGear.weapon.indexOf(towerGear.itemName) === 0,
      '塔防模式获得更高战力装备应自动穿戴并产生塔伤/核心加成：' + JSON.stringify(towerGear),
    );
    check(
      towerGear.core1 > towerGear.core0 &&
        towerGear.summary.indexOf('塔伤 +') >= 0 &&
        towerGear.summary.indexOf('核心 +') >= 0,
      '塔防装备加成应同步到核心生命上限与摘要文本：' + JSON.stringify(towerGear),
    );
  }

  const acted = await exec(win, function (towerMode) {
    var api = window.__EMBER_RIFT__;
    var s = api.getState();
    if (towerMode) {
      // 塔防指挥官模式：建造、升级防御塔并推进模拟帧，主角技能不再由玩家释放。
      api.setInvincible(true);
      var tw0 = api.getTowerState();
      var spot = tw0.spots[0];
      var gold0 = api.getState().gold;
      api.towerClick(spot.x, spot.y);
      api.towerClick(spot.x, spot.y);
      var built = api.getTowerState();
      api.towerClick(spot.x, spot.y);
      api.towerKey('KeyU');
      var upgraded = api.getTowerState();
      var goldAfterUpgrade = api.getState().gold;
      api.castQ();
      api.castE();
      api.castDash();
      var cd = api.getState().cooldowns;
      api.step(600);
      var after = api.getState();
      return {
        towerBuilt: built.towers.length,
        towerKind: built.towers[0] ? built.towers[0].kind : '',
        towerLevel: upgraded.towers[0] ? upgraded.towers[0].level : 0,
        towerInvested: upgraded.towers[0] ? upgraded.towers[0].invested : 0,
        goldSpent: gold0 - goldAfterUpgrade,
        q: cd.q, e: cd.e, d: cd.dash,
        state: after.state, time: after.time,
      };
    }
    api.setInvincible(true);
    api.setAim(0);
    api.spawnEnemy('crawler', s.playerPos.x + 140, s.playerPos.y, false);
    api.basicAttack();
    api.castQ();
    var q = api.getState().cooldowns.q;
    api.castE();
    var e = api.getState().cooldowns.e;
    api.castDash();
    var d = api.getState().cooldowns.dash;
    api.step(600);
    // 模拟帧内击杀可能触发升级、选门或祭坛界面，按默认选项关闭后回到战斗再校验状态与冷却。
    for (var settle = 0; settle < 4; settle += 1) {
      var now = api.getState();
      if (now.state === 'levelup') api.chooseBoon(0);
      else if (now.state === 'gate') api.chooseGate(0);
      else if (now.state === 'altar') api.chooseAltar(0);
      else break;
      api.step(10);
    }
    var after = api.getState();
    return { q: q, e: e, d: d, state: after.state, time: after.time };
  }, scenario.towerMode);
  if (scenario.towerMode) {
    check(acted.towerBuilt === 1 && acted.towerKind === 'arrow', '塔防建造后应生成 1 座箭塔：' + JSON.stringify(acted));
    check(acted.towerLevel >= 2 && acted.towerInvested > 25, '塔防升级后箭塔等级与投入应提升：' + JSON.stringify(acted));
    check(acted.goldSpent > 0, '塔防建塔与升级应扣除金币');
    check(acted.q === 0 && acted.e === 0 && acted.d === 0, '塔防指挥官模式主角技能不应进入冷却：' + JSON.stringify(acted));
  } else {
    check(acted.q > 0, 'Q 技能未进入冷却');
    check(acted.e > 0, 'E 技能未进入冷却');
    check(acted.d > 0, '闪避未进入冷却');
  }
  check(acted.state === 'playing', '推进模拟帧后应保持 playing，实际 ' + acted.state);
  check(acted.time > 0, '模拟帧未推进运行时间');

  const cleared = await exec(win, function () {
    var api = window.__EMBER_RIFT__;
    api.damageObstacles(999999);
    api.step(150);
    return api.getState();
  });
  check(cleared.obstacles.length === 0, '障碍物被击碎后仍残留 ' + cleared.obstacles.length + ' 个');
  check(cleared.state === 'playing', '击碎障碍物后应保持 playing，实际 ' + cleared.state);

  const pad = await exec(win, function () {
    var api = window.__EMBER_RIFT__;
    var mockPad = { id: 'Smoke Pad', connected: true, axes: [1, 0, 1, 0], buttons: [] };
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      writable: true,
      value: function () { return [mockPad]; },
    });
    api.step(20);
    var connected = api.getState().gamepad;
    var label = document.querySelector('.control-gamepad-status');
    var statusConnected = label ? label.textContent : '';
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      writable: true,
      value: function () { return []; },
    });
    api.step(20);
    var disconnected = api.getState().gamepad;
    var statusDisconnected = label ? label.textContent : '';
    delete navigator.getGamepads;
    return {
      connected: connected,
      disconnected: disconnected,
      statusConnected: statusConnected,
      statusDisconnected: statusDisconnected,
    };
  });
  check(pad.connected.connected && pad.connected.moveX > 0.9 && pad.connected.aimActive, '手柄摇杆读数未生效');
  check(pad.disconnected.connected === false, '手柄断开后仍显示已连接');
  check(pad.statusConnected.indexOf('Smoke Pad') >= 0, '操控面板未显示已连接手柄');
  check(pad.statusDisconnected.indexOf('未检测') >= 0, '操控面板未恢复未连接提示');

  if (scenario.mode === 'standard') {
    const touch = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      function click(selector) {
        var el = document.querySelector(selector);
        if (el) el.click();
        return Boolean(el);
      }
      var clickedScale = click('.control-opt[data-value="1.2"]');
      var clickedOpacity = click('.control-opt[data-value="0.8"]');
      var clickedLayout = click('.control-opt[data-value="left"]');
      var s = api.getState();
      var down = api.touchDown(1000, 600, 88);
      api.touchMove(1100, 600, 88);
      var joy = api.getState().joystick;
      api.touchUp(88);
      var released = api.getState().joystick;
      return {
        clickedScale: clickedScale,
        clickedOpacity: clickedOpacity,
        clickedLayout: clickedLayout,
        prefs: s.touchPrefs,
        stored: localStorage.getItem('ember-rift-control-prefs-v1'),
        down: down,
        joy: joy,
        released: released,
      };
    });
    check(touch.clickedScale && touch.clickedOpacity && touch.clickedLayout, '操控设置按钮缺失');
    check(
      touch.prefs.touchScale === 1.2 && touch.prefs.touchOpacity === 0.8 && touch.prefs.touchLayout === 'left',
      '触控偏好未同步到游戏状态：' + JSON.stringify(touch.prefs),
    );
    check(touch.stored && JSON.parse(touch.stored).touchLayout === 'left', '触控偏好未写入本地存储');
    check(touch.down === true && touch.joy.x > 0.9 && touch.released.x === 0, '左手布局下虚拟摇杆输入异常');
  }

  if (scenario.mode === 'endless') {
    const endlessStep = await exec(win, function () {
      var api = window.__EMBER_RIFT__;
      api.setInvincible(true);
      var settle = function () {
        for (var g = 0; g < 8; g += 1) {
          var s = api.getState();
          if (s.state === 'altar') { api.chooseAltar(0); api.step(140); }
          else if (s.state === 'gate') { api.chooseGate(0); api.step(140); }
          else if (s.state === 'levelup') { api.chooseBoon(0); api.step(140); }
          else break;
        }
      };
      // 无尽轮回开启后，每轮末会弹出轮回宝箱消耗一次循环，多推进两波确保越过第 15 波成就门槛。
      for (var i = 0; i < 16; i += 1) {
        if (api.getState().state !== 'playing') break;
        settle();
        api.skipWave();
        api.step(420);
        settle();
        api.step(2600);
      }
      settle();
      var mid = api.getState();
      api.killPlayer();
      var d = api.getState();
      api.returnToTitle();
      var t = api.getState();
      return {
        midState: mid.state,
        midWave: mid.wave,
        midCycle: mid.cycle,
        state: d.state,
        wave: d.wave,
        runs: d.record.runs,
        victories: d.record.victories,
        bestWave: d.record.bestWave,
        endlessBest: d.meta.endlessBestWave,
        achievements: d.meta.achievements,
        history: d.runHistory.length,
        titleState: t.state,
      };
    });
    check(endlessStep.midState === 'playing', '无尽模式推进后应保持 playing，实际 ' + endlessStep.midState);
    check(endlessStep.midWave >= 14 && endlessStep.midCycle >= 2, '无尽模式未进入第 2 轮：wave=' + endlessStep.midWave + ' cycle=' + endlessStep.midCycle);
    check(endlessStep.state === 'gameover', '无尽模式角色倒下应进入 gameover，实际 ' + endlessStep.state);
    check(endlessStep.wave >= 14 && endlessStep.bestWave >= 14, '无尽模式到达波次未记录：' + endlessStep.wave + ' / ' + endlessStep.bestWave);
    check(endlessStep.endlessBest >= 15, '无尽最高波次进度未写入成就：' + endlessStep.endlessBest);
    check(endlessStep.achievements.indexOf('endless_walker') >= 0, '无尽模式第 15 波应解锁无尽行者成就');
    check(endlessStep.runs === 1 && endlessStep.victories === 0, '无尽模式失败结算统计异常：' + JSON.stringify(endlessStep));
    check(endlessStep.history === 1, '无尽模式本地挑战榜未记录');
    check(endlessStep.titleState === 'title', '无尽模式返回标题页失败');
    return { mode: scenario.mode, obstacles: started.obstacles.length, wave: endlessStep.bestWave, defeatState: endlessStep.state };
  }

  const victoryStep = await exec(win, function (mode) {
    var api = window.__EMBER_RIFT__;
    if (mode === 'survival') {
      api.setSurvivalLeft(0.01);
      api.step(100);
    } else if (mode === 'escort') {
      api.setEscortProgress(0.999);
      api.step(400);
    } else if (mode === 'capture') {
      api.setInvincible(true);
      var zones = api.getState().zones;
      for (var i = 0; i < zones.length; i += 1) api.setZoneCaptured(i, true);
      api.step(100);
      // 据点分数规则开启时，双阵占满后需按每秒得分累积到目标分数才结算胜利；
      // 占满后主角仍会自动开火击杀敌人，期间可能触发升级选择，需逐段结算后继续推进到胜利。
      var capWp8 = api.getState().wp8;
      if (api.getState().state === 'playing' && capWp8 && capWp8.capture) {
        var capSettle = function () {
          for (var g = 0; g < 8; g += 1) {
            var s = api.getState();
            if (s.state === 'levelup') { api.chooseBoon(0); api.step(100); }
            else if (s.state === 'altar') { api.chooseAltar(0); api.step(100); }
            else if (s.state === 'gate') { api.chooseGate(0); api.step(100); }
            else break;
          }
        };
        for (var capTick = 0; capTick < 240; capTick += 1) {
          capSettle();
          if (api.getState().state !== 'playing') break;
          api.step(100);
        }
      }
    } else if (mode === 'challenge') {
      api.setInvincible(true);
      // 沙漏评分规则开启时，达到 S 级需要足够高的最大连击；直接写入连击快照供评级验证。
      var challengeWp8 = api.getState().wp8;
      if (challengeWp8 && challengeWp8.combo) api.setChallengeCombo(32);
      var settle = function () {
        for (var g = 0; g < 8; g += 1) {
          var s = api.getState();
          if (s.state === 'altar') { api.chooseAltar(0); api.step(140); }
          else if (s.state === 'gate') { api.chooseGate(0); api.step(140); }
          else if (s.state === 'levelup') { api.chooseBoon(0); api.step(140); }
          else break;
        }
      };
      for (var w = 0; w < 12; w += 1) {
        if (api.getState().state !== 'playing') break;
        settle();
        api.skipWave();
        api.step(420);
        settle();
        api.step(2600);
      }
    } else {
      api.forceVictory();
    }
    var v = api.getState();
    api.returnToTitle();
    var t = api.getState();
    return {
      state: v.state,
      runs: v.record.runs,
      victories: v.record.victories,
      bestScore: v.record.bestScore,
      history: v.runHistory.length,
      titleState: t.state,
      challengeRank: v.challengeRank,
      bestChallengeRank: v.record.bestChallengeRank,
      bestChallengeTime: v.record.bestChallengeTime,
      metaChallenge: v.meta.challengeBestRank,
      achievements: v.meta.achievements,
    };
  }, scenario.mode);
  check(victoryStep.state === 'victory', '胜利结算状态异常：' + victoryStep.state);
  check(victoryStep.runs === 1 && victoryStep.victories === 1, '胜利后战绩未累计：' + JSON.stringify(victoryStep));
  check(victoryStep.bestScore > 0, '胜利后最高分未记录');
  check(victoryStep.history === 1, '胜利后本地挑战榜未记录');
  check(victoryStep.titleState === 'title', '返回标题页失败');
  if (scenario.mode === 'challenge') {
    check(victoryStep.challengeRank === 4, '挑战模式应取得 S 级评级，实际 ' + victoryStep.challengeRank);
    check(victoryStep.bestChallengeRank === 4 && victoryStep.bestChallengeTime > 0, '挑战模式最高评级或最快通关未记录：' + JSON.stringify(victoryStep));
    check(victoryStep.metaChallenge === 4, '挑战模式成就进度未记录');
    check(victoryStep.achievements.indexOf('challenge_master') >= 0, '挑战模式 S 级应解锁挑战宗师成就');
  }

  const defeatStep = await exec(win, function (mode) {
    var api = window.__EMBER_RIFT__;
    api.start();
    if (mode === 'defense') api.damageCore(999999);
    else api.killPlayer();
    var d = api.getState();
    api.returnToTitle();
    var t = api.getState();
    return {
      state: d.state,
      runs: d.record.runs,
      victories: d.record.victories,
      bestScore: d.record.bestScore,
      history: d.runHistory.length,
      titleState: t.state,
    };
  }, scenario.mode);
  check(defeatStep.state === 'gameover', '失败结算状态异常：' + defeatStep.state);
  check(defeatStep.runs === 2 && defeatStep.victories === 1, '失败后战绩未累计：' + JSON.stringify(defeatStep));
  check(defeatStep.bestScore >= victoryStep.bestScore, '最高分在失败结算后被降低');
  check(defeatStep.history === 2, '失败后本地挑战榜未记录');
  check(defeatStep.titleState === 'title', '失败返回标题页失败');

  return {
    mode: scenario.mode,
    obstacles: started.obstacles.length,
    victoryState: victoryStep.state,
    defeatState: defeatStep.state,
    bestScore: defeatStep.bestScore,
  };
}

async function main() {
  const win = new BrowserWindow({
    show: false,
    width: 1280,
    height: 720,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  win.webContents.on('console-message', function (event) {
    const args = Array.prototype.slice.call(arguments);
    const level = event && typeof event.level !== 'undefined' ? event.level : args[1];
    const message = event && typeof event.message !== 'undefined' ? event.message : args[2];
    if (level === 'error' || level === 3) consoleErrors.push('[' + currentMode + '] ' + String(message));
  });
  win.webContents.on('render-process-gone', function (_event, details) {
    consoleErrors.push('[' + currentMode + '] render-process-gone: ' + (details && details.reason));
  });

  for (const scenario of manifest.scenarios) {
    currentMode = scenario.mode;
    report.pages.push(await runScenario(win, scenario));
    await win.webContents.executeJavaScript('localStorage.clear()', true).catch(function () {});
    currentMode = '';
  }
  win.destroy();
  if (consoleErrors.length > 0) throw new Error('页面控制台出现错误：' + consoleErrors.join(' | '));
  writeReport({ ok: true });
  app.exit(0);
}

app.setPath('userData', manifest.userData);
app.whenReady().then(main).catch(fail);
`;

// 启动隐藏窗口的 Electron 冒烟进程并在超时后强制结束整棵进程树。
function runElectron(executable, args, cwd) {
  return new Promise((resolve) => {
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    const child = spawn(executable, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
      } else {
        child.kill('SIGKILL');
      }
      stderr += '\n[smoke] Electron 冒烟超时';
    }, 150000);
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (error) => {
      settled = true;
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: `${stderr}\n${error.message}` });
    });
    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });
}

test('独立导出 HTML 可在 Electron 离线运行并完成十种玩法完整流程', { skip: SKIP, timeout: 600000 }, async () => {
  const electronPath = require('electron');
  assert.equal(typeof electronPath, 'string', 'Electron 未安装');
  assert.ok(fs.existsSync(electronPath), `未找到 Electron 可执行文件：${electronPath}`);

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-smoke-'));
  try {
    const built = await build({
      entryPoints: [path.join(appRoot, 'src/game/standalone.ts')],
      bundle: true,
      write: false,
      minify: true,
      format: 'iife',
      platform: 'browser',
      target: ['es2022'],
      legalComments: 'none',
      logLevel: 'silent',
      define: { 'import.meta.env.DEV': 'false' },
    });
    const engine = built.outputFiles.find((file) => file.path.endsWith('.js'))?.text ?? built.outputFiles[0].text;
    assert.ok(engine.length > 100000, '独立引擎体积异常');

    const liteEngine = gzipSync(Buffer.from(engine, 'utf8')).toString('base64');
    const plans = [
      { template: 'standard', mode: 'standard', style: 'storm', obstacleCount: 4 },
      { template: 'bossrush', mode: 'bossrush', style: 'ember', obstacleCount: 3 },
      { template: 'defense', mode: 'defense', style: 'frost', obstacleCount: 3 },
      { template: 'survival', mode: 'survival', style: 'storm', obstacleCount: 2 },
      { template: 'bounty', mode: 'bounty', style: 'ember', obstacleCount: 3 },
      { template: 'escort', mode: 'escort', style: 'bow', obstacleCount: 2 },
      { template: 'capture', mode: 'capture', style: 'shadow', obstacleCount: 2 },
      { template: 'gate', mode: 'gate', style: 'ember', obstacleCount: 3 },
      { template: 'challenge', mode: 'challenge', style: 'storm', obstacleCount: 2 },
      { template: 'endless', mode: 'endless', style: 'ember', obstacleCount: 3 },
      { template: 'standard', mode: 'standard', style: 'ember', obstacleCount: 2, lite: true, autoEquipEnabled: false },
    ];
    const scenarios = plans.map((plan, planIndex) => {
      const config = buildGameFromTemplate(plan.template, { id: `smoke-${plan.mode}-${planIndex}`, title: `冒烟测试 ${plan.mode}${plan.lite ? ' 轻量' : ''}` });
      config.rules.combatStyle = plan.style;
      config.rules.obstacleCount = plan.obstacleCount;
      if (plan.autoEquipEnabled === false) config.rules.autoEquipEnabled = false;
      const file = path.join(temp, `${plan.mode}-${planIndex}.html`);
      const html = buildStandaloneHtml(
        config,
        engine,
        plan.lite ? { mode: 'lite', engineGzipBase64: liteEngine } : {},
      );
      fs.writeFileSync(file, html, 'utf8');
      return {
        mode: plan.mode,
        style: plan.style,
        styleName: getCombatStyle(plan.style).name,
        obstacleCount: plan.obstacleCount,
        towerCount: config.rules.towerCount,
        towerMode: Boolean(config.rules.tower.enabled),
        towerSpots: config.rules.tower.spotCount,
        captureZones: config.rules.captureZones,
        challengeSeconds: config.rules.challengeSeconds,
        endlessWaves: config.waves.length,
        title: config.meta.title,
        lite: Boolean(plan.lite),
        autoEquipEnabled: config.rules.autoEquipEnabled,
        file,
      };
    });

    const manifest = {
      userData: path.join(temp, 'user-data'),
      resultPath: path.join(temp, 'result.json'),
      scenarios,
    };
    const manifestPath = path.join(temp, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');
    const harnessPath = path.join(temp, 'harness.cjs');
    fs.writeFileSync(harnessPath, HARNESS_SOURCE, 'utf8');

    const run = await withElectronLock(() => runElectron(electronPath, [harnessPath, manifestPath], temp), { label: 'export-smoke' });
    const result = fs.existsSync(manifest.resultPath) ? JSON.parse(fs.readFileSync(manifest.resultPath, 'utf8')) : null;
    assert.ok(result, `Electron 冒烟未生成结果：exit=${run.code}\nstdout=${run.stdout}\nstderr=${run.stderr}`);
    assert.equal(
      result.ok,
      true,
      `${result.error}\n${result.stack ?? ''}\npages=${JSON.stringify(result.pages ?? [])}\nstdout=${run.stdout}\nstderr=${run.stderr}`,
    );
    assert.equal(result.pages.length, scenarios.length);
    assert.equal(run.code, 0);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
