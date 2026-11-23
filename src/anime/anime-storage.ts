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
