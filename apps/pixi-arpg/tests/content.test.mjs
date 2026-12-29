import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/game/rng.ts';
import {
  BOON_PACKS,
  BOSS_KINDS,
  ENEMY_TYPES,
  applyBoonPackToConfig,
  createDefaultGameConfig,
  randomBoonPackId,
} from '../src/game/schema.ts';
import {
  DAILY_MODIFIER_COUNT,
  DAILY_MODIFIERS,
  formatDailyModifiers,
  formatModifierList,
  getDailyModifier,
  getDailyModifiers,
  isDailyModifierId,
} from '../src/game/daily.ts';
import {
  CHALLENGE_MODIFIER_LIMIT,
  CHALLENGE_RANKS,
  challengeRankKey,
  challengeRankScoreBonus,
  evaluateChallengeRank,
  evaluateChallengeRankByTime,
  getChallengeRankDef,
  isChallengeRank,
} from '../src/game/challenge.ts';
import {
  ELITE_AFFIXES,
  ITEM_SETS,
  LEGENDARY_AFFIXES,
  activeSetTier,
  activeSets,
  countSetPieces,
  getEliteAffix,
  getItemSet,
  getLegendaryAffix,
  itemAffixLines,
  rollEliteAffix,
  rollItemSet,
  rollLegendaryAffix,
  setTierSummary,
} from '../src/game/affixes.ts';
import {
  ALTAR_EVENTS,
  GATE_POOL,
  WAVE_EVENTS,
  WAVE_EVENT_IDS,
  getWaveEvent,
  isWaveEventId,
  rollAltarEvents,
  rollGates,
  rollWaveEvent,
} from '../src/game/events.ts';
import {
  BOSS_NARRATOR_LINE,
  STORY_PACKS,
  WAVE_NARRATOR_POOL,
  getStoryPack,
  pickPoolNarrator,
  waveNarratorsFromPool,
} from '../src/game/story.ts';
import {
  ACHIEVEMENTS,
  CODEX_TABS,
  buildCodexView,
  emptyMetaProgress,
  evaluateAchievements,
  getAchievement,
  isCodexTab,
  normalizeMetaProgress,
} from '../src/game/achievements.ts';
import { generateItem } from '../src/game/items.ts';
import { drawBoons } from '../src/game/progression.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';

// 生成一份所有成就条件均已满足的进度对象。
function fullProgress() {
  const progress = emptyMetaProgress();
  progress.runs = 1;
  progress.victories = 1;
  progress.totalKills = 1000;
  progress.maxCombo = 30;
  progress.maxSetPieces = 3;
  progress.legendFound = 1;
  progress.altarsTaken = 5;
  progress.dailyClears = 1;
  progress.modesPlayed = ['standard', 'bossrush', 'survival', 'gate', 'challenge', 'endless'];
  progress.endlessBestWave = 15;
  progress.challengeBestRank = 4;
  progress.emberMarkBest = 10;
  progress.assistClears = 1;
  for (const kind of BOSS_KINDS) progress.bossKills[kind] = 1;
  for (const type of ENEMY_TYPES) progress.enemyKills[type] = 1;
  return progress;
}

// 以指定编号生成某一套装的装备。
function setItem(rng, config, setId, slot) {
  return generateItem(rng, 10, 4, config, slot, { setId });
}

test('每日挑战词缀按日期确定性地抽取两条且覆盖整个词缀池', () => {
  assert.equal(DAILY_MODIFIERS.length, 8);
  assert.equal(DAILY_MODIFIER_COUNT, 2);
  assert.equal(new Set(DAILY_MODIFIERS.map((item) => item.id)).size, 8);
  for (const modifier of DAILY_MODIFIERS) {
    assert.ok(modifier.name.length > 0 && modifier.desc.length > 0);
    assert.equal(getDailyModifier(modifier.id)?.id, modifier.id);
  }
  assert.equal(getDailyModifier('unknown'), undefined);

  const first = getDailyModifiers('2026-12-25');
  assert.equal(first.length, DAILY_MODIFIER_COUNT);
  assert.equal(new Set(first).size, DAILY_MODIFIER_COUNT);
  assert.deepEqual(getDailyModifiers('2026-12-25'), first, '同一天的词缀应完全一致');
  for (const id of first) assert.ok(DAILY_MODIFIERS.some((item) => item.id === id));

  // 指定抽取数量：挑战模式每日试炼可抽取三条，结果确定且不重复；越界数量按词缀池上限裁剪。
  const triple = getDailyModifiers('2026-12-25', 3);
  assert.equal(triple.length, 3);
  assert.equal(new Set(triple).size, 3);
  assert.deepEqual(triple.slice(0, 2), first, '扩充数量时前两条应与默认抽取一致');
  assert.deepEqual(getDailyModifiers('2026-12-25', 3), triple);
  assert.equal(getDailyModifiers('2026-12-25', 0).length, 0);
  assert.equal(getDailyModifiers('2026-12-25', 99).length, DAILY_MODIFIERS.length);

  const text = formatDailyModifiers('2026-12-25');
  assert.ok(text.includes(getDailyModifier(first[0]).name));
  assert.ok(text.includes(getDailyModifier(first[1]).name));
  assert.ok(formatModifierList(first).length > 0);
  assert.equal(formatModifierList([]), '');
  assert.equal(isDailyModifierId('frenzy'), true);
  assert.equal(isDailyModifierId('unknown'), false);
  assert.equal(isDailyModifierId(3), false);
  assert.equal(isDailyModifierId(null), false);

  // 连续 120 天内所有六种词缀都应被抽到。
  const seen = new Set();
  const start = Date.UTC(2026, 0, 1);
  for (let day = 0; day < 120; day += 1) {
    const key = new Date(start + day * 86400000).toISOString().slice(0, 10);
    for (const id of getDailyModifiers(key)) seen.add(id);
  }
  assert.equal(seen.size, DAILY_MODIFIERS.length);
});

test('传奇词缀与套装三档：史诗以上装备可携带，2 / 3 / 5 件逐档激活', () => {
  assert.equal(LEGENDARY_AFFIXES.length, 8);
  assert.equal(new Set(LEGENDARY_AFFIXES.map((item) => item.id)).size, 8);
  for (const affix of LEGENDARY_AFFIXES) {
    assert.equal(getLegendaryAffix(affix.id)?.id, affix.id);
    assert.ok(affix.name.length > 0 && affix.desc.length > 0);
  }
  assert.equal(getLegendaryAffix('unknown'), undefined);

  assert.equal(ITEM_SETS.length, 3);
  for (const set of ITEM_SETS) {
    assert.equal(getItemSet(set.id)?.id, set.id);
    assert.deepEqual(set.tiers.map((tier) => tier.pieces), [2, 3, 5], `${set.name} 应包含 2 / 3 / 5 三档`);
    for (const tier of set.tiers) assert.ok(tier.name.length > 0 && tier.desc.length > 0);
    const summary = setTierSummary(set);
    assert.ok(summary.includes('2件') && summary.includes('3件') && summary.includes('5件'));
  }
  assert.equal(getItemSet('unknown'), undefined);

  const rng = createRng(20261225);
  const config = createDefaultGameConfig();
  for (let i = 0; i < 6; i += 1) {
    const legendary = generateItem(rng, 10 + i, 4, config);
    assert.ok(legendary.affixId && getLegendaryAffix(legendary.affixId), '传说装备应必定附带传奇词缀');
    assert.ok(legendary.setId && getItemSet(legendary.setId), '传说装备应必定附带套装');
  }
  const common = generateItem(rng, 5, 1, config);
  assert.equal(common.affixId, undefined);
  assert.equal(common.setId, undefined);

  const forced = generateItem(rng, 8, 3, config, 'weapon', { affixId: 'thunder', setId: 'storm' });
  assert.equal(forced.affixId, 'thunder');
  assert.equal(forced.setId, 'storm');

  const disabled = createDefaultGameConfig();
  disabled.rules.legendaryAffixEnabled = false;
  const plain = generateItem(rng, 12, 4, disabled);
  assert.equal(plain.affixId, undefined);
  assert.equal(plain.setId, undefined);

  for (let i = 0; i < 8; i += 1) {
    const rolledAffix = rollLegendaryAffix(rng);
    assert.ok(LEGENDARY_AFFIXES.some((affix) => affix.id === rolledAffix), `未知词缀 ${rolledAffix}`);
    const rolledSet = rollItemSet(rng);
    assert.ok(ITEM_SETS.some((set) => set.id === rolledSet), `未知套装 ${rolledSet}`);
  }

  // 逐件装备同一套装，验证 2 / 3 / 5 件档位与激活套装列表。
  const equipped = {};
  const slots = ['weapon', 'armor', 'helm', 'boots', 'ring'];
  const expectedTiers = [0, 2, 3, 3, 5];
  const tiers = [];
  for (let count = 0; count < slots.length; count += 1) {
    equipped[slots[count]] = setItem(rng, config, 'ember', slots[count]);
    assert.equal(countSetPieces(equipped).ember, count + 1);
    tiers.push(activeSetTier(equipped, 'ember'));
  }
  assert.deepEqual(tiers, expectedTiers);

  // 两件时仅 2 件档激活，三件与五件时更高档位依次点亮。
  const pair = { weapon: setItem(rng, config, 'frost', 'weapon'), armor: setItem(rng, config, 'frost', 'armor') };
  assert.deepEqual(activeSets(pair), ['frost']);
  assert.equal(activeSetTier(pair, 'frost'), 2);
  assert.equal(activeSetTier(pair, 'storm'), 0);
  const pairLines = itemAffixLines(pair.weapon, pair);
  assert.ok(pairLines.some((line) => line.includes('霜息之誓') && line.includes('2/5')));
  assert.ok(pairLines.some((line) => line.includes('2 件') && line.includes('已激活')));
  assert.ok(pairLines.some((line) => line.includes('3 件') && !line.includes('已激活')));
  assert.ok(pairLines.some((line) => line.includes('5 件') && !line.includes('已激活')));

  const trio = { ...pair, helm: setItem(rng, config, 'frost', 'helm') };
  assert.equal(activeSetTier(trio, 'frost'), 3);
  const trioLines = itemAffixLines(trio.helm, trio);
  assert.ok(trioLines.some((line) => line.includes('3 件') && line.includes('已激活')));
  assert.ok(trioLines.some((line) => line.includes('5 件') && !line.includes('已激活')));

  const full = { ...trio, boots: setItem(rng, config, 'frost', 'boots'), ring: setItem(rng, config, 'frost', 'ring') };
  assert.equal(activeSetTier(full, 'frost'), 5);
  const fullLines = itemAffixLines(full.ring, full);
  assert.ok(fullLines.some((line) => line.includes('5 件') && line.includes('已激活')));
  const affixItem = generateItem(rng, 15, 4, config, 'weapon', { affixId: 'boss_bane', setId: 'ember' });
  assert.equal(affixItem.affixId, 'boss_bane');
  assert.ok(itemAffixLines(affixItem, { weapon: affixItem }).some((line) => line.includes('弑王者')));
});

test('精英词缀与祭坛、命运之门、波次事件池完整且抽取结果合法', () => {
  // 原 5 条词缀（swift/shielded/split/volatile/brutal）保留，WP2 新增 frostRing/mortar/regen 共 8 条。
  assert.equal(ELITE_AFFIXES.length, 8);
  assert.deepEqual(ELITE_AFFIXES.map((affix) => affix.id).sort(), ['brutal', 'frostRing', 'mortar', 'regen', 'shielded', 'split', 'swift', 'volatile']);
  for (const affix of ELITE_AFFIXES) {
    assert.equal(getEliteAffix(affix.id)?.id, affix.id);
    assert.ok(affix.name.length > 0 && affix.desc.length > 0);
  }
  assert.equal(getEliteAffix('unknown'), undefined);

  assert.equal(ALTAR_EVENTS.length, 8);
  assert.equal(new Set(ALTAR_EVENTS.map((event) => event.id)).size, 8);
  assert.equal(GATE_POOL.length, 7);
  assert.equal(new Set(GATE_POOL.map((gate) => gate.id)).size, 7);
  assert.deepEqual(WAVE_EVENT_IDS, ['bloodmoon', 'goldrain', 'hunt', 'swift']);
  assert.equal(Object.keys(WAVE_EVENTS).length, 4);
  for (const id of WAVE_EVENT_IDS) {
    assert.equal(WAVE_EVENTS[id].id, id);
    assert.ok(WAVE_EVENTS[id].name.length > 0 && WAVE_EVENTS[id].desc.length > 0);
    assert.equal(getWaveEvent(id)?.id, id);
    assert.equal(isWaveEventId(id), true);
  }
  assert.equal(isWaveEventId('unknown'), false);
  assert.equal(isWaveEventId(null), false);
  assert.equal(getWaveEvent('unknown'), undefined);

  const rng = createRng(20261225);
  for (let i = 0; i < 12; i += 1) {
    const altar = rollAltarEvents(rng, 3);
    assert.equal(altar.length, 3);
    assert.equal(new Set(altar.map((event) => event.id)).size, 3);
    const gates = rollGates(rng, 3, true);
    assert.equal(gates.length, 3);
    assert.equal(new Set(gates.map((gate) => gate.id)).size, 3);
    const safeGates = rollGates(rng, 3, false);
    assert.equal(safeGates.length, 3);
    assert.ok(safeGates.every((gate) => gate.id !== 'curse'), '关闭诅咒之门时不应抽到血誓之门');
    const rolledWaveEvent = rollWaveEvent(rng);
    assert.ok(WAVE_EVENT_IDS.includes(rolledWaveEvent), `未知波次事件 ${rolledWaveEvent}`);
    const rolledEliteAffix = rollEliteAffix(rng);
    assert.ok(ELITE_AFFIXES.some((affix) => affix.id === rolledEliteAffix), `未知识别词缀 ${rolledEliteAffix}`);
  }
});

test('剧情预设覆盖全部首领台词且旁白池按次序轮换', () => {
  assert.ok(WAVE_NARRATOR_POOL.length >= 8);
  assert.ok(BOSS_NARRATOR_LINE.length > 0);
  assert.equal(pickPoolNarrator(0), WAVE_NARRATOR_POOL[0]);
  assert.equal(pickPoolNarrator(WAVE_NARRATOR_POOL.length), WAVE_NARRATOR_POOL[0]);
  assert.equal(pickPoolNarrator(-1), WAVE_NARRATOR_POOL[WAVE_NARRATOR_POOL.length - 1]);
  const narrators = waveNarratorsFromPool(2, 6);
  assert.equal(narrators.length, 6);
  for (let i = 0; i < narrators.length; i += 1) assert.equal(narrators[i], pickPoolNarrator(2 + i));

  assert.ok(STORY_PACKS.length >= 3);
  assert.equal(new Set(STORY_PACKS.map((pack) => pack.id)).size, STORY_PACKS.length);
  for (const pack of STORY_PACKS) {
    assert.equal(getStoryPack(pack.id), pack);
    assert.ok(pack.name.length > 0 && pack.description.length > 0);
    assert.ok(pack.intro.length > 0 && pack.ending.length > 0);
    assert.ok(pack.waveLines.length >= 6, `${pack.name} 应有足够的波次旁白`);
    for (const kind of BOSS_KINDS) {
      assert.ok(typeof pack.bossEntrances[kind] === 'string' && pack.bossEntrances[kind].length > 0, `${pack.name} 缺少 ${kind} 登场台词`);
    }
  }
  assert.equal(getStoryPack('unknown'), undefined);
  const config = createDefaultGameConfig();
  assert.ok(config.meta.intro.length > 0 && config.meta.ending.length > 0);
  assert.equal(config.bosses.golem.entrance.length > 0, true);
});

test('挑战评级按剩余时间比例判定并给出分数加成', () => {
  assert.equal(CHALLENGE_MODIFIER_LIMIT, 4);
  assert.equal(CHALLENGE_RANKS.length, 4);
  assert.deepEqual(CHALLENGE_RANKS.map((item) => item.key), ['S', 'A', 'B', 'C']);
  assert.deepEqual(CHALLENGE_RANKS.map((item) => item.rank), [4, 3, 2, 1]);
  for (const def of CHALLENGE_RANKS) {
    assert.equal(getChallengeRankDef(def.rank)?.key, def.key);
    assert.ok(def.name.length > 0 && def.desc.length > 0);
    assert.ok(def.scoreBonus > 0);
  }
  assert.equal(getChallengeRankDef(0), undefined);
  assert.equal(getChallengeRankDef(9), undefined);
  assert.equal(challengeRankKey(4), 'S');
  assert.equal(challengeRankKey(1), 'C');
  assert.equal(challengeRankKey(0), '未评级');

  // 剩余时间比例阈值：S ≥ 50%、A ≥ 30%、B ≥ 15%、其余为 C 级；非法比例为未评级。
  assert.equal(evaluateChallengeRank(1), 4);
  assert.equal(evaluateChallengeRank(0.5), 4);
  assert.equal(evaluateChallengeRank(0.499), 3);
  assert.equal(evaluateChallengeRank(0.3), 3);
  assert.equal(evaluateChallengeRank(0.299), 2);
  assert.equal(evaluateChallengeRank(0.15), 2);
  assert.equal(evaluateChallengeRank(0.149), 1);
  assert.equal(evaluateChallengeRank(0), 1);
  assert.equal(evaluateChallengeRank(-0.1), 0);
  assert.equal(evaluateChallengeRank(Number.NaN), 0);
  assert.equal(evaluateChallengeRankByTime(120, 240), 4);
  assert.equal(evaluateChallengeRankByTime(60, 240), 2);
  assert.equal(evaluateChallengeRankByTime(0.1, 0), 1, '总时限非法时按 1 秒处理');

  assert.equal(isChallengeRank(4), true);
  assert.equal(isChallengeRank(0), true);
  assert.equal(isChallengeRank(5), false);
  assert.equal(isChallengeRank(1.5), false);
  assert.equal(isChallengeRank('S'), false);
  assert.equal(challengeRankScoreBonus(4) > challengeRankScoreBonus(3), true);
  assert.ok(challengeRankScoreBonus(3) > challengeRankScoreBonus(2));
  assert.ok(challengeRankScoreBonus(2) > challengeRankScoreBonus(1));
  assert.equal(challengeRankScoreBonus(0), 0);
  assert.equal(challengeRankScoreBonus(99), 0);
});

test('无尽模式开启轮换首领时对首领伤害恩赐仍进入抽取池', () => {
  const isBossDamage = (boon) => boon.effect.kind === 'stat' && boon.effect.key === 'bossDamage';
  const endless = buildGameFromTemplate('endless', { id: 'endless-boon', title: '无尽恩赐' });
  assert.equal(endless.waves.some((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-'))), false, '编排波次本身不含首领');
  assert.ok(endless.boons.some(isBossDamage), '无尽模板恩赐池应含对首领伤害恩赐');
  const withBoss = drawBoons(createRng(20261225), endless, {}, endless.boons.length);
  assert.ok(withBoss.some(isBossDamage), '开启轮换首领时应可抽到对首领伤害恩赐');

  // 关闭轮换首领且波次不含首领时，对首领伤害恩赐会被视为无效而过滤。
  const noBoss = buildGameFromTemplate('endless', { id: 'endless-boon-off', title: '无尽无王恩赐' });
  noBoss.rules.endlessBossEnabled = false;
  const withoutBoss = drawBoons(createRng(20261225), noBoss, {}, noBoss.boons.length);
  assert.equal(withoutBoss.some(isBossDamage), false, '无首领时不应抽到对首领伤害恩赐');
});

test('成就评估覆盖全部徽章且图鉴五页按进度解锁内容', () => {
  assert.equal(ACHIEVEMENTS.length, 17);
  assert.equal(CODEX_TABS.length, 5);
  assert.deepEqual(CODEX_TABS.map((tab) => tab.id), ['enemy', 'boss', 'boon', 'gear', 'achievement']);
  for (const achievement of ACHIEVEMENTS) {
    assert.equal(getAchievement(achievement.id)?.id, achievement.id);
  }
  assert.equal(isCodexTab('gear'), true);
  assert.equal(isCodexTab('unknown'), false);

  assert.deepEqual(evaluateAchievements(emptyMetaProgress()), []);
  const progress = fullProgress();
  const satisfied = evaluateAchievements(progress);
  assert.equal(new Set(satisfied).size, satisfied.length);
  for (const achievement of ACHIEVEMENTS) {
    assert.ok(satisfied.includes(achievement.id), `满进度应解锁成就 ${achievement.id}`);
  }
  progress.achievements = [...satisfied];

  // 无尽波次与挑战评级成就按阈值解锁。
  const nearUnlock = emptyMetaProgress();
  nearUnlock.endlessBestWave = 14;
  nearUnlock.challengeBestRank = 3;
  const nearList = evaluateAchievements(nearUnlock);
  assert.ok(!nearList.includes('endless_walker'));
  assert.ok(!nearList.includes('challenge_master'));
  nearUnlock.endlessBestWave = 15;
  nearUnlock.challengeBestRank = 4;
  nearUnlock.emberMarkBest = 2;
  nearUnlock.assistClears = 0;
  const unlockedList = evaluateAchievements(nearUnlock);
  assert.ok(unlockedList.includes('endless_walker'));
  assert.ok(unlockedList.includes('challenge_master'));
  assert.ok(!unlockedList.includes('mark_tempered'), '余烬印记 Lv.2 未达到 Lv.3 成就阈值');
  assert.ok(!unlockedList.includes('assist_rise'));
  nearUnlock.emberMarkBest = 3;
  nearUnlock.assistClears = 1;
  const markList = evaluateAchievements(nearUnlock);
  assert.ok(markList.includes('mark_tempered'));
  assert.ok(markList.includes('assist_rise'));
  assert.ok(!markList.includes('mark_overlord'));
  nearUnlock.emberMarkBest = 10;
  assert.ok(evaluateAchievements(nearUnlock).includes('mark_overlord'));

  const normalized = normalizeMetaProgress(progress);
  assert.equal(normalized.achievements.length, satisfied.length);
  assert.equal(normalized.enemyKills.crawler, 1);
  assert.ok(normalized.modesPlayed.includes('gate'));
  assert.equal(normalized.endlessBestWave, 15);
  assert.equal(normalized.challengeBestRank, 4);
  assert.equal(normalized.emberMarkBest, 10);
  assert.equal(normalized.assistClears, 1);
  assert.equal(normalizeMetaProgress({ emberMarkBest: 99 }).emberMarkBest, 10, '余烬印记最高等级应裁剪到 10');
  assert.equal(normalizeMetaProgress({ challengeBestRank: 99 }).challengeBestRank, 4, '挑战最高评级应裁剪到 4');
  assert.equal(normalizeMetaProgress({ endlessBestWave: -5 }).endlessBestWave, 0);
  assert.deepEqual(normalizeMetaProgress('bad'), emptyMetaProgress());

  const config = createDefaultGameConfig();
  const empty = emptyMetaProgress();
  const enemyView = buildCodexView('enemy', config, empty);
  assert.equal(enemyView.tab, 'enemy');
  assert.equal(enemyView.cards.length, ENEMY_TYPES.length);
  assert.equal(ENEMY_TYPES.length, 25);
  assert.ok(enemyView.cards.every((card) => card.locked), '空进度时怪物图鉴应全部锁定');
  const unlockedEnemy = buildCodexView('enemy', config, normalized).cards.find((card) => card.key === 'enemy-flyer');
  assert.ok(unlockedEnemy && !unlockedEnemy.locked && unlockedEnemy.footer.includes('已击杀'));
  assert.ok(unlockedEnemy.body.length > 6, '解锁后应展示背景故事');

  const bossView = buildCodexView('boss', config, normalized);
  assert.equal(bossView.cards.length, BOSS_KINDS.length);
  assert.equal(BOSS_KINDS.length, 13);
  const lockedBoss = buildCodexView('boss', config, empty).cards;
  assert.ok(lockedBoss.every((card) => card.locked));
  const unlockedBoss = bossView.cards.find((card) => card.key === 'boss-arbiter');
  assert.ok(unlockedBoss && !unlockedBoss.locked && unlockedBoss.body.includes('裁决'));

  const boonView = buildCodexView('boon', config, normalized);
  assert.equal(boonView.cards.length, config.boons.length);

  const gearView = buildCodexView('gear', config, normalized);
  assert.equal(gearView.cards.length, LEGENDARY_AFFIXES.length + ITEM_SETS.length + ELITE_AFFIXES.length);
  const setCard = gearView.cards.find((card) => card.key === 'set-ember');
  assert.ok(setCard && setCard.subtitle.includes('2 / 3 / 5') && setCard.body.includes('3件') && setCard.body.includes('5件'));

  const achView = buildCodexView('achievement', config, normalized);
  assert.equal(achView.cards.length, ACHIEVEMENTS.length);
  assert.ok(achView.cards.every((card) => !card.locked));
  assert.equal(buildCodexView('achievement', config, empty).cards.filter((card) => card.locked).length, ACHIEVEMENTS.length);
});

test('恩赐组合预设可重复安全套用且不产生重复恩赐', () => {
  assert.ok(BOON_PACKS.length >= 4);
  assert.equal(new Set(BOON_PACKS.map((pack) => pack.id)).size, BOON_PACKS.length);
  for (const pack of BOON_PACKS) {
    assert.ok(pack.boonIds.length >= 4);
    assert.equal(new Set(pack.boonIds).size, pack.boonIds.length);
  }
  const config = buildGameFromTemplate('blank', { id: 'pack-test', title: '恩赐包测试' });
  const before = config.boons.length;
  const added = applyBoonPackToConfig(config, BOON_PACKS[0].id);
  const expectedNew = BOON_PACKS[0].boonIds.filter((id) => !config.boons.slice(0, before).some((boon) => boon.id === id)).length;
  assert.equal(added, expectedNew);
  assert.equal(config.boons.length, before + added);
  assert.equal(applyBoonPackToConfig(config, BOON_PACKS[0].id), 0, '重复套用同一恩赐包不应再增加');
  assert.equal(applyBoonPackToConfig(config, 'unknown-pack'), 0);
  assert.equal(new Set(config.boons.map((boon) => boon.id)).size, config.boons.length);
  for (const seed of [0, 0.1, 0.5, 0.99]) {
    assert.ok(BOON_PACKS.some((pack) => pack.id === randomBoonPackId(seed)));
  }
});

test('导出操作说明包含新玩法要点、新流派提示与故事区块', () => {
  const engine = 'window.__EMBER_RIFT__ = window.__EMBER_RIFT__ || {};';
  const escort = buildGameFromTemplate('escort', { id: 'export-escort', title: '护送导出' });
  escort.meta.intro = '第一章·余烬\n第二章·长夜';
  escort.meta.ending = '终章·黎明';
  const escortHtml = buildStandaloneHtml(escort, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(escortHtml.includes('护送灵火沿路径前行'));
  assert.ok(escortHtml.includes('敌人会绕过主角直扑灵火'));
  assert.ok(escortHtml.includes('灵弓普攻自动瞄准最近敌人射出灵箭'));
  assert.ok(escortHtml.includes('序章：第一章·余烬 / 第二章·长夜'));
  assert.ok(escortHtml.includes('结局：终章·黎明'));
  assert.ok(!escortHtml.includes('余烬祭坛'), '护送没有波次，不应写入祭坛说明');

  const capture = buildGameFromTemplate('capture', { id: 'export-capture', title: '占点导出' });
  const captureHtml = buildStandaloneHtml(capture, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(captureHtml.includes('占领全部'));
  assert.ok(captureHtml.includes('影刃冲刺会穿过敌人造成伤害并标记破绽'));
  assert.ok(captureHtml.includes('精英怪物随机携带迅捷、护盾、分裂、爆裂、狂怒、冰环、投石、再生词缀'));
  assert.ok(captureHtml.includes('套装 2 / 3 / 5 件逐档激活'));

  const gate = buildGameFromTemplate('gate', { id: 'export-gate', title: '选门导出' });
  const gateHtml = buildStandaloneHtml(gate, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(gateHtml.includes('命运之门'));
  assert.ok(gateHtml.includes('血誓诅咒之门'));
  assert.ok(!gateHtml.includes('余烬祭坛'), '命运之门玩法以选门替代祭坛');

  const standard = buildGameFromTemplate('standard', { id: 'export-standard', title: '标准导出' });
  const standardHtml = buildStandaloneHtml(standard, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(standardHtml.includes('余烬祭坛'));
  assert.ok(standardHtml.includes('血月来袭、金雨之夜、猎杀令或疾风之夜'));

  const challenge = buildGameFromTemplate('challenge', { id: 'export-challenge', title: '挑战导出' });
  const challengeHtml = buildStandaloneHtml(challenge, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(challengeHtml.includes('倒计时归零即失败'));
  assert.ok(challengeHtml.includes('挑战词缀：狂热战意 · 精英入侵'));
  assert.ok(challengeHtml.includes('时间、承伤、连击与无伤全清四项加权'));
  assert.ok(challengeHtml.includes('S 级需剩余 35% 以上满分'));
  assert.ok(!challengeHtml.includes('余烬祭坛'), '沙漏试炼默认关闭祭坛，导出说明不应写入祭坛段落');

  const endless = buildGameFromTemplate('endless', { id: 'export-endless', title: '无尽导出' });
  const endlessHtml = buildStandaloneHtml(endless, engine, { mode: 'lite', engineGzipBase64: 'AA==' });
  assert.ok(endlessHtml.includes('循环往复、永不终结'));
  assert.ok(endlessHtml.includes('末波追加一位轮换首领（首轮末波即会登场）'));
  assert.ok(endlessHtml.includes('六位首领按固定顺序逐轮轮换'));
  assert.ok(endlessHtml.includes('每波都会在每个普通出怪组中追加 2 只敌人并略微收紧出怪间隔、额外追加 1 名精英'));
  assert.ok(endlessHtml.includes('余烬祭坛'));
});
