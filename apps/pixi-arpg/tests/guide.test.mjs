import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { buildStandaloneHtml } from '../src/game/html-export.ts';

// 生成模板导出 HTML 的操作说明文本，供逐模板断言覆盖的机制文案。
function guideHtml(templateId) {
  const config = buildGameFromTemplate(templateId, { id: `guide-${templateId}`, title: templateId });
  return buildStandaloneHtml(config, '/*engine*/');
}

// 断言文本包含全部关键词，失败时指明缺失的文案片段。
function expectIncludes(html, templateId, keywords) {
  for (const keyword of keywords) {
    assert.ok(html.includes(keyword), `${templateId} 导出说明缺少「${keyword}」`);
  }
}

test('导出操作说明覆盖全部 18 组规则组与 17 个模板的专属机制', () => {
  expectIncludes(guideHtml('defense'), 'defense', ['建塔点', '回环迷径', '首座基础箭塔', '切换索敌', '波次节奏', '掉落强化']);
  expectIncludes(guideHtml('siege'), 'siege', ['要塞环廊', '攻城机制', '爆破工', '双王同场', '波次节奏']);
  expectIncludes(guideHtml('bounty'), 'bounty', ['搜打撤突袭', '搜刮点共', '安全箱', '撤离后可在营地休整', '猎场主（犬王）']);
  expectIncludes(guideHtml('escort'), 'escort', ['推车规则', '回滚至最近检查点', '检查点', '拦截首领', '超时若玩家守在灵火旁']);
  expectIncludes(guideHtml('capture'), 'capture', ['同时占领至少 2 个据点', '双阵', '持旗手', '加时赛', '首领']);
  expectIncludes(guideHtml('gate'), 'gate', ['命运之门', '选门强化', '放逐', '共鸣恩赐', '血誓诅咒之门']);
  expectIncludes(guideHtml('survival'), 'survival', ['生存时间轴', '补给', '精英潮', '环形弹幕', '倒计时归零时清场']);
  expectIncludes(guideHtml('endless'), 'endless', ['循环往复、永不终结', '无尽轮回强化', '轮回机制', '余烬祭坛']);
  expectIncludes(guideHtml('horde'), 'horde', ['疾风连杀', '连杀档位', '冲击波', '余烬风暴', '同屏上限']);
  expectIncludes(guideHtml('cursetrial'), 'cursetrial', ['诅咒试炼', '试炼祭坛', '里程碑', '开局首条诅咒为「血月契约」']);
  expectIncludes(guideHtml('elitecarnival'), 'elitecarnival', ['精英狂欢', '精英猎手', '精英之王', '再生', '同场双王']);
  expectIncludes(guideHtml('bossrush'), 'bossrush', ['首领连战', '连战祝福', '首领阶段 2']);
  expectIncludes(guideHtml('twinboss'), 'twinboss', ['同场双王', '进攻令牌', '继承倒下者招式', '连战祝福']);
  expectIncludes(guideHtml('challenge'), 'challenge', ['综合评分', '连击倍率', '四项加权', 'S / A / B / C 阈值']);
  expectIncludes(guideHtml('gamble'), 'gamble', ['命运赌坊', '21 点', '老虎机', '破产可领取', '双倍下注']);
  expectIncludes(guideHtml('deck'), 'deck', ['尖塔牌组', '手牌上限', '稀有度权重', '营地可休息', '进阶 A0']);
  expectIncludes(guideHtml('standard'), 'standard', ['波次节奏', '掉落强化', '余烬祭坛', '血月来袭、金雨之夜、猎杀令或疾风之夜']);
});

test('关闭规则组后导出说明回退为旧机制文案且不泄露已关闭机制', () => {
  const defense = buildGameFromTemplate('defense', { id: 'guide-legacy-defense', title: '旧塔防' });
  defense.rules.tower.enabled = false;
  defense.rules.siege.enabled = false;
  const defenseHtml = buildStandaloneHtml(defense, '/*engine*/');
  assert.ok(defenseHtml.includes('未布置防御塔') || defenseHtml.includes('自动协防'));
  assert.ok(!defenseHtml.includes('建塔点：点击空位'));
  assert.ok(!defenseHtml.includes('攻城机制'));

  const survival = buildGameFromTemplate('survival', { id: 'guide-legacy-survival', title: '旧生存' });
  survival.rules.survivalTimeline.enabled = false;
  const survivalHtml = buildStandaloneHtml(survival, '/*engine*/');
  assert.ok(!survivalHtml.includes('生存时间轴'));
  assert.ok(survivalHtml.includes('本玩法不释放边缘弹幕') || survivalHtml.includes('环形与扇形弹幕'));

  const capture = buildGameFromTemplate('capture', { id: 'guide-legacy-capture', title: '旧占点' });
  capture.rules.captureScore.enabled = false;
  const captureHtml = buildStandaloneHtml(capture, '/*engine*/');
  assert.ok(captureHtml.includes('占领全部'));
  assert.ok(!captureHtml.includes('加时赛'));

  const bounty = buildGameFromTemplate('bounty', { id: 'guide-legacy-bounty', title: '旧悬赏' });
  bounty.rules.extraction.enabled = false;
  const bountyHtml = buildStandaloneHtml(bounty, '/*engine*/');
  assert.ok(bountyHtml.includes('份契约'));
  assert.ok(!bountyHtml.includes('搜打撤突袭'));

  const deck = buildGameFromTemplate('deck', { id: 'guide-legacy-deck', title: '旧牌组' });
  deck.rules.deck.enabled = false;
  const deckHtml = buildStandaloneHtml(deck, '/*engine*/');
  assert.ok(!deckHtml.includes('尖塔牌组：'));
  assert.ok(!deckHtml.includes('每回合手牌上限'));

  const gamble = buildGameFromTemplate('gamble', { id: 'guide-legacy-gamble', title: '旧赌坊' });
  gamble.rules.gamble.enabled = false;
  const gambleHtml = buildStandaloneHtml(gamble, '/*engine*/');
  assert.ok(!gambleHtml.includes('命运赌坊：'));
  assert.ok(!gambleHtml.includes('21 点：'));
  assert.ok(!gambleHtml.includes('老虎机（'));
});
