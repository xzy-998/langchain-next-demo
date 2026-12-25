// 流式连接超过该时长未收到任何字节（含服务端心跳）则判定连接失联并结束等待。
export const SSE_IDLE_TIMEOUT_MS = 90_000;

// 前端到本机服务或开发代理断开时使用的可续接错误，区别于模型与业务返回失败。
export class SseConnectionError extends Error {
  readonly cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "SseConnectionError";
    this.cause = cause;
  }
}

// 把 fetch 或流读取的网络异常统一为连接中断错误；用户主动取消保持原样，避免误判为断线。
export function createConnectionError(error: unknown, fallback: string): unknown {
  if (error instanceof SseConnectionError) return error;
  if (error && typeof error === "object" && "name" in error && (error as { name?: string }).name === "AbortError") return error;
  return new SseConnectionError(fallback, error);
}

// 判断错误是否来自连接或代理中断，供前端触发有限次自动续接。
export function isTransientConnectionError(error: unknown) {
  return error instanceof SseConnectionError;
}

// 请求本机聊天流接口：网络中断或代理重载返回可识别的连接错误，服务端业务错误保持原文案。
export async function requestChatStream(url: string, init: RequestInit) {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (failure) {
    throw createConnectionError(failure, "无法连接本机服务，已保留执行进度");
  }
  if (!response.ok) {
    const raw = await response.text().catch(() => "");
    let message = "";
    try {
      message = String((JSON.parse(raw) as { error?: unknown }).error || "");
    } catch {
      /* 非 JSON 响应通常来自开发代理或本机服务启动中 */
    }
    if (message) throw new Error(message);
    if (response.status >= 500) throw new SseConnectionError(`本机服务暂不可用（${response.status}），已保留执行进度`);
    throw new Error("请求失败，请稍后重试");
  }
  return response;
}

// 单次读取加空闲超时：超时后由外层取消读取器，避免代理或服务端异常断开时界面一直停在回复中。
function readChunkWithTimeout(reader: ReadableStreamDefaultReader<Uint8Array>, timeoutMs: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new SseConnectionError("回复连接超时，已保留执行进度")), timeoutMs);
  });
  return Promise.race([reader.read(), timeout]).catch((error) => {
    throw createConnectionError(error, "回复连接中断，已保留执行进度");
  }).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

// 按完整 SSE 事件读取多行数据，并在结束或异常时释放流读取器。
export async function readSse(
  response: Response,
  onEvent: (event: string, data: unknown) => void,
  idleTimeoutMs = SSE_IDLE_TIMEOUT_MS,
) {
  if (!response.body) throw new Error("当前浏览器不支持流式读取");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let event = "message";
  let dataLines: string[] = [];

  // 空行标志事件结束，多条 data 字段合并后再解析 JSON。
  function readLine(line: string) {
    if (!line) {
      if (dataLines.length) {
        const raw = dataLines.join("\n");
        let data: unknown = raw;
        try { data = JSON.parse(raw); } catch { /* keep raw */ }
        onEvent(event, data);
      }
      event = "message";
      dataLines = [];
      return;
    }
    const separator = line.indexOf(":");
    const field = separator < 0 ? line : line.slice(0, separator);
    const value = separator < 0 ? "" : line.slice(separator + 1).replace(/^ /, "");
    if (field === "event") event = value || "message";
    if (field === "data") dataLines.push(value);
  }

  try {
    while (true) {
      const { done, value } = await readChunkWithTimeout(reader, idleTimeoutMs);
      buffer += decoder.decode(value, { stream: !done });
      // 分片尾部的回车需等待下一片；流结束后按独立换行处理。
      const lines = buffer.split(done ? /\r\n|\n|\r/ : /\r\n|\n|\r(?!$)/);
      buffer = lines.pop() || "";
      for (const line of lines) readLine(line);
      if (done) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
