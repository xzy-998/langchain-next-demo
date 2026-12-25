import type { CombatStyle, GameplayMode, ModeRules, TowerKindMode } from './types.ts';

export interface CombatStyleDef {
  id: CombatStyle;
  name: string;
  glyph: string;
  accent: string;
  color: number;
  tagline: string;
  description: string;
}

// 主角战斗流派清单：编辑器、标题页与战斗逻辑共用同一套名称与说明。
export const COMBAT_STYLES: CombatStyleDef[] = [
  {
    id: 'ember',
    name: '烬刃',
    glyph: '烬',
    accent: '#ff9b4a',
    color: 0xff9b4a,
    tagline: '均衡近战，稳健推进',
    description: '标准三段挥砍、环形裂空斩与穿透焚天剑气，攻守均衡；每次升级三选一强化构筑。',
  },
  {
    id: 'frost',
    name: '霜刃',
    glyph: '霜',
    accent: '#8fdcff',
    color: 0x8fdcff,
    tagline: '寒霜减速，控场压制',
    description: '所有命中附带短暂霜冻减速，裂空斩与焚天剑气转为冰蓝色，适合风筝拉扯与守护核心。',
  },
  {
    id: 'storm',
    name: '雷刃',
    glyph: '雷',
    accent: '#ffe066',
    color: 0xffe066,
    tagline: '高频连击，闪电连锁',
    description: '普攻间隔短 12%，命中时弹射连锁闪电；焚天斩分裂为三道散射剑气，适合清群与首领速杀。',
  },
  {
    id: 'shadow',
    name: '影刃',
    glyph: '影',
    accent: '#c58bff',
    color: 0xc58bff,
    tagline: '疾影突进，背刺暴击',
    description: '普攻间隔短 8%，冲刺穿过敌人造成伤害并标记破绽，对被标记目标的攻击暴击率大幅提升，适合贴身游斗。',
  },
  {
    id: 'bow',
    name: '灵弓',
    glyph: '弓',
    accent: '#9be37a',
    color: 0x9be37a,
    tagline: '远程箭矢，风筝走位',
    description: '普攻改为自动瞄准最近敌人的远程灵箭，保持三段连射节奏；可穿透障碍边缘并安全风筝首领。',
  },
];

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
  {
    id: 'escort',
    name: '护送灵火',
    glyph: '护',
    accent: '#ffb35c',
    tagline: '护火前行，抵达终点',
    description: '敌人绕过主角直扑灵火：护送灵火沿路径抵达终点即获胜，灵火生命归零则失败。可配置护送时长、灵火生命、出怪间隔与每批出怪数量。',
    goal: '护送灵火抵达终点',
    highlights: ['灵火生命', '持续敌潮', '进度推进'],
  },
  {
    id: 'capture',
    name: '占领据点',
    glyph: '占',
    accent: '#b48cff',
    tagline: '立足阵眼，争夺据点',
    description: '在时限内站进据点读条占领：据点内有敌人时进度暂停，离开后进度缓慢回落。据点数、占领秒数、判定半径、总时限与出怪间隔均可配置。',
    goal: '在时限内占领全部据点',
    highlights: ['多据点', '争夺读条', '限时压力'],
  },
  {
    id: 'gate',
    name: '命运之门',
    glyph: '门',
    accent: '#d68cff',
    tagline: '清波选门，肉鸽构筑',
    description: '每清空一波便开启一组命运之门：恩赐、财富、复苏、武装、力量、生机与血誓诅咒任你挑选；选项数量与诅咒之门开关可配置。',
    goal: '清空波次并做出抉择',
    highlights: ['选门构筑', '血誓诅咒', '恩赐翻倍'],
  },
  {
    id: 'challenge',
    name: '挑战模式',
    glyph: '挑',
    accent: '#ff6b8a',
    tagline: '限时通关，冲击最高评级',
    description: '在倒计时内清空全部波次即可通关，倒计时归零即失败；可附加最多四条挑战词缀调整难度，通关时按剩余时间评定 S / A / B / C 评级，并留档最高评级与最快通关用时。',
    goal: '在时限内通关并冲击最高评级',
    highlights: ['限时通关', 'S/A/B/C 评级', '挑战词缀', '最快通关留档'],
  },
  {
    id: 'endless',
    name: '无尽模式',
    glyph: '尽',
    accent: '#7fe3a8',
    tagline: '无限循环，逐轮强化',
    description: '波次按编排循环往复、永不终结：每完成一轮循环，敌人数量、精英与轮换首领都会逐轮增强；角色倒下即结算本局，冲击更高波次纪录。',
    goal: '在无尽轮回中坚持更久',
    highlights: ['无限波次', '逐轮强化', '轮换首领', '波次纪录'],
  },
];

export const DEFAULT_MODE_RULES: ModeRules = {
  mode: 'standard',
  combatStyle: 'ember',
  obstacleCount: 3,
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
  altarEnabled: true,
  altarInterval: 4,
  eliteAffixEnabled: true,
  legendaryAffixEnabled: true,
  waveEventsEnabled: true,
  escortDuration: 75,
  escortFlameHp: 1000,
  escortSpawnInterval: 1.5,
  escortSpawnBatch: 3,
  captureZones: 2,
  captureSeconds: 12,
  captureRadius: 118,
  captureTimeLimit: 150,
  captureSpawnInterval: 1.6,
  gateChoices: 3,
  gateCurseEnabled: true,
  challengeSeconds: 240,
  challengeModifierIds: [],
  endlessExtraPerCycle: 2,
  endlessElitePerCycle: 1,
  endlessBossEnabled: true,
};

// 判断任意值是否为受支持的塔型分配模式。
export function isTowerKindMode(value: unknown): value is TowerKindMode {
  return value === 'cycle' || value === 'rapid' || value === 'cannon' || value === 'frost';
}

// 判断任意值是否为受支持的战斗流派编号。
export function isCombatStyle(value: unknown): value is CombatStyle {
  return (
    value === 'ember' ||
    value === 'frost' ||
    value === 'storm' ||
    value === 'shadow' ||
    value === 'bow'
  );
}

// 按编号查找战斗流派定义，未知编号回退到烬刃。
export function getCombatStyle(value: unknown): CombatStyleDef {
  return COMBAT_STYLES.find((style) => style.id === value) ?? COMBAT_STYLES[0];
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
