// 第九轮对抗性审计修复回归测试：覆盖双王队列精确配对、牌组与恩赐中性兜底、历史时间戳单调与未来条目容量、精英狂欢校验封顶、教练百分比与零值口径、导出塔防去重与双王零值文案，以及编辑器合并失败提示。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig, normalizeGameConfig } from '../src/game/schema.ts';
import { validateGameConfig } from '../src/game/validate.ts';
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
  const config = buildGameFromTemplate(templateId, { id: `r9-guide-${templateId}`, title: `第九轮导出-${templateId}` });
  mutate?.(config);
  return buildStandaloneHtml(config, '/*engine*/');
}

// 统计文本中目标子串的出现次数，用于验证导出说明不再重复输出同一条机制。
function countOf(text, part) {
  return text.split(part).length - 1;
}

test('牌组敌人/首领与未知恩赐中性兜底：不再按下标继承默认项', () => {
  const base = createDefaultGameConfig();
  const unknownEnemy = { id: 'goblin', hp: 20 };
  const enemyConfig = structuredClone(base);
  enemyConfig.deck.enemies = [
    structuredClone(base.deck.enemies[0]),
    unknownEnemy,
  ];
  const enemyNormalized = normalizeGameConfig(enemyConfig);
  const goblin = enemyNormalized.deck.enemies.find((enemy) => enemy.id === 'goblin');
  assert.ok(goblin);
  assert.equal(goblin.name, '新敌人');
  assert.equal(goblin.hp, 20);
  assert.deepEqual(goblin.intents, []);
  const enemyIssues = validateGameConfig(enemyNormalized);
  assert.ok(enemyIssues.some((issue) => issue.message.includes('牌组敌人「新敌人」至少需要 1 条意图')));
  // 未知敌人移动到首位仍得到同一中性名称与生命，不随数组下标变化。
  const firstEnemyConfig = structuredClone(base);
  firstEnemyConfig.deck.enemies = [unknownEnemy, structuredClone(base.deck.enemies[0])];
  const firstGoblin = normalizeGameConfig(firstEnemyConfig).deck.enemies.find((enemy) => enemy.id === 'goblin');
  assert.ok(firstGoblin);
  assert.equal(firstGoblin.name, goblin.name);
  assert.equal(firstGoblin.hp, goblin.hp);
  assert.deepEqual(firstGoblin.intents, goblin.intents);

  const bossConfig = structuredClone(base);
  bossConfig.deck.bosses = [{ id: 'newboss', name: '新首领', hp: 100 }];
  const bossNormalized = normalizeGameConfig(bossConfig);
  const newBoss = bossNormalized.deck.bosses.find((boss) => boss.id === 'newboss');
  assert.ok(newBoss);
  assert.equal(newBoss.name, '新首领');
  assert.deepEqual(newBoss.phase1, []);
  assert.deepEqual(newBoss.phase2, []);
  const bossIssues = validateGameConfig(bossNormalized);
  assert.ok(bossIssues.some((issue) => issue.message.includes('牌组首领「新首领」的阶段 1 至少需要 1 条意图')));
  assert.ok(bossIssues.some((issue) => issue.message.includes('牌组首领「新首领」的阶段 2 至少需要 1 条意图')));

  // 未知编号恩赐不再按下标继承默认池效果；已知编号缺失效果仍按编号补齐。
  const boonConfig = structuredClone(base);
  boonConfig.boons = [{ id: 'my-boon', name: '新恩赐' }];
  const boonNormalized = normalizeGameConfig(boonConfig);
  assert.equal(boonNormalized.boons.length, 1);
  const customBoon = boonNormalized.boons[0];
  assert.equal(customBoon.id, 'my-boon');
  assert.equal(customBoon.name, '新恩赐');
  assert.equal(customBoon.glyph, '恩');
  assert.equal(customBoon.desc, '新恩赐效果');
  assert.equal(customBoon.maxStacks, 1);
  assert.deepEqual(customBoon.effect, { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.0001 });
  // 未知恩赐位于默认项之后仍保持中性，不继承第二项默认恩赐。
  const laterBoonConfig = structuredClone(base);
  laterBoonConfig.boons = [structuredClone(base.boons[0]), { id: 'my-boon', name: '新恩赐' }];
  const laterBoon = normalizeGameConfig(laterBoonConfig).boons.find((boon) => boon.id === 'my-boon');
  assert.ok(laterBoon);
  assert.equal(laterBoon.desc, '新恩赐效果');
  assert.deepEqual(laterBoon.effect, customBoon.effect);
  // 已知编号按编号命中默认恩赐补齐缺省效果。
  const knownConfig = structuredClone(base);
  knownConfig.boons = [{ id: 'rage', name: '自定义狂怒' }];
  const knownNormalized = normalizeGameConfig(knownConfig);
  const rageDefault = base.boons.find((boon) => boon.id === 'rage');
  assert.ok(rageDefault);
  assert.equal(knownNormalized.boons[0].name, '自定义狂怒');
  assert.deepEqual(knownNormalized.boons[0].effect, rageDefault.effect);
});

test('历史条目时间戳单调递增：未来条目不再挤掉新快照，同毫秒条目可按 at 精确修改', () => {
  const a = buildGameFromTemplate('standard', { id: 'r9-hist-a', title: '未来历史甲' });
  const b = buildGameFromTemplate('standard', { id: 'r9-hist-b', title: '未来历史乙' });
  const c = buildGameFromTemplate('standard', { id: 'r9-hist-c', title: '未来历史丙' });
  assert.equal(storage.saveDraftConfig(a), true);
  const base = Date.now() + 30 * 86400000;
  const futures = Array.from({ length: 10 }, (_, index) => ({
    at: base + index,
    config: buildGameFromTemplate('standard', { id: `r9-future-${index}`, title: `未来条目${index}` }),
  }));
  assert.equal(storage.saveDraftHistory(futures), true);
  const outcomeB = storage.saveDraftConfigDetailed(b);
  assert.equal(outcomeB.saved, true);
  assert.equal(outcomeB.historyRecorded, true);
  assert.equal(outcomeB.changed, true);
  // 同文重复保存标记 changed=false，编辑器据此保留之前未解决的历史失败提示而不把二次空写当成功。
  const repeatB = storage.saveDraftConfigDetailed(b);
  assert.equal(repeatB.saved, true);
  assert.equal(repeatB.changed, false);
  const afterB = storage.loadDraftHistory();
  assert.ok(afterB.some((entry) => entry.config.meta.title === '未来历史甲'), '新快照不应被未来时间戳条目挤出普通容量');
  assert.equal(afterB.filter((entry) => entry.config.meta.title.startsWith('未来条目')).length, 9);
  const outcomeC = storage.saveDraftConfigDetailed(c);
  assert.equal(outcomeC.historyRecorded, true);
  const afterC = storage.loadDraftHistory();
  assert.ok(afterC.some((entry) => entry.config.meta.title === '未来历史乙'));
  assert.equal(new Set(afterC.map((entry) => entry.at)).size, afterC.length, '新写入的历史条目 at 应严格递增且互不重复');

  // 同一毫秒内连续记录两份不同快照，at 仍保持递增并可独立固定。
  const snapA = buildGameFromTemplate('standard', { id: 'r9-snap-a', title: '快照甲' });
  const snapB = buildGameFromTemplate('standard', { id: 'r9-snap-b', title: '快照乙' });
  assert.equal(storage.recordDraftSnapshotToHistory(snapA), true);
  assert.equal(storage.recordDraftSnapshotToHistory(snapB), true);
  const snaps = storage.loadDraftHistory();
  const entryA = snaps.find((entry) => entry.config.meta.title === '快照甲');
  const entryB = snaps.find((entry) => entry.config.meta.title === '快照乙');
  assert.ok(entryA && entryB);
  assert.notEqual(entryA.at, entryB.at);
  assert.equal(storage.updateDraftHistoryEntry(entryA.at, { pinned: true }), true);
  const afterPin = storage.loadDraftHistory();
  const pinnedA = afterPin.find((entry) => entry.config.meta.title === '快照甲');
  const plainB = afterPin.find((entry) => entry.config.meta.title === '快照乙');
  assert.equal(pinnedA?.pinned, true);
  assert.notEqual(plainB?.pinned, true);
});

test('精英狂欢校验与早波封顶：全部波次早于 minWaveFor3 时按 2 条封顶提示', () => {
  const config = createDefaultGameConfig();
  config.rules.mode = 'standard';
  config.rules.eliteCarnival.enabled = true;
  Object.assign(config.rules.eliteCarnival, {
    affixMaxCount: 4,
    offenseMax: 4,
    defenseMax: 4,
    controlMax: 4,
    minWaveFor3: 10,
  });
  config.waves = config.waves.slice(0, 3);
  assert.equal(eliteAffixEffectiveMax(config.rules), 4);
  const fullIssues = validateGameConfig(config);
  assert.ok(fullIssues.some((issue) => issue.severity === 'warn' && issue.message.includes('全部波次早于第 10 波，精英实际最多携带 2 条词缀（词缀数上限 4），更高条数组合不会出现')));

  const limited = structuredClone(config);
  Object.assign(limited.rules.eliteCarnival, { offenseMax: 1, defenseMax: 1, controlMax: 1 });
  assert.equal(eliteAffixEffectiveMax(limited.rules), 3);
  const limitedIssues = validateGameConfig(limited);
  assert.ok(limitedIssues.some((issue) => issue.message.includes('最多只能携带 3 条词缀，且全部波次早于第 10 波实际最多 2 条（词缀数上限 4）')));

  // 有波次达到 minWaveFor3 时不再提示早波封顶。
  const reachable = structuredClone(config);
  reachable.waves = Array.from({ length: 10 }, (_, index) => structuredClone(config.waves[index % config.waves.length]));
  assert.ok(reachable.waves.length >= 10);
  assert.ok(!validateGameConfig(reachable).some((issue) => issue.message.includes('全部波次早于第 10 波')));
});

test('教练提示百分比与零值口径：清波核心回复、旧防御回血、早波奖励、连战回血、双王狂暴与精英猎手', () => {
  const tower = createDefaultGameConfig();
  tower.rules.mode = 'defense';
  tower.rules.tower.enabled = true;
  tower.rules.tower.path = 'lane';
  tower.rules.siege.enabled = false;
  tower.rules.pacing.enabled = false;
  tower.rules.tower.coreHealOnClearPct = 0.005;
  assert.ok(coachText(tower, 'tower-2').includes('清波回复核心 0.5% 生命'));
  tower.rules.tower.coreHealOnClearPct = 0.001;
  assert.ok(coachText(tower, 'tower-2').includes('清波回复核心 0.1% 生命'));
  assert.ok(!coachText(tower, 'tower-2').includes('0% 生命'));

  const legacy = createDefaultGameConfig();
  legacy.rules.mode = 'defense';
  legacy.rules.tower.enabled = false;
  legacy.rules.coreRepairEnabled = false;
  legacy.rules.coreRegen = 0.005;
  const legacyText = coachText(legacy, 'defense-legacy-2');
  assert.ok(legacyText.includes('每秒 0.5% 生命持续回复'));
  assert.ok(!legacyText.includes('核心不会自动修复'));
  legacy.rules.coreRegen = 0;
  assert.ok(coachText(legacy, 'defense-legacy-2').includes('核心不会自动修复'));

  const elite = createDefaultGameConfig();
  elite.rules.mode = 'standard';
  elite.rules.eliteCarnival.enabled = true;
  Object.assign(elite.rules.eliteCarnival, { offenseMax: 0, defenseMax: 0, controlMax: 0, slayerEnabled: true });
  const eliteSlayer = coachText(elite, 'elitecarnival-2');
  assert.ok(eliteSlayer.includes('不会携带词缀'));
  assert.ok(eliteSlayer.includes('精英猎手'));
  assert.ok(!eliteSlayer.includes('按普通精英处理'));
  elite.rules.eliteCarnival.slayerEnabled = false;
  assert.ok(!coachText(elite, 'elitecarnival-2').includes('精英猎手'));

  const standard = createDefaultGameConfig();
  standard.rules.mode = 'standard';
  Object.assign(standard.rules, { killRush: { ...standard.rules.killRush, enabled: false }, curseTrial: { ...standard.rules.curseTrial, enabled: false }, eliteCarnival: { ...standard.rules.eliteCarnival, enabled: false } });
  standard.rules.pacing.enabled = true;
  standard.rules.pacing.earlyCallEnabled = true;
  standard.rules.pacing.earlyCallBonus = 0;
  assert.ok(!coachText(standard, 'standard-4').includes('提前开波'));
  standard.rules.pacing.earlyCallBonus = 0.15;
  assert.ok(coachText(standard, 'standard-4').includes('提前开波拿额外金币'));

  const rush = createDefaultGameConfig();
  rush.rules.mode = 'bossrush';
  rush.rules.bossRush.enabled = true;
  rush.rules.bossRush.blessingEnabled = false;
  rush.rules.bossRushHealPct = 0;
  rush.rules.twinBoss.enabled = false;
  assert.ok(coachText(rush, 'bossrush-3').includes('不会回复生命'));
  rush.rules.bossRushHealPct = 0.1;
  assert.ok(coachText(rush, 'bossrush-3').includes('击杀首领回复 10% 生命'));
  rush.rules.bossRush.enabled = false;
  rush.rules.bossRushHealPct = 0;
  assert.ok(!coachText(rush, 'bossrush-legacy-1').includes('可回复生命'));
  rush.rules.bossRushHealPct = 0.1;
  assert.ok(coachText(rush, 'bossrush-legacy-1').includes('可回复生命'));

  const twin = createDefaultGameConfig();
  twin.rules.mode = 'bossrush';
  twin.rules.bossRush.enabled = true;
  twin.rules.twinBoss.enabled = true;
  Object.assign(twin.rules.twinBoss, { enrageHealPct: 0, enrageHaste: 0, inheritMove: false });
  const twinZero = coachText(twin, 'twinboss-3');
  assert.ok(twinZero.includes('不会获得额外强化'));
  assert.ok(!twinZero.includes('狂暴回复'));
  Object.assign(twin.rules.twinBoss, { enrageHealPct: 0.2, enrageHaste: 0.15, inheritMove: true });
  const twinFull = coachText(twin, 'twinboss-3');
  assert.ok(twinFull.includes('狂暴回复 20% 生命'));
  assert.ok(twinFull.includes('攻速 +15%'));
  assert.ok(twinFull.includes('继承招式'));
});

test('导出说明去重与零值口径：塔防预告/提前开波合并、清波核心回复叠加、双王与连战零回血', () => {
  const siegeHtml = guideHtml('siege');
  assert.equal(countOf(siegeHtml, '提前开波奖励 +20%'), 1, '塔防与节奏同时配置提前开波时只应说明一次');
  assert.equal(countOf(siegeHtml, '休整期显示下一波预告'), 1, '塔防与节奏同时开启预告时只应说明一次');

  const merged = guideHtml('siege', (config) => {
    config.rules.tower.coreHealOnClearPct = 0.05;
    config.rules.pacing.clearHealPct = 0.05;
  });
  assert.ok(merged.includes('清波回复核心 10%（塔防 5% + 节奏 5%）生命'));
  assert.ok(!merged.includes('清波回复 5% 生命'));
  assert.ok(!merged.includes('清波回复 5% 核心生命'));

  const zeroTwin = guideHtml('elitecarnival');
  assert.ok(!zeroTwin.includes('狂暴回复 0% 生命'));
  assert.ok(!zeroTwin.includes('回复 0% 生命'));
  assert.ok(zeroTwin.includes('一位倒下后另一位攻速 +15%'));

  const zeroRush = guideHtml('bossrush', (config) => {
    config.rules.bossRush.blessingEnabled = false;
    config.rules.bossRushHealPct = 0;
  });
  assert.ok(!zeroRush.includes('击败首领回复 0% 生命'));
  assert.ok(zeroRush.includes('击败首领不会回复生命'));
});

test('第九轮运行期与编辑器接线防回归：双王精确配对、编辑器合并失败提示与动态塔种说明', () => {
  const game = source('src/game/game.ts');
  const editor = source('src/editor/editor.ts');
  const coach = source('src/game/coach.ts');
  const exporter = source('src/game/html-export.ts');

  // 双王非连战只在首位原始首领出场时触发，按原始条目类型与出场时间精确移除第二位条目。
  const waveUpdate = method(game, 'private updateWave(');
  assert.ok(waveUpdate.includes('const rawTwinEntries = rules.mode === \'bossrush\' ? [] : this.twinRawBossEntries();'));
  assert.ok(waveUpdate.includes('const isTwinFirstRawBoss = firstRawBoss !== undefined'));
  assert.ok(waveUpdate.includes('const waveWillTwin = this.isTwinBossActive() && rules.mode !== \'bossrush\' && rawTwinEntries.length >= 2 && siegeTwinAllowed;'));
  assert.ok(waveUpdate.includes('pairOverride = [bossKind, secondKind];'));
  assert.ok(waveUpdate.includes('this.spawnTwinEncounter(pairOverride);'));
  assert.ok(waveUpdate.includes('} else if (waveWillTwin && !this.twinWaveSpawned) {'));
  const spawnTwin = method(game, 'private spawnTwinEncounter(');
  assert.ok(spawnTwin.includes('const kinds = pairOverride'));
  // 攻城塔提示在长索敌标签「当前生命最高」时省略塔血段，避免超过 330px 截断 X 出售键。
  const hints = method(game, 'private towerSelectionHint(');
  assert.ok(hints.includes('const compactTarget = TOWER_TARGET_LABELS[tower.targetMode].length >= 5;'));
  assert.ok(hints.includes('this.isSiegeMode() && tower.maxHp > 0 && !compactTarget'));
  // 连战双王同帧双杀时第二组祝福入队并在首项结算后依次弹出。
  assert.ok(game.includes('private pendingBlessingQueue: BossRushBlessingDef[][] = [];'));
  const resolveChoice = method(game, 'private resolvePendingChoice(');
  assert.ok(resolveChoice.includes('const nextBlessing = this.pendingBlessingQueue.shift();'));
  assert.ok(resolveChoice.includes('if (nextBlessing && nextBlessing.length > 0) this.openBossRushBlessing(nextBlessing);'));
  const killBoss = method(game, 'private killBoss(');
  assert.ok(killBoss.includes("if (this.pendingChoice?.kind === 'bossRushBlessing') {\n          this.pendingBlessingQueue.push(choices);"));
  assert.ok(game.includes('this.pendingBlessingQueue = [];'));
  // 天罚落雷主目标为首领时排除该首领后仍对另一位首领结算溅射。
  const thunder = method(game, 'private triggerThunderStrike(');
  assert.ok(thunder.includes('boss: this.activeBosses().length > 0,'));
  assert.ok(thunder.includes('excludeBoss: targetBoss ?? undefined,'));
  const area = method(game, 'private applyPlayerAreaDamage(');
  assert.ok(area.includes('excludeBoss?: BossState'));
  assert.ok(area.includes('if (b === options.excludeBoss) continue;'));
  // 赌坊紧凑目标在双王幸存者狂暴时显示狂暴标识。
  const gambleObjective = method(game, 'private buildGambleObjective(');
  assert.ok(gambleObjective.includes("const twinEnrageLabel = this.config.rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';"));
  assert.ok(gambleObjective.includes('objectiveCompact: `第 ${this.wave} / ${total} 波 · 筹码 ${this.player.gold} · ${multText}${twinTag}`,'));
  // 双王狂暴攻速持续生效、零攻速不扣冷却且播报不出现「回复 0 生命」；连战目标标题按 inheritMove 显示狂暴标识。
  const updateBosses = method(game, 'private updateBosses(');
  assert.ok(updateBosses.includes('const enrageHaste = this.isTwinBossActive() && this.twinEnraged && !this.isTowerMode() ? Math.max(0, twinEnrageBonus(rules).haste) : 0;'));
  assert.ok(updateBosses.includes('if (enrageHaste > 0) boss.cd = Math.max(0, boss.cd - dt * enrageHaste);'));
  assert.ok(killBoss.includes('if (enrage.haste > 0) survivor.cd = Math.max(0, survivor.cd - Math.max(0.5, enrage.haste * 6));'));
  assert.ok(!killBoss.includes('Math.max(0.4, survivor.cd - Math.max(0.5, enrage.haste * 6))'));
  assert.ok(killBoss.includes("const enrageEffectText = enrageEffectBits.length > 0 ? enrageEffectBits.join('、') : '无额外强化';"));
  assert.ok(killBoss.includes('this.ui.showAnnounce(enrageTitle, `${survivor.name} 进入狂暴 · ${enrageEffectText}`, 0xc58bff, 1.9, true);'));
  const objective = method(game, 'private buildObjective(');
  assert.ok(objective.includes("const twinEnrageLabel = rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';\n      const twinEnrageTag = this.twinEnraged ? ` · ${twinEnrageLabel}` : '';"));
  assert.ok(objective.includes('objectiveTitle: `首领连战 ${this.wave} / ${this.totalWaves()}${twinEnrageTag}`'));
  // 编辑器 flushSave 返回保存结果，发布/试玩合并自动保存、本次保存与待提示历史/索引失败。
  assert.ok(editor.includes('private pendingHistoryWarn = false;'));
  assert.ok(editor.includes('private pendingIndexWarn = false;'));
  assert.ok(editor.includes('private flushSave(): DraftSaveOutcome | null {'));
  assert.ok(editor.includes('private saveDraft(manual: boolean): DraftSaveOutcome {'));
  assert.ok(editor.includes('recordUpdated: outcome.recordUpdated ?? true,'));
  const applyDraft = method(editor, 'private applyDraft(');
  assert.ok(applyDraft.includes('const flushed = this.flushSave();'));
  assert.ok(applyDraft.includes('if (flushed?.saved) {'));
  assert.ok(applyDraft.includes('if (draftOutcome.changed) {'));
  assert.ok(applyDraft.includes('if (this.pendingHistoryWarn) draftWarns.push(\'上一版本未能记入历史，请检查存储空间\');'));
  assert.ok(applyDraft.includes('const draftWarn = [...new Set(draftWarns)].join(\'；\');'));
  const playDraft = method(editor, 'private playDraft(');
  assert.ok(playDraft.includes('const flushed = this.flushSave();'));
  assert.ok(playDraft.includes('if (outcome.changed) {'));
  assert.ok(playDraft.includes('if (this.pendingHistoryWarn) warns.push(\'上一版本未能记入历史（存储空间可能不足）\');'));
  assert.ok(playDraft.includes('const uniqueWarns = [...new Set(warns)];'));
  // 牌组敌人/首领与恩赐按编号匹配默认项，未知编号使用中性兜底。
  const schema = source('src/game/schema.ts');
  assert.ok(schema.includes('const neutralEnemy: DeckEnemyDef = { id: \'\', name: \'新敌人\', hp: 24, intents: [] };'));
  assert.ok(schema.includes('const neutralBoss: DeckBossDef = { id: \'\', name: \'新首领\', hp: 110, phase2AtPct: 0.5, phase1: [], phase2: [] };'));
  assert.ok(!schema.includes('fallback.enemies[index % fallback.enemies.length]'));
  assert.ok(!schema.includes('fallback.bosses[index % fallback.bosses.length]'));
  assert.ok(!schema.includes('defaultBoons[index % defaultBoons.length]'));
  assert.ok(schema.includes('const matched = defaultBoons.find((boon) => boon.id === id);'));
  // 历史快照 at 单调递增，保存结果标记内容是否变化。
  const storageSource = source('src/game/storage.ts');
  assert.ok(storageSource.includes('const newestAt = existing.reduce((max, entry) => Math.max(max, entry.at), 0);'));
  assert.ok(storageSource.includes('existing.unshift({ at: Math.max(Date.now(), newestAt + 1), config: normalized });'));
  assert.ok(storageSource.includes('changed?: boolean;'));
  assert.ok(storageSource.includes('changed: ok && changed }'));
  // 精英狂欢早波封顶校验。
  const ruleMeta = source('src/game/rule-meta.ts');
  assert.ok(ruleMeta.includes('const earlyOnly = c.waves.length > 0 && c.waves.length < r.eliteCarnival.minWaveFor3;'));
  assert.ok(ruleMeta.includes('const runMax = earlyOnly ? Math.min(2, effective) : effective;'));
  // 编辑器旧防御比例保留一位小数、塔种动态列表与合并失败提示。
  assert.ok(!editor.includes('建造六种防御塔自由布防'));
  assert.ok(editor.includes('const buildText = towerKinds ? `选用 ${towerKinds}（共 ${rules.tower.enabledKinds.length} 种）自由布防` : \'自由布防\';'));
  assert.ok(editor.includes('const regen = Math.max(0, rules.coreRegen);'));
  assert.ok(editor.includes('const regenPct = Math.round(regen * 1000) / 10;'));
  assert.ok(editor.includes('note: issues.join(\'；\'),'));
  assert.ok(editor.includes('noteLong: `草稿已保存，但${issueLongs.join(\'、\')}${suffix}，请先导出备份并检查存储空间`,'));
  assert.ok(editor.includes('const draftWarn = [...new Set(draftWarns)].join(\'；\');'));
  assert.ok(editor.includes('const kept = saveRecoveryDraft(this.projectId, this.config);'));
  assert.ok(editor.includes('试玩草稿写入失败，恢复快照也未能保存，请立即导出并检查存储空间'));
  // 教练与导出动态口径。
  assert.ok(coach.includes('function formatCoachPct(ratio: number): string {'));
  assert.ok(coach.includes('formatCoachPct(coreHealPct)'));
  assert.ok(coach.includes('rules.pacing.earlyCallEnabled && rules.pacing.earlyCallBonus > 0'));
  assert.ok(coach.includes('const enrageParts: string[] = [];'));
  assert.ok(exporter.includes('const enrageText = enrageParts.length > 0 ? `一位倒下后另一位${enrageParts.join(\'、\')}` : \'一位倒下后另一位无额外强化\';'));
  assert.ok(exporter.includes('if (!towerModeOn && pc.previewEnabled)'));
  assert.ok(exporter.includes('清波回复核心 ${pct(clearHealTotal)}'));
});
