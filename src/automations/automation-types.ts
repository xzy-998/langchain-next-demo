// once 指定时间一次执行；interval 按分钟重复，错过的多个时段合并为一次。
export type AutomationSchedule = { kind: "once"; at: number } | { kind: "interval"; minutes: number };
export type AutomationAction =
  | { kind: "reminder"; message: string }
  | { kind: "command"; command: string; cwd: string; timeoutSeconds: number }
  | { kind: "http"; url: string; expectedStatus: number; timeoutSeconds: number }
  | { kind: "log"; path: string; keyword: string };
export type AutomationInput = { name: string; enabled: boolean; threadId?: string; schedule: AutomationSchedule; action: AutomationAction };
// 日志尾部按字节保存，跨轮关键字匹配不受 UTF-8 多字节边界影响。
export type AutomationMonitor = { signature?: string; log?: { identity: string; offset: number; tail: string } };
export type AutomationJob = AutomationInput & { id: string; createdAt: number; updatedAt: number; nextRunAt: number | null; monitor?: AutomationMonitor };
// succeeded 成功、failed 失败、interrupted 已停止或上次异常退出；不把中断视为成功。
export type AutomationRun = { id: string; jobId: string; jobName: string; threadId?: string; startedAt: number; finishedAt?: number; status: "running" | "succeeded" | "failed" | "interrupted"; source: "schedule" | "manual"; summary: string; output: string; exitCode?: number };
export type AutomationNotice = { id: string; runId: string; jobId: string; jobName: string; threadId?: string; createdAt: number; read: boolean; level: "info" | "error" | "recovery"; summary: string };
export type AutomationState = { version: 1; jobs: AutomationJob[]; runs: AutomationRun[]; notices: AutomationNotice[] };
export type AutomationSnapshot = AutomationState & { directory: string; storageError: string; activeJobId: string };
export type AutomationResult = { status: "succeeded" | "failed"; summary: string; output: string; exitCode?: number; monitor?: AutomationMonitor; notice?: { level: AutomationNotice["level"]; summary: string } };
