import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import { FIELD } from '../src/game/config.ts';
import {
  TOWER_KINDS,
  TOWER_PATHS,
  TOWER_SPOT_BONUS_DEFS,
  getTowerKind,
  polylineLength,
  towerUpgradeCost,
  towerSellRefund,
} from '../src/game/towers.ts';
import {
  BOSS_SIEGE_INTERVAL,
  DEFAULT_SIM_HERO_DPS,
  FORTRESS_TOWER_SPOTS,
  LANE_TOWER_SPOTS,
  SAPPER_FUSE_SECONDS,
  SAPPER_TRIGGER_RADIUS,
  SNAKE_TOWER_SPOTS,
  SPIRAL_TOWER_SPOTS,
  TOWER_SPOT_BONUS_POINTS,
  TOWER_SPOT_POINTS,
  advanceTrack,
  bossShouldSiege,
  bossSiegeDamage,
  buildTrack,
  canPlaceTower,
  distanceToPolyline,
  effectiveTowerDps,
  generateTowerSpots,
  nextUpgradeCost,
  pathCoverage,
  pathLengthWithinRange,
  sapperExplodeDamage,
  selectTowerTarget,
  simulateTowerPressure,
  TOWER_ORDER_BLOCK_PCT,
  TOWER_ORDER_CORE_HEAL_PCT,
  TOWER_ORDER_GUARD_MULT,
  TOWER_ORDER_HASTE_MULT,
  TOWER_ORDER_THUNDER_BASE,
  TOWER_ORDER_THUNDER_PER_WAVE,
  towerBuildCost,
  towerOrderDamage,
  towerOrderDefs,
  towerRebuildCost,
  towerShotProfile,
  towerTrack,
  trackPosition,
  travelTime,
  validateTowerSpots,
} from '../src/game/tower-defense.ts';

const TOWER_RULES = DEFAULT_RULE_GROUPS.tower;
const SIEGE_RULES = DEFAULT_RULE_GROUPS.siege;

// 按编号取塔种定义（不存在时断言失败）。
function kind(id) {
  const def = getTowerKind(id);
  assert.ok(def, `塔种 ${id} 应存在`);
  return def;
}

// 构造守护核心塔防测试配置：启用 tower + pacing，并按定稿口径覆盖关键字段。
function makeDefenseConfig(overrides = {}) {
  const config = createDefaultGameConfig();
  Object.assign(config.rules.tower, {
    enabled: true,
    path: 'lane',
    startGold: 160,
    clearBonusBase: 8,
    clearBonusGrowth: 1,
    enabledKinds: ['arrow', 'rapid', 'cannon', 'frost'],
    playerDamageScale: 0.6,
    firstTowerDiscountPct: 0.5,
    breatherAfterWave: 5,
  });
  Object.assign(config.rules.pacing, {
    enabled: true,
    enemyHpBaseMul: 1.8,
    hpGrowthPerWave: 1.22,
    dmgGrowthPerWave: 1.08,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.2,
    eliteWaves: [4],
    bossWave: 10,
    clearGoldBase: 0,
    clearGoldGrowth: 0,
    clearHealPct: 0,
  });
  config.rules.coreHp = 1500;
  // WP4 校准：bossHpMult 0.7（定稿卡 0.8 下终局压力 1.09，回调 −0.1 后 ≤1.0）。
  config.scaling.bossHpMult = 0.7;
  config.scaling.enemyHpPerWave = 0;
  config.scaling.enemyDamagePerWave = 0;
  const e = (type, count, at, spacing, elite = false) => ({ type, count, at, spacing, elite });
  config.waves = [
    { theme: '旧路初潮', entries: [e('crawler', 10, 0.4, 0.62)] },
    { theme: '弓影随行', entries: [e('crawler', 8, 0.4, 0.6), e('archer', 6, 2.4, 0.8)] },
    { theme: '疾步突袭', entries: [e('crawler', 8, 0.4, 0.55), e('runner', 8, 1.6, 0.45)] },
    { theme: '铁壁小队', entries: [e('runner', 6, 0.4, 0.4), e('shieldbearer', 3, 1.8, 1.1), e('shieldbearer', 1, 4.6, 1, true)] },
    { theme: '熔核压境', entries: [e('crawler', 6, 0.4, 0.6), e('boss-golem', 1, 2.4, 1)] },
    { theme: '风隙', entries: [e('crawler', 10, 0.4, 0.6)] },
    {
      theme: '空陆并进',
      entries: [e('crawler', 6, 0.4, 0.55), e('archer', 4, 1.6, 0.8), e('brute', 2, 3, 1.3), e('flyer', 4, 4.4, 0.7)],
    },
    { theme: '重盾洪流', entries: [e('shieldbearer', 4, 0.4, 1), e('archer', 6, 1.8, 0.7), e('runner', 8, 3.8, 0.4)] },
    { theme: '战鼓雷鸣', entries: [e('brute', 3, 0.4, 1.1), e('shaman', 3, 2.2, 1.1), e('runner', 10, 4, 0.38)] },
    { theme: '深渊终主', entries: [e('shieldbearer', 3, 0.4, 1.1), e('archer', 5, 1.8, 0.8), e('boss-overlord', 1, 4.6, 1)] },
  ];
  for (const [group, patch] of Object.entries(overrides)) Object.assign(config.rules[group], patch);
  return config;
}

// 构造攻城塔防测试配置：蛇形路、6 塔种、siege 规则组启用、12 波 S1–S12。
function makeSiegeConfig(overrides = {}) {
  const config = createDefaultGameConfig();
  Object.assign(config.rules.tower, {
    enabled: true,
    path: 'snake',
    startGold: 200,
    clearBonusBase: 10,
    clearBonusGrowth: 2,
    enabledKinds: ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder'],
    playerDamageScale: 0.5,
    firstTowerDiscountPct: 0.5,
    breatherAfterWave: 5,
  });
  config.rules.siege.enabled = true;
  Object.assign(config.rules.pacing, {
    enabled: true,
    enemyHpBaseMul: 2.2,
    hpGrowthPerWave: 1.22,
    dmgGrowthPerWave: 1.08,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.2,
    eliteWaves: [],
    bossWave: 12,
    clearGoldBase: 0,
    clearGoldGrowth: 0,
    clearHealPct: 0,
  });
  config.rules.coreHp = 1800;
  // WP4 校准：bossHpMult 1.5（定稿卡 1.7 下第 8 波压力 1.09，回调后 ≤1.0）。
  config.scaling.bossHpMult = 1.5;
  config.scaling.enemyHpPerWave = 0;
  config.scaling.enemyDamagePerWave = 0;
  const e = (type, count, at, spacing, elite = false) => ({ type, count, at, spacing, elite });
  config.waves = [
    { theme: 'S1', entries: [e('crawler', 16, 0.4, 0.55)] },
    { theme: 'S2', entries: [e('crawler', 10, 0.4, 0.55), e('runner', 8, 1.4, 0.42)] },
    { theme: 'S3', entries: [e('runner', 14, 0.4, 0.38), e('archer', 10, 2.2, 0.7)] },
    { theme: 'S4', entries: [e('crawler', 8, 0.4, 0.6), e('boss-golem', 1, 2.4, 1)] },
    { theme: 'S5', entries: [e('sapper', 5, 0.4, 0.9), e('runner', 13, 1.2, 0.4)] },
    { theme: 'S6', entries: [e('crawler', 12, 0.4, 0.55), e('archer', 8, 2.2, 0.75)] },
    {
      theme: 'S7',
      entries: [e('runner', 8, 0.4, 0.4), e('shieldbearer', 4, 1.2, 1), e('sapper', 3, 2.8, 0.9), e('flyer', 6, 4.4, 0.6)],
    },
    { theme: 'S8', entries: [e('shieldbearer', 4, 0.4, 1), e('runner', 6, 1.8, 0.4), e('boss-arbiter', 1, 4.2, 1)] },
    { theme: 'S9', entries: [e('shieldbearer', 4, 0.4, 1), e('sapper', 4, 2.0, 0.85), e('runner', 11, 3.4, 0.38)] },
    { theme: 'S10', entries: [e('brute', 3, 0.4, 1.1), e('shaman', 3, 1.8, 1.0), e('sapper', 4, 3.6, 0.85), e('runner', 9, 5, 0.38)] },
    { theme: 'S11', entries: [e('shieldbearer', 5, 0.4, 1), e('sapper', 5, 2, 0.8), e('runner', 12, 4, 0.36)] },
    { theme: 'S12', entries: [e('sapper', 4, 0.4, 0.85), e('boss-ramking', 1, 2.4, 1), e('boss-overlord', 1, 5.4, 1)] },
  ];
  for (const [group, patch] of Object.entries(overrides)) Object.assign(config.rules[group], patch);
  return config;
}

// 贪心放塔脚本：每波开始前按顺序补齐 12 个建塔点，再循环尝试把每座塔升到 3 级（金币不足的步骤由模拟器跳过）。
function greedyPlan(towerRules, buildOrder, rawKinds, waves) {
  const kinds = rawKinds.map((id) => (towerRules.enabledKinds.includes(id) ? id : 'arrow'));
  const plan = [];
  for (let wave = 1; wave <= waves; wave += 1) {
    for (let repeat = 0; repeat < 2; repeat += 1) {
      for (let index = 0; index < buildOrder.length; index += 1) {
        plan.push({ wave, action: 'build', spot: buildOrder[index], kind: kinds[index] });
      }
    }
    for (let pass = 0; pass < 4; pass += 1) {
      for (const spot of buildOrder) plan.push({ wave, action: 'upgrade', spot, toLevel: 3 });
    }
  }
  return plan;
}

// 递归检查对象中不存在 NaN / Infinity。
function assertFinite(value, path = 'root') {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} 应为有限数值，实际 ${value}`);
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) assertFinite(child, `${path}.${key}`);
  }
}

test('路径轨道：总长与折线一致，走完用时≈总长/速度（±2%），拐角不超调', () => {
  const lane = towerTrack('lane');
  const snake = towerTrack('snake');
  assert.ok(Math.abs(lane.total - polylineLength(TOWER_PATHS.lane)) < 0.01);
  assert.ok(Math.abs(lane.total - 1035.8) < 0.05, 'lane 总长 1035.8');
  assert.ok(Math.abs(snake.total - 2383.44) < 0.05, 'snake 总长 2383.44');
  assert.equal(lane.id, 'lane');
  assert.equal(snake.id, 'snake');
  // 构建轨道与预计算轨道一致
  const rebuilt = buildTrack([...TOWER_PATHS.lane], 'lane');
  assert.ok(Math.abs(rebuilt.total - lane.total) < 1e-9);

  const dt = 1 / 60;
  const speed = 110;
  for (const track of [lane, snake]) {
    let progress = 0;
    let steps = 0;
    while (progress < track.total - 1e-9 && steps < 100000) {
      progress = advanceTrack(track, progress, speed * dt);
      steps += 1;
      const pos = trackPosition(track, progress);
      // 每一帧的位置都严格落在折线上（步进直接累加弧长，不在拐角处额外位移，因此不会超调）。
      assert.ok(distanceToPolyline(track.points, pos.x, pos.y) < 1e-6, `${track.id} 位置应落在折线上`);
      assert.ok(progress <= track.total + 1e-9, '进度不超过总长');
    }
    const time = steps * dt;
    const expectedTime = travelTime(track, speed);
    assert.ok(Math.abs(time - expectedTime) / expectedTime < 0.02, `${track.id} 用时 ${time} 应接近 ${expectedTime}（±2%）`);
    assert.equal(progress, track.total);
  }
  // 拐角处：cum[1] 恰好是第一个拐点 (300,400)
  const corner = trackPosition(lane, lane.cum[1]);
  assert.ok(Math.abs(corner.x - 300) < 1e-6 && Math.abs(corner.y - 400) < 1e-6);
  // 越过终点时夹到核心 (720,400)
  const end = trackPosition(lane, lane.total + 500);
  assert.ok(Math.abs(end.x - 720) < 1e-6 && Math.abs(end.y - 400) < 1e-6);
  const snakeEnd = trackPosition(snake, snake.total);
  assert.ok(Math.abs(snakeEnd.x - 720) < 1e-6 && Math.abs(snakeEnd.y - 400) < 1e-6);
  // 不后退、不越界
  assert.equal(advanceTrack(lane, 100, -20), 100);
  assert.equal(advanceTrack(lane, lane.total - 1, 50), lane.total);
  assert.equal(advanceTrack(lane, -10, 0), 0);
  // 横向偏移垂直于前进方向（首段向右 → 偏移 +y）
  const offset = trackPosition(lane, 100, 12);
  assert.ok(Math.abs(offset.x - 186) < 1e-6 && Math.abs(offset.y - 412) < 1e-6);
  assert.ok(Math.abs(offset.angle) < 1e-9);
  // 负进度夹到起点
  assert.ok(Math.abs(trackPosition(lane, -50).x - 86) < 1e-6);
});

test('建塔点：lane/snake 各 12 点满足覆盖、走廊净空与间距约束，数量可调', () => {
  assert.equal(LANE_TOWER_SPOTS.length, 12);
  assert.equal(SNAKE_TOWER_SPOTS.length, 12);
  assert.equal(TOWER_SPOT_POINTS.lane.length, 12);
  const results = {};
  for (const path of ['lane', 'snake']) {
    const track = towerTrack(path);
    const spots = generateTowerSpots(path, TOWER_RULES);
    assert.equal(spots.length, 12);
    assert.ok(spots.every((spot) => spot.preset === true));
    const check = validateTowerSpots(spots, track, { pathHalfWidth: TOWER_RULES.pathHalfWidth, coverageMin: TOWER_RULES.spotCoverageMin });
    assert.equal(check.ok, true, `${path}: ${check.issues.join('; ')}`);
    assert.ok(check.minSpacing >= 64, `${path} 最小点距 ${check.minSpacing} ≥ 64`);
    assert.ok(check.minCoverage >= TOWER_RULES.spotCoverageMin, `${path} 每点覆盖 ${check.minCoverage} ≥ ${TOWER_RULES.spotCoverageMin}`);
    assert.ok(check.totalCoverageRatio >= 0.85, `${path} 总覆盖率 ${check.totalCoverageRatio} ≥ 85%`);
    const start = track.points[0];
    const end = track.points[track.points.length - 1];
    for (const spot of spots) {
      assert.ok(spot.x >= FIELD.left && spot.x <= FIELD.right && spot.y >= FIELD.top && spot.y <= FIELD.bottom, '位于场地内');
      // 每点射程（最弱塔射程 320）覆盖路径长度
      assert.equal(spot.coverage, pathLengthWithinRange(track, spot.x, spot.y, 320));
      assert.ok(distanceToPolyline(track.points, spot.x, spot.y) >= TOWER_RULES.pathHalfWidth + 40, '距路径走廊 ≥ halfWidth + 40');
      assert.ok(Math.hypot(spot.x - end.x, spot.y - end.y) >= 128, '距核心 ≥ 128');
      assert.ok(Math.hypot(spot.x - start.x, spot.y - start.y) >= 64, '距出生点 ≥ 64');
    }
    const total = pathCoverage(track, spots, 320);
    assert.ok(total.ratio >= 0.85);
    results[path] = check;
  }
  // 定稿实测：lane 最弱 525、snake 最弱 707（均高于 480 下限）
  assert.ok(results.lane.minCoverage >= 520 && results.lane.minCoverage < 540);
  assert.ok(results.snake.minCoverage >= 700);
  assert.equal(results.lane.totalCoverageRatio, 1);
  assert.equal(results.snake.totalCoverageRatio, 1);

  // 非法点集：点落在路径上 / 两点太近 / 距核心太近 都会被校验报出
  const lane = towerTrack('lane');
  const onPath = LANE_TOWER_SPOTS.map((spot, index) => (index === 0 ? { x: 300, y: 400 } : spot));
  const onPathCheck = validateTowerSpots(onPath, lane, { pathHalfWidth: 36, coverageMin: 480 });
  assert.equal(onPathCheck.ok, false);
  assert.ok(onPathCheck.issues.some((issue) => issue.includes('走廊')));
  const crowded = [...LANE_TOWER_SPOTS.slice(0, 11), { x: LANE_TOWER_SPOTS[0].x + 10, y: LANE_TOWER_SPOTS[0].y }];
  assert.ok(validateTowerSpots(crowded, lane, { pathHalfWidth: 36, coverageMin: 480 }).issues.some((issue) => issue.includes('间距')));
  const nearCore = [...LANE_TOWER_SPOTS.slice(0, 11), { x: 700, y: 400 }];
  assert.ok(validateTowerSpots(nearCore, lane, { pathHalfWidth: 36, coverageMin: 480 }).issues.some((issue) => issue.includes('核心')));

  // spotCount 小于 12：按覆盖度从高到低取前 N 个，仍满足约束
  const six = generateTowerSpots('lane', { ...TOWER_RULES, spotCount: 6 });
  assert.equal(six.length, 6);
  assert.equal(validateTowerSpots(six, lane, { pathHalfWidth: 36, coverageMin: 480 }).ok, true);
  // spotCount 大于 12：沿路径法线自动补点并校验通过
  const more = generateTowerSpots('lane', { ...TOWER_RULES, spotCount: 16 });
  assert.ok(more.length > 12 && more.length <= 16, `应补充新点，实际 ${more.length}`);
  assert.ok(more.slice(0, 12).every((spot) => spot.preset === true));
  assert.ok(more.slice(12).every((spot) => spot.preset === false));
  assert.equal(validateTowerSpots(more, lane, { pathHalfWidth: 36, coverageMin: 480 }).ok, true);
});

test('建造校验：四类失败原因与首座箭塔半价', () => {
  const arrow = kind('arrow');
  const rapid = kind('rapid');
  const rules = { firstTowerDiscountPct: TOWER_RULES.firstTowerDiscountPct };
  const base = { inBuildRange: true, occupied: false, blocksPath: false, gold: 1000, firstTowerArrow: true };
  // 首座箭塔半价 25，其后 50；其他塔种不吃首座折扣
  assert.equal(towerBuildCost(arrow, rules, true), 25);
  assert.equal(towerBuildCost(arrow, rules, false), 50);
  assert.equal(towerBuildCost(rapid, rules, true), 65);
  assert.equal(towerBuildCost(arrow, { firstTowerDiscountPct: 0 }, true), 50);
  assert.equal(towerBuildCost(arrow, { firstTowerDiscountPct: 1 }, true), 0);
  assert.deepEqual(canPlaceTower(arrow, rules, base), { ok: true, cost: 25 });
  assert.deepEqual(canPlaceTower(arrow, rules, { ...base, firstTowerArrow: false }), { ok: true, cost: 50 });

  const reasons = [
    [{ ...base, inBuildRange: false, occupied: true, blocksPath: true, gold: 0, firstTowerArrow: false }, '超出建造范围'],
    [{ ...base, occupied: true, blocksPath: true, gold: 0, firstTowerArrow: false }, '已被占用'],
    [{ ...base, blocksPath: true, gold: 0, firstTowerArrow: false }, '会挡住出怪路径'],
    [{ ...base, gold: 49, firstTowerArrow: false }, '金币不足'],
  ];
  for (const [ctx, reason] of reasons) {
    const result = canPlaceTower(arrow, rules, ctx);
    assert.equal(result.ok, false, reason);
    assert.equal(result.reason, reason);
    assert.equal(result.cost, 50);
  }
  // 边界：刚好够钱可以建造
  assert.equal(canPlaceTower(arrow, rules, { ...base, gold: 25 }).ok, true);
  assert.equal(canPlaceTower(rapid, rules, { ...base, gold: 65, firstTowerArrow: false }).cost, 65);
  assert.equal(canPlaceTower(rapid, rules, { ...base, gold: 64, firstTowerArrow: false }).reason, '金币不足');
});

test('塔种射击档案：六塔种基础数值、升级绝对倍率、全局倍率与恩赐加成', () => {
  assert.equal(TOWER_KINDS.length, 6);
  // Lv1 基础值
  const arrow1 = towerShotProfile(kind('arrow'), TOWER_RULES, 1);
  assert.deepEqual([arrow1.damage, arrow1.interval, arrow1.range, arrow1.dps], [34, 0.8, 360, 42.5]);
  assert.equal(arrow1.splashRadius, undefined);
  assert.equal(arrow1.poisonDpsPerStack, undefined);
  // 升级为对 Lv1 基础值的绝对倍率：Lv2 伤害 ×1.55、攻速 +10%、射程 +10%；Lv3 ×2.3、+15%、+20%
  const arrow2 = towerShotProfile(kind('arrow'), TOWER_RULES, 2);
  assert.deepEqual([arrow2.damage, arrow2.interval, arrow2.range], [52.7, 0.73, 396]);
  const arrow3 = towerShotProfile(kind('arrow'), TOWER_RULES, 3);
  assert.deepEqual([arrow3.damage, arrow3.interval, arrow3.range], [78.2, 0.7, 432]);
  // 超过最高等级时夹到最高级
  assert.deepEqual(towerShotProfile(kind('arrow'), TOWER_RULES, 9), arrow3);
  // 其余塔种 Lv1
  const rapid = towerShotProfile(kind('rapid'), TOWER_RULES, 1);
  assert.deepEqual([rapid.damage, rapid.interval, rapid.range], [18, 0.35, 320]);
  const cannon = towerShotProfile(kind('cannon'), TOWER_RULES, 1);
  assert.deepEqual([cannon.damage, cannon.interval, cannon.range, cannon.splashRadius], [55, 1.6, 340, 90]);
  const frost = towerShotProfile(kind('frost'), TOWER_RULES, 1);
  assert.deepEqual([frost.damage, frost.interval, frost.range, frost.slowPct, frost.slowDuration], [14, 1, 330, 0.4, 1.6]);
  const thunder = towerShotProfile(kind('thunder'), TOWER_RULES, 1);
  assert.deepEqual([thunder.damage, thunder.interval, thunder.range, thunder.chainTargets, thunder.chainFalloff], [40, 1.3, 360, 3, 0.75]);
  // 毒雾：直击 9/0.9/330；每层毒 10/s → Lv2 15.5 → Lv3 23，持续 3 秒最多 3 层
  const poison1 = towerShotProfile(kind('poison'), TOWER_RULES, 1);
  assert.deepEqual([poison1.damage, poison1.interval, poison1.range, poison1.poisonDpsPerStack, poison1.poisonDuration, poison1.poisonMaxStacks], [9, 0.9, 330, 10, 3, 3]);
  assert.equal(towerShotProfile(kind('poison'), TOWER_RULES, 2).poisonDpsPerStack, 15.5);
  assert.equal(towerShotProfile(kind('poison'), TOWER_RULES, 3).poisonDpsPerStack, 23);
  // 塔芯恩赐（powerBonus）按 1 + power 放大伤害与毒伤
  const boosted = towerShotProfile(kind('arrow'), TOWER_RULES, 1, 0.12);
  assert.equal(boosted.damage, 38.08);
  assert.equal(towerShotProfile(kind('poison'), TOWER_RULES, 1, 0.12).poisonDpsPerStack, 11.2);
  // 全局倍率 damageMul / intervalMul / rangeMul
  const scaled = towerShotProfile(kind('arrow'), { ...TOWER_RULES, damageMul: 2, intervalMul: 0.5, rangeMul: 1.2 }, 1);
  assert.deepEqual([scaled.damage, scaled.interval, scaled.range], [68, 0.4, 432]);
  // 等效群体 DPS：溅射/连锁/毒折算
  assert.ok(effectiveTowerDps(cannon) > cannon.dps);
  assert.ok(Math.abs(effectiveTowerDps(thunder) - thunder.dps * (1 + 0.75 + 0.5625)) < 0.01);
  assert.ok(effectiveTowerDps(poison1) > poison1.dps);
  assert.equal(effectiveTowerDps(arrow1), arrow1.dps);
});

test('升级与出售费用：六塔种造价表、满级返回 0 与 70% 返还', () => {
  const expected = {
    arrow: [40, 80],
    rapid: [52, 104],
    cannon: [72, 144],
    frost: [60, 120],
    poison: [68, 136],
    thunder: [88, 176],
  };
  for (const [id, costs] of Object.entries(expected)) {
    const def = kind(id);
    assert.equal(towerUpgradeCost(def, TOWER_RULES, 1), costs[0], `${id} Lv1→2`);
    assert.equal(towerUpgradeCost(def, TOWER_RULES, 2), costs[1], `${id} Lv2→3`);
    assert.equal(nextUpgradeCost(def, TOWER_RULES, 1), costs[0]);
    assert.equal(nextUpgradeCost(def, TOWER_RULES, 2), costs[1]);
    assert.equal(nextUpgradeCost(def, TOWER_RULES, 3), 0, `${id} 满级不再升级`);
    assert.equal(towerSellRefund(def.cost, TOWER_RULES), Math.floor(def.cost * 0.7));
  }
  // 返还向下取整：首座箭塔 25 → 17；升到 Lv2 累计 65 → 45；重炮 Lv2 累计 162 → 113
  assert.equal(towerSellRefund(25, TOWER_RULES), 17);
  assert.equal(towerSellRefund(65, TOWER_RULES), 45);
  assert.equal(towerSellRefund(162, TOWER_RULES), 113);
  // 最高等级可配置：maxLevel 2 时 Lv2 即满级，Lv3 配置返回 0
  const maxTwo = { ...TOWER_RULES, maxLevel: 2 };
  assert.equal(nextUpgradeCost(kind('arrow'), maxTwo, 2), 0);
  assert.equal(nextUpgradeCost(kind('arrow'), maxTwo, 1), 40);
});

test('索敌模式：first/strongest/nearest/mostHp 与 direct 退化', () => {
  const tower = { x: 0, y: 0, range: 200 };
  const candidates = [
    { id: 1, x: 100, y: 0, r: 10, alive: true, progress: 200, hp: 50, maxHp: 100 },
    { id: 2, x: 50, y: 0, r: 10, alive: true, progress: 300, hp: 30, maxHp: 60 },
    { id: 3, x: 40, y: 0, r: 5, alive: true, progress: 900, hp: 10, maxHp: 20 }, // 最靠前但已死亡 → 应跳过
    { id: 4, x: 600, y: 0, r: 10, alive: true, progress: 999, hp: 999, maxHp: 999 }, // 超出射程 → 应跳过
  ];
  candidates[2].alive = false;
  assert.equal(selectTowerTarget('first', tower, candidates), 2, 'first：射程内路径进度最大');
  assert.equal(selectTowerTarget('strongest', tower, candidates), 1, 'strongest：最大生命最高');
  assert.equal(selectTowerTarget('nearest', tower, candidates), 2, 'nearest：距塔最近');
  assert.equal(selectTowerTarget('mostHp', tower, candidates), 1, 'mostHp：当前生命最高');
  // 同分保留先出现者
  const tie = [
    { id: 10, x: 40, y: 0, r: 10, alive: true, progress: 100, hp: 10, maxHp: 10 },
    { id: 11, x: 50, y: 0, r: 10, alive: true, progress: 100, hp: 10, maxHp: 10 },
  ];
  assert.equal(selectTowerTarget('first', tower, tie), 10);
  // direct 退化：没有 progress 时 first 选离核心最近者
  const direct = [
    { id: 21, x: 100, y: 0, r: 10, alive: true, hp: 50, maxHp: 100 },
    { id: 22, x: 50, y: 0, r: 10, alive: true, hp: 30, maxHp: 60 },
  ];
  assert.equal(selectTowerTarget('first', tower, direct, { x: 0, y: 0 }), 22);
  assert.equal(selectTowerTarget('first', tower, direct, { x: 100, y: 0 }), 21);
  // 射程边界：距离 - 半径 ≤ 射程 可命中；无目标返回 null
  const edge = [{ id: 31, x: 210, y: 0, r: 10, alive: true, progress: 1, hp: 1, maxHp: 1 }];
  assert.equal(selectTowerTarget('first', tower, edge), 31);
  assert.equal(selectTowerTarget('first', tower, [{ ...edge[0], x: 211 }]), null);
  assert.equal(selectTowerTarget('first', tower, []), null);
  // 首领候选按 progress 参与 first 排序
  const withBoss = [
    { id: 41, x: 60, y: 0, r: 10, alive: true, progress: 500, hp: 100, maxHp: 100 },
    { id: -2, x: 80, y: 0, r: 40, alive: true, progress: 501, hp: 5000, maxHp: 5000, boss: true },
  ];
  assert.equal(selectTowerTarget('first', tower, withBoss), -2);
  assert.equal(selectTowerTarget('strongest', tower, withBoss), -2);
});

test('攻城：爆破工自爆、首领轰击与半价重建', () => {
  assert.equal(BOSS_SIEGE_INTERVAL, 2.2);
  assert.equal(SAPPER_TRIGGER_RADIUS, 70);
  assert.equal(SAPPER_FUSE_SECONDS, 0.5);
  // 爆破工：塔最大生命 300 → 自爆 40% = 120
  assert.equal(sapperExplodeDamage(300, SIEGE_RULES), 120);
  assert.equal(sapperExplodeDamage(300, { sapperTowerDamagePct: 0.5 }), 150);
  assert.equal(sapperExplodeDamage(300, { sapperTowerDamagePct: 2 }), 300, '比例夹取在 0–1');
  assert.equal(sapperExplodeDamage(1, { sapperTowerDamagePct: 0 }), 1);
  // 首领攻城：18 dps × 2.2 秒 = 40 伤；触发半径 90
  assert.equal(bossSiegeDamage(SIEGE_RULES), 40);
  assert.equal(bossSiegeDamage({ bossTowerDps: 18 }), 40);
  assert.equal(bossSiegeDamage({ bossTowerDps: 10 }), 22);
  assert.equal(bossShouldSiege(90, SIEGE_RULES), true);
  assert.equal(bossShouldSiege(90.01, SIEGE_RULES), false);
  assert.equal(bossShouldSiege(20, SIEGE_RULES), true);
  // 半价重建：rebuildCostPct 0.5 × 基础造价（四舍五入）
  assert.equal(towerRebuildCost(kind('arrow'), SIEGE_RULES), 25);
  assert.equal(towerRebuildCost(kind('rapid'), SIEGE_RULES), 33);
  assert.equal(towerRebuildCost(kind('cannon'), SIEGE_RULES), 45);
  assert.equal(towerRebuildCost(kind('frost'), SIEGE_RULES), 38);
  assert.equal(towerRebuildCost(kind('poison'), SIEGE_RULES), 43);
  assert.equal(towerRebuildCost(kind('thunder'), SIEGE_RULES), 55);
  assert.equal(towerRebuildCost(kind('arrow'), { rebuildCostPct: 0.25 }), 13);
  assert.equal(towerRebuildCost(kind('arrow'), { rebuildCostPct: 0 }), 0);
  assert.equal(towerRebuildCost(kind('arrow'), { rebuildCostPct: 2 }), 50, '比例夹取在 0–1');
});

test('塔防模拟：首座箭塔半价扣费与确定性', () => {
  // 起始金币 25：只够首座半价箭塔
  const config = makeDefenseConfig({ tower: { startGold: 25 } });
  config.waves = [{ theme: '测试', entries: [{ type: 'crawler', count: 2, at: 0.2, spacing: 0.5, elite: false }] }];
  const plan = [{ wave: 1, action: 'build', spot: 0, kind: 'arrow' }];
  const first = simulateTowerPressure(config, plan, { waves: 1, heroDps: 0 });
  const second = simulateTowerPressure(config, plan, { waves: 1, heroDps: 0 });
  assert.deepEqual(first, second, '同输入模拟结果完全一致');
  assert.equal(first.towers, 1, '25 金刚好建成首座半价箭塔');
  assert.equal(first.waves.length, 1);
  assert.equal(first.waves[0].cleared, true);
  assert.equal(first.waves[0].spawned, 2);
  assert.equal(first.waves[0].killed, 2);
  assert.equal(first.waves[0].leaked, 0);
  assert.ok(first.gold > 0, '击杀赏金 + 清波金币入账');
  // 起始金币 24：不够首座半价，塔不会建成
  const poor = simulateTowerPressure(makeDefenseConfig({ tower: { startGold: 24 } }), plan, { waves: 1, heroDps: 0 });
  assert.equal(poor.towers, 0);

  // 空守必败：核心被击毁
  const defense = makeDefenseConfig();
  const idle = simulateTowerPressure(defense, [], { waves: 10 });
  assert.equal(idle.clearedAll, false);
  assert.equal(idle.coreHp, 0);
  assert.ok(idle.waves.some((wave) => wave.leaked > 0 && !wave.cleared));
  assertFinite(idle);

  // 贪心放塔全 10 波通关：核心满血、终局压力 ≤ 1.0
  const planOrder = [4, 0, 1, 5, 8, 6, 2, 9, 10, 3, 7, 11];
  const rawKinds = ['arrow', 'arrow', 'rapid', 'cannon', 'frost', 'arrow', 'arrow', 'poison', 'arrow', 'cannon', 'rapid', 'thunder'];
  const fullPlan = greedyPlan(defense.rules.tower, planOrder, rawKinds, 10);
  const report = simulateTowerPressure(defense, fullPlan, { waves: 10 });
  assert.equal(report.clearedAll, true);
  assert.equal(report.waves.length, 10);
  assert.equal(report.coreHp, report.coreMaxHp, '贪心基线不应漏怪');
  assert.ok(report.towers >= 10, `应建成多数塔位，实际 ${report.towers}`);
  assert.ok(report.waves.every((wave) => wave.cleared && wave.leaked === 0));
  assert.ok(report.waves[9].pressure <= 1.0, `终局压力 ${report.waves[9].pressure} ≤ 1.0`);
  assert.ok(report.waves.every((wave) => wave.pressure > 0 && wave.spawned > 0 && wave.duration > 0));
  assert.ok(DEFAULT_SIM_HERO_DPS > 0);
  assertFinite(report);
  // 与空守对比：放塔显著减少漏怪
  const totalLeaks = report.waves.reduce((sum, wave) => sum + wave.leaked, 0);
  const idleLeaks = idle.waves.reduce((sum, wave) => sum + wave.leaked, 0);
  assert.equal(totalLeaks, 0);
  assert.ok(idleLeaks > 20);
});

test('攻城模拟：12 波蛇形路与六塔种可通关，结果无 NaN', () => {
  const siege = makeSiegeConfig();
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const rawKinds = ['arrow', 'arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder', 'arrow', 'cannon', 'poison', 'thunder', 'frost'];
  const plan = greedyPlan(siege.rules.tower, order, rawKinds, 12);
  const a = simulateTowerPressure(siege, plan, { waves: 12 });
  const b = simulateTowerPressure(siege, plan, { waves: 12 });
  assert.deepEqual(a, b, '同输入结果可复现');
  assert.equal(a.trackLength, 2383.44);
  assert.equal(a.spots.length, 12);
  assert.equal(a.clearedAll, true);
  assert.equal(a.waves.length, 12);
  assert.equal(a.coreHp, a.coreMaxHp);
  assert.ok(a.towers >= 10);
  assert.ok(a.waves.every((wave) => wave.cleared && wave.leaked === 0));
  const maxPressure = Math.max(...a.waves.map((wave) => wave.pressure));
  assert.ok(maxPressure <= 1.0, `最大压力 ${maxPressure} ≤ 1.0`);
  // 第 12 波双王：怪数 = 4 工兵 + 2 首领；第 4/8 波首领波可清
  assert.equal(a.waves[11].spawned, 6);
  assert.equal(a.waves[3].spawned, 9);
  assert.equal(a.waves[7].spawned, 11);
  assertFinite(a);

  // 空守必败
  const idle = simulateTowerPressure(siege, [], { waves: 12 });
  assert.equal(idle.clearedAll, false);
  assert.equal(idle.coreHp, 0);
  // 攻城规则的 activeTowers 只计箭塔等已建塔：未启用塔种的步骤被跳过（防御配置禁用 poison）
  const defense = makeDefenseConfig();
  const poisonPlan = [{ wave: 1, action: 'build', spot: 0, kind: 'poison' }];
  assert.equal(simulateTowerPressure(defense, poisonPlan, { waves: 1 }).towers, 0, '未启用塔种不被建造');
});

test('回环迷径与要塞环廊：路径更长、16 个预置塔位与特殊塔位加成生效', () => {
  const arrow = kind('arrow');
  const cases = [
    { path: 'spiral', spots: SPIRAL_TOWER_SPOTS, length: 3700, bonusCount: 7 },
    { path: 'fortress', spots: FORTRESS_TOWER_SPOTS, length: 4336, bonusCount: 7 },
  ];
  for (const item of cases) {
    const track = towerTrack(item.path);
    assert.equal(track.id, item.path);
    assert.ok(Math.abs(track.total - item.length) < 0.01, `${item.path} 长度 ${track.total}`);
    const rules = { ...DEFAULT_RULE_GROUPS.tower, path: item.path, spotCount: 16 };
    const generated = generateTowerSpots(item.path, rules);
    assert.equal(generated.length, 16);
    assert.deepEqual(generated.map((spot) => ({ x: spot.x, y: spot.y })), item.spots.map((point) => ({ x: point.x, y: point.y })));
    const validation = validateTowerSpots(generated, track, { pathHalfWidth: rules.pathHalfWidth, coverageMin: rules.spotCoverageMin });
    assert.equal(validation.ok, true, validation.issues.join('; '));
    assert.ok(validation.minSpacing >= 64);
    assert.ok(validation.minCoverage >= rules.spotCoverageMin);
    assert.ok(validation.totalCoverageRatio >= 0.99, `覆盖率 ${validation.totalCoverageRatio}`);
    assert.equal(generated.filter((spot) => spot.bonus).length, item.bonusCount);
    for (const [index, bonus] of Object.entries(TOWER_SPOT_BONUS_POINTS[item.path] ?? {})) {
      assert.equal(generated[Number(index)].bonus, bonus);
    }
    // 抽稀到 6 点：按覆盖度取前 6 个预置点，仍保留落在其中的特殊塔位
    const sparse = generateTowerSpots(item.path, { ...rules, spotCount: 6 });
    assert.equal(sparse.length, 6);
    assert.ok(sparse.some((spot) => spot.bonus), `${item.path} 6 点配置仍含特殊塔位`);
  }

  // 富矿造价 −15%、高地射程 +15%、超载伤害 +15%；其余塔位保持基础数值
  const rules = DEFAULT_RULE_GROUPS.tower;
  assert.equal(towerBuildCost(arrow, rules, false, 'gilded'), Math.round(arrow.cost * 0.85));
  assert.equal(towerBuildCost(arrow, rules, false, 'highland'), arrow.cost);
  assert.equal(towerBuildCost(arrow, rules, true, 'gilded'), Math.round(towerBuildCost(arrow, rules, true) * 0.85));
  const base = towerShotProfile(arrow, rules, 2);
  const high = towerShotProfile(arrow, rules, 2, 0, 'highland');
  const over = towerShotProfile(arrow, rules, 2, 0, 'overcharge');
  assert.ok(Math.abs(high.range - base.range * 1.15) < 0.02, `高地射程 ${high.range} 应为 ${base.range * 1.15}`);
  assert.equal(high.damage, base.damage);
  assert.ok(Math.abs(over.damage - base.damage * 1.15) < 0.02, `超载伤害 ${over.damage} 应为 ${base.damage * 1.15}`);
  assert.equal(over.range, base.range);
  assert.equal(towerShotProfile(arrow, rules, 2, 0, 'gilded').damage, base.damage);
  const gildedCost = towerBuildCost(arrow, rules, false, 'gilded');
  assert.equal(canPlaceTower(arrow, rules, { inBuildRange: true, occupied: false, blocksPath: false, gold: gildedCost - 1, bonus: 'gilded' }).reason, '金币不足');
  assert.equal(canPlaceTower(arrow, rules, { inBuildRange: true, occupied: false, blocksPath: false, gold: gildedCost, bonus: 'gilded' }).ok, true);
  for (const id of ['highland', 'overcharge', 'gilded']) {
    const def = TOWER_SPOT_BONUS_DEFS[id];
    assert.ok(def.name.length > 0 && def.desc.length > 0);
  }
  // 自动补点（20 点）不带特殊塔位，避免随机加成
  const extended = generateTowerSpots('spiral', { ...DEFAULT_RULE_GROUPS.tower, path: 'spiral', spotCount: 20 });
  assert.equal(extended.length, 20);
  assert.equal(extended.filter((spot) => spot.bonus).length, 7);
  assert.ok(extended.slice(16).every((spot) => !spot.bonus && !spot.preset));
});

test('塔防指挥官号令：核心守卫落雷/禁行符，攻城战鼓/加固，伤害随波次成长', () => {
  const defense = towerOrderDefs(false);
  assert.equal(defense.q.name, '落雷令');
  assert.equal(defense.e.name, '禁行符');
  assert.ok(defense.q.desc.includes('落雷') && defense.e.desc.includes('禁行符'));
  assert.ok(defense.q.cooldown > 0 && defense.e.cooldown > 0);
  assert.ok(defense.q.desc.includes('减速') && defense.e.desc.includes(`${Math.round(TOWER_ORDER_BLOCK_PCT * 100)}%`));

  const siege = towerOrderDefs(true);
  assert.equal(siege.q.name, '战鼓令');
  assert.equal(siege.e.name, '加固令');
  assert.ok(siege.q.desc.includes(`+${Math.round((TOWER_ORDER_HASTE_MULT - 1) * 100)}%`));
  assert.ok(siege.e.desc.includes(`回复 ${Math.round(TOWER_ORDER_CORE_HEAL_PCT * 100)}%`));
  assert.ok(siege.e.desc.includes(`减伤 ${Math.round((1 - TOWER_ORDER_GUARD_MULT) * 100)}%`));
  assert.ok(siege.q.cooldown >= 10 && siege.e.cooldown >= 10);

  assert.equal(towerOrderDamage(1, 1), TOWER_ORDER_THUNDER_BASE);
  assert.equal(towerOrderDamage(5, 1), TOWER_ORDER_THUNDER_BASE + 4 * TOWER_ORDER_THUNDER_PER_WAVE);
  assert.equal(towerOrderDamage(5, 1.5), Math.round((TOWER_ORDER_THUNDER_BASE + 4 * TOWER_ORDER_THUNDER_PER_WAVE) * 1.5));
  assert.ok(towerOrderDamage(99, 1) > towerOrderDamage(10, 1), '落雷伤害随波次递增');
  assert.ok(towerOrderDamage(1, 0) >= 1, '增伤系数下限保证伤害至少为 1');
});
