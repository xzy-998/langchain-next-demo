/**
 * 模板专属音色方案：33 套内置模板各自拥有独立的调式、主音、波形替换、音色滤波与时长/增益参数，
 * 由 AudioEngine 在主题增益基础上叠加，使每套模板在保留统一交互语义（答对、答错、连击、翻页等）
 * 的同时拥有可辨识的听觉气质。全部音色仍由 21 条合成音效实时重调音合成，不引用任何外部音频文件。
 */

import { SFX_CUE_SPECS, type SfxCueSpec, type SfxNote, type SfxWave } from './sfxPresets';
import type { SfxCueId } from './types';

export type TemplateSfxScaleId =
  | 'major'
  | 'majorPentatonic'
  | 'minorPentatonic'
  | 'dorian'
  | 'phrygian'
  | 'phrygianDominant'
  | 'lydian'
  | 'mixolydian'
  | 'harmonicMinor'
  | 'wholeTone';

/** 调式音阶：相对主音的半音间隔 */
const SCALE_INTERVALS: Record<TemplateSfxScaleId, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  majorPentatonic: [0, 2, 4, 7, 9],
  minorPentatonic: [0, 3, 5, 7, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  wholeTone: [0, 2, 4, 6, 8, 10],
};

export interface TemplateSfxTone {
  type: 'lowpass' | 'highpass';
  freq: number;
  q?: number;
}

/** 单套模板的音色配置：只描述相对通用音效表的变换，不改写 21 条 cue 的基础语义 */
export interface TemplateSfxProfile {
  /** 音色名称（4–6 字，用于模板详情与设置面板展示） */
  label: string;
  /** 一句话听感说明 */
  summary: string;
  /** 主音音级：0 = C，1 = C♯/D♭ … 11 = B */
  tonic: number;
  /** 调式音阶 */
  scale: TemplateSfxScaleId;
  /** 八度移位（-1 / 0 / 1） */
  octave?: number;
  /** 额外半音移位（-12..12） */
  transpose?: number;
  /** 波形替换表：按原波形映射为新波形 */
  waveMap?: Partial<Record<SfxWave, SfxWave>>;
  /** 叠加在 cue 滤波之后的整体音色滤波 */
  tone?: TemplateSfxTone;
  /** 音符与噪声时值倍率（0.7..1.3） */
  durScale?: number;
  /** 音符与噪声增益倍率（0.7..1.2） */
  gainScale?: number;
  /** 随机抖动倍率（0..2） */
  jitterScale?: number;
}

/** 33 套内置模板的专属音色方案（键为模板 ID） */
export const TEMPLATE_SFX_PROFILES = {
  photosynthesis: {
    label: '林间露光',
    summary: 'D 宫五声、玻璃木琴音色，清亮通透，像阳光穿过叶片上的露珠。',
    tonic: 2,
    scale: 'majorPentatonic',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 5200, q: 0.6 },
    durScale: 0.96,
    gainScale: 0.95,
    jitterScale: 0.7,
  },
  flowpilot: {
    label: '星轨脉冲',
    summary: 'A 羽五声配合合成拨弦，利落干净，带出产品演示的科技节奏。',
    tonic: 9,
    scale: 'minorPentatonic',
    waveMap: { sine: 'triangle', triangle: 'square' },
    tone: { type: 'lowpass', freq: 2800, q: 0.7 },
    durScale: 0.9,
    gainScale: 0.96,
    jitterScale: 0.5,
  },
  'annual-review': {
    label: '金库钟声',
    summary: 'G 大调暖铜合成垫，低频温厚，适合年度复盘的沉稳基调。',
    tonic: 7,
    scale: 'major',
    waveMap: { triangle: 'sawtooth', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 1900, q: 0.7 },
    durScale: 1.08,
    gainScale: 0.9,
    jitterScale: 0.2,
  },
  pythagoras: {
    label: '算珠木琴',
    summary: 'E 多利亚搭配短促木琴，规整轻巧，像算珠依次落位。',
    tonic: 4,
    scale: 'dorian',
    waveMap: { sine: 'triangle' },
    tone: { type: 'lowpass', freq: 4200, q: 0.6 },
    durScale: 0.84,
    gainScale: 0.95,
    jitterScale: 0.4,
  },
  'poem-mountain-autumn': {
    label: '松风古琴',
    summary: 'D 羽五声低八度丝弦音，悠长留白，呼应山水诗的清幽意境。',
    tonic: 2,
    scale: 'minorPentatonic',
    octave: -1,
    waveMap: { triangle: 'sine', sine: 'sine', square: 'sine' },
    tone: { type: 'lowpass', freq: 2600, q: 0.6 },
    durScale: 1.2,
    gainScale: 0.85,
    jitterScale: 0.2,
  },
  'english-airport': {
    label: '登机清铃',
    summary: 'A 利底亚的明亮玻璃铃音，轻快清晰，像机场登机广播提示。',
    tonic: 9,
    scale: 'lydian',
    waveMap: { triangle: 'sine', square: 'triangle' },
    tone: { type: 'lowpass', freq: 6500, q: 0.6 },
    durScale: 0.92,
    gainScale: 0.96,
    jitterScale: 0.8,
  },
  'optics-lens': {
    label: '棱镜泛音',
    summary: 'B 羽五声的高频纯音，晶莹剔透，带来光线折射般的通透感。',
    tonic: 11,
    scale: 'minorPentatonic',
    waveMap: { triangle: 'sine', square: 'triangle' },
    tone: { type: 'lowpass', freq: 7000, q: 0.5 },
    durScale: 0.9,
    gainScale: 0.92,
    jitterScale: 0.4,
  },
  'silk-road': {
    label: '驼铃西风',
    summary: 'D 弗里吉亚属调式配低通簧音，苍茫悠远，有西域古道的异域色彩。',
    tonic: 2,
    scale: 'phrygianDominant',
    waveMap: { triangle: 'sawtooth', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 2300, q: 0.7 },
    durScale: 1.06,
    gainScale: 0.88,
    jitterScale: 0.5,
  },
  'water-cycle': {
    label: '清泉滴答',
    summary: 'G 宫五声的圆润水滴音，短促跳跃，像水珠沿屋檐滴落。',
    tonic: 7,
    scale: 'majorPentatonic',
    waveMap: { triangle: 'sine', square: 'triangle' },
    tone: { type: 'lowpass', freq: 6200, q: 0.6 },
    durScale: 0.86,
    gainScale: 0.96,
    jitterScale: 1.2,
  },
  'delivery-sop': {
    label: '扫描滴答',
    summary: 'A 混合利底亚的短促方波，干脆利落，像仓储扫描枪的确认声。',
    tonic: 9,
    scale: 'mixolydian',
    waveMap: { sine: 'square', square: 'triangle' },
    tone: { type: 'lowpass', freq: 3400, q: 0.7 },
    durScale: 0.82,
    gainScale: 0.92,
    jitterScale: 0.3,
  },
  'pulse-3-dashboard': {
    label: '数据脉冲',
    summary: 'C 和声小调配低通合成锯齿，冷静克制，贴合数据大屏的电子质感。',
    tonic: 0,
    scale: 'harmonicMinor',
    waveMap: { triangle: 'square', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 2400, q: 0.7 },
    durScale: 0.88,
    gainScale: 0.92,
    jitterScale: 0.2,
  },
  'tea-consumer-insight': {
    label: '白瓷茶盏',
    summary: 'E 宫五声的温润瓷音，舒展清雅，如茶盏轻碰的余韵。',
    tonic: 4,
    scale: 'majorPentatonic',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 5600, q: 0.6 },
    durScale: 1.1,
    gainScale: 0.9,
    jitterScale: 0.5,
  },
  'chemistry-neutralization': {
    label: '试管气泡',
    summary: 'G 羽五声的轻泡颤音，灵动俏皮，像试剂在试管里冒泡。',
    tonic: 7,
    scale: 'minorPentatonic',
    waveMap: { sine: 'triangle', triangle: 'sine' },
    tone: { type: 'lowpass', freq: 3600, q: 0.7 },
    durScale: 0.9,
    gainScale: 0.94,
    jitterScale: 0.9,
  },
  'fraction-intro': {
    label: '糖果木琴',
    summary: 'C 宫五声明亮木琴短音，童趣轻快，像分糖时的清脆节拍。',
    tonic: 0,
    scale: 'majorPentatonic',
    waveMap: { sine: 'triangle', square: 'triangle' },
    tone: { type: 'lowpass', freq: 5200, q: 0.6 },
    durScale: 0.82,
    gainScale: 0.98,
    jitterScale: 1.2,
  },
  'fire-safety': {
    label: '火警低鸣',
    summary: 'D 弗里吉亚配紧迫方波，短促有力，提醒保持警觉与果断。',
    tonic: 2,
    scale: 'phrygian',
    waveMap: { triangle: 'square', sine: 'square' },
    tone: { type: 'lowpass', freq: 2600, q: 0.8 },
    durScale: 0.78,
    gainScale: 1,
    jitterScale: 0,
  },
  'flowpilot-quickstart': {
    label: '轻快启动',
    summary: 'F 宫五声的弹跳合成音，轻巧向上，像新手指引里的每一步勾选。',
    tonic: 5,
    scale: 'majorPentatonic',
    waveMap: { sine: 'square', square: 'triangle' },
    tone: { type: 'lowpass', freq: 3600, q: 0.7 },
    durScale: 0.86,
    gainScale: 0.94,
    jitterScale: 0.6,
  },
  'seed-pitch': {
    label: '舞台铜管',
    summary: 'B♭ 混合利底亚的铜管亮音，自信饱满，适合路演舞台的宣言感。',
    tonic: 10,
    scale: 'mixolydian',
    waveMap: { triangle: 'sawtooth', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 2000, q: 0.7 },
    durScale: 0.94,
    gainScale: 0.98,
    jitterScale: 0.3,
  },
  'python-basics': {
    label: '像素复古',
    summary: 'C 大调方波芯片音，像素怀旧，像早期编程学习机里的提示音。',
    tonic: 0,
    scale: 'major',
    waveMap: { sine: 'square', triangle: 'square' },
    tone: { type: 'lowpass', freq: 3800, q: 0.7 },
    durScale: 0.88,
    gainScale: 0.86,
    jitterScale: 0.2,
  },
  'editor-onboarding': {
    label: '积木按键',
    summary: 'A 多利亚的清澈按键音，节奏轻巧，贴合拖拽搭建的操作反馈。',
    tonic: 9,
    scale: 'dorian',
    waveMap: { sine: 'square', square: 'triangle' },
    tone: { type: 'lowpass', freq: 4200, q: 0.7 },
    durScale: 0.84,
    gainScale: 0.9,
    jitterScale: 0.7,
  },
  'component-gallery': {
    label: '展馆风铃',
    summary: 'B 宫五声的金属风铃，空灵通透，像组件展厅里轻轻摇曳的展品铃。',
    tonic: 11,
    scale: 'majorPentatonic',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 6000, q: 0.6 },
    durScale: 1,
    gainScale: 0.92,
    jitterScale: 0.8,
  },
  'quarterly-review': {
    label: '低音大提琴',
    summary: 'F 大调低八度弦乐，厚重沉稳，适合季度复盘的正式场合。',
    tonic: 5,
    scale: 'major',
    octave: -1,
    waveMap: { triangle: 'sawtooth', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 1500, q: 0.7 },
    durScale: 1.12,
    gainScale: 0.88,
    jitterScale: 0.2,
  },
  'ev-charging-research': {
    label: '电流微光',
    summary: 'A 全音音阶的悬浮合成音，未来感十足，呼应新能源与电流主题。',
    tonic: 9,
    scale: 'wholeTone',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 4600, q: 0.6 },
    durScale: 1.02,
    gainScale: 0.88,
    jitterScale: 0.3,
  },
  'investment-promotion': {
    label: '金钟奠基',
    summary: 'E♭ 大调的暖金铜钟音，庄重远达，像重大项目落地时的钟声。',
    tonic: 3,
    scale: 'major',
    waveMap: { triangle: 'sawtooth', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 2100, q: 0.7 },
    durScale: 1.04,
    gainScale: 0.94,
    jitterScale: 0.2,
  },
  'javascript-dom': {
    label: '极客电子',
    summary: 'D 混合利底亚的清脆方波，代码律动感强，像终端里的节拍反馈。',
    tonic: 2,
    scale: 'mixolydian',
    waveMap: { triangle: 'square', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 3000, q: 0.7 },
    durScale: 0.86,
    gainScale: 0.88,
    jitterScale: 0.3,
  },
  'sql-queries': {
    label: '查询终端',
    summary: 'B 多利亚的静谧拨弦音，秩序井然，像查询成功后的轻声确认。',
    tonic: 11,
    scale: 'dorian',
    waveMap: { square: 'triangle', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 2600, q: 0.7 },
    durScale: 0.9,
    gainScale: 0.86,
    jitterScale: 0.1,
  },
  'sorting-algorithms': {
    label: '木琴序列',
    summary: 'E 混合利底亚的弹性木琴，短音逐跳，像排序时依次比较交换。',
    tonic: 4,
    scale: 'mixolydian',
    waveMap: { sine: 'triangle' },
    tone: { type: 'lowpass', freq: 5200, q: 0.6 },
    durScale: 0.78,
    gainScale: 0.98,
    jitterScale: 0.6,
  },
  'live-commerce': {
    label: '抢购叮咚',
    summary: 'B♭ 宫五声的弹响门铃，热闹促动，制造直播间上新的抢购氛围。',
    tonic: 10,
    scale: 'majorPentatonic',
    waveMap: { triangle: 'square', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 3600, q: 0.7 },
    durScale: 0.8,
    gainScale: 0.96,
    jitterScale: 1,
  },
  'ecommerce-service': {
    label: '客服叮铃',
    summary: 'B 混合利底亚的柔亮铃音，亲切清晰，像客服工单的及时回应。',
    tonic: 11,
    scale: 'mixolydian',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 5400, q: 0.6 },
    durScale: 0.98,
    gainScale: 0.9,
    jitterScale: 0.5,
  },
  'first-aid-cpr': {
    label: '生命节拍',
    summary: 'E 羽五声的稳定纯音，清晰不慌，像按压节拍器一样可靠。',
    tonic: 4,
    scale: 'minorPentatonic',
    waveMap: { triangle: 'sine', square: 'triangle' },
    tone: { type: 'lowpass', freq: 2400, q: 0.6 },
    durScale: 1.02,
    gainScale: 0.9,
    jitterScale: 0,
  },
  'financial-statements': {
    label: '算盘金声',
    summary: 'D 多利亚的木质短音，严谨清脆，像算盘珠子拨动与印章落定。',
    tonic: 2,
    scale: 'dorian',
    waveMap: { sine: 'triangle' },
    tone: { type: 'lowpass', freq: 3200, q: 0.6 },
    durScale: 0.86,
    gainScale: 0.92,
    jitterScale: 0.3,
  },
  'contract-review': {
    label: '印章纸页',
    summary: 'C 羽五声的柔和低通音，审慎克制，像翻动合同与盖章的闷响。',
    tonic: 0,
    scale: 'minorPentatonic',
    waveMap: { triangle: 'sine', square: 'sine' },
    tone: { type: 'lowpass', freq: 3000, q: 0.6 },
    durScale: 1.04,
    gainScale: 0.85,
    jitterScale: 0.2,
  },
  'lean-manufacturing': {
    label: '节拍扳手',
    summary: 'G 多利亚的利落敲击音，干脆有节奏，像产线节拍器的稳定律动。',
    tonic: 7,
    scale: 'dorian',
    waveMap: { sine: 'square', square: 'triangle' },
    tone: { type: 'lowpass', freq: 3200, q: 0.7 },
    durScale: 0.82,
    gainScale: 0.9,
    jitterScale: 0.2,
  },
  'tour-guide': {
    label: '远山铜铃',
    summary: 'G 利底亚的高远铃音，开阔悠扬，像旅途远处传来的铜铃声。',
    tonic: 7,
    scale: 'lydian',
    waveMap: { triangle: 'sine', sine: 'triangle' },
    tone: { type: 'lowpass', freq: 6200, q: 0.6 },
    durScale: 1.08,
    gainScale: 0.9,
    jitterScale: 0.5,
  },
} satisfies Record<string, TemplateSfxProfile>;

export type TemplateSfxPresetId = keyof typeof TEMPLATE_SFX_PROFILES;

/** 全部模板音色 ID（与内置模板一一对应） */
export const TEMPLATE_SFX_PRESET_IDS = Object.keys(TEMPLATE_SFX_PROFILES) as TemplateSfxPresetId[];

/** 判断字符串是否为已登记的模板音色 ID */
export function isTemplateSfxPresetId(value: unknown): value is TemplateSfxPresetId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(TEMPLATE_SFX_PROFILES, value);
}

/** 按 ID 取模板音色配置；未知 ID 返回 null */
export function getTemplateSfxProfile(id: string | null | undefined): TemplateSfxProfile | null {
  if (!isTemplateSfxPresetId(id)) return null;
  return TEMPLATE_SFX_PROFILES[id];
}

/** 设置面板用的音色选项列表（保持内置模板顺序） */
export function templateSfxOptions(): { value: TemplateSfxPresetId; label: string; summary: string }[] {
  return TEMPLATE_SFX_PRESET_IDS.map((id) => {
    const profile = TEMPLATE_SFX_PROFILES[id];
    return { value: id, label: profile.label, summary: profile.summary };
  });
}

const C4_FREQ = 261.6255653005986;
const cueCache = new Map<string, SfxCueSpec>();

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** 把频率按模板调式量化到最近的音级，再叠加八度与半音移位 */
function retuneFreq(freq: number, profile: TemplateSfxProfile): number {
  const semis = 12 * Math.log2(freq / C4_FREQ);
  const rounded = Math.round(semis);
  const pitchClass = ((rounded % 12) + 12) % 12;
  let bestDelta = 0;
  let bestDist = Infinity;
  for (const interval of SCALE_INTERVALS[profile.scale]) {
    const target = (((profile.tonic + interval) % 12) + 12) % 12;
    let delta = target - pitchClass;
    if (delta > 6) delta -= 12;
    if (delta < -6) delta += 12;
    const dist = Math.abs(delta);
    if (dist < bestDist || (dist === bestDist && delta < bestDelta)) {
      bestDist = dist;
      bestDelta = delta;
    }
  }
  const shifted = rounded + bestDelta + (profile.octave ?? 0) * 12 + (profile.transpose ?? 0);
  return round2(clampNum(C4_FREQ * Math.pow(2, shifted / 12), 40, 4000));
}

/** 把通用 cue 参数按模板音色配置重调音、换波形并缩放时值/增益（结果经缓存复用） */
export function transformTemplateSfxCue(base: SfxCueSpec, profile: TemplateSfxProfile): SfxCueSpec {
  const durScale = profile.durScale ?? 1;
  const gainScale = profile.gainScale ?? 1;
  const jitterScale = profile.jitterScale ?? 1;
  let maxEnd = 0;
  const notes: SfxNote[] = base.notes.map((note) => {
    const next: SfxNote = {
      wave: profile.waveMap?.[note.wave] ?? note.wave,
      freq: retuneFreq(note.freq, profile),
      startMs: note.startMs,
      durMs: clampNum(Math.round(note.durMs * durScale), 30, 600),
      gain: round3(clampNum(note.gain * gainScale, 0, 1)),
      attackMs: note.attackMs,
      releaseMs: note.releaseMs,
    };
    if (note.freqEnd !== undefined) next.freqEnd = retuneFreq(note.freqEnd, profile);
    maxEnd = Math.max(maxEnd, next.startMs + next.durMs);
    return next;
  });
  const noise = base.noise
    ? {
        durMs: clampNum(Math.round(base.noise.durMs * durScale), 30, 600),
        gain: round3(clampNum(base.noise.gain * gainScale, 0, 1)),
        filterFreq: base.noise.filterFreq,
      }
    : undefined;
  if (noise) maxEnd = Math.max(maxEnd, noise.durMs);
  const totalMs = clampNum(Math.round(Math.max(base.totalMs * durScale, maxEnd)), 60, 900);
  const spec: SfxCueSpec = {
    ...base,
    notes,
    totalMs,
    jitterSemitones: round2(clampNum(base.jitterSemitones * jitterScale, 0, 2)),
  };
  if (noise) spec.noise = noise;
  else delete spec.noise;
  return spec;
}

/** 取指定模板音色下的某条 cue 参数；未登记的模板音色返回通用基线参数 */
export function getTemplateSfxCueSpec(presetId: string | null | undefined, cue: SfxCueId): SfxCueSpec {
  const profile = getTemplateSfxProfile(presetId);
  if (!profile) return SFX_CUE_SPECS[cue];
  const key = `${presetId}:${cue}`;
  const cached = cueCache.get(key);
  if (cached) return cached;
  const transformed = transformTemplateSfxCue(SFX_CUE_SPECS[cue], profile);
  cueCache.set(key, transformed);
  return transformed;
}
