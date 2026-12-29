import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_TEMPLATES, buildGameFromTemplate } from '../src/studio/templates.ts';
import { coachTick, coachTipsForConfig, createCoachState } from '../src/game/coach.ts';

const TEMPLATE_IDS = GAME_TEMPLATES.filter((template) => template.id !== 'blank').map((template) => template.id);

test('每个主题模板都有 2–4 条专属首分钟引导，空白沙盒不显示引导', () => {
  const allIds = new Set();
  const allTexts = new Set();
  for (const template of GAME_TEMPLATES) {
    const config = buildGameFromTemplate(template.id, { id: `coach-${template.id}`, title: template.name });
    const tips = coachTipsForConfig(config);
    if (template.id === 'blank') {
      assert.equal(tips.length, 0, '空白沙盒不应生成引导提示');
      continue;
    }
    assert.ok(tips.length >= 2 && tips.length <= 4, `${template.id} 引导条数应为 2–4，实际 ${tips.length}`);
    for (const tip of tips) {
      assert.ok(tip.id && !allIds.has(tip.id), `引导编号重复或为空：${tip.id}`);
      allIds.add(tip.id);
      assert.ok(tip.text && Array.from(tip.text).length <= 60, `${tip.id} 文案过长或为空`);
      assert.ok(!allTexts.has(tip.text), `引导文案重复：${tip.text}`);
      allTexts.add(tip.text);
      assert.ok(
        tip.at !== undefined || tip.wave !== undefined || tip.kills !== undefined || tip.intermission === true,
        `${tip.id} 缺少触发条件`,
      );
      assert.ok(tip.duration === undefined || tip.duration > 0, `${tip.id} 展示时长非法`);
      assert.ok(!/(参照|仿制|同款|杀戮尖塔|原神)/.test(tip.text), `${tip.id} 含不当来源参照词`);
    }
    // 每条模板的第一条引导都应在开局 3 秒内出现，保证首分钟节奏。
    const state = createCoachState();
    const first = coachTick(state, 0.016, tips, { time: 2.5, wave: 1, kills: 0, intermission: false });
    assert.ok(first, `${template.id} 开局 2.5 秒未触发首条引导`);
    assert.equal(first.id, tips[0].id);
  }
  assert.equal(TEMPLATE_IDS.length, 17);
});

test('模板引导覆盖各自专属机制关键词', () => {
  const textOf = (id) => coachTipsForConfig(buildGameFromTemplate(id, { id: `coach-${id}`, title: id })).map((tip) => tip.text).join('\n');
  strictMatch(textOf('standard'), ['恩赐', '装备']);
  strictMatch(textOf('endless'), ['轮回', '宝箱', '词缀']);
  strictMatch(textOf('horde'), ['连杀', '层']);
  strictMatch(textOf('bossrush'), ['首领', '阶段 2', '祝福']);
  strictMatch(textOf('defense'), ['建塔点', '箭塔', '索敌']);
  strictMatch(textOf('siege'), ['建塔点', '防御塔', '重建']);
  strictMatch(textOf('survival'), ['倒计时', '补给', '精英潮', '弹幕']);
  strictMatch(textOf('bounty'), ['搜刮', '安全箱', '撤离']);
  strictMatch(textOf('escort'), ['灵火', '检查点']);
  strictMatch(textOf('capture'), ['阵眼', '双阵', '持旗手']);
  strictMatch(textOf('gate'), ['命运之门', '共鸣', '诅咒门']);
  strictMatch(textOf('challenge'), ['倒计时', '连击', '综合评分']);
  strictMatch(textOf('twinboss'), ['令牌', '狂暴']);
  strictMatch(textOf('cursetrial'), ['试炼祭坛', '诅咒契约', '里程碑']);
  strictMatch(textOf('elitecarnival'), ['精英', '词缀', '精英之王']);
  strictMatch(textOf('gamble'), ['赌桌', '老虎机', '倍率']);
  strictMatch(textOf('deck'), ['手牌', '能量', '意图', '营地']);
});

// 断言文案中同时包含全部关键词，失败时输出缺失项便于定位。
function strictMatch(text, keywords) {
  for (const keyword of keywords) {
    assert.ok(text.includes(keyword), `引导文案缺少关键词「${keyword}」：${text}`);
  }
}

test('引导状态机按条件与声明顺序触发，展示结束后才进入下一条', () => {
  const tips = [
    { id: 'a', text: '开局提示', at: 2, duration: 5 },
    { id: 'b', text: '休整提示', intermission: true, duration: 4 },
    { id: 'c', text: '连杀提示', kills: 5, duration: 5 },
  ];
  const state = createCoachState();
  assert.equal(coachTick(state, 0.5, tips, { time: 0.5, wave: 1, kills: 0, intermission: false }), null);
  const first = coachTick(state, 0.5, tips, { time: 2.1, wave: 1, kills: 0, intermission: false });
  assert.equal(first.id, 'a');
  assert.equal(state.currentId, 'a');
  assert.equal(state.remaining, 5);
  // 展示期间即使后继条件早已满足，也不会打断当前提示。
  assert.equal(coachTick(state, 1, tips, { time: 6, wave: 1, kills: 9, intermission: true }), null);
  assert.equal(state.currentId, 'a');
  assert.equal(state.remaining, 4);
  // 倒计时归零当帧清空，不立刻切下一条；下一帧按声明顺序触发休整提示。
  assert.equal(coachTick(state, 4, tips, { time: 6, wave: 1, kills: 9, intermission: true }), null);
  assert.equal(state.currentId, '');
  assert.equal(state.currentText, '');
  assert.equal(state.remaining, 0);
  const second = coachTick(state, 0.1, tips, { time: 6.1, wave: 1, kills: 9, intermission: true });
  assert.equal(second.id, 'b');
  assert.equal(state.fired.includes('a') && state.fired.includes('b'), true);
  // 无休整期时不会触发 b，会直接等待 c 的击杀条件。
  const state2 = createCoachState();
  coachTick(state2, 1, tips, { time: 2, wave: 1, kills: 0, intermission: false });
  coachTick(state2, 5, tips, { time: 7, wave: 1, kills: 9, intermission: false });
  const third = coachTick(state2, 0.1, tips, { time: 7.1, wave: 1, kills: 9, intermission: false });
  assert.equal(third.id, 'c');
  // 此前因无休整期被跳过的 b 在条件满足后会补播；全部触发后不再重复播放。
  assert.equal(coachTick(state2, 5, tips, { time: 12, wave: 2, kills: 20, intermission: true }), null);
  const lateB = coachTick(state2, 0.1, tips, { time: 12.1, wave: 2, kills: 20, intermission: true });
  assert.equal(lateB.id, 'b');
  assert.equal(coachTick(state2, 4, tips, { time: 16.1, wave: 2, kills: 20, intermission: true }), null);
  assert.equal(coachTick(state2, 0.1, tips, { time: 16.2, wave: 2, kills: 20, intermission: true }), null);
  assert.equal(state2.fired.length, 3);
});

test('全部模板的引导在宽松战局快照下最终都能触发且不重复', () => {
  for (const template of GAME_TEMPLATES) {
    const config = buildGameFromTemplate(template.id, { id: `coach-${template.id}`, title: template.name });
    const tips = coachTipsForConfig(config);
    const state = createCoachState();
    const seen = [];
    let time = 0;
    for (let step = 0; step < 600 && state.fired.length < tips.length; step += 1) {
      time += 0.5;
      const triggered = coachTick(state, 0.5, tips, { time, wave: 20, kills: 200, intermission: true });
      if (triggered) seen.push(triggered.id);
    }
    assert.equal(seen.length, tips.length, `${template.id} 存在未触发的引导：${tips.map((tip) => tip.id).filter((id) => !seen.includes(id)).join(',')}`);
    assert.equal(new Set(seen).size, seen.length, `${template.id} 存在重复触发的引导`);
    assert.deepEqual([...seen].sort(), tips.map((tip) => tip.id).sort());
  }
});

test('关闭规则组或旧玩法回退时引导按当前配置切换', () => {
  const defense = buildGameFromTemplate('defense', { id: 'coach-legacy-defense', title: '旧塔防' });
  defense.rules.tower.enabled = false;
  const legacy = coachTipsForConfig(defense);
  assert.ok(legacy.length >= 2);
  assert.ok(legacy.some((tip) => tip.text.includes('核心')));
  assert.ok(!legacy.some((tip) => tip.text.includes('建塔点')));

  const survival = buildGameFromTemplate('survival', { id: 'coach-legacy-survival', title: '旧生存' });
  survival.rules.survivalTimeline.enabled = false;
  const legacySurvival = coachTipsForConfig(survival);
  assert.ok(legacySurvival.length >= 2);
  assert.ok(!legacySurvival.some((tip) => tip.text.includes('补给三选一')));

  const standard = buildGameFromTemplate('standard', { id: 'coach-standard', title: '标准' });
  standard.rules.pacing.enabled = false;
  standard.rules.lootRules.enabled = false;
  assert.equal(coachTipsForConfig(standard).length, 0, '无特色规则的标准配置应回退为无引导');
});

test('关闭牌组/赌坊/护送/占点/连战规则组后引导回退为旧玩法文案，不再泄露已关闭机制', () => {
  const deck = buildGameFromTemplate('deck', { id: 'coach-legacy-deck', title: '旧牌组' });
  deck.rules.deck.enabled = false;
  const deckLegacy = coachTipsForConfig(deck);
  assert.ok(!deckLegacy.some((tip) => tip.id.startsWith('deck-') || tip.text.includes('能量') || tip.text.includes('手牌')));

  const gamble = buildGameFromTemplate('gamble', { id: 'coach-legacy-gamble', title: '旧赌坊' });
  gamble.rules.gamble.enabled = false;
  const gambleLegacy = coachTipsForConfig(gamble);
  assert.ok(!gambleLegacy.some((tip) => tip.id.startsWith('gamble-') || tip.text.includes('21 点') || tip.text.includes('老虎机') || tip.text.includes('赌桌')));

  const escort = buildGameFromTemplate('escort', { id: 'coach-legacy-escort', title: '旧护送' });
  escort.rules.escortPush.enabled = false;
  const escortLegacy = coachTipsForConfig(escort);
  assert.ok(escortLegacy.some((tip) => tip.id === 'escort-legacy-1'));
  assert.ok(!escortLegacy.some((tip) => tip.text.includes('回滚') || tip.text.includes('检查点')));

  const capture = buildGameFromTemplate('capture', { id: 'coach-legacy-capture', title: '旧占点' });
  capture.rules.captureScore.enabled = false;
  const captureLegacy = coachTipsForConfig(capture);
  assert.ok(captureLegacy.some((tip) => tip.id === 'capture-legacy-1'));
  assert.ok(!captureLegacy.some((tip) => tip.text.includes('双阵') || tip.text.includes('持旗手')));

  const bossrush = buildGameFromTemplate('bossrush', { id: 'coach-legacy-bossrush', title: '旧连战' });
  bossrush.rules.bossRush.enabled = false;
  const bossrushLegacy = coachTipsForConfig(bossrush);
  assert.ok(bossrushLegacy.some((tip) => tip.id === 'bossrush-legacy-1'));
  assert.ok(!bossrushLegacy.some((tip) => tip.text.includes('连战祝福') || tip.text.includes('令牌')));
});
