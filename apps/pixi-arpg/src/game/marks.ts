// 余烬印记：通关后逐级提升的轮回难度与评分加成，为全部模板提供长期重玩目标与更长的挑战周期。
import { appStorage } from './prefs.ts';

export const EMBER_MARK_MAX = 10;
export const EMBER_MARK_STORAGE_KEY = 'ember-rift-marks-v1';

export interface EmberMarkBonus {
  mark: number;
  /** 敌人生命乘区（每级 +10%）。 */
  enemyHpMul: number;
  /** 敌人伤害乘区（每级 +6%）。 */
  enemyDamageMul: number;
  /** 敌人移动速度乘区（每级 +2%，最高 1.2 倍）。 */
  enemySpeedMul: number;
  /** 结算评分乘区（每级 +25%）。 */
  scoreMul: number;
  /** 评分加成比例（用于文案展示）。 */
  scoreBonusPct: number;
  /** 金币获取加成（每级 +5%）。 */
  goldGainPct: number;
}

const MARK_BONUS = {
  enemyHpPct: 0.1,
  enemyDamagePct: 0.06,
  enemySpeedPct: 0.02,
  scoreBonusPct: 0.25,
  goldGainPct: 0.05,
  enemySpeedCap: 1.2,
};

// 将余烬印记等级裁剪到 0–10 的整数范围。
export function clampEmberMark(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(EMBER_MARK_MAX, Math.max(0, Math.round(value)));
}

// 按余烬印记等级计算敌人强化、评分加成与金币加成。
export function emberMarkBonus(mark: number): EmberMarkBonus {
  const safe = clampEmberMark(mark);
  return {
    mark: safe,
    enemyHpMul: 1 + MARK_BONUS.enemyHpPct * safe,
    enemyDamageMul: 1 + MARK_BONUS.enemyDamagePct * safe,
    enemySpeedMul: Math.min(MARK_BONUS.enemySpeedCap, 1 + MARK_BONUS.enemySpeedPct * safe),
    scoreMul: 1 + MARK_BONUS.scoreBonusPct * safe,
    scoreBonusPct: MARK_BONUS.scoreBonusPct * safe,
    goldGainPct: MARK_BONUS.goldGainPct * safe,
  };
}

// 读取全部作品的余烬印记记录，解析失败时回退空表。
function readMarkMap(): Record<string, number> {
  try {
    const raw = appStorage.getItem(EMBER_MARK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const map: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const mark = Number(value);
      if (Number.isFinite(mark) && mark > 0) map[key] = clampEmberMark(mark);
    }
    return map;
  } catch {
    return {};
  }
}

// 写入余烬印记记录表；存储不可用时静默忽略。
function writeMarkMap(map: Record<string, number>): void {
  try {
    appStorage.setItem(EMBER_MARK_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // 存储不可用时忽略。
  }
}

// 读取指定记录键当前生效的余烬印记等级。
export function loadEmberMark(key: string): number {
  const value = readMarkMap()[key];
  return Number.isFinite(value) ? clampEmberMark(value ?? 0) : 0;
}

// 通关后提升余烬印记一级（最高 10），返回提升前后的等级与是否提升；已满级时保持不变。
export function recordEmberVictory(key: string): { before: number; after: number; promoted: boolean } {
  if (!key) return { before: 0, after: 0, promoted: false };
  const map = readMarkMap();
  const before = clampEmberMark(map[key] ?? 0);
  const after = Math.min(EMBER_MARK_MAX, before + 1);
  if (after !== before) {
    map[key] = after;
    writeMarkMap(map);
  }
  return { before, after, promoted: after > before };
}

// 清空指定记录键（或全部）余烬印记；key 为空时清空整张记录表，供调试与测试使用。
export function clearEmberMarks(key?: string): void {
  if (key === undefined) {
    writeMarkMap({});
    return;
  }
  const map = readMarkMap();
  if (!(key in map)) return;
  delete map[key];
  writeMarkMap(map);
}

// 把余烬印记等级格式化为简短中文说明，供开局播报与结算页展示。
export function formatEmberMarkSummary(mark: number): string {
  const safe = clampEmberMark(mark);
  if (safe <= 0) return '';
  const bonus = emberMarkBonus(safe);
  const hp = Math.round((bonus.enemyHpMul - 1) * 100);
  const dmg = Math.round((bonus.enemyDamageMul - 1) * 100);
  const score = Math.round(bonus.scoreBonusPct * 100);
  return `余烬印记 Lv.${safe}：敌人生命 +${hp}% · 伤害 +${dmg}% · 评分 +${score}%`;
}

// 标题页使用的紧凑余烬印记说明：Lv.0 提示提升方式，Lv.1 以上展示敌血、敌伤与评分加成。
export function formatEmberMarkTitle(mark: number): string {
  const safe = clampEmberMark(mark);
  if (safe <= 0) return '余烬印记 Lv.0（通关后逐级提升）';
  const bonus = emberMarkBonus(safe);
  const hp = Math.round((bonus.enemyHpMul - 1) * 100);
  const dmg = Math.round((bonus.enemyDamageMul - 1) * 100);
  const score = Math.round(bonus.scoreBonusPct * 100);
  return `余烬印记 Lv.${safe}（敌血+${hp}% 敌伤+${dmg}% 评分+${score}%）`;
}
