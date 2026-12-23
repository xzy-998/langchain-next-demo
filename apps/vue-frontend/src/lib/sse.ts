// 流式连接超过该时长未收到任何字节（含服务端心跳）则判定连接失联并结束等待。
export const SSE_IDLE_TIMEOUT_MS = 90_000;

// 单次读取加空闲超时：超时后由外层取消读取器，避免代理或服务端异常断开时界面一直停在回复中。
function readChunkWithTimeout(reader: ReadableStreamDefaultReader<Uint8Array>, timeoutMs: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("回复连接超时，请重试当前回合")), timeoutMs);
  });
  return Promise.race([reader.read(), timeout]).finally(() => {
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
