import { Injectable, Optional } from "@nestjs/common";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { AnimeSettingsService } from "./anime-settings.service";
import { LocalDiffusionService } from "./local-diffusion.service";
import { isAnimePackaged, resolveAnimeOutputRoot, resolveAnimeRuntimeRoot } from "./anime-storage";

const currentVersion = process.env.ANIME_APP_VERSION?.trim() || "1.0.0";

// 比较点分版本号，无法解析的段按 0 处理。
function compareVersion(left: string, right: string) {
  const a = left.split(/[.-]/).map((item) => Number.parseInt(item, 10) || 0);
  const b = right.split(/[.-]/).map((item) => Number.parseInt(item, 10) || 0);
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const diff = (a[index] || 0) - (b[index] || 0);
    if (diff !== 0) return diff > 0 ? 1 : -1;
  }
  return 0;
}

@Injectable()
export class AnimeDiagnosticsService {
  constructor(private readonly anime: AnimeService, private readonly edits: AnimeEditService, private readonly media: AnimeMediaService,
    private readonly local: LocalDiffusionService, @Optional() private readonly settings?: AnimeSettingsService) {}

  // 汇总运行环境、存储路径、任务状态、媒体与本地扩散状态，不包含任何密钥或提示词内容。
  async diagnostics() {
    const [capabilities, projects, editsList, mediaList, localStatus] = await Promise.all([
      this.anime.capabilities().catch(() => ({ ffmpeg: false, error: "无法读取编码能力" })),
      this.anime.list().catch(() => []),
      this.edits.list().catch(() => []),
      this.media.list().catch(() => []),
      this.local.status().catch((cause: unknown) => ({ ready: false, issues: [cause instanceof Error ? cause.message : "本地扩散状态读取失败"], executionProvider: "", python: { available: false } })),
    ]);
    const byStatus: Record<string, number> = {};
    for (const project of projects) byStatus[project.status] = (byStatus[project.status] || 0) + 1;
    let settingsStorage: { root: string; scope: string; keyProtection?: string } | undefined;
    if (this.settings) {
      try {
        const loaded = await this.settings.load();
        settingsStorage = { root: loaded.storage.root, scope: loaded.storage.scope, keyProtection: loaded.storage.keyProtection };
      } catch { /* 设置文件损坏时诊断信息中标记为不可用，不中断其他检查。 */ }
    }
    const local = localStatus as { ready?: boolean; directory?: string; executionProvider?: string; python?: { available?: boolean; version?: string }; models?: Array<{ ready?: boolean }>; issues?: string[] };
    const memory = process.memoryUsage();
    const checks = [
      { id: "ffmpeg", label: "FFmpeg 编码器", ok: Boolean(capabilities && "ffmpeg" in capabilities && capabilities.ffmpeg), hint: "设置 ANIME_FFMPEG_PATH 或使用内置 ffmpeg-static" },
      { id: "output", label: "输出目录", ok: true, hint: resolveAnimeOutputRoot() },
      { id: "local", label: "本地扩散", ok: local.ready === true, hint: local.ready ? `${local.executionProvider || ""} · ${local.python?.version || "Python"}` : (local.issues?.[0] || "可在本地模型设置中配置") },
      { id: "settings", label: "模型配置", ok: Boolean(settingsStorage), hint: settingsStorage ? `${settingsStorage.scope} · ${settingsStorage.keyProtection || ""}` : "尚未保存或无法读取配置" },
    ];
    const taskStatus = this.anime.taskCenterStatus();
    return {
      generatedAt: new Date().toISOString(),
      version: currentVersion,
      runtime: { node: process.version, platform: process.platform, arch: process.arch, packaged: isAnimePackaged(), pid: process.pid, uptimeSeconds: Math.round(process.uptime()), memoryMB: Math.round(memory.rss / 1024 / 1024) },
      paths: { runtimeRoot: resolveAnimeRuntimeRoot(), outputRoot: resolveAnimeOutputRoot() },
      capabilities,
      checks,
      projects: { total: projects.length, byStatus, active: taskStatus.active, queued: taskStatus.queued },
      edits: { total: editsList.length, exporting: editsList.filter((item) => item.status === "exporting").length, failed: editsList.filter((item) => item.status === "failed").length },
      media: { total: mediaList.length, video: mediaList.filter((item) => item.kind === "video").length, audio: mediaList.filter((item) => item.kind === "audio").length },
      localDiffusion: { ready: local.ready === true, directory: local.directory || "", executionProvider: local.executionProvider || "", python: local.python?.version || "", modelsReady: (local.models || []).filter((item) => item.ready).length, modelsTotal: (local.models || []).length, issues: local.issues || [] },
      settingsStorage,
      taskCenter: taskStatus,
      recentRequestFailures: this.anime.listRequestLogs().filter((item) => !item.ok).slice(0, 5),
    };
  }

  // 仅在配置了更新清单地址时访问网络，返回当前版本与可用更新信息。
  async updateCheck() {
    const manifestUrl = process.env.ANIME_UPDATE_MANIFEST_URL?.trim();
    if (!manifestUrl) return { currentVersion, updateAvailable: false, checked: false, message: "未配置更新清单地址，当前使用本版本" };
    let url: URL;
    try { url = new URL(manifestUrl); } catch { return { currentVersion, updateAvailable: false, checked: false, error: "更新清单地址格式无效" }; }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return { currentVersion, updateAvailable: false, checked: false, error: "更新清单地址仅支持 HTTP 或 HTTPS" };
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const value = await response.json() as { version?: unknown; notes?: unknown; url?: unknown };
      const latestVersion = typeof value.version === "string" ? value.version.trim() : "";
      if (!latestVersion) throw new Error("更新清单缺少 version 字段");
      const updateAvailable = compareVersion(latestVersion, currentVersion) > 0;
      return { currentVersion, latestVersion, updateAvailable, checked: true,
        ...(typeof value.notes === "string" && value.notes.trim() ? { notes: value.notes.trim().slice(0, 1000) } : {}),
        ...(typeof value.url === "string" && /^https?:\/\//i.test(value.url.trim()) ? { url: value.url.trim() } : {}) };
    } catch (cause) {
      return { currentVersion, updateAvailable: false, checked: false, error: cause instanceof Error ? `检查更新失败：${cause.message}` : "检查更新失败" };
    }
  }
}
