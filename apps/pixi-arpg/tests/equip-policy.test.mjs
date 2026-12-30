import test from 'node:test';
import assert from 'node:assert/strict';
import {
  breaksActiveSet,
  evaluateAutoEquip,
  towerEquipmentBonus,
  towerEquipmentSummary,
  TOWER_EQUIP_CORE_PCT_CAP,
  TOWER_EQUIP_POWER_PCT_CAP,
} from '../src/game/equip-policy.ts';

// 构造自动穿戴与套装保护测试用的最小装备对象。
function makeItem(id, slot, score, rarity = 4, setId) {
  return {
    id,
    slot,
    name: `测试${slot}${id}`,
    rarity,
    level: 1,
    stats: {},
    score,
    ...(setId ? { setId } : {}),
  };
}

const BASE_POLICY = { enabled: true, locked: false, guardSet: false, minRarity: -1 };

test('自动穿戴裁决：非升级件不触发，开关与保护策略按优先级拦截', () => {
  const current = makeItem(1, 'weapon', 100, 2);
  const equipped = { weapon: current };
  const weaker = makeItem(2, 'weapon', 90, 4);
  assert.deepEqual(evaluateAutoEquip(weaker, current, equipped, { ...BASE_POLICY, enabled: false }), {
    equip: false,
    isUpgrade: false,
    reason: 'not-upgrade',
  });
  const equal = makeItem(3, 'weapon', 100, 4);
  assert.equal(evaluateAutoEquip(equal, current, equipped, BASE_POLICY).isUpgrade, false, '战力持平不算升级');

  const upgrade = makeItem(4, 'weapon', 150, 2);
  assert.deepEqual(evaluateAutoEquip(upgrade, current, equipped, { ...BASE_POLICY, enabled: false }), {
    equip: false,
    isUpgrade: true,
    reason: 'disabled',
  });
  assert.deepEqual(evaluateAutoEquip(upgrade, current, equipped, { ...BASE_POLICY, enabled: false, locked: true, minRarity: 4 }), {
    equip: false,
    isUpgrade: true,
    reason: 'disabled',
  }, '关闭开关应优先于其他保护');
  assert.equal(evaluateAutoEquip(upgrade, current, equipped, { ...BASE_POLICY, locked: true, minRarity: 4 }).reason, 'locked');
  assert.equal(evaluateAutoEquip(upgrade, current, equipped, { ...BASE_POLICY, minRarity: 3 }).reason, 'min-rarity');
  assert.deepEqual(evaluateAutoEquip(upgrade, current, equipped, BASE_POLICY), { equip: true, isUpgrade: true, reason: null });
  assert.deepEqual(evaluateAutoEquip(makeItem(5, 'helm', 10, 0), undefined, equipped, BASE_POLICY), {
    equip: true,
    isUpgrade: true,
    reason: null,
  }, '空部位任意装备都视为升级');
  assert.equal(
    evaluateAutoEquip(makeItem(6, 'helm', 10, 0), undefined, equipped, { ...BASE_POLICY, minRarity: 1 }).reason,
    'min-rarity',
    '空部位同样受最低稀有度限制',
  );
});

test('套装保护：仅当替换会降低已激活套装档位时拦截，保留套装或未激活时不拦截', () => {
  const emberWeapon = makeItem(10, 'weapon', 120, 4, 'ember');
  const emberHelm = makeItem(11, 'helm', 120, 4, 'ember');
  const nonSetWeapon = makeItem(12, 'weapon', 300, 4);
  const emberWeapon2 = makeItem(13, 'weapon', 300, 4, 'ember');
  const equipped2 = { weapon: emberWeapon, helm: emberHelm };
  assert.equal(breaksActiveSet(equipped2, 'weapon', nonSetWeapon), true, '拆散两件套应判定为破坏套装');
  assert.equal(breaksActiveSet(equipped2, 'weapon', emberWeapon2), false, '换入同套装不降低档位');
  const nonSetArmor = makeItem(14, 'armor', 300, 4);
  assert.equal(breaksActiveSet(equipped2, 'armor', nonSetArmor), false, '替换套装之外的部位不影响套装件数');

  // 三件套替换成两件套会从 3 档降至 2 档，同样受保护。
  const equipped3 = { weapon: emberWeapon, helm: emberHelm, armor: makeItem(15, 'armor', 120, 4, 'ember') };
  assert.equal(breaksActiveSet(equipped3, 'weapon', nonSetWeapon), true);
  // 仅有一件同套装时未激活任何档位，替换不会触发保护。
  const equipped1 = { weapon: emberWeapon, helm: makeItem(16, 'helm', 80, 2) };
  assert.equal(breaksActiveSet(equipped1, 'weapon', nonSetWeapon), false);
  // 多套装并存时，拆掉任意已激活套装都会触发保护。
  const dual = {
    weapon: emberWeapon,
    helm: emberHelm,
    armor: makeItem(17, 'armor', 120, 4, 'frost'),
    ring: makeItem(18, 'ring', 120, 4, 'frost'),
  };
  assert.equal(breaksActiveSet(dual, 'armor', makeItem(19, 'armor', 400, 4)), true);

  // evaluateAutoEquip：套装保护开启时拦截，关闭时放行。
  const guarded = evaluateAutoEquip(nonSetWeapon, emberWeapon, equipped2, { ...BASE_POLICY, guardSet: true });
  assert.deepEqual(guarded, { equip: false, isUpgrade: true, reason: 'guard-set' });
  assert.deepEqual(evaluateAutoEquip(nonSetWeapon, emberWeapon, equipped2, { ...BASE_POLICY, guardSet: false }), {
    equip: true,
    isUpgrade: true,
    reason: null,
  });
  assert.deepEqual(evaluateAutoEquip(emberWeapon2, emberWeapon, equipped2, { ...BASE_POLICY, guardSet: true }), {
    equip: true,
    isUpgrade: true,
    reason: null,
  }, '同套装升级可安全自动替换');
  // 最低稀有度先于套装保护判断。
  assert.equal(
    evaluateAutoEquip(makeItem(20, 'weapon', 500, 1), emberWeapon, equipped2, { ...BASE_POLICY, guardSet: true, minRarity: 2 }).reason,
    'min-rarity',
  );
});

test('塔防装备加成：按已装备战力换算塔伤与核心生命并封顶，摘要文本口径一致', () => {
  assert.deepEqual(towerEquipmentBonus({}), { count: 0, score: 0, powerPct: 0, coreHpPct: 0 });
  assert.equal(towerEquipmentSummary({}), '装备 0/6 · 战力 0 · 塔伤 +0% · 核心 +0%');

  const mid = towerEquipmentBonus({
    weapon: makeItem(30, 'weapon', 300, 4),
    helm: makeItem(31, 'helm', 200, 2),
  });
  assert.deepEqual(mid, { count: 2, score: 500, powerPct: 0.2, coreHpPct: 0.125 });
  assert.equal(
    towerEquipmentSummary({ weapon: makeItem(30, 'weapon', 300, 4), helm: makeItem(31, 'helm', 200, 2) }),
    '装备 2/6 · 战力 500 · 塔伤 +20% · 核心 +13%',
  );

  const capped = towerEquipmentBonus({
    weapon: makeItem(32, 'weapon', 1000, 4),
    helm: makeItem(33, 'helm', 1000, 4),
    armor: makeItem(34, 'armor', 1000, 4),
  });
  assert.equal(capped.score, 3000);
  assert.equal(capped.powerPct, TOWER_EQUIP_POWER_PCT_CAP);
  assert.equal(capped.coreHpPct, TOWER_EQUIP_CORE_PCT_CAP);
  assert.equal(capped.powerPct, 0.3);
  assert.equal(capped.coreHpPct, 0.2);
  assert.equal(towerEquipmentSummary({ weapon: makeItem(35, 'weapon', 99999, 4) }), '装备 1/6 · 战力 99999 · 塔伤 +30% · 核心 +20%');

  // 异常负战力不计入总分，但装备件数仍统计，避免摘要出现负加成。
  const negative = towerEquipmentBonus({ ring: makeItem(36, 'ring', -50, 0) });
  assert.equal(negative.count, 1);
  assert.equal(negative.score, 0);
  assert.equal(negative.powerPct, 0);
  assert.equal(negative.coreHpPct, 0);
});
