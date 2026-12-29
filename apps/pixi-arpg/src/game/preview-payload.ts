// 实时预览配置负载：编辑器通过本地存储把草稿显式交给预览页面，避免预览若缺少宿主存储桥接而读取旧数据。

import type { GameConfig } from './types.ts';
import { parseGameConfig } from './schema.ts';

export const PREVIEW_PAYLOAD_KEY = 'ember-rift-preview-payload-v1';
/** 预览负载有效期：超过该时长视为过期残留，避免旧标签页配置串入新的预览。 */
export const PREVIEW_PAYLOAD_TTL_MS = 10 * 60 * 1000;

/**
 * 写入实时预览配置负载，供对应作品（或示例本体 projectId 为 null）的预览页面一次性读取。
 * 负载携带写入时间与作品归属，跨作品或过期的负载不会被消费。
 */
export function writePreviewPayload(config: GameConfig, projectId: string | null = null): void {
  try {
    window.localStorage.setItem(PREVIEW_PAYLOAD_KEY, JSON.stringify({ at: Date.now(), projectId, config }));
  } catch {
    // 存储不可用时由预览页面回退到常规草稿读取。
  }
}

/**
 * 读取并清除匹配的预览配置负载：仅当负载归属（projectId）与当前预览页一致且未过期时才消费并返回配置；
 * 归属不一致时保留负载给对应标签页；过期负载直接清除；格式异常返回 null。
 */
export function consumePreviewPayload(expectedProjectId: string | null = null, now = Date.now()): GameConfig | null {
  try {
    const raw = window.localStorage.getItem(PREVIEW_PAYLOAD_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { at?: number; projectId?: string | null; config?: unknown };
    const at = Number(data.at);
    // 时间戳缺失或已超过有效期：视为过期残留并清理，由调用方回退到常规草稿读取。
    if (!Number.isFinite(at) || now - at > PREVIEW_PAYLOAD_TTL_MS) {
      window.localStorage.removeItem(PREVIEW_PAYLOAD_KEY);
      return null;
    }
    const payloadProjectId = typeof data.projectId === 'string' && data.projectId ? data.projectId : null;
    // 归属校验：其他作品的预览负载不在这里消费，避免跨作品串味。
    if (payloadProjectId !== (expectedProjectId || null)) return null;
    window.localStorage.removeItem(PREVIEW_PAYLOAD_KEY);
    const parsed = parseGameConfig(JSON.stringify(data.config ?? {}));
    return parsed.ok ? parsed.config : null;
  } catch {
    return null;
  }
}
