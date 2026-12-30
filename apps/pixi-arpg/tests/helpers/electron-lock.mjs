// 跨进程串行化 Electron 自动化测试：多个测试文件同时拉起隐藏窗口时 loadFile 偶发 ERR_FAILED，
// 这里用临时目录独占锁文件保证同一时刻只有一个 Electron 测试进程运行，避免窗口初始化互相干扰。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DEFAULT_LOCK_PATH = path.join(os.tmpdir(), 'pixi-arpg-electron-suite.lock');
const DEFAULT_WAIT_MS = 300000;
const DEFAULT_STALE_MS = 420000;
const MALFORMED_GRACE_MS = 5000;
const POLL_MS = 250;

// 判断锁文件中记录的进程是否仍在运行：ESRCH 视为已退出，EPERM 等权限错误保守视为存活。
function isProcessAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return Boolean(error && error.code === 'EPERM');
  }
}

// 读取锁文件原文与解析结果，文件不存在时返回空原文，内容不完整或非 JSON 时 info 为 null。
function readLock(lockPath) {
  let raw = '';
  try {
    raw = fs.readFileSync(lockPath, 'utf8');
  } catch {
    return { raw: '', info: null };
  }
  try {
    const info = JSON.parse(raw);
    if (!info || typeof info !== 'object') return { raw, info: null };
    return { raw, info };
  } catch {
    return { raw, info: null };
  }
}

// 仅当锁文件内容仍与判定时一致才删除，避免误删等待期间其他进程新建的锁。
function removeIfUnchanged(lockPath, expectedRaw) {
  const current = readLock(lockPath);
  if (current.raw !== expectedRaw) return;
  try {
    fs.unlinkSync(lockPath);
  } catch {
    // 其他等待进程可能已先清理该锁文件。
  }
}

// 清理失效锁：持有进程已退出、锁文件超过 staleMs，或内容持续不可解析超过短暂宽限期。
function removeStaleLock(lockPath, staleMs) {
  let stat;
  try {
    stat = fs.statSync(lockPath);
  } catch {
    return;
  }
  const { raw, info } = readLock(lockPath);
  const age = Date.now() - stat.mtimeMs;
  if (!info) {
    if (age > MALFORMED_GRACE_MS) removeIfUnchanged(lockPath, raw);
    return;
  }
  if (!isProcessAlive(info.pid) || age > staleMs) removeIfUnchanged(lockPath, raw);
}

// 创建独占锁文件并写入持有者信息，写入失败时关闭描述符并删除刚创建的空锁文件。
function createLockFile(lockPath, payload) {
  const fd = fs.openSync(lockPath, 'wx');
  try {
    fs.writeSync(fd, payload);
  } catch (error) {
    try {
      fs.closeSync(fd);
    } catch {
      // 描述符已失效时无需重复关闭。
    }
    try {
      fs.unlinkSync(lockPath);
    } catch {
      // 锁文件已被清理时忽略。
    }
    throw error;
  }
  fs.closeSync(fd);
}

// 轮询尝试创建独占锁文件，成功返回释放函数；超时抛出包含持有者信息的错误。
async function acquireLock(label, waitMs, staleMs, lockPath) {
  const started = Date.now();
  const token = `${process.pid}-${started}-${Math.random().toString(36).slice(2)}`;
  for (;;) {
    try {
      createLockFile(lockPath, JSON.stringify({ pid: process.pid, label, token, startedAt: started }));
      return () => {
        try {
          const { info } = readLock(lockPath);
          if (!info || (info.pid === process.pid && info.token === token)) fs.unlinkSync(lockPath);
        } catch {
          // 锁文件已被清理时无需重复删除。
        }
      };
    } catch (error) {
      if (!error || error.code !== 'EEXIST') throw error;
    }
    removeStaleLock(lockPath, staleMs);
    if (Date.now() - started >= waitMs) {
      const { info: holder } = readLock(lockPath);
      throw new Error(
        `等待 Electron 测试锁超时（${Math.round(waitMs / 1000)}s）：当前持有者 ${holder ? `${holder.label} pid=${holder.pid}` : '未知'}`,
      );
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

// 在跨进程互斥锁内执行 Electron 测试任务，任务结束后无论成功失败都释放锁；lockPath 供单元测试隔离锁文件。
export async function withElectronLock(task, options = {}) {
  const label = options.label ?? 'electron-test';
  const waitMs = options.waitMs ?? DEFAULT_WAIT_MS;
  const staleMs = options.staleMs ?? DEFAULT_STALE_MS;
  const lockPath = options.lockPath ?? DEFAULT_LOCK_PATH;
  const release = await acquireLock(label, waitMs, staleMs, lockPath);
  try {
    return await task();
  } finally {
    release();
  }
}
