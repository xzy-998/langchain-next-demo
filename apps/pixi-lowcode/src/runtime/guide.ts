/**
 * 引导角色调度（GuideDirector）：以 DOM 气泡呈现引导角色与对话文本，
 * 支持进入页面 / 点击节点 / 延时 / 答题后 / 手动五类触发、逐字打字机、自动推进、
 * 跳过与仅一次、手动触发入口、读屏播报，以及舒缓 / 关闭动效档位下的即时全显降级。
 * 气泡位于 .plc-guide-layer（z-index 低于结算与空白屏），不占用 Pixi 舞台图层。
 */

import { guideAutoMs } from '../shared/gameRules';
import { contrastRatio } from '../shared/themePresets';
import type { GameSettings, GuideCharacter, GuideConfig, GuideSettings, GuideStep, Page, Project } from '../shared/types';

/** 进入页面时传入的上下文：页面序号与当前游戏化设置 */
export interface GuideEnterContext {
  pageIndex: number;
  game: GameSettings;
  isFirstVisit?: boolean;
}

/** 引导运行时快照：供 window.__plcGame 与端到端测试读取 */
export interface GuideSnapshot {
  open: boolean;
  stepId: string | null;
  text: string;
  typed: number;
  typing: boolean;
  queued: number;
  pendingManual: number;
  total: number;
}

/** 引导调度依赖：宿主根元素、素材（头像图片）、播报与音效回调、动效档位查询 */
export interface GuideDeps {
  host: HTMLElement;
  assets: Project['assets'];
  announce: (text: string) => void;
  playCue: (cue: 'guide') => void;
  isCalm: () => boolean;
  isOff: () => boolean;
  onWake: () => void;
}

/** 当前正在显示的气泡状态 */
interface ActiveGuide {
  step: GuideStep;
  el: HTMLDivElement;
  textEl: HTMLDivElement;
  nextBtn: HTMLButtonElement;
  chars: string[];
  typed: number;
  typing: boolean;
  typingTimer: number | null;
  autoTimer: number | null;
  shownAt: number;
}

/** 默认头像占位（头像类型为内置图标时使用的中性星形，避免额外资源） */
const GUIDE_ICON_SVG = '<svg viewBox="0 0 24 24" width="56%" height="56%" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>';

export class GuideDirector {
  private deps: GuideDeps;
  private layer: HTMLDivElement | null = null;
  private launcher: HTMLButtonElement | null = null;
  private settings: GuideSettings | null = null;
  private pageGuide: GuideConfig | null = null;
  private pageSteps: GuideStep[] = [];
  private character: GuideCharacter | null = null;
  /** 本页已安排或已展示的步骤（防止同一页重复触发） */
  private fired: Set<string> = new Set();
  /** 会话内已展示过的一次性步骤（once = true） */
  private seen: Set<string> = new Set();
  private queue: GuideStep[] = [];
  /** 等待点击节点或答题事件触发的步骤 */
  private pending: GuideStep[] = [];
  /** 等待手动触发的步骤（通过左下角「查看引导」按钮唤起） */
  private pendingManual: GuideStep[] = [];
  private delayTimers: number[] = [];
  private active: ActiveGuide | null = null;
  private calm = false;
  private disposed = false;

  constructor(deps: GuideDeps) {
    this.deps = deps;
    this.ensureLayer();
  }

  /** 创建引导层与手动触发按钮（仅在首次构造时执行） */
  private ensureLayer(): void {
    if (this.layer) return;
    const layer = document.createElement('div');
    layer.className = 'plc-guide-layer';
    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'plc-guide-launcher plc-hidden';
    launcher.textContent = '查看引导';
    launcher.setAttribute('aria-label', '打开引导提示');
    launcher.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.activateManual();
    });
    layer.appendChild(launcher);
    this.deps.host.appendChild(layer);
    this.layer = layer;
    this.launcher = launcher;
  }

  /** 解析当前页生效的角色：优先页面选择的角色，找不到时回退默认角色 */
  private resolveCharacter(characterId: string, settings: GuideSettings): GuideCharacter | null {
    const list: GuideCharacter[] = [settings.defaultCharacter, ...(settings.characters ?? [])].filter(Boolean);
    return list.find((item) => item.id === characterId) ?? settings.defaultCharacter ?? list[0] ?? null;
  }

  /** 进入页面：收集本页引导步骤并按触发类型入队、安排定时器或等待事件 */
  enterPage(page: Page, ctx: GuideEnterContext): void {
    if (this.disposed) return;
    this.dismiss();
    this.delayTimers = [];
    this.fired = new Set();
    this.pageGuide = null;
    this.pageSteps = [];
    this.character = null;
    this.settings = ctx?.game?.guide ?? null;
    this.calm = this.deps.isCalm();
    const settings = this.settings;
    const config = page.guide && page.guide.enabled !== false ? page.guide : null;
    // 全局引导开关与页面级配置需同时启用；页面在隐藏清单中时不展示
    if (!ctx?.game?.enabled || !settings || !settings.enabled || !config) {
      this.updateLauncher();
      return;
    }
    if (settings.hideOnPages.includes(page.id)) {
      this.updateLauncher();
      return;
    }
    const steps = (config.steps ?? []).filter((step) => !!step && typeof step.id === 'string');
    this.pageGuide = config;
    this.pageSteps = steps;
    this.character = this.resolveCharacter(config.characterId, settings);
    const enterQueue: GuideStep[] = [];
    for (const step of steps) {
      if (step.once && this.seen.has(step.id)) continue;
      const trigger = step.trigger;
      if (!trigger) continue;
      if (trigger.kind === 'pageEnter') {
        enterQueue.push(step);
      } else if (trigger.kind === 'afterMs') {
        const delay = Math.max(0, Math.min(60000, Math.round(trigger.ms)));
        const timer = window.setTimeout(() => {
          this.delayTimers = this.delayTimers.filter((id) => id !== timer);
          if (!this.disposed) this.enqueue(step);
        }, delay);
        this.delayTimers.push(timer);
      } else if (trigger.kind === 'manual') {
        this.pendingManual.push(step);
      } else {
        this.pending.push(step);
      }
    }
    this.queue.push(...enterQueue);
    this.updateLauncher();
    this.pump();
  }

  /** 页面内事件通知：点击节点（nodeId）或答题结果（correct）匹配待触发步骤并入队 */
  notify(kind: 'click' | 'answer', payload: { nodeId?: string; correct?: boolean }): void {
    if (this.disposed || !this.pageGuide || this.pageSteps.length === 0) return;
    const matched: GuideStep[] = [];
    const rest: GuideStep[] = [];
    for (const step of this.pending) {
      const trigger = step.trigger;
      let hit = false;
      if (kind === 'click' && trigger && trigger.kind === 'click') {
        if (!trigger.nodeId || trigger.nodeId === payload.nodeId) hit = true;
      } else if (kind === 'answer' && trigger && trigger.kind === 'afterAnswer') {
        hit = !!trigger.correct === !!payload.correct;
      }
      if (hit && !this.fired.has(step.id)) matched.push(step);
      else rest.push(step);
    }
    this.pending = rest;
    for (const step of matched) this.enqueue(step);
  }

  /** 步骤入队：一次性步骤已展示过或本页已触发过则忽略；无活动气泡时立即展示 */
  private enqueue(step: GuideStep): void {
    if (this.disposed) return;
    if (this.fired.has(step.id)) return;
    if (step.once && this.seen.has(step.id)) return;
    this.fired.add(step.id);
    const manualIndex = this.pendingManual.findIndex((item) => item.id === step.id);
    if (manualIndex >= 0) this.pendingManual.splice(manualIndex, 1);
    this.queue.push(step);
    this.updateLauncher();
    this.pump();
  }

  /** 从队列取出下一步并展示；已有活动气泡时保持等待 */
  private pump(): void {
    if (this.disposed || this.active) return;
    const next = this.queue.shift();
    if (!next) {
      this.updateLauncher();
      return;
    }
    this.show(next);
  }

  /** 创建气泡 DOM 并开始打字机与自动推进计时 */
  private show(step: GuideStep): void {
    const settings = this.settings;
    const character = this.character;
    if (!settings || !character || !this.layer) return;
    if (step.once) this.seen.add(step.id);
    const ordinal = this.pageSteps.indexOf(step);
    const total = this.pageSteps.length;
    const indexLabel = ordinal >= 0 ? ordinal + 1 : 1;
    const root = document.createElement('div');
    root.className = `plc-guide plc-guide-pos-${character.position || 'left'}`;
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', '引导提示');
    root.dataset.stepId = step.id;
    // 角色主色统一来源：头像底色、气泡光环、名字圆点与「下一步」按钮共用同一强调色
    const accent = character.accent || settings.defaultCharacter?.accent || '#F4B740';
    root.style.setProperty('--plc-guide-accent', accent);
    // 角色头像圆底
    const charEl = document.createElement('div');
    charEl.className = 'plc-guide-char';
    const size = Math.max(48, Math.min(160, Math.round(character.size || 96)));
    charEl.style.width = `${size}px`;
    charEl.style.height = `${size}px`;
    charEl.style.background = accent;
    const avatarEl = document.createElement('div');
    avatarEl.className = 'plc-guide-avatar';
    avatarEl.setAttribute('aria-hidden', 'true');
    avatarEl.style.fontSize = `${Math.round(size * 0.5)}px`;
    if (character.avatarKind === 'image') {
      const asset = this.deps.assets.find((item) => item.id === character.avatar && item.kind === 'image');
      if (asset && asset.dataUrl) {
        const img = document.createElement('img');
        img.src = asset.dataUrl;
        img.alt = '';
        img.draggable = false;
        avatarEl.appendChild(img);
      } else {
        avatarEl.textContent = '🖼';
      }
    } else if (character.avatarKind === 'icon') {
      avatarEl.innerHTML = GUIDE_ICON_SVG;
      // 图标头像按角色底色的对比度选择白字或深字，浅色主题（如默认金黄）下图标不再发糊
      avatarEl.style.color = contrastRatio('#ffffff', accent) >= 3 ? '#ffffff' : '#16211F';
    } else {
      avatarEl.textContent = character.avatar || '🧭';
    }
    charEl.appendChild(avatarEl);
    // 对话气泡（颜色、圆角、宽度、字号取自全局引导设置）
    const bubble = settings.bubble;
    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'plc-guide-bubble';
    bubbleEl.style.background = bubble.background;
    bubbleEl.style.color = bubble.color;
    bubbleEl.style.borderColor = bubble.border;
    bubbleEl.style.borderRadius = `${bubble.radius}px`;
    bubbleEl.style.maxWidth = `${bubble.maxWidth}px`;
    bubbleEl.style.fontSize = `${bubble.fontSize}px`;
    // 供 CSS 伪元素绘制对话尾巴（背景与描边跟随气泡配置）
    bubbleEl.style.setProperty('--plc-bubble-bg', bubble.background);
    bubbleEl.style.setProperty('--plc-bubble-border', bubble.border);
    const nameEl = document.createElement('div');
    nameEl.className = 'plc-guide-name';
    nameEl.textContent = character.title ? `${character.name} · ${character.title}` : character.name;
    const textEl = document.createElement('div');
    textEl.className = 'plc-guide-text';
    textEl.setAttribute('aria-live', 'polite');
    const actions = document.createElement('div');
    actions.className = 'plc-guide-actions';
    // 多步引导进度点：放在操作区左侧，提示当前步骤位置（最多 8 步，超出不显示）
    if (total > 1 && total <= 8) {
      const stepsEl = document.createElement('div');
      stepsEl.className = 'plc-guide-steps';
      stepsEl.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < total; i += 1) {
        const dot = document.createElement('span');
        dot.className = `plc-guide-step${i === indexLabel - 1 ? ' plc-on' : i < indexLabel - 1 ? ' plc-done' : ''}`;
        stepsEl.appendChild(dot);
      }
      actions.appendChild(stepsEl);
    }
    // 跳过按钮（步骤与全局均允许跳过时出现）
    const skippable = step.skippable !== false && settings.skippable !== false;
    if (skippable) {
      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'plc-guide-skip';
      skipBtn.textContent = '跳过';
      skipBtn.setAttribute('aria-label', '跳过本页引导');
      skipBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.dismiss();
      });
      actions.appendChild(skipBtn);
    }
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'plc-guide-next';
    nextBtn.style.background = accent;
    nextBtn.style.color = contrastRatio('#ffffff', accent) >= 3 ? '#ffffff' : '#16211F';
    const nextText = indexLabel >= total ? '完成' : '下一步';
    nextBtn.textContent = nextText;
    nextBtn.setAttribute('aria-label', `下一步（${indexLabel}/${total}）`);
    nextBtn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.next();
    });
    actions.appendChild(nextBtn);
    bubbleEl.appendChild(nameEl);
    bubbleEl.appendChild(textEl);
    bubbleEl.appendChild(actions);
    root.appendChild(charEl);
    root.appendChild(bubbleEl);
    this.layer.appendChild(root);

    const chars = Array.from(step.text ?? '');
    const speed = Math.max(0, Math.min(60, settings.typingSpeed ?? 0));
    const instant = this.isCalm() || this.deps.isOff() || !(speed > 0) || chars.length === 0;
    const state: ActiveGuide = {
      step,
      el: root,
      textEl,
      nextBtn,
      chars,
      typed: instant ? chars.length : 0,
      typing: !instant,
      typingTimer: null,
      autoTimer: null,
      shownAt: performance.now(),
    };
    this.active = state;
    if (instant) {
      textEl.textContent = chars.join('');
      this.scheduleAuto(state);
    } else {
      textEl.textContent = '';
      state.typingTimer = window.setInterval(() => this.tickTyping(state), 32);
    }
    this.deps.announce(`引导：${step.text ?? ''}`);
    try {
      this.deps.playCue('guide');
    } catch {
      // 音效引擎未解锁或已释放时忽略
    }
    // 焦点管理：从播放器或页面空白处打开时把焦点移到「下一步」，便于键盘与读屏操作
    try {
      const focused = document.activeElement;
      if (!focused || focused === document.body || this.deps.host.contains(focused)) {
        nextBtn.focus({ preventScroll: true });
      }
    } catch {
      // 忽略聚焦失败
    }
    this.deps.onWake();
  }

  /** 打字机逐帧推进：按已过时间计算应显示的字符数，全部显示后结束逐字 */
  private tickTyping(state: ActiveGuide): void {
    const settings = this.settings;
    if (!settings || this.active !== state || !state.typing) return;
    const speed = Math.max(0, Math.min(60, settings.typingSpeed ?? 0));
    const elapsed = performance.now() - state.shownAt;
    const target = Math.min(state.chars.length, Math.floor((elapsed * speed) / 1000));
    if (target !== state.typed) {
      state.typed = target;
      state.textEl.textContent = state.chars.slice(0, target).join('');
    }
    if (target >= state.chars.length) this.finishTyping(state);
  }

  /** 结束逐字并将整句显示完整，同时安排自动推进（autoAdvanceMs > 0 时） */
  private finishTyping(state: ActiveGuide): void {
    if (state.typingTimer !== null) {
      window.clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
    state.typing = false;
    state.typed = state.chars.length;
    state.textEl.textContent = state.chars.join('');
    this.scheduleAuto(state);
  }

  /** 安排自动推进计时器：停留时长 = 1000 + 220 × 字数（毫秒） */
  private scheduleAuto(state: ActiveGuide): void {
    if (state.autoTimer !== null) return;
    const configured = state.step.autoAdvanceMs ?? 0;
    if (!(configured > 0)) return;
    const delay = guideAutoMs(state.step.text ?? '', configured);
    state.autoTimer = window.setTimeout(() => {
      state.autoTimer = null;
      if (this.active === state) {
        this.advance();
      }
    }, delay);
  }

  /** 手动推进 / 跳过当前气泡：逐字中先补全整句，否则进入下一步 */
  next(): boolean {
    const state = this.active;
    if (!state || this.disposed) return false;
    if (state.typing) {
      this.finishTyping(state);
      return true;
    }
    return this.advance();
  }

  /** 关闭当前气泡并展示队列中的下一步 */
  private advance(): boolean {
    this.hideBubble();
    this.pump();
    this.updateLauncher();
    return true;
  }

  /** 移除当前气泡并清理其计时器，不改变队列 */
  private hideBubble(): void {
    const state = this.active;
    if (!state) return;
    if (state.typingTimer !== null) window.clearInterval(state.typingTimer);
    if (state.autoTimer !== null) window.clearTimeout(state.autoTimer);
    const hadFocus = typeof document !== 'undefined' && !!document.activeElement && state.el.contains(document.activeElement);
    state.el.remove();
    this.active = null;
    // 气泡关闭后若焦点原本在气泡内，交还给播放器根元素，避免焦点落回 body
    if (hadFocus) {
      try {
        if (this.deps.host.hasAttribute('tabindex')) this.deps.host.focus({ preventScroll: true });
      } catch {
        // 忽略聚焦失败
      }
    }
  }

  /** 关闭本页全部引导（当前气泡、队列与待触发步骤），保留会话内已看记录 */
  dismiss(): boolean {
    const had = !!this.active || this.queue.length > 0 || this.pending.length > 0 || this.pendingManual.length > 0;
    this.hideBubble();
    this.queue = [];
    this.pending = [];
    this.pendingManual = [];
    this.clearDelayTimers();
    this.updateLauncher();
    return had;
  }

  /** 离开页面或重置时清理本页全部引导状态与定时器 */
  clear(): void {
    this.dismiss();
    this.pageGuide = null;
    this.pageSteps = [];
    this.character = null;
    this.fired = new Set();
  }

  /** 重新开始整课时清空一次性步骤记录，让引导可以再次出现 */
  resetSession(): void {
    this.seen.clear();
    this.dismiss();
  }

  /** 清理延时触发的定时器列表 */
  private clearDelayTimers(): void {
    for (const timer of this.delayTimers) window.clearTimeout(timer);
    this.delayTimers = [];
  }

  /** 同步左下角手动引导入口的显隐：存在待手动步骤且无气泡时显示 */
  private updateLauncher(): void {
    if (!this.launcher) return;
    const visible = !this.disposed && this.pendingManual.length > 0 && !this.active;
    this.launcher.classList.toggle('plc-hidden', !visible);
  }

  /** 点击手动引导入口：取出下一条手动步骤并入队展示 */
  private activateManual(): void {
    if (this.disposed) return;
    const step = this.pendingManual.shift();
    if (!step) {
      this.updateLauncher();
      return;
    }
    this.enqueue(step);
  }

  /** 当前是否使用舒缓 / 关闭档位（不逐字、即时全显） */
  private isCalm(): boolean {
    return this.calm || this.deps.isCalm();
  }

  /** 当前是否有引导气泡正在显示 */
  isOpen(): boolean {
    return !!this.active;
  }

  /** 当前气泡是否允许跳过（步骤与全局都可跳过） */
  canSkip(): boolean {
    return !!this.active && this.active.step.skippable !== false && this.settings?.skippable !== false;
  }

  /** 是否正在逐字或处于出现动画窗口内（用于让渲染循环短暂保持唤醒） */
  isBusy(): boolean {
    if (!this.active) return false;
    return this.active.typing || performance.now() - this.active.shownAt < 220;
  }

  /** 动效档位切换时同步：切入舒缓 / 关闭档位立即补全当前逐字文本 */
  setCalm(calm: boolean): void {
    this.calm = calm;
    if (calm && this.active && this.active.typing) this.finishTyping(this.active);
  }

  /** 读取运行时快照（供 window.__plcGame 调试与测试） */
  snapshot(): GuideSnapshot {
    return {
      open: !!this.active,
      stepId: this.active?.step.id ?? null,
      text: this.active?.step.text ?? '',
      typed: this.active?.typed ?? 0,
      typing: this.active?.typing ?? false,
      queued: this.queue.length,
      pendingManual: this.pendingManual.length,
      total: this.pageSteps.length,
    };
  }

  /** 释放全部 DOM 与定时器（播放器销毁时调用） */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.hideBubble();
    this.clearDelayTimers();
    this.queue = [];
    this.pending = [];
    this.pendingManual = [];
    this.seen.clear();
    this.fired.clear();
    this.launcher = null;
    try {
      this.layer?.remove();
    } catch {
      // 忽略 DOM 移除异常
    }
    this.layer = null;
  }
}
