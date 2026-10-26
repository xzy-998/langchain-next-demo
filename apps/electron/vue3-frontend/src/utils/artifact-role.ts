const buildStampPattern = /^\d{8}-\d{6}(?:-\d+)?$/;
const platformDirectoryNames = new Set(["win", "mac", "linux", "win7", "win7-ia32"]);

export const artifactRoleCopy: Record<artifactRole, { roleLabel: string; description: string }> = {
  installer: {
    roleLabel: "安装包",
    description: "这次打包生成的安装包，用于分发或安装。保存在带时间戳的独立目录里，不会被下次打包覆盖。",
  },
  "update-feed": {
    roleLabel: "更新镜像",
    description: "从安装包复制到平台根目录的本地更新源，不是第二次打包。内容和安装包相同，给本机自动更新读取 latest.yml。",
  },
};

function pathParts(filePath: string) {
  return String(filePath || "").split(/[\\/]/).filter(Boolean);
}

export function isBuildStampDirectoryName(name: string) {
  return buildStampPattern.test(String(name || ""));
}

export function isPlatformDirectoryName(name: string) {
  return platformDirectoryNames.has(String(name || "").toLowerCase());
}

export function inferArtifactRole(filePath: string, role?: string): artifactRole {
  const parts = pathParts(filePath);
  const parent = parts[parts.length - 2] || "";
  if (isBuildStampDirectoryName(parent)) return "installer";
  if (isPlatformDirectoryName(parent)) return "update-feed";
  if (role === "update-feed" || role === "installer") return role;
  return "installer";
}

export function inferLocationLabel(filePath: string) {
  const parts = pathParts(filePath);
  const parent = parts[parts.length - 2] || "";
  const grandParent = parts[parts.length - 3] || "";
  if (isBuildStampDirectoryName(parent)) return [grandParent, parent].filter(Boolean).join("\\");
  return parent;
}

// 根据实际平台及直属产物目录生成系统标签，Win7 的两种架构使用同一标识。
function getArtifactSystemLabel(item: workbenchArtifact) {
  // 仅 Windows 产物判断 Win7 通道，不使用文件名或上层项目目录推测系统。
  if (item.platform === "win") {
    const parts = pathParts(item.path);
    const parent = parts[parts.length - 2] || "";
    const directory = isBuildStampDirectoryName(parent) ? parts[parts.length - 3] : parent;
    return directory?.toLowerCase() === "win7" || directory?.toLowerCase() === "win7-ia32" ? "Win7" : "Windows";
  }
  // mac 和 linux 分别对应 macOS、Linux；其他未识别的平台不展示标签。
  if (item.platform === "mac") return "macOS";
  if (item.platform === "linux") return "Linux";
  return "";
}

// 统一产物角色、目录文案和系统标签，供安装包及更新镜像列表展示。
export function normalizeWorkbenchArtifact(item: workbenchArtifact): workbenchArtifact {
  const role = inferArtifactRole(item.path, item.role);
  const copy = artifactRoleCopy[role];
  return {
    ...item,
    role,
    roleLabel: copy.roleLabel,
    description: copy.description,
    locationLabel: inferLocationLabel(item.path) || item.locationLabel,
    systemLabel: getArtifactSystemLabel(item),
  };
}
