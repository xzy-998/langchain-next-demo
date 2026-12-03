import { rename } from "node:fs/promises";
import { dirname, resolve } from "node:path";

// 区分开发启动和内置后端，开发版通过 Electron 打开也继续使用项目目录。
export function isAnimePackaged() {
  return process.env.ANIME_PACKAGED === "1" || Boolean((process as NodeJS.Process & { pkg?: string }).pkg);
}

// 以项目根目录或 EXE 所在目录为基准，避免受启动器工作目录影响。
export function resolveAnimeRuntimeRoot() {
  return isAnimePackaged()
    ? resolve(process.env.ANIME_INSTALL_DIR?.trim() || dirname(process.execPath))
    : resolve(__dirname, "../..");
}

// 生成、剪辑、素材和上传暂存共享输出根目录，测试可传入独立目录。
export function resolveAnimeOutputRoot(root?: string) {
  if (root) return resolve(root);
  return resolve(resolveAnimeRuntimeRoot(), process.env.ANIME_OUTPUT_DIR?.trim() || "output/anime");
}

// 发布型重命名把刚写完的大文件落成正式产物；Windows 上杀毒或索引服务会短暂持锁，
// 一次 EPERM 不该让已经成功的编码整体失败，按指数退避重试后再交出真实错误。
export async function publishRename(from: string, to: string, attempts = 6) {
  let waiting = 50;
  for (let attempt = 1; ; attempt++) {
    try {
      await rename(from, to);
      return;
    } catch (cause) {
      const code = (cause as NodeJS.ErrnoException | undefined)?.code;
      if (attempt >= attempts || (code !== "EPERM" && code !== "EBUSY" && code !== "EACCES")) throw cause;
      await new Promise((resolve) => setTimeout(resolve, waiting));
      waiting = Math.min(waiting * 2, 800);
    }
  }
}

