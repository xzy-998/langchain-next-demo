// 每日挑战词缀：按日期确定性地抽取两条词缀，让每日榜拥有统一的挑战条件。

export type DailyModifierId =
  | 'enemy_haste'
  | 'gold_rush'
  | 'frenzy'
  | 'elite_invasion'
  | 'glass_cannon'
  | 'melee_only'
  | 'blood_tax'
  | 'swift_stride';

export interface DailyModifierDef {
  id: DailyModifierId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

// 每日挑战词缀池：包含全局增益、全局减益与玩法限制三类效果。
export const DAILY_MODIFIERS: DailyModifierDef[] = [
  {
    id: 'enemy_haste',
    name: '疾行敌潮',
    glyph: '疾',
    color: 0xff8a5c,
    desc: '敌人移动速度 +15%，金币获取 +25%。',
  },
  {
    id: 'gold_rush',
    name: '黄金狂潮',
    glyph: '金',
    color: 0xffd166,
    desc: '金币获取翻倍，敌人生命 +12%。',
  },
  {
    id: 'frenzy',
    name: '狂热战意',
    glyph: '狂',
    color: 0xff6b6b,
    desc: '攻击速度 +20%，自身受到的伤害 +15%。',
  },
  {
    id: 'elite_invasion',
    name: '精英入侵',
    glyph: '冠',
    color: 0xc58bff,
    desc: '传送门有 25% 概率刷出精英，装备幸运 +15。',
  },
  {
    id: 'glass_cannon',
    name: '琉璃之刃',
    glyph: '璃',
    color: 0x8fdcff,
    desc: '造成的伤害 +25%，自身受到的伤害 +20%。',
  },
  {
    id: 'melee_only',
    name: '近战禁令',
    glyph: '禁',
    color: 0xedbf70,
    desc: '普攻只能近战挥砍（灵弓流派亦然），近战伤害 +25%。',
  },
  {
    id: 'blood_tax',
    name: '枯血税',
    glyph: '税',
    color: 0xd94f5c,
    desc: '受到的治疗效果 -30%，金币获取 +25%。',
  },
  {
    id: 'swift_stride',
    name: '轻装疾行',
    glyph: '轻',
    color: 0x7fe3a8,
    desc: '移动速度 +15%，敌人生命 +10%。',
  },
];

// 每日词缀每天固定抽取两条。
export const DAILY_MODIFIER_COUNT = 2;

// 将日期字符串散列为 32 位无符号整数种子。
export function dailyDateSeed(dateKey: string): number {
  let hash = 2166136261;
  for (let index = 0; index < dateKey.length; index += 1) {
    hash ^= dateKey.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// 按日期确定性抽取当日词缀，同一天多次调用返回完全一致的结果；count 省略时取默认两条。
export function getDailyModifiers(dateKey: string, count = DAILY_MODIFIER_COUNT): DailyModifierId[] {
  const pool = DAILY_MODIFIERS.map((item) => item.id);
  let state = dailyDateSeed(dateKey) || 1;
  const next = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const picked: DailyModifierId[] = [];
  const target = Math.max(0, Math.min(Number.isFinite(count) ? Math.floor(count) : DAILY_MODIFIER_COUNT, pool.length));
  while (picked.length < target) {
    const index = Math.floor(next() * pool.length) % pool.length;
    const [id] = pool.splice(index, 1);
    picked.push(id);
  }
  return picked;
}

// 判断任意值是否为受支持的词缀编号，供配置迁移与挑战词缀归一化复用。
export function isDailyModifierId(value: unknown): value is DailyModifierId {
  return typeof value === 'string' && DAILY_MODIFIERS.some((item) => item.id === value);
}

// 按编号查找每日词缀定义。
export function getDailyModifier(id: string): DailyModifierDef | undefined {
  return DAILY_MODIFIERS.find((item) => item.id === id);
}

// 把指定日期的词缀格式化为“名称 · 名称”，供标题页与结算页展示。
export function formatDailyModifiers(dateKey: string): string {
  return getDailyModifiers(dateKey)
    .map((id) => getDailyModifier(id)?.name ?? id)
    .join(' · ');
}

// 把一组词缀编号格式化为展示文本。
export function formatModifierList(ids: DailyModifierId[]): string {
  if (ids.length <= 0) return '';
  return ids.map((id) => getDailyModifier(id)?.name ?? id).join(' · ');
}
