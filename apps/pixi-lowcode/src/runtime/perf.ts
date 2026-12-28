/**
 * 性能分级治理器：采样真实帧间隔（60 帧滑动窗口、每 30 帧计算 avg / P95），
 * 按滞回阈值自动升降档（tier 0–3），并向粒子、飘字、分辨率、滤镜与帧率上限提供系数。
 * 仅依赖 Pixi 的 Application 类型引用，不直接操作 DOM（调试面板除外）。
 */

import type { Application } from 'pixi.js';
import { createDefaultGameSettings } from '@/shared/defaults';
import type { PerfSettings, PerfTier } from '@/shared/types';

export interface PerfSnapshot {
  fps: number;
  avgFrameMs: number;
  p95FrameMs: number;
  tier: PerfTier;
  resolutionScale: number;
  particleFactor: number;
  floatTextFactor: number;
  maxFps: number;
  filtersDisabled: boolean;
  activeParticles: number;
  activeFloatTexts: number;
  activeVoices: number;
  lastFeedback: { visualMs: number | null; soundMs: number | null } | null;
  /** 最近一次页面转场的实际耗时（毫秒；未发生转场时为 null） */
  lastTransitionMs: number | null;
  /** 本会话最长一次页面转场的实际耗时（毫秒） */
  maxTransitionMs: number;
  lowFpsMs: number;
  highFpsMs: number;
  frames: number;
  visibility: 'visible' | 'hidden';
}

export interface PerfGovernorDeps {
  app: Application;
  settings?: Partial<PerfSettings>;
  initialTier?: PerfTier;
  debug: boolean;
  onTierChange: (tier: PerfTier, snap: PerfSnapshot) => void;
  onWake: () => void;
  /** 调试面板挂载宿主（?debug=perf 时追加 .plc-perf-hud） */
  host?: HTMLElement | null;
}

/** 合并性能设置：顶层覆盖 + initialTierRules 合并 */
function mergePerfSettings(base: PerfSettings, patch?: Partial<PerfSettings>): PerfSettings {
  if (!patch) return { ...base, initialTierRules: { ...base.initialTierRules } };
  return {
    ...base,
    ...patch,
    initialTierRules: { ...base.initialTierRules, ...(patch.initialTierRules ?? {}) },
  };
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now();
  return Date.now();
}

export class PerformanceGovernor {
  private deps: PerfGovernorDeps;
  private settings: PerfSettings;
  private tier: PerfTier;
  private perfLowActive = false;
  private projectionMode = false;
  private visibility: 'visible' | 'hidden' = 'visible';

  private buffer: Float32Array;
  private scratch: Float32Array;
  private bufferIndex = 0;
  private bufferCount = 0;
  private frames = 0;
  private lastTime = 0;
  private lastSampleAt = 0;
  private avgMs = 0;
  private p95Ms = 0;
  private fps = 0;

  private degradeAccumMs = 0;
  private recoverAccumMs = 0;
  private lastTierChangeAt = -1e9;
  private lastTransitionMs: number | null = null;
  private maxTransitionMs = 0;

  private liveProvider: (() => Partial<PerfSnapshot>) | null = null;
  private debugEl: HTMLDivElement | null = null;
  private debugAccumMs = 0;
  private disposed = false;

  constructor(deps: PerfGovernorDeps) {
    this.deps = deps;
    this.settings = mergePerfSettings(createDefaultGameSettings().perf, deps.settings);
    this.buffer = new Float32Array(Math.max(10, this.settings.windowFrames));
    this.scratch = new Float32Array(this.buffer.length);
    this.tier = deps.initialTier ?? this.detectInitialTier();
    if (deps.debug && deps.host) this.createDebugHud(deps.host);
  }

  /** 解析 URL 参数（?perf=low|high）与低端设备规则得出初始档位 */
  private detectInitialTier(): PerfTier {
    const rules = this.settings.initialTierRules;
    if (typeof window !== 'undefined' && window.location) {
      try {
        const perf = new URLSearchParams(window.location.search).get('perf');
        if (perf === 'low') {
          this.perfLowActive = true;
          return rules.perfLowTier;
        }
        if (perf === 'high') return rules.perfHighTier;
      } catch {
        // 忽略地址解析失败
      }
    }
    if (typeof navigator !== 'undefined') {
      const cores = (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency;
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (typeof cores === 'number' && cores > 0 && cores <= rules.maxHardwareConcurrency) return rules.lowEndTier;
      if (typeof memory === 'number' && memory > 0 && memory <= rules.maxDeviceMemoryGb) return rules.lowEndTier;
      if (connection?.saveData === true) return rules.lowEndTier;
    }
    return 0;
  }

  /** 记录一次页面转场的实际耗时（毫秒）：供调试面板展示与 reduced-motion 转场上限验收 */
  recordTransition(ms: number): void {
    if (this.disposed || !Number.isFinite(ms) || ms < 0) return;
    const value = Math.round(ms);
    this.lastTransitionMs = value;
    if (value > this.maxTransitionMs) this.maxTransitionMs = value;
  }

  /** 注入实时统计来源（活跃粒子 / 飘字 / 复音与首反馈耗时），供 snapshot 与调试面板展示 */
  setLiveProvider(provider: () => Partial<PerfSnapshot>): void {
    this.liveProvider = provider;
  }

  getSettings(): PerfSettings {
    return this.settings;
  }

  /** 每帧调用：返回钳制后的 dt（0..100ms）；内部采样真实帧间隔并维护滑动窗口 */
  sample(dtMs: number, rawDeltaMs: number): number {
    if (this.disposed) return dtMs;
    const clamped = Math.min(100, Math.max(0, dtMs));
    const now = nowMs();
    if (this.visibility === 'hidden') {
      this.lastTime = now;
      return clamped;
    }
    // 真实帧间隔优先用 performance.now() 差值，首帧或异常时回退 ticker 的 rawDeltaMs
    let sampleMs = rawDeltaMs > 0 ? rawDeltaMs : clamped || 16.67;
    if (this.lastTime > 0) {
      const real = now - this.lastTime;
      if (real > 0 && real < 1000) sampleMs = real;
    }
    this.lastTime = now;
    this.frames += 1;
    this.buffer[this.bufferIndex] = Math.max(0.1, sampleMs);
    this.bufferIndex = (this.bufferIndex + 1) % this.buffer.length;
    if (this.bufferCount < this.buffer.length) this.bufferCount += 1;

    if (this.frames % Math.max(1, this.settings.sampleEveryFrames) === 0) {
      this.computeStats();
      this.evaluateTier(sampleMs * Math.max(1, this.settings.sampleEveryFrames));
    }
    if (this.debugEl) {
      this.debugAccumMs += sampleMs;
      if (this.debugAccumMs >= 500) {
        this.debugAccumMs = 0;
        this.renderDebugHud();
      }
    }
    return clamped;
  }

  /** 计算窗口内平均帧耗时与 P95（复用预分配数组，零分配） */
  private computeStats(): void {
    const count = this.bufferCount;
    if (count <= 0) return;
    let sum = 0;
    for (let i = 0; i < count; i += 1) sum += this.buffer[i];
    this.avgMs = sum / count;
    this.fps = this.avgMs > 0 ? 1000 / this.avgMs : 0;
    // 插入排序拷贝后的数组求 P95
    const list = this.scratch.subarray(0, count);
    list.set(this.buffer.subarray(0, count));
    for (let i = 1; i < count; i += 1) {
      const value = list[i];
      let j = i - 1;
      while (j >= 0 && list[j] > value) {
        list[j + 1] = list[j];
        j -= 1;
      }
      list[j + 1] = value;
    }
    const index = Math.min(count - 1, Math.max(0, Math.ceil(count * 0.95) - 1));
    this.p95Ms = list[index];
  }

  /** 按滞回阈值决定降档 / 回升：降级 2s、回升 5s、冷却 2s、不跳档 */
  private evaluateTier(accumMs: number): void {
    if (!this.settings.enabled) return;
    const t = nowMs();
    const degraded = this.avgMs > this.settings.avgDegradeMs || this.p95Ms > this.settings.p95DegradeMs;
    const recovered = this.avgMs < this.settings.avgRecoverMs;
    if (degraded) {
      this.degradeAccumMs += accumMs;
      this.recoverAccumMs = 0;
    } else if (recovered) {
      this.recoverAccumMs += accumMs;
      this.degradeAccumMs = 0;
    } else {
      this.degradeAccumMs = 0;
      this.recoverAccumMs = 0;
    }
    const cooldownOk = t - this.lastTierChangeAt >= this.settings.tierChangeCooldownMs;
    if (this.degradeAccumMs >= this.settings.degradeSustainMs && cooldownOk && this.tier < 3) {
      this.applyTier((this.tier + 1) as PerfTier, t);
    } else if (this.recoverAccumMs >= this.settings.recoverSustainMs && cooldownOk && this.tier > 0) {
      this.applyTier((this.tier - 1) as PerfTier, t);
    }
  }

  private applyTier(tier: PerfTier, at: number): void {
    this.tier = tier;
    this.lastTierChangeAt = at;
    this.degradeAccumMs = 0;
    this.recoverAccumMs = 0;
    try {
      this.deps.onTierChange(tier, this.snapshot());
    } catch {
      // 回调异常不影响采样
    }
    this.deps.onWake();
  }

  getTier(): PerfTier {
    return this.tier;
  }

  /** 强制切换档位（window.__plcPerf.forceTier 或测试使用） */
  forceTier(tier: PerfTier): void {
    const next = (tier === 0 || tier === 1 || tier === 2 || tier === 3 ? tier : 0) as PerfTier;
    this.applyTier(next, nowMs());
    if (this.debugEl) this.renderDebugHud();
  }

  /** 重置采样窗口并回到初始档位（window.__plcPerf.reset） */
  reset(): void {
    this.buffer.fill(0);
    this.bufferIndex = 0;
    this.bufferCount = 0;
    this.frames = 0;
    this.lastTime = 0;
    this.avgMs = 0;
    this.p95Ms = 0;
    this.fps = 0;
    this.degradeAccumMs = 0;
    this.recoverAccumMs = 0;
    this.lastTierChangeAt = -1e9;
    this.lastTransitionMs = null;
    this.maxTransitionMs = 0;
    this.applyTier(this.detectInitialTier(), nowMs());
  }

  getResolutionScale(): number {
    switch (this.tier) {
      case 1:
        return this.settings.tier1ResolutionScale;
      case 2:
        return this.settings.tier2ResolutionScale;
      case 3:
        return this.settings.tier3ResolutionScale;
      default:
        return 1;
    }
  }

  /** 粒子系数：tier 0/1 为 1，tier 2 / 3 按设置递减，投影模式再乘投影系数 */
  getParticleFactor(): number {
    let factor = 1;
    if (this.tier === 2) factor = this.settings.tier2ParticleFactor;
    else if (this.tier >= 3) factor = this.settings.tier3ParticleFactor;
    if (this.projectionMode) factor *= this.settings.projectionParticleFactor;
    return Math.max(0, Math.min(1, factor));
  }

  /** 飘字系数：tier 0/1 为 1，tier 2 为 0.75，tier 3 为 0.5 */
  getFloatTextFactor(): number {
    if (this.tier === 2) return this.settings.tier2FloatTextFactor;
    if (this.tier >= 3) return this.settings.tier3FloatTextFactor;
    return 1;
  }

  /** 帧率上限：tier3 与 ?perf=low 的 tier2 起生效，其余 0（不限） */
  getMaxFps(): number {
    if (this.tier >= this.settings.filtersDisabledFromTier) return this.settings.tier3MaxFps;
    if (this.perfLowActive && this.tier >= 2) return this.settings.tier3MaxFps;
    return 0;
  }

  /** 仅 tier ≥ filtersDisabledFromTier（默认 3）时禁用动态滤镜 */
  filtersDisabled(): boolean {
    return this.tier >= this.settings.filtersDisabledFromTier;
  }

  /** 投影模式：粒子系数再乘 0.6（不降档） */
  setProjectionMode(on: boolean): void {
    this.projectionMode = !!on;
  }

  isProjectionMode(): boolean {
    return this.projectionMode;
  }

  /** 标签页可见性变化：隐藏时暂停采样累计，可见时重置时间基准并唤醒渲染 */
  onVisibility(hidden: boolean): void {
    const next = hidden ? 'hidden' : 'visible';
    if (this.visibility === next) return;
    this.visibility = next;
    this.lastTime = 0;
    this.degradeAccumMs = 0;
    this.recoverAccumMs = 0;
    if (!hidden) this.deps.onWake();
  }

  snapshot(): PerfSnapshot {
    const base: PerfSnapshot = {
      fps: Math.round(this.fps * 10) / 10,
      avgFrameMs: Math.round(this.avgMs * 100) / 100,
      p95FrameMs: Math.round(this.p95Ms * 100) / 100,
      tier: this.tier,
      resolutionScale: this.getResolutionScale(),
      particleFactor: this.getParticleFactor(),
      floatTextFactor: this.getFloatTextFactor(),
      maxFps: this.getMaxFps(),
      filtersDisabled: this.filtersDisabled(),
      activeParticles: 0,
      activeFloatTexts: 0,
      activeVoices: 0,
      lastFeedback: null,
      lastTransitionMs: this.lastTransitionMs,
      maxTransitionMs: this.maxTransitionMs,
      lowFpsMs: Math.round(this.degradeAccumMs),
      highFpsMs: Math.round(this.recoverAccumMs),
      frames: this.frames,
      visibility: this.visibility,
    };
    if (this.liveProvider) {
      try {
        const live = this.liveProvider();
        if (live.activeParticles !== undefined) base.activeParticles = live.activeParticles;
        if (live.activeFloatTexts !== undefined) base.activeFloatTexts = live.activeFloatTexts;
        if (live.activeVoices !== undefined) base.activeVoices = live.activeVoices;
        if (live.lastFeedback !== undefined) base.lastFeedback = live.lastFeedback;
      } catch {
        // 忽略实时统计读取异常
      }
    }
    return base;
  }

  // ---------------- 调试面板（?debug=perf） ----------------

  private createDebugHud(host: HTMLElement): void {
    try {
      const el = document.createElement('div');
      el.className = 'plc-perf-hud';
      el.setAttribute('aria-hidden', 'true');
      host.appendChild(el);
      this.debugEl = el;
      this.renderDebugHud();
    } catch {
      this.debugEl = null;
    }
  }

  private renderDebugHud(): void {
    if (!this.debugEl) return;
    const snap = this.snapshot();
    const fb = snap.lastFeedback;
    const lines = [
      `fps ${snap.fps.toFixed(1)} · avg ${snap.avgFrameMs.toFixed(1)}ms · p95 ${snap.p95FrameMs.toFixed(1)}ms`,
      `tier ${snap.tier} · 分辨率 ×${snap.resolutionScale} · 粒子 ×${snap.particleFactor.toFixed(2)} · 飘字 ×${snap.floatTextFactor.toFixed(2)} · maxFps ${snap.maxFps || '不限'}`,
      `粒子 ${snap.activeParticles} · 飘字 ${snap.activeFloatTexts} · 复音 ${snap.activeVoices}`,
      `首反馈 visual ${fb?.visualMs ?? '—'}ms · sound ${fb?.soundMs ?? '—'}ms · 转场 ${snap.lastTransitionMs ?? '—'}ms（最大 ${snap.maxTransitionMs}ms）`,
    ];
    this.debugEl.textContent = lines.join('\n');
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    try {
      this.debugEl?.remove();
    } catch {
      // 忽略移除异常
    }
    this.debugEl = null;
    this.liveProvider = null;
  }
}
