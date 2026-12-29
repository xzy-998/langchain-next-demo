import { Application, Rectangle } from 'pixi.js';
import { H, W, applyTheme } from './config.ts';
import { Game } from './game.ts';
import {
  DEFAULT_CONTROL_PREFS,
  KEY_ACTIONS,
  findKeyBindingConflict,
  isValidKeyCode,
  keyLabel,
  loadControlPrefs,
  saveControlPrefs,
  type ControlPrefs,
  type KeyAction,
} from './prefs.ts';
import {
  GAMEPAD_ACTION_LABELS,
  GAMEPAD_BUTTON_LABELS,
  findActiveGamepad,
  findGamepadBindingConflict,
  readButtonState,
  type GamepadLike,
  type GamepadRemapAction,
} from './gamepad.ts';
import type { GameConfig } from './types.ts';
import { resolveAppUrl } from './routes.ts';

export interface BootOptions {
  preview?: boolean;
  editorEnabled?: boolean;
  workspace?: boolean;
}

// 读取并拼接当前手柄动作绑定的按键显示标签。
function gamepadBindingText(prefs: ControlPrefs, action: GamepadRemapAction): string {
  const list = prefs.gamepadBindings[action] ?? [];
  if (list.length === 0) return '未绑定';
  return list.map((index) => GAMEPAD_BUTTON_LABELS[index] ?? `键${index}`).join(' / ');
}

// 挂载悬浮操控设置面板：触控布局、键鼠键位、手柄映射、音量与动效设置。
function mountControlDock(host: HTMLElement): void {
  if (host.querySelector('.control-dock')) return;
  const dock = document.createElement('div');
  dock.className = 'control-dock';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'control-dock-toggle';
  toggle.textContent = '操控';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'control-dock-panel');
  const panel = document.createElement('div');
  panel.className = 'control-dock-panel';
  panel.id = 'control-dock-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', '操控设置');
  panel.tabIndex = -1;

  const titleRow = document.createElement('div');
  titleRow.className = 'control-dock-head';
  const title = document.createElement('div');
  title.className = 'control-dock-title';
  title.textContent = '操控设置';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'control-dock-close';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', '关闭操控设置');
  titleRow.append(title, closeBtn);
  const scroll = document.createElement('div');
  scroll.className = 'control-dock-scroll';

  let prefs = loadControlPrefs();
  const refreshFns: Array<() => void> = [];
  let stopCapture: (() => void) | null = null;

  // 应用偏好修改：保存到本地、通知游戏刷新并同步面板所有控件状态。
  const applyPrefs = (patch: Partial<ControlPrefs>): void => {
    prefs = saveControlPrefs(patch);
    prefs = loadControlPrefs();
    for (const fn of refreshFns) fn();
    window.dispatchEvent(new CustomEvent('ember-controls-change'));
  };

  // 结束当前正在进行的按键/手柄捕获。
  const cancelCapture = (): void => {
    stopCapture?.();
    stopCapture = null;
  };

  // 创建分区标题。
  const addSectionTitle = (text: string): void => {
    const heading = document.createElement('div');
    heading.className = 'control-section-title';
    heading.textContent = text;
    scroll.append(heading);
  };

  // 创建一行设置的外层容器。
  const createRow = (label: string): { row: HTMLDivElement; body: HTMLSpanElement } => {
    const row = document.createElement('div');
    row.className = 'control-row';
    const name = document.createElement('span');
    name.className = 'control-label';
    name.textContent = label;
    const body = document.createElement('span');
    body.className = 'control-body';
    row.append(name, body);
    scroll.append(row);
    return { row, body };
  };

  // 追加一行三选一设置项，选中值通过 patch 写回操控偏好并通知游戏刷新布局。
  const addOptionRow = (
    label: string,
    options: Array<{ label: string; value: string | number; title?: string }>,
    current: (value: ControlPrefs) => string | number,
    patch: (value: string | number) => Partial<ControlPrefs>,
  ): void => {
    const { body } = createRow(label);
    body.classList.add('control-opt-group');
    const buttons: HTMLButtonElement[] = [];
    for (const option of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'control-opt';
      btn.textContent = option.label;
      if (option.title) btn.title = option.title;
      btn.dataset.value = String(option.value);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        cancelCapture();
        applyPrefs(patch(option.value));
      });
      buttons.push(btn);
      body.append(btn);
    }
    refreshFns.push(() => {
      const value = String(current(prefs));
      for (const btn of buttons) {
        const active = btn.dataset.value === value;
        btn.classList.toggle('control-opt-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    });
  };

  // 追加一行布尔开关设置项。
  const addToggleRow = (
    label: string,
    current: (value: ControlPrefs) => boolean,
    patch: (enabled: boolean) => Partial<ControlPrefs>,
  ): void => {
    addOptionRow(
      label,
      [
        { label: '开启', value: 'on' },
        { label: '关闭', value: 'off' },
      ],
      (value) => (current(value) ? 'on' : 'off'),
      (value) => patch(value === 'on'),
    );
  };

  // 追加一行音量滑块，拖动时实时保存并刷新百分比显示。
  const addRangeRow = (
    label: string,
    min: number,
    max: number,
    step: number,
    current: (value: ControlPrefs) => number,
    patch: (value: number) => Partial<ControlPrefs>,
  ): void => {
    const { body } = createRow(label);
    body.classList.add('control-range-body');
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'control-range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.setAttribute('aria-label', label);
    const valueEl = document.createElement('span');
    valueEl.className = 'control-range-value';
    let writeTimer = 0;
    // 拖动滑块时节流写入偏好，避免每次像素移动都触发同步存储写入。
    const flushRange = (): void => {
      window.clearTimeout(writeTimer);
      writeTimer = 0;
      applyPrefs(patch(Number(input.value)));
    };
    input.addEventListener('input', () => {
      valueEl.textContent = `${Math.round(Number(input.value) * 100)}%`;
      window.clearTimeout(writeTimer);
      writeTimer = window.setTimeout(flushRange, 90);
    });
    input.addEventListener('change', flushRange);
    body.append(input, valueEl);
    refreshFns.push(() => {
      const value = current(prefs);
      input.value = String(value);
      valueEl.textContent = `${Math.round(value * 100)}%`;
    });
  };

  // 键鼠键位分区：点击按钮后按下新按键完成重映射，冲突时给出行内提示。
  addSectionTitle('键鼠键位');
  const keyStatus = document.createElement('div');
  keyStatus.className = 'control-status';
  keyStatus.setAttribute('role', 'status');
  scroll.append(keyStatus);
  const showKeyStatus = (message: string, error = false): void => {
    keyStatus.textContent = message;
    keyStatus.classList.toggle('control-status-error', error);
  };
  const startKeyCapture = (action: KeyAction, btn: HTMLButtonElement): void => {
    cancelCapture();
    btn.textContent = '按下新按键…';
    btn.classList.add('control-binding-capturing');
    showKeyStatus('请按下要绑定的按键；按 Esc 取消本次捕获。');
    const finish = (): void => {
      window.removeEventListener('keydown', onKey, true);
      btn.classList.remove('control-binding-capturing');
      stopCapture = null;
      for (const fn of refreshFns) fn();
    };
    const onKey = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      const code = event.code;
      if (code === 'Escape') {
        showKeyStatus('已取消键位修改。');
        finish();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) {
        showKeyStatus('不支持组合键，请按单个按键或 Esc 取消。', true);
        return;
      }
      if (!isValidKeyCode(code)) {
        showKeyStatus('该按键不可用，请换一个按键或按 Esc 取消。', true);
        return;
      }
      const conflict = findKeyBindingConflict(prefs.keyBindings, action, code);
      if (conflict) {
        showKeyStatus(`无法绑定：${conflict}，请换一个按键。`, true);
        return;
      }
      stopCapture = null;
      window.removeEventListener('keydown', onKey, true);
      btn.classList.remove('control-binding-capturing');
      applyPrefs({ keyBindings: { ...prefs.keyBindings, [action]: code } });
      showKeyStatus(`已将「${KEY_ACTIONS.find((item) => item.id === action)?.label ?? action}」绑定为 ${keyLabel(code)}。`);
    };
    stopCapture = finish;
    window.addEventListener('keydown', onKey, true);
  };
  for (const action of KEY_ACTIONS) {
    const { body } = createRow(action.label);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'control-binding-btn';
    btn.title = action.description;
    btn.addEventListener('click', () => startKeyCapture(action.id, btn));
    body.append(btn);
    refreshFns.push(() => {
      if (!btn.classList.contains('control-binding-capturing')) btn.textContent = keyLabel(prefs.keyBindings[action.id]);
    });
  }

  addSectionTitle('触控布局');
  addOptionRow(
    '按钮大小',
    [
      { label: '小', value: 0.85 },
      { label: '中', value: 1 },
      { label: '大', value: 1.2 },
    ],
    (value) => value.touchScale,
    (value) => ({ touchScale: Number(value) }),
  );
  addOptionRow(
    '按钮透明度',
    [
      { label: '低', value: 0.6 },
      { label: '中', value: 0.8 },
      { label: '高', value: 1 },
    ],
    (value) => value.touchOpacity,
    (value) => ({ touchOpacity: Number(value) }),
  );
  addOptionRow(
    '触控布局',
    [
      { label: '右手', value: 'right' },
      { label: '左手', value: 'left' },
    ],
    (value) => value.touchLayout,
    (value) => ({ touchLayout: value === 'left' ? 'left' : 'right' }),
  );
  addOptionRow(
    '显示触控按钮',
    [
      { label: '自动', value: 'auto', title: '手机、平板等触屏设备自动显示，电脑端自动隐藏' },
      { label: '始终显示', value: 'always', title: '任何设备都显示虚拟摇杆与技能按钮' },
      { label: '始终隐藏', value: 'never', title: '任何设备都隐藏虚拟摇杆与技能按钮' },
    ],
    (value) => value.showTouchControls,
    (value) => ({ showTouchControls: value === 'always' || value === 'never' ? value : 'auto' }),
  );
  addOptionRow(
    '虚拟摇杆模式',
    [
      { label: '浮动', value: 'floating', title: '在触摸落点处生成摇杆，适合单手与拇指快速换向' },
      { label: '固定', value: 'fixed', title: '摇杆固定在左下角，触摸底座即可推动' },
    ],
    (value) => value.touchJoystickMode,
    (value) => ({ touchJoystickMode: value === 'fixed' ? 'fixed' : 'floating' }),
  );
  addRangeRow(
    '触控摇杆死区',
    0.05,
    0.25,
    0.01,
    (value) => value.touchDeadzone,
    (value) => ({ touchDeadzone: value }),
  );
  addToggleRow(
    '触控震动',
    (value) => value.touchHaptic,
    (value) => ({ touchHaptic: value }),
  );
  addRangeRow(
    '辅助瞄准',
    0,
    1,
    0.05,
    (value) => value.aimAssist,
    (value) => ({ aimAssist: value }),
  );

  addSectionTitle('手柄支持');
  const padStatus = document.createElement('div');
  padStatus.className = 'control-gamepad-status';
  padStatus.textContent = '未检测到手柄';
  const padCaptureStatus = document.createElement('div');
  padCaptureStatus.className = 'control-status';
  padCaptureStatus.setAttribute('role', 'status');
  scroll.append(padStatus, padCaptureStatus);
  const showPadStatus = (message: string, error = false): void => {
    padCaptureStatus.textContent = message;
    padCaptureStatus.classList.toggle('control-status-error', error);
  };
  const readPads = (): Array<GamepadLike | null> => {
    try {
      return (navigator.getGamepads?.() ?? []) as unknown as Array<GamepadLike | null>;
    } catch {
      return [];
    }
  };
  const startPadCapture = (action: GamepadRemapAction, btn: HTMLButtonElement): void => {
    cancelCapture();
    btn.textContent = '请按手柄按键…';
    btn.classList.add('control-binding-capturing');
    showPadStatus('请按下要绑定的手柄按键（6 秒内有效）。');
    let previous: boolean[] = [];
    let initialized = false;
    const startedAt = Date.now();
    const finish = (): void => {
      window.clearInterval(timer);
      btn.classList.remove('control-binding-capturing');
      stopCapture = null;
      for (const fn of refreshFns) fn();
    };
    const timer = window.setInterval(() => {
      if (Date.now() - startedAt > 6000) {
        showPadStatus('等待超时，请确认手柄已连接后重试。', true);
        finish();
        return;
      }
      const pad = findActiveGamepad(readPads());
      if (!pad) return;
      const states = Array.from({ length: Math.max(pad.buttons.length, 16) }, (_, index) => readButtonState(pad, index));
      if (!initialized) {
        previous = states;
        initialized = true;
        return;
      }
      for (let index = 0; index < Math.min(states.length, 16); index += 1) {
        if (!states[index] || previous[index]) continue;
        const conflict = findGamepadBindingConflict(prefs.gamepadBindings, action, index);
        if (conflict) {
          const conflictLabel = conflict === 'confirm' ? '确认（A 键）' : GAMEPAD_ACTION_LABELS[conflict];
          showPadStatus(`无法绑定：与「${conflictLabel}」冲突，请换一个按键。`, true);
          previous = states;
          return;
        }
        stopCapture = null;
        window.clearInterval(timer);
        btn.classList.remove('control-binding-capturing');
        applyPrefs({
          gamepadBindings: { ...prefs.gamepadBindings, [action]: [index] },
        });
        showPadStatus(
          `已将「${GAMEPAD_ACTION_LABELS[action]}」绑定为 ${GAMEPAD_BUTTON_LABELS[index] ?? `键${index}`}。`,
        );
        return;
      }
      previous = states;
    }, 40);
    stopCapture = finish;
  };
  for (const action of ['attack', 'q', 'e', 'dash', 'pause', 'inventory'] as GamepadRemapAction[]) {
    const { body } = createRow(GAMEPAD_ACTION_LABELS[action]);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'control-binding-btn';
    btn.addEventListener('click', () => startPadCapture(action, btn));
    body.append(btn);
    refreshFns.push(() => {
      if (!btn.classList.contains('control-binding-capturing')) btn.textContent = gamepadBindingText(prefs, action);
    });
  }
  addRangeRow(
    '摇杆死区',
    0.08,
    0.5,
    0.02,
    (value) => value.gamepadDeadzone,
    (value) => ({ gamepadDeadzone: value }),
  );
  addRangeRow(
    '摇杆内死区',
    0.04,
    0.2,
    0.01,
    (value) => value.gamepadInnerDeadzone,
    (value) => ({ gamepadInnerDeadzone: value }),
  );
  addRangeRow(
    '手柄灵敏度',
    0.5,
    1.5,
    0.05,
    (value) => value.gamepadSensitivity,
    (value) => ({ gamepadSensitivity: value }),
  );
  addToggleRow(
    '手柄震动',
    (value) => value.gamepadVibrate,
    (value) => ({ gamepadVibrate: value }),
  );
  addRangeRow(
    '震动强度',
    0,
    1,
    0.05,
    (value) => value.gamepadVibrateStrength,
    (value) => ({ gamepadVibrateStrength: value }),
  );
  const padHint = document.createElement('p');
  padHint.className = 'control-hint';
  padHint.textContent =
    '左摇杆移动 · 右摇杆瞄准（未推右摇杆时沿移动方向）· 默认 RT/RB/A 普攻 · X/LB 裂空 · Y/LT 焚天 · B 闪避 · Start 暂停 · Back 背包。桌面端键鼠与触控可同时使用。';
  scroll.append(padHint);

  addSectionTitle('音效与动效');
  addRangeRow(
    '音效音量',
    0,
    1,
    0.05,
    (value) => value.sfxVolume,
    (value) => ({ sfxVolume: value }),
  );
  addRangeRow(
    '背景音乐',
    0,
    1,
    0.05,
    (value) => value.musicVolume,
    (value) => ({ musicVolume: value }),
  );
  addToggleRow(
    '屏幕震动',
    (value) => value.screenShake,
    (value) => ({ screenShake: value }),
  );
  addRangeRow(
    '屏震强度',
    0,
    1,
    0.05,
    (value) => value.shakeScale,
    (value) => ({ shakeScale: value }),
  );
  addToggleRow(
    '打击停顿',
    (value) => value.hitStop,
    (value) => ({ hitStop: value }),
  );
  addRangeRow(
    '停顿强度',
    0,
    1.5,
    0.1,
    (value) => value.hitStopScale,
    (value) => ({ hitStopScale: value }),
  );
  addOptionRow(
    '伤害数字',
    [
      { label: '全部', value: 'all', title: '显示普通伤害与暴击伤害数字' },
      { label: '仅暴击', value: 'crit', title: '只显示暴击伤害数字，画面更清爽' },
      { label: '关闭', value: 'off', title: '完全不显示伤害数字' },
    ],
    (value) => value.damageNumbers,
    (value) => ({ damageNumbers: value === 'crit' || value === 'off' ? value : 'all' }),
  );
  addToggleRow(
    '减少动效',
    (value) => value.reducedMotion,
    (value) => ({ reducedMotion: value }),
  );

  // 余烬援助设置：连续失败时自动提供保底增益，避免卡关；手动开启固定为 2 级。
  addSectionTitle('余烬援助');
  addOptionRow(
    '援助模式',
    [
      { label: '自动', value: 'auto', title: '连续失败后自动逐级启用援助（最高 3 级），胜利后清零' },
      { label: '开启', value: 'on', title: '始终保持至少 2 级援助' },
      { label: '关闭', value: 'off', title: '不启用任何援助增益' },
    ],
    (value) => value.assistMode,
    (value) => ({ assistMode: value === 'on' || value === 'off' ? value : 'auto' }),
  );

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'control-reset-btn';
  resetBtn.textContent = '恢复默认操控设置';
  resetBtn.addEventListener('click', () => {
    cancelCapture();
    applyPrefs({ ...DEFAULT_CONTROL_PREFS });
    showKeyStatus('已恢复默认操控、键位、音量与动效设置。');
    showPadStatus('');
  });
  scroll.append(resetBtn);

  const onPadStatus = (event: Event): void => {
    const detail = (event as CustomEvent<{ connected?: boolean; id?: string }>).detail;
    if (detail?.connected) {
      padStatus.textContent = `已连接：${detail.id || '标准手柄'}`;
      padStatus.classList.remove('control-gamepad-offline');
    } else {
      padStatus.textContent = '未检测到手柄';
      padStatus.classList.add('control-gamepad-offline');
    }
  };
  window.addEventListener('ember-gamepad-status', onPadStatus);

  // 定时刷新手柄连接状态文本，面板关闭时也保持同步。
  const updatePadStatus = (): void => {
    const pad = findActiveGamepad(readPads());
    padStatus.textContent = pad ? `已连接：${pad.id || '标准手柄'}` : '未检测到手柄';
    padStatus.classList.toggle('control-gamepad-offline', !pad);
  };
  updatePadStatus();
  const padTimer = window.setInterval(updatePadStatus, 600);
  window.addEventListener(
    'pagehide',
    () => {
      window.clearInterval(padTimer);
      window.removeEventListener('ember-gamepad-status', onPadStatus);
    },
    { once: true },
  );

  // 切换操控面板开合状态：展开时互斥关闭操作说明并通知游戏自动暂停，关闭时取消按键捕获。
  const setOpen = (open: boolean, moveFocus = false): void => {
    dock.classList.toggle('control-dock-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      document.querySelectorAll<HTMLElement>('.export-guide').forEach((node) => {
        node.hidden = true;
      });
      window.dispatchEvent(new CustomEvent('ember-control-dock', { detail: { open: true } }));
      if (moveFocus) panel.focus();
    } else {
      cancelCapture();
      // 收起后把焦点移出操控面板与按钮，避免 DOM 按钮拦截游戏键盘输入（WASD、Esc 等）。
      const active = document.activeElement;
      if (active instanceof HTMLElement && dock.contains(active)) active.blur();
      window.dispatchEvent(new CustomEvent('ember-control-dock', { detail: { open: false } }));
    }
  };

  // 收集面板内可聚焦控件，用于键盘 Tab 焦点循环。
  const dockFocusables = (): HTMLElement[] =>
    Array.from(dock.querySelectorAll<HTMLElement>('button, input, select, textarea')).filter(
      (node) => !node.hasAttribute('disabled') && node.getClientRects().length > 0,
    );

  // 面板打开时响应 Esc 关闭与 Tab 焦点循环；点击面板外区域时自动收起。
  const onDocumentKey = (event: KeyboardEvent): void => {
    if (!dock.classList.contains('control-dock-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = dockFocusables();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !dock.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dock.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };
  const onDocumentPointer = (event: Event): void => {
    if (!dock.classList.contains('control-dock-open')) return;
    const target = event.target as Node | null;
    if (target && !dock.contains(target)) setOpen(false);
  };
  document.addEventListener('keydown', onDocumentKey);
  document.addEventListener('pointerdown', onDocumentPointer, true);
  window.addEventListener('ember-guide-open', () => setOpen(false));
  window.addEventListener(
    'pagehide',
    () => {
      document.removeEventListener('keydown', onDocumentKey);
      document.removeEventListener('pointerdown', onDocumentPointer, true);
    },
    { once: true },
  );

  panel.append(titleRow, scroll);
  closeBtn.addEventListener('click', () => {
    setOpen(false);
  });
  toggle.addEventListener('click', () => {
    const open = !dock.classList.contains('control-dock-open');
    setOpen(open, open);
  });
  dock.append(toggle, panel);
  host.append(dock);
  for (const fn of refreshFns) fn();
}

// 按指定配置初始化 PixiJS 应用、等比缩放舞台并启动游戏主循环。
export async function bootGame(host: HTMLElement, config: GameConfig, options: BootOptions = {}): Promise<void> {
  applyTheme(config.theme);
  const background = `#${config.theme.background.toString(16).padStart(6, '0')}`;
  document.title = config.meta.title || '余烬裂隙';
  document.body.style.background = background;
  host.style.background = background;

  try {
    const preview = Boolean(options.preview);
    const app = new Application();
    await app.init({
      background,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      width: Math.max(1, window.innerWidth),
      height: Math.max(1, window.innerHeight),
      powerPreference: 'high-performance',
      preserveDrawingBuffer: preview,
    });
    host.replaceChildren(app.canvas);
    const rotateHint = document.createElement('div');
    rotateHint.className = 'rotate-hint';
    rotateHint.textContent = '建议横屏游玩，视野与触控更顺手';
    host.append(rotateHint);
    if (!preview) mountControlDock(host);
    app.stage.eventMode = 'static';
    app.stage.hitArea = new Rectangle(0, 0, W, H);

    const game = new Game(app, config, {
      preview,
      editorEnabled: options.editorEnabled !== false,
      workspace: Boolean(options.workspace),
    });

    // 按窗口尺寸计算等比缩放比例，并将 1440×810 的逻辑舞台居中显示。
    const hasExportGuide = Boolean(document.getElementById('export-guide-toggle'));
    const resize = (): void => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      app.renderer.resize(width, height);
      const scale = Math.min(width / W, height / H);
      const top = Math.round((height - H * scale) / 2);
      app.stage.scale.set(scale);
      app.stage.position.set(Math.round((width - W * scale) / 2), top);
      // 把右下角悬浮按钮的抬升量写入根元素 CSS 变量：舞台底部留白不足或高缩放大屏时，让操作说明与操控按钮避开 HUD 底栏与标题页页脚。
      const bottomGap = Math.max(0, height - (top + H * scale));
      const hudClear = Math.ceil(34 * scale + 8);
      const guideLift = bottomGap >= 72 ? 0 : Math.max(0, bottomGap + hudClear - 42);
      const dockLift = Math.max(bottomGap >= 114 ? 0 : Math.max(0, bottomGap + hudClear - 84), hasExportGuide ? guideLift : 0);
      document.documentElement.style.setProperty('--guide-lift', `${guideLift}px`);
      document.documentElement.style.setProperty('--dock-lift', `${dockLift}px`);
    };
    resize();
    window.addEventListener('resize', resize);
    let frameFailed = false;
    app.ticker.add((ticker) => {
      if (frameFailed) return;
      try {
        game.frame(ticker.deltaMS);
      } catch (error) {
        // 主循环异常时停止更新并给出可恢复的提示，避免画面无响应地卡死。
        frameFailed = true;
        app.ticker.stop();
        console.error(error);
        showRuntimeError(host);
      }
    });
  } catch (error) {
    console.error(error);
    host.innerHTML =
      '<div class="boot"><div class="boot-title">裂隙开启失败</div><div class="boot-tip">当前浏览器可能不支持 WebGL，请更换现代浏览器后重试。</div><a class="boot-action" href="#">重新载入</a></div>';
    const retry = host.querySelector<HTMLAnchorElement>('.boot-action');
    if (retry) retry.href = resolveReloadUrl();
  }
}

// 独立导出的单文件作品重新载入时回到当前页面；应用内返回 index.html 入口并保留当前查询参数（project / example / preview 等），避免预览重载脱离预览模式。
function resolveReloadUrl(): string {
  const standalone = (window as unknown as { __EMBER_RIFT_CONFIG__?: unknown }).__EMBER_RIFT_CONFIG__;
  return standalone ? window.location.href : resolveAppUrl(window.location.search);
}

// 在主循环异常时渲染错误提示与重新载入入口。
function showRuntimeError(host: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'boot';
  const title = document.createElement('div');
  title.className = 'boot-title';
  title.textContent = '裂隙出现异常';
  const tip = document.createElement('div');
  tip.className = 'boot-tip';
  tip.textContent = '本局运行被意外中断，已保留本地进度，可以重新载入页面继续游玩。';
  const action = document.createElement('a');
  action.className = 'boot-action';
  action.href = resolveReloadUrl();
  action.textContent = '重新载入';
  wrap.append(title, tip, action);
  // 覆盖整屏画布与悬浮控件（导出页的说明按钮等）并清空原画布，确保异常提示与重载入口可见。
  wrap.style.position = 'fixed';
  wrap.style.inset = '0';
  wrap.style.zIndex = '60';
  host.replaceChildren(wrap);
}
