import type { GameplayMode, ModeRules, TowerKindMode } from './types.ts';

export interface GameplayModeDef {
  id: GameplayMode;
  name: string;
  glyph: string;
  accent: string;
  tagline: string;
  description: string;
  goal: string;
  highlights: string[];
}

// 创作器支持的玩法类型清单，供工坊模板、新建向导与编辑器规则面板共同使用。
export const GAMEPLAY_MODES: GameplayModeDef[] = [
  {
    id: 'standard',
    name: '波次远征',
    glyph: '征',
    accent: '#edbf70',
    tagline: '逐波清怪，最终首领收尾',
    description: '经典波次推进：按编排逐波清怪，击败最终波首领即可通关；每 15 次击杀发放连杀赏金。波次、首领与恩赐全部可自由配置。',
    goal: '清空全部波次',
    highlights: ['自由波次', '首领编排', '连杀赏金'],
  },
  {
    id: 'bossrush',
    name: '首领连战',
    glyph: '王',
    accent: '#ff8a5c',
    tagline: '连续首领试炼，击杀回血',
    description: '以首领战为核心的速战规则：每一波都由首领坐镇（波次不匹配时可一键生成），击败首领按设定比例回复生命并必得随机连战祝福，连胜次数实时记录。',
    goal: '击败所有首领',
    highlights: ['连战祝福', '击杀回血', '高掉率'],
  },
  {
    id: 'defense',
    name: '守护核心',
    glyph: '核',
    accent: '#62d8c8',
    tagline: '塔防式核心守卫',
    description: '中央核心需要你亲自守护：敌人绕过主角直扑核心，三系防御塔自动协防（塔型分配与布置半径可配置）；清波与击杀首领可修复核心。',
    goal: '守住核心并清空波次',
    highlights: ['三系炮塔', '核心修复', '敌人直扑核心'],
  },
  {
    id: 'survival',
    name: '限时生存',
    glyph: '弹',
    accent: '#8fc9ff',
    tagline: '倒计时与密集弹幕',
    description: '在限定时间内顶住递增敌潮与交替弹幕；空投补给间隔、血包数量、精英潮进度与同屏上限均可配置，撑到倒计时归零即可获胜。',
    goal: '坚持到倒计时结束',
    highlights: ['空投补给', '双弹幕', '精英潮'],
  },
  {
    id: 'bounty',
    name: '悬赏猎杀',
    glyph: '赏',
    accent: '#e8c35a',
    tagline: '限时契约连战',
    description: '按契约逐一猎杀精英悬赏目标，迅捷、铁壁、狂怒、重金词缀的启用数量与强度可配置；完成每份契约都掉落金币与高稀有装备，全清即通关。',
    goal: '完成全部悬赏契约',
    highlights: ['契约词缀', '精英目标', '装备奖励'],
  },
];

export const DEFAULT_MODE_RULES: ModeRules = {
  mode: 'standard',
  coreHp: 1200,
  coreRegen: 0,
  towerCount: 2,
  towerDamage: 30,
  towerInterval: 0.9,
  towerRange: 340,
  towerRadius: 168,
  towerKindMode: 'cycle',
  survivalSeconds: 75,
  survivalInterval: 1.15,
  survivalBatch: 3,
  survivalEnemyCap: 36,
  survivalSupplyInterval: 15,
  survivalSupplyPacks: 3,
  survivalSupplyHealPct: 0.1,
  survivalEliteAtPct: 0.45,
  bountyContracts: 4,
  bountyTargets: 3,
  bountySeconds: 45,
  bountyModifierCount: 4,
  bountyModifierStrength: 1,
  bossRushHealPct: 0.3,
  killStreakStep: 15,
  killStreakReward: 12,
  killStreakEnabled: true,
  towerKindsEnabled: true,
  coreRepairEnabled: true,
  survivalSupplyEnabled: true,
  survivalEliteSurgeEnabled: true,
  survivalBarrageEnabled: true,
  bountyModifierEnabled: true,
  bountyLootEnabled: true,
  bossRushBlessingEnabled: true,
};

// 判断任意值是否为受支持的塔型分配模式。
export function isTowerKindMode(value: unknown): value is TowerKindMode {
  return value === 'cycle' || value === 'rapid' || value === 'cannon' || value === 'frost';
}

// 判断任意值是否为受支持的玩法类型编号。
export function isGameplayMode(value: unknown): value is GameplayMode {
  return typeof value === 'string' && GAMEPLAY_MODES.some((mode) => mode.id === value);
}

// 按编号查找玩法定义，未知编号回退到波次远征。
export function getGameplayMode(mode: unknown): GameplayModeDef {
  return GAMEPLAY_MODES.find((item) => item.id === mode) ?? GAMEPLAY_MODES[0];
}

// 获取玩法类型的中文名称。
export function modeLabel(mode: unknown): string {
  return getGameplayMode(mode).name;
}
