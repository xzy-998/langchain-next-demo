import type { GameConfig } from './types.ts';
import {
  BOSS_BEHAVIOR_LABELS,
  BOSS_KINDS,
  ENEMY_BEHAVIOR_LABELS,
  ENEMY_TYPES,
} from './schema.ts';
import { ELITE_AFFIXES, ITEM_SETS, LEGENDARY_AFFIXES } from './affixes.ts';
import { GAMEPLAY_MODES } from './modes.ts';

// 本地图鉴与成就进度存储键。
export const META_PROGRESS_KEY = 'ember-rift-meta-progress-v1';

// 跨对局持久化的图鉴与成就数据。
export interface MetaProgress {
  achievements: string[];
  enemyKills: Record<string, number>;
  bossKills: Record<string, number>;
  altarsTaken: number;
  dailyClears: number;
  legendFound: number;
  runs: number;
  victories: number;
  totalKills: number;
  maxCombo: number;
  maxSetPieces: number;
  modesPlayed: string[];
  /** 无尽模式历史最高到达波次。 */
  endlessBestWave: number;
  /** 挑战模式历史最高评级（0–4）。 */
  challengeBestRank: number;
  /** 历史最高余烬印记等级（0–10）。 */
  emberMarkBest: number;
  /** 在余烬援助生效时通关的次数。 */
  assistClears: number;
}

// 创建一份空的图鉴与成就进度。
export function emptyMetaProgress(): MetaProgress {
  return {
    achievements: [],
    enemyKills: {},
    bossKills: {},
    altarsTaken: 0,
    dailyClears: 0,
    legendFound: 0,
    runs: 0,
    victories: 0,
    totalKills: 0,
    maxCombo: 0,
    maxSetPieces: 0,
    modesPlayed: [],
    endlessBestWave: 0,
    challengeBestRank: 0,
    emberMarkBest: 0,
    assistClears: 0,
  };
}

type UnknownRecord = Record<string, unknown>;

// 读取非负整数计数。
function readCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

// 读取字符串计数字典，只保留非负整数项。
function readCountMap(value: unknown): Record<string, number> {
  const map: Record<string, number> = {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return map;
  for (const [key, raw] of Object.entries(value as UnknownRecord)) {
    const count = readCount(raw);
    if (count > 0) map[key] = count;
  }
  return map;
}

// 归一化任意来源的图鉴与成就进度，缺失或非法字段回退为空进度。
export function normalizeMetaProgress(raw: unknown): MetaProgress {
  const base = emptyMetaProgress();
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return base;
  const source = raw as UnknownRecord;
  if (Array.isArray(source.achievements)) {
    base.achievements = Array.from(
      new Set(source.achievements.filter((item): item is string => typeof item === 'string')),
    ).slice(0, 64);
  }
  base.enemyKills = readCountMap(source.enemyKills);
  base.bossKills = readCountMap(source.bossKills);
  base.altarsTaken = readCount(source.altarsTaken);
  base.dailyClears = readCount(source.dailyClears);
  base.legendFound = readCount(source.legendFound);
  base.runs = readCount(source.runs);
  base.victories = readCount(source.victories);
  base.totalKills = readCount(source.totalKills);
  base.maxCombo = readCount(source.maxCombo);
  base.maxSetPieces = readCount(source.maxSetPieces);
  base.endlessBestWave = readCount(source.endlessBestWave);
  base.challengeBestRank = Math.min(4, readCount(source.challengeBestRank));
  base.emberMarkBest = Math.min(10, readCount(source.emberMarkBest));
  base.assistClears = readCount(source.assistClears);
  if (Array.isArray(source.modesPlayed)) {
    base.modesPlayed = Array.from(
      new Set(source.modesPlayed.filter((item): item is string => typeof item === 'string')),
    ).slice(0, 32);
  }
  return base;
}

// 成就定义：图鉴页与达成播报共用。
export interface AchievementDef {
  id: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_blood', name: '初战告捷', glyph: '初', color: 0xedbf70, desc: '完成任意一局征战。' },
  { id: 'first_victory', name: '裂隙封印者', glyph: '封', color: 0xffd166, desc: '首次通关任意玩法。' },
  { id: 'slayer_100', name: '百人斩', glyph: '百', color: 0xff8a5c, desc: '累计击杀 100 个敌人。' },
  { id: 'slayer_1000', name: '千军辟易', glyph: '千', color: 0xff5c5c, desc: '累计击杀 1000 个敌人。' },
  { id: 'boss_hunter', name: '屠王之人', glyph: '王', color: 0xff7a44, desc: '击败 4 种不同的首领。' },
  { id: 'combo_30', name: '连杀之刃', glyph: '连', color: 0xffe066, desc: '单局达成 30 连杀。' },
  { id: 'set_attuned', name: '套装共鸣', glyph: '套', color: 0xc58bff, desc: '同时装备 3 件同套装装备。' },
  { id: 'legend_keeper', name: '传说持有者', glyph: '传', color: 0xffb347, desc: '获得一件传说品质装备。' },
  { id: 'altar_walker', name: '祭坛行者', glyph: '祭', color: 0xff9b4a, desc: '累计做出 5 次祭坛抉择。' },
  { id: 'daily_runner', name: '每日行者', glyph: '日', color: 0x8fdcff, desc: '通关一次每日挑战。' },
  { id: 'mode_explorer', name: '多面旅者', glyph: '旅', color: 0x62d8c8, desc: '体验 4 种不同的玩法类型。' },
  { id: 'codex_scholar', name: '图鉴学者', glyph: '鉴', color: 0x9be37a, desc: '击败全部种类的普通怪物。' },
  { id: 'endless_walker', name: '无尽行者', glyph: '尽', color: 0x7fe3a8, desc: '在无尽模式中坚持到第 15 波。' },
  { id: 'challenge_master', name: '挑战宗师', glyph: '挑', color: 0xff6b8a, desc: '在挑战模式中取得 S 级评级。' },
  { id: 'assist_rise', name: '绝境余烬', glyph: '援', color: 0x7fe3a8, desc: '在余烬援助生效时通关任意玩法。' },
  { id: 'mark_tempered', name: '印记淬炼', glyph: '印', color: 0xffb347, desc: '将任意作品的余烬印记提升到 Lv.3。' },
  { id: 'mark_overlord', name: '十重余烬', glyph: '轮', color: 0xff6b8a, desc: '将任意作品的余烬印记提升到 Lv.10。' },
];

// 按编号查找成就定义。
export function getAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((item) => item.id === id);
}

// 根据当前进度返回所有已满足条件的成就编号，调用方负责与已解锁列表比对。
export function evaluateAchievements(progress: MetaProgress): string[] {
  const satisfied: string[] = [];
  const bossKindsCleared = BOSS_KINDS.filter((kind) => (progress.bossKills[kind] ?? 0) > 0).length;
  const enemyKindsCleared = ENEMY_TYPES.filter((type) => (progress.enemyKills[type] ?? 0) > 0).length;
  const distinctModes = new Set(progress.modesPlayed).size;
  if (progress.runs >= 1) satisfied.push('first_blood');
  if (progress.victories >= 1) satisfied.push('first_victory');
  if (progress.totalKills >= 100) satisfied.push('slayer_100');
  if (progress.totalKills >= 1000) satisfied.push('slayer_1000');
  if (bossKindsCleared >= 4) satisfied.push('boss_hunter');
  if (progress.maxCombo >= 30) satisfied.push('combo_30');
  if (progress.maxSetPieces >= 3) satisfied.push('set_attuned');
  if (progress.legendFound >= 1) satisfied.push('legend_keeper');
  if (progress.altarsTaken >= 5) satisfied.push('altar_walker');
  if (progress.dailyClears >= 1) satisfied.push('daily_runner');
  if (distinctModes >= 4) satisfied.push('mode_explorer');
  if (enemyKindsCleared >= ENEMY_TYPES.length && ENEMY_TYPES.length > 0) satisfied.push('codex_scholar');
  if (progress.endlessBestWave >= 15) satisfied.push('endless_walker');
  if (progress.challengeBestRank >= 4) satisfied.push('challenge_master');
  if (progress.assistClears >= 1) satisfied.push('assist_rise');
  if (progress.emberMarkBest >= 3) satisfied.push('mark_tempered');
  if (progress.emberMarkBest >= 10) satisfied.push('mark_overlord');
  return satisfied;
}

// 图鉴分页编号与标签。
export type CodexTab = 'enemy' | 'boss' | 'boon' | 'gear' | 'achievement';

export interface CodexTabDef {
  id: CodexTab;
  label: string;
  glyph: string;
}

export const CODEX_TABS: CodexTabDef[] = [
  { id: 'enemy', label: '怪物', glyph: '怪' },
  { id: 'boss', label: '首领', glyph: '王' },
  { id: 'boon', label: '恩赐', glyph: '恩' },
  { id: 'gear', label: '装备', glyph: '装' },
  { id: 'achievement', label: '成就', glyph: '成' },
];

// 图鉴卡片视图模型：界面层只负责按卡片字段绘制。
export interface CodexCard {
  key: string;
  glyph: string;
  color: number;
  title: string;
  subtitle: string;
  body: string;
  footer: string;
  locked: boolean;
}

// 图鉴整页视图模型。
export interface CodexView {
  tab: CodexTab;
  tabs: CodexTabDef[];
  title: string;
  subtitle: string;
  cards: CodexCard[];
  columns: number;
}

// 把较长的文本截断到指定长度，超出部分以省略号收尾。
function clipText(text: string, maxLength: number): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLength) return compact;
  return `${compact.slice(0, maxLength - 1)}…`;
}

// 判断指定图鉴分页编号是否有效。
export function isCodexTab(value: unknown): value is CodexTab {
  return typeof value === 'string' && CODEX_TABS.some((tab) => tab.id === value);
}

// 根据分页、配置与进度构建图鉴视图模型。
export function buildCodexView(tab: CodexTab, config: GameConfig, progress: MetaProgress): CodexView {
  const unlocked = new Set(progress.achievements);
  let title = '';
  let subtitle = '';
  let cards: CodexCard[] = [];
  let columns = 4;
  if (tab === 'enemy') {
    columns = 3;
    title = '怪物图鉴';
    const cleared = ENEMY_TYPES.filter((type) => (progress.enemyKills[type] ?? 0) > 0).length;
    subtitle = `已遭遇 ${cleared} / ${ENEMY_TYPES.length} 类怪物 · 击败后解锁背景故事`;
    cards = ENEMY_TYPES.map((type) => {
      const def = config.enemies[type];
      const kills = progress.enemyKills[type] ?? 0;
      const locked = kills <= 0;
      return {
        key: `enemy-${type}`,
        glyph: def.name.slice(0, 1),
        color: def.color,
        title: def.name,
        subtitle: ENEMY_BEHAVIOR_LABELS[type],
        body: locked ? '尚未遭遇 · 击败后解锁图鉴故事。' : clipText(def.lore || '它的故事仍藏在裂隙深处。', 110),
        footer: locked ? '未解锁' : `已击杀 ${kills}`,
        locked,
      };
    });
  } else if (tab === 'boss') {
    columns = 3;
    title = '首领图鉴';
    const cleared = BOSS_KINDS.filter((kind) => (progress.bossKills[kind] ?? 0) > 0).length;
    subtitle = `已讨伐 ${cleared} / ${BOSS_KINDS.length} 位首领 · 击败后解锁背景故事与登场台词`;
    cards = BOSS_KINDS.map((kind) => {
      const def = config.bosses[kind];
      const kills = progress.bossKills[kind] ?? 0;
      const locked = kills <= 0;
      const story = def.entrance ? `${def.lore} ${def.entrance}` : def.lore;
      return {
        key: `boss-${kind}`,
        glyph: def.name.slice(0, 1),
        color: def.accent,
        title: def.name,
        subtitle: `${def.title} · ${BOSS_BEHAVIOR_LABELS[kind]}`,
        body: locked ? '尚未讨伐 · 击败后解锁首领故事。' : clipText(story || '它的名讳仍在深渊中回荡。', 120),
        footer: locked ? '未解锁' : `已讨伐 ${kills}`,
        locked,
      };
    });
  } else if (tab === 'boon') {
    columns = 4;
    title = '恩赐图鉴';
    subtitle = `当前作品恩赐池共 ${config.boons.length} 项 · 升级时随机三选一`;
    cards = config.boons.map((boon) => ({
      key: `boon-${boon.id}`,
      glyph: boon.glyph,
      color: boon.color,
      title: boon.name,
      subtitle: `最多叠加 ${boon.maxStacks} 层`,
      body: clipText(boon.desc, 80),
      footer: boon.flavor ? `“${clipText(boon.flavor, 40)}”` : '',
      locked: false,
    }));
  } else if (tab === 'gear') {
    columns = 4;
    title = '装备图鉴';
    subtitle = '传奇词缀、三档套装效果与精英词缀 · 史诗以上装备可携带';
    cards = [
      ...LEGENDARY_AFFIXES.map((affix) => ({
        key: `affix-${affix.id}`,
        glyph: affix.glyph,
        color: affix.color,
        title: affix.name,
        subtitle: '传奇词缀',
        body: clipText(affix.desc, 80),
        footer: '',
        locked: false,
      })),
      ...ITEM_SETS.map((set) => ({
        key: `set-${set.id}`,
        glyph: set.glyph,
        color: set.color,
        title: set.name,
        subtitle: '套装 · 2 / 3 / 5 件三档效果',
        body: clipText(
          set.tiers.map((tier) => `${tier.pieces}件${tier.name}：${tier.desc}`).join(' '),
          160,
        ),
        footer: '同套装装备逐档激活',
        locked: false,
      })),
      ...ELITE_AFFIXES.map((affix) => ({
        key: `elite-${affix.id}`,
        glyph: affix.glyph,
        color: affix.color,
        title: `${affix.name}（精英词缀）`,
        subtitle: '精英怪物随机携带',
        body: clipText(affix.desc, 80),
        footer: '',
        locked: false,
      })),
    ];
  } else {
    columns = 4;
    title = '成就列表';
    const done = ACHIEVEMENTS.filter((item) => unlocked.has(item.id)).length;
    subtitle = `已达成 ${done} / ${ACHIEVEMENTS.length} 项成就 · 进度保存在本地`;
    cards = ACHIEVEMENTS.map((achievement) => {
      const achieved = unlocked.has(achievement.id);
      return {
        key: `ach-${achievement.id}`,
        glyph: achievement.glyph,
        color: achievement.color,
        title: achievement.name,
        subtitle: achieved ? '已达成' : '未达成',
        body: clipText(achievement.desc, 80),
        footer: achieved ? '已解锁' : '继续征战解锁',
        locked: !achieved,
      };
    });
  }
  return { tab, tabs: CODEX_TABS, title, subtitle, cards, columns };
}

// 统计当前可体验的玩法数量，供成就描述与标题页展示复用。
export function totalPlayableModes(): number {
  return GAMEPLAY_MODES.length;
}
