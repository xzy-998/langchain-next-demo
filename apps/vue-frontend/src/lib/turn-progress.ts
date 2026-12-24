import type { ChatItem } from "./chat-types";
import { toolActionSummary, toolVerb } from "./tool-display";

export type TurnProgressPhase = "starting" | "model" | "reasoning" | "answering" | "tool" | "parallel" | "approval" | "dispatch" | "subtask";

export type TurnProgressState = {
  phase: TurnProgressPhase;
  round?: number;
  tool?: string;
  tools?: string[];
  toolIndex?: number;
  toolTotal?: number;
  parallel?: boolean;
  subtaskId?: string;
  agent?: string;
  subtaskTitle?: string;
};

export type TurnProgressView = {
  phase: TurnProgressPhase | "integrating";
  title: string;
  detail: string;
  percent: number | null;
  counters: string[];
  round?: number;
};

const PROGRESS_PHASES: TurnProgressPhase[] = ["starting", "model", "reasoning", "answering", "tool", "parallel", "approval", "dispatch", "subtask"];

function positiveInt(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : undefined;
}

// 解析后端或分派子任务透传的进度事件，只接收白名单阶段与有界字段。
export function parseTurnProgressEvent(data: Record<string, unknown>, extra?: Partial<TurnProgressState>): TurnProgressState | null {
  const phase = typeof data.phase === "string" && PROGRESS_PHASES.includes(data.phase as TurnProgressPhase)
    ? data.phase as TurnProgressPhase
    : null;
  if (!phase) return null;
  const next: TurnProgressState = { ...extra, phase };
  const round = positiveInt(data.round);
  if (round) next.round = round;
  if (typeof data.tool === "string" && data.tool.trim()) next.tool = data.tool.trim().slice(0, 120);
  if (Array.isArray(data.tools)) {
    const tools = data.tools.filter((value): value is string => typeof value === "string" && Boolean(value.trim())).map((value) => value.trim().slice(0, 120)).slice(0, 16);
    if (tools.length) next.tools = tools;
  }
  const toolIndex = positiveInt(data.toolIndex);
  if (toolIndex) next.toolIndex = toolIndex;
  const toolTotal = positiveInt(data.toolTotal);
  if (toolTotal) next.toolTotal = toolTotal;
  if (data.parallel === true) next.parallel = true;
  return next;
}

function toolLabel(name?: string) {
  if (!name) return "工具";
  return toolVerb({ toolName: name, title: name });
}

function stepText(index?: number, total?: number) {
  return index && total && total > 1 ? ` ${index}/${total}` : "";
}

function toolSummary(tool: ChatItem | undefined, fallbackName?: string) {
  if (tool && (tool.toolName || tool.title)) {
    const summary = toolActionSummary(tool);
    if (summary) return summary;
  }
  return toolLabel(fallbackName);
}

function stepPercent(index: number | undefined, total: number | undefined) {
  if (!total || total <= 1) return null;
  return Math.round((((index || 1) - 1 + 0.5) / total) * 100);
}

function agentActivity(progress: TurnProgressState, runningTools: ChatItem[]) {
  if (progress.phase === "tool") {
    const running = runningTools.find((item) => item.toolName === progress.tool) || runningTools[0];
    const summary = toolSummary(running, progress.tool);
    return progress.toolTotal && progress.toolTotal > 1 ? `${summary}（工具 ${progress.toolIndex || 1}/${progress.toolTotal}）` : summary;
  }
  if (progress.phase === "approval") return `等待确认：${toolLabel(progress.tool)}`;
  if (progress.phase === "parallel") return `并行调用 ${progress.toolTotal || progress.tools?.length || 1} 个只读工具`;
  if (progress.phase === "reasoning") return "模型正在分析";
  if (progress.phase === "answering") return "正在输出阶段结果";
  if (progress.phase === "model") return progress.round && progress.round > 1 ? `第 ${progress.round} 轮分析中` : "等待模型响应";
  return "";
}

type BuildInput = {
  progress: TurnProgressState | null;
  runningTools: ChatItem[];
  dispatch: ChatItem | null;
  plan: ChatItem | null;
  toolCount: number;
  reasoningEnabled?: boolean;
};

// 生成界面统一使用的进度文案：只展示确定性轮次、工具计数、子任务完成度与计划完成度，不伪造耗时预估。
export function buildTurnProgressView(input: BuildInput): TurnProgressView {
  const { progress, runningTools, dispatch, plan, toolCount } = input;
  const planSteps = plan?.plan || [];
  const planTotal = planSteps.length;
  const planDone = planSteps.filter((step) => step.status === "completed").length;
  const planPercent = planTotal ? Math.round((planDone / planTotal) * 100) : null;
  const counters: string[] = [];
  if (toolCount > 0) counters.push(`已调用 ${toolCount} 次工具`);
  if (planTotal > 0) counters.push(`计划 ${planDone}/${planTotal}`);

  const subtasks = dispatch?.subtasks || [];
  const total = subtasks.length;
  if (total > 0) {
    const finished = subtasks.filter((sub) => ["completed", "failed", "skipped"].includes(sub.status)).length;
    const succeeded = subtasks.filter((sub) => sub.status === "completed").length;
    const runningSubs = subtasks.filter((sub) => sub.status === "running");
    const pendingSubs = subtasks.filter((sub) => sub.status === "pending");
    counters.push(`子任务 ${finished}/${total} 已结束`);

    if (finished < total) {
      const progressSub = progress?.subtaskId ? runningSubs.find((sub) => sub.id === progress.subtaskId) : undefined;
      const activeSub = progressSub || runningSubs[0];
      let detail: string;
      if (progressSub && activeSub && progress && progress.phase !== "dispatch" && progress.phase !== "subtask") {
        const activity = agentActivity(progress, runningTools);
        detail = `${activeSub.role} · ${activeSub.title}${activity ? ` · ${activity}` : ""}`;
        if (runningSubs.length > 1) detail += `（另有 ${runningSubs.length - 1} 个并行）`;
      } else if (activeSub) {
        detail = `${activeSub.role} · ${activeSub.title}`;
        if (runningSubs.length > 1) detail += `（${runningSubs.length} 个并行）`;
      } else if (runningSubs.length) {
        const roles = [...new Set(runningSubs.map((sub) => sub.role).filter(Boolean))].join("、") || "子智能体";
        detail = `${roles} 正在执行`;
      } else if (pendingSubs.length) {
        detail = "等待依赖完成或写任务释放后继续分派";
      } else {
        detail = "正在调度子智能体";
      }
      const rawPercent = Math.round(((finished + runningSubs.length * 0.5) / total) * 100);
      return {
        phase: "dispatch",
        title: `子智能体协作 · 已完成 ${finished}/${total}`,
        detail,
        percent: Math.min(99, Math.max(0, rawPercent)),
        counters,
        round: progress?.round,
      };
    }

    if (progress?.phase === "answering") {
      return {
        phase: "answering",
        title: `第 ${progress.round || 1} 轮 · 正在输出回答`,
        detail: `${total} 个子任务已结束，正在输出最终回复`,
        percent: null,
        counters,
        round: progress.round,
      };
    }
    if (progress?.phase === "tool" && progress.tool && progress.tool !== "dispatch_subtasks") {
      const running = runningTools.find((item) => item.toolName === progress.tool) || runningTools[0];
      return {
        phase: "tool",
        title: `第 ${progress.round || 1} 轮 · 执行工具${stepText(progress.toolIndex, progress.toolTotal)}`,
        detail: `${toolSummary(running, progress.tool)}，正在整理子任务结果`,
        percent: stepPercent(progress.toolIndex, progress.toolTotal),
        counters,
        round: progress.round,
      };
    }
    if (progress?.phase === "reasoning") {
      return {
        phase: "integrating",
        title: `整合子任务结果${progress.round ? ` · 第 ${progress.round} 轮` : ""}`,
        detail: `${total} 个子任务已结束，正在分析产出并组织最终回复`,
        percent: null,
        counters,
        round: progress.round,
      };
    }
    return {
      phase: "integrating",
      title: `整合子任务结果${progress?.round ? ` · 第 ${progress.round} 轮` : ""}`,
      detail: `${succeeded}/${total} 个子任务成功完成，正在生成最终回复`,
      percent: null,
      counters,
      round: progress?.round,
    };
  }

  const round = progress?.round;
  const fallbackTool = runningTools[0];
  switch (progress?.phase) {
    case "reasoning":
      return {
        phase: "reasoning",
        title: `第 ${round || 1} 轮 · 模型正在分析`,
        detail: input.reasoningEnabled === false ? "正在梳理信息并规划下一步操作" : "正在梳理信息并规划下一步操作，思考过程会同步展示",
        percent: null,
        counters,
        round,
      };
    case "answering":
      return {
        phase: "answering",
        title: `第 ${round || 1} 轮 · 正在输出回答`,
        detail: "回复内容正在生成",
        percent: null,
        counters,
        round,
      };
    case "parallel": {
      const names = (progress.tools?.length ? progress.tools : runningTools.map((item) => item.toolName || item.title)).filter((name): name is string => Boolean(name));
      const uniqueNames = [...new Set(names)].map((name) => toolLabel(name));
      return {
        phase: "parallel",
        title: `第 ${round || 1} 轮 · 并行调用 ${progress.toolTotal || names.length || 1} 个只读工具`,
        detail: uniqueNames.length ? `同时进行：${uniqueNames.join("、")}` : "正在并行读取所需信息",
        percent: null,
        counters,
        round,
      };
    }
    case "approval": {
      const pending = runningTools.find((item) => item.toolName === progress.tool && item.text === "pending");
      return {
        phase: "approval",
        title: `第 ${round || 1} 轮 · 等待确认操作${stepText(progress.toolIndex, progress.toolTotal)}`,
        detail: `${toolSummary(pending, progress.tool)}，请在下方批准或跳过`,
        percent: stepPercent(progress.toolIndex, progress.toolTotal),
        counters,
        round,
      };
    }
    case "tool": {
      const running = runningTools.find((item) => item.toolName === progress.tool) || runningTools[0];
      return {
        phase: "tool",
        title: `第 ${round || 1} 轮 · 执行工具${stepText(progress.toolIndex, progress.toolTotal)}`,
        detail: `${toolSummary(running, progress.tool)}，执行中`,
        percent: stepPercent(progress.toolIndex, progress.toolTotal) ?? (planPercent !== null && planPercent < 100 ? planPercent : null),
        counters,
        round,
      };
    }
    case "subtask":
    case "dispatch":
      return {
        phase: progress.phase,
        title: progress.agent ? `子智能体 ${progress.agent} 执行中` : "子智能体执行中",
        detail: progress.subtaskTitle || "正在处理分派任务",
        percent: null,
        counters,
        round,
      };
    case "starting":
      return {
        phase: "starting",
        title: "正在准备本轮任务",
        detail: "正在整理上下文并连接模型",
        percent: planPercent !== null && planPercent < 100 ? planPercent : null,
        counters,
      };
    case "model":
      return {
        phase: "model",
        title: `第 ${round || 1} 轮 · 等待模型响应`,
        detail: round && round > 1 ? "正在根据工具执行结果继续分析" : "正在理解任务并规划下一步",
        percent: planPercent !== null && planPercent < 100 ? planPercent : null,
        counters,
        round,
      };
    default:
      if (fallbackTool) {
        return {
          phase: "tool",
          title: "正在调用工具",
          detail: `${toolSummary(fallbackTool)}，执行中`,
          percent: planPercent !== null && planPercent < 100 ? planPercent : null,
          counters,
        };
      }
      return {
        phase: "starting",
        title: "正在准备本轮任务",
        detail: "正在整理上下文并连接模型",
        percent: planPercent !== null && planPercent < 100 ? planPercent : null,
        counters,
      };
  }
}
