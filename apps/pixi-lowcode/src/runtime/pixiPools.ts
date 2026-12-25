/**
 * Pixi 全局缓存清理：销毁应用后清空全局对象池与纹理池，
 * 避免下一个 Pixi 应用复用到仍挂着旧渲染器监听器的对象池条目。
 */
import { BigPool, TexturePool } from 'pixi.js';

/** 销毁应用后调用：清空对象池与残留纹理，确保新应用拿到全新的子对象 */
export function releaseSharedPixiPools(): void {
  try {
    BigPool.clear();
  } catch {
    // 忽略对象池清理异常
  }
  try {
    TexturePool.clear(true);
  } catch {
    // 忽略纹理池清理异常
  }
}
