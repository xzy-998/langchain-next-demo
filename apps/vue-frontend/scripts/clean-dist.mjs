import { rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = path.join(frontendRoot, "dist");

// 构建前只清理本前端目录下的 dist，移除旧会话页面产物并避免误删其他目录。
if (!path.resolve(distRoot).startsWith(frontendRoot + path.sep)) {
  throw new Error(`构建产物目录超出前端范围：${distRoot}`);
}
await rm(distRoot, { recursive: true, force: true });
