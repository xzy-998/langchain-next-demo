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
import { GAMEPLAY_MODES, getGameplayMode } from '../game/modes.ts';

export type TemplateId =
  | 'standard'
  | 'endless'
  | 'bossrush'
  | 'horde'
  | 'defense'
  | 'survival'
  | 'bounty'
  | 'escort'
  | 'capture'
  | 'gate'
  | 'challenge'
  | 'twinboss'
  | 'elitecarnival'
  | 'cursetrial'
  | 'siege'
  | 'blank';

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
  const copy: WaveDef = { theme: wave.theme, entries: wave.entries.map((entry) => ({ ...entry })) };
  if (wave.event) copy.event = wave.event;
  if (wave.narrator) copy.narrator = wave.narrator;
  return copy;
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

// 标准动作 RPG 模板：直接沿用基板 20 波、4 首领与 18 项恩赐。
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

// 无尽轮回模板：以八波为一轮循环往复、永不终结，轮末波由轮换首领坐镇，并追加两枚成长型恩赐。
function buildEndless(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '无尽轮回动作 RPG',
    overline: '无尽试炼 · 回廊轮回',
    heroName: '循回者',
    heroRole: '回廊行者',
    subtitle: '回廊没有尽头，每一轮轮回都在等你走得更远。',
    victoryTitle: '轮回归寂',
    victorySub: '回廊的尽头被暂时封住，但轮回仍在等待下一位挑战者。',
    defeatTitle: '止步回廊',
    defeatSub: '回廊没有尽头，下一次冲锋会走得更远。',
    ending: '回廊深处再次浮现新的入口，你的名字留在了最高波次榜上。',
  });
  Object.assign(config.player, {
    xpBase: 26,
    xpExponent: 1.34,
    levelHealPct: 0.18,
    waveHealPct: 0.09,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.125,
    enemyDamagePerWave: 0.085,
    enemyXpPerWave: 0.05,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.45,
    eliteXpMult: 3.2,
    eliteSpeedMult: 1.05,
    bossHpMult: 1.7,
    bossDamageMult: 1.15,
  });
  Object.assign(config.loot, {
    bagCap: 40,
    goldPerWave: 0.32,
    bossItemCount: 6,
    eliteLuck: 36,
    bossLuck: 65,
  });
  // 八波一轮：前七波逐步铺开九类怪物与精英，末波不编排首领，由轮换首领机制按轮次坐镇。
  config.waves = [
    {
      theme: '回廊初探',
      narrator: '回廊总在尽头重新开始，别停下脚步。',
      entries: [enemy('crawler', 5, 0.8, 0.45), enemy('archer', 2, 2.2, 0.6)],
    },
    {
      theme: '余烬回响',
      entries: [enemy('crawler', 4, 0.6, 0.4), enemy('bomber', 2, 1.8, 0.5), enemy('shaman', 1, 3.1, 0.5)],
    },
    {
      theme: '裂殖回廊',
      entries: [enemy('splitter', 2, 0.8, 0.7), enemy('brute', 1, 1.8, 0.5), enemy('archer', 3, 2.8, 0.5)],
    },
    {
      theme: '霜风前哨',
      entries: [
        enemy('flyer', 2, 0.8, 0.6),
        enemy('crawler', 4, 1.6, 0.4),
        enemy('assassin', 2, 2.6, 0.6),
        enemy('brute', 1, 3.6, 0.5, true),
      ],
    },
    {
      theme: '图腾低语',
      entries: [
        enemy('totem', 1, 0.7, 0.5),
        enemy('shaman', 1, 1.6, 0.5),
        enemy('crawler', 5, 2.4, 0.4),
        enemy('archer', 2, 3.6, 0.5),
      ],
    },
    {
      theme: '熔核余温',
      entries: [
        enemy('bomber', 3, 0.6, 0.5),
        enemy('brute', 2, 1.8, 0.7),
        enemy('splitter', 2, 3.0, 0.6),
        enemy('shaman', 1, 4.0, 0.5),
      ],
    },
    {
      theme: '群魔乱舞',
      entries: [
        enemy('crawler', 5, 0.5, 0.35),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.4, 0.5),
        enemy('archer', 2, 3.4, 0.5),
        enemy('shaman', 1, 4.2, 0.5),
      ],
    },
    {
      theme: '回廊尽头',
      narrator: '每一轮的尽头，都有一位旧王守门。',
      entries: [
        enemy('brute', 1, 0.8, 0.5, true),
        enemy('splitter', 1, 1.6, 0.6, true),
        enemy('archer', 3, 2.4, 0.45),
        enemy('totem', 1, 3.4, 0.5),
      ],
    },
  ];
  const insight: BoonDef = {
    id: 'insight',
    name: '洞察',
    glyph: '识',
    color: 0x7da8ff,
    desc: '获得的经验 +12%',
    flavor: '回廊的每一次回响，都在诉说下一层的秘密。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'xpGain', value: 0.12 },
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
  config.boons.push(insight, aegis);
  applyRules(config, 'endless', {
    endlessExtraPerCycle: 2,
    endlessElitePerCycle: 1,
    endlessBossEnabled: true,
    altarEnabled: true,
    altarInterval: 4,
    killStreakEnabled: true,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
    combatStyle: 'ember',
    obstacleCount: 3,
  });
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

// 护送灵火模板：灵弓流派护送灵火穿越长夜，敌人绕过主角直扑灵火。
function buildEscort(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '护送灵火动作 RPG',
    overline: '长夜行灯 · 护送灵火',
    heroName: '引火者',
    heroRole: '灵火护送者',
    subtitle: '敌人绕过你直扑灵火，护着这簇火走完长夜。',
    victoryTitle: '灵火抵岸',
    victorySub: '灵火安然抵达长夜尽头，黑暗退散，余温照亮归途。',
    defeatTitle: '灯火熄灭',
    defeatSub: '灵火在风中熄灭，但火种仍留在你的掌心。',
    intro: '长夜吞没了整片原野，只有一簇灵火尚未熄灭。\n敌人循着光而来，它们不在乎你——只想吹灭那点火。\n护着它穿过长夜，走到黎明该出现的地方。',
    ending: '灵火落入长夜尽头的灯台，原野上亮起第二颗太阳。\n你回头望了一眼来路，黑暗里已开满了细小的光。',
  });
  applyRules(config, 'escort', {
    combatStyle: 'bow',
    obstacleCount: 2,
    escortDuration: 75,
    escortFlameHp: 1000,
    escortSpawnInterval: 1.5,
    escortSpawnBatch: 3,
    waveEventsEnabled: false,
  });
  config.waves = [
    {
      theme: '荒原夜行',
      entries: [enemy('crawler', 5, 0.7, 0.45), enemy('archer', 2, 1.8, 0.6), enemy('bomber', 2, 3.2, 0.5)],
    },
    {
      theme: '裂翼盘旋',
      entries: [enemy('flyer', 4, 0.7, 0.5), enemy('crawler', 5, 1.6, 0.4), enemy('archer', 2, 3.4, 0.6)],
    },
    {
      theme: '软泥阻路',
      entries: [enemy('splitter', 4, 0.7, 0.55), enemy('flyer', 3, 1.8, 0.5), enemy('bomber', 3, 3.2, 0.45)],
    },
    {
      theme: '图腾低语',
      entries: [enemy('totem', 2, 0.8, 1.4), enemy('splitter', 3, 2, 0.55), enemy('archer', 3, 3, 0.55), enemy('flyer', 2, 4.2, 0.5)],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 26,
    baseHp: 240,
    baseCrit: 0.14,
    baseCritDamage: 1.65,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.4,
    moveSpeed: 300,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.4,
    eMult: 2.4,
    eSpeed: 720,
    dashCooldown: 1.6,
    dashDuration: 0.18,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 26,
    xpExponent: 1.34,
  });
  Object.assign(config.loot, {
    goldMultiplier: 1.15,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 32,
    bossLuck: 55,
    bossItemCount: 6,
  });
  // 护送玩法中敌人绕过主角直扑灵火，放缓波次成长与精英血量，避免后期远程怪堆积后灵火被瞬间清空。
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.09,
    enemyDamagePerWave: 0.05,
    eliteHpMult: 1.8,
    eliteDamageMult: 1.2,
  });
  return normalizeGameConfig(config);
}

// 影刃夺阵模板：影刃流派在限时内踩点占领全部据点，敌人会争夺阵眼。
function buildCapture(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '占点争夺动作 RPG',
    overline: '暗夜夺阵 · 影刃突袭',
    heroName: '影刃',
    heroRole: '暗夜突袭者',
    subtitle: '站进阵眼、清空敌人、守住读条，限时夺下所有据点。',
    victoryTitle: '阵眼尽夺',
    victorySub: '全部据点亮起你的印记，暗夜战场的节奏由你掌控。',
    defeatTitle: '阵眼失守',
    defeatSub: '时限耗尽，据点仍在敌潮中明灭不定。',
    intro: '城邦的阵眼被敌潮占据，每一处都涌出新的爪牙。\n你带着一柄影刃潜入夜色，要在天亮前夺回所有阵眼。\n站进去，清干净，守住那道读条——时间不站在你这边。',
    ending: '最后一处阵眼亮起幽紫的印记，敌潮像退去的潮水般消散。\n你甩去刃上的暗影，在天亮前隐入城邦的屋檐。',
  });
  applyRules(config, 'capture', {
    combatStyle: 'shadow',
    obstacleCount: 2,
    captureZones: 2,
    captureSeconds: 12,
    captureRadius: 118,
    captureTimeLimit: 140,
    captureSpawnInterval: 1.5,
    waveEventsEnabled: false,
  });
  config.waves = [
    {
      theme: '外环哨影',
      entries: [enemy('crawler', 5, 0.7, 0.42), enemy('archer', 2, 1.8, 0.6), enemy('bomber', 2, 3.2, 0.5)],
    },
    {
      theme: '暗巷伏兵',
      entries: [enemy('assassin', 3, 0.7, 0.5), enemy('flyer', 3, 1.8, 0.5), enemy('crawler', 4, 3, 0.4)],
    },
    {
      theme: '裂殖沼泽',
      entries: [enemy('splitter', 4, 0.7, 0.55), enemy('archer', 3, 2, 0.55), enemy('shaman', 1, 3.4, 0.8)],
    },
    {
      theme: '图腾祭坛',
      entries: [enemy('totem', 2, 0.8, 1.4), enemy('brute', 2, 2.2, 0.8), enemy('assassin', 3, 3.4, 0.5), enemy('flyer', 2, 4.6, 0.5)],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 25,
    baseHp: 230,
    baseCrit: 0.16,
    baseCritDamage: 1.8,
    attackGrowth: 3,
    hpGrowth: 16,
    attackInterval: 0.4,
    moveSpeed: 305,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    dashSpeed: 1180,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.2,
    eMult: 2.4,
    eSpeed: 720,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 25,
    xpExponent: 1.33,
  });
  Object.assign(config.loot, {
    goldMultiplier: 1.2,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 34,
    bossLuck: 58,
    bossItemCount: 7,
  });
  return normalizeGameConfig(config);
}

// 命运之门模板：每清一波开启三选一命运之门，构筑由门后的馈赠或诅咒决定。
function buildGate(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '选门肉鸽动作 RPG',
    overline: '万门回廊 · 命运抉择',
    heroName: '推门者',
    heroRole: '命运旅人',
    subtitle: '每清一波推开一扇门，恩赐、财富或诅咒都由你亲手选择。',
    victoryTitle: '门后黎明',
    victorySub: '所有命运之门在身后合拢，你推开了最后一扇通往黎明的门。',
    defeatTitle: '困于门廊',
    defeatSub: '门廊的回声渐远，下一次你会推开不一样的门。',
    intro: '万门回廊里没有风，只有一扇扇等待被推开的门。\n每扇门后都藏着馈赠，也藏着代价。\n清空拦路的敌潮，然后选择你的命运。',
    ending: '最后一扇门在身后轻轻合上，门外是久违的风和晨光。\n你回头笑了笑——那些门后的馈赠，已经成了你的一部分。',
  });
  applyRules(config, 'gate', {
    combatStyle: 'ember',
    obstacleCount: 3,
    gateChoices: 3,
    gateCurseEnabled: true,
    altarEnabled: false,
    waveEventsEnabled: true,
  });
  const baseWaves = config.waves.slice(0, 11).map(cloneWave);
  baseWaves[2].event = 'goldrain';
  baseWaves[8].event = 'hunt';
  const finalWave: WaveDef = { theme: '门扉尽头', event: 'bloodmoon', entries: [boss('overlord', 1.2)] };
  config.waves = [...baseWaves, finalWave];
  Object.assign(config.player, {
    baseAttack: 26,
    baseHp: 250,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.42,
    moveSpeed: 290,
    qCooldown: 4.6,
    eCooldown: 7.2,
    dashCooldown: 1.7,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    xpBase: 25,
    xpExponent: 1.33,
  });
  Object.assign(config.loot, {
    goldMultiplier: 1.25,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    eliteLuck: 34,
    bossLuck: 60,
    bossItemCount: 7,
    bagCap: 38,
  });
  return normalizeGameConfig(config);
}

// 限时挑战模板：210 秒内清空八波来敌并击败巨像与督军，附加狂热战意与精英入侵两条词缀，通关按剩余时间评定评级。
function buildChallenge(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '限时通关 · 评级试炼',
    overline: '试炼场 · 限时挑战',
    heroName: '试炼者',
    heroRole: '试炼行者',
    subtitle: '倒计时开始的那一刻，每一秒都在为最终评级定价。',
    victoryTitle: '挑战达成',
    victorySub: '倒计时尚未归零，试炼榜首已刻下你的名字。',
    defeatTitle: '挑战失败',
    defeatSub: '时限或生命走到了尽头，调整构筑再来冲击更高评级。',
    intro: '试炼场的沙漏已经翻转。\n八波来敌、巨像与霜狱督军，都必须在倒计时归零前倒下。\n每多留下一秒，最终评级就更高一档。',
    ending: '倒计时停在最后一刻之前，试炼场的钟声为胜利者长鸣。',
  });
  config.waves = [
    { theme: '初试锋芒', entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 2, 2.0, 0.5)] },
    {
      theme: '箭雨回廊',
      entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 3, 1.8, 0.5), enemy('flyer', 1, 3.2, 0.6)],
    },
    {
      theme: '裂殖骚动',
      entries: [enemy('splitter', 2, 0.6, 0.7), enemy('bomber', 2, 2.0, 0.5), enemy('crawler', 4, 3.0, 0.4)],
    },
    {
      theme: '熔核镇守',
      entries: [
        enemy('crawler', 3, 0.6, 0.4),
        enemy('brute', 1, 1.4, 0.5, true),
        enemy('shaman', 1, 2.4, 0.5),
        boss('golem', 3.2),
      ],
    },
    {
      theme: '暗影突袭',
      entries: [
        enemy('assassin', 2, 0.6, 0.6),
        enemy('archer', 2, 1.6, 0.5),
        enemy('splitter', 2, 2.8, 0.6),
        enemy('totem', 1, 3.8, 0.5),
      ],
    },
    {
      theme: '图腾召唤',
      entries: [
        enemy('totem', 1, 0.5, 0.5),
        enemy('shaman', 1, 1.2, 0.5),
        enemy('brute', 2, 2.0, 0.8),
        enemy('bomber', 3, 3.4, 0.5),
      ],
    },
    {
      theme: '群魔乱舞',
      entries: [
        enemy('crawler', 5, 0.5, 0.35),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.4, 0.5),
        enemy('archer', 2, 3.4, 0.5),
        enemy('shaman', 1, 4.2, 0.5),
      ],
    },
    {
      theme: '霜狱终试',
      entries: [
        enemy('archer', 3, 0.6, 0.4),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.2, 0.5),
        enemy('shaman', 1, 3.0, 0.5),
        boss('warden', 3.8),
      ],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 26,
    baseHp: 240,
    attackInterval: 0.38,
    moveSpeed: 288,
    qCooldown: 4.8,
    eCooldown: 7.4,
    dashCooldown: 1.8,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 24,
    xpExponent: 1.32,
  });
  Object.assign(config.loot, {
    goldMultiplier: 1.2,
    itemDropChance: 0.26,
    eliteItemChance: 1,
    eliteLuck: 32,
    bossLuck: 58,
    bossItemCount: 7,
    bagCap: 36,
  });
  applyRules(config, 'challenge', {
    challengeSeconds: 210,
    challengeModifierIds: ['frenzy', 'elite_invasion'],
    combatStyle: 'storm',
    obstacleCount: 2,
    altarEnabled: true,
    altarInterval: 4,
    killStreakEnabled: true,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
  });
  return normalizeGameConfig(config);
}

// 双王车轮战模板：六场试炼每场两位首领，击败一位另一位立刻接战。
function buildTwinBoss(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '双首领车轮战动作 RPG',
    overline: '双王车轮 · 连战试炼',
    heroName: '弑王挑战者',
    heroRole: '双王终结者',
    subtitle: '六场试炼，每场两位首领车轮登场——击败一位，另一位立刻接战。',
    victoryTitle: '双王尽覆',
    victorySub: '十二位首领的咆哮尽数平息，试炼场只剩下你的呼吸声。',
    defeatTitle: '止步车轮',
    defeatSub: '第二位王座的主人仍在等待，调整构筑后再战。',
    intro: '试炼场的规则只有一条：每次推开一扇门，都会面对两位王。\n他们不会同时出手，却也不会给你喘息的时间。\n斩落一位，立刻迎向另一位——直到六扇门后都安静下来。',
    ending: '最后一扇门在身后轰然关闭，十二顶王冠滚落在地。\n你拄着武器站在试炼场中央，听见远处传来新挑战者的脚步声。',
  });
  config.waves = [
    {
      theme: '熔霜双壁',
      entries: [enemy('brute', 2, 0.5, 0.6, true), enemy('archer', 3, 0.8, 0.5), boss('golem', 1.3), boss('warden', 1.3)],
    },
    {
      theme: '镜影主母',
      entries: [enemy('flyer', 4, 0.5, 0.5), enemy('assassin', 3, 0.9, 0.5, true), boss('matriarch', 1.3), boss('mirage', 1.3)],
    },
    {
      theme: '机关熔炉',
      entries: [enemy('totem', 1, 0.4), enemy('brute', 2, 0.8, 0.6, true), boss('golem', 1.4), boss('arbiter', 1.4)],
    },
    {
      theme: '霜镜双后',
      entries: [enemy('splitter', 4, 0.5, 0.5), enemy('archer', 4, 1, 0.45, true), boss('warden', 1.4), boss('mirage', 1.4)],
    },
    {
      theme: '裁决虚空',
      entries: [enemy('shaman', 2, 0.5, 0.8), enemy('assassin', 4, 1, 0.45, true), boss('arbiter', 1.4), boss('matriarch', 1.4)],
    },
    {
      theme: '终焉双王',
      entries: [enemy('brute', 2, 0.5, 0.6, true), enemy('shaman', 2, 0.9, 0.7), boss('overlord', 1.4), boss('arbiter', 1.4)],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 32,
    baseHp: 340,
    baseDefense: 10,
    baseCrit: 0.12,
    baseCritDamage: 1.75,
    attackGrowth: 3.4,
    hpGrowth: 22,
    defenseGrowth: 1.1,
    attackInterval: 0.4,
    moveSpeed: 290,
    qCooldown: 4,
    qMult: 2.5,
    qRadius: 190,
    eCooldown: 6.4,
    eMult: 2.9,
    eSpeed: 740,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    xpBase: 24,
    xpExponent: 1.3,
    levelHealPct: 0.22,
    waveHealPct: 0.1,
    bossHealPct: 0.3,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.19,
    enemyDamagePerWave: 0.1,
    enemyXpPerWave: 0.055,
    eliteHpMult: 2.4,
    eliteDamageMult: 1.4,
    eliteXpMult: 3.8,
    eliteSpeedMult: 1.05,
    bossHpMult: 0.95,
    bossDamageMult: 1.05,
  });
  Object.assign(config.loot, {
    bagCap: 42,
    goldMultiplier: 1.35,
    baseGoldMin: 5,
    baseGoldMax: 9,
    goldPerWave: 0.35,
    eliteGoldMult: 3.2,
    itemDropChance: 0.3,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 40,
    bossLuck: 75,
    bossItemCount: 8,
  });
  applyRules(config, 'bossrush', {
    combatStyle: 'frost',
    obstacleCount: 2,
    bossRushHealPct: 0.25,
    bossRushBlessingEnabled: true,
    altarEnabled: false,
    waveEventsEnabled: false,
  });
  return normalizeGameConfig(config);
}

// 精英狂欢模板：精英怪成群结队且各自携带随机词缀，掉落丰厚，适合验证词缀与传奇装备。
function buildEliteCarnival(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '精英词缀割草动作 RPG',
    overline: '精英狂潮 · 词缀盛宴',
    heroName: '狂潮猎手',
    heroRole: '精英屠戮者',
    subtitle: '精英成群出现，每一只都带着随机词缀；越战越强，战利品也越丰厚。',
    victoryTitle: '狂潮落幕',
    victorySub: '最后一只词缀精英倒下，满地的战利品见证了这场狂欢。',
    defeatTitle: '被狂潮吞没',
    defeatSub: '精英们的词缀组合太过凶狠，换个构筑再来。',
    intro: '裂隙把积攒多年的精英全部放了出来，每一只都带着怪异的词缀。\n它们不再单独行动，而是成群结队地涌来。\n杀光它们，拿走它们守护的一切。',
    ending: '最后一枚精英词缀在余烬中碎裂，战场安静得能听见战利品滚动的声音。\n你弯腰拾起一件泛着神话光泽的装备，知道这场狂欢值回票价。',
  });
  applyRules(config, 'standard', {
    combatStyle: 'storm',
    obstacleCount: 3,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    altarEnabled: true,
    altarInterval: 3,
    waveEventsEnabled: true,
  });
  const themes = [
    '精英初鸣',
    '迅捷先遣',
    '盾卫登场',
    '镜主扰阵',
    '裂殖狂潮',
    '图腾群立',
    '机关压阵',
    '熔核暴走',
    '词缀共鸣',
    '终焉精英',
  ];
  const elites: EnemyType[] = ['crawler', 'archer', 'bomber', 'assassin', 'flyer', 'splitter', 'shaman', 'brute', 'totem'];
  config.waves = themes.map((theme, index) => {
    const w = index + 1;
    const entries: WaveEntry[] = [];
    const base = elites[(w - 1) % elites.length];
    const second = elites[w % elites.length];
    const count = Math.min(7, 2 + Math.floor(w / 3));
    entries.push(enemy(base, count, 0.7, 0.5, true));
    entries.push(enemy('crawler', 4 + Math.floor(w * 0.3), 1.4, 0.35, w % 2 === 0));
    if (w >= 3) entries.push(enemy(second, Math.min(5, 1 + Math.floor(w / 4)), 2.6, 0.55, true));
    if (w >= 5 && w % 2 === 1) entries.push(enemy('shaman', 1, 3.6, 0.8, true));
    if (w === 4) entries.push(boss('mirage', 1.5));
    if (w === 8) entries.push(boss('arbiter', 1.5));
    if (w === 10) entries.push(boss('overlord', 1.2));
    return { theme, entries };
  });
  Object.assign(config.player, {
    baseAttack: 30,
    baseHp: 285,
    baseDefense: 7,
    baseCrit: 0.14,
    baseCritDamage: 1.75,
    attackGrowth: 3.2,
    hpGrowth: 19,
    attackInterval: 0.38,
    moveSpeed: 305,
    qCooldown: 4,
    qMult: 2.2,
    qRadius: 190,
    eCooldown: 6.6,
    eMult: 2.5,
    eSpeed: 730,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    xpBase: 24,
    xpExponent: 1.3,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.15,
    enemyDamagePerWave: 0.085,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.05,
    eliteDamageMult: 1.32,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.04,
  });
  Object.assign(config.loot, {
    bagCap: 42,
    goldMultiplier: 1.25,
    itemDropChance: 0.34,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 46,
    bossLuck: 68,
    bossItemCount: 8,
  });
  return normalizeGameConfig(config);
}

// 诅咒试炼模板：每波都被血月、金雨、猎杀令或疾风笼罩，祭坛每两波开放一次。
function buildCurseTrial(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '高风险高回报诅咒动作 RPG',
    overline: '血月诅咒 · 极限试炼',
    heroName: '负咒者',
    heroRole: '诅咒行者',
    subtitle: '每一波都带着血月、金雨、猎杀令或疾风，祭坛频现——撑住诅咒，拿走一切。',
    victoryTitle: '诅咒终结',
    victorySub: '十重诅咒尽数踏破，祭坛的余烬为你加冕。',
    defeatTitle: '坠入诅咒',
    defeatSub: '诅咒越叠越重，下一次记得在祭坛前多想一想。',
    intro: '试炼场被十重诅咒笼罩，每一波都会唤起不同的天象。\n祭坛在诅咒中格外活跃，它愿意给你力量——只要你也敢付出代价。\n活着走到第十波，所有诅咒都会变成你的战利品。',
    ending: '第十重诅咒在祭坛中央崩解，化作漫天金色的灰。\n你把最后一件战利品收进行囊，第一次觉得诅咒也没有那么可怕。',
  });
  applyRules(config, 'standard', {
    combatStyle: 'shadow',
    obstacleCount: 3,
    altarEnabled: true,
    altarInterval: 2,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
  });
  const eventCycle = ['bloodmoon', 'goldrain', 'hunt', 'swift'] as const;
  config.waves = [
    {
      theme: '血月初升',
      event: eventCycle[0],
      entries: [enemy('crawler', 5, 0.7, 0.42), enemy('archer', 2, 1.8, 0.6), enemy('bomber', 2, 3.2, 0.5)],
    },
    {
      theme: '金雨初落',
      event: eventCycle[1],
      entries: [enemy('crawler', 5, 0.7, 0.4), enemy('bomber', 3, 1.8, 0.45), enemy('flyer', 2, 3.4, 0.5)],
    },
    {
      theme: '猎杀令下',
      event: eventCycle[2],
      entries: [enemy('assassin', 3, 0.7, 0.5, true), enemy('archer', 3, 2, 0.55), enemy('splitter', 2, 3.4, 0.55)],
    },
    {
      theme: '疾风狂啸',
      event: eventCycle[3],
      entries: [enemy('flyer', 4, 0.7, 0.45), enemy('crawler', 6, 1.8, 0.35), enemy('totem', 1, 3.4, 0.8)],
    },
    {
      theme: '裁决之影',
      event: eventCycle[0],
      entries: [enemy('brute', 2, 0.6, 0.7), enemy('shaman', 1, 1, 0.8), boss('arbiter', 1.4)],
    },
    {
      theme: '血染金雨',
      event: eventCycle[1],
      entries: [enemy('splitter', 4, 0.7, 0.5), enemy('archer', 4, 1.8, 0.5), enemy('assassin', 3, 3.2, 0.5)],
    },
    {
      theme: '精英猎场',
      event: eventCycle[2],
      entries: [enemy('brute', 2, 0.7, 0.7, true), enemy('shaman', 2, 1.4, 0.7, true), enemy('flyer', 4, 2.8, 0.45)],
    },
    {
      theme: '风卷残烬',
      event: eventCycle[3],
      entries: [enemy('totem', 2, 0.7, 1.4), enemy('crawler', 8, 1.8, 0.32), enemy('bomber', 4, 3.4, 0.42)],
    },
    {
      theme: '双月同辉',
      event: eventCycle[0],
      entries: [enemy('assassin', 4, 0.7, 0.5), enemy('shaman', 2, 1.6, 0.75), enemy('splitter', 4, 2.8, 0.5), enemy('brute', 2, 4, 0.7, true)],
    },
    {
      theme: '终焉双王',
      event: eventCycle[2],
      entries: [enemy('brute', 2, 0.5, 0.6, true), boss('overlord', 1.4), boss('mirage', 1.4)],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 30,
    baseHp: 260,
    baseDefense: 6,
    baseCrit: 0.16,
    baseCritDamage: 1.8,
    attackGrowth: 3.3,
    hpGrowth: 18,
    attackInterval: 0.38,
    moveSpeed: 305,
    qCooldown: 4,
    qMult: 2.3,
    qRadius: 190,
    eCooldown: 6.5,
    eMult: 2.6,
    eSpeed: 730,
    dashCooldown: 1.4,
    dashDuration: 0.18,
    xpBase: 23,
    xpExponent: 1.3,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    bossHealPct: 0.3,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.17,
    enemyDamagePerWave: 0.095,
    enemyXpPerWave: 0.045,
    eliteHpMult: 2.5,
    eliteDamageMult: 1.45,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.06,
    bossHpMult: 1.05,
    bossDamageMult: 1.05,
  });
  Object.assign(config.loot, {
    bagCap: 42,
    goldMultiplier: 1.6,
    itemDropChance: 0.32,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 48,
    bossLuck: 80,
    bossItemCount: 8,
  });
  return normalizeGameConfig(config);
}

// 塔防围城模板：四座防御塔协防核心，十波强攻中穿插四位首领与终局双王。
function buildSiege(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '塔防与首领围攻动作 RPG',
    overline: '四塔围城 · 首领强攻',
    heroName: '守城弓手',
    heroRole: '围城守卫',
    subtitle: '四座防御塔协防核心，十波强攻中穿插四位首领与双王终局。',
    victoryTitle: '围城告捷',
    victorySub: '双王倒在核心之前，四座防御塔的辉光彻夜长明。',
    defeatTitle: '城防陷落',
    defeatSub: '核心在围攻中熄灭，重整塔位与防线再战。',
    intro: '敌潮与首领一同围住了最后的城池，核心是城里唯一的光。\n你带着灵弓登上城头，身后是四座尚未冷却的防御塔。\n守住核心，击退四位首领——直到城外的号角彻底沉默。',
    ending: '双王的阴影在核心前消散，四座防御塔重新亮起温暖的光。\n你放下灵弓，听见城门内外同时响起劫后余生的欢呼。',
  });
  applyRules(config, 'defense', {
    combatStyle: 'bow',
    obstacleCount: 2,
    coreHp: 1700,
    coreRegen: 0.003,
    towerCount: 4,
    towerDamage: 32,
    towerInterval: 0.75,
    towerRange: 370,
    towerRadius: 176,
    towerKindMode: 'cycle',
    towerKindsEnabled: true,
    coreRepairEnabled: true,
    altarEnabled: true,
    altarInterval: 3,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
  });
  config.waves = [
    {
      theme: '城下试探',
      entries: [enemy('crawler', 8, 0.8, 0.42), enemy('archer', 2, 2.8, 0.65), enemy('flyer', 2, 4.6, 0.5)],
    },
    {
      theme: '裂翼扑城',
      entries: [enemy('flyer', 5, 0.8, 0.45), enemy('crawler', 6, 2, 0.38), enemy('bomber', 3, 4.2, 0.45)],
    },
    {
      theme: '软泥撞门',
      entries: [enemy('splitter', 5, 0.8, 0.5), enemy('archer', 4, 2.2, 0.55), enemy('brute', 1, 4.2, 0.7)],
    },
    {
      theme: '巨像压境',
      entries: [enemy('crawler', 5, 0.8, 0.38), enemy('brute', 2, 2, 0.8), boss('golem', 1.5)],
    },
    {
      theme: '图腾祭城',
      entries: [enemy('totem', 2, 0.8, 1.4), enemy('shaman', 2, 2.2, 0.8), enemy('assassin', 4, 3.8, 0.5)],
    },
    {
      theme: '狂热围攻',
      entries: [enemy('crawler', 10, 0.8, 0.32), enemy('brute', 3, 2.4, 0.75), enemy('splitter', 4, 4.4, 0.5), enemy('archer', 3, 6, 0.55)],
    },
    {
      theme: '机关审判',
      entries: [enemy('flyer', 4, 0.8, 0.45), enemy('bomber', 4, 2, 0.42), boss('arbiter', 1.5)],
    },
    {
      theme: '双潮合围',
      entries: [enemy('crawler', 9, 0.8, 0.32), enemy('shaman', 2, 2.4, 0.75), enemy('totem', 1, 4, 0.8), enemy('brute', 3, 5.4, 0.7, true)],
    },
    {
      theme: '镜影惑城',
      entries: [enemy('assassin', 4, 0.8, 0.5, true), enemy('archer', 5, 2.2, 0.5), boss('mirage', 1.5)],
    },
    {
      theme: '终局双王',
      entries: [enemy('brute', 3, 0.6, 0.7, true), enemy('shaman', 2, 1.4, 0.7), boss('overlord', 1.5), boss('warden', 1.5)],
    },
  ];
  Object.assign(config.player, {
    baseAttack: 26,
    baseHp: 250,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.42,
    moveSpeed: 300,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.2,
    eMult: 2.4,
    eSpeed: 720,
    dashCooldown: 1.7,
    dashDuration: 0.18,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    xpBase: 25,
    xpExponent: 1.33,
  });
  Object.assign(config.scaling, {
    enemyHpPerWave: 0.16,
    enemyDamagePerWave: 0.09,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.35,
    eliteDamageMult: 1.38,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.05,
  });
  Object.assign(config.loot, {
    bagCap: 40,
    goldMultiplier: 1.2,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 36,
    bossLuck: 64,
    bossItemCount: 8,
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
    highlights: [`${GAMEPLAY_MODES.length} 种玩法可选`, '最小骨架', '自由编排'],
    mode: 'any',
    build: buildBlank,
  },
  {
    id: 'standard',
    name: '余烬远征',
    tagline: '标准 20 波波次远征',
    description: '完整沿用例子的平衡节奏：20 波敌人、4 位首领与 18 项恩赐，每 15 次击杀发放连杀赏金，适合大多数题材的波次推进玩法。',
    glyph: '烬',
    highlights: ['20 波', '4 首领', '18 恩赐', '连杀赏金'],
    mode: 'standard',
    build: buildStandard,
  },
  {
    id: 'endless',
    name: '无尽试炼',
    tagline: '八波轮回 · 无尽强化',
    description: '以八波为一轮循环往复、永不终结：每完成一轮，敌人与精英都会增强，轮末波由六位首领依次轮换坐镇；含 20 项恩赐与成长曲线调校，适合冲击最高波次。',
    glyph: '渊',
    highlights: ['无限波次', '每轮强化', '轮换首领', '20 恩赐'],
    mode: 'endless',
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
  {
    id: 'escort',
    name: '灵火护送',
    tagline: '护送灵火穿越长夜',
    description: '敌人绕过主角直扑灵火：灵弓流派护送灵火沿路径抵达终点，灵火生命归零即失败。时长、灵火生命、出怪间隔与批量均可配置。',
    glyph: '护',
    highlights: ['75 秒', '灵火生命', '灵弓流派', '持续敌潮'],
    mode: 'escort',
    build: buildEscort,
  },
  {
    id: 'capture',
    name: '影刃夺阵',
    tagline: '限时占点与影刃突袭',
    description: '影刃流派在 140 秒内占领两处据点：站进阵眼读条，阵内有敌人时进度暂停。冲刺可穿敌伤害并标记破绽，普攻对被标记目标暴击率大幅提升。',
    glyph: '占',
    highlights: ['2 据点', '限时占点', '影刃流派', '争夺读条'],
    mode: 'capture',
    build: buildCapture,
  },
  {
    id: 'gate',
    name: '命运之门',
    tagline: '十二波选门肉鸽构筑',
    description: '每清空一波开启三选一命运之门：恩赐、财富、复苏、武装、力量、生机与血誓诅咒自由选择，构筑路线由每一扇门累积而成。',
    glyph: '门',
    highlights: ['12 波', '选门构筑', '诅咒之门', '肉鸽成长'],
    mode: 'gate',
    build: buildGate,
  },
  {
    id: 'challenge',
    name: '限时试炼',
    tagline: '八波限时通关 · 冲击 S 级评级',
    description: '210 秒内清空八波来敌并击败巨像与督军：狂热战意与精英入侵两条挑战词缀抬高压力，雷刃连锁清群；通关按剩余时间评定 S / A / B / C 评级，记录最高评级与最快通关用时。',
    glyph: '挑',
    highlights: ['210 秒', '8 波', '评级试炼', '挑战词缀'],
    mode: 'challenge',
    build: buildChallenge,
  },
  {
    id: 'twinboss',
    name: '双王车轮战',
    tagline: '六场双首领车轮连战',
    description: '每场试炼两位首领先后接战：击败一位，另一位立刻登场；包含镜影主母与机关裁决者等六位首领，击杀回血并必得连战祝福。',
    glyph: '双',
    highlights: ['6 场', '双王车轮', '6 位首领', '连战祝福'],
    mode: 'bossrush',
    build: buildTwinBoss,
  },
  {
    id: 'elitecarnival',
    name: '精英狂欢',
    tagline: '词缀精英成群结队',
    description: '十波精英狂潮，每只精英随机携带迅捷、护盾、分裂、爆裂、狂怒词缀；祭坛每三波开放，史诗与传说装备掉率更高，适合验证传奇词缀与三档套装。',
    glyph: '冠',
    highlights: ['10 波', '精英词缀', '传奇装备', '三档套装'],
    mode: 'standard',
    build: buildEliteCarnival,
  },
  {
    id: 'cursetrial',
    name: '诅咒试炼',
    tagline: '十重波次事件的高压试炼',
    description: '每一波都被血月、金雨、猎杀令或疾风笼罩，祭坛每两波开放一次；风险与收益同时拉满，终局迎来双王合击。',
    glyph: '咒',
    highlights: ['10 波', '全波次事件', '高频祭坛', '双王终局'],
    mode: 'standard',
    build: buildCurseTrial,
  },
  {
    id: 'siege',
    name: '塔防围城',
    tagline: '四塔协防与首领围攻',
    description: '四座防御塔轮换三种塔型协防核心，十波强攻穿插巨像、机关裁决者、镜影主后与终局双王，灵弓流派可远程补防；清波与击杀首领修复核心。',
    glyph: '城',
    highlights: ['10 波', '四塔协防', '4 位首领', '灵弓流派'],
    mode: 'defense',
    build: buildSiege,
  },
];

// 根据模板编号获取模板定义，未知编号回退到标准模板。
export function getGameTemplate(id: string): GameTemplate {
  return GAME_TEMPLATES.find((item) => item.id === id) ?? GAME_TEMPLATES.find((item) => item.id === 'standard') ?? GAME_TEMPLATES[0];
}

// 获取模板在新建与重置时使用的默认标题，空白骨架使用中性占位标题。
export function defaultTitleForTemplate(id: string): string {
  return id === 'blank' ? '自定义新作' : getGameTemplate(id).name;
}

// 按模板编号与作品身份生成一份完整可玩的归一化配置。
export function buildGameFromTemplate(templateId: string, options: TemplateBuildOptions): GameConfig {
  return getGameTemplate(templateId).build(options);
}
