// 本轮可玩性增强回归测试：余烬援助、余烬印记、牌组防卡关校验与修复、六项新基础恩赐及新成就。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { validateGameConfig, autoFixGameConfig } from '../src/game/validate.ts';
import { computeStats } from '../src/game/progression.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { BUILTIN_EXAMPLES, buildExampleConfig } from '../src/studio/examples.ts';
import { ACHIEVEMENTS, emptyMetaProgress, evaluateAchievements, normalizeMetaProgress } from '../src/game/achievements.ts';

// 每个测试前清空伪 localStorage 与 appStorage 内存兜底，并允许按需让指定键写入失败。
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
const { appStorage, DEFAULT_CONTROL_PREFS, normalizeControlPrefs, loadControlPrefs, saveControlPrefs, CONTROL_PREFS_KEY } =
  await import('../src/game/prefs.ts');
const assist = await import('../src/game/assist.ts');
const marks = await import('../src/game/marks.ts');

beforeEach(() => {
  localBacking.clear();
  for (const key of appStorage.keys()) appStorage.removeItem(key);
  failWhen = null;
});

// 克隆一份牌组模板配置并覆盖指定编号，避免测试间共享归一化引用。
function deckConfig(id, mutate) {
  const config = buildGameFromTemplate('deck', { id, title: `牌组测试 ${id}` });
  if (mutate) mutate(config);
  return config;
}

// 统计指定配置的牌组校验错误。
function deckErrors(config) {
  return validateGameConfig(config).filter((issue) => issue.section === 'deck' && issue.severity === 'error');
}

test('余烬援助：等级解析、增益数值、牌组专用加成与文案一致', () => {
  assert.equal(assist.clampAssistLevel(-1), 0);
  assert.equal(assist.clampAssistLevel(99), assist.ASSIST_MAX_LEVEL);
  assert.equal(assist.clampAssistLevel(2.6), 3);
  assert.equal(assist.clampAssistLevel(Number.NaN), 0);

  assert.equal(assist.resolveAssistLevel('auto', 0), 0);
  assert.equal(assist.resolveAssistLevel('auto', 1), 1);
  assert.equal(assist.resolveAssistLevel('auto', 2), 2);
  assert.equal(assist.resolveAssistLevel('auto', 9), 3);
  assert.equal(assist.resolveAssistLevel('off', 5), 0);
  assert.equal(assist.resolveAssistLevel('on', 0), 2);
  assert.equal(assist.resolveAssistLevel('on', 3), 3);
  assert.equal(assist.resolveAssistLevel('off', 5, 2), 2, '显式等级优先于模式');

  const bonus = assist.assistBonusForLevel(2);
  assert.equal(bonus.level, 2);
  assert.equal(bonus.attackPct, 0.2);
  assert.equal(bonus.maxHpPct, 0.3);
  assert.equal(bonus.goldGainPct, 0.2);
  assert.equal(bonus.xpGainPct, 0.2);
  assert.equal(bonus.damageReduction, 0.08);
  assert.equal(bonus.moveSpeedPct, 0.1);
  assert.deepEqual(assist.assistBonusForLevel(0), {
    level: 0,
    attackPct: 0,
    maxHpPct: 0,
    goldGainPct: 0,
    xpGainPct: 0,
    damageReduction: 0,
    moveSpeedPct: 0,
  });

  assert.equal(assist.formatAssistSummary(0), '');
  assert.equal(assist.formatAssistSummary(2), '余烬援助 Lv.2：攻击 +20% · 生命 +30% · 金币 +20%');
  assert.equal(assist.assistDeckMaxHp(100, 3), 175, '牌组三级援助生命加成应为 75%');
  assert.equal(assist.assistDeckMaxHp(100, 0), 100);
  assert.equal(assist.assistDeckGold(2), 50);
  assert.equal(assist.formatAssistSummary(2, true), '余烬援助 Lv.2（牌组）：生命 +50% · 起始金币 +50');

  const snapshot = assist.buildAssistSnapshot('auto', 5, 1);
  assert.deepEqual(snapshot, { mode: 'auto', level: 1, streak: 5, autoLevel: 3 });
  assert.deepEqual(assist.buildAssistSnapshot('bogus', -5), { mode: 'auto', level: 0, streak: 0, autoLevel: 0 });
});

test('余烬援助：连败计数按记录键独立持久化，胜利清零且存储损坏可回退', () => {
  assert.equal(assist.loadDefeatStreak('alpha'), 0);
  assert.equal(assist.recordDefeatStreak('alpha'), 1);
  assert.equal(assist.recordDefeatStreak('alpha'), 2);
  assert.equal(assist.recordDefeatStreak('beta'), 1);
  assert.equal(assist.loadDefeatStreak('alpha'), 2);
  assert.equal(assist.loadDefeatStreak('beta'), 1);
  assert.deepEqual(JSON.parse(appStorage.getItem(assist.ASSIST_STORAGE_KEY)), { alpha: 2, beta: 1 });

  assist.clearDefeatStreak('alpha');
  assert.equal(assist.loadDefeatStreak('alpha'), 0);
  assert.equal(assist.loadDefeatStreak('beta'), 1, '清空单个记录键不应影响其他作品');

  appStorage.setItem(assist.ASSIST_STORAGE_KEY, '{bad json');
  assert.equal(assist.loadDefeatStreak('beta'), 0, '损坏存储应回退空表');
  appStorage.setItem(assist.ASSIST_STORAGE_KEY, JSON.stringify([1, 2, 3]));
  assert.equal(assist.loadDefeatStreak('beta'), 0);
  appStorage.setItem(assist.ASSIST_STORAGE_KEY, JSON.stringify({ alpha: 'x', beta: 200 }));
  assert.equal(assist.loadDefeatStreak('alpha'), 0);
  assert.equal(assist.loadDefeatStreak('beta'), 99, '连败计数上限为 99');

  failWhen = () => true;
  assert.doesNotThrow(() => assist.recordDefeatStreak('alpha'));
  assert.doesNotThrow(() => assist.clearDefeatStreak('alpha'));
  failWhen = null;
});

test('操控设置：援助模式默认为自动并正确归一化与持久化', () => {
  assert.equal(DEFAULT_CONTROL_PREFS.assistMode, 'auto');
  assert.equal(normalizeControlPrefs(null).assistMode, 'auto');
  assert.equal(normalizeControlPrefs({ assistMode: 'on' }).assistMode, 'on');
  assert.equal(normalizeControlPrefs({ assistMode: 'off' }).assistMode, 'off');
  assert.equal(normalizeControlPrefs({ assistMode: 'always' }).assistMode, 'auto');

  const saved = saveControlPrefs({ assistMode: 'off' });
  assert.equal(saved.assistMode, 'off');
  assert.equal(loadControlPrefs().assistMode, 'off');
  const raw = JSON.parse(appStorage.getItem(CONTROL_PREFS_KEY));
  assert.equal(raw.assistMode, 'off');
  assert.equal(saveControlPrefs({ assistMode: 'on' }).assistMode, 'on');
  assert.equal(loadControlPrefs().assistMode, 'on');
});

test('余烬印记：0–10 级数值、上限裁剪与文案', () => {
  assert.equal(marks.EMBER_MARK_MAX, 10);
  assert.equal(marks.clampEmberMark(-3), 0);
  assert.equal(marks.clampEmberMark(11), 10);
  assert.equal(marks.clampEmberMark(Number.NaN), 0);

  const zero = marks.emberMarkBonus(0);
  assert.deepEqual(zero, {
    mark: 0,
    enemyHpMul: 1,
    enemyDamageMul: 1,
    enemySpeedMul: 1,
    scoreMul: 1,
    scoreBonusPct: 0,
    goldGainPct: 0,
  });

  const five = marks.emberMarkBonus(5);
  assert.equal(five.enemyHpMul, 1.5);
  assert.equal(five.enemyDamageMul, 1.3);
  assert.ok(Math.abs(five.enemySpeedMul - 1.1) < 1e-9);
  assert.equal(five.scoreMul, 2.25);
  assert.equal(five.goldGainPct, 0.25);

  const ten = marks.emberMarkBonus(99);
  assert.equal(ten.mark, 10);
  assert.equal(ten.enemyHpMul, 2);
  assert.equal(ten.enemyDamageMul, 1.6);
  assert.equal(ten.enemySpeedMul, 1.2, '移速加成上限为 20%');
  assert.equal(ten.scoreMul, 3.5);

  assert.equal(marks.formatEmberMarkSummary(0), '');
  assert.equal(marks.formatEmberMarkSummary(2), '余烬印记 Lv.2：敌人生命 +20% · 伤害 +12% · 评分 +50%');
  assert.match(marks.formatEmberMarkSummary(10), /Lv\.10.*生命 \+100%.*伤害 \+60%.*评分 \+250%/);
  assert.equal(marks.formatEmberMarkTitle(0), '余烬印记 Lv.0（通关后逐级提升）');
  assert.equal(marks.formatEmberMarkTitle(2), '余烬印记 Lv.2（敌血+20% 敌伤+12% 评分+50%）');
});

test('余烬印记：通关逐级提升、满级停止、按作品独立记录并可清空', () => {
  assert.equal(marks.loadEmberMark('stage'), 0);
  const first = marks.recordEmberVictory('stage');
  assert.deepEqual(first, { before: 0, after: 1, promoted: true });
  assert.equal(marks.loadEmberMark('stage'), 1);
  for (let expected = 2; expected <= 10; expected += 1) {
    const promoted = marks.recordEmberVictory('stage');
    assert.equal(promoted.after, expected);
    assert.equal(promoted.promoted, true);
  }
  const capped = marks.recordEmberVictory('stage');
  assert.deepEqual(capped, { before: 10, after: 10, promoted: false });
  assert.equal(marks.loadEmberMark('stage'), 10);
  assert.equal(marks.loadEmberMark('other'), 0);

  marks.recordEmberVictory('other');
  marks.clearEmberMarks('stage');
  assert.equal(marks.loadEmberMark('stage'), 0);
  assert.equal(marks.loadEmberMark('other'), 1);
  marks.clearEmberMarks();
  assert.equal(marks.loadEmberMark('other'), 0);

  assert.deepEqual(marks.recordEmberVictory(''), { before: 0, after: 0, promoted: false });
  appStorage.setItem(marks.EMBER_MARK_STORAGE_KEY, 'not-json');
  assert.equal(marks.loadEmberMark('stage'), 0);
  appStorage.setItem(marks.EMBER_MARK_STORAGE_KEY, JSON.stringify({ stage: 99, other: -2 }));
  assert.equal(marks.loadEmberMark('stage'), 10, '读取时裁剪到上限 10');
  assert.equal(marks.loadEmberMark('other'), 0);
  failWhen = () => true;
  assert.doesNotThrow(() => marks.recordEmberVictory('stage'));
  failWhen = null;
});

test('牌组防卡关校验：拦截无可用牌、无伤害牌与伤害牌费用过高的起始牌组', () => {
  const base = deckConfig('deck-valid');
  assert.equal(deckErrors(base).length, 0, '默认牌组模板不应有牌组校验错误');

  const statusOnly = deckConfig('deck-status', (config) => {
    config.deck.startingDeck = [
      { cardId: 'wound', count: 5 },
      { cardId: 'burn', count: 5 },
    ];
  });
  const statusIssues = deckErrors(statusOnly);
  assert.equal(statusIssues.length, 1);
  assert.match(statusIssues[0].message, /没有可打出的卡牌/);
  assert.equal(statusIssues[0].path, 'deck.startingDeck');

  const noDamage = deckConfig('deck-nodeck-damage', (config) => {
    config.deck.startingDeck = [{ cardId: 'defend', count: 10 }];
  });
  const noDamageIssues = deckErrors(noDamage);
  assert.equal(noDamageIssues.length, 1);
  assert.match(noDamageIssues[0].message, /没有任何可以造成伤害的卡牌/);

  const tooExpensive = deckConfig('deck-cost', (config) => {
    config.rules.deck.energy = 2;
    config.deck.startingDeck = [
      { cardId: 'incinerate', count: 1 },
      { cardId: 'defend', count: 4 },
    ];
  });
  const costIssues = deckErrors(tooExpensive);
  assert.equal(costIssues.length, 1);
  assert.match(costIssues[0].message, /伤害牌费用都高于每回合 2 点能量/);
  assert.match(costIssues[0].message, /最低 3 费/);

  // 全部为状态或诅咒牌时不应同时报「没有伤害牌」，只给出最直接的卡关原因。
  const mixed = deckConfig('deck-mixed', (config) => {
    config.deck.startingDeck = [
      { cardId: 'wound', count: 2 },
      { cardId: 'defend', count: 2 },
    ];
  });
  const mixedIssues = deckErrors(mixed);
  assert.equal(mixedIssues.length, 1);
  assert.match(mixedIssues[0].message, /没有任何可以造成伤害的卡牌/);
});

test('牌组一键修复：自动补入攻击牌并抬高能量，修复后不再存在牌组卡关错误', () => {
  // 只有防御牌：补入攻击牌，且若补入牌费用高于当前能量则同步抬高能量。
  const onlyDefend = deckConfig('deck-fix-defend', (config) => {
    config.rules.deck.energy = 1;
    config.deck.startingDeck = [{ cardId: 'defend', count: 5 }];
  });
  const fixedDefend = autoFixGameConfig(onlyDefend);
  assert.equal(fixedDefend.changed, true);
  assert.equal(deckErrors(fixedDefend.config).length, 0);
  const added = fixedDefend.config.deck.startingDeck.find((entry) => {
    const card = fixedDefend.config.deck.cards.find((item) => item.id === entry.cardId);
    return card && card.type !== 'status' && card.type !== 'curse' && ((card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0);
  });
  assert.ok(added, '应补入可造成伤害的卡牌');
  const addedDef = fixedDefend.config.deck.cards.find((item) => item.id === added.cardId);
  assert.ok(addedDef && (addedDef.cost === 'X' || addedDef.cost <= fixedDefend.config.rules.deck.energy), '补入的伤害牌必须在当前能量下可打出');

  // 伤害牌费用 3、能量 1、另有 1 费防御牌：能量应抬到 3，而不是只满足「有牌可打」。
  const expensive = deckConfig('deck-fix-cost', (config) => {
    config.rules.deck.energy = 1;
    config.deck.startingDeck = [
      { cardId: 'incinerate', count: 1 },
      { cardId: 'defend', count: 4 },
    ];
  });
  const fixedCost = autoFixGameConfig(expensive);
  assert.equal(fixedCost.changed, true);
  assert.equal(fixedCost.config.rules.deck.energy, 3);
  assert.equal(deckErrors(fixedCost.config).length, 0);

  // 全状态牌起始牌组：补入一张可打出的伤害牌并保持校验通过。
  const allStatus = deckConfig('deck-fix-status', (config) => {
    config.rules.deck.energy = 7;
    config.deck.startingDeck = [
      { cardId: 'wound', count: 3 },
      { cardId: 'burn', count: 3 },
    ];
  });
  const fixedStatus = autoFixGameConfig(allStatus);
  assert.equal(deckErrors(fixedStatus.config).length, 0);

  // 模板自带牌表中没有任何伤害牌时，应从默认牌库补齐一张攻击牌。
  const customNoDamage = deckConfig('deck-fix-custom', (config) => {
    config.deck.cards = config.deck.cards.filter((card) => !((card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0));
    config.deck.startingDeck = [{ cardId: 'defend', count: 5 }];
  });
  const fixedCustom = autoFixGameConfig(customNoDamage);
  assert.equal(deckErrors(fixedCustom.config).length, 0);
  assert.ok(
    fixedCustom.config.deck.cards.some((card) => card.type !== 'status' && card.type !== 'curse' && ((card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0)),
    '应自动补入默认牌库中的攻击牌',
  );
});

test('六项新基础恩赐：全部模板共享、编号名称唯一且各项加成按层数生效', () => {
  const config = createDefaultGameConfig();
  const ids = config.boons.map((boon) => boon.id);
  const names = config.boons.map((boon) => boon.name);
  assert.equal(new Set(ids).size, ids.length, '恩赐编号不可重复');
  assert.equal(new Set(names).size, names.length, '恩赐名称不可重复');
  assert.equal(ids.length, 24, '基础恩赐池应为 24 项');
  const newIds = ['berserk', 'renewal', 'keen', 'tribute', 'warden', 'overload'];
  for (const id of newIds) assert.ok(ids.includes(id), `基础恩赐应包含 ${id}`);
  assert.equal(validateGameConfig(config).filter((issue) => issue.section === 'boons' && issue.severity === 'error').length, 0);

  // 新恩赐需进入各模板的恩赐池（标准模板：基础 24 + 专属 4）。
  const standard = buildGameFromTemplate('standard', { id: 'new-boons-standard', title: '新恩赐测试' });
  for (const id of newIds) assert.ok(standard.boons.some((boon) => boon.id === id), `标准模板应包含 ${id}`);
  for (const example of BUILTIN_EXAMPLES) {
    const exampleConfig = buildExampleConfig(example.id);
    assert.ok(exampleConfig, `示例 ${example.id} 应可构建`);
    assert.equal(validateGameConfig(exampleConfig).filter((issue) => issue.severity === 'error').length, 0, `示例 ${example.id} 不应存在校验错误`);
  }

  const base = computeStats(1, {}, {}, config);
  const approx = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}：期望 ${expected}，实际 ${actual}`);

  const berserk1 = computeStats(1, {}, { berserk: 1 }, config);
  approx(berserk1.attack, base.attack * 1.08, '狂潮 1 层攻击');
  approx(berserk1.attackSpeed, base.attackSpeed * 1.06, '狂潮 1 层攻速');
  const berserk4 = computeStats(1, {}, { berserk: 4 }, config);
  approx(berserk4.attack, base.attack * 1.32, '狂潮 4 层攻击');
  approx(berserk4.attackSpeed, base.attackSpeed * 1.24, '狂潮 4 层攻速');

  const renewal4 = computeStats(1, {}, { renewal: 4 }, config);
  approx(renewal4.maxHp, base.maxHp + 120, '回春 4 层生命上限');
  approx(renewal4.healOnKill, 0.016, '回春 4 层击杀回复');

  const keen4 = computeStats(1, {}, { keen: 4 }, config);
  approx(keen4.crit, base.crit + 0.2, '锐眼 4 层暴击率');
  approx(keen4.critDamage, base.critDamage + 0.48, '锐眼 4 层暴击伤害');

  const tribute4 = computeStats(1, {}, { tribute: 4 }, config);
  approx(tribute4.goldGain, 0.4, '战利品 4 层金币获取');
  approx(tribute4.xpGain, 0.4, '战利品 4 层经验获取');

  const warden4 = computeStats(1, {}, { warden: 4 }, config);
  approx(warden4.damageReduction, 0.12, '守望者 4 层减伤');
  approx(warden4.maxHp, base.maxHp * 1.24, '守望者 4 层生命上限乘区');

  const overload4 = computeStats(1, {}, { overload: 4 }, config);
  approx(overload4.skillPower, base.skillPower * 1.48, '过载 4 层技能伤害');
  approx(overload4.cooldown, base.cooldown + 0.16, '过载 4 层冷却缩减');

  // 超过最大层数时按 4 层封顶。
  approx(computeStats(1, {}, { berserk: 99 }, config).attackSpeed, base.attackSpeed * 1.24, '狂潮层数应受 maxStacks 封顶');
});

test('新成就与进度字段：余烬援助通关、印记 Lv.3 与 Lv.10 可评估并随进度归一化', () => {
  const newIds = ['assist_rise', 'mark_tempered', 'mark_overlord'];
  for (const id of newIds) assert.ok(ACHIEVEMENTS.some((item) => item.id === id), `成就列表应包含 ${id}`);
  const progress = emptyMetaProgress();
  assert.ok(!evaluateAchievements(progress).some((id) => newIds.includes(id)));
  progress.assistClears = 1;
  progress.emberMarkBest = 3;
  const level3 = evaluateAchievements(progress);
  assert.ok(level3.includes('assist_rise'));
  assert.ok(level3.includes('mark_tempered'));
  assert.ok(!level3.includes('mark_overlord'));
  progress.emberMarkBest = 10;
  assert.ok(evaluateAchievements(progress).includes('mark_overlord'));

  const normalized = normalizeMetaProgress({ emberMarkBest: 99, assistClears: 3 });
  assert.equal(normalized.emberMarkBest, 10);
  assert.equal(normalized.assistClears, 3);
  assert.equal(normalizeMetaProgress({ emberMarkBest: -1 }).emberMarkBest, 0);
});
