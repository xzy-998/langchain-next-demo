import type { BossKind, EnemyType, GameConfig, SiegeRules, TowerRules } from './types.ts';
import { FIELD } from './config.ts';
import {
  TOWER_KINDS,
  TOWER_PATHS,
  getTowerKind,
  getTowerLevelStats,
  isTowerBuildPath,
  towerSpotCostMul,
  towerSpotDamageMul,
  towerSpotRangeMul,
  towerUpgradeCost,
  type PathPoint,
  type TowerKind,
  type TowerKindDef,
  type TowerPathChoice,
  type TowerSpotBonus,
  type TowerTargetMode,
} from './towers.ts';
import { bossKindOf, buildWave, resolveWaveDef } from './waves.ts';
import { activePacingRules, isBreatherWave, waveGrowth } from './pacing.ts';

// ---------------------------------------------------------------------------
// 路径轨道：折线弧长参数化
// ---------------------------------------------------------------------------

/** 重新导出塔防路径编号联合类型（lane / snake / spiral / fortress），供各调用方统一引用。 */
export type { TowerPathChoice };

/** 预计算好每段长度与累计长度的路径轨道。 */
export interface PathTrack {
  id: TowerPathChoice;
  points: PathPoint[];
  /** 每段长度（points.length - 1 项）。 */
  segments: number[];
  /** 累计长度：cum[0] = 0，cum[i] 为到达第 i 个点的累计距离，最后一项为总长。 */
  cum: number[];
  total: number;
}

// 数值夹在 [min, max] 区间内。
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// 四舍五入到指定小数位。
function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** 由折线点集构建路径轨道（保留两位小数长度）。 */
export function buildTrack(points: PathPoint[], id: TowerPathChoice = 'lane'): PathTrack {
  const segments: number[] = [];
  const cum: number[] = [0];
  for (let index = 1; index < points.length; index += 1) {
    const length = Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y);
    segments.push(length);
    cum.push(cum[cum.length - 1] + length);
  }
  return { id, points, segments, cum, total: cum[cum.length - 1] ?? 0 };
}

/** 按路径编号（lane / snake / spiral / fortress）返回预计算轨道；未知编号回退 lane。 */
export function towerTrack(path: string): PathTrack {
  const id: TowerPathChoice = isTowerBuildPath(path) ? path : 'lane';
  return buildTrack(TOWER_PATHS[id], id);
}

/**
 * 计算路径上距起点 distance 处（0–total，超出夹到端点）的坐标、切线方向角与横向偏移（lateral 沿法线偏移，用于错开同路敌人）。
 * 采用折线弧长线性插值，拐角处严格停在折线上，不产生过冲。
 */
export function trackPosition(track: PathTrack, distance: number, lateral = 0): { x: number; y: number; angle: number } {
  const d = clamp(distance, 0, track.total);
  const points = track.points;
  if (points.length === 0) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1 || track.total <= 0) return { x: points[0].x, y: points[0].y, angle: 0 };
  let index = 0;
  while (index < track.segments.length - 1 && d > track.cum[index + 1]) index += 1;
  const a = points[index];
  const b = points[index + 1];
  const segment = track.segments[index] || 1;
  const t = clamp((d - track.cum[index]) / segment, 0, 1);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  return {
    x: a.x + (b.x - a.x) * t - Math.sin(angle) * lateral,
    y: a.y + (b.y - a.y) * t + Math.cos(angle) * lateral,
    angle,
  };
}

/** 沿路径前进：返回新进度（不超过总长，不后退）。 */
export function advanceTrack(track: PathTrack, distance: number, step: number): number {
  return Math.min(track.total, Math.max(0, distance) + Math.max(0, step));
}

/** 以固定速度沿路径走完全程所需秒数。 */
export function travelTime(track: PathTrack, speed: number): number {
  return track.total / Math.max(1, speed);
}

/** 计算某点到折线的最短距离（用于走廊净空与建塔点校验）。 */
export function distanceToPolyline(points: readonly PathPoint[], x: number, y: number): number {
  let best = Infinity;
  if (points.length === 1) return Math.hypot(points[0].x - x, points[0].y - y);
  for (let index = 1; index < points.length; index += 1) {
    const a = points[index - 1];
    const b = points[index];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    const t = lenSq > 0 ? clamp(((x - a.x) * dx + (y - a.y) * dy) / lenSq, 0, 1) : 0;
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const distance = Math.hypot(x - px, y - py);
    if (distance < best) best = distance;
  }
  return best;
}

/** 圆形射程与路径的交集长度（像素）：沿路径按 sampleStep 采样，落在圆内的采样点计入。 */
export function pathLengthWithinRange(track: PathTrack, x: number, y: number, range: number, sampleStep = 2): number {
  if (track.total <= 0) return 0;
  const samples = Math.max(1, Math.ceil(track.total / sampleStep));
  const step = track.total / samples;
  let inside = 0;
  for (let index = 0; index <= samples; index += 1) {
    const point = trackPosition(track, Math.min(track.total, index * step));
    if (Math.hypot(point.x - x, point.y - y) <= range) inside += 1;
  }
  return round((inside / (samples + 1)) * track.total, 1);
}

/** 多个建塔点合计能覆盖的路径长度与比例（每个采样点被任意一个塔位射程覆盖即计为已覆盖）。 */
export function pathCoverage(track: PathTrack, spots: readonly PathPoint[], range: number, sampleStep = 4): { covered: number; ratio: number } {
  if (track.total <= 0) return { covered: 0, ratio: 0 };
  const samples = Math.max(1, Math.ceil(track.total / sampleStep));
  const step = track.total / samples;
  let coveredCount = 0;
  for (let index = 0; index <= samples; index += 1) {
    const point = trackPosition(track, Math.min(track.total, index * step));
    if (spots.some((spot) => Math.hypot(spot.x - point.x, spot.y - point.y) <= range)) coveredCount += 1;
  }
  const covered = round((coveredCount / (samples + 1)) * track.total, 1);
  return { covered, ratio: round(covered / track.total, 4) };
}

// ---------------------------------------------------------------------------
// 建塔点：手写坐标 + 自动补点 + 校验
// ---------------------------------------------------------------------------

/**
 * lane 路径的 12 个预置建塔点（按路径进度排序）。
 * 第 17 轮手写坐标基于早期草稿路径，与 towers.ts 定稿折线不一致，已按定稿路径重新采样：
 * 走廊净空 ≥80、点距 ≥70、每点射程 320 覆盖 ≥520px、总覆盖 100%。
 */
export const LANE_TOWER_SPOTS: PathPoint[] = [
  { x: 131, y: 488 },
  { x: 270, y: 318 },
  { x: 388, y: 400 },
  { x: 434, y: 342 },
  { x: 388, y: 490 },
  { x: 216, y: 576 },
  { x: 447, y: 530 },
  { x: 636, y: 686 },
  { x: 525, y: 522 },
  { x: 482, y: 466 },
  { x: 530, y: 412 },
  { x: 600, y: 333 },
];

/**
 * snake 路径的 12 个预置建塔点（按路径进度排序）。
 * 同样按定稿折线重新采样：走廊净空 ≥80、点距 ≥70、每点射程 320 覆盖 ≥707px、总覆盖 100%。
 */
export const SNAKE_TOWER_SPOTS: PathPoint[] = [
  { x: 187, y: 268 },
  { x: 386, y: 268 },
  { x: 581, y: 268 },
  { x: 779, y: 268 },
  { x: 964, y: 282 },
  { x: 964, y: 476 },
  { x: 761, y: 644 },
  { x: 566, y: 644 },
  { x: 380, y: 468 },
  { x: 216, y: 429 },
  { x: 446, y: 444 },
  { x: 652, y: 280 },
];

/**
 * spiral 路径的 16 个预置建塔点（按路径进度排序）。
 * 回环迷径四段平行走廊夹出内外两层射界：走廊净空 ≥77、点距 ≥117、每点射程 320 覆盖 ≥495px、总覆盖 100%。
 */
export const SPIRAL_TOWER_SPOTS: PathPoint[] = [
  { x: 160, y: 468 },
  { x: 1220, y: 184 },
  { x: 1220, y: 400 },
  { x: 1100, y: 341 },
  { x: 560, y: 352 },
  { x: 332, y: 344 },
  { x: 180, y: 640 },
  { x: 340, y: 568 },
  { x: 428, y: 412 },
  { x: 456, y: 688 },
  { x: 568, y: 568 },
  { x: 668, y: 688 },
  { x: 768, y: 568 },
  { x: 868, y: 688 },
  { x: 968, y: 568 },
  { x: 1168, y: 532 },
];

/**
 * fortress 路径的 16 个预置建塔点（按路径进度排序）。
 * 外郭一圈 + 瓮城回折：走廊净空 ≥78、点距 ≥107、每点射程 320 覆盖 ≥825px、总覆盖 100%。
 */
export const FORTRESS_TOWER_SPOTS: PathPoint[] = [
  { x: 100, y: 256 },
  { x: 868, y: 288 },
  { x: 1036, y: 256 },
  { x: 1220, y: 344 },
  { x: 1200, y: 572 },
  { x: 992, y: 572 },
  { x: 484, y: 572 },
  { x: 308, y: 572 },
  { x: 232, y: 408 },
  { x: 324, y: 464 },
  { x: 432, y: 440 },
  { x: 540, y: 408 },
  { x: 668, y: 268 },
  { x: 628, y: 568 },
  { x: 828, y: 568 },
  { x: 1064, y: 424 },
];

/** 四条路径的手写建塔点表（旧路径各 12 点，新路径各 16 点）。 */
export const TOWER_SPOT_POINTS: Record<TowerPathChoice, PathPoint[]> = {
  lane: LANE_TOWER_SPOTS,
  snake: SNAKE_TOWER_SPOTS,
  spiral: SPIRAL_TOWER_SPOTS,
  fortress: FORTRESS_TOWER_SPOTS,
};

/**
 * 新路径预置建塔点中的特殊塔位表（键为预置数组下标）：
 * 高地塔位提升射程、超载塔位提升伤害、富矿塔位降低造价；旧 lane/snake 不设特殊塔位以保持兼容。
 */
export const TOWER_SPOT_BONUS_POINTS: Partial<Record<TowerPathChoice, Partial<Record<number, TowerSpotBonus>>>> = {
  spiral: {
    0: 'gilded',
    3: 'overcharge',
    4: 'highland',
    5: 'overcharge',
    7: 'highland',
    12: 'gilded',
    14: 'overcharge',
  },
  fortress: {
    1: 'overcharge',
    4: 'gilded',
    6: 'gilded',
    9: 'overcharge',
    10: 'highland',
    11: 'highland',
    15: 'overcharge',
  },
};

/** 单个建塔点：坐标、路径覆盖长度、是否来自手写预置与可选特殊塔位加成。 */
export interface TowerSpot extends PathPoint {
  coverage: number;
  preset: boolean;
  /** 特殊塔位加成（仅新路径的预置点提供，自动补点与旧路径缺省）。 */
  bonus?: TowerSpotBonus;
}

/** 建塔点校验结果：各项问题清单与覆盖率信息。 */
export interface TowerSpotValidation {
  ok: boolean;
  issues: string[];
  minSpacing: number;
  minCoverage: number;
  totalCoverageRatio: number;
}

/** 建塔点与路径走廊/核心/出生点的最小净空常量。 */
export const SPOT_CORRIDOR_CLEARANCE = 40;
export const SPOT_MIN_SPACING = 64;
export const SPOT_CORE_CLEARANCE = 128;
export const SPOT_SPAWN_CLEARANCE = 64;
export const SPOT_FIELD_MARGIN = 28;
/** 覆盖度与最弱塔种校验都按最弱基础射程 320 计算（R84）。 */
export const WEAKEST_TOWER_RANGE = 320;

/**
 * 校验一组建塔点是否满足全部约束：
 * 位于 FIELD 内（留 28px 边距）、两两距离 ≥ 64、距路径中心线 ≥ halfWidth + 40、
 * 距终点核心 ≥ 128、距起点出生点 ≥ 64、每点射程（320）× 路径覆盖 ≥ coverageMin、总覆盖率 ≥ 0.85。
 */
export function validateTowerSpots(
  spots: readonly PathPoint[],
  track: PathTrack,
  options: { pathHalfWidth?: number; coverageMin?: number; minSpacing?: number } = {},
): TowerSpotValidation {
  const halfWidth = options.pathHalfWidth ?? 36;
  const coverageMin = options.coverageMin ?? 480;
  const minSpacing = options.minSpacing ?? SPOT_MIN_SPACING;
  const issues: string[] = [];
  const start = track.points[0];
  const end = track.points[track.points.length - 1];
  let minSpacingFound = Infinity;
  let minCoverage = Infinity;
  spots.forEach((spot, index) => {
    if (
      spot.x < FIELD.left + SPOT_FIELD_MARGIN ||
      spot.x > FIELD.right - SPOT_FIELD_MARGIN ||
      spot.y < FIELD.top + SPOT_FIELD_MARGIN ||
      spot.y > FIELD.bottom - SPOT_FIELD_MARGIN
    ) {
      issues.push(`#${index} 越出场地边界 (${spot.x},${spot.y})`);
    }
    const corridor = distanceToPolyline(track.points, spot.x, spot.y);
    if (corridor < halfWidth + SPOT_CORRIDOR_CLEARANCE) {
      issues.push(`#${index} 距路径走廊过近 ${round(corridor, 1)} < ${halfWidth + SPOT_CORRIDOR_CLEARANCE}`);
    }
    if (start && Math.hypot(spot.x - start.x, spot.y - start.y) < SPOT_SPAWN_CLEARANCE) {
      issues.push(`#${index} 距出生点过近`);
    }
    if (end && Math.hypot(spot.x - end.x, spot.y - end.y) < SPOT_CORE_CLEARANCE) {
      issues.push(`#${index} 距核心过近`);
    }
    const coverage = pathLengthWithinRange(track, spot.x, spot.y, WEAKEST_TOWER_RANGE);
    if (coverage < coverageMin) issues.push(`#${index} 覆盖不足 ${coverage} < ${coverageMin}`);
    if (coverage < minCoverage) minCoverage = coverage;
  });
  for (let i = 0; i < spots.length; i += 1) {
    for (let j = i + 1; j < spots.length; j += 1) {
      const distance = Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y);
      if (distance < minSpacingFound) minSpacingFound = distance;
      if (distance < minSpacing) issues.push(`#${i} 与 #${j} 间距 ${round(distance, 1)} < ${minSpacing}`);
    }
  }
  const total = pathCoverage(track, spots, WEAKEST_TOWER_RANGE);
  if (total.ratio < 0.85) issues.push(`总覆盖率 ${total.ratio} < 0.85`);
  return {
    ok: issues.length === 0,
    issues,
    minSpacing: Number.isFinite(minSpacingFound) ? round(minSpacingFound, 1) : 0,
    minCoverage: Number.isFinite(minCoverage) ? minCoverage : 0,
    totalCoverageRatio: total.ratio,
  };
}

// 由轨道上的距离与法线偏移生成候选采样点。
function normalCandidate(track: PathTrack, distance: number, lateral: number): PathPoint {
  const point = trackPosition(track, distance, lateral);
  return { x: Math.round(point.x), y: Math.round(point.y) };
}

/**
 * 沿路径法线偏移采样补充建塔点：在路径两侧交替取 halfWidth + 44 偏移的候选点，
 * 过滤场地边界、走廊净空、与现有点距离 < 64、覆盖不足的点，再按“最远点”贪心挑选，直到达到目标数量或无候选。
 */
export function sampleTowerSpots(
  track: PathTrack,
  targetCount: number,
  existing: readonly PathPoint[],
  options: { pathHalfWidth?: number; coverageMin?: number } = {},
): PathPoint[] {
  const halfWidth = options.pathHalfWidth ?? 36;
  const coverageMin = options.coverageMin ?? 480;
  const lateral = halfWidth + 44;
  const start = track.points[0];
  const end = track.points[track.points.length - 1];
  const chosen: PathPoint[] = [...existing];
  const result: PathPoint[] = [];
  const candidates: TowerSpot[] = [];
  for (let d = 40; d <= track.total - 40; d += 36) {
    for (const side of [1, -1]) {
      const point = normalCandidate(track, d, side * lateral);
      if (
        point.x < FIELD.left + SPOT_FIELD_MARGIN ||
        point.x > FIELD.right - SPOT_FIELD_MARGIN ||
        point.y < FIELD.top + SPOT_FIELD_MARGIN ||
        point.y > FIELD.bottom - SPOT_FIELD_MARGIN
      ) {
        continue;
      }
      if (distanceToPolyline(track.points, point.x, point.y) < halfWidth + SPOT_CORRIDOR_CLEARANCE - 1) continue;
      if (start && Math.hypot(point.x - start.x, point.y - start.y) < SPOT_SPAWN_CLEARANCE) continue;
      if (end && Math.hypot(point.x - end.x, point.y - end.y) < SPOT_CORE_CLEARANCE) continue;
      const coverage = pathLengthWithinRange(track, point.x, point.y, WEAKEST_TOWER_RANGE);
      if (coverage < coverageMin) continue;
      candidates.push({ ...point, coverage, preset: false });
    }
  }
  while (result.length + existing.length < targetCount && candidates.length > 0) {
    let bestIndex = -1;
    let bestScore = -1;
    for (let index = 0; index < candidates.length; index += 1) {
      const candidate = candidates[index];
      let nearest = Infinity;
      for (const other of chosen) {
        const d = Math.hypot(candidate.x - other.x, candidate.y - other.y);
        if (d < nearest) nearest = d;
      }
      if (nearest < 70) continue;
      // 评分：与现有点的最近距离为主，覆盖长度为辅，保证新点尽量分散。
      const score = Math.min(nearest, 240) + candidate.coverage * 0.05;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    }
    if (bestIndex < 0) break;
    const picked = candidates.splice(bestIndex, 1)[0];
    result.push({ x: picked.x, y: picked.y });
    chosen.push({ x: picked.x, y: picked.y });
  }
  return result;
}

/**
 * 按塔防规则生成建塔点：手写点原样作为预置；
 * `spotCount` 小于手写点数时按覆盖度从高到低取前 N 个，大于时沿路径法线采样补足。
 */
export function generateTowerSpots(pathId: TowerPathChoice, rules: Pick<TowerRules, 'spotCount' | 'pathHalfWidth' | 'spotCoverageMin'>): TowerSpot[] {
  const track = towerTrack(pathId);
  const bonusMap = TOWER_SPOT_BONUS_POINTS[pathId] ?? {};
  const preset = TOWER_SPOT_POINTS[pathId].map((point, index) => ({
    ...point,
    coverage: pathLengthWithinRange(track, point.x, point.y, WEAKEST_TOWER_RANGE),
    preset: true,
    ...(bonusMap[index] ? { bonus: bonusMap[index] } : {}),
  }));
  const count = clamp(Math.round(rules.spotCount), 6, 20);
  let chosen: TowerSpot[];
  if (count < preset.length) {
    chosen = [...preset].sort((a, b) => b.coverage - a.coverage).slice(0, count);
  } else if (count > preset.length) {
    const extra = sampleTowerSpots(track, count, preset, { pathHalfWidth: rules.pathHalfWidth, coverageMin: rules.spotCoverageMin });
    chosen = [
      ...preset,
      ...extra.map((point) => ({ ...point, coverage: pathLengthWithinRange(track, point.x, point.y, WEAKEST_TOWER_RANGE), preset: false })),
    ];
  } else {
    chosen = preset;
  }
  return chosen.map((spot, index) => ({ ...spot, index }));
}

// ---------------------------------------------------------------------------
// 建塔校验与目标选择
// ---------------------------------------------------------------------------

/** 建塔失败原因（与设计文档 4 项一致）。 */
export type PlaceBlockReason = '已被占用' | '超出建造范围' | '金币不足' | '会挡住出怪路径';

/** 建塔校验上下文：由调用方根据建塔点状态、金币与路径占用情况填写。 */
export interface PlaceCheckContext {
  /** 是否落在允许建造的建塔点范围内。 */
  inBuildRange: boolean;
  /** 建塔点是否已被占用。 */
  occupied: boolean;
  /** 放置后是否会挡住出怪路径（maze 模式与异常点位使用）。 */
  blocksPath: boolean;
  gold: number;
  /** 是否为第一座箭塔（享受 firstTowerDiscountPct 折扣）。 */
  firstTowerArrow?: boolean;
  /** 所在建塔点的特殊加成（富矿塔位降低造价）。 */
  bonus?: TowerSpotBonus;
}

/** 建塔校验结果：通过时返回实际费用。 */
export interface PlaceCheckResult {
  ok: boolean;
  reason?: PlaceBlockReason;
  cost: number;
}

/** 计算建造费用：首座箭塔按 firstTowerDiscountPct 打折（默认 0.5 → 25 金），其余按基础造价。 */
export function towerBuildCost(
  kind: TowerKindDef,
  rules: Pick<TowerRules, 'firstTowerDiscountPct'>,
  firstTowerArrow = false,
  spotBonus?: TowerSpotBonus,
): number {
  const base = Math.max(0, Math.round(kind.cost));
  let cost = base;
  if (firstTowerArrow && kind.id === 'arrow') {
    const discount = clamp(rules.firstTowerDiscountPct, 0, 1);
    cost = Math.max(0, Math.round(base * (1 - discount)));
  }
  // 富矿塔位造价倍率（0.85）；无加成时为 1，直接返回以保持既有数值口径。
  const costMul = towerSpotCostMul(spotBonus);
  return costMul === 1 ? cost : Math.max(0, Math.round(cost * costMul));
}

/** 建塔校验：按 超出建造范围 → 已被占用 → 会挡住出怪路径 → 金币不足 的顺序返回第一个失败原因。 */
export function canPlaceTower(kind: TowerKindDef, rules: Pick<TowerRules, 'firstTowerDiscountPct'>, ctx: PlaceCheckContext): PlaceCheckResult {
  const cost = towerBuildCost(kind, rules, Boolean(ctx.firstTowerArrow), ctx.bonus);
  if (!ctx.inBuildRange) return { ok: false, reason: '超出建造范围', cost };
  if (ctx.occupied) return { ok: false, reason: '已被占用', cost };
  if (ctx.blocksPath) return { ok: false, reason: '会挡住出怪路径', cost };
  if (ctx.gold < cost) return { ok: false, reason: '金币不足', cost };
  return { ok: true, cost };
}

/** 塔的索敌候选（普通怪或首领）。progress 为路径进度（像素），direct 模式下缺省时按距核心距离退化。 */
export interface TowerTargetCandidate {
  id: number;
  x: number;
  y: number;
  r: number;
  alive: boolean;
  progress?: number;
  hp: number;
  maxHp: number;
  boss?: boolean;
}

/**
 * 选择索敌目标：
 * - first（默认）：射程内路径进度最大者；无 progress 时（direct）选离核心最近者；
 * - strongest：最大生命最高者；mostHp：当前生命最高者；nearest：距塔最近者；
 * 同分一律保留先出现者（稳定排序）。
 */
export function selectTowerTarget(
  mode: TowerTargetMode,
  tower: { x: number; y: number; range: number },
  candidates: readonly TowerTargetCandidate[],
  core?: { x: number; y: number },
): number | null {
  let bestId: number | null = null;
  let bestScore = -Infinity;
  for (const candidate of candidates) {
    if (!candidate.alive) continue;
    const distance = Math.hypot(candidate.x - tower.x, candidate.y - tower.y);
    if (distance - candidate.r > tower.range) continue;
    let score: number;
    if (mode === 'nearest') {
      score = -distance;
    } else if (mode === 'strongest') {
      score = candidate.maxHp * 1000 - distance;
    } else if (mode === 'mostHp') {
      score = candidate.hp * 1000 - distance;
    } else if (candidate.progress !== undefined) {
      score = candidate.progress;
    } else {
      const target = core ?? { x: 0, y: 0 };
      score = -Math.hypot(candidate.x - target.x, candidate.y - target.y);
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = candidate.id;
    }
  }
  return bestId;
}

// ---------------------------------------------------------------------------
// 塔射击档案（等级 × 全局倍率 × 塔芯恩赐）
// ---------------------------------------------------------------------------

/** 某座塔在指定等级下的完整射击档案。 */
export interface TowerShotProfile {
  kind: TowerKind;
  level: number;
  damage: number;
  interval: number;
  range: number;
  dps: number;
  splashRadius?: number;
  slowPct?: number;
  slowDuration?: number;
  poisonDpsPerStack?: number;
  poisonDuration?: number;
  poisonMaxStacks?: number;
  chainTargets?: number;
  chainFalloff?: number;
}

/**
 * 计算射击档案：等级属性按 R89 绝对倍率（getTowerLevelStats），
 * 再乘全局 damageMul / intervalMul / rangeMul 与塔芯恩赐（1 + powerBonus）。
 * 毒伤按升级伤害倍率放大（Lv1 10/s、Lv2 15.5/s、Lv3 23/s，R85）。
 */
export function towerShotProfile(
  kind: TowerKindDef,
  rules: TowerRules,
  level: number,
  powerBonus = 0,
  spotBonus?: TowerSpotBonus,
): TowerShotProfile {
  // 等级夹取在 1 到 maxLevel 之间，超限输入与满级结果一致。
  const clampedLevel = Math.min(Math.max(1, Math.round(level)), Math.max(1, Math.round(rules.maxLevel)));
  const stats = getTowerLevelStats(kind, rules, clampedLevel);
  // 特殊塔位加成：高地塔位放大射程，超载塔位放大伤害与毒伤，无加成时为 1（旧数值完全不变）。
  const spotDamageMul = towerSpotDamageMul(spotBonus);
  const spotRangeMul = towerSpotRangeMul(spotBonus);
  const damageMul = Math.max(0, rules.damageMul) * (1 + Math.max(-0.9, powerBonus)) * spotDamageMul;
  const damage = round(stats.damage * damageMul);
  const interval = round(Math.max(0.05, stats.interval * Math.max(0.1, rules.intervalMul)));
  const range = round(stats.range * Math.max(0.1, rules.rangeMul) * spotRangeMul);
  const levelDamageRatio = stats.damage / Math.max(0.0001, kind.damage);
  const profile: TowerShotProfile = {
    kind: kind.id,
    level: clampedLevel,
    damage,
    interval,
    range,
    dps: round(damage / interval),
  };
  if (kind.splashRadius !== undefined) profile.splashRadius = round(kind.splashRadius * Math.max(0.1, rules.rangeMul));
  if (kind.slowPct !== undefined) {
    profile.slowPct = kind.slowPct;
    profile.slowDuration = kind.slowDuration ?? 1.6;
  }
  if (kind.poison) {
    profile.poisonDpsPerStack = round(kind.poison.dpsPerStack * levelDamageRatio * damageMul);
    profile.poisonDuration = kind.poison.duration;
    profile.poisonMaxStacks = kind.poison.maxStacks;
  }
  if (kind.chain) {
    profile.chainTargets = kind.chain.targets;
    profile.chainFalloff = kind.chain.falloff;
  }
  return profile;
}

/** 某座塔升级到下一级所需金币（委托 towers.ts 的绝对倍率口径）。 */
export function nextUpgradeCost(kind: TowerKindDef, rules: TowerRules, currentLevel: number): number {
  const maxLevel = Math.max(1, Math.round(rules.maxLevel));
  if (currentLevel >= maxLevel) return 0;
  return towerUpgradeCost(kind, rules, currentLevel);
}

/**
 * 估算单塔对敌群的等效 DPS（压力模型用）：
 * 重炮溅射按 1.9 倍单目标 DPS、雷电连锁按跳数等比衰减求和、毒雾按平均 2 层毒折算；
 * 箭塔/速射/冰霜为单目标 DPS（冰霜的拖延效果另行折算进暴露时长）。
 */
export function effectiveTowerDps(profile: TowerShotProfile): number {
  let dps = profile.dps;
  if (profile.splashRadius !== undefined) dps *= 1.9;
  if (profile.chainTargets && profile.chainTargets > 1) {
    const falloff = profile.chainFalloff ?? 0.75;
    let factor = 0;
    for (let jump = 0; jump < profile.chainTargets; jump += 1) factor += falloff ** jump;
    dps *= factor;
  }
  if (profile.poisonDpsPerStack !== undefined) dps += profile.poisonDpsPerStack * 2;
  return dps;
}

// ---------------------------------------------------------------------------
// 攻城（siege）纯函数
// ---------------------------------------------------------------------------

/** 首领停步攻城时每次攻击的间隔（秒）。 */
export const BOSS_SIEGE_INTERVAL = 2.2;
/** 爆破工自爆触发距离（像素）。 */
export const SAPPER_TRIGGER_RADIUS = 70;
/** 爆破工靠近后引爆的前摇（秒）。 */
export const SAPPER_FUSE_SECONDS = 0.5;

/** 爆破工自爆伤害：塔最大生命的 sapperTowerDamagePct（默认 40%）。 */
export function sapperExplodeDamage(towerMaxHp: number, rules: Pick<SiegeRules, 'sapperTowerDamagePct'>): number {
  return Math.max(1, Math.round(Math.max(0, towerMaxHp) * clamp(rules.sapperTowerDamagePct, 0, 1)));
}

/** 首领每次攻城攻击造成的塔伤害：bossTowerDps × 2.2 秒（默认 18 → 40）。 */
export function bossSiegeDamage(rules: Pick<SiegeRules, 'bossTowerDps'>): number {
  return Math.max(1, Math.round(Math.max(0, rules.bossTowerDps) * BOSS_SIEGE_INTERVAL));
}

/** 首领是否进入攻城距离（距某座塔 ≤ bossTriggerRadius，默认 90）。 */
export function bossShouldSiege(distance: number, rules: Pick<SiegeRules, 'bossTriggerRadius'>): boolean {
  return distance <= Math.max(0, rules.bossTriggerRadius);
}

/** 被毁塔的半价重建费用（rebuildCostPct × 基础造价）。 */
export function towerRebuildCost(kind: TowerKindDef, rules: Pick<SiegeRules, 'rebuildCostPct'>): number {
  return Math.max(0, Math.round(kind.cost * clamp(rules.rebuildCostPct, 0, 1)));
}

// ---------------------------------------------------------------------------
// 无渲染塔防压力模拟（测试与示例自动放塔脚本共用）
// ---------------------------------------------------------------------------

/** 模拟计划步骤：在某波开始前建造或升级指定塔位。 */
export interface TowerPlanStep {
  wave: number;
  action: 'build' | 'upgrade';
  spot: number;
  kind?: TowerKind;
  targetMode?: TowerTargetMode;
  /** 可选的最高升级目标等级（upgrade 步骤默认只升 1 级；填写后一次升到该等级，金币不足则逐级尝试）。 */
  toLevel?: number;
}

/** 单波模拟结果。 */
export interface WavePressureResult {
  wave: number;
  cleared: boolean;
  spawned: number;
  killed: number;
  leaked: number;
  leakDamage: number;
  coreHp: number;
  coreMaxHp: number;
  gold: number;
  towers: number;
  /** 压力估算：本波敌人有效生命 / (塔与主角在该波持续时间内理论输出)。 */
  pressure: number;
  duration: number;
}

/** 整局模拟报告。 */
export interface TowerPressureReport {
  waves: WavePressureResult[];
  clearedAll: boolean;
  coreHp: number;
  coreMaxHp: number;
  gold: number;
  towers: number;
  spots: TowerSpot[];
  trackLength: number;
}

interface SimTowerState {
  spot: number;
  kind: TowerKind;
  level: number;
  cd: number;
  invested: number;
  targetMode: TowerTargetMode;
}

interface SimEnemyState {
  id: number;
  type: EnemyType;
  bossKind: BossKind | null;
  elite: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  speed: number;
  damage: number;
  distance: number;
  alive: boolean;
  slowUntil: number;
  poisonStacks: number;
  poisonUntil: number;
  poisonDps: number;
  reward: number;
}

/** 模拟默认主角每秒输出（不依赖角色成长，仅用于让基线接近真实操作：主角站在核心旁清理漏网之鱼）。 */
export const DEFAULT_SIM_HERO_DPS = 26;

/**
 * 无渲染塔防模拟：按 `config.waves` 编排沿路径刷怪，塔按 `plan` 逐波建造/升级并自动索敌开火，
 * 统计每波清怪、漏怪、核心血量、金币与压力估算。不读取渲染与随机数，同输入结果完全可复现。
 */
export function simulateTowerPressure(
  config: GameConfig,
  plan: TowerPlanStep[] = [],
  options: { heroDps?: number; maxTimePerWave?: number; waves?: number } = {},
): TowerPressureReport {
  const rules = config.rules;
  const towerRules = rules.tower;
  const pacing = activePacingRules(rules);
  // 按路径编号解析实际使用的折线（direct 等旧值回退 lane），与运行期 towerTrack 口径一致。
  const pathId: TowerPathChoice = isTowerBuildPath(towerRules.path) ? towerRules.path : 'lane';
  const track = towerTrack(pathId);
  const spots = generateTowerSpots(pathId, towerRules);
  const heroDps = Math.max(0, options.heroDps ?? DEFAULT_SIM_HERO_DPS) * Math.max(0.1, towerRules.playerDamageScale);
  const coreMaxHp = Math.max(1, Math.round(rules.coreHp));
  const playableWaves = Math.max(1, config.waves.length);
  const totalWaves = Math.max(1, Math.round(options.waves ?? (rules.mode === 'endless' ? playableWaves * 2 : playableWaves)));
  const enabledKinds = new Set(towerRules.enabledKinds.filter((id) => getTowerKind(id)));
  const maxLevel = Math.max(1, Math.round(towerRules.maxLevel));
  const scaling = config.scaling;
  const dt = 0.05;
  const maxTime = Math.max(30, options.maxTimePerWave ?? 300);
  let gold = Math.max(0, Math.round(towerRules.startGold));
  let coreHp = coreMaxHp;
  let nextEnemyId = 1;
  let firstArrowBuilt = false;
  const towers: SimTowerState[] = [];
  const reports: WavePressureResult[] = [];

  // 执行某波开始前的建造/升级计划：金币不足的步骤直接跳过。
  const applyPlan = (wave: number): void => {
    for (const step of plan) {
      if (step.wave !== wave) continue;
      if (step.action === 'build') {
        if (step.spot < 0 || step.spot >= spots.length) continue;
        if (towers.some((tower) => tower.spot === step.spot)) continue;
        const kindId = step.kind ?? 'arrow';
        if (!enabledKinds.has(kindId)) continue;
        const kindDef = getTowerKind(kindId);
        if (!kindDef) continue;
        const cost = towerBuildCost(kindDef, towerRules, !firstArrowBuilt && kindId === 'arrow', spots[step.spot].bonus);
        if (gold < cost) continue;
        gold -= cost;
        if (!firstArrowBuilt && kindId === 'arrow') firstArrowBuilt = true;
        towers.push({ spot: step.spot, kind: kindId, level: 1, cd: 0.2, invested: cost, targetMode: step.targetMode ?? 'first' });
      } else {
        const tower = towers.find((item) => item.spot === step.spot);
        if (!tower) continue;
        const kindDef = getTowerKind(tower.kind);
        if (!kindDef) continue;
        const target = Math.min(maxLevel, Math.max(tower.level + 1, step.toLevel ?? tower.level + 1));
        while (tower.level < target) {
          const cost = towerUpgradeCost(kindDef, towerRules, tower.level);
          if (gold < cost) break;
          gold -= cost;
          tower.invested += cost;
          tower.level += 1;
        }
      }
    }
  };

  for (let wave = 1; wave <= totalWaves; wave += 1) {
    applyPlan(wave);
    const schedule = buildWave(config, wave);
    const growth = pacing ? waveGrowth(wave, pacing) : null;
    const hpBaseMul = pacing ? Math.max(0.05, pacing.enemyHpBaseMul) : 1;
    const hpGrowth = growth?.hpMul ?? 1;
    const dmgGrowth = growth?.dmgMul ?? 1;
    const speedGrowth = growth?.speedMul ?? 1;
    const enemies: SimEnemyState[] = [];
    let spawnIndex = 0;
    let waveTime = 0;
    let killed = 0;
    let leaked = 0;
    let leakDamage = 0;
    let effectiveHpTotal = 0;
    let lastSpawnAt = 0;
    let speedSum = 0;
    let cleared = false;

    const killReward = (victim: SimEnemyState): void => {
      victim.hp = 0;
      victim.alive = false;
      killed += 1;
      gold += victim.reward;
    };
    // 对敌方单位结算一次伤害：普通伤害先扣护盾，ignoreShield 为真时（毒伤）直接扣生命。
    const hit = (victim: SimEnemyState, amount: number, ignoreShield: boolean): void => {
      if (!victim.alive) return;
      let damage = amount;
      if (!ignoreShield && victim.shield > 0) {
        const absorbed = Math.min(victim.shield, damage);
        victim.shield -= absorbed;
        damage -= absorbed;
      }
      victim.hp -= damage;
      if (victim.hp <= 0) killReward(victim);
    };

    while (waveTime < maxTime) {
      // 出怪：按编排时间依次生成。
      while (spawnIndex < schedule.length && schedule[spawnIndex].at <= waveTime) {
        const entry = schedule[spawnIndex];
        spawnIndex += 1;
        lastSpawnAt = Math.max(lastSpawnAt, entry.at);
        const bossKind = bossKindOf(entry.type);
        if (bossKind) {
          const bossDef = config.bosses[bossKind];
          const hp = Math.max(1, Math.round(bossDef.hp * Math.max(0.2, scaling.bossHpMult)));
          const speed = 55 * speedGrowth;
          enemies.push({
            id: nextEnemyId++,
            type: 'brute',
            bossKind,
            elite: false,
            hp,
            maxHp: hp,
            shield: 0,
            speed,
            damage: Math.max(20, Math.round(90 * dmgGrowth)),
            distance: 0,
            alive: true,
            slowUntil: 0,
            poisonStacks: 0,
            poisonUntil: 0,
            poisonDps: 0,
            reward: Math.round(40 + wave * 8),
          });
          effectiveHpTotal += hp;
          speedSum += speed;
        } else {
          const type = entry.type as EnemyType;
          const enemyDef = config.enemies[type];
          const hp = Math.max(
            1,
            Math.round(enemyDef.hp * (1 + (wave - 1) * scaling.enemyHpPerWave) * (entry.elite ? scaling.eliteHpMult : 1) * hpBaseMul * hpGrowth),
          );
          const shield = enemyDef.shieldPct ? Math.round(hp * enemyDef.shieldPct) : 0;
          const speed = enemyDef.speed * (entry.elite ? scaling.eliteSpeedMult : 1) * speedGrowth;
          const damage = Math.max(
            1,
            Math.round(enemyDef.damage * (1 + (wave - 1) * scaling.enemyDamagePerWave) * (entry.elite ? scaling.eliteDamageMult : 1) * dmgGrowth),
          );
          const reward = Math.max(
            1,
            Math.round(((config.loot.baseGoldMin + config.loot.baseGoldMax) / 2) * (1 + wave * config.loot.goldPerWave) * (entry.elite ? config.loot.eliteGoldMult : 1)),
          );
          enemies.push({
            id: nextEnemyId++,
            type,
            bossKind: null,
            elite: Boolean(entry.elite),
            hp,
            maxHp: hp,
            shield,
            speed,
            damage,
            distance: 0,
            alive: true,
            slowUntil: 0,
            poisonStacks: 0,
            poisonUntil: 0,
            poisonDps: 0,
            reward,
          });
          effectiveHpTotal += hp + shield;
          speedSum += speed;
        }
      }
      // 主角补刀：每秒对路径上最靠前的存活敌人造成 heroDps 伤害（先扣护盾）。
      let heroTarget: SimEnemyState | null = null;
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        if (!heroTarget || enemy.distance > heroTarget.distance) heroTarget = enemy;
      }
      if (heroTarget && heroDps > 0) hit(heroTarget, heroDps * dt, false);

      // 塔开火：每次取最新射击档案，冷却归零后按索敌模式选目标。
      for (const tower of towers) {
        const spot = spots[tower.spot];
        const kindDef = getTowerKind(tower.kind);
        if (!spot || !kindDef) continue;
        tower.cd = Math.max(0, tower.cd - dt);
        if (tower.cd > 0) continue;
        const profile = towerShotProfile(kindDef, towerRules, tower.level, 0, spot.bonus);
        const candidates: TowerTargetCandidate[] = [];
        for (const enemy of enemies) {
          if (!enemy.alive) continue;
          const pos = trackPosition(track, enemy.distance);
          candidates.push({
            id: enemy.id,
            x: pos.x,
            y: pos.y,
            r: enemy.bossKind ? 46 : config.enemies[enemy.type].radius,
            alive: true,
            progress: enemy.distance,
            hp: enemy.hp,
            maxHp: enemy.maxHp,
          });
        }
        const targetId = selectTowerTarget(tower.targetMode, { x: spot.x, y: spot.y, range: profile.range }, candidates);
        if (targetId === null) continue;
        const target = enemies.find((enemy) => enemy.id === targetId);
        if (!target) continue;
        tower.cd = profile.interval;
        hit(target, profile.damage, false);
        if (profile.slowPct !== undefined && target.alive) {
          target.slowUntil = Math.max(target.slowUntil, waveTime + (profile.slowDuration ?? 1.6));
        }
        if (profile.poisonDpsPerStack !== undefined && target.alive) {
          target.poisonStacks = Math.min(profile.poisonMaxStacks ?? 3, target.poisonStacks + 1);
          target.poisonUntil = waveTime + (profile.poisonDuration ?? 3);
          target.poisonDps = profile.poisonDpsPerStack;
        }
        if (profile.splashRadius !== undefined) {
          const targetPos = trackPosition(track, target.distance);
          for (const other of enemies) {
            if (!other.alive || other === target) continue;
            const pos = trackPosition(track, other.distance);
            if (Math.hypot(pos.x - targetPos.x, pos.y - targetPos.y) <= profile.splashRadius) {
              hit(other, Math.round(profile.damage * 0.55), false);
            }
          }
        }
        if (profile.chainTargets && profile.chainTargets > 1) {
          let from = target;
          let chainDamage = profile.damage;
          for (let jump = 1; jump < profile.chainTargets; jump += 1) {
            chainDamage = Math.round(chainDamage * (profile.chainFalloff ?? 0.75));
            const fromPos = trackPosition(track, from.distance);
            let next: SimEnemyState | null = null;
            let bestDistance = Infinity;
            for (const other of enemies) {
              if (!other.alive || other === from) continue;
              const pos = trackPosition(track, other.distance);
              const d = Math.hypot(pos.x - fromPos.x, pos.y - fromPos.y);
              if (d <= 160 && d < bestDistance) {
                bestDistance = d;
                next = other;
              }
            }
            if (!next) break;
            hit(next, chainDamage, false);
            from = next;
          }
        }
      }

      // 敌人结算：毒伤（无视护盾）→ 移动 → 到达终点则漏怪并扣除核心生命。
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        if (enemy.poisonUntil > waveTime && enemy.poisonStacks > 0) {
          enemy.hp -= enemy.poisonDps * enemy.poisonStacks * dt;
          if (enemy.hp <= 0) {
            killReward(enemy);
            continue;
          }
        }
        const slowFactor = enemy.slowUntil > waveTime ? 0.6 : 1;
        enemy.distance += enemy.speed * slowFactor * dt;
        if (enemy.distance >= track.total) {
          enemy.alive = false;
          leaked += 1;
          leakDamage += enemy.damage;
          coreHp = Math.max(0, coreHp - enemy.damage);
        }
      }
      waveTime += dt;
      // 全部敌人已出完且场上无存活单位：本波清完。
      if (spawnIndex >= schedule.length) {
        let anyAlive = false;
        for (const enemy of enemies) {
          if (enemy.alive) {
            anyAlive = true;
            break;
          }
        }
        if (!anyAlive) {
          cleared = true;
          break;
        }
      }
    }

    const spawnCount = schedule.length;
    const clearBonusRaw = towerRules.clearBonusBase + towerRules.clearBonusGrowth * wave;
    const clearBonus = cleared ? Math.round(clearBonusRaw * (pacing && isBreatherWave(wave, pacing) ? pacing.breatherGoldMul : 1)) : 0;
    gold += clearBonus;
    const avgSpeed = speedSum / Math.max(1, spawnCount);
    let towerDps = 0;
    let slowSum = 0;
    for (const tower of towers) {
      const kindDef = getTowerKind(tower.kind);
      if (!kindDef) continue;
      const profile = towerShotProfile(kindDef, towerRules, tower.level, 0, spots[tower.spot]?.bonus);
      towerDps += effectiveTowerDps(profile);
      if (profile.slowPct !== undefined) slowSum += profile.slowPct;
    }
    // 冰霜减速会拉长敌人暴露在射程内的时间：按减速塔数量折算最多 +25% 的暴露时长。
    const slowUptime = Math.min(0.25, slowSum * 0.3);
    const duration = Math.max(1, lastSpawnAt + (track.total / Math.max(10, avgSpeed)) * (1 + slowUptime));
    const pressure = round(effectiveHpTotal / Math.max(1, (towerDps + heroDps) * duration), 3);
    reports.push({
      wave,
      cleared: cleared && coreHp > 0,
      spawned: spawnCount,
      killed,
      leaked,
      leakDamage,
      coreHp: Math.round(coreHp),
      coreMaxHp,
      gold: Math.round(gold),
      towers: towers.length,
      pressure,
      duration: round(waveTime, 1),
    });
    if (coreHp <= 0) break;
  }
  return {
    waves: reports,
    clearedAll: reports.length >= totalWaves && reports.every((item) => item.cleared),
    coreHp: Math.round(coreHp),
    coreMaxHp,
    gold: Math.round(gold),
    towers: towers.length,
    spots,
    trackLength: round(track.total, 2),
  };
}

// ---------------------------------------------------------------------------
// 塔防指挥官号令（核心守卫 / 攻城塔防）
// ---------------------------------------------------------------------------

/** 指挥官号令编号：Q 为主号令，E 为辅助/加固号令。 */
export type TowerOrderId = 'q' | 'e';

/** 单个指挥官号令定义：名称、纹章、说明与冷却秒数。 */
export interface TowerOrderDef {
  id: TowerOrderId;
  name: string;
  glyph: string;
  desc: string;
  cooldown: number;
}

/** 攻城塔防战鼓令：全体防御塔攻速倍率与持续时间。 */
export const TOWER_ORDER_HASTE_MULT = 1.35;
export const TOWER_ORDER_HASTE_SECONDS = 6;
/** 攻城塔防加固令：核心承伤倍率、持续时间与立即回复比例。 */
export const TOWER_ORDER_GUARD_MULT = 0.65;
export const TOWER_ORDER_GUARD_SECONDS = 6;
export const TOWER_ORDER_CORE_HEAL_PCT = 0.08;
/** 核心守卫落雷令：轰击半径与基础伤害成长。 */
export const TOWER_ORDER_THUNDER_RADIUS = 125;
export const TOWER_ORDER_THUNDER_BASE = 64;
export const TOWER_ORDER_THUNDER_PER_WAVE = 12;
/** 核心守卫禁行符：作用半径、减速幅度与持续时间。 */
export const TOWER_ORDER_BLOCK_RADIUS = 120;
export const TOWER_ORDER_BLOCK_PCT = 0.6;
export const TOWER_ORDER_BLOCK_SECONDS = 4.5;

/** 返回当前塔防模式的 Q/E 号令定义：核心守卫偏控制与群体伤害，攻城塔防偏全员增益与核心加固。 */
export function towerOrderDefs(isSiege: boolean): Record<TowerOrderId, TowerOrderDef> {
  if (isSiege) {
    return {
      q: {
        id: 'q',
        name: '战鼓令',
        glyph: '鼓',
        desc: `全体防御塔攻速 +${Math.round((TOWER_ORDER_HASTE_MULT - 1) * 100)}%，持续 ${TOWER_ORDER_HASTE_SECONDS} 秒`,
        cooldown: 18,
      },
      e: {
        id: 'e',
        name: '加固令',
        glyph: '固',
        desc: `核心回复 ${Math.round(TOWER_ORDER_CORE_HEAL_PCT * 100)}% 生命并减伤 ${Math.round((1 - TOWER_ORDER_GUARD_MULT) * 100)}%，持续 ${TOWER_ORDER_GUARD_SECONDS} 秒`,
        cooldown: 24,
      },
    };
  }
  return {
    q: {
      id: 'q',
      name: '落雷令',
      glyph: '雷',
      desc: `落雷轰击最密集敌群（半径 ${TOWER_ORDER_THUNDER_RADIUS}），并减速 1.2 秒`,
      cooldown: 16,
    },
    e: {
      id: 'e',
      name: '禁行符',
      glyph: '禁',
      desc: `在敌群脚下展开禁行符（半径 ${TOWER_ORDER_BLOCK_RADIUS}），减速 ${Math.round(TOWER_ORDER_BLOCK_PCT * 100)}% 持续 ${TOWER_ORDER_BLOCK_SECONDS} 秒`,
      cooldown: 22,
    },
  };
}

/** 落雷令伤害：随波次线性成长，并受塔芯与防御塔增伤恩赐放大。 */
export function towerOrderDamage(wave: number, powerScale: number): number {
  const base = TOWER_ORDER_THUNDER_BASE + Math.max(0, wave - 1) * TOWER_ORDER_THUNDER_PER_WAVE;
  return Math.max(1, Math.round(base * Math.max(0.5, powerScale)));
}
