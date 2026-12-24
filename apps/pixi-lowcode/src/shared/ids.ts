let sequence = 0;

/** 生成带前缀的短唯一标识，用于页面、节点、动画片段、交互与动作 */
export function createId(prefix: string): string {
  sequence += 1;
  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${time}${sequence.toString(36)}${random}`;
}
