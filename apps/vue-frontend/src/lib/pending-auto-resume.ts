// 自动续接计划存储：开发服务重启刷新页面时，用会话级存储保留未完成的续接任务与尝试次数。
export type PendingAutoResume = { userId: string; attempts: number };

// 仅依赖会话存储的最小读写接口，便于浏览器、桌面端与测试环境复用。
export type AutoResumeStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const PENDING_AUTO_RESUME_KEY = "chat-auto-resume-pending";

// 读取当前窗口的会话存储，服务端渲染或存储不可用时返回 null。
function getDefaultStorage(): AutoResumeStorage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

// 校验并归一化单条续接计划，拒绝缺少用户消息或次数非法的记录。
function normalizePendingAutoResume(value: unknown): PendingAutoResume | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { userId?: unknown; attempts?: unknown };
  const userId = typeof record.userId === "string" ? record.userId.trim() : "";
  const attempts = Number(record.attempts);
  if (!userId || !Number.isFinite(attempts) || attempts < 1) return null;
  return { userId, attempts: Math.floor(attempts) };
}

// 读取全部待自动续接记录，损坏或非对象数据按空记录处理。
export function readPendingAutoResumes(storage: AutoResumeStorage | null = getDefaultStorage()): Record<string, PendingAutoResume> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(PENDING_AUTO_RESUME_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const entries: Record<string, PendingAutoResume> = {};
    for (const [threadId, value] of Object.entries(parsed as Record<string, unknown>)) {
      const record = normalizePendingAutoResume(value);
      if (threadId && record) entries[threadId] = record;
    }
    return entries;
  } catch {
    return {};
  }
}

// 保存待自动续接记录，空记录时移除存储项；存储写入失败时跳过且不影响正在进行的续接。
export function writePendingAutoResumes(entries: Record<string, PendingAutoResume>, storage: AutoResumeStorage | null = getDefaultStorage()) {
  if (!storage) return;
  const normalized: Record<string, PendingAutoResume> = {};
  for (const [threadId, value] of Object.entries(entries)) {
    const record = normalizePendingAutoResume(value);
    if (threadId && record) normalized[threadId] = record;
  }
  try {
    if (Object.keys(normalized).length) storage.setItem(PENDING_AUTO_RESUME_KEY, JSON.stringify(normalized));
    else storage.removeItem(PENDING_AUTO_RESUME_KEY);
  } catch {
    /* 存储配额耗尽或被禁用时由当前内存定时器继续负责续接 */
  }
}

// 记录指定会话待自动续接的用户消息与已安排次数。
export function rememberPendingAutoResume(threadId: string, record: PendingAutoResume, storage: AutoResumeStorage | null = getDefaultStorage()) {
  if (!threadId) return;
  const normalized = normalizePendingAutoResume(record);
  if (!normalized) return;
  const entries = readPendingAutoResumes(storage);
  entries[threadId] = normalized;
  writePendingAutoResumes(entries, storage);
}

// 清除指定会话的待自动续接记录。
export function forgetPendingAutoResume(threadId: string, storage: AutoResumeStorage | null = getDefaultStorage()) {
  if (!threadId) return;
  const entries = readPendingAutoResumes(storage);
  if (!(threadId in entries)) return;
  delete entries[threadId];
  writePendingAutoResumes(entries, storage);
}
