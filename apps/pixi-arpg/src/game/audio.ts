import type { ModeRules, ThemeConfig } from './types.ts';
import { THEME_PRESETS } from './themes.ts';
import { isRuleGroupActive } from './rule-meta.ts';

export type SfxName =
  | 'swing'
  | 'hit'
  | 'crit'
  | 'enemyDie'
  | 'playerHurt'
  | 'dash'
  | 'skillQ'
  | 'skillE'
  | 'wave'
  | 'pickup'
  | 'gold'
  | 'rare'
  | 'levelup'
  | 'boon'
  | 'heal'
  | 'bossRoar'
  | 'slam'
  | 'shoot'
  | 'explode'
  | 'portal'
  | 'click'
  | 'select'
  | 'bossDie'
  | 'victory'
  | 'gameover';

// 将音量值限制在 0 到 1 之间。
function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

// 高频音效的最小触发间隔（毫秒），避免群怪命中或金币连续拾取时同帧叠加爆音。
const SFX_MIN_INTERVAL: Partial<Record<SfxName, number>> = {
  hit: 35,
  crit: 45,
  enemyDie: 70,
  gold: 45,
  pickup: 60,
  portal: 120,
  shoot: 80,
  swing: 60,
  explode: 90,
  slam: 90,
  click: 25,
  select: 25,
};

// 80ms 窗口内允许触发的音效总数上限。
const SFX_BURST_LIMIT = 8;

// 音乐场景：标题 / 战斗 / 首领 / 胜利 / 失败，各自使用不同的配器层。
export type MusicScene = 'title' | 'battle' | 'boss' | 'victory' | 'defeat';

/** 单模板音效音色：通过波形、整体音高与噪声比例区分各模板的打击与提示质感。 */
export interface SfxPalette {
  /** 音高整体倍率，偏高更清脆、偏低更厚重。 */
  pitch: number;
  /** 柔和音色（提示、旋律、拾取）。 */
  soft: OscillatorType;
  /** 明亮音色（暴击、稀有、金币）。 */
  bright: OscillatorType;
  /** 低频音色（受击、重击、首领）。 */
  low: OscillatorType;
  /** 音调增益倍率。 */
  tone: number;
  /** 噪声增益倍率。 */
  noise: number;
  /** 噪声滤波频率倍率。 */
  brightness: number;
}

/** 旋律主奏风格：决定音符时值、音量、低通滤波与八度。 */
export type LeadStyle =
  | 'bell'
  | 'pluck'
  | 'flute'
  | 'glass'
  | 'marimba'
  | 'brass'
  | 'string'
  | 'organ'
  | 'pulse'
  | 'musicbox'
  | 'jazz'
  | 'koto';

/** 鼓组风格：每个模板拥有独立的节奏型。 */
export type DrumStyle = 'soft' | 'tick' | 'pulse' | 'march' | 'heart' | 'taiko' | 'shaker' | 'clave' | 'snare' | 'none';

// 音乐模板配置：根音、音阶、速度、配器、旋律模进与该模板专属音效音色。
export interface MusicProfile {
  id: string;
  name: string;
  root: number;
  scale: number[];
  bpm: number;
  lead: OscillatorType;
  bass: OscillatorType;
  pad: OscillatorType;
  leadStyle: LeadStyle;
  drums: DrumStyle;
  /** 十六分音符主旋律模进，音阶级数，-1 表示休止。 */
  motif: number[];
  /** 十六分音符低音步进，-1 表示休止。 */
  bassSteps: number[];
  /** 标题页稀疏钟音模进。 */
  titleMotif: number[];
  /** 摇摆延迟比例（0 为直拍）。 */
  swing: number;
  sfx: SfxPalette;
}

const DEFAULT_SFX: SfxPalette = {
  pitch: 1,
  soft: 'triangle',
  bright: 'sine',
  low: 'triangle',
  tone: 0.9,
  noise: 0.9,
  brightness: 1,
};

type MusicProfileInit = Pick<MusicProfile, 'id' | 'name' | 'root' | 'scale' | 'bpm'> & Partial<MusicProfile>;

// 以统一默认配器补全模板音乐配置，减少重复字段并保证每个模板字段完整。
function defineProfile(init: MusicProfileInit): MusicProfile {
  return {
    lead: 'triangle',
    bass: 'sine',
    pad: 'sine',
    leadStyle: 'pluck',
    drums: 'soft',
    motif: [0, -1, 2, 4, -1, 5, 4, -1, 2, -1, 4, 5, 7, -1, 5, 4],
    bassSteps: [0, -1, -1, -1, 4, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    titleMotif: [0, 2, 4, 2],
    swing: 0,
    sfx: { ...DEFAULT_SFX },
    ...init,
  };
}

// 每个内置模板独立的配乐调式、速度、乐器、节奏型与音效音色。
export const TEMPLATE_AUDIO_PROFILES: Record<string, MusicProfile> = {
  standard: defineProfile({
    id: 'standard',
    name: '余烬远征 · 暖木鲁特',
    root: 110,
    scale: [0, 2, 3, 5, 7, 8, 10],
    bpm: 92,
    lead: 'triangle',
    bass: 'sine',
    pad: 'sine',
    leadStyle: 'marimba',
    drums: 'soft',
    motif: [0, -1, 2, 4, -1, 5, 4, -1, 2, -1, 4, 5, 7, -1, 5, 4],
    bassSteps: [0, -1, -1, -1, 4, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    titleMotif: [0, 2, 4, 2],
    sfx: { pitch: 1, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.9, noise: 0.9, brightness: 1 },
  }),
  endless: defineProfile({
    id: 'endless',
    name: '无尽回廊 · 循环钟铃',
    root: 98,
    scale: [0, 2, 3, 5, 7, 9, 10],
    bpm: 104,
    lead: 'sine',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'bell',
    drums: 'tick',
    motif: [0, -1, 4, -1, 2, -1, 5, -1, 4, -1, 7, -1, 5, -1, 2, -1],
    bassSteps: [0, -1, -1, -1, -1, -1, 0, -1, 0, -1, -1, -1, -1, -1, 4, -1],
    titleMotif: [0, 4, 2, 5],
    sfx: { pitch: 1.06, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.65, brightness: 1.2 },
  }),
  horde: defineProfile({
    id: 'horde',
    name: '千军割草 · 疾风古筝',
    root: 98,
    scale: [0, 3, 5, 7, 10],
    bpm: 138,
    lead: 'triangle',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'koto',
    drums: 'taiko',
    motif: [0, 2, 0, 4, 2, 5, 4, 2, 0, 2, 0, 4, 5, 7, 5, 4],
    bassSteps: [0, -1, 0, -1, 4, -1, 0, -1, 0, -1, 0, -1, 5, -1, 4, -1],
    titleMotif: [0, 2, 4, 2],
    sfx: { pitch: 1.1, soft: 'triangle', bright: 'triangle', low: 'sine', tone: 0.9, noise: 1, brightness: 1.1 },
  }),
  bossrush: defineProfile({
    id: 'bossrush',
    name: '首领连战 · 熔铜战号',
    root: 92.5,
    scale: [0, 1, 3, 5, 7, 8, 10],
    bpm: 108,
    lead: 'sawtooth',
    bass: 'triangle',
    pad: 'sawtooth',
    leadStyle: 'brass',
    drums: 'taiko',
    motif: [0, -1, -1, 1, 0, -1, 3, -1, 5, -1, 3, 1, 0, -1, -1, -1],
    bassSteps: [0, -1, 0, -1, -1, -1, 0, -1, 0, -1, 0, -1, -1, -1, 1, -1],
    titleMotif: [0, 1, 3, 1],
    sfx: { pitch: 0.82, soft: 'triangle', bright: 'sine', low: 'sawtooth', tone: 0.95, noise: 1.15, brightness: 0.8 },
  }),
  defense: defineProfile({
    id: 'defense',
    name: '核心守卫 · 木石工坊',
    root: 104,
    scale: [0, 2, 4, 5, 7, 9, 10],
    bpm: 90,
    lead: 'triangle',
    bass: 'sine',
    pad: 'sine',
    leadStyle: 'marimba',
    drums: 'clave',
    motif: [0, -1, 2, -1, 4, -1, 5, -1, 4, -1, 2, -1, 0, -1, 2, -1],
    bassSteps: [0, -1, -1, -1, 4, -1, -1, -1, 5, -1, -1, -1, 4, -1, -1, -1],
    titleMotif: [0, 4, 2, 4],
    sfx: { pitch: 0.9, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.95, noise: 1.05, brightness: 0.9 },
  }),
  survival: defineProfile({
    id: 'survival',
    name: '绝境求生 · 永夜脉冲',
    root: 123.5,
    scale: [0, 2, 3, 5, 7, 8, 10],
    bpm: 126,
    lead: 'triangle',
    bass: 'sine',
    pad: 'triangle',
    leadStyle: 'pulse',
    drums: 'heart',
    motif: [0, 0, -1, 2, 0, -1, 4, -1, 3, -1, 5, -1, 4, -1, 2, -1],
    bassSteps: [0, -1, 0, -1, 0, -1, 4, -1, 0, -1, 0, -1, 5, -1, 4, -1],
    titleMotif: [0, 3, 2, 4],
    sfx: { pitch: 1.02, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.8, brightness: 1.08 },
  }),
  bounty: defineProfile({
    id: 'bounty',
    name: '悬赏猎人 · 荒沙拨弦',
    root: 103.8,
    scale: [0, 1, 4, 5, 7, 8, 10],
    bpm: 84,
    lead: 'triangle',
    bass: 'sine',
    pad: 'sine',
    leadStyle: 'pluck',
    drums: 'shaker',
    motif: [0, -1, 4, -1, 2, -1, 5, -1, 4, -1, 2, -1, 1, -1, 0, -1],
    bassSteps: [0, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1, 4, -1, -1, -1],
    titleMotif: [0, 4, 2, 1],
    sfx: { pitch: 0.94, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.9, noise: 0.85, brightness: 0.95 },
  }),
  escort: defineProfile({
    id: 'escort',
    name: '灵火护送 · 长夜牧笛',
    root: 130.8,
    scale: [0, 2, 4, 7, 9],
    bpm: 76,
    lead: 'sine',
    bass: 'sine',
    pad: 'triangle',
    leadStyle: 'flute',
    drums: 'none',
    motif: [0, -1, 2, -1, -1, 4, -1, 5, -1, 4, -1, 2, -1, 0, -1, -1],
    bassSteps: [0, -1, -1, -1, -1, -1, -1, -1, 4, -1, -1, -1, -1, -1, -1, -1],
    titleMotif: [0, 2, 4, 2],
    sfx: { pitch: 1.04, soft: 'sine', bright: 'sine', low: 'triangle', tone: 0.85, noise: 0.55, brightness: 1.02 },
  }),
  capture: defineProfile({
    id: 'capture',
    name: '据点争夺 · 紫阵木鼓',
    root: 110,
    scale: [0, 2, 3, 5, 7, 8, 10],
    bpm: 112,
    lead: 'triangle',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'marimba',
    drums: 'clave',
    motif: [0, -1, 2, 4, -1, 5, -1, 2, 0, -1, 2, 4, -1, 7, -1, 5],
    bassSteps: [0, -1, -1, 4, -1, -1, 0, -1, 0, -1, -1, 4, -1, -1, 5, -1],
    titleMotif: [0, 4, 2, 5],
    sfx: { pitch: 0.92, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.95, noise: 1, brightness: 0.95 },
  }),
  gate: defineProfile({
    id: 'gate',
    name: '命运之门 · 星辉管风',
    root: 98,
    scale: [0, 2, 3, 5, 7, 9, 10],
    bpm: 82,
    lead: 'sine',
    bass: 'triangle',
    pad: 'triangle',
    leadStyle: 'organ',
    drums: 'soft',
    motif: [0, -1, -1, 4, -1, -1, 5, -1, 4, -1, -1, 2, -1, -1, 0, -1],
    bassSteps: [0, -1, -1, -1, -1, -1, 4, -1, 0, -1, -1, -1, -1, -1, 5, -1],
    titleMotif: [0, 4, 5, 2],
    sfx: { pitch: 0.88, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.68, brightness: 1 },
  }),
  challenge: defineProfile({
    id: 'challenge',
    name: '沙漏试炼 · 竞速刻漏',
    root: 116.5,
    scale: [0, 2, 3, 5, 7, 8, 10],
    bpm: 128,
    lead: 'triangle',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'pulse',
    drums: 'tick',
    motif: [0, -1, 2, 4, 2, -1, 5, -1, 4, -1, 2, 4, 2, -1, 0, -1],
    bassSteps: [0, -1, 0, -1, 4, -1, 0, -1, 5, -1, 4, -1, 4, -1, 0, -1],
    titleMotif: [0, 2, 4, 5],
    sfx: { pitch: 1.08, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.9, noise: 0.85, brightness: 1.18 },
  }),
  twinboss: defineProfile({
    id: 'twinboss',
    name: '双王轮影 · 轮转双声',
    root: 92.5,
    scale: [0, 2, 3, 5, 7, 8, 11],
    bpm: 112,
    lead: 'triangle',
    bass: 'sine',
    pad: 'sawtooth',
    leadStyle: 'brass',
    drums: 'taiko',
    motif: [0, -1, 1, -1, 3, -1, 1, -1, 7, -1, 5, -1, 4, -1, 3, -1],
    bassSteps: [0, -1, -1, -1, 4, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    titleMotif: [0, 3, 1, 4],
    sfx: { pitch: 0.84, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.95, noise: 1.1, brightness: 0.85 },
  }),
  elitecarnival: defineProfile({
    id: 'elitecarnival',
    name: '精英狂欢 · 巡游小号',
    root: 123.5,
    scale: [0, 2, 4, 5, 7, 9, 10],
    bpm: 132,
    lead: 'triangle',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'pluck',
    drums: 'snare',
    motif: [0, 2, 4, 2, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 4, -1],
    bassSteps: [0, -1, 0, -1, 4, -1, 4, -1, 5, -1, 5, -1, 4, -1, 4, -1],
    titleMotif: [0, 4, 5, 4],
    sfx: { pitch: 1.12, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.9, noise: 0.95, brightness: 1.12 },
  }),
  cursetrial: defineProfile({
    id: 'cursetrial',
    name: '诅咒试炼 · 血月低吟',
    root: 87.3,
    scale: [0, 1, 3, 5, 6, 8, 10],
    bpm: 88,
    lead: 'sine',
    bass: 'triangle',
    pad: 'sine',
    leadStyle: 'organ',
    drums: 'heart',
    motif: [0, -1, -1, 3, -1, -1, 1, -1, 4, -1, -1, 3, -1, -1, 0, -1],
    bassSteps: [0, -1, -1, -1, -1, -1, -1, -1, 1, -1, -1, -1, -1, -1, -1, -1],
    titleMotif: [0, 1, 3, 1],
    sfx: { pitch: 0.86, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.72, brightness: 0.88 },
  }),
  siege: defineProfile({
    id: 'siege',
    name: '攻城塔防 · 铁壁行军',
    root: 87.3,
    scale: [0, 1, 4, 5, 7, 8, 10],
    bpm: 96,
    lead: 'sawtooth',
    bass: 'triangle',
    pad: 'sawtooth',
    leadStyle: 'brass',
    drums: 'march',
    motif: [0, -1, 1, -1, 3, -1, 1, -1, 4, -1, 5, -1, 4, -1, 1, -1],
    bassSteps: [0, -1, 0, -1, 0, -1, 0, -1, 4, -1, 4, -1, 5, -1, 4, -1],
    titleMotif: [0, 1, 3, 1],
    sfx: { pitch: 0.78, soft: 'triangle', bright: 'sine', low: 'sine', tone: 0.98, noise: 1.1, brightness: 0.78 },
  }),
  gamble: defineProfile({
    id: 'gamble',
    name: '命运赌坊 · 午夜爵士',
    root: 110,
    scale: [0, 2, 3, 4, 7, 9, 10],
    bpm: 112,
    lead: 'triangle',
    bass: 'sine',
    pad: 'triangle',
    leadStyle: 'jazz',
    drums: 'clave',
    swing: 0.24,
    motif: [0, -1, 2, 3, -1, 4, -1, 2, 0, -1, 4, -1, 5, 4, -1, 2],
    bassSteps: [0, -1, -1, 4, -1, -1, 2, -1, 0, -1, -1, 4, -1, -1, 5, -1],
    titleMotif: [0, 2, 3, 4],
    sfx: { pitch: 1, soft: 'sine', bright: 'triangle', low: 'triangle', tone: 0.88, noise: 0.6, brightness: 1.25 },
  }),
  deck: defineProfile({
    id: 'deck',
    name: '尖塔牌组 · 八音盒',
    root: 130.8,
    scale: [0, 2, 3, 5, 7, 9, 10],
    bpm: 72,
    lead: 'sine',
    bass: 'sine',
    pad: 'triangle',
    leadStyle: 'musicbox',
    drums: 'none',
    motif: [0, -1, 2, -1, 4, -1, 5, -1, 4, -1, 2, -1, 0, -1, -1, -1],
    bassSteps: [0, -1, -1, -1, -1, -1, -1, -1, 4, -1, -1, -1, -1, -1, -1, -1],
    titleMotif: [0, 4, 2, 5],
    sfx: { pitch: 1.14, soft: 'sine', bright: 'sine', low: 'triangle', tone: 0.8, noise: 0.5, brightness: 1 },
  }),
};

/** 内置模板的音频配置编号列表（17 套，每套配乐与音效音色各不相同）。 */
export const AUDIO_TEMPLATE_IDS: string[] = Object.keys(TEMPLATE_AUDIO_PROFILES);

// 主题配色兜底配乐：未绑定内置模板的空白/导入作品按主题预设匹配五种调式之一。
export const MUSIC_PROFILES: MusicProfile[] = [
  defineProfile({ id: 'theme-ember', name: '余烬自然小调', root: 110, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 96, leadStyle: 'pluck', drums: 'pulse' }),
  defineProfile({ id: 'theme-frost', name: '霜狱多利亚', root: 98, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 88, lead: 'sine', leadStyle: 'glass', drums: 'tick', sfx: { pitch: 1.04, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.7, brightness: 1.15 } }),
  defineProfile({ id: 'theme-blood', name: '血月弗里几亚', root: 103.8, scale: [0, 1, 3, 5, 7, 8, 10], bpm: 104, leadStyle: 'brass', drums: 'march', motif: [0, -1, -1, 1, 0, -1, 3, -1, 5, -1, 3, 1, 0, -1, -1, -1], sfx: { pitch: 0.88, soft: 'triangle', bright: 'sine', low: 'triangle', tone: 0.95, noise: 1.05, brightness: 0.9 } }),
  defineProfile({ id: 'theme-forest', name: '幽林大调五声', root: 123.5, scale: [0, 2, 4, 7, 9], bpm: 92, lead: 'sine', leadStyle: 'flute', drums: 'none', motif: [0, -1, 2, -1, -1, 4, -1, 5, -1, 4, -1, 2, -1, 0, -1, -1], sfx: { pitch: 1.06, soft: 'sine', bright: 'sine', low: 'triangle', tone: 0.85, noise: 0.6, brightness: 1.05 } }),
  defineProfile({ id: 'theme-abyss', name: '深渊和声小调', root: 92.5, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 100, lead: 'sine', leadStyle: 'organ', drums: 'heart', motif: [0, -1, -1, 3, -1, -1, 1, -1, 4, -1, -1, 3, -1, -1, 0, -1], bassSteps: [0, -1, -1, -1, -1, -1, -1, -1, 1, -1, -1, -1, -1, -1, -1, -1], sfx: { pitch: 0.86, soft: 'sine', bright: 'triangle', low: 'sine', tone: 0.85, noise: 0.72, brightness: 0.88 } }),
];

// 根据主题配色匹配对应预设的调式，未命中时回退到余烬自然小调。
export function musicProfileFor(theme: ThemeConfig | null | undefined): MusicProfile {
  if (!theme) return MUSIC_PROFILES[0];
  const index = THEME_PRESETS.findIndex((preset) => preset.theme.accent === theme.accent);
  return MUSIC_PROFILES[index >= 0 && index < MUSIC_PROFILES.length ? index : 0];
}

/** 音频配置解析所需的最小配置字段（meta.templateId 与规则）。 */
export interface AudioConfigLike {
  meta?: { templateId?: string };
  rules: ModeRules;
}

// 解析作品应对应的音频模板编号：优先 meta.templateId，空白/导入作品按玩法与规则组推断，未知返回空串。
export function resolveAudioTemplateId(config: AudioConfigLike): string {
  const raw = config.meta?.templateId ?? '';
  if (raw && TEMPLATE_AUDIO_PROFILES[raw]) return raw;
  const rules = config.rules;
  if (rules.mode === 'defense') return isRuleGroupActive(rules, 'siege') ? 'siege' : 'defense';
  if (rules.mode === 'bossrush') return isRuleGroupActive(rules, 'twinBoss') ? 'twinboss' : 'bossrush';
  if (rules.mode === 'standard') {
    if (isRuleGroupActive(rules, 'killRush')) return 'horde';
    if (isRuleGroupActive(rules, 'eliteCarnival')) return 'elitecarnival';
    if (isRuleGroupActive(rules, 'curseTrial')) return 'cursetrial';
    return 'standard';
  }
  return TEMPLATE_AUDIO_PROFILES[rules.mode] ? rules.mode : '';
}

// 按作品配置选出最终配乐与音效配置：内置模板用专属配置，其余按主题配色兜底。
export function audioProfileForConfig(config: AudioConfigLike, theme: ThemeConfig | null | undefined): MusicProfile {
  const templateId = resolveAudioTemplateId(config);
  if (templateId && TEMPLATE_AUDIO_PROFILES[templateId]) return TEMPLATE_AUDIO_PROFILES[templateId];
  return musicProfileFor(theme);
}

// 主奏风格对应的时值、音量、低通滤波与八度参数表。
const LEAD_STYLE_PARAMS: Record<LeadStyle, { dur: number; vol: number; filter: number; octave: number }> = {
  bell: { dur: 0.55, vol: 0.085, filter: 5200, octave: 1 },
  pluck: { dur: 0.22, vol: 0.085, filter: 3000, octave: 1 },
  flute: { dur: 0.5, vol: 0.07, filter: 2400, octave: 1 },
  glass: { dur: 0.45, vol: 0.075, filter: 5600, octave: 1 },
  marimba: { dur: 0.2, vol: 0.09, filter: 2600, octave: 1 },
  brass: { dur: 0.26, vol: 0.075, filter: 1100, octave: 1 },
  string: { dur: 0.36, vol: 0.075, filter: 1600, octave: 1 },
  organ: { dur: 0.5, vol: 0.065, filter: 2000, octave: 1 },
  pulse: { dur: 0.13, vol: 0.07, filter: 2500, octave: 1 },
  musicbox: { dur: 0.7, vol: 0.075, filter: 6000, octave: 1 },
  jazz: { dur: 0.18, vol: 0.08, filter: 2400, octave: 1 },
  koto: { dur: 0.17, vol: 0.09, filter: 3200, octave: 1 },
};

// 使用 Web Audio 实时合成全部音效与环境氛围音乐，避免引入外部音频资源。
export class AudioKit {
  muted: boolean;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private outputBus: GainNode | null = null;
  private ambientStarted = false;
  private ambientVoices: Array<{ osc: OscillatorNode; ratio: number }> = [];
  private noiseBuffer: AudioBuffer | null = null;
  private sfxVolume = 1;
  private musicVolume = 0.35;
  private lastPlayAt = new Map<SfxName, number>();
  private burstWindowStart = 0;
  private burstCount = 0;
  private musicScene: MusicScene = 'title';
  private musicIntensity = 1;
  private musicProfile: MusicProfile = TEMPLATE_AUDIO_PROFILES.standard;
  private musicStep = 0;
  private musicAccum = 0;

  constructor(muted: boolean, sfxVolume = 1, musicVolume = 0.35) {
    this.muted = muted;
    this.sfxVolume = clampVolume(sfxVolume);
    this.musicVolume = clampVolume(musicVolume);
  }

  // 计算音效总线实际增益。
  private sfxTarget(): number {
    return this.muted ? 0 : this.sfxVolume;
  }

  // 计算音乐总线实际增益，环境氛围音乐保持较低基准避免盖过音效。
  private musicTarget(): number {
    return this.muted ? 0 : this.musicVolume * 0.38;
  }

  // 启动低频环境氛围音乐：按当前模板根音生成低音铺底，经低通滤波与缓慢 LFO 起伏。
  private startAmbient(): void {
    if (this.ambientStarted || !this.ctx || !this.musicGain) return;
    this.ambientStarted = true;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.Q.value = 0.7;
    filter.connect(this.musicGain);
    const profile = this.musicProfile;
    const base = profile.root * 0.5;
    const voices: Array<[number, OscillatorType, number]> = [
      [0.5, profile.bass, 0.42],
      [0.75, 'sine', 0.24],
      [1, profile.pad, 0.12],
    ];
    for (const [ratio, type, level] of voices) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = base * ratio;
      gain.gain.value = level;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      this.ambientVoices.push({ osc, ratio });
    }
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 70;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
  }

  // 将当前静音、音效与音乐音量同步到 Web Audio 总线。
  private applyGains(): void {
    if (!this.ctx) return;
    if (this.master) this.master.gain.setTargetAtTime(this.sfxTarget(), this.ctx.currentTime, 0.03);
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(this.musicTarget(), this.ctx.currentTime, 0.06);
  }

  // 设置音效音量并立即生效。
  setSfxVolume(volume: number): void {
    this.sfxVolume = clampVolume(volume);
    this.applyGains();
  }

  // 设置背景音乐音量并立即生效。
  setMusicVolume(volume: number): void {
    this.musicVolume = clampVolume(volume);
    this.applyGains();
  }

  // 在首次用户交互时创建并恢复音频上下文，满足浏览器自动播放策略；母带低通与压缩器柔化合成音色。
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        // 输出链：音效与音乐汇入总线，经低通柔化高频毛刺与压缩器收敛瞬时峰值。
        this.outputBus = this.ctx.createGain();
        this.outputBus.gain.value = 1;
        const softener = this.ctx.createBiquadFilter();
        softener.type = 'lowpass';
        softener.frequency.value = 7200;
        softener.Q.value = 0.4;
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -18;
        compressor.knee.value = 20;
        compressor.ratio.value = 3;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.2;
        this.outputBus.connect(softener);
        softener.connect(compressor);
        compressor.connect(this.ctx.destination);
        this.master = this.ctx.createGain();
        this.master.gain.value = this.sfxTarget();
        this.master.connect(this.outputBus);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicTarget();
        this.musicGain.connect(this.outputBus);
        const length = Math.floor(this.ctx.sampleRate * 1.2);
        const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let index = 0; index < length; index += 1) {
          channel[index] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
        this.startAmbient();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // 音频不可用时保持游戏静默运行。
    }
  }

  // 切换静音状态并立即作用于音效与音乐总线。
  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGains();
  }

  // 播放单个音调，可指定波形、音量、滑音终点与低通滤波频率；包络先缓起再自然衰减避免爆音。
  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
    delay = 0,
    filterFreq?: number,
  ): void {
    if (!this.ctx || !this.master) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }
    const attack = Math.min(0.03, Math.max(0.008, duration * 0.3));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (filterFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 0.6;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  // 播放一段经过滤波的噪声，用于挥砍、爆炸与打击质感。
  private noise(
    duration: number,
    volume: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    delay = 0,
    q = 1,
  ): void {
    if (!this.ctx || !this.master || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delay;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.012, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
    source.stop(start + duration + 0.03);
  }

  // 按当前模板音色播放音效音调：自动套用音高倍率、对应音色波形与低通滤波。
  private sfxTone(
    role: 'soft' | 'bright' | 'low' | 'air',
    freq: number,
    duration: number,
    volume: number,
    endFreq?: number,
    delay = 0,
  ): void {
    const palette = this.musicProfile.sfx;
    const type = role === 'bright' ? palette.bright : role === 'low' ? palette.low : palette.soft;
    const filter = role === 'low' ? 720 : role === 'soft' ? 2800 : role === 'bright' ? 4400 : 5400;
    const pitch = palette.pitch;
    this.tone(
      freq * pitch,
      duration,
      type,
      volume * palette.tone,
      endFreq !== undefined ? endFreq * pitch : undefined,
      delay,
      filter,
    );
  }

  // 按当前模板音色播放音效噪声：套用噪声增益与滤波频率倍率。
  private sfxNoise(
    duration: number,
    volume: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    delay = 0,
    q = 1,
  ): void {
    const palette = this.musicProfile.sfx;
    this.noise(duration, volume * palette.noise, filterType, freqStart * palette.brightness, freqEnd * palette.brightness, delay, q);
  }

  // 按名称播放对应的合成音效；高频同名音效与瞬时爆发音效会节流，避免叠加爆音与音频线程过载。
  play(name: SfxName): void {
    if (this.muted) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state === 'closed') return;
    const now = Date.now();
    const minGap = SFX_MIN_INTERVAL[name] ?? 0;
    if (minGap > 0 && now - (this.lastPlayAt.get(name) ?? 0) < minGap) return;
    if (now - this.burstWindowStart > 80) {
      this.burstWindowStart = now;
      this.burstCount = 0;
    }
    if (this.burstCount >= SFX_BURST_LIMIT) return;
    this.lastPlayAt.set(name, now);
    this.burstCount += 1;
    switch (name) {
      case 'swing':
        this.sfxNoise(0.14, 0.12, 'bandpass', 1400, 440, 0, 1.1);
        this.sfxTone('soft', 520, 0.08, 0.025, 400);
        break;
      case 'hit':
        this.sfxNoise(0.06, 0.15, 'lowpass', 1700, 560);
        this.sfxTone('low', 150, 0.07, 0.055, 80);
        break;
      case 'crit':
        this.sfxNoise(0.08, 0.16, 'bandpass', 2200, 880, 0, 1);
        this.sfxTone('bright', 720, 0.14, 0.07, 1060);
        this.sfxTone('soft', 1080, 0.1, 0.03, undefined, 0.03);
        break;
      case 'enemyDie':
        this.sfxTone('soft', 340, 0.16, 0.055, 120);
        this.sfxTone('low', 170, 0.18, 0.045, 70, 0.02);
        this.sfxNoise(0.12, 0.07, 'lowpass', 1100, 240);
        break;
      case 'playerHurt':
        this.sfxTone('low', 190, 0.22, 0.1, 75);
        this.sfxNoise(0.12, 0.11, 'lowpass', 560, 140);
        break;
      case 'dash':
        this.sfxNoise(0.18, 0.11, 'bandpass', 520, 2000, 0, 1.3);
        this.sfxTone('air', 420, 0.12, 0.028, 760);
        break;
      case 'skillQ':
        this.sfxNoise(0.26, 0.14, 'bandpass', 1600, 340, 0, 1);
        this.sfxTone('soft', 150, 0.3, 0.09, 64);
        this.sfxTone('bright', 300, 0.2, 0.04, 520, 0.03);
        break;
      case 'skillE':
        this.sfxNoise(0.34, 0.15, 'lowpass', 2400, 220);
        this.sfxTone('low', 220, 0.34, 0.08, 82);
        this.sfxTone('soft', 330, 0.24, 0.045, 180, 0.04);
        break;
      case 'wave':
        this.sfxTone('soft', 196, 0.5, 0.085, 174);
        this.sfxTone('soft', 147, 0.6, 0.085, 131, 0.18);
        this.sfxTone('bright', 294, 0.3, 0.035, undefined, 0.04);
        break;
      case 'portal':
        this.sfxTone('air', 240, 0.22, 0.042, 520);
        this.sfxTone('soft', 360, 0.18, 0.028, 620, 0.05);
        break;
      case 'pickup':
        this.sfxTone('bright', 660, 0.09, 0.06, 880);
        this.sfxTone('bright', 990, 0.12, 0.045, 1320, 0.06);
        break;
      case 'gold':
        this.sfxTone('bright', 1174, 0.07, 0.045, 1568);
        this.sfxTone('bright', 1568, 0.09, 0.03, 1976, 0.035);
        break;
      case 'rare':
        this.sfxTone('bright', 523, 0.18, 0.065, undefined);
        this.sfxTone('bright', 659, 0.18, 0.065, undefined, 0.07);
        this.sfxTone('bright', 784, 0.2, 0.068, undefined, 0.14);
        this.sfxTone('bright', 1046, 0.32, 0.075, undefined, 0.21);
        this.sfxTone('air', 1568, 0.28, 0.025, undefined, 0.24);
        break;
      case 'levelup':
        this.sfxTone('soft', 392, 0.22, 0.085);
        this.sfxTone('soft', 523, 0.22, 0.085, undefined, 0.09);
        this.sfxTone('soft', 659, 0.24, 0.09, undefined, 0.18);
        this.sfxTone('soft', 784, 0.28, 0.09, undefined, 0.27);
        this.sfxTone('bright', 1046, 0.5, 0.1, undefined, 0.38);
        this.sfxNoise(0.5, 0.035, 'highpass', 3200, 5600, 0.1);
        break;
      case 'boon':
        this.sfxTone('soft', 587, 0.16, 0.075, 880);
        this.sfxTone('bright', 880, 0.25, 0.075, 1174, 0.08);
        this.sfxTone('soft', 1174, 0.14, 0.03, undefined, 0.16);
        break;
      case 'heal':
        this.sfxTone('soft', 440, 0.16, 0.07, 660);
        this.sfxTone('soft', 660, 0.2, 0.06, 880, 0.08);
        this.sfxTone('bright', 880, 0.12, 0.03, undefined, 0.16);
        break;
      case 'bossRoar':
        this.sfxTone('low', 110, 0.8, 0.14, 48);
        this.sfxTone('low', 62, 0.9, 0.1, 34, 0.04);
        this.sfxTone('soft', 146, 0.7, 0.04, 92, 0.06);
        this.sfxNoise(0.7, 0.12, 'lowpass', 340, 90);
        break;
      case 'slam':
        this.sfxTone('low', 95, 0.45, 0.2, 36);
        this.sfxNoise(0.32, 0.2, 'lowpass', 520, 90);
        break;
      case 'shoot':
        this.sfxTone('soft', 620, 0.09, 0.038, 300);
        this.sfxNoise(0.07, 0.04, 'bandpass', 1800, 760, 0, 1.1);
        break;
      case 'explode':
        this.sfxNoise(0.35, 0.21, 'lowpass', 1100, 80);
        this.sfxTone('low', 76, 0.38, 0.19, 32);
        this.sfxTone('soft', 140, 0.25, 0.045, 60, 0.02);
        break;
      case 'click':
        this.sfxTone('soft', 880, 0.05, 0.038, 1040);
        break;
      case 'select':
        this.sfxTone('soft', 520, 0.06, 0.04, 640);
        break;
      case 'bossDie':
        this.sfxTone('low', 200, 1, 0.13, 48);
        this.sfxNoise(0.7, 0.17, 'lowpass', 1200, 90);
        this.sfxTone('bright', 392, 0.3, 0.075, undefined, 0.55);
        this.sfxTone('bright', 523, 0.3, 0.075, undefined, 0.68);
        this.sfxTone('soft', 784, 0.6, 0.09, undefined, 0.81);
        break;
      case 'victory':
        this.sfxTone('soft', 196, 1.2, 0.055);
        this.sfxTone('soft', 392, 0.35, 0.08);
        this.sfxTone('soft', 523, 0.35, 0.08, undefined, 0.14);
        this.sfxTone('soft', 659, 0.4, 0.088, undefined, 0.28);
        this.sfxTone('bright', 784, 0.5, 0.095, undefined, 0.42);
        this.sfxTone('bright', 1046, 0.9, 0.1, undefined, 0.58);
        break;
      case 'gameover':
        this.sfxTone('soft', 330, 0.4, 0.065, 294);
        this.sfxTone('soft', 262, 0.45, 0.065, 220, 0.28);
        this.sfxTone('low', 196, 0.9, 0.09, 130, 0.56);
        break;
    }
  }

  // 按模板/主题切换程序化音乐的调式、配器与音效音色；无配置时回退到主题预设。
  configureMusic(theme: ThemeConfig | null | undefined, config?: AudioConfigLike): void {
    const next = config ? audioProfileForConfig(config, theme) : musicProfileFor(theme);
    this.musicProfile = next;
    // 环境铺底已启动时同步各声部根音，保证切换模板后低频氛围与新调式一致。
    if (this.ambientStarted && this.ctx) {
      const base = next.root * 0.5;
      for (const voice of this.ambientVoices) {
        voice.osc.frequency.setTargetAtTime(base * voice.ratio, this.ctx.currentTime, 0.2);
      }
    }
  }

  // 切换音乐场景与首领强度，场景变化时重置步进相位避免错拍。
  setMusicScene(scene: MusicScene, intensity = 1): void {
    const nextIntensity = Math.max(1, Math.min(3, Math.round(intensity)));
    if (scene === this.musicScene && nextIntensity === this.musicIntensity) return;
    this.musicScene = scene;
    this.musicIntensity = nextIntensity;
    this.musicStep = 0;
    this.musicAccum = 0;
  }

  // 读取当前音乐场景，供调试界面与自动化检查使用。
  getMusicScene(): MusicScene {
    return this.musicScene;
  }

  // 读取当前音乐调式名称。
  getMusicProfileName(): string {
    return this.musicProfile.name;
  }

  // 读取当前音乐配置编号，便于调试与自动化检查模板专属配乐。
  getMusicProfileId(): string {
    return this.musicProfile.id;
  }

  // 每帧推进音乐序列器：按当前场景速度把时间累积到十六分音符步进。
  updateMusic(dt: number): void {
    if (!this.ctx || !this.musicGain || this.muted) return;
    if (this.ctx.state !== 'running') return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    const speed = this.musicScene === 'boss' ? 1.12 : this.musicScene === 'battle' ? 1.04 : 1;
    const stepDur = 60 / (this.musicProfile.bpm * speed) / 4;
    this.musicAccum = Math.min(stepDur * 2, this.musicAccum + dt);
    while (this.musicAccum >= stepDur) {
      this.musicAccum -= stepDur;
      this.scheduleMusicStep(stepDur);
    }
  }

  // 将音阶级数换算为频率：degree 为音阶级数（可跨八度），octave 为额外八度偏移。
  private scaleFreq(degree: number, octave = 0): number {
    const scale = this.musicProfile.scale;
    const size = scale.length;
    const wrapped = ((degree % size) + size) % size;
    const oct = Math.floor(degree / size) + octave;
    return this.musicProfile.root * 2 ** (scale[wrapped] / 12 + oct);
  }

  // 播放音乐声部的单音，可选低通滤波频率与滑音终点，接入音乐总线以受音量与静音控制。
  private musicVoice(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
    filterFreq?: number,
  ): void {
    if (!this.ctx || !this.musicGain) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }
    const attack = Math.min(0.04, Math.max(0.01, duration * 0.25));
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (filterFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 0.6;
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.musicGain);
    osc.start(start);
    osc.stop(start + duration + 0.04);
  }

  // 播放音乐声部的噪声打击（踩镲、军鼓等），接入音乐总线。
  private musicNoise(duration: number, volume: number, filterType: BiquadFilterType, freq: number, delay = 0, q = 0.8): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delay;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    source.start(start);
    source.stop(start + duration + 0.03);
  }

  // 按当前模板鼓组风格推进一步十六分音符打击节奏。
  private scheduleMusicDrums(beat: number, boss: boolean): void {
    const style = this.musicProfile.drums;
    const gain = boss ? 1.18 : 1;
    const kick = (freq: number, vol: number, delay = 0) => this.musicVoice(freq, 0.18, 'sine', vol * gain, delay, freq * 0.45, 240);
    switch (style) {
      case 'tick':
        if (beat % 4 === 1) this.musicNoise(0.025, 0.022 * gain, 'highpass', 6800);
        break;
      case 'pulse':
        if (beat === 0 || beat === 8) kick(86, 0.17);
        if (beat % 2 === 1) this.musicNoise(0.03, 0.024 * gain, 'highpass', 6400);
        break;
      case 'heart':
        if (beat === 0 || beat === 3 || beat === 8 || beat === 11) kick(78, 0.16);
        break;
      case 'soft':
        if (beat === 4 || beat === 12) this.musicNoise(0.07, 0.032 * gain, 'bandpass', 1900, 0, 0.8);
        if (beat === 0 || beat === 8) kick(92, 0.085);
        break;
      case 'march':
        if (beat % 4 === 0) kick(78, 0.15);
        if (beat === 4 || beat === 12) this.musicNoise(0.08, 0.05 * gain, 'bandpass', 1800);
        break;
      case 'taiko':
        if (beat === 0 || beat === 3 || beat === 6 || beat === 8 || beat === 11 || beat === 14) kick(64, 0.18);
        if (beat === 2 || beat === 10) this.musicNoise(0.06, 0.045 * gain, 'bandpass', 1400);
        break;
      case 'shaker':
        if (beat % 2 === 0) this.musicNoise(0.045, 0.028 * gain, 'highpass', 5600);
        else if (beat % 4 === 1) this.musicNoise(0.03, 0.016 * gain, 'highpass', 6800);
        break;
      case 'clave':
        if (beat === 3 || beat === 6 || beat === 11 || beat === 14) this.musicNoise(0.035, 0.05 * gain, 'bandpass', 2600, 0, 2);
        break;
      case 'snare':
        if (beat === 4 || beat === 12) this.musicNoise(0.08, 0.055 * gain, 'bandpass', 1700);
        if (beat === 0 || beat === 8) kick(82, 0.14);
        break;
      default:
        break;
    }
  }

  // 按当前模板配置推进一步十六分音符配器：标题铺底、战斗低音与旋律、首领强化、胜负旋律。
  private scheduleMusicStep(stepDur: number): void {
    const step = this.musicStep;
    this.musicStep += 1;
    const b = step % 16;
    const scene = this.musicScene;
    const p = this.musicProfile;
    if (scene === 'title') {
      // 标题场景：根音铺底和弦 + 模板专属稀疏钟音。
      if (b === 0 || b === 8) {
        this.musicVoice(this.scaleFreq(0, -1), 1.9, p.pad, 0.14, 0, undefined, 520);
        this.musicVoice(this.scaleFreq(4, 0), 1.9, p.bass, 0.055, 0, undefined, 900);
      }
      const titleNote = p.titleMotif[((b / 4) | 0) % p.titleMotif.length];
      if (b % 4 === 2 && titleNote >= 0) {
        this.musicVoice(this.scaleFreq(titleNote, 1), 0.6, p.lead, 0.07, 0, undefined, 4200);
      }
      return;
    }
    if (scene === 'victory') {
      // 胜利场景：按模板主奏音色演奏上行旋律。
      const melody = [0, 2, 4, 5, 4, 2, 4, 7];
      if (b % 2 === 0) {
        this.musicVoice(this.scaleFreq(melody[(b / 2) | 0], 1), 0.36, p.lead, 0.09, 0, undefined, 3600);
      }
      if (b === 0) this.musicVoice(this.scaleFreq(0, -1), 1.6, p.pad, 0.12, 0, undefined, 520);
      return;
    }
    if (scene === 'defeat') {
      // 失败场景：沿用模板低音与铺底音色缓慢下行。
      if (b === 0) this.musicVoice(this.scaleFreq(4, -1), 1.4, p.pad, 0.09, 0, undefined, 360);
      if (b === 6) this.musicVoice(this.scaleFreq(2, -1), 1.3, p.lead, 0.07, 0, undefined, 320);
      if (b === 12) this.musicVoice(this.scaleFreq(0, -2), 1.8, p.bass, 0.13, 0, undefined, 280);
      return;
    }
    const boss = scene === 'boss';
    const swingDelay = p.swing > 0 && b % 2 === 1 ? stepDur * p.swing : 0;
    // 低音步进：按模板低音型弹奏根音与转位。
    const bassDeg = p.bassSteps[b % p.bassSteps.length];
    if (bassDeg >= 0) {
      this.musicVoice(this.scaleFreq(bassDeg, -1), 0.26, p.bass, boss ? 0.21 : 0.17, 0, undefined, 300);
    }
    // 主旋律：按模板模进、主奏风格时值与滤波播放。
    const leadDeg = p.motif[b % p.motif.length];
    if (leadDeg >= 0) {
      const params = LEAD_STYLE_PARAMS[p.leadStyle];
      const gain = params.vol * (boss ? 1.16 : 1);
      this.musicVoice(this.scaleFreq(leadDeg, params.octave), params.dur, p.lead, gain, swingDelay, undefined, params.filter);
      if (p.leadStyle === 'bell' || p.leadStyle === 'glass' || p.leadStyle === 'musicbox') {
        this.musicVoice(this.scaleFreq(leadDeg, params.octave + 1), params.dur * 0.6, 'sine', gain * 0.32, swingDelay + 0.01, undefined, params.filter);
      }
    }
    // 每半小节铺一层轻和弦，避免与主旋律争夺频段。
    if (b === 0 || b === 8) {
      for (const degree of [0, 2, 4]) {
        this.musicVoice(this.scaleFreq(degree, 0), 1.2, p.pad, boss ? 0.03 : 0.024, 0, undefined, 900);
      }
    }
    this.scheduleMusicDrums(b, boss);
    if (!boss) return;
    // 首领增配：低八度根音、二阶段起应答音与三阶段高频轻噪。
    if (b === 0 || b === 8) {
      this.musicVoice(this.scaleFreq(0, -2), 0.8, p.pad, 0.13, 0, undefined, 260);
    }
    if (this.musicIntensity >= 2 && b === 4) {
      this.musicVoice(this.scaleFreq(4, 1), 0.45, p.lead, 0.048, 0, undefined, 1600);
    }
    if (this.musicIntensity >= 3 && b % 4 === 2) {
      this.musicNoise(0.05, 0.034, 'highpass', 5200);
    }
  }
}
