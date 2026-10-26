export type workbenchTerminalKind = "playbook" | "build" | "command";

interface workbenchTerminalInput {
  activeSection: string;
  commandId: string;
  commandStatus: string;
  commandLogs: string[];
  buildLogs: string[];
  playbookLogs: string[];
  buildStage: string;
  buildPercent: number;
  building: boolean;
  buildFailed: boolean;
  playbookRunning: boolean;
  playbookFailed: boolean;
  playbookCancelled?: boolean;
  lastTaskKind?: workbenchTerminalKind | "playbook-win7" | "";
  playbookChannel?: "current" | "win7";
}

export interface workbenchTerminalView {
  title: string;
  taskId: string;
  status: string;
  logs: string[];
  failed: boolean;
  cancellable: boolean;
  emptyText: string;
}

function isPlaybookSection(section: string) {
  return section === "playbook" || section === "playbook-win7";
}

function getPlaybookTerminalCopy(channel?: "current" | "win7") {
  if (channel === "win7") {
    return {
      title: "Win7 流水线",
      taskId: "Win7 一键流水线",
      emptyText: "等待执行 Win7 一键流水线...",
    };
  }
  return {
    title: "流水线任务",
    taskId: "一键流水线",
    emptyText: "等待执行一键流水线...",
  };
}

// 运行中的任务优先；任务结束后继续沿用上次任务，避免流水线结束时切到另一份空日志。
export function resolveTerminalKind(input: workbenchTerminalInput): workbenchTerminalKind {
  if (input.playbookRunning) return "playbook";
  if (input.commandStatus === "running") return "command";
  if (input.building) return isPlaybookSection(input.activeSection) ? "playbook" : "build";
  if (input.lastTaskKind === "playbook-win7") return "playbook";
  if (input.lastTaskKind === "playbook" || input.lastTaskKind === "build" || input.lastTaskKind === "command") {
    return input.lastTaskKind;
  }
  if (isPlaybookSection(input.activeSection)) return "playbook";
  if (input.activeSection === "build") return "build";
  return "command";
}

// 把构建明细增量并入流水线日志：支持尾部追加、等长裁剪和整段替换。
export function nextIngestedLogs(
  current: string[],
  incoming: string[],
  cursor: { lastLine: string; count: number },
  limit = 400,
): { logs: string[]; cursor: { lastLine: string; count: number } } {
  if (!incoming.length) return { logs: current, cursor: { lastLine: "", count: 0 } };
  const added = incoming.length > cursor.count
    ? incoming.slice(cursor.count)
    : incoming.length < cursor.count
      ? incoming
      : incoming[incoming.length - 1] !== cursor.lastLine
        ? incoming.slice(incoming.lastIndexOf(cursor.lastLine) + 1)
        : [];
  return {
    logs: added.length ? [...current, ...added].slice(-limit) : current,
    cursor: { lastLine: incoming[incoming.length - 1], count: incoming.length },
  };
}

// 根据当前页面和任务状态选择底部终端唯一应展示的数据源与操作能力。
export function resolveWorkbenchTerminalView(input: workbenchTerminalInput): workbenchTerminalView {
  const kind = resolveTerminalKind(input);
  if (kind === "playbook") {
    const logs = [...input.playbookLogs];
    const copy = getPlaybookTerminalCopy(input.playbookChannel || "current");
    const status = input.playbookRunning
      ? "running"
      : input.playbookCancelled ? "cancelled" : input.playbookFailed ? "failed" : logs.length > 0 ? "success" : "idle";
    return {
      title: copy.title,
      taskId: input.buildStage || copy.taskId,
      status,
      logs,
      failed: Boolean(input.playbookFailed && !input.playbookCancelled) || input.buildFailed,
      cancellable: input.playbookRunning || input.building,
      emptyText: copy.emptyText,
    };
  }

  if (kind === "command") {
    return {
      title: "命令终端",
      taskId: input.commandId || "Electron 工作台",
      status: input.commandStatus,
      logs: [...input.commandLogs],
      failed: input.commandStatus === "failed",
      cancellable: input.commandStatus === "running",
      emptyText: "等待执行 Electron 命令...",
    };
  }

  // 构建取消后仍保留日志，须先识别取消阶段，避免因已有输出误报成功。
  const status = input.building
    ? "running"
    : input.buildStage === "已取消" ? "cancelled" : input.buildFailed ? "failed" : input.buildPercent >= 100 || input.buildLogs.length > 0 ? "success" : "idle";

  return {
    title: "构建终端",
    taskId: input.buildStage || "NSIS 构建",
    status,
    logs: [...input.buildLogs],
    failed: input.buildFailed,
    cancellable: input.building,
    emptyText: "等待执行 NSIS 构建...",
  };
}
