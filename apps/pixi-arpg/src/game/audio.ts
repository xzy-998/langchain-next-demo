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

// 使用 Web Audio 实时合成全部音效，避免引入外部音频资源。
export class AudioKit {
  muted: boolean;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  // 在首次用户交互时创建并恢复音频上下文，满足浏览器自动播放策略。
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.5;
        this.master.connect(this.ctx.destination);
        const length = Math.floor(this.ctx.sampleRate * 1.2);
        const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let index = 0; index < length; index += 1) {
          channel[index] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // 音频不可用时保持游戏静默运行。
    }
  }

  // 切换静音状态并立即作用于主音量。
  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.02);
    }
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

  // 按名称播放对应的合成音效。
  play(name: SfxName): void {
    if (this.muted) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state === 'closed') return;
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
}
