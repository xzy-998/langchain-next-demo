// 战斗手感与反馈的纯计算模块：命中停顿、震屏 trauma、伤害数字过滤/聚合与全屏闪光闸门。

/** 命中停顿上限（秒）：无论多少重击叠加都不超过该值。 */
export const HITSTOP_MAX = 0.2;
/** 命中停顿期间世界模拟的时间缩放（保留 8% 速度，避免完全冻结造成输入迟滞）。 */
export const HITSTOP_SLOW_SCALE = 0.08;
/** 普通命中触发轻停顿所需的单次伤害占目标最大生命比例（15%）。 */
export const HITSTOP_LIGHT_RATIO = 0.15;

/** 各档位停顿时长（秒）：轻击 1 帧、暴击约 3 帧、重击约 6 帧、击杀约 7 帧、首领击杀 0.2 秒。 */
export const HITSTOP_SECONDS = {
  light: 0.016,
  crit: 0.055,
  heavy: 0.1,
  kill: 0.12,
  bossKill: 0.2,
} as const;

/** 命中停顿档位。 */
export type HitStopTier = keyof typeof HITSTOP_SECONDS;

/** 一次命中的停顿时长决策依据。 */
export interface HitStopInfo {
  crit: boolean;
  kill: boolean;
  bossKill?: boolean;
  heavy?: boolean;
  /** 本次伤害占目标最大生命比例（用于普通命中的轻停顿判定）。 */
  ratio?: number;
}

/**
 * 按命中等级计算停顿秒数：击杀首领 > 击杀 > 重击 > 暴击 > 高比例普通命中 > 0。
 * 小怪密集普通命中（伤害不足 15% 最大生命且未暴击）不触发，避免拖沓。
 */
export function hitStopForHit(info: HitStopInfo): number {
  if (info.bossKill) return HITSTOP_SECONDS.bossKill;
  if (info.kill) return HITSTOP_SECONDS.kill;
  if (info.heavy) return HITSTOP_SECONDS.heavy;
  if (info.crit) return HITSTOP_SECONDS.crit;
  if ((info.ratio ?? 0) >= HITSTOP_LIGHT_RATIO) return HITSTOP_SECONDS.light;
  return 0;
}

/** 同帧多次命中取最大值且不叠加，并夹在 HITSTOP_MAX 以内。 */
export function mergeHitStop(current: number, add: number): number {
  return Math.min(HITSTOP_MAX, Math.max(Math.max(0, current), Math.max(0, add)));
}

/** 剩余停顿时间大于 0 时把模拟步长缩放为 8%，否则保持原步长。 */
export function hitStopSimScale(remaining: number): number {
  return remaining > 0 ? HITSTOP_SLOW_SCALE : 1;
}

/** 按真实帧间隔递减剩余停顿时间。 */
export function tickHitStop(remaining: number, dt: number): number {
  return Math.max(0, remaining - Math.max(0, dt));
}

/** 偏好是否允许命中停顿：`hitStop` 关闭或 `reducedMotion` 开启时不生效。 */
export function hitStopEnabled(prefs: { hitStop?: boolean; reducedMotion?: boolean }): boolean {
  return prefs.hitStop !== false && !prefs.reducedMotion;
}

// ---------------------------------------------------------------------------
// 震屏 trauma 模型
// ---------------------------------------------------------------------------

/** trauma 满值（1）时最大震动像素（再乘以 `shakeScale`）。 */
export const TRAUMA_MAX_SHAKE_PX = 10;
/** trauma 每秒自然衰减量（trauma 从 1 衰减到 0 约 0.56 秒）。 */
export const TRAUMA_DECAY_PER_SEC = 1.8;

/** 叠加 trauma 并封顶 1（不叠加到负值）。 */
export function addTrauma(current: number, delta: number): number {
  return Math.min(1, Math.max(0, current + Math.max(0, delta)));
}

/** 每帧按固定速率衰减 trauma。 */
export function decayTrauma(current: number, dt: number): number {
  return Math.max(0, current - TRAUMA_DECAY_PER_SEC * Math.max(0, dt));
}

/**
 * 由 trauma 与时间计算世界层震动偏移：幅度 = `maxPx × shakeScale × trauma²`，
 * 噪声为两路不同频率的正弦叠加（确定性、无白噪声抖动，同参数结果一致）。
 */
export function traumaShakeOffset(
  trauma: number,
  time: number,
  maxPx = TRAUMA_MAX_SHAKE_PX,
  shakeScale = 1,
): { x: number; y: number } {
  if (trauma <= 0) return { x: 0, y: 0 };
  const amp = maxPx * Math.max(0, Math.min(1, shakeScale)) * trauma * trauma;
  if (amp <= 0) return { x: 0, y: 0 };
  const nx = Math.sin(time * 37) + 0.5 * Math.sin(time * 61 + 1.3);
  const ny = Math.sin(time * 43 + 2.1) + 0.5 * Math.sin(time * 71 + 0.7);
  return { x: (amp * nx) / 1.5, y: (amp * ny) / 1.5 };
}

// ---------------------------------------------------------------------------
// 伤害数字
// ---------------------------------------------------------------------------

/** 伤害数字显示模式：全部 / 仅暴击 / 关闭（治疗、金币等其它飘字不受影响）。 */
export type DamageNumberMode = 'all' | 'crit' | 'off';
/** 同一目标普通伤害数字的聚合时间窗（秒）。 */
export const DAMAGE_AGGREGATE_WINDOW = 0.18;
/** 飘字总上限，超出时移除最早一条。 */
export const MAX_FLOAT_TEXTS = 72;

/** 按偏好判断一次伤害数字是否应当显示。 */
export function shouldShowDamageNumber(mode: DamageNumberMode, crit: boolean): boolean {
  if (mode === 'off') return false;
  if (mode === 'crit') return crit;
  return true;
}

/** 一次伤害数字记录后的处理决策：新建、并入已有数字、或按偏好跳过。 */
export interface DamageAggregateDecision {
  action: 'new' | 'merge' | 'skip';
  total: number;
}

/**
 * 同目标伤害聚合器：同一目标在 0.18 秒窗口内的普通伤害合并累加为一条数字；
 * 暴击单独显示且不合并（并结束该目标当前聚合窗口）；`'off'` / `'crit'` 偏好下普通伤害直接跳过。
 */
export class DamageNumberAggregator {
  private active = new Map<number, { total: number; at: number }>();

  // 记录一次伤害；now 为当前对局时间（秒），由调用方传入以便确定性测试。
  record(targetId: number, amount: number, crit: boolean, now: number, mode: DamageNumberMode): DamageAggregateDecision {
    if (!shouldShowDamageNumber(mode, crit)) return { action: 'skip', total: 0 };
    const value = Math.max(0, Math.round(amount));
    if (crit) {
      this.active.delete(targetId);
      return { action: 'new', total: value };
    }
    const prev = this.active.get(targetId);
    // 留 1e-9 的浮点容差：0.28 - 0.1 在二进制浮点下略大于 0.18。
    if (prev && now - prev.at <= DAMAGE_AGGREGATE_WINDOW + 1e-9) {
      prev.total += value;
      prev.at = now;
      return { action: 'merge', total: prev.total };
    }
    this.active.set(targetId, { total: value, at: now });
    return { action: 'new', total: value };
  }

  // 清理长时间未更新的目标条目，避免大量敌人 id 累积占用内存。
  prune(now: number): void {
    for (const [id, entry] of this.active) {
      if (now - entry.at > DAMAGE_AGGREGATE_WINDOW * 4) this.active.delete(id);
    }
  }

  // 对局重开或清场时清空全部聚合记录。
  reset(): void {
    this.active.clear();
  }

  // 当前仍在聚合窗口内跟踪的目标数量。
  get size(): number {
    return this.active.size;
  }
}

// ---------------------------------------------------------------------------
// 全屏闪光闸门
// ---------------------------------------------------------------------------

/** 两次全屏闪光的最小间隔（秒），对应每秒最多约 3 次。 */
export const FLASH_MIN_INTERVAL = 0.34;
/** 单次全屏闪光透明度上限。 */
export const FLASH_MAX_ALPHA = 0.35;
/** 减少动效模式下的闪光缩放系数。 */
export const FLASH_REDUCED_MOTION_SCALE = 0.35;

/** 闪光闸门状态：记录上一次允许闪光的时间戳。 */
export interface FlashGateState {
  lastAt: number;
}

// 创建初始闸门状态（尚未闪过光）。
export function createFlashGate(): FlashGateState {
  return { lastAt: -Infinity };
}

/**
 * 闪光闸门判定：最小间隔内（0.34 秒）的请求被忽略（返回 allowed=false、alpha=0）；
 * 通过时 alpha 夹在 `FLASH_MAX_ALPHA` 以内，`reducedMotion` 下再乘以 0.35。
 * `exempt` 用于首领阶段切换等关键事件：跳过间隔限制，但仍受透明度上限与减少动效缩放约束。
 */
export function gateFlash(
  state: FlashGateState,
  now: number,
  alpha: number,
  options: { reducedMotion?: boolean; exempt?: boolean } = {},
): { allowed: boolean; alpha: number } {
  if (!options.exempt && now - state.lastAt < FLASH_MIN_INTERVAL) return { allowed: false, alpha: 0 };
  let value = Math.max(0, Math.min(FLASH_MAX_ALPHA, alpha));
  if (options.reducedMotion) value *= FLASH_REDUCED_MOTION_SCALE;
  if (value <= 0) return { allowed: false, alpha: 0 };
  state.lastAt = now;
  return { allowed: true, alpha: value };
}
