import assert from 'node:assert/strict';
import {
  PENDING_AUTO_RESUME_KEY,
  forgetPendingAutoResume,
  readPendingAutoResumes,
  rememberPendingAutoResume,
  writePendingAutoResumes,
  type AutoResumeStorage,
} from '../src/lib/pending-auto-resume.ts';

// 内存会话存储：模拟浏览器 sessionStorage 的读写与移除。
function createStorage() {
  const values = new Map<string, string>();
  const storage: AutoResumeStorage & { values: Map<string, string> } = {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: (key) => { values.delete(key); },
  };
  return storage;
}

const storage = createStorage();

// 未记录或存储不可用时返回空对象，不抛出异常。
assert.deepEqual(readPendingAutoResumes(storage), {});
assert.deepEqual(readPendingAutoResumes(null), {});
assert.deepEqual(readPendingAutoResumes(), {});

// 多个会话可同时保留待续接计划，重复记录同一会话时覆盖旧值。
rememberPendingAutoResume('thread-a', { userId: 'user-1', attempts: 1 }, storage);
rememberPendingAutoResume('thread-b', { userId: 'user-2', attempts: 3 }, storage);
rememberPendingAutoResume('thread-a', { userId: 'user-1', attempts: 2 }, storage);
assert.deepEqual(readPendingAutoResumes(storage), {
  'thread-a': { userId: 'user-1', attempts: 2 },
  'thread-b': { userId: 'user-2', attempts: 3 },
});

// 清除指定会话后不影响其他会话，全部清除时移除存储项。
forgetPendingAutoResume('thread-a', storage);
assert.deepEqual(readPendingAutoResumes(storage), { 'thread-b': { userId: 'user-2', attempts: 3 } });
forgetPendingAutoResume('thread-b', storage);
assert.equal(storage.getItem(PENDING_AUTO_RESUME_KEY), null);

// 损坏 JSON、非对象结构和非法记录均被忽略。
storage.setItem(PENDING_AUTO_RESUME_KEY, '{broken');
assert.deepEqual(readPendingAutoResumes(storage), {});
storage.setItem(PENDING_AUTO_RESUME_KEY, '[]');
assert.deepEqual(readPendingAutoResumes(storage), {});
storage.setItem(PENDING_AUTO_RESUME_KEY, JSON.stringify({
  valid: { userId: 'user-1', attempts: 2.9 },
  missingUser: { userId: '', attempts: 1 },
  zeroAttempts: { userId: 'user-2', attempts: 0 },
  textAttempts: { userId: 'user-3', attempts: 'abc' },
  nullEntry: null,
}));
assert.deepEqual(readPendingAutoResumes(storage), { valid: { userId: 'user-1', attempts: 2 } });

// 写入时过滤非法记录；会话存储抛错时静默跳过，不影响续接流程。
writePendingAutoResumes({ kept: { userId: 'user-1', attempts: 1 }, dropped: { userId: '', attempts: 1 } }, storage);
assert.deepEqual(readPendingAutoResumes(storage), { kept: { userId: 'user-1', attempts: 1 } });
const failingStorage: AutoResumeStorage = {
  getItem: () => null,
  setItem: () => { throw new Error('quota exceeded'); },
  removeItem: () => { throw new Error('disabled'); },
};
assert.doesNotThrow(() => rememberPendingAutoResume('thread-c', { userId: 'user-1', attempts: 1 }, failingStorage));
assert.doesNotThrow(() => forgetPendingAutoResume('thread-c', failingStorage));

console.log('pending-auto-resume.test.ts passed（自动续接计划持久化、过滤与存储异常处理）');
