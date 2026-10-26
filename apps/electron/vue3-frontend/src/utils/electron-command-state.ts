export interface electronCommandViewState {
  commandId: string;
  lastCommandId: string;
  status: electronCommandState["status"];
  logs: string[];
}

// 创建命令中心在页面初始化时使用的空状态。
export function createCommandViewState(): electronCommandViewState {
  return {
    commandId: "",
    lastCommandId: "",
    status: "idle",
    logs: [],
  };
}

// 将主进程命令事件合并到页面状态，并限制终端最多保留四百行日志。
export function applyCommandEvent(
  state: electronCommandViewState,
  event: electronCommandEvent,
): electronCommandViewState {
  const commandId = event.commandId || state.commandId;
  const lastCommandId = commandId || state.lastCommandId;
  if (event.type === "log") {
    if (/\[webpack\.Progress\]/.test(event.message || "")) return state;
    const logs = event.message ? [...state.logs, event.message].slice(-400) : [...state.logs];
    return { ...state, commandId, lastCommandId, logs, status: event.status || state.status };
  }

  return {
    commandId,
    lastCommandId,
    status: event.status,
    logs: event.logs ? [...event.logs].slice(-400) : [...state.logs],
  };
}
