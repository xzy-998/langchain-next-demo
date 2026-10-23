import { createHarness, type HarnessContext } from "../harness/kernel";
import { backendProfile } from "../harness/profile";
import { createWorkspacePlugin } from "../harness/plugins/workspace";
import type { SystemPrompt } from "../harness/plugins/system-prompt";

// 每次分支任务独立注册模型、工具和目录，仅共享外部审批入口与已有回合轨迹。
export function createWorkspaceHarness(parent: HarnessContext, cwd: string) {
  const plugins = backendProfile.map(plugin => {
    if (plugin.name === "workspace") return createWorkspacePlugin(cwd);
    if (plugin.name === "session") return { ...plugin, apply(ctx: HarnessContext) { ctx.provide("sessions", parent.get("sessions")); } };
    if (plugin.name === "approvals") return { ...plugin, apply(ctx: HarnessContext) { ctx.provide("approvals", parent.get("approvals")); } };
    return plugin;
  });
  const context = createHarness(plugins);
  context.get<SystemPrompt>("systemPrompt").add("task-workspace", `当前任务工作目录：${cwd}。文件工具、命令和 Git 均在此目录执行。不要切换或修改原仓库目录的分支。`);
  return context;
}
