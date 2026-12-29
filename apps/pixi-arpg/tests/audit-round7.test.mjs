// 第七轮对抗性审计修复回归测试：覆盖双王攻城运行期、规则取整口径、恩赐过滤、精英词缀有效上限、存储历史结果、编辑器摘要与导出动态文案。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { validateGameConfig, autoFixGameConfig } from '../src/game/validate.ts';
import { RULE_CROSS_CHECKS } from '../src/game/rule-meta.ts';
import { drawBoons } from '../src/game/progression.ts';
import { createRng } from '../src/game/rng.ts';
import { ELITE_AFFIXES, eliteAffixEffectiveMax, eliteAffixPool } from '../src/game/affixes.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { coachTipsForConfig } from '../src/game/coach.ts';

// 每个测试前清空伪 localStorage 与 appStorage 内存兜底，并允许按需让指定键的写入失败。
const localBacking = new Map();
let failWhen = null;
const fakeLocalStorage = {
  get length() {
    return localBacking.size;
  },
  key(index) {
    return Array.from(localBacking.keys())[index] ?? null;
  },
  getItem(key) {
    return localBacking.has(key) ? localBacking.get(key) : null;
  },
  setItem(key, value) {
    if (failWhen && failWhen(String(key))) throw new Error('quota exceeded');
    localBacking.set(String(key), String(value));
  },
  removeItem(key) {
    localBacking.delete(String(key));
  },
};
globalThis.window = { localStorage: fakeLocalStorage, location: { search: '' } };
const storage = await import('../src/game/storage.ts');
const { appStorage } = await import('../src/game/prefs.ts');

beforeEach(() => {
  localBacking.clear();
  for (const key of appStorage.keys()) appStorage.removeItem(key);
  failWhen = null;
});

// 读取指定文件内容，用于运行期接线防回归断言。
const testsDir = path.dirname(fileURLToPath(import.meta.url));
function source(relative) {
  return fs.readFileSync(path.resolve(testsDir, '..', relative), 'utf8');
}

// 按标识读取教练提示文本。
function coachText(config, id) {
  const tip = coachTipsForConfig(config).find((item) => item.id === id);
  assert.ok(tip, `缺少教练提示 ${id}`);
  return tip.text;
}

// 生成导出说明 HTML 文本。
function guideHtml(templateId, mutate) {
  const config = buildGameFromTemplate(templateId, { id: `r7-guide-${templateId}`, title: `第七轮导出-${templateId}` });
  mutate?.(config);
  return buildStandaloneHtml(config, '/*engine*/');
}

test('规则校验按运行期取整口径：精英波重合、连杀档位上限、双王遭遇文案与弹幕预警仅提醒', () => {
  // 精英波与小数首领波按 Math.round 比较：4.6 取整为 5，与精英波 5 重合。
  const pacing = createDefaultGameConfig();
  pacing.rules.pacing.enabled = true;
  pacing.rules.pacing.eliteWaves = [5];
  pacing.rules.pacing.bossWave = 4.6;
  assert.ok(validateGameConfig(pacing).some((issue) => issue.message.includes('精英波次列表不应包含首领波次')));
  pacing.rules.pacing.bossWave = 4.4;
  assert.ok(!validateGameConfig(pacing).some((issue) => issue.message.includes('精英波次列表不应包含首领波次')));

  // 疾风连杀：运行期 ceil(tierStacks[2]) <= round(maxStacks) 才可达最高档。
  const rush = createDefaultGameConfig();
  rush.rules.killRush.enabled = true;
  rush.rules.killRush.tierStacks = [5, 10, 15.2];
  rush.rules.killRush.maxStacks = 15;
  assert.ok(validateGameConfig(rush).some((issue) => issue.severity === 'error' && issue.message.includes('档位层数')));
  const rushFixed = autoFixGameConfig(rush);
  assert.equal(rushFixed.config.rules.killRush.maxStacks, 16);
  assert.equal(rushFixed.remaining.filter((issue) => issue.severity === 'error').length, 0, '一键修复后不应残留错误');
  const rushRound = createDefaultGameConfig();
  rushRound.rules.killRush.enabled = true;
  rushRound.rules.killRush.tierStacks = [5, 10, 15.2];
  rushRound.rules.killRush.maxStacks = 15.6;
  assert.ok(!validateGameConfig(rushRound).some((issue) => issue.message.includes('档位层数')), 'round(15.6)=16 可覆盖 ceil(15.2)=16');

  // 双王遭遇数多于编排波次：多余组合不会出现；少于波次才会循环复用最后一组。
  const twinMore = buildGameFromTemplate('bossrush', { id: 'r7-twin-more', title: '双王超出' });
  twinMore.rules.twinBoss.enabled = true;
  twinMore.rules.twinBoss.encounters = 12;
  const moreIssues = validateGameConfig(twinMore);
  assert.ok(moreIssues.some((issue) => issue.severity === 'warn' && issue.message.includes('之后的遭遇不会出现')));
  assert.ok(!moreIssues.some((issue) => issue.severity === 'warn' && issue.message.includes('多出的场次会循环复用最后一组遭遇')));
  const twinLess = buildGameFromTemplate('bossrush', { id: 'r7-twin-less', title: '双王不足' });
  twinLess.rules.twinBoss.enabled = true;
  twinLess.rules.twinBoss.encounters = 2;
  assert.ok(validateGameConfig(twinLess).some((issue) => issue.message.includes('循环复用最后一组遭遇')));

  // 弹幕预警窗口提醒不挂自动修复：修复其它错误时保留原值，仅作为提醒保留。
  const barrageCheck = RULE_CROSS_CHECKS.find((entry) => entry.id === 'survival-barrage-warn-window');
  assert.ok(barrageCheck);
  assert.equal(barrageCheck.fix, undefined, '提醒级校验不应挂自动修复');
  const mix = createDefaultGameConfig();
  mix.rules.twinBoss.enabled = true;
  mix.rules.twinBoss.encounters = 12;
  mix.rules.survivalTimeline.enabled = true;
  mix.rules.survivalTimeline.barrageInterval = 1;
  mix.rules.survivalTimeline.barrageWarnSeconds = 3;
  const fixed = autoFixGameConfig(mix);
  assert.equal(fixed.config.rules.survivalTimeline.barrageWarnSeconds, 3, '修复其它错误时不应顺带改动提醒项');
  assert.ok(fixed.remaining.some((issue) => issue.severity === 'warn' && issue.message.includes('弹幕预警时长')));
});

test('对首领伤害恩赐按规则组首领来源保留：据点/护送/搜打撤', () => {
  const isBossDamage = (boon) => boon.effect.kind === 'stat' && boon.effect.key === 'bossDamage';
  // 去掉编排中的 boss- 条目，确保判定只来自规则组。
  const makeConfig = (mode) => {
    const config = createDefaultGameConfig();
    config.rules.mode = mode;
    config.waves = config.waves.map((wave) => ({
      ...wave,
      entries: wave.entries.filter((entry) => !entry.type.startsWith('boss-')),
    }));
    return config;
  };
  const drawn = (config) => drawBoons(createRng(20261229), config, {}, config.boons.length);

  // 据点点数达标：规则组生成首领，保留弑君；关闭规则组则过滤。
  const capture = makeConfig('capture');
  capture.rules.captureScore.enabled = true;
  capture.rules.captureZones = Math.max(1, Math.round(capture.rules.captureScore.bossAtCaptures));
  assert.ok(drawn(capture).some(isBossDamage), '据点模式达标后应可抽到对首领伤害恩赐');
  capture.rules.captureScore.enabled = false;
  assert.ok(!drawn(capture).some(isBossDamage), '据点旧玩法无规则组首领时应过滤');

  // 护送分段首领：规则组启用即保留。
  const escort = makeConfig('escort');
  escort.rules.escortPush.enabled = true;
  assert.ok(drawn(escort).some(isBossDamage), '护送推车规则组会生成拦截首领');
  escort.rules.escortPush.enabled = false;
  assert.ok(!drawn(escort).some(isBossDamage));

  // 搜打撤猎犬首领：规则组启用即保留。
  const bounty = makeConfig('bounty');
  bounty.rules.extraction.enabled = true;
  assert.ok(drawn(bounty).some(isBossDamage), '搜打撤规则组会生成猎场主');
  bounty.rules.extraction.enabled = false;
  assert.ok(!drawn(bounty).some(isBossDamage));
});

test('精英词缀有效上限同时计入类别上限与可用词缀池', () => {
  const rules = createDefaultGameConfig().rules;
  const ec = rules.eliteCarnival;
  ec.affixMaxCount = 4;
  ec.offenseMax = 0;
  ec.defenseMax = 0;
  ec.controlMax = 0;
  assert.equal(eliteAffixEffectiveMax(rules), 0, '类别上限全 0 时精英不携带词缀');

  // 仅控制类可用且关闭冰环：控制池只剩分裂 1 条，实际上限为 1。
  ec.controlMax = 4;
  ec.frostRingEnabled = false;
  const controlAvailable = ELITE_AFFIXES.filter((affix) => affix.category === 'control' && affix.id !== 'frostRing').length;
  assert.equal(controlAvailable, 1);
  assert.equal(eliteAffixEffectiveMax(rules), 1);
  assert.equal(eliteAffixPool(rules).filter((affix) => affix.category === 'control').length, 1);

  // 教练：全 0 时四条提示都不再描述携带词缀。
  const zeroConfig = createDefaultGameConfig();
  zeroConfig.rules.eliteCarnival.enabled = true;
  zeroConfig.rules.eliteCarnival.offenseMax = 0;
  zeroConfig.rules.eliteCarnival.defenseMax = 0;
  zeroConfig.rules.eliteCarnival.controlMax = 0;
  zeroConfig.rules.eliteCarnival.kingEnabled = false;
  for (const id of ['elitecarnival-1', 'elitecarnival-2', 'elitecarnival-3', 'elitecarnival-4']) {
    const text = coachText(zeroConfig, id);
    assert.ok(!text.includes('精英携带') && !text.includes('带词缀的精英') && !text.includes('词缀越多'), `${id} 不应描述携带词缀：${text}`);
  }
  assert.ok(coachText(zeroConfig, 'elitecarnival-2').includes('不会携带词缀'));
  assert.ok(coachText(zeroConfig, 'elitecarnival-3').includes('不会携带词缀'));

  // 教练：控制池受限时按实际可用上限描述，不夸大 1–4 条。
  const limitedConfig = createDefaultGameConfig();
  limitedConfig.rules.eliteCarnival.enabled = true;
  limitedConfig.rules.eliteCarnival.affixMaxCount = 4;
  limitedConfig.rules.eliteCarnival.offenseMax = 0;
  limitedConfig.rules.eliteCarnival.defenseMax = 0;
  limitedConfig.rules.eliteCarnival.controlMax = 4;
  limitedConfig.rules.eliteCarnival.frostRingEnabled = false;
  limitedConfig.rules.eliteCarnival.kingEnabled = false;
  assert.ok(coachText(limitedConfig, 'elitecarnival-1').includes('精英携带 1 条词缀'));
  assert.ok(!coachText(limitedConfig, 'elitecarnival-1').includes('1–4'));
});

test('导出文案按运行期口径动态生成：搜打撤百分号、连杀档位、精英上限、恩赐保底与无尽软上限', () => {
  // 搜打撤百分比不重复输出 %%。
  const bountyHtml = guideHtml('bounty');
  assert.ok(!bountyHtml.includes('%%'), '百分比不应重复输出 %');
  assert.ok(bountyHtml.includes('受击打断并回退'));

  // 连杀档位按开关与零值生成：关闭或零值奖励不写入，全部关闭时输出中性描述。
  const hordeHtml = guideHtml('horde', (config) => {
    const kr = config.rules.killRush;
    kr.tier5PickupPct = 0;
    kr.tier5MovePct = 0;
    kr.tier10ShockwavePct = 0;
    kr.tier15ResetDash = false;
    kr.tier15GoldRain = 0;
    kr.tier15StormChance = 0;
  });
  const hordeLine = hordeHtml.match(/连杀档位（[^）]+）：([^。]+)。/);
  assert.ok(hordeLine, '应输出连杀档位说明');
  assert.ok(!hordeLine[1].includes('刷新闪避') && !hordeLine[1].includes('金币雨') && !hordeLine[1].includes('余烬风暴'));
  assert.ok(!hordeLine[1].includes('攻击力冲击波'));
  assert.ok(hordeLine[1].includes('达到最高档位'));
  assert.ok(hordeLine[1].includes('无额外档位奖励'));
  const hordeOn = guideHtml('horde', (config) => {
    config.rules.killRush.tier15ResetDash = true;
    config.rules.killRush.tier15GoldRain = 3;
    config.rules.killRush.tier15StormChance = 0.5;
    config.rules.killRush.tier15StormPct = 0.4;
  });
  assert.ok(hordeOn.includes('刷新闪避'));
  assert.ok(hordeOn.includes('金币雨'));
  assert.ok(hordeOn.includes('余烬风暴'));

  // 精英狂欢：类别上限全 0 时不承诺携带词缀，也不与通用精英说明矛盾。
  const ecZero = guideHtml('elitecarnival', (config) => {
    config.rules.eliteCarnival.offenseMax = 0;
    config.rules.eliteCarnival.defenseMax = 0;
    config.rules.eliteCarnival.controlMax = 0;
  });
  assert.ok(ecZero.includes('精英狂欢：当前词缀类别上限均为 0'));
  assert.ok(!ecZero.includes('精英至多携带'));
  assert.ok(ecZero.includes('当前类别上限均为 0，常规精英不会携带词缀（双生契约额外词缀与精英之王固定词缀除外）。'));

  // 第 1 波即进入后期区间时省略「第 1 波前」；精英猎手额外掉宝随数值生成。
  const ecLate = guideHtml('elitecarnival', (config) => {
    const ec = config.rules.eliteCarnival;
    ec.minWaveFor3 = 1;
    ec.affixMaxCount = 4;
    ec.offenseMax = 4;
    ec.defenseMax = 4;
    ec.controlMax = 4;
    ec.slayerEnabled = true;
    ec.slayerDropBonus = 0;
  });
  assert.ok(ecLate.includes('精英至多携带 4 条词缀（2–4 条'));
  assert.ok(!ecLate.includes('第 1 波前'));
  const slayerLine = ecLate.match(/精英猎手击杀精英[^。]+。/);
  assert.ok(slayerLine);
  assert.ok(!slayerLine[0].includes('额外掉宝'));
  const ecDrop = guideHtml('elitecarnival', (config) => {
    config.rules.eliteCarnival.slayerEnabled = true;
    config.rules.eliteCarnival.slayerDropBonus = 2;
  });
  assert.ok(/精英猎手击杀精英[^。]+额外掉宝/.test(ecDrop));

  // 命运之门保底按「选门次数」口径描述。
  const gateHtml = guideHtml('gate', (config) => {
    config.rules.gateDraft.enabled = true;
    config.rules.gateDraft.guaranteeBoonWithin = 4;
  });
  assert.ok(gateHtml.includes('每 4 次选门至少 1 扇恩赐门'));
  assert.ok(!gateHtml.includes('每 4 扇门'));

  // 无尽软上限折算对象为敌人成长倍率。
  const endlessHtml = guideHtml('endless', (config) => {
    config.rules.endlessCycle.softCapCycle = 12;
  });
  assert.ok(endlessHtml.includes('第 13 轮起敌人成长倍率按每轮'));
  assert.ok(!endlessHtml.includes('轮起分数'));
});

test('导出塔防与退化玩法口径：攻城上限、节奏覆盖、仅标准规则门槛与退化牌组波次机制', () => {
  // 塔防模式：清波金币与提前开波改用塔防规则数值，不照搬节奏规则被覆盖的值。
  const siegeHtml = guideHtml('siege', (config) => {
    config.rules.pacing.enabled = true;
    config.rules.pacing.clearGoldBase = 1;
    config.rules.pacing.clearGoldGrowth = 1;
    config.rules.pacing.earlyCallEnabled = true;
    config.rules.pacing.earlyCallBonus = 0.1;
    config.rules.tower.clearBonusBase = 77;
    config.rules.tower.clearBonusGrowth = 7;
    config.rules.tower.earlyCallBonus = 0.5;
  });
  assert.ok(siegeHtml.includes('清波金币 77+7×波（塔防规则发放）'));
  assert.ok(!siegeHtml.includes('清波金币 1+1×波'));
  assert.ok(siegeHtml.includes('提前开波奖励 +50%'));
  assert.ok(!siegeHtml.includes('提前开波奖励 +10%'));

  // 旧防御关闭塔防或改直扑路径：攻城不生效，不宣称预告上限。
  for (const mutate of [
    (config) => {
      config.rules.tower.enabled = false;
      config.rules.siege.enabled = true;
      config.rules.siege.waves = 9;
    },
    (config) => {
      config.rules.tower.path = 'direct';
      config.rules.siege.enabled = true;
      config.rules.siege.waves = 9;
    },
  ]) {
    const html = guideHtml('siege', mutate);
    assert.ok(!html.includes('最多预告至第 9 波'));
    assert.ok(!html.includes('最多预告至第'), '非塔防模式不应输出攻城预告上限');
  }

  // 旧版赌坊关闭规则组退化普通波次：仅 standard 生效的连杀/诅咒/精英狂欢不输出，通用精英词缀与波次事件照常输出。
  const gambleLegacy = guideHtml('gamble', (config) => {
    config.rules.gamble.enabled = false;
    config.rules.killRush.enabled = true;
    config.rules.curseTrial.enabled = true;
    config.rules.eliteCarnival.enabled = true;
    config.rules.eliteAffixEnabled = true;
    config.rules.waveEventsEnabled = true;
    config.rules.altarEnabled = true;
  });
  assert.ok(!gambleLegacy.includes('疾风连杀：'));
  assert.ok(!gambleLegacy.includes('诅咒试炼：'));
  assert.ok(!gambleLegacy.includes('精英狂欢：'));
  assert.ok(gambleLegacy.includes('精英怪物随机携带'));
  assert.ok(gambleLegacy.includes('部分波次会随机触发'));
  assert.ok(gambleLegacy.includes('余烬祭坛'));

  // 退化牌组（规则组关闭）同样按普通波次输出通用精英词缀与波次事件；开启牌组玩法时不输出通用精英词缀。
  const deckLegacy = guideHtml('deck', (config) => {
    config.rules.deck.enabled = false;
    config.rules.eliteAffixEnabled = true;
    config.rules.waveEventsEnabled = true;
  });
  assert.ok(deckLegacy.includes('精英怪物随机携带'));
  assert.ok(deckLegacy.includes('部分波次会随机触发'));
  const deckOn = guideHtml('deck', (config) => {
    config.rules.eliteAffixEnabled = true;
  });
  assert.ok(!deckOn.includes('精英怪物随机携带'));
});

test('历史快照冷却忽略未来时间戳，历史写入失败可被调用方感知', () => {
  const a = buildGameFromTemplate('standard', { id: 'r7-history-a', title: '历史甲' });
  const b = buildGameFromTemplate('standard', { id: 'r7-history-b', title: '历史乙' });
  const c = buildGameFromTemplate('standard', { id: 'r7-history-c', title: '历史丙' });
  assert.equal(storage.saveDraftConfig(a), true);
  assert.equal(storage.saveDraftConfig(b), true);
  const entries = storage.loadDraftHistory();
  assert.ok(entries.some((entry) => entry.config.meta.title === '历史甲'));
  // 注入未来时间戳的历史条目：冷却按最近的已到期条目计算，未来条目不会让后续每次保存都绕过冷却。
  storage.saveDraftHistory([{ at: Date.now() + 3_600_000, config: a }, ...entries]);
  assert.equal(storage.saveDraftConfig(c), true);
  const afterRecent = storage.loadDraftHistory();
  assert.ok(!afterRecent.some((entry) => entry.config.meta.title === '历史乙'), '最近的已到期快照仍在冷却期内，不应重复记录上一版本');
  // 把已到期条目时间戳回拨到冷却期之外后，下一次普通保存应把上一版本（历史丙）记入历史。
  const stale = afterRecent
    .filter((entry) => entry.at <= Date.now())
    .map((entry) => ({ ...entry, at: Date.now() - 60_000 }));
  storage.saveDraftHistory([{ at: Date.now() + 3_600_000, config: a }, ...stale]);
  const c2 = buildGameFromTemplate('standard', { id: 'r7-history-c2', title: '历史丙二' });
  assert.equal(storage.saveDraftConfig(c2), true);
  const after = storage.loadDraftHistory();
  assert.ok(after.some((entry) => entry.config.meta.title === '历史丙'), '冷却结束后应把上一版本（历史丙）记入历史');

  // 历史键写入失败：草稿保存成功但 historyRecorded=false，恢复历史时可据此避免误报已记入历史。
  const d = buildGameFromTemplate('standard', { id: 'r7-history-d', title: '历史丁' });
  failWhen = (key) => key.includes('history');
  // 强制历史写入绕过冷却，确保真正触发历史键写入失败。
  const outcome = storage.saveDraftConfigDetailed(d, { forceHistory: true });
  failWhen = null;
  assert.equal(outcome.saved, true);
  assert.equal(outcome.historyRecorded, false);
  const target = storage.loadDraftHistory()[0];
  failWhen = (key) => key.includes('history');
  const updated = storage.updateDraftHistoryEntry(target.at, { note: '失败备注' });
  failWhen = null;
  assert.equal(updated, false, '历史更新写入失败应返回 false');

  // 作品草稿同样返回历史写入结果。
  const record = storage.createProjectRecord('standard');
  const p1 = buildGameFromTemplate('standard', { id: record.id, title: '作品一' });
  const p2 = buildGameFromTemplate('standard', { id: record.id, title: '作品二' });
  storage.saveProjectDraft(record.id, p1);
  failWhen = (key) => key.includes('history');
  const projectOutcome = storage.saveProjectDraftDetailed(record.id, p2);
  failWhen = null;
  assert.equal(projectOutcome.saved, true);
  assert.equal(projectOutcome.historyRecorded, false);
});

test('第七轮运行期与界面接线防回归（双王索敌、路径错位、终局条件、HUD 压缩与编辑器历史）', () => {
  const game = source('src/game/game.ts');
  const ui = source('src/game/ui.ts');
  const editor = source('src/editor/editor.ts');
  const studio = source('src/studio/studio.ts');
  const coach = source('src/game/coach.ts');
  const exporter = source('src/game/html-export.ts');

  // 防御塔把主王与伙伴都加入候选并按 uid 解析目标，伤害守卫接受伙伴。
  assert.ok(game.includes('const targetBoss = activeBosses.find((b) => b.uid === targetId) ?? null;'));
  assert.ok(game.includes('id: b.uid,'));
  assert.ok(game.includes('if ((this.boss !== boss && this.twinPartner !== boss) || boss.hp <= 0 || amount <= 0) return;'));
  // 自动瞄准与箭矢命中都遍历 activeBosses，按最近距离择一结算。
  assert.ok(game.includes('for (const b of this.activeBosses()) {'));
  assert.ok(game.includes('let nearestBoss: BossState | null = null;'));
  assert.ok(game.includes('const roll = rollDamage(this.rng, this.stats, bullet.mult, { boss: true });'));
  // 塔防路径首领横向错位与位置同步，旧首领阶段覆盖到阶段 3。
  assert.ok(game.includes('state.laneLateral = 46;'));
  assert.ok(game.includes('const pos = trackPosition(track, boss.laneProgress, boss.laneLateral ?? 0);'));
  assert.ok(game.includes('const synced = trackPosition(track, boss.laneProgress ?? 0, boss.laneLateral ?? 0);'));
  // 塔防双王简版：跳过令牌计时与分离拉扯，倒下后幸存者不狂暴不回血。
  assert.ok(game.includes('const towerTwin = twinActive && this.isTowerMode();'));
  assert.ok(game.includes('if (twinActive && !towerTwin) {'));
  assert.ok(game.includes('const holder = !twinActive || towerTwin || this.twinToken.holder === (entry.partner ? 1 : 0);'));
  assert.ok(game.includes('this.twinEnraged = false;'));
  assert.ok(game.includes('双王其一陨落'));
  // 攻城终局双王限定末波，多余首领条目排队而非丢弃。
  assert.ok(game.includes('const siegeTwinAllowed = !this.isSiegeMode() || (this.wave >= this.totalWaves() && rules.siege.dualBossFinaleEnabled);'));
  assert.ok(game.includes('this.twinSkipBossEntries = 1;'));
  // 塔防下一波预告收集全部首领名并优先展示敌人数。
  assert.ok(game.includes('const bossNames: string[] = [];'));
  // HUD 紧凑目标与提示优先级。
  assert.ok(game.includes('objectiveCompact: `双王 ${pctA}%/${pctB}%`,'));
  assert.ok(game.includes('objectiveCompact: `第${this.wave}/${this.totalWaves()}波·核心${Math.round(ratio * 100)}%·塔${aliveTowers}${partnerText}`,'));
  assert.ok(game.includes('const towerSelecting = this.isTowerMode() && (this.selectedDefenseTower() !== null || this.towerSelectedSpot >= 0);'));
  assert.ok(game.includes('const wavePreview = towerSelecting ? undefined : towerPreviewText;'));
  // 标题卡权重去掉末尾「加权」，门数按草案概率动态。
  assert.ok(!ui.includes('加权`'));
  assert.ok(ui.includes("curseGatesActive ? '七种门扉' : '六种门扉'"));
  // 编辑器：常规权重标签、整份替换强制历史、精英有效上限摘要与旧防御口径。
  assert.ok(editor.includes("normal: '常规权重',"));
  assert.ok(editor.includes('this.persistDraftWithRecovery(true)'));
  assert.ok(editor.includes('const eliteMax = eliteAffixEffectiveMax(rules);'));
  assert.ok(editor.includes('const healOnClear ='));
  assert.ok(editor.includes('读取「波次编排」逐波出怪；「牌组」规则组当前关闭'));
  // 工坊与教练：牌组/赌坊关闭回退、标准玩法分派门槛、软上限与精英提示。
  assert.ok(studio.includes("if (rules.mode === 'gamble' && rules.gamble.enabled) {"));
  assert.ok(studio.includes("if (rules.mode === 'deck' && rules.deck.enabled) {"));
  assert.ok(coach.includes('敌人成长倍率会逐步折算'));
  assert.ok(coach.includes('const effectiveMax = eliteAffixEffectiveMax(config.rules);'));
  assert.ok(exporter.includes('eliteAffixEffectiveMax(rules)'));
});
