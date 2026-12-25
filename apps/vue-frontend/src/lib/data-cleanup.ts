import type { Thread } from "./chat-types";

export type BackendApprovalStorage = { count: number; workspaces: number; sizeBytes?: number };
export type BackendServiceLogStorage = { exists: boolean; sizeBytes: number };
export type BackendDataStorage = {
  approvalAllowlist: BackendApprovalStorage;
  serviceLog: BackendServiceLogStorage;
  otherBytes?: number;
  dataDirectory?: string;
};
export type BackendCleanupTarget = "approvals" | "serviceLog";
export type BackendCleanupResult = { target: BackendCleanupTarget; ok: boolean; removed: number; message: string };
export type BackendCleanupResponse = { results: BackendCleanupResult[]; storage: BackendDataStorage };

// 运行在 Node 测试环境时 import.meta.env 不存在，按生产默认地址处理。
const env = (import.meta as ImportMeta & { env?: { DEV?: boolean; VITE_API_BASE_URL?: string } }).env;
const apiBaseUrl = env?.DEV ? "" : (env?.VITE_API_BASE_URL || "http://localhost:32000");

// 普通会话清理范围：排除工作流、临时聊天和尚未产生内容的默认新会话占位。
export function isOrdinaryConversation(thread: Thread) {
  if (thread.workflow || thread.temporary) return false;
  const pristine = thread.items.length === 0 && thread.title === "新会话" && !thread.goal.trim() && thread.queued.length === 0 && !thread.archived && !thread.pinned && !thread.projectId;
  return !pristine;
}

// 按 UTF-8 字节估算本地 JSON 数据大小，用于设置页展示清理项占用。
export function estimateJsonBytes(value: unknown) {
  try {
    return new TextEncoder().encode(JSON.stringify(value) ?? "").length;
  } catch {
    return 0;
  }
}

// 统一以 B/KB/MB/GB 展示数据大小；小值保留一位小数，避免出现无意义的 0.0。
export function formatStorageBytes(bytes: number) {
  const value = Math.max(0, Number.isFinite(bytes) ? bytes : 0);
  if (value < 1024) return `${Math.round(value)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = value / 1024;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  return `${size >= 100 ? size.toFixed(0) : size.toFixed(1)} ${units[index]}`;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  if (!response.ok) {
    let message = `请求失败（${response.status}）`;
    try {
      const body = await response.json() as { error?: string; message?: string };
      if (typeof body.error === "string" && body.error) message = body.error;
      else if (typeof body.message === "string" && body.message) message = body.message;
    } catch { /* 非 JSON 错误响应保留状态码提示 */ }
    throw new Error(message);
  }
  return await response.json() as T;
}

// 读取后端运行数据统计（审批白名单与服务日志），不扫描用户工作区。
export function fetchBackendDataStorage() {
  return requestJson<BackendDataStorage>("/api/data/storage", { cache: "no-store" });
}

// 分项清理后端运行数据并返回每项结果和最新统计。
export function cleanupBackendData(targets: BackendCleanupTarget[]) {
  return requestJson<BackendCleanupResponse>("/api/data/cleanup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targets }),
  });
}
