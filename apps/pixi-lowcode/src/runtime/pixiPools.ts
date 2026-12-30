/**
 * Pixi 全局缓存清理：销毁应用前清空纹理池、销毁后清空全局对象池与残留纹理，
 * 避免下一个 Pixi 应用复用到仍挂着旧渲染器监听器的对象池条目。
 */
import { BigPool, TexturePool, type Application } from 'pixi.js';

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

/** 安全销毁 Pixi 应用：先清空纹理池避免销毁过程触发滤镜响应 evict，再销毁应用并清理全局池 */
export function disposePixiApplication(app: Application | null | undefined): void {
  if (!app) return;
  try {
    TexturePool.clear(true);
  } catch {
    // 忽略纹理池清理异常
  }
  try {
    app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true, context: true });
  } catch {
    // 忽略应用销毁异常
  }
  releaseSharedPixiPools();
}
