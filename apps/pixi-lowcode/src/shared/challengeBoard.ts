/**
 * 单机大屏团队棋盘纯逻辑：3×3 / 4×4 题板创建、连线判定（横 / 竖 / 两条对角线）、
 * 空位查询与连胜奖励卡抽取；不访问 DOM，供运行时浮层与单元测试共用。
 */

/** 棋盘格子标记：队伍名称（已占领）或 null（空格） */
export type BoardCell = string | null;

/** 创建空棋盘 */
export function createChallengeBoard(size: 3 | 4): BoardCell[] {
  const n = size === 4 ? 4 : 3;
  return Array.from({ length: n * n }, () => null);
}

/** 判定棋盘连线：返回获胜队伍与命中的格子索引；无连线返回 null */
export function boardWinner(cells: BoardCell[], size: 3 | 4): { winner: string; line: number[] } | null {
  const n = size === 4 ? 4 : 3;
  const lines: number[][] = [];
  for (let row = 0; row < n; row += 1) lines.push(Array.from({ length: n }, (_, col) => row * n + col));
  for (let col = 0; col < n; col += 1) lines.push(Array.from({ length: n }, (_, row) => row * n + col));
  lines.push(Array.from({ length: n }, (_, i) => i * n + i));
  lines.push(Array.from({ length: n }, (_, i) => i * n + (n - 1 - i)));
  for (const line of lines) {
    const first = cells[line[0]];
    if (!first) continue;
    if (line.every((index) => cells[index] === first)) return { winner: first, line };
  }
  return null;
}

/** 棋盘是否已满（所有格子均被占领） */
export function boardFull(cells: BoardCell[]): boolean {
  return cells.length > 0 && cells.every((cell) => cell !== null);
}

/** 列出所有空格索引 */
export function availableCells(cells: BoardCell[]): number[] {
  const result: number[] = [];
  cells.forEach((cell, index) => {
    if (cell === null) result.push(index);
  });
  return result;
}

/** 从奖励卡列表中按 rng 抽取一张；空列表返回 null */
export function drawRewardCard(cards: string[], rng: () => number = Math.random): string | null {
  if (cards.length === 0) return null;
  const index = Math.min(cards.length - 1, Math.max(0, Math.floor(rng() * cards.length)));
  return cards[index] ?? null;
}
