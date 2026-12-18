export type WorkspaceFile = { path: string; name: string; directory?: boolean };
export type WorkspaceDiff = { path: string; patch: string };
export type WorkspaceCommandResult = { id?: string; command: string; output: string; exitCode: number };
// 回合补丁采集结果：clean 表示工作区完全干净（回合开始判定）；patch/newFiles 是回合结束采集的补丁。
export type TurnPatchInfo = { clean: boolean; patch?: string; newFiles?: string[] };

export type WorkspaceHost = {
  available: boolean;
  cwd?: string;
  hint?: string;
  refresh?: () => Promise<void>;
  // 宿主支持时切换工作区根目录（桌面端选目录桥接）。
  setRoot?: (path: string) => Promise<void>;
  listFiles: (query: string) => Promise<WorkspaceFile[]>;
  readFile: (path: string) => Promise<string>;
  writeFile: (path: string, content: string) => Promise<void>;
  gitDiff: (base?: string) => Promise<WorkspaceDiff[] | string>;
  runCommand: (command: string) => Promise<WorkspaceCommandResult>;
  revealPath: (path: string) => Promise<void>;
  // 回合补丁采集（干净基线判定 + 回合结束抓补丁）；未接入时返回 null（不出现撤销按钮）。
  captureTurnPatch?: () => Promise<TurnPatchInfo | null>;
  // 回滚回合改动：反向应用补丁、删除新建文件并清理暂存。
  rollbackTurn?: (patch: string, newFiles: string[]) => Promise<void>;
};

const unavailable = "工作区未接入。后续可由宿主注入 window.workspaceHost，或由后端 WORKSPACE_ROOT 提供。";

async function readApi(url: string, init?: RequestInit) {
  const response = await fetch(url, init);
  const data = (await response.json().catch(() => ({}))) as { error?: string; message?: string } & Record<string, unknown>;
  if (!response.ok) throw new Error(data.error || data.message || "工作区请求失败");
  return data;
}

function createApiWorkspaceHost(apiBaseUrl: string): WorkspaceHost {
  const host: WorkspaceHost = {
    available: false,
    cwd: "",
    hint: "正在检测工作区…",
    async refresh() {
      try {
        const data = await readApi(`${apiBaseUrl}/api/workspace`);
        this.available = Boolean(data.available);
        this.cwd = typeof data.cwd === "string" ? data.cwd : "";
        this.hint = typeof data.hint === "string" ? data.hint : "";
      } catch {
        this.available = false;
        this.cwd = "";
        this.hint = unavailable;
      }
    },
    async setRoot(rootPath) {
      await readApi(`${apiBaseUrl}/api/workspace/root`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: rootPath }),
      });
      await this.refresh?.();
    },
    async listFiles(query) {
      const data = await readApi(`${apiBaseUrl}/api/workspace/files?query=${encodeURIComponent(query || "")}`);
      return Array.isArray(data.files) ? data.files as WorkspaceFile[] : [];
    },
    async readFile(path) {
      const data = await readApi(`${apiBaseUrl}/api/workspace/file?path=${encodeURIComponent(path)}`);
      return String(data.content || "");
    },
    async writeFile(path, content) {
      await readApi(`${apiBaseUrl}/api/workspace/file`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, content }),
      });
    },
    async gitDiff(base) {
      const suffix = base ? `?base=${encodeURIComponent(base)}` : "";
      const data = await readApi(`${apiBaseUrl}/api/workspace/diff${suffix}`);
      return String(data.diff || "");
    },
    async runCommand(command) {
      const data = await readApi(`${apiBaseUrl}/api/workspace/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      return {
        command: String(data.command || command),
        output: String(data.output || ""),
        exitCode: Number(data.exitCode || 0),
      };
    },
    async revealPath() {},
    async captureTurnPatch() {
      try {
        const data = await readApi(`${apiBaseUrl}/api/workspace/turn-patch`);
        return { clean: Boolean(data.clean), patch: typeof data.patch === "string" ? data.patch : undefined, newFiles: Array.isArray(data.newFiles) ? data.newFiles as string[] : undefined };
      } catch {
        return null;
      }
    },
    async rollbackTurn(patch, newFiles) {
      await readApi(`${apiBaseUrl}/api/workspace/rollback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patch, newFiles }),
      });
    },
  };
  return host;
}

const emptyHost: WorkspaceHost = {
  available: false,
  hint: unavailable,
  async listFiles() { return []; },
  async readFile() { throw new Error(unavailable); },
  async writeFile() { throw new Error(unavailable); },
  async gitDiff() { throw new Error(unavailable); },
  async runCommand() { throw new Error(unavailable); },
  async revealPath() { throw new Error(unavailable); },
  async captureTurnPatch() { return null; },
  async rollbackTurn() { throw new Error(unavailable); },
};

export function getWorkspaceHost(apiBaseUrl = ""): WorkspaceHost {
  const injected = typeof window === "undefined" ? undefined : window.workspaceHost;
  if (injected?.listFiles || injected?.runCommand || injected?.readFile) {
    return {
      available: true,
      // 活取值：宿主切换目录后界面读到的 cwd/hint 与宿主保持一致，而不是创建时的快照。
      get cwd() { return injected.cwd; },
      get hint() { return injected.hint ?? "已由宿主注入 window.workspaceHost"; },
      refresh: injected.refresh?.bind(injected),
      listFiles: injected.listFiles?.bind(injected) ?? emptyHost.listFiles,
      readFile: injected.readFile?.bind(injected) ?? emptyHost.readFile,
      writeFile: injected.writeFile?.bind(injected) ?? emptyHost.writeFile,
      gitDiff: injected.gitDiff?.bind(injected) ?? emptyHost.gitDiff,
      runCommand: injected.runCommand?.bind(injected) ?? emptyHost.runCommand,
      revealPath: injected.revealPath?.bind(injected) ?? emptyHost.revealPath,
      setRoot: injected.setRoot?.bind(injected),
      captureTurnPatch: injected.captureTurnPatch?.bind(injected),
      rollbackTurn: injected.rollbackTurn?.bind(injected),
    };
  }
  if (typeof window === "undefined") return emptyHost;
  return createApiWorkspaceHost(apiBaseUrl);
}

export const workspaceUnavailableMessage = unavailable;
