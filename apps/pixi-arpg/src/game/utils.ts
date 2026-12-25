export const TAU = Math.PI * 2;

// 将数值限制在指定闭区间内。
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// 在起止值之间按比例线性插值。
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// 以指数平滑方式逼近目标值，帧率变化时保持一致手感。
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

// 计算两点之间的欧氏距离。
export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

// 将角度差归一化到 [-PI, PI] 区间。
export function angleDelta(from: number, to: number): number {
  let delta = (to - from) % TAU;
  if (delta > Math.PI) delta -= TAU;
  if (delta < -Math.PI) delta += TAU;
  return delta;
}

// 缓出三次方曲线，用于界面与特效收尾。
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

// 缓出回弹曲线，用于伤害数字与抽卡感反馈。
export function easeOutBack(t: number): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

// 将秒数格式化为 mm:ss 计时文本。
export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 将剩余秒数按向上取整格式化为倒计时文本，避免首帧少一秒或最后一秒提前显示 00:00。
export function formatCountdown(seconds: number): string {
  return formatTime(Math.ceil(Math.max(0, seconds)));
}

// 为整数添加千分位分隔符。
export function formatNumber(value: number): string {
  return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// 从数组中随机取出一个元素。
export function randomPick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

// 在起止区间内取随机浮点数。
export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
