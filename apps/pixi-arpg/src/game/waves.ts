import type { BossKind, EnemyType, GameConfig, SpawnType } from './types.ts';
import { bossKindFromSpawn } from './schema.ts';

export interface SpawnEntry {
  type: SpawnType;
  elite: boolean;
  at: number;
}

// 判断生成项是否为首领，并返回对应的首领类型。
export function bossKindOf(type: SpawnType): BossKind | null {
  return bossKindFromSpawn(type);
}

// 构建指定波次的完整出怪时间表，按配置展开每个出怪组。
export function buildWave(config: GameConfig, wave: number): SpawnEntry[] {
  const def = config.waves[Math.max(0, Math.min(config.waves.length - 1, wave - 1))];
  if (!def) return [];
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
  const def = config.waves[Math.max(0, Math.min(config.waves.length - 1, wave - 1))];
  return def ? def.theme : `第 ${wave} 波`;
}

// 判断指定波次是否包含首领战。
export function isBossWave(config: GameConfig, wave: number): boolean {
  return waveBossKind(config, wave) !== null;
}

// 返回指定波次的首领种类，用于波次播报与界面标记。
export function waveBossKind(config: GameConfig, wave: number): BossKind | null {
  const def = config.waves[wave - 1];
  if (!def) return null;
  for (const entry of def.entries) {
    const kind = bossKindFromSpawn(entry.type);
    if (kind) return kind;
  }
  return null;
}

// 统计波次计划出怪总数，用于编辑器展示编排规模。
export function countWaveEntries(config: GameConfig, wave: number): number {
  const def = config.waves[wave - 1];
  if (!def) return 0;
  let total = 0;
  for (const entry of def.entries) {
    total += bossKindFromSpawn(entry.type) ? 1 : Math.max(1, Math.floor(entry.count));
  }
  return total;
}
