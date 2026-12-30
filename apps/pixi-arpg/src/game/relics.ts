import type { BoonDef } from './types.ts';

// ---------------------------------------------------------------------------
// 其他玩法的圣遗物：塔防 / 攻城、命运赌坊、搜打撤
// 全部为模板专属规则恩赐（exclusive + relic）：不进入通用随机池，由模板按 starting / pool 提供；
// 规则键均取通用 RuleBoonKey（见 rule-meta.ts 的 RULE_BOON_KEYS），与 progression 的 ruleBonus 同键生效。
// ---------------------------------------------------------------------------

/** 塔防（defense）与攻城（siege）共用的一套圣遗物。 */
export const TOWER_RELICS: BoonDef[] = [
  {
    id: 'watchtowerCrest',
    name: '守望者徽章',
    glyph: '望',
    color: 0x5fe3d4,
    desc: '防御塔射程 +8%',
    flavor: '守望者在塔顶站了一辈子，徽章上的眼睛从没眨过。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'towerRangePct', value: 0.08 },
  },
  {
    id: 'luckyFoundry',
    name: '幸运熔炉',
    glyph: '运',
    color: 0xffd166,
    desc: '综合幸运 +8：提升装备掉落稀有度与相关幸运效果',
    flavor: '熔炉里烧出来的每一块铁，都带着一点不该有的好运。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 8 },
  },
  {
    id: 'frostReliquary',
    name: '霜匣圣器',
    glyph: '霜',
    color: 0x8fdcff,
    desc: '冰霜塔减速 +10% · 减速时长 +15%',
    flavor: '匣盖一开，连风都走慢了半拍。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'frostSlowPct', value: 0.1 },
    extraEffects: [{ kind: 'rule', key: 'frostSlowDurationPct', value: 0.15 }],
  },
  {
    id: 'warChest',
    name: '战备金库',
    glyph: '库',
    color: 0xf6c56a,
    desc: '清波金币 +20%',
    flavor: '打仗打的是钱，能提前备好的都是赢面。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'clearGoldPct', value: 0.2 },
  },
  {
    id: 'oathStone',
    name: '守誓石',
    glyph: '誓',
    color: 0x9fe8ff,
    desc: '核心受到的伤害 -12%',
    flavor: '誓言刻在石头上，石头的裂缝替守誓者挨了刀。',
    maxStacks: 1,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'coreDamageTakenPct', value: -0.12 },
  },
];

/** 命运赌坊（gamble）专属的一套圣遗物。 */
export const GAMBLE_RELICS: BoonDef[] = [
  {
    id: 'luckyClover',
    name: '四叶圣草',
    glyph: '运',
    color: 0x6fe08a,
    desc: '综合幸运 +6 · 老虎机稀有以上权重 +15%',
    flavor: '四片叶子各守一件事：好运、好运、好运，和更多好运。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 6 },
    extraEffects: [{ kind: 'rule', key: 'slotRareWeightPct', value: 0.15 }],
  },
  {
    id: 'goldGrail',
    name: '黄金圣杯',
    glyph: '杯',
    color: 0xf6c56a,
    desc: '老虎机金币结算 +20%',
    flavor: '杯子是金的，倒进去的酒也像是金的。',
    maxStacks: 3,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'slotGoldPct', value: 0.2 },
  },
  {
    id: 'fateBell',
    name: '命运铃铛',
    glyph: '铃',
    color: 0xffb347,
    desc: '收手保留押注 +15% · 破产救济金 +20 筹码',
    flavor: '铃响一声是收手，响两声是翻本——它很少响两声。',
    maxStacks: 1,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'cashOutKeepPct', value: 0.15 },
    extraEffects: [{ kind: 'rule', key: 'bankruptBonus', value: 20 }],
  },
  {
    id: 'chipIdol',
    name: '筹码圣像',
    glyph: '筹',
    color: 0x9b7bff,
    desc: '倍率类符号效果 +10%',
    flavor: '筹码摞成的小像，对着它拜一拜，倍率就往上跳一跳。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'multSymbolPct', value: 0.1 },
  },
];

/** 搜打撤（bounty）专属的一套圣遗物。 */
export const BOUNTY_RELICS: BoonDef[] = [
  {
    id: 'hunterIdol',
    name: '猎神像',
    glyph: '运',
    color: 0xffd166,
    desc: '综合幸运 +10：搜刮点品质与装备掉落稀有度提升',
    flavor: '猎场的老规矩：先敬神像，再开箱子。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 10 },
  },
  {
    id: 'sealedCase',
    name: '封蜡圣匣',
    glyph: '匣',
    color: 0x5fe3d4,
    desc: '安全箱 +1 格',
    flavor: '封蜡完好，意味着里面的东西还没被人惦记过。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'safeSlotsBonus', value: 1 },
  },
  {
    id: 'swiftFeather',
    name: '疾风之羽',
    glyph: '羽',
    color: 0x8fdcff,
    desc: '搜刮读条速度 +12% · 撤离读条速度 +8%',
    flavor: '风只借给知道什么时候该走的人。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'channelSpeedPct', value: 0.12 },
    extraEffects: [{ kind: 'rule', key: 'extractChannelSpeedPct', value: 0.08 }],
  },
  {
    id: 'goldGoblet',
    name: '聚宝圣杯',
    glyph: '杯',
    color: 0xf6c56a,
    desc: '撤离结算金币 +18%',
    flavor: '杯底刻着一行小字：活着离开的人，才配喝这一口。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'extractGoldPct', value: 0.18 },
  },
];

/** 单个模板的圣遗物配置：开局携带的圣遗物编号与可掉落的圣遗物池。 */
export interface TemplateRelicConfig {
  starting: string;
  pool: BoonDef[];
}

/** 各模板的圣遗物配置（templateId → 开局圣遗物 + 遗物池）；牌组模式沿用 deck.ts 的 DECK_RELICS。 */
export const TEMPLATE_RELICS: Record<string, TemplateRelicConfig> = {
  defense: { starting: 'luckyFoundry', pool: TOWER_RELICS },
  siege: { starting: 'watchtowerCrest', pool: TOWER_RELICS },
  gamble: { starting: 'luckyClover', pool: GAMBLE_RELICS },
  bounty: { starting: 'hunterIdol', pool: BOUNTY_RELICS },
};

// 全部模板圣遗物的去重列表（防御与攻城共用 TOWER_RELICS，按编号去重）。
const ALL_TEMPLATE_RELICS: readonly BoonDef[] = (() => {
  const seen = new Set<string>();
  const list: BoonDef[] = [];
  for (const config of Object.values(TEMPLATE_RELICS)) {
    for (const relic of config.pool) {
      if (seen.has(relic.id)) continue;
      seen.add(relic.id);
      list.push(relic);
    }
  }
  return list;
})();

/** 按模板编号取圣遗物配置（未配置的模板或空值返回 undefined）。 */
export function getTemplateRelics(templateId: string | undefined): TemplateRelicConfig | undefined {
  if (!templateId) return undefined;
  return Object.prototype.hasOwnProperty.call(TEMPLATE_RELICS, templateId) ? TEMPLATE_RELICS[templateId] : undefined;
}

/** 按模板编号取开局携带的圣遗物定义（模板未配置或 starting 不在遗物池中时返回 undefined）。 */
export function getTemplateStartingRelic(templateId: string | undefined): BoonDef | undefined {
  const config = getTemplateRelics(templateId);
  if (!config) return undefined;
  return config.pool.find((relic) => relic.id === config.starting);
}

/** 在指定模板的遗物池中按编号查找圣遗物定义（模板或编号未命中时返回 undefined）。 */
export function findTemplateRelic(templateId: string | undefined, id: string | undefined): BoonDef | undefined {
  if (!id) return undefined;
  const config = getTemplateRelics(templateId);
  if (!config) return undefined;
  return config.pool.find((relic) => relic.id === id);
}

/** 全部模板圣遗物的去重列表（TOWER + GAMBLE + BOUNTY，返回副本，避免调用方改动内部数组）。 */
export function allTemplateRelics(): BoonDef[] {
  return [...ALL_TEMPLATE_RELICS];
}
