import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_TEMPLATE_IDS,
  AudioKit,
  MUSIC_PROFILES,
  TEMPLATE_AUDIO_PROFILES,
  audioProfileForConfig,
  musicProfileFor,
  resolveAudioTemplateId,
} from '../src/game/audio.ts';
import { GAME_TEMPLATES, buildGameFromTemplate } from '../src/studio/templates.ts';
import { THEME_PRESETS } from '../src/game/themes.ts';
import { autoCombatMode } from '../src/game/modes.ts';

const THEMED_IDS = GAME_TEMPLATES.filter((template) => template.id !== 'blank').map((template) => template.id);

// 按模板编号构建带合法 id 与标题的测试配置。
function buildFor(id) {
  return buildGameFromTemplate(id, { id: `audio-${id}`, title: id });
}

test('17 个内置模板各自绑定独立配乐与音效音色配置', () => {
  assert.equal(THEMED_IDS.length, 17);
  assert.equal(AUDIO_TEMPLATE_IDS.length, 17);
  assert.deepEqual(AUDIO_TEMPLATE_IDS.slice().sort(), THEMED_IDS.slice().sort());
  const names = new Set();
  const signatures = new Set();
  for (const id of THEMED_IDS) {
    const config = buildFor(id);
    assert.equal(resolveAudioTemplateId(config), id, `${id} 应解析到本模板音频配置`);
    const profile = audioProfileForConfig(config, config.theme);
    assert.equal(profile.id, id);
    names.add(profile.name);
    // 配乐签名覆盖速度、根音、音阶、主奏风格、鼓组、旋律模进与音效音色，保证每个模板听感可区分。
    signatures.add(
      JSON.stringify([profile.bpm, profile.root, profile.scale, profile.lead, profile.bass, profile.pad, profile.leadStyle, profile.drums, profile.motif, profile.bassSteps, profile.swing, profile.sfx]),
    );
    assert.ok(profile.motif.length >= 8 && profile.bassSteps.length >= 8, `${id} 应有完整旋律与低音模进`);
    assert.ok(profile.sfx.pitch > 0 && profile.sfx.tone > 0 && profile.sfx.noise > 0 && profile.sfx.brightness > 0);
  }
  assert.equal(names.size, 17, '17 个模板的配乐名称应互不相同');
  assert.equal(signatures.size, 17, '17 个模板的配乐与音效配置组合应互不相同');
});

test('空白或导入作品按玩法与规则组推断音频模板，未知配置回退主题配乐', () => {
  const cases = [
    ['survival', 'survival'],
    ['escort', 'escort'],
    ['capture', 'capture'],
    ['bounty', 'bounty'],
    ['gate', 'gate'],
    ['challenge', 'challenge'],
    ['endless', 'endless'],
    ['deck', 'deck'],
    ['gamble', 'gamble'],
    ['defense', 'defense'],
    ['siege', 'siege'],
    ['horde', 'horde'],
    ['bossrush', 'bossrush'],
    ['twinboss', 'twinboss'],
    ['elitecarnival', 'elitecarnival'],
    ['cursetrial', 'cursetrial'],
    ['standard', 'standard'],
  ];
  for (const [templateId, expected] of cases) {
    const config = buildFor(templateId);
    config.meta.templateId = '';
    assert.equal(resolveAudioTemplateId(config), expected, `${templateId} 清空编号后应按玩法/规则推断为 ${expected}`);
  }
  // 关闭攻城规则组的防御配置回退普通塔防配乐。
  const defense = buildFor('siege');
  defense.meta.templateId = '';
  defense.rules.siege.enabled = false;
  assert.equal(resolveAudioTemplateId(defense), 'defense');
  // 关闭连杀规则组的标准配置回退标准配乐。
  const horde = buildFor('horde');
  horde.meta.templateId = '';
  horde.rules.killRush.enabled = false;
  assert.equal(resolveAudioTemplateId(horde), 'standard');
  // 空白作品默认标准配乐，主题兜底函数按主题预设返回五套调式之一。
  const blank = buildGameFromTemplate('blank', { id: 'audio-blank', title: '空白' });
  assert.equal(resolveAudioTemplateId(blank), 'standard');
  for (let index = 0; index < THEME_PRESETS.length; index += 1) {
    const preset = THEME_PRESETS[index].theme;
    const profile = musicProfileFor(preset);
    assert.equal(profile, MUSIC_PROFILES[index]);
    assert.ok(profile.name.length > 0);
    assert.ok(profile.sfx.pitch > 0);
  }
  assert.equal(musicProfileFor(null), MUSIC_PROFILES[0]);
  assert.equal(musicProfileFor({ ...THEME_PRESETS[0].theme, accent: 0x123456 }), MUSIC_PROFILES[0], '未命中主题预设回退余烬自然小调');
  // 未绑定模板的未知主题按主题兜底，而不是套用某个内置模板。
  const unknown = buildFor('standard');
  unknown.meta.templateId = 'custom-imported';
  unknown.rules.pacing.enabled = false;
  assert.equal(resolveAudioTemplateId(unknown), 'standard');
  const themed = audioProfileForConfig({ meta: { templateId: 'not-a-template' }, rules: { ...unknown.rules, mode: 'unknown-mode' } }, THEME_PRESETS[2].theme);
  assert.equal(themed.id, 'theme-blood');
});

test('AudioKit 按作品配置切换配乐与音效音色，并保留主题兜底', () => {
  const kit = new AudioKit(true, 0, 0);
  const seen = new Set();
  for (const id of THEMED_IDS) {
    const config = buildFor(id);
    kit.configureMusic(config.theme, config);
    assert.equal(kit.getMusicProfileId(), id, `${id} 配乐编号应切换生效`);
    assert.equal(kit.getMusicProfileName(), TEMPLATE_AUDIO_PROFILES[id].name);
    seen.add(kit.getMusicProfileId());
  }
  assert.equal(seen.size, 17);
  // 仅传主题时沿用主题预设兜底。
  kit.configureMusic(THEME_PRESETS[1].theme);
  assert.equal(kit.getMusicProfileId(), 'theme-frost');
  assert.equal(kit.getMusicProfileName(), '霜狱多利亚');
  // 静音状态下播放与场景切换保持安全无异常。
  kit.play('click');
  kit.play('victory');
  kit.setMusicScene('battle', 1);
  assert.equal(kit.getMusicScene(), 'battle');
  kit.setMuted(false);
  kit.setMuted(true);
  kit.setSfxVolume(0.5);
  kit.setMusicVolume(0.2);
});

test('自动普攻玩法判定覆盖生存、割草、护送与占点，其余保持手动', () => {
  assert.equal(autoCombatMode(buildFor('survival').rules), 'survival');
  assert.equal(autoCombatMode(buildFor('horde').rules), 'horde');
  assert.equal(autoCombatMode(buildFor('escort').rules), 'escort');
  assert.equal(autoCombatMode(buildFor('capture').rules), 'capture');
  assert.equal(autoCombatMode(buildFor('standard').rules), null);
  assert.equal(autoCombatMode(buildFor('bounty').rules), null);
  assert.equal(autoCombatMode(buildFor('bossrush').rules), null);
  assert.equal(autoCombatMode(buildFor('defense').rules), null);
  assert.equal(autoCombatMode(buildFor('gamble').rules), null);
  assert.equal(autoCombatMode(buildFor('deck').rules), null);
});
