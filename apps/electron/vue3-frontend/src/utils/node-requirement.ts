export const ELECTRON_NODE_REQUIREMENT = ">= 22.12.0";

// 生成 Electron 命令脚本下方的最低 Node 版本说明。
export function formatElectronNodeHint(requirement = ELECTRON_NODE_REQUIREMENT) {
  return requirement ? `需要 Node.js ${requirement}` : "";
}

// 根据项目声明的引擎和脚本标志生成构建命令下方提示。
export function formatProjectNodeHint(project: projectProfile | null) {
  if (!project) return "";
  const parts: string[] = [];
  if (project.nodeEngine) parts.push(`需要 Node.js ${project.nodeEngine}`);
  if (project.opensslLegacyProvider) parts.push("需要 Node 启用 --openssl-legacy-provider");
  return parts.join("；");
}
