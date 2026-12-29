// 标准手柄输入映射：把摇杆与按键状态转换为游戏可消费的读数与边沿触发信号。

export interface GamepadVibrationActuator {
  playEffect?: (type: string, params: Record<string, number>) => Promise<unknown> | unknown;
}

export interface GamepadLike {
  id?: string;
  connected?: boolean;
  axes: ReadonlyArray<number>;
  buttons: ReadonlyArray<{ pressed?: boolean; value?: number }>;
  vibrationActuator?: GamepadVibrationActuator | null;
}

export interface GamepadReading {
  connected: boolean;
  id: string;
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  aimActive: boolean;
  attack: boolean;
  q: boolean;
  e: boolean;
  dash: boolean;
  pause: boolean;
  confirm: boolean;
  inventory: boolean;
}

export type GamepadActionKey = 'q' | 'e' | 'dash' | 'pause' | 'confirm' | 'inventory';

export type GamepadEdges = Record<GamepadActionKey, boolean>;

export type GamepadRemapAction = 'attack' | 'q' | 'e' | 'dash' | 'pause' | 'inventory';

export type GamepadBindings = Record<GamepadRemapAction, number[]>;

export const DEFAULT_GAMEPAD_BINDINGS: GamepadBindings = {
  attack: [7, 5, 0],
  q: [2, 4],
  e: [3, 6],
  dash: [1],
  pause: [9],
  inventory: [8],
};

export const GAMEPAD_ACTION_LABELS: Record<GamepadRemapAction, string> = {
  attack: '普攻',
  q: '裂空斩',
  e: '焚天斩',
  dash: '影步闪避',
  pause: '暂停',
  inventory: '背包',
};

export const GAMEPAD_BUTTON_LABELS: Record<number, string> = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB',
  5: 'RB',
  6: 'LT',
  7: 'RT',
  8: 'Back',
  9: 'Start',
  10: 'LS',
  11: 'RS',
  12: '十字键上',
  13: '十字键下',
  14: '十字键左',
  15: '十字键右',
};

export const GAMEPAD_DEADZONE = 0.24;

// 生成未连接手柄时的中性读数。
export function emptyGamepadReading(): GamepadReading {
  return {
    connected: false,
    id: '',
    moveX: 0,
    moveY: 0,
    aimX: 0,
    aimY: 0,
    aimActive: false,
    attack: false,
    q: false,
    e: false,
    dash: false,
    pause: false,
    confirm: false,
    inventory: false,
  };
}

// 读取轴值并安全回退到 0。
function readAxis(pad: GamepadLike, index: number): number {
  const value = pad.axes[index];
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

// 读取按键是否处于按下或有效模拟量状态。
function readButton(pad: GamepadLike, index: number): boolean {
  const button = pad.buttons[index];
  if (!button) return false;
  return Boolean(button.pressed) || (typeof button.value === 'number' && button.value > 0.5);
}

/** 手柄径向死区：先按内死区（防漂移）重映射到 0–1，再按主死区去除死区并归一化最大幅度为 1。 */
export function applyGamepadRadialDeadzone(
  x: number,
  y: number,
  deadzone: number,
  innerDeadzone = 0,
): { x: number; y: number; active: boolean } {
  const length = Math.hypot(x, y);
  const innerZone = Math.min(0.5, Math.max(0, innerDeadzone));
  const zone = Math.min(0.9, Math.max(innerZone, deadzone));
  if (length <= innerZone || length < zone) return { x: 0, y: 0, active: false };
  const rescaled = Math.min(1, (length - innerZone) / Math.max(0.001, 1 - innerZone));
  if (rescaled < zone) return { x: 0, y: 0, active: false };
  const magnitude = Math.min(1, (rescaled - zone) / Math.max(0.001, 1 - zone));
  return { x: (x / length) * magnitude, y: (y / length) * magnitude, active: true };
}

// 读取按键是否处于按下或有效模拟量状态。
export function readButtonState(pad: GamepadLike, index: number): boolean {
  const button = pad.buttons[index];
  if (!button) return false;
  return Boolean(button.pressed) || (typeof button.value === 'number' && button.value > 0.5);
}

// 判断手柄上指定动作绑定的按键是否有任意一个处于按下状态。
function actionPressed(pad: GamepadLike, indices: readonly number[] | undefined, fallback: readonly number[]): boolean {
  const list = indices && indices.length > 0 ? indices : fallback;
  for (const index of list) {
    if (readButtonState(pad, index)) return true;
  }
  return false;
}

export interface GamepadReadOptions {
  bindings?: Partial<GamepadBindings> | null;
  deadzone?: number;
  /** 内死区（0–0.2）：小于该幅度的输入视为摇杆漂移直接归零。 */
  innerDeadzone?: number;
  /** 灵敏度（0.5–1.5）：对移动与瞄准输出幅度做缩放；缺省为 1。 */
  sensitivity?: number;
}

// 将单个标准布局手柄映射为移动、瞄准与按键状态。
export function readGamepad(pad: GamepadLike | null | undefined, options: GamepadReadOptions = {}): GamepadReading {
  if (!pad || pad.connected === false) return emptyGamepadReading();
  const deadzone =
    typeof options.deadzone === 'number' && Number.isFinite(options.deadzone)
      ? options.deadzone
      : GAMEPAD_DEADZONE;
  const innerDeadzone =
    typeof options.innerDeadzone === 'number' && Number.isFinite(options.innerDeadzone)
      ? Math.min(0.5, Math.max(0, options.innerDeadzone))
      : 0;
  const sensitivity =
    typeof options.sensitivity === 'number' && Number.isFinite(options.sensitivity)
      ? Math.min(1.5, Math.max(0.5, options.sensitivity))
      : 1;
  const bindings = options.bindings;
  const moveRaw = applyGamepadRadialDeadzone(readAxis(pad, 0), readAxis(pad, 1), deadzone, innerDeadzone);
  const aimRaw = applyGamepadRadialDeadzone(readAxis(pad, 2), readAxis(pad, 3), deadzone, innerDeadzone);
  const moveLength = Math.hypot(moveRaw.x, moveRaw.y);
  const moveMagnitude = Math.min(1, moveLength * sensitivity);
  const move = moveLength > 0 ? { x: (moveRaw.x / moveLength) * moveMagnitude, y: (moveRaw.y / moveLength) * moveMagnitude } : { x: 0, y: 0 };
  const aimLength = Math.hypot(aimRaw.x, aimRaw.y);
  return {
    connected: true,
    id: typeof pad.id === 'string' ? pad.id : '',
    moveX: move.x,
    moveY: move.y,
    aimX: aimLength > 0 ? aimRaw.x / aimLength : 0,
    aimY: aimLength > 0 ? aimRaw.y / aimLength : 0,
    aimActive: aimRaw.active,
    attack: actionPressed(pad, bindings?.attack, DEFAULT_GAMEPAD_BINDINGS.attack),
    q: actionPressed(pad, bindings?.q, DEFAULT_GAMEPAD_BINDINGS.q),
    e: actionPressed(pad, bindings?.e, DEFAULT_GAMEPAD_BINDINGS.e),
    dash: actionPressed(pad, bindings?.dash, DEFAULT_GAMEPAD_BINDINGS.dash),
    pause: actionPressed(pad, bindings?.pause, DEFAULT_GAMEPAD_BINDINGS.pause),
    // 确认键只对应 A（键 0）；Start（键 9）固定承担暂停 / 跳过 / 离开等返回语义，不再兼任确认。
    confirm: readButtonState(pad, 0),
    inventory: actionPressed(pad, bindings?.inventory, DEFAULT_GAMEPAD_BINDINGS.inventory),
  };
}

// 从手柄列表中选择第一个已连接的手柄对象。
export function findActiveGamepad(pads: ArrayLike<GamepadLike | null> | null | undefined): GamepadLike | null {
  if (!pads) return null;
  for (let index = 0; index < pads.length; index += 1) {
    const pad = pads[index];
    if (pad && pad.connected !== false) return pad;
  }
  return null;
}

// 计算本帧相对上一帧新按下的动作键，用于技能、暂停与确认等单次触发。
export function gamepadPressedEdges(current: GamepadReading, previous: GamepadReading | null): GamepadEdges {
  const was = previous ?? emptyGamepadReading();
  return {
    q: current.q && !was.q,
    e: current.e && !was.e,
    dash: current.dash && !was.dash,
    pause: current.pause && !was.pause,
    confirm: current.confirm && !was.confirm,
    inventory: current.inventory && !was.inventory,
  };
}

// 校验并归一化单个动作的手柄按键列表，过滤越界与重复索引。
export function sanitizeGamepadBindings(input: unknown): GamepadBindings {
  const result: GamepadBindings = {
    attack: [...DEFAULT_GAMEPAD_BINDINGS.attack],
    q: [...DEFAULT_GAMEPAD_BINDINGS.q],
    e: [...DEFAULT_GAMEPAD_BINDINGS.e],
    dash: [...DEFAULT_GAMEPAD_BINDINGS.dash],
    pause: [...DEFAULT_GAMEPAD_BINDINGS.pause],
    inventory: [...DEFAULT_GAMEPAD_BINDINGS.inventory],
  };
  if (!input || typeof input !== 'object') return result;
  const source = input as Partial<Record<GamepadRemapAction, unknown>>;
  for (const action of Object.keys(DEFAULT_GAMEPAD_BINDINGS) as GamepadRemapAction[]) {
    const raw = source[action];
    if (!Array.isArray(raw)) continue;
    const cleaned: number[] = [];
    for (const item of raw) {
      const index = Number(item);
      if (!Number.isInteger(index) || index < 0 || index > 15) continue;
      if (!cleaned.includes(index)) cleaned.push(index);
    }
    if (cleaned.length > 0) result[action] = cleaned.slice(0, 4);
  }
  return result;
}

// 检查某个手柄按键是否已被其他动作占用，返回冲突的动作名称；按钮 0 为固定确认键，其他动作改绑到 A 返回 'confirm'。
export function findGamepadBindingConflict(
  bindings: GamepadBindings,
  action: GamepadRemapAction,
  buttonIndex: number,
): GamepadRemapAction | 'confirm' | null {
  for (const other of Object.keys(bindings) as GamepadRemapAction[]) {
    if (other === action) continue;
    if (bindings[other].includes(buttonIndex)) return other;
  }
  // 确认键固定为 A（按钮 0）：普攻改绑到其他按键后，其余动作仍不能占用 A，避免在搜打撤 / 塔防中被确认逻辑吞掉。
  if (buttonIndex === 0 && action !== 'attack') return 'confirm';
  return null;
}

// 通过当前连接手柄的震动马达触发一次双马达脉冲，环境不支持时静默跳过。
export function pulseGamepad(pads: ArrayLike<GamepadLike | null> | null | undefined, strength: number, durationMs: number): boolean {
  try {
    const pad = findActiveGamepad(pads);
    const actuator = pad?.vibrationActuator;
    if (!actuator || typeof actuator.playEffect !== 'function') return false;
    const power = Math.min(1, Math.max(0, strength));
    void actuator.playEffect('dual-rumble', {
      startDelay: 0,
      duration: Math.max(20, Math.round(durationMs)),
      strongMagnitude: power,
      weakMagnitude: Math.min(1, power * 0.8),
    });
    return true;
  } catch {
    return false;
  }
}
