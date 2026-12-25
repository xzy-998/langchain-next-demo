import type { SlotId, StatKey, ThemeConfig } from './types.ts';

export const W = 1440;
export const H = 810;

export const FIELD = { left: 72, top: 124, right: 1368, bottom: 716 };

export const ITEMS_PER_PAGE = 12;

export const COLORS = {
  void: 0x05070f,
  ink: 0x0a0e1a,
  panel: 0x0d1322,
  panelLight: 0x151d32,
  panelLift: 0x1c2740,
  line: 0x2a3550,
  gold: 0xf6c56a,
  goldBright: 0xffe2a1,
  goldDim: 0x8a6a34,
  ember: 0xff7a2f,
  emberBright: 0xffb347,
  emberHot: 0xffd27a,
  crimson: 0xff5548,
  crimsonDark: 0x9c2e2a,
  teal: 0x5fe3d4,
  ice: 0x9fe8ff,
  violet: 0x9b7bff,
  violetDeep: 0x5b3fd6,
  bone: 0xf4ecd9,
  muted: 0x8f9bb3,
  dim: 0x7d8aa6,
  green: 0x6fe08a,
  blue: 0x5cb8ff,
  white: 0xffffff,
  black: 0x000000,
};

export const FONT = {
  display: '"STKaiti", "KaiTi", "Kaiti SC", "Noto Serif SC", "Songti SC", serif',
  serif: '"STSong", "SimSun", "Songti SC", "Noto Serif SC", serif',
  body: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif',
  num: 'Georgia, "Times New Roman", serif',
} as const;

export const STAT_META: Record<StatKey, { label: string; percent: boolean; weight: number }> = {
  attack: { label: '攻击力', percent: false, weight: 2.6 },
  maxHp: { label: '生命上限', percent: false, weight: 0.3 },
  defense: { label: '防御', percent: false, weight: 2.8 },
  crit: { label: '暴击率', percent: true, weight: 260 },
  critDamage: { label: '暴击伤害', percent: true, weight: 42 },
  attackSpeed: { label: '攻击速度', percent: true, weight: 170 },
  moveSpeed: { label: '移动速度', percent: true, weight: 72 },
  skillPower: { label: '技能伤害', percent: true, weight: 90 },
  cooldown: { label: '冷却缩减', percent: true, weight: 70 },
  lifesteal: { label: '吸血', percent: true, weight: 150 },
  bossDamage: { label: '对首领伤害', percent: true, weight: 45 },
};

export const STAT_ORDER: StatKey[] = [
  'attack',
  'maxHp',
  'defense',
  'crit',
  'critDamage',
  'attackSpeed',
  'moveSpeed',
  'skillPower',
  'cooldown',
  'lifesteal',
  'bossDamage',
];

export const SLOT_ORDER: SlotId[] = ['weapon', 'helm', 'armor', 'ring', 'relic', 'boots'];

// 按比例混合两个十六进制颜色，用于根据主题派生出高亮与暗色。
export function mixColor(from: number, to: number, amount: number): number {
  const t = Math.max(0, Math.min(1, amount));
  const r = Math.round(((from >> 16) & 0xff) * (1 - t) + ((to >> 16) & 0xff) * t);
  const g = Math.round(((from >> 8) & 0xff) * (1 - t) + ((to >> 8) & 0xff) * t);
  const b = Math.round((from & 0xff) * (1 - t) + (to & 0xff) * t);
  return (r << 16) | (g << 8) | b;
}

// 将游戏主题色注入全局调色板，须在构建界面与绘制场景前调用。
export function applyTheme(theme: ThemeConfig): void {
  COLORS.void = theme.background;
  COLORS.gold = theme.accent;
  COLORS.goldBright = theme.accentBright;
  COLORS.goldDim = mixColor(theme.accent, theme.background, 0.46);
  COLORS.ember = theme.ember;
  COLORS.emberBright = theme.emberBright;
  COLORS.emberHot = mixColor(theme.emberBright, 0xffffff, 0.35);
  COLORS.teal = theme.teal;
  COLORS.ice = mixColor(theme.teal, 0xffffff, 0.56);
}
