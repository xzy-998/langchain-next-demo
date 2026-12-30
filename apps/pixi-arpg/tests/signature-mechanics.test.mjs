// 玩法特色与差异化机制回归测试：覆盖无双乱舞、擦弹破晓闪避、完美闪避破绽、双王令牌标记、
// 护送路线与添薪、抢先撤离与撤离警报、据点阵纹、21 点牌桌动效、牌组意图与手牌扇形，以及对应引导与导出说明。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { getGameplayMode } from '../src/game/modes.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildExampleConfig } from '../src/studio/examples.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';
import { coachTipsForConfig } from '../src/game/coach.ts';

const testsDir = path.dirname(fileURLToPath(import.meta.url));
function source(relative) {
  return fs.readFileSync(path.resolve(testsDir, '..', relative), 'utf8');
}
function coachText(config, id) {
  const tip = coachTipsForConfig(config).find((item) => item.id === id);
  assert.ok(tip, `缺少引导：${id}`);
  return tip.text;
}
function guideText(templateId) {
  const config = buildGameFromTemplate(templateId, { id: `guide-${templateId}`, title: templateId });
  return buildStandaloneHtml(config, 'window.__EMBER_RIFT__ = window.__EMBER_RIFT__ || {};', {});
}

test('千军割草：360° 旋斩、无双槽与 Q 无双乱舞接线完整，示例使用烬刃流派', () => {
  const game = source('src/game/game.ts');
  for (const needle of [
    'MUSOU_MAX_CHARGE = 100',
    'MUSOU_DURATION = 4',
    'MUSOU_MAX_DURATION = 6',
    'MUSOU_PULL_RADIUS = 200',
    'private startMusou(): void',
    'private updateMusou(dt: number): void',
    'private finishMusou(): void',
    'this.onMusouKill(kind)',
    'this.updateMusou(dt)',
    "extraLabel: '无双槽'",
  ]) {
    assert.ok(game.includes(needle), `game.ts 缺少无双接线：${needle}`);
  }
  // Q 技能在无双就绪时优先释放无双乱舞。
  const castQ = game.slice(game.indexOf('castQ(): void'), game.indexOf('castQ(): void') + 900);
  assert.ok(castQ.includes('this.isMusouReady()') && castQ.includes('this.startMusou()'), 'castQ 应在满槽时触发无双乱舞');
  // 击杀普通/精英/首领分别充能 2/6/20，并在无双期间延长持续时间。
  const onMusouKill = game.slice(game.indexOf('private onMusouKill('), game.indexOf('private onMusouKill(') + 900);
  assert.ok(onMusouKill.includes('kind === \'boss\'') && onMusouKill.includes('MUSOU_KILL_EXTEND') && onMusouKill.includes('MUSOU_MAX_DURATION'));
  // 无双旋斩期间关闭普通自动攻击，避免与旋斩双重触发。
  assert.ok(/&& this\.musouT <= 0/.test(game), '无双期间应暂停普通自动攻击');
  // 示例覆盖为烬刃流派，旋斩判定使用 horde 自动战斗模式。
  const example = buildExampleConfig('horde');
  assert.equal(example.rules.combatStyle, 'ember');
  assert.ok(game.includes("const hordeWhirl = autoCombatMode(this.config.rules) === 'horde';"), '千军割草应使用 360° 旋斩判定');
  // 模板压测节奏：敌人成长与生命/伤害系数提升，避免站桩不死。
  const tpl = buildGameFromTemplate('horde', { id: 'sig-horde', title: 'horde' });
  assert.equal(tpl.scaling.enemyHpPerWave, 0.26);
  assert.equal(tpl.scaling.enemyDamagePerWave, 0.6);
  assert.ok(coachText(tpl, 'horde-1').includes('无双'));
  const guide = guideText('horde');
  assert.ok(guide.includes('无双乱舞') && guide.includes('无双槽'), '导出说明应包含无双乱舞规则');
});

test('永夜求生：擦弹充能、破晓闪避凝时清弹与两段式弹幕预警', () => {
  const game = source('src/game/game.ts');
  for (const needle of [
    'SURVIVAL_GRAZE_MAX = 30',
    'SURVIVAL_GRAZE_RANGE = 16',
    'SURVIVAL_DAWN_RADIUS = 140',
    'SURVIVAL_DAWN_SLOWMO = 0.25',
    'private isDawnDashReady(): boolean',
    'private triggerDawnDash(): void',
    'survivalPendingBarrage',
    'private pendingBarrageGapCenter(',
    "label: '破晓充能'",
  ]) {
    assert.ok(game.includes(needle), `game.ts 缺少擦弹/破晓接线：${needle}`);
  }
  // 擦弹只在敌弹擦过且未命中时充能，并受冷却节流。
  const grazeAnchor = game.indexOf('bullet.grazed = true');
  assert.ok(grazeAnchor > 0, 'game.ts 应包含擦弹标记逻辑');
  const graze = game.slice(grazeAnchor - 500, grazeAnchor + 500);
  assert.ok(graze.includes('bullet.grazed = true') && graze.includes('SURVIVAL_GRAZE_COOLDOWN'), '擦弹应标记子弹并进入冷却');
  // 破晓闪避清除范围内敌弹并转化为经验。
  const triggerDawn = game.slice(game.indexOf('private triggerDawnDash(): void'), game.indexOf('private triggerDawnDash(): void') + 1400);
  assert.ok(triggerDawn.includes('removeBulletAt') && triggerDawn.includes('this.addXp(purified * 2)') && triggerDawn.includes('SURVIVAL_DAWN_SLOWMO'));
  // 闪避时若破晓就绪则延长距离与无敌。
  const castDash = game.slice(game.indexOf('castDash(): void'), game.indexOf('castDash(): void') + 1200);
  assert.ok(castDash.includes('this.isDawnDashReady()') && castDash.includes('this.triggerDawnDash()'));
  // 弹幕预警时提前给出安全缺口扇形，发射时复用同一组角度。
  assert.ok(game.includes('pendingBarrageGapCenter(angles)') && game.includes('this.survivalPendingBarrage ?? survivalBarrageAngles('));
  const tpl = buildGameFromTemplate('survival', { id: 'sig-survival', title: 'survival' });
  assert.equal(tpl.rules.combatStyle, 'bow');
  assert.equal(tpl.rules.survivalInterval, 0.78);
  assert.equal(tpl.rules.survivalBatch, 5);
  assert.equal(tpl.rules.survivalEnemyCap, 60);
  assert.equal(tpl.rules.survivalTimeline.barrageStartPct, 0.55);
  assert.equal(tpl.rules.survivalTimeline.barrageInterval, 2.6);
  assert.equal(tpl.rules.survivalTimeline.barrageCount, 16);
  assert.equal(tpl.rules.survivalTimeline.contactCap, 8);
  assert.ok(coachText(tpl, 'survival-4').includes('擦弹') && coachText(tpl, 'survival-4').includes('破晓'));
  const guide = guideText('survival');
  assert.ok(guide.includes('擦弹破晓') && guide.includes('破晓闪避'), '导出说明应包含擦弹破晓规则');
});

test('首领连战与双王：完美闪避破绽、HUD 倒计时与令牌场地标记', () => {
  const game = source('src/game/game.ts');
  const ui = source('src/game/ui.ts');
  for (const needle of [
    'PERFECT_DODGE_SLOWMO = 0.3',
    'PERFECT_DODGE_EXPOSE = 1.6',
    'private onPerfectDodge(',
    'if (p.dashTime > 0)',
    'this.onPerfectDodge(source)',
    'boss.exposeT = Math.max(boss.exposeT ?? 0, PERFECT_DODGE_EXPOSE)',
    'if ((boss.exposeT ?? 0) > 0) amount = Math.max(1, Math.round(amount * 1.4))',
    'private ensureTwinTokenMarker(): void',
    'private updateTwinTokenMarker(dt: number): void',
    'this.updateTwinTokenMarker(dt)',
  ]) {
    assert.ok(game.includes(needle), `game.ts 缺少完美闪避/令牌标记接线：${needle}`);
  }
  // 破绽倒计时只在 updateBosses 中递减，且 HUD 接收并展示破绽剩余秒数。
  assert.ok(game.includes('if (boss.exposeT && boss.exposeT > 0) boss.exposeT = Math.max(0, boss.exposeT - dt)'));
  assert.ok(game.includes('exposeT: b.exposeT && b.exposeT > 0 ? Number(b.exposeT.toFixed(2)) : 0'));
  assert.ok(ui.includes('exposeT?: number') && ui.includes('承伤 +40%'), 'HUD 应展示破绽倒计时');
  // 双王令牌标记：菱形令牌、轮换倒计时弧与预警变色。
  const marker = game.slice(game.indexOf('private ensureTwinTokenMarker(): void'), game.indexOf('private updateTwinTokenMarker(dt: number): void') + 2200);
  assert.ok(marker.includes('tb.tokenInterval') && marker.includes('TAU * ratio'), '令牌标记应绘制轮换倒计时弧');
  assert.ok(marker.includes('warned ? 0xff7a5c : COLORS.goldBright'));
  assert.ok(marker.includes("makeText('令'"));
  const bossrush = buildGameFromTemplate('bossrush', { id: 'sig-bossrush', title: 'bossrush' });
  assert.ok(coachText(bossrush, 'bossrush-2').includes('完美闪避'));
  const twin = buildGameFromTemplate('twinboss', { id: 'sig-twin', title: 'twinboss' });
  assert.ok(coachText(twin, 'twinboss-1').includes('令牌'));
  assert.ok(guideText('bossrush').includes('完美闪避'));
  assert.ok(guideText('twinboss').includes('令牌标记'));
});

test('护送灵火：路线图层、检查点门与添薪击杀推进', () => {
  const game = source('src/game/game.ts');
  for (const needle of [
    'private buildEscortRoute(): void',
    'private redrawEscortRoute(): void',
    'this.buildEscortRoute()',
    'this.redrawEscortRoute()',
    'private onEscortKindleKill(',
    'this.onEscortKindleKill(enemy.x, enemy.y, enemy.elite)',
    'escortKindlePush(state, this.config.rules.escortPush)',
    '贴火击杀添薪',
  ]) {
    assert.ok(game.includes(needle), `game.ts 缺少护送路线/添薪接线：${needle}`);
  }
  const route = game.slice(game.indexOf('private redrawEscortRoute(): void'), game.indexOf('private redrawEscortRoute(): void') + 4200);
  assert.ok(route.includes('rrect') || route.includes('roundRect'), '路线应绘制检查点门');
  assert.ok(route.includes('COLORS.teal') && route.includes('COLORS.goldBright'), '检查点门应按通过状态切换颜色');
  const tpl = buildGameFromTemplate('escort', { id: 'sig-escort', title: 'escort' });
  assert.ok(coachText(tpl, 'escort-4').includes('添薪'));
  const guide = guideText('escort');
  assert.ok(guide.includes('添薪与路线'), '导出说明应包含添薪与路线规则');
});

test('悬赏猎人：抢先撤离奖励、HUD 窗口提示与撤离警报', () => {
  const game = source('src/game/game.ts');
  for (const needle of [
    'elapsed: this.extractionRaidElapsed',
    'EXTRACTION_EARLY_BONUS_PCT',
    '抢先撤离窗口',
    'private extractionAlarmT = 0',
    'this.extractionAlarmT = Math.max(0.34, 0.8 - ratio * 0.42)',
    'if (channel.kind === \'extract\') this.flashScreen(0.14, COLORS.crimson)',
    'earlyWindow: isEarlyExtractionWindow(ex, this.extractionRaidElapsed)',
  ]) {
    assert.ok(game.includes(needle), `game.ts 缺少抢先撤离/警报接线：${needle}`);
  }
  const tpl = buildGameFromTemplate('bounty', { id: 'sig-bounty', title: 'bounty' });
  assert.ok(coachText(tpl, 'extraction-3').includes('抢先撤离'));
  const guide = guideText('bounty');
  assert.ok(guide.includes('抢先撤离') && guide.includes('警报'), '导出说明应包含抢先撤离与警报');
});

test('据点争夺：五态阵纹与独立进度槽', () => {
  const game = source('src/game/game.ts');
  const redrawAnchor = game.indexOf('五态阵纹');
  assert.ok(redrawAnchor > 0, '据点重绘应包含五态阵纹说明');
  const redraw = game.slice(redrawAnchor, redrawAnchor + 2600);
  assert.ok(redraw.includes('pulse') && redraw.includes('contested') && redraw.includes('captured'));
  assert.ok(redraw.includes('arc(0, 0, zone.r - 7'), '据点应绘制进度弧');
  assert.ok(game.includes("label: '据点进度'"), '据点模式应提供独立进度槽');
  assert.ok(game.includes('doubleOn ? COLORS.goldBright : captured > 0 ? COLORS.teal : 0xb48cff'));
});

test('命运赌坊：发牌入场、翻牌与结果横幅动效', () => {
  const ui = source('src/game/ui.ts');
  for (const needle of [
    'private updateGambleAnimations(dt: number): void',
    'this.updateGambleAnimations(dt)',
    'private gambleCardAnims:',
    'private gambleBannerAnim:',
    "mode: 'deal' | 'reveal'",
    'this.gambleAnimPlan',
    'dealerReveal',
    'bannerPop',
  ]) {
    assert.ok(ui.includes(needle), `ui.ts 缺少赌桌动效接线：${needle}`);
  }
  assert.ok(ui.includes('const ease = 1 + c3 * Math.pow(raw - 1, 3) + c1 * Math.pow(raw - 1, 2);'), '结果横幅应带回弹缓动');
  assert.ok(ui.includes('this.gambleAnimT = 0;\n    this.gambleCardAnims = [];'), '重建牌桌时应清空上一帧动画引用');
});

test('尖塔牌组：敌人意图数值/致命标记与手牌扇形悬停', () => {
  const game = source('src/game/game.ts');
  const ui = source('src/game/ui.ts');
  for (const needle of ['intentDamage: preview.damage ?? 0', 'intentHits: preview.hits ?? preview.times ?? 1', 'intentLethal:', 'intentValue: preview.value ?? 0']) {
    assert.ok(game.includes(needle), `buildDeckView 缺少意图字段：${needle}`);
  }
  for (const needle of [
    'intentLethal?: boolean',
    'private deckIntentGlyph(kind:',
    'private updateDeckHand(dt: number): void',
    'deckHandHoverIndex',
    'baseRotation',
    'onHover?: (hovered: boolean) => void',
  ]) {
    assert.ok(ui.includes(needle), `ui.ts 缺少牌组意图/手牌动效：${needle}`);
  }
  // 致命意图用醒目红色标记，并输出攻/连/挡/强/弱/塞/蓄/？字形。
  const glyphFn = ui.slice(ui.indexOf('private deckIntentGlyph('), ui.indexOf('private deckIntentGlyph(') + 700);
  for (const glyph of ['攻', '连', '挡', '强', '弱', '塞', '蓄', '？']) {
    assert.ok(glyphFn.includes(`'${glyph}'`), `意图字形缺少 ${glyph}`);
  }
  assert.ok(ui.includes('intentLethal') && ui.includes('致命'), '致命意图应有专属提示');
});

test('玩法模式表与空白配置保持独立模式标识', () => {
  const modes = ['horde', 'survival', 'bounty', 'escort', 'capture', 'bossrush', 'gamble', 'deck', 'defense'].map((id) => getGameplayMode(id));
  assert.equal(new Set(modes).size, modes.length, '各玩法应拥有独立模式定义');
  const config = createDefaultGameConfig();
  assert.equal(config.rules.mode, 'standard');
});
