import test from 'node:test';
import assert from 'node:assert/strict';
import { isRuleBoonKey } from '../src/game/rule-meta.ts';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { DECK_RELICS } from '../src/game/deck.ts';
import { GAMBLE_BOONS } from '../src/game/gamble.ts';
import { EXTRACTION_BOONS } from '../src/game/extraction.ts';
import {
  BOUNTY_RELICS,
  GAMBLE_RELICS,
  TEMPLATE_RELICS,
  TOWER_RELICS,
  allTemplateRelics,
  findTemplateRelic,
  getTemplateRelics,
  getTemplateStartingRelic,
} from '../src/game/relics.ts';

// 期望的主效果表（id → [key, value]）与附加效果表（id → [[key, value], ...]）。
const EXPECTED_MAIN_EFFECTS = {
  watchtowerCrest: ['towerRangePct', 0.08],
  luckyFoundry: ['luck', 8],
  frostReliquary: ['frostSlowPct', 0.1],
  warChest: ['clearGoldPct', 0.2],
  oathStone: ['coreDamageTakenPct', -0.12],
  luckyClover: ['luck', 6],
  goldGrail: ['slotGoldPct', 0.2],
  fateBell: ['cashOutKeepPct', 0.15],
  chipIdol: ['multSymbolPct', 0.1],
  hunterIdol: ['luck', 10],
  sealedCase: ['safeSlotsBonus', 1],
  swiftFeather: ['channelSpeedPct', 0.12],
  goldGoblet: ['extractGoldPct', 0.18],
};

const EXPECTED_EXTRA_EFFECTS = {
  frostReliquary: [['frostSlowDurationPct', 0.15]],
  luckyClover: [['slotRareWeightPct', 0.15]],
  fateBell: [['bankruptBonus', 20]],
  swiftFeather: [['extractChannelSpeedPct', 0.08]],
};

test('圣遗物数组：数量、编号列表与归属固定', () => {
  assert.equal(TOWER_RELICS.length, 5);
  assert.equal(GAMBLE_RELICS.length, 4);
  assert.equal(BOUNTY_RELICS.length, 4);
  assert.deepEqual(TOWER_RELICS.map((relic) => relic.id), ['watchtowerCrest', 'luckyFoundry', 'frostReliquary', 'warChest', 'oathStone']);
  assert.deepEqual(GAMBLE_RELICS.map((relic) => relic.id), ['luckyClover', 'goldGrail', 'fateBell', 'chipIdol']);
  assert.deepEqual(BOUNTY_RELICS.map((relic) => relic.id), ['hunterIdol', 'sealedCase', 'swiftFeather', 'goldGoblet']);
});

test('圣遗物定义：全部为专属圣遗物，规则键合法，字形/名称/描述/背景齐全', () => {
  const all = allTemplateRelics();
  assert.equal(all.length, 13);
  for (const relic of all) {
    assert.equal(relic.exclusive, true, `${relic.id} 应为模板专属`);
    assert.equal(relic.relic, true, `${relic.id} 应带圣遗物标记`);
    assert.equal(relic.effect.kind, 'rule', `${relic.id} 主效果应为规则效果`);
    assert.ok(isRuleBoonKey(relic.effect.key), `${relic.id} 主效果键 ${relic.effect.key} 不是合法规则键`);
    for (const extra of relic.extraEffects ?? []) {
      assert.equal(extra.kind, 'rule', `${relic.id} 附加效果应为规则效果`);
      assert.ok(isRuleBoonKey(extra.key), `${relic.id} 附加效果键 ${extra.key} 不是合法规则键`);
    }
    assert.ok(relic.name && relic.name.length > 0, `${relic.id} 缺少名称`);
    assert.equal([...relic.glyph].length, 1, `${relic.id} 字形应为单字`);
    assert.ok(relic.desc && relic.desc.trim().length > 0, `${relic.id} 缺少描述`);
    assert.ok(relic.flavor && relic.flavor.trim().length > 0, `${relic.id} 缺少背景文案`);
    assert.equal(typeof relic.color, 'number', `${relic.id} 颜色应为数字`);
    assert.ok(relic.color >= 0 && relic.color <= 0xffffff, `${relic.id} 颜色超出 RGB 范围`);
    assert.ok(Number.isInteger(relic.maxStacks) && relic.maxStacks >= 1, `${relic.id} 层数应为正整数`);
    assert.match(relic.id, /^[a-z][a-zA-Z0-9]*$/, `${relic.id} 编号格式不规范`);
  }
});

test('圣遗物数值：主效果、附加效果与最大层数表', () => {
  const all = allTemplateRelics();
  assert.deepEqual(
    Object.fromEntries(all.map((relic) => [relic.id, [relic.effect.key, relic.effect.value]])),
    EXPECTED_MAIN_EFFECTS,
  );
  assert.deepEqual(
    Object.fromEntries(
      all
        .filter((relic) => (relic.extraEffects ?? []).length > 0)
        .map((relic) => [relic.id, relic.extraEffects.map((effect) => [effect.key, effect.value])]),
    ),
    EXPECTED_EXTRA_EFFECTS,
  );
  assert.deepEqual(TOWER_RELICS.map((relic) => relic.maxStacks), [2, 2, 2, 2, 1]);
  assert.deepEqual(GAMBLE_RELICS.map((relic) => relic.maxStacks), [2, 3, 1, 2]);
  assert.deepEqual(BOUNTY_RELICS.map((relic) => relic.maxStacks), [2, 2, 2, 2]);
  // 附加效果只挂在这 4 枚圣遗物上，其余没有额外效果键。
  const names = Object.fromEntries(all.map((relic) => [relic.id, relic.name]));
  assert.equal(names.watchtowerCrest, '守望者徽章');
  assert.equal(names.luckyFoundry, '幸运熔炉');
  assert.equal(names.frostReliquary, '霜匣圣器');
  assert.equal(names.warChest, '战备金库');
  assert.equal(names.oathStone, '守誓石');
  assert.equal(names.luckyClover, '四叶圣草');
  assert.equal(names.goldGrail, '黄金圣杯');
  assert.equal(names.fateBell, '命运铃铛');
  assert.equal(names.chipIdol, '筹码圣像');
  assert.equal(names.hunterIdol, '猎神像');
  assert.equal(names.sealedCase, '封蜡圣匣');
  assert.equal(names.swiftFeather, '疾风之羽');
  assert.equal(names.goldGoblet, '聚宝圣杯');
});

test('模板圣遗物配置：defense/siege 共用 TOWER，gamble/bounty 各有独立池与开局圣遗物', () => {
  assert.deepEqual(Object.keys(TEMPLATE_RELICS), ['defense', 'siege', 'gamble', 'bounty']);
  const defense = getTemplateRelics('defense');
  const siege = getTemplateRelics('siege');
  const gamble = getTemplateRelics('gamble');
  const bounty = getTemplateRelics('bounty');
  assert.equal(defense, TEMPLATE_RELICS.defense);
  assert.equal(defense.pool, TOWER_RELICS);
  assert.equal(siege.pool, TOWER_RELICS);
  assert.equal(gamble.pool, GAMBLE_RELICS);
  assert.equal(bounty.pool, BOUNTY_RELICS);
  assert.deepEqual(
    Object.fromEntries(Object.entries(TEMPLATE_RELICS).map(([id, config]) => [id, config.starting])),
    { defense: 'luckyFoundry', siege: 'watchtowerCrest', gamble: 'luckyClover', bounty: 'hunterIdol' },
  );
  for (const config of Object.values(TEMPLATE_RELICS)) {
    assert.ok(config.pool.some((relic) => relic.id === config.starting), `开局圣遗物 ${config.starting} 应在遗物池中`);
  }
  // 未配置的模板、空值与原型链键均返回 undefined。
  assert.equal(getTemplateRelics('deck'), undefined);
  assert.equal(getTemplateRelics('standard'), undefined);
  assert.equal(getTemplateRelics(undefined), undefined);
  assert.equal(getTemplateRelics(''), undefined);
  assert.equal(getTemplateRelics('toString'), undefined);
  assert.equal(getTemplateRelics('__proto__'), undefined);
});

test('getTemplateStartingRelic：按模板返回开局圣遗物定义，未知模板返回 undefined', () => {
  const expected = { defense: 'luckyFoundry', siege: 'watchtowerCrest', gamble: 'luckyClover', bounty: 'hunterIdol' };
  for (const [templateId, relicId] of Object.entries(expected)) {
    const relic = getTemplateStartingRelic(templateId);
    assert.ok(relic, `${templateId} 应有开局圣遗物`);
    assert.equal(relic.id, relicId);
    assert.equal(relic, findTemplateRelic(templateId, relicId));
    assert.equal(relic.exclusive, true);
    assert.equal(relic.relic, true);
  }
  assert.equal(getTemplateStartingRelic('deck'), undefined);
  assert.equal(getTemplateStartingRelic('unknown'), undefined);
  assert.equal(getTemplateStartingRelic(undefined), undefined);
  assert.equal(getTemplateStartingRelic(''), undefined);
});

test('findTemplateRelic：命中本模板遗物池，跨模板与未知编号返回 undefined', () => {
  assert.equal(findTemplateRelic('defense', 'watchtowerCrest'), TOWER_RELICS[0]);
  assert.equal(findTemplateRelic('defense', 'luckyFoundry'), TOWER_RELICS[1]);
  assert.equal(findTemplateRelic('siege', 'frostReliquary'), TOWER_RELICS[2]);
  assert.equal(findTemplateRelic('gamble', 'goldGrail'), GAMBLE_RELICS[1]);
  assert.equal(findTemplateRelic('gamble', 'fateBell'), GAMBLE_RELICS[2]);
  assert.equal(findTemplateRelic('bounty', 'sealedCase'), BOUNTY_RELICS[1]);
  assert.equal(findTemplateRelic('bounty', 'goldGoblet'), BOUNTY_RELICS[3]);
  // 未命中：跨模板、未知模板、未知/空编号。
  assert.equal(findTemplateRelic('defense', 'goldGrail'), undefined);
  assert.equal(findTemplateRelic('gamble', 'watchtowerCrest'), undefined);
  assert.equal(findTemplateRelic('bounty', 'chipIdol'), undefined);
  assert.equal(findTemplateRelic('unknown', 'watchtowerCrest'), undefined);
  assert.equal(findTemplateRelic('defense', 'not-a-relic'), undefined);
  assert.equal(findTemplateRelic('defense', undefined), undefined);
  assert.equal(findTemplateRelic('defense', ''), undefined);
  assert.equal(findTemplateRelic(undefined, 'watchtowerCrest'), undefined);
});

test('allTemplateRelics：三套遗物去重合并，返回副本且编号、名称全局唯一', () => {
  const all = allTemplateRelics();
  assert.equal(all.length, 13, '5 + 4 + 4 枚去重圣遗物');
  assert.deepEqual(
    all.map((relic) => relic.id),
    [...TOWER_RELICS, ...GAMBLE_RELICS, ...BOUNTY_RELICS].map((relic) => relic.id),
  );
  assert.equal(new Set(all.map((relic) => relic.id)).size, 13, '圣遗物编号不应重复');
  assert.equal(new Set(all.map((relic) => relic.name)).size, 13, '圣遗物名称不应重复');
  for (const relic of [...TOWER_RELICS, ...GAMBLE_RELICS, ...BOUNTY_RELICS]) {
    assert.ok(all.includes(relic), `缺少 ${relic.id}`);
  }
  // 返回的是副本：调用方修改不影响内部列表。
  const copy = allTemplateRelics();
  copy.pop();
  assert.equal(copy.length, 12);
  assert.equal(allTemplateRelics().length, 13);
  assert.notEqual(copy, all);
});

test('圣遗物编号与名称不与其它内置专属恩赐冲突', () => {
  const relics = allTemplateRelics();
  const relicIds = new Set(relics.map((relic) => relic.id));
  const relicNames = new Set(relics.map((relic) => relic.name));
  const others = [
    ['牌组遗物', DECK_RELICS],
    ['赌坊专属恩赐', GAMBLE_BOONS],
    ['搜打撤专属恩赐', EXTRACTION_BOONS],
    ['默认恩赐', createDefaultGameConfig().boons],
  ];
  for (const [label, list] of others) {
    for (const boon of list) {
      assert.equal(relicIds.has(boon.id), false, `圣遗物编号 ${boon.id} 与${label}冲突`);
      assert.equal(relicNames.has(boon.name), false, `圣遗物名称 ${boon.name} 与${label}冲突`);
    }
  }
  // 本文件内三套遗物之间同样不重复。
  assert.equal(relicIds.size, relics.length);
  assert.equal(relicNames.size, relics.length);
});
