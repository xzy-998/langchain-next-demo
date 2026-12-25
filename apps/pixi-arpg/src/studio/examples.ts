import type { CombatStyle, GameConfig } from '../game/types.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { GAME_TEMPLATES, buildGameFromTemplate } from './templates.ts';
import type { TemplateId } from './templates.ts';

// 内置完整示例作品：可直接从工坊或 ?example=<id> 进入游玩。
export interface BuiltinExample {
  id: string;
  title: string;
  glyph: string;
  tagline: string;
  description: string;
  template: TemplateId;
  themeIndex: number;
  // 示例可覆盖模板默认流派，让示例与介绍文案保持一致。
  combatStyle?: CombatStyle;
}

export const BUILTIN_EXAMPLES: BuiltinExample[] = [
  {
    id: 'escort',
    title: '余烬护送',
    glyph: '护',
    tagline: '护送灵火 · 灵弓流派',
    description: '护住一簇灵火穿过长夜：敌人会绕过你直扑灵火，灵弓自动瞄准射出追踪箭矢，沿途会遇到裂翼蝠妖、唤魔图腾与裂殖软泥。',
    template: 'escort',
    themeIndex: 0,
  },
  {
    id: 'twinboss',
    title: '双王轮影',
    glyph: '双',
    tagline: '双王车轮战 · 霜刃流派',
    description: '六波双首领车轮战：熔核巨像、霜狱督军、千面幻后与机关裁决者轮番登场，同一波的第二位首领会等前一位倒下后立刻接战。',
    template: 'twinboss',
    themeIndex: 1,
  },
  {
    id: 'gate',
    title: '命门行者',
    glyph: '门',
    tagline: '命运之门 · 影刃流派',
    description: '每清一波推开一扇命运之门：恩赐、金币、装备或血誓诅咒由你选择；影刃冲刺穿敌留下破绽标记，再以高暴击普攻收尾。',
    template: 'gate',
    themeIndex: 4,
    combatStyle: 'shadow',
  },
  {
    id: 'challenge',
    title: '沙漏试炼',
    glyph: '挑',
    tagline: '挑战模式 · S 级试炼',
    description: '倒计时 210 秒内清空八波来敌：狂热战意与精英入侵双词缀抬高压力，雷刃连锁清群，通关按剩余时间评定 S / A / B / C 评级。',
    template: 'challenge',
    themeIndex: 2,
  },
  {
    id: 'endless',
    title: '回廊无尽',
    glyph: '尽',
    tagline: '无尽模式 · 八波轮回',
    description: '八波一轮、循环无尽：每轮敌人与精英递增，末波由熔核巨像、霜狱督军、虚空主母等六位首领依次轮换坐镇，挑战最高波次纪录。',
    template: 'endless',
    themeIndex: 3,
  },
];

// 按编号查找内置示例定义。
export function getBuiltinExample(id: string | null | undefined): BuiltinExample | undefined {
  if (!id) return undefined;
  return BUILTIN_EXAMPLES.find((item) => item.id === id);
}

// 按示例编号构建可直接游玩的完整配置，未知编号返回 null。
export function buildExampleConfig(id: string): GameConfig | null {
  const example = getBuiltinExample(id);
  if (!example) return null;
  const template = GAME_TEMPLATES.find((item) => item.id === example.template);
  const preset = THEME_PRESETS[example.themeIndex] ?? THEME_PRESETS[0];
  const config = buildGameFromTemplate(example.template, {
    id: `example-${example.id}`,
    title: example.title,
    tagline: example.tagline,
    theme: preset.theme,
    mode: template && template.mode !== 'any' ? template.mode : undefined,
  });
  // 示例指定了流派时覆盖模板默认流派，保证介绍文案与实际玩法一致。
  if (example.combatStyle) config.rules.combatStyle = example.combatStyle;
  return config;
}
