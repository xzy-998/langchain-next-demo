// 实时预览配置负载：编辑器通过本地存储把草稿显式交给预览页面，避免预览若缺少宿主存储桥接而读取旧数据。

import type { GameConfig } from './types.ts';
import { parseGameConfig } from './schema.ts';

export const PREVIEW_PAYLOAD_KEY = 'ember-rift-preview-payload-v1';

// 写入实时预览配置负载，供预览页面加载时一次性读取。
export function writePreviewPayload(config: GameConfig): void {
  try {
    window.localStorage.setItem(PREVIEW_PAYLOAD_KEY, JSON.stringify({ at: Date.now(), config }));
  } catch {
    // 存储不可用时由预览页面回退到常规草稿读取。
  }
}

// 读取并清除预览配置负载，格式异常时返回 null。
export function consumePreviewPayload(): GameConfig | null {
  try {
    const raw = window.localStorage.getItem(PREVIEW_PAYLOAD_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(PREVIEW_PAYLOAD_KEY);
    const data = JSON.parse(raw) as { at?: number; config?: unknown };
    const parsed = parseGameConfig(JSON.stringify(data.config ?? {}));
    return parsed.ok ? parsed.config : null;
  } catch {
    return null;
  }
}
