export type versionStrategy = "patch" | "minor" | "specified";

export type localArtifactVersion = {
  version: string;
  platforms: string[];
  latest: boolean;
};

const platformLabels: Record<string, string> = {
  win: "Windows 10+",
  win7: "Win7 64位",
  "win7-ia32": "Win7 32位",
  mac: "macOS",
  linux: "Linux",
};

function parseParts(value: string) {
  const text = String(value || "").trim().replace(/^v/i, "");
  const parts = text.split(".").filter(Boolean).map((item) => Number(item));
  if (!text || parts.some((item) => Number.isNaN(item))) return null;
  while (parts.length < 3) parts.push(0);
  return parts.slice(0, 3);
}

export function parsePublishVersion(value: string) {
  const parts = parseParts(value);
  return parts ? parts.join(".") : "";
}

export function displayInstallerVersion(value: string) {
  const text = String(value || "").trim().replace(/^v/i, "");
  const parts = text.split(".");
  if (parts.length === 4 && parts[3] === "0" && parts.slice(0, 3).every((part) => /^\d+$/.test(part))) {
    return parts.slice(0, 3).join(".");
  }
  return text;
}

export function assertInstallerVersion(value: string) {
  const text = String(value || "").trim().replace(/^v/i, "");
  const parts = text.split(".");
  if (!text || parts.length !== 3 || parts.some((part) => !/^\d+$/.test(part))) {
    const hint = parts.length === 4 && parts.slice(0, 3).every((part) => /^\d+$/.test(part))
      ? `请改成 ${parts.slice(0, 3).join(".")}`
      : "例如 1.0.12";
    throw new Error(`版本号必须是三段，不能填写 ${text || "空值"}。${hint}`);
  }
  return text;
}

export function formatArtifactPlatform(platform: string) {
  const key = String(platform || "").trim();
  return platformLabels[key] || key || "未知平台";
}

export function listLocalArtifactVersions(artifacts: Array<{ version?: string; platform?: string; latest?: boolean; createdAt?: string; role?: string }> = []) {
  const groups = new Map<string, localArtifactVersion & { createdAt: string }>();
  for (const item of artifacts) {
    if (item.role === "update-feed") continue;
    const version = parsePublishVersion(String(item.version || "")) || displayInstallerVersion(String(item.version || ""));
    if (!version) continue;
    const platform = formatArtifactPlatform(String(item.platform || ""));
    const existing = groups.get(version);
    if (!existing) {
      groups.set(version, {
        version,
        platforms: platform ? [platform] : [],
        latest: Boolean(item.latest),
        createdAt: String(item.createdAt || ""),
      });
      continue;
    }
    if (platform && !existing.platforms.includes(platform)) existing.platforms.push(platform);
    existing.latest = existing.latest || Boolean(item.latest);
    if (String(item.createdAt || "") > existing.createdAt) existing.createdAt = String(item.createdAt || "");
  }
  return [...groups.values()]
    .sort((left, right) => {
      if (left.latest !== right.latest) return left.latest ? -1 : 1;
      return right.createdAt.localeCompare(left.createdAt) || right.version.localeCompare(left.version, undefined, { numeric: true });
    })
    .map((item) => ({ version: item.version, platforms: item.platforms, latest: item.latest }));
}

export function planPublishVersion(currentVersion: string, strategy: versionStrategy = "patch", specified = "") {
  if (strategy === "specified") return String(specified || "").trim();
  const parts = parseParts(currentVersion);
  if (!parts) return String(specified || "").trim();
  if (strategy === "minor") {
    parts[1] += 1;
    parts[2] = 0;
  } else {
    parts[2] += 1;
  }
  return parts.join(".");
}
