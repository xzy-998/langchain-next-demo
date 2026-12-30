import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withElectronLock } from './helpers/electron-lock.mjs';

test('Electron 测试锁串行互斥、超时可诊断且释放后可再次获取', async () => {
  // 单元测试使用独立临时锁文件，避免与并行运行的 Electron 冒烟 / 全模板通关测试争用全局锁。
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-lock-test-'));
  const lockPath = path.join(dir, 'suite.lock');
  const order = [];
  let releaseFirst;
  let first;
  try {
    // 第一个任务占锁直到外部手动释放，用于模拟长时间运行的 Electron 冒烟进程。
    first = withElectronLock(
      () => new Promise((resolve) => {
        order.push('first-in');
        releaseFirst = resolve;
      }),
      { label: 'unit-a', waitMs: 2000, lockPath },
    );
    // 等待首个任务真正进入临界区后再尝试第二次占锁。
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(order, ['first-in']);
    await assert.rejects(
      withElectronLock(async () => {
        order.push('should-not-run');
      }, { label: 'unit-b', waitMs: 450, lockPath }),
      /等待 Electron 测试锁超时（0s）：当前持有者 unit-a/,
    );
    releaseFirst();
    await first;
    const result = await withElectronLock(async () => {
      order.push('after');
      return 42;
    }, { label: 'unit-c', waitMs: 2000, lockPath });
    assert.equal(result, 42);
    assert.deepEqual(order, ['first-in', 'after']);
  } finally {
    if (releaseFirst) releaseFirst();
    if (first) await first.catch(() => {});
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Electron 测试锁可回收残留的空锁文件与已退出进程锁', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-arpg-lock-test-'));
  const lockPath = path.join(dir, 'suite.lock');
  try {
    // 模拟持锁进程在写入前被杀留下的空锁文件，超过短暂宽限期后应被回收。
    fs.writeFileSync(lockPath, '', 'utf8');
    const old = new Date(Date.now() - 60000);
    fs.utimesSync(lockPath, old, old);
    const emptyRecovered = await withElectronLock(async () => 'ok', { label: 'unit-empty', waitMs: 1500, lockPath });
    assert.equal(emptyRecovered, 'ok');
    assert.equal(fs.existsSync(lockPath), false);
    // 模拟崩溃遗留的锁记录指向已退出进程时应立即回收。
    fs.writeFileSync(lockPath, JSON.stringify({ pid: 2147483646, label: 'dead-holder', token: 'dead', startedAt: Date.now() }), 'utf8');
    const deadRecovered = await withElectronLock(async () => 'ok', { label: 'unit-dead', waitMs: 1500, lockPath });
    assert.equal(deadRecovered, 'ok');
    assert.equal(fs.existsSync(lockPath), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
