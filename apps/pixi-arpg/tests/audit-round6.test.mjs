// 第六轮对抗性审计修复回归测试：覆盖每日词缀锚点接缝、命运之门单门保底、恩赐塔防模式门控、规则校验自动修复、存储事务回滚与内存兜底、教练与导出文案按配置动态生成。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig, BOSS_BEHAVIOR_LABELS } from '../src/game/schema.ts';
import { validateGameConfig, autoFixGameConfig } from '../src/game/validate.ts';
import { createGateDraftState, rollDailyModifierIds, rollGateDraft } from '../src/game/rule-mechanics.ts';
import { createRng } from '../src/game/rng.ts';
import { drawBoons } from '../src/game/progression.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { coachTipsForConfig } from '../src/game/coach.ts';

// 每个测试前清空伪 localStorage，并允许按需让指定键的写入或移除失败。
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
  // 清空 appStorage 的内存兜底，避免失败写入用例留下的键跨测试污染后续读取。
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
  const config = buildGameFromTemplate(templateId, { id: `r6-${templateId}`, title: templateId });
  if (mutate) mutate(config);
  return buildStandaloneHtml(config, '/*engine*/');
}

test('每日挑战词缀在 2020 锚点接缝与 1970 前后相邻两日均互斥', () => {
  const pairs = [
    ['2019-12-30', '2019-12-31'],
    ['2019-12-31', '2020-01-01'],
    ['2020-01-01', '2020-01-02'],
    ['1969-12-30', '1969-12-31'],
    ['1969-12-31', '1970-01-01'],
    ['1970-01-01', '1970-01-02'],
  ];
  for (const [a, b] of pairs) {
    const first = rollDailyModifierIds(a, 2, 3);
    const second = rollDailyModifierIds(b, 2, 3);
    assert.equal(first.length, 3, `${a} 应抽出 3 条`);
    assert.equal(second.length, 3, `${b} 应抽出 3 条`);
    assert.equal(new Set(first).size, 3);
    assert.equal(new Set(second).size, 3);
    assert.ok(second.every((id) => !first.includes(id)), `${a} 与 ${b} 相邻两日不应重复`);
    assert.deepEqual(first, rollDailyModifierIds(a, 2, 3), '结果应完全确定');
  }
});

test('命运之门仅一扇且首领后强制史诗时不再降档破坏史诗门', () => {
  const rules = createDefaultGameConfig().rules;
  rules.gateDraft.enabled = true;
  rules.gateDraft.epicAfterBoss = true;
  rules.gateDraft.guaranteeBoonWithin = 1;
  rules.gateDraft.noDuplicateTypes = false;
  const state = createGateDraftState(rules);
  for (let seed = 1; seed <= 60; seed += 1) {
    const choices = rollGateDraft(createRng(seed * 7), rules, 10, state, { count: 1, afterBoss: true });
    assert.equal(choices.length, 1);
    assert.equal(choices[0].rarity, 2, `seed ${seed} 的唯一门应保持史诗`);
    assert.equal(choices[0].effectMul, 2);
  }
});

test('恩赐抽取的旧炮塔分支只在防御模式生效，非防御玩法不提供塔芯与霜噬', () => {
  const pickIds = (mutate) => {
    const config = createDefaultGameConfig();
    config.rules.mode = 'standard';
    config.rules.combatStyle = 'ember';
    config.rules.tower.enabled = true;
    config.rules.tower.path = 'lane';
    config.rules.tower.enabledKinds = ['arrow', 'frost'];
    config.rules.towerCount = 4;
    config.rules.towerKindsEnabled = true;
    config.rules.towerKindMode = 'cycle';
    mutate(config);
    return new Set(drawBoons(createRng(9), config, {}, 999).map((boon) => boon.id));
  };
  const standard = pickIds(() => {});
  assert.ok(!standard.has('core'), '标准模式即使配置了旧炮塔字段也不应提供塔芯');
  assert.ok(!standard.has('rime'), '标准模式没有冰霜塔来源时不应提供霜噬');
  const frostStyle = pickIds((config) => {
    config.rules.combatStyle = 'frost';
  });
  assert.ok(!frostStyle.has('core'));
  assert.ok(frostStyle.has('rime'), '冰霜流派本身提供霜噬来源');
  const defense = pickIds((config) => {
    config.rules.mode = 'defense';
    config.rules.tower.path = 'direct';
    config.rules.tower.enabled = false;
  });
  assert.ok(defense.has('core'), '防御模式旧炮塔 4 座仍提供塔芯');
  assert.ok(defense.has('rime'), '防御模式 4 座循环旧炮塔仍提供霜噬');
});

test('规则校验与一键修复：双王遭遇上限、疾风连杀档位上限与弹幕预警仅提醒', () => {
  const twin = createDefaultGameConfig();
  twin.rules.twinBoss.enabled = true;
  twin.rules.twinBoss.encounters = 12;
  assert.ok(validateGameConfig(twin).some((issue) => issue.severity === 'error' && issue.message.includes('双王遭遇组合数')));
  const twinFixed = autoFixGameConfig(twin);
  assert.equal(twinFixed.config.rules.twinBoss.encounters, 6);

  const rush = createDefaultGameConfig();
  rush.rules.killRush.enabled = true;
  rush.rules.killRush.tierStacks = [5, 12, 15];
  rush.rules.killRush.maxStacks = 10;
  assert.ok(validateGameConfig(rush).some((issue) => issue.severity === 'error' && issue.message.includes('档位层数')));
  const rushFixed = autoFixGameConfig(rush);
  assert.equal(rushFixed.config.rules.killRush.maxStacks, 15);
  assert.equal(rushFixed.remaining.filter((issue) => issue.severity === 'error').length, 0, '一键修复后不应残留错误');

  const surv = createDefaultGameConfig();
  surv.rules.mode = 'survival';
  surv.rules.survivalTimeline.enabled = true;
  surv.rules.survivalTimeline.barrageInterval = 1;
  surv.rules.survivalTimeline.barrageWarnSeconds = 3;
  assert.ok(validateGameConfig(surv).some((issue) => issue.severity === 'warn' && issue.message.includes('弹幕预警时长')));
  // 提醒级弹幕预警窗口不挂自动修复：一键修复保留作者原值，也不因修复其它错误而静默改值。
  const survFixed = autoFixGameConfig(surv);
  assert.equal(survFixed.config.rules.survivalTimeline.barrageWarnSeconds, 3, '提醒项不参与一键修复');
  assert.ok(survFixed.remaining.some((issue) => issue.severity === 'warn' && issue.message.includes('弹幕预警时长')));
});

test('appStorage 持久化读取跳过内存兜底值，便于回滚基线与变更比较', () => {
  const key = 'r6-persisted-baseline';
  localBacking.set(key, 'persisted-old');
  failWhen = (name) => name === key;
  assert.equal(appStorage.setItem(key, 'memory-new'), false);
  assert.equal(appStorage.getItem(key), 'memory-new', '普通读取仍优先内存兜底');
  assert.equal(appStorage.getPersistedItem(key), 'persisted-old', '持久化读取应返回真正落盘的旧值');
  failWhen = null;
});

test('草稿保存失败后重试成功仍记录真实上一版历史并推进更新时间', () => {
  const record = storage.createProjectRecord('standard');
  const first = buildGameFromTemplate('standard', { id: record.id, title: '第一版' });
  const second = buildGameFromTemplate('standard', { id: record.id, title: '第二版' });
  const draftKey = `ember-maker-project-${record.id}-draft-v1`;
  assert.equal(storage.saveProjectDraft(record.id, first), true);
  // 人为把索引更新时间拨回，便于断言重试成功后确实推进了 updatedAt。
  const index = storage.loadProjectIndex();
  index.find((item) => item.id === record.id).updatedAt = 1000;
  assert.equal(storage.saveProjectIndex(index), true);
  failWhen = (key) => key === draftKey;
  assert.equal(storage.saveProjectDraft(record.id, second), false, '首次写入因配额失败');
  failWhen = null;
  assert.equal(storage.saveProjectDraft(record.id, second), true, '重试写入成功');
  const history = storage.loadProjectHistory(record.id);
  assert.ok(history.some((entry) => entry.config.meta.title === '第一版'), '历史应记录已落盘的第一版而非未落盘的内存值');
  assert.ok(!history.some((entry) => entry.config.meta.title === '第二版'));
  assert.ok(storage.loadProjectIndex().find((item) => item.id === record.id).updatedAt > 1000, '重试成功应推进 updatedAt');
});

test('恢复历史版本强制记录当前草稿，跳过 2.5 秒快照冷却', () => {
  // 普通保存仍受冷却限制：连续两次保存只保留最早一版快照。
  const normal = storage.createProjectRecord('standard');
  const a = buildGameFromTemplate('standard', { id: normal.id, title: 'A 版' });
  const b = buildGameFromTemplate('standard', { id: normal.id, title: 'B 版' });
  const c = buildGameFromTemplate('standard', { id: normal.id, title: 'C 版' });
  assert.equal(storage.saveProjectDraft(normal.id, a), true);
  assert.equal(storage.saveProjectDraft(normal.id, b), true);
  assert.equal(storage.saveProjectDraft(normal.id, c), true);
  const normalTitles = storage.loadProjectHistory(normal.id).map((entry) => entry.config.meta.title);
  assert.ok(normalTitles.includes('A 版'));
  assert.ok(!normalTitles.includes('B 版'), '冷却期内普通保存跳过最新快照');

  // 强制模式：恢复历史版本前必须把当前草稿记入历史。
  const forced = storage.createProjectRecord('standard');
  const f1 = buildGameFromTemplate('standard', { id: forced.id, title: 'F1' });
  const f2 = buildGameFromTemplate('standard', { id: forced.id, title: 'F2' });
  const f3 = buildGameFromTemplate('standard', { id: forced.id, title: 'F3' });
  assert.equal(storage.saveProjectDraft(forced.id, f1), true);
  assert.equal(storage.saveProjectDraft(forced.id, f2), true);
  assert.equal(storage.saveProjectDraft(forced.id, f3, { forceHistory: true }), true);
  const forcedTitles = storage.loadProjectHistory(forced.id).map((entry) => entry.config.meta.title);
  assert.ok(forcedTitles.includes('F2'), '强制模式应绕过冷却记录当前草稿 F2');
});

test('发布写入失败与索引失败回滚会同时清理内存兜底的发布键与索引', () => {
  // 发布配置写入失败：本次会话读取应回到旧发布版。
  const first = storage.createProjectRecord('standard');
  const v1 = buildGameFromTemplate('standard', { id: first.id, title: '已发布旧版' });
  const v2 = buildGameFromTemplate('standard', { id: first.id, title: '失败新版' });
  assert.equal(storage.publishProject(first.id, v1), true);
  const publishedKey = `ember-maker-project-${first.id}-published-v1`;
  failWhen = (key) => key === publishedKey;
  assert.equal(storage.publishProject(first.id, v2), false);
  failWhen = null;
  assert.equal(storage.loadProjectPublished(first.id).meta.title, '已发布旧版', '写失败时内存兜底的新发布文本应被清理');
  assert.equal(appStorage.getItem(publishedKey), localBacking.get(publishedKey));

  // 索引写入失败：除发布键外，内存兜底索引也不能残留已发布标记。
  const second = storage.createProjectRecord('standard');
  const item = buildGameFromTemplate('standard', { id: second.id, title: '索引失败发布' });
  failWhen = (key) => key === storage.PROJECT_INDEX_KEY;
  assert.equal(storage.publishProject(second.id, item), false);
  failWhen = null;
  assert.equal(storage.loadProjectPublished(second.id), null);
  const indexMeta = storage.loadProjectIndex().find((record) => record.id === second.id);
  assert.ok(indexMeta);
  assert.equal(indexMeta.publishedAt, null, '内存兜底索引应回滚为未发布');
  const diskIndex = JSON.parse(localBacking.get(storage.PROJECT_INDEX_KEY));
  assert.equal(diskIndex.find((record) => record.id === second.id).publishedAt, null);
});

test('示例配置恢复回滚基线取已持久化值，不把内存兜底的未落盘草稿写回正式存储', () => {
  const oldDraft = buildGameFromTemplate('standard', { id: 'r6-base-old', title: '已落盘旧草稿' });
  const memoryDraft = buildGameFromTemplate('standard', { id: 'r6-base-mid', title: '未落盘中间稿' });
  const restoreDraft = buildGameFromTemplate('standard', { id: 'r6-base-new', title: '待恢复新稿' });
  assert.equal(storage.saveDraftConfig(oldDraft), true);
  failWhen = (key) => key === storage.EDITOR_DRAFT_KEY;
  assert.equal(storage.saveDraftConfig(memoryDraft), false, '模拟配额失败写入内存兜底');
  // 恢复时草稿键写入失败，触发回滚；回滚应还原为已持久化的旧草稿而非内存中间稿。
  const restored = storage.restoreBaseBackup({ draft: restoreDraft, active: oldDraft, history: [] });
  failWhen = null;
  assert.equal(restored, false);
  assert.equal(storage.loadDraftConfig().meta.title, '已落盘旧草稿');
});

test('教练提示按草案开关、阶段/祝福与类别上限等配置动态生成', () => {
  // 关闭选门草案：旧版门为纯随机，不再宣称按波次提升稀有度或首领后高阶门。
  const gateOld = createDefaultGameConfig();
  gateOld.rules.mode = 'gate';
  gateOld.rules.gateDraft.enabled = false;
  gateOld.rules.gateCurseEnabled = false;
  assert.ok(!coachText(gateOld, 'gate-2').includes('稀有度'));
  assert.ok(!coachText(gateOld, 'gate-2').includes('高阶门'));
  assert.ok(!coachText(gateOld, 'gate-3').includes('稀有度'));
  assert.ok(!coachText(gateOld, 'gate-3').includes('诅咒'));
  assert.equal(coachText(gateOld, 'gate-4'), '按当前构筑选择最合适的强化。');
  // 草案开启但关闭 epicAfterBoss：不承诺首领后必出史诗门。
  const gateDraft = createDefaultGameConfig();
  gateDraft.rules.mode = 'gate';
  gateDraft.rules.gateDraft.enabled = true;
  gateDraft.rules.gateDraft.skipEnabled = false;
  gateDraft.rules.gateDraft.refreshEnabled = false;
  gateDraft.rules.gateDraft.banishCount = 0;
  gateDraft.rules.gateDraft.epicAfterBoss = false;
  assert.ok(coachText(gateDraft, 'gate-3').includes('稀有度'));
  assert.ok(!coachText(gateDraft, 'gate-2').includes('史诗门'));

  // 连战阶段 2 与祝福开关组合。
  const br = buildGameFromTemplate('bossrush', { id: 'r6-br', title: 'br' });
  br.rules.bossRush.phase2Enabled = false;
  br.rules.bossRush.blessingEnabled = true;
  assert.ok(coachText(br, 'bossrush-4').includes('祝福'));
  assert.ok(!coachText(br, 'bossrush-4').includes('阶段 2'));
  br.rules.bossRush.blessingEnabled = false;
  assert.ok(!coachText(br, 'bossrush-4').includes('阶段 2'));
  assert.ok(!coachText(br, 'bossrush-4').includes('祝福'));

  // 精英狂欢：类别上限、单条词缀、精英之王波次取整。
  const ec = buildGameFromTemplate('elitecarnival', { id: 'r6-ec', title: 'ec' });
  ec.rules.eliteCarnival.affixMaxCount = 1;
  ec.rules.eliteCarnival.controlMax = 0;
  ec.rules.eliteCarnival.frostRingEnabled = true;
  ec.rules.eliteCarnival.slayerEnabled = false;
  ec.rules.eliteCarnival.kingEnabled = true;
  ec.rules.eliteCarnival.kingWave = 4.6;
  assert.ok(coachText(ec, 'elitecarnival-1').includes('精英携带 1 条词缀'));
  assert.ok(!coachText(ec, 'elitecarnival-1').includes('1–1'));
  assert.ok(!coachText(ec, 'elitecarnival-3').includes('冰环'));
  assert.ok(!coachText(ec, 'elitecarnival-4').includes('冰环'));
  assert.ok(coachText(ec, 'elitecarnival-3').includes('第 5 波'));
  ec.rules.eliteCarnival.offenseMax = 0;
  ec.rules.eliteCarnival.defenseMax = 0;
  ec.rules.eliteCarnival.kingEnabled = false;
  assert.ok(coachText(ec, 'elitecarnival-1').includes('不会携带词缀'));

  // 疾风连杀：15 层关闭刷新闪避与风暴后不再提及对应效果。
  const horde = buildGameFromTemplate('horde', { id: 'r6-horde', title: 'horde' });
  horde.rules.killRush.tier15ResetDash = false;
  horde.rules.killRush.tier15StormChance = 0;
  horde.rules.killRush.tier15GoldRain = 2;
  assert.ok(!coachText(horde, 'horde-4').includes('刷新闪避'));
  assert.ok(!coachText(horde, 'horde-4').includes('余烬风暴'));
  assert.ok(coachText(horde, 'horde-4').includes('金币雨'));
  horde.rules.killRush.tier10ShockwavePct = 0;
  assert.ok(!coachText(horde, 'horde-2').includes('冲击波'));

  // 牌组：手牌上限与每回合抽牌数分开描述。
  const deck = buildGameFromTemplate('deck', { id: 'r6-deck', title: 'deck' });
  deck.rules.deck.drawPerTurn = 7;
  deck.rules.deck.handSize = 5;
  const deckTip = coachText(deck, 'deck-1');
  assert.ok(deckTip.includes('抽 7 张'));
  assert.ok(deckTip.includes('手牌上限 5 张'));

  // 无尽软上限起点与运行期一致（第 softCapCycle 轮之后，即 +1 轮起）。
  const endless = buildGameFromTemplate('endless', { id: 'r6-endless', title: 'endless' });
  endless.rules.endlessCycle.softCapCycle = 12;
  assert.ok(coachText(endless, 'endless-4').includes('第 13 轮起'));
});

test('导出说明按诅咒门概率、精英狂欢上限、精英之王波次与软上限口径生成', () => {
  // 选门草案替换概率为 0：不宣称可能混入血誓诅咒之门，并说明替换概率为 0。
  const gateHtml = guideHtml('gate', (config) => {
    config.rules.gateDraft.enabled = true;
    config.rules.gateCurseEnabled = true;
    config.rules.gateDraft.curseGateChance = 0;
  });
  assert.ok(!gateHtml.includes('其中可能混入血誓诅咒之门'));
  assert.ok(gateHtml.includes('诅咒门替换概率为 0'));

  // 精英狂欢：类别上限为 0 时新词缀与通用词缀列表都不出现冰环；单条词缀不出现 1–1；国王波次取整。
  const ecHtml = guideHtml('elitecarnival', (config) => {
    config.rules.eliteCarnival.affixMaxCount = 1;
    config.rules.eliteCarnival.controlMax = 0;
    config.rules.eliteCarnival.frostRingEnabled = true;
    config.rules.eliteCarnival.kingEnabled = true;
    config.rules.eliteCarnival.kingWave = 4.6;
  });
  assert.ok(!ecHtml.includes('1–1'));
  assert.ok(ecHtml.includes('精英至多携带 1 条词缀（1 条'));
  assert.ok(ecHtml.includes('第 5 波精英之王登场'));
  assert.ok(!ecHtml.includes('新词缀：冰环'));
  const eliteLine = ecHtml.match(/精英怪物随机携带([^。]+)。/);
  assert.ok(eliteLine, '精英狂欢应输出按上限过滤后的精英词缀说明');
  assert.ok(!eliteLine[1].includes('冰环'));

  // 精英之王波次超出编排范围时不输出登场承诺。
  const ecOut = guideHtml('elitecarnival', (config) => {
    config.rules.eliteCarnival.kingEnabled = true;
    config.rules.eliteCarnival.kingWave = 99;
  });
  assert.ok(!ecOut.includes('精英之王登场'));
  assert.ok(ecOut.includes('超出编排范围'));

  // 牌组玩法不输出通用精英词缀句。
  const deckHtml = guideHtml('deck', (config) => {
    config.rules.eliteAffixEnabled = true;
  });
  assert.ok(!deckHtml.includes('精英怪物随机携带'));

  // 攻城生效且仅塔防预告开启时仍说明攻城预告波次上限。
  const siegeHtml = guideHtml('siege', (config) => {
    config.rules.siege.previewEnabled = false;
    config.rules.tower.previewEnabled = true;
    config.rules.siege.waves = 9;
  });
  assert.ok(siegeHtml.includes('最多预告至第 9 波'));
  assert.ok(!siegeHtml.includes('休整期显示下一波预告；'));

  // 无尽软上限文案与运行期一致。
  const endlessHtml = guideHtml('endless', (config) => {
    config.rules.endlessCycle.softCapCycle = 12;
  });
  assert.ok(endlessHtml.includes('第 13 轮起敌人成长倍率按每轮'));

  // 双王遭遇组合数导出上限不超过实际遭遇表长度 6。
  const twinHtml = guideHtml('twinboss', (config) => {
    config.rules.twinBoss.encounters = 12;
  });
  assert.ok(twinHtml.includes('遭遇组合表最多 6 种'));

  // 精英之王静态行为文案改为不依赖子开关的中性口径。
  assert.ok(BOSS_BEHAVIOR_LABELS.eliteking.includes('随精英狂欢子开关增减'));
});

test('第六轮运行期接线防回归（双王倍率、攻城终局双王、预告优先级、塔防动作与跳波清理）', () => {
  const game = source('src/game/game.ts');
  const ui = source('src/game/ui.ts');
  // 待机伙伴干扰弹只由 fireEnemyBullet 的 bossDmgScaleOverride 缩放一次。
  assert.ok(!game.includes('Math.round((10 + this.wave * 1.5) * rules.twinBoss.partnerDmgMul)'));
  // 攻城终局双王接入统一双王判定，待机塔防首领沿路径推进并应用迅捷步长缩放。
  assert.ok(game.includes('return this.isSiegeMode() && rules.siege.dualBossFinaleEnabled;'));
  assert.ok(game.includes('this.updateLaneBoss(boss, idleDt);'));
  assert.ok(game.includes("const idleDt = dt * (boss.affixes?.includes('swift') ? 1.2 : 1);"));
  // 预告优先级与上限、HUD 在存在目标标题时仍渲染 wavePreview；仅在真正选中塔或建塔点时才让位给操作提示。
  assert.ok(game.includes('const towerPreviewText = (this.isTowerMode() ? towerPreview : undefined) ?? pacingPreview;'));
  assert.ok(game.includes('const towerSelecting = this.isTowerMode() && (this.selectedDefenseTower() !== null || this.towerSelectedSpot >= 0);'));
  assert.ok(game.includes('const wavePreview = towerSelecting ? undefined : towerPreviewText;'));
  assert.ok(game.includes("const pacingPreview = canPreviewNext && previewPacing && previewWaveCapOk ?"));
  assert.ok(ui.includes("state.wavePreview ? `下一波预告 · ${state.wavePreview}` : state.objectiveSub ?? ''"));
  // 塔防首领阶段转场动作推进复位，跳波清理首领词缀陷阱 -900。
  const laneBoss = game.slice(game.indexOf('private updateLaneBoss('), game.indexOf('private updateLaneBoss(') + 900);
  assert.ok(laneBoss.includes("boss.action = 'idle';"));
  assert.ok(game.includes('this.removeHazardsBySource(-900);'));
  // 无尽 HUD 标题缩短、综合评分副标题压缩与狂暴继承提示。
  assert.ok(game.includes('objectiveTitle: `无尽 · ${this.wave}波'));
  assert.ok(game.includes('·词缀×${modIds.length}'));
  assert.ok(game.includes("const twinEnrageLabel = rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';"));
  assert.ok(game.includes('if (this.twinEnraged) mechLine += ` · ${twinEnrageLabel}`;'));
});
