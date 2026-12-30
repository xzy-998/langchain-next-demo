/**
 * 反馈特效层（JuiceFx）：池化粒子、飘字、节点弹性缩放、闪色描边与屏幕震动。
 * fxLayer 位于 world 与 tipLayer 之间，使用设计坐标；粒子与飘字数量受 PerformanceGovernor
 * 系数与反馈设置上限约束，超限时丢弃最旧条目而不是扩容。
 */

import { Container, Graphics, Point, Sprite, Text } from 'pixi.js';
import { ease } from '@/shared/animation';
import type { Application } from 'pixi.js';
import { createText, roundRectPath } from './draw';
import type { PerformanceGovernor } from './perf';
import type { ParticleTextureKind, TextureStore } from './textures';

export interface JuiceFxDeps {
  app: Application;
  world: Container;
  fx: Container;
  getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
  canvas: { width: number; height: number };
  textures: TextureStore;
  governor: PerformanceGovernor;
  isCalm: () => boolean;
}

export interface JuicePolicy {
  /** 同屏活跃粒子上限（已含降档与投影系数） */
  maxParticles: number;
  /** 同屏活跃飘字上限（已含降档系数） */
  maxFloatTexts: number;
  /** 粒子尺寸系数 */
  particleScale: number;
  /** 屏幕震动衰减速度（每秒 trauma 衰减量） */
  shakeDecayPerSec: number;
}

interface Particle {
  sprite: Sprite;
  vx: number;
  vy: number;
  gravity: number;
  rotSpeed: number;
  age: number;
  life: number;
  scale: number;
  kind: ParticleTextureKind;
  /** 翻飞 / 摆动相位，避免同批粒子动作完全同步 */
  phase: number;
  /** 圆环冲击波每秒扩张系数 */
  growRate: number;
}

interface FloatItem {
  text: Text;
  x: number;
  y: number;
  risePx: number;
  durationMs: number;
  elapsed: number;
  staticOnly: boolean;
}

interface ElasticItem {
  nodeId: string;
  view: { root: Container; fxScale?: number } | null;
  scale: number;
  durationMs: number;
  elapsed: number;
  /** 上一帧已写入的缩放系数，用于按差值修正 root.scale */
  lastFx: number;
}

interface FlashItem {
  g: Graphics;
  elapsed: number;
  durationMs: number;
}

const PARTICLE_POOL_SIZE = 220;
const FLOAT_POOL_SIZE = 16;
const DEFAULT_POLICY: JuicePolicy = { maxParticles: 200, maxFloatTexts: 12, particleScale: 1, shakeDecayPerSec: 1.2 };
const PARTICLE_COLORS = ['#F4B740', '#FF7A59', '#5FD3C4', '#2457F5', '#FFFFFF'];

/** 把十六进制颜色混入缓存键（避免非法值进入纹理键） */
function colorKey(color: string): string {
  return color && color.trim() ? color.trim() : '#F4B740';
}

export class JuiceFx {
  private deps: JuiceFxDeps;
  private policy: JuicePolicy = { ...DEFAULT_POLICY };
  private disabled = false;

  private particlePool: Sprite[] = [];
  private particles: Particle[] = [];
  private floatPool: Text[] = [];
  private floatActive: FloatItem[] = [];
  private elasticItems: ElasticItem[] = [];
  private flashes: FlashItem[] = [];
  /** 三层常驻容器固定绘制顺序：闪色描边垫底 → 粒子居中 → 飘字置顶（不依赖 zIndex 排序） */
  private flashLayer: Container;
  private particleLayer: Container;
  private textLayer: Container;

  private trauma = 0;
  private shakeMaxOffset = 12;
  private shakeTime = 0;
  private shaking = false;

  constructor(deps: JuiceFxDeps) {
    this.deps = deps;
    this.flashLayer = new Container();
    this.particleLayer = new Container();
    this.textLayer = new Container();
    deps.fx.addChild(this.flashLayer, this.particleLayer, this.textLayer);
  }

  /** 更新运行时策略（由 FeedbackDirector 在设置或档位变化时写入） */
  setPolicy(policy: Partial<JuicePolicy>): void {
    this.policy = { ...this.policy, ...policy };
  }

  /** 按反馈设置与性能档位系数（粒子 / 飘字系数）重新计算池上限与缩放 */
  applyFeedbackSettings(feedback: {
    particles: { maxActive: number; scale: number };
    floatText: { maxActive: number };
    screenShake: { decayPerSec: number };
  }): void {
    const governor = this.deps.governor;
    const particleFactor = governor ? governor.getParticleFactor() : 1;
    const floatFactor = governor ? governor.getFloatTextFactor() : 1;
    this.policy = {
      maxParticles: Math.max(0, Math.min(200, feedback.particles.maxActive) * particleFactor),
      maxFloatTexts: Math.max(1, Math.min(12, feedback.floatText.maxActive) * floatFactor),
      particleScale: Math.max(0.25, Math.min(2, feedback.particles.scale)),
      shakeDecayPerSec: Math.max(0.2, feedback.screenShake.decayPerSec),
    };
  }

  /** 彻底关闭（动效档位 off 时由调用方 clear 后设置） */
  setDisabled(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.clear();
  }

  // ---------------- 粒子 ----------------

  /** 在指定设计坐标喷发一簇粒子；超过活跃上限时丢弃最旧粒子 */
  burst(
    x: number,
    y: number,
    spec: { kind: 'spark' | 'confetti' | 'ring'; count: number; spreadDeg: number; durationMs: number; colors?: string[] },
  ): void {
    if (this.disabled || this.deps.isCalm()) return;
    if (!this.deps.fx || !this.deps.textures) return;
    const limit = Math.max(0, Math.floor(Math.min(200, this.policy.maxParticles)));
    if (limit <= 0) return;
    const requested = Math.max(0, Math.floor(spec.count));
    if (requested <= 0) return;
    const colors = spec.colors && spec.colors.length > 0 ? spec.colors : PARTICLE_COLORS;
    const texKind: ParticleTextureKind = spec.kind === 'ring' ? 'ring' : spec.kind === 'confetti' ? 'confetti' : 'spark';
    const sizeScale = Math.max(0.5, Math.min(1.5, Math.min(this.deps.canvas.width, this.deps.canvas.height) / 1080));
    const spread = Math.max(1, Math.min(360, spec.spreadDeg));
    const baseLife = Math.max(0.35, Math.min(1.4, spec.durationMs / 1000));
    for (let i = 0; i < requested; i += 1) {
      // 满员时回收最旧粒子，保持内存与绘制量稳定
      if (this.particles.length >= limit) {
        const oldest = this.particles.shift();
        if (oldest) this.releaseParticle(oldest);
      }
      const color = colorKey(colors[i % colors.length]);
      const texture = this.deps.textures.getParticleTexture(texKind, color);
      if (!texture) continue;
      const sprite = this.acquireSprite();
      if (!sprite) break;
      sprite.texture = texture;
      sprite.anchor.set(0.5);
      sprite.position.set(x, y);
      sprite.rotation = Math.random() * Math.PI * 2;
      // 约 25% 作为前景大粒子、其余为背景小粒子，同屏形成景深层次
      const fg = Math.random() < 0.25;
      const depth = fg ? 1.28 : 0.84;
      const baseScale = Math.max(0.25, Math.min(1.8, (0.65 + Math.random() * 0.5) * this.policy.particleScale * sizeScale * depth));
      const scale = texKind === 'ring' ? baseScale * (0.7 + Math.random() * 0.7) : baseScale;
      sprite.scale.set(scale);
      sprite.alpha = 1;
      sprite.visible = true;
      if (!sprite.parent) this.particleLayer.addChild(sprite);
      const angleDeg = spread >= 360 ? Math.random() * 360 : -90 - spread / 2 + Math.random() * spread;
      const angle = (angleDeg * Math.PI) / 180;
      const speed = ((texKind === 'ring' ? 150 : 200) + Math.random() * (texKind === 'ring' ? 120 : 200)) * (texKind === 'ring' ? 1 : depth);
      const gravity =
        texKind === 'ring' ? 0 : texKind === 'confetti' ? 380 + Math.random() * 420 : 520 + Math.random() * 520;
      const particle: Particle = {
        sprite,
        vx: Math.cos(angle) * speed * sizeScale,
        vy: Math.sin(angle) * speed * sizeScale,
        gravity,
        rotSpeed: (texKind === 'confetti' ? (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 180) : 0) * (Math.PI / 180),
        age: 0,
        life: baseLife * (0.85 + Math.random() * 0.3),
        scale,
        kind: texKind,
        phase: Math.random() * Math.PI * 2,
        growRate: texKind === 'ring' ? 0.9 + Math.random() * 0.8 : 0,
      };
      this.particles.push(particle);
    }
  }

  private acquireSprite(): Sprite | null {
    for (const sprite of this.particlePool) {
      if (!sprite.visible) return sprite;
    }
    if (this.particlePool.length >= PARTICLE_POOL_SIZE) return null;
    try {
      const sprite = new Sprite();
      this.particlePool.push(sprite);
      return sprite;
    } catch {
      return null;
    }
  }

  private releaseParticle(particle: Particle): void {
    particle.sprite.visible = false;
    particle.sprite.alpha = 0;
  }

  // ---------------- 飘字 ----------------

  /** 在指定位置显示上浮淡出的反馈文字（✓ +XP / ✗ 再想想 等） */
  floatText(
    text: string,
    x: number,
    y: number,
    spec: { risePx: number; durationMs: number; color?: string; fontSize?: number },
  ): void {
    if (this.disabled || !text) return;
    const calm = this.deps.isCalm();
    const limit = Math.max(0, Math.floor(Math.min(FLOAT_POOL_SIZE - 4, this.policy.maxFloatTexts)));
    if (limit <= 0) return;
    while (this.floatActive.length >= limit) {
      const oldest = this.floatActive.shift();
      if (oldest) this.releaseText(oldest.text);
    }
    const node = this.acquireText();
    if (!node) return;
    // 同位置附近 650ms 内已有飘字时逐层向上错开 50px，避免多条反馈文字叠在一起
    const recent = this.floatActive.filter((item) => item.elapsed < 650 && Math.abs(item.x - x) < 220).length;
    const laneY = y - Math.min(3, recent) * 50;
    node.text = text;
    node.style.fill = spec.color ?? '#F4B740';
    node.style.fontSize = spec.fontSize ?? 30;
    node.style.fontWeight = '700';
    node.anchor.set(0.5);
    node.position.set(x, laneY);
    node.scale.set(1);
    node.alpha = 0;
    node.visible = true;
    if (!node.parent) this.textLayer.addChild(node);
    this.floatActive.push({
      text: node,
      x,
      y: laneY,
      risePx: Math.max(0, spec.risePx),
      durationMs: Math.max(120, spec.durationMs),
      elapsed: 0,
      staticOnly: calm,
    });
  }

  private acquireText(): Text | null {
    for (const item of this.floatPool) {
      if (!item.visible) return item;
    }
    if (this.floatPool.length >= FLOAT_POOL_SIZE) return null;
    try {
      const item = createText('', {
        color: '#F4B740',
        fontSize: 30,
        fontWeight: 700,
        resolution: 2,
        strokeColor: '#0E1B1C',
        strokeWidth: 4,
      });
      this.floatPool.push(item);
      return item;
    } catch {
      return null;
    }
  }

  private releaseText(item: Text): void {
    item.visible = false;
    item.alpha = 0;
  }

  // ---------------- 弹性缩放 ----------------

  /** 对节点做一次弹性放大 / 回弹；只写入 view.fxScale 并按差值同步 root.scale */
  elastic(nodeId: string, view: { root: Container; fxScale?: number } | null, spec: { scale: number; durationMs: number }): void {
    if (this.disabled || this.deps.isCalm()) return;
    if (!view) return;
    const existing = this.elasticItems.find((item) => item.nodeId === nodeId);
    if (existing) {
      // 同一节点连续触发时以新参数重置，不叠加旧系数
      existing.scale = spec.scale;
      existing.durationMs = Math.max(80, spec.durationMs);
      existing.elapsed = 0;
      existing.lastFx = view.fxScale ?? 1;
      return;
    }
    this.elasticItems.push({
      nodeId,
      view,
      scale: Math.max(0.5, Math.min(1.6, spec.scale)),
      durationMs: Math.max(80, spec.durationMs),
      elapsed: 0,
      lastFx: 1,
    });
  }

  // ---------------- 闪色描边 ----------------

  /** 对目标节点做 80–120ms 的高亮描边（通过 fx 层叠加圆角描边，不改节点自身滤镜） */
  flash(view: { node: { x: number; y: number; width: number; height: number; rotation?: number }; root: Container } | null, color: string, durationMs: number): void {
    if (this.disabled || this.deps.isCalm() || !view || !this.deps.fx) return;
    if (this.flashes.length >= 8) return;
    try {
      const center = this.designCenterOf(view.root, view.node.width, view.node.height);
      const padding = 6;
      const x = center.x - view.node.width / 2 - padding;
      const y = center.y - view.node.height / 2 - padding;
      const w = view.node.width + padding * 2;
      const h = view.node.height + padding * 2;
      const g = new Graphics();
      // 外层粗光晕 + 内层亮边，配合 advance 中的缩放形成扩散冲击波
      roundRectPath(g, x, y, w, h, 16);
      g.stroke({ color: colorKey(color), width: 11, alpha: 0.22 });
      roundRectPath(g, x, y, w, h, 16);
      g.stroke({ color: colorKey(color), width: 4, alpha: 0.95 });
      // 绕节点中心缩放，绘制坐标保持不变
      g.pivot.set(center.x, center.y);
      g.position.set(center.x, center.y);
      this.flashLayer.addChild(g);
      this.flashes.push({ g, elapsed: 0, durationMs: Math.max(60, Math.min(200, durationMs)) });
    } catch {
      // 忽略绘制异常
    }
  }

  /** 计算节点中心在设计坐标中的位置 */
  private designCenterOf(root: Container, width: number, height: number): { x: number; y: number } {
    const global = root.toGlobal(new Point(width / 2, height / 2));
    try {
      const local = this.deps.world.toLocal(global);
      return { x: local.x, y: local.y };
    } catch {
      return { x: global.x, y: global.y };
    }
  }

  // ---------------- 屏震 ----------------

  /** 触发屏幕震动：trauma 0..1，偏移幅度只作用于 world.position，不震动 HUD 与飘字 */
  shake(trauma: number, maxOffsetPx?: number): void {
    if (this.disabled || this.deps.isCalm() || !this.deps.world) return;
    const next = Math.max(0, Math.min(1, trauma));
    if (next <= 0) return;
    this.trauma = Math.max(this.trauma, next);
    if (typeof maxOffsetPx === 'number' && Number.isFinite(maxOffsetPx)) {
      this.shakeMaxOffset = Math.max(4, Math.min(18, maxOffsetPx));
    }
    this.shaking = true;
  }

  // ---------------- 每帧推进 ----------------

  /** 每帧推进全部特效；dtMs 为钳制后的帧间隔毫秒 */
  advance(dtMs: number): void {
    const dt = Math.max(0, Math.min(100, dtMs));
    if (dt <= 0) return;
    const dtSec = dt / 1000;

    // 粒子
    if (this.particles.length > 0) {
      const damping = Math.pow(0.98, dt / 16.67);
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.age += dtSec;
        if (p.age >= p.life) {
          this.releaseParticle(p);
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dtSec;
        p.vx *= damping;
        p.vy *= damping;
        p.sprite.x += p.vx * dtSec;
        p.sprite.y += p.vy * dtSec;
        p.sprite.rotation += p.rotSpeed * dtSec;
        const t = p.age / p.life;
        if (p.kind === 'ring') {
          // 同心冲击波：多层不同扩张速度，透明度平方衰减，避免多个环糊成一团
          p.sprite.alpha = Math.max(0, 1 - t) * Math.max(0, 1 - t);
          p.sprite.scale.set(p.scale * (1 + p.age * p.growRate));
        } else if (p.kind === 'confetti') {
          // 彩纸翻飞：纵向按余弦压扁 + 横向正弦摆动
          p.sprite.scale.y = p.scale * (0.45 + 0.55 * Math.abs(Math.cos(p.age * 8 + p.phase)));
          p.sprite.x += Math.sin(p.age * 6 + p.phase) * 26 * dtSec;
          p.sprite.alpha = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
        } else {
          p.sprite.alpha = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
        }
      }
    }

    // 飘字
    if (this.floatActive.length > 0) {
      for (let i = this.floatActive.length - 1; i >= 0; i -= 1) {
        const item = this.floatActive[i];
        item.elapsed += dt;
        const t = Math.min(1, item.elapsed / item.durationMs);
        if (item.staticOnly) {
          item.text.position.set(item.x, item.y);
          item.text.alpha = t < 0.25 ? t / 0.25 : t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.25) : 1;
        } else {
          const eased = ease('easeOutCubic', t);
          item.text.position.set(item.x, item.y - item.risePx * eased);
          item.text.alpha = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
        }
        // 弹入缩放：前 150ms 由 0.62 回弹到 1
        const pop = item.staticOnly ? 1 : 0.62 + 0.38 * ease('easeOutBack', Math.min(1, item.elapsed / 150));
        item.text.scale.set(pop);
        if (t >= 1) {
          this.releaseText(item.text);
          this.floatActive.splice(i, 1);
        }
      }
    }

    // 弹性缩放
    if (this.elasticItems.length > 0) {
      for (let i = this.elasticItems.length - 1; i >= 0; i -= 1) {
        const item = this.elasticItems[i];
        const view = item.view;
        const scalePoint = view?.root?.scale;
        // 页面切换或视图销毁后 root.scale 可能失效，直接移除失效的弹性项
        if (!view || !scalePoint) {
          this.elasticItems.splice(i, 1);
          continue;
        }
        item.elapsed += dt;
        const t = Math.min(1, item.elapsed / item.durationMs);
        const factor = t >= 1 ? 1 : 1 + (item.scale - 1) * ease('easeOutBack', t);
        const ratio = item.lastFx !== 0 ? factor / item.lastFx : 1;
        scalePoint.x *= ratio;
        scalePoint.y *= ratio;
        view.fxScale = factor;
        item.lastFx = factor;
        if (t >= 1) {
          view.fxScale = 1;
          this.elasticItems.splice(i, 1);
        }
      }
    }

    // 闪色描边
    if (this.flashes.length > 0) {
      for (let i = this.flashes.length - 1; i >= 0; i -= 1) {
        const item = this.flashes[i];
        item.elapsed += dt;
        const t = Math.min(1, item.elapsed / item.durationMs);
        // 冲击波：轻微放大 + 平方衰减透明度
        item.g.scale.set(1 + 0.1 * t);
        item.g.alpha = (1 - t) * (1 - t);
        if (t >= 1) {
          try {
            item.g.destroy();
          } catch {
            // 忽略销毁异常
          }
          this.flashes.splice(i, 1);
        }
      }
    }

    // 屏幕震动
    if (this.shaking && this.deps.world) {
      this.shakeTime += dtSec;
      if (this.trauma > 0) {
        const base = this.deps.getStageTransform();
        const shakeAmt = this.trauma * this.trauma * 0.7;
        const dx = this.shakeMaxOffset * shakeAmt * Math.sin(this.shakeTime * 1.7);
        const dy = this.shakeMaxOffset * 0.8 * shakeAmt * Math.sin(this.shakeTime * 2.3);
        this.deps.world.position.set(base.offsetX + dx, base.offsetY + dy);
        this.trauma = Math.max(0, this.trauma - this.policy.shakeDecayPerSec * dtSec);
      } else {
        const base = this.deps.getStageTransform();
        this.deps.world.position.set(base.offsetX, base.offsetY);
        this.shaking = false;
        this.shakeTime = 0;
      }
    }
  }

  isBusy(): boolean {
    return this.particles.length > 0 || this.floatActive.length > 0 || this.elasticItems.length > 0 || this.flashes.length > 0 || this.shaking;
  }

  active(): { particles: number; floatTexts: number; elastic: number; shake: boolean } {
    return {
      particles: this.particles.length,
      floatTexts: this.floatActive.length,
      elastic: this.elasticItems.length,
      shake: this.shaking && this.trauma > 0,
    };
  }

  /** 清空全部特效：归还对象池并撤销未完成的弹性缩放与屏震偏移 */
  clear(): void {
    for (const p of this.particles) this.releaseParticle(p);
    this.particles = [];
    for (const item of this.floatActive) this.releaseText(item.text);
    this.floatActive = [];
    for (const item of this.elasticItems) {
      const view = item.view;
      const scalePoint = view?.root?.scale;
      if (!view || !scalePoint) continue;
      if (item.lastFx !== 0) {
        scalePoint.x /= item.lastFx;
        scalePoint.y /= item.lastFx;
      }
      view.fxScale = 1;
    }
    this.elasticItems = [];
    for (const item of this.flashes) {
      try {
        item.g.destroy();
      } catch {
        // 忽略销毁异常
      }
    }
    this.flashes = [];
    this.trauma = 0;
    this.shakeTime = 0;
    if (this.shaking && this.deps.world) {
      this.shaking = false;
      const base = this.deps.getStageTransform();
      this.deps.world.position.set(base.offsetX, base.offsetY);
    }
  }

  dispose(): void {
    this.clear();
    for (const sprite of this.particlePool) {
      try {
        sprite.destroy();
      } catch {
        // 忽略销毁异常
      }
    }
    this.particlePool = [];
    for (const item of this.floatPool) {
      try {
        item.destroy();
      } catch {
        // 忽略销毁异常
      }
    }
    this.floatPool = [];
  }
}
