// 余烬援助：连续失败后自动叠加的保底增益，避免任何关卡因数值或操作门槛变成无法通过的死局。
import { appStorage } from './prefs.ts';

export type AssistMode = 'auto' | 'on' | 'off';

export const ASSIST_MAX_LEVEL = 3;
export const ASSIST_STORAGE_KEY = 'ember-rift-assist-v1';
/** 手动开启援助时的固定等级：低于自动叠加等级时仍取较高者。 */
export const ASSIST_MANUAL_LEVEL = 2;
/** 牌组模式每级援助提供的额外生命乘区与起始金币：牌组战斗独立于角色属性，改用生命与金币保底。 */
export const DECK_ASSIST_MAX_HP_PCT = 0.25;
export const DECK_ASSIST_GOLD_PER_LEVEL = 25;

export interface AssistBonus {
  level: number;
  /** 攻击力乘区增量（每级 +10%）。 */
  attackPct: number;
  /** 生命上限乘区增量（每级 +15%）。 */
  maxHpPct: number;
  /** 金币获取加成（每级 +10%）。 */
  goldGainPct: number;
  /** 经验获取加成（每级 +10%）。 */
  xpGainPct: number;
  /** 额外减伤比例（每级 +4%，受角色减伤上限约束）。 */
  damageReduction: number;
  /** 移动速度加成（每级 +5%）。 */
  moveSpeedPct: number;
}

export interface AssistSnapshot {
  mode: AssistMode;
  level: number;
  streak: number;
  autoLevel: number;
}

const ASSIST_LEVEL_BONUS = {
  attackPct: 0.1,
  maxHpPct: 0.15,
  goldGainPct: 0.1,
  xpGainPct: 0.1,
  damageReduction: 0.04,
  moveSpeedPct: 0.05,
};

// 判断配置值是否为受支持的援助模式。
export function isAssistMode(value: unknown): value is AssistMode {
  return value === 'auto' || value === 'on' || value === 'off';
}

// 将援助等级裁剪到 0–3 的整数范围。
export function clampAssistLevel(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(ASSIST_MAX_LEVEL, Math.max(0, Math.round(value)));
}

// 按援助等级计算全部增益；等级 0 返回全零增益。
export function assistBonusForLevel(level: number): AssistBonus {
  const safe = clampAssistLevel(level);
  return {
    level: safe,
    attackPct: ASSIST_LEVEL_BONUS.attackPct * safe,
    maxHpPct: ASSIST_LEVEL_BONUS.maxHpPct * safe,
    goldGainPct: ASSIST_LEVEL_BONUS.goldGainPct * safe,
    xpGainPct: ASSIST_LEVEL_BONUS.xpGainPct * safe,
    damageReduction: ASSIST_LEVEL_BONUS.damageReduction * safe,
    moveSpeedPct: ASSIST_LEVEL_BONUS.moveSpeedPct * safe,
  };
}

// 牌组模式专用最大生命乘区增量：每级 +25%，高于常规模式的 15%，弥补牌组战斗不吃攻击与减伤援助的缺口。
export function assistDeckMaxHpPct(level: number): number {
  return DECK_ASSIST_MAX_HP_PCT * clampAssistLevel(level);
}

// 按基础生命与援助等级计算牌组开局最大生命，保证高援助下能覆盖最终首领战。
export function assistDeckMaxHp(baseMaxHp: number, level: number): number {
  return Math.max(1, Math.round(baseMaxHp * (1 + assistDeckMaxHpPct(level))));
}

// 牌组模式援助的额外起始金币：每级 +25，用于营地休整与升级。
export function assistDeckGold(level: number): number {
  return DECK_ASSIST_GOLD_PER_LEVEL * clampAssistLevel(level);
}

// 解析本局实际生效的援助等级：显式等级优先；关闭返回 0；手动开启至少 2 级；自动模式按连败次数每败 +1 级。
export function resolveAssistLevel(mode: AssistMode, streak: number, override?: number): number {
  if (override !== undefined && Number.isFinite(override)) return clampAssistLevel(override);
  if (mode === 'off') return 0;
  const autoLevel = clampAssistLevel(Math.max(0, Math.floor(Number.isFinite(streak) ? streak : 0)));
  if (mode === 'on') return Math.max(ASSIST_MANUAL_LEVEL, autoLevel);
  return autoLevel;
}

// 读取全部作品的连败计数表，解析失败时回退空表，避免损坏存储阻塞开局。
function readAssistMap(): Record<string, number> {
  try {
    const raw = appStorage.getItem(ASSIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const map: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const count = Number(value);
      if (Number.isFinite(count) && count > 0) map[key] = Math.min(99, Math.floor(count));
    }
    return map;
  } catch {
    return {};
  }
}

// 写入连败计数表；存储不可用时静默忽略，不影响对局。
function writeAssistMap(map: Record<string, number>): void {
  try {
    appStorage.setItem(ASSIST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // 存储不可用时忽略。
  }
}

// 读取指定记录键的连续失败次数。
export function loadDefeatStreak(key: string): number {
  const value = readAssistMap()[key];
  return Number.isFinite(value) ? Math.max(0, Math.min(99, Math.floor(value ?? 0))) : 0;
}

// 记录一次失败并返回累加后的连续失败次数。
export function recordDefeatStreak(key: string): number {
  if (!key) return 0;
  const map = readAssistMap();
  const next = Math.min(99, (map[key] ?? 0) + 1);
  map[key] = next;
  writeAssistMap(map);
  return next;
}

// 胜利后清空指定记录键的连续失败次数。
export function clearDefeatStreak(key: string): void {
  if (!key) return;
  const map = readAssistMap();
  if (!(key in map)) return;
  delete map[key];
  writeAssistMap(map);
}

// 生成援助状态的调试快照，供界面提示、自动化测试与调试接口读取。
export function buildAssistSnapshot(mode: AssistMode, streak: number, override?: number): AssistSnapshot {
  const safeMode: AssistMode = isAssistMode(mode) ? mode : 'auto';
  const safeStreak = Number.isFinite(streak) ? Math.max(0, Math.min(99, Math.floor(streak))) : 0;
  const autoLevel = safeMode === 'auto' ? clampAssistLevel(safeStreak) : 0;
  return { mode: safeMode, level: resolveAssistLevel(safeMode, safeStreak, override), streak: safeStreak, autoLevel };
}

// 把援助等级格式化为简短中文说明，用于开局播报、暂停面板与结算页；牌组模式只展示实际生效的生命与起始金币。
export function formatAssistSummary(level: number, deckMode = false): string {
  const safe = clampAssistLevel(level);
  if (safe <= 0) return '';
  const bonus = assistBonusForLevel(safe);
  if (deckMode) {
    const hp = Math.round(assistDeckMaxHpPct(safe) * 100);
    return `余烬援助 Lv.${safe}（牌组）：生命 +${hp}% · 起始金币 +${assistDeckGold(safe)}`;
  }
  const atk = Math.round(bonus.attackPct * 100);
  const hp = Math.round(bonus.maxHpPct * 100);
  const gold = Math.round(bonus.goldGainPct * 100);
  return `余烬援助 Lv.${safe}：攻击 +${atk}% · 生命 +${hp}% · 金币 +${gold}%`;
}
