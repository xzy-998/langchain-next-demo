// 运行时存储适配：Electron 桌面端映射到本地文件，浏览器环境回退到 localStorage。

import {
  DEFAULT_GAMEPAD_BINDINGS,
  sanitizeGamepadBindings,
  type GamepadBindings,
  type GamepadRemapAction,
} from './gamepad.ts';

export interface DesktopStorageInfo {
  mode: 'portable' | 'user' | 'custom' | 'browser';
  dataDir: string;
  quarantinedFile?: string | null;
}

export interface DesktopStorageUsage {
  bytes: number;
  keys: number;
}

export interface DesktopStorageSwitchResult {
  ok: boolean;
  canceled?: boolean;
  info?: DesktopStorageInfo;
  migrated?: number;
  migratedBackups?: number;
  error?: string;
}

export interface DesktopActionBytes {
  ok: boolean;
  bytes?: number;
  error?: string;
}

export interface DesktopBackupItem {
  name: string;
  path: string;
  size: number;
  mtime: number;
}

export interface DesktopBackupSaveResult {
  ok: boolean;
  path?: string;
  count?: number;
  error?: string;
}

export interface DesktopAppInfo {
  name: string;
  version: string;
  author: string;
  electron: string;
  chrome: string;
  node: string;
  platform: string;
  isPackaged: boolean;
}

export interface DesktopSaveResult {
  ok: boolean;
  canceled?: boolean;
  path?: string;
  error?: string;
}

export interface DesktopBridge {
  storage: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
    info(): DesktopStorageInfo;
    keys?(): string[];
    usage?(): DesktopStorageUsage;
    openDir?(): DesktopActionBytes;
    switchDir?(): DesktopStorageSwitchResult;
    resetDir?(): DesktopStorageSwitchResult;
  };
  saveFile(options: { suggestedName: string; content: string; mime?: string }): DesktopSaveResult;
  appInfo?(): DesktopAppInfo;
  clipboard?: {
    writeText(text: string): { ok: boolean; error?: string };
  };
  backups?: {
    save(content: string): DesktopBackupSaveResult;
    list(): DesktopBackupItem[];
    openDir(): DesktopActionBytes;
    read?(name: string): { ok: boolean; content?: string; error?: string };
  };
}

declare global {
  interface Window {
    pixiArpgDesktop?: DesktopBridge;
  }
}

export type KeyAction = 'q' | 'e' | 'dash' | 'inventory' | 'pause' | 'mute';

export type KeyBindings = Record<KeyAction, string>;

export type ShowTouchControls = 'auto' | 'always' | 'never';

export const KEY_ACTIONS: Array<{ id: KeyAction; label: string; description: string }> = [
  { id: 'q', label: '裂空斩', description: '以自身为中心的环形范围伤害' },
  { id: 'e', label: '焚天斩', description: '发射穿透敌人的巨型剑气' },
  { id: 'dash', label: '影步闪避', description: '向移动或瞄准方向突进并获得短暂无敌' },
  { id: 'inventory', label: '打开背包', description: '装备与分解战利品' },
  { id: 'pause', label: '暂停菜单', description: '暂停游戏并查看操作设置' },
  { id: 'mute', label: '静音切换', description: '快速开关全部音效与音乐' },
];

export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  q: 'KeyQ',
  e: 'KeyE',
  dash: 'Space',
  inventory: 'KeyB',
  pause: 'Escape',
  mute: 'KeyM',
};

const RESERVED_KEY_CODES: Record<string, string> = {
  KeyW: '向上移动',
  KeyA: '向左移动',
  KeyS: '向下移动',
  KeyD: '向右移动',
  ArrowUp: '向上移动',
  ArrowDown: '向下移动',
  ArrowLeft: '向左移动',
  ArrowRight: '向右移动',
  Tab: 'Tab 快捷背包',
  KeyP: 'P 快捷暂停',
  F3: 'F3 性能统计',
  F5: '刷新页面',
  F11: '全屏切换',
  F12: '开发者工具',
  MetaLeft: '系统快捷键',
  MetaRight: '系统快捷键',
};

const KEY_CODE_PATTERN =
  /^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Space|Tab|Enter|Backspace|Escape|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|Insert|Delete|Home|End|PageUp|PageDown)$/;

export const CONTROL_PREFS_KEY = 'ember-rift-control-prefs-v1';
export const DEFAULT_MUSIC_VOLUME = 0.35;
export const DEFAULT_SFX_VOLUME = 1;

export interface ControlPrefs {
  touchScale: number;
  touchOpacity: number;
  touchLayout: 'right' | 'left';
  showTouchControls: ShowTouchControls;
  gamepadDeadzone: number;
  gamepadVibrate: boolean;
  gamepadBindings: GamepadBindings;
  screenShake: boolean;
  reducedMotion: boolean;
  sfxVolume: number;
  musicVolume: number;
  keyBindings: KeyBindings;
}

export const DEFAULT_CONTROL_PREFS: ControlPrefs = {
  touchScale: 1,
  touchOpacity: 1,
  touchLayout: 'right',
  showTouchControls: 'auto',
  gamepadDeadzone: 0.24,
  gamepadVibrate: true,
  gamepadBindings: DEFAULT_GAMEPAD_BINDINGS,
  screenShake: true,
  reducedMotion: false,
  sfxVolume: DEFAULT_SFX_VOLUME,
  musicVolume: DEFAULT_MUSIC_VOLUME,
  keyBindings: DEFAULT_KEY_BINDINGS,
};

const MIGRATION_PREFIXES = ['ember-'];
const memoryStore = new Map<string, string>();
let migratedFromLocal = false;

// 读取预加载脚本注入的桌面端桥接对象。
function readBridge(): DesktopBridge | null {
  if (typeof window === 'undefined') return null;
  return window.pixiArpgDesktop ?? null;
}

// 获取浏览器本地存储，隐私模式等场景下可能不可用。
function browserLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// 首次启用桌面文件存储时，把浏览器本地存储中的旧数据迁移到文件并清出 localStorage。
function ensureLocalMigration(): void {
  if (migratedFromLocal) return;
  migratedFromLocal = true;
  const bridge = readBridge();
  const local = browserLocalStorage();
  if (!bridge || !local) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < local.length; index += 1) {
      const key = local.key(index);
      if (key && MIGRATION_PREFIXES.some((prefix) => key.startsWith(prefix))) keys.push(key);
    }
    for (const key of keys) {
      const value = local.getItem(key);
      if (value === null) continue;
      if (bridge.storage.getItem(key) === null) bridge.storage.setItem(key, value);
      local.removeItem(key);
    }
  } catch {
    // 迁移失败时继续使用原有 localStorage 数据。
  }
}

// 同步键值存储门面：优先桌面文件桥，其次 localStorage，最后使用内存兜底。
export const appStorage = {
  getItem(key: string): string | null {
    const bridge = readBridge();
    if (bridge) {
      ensureLocalMigration();
      try {
        return bridge.storage.getItem(key);
      } catch {
        // 桥接异常时回退到浏览器存储。
      }
    }
    const local = browserLocalStorage();
    if (local) {
      try {
        return local.getItem(key);
      } catch {
        // 浏览器存储不可用时使用内存兜底。
      }
    }
    return memoryStore.get(key) ?? null;
  },
  setItem(key: string, value: string): boolean {
    const bridge = readBridge();
    if (bridge) {
      ensureLocalMigration();
      try {
        bridge.storage.setItem(key, value);
        return true;
      } catch {
        // 桌面端写入失败直接上报，避免写入读取路径不会查询的浏览器存储。
        return false;
      }
    }
    const local = browserLocalStorage();
    if (local) {
      try {
        local.setItem(key, value);
        return true;
      } catch {
        // 浏览器存储写入失败时使用内存兜底。
      }
    }
    memoryStore.set(key, value);
    return false;
  },
  removeItem(key: string): void {
    const bridge = readBridge();
    if (bridge) {
      ensureLocalMigration();
      try {
        bridge.storage.removeItem(key);
        return;
      } catch {
        // 文件移除失败时放弃本次操作，不回退到浏览器存储。
        return;
      }
    }
    const local = browserLocalStorage();
    if (local) {
      try {
        local.removeItem(key);
        return;
      } catch {
        // 忽略移除异常。
      }
    }
    memoryStore.delete(key);
  },
  keys(): string[] {
    const bridge = readBridge();
    if (bridge && typeof bridge.storage.keys === 'function') {
      try {
        const list = bridge.storage.keys();
        if (Array.isArray(list)) return list.map((item) => String(item));
      } catch {
        // 桥接枚举失败时回退到浏览器存储。
      }
    }
    const local = browserLocalStorage();
    if (local) {
      try {
        const list: string[] = [];
        for (let index = 0; index < local.length; index += 1) {
          const key = local.key(index);
          if (key) list.push(key);
        }
        return list;
      } catch {
        // 忽略枚举异常。
      }
    }
    return Array.from(memoryStore.keys());
  },
};

// 判断当前是否运行在 Electron 桌面端文件存储模式。
export function hasDesktopStorage(): boolean {
  return readBridge() !== null;
}

// 获取桌面端存储位置与模式信息，浏览器环境返回 null。
export function getDesktopStorageInfo(): DesktopStorageInfo | null {
  const bridge = readBridge();
  if (!bridge) return null;
  try {
    return bridge.storage.info();
  } catch {
    return null;
  }
}

// 获取桌面端应用版本与运行环境信息。
export function getDesktopAppInfo(): DesktopAppInfo | null {
  const bridge = readBridge();
  if (!bridge || typeof bridge.appInfo !== 'function') return null;
  try {
    return bridge.appInfo();
  } catch {
    return null;
  }
}

// 统计当前数据占用字节数与键数量；桌面端读取文件真实体积，浏览器端按 ember- 键估算。
export function getStorageUsage(): DesktopStorageUsage & { source: 'desktop' | 'browser' | 'memory' } {
  const bridge = readBridge();
  if (bridge && typeof bridge.storage.usage === 'function') {
    try {
      const usage = bridge.storage.usage();
      return { bytes: Number(usage.bytes) || 0, keys: Number(usage.keys) || 0, source: 'desktop' };
    } catch {
      // 桥接查询失败时继续尝试浏览器存储统计。
    }
  }
  const local = browserLocalStorage();
  if (local) {
    const encoder = new TextEncoder();
    let bytes = 0;
    let keys = 0;
    try {
      for (let index = 0; index < local.length; index += 1) {
        const key = local.key(index);
        if (!key || !key.startsWith('ember-')) continue;
        const value = local.getItem(key) ?? '';
        keys += 1;
        bytes += encoder.encode(key).length + encoder.encode(value).length;
      }
      return { bytes, keys, source: 'browser' };
    } catch {
      // 浏览器存储不可读时回退内存统计。
    }
  }
  let bytes = 0;
  for (const [key, value] of memoryStore) {
    bytes += key.length + value.length;
  }
  return { bytes, keys: memoryStore.size, source: 'memory' };
}

// 在系统文件管理器中打开桌面端数据目录。
export function openDesktopDataDir(): DesktopActionBytes {
  const bridge = readBridge();
  if (!bridge || typeof bridge.storage.openDir !== 'function') {
    return { ok: false, error: '当前为浏览器存储，无法打开本地目录' };
  }
  try {
    return bridge.storage.openDir();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 弹出目录选择框切换桌面端数据目录并迁移现存数据。
export function switchDesktopDataDir(): DesktopStorageSwitchResult {
  const bridge = readBridge();
  if (!bridge || typeof bridge.storage.switchDir !== 'function') {
    return { ok: false, error: '当前为浏览器存储，无法切换数据目录' };
  }
  try {
    return bridge.storage.switchDir();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 清除自定义目录设置并切回默认便携/用户数据目录。
export function resetDesktopDataDir(): DesktopStorageSwitchResult {
  const bridge = readBridge();
  if (!bridge || typeof bridge.storage.resetDir !== 'function') {
    return { ok: false, error: '当前为浏览器存储，无法恢复默认目录' };
  }
  try {
    return bridge.storage.resetDir();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 将自动备份内容写入桌面端备份目录并轮换旧备份。
export function saveAutoBackupFile(content: string): DesktopBackupSaveResult {
  const bridge = readBridge();
  if (!bridge || !bridge.backups) {
    return { ok: false, error: '仅桌面端支持自动备份文件' };
  }
  try {
    return bridge.backups.save(content);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 读取桌面端自动备份文件列表（按时间倒序）。
export function listDesktopBackups(): DesktopBackupItem[] {
  const bridge = readBridge();
  if (!bridge || !bridge.backups) return [];
  try {
    const list = bridge.backups.list();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// 在系统文件管理器中打开自动备份目录。
export function openDesktopBackupDir(): DesktopActionBytes {
  const bridge = readBridge();
  if (!bridge || !bridge.backups) {
    return { ok: false, error: '仅桌面端支持自动备份目录' };
  }
  try {
    return bridge.backups.openDir();
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 读取指定自动备份文件内容，供设置页一键恢复使用。
export function readDesktopBackup(name: string): { ok: boolean; content?: string; error?: string } {
  const bridge = readBridge();
  if (!bridge || !bridge.backups || typeof bridge.backups.read !== 'function') {
    return { ok: false, error: '仅桌面端支持直接读取自动备份' };
  }
  try {
    return bridge.backups.read(name) || { ok: false, error: '读取备份失败' };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// 判断按键码是否可用于自定义键位，排除未知编码与系统保留键。
export function isValidKeyCode(code: string): boolean {
  return KEY_CODE_PATTERN.test(code) && !RESERVED_KEY_CODES[code];
}

// 将 KeyboardEvent.code 转换为中文界面显示标签。
export function keyLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Arrow')) {
    const dirs: Record<string, string> = { Up: '↑', Down: '↓', Left: '←', Right: '→' };
    return dirs[code.slice(5)] ?? code;
  }
  const labels: Record<string, string> = {
    Space: '空格',
    Escape: 'Esc',
    Tab: 'Tab',
    Enter: 'Enter',
    Backspace: '退格',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Backslash: '\\',
    Semicolon: ';',
    Quote: "'",
    Backquote: '`',
    Comma: ',',
    Period: '.',
    Slash: '/',
    Insert: 'Insert',
    Delete: 'Delete',
    Home: 'Home',
    End: 'End',
    PageUp: 'PgUp',
    PageDown: 'PgDn',
  };
  if (labels[code]) return labels[code];
  if (/^F([1-9]|1[0-2])$/.test(code)) return code;
  return code;
}

// 检查自定义键位是否与移动键或其他动作冲突，返回冲突描述。
export function findKeyBindingConflict(bindings: KeyBindings, action: KeyAction, code: string): string | null {
  if (RESERVED_KEY_CODES[code]) return `与固定键「${RESERVED_KEY_CODES[code]}」冲突`;
  for (const item of KEY_ACTIONS) {
    if (item.id !== action && bindings[item.id] === code) return `与「${item.label}」冲突`;
  }
  return null;
}

// 判断按键码是否触发指定动作，默认背包与暂停保留 Tab / P 快捷别名。
export function matchesActionKey(code: string, action: KeyAction, prefs: ControlPrefs): boolean {
  const bindings = prefs.keyBindings;
  if (code === bindings[action]) return true;
  if (action === 'inventory' && bindings.inventory === DEFAULT_KEY_BINDINGS.inventory && code === 'Tab') return true;
  if (action === 'pause' && bindings.pause === DEFAULT_KEY_BINDINGS.pause && code === 'KeyP') return true;
  return false;
}

// 校验并补齐键位绑定：按整套方案判断冲突，允许合法的交换与循环改键，仅回退真正冲突或非法的动作。
export function sanitizeKeyBindings(input: unknown): KeyBindings {
  const result: KeyBindings = { ...DEFAULT_KEY_BINDINGS };
  if (!input || typeof input !== 'object') return result;
  const source = input as Partial<Record<KeyAction, unknown>>;
  const actions = KEY_ACTIONS.map((item) => item.id);
  const proposed: KeyBindings = { ...DEFAULT_KEY_BINDINGS };
  const accepted = new Set<KeyAction>();
  for (const action of actions) {
    const code = source[action];
    if (typeof code !== 'string' || !isValidKeyCode(code) || RESERVED_KEY_CODES[code]) continue;
    proposed[action] = code;
    if (code !== DEFAULT_KEY_BINDINGS[action]) accepted.add(action);
  }
  // 反复消除重复键位：非自定义动作保留默认键优先，其次按动作声明顺序保留先出现的自定义键。
  let changed = true;
  while (changed) {
    changed = false;
    const owner = new Map<string, KeyAction>();
    for (const action of actions) {
      const code = accepted.has(action) ? proposed[action] : DEFAULT_KEY_BINDINGS[action];
      const existing = owner.get(code);
      if (existing === undefined) {
        owner.set(code, action);
        continue;
      }
      const drop = accepted.has(action) ? action : existing;
      if (accepted.has(drop)) {
        accepted.delete(drop);
        changed = true;
      }
    }
  }
  for (const action of accepted) result[action] = proposed[action];
  return result;
}

// 将任意持久化输入归一化为当前版本的完整操控偏好。
export function normalizeControlPrefs(input: unknown): ControlPrefs {
  const source = (input && typeof input === 'object' ? input : {}) as Partial<ControlPrefs>;
  const touchScale = Number(source.touchScale);
  const touchOpacity = Number(source.touchOpacity);
  const deadzone = Number(source.gamepadDeadzone);
  const sfx = Number(source.sfxVolume);
  const music = Number(source.musicVolume);
  const showTouch =
    source.showTouchControls === 'always' || source.showTouchControls === 'never' || source.showTouchControls === 'auto'
      ? source.showTouchControls
      : DEFAULT_CONTROL_PREFS.showTouchControls;
  const gamepad: Partial<Record<GamepadRemapAction, number[]>> =
    source.gamepadBindings && typeof source.gamepadBindings === 'object'
      ? (source.gamepadBindings as Partial<Record<GamepadRemapAction, number[]>>)
      : {};
  const prefersReducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
  return {
    touchScale: Number.isFinite(touchScale) ? Math.min(1.3, Math.max(0.75, touchScale)) : DEFAULT_CONTROL_PREFS.touchScale,
    touchOpacity: Number.isFinite(touchOpacity) ? Math.min(1, Math.max(0.45, touchOpacity)) : DEFAULT_CONTROL_PREFS.touchOpacity,
    touchLayout: source.touchLayout === 'left' ? 'left' : 'right',
    showTouchControls: showTouch,
    gamepadDeadzone: Number.isFinite(deadzone) ? Math.min(0.5, Math.max(0.08, deadzone)) : DEFAULT_CONTROL_PREFS.gamepadDeadzone,
    gamepadVibrate: source.gamepadVibrate === undefined ? DEFAULT_CONTROL_PREFS.gamepadVibrate : Boolean(source.gamepadVibrate),
    gamepadBindings: sanitizeGamepadBindings(gamepad),
    screenShake: source.screenShake === undefined ? DEFAULT_CONTROL_PREFS.screenShake : Boolean(source.screenShake),
    reducedMotion: source.reducedMotion === undefined ? prefersReducedMotion : Boolean(source.reducedMotion),
    sfxVolume: Number.isFinite(sfx) ? Math.min(1, Math.max(0, sfx)) : DEFAULT_CONTROL_PREFS.sfxVolume,
    musicVolume: Number.isFinite(music) ? Math.min(1, Math.max(0, music)) : DEFAULT_CONTROL_PREFS.musicVolume,
    keyBindings: sanitizeKeyBindings(source.keyBindings),
  };
}

// 读取并裁剪操控偏好：触控、手柄、键位、音量与动效选项。
export function loadControlPrefs(): ControlPrefs {
  try {
    const raw = appStorage.getItem(CONTROL_PREFS_KEY);
    if (!raw) return normalizeControlPrefs(null);
    return normalizeControlPrefs(JSON.parse(raw));
  } catch {
    return normalizeControlPrefs(null);
  }
}

// 合并并保存操控偏好，返回实际生效的完整配置。
export function saveControlPrefs(patch: Partial<ControlPrefs>): ControlPrefs {
  const current = loadControlPrefs();
  const nextInput: Partial<ControlPrefs> = {
    ...current,
    ...patch,
    keyBindings: patch.keyBindings ? { ...current.keyBindings, ...patch.keyBindings } : current.keyBindings,
    gamepadBindings: patch.gamepadBindings
      ? { ...current.gamepadBindings, ...patch.gamepadBindings }
      : current.gamepadBindings,
  };
  const next = normalizeControlPrefs(nextInput);
  appStorage.setItem(CONTROL_PREFS_KEY, JSON.stringify(next));
  return next;
}

// 保存文本文件：桌面端弹出系统保存对话框，浏览器端使用下载链接。
export function saveTextFile(suggestedName: string, content: string, mime = 'text/plain'): DesktopSaveResult {
  const bridge = readBridge();
  if (bridge) {
    try {
      return bridge.saveFile({ suggestedName, content, mime });
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  if (typeof document === 'undefined') return { ok: false, error: '当前环境不支持文件下载' };
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = suggestedName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1800);
  return { ok: true };
}
