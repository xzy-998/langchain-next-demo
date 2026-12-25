import type { BossKind, EnemyType, GameConfig, SpawnType, WaveDef, WaveEntry } from './types.ts';
import { bossKindFromSpawn } from './schema.ts';

export interface SpawnEntry {
  type: SpawnType;
  elite: boolean;
  at: number;
}

export interface EndlessWaveMeta {
  /** 当前波次在单轮编排中的下标（从 0 开始）。 */
  index: number;
  /** 当前波次所属的循环轮次（从 1 开始）。 */
  cycle: number;
  /** 单轮编排的总波数。 */
  total: number;
}

// 无尽模式轮换首领的出场顺序：每轮末波按序追加一位首领。
export const ENDLESS_BOSS_ORDER: BossKind[] = ['golem', 'warden', 'matriarch', 'overlord', 'mirage', 'arbiter'];

// 解析无尽模式指定波次对应的单轮下标与循环轮次，非无尽模式同样返回其编排位置。
export function endlessWaveMeta(config: GameConfig, wave: number): EndlessWaveMeta {
  const total = Math.max(1, config.waves.length);
  const safeWave = Math.max(1, Math.floor(wave));
  return { index: (safeWave - 1) % total, cycle: Math.floor((safeWave - 1) / total) + 1, total };
}

// 收集作品中出现的普通怪物类型池，供无尽轮次追加精英时稳定轮换抽取。
function collectRegularTypes(config: GameConfig): EnemyType[] {
  const seen = new Set<EnemyType>();
  const list: EnemyType[] = [];
  for (const wave of config.waves) {
    for (const entry of wave.entries) {
      if (bossKindFromSpawn(entry.type) !== null) continue;
      const type = entry.type as EnemyType;
      if (!seen.has(type)) {
        seen.add(type);
        list.push(type);
      }
    }
  }
  return list.length > 0 ? list : ['crawler', 'archer', 'brute'];
}

// 剥离波次主题前导的「第 N 波 · 」重复波次前缀，兼容旧版新增或复制、移动后编号失配的默认主题。
function cleanWaveTheme(theme: string): string {
  const matched = /^第\s*\d+\s*波\s*·\s*(.+)$/.exec(theme);
  return matched ? matched[1].trim() || theme : theme;
}

// 解析指定波次实际使用的波次定义：无尽模式按作品编排循环并逐轮强化，其余玩法超出范围时复用最后一波。
export function resolveWaveDef(config: GameConfig, wave: number): WaveDef {
  if (config.waves.length === 0) return { theme: `第 ${wave} 波`, entries: [] };
  const safeWave = Math.max(1, Math.floor(wave));
  if (config.rules.mode !== 'endless') {
    const clamped = Math.max(0, Math.min(config.waves.length - 1, safeWave - 1));
    const base = config.waves[clamped];
    const cleaned = cleanWaveTheme(base.theme);
    // 主题含重复波次前缀时返回剔除前缀的副本，其余情况直接复用原对象以保持引用稳定。
    return cleaned === base.theme ? base : { ...base, theme: cleaned };
  }
  const meta = endlessWaveMeta(config, safeWave);
  const base = config.waves[meta.index];
  const rules = config.rules;
  const cycleEnd = meta.index === meta.total - 1;
  const baseHasBoss = base.entries.some((entry) => bossKindFromSpawn(entry.type) !== null);
  const baseTheme = cleanWaveTheme(base.theme);
  // 轮换首领：末波追加当轮首领；编排末波已有首领时从第 2 轮起同场追加。
  const appendBoss = cycleEnd && rules.endlessBossEnabled && (meta.cycle >= 2 || !baseHasBoss);
  if (meta.cycle <= 1 && !appendBoss) {
    return baseTheme === base.theme ? base : { ...base, theme: baseTheme };
  }

  const entries: WaveEntry[] = [];
  let lastAt = 0;
  const extraPerCycle = Math.max(0, Math.round(rules.endlessExtraPerCycle));
  const elitePerCycle = Math.max(0, Math.round(rules.endlessElitePerCycle));
  const extraEnemies = Math.min(18, extraPerCycle * (meta.cycle - 1));
  for (const entry of base.entries) {
    const isBoss = bossKindFromSpawn(entry.type) !== null;
    // 普通出怪组才按轮次追加数量；首领组与编排中的精英组保持原数量，精英总量由逐轮追加精英控制。
    if (isBoss || entry.elite || extraEnemies <= 0) {
      entries.push({ ...entry });
      if (!isBoss) lastAt = Math.max(lastAt, entry.at + Math.max(0, Math.floor(entry.count) - 1) * Math.max(0, entry.spacing));
    } else {
      const count = Math.min(60, Math.max(1, Math.floor(entry.count)) + extraEnemies);
      // 出怪间隔按轮次收紧但不低于 0.2 秒，且不会把作者设置的更短间隔反向拉长。
      const tightened = entry.spacing * (1 - Math.min(0.35, (meta.cycle - 1) * 0.04));
      const spacing = Math.min(entry.spacing, Math.max(0.2, tightened));
      entries.push({ ...entry, count, spacing });
      lastAt = Math.max(lastAt, entry.at + Math.max(0, count - 1) * spacing);
    }
    lastAt = Math.max(lastAt, entry.at);
  }
  // 逐轮追加精英：类型从普通怪物池中按轮次稳定轮换，保证同一波次结果可复现。
  const pool = collectRegularTypes(config);
  const extraElites = Math.min(8, elitePerCycle * (meta.cycle - 1));
  for (let index = 0; index < extraElites; index += 1) {
    const type = pool[(meta.cycle + index * 2) % pool.length];
    const at = 1 + index * 0.7;
    entries.push({ type, count: 1, at, spacing: 0.4, elite: true });
    lastAt = Math.max(lastAt, at);
  }
  if (appendBoss) {
    const bossKind = ENDLESS_BOSS_ORDER[(meta.cycle - 1) % ENDLESS_BOSS_ORDER.length];
    const at = Math.max(2.2, lastAt + 1.2);
    entries.push({ type: `boss-${bossKind}` as SpawnType, count: 1, at, spacing: 0, elite: false });
  }
  const resolved: WaveDef = {
    theme: meta.cycle > 1 ? `${baseTheme} · 第 ${meta.cycle} 轮` : baseTheme,
    entries,
  };
  if (base.event) resolved.event = base.event;
  if (base.narrator) resolved.narrator = base.narrator;
  return resolved;
}

// 判断生成项是否为首领，并返回对应的首领类型。
export function bossKindOf(type: SpawnType): BossKind | null {
  return bossKindFromSpawn(type);
}

// 构建指定波次的完整出怪时间表，按解析后的波次定义展开每个出怪组。
export function buildWave(config: GameConfig, wave: number): SpawnEntry[] {
  const def = resolveWaveDef(config, wave);
  const list: SpawnEntry[] = [];
  for (const entry of def.entries) {
    const bossKind = bossKindFromSpawn(entry.type);
    if (bossKind) {
      list.push({ type: entry.type, elite: false, at: Math.max(0, entry.at) });
      continue;
    }
    const count = Math.max(1, Math.floor(entry.count));
    for (let index = 0; index < count; index += 1) {
      list.push({
        type: entry.type as EnemyType,
        elite: Boolean(entry.elite),
        at: Math.max(0, entry.at) + index * Math.max(0.05, entry.spacing),
      });
    }
  }
  return list.sort((a, b) => a.at - b.at);
}

// 返回波次主题文案，超出配置范围时使用回退标题。
export function waveTheme(config: GameConfig, wave: number): string {
  if (config.waves.length === 0) return `第 ${wave} 波`;
  return resolveWaveDef(config, wave).theme;
}

// 判断指定波次是否包含首领战。
export function isBossWave(config: GameConfig, wave: number): boolean {
  return waveBossKind(config, wave) !== null;
}

// 返回指定波次的首领种类，用于波次播报与界面标记。
export function waveBossKind(config: GameConfig, wave: number): BossKind | null {
  if (config.waves.length === 0) return null;
  const def = resolveWaveDef(config, wave);
  for (const entry of def.entries) {
    const kind = bossKindFromSpawn(entry.type);
    if (kind) return kind;
  }
  return null;
}

// 统计波次计划出怪总数，用于编辑器展示编排规模。
export function countWaveEntries(config: GameConfig, wave: number): number {
  if (config.waves.length === 0) return 0;
  const def = resolveWaveDef(config, wave);
  let total = 0;
  for (const entry of def.entries) {
    total += bossKindFromSpawn(entry.type) ? 1 : Math.max(1, Math.floor(entry.count));
  }
  return total;
}
