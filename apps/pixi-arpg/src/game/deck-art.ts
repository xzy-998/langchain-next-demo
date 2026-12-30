/**
 * 尖塔牌组战斗的矢量角色立绘与动作小动画。
 *
 * 全部角色仅由 PixiJS 的 Container / Graphics 绘制：
 * - 每个角色由若干命名部件（cloak / body / head / weapon / offhand / extra 等）组成，
 *   待机时各部件按不同相位做小幅旋转、位移、缩放或透明度波动；
 * - playAttack / playHit / playCast 只设置内部计时，由 update(dt, time) 按缓动曲线驱动
 *   前冲、挥砍、后仰抖动、闪白、施法光环等动作，结束后自动复位回待机；
 * - 所有角色美术统一按“朝右”绘制，敌人通过根容器 x 轴镜像实现朝左，并沿用同一套动作曲线。
 */
import { Container, Graphics } from 'pixi.js';
import { COLORS, mixColor } from './config.ts';

/** 英雄立绘构建参数。 */
export interface DeckHeroOptions {
  /** 整体缩放，默认 1。 */
  scale?: number;
  /** 玩家流派 rules.combatStyle：'ember' | 'frost' | 'storm' | 'shadow' | 'bow'，未知值按 ember 处理。 */
  style?: string;
}

/** 敌人 / 首领立绘构建参数。 */
export interface DeckEnemyArtOptions {
  /** 敌人定义编号：'spireCultist' | 'mawBeast' | 'knifeThrower' | 'eliteKnight' | 'eliteWitch' | 'archivist' | 'bellkeeper' | 'spirelord' 或自定义。 */
  defId?: string;
  /** 是否首领：未知 defId 时决定兜底造型的体量。 */
  isBoss?: boolean;
  /** 是否精英：未知 defId 时决定兜底造型的体量。 */
  isElite?: boolean;
  /** 视图给出的主题色，可混入敌人主色与光效。 */
  color?: number;
  /** 整体缩放，默认 1。 */
  scale?: number;
  /** 首领阶段（1 / 2），阶段 2 会强化光效与漂浮节奏。 */
  phase?: number;
}

/** 可驱动的牌组战斗角色句柄。 */
export interface DeckActor {
  /** 以角色躯干中心为原点 (0,0)；scale=1 时包围盒约 宽 150、高 132（首领约 170×150），脚底在 y≈+58；英雄朝右，敌人朝左。 */
  view: Container;
  /** 前冲攻击动作（约 0.4 秒）：明显位移 + 挥砍 / 施法前冲后回位。 */
  playAttack(): void;
  /** 受击动作（约 0.3 秒）：闪白、抖动、后仰。 */
  playHit(): void;
  /** 施法 / 蓄力 / 获得格挡动作（约 0.5 秒）：武器与光环亮起。 */
  playCast(): void;
  /** 阵亡时压暗、倾倒并半透明；传 false 恢复常态。 */
  setDead(dead: boolean): void;
  /** 每帧驱动：待机浮动与部件摆动、动作计时推进与复位。 */
  update(dt: number, time: number): void;
  /** 销毁 view 及其所有子节点。 */
  destroy(): void;
}

// ---------------------------------------------------------------------------
// 通用常量与数学工具
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;
const OUTLINE = 0x0b0d16;
const ATTACK_DURATION = 0.42;
const HIT_DURATION = 0.3;
const CAST_DURATION = 0.52;

// 将颜色向深色方向混合，用于描边与暗部。
function darken(color: number, amount: number): number {
  return mixColor(color, 0x05060c, amount);
}

// 将颜色向白色方向混合，用于高光与亮部。
function lighten(color: number, amount: number): number {
  return mixColor(color, 0xffffff, amount);
}

// 把数值限制在 0~1 之间。
function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

// 二次缓出。
function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

// 三次缓出。
function easeOutCubic(t: number): number {
  const u = 1 - t;
  return 1 - u * u * u;
}

// 三次缓入缓出。
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// 攻击前冲曲线：先小幅后撤蓄力（-0.2），再前冲到 1，最后平滑回位。
function attackLungeCurve(t: number): number {
  if (t < 0.2) return -0.2 * easeOutQuad(t / 0.2);
  if (t < 0.5) return -0.2 + 1.2 * easeOutCubic((t - 0.2) / 0.3);
  return 1 - easeInOutCubic((t - 0.5) / 0.5);
}

// 攻击挥砍曲线：蓄力后拉（-0.3）→ 快速挥出（1）→ 回位。
function attackSwingCurve(t: number): number {
  if (t < 0.2) return -0.3 * easeOutQuad(t / 0.2);
  if (t < 0.52) return -0.3 + 1.3 * easeOutCubic((t - 0.2) / 0.32);
  return 1 - easeInOutCubic((t - 0.52) / 0.48);
}

// 施法曲线：抬升 → 保持 → 回落。
function castCurve(t: number): number {
  if (t < 0.42) return easeOutCubic(t / 0.42);
  if (t < 0.68) return 1;
  return 1 - easeInOutCubic((t - 0.68) / 0.32);
}

// 攻击弧光可见窗口：只在挥出段显现并平滑淡出。
function strikeCurve(t: number): number {
  if (t < 0.2 || t > 0.72) return 0;
  return Math.sin(((t - 0.2) / 0.52) * Math.PI);
}

// 生成正多角星的顶点数组，用于法阵与盾徽。
function starPoints(cx: number, cy: number, points: number, outer: number, inner: number, start = -Math.PI / 2): number[] {
  const result: number[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = start + (i * Math.PI) / points;
    result.push(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
  }
  return result;
}

// 菱形顶点（余烬、光点、宝石）。
function diamondPoints(cx: number, cy: number, rx: number, ry: number): number[] {
  return [cx, cy - ry, cx + rx, cy, cx, cy + ry, cx - rx, cy];
}

// 把视图传入的主题色混入角色主色（未传入时保持原配色）。
function applyColor(base: number, color: number | undefined, amount = 0.45): number {
  return typeof color === 'number' ? mixColor(base, color, amount) : base;
}

// ---------------------------------------------------------------------------
// 部件 / 待机 / 动作描述
// ---------------------------------------------------------------------------

/** 待机波动参数：各项均为围绕基准值的小幅正弦波动，相位错开避免整齐划一。 */
interface IdleWave {
  rotAmp?: number;
  rotFreq?: number;
  rotPhase?: number;
  /** 持续匀速自转（rad/s），用于法阵、光环。 */
  spin?: number;
  xAmp?: number;
  xFreq?: number;
  xPhase?: number;
  yAmp?: number;
  yFreq?: number;
  yPhase?: number;
  sxAmp?: number;
  syAmp?: number;
  scaleFreq?: number;
  scalePhase?: number;
  alphaAmp?: number;
  alphaFreq?: number;
  alphaPhase?: number;
  /** 椭圆轨道公转半径（绕部件基准点），用于环绕飞书、尖塔碎片等。 */
  orbit?: number;
  orbitSpeed?: number;
  orbitPhase?: number;
  orbitSquash?: number;
}

/** 动作峰值附加量：在待机结果之上按动作包络线性 / 倍率叠加。 */
interface ActionPose {
  rot?: number;
  x?: number;
  y?: number;
  sx?: number;
  sy?: number;
  alpha?: number;
}

interface PartPoses {
  attack?: ActionPose;
  cast?: ActionPose;
  hit?: ActionPose;
}

interface PartSpec extends PartPoses {
  node: Container;
  idle?: IdleWave;
}

interface RegisteredPart extends PartSpec {
  baseX: number;
  baseY: number;
  baseRot: number;
  baseSx: number;
  baseSy: number;
  baseAlpha: number;
}

interface PartRegistry {
  list: PartSpec[];
  add<T extends Container>(node: T, idle?: IdleWave, poses?: PartPoses): T;
}

// 构建部件登记表：角色构建器把每个参与动画的部件交给它，随后整体交给 ActorRig。
function makeRegistry(): PartRegistry {
  const list: PartSpec[] = [];
  return {
    list,
    add(node, idle, poses) {
      list.push({ node, idle, attack: poses?.attack, cast: poses?.cast, hit: poses?.hit });
      return node;
    },
  };
}

interface PoseState {
  rot: number;
  x: number;
  y: number;
  sx: number;
  sy: number;
  alpha: number;
}

// 把动作姿态按权重叠加到当前状态。
function applyPose(pose: ActionPose | undefined, weight: number, state: PoseState): void {
  if (!pose || weight === 0) return;
  if (pose.rot) state.rot += pose.rot * weight;
  if (pose.x) state.x += pose.x * weight;
  if (pose.y) state.y += pose.y * weight;
  if (pose.sx) state.sx *= 1 + pose.sx * weight;
  if (pose.sy) state.sy *= 1 + pose.sy * weight;
  if (pose.alpha) state.alpha += pose.alpha * weight;
}

// ---------------------------------------------------------------------------
// 绘图辅助
// ---------------------------------------------------------------------------

interface NamedPartContainer extends Container {
  /** 部件名（如 head / weapon / offhand），便于调试与按名查找。 */
  deckPart?: string;
}

// 创建带基准位置与名称的部件容器，作为动画的旋转 / 位移支点。
function makePart(name: string, x = 0, y = 0): Container {
  const node = new Container();
  node.position.set(x, y);
  (node as NamedPartContainer).deckPart = name;
  return node;
}

// 快捷绘图：创建 Graphics 并交给回调绘制。
function paint(draw: (g: Graphics) => void): Graphics {
  const g = new Graphics();
  draw(g);
  return g;
}

// 创建角色视图与根容器；敌人朝左通过根容器 x 轴镜像实现。
function createStage(name: string, dir: 1 | -1, scale: number): { view: Container; root: Container } {
  const view = new Container();
  (view as NamedPartContainer).deckPart = name;
  view.scale.set(scale);
  const root = new Container();
  root.scale.x = dir;
  view.addChild(root);
  return { view, root };
}

// 地面阴影：两层椭圆叠加出柔和的接触阴影。
function makeShadow(rx: number, ry: number, alpha = 0.42): Graphics {
  return paint((g) => {
    g.ellipse(0, 0, rx, ry).fill({ color: 0x000000, alpha });
    g.ellipse(0, 0, rx * 0.7, ry * 0.62).fill({ color: 0x000000, alpha: alpha * 0.7 });
  });
}

// 漂浮光点：按给定位置生成菱形光点，用于余烬、霜晶、法球残光等。
function makeMotes(points: Array<[number, number, number, number]>, color: number, hot: number): Graphics {
  return paint((g) => {
    for (const [x, y, rx, ry] of points) {
      g.poly(diamondPoints(x, y, rx, ry)).fill({ color, alpha: 0.88 });
      g.poly(diamondPoints(x, y, rx * 0.45, ry * 0.45)).fill({ color: hot, alpha: 0.95 });
    }
  });
}

// 受击闪白覆盖层：用若干白色椭圆近似角色剪影，加色混合后由 rig 控制透明度淡出。
function makeFlash(blobs: Array<[number, number, number, number]>): Container {
  const node = new Container();
  node.blendMode = 'add';
  node.visible = false;
  node.addChild(paint((g) => {
    for (const [x, y, rx, ry] of blobs) g.ellipse(x, y, rx, ry).fill({ color: 0xffffff, alpha: 0.9 });
  }));
  (node as NamedPartContainer).deckPart = 'flash';
  return node;
}

// 近战挥砍弧光（朝 +x 前方），由 rig 在攻击窗口内驱动位移、旋转与放大。
function makeSlashStrike(radius: number, color: number, hot: number, width: number): Container {
  const node = new Container();
  node.visible = false;
  node.addChild(paint((g) => {
    g.arc(0, 0, radius, -1.15, 1.15).stroke({ width, color, alpha: 0.3, cap: 'round' });
    g.arc(0, 0, radius - 1, -1.02, 1.02).stroke({ width: width * 0.62, color, alpha: 0.9, cap: 'round' });
    g.arc(0, 0, radius - 3, -0.72, 0.62).stroke({ width: width * 0.28, color: hot, alpha: 0.95, cap: 'round' });
  }));
  (node as NamedPartContainer).deckPart = 'strike';
  return node;
}

// 突刺 / 飞射类攻击流光（朝 +x 前方伸出，用于长枪、箭矢与法术弹）。
function makeStreakStrike(color: number, hot: number, length: number): Container {
  const node = new Container();
  node.visible = false;
  node.addChild(paint((g) => {
    g.moveTo(-length * 0.5, 0).lineTo(length * 0.42, 0).stroke({ width: 11, color, alpha: 0.24, cap: 'round' });
    g.moveTo(-length * 0.45, 0).lineTo(length * 0.46, 0).stroke({ width: 4.5, color, alpha: 0.92, cap: 'round' });
    g.moveTo(-length * 0.3, 0).lineTo(length * 0.38, 0).stroke({ width: 1.8, color: hot, alpha: 0.95, cap: 'round' });
    g.poly([length * 0.36, -6, length * 0.5, 0, length * 0.36, 6]).fill(hot);
    g.poly([-length * 0.5, 0, -length * 0.4, -5, -length * 0.34, 0, -length * 0.4, 5]).fill({ color, alpha: 0.9 });
  }));
  (node as NamedPartContainer).deckPart = 'strike';
  return node;
}

// 施法 / 格挡光环：以角色躯干为中心的多层圆环与星芒，施法时由 rig 旋转闪烁。
function makeCastGlow(color: number, hot: number, radius: number): Container {
  const node = new Container();
  node.blendMode = 'add';
  node.visible = false;
  node.addChild(paint((g) => {
    g.circle(0, 0, radius).fill({ color, alpha: 0.1 });
    g.circle(0, 0, radius).stroke({ width: 3.5, color, alpha: 0.68 });
    g.circle(0, 0, radius - 8).stroke({ width: 1.8, color: hot, alpha: 0.42 });
    g.poly(starPoints(0, 0, 4, radius + 9, radius - 12)).stroke({ width: 2, color: hot, alpha: 0.45 });
    for (let i = 0; i < 4; i += 1) {
      const angle = (i * TAU) / 4 + 0.4;
      g.circle(Math.cos(angle) * radius, Math.sin(angle) * radius, 3.2).fill({ color: hot, alpha: 0.9 });
    }
  }));
  (node as NamedPartContainer).deckPart = 'glow';
  return node;
}

// ---------------------------------------------------------------------------
// 动作驱动核心
// ---------------------------------------------------------------------------

interface ActorConfig {
  /** 面向：英雄 +1（朝右），敌人 -1（朝左，根容器 x 轴镜像）。 */
  dir: 1 | -1;
  /** 根容器基准缩放（兜底魔物用来改变体量）。 */
  baseScale: number;
  /** 根容器基准纵向偏移（兜底魔物放大后用来保持脚底仍在 y≈+58）。 */
  offsetY?: number;
  /** 攻击前冲距离。 */
  lunge: number;
  /** 攻击前倾角度。 */
  attackLean: number;
  /** 受击后仰角度。 */
  hitLean: number;
  /** 受击后退距离。 */
  hitKnock: number;
  /** 施法上浮高度。 */
  castRise: number;
  parts: PartSpec[];
  strike?: Container | null;
  strikeTravel?: number;
  strikeSpin?: number;
  flash?: Container | null;
  glow?: Container | null;
}

class ActorRig implements DeckActor {
  readonly view: Container;
  private readonly root: Container;
  private readonly config: ActorConfig;
  private readonly parts: RegisteredPart[];
  private readonly strikeX: number;
  private readonly strikeY: number;
  private readonly pose: PoseState = { rot: 0, x: 0, y: 0, sx: 1, sy: 1, alpha: 1 };
  private attackTime = -1;
  private hitTime = -1;
  private castTime = -1;
  private dead = false;
  private deadK = 0;
  private appliedTint = 0xffffff;
  private lastTime = 0;

  constructor(view: Container, root: Container, config: ActorConfig) {
    this.view = view;
    this.root = root;
    this.config = config;
    this.strikeX = config.strike ? config.strike.position.x : 0;
    this.strikeY = config.strike ? config.strike.position.y : 0;
    this.parts = config.parts.map((spec) => ({
      ...spec,
      baseX: spec.node.position.x,
      baseY: spec.node.position.y,
      baseRot: spec.node.rotation,
      baseSx: spec.node.scale.x,
      baseSy: spec.node.scale.y,
      baseAlpha: spec.node.alpha,
    }));
  }

  playAttack(): void {
    if (this.dead) return;
    this.attackTime = 0;
  }

  playHit(): void {
    if (this.dead) return;
    this.hitTime = 0;
  }

  playCast(): void {
    if (this.dead) return;
    this.castTime = 0;
  }

  setDead(dead: boolean): void {
    if (dead) {
      if (this.dead) return;
      this.dead = true;
      this.attackTime = -1;
      this.hitTime = -1;
      this.castTime = -1;
      if (this.config.flash) this.config.flash.visible = false;
      if (this.config.strike) this.config.strike.visible = false;
      if (this.config.glow) this.config.glow.visible = false;
      // 先施加一半倾倒进度，保证即使调用方不再 update 也能立刻看到阵亡姿态。
      this.deadK = Math.max(this.deadK, 0.5);
      this.update(0, this.lastTime);
    } else {
      if (!this.dead) return;
      this.dead = false;
      this.deadK = 0;
      this.update(0, this.lastTime);
    }
  }

  destroy(): void {
    if (this.view.destroyed) return;
    this.view.destroy({ children: true });
  }

  update(dt: number, time: number): void {
    if (this.view.destroyed) return;
    const step = dt > 0 ? Math.min(dt, 0.1) : 0;
    const clock = Number.isFinite(time) ? time : this.lastTime;
    this.lastTime = clock;

    // 推进动作计时（阵亡时冻结所有动作）。
    if (!this.dead) {
      if (this.attackTime >= 0) {
        this.attackTime += step;
        if (this.attackTime >= ATTACK_DURATION) this.attackTime = -1;
      }
      if (this.hitTime >= 0) {
        this.hitTime += step;
        if (this.hitTime >= HIT_DURATION) this.hitTime = -1;
      }
      if (this.castTime >= 0) {
        this.castTime += step;
        if (this.castTime >= CAST_DURATION) this.castTime = -1;
      }
    }
    if (this.dead) this.deadK = Math.min(1, this.deadK + step * 8);

    const deadK = this.deadK;
    const aliveK = 1 - deadK;
    const attackP = this.attackTime >= 0 ? clamp01(this.attackTime / ATTACK_DURATION) : -1;
    const lunge = attackP >= 0 ? attackLungeCurve(attackP) : 0;
    const swing = attackP >= 0 ? attackSwingCurve(attackP) : 0;
    const hitP = this.hitTime >= 0 ? clamp01(this.hitTime / HIT_DURATION) : -1;
    const hitEnv = hitP >= 0 ? Math.pow(1 - hitP, 2) : 0;
    const hitShake = hitP >= 0 ? Math.sin(hitP * Math.PI * 7) * Math.pow(1 - hitP, 1.5) : 0;
    const castP = this.castTime >= 0 ? clamp01(this.castTime / CAST_DURATION) : -1;
    const castEnv = castP >= 0 ? castCurve(castP) : 0;

    // 1) 部件：待机波动 + 动作姿态叠加。
    const pose = this.pose;
    for (const part of this.parts) {
      const node = part.node;
      const idle = part.idle;
      let rot = part.baseRot;
      let x = part.baseX;
      let y = part.baseY;
      let sx = part.baseSx;
      let sy = part.baseSy;
      let alpha = part.baseAlpha;
      if (idle) {
        const k = aliveK;
        if (idle.spin) rot += idle.spin * clock * k;
        if (idle.rotAmp) rot += idle.rotAmp * k * Math.sin(clock * (idle.rotFreq ?? 1.8) + (idle.rotPhase ?? 0));
        if (idle.orbit !== undefined) {
          const angle = clock * (idle.orbitSpeed ?? 1) + (idle.orbitPhase ?? 0);
          x += Math.cos(angle) * idle.orbit * k;
          y += Math.sin(angle) * idle.orbit * (idle.orbitSquash ?? 0.45) * k;
        }
        if (idle.xAmp) x += idle.xAmp * k * Math.sin(clock * (idle.xFreq ?? 1.5) + (idle.xPhase ?? 0));
        if (idle.yAmp) y += idle.yAmp * k * Math.sin(clock * (idle.yFreq ?? 2) + (idle.yPhase ?? 0));
        if (idle.sxAmp) sx *= 1 + idle.sxAmp * k * Math.sin(clock * (idle.scaleFreq ?? 2) + (idle.scalePhase ?? 0));
        if (idle.syAmp) sy *= 1 + idle.syAmp * k * Math.sin(clock * (idle.scaleFreq ?? 2) + (idle.scalePhase ?? 0));
        if (idle.alphaAmp) {
          alpha *= 1 - idle.alphaAmp * k * (0.5 - 0.5 * Math.sin(clock * (idle.alphaFreq ?? 3) + (idle.alphaPhase ?? 0)));
        }
      }
      pose.rot = rot;
      pose.x = x;
      pose.y = y;
      pose.sx = sx;
      pose.sy = sy;
      pose.alpha = alpha;
      if (attackP >= 0) applyPose(part.attack, swing, pose);
      if (castP >= 0) applyPose(part.cast, castEnv, pose);
      if (hitP >= 0) applyPose(part.hit, hitEnv, pose);
      node.position.set(pose.x, pose.y);
      node.rotation = pose.rot;
      node.scale.set(pose.sx, pose.sy);
      node.alpha = pose.alpha < 0 ? 0 : pose.alpha > 1 ? 1 : pose.alpha;
    }

    // 2) 根容器：整体前冲 / 受击 / 施法上浮 / 阵亡倾倒。
    const cfg = this.config;
    const dir = cfg.dir;
    let rootX = 0;
    let rootY = cfg.offsetY ?? 0;
    let rootRot = 0;
    let rootSx = 1;
    let rootSy = 1;
    let rootAlpha = 1;
    if (attackP >= 0) {
      rootX += dir * cfg.lunge * lunge;
      rootY += -3 * Math.max(0, lunge);
      rootRot += dir * cfg.attackLean * swing;
    }
    if (hitP >= 0) {
      rootX += -dir * cfg.hitKnock * hitEnv + hitShake * 6;
      rootRot += -dir * cfg.hitLean * hitEnv;
      rootSx *= 1 - 0.045 * hitEnv;
      rootSy *= 1 + 0.04 * hitEnv;
    }
    if (castP >= 0) {
      rootY += -cfg.castRise * castEnv;
      rootRot += -dir * 0.03 * castEnv;
      rootSy *= 1 + 0.025 * castEnv;
    }
    if (deadK > 0) {
      const fall = easeOutCubic(deadK);
      rootX += -dir * 4 * fall;
      rootY += 10 * fall;
      rootRot += -dir * 0.5 * fall;
      rootAlpha = 1 - 0.5 * fall;
      rootSx *= 1 - 0.03 * fall;
    }
    this.root.position.set(rootX, rootY);
    this.root.rotation = rootRot;
    this.root.scale.set(dir * rootSx * cfg.baseScale, rootSy * cfg.baseScale);
    this.root.alpha = rootAlpha;
    // 阵亡压暗：根容器 tint 会乘入所有子 Graphics。
    const tint = mixColor(0xffffff, 0x555a70, deadK);
    if (tint !== this.appliedTint) {
      this.appliedTint = tint;
      this.root.tint = tint;
    }

    // 3) 受击闪白层。
    const flash = cfg.flash;
    if (flash) {
      const flashAlpha = hitP >= 0 ? 0.62 * Math.pow(1 - hitP, 1.9) * aliveK : 0;
      flash.visible = flashAlpha > 0.02;
      if (flash.visible) flash.alpha = flashAlpha;
    }

    // 4) 攻击弧光 / 流光：随前冲前移、放大并旋转。
    const strike = cfg.strike;
    if (strike) {
      const window = attackP >= 0 ? strikeCurve(attackP) : 0;
      strike.visible = window > 0.02;
      if (strike.visible) {
        const sp = clamp01((attackP - 0.2) / 0.52);
        const eased = easeOutCubic(sp);
        strike.alpha = window;
        strike.position.set(this.strikeX + (cfg.strikeTravel ?? 26) * eased, this.strikeY);
        const strikeScale = 0.78 + 0.42 * eased;
        strike.scale.set(strikeScale, strikeScale);
        strike.rotation = (0.5 - eased) * (cfg.strikeSpin ?? 0.8);
      }
    }

    // 5) 施法光环。
    const glow = cfg.glow;
    if (glow) {
      if (castP >= 0) {
        glow.visible = true;
        glow.alpha = castEnv * (0.7 + 0.3 * Math.sin(clock * 22));
        const glowScale = 0.82 + 0.26 * castEnv + 0.04 * Math.sin(clock * 15);
        glow.scale.set(glowScale, glowScale);
        glow.rotation = clock * 0.8;
      } else if (glow.visible) {
        glow.visible = false;
      }
    }
  }
}

// 统一入口：把视图、根容器、部件与覆盖层组装成可驱动的 ActorRig。
function createActor(view: Container, root: Container, config: ActorConfig): DeckActor {
  return new ActorRig(view, root, config);
}

// ---------------------------------------------------------------------------
// 英雄：余烬骑士 / 冒险者（按流派换武器与配色）
// ---------------------------------------------------------------------------

type HeroStyle = 'ember' | 'frost' | 'storm' | 'shadow' | 'bow';

interface HeroPalette {
  armor: number;
  armorDark: number;
  armorLight: number;
  cloth: number;
  clothDark: number;
  clothLight: number;
  accent: number;
  accentBright: number;
  skin: number;
  hair: number;
  weapon: 'sword' | 'spear' | 'hammer' | 'daggers' | 'bow';
  head: 'helm' | 'wings' | 'hood' | 'ranger';
}

// 归一化玩家流派：未知值与不规范写法一律回退到 ember。
function normalizeHeroStyle(value: string | undefined): HeroStyle {
  const key = (value ?? '').toLowerCase();
  if (key === 'ember' || key === 'frost' || key === 'storm' || key === 'shadow' || key === 'bow') return key;
  if (key.includes('frost') || key.includes('ice')) return 'frost';
  if (key.includes('storm') || key.includes('thunder') || key.includes('lightning')) return 'storm';
  if (key.includes('shadow') || key.includes('dark') || key.includes('void')) return 'shadow';
  if (key.includes('bow') || key.includes('arrow') || key.includes('ranger')) return 'bow';
  return 'ember';
}

// 各流派的盔甲、披风与武器配色。
function heroPalette(style: HeroStyle): HeroPalette {
  switch (style) {
    case 'frost':
      return {
        armor: 0x8aa6c4, armorDark: 0x36506f, armorLight: 0xd8eeff,
        cloth: 0x2f639b, clothDark: 0x1a385c, clothLight: COLORS.ice,
        accent: COLORS.ice, accentBright: 0xf0fbff, skin: 0xf1c9a5, hair: 0xdff2ff,
        weapon: 'spear', head: 'helm',
      };
    case 'storm':
      return {
        armor: 0x8783a3, armorDark: 0x3b3757, armorLight: 0xd3cfee,
        cloth: 0x4a3f9c, clothDark: 0x281f60, clothLight: COLORS.gold,
        accent: COLORS.gold, accentBright: 0xfff2b8, skin: 0xf1c9a5, hair: 0xffe9a8,
        weapon: 'hammer', head: 'wings',
      };
    case 'shadow':
      return {
        armor: 0x413a5c, armorDark: 0x1e1933, armorLight: 0x766e9b,
        cloth: 0x4d3a86, clothDark: 0x251b47, clothLight: COLORS.violet,
        accent: COLORS.violet, accentBright: 0xe6d8ff, skin: 0x2a2140, hair: 0x1f1834,
        weapon: 'daggers', head: 'hood',
      };
    case 'bow':
      return {
        armor: 0x5e6f4c, armorDark: 0x2d3a25, armorLight: 0xa8ba86,
        cloth: 0x3f6d4f, clothDark: 0x1f3a29, clothLight: 0xb9e37a,
        accent: 0xb9e37a, accentBright: 0xeeffc0, skin: 0xf1c9a5, hair: 0x6b4426,
        weapon: 'bow', head: 'ranger',
      };
    case 'ember':
    default:
      return {
        armor: 0x8e93a6, armorDark: 0x3c4157, armorLight: 0xc3c9da,
        cloth: 0xc23a2a, clothDark: 0x6d1f1c, clothLight: COLORS.ember,
        accent: COLORS.ember, accentBright: COLORS.emberHot, skin: 0xf1c9a5, hair: 0x6b4426,
        weapon: 'sword', head: 'helm',
      };
  }
}

// 绘制英雄盾面纹章（按流派区分：余烬火焰、霜花、雷矢、暗影新月、叶箭）。
function paintShieldEmblem(g: Graphics, pal: HeroPalette): void {
  if (pal.weapon === 'spear') {
    g.star(0, -2, 6, 8.5, 3.2).fill(pal.accentBright);
    g.circle(0, -2, 2.6).fill(pal.accent);
  } else if (pal.weapon === 'hammer') {
    g.poly([2, -11, -5, 0, -0.5, 0, -2, 9, 6, -2, 1, -2]).fill(pal.accentBright);
  } else if (pal.weapon === 'daggers') {
    g.circle(0, -2, 7.5).fill(pal.accentBright);
    g.circle(3, -4, 6.2).fill(pal.cloth);
  } else if (pal.weapon === 'bow') {
    g.poly([0, -10, 5.5, -2, 0, 8, -5.5, -2]).fill(pal.accentBright);
    g.moveTo(0, -6).lineTo(0, 5).stroke({ width: 1.4, color: pal.clothDark });
  } else {
    g.poly([0, -11, 6, -3, 4, 5, 0, 9, -4, 5, -6, -3]).fill(pal.accentBright);
    g.poly([0, -4, 2.5, 1, 0, 5, -2.5, 1]).fill(pal.accent);
  }
}

/**
 * 构建英雄角色立绘与可驱动动画。
 * 披风 + 胸甲 + 头盔 / 兜帽 + 主手武器 + 副手盾牌；按 style 切换配色、武器与头部造型。
 */
export function buildDeckHero(options: DeckHeroOptions = {}): DeckActor {
  const pal = heroPalette(normalizeHeroStyle(options.style));
  const reg = makeRegistry();
  const { view, root } = createStage('deckHero', 1, options.scale ?? 1);

  // ---- 地面阴影 ----
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(36, 8, 0.42));
  root.addChild(shadow);
  reg.add(shadow);

  // ---- 腿与靴子：固定在地面，不随上身呼吸浮动 ----
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.roundRect(-19, 28, 14, 22, 4).fill(pal.clothDark).stroke({ width: 1.6, color: OUTLINE, alpha: 0.5 });
    g.roundRect(4, 28, 14, 22, 4).fill(darken(pal.clothDark, 0.08)).stroke({ width: 1.6, color: OUTLINE, alpha: 0.5 });
    // 靴子（脚尖朝前 +x）
    g.roundRect(-21, 46, 18, 12, 4).fill(pal.armorDark).stroke({ width: 1.6, color: OUTLINE, alpha: 0.55 });
    g.roundRect(3, 46, 21, 12, 4).fill(darken(pal.armorDark, 0.12)).stroke({ width: 1.6, color: OUTLINE, alpha: 0.55 });
    g.roundRect(18, 48, 8, 8, 3).fill(pal.armorLight);
    // 护膝
    g.circle(-12, 40, 5.5).fill(pal.armor).stroke({ width: 1.5, color: pal.armorDark });
    g.circle(11, 40, 5.5).fill(pal.armor).stroke({ width: 1.5, color: pal.armorDark });
  }));
  root.addChild(legs);
  reg.add(legs);

  // ---- 上身：待机时整体上下呼吸并轻微摇摆 ----
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 1.8, yFreq: 2.1, syAmp: 0.018, scaleFreq: 2.1, rotAmp: 0.012, rotFreq: 1.05 });

  // ---- 披风：挂在后肩，待机与动作时摆动 ----
  const cloak = makePart('cloak', -12, -18);
  cloak.addChild(paint((g) => {
    g.moveTo(2, -4)
      .bezierCurveTo(-14, -10, -36, 4, -42, 34)
      .bezierCurveTo(-46, 50, -42, 58, -34, 62)
      .bezierCurveTo(-28, 52, -22, 48, -16, 50)
      .bezierCurveTo(-12, 38, -8, 24, 6, 12)
      .closePath().fill(pal.cloth).stroke({ width: 2, color: pal.clothDark });
    // 内折阴影
    g.moveTo(-4, 8).bezierCurveTo(-18, 20, -26, 36, -30, 52).stroke({ width: 2.4, color: pal.clothDark, alpha: 0.65, cap: 'round' });
    // 上缘高光与流派饰边
    g.moveTo(0, -2).bezierCurveTo(-12, -4, -24, 6, -32, 22).stroke({ width: 2.6, color: pal.clothLight, alpha: 0.55, cap: 'round' });
    g.moveTo(-36, 58).bezierCurveTo(-32, 56, -28, 54, -24, 50).stroke({ width: 2, color: pal.accent, alpha: 0.65, cap: 'round' });
  }));
  // 弓流派：背后挂箭袋与箭羽
  if (pal.weapon === 'bow') {
    cloak.addChild(paint((g) => {
      g.roundRect(-30, -14, 11, 34, 4).fill(0x5a3b22).stroke({ width: 1.6, color: 0x2a1b10 });
      g.poly([-29, -14, -27, -24, -23, -14]).fill(pal.accentBright);
      g.poly([-25, -14, -23, -26, -19, -14]).fill(pal.accent);
      g.poly([-22, -14, -19, -22, -16, -14]).fill(pal.accentBright);
    }));
  }
  upper.addChild(cloak);
  reg.add(
    cloak,
    { rotAmp: 0.07, rotFreq: 1.9, rotPhase: 0.4, xAmp: 1.2, xFreq: 1.9, xPhase: 0.4 },
    { attack: { rot: -0.22 }, cast: { rot: 0.08 }, hit: { rot: 0.16 } },
  );

  // ---- 躯干：胸甲、腰带、肩甲与持武器的手臂 ----
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-21, -14)
      .quadraticCurveTo(-24, 6, -16, 30)
      .lineTo(16, 30)
      .quadraticCurveTo(24, 6, 21, -14)
      .quadraticCurveTo(0, -22, -21, -14)
      .closePath().fill(pal.armor).stroke({ width: 2, color: pal.armorDark });
    // 胸甲高光与下缘暗部
    g.moveTo(-9, -13).lineTo(9, -13).lineTo(7, 12).lineTo(-4, 12).closePath().fill({ color: pal.armorLight, alpha: 0.5 });
    g.moveTo(-15, 22).lineTo(15, 22).lineTo(13, 30).lineTo(-13, 30).closePath().fill({ color: pal.armorDark, alpha: 0.35 });
    // 腰带与扣饰
    g.roundRect(-17, 19, 34, 8, 3).fill(pal.clothDark).stroke({ width: 1.4, color: OUTLINE, alpha: 0.5 });
    g.poly(diamondPoints(0, 23, 5, 5)).fill(pal.accentBright).stroke({ width: 1.2, color: pal.armorDark });
    // 胸口纹章
    g.poly(diamondPoints(1, 5, 5.5, 7)).fill(pal.accent);
    g.poly(diamondPoints(1, 5, 2.4, 3)).fill(pal.accentBright);
    // 肩甲（后肩与前肩）
    g.ellipse(-20, -11, 10, 8).fill(pal.armor).stroke({ width: 1.8, color: pal.armorDark });
    g.ellipse(19, -11, 10.5, 8.5).fill(pal.armor).stroke({ width: 1.8, color: pal.armorDark });
    g.ellipse(19, -11, 6.5, 5).fill({ color: pal.armorLight, alpha: 0.55 });
    g.moveTo(-29, -12).quadraticCurveTo(-20, -19, -12, -14).stroke({ width: 1.8, color: pal.accent, alpha: 0.8, cap: 'round' });
    // 持武器手臂与护手
    g.moveTo(20, -6).lineTo(28, -1).stroke({ width: 8, color: pal.armorDark, cap: 'round' });
    g.moveTo(21, -4).lineTo(26, -1).stroke({ width: 3, color: pal.armor, alpha: 0.8, cap: 'round' });
    g.circle(28, -1, 5.6).fill(pal.armorLight).stroke({ width: 1.6, color: pal.armorDark });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.03 }, cast: { sy: 0.02 } });

  // ---- 头部：头盔 / 兜帽 / 游侠帽兜 ----
  const head = makePart('head', 2, -40);
  head.addChild(paint((g) => {
    if (pal.head === 'helm' || pal.head === 'wings') {
      // 颈部
      g.roundRect(-5, 12, 10, 9, 3).fill(pal.armorDark);
      // 头盔主体
      g.circle(0, -3, 17).fill(pal.armor).stroke({ width: 2, color: pal.armorDark });
      // 面甲开口与发光双眼
      g.ellipse(6, -1, 9.5, 6.5).fill(0x12151f);
      g.roundRect(2, -3, 4.2, 3, 1.2).fill(pal.accentBright);
      g.roundRect(9, -3, 4.6, 3, 1.2).fill(pal.accentBright);
      // 眉甲高光
      g.moveTo(-15, -6).quadraticCurveTo(-13, -19, 0, -20).quadraticCurveTo(11, -19, 14, -10).quadraticCurveTo(0, -14, -15, -6).closePath().fill(pal.armorLight);
      // 颊甲与耳甲
      g.moveTo(-2, 4).lineTo(8, 4).quadraticCurveTo(8, 12, 0, 13).quadraticCurveTo(-6, 12, -2, 4).closePath().fill(pal.armorDark);
      g.circle(-12, 2, 4).fill(pal.armorLight).stroke({ width: 1.4, color: pal.armorDark });
    } else if (pal.head === 'hood') {
      // 兜帽外轮廓（后脑带尖）
      g.moveTo(-17, 8).quadraticCurveTo(-24, -12, -8, -20).quadraticCurveTo(10, -24, 18, -8).quadraticCurveTo(12, 4, 4, 12).quadraticCurveTo(-6, 16, -17, 8).closePath().fill(pal.cloth).stroke({ width: 2, color: pal.clothDark });
      // 帽沿与暗影面部
      g.ellipse(6, 1, 11, 10.5).fill(pal.clothLight);
      g.ellipse(6, 1, 8.6, 8.4).fill(0x120d20);
      // 发光双眼
      g.ellipse(2.4, 0, 2.6, 1.9).fill(pal.accentBright);
      g.ellipse(9, 0, 2.8, 1.9).fill(pal.accentBright);
      // 兜帽高光与围领
      g.arc(1, -4, 16.5, -2.35, -0.55).stroke({ width: 2.4, color: pal.clothLight, alpha: 0.6, cap: 'round' });
      g.roundRect(-13, 11, 25, 8, 4).fill(pal.clothDark).stroke({ width: 1.5, color: OUTLINE, alpha: 0.4 });
      g.moveTo(-12, 14).lineTo(8, 14).stroke({ width: 2, color: pal.accent, alpha: 0.6, cap: 'round' });
    } else {
      // 游侠帽兜与面部
      g.circle(0, -4, 16.5).fill(pal.cloth).stroke({ width: 2, color: pal.clothDark });
      g.poly([-14, -8, -8, -22, 4, -16]).fill(pal.clothDark);
      g.ellipse(5, 2, 10, 10).fill(pal.skin);
      // 发丝
      g.poly([-5, -8, 1, -14, 7, -9, 12, -13, 11, -5, 4, -7]).fill(pal.hair);
      // 眼睛与眉
      g.ellipse(8, 2, 1.7, 2.3).fill(0x1b1b26);
      g.moveTo(3, -2.5).lineTo(12, -3.5).stroke({ width: 1.6, color: 0x3a2a1c, cap: 'round' });
      // 帽兜高光与羽毛饰
      g.arc(0, -4, 16, 0.6, 2.7).stroke({ width: 3, color: pal.clothLight, alpha: 0.5, cap: 'round' });
      g.moveTo(-4, -16).bezierCurveTo(-12, -28, -24, -32, -30, -28).bezierCurveTo(-20, -24, -12, -16, -2, -10).closePath().fill(pal.accent).stroke({ width: 1.2, color: pal.clothDark });
      g.moveTo(-6, -16).bezierCurveTo(-14, -24, -22, -27, -27, -27).stroke({ width: 1.4, color: pal.accentBright, alpha: 0.7, cap: 'round' });
    }
  }));
  upper.addChild(head);
  reg.add(
    head,
    { rotAmp: 0.035, rotFreq: 1.7, yAmp: 0.8, yFreq: 1.7 },
    { attack: { rot: 0.06 }, cast: { rot: -0.05 }, hit: { rot: -0.14 } },
  );

  // ---- 盔缨 / 冰晶冠 / 金翼饰：随头部摆动 ----
  if (pal.head === 'helm' || pal.head === 'wings') {
    const plume = makePart('plume', 0, -18);
    if (pal.head === 'wings') {
      plume.addChild(paint((g) => {
        g.moveTo(0, 2).bezierCurveTo(-4, -12, -20, -22, -32, -16).bezierCurveTo(-22, -12, -12, -4, -6, 6).closePath().fill(pal.accent).stroke({ width: 1.4, color: 0x6b5320 });
        g.moveTo(-2, 0).bezierCurveTo(-8, -10, -20, -16, -28, -15).stroke({ width: 2, color: pal.accentBright, alpha: 0.85, cap: 'round' });
        g.moveTo(2, -2).bezierCurveTo(0, -14, -8, -22, -16, -24).bezierCurveTo(-10, -16, -4, -6, 0, 2).closePath().fill(pal.accentBright);
      }));
    } else if (pal.weapon === 'spear') {
      plume.addChild(paint((g) => {
        g.poly([0, 0, -4, -20, 6, -8]).fill(pal.accent).stroke({ width: 1.3, color: pal.armorDark });
        g.poly([-4, 0, -14, -14, -6, -4]).fill(lighten(pal.accent, 0.3));
        g.poly([4, -2, 4, -14, 10, -6]).fill(pal.accentBright);
        g.moveTo(0, 0).lineTo(-2, -14).stroke({ width: 1.4, color: pal.accentBright, alpha: 0.8 });
      }));
    } else {
      plume.addChild(paint((g) => {
        g.moveTo(-2, 2).bezierCurveTo(-8, -12, -26, -18, -36, -8).bezierCurveTo(-26, -10, -18, -4, -14, 6).bezierCurveTo(-10, 1, -5, 0, -2, 2).closePath().fill(pal.accent).stroke({ width: 1.5, color: pal.clothDark });
        g.moveTo(-6, -2).bezierCurveTo(-14, -10, -24, -12, -31, -9).stroke({ width: 2, color: pal.accentBright, alpha: 0.8, cap: 'round' });
      }));
    }
    head.addChild(plume);
    reg.add(plume, { rotAmp: 0.09, rotFreq: 2.3, rotPhase: 0.6 }, { attack: { rot: 0.26 }, cast: { rot: -0.08 }, hit: { rot: -0.22 } });
  }

  // ---- 副手盾牌：待机轻微沉浮，施法时举起格挡 ----
  const offhand = makePart('offhand', 12, 8);
  offhand.addChild(paint((g) => {
    g.moveTo(-18, -23).lineTo(18, -23).quadraticCurveTo(21, 6, 0, 25).quadraticCurveTo(-21, 6, -18, -23).closePath().fill(pal.armor).stroke({ width: 2.2, color: darken(pal.armorDark, 0.1) });
    g.moveTo(-13, -18).lineTo(13, -18).quadraticCurveTo(15, 3, 0, 18).quadraticCurveTo(-15, 3, -13, -18).closePath().fill(pal.cloth).stroke({ width: 1.4, color: pal.clothDark });
    g.moveTo(-16, -20).lineTo(16, -20).stroke({ width: 2, color: pal.armorLight, alpha: 0.7, cap: 'round' });
    paintShieldEmblem(g, pal);
    // 盾缘铆钉
    for (const [x, y] of [[-14, -19], [14, -19], [-11, 2], [11, 2]] as const) {
      g.circle(x, y, 1.8).fill(pal.accentBright);
    }
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.05, rotFreq: 1.9, rotPhase: 1.4, yAmp: 1.2, yFreq: 2.1, yPhase: 0.6 },
    { attack: { rot: 0.16, x: -4 }, cast: { rot: -0.16, x: 4, sx: 0.12, sy: 0.12 }, hit: { rot: -0.18, x: -3 } },
  );

  // ---- 主手武器：按流派切换长剑 / 冰枪 / 战锤 / 双短刃 / 长弓 ----
  const weapon = makePart('weapon');
  const wg = new Graphics();
  let weaponRot = -0.5;
  let weaponAttackRot = 1.15;
  let weaponCastRot = -0.35;
  if (pal.weapon === 'sword') {
    weapon.position.set(28, -2);
    weaponRot = -0.5;
    wg.roundRect(-10, -3.5, 16, 7, 3).fill(0x3a2a24).stroke({ width: 1.4, color: 0x1c130f });
    wg.circle(-11, 0, 4.2).fill(pal.accentBright).stroke({ width: 1.4, color: pal.armorDark });
    wg.roundRect(5, -11, 7, 22, 3).fill(pal.armorLight).stroke({ width: 1.6, color: pal.armorDark });
    // 剑身
    wg.poly([11, -6.5, 58, -3.8, 70, 0, 58, 3.8, 11, 6.5]).fill(0xdde5f0).stroke({ width: 1.6, color: 0x5f6d86 });
    wg.moveTo(13, 0).lineTo(56, 0).stroke({ width: 2.2, color: pal.accent, alpha: 0.9 });
    wg.moveTo(16, -2).lineTo(52, -1.2).stroke({ width: 1.4, color: pal.accentBright, alpha: 0.75 });
    // 剑身余烬
    wg.poly(diamondPoints(44, -6, 3, 4.5)).fill(pal.accentBright);
    wg.poly(diamondPoints(30, 5, 2.2, 3.4)).fill(pal.accent);
  } else if (pal.weapon === 'spear') {
    weapon.position.set(28, -2);
    weaponRot = -0.5;
    weaponAttackRot = 0.4;
    weaponCastRot = -0.3;
    wg.roundRect(-18, -2.5, 80, 5, 2.5).fill(0x6f89a8).stroke({ width: 1.5, color: 0x2c3c55 });
    wg.roundRect(-10, -3.5, 16, 7, 3).fill(pal.clothDark);
    wg.moveTo(-14, -1).lineTo(56, -1).stroke({ width: 1.2, color: 0xd8eeff, alpha: 0.6 });
    // 枪缨
    wg.poly([58, -4, 48, -12, 52, -3, 46, 6, 58, 4]).fill(pal.clothLight);
    // 冰晶枪头
    wg.poly([60, 0, 70, -10, 82, 0, 70, 10]).fill(pal.accent).stroke({ width: 1.5, color: pal.armorDark });
    wg.poly([64, 0, 71, -5.5, 78, 0, 71, 5.5]).fill(pal.accentBright);
    wg.poly([60, -4, 54, -12, 64, -8]).fill(pal.accentBright);
    wg.poly([60, 4, 54, 12, 64, 8]).fill(pal.accentBright);
  } else if (pal.weapon === 'hammer') {
    weapon.position.set(28, -2);
    weaponRot = -0.55;
    weaponAttackRot = 1.2;
    weaponCastRot = -0.3;
    wg.roundRect(-12, -2.8, 60, 5.6, 2.5).fill(0x5d4a2e).stroke({ width: 1.5, color: 0x2a1d10 });
    wg.roundRect(-8, -3.8, 15, 7.6, 3).fill(pal.clothDark);
    wg.circle(-12, 0, 4).fill(pal.accentBright).stroke({ width: 1.4, color: pal.armorDark });
    // 锤头与金边
    wg.roundRect(40, -17, 24, 34, 5).fill(pal.armorLight).stroke({ width: 2, color: pal.armorDark });
    wg.roundRect(40, -17, 24, 7, 3).fill(pal.accent);
    wg.roundRect(40, 10, 24, 7, 3).fill(pal.accent);
    wg.poly([44, -7, 56, -7, 56, 7, 44, 7]).fill({ color: pal.armor, alpha: 0.5 });
    // 闪电徽记与锤角
    wg.poly([52, -11, 45, 0, 50, 0, 47, 11, 57, -1, 52, -1]).fill(pal.accentBright);
    wg.poly([40, -17, 34, -23, 44, -17]).fill(pal.accentBright);
    wg.poly([40, 17, 34, 23, 44, 17]).fill(pal.accentBright);
  } else if (pal.weapon === 'daggers') {
    weapon.position.set(28, -2);
    weaponRot = -0.4;
    weaponAttackRot = 1.2;
    weaponCastRot = -0.3;
    wg.roundRect(-9, -3, 13, 6, 2.5).fill(0x2a2238).stroke({ width: 1.3, color: 0x120e1c });
    wg.circle(-10, 0, 3.4).fill(pal.accent).stroke({ width: 1.2, color: pal.armorDark });
    wg.roundRect(4, -7, 5, 14, 2).fill(pal.armorLight).stroke({ width: 1.3, color: pal.armorDark });
    // 主刃（上）与反握副刃（下）
    wg.poly([9, -5.2, 30, -3, 39, 0, 30, 3, 9, 5.2]).fill(0xd3d8ef).stroke({ width: 1.4, color: 0x4a4670 });
    wg.moveTo(11, 0).lineTo(32, 0).stroke({ width: 1.6, color: pal.accent, alpha: 0.9 });
    wg.poly([8, 6, 26, 11, 33, 18, 24, 16, 7, 11]).fill(0xb9bfe2).stroke({ width: 1.3, color: 0x4a4670 });
    wg.moveTo(12, 9).lineTo(28, 15).stroke({ width: 1.2, color: pal.accentBright, alpha: 0.75 });
    wg.poly(diamondPoints(31, -6, 2.4, 3.2)).fill(pal.accentBright);
  } else {
    // 长弓：弓身朝前鼓起，搭好箭矢
    weapon.position.set(32, 0);
    weaponRot = 0;
    weaponAttackRot = 0.2;
    weaponCastRot = -0.22;
    wg.arc(-32, 0, 40, -1.0, 1.0).stroke({ width: 5.5, color: 0x9a6b3a, cap: 'round' });
    wg.arc(-32, 0, 40, -0.92, 0.92).stroke({ width: 2, color: pal.accentBright, alpha: 0.75, cap: 'round' });
    wg.circle(-10.4, -33.7, 3).fill(pal.armorLight);
    wg.circle(-10.4, 33.7, 3).fill(pal.armorLight);
    wg.roundRect(2, -6, 8, 12, 3).fill(pal.clothDark).stroke({ width: 1.4, color: 0x2a1b10 });
    wg.moveTo(-10.4, -33.7).lineTo(-10.4, 33.7).stroke({ width: 1.3, color: 0xf4ecd9, alpha: 0.85 });
    wg.moveTo(-10, 0).lineTo(26, 0).stroke({ width: 2.4, color: 0xc9b48a });
    wg.poly([26, -4.5, 37, 0, 26, 4.5]).fill(pal.accentBright).stroke({ width: 1.2, color: pal.armorDark });
    wg.poly([-10, 0, -4, -4, -2, 0, -4, 4]).fill(pal.accent);
  }
  weapon.rotation = weaponRot;
  weapon.addChild(wg);
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.055, rotFreq: 2.3, rotPhase: 0.3, yAmp: 1, yFreq: 2.1 },
    { attack: { rot: weaponAttackRot }, cast: { rot: weaponCastRot }, hit: { rot: -0.16 } },
  );

  // ---- 流派粒子：余烬火花 / 霜雾 / 雷弧 / 暗影 / 林间微光 ----
  if (pal.weapon === 'sword') {
    const sparksA = makePart('extra', 40, -40);
    sparksA.addChild(makeMotes([[0, 0, 3, 5], [8, -8, 2.2, 3.6], [-4, -10, 2, 3.2]], pal.accent, pal.accentBright));
    upper.addChild(sparksA);
    reg.add(sparksA, { yAmp: 3.5, yFreq: 2.6, xAmp: 1.4, xFreq: 1.7, alphaAmp: 0.55, alphaFreq: 5.2, rotAmp: 0.2, rotFreq: 1.6 });
    const sparksB = makePart('extra', -34, 26);
    sparksB.addChild(makeMotes([[0, 0, 2.4, 4], [6, -5, 1.8, 3]], pal.accent, pal.accentBright));
    upper.addChild(sparksB);
    reg.add(sparksB, { yAmp: 3, yFreq: 2.1, yPhase: 1.6, alphaAmp: 0.6, alphaFreq: 4.4, alphaPhase: 1.1 });
  } else if (pal.weapon === 'spear') {
    const shards = makePart('extra', 50, -34);
    shards.addChild(makeMotes([[0, 0, 3, 5.5], [8, 8, 2.2, 4], [-6, 10, 1.8, 3.4]], pal.accent, pal.accentBright));
    upper.addChild(shards);
    reg.add(shards, { orbit: 6, orbitSpeed: 1.6, orbitPhase: 0.4, orbitSquash: 0.7, alphaAmp: 0.4, alphaFreq: 2.8, rotAmp: 0.3, rotFreq: 1.4 });
    const mist = makePart('extra', -30, 44);
    mist.addChild(paint((g) => {
      g.circle(0, 0, 9).fill({ color: pal.accent, alpha: 0.2 });
      g.circle(-11, 5, 7).fill({ color: pal.accentBright, alpha: 0.16 });
      g.circle(9, 6, 6).fill({ color: pal.accent, alpha: 0.18 });
    }));
    upper.addChild(mist);
    reg.add(mist, { xAmp: 4, xFreq: 0.9, alphaAmp: 0.5, alphaFreq: 1.8 });
  } else if (pal.weapon === 'hammer') {
    const bolt = makePart('extra', 42, -44);
    bolt.addChild(paint((g) => {
      g.poly([2, -12, -5, -1, 0, -1, -3, 9, 6, -3, 1, -3]).fill(pal.accentBright);
      g.poly([12, 2, 7, 10, 10, 10, 8, 18, 15, 8, 11, 8]).fill(pal.accent);
      g.circle(-8, -4, 2.4).fill(pal.accentBright);
    }));
    upper.addChild(bolt);
    reg.add(bolt, { alphaAmp: 0.7, alphaFreq: 7, rotAmp: 0.12, rotFreq: 1.5, yAmp: 2.5, yFreq: 1.8 });
    const motes = makePart('extra', -28, 28);
    motes.addChild(makeMotes([[0, 0, 2.4, 4], [6, -5, 1.8, 3]], pal.accent, pal.accentBright));
    upper.addChild(motes);
    reg.add(motes, { yAmp: 3, yFreq: 2.2, yPhase: 1.2, alphaAmp: 0.5, alphaFreq: 4 });
  } else if (pal.weapon === 'daggers') {
    const wisps = makePart('extra', -36, 20);
    wisps.addChild(paint((g) => {
      g.ellipse(0, 0, 8, 3.6).fill({ color: pal.accent, alpha: 0.45 });
      g.ellipse(-4, 7, 5, 2.4).fill({ color: pal.accentBright, alpha: 0.35 });
    }));
    upper.addChild(wisps);
    reg.add(wisps, { rotAmp: 0.3, rotFreq: 1.6, yAmp: 3, yFreq: 2, alphaAmp: 0.5, alphaFreq: 2.6 });
    const motes = makePart('extra', 44, -36);
    motes.addChild(makeMotes([[0, 0, 2.4, 4], [7, -6, 1.8, 3]], pal.accent, pal.accentBright));
    upper.addChild(motes);
    reg.add(motes, { yAmp: 3.2, yFreq: 2.4, yPhase: 0.8, alphaAmp: 0.55, alphaFreq: 4.2 });
  } else {
    const motes = makePart('extra', 46, -10);
    motes.addChild(makeMotes([[0, 0, 2.4, 3.6], [5, -6, 1.8, 2.8]], pal.accent, pal.accentBright));
    upper.addChild(motes);
    reg.add(motes, { xAmp: 2.4, xFreq: 1.6, yAmp: 2.4, yFreq: 2.2, alphaAmp: 0.5, alphaFreq: 3.4 });
    const dust = makePart('extra', -32, 30);
    dust.addChild(paint((g) => {
      g.circle(0, 0, 5).fill({ color: pal.accent, alpha: 0.25 });
      g.circle(9, 5, 3.4).fill({ color: pal.accentBright, alpha: 0.25 });
    }));
    upper.addChild(dust);
    reg.add(dust, { xAmp: 3.5, xFreq: 1.1, alphaAmp: 0.5, alphaFreq: 2.2 });
  }

  // ---- 攻击弧光 / 流光、受击闪白与施法光环 ----
  let strike: Container;
  let strikeX = 8;
  let strikeY = -8;
  let strikeTravel = 26;
  let strikeSpin = 0.95;
  let lunge = 26;
  if (pal.weapon === 'spear') {
    strike = makeStreakStrike(pal.accent, pal.accentBright, 76);
    strikeX = 16; strikeY = -16; strikeTravel = 44; strikeSpin = 0.06; lunge = 36;
  } else if (pal.weapon === 'bow') {
    strike = makeStreakStrike(pal.accent, pal.accentBright, 66);
    strikeX = 18; strikeY = -10; strikeTravel = 36; strikeSpin = 0.04; lunge = 14;
  } else if (pal.weapon === 'hammer') {
    strike = makeSlashStrike(66, pal.accent, pal.accentBright, 17);
    strikeX = 8; strikeY = -10; strikeTravel = 22; strikeSpin = 1.05; lunge = 22;
  } else if (pal.weapon === 'daggers') {
    strike = makeSlashStrike(52, pal.accent, pal.accentBright, 10);
    strikeX = 8; strikeY = -6; strikeTravel = 24; strikeSpin = 1.15; lunge = 28;
  } else {
    strike = makeSlashStrike(58, pal.accent, pal.accentBright, 13);
    strikeX = 8; strikeY = -8; strikeTravel = 26; strikeSpin = 1.0; lunge = 26;
  }
  strike.position.set(strikeX, strikeY);
  root.addChild(strike);

  const flash = makeFlash([[0, 2, 30, 36], [2, -40, 20, 20], [30, -22, 26, 26]]);
  root.addChild(flash);

  const glow = makeCastGlow(pal.accent, pal.accentBright, 46);
  glow.position.set(2, 4);
  root.addChild(glow);

  return createActor(view, root, {
    dir: 1,
    baseScale: 1,
    lunge,
    attackLean: 0.075,
    hitLean: 0.16,
    hitKnock: 6,
    castRise: 3,
    parts: reg.list,
    strike,
    strikeTravel,
    strikeSpin,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 尖塔信徒：深紫兜帽长袍、发光独眼与面具、手持蜡烛与匕首，佝偻站姿
// ---------------------------------------------------------------------------

// 构建尖塔信徒（普通敌人）。
function buildSpireCultist(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const robe = applyColor(0x4b2d78, options.color, 0.45);
  const robeDark = darken(robe, 0.55);
  const robeLight = lighten(applyColor(0x8a5fd0, options.color, 0.35), 0.12);
  const accent = applyColor(0xc77dff, options.color, 0.5);
  const accentBright = lighten(accent, 0.45);
  const mask = 0xd9cfe6;
  const candleFlame = 0xffd166;
  const candleHot = 0xfff2b8;
  const skin = 0xcbb6dd;

  const reg = makeRegistry();
  const { view, root } = createStage('spireCultist', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(30, 7, 0.4));
  root.addChild(shadow);
  reg.add(shadow);

  // 长袍下露出的双脚
  const feet = makePart('feet');
  feet.addChild(paint((g) => {
    g.ellipse(-10, 54, 8, 4).fill(0x1a1428).stroke({ width: 1.4, color: 0x0b0812, alpha: 0.6 });
    g.ellipse(10, 54, 8, 4).fill(0x1a1428).stroke({ width: 1.4, color: 0x0b0812, alpha: 0.6 });
  }));
  root.addChild(feet);
  reg.add(feet);

  // 上身：佝偻着缓慢起伏
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 1.6, yFreq: 2.3, rotAmp: 0.025, rotFreq: 1.3, syAmp: 0.012, scaleFreq: 2.3 });

  // 长袍主体
  const body = makePart('body');
  body.addChild(paint((g) => {
    // 肩背隆起（佝偻）
    g.ellipse(-16, -14, 14, 12).fill(robe).stroke({ width: 1.8, color: robeDark });
    g.moveTo(-16, -12)
      .quadraticCurveTo(-30, 4, -34, 46)
      .quadraticCurveTo(-26, 54, -16, 50)
      .quadraticCurveTo(-8, 57, 2, 50)
      .quadraticCurveTo(10, 57, 18, 50)
      .quadraticCurveTo(27, 54, 31, 45)
      .quadraticCurveTo(28, 10, 18, -10)
      .quadraticCurveTo(0, -18, -16, -12)
      .closePath().fill(robe).stroke({ width: 2, color: robeDark });
    // 前襟浅色布面
    g.moveTo(0, -12).lineTo(9, 48).lineTo(-1, 48).lineTo(-8, -12).closePath().fill({ color: robeLight, alpha: 0.3 });
    // 麻绳腰带与发光符扣
    g.roundRect(-23, 15, 47, 6, 3).fill(0x2a1f3a).stroke({ width: 1.3, color: 0x140e20 });
    g.circle(4, 18, 3.6).fill(accent);
    g.circle(4, 18, 1.5).fill(accentBright);
    // 下摆符纹饰边
    g.moveTo(-33, 44).quadraticCurveTo(0, 52, 30, 43).stroke({ width: 2, color: accent, alpha: 0.55, cap: 'round' });
    // 前臂袖口（伸向蜡烛）
    g.moveTo(10, -2).quadraticCurveTo(18, 0, 22, 4).stroke({ width: 9, color: robeDark, cap: 'round' });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.05 }, cast: { rot: -0.04 } });

  // 兜帽头部：独眼与半截面具
  const head = makePart('head', 10, -28);
  head.addChild(paint((g) => {
    // 兜帽尖角与主体
    g.poly([-12, -12, -24, -28, -2, -20]).fill(robe).stroke({ width: 1.8, color: robeDark });
    g.circle(0, -2, 17).fill(robe).stroke({ width: 2, color: robeDark });
    // 帽沿与暗影面部
    g.ellipse(6, 1, 10.5, 11).fill(robeLight);
    g.ellipse(6, 1, 8, 9).fill(0x120a1e);
    // 发光独眼
    g.circle(7, -1, 4.2).fill(accent);
    g.circle(7, -1, 2).fill(accentBright);
    g.circle(8.2, -2.2, 0.9).fill(0xffffff);
    // 半截骨白面具
    g.poly([1, 5, 13, 4, 11, 12, 5, 13]).fill({ color: mask, alpha: 0.9 }).stroke({ width: 1.1, color: 0x6a5a7a });
    g.moveTo(6, 6).lineTo(6, 11).stroke({ width: 1, color: 0x3a2f4a });
    g.moveTo(9.4, 6).lineTo(9.4, 11).stroke({ width: 1, color: 0x3a2f4a });
    // 兜帽高光
    g.arc(-1, -3, 16, -2.5, -0.7).stroke({ width: 2.4, color: robeLight, alpha: 0.55, cap: 'round' });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.05, rotFreq: 1.6, yAmp: 0.8, yFreq: 1.6 }, { attack: { rot: 0.08 }, cast: { rot: -0.07 }, hit: { rot: -0.16 } });

  // 主手：锈蚀匕首（前伸下垂，刀尖探出烛光之外）
  const weapon = makePart('weapon', 20, 6);
  weapon.rotation = -0.35;
  weapon.addChild(paint((g) => {
    g.roundRect(-7, -3, 11, 6, 2.5).fill(0x2a1f30).stroke({ width: 1.2, color: 0x120c1a });
    g.roundRect(3, -6, 4, 12, 2).fill(0x8a7a96);
    g.poly([7, -4, 24, -6, 40, 0, 26, 5, 7, 4]).fill(0xc4bdd4).stroke({ width: 1.4, color: 0x4a4260 });
    g.moveTo(10, 0).lineTo(33, 0).stroke({ width: 1.5, color: accent, alpha: 0.85 });
    g.poly(diamondPoints(32, -3, 2.2, 3.2)).fill(accentBright);
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.07, rotFreq: 2.3, rotPhase: 0.4 },
    { attack: { rot: 0.95 }, cast: { rot: -0.45 }, hit: { rot: -0.16 } },
  );

  // 副手：蜡烛与摇曳烛火
  const candle = makePart('offhand', 30, 4);
  candle.addChild(paint((g) => {
    // 袖口与手掌
    g.moveTo(-8, 8).quadraticCurveTo(-2, 2, 1, -5).stroke({ width: 9, color: robeDark, cap: 'round' });
    g.circle(2, -7, 4.6).fill(skin).stroke({ width: 1.2, color: 0x6a5a7a });
    // 烛身与蜡泪
    g.roundRect(-1, -27, 6, 19, 2).fill(0xe8dcc0).stroke({ width: 1.2, color: 0xa89a7a });
    g.ellipse(-0.5, -13, 2.2, 4).fill(0xe8dcc0);
    // 烛火与光晕
    g.circle(2, -32, 13).fill({ color: candleFlame, alpha: 0.15 });
    g.circle(2, -33, 7.5).fill({ color: candleFlame, alpha: 0.2 });
    g.poly([2, -41, 6.4, -33, 2, -27, -2.4, -33]).fill(candleFlame);
    g.poly([2, -38, 4.2, -33, 2, -29, -0.2, -33]).fill(candleHot);
  }));
  upper.addChild(candle);
  reg.add(
    candle,
    { rotAmp: 0.08, rotFreq: 2.7, rotPhase: 0.2, yAmp: 1, yFreq: 2.7 },
    { attack: { rot: 0.35 }, cast: { rot: -0.35, sx: 0.1, sy: 0.1 }, hit: { rot: -0.28 } },
  );

  // 周身紫色残光
  const motes = makePart('extra', 2, -42);
  motes.addChild(makeMotes([[0, 0, 2.4, 4.4], [8, 6, 1.8, 3.4], [-7, 4, 1.6, 3]], accent, accentBright));
  upper.addChild(motes);
  reg.add(motes, { orbit: 10, orbitSpeed: 1.4, orbitPhase: 0.3, orbitSquash: 0.8, alphaAmp: 0.5, alphaFreq: 3.2 });

  const lowerMotes = makePart('extra', -26, 34);
  lowerMotes.addChild(makeMotes([[0, 0, 2, 3.6], [5, -6, 1.6, 2.8]], accent, accentBright));
  upper.addChild(lowerMotes);
  reg.add(lowerMotes, { yAmp: 3, yFreq: 2.1, alphaAmp: 0.55, alphaFreq: 4.1, alphaPhase: 0.8 });

  // 攻击弧光、受击闪白与施法光环
  const strike = makeSlashStrike(50, accent, accentBright, 10);
  strike.position.set(6, -6);
  root.addChild(strike);
  const flash = makeFlash([[0, 4, 28, 38], [12, -28, 20, 20]]);
  root.addChild(flash);
  const glow = makeCastGlow(accent, accentBright, 44);
  glow.position.set(4, 6);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1.15,
    offsetY: 58 * (1 - 1.15),
    lunge: 22,
    attackLean: 0.08,
    hitLean: 0.15,
    hitKnock: 5,
    castRise: 3,
    parts: reg.list,
    strike,
    strikeTravel: 24,
    strikeSpin: 1.0,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 巨口兽：低伏的圆滚野兽，大嘴尖牙、背刺与触须、发光竖瞳
// ---------------------------------------------------------------------------

// 构建巨口兽（普通敌人）。
function buildMawBeast(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const hide = applyColor(0x4e6b52, options.color, 0.4);
  const hideDark = darken(hide, 0.55);
  const hideLight = lighten(hide, 0.32);
  const belly = mixColor(hide, 0xd8c98a, 0.55);
  const maw = 0x2a0c16;
  const gum = 0xc2485a;
  const teeth = 0xf6eedb;
  const eye = 0xffc857;
  const eyeHot = 0xfff2b8;
  const accent = applyColor(0xff7a5c, options.color, 0.35);

  const reg = makeRegistry();
  const { view, root } = createStage('mawBeast', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(48, 9, 0.42));
  root.addChild(shadow);
  reg.add(shadow);

  // 三只短粗的爪足（固定在地面）
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    for (const [lx, ly] of [[-26, 40], [-2, 44], [24, 40]] as const) {
      g.roundRect(lx - 6, ly, 12, 18, 5).fill(hideDark).stroke({ width: 1.6, color: darken(hideDark, 0.4) });
      g.poly([lx - 6, 55, lx - 9, 58, lx - 2, 57]).fill(teeth);
      g.poly([lx - 1, 56, lx + 1, 58, lx + 4, 56]).fill(teeth);
    }
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：低伏呼吸
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 2.4, yFreq: 2.5, syAmp: 0.025, scaleFreq: 2.5, rotAmp: 0.018, rotFreq: 2.5 });

  // 触须（画在身体后面，只露出外侧）
  const tentacles = makePart('extra', -34, 8);
  tentacles.addChild(paint((g) => {
    g.moveTo(2, 4).quadraticCurveTo(-12, 8, -16, 22).quadraticCurveTo(-18, 30, -10, 34).stroke({ width: 7, color: hide, cap: 'round' });
    g.moveTo(4, -6).quadraticCurveTo(-8, -14, -18, -8).quadraticCurveTo(-24, -4, -24, 4).stroke({ width: 6, color: hideDark, cap: 'round' });
    g.circle(-10, 34, 4).fill(hideLight);
    g.circle(-24, 4, 3.2).fill(hideLight);
  }));
  upper.addChild(tentacles);
  reg.add(tentacles, { rotAmp: 0.12, rotFreq: 1.7, rotPhase: 0.5, yAmp: 1.4, yFreq: 1.7 });

  // 背刺（画在身体后面，只露出刺尖）
  const spines = makePart('extra', -10, -26);
  spines.addChild(paint((g) => {
    const spikes: Array<[number, number, number]> = [[-24, 8, 22], [-12, 2, 30], [2, 0, 26], [14, 4, 18]];
    for (const [sx, sy, h] of spikes) {
      g.poly([sx - 7, sy + 4, sx, sy - h, sx + 7, sy + 4]).fill(hideDark).stroke({ width: 1.5, color: darken(hideDark, 0.4) });
      g.poly([sx - 2, sy, sx, sy - h + 4, sx + 2, sy]).fill({ color: hideLight, alpha: 0.55 });
    }
  }));
  upper.addChild(spines);
  reg.add(spines, { rotAmp: 0.05, rotFreq: 2.2, rotPhase: 1.1 });

  // 圆滚滚的身体
  const body = makePart('body', 0, 8);
  body.addChild(paint((g) => {
    g.ellipse(0, 0, 50, 38).fill(hide).stroke({ width: 2.4, color: hideDark });
    g.ellipse(8, 12, 34, 22).fill({ color: belly, alpha: 0.55 });
    g.arc(0, 0, 44, -2.6, -1.2).stroke({ width: 5, color: hideLight, alpha: 0.35, cap: 'round' });
    // 背部斑纹
    g.circle(-26, -10, 6).fill({ color: hideDark, alpha: 0.55 });
    g.circle(-12, -22, 4.5).fill({ color: hideDark, alpha: 0.5 });
    g.circle(4, -26, 5.5).fill({ color: hideDark, alpha: 0.45 });
    // 腹部褶皱
    g.moveTo(-12, 24).quadraticCurveTo(8, 30, 28, 22).stroke({ width: 2, color: hideDark, alpha: 0.4, cap: 'round' });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.04, sx: 0.03, sy: 0.03 } });

  // 大嘴：口腔 + 可开合的上、下颚
  const mawNode = makePart('jaw', 30, 8);
  mawNode.addChild(paint((g) => {
    // 口腔与舌头
    g.poly([-16, -14, 8, -18, 28, -9, 32, 2, 24, 13, 2, 17, -16, 12]).fill(maw);
    g.ellipse(4, 9, 15, 5).fill({ color: gum, alpha: 0.92 });
  }));

  // 上颚：以口腔后上缘为铰链的容器，待机轻微开合
  const jawTop = makePart('jawTop', -12, -10);
  jawTop.rotation = -0.14;
  jawTop.addChild(paint((g) => {
    g.moveTo(-6, -10).quadraticCurveTo(12, -20, 30, -14).quadraticCurveTo(38, -9, 34, -5).lineTo(-4, -3).closePath().fill(hide).stroke({ width: 2, color: hideDark });
    for (const tx of [0, 8, 16, 24]) {
      g.poly([tx, -3, tx + 4, 8, tx + 8, -3]).fill(teeth).stroke({ width: 1, color: 0xa89a7a });
    }
    g.poly([30, -5, 34, 10, 38, -6]).fill(teeth).stroke({ width: 1.2, color: 0xa89a7a });
  }));
  mawNode.addChild(jawTop);
  reg.add(
    jawTop,
    { rotAmp: 0.06, rotFreq: 2.8, rotPhase: 0 },
    { attack: { rot: -0.3 }, cast: { rot: -0.18 }, hit: { rot: 0.12 } },
  );

  // 下颚：以口腔后下缘为铰链，与上颚反相开合
  const jawBottom = makePart('jawBottom', -12, 10);
  jawBottom.rotation = 0.16;
  jawBottom.addChild(paint((g) => {
    g.moveTo(-6, 8).quadraticCurveTo(10, 18, 28, 12).quadraticCurveTo(36, 8, 30, 4).lineTo(-4, 2).closePath().fill(hide).stroke({ width: 2, color: hideDark });
    for (const tx of [2, 10, 18, 26]) {
      g.poly([tx, 4, tx + 3.6, -6, tx + 7, 4]).fill(teeth).stroke({ width: 1, color: 0xa89a7a });
    }
  }));
  mawNode.addChild(jawBottom);
  reg.add(
    jawBottom,
    { rotAmp: 0.07, rotFreq: 2.8, rotPhase: Math.PI },
    { attack: { rot: 0.34 }, cast: { rot: 0.2 }, hit: { rot: -0.12 } },
  );
  upper.addChild(mawNode);

  // 发光竖瞳
  const eyes = makePart('eyes', 24, -18);
  eyes.addChild(paint((g) => {
    g.circle(0, 0, 11).fill({ color: eye, alpha: 0.18 });
    g.ellipse(0, 0, 5.4, 4.4).fill(eye);
    g.ellipse(1, 0.4, 1.6, 3.2).fill(0x2a1608);
    g.ellipse(-12, -3, 4.4, 3.8).fill(eye);
    g.ellipse(-11.4, -2.8, 1.3, 2.8).fill(0x2a1608);
    g.circle(1.6, -1.4, 1.2).fill(eyeHot);
  }));
  upper.addChild(eyes);
  reg.add(
    eyes,
    { syAmp: 0.08, scaleFreq: 2.4, alphaAmp: 0.12, alphaFreq: 2.4 },
    { attack: { sy: 0.3, sx: 0.15 }, cast: { sx: 0.3, sy: 0.3 } },
  );

  // 嘴前飞溅的唾液光点
  const spit = makePart('extra', 64, 4);
  spit.addChild(makeMotes([[0, 0, 2.6, 4], [7, -7, 2, 3.2], [3, 8, 1.8, 3]], accent, eyeHot));
  upper.addChild(spit);
  reg.add(spit, { xAmp: 3, xFreq: 1.4, yAmp: 2.2, yFreq: 2.6, alphaAmp: 0.5, alphaFreq: 3.6 });

  // 攻击弧光、受击闪白与施法光环
  const strike = makeSlashStrike(56, accent, eyeHot, 12);
  strike.position.set(26, 0);
  root.addChild(strike);
  const flash = makeFlash([[0, 6, 48, 42], [28, -8, 28, 28]]);
  root.addChild(flash);
  const glow = makeCastGlow(accent, eyeHot, 52);
  glow.position.set(4, 6);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 28,
    attackLean: 0.1,
    hitLean: 0.12,
    hitKnock: 7,
    castRise: 2,
    parts: reg.list,
    strike,
    strikeTravel: 22,
    strikeSpin: 0.85,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 投刃贼：瘦削蒙面盗贼，头巾与红围巾、腰挂飞刀、反握飞刀随时抛出
// ---------------------------------------------------------------------------

// 三把飞刀扇形齐射的流光（朝 +x 前方，用于投刃贼的攻击）。
function makeKnifeVolleyStrike(color: number, hot: number): Container {
  const node = new Container();
  node.visible = false;
  node.addChild(paint((g) => {
    for (const dy of [-12, 0, 12]) {
      // 尾迹
      g.moveTo(-30, dy).lineTo(-10, dy).stroke({ width: 2.8, color, alpha: 0.5, cap: 'round' });
      // 刀柄与刀身
      g.roundRect(-12, dy - 1.4, 8, 2.8, 1).fill(0x3a2a1e);
      g.poly([-4, dy - 3, 14, dy - 1.2, 24, dy, 14, dy + 1.2, -4, dy + 3]).fill(0xdbe3f0).stroke({ width: 1, color: 0x6b7890 });
      g.moveTo(0, dy).lineTo(18, dy).stroke({ width: 1.2, color: hot, alpha: 0.85 });
    }
    g.poly(diamondPoints(28, -14, 2.4, 3.6)).fill(hot);
    g.poly(diamondPoints(10, 14, 2, 3)).fill(color);
  }));
  (node as NamedPartContainer).deckPart = 'strike';
  return node;
}

// 构建投刃贼（普通敌人）。
function buildKnifeThrower(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const cloth = applyColor(0x2e3a4f, options.color, 0.4);
  const clothDark = darken(cloth, 0.55);
  const clothLight = lighten(cloth, 0.35);
  const scarf = applyColor(0xc0392b, options.color, 0.3);
  const scarfDark = darken(scarf, 0.5);
  const scarfLight = lighten(scarf, 0.35);
  const steel = 0xdbe3f0;
  const steelDark = 0x6b7890;
  const skin = 0xe6b98f;
  const accent = applyColor(COLORS.teal, options.color, 0.35);
  const accentBright = lighten(accent, 0.55);

  const reg = makeRegistry();
  const { view, root } = createStage('knifeThrower', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(30, 6.5, 0.4));
  root.addChild(shadow);
  reg.add(shadow);

  // 屈膝宽站姿的双腿与短靴
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.moveTo(-14, 26).lineTo(-2, 26).lineTo(-8, 52).lineTo(-22, 52).closePath().fill(clothDark).stroke({ width: 1.6, color: OUTLINE, alpha: 0.5 });
    g.moveTo(2, 26).lineTo(15, 26).lineTo(19, 52).lineTo(6, 52).closePath().fill(cloth).stroke({ width: 1.6, color: OUTLINE, alpha: 0.5 });
    g.circle(-8, 38, 4.6).fill(clothLight);
    g.circle(10, 38, 4.6).fill(clothLight);
    g.roundRect(-24, 50, 18, 8, 3).fill(0x261c18).stroke({ width: 1.4, color: 0x120c0a });
    g.roundRect(5, 51, 20, 7, 3).fill(0x261c18).stroke({ width: 1.4, color: 0x120c0a });
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：微微前倾的戒备姿态
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 1.5, yFreq: 2.4, rotAmp: 0.03, rotFreq: 1.5, xAmp: 0.8, xFreq: 1.5 });

  // 红围巾飘带（挂在后颈，向后飘动）
  const cloak = makePart('cloak', -10, -14);
  cloak.addChild(paint((g) => {
    g.moveTo(2, 0).bezierCurveTo(-12, -4, -24, 4, -34, 16).bezierCurveTo(-22, 14, -12, 12, -2, 8).closePath().fill(scarf).stroke({ width: 1.6, color: scarfDark });
    g.moveTo(0, 8).bezierCurveTo(-12, 8, -22, 16, -28, 28).bezierCurveTo(-18, 24, -8, 22, 2, 16).closePath().fill(scarfDark);
    g.moveTo(-4, 2).bezierCurveTo(-14, 0, -22, 6, -30, 12).stroke({ width: 1.6, color: scarfLight, alpha: 0.6, cap: 'round' });
  }));
  upper.addChild(cloak);
  reg.add(
    cloak,
    { rotAmp: 0.1, rotFreq: 2.1, rotPhase: 0.5 },
    { attack: { rot: -0.25 }, cast: { rot: -0.08 }, hit: { rot: 0.2 } },
  );

  // 躯干、皮带与腰挂飞刀
  const body = makePart('body', 0, 2);
  body.addChild(paint((g) => {
    g.moveTo(-13, -20).lineTo(12, -20).quadraticCurveTo(14, 0, 10, 22).lineTo(-9, 22).quadraticCurveTo(-14, 0, -13, -20).closePath().fill(cloth).stroke({ width: 2, color: clothDark });
    // 皮甲胸片
    g.moveTo(-9, -16).lineTo(9, -16).lineTo(7, 6).lineTo(-6, 6).closePath().fill({ color: clothLight, alpha: 0.4 });
    // 斜挎皮带
    g.moveTo(-10, -16).lineTo(10, 10).stroke({ width: 4, color: 0x6b4a2f });
    g.moveTo(-10, -16).lineTo(10, 10).stroke({ width: 1.4, color: 0x2a1c12, alpha: 0.6 });
    // 腰带与铜扣
    g.roundRect(-13, 13, 26, 7, 3).fill(0x3a2a1e).stroke({ width: 1.3, color: 0x1c130f });
    g.roundRect(-2, 14, 7, 5, 2).fill(accent);
    // 腰挂飞刀 ×3
    for (let i = 0; i < 3; i += 1) {
      const kx = -9 + i * 6;
      g.roundRect(kx, 17, 3.4, 6, 1).fill(0x3a2a1e);
      g.poly([kx - 0.8, 23, kx + 1.7, 34, kx + 4.2, 23]).fill(steel).stroke({ width: 1, color: steelDark });
    }
    // 持反握飞刀的手臂（前伸）
    g.moveTo(9, -14).lineTo(17, -8).stroke({ width: 7, color: clothDark, cap: 'round' });
    g.circle(19, -7, 4.6).fill(skin).stroke({ width: 1.2, color: 0x8a6440 });
    // 副手手臂（斜伸向前下方）
    g.moveTo(7, -8).lineTo(13, 2).stroke({ width: 7, color: cloth, cap: 'round' });
    g.circle(15, 4, 4.4).fill(skin).stroke({ width: 1.2, color: 0x8a6440 });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.05 }, cast: { rot: -0.05 } });

  // 头部：红头巾、眼罩布条、蒙面巾与飘带
  const head = makePart('head', 3, -32);
  head.addChild(paint((g) => {
    // 头巾结带
    g.poly([-11, -8, -26, -15, -21, -5, -31, 0, -11, 0]).fill(scarf).stroke({ width: 1.5, color: scarfDark });
    // 头巾与面部
    g.circle(0, -2, 14.5).fill(scarf).stroke({ width: 2, color: scarfDark });
    g.ellipse(3, 4, 10.5, 9).fill(skin);
    // 眼罩布条
    g.roundRect(-8, -2, 23, 7, 3).fill(0x1b2230);
    // 双眼
    g.ellipse(2.5, 1.4, 2.4, 1.9).fill(0xf4f8ff);
    g.ellipse(9.5, 1.4, 2.4, 1.9).fill(0xf4f8ff);
    g.circle(3.3, 1.5, 1.1).fill(0x1b2230);
    g.circle(10.3, 1.5, 1.1).fill(0x1b2230);
    g.moveTo(-4, -3).lineTo(12, -4).stroke({ width: 1.8, color: 0x10151f, cap: 'round' });
    // 蒙面巾
    g.ellipse(3, 9, 8.5, 5).fill(scarf).stroke({ width: 1.3, color: scarfDark });
    g.moveTo(-2, 7).quadraticCurveTo(4, 10, 10, 7).stroke({ width: 1.2, color: scarfLight, alpha: 0.6, cap: 'round' });
    // 头巾高光
    g.arc(0, -2, 13.5, -2.4, -0.7).stroke({ width: 2.2, color: scarfLight, alpha: 0.65, cap: 'round' });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.045, rotFreq: 1.8, yAmp: 0.8, yFreq: 1.8 }, { attack: { rot: 0.06 }, cast: { rot: -0.05 }, hit: { rot: -0.15 } });

  // 主手：反握飞刀
  const weapon = makePart('weapon', 20, -6);
  weapon.rotation = 0.9;
  weapon.addChild(paint((g) => {
    g.roundRect(-7, -2.6, 12, 5.2, 2).fill(0x3a2a1e).stroke({ width: 1.2, color: 0x1c130f });
    g.circle(-8, 0, 2.8).stroke({ width: 1.8, color: steel });
    g.roundRect(4, -4, 3, 8, 1).fill(steelDark);
    g.poly([7, -3.4, 20, -1.8, 27, 0, 20, 1.8, 7, 3.4]).fill(steel).stroke({ width: 1.3, color: steelDark });
    g.moveTo(10, 0).lineTo(23, 0).stroke({ width: 1.1, color: accent, alpha: 0.9 });
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.07, rotFreq: 2.5, rotPhase: 0.5 },
    { attack: { rot: -1.25 }, cast: { rot: -0.45 }, hit: { rot: 0.18 } },
  );

  // 副手：另一把前指飞刀
  const offhand = makePart('offhand', 18, 6);
  offhand.rotation = -0.1;
  offhand.addChild(paint((g) => {
    g.roundRect(-2, -2.6, 8, 5.2, 2).fill(0x3a2a1e);
    g.poly([6, -3.4, 24, -1.6, 32, 0, 24, 1.6, 6, 3.4]).fill(steel).stroke({ width: 1.3, color: steelDark });
    g.moveTo(9, 0).lineTo(27, 0).stroke({ width: 1.1, color: accent, alpha: 0.9 });
    g.poly(diamondPoints(30, -3.4, 1.8, 2.8)).fill(accentBright);
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.07, rotFreq: 2.2, rotPhase: 1.3, yAmp: 1.2, yFreq: 2.2 },
    { attack: { rot: 0.2, x: 4 }, cast: { rot: -0.35 }, hit: { x: -3 } },
  );

  // 刀锋微光
  const glint = makePart('extra', 38, 2);
  glint.addChild(makeMotes([[0, 0, 2.2, 3.6], [6, -8, 1.8, 3]], accent, accentBright));
  upper.addChild(glint);
  reg.add(glint, { alphaAmp: 0.6, alphaFreq: 4.2, yAmp: 2.4, yFreq: 2.2, rotAmp: 0.15, rotFreq: 1.4 });

  // 三刀齐射流光、受击闪白与施法光环
  const strike = makeKnifeVolleyStrike(accent, accentBright);
  strike.position.set(14, -6);
  root.addChild(strike);
  const flash = makeFlash([[0, 4, 26, 36], [3, -32, 19, 19], [26, 0, 22, 24]]);
  root.addChild(flash);
  const glow = makeCastGlow(accent, accentBright, 42);
  glow.position.set(4, 4);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1.12,
    offsetY: 58 * (1 - 1.12),
    lunge: 28,
    attackLean: 0.08,
    hitLean: 0.15,
    hitKnock: 6,
    castRise: 3,
    parts: reg.list,
    strike,
    strikeTravel: 44,
    strikeSpin: 0.02,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 尖塔骑士（精英）：重甲、带角与羽饰头盔、紫色披风与塔盾、大剑
// ---------------------------------------------------------------------------

// 构建尖塔骑士（精英敌人，体型比普通敌人更大一圈）。
function buildEliteKnight(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const armor = applyColor(0x4a4f66, options.color, 0.35);
  const armorDark = darken(armor, 0.55);
  const armorLight = lighten(armor, 0.35);
  const cloth = applyColor(0x5b3fa8, options.color, 0.35);
  const clothDark = darken(cloth, 0.55);
  const clothLight = lighten(cloth, 0.35);
  const accent = applyColor(COLORS.violet, options.color, 0.4);
  const accentBright = lighten(accent, 0.55);
  const gold = 0xd9b36a;
  const goldBright = 0xffe2a1;
  const bone = 0xe8dcc0;

  const reg = makeRegistry();
  const { view, root } = createStage('eliteKnight', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(42, 9, 0.44));
  root.addChild(shadow);
  reg.add(shadow);

  // 重甲双腿与铁靴（固定在地面）
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.moveTo(-28, 28).lineTo(-8, 28).lineTo(-12, 52).lineTo(-30, 52).closePath().fill(armorDark).stroke({ width: 1.8, color: darken(armorDark, 0.4) });
    g.moveTo(4, 28).lineTo(24, 28).lineTo(26, 52).lineTo(6, 52).closePath().fill(armor).stroke({ width: 1.8, color: armorDark });
    // 护膝
    g.ellipse(-18, 42, 8, 7).fill(armor).stroke({ width: 1.5, color: armorDark });
    g.ellipse(14, 42, 8.5, 7.5).fill(armorLight).stroke({ width: 1.5, color: armorDark });
    // 铁靴（脚尖朝前 +x）
    g.roundRect(-32, 49, 24, 9, 4).fill(armorDark).stroke({ width: 1.6, color: darken(armorDark, 0.4) });
    g.roundRect(4, 49, 30, 9, 4).fill(armor).stroke({ width: 1.6, color: armorDark });
    g.roundRect(26, 50, 9, 7, 3).fill(armorLight);
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：厚重盔甲随呼吸缓慢起伏
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 1.9, yFreq: 2.0, syAmp: 0.015, scaleFreq: 2.0, rotAmp: 0.015, rotFreq: 1.0 });

  // 紫色披风（后肩，金色饰边）
  const cloak = makePart('cloak', -16, -22);
  cloak.addChild(paint((g) => {
    g.moveTo(4, -6).bezierCurveTo(-16, -10, -40, 6, -46, 40).bezierCurveTo(-50, 56, -42, 62, -34, 64).bezierCurveTo(-28, 54, -22, 50, -14, 52).bezierCurveTo(-8, 36, -4, 22, 8, 10).closePath().fill(cloth).stroke({ width: 2.2, color: clothDark });
    // 内折阴影与金色饰边
    g.moveTo(-6, 8).bezierCurveTo(-20, 22, -30, 38, -34, 54).stroke({ width: 3, color: clothDark, alpha: 0.6, cap: 'round' });
    g.moveTo(-38, 58).bezierCurveTo(-32, 54, -24, 50, -16, 50).stroke({ width: 2.4, color: gold, alpha: 0.8, cap: 'round' });
    g.moveTo(0, -2).bezierCurveTo(-12, -4, -24, 6, -33, 22).stroke({ width: 3, color: clothLight, alpha: 0.6, cap: 'round' });
  }));
  upper.addChild(cloak);
  reg.add(
    cloak,
    { rotAmp: 0.065, rotFreq: 1.7, rotPhase: 0.4, xAmp: 1.2, xFreq: 1.7, xPhase: 0.4 },
    { attack: { rot: -0.2 }, cast: { rot: 0.08 }, hit: { rot: 0.15 } },
  );

  // 躯干：重甲、胸口紫晶纹章、金色饰条、战袍与厚肩甲
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-28, -20).quadraticCurveTo(-32, 4, -22, 34).lineTo(22, 34).quadraticCurveTo(32, 4, 28, -20).quadraticCurveTo(0, -28, -28, -20).closePath().fill(armor).stroke({ width: 2.2, color: armorDark });
    // 胸甲高光
    g.moveTo(-12, -18).lineTo(12, -18).lineTo(9, 10).lineTo(-6, 10).closePath().fill({ color: armorLight, alpha: 0.45 });
    // 金色 V 形饰条与胸口紫晶纹章
    g.moveTo(-18, -10).lineTo(2, 10).lineTo(20, -10).stroke({ width: 2.4, color: gold, alpha: 0.85, cap: 'round' });
    g.poly(starPoints(1, 3, 4, 9, 4)).fill(accent).stroke({ width: 1.6, color: gold });
    g.circle(1, 3, 2.6).fill(accentBright);
    // 腰带与扣饰
    g.roundRect(-23, 22, 46, 9, 3).fill(clothDark).stroke({ width: 1.5, color: 0x120e22 });
    g.poly(diamondPoints(0, 26.5, 6, 6)).fill(goldBright).stroke({ width: 1.4, color: armorDark });
    // 垂下的战袍布条
    g.poly([-9, 30, 9, 30, 7, 52, 0, 47, -7, 52]).fill(cloth).stroke({ width: 1.6, color: clothDark });
    g.moveTo(0, 32).lineTo(0, 46).stroke({ width: 1.4, color: gold, alpha: 0.8 });
    // 肩甲：后肩与前肩
    g.ellipse(-29, -15, 15, 12).fill(armorDark).stroke({ width: 2, color: darken(armorDark, 0.4) });
    g.ellipse(28, -15, 16, 13).fill(armor).stroke({ width: 2, color: armorDark });
    g.ellipse(28, -16, 10, 7.5).fill({ color: armorLight, alpha: 0.5 });
    g.moveTo(-41, -18).quadraticCurveTo(-29, -28, -15, -20).stroke({ width: 3, color: accent, alpha: 0.85, cap: 'round' });
    g.moveTo(13, -22).quadraticCurveTo(28, -31, 42, -20).stroke({ width: 3, color: accent, alpha: 0.9, cap: 'round' });
    // 肩部尖刺
    g.poly([36, -27, 47, -38, 40, -24]).fill(gold).stroke({ width: 1.4, color: armorDark });
    // 持剑手臂
    g.moveTo(28, -8).lineTo(36, -3).stroke({ width: 10, color: armorDark, cap: 'round' });
    g.circle(36, -3, 6.4).fill(armorLight).stroke({ width: 1.8, color: armorDark });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.03 }, cast: { sy: 0.02 } });

  // 头部：带角重盔与发光双眼
  const head = makePart('head', 2, -46);
  head.addChild(paint((g) => {
    // 颈甲
    g.roundRect(-7, 14, 14, 10, 3).fill(armorDark);
    // 双角：后角与前角
    g.moveTo(-12, -14).quadraticCurveTo(-24, -20, -26, -32).quadraticCurveTo(-18, -26, -6, -20).closePath().fill(bone).stroke({ width: 1.8, color: 0x8a7a5a });
    g.moveTo(8, -16).quadraticCurveTo(22, -22, 24, -34).quadraticCurveTo(14, -26, 0, -22).closePath().fill(bone).stroke({ width: 1.8, color: 0x8a7a5a });
    // 头盔主体
    g.circle(0, -2, 19).fill(armor).stroke({ width: 2.2, color: armorDark });
    // 面甲开口与发光双眼
    g.roundRect(1, -6, 21, 8, 3).fill(0x14121f);
    g.roundRect(5, -4, 4.6, 3.4, 1.2).fill(accentBright);
    g.roundRect(12.5, -4, 5, 3.4, 1.2).fill(accentBright);
    // 眉甲高光与金色额饰
    g.moveTo(-18, -5).quadraticCurveTo(-14, -22, 0, -22).quadraticCurveTo(14, -22, 18, -8).quadraticCurveTo(0, -14, -18, -5).closePath().fill(armorLight);
    g.poly(diamondPoints(1, -13, 4, 5)).fill(goldBright);
    // 面甲下半与呼吸缝
    g.moveTo(-8, 5).lineTo(12, 5).quadraticCurveTo(12, 15, 1, 16).quadraticCurveTo(-10, 15, -8, 5).closePath().fill(armorDark);
    g.moveTo(-2, 9).lineTo(8, 9).stroke({ width: 2, color: 0x0c0a14 });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.035, rotFreq: 1.6, yAmp: 0.8, yFreq: 1.6 }, { attack: { rot: 0.06 }, cast: { rot: -0.05 }, hit: { rot: -0.13 } });

  // 紫色羽饰（盔顶，向后飘）
  const plume = makePart('plume', 0, -16);
  plume.addChild(paint((g) => {
    g.moveTo(0, 2).bezierCurveTo(-4, -10, -20, -20, -36, -18).bezierCurveTo(-24, -14, -12, -4, -6, 6).closePath().fill(cloth).stroke({ width: 1.6, color: clothDark });
    g.moveTo(-2, 0).bezierCurveTo(-10, -10, -22, -16, -32, -17).stroke({ width: 2.4, color: clothLight, alpha: 0.75, cap: 'round' });
    g.moveTo(2, -2).bezierCurveTo(0, -12, -8, -18, -18, -22).bezierCurveTo(-10, -14, -4, -4, 0, 2).closePath().fill(accent);
  }));
  head.addChild(plume);
  reg.add(plume, { rotAmp: 0.09, rotFreq: 2.2, rotPhase: 0.6 }, { attack: { rot: 0.24 }, cast: { rot: -0.08 }, hit: { rot: -0.2 } });

  // 副手：塔盾（紫底金边、紫晶四芒星与顶部尖刺）
  const offhand = makePart('offhand', 16, 8);
  offhand.addChild(paint((g) => {
    g.moveTo(-21, -27).lineTo(21, -27).lineTo(23, 2).quadraticCurveTo(20, 16, 0, 28).quadraticCurveTo(-20, 16, -23, 2).closePath().fill(cloth).stroke({ width: 2.4, color: clothDark });
    g.moveTo(-17, -23).lineTo(17, -23).lineTo(18, 1).quadraticCurveTo(16, 12, 0, 22).quadraticCurveTo(-16, 12, -18, 1).closePath().stroke({ width: 3, color: gold, alpha: 0.85 });
    // 紫晶四芒星与中心亮核
    g.poly(starPoints(0, -2, 4, 11, 4.2)).fill(accent).stroke({ width: 1.6, color: gold });
    g.circle(0, -2, 3).fill(accentBright);
    // 顶部尖刺
    g.poly([-8, -27, -5, -36, 0, -28]).fill(gold);
    g.poly([0, -28, 5, -37, 8, -27]).fill(goldBright);
    // 铆钉
    for (const [x, y] of [[-17, -20], [17, -20], [-17, 4], [17, 4]] as const) g.circle(x, y, 2.2).fill(goldBright);
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.045, rotFreq: 1.8, rotPhase: 1.4, yAmp: 1.3, yFreq: 2.0, yPhase: 0.6 },
    { attack: { rot: 0.15, x: -4 }, cast: { rot: -0.16, x: 4, sx: 0.1, sy: 0.1 }, hit: { rot: -0.16, x: -3 } },
  );

  // 主手：紫色符文大剑
  const weapon = makePart('weapon', 36, -4);
  weapon.rotation = -0.55;
  weapon.addChild(paint((g) => {
    g.roundRect(-12, -4, 20, 8, 3).fill(0x2a2238).stroke({ width: 1.4, color: 0x120e1c });
    g.circle(-13, 0, 5).fill(gold).stroke({ width: 1.4, color: armorDark });
    // 十字护手与金色端头
    g.roundRect(7, -15, 9, 30, 3).fill(armorLight).stroke({ width: 1.8, color: armorDark });
    g.circle(11.5, -15, 3).fill(gold);
    g.circle(11.5, 15, 3).fill(gold);
    // 剑身与紫色符文槽
    g.poly([16, -9.5, 56, -6.5, 72, 0, 56, 6.5, 16, 9.5]).fill(0xcfd6e6).stroke({ width: 1.8, color: 0x5a627a });
    g.poly([16, -5.5, 52, -3.4, 64, 0, 52, 3.4, 16, 5.5]).fill(0xe8edf6);
    g.moveTo(19, 0).lineTo(60, 0).stroke({ width: 3, color: accent, alpha: 0.9 });
    g.moveTo(22, 0).lineTo(58, 0).stroke({ width: 1.2, color: accentBright, alpha: 0.9 });
    g.poly(diamondPoints(38, -7, 2.4, 3.6)).fill(accentBright);
    g.poly(diamondPoints(50, -6, 2, 3)).fill(accentBright);
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.05, rotFreq: 2.2, rotPhase: 0.3, yAmp: 1.1, yFreq: 2.0 },
    { attack: { rot: 1.15 }, cast: { rot: -0.35 }, hit: { rot: -0.16 } },
  );

  // 周身紫色魂火
  const motesA = makePart('extra', 58, -42);
  motesA.addChild(makeMotes([[0, 0, 2.8, 4.8], [8, -8, 2.2, 3.6], [-5, -9, 2, 3.2]], accent, accentBright));
  upper.addChild(motesA);
  reg.add(motesA, { yAmp: 3.6, yFreq: 2.4, xAmp: 1.4, xFreq: 1.6, alphaAmp: 0.55, alphaFreq: 4.8, rotAmp: 0.2, rotFreq: 1.5 });
  const motesB = makePart('extra', -44, 26);
  motesB.addChild(makeMotes([[0, 0, 2.4, 4], [6, -6, 1.8, 3]], accent, accentBright));
  upper.addChild(motesB);
  reg.add(motesB, { yAmp: 3, yFreq: 2.0, yPhase: 1.7, alphaAmp: 0.6, alphaFreq: 4.0, alphaPhase: 1.1 });

  // 攻击弧光、受击闪白与施法光环
  const strike = makeSlashStrike(70, accent, accentBright, 16);
  strike.position.set(10, -10);
  root.addChild(strike);
  const flash = makeFlash([[0, 2, 36, 46], [2, -46, 24, 24], [34, -26, 30, 32]]);
  root.addChild(flash);
  const glow = makeCastGlow(accent, accentBright, 54);
  glow.position.set(2, 6);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 24,
    attackLean: 0.09,
    hitLean: 0.14,
    hitKnock: 4,
    castRise: 3,
    parts: reg.list,
    strike,
    strikeTravel: 22,
    strikeSpin: 1.05,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 咒术女巫（精英）：尖顶巫师帽、斗篷飘带、法杖顶端紫绿法球，漂浮姿态
// ---------------------------------------------------------------------------

// 法术弹 / 能量冲击流光（朝 +x 前方）。
function makeBoltStrike(color: number, hot: number): Container {
  const node = new Container();
  node.visible = false;
  node.addChild(paint((g) => {
    g.circle(8, 0, 22).fill({ color, alpha: 0.18 });
    g.circle(18, 0, 12).fill({ color, alpha: 0.35 });
    g.moveTo(-30, 0).lineTo(14, 0).stroke({ width: 8, color, alpha: 0.35, cap: 'round' });
    g.moveTo(-24, 0).lineTo(12, 0).stroke({ width: 3, color: hot, alpha: 0.9, cap: 'round' });
    g.poly(starPoints(18, 0, 4, 15, 4.6)).fill(hot);
    g.circle(18, 0, 5).fill(0xffffff);
    g.poly(diamondPoints(-14, -10, 2.6, 4)).fill(hot);
    g.poly(diamondPoints(-8, 10, 2.2, 3.4)).fill(color);
  }));
  (node as NamedPartContainer).deckPart = 'strike';
  return node;
}

// 构建咒术女巫（精英敌人，漂浮姿态）。
function buildEliteWitch(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const cloak = applyColor(0x3a2456, options.color, 0.4);
  const cloakDark = darken(cloak, 0.55);
  const cloakLight = lighten(cloak, 0.4);
  const hat = applyColor(0x2a1b45, options.color, 0.35);
  const hatDark = darken(hat, 0.5);
  const hatLight = lighten(hat, 0.3);
  const green = applyColor(COLORS.green, options.color, 0.25);
  const greenBright = lighten(green, 0.55);
  const violet = applyColor(COLORS.violet, options.color, 0.25);
  const skin = 0xe6d4f0;
  const hair = 0xd8c6ee;

  const reg = makeRegistry();
  const { view, root } = createStage('eliteWitch', -1, scale);

  // 地面阴影（漂浮，阴影较淡并随浮空呼吸）
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(30, 6, 0.3));
  root.addChild(shadow);
  reg.add(shadow, { sxAmp: 0.1, syAmp: 0.08, scaleFreq: 1.8, alphaAmp: 0.25, alphaFreq: 1.8 });

  // 上身整体漂浮
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 4.2, yFreq: 1.7, rotAmp: 0.035, rotFreq: 1.2 });

  // 飘带（后飘，两种颜色）
  const ribbon = makePart('cloak', -14, -6);
  ribbon.addChild(paint((g) => {
    g.moveTo(0, 0).bezierCurveTo(-16, -6, -30, 4, -46, 0).bezierCurveTo(-34, 10, -18, 12, -2, 8).closePath().fill(green).stroke({ width: 1.6, color: darken(green, 0.45) });
    g.moveTo(0, 14).bezierCurveTo(-14, 14, -26, 24, -40, 26).bezierCurveTo(-28, 34, -14, 30, -2, 22).closePath().fill(violet).stroke({ width: 1.6, color: darken(violet, 0.45) });
    g.moveTo(-4, 3).bezierCurveTo(-18, 2, -30, 6, -40, 4).stroke({ width: 1.6, color: greenBright, alpha: 0.65, cap: 'round' });
  }));
  upper.addChild(ribbon);
  reg.add(ribbon, { rotAmp: 0.14, rotFreq: 1.6, rotPhase: 0.7, xAmp: 3, xFreq: 1.6 });

  // 斗篷（后肩）
  const cape = makePart('cloak', -12, -18);
  cape.addChild(paint((g) => {
    g.moveTo(4, -4).bezierCurveTo(-12, -8, -30, 4, -38, 26).bezierCurveTo(-28, 22, -20, 22, -14, 26).bezierCurveTo(-8, 14, -2, 8, 8, 6).closePath().fill(cloakDark).stroke({ width: 1.8, color: darken(cloakDark, 0.4) });
    g.moveTo(-2, 0).bezierCurveTo(-14, 4, -24, 14, -30, 24).stroke({ width: 2, color: violet, alpha: 0.6, cap: 'round' });
  }));
  upper.addChild(cape);
  reg.add(cape, { rotAmp: 0.08, rotFreq: 1.8, rotPhase: 0.3 }, { attack: { rot: -0.18 }, cast: { rot: 0.08 }, hit: { rot: 0.16 } });

  // 长裙与高领
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-14, -18).quadraticCurveTo(-26, 2, -30, 34).quadraticCurveTo(-34, 48, -22, 50).quadraticCurveTo(-14, 44, -6, 48).quadraticCurveTo(2, 54, 10, 46).quadraticCurveTo(20, 50, 28, 40).quadraticCurveTo(26, 10, 18, -16).quadraticCurveTo(0, -24, -14, -18).closePath().fill(cloak).stroke({ width: 2.2, color: cloakDark });
    // 前襟与束腰
    g.moveTo(-2, -16).quadraticCurveTo(10, -12, 14, 4).lineTo(10, 30).lineTo(-2, 30).closePath().fill({ color: cloakLight, alpha: 0.32 });
    g.roundRect(-17, 12, 35, 7, 3).fill(cloakDark).stroke({ width: 1.3, color: 0x140c22 });
    g.poly(diamondPoints(4, 15.5, 4.5, 5)).fill(green).stroke({ width: 1.2, color: darken(green, 0.4) });
    // 裙摆饰边与星点
    g.moveTo(-29, 38).quadraticCurveTo(-2, 48, 27, 38).stroke({ width: 2.2, color: violet, alpha: 0.6, cap: 'round' });
    g.poly(starPoints(8, 36, 4, 4, 1.6)).fill(green);
    // 高领
    g.poly([-14, -16, -22, -30, -6, -20]).fill(cloakDark).stroke({ width: 1.6, color: 0x140c22 });
    g.poly([12, -18, 22, -32, 4, -22]).fill(cloak).stroke({ width: 1.6, color: cloakDark });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.04 }, cast: { sy: 0.02 } });

  // 头部：长发、异色双瞳、尖顶巫师帽
  const head = makePart('head', 2, -36);
  head.addChild(paint((g) => {
    // 后发
    g.moveTo(-12, -4).quadraticCurveTo(-22, 10, -18, 30).quadraticCurveTo(-10, 24, -8, 8).closePath().fill(hair).stroke({ width: 1.4, color: 0x9a88c0 });
    // 脸
    g.ellipse(2, 2, 11, 12).fill(skin).stroke({ width: 1.5, color: 0xb9a4cc });
    // 刘海
    g.moveTo(-10, -4).quadraticCurveTo(2, -12, 12, -5).lineTo(9, -2).quadraticCurveTo(1, -7, -6, 0).closePath().fill(hair);
    // 紫绿异色双瞳
    g.ellipse(4.5, 2.5, 2.4, 2.8).fill(violet);
    g.ellipse(10, 2.2, 2.4, 2.8).fill(green);
    g.circle(5, 2, 0.9).fill(0xffffff);
    g.circle(10.5, 1.8, 0.9).fill(0xffffff);
    // 唇
    g.ellipse(8.4, 9, 2.2, 1.2).fill(0x8a3a6a);
    // 尖顶巫师帽：帽檐、弯折帽锥、帽带与金扣
    g.ellipse(2, -12, 26, 6.5).fill(hat).stroke({ width: 1.8, color: hatDark });
    g.moveTo(-14, -14).quadraticCurveTo(-8, -30, 4, -40).quadraticCurveTo(8, -46, -2, -46).quadraticCurveTo(6, -38, 16, -14).closePath().fill(hat).stroke({ width: 1.8, color: hatDark });
    g.moveTo(-10, -17).quadraticCurveTo(2, -22, 16, -16).stroke({ width: 4, color: green, cap: 'round' });
    g.roundRect(-1, -22, 7, 7, 2).fill(COLORS.gold).stroke({ width: 1.2, color: 0x6b5320 });
    g.moveTo(-12, -24).quadraticCurveTo(-4, -34, 2, -40).stroke({ width: 2, color: hatLight, alpha: 0.55, cap: 'round' });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.04, rotFreq: 1.7, yAmp: 0.8, yFreq: 1.7 }, { attack: { rot: 0.07 }, cast: { rot: -0.06 }, hit: { rot: -0.16 } });

  // 主手：法杖（杖首悬浮紫绿法球）
  const weapon = makePart('weapon', 26, -2);
  weapon.rotation = -0.32;
  weapon.addChild(paint((g) => {
    g.roundRect(-20, -2.5, 64, 5, 2.5).fill(0x4a3558).stroke({ width: 1.5, color: 0x241a30 });
    g.moveTo(-16, -1).lineTo(40, -1).stroke({ width: 1.2, color: 0x9a8ab8, alpha: 0.55 });
    // 螺旋缠带
    for (let i = 0; i < 5; i += 1) {
      g.moveTo(-8 + i * 9, -2.5).lineTo(-4 + i * 9, 2.5).stroke({ width: 2, color: violet, alpha: 0.7 });
    }
    // 杖首爪架
    g.arc(44, -6, 9, -2.7, 1.1).stroke({ width: 3.4, color: 0x8a7aa8, cap: 'round' });
    g.moveTo(40, 0).quadraticCurveTo(48, 4, 54, -2).stroke({ width: 2.4, color: 0x8a7aa8, cap: 'round' });
    g.poly([34, -2, 40, -12, 44, -3]).fill(0x8a7aa8);
  }));
  const orb = makePart('orb', 46, -14);
  orb.addChild(paint((g) => {
    g.circle(0, 0, 16).fill({ color: green, alpha: 0.16 });
    g.circle(0, 0, 11).fill({ color: violet, alpha: 0.25 });
    g.circle(0, 0, 8).fill(green).stroke({ width: 1.4, color: darken(green, 0.4) });
    g.circle(0, 0, 4.6).fill(greenBright);
    g.arc(0, 0, 10.5, -2.6, -1.2).stroke({ width: 2, color: violet, alpha: 0.9, cap: 'round' });
    g.circle(-3, -3, 1.6).fill(0xffffff);
  }));
  weapon.addChild(orb);
  reg.add(orb, { yAmp: 2.6, yFreq: 2.4, sxAmp: 0.1, syAmp: 0.1, scaleFreq: 2.4, rotAmp: 0.1, rotFreq: 1.4, alphaAmp: 0.15, alphaFreq: 2.6 }, { attack: { sx: 0.25, sy: 0.25, x: 6 }, cast: { sx: 0.35, sy: 0.35, alpha: 0.2 } });
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.05, rotFreq: 2.1, rotPhase: 0.3, yAmp: 1.1, yFreq: 1.9 },
    { attack: { rot: 0.45, x: 6 }, cast: { rot: -0.3 }, hit: { rot: -0.15 } },
  );

  // 副手：抬起的手与掌心法印
  const offhand = makePart('offhand', 14, 4);
  offhand.addChild(paint((g) => {
    g.moveTo(-6, -10).quadraticCurveTo(2, -8, 8, -6).stroke({ width: 10, color: cloakDark, cap: 'round' });
    g.circle(10, -6, 4.8).fill(skin).stroke({ width: 1.2, color: 0xb9a4cc });
    g.circle(17, -10, 8).stroke({ width: 2, color: green, alpha: 0.85 });
    g.circle(17, -10, 3.4).fill(violet);
    g.poly(starPoints(17, -10, 4, 12, 3)).stroke({ width: 1.2, color: violet, alpha: 0.7 });
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.09, rotFreq: 2.2, rotPhase: 1.2, yAmp: 1.2, yFreq: 2.2 },
    { attack: { rot: 0.5, x: 4 }, cast: { rot: -0.4, sx: 0.2, sy: 0.2 }, hit: { x: -3 } },
  );

  // 紫绿残光
  const motesA = makePart('extra', 48, -52);
  motesA.addChild(makeMotes([[0, 0, 2.4, 4.2], [8, 6, 1.8, 3.2], [-6, 5, 1.6, 3]], violet, greenBright));
  upper.addChild(motesA);
  reg.add(motesA, { orbit: 8, orbitSpeed: 1.6, orbitPhase: 0.4, orbitSquash: 0.7, alphaAmp: 0.5, alphaFreq: 3.0, rotAmp: 0.25, rotFreq: 1.2 });
  const motesB = makePart('extra', -40, -6);
  motesB.addChild(makeMotes([[0, 0, 2.2, 3.8], [6, -6, 1.6, 2.8]], green, greenBright));
  upper.addChild(motesB);
  reg.add(motesB, { yAmp: 3.4, yFreq: 1.8, yPhase: 1.3, alphaAmp: 0.55, alphaFreq: 3.6 });

  // 法术弹流光、受击闪白与施法光环
  const strike = makeBoltStrike(violet, greenBright);
  strike.position.set(18, -12);
  root.addChild(strike);
  const flash = makeFlash([[0, 4, 30, 42], [2, -36, 22, 22], [46, -16, 24, 24]]);
  root.addChild(flash);
  const glow = makeCastGlow(green, lighten(violet, 0.4), 48);
  glow.position.set(2, 4);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 18,
    attackLean: 0.07,
    hitLean: 0.16,
    hitKnock: 6,
    castRise: 4,
    parts: reg.list,
    strike,
    strikeTravel: 36,
    strikeSpin: 0.15,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 典藏长 · 伊瑟琳（首领）：长袍学者、羽毛笔、环绕飞书与身后巨大书页法阵
// ---------------------------------------------------------------------------

// 绘制一本悬浮小书（封面、书脊、书页与书扣）。
function paintFloatingBook(g: Graphics, cover: number, accent: number): void {
  g.roundRect(-11, -8, 22, 16, 2.5).fill(cover).stroke({ width: 1.5, color: darken(cover, 0.5) });
  g.roundRect(-7, -6, 16, 12, 1.5).fill(0xf4ecd9);
  g.moveTo(-7, -2).lineTo(9, -2).stroke({ width: 1, color: 0xc8b88e });
  g.moveTo(-7, 2).lineTo(9, 2).stroke({ width: 1, color: 0xc8b88e });
  g.rect(-11, -8, 5, 16).fill(darken(cover, 0.3));
  g.roundRect(7, -2.5, 5, 5, 1).fill(accent);
}

// 绘制一张漂浮散页（羊皮纸 + 文字行）。
function paintLoosePage(g: Graphics, scale = 1): void {
  g.poly([-6 * scale, -8 * scale, 6 * scale, -6 * scale, 7 * scale, 8 * scale, -5 * scale, 7 * scale]).fill(0xf4ecd9).stroke({ width: 1.2, color: 0xc8b88e });
  g.moveTo(-3 * scale, -4 * scale).lineTo(3 * scale, -3 * scale).stroke({ width: 1.2, color: 0x6a7aa8, alpha: 0.75 });
  g.moveTo(-3 * scale, 0).lineTo(4 * scale, 1 * scale).stroke({ width: 1.2, color: 0x6a7aa8, alpha: 0.75 });
  g.moveTo(-3 * scale, 4 * scale).lineTo(2 * scale, 4.6 * scale).stroke({ width: 1.2, color: 0x6a7aa8, alpha: 0.75 });
}

// 构建档案管理员（首领，漂浮学者）。
function buildArchivist(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const phase2 = (options.phase ?? 1) >= 2;
  const cloak = applyColor(0x2f3b78, options.color, 0.35);
  const cloakDark = darken(cloak, 0.55);
  const cloakLight = lighten(cloak, 0.4);
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const ink = applyColor(COLORS.violet, options.color, 0.3);
  const cyan = applyColor(COLORS.ice, options.color, 0.2);
  const cyanBright = lighten(cyan, 0.5);
  const focus = phase2 ? mixColor(cyan, COLORS.ember, 0.5) : cyan;
  const cover = 0x8a3a3a;
  const coverDark = 0x4a1c1c;
  const hair = 0xc9c2e8;
  const skin = 0xf0e2d0;

  const reg = makeRegistry();
  const { view, root } = createStage('archivist', -1, scale);

  // 地面阴影（漂浮，较淡）
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(40, 8, 0.36));
  root.addChild(shadow);
  reg.add(shadow);

  // 上身整体漂浮
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 3.2, yFreq: 1.5, rotAmp: 0.02, rotFreq: 1.1 });

  // 身后巨大书页法阵：圆环 + 星形 + 刻度弧，缓慢旋转
  const halo = makePart('extra', 0, -10);
  halo.addChild(paint((g) => {
    g.circle(0, 0, 64).stroke({ width: 3, color: gold, alpha: 0.45 });
    g.circle(0, 0, 57).stroke({ width: 1.6, color: focus, alpha: 0.42 });
    g.poly(starPoints(0, 0, 4, 62, 38)).stroke({ width: 1.6, color: focus, alpha: 0.4 });
    g.poly(starPoints(0, 0, 4, 62, 38, Math.PI / 4)).stroke({ width: 1.2, color: gold, alpha: 0.35 });
    for (let i = 0; i < 6; i += 1) {
      const angle = (i * TAU) / 6;
      g.arc(0, 0, 69, angle, angle + 0.5).stroke({ width: 2.4, color: gold, alpha: 0.55, cap: 'round' });
      g.circle(Math.cos(angle + 0.75) * 64, Math.sin(angle + 0.75) * 64, 2.2).fill(focus);
    }
  }));
  upper.addChild(halo);
  reg.add(halo, { spin: phase2 ? 0.85 : 0.35, alphaAmp: 0.16, alphaFreq: 1.8 });

  // 头顶悬浮的巨大展开书页
  const bookBack = makePart('extra', 0, -64);
  bookBack.addChild(paint((g) => {
    // 书页背后的光晕
    g.ellipse(0, 10, 48, 22).fill({ color: focus, alpha: 0.14 });
    // 左右两页
    g.poly([-44, -6, -4, 0, -4, 22, -40, 14]).fill(0xf4ecd9).stroke({ width: 1.6, color: 0xc8b88e });
    g.poly([44, -6, 4, 0, 4, 22, 40, 14]).fill(0xf4ecd9).stroke({ width: 1.6, color: 0xc8b88e });
    g.poly([-44, -6, -4, 0, -4, 22, -40, 14]).fill({ color: focus, alpha: 0.14 });
    g.poly([44, -6, 4, 0, 4, 22, 40, 14]).fill({ color: focus, alpha: 0.14 });
    // 书脊
    g.moveTo(0, 0).lineTo(0, 24).stroke({ width: 3, color: cover });
    // 文字行
    for (let i = 0; i < 3; i += 1) {
      g.moveTo(-36 + i * 2, 0 + i * 5).lineTo(-10, 3 + i * 5).stroke({ width: 1.4, color: 0x5a6a9a, alpha: 0.7 });
      g.moveTo(36 - i * 2, 0 + i * 5).lineTo(10, 3 + i * 5).stroke({ width: 1.4, color: 0x5a6a9a, alpha: 0.7 });
    }
    // 金色书角
    g.poly([-44, -6, -36, -4.4, -40, 2]).fill(gold);
    g.poly([44, -6, 36, -4.4, 40, 2]).fill(gold);
  }));
  upper.addChild(bookBack);
  reg.add(bookBack, { yAmp: 4, yFreq: 1.5, rotAmp: 0.03, rotFreq: 1.1, alphaAmp: 0.12, alphaFreq: 1.5 });

  // 环绕飞书 ×3（椭圆轨道公转）
  const orbitBooks: Array<[number, number, number]> = [
    [0.7, 0, cover],
    [0.9, 2.1, 0x2f6a62],
    [1.1, 4.2, 0x5b3fa8],
  ];
  for (const [speed, phase, bookCover] of orbitBooks) {
    const book = makePart('extra', 0, -10);
    book.addChild(paint((g) => paintFloatingBook(g, bookCover, goldBright)));
    upper.addChild(book);
    reg.add(book, {
      orbit: 62,
      orbitSpeed: speed * (phase2 ? 1.6 : 1),
      orbitPhase: phase,
      orbitSquash: 0.42,
      rotAmp: 0.15,
      rotFreq: 1.8,
      rotPhase: phase,
    });
  }

  // 漂浮散页 ×2（第二阶段飞行更快）
  const loosePages: Array<[number, number]> = [[0.9, 0.6], [-0.8, 3.4]];
  for (const [speed, phase] of loosePages) {
    const page = makePart('extra', 0, -10);
    page.addChild(paint((g) => paintLoosePage(g, 1.1)));
    upper.addChild(page);
    reg.add(page, {
      orbit: 54,
      orbitSpeed: speed * (phase2 ? 1.8 : 1),
      orbitPhase: phase,
      orbitSquash: 0.55,
      rotAmp: 0.3,
      rotFreq: 1.6,
      rotPhase: phase,
      alphaAmp: 0.2,
      alphaFreq: 1.6,
    });
  }

  // 肩部短斗篷
  const cape = makePart('cloak', -10, -22);
  cape.addChild(paint((g) => {
    g.moveTo(2, -4).bezierCurveTo(-16, -10, -36, 2, -44, 26).bezierCurveTo(-34, 22, -24, 22, -18, 26).bezierCurveTo(-12, 14, -6, 8, 6, 8).closePath().fill(cloakDark).stroke({ width: 2, color: darken(cloakDark, 0.4) });
    g.moveTo(-40, 22).bezierCurveTo(-32, 18, -24, 18, -18, 22).stroke({ width: 2.2, color: gold, alpha: 0.7, cap: 'round' });
  }));
  upper.addChild(cape);
  reg.add(cape, { rotAmp: 0.07, rotFreq: 1.7, rotPhase: 0.4, xAmp: 1.2, xFreq: 1.7 }, { attack: { rot: -0.18 }, cast: { rot: 0.08 }, hit: { rot: 0.15 } });

  // 长袍主体：前襟、金色滚边、腰带与书页纹饰带
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-20, -20).quadraticCurveTo(-30, 8, -34, 46).quadraticCurveTo(-26, 54, -16, 49).quadraticCurveTo(-8, 56, 2, 50).quadraticCurveTo(10, 56, 18, 49).quadraticCurveTo(28, 54, 32, 44).quadraticCurveTo(28, 8, 20, -18).quadraticCurveTo(0, -26, -20, -20).closePath().fill(cloak).stroke({ width: 2.2, color: cloakDark });
    // 前襟
    g.moveTo(-2, -20).lineTo(16, -16).lineTo(20, 46).lineTo(2, 46).closePath().fill({ color: cloakLight, alpha: 0.3 });
    // 金色滚边与腰带
    g.moveTo(-29, 40).quadraticCurveTo(0, 48, 29, 38).stroke({ width: 2.4, color: gold, alpha: 0.75, cap: 'round' });
    g.roundRect(-20, 14, 40, 7, 3).fill(cloakDark).stroke({ width: 1.3, color: 0x121a3a });
    // 胸口书页纹章
    g.circle(2, -6, 6).fill(gold).stroke({ width: 1.4, color: 0x6b5320 });
    g.circle(2, -6, 3).fill(cyanBright);
    // 垂落的书页纹饰带
    g.poly([2, 21, 14, 21, 12, 44, 8, 40, 4, 45]).fill(cover).stroke({ width: 1.3, color: coverDark });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.04 }, cast: { sy: 0.02 } });

  // 头部：发髻金簪、圆框眼镜与学者长袍之下的面容
  const head = makePart('head', 2, -42);
  head.addChild(paint((g) => {
    // 后发与发髻
    g.circle(-14, -8, 10).fill(hair).stroke({ width: 1.4, color: 0x9a94c4 });
    g.moveTo(-12, -4).quadraticCurveTo(-20, 10, -14, 26).quadraticCurveTo(-8, 18, -6, 4).closePath().fill(hair);
    // 发髻金簪
    g.moveTo(-24, -14).lineTo(-4, -2).stroke({ width: 2.4, color: gold, cap: 'round' });
    g.circle(-25, -15, 3).fill(cyanBright);
    // 脸
    g.ellipse(2, 2, 12, 13).fill(skin).stroke({ width: 1.5, color: 0xc4b49a });
    // 刘海
    g.moveTo(-10, -6).quadraticCurveTo(2, -14, 13, -6).lineTo(10, -2).quadraticCurveTo(1, -8, -7, -1).closePath().fill(hair);
    // 圆框眼镜与镜片后的双眼
    g.circle(5, 2.4, 4.6).fill({ color: focus, alpha: 0.22 }).stroke({ width: 1.8, color: gold });
    g.circle(12.6, 2, 4.2).fill({ color: focus, alpha: 0.22 }).stroke({ width: 1.8, color: gold });
    g.ellipse(5.4, 2.4, 1.6, 2.2).fill(ink);
    g.ellipse(12.2, 2, 1.5, 2).fill(ink);
    g.moveTo(9.4, 1.6).lineTo(8.6, 1.6).stroke({ width: 1.4, color: gold });
    // 唇
    g.ellipse(8.6, 10, 2.2, 1.1).fill(0xa85a6a);
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.04, rotFreq: 1.6, yAmp: 0.8, yFreq: 1.6 }, { attack: { rot: 0.06 }, cast: { rot: -0.05 }, hit: { rot: -0.15 } });

  // 主手：巨大羽毛笔（笔尖朝前，羽片后掠）
  const weapon = makePart('weapon', 28, -6);
  weapon.rotation = -0.3;
  weapon.addChild(paint((g) => {
    g.roundRect(-18, -2.5, 50, 5, 2.5).fill(0x3a2a4a).stroke({ width: 1.5, color: 0x1c1226 });
    // 笔尖
    g.poly([31, -2.5, 42, 0, 31, 2.5]).fill(goldBright).stroke({ width: 1.1, color: 0x6b5320 });
    // 羽毛主羽片与羽轴
    g.moveTo(26, -2).bezierCurveTo(30, -26, 14, -44, -2, -46).bezierCurveTo(8, -32, 10, -16, 20, -4).closePath().fill(focus).stroke({ width: 1.6, color: darken(focus, 0.45) });
    g.moveTo(24, -6).bezierCurveTo(22, -24, 12, -38, 0, -44).stroke({ width: 2, color: cyanBright, cap: 'round' });
    // 羽枝
    for (let i = 0; i < 5; i += 1) {
      const t = i / 5;
      g.moveTo(24 - t * 20, -8 - t * 30).lineTo(18 - t * 18, -12 - t * 28).stroke({ width: 1.2, color: cyanBright, alpha: 0.6 });
    }
  }));
  upper.addChild(weapon);
  reg.add(weapon, { rotAmp: 0.06, rotFreq: 2.1, rotPhase: 0.3, yAmp: 1.2, yFreq: 1.9 }, { attack: { rot: 0.6 }, cast: { rot: -0.35 }, hit: { rot: -0.15 } });

  // 副手：悬浮的摊开法术书
  const offhand = makePart('offhand', 16, 4);
  offhand.addChild(paint((g) => {
    // 光晕、封面与书页
    g.circle(0, 0, 24).fill({ color: focus, alpha: 0.12 });
    g.roundRect(-15, -12, 30, 24, 2.5).fill(cover).stroke({ width: 1.6, color: coverDark });
    g.roundRect(-11, -9, 24, 18, 1.5).fill(0xf4ecd9);
    g.moveTo(0, -9).lineTo(0, 9).stroke({ width: 1.6, color: 0xc8b88e });
    for (let i = 0; i < 3; i += 1) {
      g.moveTo(-8, -5 + i * 4).lineTo(-2, -5 + i * 4).stroke({ width: 1.3, color: 0x6a7aa8, alpha: 0.75 });
      g.moveTo(3, -5 + i * 4).lineTo(9, -5 + i * 4).stroke({ width: 1.3, color: 0x6a7aa8, alpha: 0.75 });
    }
    g.roundRect(-11, -9, 24, 18, 1.5).stroke({ width: 1.6, color: focus, alpha: 0.6 });
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { yAmp: 3, yFreq: 2.0, rotAmp: 0.08, rotFreq: 1.5 },
    { attack: { x: 8, rot: 0.2 }, cast: { sx: 0.15, sy: 0.15, rot: -0.15, y: -3 }, hit: { x: -3 } },
  );

  // 淡青色残光
  const motes = makePart('extra', 42, -56);
  motes.addChild(makeMotes([[0, 0, 2.6, 4.6], [8, 6, 2, 3.6], [-6, 6, 1.8, 3.2]], focus, cyanBright));
  upper.addChild(motes);
  reg.add(motes, { orbit: 8, orbitSpeed: 1.5, orbitPhase: 0.4, orbitSquash: 0.7, alphaAmp: 0.5, alphaFreq: 3.0, rotAmp: 0.2, rotFreq: 1.2 });
  const motesB = makePart('extra', -44, 26);
  motesB.addChild(makeMotes([[0, 0, 2.2, 3.8], [6, -6, 1.6, 2.8]], gold, goldBright));
  upper.addChild(motesB);
  reg.add(motesB, { yAmp: 3.4, yFreq: 1.8, yPhase: 1.4, alphaAmp: 0.55, alphaFreq: 3.4 });

  // 页刃弧光、受击闪白与施法光环
  const strike = makeSlashStrike(64, focus, goldBright, 14);
  strike.position.set(10, -8);
  root.addChild(strike);
  const flash = makeFlash([[0, 0, 36, 46], [2, -42, 24, 24], [0, -64, 46, 16], [16, 4, 26, 26]]);
  root.addChild(flash);
  const glow = makeCastGlow(focus, goldBright, 62);
  glow.position.set(2, 2);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 20,
    attackLean: 0.07,
    hitLean: 0.14,
    hitKnock: 5,
    castRise: 4,
    parts: reg.list,
    strike,
    strikeTravel: 24,
    strikeSpin: 0.8,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 钟楼夫人 · 薇拉（首领）：石像鬼巨躯、背负大铜钟、巨型钟锤、暗金与青绿钟光
// ---------------------------------------------------------------------------

// 构建敲钟人（首领，魁梧的石像鬼身躯）。
function buildBellkeeper(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const phase2 = (options.phase ?? 1) >= 2;
  const stone = applyColor(0x5d6470, options.color, 0.3);
  const stoneDark = darken(stone, 0.55);
  const stoneLight = lighten(stone, 0.32);
  const bronze = 0xb8863c;
  const bronzeDark = 0x5a3f1c;
  const bronzeLight = 0xe8c070;
  const teal = applyColor(COLORS.teal, options.color, 0.25);
  const tealBright = lighten(teal, phase2 ? 0.7 : 0.55);
  const tealHot = phase2 ? 0xf2fffc : tealBright;

  const reg = makeRegistry();
  const { view, root } = createStage('bellkeeper', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(54, 11, 0.46));
  root.addChild(shadow);
  reg.add(shadow);

  // 石制巨腿与铜甲铁靴（固定在地面）
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.moveTo(-30, 26).lineTo(-6, 26).lineTo(-10, 52).lineTo(-34, 52).closePath().fill(stoneDark).stroke({ width: 2, color: darken(stoneDark, 0.4) });
    g.moveTo(4, 26).lineTo(30, 26).lineTo(32, 52).lineTo(6, 52).closePath().fill(stone).stroke({ width: 2, color: stoneDark });
    // 膝部铜甲
    g.ellipse(-20, 42, 10, 8).fill(bronzeDark).stroke({ width: 1.6, color: 0x2a1e0e });
    g.ellipse(18, 42, 11, 9).fill(bronze).stroke({ width: 1.8, color: bronzeDark });
    g.ellipse(18, 40, 6, 4).fill({ color: bronzeLight, alpha: 0.6 });
    // 铁靴（脚尖朝前 +x，铜头）
    g.roundRect(-38, 49, 28, 9, 4).fill(stoneDark).stroke({ width: 1.8, color: darken(stoneDark, 0.4) });
    g.roundRect(4, 49, 36, 9, 4).fill(stone).stroke({ width: 1.8, color: stoneDark });
    g.roundRect(30, 50, 11, 7, 3).fill(bronzeLight);
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：沉重呼吸
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 2.2, yFreq: 1.9, syAmp: 0.012, scaleFreq: 1.9, rotAmp: 0.012, rotFreq: 1.0 });

  // 背负的大铜钟（在身体后面，露出上半与左侧）
  const bell = makePart('extra', -28, -34);
  bell.addChild(paint((g) => {
    // 钟顶挂环
    g.arc(0, -34, 8, Math.PI, 0).stroke({ width: 5, color: bronzeDark, cap: 'round' });
    // 钟身
    g.moveTo(-12, -28).quadraticCurveTo(0, -36, 12, -28).lineTo(16, -10).quadraticCurveTo(22, 10, 26, 24).quadraticCurveTo(0, 32, -26, 24).quadraticCurveTo(-22, 10, -16, -10).closePath().fill(bronze).stroke({ width: 2.4, color: bronzeDark });
    // 钟身明暗
    g.moveTo(-8, -24).quadraticCurveTo(-12, 0, -18, 20).stroke({ width: 5, color: bronzeLight, alpha: 0.65, cap: 'round' });
    g.moveTo(10, -18).quadraticCurveTo(14, 2, 20, 20).stroke({ width: 5, color: bronzeDark, alpha: 0.55, cap: 'round' });
    // 横向箍带
    g.moveTo(-18, -8).quadraticCurveTo(0, -2, 18, -8).stroke({ width: 2.6, color: bronzeLight, alpha: 0.75, cap: 'round' });
    g.moveTo(-23, 10).quadraticCurveTo(0, 17, 23, 10).stroke({ width: 2.6, color: bronzeLight, alpha: 0.75, cap: 'round' });
    // 钟面青绿符文环与符眼
    g.circle(0, 4, 10).stroke({ width: 2.6, color: teal, alpha: 0.9 });
    g.poly(diamondPoints(0, 4, 5, 7)).fill(tealBright);
    g.circle(0, 4, 2.4).fill(0xffffff);
    // 钟口辉光与钟舌
    g.moveTo(-24, 22).quadraticCurveTo(0, 30, 24, 22).stroke({ width: 3, color: tealHot, alpha: 0.75, cap: 'round' });
    g.circle(0, 29, 5).fill(bronzeDark).stroke({ width: 1.4, color: 0x2a1e0e });
  }));
  upper.addChild(bell);
  reg.add(
    bell,
    { rotAmp: 0.06, rotFreq: phase2 ? 1.9 : 1.4, rotPhase: 0.3, yAmp: 1.4, yFreq: 1.9 },
    { attack: { rot: -0.12 }, cast: { rot: 0.1, sx: 0.1, sy: 0.1 }, hit: { rot: 0.15 } },
  );

  // 石像鬼巨躯：胸腹、符纹裂纹、铜腰带、厚重肩甲与持锤手臂
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-40, -22).quadraticCurveTo(-44, 8, -32, 36).lineTo(30, 36).quadraticCurveTo(42, 8, 38, -22).quadraticCurveTo(0, -32, -40, -22).closePath().fill(stone).stroke({ width: 2.4, color: stoneDark });
    // 胸腹明暗
    g.ellipse(6, 14, 26, 18).fill({ color: stoneLight, alpha: 0.35 });
    g.moveTo(-30, 26).lineTo(28, 26).stroke({ width: 2.4, color: stoneDark, alpha: 0.5 });
    // 胸口青绿裂纹符纹
    g.moveTo(-10, -12).lineTo(0, 4).lineTo(-6, 12).lineTo(4, 22).stroke({ width: 3.4, color: teal, alpha: 0.85, cap: 'round' });
    g.moveTo(-10, -12).lineTo(0, 4).lineTo(-6, 12).lineTo(4, 22).stroke({ width: 1.2, color: tealHot, alpha: 0.9 });
    g.moveTo(14, -8).lineTo(10, 6).stroke({ width: 2.4, color: teal, alpha: 0.6, cap: 'round' });
    // 铜制腰带与扣环
    g.roundRect(-36, 24, 70, 10, 4).fill(bronzeDark).stroke({ width: 1.6, color: 0x2a1e0e });
    g.roundRect(-7, 22, 16, 14, 4).fill(bronze).stroke({ width: 1.8, color: 0x2a1e0e });
    g.circle(1, 29, 3.4).fill(tealBright);
    // 厚重肩甲（后肩带尖刺与前肩）
    g.ellipse(-40, -26, 18, 14).fill(stoneDark).stroke({ width: 2.2, color: darken(stoneDark, 0.4) });
    g.ellipse(-40, -30, 12, 7).fill(bronzeDark);
    g.poly([-52, -34, -62, -48, -46, -38]).fill(bronze).stroke({ width: 1.5, color: bronzeDark });
    g.ellipse(38, -24, 19, 15).fill(stone).stroke({ width: 2.2, color: stoneDark });
    g.ellipse(38, -29, 12, 7).fill(bronze);
    g.poly([48, -34, 60, -46, 52, -30]).fill(bronzeLight).stroke({ width: 1.5, color: bronzeDark });
    // 持锤手臂
    g.moveTo(36, -10).lineTo(46, -4).stroke({ width: 14, color: stoneDark, cap: 'round' });
    g.circle(46, -4, 8.4).fill(bronze).stroke({ width: 2, color: bronzeDark });
    g.circle(46, -4, 4.6).fill(bronzeLight);
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.035 }, cast: { sy: 0.02 } });

  // 头部：石像鬼头颅、青铜盔箍、发光青绿双眼与格栅嘴
  const head = makePart('head', 6, -44);
  head.addChild(paint((g) => {
    // 石制短角
    g.moveTo(-12, -14).quadraticCurveTo(-20, -26, -18, -34).quadraticCurveTo(-10, -26, -4, -18).closePath().fill(stoneDark).stroke({ width: 1.6, color: darken(stoneDark, 0.4) });
    g.moveTo(10, -16).quadraticCurveTo(16, -28, 14, -36).quadraticCurveTo(8, -28, 2, -20).closePath().fill(stoneDark).stroke({ width: 1.6, color: darken(stoneDark, 0.4) });
    // 头颅与青铜盔箍
    g.circle(0, 0, 20).fill(stone).stroke({ width: 2.2, color: stoneDark });
    g.arc(0, -2, 20, -2.6, -0.5).stroke({ width: 6, color: bronze, cap: 'round' });
    // 眉骨与发光青绿双眼
    g.moveTo(-14, -9).quadraticCurveTo(2, -17, 17, -9).stroke({ width: 5, color: stoneDark, cap: 'round' });
    g.ellipse(6, -1, 3.6, 3).fill(tealBright);
    g.ellipse(13.5, -1, 3.2, 2.6).fill(tealBright);
    g.circle(6, -1, 2.4).fill(teal);
    g.circle(13.5, -1, 2.2).fill(teal);
    // 钟口般的格栅嘴
    g.roundRect(0, 7, 18, 7, 3).fill(0x14161c).stroke({ width: 1.6, color: stoneDark });
    g.moveTo(5, 8).lineTo(5, 13).stroke({ width: 2, color: teal, alpha: 0.85 });
    g.moveTo(10, 8).lineTo(10, 13).stroke({ width: 2, color: teal, alpha: 0.85 });
    g.moveTo(15, 8).lineTo(15, 13).stroke({ width: 2, color: teal, alpha: 0.85 });
    // 颧骨裂纹
    g.moveTo(-8, 7).lineTo(-2, 16).stroke({ width: 2, color: stoneDark, alpha: 0.7, cap: 'round' });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.03, rotFreq: 1.5, yAmp: 0.7, yFreq: 1.5 }, { attack: { rot: 0.07 }, cast: { rot: -0.04 }, hit: { rot: -0.11 } });

  // 副手：青铜手铃
  const offhand = makePart('offhand', 24, 10);
  offhand.addChild(paint((g) => {
    // 前臂与握持手掌
    g.moveTo(-6, -16).lineTo(2, -6).stroke({ width: 12, color: stoneDark, cap: 'round' });
    g.circle(4, -4, 7).fill(bronzeDark).stroke({ width: 1.8, color: 0x2a1e0e });
    // 手铃挂环与铃身
    g.arc(4, -8, 5, Math.PI, 0).stroke({ width: 3, color: bronzeDark });
    g.moveTo(-4, -6).quadraticCurveTo(4, -12, 12, -6).lineTo(15, 8).quadraticCurveTo(16, 13, 19, 15).quadraticCurveTo(4, 20, -11, 15).quadraticCurveTo(-8, 13, -7, 8).closePath().fill(bronze).stroke({ width: 2, color: bronzeDark });
    g.moveTo(-10, 13).quadraticCurveTo(4, 19, 18, 13).stroke({ width: 2.4, color: tealHot, alpha: 0.8, cap: 'round' });
    g.circle(4, 19, 3.6).fill(bronzeDark);
    g.circle(4, 2, 6).stroke({ width: 2, color: teal, alpha: 0.85 });
    g.poly(diamondPoints(4, 2, 2.6, 3.6)).fill(tealBright);
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.1, rotFreq: 2.0, rotPhase: 1.2, yAmp: 1.2, yFreq: 2.0 },
    { attack: { rot: 0.3 }, cast: { rot: -0.3, sx: 0.12, sy: 0.12 }, hit: { rot: -0.2 } },
  );

  // 主手：巨型钟锤
  const weapon = makePart('weapon', 46, -5);
  weapon.rotation = -0.5;
  weapon.addChild(paint((g) => {
    g.roundRect(-32, -3, 70, 6, 3).fill(0x4a3a2a).stroke({ width: 1.6, color: 0x22180e });
    g.roundRect(-28, -4.4, 18, 8.8, 3).fill(bronzeDark);
    g.circle(-32, 0, 5).fill(bronze).stroke({ width: 1.4, color: bronzeDark });
    // 巨型钟形锤头
    g.roundRect(26, -25, 32, 50, 9).fill(bronze).stroke({ width: 2.4, color: bronzeDark });
    g.roundRect(26, -25, 32, 10, 5).fill(bronzeLight);
    g.roundRect(26, 15, 32, 10, 5).fill(bronzeDark);
    g.roundRect(36, -20, 12, 40, 4).fill({ color: bronzeLight, alpha: 0.45 });
    g.circle(42, 0, 9).stroke({ width: 2.6, color: teal, alpha: 0.9 });
    g.poly(diamondPoints(42, 0, 4.6, 6.6)).fill(tealBright);
    // 锤面尖刺
    g.poly([58, -20, 68, -14, 58, -8]).fill(bronzeLight);
    g.poly([58, 8, 68, 14, 58, 20]).fill(bronzeLight);
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.045, rotFreq: 2.0, rotPhase: 0.3, yAmp: 1.2, yFreq: 1.8 },
    { attack: { rot: 1.2 }, cast: { rot: -0.3 }, hit: { rot: -0.14 } },
  );

  // 钟声涟漪（围绕身体的青绿声波弧）与漂浮钟光
  const sound = makePart('extra', 0, 0);
  sound.addChild(paint((g) => {
    g.arc(0, 0, 32, -0.9, 0.9).stroke({ width: 3, color: teal, alpha: 0.45, cap: 'round' });
    g.arc(0, 0, 42, -0.72, 0.72).stroke({ width: 2.4, color: tealBright, alpha: 0.32, cap: 'round' });
    g.arc(0, 0, 52, -0.55, 0.55).stroke({ width: 2, color: teal, alpha: 0.2, cap: 'round' });
  }));
  upper.addChild(sound);
  reg.add(sound, { sxAmp: 0.12, syAmp: 0.12, scaleFreq: 1.5, alphaAmp: 0.55, alphaFreq: 1.5 });

  const motesA = makePart('extra', 40, -56);
  motesA.addChild(makeMotes([[0, 0, 2.6, 4.6], [8, 6, 2, 3.6], [-6, 6, 1.8, 3.2]], teal, tealHot));
  upper.addChild(motesA);
  reg.add(motesA, { yAmp: 3.4, yFreq: 2.0, alphaAmp: 0.5, alphaFreq: 3.4, rotAmp: 0.2, rotFreq: 1.3 });
  const motesB = makePart('extra', -46, -8);
  motesB.addChild(makeMotes([[0, 0, 2.4, 4], [6, -6, 1.8, 3]], teal, tealHot));
  upper.addChild(motesB);
  reg.add(motesB, { yAmp: 3, yFreq: 1.7, yPhase: 1.3, alphaAmp: 0.55, alphaFreq: 3.1 });

  // 震地弧光、受击闪白与施法光环
  const strike = makeSlashStrike(76, teal, tealHot, 20);
  strike.position.set(10, -12);
  root.addChild(strike);
  const flash = makeFlash([[0, 2, 46, 48], [6, -44, 26, 26], [-28, -34, 30, 36], [46, -20, 26, 28]]);
  root.addChild(flash);
  const glow = makeCastGlow(teal, tealHot, 64);
  glow.position.set(2, 4);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 22,
    attackLean: 0.1,
    hitLean: 0.1,
    hitKnock: 3,
    castRise: 2,
    parts: reg.list,
    strike,
    strikeTravel: 20,
    strikeSpin: 1.05,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 尖塔之主 · 奥瑞恩（首领）：王冠魔王、黑红重甲、双角、残破披风、暗翼与环绕尖塔碎片
// ---------------------------------------------------------------------------

// 绘制一枚环绕的尖塔碎片（暗石带余烬裂边）。
function paintSpireShard(g: Graphics, color: number, hot: number): void {
  g.poly([-6, 8, -3, -10, 4, -6, 7, 4, 2, 11]).fill(0x3a2a4a).stroke({ width: 1.4, color: 0x1a1226 });
  g.moveTo(-3, -10).lineTo(-6, 8).stroke({ width: 1.6, color: hot, alpha: 0.85 });
  g.poly(diamondPoints(2, 0, 1.8, 2.6)).fill(color);
}

// 构建尖塔之主（首领，王冠魔王）。
function buildSpirelord(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const phase2 = (options.phase ?? 1) >= 2;
  const armor = applyColor(0x2a2230, options.color, 0.25);
  const armorDark = darken(armor, 0.5);
  const armorLight = lighten(armor, 0.38);
  const crimson = applyColor(0xb02a2a, options.color, 0.25);
  const crimsonDark = darken(crimson, 0.55);
  const crimsonBright = lighten(crimson, 0.35);
  const cloth = 0x4a1a22;
  const gold = COLORS.gold;
  const goldBright = COLORS.goldBright;
  const ember = COLORS.ember;
  const emberBright = COLORS.emberBright;
  const emberHot = COLORS.emberHot;
  const bone = 0x3a2a3a;
  const wing = 0x1a1420;
  const wingEdge = 0x3a2a44;
  const pace = phase2 ? 1.35 : 1;

  const reg = makeRegistry();
  const { view, root } = createStage('spirelord', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(52, 11, 0.46));
  root.addChild(shadow);
  reg.add(shadow);

  // 黑红重甲双腿（固定在地面）
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.moveTo(-30, 28).lineTo(-8, 28).lineTo(-12, 52).lineTo(-32, 52).closePath().fill(armorDark).stroke({ width: 1.8, color: darken(armorDark, 0.4) });
    g.moveTo(4, 28).lineTo(26, 28).lineTo(28, 52).lineTo(6, 52).closePath().fill(armor).stroke({ width: 1.8, color: armorDark });
    // 猩红护膝与尖刺
    g.ellipse(-20, 42, 9, 8).fill(armor).stroke({ width: 1.6, color: armorDark });
    g.poly([-28, 40, -36, 36, -26, 46]).fill(crimson);
    g.ellipse(16, 42, 9.5, 8.5).fill(armorLight).stroke({ width: 1.6, color: armorDark });
    g.poly([24, 40, 34, 36, 27, 47]).fill(crimsonBright);
    // 铁靴（脚尖朝前 +x）
    g.roundRect(-34, 49, 26, 9, 4).fill(armorDark).stroke({ width: 1.6, color: 0x0a080e });
    g.roundRect(4, 49, 32, 9, 4).fill(armor).stroke({ width: 1.6, color: armorDark });
    g.roundRect(28, 50, 9, 7, 3).fill(armorLight);
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：魔王缓缓起伏
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 2.0, yFreq: 1.8, syAmp: 0.012, scaleFreq: 1.8, rotAmp: 0.012, rotFreq: 1.0 });

  // 第二阶段才显现的余烬法环
  if (phase2) {
    const aura = makePart('extra', 0, -10);
    aura.addChild(paint((g) => {
      g.circle(0, 0, 68).stroke({ width: 3, color: ember, alpha: 0.5 });
      g.circle(0, 0, 60).stroke({ width: 1.6, color: crimsonBright, alpha: 0.45 });
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * TAU) / 8;
        const px = Math.cos(angle) * 68;
        const py = Math.sin(angle) * 68;
        g.poly([px - 5, py, px, py - 10, px + 5, py]).fill({ color: ember, alpha: 0.8 });
      }
    }));
    upper.addChild(aura);
    reg.add(aura, { spin: 0.55, alphaAmp: 0.2, alphaFreq: 2.2 });
  }

  // 黑暗双翼（身后）
  const wings = makePart('extra', -14, -18);
  wings.addChild(paint((g) => {
    // 后方大翼
    g.moveTo(0, 0).bezierCurveTo(-18, -20, -42, -28, -56, -18).bezierCurveTo(-46, -12, -40, -2, -38, 8).bezierCurveTo(-46, 12, -52, 22, -54, 32).bezierCurveTo(-36, 26, -18, 18, -4, 16).closePath().fill(wing).stroke({ width: 2, color: wingEdge });
    // 翼骨与猩红膜纹
    g.moveTo(-2, 2).bezierCurveTo(-18, -8, -34, -14, -52, -16).stroke({ width: 2.4, color: crimsonDark, alpha: 0.9, cap: 'round' });
    g.moveTo(-4, 8).bezierCurveTo(-18, 8, -30, 4, -38, 0).stroke({ width: 2, color: crimsonDark, alpha: 0.75, cap: 'round' });
    g.moveTo(-6, 13).bezierCurveTo(-20, 18, -36, 24, -46, 28).stroke({ width: 2, color: crimsonDark, alpha: 0.7, cap: 'round' });
    // 上方小翼
    g.moveTo(-4, -4).bezierCurveTo(-14, -24, -30, -38, -46, -38).bezierCurveTo(-34, -28, -24, -16, -14, -2).closePath().fill(wingEdge).stroke({ width: 1.6, color: 0x241c30 });
    g.moveTo(-6, -4).bezierCurveTo(-16, -22, -30, -32, -42, -35).stroke({ width: 1.8, color: crimsonDark, alpha: 0.8, cap: 'round' });
  }));
  upper.addChild(wings);
  reg.add(
    wings,
    { rotAmp: 0.06, rotFreq: 1.3, rotPhase: 0.2, sxAmp: 0.04, syAmp: 0.04, scaleFreq: 1.3 },
    { attack: { sx: 0.08, sy: 0.08 }, cast: { sx: 0.16, sy: 0.16, rot: -0.08 }, hit: { rot: 0.12 } },
  );

  // 残破披风
  const cape = makePart('cloak', -8, -24);
  cape.addChild(paint((g) => {
    g.moveTo(2, -2).bezierCurveTo(-16, -10, -38, 4, -46, 32).lineTo(-38, 28).lineTo(-42, 44).lineTo(-30, 36).lineTo(-28, 52).lineTo(-18, 40).lineTo(-12, 50).lineTo(-6, 30).bezierCurveTo(-4, 18, -2, 10, 6, 8).closePath().fill(cloth).stroke({ width: 2, color: 0x24100f });
    g.moveTo(-2, 4).bezierCurveTo(-14, 14, -22, 28, -24, 44).stroke({ width: 2.4, color: crimson, alpha: 0.65, cap: 'round' });
    g.moveTo(-14, 6).bezierCurveTo(-24, 14, -32, 26, -36, 36).stroke({ width: 1.8, color: 0x6a2a24, alpha: 0.7, cap: 'round' });
  }));
  upper.addChild(cape);
  reg.add(
    cape,
    { rotAmp: 0.08, rotFreq: 1.6, rotPhase: 0.4, xAmp: 1.4, xFreq: 1.6 },
    { attack: { rot: -0.22 }, cast: { rot: 0.1 }, hit: { rot: 0.16 } },
  );

  // 黑红重甲躯干：棱线、猩红战裙、尖刺肩甲与持剑手臂
  const body = makePart('body');
  body.addChild(paint((g) => {
    g.moveTo(-28, -26).quadraticCurveTo(-34, 4, -24, 34).lineTo(22, 34).quadraticCurveTo(32, 4, 28, -26).quadraticCurveTo(0, -36, -28, -26).closePath().fill(armor).stroke({ width: 2.4, color: armorDark });
    // 胸甲高光与猩红棱线
    g.moveTo(-12, -24).lineTo(12, -24).lineTo(9, 8).lineTo(-6, 8).closePath().fill({ color: armorLight, alpha: 0.35 });
    g.moveTo(-22, -12).lineTo(0, 6).lineTo(22, -12).stroke({ width: 2.4, color: crimson, alpha: 0.85, cap: 'round' });
    g.moveTo(-20, 18).lineTo(20, 18).stroke({ width: 2, color: crimsonDark, alpha: 0.8 });
    // 腰带、余烬扣与战裙布片
    g.roundRect(-23, 22, 46, 9, 3).fill(armorDark).stroke({ width: 1.5, color: 0x0a080e });
    g.poly(diamondPoints(0, 26.5, 6, 6.5)).fill(crimson).stroke({ width: 1.4, color: emberBright });
    g.poly(diamondPoints(0, 26.5, 2.6, 3)).fill(emberHot);
    g.poly([-10, 30, 10, 30, 8, 52, 0, 46, -8, 52]).fill(cloth).stroke({ width: 1.6, color: 0x24100f });
    // 尖刺肩甲：后肩与前肩
    g.ellipse(-29, -20, 16, 13).fill(armor).stroke({ width: 2.2, color: armorDark });
    g.poly([-40, -28, -50, -44, -32, -32]).fill(crimson).stroke({ width: 1.5, color: 0x3a0e10 });
    g.ellipse(29, -20, 17, 14).fill(armor).stroke({ width: 2.2, color: armorDark });
    g.ellipse(29, -22, 11, 8).fill({ color: armorLight, alpha: 0.45 });
    g.poly([42, -30, 54, -46, 46, -28]).fill(crimsonBright).stroke({ width: 1.5, color: 0x3a0e10 });
    g.moveTo(-43, -24).quadraticCurveTo(-29, -35, -14, -26).stroke({ width: 3, color: crimson, alpha: 0.9, cap: 'round' });
    // 持剑手臂
    g.moveTo(28, -10).lineTo(36, -4).stroke({ width: 10, color: armorDark, cap: 'round' });
    g.circle(36, -4, 6.6).fill(armorLight).stroke({ width: 1.8, color: armorDark });
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.035 }, cast: { sy: 0.02 } });

  // 胸口余烬核心：随呼吸脉动，施法时骤亮
  const core = makePart('extra', 2, 2);
  core.addChild(paint((g) => {
    g.circle(0, 0, 16).fill({ color: ember, alpha: 0.2 });
    g.poly(starPoints(0, 0, 4, 12, 4)).fill(ember);
    g.circle(0, 0, 6).fill(emberBright);
    g.circle(0, 0, 3).fill(emberHot);
    g.circle(-1.6, -1.6, 1.4).fill(0xffffff);
  }));
  upper.addChild(core);
  reg.add(
    core,
    { sxAmp: 0.14, syAmp: 0.14, scaleFreq: 3.4 * pace, alphaAmp: 0.16, alphaFreq: 3.4 * pace },
    { attack: { sx: 0.3, sy: 0.3 }, cast: { sx: 0.5, sy: 0.5, alpha: 0.2 } },
  );

  // 头部：黑盔、余烬双眼、双角与金冠
  const head = makePart('head', 4, -48);
  head.addChild(paint((g) => {
    // 颈部
    g.roundRect(-6, 14, 12, 10, 3).fill(armorDark);
    // 双角（黑角带猩红尖）
    g.moveTo(-11, -12).quadraticCurveTo(-26, -20, -28, -32).quadraticCurveTo(-18, -24, -4, -16).closePath().fill(bone).stroke({ width: 1.8, color: 0x120c18 });
    g.poly([-28, -32, -22, -26, -26, -22]).fill(crimson);
    g.moveTo(8, -14).quadraticCurveTo(24, -22, 26, -34).quadraticCurveTo(14, -24, 0, -18).closePath().fill(bone).stroke({ width: 1.8, color: 0x120c18 });
    g.poly([26, -34, 20, -28, 25, -24]).fill(crimson);
    // 黑盔头颅与眉甲
    g.circle(0, -2, 18).fill(armor).stroke({ width: 2.2, color: armorDark });
    g.moveTo(-17, -6).quadraticCurveTo(-13, -22, 0, -21).quadraticCurveTo(13, -22, 17, -8).quadraticCurveTo(0, -14, -17, -6).closePath().fill(armorLight);
    // 面甲与余烬双眼
    g.roundRect(0, -5, 19, 8, 3).fill(0x0c0810);
    g.roundRect(4, -3, 4.4, 3.2, 1.1).fill(emberHot);
    g.roundRect(11, -3, 4.8, 3.2, 1.1).fill(emberHot);
    // 下颌格栅
    g.moveTo(-8, 6).lineTo(12, 6).quadraticCurveTo(12, 15, 1, 16).quadraticCurveTo(-10, 15, -8, 6).closePath().fill(armorDark);
    g.moveTo(0, 9).lineTo(-2, 14).stroke({ width: 2, color: 0x0c0810 });
    g.moveTo(4, 9).lineTo(4, 14).stroke({ width: 2, color: 0x0c0810 });
    g.moveTo(8, 9).lineTo(10, 14).stroke({ width: 2, color: 0x0c0810 });
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.03, rotFreq: 1.5, yAmp: 0.7, yFreq: 1.5 }, { attack: { rot: 0.07 }, cast: { rot: -0.05 }, hit: { rot: -0.12 } });

  // 金色王冠（冠齿与余烬宝石）
  const crown = makePart('crown', 0, -16);
  crown.addChild(paint((g) => {
    g.roundRect(-14, -3, 28, 8, 2).fill(gold).stroke({ width: 1.6, color: 0x6b5320 });
    g.poly([-14, -2, -11, -16, -5, -4]).fill(gold);
    g.poly([-5, -4, 0, -20, 5, -4]).fill(goldBright);
    g.poly([5, -4, 11, -16, 14, -2]).fill(gold);
    g.poly(diamondPoints(0, 1, 4, 4.5)).fill(ember).stroke({ width: 1, color: 0x6b5320 });
    g.circle(0, 1, 1.6).fill(emberHot);
  }));
  head.addChild(crown);
  reg.add(crown, { rotAmp: 0.02, rotFreq: 1.2, yAmp: 0.6, yFreq: 1.2 });

  // 主手：锯齿余烬巨剑
  const weapon = makePart('weapon', 36, -4);
  weapon.rotation = -0.55;
  weapon.addChild(paint((g) => {
    g.roundRect(-12, -4, 18, 8, 3).fill(0x2a1a20).stroke({ width: 1.4, color: 0x0e080c });
    g.circle(-13, 0, 6).fill(crimson).stroke({ width: 1.6, color: 0x3a0e10 });
    // 尖刺护手
    g.poly([5, -17, 13, -19, 11, -8, 17, 0, 11, 8, 13, 19, 5, 17, 8, 0]).fill(0x4a3a2a).stroke({ width: 1.8, color: 0x1c140c });
    g.circle(10, -15, 2.6).fill(crimsonBright);
    g.circle(10, 15, 2.6).fill(crimsonBright);
    // 锯齿黑刃与内刃
    g.poly([14, -11, 42, -9, 50, -15, 56, -6, 72, 0, 56, 6, 50, 15, 42, 9, 14, 11]).fill(0x2e2636).stroke({ width: 2, color: 0x0c0810 });
    g.poly([16, -6, 48, -4, 60, 0, 48, 4, 16, 6]).fill(0x4a3a4a);
    // 余烬刃脊与符文
    g.moveTo(18, 0).lineTo(64, 0).stroke({ width: 3.4, color: ember, alpha: 0.95 });
    g.moveTo(20, 0).lineTo(62, 0).stroke({ width: 1.4, color: emberHot, alpha: 0.95 });
    g.poly(diamondPoints(32, -8, 2.6, 4)).fill(emberBright);
    g.poly(diamondPoints(46, -9, 2.2, 3.6)).fill(emberBright);
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.045, rotFreq: 2.0, rotPhase: 0.3, yAmp: 1.2, yFreq: 1.8 },
    { attack: { rot: 1.25 }, cast: { rot: -0.35 }, hit: { rot: -0.15 } },
  );

  // 副手：余烬利爪臂甲
  const offhand = makePart('offhand', 22, 8);
  offhand.addChild(paint((g) => {
    // 臂甲
    g.moveTo(-10, -14).lineTo(0, -4).stroke({ width: 11, color: armorDark, cap: 'round' });
    g.circle(4, 0, 7.4).fill(armor).stroke({ width: 1.8, color: armorDark });
    // 三根利爪
    g.poly([6, -4, 22, -8, 10, 2]).fill(armorLight).stroke({ width: 1.3, color: armorDark });
    g.poly([8, 1, 25, 2, 10, 7]).fill(armorLight).stroke({ width: 1.3, color: armorDark });
    g.poly([6, 6, 20, 13, 7, 11]).fill(armorLight).stroke({ width: 1.3, color: armorDark });
    // 爪尖余烬
    g.circle(22, -8, 2.6).fill(ember);
    g.circle(25, 2, 2.6).fill(ember);
    g.circle(20, 13, 2.4).fill(ember);
  }));
  upper.addChild(offhand);
  reg.add(
    offhand,
    { rotAmp: 0.07, rotFreq: 2.1, rotPhase: 1.2, yAmp: 1.2, yFreq: 2.0 },
    { attack: { rot: 0.5, x: 4 }, cast: { rot: -0.5, sx: 0.15, sy: 0.15 }, hit: { x: -3 } },
  );

  // 环身尖塔碎片 ×4（椭圆轨道公转）
  const shardDefs: Array<[number, number]> = [[1.0, 0], [-0.9, 1.7], [0.8, 3.2], [-1.1, 4.6]];
  for (const [speed, phase] of shardDefs) {
    const shard = makePart('extra', 0, -10);
    shard.addChild(paint((g) => paintSpireShard(g, emberBright, ember)));
    upper.addChild(shard);
    reg.add(shard, {
      orbit: 62,
      orbitSpeed: speed * pace,
      orbitPhase: phase,
      orbitSquash: 0.5,
      rotAmp: 0.25,
      rotFreq: 2.0,
      rotPhase: phase,
    });
  }

  // 余烬火花
  const motesA = makePart('extra', 30, -56);
  motesA.addChild(makeMotes([[0, 0, 2.8, 4.8], [8, 6, 2.2, 3.8], [-6, 6, 2, 3.4]], ember, emberHot));
  upper.addChild(motesA);
  reg.add(motesA, { yAmp: 3.6, yFreq: 2.2, xAmp: 1.4, xFreq: 1.5, alphaAmp: 0.55, alphaFreq: 4.6, rotAmp: 0.2, rotFreq: 1.4 });
  const motesB = makePart('extra', -48, -12);
  motesB.addChild(makeMotes([[0, 0, 2.4, 4], [6, -6, 1.8, 3]], ember, emberHot));
  upper.addChild(motesB);
  reg.add(motesB, { yAmp: 3.2, yFreq: 1.9, yPhase: 1.5, alphaAmp: 0.6, alphaFreq: 3.8, alphaPhase: 1.0 });

  // 余烬斩击弧光、受击闪白与施法光环
  const strike = makeSlashStrike(76, crimsonBright, emberHot, 18);
  strike.position.set(10, -12);
  root.addChild(strike);
  const flash = makeFlash([[0, 0, 40, 48], [4, -48, 26, 26], [-14, -22, 44, 34], [36, -20, 30, 34]]);
  root.addChild(flash);
  const glow = makeCastGlow(ember, emberHot, 64);
  glow.position.set(2, 2);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: 1,
    lunge: 24,
    attackLean: 0.1,
    hitLean: 0.1,
    hitKnock: 3,
    castRise: 4,
    parts: reg.list,
    strike,
    strikeTravel: 22,
    strikeSpin: 1.1,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 未知 defId 兜底：通用暗影魔物（按 isBoss / isElite 改变体量与造型）
// ---------------------------------------------------------------------------

type FallbackTier = 'normal' | 'elite' | 'boss';

// 构建兜底暗影魔物：圆滚暗影身躯、发光双眼、锯齿裂口与利爪；精英加肩刺，首领加双翼、王冠与余烬核心。
function buildGenericEnemy(options: DeckEnemyArtOptions, scale: number): DeckActor {
  const tier: FallbackTier = options.isBoss ? 'boss' : options.isElite ? 'elite' : 'normal';
  const bodyScale = tier === 'boss' ? 1.22 : tier === 'elite' ? 1.12 : 1;
  const phase2 = (options.phase ?? 1) >= 2;
  const pace = phase2 ? 1.35 : 1;
  const hideBase = tier === 'boss' ? 0x2c2438 : tier === 'elite' ? 0x3c3350 : 0x352f48;
  const accentBase = tier === 'boss' ? COLORS.ember : tier === 'elite' ? COLORS.crimson : COLORS.violet;
  const hide = applyColor(hideBase, options.color, 0.5);
  const hideDark = darken(hide, 0.55);
  const hideLight = lighten(hide, 0.35);
  const accent = applyColor(accentBase, options.color, 0.4);
  const accentBright = lighten(accent, 0.55);
  const gold = COLORS.gold;

  const reg = makeRegistry();
  const { view, root } = createStage('shadowFiend', -1, scale);

  // 地面阴影
  const shadow = makePart('shadow', 0, 58);
  shadow.addChild(makeShadow(34, 8, 0.42));
  root.addChild(shadow);
  reg.add(shadow);

  // 利爪短足（固定在地面）
  const legs = makePart('legs');
  legs.addChild(paint((g) => {
    g.roundRect(-20, 46, 15, 12, 5).fill(hideDark).stroke({ width: 1.6, color: darken(hideDark, 0.4) });
    g.roundRect(4, 46, 17, 12, 5).fill(hide).stroke({ width: 1.6, color: hideDark });
    g.poly([-20, 55, -25, 58, -14, 57]).fill(0xf4ecd9);
    g.poly([-9, 56, -7, 58, -3, 56]).fill(0xf4ecd9);
    g.poly([20, 55, 25, 58, 15, 57]).fill(0xf4ecd9);
  }));
  root.addChild(legs);
  reg.add(legs);

  // 上身：暗影起伏
  const upper = makePart('upper');
  root.addChild(upper);
  reg.add(upper, { yAmp: 2.4, yFreq: 2.6, syAmp: 0.03, scaleFreq: 2.6, rotAmp: 0.02, rotFreq: 2.6 });

  // 首领：余烬法环（置于最后方）
  if (tier === 'boss') {
    const aura = makePart('extra', 0, -6);
    aura.addChild(paint((g) => {
      g.circle(0, 0, 54).stroke({ width: 3, color: accent, alpha: 0.5 });
      g.circle(0, 0, 46).stroke({ width: 1.6, color: accentBright, alpha: 0.42 });
      g.poly(starPoints(0, 0, 4, 50, 30)).stroke({ width: 1.4, color: accentBright, alpha: 0.35 });
    }));
    upper.addChild(aura);
    reg.add(aura, { spin: 0.5 * pace, alphaAmp: 0.2, alphaFreq: 2.0 });
  }

  // 首领：残破暗翼
  if (tier === 'boss') {
    const wings = makePart('extra', -10, -4);
    wings.addChild(paint((g) => {
      g.moveTo(0, 0).bezierCurveTo(-16, -22, -40, -30, -54, -20).bezierCurveTo(-44, -12, -38, -2, -36, 10).bezierCurveTo(-46, 14, -54, 24, -56, 36).bezierCurveTo(-38, 26, -18, 18, -4, 16).closePath().fill(0x1a1420).stroke({ width: 2, color: 0x3a2a44 });
      g.moveTo(-2, 2).bezierCurveTo(-16, -8, -32, -14, -50, -18).stroke({ width: 2.2, color: accent, alpha: 0.5, cap: 'round' });
      g.moveTo(-4, 12).bezierCurveTo(-20, 18, -38, 26, -50, 32).stroke({ width: 2, color: accent, alpha: 0.4, cap: 'round' });
    }));
    upper.addChild(wings);
    reg.add(wings, { rotAmp: 0.06, rotFreq: 1.4, sxAmp: 0.04, syAmp: 0.04, scaleFreq: 1.4 }, { cast: { sx: 0.15, sy: 0.15 }, attack: { sx: 0.06, sy: 0.06 } });
  }

  // 尾巴（末端带刺）
  const tail = makePart('extra', -30, 26);
  tail.addChild(paint((g) => {
    g.moveTo(6, 4).quadraticCurveTo(-8, 10, -14, 0).quadraticCurveTo(-18, -10, -8, -16).stroke({ width: 7, color: hideDark, cap: 'round' });
    g.poly([-8, -20, -16, -30, -2, -24]).fill(hide).stroke({ width: 1.4, color: hideDark });
  }));
  upper.addChild(tail);
  reg.add(tail, { rotAmp: 0.14, rotFreq: 1.9, rotPhase: 0.6, yAmp: 1.4, yFreq: 1.9 });

  // 暗影身躯
  const body = makePart('body', 0, 16);
  body.addChild(paint((g) => {
    g.ellipse(0, 0, 36, 32).fill(hide).stroke({ width: 2.4, color: hideDark });
    g.ellipse(6, 8, 22, 19).fill({ color: hideLight, alpha: 0.35 });
    g.arc(0, 0, 31, -2.6, -1.2).stroke({ width: 4, color: hideLight, alpha: 0.35, cap: 'round' });
    g.circle(-18, -6, 5).fill({ color: hideDark, alpha: 0.5 });
    g.circle(-4, -16, 3.6).fill({ color: hideDark, alpha: 0.45 });
    // 精英与首领：肩部尖刺
    if (tier !== 'normal') {
      g.poly([-34, -14, -46, -28, -26, -20]).fill(hideDark).stroke({ width: 1.5, color: darken(hideDark, 0.4) });
      g.poly([30, -16, 42, -30, 24, -22]).fill(hideDark).stroke({ width: 1.5, color: darken(hideDark, 0.4) });
    }
  }));
  upper.addChild(body);
  reg.add(body, undefined, { attack: { rot: 0.04, sx: 0.03, sy: 0.03 } });

  // 首领：胸口余烬核心
  if (tier === 'boss') {
    const core = makePart('extra', 4, 0);
    core.addChild(paint((g) => {
      g.circle(0, 0, 16).fill({ color: accent, alpha: 0.2 });
      g.poly(starPoints(0, 0, 4, 11, 4)).fill(accent);
      g.circle(0, 0, 5.5).fill(accentBright);
      g.circle(0, 0, 2.6).fill(0xffffff);
    }));
    upper.addChild(core);
    reg.add(core, { sxAmp: 0.14, syAmp: 0.14, scaleFreq: 3.2 * pace, alphaAmp: 0.16, alphaFreq: 3.2 * pace }, { cast: { sx: 0.5, sy: 0.5 }, attack: { sx: 0.3, sy: 0.3 } });
  }

  // 头部：双角、发光双眼与锯齿裂口
  const head = makePart('head', 10, -26);
  head.addChild(paint((g) => {
    const hornH = tier === 'boss' ? 34 : tier === 'elite' ? 26 : 18;
    // 双角
    g.poly([-12, -12, -22, -12 - hornH, -2, -18]).fill(hideDark).stroke({ width: 1.6, color: darken(hideDark, 0.4) });
    g.poly([10, -14, 20, -14 - hornH, 0, -20]).fill(hideDark).stroke({ width: 1.6, color: darken(hideDark, 0.4) });
    // 头颅
    g.circle(0, 0, 19).fill(hide).stroke({ width: 2.2, color: hideDark });
    // 发光双眼
    g.circle(4, -1, 9).fill({ color: accent, alpha: 0.2 });
    g.ellipse(4, -1, 4.2, 3.2).fill(accent);
    g.ellipse(12, -1, 3.8, 3).fill(accent);
    g.circle(4.4, -1, 1.8).fill(accentBright);
    g.circle(12.3, -1, 1.6).fill(accentBright);
    // 锯齿咧嘴与尖牙
    g.moveTo(-4, 8).lineTo(2, 12).lineTo(6, 8).lineTo(10, 12).lineTo(14, 7).stroke({ width: 2, color: 0x140e1e, cap: 'round' });
    g.poly([1, 9, 3, 14, 5, 9]).fill(0xf4ecd9);
    g.poly([9, 9, 11, 14, 13, 9]).fill(0xf4ecd9);
    // 首领：金冠
    if (tier === 'boss') {
      g.poly([-10, -15, -7, -27, -3, -16, 0, -30, 3, -16, 7, -27, 10, -15]).fill(gold).stroke({ width: 1.5, color: 0x6b5320 });
      g.circle(0, -18, 2.4).fill(accentBright);
    }
  }));
  upper.addChild(head);
  reg.add(head, { rotAmp: 0.04, rotFreq: 1.7, yAmp: 0.8, yFreq: 1.7 }, { attack: { rot: 0.08 }, cast: { rot: -0.06 }, hit: { rot: -0.16 } });

  // 利爪手臂
  const weapon = makePart('weapon', 26, 4);
  weapon.addChild(paint((g) => {
    g.moveTo(-6, -6).lineTo(8, -2).stroke({ width: 10, color: hideDark, cap: 'round' });
    g.circle(10, 0, 7).fill(hide).stroke({ width: 1.6, color: hideDark });
    // 三根利爪
    g.poly([14, -5, 30, -10, 16, 1]).fill(hideLight).stroke({ width: 1.3, color: hideDark });
    g.poly([16, 0, 32, 2, 16, 7]).fill(hideLight).stroke({ width: 1.3, color: hideDark });
    g.poly([14, 5, 27, 14, 12, 11]).fill(hideLight).stroke({ width: 1.3, color: hideDark });
    g.circle(30, -10, 2.4).fill(accentBright);
    g.circle(32, 2, 2.4).fill(accentBright);
    g.circle(27, 14, 2.2).fill(accent);
  }));
  upper.addChild(weapon);
  reg.add(
    weapon,
    { rotAmp: 0.08, rotFreq: 2.4, rotPhase: 0.4, yAmp: 1.2, yFreq: 2.2 },
    { attack: { rot: 1.15, x: 4 }, cast: { rot: -0.4 }, hit: { rot: -0.16 } },
  );

  // 周身暗影残光
  const motes = makePart('extra', 36, -40);
  motes.addChild(makeMotes([[0, 0, 2.6, 4.4], [8, 6, 2, 3.6], [-6, 6, 1.8, 3.2]], accent, accentBright));
  upper.addChild(motes);
  reg.add(motes, { orbit: 7, orbitSpeed: 1.5 * pace, orbitPhase: 0.3, orbitSquash: 0.7, alphaAmp: 0.5, alphaFreq: 3.2, rotAmp: 0.2, rotFreq: 1.4 });

  // 攻击弧光、受击闪白与施法光环
  const strikeRadius = tier === 'boss' ? 66 : tier === 'elite' ? 58 : 50;
  const strike = makeSlashStrike(strikeRadius, accent, accentBright, tier === 'boss' ? 16 : 12);
  strike.position.set(12, -6);
  root.addChild(strike);
  const flash = makeFlash([[0, 6, 36, 38], [10, -26, 20, 20]]);
  root.addChild(flash);
  const glow = makeCastGlow(accent, accentBright, tier === 'boss' ? 56 : 44);
  glow.position.set(2, 4);
  root.addChild(glow);

  return createActor(view, root, {
    dir: -1,
    baseScale: bodyScale,
    offsetY: 58 * (1 - bodyScale),
    lunge: 26,
    attackLean: 0.09,
    hitLean: 0.14,
    hitKnock: 6,
    castRise: 3,
    parts: reg.list,
    strike,
    strikeTravel: 24,
    strikeSpin: 1.0,
    flash,
    glow,
  });
}

// ---------------------------------------------------------------------------
// 敌人入口：按 defId 分发到专属立绘，未知 defId 走兜底魔物
// ---------------------------------------------------------------------------

type EnemyKind =
  | 'spireCultist'
  | 'mawBeast'
  | 'knifeThrower'
  | 'eliteKnight'
  | 'eliteWitch'
  | 'archivist'
  | 'bellkeeper'
  | 'spirelord'
  | 'unknown';

// 把 defId 归一化为已知敌人类型，兼容大小写、下划线与常见别名；无法识别时返回 unknown。
function resolveEnemyKind(defId: string | undefined): EnemyKind {
  const key = (defId ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (!key) return 'unknown';
  if (key.includes('archivist') || key.includes('librarian') || key.includes('scholar')) return 'archivist';
  if (key.includes('bellkeeper') || key.includes('bell')) return 'bellkeeper';
  if (key.includes('spirelord') || key.includes('lord')) return 'spirelord';
  if (key.includes('cultist')) return 'spireCultist';
  if (key.includes('maw') || key.includes('beast')) return 'mawBeast';
  if (key.includes('knife') || key.includes('thrower') || key.includes('rogue')) return 'knifeThrower';
  if (key.includes('knight')) return 'eliteKnight';
  if (key.includes('witch') || key.includes('hex')) return 'eliteWitch';
  return 'unknown';
}

/**
 * 构建敌人 / 首领的矢量角色立绘与可驱动动画。
 * 按 defId 选择专属造型；无法识别的 defId 回退为通用暗影魔物，并按 isBoss / isElite 调整体量，不会抛错。
 */
export function buildDeckEnemy(options: DeckEnemyArtOptions = {}): DeckActor {
  const scale = options.scale ?? 1;
  switch (resolveEnemyKind(options.defId)) {
    case 'spireCultist':
      return buildSpireCultist(options, scale);
    case 'mawBeast':
      return buildMawBeast(options, scale);
    case 'knifeThrower':
      return buildKnifeThrower(options, scale);
    case 'eliteKnight':
      return buildEliteKnight(options, scale);
    case 'eliteWitch':
      return buildEliteWitch(options, scale);
    case 'archivist':
      return buildArchivist(options, scale);
    case 'bellkeeper':
      return buildBellkeeper(options, scale);
    case 'spirelord':
      return buildSpirelord(options, scale);
    case 'unknown':
    default:
      return buildGenericEnemy(options, scale);
  }
}
