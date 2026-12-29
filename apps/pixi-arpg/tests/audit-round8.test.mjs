// 第八轮对抗性审计修复回归测试：覆盖规则校验范围与取整、首领遭遇判定范围、教练与导出动态口径、存储结果透传，以及双王/预告/阶段/播报/文案接线防回归。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { validateGameConfig } from '../src/game/validate.ts';
import { isPacingEliteWave } from '../src/game/pacing.ts';
import { drawBoons } from '../src/game/progression.ts';
import { createRng } from '../src/game/rng.ts';
import { eliteAffixEffectiveMax } from '../src/game/affixes.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { coachTipsForConfig } from '../src/game/coach.ts';

// 每个测试前清空伪 localStorage 与 appStorage 内存兜底，并允许按需让指定键的写入失败。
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
    localBacking.delete(String(key));
  },
};
globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');
const { appStorage } = await import('../src/game/prefs.ts');

beforeEach(() => {
  localBacking.clear();
  for (const key of appStorage.keys()) appStorage.removeItem(key);
  failWhen = null;
});

// 读取指定文件内容，用于运行期接线防回归断言。
const testsDir = path.dirname(fileURLToPath(import.meta.url));
function source(relative) {
  return fs.readFileSync(path.resolve(testsDir, '..', relative), 'utf8');
}

// 截取单个类方法完整方法体，避免固定长度截断或跨方法误匹配。
function method(body, signature) {
  const start = body.indexOf(signature);
  if (start < 0) return '';
  const next = body.indexOf('\n  private ', start + signature.length);
  return body.slice(start, next < 0 ? undefined : next);
}

// 按标识读取教练提示文本。
function coachText(config, id) {
  const tip = coachTipsForConfig(config).find((item) => item.id === id);
  assert.ok(tip, `缺少教练提示 ${id}`);
  return tip.text;
}

// 生成导出说明 HTML 文本。
function guideHtml(templateId, mutate) {
  const config = buildGameFromTemplate(templateId, { id: `r8-guide-${templateId}`, title: `第八轮导出-${templateId}` });
  mutate?.(config);
  return buildStandaloneHtml(config, '/*engine*/');
}

test('规则校验范围与取整：双王遭遇仅连战校验、精英波小数取整、类别和按有效上限判断', () => {
  // 非 bossrush 玩法开启双王副本不再提示遭遇组合数与波次数不匹配。
  for (const mode of ['standard', 'gamble', 'defense']) {
    const config = createDefaultGameConfig();
    config.rules.mode = mode;
    config.rules.twinBoss.enabled = true;
    config.rules.twinBoss.encounters = 4;
    const issues = validateGameConfig(config);
    assert.ok(
      !issues.some((issue) => issue.message.includes('编排波次数') || issue.message.includes('首领波次数') || issue.message.includes('循环复用最后一组遭遇')),
      `${mode} 玩法不应校验连战遭遇表`,
    );
  }
  // 首领连战仅按含首领条目的波次比较，遭遇数先按遭遇表上限钳制。
  const rush = createDefaultGameConfig();
  rush.rules.mode = 'bossrush';
  rush.rules.bossRush.enabled = true;
  rush.rules.twinBoss.enabled = true;
  rush.waves = rush.waves.slice(0, 2).map((wave) => ({ ...wave, entries: [{ type: 'boss-golem', elite: false, at: 1 }] }));
  rush.rules.twinBoss.encounters = 3;
  const more = validateGameConfig(rush);
  assert.ok(more.some((issue) => issue.severity === 'warn' && issue.message.includes('多于首领波次数（2）')));
  rush.rules.twinBoss.encounters = 2;
  assert.ok(!validateGameConfig(rush).some((issue) => issue.message.includes('双王遭遇组合数')));
  // 遭遇表最多 6 组：设为 6 且只有 2 个首领波时提示上限钳制后的 6 组而非原始 12 组。
  rush.rules.twinBoss.encounters = 12;
  assert.ok(validateGameConfig(rush).some((issue) => issue.message.includes('双王遭遇组合数（6）')));

  // 精英波与小数首领波取整一致：eliteWaves 中的小数条目也参与 Math.round 比较。
  const pacing = createDefaultGameConfig().rules.pacing;
  pacing.eliteWaves = [4.4];
  assert.equal(isPacingEliteWave(4.2, pacing), true);
  assert.equal(isPacingEliteWave(4.2, { ...pacing, eliteWaves: [4.6] }), false);

  // 精英狂欢类别和校验复用有效上限并按取整后的上限求和，合法小数配置不再误报。
  const ec = createDefaultGameConfig();
  ec.rules.mode = 'standard';
  ec.rules.eliteCarnival.enabled = true;
  Object.assign(ec.rules.eliteCarnival, { affixMaxCount: 4.2, offenseMax: 1.6, defenseMax: 1.2, controlMax: 1.2 });
  assert.equal(eliteAffixEffectiveMax(ec.rules), 4);
  assert.ok(!validateGameConfig(ec).some((issue) => issue.message.includes('最多只能携带')));
});

test('首领伤害恩赐按玩法来源判定：波次条目仅对波次驱动玩法生效，猎场主时间点与据点门槛生效', () => {
  const isBossDamage = (boon) => boon.effect.kind === 'stat' && boon.effect.key === 'bossDamage';
  const makeConfig = (mode) => {
    const config = createDefaultGameConfig();
    config.rules.mode = mode;
    config.waves = config.waves.map((wave) => ({
      ...wave,
      entries: wave.entries.filter((entry) => !entry.type.startsWith('boss-')),
    }));
    return config;
  };
  const drawn = (config) => drawBoons(createRng(20261229), config, {}, config.boons.length).some(isBossDamage);
  const addBossWave = (config) => {
    config.waves[0].entries.push({ ...config.waves[0].entries[0], type: 'boss-golem', elite: false });
  };

  // 守护核心：不再无条件视为有首领，按波次是否确有 boss- 条目判断。
  const defense = makeConfig('defense');
  defense.rules.tower.enabled = false;
  assert.equal(drawn(defense), false, '无首领波次的守护核心不应保留首领伤害恩赐');
  addBossWave(defense);
  assert.equal(drawn(defense), true, '含首领波次的守护核心应保留首领伤害恩赐');

  // 占领据点：即使波次编排残留 boss- 条目，也要按据点规则组的首领门槛判断。
  const capture = makeConfig('capture');
  addBossWave(capture);
  capture.rules.captureScore.enabled = true;
  capture.rules.captureZones = 1;
  capture.rules.captureScore.bossAtCaptures = 2;
  assert.equal(drawn(capture), false, '未达占点门槛时不应因波次条目保留首领伤害恩赐');
  capture.rules.captureScore.bossAtCaptures = 1;
  assert.equal(drawn(capture), true, '达到占点门槛后应保留首领伤害恩赐');

  // 搜打撤：houndmasterAt=1 时猎场主不会登场，不应视为有首领遭遇。
  const bounty = makeConfig('bounty');
  addBossWave(bounty);
  bounty.rules.extraction.enabled = true;
  bounty.rules.extraction.houndmasterAt = 1;
  assert.equal(drawn(bounty), false, 'houndmasterAt=1 时不应视为有首领');
  bounty.rules.extraction.houndmasterAt = 0.5;
  assert.equal(drawn(bounty), true, 'houndmasterAt<1 时应保留首领伤害恩赐');

  // 无尽：关闭轮换首领且波次无首领条目时过滤，开启后保留。
  const endless = makeConfig('endless');
  endless.rules.endlessBossEnabled = false;
  assert.equal(drawn(endless), false);
  endless.rules.endlessBossEnabled = true;
  assert.equal(drawn(endless), true);
});

test('教练与导出动态口径：塔防核心回复/提前开波/预告、连杀零值、精英条件与旧赌坊回退', () => {
  const tower = createDefaultGameConfig();
  tower.rules.mode = 'defense';
  tower.rules.tower.enabled = true;
  tower.rules.tower.path = 'lane';
  tower.rules.tower.previewEnabled = false;
  tower.rules.tower.earlyCallBonus = 0;
  tower.rules.tower.coreHealOnClearPct = 0.05;
  tower.rules.siege.enabled = false;
  tower.rules.pacing.enabled = false;
  assert.ok(coachText(tower, 'tower-2').includes('清波回复核心 5% 生命'));
  assert.ok(!coachText(tower, 'tower-4').includes('提前开波'));
  tower.rules.pacing.enabled = true;
  tower.rules.pacing.earlyCallEnabled = true;
  tower.rules.pacing.earlyCallBonus = 0.3;
  tower.rules.pacing.previewEnabled = true;
  assert.ok(coachText(tower, 'tower-4').includes('提前开波'));
  assert.ok(coachText(tower, 'tower-4').includes('预告'));

  // 攻城提示使用运行期塔名，并补充核心清波回复。
  const siege = buildGameFromTemplate('siege', { id: 'r8-siege', title: '攻城提示' });
  siege.rules.tower.coreHealOnClearPct = 0.06;
  assert.ok(coachText(siege, 'siege-3').includes('毒雾塔'));
  assert.ok(coachText(siege, 'siege-4').includes('清波回复核心'));

  // 连杀档位：tp=0 不承诺余烬风暴，拾取与移速分开表述，全部为零时使用中性文案。
  const horde = createDefaultGameConfig();
  horde.rules.mode = 'standard';
  horde.rules.killRush.enabled = true;
  horde.rules.curseTrial.enabled = false;
  horde.rules.eliteCarnival.enabled = false;
  Object.assign(horde.rules.killRush, {
    tier5PickupPct: 0.1,
    tier5MovePct: 0,
    tier10ShockwavePct: 0,
    tier15ResetDash: false,
    tier15GoldRain: 0,
    tier15StormChance: 0.5,
    tier15StormPct: 0,
  });
  const horde2 = coachText(horde, 'horde-2');
  assert.ok(horde2.includes('拾取范围提升') && !horde2.includes('移速提升') && !horde2.includes('余烬风暴'));
  const horde4 = coachText(horde, 'horde-4');
  assert.ok(!horde4.includes('余烬风暴') && horde4.includes('达到最高档位'));

  // 精英狂欢：slayerHealPct=0 不写回复生命；minWaveFor3=1 时区间为 2–4 条；总波数不足 minWaveFor3 时上限按 2 封顶。
  const elite = createDefaultGameConfig();
  elite.rules.mode = 'standard';
  elite.rules.killRush.enabled = false;
  elite.rules.curseTrial.enabled = false;
  elite.rules.eliteCarnival.enabled = true;
  Object.assign(elite.rules.eliteCarnival, {
    affixMaxCount: 4,
    offenseMax: 4,
    defenseMax: 4,
    controlMax: 4,
    minWaveFor3: 1,
    slayerEnabled: true,
    slayerHealPct: 0,
  });
  const elite1 = coachText(elite, 'elitecarnival-1');
  assert.ok(elite1.includes('2–4 条') && elite1.includes('刷新技能') && !elite1.includes('回复生命'));
  assert.ok(buildStandaloneHtml(elite, '/*engine*/').includes('常规精英至多携带 4 条词缀（2–4 条'));
  const early = createDefaultGameConfig();
  early.rules.mode = 'standard';
  early.rules.killRush.enabled = false;
  early.rules.curseTrial.enabled = false;
  early.rules.eliteCarnival.enabled = true;
  Object.assign(early.rules.eliteCarnival, { affixMaxCount: 4, offenseMax: 4, defenseMax: 4, controlMax: 4, minWaveFor3: 10 });
  early.waves = early.waves.slice(0, 3);
  assert.ok(coachText(early, 'elitecarnival-1').includes('1–2 条'));
  const earlyHtml = buildStandaloneHtml(early, '/*engine*/');
  assert.ok(earlyHtml.includes('常规精英至多携带 2 条词缀（1–2 条'));
  assert.ok(!earlyHtml.includes('至多携带 4 条词缀（1–2 条'));

  // 旧版赌坊关闭规则组后退化普通波次，开启节奏规则组时仍回退通用词波次引导。
  const legacy = createDefaultGameConfig();
  legacy.rules.mode = 'gamble';
  legacy.rules.gamble.enabled = false;
  legacy.rules.pacing.enabled = true;
  assert.equal(coachTipsForConfig(legacy)[0]?.id, 'standard-1');
});

test('导出文案与 HUD：塔名统一、攻城终局双王简版不回血、连杀零值中性、塔防核心回复与紧凑目标白名单', () => {
  const siegeHtml = guideHtml('siege');
  assert.ok(siegeHtml.includes('毒雾塔') && siegeHtml.includes('雷电塔'));
  assert.ok(!siegeHtml.includes('剧毒塔') && !siegeHtml.includes('雷霆塔'));
  assert.ok(siegeHtml.includes('一方倒下后另一方不回复生命、不继承招式，继续沿路径进攻至核心。'));
  assert.ok(!siegeHtml.includes('狂暴回复并继续进攻'));
  const siegeHeal = guideHtml('siege', (config) => {
    config.rules.tower.coreHealOnClearPct = 0.05;
  });
  assert.ok(siegeHeal.includes('清波回复核心 5% 生命'));

  const zeroHtml = guideHtml('horde', (config) => {
    const kr = config.rules.killRush;
    kr.tier5PickupPct = 0;
    kr.tier5MovePct = 0;
    kr.tier10ShockwavePct = 0;
    kr.tier15ResetDash = false;
    kr.tier15GoldRain = 0;
    kr.tier15StormChance = 0;
  });
  assert.ok(zeroHtml.includes('无额外档位奖励'));
  assert.ok(zeroHtml.includes('达到最高档位'));
  assert.ok(!zeroHtml.includes('连杀档位奖励生效'));
  assert.ok(!zeroHtml.includes('触发最高档位奖励'));

  const ui = source('src/game/ui.ts');
  assert.ok(ui.includes('if (state.objectiveCompact || bossMode ==='));
  const modes = source('src/game/modes.ts');
  assert.ok(!modes.includes('力量、生机与血誓诅咒任你挑选'));
});

test('存储第八轮：内存兜底重复条目必须真实写回、作品索引更新时间戳失败透传', () => {
  const d = buildGameFromTemplate('standard', { id: 'r8-store-d', title: '存储丁' });
  const e = buildGameFromTemplate('standard', { id: 'r8-store-e', title: '存储戊' });
  const f = buildGameFromTemplate('standard', { id: 'r8-store-f', title: '存储己' });
  storage.saveDraftConfig(d);
  failWhen = (key) => key.includes('history');
  const failedA = storage.saveDraftConfigDetailed(e);
  assert.equal(failedA.saved, true);
  assert.equal(failedA.historyRecorded, false);
  // 再次保存切回丁，随后保存己时“丁”成为内存兜底中的重复条目；强制历史写入以绕过冷却命中重复分支。
  storage.saveDraftConfig(d);
  const failedB = storage.saveDraftConfigDetailed(f, { forceHistory: true });
  failWhen = null;
  assert.equal(failedB.saved, true);
  assert.equal(failedB.historyRecorded, false, '仅内存兜底的重复条目不能被当作已落盘');

  // 作品草稿：草稿与历史写入成功但作品索引更新时间戳失败时透传 recordUpdated=false。
  const record = storage.createProjectRecord('standard');
  const p1 = buildGameFromTemplate('standard', { id: record.id, title: '作品一' });
  const p2 = buildGameFromTemplate('standard', { id: record.id, title: '作品二' });
  storage.saveProjectDraft(record.id, p1);
  failWhen = (key) => key === storage.PROJECT_INDEX_KEY;
  const outcome = storage.saveProjectDraftDetailed(record.id, p2);
  failWhen = null;
  assert.equal(outcome.saved, true);
  assert.equal(outcome.historyRecorded, true);
  assert.equal(outcome.recordUpdated, false);
});

test('第八轮运行期接线：预告选择、双王配对与清队列、落雷择优、播报保留、阶段保护、清波回血与默认分支文案', () => {
  const game = source('src/game/game.ts');
  const ui = source('src/game/ui.ts');
  const ruleMeta = source('src/game/rule-meta.ts');
  const progression = source('src/game/progression.ts');
  const pacing = source('src/game/pacing.ts');
  const storageSource = source('src/game/storage.ts');
  const coach = source('src/game/coach.ts');
  const exporter = source('src/game/html-export.ts');
  const editor = source('src/editor/editor.ts');

  // 塔防休整期预告仅在真正选中塔或建塔点时让位给操作提示，默认提示不再永久吞掉预告。
  const hud = method(game, 'private buildHudState(');
  assert.ok(hud.includes('const towerSelecting = this.isTowerMode() && (this.selectedDefenseTower() !== null || this.towerSelectedSpot >= 0);'));
  assert.ok(hud.includes('const wavePreview = towerSelecting ? undefined : towerPreviewText;'));
  assert.ok(!hud.includes('this.towerSelectionHint() ? undefined'));
  // 塔防操作提示三类文本精简：默认简称、空位/重建与存活塔提示在 330px 内保留核心操作信息。
  const hints = method(game, 'private towerSelectionHint(');
  assert.ok(hints.includes("const kindShort: Record<string, string> = { arrow: '箭', rapid: '速', cannon: '炮', frost: '冰', poison: '毒', thunder: '雷' };"));
  assert.ok(hints.includes('建塔：点空位选塔种 · ${kinds}'));
  assert.ok(hints.includes('数字切塔种 · Esc 取消'));
  assert.ok(hints.includes('T 索敌：${TOWER_TARGET_LABELS[tower.targetMode]}'));
  assert.ok(hints.includes('血${Math.max(0, Math.min(100, Math.round((tower.hp / tower.maxHp) * 100)))}%'));
  assert.ok(!hints.includes('→ 选塔种 → 再点确认'));
  assert.ok(!hints.includes('· 塔血 '));

  // 双王非连战按出场时间配对首领；首次生成时精确移除第二位原始首领条目，避免残余数多 1 且不误删追加首领。
  const rawBosses = method(game, 'private twinRawBossEntries(');
  assert.ok(rawBosses.includes('.sort((a, b) => Math.max(0, a.at) - Math.max(0, b.at))'));
  const spawnTwin = method(game, 'private spawnTwinEncounter(');
  assert.ok(spawnTwin.includes('const kinds = pairOverride'));
  assert.ok(spawnTwin.includes('this.twinRawBossEntries().map((entry) => bossKindOf(entry.type) as BossKind)'));
  assert.ok(spawnTwin.includes('first = kinds[0];'));
  const waveUpdate = method(game, 'private updateWave(');
  assert.ok(waveUpdate.includes('const rawTwinEntries = rules.mode === \'bossrush\' ? [] : this.twinRawBossEntries();'));
  assert.ok(waveUpdate.includes('const isTwinFirstRawBoss = firstRawBoss !== undefined'));
  assert.ok(waveUpdate.includes('const twinPair = this.isTwinBossActive()'));
  assert.ok(waveUpdate.includes('let pairedIndex = -1;'));
  assert.ok(waveUpdate.includes('bossKindOf(item.type) === secondKind'));
  assert.ok(waveUpdate.includes('this.spawnTwinEncounter(pairOverride);'));
  assert.ok(waveUpdate.includes('this.spawnQueue.splice(pairedIndex, 1);'));
  assert.ok(waveUpdate.includes('alive += 2;'));
  assert.ok(!waveUpdate.includes('this.waveTotal = Math.max(0, this.waveTotal - 1);'));

  // 落雷对首领循环同步收紧 best，双王同场时选择最近首领。
  const thunder = method(game, 'private triggerThunderStrike(');
  const bossLoop = thunder.slice(thunder.indexOf('for (const b of this.activeBosses())'), thunder.indexOf('for (const b of this.activeBosses())') + 320);
  assert.ok(bossLoop.includes('best = d;'));

  // 双王陨落播报保留，不被通用「首领已陨落」或连战播报覆盖。
  const killBoss = method(game, 'private killBoss(');
  assert.ok(killBoss.includes('let twinFallenAnnounced = false;'));
  assert.ok((killBoss.match(/twinFallenAnnounced = true;/g) ?? []).length >= 2);
  assert.ok(killBoss.includes('if (!twinFallenAnnounced) {\n          this.ui.showAnnounce(\n            `第 ${this.bossRushStreak} 连胜 · 首领已陨落`'));
  assert.ok(killBoss.includes('} else if (!twinFallenAnnounced) {\n      this.ui.showAnnounce(\'首领已陨落\''));

  // 塔防首领阶段保护与单帧单阶，与通用首领阶段逻辑一致。
  const laneBoss = method(game, 'private updateLaneBoss(');
  assert.ok(laneBoss.includes("legacy && boss.action !== 'phase' && boss.phase === 1 && ratio <= 0.5"));
  assert.ok(laneBoss.includes("legacy && boss.action !== 'phase' && boss.phase === 2 && ratio <= 0.25"));
  assert.ok(laneBoss.includes('const targetPhase = Math.min(1 + evaluation.triggered, boss.phase + 1);'));
  assert.ok(laneBoss.includes("if (boss.action !== 'phase' && targetPhase > boss.phase)"));

  // 塔防清波回复：节奏 clearHealPct 只叠加核心回复，不再额外回复主角生命。
  const clearIdx = game.indexOf('const pacingReward = activePacingRules(rules);');
  const clearSection = game.slice(clearIdx, clearIdx + 1200);
  assert.ok(clearSection.includes('if (!this.isTowerMode()) {\n          const clearHeal = waveClearHeal(this.stats.maxHp, pacingReward);'));
  assert.ok(clearSection.includes('塔防模式下节奏清波回血只按下方的核心回复口径叠加 clearHealPct'));

  // HUD 默认分支：关键数值与机制前置、主题与事件后置；紧凑目标按是否继承取词并省略事件避免超宽。
  const objective = method(game, 'private buildObjective(');
  assert.ok(objective.includes("const twinEnrageLabel = rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';"));
  assert.ok(objective.includes('objectiveSub: `残余 ${remaining}${nextBoss > 0 ? ` · 首领 @${nextBoss}` : \'\'}${mechLine} · ${waveTheme(this.config, Math.max(1, this.wave))}${eventName ? ` · ${eventName}` : \'\'}`'));
  assert.ok(objective.includes('objectiveCompact: `第${this.wave}/${this.totalWaves()}波·余${remaining}${compactEventText}${compactTwinText}`'));
  assert.ok(objective.includes('objectiveCompact: `第${this.wave}/${this.totalWaves()}波·核心${Math.round(ratio * 100)}%·塔${aliveTowers}${partnerText}`'));
  assert.ok(!objective.includes('· 伙伴 ${partnerPct}%'));

  // 落雷/阶段/清波之外：连杀零值文案中性、默认分支旧主题前置写法已移除。
  assert.ok(game.includes(": '无额外档位奖励'"));
  assert.ok(!game.includes("'连杀档位奖励生效'"));

  // 规则校验、首领判定、精英波与精英词缀有效上限。
  assert.ok(ruleMeta.includes('if (r.mode !== \'bossrush\') return null;'));
  assert.ok(ruleMeta.includes('const effective = eliteAffixEffectiveMax(r);'));
  assert.ok(!ruleMeta.includes('r.eliteCarnival.offenseMax + r.eliteCarnival.defenseMax + r.eliteCarnival.controlMax < r.eliteCarnival.affixMaxCount'));
  assert.ok(progression.includes('const waveDrivenBoss ='));
  assert.ok(progression.includes('rules.extraction.houndmasterAt < 1'));
  assert.ok(progression.includes('Math.round(rules.captureZones) >= Math.max(1, Math.round(rules.captureScore.bossAtCaptures))'));
  assert.ok(pacing.includes('return rules.eliteWaves.some((item) => Math.round(item) === rounded);'));
  // 存储：已到期条目冷却、持久化重复判定、作品索引结果透传与恢复预记录/回滚接口。
  assert.ok(storageSource.includes('const newestPast = existing.find((entry) => entry.at <= now);'));
  assert.ok(storageSource.includes('if (persistedHistoryHas(historyKey, serialized)) {'));
  assert.ok(storageSource.includes('recordUpdated = touchProjectRecord(projectId).ok;'));
  assert.ok(storageSource.includes('export function recordDraftSnapshotToHistory('));
  assert.ok(storageSource.includes('export function rollbackHistoryMemory('));

  // 教练/导出/编辑器：动态文案与恢复流程接线。
  assert.ok(coach.includes('const earlyRate = tw.earlyCallBonus > 0 ? tw.earlyCallBonus'));
  assert.ok(coach.includes('const stormOn = kr.tier15StormChance > 0 && kr.tier15StormPct > 0;'));
  assert.ok(coach.includes('const earlyOnly = config.waves.length > 0 && config.waves.length < ec.minWaveFor3;'));
  assert.ok(coach.includes("if (isRuleGroupActive(rules, 'pacing') || isRuleGroupActive(rules, 'lootRules')) return standardTips(config);"));
  assert.ok(exporter.includes("poison: '毒雾塔', thunder: '雷电塔'"));
  assert.ok(exporter.includes('一方倒下后另一方不回复生命、不继承招式，继续沿路径进攻至核心。'));
  assert.ok(exporter.includes('常规精英至多携带 ${runMax} 条词缀'));
  assert.ok(editor.includes("poison: '毒雾塔',"));
  assert.ok(editor.includes('this.modeTipEl = el(\'p\', \'lc-mode-tip\', this.modeRuleTip());'));
  assert.ok(editor.includes('private refreshModeTip(): void {'));
  assert.ok(editor.includes('this.refreshModeTip();'));
  assert.ok(editor.includes('private modeDescription(current: { description: string }): string {'));
  assert.ok(editor.includes('const curseGateOn = rules.gateCurseEnabled && (!rules.gateDraft.enabled || rules.gateDraft.curseGateChance > 0);'));
  assert.ok(editor.includes('const regen = Math.max(0, rules.coreRegen);'));
  assert.ok(editor.includes('const regenPct = Math.round(regen * 1000) / 10;'));
  assert.ok(editor.includes('(isRuleGroupActive(rules, \'pacing\') && rules.pacing.previewEnabled)'));
  assert.ok(editor.includes('const outcome = this.persistDraftOutcome(this.config);'));
  assert.ok(editor.includes("rollbackHistoryMemory(this.projectId);"));
  const restore = method(editor, 'private restoreHistory(');
  assert.ok(restore.indexOf('recordDraftSnapshotToHistory(this.config, this.projectId)') < restore.indexOf('this.replaceConfig(normalizeGameConfig(entry.config'));
  const recovery = method(editor, 'private checkRecoveryDraft(');
  assert.ok(recovery.includes('this.persistDraftWithRecovery(true)'));
  assert.ok(recovery.includes('historyRecorded'));
});
