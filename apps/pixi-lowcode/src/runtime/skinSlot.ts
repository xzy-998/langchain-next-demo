/**
 * 玩法皮肤纹理槽：为按状态频繁重建的互动视图按需取得 SVG 材质纹理。
 * 纹理已就绪时同步返回；尚未栅格化完成时返回 null 并登记回调，
 * 待纹理就绪后回调视图重建并请求重绘；视图销毁时释放订阅。
 */

import type { Sprite, Texture } from 'pixi.js';
import type { SceneBuildContext } from './types';

export interface SkinTextureSpec {
  /** 纹理缓存键（相同键共享同一张纹理） */
  key: string;
  /** 内联 SVG 画稿 */
  svg: string;
  width: number;
  height: number;
}

export interface SkinSlot {
  /**
   * 读取纹理：已就绪时同步返回纹理；未就绪时返回 null，并在纹理首次就绪时调用一次 onReady。
   * 视图在回调里触发重建后，重建过程再次调用 get() 即可同步拿到纹理。
   */
  get(spec: SkinTextureSpec, onReady: () => void): Texture | null;
  /** 释放订阅与待处理登记（视图销毁时调用） */
  dispose(): void;
}

interface PendingEntry {
  spec: SkinTextureSpec;
  onReady: () => void;
  /** 通知驱动的重试次数：纹理栅格化失败时最多重试数次后放弃，保留视图兜底绘制 */
  flushTries: number;
}

/** 单个纹理允许的最大逻辑像素面积（超过时退回纯色兜底，避免生成超大画布） */
const MAX_SKIN_AREA = 1600 * 1200;

export function createSkinSlot(ctx: SceneBuildContext): SkinSlot {
  const pending = new Map<string, PendingEntry>();
  let unsubscribe: (() => void) | null = null;
  let disposed = false;

  const stop = (): void => {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };

  const flush = (): void => {
    if (disposed) return;
    const readyCallbacks: (() => void)[] = [];
    for (const [key, entry] of Array.from(pending.entries())) {
      const texture = ctx.textures.getSvgTexture(entry.spec.key, entry.spec.svg, entry.spec.width, entry.spec.height);
      if (texture) {
        pending.delete(key);
        readyCallbacks.push(entry.onReady);
        continue;
      }
      entry.flushTries += 1;
      if (entry.flushTries > 3) pending.delete(key);
    }
    if (pending.size === 0) stop();
    for (const callback of readyCallbacks) callback();
    if (readyCallbacks.length > 0) ctx.requestRender();
  };

  const start = (): void => {
    if (unsubscribe || disposed) return;
    unsubscribe = ctx.textures.subscribe(flush);
  };

  return {
    get(spec, onReady) {
      if (disposed) return null;
      // 极端尺寸（如编辑器把节点拉到数千像素）不生成材质纹理，保留纯色兜底
      if (
        !Number.isFinite(spec.width) ||
        !Number.isFinite(spec.height) ||
        spec.width <= 0 ||
        spec.height <= 0 ||
        spec.width * spec.height > MAX_SKIN_AREA
      ) {
        return null;
      }
      const texture = ctx.textures.getSvgTexture(spec.key, spec.svg, spec.width, spec.height);
      if (texture) {
        pending.delete(spec.key);
        if (pending.size === 0) stop();
        return texture;
      }
      const existing = pending.get(spec.key);
      if (existing) {
        // 重建后闭包已更新，覆盖为最新的重建回调
        existing.onReady = onReady;
      } else {
        pending.set(spec.key, { spec, onReady, flushTries: 0 });
      }
      start();
      return null;
    },
    dispose() {
      disposed = true;
      pending.clear();
      stop();
    },
  };
}

/** 将纹理铺满卡片区域（不拦截指针事件） */
export function bindSkinSprite(sprite: Sprite, texture: Texture | null, width: number, height: number): boolean {
  if (!texture) return false;
  sprite.texture = texture;
  sprite.width = width;
  sprite.height = height;
  sprite.visible = true;
  sprite.eventMode = 'none';
  return true;
}
