import type { WaveEventId } from './types.ts';
import type { Rng } from './rng.ts';

// 余烬祭坛：每 N 波清场后出现，三项祭品随机抽取，效果立即生效且不可撤回。
export type AltarEventId =
  | 'sacrifice'
  | 'trial'
  | 'gambler'
  | 'curse'
  | 'purify'
  | 'forge'
  | 'echo'
  | 'bloodpact';

export interface AltarEventDef {
  id: AltarEventId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
}

/** 血誓之门 / 诅咒契约（下一波诅咒）的统一倍率：事件描述与运行期结算共用同一组系数。 */
export const WAVE_CURSE = {
  speedPct: 0.25,
  damagePct: 0.15,
  hpPct: 0.25,
  goldPct: 0.6,
  luck: 15,
} as const;

// 由 WAVE_CURSE 生成诅咒效果描述，保证文案与实际倍率始终一致。
export function waveCurseDesc(): string {
  return `下一波敌人移速 +${WAVE_CURSE.speedPct * 100}%、生命 +${WAVE_CURSE.hpPct * 100}%、伤害 +${WAVE_CURSE.damagePct * 100}%，但金币获取 +${WAVE_CURSE.goldPct * 100}%、装备幸运 +${WAVE_CURSE.luck}。`;
}

export const ALTAR_EVENTS: AltarEventDef[] = [
  {
    id: 'sacrifice',
    name: '血祭',
    glyph: '血',
    color: 0xff6b6b,
    desc: '失去 18% 当前生命，立刻获得一个随机恩赐。',
    flavor: '“余烬不问代价，只问你是否愿意割舍。”',
  },
  {
    id: 'trial',
    name: '精英试炼',
    glyph: '试',
    color: 0xff8a5c,
    desc: '下一波额外出现 2 名精英敌人，掉落更多战利品。',
    flavor: '“强者的道路，由更强的守门人铺成。”',
  },
  {
    id: 'gambler',
    name: '赌徒宝箱',
    glyph: '赌',
    color: 0xffd166,
    desc: '五成概率赢得大量金币，五成概率失去少量金币。',
    flavor: '“箱子从不说谎——它只是不告诉你里面是什么。”',
  },
  {
    id: 'curse',
    name: '诅咒契约',
    glyph: '咒',
    color: 0xc58bff,
    desc: waveCurseDesc(),
    flavor: '“拿走的每一枚金币，都在暗处记着账。”',
  },
  {
    id: 'purify',
    name: '净化余烬',
    glyph: '净',
    color: 0x9be37a,
    desc: '立刻回复 40% 最大生命值。',
    flavor: '“余烬之中仍有一缕不灭的暖意。”',
  },
  {
    id: 'forge',
    name: '熔炉馈赠',
    glyph: '炉',
    color: 0xff9b4a,
    desc: '立刻获得一件史诗或传说品质装备。',
    flavor: '“祭坛深处，沉睡的熔炉终年不熄。”',
  },
  {
    id: 'echo',
    name: '恩赐回响',
    glyph: '响',
    color: 0x8fdcff,
    desc: '立刻获得一次升级三选一。',
    flavor: '“旧日的回响，在抉择的瞬间重新响起。”',
  },
  {
    id: 'bloodpact',
    name: '血誓',
    glyph: '誓',
    color: 0xd15a5a,
    desc: '最大生命 -10%，攻击力永久 +12%（仅本局）。',
    flavor: '“以血为墨，在裂隙边缘写下自己的名字。”',
  },
];

// 命运之门：选门肉鸽玩法的每波清场后三选一。
export type GateId = 'boon' | 'wealth' | 'heal' | 'armory' | 'power' | 'vitality' | 'curse';

export interface GateDef {
  id: GateId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
}

export const GATE_POOL: GateDef[] = [
  {
    id: 'boon',
    name: '恩赐之门',
    glyph: '恩',
    color: 0x8fdcff,
    desc: '立刻获得一次恩赐三选一。',
    flavor: '门后传来低语，许诺一种新的可能。',
  },
  {
    id: 'wealth',
    name: '财富之门',
    glyph: '财',
    color: 0xffd166,
    desc: '获得一笔随波次增长的金币。',
    flavor: '金币在门缝里堆成斜坡，闪着诱人的光。',
  },
  {
    id: 'heal',
    name: '复苏之门',
    glyph: '愈',
    color: 0x9be37a,
    desc: '立刻回复 35% 最大生命值。',
    flavor: '温热的雾气漫过伤口，疼痛像潮水般退去。',
  },
  {
    id: 'armory',
    name: '武装之门',
    glyph: '兵',
    color: 0xff9b4a,
    desc: '获得一件稀有以上品质的装备。',
    flavor: '门后是一间落满灰尘的军械库，仍有东西在等待主人。',
  },
  {
    id: 'power',
    name: '力量之门',
    glyph: '力',
    color: 0xff6b6b,
    desc: '攻击力永久 +12%（仅本局）。',
    flavor: '你听见自己的心跳变得沉重而有力。',
  },
  {
    id: 'vitality',
    name: '生机之门',
    glyph: '生',
    color: 0x62d8c8,
    desc: '最大生命永久 +12%（仅本局）。',
    flavor: '青翠的根系沿门框生长，缠绕住你的脚踝。',
  },
  {
    id: 'curse',
    name: '血誓之门',
    glyph: '誓',
    color: 0xc58bff,
    desc: waveCurseDesc(),
    flavor: '门扉以暗红脉搏跳动，仿佛一颗活着的脏器。',
  },
];

// 从祭坛事件池中随机抽取指定数量的不重复祭品。
export function rollAltarEvents(rng: Rng, count = 3): AltarEventDef[] {
  return rng.shuffle(ALTAR_EVENTS).slice(0, Math.min(count, ALTAR_EVENTS.length));
}

// 从命运之门池中随机抽取指定数量的不重复选项，可按规则排除诅咒之门。
export function rollGates(rng: Rng, count = 3, allowCurse = true): GateDef[] {
  const pool = GATE_POOL.filter((gate) => allowCurse || gate.id !== 'curse');
  return rng.shuffle(pool).slice(0, Math.min(Math.max(1, count), pool.length));
}

// 波次事件：在指定波次开局时触发或按规则概率随机触发的全局修正。
export interface WaveEventDef {
  id: WaveEventId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

export const WAVE_EVENTS: Record<WaveEventId, WaveEventDef> = {
  bloodmoon: {
    id: 'bloodmoon',
    name: '血月来袭',
    glyph: '月',
    color: 0xff5c5c,
    desc: '敌人移速 +15%、伤害 +15%，但金币获取 +30%。',
  },
  goldrain: {
    id: 'goldrain',
    name: '金雨之夜',
    glyph: '雨',
    color: 0xffd166,
    desc: '金币获取 +60%，血包掉率翻倍。',
  },
  hunt: {
    id: 'hunt',
    name: '猎杀令',
    glyph: '猎',
    color: 0xff8a5c,
    desc: '传送门有 25% 概率刷出精英，装备幸运 +15。',
  },
  swift: {
    id: 'swift',
    name: '疾风之夜',
    glyph: '风',
    color: 0x8fdcff,
    desc: '敌人移速 +25%，但经验获取 +20%。',
  },
};

export const WAVE_EVENT_IDS: WaveEventId[] = ['bloodmoon', 'goldrain', 'hunt', 'swift'];

// 判断任意值是否为受支持的波次事件编号。
export function isWaveEventId(value: unknown): value is WaveEventId {
  return typeof value === 'string' && value in WAVE_EVENTS;
}

// 获取波次事件定义，未知编号返回 undefined。
export function getWaveEvent(id: unknown): WaveEventDef | undefined {
  return isWaveEventId(id) ? WAVE_EVENTS[id] : undefined;
}

// 随机抽取一个波次事件。
export function rollWaveEvent(rng: Rng): WaveEventId {
  return rng.pick(WAVE_EVENT_IDS);
}
