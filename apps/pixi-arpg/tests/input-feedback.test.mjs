import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAMAGE_AGGREGATE_WINDOW,
  DamageNumberAggregator,
  FLASH_MAX_ALPHA,
  FLASH_MIN_INTERVAL,
  HITSTOP_LIGHT_RATIO,
  HITSTOP_MAX,
  HITSTOP_SECONDS,
  MAX_FLOAT_TEXTS,
  TRAUMA_DECAY_PER_SEC,
  TRAUMA_MAX_SHAKE_PX,
  addTrauma,
  createFlashGate,
  decayTrauma,
  gateFlash,
  hitStopEnabled,
  hitStopForHit,
  hitStopSimScale,
  mergeHitStop,
  shouldShowDamageNumber,
  tickHitStop,
  traumaShakeOffset,
} from '../src/game/feedback.ts';
import {
  AIM_DEFLECT_MAX_DEG,
  AIM_RANGE,
  AIM_SWITCH_COOLDOWN,
  AIM_SWITCH_ADVANTAGE,
  BOSS_AIM_RANGE,
  aimScore,
  aimTurnRate,
  applyJoystickDeadzone,
  deflectAngle,
  extractionTouchButtonLayout,
  gamepadAimAssist,
  normalizeAngle,
  pickAimTarget,
  pointInRect,
  stepAimAngle,
  touchButtonLayout,
  touchJoystickLayout,
  towerMenuLayout,
} from '../src/game/aim.ts';
import {
  applyGamepadRadialDeadzone,
  readGamepad,
} from '../src/game/gamepad.ts';
import { DEFAULT_CONTROL_PREFS, normalizeControlPrefs } from '../src/game/prefs.ts';
import { LANE_TOWER_SPOTS, SNAKE_TOWER_SPOTS } from '../src/game/tower-defense.ts';

const DEG = Math.PI / 180;

test('命中停顿：档位、上限、同帧取最大值与时间缩放', () => {
  assert.equal(HITSTOP_MAX, 0.2);
  assert.equal(hitStopForHit({ crit: false, kill: false }), 0, '小怪普通命中不触发');
  assert.equal(hitStopForHit({ crit: false, kill: false, ratio: HITSTOP_LIGHT_RATIO - 0.01 }), 0);
  assert.equal(hitStopForHit({ crit: false, kill: false, ratio: HITSTOP_LIGHT_RATIO }), HITSTOP_SECONDS.light);
  assert.equal(hitStopForHit({ crit: true, kill: false }), HITSTOP_SECONDS.crit);
  assert.equal(hitStopForHit({ crit: true, kill: false, heavy: true }), HITSTOP_SECONDS.heavy, '重击优先于暴击');
  assert.equal(hitStopForHit({ crit: true, kill: true }), HITSTOP_SECONDS.kill, '击杀优先于暴击');
  assert.equal(hitStopForHit({ crit: false, kill: true, bossKill: true }), HITSTOP_SECONDS.bossKill);
  assert.equal(hitStopForHit({ crit: false, kill: true, bossKill: true }), 0.2);
  assert.ok(HITSTOP_SECONDS.light < HITSTOP_SECONDS.crit && HITSTOP_SECONDS.crit < HITSTOP_SECONDS.heavy);
  assert.ok(HITSTOP_SECONDS.heavy < HITSTOP_SECONDS.kill);

  assert.equal(mergeHitStop(0.05, 0.1), 0.1, '同帧多次命中取最大值不叠加');
  assert.equal(mergeHitStop(0.15, 0.05), 0.15);
  assert.equal(mergeHitStop(0.18, 0.2), 0.2, '封顶 0.2 秒');
  assert.equal(mergeHitStop(0.19, 0.5), 0.2);
  assert.equal(mergeHitStop(0, -1), 0);

  assert.equal(hitStopSimScale(0), 1);
  assert.equal(hitStopSimScale(0.001), 0.08);
  assert.ok(Math.abs(tickHitStop(0.05, 0.02) - 0.03) < 1e-12);
  assert.equal(tickHitStop(0.05, 0.2), 0);
  assert.equal(tickHitStop(0, 0.016), 0);
  // 真实时间递减：0.2 → 0.05/帧 → 4–5 帧后耗尽（0.05 的二进制浮点误差最多多 1 帧）；期间模拟步长被缩放。
  let remaining = 0.2;
  let frames = 0;
  while (remaining > 0 && frames < 20) {
    remaining = tickHitStop(remaining, 0.05);
    frames += 1;
  }
  assert.ok(frames >= 4 && frames <= 5, `0.2 秒停顿约 4–5 帧耗尽（实际 ${frames}）`);
  assert.equal(remaining, 0);

  assert.equal(hitStopEnabled({}), true);
  assert.equal(hitStopEnabled({ hitStop: true }), true);
  assert.equal(hitStopEnabled({ hitStop: false }), false);
  assert.equal(hitStopEnabled({ reducedMotion: true }), false);
});

test('震屏 trauma：叠加封顶、线性衰减与 trauma² 偏移', () => {
  assert.equal(addTrauma(0.5, 0.3), 0.8);
  assert.equal(addTrauma(0.8, 0.5), 1, '封顶 1');
  assert.equal(addTrauma(0.5, -1), 0.5, '负增量不生效');
  assert.equal(addTrauma(0, 0.2), 0.2);
  assert.equal(decayTrauma(1, 0.5), Math.max(0, 1 - TRAUMA_DECAY_PER_SEC * 0.5));
  assert.equal(decayTrauma(0.01, 1), 0);
  assert.equal(decayTrauma(0.5, -1), 0.5);

  assert.deepEqual(traumaShakeOffset(0, 1.23), { x: 0, y: 0 });
  assert.deepEqual(traumaShakeOffset(-0.5, 1.23), { x: 0, y: 0 });
  const t = 0.123;
  const full = traumaShakeOffset(1, t);
  const half = traumaShakeOffset(0.5, t);
  // trauma=0.5 时幅度为满值的 0.25（trauma²）。
  assert.ok(Math.abs(half.x / full.x - 0.25) < 1e-9);
  assert.ok(Math.abs(half.y / full.y - 0.25) < 1e-9);
  assert.ok(Math.abs(full.x) <= TRAUMA_MAX_SHAKE_PX && Math.abs(full.y) <= TRAUMA_MAX_SHAKE_PX);
  const scaled = traumaShakeOffset(1, t, TRAUMA_MAX_SHAKE_PX, 0.5);
  assert.ok(Math.abs(scaled.x - full.x * 0.5) < 1e-9, 'shakeScale 线性生效');
  const zeroScale = traumaShakeOffset(1, t, TRAUMA_MAX_SHAKE_PX, 0);
  assert.deepEqual(zeroScale, { x: 0, y: 0 });
  // 确定性：同参数重复计算结果一致（非随机白噪声）。
  assert.deepEqual(traumaShakeOffset(0.7, t), traumaShakeOffset(0.7, t));
  assert.notDeepEqual(traumaShakeOffset(0.7, t), traumaShakeOffset(0.7, t + 0.05));
});

test('伤害数字：偏好过滤、同目标聚合、暴击不合并与条数上限', () => {
  assert.equal(MAX_FLOAT_TEXTS, 72);
  assert.equal(DAMAGE_AGGREGATE_WINDOW, 0.18);
  assert.equal(shouldShowDamageNumber('all', false), true);
  assert.equal(shouldShowDamageNumber('all', true), true);
  assert.equal(shouldShowDamageNumber('crit', false), false);
  assert.equal(shouldShowDamageNumber('crit', true), true);
  assert.equal(shouldShowDamageNumber('off', true), false);
  assert.equal(shouldShowDamageNumber('off', false), false);

  const agg = new DamageNumberAggregator();
  assert.deepEqual(agg.record(1, 10, false, 0, 'all'), { action: 'new', total: 10 });
  assert.deepEqual(agg.record(1, 5.4, false, 0.1, 'all'), { action: 'merge', total: 15 }, '窗口内累加并四舍五入');
  assert.deepEqual(agg.record(1, 7, false, 0.28, 'all'), { action: 'merge', total: 22 }, '距上次 0.18 秒仍合并');
  assert.deepEqual(agg.record(1, 7, false, 0.47, 'all'), { action: 'new', total: 7 }, '超过窗口新建');
  assert.deepEqual(agg.record(2, 4, false, 0.1, 'all'), { action: 'new', total: 4 }, '不同目标互不合并');
  // 暴击单独显示：新建并结束该目标当前聚合窗口。
  assert.deepEqual(agg.record(1, 30, true, 0.5, 'all'), { action: 'new', total: 30 });
  assert.deepEqual(agg.record(1, 3, false, 0.55, 'all'), { action: 'new', total: 3 }, '暴击后新普通伤害重新起算');
  // 偏好过滤。
  const offAgg = new DamageNumberAggregator();
  assert.deepEqual(offAgg.record(1, 10, false, 0, 'off'), { action: 'skip', total: 0 });
  assert.deepEqual(offAgg.record(1, 10, true, 0, 'off'), { action: 'skip', total: 0 });
  assert.equal(offAgg.size, 0);
  const critAgg = new DamageNumberAggregator();
  assert.deepEqual(critAgg.record(1, 10, false, 0, 'crit'), { action: 'skip', total: 0 });
  assert.deepEqual(critAgg.record(1, 10, true, 0, 'crit'), { action: 'new', total: 10 });
  assert.equal(critAgg.size, 0, '暴击单独显示，不进入普通伤害聚合表');
  // 清理超时记录。
  const pruneAgg = new DamageNumberAggregator();
  pruneAgg.record(1, 5, false, 0, 'all');
  pruneAgg.record(2, 5, false, 1, 'all');
  assert.equal(pruneAgg.size, 2);
  pruneAgg.prune(1.5);
  assert.equal(pruneAgg.size, 1, '超过 4 倍窗口未更新的目标被清理');
  pruneAgg.reset();
  assert.equal(pruneAgg.size, 0);
});

test('全屏闪光闸门：最小间隔、透明度上限与减少动效缩放', () => {
  assert.equal(FLASH_MIN_INTERVAL, 0.34);
  assert.equal(FLASH_MAX_ALPHA, 0.35);
  const state = createFlashGate();
  const first = gateFlash(state, 0, 0.2);
  assert.deepEqual(first, { allowed: true, alpha: 0.2 });
  const second = gateFlash(state, 0.1, 0.2);
  assert.deepEqual(second, { allowed: false, alpha: 0 }, '0.34 秒内第二次闪光被忽略');
  const third = gateFlash(state, 0.2, 0.99);
  assert.equal(third.allowed, false);
  const fourth = gateFlash(state, 0.34, 0.99);
  assert.equal(fourth.allowed, true);
  assert.equal(fourth.alpha, 0.35, '透明度夹在上限 0.35');
  const big = gateFlash(state, 1, 1.5);
  assert.equal(big.alpha, 0.35);
  const reduced = gateFlash(state, 2, 0.3, { reducedMotion: true });
  assert.equal(reduced.allowed, true);
  assert.ok(Math.abs(reduced.alpha - 0.3 * 0.35) < 1e-9, '减少动效下 alpha × 0.35');
  // exempt 跳过最小间隔，但仍受上限与减少动效约束。
  const afterFlash = gateFlash(state, 2.05, 0.2, { exempt: true });
  assert.equal(afterFlash.allowed, true, '首领阶段切换可跳过间隔');
  assert.equal(afterFlash.alpha, 0.2);
  const burst = gateFlash(state, 2.06, 0.8, { exempt: true });
  assert.equal(burst.alpha, 0.35);
  const exemptReduced = gateFlash(state, 2.07, 0.2, { exempt: true, reducedMotion: true });
  assert.ok(Math.abs(exemptReduced.alpha - 0.07) < 1e-9);
  // alpha ≤ 0 不通过且不刷新时间戳。
  const zeroState = createFlashGate();
  const zero = gateFlash(zeroState, 0, 0);
  assert.deepEqual(zero, { allowed: false, alpha: 0 });
  assert.equal(gateFlash(zeroState, 0.01, 0.2).allowed, true, '无效请求不占用间隔');
});

test('虚拟摇杆死区：阈值内归零、超阈值按 (raw-dz)/(1-dz) 重映射且方向不变', () => {
  assert.deepEqual(applyJoystickDeadzone(0, 0, 0.1), { x: 0, y: 0, mag: 0 });
  assert.deepEqual(applyJoystickDeadzone(0.05, 0, 0.1), { x: 0, y: 0, mag: 0 });
  assert.deepEqual(applyJoystickDeadzone(0.1, 0, 0.1), { x: 0, y: 0, mag: 0 }, '恰在阈值上视为 0');
  const half = applyJoystickDeadzone(0.5, 0, 0.1);
  assert.ok(Math.abs(half.mag - 0.4444) < 1e-4, `0.5 → 0.444（实际 ${half.mag}）`);
  assert.ok(Math.abs(half.x - 0.4444) < 1e-4);
  assert.equal(half.y, 0);
  const diag = applyJoystickDeadzone(0.3, 0.4, 0.1);
  assert.ok(Math.abs(diag.mag - 0.4444) < 1e-4);
  assert.ok(Math.abs(diag.x / diag.mag - 0.6) < 1e-9 && Math.abs(diag.y / diag.mag - 0.8) < 1e-9, '方向不变');
  const zeroDz = applyJoystickDeadzone(0.3, 0.4, 0);
  assert.ok(Math.abs(zeroDz.mag - 0.5) < 1e-9, 'dz=0 时幅度不变');
  const clamped = applyJoystickDeadzone(1.5, 0, 0.1);
  assert.equal(clamped.mag, 1, '幅度不超过 1');
  const smallDz = applyJoystickDeadzone(0.5, 0, 0.25);
  assert.ok(Math.abs(smallDz.mag - 1 / 3) < 1e-4, 'dz=0.25 时 0.5 → 0.333');
});

test('自动瞄准评分与选目标：射程、方向加权、首领优先与同分保留', () => {
  assert.equal(AIM_RANGE, 560);
  assert.equal(BOSS_AIM_RANGE, 720);
  assert.equal(AIM_SWITCH_COOLDOWN, 0.35);
  assert.equal(AIM_SWITCH_ADVANTAGE, 0.15);

  assert.equal(aimScore(100, 1, 0.6, false), 100, '正前方无惩罚');
  assert.ok(Math.abs(aimScore(100, 0, 0.6, false) - 100 * 1.36) < 1e-9, '垂直方向（cos=0）惩罚 1 + 0.36');
  assert.ok(Math.abs(aimScore(100, -1, 0.6, false) - 100 * 1.36) < 1e-9, '身后（cos<0）按最大角度惩罚 1.36');
  assert.ok(Math.abs(aimScore(100, 1, 0, false) - 100) < 1e-9 && Math.abs(aimScore(100, -1, 0, false) - 100) < 1e-9, 'aimAssist=0 无方向加权');
  assert.ok(Math.abs(aimScore(100, 1, 1, true) - 85) < 1e-9, '首领 ×0.85');
  assert.equal(aimScore(100, -3, 5, false), aimScore(100, -1, 1, false), 'assist 夹在 0–1、cos 夹在 ≥ -1 的正向惩罚');

  const dir = [1, 0];
  assert.equal(pickAimTarget([], 0, 0, ...dir, { aimAssist: 0.6 }), null);
  assert.equal(pickAimTarget([{ id: 1, x: 560.5, y: 0, alive: true }], 0, 0, ...dir, { aimAssist: 0 }), null, '560px 外返回 null');
  const edge = pickAimTarget([{ id: 1, x: 560, y: 0, alive: true }], 0, 0, ...dir, { aimAssist: 0 });
  assert.equal(edge.id, 1, '恰在射程边界内可选');
  assert.equal(pickAimTarget([{ id: 1, x: 100, y: 0, alive: false }], 0, 0, ...dir, { aimAssist: 1 }), null, '死亡目标不选');
  const bossFar = pickAimTarget([{ id: 9, x: 700, y: 0, alive: true, boss: true }, { id: 1, x: 500, y: 0, alive: true }], 0, 0, ...dir, { aimAssist: 0 });
  assert.equal(bossFar.id, 1, '首领虽放宽到 720，但评分仍按距离（500 < 700×0.85）');
  const bossOnly = pickAimTarget([{ id: 9, x: 700, y: 0, alive: true, boss: true }], 0, 0, ...dir, { aimAssist: 0 });
  assert.equal(bossOnly.id, 9, '560–720 之间只有首领可选');

  // 方向加权：正前方 100px 与身后 100px，开启辅助选前方。
  const frontBack = [
    { id: 1, x: -100, y: 0, alive: true },
    { id: 2, x: 100, y: 0, alive: true },
  ];
  assert.equal(pickAimTarget(frontBack, 0, 0, ...dir, { aimAssist: 0.6 }).id, 2);
  // 首领优先：普通 100px 正前方 vs 首领 110px 正前方 → 首领 110×0.85=93.5 胜出。
  const bossNear = [
    { id: 1, x: 100, y: 0, alive: true },
    { id: 2, x: 110, y: 0, alive: true, boss: true },
  ];
  assert.equal(pickAimTarget(bossNear, 0, 0, ...dir, { aimAssist: 0 }).id, 2);
  // 同分保留当前：上下对称的两个等距目标。
  const symmetric = [
    { id: 1, x: 100, y: 50, alive: true },
    { id: 2, x: 100, y: -50, alive: true },
  ];
  assert.equal(pickAimTarget(symmetric, 0, 0, ...dir, { aimAssist: 0, currentId: 2, currentScore: aimScore(Math.hypot(100, 50), 100 / Math.hypot(100, 50), 0, false) }).id, 2);
  assert.equal(pickAimTarget(symmetric, 0, 0, ...dir, { aimAssist: 0, currentId: 1 }).id, 1);

  // 迟滞：新目标只优 10%（100 → 90）保留当前；优 20%（100 → 80）且冷却结束才切换。
  const cur = { id: 1, x: 100, y: 0, alive: true };
  const slight = { id: 2, x: 90, y: 0, alive: true };
  const strong = { id: 3, x: 80, y: 0, alive: true };
  const curScore = aimScore(100, 1, 0, false);
  assert.equal(pickAimTarget([cur, slight], 0, 0, ...dir, { aimAssist: 0, currentId: 1, currentScore: curScore, sinceSwitch: 1 }).id, 1, '优势不足 15% 保留当前');
  assert.equal(pickAimTarget([cur, strong], 0, 0, ...dir, { aimAssist: 0, currentId: 1, currentScore: curScore, sinceSwitch: 0.1 }).id, 1, '切换冷却中不切换');
  assert.equal(pickAimTarget([cur, strong], 0, 0, ...dir, { aimAssist: 0, currentId: 1, currentScore: curScore, sinceSwitch: 0.35 }).id, 3, '冷却结束且更优 20% 才切换');
  // 当前目标死亡/消失：直接切到最佳目标，不受冷却影响。
  assert.equal(pickAimTarget([strong], 0, 0, ...dir, { aimAssist: 0, currentId: 1, currentScore: curScore, sinceSwitch: 0.05 }).id, 3);
  // 当前目标超出射程：视为无效并切走。
  const farCurrent = { id: 1, x: 800, y: 0, alive: true };
  assert.equal(pickAimTarget([farCurrent, strong], 0, 0, ...dir, { aimAssist: 0, currentId: 1, currentScore: 1, sinceSwitch: 0.05 }).id, 3);
});

test('辅助瞄准平滑转向：角速度上限与单帧不硬跳', () => {
  assert.equal(aimTurnRate(0), 20);
  assert.equal(aimTurnRate(1), 8);
  assert.ok(Math.abs(aimTurnRate(0.6) - 12.8) < 1e-9);
  const dt = 1 / 60;
  const target = Math.PI / 2;
  let angle = 0;
  let maxStep = 0;
  for (let index = 0; index < 200; index += 1) {
    const next = stepAimAngle(angle, target, dt, 1);
    maxStep = Math.max(maxStep, Math.abs(normalizeAngle(next - angle)));
    angle = next;
  }
  assert.ok(maxStep <= 8 * dt + 1e-9, `单帧转角不超过 8 rad/s × dt（实际 ${maxStep}）`);
  assert.ok(maxStep * (180 / Math.PI) < 25, '单帧远小于 25°');
  assert.ok(Math.abs(normalizeAngle(angle - target)) < 1e-6, '多次迭代后收敛到目标角度');
  // 已接近目标时直接吸附。
  assert.ok(Math.abs(stepAimAngle(target - 0.01, target, dt, 1) - target) < 1e-9);
  // rateMul 限制转向速度（手柄摩擦辅助）。
  const limited = stepAimAngle(0, target, dt, 1, 0.72);
  assert.ok(Math.abs(limited - 8 * dt * 0.72) < 1e-9);
  // 跨 ±π 的环绕转向走短路径：从 -π+0.15 朝 π-0.15 只需 -0.3 rad，按最大步长分步走。
  const wrapped = stepAimAngle(-Math.PI + 0.15, Math.PI - 0.15, dt, 1);
  assert.ok(wrapped < -Math.PI + 0.15 && wrapped > -Math.PI, '向左小步跨过 -π 边界');
  // 距离小于单帧最大步长时直接吸附到环绕后的目标角。
  const snapped = stepAimAngle(-Math.PI + 0.05, Math.PI - 0.05, dt, 1);
  assert.ok(Math.abs(snapped - (Math.PI - 0.05)) < 1e-9);
  assert.ok(Math.abs(normalizeAngle(Math.PI)) === Math.PI);
  assert.ok(Math.abs(normalizeAngle(3 * Math.PI)) === Math.PI);
});

test('手柄摩擦辅助与投射物偏折', () => {
  const none = gamepadAimAssist(0, 1, 0);
  assert.deepEqual(none, { assisted: false, turnMul: 1, cancel: false });
  const inside = gamepadAimAssist(0, 5 * DEG, 1);
  assert.equal(inside.assisted, true);
  assert.equal(inside.cancel, false);
  assert.ok(Math.abs(inside.turnMul - 0.72) < 1e-9);
  const half = gamepadAimAssist(0, 5 * DEG, 0.5);
  assert.ok(Math.abs(half.turnMul - 0.86) < 1e-9, '转向系数随 aimAssist 线性插值');
  const outsideCone = gamepadAimAssist(0, 30 * DEG, 1);
  assert.deepEqual(outsideCone, { assisted: false, turnMul: 1, cancel: false });
  const cancel = gamepadAimAssist(0, 70 * DEG, 1);
  assert.equal(cancel.cancel, true);
  assert.equal(cancel.assisted, false);
  assert.equal(gamepadAimAssist(0, 90 * DEG, 0).cancel, false, 'assist=0 不启用也不取消');

  assert.ok(Math.abs(AIM_DEFLECT_MAX_DEG - 4) < 1e-9);
  assert.equal(deflectAngle(1, 2, 0), 1, 'aimAssist=0 不偏折');
  const d1 = deflectAngle(0, 10 * DEG, 1);
  assert.ok(Math.abs(d1 - 4 * DEG) < 1e-9, '最大偏折 4°');
  const d2 = deflectAngle(0, 2 * DEG, 1);
  assert.ok(Math.abs(d2 - 2 * DEG) < 1e-9, '目标在 4° 内时直接对齐');
  const d3 = deflectAngle(0, 10 * DEG, 0.5);
  assert.ok(Math.abs(d3 - 2 * DEG) < 1e-9, '偏折上限随 aimAssist 缩放');
  const behind = deflectAngle(0, 170 * DEG, 1);
  assert.ok(Math.abs(behind - 4 * DEG) < 1e-9, '身后目标也只在同侧偏折 4°');
  // 环绕方向：从 179° 偏折到 -179° 只需 +2°。
  const wrap = deflectAngle(179 * DEG, -179 * DEG, 1);
  assert.ok(Math.abs(wrap - (-179 * DEG)) < 1e-6);
});

test('触控布局：不同画布下不越界、间距 ≥ 96 且镜像对称', () => {
  const sizes = [
    [1440, 810],
    [1280, 720],
    [960, 540],
  ];
  for (const [width, height] of sizes) {
    for (const mirror of [false, true]) {
      const layout = touchButtonLayout(width, height, mirror);
      assert.equal(layout.length, 4);
      const byRole = Object.fromEntries(layout.map((item) => [item.role, item]));
      assert.equal(byRole.attack.r, 54);
      for (const role of ['q', 'e', 'dash']) {
        assert.ok(byRole[role].r >= 40 && byRole[role].r <= 44, `${role} 半径应在 40–44`);
      }
      for (const item of layout) {
        assert.ok(item.x - item.r >= 0 && item.x + item.r <= width, `${width}×${height} ${item.role} 水平越界`);
        assert.ok(item.y - item.r >= 0 && item.y + item.r <= height, `${width}×${height} ${item.role} 垂直越界`);
        assert.ok(item.y + item.r <= height - 28, '按钮避开底部安全区 28px');
        assert.ok(item.x + item.r <= width - 60 || mirror, '非镜像时按钮远离右边缘');
      }
      for (let i = 0; i < layout.length; i += 1) {
        for (let j = i + 1; j < layout.length; j += 1) {
          const distance = Math.hypot(layout[i].x - layout[j].x, layout[i].y - layout[j].y);
          assert.ok(distance >= 96, `${width}×${height} ${layout[i].role} 与 ${layout[j].role} 间距 ${distance.toFixed(1)} < 96`);
          assert.ok(distance >= layout[i].r + layout[j].r, '按钮热区不重叠');
        }
      }
      const home = touchJoystickLayout(width, height, mirror);
      assert.ok(home.x - 86 >= 0 && home.x + 86 <= width, '摇杆底座水平不越界');
      assert.ok(home.y - 86 >= 0 && home.y + 86 <= height - 28, '摇杆底座避开底部安全区');
      // 摇杆与按钮不重叠。
      for (const item of layout) {
        const distance = Math.hypot(home.x - item.x, home.y - item.y);
        assert.ok(distance > 86 + item.r, '摇杆底座与按钮不重叠');
      }
    }
    const normal = touchButtonLayout(width, height, false);
    const mirrored = touchButtonLayout(width, height, true);
    for (let index = 0; index < normal.length; index += 1) {
      assert.equal(normal[index].role, mirrored[index].role);
      assert.ok(Math.abs(normal[index].x + mirrored[index].x - width) < 1e-9, '镜像布局 x 坐标左右对称');
      assert.equal(normal[index].y, mirrored[index].y);
    }
  }
});

test('搜打撤触控按钮布局：搜刮与安全箱在任何画布下不越界、与技能键间距 ≥ 96 且镜像对称', () => {
  const sizes = [
    [1440, 810],
    [1280, 720],
    [960, 540],
  ];
  for (const [width, height] of sizes) {
    for (const mirror of [false, true]) {
      const skills = touchButtonLayout(width, height, mirror);
      const extra = extractionTouchButtonLayout(width, height, mirror);
      assert.deepEqual(extra.map((item) => item.role), ['loot', 'safe']);
      for (const item of extra) {
        assert.ok(item.r >= 40 && item.r <= 44, `${item.role} 半径应在 40–44`);
        assert.ok(item.x - item.r >= 0 && item.x + item.r <= width, `${width}×${height} ${item.role} 水平越界`);
        assert.ok(item.y - item.r >= 0 && item.y + item.r <= height, `${width}×${height} ${item.role} 垂直越界`);
        assert.ok(item.y + item.r <= height - 28, '搜打撤按钮避开底部安全区 28px');
      }
      const all = [...skills, ...extra];
      for (let i = 0; i < all.length; i += 1) {
        for (let j = i + 1; j < all.length; j += 1) {
          const distance = Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y);
          assert.ok(distance >= 96, `${width}×${height} ${all[i].role} 与 ${all[j].role} 间距 ${distance.toFixed(1)} < 96`);
          assert.ok(distance >= all[i].r + all[j].r, '按钮热区不重叠');
        }
      }
      const home = touchJoystickLayout(width, height, mirror);
      for (const item of extra) {
        const distance = Math.hypot(home.x - item.x, home.y - item.y);
        assert.ok(distance > 86 + item.r, '摇杆底座与搜打撤按钮不重叠');
      }
    }
    const normal = extractionTouchButtonLayout(width, height, false);
    const mirrored = extractionTouchButtonLayout(width, height, true);
    for (let index = 0; index < normal.length; index += 1) {
      assert.equal(normal[index].role, mirrored[index].role);
      assert.ok(Math.abs(normal[index].x + mirrored[index].x - width) < 1e-9, '镜像布局 x 坐标左右对称');
      assert.equal(normal[index].y, mirrored[index].y);
    }
  }
});

test('塔防建造菜单布局：任意画布下不越界、按钮互不重叠、不遮挡摇杆与技能键且镜像对称', () => {
  const sizes = [
    [1440, 810],
    [1280, 720],
    [960, 540],
  ];
  const kindSpecs = ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder'].map((id) => ({ id: `kind:${id}`, action: 'kind', kindId: id }));
  const modes = [
    { name: 'build', row1: kindSpecs, row2: [{ id: 'confirm', action: 'confirm' }, { id: 'cancel', action: 'cancel' }] },
    { name: 'tower', row1: [{ id: 'upgrade', action: 'upgrade' }, { id: 'sell', action: 'sell' }, { id: 'target', action: 'target' }, { id: 'cancel', action: 'cancel' }], row2: [] },
    { name: 'rebuild', row1: [{ id: 'rebuild', action: 'rebuild' }, { id: 'cancel', action: 'cancel' }], row2: [] },
  ];
  // 点到矩形最近距离，用于校验面板不与圆形触控按钮/摇杆重叠。
  const rectDistance = (px, py, rect) => {
    const dx = Math.max(rect.x - px, 0, px - (rect.x + rect.w));
    const dy = Math.max(rect.y - py, 0, py - (rect.y + rect.h));
    return Math.hypot(dx, dy);
  };
  const rectsOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  for (const [width, height] of sizes) {
    for (const mirror of [false, true]) {
      for (const mode of modes) {
        const layout = towerMenuLayout(width, height, mirror, mode.row1, mode.row2);
        const panel = layout.panel;
        assert.ok(panel.w > 0 && panel.h > 0, `${mode.name} 面板尺寸为正`);
        assert.ok(panel.x >= 0 && panel.y >= 0 && panel.x + panel.w <= width && panel.y + panel.h <= height, `${width}×${height} ${mode.name} 面板越界`);
        assert.ok(panel.y + panel.h <= height - 28, '面板避开底部安全区 28px');
        const buttons = [...layout.row1, ...layout.row2];
        assert.equal(buttons.length, mode.row1.length + mode.row2.length);
        assert.deepEqual(layout.row1.map((b) => b.id), mode.row1.map((b) => b.id));
        assert.deepEqual(layout.row2.map((b) => b.id), mode.row2.map((b) => b.id));
        for (const btn of buttons) {
          assert.ok(btn.w > 0 && btn.h > 0, `${mode.name} ${btn.id} 尺寸为正`);
          assert.ok(btn.x >= panel.x && btn.x + btn.w <= panel.x + panel.w, `${mode.name} ${btn.id} 超出面板宽度`);
          assert.ok(btn.y >= panel.y && btn.y + btn.h <= panel.y + panel.h, `${mode.name} ${btn.id} 超出面板高度`);
          assert.ok(btn.h >= 40, `${btn.id} 按钮高度 ≥ 40 便于触控`);
        }
        for (let i = 0; i < buttons.length; i += 1) {
          for (let j = i + 1; j < buttons.length; j += 1) {
            assert.ok(!rectsOverlap(buttons[i], buttons[j]), `${width}×${height} ${mode.name} ${buttons[i].id} 与 ${buttons[j].id} 重叠`);
          }
        }
        // 面板不遮挡技能按钮与虚拟摇杆（保留 8px 余量）。
        for (const item of touchButtonLayout(width, height, mirror)) {
          assert.ok(rectDistance(item.x, item.y, panel) > item.r + 8, `${width}×${height} ${mode.name} 面板遮挡 ${item.role}`);
        }
        const home = touchJoystickLayout(width, height, mirror);
        assert.ok(rectDistance(home.x, home.y, panel) > 86 + 8, `${width}×${height} ${mode.name} 面板遮挡摇杆`);
        // 底部技能栏位于 y = height - 56 ± 32，面板必须整体在其上方。
        assert.ok(panel.y + panel.h <= height - 56 - 32, `${width}×${height} ${mode.name} 面板压住底部技能栏`);
      }
    }
    // 镜像对称：左右手布局的面板与按钮关于画布中线镜像。
    for (const mode of modes) {
      const normal = towerMenuLayout(width, height, false, mode.row1, mode.row2);
      const mirrored = towerMenuLayout(width, height, true, mode.row1, mode.row2);
      assert.ok(Math.abs(normal.panel.x + mirrored.panel.x + normal.panel.w - width) < 1e-6, `${mode.name} 面板镜像对称`);
      assert.ok(Math.abs(normal.panel.w - mirrored.panel.w) < 1e-6, `${mode.name} 面板镜像等宽`);
      assert.equal(normal.panel.y, mirrored.panel.y);
      const left = [...normal.row1, ...normal.row2];
      const right = [...mirrored.row1, ...mirrored.row2];
      for (let index = 0; index < left.length; index += 1) {
        // 面板整体镜像到另一侧后，按钮在面板内部的排布保持从左到右的阅读顺序（不反向）。
        assert.equal(left[index].id, right[index].id);
        assert.ok(Math.abs(left[index].x - normal.panel.x - (right[index].x - mirrored.panel.x)) < 1e-6, `${mode.name} ${left[index].id} 面板内偏移一致`);
        assert.equal(left[index].y, right[index].y);
        assert.ok(Math.abs(left[index].w - right[index].w) < 1e-6);
      }
    }
  }
  // 命中判定：矩形内与带边距外扩。
  const rect = { x: 100, y: 200, w: 80, h: 40 };
  assert.equal(pointInRect(140, 220, rect), true);
  assert.equal(pointInRect(99, 220, rect), false);
  assert.equal(pointInRect(98, 220, rect, 4), true);
  assert.equal(pointInRect(184, 220, rect), false);
});

test('塔防建造菜单避让选中塔位：低处建塔点不被面板遮挡，高处塔位保持底部布局', () => {
  const width = 1440;
  const height = 810;
  const buildMode = {
    row1: [
      { id: 'kind:arrow', action: 'kind', kindId: 'arrow' },
      { id: 'kind:rapid', action: 'kind', kindId: 'rapid' },
      { id: 'kind:cannon', action: 'kind', kindId: 'cannon' },
      { id: 'kind:frost', action: 'kind', kindId: 'frost' },
      { id: 'kind:poison', action: 'kind', kindId: 'poison' },
      { id: 'kind:thunder', action: 'kind', kindId: 'thunder' },
    ],
    row2: [{ id: 'confirm', action: 'confirm' }, { id: 'cancel', action: 'cancel' }],
  };
  const covers = (panel, point, radius) =>
    point.x >= panel.x - radius && point.x <= panel.x + panel.w + radius && point.y >= panel.y - radius && point.y <= panel.y + panel.h + radius;
  const base = towerMenuLayout(width, height, false, buildMode.row1, buildMode.row2);
  // 默认底部布局会盖住 lane 的 (636,686) 与 snake 的 (566,644)、(761,644)，加入避让后必须翻转。
  for (const point of [{ x: 636, y: 686 }, { x: 566, y: 644 }, { x: 761, y: 644 }]) {
    assert.equal(covers(base.panel, point, 32), true, `默认布局应覆盖低处塔位 (${point.x},${point.y})`);
    for (const mirror of [false, true]) {
      const layout = towerMenuLayout(width, height, mirror, buildMode.row1, buildMode.row2, { ...point, radius: 32 });
      assert.equal(covers(layout.panel, point, 32), false, `避让后不应遮挡 (${point.x},${point.y})`);
      assert.ok(layout.panel.y >= 0 && layout.panel.y + layout.panel.h <= height - 28, '翻转后仍在画布与底部安全区内');
      assert.ok(layout.panel.y < base.panel.y, '低处塔位触发面板翻转到上方');
      for (const btn of [...layout.row1, ...layout.row2]) {
        assert.ok(btn.x >= layout.panel.x && btn.x + btn.w <= layout.panel.x + layout.panel.w);
        assert.ok(btn.y >= layout.panel.y && btn.y + btn.h <= layout.panel.y + layout.panel.h);
      }
    }
  }
  // 全部 lane/snake 塔位逐一避让：面板不覆盖选中塔位，且按钮仍位于面板内。
  for (const point of [...LANE_TOWER_SPOTS, ...SNAKE_TOWER_SPOTS]) {
    const layout = towerMenuLayout(width, height, false, buildMode.row1, buildMode.row2, { ...point, radius: 32 });
    assert.equal(covers(layout.panel, point, 32), false, `塔位 (${point.x},${point.y}) 被菜单遮挡`);
  }
  // 高处塔位 (270,318) 原本就不在底部面板范围内，不应翻转。
  const highPoint = { x: 270, y: 318, radius: 32 };
  const high = towerMenuLayout(width, height, false, buildMode.row1, buildMode.row2, highPoint);
  assert.equal(high.panel.y, base.panel.y, '高处塔位保持底部布局');
  // 小屏 667×375 下翻转后仍避开底部技能栏与安全区。
  const small = towerMenuLayout(667, 375, false, buildMode.row1, buildMode.row2, { x: 566, y: 344, radius: 32 });
  assert.ok(small.panel.y + small.panel.h <= 375 - 56 - 32, '小屏翻转后被底部技能栏约束');
  assert.ok(small.panel.y >= 0 && small.panel.y + small.panel.h <= 375 - 28, '小屏翻转后不越界');
});

test('手柄径向死区与灵敏度：内死区防漂移、输出归一化夹在 1 以内', () => {
  const inner = applyGamepadRadialDeadzone(0.05, 0, 0.24, 0.08);
  assert.deepEqual(inner, { x: 0, y: 0, active: false }, '内死区内的输入视为漂移');
  const mid = applyGamepadRadialDeadzone(0.5, 0, 0.24, 0.08);
  // 内死区重映射：(0.5-0.08)/0.92 = 0.45652 → 主死区 (0.45652-0.24)/0.76 = 0.2849
  assert.ok(mid.active);
  assert.ok(Math.abs(mid.x - 0.2849) < 1e-3, `内死区 0.08 时 0.5 → 0.285（实际 ${mid.x}）`);
  const legacy = applyGamepadRadialDeadzone(0.5, 0, 0.24, 0);
  assert.ok(Math.abs(legacy.x - (0.5 - 0.24) / 0.76) < 1e-9, 'inner=0 时与原径向死区一致');
  const full = applyGamepadRadialDeadzone(1, 0, 0.24, 0.08);
  assert.ok(Math.abs(full.x - 1) < 1e-9, '满幅输出归一化为 1');
  const diag = applyGamepadRadialDeadzone(0.6, 0.8, 0.24, 0);
  assert.ok(Math.abs(diag.x / diag.y - 0.75) < 1e-9, '方向不变');
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-9, '斜向满幅归一化为 1');

  const pad = {
    id: 'test-pad',
    connected: true,
    axes: [0.9, 0, -0.9, 0],
    buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
  };
  const normal = readGamepad(pad, { innerDeadzone: 0.08, sensitivity: 1 });
  assert.equal(normal.connected, true);
  assert.ok(normal.moveX > 0.8, '无灵敏度缩放时接近满幅');
  assert.ok(normal.aimActive && Math.abs(normal.aimX + 1) < 1e-9, '瞄准方向归一化为单位向量');
  const slow = readGamepad(pad, { innerDeadzone: 0.08, sensitivity: 0.5 });
  assert.ok(Math.abs(slow.moveX - normal.moveX * 0.5) < 1e-9, '灵敏度 0.5 时移动幅度减半');
  const fast = readGamepad(pad, { innerDeadzone: 0.08, sensitivity: 5 });
  assert.ok(Math.abs(fast.moveX - 1) < 1e-9, '灵敏度超上限夹到 1.5 且幅度不超过 1');
  const drift = readGamepad({ ...pad, axes: [0.1, 0, 0.05, 0] }, { innerDeadzone: 0.08 });
  assert.equal(drift.moveX, 0, '内死区过滤摇杆漂移');
  assert.equal(drift.aimActive, false);
});

test('操控偏好：WP3 新增字段默认值与非法值夹取', () => {
  const prefs = DEFAULT_CONTROL_PREFS;
  assert.equal(prefs.hitStop, true);
  assert.equal(prefs.hitStopScale, 1);
  assert.equal(prefs.damageNumbers, 'all');
  assert.equal(prefs.shakeScale, 1);
  assert.equal(prefs.aimAssist, 0.6);
  assert.equal(prefs.touchDeadzone, 0.1);
  assert.equal(prefs.touchJoystickMode, 'floating');
  assert.equal(prefs.touchHaptic, false);
  assert.equal(prefs.gamepadSensitivity, 1);
  assert.equal(prefs.gamepadVibrateStrength, 1);
  assert.equal(prefs.gamepadInnerDeadzone, 0.08);

  // 旧存档（没有任何新字段）解析后全部取默认值。
  const legacy = normalizeControlPrefs({ touchScale: 1.1, gamepadDeadzone: 0.3 });
  assert.equal(legacy.touchScale, 1.1);
  assert.equal(legacy.hitStop, true);
  assert.equal(legacy.damageNumbers, 'all');
  assert.equal(legacy.aimAssist, 0.6);
  assert.equal(legacy.gamepadSensitivity, 1);
  assert.equal(legacy.gamepadInnerDeadzone, 0.08);

  // 非法值回退或夹取到合法区间。
  const bad = normalizeControlPrefs({
    hitStop: 0,
    hitStopScale: 9,
    damageNumbers: 'sometimes',
    shakeScale: -3,
    aimAssist: 5,
    touchDeadzone: 0,
    touchJoystickMode: 'weird',
    touchHaptic: 1,
    gamepadSensitivity: 99,
    gamepadVibrateStrength: -1,
    gamepadInnerDeadzone: 0.9,
  });
  assert.equal(bad.hitStop, false);
  assert.equal(bad.damageNumbers, 'all');
  assert.equal(bad.hitStopScale, 1.5, 'hitStopScale 夹在 0–1.5');
  assert.equal(bad.shakeScale, 0);
  assert.equal(bad.aimAssist, 1);
  assert.equal(bad.touchDeadzone, 0.05, 'touchDeadzone 下限 0.05');
  assert.equal(bad.touchJoystickMode, 'floating');
  assert.equal(bad.touchHaptic, true);
  assert.equal(bad.gamepadSensitivity, 1.5);
  assert.equal(bad.gamepadVibrateStrength, 0);
  assert.equal(bad.gamepadInnerDeadzone, 0.2);
  const lowSens = normalizeControlPrefs({ gamepadSensitivity: 0.1, hitStopScale: -1, aimAssist: -1 });
  assert.equal(lowSens.gamepadSensitivity, 0.5);
  assert.equal(lowSens.hitStopScale, 0);
  assert.equal(lowSens.aimAssist, 0);
  assert.equal(normalizeControlPrefs({ damageNumbers: 'crit' }).damageNumbers, 'crit');
  assert.equal(normalizeControlPrefs({ damageNumbers: 'off' }).damageNumbers, 'off');
  assert.equal(normalizeControlPrefs({ touchJoystickMode: 'fixed' }).touchJoystickMode, 'fixed');
});
