export interface buildTimelineStep {
  id: string;
  title: string;
  status: string;
  durationMs: number;
}

const buildStepTitles: Record<string, string> = {
  diagnostics: "构建前诊断",
  dependencies: "依赖检查",
  "business-build": "业务项目构建",
  "package-build": "桌面安装包构建",
  "artifact-validation": "产物与元数据验证",
};

export function createBuildTimeline(steps?: Array<{ id: string; status?: string; durationMs?: number }>): buildTimelineStep[] {
  return Object.entries(buildStepTitles).map(([id, title]) => {
    const current = steps?.find((item) => item.id === id);
    return { id, title, status: current?.status || "pending", durationMs: current?.durationMs || 0 };
  });
}

export function applyBuildTimelineEvent(steps: buildTimelineStep[], event: { stepId?: string; status?: string; durationMs?: number }): buildTimelineStep[] {
  if (!event.stepId || event.status === "log" || event.status === "process") return steps;
  return steps.map((step) => step.id === event.stepId
    ? { ...step, status: event.status || step.status, durationMs: event.durationMs || step.durationMs }
    : step);
}

// 返回编排步骤对应的稳定阶段名，找不到时保持空白交给调用方回退。
export function getBuildStepTitle(stepId: string) {
  return buildStepTitles[stepId] || "";
}

// 任务日志不改写当前阶段，只在步骤开始、失败或取消时更新。
export function resolveBuildStage(currentStage: string, event: { status: string; stepId?: string }) {
  if (event.status === "log") return currentStage;
  if (event.status === "cancelled") return "已取消";
  if (event.status === "running" || event.status === "failed") {
    return getBuildStepTitle(event.stepId || "") || currentStage;
  }
  return currentStage;
}
