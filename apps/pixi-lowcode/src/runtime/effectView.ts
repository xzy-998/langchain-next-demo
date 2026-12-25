/**
 * 粒子特效节点视图：彩纸、星光、雪花、气泡与萤火虫五种粒子效果。
 * 编辑器内以虚线占位框展示区域，预览与导出时运行真实粒子模拟。
 */

import { Container, Graphics, Text } from 'pixi.js';
import type { EffectKind, EffectNode } from '@/shared/types';
import { createText, drawDashedRect } from './draw';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  angle: number;
  spin: number;
  angleSpeed: number;
  life: number;
  age: number;
  swayAmp: number;
  swayPhase: number;
  swaySpeed: number;
  baseX: number;
  baseY: number;
  widthScale: number;
}

const KIND_LABELS: Record<EffectKind, string> = {
  confetti: '彩纸',
  sparkles: '星光',
  snow: '雪花',
  bubbles: '气泡',
  fireflies: '萤火虫',
};

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickColor(colors: string[]): string {
  if (!colors.length) return '#F4B740';
  return colors[Math.floor(Math.random() * colors.length)];
}

export function createEffectView(node: EffectNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = node.width;
  const H = node.height;
  const kind = node.kind;
  const colors = node.colors.length ? node.colors : ['#F4B740'];

  if (ctx.editorMode) {
    const g = new Graphics();
    drawDashedRect(g, 1, 1, W - 2, H - 2, '#8FA6A1', { width: 1.5, dash: 10, gap: 7, alpha: 0.9 });
    content.addChild(g);
    const label = createText(`粒子特效 · ${KIND_LABELS[kind]}（${node.count} 个）`, {
      color: '#7C948E',
      fontSize: 20,
      fontWeight: 500,
      align: 'center',
      resolution: 2,
    });
    label.anchor.set(0.5);
    label.position.set(W / 2, H / 2);
    content.addChild(label);
    return view;
  }

  const graphics = new Graphics();
  content.addChild(graphics);
  const particles: Particle[] = [];
  let running = false;

  const makeParticle = (seedAge = false): Particle => {
    const sizeScale = node.size;
    const speedScale = node.speed;
    const color = pickColor(colors);
    const base: Particle = {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: 0,
      vy: 0,
      size: 1,
      color,
      angle: Math.random() * Math.PI * 2,
      spin: 0,
      angleSpeed: randomRange(-240, 240),
      life: 2,
      age: 0,
      swayAmp: 0,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 1.2,
      baseX: 0,
      baseY: 0,
      widthScale: 1,
    };
    switch (kind) {
      case 'confetti': {
        base.size = randomRange(8, 15) * sizeScale;
        base.widthScale = randomRange(0.45, 0.8);
        base.x = Math.random() * W;
        base.y = -randomRange(10, H * 0.45);
        base.vx = randomRange(-28, 28);
        base.vy = randomRange(H * 0.14, H * 0.32) * Math.max(0.3, speedScale);
        base.life = (H + H * 0.5) / Math.max(20, base.vy);
        base.swayAmp = randomRange(14, 46) * sizeScale;
        base.swaySpeed = randomRange(1.2, 2.6);
        base.spin = randomRange(-180, 180);
        break;
      }
      case 'sparkles': {
        base.size = randomRange(6, 13) * sizeScale;
        base.life = randomRange(0.9, 1.9);
        base.x = randomRange(W * 0.03, W * 0.97);
        base.y = randomRange(H * 0.05, H * 0.95);
        base.age = seedAge ? Math.random() * base.life : 0;
        break;
      }
      case 'snow': {
        base.size = randomRange(2, 5.5) * sizeScale;
        base.x = Math.random() * W;
        base.y = seedAge ? Math.random() * H : -randomRange(6, 30);
        base.vx = randomRange(-12, 12);
        base.vy = randomRange(H * 0.05, H * 0.11) * Math.max(0.3, speedScale);
        base.life = (H + 40) / Math.max(10, base.vy);
        base.swayAmp = randomRange(10, 36);
        base.swaySpeed = randomRange(0.7, 1.6);
        break;
      }
      case 'bubbles': {
        base.size = randomRange(4, 12) * sizeScale;
        base.x = Math.random() * W;
        base.y = seedAge ? Math.random() * H : H + randomRange(6, 40);
        base.vx = randomRange(-14, 14);
        base.vy = -randomRange(H * 0.05, H * 0.11) * Math.max(0.3, speedScale);
        base.life = (H + 60) / Math.max(10, Math.abs(base.vy));
        base.swayAmp = randomRange(8, 28);
        base.swaySpeed = randomRange(0.8, 1.8);
        break;
      }
      case 'fireflies': {
        base.size = randomRange(2.4, 4.4) * sizeScale;
        base.x = randomRange(0, W);
        base.y = randomRange(0, H);
        base.vx = randomRange(-22, 22) * speedScale;
        base.vy = randomRange(-16, 16) * speedScale;
        base.life = randomRange(1.6, 3.4);
        base.age = seedAge ? Math.random() * base.life : 0;
        base.swayAmp = randomRange(6, 22);
        base.swaySpeed = randomRange(0.6, 1.4);
        break;
      }
      default:
        break;
    }
    base.baseX = base.x;
    base.baseY = base.y;
    return base;
  };

  const emit = (): void => {
    particles.length = 0;
    const count = Math.max(4, Math.min(400, Math.round(node.count)));
    const seedAge = kind === 'sparkles' || kind === 'fireflies' || kind === 'snow' || kind === 'bubbles';
    for (let index = 0; index < count; index += 1) {
      particles.push(makeParticle(seedAge));
    }
    running = true;
  };

  const updateParticle = (p: Particle, dt: number): boolean => {
    p.age += dt;
    if (kind === 'confetti') {
      p.x = p.baseX + Math.sin(p.swayPhase + p.age * p.swaySpeed * Math.PI) * p.swayAmp + p.vx * p.age;
      p.y = p.baseY + p.vy * p.age;
      p.angle += p.angleSpeed * dt;
      return p.age < p.life && p.y < H + 40;
    }
    if (kind === 'sparkles') {
      return p.age < p.life;
    }
    if (kind === 'snow') {
      p.x = p.baseX + p.vx * p.age + Math.sin(p.swayPhase + p.age * p.swaySpeed) * p.swayAmp;
      p.y = p.baseY + p.vy * p.age;
      return p.age < p.life && p.y < H + 20;
    }
    if (kind === 'bubbles') {
      p.x = p.baseX + p.vx * p.age + Math.sin(p.swayPhase + p.age * p.swaySpeed) * p.swayAmp;
      p.y = p.baseY + p.vy * p.age;
      return p.age < p.life && p.y > -30;
    }
    // fireflies 缓慢游走
    p.x += p.vx * dt + Math.sin(p.age * 1.4 + p.swayPhase) * p.swayAmp * dt;
    p.y += p.vy * dt + Math.cos(p.age * 1.1 + p.swayPhase) * p.swayAmp * dt;
    if (p.x < 0) p.x = W;
    if (p.x > W) p.x = 0;
    if (p.y < 0) p.y = H;
    if (p.y > H) p.y = 0;
    return p.age < p.life;
  };

  const drawParticles = (): void => {
    graphics.clear();
    for (const p of particles) {
      if (kind === 'confetti') {
        const halfW = p.size / 2;
        const halfH = (p.size * p.widthScale) / 2;
        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        const corners: number[] = [];
        const local = [
          [-halfW, -halfH],
          [halfW, -halfH],
          [halfW, halfH],
          [-halfW, halfH],
        ];
        for (const [lx, ly] of local) {
          corners.push(p.x + lx * cos - ly * sin, p.y + lx * sin + ly * cos);
        }
        graphics.poly(corners, true);
        graphics.fill({ color: p.color, alpha: 0.95 });
      } else if (kind === 'sparkles') {
        const t = Math.max(0, Math.min(1, p.age / p.life));
        const twinkle = Math.sin(Math.PI * t);
        if (twinkle <= 0.01) continue;
        const r = p.size * (0.5 + 0.8 * twinkle);
        graphics.circle(p.x, p.y, r * 1.9);
        graphics.fill({ color: p.color, alpha: 0.13 * twinkle });
        graphics.poly([p.x, p.y - r, p.x + r * 0.36, p.y, p.x, p.y + r, p.x - r * 0.36, p.y], true);
        graphics.fill({ color: p.color, alpha: 0.92 * twinkle });
        graphics.poly([p.x - r, p.y, p.x, p.y - r * 0.36, p.x + r, p.y, p.x, p.y + r * 0.36], true);
        graphics.fill({ color: p.color, alpha: 0.92 * twinkle });
      } else if (kind === 'snow') {
        const t = Math.max(0, Math.min(1, p.age / p.life));
        const fade = Math.min(1, t * 6) * Math.min(1, (1 - t) * 6);
        graphics.circle(p.x, p.y, p.size);
        graphics.fill({ color: p.color, alpha: 0.85 * fade });
      } else if (kind === 'bubbles') {
        const t = Math.max(0, Math.min(1, p.age / p.life));
        const fade = Math.min(1, t * 6) * Math.min(1, (1 - t) * 5);
        graphics.circle(p.x, p.y, p.size);
        graphics.stroke({ color: p.color, alpha: 0.72 * fade, width: 1.6 });
        graphics.circle(p.x - p.size * 0.32, p.y - p.size * 0.32, Math.max(1, p.size * 0.2));
        graphics.fill({ color: '#FFFFFF', alpha: 0.65 * fade });
      } else {
        const t = Math.max(0, Math.min(1, p.age / p.life));
        const glow = Math.sin(Math.PI * t);
        if (glow <= 0.01) continue;
        graphics.circle(p.x, p.y, p.size * 4.2);
        graphics.fill({ color: p.color, alpha: 0.12 * glow });
        graphics.circle(p.x, p.y, p.size * 2.1);
        graphics.fill({ color: p.color, alpha: 0.22 * glow });
        graphics.circle(p.x, p.y, p.size);
        graphics.fill({ color: p.color, alpha: 0.95 * glow });
      }
    }
  };

  const prefersStill = (): boolean => !!ctx.reducedMotion?.();

  view.tick = (dtMs: number) => {
    if (!running) return;
    if (prefersStill()) {
      running = false;
      particles.length = 0;
      graphics.clear();
      return;
    }
    const dt = Math.min(60, Math.max(0, dtMs)) / 1000;
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      const alive = updateParticle(particle, dt);
      if (!alive) {
        if (node.loop) {
          particles[index] = makeParticle(kind === 'snow' || kind === 'bubbles');
        } else {
          particles.splice(index, 1);
        }
      }
    }
    drawParticles();
    if (particles.length === 0) {
      running = false;
      graphics.clear();
    }
  };
  /** 粒子运行期间需要逐帧更新 */
  view.isBusy = () => running;

  if (node.autoPlay && !prefersStill()) {
    emit();
  }

  view.onEnter = () => {
    particles.length = 0;
    running = false;
    graphics.clear();
    if (node.autoPlay && !prefersStill()) emit();
  };
  view.onLeave = () => {
    running = false;
  };
  view.restart = () => {
    if (!prefersStill()) emit();
  };

  return view;
}
