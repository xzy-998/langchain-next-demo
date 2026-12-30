import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig, normalizeGameConfig } from '../src/game/schema.ts';
import { GAME_TEMPLATES, buildGameFromTemplate } from '../src/studio/templates.ts';
import { BUILTIN_EXAMPLES, buildExampleConfig } from '../src/studio/examples.ts';
import { applyRulePreset, randomizeGameplay, RULE_PRESETS } from '../src/game/presets.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { resolveAutoEquipEnabled } from '../src/game/loot-rules.ts';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readSource = (rel) => fs.readFileSync(path.join(appRoot, rel), 'utf8');

test('默认配置开启自动穿戴，模板示例与旧配置归一化保持一致', () => {
  const config = createDefaultGameConfig();
  assert.equal(config.rules.autoEquipEnabled, true);
  for (const template of GAME_TEMPLATES) {
    const built = buildGameFromTemplate(template.id, { id: `auto-${template.id}`, title: template.name });
    assert.equal(built.rules.autoEquipEnabled, true, `${template.id} 默认应开启自动穿戴`);
  }
  for (const example of BUILTIN_EXAMPLES) {
    assert.equal(buildExampleConfig(example.id).rules.autoEquipEnabled, true, `${example.id} 示例默认应开启自动穿戴`);
  }
  const legacy = normalizeGameConfig({ version: 1, rules: { mode: 'standard' } });
  assert.equal(legacy.rules.autoEquipEnabled, true, '旧配置缺省按开启补齐');
  const disabled = normalizeGameConfig({ version: 6, rules: { mode: 'standard', autoEquipEnabled: false } });
  assert.equal(disabled.rules.autoEquipEnabled, false, '显式关闭应保留');
  assert.equal(normalizeGameConfig(JSON.parse(JSON.stringify(disabled))).rules.autoEquipEnabled, false, '序列化往返应保持关闭');
  const invalid = normalizeGameConfig({ version: 6, rules: { mode: 'standard', autoEquipEnabled: 'off' } });
  assert.equal(invalid.rules.autoEquipEnabled, true, '非法值应回退为开启');
});

test('自动穿戴有效开关按塔防、玩家覆盖与作品默认值解析', () => {
  assert.equal(resolveAutoEquipEnabled(true, null, false), true);
  assert.equal(resolveAutoEquipEnabled(false, null, false), false);
  assert.equal(resolveAutoEquipEnabled(true, false, false), false, '玩家关闭应覆盖作品默认开启');
  assert.equal(resolveAutoEquipEnabled(false, true, false), true, '玩家开启应覆盖作品默认关闭');
  assert.equal(resolveAutoEquipEnabled(false, false, true), true, '塔防建造模式固定自动穿戴');
  assert.equal(resolveAutoEquipEnabled(false, null, true), true, '塔防建造模式忽略作品关闭配置');
});

test('规则预设与随机化不会重置作品选择的自动穿戴开关', () => {
  const base = createDefaultGameConfig();
  base.rules.autoEquipEnabled = false;
  for (const preset of RULE_PRESETS) {
    const next = applyRulePreset(base, preset.id);
    assert.equal(next.rules.autoEquipEnabled, false, `${preset.id} 预设应保留关闭状态`);
  }
  const randomized = randomizeGameplay(base, () => 0.37);
  assert.equal(randomized.rules.autoEquipEnabled, false, '随机构筑应保留自动穿戴开关');
});

test('导出操作说明在关闭自动穿戴时补充掉落去往提示', () => {
  const config = buildGameFromTemplate('standard', { id: 'auto-guide', title: '自动穿戴说明' });
  const enabledHtml = buildStandaloneHtml(config, '/*engine*/');
  assert.ok(!enabledHtml.includes('自动穿戴已关闭'));
  config.rules.autoEquipEnabled = false;
  const disabledHtml = buildStandaloneHtml(config, '/*engine*/');
  assert.ok(disabledHtml.includes('自动穿戴已关闭：拾取装备会先收入背包，可手动穿戴或按 F 一键最优。'));
  const tower = buildGameFromTemplate('defense', { id: 'auto-tower-guide', title: '塔防说明' });
  tower.rules.autoEquipEnabled = false;
  const towerHtml = buildStandaloneHtml(tower, '/*engine*/');
  assert.ok(!towerHtml.includes('自动穿戴已关闭'), '塔防建造模式不开放背包，说明中不应宣称装备进入背包');
  for (const id of ['deck', 'gamble']) {
    const standalone = buildGameFromTemplate(id, { id: `auto-${id}-guide`, title: '独立玩法说明' });
    standalone.rules.autoEquipEnabled = false;
    const standaloneHtml = buildStandaloneHtml(standalone, '/*engine*/');
    assert.ok(!standaloneHtml.includes('自动穿戴已关闭'), `${id} 独立玩法不产生背包装备流程，说明中不应宣称装备进入背包`);
  }
});

test('编辑器与背包界面接入自动穿戴开关和默认配置', () => {
  const editor = readSource('src/editor/editor.ts');
  assert.match(editor, /key: 'autoEquipEnabled'/);
  assert.match(editor, /label: '自动穿戴装备'/);
  assert.match(editor, /ruleFeatureDefs\(rules: ModeRules\)[\s\S]*?key: 'autoEquipEnabled'/);
  assert.match(editor, /const noGearFlow =[\s\S]*?isRuleGroupActive\(rules, 'tower'\)/);
  assert.match(editor, /const noGearFlow =[\s\S]*?isRuleGroupActive\(rules, 'deck'\)/);
  assert.match(editor, /const noGearFlow =[\s\S]*?isRuleGroupActive\(rules, 'gamble'\)/);
  assert.match(editor, /if \(noGearFlow\) return defs;/);
  assert.match(editor, /if \(groupId === 'tower' && meta\.path === 'path'\) this\.renderSection\(true\);/);
  const ui = readSource('src/game/ui.ts');
  assert.match(ui, /makeMiniButton\(`自动穿戴:\$\{view\.autoEquipEnabled \? '开' : '关'\}`[\s\S]*?this\.actions\.onToggleAutoEquip\(\)/);
  assert.match(ui, /view\.autoEquipEnabled \?/);
  assert.match(ui, /rules\.autoEquipEnabled === false \? '战利品整理与战绩存档' : '自动拾取换装与战绩存档'/);
  // 背包内的保护策略与重置入口：跟随默认、套装保护、最低稀有度阈值与部位锁定。
  assert.match(ui, /makeMiniButton\(followDefault \? '已跟随默认' : '跟随默认'[\s\S]*?this\.actions\.onResetAutoEquip\(\)/);
  assert.match(ui, /makeMiniButton\(`套装保护:\$\{view\.autoEquipGuardSet \? '开' : '关'\}`[\s\S]*?this\.actions\.onToggleAutoEquipGuard\(\)/);
  assert.match(ui, /makeMiniButton\(`自动穿≥\$\{view\.autoEquipMinRarityLabel\}`[\s\S]*?this\.actions\.onCycleAutoEquipMinRarity\(\)/);
  assert.match(ui, /makeMiniButton\(locked \? '已锁' : '锁定', 42, 22, \(\) => this\.actions\.onToggleSlotLock\(slot\)/);
  assert.match(ui, /onResetAutoEquip\(\): void;/);
  assert.match(ui, /onToggleAutoEquipGuard\(\): void;/);
  assert.match(ui, /onCycleAutoEquipMinRarity\(\): void;/);
  assert.match(ui, /onToggleSlotLock\(slot: SlotId\): void;/);
  // 非阻塞掉落提示与待升级角标。
  assert.match(ui, /showLootNotice\(title: string, sub: string, color: number\): void/);
  assert.match(ui, /private advanceLootNotice\(\): void/);
  assert.match(ui, /private updatePendingBadge\(count: number\): void/);
  assert.match(ui, /this\.updatePendingBadge\(towerMode \? 0 : Math\.max\(0, state\.pendingUpgrades \?\? 0\)\)/);
  assert.match(ui, /if \(view\.towerEquipText\) pauseInfoParts\.push\(view\.towerEquipText\);/);
  assert.match(ui, /if \(this\.tdEquipText\) setText\(this\.tdEquipText, info\.equipText \?\? '', 358\);/);

  const game = readSource('src/game/game.ts');
  assert.match(game, /private isAutoEquipEnabled\(\): boolean/);
  assert.match(game, /resolveAutoEquipEnabled\(this\.config\.rules\.autoEquipEnabled !== false, this\.lootPrefs\.autoEquip, this\.isTowerMode\(\)\)/);
  assert.match(game, /onToggleAutoEquip: \(\) => \{\n\s*this\.toggleAutoEquip\(\);\n\s*\},/);
  assert.match(game, /onResetAutoEquip: \(\) => \{\n\s*this\.resetAutoEquipOverride\(\);\n\s*\},/);
  assert.match(game, /onToggleAutoEquipGuard: \(\) => \{\n\s*this\.toggleAutoEquipGuard\(\);\n\s*\},/);
  assert.match(game, /onCycleAutoEquipMinRarity: \(\) => \{\n\s*this\.cycleAutoEquipMinRarity\(\);\n\s*\},/);
  assert.match(game, /onToggleSlotLock: \(slot\) => \{\n\s*this\.toggleSlotLock\(slot\);\n\s*\},/);
  assert.match(game, /if \(this\.previewMode\) return \{ \.\.\.DEFAULT_LOOT_PREFS \};/);
  assert.match(game, /private saveLootPrefs\(\): void \{\n\s*if \(this\.previewMode\) return;/);
  assert.match(game, /autoEquipByWork: overrides/);
  assert.match(game, /const overrides = data\.autoEquipByWork[\s\S]*?const autoEquipOverride = overrides\[this\.baseRecordKey\];/);
  assert.match(game, /autoEquipGuardSet: typeof data\.autoEquipGuardSet === 'boolean' \? data\.autoEquipGuardSet : true/);
  assert.match(game, /const minRarity = Number\(data\.autoEquipMinRarity\);/);
  assert.match(game, /autoEquipMinRarity: Number\.isInteger\(minRarity\) && minRarity >= -1 && minRarity <= maxRarity \? minRarity : -1/);
  assert.match(game, /private toggleAutoEquip\(\): void \{\n\s*if \(this\.isTowerMode\(\)\) return;/);
  assert.match(game, /private autoEquipPolicy\(slot: SlotId\): AutoEquipPolicy \{/);
  assert.match(game, /if \(this\.isTowerMode\(\)\) return \{ enabled: true, locked: false, guardSet: false, minRarity: -1 \};/);
  assert.match(game, /const policy = this\.autoEquipPolicy\(item\.slot\);/);
  assert.match(game, /const decision = evaluateAutoEquip\(item, current, this\.equipped, policy\);/);
  assert.match(game, /if \(decision\.equip\) \{/);
  assert.match(game, /this\.ui\.showLootNotice\(/);
  assert.match(game, /private equipBestFromBag\(\): number \{[\s\S]*?if \(this\.slotLocks\[slot\]\) continue;/);
  assert.match(game, /if \(this\.lootPrefs\.autoEquipGuardSet && breaksActiveSet\(this\.equipped, slot, entry\.item\)\) continue;/);
  assert.match(game, /private countPendingBagUpgrades\(\): number/);
  assert.match(game, /lockedSlots: SLOT_ORDER\.filter\(\(slot\) => Boolean\(this\.slotLocks\[slot\]\)\)/);
  // 塔防装备加成：HUD 摘要、暂停摘要与核心/塔伤结算同口径。
  assert.match(game, /private towerCoreMaxHp\(\): number/);
  assert.match(game, /private towerEquipPowerPct\(\): number/);
  assert.match(game, /coreMaxHp: this\.core\.maxHp/);
  assert.match(game, /equipText: towerEquipmentSummary\(this\.equipped\)/);
  assert.match(game, /const power = this\.stats\.towerPower \+ this\.towerEquipPowerPct\(\);/);
  assert.match(game, /towerEquipText: this\.isTowerMode\(\) \? towerEquipmentSummary\(this\.equipped\) : undefined/);
  assert.match(game, /private syncTowerCoreMaxHp\(\): void \{/);
  assert.match(game, /pendingUpgrades: this\.countPendingBagUpgrades\(\)/);
  const coach = readSource('src/game/coach.ts');
  assert.match(coach, /打开背包可对比、拖拽或一键换装更强的战利品/);
  assert.ok(!coach.includes('自动穿戴已关闭'), '固定引导文案不应与实际开关状态冲突');
});
