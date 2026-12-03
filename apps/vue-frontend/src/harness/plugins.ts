import type { Plugin } from "./kernel";
import type { ChatHost, CommandRegistry } from "./chat-host";
import type { ChatMode, PermissionMode, Personality } from "../lib/chat-types";

function commandsPlugin(entries: Array<Omit<import("../lib/chat-types").SlashCommand, "run" | "plugin"> & { run: (chat: ChatHost, args: string) => void | Promise<void> }>, pluginName: string): Plugin {
  return {
    name: pluginName,
    description: entries.map((item) => `/${item.name}`).join(" "),
    kind: pluginName.includes("stub") ? "stub" : "ui",
    inject: ["chat", "commands"],
    apply(ctx) {
      const chat = ctx.get<ChatHost>("chat");
      const commands = ctx.get<CommandRegistry>("commands");
      const disposers = entries.map((item) => commands.register({
        ...item,
        plugin: pluginName,
        run: (args) => item.run(chat, args),
      }));
      return () => disposers.forEach((dispose) => dispose());
    },
  };
}

export const threadCommandsPlugin = commandsPlugin([
  { name: "new", description: "开始新会话", run: (chat) => chat.newThread() },
  { name: "clear", description: "清空当前会话并开始新对话", run: (chat) => chat.newThread() },
  { name: "fork", description: "把当前会话复制到新线程", run: (chat) => chat.forkThread() },
  { name: "side", description: "开一个旁路会话，不影响原线程", run: (chat) => chat.forkThread() },
  { name: "btw", description: "旁路提问", run: (chat) => chat.forkThread() },
  { name: "rename", description: "重命名当前会话", args: "标题", run: (chat, args) => args ? chat.renameThread(args) : chat.openDialog("rename") },
  { name: "archive", description: "归档当前会话", run: (chat) => chat.archiveThread() },
  { name: "delete", description: "删除当前会话", run: (chat) => chat.deleteThread() },
  { name: "resume", description: "搜索并恢复会话", run: (chat) => chat.focusThreadSearch() },
  { name: "agent", description: "切换到会话列表", run: (chat) => chat.focusThreadSearch() },
  { name: "undo", description: "撤销上一轮", run: (chat) => chat.undoLastTurn() },
  { name: "pin", description: "置顶或取消置顶当前会话", run: (chat) => chat.togglePin() },
  { name: "export", description: "导出当前会话为 Markdown", run: (chat) => chat.exportThread("markdown") },
], "threads");

export const sessionCommandsPlugin = commandsPlugin([
  { name: "stop", description: "中断当前生成", run: (chat) => chat.stopGeneration() },
  { name: "continue", description: "继续执行中断的回复", run: (chat) => chat.resumeGeneration() },
  { name: "compact", description: "压缩当前上下文", run: (chat) => chat.compactThread() },
  { name: "copy", description: "复制最近一次完整回复", run: (chat) => chat.copyLast("full") },
  { name: "status", description: "查看模型、权限、用量和工作区状态", run: (chat) => chat.openDialog("status") },
  { name: "feedback", description: "导出当前会话日志", run: (chat) => chat.openDialog("feedback") },
  { name: "keymap", description: "查看快捷键", run: (chat) => chat.openDialog("keymap") },
  { name: "plugins", description: "打开插件面板", run: () => { window.location.hash = "#/plugins"; } },
  { name: "sidebar", description: "折叠或展开会话列表", run: (chat) => chat.toggleSidebar() },
], "session-tools");

export const modelCommandsPlugin = commandsPlugin([
  { name: "model", description: "打开大模型 Key 配置", run: (chat) => chat.openModelSettings() },
  { name: "fast", description: "开关快速档", args: "on|off", run: (chat, args) => {
    if (args === "on") chat.setFast(true);
    else if (args === "off") chat.setFast(false);
    else chat.setFast();
  } },
  { name: "personality", description: "设置语气：friendly / pragmatic / none", args: "风格", run: (chat, args) => {
    const value = (["none", "friendly", "pragmatic"].includes(args) ? args : "pragmatic") as Personality;
    chat.setPersonality(value);
  } },
  { name: "plan", description: "切换计划模式", args: "可选提示", run: async (chat, args) => {
    chat.setMode("plan");
    if (args) await chat.sendPrompt(args);
  } },
  { name: "goal", description: "设置持续目标", args: "目标", run: (chat, args) => chat.setGoal(args) },
  { name: "permissions", description: "设置权限：request / automatic / full", args: "模式", run: (chat, args) => {
    const value = (["request", "automatic", "full"].includes(args) ? args : "request") as PermissionMode;
    chat.setPermission(value);
  } },
  { name: "theme", description: "切换浅色/深色，默认浅色白天", run: (chat) => chat.setTheme() },
  { name: "vim", description: "开关 Vim 编辑模式", run: (chat) => chat.setVim() },
  { name: "memory", description: "打开长期记忆管理", run: (chat) => chat.openMemoryManager() },
  { name: "remember", description: "保存一条长期记忆", args: "内容", run: (chat, args) => args ? chat.addMemory(args) : chat.openMemoryManager() },
], "agent-controls");

export const workspaceCommandsPlugin = commandsPlugin([
  { name: "diff", description: "查看工作区 diff", needsWorkspace: true, run: (chat) => chat.showWorkspaceDiff() },
  { name: "review", description: "审查工作区改动", needsWorkspace: true, run: (chat, args) => (args || chat.workspace.available) ? chat.sendPrompt(args ? `请审查：${args}` : "请审查当前工作区改动。") : chat.workspaceStub("review") },
  { name: "init", description: "生成 AGENTS.md 草稿（不写盘）", run: (chat) => chat.sendPrompt("请根据当前对话生成一份 AGENTS.md 草稿。只输出 Markdown 文件内容，不要假装已经写入磁盘。") },
  { name: "ide-context", description: "共享 IDE 上下文", needsWorkspace: true, run: async (chat) => {
    if (!chat.workspace.available) return chat.workspaceStub("IDE 上下文");
    const files = await chat.workspace.listFiles("");
    chat.systemNote(`工作区 ${chat.workspace.cwd || ""}\n${files.slice(0, 40).map((item) => item.path).join("\n") || "(没有文件)"}`);
  } },
  { name: "cloud", description: "云端执行", desktopOnly: true, run: (chat) => chat.workspaceStub("云端执行") },
  { name: "local", description: "在本地项目运行", desktopOnly: true, run: (chat) => chat.notify("当前已是本地会话") },
  { name: "apps", description: "浏览连接器", desktopOnly: true, run: (chat) => chat.workspaceStub("连接器 / Apps") },
  { name: "mcp", description: "查看 MCP 状态", desktopOnly: true, run: (chat) => chat.openDialog("status") },
  { name: "approve", description: "批准最近一次待确认的操作", run: (chat) => chat.approveLatest() },
  { name: "skills", description: "打开技能列表", run: (chat) => chat.openDialog("skills") },
], "workspace");

export const markdownPlugin: Plugin = {
  name: "markdown",
  description: "助手消息 Markdown 与代码块复制",
  kind: "ui",
  apply() {},
};

export const findPlugin: Plugin = {
  name: "find",
  description: "在当前线程中查找",
  kind: "ui",
  inject: ["chat", "commands"],
  apply(ctx) {
    const chat = ctx.get<ChatHost>("chat");
    const commands = ctx.get<CommandRegistry>("commands");
    return commands.register({
      name: "find",
      description: "在当前线程查找",
      plugin: "find",
      run: () => chat.openDialog("find"),
    });
  },
};

export const queuePlugin: Plugin = {
  name: "queue",
  description: "生成中排队后续消息，支持中断后立即发送",
  kind: "ui",
  apply() {},
};

export const imagePlugin: Plugin = {
  name: "images",
  description: "图片附件、拖拽上传与多模态发送",
  kind: "ui",
  apply() {},
};

export const reasoningPlugin: Plugin = {
  name: "reasoning",
  description: "流式展示模型思考过程",
  kind: "ui",
  apply() {},
};

export const planPlugin: Plugin = {
  name: "plan",
  description: "计划卡片与 update_plan 工具结果",
  kind: "ui",
  apply() {},
};

export const mcpStubPlugin: Plugin = {
  name: "mcp-ui",
  description: "MCP 状态占位，后续接入真实服务器",
  kind: "stub",
  desktopOnly: true,
  apply() {},
};

export const uiProfile: Plugin[] = [
  threadCommandsPlugin,
  sessionCommandsPlugin,
  modelCommandsPlugin,
  workspaceCommandsPlugin,
  markdownPlugin,
  findPlugin,
  queuePlugin,
  imagePlugin,
  reasoningPlugin,
  planPlugin,
  mcpStubPlugin,
];

export const modeLabels: Record<ChatMode, string> = { agent: "Agent", chat: "对话", plan: "计划" };
