const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");

// 本页工作区请求统一处理后端明确的 error 字段，界面不猜测其他响应结构。
export async function requestWorkspace<T>(route: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${apiBaseUrl}/api/workspaces/${route}`, body === undefined ? { signal } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : `工作区请求失败（${response.status}）`);
  return data as T;
}
