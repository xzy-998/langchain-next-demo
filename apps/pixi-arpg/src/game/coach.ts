// 开局首分钟引导提示模块：按玩法与启用的规则组生成提示序列，并以纯函数状态机逐帧触发。
import type { GameConfig } from './types.ts';
import { eliteAffixEffectiveMax } from './affixes.ts';
import { survivalSupplyOptions } from './rule-mechanics.ts';
import { isRuleGroupActive } from './rule-meta.ts';
import { isTowerBuildPath } from './towers.ts';

/** 单条引导提示：满足任意声明的条件（全部提供项同时满足）即可触发。 */
export interface CoachTip {
  id: string;
  text: string;
  /** 开局经过秒数达到该值时触发。 */
  at?: number;
  /** 到达该波次时触发（牌组模式为当前攀登层数）。 */
  wave?: number;
  /** 击杀数达到该值时触发（牌组模式为战斗胜场）。 */
  kills?: number;
  /** 仅在休整期触发。 */
  intermission?: boolean;
  /** 展示时长（秒），缺省 8 秒。 */
  duration?: number;
}

/** 每帧传入引导状态机的战局快照。 */
export interface CoachSnapshot {
  time: number;
  wave: number;
  kills: number;
  intermission: boolean;
}

/** 引导状态：已触发编号、当前展示中的提示与剩余时间。 */
export interface CoachState {
  fired: string[];
  currentId: string;
  currentText: string;
  remaining: number;
  duration: number;
}

/** 创建空引导状态，每次开局或返回标题时重置。 */
export function createCoachState(): CoachState {
  return { fired: [], currentId: '', currentText: '', remaining: 0, duration: 0 };
}

/** 推进引导状态机：当前提示倒计时结束后按声明顺序寻找首条满足条件且未触发的提示。 */
export function coachTick(state: CoachState, dt: number, tips: CoachTip[], snap: CoachSnapshot): CoachTip | null {
  if (state.remaining > 0) {
    state.remaining = Math.max(0, state.remaining - dt);
    if (state.remaining <= 0) {
      state.currentId = '';
      state.currentText = '';
      state.duration = 0;
    }
    return null;
  }
  for (const tip of tips) {
    if (state.fired.includes(tip.id)) continue;
    if (tip.at !== undefined && snap.time < tip.at) continue;
    if (tip.wave !== undefined && snap.wave < tip.wave) continue;
    if (tip.kills !== undefined && snap.kills < tip.kills) continue;
    if (tip.intermission && !snap.intermission) continue;
    state.fired.push(tip.id);
    state.currentId = tip.id;
    state.currentText = tip.text;
    state.duration = tip.duration ?? 8;
    state.remaining = state.duration;
    return tip;
  }
  return null;
}

// 构造一条带触发条件的提示，简化各模板提示表。
function tip(id: string, text: string, cond: Omit<CoachTip, 'id' | 'text'>): CoachTip {
  return { id, text, ...cond };
}

// 将比例格式化为最多一位小数的百分比文本，与界面和导出说明一致，避免 0.5% 被取整成 1% 或 0%。
function formatCoachPct(ratio: number): string {
  return `${Math.round(ratio * 1000) / 10}%`;
}

// 判断末波是否包含首领，用于标准剧情提示的文案分支。
function lastWaveHasBoss(config: GameConfig): boolean {
  const last = config.waves[config.waves.length - 1];
  return Boolean(last && last.entries.some((entry) => entry.type.startsWith('boss-')));
}

// 生成防御塔防（tower 规则组）首分钟提示。
function towerTips(config: GameConfig): CoachTip[] {
  const tw = config.rules.tower;
  const discount = tw.firstTowerDiscountPct > 0 ? `首座基础箭塔享受 ${Math.round(tw.firstTowerDiscountPct * 100)}% 折扣，` : '';
  // 与运行期 earlyCallQuote 一致：塔防比例优先，未配置非零时回退节奏规则组的提前开波开关与比例。
  const pacingOn = isRuleGroupActive(config.rules, 'pacing');
  const earlyRate = tw.earlyCallBonus > 0 ? tw.earlyCallBonus : pacingOn && config.rules.pacing.earlyCallEnabled ? config.rules.pacing.earlyCallBonus : 0;
  const early = earlyRate > 0 ? '休整期按 N 可提前开波拿额外金币，' : '';
  // 与运行期预告条件一致：塔防预告开启、攻城预告开启，或节奏规则组生效且开启波次预告时才会显示下一波预告。
  const siegePreviewOn = isRuleGroupActive(config.rules, 'siege') && config.rules.siege.enabled && config.rules.siege.previewEnabled;
  const previewOn = tw.previewEnabled || siegePreviewOn || (pacingOn && config.rules.pacing.previewEnabled);
  const restTip = previewOn ? '休整期还能查看下一波预告。' : earlyRate > 0 ? '休整期可调整建塔与升级规划。' : '休整期可以调整建塔与升级规划。';
  // 清波回复核心与运行期塔防结算口径一致：塔防核心回复比例叠加节奏规则组的 clearHealPct。
  const coreHealPct = Math.max(0, tw.coreHealOnClearPct) + (pacingOn ? Math.max(0, config.rules.pacing.clearHealPct) : 0);
  const coreHeal = coreHealPct > 0 ? `清波回复核心 ${formatCoachPct(coreHealPct)} 生命，` : '';
  return [
    tip('tower-1', '点亮建塔点建塔：指挥官退居幕后，防御塔获得 25% 塔伤加成，先选空位再挑塔种确认。', { at: 2 }),
    tip('tower-2', `点击已建塔可升级或出售；${discount}${coreHeal}清波金币用来继续补塔。`, { intermission: true }),
    tip('tower-3', '靠近核心的敌人优先处理，必要时切换防御塔索敌目标。', { wave: 2 }),
    tip('tower-4', `${early}${restTip}`, { wave: 3 }),
  ];
}

// 生成攻城塔防（tower + siege）首分钟提示。
function siegeTips(config: GameConfig): CoachTip[] {
  const sg = config.rules.siege;
  const tw = config.rules.tower;
  const pacingOn = isRuleGroupActive(config.rules, 'pacing');
  const coreHealPct = Math.max(0, tw.coreHealOnClearPct) + (pacingOn ? Math.max(0, config.rules.pacing.clearHealPct) : 0);
  return [
    tip('siege-1', '塔防无需操控主角：先占住路径旁高覆盖建塔点，箭塔配冰霜塔拖住来敌。', { at: 2 }),
    tip(
      'siege-2',
      sg.bossAttacksTower
        ? `首领靠近会停下攻击防御塔（每秒 ${sg.bossTowerDps} 伤害），优先用重炮塔集火。`
        : '首领不会停下拆塔而是直扑核心，优先用高伤塔位提前集火拦截。',
      { wave: 2 },
    ),
    tip('siege-3', '爆破工接触防御塔会自爆，在塔前用冰霜或毒雾塔拦截。', { wave: 4 }),
    tip(
      'siege-4',
      `塔被毁后可在原建塔点按 ${Math.round(sg.rebuildCostPct * 100)}% 费用重建，别让防线断档${coreHealPct > 0 ? `；清波回复核心 ${formatCoachPct(coreHealPct)} 生命` : ''}。`,
      { intermission: true },
    ),
  ];
}

// 生成搜打撤（extraction 规则组）首分钟提示。
function extractionTips(config: GameConfig): CoachTip[] {
  const ex = config.rules.extraction;
  return [
    tip('extraction-1', `靠近搜刮点后按 F 开始搜刮读条，受击会打断并回退 ${Math.round(ex.channelInterruptPct * 100)}% 进度。`, { at: 2 }),
    tip('extraction-2', `背包 ${ex.bagCap} 格、安全箱 ${ex.safeSlots} 格：按 G 把贵重物品存入安全箱，阵亡也不会掉。`, { at: 12 }),
    tip('extraction-3', '倒计时变红前前往撤离点，站进撤离圈完成读条才算带出；前半段时间内撤离可拿抢先撤离 +50% 金币。', { at: 28 }),
    tip('extraction-4', '击杀悬赏目标与犬王有高稀有掉落，搜刮完留意背包余量。', { at: 45 }),
  ];
}

// 生成命运赌坊（gamble 模式）首分钟提示：独立 21 点赌局的目标、手数、老虎机与赔率说明。
function gambleTips(config: GameConfig): CoachTip[] {
  const gm = config.rules.gamble;
  const goal = Math.max(1, Math.round(gm.runGoalChips));
  const hands = Math.max(1, Math.round(gm.runMaxHands));
  const every = Math.max(1, Math.round(gm.slotEveryWins));
  return [
    tip('gamble-1', `${gm.teachingHandEnabled ? '开局教学手无风险；' : ''}正式赌桌先选押注档位，再要牌、停牌、翻倍或收手。`, { at: 2 }),
    tip('gamble-2', `在 ${hands} 手内把筹码赢到 ${goal}；每 ${every} 场胜局转一次老虎机，符号给加成或筹码。`, { at: 12 }),
    tip('gamble-3', '达到 21 点会自动锁定要牌；停牌与庄家比点数，收手按 17 点前赔率结算。', { at: 24 }),
    tip('gamble-4', '倍率会放大金币与老虎机奖励，骷髅会扣倍率；达成目标后记得兑现离场。', { at: 38 }),
  ];
}

// 生成尖塔牌组（deck 模式）首分钟提示。
function deckTips(config: GameConfig): CoachTip[] {
  const dk = config.rules.deck;
  return [
    tip('deck-1', `每回合抽 ${dk.drawPerTurn} 张手牌（手牌上限 ${dk.handSize} 张）、拥有 ${dk.energy} 点能量；点击可打出的手牌即可出牌。`, { at: 2 }),
    tip('deck-2', '敌人头顶会预告下回合意图，先看意图再决定攻击还是格挡。', { at: 10 }),
    tip('deck-3', `战斗胜利后从 ${dk.cardRewardChoices} 张牌中选一张，也可以跳过换金币。`, { wave: 2 }),
    tip('deck-4', `营地可休息回复 ${Math.round(dk.campRestPct * 100)}% 生命或升级一张牌，精英与首领层会掉落遗物。`, { wave: 4 }),
  ];
}

// 生成绝境求生（survivalTimeline 规则组）首分钟提示。
function survivalTips(config: GameConfig): CoachTip[] {
  const tl = config.rules.survivalTimeline;
  const firstSupply = tl.supplyAtPct.length > 0 ? Math.min(...tl.supplyAtPct) * config.rules.survivalSeconds : 20;
  // 按实际补给选项数与名称生成提示，避免关闭第三项（强化）后仍宣称三选一。
  const supplyOptions = survivalSupplyOptions(tl);
  const supplyCount = supplyOptions.length;
  const supplyNames = supplyOptions.map((opt) => opt.name.replace('余烬', '')).join(' / ');
  return [
    tip('survival-1', '自动射击会锁定最近敌人，撑到倒计时归零即获胜；沿场边绕行走位，别被敌潮围住。', { at: 2 }),
    tip('survival-2', `进度到 ${Math.round((firstSupply / Math.max(1, config.rules.survivalSeconds)) * 100)}% 弹出补给${supplyCount}选一（${supplyNames}）：按状态挑选。`, { at: Math.max(6, firstSupply - 4) }),
    tip('survival-3', '精英潮前会全屏预警，留好闪避与爆发技能应对多只精英。', { at: Math.max(12, tl.eliteSurgeAtPct * config.rules.survivalSeconds - 9) }),
    tip('survival-4', '最后阶段环形弹幕看预警扇形找缺口；贴近敌弹擦弹充能，满槽后闪避升级破晓闪避清弹。', { at: Math.max(20, tl.barrageStartPct * config.rules.survivalSeconds - 3) }),
  ];
}

// 生成灵火护送（escortPush 规则组）首分钟提示。
function escortTips(config: GameConfig): CoachTip[] {
  const ep = config.rules.escortPush;
  return [
    tip('escort-1', `站在灵火 ${ep.pushRadius} 范围内会自动开火推车，附近无敌时灵火才前进。`, { at: 2 }),
    tip('escort-2', `离开灵火超过 ${ep.rollbackDelay} 秒会开始回滚，别追怪追得太远。`, { at: 12 }),
    tip('escort-3', '检查点会加时并回复灵火；守在灵火旁自动开火还能回血并获得攻速光环。', { at: 30 }),
    tip('escort-4', '敌人会绕过你直扑灵火，优先拦截远程与飞行怪；在灵火旁击杀可添薪直接推进进度。', { at: 52 }),
  ];
}

// 生成据点争夺（captureScore 规则组）首分钟提示。
function captureTips(config: GameConfig): CoachTip[] {
  const cs = config.rules.captureScore;
  const contest = cs.contestPause ? '双方同在则进度冻结' : '双方同在时敌方会反向推进';
  return [
    tip('capture-1', `站进未占领的阵眼会自动开火，且圈内无敌方才会占领，${contest}。`, { at: 2 }),
    tip('capture-2', '占据点后每秒得分；同时占住两处触发双阵，得分更快。', { at: 12 }),
    tip('capture-3', `持旗手会反向削减进度（每秒 ${cs.bannermanReversePerSec}），优先击杀后再安心占点。`, { at: 30 }),
    tip('capture-4', `第 ${cs.bossAtCaptures} 次占点后首领会登场，至少守住一处据点持续得分。`, { at: 55 }),
  ];
}

// 生成命运之门（gate 模式）首分钟提示。
function gateTips(config: GameConfig): CoachTip[] {
  const gd = config.rules.gateDraft;
  const draftOn = gd.enabled;
  const tips: CoachTip[] = [
    tip('gate-1', `每清空一波会开启命运之门，从 ${config.rules.gateChoices} 扇门中选一项强化。`, { at: 2 }),
  ];
  if (draftOn && (gd.skipEnabled || gd.refreshEnabled || gd.banishCount > 0)) {
    const bits: string[] = [];
    if (gd.skipEnabled) bits.push('跳过拿金币并回复生命');
    if (gd.refreshEnabled) bits.push('刷新换一批选项');
    if (gd.banishCount > 0) bits.push(`放逐 ${gd.banishCount} 次`);
    tips.push(tip('gate-2', `对当前构筑无用的门可以${bits.join('、')}。`, { intermission: true }));
  } else if (draftOn) {
    // 选门草案开启时门才有稀有度阶梯；首领后必出史诗门仅在 epicAfterBoss 开启时承诺。
    tips.push(
      tip('gate-2', gd.epicAfterBoss ? '门按波次提升稀有度，首领后必出史诗门。' : '门按波次提升稀有度，越往后高阶门越多。', { intermission: true }),
    );
  } else {
    // 旧版门为纯随机抽取：不宣称稀有度随波次提升或首领后高阶门。
    tips.push(
      tip(
        'gate-2',
        config.rules.gateCurseEnabled ? '每次清波会从门池随机抽取门，其中可能混入血誓诅咒门。' : '每次清波会从门池随机抽取门。',
        { intermission: true },
      ),
    );
  }
  tips.push(
    tip(
      'gate-3',
      draftOn
        ? gd.resonanceEnabled
          ? '门稀有度随波次提升；集齐特定恩赐组合会触发共鸣恩赐。'
          : '门稀有度随波次提升，留意不同颜色门的效果差异。'
        : config.rules.gateCurseEnabled
          ? '每次开启的门从门池随机抽取，可能遇到血誓诅咒门。'
          : '每次开启的门从门池随机抽取，按当前构筑选择最合适的强化。',
      { wave: 2 },
    ),
  );
  tips.push(
    tip(
      'gate-4',
      draftOn
        ? config.rules.gateCurseEnabled && gd.curseGateChance > 0
          ? '诅咒门会替换普通选项，贪图高收益前先看清血誓代价。'
          : '高阶门效果更强，按当前构筑选择最合适的强化。'
        : config.rules.gateCurseEnabled
          ? '随机门中可能混入血誓诅咒门，贪图高收益前先看清代价。'
          : '按当前构筑选择最合适的强化。',
      { wave: 4 },
    ),
  );
  return tips;
}

// 生成沙漏试炼（challenge / challengeScore）首分钟提示。
function challengeTips(config: GameConfig): CoachTip[] {
  const cs = config.rules.challengeScore;
  // 仅当玩法为挑战且评分处于综合模式时连击倍率与四项评分才实际生效；纯时间模式仍按剩余时间评级。
  const composite = config.rules.mode === 'challenge' && cs.enabled && cs.mode === 'composite';
  const comboOn = composite && cs.comboEnabled;
  return [
    tip('challenge-1', lastWaveHasBoss(config) ? '倒计时已开始：清空全部波次并击败最终首领，超时即失败。' : '倒计时已开始：清空全部波次即可通关，超时即失败。', { at: 2 }),
    tip(
      'challenge-2',
      comboOn
        ? '连续击杀会提升连击倍率，受伤会掉档，尽量保持输出节奏。'
        : composite
          ? '连击倍率已关闭：专注压时间、少受伤并尽量无伤全清，为综合评分多拿分项。'
          : '限时内尽量速战速决，通关评级按剩余时间计算。',
      { at: 12 },
    ),
    tip(
      'challenge-3',
      composite ? '综合评分看时间、承伤、连击与无伤全清四项，S 级需要多项分项达标。' : '通关评级按剩余时间评定，剩余越多评级越高。',
      { at: 28 },
    ),
    tip('challenge-4', '血量和计时都很宝贵，优先处理远程与召唤怪。', { at: 48 }),
  ];
}

// 生成无尽回廊（endlessCycle 规则组）首分钟提示。
function endlessTips(config: GameConfig): CoachTip[] {
  const ec = config.rules.endlessCycle;
  const waveLen = config.waves.length;
  return [
    tip('endless-1', `每 ${waveLen} 波为一轮轮回，轮次越高敌人越强，量力而行。`, { at: 2 }),
    tip(
      'endless-2',
      ec.modifierEnabled
        ? ec.modifierStartCycle <= 1
          ? '每轮都会附带随机词缀，留意本轮的规则变化。'
          : `第 ${ec.modifierStartCycle} 轮起每轮附带随机词缀，留意规则变化。`
        : '每轮开始会短暂喘息并回复生命，把握调整时机。',
      { wave: 3 },
    ),
    tip(
      'endless-3',
      ec.chestEnabled
        ? ec.bankEnabled
          ? '轮末宝箱可回血拿金币，也能选择存分撤离。'
          : '轮末宝箱可回复生命并奖励金币。'
        : '轮末首领战后继续下一轮，注意保留技能冷却。',
      { wave: Math.max(1, waveLen - 1) },
    ),
    tip(
      'endless-4',
      ec.softCapCycle > 0
        ? ec.chestEnabled && ec.bankEnabled
          ? `第 ${Number(ec.softCapCycle) + 1} 轮起敌人成长倍率会逐步折算，及时存分撤离更稳。`
          : `第 ${Number(ec.softCapCycle) + 1} 轮起敌人成长倍率会逐步折算，尽量保持高层数并留意生命。`
        : '层数越深越危险，随时留意生命与技能冷却。',
      { wave: waveLen + 1 },
    ),
  ];
}

// 生成千军割草（killRush 规则组）首分钟提示。
function hordeTips(config: GameConfig): CoachTip[] {
  const kr = config.rules.killRush;
  // 档位效果按实际开关与数值生成，关闭或零值的奖励不再写进教练提示。
  const tierEffects: string[] = [];
  if (kr.tier5PickupPct > 0) tierEffects.push('拾取范围提升');
  if (kr.tier5MovePct > 0) tierEffects.push('移速提升');
  if (kr.tier10ShockwavePct > 0) tierEffects.push('冲击波');
  // 与运行期及导出同口径：概率与伤害比例同时大于 0 才承诺余烬风暴。
  const stormOn = kr.tier15StormChance > 0 && kr.tier15StormPct > 0;
  if (stormOn) tierEffects.push('余烬风暴');
  const tierEffectText = tierEffects.length > 0 ? tierEffects.join('、') : '连杀增益';
  const topTierParts: string[] = [];
  if (kr.tier15ResetDash) topTierParts.push('刷新闪避');
  if (stormOn) {
    topTierParts.push(kr.tier15StormChance >= 1 ? '触发余烬风暴' : `概率触发余烬风暴（${Math.round(kr.tier15StormChance * 100)}%）`);
  }
  if (Math.max(0, Math.round(kr.tier15GoldRain)) > 0) topTierParts.push('洒落金币雨');
  const topTierText = topTierParts.length > 0 ? topTierParts.join('、') : '达到最高档位';
  return [
    tip('horde-1', '靠近敌人会自动 360° 旋斩，击杀叠加连杀层数并充能无双槽，满槽按 Q 释放无敌无双乱舞。', { at: 2 }),
    tip('horde-2', `${kr.tierStacks.join(' / ')} 层触发档位效果：${tierEffectText}。`, { kills: kr.tierStacks[0] }),
    tip(
      'horde-3',
      kr.hurtResetsDecayTimer
        ? `断连 ${kr.decaySeconds} 秒后层数会逐层衰减，受伤会重置衰减计时，别停下输出。`
        : `断连 ${kr.decaySeconds} 秒后层数会逐层衰减，受伤不会重置衰减计时，注意保持连续击杀。`,
      { at: 14 },
    ),
    tip('horde-4', `${kr.tierStacks[2]} 层会${topTierText}，精英群里也能站住。`, { kills: kr.tierStacks[2] }),
  ];
}

// 生成首领连战（bossRush 规则组）首分钟提示。
function bossrushTips(config: GameConfig): CoachTip[] {
  const br = config.rules.bossRush;
  const phasePct = Math.round(br.phase2AtPct * 100);
  // 与运行期 bossRushKillHealPct 一致：总回血为基础 bossRushHealPct 叠加连战祝福额外回血，为 0 时不承诺回血。
  const healPct = Math.max(0, config.rules.bossRushHealPct + (isRuleGroupActive(config.rules, 'bossRush') && br.blessingEnabled ? Math.max(0, br.blessingHealOnKillPct) : 0));
  return [
    tip('bossrush-1', '连续击败全部首领即可通关，每场转场后下一位首领立刻登场。', { at: 2 }),
    tip(
      'bossrush-2',
      br.phase2Enabled
        ? `首领 ${phasePct}% 生命进入阶段 2 并提速；招式命中瞬间闪避触发完美闪避，凝时并露出破绽。`
        : '本场不触发阶段 2 强化；招式命中瞬间闪避可触发完美闪避，凝时并露出破绽。',
      { at: 12 },
    ),
    tip(
      'bossrush-3',
      br.blessingEnabled
        ? `${healPct > 0 ? `击杀首领回复 ${formatCoachPct(healPct)} 生命` : '击杀首领不会回复生命'}，并从 ${br.blessingChoiceCount} 张连战祝福中选一张叠加。`
        : healPct > 0
          ? `击杀首领回复 ${formatCoachPct(healPct)} 生命，专注应对下一位首领。`
          : '击杀首领不会回复生命，专注应对下一位首领。',
      { at: 28 },
    ),
    tip(
      'bossrush-4',
      br.phase2Enabled && br.blessingEnabled
        ? '保留闪避应对阶段 2 新招，祝福叠加后越战越强。'
        : br.phase2Enabled
          ? '保留闪避应对阶段 2 新招，稳住输出节奏。'
          : br.blessingEnabled
            ? '祝福叠加后越战越强，留意走位减少受伤。'
            : '保持走位稳定输出，留好闪避应对首领连招。',
      { at: 48 },
    ),
  ];
}

// 生成双王轮影（bossrush + twinBoss）首分钟提示。
function twinbossTips(config: GameConfig): CoachTip[] {
  const tb = config.rules.twinBoss;
  // 按实际非零数值拼装狂暴强化说明，零值效果不再承诺不存在的回复或攻速提升。
  const enrageParts: string[] = [];
  if (Math.max(0, tb.enrageHealPct) > 0) enrageParts.push(`狂暴回复 ${formatCoachPct(tb.enrageHealPct)} 生命`);
  if (Math.max(0, tb.enrageHaste) > 0) enrageParts.push(`攻速 +${formatCoachPct(tb.enrageHaste)}`);
  if (tb.inheritMove) enrageParts.push('继承招式');
  const enrageText = enrageParts.length > 0 ? `倒下一王后另一王会${enrageParts.join('、')}，留好爆发再收割。` : '倒下一王后另一王不会获得额外强化，留好爆发再收割。';
  return [
    tip('twinboss-1', '两位首领同场作战，只有持令牌的首领使用主招；持令牌者头顶显示令牌与轮换倒计时，留意切换集火。', { at: 0, duration: 3 }),
    tip('twinboss-2', `令牌每隔 ${tb.tokenInterval} 秒轮换，轮换前会有闪烁与音效预警。`, { at: 1, duration: 7 }),
    tip('twinboss-3', enrageText, { at: 26 }),
    tip('twinboss-4', '伙伴生命与伤害较低，根据轮换播报优先集火当前持令牌的首领。', { at: 45 }),
  ];
}

// 生成诅咒试炼（curseTrial 规则组）首分钟提示。
function cursetrialTips(config: GameConfig): CoachTip[] {
  const ct = config.rules.curseTrial;
  const skip = Math.round(ct.skipHealPct * 100);
  return [
    tip('cursetrial-1', skip > 0 ? `开局先选一条诅咒契约，也可以跳过并回复 ${skip}% 生命。` : '开局先选一条诅咒契约，之后每过几波都会再次弹出试炼祭坛。', { at: 0 }),
    tip('cursetrial-2', `每 ${ct.choiceInterval} 波会再次出现试炼祭坛，契约等级越高奖励倍率越高。`, { at: 14 }),
    tip('cursetrial-3', '试炼会提高奖励倍率与幸运，冲击更高里程碑等级。', { at: 30 }),
    tip('cursetrial-4', `试炼达到 ${ct.bossAffixAtTrialLevel} 级后首领会带词缀，量力而行并留好闪避。`, { at: 48 }),
  ];
}

// 生成精英狂欢（eliteCarnival 规则组）首分钟提示。
function elitecarnivalTips(config: GameConfig): CoachTip[] {
  const ec = config.rules.eliteCarnival;
  // 词缀数量上限与运行期一致：按词缀池各类别实际可用数量与类别上限收敛，全为 0 时精英不携带任何词缀。
  const offenseCap = Math.max(0, Math.round(ec.offenseMax));
  const defenseCap = Math.max(0, Math.round(ec.defenseMax));
  const controlCap = Math.max(0, Math.round(ec.controlMax));
  const effectiveMax = eliteAffixEffectiveMax(config.rules);
  // 与运行期 eliteAffixCount 一致：全部编排波次都早于 minWaveFor3 时词缀数量上限按 2 封顶，不会进入 2–affixMaxCount 区间。
  const earlyOnly = config.waves.length > 0 && config.waves.length < ec.minWaveFor3;
  const runMax = earlyOnly ? Math.min(2, effectiveMax) : effectiveMax;
  const affixCountText =
    effectiveMax <= 0
      ? '精英不会携带词缀'
      : earlyOnly
        ? runMax <= 1
          ? '精英携带 1 条词缀'
          : `精英携带 1–${runMax} 条词缀`
        : ec.minWaveFor3 <= 1
          ? runMax <= 1
            ? '精英携带 1 条词缀'
            : runMax <= 2
              ? '精英携带 2 条词缀'
              : `精英携带 2–${runMax} 条词缀`
          : effectiveMax <= 1
            ? '精英携带 1 条词缀'
            : `精英携带 1–${runMax} 条词缀（第 ${ec.minWaveFor3} 波前 1–${Math.min(2, runMax)} 条${Math.min(2, runMax) === runMax ? '' : `，之后 ${Math.min(2, runMax)}–${runMax} 条`}）`;
  const slayerDrop = Math.max(0, Math.round(ec.slayerDropBonus));
  // 仅点名实际开启且对应类别上限大于 0 的新词缀，三类都不可用时退回通用高威胁描述。
  const specialNames = [
    ec.frostRingEnabled && controlCap > 0 ? '冰环' : '',
    ec.mortarEnabled && offenseCap > 0 ? '投石' : '',
    ec.regenEnabled && defenseCap > 0 ? '再生' : '',
  ].filter(Boolean);
  const specialText = specialNames.length > 0 ? specialNames.join('、') : '';
  // 与运行期 eliteCarnivalKingWave 的取整比较保持一致。
  const kingWave = Math.round(ec.kingWave);
  const kingOn = ec.kingEnabled && kingWave >= 1 && kingWave <= config.waves.length;
  // 零词缀上限时精英猎手仍按运行期触发，文案需保留回血/刷新技能/连杀冲击波说明而不是笼统按普通精英处理。
  const slayerHeal = ec.slayerHealPct > 0 ? '回复生命并' : '';
  const slayerDropText = slayerDrop > 0 ? '、额外掉宝' : '';
  return [
    tip(
      'elitecarnival-1',
      effectiveMax <= 0
        ? ec.slayerEnabled
          ? `当前常规精英不会携带词缀，但击杀精英仍会触发精英猎手${slayerHeal}刷新技能（双生契约额外词缀与精英之王固定词缀不受类别上限影响）。`
          : '当前词缀类别上限均为 0，常规精英不会携带词缀（双生契约额外词缀与精英之王固定词缀不受类别上限影响）。'
        : ec.slayerEnabled
          ? `${affixCountText}，击杀可触发精英猎手${slayerHeal}刷新技能。`
          : `${affixCountText}，词缀越多掉落与幸运越高，优先处理高威胁目标。`,
      { at: 2 },
    ),
    tip(
      'elitecarnival-2',
      effectiveMax <= 0
        ? ec.slayerEnabled
          ? `当前常规精英不会携带词缀，但击杀精英仍可触发精英猎手：${ec.slayerChainWindow} 秒内连杀精英释放冲击波并刷新技能${slayerDropText}。`
          : '当前常规精英不会携带词缀，清场时按普通精英处理即可。'
        : ec.slayerEnabled
          ? `${ec.slayerChainWindow} 秒内连续击杀精英会释放冲击波并刷新技能${slayerDropText}。`
          : '带词缀的精英掉宝与幸运更高，优先集火落单精英减少受压。',
      { kills: 3 },
    ),
    tip(
      'elitecarnival-3',
      kingOn
        ? `第 ${kingWave} 波会迎来精英之王，提前攒好爆发。`
        : effectiveMax <= 0
          ? ec.slayerEnabled
            ? '当前常规精英不会携带词缀，但击杀精英仍会触发精英猎手回馈技能。'
            : '当前常规精英不会携带词缀，按普通精英处理即可。'
          : specialText
            ? `精英词缀在每次出怪时随机附加，优先集火带${specialText}的精英。`
            : '精英词缀在每次出怪时随机附加，优先集火高威胁词缀精英。',
      { at: 20 },
    ),
    tip(
      'elitecarnival-4',
      effectiveMax <= 0
        ? ec.slayerEnabled
          ? '当前常规精英不会携带词缀，留意精英猎手连杀冲击波与掉宝效果。'
          : '当前常规精英不会携带词缀，专注清理高威胁目标即可。'
        : specialText
          ? `精英词缀越多掉落与幸运越高，优先处理带${specialText}的目标。`
          : '精英词缀越多掉落与幸运越高，优先处理高威胁词缀目标。',
      { at: 40 },
    ),
  ];
}

// 生成余烬远征（standard + pacing / lootRules）首分钟提示。
function standardTips(config: GameConfig): CoachTip[] {
  const rules = config.rules;
  const boss = lastWaveHasBoss(config);
  const altar = rules.altarEnabled ? '清波后出现的余烬祭坛也要记得三选一。' : '留意恩赐之间的搭配，尽早凑出成型构筑。';
  return [
    tip('standard-1', boss ? '逐波清空敌人推进，最后一波击败首领即可通关。' : '逐波清空敌人推进，清空全部波次即可通关。', { at: 2 }),
    tip('standard-2', `升级时从三项恩赐中选一项；${altar}`, { at: 13 }),
    tip('standard-3', '精英与首领掉落的装备更稀有，打开背包可对比、拖拽或一键换装更强的战利品。', { at: 28 }),
    // 与运行期 activePacingRules 和 earlyCallQuote 一致：牌组等非节奏适用玩法或奖励比例为 0 时，不承诺额外金币。
    tip('standard-4', isRuleGroupActive(rules, 'pacing') && rules.pacing.earlyCallEnabled && rules.pacing.earlyCallBonus > 0 ? '休整期按 N 可提前开波拿额外金币，也能整理装备迎接下一波。' : '波次间隙可以调整走位与装备，准备迎接下一波。', { intermission: true }),
  ];
}

// 按玩法与规则组启用状态返回当前作品的开局引导提示；空白沙盒返回空列表。
export function coachTipsForConfig(config: GameConfig): CoachTip[] {
  const rules = config.rules;
  // 牌组/赌坊/双王等模式引导仅在对应规则组开启时播放，关闭规则组退回旧玩法后走通用或旧版提示。
  if (rules.mode === 'deck' && rules.deck.enabled) return deckTips(config);
  if (rules.mode === 'gamble' && rules.gamble.enabled) return gambleTips(config);
  if (rules.mode === 'bounty') {
    return rules.extraction.enabled
      ? extractionTips(config)
      : [
          tip('bounty-legacy-1', '每份悬赏契约限时猎杀精英目标，完成契约回复生命并推进下一份。', { at: 2 }),
          tip('bounty-legacy-2', '悬赏目标会带有轮换契约词缀，留意属性变化。', { wave: 2 }),
        ];
  }
  if (rules.mode === 'defense') {
    // 与引擎 isTowerMode 一致：仅当 tower 规则组启用且路径为四条建塔路径之一时才启用自由建塔与攻城引导，否则回退旧炮塔提示。
    const towerMode = rules.tower.enabled && isTowerBuildPath(rules.tower.path);
    if (!towerMode) {
      // 旧炮塔防御下 coreRegen > 0 仍会每帧回复核心，关闭核心修复时不能笼统称核心不会自动修复。
      const legacyRegen = Math.max(0, rules.coreRegen);
      const legacyRepairText = rules.coreRepairEnabled
        ? '清空波次与击败首领可修复核心，注意回防拦截。'
        : legacyRegen > 0
          ? `核心修复已关闭，但核心仍按每秒 ${formatCoachPct(legacyRegen)} 生命持续回复，注意回防拦截。`
          : '核心不会自动修复，注意回防拦截漏网之敌。';
      return [
        tip('defense-legacy-1', '守住中央核心并撑过全部波次即可获胜。', { at: 2 }),
        tip('defense-legacy-2', legacyRepairText, { wave: 2 }),
      ];
    }
    return rules.siege.enabled ? siegeTips(config) : towerTips(config);
  }
  if (rules.mode === 'survival') {
    if (!rules.survivalTimeline.enabled) {
      return [
        tip('survival-legacy-1', '撑到倒计时归零即获胜；绕场走位清理递增敌潮。', { at: 2 }),
        tip('survival-legacy-2', rules.survivalBarrageEnabled ? '留意场地边缘交替释放的环形与扇形弹幕。' : '保持走位清理敌潮，坚持到倒计时归零。', { at: 15 }),
      ];
    }
    return survivalTips(config);
  }
  if (rules.mode === 'escort') {
    if (rules.escortPush.enabled) return escortTips(config);
    return [
      tip('escort-legacy-1', '护送灵火沿路径前行，进度走满即获胜，灵火生命归零则失败。', { at: 2 }),
      tip('escort-legacy-2', '敌人会绕过主角直扑灵火，优先拦截靠近灵火的敌人。', { at: 15 }),
    ];
  }
  if (rules.mode === 'capture') {
    if (rules.captureScore.enabled) return captureTips(config);
    return [
      tip('capture-legacy-1', '在时限内占领全部据点即可获胜。', { at: 2 }),
      tip('capture-legacy-2', '站进阵眼读条占点，阵内有敌人时进度暂停，离开后缓慢回落。', { at: 12 }),
    ];
  }
  if (rules.mode === 'gate') return gateTips(config);
  if (rules.mode === 'challenge') return challengeTips(config);
  if (rules.mode === 'endless') {
    return rules.endlessCycle.enabled
      ? endlessTips(config)
      : [
          tip('endless-legacy-1', '每轮循环往复、永不终结，轮次越深敌人越强。', { at: 2 }),
          tip('endless-legacy-2', '积累波次与击杀提升评分，倒下即结算本局。', { wave: 3 }),
        ];
  }
  if (rules.mode === 'bossrush') {
    if (!rules.bossRush.enabled) {
      // 规则组关闭时连战祝福不生效，回血只取决于基础 bossRushHealPct。
      const legacyHeal = Math.max(0, config.rules.bossRushHealPct);
      return [
        tip('bossrush-legacy-1', `连续击败全部首领即可通关${legacyHeal > 0 ? '，击败首领可回复生命' : ''}。`, { at: 2 }),
        tip('bossrush-legacy-2', '首领生命降低后会进入更强阶段，保留闪避应对新招。', { at: 12 }),
      ];
    }
    return rules.twinBoss.enabled ? twinbossTips(config) : bossrushTips(config);
  }
  // 旧版赌坊/牌组关闭规则组后退化普通波次：仅 standard 生效的连杀/诅咒/精英狂欢引导不播放，
  // 启用节奏或掉落规则组时仍回退通用波次引导。
  if (rules.mode === 'standard') {
    if (rules.killRush.enabled) return hordeTips(config);
    if (rules.curseTrial.enabled) return cursetrialTips(config);
    if (rules.eliteCarnival.enabled) return elitecarnivalTips(config);
  }
  if (isRuleGroupActive(rules, 'pacing') || isRuleGroupActive(rules, 'lootRules')) return standardTips(config);
  return [];
}
