/**
 * 运行时纹理仓库：把内嵌图片资源与内置 SVG 图标异步加载为 Pixi 纹理并缓存。
 * 编辑器画布、预览窗口与导出 HTML 共用同一实现，加载完成时通知宿主重绘。
 */

import { CanvasSource, ImageSource, Texture } from 'pixi.js';
import { buildIconDataUrl } from '@/shared/icons';
import { normalizeHex } from '@/shared/palette';
import type { Asset } from '@/shared/types';

/** 粒子纹理种类：星点 / 彩纸 / 圆环 */
export type ParticleTextureKind = 'spark' | 'confetti' | 'ring';

/** 在 2D 画布上同步绘制粒子形状，返回 32×32 画布（不依赖异步图片加载） */
function drawParticleCanvas(kind: ParticleTextureKind, color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, 32, 32);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (kind === 'confetti') {
    // 略微倾斜的圆角长条，像彩纸碎片
    ctx.translate(16, 16);
    ctx.rotate(-0.35);
    ctx.beginPath();
    const w = 18;
    const h = 9;
    const r = 2.5;
    ctx.moveTo(-w / 2 + r, -h / 2);
    ctx.lineTo(w / 2 - r, -h / 2);
    ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    ctx.lineTo(w / 2, h / 2 - r);
    ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    ctx.lineTo(-w / 2 + r, h / 2);
    ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    ctx.lineTo(-w / 2, -h / 2 + r);
    ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'ring') {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(16, 16, 11, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // 星点：中心亮圆加四向尖角
    ctx.beginPath();
    ctx.arc(16, 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, 2);
    ctx.lineTo(18.4, 13.6);
    ctx.lineTo(30, 16);
    ctx.lineTo(18.4, 18.4);
    ctx.lineTo(16, 30);
    ctx.lineTo(13.6, 18.4);
    ctx.lineTo(2, 16);
    ctx.lineTo(13.6, 13.6);
    ctx.closePath();
    ctx.fill();
  }
  return canvas;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('图片解码失败'));
    image.src = src;
  });
}

/** 把 SVG 字符串按目标像素尺寸栅格化到画布并包装为纹理 */
async function rasterizeIcon(name: string, color: string, strokeWidth: number, pixelSize: number): Promise<Texture> {
  const size = Math.max(32, Math.min(768, Math.round(pixelSize)));
  const svgDataUrl = buildIconDataUrl(name, color, strokeWidth, 24);
  const image = await loadHtmlImage(svgDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    context.clearRect(0, 0, size, size);
    context.drawImage(image, 0, 0, size, size);
  }
  const source = new CanvasSource({ resource: canvas, resolution: 1 });
  return new Texture({ source });
}

export class TextureStore {
  private assets: Asset[] = [];
  private textures = new Map<string, Texture>();
  private pending = new Map<string, Promise<Texture | null>>();
  private listeners = new Set<() => void>();
  private disposed = false;

  constructor(assets: Asset[] = []) {
    this.assets = assets;
  }

  /** 更新当前项目的资源列表（资源只增不减时保持缓存有效） */
  setAssets(assets: Asset[]): void {
    this.assets = assets;
  }

  /** 订阅纹理加载完成通知，返回取消订阅函数 */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    if (this.disposed) return;
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
        // 单个监听器异常不影响其它订阅者
      }
    }
  }

  /** 获取图片资源纹理；尚未加载完成时返回 null 并异步加载 */
  getAssetTexture(assetId: string): Texture | null {
    if (!assetId) return null;
    const key = `asset:${assetId}`;
    const cached = this.textures.get(key);
    if (cached) return cached;
    if (this.pending.has(key)) return null;
    const asset = this.assets.find((item) => item.id === assetId && item.kind === 'image');
    if (!asset) return null;
    const task = loadHtmlImage(asset.dataUrl)
      .then((image) => {
        if (this.disposed) return null;
        const width = image.naturalWidth || image.width || 1;
        const height = image.naturalHeight || image.height || 1;
        const source = new ImageSource({ resource: image, resolution: 1 });
        const texture = new Texture({ source });
        // 记录原始像素比，供图片节点按比例适配
        texture.source.label = `${assetId}:${width}x${height}`;
        this.textures.set(key, texture);
        return texture;
      })
      .catch(() => null)
      .finally(() => {
        this.pending.delete(key);
        this.notify();
      });
    this.pending.set(key, task);
    return null;
  }

  /** 获取由内联 SVG 栅格化的皮肤纹理：按缓存键去重并异步加载，完成后通知宿主重绘 */
  getSvgTexture(cacheKey: string, svg: string, width: number, height: number): Texture | null {
    if (typeof document === 'undefined') return null;
    const key = `svg:${cacheKey}`;
    const cached = this.textures.get(key);
    if (cached) return cached;
    if (this.pending.has(key)) return null;
    // 大尺寸皮肤降低栅格倍率，控制显存占用
    const ratio = width * height > 600 * 420 ? 1.5 : 2;
    const pixelWidth = Math.max(1, Math.ceil(width * ratio));
    const pixelHeight = Math.max(1, Math.ceil(height * ratio));
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const task = loadHtmlImage(dataUrl)
      .then((image) => {
        if (this.disposed) return null;
        const canvas = document.createElement('canvas');
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        const context = canvas.getContext('2d');
        if (context) {
          context.clearRect(0, 0, pixelWidth, pixelHeight);
          context.drawImage(image, 0, 0, pixelWidth, pixelHeight);
        }
        const source = new CanvasSource({ resource: canvas, resolution: 1 });
        const texture = new Texture({ source });
        this.textures.set(key, texture);
        return texture;
      })
      .catch(() => null)
      .finally(() => {
        this.pending.delete(key);
        this.notify();
      });
    this.pending.set(key, task);
    return null;
  }

  /** 获取内置图标纹理；pixelSize 会按 32 像素向上取整以复用缓存 */
  getIconTexture(name: string, color: string, strokeWidth: number, pixelSize: number): Texture | null {
    const bucket = Math.min(512, Math.max(64, Math.ceil(pixelSize / 32) * 32));
    const key = `icon:${name}:${color}:${strokeWidth}:${bucket}`;
    const cached = this.textures.get(key);
    if (cached) return cached;
    if (this.pending.has(key)) return null;
    const task = rasterizeIcon(name, color, strokeWidth, bucket)
      .then((texture) => {
        if (this.disposed) {
          texture.destroy(true);
          return null;
        }
        this.textures.set(key, texture);
        return texture;
      })
      .catch(() => null)
      .finally(() => {
        this.pending.delete(key);
        this.notify();
      });
    this.pending.set(key, task);
    return null;
  }

  /** 获取粒子纹理（星点 / 彩纸 / 圆环）：同步绘制并缓存，按种类与颜色去重 */
  getParticleTexture(kind: ParticleTextureKind, color: string): Texture | null {
    if (this.disposed) return null;
    const normalized = normalizeHex(color, '#F4B740');
    const key = `particle:${kind}:${normalized}`;
    const cached = this.textures.get(key);
    if (cached) return cached;
    const canvas = drawParticleCanvas(kind, normalized);
    if (!canvas) return null;
    try {
      const source = new CanvasSource({ resource: canvas, resolution: 1 });
      const texture = new Texture({ source });
      this.textures.set(key, texture);
      return texture;
    } catch {
      return null;
    }
  }

  /** 读取图片资源的原始尺寸信息（用于图片节点占位与比例计算） */
  getAssetMeta(assetId: string): Asset | undefined {
    return this.assets.find((item) => item.id === assetId && item.kind === 'image');
  }

  /** 等待当前全部异步纹理（图片与图标）加载结束，超时后仍然结束以免阻塞导出 */
  async whenSettled(timeoutMs = 4000): Promise<void> {
    const started = typeof performance !== 'undefined' ? performance.now() : Date.now();
    while (this.pending.size > 0) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - started >= timeoutMs) break;
      await new Promise<void>((resolve) => setTimeout(resolve, 16));
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 16));
  }

  /** 销毁全部纹理与缓存 */
  dispose(): void {
    this.disposed = true;
    for (const texture of this.textures.values()) {
      try {
        texture.destroy(true);
      } catch {
        // 纹理可能已被 Pixi 内部清理
      }
    }
    this.textures.clear();
    this.pending.clear();
    this.listeners.clear();
  }
}
