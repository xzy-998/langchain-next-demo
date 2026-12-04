export interface managerProject {
  root: string; name: string; hasNode: boolean; hasGit: boolean; dockerfile: string; composeFile: string;
  packageManager: string; scripts: Record<string, string>; frameworks: string[]; nodeRequirement: string; parentRoot: string; error: string;
  favorite: boolean; group: string;
}
export interface managerTask { id: string; root: string; label: string; state: string; output: string; startedAt: string; finishedAt: string; exitCode: number | null; url: string }
export type managerTheme = 'light' | 'dark';
export interface managerSettings { scanRoots: string[]; theme: managerTheme; model: { baseUrl: string; model: string; hasKey: boolean } }
export interface managerDeployment { directory: string; port: number; host: string; url: string; lanUrls?: string[] }
export interface managerDeploymentProfile { directory: string; port: number; host: string; buildScript: string }
export interface managerDeploymentRecord { id: string; profile: managerDeploymentProfile; buildSkipped: boolean; state: string; startedAt: string; finishedAt: string; taskId: string; url: string; error: string }
export interface managerDeploymentWorkspace { profile: managerDeploymentProfile | null; history: managerDeploymentRecord[]; deployment: managerDeployment | null }
// 流程方案只保存脚本名；每次运行独立记录步骤状态和任务引用，不复制日志。
export interface managerWorkflow { id: string; name: string; scripts: string[] }
export interface managerWorkflowStep { script: string; state: string; taskId: string; exitCode: number | null; startedAt: string; finishedAt: string }
export interface managerWorkflowRecord { id: string; workflowId: string; name: string; state: string; startedAt: string; finishedAt: string; error: string; steps: managerWorkflowStep[] }
export interface managerWorkflowWorkspace { workflows: managerWorkflow[]; history: managerWorkflowRecord[] }
export interface managerHealth { url: string; healthy: boolean; statusCode: number | null; latencyMs: number; checkedAt: string; error: string }
export interface managerWorkspaceSnapshot { deployments: (managerDeployment & { root: string })[]; tasks: Omit<managerTask, 'output'>[]; system: { platform: string; totalMemory: number; freeMemory: number; uptime: number } }
export interface managerEvent {
  type: string; root?: string; project?: managerProject; task?: managerTask; running?: boolean; directories?: number; skipped?: number;
  found?: number; current?: string; cancelled?: boolean; message?: string; sessionId?: string; eventType?: string; data?: string;
  record?: managerWorkflowRecord;
}
declare global {
  interface Window {
    projectManager?: {
      theme: managerTheme;
      invoke: (action: string, payload?: Record<string, unknown>) => Promise<unknown>;
      onEvent: (listener: (event: managerEvent) => void) => () => void;
      writeTerminal: (id: string, data: string) => void;
      resizeTerminal: (id: string, cols: number, rows: number) => void;
    };
  }
}

// 将 Vue 的代理数据转换为可克隆请求，浏览器预览时明确提示桌面能力不可用。
export async function managerInvoke<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  if (!window.projectManager) throw new Error('请通过 npm start 打开 Electron，浏览器仅支持界面预览');
  return await window.projectManager.invoke(action, JSON.parse(JSON.stringify(payload))) as T;
}

// 主进程错误直接作为中文操作反馈，避免只在控制台记录失败。
export function managerError(error: unknown) { return error instanceof Error ? error.message : String(error); }
