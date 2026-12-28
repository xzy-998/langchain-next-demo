/**
 * 合成音效预设表：21 条交互音效的波形、音序、包络与优先级参数。
 * 纯数据模块，运行时 AudioEngine 与编辑器音效面板共用；项目 JSON 只保存 sound.cues 覆盖项，
 * 不重复整张参数表。全部音色由 Web Audio 振荡器与噪声实时合成，不引用外部音频文件。
 */

import type { SfxCueId } from './types';

export type SfxWave = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface SfxNote {
  wave: SfxWave;
  /** 频率（Hz），40..4000 */
  freq: number;
  /** 滑音终点频率（Hz，≥ 40）；缺省表示不滑音 */
  freqEnd?: number;
  /** 相对 cue 起点的开始时间（毫秒） */
  startMs: number;
  /** 持续时长（毫秒），30..600 */
  durMs: number;
  /** 单音峰值增益 0..1（总和后总线再压缩） */
  gain: number;
  /** 起音时间（毫秒），3..15 */
  attackMs: number;
  /** 释音时间（毫秒），40..200 */
  releaseMs: number;
}

export interface SfxCueSpec {
  id: SfxCueId;
  label: string;
  category: 'answer' | 'combo' | 'reward' | 'ui' | 'transition' | 'timer' | 'guide';
  notes: SfxNote[];
  /** 总时长（毫秒），60..900 */
  totalMs: number;
  /** 总线前系数 0..1 */
  gain: number;
  /** 3 最高；复音满员时偷最低优先级中最旧的 */
  priority: 1 | 2 | 3;
  /** 同 cue 最小间隔（毫秒，≥ 40） */
  throttleMs: number;
  /** ±半音随机幅度 0..2，防听习惯化 */
  jitterSemitones: number;
  filter?: { type: 'lowpass' | 'highpass'; freq: number; q?: number };
  noise?: { durMs: number; gain: number; filterFreq: number };
  /** 连击类 cue 的音阶随连击档上升（由 note.freq 表直接体现） */
  ascending?: boolean;
}

export const SFX_CUE_IDS: SfxCueId[] = [
  'correct',
  'wrong',
  'combo3',
  'combo6',
  'combo9',
  'levelUp',
  'star',
  'badge',
  'reveal',
  'hint',
  'click',
  'transition',
  'chapter',
  'timerTick',
  'timerEnd',
  'guide',
  'resultsOpen',
  'countdown',
  'skip',
  'complete',
  'unlock',
];

const SFX_WAVES: SfxWave[] = ['sine', 'triangle', 'square', 'sawtooth'];
const SFX_CATS: SfxCueSpec['category'][] = ['answer', 'combo', 'reward', 'ui', 'transition', 'timer', 'guide'];
type SfxNoteRow = [number, number, number, number, number, number, number, number?];
type SfxRow = [SfxCueId, string, number, SfxNoteRow[], number, number, 1 | 2 | 3, number, number, Partial<SfxCueSpec>?];

/** 把紧凑元组还原为音效参数对象（波形 / 分类索引与默认起音释音在解码时补齐） */
function decodeCue(row: SfxRow): SfxCueSpec {
  const [id, label, category, notes, totalMs, gain, priority, throttleMs, jitterSemitones, extra] = row;
  const spec: SfxCueSpec = {
    id,
    label,
    category: SFX_CATS[category],
    notes: notes.map((n) => {
      const item: SfxNote = {
        wave: SFX_WAVES[n[0]],
        freq: n[1],
        startMs: n[2],
        durMs: n[3],
        gain: n[4],
        attackMs: n[5] || 6,
        releaseMs: n[6] || 90,
      };
      if (n[7] !== undefined) item.freqEnd = n[7];
      return item;
    }),
    totalMs,
    gain,
    priority,
    throttleMs,
    jitterSemitones,
  };
  if (extra) Object.assign(spec, extra);
  return spec;
}

export const SFX_CUE_SPECS: Record<SfxCueId, SfxCueSpec> = Object.fromEntries(
  (
    [
  ["correct", "答对", 0, [[1,523.25,0,110,0.26,0,80],[1,783.99,180,120,0.24,0,0]], 300, 1, 2, 40, 1],
  ["wrong", "答错", 0, [[1,392,0,130,0.2,0,0],[1,329.63,140,150,0.18,0,0]], 300, 1, 2, 40, 0, {"filter":{"type":"lowpass","freq":1100,"q":0.7}}],
  ["combo3", "三连击", 1, [[1,659.25,0,90,0.25,0,0],[1,783.99,90,90,0.25,0,0],[1,987.77,180,90,0.25,0,0]], 290, 1, 2, 40, 0, {"ascending":true}],
  ["combo6", "六连击", 1, [[1,659.25,0,90,0.25,0,0],[1,783.99,85,90,0.25,0,0],[1,987.77,170,90,0.25,0,0],[1,1174.66,255,90,0.25,0,0]], 480, 1, 2, 40, 0, {"ascending":true}],
  ["combo9", "九连击", 1, [[1,659.25,0,90,0.24,5,80],[1,783.99,70,90,0.24,5,80],[1,987.77,140,90,0.24,5,80],[1,1174.66,210,90,0.24,5,80],[1,1318.51,280,90,0.24,5,80]], 620, 1, 3, 40, 0, {"noise":{"durMs":180,"gain":0.08,"filterFreq":3200},"ascending":true}],
  ["levelUp", "升级", 2, [[0,523.25,0,100,0.22,0,0],[0,659.25,100,100,0.22,0,0],[0,783.99,200,100,0.22,0,0],[0,1046.5,300,160,0.24,0,0]], 700, 1, 3, 40, 0, {"noise":{"durMs":200,"gain":0.06,"filterFreq":5000}}],
  ["star", "星级", 2, [[0,1046.5,0,120,0.24,0,0],[0,1567.98,80,160,0.16,0,0]], 380, 1, 2, 40, 0],
  ["badge", "徽章", 2, [[1,783.99,0,90,0.25,0,0],[1,987.77,90,90,0.25,0,0],[1,1318.51,180,90,0.25,0,0]], 520, 1, 3, 40, 0, {"noise":{"durMs":200,"gain":0.07,"filterFreq":4200}}],
  ["reveal", "揭示答案", 0, [[0,640,0,220,0.12,10,120,240]], 260, 1, 2, 40, 0, {"filter":{"type":"lowpass","freq":1400,"q":0.6},"noise":{"durMs":220,"gain":0.12,"filterFreq":800}}],
  ["hint", "提示", 0, [[0,440,0,100,0.16,0,0],[0,554.37,100,110,0.14,0,0]], 230, 1, 1, 40, 0],
  ["click", "点击", 3, [[1,660,0,50,0.14,3,40]], 60, 1, 1, 40, 2],
  ["transition", "翻页", 4, [[1,330,0,140,0.07,10,100,440]], 180, 1, 1, 40, 0, {"noise":{"durMs":160,"gain":0.1,"filterFreq":900}}],
  ["chapter", "章节过场", 4, [[1,392,0,120,0.2,0,0],[1,523.25,120,180,0.22,0,0]], 480, 1, 2, 40, 0, {"noise":{"durMs":260,"gain":0.06,"filterFreq":1200}}],
  ["timerTick", "倒计时滴答", 5, [[2,1000,0,30,0.06,3,40]], 60, 1, 1, 40, 0],
  ["timerEnd", "计时结束", 5, [[1,659.25,0,90,0.18,0,0],[1,440,90,90,0.18,0,0],[1,329.63,180,120,0.16,0,0]], 320, 1, 2, 40, 0],
  ["guide", "引导气泡", 6, [[0,220,0,60,0.14,0,60],[0,329.63,60,70,0.12,0,60]], 140, 1, 1, 40, 0],
  ["resultsOpen", "结算开场", 2, [[0,523.25,0,110,0.24,0,0],[0,659.25,110,110,0.24,0,0],[0,783.99,220,110,0.24,0,0],[0,1046.5,330,110,0.24,0,0]], 520, 1, 3, 40, 0],
  ["countdown", "准备拍点", 5, [[2,660,0,60,0.12,4,50]], 70, 1, 1, 40, 0],
  ["skip", "跳过", 3, [[1,440,0,60,0.1,0,50],[1,329.63,60,70,0.08,0,60]], 140, 1, 1, 40, 0],
  ["complete", "整课完成", 2, [[0,783.99,0,120,0.24,0,0],[0,987.77,120,120,0.24,0,0],[0,1174.66,240,120,0.24,0,0]], 480, 1, 3, 40, 0, {"noise":{"durMs":200,"gain":0.06,"filterFreq":4200}}],
  ["unlock", "路径解锁", 2, [[1,523.25,0,90,0.18,0,0],[1,659.25,90,110,0.18,0,0]], 220, 1, 2, 40, 0],
    ] as SfxRow[]
  ).map((row) => [row[0], decodeCue(row)]),
) as Record<SfxCueId, SfxCueSpec>;


export type SfxThemeName = 'standard' | 'soft' | 'playful' | 'calm';

/** 主题覆盖：只保存与 standard 不同的字段（gain 系数、滤波、随机度），按主题映射到 game.theme.preset */
export const SFX_THEMES: Record<
  SfxThemeName,
  Partial<Record<SfxCueId, Partial<Pick<SfxCueSpec, 'gain' | 'filter' | 'jitterSemitones'>>>>
> = {
  standard: {},
  soft: {
    correct: { gain: 0.8, jitterSemitones: 0 },
    wrong: { gain: 0.8 },
    combo3: { gain: 0.8 },
    combo6: { gain: 0.8 },
    combo9: { gain: 0.85 },
    levelUp: { gain: 0.8 },
    click: { gain: 0.7, jitterSemitones: 0 },
    transition: { gain: 0.8 },
    timerTick: { gain: 0.7 },
    star: { gain: 0.8 },
  },
  playful: {
    correct: { gain: 1, jitterSemitones: 2 },
    combo3: { gain: 1, jitterSemitones: 1 },
    combo6: { gain: 1, jitterSemitones: 1 },
    click: { gain: 0.9, jitterSemitones: 2 },
    star: { gain: 1, jitterSemitones: 1 },
    badge: { gain: 1 },
  },
  calm: {
    correct: { gain: 0.7, jitterSemitones: 0 },
    wrong: { gain: 0.7 },
    combo3: { gain: 0.7 },
    combo6: { gain: 0.7 },
    combo9: { gain: 0.75 },
    levelUp: { gain: 0.75 },
    badge: { gain: 0.75 },
    click: { gain: 0.6, jitterSemitones: 0 },
    timerTick: { gain: 0.6 },
    guide: { gain: 0.8 },
  },
};

const WAVES: SfxWave[] = ['sine', 'triangle', 'square', 'sawtooth'];
const CATEGORIES: SfxCueSpec['category'][] = ['answer', 'combo', 'reward', 'ui', 'transition', 'timer', 'guide'];

/** 校验单条音效参数是否满足取值范围与时长约束；返回违规项中文说明，空数组 = 合法 */
export function validateCueSpec(spec: SfxCueSpec): string[] {
  const errors: string[] = [];
  if (!SFX_CUE_IDS.includes(spec.id)) errors.push(`未知的音效编号 ${String(spec.id)}`);
  if (!CATEGORIES.includes(spec.category)) errors.push(`分类不合法：${String(spec.category)}`);
  if (!(spec.totalMs >= 60 && spec.totalMs <= 900)) errors.push(`总时长 ${spec.totalMs}ms 超出 60..900ms`);
  if (!(spec.gain >= 0 && spec.gain <= 1)) errors.push(`总增益 ${spec.gain} 超出 0..1`);
  if (spec.priority !== 1 && spec.priority !== 2 && spec.priority !== 3) errors.push(`优先级 ${spec.priority} 必须为 1..3`);
  if (!(spec.throttleMs >= 40)) errors.push(`节流 ${spec.throttleMs}ms 小于下限 40ms`);
  if (!(spec.jitterSemitones >= 0 && spec.jitterSemitones <= 2)) errors.push(`随机幅度 ${spec.jitterSemitones} 超出 0..2`);
  if (spec.notes.length === 0 && !spec.noise) errors.push('至少需要一个音符或噪声层');
  if (spec.notes.length > 16) errors.push(`音符数量 ${spec.notes.length} 超过上限 16`);
  spec.notes.forEach((item, index) => {
    const tag = `音符 ${index + 1}`;
    if (!WAVES.includes(item.wave)) errors.push(`${tag}波形不合法：${String(item.wave)}`);
    if (!(item.freq >= 40 && item.freq <= 4000)) errors.push(`${tag}频率 ${item.freq}Hz 超出 40..4000Hz`);
    if (item.freqEnd !== undefined && !(item.freqEnd >= 40 && item.freqEnd <= 4000)) {
      errors.push(`${tag}滑音终点 ${item.freqEnd}Hz 超出 40..4000Hz`);
    }
    if (!(item.startMs >= 0)) errors.push(`${tag}开始时间不能为负`);
    if (!(item.durMs >= 30 && item.durMs <= 600)) errors.push(`${tag}时长 ${item.durMs}ms 超出 30..600ms`);
    if (!(item.gain >= 0 && item.gain <= 1)) errors.push(`${tag}增益 ${item.gain} 超出 0..1`);
    if (!(item.attackMs >= 3 && item.attackMs <= 15)) errors.push(`${tag}起音 ${item.attackMs}ms 超出 3..15ms`);
    if (!(item.releaseMs >= 40 && item.releaseMs <= 200)) errors.push(`${tag}释音 ${item.releaseMs}ms 超出 40..200ms`);
    if (item.startMs + item.durMs > spec.totalMs + 1) errors.push(`${tag}结束时间超出总时长 ${spec.totalMs}ms`);
  });
  if (spec.filter) {
    if (spec.filter.type !== 'lowpass' && spec.filter.type !== 'highpass') errors.push('滤波器类型不合法');
    if (!(spec.filter.freq >= 40 && spec.filter.freq <= 20000)) errors.push(`滤波频率 ${spec.filter.freq}Hz 超出范围`);
    if (spec.filter.q !== undefined && !(spec.filter.q > 0 && spec.filter.q <= 30)) errors.push(`滤波 Q 值 ${spec.filter.q} 超出范围`);
  }
  if (spec.noise) {
    if (!(spec.noise.durMs >= 30 && spec.noise.durMs <= 600)) errors.push(`噪声时长 ${spec.noise.durMs}ms 超出 30..600ms`);
    if (!(spec.noise.gain >= 0 && spec.noise.gain <= 1)) errors.push(`噪声增益 ${spec.noise.gain} 超出 0..1`);
    if (!(spec.noise.filterFreq >= 40 && spec.noise.filterFreq <= 20000)) errors.push(`噪声滤波 ${spec.noise.filterFreq}Hz 超出范围`);
  }
  return errors;
}
