/**
 * 反馈调度器（FeedbackDirector）：把 GameEvent 映射为反馈配方并分通道执行——
 * 声音同帧调度（≤70ms 出声）、视觉进入队列错峰 80–120ms（首反馈 ≤100ms）、
 * 读屏播报按里程碑节流 ≥400ms。遵循 calm / off 动效档位与投影模式设置。
 */

import {
  comboRecipeFor,
  resolveFeedbackRecipe,
  type FeedbackEventType,
  type FeedbackRecipe,
} from '@/shared/feedbackPresets';
import type { ClassroomSettings, FeedbackSettings, Id, MotionLevel, OutcomeReport, SoundSettings } from '@/shared/types';
import type { AudioEngine } from './audioEngine';
import type { GameEvent, GameSnapshot } from './gameState';
import type { JuiceFx } from './juiceFx';
import type { ProgressHUD } from './hud';
import type { NodeView } from './types';

export interface FeedbackDeps {
  juice: JuiceFx;
  audio: AudioEngine;
  hud: ProgressHUD;
  /** 写入读屏实时区（.plc-sr-status，assertive/polite 独立区域） */
  announce: (text: string, priority?: 'polite' | 'assertive') => void;
  /** 写入 HUD 读屏状态（.plc-sr-hud，role=status） */
  announceStatus: (text: string) => void;
  settings: { feedback: FeedbackSettings; sound: SoundSettings; classroom: ClassroomSettings };
  isReducedMotion: () => boolean;
  motionLevel: () => MotionLevel;
  onWake: () => void;
  viewResolver: (nodeId: Id) => NodeView | null;
  toDesignCoords: (clientX: number, clientY: number) => { x: number; y: number };
  /** 计算节点中心的设计坐标（供粒子 / 飘字定位） */
  designCenterOf?: (view: NodeView) => { x: number; y: number } | null;
  /** 画布尺寸（无节点位置时的兜底爆点） */
  canvas?: { width: number; height: number };
}

export interface FeedbackContext {
  nodeId?: Id;
  x?: number;
  y?: number;
  source?: 'node' | 'page' | 'system';
}

interface PendingItem {
  atMs: number;
  run: () => void;
}

type EventMapping = {
  type: FeedbackEventType;
  /** 覆盖强度档位（重试答对走 light 配方） */
  intensity?: 'light' | 'heavy';
  combo?: number;
};

/** 把 GameEvent 映射为反馈配方事件类型；不需要反馈的事件返回 null */
function mapEvent(event: GameEvent): EventMapping | null {
  switch (event.type) {
    case 'questionCorrect':
      return { type: 'correct', intensity: event.firstTry ? undefined : 'light' };
    case 'questionWrong':
      return { type: 'wrong' };
    case 'questionHint':
      return { type: 'hint' };
    case 'questionReveal':
      return { type: 'reveal' };
    case 'comboMilestone':
      return { type: 'combo', combo: event.combo };
    case 'levelUp':
      return { type: 'levelUp' };
    case 'starEarned':
      return { type: 'star' };
    case 'badgeEarned':
      return { type: 'badge' };
    case 'pathNodeComplete':
      return { type: 'pathComplete' };
    case 'buttonPress':
      return { type: 'buttonPress' };
    case 'reveal':
      return { type: 'reveal' };
    case 'pageEnter':
      return { type: 'pageEnter' };
    case 'chapter':
      return { type: 'chapter' };
    case 'timerTick':
      return { type: 'timerTick' };
    case 'timerEnd':
      return { type: 'timerEnd' };
    case 'guideSay':
      return { type: 'guide' };
    case 'resultsSkip':
      return { type: 'skip' };
    default:
      // resultsOpen / sessionEnd 由结算覆盖层统一处理（含全屏彩纸与播报），此处不重复播放
      return null;
  }
}

/** 生成里程碑 / 结果的读屏播报文本 */
function announceText(event: GameEvent): string {
  switch (event.type) {
    case 'questionCorrect':
      return event.xp > 0 ? `答对了，加 ${event.xp} 经验` : '答对了';
    case 'questionWrong':
      return event.attemptsLeft > 0 ? `再想想，还有 ${event.attemptsLeft} 次机会` : '再想想';
    case 'questionHint':
      return event.text ? `提示：${event.text}` : '已显示提示';
    case 'questionReveal':
      return `答案：${event.answer}`;
    case 'comboMilestone':
      return `${event.combo} 连击，得分倍率 ${event.multiplier} 倍`;
    case 'levelUp':
      return `升级到 Lv.${event.to}，当前 ${event.xp} 经验`;
    case 'badgeEarned':
      return `获得徽章：${event.name}`;
    case 'pathNodeComplete':
      return `完成学习路径节点 ${event.index + 1} / ${event.total}`;
    case 'starEarned':
      return `获得 ${event.stars} 星`;
    case 'timerEnd':
      return '时间到';
    case 'guideSay':
      return `引导：${event.text}`;
    case 'chapter':
      return `第 ${event.index} 章 ${event.title}`;
    default:
      return '';
  }
}

function nowPerf(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now();
  return Date.now();
}

export class FeedbackDirector {
  private deps: FeedbackDeps;
  private settings: FeedbackDeps['settings'];
  private level: MotionLevel = 'full';
  private queue: PendingItem[] = [];
  private throttle = new Map<string, number>();
  private lastA11yAt = -1e9;
  private lastVisualScheduledAt = -1e9;
  private lastVisualMs: number | null = null;
  private lastSoundMs: number | null = null;
  private disposed = false;

  constructor(deps: FeedbackDeps) {
    this.deps = deps;
    this.settings = deps.settings;
    this.level = deps.motionLevel();
    this.syncJuicePolicy();
  }

  /** 处理 GameEvent（只读，不改状态）；内部按配方入队或立即执行 */
  dispatch(event: GameEvent, ctx: FeedbackContext = {}): void {
    if (this.disposed) return;
    const mapping = mapEvent(event);
    if (!mapping) return;
    const now = nowPerf();
    const nodeId = ctx.nodeId ?? ('nodeId' in event && typeof event.nodeId === 'string' ? event.nodeId : '');
    const throttleMs = this.settings.feedback.throttleMs;
    // 同一交互 100ms 内合并，避免连点造成反馈风暴
    if (nodeId) {
      const key = `${nodeId}:${mapping.type}`;
      const last = this.throttle.get(key) ?? -1e9;
      if (now - last < throttleMs) return;
      this.throttle.set(key, now);
      if (this.throttle.size > 200) this.throttle.clear();
    }
    const level = this.level;
    // 动效 off：丢弃视觉与声音，仅保留读屏文本更新
    if (level === 'off') {
      this.maybeAnnounce(event, mapping, 0);
      return;
    }
    const opts = {
      intensity: mapping.intensity ?? this.settings.feedback.intensity,
      projectionMode: this.settings.classroom.projectionMode,
      enabled: this.settings.feedback.enabled,
    };
    // 反馈起点标记：与 plc-feedback-visual / plc-feedback-sound 构成首反馈耗时链路
    try {
      if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
        performance.mark('plc-feedback-start');
      }
    } catch {
      // 忽略标记异常
    }
    const recipe =
      mapping.type === 'combo' && mapping.combo
        ? comboRecipeFor(mapping.combo, opts)
        : resolveFeedbackRecipe(mapping.type, opts);

    // 声音：同帧调度，预算 ≤ soundBudgetMs
    if (this.settings.sound.enabled && recipe?.sound.cue) {
      // 普通翻页音效只在实际发生转场时播放，由播放器在转场完成时直接触发
      if (!(mapping.type === 'pageEnter')) {
        const t0 = nowPerf();
        this.deps.audio.play(recipe.sound.cue, { delayMs: recipe.sound.delayMs });
        try {
          if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
            performance.mark('plc-feedback-sound');
          }
        } catch {
          // 忽略标记异常
        }
        this.lastSoundMs = Math.max(0, Math.round((nowPerf() - t0) * 10) / 10);
      }
    }

    this.maybeAnnounce(event, mapping, recipe?.a11y.throttleMs ?? 400);

    if (!recipe) return;
    // 视觉配方错峰：同帧连续视觉事件至少间隔 80–120ms
    let delay = 0;
    if (this.lastVisualScheduledAt > -1e8) {
      const since = now - this.lastVisualScheduledAt;
      if (since >= 0 && since < 80) delay = 120 - since;
    }
    this.lastVisualScheduledAt = now + delay;
    const runVisual = (): void => {
      if (this.disposed) return;
      this.executeVisual(event, recipe, ctx, level);
    };
    if (delay <= 0) runVisual();
    else this.queue.push({ atMs: delay, run: runVisual });
  }

  /** 读屏播报：只对里程碑与结果类事件写 HUD 读屏状态，节流 ≥400ms */
  private maybeAnnounce(event: GameEvent, mapping: EventMapping, throttleMs: number): void {
    if (mapping.type === 'pageEnter' || mapping.type === 'buttonPress' || mapping.type === 'skip') return;
    const text = announceText(event);
    if (!text) return;
    const now = nowPerf();
    const gap = Math.max(400, throttleMs);
    if (now - this.lastA11yAt < gap) return;
    this.lastA11yAt = now;
    try {
      this.deps.announceStatus(text);
    } catch {
      // 忽略播报异常
    }
  }

  /** 执行一次视觉反馈：粒子 / 飘字 / 弹性 / 闪色 / 屏震，按 calm 档位裁剪 */
  private executeVisual(
    event: GameEvent,
    recipe: FeedbackRecipe,
    ctx: FeedbackContext,
    level: MotionLevel,
  ): void {
    const t0 = nowPerf();
    const juice = this.deps.juice;
    const feedback = this.settings.feedback;
    const shakeEnabled = feedback.screenShake.enabled && !this.settings.classroom.projectionMode;
    const nodeId = ctx.nodeId ?? ('nodeId' in event && typeof event.nodeId === 'string' ? event.nodeId : '');
    const view = nodeId ? this.deps.viewResolver(nodeId) : null;
    const pos = this.resolvePosition(ctx, view);
    const calm = level === 'calm';
    const visual = recipe.visual;
    const calmCfg = recipe.calm;

    // 弹性缩放（作用于节点视图）
    if (visual.elastic && view && feedback.elasticScale) {
      if (calm) {
        if (calmCfg.elastic > 0) juice.elastic(nodeId, view, { scale: calmCfg.elastic, durationMs: visual.elastic.durationMs });
      } else {
        juice.elastic(nodeId, view, { scale: visual.elastic.scale, durationMs: visual.elastic.durationMs });
      }
    }

    // 闪色描边
    if (visual.flash && view && feedback.flash) {
      juice.flash(view, visual.flash.color, visual.flash.durationMs);
    }

    // 粒子
    const particlesEnabled = feedback.particles.enabled;
    if (particlesEnabled && visual.particles) {
      const count = calm ? calmCfg.particles : visual.particles.count;
      if (count > 0) {
        juice.burst(pos.x, pos.y, {
          kind: visual.particles.kind,
          count,
          spreadDeg: visual.particles.spreadDeg,
          durationMs: visual.particles.durationMs,
          colors: this.particleColors(event),
        });
      }
    }

    // 飘字
    if (feedback.floatText.enabled && visual.floatText) {
      const text = this.floatTextFor(event, recipe);
      if (text) {
        if (calm) {
          if (calmCfg.floatText === 'static') {
            juice.floatText(text, pos.x, pos.y - 24, {
              risePx: 0,
              durationMs: 150,
              color: this.floatColor(event),
              fontSize: this.floatFontSize(event),
            });
          }
        } else {
          juice.floatText(text, pos.x, pos.y - 24, {
            risePx: visual.floatText.risePx,
            durationMs: visual.floatText.durationMs,
            color: this.floatColor(event),
            fontSize: this.floatFontSize(event),
          });
        }
      }
    }

    // 屏震（默认关闭；开启后受设置系数与 calm 档位约束）
    if (visual.shake && shakeEnabled && !calm && calmCfg.shake === 0) {
      juice.shake(visual.shake.trauma, Math.min(feedback.screenShake.maxOffsetPx, visual.shake.maxOffsetPx));
    }

    // 全屏边缘光：答错红色，升级 / 徽章 / 高连击金色；calm 与 off 不触发
    if (level === 'full' && this.deps.hud.pulseEdge) {
      if (event.type === 'questionWrong') this.deps.hud.pulseEdge('wrong');
      else if (event.type === 'levelUp' || event.type === 'badgeEarned' || (event.type === 'comboMilestone' && event.combo >= 6)) {
        this.deps.hud.pulseEdge('hit');
      }
    }

    try {
      if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
        performance.mark('plc-feedback-visual');
      }
    } catch {
      // 忽略标记异常
    }
    const elapsed = Math.max(0, Math.round((nowPerf() - t0) * 10) / 10);
    this.lastVisualMs = elapsed;
  }

  /** 生成飘字文案：答对显示 ✓ +得分 / +XP，答错显示 ✗ 再想想 */
  private floatTextFor(event: GameEvent, recipe: FeedbackRecipe): string | null {
    const icon = recipe.visual.floatText?.icon ?? 'none';
    switch (event.type) {
      case 'questionCorrect': {
        if (!this.settings.feedback.showFloatingXp) return icon === 'check' ? '✓' : null;
        const parts: string[] = [];
        if (event.points > 0) parts.push(`+${event.points}`);
        if (event.xp > 0) parts.push(`+${event.xp} XP`);
        return parts.length > 0 ? `✓ ${parts.join(' · ')}` : '✓ 答对了';
      }
      case 'questionWrong':
        return '✗ 再想想';
      case 'comboMilestone':
        return `${event.combo} 连击 ×${event.multiplier}`;
      case 'levelUp':
        return `升级 Lv.${event.to}`;
      case 'badgeEarned':
        return `徽章：${event.name}`;
      case 'pathNodeComplete':
        return `节点完成 ${event.index + 1}/${event.total}`;
      default:
        return null;
    }
  }

  private floatColor(event: GameEvent): string {
    if (event.type === 'questionWrong') return '#FF8A80';
    if (event.type === 'questionCorrect') return '#7CF0C4';
    return '#F4B740';
  }

  /** 按事件类型给出飘字字号：答对 / 答错 / 连击 / 升级徽章分级，投影模式整体 +4 */
  private floatFontSize(event: GameEvent): number {
    const bump = this.settings.classroom.projectionMode ? 4 : 0;
    switch (event.type) {
      case 'questionCorrect':
        return 32 + bump;
      case 'questionWrong':
        return 30 + bump;
      case 'comboMilestone':
        return (event.combo >= 6 ? 36 : 32) + bump;
      case 'levelUp':
      case 'badgeEarned':
        return 36 + bump;
      case 'pathNodeComplete':
        return 30 + bump;
      default:
        return 30 + bump;
    }
  }

  /** 按事件类型给出粒子配色，让答对（青绿）、答错（珊瑚红）与升级连击（金青）有色彩区分 */
  private particleColors(event: GameEvent): string[] | undefined {
    switch (event.type) {
      case 'questionCorrect':
        return ['#7CF0C4', '#F4B740', '#5FD3C4', '#FFFFFF'];
      case 'questionWrong':
        return ['#FF8A80', '#FFB4A8', '#FFFFFF'];
      case 'comboMilestone':
      case 'levelUp':
      case 'badgeEarned':
      case 'starEarned':
        return ['#F4B740', '#FFD86B', '#5FD3C4', '#FFFFFF'];
      case 'pathNodeComplete':
        return ['#7CF0C4', '#5FD3C4', '#F4B740', '#FFFFFF'];
      default:
        return undefined;
    }
  }

  /** 解析反馈位置：优先指针坐标，其次节点中心，最后画布中心 */
  private resolvePosition(ctx: FeedbackContext, view: NodeView | null): { x: number; y: number } {
    if (typeof ctx.x === 'number' && typeof ctx.y === 'number') return { x: ctx.x, y: ctx.y };
    if (view && this.deps.designCenterOf) {
      const center = this.deps.designCenterOf(view);
      if (center) return center;
    }
    const canvas = this.deps.canvas ?? { width: 1920, height: 1080 };
    return { x: canvas.width / 2, y: canvas.height / 2 };
  }

  /** 每帧推进：出队到期的错峰视觉项并推进 JuiceFx；返回是否有活动项 */
  advance(dtMs: number): void {
    if (this.disposed) return;
    if (this.queue.length > 0) {
      // 倒序处理，允许执行过程中追加新项
      for (let i = this.queue.length - 1; i >= 0; i -= 1) {
        const item = this.queue[i];
        item.atMs -= dtMs;
      }
      let guard = 0;
      while (guard < 16) {
        guard += 1;
        const index = this.queue.findIndex((item) => item.atMs <= 0);
        if (index < 0) break;
        const [item] = this.queue.splice(index, 1);
        try {
          item.run();
        } catch {
          // 单个视觉项异常不影响后续
        }
      }
    }
    this.deps.juice.advance(dtMs);
  }

  isBusy(): boolean {
    return !this.disposed && (this.queue.length > 0 || this.deps.juice.isBusy());
  }

  /** 切页 / 重开时清理：transient 只清队列，all 同时清空正在播放的特效 */
  clear(scope: 'transient' | 'all' = 'transient'): void {
    this.queue = [];
    this.throttle.clear();
    if (scope === 'all') this.deps.juice.clear();
  }

  /** 更新设置与动效档位，并同步粒子 / 飘字上限到 JuiceFx */
  setSettings(next: FeedbackDeps['settings'], level: MotionLevel): void {
    this.settings = next;
    this.level = level;
    this.syncJuicePolicy();
  }

  /** 性能档位变化后刷新粒子 / 飘字上限（由播放器在 onTierChange 中调用） */
  refreshPolicy(): void {
    this.syncJuicePolicy();
  }

  /** 把反馈设置与性能系数同步到 JuiceFx 策略 */
  private syncJuicePolicy(): void {
    this.deps.juice.applyFeedbackSettings(this.settings.feedback);
  }

  stats(): { particles: number; floatTexts: number; lastVisualMs: number | null; lastSoundMs: number | null; queue: number } {
    const active = this.deps.juice.active();
    return {
      particles: active.particles,
      floatTexts: active.floatTexts,
      lastVisualMs: this.lastVisualMs,
      lastSoundMs: this.lastSoundMs,
      queue: this.queue.length,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.queue = [];
    this.throttle.clear();
  }
}
