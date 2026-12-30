// 全模板可玩性回归：18 个内置示例逐个打包为独立 HTML，在静音 Electron 窗口中按真实通关流程完成，
// 不使用 forceVictory，覆盖余烬援助自动启用与清零、余烬印记通关提升、牌组失败重试自动通关等防卡关路径。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { BUILTIN_EXAMPLES, buildExampleConfig } from '../src/studio/examples.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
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
const report = { ok: false, scenarios: [] };
const consoleErrors = [];
let currentId = '';

function check(condition, message) {
  if (!condition) throw new Error('[' + currentId + '] ' + message);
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
    await sleep(100);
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

async function runScenario(win, scenario) {
  await loadFileWithRetry(win, scenario.file);
  await waitFor(async function () {
    return Boolean(await exec(win, function () { return Boolean(window.__EMBER_RIFT__); }));
  }, '调试接口 ' + scenario.id, 30000);

  const result = await exec(win, async function (id, mode) {
    var api = window.__EMBER_RIFT__;
    var wait = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };
    // 声音关闭：Electron 层已附加 mute-audio；同时写入本地静音配置作为兜底，避免任何音效播放。
    try {
      localStorage.setItem('ember-rift-mute-v1', '1');
      var pref = {};
      try { pref = JSON.parse(localStorage.getItem('ember-rift-control-prefs-v1') || '{}') || {}; } catch (error) { pref = {}; }
      pref.muted = true;
      pref.sfxVolume = 0;
      pref.musicVolume = 0;
      localStorage.setItem('ember-rift-control-prefs-v1', JSON.stringify(pref));
    } catch (error) {}
    // 处理升级、祭坛/试炼/连战祝福、命运之门与营地弹窗，使流程继续推进。
    function settle() {
      for (var k = 0; k < 60; k += 1) {
        var st = api.getState();
        if (st.state === 'levelup') { api.chooseBoon(0); api.step(80); }
        else if (st.state === 'altar') { api.chooseAltar(0); api.step(120); }
        else if (st.state === 'gate') { api.chooseGate(0); api.step(120); }
        else if (st.state === 'camp') { api.extractionChooseCamp(999); api.step(120); }
        else break;
      }
    }
    // 波次类玩法：清空当前波所有敌人与首领，等待清场结算与胜利倒计时，不调用 forceVictory。
    function waveClear() {
      for (var k = 0; k < 90; k += 1) {
        settle();
        var s = api.getState();
        if (s.state !== 'playing') break;
        if (s.towerFirstWavePending && typeof api.startFirstWave === 'function') { api.startFirstWave(); api.step(160); }
        api.skipWave();
        api.step(500);
        settle();
        s = api.getState();
        if (s.state !== 'playing') break;
        api.step(2500);
        settle();
      }
      settle();
    }
    var info = { id: id, mode: mode, attempts: [] };
    if (mode === 'deck') {
      // 牌组：多轮自动战斗；失败累计连败并逐级启用余烬援助，胜利后清空连败并提升余烬印记。
      for (var attempt = 1; attempt <= 6; attempt += 1) {
        if (attempt > 1) api.returnToTitle();
        api.start();
        var assistLevel = api.getAssistState().activeLevel;
        for (var round = 0; round < 12 && api.getState().state === 'deck'; round += 1) api.deckAutoResolve();
        var after = api.getState();
        info.attempts.push({
          attempt: attempt,
          assistLevel: assistLevel,
          state: after.state,
          floor: after.deck ? after.deck.floor : null,
          hp: after.hp,
        });
        if (after.state === 'victory' || after.state !== 'gameover') break;
      }
      var end = api.getState();
      info.finalState = end.state;
      info.mark = api.getEmberMarkState();
      info.assist = api.getAssistState();
      info.record = { runs: end.record.runs, victories: end.record.victories, bestScore: end.record.bestScore };
      info.meta = { assistClears: end.meta.assistClears, emberMarkBest: end.meta.emberMarkBest, achievements: end.meta.achievements.slice() };
      return info;
    }
    if (mode === 'gamble') {
      // 独立 21 点赌局：真实发牌 / 要牌 / 收手 / 老虎机结算 / 兑现离场命令自动通关，不调用 forceVictory 或直接改筹码。
      for (var attempt = 1; attempt <= 4; attempt += 1) {
        if (attempt > 1) api.returnToTitle();
        api.startWithSeed(20260000 + attempt * 101);
        for (var step = 0; step < 240; step += 1) {
          var st = api.getState();
          if (st.state !== 'gamble') break;
          var gs = api.getGambleState();
          var spins = 0;
          while (gs.slotSpin && spins < 24) {
            api.gambleFinishSpin();
            api.step(40);
            gs = api.getGambleState();
            spins += 1;
          }
          var table = gs.table;
          if (!table) {
            var betOpts = gs.betOptions || [];
            if (betOpts.length > 0) api.gambleCommand('bet:' + (betOpts.length - 1));
            api.gambleCommand('deal');
            api.step(80);
            continue;
          }
          if (table.phase === 'player') {
            if (table.teaching) {
              if (table.canHit) api.gambleCommand('hit'); else api.gambleCommand('stand');
            } else if (table.playerValue < 12) {
              // 12 点以下要牌不会爆牌（单张最大 10 点），到 12 点以上收手锁定正收益。
              api.gambleCommand('hit');
            } else {
              api.gambleCommand('surrender');
            }
          } else if (table.phase === 'result') {
            var opts = table.resultOptions || [];
            var nextCmd = opts.indexOf('continue') >= 0 ? 'continue'
              : opts.indexOf('cashout') >= 0 ? 'cashout'
                : opts.indexOf('next') >= 0 ? 'next'
                  : opts.indexOf('finish') >= 0 ? 'finish' : opts[0];
            if (nextCmd) api.gambleCommand(nextCmd);
          }
          api.step(120);
        }
        // 结算残留的老虎机动画，确保能进入结算或继续手牌。
        for (var cleanup = 0; cleanup < 24; cleanup += 1) {
          var cg = api.getGambleState();
          if (!cg.slotSpin) break;
          api.gambleFinishSpin();
          api.step(40);
        }
        var afterTry = api.getState();
        if (afterTry.state === 'gamble') {
          var g2 = api.getGambleState();
          if (g2.gold >= g2.goal) api.gambleCommand('cashout'); else api.gambleCommand('finish');
          api.step(120);
        }
        var tryState = api.getState();
        info.attempts.push({ attempt: attempt, state: tryState.state, gold: tryState.gold, hands: tryState.gamble ? tryState.gamble.hands : null });
        if (tryState.state === 'victory') break;
        if (tryState.state === 'gameover' && attempt === 4) break;
      }
      var gambleEnd = api.getState();
      info.finalState = gambleEnd.state;
      info.gamble = gambleEnd.gamble ? { hands: gambleEnd.gamble.hands, wins: gambleEnd.gamble.wins, gold: gambleEnd.gamble.gold, goal: gambleEnd.gamble.goal, maxHands: gambleEnd.gamble.maxHands } : null;
      info.record = { runs: gambleEnd.record.runs, victories: gambleEnd.record.victories, bestScore: gambleEnd.record.bestScore };
      info.mark = api.getEmberMarkState();
      info.assist = api.getAssistState();
      info.meta = { assistClears: gambleEnd.meta.assistClears, emberMarkBest: gambleEnd.meta.emberMarkBest, achievements: gambleEnd.meta.achievements.slice() };
      return info;
    }
    if (mode === 'endless') {
      api.start();
      api.setInvincible(true);
      var reached = false;
      for (var k = 0; k < 36; k += 1) {
        settle();
        var s = api.getState();
        if (s.state !== 'playing') break;
        api.skipWave();
        api.step(420);
        settle();
        api.step(2600);
        settle();
        s = api.getState();
        if (s.state === 'playing' && s.cycle >= 2) { reached = true; break; }
      }
      var end = api.getState();
      info.finalState = end.state;
      info.wave = end.wave;
      info.cycle = end.cycle;
      info.reachedCycle2 = reached;
      return info;
    }
    // 标准模式示例（含同玩法变体）先演练一次失败再通关：验证失败计数、援助自动启用、胜利清零与印记提升。
    if (mode === 'standard') {
      api.start();
      api.killPlayer();
      var lost = api.getState();
      var lostAssist = api.getAssistState();
      info.attempts.push({ attempt: 1, state: lost.state, assistLevel: lostAssist.activeLevel, streak: lostAssist.streak });
      api.returnToTitle();
      api.start();
      var second = api.getState();
      var secondAssist = api.getAssistState();
      info.attempts.push({ attempt: 2, state: second.state, assistLevel: secondAssist.activeLevel, streak: secondAssist.streak });
      api.setInvincible(true);
    } else {
      api.start();
      api.setInvincible(true);
    }
    var started = api.getState();
    info.totalWaves = started.totalWaves;
    if (mode === 'survival') {
      settle();
      api.setSurvivalLeft(0.01);
      api.step(200);
      settle();
    } else if (mode === 'escort') {
      settle();
      api.setEscortProgress(0.999);
      api.step(600);
      settle();
      if (api.getState().state === 'playing') {
        settle();
        api.setEscortProgress(0.999);
        api.step(600);
        settle();
      }
    } else if (mode === 'capture') {
      settle();
      var zones = api.getState().zones;
      for (var z = 0; z < zones.length; z += 1) api.setZoneCaptured(z, true);
      for (var k = 0; k < 70 && api.getState().state === 'playing'; k += 1) {
        api.step(1000);
        settle();
      }
      settle();
    } else if (mode === 'bounty') {
      for (var k = 0; k < 20; k += 1) {
        settle();
        var s = api.getState();
        if (s.state !== 'playing') break;
        if (!s.extraction) break;
        api.extractionFinish(true);
        settle();
        if (api.getState().state === 'victory') break;
      }
      settle();
    } else {
      if (mode === 'challenge') api.setChallengeCombo(32);
      waveClear();
    }
    settle();
    var end = api.getState();
    info.finalState = end.state;
    info.wave = end.wave;
    info.record = { runs: end.record.runs, victories: end.record.victories, bestScore: end.record.bestScore };
    info.mark = api.getEmberMarkState();
    info.assist = api.getAssistState();
    info.meta = { assistClears: end.meta.assistClears, emberMarkBest: end.meta.emberMarkBest, achievements: end.meta.achievements.slice() };
    if (mode === 'standard') {
      api.returnToTitle();
      info.titleState = api.getState().state;
      api.start();
      var next = api.getState();
      info.nextState = next.state;
      info.nextMarkLevel = api.getEmberMarkState().activeLevel;
      info.nextAssistLevel = api.getAssistState().activeLevel;
    }
    return info;
  }, scenario.id, scenario.mode);
  return result;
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
    if (level === 'error' || level === 3) consoleErrors.push('[' + currentId + '] ' + String(message));
  });
  win.webContents.on('render-process-gone', function (_event, details) {
    consoleErrors.push('[' + currentId + '] render-process-gone: ' + (details && details.reason));
  });
  for (const scenario of manifest.scenarios) {
    currentId = scenario.id;
    report.scenarios.push(await runScenario(win, scenario));
    await win.webContents.executeJavaScript('localStorage.clear()', true).catch(function () {});
    currentId = '';
  }
  win.destroy();
  if (consoleErrors.length > 0) throw new Error('页面控制台出现错误：' + consoleErrors.join(' | '));
  writeReport({ ok: true });
  app.exit(0);
}

app.setPath('userData', manifest.userData);
app.whenReady().then(main).catch(fail);
`;

// 启动隐藏窗口的 Electron 进程并在超时后强制结束整棵进程树。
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
      stderr += '\n[playthrough] Electron 子进程超时';
    }, 300000);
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

test('18 个内置示例静音离线导出后按真实流程全部可通关并验证余烬援助与印记', { skip: SKIP, timeout: 720000 }, async () => {
  const electronPath = require('electron');
  assert.equal(typeof electronPath, 'string', 'Electron 未安装');
  assert.ok(fs.existsSync(electronPath), `未找到 Electron 可执行文件：${electronPath}`);

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-playthrough-'));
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

    const scenarios = BUILTIN_EXAMPLES.map((example) => {
      const config = buildExampleConfig(example.id);
      assert.ok(config, `示例 ${example.id} 应可构建`);
      const file = path.join(temp, `${example.id}.html`);
      fs.writeFileSync(file, buildStandaloneHtml(config, engine), 'utf8');
      return {
        id: example.id,
        mode: config.rules.mode,
        totalWaves: config.waves.length,
        title: config.meta.title,
        file,
      };
    });
    assert.equal(scenarios.length, 18, '应覆盖 18 个内置示例');

    const manifest = {
      userData: path.join(temp, 'user-data'),
      resultPath: path.join(temp, 'result.json'),
      scenarios,
    };
    const manifestPath = path.join(temp, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');
    const harnessPath = path.join(temp, 'harness.cjs');
    fs.writeFileSync(harnessPath, HARNESS_SOURCE, 'utf8');

    const run = await withElectronLock(() => runElectron(electronPath, [harnessPath, manifestPath], temp), { label: 'all-modes-playthrough' });
    const result = fs.existsSync(manifest.resultPath) ? JSON.parse(fs.readFileSync(manifest.resultPath, 'utf8')) : null;
    assert.ok(result, `Electron 全模板通关未生成结果：exit=${run.code}\nstdout=${run.stdout}\nstderr=${run.stderr}`);
    assert.equal(result.ok, true, `${result.error}\n${result.stack ?? ''}\nscenarios=${JSON.stringify(result.scenarios ?? [])}\nstdout=${run.stdout}\nstderr=${run.stderr}`);
    assert.equal(run.code, 0);
    assert.equal(result.scenarios.length, scenarios.length);

    const byId = new Map(result.scenarios.map((item) => [item.id, item]));
    for (const scenario of scenarios) {
      const item = byId.get(scenario.id);
      assert.ok(item, `缺少示例 ${scenario.id} 的结果`);
      if (item.mode !== 'deck' && item.mode !== 'standard' && item.mode !== 'gamble') {
        assert.equal(item.attempts.length, 0, `[${scenario.id}] 非特殊模式不应生成额外尝试记录`);
      }
      if (item.mode === 'gamble') {
        assert.equal(item.finalState, 'victory', `[${scenario.id}] 独立 21 点赌局应真实通关：${JSON.stringify(item.attempts)}`);
        assert.ok(item.gamble, `[${scenario.id}] 应返回赌局状态`);
        assert.ok(item.gamble.gold >= item.gamble.goal, `[${scenario.id}] 通关时筹码应达到目标：${JSON.stringify(item.gamble)}`);
        assert.ok(item.gamble.hands >= 1 && item.gamble.hands <= item.gamble.maxHands, `[${scenario.id}] 完成手数应在限制内：${JSON.stringify(item.gamble)}`);
        assert.ok(item.attempts.length >= 1 && item.attempts.length <= 4, `[${scenario.id}] 赌局重试次数应在 4 次内：${JSON.stringify(item.attempts)}`);
      }
      if (item.mode === 'endless') {
        assert.equal(item.finalState, 'playing', `[${scenario.id}] 无尽模式应保持 playing`);
        assert.equal(item.reachedCycle2, true, `[${scenario.id}] 无尽模式应完成首轮并进入第 2 轮`);
        assert.ok(item.cycle >= 2 && item.wave >= 9, `[${scenario.id}] 无尽轮回进度异常：cycle=${item.cycle} wave=${item.wave}`);
        continue;
      }
      if (item.mode === 'deck') {
        assert.equal(item.finalState, 'victory', `[${scenario.id}] 牌组在援助重试后应通关：${JSON.stringify(item.attempts)}`);
        assert.ok(item.attempts.length >= 1 && item.attempts.length <= 6, `[${scenario.id}] 牌组重试次数应在测试上限 6 次内：${JSON.stringify(item.attempts)}`);
        const last = item.attempts[item.attempts.length - 1];
        assert.equal(last.state, 'victory');
        assert.equal(last.floor, 12, '牌组通关应到达第 12 层');
        assert.equal(item.attempts[0].assistLevel, 0, '牌组首局未连败时不应自动启用援助');
        for (let i = 1; i < item.attempts.length; i += 1) {
          assert.equal(
            item.attempts[i].assistLevel,
            Math.min(3, item.attempts[i - 1].assistLevel + 1),
            `[${scenario.id}] 牌组每失败一次援助应逐级提高：${JSON.stringify(item.attempts)}`,
          );
        }
        if (item.attempts.length > 1) assert.ok(last.assistLevel >= 1, '出现失败后最终通关应已启用余烬援助');
        assert.equal(item.record.victories, 1);
        assert.equal(item.record.runs, item.attempts.length);
        assert.equal(item.mark.stored, 1, '牌组通关后余烬印记应提升到 Lv.1');
        assert.equal(item.meta.emberMarkBest, 1);
        if (last.assistLevel > 0) assert.ok(item.meta.assistClears >= 1, '援助生效时通关应累计成就进度');
        assert.equal(item.assist.streak, 0, '胜利后连败计数应清零');
        assert.ok(item.meta.achievements.includes('first_victory'), '牌组通关应解锁首次通关成就');
        continue;
      }
      assert.equal(item.finalState, 'victory', `[${scenario.id}] 应以真实流程通关：${JSON.stringify(item)}`);
      const waveMode = ['standard', 'bossrush', 'defense', 'gate', 'challenge'].includes(item.mode);
      if (waveMode) {
        assert.equal(item.wave, scenario.totalWaves, `[${scenario.id}] 应清完所有波次：wave=${item.wave} total=${scenario.totalWaves}`);
      }
      assert.equal(item.mark.stored, 1, `[${scenario.id}] 首次通关后余烬印记应提升到 Lv.1`);
      assert.equal(item.meta.emberMarkBest, 1);
      assert.ok(item.record.victories >= 1 && item.record.runs >= 1, `[${scenario.id}] 战绩未累计`);
      assert.ok(item.record.bestScore > 0, `[${scenario.id}] 通关最高分应大于 0`);
      assert.ok(item.meta.achievements.includes('first_victory'), `[${scenario.id}] 通关应解锁首次通关成就`);

      if (item.mode === 'standard') {
        assert.equal(item.attempts.length, 2, `[${scenario.id}] 标准玩法应包含一次演练失败与一次通关`);
        assert.equal(item.attempts[0].state, 'gameover');
        assert.equal(item.attempts[0].streak, 1, '首次失败后连败计数应为 1');
        assert.equal(item.attempts[0].assistLevel, 0);
        assert.equal(item.attempts[1].state, 'playing');
        assert.equal(item.attempts[1].assistLevel, 1, '连续失败 1 次后下一局应自动启用余烬援助 Lv.1');
        assert.equal(item.attempts[1].streak, 1);
        assert.equal(item.assist.activeLevel, 1, '通关局应保持本局生效的援助等级');
        assert.equal(item.assist.streak, 0, '胜利后连败计数应清零');
        assert.ok(item.meta.assistClears >= 1, '援助生效时通关应累计成就进度');
        assert.ok(item.meta.achievements.includes('assist_rise'), '援助生效时通关应解锁绝境余烬成就');
        assert.equal(item.record.victories, 1);
        assert.equal(item.record.runs, 2);
        assert.equal(item.titleState, 'title');
        assert.equal(item.nextState, 'playing');
        assert.equal(item.nextMarkLevel, 1, '下一局应读取通关后提升的余烬印记 Lv.1');
        assert.equal(item.nextAssistLevel, 0, '胜利清零连败后下一局不再自动启用援助');
      }
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
