import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import * as path from "node:path";
import type { Plugin } from "../kernel";
import type { WorkspaceService } from "./workspace";

// 钩子扩展点：用户在数据目录 hooks.json 配置 shell 命令，harness 在关键节点以 stdin JSON 通知。
// beforeTool 非零退出拦截该工具调用；afterTool 与 onTurnEnd 仅通知（退出码不拦截）。
// 配置文件在应用数据目录内，模型写入被 workspace 写入边界阻止，不存在经文件提权绕过审批的链路。

export type HookRunner = {
  // 返回 blocked=true 时 agent-loop 跳过执行并把 message 作为工具结果。
  runBeforeTool: (payload: { threadId: string; turnId: string; tool: string; args: Record<string, unknown> }) => Promise<{ blocked?: boolean; message?: string }>;
  runAfterTool: (payload: { threadId: string; turnId: string; tool: string; ok: boolean }) => Promise<void>;
  runTurnEnd: (payload: { threadId: string; turnId: string; status: "done" | "interrupted" | "error" }) => Promise<void>;
  // 是否存在工具级钩子：有钩子时同轮工具保持串行，让拦截与通知顺序稳定。
  hasToolHooks: () => boolean;
};

type HookEntry = { command: string; timeoutMs?: number };

// 单事件钩子数上限：防配置失控拖慢每个工具调用；总预算限制回合内钩子累计耗时。
const MAX_HOOKS_PER_EVENT = 10;
const HOOK_BUDGET_MS = 60_000;
const DEFAULT_HOOK_TIMEOUT_MS = 10_000;
const MAX_HOOK_OUTPUT = 1200;

// 解析 hooks.json：缺失/格式错/字段非法一律降级为无钩子（console.warn 提示，不阻断回合）。
function loadHooks(dataDir: string): Record<"beforeTool" | "afterTool" | "onTurnEnd", HookEntry[]> {
  const empty = { beforeTool: [] as HookEntry[], afterTool: [] as HookEntry[], onTurnEnd: [] as HookEntry[] };
  let raw: string;
  try {
    raw = readFileSync(path.join(dataDir, "hooks.json"), "utf8");
  } catch {
    return empty;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.warn("[hooks] hooks.json 解析失败，已忽略：", error instanceof Error ? error.message : error);
    return empty;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return empty;
  const result = { ...empty };
  for (const event of ["beforeTool", "afterTool", "onTurnEnd"] as const) {
    const list = (parsed as Record<string, unknown>)[event];
    if (!Array.isArray(list)) continue;
    const entries: HookEntry[] = [];
    for (const item of list.slice(0, MAX_HOOKS_PER_EVENT)) {
      const command = item && typeof item === "object" ? String((item as Record<string, unknown>).command || "").trim() : "";
      if (!command) continue;
      const timeout = item && typeof item === "object" ? Number((item as Record<string, unknown>).timeoutMs || 0) : 0;
      entries.push({ command, ...(timeout > 500 ? { timeoutMs: Math.min(timeout, DEFAULT_HOOK_TIMEOUT_MS * 6) } : {}) });
    }
    if (Array.isArray(list) && list.length > MAX_HOOKS_PER_EVENT) {
      console.warn(`[hooks] ${event} 钩子数超过上限 ${MAX_HOOKS_PER_EVENT}，已截断`);
    }
    result[event] = entries;
  }
  return result;
}

export function createHooksPlugin(): Plugin {
  return {
    name: "hooks",
    description: "钩子扩展点：hooks.json 中的 shell 命令在工具调用与回合结束时收到 JSON 通知，beforeTool 非零退出拦截工具",
    kind: "tool",
    required: false,
    apply(ctx) {
      const workspace = ctx.tryGet<WorkspaceService>("workspace");
      const dataDir = process.env.CHAT_DATA_DIRECTORY || ".chat-data";
      let budgetUsed = 0;
      let budgetTurnId = "";
      // 预算按回合重置：turnId 变化时清零，同一回合内 beforeTool/afterTool/onTurnEnd 共享 60 秒总预算。
      function resetBudget(turnId: string) {
        if (turnId === budgetTurnId) return;
        budgetTurnId = turnId;
        budgetUsed = 0;
      }
      // spawn 直连执行钩子命令（不经 runShell 的脚本包装），stdin 写 JSON payload；
      // 钩子不读 stdin 时写入会 EPIPE，吞掉 error 事件即可。超时或崩溃按未拦截处理。
      function runHook(entry: HookEntry, payload: unknown): Promise<{ code: number; output: string }> {
        const cwd = workspace?.available ? workspace.cwd : process.cwd();
        return new Promise((resolve) => {
          let settled = false;
          const child = spawn(entry.command, { shell: true, cwd, windowsHide: true });
          let output = "";
          const finish = (code: number) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve({ code, output: output.slice(-MAX_HOOK_OUTPUT) });
          };
          const timer = setTimeout(() => {
            try { child.kill(); } catch { /* 进程可能刚退出 */ }
            finish(124);
          }, entry.timeoutMs ?? DEFAULT_HOOK_TIMEOUT_MS);
          child.stdout?.on("data", (chunk: Buffer) => { output += chunk.toString(); });
          child.on("error", () => finish(0));
          child.on("close", (code) => finish(code ?? 0));
          child.stdin?.on("error", () => { /* 钩子不读 stdin 时的 EPIPE 属预期 */ });
          child.stdin?.end(JSON.stringify(payload));
        });
      }
      const runner: HookRunner = {
        async runBeforeTool(payload) {
          resetBudget(payload.turnId);
          const hooks = loadHooks(dataDir);
          if (!hooks.beforeTool.length) return {};
          for (const entry of hooks.beforeTool) {
            if (budgetUsed >= HOOK_BUDGET_MS) break;
            const started = Date.now();
            const { code, output } = await runHook(entry, { event: "beforeTool", ...payload });
            budgetUsed += Date.now() - started;
            if (code !== 0) return { blocked: true, message: `被钩子拦截（beforeTool 退出码 ${code}）${output.trim() ? `：${output.trim()}` : ""}` };
          }
          return {};
        },
        async runAfterTool(payload) {
          resetBudget(payload.turnId);
          const hooks = loadHooks(dataDir);
          for (const entry of hooks.afterTool) {
            if (budgetUsed >= HOOK_BUDGET_MS) return;
            const started = Date.now();
            await runHook(entry, { event: "afterTool", ...payload });
            budgetUsed += Date.now() - started;
          }
        },
        async runTurnEnd(payload) {
          // 子任务回合（turnId 带 -sub-）不触发回合钩子：钩子面向用户对话回合。
          if (/-sub-/.test(payload.turnId)) return;
          resetBudget(payload.turnId);
          const hooks = loadHooks(dataDir);
          for (const entry of hooks.onTurnEnd) {
            if (budgetUsed >= HOOK_BUDGET_MS) return;
            const started = Date.now();
            await runHook(entry, { event: "onTurnEnd", ...payload });
            budgetUsed += Date.now() - started;
          }
        },
        hasToolHooks() {
          const hooks = loadHooks(dataDir);
          return hooks.beforeTool.length > 0 || hooks.afterTool.length > 0;
        },
      };
      ctx.provide("hooks", runner);
    },
  };
}
