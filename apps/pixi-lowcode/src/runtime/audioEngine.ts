/**
 * 合成音效引擎：全部音色由 Web Audio 振荡器与噪声实时合成，不依赖外部音频文件与 Pixi。
 * 总线 sfxBus → master（音量 × 0.6）→ 压缩器 → destination；提供复音上限、同 cue 节流、
 * 优先级偷声、音量 / 静音持久化（localStorage 不可用时降级内存）与背景音床。
 */

import { SFX_CUE_SPECS, SFX_THEMES, type SfxNote, type SfxThemeName } from '@/shared/sfxPresets';
import { getTemplateSfxCueSpec, getTemplateSfxProfile } from '@/shared/templateSfx';
import type { SfxCueId, SoundSettings } from '@/shared/types';

export interface AudioEngineDeps {
  settings: SoundSettings;
  projectId: string;
  reducedMotion: () => boolean;
  projectionMode: () => boolean;
  /** 缺省使用 window.localStorage；不可用或抛错时降级为内存字段 */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  /** 当前主题对应的音效主题名（默认 standard） */
  theme?: () => SfxThemeName;
}

interface Voice {
  priority: 1 | 2 | 3;
  startedAt: number;
  nodes: AudioScheduledSourceNode[];
  gains: GainNode[];
  /** 自然结束后的清理定时器句柄 */
  cleanupTimer?: number;
}

const STORAGE_PREFIX = 'pixi-lowcode:audio:v1:';

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** 安全读取存储，异常时返回 null（降级内存） */
function safeStorage(preferred?: Pick<Storage, 'getItem' | 'setItem'> | null): Pick<Storage, 'getItem' | 'setItem'> | null {
  if (preferred !== undefined) return preferred;
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    // 隐私模式或跨域 iframe 访问 localStorage 会抛错
  }
  return null;
}

export class AudioEngine {
  private deps: AudioEngineDeps;
  private settings: SoundSettings;
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private unlocked = false;
  private unlocking: Promise<boolean> | null = null;
  private muted: boolean;
  private volume: number;
  private storage: Pick<Storage, 'getItem' | 'setItem'> | null;
  private storageKey: string;
  private memoryPrefs: { muted: boolean; volume: number } | null = null;

  private voices: Voice[] = [];
  private lastCueAt = new Map<SfxCueId, number>();
  private oneShotTimes: number[] = [];
  private cueRecent = new Map<SfxCueId, number[]>();
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicNodes = new Set<AudioScheduledSourceNode>();
  private duckFactor = 1;
  private lastSoundAt: number | null = null;
  private disposed = false;

  constructor(deps: AudioEngineDeps) {
    this.deps = deps;
    this.settings = deps.settings;
    this.muted = !!deps.settings.mutedByDefault;
    this.volume = clampNum(deps.settings.volume, 0, 1);
    this.storage = safeStorage(deps.storage);
    this.storageKey = `${STORAGE_PREFIX}${deps.projectId}`;
    this.loadPreferences();
  }

  // ---------------- 偏好持久化 ----------------

  private loadPreferences(): void {
    if (!this.settings.persistPreference || !this.storage) return;
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { muted?: unknown; volume?: unknown };
      if (typeof parsed.muted === 'boolean') this.muted = parsed.muted;
      if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
        this.volume = clampNum(parsed.volume, 0, 1);
      }
    } catch {
      // 存储内容损坏或不可读时沿用默认值
    }
  }

  private persistPreferences(): void {
    const data = { muted: this.muted, volume: this.volume };
    this.memoryPrefs = data;
    if (!this.settings.persistPreference || !this.storage) return;
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(data));
    } catch {
      // 写入失败时保留内存字段
    }
  }

  // ---------------- 解锁与音频图 ----------------

  /** 在首次 pointerdown / keydown / touchend 调用；幂等，失败后再次手势可重试 */
  unlock(): Promise<boolean> {
    if (this.disposed) return Promise.resolve(false);
    if (this.unlocked && this.ctx && this.ctx.state === 'running') return Promise.resolve(true);
    if (this.unlocking) return this.unlocking;
    const task = this.doUnlock().finally(() => {
      this.unlocking = null;
    });
    this.unlocking = task;
    return task;
  }

  private async doUnlock(): Promise<boolean> {
    try {
      const policy = (navigator as Navigator & { getAutoplayPolicy?: (type: string) => string }).getAutoplayPolicy;
      if (typeof policy === 'function') {
        try {
          if (policy.call(navigator, 'audiocontext') === 'disallowed') return false;
        } catch {
          // 策略查询失败时继续尝试创建上下文
        }
      }
      if (!this.ctx) {
        const ctor = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
          ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!ctor) return false;
        const ctx = new ctor();
        this.ctx = ctx;
        this.buildGraph(ctx);
      }
      const ctx = this.ctx;
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // 恢复失败保持未解锁，等待下一次手势重试
        }
      }
      if (ctx.state !== 'running') return false;
      this.unlocked = true;
      this.applyMasterGain(true);
      if (this.settings.music.enabled) this.startMusic();
      return true;
    } catch {
      return false;
    }
  }

  /** 构建音频总线：sfxBus → master → compressor → destination；musicBus → master */
  private buildGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 20;
    compressor.ratio.value = 8;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.2;
    master.connect(compressor);
    compressor.connect(ctx.destination);

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 1;
    sfxBus.connect(master);

    const musicBus = ctx.createGain();
    musicBus.gain.value = clampNum(this.settings.music.volume, 0, 0.5);
    musicBus.connect(master);

    master.gain.value = this.muted ? 0 : this.volume * 0.6 * this.duckFactor;
    this.master = master;
    this.compressor = compressor;
    this.sfxBus = sfxBus;
    this.musicBus = musicBus;
  }

  private baseMasterGain(): number {
    return this.muted ? 0 : clampNum(this.volume, 0, 1) * 0.6 * this.duckFactor;
  }

  private applyMasterGain(immediate = false): void {
    if (!this.master || !this.ctx) return;
    const target = this.baseMasterGain();
    try {
      if (immediate) this.master.gain.setValueAtTime(target, this.ctx.currentTime);
      else this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    } catch {
      // 忽略参数调度异常
    }
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  // ---------------- 播放 ----------------

  /** 解析 cue 最终参数：节点覆盖 → 主题覆盖 → 默认表 */
  private resolveGain(cue: SfxCueId, callGain?: number): { gain: number; pitch: number; enabled: boolean } {
    const base = SFX_CUE_SPECS[cue];
    const override = this.settings.cues?.[cue];
    const theme = SFX_THEMES[this.deps.theme?.() ?? 'standard']?.[cue];
    const enabled = override?.enabled !== false;
    let gain = (base?.gain ?? 1) * (theme?.gain ?? 1) * (override?.gain ?? 1) * (callGain ?? 1);
    if (this.deps.projectionMode()) gain *= 0.708; // 投影模式音效约 −3dB
    const pitch = override?.pitchSemitones ?? 0;
    return { gain, pitch, enabled };
  }

  /** 播放一条合成音效；未解锁 / 静音 / 关闭时静默跳过（不抛错） */
  play(cue: SfxCueId, opts: { gain?: number; pitchSemitones?: number; delayMs?: number; priority?: 1 | 2 | 3 } = {}): void {
    this.lastSoundAt = this.now();
    if (this.disposed || !this.unlocked || !this.ctx || this.muted || !this.settings.enabled) return;
    const profile = getTemplateSfxProfile(this.settings.preset);
    const baseSpec = SFX_CUE_SPECS[cue];
    if (!baseSpec) return;
    const spec = profile ? getTemplateSfxCueSpec(this.settings.preset, cue) : baseSpec;
    const resolved = this.resolveGain(cue, opts.gain);
    if (!resolved.enabled) return;
    const ctx = this.ctx;
    const nowMs = ctx.currentTime * 1000;
    // 同 cue 节流
    const throttle = Math.max(this.settings.throttleMs, spec.throttleMs);
    const last = this.lastCueAt.get(cue) ?? -1e9;
    if (nowMs - last < throttle) return;
    // 每 1 秒最多 3 个 one-shot，避免密集交互音效叠加刺耳
    this.oneShotTimes = this.oneShotTimes.filter((t) => nowMs - t < 1000);
    if (this.oneShotTimes.length >= 3) return;
    this.lastCueAt.set(cue, nowMs);
    this.oneShotTimes.push(nowMs);
    // 同一 cue 每分钟超过 10 次自动衰减约 3dB
    const recent = (this.cueRecent.get(cue) ?? []).filter((t) => nowMs - t < 60000);
    recent.push(nowMs);
    this.cueRecent.set(cue, recent);
    let gain = resolved.gain;
    if (recent.length > 10) gain *= 0.708;

    const priority = opts.priority ?? spec.priority;
    const maxVoices = this.deps.projectionMode() ? Math.min(8, this.settings.maxVoices) : this.settings.maxVoices;
    // 复音满员：偷最低优先级里最旧的一个
    while (this.voices.length >= Math.max(1, maxVoices)) {
      const victim = this.pickVictim();
      if (!victim) break;
      this.stealVoice(victim, ctx);
    }

    const delaySec = Math.max(0, (opts.delayMs ?? 0) / 1000);
    const start = ctx.currentTime + delaySec + 0.005;
    const voice: Voice = { priority, startedAt: ctx.currentTime, nodes: [], gains: [] };
    const themeSpec = SFX_THEMES[this.deps.theme?.() ?? 'standard']?.[cue];

    // cue 级滤波与模板音色滤波串联：音符与噪声依次经过 cue 滤波 → 音色滤波 → 总线
    let bus: AudioNode = this.sfxBus!;
    let toneNode: BiquadFilterNode | null = null;
    if (profile?.tone) {
      toneNode = ctx.createBiquadFilter();
      toneNode.type = profile.tone.type;
      toneNode.frequency.setValueAtTime(clampNum(profile.tone.freq, 40, 18000), start);
      toneNode.Q.value = profile.tone.q ?? 0.7;
      toneNode.connect(this.sfxBus!);
      bus = toneNode;
    }
    let filterNode: BiquadFilterNode | null = null;
    const filterSpec = themeSpec?.filter ?? spec.filter;
    if (filterSpec) {
      filterNode = ctx.createBiquadFilter();
      filterNode.type = filterSpec.type;
      filterNode.frequency.setValueAtTime(clampNum(filterSpec.freq, 40, 18000), start);
      filterNode.Q.value = filterSpec.q ?? 0.7;
      filterNode.connect(bus);
      bus = filterNode;
    }
    const jitterBase = themeSpec?.jitterSemitones ?? baseSpec.jitterSemitones;
    const jitter = clampNum(jitterBase * (profile?.jitterScale ?? 1), 0, 2);
    const semisTotal = resolved.pitch + (opts.pitchSemitones ?? 0);
    const jitterSemis = jitter > 0 ? (Math.random() * 2 - 1) * jitter : 0;
    const noiseTarget = filterNode ?? toneNode;

    let maxEnd = 0;
    for (const note of spec.notes) {
      this.scheduleNote(ctx, note, bus, voice, start, semisTotal, jitterSemis, gain);
      maxEnd = Math.max(maxEnd, note.startMs + note.durMs);
    }
    if (spec.noise) {
      this.scheduleNoise(ctx, spec, voice, start, gain, noiseTarget);
      maxEnd = Math.max(maxEnd, spec.noise.durMs);
    }
    this.voices.push(voice);
    // 自然结束后移除
    const removeTimer = window.setTimeout(() => {
      this.removeVoice(voice);
    }, Math.max(0, (delaySec * 1000 + spec.totalMs + 220)));
    voice.cleanupTimer = removeTimer;
  }

  private pickVictim(): Voice | null {
    if (this.voices.length === 0) return null;
    let best: Voice | null = null;
    for (const voice of this.voices) {
      if (!best) {
        best = voice;
        continue;
      }
      if (voice.priority < best.priority) best = voice;
      else if (voice.priority === best.priority && voice.startedAt < best.startedAt) best = voice;
    }
    return best;
  }

  /** 偷声：对目标声部做 60ms 淡出后停止，不直接取消已排程包络 */
  private stealVoice(victim: Voice, ctx: AudioContext): void {
    const now = ctx.currentTime;
    for (const g of victim.gains) {
      try {
        const param = g.gain as AudioParam & { cancelAndHoldAtTime?: (t: number) => void };
        if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(now);
        else param.cancelScheduledValues(now);
        param.setValueAtTime(Math.max(0.0001, param.value), now);
        param.linearRampToValueAtTime(0.0001, now + 0.06);
      } catch {
        // 忽略参数异常
      }
    }
    for (const node of victim.nodes) {
      try {
        node.stop(now + 0.06);
      } catch {
        // 已停止的节点再次 stop 会抛错
      }
    }
    this.removeVoice(victim);
  }

  private removeVoice(voice: Voice): void {
    const index = this.voices.indexOf(voice);
    if (index >= 0) this.voices.splice(index, 1);
    if (voice.cleanupTimer !== undefined) {
      try {
        window.clearTimeout(voice.cleanupTimer);
      } catch {
        // 忽略清理异常
      }
      voice.cleanupTimer = undefined;
    }
  }

  /** 为单个音符建立振荡器与包络：起音线性上升到峰值、再指数衰减到 0.0001（绝不写到 0） */
  private scheduleNote(
    ctx: AudioContext,
    note: SfxNote,
    target: AudioNode,
    voice: Voice,
    start: number,
    semisTotal: number,
    jitterSemis: number,
    cueGain: number,
  ): void {
    try {
      const osc = ctx.createOscillator();
      osc.type = note.wave;
      const t0 = start + note.startMs / 1000;
      const durSec = note.durMs / 1000;
      const ratio = Math.pow(2, (semisTotal + jitterSemis) / 12);
      const freq = clampNum(note.freq * ratio, 20, 18000);
      osc.frequency.setValueAtTime(freq, t0);
      if (note.freqEnd && note.freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(clampNum(note.freqEnd * ratio, 20, 18000), t0 + durSec);
      }
      const g = ctx.createGain();
      const peak = clampNum(note.gain * cueGain, 0.0002, 1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + Math.min(note.attackMs / 1000, durSec));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
      osc.connect(g);
      g.connect(target);
      osc.start(t0);
      osc.stop(t0 + durSec + 0.03);
      osc.onended = () => {
        try {
          osc.disconnect();
          g.disconnect();
        } catch {
          // 忽略断开异常
        }
      };
      voice.nodes.push(osc);
      voice.gains.push(g);
    } catch {
      // 单个音符调度失败不影响其他音符
    }
  }

  /** 调度噪声层（whoosh / sparkle）：白噪声经滤波与包络成形 */
  private scheduleNoise(
    ctx: AudioContext,
    spec: (typeof SFX_CUE_SPECS)[SfxCueId],
    voice: Voice,
    start: number,
    cueGain: number,
    cueFilter: BiquadFilterNode | null,
  ): void {
    const noise = spec.noise;
    if (!noise) return;
    try {
      if (!this.noiseBuffer) {
        const length = Math.max(1, Math.floor(ctx.sampleRate * 0.6));
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buffer;
      }
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = spec.filter?.type === 'highpass' ? 'highpass' : spec.filter?.type === 'lowpass' ? 'lowpass' : 'bandpass';
      filter.frequency.setValueAtTime(clampNum(noise.filterFreq, 40, 18000), start);
      if (spec.id === 'reveal') {
        // 揭示音：低通从 cue 滤波频率向下扫到噪声频率
        const from = clampNum(spec.filter?.freq ?? 1400, 40, 18000);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(from, start);
        filter.frequency.exponentialRampToValueAtTime(clampNum(noise.filterFreq, 40, 18000), start + noise.durMs / 1000);
      }
      const g = ctx.createGain();
      const peak = clampNum(noise.gain * cueGain, 0.0002, 1);
      const durSec = noise.durMs / 1000;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, start + durSec);
      src.connect(filter);
      filter.connect(g);
      g.connect(cueFilter ? cueFilter : this.sfxBus!);
      src.start(start);
      src.stop(start + durSec + 0.03);
      src.onended = () => {
        try {
          src.disconnect();
          filter.disconnect();
          g.disconnect();
        } catch {
          // 忽略断开异常
        }
      };
      voice.nodes.push(src);
      voice.gains.push(g);
    } catch {
      // 忽略噪声调度异常
    }
  }

  // ---------------- 背景音床 ----------------

  /** 启动背景音床：按主题合成 8–12 秒循环的柔和长音（音量由 musicBus 控制） */
  startMusic(): void {
    if (this.disposed || !this.settings.music.enabled) return;
    if (!this.ctx || !this.unlocked || this.musicTimer !== null) return;
    this.ensureMusicBusGain();
    const scheduleChord = (): void => {
      const ctx = this.ctx;
      if (!ctx || !this.musicBus || this.disposed) return;
      const start = ctx.currentTime + 0.05;
      const chords = [
        [261.63, 329.63, 392],
        [293.66, 349.23, 440],
      ];
      for (let c = 0; c < 2; c += 1) {
        const chordStart = start + c * 4;
        for (const freq of chords[c]) {
          try {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, chordStart);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, chordStart);
            g.gain.linearRampToValueAtTime(0.12, chordStart + 1.2);
            g.gain.setValueAtTime(0.12, chordStart + 2.6);
            g.gain.exponentialRampToValueAtTime(0.0001, chordStart + 3.8);
            osc.connect(g);
            g.connect(this.musicBus);
            osc.start(chordStart);
            osc.stop(chordStart + 3.9);
            this.musicNodes.add(osc);
            osc.onended = () => {
              this.musicNodes.delete(osc);
              try {
                osc.disconnect();
                g.disconnect();
              } catch {
                // 忽略断开异常
              }
            };
          } catch {
            // 忽略单音调度异常
          }
        }
      }
    };
    const loopMs = 8000;
    scheduleChord();
    this.musicTimer = window.setInterval(scheduleChord, loopMs);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    for (const node of this.musicNodes) {
      try {
        node.stop();
      } catch {
        // 已停止则忽略
      }
    }
    this.musicNodes.clear();
  }

  private ensureMusicBusGain(): void {
    if (this.musicBus) this.musicBus.gain.value = clampNum(this.settings.music.volume, 0, 0.5);
  }

  // ---------------- 音量、静音、闪避与挂起 ----------------

  setMuted(muted: boolean): void {
    this.muted = !!muted;
    this.applyMasterGain(false);
    this.persistPreferences();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setVolume(volume: number): void {
    this.volume = clampNum(Number.isFinite(volume) ? volume : 0.6, 0, 1);
    this.applyMasterGain(false);
    this.persistPreferences();
  }

  getVolume(): number {
    return this.volume;
  }

  /** 旁白或结算期间压低主音量（amount 为相对当前音量的系数，0..1） */
  duck(amount: number, ms = 50): void {
    this.duckFactor = clampNum(amount, 0, 1);
    if (!this.master || !this.ctx) return;
    try {
      const tau = Math.max(0.01, ms / 1000 / 3);
      this.master.gain.setTargetAtTime(this.baseMasterGain(), this.ctx.currentTime, tau);
    } catch {
      // 忽略参数异常
    }
  }

  restore(): void {
    this.duckFactor = 1;
    if (!this.master || !this.ctx) return;
    try {
      this.master.gain.setTargetAtTime(this.baseMasterGain(), this.ctx.currentTime, 0.05);
    } catch {
      // 忽略参数异常
    }
  }

  /** 页面不可见时挂起音频上下文，节省电量 */
  suspend(): void {
    if (!this.ctx || !this.unlocked) return;
    try {
      void this.ctx.suspend().catch(() => undefined);
    } catch {
      // 忽略挂起异常
    }
  }

  resume(): void {
    if (!this.ctx || !this.unlocked) return;
    try {
      void this.ctx.resume().catch(() => undefined);
    } catch {
      // 忽略恢复异常
    }
  }

  now(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  activeVoices(): number {
    return this.voices.length;
  }

  /** 最近一次 play 调度的时刻（performance.now 口径，用于首反馈音效预算统计） */
  getLastSoundAt(): number | null {
    return this.lastSoundAt;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopMusic();
    for (const voice of [...this.voices]) {
      this.removeVoice(voice);
      for (const node of voice.nodes) {
        try {
          node.stop();
        } catch {
          // 忽略停止异常
        }
      }
    }
    this.voices = [];
    const ctx = this.ctx;
    this.ctx = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.master = null;
    this.compressor = null;
    this.unlocked = false;
    if (ctx) {
      try {
        void ctx.close().catch(() => undefined);
      } catch {
        // 忽略关闭异常
      }
    }
  }
}
