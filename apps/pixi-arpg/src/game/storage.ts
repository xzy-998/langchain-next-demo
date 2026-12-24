import type { GameConfig } from './types.ts';
import {
  createDefaultGameConfig,
  normalizeGameConfig,
  parseGameConfig,
  stringifyGameConfig,
} from './schema.ts';

export const ACTIVE_GAME_KEY = 'ember-rift-active-game-v1';
export const EDITOR_DRAFT_KEY = 'ember-rift-editor-draft-v1';
export const MUTE_KEY = 'ember-rift-mute-v1';

// 根据游戏标识生成独立的最佳战绩存档键，默认模板沿用旧存档键。
export function recordKeyFor(gameId: string): string {
  return gameId === 'ember-rift' ? 'ember-rift-record-v1' : `ember-rift-record-${gameId}`;
}

// 从本地存储读取并校验游戏配置，损坏或缺失时回退到默认模板。
export function loadStoredConfig(key: string): GameConfig {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return createDefaultGameConfig();
    const parsed = parseGameConfig(raw);
    return parsed.ok ? parsed.config : createDefaultGameConfig();
  } catch {
    return createDefaultGameConfig();
  }
}

// 将游戏配置写入本地存储。
export function saveStoredConfig(key: string, config: GameConfig): void {
  try {
    localStorage.setItem(key, stringifyGameConfig(normalizeGameConfig(config)));
  } catch {
    // 本地存储不可用时保持当前会话内的配置生效。
  }
}

// 读取正式游戏配置：玩家通过低代码工坊应用后生效。
export function loadActiveConfig(): GameConfig {
  return loadStoredConfig(ACTIVE_GAME_KEY);
}

// 保存正式游戏配置。
export function saveActiveConfig(config: GameConfig): void {
  saveStoredConfig(ACTIVE_GAME_KEY, config);
}

// 读取低代码工坊草稿配置，供编辑器与预览画布共用。
export function loadDraftConfig(): GameConfig {
  return loadStoredConfig(EDITOR_DRAFT_KEY);
}

// 保存低代码工坊草稿配置。
export function saveDraftConfig(config: GameConfig): void {
  saveStoredConfig(EDITOR_DRAFT_KEY, config);
}

// 判断本地是否已有已应用的自定义配置。
export function hasActiveConfig(): boolean {
  try {
    return Boolean(localStorage.getItem(ACTIVE_GAME_KEY));
  } catch {
    return false;
  }
}

// 读取全局静音设置。
export function loadMutedSetting(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

// 保存全局静音设置。
export function saveMutedSetting(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // 忽略存储不可用异常。
  }
}
