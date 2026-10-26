const runtimePlatformMap: Record<string, platformType> = { win32: "win", darwin: "mac", linux: "linux" };
const runtimeByTarget: Record<platformType, string> = { win: "win32", mac: "darwin", linux: "linux" };
const platformLabels: Record<platformType, string> = { win: "Windows", mac: "macOS", linux: "Linux" };

export interface hostRuntimeInfo {
  runtimePlatform: string;
  targetPlatform: platformType;
  arch: string;
  osRelease: string;
  osVersion: string;
  label: string;
}

// 将 Node / 浏览器平台字符串映射为工作台目标平台。
export function mapRuntimePlatform(value: string): platformType {
  const text = String(value || "").toLowerCase();
  if (runtimePlatformMap[text]) return runtimePlatformMap[text];
  if (text.includes("darwin") || text.includes("mac")) return "mac";
  if (text.includes("linux")) return "linux";
  if (text.includes("win")) return "win";
  return "win";
}

export function getPlatformLabel(platform: platformType | string): string {
  return platformLabels[platform as platformType] || String(platform || "");
}

export function toRuntimePlatform(platform: platformType): string {
  return runtimeByTarget[platform];
}

function readNavigatorText() {
  if (typeof navigator === "undefined") return "";
  return `${navigator.platform || ""} ${navigator.userAgent || ""}`;
}

// 读取当前系统平台和版本，Electron 优先使用预加载暴露的 process.platform。
export function readHostRuntime(source?: Partial<hostRuntimeInfo> & { platform?: string; navigatorPlatform?: string; userAgent?: string }): hostRuntimeInfo {
  const versions = typeof window !== "undefined" ? window.versions : undefined;
  const runtimePlatform = source?.runtimePlatform || source?.platform || versions?.platform || "";
  const navigatorText = source?.navigatorPlatform || source?.userAgent || (!runtimePlatform ? readNavigatorText() : "");
  const targetPlatform = mapRuntimePlatform(runtimePlatform || navigatorText);
  const osRelease = source?.osRelease || versions?.osRelease || "";
  const osVersion = source?.osVersion || versions?.osVersion || osRelease;
  return {
    runtimePlatform: runtimePlatform || toRuntimePlatform(targetPlatform),
    targetPlatform,
    arch: source?.arch || versions?.arch || "",
    osRelease,
    osVersion,
    label: getPlatformLabel(targetPlatform),
  };
}

export function detectHostTargetPlatform(source?: Parameters<typeof readHostRuntime>[0]): platformType {
  return readHostRuntime(source).targetPlatform;
}

export function shouldConfirmPlatformSwitch(next: platformType, host: platformType): boolean {
  return next !== host;
}

export function formatHostSummary(host: Pick<hostRuntimeInfo, "label" | "osVersion" | "osRelease" | "targetPlatform">): string {
  const version = String(host.osVersion || host.osRelease || "").trim();
  const label = host.label || getPlatformLabel(host.targetPlatform);
  if (!version) return label;
  if (version.toLowerCase().includes(String(label || "").toLowerCase()) || /windows|macos|mac os|darwin/i.test(version)) return version;
  return `${label} ${version}`;
}

export function createUnsupportedPlatformMessage(targetPlatform: platformType, host: hostRuntimeInfo): string {
  return `当前系统为 ${formatHostSummary(host)}，无法实际构建 ${getPlatformLabel(targetPlatform)}。确认后仍会切换目标平台，但本机构建可能失败。`;
}
