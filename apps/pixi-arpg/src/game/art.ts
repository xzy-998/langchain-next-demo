import { Container, Graphics, Sprite, Texture } from 'pixi.js';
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
  g.rect(FIELD.left, FIELD.top, fw, fh).fill(0x0b101d);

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
      g.poly([
        left + cut, top, right - cut, top, right, top + cut, right, bottom - cut,
        right - cut, bottom, left + cut, bottom, left, bottom - cut, left, top + cut,
      ])
        .fill({ color: tileColors[(row * 3 + col) % tileColors.length], alpha: 0.86 })
        .stroke({ width: 1, color: 0x2c3d5f, alpha: 0.32 });
    }
  }

  const cx = (FIELD.left + FIELD.right) / 2;
  const cy = (FIELD.top + FIELD.bottom) / 2 + 4;

  // 地面裂纹与余烬光脉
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
      g.moveTo(cx + x1, cy + y1).lineTo(cx + x2, cy + y2).stroke({
        width: index === 0 ? 2.2 : 1.4,
        color: COLORS.ember,
        alpha: 0.16,
      });
    }
  }

  // 中央法阵：多层圆环、星形几何与符文
  g.circle(cx, cy, 264).stroke({ width: 2, color: COLORS.gold, alpha: 0.16 });
  g.circle(cx, cy, 244).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
  g.circle(cx, cy, 196).stroke({ width: 1, color: COLORS.teal, alpha: 0.12 });
  g.circle(cx, cy, 124).stroke({ width: 1.5, color: COLORS.gold, alpha: 0.16 });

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
  g.poly(diamond(196)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.17 });
  g.poly(diamond(196, Math.PI / 4)).stroke({ width: 1, color: COLORS.teal, alpha: 0.11 });
  g.poly(hexagon(150, Math.PI / 6)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.17 });
  g.poly(hexagon(124, Math.PI / 6)).stroke({ width: 1, color: COLORS.teal, alpha: 0.14 });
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
  g.circle(cx, cy, 64).stroke({ width: 1.2, color: COLORS.ember, alpha: 0.2 });
  g.poly(diamond(56, 0)).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.2 });

  // 边界框线
  g.poly([
    FIELD.left + 18, FIELD.top, FIELD.right - 18, FIELD.top, FIELD.right, FIELD.top + 18,
    FIELD.right, FIELD.bottom - 18, FIELD.right - 18, FIELD.bottom, FIELD.left + 18, FIELD.bottom,
    FIELD.left, FIELD.bottom - 18, FIELD.left, FIELD.top + 18,
  ]).stroke({ width: 2, color: COLORS.gold, alpha: 0.26 });
  g.poly([
    FIELD.left + 24, FIELD.top + 6, FIELD.right - 24, FIELD.top + 6, FIELD.right - 6, FIELD.top + 24,
    FIELD.right - 6, FIELD.bottom - 24, FIELD.right - 24, FIELD.bottom - 6, FIELD.left + 24, FIELD.bottom - 6,
    FIELD.left + 6, FIELD.bottom - 24, FIELD.left + 6, FIELD.top + 24,
  ]).stroke({ width: 1, color: COLORS.teal, alpha: 0.12 });

  root.addChild(g);

  const centerGlow = makeGlowSprite(tex.glow, COLORS.ember, 7.5, 0.08);
  centerGlow.position.set(cx, cy);
  root.addChild(centerGlow);

  // 缓慢旋转的符文弧线层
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
    const rx = Math.cos(angle + 0.17) * 258;
    const ry = Math.sin(angle + 0.17) * 258;
    sg.poly([rx, ry - 6, rx + 5, ry, rx, ry + 6, rx - 5, ry]).fill({ color: COLORS.gold, alpha: 0.26 });
  }
  sigil.addChild(sg);
  sigil.position.set(cx, cy);
  root.addChild(sigil);

  // 四角火盆：底座、铜盆与跳动火光
  const braziers = [
    { x: 36, y: 292 },
    { x: 36, y: 574 },
    { x: W - 36, y: 292 },
    { x: W - 36, y: 574 },
  ];
  const bg = new Graphics();
  for (const brazier of braziers) {
    const { x, y } = brazier;
    bg.roundRect(x - 13, y - 18, 26, 48, 4).fill(0x131a2b).stroke({ width: 1.2, color: 0x3a4864, alpha: 0.7 });
    bg.roundRect(x - 19, y - 25, 38, 11, 3).fill(0x2a344e).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.45 });
    bg.roundRect(x - 6, y - 14, 12, 20, 3).fill({ color: COLORS.gold, alpha: 0.12 });
    const halo = makeGlowSprite(tex.glow, COLORS.ember, 2.4, 0.42);
    halo.position.set(x, y - 42);
    root.addChild(halo);
  }
  root.addChild(bg);

  for (const brazier of braziers) {
    const flame = new Graphics();
    const { x, y } = brazier;
    flame.poly([x - 10, y - 25, x - 6, y - 42, x - 1, y - 34, x + 2, y - 54, x + 7, y - 36, x + 11, y - 25]).fill(COLORS.ember);
    flame.poly([x - 5, y - 25, x - 2, y - 36, x + 1, y - 30, x + 3, y - 44, x + 6, y - 25]).fill(COLORS.emberHot);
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

  const body = new Container();
  const cape = new Graphics();
  cape.poly([-15, -10, 15, -10, 26, 27, 11, 22, 0, 31, -11, 22, -26, 27]).fill(palette.cape);
  cape.poly([-15, -10, 15, -10, 26, 27, 11, 22, 0, 31, -11, 22, -26, 27]).stroke({
    width: 1.5,
    color: palette.capeStroke,
    alpha: 0.5,
  });

  const g = new Graphics();
  g.roundRect(-11, 8, 9, 14, 3).fill(0x1b2338);
  g.roundRect(2, 8, 9, 14, 3).fill(0x1b2338);
  g.roundRect(-12, 19, 11, 5, 2).fill(0x0d1220);
  g.roundRect(1, 19, 11, 5, 2).fill(0x0d1220);
  g.poly([-16, -12, 16, -12, 19, 10, 12, 20, -12, 20, -19, 10]).fill(0x273553);
  g.poly([-12, -10, 12, -10, 14, 5, 0, 12, -14, 5]).fill(0x42597f);
  g.poly([0, -10, 12, -10, 14, 5, 0, 12]).fill({ color: 0x5a73a3, alpha: 0.55 });
  g.moveTo(-17, 11).lineTo(17, 11).stroke({ width: 3, color: 0xb58b4c, alpha: 0.95 });
  g.circle(0, 11, 3.2).fill(COLORS.gold);
  g.circle(-18, -10, 9).fill(0x33476b);
  g.circle(-18, -10, 9).stroke({ width: 1.5, color: 0xc9a45f, alpha: 0.72 });
  g.circle(18, -10, 9).fill(0x33476b);
  g.circle(18, -10, 9).stroke({ width: 1.5, color: 0xc9a45f, alpha: 0.72 });
  g.poly([-27, -13, -24, -23, -17, -16]).fill(0xc9a45f);
  g.poly([27, -13, 24, -23, 17, -16]).fill(0xc9a45f);
  g.poly([-11, -14, 0, -8, 11, -14, 8, -19, -8, -19]).fill(0xc9a45f);
  g.circle(0, 2, 4).fill({ color: palette.accentBright, alpha: 0.85 });

  const head = new Container();
  const hg = new Graphics();
  hg.circle(0, -27, 13).fill(0x2b395a);
  hg.circle(0, -29, 13).stroke({ width: 1.5, color: 0x6f86b3, alpha: 0.7 });
  hg.roundRect(-9, -31, 18, 11, 4).fill(0x0a0e19);
  hg.circle(-4.5, -26.5, 2).fill(palette.eye);
  hg.circle(4.5, -26.5, 2).fill(palette.eye);
  hg.poly([-4, -38, 0, -51, 5, -40, 10, -46, 9, -35]).fill(palette.crest);
  hg.poly([-4, -38, 0, -51, 1, -38]).fill(palette.crestHi);
  head.addChild(hg);
  body.addChild(cape, g, head);

  const weapon = new Container();
  weapon.position.set(2, 2);
  const wg = new Graphics();
  wg.circle(8, 0, 7).fill(0x3a4c72);
  wg.circle(8, 0, 7).stroke({ width: 1.5, color: 0xc9a45f, alpha: 0.8 });
  wg.roundRect(11, -3, 17, 6, 2).fill(0x6e4a2b);
  wg.circle(12, 0, 4).fill(COLORS.gold);
  wg.roundRect(27, -11, 5, 22, 2).fill(COLORS.gold);
  wg.roundRect(27, -11, 5, 22, 2).stroke({ width: 1, color: 0xffe9bd, alpha: 0.8 });
  wg.poly([32, -8, 88, -4, 99, 0, 88, 4, 32, 8]).fill({ color: palette.accent, alpha: 0.24 });
  wg.poly([32, -6, 86, -3, 97, 0, 86, 3, 32, 6]).fill(0xdde7f6);
  wg.poly([32, 0, 86, -3, 97, 0]).fill(0xffffff);
  wg.moveTo(36, 0).lineTo(88, 0).stroke({ width: 1.6, color: 0xffffff, alpha: 0.9 });
  wg.moveTo(34, -4.5).lineTo(86, -2.3).stroke({ width: 1.8, color: palette.accentBright, alpha: 0.95 });
  wg.circle(48, 0, 2.2).fill(COLORS.gold);
  wg.circle(58, 0, 2.2).fill(COLORS.gold);
  weapon.addChild(wg);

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
  } else {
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
  hpBg.roundRect(-hpBarWidth / 2 - 1.5, -2.5, hpBarWidth + 3, 7, 2).fill({ color: 0x05070f, alpha: 0.86 });
  hpBg.roundRect(-hpBarWidth / 2 - 1.5, -2.5, hpBarWidth + 3, 7, 2).stroke({ width: 1, color: elite ? COLORS.gold : 0x3a4660, alpha: 0.6 });
  const hpFill = new Graphics();
  hpFill.position.set(-hpBarWidth / 2, -0.5);
  hpFill.rect(0, 0, hpBarWidth, 5).fill(elite ? COLORS.gold : 0xf05a4a);
  hpBar.addChild(hpBg, hpFill);
  if (elite) {
    const mark = new Graphics();
    mark.poly([0, -9, 5, -4, 0, 1, -5, -4]).fill(COLORS.gold);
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
  const aura = makeGlowSprite(tex.glow, accent, 6.4, 0.34);
  aura.position.set(0, 6);
  const shadow = new Graphics();
  shadow.ellipse(0, isColossus ? 52 : 54, isColossus ? 66 : 52, isColossus ? 21 : 16).fill({ color: 0x000000, alpha: 0.58 });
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
    // 胸口核心
    g.circle(0, -8, 19).fill(isWarden ? 0x0f2a40 : isArbiter ? 0x2e2a10 : 0x5a2414);
    g.circle(0, -8, 15).fill(accent);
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
    view.addChild(aura, shadow, body, flash);
    view.scale.set(radiusScale);
    return { view, body, shadow, aura, flash, armL, armR, coreGlow, coreDot };
  }

  // 法系首领：光环、长袍、面具与环绕法器
  const secondary = isOverlord ? 0xffd27a : isMirage ? 0x9fe8ff : COLORS.teal;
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
  // 漂浮双手
  g.ellipse(-66, 8, 12, 8).fill(isOverlord ? 0xe2d7d0 : isMirage ? 0xd4f1ff : 0xd9d1ef);
  g.ellipse(66, 8, 12, 8).fill(isOverlord ? 0xe2d7d0 : isMirage ? 0xd4f1ff : 0xd9d1ef);
  g.poly([-76, 2, -88, -8, -75, 12]).fill(robeL);
  g.poly([76, 2, 88, -8, 75, 12]).fill(robeL);
  // 长袍下摆
  g.poly([-26, -4, 26, -4, 58, 58, 30, 68, 14, 52, 0, 72, -14, 52, -30, 68, -58, 58])
    .fill(robeDark)
    .stroke({ width: 2, color: accent, alpha: 0.65 });
  g.poly([-22, -4, 22, -4, 44, 54, 22, 58, 10, 44, 0, 60, -10, 44, -22, 58, -44, 54]).fill(robe);
  g.poly([0, -4, 22, -4, 44, 54, 22, 58, 10, 44, 0, 60]).fill({ color: robeL, alpha: 0.55 });
  // 袍上星点
  const stars: Array<[number, number, number]> = [
    [-30, 36, 2.2], [32, 28, 2.6], [-12, 46, 1.8], [18, 48, 2], [40, 46, 1.6], [-38, 22, 1.8],
  ];
  for (const [sx, sy, sr] of stars) g.circle(sx, sy, sr).fill({ color: secondary, alpha: 0.7 });
  // 躯干与肩饰
  g.poly([-22, -34, 22, -34, 31, 0, 17, 22, -17, 22, -31, 0]).fill(robe);
  g.poly([-34, -36, -58, -44, -44, -22, -26, -22]).fill(robeL).stroke({ width: 1.5, color: accent, alpha: 0.6 });
  g.poly([34, -36, 58, -44, 44, -22, 26, -22]).fill(robeL).stroke({ width: 1.5, color: accent, alpha: 0.6 });
  if (isOverlord) {
    g.poly([-58, -44, -76, -68, -42, -50]).fill(robeDark).stroke({ width: 1.5, color: accent, alpha: 0.75 });
    g.poly([58, -44, 76, -68, 42, -50]).fill(robeDark).stroke({ width: 1.5, color: accent, alpha: 0.75 });
  }
  g.poly([-16, -34, 0, -22, 16, -34, 10, -40, -10, -40]).fill(accentDark);
  g.circle(0, -8, 8).fill(accent);
  g.circle(0, -8, 4).fill(secondary);
  // 头部面具与王冠
  g.ellipse(0, -52, 15, 19).fill(isOverlord ? 0xf1dfd2 : isMirage ? 0xdff4ff : 0xe9e3ff);
  g.poly([0, -72, 12, -56, 0, -34, -12, -56]).fill({ color: isOverlord ? 0xd0948e : isMirage ? 0x8fc9e8 : 0xcfc4f5, alpha: 0.55 });
  g.poly([-11, -55, -4, -58, -7, -51]).fill(isOverlord ? accentDark : isMirage ? 0x123a55 : 0x2a1b5e);
  g.poly([11, -55, 4, -58, 7, -51]).fill(isOverlord ? accentDark : isMirage ? 0x123a55 : 0x2a1b5e);
  g.poly([-3, -52, 0, -57, 3, -52, 0, -47]).fill(secondary);
  g.poly([-18, -64, 18, -64, 13, -74, -13, -74]).fill(robeDark);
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
  body.addChild(halo, g);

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

  view.addChild(aura, shadow, body, orbit, flash);
  view.scale.set(radiusScale);
  return { view, body, shadow, aura, flash, halo, orbit };
}

export interface LootVisual {
  view: Container;
  glow: Sprite;
  seal: Container;
  beam: Graphics;
}

// 构建带稀有度光柱与菱形印章的地面掉落物外观。
export function buildLootVisual(rarity: number, slot: SlotId, tex: GlowTextures, config: GameConfig): LootVisual {
  const view = new Container();
  const rarityList = config.loot.rarities;
  const info = rarityList[Math.max(0, Math.min(rarityList.length - 1, rarity))];
  const beam = new Graphics();
  const layers: Array<[number, number, number]> = [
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
  beam.blendMode = 'add';
  const glow = makeGlowSprite(tex.glow, info.glow, 1.1, 0.8);
  glow.position.set(0, -24);
  const seal = makeGlyphSeal(config.loot.slots[slot].glyph, info.color, 36);
  seal.position.set(0, -26);
  view.addChild(beam, glow, seal);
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
