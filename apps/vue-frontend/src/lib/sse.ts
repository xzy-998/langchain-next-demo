// 按完整 SSE 事件读取多行数据，并在结束或异常时释放流读取器。
export async function readSse(
  response: Response,
  onEvent: (event: string, data: unknown) => void,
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
      const { done, value } = await reader.read();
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
