import { Container, FillGradient, Graphics, Sprite, Texture } from 'pixi.js';
import { COLORS, FIELD, W, H, mixColor } from './config.ts';
import type { BossDef, BossKind, CombatStyle, EnemyDef, EnemyType, GameConfig, SlotId } from './types.ts';
import { BOSS_DEFAULT_RADIUS, ENEMY_DEFAULT_RADII } from './schema.ts';
import { TAU } from './utils.ts';
import { makeGlyphSeal } from './ui-kit.ts';

export interface GlowTextures {
  glow: Texture;
  dot: Texture;
  vignette: Texture;
}

// 使用 Canvas 径向渐变生成柔光、粒子与暗角纹理。
function radialTexture(size: number, stops: Array<[number, string]>): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return Texture.from(canvas);
}

// 创建游戏共用的发光粒子、硬核光点与屏幕暗角纹理。
export function createGlowTextures(): GlowTextures {
  const glow = radialTexture(128, [
    [0, 'rgba(255,255,255,1)'],
    [0.28, 'rgba(255,255,255,0.72)'],
    [0.62, 'rgba(255,255,255,0.2)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  const dot = radialTexture(32, [
    [0, 'rgba(255,255,255,1)'],
    [0.5, 'rgba(255,255,255,0.95)'],
    [0.78, 'rgba(255,255,255,0.35)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
  const vignette = radialTexture(512, [
    [0, 'rgba(0,0,0,0)'],
    [0.52, 'rgba(0,0,0,0)'],
    [0.78, 'rgba(0,0,0,0.34)'],
    [1, 'rgba(0,0,0,0.86)'],
  ]);
  return { glow, dot, vignette };
}

// 创建可复用的加色发光精灵，用于光晕与粒子。
export function makeGlowSprite(texture: Texture, color: number, scale: number, alpha: number, additive = true): Sprite {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.tint = color;
  sprite.scale.set(scale);
  sprite.alpha = alpha;
  if (additive) sprite.blendMode = 'add';
  return sprite;
}

export interface ArenaBuild {
  container: Container;
  sigil: Container;
  braziers: Array<{ x: number; y: number }>;
}

// 构建静态竞技场：石板地面、中央法阵、裂纹、火盆与边界装饰。
export function buildArena(tex: GlowTextures): ArenaBuild {
  const root = new Container();
  const g = new Graphics();
  g.rect(0, 0, W, H).fill(COLORS.void);

  const fw = FIELD.right - FIELD.left;
  const fh = FIELD.bottom - FIELD.top;
  // 场地底色使用竖向渐变：上方略亮、下方沉入暗部，为石板提供统一环境光。
  const floorGradient = new FillGradient({
    type: 'linear',
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
    colorStops: [
      { offset: 0, color: 0x101829 },
      { offset: 0.5, color: 0x0b101d },
      { offset: 1, color: 0x070b14 },
    ],
    textureSpace: 'local',
    textureSize: 64,
  });
  g.rect(FIELD.left, FIELD.top, fw, fh).fill(floorGradient);
  g.on('destroyed', () => {
    if (floorGradient.texture) floorGradient.destroy();
  });

  const tileW = 168;
  const tileH = 124;
  const cols = Math.ceil(fw / tileW) + 1;
  const rows = Math.ceil(fh / tileH);
  const tileColors = [0x0e1628, 0x111a2e, 0x0c1322, 0x101827];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const offset = row % 2 === 0 ? 0 : tileW / 2;
      const rawLeft = FIELD.left + col * tileW - offset + 4;
      const rawRight = rawLeft + tileW - 9;
      const left = Math.max(FIELD.left + 2, rawLeft);
      const right = Math.min(FIELD.right - 2, rawRight);
      const top = FIELD.top + row * tileH + 4;
      const bottom = Math.min(FIELD.bottom - 2, top + tileH - 9);
      if (right - left < 24) continue;
      const cut = 10;
      const tile = [
        left + cut, top, right - cut, top, right, top + cut, right, bottom - cut,
        right - cut, bottom, left + cut, bottom, left, bottom - cut, left, top + cut,
      ];
      g.poly(tile)
        .fill({ color: tileColors[(row * 3 + col) % tileColors.length], alpha: 0.86 })
        .stroke({ width: 1, color: 0x2c3d5f, alpha: 0.34 });
      // 石板分层：顶部受光面、底部阴影面、上下缘高光与暗缝，形成厚度与切角质感。
      const slabH = bottom - top;
      const sheenH = slabH * 0.42;
      g.poly([
        left + cut + 1, top + 1.5, right - cut - 1, top + 1.5, right - 1, top + cut + 1, right - 1,
        top + sheenH, left + 1, top + sheenH, left + 1, top + cut + 1,
      ]).fill({ color: 0x9fb7e8, alpha: 0.035 });
      g.poly([
        left + 1, bottom - sheenH * 0.72, right - 1, bottom - sheenH * 0.72, right - 1, bottom - cut - 1,
        right - cut - 1, bottom - 1, left + cut + 1, bottom - 1, left + 1, bottom - cut - 1,
      ]).fill({ color: 0x000000, alpha: 0.16 });
      g.moveTo(left + cut + 2, top + 1.2).lineTo(right - cut - 2, top + 1.2).stroke({
        width: 1,
        color: 0xbcd0f5,
        alpha: 0.1,
      });
      g.moveTo(left + cut + 2, bottom - 1.2).lineTo(right - cut - 2, bottom - 1.2).stroke({
        width: 1,
        color: 0x03050b,
        alpha: 0.4,
      });
      // 以行列数确定性生成少量石纹、缺口与斑点，让每块石板略有差异。
      const pattern = (row * 5 + col * 7) % 6;
      const tileW0 = right - left;
      if (pattern === 0) {
        g.moveTo(left + tileW0 * 0.28, top + slabH * 0.3)
          .lineTo(left + tileW0 * 0.42, top + slabH * 0.52)
          .lineTo(left + tileW0 * 0.36, top + slabH * 0.76)
          .stroke({ width: 1, color: 0x050912, alpha: 0.55 });
      } else if (pattern === 2) {
        g.poly([
          right - cut - 1, bottom - cut - 1, right - cut - 12, bottom - 1.4,
          right - cut - 18, bottom - cut * 0.55, right - cut - 6, bottom - cut - 1.4,
        ]).fill({ color: 0x060a14, alpha: 0.5 });
      } else if (pattern === 4) {
        g.circle(left + tileW0 * 0.62, top + slabH * 0.36, 1.6).fill({ color: 0x8ea6d6, alpha: 0.16 });
        g.circle(left + tileW0 * 0.7, top + slabH * 0.58, 1.2).fill({ color: 0x050912, alpha: 0.5 });
      }
    }
  }

  const cx = (FIELD.left + FIELD.right) / 2;
  const cy = (FIELD.top + FIELD.bottom) / 2 + 4;

  // 地面裂纹与余烬光脉：先铺柔光宽线，再叠主裂纹与高亮余烬节点。
  const crackSets: number[][][] = [
    [[0, 40], [46, 86], [32, 142], [74, 196], [58, 252]],
    [[20, 10], [58, -34], [48, -86], [92, -130]],
    [[-12, 30], [-64, 62], [-86, 118], [-136, 148]],
    [[-30, -20], [-82, -48], [-118, -98], [-172, -112]],
    [[60, 230], [110, 262], [128, 306]],
    [[-146, 130], [-188, 168], [-226, 160]],
  ];
  for (const set of crackSets) {
    for (let index = 0; index < set.length - 1; index += 1) {
      const [x1, y1] = set[index];
      const [x2, y2] = set[index + 1];
      g.moveTo(cx + x1, cy + y1).lineTo(cx + x2, cy + y2).stroke({ width: 6, color: COLORS.ember, alpha: 0.04 });
      g.moveTo(cx + x1, cy + y1).lineTo(cx + x2, cy + y2).stroke({
        width: index === 0 ? 2.2 : 1.4,
        color: COLORS.ember,
        alpha: 0.18,
      });
      if (index % 2 === 0) {
        g.moveTo(cx + x1, cy + y1)
          .lineTo(cx + (x1 + x2) / 2, cy + (y1 + y2) / 2)
          .stroke({ width: 0.9, color: COLORS.emberHot, alpha: 0.24 });
      }
    }
    const [nx, ny] = set[set.length - 1];
    g.circle(cx + nx, cy + ny, 3).fill({ color: COLORS.ember, alpha: 0.1 });
    g.circle(cx + nx, cy + ny, 1.2).fill({ color: COLORS.emberHot, alpha: 0.3 });
  }

  // 中央法阵：多层细环、星形几何、符文刻线与余烬微光。
  g.circle(cx, cy, 282).stroke({ width: 1, color: COLORS.gold, alpha: 0.08 });
  g.circle(cx, cy, 264).stroke({ width: 2.4, color: COLORS.gold, alpha: 0.14 });
  g.circle(cx, cy, 262).stroke({ width: 1, color: COLORS.goldBright, alpha: 0.16 });
  g.circle(cx, cy, 246).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
  g.circle(cx, cy, 238).stroke({ width: 1, color: COLORS.teal, alpha: 0.12 });
  g.circle(cx, cy, 196).stroke({ width: 1.4, color: COLORS.teal, alpha: 0.14 });
  g.circle(cx, cy, 172).stroke({ width: 1, color: COLORS.gold, alpha: 0.1 });
  g.circle(cx, cy, 130).stroke({ width: 1, color: COLORS.teal, alpha: 0.1 });
  g.circle(cx, cy, 124).stroke({ width: 1.5, color: COLORS.gold, alpha: 0.18 });
  g.circle(cx, cy, 84).stroke({ width: 1, color: COLORS.ember, alpha: 0.16 });
  g.circle(cx, cy, 64).stroke({ width: 1.2, color: COLORS.ember, alpha: 0.22 });
  g.circle(cx, cy, 46).fill({ color: COLORS.gold, alpha: 0.025 });
  g.circle(cx, cy, 30).fill({ color: COLORS.ember, alpha: 0.035 });

  const diamond = (radius: number, rotation = 0): number[] => {
    const points: number[] = [];
    for (let index = 0; index < 4; index += 1) {
      const angle = rotation + (index * TAU) / 4;
      points.push(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    }
    return points;
  };
  const hexagon = (radius: number, rotation = 0): number[] => {
    const points: number[] = [];
    for (let index = 0; index < 6; index += 1) {
      const angle = rotation + (index * TAU) / 6;
      points.push(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    }
    return points;
  };
  g.poly(diamond(196)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.18 });
  g.poly(diamond(196, Math.PI / 4)).stroke({ width: 1, color: COLORS.teal, alpha: 0.12 });
  g.poly(diamond(196, Math.PI / 8)).stroke({ width: 0.8, color: COLORS.gold, alpha: 0.07 });
  g.poly(hexagon(150, Math.PI / 6)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.18 });
  g.poly(hexagon(124, Math.PI / 6)).stroke({ width: 1, color: COLORS.teal, alpha: 0.15 });
  g.poly(hexagon(124, Math.PI / 2)).stroke({ width: 0.8, color: COLORS.gold, alpha: 0.1 });
  // 外圈刻度：长短交替的径向刻线。
  for (let index = 0; index < 48; index += 1) {
    const angle = (index * TAU) / 48;
    const inner = index % 4 === 0 ? 244 : 250;
    const outer = index % 4 === 0 ? 262 : 257;
    g.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
      .lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer)
      .stroke({
        width: index % 4 === 0 ? 1.4 : 0.8,
        color: index % 2 === 0 ? COLORS.gold : COLORS.teal,
        alpha: index % 4 === 0 ? 0.2 : 0.12,
      });
  }
  // 12 组符文刻线：由短折线与点划组成，沿法阵外圈内侧排布。
  for (let index = 0; index < 12; index += 1) {
    const angle = (index * TAU) / 12 + Math.PI / 12;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    const tx = -ny;
    const ty = nx;
    const rx = cx + nx * 214;
    const ry = cy + ny * 214;
    g.moveTo(rx - tx * 4 - nx * 5, ry - ty * 4 - ny * 5)
      .lineTo(rx + tx * 4 - nx * 5, ry + ty * 4 - ny * 5)
      .stroke({ width: 1.1, color: COLORS.gold, alpha: 0.18 });
    g.moveTo(rx + tx * 2 - nx * 5, ry + ty * 2 - ny * 5)
      .lineTo(rx + tx * 2 + nx * 5, ry + ty * 2 + ny * 5)
      .stroke({ width: 1.1, color: COLORS.gold, alpha: 0.16 });
    g.moveTo(rx - tx * 3 + nx * 4, ry - ty * 3 + ny * 4)
      .lineTo(rx + tx * 3 + nx * 4, ry + ty * 3 + ny * 4)
      .stroke({ width: 1, color: COLORS.teal, alpha: 0.14 });
  }
  for (let index = 0; index < 8; index += 1) {
    const angle = (index * TAU) / 8 + Math.PI / 8;
    const inner = index % 2 === 0 ? 62 : 84;
    g.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
      .lineTo(cx + Math.cos(angle) * 238, cy + Math.sin(angle) * 238)
      .stroke({ width: index % 2 === 0 ? 1.4 : 0.8, color: COLORS.gold, alpha: index % 2 === 0 ? 0.16 : 0.1 });
  }
  for (let index = 0; index < 24; index += 1) {
    const angle = (index * TAU) / 24;
    const px = cx + Math.cos(angle) * 230;
    const py = cy + Math.sin(angle) * 230;
    if (index % 2 === 0) {
      g.poly([px, py - 5, px + 4, py, px, py + 5, px - 4, py]).fill({ color: COLORS.gold, alpha: 0.22 });
    } else {
      g.moveTo(px - Math.cos(angle) * 4, py - Math.sin(angle) * 4)
        .lineTo(px + Math.cos(angle) * 4, py + Math.sin(angle) * 4)
        .stroke({ width: 1.5, color: COLORS.teal, alpha: 0.22 });
    }
  }
  // 菱形与环线交点处的节点装饰。
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4 + Math.PI / 4;
    const px = cx + Math.cos(angle) * 196;
    const py = cy + Math.sin(angle) * 196;
    g.poly([px, py - 5, px + 5, py, px, py + 5, px - 5, py]).fill({ color: COLORS.gold, alpha: 0.16 });
  }
  g.poly(diamond(56, 0)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.22 });
  g.poly(diamond(36, Math.PI / 4)).stroke({ width: 1, color: COLORS.teal, alpha: 0.16 });
  g.circle(cx, cy, 8).fill({ color: COLORS.emberHot, alpha: 0.2 });

  // 边界框线：外扩柔光、主描边、内层细线。
  const borderOuter = [
    FIELD.left + 18, FIELD.top, FIELD.right - 18, FIELD.top, FIELD.right, FIELD.top + 18,
    FIELD.right, FIELD.bottom - 18, FIELD.right - 18, FIELD.bottom, FIELD.left + 18, FIELD.bottom,
    FIELD.left, FIELD.bottom - 18, FIELD.left, FIELD.top + 18,
  ];
  const borderInner = [
    FIELD.left + 24, FIELD.top + 6, FIELD.right - 24, FIELD.top + 6, FIELD.right - 6, FIELD.top + 24,
    FIELD.right - 6, FIELD.bottom - 24, FIELD.right - 24, FIELD.bottom - 6, FIELD.left + 24, FIELD.bottom - 6,
    FIELD.left + 6, FIELD.bottom - 24, FIELD.left + 6, FIELD.top + 24,
  ];
  g.poly(borderOuter).stroke({ width: 10, color: COLORS.gold, alpha: 0.035 });
  g.poly(borderOuter).stroke({ width: 4, color: COLORS.gold, alpha: 0.07 });
  g.poly(borderOuter).stroke({ width: 2, color: COLORS.gold, alpha: 0.28 });
  g.poly(borderInner).stroke({ width: 5, color: COLORS.gold, alpha: 0.03 });
  g.poly(borderInner).stroke({ width: 1, color: COLORS.teal, alpha: 0.14 });

  // 四角装饰：斜切角加亮、延展刻线与菱形徽记。
  const cornerDefs: Array<[number, number, number, number]> = [
    [FIELD.left, FIELD.top, 1, 1],
    [FIELD.right, FIELD.top, -1, 1],
    [FIELD.left, FIELD.bottom, 1, -1],
    [FIELD.right, FIELD.bottom, -1, -1],
  ];
  for (const [bx, by, sx, sy] of cornerDefs) {
    g.moveTo(bx + sx * 18, by).lineTo(bx, by + sy * 18).stroke({ width: 4, color: COLORS.gold, alpha: 0.12 });
    g.moveTo(bx + sx * 18, by).lineTo(bx, by + sy * 18).stroke({ width: 2, color: COLORS.goldBright, alpha: 0.5 });
    g.moveTo(bx + sx * 24, by + sy * 6).lineTo(bx + sx * 6, by + sy * 24).stroke({ width: 1.2, color: COLORS.teal, alpha: 0.4 });
    g.moveTo(bx + sx * 34, by + sy * 6).lineTo(bx + sx * 64, by + sy * 6).stroke({ width: 1.4, color: COLORS.gold, alpha: 0.34 });
    g.moveTo(bx + sx * 6, by + sy * 34).lineTo(bx + sx * 6, by + sy * 64).stroke({ width: 1.4, color: COLORS.gold, alpha: 0.34 });
    g.circle(bx + sx * 68, by + sy * 6, 1.6).fill({ color: COLORS.goldBright, alpha: 0.45 });
    g.circle(bx + sx * 6, by + sy * 68, 1.6).fill({ color: COLORS.goldBright, alpha: 0.45 });
    const mx = bx + sx * 12;
    const my = by + sy * 12;
    g.poly([mx, my - 6, mx + 6, my, mx, my + 6, mx - 6, my]).fill({ color: 0x0b1222, alpha: 0.95 });
    g.poly([mx, my - 6, mx + 6, my, mx, my + 6, mx - 6, my]).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.55 });
    g.poly([mx, my - 2.4, mx + 2.4, my, mx, my + 2.4, mx - 2.4, my]).fill({ color: COLORS.goldBright, alpha: 0.7 });
  }

  root.addChild(g);

  const centerGlow = makeGlowSprite(tex.glow, COLORS.ember, 7.5, 0.08);
  centerGlow.position.set(cx, cy);
  root.addChild(centerGlow);

  // 缓慢旋转的符文弧线层：外层弧段、内层短弧与菱形固定点。
  const sigil = new Container();
  const sg = new Graphics();
  for (let index = 0; index < 12; index += 1) {
    const angle = (index * TAU) / 12;
    sg.arc(0, 0, 272, angle, angle + 0.34).stroke({
      width: 2.4,
      color: index % 2 === 0 ? COLORS.gold : COLORS.teal,
      alpha: index % 2 === 0 ? 0.24 : 0.16,
    });
    sg.arc(0, 0, 205, angle + 0.22, angle + 0.44).stroke({ width: 3, color: COLORS.gold, alpha: 0.14 });
    sg.arc(0, 0, 286, angle + 0.12, angle + 0.26).stroke({ width: 1, color: COLORS.goldBright, alpha: 0.1 });
    const rx = Math.cos(angle + 0.17) * 258;
    const ry = Math.sin(angle + 0.17) * 258;
    sg.poly([rx, ry - 6, rx + 5, ry, rx, ry + 6, rx - 5, ry]).fill({ color: COLORS.gold, alpha: 0.26 });
    const gx = Math.cos(angle + 0.17) * 286;
    const gy = Math.sin(angle + 0.17) * 286;
    sg.circle(gx, gy, 2).fill({ color: index % 2 === 0 ? COLORS.goldBright : COLORS.teal, alpha: 0.22 });
  }
  sigil.addChild(sg);
  sigil.position.set(cx, cy);
  root.addChild(sigil);

  // 四角火盆：台阶底座、受光柱身、铜盆炭火与分层火焰。
  const braziers = [
    { x: 36, y: 292 },
    { x: 36, y: 574 },
    { x: W - 36, y: 292 },
    { x: W - 36, y: 574 },
  ];
  const bg = new Graphics();
  for (const brazier of braziers) {
    const { x, y } = brazier;
    // 地面余温光晕与台阶式底座。
    bg.ellipse(x, y + 30, 32, 9).fill({ color: COLORS.ember, alpha: 0.1 });
    bg.ellipse(x, y + 30, 20, 5.5).fill({ color: COLORS.emberHot, alpha: 0.08 });
    bg.roundRect(x - 22, y + 24, 44, 8, 3).fill(0x0d1322).stroke({ width: 1.2, color: 0x3a4864, alpha: 0.7 });
    bg.roundRect(x - 16, y + 18, 32, 7, 2).fill(0x1a2236).stroke({ width: 1, color: 0x4a5a7c, alpha: 0.5 });
    // 柱身：左侧受光条、铭文菱形与上下铁箍。
    bg.roundRect(x - 13, y - 18, 26, 38, 4).fill(0x131a2b).stroke({ width: 1.2, color: 0x3a4864, alpha: 0.7 });
    bg.roundRect(x - 10, y - 16, 5, 32, 2).fill({ color: 0x5a7098, alpha: 0.22 });
    bg.moveTo(x - 12, y - 9).lineTo(x + 12, y - 9).stroke({ width: 1.6, color: COLORS.gold, alpha: 0.24 });
    bg.moveTo(x - 12, y + 10).lineTo(x + 12, y + 10).stroke({ width: 1.6, color: COLORS.gold, alpha: 0.24 });
    bg.poly([x, y - 6, x + 4, y - 1, x, y + 4, x - 4, y - 1]).fill({ color: COLORS.ember, alpha: 0.32 });
    bg.poly([x, y - 6, x + 4, y - 1, x, y + 4, x - 4, y - 1]).stroke({ width: 1, color: COLORS.emberHot, alpha: 0.4 });
    // 铜盆：梯形盆身、受光面、加宽盆沿与炭火。
    bg.poly([x - 21, y - 27, x + 21, y - 27, x + 15, y - 14, x - 15, y - 14]).fill(0x222c44).stroke({
      width: 1.2,
      color: 0x4a5a7c,
      alpha: 0.65,
    });
    bg.poly([x - 18, y - 25, x - 8, y - 25, x - 6, y - 16, x - 14, y - 16]).fill({ color: 0x5a7098, alpha: 0.25 });
    bg.roundRect(x - 23, y - 30, 46, 6, 3).fill(0x2e3954).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.55 });
    bg.moveTo(x - 18, y - 29).lineTo(x + 18, y - 29).stroke({ width: 1, color: 0xffe2a1, alpha: 0.3 });
    bg.ellipse(x - 8, y - 29, 5, 2).fill({ color: COLORS.ember, alpha: 0.8 });
    bg.ellipse(x + 6, y - 29, 6, 2.2).fill({ color: COLORS.emberBright, alpha: 0.8 });
    bg.circle(x - 1, y - 30, 2.4).fill({ color: COLORS.emberHot, alpha: 0.9 });
    const halo = makeGlowSprite(tex.glow, COLORS.ember, 2.4, 0.42);
    halo.position.set(x, y - 42);
    root.addChild(halo);
  }
  root.addChild(bg);

  for (const brazier of braziers) {
    const flame = new Graphics();
    const { x, y } = brazier;
    // 外层柔光焰、主焰、内焰与白热焰心四层叠加，并点缀飘散火星。
    flame.poly([
      x - 15, y - 29, x - 10, y - 44, x - 3, y - 38, x + 2, y - 66, x + 8, y - 42, x + 14, y - 29,
    ]).fill({ color: COLORS.ember, alpha: 0.18 });
    flame.poly([x - 10, y - 27, x - 6, y - 44, x - 1, y - 36, x + 2, y - 58, x + 7, y - 38, x + 11, y - 27]).fill(COLORS.ember);
    flame.poly([x - 5, y - 27, x - 2, y - 38, x + 1, y - 32, x + 3, y - 47, x + 6, y - 27]).fill(COLORS.emberHot);
    flame.poly([x - 2, y - 27, x, y - 34, x + 2, y - 27]).fill({ color: 0xfff3cf, alpha: 0.85 });
    flame.circle(x - 7, y - 60, 1.6).fill({ color: COLORS.emberBright, alpha: 0.6 });
    flame.circle(x + 5, y - 68, 1.3).fill({ color: COLORS.emberHot, alpha: 0.55 });
    flame.circle(x + 10, y - 56, 1).fill({ color: COLORS.ember, alpha: 0.5 });
    root.addChild(flame);
  }

  return { container: root, sigil, braziers };
}

export interface HeroVisual {
  view: Container;
  shadow: Graphics;
  body: Container;
  cape: Graphics;
  head: Container;
  weapon: Container;
  flash: Graphics;
  aura: Sprite;
}

// 构建主角逐烬者：披风、板甲、兜帽与可旋转的长剑；不同战斗流派使用不同的披风、光晕与刃色。
export function buildHeroVisual(tex: GlowTextures, style: CombatStyle = 'ember'): HeroVisual {
  const palette =
    style === 'shadow'
      ? {
          aura: 0xc58bff,
          accent: 0xa874ff,
          accentBright: 0xe0b8ff,
          cape: 0x2a1a4d,
          capeStroke: 0xb07cff,
          eye: 0xe0b8ff,
          crest: 0xb58cff,
          crestHi: 0xd9b8ff,
        }
      : style === 'bow'
        ? {
            aura: 0x9be37a,
            accent: 0x7fd16a,
            accentBright: 0xc8ff9e,
            cape: 0x1d3a2a,
            capeStroke: 0x8fdc7a,
            eye: 0xd8ffb8,
            crest: 0x6fbf5a,
            crestHi: 0xa6e88a,
          }
        : {
            aura: COLORS.ember,
            accent: COLORS.ember,
            accentBright: COLORS.emberHot,
            cape: 0x551c25,
            capeStroke: 0xd8554a,
            eye: COLORS.emberHot,
            crest: 0xd8893a,
            crestHi: 0xffc56a,
          };
  const view = new Container();
  const aura = makeGlowSprite(tex.glow, palette.aura, 1.8, 0.16);
  aura.position.set(0, 6);
  const shadow = new Graphics();
  shadow.ellipse(0, 17, 27, 9).fill({ color: 0x000000, alpha: 0.52 });
  shadow.ellipse(0, 17, 18, 5.5).fill({ color: 0x000000, alpha: 0.25 });

  const body = new Container();
  const cape = new Graphics();
  const capeDark = mixColor(palette.cape, 0x000000, 0.35);
  const capeLining = mixColor(palette.cape, palette.accent, 0.3);
  // 披风：外轮廓、两侧飘带、内衬、褶皱线与下摆滚边。
  cape.poly([-24, 23, -34, 30, -30, 35, -19, 27]).fill(capeDark);
  cape.poly([-24, 23, -34, 30, -30, 35, -19, 27]).stroke({ width: 1, color: palette.capeStroke, alpha: 0.35 });
  cape.poly([24, 23, 34, 30, 30, 35, 19, 27]).fill(capeDark);
  cape.poly([24, 23, 34, 30, 30, 35, 19, 27]).stroke({ width: 1, color: palette.capeStroke, alpha: 0.35 });
  cape.poly([-15, -10, 15, -10, 26, 27, 11, 22, 0, 31, -11, 22, -26, 27]).fill(palette.cape);
  cape.poly([-11, -8, 11, -8, 20, 21, 9, 17, 0, 24, -9, 17, -20, 21]).fill({ color: capeLining, alpha: 0.72 });
  cape.moveTo(-11, -8).lineTo(-20, 21).stroke({ width: 1, color: capeDark, alpha: 0.6 });
  cape.moveTo(11, -8).lineTo(20, 21).stroke({ width: 1, color: capeDark, alpha: 0.6 });
  cape.moveTo(-4, -8).lineTo(-6, 18).stroke({ width: 1, color: palette.capeStroke, alpha: 0.22 });
  cape.moveTo(4, -8).lineTo(6, 18).stroke({ width: 1, color: palette.capeStroke, alpha: 0.22 });
  cape.moveTo(0, -8).lineTo(0, 23).stroke({ width: 1, color: palette.capeStroke, alpha: 0.2 });
  cape.poly([23, 23.5, 11, 19.5, 0, 27.5, -11, 19.5, -23, 23.5]).stroke({
    width: 1.2,
    color: mixColor(palette.capeStroke, 0xffffff, 0.28),
    alpha: 0.55,
  });
  cape.poly([-15, -10, 15, -10, 26, 27, 11, 22, 0, 31, -11, 22, -26, 27]).stroke({
    width: 1.5,
    color: palette.capeStroke,
    alpha: 0.5,
  });

  const g = new Graphics();
  // 腿甲与战靴：护胫高光与靴面金边。
  g.roundRect(-11, 8, 9, 14, 3).fill(0x1b2338);
  g.roundRect(2, 8, 9, 14, 3).fill(0x1b2338);
  g.moveTo(-8.5, 11).lineTo(-8.5, 19).stroke({ width: 1.4, color: 0x4a5f8a, alpha: 0.6 });
  g.moveTo(4.5, 11).lineTo(4.5, 19).stroke({ width: 1.4, color: 0x4a5f8a, alpha: 0.6 });
  g.roundRect(-12, 19, 11, 5, 2).fill(0x0d1220);
  g.roundRect(1, 19, 11, 5, 2).fill(0x0d1220);
  g.moveTo(-11, 20.2).lineTo(-3, 20.2).stroke({ width: 1, color: 0xc9a45f, alpha: 0.5 });
  g.moveTo(2, 20.2).lineTo(10, 20.2).stroke({ width: 1, color: 0xc9a45f, alpha: 0.5 });
  // 躯干底板与胸甲：竖向渐变、左右分面、肩线高光、中脊与下缘反光。
  g.poly([-16, -12, 16, -12, 19, 10, 12, 20, -12, 20, -19, 10]).fill(0x273553).stroke({
    width: 1.2,
    color: 0x0a0f1c,
    alpha: 0.65,
  });
  const plateGradient = new FillGradient({
    type: 'linear',
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
    colorStops: [
      { offset: 0, color: 0x6f8bbc },
      { offset: 0.55, color: 0x46608c },
      { offset: 1, color: 0x2c4064 },
    ],
    textureSpace: 'local',
    textureSize: 32,
  });
  g.poly([-12, -10, 12, -10, 14, 5, 0, 12, -14, 5]).fill(plateGradient);
  g.on('destroyed', () => {
    if (plateGradient.texture) plateGradient.destroy();
  });
  g.poly([-12, -10, -4, -10, -6, 4, -14, 5]).fill({ color: 0xffffff, alpha: 0.09 });
  g.poly([0, -10, 12, -10, 14, 5, 0, 12]).fill({ color: 0x9fb8e6, alpha: 0.16 });
  g.moveTo(-11.5, -8.6).lineTo(11.5, -8.6).stroke({ width: 1.2, color: 0xffffff, alpha: 0.3 });
  g.moveTo(0, -10).lineTo(0, 12).stroke({ width: 1.3, color: 0x1a2740, alpha: 0.72 });
  g.poly([-14, 5, 0, 12, 14, 5]).stroke({ width: 1.2, color: 0xd8e4fa, alpha: 0.22 });
  // 腹甲双片。
  g.poly([-10, 12.5, 0, 14.5, 10, 12.5, 8.5, 16.5, 0, 18.5, -8.5, 16.5]).fill(0x34486e);
  g.poly([-10, 12.5, 0, 14.5, 10, 12.5]).stroke({ width: 1, color: 0xc9a45f, alpha: 0.5 });
  g.moveTo(0, 14.5).lineTo(0, 18.5).stroke({ width: 1, color: 0x16223a, alpha: 0.8 });
  // 腰带：暗底、金带、高光、铆钉与多层余烬腰扣。
  g.moveTo(-17, 11).lineTo(17, 11).stroke({ width: 4.8, color: 0x1a1408, alpha: 0.75 });
  g.moveTo(-17, 11).lineTo(17, 11).stroke({ width: 3, color: 0xb58b4c, alpha: 0.95 });
  g.moveTo(-16, 10.2).lineTo(16, 10.2).stroke({ width: 0.9, color: 0xffe2a1, alpha: 0.55 });
  g.circle(-11.5, 11, 1.5).fill({ color: COLORS.gold, alpha: 0.9 });
  g.circle(11.5, 11, 1.5).fill({ color: COLORS.gold, alpha: 0.9 });
  g.circle(0, 11, 5).fill(0x1a1408);
  g.circle(0, 11, 4.2).fill(0xb58b4c);
  g.circle(0, 11, 3.2).fill(COLORS.gold);
  g.circle(-1, 10, 1.2).fill({ color: 0xfff4d6, alpha: 0.85 });
  // 肩甲：双层圆甲、受光面、镶边高光、肩刺与余烬肩钉。
  for (const side of [-1, 1] as const) {
    const sx = side * 18;
    g.circle(sx, -10, 10.5).fill(0x263754).stroke({ width: 1.4, color: 0xc9a45f, alpha: 0.65 });
    g.circle(sx, -10, 9).fill(0x3a5078);
    g.ellipse(sx - 2.5, -12.5, 5.5, 3.8).fill({ color: 0x8fa8d8, alpha: 0.55 });
    g.circle(sx, -10, 8.6).stroke({ width: 1, color: 0xffe2a1, alpha: 0.32 });
    g.circle(sx, -10, 2.6).fill(0x16203a);
    g.circle(sx, -10, 1.8).fill(palette.accent);
    g.circle(sx - 0.6, -10.6, 0.8).fill(palette.accentBright);
    g.poly([side * 27, -13, side * 24, -23, side * 17, -16]).fill(0x8a6a34);
    g.poly([side * 27, -13, side * 24, -23, side * 17, -16]).stroke({ width: 1, color: 0xc9a45f, alpha: 0.85 });
    g.moveTo(side * 25.4, -21.6).lineTo(side * 18.6, -15.8).stroke({ width: 1, color: 0xffe9bd, alpha: 0.55 });
  }
  // 领甲与胸口余烬核心：外晕、戒环、金色爪托与白热核心。
  g.poly([-11, -14, 0, -8, 11, -14, 8, -19, -8, -19]).fill(0xc9a45f);
  g.poly([-11, -14, 0, -8, 11, -14, 8, -19, -8, -19]).stroke({ width: 1, color: 0x7a5c2c, alpha: 0.8 });
  g.moveTo(-8, -17.4).lineTo(8, -17.4).stroke({ width: 1, color: 0xffe9bd, alpha: 0.6 });
  g.circle(0, 2, 7.6).fill({ color: palette.accent, alpha: 0.16 });
  g.circle(0, 2, 6.4).stroke({ width: 1.2, color: palette.accent, alpha: 0.8 });
  g.circle(0, 2, 4.2).fill(palette.accent);
  g.circle(0, 2, 3.2).fill({ color: palette.accentBright, alpha: 0.95 });
  g.circle(-1, 1, 1.3).fill({ color: 0xffffff, alpha: 0.85 });
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4 + Math.PI / 4;
    g.moveTo(Math.cos(angle) * 6.2, 2 + Math.sin(angle) * 6.2)
      .lineTo(Math.cos(angle) * 8.4, 2 + Math.sin(angle) * 8.4)
      .stroke({ width: 1.6, color: 0xc9a45f, alpha: 0.75 });
  }

  const head = new Container();
  const hg = new Graphics();
  // 兜帽头盔：外圈暗边、顶面高光、面甲镶边与发光双眼。
  hg.circle(0, -27, 14).fill(0x18233a);
  hg.circle(0, -27, 13).fill(0x2b395a);
  hg.ellipse(0, -35.5, 7.5, 3.6).fill({ color: 0x9fb8e6, alpha: 0.28 });
  hg.circle(0, -29, 13).stroke({ width: 1.5, color: 0x6f86b3, alpha: 0.7 });
  hg.arc(0, -27, 13.4, Math.PI * 1.08, Math.PI * 1.92).stroke({ width: 1.4, color: 0xffe2a1, alpha: 0.4 });
  hg.roundRect(-9, -31, 18, 11, 4).fill(0x0a0e19);
  hg.roundRect(-9, -31, 18, 11, 4).stroke({ width: 1, color: 0x4a5f8a, alpha: 0.7 });
  hg.moveTo(-7.5, -30.2).lineTo(7.5, -30.2).stroke({ width: 0.9, color: 0x8fa8d8, alpha: 0.35 });
  hg.circle(-4.5, -26.5, 3.4).fill({ color: palette.eye, alpha: 0.22 });
  hg.circle(4.5, -26.5, 3.4).fill({ color: palette.eye, alpha: 0.22 });
  hg.circle(-4.5, -26.5, 2).fill(palette.eye);
  hg.circle(4.5, -26.5, 2).fill(palette.eye);
  hg.circle(-5, -27, 0.8).fill({ color: 0xffffff, alpha: 0.85 });
  hg.circle(4, -27, 0.8).fill({ color: 0xffffff, alpha: 0.85 });
  hg.poly([-4, -38, 0, -51, 5, -40, 10, -46, 9, -35]).fill(palette.crest);
  hg.poly([-4, -38, 0, -51, 5, -40, 10, -46, 9, -35]).stroke({ width: 1, color: 0x3a2a12, alpha: 0.65 });
  hg.poly([-4, -38, 0, -51, 1, -38]).fill(palette.crestHi);
  hg.moveTo(0, -50).lineTo(1, -39).stroke({ width: 0.9, color: 0xffffff, alpha: 0.5 });
  head.addChild(hg);
  // 胸口柔光精灵叠在胸甲之上、头部之下，随身体一起摆动。
  const coreGlow = makeGlowSprite(tex.glow, palette.accent, 0.46, 0.5);
  coreGlow.position.set(0, 2);
  body.addChild(cape, g, coreGlow, head);

  const weapon = new Container();
  weapon.position.set(2, 2);
  const wg = new Graphics();
  // 剑柄：配重球、缠皮革握把与高光线。
  wg.circle(8, 0, 7).fill(0x2a3958).stroke({ width: 1.5, color: 0xc9a45f, alpha: 0.85 });
  wg.circle(8, 0, 4.6).fill(0x3f5378);
  wg.circle(6.6, -1.6, 1.8).fill({ color: 0xffffff, alpha: 0.35 });
  wg.circle(8, 0, 5.8).stroke({ width: 0.9, color: 0xffe2a1, alpha: 0.45 });
  wg.roundRect(11, -3, 17, 6, 2).fill(0x6e4a2b);
  for (let index = 0; index < 4; index += 1) {
    const wrapX = 14 + index * 3.6;
    wg.moveTo(wrapX, -2.6).lineTo(wrapX + 2, 2.6).stroke({ width: 1, color: 0x2b1a0d, alpha: 0.6 });
  }
  wg.moveTo(12, -2.2).lineTo(27, -2.2).stroke({ width: 0.9, color: 0xc79a62, alpha: 0.5 });
  wg.circle(12, 0, 4.2).fill(0x8a6a34).stroke({ width: 1.2, color: 0xffe9bd, alpha: 0.75 });
  // 护手：翼片、金色主体、宝石与高光。
  wg.poly([27, -12, 22.5, -16, 28.5, -8]).fill(0xb58b4c);
  wg.poly([27, 12, 22.5, 16, 28.5, 8]).fill(0xb58b4c);
  wg.poly([27, -12, 22.5, -16, 28.5, -8]).stroke({ width: 0.9, color: 0xffe9bd, alpha: 0.75 });
  wg.poly([27, 12, 22.5, 16, 28.5, 8]).stroke({ width: 0.9, color: 0xffe9bd, alpha: 0.75 });
  wg.roundRect(26, -13, 7, 26, 3).fill(0x8a6a34);
  wg.roundRect(27, -11, 5, 22, 2).fill(COLORS.gold);
  wg.roundRect(27, -11, 5, 22, 2).stroke({ width: 1, color: 0xffe9bd, alpha: 0.8 });
  wg.moveTo(28.4, -10).lineTo(28.4, 10).stroke({ width: 1.1, color: 0xfff4d6, alpha: 0.7 });
  wg.poly([29.5, -4, 32.5, 0, 29.5, 4, 26.5, 0]).fill(palette.accent);
  wg.poly([29.5, -2.2, 31, 0, 29.5, 2.2, 28, 0]).fill(palette.accentBright);
  // 剑刃：外层柔光、双色棱面、血槽、刃口高光与符文节点。
  wg.poly([30, -10.5, 88, -5, 102, 0, 88, 5, 30, 10.5]).fill({ color: palette.accent, alpha: 0.12 });
  wg.poly([32, -8, 88, -4, 99, 0, 88, 4, 32, 8]).fill({ color: palette.accent, alpha: 0.22 });
  wg.poly([32, -6, 86, -3, 97, 0, 86, 3, 32, 6]).fill(0xb9c9e2);
  wg.poly([32, -6, 86, -3, 97, 0, 32, 0]).fill(0xf2f7ff);
  wg.poly([32, 0, 97, 0, 86, 3, 32, 6]).fill({ color: 0x8fa1c0, alpha: 0.85 });
  wg.moveTo(36, 0).lineTo(88, 0).stroke({ width: 1.6, color: 0xffffff, alpha: 0.9 });
  wg.moveTo(36, -2.4).lineTo(83, -1.7).stroke({ width: 1.1, color: palette.accentBright, alpha: 0.9 });
  wg.moveTo(36, 2.5).lineTo(80, 1.8).stroke({ width: 1.1, color: 0x3f5478, alpha: 0.55 });
  wg.moveTo(34, -5.3).lineTo(86, -2.5).stroke({ width: 1.2, color: 0xffffff, alpha: 0.95 });
  wg.poly([92, -1.3, 99.2, 0, 92, 1.3]).fill({ color: 0xffffff, alpha: 0.95 });
  for (const runeX of [46, 58, 70]) {
    const runeR = 2.1 - (runeX - 46) * 0.012;
    wg.circle(runeX, 0, runeR + 1.3).stroke({ width: 1, color: palette.accentBright, alpha: 0.75 });
    wg.circle(runeX, 0, runeR).fill(COLORS.gold);
    wg.circle(runeX - 0.6, -0.6, runeR * 0.42).fill({ color: 0xfff4d6, alpha: 0.9 });
  }
  weapon.addChild(wg);
  // 剑身中段柔光，跟随武器容器一起绕剑柄旋转。
  const bladeGlow = makeGlowSprite(tex.glow, palette.accent, 0.46, 0.28);
  bladeGlow.position.set(62, 0);
  weapon.addChild(bladeGlow);

  const flash = new Graphics();
  flash.ellipse(0, -10, 34, 40).fill({ color: 0xffffff, alpha: 0.7 });
  flash.alpha = 0;
  flash.blendMode = 'add';

  view.addChild(aura, shadow, body, weapon, flash);
  return { view, shadow, body, cape, head, weapon, flash, aura };
}

export interface EnemyVisual {
  view: Container;
  shadow: Graphics;
  flip: Container;
  hpBar: Container;
  hpFill: Graphics;
  hpBarWidth: number;
  flash: Graphics;
  aura?: Sprite;
  aim?: Container;
  baseScale: number;
}

// 绘制爆裂囊虫：鼓胀的孢子囊体、灼热裂纹与燃烧导火索。
function drawEnemyBomber(body: Graphics, accent: number, accentBright: number): void {
  const sackDark = mixColor(accent, 0x2a1408, 0.55);
  // 短足
  const feet: Array<[number, number, number, number]> = [[-12, 10, -15, 16], [-4, 12, -5, 18], [4, 12, 5, 18], [12, 10, 15, 16]];
  for (const [fx, fy, tx, ty] of feet) {
    body.moveTo(fx, fy).lineTo(tx, ty).stroke({ width: 3, color: 0x4a2412, alpha: 0.95, cap: 'round' });
  }
  // 背部尖刺
  body.poly([-9, -14, -15, -25, -2, -17]).fill(sackDark).stroke({ width: 1, color: accent, alpha: 0.7 });
  body.poly([6, -15, 10, -27, 15, -13]).fill(sackDark).stroke({ width: 1, color: accent, alpha: 0.7 });
  body.poly([-15, -6, -24, -11, -16, 1]).fill(sackDark);
  // 囊体与发光内囊
  body.ellipse(0, 1, 19, 17).fill(sackDark).stroke({ width: 1.4, color: accent, alpha: 0.75 });
  body.ellipse(0, 2, 15, 13).fill(accent);
  body.ellipse(-5, -4, 7, 5).fill({ color: accentBright, alpha: 0.6 });
  // 灼热脓疱与裂纹
  body.circle(7, -5, 3.2).fill({ color: 0xfff2b8, alpha: 0.88 });
  body.circle(7, -5, 4.8).stroke({ width: 1, color: accentBright, alpha: 0.55 });
  body.circle(-5, 7, 2.6).fill({ color: 0xfff2b8, alpha: 0.8 });
  body.circle(9, 6, 2.1).fill({ color: 0xffe6a0, alpha: 0.75 });
  body.moveTo(-9, -3).lineTo(-4, 2).lineTo(-9, 6).stroke({ width: 1.4, color: accentBright, alpha: 0.9 });
  body.moveTo(11, 0).lineTo(7, 4).lineTo(11, 9).stroke({ width: 1.2, color: accentBright, alpha: 0.8 });
  // 导火索与火苗
  body.moveTo(11, -14).lineTo(18, -22).stroke({ width: 2, color: 0x6b3a1c, cap: 'round' });
  body.circle(19, -24, 4.4).stroke({ width: 1.4, color: accent, alpha: 0.55 });
  body.circle(19, -24, 2.6).fill(accentBright);
  body.circle(19.6, -24.6, 1.2).fill(0xfffbe8);
  // 眼睛与泄气口
  body.circle(7, 1, 2.6).fill(0xfff7d6);
  body.circle(8, 1, 1.2).fill(0x4a1c08);
  body.circle(13, 3, 1.8).fill(0xfff7d6);
  body.circle(13.6, 3, 0.9).fill(0x4a1c08);
  body.poly([-3, 9, 2, 9, -0.5, 14]).fill(accentBright);
}

// 绘制疾行蛛：八条细长节肢、分节腹部与绿色复眼。
function drawEnemyRunner(body: Graphics, accent: number, accentBright: number): void {
  const shell = mixColor(accent, 0x162012, 0.55);
  const shellLight = mixColor(accent, 0x263a1c, 0.25);
  // 八条节肢：每条两段折线，向四周大幅张开，关节与足尖加亮。
  const legs: Array<[number, number, number, number, number, number]> = [
    [9, -4, 20, -11, 29, -5],
    [10, 1, 24, 0, 32, 6],
    [7, 6, 17, 12, 22, 19],
    [-4, 7, -10, 14, -15, 20],
    [-10, -3, -22, -10, -31, -4],
    [-11, 1, -24, 3, -31, 9],
    [-7, -7, -17, -15, -23, -21],
    [4, -9, 9, -17, 15, -22],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of legs) {
    body.moveTo(x1, y1).lineTo(x2, y2).lineTo(x3, y3).stroke({ width: 2.4, color: 0x2c4424, cap: 'round', join: 'round' });
    body.circle(x2, y2, 1.8).fill(accent);
    body.circle(x3, y3, 1.6).fill(accentBright);
  }
  // 腹部与斑纹
  body.ellipse(-6, 0, 12, 10).fill(shell).stroke({ width: 1.2, color: accent, alpha: 0.7 });
  body.ellipse(-8, -3, 6, 3.2).fill({ color: accentBright, alpha: 0.4 });
  body.poly([-13, -2, -7, 0, -13, 3]).fill({ color: accent, alpha: 0.8 });
  body.poly([-6, -4, 0, -1, -6, 2]).fill({ color: accent, alpha: 0.65 });
  body.circle(-12, 3, 1.6).fill(accentBright);
  // 头胸部与螯肢
  body.ellipse(8, -1, 8, 7).fill(shellLight).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.poly([14, 0, 21, -3, 16, 3]).fill(accentBright);
  body.poly([14, 3, 20, 7, 13, 6]).fill(accent);
  // 复眼
  body.circle(9, -5, 1.8).fill(accentBright);
  body.circle(12, -3.5, 1.5).fill(accentBright);
  body.circle(11, 0, 1.4).fill(0x101a0c);
  body.circle(9.6, -5.6, 0.7).fill(0xffffff);
  // 速度线
  body.moveTo(-24, -11).lineTo(-32, -11).stroke({ width: 1.2, color: accent, alpha: 0.4, cap: 'round' });
  body.moveTo(-26, 13).lineTo(-33, 15).stroke({ width: 1.2, color: accent, alpha: 0.32, cap: 'round' });
}

// 绘制持盾卫：半身重甲、羽饰头盔与覆满铆钉裂纹的巨型塔盾。
function drawEnemyShieldbearer(body: Graphics, accent: number, accentBright: number): void {
  const steel = mixColor(accent, 0x1a2232, 0.58);
  const steelLight = mixColor(accent, 0x3a465c, 0.35);
  // 双腿与战靴
  body.roundRect(-15, 10, 10, 12, 3).fill(0x2a3344);
  body.roundRect(5, 10, 10, 12, 3).fill(0x2a3344);
  body.roundRect(-17, 19, 13, 5, 2).fill(0x141a26);
  body.roundRect(4, 19, 13, 5, 2).fill(0x141a26);
  // 躯干与胸甲
  body.poly([-16, -16, 4, -18, 8, 8, -12, 12]).fill(0x3a465c).stroke({ width: 1.2, color: 0x5f6e88, alpha: 0.7 });
  body.poly([-13, -12, -2, -14, 0, 2, -11, 6]).fill(steelLight);
  body.moveTo(-12, -10).lineTo(-3, -12).stroke({ width: 1, color: accentBright, alpha: 0.5 });
  // 后肩甲
  body.circle(-16, -12, 8).fill(0x4a5870).stroke({ width: 1.4, color: accent, alpha: 0.75 });
  body.circle(-17.5, -14.5, 3.2).fill({ color: accentBright, alpha: 0.4 });
  // 头盔、面甲与羽饰
  body.circle(-3, -24, 9).fill(0x46546c).stroke({ width: 1.3, color: accent, alpha: 0.65 });
  body.roundRect(-9, -27, 14, 5, 2).fill(0x0c1018);
  body.circle(-3, -24.5, 1.8).fill(accentBright);
  body.poly([-3, -34, 4, -37, 3, -29, -7, -31]).fill(accent);
  body.poly([-2, -33, 3, -35.5, 2, -30]).fill(accentBright);
  // 巨型塔盾：外框、分面、十字脊、中央盾钉、裂纹与铆钉
  const shield = [0, -28, 16, -26, 23, -13, 23, 12, 15, 25, 3, 27, -5, 15, -5, -13];
  body.poly(shield).fill(steel).stroke({ width: 2, color: accentBright, alpha: 0.85 });
  body.poly([3, -22, 14, -21, 19, -11, 19, 9, 13, 19, 4, 21]).fill({ color: steelLight, alpha: 0.6 });
  body.poly([9, -26, 16, -25, 22, -13, 22, 12, 15, 24, 9, 25]).fill({ color: 0x000000, alpha: 0.14 });
  body.moveTo(8, -27).lineTo(8, 26).stroke({ width: 1.6, color: accentBright, alpha: 0.42 });
  body.moveTo(-3, 2).lineTo(22, 2).stroke({ width: 1.6, color: accentBright, alpha: 0.34 });
  body.circle(8, 0, 6.4).fill(0x2a3344).stroke({ width: 1.6, color: accentBright, alpha: 0.85 });
  body.circle(8, 0, 4.2).fill(accent);
  body.circle(6.6, -1.4, 1.8).fill({ color: 0xffffff, alpha: 0.55 });
  body.moveTo(15, -17).lineTo(10, -9).lineTo(17, -3).lineTo(12, 7).stroke({ width: 1.2, color: 0x0a0e18, alpha: 0.65 });
  body.circle(2, -20, 1.5).fill(accentBright);
  body.circle(18, -17, 1.5).fill(accentBright);
  body.circle(20, 10, 1.5).fill(accentBright);
  body.circle(12, 21, 1.5).fill(accentBright);
  body.circle(5, -10, 1.3).fill({ color: accentBright, alpha: 0.7 });
  body.circle(5, 12, 1.3).fill({ color: accentBright, alpha: 0.7 });
}

// 绘制爆破工：背着炸药桶、手持引信炸弹的火药小鬼。
function drawEnemySapper(body: Graphics, accent: number, accentBright: number): void {
  const cloth = 0x4a3424;
  // 双腿与靴子
  body.roundRect(-10, 9, 7, 10, 2).fill(0x2a2018);
  body.roundRect(2, 9, 7, 10, 2).fill(0x2a2018);
  body.roundRect(-11, 16, 9, 4, 2).fill(0x16100b);
  body.roundRect(1, 16, 9, 4, 2).fill(0x16100b);
  // 弓背身体与肚兜
  body.poly([-12, -8, 8, -10, 13, 4, 8, 12, -8, 12, -14, 2]).fill(cloth).stroke({ width: 1.3, color: accent, alpha: 0.55 });
  body.ellipse(0, 3, 7.5, 6).fill(mixColor(accent, 0x4a3424, 0.35));
  body.moveTo(-6, 1).lineTo(5, 1).stroke({ width: 1, color: 0x1f140c, alpha: 0.7 });
  // 背上的炸药桶：铁箍、警示条与导火索
  body.roundRect(-24, -16, 16, 22, 4).fill(0x8a3a1c).stroke({ width: 1.4, color: 0x2a1408, alpha: 0.9 });
  body.roundRect(-24, -16, 5, 22, 2).fill({ color: accentBright, alpha: 0.28 });
  body.moveTo(-23, -8).lineTo(-9, -8).stroke({ width: 1.8, color: 0x2a1408, alpha: 0.85 });
  body.moveTo(-23, 1).lineTo(-9, 1).stroke({ width: 1.8, color: 0x2a1408, alpha: 0.85 });
  body.poly([-20, -5, -14, -5, -17, -1, -11, -1]).fill(accentBright);
  body.moveTo(-18, -16).lineTo(-13, -25).stroke({ width: 1.8, color: 0x6b3a1c, cap: 'round' });
  body.circle(-12, -26, 2.4).fill(accentBright);
  body.circle(-12, -26, 4.4).stroke({ width: 1.2, color: accent, alpha: 0.5 });
  // 头部、护目镜与尖耳
  body.circle(9, -13, 8).fill(0x5a4330).stroke({ width: 1.2, color: accent, alpha: 0.5 });
  body.poly([3, -18, -4, -25, 5, -14]).fill(mixColor(accent, 0x2a1408, 0.5));
  body.circle(6, -14, 3.2).fill(0x1a120c).stroke({ width: 1.8, color: accentBright, alpha: 0.9 });
  body.circle(12.5, -13, 3.2).fill(0x1a120c).stroke({ width: 1.8, color: accentBright, alpha: 0.9 });
  body.circle(6.6, -14.4, 1.3).fill(accentBright);
  body.circle(13, -13.4, 1.3).fill(accentBright);
  body.moveTo(5, -7).lineTo(13, -6.5).stroke({ width: 1.4, color: 0x1f140c, alpha: 0.85 });
  // 右手举着的圆炸弹
  body.moveTo(9, -1).lineTo(15, 1).stroke({ width: 3.2, color: cloth, cap: 'round' });
  body.circle(18, 3, 5.6).fill(0x2a2420).stroke({ width: 1.4, color: accent, alpha: 0.8 });
  body.circle(16.4, 1.4, 1.8).fill({ color: accentBright, alpha: 0.75 });
  body.moveTo(20, -2).lineTo(23, -8).stroke({ width: 1.4, color: 0x6b3a1c, cap: 'round' });
  body.circle(23.6, -9.4, 2).fill(accentBright);
  body.circle(23.6, -9.4, 3.6).stroke({ width: 1, color: accent, alpha: 0.5 });
}

// 绘制拾荒鼠：驮着赃物布袋、拖着长尾的矮身大鼠。
function drawEnemyScavenger(body: Graphics, accent: number, accentBright: number): void {
  const fur = mixColor(accent, 0x2a2216, 0.5);
  const furLight = mixColor(accent, 0x4a3d26, 0.3);
  // 长尾
  body.moveTo(-13, 4).lineTo(-21, 0).lineTo(-27, 4).lineTo(-25, 9).stroke({
    width: 2.2,
    color: 0x6b5340,
    cap: 'round',
    join: 'round',
  });
  // 四肢
  body.roundRect(-9, 10, 5, 5, 2).fill(fur);
  body.roundRect(1, 10, 5, 5, 2).fill(fur);
  body.roundRect(9, 10, 5, 5, 2).fill(fur);
  // 鼠身与腹部
  body.ellipse(0, 3, 15, 9.5).fill(fur).stroke({ width: 1.2, color: accent, alpha: 0.55 });
  body.ellipse(2, 6, 10, 5).fill({ color: accent, alpha: 0.65 });
  body.ellipse(-4, -1, 7, 3).fill({ color: accentBright, alpha: 0.35 });
  // 头部、长吻、耳朵与胡须
  body.ellipse(12, 0, 8, 6.5).fill(furLight).stroke({ width: 1.1, color: accent, alpha: 0.5 });
  body.poly([18, -1, 26, 3, 18, 5.5]).fill(accentBright);
  body.circle(26, 3, 1.6).fill(0x2a1d12);
  body.circle(10, -5, 4.6).fill(fur).stroke({ width: 1.2, color: accent, alpha: 0.7 });
  body.circle(10, -5, 2.5).fill({ color: 0xf2b8a8, alpha: 0.6 });
  body.circle(14.5, -0.6, 1.9).fill(0x120c06);
  body.circle(15.1, -1.2, 0.7).fill(0xffffff);
  body.moveTo(22, 3.5).lineTo(30, 1.5).stroke({ width: 0.9, color: 0x2a1d12, alpha: 0.6 });
  body.moveTo(22, 5).lineTo(30, 6.5).stroke({ width: 0.9, color: 0x2a1d12, alpha: 0.5 });
  body.poly([18, 5, 20, 7, 18.6, 7.6]).fill(0xf4ecd9);
  // 背后的赃物布袋与露出的金币
  body.roundRect(-16, -10, 13, 13, 4).fill(0x6b5a3a).stroke({ width: 1.4, color: accentBright, alpha: 0.65 });
  body.moveTo(-14, -7).lineTo(-5, -7).stroke({ width: 1.6, color: 0x3a2f1c, alpha: 0.85 });
  body.moveTo(-10, -10).lineTo(-10, -12.5).stroke({ width: 2, color: accentBright, alpha: 0.8 });
  body.circle(-8, -1, 2.2).fill(COLORS.gold);
  body.circle(-8.6, -1.6, 0.8).fill({ color: 0xfff4d6, alpha: 0.9 });
  body.circle(-12.5, 0.5, 1.6).fill({ color: COLORS.goldBright, alpha: 0.85 });
}

// 绘制猎犬：四足奔袭体态、尖耳、张开的獠牙与带钉项圈。
function drawEnemyHound(body: Graphics, accent: number, accentBright: number): void {
  const coat = mixColor(accent, 0x2a170c, 0.45);
  const coatLight = mixColor(accent, 0x4a2a14, 0.2);
  // 尾巴
  body.poly([-17, -3, -30, -11, -28, -3, -35, 1, -20, 5]).fill(coat).stroke({ width: 1, color: accent, alpha: 0.7 });
  body.poly([-31, -7, -35, -5, -30, -3]).fill(accentBright);
  // 四肢与爪
  const legs: Array<[number, number]> = [[-13, 4], [-8, 5], [8, 5], [13, 4]];
  for (const [lx, ly] of legs) {
    body.roundRect(lx - 2.5, ly, 5.5, 13, 2).fill(mixColor(coat, 0x000000, 0.3));
    body.roundRect(lx - 3.5, ly + 12, 7.5, 4, 2).fill(0x2a170a);
    body.poly([lx - 3, ly + 15, lx - 1, ly + 18, lx, ly + 15]).fill(accentBright);
  }
  // 躯体与背毛
  body.ellipse(-2, 0, 18, 10).fill(coat).stroke({ width: 1.3, color: accent, alpha: 0.7 });
  body.ellipse(-4, -4, 10, 4).fill({ color: coatLight, alpha: 0.55 });
  body.poly([-14, -8, -10, -15, -6, -9]).fill(coat);
  body.poly([-4, -10, 0, -17, 4, -10]).fill(coat);
  body.moveTo(-12, 4).lineTo(-6, 6).stroke({ width: 1.2, color: 0x1f1108, alpha: 0.55 });
  body.moveTo(2, 4).lineTo(8, 6).stroke({ width: 1.2, color: 0x1f1108, alpha: 0.55 });
  // 颈部与带刺项圈
  body.poly([8, -8, 15, -10, 17, 4, 9, 6]).fill(coat);
  body.roundRect(9, -9, 5.5, 13, 2).fill(0x2a1a10).stroke({ width: 1, color: COLORS.gold, alpha: 0.65 });
  for (const sy of [-6.5, -3, 0.5]) {
    body.poly([13, sy - 1.5, 16.5, sy, 13, sy + 1.5]).fill(COLORS.gold);
  }
  // 头部、长吻、耳朵与獠牙
  body.ellipse(17, -6, 10, 8).fill(coatLight).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.poly([23, -7, 34, -2, 31, 4, 20, 2]).fill(coatLight);
  body.circle(33.5, -1, 2.4).fill(0x1a0e06);
  body.poly([20, 3, 30, 4, 26, 8, 17, 7]).fill(0x3a0f0f);
  body.poly([22, 3.2, 24.5, 3.4, 23, 7]).fill(0xf4ecd9);
  body.poly([26, 3.6, 28.4, 3.8, 27, 7.6]).fill(0xf4ecd9);
  body.poly([11, -13, 9, -24, 18, -14]).fill(mixColor(accent, 0x1a0e06, 0.4)).stroke({ width: 1, color: accent, alpha: 0.75 });
  body.poly([19, -12, 23, -22, 25, -11]).fill(mixColor(accent, 0x1a0e06, 0.4)).stroke({ width: 1, color: accent, alpha: 0.75 });
  body.poly([12, -14, 11.5, -21, 16, -15]).fill({ color: accentBright, alpha: 0.5 });
  body.circle(18.5, -8.5, 2.3).fill(0xff6a3d);
  body.circle(19.2, -9.2, 0.9).fill(0xfff6e0);
  body.moveTo(14, -12.5).lineTo(22, -10.5).stroke({ width: 1.6, color: 0x1a0e06, alpha: 0.85 });
  // 颈后鬃毛
  body.poly([10, -13, 6, -20, 12, -16]).fill(coat);
  body.poly([12, -13, 12, -21, 17, -14]).fill(coat);
}

// 绘制枪手：宽檐帽、长外套、斜挎弹带与指向右方的长管火枪。
function drawEnemyGunner(body: Graphics, accent: number, accentBright: number): void {
  const coat = 0x3a3228;
  const coatLight = 0x52463a;
  // 双腿与长靴
  body.roundRect(-10, 13, 8, 11, 3).fill(0x241e18);
  body.roundRect(2, 13, 8, 11, 3).fill(0x241e18);
  body.roundRect(-12, 20, 11, 5, 2).fill(0x120e0a);
  body.roundRect(1, 20, 11, 5, 2).fill(0x120e0a);
  // 长外套与下摆
  body.poly([-15, 20, -13, -8, -5, -17, 8, -17, 15, -7, 16, 20, 7, 17, 1, 21, -5, 17]).fill(coat).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.55,
  });
  body.poly([-7, -14, 7, -14, 9, 16, 2, 19, -4, 15]).fill(coatLight);
  body.moveTo(-10, 8).lineTo(10, 8).stroke({ width: 2.4, color: 0x8a6a34, alpha: 0.9 });
  body.circle(0, 8, 2.4).fill(COLORS.gold);
  body.moveTo(-11, -10).lineTo(10, 5).stroke({ width: 2.6, color: 0x2a1a12, alpha: 0.85 });
  for (const [bx, by] of [[-5, -6], [0, -2.5], [5, 1]] as Array<[number, number]>) {
    body.circle(bx, by, 1.5).fill(COLORS.goldBright);
  }
  // 头部与披巾
  body.circle(0, -22, 8).fill(0xd4a373);
  body.poly([-7, -18, 8, -18, 6, -12, -6, -12]).fill(mixColor(accent, 0x3a2a1a, 0.4));
  body.circle(4, -22.5, 1.6).fill(0xfff2d6);
  body.circle(4.5, -22.5, 0.8).fill(0x2a1a10);
  // 宽檐帽：帽檐、帽冠、帽带与高光
  body.ellipse(0, -28, 16.5, 4.6).fill(0x221910).stroke({ width: 1, color: accent, alpha: 0.6 });
  body.roundRect(-7.5, -39, 15, 12, 3).fill(0x33261a).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.roundRect(-7.5, -31, 15, 3.4, 1.5).fill(accent);
  body.moveTo(-5.5, -37).lineTo(-5, -29.5).stroke({ width: 1.2, color: 0xffffff, alpha: 0.18 });
  // 长管火枪：木托、枪管、枪口箍、瞄具与握持的手
  body.poly([-2, 2, 15, -7, 15, -2, 4, 4, 0, 8]).fill(0x5a3d22).stroke({ width: 1, color: 0x2a1a0c, alpha: 0.85 });
  body.roundRect(8, -7, 38, 5, 2).fill(0x2a2e3a).stroke({ width: 1, color: 0x59627a, alpha: 0.85 });
  body.roundRect(8, -7, 38, 1.6, 1).fill({ color: 0x9fb0cc, alpha: 0.4 });
  body.roundRect(43, -8, 5, 7, 2).fill(0x8a97b0).stroke({ width: 1, color: accentBright, alpha: 0.8 });
  body.roundRect(17, -11, 12, 4, 2).fill(0x1a2030).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.circle(29, -9, 1.8).fill(accentBright);
  body.circle(12, -1, 4.2).fill(0x2a1a10).stroke({ width: 1, color: accent, alpha: 0.6 });
  body.circle(20, 0, 3.6).fill(0x2a1a10).stroke({ width: 1, color: accent, alpha: 0.55 });
  body.moveTo(4, -10).lineTo(11, -4).stroke({ width: 3, color: coat, cap: 'round' });
}

// 绘制骰子小鬼：头顶巨骰、发光邪眼与尖尾的小恶魔。
function drawEnemyChipImp(body: Graphics, accent: number, accentBright: number): void {
  const hide = 0x5a3f20;
  const hideDark = 0x3a2814;
  // 小腿与尾巴
  body.roundRect(-7, 10, 6, 5, 2).fill(hideDark);
  body.roundRect(2, 10, 6, 5, 2).fill(hideDark);
  body.poly([-8, 8, -18, 12, -13, 4]).fill(mixColor(accent, 0x3a2814, 0.4));
  body.poly([-18, 12, -21, 15, -15, 13]).fill(accent);
  // 身体与肚皮
  body.ellipse(0, 4, 11, 10).fill(hide).stroke({ width: 1.3, color: accent, alpha: 0.65 });
  body.ellipse(0, 6, 6.5, 5.5).fill({ color: accent, alpha: 0.72 });
  body.ellipse(-3, 0, 5, 2.4).fill({ color: accentBright, alpha: 0.4 });
  // 手臂：左臂前伸、右臂举起
  body.moveTo(-9, 1).lineTo(-15, 5).stroke({ width: 3.2, color: hide, cap: 'round' });
  body.circle(-16, 6, 2.4).fill(accent);
  body.moveTo(9, -1).lineTo(14, -11).stroke({ width: 3.2, color: hide, cap: 'round' });
  body.circle(14.5, -12, 2.4).fill(accent);
  // 头部、尖角与邪眼
  body.circle(0, -12, 7.5).fill(mixColor(hide, accent, 0.2)).stroke({ width: 1.2, color: accent, alpha: 0.6 });
  body.poly([-7, -16, -12, -25, -2, -18]).fill(accent);
  body.poly([7, -16, 12, -25, 2, -18]).fill(accent);
  body.circle(-3.2, -13, 1.8).fill(accentBright);
  body.circle(3.2, -13, 1.8).fill(accentBright);
  body.circle(-3.2, -13, 0.8).fill(0x2a1a08);
  body.circle(3.2, -13, 0.8).fill(0x2a1a08);
  body.moveTo(-4, -8.5).lineTo(4, -8.5).stroke({ width: 1.3, color: 0x2a1a08, alpha: 0.9 });
  body.poly([-2, -8.5, 0, -6.5, 2, -8.5]).fill(0xf4ecd9);
  // 头顶的骰子：三面立方体与点数
  body.poly([-7, -33, 3, -36, 11, -30, 1, -27]).fill(0xfff4d0).stroke({ width: 1, color: 0x8a6a34, alpha: 0.8 });
  body.poly([-7, -33, 1, -27, 1, -16, -7, -22]).fill(0xe6cfa0).stroke({ width: 1, color: 0x8a6a34, alpha: 0.8 });
  body.poly([1, -27, 11, -30, 11, -19, 1, -16]).fill(0xcbb27e).stroke({ width: 1, color: 0x8a6a34, alpha: 0.8 });
  body.circle(2, -31.5, 1.2).fill(0x3a2a12);
  body.circle(-3, -28, 1.2).fill(0x3a2a12);
  body.circle(-3, -20, 1.2).fill(0x3a2a12);
  body.circle(6, -27, 1.2).fill(0x3a2a12);
  body.circle(6, -21, 1.2).fill(0x3a2a12);
  body.circle(8.2, -24, 1.2).fill(0x3a2a12);
}

// 绘制牌桌恶棍：高礼帽、单眼面具、燕尾服与手中扇形展开的纸牌。
function drawEnemyCardShark(body: Graphics, accent: number, accentBright: number): void {
  const suit = 0x2a2038;
  const suitLight = 0x4a3560;
  // 双腿与皮鞋
  body.roundRect(-10, 14, 8, 10, 3).fill(0x1a1426);
  body.roundRect(2, 14, 8, 10, 3).fill(0x1a1426);
  body.roundRect(-12, 20, 11, 5, 2).fill(0x0c0914);
  body.roundRect(1, 20, 11, 5, 2).fill(0x0c0914);
  // 燕尾服下摆
  body.poly([-12, 14, -18, 22, -8, 18]).fill(suit);
  body.poly([12, 14, 18, 22, 8, 18]).fill(suit);
  // 躯干、翻领、衬衫与领结
  body.poly([-14, 16, -12, -10, -6, -18, 8, -18, 14, -8, 14, 16, 6, 14, 0, 18, -6, 14]).fill(suit).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.6,
  });
  body.poly([-12, -10, -3, -17, -3, 2, -10, 6]).fill(suitLight);
  body.poly([12, -10, 3, -17, 3, 2, 10, 6]).fill(suitLight);
  body.poly([-3, -18, 3, -18, 5, 4, 0, 8, -5, 4]).fill(0xe8ded0);
  body.poly([-5, -15, 0, -13, -5, -10]).fill(accent);
  body.poly([5, -15, 0, -13, 5, -10]).fill(accent);
  body.circle(0, -13, 1.8).fill(accentBright);
  for (const by of [-4, 1, 6]) body.circle(0, by, 1.2).fill(COLORS.gold);
  // 头部、眼罩与坏笑
  body.circle(0, -24, 8).fill(0xe8d8c0);
  body.roundRect(-7, -27.5, 14, 5.5, 2.5).fill(0x120c1e);
  body.circle(-3.5, -24.6, 1.8).fill(accentBright);
  body.circle(3.5, -24.6, 1.8).fill(accentBright);
  body.moveTo(-4, -18.6).lineTo(4, -19.2).stroke({ width: 1.2, color: 0x5a4030, alpha: 0.85 });
  // 高礼帽：帽檐、帽冠、帽带与菱形帽徽
  body.ellipse(0, -32, 16, 4.4).fill(0x1a1428).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.roundRect(-8.5, -47, 17, 15, 3).fill(0x251a36).stroke({ width: 1.4, color: accent, alpha: 0.75 });
  body.roundRect(-8.5, -36, 17, 4, 1.5).fill(accent);
  body.poly([0, -35.2, 2.6, -34, 0, -32.8, -2.6, -34]).fill(accentBright);
  body.moveTo(-6, -45).lineTo(-5.5, -38).stroke({ width: 1.2, color: 0xffffff, alpha: 0.2 });
  // 左手托筹码、右手展开三张纸牌
  body.circle(-15, 4, 3.2).fill(0x1a1428);
  for (const [cx, cy] of [[-19, 3], [-18, 7], [-21, 5]] as Array<[number, number]>) {
    body.ellipse(cx, cy, 3.6, 1.8).fill(COLORS.gold);
    body.ellipse(cx, cy - 0.7, 3.2, 1.3).fill(COLORS.goldBright);
  }
  body.circle(13, 1, 3.4).fill(0x1a1428);
  const cards: Array<[number[], number[]]> = [
    [[11, -4, 19, -10, 22, -2, 14, 4], [16.5, -3]],
    [[15, 0, 24, 0, 22, 9, 13, 9], [18.5, 4.5]],
    [[11, 5, 20, 9, 16, 16, 8, 11], [14, 10]],
  ];
  for (const [quad, pip] of cards) {
    body.poly(quad).fill(0xf2ead8).stroke({ width: 1, color: accent, alpha: 0.85 });
    const [px, py] = pip;
    body.poly([px, py - 2, px + 1.8, py, px, py + 2, px - 1.8, py]).fill(accent);
  }
}

// 绘制虫群幼体：三节分节软虫、短足、背瘤与一对螯牙。
function drawEnemySwarmling(body: Graphics, accent: number, accentBright: number): void {
  const shell = mixColor(accent, 0x162a12, 0.55);
  const shellLight = mixColor(accent, 0x2a4a1c, 0.3);
  // 短足三对
  const feet: Array<[number, number, number, number]> = [[-8, 8, -10, 13], [0, 9, 0, 14], [8, 8, 10, 13]];
  for (const [fx, fy, tx, ty] of feet) {
    body.moveTo(fx, fy).lineTo(tx, ty).stroke({ width: 1.8, color: 0x263a1c, cap: 'round' });
    body.circle(tx, ty, 1.1).fill(accentBright);
  }
  // 三节虫体
  body.ellipse(-9, 4, 7, 6).fill(shell).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.ellipse(0, 3, 8.5, 7.5).fill(shellLight).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.ellipse(8, 4, 7, 6).fill(shell).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.ellipse(-9, 2, 4, 2).fill({ color: accentBright, alpha: 0.4 });
  body.ellipse(0, 0.6, 4.6, 2.2).fill({ color: accentBright, alpha: 0.45 });
  // 背瘤
  body.circle(-6, -2, 2.2).fill(accent);
  body.circle(1, -4, 2.4).fill(accent);
  body.circle(7, -1, 2).fill({ color: accent, alpha: 0.85 });
  // 头部、眼睛与螯牙
  body.ellipse(13, 3, 6, 5.2).fill(shellLight).stroke({ width: 1, color: accent, alpha: 0.7 });
  body.circle(14.5, 2, 1.9).fill(accentBright);
  body.circle(15, 2.2, 0.8).fill(0x14200e);
  body.poly([18, 2, 23, 0, 19, 4]).fill(accentBright);
  body.poly([17, 5, 22, 7, 17.5, 7.6]).fill(accent);
  body.moveTo(12, -2).lineTo(14, -6).stroke({ width: 1, color: accent, alpha: 0.8, cap: 'round' });
  body.moveTo(15, -1.5).lineTo(18, -5).stroke({ width: 1, color: accent, alpha: 0.7, cap: 'round' });
}

// 绘制跃击者：蹲踞蓄力的蛙形躯体、折叠后腿、大眼与蹼足。
function drawEnemyLeaper(body: Graphics, accent: number, accentBright: number): void {
  const skin = mixColor(accent, 0x14261e, 0.5);
  const skinLight = mixColor(accent, 0x2a4a3a, 0.3);
  // 折叠的粗壮后腿与长蹼足
  body.poly([-24, 14, -31, 20, -19, 22, -6, 12]).fill(skin).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.roundRect(-32, 18, 16, 4.5, 2).fill(skinLight);
  body.moveTo(-30, 22).lineTo(-31, 25).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
  body.moveTo(-25, 22).lineTo(-25, 25).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
  body.ellipse(-11, 6, 10, 7.5).fill(skinLight).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.moveTo(-17, 5).lineTo(-8, 3).stroke({ width: 1.4, color: accentBright, alpha: 0.5 });
  // 前肢与蹼足
  body.moveTo(7, 7).lineTo(13, 15).stroke({ width: 3, color: skin, cap: 'round' });
  body.roundRect(10, 14, 10, 4.5, 2).fill(skinLight);
  body.moveTo(20, 16).lineTo(23, 19).stroke({ width: 1.4, color: accentBright, alpha: 0.8 });
  // 主躯干与腹部
  body.ellipse(0, 0, 18, 14).fill(skin).stroke({ width: 1.4, color: accent, alpha: 0.7 });
  body.ellipse(2, 5, 13, 8).fill({ color: accent, alpha: 0.55 });
  body.ellipse(-4, -6, 9, 4).fill({ color: accentBright, alpha: 0.4 });
  body.poly([-7, -12, -2, -4, -4, 5]).fill({ color: 0x14261e, alpha: 0.45 });
  body.poly([3, -13, 7, -4, 5, 5]).fill({ color: 0x14261e, alpha: 0.38 });
  // 头部、鼓起的双眼与宽嘴
  body.ellipse(14, -6, 10, 8).fill(skinLight).stroke({ width: 1.2, color: accent, alpha: 0.7 });
  body.circle(16, -10, 3.8).fill(0x14261e);
  body.circle(16, -10, 2.9).fill(accentBright);
  body.circle(16.6, -10.6, 1.1).fill(0xffffff);
  body.circle(10.5, -11, 3).fill(0x14261e);
  body.circle(10.5, -11, 2.2).fill(accent);
  body.moveTo(8, -1).lineTo(22, -2).stroke({ width: 1.6, color: 0x14261e, alpha: 0.9, cap: 'round' });
  body.circle(18.5, 0.5, 1.2).fill(accentBright);
}

// 绘制熄灯者：兜帽吹灯人、长柄熄灯锥、逸出的蓝焰与手提灯笼。
function drawEnemyLampkiller(body: Graphics, accent: number, accentBright: number): void {
  const cloak = 0x1f2a44;
  const cloakLight = 0x2a3a5c;
  // 短靴
  body.roundRect(-9, 16, 8, 5, 2).fill(0x121a2c);
  body.roundRect(3, 16, 8, 5, 2).fill(0x121a2c);
  // 长袍与内衬
  body.poly([-15, 19, -12, -4, -8, -18, 2, -24, 10, -18, 12, -2, 17, 19, 8, 16, 0, 21, -8, 16]).fill(cloak).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.65,
  });
  body.poly([-7, -4, 6, -4, 9, 16, 0, 19, -8, 15]).fill(cloakLight);
  body.moveTo(0, -2).lineTo(0, 18).stroke({ width: 1, color: 0x101a2c, alpha: 0.7 });
  // 兜帽与漆黑面部
  body.ellipse(0, -22, 10.5, 12.5).fill(0x152036).stroke({ width: 1.4, color: accent, alpha: 0.7 });
  body.ellipse(2, -20, 6, 8).fill(0x070b14);
  body.circle(0, -21, 1.9).fill(0xcfeaff);
  body.circle(6, -20.5, 1.9).fill(0xcfeaff);
  body.circle(0.6, -21.6, 0.7).fill(0xffffff);
  body.circle(6.6, -21.1, 0.7).fill(0xffffff);
  // 吹灯锥：从嘴边伸向右侧，锥口逸出蓝焰
  body.poly([7, -19, 22, -25, 24, -21, 9, -12]).fill(0x4a5a78).stroke({ width: 1.2, color: accentBright, alpha: 0.75 });
  body.poly([22, -25, 26, -23, 24, -18, 21, -19]).fill(accent).stroke({ width: 1, color: accentBright, alpha: 0.85 });
  body.poly([26, -24, 30, -29, 31, -23, 35, -25, 31, -18, 27, -19]).fill({ color: accentBright, alpha: 0.9 });
  body.poly([27, -23, 30, -26, 31, -22, 28, -20]).fill({ color: 0xffffff, alpha: 0.85 });
  // 左手提着的灯笼
  body.moveTo(-11, 0).lineTo(-15, -4).stroke({ width: 1.6, color: 0x8a97b0, cap: 'round' });
  body.arc(-16, -1, 4, Math.PI, TAU).stroke({ width: 1.4, color: 0x8a97b0, alpha: 0.85 });
  body.roundRect(-21, -1, 10, 12, 2).fill(0x1a2a3a).stroke({ width: 1.3, color: accent, alpha: 0.8 });
  body.roundRect(-19, 1, 6, 8, 1.5).fill({ color: accent, alpha: 0.55 });
  body.circle(-16, 5, 2).fill(accentBright);
  body.circle(-16, 5, 4.2).fill({ color: accent, alpha: 0.16 });
  body.moveTo(-21, -1).lineTo(-11, -1).stroke({ width: 1.6, color: 0x4a5a78, alpha: 0.9 });
}

// 绘制持旗手：铜甲执旗者、高耸旗杆、迎风战旗与盾形旗徽。
function drawEnemyBannerman(body: Graphics, accent: number, accentBright: number): void {
  const armor = mixColor(accent, 0x2a2414, 0.55);
  const armorLight = mixColor(accent, 0x4a3c1c, 0.3);
  // 双腿与战靴
  body.roundRect(-10, 12, 8, 11, 3).fill(0x3a3020);
  body.roundRect(2, 12, 8, 11, 3).fill(0x3a3020);
  body.roundRect(-12, 19, 11, 5, 2).fill(0x1c160c);
  body.roundRect(1, 19, 11, 5, 2).fill(0x1c160c);
  // 躯干与胸甲
  body.poly([-14, 14, -13, -10, -6, -19, 8, -19, 14, -9, 14, 14, 6, 12, 0, 16, -6, 12]).fill(armor).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.7,
  });
  body.poly([-9, -12, 7, -12, 9, 4, 0, 10, -10, 4]).fill(armorLight);
  body.poly([0, -12, 7, -12, 9, 4, 0, 10]).fill({ color: accentBright, alpha: 0.3 });
  body.poly([0, -6, 4, -1, 0, 4, -4, -1]).fill(accent);
  body.circle(0, -1, 1.4).fill(accentBright);
  body.moveTo(-12, 8).lineTo(12, 8).stroke({ width: 2.4, color: 0x6b4a2b, alpha: 0.95 });
  body.circle(0, 8, 2.2).fill(COLORS.gold);
  // 肩甲
  body.circle(-14, -10, 7).fill(0x5a4a24).stroke({ width: 1.4, color: accentBright, alpha: 0.7 });
  body.circle(14, -10, 7).fill(0x5a4a24).stroke({ width: 1.4, color: accentBright, alpha: 0.7 });
  // 头部与尖顶盔
  body.circle(0, -24, 8).fill(0xd9c6a0).stroke({ width: 1.2, color: accent, alpha: 0.5 });
  body.poly([-9, -28, 0, -39, 9, -28]).fill(0x8a7238).stroke({ width: 1.3, color: accentBright, alpha: 0.85 });
  body.roundRect(-9, -30, 18, 4, 1.5).fill(accent);
  body.circle(-3, -24, 1.5).fill(0x1a140a);
  body.circle(3.6, -24, 1.5).fill(0x1a140a);
  // 旗杆与矛尖
  body.roundRect(15, -44, 3.6, 66, 1.5).fill(0x6b4a2b).stroke({ width: 1, color: 0x2a1a0c, alpha: 0.9 });
  body.poly([16.8, -60, 21, -46, 16.8, -43, 12.6, -46]).fill(accentBright).stroke({ width: 1, color: 0x6b4a2b, alpha: 0.9 });
  body.circle(16.8, -44, 3.2).fill(COLORS.gold);
  // 战旗：迎风展开的旗面、阴影折痕与旗徽
  body.poly([16, -42, 2, -40, -10, -33, 0, -30, 9, -27, 16, -23]).fill(accent).stroke({ width: 1.3, color: accentBright, alpha: 0.8 });
  body.poly([16, -42, 2, -40, -10, -33, 3, -35, 16, -34]).fill({ color: 0xffffff, alpha: 0.14 });
  body.moveTo(16, -32).lineTo(4, -31).stroke({ width: 1.2, color: 0x3a2a10, alpha: 0.6 });
  body.moveTo(16, -38).lineTo(0, -37).stroke({ width: 1.2, color: 0x3a2a10, alpha: 0.5 });
  body.poly([4, -35, 9, -32.5, 4, -30, -1, -32.5]).fill(0x3a2a10);
  body.poly([4, -33.6, 6, -32.5, 4, -31.4, 2, -32.5]).fill(accentBright);
  // 握杆的手
  body.circle(13, 0, 3.8).fill(0xd9c6a0).stroke({ width: 1, color: 0x8a7238, alpha: 0.8 });
}

// 绘制咒术祭司：高尖法冠、悬浮咒印、胸前符牌与托举的咒火。
function drawEnemyHexpriest(body: Graphics, accent: number, accentBright: number): void {
  const robe = 0x241a3d;
  const robeLight = 0x34265a;
  // 袍摆与内袍
  body.poly([-15, 18, -11, -6, -8, -18, 8, -18, 12, -4, 17, 18, 8, 15, 0, 21, -8, 15]).fill(robe).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.65,
  });
  body.poly([-7, -2, 7, -2, 11, 16, 0, 19, -9, 15]).fill(robeLight);
  for (const [hx, hy] of [[-3, 12], [0, 15], [3, 12]] as Array<[number, number]>) {
    body.poly([hx, hy - 2, hx + 2, hy, hx, hy + 2, hx - 2, hy]).fill({ color: accent, alpha: 0.75 });
  }
  // 抬起的双袖与手掌
  body.poly([-10, -10, -20, -16, -14, -2, -10, 4]).fill(robeLight).stroke({ width: 1.2, color: accent, alpha: 0.5 });
  body.poly([10, -12, 20, -18, 15, -4, 10, 2]).fill(robeLight).stroke({ width: 1.2, color: accent, alpha: 0.5 });
  body.ellipse(-20, -18, 4.5, 3.6).fill(0xd8cbe8);
  body.ellipse(20, -20, 4.5, 3.6).fill(0xd8cbe8);
  // 面部与尖顶法冠
  body.ellipse(0, -24, 9, 10).fill(0xd8cbe8).stroke({ width: 1.2, color: accent, alpha: 0.55 });
  body.poly([-8, -30, 0, -52, 8, -30]).fill(0x2a1b4a).stroke({ width: 1.4, color: accent, alpha: 0.85 });
  body.roundRect(-9.5, -34, 19, 5, 2).fill(accent);
  body.circle(0, -31.5, 2.2).fill(accentBright);
  body.moveTo(-5, -25.5).lineTo(-2, -27).stroke({ width: 1.8, color: 0x2a1b4a, alpha: 0.95, cap: 'round' });
  body.moveTo(5, -25.5).lineTo(2, -27).stroke({ width: 1.8, color: 0x2a1b4a, alpha: 0.95, cap: 'round' });
  body.circle(-3, -25.5, 1.2).fill(accentBright);
  body.circle(3, -25.5, 1.2).fill(accentBright);
  // 胸前符牌
  body.poly([-3.5, -6, 3.5, -6, 2.5, 7, 0, 11, -2.5, 7]).fill(0xd8c6ef).stroke({ width: 1.1, color: accent, alpha: 0.8 });
  body.poly([0, -3, 2.2, 0, 0, 3, -2.2, 0]).fill(accent);
  // 悬浮咒印：外环、内环、菱形核心与四向刻线
  body.circle(-22, -24, 7.5).stroke({ width: 1.4, color: accentBright, alpha: 0.85 });
  body.circle(-22, -24, 4.6).stroke({ width: 1, color: accent, alpha: 0.65 });
  body.poly([-22, -27.5, -18.5, -24, -22, -20.5, -25.5, -24]).fill({ color: accent, alpha: 0.85 });
  body.circle(-22, -24, 1.6).fill(accentBright);
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4;
    body.moveTo(-22 + Math.cos(angle) * 7.5, -24 + Math.sin(angle) * 7.5)
      .lineTo(-22 + Math.cos(angle) * 10, -24 + Math.sin(angle) * 10)
      .stroke({ width: 1.2, color: accentBright, alpha: 0.6 });
  }
  // 右手托起的咒火球
  body.circle(24, -26, 4.2).fill({ color: accent, alpha: 0.35 });
  body.circle(24, -26, 2.6).fill(accent);
  body.circle(24.6, -26.7, 1.2).fill(accentBright);
  body.circle(24, -26, 6.4).stroke({ width: 1, color: accent, alpha: 0.45 });
}

// 绘制尖塔信徒：高耸尖锥兜帽、仪式匕首与悬浮的尖塔碎片。
function drawEnemySpireCultist(body: Graphics, accent: number, accentBright: number): void {
  const robe = 0x2a1c48;
  const robeLight = 0x3c2a66;
  // 短靴与长袍
  body.roundRect(-8, 17, 7, 5, 2).fill(0x141024);
  body.roundRect(3, 17, 7, 5, 2).fill(0x141024);
  body.poly([-13, 18, -11, -4, -7, -14, 7, -14, 11, -4, 14, 18, 7, 15, 0, 19, -7, 15]).fill(robe).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.65,
  });
  body.poly([-5, -2, 5, -2, 8, 15, 0, 18, -6, 14]).fill(robeLight);
  body.moveTo(-9, 8).lineTo(9, 8).stroke({ width: 1.6, color: accent, alpha: 0.55 });
  // 尖塔兜帽：高锥体、横向箍带与顶端菱晶
  body.poly([-9, -12, 0, -45, 9, -12]).fill(robeLight).stroke({ width: 1.4, color: accent, alpha: 0.8 });
  body.moveTo(-6, -22).lineTo(6, -22).stroke({ width: 1.2, color: accent, alpha: 0.65 });
  body.moveTo(-3.6, -31).lineTo(3.6, -31).stroke({ width: 1.1, color: accent, alpha: 0.55 });
  body.poly([0, -50, 2.6, -46, 0, -42, -2.6, -46]).fill(accentBright);
  body.circle(0, -44, 4.6).stroke({ width: 1, color: accent, alpha: 0.55 });
  body.ellipse(0, -13, 8, 8.5).fill(0x0c0818).stroke({ width: 1.2, color: accent, alpha: 0.6 });
  body.circle(-3, -13.5, 1.6).fill(accentBright);
  body.circle(3, -13.5, 1.6).fill(accentBright);
  // 右手前刺的仪式匕首
  body.moveTo(9, -3).lineTo(14, -4).stroke({ width: 3, color: robe, cap: 'round' });
  body.circle(14.5, -4, 3.3).fill(0xcdbfe0);
  body.poly([16, -5.5, 27, -12, 22, -4, 17, 0]).fill(0xd8d0f0).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
  body.moveTo(15.5, -6.5).lineTo(18, -0.5).stroke({ width: 1.8, color: accent, alpha: 0.9 });
  body.moveTo(18, -4.5).lineTo(25, -9).stroke({ width: 0.9, color: 0xffffff, alpha: 0.75 });
  // 左手托举的尖塔碎片
  body.moveTo(-9, -4).lineTo(-14, -7).stroke({ width: 3, color: robe, cap: 'round' });
  body.poly([-15, -26, -10, -10, -15, 4, -20, -10]).fill(accent).stroke({ width: 1.3, color: accentBright, alpha: 0.8 });
  body.poly([-15, -22, -12.5, -10, -15, -2]).fill({ color: 0xffffff, alpha: 0.28 });
  body.circle(-15, -10, 2).fill(accentBright);
  body.circle(-15, -10, 5.5).stroke({ width: 1, color: accent, alpha: 0.45 });
}

// 绘制巨口兽：背生尖刺的臃肿兽躯与占满前脸的利齿巨口。
function drawEnemyMawBeast(body: Graphics, accent: number, accentBright: number): void {
  const hide = mixColor(accent, 0x2a1410, 0.55);
  const hideLight = mixColor(accent, 0x4a2218, 0.25);
  // 后腿与前爪
  body.roundRect(-16, 12, 9, 9, 3).fill(mixColor(hide, 0x000000, 0.25));
  body.roundRect(4, 13, 9, 8, 3).fill(mixColor(hide, 0x000000, 0.25));
  body.poly([-8, 12, -13, 20, -4, 17, 0, 11]).fill(hideLight);
  body.poly([10, 12, 17, 20, 19, 11, 13, 8]).fill(hideLight);
  body.poly([-13, 20, -9, 17, -8, 21]).fill(accentBright);
  body.poly([19, 11, 17, 20, 20, 16]).fill(accentBright);
  // 背部尖刺
  body.poly([-18, -8, -25, -22, -9, -15]).fill(hide).stroke({ width: 1.1, color: accent, alpha: 0.7 });
  body.poly([-8, -14, -9, -29, 1, -16]).fill(hide).stroke({ width: 1.1, color: accent, alpha: 0.7 });
  body.poly([2, -16, 6, -28, 10, -14]).fill(hide).stroke({ width: 1.1, color: accent, alpha: 0.7 });
  body.poly([-23, -19, -25, -22, -21, -16]).fill(accentBright);
  body.poly([-9, -27, -9, -29, -6, -21]).fill(accentBright);
  body.poly([6, -26, 6, -28, 8, -20]).fill(accentBright);
  // 臃肿躯干
  body.ellipse(-5, 1, 20, 17).fill(hide).stroke({ width: 1.5, color: accent, alpha: 0.7 });
  body.ellipse(-8, -4, 12, 6).fill({ color: hideLight, alpha: 0.7 });
  body.moveTo(-17, 2).lineTo(-9, 5).stroke({ width: 1.3, color: 0x1a0c08, alpha: 0.6 });
  body.moveTo(-14, 9).lineTo(-6, 10).stroke({ width: 1.3, color: 0x1a0c08, alpha: 0.5 });
  // 巨口：口腔、舌、齿列与唇缘
  body.ellipse(10, 1, 13, 13).fill(0x3a0c0e).stroke({ width: 2.2, color: accent, alpha: 0.9 });
  body.ellipse(9, 5, 7.5, 4.5).fill(0xd94a4a);
  body.ellipse(8, 4, 4, 2).fill({ color: 0xff8a7a, alpha: 0.7 });
  body.poly([1, -9, 4.5, -2, 8, -9]).fill(0xf4ecd9);
  body.poly([7, -11, 10.5, -3, 14, -10]).fill(0xf4ecd9);
  body.poly([13, -10, 15.5, -2, 19, -8]).fill(0xf4ecd9);
  body.poly([19, -5, 21, 0, 23, -4]).fill(0xf4ecd9);
  body.poly([2, 9, 5, 3, 8.5, 10]).fill(0xf4ecd9);
  body.poly([8.5, 11, 11, 4, 14.5, 11]).fill(0xf4ecd9);
  body.poly([15, 10, 17, 4, 20, 8]).fill(0xf4ecd9);
  body.moveTo(8.5, -13).lineTo(11, -7).stroke({ width: 1, color: 0xffffff, alpha: 0.3 });
  // 上方双目与怒眉
  body.circle(-4, -11, 2.6).fill(accentBright);
  body.circle(-4.5, -11, 1.2).fill(0x1a0c08);
  body.circle(2, -13, 2.2).fill(accentBright);
  body.circle(1.6, -13, 1).fill(0x1a0c08);
  body.moveTo(-9, -15).lineTo(0, -12.5).stroke({ width: 2, color: 0x1a0c08, alpha: 0.85, cap: 'round' });
  body.moveTo(6, -15).lineTo(1, -13).stroke({ width: 1.8, color: 0x1a0c08, alpha: 0.85, cap: 'round' });
}

// 绘制投刃贼：蒙面轻装盗贼、双持飞刃与腰间备用刀鞘。
function drawEnemyKnifeThrower(body: Graphics, accent: number, accentBright: number): void {
  const leather = 0x2b3f24;
  const leatherLight = 0x3f5a32;
  // 蹲伏的腿部与短靴
  body.roundRect(-10, 10, 8, 10, 3).fill(0x1c2a18);
  body.roundRect(2, 10, 8, 10, 3).fill(0x1c2a18);
  body.roundRect(-12, 18, 11, 4.5, 2).fill(0x101a0c);
  body.roundRect(1, 18, 11, 4.5, 2).fill(0x101a0c);
  // 短斗篷与皮甲
  body.poly([-13, 15, -10, -6, -4, -16, 8, -16, 13, -6, 12, 12, 4, 14, 0, 17, -6, 14]).fill(leather).stroke({
    width: 1.3,
    color: accent,
    alpha: 0.65,
  });
  body.poly([-6, -8, 7, -8, 9, 8, 0, 12, -8, 8]).fill(leatherLight);
  body.moveTo(-9, 6).lineTo(9, 6).stroke({ width: 2.2, color: 0x8a6a34, alpha: 0.9 });
  body.poly([-1, 3, 2.4, 6, -1, 9, -4.4, 6]).fill(COLORS.gold);
  // 腰间备用飞刀
  body.poly([-11, 6, -17, 12, -13, 13, -8, 8]).fill(0xd6e6d0).stroke({ width: 0.9, color: accentBright, alpha: 0.8 });
  body.poly([-8, 6, -15, 11, -12, 12, -6, 8]).fill(0xc2d6ba);
  // 头部、束带面巾与飘带
  body.circle(0, -20, 8).fill(0xd9c39a);
  body.poly([-8, -19, 8, -19, 6, -12.5, -6, -12.5]).fill(mixColor(accent, 0x1c2a14, 0.45));
  body.poly([-7, -18.5, -17, -23, -15, -16, -7, -14]).fill(accent);
  body.poly([-7, -18.5, -15, -20.5, -14, -17.5, -7, -16]).fill({ color: accentBright, alpha: 0.4 });
  body.roundRect(-8.5, -25, 17, 3.2, 1.5).fill(0x1a2a14);
  body.circle(-3.4, -21.4, 1.7).fill(accentBright);
  body.circle(3.4, -21.4, 1.7).fill(accentBright);
  body.circle(-3, -21, 0.8).fill(0x1a2a14);
  body.circle(3.8, -21, 0.8).fill(0x1a2a14);
  // 右手前举的飞刃
  body.moveTo(9, -1).lineTo(14, -2).stroke({ width: 3, color: leather, cap: 'round' });
  body.circle(14.5, -2, 3.3).fill(0xd9c39a);
  body.poly([16, -4.5, 31, -10, 23, -1.5, 16.5, 0.5]).fill(0xd6e6d0).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
  body.moveTo(15.5, -5).lineTo(18.5, 1).stroke({ width: 1.8, color: accent, alpha: 0.9 });
  body.moveTo(18.5, -3.4).lineTo(27, -7).stroke({ width: 0.9, color: 0xffffff, alpha: 0.75 });
  // 左手反握的第二把飞刃
  body.circle(-2, 8, 3).fill(0xd9c39a);
  body.poly([-5, 8, 8, 13, 3, 17, -4, 12]).fill(0xd6e6d0).stroke({ width: 1.1, color: accentBright, alpha: 0.8 });
  body.moveTo(-3, 6.4).lineTo(1, 14.4).stroke({ width: 1.6, color: accent, alpha: 0.85 });
  body.moveTo(1, 11).lineTo(6, 13).stroke({ width: 0.8, color: 0xffffff, alpha: 0.65 });
  // 速度线
  body.moveTo(-22, -8).lineTo(-30, -10).stroke({ width: 1.2, color: accent, alpha: 0.35, cap: 'round' });
  body.moveTo(-23, 1).lineTo(-31, 2).stroke({ width: 1.2, color: accent, alpha: 0.28, cap: 'round' });
}

// 构建普通与精英怪物的外观，按类型绘制不同轮廓与武器。
export function buildEnemyVisual(type: EnemyType, elite: boolean, tex: GlowTextures, def: EnemyDef): EnemyVisual {
  const view = new Container();
  const baseScale =
    (elite ? 1.16 : 1) * Math.max(0.35, def.radius / ENEMY_DEFAULT_RADII[type]) * Math.max(0.4, def.scale || 1);
  const radii: Record<EnemyType, number> = { ...ENEMY_DEFAULT_RADII };

  let aura: Sprite | undefined;
  if (elite) {
    aura = makeGlowSprite(tex.glow, 0xffb347, 2.4, 0.42);
    aura.position.set(0, 2);
    view.addChild(aura);
  }

  const shadowSizes: Record<EnemyType, [number, number]> = {
    crawler: [22, 8],
    archer: [20, 7],
    brute: [36, 12],
    bomber: [20, 7],
    assassin: [22, 8],
    shaman: [23, 8],
    flyer: [24, 6],
    totem: [26, 8],
    splitter: [25, 9],
    runner: [19, 7],
    shieldbearer: [28, 9],
    sapper: [20, 7],
    scavenger: [18, 6],
    hound: [21, 7],
    gunner: [22, 8],
    chipImp: [19, 7],
    cardShark: [24, 8],
    swarmling: [15, 5],
    leaper: [25, 8],
    lampkiller: [20, 7],
    bannerman: [24, 8],
    hexpriest: [22, 8],
    spireCultist: [21, 7],
    mawBeast: [28, 10],
    knifeThrower: [20, 7],
  };
  const shadow = new Graphics();
  shadow.ellipse(0, 13 * baseScale, shadowSizes[type][0], shadowSizes[type][1]).fill({ color: 0x000000, alpha: 0.48 });
  view.addChild(shadow);
  if (elite) {
    // 精英徽记环：双层椭圆光环、内圈微光与八枚交替菱形/圆点徽记。
    const ring = new Graphics();
    const ringRx = shadowSizes[type][0] + 12;
    const ringRy = shadowSizes[type][1] + 4;
    const ringY = 13 * baseScale;
    ring.ellipse(0, ringY, ringRx, ringRy).fill({ color: COLORS.gold, alpha: 0.07 });
    ring.ellipse(0, ringY, ringRx, ringRy).stroke({ width: 2, color: COLORS.gold, alpha: 0.48 });
    ring.ellipse(0, ringY, ringRx - 5, ringRy - 2.5).stroke({ width: 1, color: COLORS.goldBright, alpha: 0.34 });
    for (let index = 0; index < 8; index += 1) {
      const angle = (index * TAU) / 8;
      const px = Math.cos(angle) * (ringRx + 3.5);
      const py = ringY + Math.sin(angle) * (ringRy + 2);
      if (index % 2 === 0) {
        ring.poly([px, py - 3.2, px + 2.6, py, px, py + 3.2, px - 2.6, py]).fill({
          color: COLORS.goldBright,
          alpha: 0.75,
        });
      } else {
        ring.circle(px, py, 1.6).fill({ color: COLORS.gold, alpha: 0.7 });
      }
    }
    view.addChild(ring);
  }

  const flip = new Container();
  const body = new Graphics();
  let aim: Container | undefined;
  const accent = def.color;
  const accentBright = mixColor(accent, 0xffffff, 0.55);

  if (type === 'crawler') {
    body.poly([-8, 4, -24, 0, -33, -17, -23, -12, -16, -2, -4, 10]).fill(0x35275c);
    body.poly([-13, -8, -22, -25, -6, -15]).fill(0x281d4b);
    body.poly([13, -8, 22, -25, 6, -15]).fill(0x281d4b);
    body.ellipse(0, 2, 18, 19).fill(0x463377);
    body.ellipse(0, 6, 11, 12).fill(accent);
    body.ellipse(-6, -7, 8, 6).fill({ color: accentBright, alpha: 0.45 });
    body.poly([-22, 6, -29, 15, -18, 12]).fill(accentBright);
    body.poly([22, 6, 29, 15, 18, 12]).fill(accentBright);
    body.poly([-13, -5, -3, -3, -10, 1]).fill(0x6ff5ff);
    body.poly([13, -5, 3, -3, 10, 1]).fill(0x6ff5ff);
    body.circle(-8.5, -2.5, 1.6).fill(0xffffff);
    body.circle(8.5, -2.5, 1.6).fill(0xffffff);
  } else if (type === 'archer') {
    body.poly([-15, 17, -14, -8, 0, -25, 14, -8, 15, 17, 0, 21]).fill(0x3a2b62);
    body.poly([-15, 17, -14, -8, 0, -25, 14, -8, 15, 17, 0, 21]).stroke({ width: 1.4, color: 0x7c63c9, alpha: 0.55 });
    body.ellipse(0, -12, 10, 10).fill(0x19122e);
    body.roundRect(-2.5, -4, 5, 17, 2).fill(0xd9cdb4);
    for (let index = 0; index < 3; index += 1) {
      const y = 0 + index * 4;
      body.moveTo(-9, y + 2).lineTo(-2, y).stroke({ width: 1.8, color: 0xd9cdb4, alpha: 0.85 });
      body.moveTo(9, y + 2).lineTo(2, y).stroke({ width: 1.8, color: 0xd9cdb4, alpha: 0.85 });
    }
    body.circle(0, -13, 8.5).fill(0xe4d8c0);
    body.roundRect(-6, -7, 12, 5, 1.5).fill(0xcfc2a8);
    body.circle(-3.5, -14, 2.5).fill(0x1a1028);
    body.circle(3.5, -14, 2.5).fill(0x1a1028);
    body.circle(-3.5, -14, 1.1).fill(accent);
    body.circle(3.5, -14, 1.1).fill(accent);
    body.moveTo(0, -16).lineTo(0, -9).stroke({ width: 1, color: 0x8d8068, alpha: 0.7 });

    aim = new Container();
    aim.position.set(0, -4);
    const bow = new Graphics();
    bow.arc(12, 0, 25, -1.15, 1.15).stroke({ width: 3, color: 0xd9b56b, alpha: 0.95, cap: 'round' });
    bow.moveTo(12 + Math.cos(-1.15) * 25, Math.sin(-1.15) * 25)
      .lineTo(10, 0)
      .lineTo(12 + Math.cos(1.15) * 25, Math.sin(1.15) * 25)
      .stroke({ width: 1, color: accentBright, alpha: 0.55 });
    aim.addChild(bow);
  } else if (type === 'brute') {
    body.roundRect(-26, 10, 19, 18, 5).fill(0x343b4a);
    body.roundRect(7, 10, 19, 18, 5).fill(0x343b4a);
    body.poly([-34, -6, -27, -28, -10, -34, 10, -34, 27, -28, 34, -6, 29, 21, -29, 21]).fill(0x4b5364);
    body.poly([-22, -22, 0, -30, 22, -22, 18, 6, 0, 14, -18, 6]).fill(0x5e687c);
    body.poly([-28, 12, 0, 22, 28, 12, 26, 22, 0, 30, -26, 22]).fill(0x3a4150);
    body.moveTo(-12, -20).lineTo(-4, -8).lineTo(-11, 2).lineTo(-2, 12).stroke({ width: 2.4, color: accent, alpha: 0.95 });
    body.moveTo(1, -12).lineTo(9, -19).stroke({ width: 1.6, color: accentBright, alpha: 0.85 });
    body.moveTo(10, 2).lineTo(18, -6).stroke({ width: 1.6, color: accent, alpha: 0.8 });
    body.circle(0, -8, 7).fill(accent);
    body.circle(0, -8, 3.5).fill(accentBright);
    body.circle(-37, 0, 14).fill(0x4b5364);
    body.circle(-37, 0, 14).stroke({ width: 2, color: 0x2b313d, alpha: 0.8 });
    body.circle(37, 0, 14).fill(0x4b5364);
    body.circle(37, 0, 14).stroke({ width: 2, color: 0x2b313d, alpha: 0.8 });
    body.poly([-50, -10, -58, -28, -44, -18]).fill(0x6e7789);
    body.poly([50, -10, 58, -28, 44, -18]).fill(0x6e7789);
    body.circle(0, -30, 12).fill(0x606a7d);
    body.roundRect(-10, -35, 20, 8, 3).fill(0x1a1d26);
    body.roundRect(-8, -33, 6, 3, 1).fill(accentBright);
    body.roundRect(2, -33, 6, 3, 1).fill(accentBright);
    body.poly([-14, -38, -20, -48, -8, -41]).fill(0x6e7789);
    body.poly([14, -38, 20, -48, 8, -41]).fill(0x6e7789);
  } else if (type === 'assassin') {
    // 幽影刺客：飘动围巾、兜帽与双刃
    body.poly([-14, -4, -34, 0, -26, 6, -40, 12, -16, 12]).fill({ color: accent, alpha: 0.55 });
    body.roundRect(-10, 8, 8, 14, 3).fill(0x142a34);
    body.roundRect(2, 8, 8, 14, 3).fill(0x142a34);
    body.poly([-15, -14, 15, -14, 19, 8, 10, 18, -10, 18, -19, 8]).fill(0x17303b).stroke({ width: 1.2, color: accent, alpha: 0.45 });
    body.poly([-11, -12, 11, -12, 14, 4, 0, 12, -14, 4]).fill(0x214652);
    body.circle(0, -19, 11).fill(0x132832);
    body.roundRect(-8, -23, 16, 7, 3).fill(0x0a161d);
    body.circle(-4, -19.5, 2.2).fill(accent);
    body.circle(4, -19.5, 2.2).fill(accent);
    body.poly([-15, 0, -27, -6, -35, -20, -28, -6, -18, 6]).fill(0xcfe9f0);
    body.poly([-15, 0, -27, -6, -35, -20]).stroke({ width: 1.2, color: accent, alpha: 0.9 });
    body.poly([15, 0, 27, -6, 35, -20, 28, -6, 18, 6]).fill(0xcfe9f0);
    body.poly([15, 0, 27, -6, 35, -20]).stroke({ width: 1.2, color: accent, alpha: 0.9 });
    body.roundRect(-20, -4, 8, 8, 2).fill(0x0f242e);
    body.roundRect(12, -4, 8, 8, 2).fill(0x0f242e);
  } else if (type === 'shaman') {
    // 腐化祭司：长袍、法杖与魂火法球
    body.moveTo(20, -24).lineTo(20, 16).stroke({ width: 3.5, color: 0x3a2a4f, cap: 'round' });
    body.circle(20, -30, 8).fill(accent);
    body.circle(20, -30, 4).fill(0xf1e6ff);
    body.circle(20, -30, 12).stroke({ width: 1.5, color: accent, alpha: 0.55 });
    body.poly([-16, 18, -12, -6, -8, -20, 8, -20, 12, -6, 18, 18, 8, 15, 0, 22, -8, 15])
      .fill(0x2a1b3d)
      .stroke({ width: 1.2, color: accent, alpha: 0.65 });
    body.poly([-8, -20, 8, -20, 14, 14, 0, 20, -14, 14]).fill(0x3b2760);
    body.circle(-18, 6, 2.2).fill({ color: accent, alpha: 0.75 });
    body.circle(7, 10, 1.8).fill({ color: accent, alpha: 0.6 });
    body.ellipse(0, -28, 12, 14).fill(0x241633).stroke({ width: 1.3, color: accent, alpha: 0.7 });
    body.poly([-8, -30, 0, -41, 8, -30, 0, -23]).fill(0xd8c6ef);
    body.poly([-7, -28, -2, -31, -4, -25]).fill(accent);
    body.poly([7, -28, 2, -31, 4, -25]).fill(accent);
    body.circle(-22, -18, 4).fill({ color: accent, alpha: 0.5 });
    body.circle(-27, -25, 2.4).fill({ color: accentBright, alpha: 0.6 });
  } else if (type === 'flyer') {
    // 裂翼蝠妖：展开的双翼、尖耳与发光双眼
    body.poly([-8, -4, -34, -20, -26, -2, -40, 6, -16, 8]).fill(0x3b4b86);
    body.poly([8, -4, 34, -20, 26, -2, 40, 6, 16, 8]).fill(0x3b4b86);
    body.poly([-8, -4, -26, -10, -18, 2]).fill({ color: accentBright, alpha: 0.35 });
    body.poly([8, -4, 26, -10, 18, 2]).fill({ color: accentBright, alpha: 0.35 });
    body.ellipse(0, 2, 13, 15).fill(0x2a3763);
    body.ellipse(0, 5, 9, 10).fill(accent);
    body.poly([-8, -10, -4, -20, 0, -11]).fill(accent);
    body.poly([8, -10, 4, -20, 0, -11]).fill(accent);
    body.circle(-4.5, -1, 2.2).fill(0xfff2a8);
    body.circle(4.5, -1, 2.2).fill(0xfff2a8);
    body.poly([-3, 8, 0, 14, 3, 8]).fill(0xffffff);
  } else if (type === 'totem') {
    // 唤魔图腾：石柱、符文眼与双角
    body.poly([-24, 22, 24, 22, 18, 12, -18, 12]).fill(0x2b2140);
    body.poly([-16, 12, -14, -26, 14, -26, 16, 12]).fill(0x3c2e5c).stroke({ width: 1.6, color: accent, alpha: 0.55 });
    body.poly([-24, -22, 24, -22, 20, -30, -20, -30]).fill(0x2e2348);
    body.poly([-14, -30, -24, -46, -6, -34]).fill(0x4a3775);
    body.poly([14, -30, 24, -46, 6, -34]).fill(0x4a3775);
    body.circle(0, -8, 11).fill(0x1a1230);
    body.circle(0, -8, 8).fill(accent);
    body.circle(0, -8, 4).fill(accentBright);
    body.circle(0, 4, 3).fill(accentBright);
    body.roundRect(-20, 8, 40, 4, 2).fill({ color: accentBright, alpha: 0.5 });
    body.moveTo(-15, -8).lineTo(-19, -4).stroke({ width: 2, color: accent, alpha: 0.75 });
    body.moveTo(15, -8).lineTo(19, -4).stroke({ width: 2, color: accent, alpha: 0.75 });
  } else if (type === 'splitter') {
    // 裂殖软泥：双叶软体、中缝与绿色胞核
    body.circle(-10, 4, 15).fill(0x4a367a);
    body.circle(10, 5, 14).fill(0x463275);
    body.ellipse(0, 2, 22, 18).fill(0x5c4394).stroke({ width: 1.4, color: accent, alpha: 0.6 });
    body.ellipse(0, 4, 13, 11).fill(accent);
    body.moveTo(0, -14).lineTo(2, -2).lineTo(-2, 6).lineTo(1, 15).stroke({ width: 2, color: 0x2a1b4d, alpha: 0.7 });
    body.circle(-8, -2, 3.2).fill(0x9be37a);
    body.circle(8, -1, 3.2).fill(0x9be37a);
    body.circle(-8, -2, 1.4).fill(0x1a1030);
    body.circle(8, -1, 1.4).fill(0x1a1030);
  } else if (type === 'bomber') {
    drawEnemyBomber(body, accent, accentBright);
  } else if (type === 'runner') {
    drawEnemyRunner(body, accent, accentBright);
  } else if (type === 'shieldbearer') {
    drawEnemyShieldbearer(body, accent, accentBright);
  } else if (type === 'sapper') {
    drawEnemySapper(body, accent, accentBright);
  } else if (type === 'scavenger') {
    drawEnemyScavenger(body, accent, accentBright);
  } else if (type === 'hound') {
    drawEnemyHound(body, accent, accentBright);
  } else if (type === 'gunner') {
    drawEnemyGunner(body, accent, accentBright);
  } else if (type === 'chipImp') {
    drawEnemyChipImp(body, accent, accentBright);
  } else if (type === 'cardShark') {
    drawEnemyCardShark(body, accent, accentBright);
  } else if (type === 'swarmling') {
    drawEnemySwarmling(body, accent, accentBright);
  } else if (type === 'leaper') {
    drawEnemyLeaper(body, accent, accentBright);
  } else if (type === 'lampkiller') {
    drawEnemyLampkiller(body, accent, accentBright);
  } else if (type === 'bannerman') {
    drawEnemyBannerman(body, accent, accentBright);
  } else if (type === 'hexpriest') {
    drawEnemyHexpriest(body, accent, accentBright);
  } else if (type === 'spireCultist') {
    drawEnemySpireCultist(body, accent, accentBright);
  } else if (type === 'mawBeast') {
    drawEnemyMawBeast(body, accent, accentBright);
  } else if (type === 'knifeThrower') {
    drawEnemyKnifeThrower(body, accent, accentBright);
  } else {
    // 通用史莱姆：未配置专属轮廓的未知类型兜底。
    for (const offset of [-12, 12]) {
      body.moveTo(offset, 9).lineTo(offset * 1.4, 19).stroke({ width: 2.5, color: 0x3a2018, alpha: 0.9, cap: 'round' });
      body.moveTo(offset * 0.5, 12).lineTo(offset * 0.2, 21).stroke({ width: 2, color: 0x3a2018, alpha: 0.8, cap: 'round' });
    }
    body.circle(0, 0, 18).fill(0xa53c1b);
    body.circle(0, 0, 14).fill(accent);
    body.circle(-5, -5, 7).fill({ color: accentBright, alpha: 0.85 });
    body.circle(-8, -8, 3).fill({ color: 0xffffff, alpha: 0.75 });
    body.circle(7, 5, 4).fill({ color: 0x7a2a14, alpha: 0.75 });
    body.moveTo(-3, -17).lineTo(-6, -26).stroke({ width: 2.2, color: 0x4a2a1d, alpha: 0.9 });
    body.circle(-6, -27, 3).fill(accentBright);
    body.poly([-18, -2, -27, -8, -18, 5]).fill(0x8f3418);
    body.poly([18, -2, 27, -8, 18, 5]).fill(0x8f3418);
  }

  flip.addChild(body);
  view.addChild(flip);
  if (aim) view.addChild(aim);

  const flash = new Graphics();
  const flashR: Record<EnemyType, [number, number]> = {
    crawler: [22, 24],
    archer: [22, 30],
    brute: [46, 44],
    bomber: [22, 22],
    assassin: [24, 30],
    shaman: [26, 34],
    flyer: [30, 24],
    totem: [28, 40],
    splitter: [28, 26],
    runner: [20, 22],
    shieldbearer: [30, 30],
    sapper: [22, 22],
    scavenger: [20, 18],
    hound: [24, 20],
    gunner: [24, 26],
    chipImp: [21, 21],
    cardShark: [26, 28],
    swarmling: [16, 15],
    leaper: [27, 24],
    lampkiller: [22, 22],
    bannerman: [26, 28],
    hexpriest: [24, 30],
    spireCultist: [22, 26],
    mawBeast: [30, 30],
    knifeThrower: [22, 24],
  };
  flash.ellipse(0, type === 'archer' || type === 'shaman' ? -8 : 0, flashR[type][0], flashR[type][1]).fill({ color: 0xffffff, alpha: 0.72 });
  flash.alpha = 0;
  flash.blendMode = 'add';
  view.addChild(flash);

  const hpBarWidth = elite ? 58 : 40;
  const hpBar = new Container();
  hpBar.position.set(0, -radii[type] * baseScale - 26);
  const hpBg = new Graphics();
  // 血条底框：柔和投影、深色槽底、金属描边、上缘高光与两端菱形端帽。
  hpBg.roundRect(-hpBarWidth / 2 - 3, -3, hpBarWidth + 6, 8.5, 3).fill({ color: 0x02040a, alpha: 0.4 });
  hpBg.roundRect(-hpBarWidth / 2 - 1.5, -2.5, hpBarWidth + 3, 7, 2).fill({ color: 0x05070f, alpha: 0.92 });
  hpBg.roundRect(-hpBarWidth / 2 - 1.5, -2.5, hpBarWidth + 3, 7, 2).stroke({
    width: 1,
    color: elite ? COLORS.gold : 0x4a5878,
    alpha: elite ? 0.72 : 0.62,
  });
  hpBg.moveTo(-hpBarWidth / 2 + 1.5, -1.8).lineTo(hpBarWidth / 2 - 1.5, -1.8).stroke({
    width: 0.8,
    color: 0xffffff,
    alpha: 0.12,
  });
  hpBg.moveTo(-hpBarWidth / 2 + 1.5, 3.2).lineTo(hpBarWidth / 2 - 1.5, 3.2).stroke({
    width: 0.8,
    color: 0x000000,
    alpha: 0.5,
  });
  for (const side of [-1, 1] as const) {
    const ex = side * (hpBarWidth / 2 + 4);
    hpBg.poly([ex, -1.8, ex + 2.6, 1, ex, 3.8, ex - 2.6, 1]).fill({
      color: elite ? COLORS.goldBright : 0x6b7b9c,
      alpha: elite ? 0.9 : 0.8,
    });
  }
  const hpFill = new Graphics();
  hpFill.position.set(-hpBarWidth / 2, -0.5);
  hpFill.rect(0, 0, hpBarWidth, 5).fill(elite ? COLORS.gold : 0xf05a4a);
  hpFill.rect(0, 0, hpBarWidth, 2).fill({ color: 0xffffff, alpha: 0.18 });
  hpFill.moveTo(1, 0.8).lineTo(hpBarWidth - 1, 0.8).stroke({ width: 0.8, color: 0xffffff, alpha: 0.35 });
  hpBar.addChild(hpBg, hpFill);
  if (elite) {
    const mark = new Graphics();
    mark.poly([0, -9, 5, -4, 0, 1, -5, -4]).fill(COLORS.gold);
    mark.poly([0, -7, 2.4, -4, 0, -1, -2.4, -4]).fill({ color: 0xfff4d6, alpha: 0.8 });
    mark.position.set(0, 5);
    hpBar.addChild(mark);
  }
  hpBar.visible = elite;
  view.addChild(hpBar);

  return { view, shadow, flip, hpBar, hpFill, hpBarWidth, flash, aura, aim, baseScale };
}

export interface BossVisual {
  view: Container;
  body: Container;
  shadow: Graphics;
  aura: Sprite;
  flash: Graphics;
  halo?: Container;
  orbit?: Container;
  armL?: Container;
  armR?: Container;
  coreGlow?: Sprite;
  coreDot?: Graphics;
  crown?: Container;
}

// 在本地原点绘制首领脚下的地面法阵：基础符环、刻度、菱形节点与按首领类型区分的阵纹。
function drawBossGroundRune(g: Graphics, kind: BossKind, accent: number, secondary: number, rx: number, ry: number): void {
  const rySafe = Math.max(8, ry);
  const accentBright = mixColor(accent, 0xffffff, 0.45);
  // 将椭圆极坐标转换为本地坐标，方便布置刻度与节点。
  const at = (angle: number, factor: number): [number, number] => [Math.cos(angle) * rx * factor, Math.sin(angle) * rySafe * factor];
  // 法阵底色与三层同心符环。
  g.ellipse(0, 0, rx, rySafe).fill({ color: accent, alpha: 0.07 });
  g.ellipse(0, 0, rx, rySafe).stroke({ width: 2.2, color: accent, alpha: 0.36 });
  g.ellipse(0, 0, rx * 0.9, rySafe * 0.88).stroke({ width: 1.1, color: secondary, alpha: 0.24 });
  g.ellipse(0, 0, rx * 0.74, rySafe * 0.7).stroke({ width: 1.4, color: accent, alpha: 0.26 });
  // 外圈长短交替刻度与四向菱形节点。
  for (let index = 0; index < 16; index += 1) {
    const angle = (index * TAU) / 16;
    const [x1, y1] = at(angle, index % 2 === 0 ? 0.94 : 0.98);
    const [x2, y2] = at(angle, index % 2 === 0 ? 1.08 : 1.04);
    g.moveTo(x1, y1).lineTo(x2, y2).stroke({
      width: index % 2 === 0 ? 1.6 : 1,
      color: index % 2 === 0 ? accent : secondary,
      alpha: 0.42,
    });
  }
  for (let index = 0; index < 4; index += 1) {
    const [px, py] = at((index * TAU) / 4, 1.14);
    g.poly([px, py - 3.4, px + 3.4, py, px, py + 3.4, px - 3.4, py]).fill({ color: accent, alpha: 0.5 });
  }
  // 按首领类型绘制可辨识阵纹：蛛网、王冠、猎爪、花色、书页、钟刻、尖塔、战锤与巨像纹章。
  if (kind === 'matriarch') {
    for (let index = 0; index < 8; index += 1) {
      const angle = (index * TAU) / 8 + Math.PI / 8;
      const [a0, b0] = at(angle, 0.52);
      const [a1, b1] = at(angle + 0.12, 0.74);
      const [a2, b2] = at(angle, 0.9);
      g.moveTo(a0, b0).lineTo(a1, b1).lineTo(a2, b2).stroke({ width: 1.4, color: secondary, alpha: 0.32 });
    }
    g.ellipse(0, 0, rx * 0.62, rySafe * 0.58).stroke({ width: 0.9, color: secondary, alpha: 0.28 });
  } else if (kind === 'eliteking' || kind === 'overlord' || kind === 'mirage') {
    for (let index = 0; index < 12; index += 1) {
      const angle = (index * TAU) / 12;
      const [a0, b0] = at(angle, 0.86);
      const [a1, b1] = at(angle - 0.1, 1.04);
      const [a2, b2] = at(angle + 0.1, 1.04);
      g.poly([a0, b0, a1, b1, a2, b2]).fill({ color: accent, alpha: 0.26 });
    }
  } else if (kind === 'houndmaster') {
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * TAU) / 4 + Math.PI / 4;
      for (let claw = -1; claw <= 1; claw += 1) {
        const [a0, b0] = at(angle + claw * 0.14, 0.66);
        const [a1, b1] = at(angle + claw * 0.14, 0.86);
        g.moveTo(a0, b0).lineTo(a1, b1).stroke({ width: 2.2, color: claw === 0 ? accent : secondary, alpha: 0.34 });
      }
    }
  } else if (kind === 'dealerking') {
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * TAU) / 4 + Math.PI / 4;
      const [px, py] = at(angle, 0.8);
      g.poly([px, py - 6, px + 4.6, py, px, py + 6, px - 4.6, py]).stroke({ width: 1.4, color: secondary, alpha: 0.4 });
      g.poly([px, py - 2.2, px + 1.8, py, px, py + 2.2, px - 1.8, py]).fill({ color: accent, alpha: 0.5 });
    }
    g.poly([
      -rx * 0.44, -rySafe * 0.5, rx * 0.44, -rySafe * 0.5, rx * 0.44, rySafe * 0.5, -rx * 0.44, rySafe * 0.5,
    ]).stroke({ width: 1, color: accent, alpha: 0.24 });
  } else if (kind === 'archivist') {
    g.moveTo(0, -rySafe * 0.56).lineTo(rx * 0.4, -rySafe * 0.5).lineTo(rx * 0.4, rySafe * 0.5).lineTo(0, rySafe * 0.58)
      .lineTo(-rx * 0.4, rySafe * 0.5).lineTo(-rx * 0.4, -rySafe * 0.5).closePath().stroke({ width: 1.2, color: secondary, alpha: 0.32 });
    g.moveTo(0, -rySafe * 0.56).lineTo(0, rySafe * 0.58).stroke({ width: 1.2, color: accent, alpha: 0.36 });
    for (const side of [-1, 1] as const) {
      g.moveTo(side * rx * 0.12, -rySafe * 0.3).lineTo(side * rx * 0.3, -rySafe * 0.27).stroke({ width: 1, color: accent, alpha: 0.3 });
      g.moveTo(side * rx * 0.12, rySafe * 0.08).lineTo(side * rx * 0.3, rySafe * 0.1).stroke({ width: 1, color: accent, alpha: 0.3 });
    }
  } else if (kind === 'bellkeeper') {
    for (let index = 0; index < 12; index += 1) {
      const angle = (index * TAU) / 12;
      const [a0, b0] = at(angle, index % 3 === 0 ? 0.5 : 0.6);
      const [a1, b1] = at(angle, 0.72);
      g.moveTo(a0, b0).lineTo(a1, b1).stroke({ width: index % 3 === 0 ? 1.8 : 1, color: accent, alpha: 0.34 });
    }
    g.ellipse(0, 0, rx * 0.62, rySafe * 0.58).stroke({ width: 1, color: secondary, alpha: 0.3 });
  } else if (kind === 'spirelord') {
    for (let index = 0; index < 3; index += 1) {
      const scale = 0.86 - index * 0.16;
      const rot = index * (Math.PI / 6);
      const tri: number[] = [];
      for (let corner = 0; corner < 3; corner += 1) {
        const angle = rot + (corner * TAU) / 3 - Math.PI / 2;
        tri.push(Math.cos(angle) * rx * scale, Math.sin(angle) * rySafe * scale);
      }
      g.poly(tri).stroke({ width: 1.2, color: index % 2 === 0 ? accent : secondary, alpha: 0.32 });
    }
  } else if (kind === 'ramking') {
    for (const side of [-1, 1] as const) {
      g.arc(side * rx * 0.5, 0, rx * 0.32, Math.PI * 0.15, Math.PI * 0.85).stroke({
        width: 2.4,
        color: accentBright,
        alpha: 0.3,
      });
    }
    g.poly([
      -rx * 0.2, -rySafe * 0.46, rx * 0.2, -rySafe * 0.46, rx * 0.2, rySafe * 0.46, -rx * 0.2, rySafe * 0.46,
    ]).fill({ color: accent, alpha: 0.16 });
  } else if (kind === 'warden') {
    for (let index = 0; index < 6; index += 1) {
      const angle = (index * TAU) / 6;
      const [a0, b0] = at(angle, 0.24);
      const [a1, b1] = at(angle, 0.66);
      g.moveTo(a0, b0).lineTo(a1, b1).stroke({ width: 1.6, color: secondary, alpha: 0.34 });
      const [cx, cy] = at(angle, 0.44);
      g.circle(cx, cy, 2.2).fill({ color: accentBright, alpha: 0.42 });
    }
  } else if (kind === 'arbiter') {
    for (let index = 0; index < 12; index += 1) {
      const angle = (index * TAU) / 12;
      const [a0, b0] = at(angle, 0.82);
      const [a1, b1] = at(angle - 0.09, 0.94);
      const [a2, b2] = at(angle + 0.09, 0.94);
      g.poly([a0, b0, a1, b1, a2, b2]).fill({ color: accent, alpha: 0.24 });
    }
  } else {
    // golem 等：四组菱形符文钉。
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * TAU) / 4 + Math.PI / 4;
      const [px, py] = at(angle, 0.8);
      g.poly([px, py - 5, px + 5, py, px, py + 5, px - 5, py]).stroke({ width: 1.3, color: secondary, alpha: 0.34 });
    }
  }
}

// 构建首领外观，包含可动画的肢体、光核、光环与环绕法器。
export function buildBossVisual(kind: BossKind, tex: GlowTextures, def: BossDef): BossVisual {
  const view = new Container();
  const isColossus = kind === 'golem' || kind === 'warden' || kind === 'arbiter';
  const isWarden = kind === 'warden';
  const isArbiter = kind === 'arbiter';
  const isOverlord = kind === 'overlord';
  const isMirage = kind === 'mirage';
  const accent = def.accent;
  const accentBright = mixColor(accent, 0xffffff, 0.45);
  const accentDark = mixColor(accent, 0x000000, 0.5);
  const baseTone = def.color;
  const secondary = isOverlord ? 0xffd27a : isMirage ? 0x9fe8ff : COLORS.teal;
  const aura = makeGlowSprite(tex.glow, accent, 6.4, 0.34);
  aura.position.set(0, 6);
  const shadow = new Graphics();
  shadow.ellipse(0, isColossus ? 52 : 54, isColossus ? 66 : 52, isColossus ? 21 : 16).fill({ color: 0x000000, alpha: 0.58 });
  // 所有首领脚下的地面法阵：位于阴影之上、身体之下，随 view 缩放一起变化。
  const groundRune = new Graphics();
  groundRune.position.set(0, isColossus ? 52 : 54);
  drawBossGroundRune(
    groundRune,
    kind,
    accent,
    isColossus ? (isWarden ? COLORS.ice : isArbiter ? 0xffd166 : COLORS.emberHot) : secondary,
    isColossus ? 88 : 68,
    isColossus ? 26 : 20,
  );
  const body = new Container();
  const flash = new Graphics();
  flash.ellipse(0, -6, isColossus ? 72 : 58, isColossus ? 82 : 78).fill({ color: 0xffffff, alpha: 0.6 });
  flash.alpha = 0;
  flash.blendMode = 'add';
  const radiusScale = def.radius / BOSS_DEFAULT_RADIUS[kind];

  if (isColossus) {
    const armorD = isWarden ? 0x1b3147 : isArbiter ? 0x1b2f2a : 0x2b2020;
    const armor = isWarden ? 0x254560 : isArbiter ? 0x2c473f : 0x3b2c2b;
    const armorL = isWarden ? 0x3a668a : isArbiter ? 0x3f6157 : 0x4b3733;
    const legD = isWarden ? 0x172b3d : isArbiter ? 0x172824 : 0x2b2323;
    const foot = isWarden ? 0x122333 : isArbiter ? 0x101d1a : 0x1f1819;
    const strokeC = isWarden ? mixColor(accent, 0xffffff, 0.15) : isArbiter ? mixColor(accent, 0xffffff, 0.2) : 0x5c4239;
    const claw = isWarden ? 0x2e5878 : isArbiter ? 0x2c4a42 : 0x433231;
    const clawInner = isWarden ? 0x19344a : isArbiter ? 0x1a2f2a : 0x2c2121;
    const trim = isWarden ? mixColor(accent, 0xffffff, 0.1) : isArbiter ? 0xffd166 : 0xb58b4c;
    const g = new Graphics();
    // 背部尖刺与冰晶
    g.poly([-52, -22, -72, -48, -40, -36]).fill(armorD);
    g.poly([-30, -46, -38, -78, -12, -56]).fill(isWarden ? accentDark : isArbiter ? 0x263d36 : 0x332526);
    g.poly([30, -46, 38, -78, 12, -56]).fill(isWarden ? accentDark : isArbiter ? 0x263d36 : 0x332526);
    g.poly([52, -22, 72, -48, 40, -36]).fill(armorD);
    // 双腿
    g.roundRect(-45, 20, 36, 34, 9).fill(legD);
    g.roundRect(9, 20, 36, 34, 9).fill(legD);
    g.roundRect(-48, 40, 42, 16, 6).fill(foot);
    g.roundRect(6, 40, 42, 16, 6).fill(foot);
    // 躯干
    g.poly([-58, -22, -48, -48, -20, -58, 20, -58, 48, -48, 58, -22, 48, 26, 24, 40, -24, 40, -48, 26])
      .fill(armor)
      .stroke({ width: 2.5, color: strokeC, alpha: 0.9 });
    g.poly([-42, -34, -18, -46, 18, -46, 42, -34, 34, 2, 0, 16, -34, 2]).fill(armorL);
    g.poly([-24, 14, 0, 22, 24, 14, 20, 34, 0, 40, -20, 34]).fill(mixColor(armor, 0x000000, 0.25));
    // 熔岩或霜纹裂纹
    g.moveTo(-16, -36).lineTo(-8, -22).lineTo(-16, -12).lineTo(-6, 0).lineTo(-10, 10).stroke({
      width: 3, color: accent, alpha: 0.95, cap: 'round', join: 'round',
    });
    g.moveTo(14, -38).lineTo(8, -24).lineTo(18, -16).lineTo(10, -6).stroke({
      width: 2.4, color: accent, alpha: 0.9, cap: 'round', join: 'round',
    });
    g.moveTo(-30, -8).lineTo(-42, 2).lineTo(-38, 14).stroke({ width: 2, color: accentBright, alpha: 0.8 });
    g.moveTo(28, 2).lineTo(40, -8).stroke({ width: 1.8, color: accentBright, alpha: 0.75 });
    // 胸口核心：外圈戒环、铆钉与高光核心。
    g.circle(0, -8, 22).stroke({ width: 1.2, color: accentBright, alpha: 0.35 });
    g.circle(0, -8, 19).fill(isWarden ? 0x0f2a40 : isArbiter ? 0x2e2a10 : 0x5a2414);
    g.circle(0, -8, 19).stroke({ width: 2, color: accent, alpha: 0.7 });
    g.circle(0, -8, 15).fill(accent);
    g.circle(-4, -12, 5).fill({ color: accentBright, alpha: 0.45 });
    for (let index = 0; index < 8; index += 1) {
      const angle = (index * TAU) / 8 + Math.PI / 8;
      g.circle(Math.cos(angle) * 27, -8 + Math.sin(angle) * 22, 2.2).fill({ color: accentBright, alpha: 0.42 });
    }
    const coreGlow = makeGlowSprite(tex.glow, accentBright, 1.6, 0.9);
    coreGlow.position.set(0, -8);
    body.addChild(coreGlow);
    const coreDot = new Graphics();
    coreDot.circle(0, -8, 8).fill(accentBright);
    coreDot.circle(-3, -11, 3).fill(0xfff3cf);
    // 头部与冠饰
    g.roundRect(-23, -86, 46, 38, 11).fill(armorD).stroke({ width: 2.2, color: strokeC, alpha: 0.85 });
    g.poly([-22, -76, -42, -100, -30, -64]).fill(armorD).stroke({ width: 1.6, color: strokeC, alpha: 0.7 });
    g.poly([22, -76, 42, -100, 30, -64]).fill(armorD).stroke({ width: 1.6, color: strokeC, alpha: 0.7 });
    g.roundRect(-18, -74, 36, 12, 4).fill(0x0d121b);
    g.poly([-14, -68, -4, -71, -6, -64]).fill(accentBright);
    g.poly([14, -68, 4, -71, 6, -64]).fill(accentBright);
    g.moveTo(-10, -56).lineTo(10, -56).stroke({ width: 2, color: 0x141019, alpha: 0.9 });
    for (let index = -2; index <= 2; index += 1) {
      g.moveTo(index * 4, -59).lineTo(index * 4, -53).stroke({ width: 1.4, color: 0x141019, alpha: 0.9 });
    }
    g.roundRect(-9, -90, 18, 7, 3).fill(armorL);
    if (isWarden) {
      g.poly([-18, -86, -26, -112, -8, -92]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.8 });
      g.poly([18, -86, 26, -112, 8, -92]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.8 });
      g.poly([-5, -90, 0, -120, 5, -90]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.85 });
    }
    if (isArbiter) {
      // 机关裁决者：金色齿轮冠与连线刻纹
      g.poly([-22, -86, -34, -110, -10, -92]).fill(trim).stroke({ width: 1.4, color: accent, alpha: 0.85 });
      g.poly([22, -86, 34, -110, 10, -92]).fill(trim).stroke({ width: 1.4, color: accent, alpha: 0.85 });
      g.poly([-6, -88, 0, -122, 6, -88]).fill(trim).stroke({ width: 1.4, color: accentBright, alpha: 0.9 });
      g.circle(0, -100, 5).fill(0x2e2a10).stroke({ width: 1.6, color: accentBright, alpha: 0.9 });
      g.moveTo(-40, -42).lineTo(-24, -18).lineTo(-36, 8).stroke({ width: 2, color: accent, alpha: 0.65 });
      g.moveTo(40, -42).lineTo(24, -18).lineTo(36, 8).stroke({ width: 2, color: accent, alpha: 0.65 });
    }

    // 双臂（围绕肩部旋转）
    const buildArm = (side: -1 | 1): Container => {
      const arm = new Container();
      arm.position.set(side * 54, -30);
      const ag = new Graphics();
      ag.roundRect(side === -1 ? -12 : -16, 0, 28, 48, 10).fill(armor).stroke({ width: 2, color: strokeC, alpha: 0.8 });
      ag.circle(side * 10, 56, 27).fill(claw).stroke({ width: 2.5, color: strokeC, alpha: 0.85 });
      ag.circle(side * 10, 56, 17).fill(clawInner);
      ag.moveTo(side * 10 - 8, 44).lineTo(side * 10, 52).lineTo(side * 10 + 8, 44).stroke({ width: 2, color: accent, alpha: 0.85 });
      ag.roundRect(side * 10 - 14, 22, 28, 7, 3).fill(trim);
      if (isWarden) {
        ag.poly([side * 10 - 10, 34, side * 10, 52, side * 10 + 10, 34, side * 10, 40]).fill(accentDark);
      }
      arm.addChild(ag);
      return arm;
    };
    const armL = buildArm(-1);
    const armR = buildArm(1);
    body.addChild(g, coreDot, armL, armR);
    view.addChild(aura, shadow, groundRune, body, flash);
    view.scale.set(radiusScale);
    return { view, body, shadow, aura, flash, armL, armR, coreGlow, coreDot };
  }

  // 法系首领：光环、长袍、面具与环绕法器
  const robeDark = mixColor(baseTone, 0x000000, 0.35);
  const robe = mixColor(baseTone, 0xffffff, 0.1);
  const robeL = mixColor(baseTone, accent, 0.35);
  const halo = new Container();
  halo.position.set(0, -26);
  const hg = new Graphics();
  hg.circle(0, 0, 86).stroke({ width: 2.2, color: accent, alpha: 0.4 });
  hg.circle(0, 0, 70).stroke({ width: 1.4, color: secondary, alpha: 0.28 });
  hg.ellipse(0, 0, 104, 31).stroke({ width: 1.6, color: accent, alpha: 0.42 });
  hg.ellipse(0, 0, 70, 96).stroke({ width: 1.2, color: accent, alpha: 0.25 });
  for (let index = 0; index < (isOverlord ? 16 : 12); index += 1) {
    const total = isOverlord ? 16 : 12;
    const angle = (index * TAU) / total;
    const r1 = 86;
    const r2 = isOverlord ? 100 : 96;
    hg.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1)
      .lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2)
      .stroke({ width: 2.4, color: index % 2 === 0 ? accent : secondary, alpha: 0.5 });
  }
  halo.addChild(hg);

  const g = new Graphics();
  // 漂浮双手与袖口高光
  const handTone = isOverlord ? 0xe2d7d0 : isMirage ? 0xd4f1ff : 0xd9d1ef;
  g.ellipse(-66, 8, 12, 8).fill(handTone);
  g.ellipse(66, 8, 12, 8).fill(handTone);
  g.ellipse(-68, 6, 7, 3.4).fill({ color: 0xffffff, alpha: 0.22 });
  g.ellipse(64, 6, 7, 3.4).fill({ color: 0xffffff, alpha: 0.22 });
  g.poly([-76, 2, -88, -8, -75, 12]).fill(robeL);
  g.poly([76, 2, 88, -8, 75, 12]).fill(robeL);
  // 长袍下摆：外层暗袍、内层主袍、右侧受光面、左侧阴影面与褶皱滚边。
  g.poly([-26, -4, 26, -4, 58, 58, 30, 68, 14, 52, 0, 72, -14, 52, -30, 68, -58, 58])
    .fill(robeDark)
    .stroke({ width: 2, color: accent, alpha: 0.65 });
  g.poly([-22, -4, 22, -4, 44, 54, 22, 58, 10, 44, 0, 60, -10, 44, -22, 58, -44, 54]).fill(robe);
  g.poly([0, -4, 22, -4, 44, 54, 22, 58, 10, 44, 0, 60]).fill({ color: robeL, alpha: 0.55 });
  g.poly([-22, -4, -6, -4, -14, 50, -38, 52]).fill({ color: accentDark, alpha: 0.32 });
  g.moveTo(-10, 2).lineTo(-26, 56).stroke({ width: 1.2, color: accentDark, alpha: 0.55 });
  g.moveTo(10, 2).lineTo(26, 56).stroke({ width: 1.2, color: accentDark, alpha: 0.45 });
  g.moveTo(0, 4).lineTo(0, 62).stroke({ width: 1.2, color: accent, alpha: 0.36 });
  g.poly([-24, 52, -10, 40, 0, 56, 10, 40, 24, 52]).stroke({ width: 1, color: secondary, alpha: 0.28 });
  // 下摆符文钉与袍上星点
  for (const [hx, hy] of [[-36, 48], [-16, 58], [18, 48], [36, 46]] as Array<[number, number]>) {
    g.poly([hx, hy - 3, hx + 2.4, hy, hx, hy + 3, hx - 2.4, hy]).fill({ color: secondary, alpha: 0.55 });
  }
  const stars: Array<[number, number, number]> = [
    [-30, 36, 2.2], [32, 28, 2.6], [-12, 46, 1.8], [18, 48, 2], [40, 46, 1.6], [-38, 22, 1.8],
    [-20, 20, 1.4], [26, 40, 1.5], [-44, 40, 1.4],
  ];
  for (const [sx, sy, sr] of stars) g.circle(sx, sy, sr).fill({ color: secondary, alpha: 0.7 });
  // 躯干、肩饰与披肩滚边
  g.poly([-22, -34, 22, -34, 31, 0, 17, 22, -17, 22, -31, 0]).fill(robe).stroke({
    width: 1.4,
    color: accentDark,
    alpha: 0.55,
  });
  g.poly([-22, -34, 0, -34, -6, 16, -17, 22, -31, 0]).fill({ color: robeL, alpha: 0.2 });
  g.poly([-34, -36, -58, -44, -44, -22, -26, -22]).fill(robeL).stroke({ width: 1.5, color: accent, alpha: 0.6 });
  g.poly([34, -36, 58, -44, 44, -22, 26, -22]).fill(robeL).stroke({ width: 1.5, color: accent, alpha: 0.6 });
  g.moveTo(-34, -37).lineTo(-56, -44.5).stroke({ width: 1, color: 0xffffff, alpha: 0.22 });
  g.moveTo(34, -37).lineTo(56, -44.5).stroke({ width: 1, color: 0xffffff, alpha: 0.22 });
  if (isOverlord) {
    g.poly([-58, -44, -76, -68, -42, -50]).fill(robeDark).stroke({ width: 1.5, color: accent, alpha: 0.75 });
    g.poly([58, -44, 76, -68, 42, -50]).fill(robeDark).stroke({ width: 1.5, color: accent, alpha: 0.75 });
  }
  // 披肩领与多层光核：外晕、戒环、高光核心与四向光芒。
  g.poly([-16, -34, 0, -22, 16, -34, 10, -40, -10, -40]).fill(accentDark);
  g.poly([-20, -32, 0, -19, 20, -32, 14, -24, 0, -14, -14, -24]).stroke({ width: 1.2, color: secondary, alpha: 0.4 });
  g.circle(0, -8, 17).fill({ color: accent, alpha: 0.16 });
  g.circle(0, -8, 13).stroke({ width: 1.4, color: secondary, alpha: 0.55 });
  g.circle(0, -8, 8).fill(accent);
  g.circle(0, -8, 4.6).fill(secondary);
  g.circle(-1.6, -9.6, 2).fill({ color: 0xffffff, alpha: 0.78 });
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4 + Math.PI / 4;
    g.moveTo(Math.cos(angle) * 13, -8 + Math.sin(angle) * 13)
      .lineTo(Math.cos(angle) * 17, -8 + Math.sin(angle) * 17)
      .stroke({ width: 1.4, color: accentBright, alpha: 0.65 });
  }
  // 头部面具与王冠
  const maskTone = isOverlord ? 0xf1dfd2 : isMirage ? 0xdff4ff : 0xe9e3ff;
  const eyeTone = isOverlord ? accentDark : isMirage ? 0x123a55 : 0x2a1b5e;
  g.ellipse(0, -52, 15, 19).fill(maskTone);
  g.poly([0, -72, 12, -56, 0, -34, -12, -56]).fill({ color: isOverlord ? 0xd0948e : isMirage ? 0x8fc9e8 : 0xcfc4f5, alpha: 0.55 });
  g.poly([-11, -55, -4, -58, -7, -51]).fill(eyeTone);
  g.poly([11, -55, 4, -58, 7, -51]).fill(eyeTone);
  g.poly([-3, -52, 0, -57, 3, -52, 0, -47]).fill(secondary);
  g.ellipse(0, -52, 15, 19).stroke({ width: 1.2, color: secondary, alpha: 0.35 });
  g.poly([-18, -64, 18, -64, 13, -74, -13, -74]).fill(robeDark);
  g.moveTo(-15, -70).lineTo(15, -70).stroke({ width: 1, color: secondary, alpha: 0.3 });
  g.circle(-9, -62, 3).fill(accent);
  g.circle(0, -64, 3.6).fill(secondary);
  g.circle(9, -62, 3).fill(accent);
  if (isOverlord) {
    g.poly([-15, -70, -26, -96, -7, -76]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.7 });
    g.poly([15, -70, 26, -96, 7, -76]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.7 });
    g.poly([-8, -74, -12, -108, -2, -80]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.75 });
    g.poly([8, -74, 12, -108, 2, -80]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.75 });
    g.poly([-5, -78, 0, -122, 5, -78]).fill(accentDark).stroke({ width: 1.5, color: accentBright, alpha: 0.9 });
  } else {
    g.poly([-10, -74, -22, -98, -4, -78]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.65 });
    g.poly([10, -74, 22, -98, 4, -78]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.65 });
    g.poly([-5, -78, 0, -112, 5, -78]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.7 });
    if (isMirage) {
      // 千面幻后：三面镜棱冠饰
      g.poly([-16, -74, -32, -92, -6, -80]).fill(accentDark).stroke({ width: 1.4, color: secondary, alpha: 0.75 });
      g.poly([16, -74, 32, -92, 6, -80]).fill(accentDark).stroke({ width: 1.4, color: secondary, alpha: 0.75 });
      g.ellipse(0, -52, 15, 19).stroke({ width: 1.4, color: secondary, alpha: 0.65 });
    }
  }
  g.circle(0, isOverlord ? -114 : -106, 4).fill(secondary);
  // 各法系首领的专属冠饰、面具、法杖与悬浮物。
  if (kind === 'matriarch') {
    // 虚空主母：蛛肢冠、额间第三眼与袍摆蛛网纹。
    for (const side of [-1, 1] as const) {
      const legs: Array<[number, number, number, number, number, number]> = [
        [side * 14, -72, side * 30, -84, side * 40, -104],
        [side * 15, -68, side * 36, -74, side * 50, -88],
      ];
      for (const [x1, y1, x2, y2, x3, y3] of legs) {
        g.moveTo(x1, y1).lineTo(x2, y2).lineTo(x3, y3).stroke({ width: 4.2, color: accentDark, cap: 'round', join: 'round' });
        g.moveTo(x1, y1).lineTo(x2, y2).lineTo(x3, y3).stroke({
          width: 1.6,
          color: accent,
          alpha: 0.85,
          cap: 'round',
          join: 'round',
        });
        g.circle(x2, y2, 3).fill(accentDark).stroke({ width: 1.2, color: accentBright, alpha: 0.8 });
        g.circle(x3, y3, 2.2).fill(accentBright);
      }
    }
    g.arc(0, -74, 30, Math.PI * 1.12, Math.PI * 1.88).stroke({ width: 1, color: secondary, alpha: 0.42 });
    g.arc(0, -74, 42, Math.PI * 1.16, Math.PI * 1.84).stroke({ width: 1, color: secondary, alpha: 0.28 });
    for (const angle of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
      g.moveTo(0, -74).lineTo(Math.cos(angle) * 42, -74 + Math.sin(angle) * 42).stroke({
        width: 0.9,
        color: secondary,
        alpha: 0.32,
      });
    }
    g.poly([0, -64, 4.4, -58, 0, -52, -4.4, -58]).fill(accentDark).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
    g.moveTo(0, -63).lineTo(0, -53).stroke({ width: 1.6, color: accentBright, alpha: 0.9 });
    g.poly([-10, -42, -18, -32, -6, -36]).fill(accentDark).stroke({ width: 1, color: accent, alpha: 0.8 });
    g.poly([10, -42, 18, -32, 6, -36]).fill(accentDark).stroke({ width: 1, color: accent, alpha: 0.8 });
    g.poly([-40, 30, -26, 36, -12, 30, 0, 38, 12, 30, 26, 36, 40, 30]).stroke({ width: 1.1, color: secondary, alpha: 0.4 });
    g.poly([-32, 42, -20, 47, -10, 42, 0, 48, 10, 42, 20, 47, 32, 42]).stroke({ width: 1.1, color: secondary, alpha: 0.32 });
  } else if (kind === 'eliteking') {
    // 精英之王：五峰重冠、三枚词缀宝石、冰晶肩刺与胸前精英徽章。
    g.poly([-20, -72, -34, -104, -12, -79]).fill(accentDark).stroke({ width: 1.5, color: accent, alpha: 0.8 });
    g.poly([20, -72, 34, -104, 12, -79]).fill(accentDark).stroke({ width: 1.5, color: accent, alpha: 0.8 });
    g.poly([-12, -74, -20, -112, -4, -80]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
    g.poly([12, -74, 20, -112, 4, -80]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
    g.roundRect(-20, -78, 40, 7, 3).fill(accentDark).stroke({ width: 1.3, color: accentBright, alpha: 0.8 });
    g.circle(-12, -74.5, 2.4).fill(0xff6b6b);
    g.circle(0, -74.5, 2.6).fill(0x8fdcff);
    g.circle(12, -74.5, 2.4).fill(0xc58bff);
    g.poly([-36, -44, -52, -66, -30, -50]).fill(0x9fe8ff).stroke({ width: 1.4, color: secondary, alpha: 0.8 });
    g.poly([36, -44, 52, -66, 30, -50]).fill(0x9fe8ff).stroke({ width: 1.4, color: secondary, alpha: 0.8 });
    g.poly([-36, -44, -52, -66, -42, -52]).fill({ color: 0xffffff, alpha: 0.25 });
    g.poly([36, -44, 52, -66, 42, -52]).fill({ color: 0xffffff, alpha: 0.25 });
    g.poly([0, 0, 7, 7, 0, 14, -7, 7]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.85 });
    g.poly([0, 3.4, 3.8, 7, 0, 10.6, -3.8, 7]).fill(accent);
  } else if (kind === 'houndmaster') {
    // 猎场主：宽檐猎帽、下垂猎犬耳、毛皮肩披、号角与皮鞭。
    g.poly([-22, -70, -34, -56, -22, -54, -12, -66]).fill(0x5a402a).stroke({ width: 1.2, color: accent, alpha: 0.6 });
    g.poly([22, -70, 34, -56, 22, -54, 12, -66]).fill(0x5a402a).stroke({ width: 1.2, color: accent, alpha: 0.6 });
    g.ellipse(0, -70, 27, 7.4).fill(0x3a2c1c).stroke({ width: 1.4, color: accent, alpha: 0.75 });
    g.roundRect(-13, -89, 26, 21, 5).fill(0x4a3722).stroke({ width: 1.5, color: accent, alpha: 0.75 });
    g.roundRect(-13, -73, 26, 4.4, 2).fill(accent);
    g.poly([9, -86, 28, -108, 22, -84]).fill(accentBright).stroke({ width: 1, color: accent, alpha: 0.8 });
    g.moveTo(9, -86).lineTo(24, -100).stroke({ width: 1, color: 0x8a6a3a, alpha: 0.7 });
    g.poly([-56, -42, -66, -54, -49, -47]).fill(accentBright).stroke({ width: 1, color: accent, alpha: 0.7 });
    g.poly([56, -42, 66, -54, 49, -47]).fill(accentBright).stroke({ width: 1, color: accent, alpha: 0.7 });
    g.poly([54, -36, 72, -46, 80, -36, 70, -24, 60, -28]).fill(0xc9a45f).stroke({ width: 1.3, color: 0x6b4a2b, alpha: 0.9 });
    g.ellipse(76, -36, 4, 6).fill(0x2a1a10).stroke({ width: 1, color: accentBright, alpha: 0.85 });
    g.moveTo(54, -36).lineTo(46, -32).stroke({ width: 3.2, color: 0x8a6a3a, cap: 'round' });
    g.arc(-68, 26, 15, Math.PI * 0.05, Math.PI * 1.05).stroke({ width: 2, color: 0x8a6a3a, alpha: 0.8 });
    g.moveTo(-68, 41).lineTo(-80, 46).stroke({ width: 2.4, color: 0x6b4a2b, alpha: 0.85, cap: 'round' });
  } else if (kind === 'dealerking') {
    // 庄家：高礼帽、无面瓷面具、悬浮纸牌与筹码。
    g.ellipse(0, -70, 25, 6.4).fill(0x0e2a22).stroke({ width: 1.4, color: accent, alpha: 0.8 });
    g.roundRect(-13, -97, 26, 28, 4).fill(0x123328).stroke({ width: 1.6, color: accent, alpha: 0.85 });
    g.roundRect(-13, -78, 26, 5, 2).fill(accent);
    g.poly([0, -77, 3.2, -75.5, 0, -74, -3.2, -75.5]).fill(accentBright);
    g.moveTo(-9, -94).lineTo(-8.4, -81).stroke({ width: 1.3, color: 0xffffff, alpha: 0.22 });
    g.ellipse(0, -52, 15.6, 19.6).fill(0xe9e0d0).stroke({ width: 1.5, color: accent, alpha: 0.8 });
    g.ellipse(-5, -58, 6, 8).fill({ color: 0xffffff, alpha: 0.25 });
    g.ellipse(-6, -56, 3.2, 2).fill({ color: 0x1a1410, alpha: 0.75 });
    g.ellipse(6, -56, 3.2, 2).fill({ color: 0x1a1410, alpha: 0.75 });
    g.poly([0, -68, 3.6, -62, 0, -56, -3.6, -62]).fill(accent);
    g.poly([0, -65.4, 1.6, -62, 0, -58.6, -1.6, -62]).fill(accentBright);
    g.moveTo(-5, -42).lineTo(5, -42).stroke({ width: 1.4, color: 0x3a2a20, alpha: 0.7 });
    const handCards: Array<[number, number, number]> = [[-78, -18, -0.22], [-66, -24, 0.04], [-54, -20, 0.28]];
    for (const [cardX, cardY, tilt] of handCards) {
      g.poly([
        cardX - 7, cardY - 10 + tilt * 8, cardX + 7, cardY - 10 - tilt * 8,
        cardX + 8, cardY + 10 - tilt * 8, cardX - 6, cardY + 10 + tilt * 8,
      ]).fill(0xf2ead8).stroke({ width: 1, color: accent, alpha: 0.85 });
      g.poly([cardX, cardY - 3, cardX + 2.4, cardY, cardX, cardY + 3, cardX - 2.4, cardY]).fill(accent);
    }
    for (let stack = 0; stack < 3; stack += 1) {
      g.ellipse(64, 4 - stack * 4, 8, 3.4).fill(stack === 2 ? COLORS.goldBright : COLORS.gold).stroke({
        width: 1,
        color: 0x6b4a1a,
        alpha: 0.7,
      });
    }
  } else if (kind === 'archivist') {
    // 典藏长：悬浮打开的典籍、圆框眼镜、羽毛笔与墨滴。
    g.poly([-62, -98, -23, -88, -25, -62, -64, -70]).fill(0x2a1b4a).stroke({ width: 1.4, color: accent, alpha: 0.8 });
    g.poly([-58, -94, -42, -89, -43, -67, -60, -72]).fill(0xe9dfc8);
    g.poly([-42, -89, -27, -94, -29, -73, -43, -67]).fill(0xf5ecd8);
    g.moveTo(-42, -89).lineTo(-43, -67).stroke({ width: 1.4, color: 0x6b5a3a, alpha: 0.85 });
    for (let line = 0; line < 3; line += 1) {
      g.moveTo(-55, -88 + line * 5.4).lineTo(-46, -86 + line * 5.4).stroke({ width: 1, color: 0x6b5a3a, alpha: 0.55 });
      g.moveTo(-38, -87 + line * 5.4).lineTo(-31, -89 + line * 5.4).stroke({ width: 1, color: 0x6b5a3a, alpha: 0.55 });
    }
    g.poly([-42, -83, -37, -78, -42, -73, -47, -78]).fill({ color: accent, alpha: 0.85 });
    g.circle(-42, -78, 2.2).fill(secondary);
    g.circle(-7, -56, 5.6).stroke({ width: 1.4, color: accentBright, alpha: 0.85 });
    g.circle(7, -56, 5.6).stroke({ width: 1.4, color: accentBright, alpha: 0.85 });
    g.moveTo(-1.4, -56).lineTo(1.4, -56).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
    g.poly([56, -30, 74, -58, 80, -50, 64, -24]).fill(secondary).stroke({ width: 1.2, color: accent, alpha: 0.8 });
    g.moveTo(60, -26).lineTo(78, -54).stroke({ width: 1, color: 0xffffff, alpha: 0.45 });
    g.moveTo(56, -30).lineTo(52, -18).stroke({ width: 2.2, color: 0x8a6a3a, cap: 'round' });
    g.circle(-68, -52, 4).fill({ color: accent, alpha: 0.75 });
    g.circle(-70, -54, 1.4).fill({ color: 0xffffff, alpha: 0.5 });
  } else if (kind === 'bellkeeper') {
    // 钟楼夫人：头顶巨钟、胸前钟面刻盘与两侧钟摆。
    g.circle(0, -117, 4).stroke({ width: 2, color: accent, alpha: 0.8 });
    g.ellipse(0, -100, 17, 15).fill(0x2f3d58).stroke({ width: 1.8, color: accentBright, alpha: 0.85 });
    g.poly([-18, -95, 18, -95, 27, -80, -27, -80]).fill(0x3b4c6c).stroke({ width: 1.8, color: accent, alpha: 0.85 });
    g.moveTo(-25, -81).lineTo(25, -81).stroke({ width: 1.6, color: accentBright, alpha: 0.75 });
    g.arc(0, -100, 10, Math.PI * 1.05, Math.PI * 1.55).stroke({ width: 1.6, color: 0xffffff, alpha: 0.32 });
    g.circle(0, -77, 3.8).fill(accentBright);
    g.circle(0, -8, 13.5).fill({ color: 0x0d1826, alpha: 0.7 });
    g.circle(0, -8, 12.8).stroke({ width: 1.6, color: accentBright, alpha: 0.8 });
    for (let index = 0; index < 12; index += 1) {
      const angle = (index * TAU) / 12;
      const inner = index % 3 === 0 ? 8.6 : 10.2;
      g.moveTo(Math.cos(angle) * inner, -8 + Math.sin(angle) * inner)
        .lineTo(Math.cos(angle) * 11.6, -8 + Math.sin(angle) * 11.6)
        .stroke({ width: index % 3 === 0 ? 1.4 : 0.9, color: secondary, alpha: 0.75 });
    }
    g.moveTo(0, -8).lineTo(0, -16.6).stroke({ width: 1.6, color: accentBright, alpha: 0.95, cap: 'round' });
    g.moveTo(0, -8).lineTo(6, -4).stroke({ width: 1.4, color: secondary, alpha: 0.9, cap: 'round' });
    g.circle(0, -8, 1.8).fill(accentBright);
    g.moveTo(-74, -2).lineTo(-74, 10).stroke({ width: 1.4, color: accent, alpha: 0.6 });
    g.circle(-74, 12, 4).fill(accentDark).stroke({ width: 1.2, color: accentBright, alpha: 0.8 });
    g.moveTo(74, -2).lineTo(74, 10).stroke({ width: 1.4, color: accent, alpha: 0.6 });
    g.circle(74, 12, 4).fill(accentDark).stroke({ width: 1.2, color: accentBright, alpha: 0.8 });
  } else if (kind === 'spirelord') {
    // 尖塔之主：层叠塔尖王冠、悬浮尖塔碑与塔身裂纹。
    g.roundRect(-20, -80, 40, 8, 3).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.85 });
    g.poly([-22, -72, -32, -92, -16, -78]).fill(accentDark).stroke({ width: 1.3, color: accent, alpha: 0.7 });
    g.poly([22, -72, 32, -92, 16, -78]).fill(accentDark).stroke({ width: 1.3, color: accent, alpha: 0.7 });
    g.poly([-14, -76, -20, -106, -7, -82]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
    g.poly([14, -76, 20, -106, 7, -82]).fill(accentDark).stroke({ width: 1.4, color: accentBright, alpha: 0.75 });
    g.poly([-7, -80, 0, -130, 7, -80]).fill(accentDark).stroke({ width: 1.8, color: accentBright, alpha: 0.95 });
    g.moveTo(0, -122).lineTo(0, -86).stroke({ width: 1.2, color: secondary, alpha: 0.75 });
    g.circle(0, -130, 3.4).fill(accentBright);
    g.poly([-60, -72, -47, -72, -51, -26, -56, -26]).fill(accentDark).stroke({ width: 1.4, color: accent, alpha: 0.85 });
    g.moveTo(-53.5, -66).lineTo(-53.5, -32).stroke({ width: 1.2, color: accentBright, alpha: 0.75 });
    g.poly([-53.5, -80, -49, -72, -53.5, -64, -58, -72]).fill(secondary);
    g.circle(-53.5, -72, 7).stroke({ width: 1, color: accent, alpha: 0.45 });
    g.circle(66, -24, 5).fill(accent).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
    g.circle(66, -24, 9).stroke({ width: 1, color: accent, alpha: 0.45 });
    g.moveTo(-20, 4).lineTo(-14, 18).lineTo(-18, 34).lineTo(-10, 50).stroke({ width: 1.6, color: accent, alpha: 0.7 });
    g.moveTo(16, 8).lineTo(24, 24).lineTo(18, 44).stroke({ width: 1.6, color: accentBright, alpha: 0.6 });
  } else if (kind === 'ramking') {
    // 破城之王：双弯盘角、重铁盾、攻城锤与铁甲肩铠。
    for (const side of [-1, 1] as const) {
      g.poly([
        side * 12, -72, side * 26, -82, side * 40, -76, side * 47, -58, side * 43, -42, side * 35, -48,
        side * 33, -62, side * 24, -68,
      ]).fill(0xc9a45f).stroke({ width: 1.5, color: 0x6b4a2b, alpha: 0.9 });
      g.poly([
        side * 17, -72, side * 27, -79, side * 37, -73, side * 42, -60, side * 39, -50, side * 37, -62,
        side * 30, -72,
      ]).fill({ color: 0xffe9bd, alpha: 0.35 });
      for (let ridge = 0; ridge < 3; ridge += 1) {
        g.moveTo(side * (24 + ridge * 6), -80 + ridge * 5)
          .lineTo(side * (28 + ridge * 5), -70 + ridge * 5)
          .stroke({ width: 1.2, color: 0x6b4a2b, alpha: 0.65 });
      }
    }
    g.roundRect(-20, -76, 40, 9, 3).fill(0x4a4f5c).stroke({ width: 1.5, color: accent, alpha: 0.9 });
    g.moveTo(-16, -73.5).lineTo(16, -73.5).stroke({ width: 1.2, color: accentBright, alpha: 0.55 });
    for (const rx of [-12, 0, 12]) g.circle(rx, -71.5, 1.8).fill(accentBright);
    g.poly([-88, -2, -70, -12, -60, 4, -66, 24, -86, 20, -92, 8]).fill(0x3a3a44).stroke({ width: 1.8, color: accentBright, alpha: 0.85 });
    g.poly([-82, 0, -70, -8, -64, 4, -68, 18, -82, 16]).fill({ color: 0x5a5f70, alpha: 0.6 });
    g.poly([-76, 2, -70, 8, -76, 14, -82, 8]).fill(accent);
    for (const [rvx, rvy] of [[-86, -1], [-61, 5], [-66, 21], [-85, 17]] as Array<[number, number]>) {
      g.circle(rvx, rvy, 1.5).fill(accentBright);
    }
    g.moveTo(62, 18).lineTo(84, -18).stroke({ width: 5.4, color: 0x5a3d22, cap: 'round' });
    g.moveTo(62, 18).lineTo(84, -18).stroke({ width: 1.6, color: 0xc9a45f, alpha: 0.75, cap: 'round' });
    g.poly([70, -40, 96, -46, 100, -24, 74, -18]).fill(0x4a4f5c).stroke({ width: 1.8, color: accentBright, alpha: 0.9 });
    g.poly([76, -38, 92, -42, 94, -30, 78, -26]).fill({ color: 0x6b7186, alpha: 0.55 });
    g.moveTo(80, -43).lineTo(84, -20).stroke({ width: 2, color: 0xc9a45f, alpha: 0.85 });
    g.moveTo(88, -44).lineTo(92, -21).stroke({ width: 2, color: 0xc9a45f, alpha: 0.85 });
    g.poly([82, -42, 86, -52, 90, -43]).fill(0xc9a45f);
    g.poly([83, -26, 87, -16, 91, -27]).fill(0xc9a45f);
    g.poly([85, -34, 88, -30, 85, -26, 82, -30]).fill(accent);
    g.roundRect(-24, 4, 48, 7, 2.5).fill(0x2a1a12).stroke({ width: 1.2, color: accent, alpha: 0.75 });
    g.roundRect(-5, 2.5, 10, 10, 2).fill(0x8a6a34).stroke({ width: 1.2, color: accentBright, alpha: 0.85 });
  } else if (isMirage) {
    // 千面幻后：两侧悬浮镜片与肩部棱镜。
    for (const side of [-1, 1] as const) {
      g.poly([side * 58, -46, side * 72, -58, side * 66, -34, side * 52, -30]).fill({ color: secondary, alpha: 0.22 })
        .stroke({ width: 1.4, color: secondary, alpha: 0.8 });
      g.poly([side * 60, -44, side * 68, -52, side * 64, -37]).fill({ color: 0xffffff, alpha: 0.3 });
    }
  } else if (isOverlord) {
    // 深渊君王：胸前王纹与肩部余烬裂隙。
    g.poly([-10, 12, 0, 4, 10, 12, 0, 22]).stroke({ width: 1.3, color: secondary, alpha: 0.5 });
    g.moveTo(-50, -38).lineTo(-40, -28).lineTo(-46, -18).stroke({ width: 1.8, color: accent, alpha: 0.7 });
    g.moveTo(50, -38).lineTo(40, -28).lineTo(46, -18).stroke({ width: 1.8, color: accent, alpha: 0.7 });
  }
  // 胸口光核的柔光扩散层，位于光环之上、长袍之下。
  const coreBloom = makeGlowSprite(tex.glow, accent, 1.7, 0.42);
  coreBloom.position.set(0, -8);
  body.addChild(halo, coreBloom, g);

  const orbit = new Container();
  orbit.position.set(0, -8);
  const shardCount = isOverlord ? 4 : isMirage ? 5 : 3;
  for (let index = 0; index < shardCount; index += 1) {
    const angle = (index * TAU) / shardCount;
    const shard = new Container();
    shard.position.set(Math.cos(angle) * 92, Math.sin(angle) * 30);
    const sg = new Graphics();
    sg.poly([0, -10, 7, 0, 0, 10, -7, 0]).fill(robeDark).stroke({ width: 1.8, color: accent, alpha: 0.95 });
    sg.poly([0, -5, 3, 0, 0, 5, -3, 0]).fill(secondary);
    const sgGlow = makeGlowSprite(tex.glow, accent, 0.65, 0.7);
    shard.addChild(sgGlow, sg);
    orbit.addChild(shard);
  }

  view.addChild(aura, shadow, groundRune, body, orbit, flash);
  view.scale.set(radiusScale);
  return { view, body, shadow, aura, flash, halo, orbit };
}

export interface LootVisual {
  view: Container;
  glow: Sprite;
  seal: Container;
  beam: Graphics;
}

// 构建带稀有度光柱与菱形印章的地面掉落物外观：地面符环底座、分层光柱与中心印章光晕。
export function buildLootVisual(rarity: number, slot: SlotId, tex: GlowTextures, config: GameConfig): LootVisual {
  const view = new Container();
  const rarityList = config.loot.rarities;
  const info = rarityList[Math.max(0, Math.min(rarityList.length - 1, rarity))];
  // 地面符环与底座光：两层椭圆环、八向刻度、菱形环与四枚菱形节点。
  const ground = new Graphics();
  ground.ellipse(0, 2, 32, 11).fill({ color: info.glow, alpha: 0.16 });
  ground.ellipse(0, 2, 32, 11).stroke({ width: 1.6, color: info.color, alpha: 0.5 });
  ground.ellipse(0, 2, 23, 8).stroke({ width: 1, color: info.color, alpha: 0.34 });
  ground.poly([0, -6, 26, 2, 0, 10, -26, 2]).stroke({ width: 1, color: info.color, alpha: 0.28 });
  for (let index = 0; index < 8; index += 1) {
    const angle = (index * TAU) / 8;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    ground.moveTo(nx * 32, 2 + ny * 11).lineTo(nx * 37, 2 + ny * 13).stroke({
      width: 1.4,
      color: index % 2 === 0 ? info.color : COLORS.white,
      alpha: index % 2 === 0 ? 0.48 : 0.24,
    });
    if (index % 2 === 0) {
      const px = nx * 35;
      const py = 2 + ny * 12;
      ground.poly([px, py - 2.6, px + 2.6, py, px, py + 2.6, px - 2.6, py]).fill({ color: info.color, alpha: 0.6 });
    }
  }
  const baseGlow = makeGlowSprite(tex.glow, info.glow, 0.9, 0.36);
  baseGlow.position.set(0, -2);
  // 光柱：外层柔光、层叠主柱、核心亮线与两侧光轨。
  const beam = new Graphics();
  const layers: Array<[number, number, number]> = [
    [44, 150, 0.045],
    [34, 136, 0.08],
    [24, 124, 0.12],
    [15, 112, 0.18],
    [7, 104, 0.34],
  ];
  for (const [halfWidth, height, alpha] of layers) {
    beam.poly([-halfWidth, 0, halfWidth, 0, halfWidth * 0.72, -height, -halfWidth * 0.72, -height]).fill({
      color: info.color,
      alpha,
    });
  }
  beam.poly([-2.4, 0, 2.4, 0, 1.4, -110, -1.4, -110]).fill({ color: 0xffffff, alpha: 0.26 });
  for (const side of [-1, 1] as const) {
    beam.moveTo(side * 24, -2).lineTo(side * 17, -118).stroke({ width: 1.2, color: info.color, alpha: 0.22 });
    beam.moveTo(side * 34, -2).lineTo(side * 25, -134).stroke({ width: 1, color: info.color, alpha: 0.12 });
  }
  // 光柱顶端的菱形光冠与内部上升光点。
  beam.poly([0, -152, 6, -140, 0, -128, -6, -140]).fill({ color: info.color, alpha: 0.2 });
  beam.poly([0, -147, 2.4, -140, 0, -133, -2.4, -140]).fill({ color: 0xffffff, alpha: 0.35 });
  beam.circle(-6, -72, 1.6).fill({ color: 0xffffff, alpha: 0.34 });
  beam.circle(5, -98, 1.3).fill({ color: info.color, alpha: 0.55 });
  beam.circle(3, -52, 1.1).fill({ color: 0xffffff, alpha: 0.28 });
  beam.blendMode = 'add';
  const glow = makeGlowSprite(tex.glow, info.glow, 1.1, 0.8);
  glow.position.set(0, -24);
  const seal = makeGlyphSeal(config.loot.slots[slot].glyph, info.color, 36);
  seal.position.set(0, -26);
  view.addChild(ground, baseGlow, beam, glow, seal);
  return { view, glow, seal, beam };
}

// 构建金币掉落物的发光菱形外观。
export function buildGoldVisual(tex: GlowTextures): Container {
  const view = new Container();
  const glow = makeGlowSprite(tex.glow, COLORS.gold, 0.55, 0.55);
  const g = new Graphics();
  g.poly([0, -8, 6, -2, 6, 3, 0, 9, -6, 3, -6, -2]).fill(COLORS.gold);
  g.poly([0, -8, 6, -2, 6, 3, 0, 9]).fill(0xffe2a1);
  g.poly([0, -8, 6, -2, 6, 3, 0, 9, -6, 3, -6, -2]).stroke({ width: 1, color: 0xfff1cf, alpha: 0.8 });
  view.addChild(glow, g);
  return view;
}

// 构建回复生命余烬的发光十字外观。
export function buildHealthVisual(tex: GlowTextures): Container {
  const view = new Container();
  const glow = makeGlowSprite(tex.glow, COLORS.crimson, 0.75, 0.7);
  const g = new Graphics();
  g.circle(0, 0, 8).fill(0xd93c35);
  g.circle(-2, -2, 3).fill({ color: 0xff9a8f, alpha: 0.85 });
  g.roundRect(-2, -6, 4, 12, 1).fill(0xfff1e6);
  g.roundRect(-6, -2, 12, 4, 1).fill(0xfff1e6);
  view.addChild(glow, g);
  return view;
}

// 在传送门图形上绘制收缩法阵，用于怪物登场预警。
export function drawPortal(g: Graphics, radius: number, color: number, progress: number): void {
  g.clear();
  const r = radius * (1.2 - progress * 0.2);
  g.circle(0, 0, r).fill({ color, alpha: 0.1 + progress * 0.14 });
  g.circle(0, 0, r).stroke({ width: 2, color, alpha: 0.45 + progress * 0.4 });
  g.circle(0, 0, r * (0.72 - progress * 0.45)).stroke({ width: 1.6, color, alpha: 0.7 });
  g.poly([0, -r * 0.55, r * 0.55, 0, 0, r * 0.55, -r * 0.55, 0]).stroke({ width: 1.4, color, alpha: 0.55 });
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4 + progress * 1.5;
    g.moveTo(Math.cos(angle) * r * 0.8, Math.sin(angle) * r * 0.8)
      .lineTo(Math.cos(angle) * r * 1.08, Math.sin(angle) * r * 1.08)
      .stroke({ width: 2, color, alpha: 0.65 });
  }
}
