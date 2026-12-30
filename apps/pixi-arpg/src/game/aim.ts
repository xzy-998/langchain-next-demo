// 瞄准辅助、虚拟摇杆死区与触控布局的纯计算模块，供游戏循环与自动化测试共用。

/** 默认自动瞄准搜索半径（像素）：约 0.45 屏高；首领放宽到 BOSS_AIM_RANGE。 */
export const AIM_RANGE = 560;
/** 首领的放宽搜索半径（像素）。 */
export const BOSS_AIM_RANGE = 720;
/** 切换目标后的最短冷却（秒）：冷却内保持当前目标不切换。 */
export const AIM_SWITCH_COOLDOWN = 0.35;
/** 迟滞比例：新目标评分需低于当前目标 15%（即 ×0.85）以上才允许切换。 */
export const AIM_SWITCH_ADVANTAGE = 0.15;
/** 方向加权上限：aimAssist=1 时，身后目标评分最多放大到 1 + 0.6 倍。 */
export const AIM_ANGLE_WEIGHT_MAX = 0.6;
/** 首领作为目标的评分倍率（略优先于同距离的普通怪）。 */
export const AIM_BOSS_SCORE_MUL = 0.85;
/** 辅助瞄准最大转身角速度：aimAssist=0 时 20 rad/s，1 时 8 rad/s（0.6 时约 12.8 rad/s）。 */
export const AIM_TURN_RATE_LOW = 20;
export const AIM_TURN_RATE_HIGH = 8;
/** 手柄右摇杆摩擦辅助：±10° 锥内转向速度乘以 `lerp(1, 0.72, aimAssist)`；偏离 > 60° 取消辅助目标。 */
export const GAMEPAD_AIM_CONE_DEG = 10;
export const GAMEPAD_AIM_CANCEL_DEG = 60;
export const GAMEPAD_AIM_FRICTION_MIN = 0.72;
/** 投射物发射瞬间的最大偏折角度（4° × aimAssist）。 */
export const AIM_DEFLECT_MAX_DEG = 4;

// 数值夹在 [min, max] 区间内。
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// 将角度归一化到 (-π, π]。
export function normalizeAngle(angle: number): number {
  let value = angle;
  while (value > Math.PI) value -= Math.PI * 2;
  while (value <= -Math.PI) value += Math.PI * 2;
  return value;
}

/** 虚拟摇杆采样结果：x/y 为缩放后的向量，mag 为 0–1 幅度。 */
export interface JoystickSample {
  x: number;
  y: number;
  mag: number;
}

/**
 * 应用缩放径向死区：幅度 ≤ deadzone 输出 0；超过时按 `(raw - dz) / (1 - dz)` 重新映射并保持方向。
 * 例：dz=0.1、raw=0.5 时输出约 0.444。
 */
export function applyJoystickDeadzone(rawX: number, rawY: number, deadzone = 0.1): JoystickSample {
  const dz = clamp(deadzone, 0, 0.9);
  const mag = Math.hypot(rawX, rawY);
  if (mag <= dz || mag === 0) return { x: 0, y: 0, mag: 0 };
  const scaled = Math.min(1, (mag - dz) / (1 - dz));
  return { x: (rawX / mag) * scaled, y: (rawY / mag) * scaled, mag: scaled };
}

/** 自动瞄准候选目标。 */
export interface AimCandidate {
  id: number;
  x: number;
  y: number;
  alive: boolean;
  boss?: boolean;
}

/** 自动瞄准选择参数：aimAssist 0–1；currentId/currentScore/sinceSwitch 用于迟滞与切换冷却。 */
export interface AimPickOptions {
  aimAssist: number;
  maxRange?: number;
  bossRange?: number;
  currentId?: number | null;
  currentScore?: number;
  sinceSwitch?: number;
}

/** 自动瞄准选中结果。 */
export interface AimTargetSelection {
  id: number;
  score: number;
  x: number;
  y: number;
  distance: number;
}

/**
 * 单个候选目标的评分：`distance × (1 + 0.6 × aimAssist × (1 − max(0, cosΔ))) × (boss ? 0.85 : 1)`。
 * cosΔ 为目标方向与当前朝向（移动/瞄准方向）的夹角余弦；朝向附近的目标评分更低（更优先）。
 */
export function aimScore(distance: number, cosDelta: number, aimAssist: number, boss: boolean): number {
  const assist = clamp(aimAssist, 0, 1);
  const angleWeight = AIM_ANGLE_WEIGHT_MAX * assist;
  const penalty = 1 + angleWeight * (1 - Math.max(0, cosDelta));
  return distance * penalty * (boss ? AIM_BOSS_SCORE_MUL : 1);
}

/**
 * 自动瞄准目标选择（带迟滞与切换冷却）：
 * 1. 过滤存活且距离在射程内的目标（首领用更大射程）；射程外无目标时返回 null；
 * 2. 当前目标仍有效且处于 0.35 秒切换冷却内时保持当前目标；
 * 3. 新目标评分需优于当前目标 15% 以上才切换；同分保留当前目标，避免两个等距敌人间抖动；
 * 4. 当前目标死亡/超范围时直接切到当前最佳目标。
 */
export function pickAimTarget(
  candidates: readonly AimCandidate[],
  px: number,
  py: number,
  dirX: number,
  dirY: number,
  options: AimPickOptions,
): AimTargetSelection | null {
  const dirLen = Math.hypot(dirX, dirY);
  const ux = dirLen > 1e-6 ? dirX / dirLen : 0;
  const uy = dirLen > 1e-6 ? dirY / dirLen : 0;
  const maxRange = options.maxRange ?? AIM_RANGE;
  const bossRange = options.bossRange ?? BOSS_AIM_RANGE;
  let best: AimTargetSelection | null = null;
  let current: AimTargetSelection | null = null;
  for (const candidate of candidates) {
    if (!candidate.alive) continue;
    const dx = candidate.x - px;
    const dy = candidate.y - py;
    const distance = Math.hypot(dx, dy);
    const range = candidate.boss ? Math.max(maxRange, bossRange) : maxRange;
    if (distance > range) continue;
    const cosDelta = distance > 1e-6 && dirLen > 1e-6 ? (dx * ux + dy * uy) / distance : 0;
    const score = aimScore(distance, cosDelta, options.aimAssist, Boolean(candidate.boss));
    const entry: AimTargetSelection = { id: candidate.id, score, x: candidate.x, y: candidate.y, distance };
    if (options.currentId === candidate.id) current = entry;
    if (!best || score < best.score - 1e-9) best = entry;
  }
  if (!best) return null;
  if (current) {
    if (best.id === current.id) return current;
    // 同分或评分差在 1e-9 内时保留当前目标。
    if (best.score >= current.score - 1e-9) return current;
    if ((options.sinceSwitch ?? Number.POSITIVE_INFINITY) < AIM_SWITCH_COOLDOWN) return current;
    const currentScore = options.currentScore ?? current.score;
    if (best.score >= currentScore * (1 - AIM_SWITCH_ADVANTAGE)) return current;
    return best;
  }
  return best;
}

/** 辅助瞄准在当前强度下的最大转身角速度（rad/s）：20 线性降到 8。 */
export function aimTurnRate(aimAssist: number): number {
  const assist = clamp(aimAssist, 0, 1);
  return AIM_TURN_RATE_LOW + (AIM_TURN_RATE_HIGH - AIM_TURN_RATE_LOW) * assist;
}

/**
 * 平滑转向：把当前朝向按最大角速度限制朝目标角度插值，避免单帧硬跳。
 * rateMul 用于手柄摩擦辅助等场景进一步限制转向速度。
 */
export function stepAimAngle(current: number, target: number, dt: number, aimAssist: number, rateMul = 1): number {
  const diff = normalizeAngle(target - current);
  const maxStep = aimTurnRate(aimAssist) * Math.max(0, dt) * Math.max(0, rateMul);
  if (Math.abs(diff) <= maxStep) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxStep);
}

/** 手柄右摇杆摩擦辅助判定：锥内助力、偏离过远取消、其余保持原速。 */
export interface GamepadConeAssist {
  assisted: boolean;
  turnMul: number;
  cancel: boolean;
}

export function gamepadAimAssist(inputAngle: number, targetAngle: number, aimAssist: number): GamepadConeAssist {
  const assist = clamp(aimAssist, 0, 1);
  if (assist <= 0) return { assisted: false, turnMul: 1, cancel: false };
  const diffDeg = (Math.abs(normalizeAngle(targetAngle - inputAngle)) * 180) / Math.PI;
  if (diffDeg > GAMEPAD_AIM_CANCEL_DEG) return { assisted: false, turnMul: 1, cancel: true };
  if (diffDeg <= GAMEPAD_AIM_CONE_DEG) {
    return { assisted: true, turnMul: 1 + (GAMEPAD_AIM_FRICTION_MIN - 1) * assist, cancel: false };
  }
  return { assisted: false, turnMul: 1, cancel: false };
}

/** 投射物偏折：把发射角度朝目标偏折最多 `4° × aimAssist`（保持在目标方向的同侧）。 */
export function deflectAngle(angle: number, targetAngle: number, aimAssist: number): number {
  const assist = clamp(aimAssist, 0, 1);
  if (assist <= 0) return normalizeAngle(angle);
  const diff = normalizeAngle(targetAngle - angle);
  const max = (AIM_DEFLECT_MAX_DEG * Math.PI * assist) / 180;
  return normalizeAngle(angle + clamp(diff, -max, max));
}

// ---------------------------------------------------------------------------
// 触控布局常量（基准画布 1440×810，实际布局按右下/左下锚点偏移）
// ---------------------------------------------------------------------------

export const TOUCH_JOYSTICK_BASE_RADIUS = 86;
export const TOUCH_JOYSTICK_KNOB_RADIUS = 38;
export const TOUCH_JOYSTICK_KNOB_TRAVEL = 64;
export const TOUCH_ATTACK_RADIUS = 54;
export const TOUCH_SKILL_RADIUS = 42;
export const TOUCH_BUTTON_MIN_SPACING = 96;
export const TOUCH_SAFE_MARGIN_BOTTOM = 28;
export const TOUCH_HIT_PADDING = 8;

/** 触控按钮布局项。 */
export interface TouchButtonLayout {
  role: 'attack' | 'q' | 'e' | 'dash';
  x: number;
  y: number;
  r: number;
}

// 按钮圆心距右下角的偏移（基准 1440×810 下与原设计坐标一致）。
const TOUCH_BUTTON_OFFSETS: Record<TouchButtonLayout['role'], { right: number; bottom: number; r: number }> = {
  attack: { right: 168, bottom: 164, r: TOUCH_ATTACK_RADIUS },
  q: { right: 322, bottom: 132, r: TOUCH_SKILL_RADIUS },
  e: { right: 236, bottom: 236, r: TOUCH_SKILL_RADIUS },
  dash: { right: 108, bottom: 272, r: TOUCH_SKILL_RADIUS },
};

/**
 * 计算触控按钮位置：以右下角为锚点保持固定间距（任意画布尺寸下均满足圆心距 ≥ 96px 且不越界）；
 * mirror=true 时镜像到左下角（左右手布局）。
 */
export function touchButtonLayout(width: number, height: number, mirror: boolean): TouchButtonLayout[] {
  const roles: Array<TouchButtonLayout['role']> = ['attack', 'q', 'e', 'dash'];
  return roles.map((role) => {
    const offset = TOUCH_BUTTON_OFFSETS[role];
    return {
      role,
      x: mirror ? offset.right : width - offset.right,
      y: height - offset.bottom,
      r: offset.r,
    };
  });
}

/** 计算虚拟摇杆停靠点：距底边 168px、距边 176px，保证摇杆底座与底部安全区留有余量。 */
export function touchJoystickLayout(width: number, height: number, mirror: boolean): { x: number; y: number } {
  return { x: mirror ? width - 176 : 176, y: height - 168 };
}

/** 搜打撤专用触控按钮角色：搜刮（等同 F 键）与安全箱（等同 G 键）。 */
export type ExtractionTouchRole = 'loot' | 'safe';

/** 搜打撤专用触控按钮布局项。 */
export interface ExtractionTouchButtonLayout {
  role: ExtractionTouchRole;
  x: number;
  y: number;
  r: number;
}

// 搜打撤按钮圆心距右下角的偏移：位于技能键内侧上方，与既有按钮保持 ≥ 96px 间距。
const EXTRACTION_TOUCH_OFFSETS: Record<ExtractionTouchRole, { right: number; bottom: number; r: number }> = {
  loot: { right: 380, bottom: 250, r: TOUCH_SKILL_RADIUS },
  safe: { right: 400, bottom: 350, r: TOUCH_SKILL_RADIUS },
};

/**
 * 计算搜打撤专用触控按钮位置（搜刮 / 安全箱）：与技能键同侧镜像，任意画布尺寸下不越界、
 * 与技能键间距 ≥ 96px 且不遮挡虚拟摇杆。
 */
export function extractionTouchButtonLayout(width: number, height: number, mirror: boolean): ExtractionTouchButtonLayout[] {
  const roles: ExtractionTouchRole[] = ['loot', 'safe'];
  return roles.map((role) => {
    const offset = EXTRACTION_TOUCH_OFFSETS[role];
    return {
      role,
      x: mirror ? offset.right : width - offset.right,
      y: height - offset.bottom,
      r: offset.r,
    };
  });
}

// ---------------------------------------------------------------------------
// 塔防建造菜单布局（画布内触控/鼠标共用，位于摇杆与技能键之间的中央安全带）
// ---------------------------------------------------------------------------

/** 塔防菜单按钮动作类型：选塔种、确认建造、重建、升级、出售、切索敌、取消。 */
export type TowerMenuAction = 'kind' | 'confirm' | 'rebuild' | 'upgrade' | 'sell' | 'target' | 'cancel';

/** 塔防菜单按钮声明（由界面按当前选中状态生成）。 */
export interface TowerMenuButtonSpec {
  id: string;
  action: TowerMenuAction;
  kindId?: string;
}

/** 塔防菜单按钮命中矩形。 */
export interface TowerMenuButtonLayout extends TowerMenuButtonSpec {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 塔防建造菜单整体布局：面板矩形、标题基线与两行按钮区域。 */
export interface TowerMenuLayout {
  panel: { x: number; y: number; w: number; h: number };
  titleX: number;
  titleY: number;
  row1: TowerMenuButtonLayout[];
  row2: TowerMenuButtonLayout[];
}

const TOWER_MENU_HEADER_HEIGHT = 26;
const TOWER_MENU_ROW_PRIMARY_HEIGHT = 56;
const TOWER_MENU_ROW_ACTION_HEIGHT = 42;
const TOWER_MENU_ROW_GAP = 8;
const TOWER_MENU_PAD_TOP = 8;
const TOWER_MENU_PAD_BOTTOM = 12;
const TOWER_MENU_PAD_X = 10;
const TOWER_MENU_BOTTOM_MARGIN = 94;
// 顶部翻转安全线：避开 HUD 与「开始第 1 波」按钮（y 94..140）及左上模式仪表盘（至 y 158）。
const TOWER_MENU_TOP_MARGIN = 164;
const TOWER_MENU_MAX_WIDTH = 660;

/**
 * 计算塔防建造菜单布局：面板横向居中于虚拟摇杆与技能键之间的安全带（左右手布局分别镜像），
 * 纵向位于底部技能栏上方；第一行放塔种卡片或功能按钮，第二行放确认/取消。任意画布尺寸下
 * 面板不越界、不超出底部安全区，且不遮挡摇杆与技能键。
 * 传入 avoid（当前选中的建塔点或防御塔）时，若底部面板会盖住该点则改放到画布上方，
 * 避免菜单挡住正在操作的塔位及邻近低处建塔点。
 */
export function towerMenuLayout(
  width: number,
  height: number,
  mirror: boolean,
  row1: readonly TowerMenuButtonSpec[],
  row2: readonly TowerMenuButtonSpec[],
  avoid?: { x: number; y: number; radius?: number },
): TowerMenuLayout {
  // 安全带端点：右手布局时摇杆在左、技能键在右；左手布局镜像。
  const bandStart = mirror ? 322 + TOUCH_SKILL_RADIUS : 176 + TOUCH_JOYSTICK_BASE_RADIUS;
  const bandEnd = mirror ? width - (176 + TOUCH_JOYSTICK_BASE_RADIUS) : width - (322 + TOUCH_SKILL_RADIUS);
  const innerBand = Math.max(120, bandEnd - bandStart - 40);
  const panelW = Math.min(TOWER_MENU_MAX_WIDTH, innerBand);
  const panelX = bandStart + 20 + (bandEnd - bandStart - 40 - panelW) / 2;
  const hasRow1 = row1.length > 0;
  const hasRow2 = row2.length > 0;
  let panelH = TOWER_MENU_PAD_TOP + TOWER_MENU_HEADER_HEIGHT + TOWER_MENU_PAD_BOTTOM;
  if (hasRow1) panelH += TOWER_MENU_ROW_PRIMARY_HEIGHT;
  if (hasRow2) panelH += (hasRow1 ? TOWER_MENU_ROW_GAP : 0) + TOWER_MENU_ROW_ACTION_HEIGHT;
  let panelY = height - TOWER_MENU_BOTTOM_MARGIN - panelH;
  if (avoid) {
    // 面板矩形按避让半径外扩后包含选中点，则翻转到顶部安全区，保证塔位仍可点按。
    const radius = Math.max(0, avoid.radius ?? 0);
    const covered =
      avoid.x >= panelX - radius &&
      avoid.x <= panelX + panelW + radius &&
      avoid.y >= panelY - radius &&
      avoid.y <= panelY + panelH + radius;
    if (covered) panelY = TOWER_MENU_TOP_MARGIN;
  }
  const innerX = panelX + TOWER_MENU_PAD_X;
  const innerW = panelW - TOWER_MENU_PAD_X * 2;
  const placeRow = (specs: readonly TowerMenuButtonSpec[], y: number, h: number): TowerMenuButtonLayout[] => {
    if (specs.length === 0) return [];
    const gap = specs.length > 1 ? Math.min(10, innerW * 0.02) : 0;
    const w = (innerW - gap * (specs.length - 1)) / specs.length;
    return specs.map((spec, index) => ({
      ...spec,
      x: innerX + index * (w + gap),
      y,
      w,
      h,
    }));
  };
  const row1Y = panelY + TOWER_MENU_PAD_TOP + TOWER_MENU_HEADER_HEIGHT;
  const row1Buttons = placeRow(row1, row1Y, TOWER_MENU_ROW_PRIMARY_HEIGHT);
  const row2Y = hasRow1 ? row1Y + TOWER_MENU_ROW_PRIMARY_HEIGHT + TOWER_MENU_ROW_GAP : row1Y;
  const row2Buttons = placeRow(row2, row2Y, TOWER_MENU_ROW_ACTION_HEIGHT);
  return {
    panel: { x: panelX, y: panelY, w: panelW, h: panelH },
    titleX: innerX + 4,
    titleY: panelY + TOWER_MENU_PAD_TOP + TOWER_MENU_HEADER_HEIGHT / 2,
    row1: row1Buttons,
    row2: row2Buttons,
  };
}

/** 判断点 (x, y) 是否落在矩形内（可带外扩命中边距）。 */
export function pointInRect(x: number, y: number, rect: { x: number; y: number; w: number; h: number }, padding = 0): boolean {
  return x >= rect.x - padding && x <= rect.x + rect.w + padding && y >= rect.y - padding && y <= rect.y + rect.h + padding;
}
