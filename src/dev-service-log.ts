import { appendFileSync, mkdirSync } from "node:fs";
import * as path from "node:path";

type WritableStreamLike = { write: (...args: any[]) => boolean };

// 解析开发态服务日志路径，与 ChatService 清理接口使用同一数据目录。
export function resolveServiceLogFile(directory = process.env.CHAT_DATA_DIRECTORY || ".chat-data") {
  return path.join(path.resolve(directory), "service.log");
}

// 追加一段日志文本，写入失败仅跳过本次记录，不影响服务运行。
export function appendServiceLog(file: string, chunk: string | Buffer) {
  try {
    mkdirSync(path.dirname(file), { recursive: true });
    appendFileSync(file, chunk);
  } catch {
    // 日志属于辅助数据，磁盘只读或空间不足时不阻断请求处理。
  }
}

// 转发后端标准输出与错误流到项目内日志文件，返回恢复原输出流的清理函数。
export function createServiceLogTee(file: string, streams: WritableStreamLike[] = [process.stdout, process.stderr]): () => void {
  const restores: Array<() => void> = [];
  let writing = false;
  for (const stream of streams) {
    const original = stream.write.bind(stream);
    const patched = (chunk: unknown, ...rest: unknown[]) => {
      if (!writing) {
        writing = true;
        try {
          const text = typeof chunk === "string"
            ? chunk
            : Buffer.isBuffer(chunk)
              ? chunk.toString("utf8")
              : chunk instanceof Uint8Array
                ? Buffer.from(chunk).toString("utf8")
                : "";
          if (text) appendServiceLog(file, text);
        } finally {
          writing = false;
        }
      }
      return original(chunk, ...rest);
    };
    stream.write = patched as WritableStreamLike["write"];
    restores.push(() => {
      if (stream.write === patched) stream.write = original;
    });
  }
  return () => {
    for (const restore of restores) restore();
  };
}
