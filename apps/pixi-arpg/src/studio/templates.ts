import type {
  BoonDef,
  BossKind,
  EnemyType,
  GameConfig,
  GameMeta,
  GameplayMode,
  ModeRules,
  SpawnType,
  ThemeConfig,
  WaveDef,
  WaveEntry,
} from '../game/types.ts';
import { createDefaultGameConfig, normalizeGameConfig } from '../game/schema.ts';
import { getGameplayMode } from '../game/modes.ts';

export type TemplateId = 'standard' | 'endless' | 'bossrush' | 'horde' | 'defense' | 'survival' | 'bounty' | 'blank';

export interface TemplateBuildOptions {
  id: string;
  title: string;
  tagline?: string;
  theme?: ThemeConfig;
  mode?: GameplayMode;
}

export interface GameTemplate {
  id: TemplateId;
  name: string;
  tagline: string;
  description: string;
  glyph: string;
  highlights: string[];
  mode: GameplayMode | 'any';
  build(options: TemplateBuildOptions): GameConfig;
}

// 生成普通怪物出怪组条目。
function enemy(type: EnemyType, count: number, at: number, spacing = 0.5, elite = false): WaveEntry {
  return { type, count, at, spacing, elite };
}

// 生成首领出怪组条目。
function boss(kind: BossKind, at = 1.3): WaveEntry {
  return { type: `boss-${kind}` as SpawnType, count: 1, at, spacing: 0, elite: false };
}

// 深拷贝波次定义，避免模板生成波次时与原数据共享引用。
function cloneWave(wave: WaveDef): WaveDef {
  return { theme: wave.theme, entries: wave.entries.map((entry) => ({ ...entry })) };
}

// 写入作品身份与主题，并由模板决定默认文案与玩法覆盖。
function applyIdentity(config: GameConfig, options: TemplateBuildOptions, overrides: Partial<GameMeta>): void {
  config.meta.id = options.id;
  config.meta.title = options.title;
  Object.assign(config.meta, overrides);
  if (options.tagline && options.tagline.trim()) config.meta.tagline = options.tagline.trim();
  else if (overrides.tagline) config.meta.tagline = overrides.tagline;
  if (options.theme) Object.assign(config.theme, options.theme);
}

// 写入指定玩法类型及其附属规则，未提供的规则项沿用默认值。
function applyRules(config: GameConfig, mode: GameplayMode, patch: Partial<ModeRules> = {}): void {
  config.rules = { ...config.rules, ...patch, mode };
}

// 空白/自定义模板：按所选玩法生成最小可玩骨架，其余内容交由后台配置自由编排。
function buildBlank(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  const mode: GameplayMode = options.mode ?? 'standard';
  const modeDef = getGameplayMode(mode);
  applyIdentity(config, options, {
    tagline: `自定义${modeDef.name}骨架`,
    overline: '自定义纪元 · 新作启程',
    heroRole: '初行者',
    victoryTitle: '试炼完成',
    victorySub: '你亲手编排的挑战已顺利通关，继续打磨更多内容吧。',
    defeatTitle: '试炼中止',
    defeatSub: '调整玩法规则与数值后，再来挑战一次。',
  });
  applyRules(config, mode);
  if (mode === 'bossrush') {
    config.waves = [
      { theme: '初试强敌', entries: [enemy('crawler', 3, 0.5, 0.35, true), boss('golem', 1.4)] },
      { theme: '再战强敌', entries: [enemy('archer', 3, 0.5, 0.4), boss('warden', 1.4)] },
      { theme: '终战强敌', entries: [enemy('assassin', 2, 0.5, 0.4, true), boss('matriarch', 1.4)] },
    ];
  } else {
    config.waves = [
      {
        theme: mode === 'bounty' ? '契约 · 初试身手' : '初试身手',
        entries: [enemy('crawler', 5, 0.6, 0.45), enemy('archer', 1, 1.6, 0.6)],
      },
      {
        theme: mode === 'bounty' ? '契约 · 敌潮渐起' : '敌潮渐起',
        entries: [enemy('crawler', 7, 0.6, 0.4), enemy('archer', 2, 2.4, 0.6)],
      },
      {
        theme: mode === 'bounty' ? '契约 · 首战强敌' : '首战强敌',
        entries: [enemy('crawler', 5, 0.5, 0.4), enemy('brute', 1, 1.5, 0.5), boss('golem', 1.6)],
      },
    ];
  }
  return normalizeGameConfig(config);
}

// 标准动作 RPG 模板：直接沿用基板 20 波、4 首领与 16 项恩赐。
function buildStandard(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '俯视角动作 RPG',
    overline: '余烬纪元 · 裂隙再临',
    heroRole: '余烬行者',
    victoryTitle: '裂隙已封印',
    victorySub: '深渊的哀嚎归于沉寂，余烬重燃为王座之光。',
    defeatTitle: '余烬熄灭',
    defeatSub: '倒下的只是躯壳，余烬会在下一次征战中重燃。',
  });
  applyRules(config, 'standard');
  return normalizeGameConfig(config);
}

// 长线远征模板：扩展为 30 波高成长试炼，并追加两枚成长型恩赐。
function buildEndless(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '长线刷装动作 RPG',
    overline: '无尽试炼 · 三十波远征',
    heroRole: '回廊行者',
    victoryTitle: '试炼登顶',
    victorySub: '三十波余烬回廊尽数踏破，你的名字已刻入裂隙之巅。',
    defeatTitle: '止步回廊',
    defeatSub: '试炼尚未终结，下一次冲锋会走得更远。',
  });
  Object.assign(config.player, {
    xpBase: 26,
    xpExponent: 1.34,
    levelHealPct: 0.18,
    waveHealPct: 0.09,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.17,
    enemyDamagePerWave: 0.095,
    enemyXpPerWave: 0.05,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.45,
    eliteXpMult: 3.2,
    eliteSpeedMult: 1.05,
  });
  Object.assign(config.loot, {
    bagCap: 40,
    goldPerWave: 0.32,
    bossItemCount: 7,
    eliteLuck: 36,
    bossLuck: 65,
  });

  const baseWaves = config.waves.map(cloneWave);
  const extraThemes = ['回廊余烬', '深层回廊', '炽热回廊', '寒霜回廊', '虚空回廊', '断裂回廊', '无声回廊', '猩红回廊', '终末回廊', '无尽回廊'];
  const extraWaves: WaveDef[] = extraThemes.map((theme, index) => {
    const source = baseWaves[10 + (index % 10)];
    const entries = source.entries.map((entry) => {
      if (entry.type.startsWith('boss-')) return { ...entry, at: 1.3 };
      return {
        ...entry,
        count: Math.min(30, Math.round(entry.count * (1 + index * 0.08))),
        elite: entry.elite || (index >= 4 && index % 2 === 0),
      };
    });
    return { theme, entries };
  });
  config.waves = [...baseWaves, ...extraWaves];

  const swift: BoonDef = {
    id: 'swift',
    name: '疾风',
    glyph: '迅',
    color: 0x6fd6ff,
    desc: '攻击速度 +12%',
    flavor: '回廊的风被甩在身后。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'attackSpeed', mode: 'add', value: 0.12 },
  };
  const aegis: BoonDef = {
    id: 'aegis',
    name: '壁垒',
    glyph: '垒',
    color: 0x8fe0c0,
    desc: '防御 +8',
    flavor: '每一步都踏在坚不可摧的余烬之上。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'defense', mode: 'add', value: 8 },
  };
  config.boons.push(swift, aegis);
  applyRules(config, 'standard');
  return normalizeGameConfig(config);
}

// 生成四波首领连战编排，供首领连战模板与编辑器一键修复波次共用。
export function buildBossRushWaveDefs(): WaveDef[] {
  return [
    {
      theme: '熔核试炼',
      entries: [enemy('crawler', 3, 0.5, 0.3, true), enemy('brute', 1, 0.8, 0.5), boss('golem', 1.4)],
    },
    {
      theme: '霜狱试炼',
      entries: [enemy('archer', 3, 0.4, 0.4), enemy('shaman', 1, 0.6, 0.5), boss('warden', 1.4)],
    },
    {
      theme: '虚空试炼',
      entries: [enemy('assassin', 3, 0.4, 0.4, true), enemy('archer', 2, 0.7, 0.4), boss('matriarch', 1.4)],
    },
    {
      theme: '深渊终试',
      entries: [
        enemy('brute', 1, 0.4, 0.5, true),
        enemy('shaman', 1, 0.6, 0.5),
        enemy('assassin', 2, 0.8, 0.35),
        boss('overlord', 1.5),
      ],
    },
  ];
}

// 首领连战模板：四波四王高难挑战，强化主角基础面板与首领奖励。
function buildBossRush(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '四王试炼动作 RPG',
    overline: '首领连战 · 四王试炼',
    heroRole: '弑王挑战者',
    victoryTitle: '四王伏诛',
    victorySub: '四座王座尽数倾覆，试炼场的钟声为你而鸣。',
    defeatTitle: '挑战中止',
    defeatSub: '王座仍在等待下一位挑战者。',
  });
  config.waves = buildBossRushWaveDefs();
  Object.assign(config.player, {
    baseAttack: 30,
    baseHp: 320,
    baseDefense: 10,
    baseCrit: 0.12,
    baseCritDamage: 1.75,
    attackGrowth: 3.2,
    hpGrowth: 20,
    defenseGrowth: 1,
    attackInterval: 0.42,
    moveSpeed: 285,
    qCooldown: 4.2,
    qMult: 2.4,
    qRadius: 190,
    eCooldown: 6.8,
    eMult: 2.8,
    eSpeed: 730,
    dashCooldown: 1.6,
    xpBase: 26,
    xpExponent: 1.3,
    levelHealPct: 0.22,
    waveHealPct: 0.12,
    bossHealPct: 0.35,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.2,
    enemyDamagePerWave: 0.11,
    enemyXpPerWave: 0.06,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.5,
    eliteXpMult: 4,
    eliteSpeedMult: 1.06,
  });
  Object.assign(config.loot, {
    bagCap: 36,
    goldMultiplier: 1.25,
    baseGoldMin: 5,
    baseGoldMax: 9,
    goldPerWave: 0.35,
    eliteGoldMult: 3.2,
    itemDropChance: 0.28,
    bruteItemChance: 0.4,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 38,
    bossLuck: 70,
    bossItemCount: 8,
  });
  applyRules(config, 'bossrush', { bossRushHealPct: 0.35 });
  return normalizeGameConfig(config);
}

// 疾风割草模板：16 波高密度怪物潮，主角更快更强，第 8 与 16 波为首领战。
function buildHorde(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '快节奏割草动作 RPG',
    overline: '疾风割草 · 潮汐狂潮',
    heroRole: '疾风猎手',
    victoryTitle: '潮汐平息',
    victorySub: '十六波狂潮尽数斩落，战场只剩你的余烬。',
    defeatTitle: '被潮水淹没',
    defeatSub: '重整旗鼓，下一轮挥砍会更快。',
  });
  Object.assign(config.player, {
    baseAttack: 28,
    baseHp: 260,
    attackGrowth: 3.2,
    hpGrowth: 18,
    attackInterval: 0.34,
    moveSpeed: 320,
    qCooldown: 3.8,
    qMult: 1.85,
    qRadius: 210,
    eCooldown: 6,
    eMult: 2.2,
    eSpeed: 720,
    dashCooldown: 1.4,
    dashDuration: 0.18,
    xpBase: 22,
    xpExponent: 1.3,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    comboWindow: 1.15,
    attackSpeedCap: 3.2,
    moveSpeedCap: 1.9,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.125,
    enemyDamagePerWave: 0.075,
    enemyXpPerWave: 0.035,
    eliteHpMult: 2.4,
    eliteDamageMult: 1.35,
    eliteXpMult: 3.2,
    eliteSpeedMult: 1.06,
  });
  Object.assign(config.loot, {
    bagCap: 36,
    goldPerWave: 0.3,
    itemDropChance: 0.32,
    healthDropChance: 0.12,
    healthHealPct: 0.14,
    eliteLuck: 30,
    bossLuck: 55,
    bossItemCount: 6,
  });

  const themes = [
    '微风起',
    '群兽初鸣',
    '暗影涌动',
    '箭雨将至',
    '爆裂前奏',
    '幽影穿行',
    '腐化低语',
    '主母降临',
    '狂潮再起',
    '骨潮翻涌',
    '利爪风暴',
    '祭司咏唱',
    '熔火余波',
    '割草之巅',
    '终局倒计时',
    '深渊君王',
  ];
  const pool: EnemyType[] = ['crawler', 'archer', 'bomber', 'assassin', 'shaman', 'brute'];
  config.waves = themes.map((theme, index) => {
    const w = index + 1;
    const entries: WaveEntry[] = [];
    entries.push(enemy(pool[(w - 1) % pool.length], 5 + Math.min(7, Math.floor(w * 0.45)), 0.6, 0.34));
    if (w >= 2) entries.push(enemy(pool[w % pool.length], 4 + Math.min(5, Math.floor(w * 0.35)), 2.1, 0.38));
    if (w >= 4) entries.push(enemy('brute', 1 + Math.floor(w / 8), 4.4, 0.6, w % 4 === 0));
    if (w >= 6) {
      entries.push(enemy(pool[(w + 2) % pool.length], 4 + Math.floor(w * 0.25), 6.8, 0.3, w % 3 === 0));
    }
    if (w === 8) entries.push(boss('matriarch', 1.4));
    if (w === 16) entries.push(boss('overlord', 1.2));
    return { theme, entries };
  });
  applyRules(config, 'standard');
  return normalizeGameConfig(config);
}

// 守护核心模板：八波敌潮强攻中央核心，配置三座自动防御塔与可成长的核心血量。
function buildDefense(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '塔防式核心守卫',
    overline: '核心守卫 · 塔防试炼',
    heroRole: '守核者',
    victoryTitle: '核心无恙',
    victorySub: '全部来敌已被击退，核心的辉光依旧明亮。',
    defeatTitle: '核心崩毁',
    defeatSub: '敌人淹没了核心，重整防线再战一次。',
  });
  applyRules(config, 'defense', {
    coreHp: 1400,
    coreRegen: 0,
    towerCount: 3,
    towerDamage: 34,
    towerInterval: 0.8,
    towerRange: 360,
  });
  config.waves = [
    { theme: '试探之潮', entries: [enemy('crawler', 8, 0.8, 0.45), enemy('archer', 2, 3, 0.7)] },
    { theme: '两路夹击', entries: [enemy('crawler', 6, 0.8, 0.42), enemy('archer', 3, 2.4, 0.6), enemy('bomber', 2, 5, 0.5)] },
    { theme: '重甲逼近', entries: [enemy('crawler', 5, 0.8, 0.4), enemy('brute', 2, 2.5, 0.8), enemy('archer', 3, 4.5, 0.6)] },
    { theme: '巨像压境', entries: [enemy('crawler', 4, 0.8, 0.4), enemy('brute', 2, 2, 0.8), boss('golem', 1.5), enemy('archer', 3, 5, 0.6)] },
    { theme: '暗影渗透', entries: [enemy('assassin', 4, 1, 0.5), enemy('archer', 4, 2.5, 0.55), enemy('bomber', 3, 5, 0.45)] },
    { theme: '狂热围攻', entries: [enemy('crawler', 10, 0.8, 0.35), enemy('brute', 3, 2.6, 0.8), enemy('shaman', 2, 5, 0.9)] },
    { theme: '秽语合围', entries: [enemy('archer', 5, 0.8, 0.55), enemy('assassin', 4, 2.4, 0.5), enemy('bomber', 4, 4.4, 0.45), enemy('shaman', 2, 6.6, 0.9)] },
    { theme: '深渊潮汐', entries: [enemy('crawler', 8, 0.8, 0.35), enemy('brute', 4, 2.4, 0.75), enemy('shaman', 2, 5, 0.9), boss('overlord', 1.5)] },
  ];
  config.loot.itemDropChance = 0.26;
  config.loot.eliteItemChance = 1;
  return normalizeGameConfig(config);
}

// 限时生存模板：九十秒倒计时内顶住持续升级的敌潮与远程弹幕。
function buildSurvival(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '限时生存弹幕试炼',
    overline: '永夜弹幕 · 生存倒计时',
    heroRole: '永夜行者',
    victoryTitle: '撑过永夜',
    victorySub: '倒计时归零，弹幕散尽，你仍站在光里。',
    defeatTitle: '永夜吞没',
    defeatSub: '黎明只差一线，下次再撑久一点。',
  });
  applyRules(config, 'survival', {
    survivalSeconds: 90,
    survivalInterval: 1.05,
    survivalBatch: 3,
  });
  config.waves = [
    { theme: '游魂试探', entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 2, 1.4, 0.6)] },
    { theme: '箭雨压境', entries: [enemy('archer', 4, 0.6, 0.5), enemy('crawler', 3, 2, 0.4), enemy('bomber', 2, 3.4, 0.5)] },
    { theme: '暗影穿插', entries: [enemy('assassin', 3, 0.6, 0.5), enemy('archer', 3, 2, 0.55), enemy('shaman', 1, 3.4, 0.8)] },
    { theme: '秽语终潮', entries: [enemy('shaman', 2, 0.8, 0.8), enemy('archer', 4, 2.2, 0.5), enemy('brute', 2, 4, 0.8)] },
  ];
  Object.assign(config.player, {
    baseHp: 280,
    baseAttack: 27,
    attackInterval: 0.4,
    moveSpeed: 290,
    dashCooldown: 1.7,
    dashDuration: 0.19,
    levelHealPct: 0.2,
    qCooldown: 4.4,
    eCooldown: 7,
  });
  Object.assign(config.loot, {
    healthDropChance: 0.14,
    healthHealPct: 0.15,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    goldMultiplier: 1.15,
  });
  return normalizeGameConfig(config);
}

// 悬赏猎杀模板：五份限时契约，每份需在倒计时内击杀三名精英悬赏目标。
function buildBounty(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '限时猎杀悬赏玩法',
    overline: '猎杀契约 · 五轮追猎',
    heroRole: '赏金猎人',
    victoryTitle: '契约全清',
    victorySub: '五份悬赏尽数兑现，猎场只余你的名字。',
    defeatTitle: '契约失败',
    defeatSub: '超时或倒下，悬赏目标仍在暗处。',
  });
  applyRules(config, 'bounty', {
    bountyContracts: 5,
    bountyTargets: 3,
    bountySeconds: 45,
  });
  config.waves = [
    { theme: '锈铁悬赏', entries: [enemy('crawler', 5, 0.6, 0.4), enemy('archer', 2, 1.6, 0.6)] },
    { theme: '箭羽悬赏', entries: [enemy('archer', 4, 0.6, 0.55), enemy('bomber', 3, 2, 0.5)] },
    { theme: '暗影悬赏', entries: [enemy('assassin', 4, 0.6, 0.5), enemy('archer', 3, 2.2, 0.55), enemy('shaman', 1, 3.4, 0.8)] },
    { theme: '重甲悬赏', entries: [enemy('brute', 3, 0.8, 0.75), enemy('bomber', 3, 2.4, 0.5), enemy('shaman', 1, 4, 0.8)] },
    { theme: '终末悬赏', entries: [enemy('brute', 3, 0.8, 0.75), enemy('assassin', 3, 2.2, 0.5), enemy('shaman', 2, 4, 0.8), enemy('archer', 3, 5.4, 0.55)] },
  ];
  Object.assign(config.player, {
    baseAttack: 28,
    baseHp: 270,
    moveSpeed: 290,
    dashCooldown: 1.6,
    dashDuration: 0.19,
    levelHealPct: 0.18,
  });
  Object.assign(config.loot, {
    goldMultiplier: 1.3,
    eliteItemChance: 1,
    eliteLuck: 40,
    healthDropChance: 0.12,
  });
  return normalizeGameConfig(config);
}

export const GAME_TEMPLATES: GameTemplate[] = [
  {
    id: 'blank',
    name: '空白 / 自定义',
    tagline: '任选玩法，从最小骨架搭建',
    description: '不套用现成题材：先选玩法类型，只生成一份最小可玩骨架，再进入后台配置自由编排规则、波次、首领、恩赐与主题。',
    glyph: '创',
    highlights: ['五种玩法可选', '最小骨架', '自由编排'],
    mode: 'any',
    build: buildBlank,
  },
  {
    id: 'standard',
    name: '余烬远征',
    tagline: '标准 20 波波次远征',
    description: '完整沿用例子的平衡节奏：20 波敌人、4 位首领与 16 项恩赐，每 15 次击杀发放连杀赏金，适合大多数题材的波次推进玩法。',
    glyph: '烬',
    highlights: ['20 波', '4 首领', '16 恩赐', '连杀赏金'],
    mode: 'standard',
    build: buildStandard,
  },
  {
    id: 'endless',
    name: '无尽试炼',
    tagline: '30 波长线刷装远征',
    description: '更长的波次与更陡的成长曲线，追加两枚成长型恩赐，适合刷装备与冲层。',
    glyph: '渊',
    highlights: ['30 波', '4 首领', '18 恩赐', '长线成长'],
    mode: 'standard',
    build: buildEndless,
  },
  {
    id: 'horde',
    name: '疾风割草',
    tagline: '16 波高密度怪物潮',
    description: '更快的移动与攻速、更密集的怪物潮，第 8 与第 16 波迎来首领决战。',
    glyph: '潮',
    highlights: ['16 波', '2 首领', '高密度', '快节奏'],
    mode: 'standard',
    build: buildHorde,
  },
  {
    id: 'bossrush',
    name: '首领连战',
    tagline: '四波四王高难试炼',
    description: '每一波都是首领战，主角初始更强；击败首领回复三成以上生命并必得随机连战祝福，连胜层数实时记录，奖励更丰厚。',
    glyph: '王',
    highlights: ['4 波', '4 首领', '连战祝福', '高掉率'],
    mode: 'bossrush',
    build: buildBossRush,
  },
  {
    id: 'defense',
    name: '核心守卫',
    tagline: '八波塔防式核心守卫',
    description: '中央核心需要你亲自守护：敌人绕过主角直扑核心，快速 / 重炮 / 冰霜三座防御塔自动协防，清波与击杀首领可修复核心，守住并清空八波即通关。',
    glyph: '核',
    highlights: ['8 波', '三系炮塔', '核心修复', '塔防'],
    mode: 'defense',
    build: buildDefense,
  },
  {
    id: 'survival',
    name: '永夜弹幕',
    tagline: '90 秒限时弹幕生存',
    description: '没有波次休整：敌潮每秒刷新并随时间升级，环形弹幕与扇形齐射交替压制；定时空投补给，进度达标触发精英潮，撑满 90 秒即获胜。',
    glyph: '弹',
    highlights: ['90 秒', '空投补给', '双弹幕', '精英潮'],
    mode: 'survival',
    build: buildSurvival,
  },
  {
    id: 'bounty',
    name: '猎杀契约',
    tagline: '五轮限时悬赏猎杀',
    description: '每轮契约限时 45 秒，猎杀三名精英悬赏目标；迅捷、铁壁、狂怒、重金四种契约词缀轮换，完成契约掉落金币与高稀有装备，五份全清即通关。',
    glyph: '赏',
    highlights: ['5 契约', '4 种词缀', '精英目标', '装备奖励'],
    mode: 'bounty',
    build: buildBounty,
  },
];

// 根据模板编号获取模板定义，未知编号回退到标准模板。
export function getGameTemplate(id: string): GameTemplate {
  return GAME_TEMPLATES.find((item) => item.id === id) ?? GAME_TEMPLATES[0];
}

// 获取模板在新建与重置时使用的默认标题，空白骨架使用中性占位标题。
export function defaultTitleForTemplate(id: string): string {
  return id === 'blank' ? '自定义新作' : getGameTemplate(id).name;
}

// 按模板编号与作品身份生成一份完整可玩的归一化配置。
export function buildGameFromTemplate(templateId: string, options: TemplateBuildOptions): GameConfig {
  return getGameTemplate(templateId).build(options);
}
