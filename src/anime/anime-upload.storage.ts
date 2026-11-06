import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import type { IncomingMessage } from "node:http";
import { join } from "node:path";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

// Multer 存储在请求中断时同时销毁读写流并删除半文件，不等待未结束的 multipart 流。
export function createAnimeUploadStorage(directory: string) {
  return {
    // 框架要求的存储方法名保持不变，文件名只由服务端随机编号组成。
    async _handleFile(request: IncomingMessage, file: { stream: Readable }, callback: (error: Error | null, value?: { destination: string; filename: string; path: string; size: number }) => void) {
      const filename = randomUUID(); const path = join(directory, filename); const controller = new AbortController();
      // 请求在上传结束前取消时立即通知 pipeline，包含尚未完成目录创建的情况。
      const abort = () => controller.abort(); request.once("aborted", abort); request.once("error", abort);
      try {
        await mkdir(directory, { recursive: true }); if (request.aborted) controller.abort(); controller.signal.throwIfAborted();
        const output = createWriteStream(path, { flags: "wx" }); await pipeline(file.stream, output, { signal: controller.signal });
        callback(null, { destination: directory, filename, path, size: output.bytesWritten });
      } catch (cause) {
        file.stream.destroy();
        try { await rm(path, { force: true }); } catch { /* 首个上传错误交给框架，残留文件可由运维检查。 */ }
        callback(cause instanceof Error ? cause : new Error("素材上传中断"));
      } finally { request.off("aborted", abort); request.off("error", abort); }
    },
    // Multer 校验失败时仅删除本次存储明确创建的文件。
    _removeFile(_request: IncomingMessage, file: { path: string }, callback: (error: Error | null) => void) { void rm(file.path, { force: true }).then(() => callback(null), (cause: Error) => callback(cause)); },
  };
}
