// 返回项目下拉框使用的目录显示名称。
export function getProjectDisplayName(project: any) {
  return project?.displayName || project?.name || "未命名项目";
}

export function sameProjectRoot(left: string, right: string) {
  const normalize = (value: string) => String(value || "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  return normalize(left) === normalize(right);
}

export function normalizeWorkspaceScanResult(data: unknown): { projects: any[]; selectedRoot: string } {
  if (Array.isArray(data)) return { projects: data, selectedRoot: "" };
  const record = data && typeof data === "object" ? data as { projects?: unknown; selectedRoot?: unknown } : null;
  return {
    projects: Array.isArray(record?.projects) ? record.projects : [],
    selectedRoot: String(record?.selectedRoot || ""),
  };
}

// 工作区选中项优先用已记住的目录；没有记忆时才回退到 NSIS 示例项目。
export function selectPreferredProjectId(projects: any[], currentProjectId = "", preferredRoot = "") {
  const byRoot = preferredRoot
    ? projects.find((project) => sameProjectRoot(project.root, preferredRoot))
    : null;
  if (byRoot) return byRoot.id;
  if (currentProjectId && projects.some((project) => project.id === currentProjectId)) return currentProjectId;
  const preferred = projects.find((project) => project.packager === "nsis")
    || projects.find((project) => project.projectKind === "desktop")
    || projects[0];
  return preferred?.id || "";
}

const hiddenWorkspaceRootsKey = "electron-workbench-hidden-project-roots";

export function excludeHiddenWorkspaceProjects(projects: any[] = [], hiddenRoots: string[] = [], selectedRoot = "") {
  const visible = projects.filter((project) => !hiddenRoots.some((root) => sameProjectRoot(root, project?.root)));
  const nextSelected = visible.some((project) => sameProjectRoot(project.root, selectedRoot))
    ? selectedRoot
    : (visible[0]?.root || "");
  return { projects: visible, selectedRoot: nextSelected };
}

function canUseLocalStorage() {
  return typeof localStorage !== "undefined";
}

export function readHiddenWorkspaceRoots(): string[] {
  if (!canUseLocalStorage()) return [];
  try {
    const raw = JSON.parse(localStorage.getItem(hiddenWorkspaceRootsKey) || "[]");
    return Array.isArray(raw) ? raw.map((item) => String(item || "").trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function writeHiddenWorkspaceRoots(roots: string[]) {
  if (!canUseLocalStorage()) return;
  const unique: string[] = [];
  for (const root of roots || []) {
    const text = String(root || "").trim();
    if (!text || unique.some((item) => sameProjectRoot(item, text))) continue;
    unique.push(text);
  }
  localStorage.setItem(hiddenWorkspaceRootsKey, JSON.stringify(unique));
}

export function hideWorkspaceRoot(root: string) {
  writeHiddenWorkspaceRoots([...readHiddenWorkspaceRoots(), root]);
}

export function unhideWorkspaceRoot(root: string) {
  writeHiddenWorkspaceRoots(readHiddenWorkspaceRoots().filter((item) => !sameProjectRoot(item, root)));
}
