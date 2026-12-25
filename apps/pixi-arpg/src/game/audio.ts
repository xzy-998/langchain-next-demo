import type { ThemeConfig } from './types.ts';
import { THEME_PRESETS } from './themes.ts';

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

// 音乐调式配置：根音、音阶半音偏移与基础速度，五套主题各对应一种调式。
export interface MusicProfile {
  name: string;
  root: number;
  scale: number[];
  bpm: number;
}

export const MUSIC_PROFILES: MusicProfile[] = [
  { name: '余烬自然小调', root: 110, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 96 },
  { name: '霜狱多利亚', root: 98, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 88 },
  { name: '血月弗里几亚', root: 103.8, scale: [0, 1, 3, 5, 7, 8, 10], bpm: 104 },
  { name: '幽林大调五声', root: 123.5, scale: [0, 2, 4, 7, 9], bpm: 92 },
  { name: '深渊和声小调', root: 92.5, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 100 },
];

// 根据主题配色匹配对应预设的调式，未命中时回退到余烬自然小调。
export function musicProfileFor(theme: ThemeConfig | null | undefined): MusicProfile {
  if (!theme) return MUSIC_PROFILES[0];
  const index = THEME_PRESETS.findIndex((preset) => preset.theme.accent === theme.accent);
  return MUSIC_PROFILES[index >= 0 && index < MUSIC_PROFILES.length ? index : 0];
}

// 使用 Web Audio 实时合成全部音效与环境氛围音乐，避免引入外部音频资源。
export class AudioKit {
  muted: boolean;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientStarted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private sfxVolume = 1;
  private musicVolume = 0.35;
  private lastPlayAt = new Map<SfxName, number>();
  private burstWindowStart = 0;
  private burstCount = 0;
  private musicScene: MusicScene = 'title';
  private musicIntensity = 1;
  private musicProfile: MusicProfile = MUSIC_PROFILES[0];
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

  // 启动低频环境氛围音乐：两组低音振荡器经低通滤波与缓慢 LFO 起伏。
  private startAmbient(): void {
    if (this.ambientStarted || !this.ctx || !this.musicGain) return;
    this.ambientStarted = true;
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.Q.value = 0.7;
    filter.connect(this.musicGain);
    const voices: Array<[number, OscillatorType, number]> = [
      [55, 'triangle', 0.46],
      [82.4, 'sine', 0.28],
      [110.2, 'sine', 0.14],
    ];
    for (const [freq, type, level] of voices) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = level;
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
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

  // 在首次用户交互时创建并恢复音频上下文，满足浏览器自动播放策略。
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.sfxTarget();
        this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicTarget();
        this.musicGain.connect(this.ctx.destination);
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

  // 播放单个音调，可指定波形、音量与滑音终点。
  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number,
    delay = 0,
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
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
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
    gain.gain.setValueAtTime(Math.max(0.0002, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(start);
    source.stop(start + duration + 0.03);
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
        this.noise(0.14, 0.16, 'bandpass', 1500, 380, 0, 1.3);
        break;
      case 'hit':
        this.noise(0.07, 0.2, 'lowpass', 2000, 500);
        this.tone(160, 0.07, 'square', 0.07, 70);
        break;
      case 'crit':
        this.noise(0.09, 0.24, 'bandpass', 2600, 700, 0, 1.1);
        this.tone(720, 0.12, 'triangle', 0.1, 1100);
        break;
      case 'enemyDie':
        this.tone(320, 0.2, 'sawtooth', 0.08, 70);
        this.noise(0.16, 0.14, 'lowpass', 1400, 200);
        break;
      case 'playerHurt':
        this.tone(170, 0.24, 'sawtooth', 0.15, 60);
        this.noise(0.14, 0.16, 'lowpass', 700, 120);
        break;
      case 'dash':
        this.noise(0.2, 0.16, 'bandpass', 500, 2400, 0, 1.6);
        break;
      case 'skillQ':
        this.noise(0.3, 0.22, 'bandpass', 2000, 280, 0, 1.1);
        this.tone(130, 0.32, 'triangle', 0.14, 55);
        break;
      case 'skillE':
        this.noise(0.38, 0.2, 'lowpass', 3200, 180);
        this.tone(240, 0.36, 'sawtooth', 0.1, 75);
        break;
      case 'wave':
        this.tone(196, 0.5, 'triangle', 0.12, 174);
        this.tone(147, 0.6, 'sine', 0.13, 131, 0.18);
        break;
      case 'portal':
        this.tone(220, 0.2, 'sine', 0.05, 460);
        break;
      case 'pickup':
        this.tone(660, 0.08, 'sine', 0.09, 900);
        this.tone(990, 0.11, 'sine', 0.07, 1320, 0.06);
        break;
      case 'gold':
        this.tone(1320, 0.06, 'triangle', 0.05, 1760);
        break;
      case 'rare':
        this.tone(523, 0.16, 'triangle', 0.09);
        this.tone(659, 0.16, 'triangle', 0.09, undefined, 0.07);
        this.tone(784, 0.18, 'triangle', 0.09, undefined, 0.14);
        this.tone(1046, 0.28, 'triangle', 0.1, undefined, 0.21);
        break;
      case 'levelup':
        this.tone(392, 0.22, 'triangle', 0.1);
        this.tone(523, 0.22, 'triangle', 0.1, undefined, 0.09);
        this.tone(659, 0.24, 'triangle', 0.11, undefined, 0.18);
        this.tone(784, 0.28, 'triangle', 0.11, undefined, 0.27);
        this.tone(1046, 0.5, 'sine', 0.12, undefined, 0.38);
        this.noise(0.5, 0.05, 'highpass', 3000, 6000, 0.1);
        break;
      case 'boon':
        this.tone(587, 0.16, 'sine', 0.09, 880);
        this.tone(880, 0.25, 'triangle', 0.09, 1174, 0.08);
        break;
      case 'heal':
        this.tone(440, 0.16, 'sine', 0.08, 660);
        this.tone(660, 0.2, 'sine', 0.07, 880, 0.08);
        break;
      case 'bossRoar':
        this.tone(120, 0.9, 'sawtooth', 0.2, 44);
        this.tone(60, 0.9, 'square', 0.13, 32, 0.04);
        this.noise(0.85, 0.16, 'lowpass', 380, 80);
        break;
      case 'slam':
        this.tone(95, 0.45, 'sine', 0.3, 34);
        this.noise(0.35, 0.28, 'lowpass', 600, 80);
        break;
      case 'shoot':
        this.tone(620, 0.09, 'square', 0.05, 240);
        break;
      case 'explode':
        this.noise(0.4, 0.3, 'lowpass', 1300, 60);
        this.tone(72, 0.4, 'sine', 0.26, 30);
        break;
      case 'click':
        this.tone(880, 0.045, 'triangle', 0.05, 1100);
        break;
      case 'select':
        this.tone(520, 0.05, 'sine', 0.05, 620);
        break;
      case 'bossDie':
        this.tone(220, 1.1, 'sawtooth', 0.18, 40);
        this.noise(0.9, 0.25, 'lowpass', 1400, 80);
        this.tone(392, 0.3, 'triangle', 0.1, undefined, 0.55);
        this.tone(523, 0.3, 'triangle', 0.1, undefined, 0.68);
        this.tone(784, 0.6, 'triangle', 0.12, undefined, 0.81);
        break;
      case 'victory':
        this.tone(392, 0.35, 'triangle', 0.1);
        this.tone(523, 0.35, 'triangle', 0.1, undefined, 0.14);
        this.tone(659, 0.4, 'triangle', 0.11, undefined, 0.28);
        this.tone(784, 0.5, 'triangle', 0.12, undefined, 0.42);
        this.tone(1046, 0.9, 'sine', 0.13, undefined, 0.58);
        break;
      case 'gameover':
        this.tone(330, 0.4, 'sawtooth', 0.08, 294);
        this.tone(262, 0.45, 'sawtooth', 0.08, 220, 0.28);
        this.tone(196, 0.9, 'triangle', 0.12, 130, 0.56);
        break;
    }
  }

  // 按主题配色切换程序化音乐的调式配置。
  configureMusic(theme: ThemeConfig | null | undefined): void {
    this.musicProfile = musicProfileFor(theme);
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
      this.scheduleMusicStep();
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
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.03, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    if (filterFreq) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 0.7;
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
  private musicNoise(duration: number, volume: number, filterType: BiquadFilterType, freq: number, delay = 0): void {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delay;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0002, volume), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    source.start(start);
    source.stop(start + duration + 0.03);
  }

  // 按当前场景推进一步（十六分音符）配器：标题铺底、战斗贝斯与琶音、首领战鼓合唱、胜负旋律。
  private scheduleMusicStep(): void {
    const step = this.musicStep;
    this.musicStep += 1;
    const b = step % 16;
    const scene = this.musicScene;
    if (scene === 'title') {
      // 标题场景：缓慢铺底和弦 + 稀疏钟音。
      if (b === 0 || b === 8) {
        this.musicVoice(this.scaleFreq(0, -1), 1.9, 'triangle', 0.16, 0, undefined, 420);
        this.musicVoice(this.scaleFreq(4, 0), 1.9, 'sine', 0.07, 0, undefined, 900);
      }
      const bells = [0, 2, 4, 2];
      if (b % 4 === 2) {
        this.musicVoice(this.scaleFreq(bells[(b / 4) | 0], 1), 0.6, 'sine', 0.08);
      }
      return;
    }
    if (scene === 'victory') {
      // 胜利场景：明亮上行琶音。
      const melody = [0, 2, 4, 5, 4, 2, 4, 7];
      if (b % 2 === 0) {
        this.musicVoice(this.scaleFreq(melody[(b / 2) | 0], 1), 0.34, 'triangle', 0.1);
      }
      if (b === 0) this.musicVoice(this.scaleFreq(0, -1), 1.6, 'sine', 0.14, 0, undefined, 500);
      return;
    }
    if (scene === 'defeat') {
      // 失败场景：低沉缓慢下行。
      if (b === 0) this.musicVoice(this.scaleFreq(4, -1), 1.4, 'sawtooth', 0.1, 0, undefined, 360);
      if (b === 6) this.musicVoice(this.scaleFreq(2, -1), 1.3, 'sawtooth', 0.09, 0, undefined, 320);
      if (b === 12) this.musicVoice(this.scaleFreq(0, -2), 1.8, 'triangle', 0.14, 0, undefined, 280);
      return;
    }
    const boss = scene === 'boss';
    // 战斗 / 首领场景：低音根音脉动 + 八分琶音 + 打击乐。
    if (b === 0 || b === 4 || b === 8 || b === 12) {
      this.musicVoice(this.scaleFreq(0, -1), 0.24, 'triangle', boss ? 0.24 : 0.2, 0, undefined, 300);
    }
    const arp = [0, 2, 4, 2, 5, 4, 2, 0];
    if (b % 2 === 0) {
      this.musicVoice(this.scaleFreq(arp[(b / 2) | 0], 1), 0.2, 'triangle', boss ? 0.09 : 0.075);
    }
    if (b % 2 === 1) this.musicNoise(0.035, 0.03, 'highpass', 6200);
    if (b === 4 || b === 12) this.musicNoise(0.1, boss ? 0.08 : 0.055, 'bandpass', 1900);
    if (b === 0 || b === 8) this.musicVoice(84, 0.16, 'sine', 0.2, 0, 42);
    if (!boss) return;
    // 首领增配：战鼓与（二阶段起）合唱长音。
    if (b === 0 || b === 3 || b === 6 || b === 8 || b === 11 || b === 14) {
      this.musicVoice(62, 0.22, 'sine', 0.26, 0, 34);
      this.musicVoice(110, 0.1, 'triangle', 0.08, 0.02, 58);
    }
    if (this.musicIntensity >= 2 && (b === 0 || b === 8)) {
      const chord = [0, 2, 4];
      for (const degree of chord) {
        this.musicVoice(this.scaleFreq(degree, 0), 1.5, 'sawtooth', 0.045, 0, undefined, 820);
      }
    }
    if (this.musicIntensity >= 3 && b === 4) {
      this.musicVoice(this.scaleFreq(0, 1), 0.5, 'sawtooth', 0.05, 0, undefined, 1200);
    }
  }
}
