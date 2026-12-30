// 模板专有机制的纯逻辑模块：连战祝福、双王令牌、疾风连杀、诅咒试炼、精英狂欢、命运之门强化、
// 沙漏评分、无尽轮回、灵火推车、据点分数与生存时间轴。所有函数不依赖渲染与 DOM，便于单元测试与固定种子模拟。

import type {
  BossRushRules,
  CaptureScoreRules,
  ChallengeScoreRules,
  CurseId,
  EscortPushRules,
  ModeRules,
  SurvivalTimelineRules,
} from './types.ts';
import type { Rng } from './rng.ts';
import { aggregateCurseEffects, rollCurseChoices, trialLevel, type CurseTotals } from './curse.ts';
import { rollEliteAffixes, type EliteAffixId } from './affixes.ts';
import { BOSS_RUSH_BLESSINGS, ENDLESS_CYCLE_MODIFIERS, TWIN_BOSS_ENCOUNTERS, getEndlessModifier } from './run-modifiers.ts';
import type { BossRushBlessingDef, BossRushBlessingEffect, EndlessCycleModifierDef, EndlessModifierId, TwinBossEncounterDef } from './run-modifiers.ts';
import { GATE_POOL, type GateDef, type GateId } from './events.ts';
import { CHALLENGE_RANKS } from './challenge.ts';
import { DAILY_MODIFIERS, type DailyModifierId } from './daily.ts';

// 将数值限制在指定闭区间内。
function clampNum(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// 四舍五入到指定小数位，避免浮点误差外泄。
function roundTo(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// ---------------------------------------------------------------------------
// 一、疾风连杀（killRush）
// ---------------------------------------------------------------------------

/** 疾风连杀状态：当前层数、距开始衰减的宽限时间与逐层衰减累计计时。 */
export interface KillRushState {
  stacks: number;
  decayT: number;
  decayStepT: number;
}

// 创建初始连杀状态。
export function createKillRushState(): KillRushState {
  return { stacks: 0, decayT: 0, decayStepT: 0 };
}

// 计算断连宽限时长：规则基础值叠加恩赐 `killRushDecayBonus` 的额外秒数。
export function killRushDecaySeconds(rules: Pick<ModeRules, 'killRush'>, extraSeconds = 0): number {
  return Math.max(0.5, rules.killRush.decaySeconds + Math.max(0, extraSeconds));
}

// 按击杀对象类型计算本次击杀增加的层数（首领 > 精英 > 普通）。
export function killRushGainFor(kind: 'normal' | 'elite' | 'boss', rules: Pick<ModeRules, 'killRush'>): number {
  const kr = rules.killRush;
  if (kind === 'boss') return Math.max(0, Math.round(kr.bossKills));
  if (kind === 'elite') return Math.max(0, Math.round(kr.eliteKills));
  return Math.max(0, Math.round(kr.normalKills));
}

// 击杀加层并重置衰减计时，返回新层数（不超过上限）。
export function killRushAddStacks(state: KillRushState, rules: Pick<ModeRules, 'killRush'>, gain: number, extraSeconds = 0): number {
  const kr = rules.killRush;
  state.stacks = clampNum(state.stacks + Math.max(0, gain), 0, Math.max(1, Math.round(kr.maxStacks)));
  state.decayT = killRushDecaySeconds(rules, extraSeconds);
  state.decayStepT = 0;
  return state.stacks;
}

// 主角受伤：开启 `hurtResetsDecayTimer` 时重置衰减宽限计时，返回是否发生了重置。
export function killRushOnHurt(state: KillRushState, rules: Pick<ModeRules, 'killRush'>, extraSeconds = 0): boolean {
  if (!rules.killRush.hurtResetsDecayTimer) return false;
  state.decayT = killRushDecaySeconds(rules, extraSeconds);
  state.decayStepT = 0;
  return true;
}

/**
 * 推进连杀衰减：宽限期内不衰减；宽限结束后每 `decayStepSeconds` 秒流失 1 层。
 * 返回本次推进流失的层数（0 表示未衰减）。
 */
export function killRushTick(state: KillRushState, dt: number, rules: Pick<ModeRules, 'killRush'>, extraSeconds = 0): number {
  if (state.stacks <= 0) {
    state.stacks = 0;
    state.decayT = 0;
    state.decayStepT = 0;
    return 0;
  }
  const kr = rules.killRush;
  let remaining = Math.max(0, dt);
  if (state.decayT > 0) {
    const used = Math.min(state.decayT, remaining);
    state.decayT -= used;
    remaining -= used;
  }
  if (remaining <= 0) return 0;
  // 宽限期已过（或本来就在衰减中）：开始/继续累计逐层衰减。
  if (state.decayT <= 0 && state.decayStepT <= 0) state.decayStepT = 0;
  state.decayStepT += remaining;
  const step = Math.max(0.05, kr.decayStepSeconds);
  let lost = 0;
  while (state.decayStepT >= step && state.stacks > 0) {
    state.decayStepT -= step;
    state.stacks -= 1;
    lost += 1;
  }
  if (state.stacks <= 0) {
    state.stacks = 0;
    state.decayStepT = 0;
  }
  // 宽限期未耗尽且无剩余时间时不衰减；但回到宽限期后重置逐层计时以避免跨宽限累计。
  if (state.decayT > 0) state.decayStepT = 0;
  return lost;
}

/** 连杀档位：0=未达第一档，1/2/3 对应 tierStacks 的 5/10/15 层。 */
export type KillRushTier = 0 | 1 | 2 | 3;

// 根据当前层数计算所处档位。
export function killRushTier(stacks: number, rules: Pick<ModeRules, 'killRush'>): KillRushTier {
  const tiers = rules.killRush.tierStacks;
  const t5 = tiers[0] ?? 5;
  const t10 = tiers[1] ?? 10;
  const t15 = tiers[2] ?? 15;
  if (stacks >= t15) return 3;
  if (stacks >= t10) return 2;
  if (stacks >= t5) return 1;
  return 0;
}

// 连杀提供的攻速加成：每层 `attackPerStack` 叠加恩赐 `killRushAttackPerStackBonus`。
export function killRushAttackSpeedBonus(stacks: number, rules: Pick<ModeRules, 'killRush'>, perStackBonus = 0): number {
  const kr = rules.killRush;
  return Math.max(0, stacks) * (Math.max(0, kr.attackPerStack) + Math.max(0, perStackBonus));
}

// 连杀提供的移速加成：每层 `movePerStack`，达到第一档后额外叠加 `tier5MovePct`。
export function killRushMoveBonus(stacks: number, rules: Pick<ModeRules, 'killRush'>): number {
  const kr = rules.killRush;
  const tier = killRushTier(stacks, rules);
  return Math.max(0, stacks) * Math.max(0, kr.movePerStack) + (tier >= 1 ? Math.max(0, kr.tier5MovePct) : 0);
}

// 连杀第一档解锁的拾取范围加成（未达第一档为 0）。
export function killRushPickupBonus(stacks: number, rules: Pick<ModeRules, 'killRush'>): number {
  return killRushTier(stacks, rules) >= 1 ? Math.max(0, rules.killRush.tier5PickupPct) : 0;
}

// 连杀各档位名称，供 HUD 层数条展示。
export const KILL_RUSH_TIER_NAMES: string[] = ['蓄势', '风起', '余烬冲击', '风暴降临'];

// 连杀档位名称（越界按最高档处理）。
export function killRushTierName(tier: number): string {
  return KILL_RUSH_TIER_NAMES[clampNum(Math.floor(tier), 0, KILL_RUSH_TIER_NAMES.length - 1)];
}

// 按每波密度倍率放大出怪数量（向上取整，至少保留 1）。
export function killRushWaveCount(baseCount: number, rules: Pick<ModeRules, 'killRush'>): number {
  return Math.max(1, Math.ceil(Math.max(0, baseCount) * Math.max(1, rules.killRush.densityMul)));
}

// ---------------------------------------------------------------------------
// 二、诅咒试炼（curseTrial）
// ---------------------------------------------------------------------------

/** 诅咒试炼状态：已契约的诅咒（顺序即契约顺序）。 */
export interface CurseTrialState {
  curses: CurseId[];
  opened: number;
}

// 创建空的诅咒试炼状态。
export function createCurseTrialState(): CurseTrialState {
  return { curses: [], opened: 0 };
}

// 判断指定波次开局/清场后是否应弹出试炼祭坛：第 1 波（开局）起每 `choiceInterval` 波一次。
export function curseTrialShouldOffer(wave: number, rules: Pick<ModeRules, 'curseTrial'>): boolean {
  const interval = Math.max(1, Math.round(rules.curseTrial.choiceInterval));
  return wave >= 1 && (wave - 1) % interval === 0;
}

// 抽取当前试炼祭坛的候选诅咒：首次固定首条诅咒（firstCurseId），已拥有诅咒不再重复出现。
export function curseTrialRoll(rng: Rng, rules: Pick<ModeRules, 'curseTrial'>, state: CurseTrialState): CurseId[] {
  return rollCurseChoices(rng, rules, {
    owned: state.curses,
    forcedFirst: state.curses.length === 0 ? (rules.curseTrial.firstCurseId as CurseId) : undefined,
  });
}

/** 选取一条诅咒（或跳过）后的结算结果：新等级、契约是否新增、新达成的里程碑。 */
export interface CurseTrialTakeResult {
  added: boolean;
  level: number;
  levelBefore: number;
  milestones: number[];
  newMilestones: number[];
}

// 在试炼祭坛做抉择：id 为 null 表示跳过（不加诅咒），返回等级变化与新里程碑。
export function curseTrialTake(state: CurseTrialState, id: CurseId | null, rules: Pick<ModeRules, 'curseTrial'>): CurseTrialTakeResult {
  const levelBefore = trialLevel(state.curses);
  let added = false;
  if (id && !state.curses.includes(id)) {
    state.curses.push(id);
    added = true;
  }
  state.opened += 1;
  const level = trialLevel(state.curses);
  const milestones = rules.curseTrial.milestones.filter((value) => value <= level).sort((a, b) => a - b);
  const newMilestones = milestones.filter((value) => value > levelBefore);
  return { added, level, levelBefore, milestones, newMilestones };
}

// 跳过试炼祭坛时回复的生命值（最大生命的 skipHealPct）。
export function curseTrialSkipHeal(maxHp: number, rules: Pick<ModeRules, 'curseTrial'>): number {
  return Math.max(0, Math.round(Math.max(0, maxHp) * rules.curseTrial.skipHealPct));
}

// 试炼等级对应的奖励倍率与幸运加成。
export function curseTrialReward(level: number, rules: Pick<ModeRules, 'curseTrial'>): { multiplier: number; luck: number } {
  const ct = rules.curseTrial;
  const raw = 1 + ct.rewardPerLevel * Math.max(0, level);
  const multiplier = Math.min(ct.multMax, Math.max(ct.multMin, raw));
  return { multiplier: roundTo(multiplier, 4), luck: Math.max(0, level) * Math.max(0, ct.luckPerLevel) };
}

// 试炼等级达到阈值后首领额外携带的词缀数量（未达阈值为 0）。
export function curseTrialBossAffixCount(level: number, rules: Pick<ModeRules, 'curseTrial'>): number {
  return level >= rules.curseTrial.bossAffixAtTrialLevel ? 1 : 0;
}

// 咒痕（hexpriest 命中叠加）：每次命中 +1 层，上限 5 层，清波清零。
export const CURSE_MARK_MAX = 5;

// 叠加一层咒痕并返回新层数。
export function addCurseMark(current: number, max = CURSE_MARK_MAX): number {
  return Math.min(Math.max(1, Math.round(max)), Math.max(0, Math.floor(current)) + 1);
}

// 每层咒痕使目标受到伤害 +2%。
export function curseMarkDamageMultiplier(marks: number): number {
  return 1 + Math.max(0, Math.floor(marks)) * 0.02;
}

/** 诅咒试炼摘要：供 HUD、结算页与调试接口读取。 */
export interface CurseTrialSummary {
  curses: CurseId[];
  level: number;
  multiplier: number;
  luck: number;
  milestones: number[];
  totals: CurseTotals;
  bossAffixCount: number;
}

// 汇总当前诅咒试炼状态的全部展示与结算数值。
export function curseTrialSummary(state: CurseTrialState, rules: Pick<ModeRules, 'curseTrial'>): CurseTrialSummary {
  const level = trialLevel(state.curses);
  const reward = curseTrialReward(level, rules);
  return {
    curses: [...state.curses],
    level,
    multiplier: reward.multiplier,
    luck: reward.luck,
    milestones: rules.curseTrial.milestones.filter((value) => value <= level).sort((a, b) => a - b),
    totals: aggregateCurseEffects(state.curses),
    bossAffixCount: curseTrialBossAffixCount(level, rules),
  };
}

// ---------------------------------------------------------------------------
// 三、精英狂欢（eliteCarnival）
// ---------------------------------------------------------------------------

/** 精英词缀数量对应的额外奖励：幸运、金币倍率与经验倍率。 */
export interface EliteCarnivalReward {
  luck: number;
  goldMul: number;
  xpMul: number;
}

// 按精英携带的词缀数计算击杀奖励倍率。
export function eliteCarnivalReward(affixCount: number, rules: Pick<ModeRules, 'eliteCarnival'>): EliteCarnivalReward {
  const ec = rules.eliteCarnival;
  const count = Math.max(0, Math.floor(affixCount));
  return {
    luck: count * Math.max(0, ec.luckPerAffix),
    goldMul: 1 + count * Math.max(0, ec.goldPerAffixPct),
    xpMul: 1 + count * Math.max(0, ec.xpPerAffixPct),
  };
}

/** 精英猎手状态：连杀计数与连杀窗口剩余时间。 */
export interface SlayerState {
  chain: number;
  windowT: number;
  kills: number;
}

// 创建精英猎手状态。
export function createSlayerState(): SlayerState {
  return { chain: 0, windowT: 0, kills: 0 };
}

// 推进连杀窗口计时：窗口耗尽后连杀计数清零。
export function slayerTick(state: SlayerState, dt: number): void {
  if (state.windowT > 0) {
    state.windowT = Math.max(0, state.windowT - dt);
    if (state.windowT <= 0) state.chain = 0;
  }
}

/** 击杀精英后的精英猎手回馈：回血比例、是否触发冲击波、额外掉宝次数。 */
export interface SlayerKillResult {
  healPct: number;
  shockwave: boolean;
  dropBonus: number;
  chain: number;
}

// 击杀一名精英：返回回血与掉宝，连杀窗口内连续击杀额外触发冲击波。
export function slayerOnEliteKill(state: SlayerState, rules: Pick<ModeRules, 'eliteCarnival'>): SlayerKillResult {
  const ec = rules.eliteCarnival;
  state.kills += 1;
  if (!ec.slayerEnabled) return { healPct: 0, shockwave: false, dropBonus: 0, chain: state.chain };
  state.chain = state.windowT > 0 ? state.chain + 1 : 1;
  state.windowT = Math.max(0.5, ec.slayerChainWindow);
  return {
    healPct: Math.max(0, ec.slayerHealPct),
    shockwave: state.chain >= 2,
    dropBonus: Math.max(0, Math.round(ec.slayerDropBonus)),
    chain: state.chain,
  };
}

// 连杀冲击波的伤害（攻击力 × slayerShockwavePct）。
export function slayerShockwaveDamage(attack: number, rules: Pick<ModeRules, 'eliteCarnival'>): number {
  return Math.max(1, Math.round(Math.max(0, attack) * Math.max(0, rules.eliteCarnival.slayerShockwavePct)));
}

// 精英之王固定携带的三条词缀（爆裂 + 护盾 + 冰环）。
export function kingEliteAffixes(): EliteAffixId[] {
  return ['volatile', 'shielded', 'frostRing'];
}

// 判断指定波次是否刷新精英之王（kingEnabled 且波次等于 kingWave）。
export function eliteCarnivalKingWave(wave: number, rules: Pick<ModeRules, 'eliteCarnival'>): boolean {
  return rules.eliteCarnival.kingEnabled && wave >= 1 && Math.round(rules.eliteCarnival.kingWave) === Math.round(wave);
}

// 精英狂欢的精英词缀抽取：复用类别上限算法，并支持临时追加词缀数（双生契约 extraAffix）。
export function eliteCarnivalRoll(rng: Rng, rules: Pick<ModeRules, 'eliteCarnival'>, wave: number, extraAffix = 0): EliteAffixId[] {
  const base = rollEliteAffixes(rng, rules, wave);
  const extra = Math.max(0, Math.round(extraAffix));
  if (extra <= 0) return base;
  const ec = rules.eliteCarnival;
  const all: EliteAffixId[] = ['swift', 'shielded', 'split', 'volatile', 'brutal', 'frostRing', 'mortar', 'regen'];
  const available = all.filter((id) => !base.includes(id) && (id !== 'frostRing' || ec.frostRingEnabled) && (id !== 'mortar' || ec.mortarEnabled) && (id !== 'regen' || ec.regenEnabled));
  const picked = [...base];
  for (let index = 0; index < extra && available.length > 0; index += 1) {
    const at = rng.int(0, available.length - 1);
    picked.push(available.splice(at, 1)[0]);
  }
  return picked.slice(0, Math.max(1, Math.min(4, Math.round(ec.affixMaxCount) + extra)));
}

// ---------------------------------------------------------------------------
// 四、命运之门强化（gateDraft）
// ---------------------------------------------------------------------------

/** 门稀有度：0 普通、1 稀有、2 史诗。 */
export type GateRarity = 0 | 1 | 2;

/** 一扇命运之门的抽取结果：门定义、稀有度与效果倍率。 */
export interface GateDraftChoice {
  gate: GateDef;
  rarity: GateRarity;
  effectMul: number;
}

/** 命运之门强化状态：已开组数、连续未出恩赐门次数、刷新次数与剩余放逐次数。 */
export interface GateDraftState {
  offered: number;
  boonGateCounter: number;
  refreshes: number;
  banishesLeft: number;
  skips: number;
}

// 创建初始选门强化状态。
export function createGateDraftState(rules: Pick<ModeRules, 'gateDraft'>): GateDraftState {
  return {
    offered: 0,
    boonGateCounter: 0,
    refreshes: 0,
    banishesLeft: Math.max(0, Math.round(rules.gateDraft.banishCount)),
    skips: 0,
  };
}

// 按当前波次返回稀有度权重（普通/稀有/史诗），分别对应 1–4 波、5–9 波与 10 波起的档位。
export function gateRarityWeights(wave: number, rules: Pick<ModeRules, 'gateDraft'>): [number, number, number] {
  const gd = rules.gateDraft;
  const source = wave >= gd.rarityTier3StartWave ? gd.rarityTier3 : wave >= gd.rarityTier2StartWave ? gd.rarityTier2 : gd.rarityTier1;
  const weights: [number, number, number] = [Math.max(0, source[0] ?? 0), Math.max(0, source[1] ?? 0), Math.max(0, source[2] ?? 0)];
  if (weights[0] + weights[1] + weights[2] <= 0) return [1, 0, 0];
  return weights;
}

// 稀有度展示名。
export function gateRarityName(rarity: GateRarity): string {
  return rarity === 2 ? '史诗' : rarity === 1 ? '稀有' : '普通';
}

// 稀有度对应的门效果倍率：普通 ×1、稀有 ×1.5、史诗 ×2。
export function gateRarityMultiplier(rarity: GateRarity): number {
  return rarity === 2 ? 2 : rarity === 1 ? 1.5 : 1;
}

// 按权重随机掷出一个稀有度。
export function rollGateRarity(rng: Rng, weights: [number, number, number]): GateRarity {
  const total = weights[0] + weights[1] + weights[2];
  if (total <= 0) return 0;
  const roll = rng.next() * total;
  if (roll < weights[0]) return 0;
  if (roll < weights[0] + weights[1]) return 1;
  return 2;
}

/** 选门抽取选项：`count` 门数、`afterBoss` 表示首领波后首组门、`allowCurse` 是否允许诅咒门替换。 */
export interface GateDraftOptions {
  count?: number;
  afterBoss?: boolean;
  allowCurse?: boolean;
  /** 需要排除的门类型（例如恩赐已满时的 'boon'）。 */
  exclude?: GateId[];
}

/**
 * 抽取一组命运之门：
 * 1. 按波次权重为每扇门掷稀有度；首领波后且 `epicAfterBoss` 开启时首扇门必为史诗；
 * 2. `guaranteeBoonWithin` 达到阈值时，把一扇非史诗门提升为恩赐门；
 * 3. `noDuplicateTypes` 开启时同组门不重复类型（诅咒门可重复出现）；
 * 4. `curseGateChance` 概率把非史诗门替换为诅咒门。
 */
export function rollGateDraft(
  rng: Rng,
  rules: Pick<ModeRules, 'gateDraft'>,
  wave: number,
  state: GateDraftState,
  options: GateDraftOptions = {},
): GateDraftChoice[] {
  const gd = rules.gateDraft;
  const count = clampNum(Math.round(options.count ?? 3), 1, 5);
  const weights = gateRarityWeights(wave, rules);
  const rarities: GateRarity[] = [];
  for (let index = 0; index < count; index += 1) rarities.push(rollGateRarity(rng, weights));
  if (options.afterBoss && gd.epicAfterBoss) rarities[0] = 2;
  const exclude = new Set<GateId>(options.exclude ?? []);
  const noDup = gd.noDuplicateTypes;
  const guarantee = Math.max(0, Math.round(gd.guaranteeBoonWithin));
  const needBoon = guarantee > 0 && !exclude.has('boon') && state.boonGateCounter + 1 >= guarantee;
  let boonSlot = needBoon ? rarities.findIndex((rarity) => rarity < 2) : -1;
  // 仅有一扇门且首领后强制史诗时保留该史诗门，保底计数继续累积到下一组，避免把唯一史诗降为稀有。
  const protectAfterBossEpic = count === 1 && !!(options.afterBoss && gd.epicAfterBoss);
  if (needBoon && boonSlot < 0 && !protectAfterBossEpic) {
    // 全部掷出史诗时把最后一扇门降为稀有并作为恩赐保底位，避免保底计数无限累积却始终不见恩赐门。
    boonSlot = count - 1;
    rarities[boonSlot] = 1;
  }
  const ensureBoon = needBoon && boonSlot >= 0;

  const used = new Set<GateId>();
  const choices: GateDraftChoice[] = [];
  // 保底恩赐门已预留在 boonSlot：不重复模式下其他门禁止再抽恩赐门，避免同组出现两扇恩赐门。
  const reserveBoon = ensureBoon && noDup;
  for (let index = 0; index < count; index += 1) {
    let rarity = rarities[index];
    let gate: GateDef | undefined;
    if (ensureBoon && index === boonSlot) {
      gate = GATE_POOL.find((item) => item.id === 'boon');
    } else {
      const pool = GATE_POOL.filter(
        (item) => item.id !== 'curse' && !exclude.has(item.id) && !(noDup && used.has(item.id)) && !(reserveBoon && item.id === 'boon'),
      );
      const fallback = GATE_POOL.filter((item) => item.id !== 'curse' && !exclude.has(item.id) && !(reserveBoon && item.id === 'boon'));
      const source = pool.length > 0 ? pool : fallback;
      if (source.length > 0) gate = source[rng.int(0, source.length - 1)];
    }
    if (!gate) gate = GATE_POOL[0];
    if (gate.id === 'boon' && noDup) used.add('boon');
    else if (noDup) used.add(gate.id);
    choices.push({ gate, rarity, effectMul: gateRarityMultiplier(rarity) });
  }

  // 诅咒门：30% 概率替换非史诗选项（恩赐门与史诗门不受影响）。
  const allowCurse = options.allowCurse ?? true;
  if (allowCurse && gd.curseGateChance > 0) {
    const curseDef = GATE_POOL.find((item) => item.id === 'curse');
    if (curseDef) {
      for (const choice of choices) {
        if (choice.rarity >= 2 || choice.gate.id === 'boon' || choice.gate.id === 'curse') continue;
        if (rng.chance(gd.curseGateChance)) {
          choice.gate = curseDef;
          choice.rarity = 0;
          choice.effectMul = gateRarityMultiplier(0);
        }
      }
    }
  }

  state.offered += 1;
  state.boonGateCounter = choices.some((choice) => choice.gate.id === 'boon') ? 0 : state.boonGateCounter + 1;
  return choices;
}

// 计算跳过命门的奖励：金币 = skipGoldBase + skipGoldPerWave × 波次，回血比例 = skipHealPct。
export function gateSkipReward(wave: number, rules: Pick<ModeRules, 'gateDraft'>): { gold: number; healPct: number } {
  const gd = rules.gateDraft;
  return {
    gold: Math.max(0, Math.round(gd.skipGoldBase + gd.skipGoldPerWave * Math.max(1, wave))),
    healPct: Math.max(0, gd.skipHealPct),
  };
}

// 计算当前刷新命门的金币费用：refreshBaseCost + refreshStepCost × 已刷新次数。
export function gateRefreshCost(state: GateDraftState, rules: Pick<ModeRules, 'gateDraft'>): number {
  const gd = rules.gateDraft;
  if (!gd.refreshEnabled) return -1;
  return Math.max(0, Math.round(gd.refreshBaseCost + gd.refreshStepCost * Math.max(0, state.refreshes)));
}

// 判断是否还能放逐命门。
export function gateCanBanish(state: GateDraftState, choiceCount = Infinity): boolean {
  // 至少保留一扇门可选，避免把候选全部放逐后卡在选门界面。
  return state.banishesLeft > 0 && choiceCount > 1;
}

// 放逐一扇门：扣减放逐次数并从候选中移除对应项；只剩最后一扇门时拒绝放逐且不扣次数。
export function gateBanish(state: GateDraftState, choices: GateDraftChoice[], index: number): GateDraftChoice[] {
  if (!gateCanBanish(state, choices.length) || index < 0 || index >= choices.length) return choices;
  state.banishesLeft -= 1;
  return choices.filter((_, at) => at !== index);
}

// ---------------------------------------------------------------------------
// 五、沙漏评分（challengeScore）
// ---------------------------------------------------------------------------

/** 连击倍率状态：当前连击数、倍率档位、距断连衰减的计时与到达的里程碑。 */
export interface ComboState {
  combo: number;
  tier: number;
  idleT: number;
  decayT: number;
  maxCombo: number;
  milestoneIndex: number;
}

// 创建初始连击状态。
export function createComboState(): ComboState {
  return { combo: 0, tier: 0, idleT: 0, decayT: 0, maxCombo: 0, milestoneIndex: 0 };
}

// 连击倍率档位上限：满连击可达到的最高档位，恩赐 comboMaxBonus 提高倍率上限后档位上限同步提高。
export function comboMaxTier(rules: ChallengeScoreRules, maxBonus = 0): number {
  const step = Math.max(0.01, rules.comboStep);
  const cap = Math.max(1, rules.comboMax + Math.max(0, maxBonus));
  return Math.max(0, Math.floor((cap - 1) / step + 1e-9));
}

// 按档位计算连击倍率：1 + 档位 × comboStep，封顶 comboMax（叠加恩赐 comboMaxBonus）。
export function comboMultiplier(tier: number, rules: ChallengeScoreRules, maxBonus = 0): number {
  const cap = Math.max(1, rules.comboMax + Math.max(0, maxBonus));
  return roundTo(Math.min(cap, 1 + Math.max(0, tier) * Math.max(0, rules.comboStep)), 4);
}

/** 击杀后的连击结果：新倍率、是否命中里程碑与里程碑数值。 */
export interface ComboKillResult {
  multiplier: number;
  tier: number;
  milestone: number | null;
}

// 击杀一名敌人：连击 +1，按每 `comboStepKills` 连提升一档并检测里程碑。
export function comboOnKill(state: ComboState, rules: ChallengeScoreRules, maxBonus = 0): ComboKillResult {
  if (!rules.comboEnabled) {
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    return { multiplier: 1, tier: 0, milestone: null };
  }
  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.idleT = 0;
  state.decayT = 0;
  const stepKills = Math.max(1, Math.round(rules.comboStepKills));
  const target = Math.floor(state.combo / stepKills);
  state.tier = Math.max(state.tier, Math.min(comboMaxTier(rules, maxBonus), target));
  let milestone: number | null = null;
  const milestones = rules.comboMilestones;
  if (state.milestoneIndex < milestones.length && state.combo >= milestones[state.milestoneIndex]) {
    milestone = milestones[state.milestoneIndex];
    state.milestoneIndex += 1;
  }
  return { multiplier: comboMultiplier(state.tier, rules, maxBonus), tier: state.tier, milestone };
}

// 受伤：连击档位下降 `comboHurtTiers` 档，并把连击数压到当前档位上限，避免下一杀立刻回到旧档位。
export function comboOnHurt(state: ComboState, rules: ChallengeScoreRules): number {
  if (!rules.comboEnabled) return state.tier;
  const drop = Math.max(0, Math.round(rules.comboHurtTiers));
  if (drop <= 0 || state.tier <= 0) return state.tier;
  const nextTier = Math.max(0, state.tier - drop);
  state.tier = nextTier;
  const stepKills = Math.max(1, Math.round(rules.comboStepKills));
  const cap = nextTier === 0 ? 0 : (nextTier + 1) * stepKills - 1;
  state.combo = Math.min(state.combo, cap);
  state.idleT = 0;
  state.decayT = 0;
  return state.tier;
}

// 推进连击衰减：闲置超过 `comboDecayDelay` 秒后每 `comboDecayStepSeconds` 秒降一档。
export function comboTick(state: ComboState, dt: number, rules: ChallengeScoreRules): void {
  if (!rules.comboEnabled || state.tier <= 0) return;
  let remaining = Math.max(0, dt);
  if (state.idleT < rules.comboDecayDelay) {
    const used = Math.min(rules.comboDecayDelay - state.idleT, remaining);
    state.idleT += used;
    remaining -= used;
    if (state.idleT < rules.comboDecayDelay) return;
  }
  state.decayT += remaining;
  const step = Math.max(0.1, rules.comboDecayStepSeconds);
  const stepKills = Math.max(1, Math.round(rules.comboStepKills));
  while (state.decayT >= step && state.tier > 0) {
    state.decayT -= step;
    state.tier -= 1;
    const cap = state.tier === 0 ? 0 : (state.tier + 1) * stepKills - 1;
    state.combo = Math.min(state.combo, cap);
  }
  if (state.tier <= 0) {
    state.tier = 0;
    state.decayT = 0;
  }
}

/** 综合评分输入：清关状态、剩余时间比例、承伤比例、最大连击、击杀与清波数。 */
export interface ChallengeScoreInput {
  cleared: boolean;
  remainingRatio: number;
  damageTakenPct: number;
  maxCombo: number;
  totalKills: number;
  wavesCleared: number;
  totalWaves: number;
}

/** 单个评分项：得分、满分与占比。 */
export interface ChallengeScoreCategory {
  score: number;
  max: number;
  pct: number;
}

/** 综合评分结果：四项分数、总分、评级与是否被未通关封顶。 */
export interface ChallengeScoreBreakdown {
  time: ChallengeScoreCategory;
  survival: ChallengeScoreCategory;
  combo: ChallengeScoreCategory;
  noHit: ChallengeScoreCategory;
  total: number;
  rankKey: 'S' | 'A' | 'B' | 'C' | 'D';
  rankName: string;
  rankColor: number;
  capped: boolean;
  sEligible: boolean;
}

// 构造评分项并计算占比：权重为 0 的评分项视为未启用，得分与占比都记 0，避免被计为满分项混入 S 级条件。
function category(score: number, max: number): ChallengeScoreCategory {
  if (!(max > 0)) return { score: 0, max: 0, pct: 0 };
  const safeScore = clampNum(score, 0, max);
  return { score: roundTo(safeScore, 2), max: roundTo(max, 2), pct: roundTo(safeScore / max, 4) };
}

// 评级键转显示信息。
function rankInfo(key: 'S' | 'A' | 'B' | 'C' | 'D'): { name: string; color: number } {
  if (key === 'D') return { name: '未达标', color: 0x9aa7bd };
  const def = CHALLENGE_RANKS.find((item) => item.key === key);
  return { name: def?.name ?? key, color: def?.color ?? 0xd8ccb5 };
}

/**
 * 综合评分：时间（剩余时间比例 / timeFullThreshold，封顶满分）、生存（承伤比例线性折算）、
 * 连击（最大连击 / (comboTargetFactor × 总波数 × comboStepKills)）、无伤与全清（固定分）。
 * 评级：总分 ≥ rankS 且至少 rankSMinCategories 个分项占比 ≥ rankSMinCategoryPct 判 S，其余按 A/B/C 阈值；
 * 未通关时评级封顶 failRankCap（超出时降到封顶档）。
 * survivalBonusPct 来自铁壁之誓等恩赐：生存项占比按 (1 + survivalBonusPct) 提升，封顶满分。
 */
export function evaluateChallengeScore(input: ChallengeScoreInput, rules: ChallengeScoreRules, survivalBonusPct = 0): ChallengeScoreBreakdown {
  const timePct = input.cleared ? clampNum(input.remainingRatio / Math.max(0.001, rules.timeFullThreshold), 0, 1) : 0;
  const dmg = clampNum(input.damageTakenPct, 0, 1);
  const survivalPct =
    dmg <= rules.survivalDamageFullPct
      ? 1
      : dmg >= rules.survivalDamageZeroPct
        ? 0
        : (rules.survivalDamageZeroPct - dmg) / Math.max(0.001, rules.survivalDamageZeroPct - rules.survivalDamageFullPct);
  const survivalBonus = Math.max(0, survivalBonusPct);
  const comboTarget = Math.max(1, rules.comboTargetFactor * Math.max(1, input.totalWaves) * Math.max(1, rules.comboStepKills));
  const comboPct = clampNum(input.maxCombo / comboTarget, 0, 1);
  const noHitRaw = (input.damageTakenPct <= 0 ? rules.noHitScore : 0) + (input.cleared && input.wavesCleared >= input.totalWaves ? rules.fullClearScore : 0);
  const noHitMax = Math.max(1, rules.weightNoHit);
  const noHitPct = clampNum(noHitRaw / noHitMax, 0, 1);

  const time = category(timePct * rules.weightTime, rules.weightTime);
  const survival = category(survivalPct * (1 + survivalBonus) * rules.weightSurvival, rules.weightSurvival);
  const combo = category(comboPct * rules.weightCombo, rules.weightCombo);
  const noHit = category(Math.min(Math.max(0, rules.weightNoHit), noHitRaw), rules.weightNoHit);
  const total = roundTo(time.score + survival.score + combo.score + noHit.score, 2);

  // 仅统计启用的评分项（权重 > 0）是否达到 S 级分项占比门槛。
  const qualified = [time, survival, combo, noHit].filter((item) => item.max > 0 && item.pct >= rules.rankSMinCategoryPct).length;
  const sEligible = total >= rules.rankS && qualified >= Math.max(1, Math.round(rules.rankSMinCategories));
  let rankKey: 'S' | 'A' | 'B' | 'C' | 'D';
  if (sEligible) rankKey = 'S';
  else if (total >= rules.rankA) rankKey = 'A';
  else if (total >= rules.rankB) rankKey = 'B';
  else if (total >= rules.rankC) rankKey = 'C';
  else rankKey = 'D';

  let capped = false;
  if (!input.cleared) {
    const order: Array<'S' | 'A' | 'B' | 'C'> = ['S', 'A', 'B', 'C'];
    const cap = rules.failRankCap;
    if (rankKey !== 'D' && order.indexOf(rankKey) < order.indexOf(cap)) {
      rankKey = cap;
      capped = true;
    }
  }
  const info = rankInfo(rankKey);
  return {
    time,
    survival,
    combo,
    noHit,
    total,
    rankKey,
    rankName: info.name,
    rankColor: info.color,
    capped,
    sEligible,
  };
}

// 每日挑战词缀：按日期 + 配置版本 + 固定盐值确定性抽取，且与前一天的选择不重复（池子足够时）。
export function rollDailyModifierIds(dateKey: string, configVersion: number, count: number): DailyModifierId[] {
  const pool = DAILY_MODIFIERS.map((item) => item.id);
  const want = clampNum(Math.round(count), 0, pool.length);
  const pick = (seedText: string, source: DailyModifierId[], take: number): DailyModifierId[] => {
    let hash = 2166136261;
    for (let index = 0; index < seedText.length; index += 1) {
      hash ^= seedText.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    let state = hash >>> 0 || 1;
    const next = (): number => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const rest = [...source];
    const out: DailyModifierId[] = [];
    const limit = Math.min(take, rest.length);
    while (out.length < limit) {
      const at = Math.floor(next() * rest.length) % rest.length;
      out.push(rest.splice(at, 1)[0]);
    }
    return out;
  };
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  const target = matched ? Date.UTC(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3])) : Number.NaN;
  if (!Number.isFinite(target) || want <= 0) {
    return pick(`${dateKey}+${configVersion}+pixi-arpg`, pool, want);
  }
  // 从固定锚点逐日顺序抽取：每日池排除前一日结果，保证相邻两天词缀不重复且结果完全确定。
  const anchor = Date.UTC(2020, 0, 1);
  const dayKey = (time: number): string => {
    const date = new Date(time);
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
  };
  const pickForDay = (time: number, next: DailyModifierId[]): DailyModifierId[] => {
    const available = pool.filter((id) => !next.includes(id));
    const source = available.length >= want ? available : pool;
    return pick(`${dayKey(time)}+${configVersion}+pixi-arpg`, source, want);
  };
  if (target >= anchor) {
    // 锚点及之后保持原有正向结果不变。
    let prev: DailyModifierId[] = [];
    for (let time = anchor; time <= target; time += 86400000) prev = pickForDay(time, prev);
    return prev;
  }
  // 锚点之前：先算出锚点当日结果，再逐日反向推导，每日排除次日结果，保证接缝与更早日期相邻两日均互斥。
  let next = pickForDay(anchor, []);
  for (let time = anchor - 86400000; time >= target; time -= 86400000) next = pickForDay(time, next);
  return next;
}

// ---------------------------------------------------------------------------
// 六、无尽轮回（endlessCycle）
// ---------------------------------------------------------------------------

/** 无尽轮回状态：当前轮次、本轮/上轮词缀、宝箱次数与撤离状态。 */
export interface EndlessCycleState {
  cycle: number;
  modifierId: EndlessModifierId | null;
  prevModifierId: EndlessModifierId | null;
  chests: number;
  banked: boolean;
  bestCycle: number;
}

// 创建初始无尽轮回状态。
export function createEndlessCycleState(): EndlessCycleState {
  return { cycle: 1, modifierId: null, prevModifierId: null, chests: 0, banked: false, bestCycle: 1 };
}

/** 无尽轮回的成长系数：生命/伤害倍率、移速与攻速加成、综合倍率与是否触发软上限。 */
export interface EndlessCycleScaling {
  hpMul: number;
  dmgMul: number;
  speedAdd: number;
  attackSpeedAdd: number;
  multiplier: number;
  softCapped: boolean;
}

// 计算无尽轮回第 cycle 轮的成长系数：基础为指数成长，超过 softCapCycle 后每轮按 softCapStep 折算，封顶 maxMultiplierCap。
export function endlessCycleScaling(cycle: number, rules: Pick<ModeRules, 'endlessCycle'>): EndlessCycleScaling {
  const ec = rules.endlessCycle;
  const safeCycle = Math.max(1, Math.floor(cycle));
  const softCapCycle = Math.max(1, Math.floor(ec.softCapCycle));
  const softCapped = safeCycle > softCapCycle && ec.enabled;
  let exp: number;
  if (!ec.enabled) exp = 0;
  else if (safeCycle <= softCapCycle) exp = safeCycle - 1;
  else exp = softCapCycle - 1 + (safeCycle - softCapCycle) * Math.max(0.05, ec.softCapStep);
  const cap = Math.max(1, ec.maxMultiplierCap);
  const hpMul = Math.min(cap, Math.pow(Math.max(1, ec.hpMul), exp));
  const dmgMul = Math.min(cap, Math.pow(Math.max(1, ec.dmgMul), exp));
  const speedAdd = Math.min(Math.max(0, ec.speedCap), exp * Math.max(0, ec.speedAdd));
  const attackSpeedAdd = Math.min(Math.max(0, ec.attackSpeedCap), exp * Math.max(0, ec.attackSpeedAdd));
  const multiplier = Math.min(cap, roundTo(hpMul * dmgMul, 6));
  return { hpMul: roundTo(hpMul, 6), dmgMul: roundTo(dmgMul, 6), speedAdd: roundTo(speedAdd, 4), attackSpeedAdd: roundTo(attackSpeedAdd, 4), multiplier, softCapped };
}

// 按轮次掷出本轮轮换词缀：未到起始轮或未开启时返回 null；`modifierNoRepeatPrev` 时排除上轮词缀。
export function rollEndlessModifier(rng: Rng, rules: Pick<ModeRules, 'endlessCycle'>, cycle: number, prevId: EndlessModifierId | null): EndlessModifierId | null {
  const ec = rules.endlessCycle;
  if (!ec.enabled || !ec.modifierEnabled || cycle < ec.modifierStartCycle) return null;
  const valid = new Set(ENDLESS_CYCLE_MODIFIERS.map((modifier) => modifier.id as string));
  let pool = ec.modifierPool.filter((id): id is EndlessModifierId => valid.has(id));
  if (pool.length <= 0) pool = ENDLESS_CYCLE_MODIFIERS.map((modifier) => modifier.id);
  if (ec.modifierNoRepeatPrev && prevId && pool.length > 1) pool = pool.filter((id) => id !== prevId);
  return pool.length > 0 ? rng.pick(pool) : null;
}

// 按编号获取轮回词缀定义（无效编号返回 undefined）。
export function getEndlessModifierDef(id: string | undefined): EndlessCycleModifierDef | undefined {
  return getEndlessModifier(id);
}

/** 无尽轮回词缀聚合成对刷怪与结算的修正系数。 */
export interface EndlessSpawnAdjust {
  hpMul: number;
  dmgMul: number;
  speedMul: number;
  attackSpeedMul: number;
  countMul: number;
  goldMul: number;
  bossHpMul: number;
  eventRateMul: number;
  eliteDouble: boolean;
  playerDmgTakenMul: number;
  eliteOneAffix: boolean;
}

// 汇总轮回成长与本轮词缀效果，输出对刷怪、首领、金币与受伤的乘算系数。
export function endlessSpawnAdjust(cycle: number, modifierId: EndlessModifierId | null, rules: Pick<ModeRules, 'endlessCycle'>): EndlessSpawnAdjust {
  const scaling = endlessCycleScaling(cycle, rules);
  const effect = getEndlessModifier(modifierId ?? undefined)?.effect ?? {};
  const speedMul = (1 + scaling.speedAdd) * (1 + (effect.enemySpeedPct ?? 0));
  const attackSpeedMul = (1 + scaling.attackSpeedAdd) * (1 + (effect.enemyAttackSpeedPct ?? 0));
  return {
    hpMul: scaling.hpMul,
    dmgMul: scaling.dmgMul * (1 + (effect.enemyDamagePct ?? 0)),
    speedMul,
    attackSpeedMul,
    countMul: 1 + (effect.enemyCountPct ?? 0),
    goldMul: 1 + (effect.goldPct ?? 0),
    bossHpMul: 1 + (effect.bossHpPct ?? 0),
    eventRateMul: Math.max(1, effect.eventRateMul ?? 1),
    eliteDouble: Boolean(effect.eliteDouble),
    playerDmgTakenMul: 1 + (effect.playerDamageTakenPct ?? 0),
    eliteOneAffix: Boolean(effect.eliteDouble),
  };
}

// 计算轮回宝箱奖励：金币 = (chestGoldBase + chestGoldPerCycle × 轮次) × (1 + 金币加成)，回血比例叠加宝箱回血恩赐。
export function endlessChestReward(cycle: number, rules: Pick<ModeRules, 'endlessCycle'>, bonusGoldPct = 0, bonusHealPct = 0): { gold: number; healPct: number; boonChoices: number } {
  const ec = rules.endlessCycle;
  const gold = Math.max(0, Math.round((ec.chestGoldBase + ec.chestGoldPerCycle * Math.max(1, cycle)) * (1 + Math.max(0, bonusGoldPct))));
  return { gold, healPct: clampNum(ec.chestHealPct + Math.max(0, bonusHealPct), 0, 1), boonChoices: 3 };
}

/** 无尽撤离评级：S ≥12 轮、A ≥8 轮、B ≥5 轮、C ≥3 轮，其余为未评级。 */
export interface EndlessExitRank {
  key: 'S' | 'A' | 'B' | 'C' | 'NONE';
  name: string;
  color: number;
  minCycle: number;
}

// 按到达轮次评定无尽撤离评级。
export function endlessExitRank(cycle: number): EndlessExitRank {
  const reached = Math.max(1, Math.floor(cycle));
  if (reached >= 12) return { key: 'S', name: '传奇轮回', color: 0xffd166, minCycle: 12 };
  if (reached >= 8) return { key: 'A', name: '深入者', color: 0x9fe8ff, minCycle: 8 };
  if (reached >= 5) return { key: 'B', name: '探索者', color: 0x6fe08a, minCycle: 5 };
  if (reached >= 3) return { key: 'C', name: '初探者', color: 0xd8ccb5, minCycle: 3 };
  return { key: 'NONE', name: '未评级', color: 0x9aa7bd, minCycle: 0 };
}

// 判断当前是否已进入终末回廊（开启 endgameEnabled 且轮次超过软上限轮）。
export function endlessIsEndgame(cycle: number, rules: Pick<ModeRules, 'endlessCycle'>): boolean {
  return rules.endlessCycle.enabled && rules.endlessCycle.endgameEnabled && cycle > rules.endlessCycle.softCapCycle;
}

// ---------------------------------------------------------------------------
// 七、生存时间轴（survivalTimeline）
// ---------------------------------------------------------------------------

/** 生存时间轴事件：补给、精英潮预警与触发、弹幕预警与齐射、终幕与清场。 */
export type SurvivalEvent =
  | { type: 'supply'; index: number; seconds: number }
  | { type: 'elite-advance'; seconds: number }
  | { type: 'elite-surge-warn' }
  | { type: 'elite-surge' }
  | { type: 'barrage-start' }
  | { type: 'barrage-warn' }
  | { type: 'barrage-volley'; round: number }
  | { type: 'finale-start'; seconds: number }
  | { type: 'clear' }
  | { type: 'cleanup-start' };

/** 生存时间轴状态：各里程碑与弹幕计时。 */
export interface SurvivalTimelineState {
  elapsed: number;
  supplyIdx: number;
  eliteAdvance: boolean;
  eliteWarnStarted: boolean;
  eliteSurgeDone: boolean;
  surgeWarnT: number;
  barrageActive: boolean;
  barrageWarnT: number;
  barrageWarnPending: boolean;
  barrageCd: number;
  barrageRounds: number;
  finaleAnnounced: boolean;
  cleared: boolean;
  /** 清场结算阶段：clearOnTimer 关闭且倒计时已归零，停止新事件与刷怪，等待运行期清空剩余敌人后判胜。 */
  cleanup: boolean;
}

// 创建初始生存时间轴状态。
export function createSurvivalTimelineState(): SurvivalTimelineState {
  return {
    elapsed: 0,
    supplyIdx: 0,
    eliteAdvance: false,
    eliteWarnStarted: false,
    eliteSurgeDone: false,
    surgeWarnT: 0,
    barrageActive: false,
    barrageWarnT: 0,
    barrageWarnPending: false,
    barrageCd: 0,
    barrageRounds: 0,
    finaleAnnounced: false,
    cleared: false,
    cleanup: false,
  };
}

/**
 * 推进生存时间轴：按进度触发三档补给、精英潮预警/触发、弹幕阶段（预警 → 齐射循环）、终幕倒计时与归零结算。
 * 归零时按 clearOnTimer 分支：开启 → clear 事件直接清场获胜；关闭 → cleanup-start 事件进入清场结算阶段（停止刷怪与后续事件）。
 * 返回本帧需要结算的事件列表（同一帧可能同时出现多个事件）。
 */
export function survivalTimelineTick(state: SurvivalTimelineState, dt: number, totalSeconds: number, rules: SurvivalTimelineRules): SurvivalEvent[] {
  const events: SurvivalEvent[] = [];
  const total = Math.max(1, totalSeconds);
  state.elapsed = Math.min(total, state.elapsed + Math.max(0, dt));
  const progress = clampNum(state.elapsed / total, 0, 1);
  if (state.cleared) return events;

  // 0) 倒计时归零：clearOnTimer 开启时立即清场并判胜；关闭时只发出一次 cleanup-start，进入停止刷怪的清场结算阶段。
  if (state.elapsed >= total - 1e-6) {
    state.elapsed = total;
    if (rules.clearOnTimer) {
      state.cleared = true;
      events.push({ type: 'clear' });
    } else if (!state.cleanup) {
      state.cleanup = true;
      events.push({ type: 'cleanup-start' });
    }
    return events;
  }

  // 1) 空投补给：按 supplyAtPct 依次触发。
  while (state.supplyIdx < rules.supplyAtPct.length && progress >= rules.supplyAtPct[state.supplyIdx]) {
    const pct = rules.supplyAtPct[state.supplyIdx];
    events.push({ type: 'supply', index: state.supplyIdx, seconds: Math.round(pct * total) });
    state.supplyIdx += 1;
  }

  // 2) 精英潮：提前播报 → 到达进度点后全屏预警 → 预警结束触发。
  if (!state.eliteSurgeDone) {
    const surgeAt = rules.eliteSurgeAtPct;
    const timeToSurge = (surgeAt - progress) * total;
    if (!state.eliteAdvance && rules.eliteSurgeAdvanceWarnSeconds > 0 && timeToSurge <= rules.eliteSurgeAdvanceWarnSeconds && timeToSurge > 0) {
      state.eliteAdvance = true;
      events.push({ type: 'elite-advance', seconds: Math.max(0, Math.round(timeToSurge)) });
    }
    if (progress >= surgeAt) {
      if (!state.eliteWarnStarted) {
        state.eliteWarnStarted = true;
        state.surgeWarnT = Math.max(0, rules.eliteSurgeWarnSeconds);
        if (state.surgeWarnT > 0) events.push({ type: 'elite-surge-warn' });
      }
      if (state.surgeWarnT > 0) {
        state.surgeWarnT = Math.max(0, state.surgeWarnT - Math.max(0, dt));
      }
      if (state.surgeWarnT <= 0) {
        state.eliteSurgeDone = true;
        events.push({ type: 'elite-surge' });
      }
    }
  }

  // 3) 弹幕阶段：到达起始进度点后每 barrageInterval 秒一轮，每轮前预警；预警时长不超过齐射间隔。
  // 用「距下一次齐射的倒计时」统一计时并把跨过齐射时刻的超时结转进下一周期，任意步长下齐射周期都严格等于配置间隔。
  const barrageInterval = Math.max(0.2, rules.barrageInterval);
  const barrageWarn = Math.max(0, Math.min(rules.barrageWarnSeconds, barrageInterval));
  const barrageEps = 1e-9;
  let barrageStep = Math.max(0, dt);
  if (!state.barrageActive && progress >= rules.barrageStartPct) {
    state.barrageActive = true;
    state.barrageWarnPending = false;
    state.barrageWarnT = 0;
    state.barrageCd = barrageInterval;
    // 触发帧只按超过起始进度点的那部分时间推进倒计时，避免大步长把触发前的整帧也计入弹幕阶段。
    const thresholdSec = clampNum(rules.barrageStartPct, 0, 1) * total;
    barrageStep = Math.min(barrageStep, Math.max(0, state.elapsed - thresholdSec));
    events.push({ type: 'barrage-start' });
  }
  if (state.barrageActive) {
    state.barrageCd -= barrageStep;
    // 进入预警窗口的首帧发出一次本轮预警；若按当前倒计时齐射会落在时间轴终点及之后则不发无效预警。
    if (
      !state.barrageWarnPending &&
      barrageWarn > 0 &&
      state.barrageCd > barrageEps &&
      state.barrageCd <= barrageWarn + barrageEps &&
      state.elapsed + state.barrageCd < total - 1e-6
    ) {
      state.barrageWarnPending = true;
      state.barrageWarnT = Math.max(0, state.barrageCd);
      events.push({ type: 'barrage-warn' });
    }
    if (state.barrageCd <= barrageEps) {
      // 把超时结转进下一周期；单帧跨越多个周期（大步长或配置间隔小于帧长）时逐轮补发齐射，不丢失轮次。
      const missed = Math.floor((barrageEps - state.barrageCd) / barrageInterval) + 1;
      for (let round = 0; round < missed; round += 1) {
        state.barrageRounds += 1;
        events.push({ type: 'barrage-volley', round: state.barrageRounds });
      }
      state.barrageCd += missed * barrageInterval;
      state.barrageWarnPending = false;
      state.barrageWarnT = 0;
      // 新周期一开始就处于预警窗口（预警时长等于间隔）且齐射仍早于终点时，立即为下一轮发出预警。
      if (
        barrageWarn > 0 &&
        state.barrageCd > barrageEps &&
        state.barrageCd <= barrageWarn + barrageEps &&
        state.elapsed + state.barrageCd < total - 1e-6
      ) {
        state.barrageWarnPending = true;
        state.barrageWarnT = state.barrageCd;
        events.push({ type: 'barrage-warn' });
      }
    } else if (state.barrageWarnPending) {
      state.barrageWarnT = Math.max(0, state.barrageCd);
    }
  }

  // 4) 终幕：剩余时间进入 finaleSeconds 时播报一次。
  const remaining = Math.max(0, total - state.elapsed);
  if (!state.finaleAnnounced && rules.finaleSeconds > 0 && remaining <= rules.finaleSeconds && remaining > 0) {
    state.finaleAnnounced = true;
    events.push({ type: 'finale-start', seconds: Math.round(remaining) });
  }

  return events;
}

/** 空投补给的三个选项定义。 */
export interface SupplyOption {
  id: 'heal' | 'shield' | 'buff';
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

// 生成补给三选一选项：回复 / 护盾 / 强化（按 supplyChoiceCount 截取，固定顺序，至少 2 项）。
export function survivalSupplyOptions(rules: SurvivalTimelineRules): SupplyOption[] {
  const list: SupplyOption[] = [
    { id: 'heal', name: '余烬回复', glyph: '愈', color: 0x6fe08a, desc: `立刻回复 ${Math.round(rules.supplyHealPct * 100)}% 最大生命。` },
    { id: 'shield', name: '余烬护盾', glyph: '盾', color: 0x6fb7ff, desc: `获得相当于 ${Math.round(rules.supplyShieldPct * 100)}% 最大生命的护盾。` },
    {
      id: 'buff',
      name: '余烬强化',
      glyph: '强',
      color: 0xffd166,
      desc: `攻击与攻速 +${Math.round(rules.supplyBuffPct * 100)}%，持续 ${Math.round(rules.supplyBuffSeconds)} 秒${rules.supplyRefreshSkills ? '，并刷新技能冷却' : ''}。`,
    },
  ];
  return list.slice(0, clampNum(Math.round(rules.supplyChoiceCount), 1, 3));
}

// 补给回复选项的治疗量。
export function survivalSupplyHeal(maxHp: number, rules: SurvivalTimelineRules): number {
  return Math.max(0, Math.round(Math.max(0, maxHp) * rules.supplyHealPct));
}

// 补给护盾选项的护盾量。
export function survivalSupplyShield(maxHp: number, rules: SurvivalTimelineRules): number {
  return Math.max(0, Math.round(Math.max(0, maxHp) * rules.supplyShieldPct));
}

// 补给强化选项的攻击/攻速加成与持续时间。
export function survivalSupplyBuff(rules: SurvivalTimelineRules): { pct: number; seconds: number; refreshSkills: boolean } {
  return { pct: Math.max(0, rules.supplyBuffPct), seconds: Math.max(1, rules.supplyBuffSeconds), refreshSkills: rules.supplyRefreshSkills };
}

// 生成一轮环形弹幕的角度表：在 360° − gapDeg 的弧上均匀铺开 count 发，缺口中心随机朝向。
export function survivalBarrageAngles(rng: Rng, count: number, gapDeg: number): number[] {
  const n = Math.max(1, Math.round(count));
  const gap = clampNum(gapDeg, 0, 180) * (Math.PI / 180);
  const arc = Math.PI * 2 - gap;
  const step = n > 1 ? arc / (n - 1) : 0;
  const start = rng.range(0, Math.PI * 2) + gap / 2;
  const angles: number[] = [];
  for (let index = 0; index < n; index += 1) angles.push(start + index * step);
  return angles;
}

// 判断近战贴身敌人数量是否已达接触上限（contactCap 为 0 表示不限制）。
export function survivalCanSpawnContact(currentContact: number, rules: SurvivalTimelineRules): boolean {
  const cap = Math.round(rules.contactCap);
  return cap <= 0 ? true : currentContact < cap;
}

// 计算弹幕阶段刷怪间隔：精英潮期间乘 eliteSurgeSpawnIntervalMul。
export function survivalSpawnInterval(baseInterval: number, surgeActive: boolean, rules: SurvivalTimelineRules): number {
  return Math.max(0.2, baseInterval * (surgeActive ? Math.max(1, rules.eliteSurgeSpawnIntervalMul) : 1));
}

// ---------------------------------------------------------------------------
// 八、灵火推车（escortPush）
// ---------------------------------------------------------------------------

/** 灵火推车状态：进度（0–1）、剩余时间、推车/争夺/回滚计时、检查点与加时预算。 */
export interface EscortPushState {
  progress: number;
  timeLeft: number;
  elapsed: number;
  moving: boolean;
  contested: boolean;
  awayT: number;
  checkpointsHit: number;
  lastCheckpoint: number;
  pauseT: number;
  overtimeBudget: number;
  bossSpawned: boolean;
  bossKilled: boolean;
  finished: 'win' | 'fail' | null;
  failReason: 'time' | 'flame' | null;
}

/** 灵火推车每帧输入：玩家是否在推车半径、敌人是否阻挡、首领是否存活、灵火生命与规则。 */
export interface EscortPushInput {
  playerInPushRadius: boolean;
  enemyInContestRadius: boolean;
  bossAlive: boolean;
  flameHp?: number;
  rules: EscortPushRules;
  duration: number;
}

/** 灵火推车事件：检查点、首领登场、加时、胜负与状态提示。 */
export type EscortPushEvent =
  | { type: 'checkpoint'; index: number; timeBonus: number; healPct: number; elites: number; pauseSeconds: number }
  | { type: 'boss'; progress: number }
  | { type: 'overtime'; seconds: number }
  | { type: 'win' }
  | { type: 'fail'; reason: 'time' | 'flame' };

// 创建推车状态：timeLeft 初始为护送总时长。
export function createEscortPushState(rules: EscortPushRules, duration: number): EscortPushState {
  return {
    progress: 0,
    timeLeft: Math.max(1, duration),
    elapsed: 0,
    moving: false,
    contested: false,
    awayT: 0,
    checkpointsHit: 0,
    lastCheckpoint: 0,
    pauseT: 0,
    overtimeBudget: Math.max(0, rules.overtimeSeconds),
    bossSpawned: false,
    bossKilled: false,
    finished: null,
    failReason: null,
  };
}

// 计算下一个检查点的进度位置（0–1）；检查点均匀分布在 1/segments … checkpoints/segments。
export function escortNextCheckpointProgress(state: EscortPushState, rules: EscortPushRules): number {
  const segments = Math.max(1, Math.round(rules.segments));
  const checkpoints = clampNum(Math.round(rules.checkpoints), 0, segments);
  if (state.checkpointsHit >= checkpoints) return 1;
  return (state.checkpointsHit + 1) / segments;
}

// 推车每帧推进：推车/争夺/离开回滚、检查点停顿与奖励、首领守门、加时与胜负判定。
export function tickEscortPush(state: EscortPushState, dt: number, input: EscortPushInput): EscortPushEvent[] {
  const events: EscortPushEvent[] = [];
  if (state.finished) return events;
  const rules = input.rules;
  const step = Math.max(0, dt);
  const duration = Math.max(1, input.duration);
  state.elapsed += step;

  // 灵火生命归零：立即失败。
  if (input.flameHp !== undefined && input.flameHp <= 0) {
    state.finished = 'fail';
    state.failReason = 'flame';
    state.moving = false;
    events.push({ type: 'fail', reason: 'flame' });
    return events;
  }

  // 检查点停顿期间不推进也不扣时。
  if (state.pauseT > 0) {
    state.pauseT = Math.max(0, state.pauseT - step);
    state.moving = false;
    state.contested = false;
    return events;
  }

  state.timeLeft = Math.max(0, state.timeLeft - step);
  const segments = Math.max(1, Math.round(rules.segments));
  const bossSegment = clampNum(Math.round(rules.bossAtSegment), 1, segments);
  const bossStart = (bossSegment - 1) / segments;
  const bossEnd = bossSegment / segments;
  const bossBlocking = state.bossSpawned && !state.bossKilled && input.bossAlive;

  const near = input.playerInPushRadius;
  const contested = near && input.enemyInContestRadius;
  state.contested = contested;
  let moved = false;
  if (near && !contested && !bossBlocking) {
    const nextCap = state.bossSpawned && !state.bossKilled ? Math.min(1, bossEnd) : 1;
    const before = state.progress;
    state.progress = Math.min(nextCap, state.progress + step / duration);
    moved = state.progress > before;
    state.awayT = 0;
  } else if (!near) {
    state.awayT += step;
    // 仅对超出回滚延迟的那部分时间执行回滚，延迟到点前不产生任何回退。
    const excess = state.awayT - rules.rollbackDelay;
    if (excess > 0 && state.progress > state.lastCheckpoint) {
      const rollTime = Math.min(step, excess);
      state.progress = Math.max(state.lastCheckpoint, state.progress - (Math.max(0, rules.rollbackRate) * rollTime) / duration);
    }
  } else {
    // 玩家在推车半径内但被敌人阻挡：停留原地并重置离开计时。
    state.awayT = 0;
  }
  state.moving = moved;

  // 首领登场：进度首次到达首领段起点时触发一次，并在存活期间把进度挡在段末。
  if (!state.bossSpawned && state.progress >= bossStart - 1e-9) {
    state.bossSpawned = true;
    events.push({ type: 'boss', progress: state.progress });
  }
  if (state.bossSpawned && !state.bossKilled && input.bossAlive) {
    state.progress = Math.min(state.progress, bossEnd);
  }

  // 检查点：进度到达时暂停、加时、锁回滚点并通知刷新精英。
  const cpTarget = escortNextCheckpointProgress(state, rules);
  if (cpTarget < 1 && state.progress >= cpTarget - 1e-9) {
    const index = state.checkpointsHit;
    state.checkpointsHit += 1;
    state.lastCheckpoint = cpTarget;
    state.progress = Math.max(state.progress, cpTarget);
    const timeBonus = Math.max(0, rules.checkpointTimeBonus);
    state.timeLeft += timeBonus;
    state.pauseT = Math.max(0, rules.checkpointPauseSeconds);
    state.moving = false;
    events.push({
      type: 'checkpoint',
      index,
      timeBonus,
      healPct: Math.max(0, rules.checkpointHealPct),
      elites: Math.max(0, Math.round(rules.checkpointElites)),
      pauseSeconds: state.pauseT,
    });
  }

  // 到达终点：获胜。
  if (state.progress >= 1) {
    state.progress = 1;
    state.moving = false;
    state.finished = 'win';
    events.push({ type: 'win' });
    return events;
  }

  // 超时：玩家在推车半径内可加时至下一检查点或终点（上限 overtimeSeconds），否则失败。
  if (state.timeLeft <= 0) {
    if (rules.overtimeEnabled && state.overtimeBudget > 0 && near) {
      const boundary = escortNextCheckpointProgress(state, rules);
      const needed = Math.max(1, (boundary - state.progress) * duration);
      const bonus = Math.min(state.overtimeBudget, needed);
      if (bonus > 0) {
        state.overtimeBudget -= bonus;
        state.timeLeft += bonus;
        events.push({ type: 'overtime', seconds: bonus });
      } else {
        state.finished = 'fail';
        state.failReason = 'time';
        events.push({ type: 'fail', reason: 'time' });
      }
    } else {
      state.finished = 'fail';
      state.failReason = 'time';
      events.push({ type: 'fail', reason: 'time' });
    }
  }
  return events;
}

// 首领被击杀后的结算：标记首领已击杀，返回推进加成与灵火回复比例。
export function escortOnBossKilled(state: EscortPushState, rules: EscortPushRules): { progressBonus: number; flameHealPct: number } {
  state.bossKilled = true;
  return { progressBonus: Math.max(0, rules.bossProgressBonus), flameHealPct: Math.max(0, rules.bossFlameHealPct) };
}

/** 添薪机制：在灵火该半径内击杀敌人可累积薪火（精英计 2 点）。 */
export const ESCORT_KINDLE_RADIUS = 180;
/** 添薪所需薪火点数：每满该点数触发一次添薪推进。 */
export const ESCORT_KINDLE_NEED = 4;
/** 每次添薪直接推进的灵火路程比例。 */
export const ESCORT_KINDLE_PROGRESS = 0.015;

// 添薪推进：把灵火进度直接前推一小段并返回实际推进量；首领守门、停顿或已结束时返回 0。
export function escortKindlePush(state: EscortPushState, rules: EscortPushRules): number {
  if (state.finished || state.pauseT > 0) return 0;
  const segments = Math.max(1, Math.round(rules.segments));
  const bossSegment = clampNum(Math.round(rules.bossAtSegment), 1, segments);
  const cap = state.bossSpawned && !state.bossKilled ? Math.min(1, bossSegment / segments) : 1;
  const before = state.progress;
  state.progress = Math.min(cap, before + ESCORT_KINDLE_PROGRESS);
  return state.progress - before;
}

// 玩家在灵火旁每秒回复的生命值。
export function escortPlayerRegen(maxHp: number, rules: EscortPushRules): number {
  return Math.max(0, Math.max(0, maxHp) * rules.playerRegenPct);
}

// 灵火光环提供的攻速加成。
export function escortAuraBonus(rules: EscortPushRules): number {
  return Math.max(0, rules.hasteAuraPct);
}

// ---------------------------------------------------------------------------
// 九、据点分数（captureScore）
// ---------------------------------------------------------------------------

/** 单个据点的逻辑状态：进度归一化到 0–1，以及争夺/宽限计时。 */
export interface CaptureZoneLogic {
  progress: number;
  captured: boolean;
  contested: boolean;
  graceT: number;
  captureCount: number;
}

/** 据点占据关系：无人 / 仅玩家 / 仅敌人 / 双方同在。 */
export type CaptureOccupancy = 'none' | 'player' | 'enemy' | 'both';

/** 据点分数状态：总分、各据点逻辑、占点次数、倒计时与加时。 */
export interface CaptureScoreState {
  score: number;
  zones: CaptureZoneLogic[];
  captures: number;
  elapsed: number;
  timeLimit: number;
  overtime: boolean;
  overtimeLeft: number;
  doubleActive: boolean;
  finished: 'win' | 'lose' | null;
}

/** 据点分数每帧输入：各据点占据关系、持旗手是否在圈内、当前波次。 */
export interface CaptureTickInput {
  rules: CaptureScoreRules;
  occupancy: CaptureOccupancy[];
  bannermanInside: boolean[];
  wave: number;
  goldMul?: number;
  /** 单据点读条占点所需秒数（对应平铺规则 captureSeconds）。 */
  captureSeconds?: number;
}

/** 据点事件：占领（附奖励）、双阵状态变化、加时与胜负。 */
export type CaptureScoreEvent =
  | { type: 'captured'; index: number; count: number; reward: { gold: number; healPct: number; shockRadius: number } }
  | { type: 'double-start' }
  | { type: 'double-end' }
  | { type: 'overtime'; seconds: number }
  | { type: 'win'; reason: 'score' | 'overtime' }
  | { type: 'lose'; reason: 'time' | 'gap' | 'overtime' };

// 创建据点分数状态。
export function createCaptureScoreState(zoneCount: number, timeLimit: number): CaptureScoreState {
  const zones: CaptureZoneLogic[] = [];
  for (let index = 0; index < Math.max(1, Math.round(zoneCount)); index += 1) {
    zones.push({ progress: 0, captured: false, contested: false, graceT: 0, captureCount: 0 });
  }
  return {
    score: 0,
    zones,
    captures: 0,
    elapsed: 0,
    timeLimit: Math.max(1, timeLimit),
    overtime: false,
    overtimeLeft: 0,
    doubleActive: false,
    finished: null,
  };
}

// 计算一次占领的金币奖励：captureRewardGoldBase + captureRewardGoldPerWave × 波次。
export function captureRewardGold(wave: number, rules: CaptureScoreRules, goldMul = 1): number {
  return Math.max(0, Math.round((rules.captureRewardGoldBase + rules.captureRewardGoldPerWave * Math.max(1, wave)) * Math.max(0, goldMul)));
}

/**
 * 推进据点分数：
 * - 仅玩家在圈内读条（captureSeconds 秒进度到 1 占领）；双方同在时按 contestPause 冻结或按 enemyReverseRate 反向削减；
 * - 仅敌人在圈内按 enemyReverseRate 反向削减；无人时经过 decayGraceSeconds 宽限后按 decayRate 每秒回落；
 * - 持旗手在圈内额外按 bannermanReversePerSec 反向削减；
 * - 占领后每据点每秒 +scorePerSecond，双阵再乘 doubleZoneBonus；双阵期间攻击加成由 doubleActive 暴露；
 * - 达到 targetScore 立即获胜；时限归零未达标时，仅当剩余分差（targetScore − score）不超过 overtimeTriggerGap
 *   且 overtimeEnabled 才进入加时（分差过大直接判负 reason 'gap'），加时内先达标或分高者胜。
 */
export function tickCaptureScore(state: CaptureScoreState, dt: number, input: CaptureTickInput): CaptureScoreEvent[] {
  const events: CaptureScoreEvent[] = [];
  if (state.finished) return events;
  const rules = input.rules;
  const step = Math.max(0, dt);
  const captureSeconds = Math.max(0.5, input.captureSeconds ?? 12);
  state.elapsed += step;

  for (let index = 0; index < state.zones.length; index += 1) {
    const zone = state.zones[index];
    const occ = input.occupancy[index] ?? 'none';
    const bannerman = Boolean(input.bannermanInside[index]);
    zone.contested = occ === 'both';
    if (!zone.captured) {
      if (occ === 'player') {
        zone.graceT = 0;
        if (bannerman) {
          zone.progress = Math.max(0, zone.progress - rules.bannermanReversePerSec * step);
        } else {
          zone.progress = Math.min(1, zone.progress + step / captureSeconds);
        }
      } else if (occ === 'both') {
        zone.graceT = 0;
        if (!rules.contestPause) {
          zone.progress = Math.max(0, zone.progress - (rules.enemyReverseRate * step) / captureSeconds);
        }
        if (bannerman) zone.progress = Math.max(0, zone.progress - rules.bannermanReversePerSec * step);
      } else if (occ === 'enemy') {
        zone.graceT = 0;
        zone.progress = Math.max(0, zone.progress - (rules.enemyReverseRate * step) / captureSeconds);
        if (bannerman) zone.progress = Math.max(0, zone.progress - rules.bannermanReversePerSec * step);
      } else {
        if (zone.progress > 0) {
          zone.graceT += step;
          if (zone.graceT >= rules.decayGraceSeconds) {
            zone.progress = Math.max(0, zone.progress - (rules.decayRate * step) / captureSeconds);
          }
        }
        if (zone.progress <= 0) {
          zone.progress = 0;
          zone.graceT = 0;
        }
      }
      if (zone.progress >= 1 - 1e-9) {
        zone.progress = 1;
        zone.captured = true;
        zone.contested = false;
        zone.captureCount += 1;
        state.captures += 1;
        const reward = {
          gold: captureRewardGold(input.wave, rules, input.goldMul ?? 1),
          healPct: Math.max(0, rules.captureRewardHealPct),
          shockRadius: Math.max(0, rules.captureRewardShockRadius),
        };
        events.push({ type: 'captured', index, count: state.captures, reward });
      }
    }
  }

  const capturedCount = state.zones.filter((zone) => zone.captured).length;
  const doubleNow = capturedCount >= 2 && state.zones.length >= 2;
  if (doubleNow && !state.doubleActive) events.push({ type: 'double-start' });
  if (!doubleNow && state.doubleActive) events.push({ type: 'double-end' });
  state.doubleActive = doubleNow;

  if (state.captures > 0) {
    const rate = rules.scorePerSecond * capturedCount * (doubleNow ? Math.max(1, rules.doubleZoneBonus) : 1);
    state.score = roundTo(state.score + rate * step, 4);
  }
  if (state.score >= rules.targetScore) {
    state.score = Math.min(state.score, rules.targetScore);
    state.finished = 'win';
    events.push({ type: 'win', reason: state.overtime ? 'overtime' : 'score' });
    return events;
  }

  if (!state.overtime) {
    if (state.elapsed >= state.timeLimit) {
      const gap = rules.targetScore - state.score;
      if (!rules.overtimeEnabled) {
        state.finished = 'lose';
        events.push({ type: 'lose', reason: 'time' });
        return events;
      }
      // 只有剩余分差不大于 overtimeTriggerGap 时才给加时机会，避免几乎无望达标的对局被拖入加时。
      if (gap <= Math.max(0, rules.overtimeTriggerGap) + 1e-9) {
        state.overtime = true;
        state.overtimeLeft = Math.max(1, rules.overtimeSeconds);
        events.push({ type: 'overtime', seconds: state.overtimeLeft });
      } else {
        state.finished = 'lose';
        events.push({ type: 'lose', reason: 'gap' });
        return events;
      }
    }
  } else {
    state.overtimeLeft = Math.max(0, state.overtimeLeft - step);
    if (state.overtimeLeft <= 0) {
      state.finished = 'lose';
      events.push({ type: 'lose', reason: 'overtime' });
      return events;
    }
  }
  return events;
}

// 双阵期间的攻击加成比例（未双阵为 0）。
export function captureAttackBonusPct(state: CaptureScoreState, rules: CaptureScoreRules): number {
  return state.doubleActive ? Math.max(0, rules.zoneBuffPct) : 0;
}

// 判断第 captures 次占点后是否应让首领登场。
export function captureShouldSpawnBoss(captures: number, rules: CaptureScoreRules): boolean {
  return captures > 0 && captures >= Math.max(1, Math.round(rules.bossAtCaptures));
}

// ---------------------------------------------------------------------------
// 十、双王同场令牌（twinBoss）
// ---------------------------------------------------------------------------

/** 双王令牌状态：令牌持有者（0 主王 / 1 伙伴）、轮换倒计时与是否已预警。 */
export interface TwinTokenState {
  holder: 0 | 1;
  timer: number;
  warned: boolean;
}

// 创建令牌状态：开局由主王持有。
export function createTwinTokenState(rules: Pick<ModeRules, 'twinBoss'>): TwinTokenState {
  return { holder: 0, timer: Math.max(0.5, rules.twinBoss.tokenInterval), warned: false };
}

/**
 * 推进令牌轮换：轮换前 tokenWarnTime 秒发出一次预警，间隔到点后令牌交给另一位首领。
 * 返回本帧是否触发预警与是否发生轮换。
 */
export function twinTokenTick(state: TwinTokenState, dt: number, rules: Pick<ModeRules, 'twinBoss'>): { warning: boolean; rotate: boolean } {
  const tb = rules.twinBoss;
  const interval = Math.max(0.5, tb.tokenInterval);
  let remaining = Math.max(0, dt);
  let warning = false;
  let rotate = false;
  while (remaining > 0) {
    const untilWarn = state.timer - Math.max(0, tb.tokenWarnTime);
    if (!state.warned && untilWarn > 0 && remaining >= untilWarn) {
      remaining -= untilWarn;
      state.timer = Math.max(0, tb.tokenWarnTime);
      state.warned = true;
      warning = true;
      continue;
    }
    if (remaining >= state.timer) {
      remaining -= state.timer;
      state.holder = state.holder === 0 ? 1 : 0;
      state.timer = interval;
      state.warned = false;
      rotate = true;
      continue;
    }
    state.timer -= remaining;
    remaining = 0;
    if (!state.warned && state.timer <= Math.max(0, tb.tokenWarnTime)) {
      state.warned = true;
      warning = true;
    }
  }
  return { warning, rotate };
}

// 返回第 index 场双王组合，超出 encounters 上限时钳制到最后一组。
export function twinEncounterAt(index: number, rules: Pick<ModeRules, 'twinBoss'>): TwinBossEncounterDef {
  const limit = clampNum(Math.round(rules.twinBoss.encounters), 1, TWIN_BOSS_ENCOUNTERS.length);
  const safe = clampNum(Math.floor(index), 0, limit - 1);
  return TWIN_BOSS_ENCOUNTERS[safe];
}

// 伙伴首领的生命系数与伤害系数。
export function twinPartnerStats(rules: Pick<ModeRules, 'twinBoss'>): { hpMul: number; dmgMul: number } {
  return { hpMul: clampNum(rules.twinBoss.partnerHpMul, 0.05, 2), dmgMul: clampNum(rules.twinBoss.partnerDmgMul, 0.05, 2) };
}

// 一位首领倒下后，存活者的狂暴回血比例与攻速加成。
export function twinEnrageBonus(rules: Pick<ModeRules, 'twinBoss'>): { healPct: number; haste: number } {
  return { healPct: Math.max(0, rules.twinBoss.enrageHealPct), haste: Math.max(0, rules.twinBoss.enrageHaste) };
}

// 将两位首领的间距限制在 maxSeparation 内：超出时把两位各拉回一半距离。
export function twinClampSeparation(ax: number, ay: number, bx: number, by: number, maxSeparation: number): { ax: number; ay: number; bx: number; by: number } {
  const limit = Math.max(1, maxSeparation);
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy);
  if (d <= limit || d <= 0) return { ax, ay, bx, by };
  const push = (d - limit) / 2;
  const nx = dx / d;
  const ny = dy / d;
  return { ax: ax + nx * push, ay: ay + ny * push, bx: bx - nx * push, by: by - ny * push };
}

// ---------------------------------------------------------------------------
// 十一、连战祝福（bossRush）
// ---------------------------------------------------------------------------

// 从 6 种连战祝福中不重复抽取 count 张候选。
export function rollBossRushBlessings(rng: Rng, count: number): BossRushBlessingDef[] {
  const want = clampNum(Math.round(count), 1, BOSS_RUSH_BLESSINGS.length);
  return rng.shuffle(BOSS_RUSH_BLESSINGS).slice(0, want);
}

// 按已选层数汇总全部连战祝福效果（加算叠加）。
export function sumBossRushBlessings(counts: Record<string, number>): Required<BossRushBlessingEffect> {
  const total: Required<BossRushBlessingEffect> = {
    healPct: 0,
    attackMult: 0,
    attackSpeedAdd: 0,
    damageTakenReduce: 0,
    critAdd: 0,
    skillPowerMult: 0,
    cooldownReduce: 0,
  };
  for (const blessing of BOSS_RUSH_BLESSINGS) {
    const stacks = Math.max(0, Math.floor(counts[blessing.id] ?? 0));
    if (stacks <= 0) continue;
    const effect = blessing.effect;
    total.healPct += (effect.healPct ?? 0) * stacks;
    total.attackMult += (effect.attackMult ?? 0) * stacks;
    total.attackSpeedAdd += (effect.attackSpeedAdd ?? 0) * stacks;
    total.damageTakenReduce += (effect.damageTakenReduce ?? 0) * stacks;
    total.critAdd += (effect.critAdd ?? 0) * stacks;
    total.skillPowerMult += (effect.skillPowerMult ?? 0) * stacks;
    total.cooldownReduce += (effect.cooldownReduce ?? 0) * stacks;
  }
  return total;
}

// 选取一张连战祝福后的即时回血量（其余效果由属性结算读取）。
export function bossRushBlessingHeal(maxHp: number, blessing: BossRushBlessingDef): number {
  const pct = blessing.effect.healPct ?? 0;
  return Math.max(0, Math.round(Math.max(0, maxHp) * pct));
}

// 连战模式阶段 2 的攻速加成（每帧额外推进冷却的比例）与移速漂移比例。
export function bossRushPhase2Bonus(rules: Pick<ModeRules, 'bossRush'>, phase: number): { haste: number; move: number } {
  // 仅在连战规则组启用且开启阶段 2 开关时提供加成，避免其他玩法或关闭开关后首领阶段 2 仍套用。
  if (phase < 2 || !rules.bossRush.enabled || !rules.bossRush.phase2Enabled) return { haste: 0, move: 0 };
  return { haste: Math.max(0, rules.bossRush.phase2Haste), move: Math.max(0, rules.bossRush.phase2Move) };
}

// 判断首领阶段 2 是否应在本帧触发（规则组开启且阶段仍为 1 且生命比例不高于 phase2AtPct）。
export function bossRushShouldEnterPhase2(hpRatio: number, phase: number, rules: BossRushRules): boolean {
  return rules.enabled && rules.phase2Enabled && phase < 2 && hpRatio <= rules.phase2AtPct;
}
