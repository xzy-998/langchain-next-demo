import type {
  GameConfig,
  GameplayMode,
  ModeRules,
  RuleBoonKey,
  RuleGroupId,
  RuleGroups,
  SlotWeights,
} from './types.ts';
import { RULE_GROUP_IDS, cloneRuleGroups, DEFAULT_RULE_GROUPS } from './rule-groups.ts';
import { TWIN_BOSS_ENCOUNTERS } from './run-modifiers.ts';
import { eliteAffixEffectiveMax } from './affixes.ts';

/** 规则组元信息：驱动编辑器分组卡片、运行期门槛提示与测试遍历。 */
export interface RuleGroupMeta {
  id: RuleGroupId;
  name: string;
  desc: string;
  modes: GameplayMode[];
}

/** 规则字段元信息：默认值之外的名称、范围、枚举与校验方式统一在这一份表里维护。 */
export interface RuleFieldMeta {
  group: RuleGroupId;
  path: string;
  type: 'bool' | 'number' | 'percent' | 'select' | 'multiSelect' | 'list' | 'rareList' | 'weights4';
  label: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  advanced?: boolean;
  itemMin?: number;
  itemMax?: number;
  minItems?: number;
  maxItems?: number;
  exactLength?: number;
  ascending?: boolean;
  sum?: number;
}

/** 表单选项的简写形式：字符串数组自动生成同值选项。 */
function opts(list: string[]): Array<{ value: string; label: string }> {
  return list.map((value) => ({ value, label: value }));
}

const ALL_MODES: GameplayMode[] = [
  'standard', 'bossrush', 'defense', 'survival', 'bounty', 'escort',
  'capture', 'gate', 'challenge', 'endless', 'gamble', 'deck',
];
const BOSS_IDS = ['golem', 'warden', 'matriarch', 'overlord', 'mirage', 'arbiter', 'eliteking', 'houndmaster', 'dealerking', 'archivist', 'bellkeeper', 'spirelord', 'ramking'];
const CURSE_IDS = ['bloodmoon', 'gale', 'thinarmor', 'barren', 'twin', 'surge', 'drought', 'unlight'];

/** 18 个规则组的展示顺序、名称、说明与适用玩法。 */
export const RULE_GROUPS: RuleGroupMeta[] = [
  { id: 'pacing', name: '波次节奏', desc: '指数式生命/伤害成长、清波金币、喘息波、精英波与提前开波奖励。', modes: ['standard', 'defense', 'bossrush', 'challenge', 'gate', 'endless', 'gamble'] },
  { id: 'lootRules', name: '掉落与经济', desc: '词缀档位、幸运软上限、保底掉落、传奇保底与铁匠重铸。', modes: ALL_MODES },
  { id: 'tower', name: '塔防建造', desc: '路径出怪、建塔点、六塔种、升级/出售与点击建造。', modes: ['defense'] },
  { id: 'siege', name: '攻城强化', desc: '塔受击被毁、首领停步攻城、爆破工自爆与终局双王。', modes: ['defense'] },
  { id: 'extraction', name: '搜打撤', desc: '搜刮读条、背包/安全箱、撤离点、阵亡结算、保险与营地。', modes: ['bounty'] },
  { id: 'gamble', name: '命运赌坊', desc: '21 点押注、收手赔率、老虎机权重与倍率滚雪球。', modes: ['gamble'] },
  { id: 'deck', name: '牌组战斗', desc: '回合抽牌、能量、卡牌奖励权重、营地与进阶等级。', modes: ['deck'] },
  { id: 'bossRush', name: '连战祝福', desc: '击杀首领后从六种连战祝福中抽选一项（候选数可配）与阶段 2 强化。', modes: ['bossrush'] },
  { id: 'twinBoss', name: '双王同场', desc: '两位首领同场轮换进攻令牌、伙伴干扰与狂暴继承招式。', modes: ['bossrush', 'standard', 'gamble'] },
  { id: 'killRush', name: '疾风连杀', desc: '击杀叠层、断连衰减、5/10/15 层档位效果与同屏上限。', modes: ['standard'] },
  { id: 'curseTrial', name: '诅咒试炼', desc: '定期挑选诅咒契约、试炼等级、奖励倍率与里程碑。', modes: ['standard'] },
  { id: 'eliteCarnival', name: '精英狂欢', desc: '按类别上限生成多条精英词缀（最高词缀数可配 1–4）、新词缀行为与精英猎手。', modes: ['standard'] },
  { id: 'gateDraft', name: '命运之门强化', desc: '门稀有度分段、跳过/刷新/放逐、必出恩赐与共鸣恩赐。', modes: ['gate'] },
  { id: 'challengeScore', name: '沙漏评分', desc: '时间/生存/连击/无伤全清四项综合评分、S 档防偏科与连击倍率。', modes: ['challenge'] },
  { id: 'escortPush', name: '灵火推车', desc: '推车判定、阻挡回滚、检查点、加时与拦截首领。', modes: ['escort'] },
  { id: 'captureScore', name: '据点分数', desc: '每秒得分、双阵加成、加时赛、占点奖励与持旗手反扑。', modes: ['capture'] },
  { id: 'survivalTimeline', name: '生存时间轴', desc: '三档补给、精英潮、连续环形弹幕、接触上限与归零清场。', modes: ['survival'] },
  { id: 'endlessCycle', name: '无尽轮回', desc: '每轮倍率、轮换词缀、轮回宝箱、主动撤离与软上限。', modes: ['endless'] },
];

// 字段元信息构造辅助：统一补全 group 与 type，避免手写对象时漏字段。
function f(group: RuleGroupId, path: string, type: RuleFieldMeta['type'], label: string, rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return { group, path, type, label, ...rest };
}
// 布尔字段。
function fb(group: RuleGroupId, path: string, label: string, rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'bool', label, rest);
}
// 普通数值字段（带范围与步长）。
function fn(group: RuleGroupId, path: string, label: string, min: number, max: number, step = 1, rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'number', label, { min, max, step, ...rest });
}
// 百分比字段（内部存 0–1 小数）。
function fp(group: RuleGroupId, path: string, label: string, min: number, max: number, step = 0.05, rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'percent', label, { min, max, step, ...rest });
}
// 下拉枚举字段。
function fs(group: RuleGroupId, path: string, label: string, options: string[], rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'select', label, { options: opts(options), ...rest });
}
// 多选枚举字段。
function fm(group: RuleGroupId, path: string, label: string, options: string[], rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'multiSelect', label, { options: opts(options), ...rest });
}
// 数值列表字段。
function fl(group: RuleGroupId, path: string, label: string, itemMin: number, itemMax: number, rest: Partial<RuleFieldMeta> = {}): RuleFieldMeta {
  return f(group, path, 'list', label, { itemMin, itemMax, ...rest });
}
const lv = { advanced: true } as const;

/** 全部规则字段元信息（按 RULE_GROUPS 顺序排列，可直接驱动编辑器与校验）。 */
export const RULE_FIELD_META: RuleFieldMeta[] = [
  // G1 pacing
  fb('pacing', 'enabled', '启用波次节奏'),
  fn('pacing', 'hpGrowthPerWave', '敌人生命每波倍率', 1, 1.4, 0.01, { hint: '调研区间 1.12–1.18' }),
  fn('pacing', 'dmgGrowthPerWave', '敌人伤害每波倍率', 1, 1.3, 0.01),
  fp('pacing', 'speedGrowthPerWave', '敌人移速每波增幅', 0, 0.05, 0.005),
  fp('pacing', 'speedGrowthCap', '移速成长上限', 0, 1, 0.05),
  fn('pacing', 'clearGoldBase', '清波金币基础', 0, 300, 1),
  fn('pacing', 'clearGoldGrowth', '清波金币每波增量', 0, 50, 1),
  fb('pacing', 'breatherEnabled', '喘息波开关'),
  fn('pacing', 'breatherAfterWave', '喘息波位置（第 N 波）', 2, 30, 1),
  fn('pacing', 'breatherBudgetMul', '喘息波预算倍率', 0.3, 1.2, 0.05),
  fn('pacing', 'breatherGoldMul', '喘息波金币倍率', 1, 3, 0.05),
  fl('pacing', 'eliteWaves', '精英波次列表', 1, 50, { maxItems: 6, ascending: true, minItems: 0 }),
  fn('pacing', 'bossWave', '首领波次', 1, 50, 1),
  fn('pacing', 'budgetBase', '每波预算基数', 1, 30, 0.5, lv),
  fn('pacing', 'budgetGrowth', '每波预算成长', 1.02, 1.4, 0.01, lv),
  fb('pacing', 'previewEnabled', '波次预告开关'),
  fb('pacing', 'earlyCallEnabled', '提前开波开关'),
  fp('pacing', 'earlyCallBonus', '提前开波奖励比例', 0, 1, 0.05),
  fp('pacing', 'clearHealPct', '清波回复生命比例', 0, 0.2, 0.01),
  fn('pacing', 'enemyHpBaseMul', '敌人基础生命倍率（不含首领）', 0.25, 5, 0.05),
  // G2 lootRules
  fb('lootRules', 'enabled', '启用掉落强化'),
  fb('lootRules', 'affixTierEnabled', '词缀档位开关'),
  fn('lootRules', 'affixTierMax', '最高词缀档位', 1, 5, 1),
  fn('lootRules', 'affixTierWaveStep', '每几波提升一档', 1, 5, 1),
  fn('lootRules', 'compoundAffixMinTier', '复合词条起始档位', 2, 5, 1),
  f('lootRules', 'rarityAffixCount', 'rareList', '各稀有度词缀数（普通→传说）', { itemMin: 0, itemMax: 5, exactLength: 5, ascending: true, advanced: true }),
  fn('lootRules', 'luckSoftCap', '幸运软上限', 0, 200, 5),
  fp('lootRules', 'luckSoftCapRate', '超上限折算比例', 0, 1, 0.05),
  fn('lootRules', 'luckSecondCap', '第二软上限', 0, 500, 10),
  fp('lootRules', 'luckSecondCapRate', '第二上限折算比例', 0, 1, 0.05),
  fb('lootRules', 'waveDropGuaranteed', '每波保底掉落'),
  fn('lootRules', 'bossMinRarity', '小首领最低稀有度', 0, 4, 1),
  fn('lootRules', 'finalBossMinRarity', '终局首领最低稀有度', 0, 4, 1),
  fn('lootRules', 'eliteWaveDropBonus', '精英波额外掉落次数', 0, 3, 1),
  fb('lootRules', 'legendaryPityEnabled', '传奇词缀保底'),
  fn('lootRules', 'legendaryPityCount', '连续几次史诗后必出传奇', 1, 5, 1),
  fb('lootRules', 'forgeReforgeEnabled', '铁匠重铸开关'),
  fn('lootRules', 'forgeReforgeCostBase', '重铸基础费用', 0, 1000, 10),
  fn('lootRules', 'forgeReforgeCostGrowth', '每波重铸涨价', 0, 500, 5),
  fn('lootRules', 'forgeReforgeMax', '每局重铸次数', 0, 10, 1),
  fb('lootRules', 'affixCompoundEnabled', '复合词条开关'),
  fb('lootRules', 'targetFarmEnabled', '背包定向套装掉落（按 T 切换）'),
  fb('lootRules', 'luckTooltipEnabled', '背包显示幸运与掉率', lv),
  // G3 tower
  fb('tower', 'enabled', '启用自由建塔（关闭则用旧炮塔布置）'),
  fs('tower', 'path', '出怪路径', ['direct', 'lane', 'snake', 'spiral', 'fortress'], {
    hint: '走廊、蛇形、回环迷径与要塞环廊启用自由建塔；直扑沿用旧炮塔布置',
  }),
  fn('tower', 'pathHalfWidth', '路径半宽', 24, 60, 2, { hint: '障碍物与建塔点避让走廊' }),
  fn('tower', 'spotCount', '建塔点数量', 6, 20, 1),
  fn('tower', 'spotCoverageMin', '每点最低路径覆盖', 120, 600, 10),
  fn('tower', 'startGold', '起始金币', 0, 2000, 10),
  fl('tower', 'upgradeCostPct', '升级费用比例（占造价）', 0, 3, { minItems: 0, maxItems: 4, ascending: true }),
  fp('tower', 'sellRefundPct', '出售返还比例', 0, 1, 0.05),
  fn('tower', 'maxLevel', '最高等级', 1, 5, 1),
  fl('tower', 'upgradeDamageMul', '各级伤害倍率（对 Lv1 基础值）', 1, 5, { minItems: 0, maxItems: 4 }),
  fl('tower', 'upgradeRangeBonus', '各级射程加成（对 Lv1 基础值）', 0, 1, { minItems: 0, maxItems: 4 }),
  fl('tower', 'upgradeHasteBonus', '各级攻速加成（对 Lv1 基础值）', 0, 2, { minItems: 0, maxItems: 4 }),
  fn('tower', 'clearBonusBase', '清波金币基础', 0, 300, 1),
  fn('tower', 'clearBonusGrowth', '清波金币每波增长', 0, 50, 1),
  fp('tower', 'earlyCallBonus', '提前开波奖励', 0, 1, 0.05),
  fn('tower', 'playerDamageScale', '主角伤害倍率', 0.1, 1, 0.05),
  fb('tower', 'previewEnabled', '波次预告'),
  fm('tower', 'enabledKinds', '可用塔种', ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder'], { minItems: 1 }),
  fn('tower', 'damageMul', '全局塔伤害倍率', 0.2, 5, 0.05),
  fn('tower', 'intervalMul', '全局射击间隔倍率', 0.2, 5, 0.05),
  fn('tower', 'rangeMul', '全局射程倍率', 0.2, 5, 0.05),
  fp('tower', 'coreHealOnClearPct', '清波回复核心比例', 0, 0.2, 0.005),
  fn('tower', 'mazeCell', '迷宫格尺寸', 32, 64, 1, lv),
  fn('tower', 'mazeCols', '迷宫列数', 12, 36, 1, lv),
  fn('tower', 'mazeRows', '迷宫行数', 8, 20, 1, lv),
  fn('tower', 'mazeRocks', '迷宫岩石数量', 0, 40, 1, lv),
  fb('tower', 'placeConfirmRequired', '建塔需二次确认'),
  fn('tower', 'placeCancelDragPx', '拖动取消阈值', 0, 40, 1),
  fn('tower', 'sellUndoSeconds', '出售撤销时长', 0, 10, 0.5),
  fn('tower', 'spotHitRadius', '建塔点点击热区', 20, 120, 1),
  fn('tower', 'spotRadius', '塔占地半径', 10, 80, 1),
  fp('tower', 'firstTowerDiscountPct', '首座基础箭塔折扣', 0, 1, 0.05),
  // G4 siege
  fb('siege', 'enabled', '启用攻城机制'),
  fn('siege', 'towerHp', '防御塔生命', 50, 5000, 10),
  fp('siege', 'rebuildCostPct', '重建费用比例', 0, 1, 0.05),
  fb('siege', 'bossAttacksTower', '首领攻城时攻击塔'),
  fn('siege', 'bossTowerDps', '首领拆塔每秒伤害', 1, 200, 1),
  fn('siege', 'bossTriggerRadius', '攻城触发半径', 20, 300, 5),
  fp('siege', 'sapperTowerDamagePct', '爆破工自爆扣塔比例', 0, 1, 0.05),
  fn('siege', 'waves', '预告波次上限', 4, 30, 1, { hint: '攻城目标预告最多显示到该波次，之后不再提示下一波预告' }),
  fb('siege', 'dualBossFinaleEnabled', '终局双王同场简版', { hint: '末波配置两位及以上首领时两位首领同场现身；关闭后末波双王改为按队列单独登场，单首领末波不会追加第二位首领' }),
  fb('siege', 'previewEnabled', '攻城目标预告', { hint: '开启后即使塔防波次预告关闭，休整期也会显示下一波预告（受预告波次上限约束）' }),
  // G5 extraction
  fb('extraction', 'enabled', '启用搜打撤（关闭则用旧悬赏契约）'),
  fn('extraction', 'raidSeconds', '突袭时限', 90, 420, 10),
  fl('extraction', 'channelTiers', '三档搜刮读条（普通/稀有/传说）', 0.1, 10, { exactLength: 3, ascending: true }),
  fp('extraction', 'channelInterruptPct', '搜刮受击回退比例', 0, 1, 0.05),
  fn('extraction', 'bagCap', '背包格数', 4, 12, 1),
  fn('extraction', 'safeSlots', '安全箱格数', 0, 4, 1),
  fn('extraction', 'points', '撤离点数量', 1, 3, 1),
  fn('extraction', 'channelSeconds', '撤离读条秒数', 1, 20, 0.5),
  fp('extraction', 'extractInterruptPct', '撤离受击回退比例', 0, 1, 0.05),
  fp('extraction', 'deathDropPct', '阵亡背包掉落比例', 0, 1, 0.05),
  fp('extraction', 'deathGoldLossPct', '阵亡金币损失比例', 0, 1, 0.05),
  fn('extraction', 'insureCost', '保险费用', 0, 500, 5),
  fp('extraction', 'insureReturnPct', '保险返还比例', 0, 1, 0.05),
  fn('extraction', 'lootPoints', '搜刮点数量', 2, 12, 1),
  fl('extraction', 'lootItemsPerPoint', '每搜刮点掉落件数范围', 0, 10, { exactLength: 2 }),
  fn('extraction', 'raidsToWin', '通关所需撤离次数', 1, 10, 1),
  fb('extraction', 'campEnabled', '营地商店'),
  fl('extraction', 'bagUpgradeCost', '背包扩容费用（+2/+4 格）', 0, 5000, { exactLength: 2, ascending: true }),
  fn('extraction', 'safeUpgradeCost', '安全箱扩容费用（+2 格）', 0, 2000, 10),
  fn('extraction', 'campHealCost', '营地回血药价格', 0, 500, 5),
  fp('extraction', 'houndmasterAt', '猎场主登场进度', 0, 1, 0.05),
  fn('extraction', 'extractGoldBase', '撤离结算基础金币', 0, 500, 5),
  fn('extraction', 'extractGoldPerRarity', '每稀有度金币加成', 0, 200, 5),
  fn('extraction', 'extractXpPerItem', '每件带回装备经验', 0, 200, 1),
  fn('extraction', 'bossMinRarityOnKill', '猎场主必掉最低稀有度', 0, 4, 1),
  fb('extraction', 'contractorKeep', '悬赏目标保留', lv),
  // G6 gamble
  fb('gamble', 'enabled', '启用赌坊机制'),
  fn('gamble', 'runGoalChips', '赌局目标筹码', 50, 5000, 10),
  fn('gamble', 'runMaxHands', '赌局最多手数', 3, 60, 1),
  fn('gamble', 'slotEveryWins', '每几次胜局转老虎机', 1, 20, 1),
  fn('gamble', 'tableInterval', '每几波开放赌桌', 1, 10, 1),
  fl('gamble', 'betSteps', '押注档位（占当前金币）', 0.01, 1, { minItems: 1, maxItems: 4, ascending: true }),
  fn('gamble', 'betMin', '最低押注', 1, 100, 1),
  fn('gamble', 'betMax', '最高押注', 10, 5000, 10),
  fn('gamble', 'dealerStandsOn', '庄家停牌点数', 15, 21, 1),
  fn('gamble', 'blackjackPayout', '黑杰克返还倍率', 1, 5, 0.1),
  fn('gamble', 'winPayout', '普通胜返还倍率', 1, 5, 0.1),
  fn('gamble', 'pushRefund', '平局返还倍率', 0, 2, 0.1),
  fn('gamble', 'surrenderLowMax', '收手低档上限点数', 1, 21, 1),
  fn('gamble', 'surrenderLowPayout', '收手低档赔率', 1, 3, 0.1),
  fn('gamble', 'surrenderMidPayout', '收手中档赔率', 1, 3, 0.1),
  fn('gamble', 'surrenderHighPayout', '收手 21 点赔率', 1, 5, 0.1),
  fn('gamble', 'slotEveryKills', '每几次击杀转老虎机', 1, 50, 1),
  f('gamble', 'slotWeightsEarly', 'weights4', '前期符号权重（普通/稀有/史诗/传说）'),
  f('gamble', 'slotWeightsLate', 'weights4', '后期符号权重'),
  fn('gamble', 'slotWeightLateAfter', '切换到后期权重的击杀数', 0, 200, 1),
  fn('gamble', 'multStart', '初始倍率', 1, 3, 0.1),
  fn('gamble', 'multMax', '倍率上限', 1, 20, 0.5),
  fb('gamble', 'bankruptProtection', '破产保护'),
  fn('gamble', 'bankruptGold', '破产救济金', 0, 500, 5),
  fn('gamble', 'bankruptStreak', '连输几次触发', 1, 5, 1),
  fb('gamble', 'teachingHandEnabled', '开局无风险教学 21 点'),
  fn('gamble', 'skullMultPenalty', '骷髅符号扣除倍率', 0, 2, 0.05),
  fb('gamble', 'doubleDownEnabled', '允许双倍下注'),
  // G7 deck
  fb('deck', 'enabled', '启用牌组战斗'),
  fn('deck', 'handSize', '手牌上限', 1, 10, 1),
  fn('deck', 'energy', '每回合能量', 1, 10, 1),
  fn('deck', 'drawPerTurn', '每回合抽牌', 1, 10, 1),
  fn('deck', 'startingDeckSize', '起始牌组张数', 1, 1200, 1),
  fn('deck', 'cardRewardChoices', '战后选牌数量', 2, 5, 1),
  fn('deck', 'skipRewardGoldBase', '跳过选牌金币基础', 0, 200, 1),
  fn('deck', 'skipRewardGoldPerFloor', '每层金币增量', 0, 50, 1),
  fn('deck', 'goldPerFloor', '普通战胜利金币', 0, 200, 1),
  fl('deck', 'rarityWeights', '卡牌稀有度权重（普通/稀有/史诗）', 0, 100, { exactLength: 3, sum: 100 }),
  fb('deck', 'rarePityEnabled', '稀有保底'),
  fn('deck', 'rarePityThreshold', '连续几次未出稀有触发', 1, 5, 1),
  fp('deck', 'rarePityStep', '每次保底加概率', 0.01, 0.2, 0.01),
  fp('deck', 'rarePityMax', '保底概率上限', 0.1, 1, 0.05),
  fl('deck', 'eliteRarityWeights', '精英战稀有度权重（普通/稀有/史诗）', 0, 100, { exactLength: 3, sum: 100 }),
  fs('deck', 'bossRarityPolicy', '首领奖励稀有度', ['normal', 'epic']),
  fp('deck', 'campRestPct', '营地休息回复比例', 0.05, 1, 0.05),
  fp('deck', 'campUpgradePct', '卡牌升级数值增幅', 0.1, 1, 0.05),
  fn('deck', 'floors', '总层数', 8, 20, 1),
  fl('deck', 'eliteFloors', '精英层', 1, 20, { minItems: 0, maxItems: 6, ascending: true }),
  fl('deck', 'campFloors', '营地层', 1, 20, { minItems: 0, maxItems: 6, ascending: true }),
  fn('deck', 'bossFloor', '首领层', 4, 20, 1),
  fm('deck', 'bossPool', '首领池', ['archivist', 'bellkeeper', 'spirelord'], { minItems: 1 }),
  fn('deck', 'ascension', '进阶等级 A0–A20', 0, 20, 1),
  fn('deck', 'ascensionMax', '最高进阶（只读）', 20, 20, 1),
  fb('deck', 'potionEnabled', '药水系统（二期）', lv),
  fb('deck', 'combatTimerEnabled', '回合计时（二期）', lv),
  // G8 bossRush
  fb('bossRush', 'enabled', '启用连战祝福'),
  fb('bossRush', 'blessingEnabled', '击杀首领弹出祝福'),
  fn('bossRush', 'blessingChoiceCount', '祝福候选数', 2, 9, 1),
  fb('bossRush', 'phase2Enabled', '首领阶段 2（50% 血量）'),
  fp('bossRush', 'phase2AtPct', '阶段 2 触发血量', 0.1, 0.9, 0.05),
  fp('bossRush', 'phase2Haste', '阶段 2 攻速加成', 0, 1, 0.05),
  fp('bossRush', 'phase2Move', '阶段 2 移速加成', 0, 1, 0.05),
  fn('bossRush', 'phase2TransitionSeconds', '阶段 2 转场时长', 0.2, 5, 0.1),
  fn('bossRush', 'bossRushTransitionSeconds', '连战转场时长', 0.2, 5, 0.1),
  fp('bossRush', 'blessingHealOnKillPct', '祝福额外回血', 0, 1, 0.05, lv),
  // G9 twinBoss
  fb('twinBoss', 'enabled', '启用同场双王（关闭走旧顺序）'),
  fn('twinBoss', 'tokenInterval', '令牌轮换间隔', 1, 10, 0.1),
  fn('twinBoss', 'tokenWarnTime', '轮换预警时长', 0, 2, 0.1),
  fn('twinBoss', 'partnerHpMul', '伙伴生命倍率', 0.1, 1, 0.05),
  fn('twinBoss', 'partnerDmgMul', '伙伴伤害倍率', 0.1, 1, 0.05),
  fp('twinBoss', 'enrageHealPct', '狂暴回血比例', 0, 1, 0.05),
  fp('twinBoss', 'enrageHaste', '狂暴攻速加成', 0, 1, 0.05),
  fb('twinBoss', 'inheritMove', '狂暴继承倒下者招式'),
  fn('twinBoss', 'maxSeparation', '双王最大间距', 200, 2000, 20),
  fb('twinBoss', 'partnerGimmickEnabled', '伙伴干扰招式'),
  fn('twinBoss', 'partnerGimmickWindup', '伙伴干扰前摇', 0.1, 3, 0.1),
  fn('twinBoss', 'partnerGimmickMaxActive', '伙伴干扰同时上限', 1, 4, 1),
  fn('twinBoss', 'encounters', '双王遭遇组合数', 1, TWIN_BOSS_ENCOUNTERS.length, 1, { hint: `遭遇表共 ${TWIN_BOSS_ENCOUNTERS.length} 组组合，设为更少时按场次循环复用最后一组` }),
  // G10 killRush
  fb('killRush', 'enabled', '启用疾风连杀'),
  fn('killRush', 'normalKills', '普怪击杀加层', 0, 5, 1),
  fn('killRush', 'eliteKills', '精英击杀加层', 0, 20, 1),
  fn('killRush', 'bossKills', '首领击杀加层', 0, 50, 1),
  fn('killRush', 'maxStacks', '层数上限', 5, 50, 1),
  fp('killRush', 'attackPerStack', '每层攻速', 0, 0.2, 0.005),
  fp('killRush', 'movePerStack', '每层移速', 0, 0.1, 0.005),
  fn('killRush', 'decaySeconds', '断连时间', 0.5, 15, 0.1),
  fn('killRush', 'decayStepSeconds', '逐层衰减间隔', 0.1, 5, 0.1),
  fb('killRush', 'hurtResetsDecayTimer', '受伤重置衰减计时'),
  fl('killRush', 'tierStacks', '档位层数', 1, 50, { exactLength: 3, ascending: true }),
  fp('killRush', 'tier5PickupPct', '5 层拾取范围加成', 0, 2, 0.05),
  fp('killRush', 'tier5MovePct', '5 层额外移速', 0, 1, 0.01),
  fp('killRush', 'tier10ShockwavePct', '10 层冲击波伤害（攻击力比例）', 0, 2, 0.05),
  fn('killRush', 'tier10ShockwaveDuration', '10 层冲击波时长', 0.1, 2, 0.1),
  fn('killRush', 'tier10ShockwaveInterval', '10 层冲击波间隔', 1, 20, 0.5),
  fn('killRush', 'tier15GoldRain', '15 层精英金币雨数量', 0, 5, 1),
  fb('killRush', 'tier15ResetDash', '15 层刷新闪避'),
  fp('killRush', 'tier15StormChance', '15 层余烬风暴概率', 0, 1, 0.05),
  fp('killRush', 'tier15StormPct', '15 层余烬风暴伤害比例', 0, 2, 0.05),
  fn('killRush', 'enemyCap', '同屏敌人上限', 20, 200, 5),
  fn('killRush', 'densityMul', '每波数量倍率', 1, 3, 0.1),
  fn('killRush', 'waveCount', '模板波次数', 5, 40, 1),
  // G11 curseTrial
  fb('curseTrial', 'enabled', '启用诅咒试炼'),
  fn('curseTrial', 'choiceInterval', '每几波弹出试炼祭坛', 1, 10, 1),
  fn('curseTrial', 'choices', '候选诅咒数', 2, 5, 1),
  fp('curseTrial', 'skipHealPct', '跳过回复生命', 0, 1, 0.05),
  fp('curseTrial', 'rewardPerLevel', '每级奖励倍率', 0, 1, 0.05),
  fn('curseTrial', 'luckPerLevel', '每级幸运加成', 0, 50, 1),
  fn('curseTrial', 'multMin', '总倍率下限', 0, 1, 0.1),
  fn('curseTrial', 'multMax', '总倍率上限', 1, 10, 0.5),
  fl('curseTrial', 'milestones', '里程碑等级', 1, 50, { exactLength: 3, ascending: true }),
  fm('curseTrial', 'poolIds', '诅咒池', CURSE_IDS, { minItems: 1 }),
  fb('curseTrial', 'recordEnabled', '记录最高试炼等级'),
  fs('curseTrial', 'firstCurseId', '开局首条诅咒', CURSE_IDS),
  fn('curseTrial', 'bossAffixAtTrialLevel', '首领带词缀的试炼等级', 1, 30, 1),
  // G12 eliteCarnival
  fb('eliteCarnival', 'enabled', '启用精英词缀强化'),
  fn('eliteCarnival', 'affixMaxCount', '精英最高词缀数', 1, 4, 1),
  fn('eliteCarnival', 'minWaveFor3', '出现 3 词缀的最低波', 1, 20, 1),
  fn('eliteCarnival', 'offenseMax', '进攻类上限', 0, 4, 1),
  fn('eliteCarnival', 'defenseMax', '防御类上限', 0, 4, 1),
  fn('eliteCarnival', 'controlMax', '控制/召唤类上限', 0, 4, 1),
  fn('eliteCarnival', 'luckPerAffix', '每词缀幸运加成', 0, 100, 1),
  fp('eliteCarnival', 'goldPerAffixPct', '每词缀金币加成', 0, 2, 0.05),
  fp('eliteCarnival', 'xpPerAffixPct', '每词缀经验加成', 0, 2, 0.05),
  fb('eliteCarnival', 'frostRingEnabled', '词缀「冰环」'),
  fn('eliteCarnival', 'frostRingWarn', '冰环预警', 0.1, 3, 0.1),
  fn('eliteCarnival', 'frostRingRadius', '冰环半径', 20, 300, 5),
  fn('eliteCarnival', 'frostRingFreeze', '冰冻时长', 0.2, 5, 0.1),
  fn('eliteCarnival', 'frostRingCooldown', '冰环冷却', 1, 60, 1),
  fb('eliteCarnival', 'mortarEnabled', '词缀「投石」'),
  fn('eliteCarnival', 'mortarCount', '投石落点数', 1, 8, 1),
  fn('eliteCarnival', 'mortarRadius', '落点半径', 20, 300, 5),
  fn('eliteCarnival', 'mortarDamageMul', '落点伤害倍率', 0.1, 5, 0.1),
  fn('eliteCarnival', 'mortarWarn', '投石前摇', 0.1, 3, 0.1),
  fn('eliteCarnival', 'mortarCooldown', '投石冷却', 1, 60, 1),
  fb('eliteCarnival', 'regenEnabled', '词缀「再生」'),
  fp('eliteCarnival', 'regenPctPerSec', '每秒回复比例', 0, 0.2, 0.005),
  fn('eliteCarnival', 'regenInterruptSec', '受击中断时长', 0.5, 10, 0.5),
  fb('eliteCarnival', 'slayerEnabled', '精英击杀回馈（精英猎手）'),
  fp('eliteCarnival', 'slayerHealPct', '击杀精英回复生命', 0, 1, 0.01),
  fn('eliteCarnival', 'slayerChainWindow', '连杀判定窗口', 1, 20, 0.5),
  fp('eliteCarnival', 'slayerShockwavePct', '连杀冲击波伤害', 0, 2, 0.05),
  fn('eliteCarnival', 'slayerShockwaveDuration', '连杀冲击波持续', 0.1, 2, 0.1),
  fn('eliteCarnival', 'slayerDropBonus', '精英猎手额外掉宝次数', 0, 5, 1),
  fb('eliteCarnival', 'kingEnabled', '精英之王'),
  fn('eliteCarnival', 'kingWave', '精英之王波次', 1, 20, 1),
  // G13 gateDraft
  fb('gateDraft', 'enabled', '启用选门强化'),
  fb('gateDraft', 'skipEnabled', '允许跳过'),
  fn('gateDraft', 'skipGoldBase', '跳过金币基础', 0, 200, 1),
  fn('gateDraft', 'skipGoldPerWave', '每波金币增量', 0, 50, 1),
  fp('gateDraft', 'skipHealPct', '跳过回复生命', 0, 0.5, 0.01),
  fb('gateDraft', 'refreshEnabled', '允许刷新'),
  fn('gateDraft', 'refreshBaseCost', '刷新基础费用', 0, 200, 1),
  fn('gateDraft', 'refreshStepCost', '每次刷新涨价', 0, 100, 1),
  fn('gateDraft', 'banishCount', '每局放逐次数', 0, 10, 1),
  fl('gateDraft', 'rarityTier1', '1–4 波稀有度权重（普通/稀有/史诗）', 0, 100, { exactLength: 3, sum: 100 }),
  fl('gateDraft', 'rarityTier2', '5–9 波稀有度权重', 0, 100, { exactLength: 3, sum: 100 }),
  fl('gateDraft', 'rarityTier3', '10 波起稀有度权重', 0, 100, { exactLength: 3, sum: 100 }),
  fn('gateDraft', 'rarityTier2StartWave', '第二档起始波', 2, 20, 1),
  fn('gateDraft', 'rarityTier3StartWave', '第三档起始波', 3, 30, 1),
  fb('gateDraft', 'resonanceEnabled', '共鸣恩赐（双重）'),
  fb('gateDraft', 'weakSkipBonusEnabled', '连续跳过加成（二期）', lv),
  fn('gateDraft', 'guaranteeBoonWithin', '每几门至少 1 恩赐门（0 关闭）', 0, 10, 1),
  fb('gateDraft', 'noDuplicateTypes', '同组门不重复类型'),
  fp('gateDraft', 'curseGateChance', '诅咒门替换概率', 0, 1, 0.05),
  fb('gateDraft', 'epicAfterBoss', '首领后必出史诗'),
  // G14 challengeScore
  fb('challengeScore', 'enabled', '启用综合评分'),
  fs('challengeScore', 'mode', '评分模式', ['composite', 'time']),
  fb('challengeScore', 'comboEnabled', '连击倍率'),
  fn('challengeScore', 'comboStepKills', '每几次连击升一档', 1, 50, 1),
  fn('challengeScore', 'comboStep', '每档倍率增量', 0.01, 0.5, 0.05),
  fn('challengeScore', 'comboMax', '倍率上限', 1, 5, 0.1),
  fn('challengeScore', 'comboHurtTiers', '受伤扣减档数', 0, 10, 1),
  fn('challengeScore', 'comboDecayDelay', '断连开始衰减延迟', 0.5, 10, 0.5),
  fn('challengeScore', 'comboDecayStepSeconds', '每档衰减间隔', 0.5, 10, 0.5),
  fl('challengeScore', 'comboMilestones', '连击里程碑', 1, 500, { minItems: 1, maxItems: 6, ascending: true }),
  fp('challengeScore', 'timeFullThreshold', '时间满分剩余比例', 0, 1, 0.05),
  fp('challengeScore', 'survivalDamageFullPct', '承伤满分比例', 0, 1, 0.05),
  fp('challengeScore', 'survivalDamageZeroPct', '承伤零分比例', 0, 1, 0.05),
  fn('challengeScore', 'comboTargetFactor', '连击目标系数', 0.1, 3, 0.05),
  fn('challengeScore', 'noHitScore', '无伤得分', 0, 100, 1),
  fn('challengeScore', 'fullClearScore', '全清得分', 0, 100, 1),
  fn('challengeScore', 'weightTime', '时间分权重', 0, 100, 1),
  fn('challengeScore', 'weightSurvival', '生存分权重', 0, 100, 1),
  fn('challengeScore', 'weightCombo', '连击分权重', 0, 100, 1),
  fn('challengeScore', 'weightNoHit', '无伤与全清分权重', 0, 100, 1),
  fn('challengeScore', 'rankS', 'S 评级阈值', 0, 100, 1),
  fn('challengeScore', 'rankA', 'A 评级阈值', 0, 100, 1),
  fn('challengeScore', 'rankB', 'B 评级阈值', 0, 100, 1),
  fn('challengeScore', 'rankC', 'C 评级阈值', 0, 100, 1),
  fn('challengeScore', 'rankSMinCategories', 'S 档最少达标分项数', 1, 4, 1),
  fp('challengeScore', 'rankSMinCategoryPct', 'S 档分项达标比例', 0, 1, 0.05),
  fs('challengeScore', 'failRankCap', '未通关评级封顶', ['S', 'A', 'B', 'C']),
  fb('challengeScore', 'dailyEnabled', '每日试炼词缀'),
  fn('challengeScore', 'dailyModifierCount', '每日词缀数量', 0, 6, 1),
  fb('challengeScore', 'dailySingleAttempt', '每日仅一次尝试', { hint: '预留开关：开启后每日挑战仅限一次尝试，当前版本不限制重复挑战' }),
  fb('challengeScore', 'pbBreakdownEnabled', '记录分项 PB'),
  // G15 escortPush
  fb('escortPush', 'enabled', '启用推车护火'),
  fn('escortPush', 'pushRadius', '推车判定半径', 40, 400, 5),
  fn('escortPush', 'contestRadius', '敌人阻挡半径', 20, 300, 5),
  fn('escortPush', 'rollbackDelay', '离开后回滚延迟', 0, 15, 0.5),
  fn('escortPush', 'rollbackRate', '回滚速率倍率', 0, 1, 0.05),
  fp('escortPush', 'playerRegenPct', '灵火旁每秒回复比例', 0, 0.1, 0.005),
  fp('escortPush', 'hasteAuraPct', '灵火光环攻速加成', 0, 1, 0.01),
  fn('escortPush', 'hasteAuraRadius', '光环半径', 40, 500, 10),
  fp('escortPush', 'checkpointHealPct', '检查点回复灵火比例', 0, 1, 0.05),
  fn('escortPush', 'checkpointTimeBonus', '检查点加时', 0, 60, 1),
  fn('escortPush', 'checkpointPauseSeconds', '检查点停顿', 0, 10, 0.5),
  fn('escortPush', 'checkpointElites', '检查点精英数', 0, 6, 1),
  fb('escortPush', 'overtimeEnabled', '超时加时'),
  fn('escortPush', 'overtimeSeconds', '加时时长', 5, 120, 5),
  fn('escortPush', 'segments', '推进段数', 1, 6, 1),
  fn('escortPush', 'checkpoints', '检查点数', 0, 5, 1),
  fn('escortPush', 'bossAtSegment', '拦截首领段', 1, 6, 1),
  fs('escortPush', 'bossKind', '拦截首领', BOSS_IDS),
  fn('escortPush', 'bossHpScale', '拦截首领血量倍率', 0.1, 2, 0.05),
  fp('escortPush', 'bossProgressBonus', '击杀后推进进度加成', 0, 0.5, 0.05),
  fp('escortPush', 'bossFlameHealPct', '击杀后回复灵火比例', 0, 0.5, 0.05),
  // G16 captureScore
  fb('captureScore', 'enabled', '启用分数制据守'),
  fn('captureScore', 'scorePerSecond', '每据点每秒得分', 0.1, 10, 0.5),
  fn('captureScore', 'targetScore', '目标分数', 1, 1000, 5),
  fb('captureScore', 'contestPause', '敌人在圈内暂停进度（关闭=反向推进）'),
  fp('captureScore', 'decayRate', '无人时进度回落速率', 0, 1, 0.05),
  fb('captureScore', 'overtimeEnabled', '加时赛'),
  fn('captureScore', 'overtimeSeconds', '加时时长', 5, 120, 5),
  fn('captureScore', 'overtimeTriggerGap', '进入加时的分差阈值', 0, 50, 1),
  fp('captureScore', 'zoneBuffPct', '双阵时攻击加成', 0, 1, 0.01),
  fn('captureScore', 'doubleZoneBonus', '双阵得分倍率', 1, 3, 0.1),
  fn('captureScore', 'bossAtCaptures', '第几次占点后首领登场', 1, 4, 1),
  fs('captureScore', 'bossKind', '首领', BOSS_IDS),
  fn('captureScore', 'bossHpScale', '首领血量倍率', 0.1, 2, 0.05),
  fp('captureScore', 'bannermanReversePerSec', '持旗手每秒反向进度', 0, 1, 0.05),
  fb('captureScore', 'captureWaveOnCapture', '每次占点触发反扑波'),
  fn('captureScore', 'captureRewardGoldBase', '占点奖励金币基础', 0, 500, 5),
  fn('captureScore', 'captureRewardGoldPerWave', '占点奖励每波金币', 0, 100, 1),
  fn('captureScore', 'captureRewardShockRadius', '占点冲击波半径', 20, 600, 10),
  fp('captureScore', 'captureRewardHealPct', '占点回复生命比例', 0, 1, 0.05),
  fn('captureScore', 'enemyReverseRate', '敌方反向推进倍率', 0, 2, 0.05),
  fn('captureScore', 'decayGraceSeconds', '无人回落宽限时间', 0, 10, 0.5),
  // G17 survivalTimeline
  fb('survivalTimeline', 'enabled', '启用生存时间轴'),
  fl('survivalTimeline', 'supplyAtPct', '空投补给进度点', 0.05, 0.95, { minItems: 1, maxItems: 6, ascending: true }),
  fn('survivalTimeline', 'supplyChoiceCount', '补给选项数', 2, 3, 1),
  fp('survivalTimeline', 'supplyHealPct', '回复选项比例', 0, 1, 0.05),
  fp('survivalTimeline', 'supplyShieldPct', '护盾选项比例', 0, 1, 0.05),
  fp('survivalTimeline', 'supplyBuffPct', '强化选项比例（攻击与攻速）', 0, 2, 0.05),
  fn('survivalTimeline', 'supplyBuffSeconds', '强化持续', 1, 30, 1),
  fb('survivalTimeline', 'supplyRefreshSkills', '强化同时刷新技能'),
  fp('survivalTimeline', 'eliteSurgeAtPct', '精英潮进度点', 0.05, 0.95, 0.05),
  fn('survivalTimeline', 'eliteSurgeCount', '精英潮数量', 1, 10, 1),
  fn('survivalTimeline', 'eliteSurgeSpawnIntervalMul', '精英潮刷怪间隔倍率', 1, 3, 0.1),
  fn('survivalTimeline', 'eliteSurgeWarnSeconds', '精英潮预警', 0, 5, 0.1),
  fn('survivalTimeline', 'eliteSurgeAdvanceWarnSeconds', '精英潮提前播报', 0, 15, 0.5),
  fb('survivalTimeline', 'eliteSurgeDropSupply', '精英潮击杀掉落补给'),
  fn('survivalTimeline', 'barrageStartPct', '弹幕开始进度点', 0.05, 0.99, 0.01),
  fn('survivalTimeline', 'barrageInterval', '弹幕发射间隔', 0.5, 10, 0.5),
  fn('survivalTimeline', 'barrageCount', '每轮弹幕数量', 4, 48, 1),
  fn('survivalTimeline', 'barrageGapDeg', '弹幕缺口角度', 10, 180, 5),
  fn('survivalTimeline', 'barrageBulletSpeed', '弹幕子弹速度', 60, 600, 10),
  fn('survivalTimeline', 'barrageBulletDamage', '弹幕子弹伤害', 1, 200, 1),
  fn('survivalTimeline', 'barrageBulletCap', '同屏子弹上限', 1, 100, 1),
  fn('survivalTimeline', 'barrageHitIFrames', '弹幕受击无敌帧', 0, 2, 0.1),
  fn('survivalTimeline', 'barrageWarnSeconds', '弹幕预警', 0, 3, 0.1),
  fn('survivalTimeline', 'barrageStopRangedSpawn', '弹幕期间停远程出怪秒数', 0, 10, 1),
  fn('survivalTimeline', 'finaleSeconds', '终幕弹幕持续', 0, 60, 1),
  fn('survivalTimeline', 'contactCap', '贴身近战同屏上限', 0, 20, 1),
  fb('survivalTimeline', 'clearOnTimer', '倒计时归零清场获胜'),
  // G18 endlessCycle
  fb('endlessCycle', 'enabled', '启用无尽轮回强化'),
  fn('endlessCycle', 'hpMul', '每轮生命倍率', 1, 2, 0.01),
  fn('endlessCycle', 'dmgMul', '每轮伤害倍率', 1, 2, 0.01),
  fp('endlessCycle', 'speedAdd', '每轮移速增加', 0, 0.2, 0.01),
  fp('endlessCycle', 'speedCap', '移速增加上限', 0, 1, 0.05),
  fp('endlessCycle', 'attackSpeedAdd', '每轮攻速增加', 0, 0.5, 0.01),
  fp('endlessCycle', 'attackSpeedCap', '攻速增加上限', 0, 1, 0.05),
  fn('endlessCycle', 'enemyCap', '同屏敌人上限', 20, 300, 5),
  fb('endlessCycle', 'modifierEnabled', '每轮 1 条轮换词缀'),
  fn('endlessCycle', 'modifierStartCycle', '词缀起始轮', 1, 20, 1),
  fb('endlessCycle', 'modifierNoRepeatPrev', '不与上一轮重复'),
  fm('endlessCycle', 'modifierPool', '轮换词缀池', ['swift', 'elite', 'armament', 'twin', 'storm', 'horde', 'curse', 'bloodmoon'], { minItems: 1 }),
  fb('endlessCycle', 'chestEnabled', '轮回宝箱'),
  fp('endlessCycle', 'chestHealPct', '宝箱回复比例', 0, 1, 0.05),
  fn('endlessCycle', 'chestGoldBase', '宝箱金币基础', 0, 1000, 5),
  fn('endlessCycle', 'chestGoldPerCycle', '宝箱金币每轮增量', 0, 500, 5),
  fb('endlessCycle', 'bankEnabled', '主动撤离存分'),
  fn('endlessCycle', 'softCapCycle', '软上限起始轮', 3, 50, 1),
  fn('endlessCycle', 'softCapStep', '软上限每轮折算步长', 0.1, 2, 0.05),
  fn('endlessCycle', 'maxMultiplierCap', '倍率安全上限', 1, 1e15, 1),
  fb('endlessCycle', 'endgameEnabled', '终末回廊'),
  fn('endlessCycle', 'cycleStartRestSeconds', '每轮开始喘息秒数', 0, 15, 0.5),
  fp('endlessCycle', 'cycleStartHealPct', '每轮开始回复比例', 0, 1, 0.05),
];

/** 按组索引的字段元信息，供归一化/校验/自动修复与编辑器高频查询。 */
export const RULE_FIELDS_BY_GROUP: Record<RuleGroupId, RuleFieldMeta[]> = RULE_GROUP_IDS.reduce(
  (acc, group) => {
    acc[group] = RULE_FIELD_META.filter((meta) => meta.group === group);
    return acc;
  },
  {} as Record<RuleGroupId, RuleFieldMeta[]>,
);

const WEIGHTS4_KEYS: Array<keyof SlotWeights> = ['common', 'rare', 'epic', 'legendary'];

// 判断是否为普通对象（非 null、非数组）。
function isRec(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// 四舍五入到指定小数位，避免浮点误差影响校验与展示。
function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// 把任意输入规范为单字段的合法值：缺失/类型不符回退默认，越界裁剪到范围。
function normalizeField(meta: RuleFieldMeta, raw: unknown, fallback: unknown): unknown {
  switch (meta.type) {
    case 'bool':
      return typeof raw === 'boolean' ? raw : fallback;
    case 'number':
    case 'percent': {
      if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
      const min = meta.min ?? -Infinity;
      const max = meta.max ?? Infinity;
      return Math.min(max, Math.max(min, raw));
    }
    case 'select': {
      const allowed = (meta.options ?? []).map((option) => option.value);
      return typeof raw === 'string' && allowed.includes(raw) ? raw : fallback;
    }
    case 'multiSelect': {
      const allowed = new Set((meta.options ?? []).map((option) => option.value));
      const unique = Array.isArray(raw)
        ? Array.from(new Set(raw.filter((item): item is string => typeof item === 'string' && allowed.has(item))))
        : [];
      const limit = meta.maxItems ?? 99;
      const result = unique.slice(0, limit);
      return result.length > 0 ? result : [...(fallback as string[])];
    }
    case 'list':
    case 'rareList': {
      if (meta.type === 'rareList' && raw === null) return null;
      const base = Array.isArray(raw) ? raw : null;
      if (!base) return meta.type === 'rareList' ? null : [...(fallback as number[])];
      const itemMin = meta.itemMin ?? -Infinity;
      const itemMax = meta.itemMax ?? Infinity;
      let list = base
        .filter((item): item is number => typeof item === 'number' && Number.isFinite(item))
        .map((item) => Math.min(itemMax, Math.max(itemMin, item)));
      const fallbackList = Array.isArray(fallback) ? (fallback as number[]) : [];
      // 定长列表长度不符时整体回退默认（截断或补位会产生语义不明的中间值），由校验/自动修复提示作者。
      if (meta.exactLength !== undefined && list.length !== meta.exactLength) {
        // 稀有度词缀数默认值为 null（表示使用默认规则），此时不构造越界或空壳列表，直接回退 null。
        if (meta.type === 'rareList' && !Array.isArray(fallback)) return null;
        list = fallbackList.map((item) => Math.min(itemMax, Math.max(itemMin, item)));
      }
      const maxItems = meta.maxItems ?? 99;
      const minItems = meta.minItems ?? 0;
      if (list.length > maxItems) list = list.slice(0, maxItems);
      if (list.length < minItems) return meta.type === 'rareList' && !Array.isArray(fallback) ? null : [...fallbackList];
      if (meta.ascending) list = [...list].sort((a, b) => a - b);
      return list;
    }
    case 'weights4': {
      const base = isRec(raw) ? raw : {};
      const source = isRec(fallback) ? fallback : { common: 1, rare: 0, epic: 0, legendary: 0 };
      const result = {} as SlotWeights;
      for (const key of WEIGHTS4_KEYS) {
        const value = base[key];
        result[key] = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : Number(source[key] ?? 0);
      }
      const total = WEIGHTS4_KEYS.reduce((sum, key) => sum + result[key], 0);
      if (total <= 0) return { ...(source as unknown as SlotWeights) };
      return result;
    }
    default:
      return fallback;
  }
}

/** 将任意来源的 rules 归一化为完整的 18 组结构：字段缺失取默认、类型不符回退默认、越界裁剪。 */
export function normalizeRuleGroups(rawRules: unknown): RuleGroups {
  const raw = isRec(rawRules) ? rawRules : {};
  const defaults = cloneRuleGroups();
  const result = {} as Record<string, Record<string, unknown>>;
  for (const group of RULE_GROUP_IDS) {
    const rawGroup = isRec(raw[group]) ? (raw[group] as Record<string, unknown>) : {};
    const target: Record<string, unknown> = {};
    const fallbackGroup = defaults[group] as unknown as Record<string, unknown>;
    for (const meta of RULE_FIELDS_BY_GROUP[group]) {
      target[meta.path] = normalizeField(meta, rawGroup[meta.path], fallbackGroup[meta.path]);
    }
    result[group] = target;
  }
  return result as unknown as RuleGroups;
}

/** 校验回调：把问题追加到体检结果，path 用于定位到具体字段。 */
export type RuleIssueSink = (severity: 'error' | 'warn', message: string, path?: string) => void;

// 校验单个列表字段的长度、升序、元素范围与和。
function validateList(meta: RuleFieldMeta, value: unknown, add: RuleIssueSink, label: string, path: string): void {
  if (value === null && meta.type === 'rareList') return;
  if (!Array.isArray(value)) {
    add('error', `${label}必须是数值列表。`, path);
    return;
  }
  if (meta.exactLength !== undefined && value.length !== meta.exactLength) {
    add('error', `${label}需要 ${meta.exactLength} 项，当前 ${value.length} 项。`, path);
  }
  if (meta.minItems !== undefined && value.length < meta.minItems) add('error', `${label}至少需要 ${meta.minItems} 项。`, path);
  if (meta.maxItems !== undefined && value.length > meta.maxItems) add('error', `${label}最多 ${meta.maxItems} 项。`, path);
  let previous = -Infinity;
  let sum = 0;
  for (const item of value) {
    if (typeof item !== 'number' || !Number.isFinite(item)) {
      add('error', `${label}含非法数值。`, path);
      return;
    }
    if (meta.itemMin !== undefined && item < meta.itemMin) add('error', `${label}的每项不能低于 ${meta.itemMin}。`, path);
    if (meta.itemMax !== undefined && item > meta.itemMax) add('error', `${label}的每项不能高于 ${meta.itemMax}。`, path);
    if (meta.ascending && item < previous) add('error', `${label}必须按升序排列。`, path);
    previous = item;
    sum += item;
  }
  if (meta.sum !== undefined && Math.abs(sum - meta.sum) > 1e-6) {
    add('error', `${label}之和必须等于 ${meta.sum}，当前为 ${round(sum, 2)}。`, path);
  }
  if (meta.sum === undefined && meta.type === 'list' && meta.itemMin === 0 && meta.itemMax === 100 && value.length > 0) {
    // 权重类列表（0–100）不允许全 0。
    if (sum <= 0) add('error', `${label}不能全部为 0。`, path);
  }
}

/**
 * 规则组字段校验：仅检查 `enabled === true` 的组，由元数据自动生成范围/枚举/列表校验。
 * 不做跨字段检查（跨字段由 RULE_CROSS_CHECKS 处理）。
 */
export function validateRuleGroups(rules: RuleGroups, add: RuleIssueSink): void {
  for (const group of RULE_GROUP_IDS) {
    const groupValue = (rules as unknown as Record<string, Record<string, unknown>>)[group];
    if (!isRec(groupValue) || groupValue.enabled !== true) continue;
    for (const meta of RULE_FIELDS_BY_GROUP[group]) {
      if (meta.path === 'enabled') continue;
      const value = groupValue[meta.path];
      const path = `rules.${group}.${meta.path}`;
      const label = meta.label;
      switch (meta.type) {
        case 'bool':
          if (typeof value !== 'boolean') add('error', `${label}必须为布尔值。`, path);
          break;
        case 'number':
        case 'percent': {
          if (typeof value !== 'number' || !Number.isFinite(value)) {
            add('error', `${label}必须为有限数值。`, path);
            break;
          }
          if (meta.min !== undefined && value < meta.min) add('error', `${label}不能低于 ${meta.min}（当前 ${value}）。`, path);
          if (meta.max !== undefined && value > meta.max) add('error', `${label}不能高于 ${meta.max}（当前 ${value}）。`, path);
          break;
        }
        case 'select': {
          const allowed = (meta.options ?? []).map((option) => option.value);
          if (typeof value !== 'string' || !allowed.includes(value)) add('error', `${label}不在可选范围内。`, path);
          break;
        }
        case 'multiSelect': {
          const allowed = new Set((meta.options ?? []).map((option) => option.value));
          if (!Array.isArray(value)) add('error', `${label}必须为多选列表。`, path);
          else {
            if (meta.minItems !== undefined && value.length < meta.minItems) add('error', `${label}至少选择 ${meta.minItems} 项。`, path);
            if (new Set(value).size !== value.length) add('error', `${label}不能重复选择。`, path);
            for (const item of value) if (typeof item !== 'string' || !allowed.has(item)) add('error', `${label}包含非法选项「${String(item)}」。`, path);
          }
          break;
        }
        case 'list':
        case 'rareList':
          validateList(meta, value, add, label, path);
          break;
        case 'weights4': {
          if (!isRec(value)) {
            add('error', `${label}必须为四项权重对象。`, path);
            break;
          }
          let sum = 0;
          for (const key of WEIGHTS4_KEYS) {
            const item = value[key];
            if (typeof item !== 'number' || !Number.isFinite(item) || item < 0) add('error', `${label}的每项权重必须为非负数值。`, path);
            else sum += item;
          }
          if (sum <= 0) add('error', `${label}的权重之和必须大于 0。`, path);
          break;
        }
        default:
          break;
      }
    }
  }
}

/** 跨字段校验条目：返回问题消息（null 表示通过），可附带修复函数供自动修复使用。 */
export interface RuleCrossCheck {
  id: string;
  group: RuleGroupId;
  severity: 'error' | 'warn';
  check: (rules: ModeRules, config: GameConfig) => string | null;
  fix?: (rules: ModeRules, config: GameConfig) => boolean;
}

// 构造跨字段校验条目：把消息与字段路径拼成体检回调。
function cross(
  id: string,
  group: RuleGroupId,
  severity: 'error' | 'warn',
  check: RuleCrossCheck['check'],
  fix?: RuleCrossCheck['fix'],
): RuleCrossCheck {
  return { id, group, severity, check, fix };
}

/** 跨字段与依赖配置内容（波次数量、起始牌组）的校验规则。 */
export const RULE_CROSS_CHECKS: RuleCrossCheck[] = [
  cross('pacing-elite-not-boss', 'pacing', 'warn', (r) => {
    // 与运行期 isPacingEliteWave/isPacingBossWave 的 Math.round 取整口径一致，小数 bossWave 也能检出重合。
    const bossRounded = Math.round(r.pacing.bossWave);
    return r.pacing.eliteWaves.some((wave) => Math.round(wave) === bossRounded) ? '精英波次列表不应包含首领波次。' : null;
  }),
  cross('pacing-breather-not-boss', 'pacing', 'warn', (r) =>
    r.pacing.breatherEnabled && Math.round(r.pacing.breatherAfterWave) + 1 === Math.round(r.pacing.bossWave)
      ? `喘息波（第 ${Math.round(r.pacing.breatherAfterWave) + 1} 波）不应与首领波次（第 ${Math.round(r.pacing.bossWave)} 波）相同。`
      : null),
  cross('loot-boss-rarity-order', 'lootRules', 'warn', (r) =>
    r.lootRules.bossMinRarity > r.lootRules.finalBossMinRarity ? '小首领最低稀有度不应高于终局首领最低稀有度。' : null),
  cross('tower-upgrade-length', 'tower', 'error', (r) => {
    // 与自动修复和运行期一致，先对最高等级取整再计算所需升级项数量，避免小数等级导致长度校验误报。
    const need = Math.max(0, Math.round(r.tower.maxLevel) - 1);
    if (r.tower.upgradeCostPct.length !== need) return `升级费用比例需要 ${need} 项（最高等级 − 1）。`;
    if (r.tower.upgradeDamageMul.length !== need) return `升级伤害倍率需要 ${need} 项（最高等级 − 1）。`;
    if (r.tower.upgradeRangeBonus.length !== need) return `升级射程加成需要 ${need} 项（最高等级 − 1）。`;
    if (r.tower.upgradeHasteBonus.length !== need) return `升级攻速加成需要 ${need} 项（最高等级 − 1）。`;
    return null;
  }, (r) => {
    const need = Math.max(0, Math.round(r.tower.maxLevel) - 1);
    const defaults = cloneRuleGroups().tower;
    let changed = false;
    for (const key of ['upgradeCostPct', 'upgradeDamageMul', 'upgradeRangeBonus', 'upgradeHasteBonus'] as const) {
      const list = r.tower[key];
      if (list.length === need) continue;
      if (need === 0) {
        r.tower[key] = [];
        changed = true;
        continue;
      }
      if (list.length > need) {
        r.tower[key] = list.slice(0, need);
        changed = true;
        continue;
      }
      // 长度不足时按默认列表补齐，保留作者已填写的项，避免 maxLevel 调高后数组长度不符。
      const next = [...list];
      const fallbackList = defaults[key] as number[];
      for (let index = next.length; index < need; index += 1) {
        const fallback = fallbackList[index];
        next.push(typeof fallback === 'number' ? fallback : next[next.length - 1] ?? 1);
      }
      r.tower[key] = next;
      changed = true;
    }
    return changed;
  }),
  cross('tower-maze-size', 'tower', 'error', (r) =>
    r.tower.path === 'maze' && (r.tower.mazeCols * r.tower.mazeCell > 1440 || r.tower.mazeRows * r.tower.mazeCell > 816)
      ? '迷宫尺寸超出场地范围（列 × 格宽 ≤ 1440，行 × 格高 ≤ 816）。'
      : null),
  cross('extraction-bag-total', 'extraction', 'warn', (r) =>
    r.extraction.bagCap + r.extraction.safeSlots > 20 ? '背包与安全箱总格数超过 20，界面可能放不下。' : null),
  cross('extraction-death-full-drop', 'extraction', 'warn', (r) =>
    r.extraction.deathDropPct >= 1 ? '阵亡将失去全部背包物品。' : null),
  cross('gamble-bet-range', 'gamble', 'error', (r) =>
    r.gamble.betMin >= r.gamble.betMax ? '最低押注必须小于最高押注。' : null,
    (r) => {
      if (r.gamble.betMin < r.gamble.betMax) return false;
      r.gamble.betMax = Math.min(5000, r.gamble.betMin + 10);
      return true;
    }),
  cross('gamble-payout-order', 'gamble', 'error', (r) => {
    if (r.gamble.winPayout > r.gamble.blackjackPayout) return '普通胜返还倍率不能高于黑杰克返还倍率。';
    if (r.gamble.multStart > r.gamble.multMax) return '初始倍率不能高于倍率上限。';
    if (r.gamble.surrenderLowMax >= 20) return '收手低档上限点数必须小于 20。';
    return null;
  }, (r) => {
    let changed = false;
    if (r.gamble.winPayout > r.gamble.blackjackPayout) { r.gamble.blackjackPayout = Math.min(5, round(r.gamble.winPayout + 0.5, 1)); changed = true; }
    if (r.gamble.multStart > r.gamble.multMax) { r.gamble.multMax = Math.min(20, round(r.gamble.multStart + 0.5, 1)); changed = true; }
    if (r.gamble.surrenderLowMax >= 20) { r.gamble.surrenderLowMax = 19; changed = true; }
    return changed;
  }),
  cross('deck-floor-layout', 'deck', 'error', (r, c) => {
    if (r.deck.bossFloor > r.deck.floors) return '首领层不能超过总层数。';
    if (r.deck.eliteFloors.includes(r.deck.bossFloor)) return '精英层不能包含首领层。';
    if (r.deck.campFloors.includes(r.deck.bossFloor)) return '营地层不能包含首领层。';
    if (r.deck.eliteFloors.some((floor) => floor > r.deck.floors) || r.deck.campFloors.some((floor) => floor > r.deck.floors)) return '精英层/营地层不能超过总层数。';
    const deckSize = c.deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
    if (r.deck.startingDeckSize !== deckSize) return `起始牌组张数（${r.deck.startingDeckSize}）与起始牌组实际张数（${deckSize}）不一致。`;
    return null;
  }, (r, c) => {
    let changed = false;
    const floors = Math.max(4, Math.min(20, Math.round(r.deck.floors)));
    if (r.deck.floors !== floors) { r.deck.floors = floors; changed = true; }
    const bossFloor = Math.max(4, Math.min(floors, Math.round(r.deck.bossFloor)));
    if (r.deck.bossFloor !== bossFloor) { r.deck.bossFloor = bossFloor; changed = true; }
    for (const key of ['eliteFloors', 'campFloors'] as const) {
      const fixed = Array.from(new Set(r.deck[key].map((n) => Math.round(n)).filter((n) => n >= 1 && n <= floors && n !== r.deck.bossFloor))).sort((a, b) => a - b).slice(0, 6);
      if (JSON.stringify(fixed) !== JSON.stringify(r.deck[key])) { r.deck[key] = fixed; changed = true; }
    }
    const deckSize = c.deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
    if (deckSize > 0 && r.deck.startingDeckSize !== deckSize) { r.deck.startingDeckSize = deckSize; changed = true; }
    return changed;
  }),
  cross('deck-floor-overlap', 'deck', 'warn', (r) =>
    r.deck.campFloors.some((floor) => r.deck.eliteFloors.includes(floor)) ? '营地层与精英层重叠，该层将只按精英战处理。' : null),
  cross('bossrush-blessing-count', 'bossRush', 'error', (r) =>
    r.bossRush.blessingChoiceCount > 6 ? '祝福候选数超过祝福池上限 6。' : null,
    (r) => {
      if (r.bossRush.blessingChoiceCount <= 6) return false;
      r.bossRush.blessingChoiceCount = 6;
      return true;
    }),
  cross('twinboss-warn-window', 'twinBoss', 'error', (r) =>
    r.twinBoss.tokenWarnTime >= r.twinBoss.tokenInterval ? '令牌轮换预警时长必须小于轮换间隔。' : null,
    (r) => {
      if (r.twinBoss.tokenWarnTime < r.twinBoss.tokenInterval) return false;
      r.twinBoss.tokenWarnTime = Math.max(0, round(r.twinBoss.tokenInterval - 0.1, 2));
      return true;
    }),
  cross('twinboss-encounters-waves', 'twinBoss', 'warn', (r, c) => {
    // 双王遭遇表只在首领连战玩法按场次推进；其余玩法由包含两位以上首领的波次触发同场简版，与遭遇组合数无关。
    if (r.mode !== 'bossrush') return null;
    // 遭遇索引最多递增到最后一个含首领条目的编排波次：遭遇表实际只有 TWIN_BOSS_ENCOUNTERS.length 组，超出组合数时钳制。
    const waveCount = c.waves.filter((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-'))).length;
    if (waveCount <= 0) return null;
    const encounters = Math.max(1, Math.min(TWIN_BOSS_ENCOUNTERS.length, Math.round(r.twinBoss.encounters)));
    if (encounters > waveCount) {
      return `双王遭遇组合数（${encounters}）多于首领波次数（${waveCount}），第 ${waveCount + 1} 组之后的遭遇不会出现，请补齐首领波次或把组合数降到 ${waveCount} 以内。`;
    }
    if (encounters < waveCount) {
      return `双王遭遇组合数（${encounters}）少于首领波次数（${waveCount}），多出的场次会循环复用最后一组遭遇。`;
    }
    return null;
  }),
  cross('killrush-tier-order', 'killRush', 'error', (r) => {
    // 运行期层数上限按 Math.round 取整、档位层数用整数层比较，因此最高档可达的真实条件是 ceil(tierStacks[2]) <= round(maxStacks)。
    const tiers = r.killRush.tierStacks;
    if (tiers.length === 3 && Math.ceil(tiers[2]) > Math.round(r.killRush.maxStacks)) return '档位层数不能超过层数上限。';
    return null;
  }, (r) => {
    // 一键修复：最高档位层数超过层数上限时抬升上限（按运行期取整口径），保证错误级校验被自动修复收敛。
    const tiers = r.killRush.tierStacks;
    const top = tiers.length === 3 ? Math.ceil(tiers[2]) : 0;
    if (!(top > Math.round(r.killRush.maxStacks))) return false;
    r.killRush.maxStacks = Math.min(50, Math.max(Math.round(r.killRush.maxStacks), top));
    return true;
  }),
  cross('killrush-decay-warn', 'killRush', 'warn', (r) =>
    r.killRush.decaySeconds < 1.5 ? '断连过快，玩家几乎无法维持连杀层数。' : null),
  cross('cursetrial-first-in-pool', 'curseTrial', 'error', (r) =>
    !r.curseTrial.poolIds.includes(r.curseTrial.firstCurseId) ? '开局首条诅咒必须在诅咒池中。' : null,
    (r) => {
      if (r.curseTrial.poolIds.includes(r.curseTrial.firstCurseId)) return false;
      r.curseTrial.firstCurseId = r.curseTrial.poolIds[0] ?? 'bloodmoon';
      return true;
    }),
  cross('cursetrial-mult-range', 'curseTrial', 'error', (r) =>
    r.curseTrial.multMin > r.curseTrial.multMax ? '总倍率下限不能高于上限。' : r.curseTrial.multMin > 1 || r.curseTrial.multMax < 1 ? '总倍率区间必须包含 1。' : null),
  cross('elitecarnival-category-sum', 'eliteCarnival', 'warn', (r, c) => {
    // 与运行期共用有效上限计算：类别上限、词缀池可用条目与 affixMaxCount 均先取整后再判断，避免小数配置误报。
    const want = Math.max(1, Math.min(4, Math.round(r.eliteCarnival.affixMaxCount)));
    const effective = eliteAffixEffectiveMax(r);
    // 与教练/编辑器/导出一致：全部波次早于 minWaveFor3 时运行期词缀条数上限再按 2 封顶。
    const earlyOnly = c.waves.length > 0 && c.waves.length < r.eliteCarnival.minWaveFor3;
    const runMax = earlyOnly ? Math.min(2, effective) : effective;
    if (effective < want) {
      return earlyOnly
        ? `当前类别上限与可用词缀最多只能携带 ${effective} 条词缀，且全部波次早于第 ${r.eliteCarnival.minWaveFor3} 波实际最多 ${runMax} 条（词缀数上限 ${want}），部分组合无法生成。`
        : `当前类别上限与可用词缀最多只能携带 ${effective} 条词缀（词缀数上限 ${want}），部分组合无法生成。`;
    }
    if (earlyOnly && runMax < want) {
      return `全部波次早于第 ${r.eliteCarnival.minWaveFor3} 波，精英实际最多携带 ${runMax} 条词缀（词缀数上限 ${want}），更高条数组合不会出现。`;
    }
    return null;
  }),
  cross('elitecarnival-king-wave', 'eliteCarnival', 'warn', (r, c) =>
    r.eliteCarnival.kingEnabled && Math.round(r.eliteCarnival.kingWave) > c.waves.length ? '精英之王波次超过编排波次数。' : null),
  cross('gatedraft-tier-order', 'gateDraft', 'error', (r) =>
    r.gateDraft.rarityTier3StartWave <= r.gateDraft.rarityTier2StartWave ? '第三档起始波必须晚于第二档起始波。' : null,
    (r) => {
      if (r.gateDraft.rarityTier3StartWave > r.gateDraft.rarityTier2StartWave) return false;
      r.gateDraft.rarityTier3StartWave = Math.min(30, r.gateDraft.rarityTier2StartWave + 1);
      return true;
    }),
  cross('challenge-rank-order', 'challengeScore', 'error', (r) => {
    const c = r.challengeScore;
    if (!(c.rankS > c.rankA && c.rankA > c.rankB && c.rankB > c.rankC)) return '评级阈值必须满足 S > A > B > C。';
    if (Math.abs(c.weightTime + c.weightSurvival + c.weightCombo + c.weightNoHit - 100) > 1e-6) return '四项评分权重之和必须等于 100。';
    if (c.survivalDamageFullPct >= c.survivalDamageZeroPct) return '承伤满分比例必须小于零分比例。';
    return null;
  }, (r) => {
    const c = r.challengeScore;
    let changed = false;
    if (!(c.rankS > c.rankA && c.rankA > c.rankB && c.rankB > c.rankC)) {
      c.rankS = 90; c.rankA = 75; c.rankB = 58; c.rankC = 40; changed = true;
    }
    if (Math.abs(c.weightTime + c.weightSurvival + c.weightCombo + c.weightNoHit - 100) > 1e-6) {
      c.weightTime = 40; c.weightSurvival = 25; c.weightCombo = 20; c.weightNoHit = 15; changed = true;
    }
    if (c.survivalDamageFullPct >= c.survivalDamageZeroPct) { c.survivalDamageFullPct = 0.15; c.survivalDamageZeroPct = 0.85; changed = true; }
    if (c.noHitScore + c.fullClearScore > c.weightNoHit) {
      const scale = c.weightNoHit / Math.max(1, c.noHitScore + c.fullClearScore);
      c.noHitScore = Math.floor(c.noHitScore * scale);
      c.fullClearScore = c.weightNoHit - c.noHitScore;
      changed = true;
    }
    return changed;
  }),
  cross('challenge-nohit-budget', 'challengeScore', 'warn', (r) =>
    r.challengeScore.noHitScore + r.challengeScore.fullClearScore > r.challengeScore.weightNoHit
      ? '无伤得分与全清得分之和超过无伤分权重。'
      : null),
  cross('escortpush-checkpoint-layout', 'escortPush', 'error', (r) => {
    // 检查点按段末分布，最后一个检查点不能落在终点（终点直接结算胜利），因此检查点数必须小于推进段数。
    // 与运行时口径一致先取整再比较，避免小数配置在引擎取整后越界。
    const segments = Math.max(1, Math.round(r.escortPush.segments));
    const checkpoints = Math.max(0, Math.round(r.escortPush.checkpoints));
    const bossAtSegment = Math.round(r.escortPush.bossAtSegment);
    if (checkpoints >= segments && checkpoints > 0) return '检查点数必须小于推进段数（终点不作为检查点）。';
    if (bossAtSegment > segments) return '拦截首领段不能超过推进段数。';
    return null;
  }, (r) => {
    let changed = false;
    const segments = Math.max(1, Math.round(r.escortPush.segments));
    const checkpoints = Math.max(0, Math.round(r.escortPush.checkpoints));
    const bossAtSegment = Math.round(r.escortPush.bossAtSegment);
    if (checkpoints >= segments && checkpoints > 0) {
      r.escortPush.checkpoints = Math.max(0, segments - 1);
      changed = true;
    }
    if (bossAtSegment > segments) { r.escortPush.bossAtSegment = segments; changed = true; }
    return changed;
  }),
  cross('escortpush-radius-warn', 'escortPush', 'warn', (r) =>
    r.escortPush.contestRadius >= r.escortPush.pushRadius ? '阻挡半径不小于推车半径，可能要清光全场敌人才推进。' : null),
  cross('capturescore-pace-warn', 'captureScore', 'warn', (r) =>
    r.captureScore.scorePerSecond > 0 && r.captureScore.targetScore / r.captureScore.scorePerSecond >= 150
      ? '目标分数在默认 150 秒时限内可能无法达到。'
      : null),
  // 提醒级仅提示、不挂自动修复：运行期已按发射间隔封顶，保留作者原值，避免一键修复错误时静默改动仅属于提醒的平衡设定。
  cross('survival-barrage-warn-window', 'survivalTimeline', 'warn', (r) =>
    r.survivalTimeline.barrageWarnSeconds > r.survivalTimeline.barrageInterval
      ? '弹幕预警时长超过发射间隔，实际预警提前量按发射间隔封顶，可按需调整。'
      : null),
  cross('survival-elite-supply-conflict', 'survivalTimeline', 'error', (r) =>
    r.survivalTimeline.supplyAtPct.some((pct) => Math.abs(pct - r.survivalTimeline.eliteSurgeAtPct) < 1e-6)
      ? '精英潮进度点不能与补给进度点相同。'
      : null,
    (r) => {
      const supply = r.survivalTimeline.supplyAtPct;
      const conflict = (value: number) => supply.some((pct) => Math.abs(pct - value) < 1e-6);
      if (!conflict(r.survivalTimeline.eliteSurgeAtPct)) return false;
      // 以 0.01 为步长在 0.05–0.95 范围内寻找不与任何补给进度点重合的新位置，优先向上、再向下，避免固定 +0.01 再次撞点或封顶失效。
      const current = r.survivalTimeline.eliteSurgeAtPct;
      let candidate: number | null = null;
      for (let step = 1; step <= 90 && candidate === null; step += 1) {
        const up = round(current + step * 0.01, 2);
        if (up <= 0.95 && !conflict(up)) {
          candidate = up;
          break;
        }
        const down = round(current - step * 0.01, 2);
        if (down >= 0.05 && !conflict(down)) {
          candidate = down;
          break;
        }
      }
      if (candidate === null) return false;
      r.survivalTimeline.eliteSurgeAtPct = candidate;
      return true;
    }),
];

/** 运行期门槛：规则组在其适用玩法列表内且 enabled 时才真正生效（供引擎与界面共用）。 */
export function isRuleGroupActive(rules: ModeRules, group: RuleGroupId): boolean {
  const groupValue = rules[group] as { enabled?: boolean } | undefined;
  if (!groupValue?.enabled) return false;
  const meta = RULE_GROUPS.find((item) => item.id === group);
  return !!meta && meta.modes.includes(rules.mode);
}

/** 列出已启用的规则组（不限玩法，仅看 enabled 开关），供模板校验与进度面板使用。 */
export function enabledRuleGroupIds(rules: RuleGroups): RuleGroupId[] {
  return RULE_GROUP_IDS.filter((group) => (rules[group] as { enabled?: boolean }).enabled === true);
}

/**
 * 自动修复规则组：按元数据裁剪越界值、修复列表长度/升序/权重和，再执行跨字段修复。
 * 只修复 `enabled === true` 的组，关闭组保持原样以免误改模板预填数值。返回是否有改动。
 */
export function autoFixRuleGroups(rules: ModeRules, config: GameConfig): boolean {
  const before = JSON.stringify(rules);
  const raw = rules as unknown as Record<string, Record<string, unknown>>;
  const normalized = normalizeRuleGroups(raw) as unknown as Record<string, Record<string, unknown>>;
  for (const group of RULE_GROUP_IDS) {
    const target = raw[group];
    if (!isRec(target) || target.enabled !== true) continue;
    const fixed = normalized[group];
    for (const meta of RULE_FIELDS_BY_GROUP[group]) {
      if (meta.path === 'enabled') continue;
      if (meta.type === 'list' || meta.type === 'rareList') {
        let value = fixed[meta.path] as number[] | null;
        if (Array.isArray(value)) {
          let list = [...value];
          if (meta.ascending) list = list.sort((a, b) => a - b);
          if (meta.maxItems !== undefined) list = list.slice(0, meta.maxItems);
          // 权重类列表（约定和为 sum）按比例缩放并修正舍入误差，保证总和精确等于目标值；全 0 权重均分为合法权重。
          const targetSum = meta.sum;
          if (targetSum !== undefined && list.length === meta.exactLength && list.length > 0) {
            const sum = list.reduce((total, item) => total + item, 0);
            if (Math.abs(sum - targetSum) > 1e-6) {
              let scaled: number[];
              if (sum > 0) {
                scaled = list.map((item) => Math.round((item / sum) * targetSum));
              } else {
                // 权重全为 0：按目标总和尽可能均分，余数从首项起逐项 +1。
                const base = Math.floor(targetSum / list.length);
                let remainder = targetSum - base * list.length;
                scaled = list.map(() => {
                  if (remainder > 0) {
                    remainder -= 1;
                    return base + 1;
                  }
                  return base;
                });
              }
              const itemMin = Math.max(0, typeof meta.itemMin === 'number' ? meta.itemMin : 0);
              const itemMax = typeof meta.itemMax === 'number' ? meta.itemMax : targetSum;
              const clampItem = (value: number) => Math.min(itemMax, Math.max(itemMin, value));
              // 把舍入差按 1 的步长逐项摊到仍处于合法区间内的元素上，避免首项为 0 时负差被 Math.max 吞掉导致总和偏离目标值。
              let diff = targetSum - scaled.reduce((total, item) => total + item, 0);
              let guard = 0;
              while (diff !== 0 && guard < 1000) {
                let adjusted = false;
                for (let index = 0; index < scaled.length && diff !== 0; index += 1) {
                  const next = clampItem(scaled[index] + Math.sign(diff));
                  if (next === scaled[index]) continue;
                  diff -= next - scaled[index];
                  scaled[index] = next;
                  adjusted = true;
                }
                guard += 1;
                if (!adjusted) break;
              }
              list = scaled;
            }
          }
          if (meta.ascending) list = list.sort((a, b) => a - b);
          value = list;
        }
        target[meta.path] = meta.type === 'rareList' && value === null ? null : value;
      } else {
        target[meta.path] = fixed[meta.path];
      }
    }
  }
  for (const item of RULE_CROSS_CHECKS) {
    const groupValue = raw[item.group];
    if (!isRec(groupValue) || groupValue.enabled !== true) continue;
    if (item.fix) item.fix(rules, config);
  }
  return JSON.stringify(rules) !== before;
}

/** 规则列表字段编辑用：把列表项夹取到字段范围并保留最多 4 位小数（百分比/权重类小数不被取整破坏），ascending 字段按升序整理。 */
export function normalizeRuleListValue(meta: Pick<RuleFieldMeta, 'itemMin' | 'itemMax' | 'ascending'>, list: number[]): number[] {
  const itemMin = meta.itemMin ?? 0;
  const itemMax = meta.itemMax ?? 100;
  let next = list.map((value) => {
    const clamped = Math.min(itemMax, Math.max(itemMin, value));
    return Math.round(clamped * 10000) / 10000;
  });
  if (meta.ascending) next = next.slice().sort((a, b) => a - b);
  return next;
}

// ---------------------------------------------------------------------------
// 规则类恩赐的键白名单与文案模板
// ---------------------------------------------------------------------------

/** 全部 79 个规则类恩赐键的只读白名单（顺序与 `RuleBoonKey` 联合类型一致）。 */
export const RULE_BOON_KEYS: RuleBoonKey[] = [
  'healOnWaveClearPct', 'lootLuck', 'killRushDecayBonus', 'killRushAttackPerStackBonus', 'lifestealAtStacksPct',
  'killRushShockwaveRadiusPct', 'bossKillAttackPct', 'bossKillHealExtraPct', 'bossKillShieldPct', 'bossExecuteDamagePct',
  'postKillDamagePct', 'tokenHolderDamageTakenPct', 'enrageAttackSpeedPct', 'aoeDamagePct', 'eliteDamagePct',
  'antiShieldDamagePct', 'eliteGoldPct', 'eliteKillHealPct', 'eliteHpPct', 'eliteDamageTakenPct',
  'trialAttackPerCursePct', 'trialLevelDamageTakenPct', 'trialCritDamagePct', 'endlessMovePerCyclePct', 'endlessChestGoldPct',
  'endlessChestHealPct', 'towerDamagePct', 'towerRangePct', 'clearGoldPct', 'frostSlowPct',
  'frostSlowDurationPct', 'mortarArmorBonusPct', 'towerHasteOnBossPct', 'rebuildCostPct', 'poisonTowerDamagePct',
  'chainTargetsBonus', 'coreDamageTakenPct', 'supplyHealPct', 'barrageDamageTakenPct', 'lowHpMovePct',
  'finalWindowDamagePct', 'channelSpeedPct', 'safeSlotsBonus', 'extractChannelSpeedPct', 'extractGoldLossPct',
  'extractGoldPct', 'escortPushRadiusPct', 'escortGuardDamagePct', 'escortFlameRegenPerSec', 'escortRollbackRatePct',
  'escortRollbackDelayBonus', 'escortFlameThornsPct', 'captureZoneAttackSpeedPct', 'doubleZoneDamagePct', 'captureDecayPct',
  'captureZoneMovePct', 'gateGoldPct', 'gateRefreshDiscountPct', 'skillSlowPct', 'critSplashPct',
  'shieldGainHealPct', 'executeThresholdBonus', 'bonusTimeSec', 'comboMaxBonus', 'survivalScorePct',
  'comboWindowBonus', 'slotRareWeightPct', 'pushBecomesWin', 'slotGoldPct', 'multSymbolPct',
  'cashOutKeepPct', 'bankruptBonus', 'thornOnHit', 'refundEnergyOnBigCard', 'healAfterBattlePct',
  'extraDrawPerTurn', 'blockRetainPct', 'rareWeightPct', 'luck',
];

const RULE_BOON_KEY_SET = new Set<string>(RULE_BOON_KEYS);

/** 判断任意字符串是否为合法的规则类恩赐键。 */
export function isRuleBoonKey(value: unknown): value is RuleBoonKey {
  return typeof value === 'string' && RULE_BOON_KEY_SET.has(value);
}

/** 值为绝对值（不做 ×100% 展示）的规则键；其余键按百分比展示。 */
const RULE_BOON_FLAT_KEYS = new Set<RuleBoonKey>([
  'lootLuck', 'chainTargetsBonus', 'safeSlotsBonus', 'escortRollbackDelayBonus', 'bonusTimeSec',
  'bankruptBonus', 'thornOnHit', 'refundEnergyOnBigCard', 'extraDrawPerTurn', 'pushBecomesWin', 'comboWindowBonus', 'luck',
]);

/** 规则类恩赐文案模板（`{v}` 为数值占位符，由 `describeRuleBoon` 填充）。 */
export const RULE_BOON_TEXT: Record<RuleBoonKey, string> = {
  healOnWaveClearPct: '清波回复 {v} 最大生命',
  lootLuck: '掉落幸运 +{v}',
  killRushDecayBonus: '断连时间 +{v} 秒',
  killRushAttackPerStackBonus: '每层额外攻速 +{v}',
  lifestealAtStacksPct: '连杀 ≥10 层时吸血 +{v}',
  killRushShockwaveRadiusPct: '15 层冲击波范围 +{v}',
  bossKillAttackPct: '击杀首领后攻击 +{v}（6 秒）',
  bossKillHealExtraPct: '击杀首领额外回血 +{v}',
  bossKillShieldPct: '击杀首领获得 {v} 最大生命护盾',
  bossExecuteDamagePct: '对低血首领伤害 +{v}',
  postKillDamagePct: '击杀一位双王后伤害 +{v}',
  tokenHolderDamageTakenPct: '持令牌首领对你伤害 {v}',
  enrageAttackSpeedPct: '伙伴狂暴时攻速 +{v}',
  aoeDamagePct: '范围技能伤害 +{v}',
  eliteDamagePct: '对精英伤害 +{v}',
  antiShieldDamagePct: '对护盾/再生目标伤害 +{v}',
  eliteGoldPct: '精英金币 +{v}',
  eliteKillHealPct: '击杀精英额外回复 {v} 最大生命',
  eliteHpPct: '精英生命 +{v}（风险）',
  eliteDamageTakenPct: '精英受伤 +{v}（风险）',
  trialAttackPerCursePct: '每层诅咒攻击 +{v}',
  trialLevelDamageTakenPct: '试炼等级 ≥3 减伤 {v}',
  trialCritDamagePct: '试炼等级 ≥5 暴伤 +{v}',
  endlessMovePerCyclePct: '每通过一轮移速 +{v}',
  endlessChestGoldPct: '轮回宝箱金币 +{v}',
  endlessChestHealPct: '轮回宝箱回血 +{v}',
  towerDamagePct: '塔伤害 +{v}',
  towerRangePct: '塔射程 +{v}',
  clearGoldPct: '清波金币 +{v}',
  frostSlowPct: '冰霜塔减速 +{v}',
  frostSlowDurationPct: '冰霜塔减速时长 +{v}',
  mortarArmorBonusPct: '重炮对护盾/护甲伤害 +{v}',
  towerHasteOnBossPct: '首领出现时塔攻速 +{v}',
  rebuildCostPct: '塔重建费用 {v}',
  poisonTowerDamagePct: '毒雾塔伤害 +{v}',
  chainTargetsBonus: '雷电塔连锁目标 +{v}',
  coreDamageTakenPct: '核心受伤 {v}',
  supplyHealPct: '补给回复 +{v}',
  barrageDamageTakenPct: '弹幕受伤 {v}',
  lowHpMovePct: '低血移速 +{v}',
  finalWindowDamagePct: '最后 15 秒伤害 +{v}',
  channelSpeedPct: '搜刮读条速度 +{v}',
  safeSlotsBonus: '安全箱 +{v} 格',
  extractChannelSpeedPct: '撤离读条速度 +{v}',
  extractGoldLossPct: '阵亡金币损失 {v}',
  extractGoldPct: '撤离结算金币 +{v}',
  escortPushRadiusPct: '推车判定半径 +{v}',
  escortGuardDamagePct: '灵火旁伤害 +{v}',
  escortFlameRegenPerSec: '灵火每秒回复 +{v}',
  escortRollbackRatePct: '灵火回滚速率 {v}',
  escortRollbackDelayBonus: '灵火回滚延迟 +{v} 秒',
  escortFlameThornsPct: '灵火受击反弹 {v}',
  captureZoneAttackSpeedPct: '占点期间攻速 +{v}',
  doubleZoneDamagePct: '双阵期间伤害 +{v}',
  captureDecayPct: '占点进度衰减 {v}',
  captureZoneMovePct: '据点内移速 +{v}',
  gateGoldPct: '门内金币 +{v}',
  gateRefreshDiscountPct: '刷新费用 {v}',
  skillSlowPct: '技能命中减速 +{v}（共鸣）',
  critSplashPct: '暴击溅射 {v}（共鸣）',
  shieldGainHealPct: '获得护盾时回复 {v}（共鸣）',
  executeThresholdBonus: '处决阈值 +{v}（共鸣）',
  bonusTimeSec: '挑战剩余时间 +{v} 秒',
  comboMaxBonus: '连击倍率上限 +{v}',
  survivalScorePct: '生存分 +{v}',
  comboWindowBonus: '连杀计时窗口 +{v} 秒',
  slotRareWeightPct: '老虎机稀有以上权重 +{v}',
  pushBecomesWin: '21 点平局改判胜',
  slotGoldPct: '老虎机金币结算 +{v}',
  multSymbolPct: '倍率类符号效果 +{v}',
  cashOutKeepPct: '收手保留押注 +{v}',
  bankruptBonus: '破产救济金 +{v} 筹码',
  thornOnHit: '每回合首次受击反伤 {v}',
  refundEnergyOnBigCard: '2 费以上牌返还 {v} 能量',
  healAfterBattlePct: '战斗胜利回复 {v} 最大生命',
  extraDrawPerTurn: '每回合额外抽 {v} 张牌',
  blockRetainPct: '回合开始保留 {v} 格挡',
  rareWeightPct: '稀有牌权重 +{v}',
  luck: '综合幸运 +{v}',
};

// 把数值格式化为整数或一位小数的百分数文本（0.125 → "12.5%"）。
function formatPctValue(value: number): string {
  const pct = Math.round(value * 100 * 10) / 10;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
}

// 把数值格式化为去掉多余小数位的原始文本。
function formatRawValue(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/** 生成规则类恩赐的展示文案：按值类型格式化后填充模板。 */
export function describeRuleBoon(key: RuleBoonKey, value: number): string {
  const text = RULE_BOON_TEXT[key] ?? key;
  const formatted = RULE_BOON_FLAT_KEYS.has(key) ? formatRawValue(value) : formatPctValue(value);
  return text.replace('{v}', formatted);
}

/** 按当前已拥有恩赐汇总规则类加成：`value × stacks` 加算，`extraEffects` 一并累加。 */
export function collectRuleBonus(
  boons: Array<{ id: string; effect: RuleBoonKey extends never ? never : { kind: string; key?: string; value?: number }; extraEffects?: Array<{ kind: string; key?: string; value?: number }> }>,
  active: Array<{ id: string; stacks: number }>,
): Partial<Record<RuleBoonKey, number>> {
  const bonus: Partial<Record<RuleBoonKey, number>> = {};
  const byId = new Map(boons.map((boon) => [boon.id, boon]));
  const addEffect = (effect: { kind: string; key?: string; value?: number } | undefined, times: number): void => {
    if (!effect || effect.kind !== 'rule' || !isRuleBoonKey(effect.key)) return;
    const value = typeof effect.value === 'number' && Number.isFinite(effect.value) ? effect.value : 0;
    bonus[effect.key] = round((bonus[effect.key] ?? 0) + value * times, 6);
  };
  for (const entry of active) {
    const boon = byId.get(entry.id);
    if (!boon || entry.stacks <= 0) continue;
    addEffect(boon.effect as { kind: string; key?: string; value?: number }, entry.stacks);
    for (const extra of boon.extraEffects ?? []) addEffect(extra, entry.stacks);
  }
  return bonus;
}
