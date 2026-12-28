/**
 * 合成音效预设表（src/shared/sfxPresets.ts）单元测试：
 * 覆盖 21 条 cue 的完整性、全部默认参数通过 validateCueSpec、代表性音色参数、
 * 主题覆盖表引用合法性，以及校验函数对越界参数的报错。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SFX_CUE_IDS, SFX_CUE_SPECS, SFX_THEMES, validateCueSpec, type SfxCueSpec } from '../src/shared/sfxPresets';

test('SFX_CUE_IDS 共 21 条且与参数表一一对应', () => {
  assert.equal(SFX_CUE_IDS.length, 21);
  assert.equal(new Set(SFX_CUE_IDS).size, 21);
  for (const id of SFX_CUE_IDS) {
    const spec = SFX_CUE_SPECS[id];
    assert.ok(spec, `缺少 ${id} 参数`);
    assert.equal(spec.id, id);
    assert.ok(spec.label.length > 0);
  }
  assert.deepEqual(Object.keys(SFX_CUE_SPECS).sort(), [...SFX_CUE_IDS].sort());
});

test('全部默认音效参数通过 validateCueSpec 校验', () => {
  for (const id of SFX_CUE_IDS) {
    assert.deepEqual(validateCueSpec(SFX_CUE_SPECS[id]), [], `${id} 参数不合法`);
  }
});

test('代表性音色参数与设计口径一致', () => {
  const correct = SFX_CUE_SPECS.correct;
  assert.equal(correct.notes.length, 2);
  assert.equal(correct.notes[0].freq, 523.25);
  assert.equal(correct.notes[1].freq, 783.99);
  assert.equal(correct.priority, 2);
  assert.equal(correct.jitterSemitones, 1);

  const wrong = SFX_CUE_SPECS.wrong;
  assert.equal(wrong.filter?.type, 'lowpass');
  assert.equal(wrong.filter?.freq, 1100);
  assert.equal(wrong.notes[0].freq, 392);

  assert.equal(SFX_CUE_SPECS.combo3.ascending, true);
  assert.equal(SFX_CUE_SPECS.combo3.notes.length, 3);
  assert.equal(SFX_CUE_SPECS.combo6.notes.length, 4);
  assert.equal(SFX_CUE_SPECS.combo9.notes.length, 5);
  assert.equal(SFX_CUE_SPECS.combo9.priority, 3);
  assert.ok(SFX_CUE_SPECS.combo9.noise);

  assert.equal(SFX_CUE_SPECS.levelUp.priority, 3);
  assert.equal(SFX_CUE_SPECS.star.notes[0].freq, 1046.5);
  assert.equal(SFX_CUE_SPECS.click.jitterSemitones, 2);
  assert.equal(SFX_CUE_SPECS.click.notes[0].durMs, 50);
  assert.ok(SFX_CUE_SPECS.timerTick.totalMs >= 60);
  assert.equal(SFX_CUE_SPECS.timerTick.priority, 1);
  assert.equal(SFX_CUE_SPECS.resultsOpen.priority, 3);
  assert.equal(SFX_CUE_SPECS.chapter.category, 'transition');
  assert.equal(SFX_CUE_SPECS.guide.category, 'guide');
});

test('SFX_THEMES 含 standard / soft / playful / calm 且只引用合法 cue', () => {
  assert.deepEqual(Object.keys(SFX_THEMES).sort(), ['calm', 'playful', 'soft', 'standard']);
  for (const theme of Object.values(SFX_THEMES)) {
    for (const cue of Object.keys(theme)) {
      assert.ok(SFX_CUE_IDS.includes(cue as SfxCueSpec['id']), `主题引用了未知音效 ${cue}`);
    }
  }
  assert.ok(SFX_THEMES.soft.correct && SFX_THEMES.soft.correct.gain! < 1);
  assert.equal(SFX_THEMES.playful.click?.jitterSemitones, 2);
  assert.ok(SFX_THEMES.calm.levelUp && SFX_THEMES.calm.levelUp.gain! < 1);
});

test('validateCueSpec 能定位越界参数并给出中文说明', () => {
  const base = SFX_CUE_SPECS.correct;
  const withNote = (patch: Partial<SfxCueSpec['notes'][number]>): SfxCueSpec => ({
    ...base,
    notes: [{ ...base.notes[0], ...patch }, base.notes[1]],
  });
  assert.ok(validateCueSpec(withNote({ freq: 20 })).some((msg) => msg.includes('频率')));
  assert.ok(validateCueSpec(withNote({ freq: 9999 })).some((msg) => msg.includes('频率')));
  assert.ok(validateCueSpec(withNote({ durMs: 10 })).some((msg) => msg.includes('时长')));
  assert.ok(validateCueSpec(withNote({ durMs: 900 })).some((msg) => msg.includes('时长')));
  assert.ok(validateCueSpec(withNote({ gain: 1.5 })).some((msg) => msg.includes('增益')));
  assert.ok(validateCueSpec(withNote({ attackMs: 1 })).some((msg) => msg.includes('起音')));
  assert.ok(validateCueSpec(withNote({ releaseMs: 300 })).some((msg) => msg.includes('释音')));
  assert.ok(validateCueSpec(withNote({ startMs: 280, durMs: 100 })).some((msg) => msg.includes('超出总时长')));
  assert.ok(validateCueSpec(withNote({ wave: 'noise' as never })).some((msg) => msg.includes('波形')));
  assert.ok(validateCueSpec({ ...base, totalMs: 30 }).some((msg) => msg.includes('总时长')));
  assert.ok(validateCueSpec({ ...base, priority: 4 as never }).some((msg) => msg.includes('优先级')));
  assert.ok(validateCueSpec({ ...base, throttleMs: 10 }).some((msg) => msg.includes('节流')));
  assert.ok(validateCueSpec({ ...base, jitterSemitones: 3 }).some((msg) => msg.includes('随机幅度')));
  assert.ok(validateCueSpec({ ...base, category: 'other' as never }).some((msg) => msg.includes('分类')));
  assert.ok(validateCueSpec({ ...base, notes: [], noise: undefined }).some((msg) => msg.includes('至少需要')));
  assert.ok(validateCueSpec({ ...base, filter: { type: 'lowpass', freq: 5 } }).some((msg) => msg.includes('滤波频率')));
  assert.ok(validateCueSpec({ ...base, noise: { durMs: 10, gain: 2, filterFreq: 5 } }).length >= 3);
});
