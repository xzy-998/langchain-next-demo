/**
 * 模板专属音色（src/shared/templateSfx.ts）单元测试：
 * 覆盖 33 套模板音色配置与内置模板一一对应、全部变换后音效参数通过 validateCueSpec、
 * 各模板音色听感特征互不重复、未知音色回退基线、游戏设置规范化与模板预设写入。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEMPLATE_SFX_PROFILES,
  TEMPLATE_SFX_PRESET_IDS,
  getTemplateSfxCueSpec,
  getTemplateSfxProfile,
  isTemplateSfxPresetId,
  templateSfxOptions,
  transformTemplateSfxCue,
} from '../src/shared/templateSfx';
import { SFX_CUE_IDS, SFX_CUE_SPECS, validateCueSpec } from '../src/shared/sfxPresets';
import { normalizeGameSettings, normalizeProject } from '../src/shared/validation';
import { createDefaultGameSettings } from '../src/shared/defaults';
import { PROJECT_TEMPLATES, PROJECT_TEMPLATE_METAS } from '../src/templates/index';

test('模板音色方案覆盖全部 33 套内置模板且字段完整', () => {
  const metaIds = PROJECT_TEMPLATE_METAS.map((meta) => meta.id).sort();
  assert.equal(TEMPLATE_SFX_PRESET_IDS.length, 33);
  assert.deepEqual([...TEMPLATE_SFX_PRESET_IDS].sort(), metaIds);
  const labels = new Set<string>();
  const summaries = new Set<string>();
  for (const id of TEMPLATE_SFX_PRESET_IDS) {
    const profile = TEMPLATE_SFX_PROFILES[id];
    assert.ok(profile.label.length >= 4 && profile.label.length <= 6, `${id} 音色名称长度应为 4–6 字：${profile.label}`);
    assert.ok(profile.summary.length >= 12 && profile.summary.length <= 60, `${id} 音色说明长度越界`);
    assert.ok(Number.isInteger(profile.tonic) && profile.tonic >= 0 && profile.tonic <= 11, `${id} 主音不合法`);
    assert.ok(labels.add(profile.label), `${id} 音色名称重复：${profile.label}`);
    assert.ok(summaries.add(profile.summary), `${id} 音色说明重复`);
    assert.equal(isTemplateSfxPresetId(id), true);
  }
  assert.equal(isTemplateSfxPresetId('unknown'), false);
  assert.equal(isTemplateSfxPresetId(123), false);
  assert.equal(getTemplateSfxProfile('photosynthesis')?.label, '林间露光');
  assert.equal(getTemplateSfxProfile('unknown'), null);
  assert.equal(templateSfxOptions().length, 33);
  assert.equal(templateSfxOptions()[0].value, TEMPLATE_SFX_PRESET_IDS[0]);
});

test('33 套模板音色 × 21 条音效变换结果全部通过 validateCueSpec', () => {
  for (const id of TEMPLATE_SFX_PRESET_IDS) {
    for (const cue of SFX_CUE_IDS) {
      const spec = getTemplateSfxCueSpec(id, cue);
      const base = SFX_CUE_SPECS[cue];
      assert.deepEqual(validateCueSpec(spec), [], `${id}/${cue} 变换后参数不合法`);
      assert.equal(spec.id, base.id);
      assert.equal(spec.category, base.category);
      assert.equal(spec.priority, base.priority);
      assert.equal(spec.throttleMs, base.throttleMs);
      assert.equal(spec.notes.length, base.notes.length);
      assert.deepEqual(spec.filter, base.filter);
      for (const note of spec.notes) {
        assert.ok(note.startMs + note.durMs <= spec.totalMs + 1, `${id}/${cue} 音符结束时间超出总时长`);
      }
    }
  }
});

test('每套模板音色生成互不相同的音效签名，且与通用基线明显不同', () => {
  const signatures = new Set<string>();
  for (const id of TEMPLATE_SFX_PRESET_IDS) {
    const signature = SFX_CUE_IDS.map((cue) => {
      const spec = getTemplateSfxCueSpec(id, cue);
      return `${cue}:${spec.notes.map((n) => `${n.wave}@${n.freq}/${n.durMs}/${n.gain}`).join(',')}/${spec.totalMs}/${spec.jitterSemitones}`;
    }).join('|');
    assert.equal(signatures.has(signature), false, `${id} 的音效签名与其它模板重复`);
    signatures.add(signature);
  }
  assert.equal(signatures.size, 33);
  // 任意两套模板至少有 10 条 cue 的音符参数不同，保证听感可区分
  for (let i = 0; i < TEMPLATE_SFX_PRESET_IDS.length; i += 1) {
    for (let j = i + 1; j < TEMPLATE_SFX_PRESET_IDS.length; j += 1) {
      let diff = 0;
      for (const cue of SFX_CUE_IDS) {
        const a = JSON.stringify(getTemplateSfxCueSpec(TEMPLATE_SFX_PRESET_IDS[i], cue).notes);
        const b = JSON.stringify(getTemplateSfxCueSpec(TEMPLATE_SFX_PRESET_IDS[j], cue).notes);
        if (a !== b) diff += 1;
      }
      assert.ok(diff >= 10, `${TEMPLATE_SFX_PRESET_IDS[i]} 与 ${TEMPLATE_SFX_PRESET_IDS[j]} 仅 ${diff} 条 cue 听感不同`);
    }
  }
});

test('代表性模板音色的调式、波形、八度与抖动特征符合设计', () => {
  const baseCorrect = SFX_CUE_SPECS.correct;
  const photo = getTemplateSfxCueSpec('photosynthesis', 'correct');
  assert.notEqual(photo.notes[0].freq, baseCorrect.notes[0].freq, '光合作用应把 C 宫音重调为 D 宫五声');
  assert.equal(photo.notes[0].wave, 'sine');
  assert.ok(photo.notes[0].durMs < baseCorrect.notes[0].durMs);

  const poem = getTemplateSfxCueSpec('poem-mountain-autumn', 'correct');
  assert.ok(poem.notes[0].freq < baseCorrect.notes[0].freq * 0.7, '古诗词音色应整体低八度');
  assert.ok(poem.totalMs > baseCorrect.totalMs, '古诗词音色应更悠长');

  const python = getTemplateSfxCueSpec('python-basics', 'correct');
  assert.ok(python.notes.every((note) => note.wave === 'square'), '编程课件应为 8-bit 方波');

  const fire = getTemplateSfxCueSpec('fire-safety', 'click');
  assert.equal(fire.jitterSemitones, 0, '消防音色应关闭随机抖动');
  assert.equal(TEMPLATE_SFX_PROFILES['fire-safety'].jitterScale, 0);
  assert.equal(fire.notes[0].wave, 'square');

  const profile = TEMPLATE_SFX_PROFILES['optics-lens'];
  const custom = transformTemplateSfxCue(SFX_CUE_SPECS.combo3, profile);
  assert.equal(custom.notes.length, 3);
  assert.ok(custom.notes.every((note) => note.freq >= 40 && note.freq <= 4000));
  assert.ok(custom.totalMs <= 900);
});

test('未指定或未知模板音色时回退到通用音效基线', () => {
  assert.equal(getTemplateSfxCueSpec(undefined, 'correct'), SFX_CUE_SPECS.correct);
  assert.equal(getTemplateSfxCueSpec('not-a-template', 'correct'), SFX_CUE_SPECS.correct);
  const first = getTemplateSfxCueSpec('photosynthesis', 'combo6');
  const second = getTemplateSfxCueSpec('photosynthesis', 'combo6');
  assert.equal(first, second, '同模板同 cue 变换结果应命中缓存');
});

test('全部内置模板写入各自的专属音色预设且可序列化往返', () => {
  const presets = new Set<string>();
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const game = project.settings.game;
    assert.ok(game, `${meta.id} 缺少游戏化设置`);
    assert.equal(game.sound.preset, meta.id, `${meta.id} 未写入专属音色预设`);
    assert.ok(presets.add(game.sound.preset as string));
    assert.ok(JSON.stringify(game).length <= 10240, `${meta.id} 游戏化设置体积超限`);
    const roundtrip = normalizeProject(JSON.parse(JSON.stringify(project)));
    assert.equal(roundtrip.settings.game?.sound.preset, meta.id, `${meta.id} 往返后音色预设丢失`);
  }
  assert.equal(presets.size, 33);
});

test('normalizeGameSettings 保留合法音色预设、丢弃非法值且不污染默认设置', () => {
  const defaults = createDefaultGameSettings();
  assert.equal('preset' in defaults.sound, false);
  assert.equal('preset' in normalizeGameSettings(undefined).sound, false);

  const kept = normalizeGameSettings({ sound: { preset: 'python-basics', volume: 0.4 } });
  assert.equal(kept.sound.preset, 'python-basics');
  assert.equal(kept.sound.volume, 0.4);
  assert.deepEqual(normalizeGameSettings(kept), kept);

  const dropped = normalizeGameSettings({ sound: { preset: 'unknown-template' } });
  assert.equal('preset' in dropped.sound, false);
  assert.equal('preset' in normalizeGameSettings({ sound: { preset: 42 } }).sound, false);

  const cuesKept = normalizeGameSettings({ sound: { preset: 'silk-road', cues: { correct: { gain: 0.5 } } } });
  assert.equal(cuesKept.sound.preset, 'silk-road');
  assert.deepEqual(cuesKept.sound.cues.correct, { gain: 0.5 });
});
