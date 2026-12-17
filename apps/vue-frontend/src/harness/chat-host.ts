import type { ChatMode, PermissionMode, Personality, ReasoningEffort, SkillRecord, SlashCommand } from "../lib/chat-types";
import type { WorkspaceHost } from "../lib/workspace-host";
import { isElectron } from "../lib/runtime";

export type CommandRegistry = {
  list: () => SlashCommand[];
  register: (command: SlashCommand) => () => void;
  find: (name: string) => SlashCommand | undefined;
  filter: (query: string) => SlashCommand[];
};

export type ChatHost = {
  newThread: () => void;
  forkThread: () => void;
  archiveThread: () => void;
  deleteThread: () => void;
  renameThread: (title?: string) => void;
  compactThread: () => Promise<void>;
  copyLast: (kind?: "full" | "code") => Promise<void>;
  undoLastTurn: () => void;
  retryLast: () => Promise<void>;
  scheduleRetry: (minutes: number) => void;
  // 定时重试进行中的状态（含到点时间），错误条据此显示倒计时与取消按钮。
  scheduledRetry: { threadId: string; at: number; timer: ReturnType<typeof setTimeout> } | null;
  cancelScheduledRetry: () => void;
  resumeQueue: () => Promise<void>;
  // 移动类操作的 5 秒撤销条与点击撤销。
  undoToast: { text: string; action: () => void } | null;
  undoLastAction: () => void;
  setMode: (mode: ChatMode) => void;
  setPermission: (mode: PermissionMode) => void;
  setStripAgentCredits: (value?: boolean) => void;
  setPersonality: (value: Personality) => void;
  setEffort: (value: ReasoningEffort) => void;
  setFast: (value?: boolean) => void;
  setGoal: (value: string) => void;
  setTheme: (value?: "light" | "dark") => void;
  setVim: (value?: boolean) => void;
  setAutoMemory: (value?: boolean) => void;
  setAgentMode: (value?: boolean) => void;
  openMemoryManager: () => void;
  addMemory: (content: string) => void;
  openDialog: (name: string | null) => void;
  openModelSettings: () => void;
  focusThreadSearch: () => void;
  notify: (text: string) => void;
  sendPrompt: (text: string) => Promise<void>;
  stopGeneration: () => void;
  sendNow: (id?: string) => void | Promise<void>;
  resumeGeneration: () => void | Promise<void>;
  addSkill: (skill: SkillRecord) => void;
  removeSkill: (name: string) => void;
  togglePin: (id?: string) => void;
  toggleSidebar: () => void;
  exportThread: (kind?: "markdown" | "json") => void;
  workspace: WorkspaceHost;
  workspaceStub: (feature: string) => void;
  systemNote: (text: string) => void;
  approveLatest: () => void | Promise<void>;
  showWorkspaceDiff: () => Promise<void>;
};

function isCommandVisible(command: SlashCommand) {
  if (isElectron) return true;
  return !command.needsWorkspace && !command.desktopOnly;
}

export function createCommandRegistry(): CommandRegistry {
  const commands = new Map<string, SlashCommand>();
  return {
    list: () => [...commands.values()].filter(isCommandVisible),
    register(command) {
      commands.set(command.name, command);
      return () => commands.delete(command.name);
    },
    find: (name) => {
      const command = commands.get(name.replace(/^\//, ""));
      if (!command || !isCommandVisible(command)) return undefined;
      return command;
    },
    filter(query) {
      const needle = query.replace(/^\//, "").trim().toLowerCase();
      return [...commands.values()].filter((item) => {
        if (!isCommandVisible(item)) return false;
        return !needle || item.name.includes(needle) || item.description.includes(needle);
      });
    },
  };
}
