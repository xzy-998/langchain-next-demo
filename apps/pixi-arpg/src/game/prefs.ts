// 运行时存储适配：Electron 桌面端映射到本地文件，浏览器环境回退到 localStorage。

import {
  DEFAULT_GAMEPAD_BINDINGS,
  sanitizeGamepadBindings,
  type GamepadBindings,
  type GamepadRemapAction,
} from './gamepad.ts';
import type { AssistMode } from './assist.ts';

export interface DesktopStorageInfo {
  mode: 'portable' | 'user' | 'custom' | 'browser';
  dataDir: string;
  quarantinedFile?: string | null;
  /** 已保存的自定义目录不可写并回退默认目录时，记录该失效目录供设置页提示与清理。 */
  customDirUnavailable?: string | null;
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
    removeItem(key: string): boolean;
    info(): DesktopStorageInfo;
    keys?(): string[];
    usage?(): DesktopStorageUsage;
    openDir?(): DesktopActionBytes;
    openDirAsync?(): Promise<DesktopActionBytes>;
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
    openDirAsync?(): Promise<DesktopActionBytes>;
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

// 判断自动模式是否显示虚拟触控操控所需的设备信号，由调用方从运行环境采集，便于单元测试。
export interface TouchDeviceSignals {
  /** 是否运行在 Electron 桌面端（暴露了桌面存储桥接）。 */
  desktopApp: boolean;
  /** navigator.userAgent。 */
  userAgent: string;
  /** 运行环境是否支持 matchMedia 指针能力查询。 */
  mediaSupported: boolean;
  /** 主指针是否为触屏等粗糙指针 (pointer: coarse)。 */
  coarsePointer: boolean;
  /** 主指针是否为鼠标、触控板等精细指针 (pointer: fine)。 */
  finePointer: boolean;
  /** 主指针是否不支持悬停 (hover: none)。 */
  noHover: boolean;
  /** navigator.maxTouchPoints。 */
  maxTouchPoints: number;
}

// 移动设备 UA 关键字：用于识别手机、平板与移动系统浏览器。
const MOBILE_UA_PATTERN = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony|Windows Phone/i;

// 判断自动模式下是否按触屏主设备显示虚拟摇杆与技能按钮：手机、平板等以触控为主的设备返回 true，
// 电脑桌面端（含 Electron 桌面应用与主指针仍为鼠标的触屏笔记本）返回 false，需要时可用「始终显示」手动开启。
export function prefersTouchControls(signals: TouchDeviceSignals): boolean {
  // 桌面应用始终按电脑处理。
  if (signals.desktopApp) return false;
  if (MOBILE_UA_PATTERN.test(signals.userAgent)) return true;
  // iPad 在桌面版界面下 UA 与 Mac 相同，通过触控点数区分。
  if (/Macintosh/i.test(signals.userAgent) && signals.maxTouchPoints > 1) return true;
  if (signals.mediaSupported) {
    // 主指针为触屏且不支持悬停，说明设备以触控为主要输入方式。
    if (signals.coarsePointer && signals.noHover) return true;
    // 主指针为触屏且不存在精细指针，同样按纯触屏设备处理。
    if (signals.coarsePointer && !signals.finePointer) return true;
    // 其余情况（主指针为鼠标或触控板，或存在精细指针的触屏笔记本）按电脑处理。
    return false;
  }
  // 无法查询指针能力时退回触控点数判断。
  return signals.maxTouchPoints > 0;
}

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
  Enter: '确认与开始',
  NumpadEnter: '确认与开始',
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
  /** 打击停顿开关（关闭后命中不再短暂减速）。 */
  hitStop: boolean;
  /** 打击停顿时长倍率（0–1.5）。 */
  hitStopScale: number;
  /** 伤害数字显示策略：全部 / 仅暴击 / 关闭。 */
  damageNumbers: 'all' | 'crit' | 'off';
  /** 屏震强度倍率（0–1；reducedMotion 开启时仍为 0）。 */
  shakeScale: number;
  /** 辅助瞄准强度（0–1，仅触控与手柄瞄准时生效）。 */
  aimAssist: number;
  /** 触控摇杆死区（0.05–0.25）。 */
  touchDeadzone: number;
  /** 触控摇杆模式：浮动 / 固定。 */
  touchJoystickMode: 'floating' | 'fixed';
  /** 触控震动反馈（命中/受伤时调用 navigator.vibrate）。 */
  touchHaptic: boolean;
  /** 手柄灵敏度（0.5–1.5）。 */
  gamepadSensitivity: number;
  /** 手柄震动强度（0–1）。 */
  gamepadVibrateStrength: number;
  /** 手柄内死区（0.04–0.2），用于径向死区换算。 */
  gamepadInnerDeadzone: number;
  /** 余烬援助模式：auto 按连续失败次数自动启用，on 固定开启，off 关闭。 */
  assistMode: AssistMode;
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
  hitStop: true,
  hitStopScale: 1,
  damageNumbers: 'all',
  shakeScale: 1,
  aimAssist: 0.6,
  touchDeadzone: 0.1,
  touchJoystickMode: 'floating',
  touchHaptic: false,
  gamepadSensitivity: 1,
  gamepadVibrateStrength: 1,
  gamepadInnerDeadzone: 0.08,
  assistMode: 'auto',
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
    // 内存兜底优先：浏览器存储写入失败时记录的键值不会再被 localStorage 的 null 或旧值遮蔽。
    if (memoryStore.has(key)) return memoryStore.get(key) ?? null;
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
  // 读取已持久化的原始值（跳过内存兜底），供事务回滚基线与变更比较使用，避免未落盘的内存值覆盖已保存数据。
  getPersistedItem(key: string): string | null {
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
        // 浏览器存储不可用时视为无持久化值。
      }
    }
    return null;
  },
  setItem(key: string, value: string): boolean {
    const bridge = readBridge();
    if (bridge) {
      ensureLocalMigration();
      try {
        bridge.storage.setItem(key, value);
        memoryStore.delete(key);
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
        // 写入成功后清理同键的内存兜底值，避免旧内存值继续遮住最新写入。
        memoryStore.delete(key);
        return true;
      } catch {
        // 浏览器存储写入失败时使用内存兜底。
      }
    }
    memoryStore.set(key, value);
    return false;
  },
  removeItem(key: string): boolean {
    memoryStore.delete(key);
    const bridge = readBridge();
    if (bridge) {
      ensureLocalMigration();
      try {
        bridge.storage.removeItem(key);
        return true;
      } catch {
        // 文件移除失败时放弃本次操作，不回退到浏览器存储，由调用方按返回值决定是否回滚。
        return false;
      }
    }
    const local = browserLocalStorage();
    if (local) {
      try {
        local.removeItem(key);
        return true;
      } catch {
        // 移除异常时返回失败，避免上层误以为已清理旧键。
        return false;
      }
    }
    return true;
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
    // 合并 localStorage 与内存兜底中的键，保证写入失败的键仍能被上层枚举到。
    const merged = new Set<string>();
    const local = browserLocalStorage();
    if (local) {
      try {
        for (let index = 0; index < local.length; index += 1) {
          const key = local.key(index);
          if (key) merged.add(key);
        }
      } catch {
        // 忽略枚举异常。
      }
    }
    for (const key of memoryStore.keys()) merged.add(key);
    return Array.from(merged);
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
    // 合并 localStorage 与内存兜底中的 ember- 键（内存值覆盖同键旧值），避免写入失败的键在占用统计中缺失。
    const entries = new Map<string, string>();
    try {
      for (let index = 0; index < local.length; index += 1) {
        const key = local.key(index);
        if (!key || !key.startsWith('ember-')) continue;
        entries.set(key, local.getItem(key) ?? '');
      }
      for (const [key, value] of memoryStore) {
        if (key.startsWith('ember-')) entries.set(key, value);
      }
      let bytes = 0;
      for (const [key, value] of entries) bytes += encoder.encode(key).length + encoder.encode(value).length;
      return { bytes, keys: entries.size, source: 'browser' };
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

// 异步打开桌面端数据目录：桌面端等待 shell.openPath 结果，失败时把系统错误原因反馈给界面。
export async function openDesktopDataDirAsync(): Promise<DesktopActionBytes> {
  const bridge = readBridge();
  if (!bridge || !bridge.storage) return { ok: false, error: '当前为浏览器存储，无法打开本地目录' };
  if (typeof bridge.storage.openDirAsync === 'function') {
    try {
      return await bridge.storage.openDirAsync();
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  return openDesktopDataDir();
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

// 异步打开自动备份目录：桌面端等待 shell.openPath 结果，失败时把系统错误原因反馈给界面。
export async function openDesktopBackupDirAsync(): Promise<DesktopActionBytes> {
  const bridge = readBridge();
  if (!bridge || !bridge.backups) return { ok: false, error: '仅桌面端支持自动备份目录' };
  if (typeof bridge.backups.openDirAsync === 'function') {
    try {
      return await bridge.backups.openDirAsync();
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  return openDesktopBackupDir();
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

// 判断按键码是否命中玩家自定义（相对默认键位有改动）的动作键，用于让改键优先于塔防 / 搜打撤固定热键。
export function matchesCustomActionKey(code: string, prefs: ControlPrefs): boolean {
  return KEY_ACTIONS.some(
    (item) => prefs.keyBindings[item.id] !== DEFAULT_KEY_BINDINGS[item.id] && matchesActionKey(code, item.id, prefs),
  );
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
  const hitStopScale = Number(source.hitStopScale);
  const shakeScale = Number(source.shakeScale);
  const aimAssist = Number(source.aimAssist);
  const touchDeadzone = Number(source.touchDeadzone);
  const gamepadSensitivity = Number(source.gamepadSensitivity);
  const gamepadVibrateStrength = Number(source.gamepadVibrateStrength);
  const gamepadInnerDeadzone = Number(source.gamepadInnerDeadzone);
  const showTouch =
    source.showTouchControls === 'always' || source.showTouchControls === 'never' || source.showTouchControls === 'auto'
      ? source.showTouchControls
      : DEFAULT_CONTROL_PREFS.showTouchControls;
  const damageNumbers =
    source.damageNumbers === 'all' || source.damageNumbers === 'crit' || source.damageNumbers === 'off'
      ? source.damageNumbers
      : DEFAULT_CONTROL_PREFS.damageNumbers;
  const touchJoystickMode =
    source.touchJoystickMode === 'floating' || source.touchJoystickMode === 'fixed'
      ? source.touchJoystickMode
      : DEFAULT_CONTROL_PREFS.touchJoystickMode;
  const assistMode: AssistMode =
    source.assistMode === 'on' || source.assistMode === 'off' || source.assistMode === 'auto'
      ? source.assistMode
      : DEFAULT_CONTROL_PREFS.assistMode;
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
    hitStop: source.hitStop === undefined ? DEFAULT_CONTROL_PREFS.hitStop : Boolean(source.hitStop),
    hitStopScale: Number.isFinite(hitStopScale) ? Math.min(1.5, Math.max(0, hitStopScale)) : DEFAULT_CONTROL_PREFS.hitStopScale,
    damageNumbers,
    shakeScale: Number.isFinite(shakeScale) ? Math.min(1, Math.max(0, shakeScale)) : DEFAULT_CONTROL_PREFS.shakeScale,
    aimAssist: Number.isFinite(aimAssist) ? Math.min(1, Math.max(0, aimAssist)) : DEFAULT_CONTROL_PREFS.aimAssist,
    touchDeadzone: Number.isFinite(touchDeadzone) ? Math.min(0.25, Math.max(0.05, touchDeadzone)) : DEFAULT_CONTROL_PREFS.touchDeadzone,
    touchJoystickMode,
    touchHaptic: source.touchHaptic === undefined ? DEFAULT_CONTROL_PREFS.touchHaptic : Boolean(source.touchHaptic),
    gamepadSensitivity: Number.isFinite(gamepadSensitivity) ? Math.min(1.5, Math.max(0.5, gamepadSensitivity)) : DEFAULT_CONTROL_PREFS.gamepadSensitivity,
    gamepadVibrateStrength: Number.isFinite(gamepadVibrateStrength) ? Math.min(1, Math.max(0, gamepadVibrateStrength)) : DEFAULT_CONTROL_PREFS.gamepadVibrateStrength,
    gamepadInnerDeadzone: Number.isFinite(gamepadInnerDeadzone) ? Math.min(0.2, Math.max(0.04, gamepadInnerDeadzone)) : DEFAULT_CONTROL_PREFS.gamepadInnerDeadzone,
    assistMode,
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
