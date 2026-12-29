import type { GameConfig, SpawnType, WaveEntry } from './types.ts';
import { createDefaultGameConfig, isValidGameId, normalizeGameConfig } from './schema.ts';
import { DECK_CARDS } from './deck-content.ts';
import {
  RULE_CROSS_CHECKS,
  RULE_GROUPS,
  autoFixRuleGroups,
  isRuleBoonKey,
  validateRuleGroups,
  type RuleIssueSink,
} from './rule-meta.ts';

export type ValidationSection = 'meta' | 'rules' | 'player' | 'scaling' | 'enemies' | 'bosses' | 'waves' | 'boons' | 'loot' | 'deck';

export type ValidationSeverity = 'error' | 'warn';

export interface ConfigIssue {
  section: ValidationSection;
  severity: ValidationSeverity;
  message: string;
  /** 可选的字段路径（如 `rules.tower.spotCount`），供编辑器定位与测试断言使用。 */
  path?: string;
}

// 汇总校验结果中的错误与提醒数量，供面板徽标和状态样式使用。
export function summarizeIssues(issues: ConfigIssue[]): { errors: number; warnings: number } {
  let errors = 0;
  let warnings = 0;
  for (const issue of issues) {
    if (issue.severity === 'error') errors += 1;
    else warnings += 1;
  }
  return { errors, warnings };
}

// 对当前草稿做语义体检：在数值裁剪之外检查会导致玩法无法推进或体验异常的配置组合。
export function validateGameConfig(config: GameConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const add = (section: ValidationSection, severity: ValidationSeverity, message: string, path?: string): void => {
    const issue: ConfigIssue = { section, severity, message };
    if (path) issue.path = path;
    issues.push(issue);
  };

  if (!isValidGameId(config.meta.id)) {
    add('meta', 'error', '作品标识格式不合法：需以小写字母或数字开头，仅含小写字母、数字与连字符，长度 2–32。');
  }
  if (!config.meta.title.trim()) add('meta', 'error', '作品标题不能为空。');
  if (!config.meta.heroName.trim()) add('meta', 'error', '主角名不能为空。');

  const p = config.player;
  if (p.baseAttack <= 0) add('player', 'error', '基础攻击必须大于 0，否则无法击杀怪物。');
  if (p.baseHp <= 0) add('player', 'error', '基础生命必须大于 0。');
  if (p.attackInterval <= 0) add('player', 'error', '基础攻击间隔必须大于 0。');
  if (p.moveSpeed <= 0) add('player', 'error', '基础移动速度必须大于 0。');
  if (p.qRadius <= 0) add('player', 'error', 'Q 技能范围半径必须大于 0。');
  if (p.eSpeed <= 0) add('player', 'error', 'E 技能剑气速度必须大于 0。');
  if (p.attackInterval > 1.6) add('player', 'warn', '基础攻击间隔偏长，前期清怪节奏会明显变慢。');
  if (p.qCooldown < 1 || p.eCooldown < 1) add('player', 'warn', '技能冷却低于 1 秒可能让技能循环过于频繁。');

  const s = config.scaling;
  if (s.enemyHpPerWave < 0 || s.enemyDamagePerWave < 0) add('scaling', 'error', '难度成长系数不能为负数。');
  if (s.eliteHpMult < 1 || s.eliteDamageMult < 1) add('scaling', 'warn', '精英倍率低于 1 时，精英怪会比普通怪更弱。');
  if (s.enemyHpPerWave > 0.35) add('scaling', 'warn', '每波生命成长高于 35%，后期怪物生命会快速膨胀。');

  for (const [type, enemy] of Object.entries(config.enemies)) {
    if (enemy.hp <= 0) add('enemies', 'error', `怪物「${enemy.name}」(${type}) 的生命必须大于 0。`);
    if (enemy.damage < 0) add('enemies', 'error', `怪物「${enemy.name}」(${type}) 的伤害不能为负数。`);
    if (enemy.speed <= 0) add('enemies', 'error', `怪物「${enemy.name}」(${type}) 的移动速度必须大于 0。`);
  }
  for (const [kind, boss] of Object.entries(config.bosses)) {
    if (boss.hp <= 0) add('bosses', 'error', `首领「${boss.name}」(${kind}) 的生命必须大于 0。`);
    if (boss.radius <= 0) add('bosses', 'error', `首领「${boss.name}」(${kind}) 的碰撞半径必须大于 0。`);
  }

  if (config.waves.length === 0) add('waves', 'error', '至少需要编排 1 个波次。');
  let emptyWaves = 0;
  let invalidEntries = 0;
  for (const wave of config.waves) {
    if (wave.entries.length === 0) emptyWaves += 1;
    for (const entry of wave.entries) {
      if (entry.count < 1 || entry.at < 0 || entry.spacing < 0) invalidEntries += 1;
    }
  }
  if (emptyWaves > 0) add('waves', 'error', `有 ${emptyWaves} 个波次没有任何出怪条目。`);
  if (invalidEntries > 0) add('waves', 'error', `有 ${invalidEntries} 条出怪条目的数量、延迟或间隔无效。`);

  const rules = config.rules;
  if (rules.obstacleCount < 0 || rules.obstacleCount > 8) add('rules', 'error', '场景障碍物数量需在 0–8 之间。');
  if (rules.killStreakStep < 1) add('rules', 'error', '连杀赏金间隔必须至少为 1 杀。');
  if (rules.killStreakReward < 0) add('rules', 'error', '连杀赏金基础值不能为负数。');
  if (rules.mode === 'bossrush') {
    const bossWaves = config.waves.filter((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-'))).length;
    if (config.waves.length > 0 && bossWaves < config.waves.length) {
      add('rules', 'error', `首领连战当前 ${config.waves.length} 波中仅 ${bossWaves} 波安排首领，可在玩法规则中一键生成首领连战波次。`);
    }
  }
  if (rules.mode === 'defense') {
    if (rules.coreHp <= 0) add('rules', 'error', '核心生命必须大于 0。');
    if (rules.towerCount < 0 || rules.towerCount > 6) add('rules', 'error', '防御塔数量需在 0–6 之间。');
    if (rules.towerCount > 0 && rules.towerDamage <= 0) add('rules', 'error', '已布置防御塔时，防御塔伤害必须大于 0。');
    if (rules.towerCount > 0 && rules.towerRange <= 0) add('rules', 'error', '防御塔射程必须大于 0。');
    if (rules.towerCount === 0) add('rules', 'warn', '防御塔数量为 0，守护核心将完全依靠主角肉身抗线。');
  }
  if (rules.mode === 'survival') {
    if (rules.survivalSeconds < 15) add('rules', 'error', '生存时长至少需要 15 秒。');
    if (rules.survivalInterval <= 0) add('rules', 'error', '生存出怪间隔必须大于 0。');
    if (rules.survivalBatch < 1) add('rules', 'error', '每轮出怪数量必须至少为 1。');
    if (rules.survivalEnemyCap < 10) add('rules', 'error', '同屏敌人上限至少需要 10。');
    if (rules.survivalSupplyInterval <= 0) add('rules', 'error', '空投补给间隔必须大于 0。');
    if (rules.survivalSupplyPacks < 1) add('rules', 'error', '每次血包数量必须至少为 1。');
    if (rules.survivalEliteAtPct <= 0 || rules.survivalEliteAtPct > 1) add('rules', 'error', '精英潮触发进度需在 0%–100% 之间。');
    if (rules.survivalEnemyCap > 60) add('rules', 'warn', '同屏敌人上限超过 60 时，后期弹幕与怪物数量可能带来性能压力。');
  }
  if (rules.mode === 'bounty') {
    if (rules.bountyContracts < 1) add('rules', 'error', '悬赏契约总数必须至少为 1。');
    if (rules.bountyTargets < 1) add('rules', 'error', '每份契约的目标数量必须至少为 1。');
    if (rules.bountySeconds < 10) add('rules', 'error', '每份契约时限至少需要 10 秒。');
    if (rules.bountyModifierCount < 1) add('rules', 'error', '契约词缀池至少需要启用 1 种。');
    if (rules.bountyModifierStrength < 0) add('rules', 'error', '契约词缀强度不能为负数。');
    const regularEnemies = config.waves.some((wave) => wave.entries.some((entry) => !entry.type.startsWith('boss-')));
    if (!regularEnemies) add('rules', 'error', '悬赏玩法需要至少一个普通怪物条目作为目标怪物池。');
  }
  if (rules.mode === 'escort') {
    if (rules.escortDuration < 15) add('rules', 'error', '护送时长至少需要 15 秒。');
    if (rules.escortFlameHp <= 0) add('rules', 'error', '灵火生命必须大于 0。');
    if (rules.escortSpawnInterval <= 0) add('rules', 'error', '护送出怪间隔必须大于 0。');
    if (rules.escortSpawnBatch < 1) add('rules', 'error', '护送每批出怪数量必须至少为 1。');
    const regularEnemies = config.waves.some((wave) => wave.entries.some((entry) => !entry.type.startsWith('boss-')));
    if (!regularEnemies) add('rules', 'error', '护送玩法需要至少一个普通怪物条目作为敌潮池。');
  }
  if (rules.mode === 'capture') {
    if (rules.captureZones < 1 || rules.captureZones > 4) add('rules', 'error', '据点数量需在 1–4 之间。');
    if (rules.captureSeconds < 2) add('rules', 'error', '单据点占领时间至少需要 2 秒。');
    if (rules.captureRadius <= 0) add('rules', 'error', '据点判定半径必须大于 0。');
    if (rules.captureTimeLimit < 10) add('rules', 'error', '占点总时限至少需要 10 秒。');
    if (rules.captureSpawnInterval <= 0) add('rules', 'error', '占点出怪间隔必须大于 0。');
    // 占点之外还要清怪争夺与转场赶路，纯站桩时间占到总时限七成以上时，实际对局通常来不及占完全部据点，提前给出提醒。
    const capturePace = rules.captureZones * rules.captureSeconds;
    if (capturePace > rules.captureTimeLimit) {
      add('rules', 'warn', '据点数量 × 占领秒数已超过总时限，需同时踩点或提升输出才能通关。');
    } else if (capturePace > rules.captureTimeLimit * 0.7) {
      add('rules', 'warn', '据点数量 × 占领秒数已接近总时限，算上清怪争夺与转场赶路很可能来不及占完全部据点，建议放宽总时限或降低单点秒数。');
    }
    const regularEnemies = config.waves.some((wave) => wave.entries.some((entry) => !entry.type.startsWith('boss-')));
    if (!regularEnemies) add('rules', 'error', '占点玩法需要至少一个普通怪物条目作为敌潮池。');
  }
  if (rules.mode === 'gate') {
    if (rules.gateChoices < 2 || rules.gateChoices > 4) add('rules', 'error', '命运之门选项数量需在 2–4 之间。');
  }
  if (rules.mode === 'challenge') {
    if (!Number.isFinite(rules.challengeSeconds) || rules.challengeSeconds < 30 || rules.challengeSeconds > 1800) {
      add('rules', 'error', '挑战时限需在 30–1800 秒之间。');
    }
    if (!Array.isArray(rules.challengeModifierIds) || rules.challengeModifierIds.length > 4) {
      add('rules', 'error', '挑战词缀最多同时启用 4 条。');
    }
  }
  if (rules.mode === 'endless') {
    if (rules.endlessExtraPerCycle < 0 || rules.endlessExtraPerCycle > 10) add('rules', 'error', '每轮额外敌人数量需在 0–10 之间。');
    if (rules.endlessElitePerCycle < 0 || rules.endlessElitePerCycle > 3) add('rules', 'error', '每轮额外精英数量需在 0–3 之间。');
    if (config.waves.length > 12) {
      add('rules', 'warn', `无尽模式单轮编排了 ${config.waves.length} 波，循环一轮耗时较长，建议控制在 6–10 波。`);
    }
  }
  if (
    rules.altarEnabled &&
    (rules.mode === 'standard' ||
      rules.mode === 'defense' ||
      rules.mode === 'bossrush' ||
      rules.mode === 'challenge' ||
      rules.mode === 'endless')
  ) {
    if (rules.altarInterval < 2) add('rules', 'error', '余烬祭坛间隔至少需要 2 波。');
  }

  // v6 规则组校验：仅检查 enabled 的组，字段范围/枚举/列表由元数据自动生成，跨字段由 RULE_CROSS_CHECKS 提供。
  const addRuleIssue: RuleIssueSink = (severity, message, path) => {
    const fullPath = path ? (path.startsWith('rules.') ? path : `rules.${path}`) : undefined;
    add('rules', severity, message, fullPath);
  };
  validateRuleGroups(rules, addRuleIssue);
  const ruleRecord = rules as unknown as Record<string, Record<string, unknown> | undefined>;
  for (const meta of RULE_GROUPS) {
    const groupValue = ruleRecord[meta.id];
    if (!groupValue || groupValue.enabled !== true) continue;
    if (!meta.modes.includes(rules.mode)) {
      add('rules', 'warn', `规则组「${meta.name}」已启用，但当前玩法「${rules.mode}」不会让它生效。`, `rules.${meta.id}.enabled`);
    }
  }
  for (const item of RULE_CROSS_CHECKS) {
    const groupValue = ruleRecord[item.group];
    if (!groupValue || groupValue.enabled !== true) continue;
    const message = item.check(rules, config);
    if (message) {
      const groupName = RULE_GROUPS.find((group) => group.id === item.group)?.name ?? item.group;
      add('rules', item.severity, `【${groupName}】${message}`, `rules.${item.group}`);
    }
  }

  if (config.boons.length === 0) add('boons', 'warn', '恩赐池为空，升级时不会提供构筑选项。');
  if (config.boons.length > 40) add('boons', 'warn', `恩赐池共 ${config.boons.length} 项，超过 40 项上限，保存与导出时只会保留前 40 项。`);
  const boonIds = new Set<string>();
  for (const boon of config.boons) {
    if (!boon.id.trim()) add('boons', 'error', '存在未填写编号的恩赐。');
    else if (boonIds.has(boon.id)) add('boons', 'error', `恩赐编号「${boon.id}」重复，请确保每项恩赐编号唯一。`);
    boonIds.add(boon.id);
    if (!boon.name.trim()) add('boons', 'error', `恩赐「${boon.id || '未命名'}」缺少名称。`);
    if (boon.maxStacks < 1) add('boons', 'error', `恩赐「${boon.name || boon.id}」的可叠加层数必须至少为 1。`);
    if (boon.effect.kind === 'rule' && !isRuleBoonKey(boon.effect.key)) {
      add('boons', 'error', `恩赐「${boon.name || boon.id}」的规则效果键「${String(boon.effect.key)}」不在支持的规则键列表中。`);
    }
    for (const extra of boon.extraEffects ?? []) {
      if (extra.kind === 'rule' && !isRuleBoonKey(extra.key)) {
        add('boons', 'error', `恩赐「${boon.name || boon.id}」的附加效果键「${String(extra.key)}」不在支持的规则键列表中。`);
      }
    }
  }
  // 共鸣恩赐的前置恩赐必须都在恩赐池中（放在第二遍以支持任意声明顺序）。
  for (const boon of config.boons) {
    if (!boon.requires) continue;
    const [first, second] = boon.requires;
    if (!first || !second || first === second) {
      add('boons', 'error', `共鸣恩赐「${boon.name || boon.id}」需要两个不同的前置恩赐编号。`);
      continue;
    }
    for (const req of boon.requires) {
      if (!boonIds.has(req)) add('boons', 'error', `共鸣恩赐「${boon.name || boon.id}」需要的前置恩赐「${req}」不在恩赐池中。`);
    }
  }

  const loot = config.loot;
  if (loot.bagCap < 1) add('loot', 'error', '背包容量必须至少为 1。');
  if (loot.baseGoldMin > loot.baseGoldMax) add('loot', 'error', '基础金币下限不能高于上限。');
  if (loot.itemDropChance < 0 || loot.itemDropChance > 1) add('loot', 'error', '装备掉落概率需在 0%–100% 之间。');
  if (loot.healthDropChance < 0 || loot.healthDropChance > 1) add('loot', 'error', '生命掉落概率需在 0%–100% 之间。');
  if (loot.rarities.length === 0) add('loot', 'error', '至少需要配置 1 个稀有度档位。');
  if (loot.bossItemCount < 1) add('loot', 'error', '首领掉落装备数量必须至少为 1。');
  for (const [slot, def] of Object.entries(loot.slots)) {
    if (def.names.length === 0) add('loot', 'error', `装备部位「${def.label || slot}」的名称池为空。`);
  }

  // 牌组内容校验：卡牌唯一性/数值、起始牌组引用、意图敌人与意图首领的完整性。
  const deck = config.deck;
  if (deck) {
    const cardIds = new Set<string>();
    for (const card of deck.cards) {
      if (!card.id.trim()) add('deck', 'error', '存在未填写编号的卡牌。', 'deck.cards');
      else if (cardIds.has(card.id)) add('deck', 'error', `卡牌编号「${card.id}」重复，请确保每张卡牌编号唯一。`, `deck.cards.${card.id}`);
      cardIds.add(card.id);
      if (!card.name.trim()) add('deck', 'error', `卡牌「${card.id || '未命名'}」缺少名称。`, `deck.cards.${card.id}`);
      if (typeof card.cost === 'number' && (!Number.isInteger(card.cost) || card.cost < 0 || card.cost > 5)) {
        add('deck', 'error', `卡牌「${card.name || card.id}」的费用需为 0–5 的整数或 X。`, `deck.cards.${card.id}`);
      }
      for (const [key, value] of Object.entries(card.values)) {
        if (key === 'upgradeDelta' || typeof value !== 'number') continue;
        if (!Number.isFinite(value) || value < 0) add('deck', 'error', `卡牌「${card.name || card.id}」的数值 ${key} 不能为负数。`, `deck.cards.${card.id}`);
      }
    }
    for (const entry of deck.startingDeck) {
      if (!cardIds.has(entry.cardId)) add('deck', 'error', `起始牌组引用了不存在的卡牌「${entry.cardId}」。`, 'deck.startingDeck');
      if (!Number.isInteger(entry.count) || entry.count < 1) add('deck', 'error', `起始牌组中「${entry.cardId}」的张数至少为 1。`, 'deck.startingDeck');
    }
    for (const enemy of deck.enemies) {
      if (enemy.hp <= 0) add('deck', 'error', `牌组敌人「${enemy.name || enemy.id}」的生命必须大于 0。`, `deck.enemies.${enemy.id}`);
      if (!Array.isArray(enemy.intents) || enemy.intents.length === 0) add('deck', 'error', `牌组敌人「${enemy.name || enemy.id}」至少需要 1 条意图。`, `deck.enemies.${enemy.id}`);
    }
    for (const boss of deck.bosses) {
      if (boss.hp <= 0) add('deck', 'error', `牌组首领「${boss.name || boss.id}」的生命必须大于 0。`, `deck.bosses.${boss.id}`);
      if (!Array.isArray(boss.phase1) || boss.phase1.length === 0) add('deck', 'error', `牌组首领「${boss.name || boss.id}」的阶段 1 至少需要 1 条意图。`, `deck.bosses.${boss.id}`);
      if (!Array.isArray(boss.phase2) || boss.phase2.length === 0) add('deck', 'error', `牌组首领「${boss.name || boss.id}」的阶段 2 至少需要 1 条意图。`, `deck.bosses.${boss.id}`);
      if (!(boss.phase2AtPct > 0 && boss.phase2AtPct < 1)) add('deck', 'error', `牌组首领「${boss.name || boss.id}」的阶段 2 触发血量需在 0–100% 之间。`, `deck.bosses.${boss.id}`);
    }
    // 防卡关：起始牌组必须至少有一张可打出的牌、一张可造成伤害的牌，且至少一张伤害牌费用不超过初始能量，
    // 否则战斗要么无法出牌要么永远无法击杀敌人。
    const startingDefs = deck.startingDeck
      .filter((entry) => Number.isInteger(entry.count) && entry.count >= 1)
      .map((entry) => ({ entry, card: deck.cards.find((item) => item.id === entry.cardId) }))
      .filter((item): item is { entry: (typeof deck.startingDeck)[number]; card: NonNullable<typeof item.card> } => Boolean(item.card));
    if (deck.startingDeck.length > 0 && startingDefs.length > 0) {
      const energy = Math.max(1, Math.round(rules.deck.energy));
      const activeStarters = startingDefs.filter(({ card }) => card.type !== 'status' && card.type !== 'curse');
      const damageStarters = activeStarters.filter(({ card }) => (card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0);
      const isPlayableAt = (card: (typeof activeStarters)[number]['card']): boolean => card.cost === 'X' || card.cost <= energy;
      if (activeStarters.length === 0) {
        add('deck', 'error', '起始牌组没有可打出的卡牌（全部为状态或诅咒牌），牌组战斗无法推进。', 'deck.startingDeck');
      } else if (damageStarters.length === 0) {
        add('deck', 'error', '起始牌组没有任何可以造成伤害的卡牌，牌组战斗将无法击杀敌人，请加入攻击牌。', 'deck.startingDeck');
      } else if (!damageStarters.some(({ card }) => isPlayableAt(card))) {
        const costs = damageStarters
          .map(({ card }) => card.cost)
          .filter((cost): cost is number => typeof cost === 'number' && Number.isFinite(cost));
        const minCost = costs.length > 0 ? Math.min(...costs) : energy + 1;
        add('deck', 'error', `起始牌组中的伤害牌费用都高于每回合 ${energy} 点能量（最低 ${minCost} 费），战斗无法打出伤害牌。`, 'deck.startingDeck');
      }
    }
  }

  return issues;
}

export interface AutoFixResult {
  config: GameConfig;
  changed: boolean;
  fixed: number;
  remaining: ConfigIssue[];
}

// 生成合法的作品标识：保留小写字母、数字与连字符，不足时回退默认标识。
function sanitizeGameId(value: string, fallback: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  if (isValidGameId(cleaned)) return cleaned;
  const padded = cleaned.replace(/^[^a-z0-9]+/, '').padEnd(2, '0').slice(0, 32);
  return isValidGameId(padded) ? padded : fallback;
}

// 克隆一份普通波次条目，避免修复时共享默认配置引用。
function cloneEntries(entries: WaveEntry[]): WaveEntry[] {
  return entries.map((entry) => ({ ...entry }));
}

// 自动修复配置体检中发现的问题：补齐空波次/空条目、裁剪越界数值、去重恩赐编号并修复玩法关键参数。
export function autoFixGameConfig(input: GameConfig): AutoFixResult {
  const before = validateGameConfig(input);
  const beforeSummary = summarizeIssues(before);
  const defaults = createDefaultGameConfig();
  const config = JSON.parse(JSON.stringify(input)) as GameConfig;

  config.meta.id = sanitizeGameId(config.meta.id, defaults.meta.id);
  if (!config.meta.title.trim()) config.meta.title = '未命名作品';
  if (!config.meta.heroName.trim()) config.meta.heroName = defaults.meta.heroName;

  const p = config.player;
  if (p.baseAttack <= 0) p.baseAttack = defaults.player.baseAttack;
  if (p.baseHp <= 0) p.baseHp = defaults.player.baseHp;
  if (p.attackInterval <= 0) p.attackInterval = defaults.player.attackInterval;
  if (p.moveSpeed <= 0) p.moveSpeed = defaults.player.moveSpeed;
  if (p.qRadius <= 0) p.qRadius = defaults.player.qRadius;
  if (p.eSpeed <= 0) p.eSpeed = defaults.player.eSpeed;

  const s = config.scaling;
  if (s.enemyHpPerWave < 0) s.enemyHpPerWave = 0;
  if (s.enemyDamagePerWave < 0) s.enemyDamagePerWave = 0;

  for (const type of Object.keys(config.enemies) as Array<keyof typeof config.enemies>) {
    const enemy = config.enemies[type];
    const base = defaults.enemies[type];
    if (enemy.hp <= 0) enemy.hp = base ? base.hp : 10;
    if (enemy.damage < 0) enemy.damage = 0;
    if (enemy.speed <= 0) enemy.speed = base ? base.speed : 10;
  }
  for (const kind of Object.keys(config.bosses) as Array<keyof typeof config.bosses>) {
    const boss = config.bosses[kind];
    const base = defaults.bosses[kind];
    if (boss.hp <= 0) boss.hp = base ? base.hp : 100;
    if (boss.radius <= 0) boss.radius = base ? base.radius : 20;
  }

  if (config.waves.length === 0) {
    config.waves = defaults.waves.map((wave) => ({ theme: wave.theme, entries: cloneEntries(wave.entries) }));
  }
  config.waves.forEach((wave, index) => {
    if (wave.entries.length === 0) {
      const template = defaults.waves[index % defaults.waves.length] ?? defaults.waves[0];
      wave.entries = template ? cloneEntries(template.entries) : [{ type: 'crawler', count: 2, at: 0.5, spacing: 0.6, elite: false }];
    }
    for (const entry of wave.entries) {
      if (!entry.count || entry.count < 1) entry.count = 1;
      if (entry.at < 0 || !Number.isFinite(entry.at)) entry.at = 0;
      if (entry.spacing < 0 || !Number.isFinite(entry.spacing)) entry.spacing = 0;
    }
  });

  const rules = config.rules;
  rules.obstacleCount = Math.min(8, Math.max(0, Math.round(rules.obstacleCount || 0)));
  if (rules.killStreakStep < 1) rules.killStreakStep = 1;
  if (rules.killStreakReward < 0) rules.killStreakReward = 0;
  if (rules.mode === 'bossrush') {
    const missingBoss = config.waves.some((wave) => !wave.entries.some((entry) => entry.type.startsWith('boss-')));
    if (missingBoss) {
      // 首领连战缺少首领时重建为标准化四波连战编排，避免为每个普通波次机械追加同一种首领。
      const bossKinds = Object.keys(config.bosses).slice(0, 4);
      const raceCount = Math.max(1, bossKinds.length);
      const previousThemes = config.waves.slice(0, raceCount).map((wave) => wave.theme);
      config.waves = Array.from({ length: raceCount }, (_, index) => ({
        theme: previousThemes[index] || `首领连战 · 第 ${index + 1} 战`,
        entries: [
          {
            type: `boss-${bossKinds[index % bossKinds.length]}` as SpawnType,
            count: 1,
            at: 0.9,
            spacing: 0,
            elite: false,
          },
        ],
      }));
    }
  }
  if (rules.mode === 'defense') {
    if (rules.coreHp <= 0) rules.coreHp = defaults.rules.coreHp;
    rules.towerCount = Math.min(6, Math.max(0, Math.round(rules.towerCount || 0)));
    if (rules.towerCount > 0 && rules.towerDamage <= 0) rules.towerDamage = defaults.rules.towerDamage;
    if (rules.towerCount > 0 && rules.towerRange <= 0) rules.towerRange = defaults.rules.towerRange;
  }
  if (rules.mode === 'survival') {
    if (rules.survivalSeconds < 15) rules.survivalSeconds = 15;
    if (rules.survivalInterval <= 0) rules.survivalInterval = defaults.rules.survivalInterval;
    if (rules.survivalBatch < 1) rules.survivalBatch = 1;
    if (rules.survivalEnemyCap < 10) rules.survivalEnemyCap = 10;
    if (rules.survivalEnemyCap > 60) rules.survivalEnemyCap = 60;
    if (rules.survivalSupplyInterval <= 0) rules.survivalSupplyInterval = defaults.rules.survivalSupplyInterval;
    if (rules.survivalSupplyPacks < 1) rules.survivalSupplyPacks = 1;
    if (rules.survivalEliteAtPct <= 0 || rules.survivalEliteAtPct > 1 || !Number.isFinite(rules.survivalEliteAtPct)) {
      rules.survivalEliteAtPct = defaults.rules.survivalEliteAtPct;
    }
  }
  if (rules.mode === 'bounty') {
    if (rules.bountyContracts < 1) rules.bountyContracts = 1;
    if (rules.bountyTargets < 1) rules.bountyTargets = 1;
    if (rules.bountySeconds < 10) rules.bountySeconds = 10;
    if (rules.bountyModifierCount < 1) rules.bountyModifierCount = 1;
    if (rules.bountyModifierStrength < 0) rules.bountyModifierStrength = 0;
    const hasRegular = config.waves.some((wave) => wave.entries.some((entry) => !entry.type.startsWith('boss-')));
    if (!hasRegular) {
      const wave = config.waves[0];
      if (wave) wave.entries.push({ type: 'crawler', count: 3, at: 0.5, spacing: 0.6, elite: false });
    }
  }
  if (rules.mode === 'escort' || rules.mode === 'capture') {
    if (rules.mode === 'escort') {
      if (rules.escortDuration < 15) rules.escortDuration = 15;
      if (rules.escortFlameHp <= 0) rules.escortFlameHp = defaults.rules.escortFlameHp;
      if (rules.escortSpawnInterval <= 0) rules.escortSpawnInterval = defaults.rules.escortSpawnInterval;
      if (rules.escortSpawnBatch < 1) rules.escortSpawnBatch = 1;
    } else {
      rules.captureZones = Math.min(4, Math.max(1, Math.round(rules.captureZones || 1)));
      if (rules.captureSeconds < 2) rules.captureSeconds = 2;
      if (rules.captureRadius <= 0) rules.captureRadius = defaults.rules.captureRadius;
      if (rules.captureTimeLimit < 10) rules.captureTimeLimit = 10;
      if (rules.captureSpawnInterval <= 0) rules.captureSpawnInterval = defaults.rules.captureSpawnInterval;
    }
    const hasRegular = config.waves.some((wave) => wave.entries.some((entry) => !entry.type.startsWith('boss-')));
    if (!hasRegular) {
      const wave = config.waves[0];
      if (wave) wave.entries.push({ type: 'crawler', count: 3, at: 0.5, spacing: 0.6, elite: false });
    }
  }
  if (rules.mode === 'gate') {
    rules.gateChoices = Math.min(4, Math.max(2, Math.round(rules.gateChoices || 2)));
  }
  if (rules.mode === 'challenge') {
    if (!Number.isFinite(rules.challengeSeconds) || rules.challengeSeconds < 30) rules.challengeSeconds = 30;
    if (rules.challengeSeconds > 1800) rules.challengeSeconds = 1800;
    if (!Array.isArray(rules.challengeModifierIds)) rules.challengeModifierIds = [];
  }
  if (rules.mode === 'endless') {
    rules.endlessExtraPerCycle = Math.min(10, Math.max(0, Math.round(rules.endlessExtraPerCycle || 0)));
    rules.endlessElitePerCycle = Math.min(3, Math.max(0, Math.round(rules.endlessElitePerCycle || 0)));
  }
  rules.altarInterval = Math.min(10, Math.max(2, Math.round(rules.altarInterval || 2)));
  // v6 规则组自动修复：裁剪越界值、修正列表长度/升序/权重和，再执行跨字段修复。
  autoFixRuleGroups(rules, config);

  if (config.boons.length === 0) {
    config.boons = defaults.boons.map((boon) => ({
      ...boon,
      effect: JSON.parse(JSON.stringify(boon.effect)),
    }));
  }
  const usedBoonIds = new Set<string>();
  config.boons.forEach((boon, index) => {
    let id = boon.id.trim() || `boon-${index + 1}`;
    if (usedBoonIds.has(id)) {
      let suffix = 2;
      while (usedBoonIds.has(`${id}-${suffix}`)) suffix += 1;
      id = `${id}-${suffix}`;
    }
    boon.id = id;
    usedBoonIds.add(id);
    if (!boon.name.trim()) boon.name = `恩赐 ${index + 1}`;
    if (boon.maxStacks < 1) boon.maxStacks = 1;
  });

  const loot = config.loot;
  if (loot.bagCap < 1) loot.bagCap = 1;
  if (loot.baseGoldMin < 0) loot.baseGoldMin = 0;
  if (loot.baseGoldMax < 0) loot.baseGoldMax = 0;
  if (loot.baseGoldMin > loot.baseGoldMax) {
    const min = loot.baseGoldMin;
    loot.baseGoldMin = loot.baseGoldMax;
    loot.baseGoldMax = min;
  }
  loot.itemDropChance = Math.min(1, Math.max(0, loot.itemDropChance));
  loot.healthDropChance = Math.min(1, Math.max(0, loot.healthDropChance));
  if (loot.rarities.length === 0) loot.rarities = defaults.loot.rarities.map((item) => ({ ...item }));
  if (loot.bossItemCount < 1) loot.bossItemCount = 1;
  for (const slot of Object.keys(loot.slots) as Array<keyof typeof loot.slots>) {
    const def = loot.slots[slot];
    if (def.names.length === 0) {
      const fallback = defaults.loot.slots[slot]?.names ?? ['无名装备'];
      def.names = [...fallback];
    }
  }

  // 牌组防卡关修复：起始牌组缺少伤害牌时补入攻击牌，全部费用高于能量时抬高能量至最低可用费用。
  if (config.rules.mode === 'deck' && config.rules.deck.enabled && config.deck) {
    const deck = config.deck;
    const starterCards = deck.startingDeck
      .filter((entry) => entry.count >= 1)
      .map((entry) => deck.cards.find((card) => card.id === entry.cardId))
      .filter((card): card is NonNullable<typeof card> => Boolean(card && card.type !== 'status' && card.type !== 'curse'));
    const lacksDamage = starterCards.length === 0 || !starterCards.some((card) => (card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0);
    if (lacksDamage) {
      let candidate = deck.cards.find(
        (card) => card.type !== 'status' && card.type !== 'curse' && ((card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0),
      );
      if (!candidate) {
        const fallback = DECK_CARDS.find((card) => card.id === 'strike');
        if (fallback) {
          candidate = JSON.parse(JSON.stringify(fallback)) as typeof fallback;
          deck.cards.push(candidate);
        }
      }
      if (candidate) {
        const existing = deck.startingDeck.find((entry) => entry.cardId === candidate!.id);
        if (existing) existing.count = Math.max(1, existing.count + 1);
        else deck.startingDeck.push({ cardId: candidate.id, count: 2 });
      }
    }
    // 再次读取修复后的起始牌组：若伤害牌费用高于能量，把能量抬到最低伤害牌费用，保证每回合能打出伤害。
    const energy = Math.max(1, Math.round(config.rules.deck.energy));
    let hasPlayableDamage = false;
    let minDamageCost = Infinity;
    for (const entry of deck.startingDeck) {
      if (!(Number.isInteger(entry.count) && entry.count >= 1)) continue;
      const card = deck.cards.find((item) => item.id === entry.cardId);
      if (!card || card.type === 'status' || card.type === 'curse') continue;
      if (!((card.values.damage ?? 0) > 0 || (card.values.burn ?? 0) > 0)) continue;
      if (card.cost === 'X' || card.cost <= energy) {
        hasPlayableDamage = true;
      } else if (typeof card.cost === 'number' && Number.isFinite(card.cost)) {
        minDamageCost = Math.min(minDamageCost, card.cost);
      }
    }
    if (!hasPlayableDamage && Number.isFinite(minDamageCost)) {
      config.rules.deck.energy = Math.min(10, Math.max(energy, minDamageCost));
    }
  }

  const normalized = normalizeGameConfig(config);
  const remaining = validateGameConfig(normalized);
  const afterSummary = summarizeIssues(remaining);
  const changed = JSON.stringify(normalized) !== JSON.stringify(input);
  const fixedErrors = Math.max(0, beforeSummary.errors - afterSummary.errors);
  // 仅统计真正减少的错误数：只有归一化差异而无错误减少时不应显示为已修复。
  return { config: normalized, changed, fixed: changed ? fixedErrors : 0, remaining };
}
