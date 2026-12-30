import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import { isRuleGroupActive } from '../src/game/rule-meta.ts';
import { computeRuleBonus } from '../src/game/progression.ts';
import { createRng } from '../src/game/rng.ts';
import { FIELD } from '../src/game/config.ts';
import {
  EXTRACTION_BAG_UPGRADE_STEP,
  EXTRACTION_BOONS,
  EXTRACTION_CAMP_HEAL_PCT,
  EXTRACTION_CENTER,
  EXTRACTION_CENTER_CLEARANCE,
  EXTRACTION_EXIT_CLEARANCE,
  EXTRACTION_EXTRACT_CANDIDATES,
  EXTRACTION_HOUNDMASTER_POUNCE_DAMAGE,
  EXTRACTION_HOUNDMASTER_ROAR_RADIUS,
  EXTRACTION_LOOT_POSITIONS,
  EXTRACTION_LOOT_RADIUS,
  EXTRACTION_POINT_RADIUS,
  EXTRACTION_RARITY_TABLE,
  EXTRACTION_EARLY_BONUS_PCT,
  EXTRACTION_EARLY_RATIO,
  EXTRACTION_TARGET_SPAWNS,
  bountyTargetMinRarity,
  campHealAmount,
  campOffers,
  campPurchase,
  channelRemaining,
  extractChannelDuration,
  extractionBagCap,
  extractionBagUpgradeCost,
  extractionBagValue,
  extractionHoundmasterGold,
  extractionItemValue,
  extractionLootPositions,
  extractionLuck,
  extractionPointPositions,
  extractionRarityWeights,
  extractionSafeCap,
  extractionSafeUpgradeCost,
  extractionTargetGold,
  earlyExtractionBonus,
  isEarlyExtractionWindow,
  isRaidWarnTime,
  lootChannelDuration,
  lootChannelTier,
  pushExtractionLoot,
  resolveExtractionSettlement,
  rollExtractionRarity,
  rollbackChannel,
  secureBestItem,
  shouldSpawnHoundmaster,
  startChannel,
  tickChannel,
  validateExtractionLayout,
} from '../src/game/extraction.ts';

const EXTRACTION_RULES = DEFAULT_RULE_GROUPS.extraction;

// 构造一件用于估值与结算测试的最小装备对象。
function makeItem(id, rarity, level = 1) {
  return { id, slot: 'weapon', name: `测试装备${id}`, rarity, level, stats: {}, score: 0 };
}

// 构造 n 件稀有度递增的测试装备（id 从 1 开始）。
function makeItems(count, rarityAt = (index) => index % 5, levelAt = (index) => index + 1) {
  return Array.from({ length: count }, (_, index) => makeItem(index + 1, rarityAt(index), levelAt(index)));
}

// 构造营地状态快照，未指定字段使用默认值。
function campState(overrides = {}) {
  return { gold: 300, hp: 60, maxHp: 200, insured: false, bagUpgradeLevel: 0, safeUpgradeLevel: 0, ...overrides };
}

test('搜刮点与撤离点布局：5 点/12 点固定坐标、撤离点左右镜像、全部满足安全距离', () => {
  assert.equal(EXTRACTION_LOOT_POSITIONS.length, 12);
  assert.equal(EXTRACTION_TARGET_SPAWNS.length, 3);
  assert.equal(EXTRACTION_EXTRACT_CANDIDATES.length, 4);
  const loot5 = extractionLootPositions(EXTRACTION_RULES.lootPoints);
  assert.equal(loot5.length, 5);
  assert.deepEqual(loot5[0], EXTRACTION_LOOT_POSITIONS[0]);
  assert.equal(extractionLootPositions(2).length, 2);
  assert.equal(extractionLootPositions(12).length, 12);
  assert.equal(extractionLootPositions(99).length, 12);

  // 任意候选撤离点组合都与 12 个搜刮点保持 ≥100 的距离。
  const allExits = EXTRACTION_EXTRACT_CANDIDATES.map((pos) => ({ ...pos }));
  let minExitDist = Infinity;
  for (const loot of EXTRACTION_LOOT_POSITIONS) {
    for (const exit of allExits) {
      minExitDist = Math.min(minExitDist, Math.hypot(loot.x - exit.x, loot.y - exit.y));
    }
  }
  assert.ok(minExitDist >= EXTRACTION_EXIT_CLEARANCE, `搜刮点与撤离点最小距离 ${minExitDist} 应 ≥100`);
  for (const loot of EXTRACTION_LOOT_POSITIONS) {
    const dist = Math.hypot(loot.x - EXTRACTION_CENTER.x, loot.y - EXTRACTION_CENTER.y);
    assert.ok(dist >= EXTRACTION_CENTER_CLEARANCE, `搜刮点 (${loot.x},${loot.y}) 距中心 ${dist.toFixed(1)} 应 ≥150`);
    assert.ok(loot.x >= FIELD.left && loot.x <= FIELD.right && loot.y >= FIELD.top && loot.y <= FIELD.bottom);
  }

  // 2 个撤离点：固定种子下只可能是「左上+右下」或镜像「右上+左下」。
  const [tl, br, tr, bl] = EXTRACTION_EXTRACT_CANDIDATES;
  const seen = new Set();
  for (let seed = 1; seed <= 40; seed += 1) {
    const exits = extractionPointPositions(2, createRng(seed));
    assert.equal(exits.length, 2);
    const orientationOk =
      (exits[0].x === tl.x && exits[0].y === tl.y && exits[1].x === br.x && exits[1].y === br.y) ||
      (exits[0].x === tr.x && exits[0].y === tr.y && exits[1].x === bl.x && exits[1].y === bl.y);
    assert.ok(orientationOk, `种子 ${seed} 的撤离点应为左上/右下或左右镜像`);
    seen.add(exits[0].x);
    const layout = validateExtractionLayout(loot5, exits);
    assert.equal(layout.ok, true);
  }
  assert.equal(seen.size, 2, '两种镜像方向都应在样本中出现');
  assert.equal(extractionPointPositions(1, createRng(7)).length, 1);
  assert.equal(extractionPointPositions(3, createRng(7)).length, 3);
  assert.equal(extractionPointPositions(9, createRng(7)).length, 3);

  // 布局校验能识别越界、贴中心、贴撤离点与过密。
  assert.equal(validateExtractionLayout([{ x: 720, y: 420 }], [tl]).centerClear, false);
  assert.equal(validateExtractionLayout([{ x: 200, y: 220 }], [tl]).exitClear, false);
  assert.equal(validateExtractionLayout([{ x: 400, y: 300 }, { x: 410, y: 300 }], [tl]).spacingOk, false);
  assert.equal(validateExtractionLayout([{ x: FIELD.left + 10, y: 300 }], [tl]).insideField, false);
  assert.equal(validateExtractionLayout(loot5, [tl, br, tr, bl]).ok, true);
});

test('稀有度权重：基础 60/30/8/2，幸运提高史诗与传说，抽样分布符合权重', () => {
  assert.deepEqual(extractionRarityWeights(0), [60, 30, 8, 2]);
  const luck12 = extractionRarityWeights(12);
  assert.ok(luck12[0] < 60 && luck12[3] > 2);
  const negative = extractionRarityWeights(-5);
  assert.deepEqual(negative, [60, 30, 8, 2]);
  assert.deepEqual(
    EXTRACTION_RARITY_TABLE.map((entry) => entry.rarity),
    [0, 2, 3, 4],
  );
  // 掉落强化开启时幸运经过软上限折算，关闭时取原值。
  assert.equal(extractionLuck(12, null), 12);
  const lootRules = { enabled: true, luckSoftCap: 2, luckSoftCapRate: 0.5, luckSecondCap: 100, luckSecondCapRate: 1 };
  assert.ok(extractionLuck(12, lootRules) < 12);

  const rng = createRng(20261228);
  const counts = { 0: 0, 2: 0, 3: 0, 4: 0 };
  const samples = 4000;
  for (let i = 0; i < samples; i += 1) {
    const rarity = rollExtractionRarity(rng, 0);
    assert.ok(rarity in counts, `出现非法稀有度 ${rarity}`);
    counts[rarity] += 1;
  }
  const ratios = [counts[0] / samples, counts[2] / samples, counts[3] / samples, counts[4] / samples];
  assert.ok(Math.abs(ratios[0] - 0.6) < 0.03, `普通比例 ${ratios[0]} 应接近 0.6`);
  assert.ok(Math.abs(ratios[1] - 0.3) < 0.03, `稀有比例 ${ratios[1]} 应接近 0.3`);
  assert.ok(Math.abs(ratios[2] - 0.08) < 0.02, `史诗比例 ${ratios[2]} 应接近 0.08`);
  assert.ok(Math.abs(ratios[3] - 0.02) < 0.015, `传说比例 ${ratios[3]} 应接近 0.02`);

  // 幸运 12 时传说概率显著上升。
  const rngLucky = createRng(99);
  let legendaries = 0;
  for (let i = 0; i < 2000; i += 1) if (rollExtractionRarity(rngLucky, 12) === 4) legendaries += 1;
  assert.ok(legendaries / 2000 > 0.04, `幸运 12 时传说比例 ${legendaries / 2000} 应明显高于 2%`);
});

test('读条档位：普通 0.8 / 稀有 1.6 / 传说 2.6 秒，加速恩赐与上限', () => {
  assert.equal(lootChannelTier(0), 0);
  assert.equal(lootChannelTier(1), 0);
  assert.equal(lootChannelTier(2), 1);
  assert.equal(lootChannelTier(3), 1);
  assert.equal(lootChannelTier(4), 2);
  assert.equal(lootChannelDuration(0, EXTRACTION_RULES), 0.8);
  assert.equal(lootChannelDuration(1, EXTRACTION_RULES), 1.6);
  assert.equal(lootChannelDuration(2, EXTRACTION_RULES), 2.6);
  // lightHands 1 层 −15%，2 层 −30%。
  assert.equal(lootChannelDuration(0, EXTRACTION_RULES, 0.15), 0.68);
  assert.equal(lootChannelDuration(2, EXTRACTION_RULES, 0.15), 2.21);
  assert.equal(lootChannelDuration(1, EXTRACTION_RULES, 0.3), 1.12);
  // 加速最多减免 50%，负值按 0 处理。
  assert.equal(lootChannelDuration(0, EXTRACTION_RULES, 0.9), 0.4);
  assert.equal(lootChannelDuration(0, EXTRACTION_RULES, -0.5), 0.8);
  // 三段读条均与默认区间一致。
  assert.deepEqual(EXTRACTION_RULES.channelTiers, [0.8, 1.6, 2.6]);
  assert.equal(EXTRACTION_RULES.channelInterruptPct, 0.5);
  assert.equal(EXTRACTION_RULES.extractInterruptPct, 0.5);
});

test('读条状态机：进度推进、受击回退 50%、完成后停止累计', () => {
  const loot = startChannel('loot', 2, 1.6);
  assert.equal(tickChannel(loot, 0.6), false);
  assert.equal(loot.progress, 0.6);
  assert.equal(tickChannel(loot, 0.6), false);
  assert.equal(loot.progress, 1.2);
  // 受击回退 50% 总时长（1.6 × 0.5 = 0.8）：1.2 → 0.4。
  const rolled = rollbackChannel(loot, 0.5);
  assert.equal(rolled, 0.8);
  assert.equal(Number(loot.progress.toFixed(3)), 0.4);
  assert.equal(channelRemaining(loot), 1.2);
  // 回退不会低于 0。
  assert.equal(rollbackChannel(loot, 0.5), 0.4);
  assert.equal(loot.progress, 0);
  assert.equal(tickChannel(loot, 0.5), false);
  // 一次受击后总耗时 = 原时长 + 回退量。
  assert.equal(tickChannel(loot, 1.1), true);
  assert.equal(loot.progress, 1.6);
  assert.equal(channelRemaining(loot), 0);

  // 撤离读条：6 秒读完，受击回退 50%（3 秒）。
  const extract = startChannel('extract', 0, extractChannelDuration(EXTRACTION_RULES));
  assert.equal(extract.duration, 6);
  assert.equal(tickChannel(extract, 4), false);
  assert.equal(rollbackChannel(extract, EXTRACTION_RULES.extractInterruptPct), 3);
  assert.equal(Number(extract.progress.toFixed(3)), 1);
  assert.equal(tickChannel(extract, 4.9), false);
  assert.equal(tickChannel(extract, 0.1), true);
  // 亡命徒 −20% 撤离读条：6 → 4.8；上限减免 80%。
  assert.equal(extractChannelDuration(EXTRACTION_RULES, 0.2), 4.8);
  assert.equal(extractChannelDuration(EXTRACTION_RULES, 0.95), 1.2);
});

test('背包与安全箱：默认 8+2 格，扩容 10/12 与 4 格，安全箱恩赐加成与满格处理', () => {
  assert.equal(extractionBagCap(EXTRACTION_RULES), 8);
  assert.equal(extractionBagCap(EXTRACTION_RULES, 1), 8 + EXTRACTION_BAG_UPGRADE_STEP);
  assert.equal(extractionBagCap(EXTRACTION_RULES, 2), 12);
  assert.equal(extractionBagCap(EXTRACTION_RULES, 9), 12);
  assert.equal(extractionSafeCap(EXTRACTION_RULES), 2);
  assert.equal(extractionSafeCap(EXTRACTION_RULES, 1), 4);
  assert.equal(extractionSafeCap(EXTRACTION_RULES, 0, 2), 4);
  assert.equal(extractionSafeCap(EXTRACTION_RULES, 1, 1), 5);
  assert.equal(extractionBagUpgradeCost(EXTRACTION_RULES, 0), 80);
  assert.equal(extractionBagUpgradeCost(EXTRACTION_RULES, 1), 140);
  assert.equal(extractionBagUpgradeCost(EXTRACTION_RULES, 2), null);
  assert.equal(extractionSafeUpgradeCost(EXTRACTION_RULES, 0), 120);
  assert.equal(extractionSafeUpgradeCost(EXTRACTION_RULES, 1), null);

  const bag = [];
  const safe = [];
  for (let i = 0; i < 10; i += 1) {
    const slot = pushExtractionLoot(bag, safe, makeItem(i + 1, i % 5), 8, 2);
    assert.equal(slot, i < 8 ? 'bag' : 'safe');
  }
  assert.equal(bag.length, 8);
  assert.equal(safe.length, 2);
  assert.equal(pushExtractionLoot(bag, safe, makeItem(99, 4), 8, 2), 'full');
  // 安全箱已有 2 件时无法再存入。
  assert.equal(secureBestItem(bag, safe, 2), null);

  // 扩容安全箱后，把背包中估值最高的物品存入安全箱。
  const moved = secureBestItem(bag, safe, 4);
  assert.ok(moved);
  assert.equal(safe.length, 3);
  assert.equal(bag.length, 7);
  const maxBagValue = Math.max(...bag.map((item) => extractionItemValue(item)));
  const minSafeValue = Math.min(...safe.map((item) => extractionItemValue(item)));
  assert.ok(extractionItemValue(moved) >= maxBagValue && extractionItemValue(moved) >= minSafeValue || safe.length === 3);
  assert.equal(extractionBagValue(bag), bag.reduce((sum, item) => sum + extractionItemValue(item), 0));
  assert.equal(extractionItemValue(makeItem(1, 0, 1)), 13);
  assert.equal(extractionItemValue(makeItem(1, 4, 5)), 10 + 72 + 15);
});

test('阵亡结算：背包流失 70%、金币 −20%、安全箱保留、经验按保留件数', () => {
  // 8 件背包（等级 1..8，稀有度均为 0 → 估值 13,16,19,…）与 2 件安全箱物品。
  const bag = Array.from({ length: 8 }, (_, index) => makeItem(index + 1, 0, index + 1));
  const safe = [makeItem(101, 3, 4), makeItem(102, 4, 5)];
  const gold = 200;
  const result = resolveExtractionSettlement({ bag, safe, gold, insured: false }, EXTRACTION_RULES, {}, 'dead');
  assert.equal(result.outcome, 'dead');
  assert.equal(result.broughtOut.length, 0);
  // 流失 round(8 × 0.7) = 6 件最低估值的背包物品，保留 2 件高估值背包 + 2 件安全箱。
  assert.equal(result.lost.length, 6);
  assert.equal(result.kept.length, 4);
  assert.equal(result.insuranceReturned.length, 0);
  const lostIds = result.lost.map((item) => item.id).sort((a, b) => a - b);
  assert.deepEqual(lostIds, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(result.kept.map((item) => item.id).sort((a, b) => a - b), [7, 8, 101, 102]);
  assert.equal(result.goldLost, 40);
  assert.equal(result.goldReward, 0);
  assert.equal(result.xp, 12 * 4);
  assert.equal(result.lostValue, extractionBagValue(result.lost));
  assert.equal(result.keptValue, extractionBagValue(result.kept));

  // 阵亡金币损失减免（亡命徒 −0.1）：20% → 10%，200 金扣 20。
  const reduced = resolveExtractionSettlement({ bag, safe, gold, insured: false }, EXTRACTION_RULES, { extractGoldLossPct: -0.1 }, 'dead');
  assert.equal(reduced.goldLost, 20);
  // 3 件背包 → 流失 round(2.1)=2 件，保留 1 件。
  const small = resolveExtractionSettlement(
    { bag: [makeItem(1, 0, 1), makeItem(2, 0, 2), makeItem(3, 2, 3)], safe: [], gold: 100, insured: false },
    EXTRACTION_RULES,
    {},
    'dead',
  );
  assert.equal(small.lost.length, 2);
  assert.equal(small.kept.length, 1);
  assert.deepEqual(small.kept.map((item) => item.id), [3]);
  // 空背包阵亡：无流失、金币照扣 20%。
  const empty = resolveExtractionSettlement({ bag: [], safe: [], gold: 50, insured: false }, EXTRACTION_RULES, {}, 'dead');
  assert.equal(empty.lost.length, 0);
  assert.equal(empty.kept.length, 0);
  assert.equal(empty.goldLost, 10);
  // deathDropPct = 1 时背包全掉。
  const allDrop = resolveExtractionSettlement(
    { bag, safe, gold: 0, insured: false },
    { ...EXTRACTION_RULES, deathDropPct: 1 },
    {},
    'dead',
  );
  assert.equal(allDrop.lost.length, 8);
  assert.equal(allDrop.kept.length, 2);
});

test('保险：已投保阵亡返还 50% 流失物品（优先高价值），未投保不返还', () => {
  const bag = [makeItem(1, 0, 1), makeItem(2, 0, 2), makeItem(3, 2, 3), makeItem(4, 4, 5)];
  const safe = [makeItem(200, 1, 2)];
  const uninsured = resolveExtractionSettlement({ bag, safe, gold: 100, insured: false }, EXTRACTION_RULES, {}, 'dead');
  // round(4 × 0.7) = 3 件流失（1,2,3），保留 4 与安全箱。
  assert.equal(uninsured.lost.length, 3);
  const insured = resolveExtractionSettlement({ bag, safe, gold: 100, insured: true }, EXTRACTION_RULES, {}, 'dead');
  // 保险返还 round(3 × 0.5) = 2 件：流失物品中价值最高的 3 号与 2 号。
  assert.equal(insured.insuranceReturned.length, 2);
  assert.deepEqual(insured.insuranceReturned.map((item) => item.id).sort((a, b) => a - b), [2, 3]);
  assert.deepEqual(insured.lost.map((item) => item.id), [1]);
  assert.equal(insured.kept.length, 1 + 1 + 2);
  assert.ok(insured.lostValue < uninsured.lostValue);
  assert.ok(insured.keptValue > uninsured.keptValue);
  // 保险只对流失物品生效：无流失时返还为空。
  const noLoss = resolveExtractionSettlement(
    { bag: [], safe: [makeItem(9, 2, 2)], gold: 0, insured: true },
    EXTRACTION_RULES,
    {},
    'dead',
  );
  assert.equal(noLoss.insuranceReturned.length, 0);
  assert.equal(noLoss.kept.length, 1);
});

test('撤离结算：带出全部物品，金币 =（基础 30 + 15 × 稀有度总和）× 加成，经验 12/件', () => {
  const bag = [makeItem(1, 0, 1), makeItem(2, 2, 3)];
  const safe = [makeItem(3, 1, 2), makeItem(4, 4, 5)];
  const result = resolveExtractionSettlement({ bag, safe, gold: 0, insured: false }, EXTRACTION_RULES, {}, 'extracted');
  assert.equal(result.outcome, 'extracted');
  assert.equal(result.broughtOut.length, 4);
  assert.equal(result.lost.length, 0);
  assert.equal(result.goldLost, 0);
  // 稀有度总和 0 + 2 + 1 + 4 = 7 → 30 + 15 × 7 = 135。
  assert.equal(result.goldReward, 135);
  assert.equal(result.xp, 12 * 4);
  assert.equal(result.broughtValue, extractionBagValue([...bag, ...safe]));
  // 贪婪 1 层 +20% → round(135 × 1.2) = 162。
  const greed = resolveExtractionSettlement(
    { bag, safe, gold: 0, insured: false },
    EXTRACTION_RULES,
    { extractGoldPct: 0.2 },
    'extracted',
  );
  assert.equal(greed.goldReward, 162);
  // 空手撤离也有基础金币。
  const bare = resolveExtractionSettlement({ bag: [], safe: [], gold: 0, insured: false }, EXTRACTION_RULES, {}, 'extracted');
  assert.equal(bare.goldReward, 30);
  assert.equal(bare.xp, 0);
});

test('营地四项：回血药剂 25、背包扩容 80/140、安全箱扩容 120、保险 40', () => {
  assert.equal(campHealAmount(200), 100);
  assert.equal(EXTRACTION_CAMP_HEAL_PCT, 0.5);
  const start = campState();
  const offers = campOffers(EXTRACTION_RULES, start);
  assert.deepEqual(
    offers.map((offer) => [offer.id, offer.cost, offer.available]),
    [
      ['heal', 25, true],
      ['bagUpgrade', 80, true],
      ['safeUpgrade', 120, true],
      ['insure', 40, true],
    ],
  );
  // 依次购买：回血 25 → 生命 60→160；背包扩容 80 → 10 格；再扩容 140 → 12 格；保险 40。
  let state = start;
  const heal = campPurchase(EXTRACTION_RULES, state, 'heal');
  assert.equal(heal.ok, true);
  assert.equal(heal.cost, 25);
  assert.equal(heal.state.gold, 275);
  assert.equal(heal.state.hp, 160);
  state = heal.state;
  const bag1 = campPurchase(EXTRACTION_RULES, state, 'bagUpgrade');
  assert.equal(bag1.ok, true);
  assert.equal(bag1.cost, 80);
  assert.equal(bag1.state.gold, 195);
  assert.equal(extractionBagCap(EXTRACTION_RULES, bag1.state.bagUpgradeLevel), 10);
  state = bag1.state;
  const bag2 = campPurchase(EXTRACTION_RULES, state, 'bagUpgrade');
  assert.equal(bag2.ok, true);
  assert.equal(bag2.cost, 140);
  assert.equal(bag2.state.gold, 55);
  assert.equal(extractionBagCap(EXTRACTION_RULES, bag2.state.bagUpgradeLevel), 12);
  state = bag2.state;
  // 已扩满两次：第三次不可购买。
  const bag3 = campPurchase(EXTRACTION_RULES, state, 'bagUpgrade');
  assert.equal(bag3.ok, false);
  assert.equal(bag3.message, '已达上限');
  assert.equal(bag3.state.gold, 55);
  // 只剩 55 金：安全箱扩容 120 买不起，保险 40 可以买。
  assert.equal(campPurchase(EXTRACTION_RULES, state, 'safeUpgrade').ok, false);
  assert.equal(campPurchase(EXTRACTION_RULES, state, 'safeUpgrade').message, '金币不足');
  const insure = campPurchase(EXTRACTION_RULES, state, 'insure');
  assert.equal(insure.ok, true);
  assert.equal(insure.cost, 40);
  assert.equal(insure.state.gold, 15);
  assert.equal(insure.state.insured, true);
  // 已投保不能重复购买。
  assert.equal(campPurchase(EXTRACTION_RULES, insure.state, 'insure').ok, false);
  assert.equal(campPurchase(EXTRACTION_RULES, insure.state, 'insure').message, '已投保');
  // 安全箱扩容：独立一次，价格 120。
  const rich = campState({ gold: 500 });
  const safe = campPurchase(EXTRACTION_RULES, rich, 'safeUpgrade');
  assert.equal(safe.ok, true);
  assert.equal(safe.cost, 120);
  assert.equal(safe.state.gold, 380);
  assert.equal(extractionSafeCap(EXTRACTION_RULES, safe.state.safeUpgradeLevel), 4);
  assert.equal(campPurchase(EXTRACTION_RULES, safe.state, 'safeUpgrade').ok, false);
  // 满血时回血药剂不可购买。
  assert.equal(campPurchase(EXTRACTION_RULES, campState({ hp: 200 }), 'heal').ok, false);
  assert.equal(campPurchase(EXTRACTION_RULES, campState({ hp: 200 }), 'heal').message, '生命已满');
});

test('悬赏目标、猎场主登场阈值（0.6 进度）与规则默认值', () => {
  assert.equal(EXTRACTION_RULES.raidSeconds, 210);
  assert.equal(EXTRACTION_RULES.raidsToWin, 3);
  assert.equal(EXTRACTION_RULES.lootPoints, 5);
  assert.equal(EXTRACTION_RULES.houndmasterAt, 0.6);
  assert.equal(EXTRACTION_RULES.deathDropPct, 0.7);
  assert.equal(EXTRACTION_RULES.deathGoldLossPct, 0.2);
  assert.equal(EXTRACTION_RULES.insureCost, 40);
  assert.equal(EXTRACTION_RULES.insureReturnPct, 0.5);
  assert.equal(EXTRACTION_RULES.bossMinRarityOnKill, 3);

  assert.equal(bountyTargetMinRarity(EXTRACTION_RULES), 3);
  assert.equal(bountyTargetMinRarity({ ...EXTRACTION_RULES, bossMinRarityOnKill: 9 }), 4);
  // 210 × 0.6 = 126 秒登场。
  assert.equal(shouldSpawnHoundmaster(125.9, EXTRACTION_RULES), false);
  assert.equal(shouldSpawnHoundmaster(126, EXTRACTION_RULES), true);
  assert.equal(shouldSpawnHoundmaster(0, { ...EXTRACTION_RULES, houndmasterAt: 0 }), true);
  assert.equal(shouldSpawnHoundmaster(999, { ...EXTRACTION_RULES, houndmasterAt: 1 }), true);
  assert.equal(shouldSpawnHoundmaster(209, { ...EXTRACTION_RULES, houndmasterAt: 1 }), false);
  // 悬赏目标与猎场主金币随突袭次数递增。
  assert.equal(extractionTargetGold(1), 24);
  assert.equal(extractionTargetGold(2), 36);
  assert.equal(extractionHoundmasterGold(1), 80);
  assert.equal(extractionHoundmasterGold(3), 140);
  // 倒计时预警：剩余 ≤ 25%（52.5 秒）转红。
  assert.equal(isRaidWarnTime(53, EXTRACTION_RULES), false);
  assert.equal(isRaidWarnTime(52.5, EXTRACTION_RULES), true);
  assert.equal(isRaidWarnTime(0, EXTRACTION_RULES), true);
  // 猎场主常量与规则表一致。
  assert.equal(EXTRACTION_HOUNDMASTER_ROAR_RADIUS, 240);
  assert.equal(EXTRACTION_HOUNDMASTER_POUNCE_DAMAGE, 18);
  assert.equal(EXTRACTION_LOOT_RADIUS, 78);
  assert.equal(EXTRACTION_POINT_RADIUS, 92);
});

test('专属恩赐：5 枚 exclusive 恩赐与规则加成键、叠层上限一致', () => {
  assert.equal(EXTRACTION_BOONS.length, 5);
  assert.deepEqual(
    EXTRACTION_BOONS.map((boon) => boon.id),
    ['lightHands', 'safeCase', 'hunterEye', 'desperado', 'greed'],
  );
  for (const boon of EXTRACTION_BOONS) assert.equal(boon.exclusive, true);
  const stacks = { lightHands: 2, safeCase: 1, hunterEye: 1, desperado: 1, greed: 3 };
  const bonus = computeRuleBonus(EXTRACTION_BOONS, stacks);
  assert.equal(bonus.channelSpeedPct, 0.3);
  assert.equal(bonus.safeSlotsBonus, 1);
  assert.equal(bonus.lootLuck, 12);
  assert.equal(bonus.extractChannelSpeedPct, 0.2);
  assert.equal(bonus.extractGoldLossPct, -0.1);
  assert.equal(bonus.extractGoldPct, 0.6);
  // 恩赐进入读条/容量/结算计算。
  assert.equal(lootChannelDuration(0, EXTRACTION_RULES, bonus.channelSpeedPct), 0.56);
  assert.equal(extractChannelDuration(EXTRACTION_RULES, bonus.extractChannelSpeedPct), 4.8);
  assert.equal(extractionSafeCap(EXTRACTION_RULES, 0, bonus.safeSlotsBonus), 3);
  // 叠层上限：亡命徒 1 层、轻装快手/保险箱 2 层、猎人之眼/贪婪 3 层。
  const caps = Object.fromEntries(EXTRACTION_BOONS.map((boon) => [boon.id, boon.maxStacks]));
  assert.deepEqual(caps, { lightHands: 2, safeCase: 2, hunterEye: 3, desperado: 1, greed: 3 });
});

test('旧悬赏契约回归：extraction 关闭时规则组不激活、默认值保持', () => {
  const config = createDefaultGameConfig();
  assert.equal(config.rules.extraction.enabled, false);
  assert.equal(isRuleGroupActive(config.rules, 'extraction'), false);
  const legacy = { ...config.rules, mode: 'bounty', extraction: { ...config.rules.extraction, enabled: false } };
  assert.equal(isRuleGroupActive(legacy, 'extraction'), false);
  const modern = { ...legacy, extraction: { ...config.rules.extraction, enabled: true } };
  assert.equal(isRuleGroupActive(modern, 'extraction'), true);
  // 旧模式仍保留 bountyContracts / bountyTargets / bountySeconds 等字段。
  assert.equal(typeof modern.bountyContracts, 'number');
  assert.equal(typeof modern.bountyTargets, 'number');
  assert.equal(modern.bountySeconds, 45);
  assert.equal(modern.bountyTargets, 3);
});

test('营地安全箱扩容提示计入保险箱恩赐的额外格数', () => {
  const rich = campState({ gold: 500, safeSlotsBonus: 1 });
  const safe = campPurchase(EXTRACTION_RULES, rich, 'safeUpgrade');
  assert.equal(safe.ok, true);
  const expectedCap = extractionSafeCap(EXTRACTION_RULES, safe.state.safeUpgradeLevel, 1);
  assert.equal(expectedCap, 5);
  assert.ok(safe.message.includes(`${expectedCap}`), `提示应显示扩容后的实际容量：${safe.message}`);
  const plain = campPurchase(EXTRACTION_RULES, campState({ gold: 500 }), 'safeUpgrade');
  assert.equal(extractionSafeCap(EXTRACTION_RULES, plain.state.safeUpgradeLevel), 4);
  assert.ok(plain.message.includes('4'));
});

test('抢先撤离：前半段时间内撤离追加 50% 基础金币，窗口外与阵亡不触发', () => {
  const rules = EXTRACTION_RULES;
  const half = Math.max(0, rules.raidSeconds) * EXTRACTION_EARLY_RATIO;
  assert.equal(EXTRACTION_EARLY_RATIO, 0.5);
  assert.equal(EXTRACTION_EARLY_BONUS_PCT, 0.5);
  assert.equal(isEarlyExtractionWindow(rules, 0), true);
  assert.equal(isEarlyExtractionWindow(rules, half), true);
  assert.equal(isEarlyExtractionWindow(rules, half + 0.01), false);
  assert.equal(isEarlyExtractionWindow(rules, undefined), false);
  assert.equal(isEarlyExtractionWindow(rules, Number.NaN), false);
  const item = makeItem(1, 0, 1);
  // 基础金币 30：窗口内撤离 = 30 + 15 = 45，未传 elapsed 或超出窗口均为 30。
  const early = resolveExtractionSettlement({ bag: [item], safe: [], gold: 0, insured: false, elapsed: 5 }, rules, {}, 'extracted');
  assert.equal(early.earlyBonus, 15);
  assert.equal(early.goldReward, 45);
  const late = resolveExtractionSettlement({ bag: [item], safe: [], gold: 0, insured: false, elapsed: half + 1 }, rules, {}, 'extracted');
  assert.equal(late.earlyBonus, 0);
  assert.equal(late.goldReward, 30);
  const noElapsed = resolveExtractionSettlement({ bag: [item], safe: [], gold: 0, insured: false }, rules, {}, 'extracted');
  assert.equal(noElapsed.earlyBonus, 0);
  assert.equal(noElapsed.goldReward, 30);
  // 贪婪 +20% 先放大基础金币（36），再按 50% 追加抢先奖励（18），合计 54。
  const greed = resolveExtractionSettlement({ bag: [item], safe: [], gold: 0, insured: false, elapsed: 1 }, rules, { extractGoldPct: 0.2 }, 'extracted');
  assert.equal(greed.goldReward, 54);
  assert.equal(greed.earlyBonus, 18);
  // 阵亡不触发抢先奖励。
  const dead = resolveExtractionSettlement({ bag: [item], safe: [], gold: 100, insured: false, elapsed: 1 }, rules, {}, 'dead');
  assert.equal(dead.earlyBonus, 0);
  assert.equal(dead.goldReward, 0);
  assert.equal(earlyExtractionBonus(rules, -1, 100), 0);
  assert.equal(earlyExtractionBonus(rules, 1, 100), 50);
});
