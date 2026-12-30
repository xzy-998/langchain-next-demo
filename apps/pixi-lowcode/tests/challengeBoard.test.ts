/**
 * 团队棋盘纯逻辑测试：棋盘创建、3×3 / 4×4 连线判定、空位查询与奖励卡抽取。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { availableCells, boardFull, boardWinner, createChallengeBoard, drawRewardCard } from '@/shared/challengeBoard';

test('3×3 棋盘：横线、竖线、对角线判定与平局', () => {
  const board = createChallengeBoard(3);
  assert.equal(board.length, 9);
  assert.equal(boardWinner(board, 3), null);
  board[0] = '红队';
  board[1] = '红队';
  board[2] = '红队';
  assert.deepEqual(boardWinner(board, 3), { winner: '红队', line: [0, 1, 2] });
  assert.equal(boardFull(board), false);
  const colBoard = createChallengeBoard(3);
  colBoard[1] = '蓝队';
  colBoard[4] = '蓝队';
  colBoard[7] = '蓝队';
  assert.deepEqual(boardWinner(colBoard, 3), { winner: '蓝队', line: [1, 4, 7] });
  const diag = createChallengeBoard(3);
  diag[0] = '红队';
  diag[4] = '红队';
  diag[8] = '红队';
  assert.equal(boardWinner(diag, 3)?.winner, '红队');
  const anti = createChallengeBoard(3);
  anti[2] = '蓝队';
  anti[4] = '蓝队';
  anti[6] = '蓝队';
  assert.equal(boardWinner(anti, 3)?.winner, '蓝队');
});

test('4×4 棋盘需要连成 4 格；长度 3 不算连线', () => {
  const board = createChallengeBoard(4);
  assert.equal(board.length, 16);
  board[0] = '红队';
  board[1] = '红队';
  board[2] = '红队';
  assert.equal(boardWinner(board, 4), null);
  board[3] = '红队';
  assert.deepEqual(boardWinner(board, 4), { winner: '红队', line: [0, 1, 2, 3] });
  assert.deepEqual(availableCells(board), [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
});

test('满盘与奖励卡抽取', () => {
  const full = Array.from({ length: 9 }, (_, i) => (i % 2 === 0 ? '甲队' : '乙队'));
  assert.equal(boardFull(full), true);
  assert.equal(boardFull([]), false);
  assert.equal(drawRewardCard([], () => 0), null);
  assert.equal(drawRewardCard(['双倍分', '免答卡'], () => 0), '双倍分');
  assert.equal(drawRewardCard(['双倍分', '免答卡'], () => 0.99), '免答卡');
});
