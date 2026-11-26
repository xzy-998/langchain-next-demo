import { showBuildWorkspaceBlocked, showWorkbenchError } from "../utils/error-feedback";
import { ref, watch, type Ref } from "vue";
import { ElMessage } from "element-plus";
import { toPlainIpcData } from "../utils/ipc-data";
import { createCancelledError, isCancelledBuildStatus, isCancelledError } from "../utils/playbook-run";
import { nextIngestedLogs } from "../utils/workbench-terminal-view";
import { formatBlockedDiagnostics } from "../utils/log-search";
import type { playbookChannel, windowsArchType } from "../utils/playbook-channel";
import { useWorkbenchActivity } from "./use-workbench-activity";

export interface playbookStep {
  id: string;
  title: string;
  description: string;
  status: "pending" | "running" | "success" | "failed" | "skipped";
  detail: string;
}

export type playbookRuntimeOverride = { windowsRuntime: "current" | "win7"; windowsArch: windowsArchType };

// 流水线检查结果保留原始检查项，用于输出具体阻断原因和解决办法。
interface playbookCheckReport {
  status: string;
  items: Array<{ status: string; title: string; actual: string; suggestion: string }>;
}

// 提取 IPC 成功结果，并将失败原因交给流水线统一显示。
function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

// 创建指定 Windows 通道的构建步骤。
function createSteps(channel: playbookChannel = "current"): playbookStep[] {
  const win7 = channel === "win7";
  return [
    { id: "health", title: "环境体检", description: "检查 Node、Git、NSIS 和网络", status: "pending", detail: "" },
    { id: "diagnostics", title: "构建诊断", description: win7 ? "检查项目命令、工具链和 Electron 22 通道" : "检查项目命令和工具链", status: "pending", detail: "" },
    { id: "build", title: win7 ? "生成 Win7 安装包" : "生成安装包", description: win7 ? "使用 Electron 22 打包到 win7 目录，不覆盖 Windows 10+ 产物" : "打包、签名并校验安装包内容", status: "pending", detail: "" },
    { id: "verify", title: "校验产物", description: win7 ? "检查 Win7 安装包、摘要和 latest.yml" : "检查签名、摘要和 latest.yml", status: "pending", detail: "" },
  ];
}

// 管理体检、诊断、构建和产物校验的串行流程。
export function usePlaybook(options: {
  currentProject: Ref<projectProfile | null>;
  projectReady: Ref<boolean>;
  channel?: playbookChannel;
  windowsArch?: Ref<windowsArchType>;
  checkBuildWorkspace: (project: projectProfile) => Promise<void>;
  runHealth: () => Promise<playbookCheckReport | null | void>;
  runDiagnostics: () => Promise<playbookCheckReport | null | void>;
  runBuild: (overrides?: playbookRuntimeOverride) => Promise<Pick<buildRecord, "status" | "error" | "steps"> | null | void>;
  loadArtifacts: () => Promise<unknown>;
  targetPlatform: Ref<platformType>;
  detailLogs?: Ref<string[]>;
  onRunStart?: () => void;
  onRunEnd?: () => void;
}) {
  const { holdQueue, releaseQueue, schedule } = useWorkbenchActivity();
  const channel = options.channel || "current";
  const playbookLabel = channel === "win7" ? "Win7 一键流水线" : "一键流水线";
  const steps = ref(createSteps(channel));
  const checkingWorkspace = ref(false);
  const running = ref(false);
  const failed = ref(false);
  const cancelled = ref(false);
  const logs = ref<string[]>([]);
  const activeIndex = ref(-1);
  let currentBuildArtifactPaths: string[] = [];
  let detailCursor = { lastLine: "", count: 0 };
  let abortRequested = false;

  // 追加一条流水线进度日志，并限制内存中的日志数量。
  function appendLog(message: string) {
    if (!message) return;
    logs.value = [...logs.value, message].slice(-400);
  }

  // 把构建明细并入流水线任务日志，任务结束后仍保留，直到下次执行或主动清空。
  if (options.detailLogs) {
    watch(options.detailLogs, (lines) => {
      if (!running.value) {
        detailCursor = { lastLine: lines[lines.length - 1] || "", count: lines.length };
        return;
      }
      const next = nextIngestedLogs(logs.value, lines, detailCursor);
      detailCursor = next.cursor;
      logs.value = next.logs;
    }, { deep: true });
  }

  // 从指定步骤开始重置流水线状态，保留此前已经完成的结果。
  function resetFrom(index: number) {
    steps.value = steps.value.map((step, stepIndex) => (
      stepIndex >= index ? { ...step, status: "pending" as const, detail: "" } : step
    ));
  }

  // 取消后清空步骤，下次只能从头运行，避免误从失败步骤继续。
  function resetAfterCancel(stepTitle: string) {
    steps.value = createSteps(channel);
    currentBuildArtifactPaths = [];
    failed.value = false;
    cancelled.value = true;
    appendLog(`[${stepTitle}] 已取消，将从头开始并撤回本次注入的文件`);
  }

  function requestCancel() {
    abortRequested = true;
  }

  // 执行单个流水线步骤，并将真实结果写入步骤状态和日志。
  async function executeStep(index: number) {
    if (abortRequested) throw createCancelledError();
    const step = steps.value[index];
    steps.value[index] = { ...step, status: "running", detail: "进行中" };
    activeIndex.value = index;
    appendLog(`[${step.title}] 开始：${step.description}`);
    if (step.id === "health") {
      const report = await options.runHealth();
      if (!report) throw new Error("环境体检未完成，请重新检查");
      if (report.status === "blocked") {
        formatBlockedDiagnostics(report.items).forEach(appendLog);
        throw new Error("环境体检存在阻断项，请按上方原因和解决办法处理");
      }
      if (abortRequested) throw createCancelledError();
      steps.value[index].detail = report?.status === "warning" ? "有警告，可继续" : "通过";
      appendLog(`[${step.title}] ${steps.value[index].detail}`);
      return;
    }
    if (step.id === "diagnostics") {
      const report = await options.runDiagnostics();
      if (abortRequested) throw createCancelledError();
      if (!report) throw new Error("构建诊断未完成，请重新检查");
      if (report.status === "blocked") {
        formatBlockedDiagnostics(report.items).forEach(appendLog);
        throw new Error("构建诊断存在阻断项，请按上方原因和解决办法处理");
      }
      steps.value[index].detail = report?.status === "warning" ? "有警告，可继续" : "通过";
      appendLog(`[${step.title}] ${steps.value[index].detail}`);
      return;
    }
    if (step.id === "build") {
      const result = await options.runBuild(runtimeOverride());
      if (abortRequested || isCancelledBuildStatus(result?.status)) throw createCancelledError();
      if (!result) throw new Error("安装包构建未完成");
      if (result.status !== "success") {
        const failedStep = result.steps?.find((item) => item.status === "failed");
        const usefulLog = failedStep?.logs?.find((item) => /\[ERROR\]|Cannot start service|error during build|找不到|不存在|不一致/i.test(item));
        throw new Error(usefulLog || failedStep?.error?.message || result.error?.message || "安装包构建失败");
      }
      const packageArtifacts = (result.steps?.find((item) => item.id === "package-build")?.output?.artifacts || []) as Array<string | { path?: string }>;
      currentBuildArtifactPaths = packageArtifacts
        .map((item) => typeof item === "string" ? item : item.path)
        .filter((item): item is string => Boolean(item));
      if (!currentBuildArtifactPaths.length) throw new Error("构建流程完成但没有返回安装包产物");
      steps.value[index].detail = `安装包已生成（${currentBuildArtifactPaths.length} 个产物）`;
      appendLog(`[${step.title}] ${steps.value[index].detail}`);
      return;
    }
    if (step.id === "verify") {
      if (!currentBuildArtifactPaths.length) throw new Error("本次流水线没有构建产物，请从生成安装包步骤重试");
      if (!window.workbenchApi || !options.currentProject.value) throw new Error("请在 Electron 窗口校验产物");
      const problems: string[] = [];
      for (const artifactPath of currentBuildArtifactPaths) {
        if (abortRequested) throw createCancelledError();
        // 逐个记录产物校验进度，避免长时间校验时任务日志停在上一行。
        appendLog(`[${step.title}] 正在校验：${artifactPath}`);
        const verification = unwrapResult(await window.workbenchApi.verifyArtifact(toPlainIpcData({
          project: options.currentProject.value,
          path: artifactPath,
        }))) as { signature?: { status?: string; message?: string }; metadata?: { status?: string; issues?: string[] } | null };
        if (verification.metadata?.status === "blocked") problems.push(...(verification.metadata.issues?.length ? verification.metadata.issues : ["更新元数据校验未通过"]));
        if (verification.signature?.status === "invalid") problems.push(verification.signature.message || "签名无效");
        appendLog(`[${step.title}] 已完成：${artifactPath}`);
      }
      steps.value[index].detail = problems.length ? problems.join("；") : `已校验 ${currentBuildArtifactPaths.length} 个产物`;
      if (problems.length) throw new Error(steps.value[index].detail);
      await options.loadArtifacts();
      appendLog(`[${step.title}] ${steps.value[index].detail}`);
    }
  }

  // 流水线使用自身通道，避免被其他页面遗留的 Win7 配置影响。
  function runtimeOverride(): playbookRuntimeOverride {
    if (channel !== "win7") return { windowsRuntime: "current", windowsArch: "x64" };
    return { windowsRuntime: "win7", windowsArch: options.windowsArch?.value || "x64" };
  }

  // 含打包的流程先预检 Git，遇到拦截弹窗提醒，步骤失败时保留状态供重试。
  async function runFrom(startIndex: number) {
    if (running.value || checkingWorkspace.value) return;
    if (!options.projectReady.value) {
      ElMessage.warning("请等待项目配置加载完成");
      return;
    }
    const project = options.currentProject.value;
    if (!project) {
      ElMessage.warning("请先选择项目");
      return;
    }
    if (channel === "win7" && options.targetPlatform.value !== "win") {
      ElMessage.warning("Win7 一键流水线只支持 Windows，请把左侧目标平台切到 Win");
      return;
    }
    if (!Number.isInteger(startIndex) || startIndex < 0 || startIndex >= steps.value.length) return;
    if (steps.value.slice(0, startIndex).some((step) => step.status !== "success")) {
      ElMessage.warning("前置步骤尚未完成，请从头运行流水线");
      return;
    }
    if (!schedule(playbookLabel, () => runFrom(startIndex))) return;
    abortRequested = false;
    holdQueue();
    try {
      // 单独重试已有产物的校验不涉及源码构建，仍可直接继续。
      if (steps.value.slice(startIndex).some((step) => step.id === "build")) {
        checkingWorkspace.value = true;
        try {
          await options.checkBuildWorkspace(project);
        } catch (error) {
          if (!abortRequested && options.currentProject.value?.id === project.id) {
            await showBuildWorkspaceBlocked(error);
          }
          return;
        } finally {
          checkingWorkspace.value = false;
        }
        if (abortRequested || options.currentProject.value?.id !== project.id) return;
      }
      running.value = true;
      failed.value = false;
      cancelled.value = false;
      detailCursor = { lastLine: "", count: 0 };
      logs.value = [];
      if (options.detailLogs) options.detailLogs.value = [];
      resetFrom(startIndex);
      if (startIndex <= 2) currentBuildArtifactPaths = [];
      options.onRunStart?.();
      for (let index = startIndex; index < steps.value.length; index += 1) {
        try {
          if (abortRequested) throw createCancelledError();
          if (options.currentProject.value?.id !== project.id) throw new Error("项目已切换，请重新运行流水线");
          await executeStep(index);
          if (steps.value[index].status !== "skipped") steps.value[index].status = "success";
        } catch (error) {
          if (abortRequested || isCancelledError(error)) {
            resetAfterCancel(steps.value[index]?.title || "流水线");
            ElMessage.info("流水线已取消，将从头开始并撤回本次注入的文件");
            return;
          }
          failed.value = true;
          steps.value[index].status = "failed";
          steps.value[index].detail = error instanceof Error ? error.message : String(error);
          appendLog(`[${steps.value[index].title}] 失败：${steps.value[index].detail}`);
          showWorkbenchError(steps.value[index].detail);
          return;
        }
      }
      ElMessage.success("流水线已完成");
    } finally {
      abortRequested = false;
      try {
        if (running.value) {
          if (options.detailLogs) {
            const next = nextIngestedLogs(logs.value, options.detailLogs.value, detailCursor);
            logs.value = next.logs;
            detailCursor = next.cursor;
          }
          running.value = false;
          activeIndex.value = -1;
          options.onRunEnd?.();
        }
      } finally {
        releaseQueue();
      }
    }
  }

  return {
    activeIndex,
    cancelled,
    channel,
    checkingWorkspace,
    failed,
    logs,
    requestCancel,
    // 清空本通道步骤、产物和日志，准备从头执行。
    reset: () => {
      abortRequested = false;
      steps.value = createSteps(channel);
      currentBuildArtifactPaths = [];
      failed.value = false;
      cancelled.value = false;
      logs.value = [];
      detailCursor = { lastLine: "", count: 0 };
      if (options.detailLogs) options.detailLogs.value = [];
    },
    runFrom,
    running,
    steps,
  };
}
