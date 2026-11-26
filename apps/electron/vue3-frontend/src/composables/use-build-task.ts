import { showBuildWorkspaceBlocked, showWorkbenchError } from "../utils/error-feedback";
import { computed, h, onUnmounted, ref, type Ref } from "vue";
import { formatBlockedDiagnostics } from "../utils/log-search";
import { ElMessage, ElMessageBox } from "element-plus";
import { toPlainIpcData } from "../utils/ipc-data";
import { applyBuildTimelineEvent, createBuildTimeline, resolveBuildStage } from "../utils/build-stage";
import { resolveBuildLogProgress, resolveBuildStepProgress } from "../utils/task-progress";
import { mergeWindowsRuntimeConfig } from "../utils/playbook-channel";
import { useWorkbenchActivity } from "./use-workbench-activity";

// 提取成功的 IPC 数据，并统一抛出操作失败原因。
function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

// 管理构建准备、执行、重试、取消与进度事件。
export function useBuildTask(options: {
  currentProject: Ref<projectProfile | null>;
  nsisCompatible: Ref<boolean>;
  formData: Ref<nsisConfig>;
  targetPlatform: Ref<platformType>;
  workbenchProfile: Ref<buildProfile>;
  projectReady: Ref<boolean>;
  onHistoryReload?: () => Promise<void> | void;
  onProjectsReload?: () => Promise<void> | void;
  onSuccess?: (action: buildAction, result: buildRecord) => Promise<void> | void;
  collectInstallerConfirm?: (initial: { version: string; updateFeedUrl: string; buildCommand: string; standalonePackage: boolean }) => Promise<{ version: string; updateFeedUrl: string; buildCommand: string } | null>;
}) {
  const { begin, end, schedule } = useWorkbenchActivity();
  const building = ref(false);
  const buildFailed = ref(false);
  const progressStage = ref("等待操作");
  const progressPercent = ref(0);
  const buildLogs = ref<string[]>([]);
  const activeBuildId = ref("");
  const failedStepId = ref("");
  const diagnostics = ref<diagnosticReport | null>(null);
  const diagnosing = ref(false);
  const buildSteps = ref(createBuildTimeline());
  const electronAvailable = ref(Boolean(window.nsisApi && window.workbenchApi));
  let checkingWorkspace = false;
  let cancelRequested = false;
  let removeProgressListener: (() => void) | null = null;
  let removeBuildEventListener: (() => void) | null = null;

  // 根据运行环境和项目状态说明构建入口的可用情况。
  const buildUnavailableReason = computed(() => {
    if (!electronAvailable.value) return "请在 Electron 窗口中构建";
    if (!options.currentProject.value) return "请先选择项目";
    if (!options.projectReady.value) return "等待项目配置加载完成";
    if (options.workbenchProfile.value.standalonePackage) return "";
    if (!options.currentProject.value.electronNative && !options.nsisCompatible.value) return "构建前将检查并临时注入缺少的 NSIS 文件";
    return "";
  });

  // 检查所选项目的 Git 状态，并为仍在运行的旧桌面进程提供重启提示。
  async function checkBuildWorkspace(project: projectProfile) {
    const api = window.workbenchApi;
    if (!api) throw new Error("请在 Electron 窗口中构建。");
    const restartMessage = "构建检查尚未加载，请完全退出并重新打开 Electron 工作台后重试。";
    if (typeof api.checkBuildWorkspace !== "function") throw new Error(restartMessage);
    try {
      unwrapResult(await api.checkBuildWorkspace({ root: project.root }));
    } catch (error) {
      if (error instanceof Error && /No handler registered/i.test(error.message)) throw new Error(restartMessage);
      throw error;
    }
  }

  // 执行诊断并保存失败报告，避免页面继续显示上次的通过结果。
  async function runDiagnostics(profile = options.workbenchProfile.value) {
    if (!window.workbenchApi) {
      diagnostics.value = {
        status: "warning",
        checkedAt: new Date().toISOString(),
        items: [{ id: "browser", status: "warning", title: "浏览器预览", actual: "未连接 Electron", suggestion: "请在 Electron 窗口执行真实诊断", file: "" }],
      };
      return diagnostics.value;
    }
    if (!options.currentProject.value) {
      diagnosing.value = false;
      diagnostics.value = {
        status: "warning",
        checkedAt: new Date().toISOString(),
        items: [{ id: "project", status: "warning", title: "未选择项目", actual: "当前没有工作区项目", suggestion: "请先在左侧选择或添加项目", file: "" }],
      };
      return diagnostics.value;
    }
    diagnosing.value = true;
    try {
      diagnostics.value = unwrapResult(await window.workbenchApi.runDiagnostics(toPlainIpcData({
        project: options.currentProject.value,
        profile,
      })));
      return diagnostics.value;
    } catch (error) {
      const message = error instanceof Error ? error.message : "构建诊断失败";
      progressStage.value = "诊断失败";
      buildLogs.value.push(message);
      showWorkbenchError(message);
      diagnostics.value = {
        status: "blocked" as const,
        checkedAt: new Date().toISOString(),
        items: [{ id: "diagnostics-error", status: "blocked" as const, title: "构建诊断", actual: message, suggestion: "查看构建日志后重新扫描项目", file: "" }],
      };
      return diagnostics.value;
    } finally {
      diagnosing.value = false;
    }
  }

  // 执行构建前诊断，阻断错误并确认需要继续的警告。
  async function confirmBuildReady(profile: buildProfile) {
    const report = await runDiagnostics(profile);
    if (report.status === "blocked") {
      buildLogs.value.push(...formatBlockedDiagnostics(report.items));
      showWorkbenchError("构建诊断存在阻断项");
      return false;
    }
    if (report.status === "warning") {
      const warnings = report.items.filter((item) => item.status !== "passed" && item.id !== "windows-7-runtime");
      if (warnings.length === 0) return true;
      return ElMessageBox.confirm(`发现 ${warnings.length} 个警告，是否继续构建？`, "构建诊断", {
        type: "warning",
        confirmButtonText: "继续构建",
        cancelButtonText: "取消",
      }).then(() => true).catch(() => false);
    }
    return true;
  }

  // 读取当前配置相对上次成功构建的差异。
  async function previewBuildDiff() {
    if (!window.workbenchApi || !options.currentProject.value) return [];
    try {
      const result = unwrapResult(await window.workbenchApi.previewBuildDiff(toPlainIpcData({
        project: options.currentProject.value,
        config: options.formData.value,
      })));
      return result.changes || [];
    } catch {
      return [];
    }
  }

  function cancelledBuildResult(): Pick<buildRecord, "status" | "error" | "steps"> {
    return { status: "cancelled", error: { message: "构建已取消" }, steps: [] };
  }

  // 在异步准备结束后检查取消和项目切换，避免提交过期构建。
  function ensureBuildActive(projectId: string) {
    if (cancelRequested) throw new Error("构建已取消");
    if (options.currentProject.value?.id !== projectId) throw new Error("项目已切换，请重新构建");
  }

  // 单独构建先预检 Git，再准备打包。流水线入口已完成预检，实际启动时由主进程复核。
  async function runBuild(action: buildAction, overrides?: { windowsRuntime?: "current" | "win7"; windowsArch?: "x64" | "ia32" }, flags?: { skipReadyConfirm?: boolean; inPlaybook?: boolean }) {
    if (!window.workbenchApi || !options.currentProject.value) {
      ElMessage.warning("请在 Electron 窗口中选择项目");
      return;
    }
    if (!options.projectReady.value) {
      ElMessage.warning("请等待项目配置加载完成");
      return;
    }
    const standalonePackage = options.workbenchProfile.value.standalonePackage === true;
    if (standalonePackage && action === "resources") return;
    if (checkingWorkspace) return;
    if (!schedule(action === "installer" ? "生成安装包" : "生成资源", () => runBuild(action, overrides, flags), flags?.inPlaybook)) return;
    const project = options.currentProject.value;
    let allowTemporaryInjection = false;
    begin("build");
    cancelRequested = false;
    try {
      const windowsConfig = mergeWindowsRuntimeConfig(options.formData.value, overrides);
      if (!flags?.inPlaybook) {
        checkingWorkspace = true;
        try {
          await checkBuildWorkspace(project);
        } catch (error) {
          if (options.currentProject.value?.id === project.id) {
            await showBuildWorkspaceBlocked(error);
          }
          return null;
        } finally {
          checkingWorkspace = false;
        }
        if (options.currentProject.value?.id !== project.id) return;
      }
      building.value = true;
      activeBuildId.value = "";
      buildFailed.value = false;
      progressPercent.value = 0;
      // 原生项目与独立安装包保留自身入口；普通网页项目才检查临时运行文件。
      if (!project.electronNative && !standalonePackage) {
        const inspection = unwrapResult(await window.workbenchApi.inspectProjectInjection(toPlainIpcData(project)));
        ensureBuildActive(project.id);
        if (!options.nsisCompatible.value || inspection.missing.some((relativeFile) => relativeFile.startsWith("electron/"))) {
          const existing = inspection.files.filter((item) => item.exists).map((item) => item.relativePath);
          const detail = h("div", [
            h("p", `构建需要临时补充 ${inspection.missing.length} 个运行文件：${inspection.missing.length ? inspection.missing.join("、") : "无"}`),
            h("p", `已存在文件不会覆盖：${existing.length ? existing.join("、") : "无"}`),
            h("p", "Git 改动全部提交后，工作台会在项目目录临时注入并构建。"),
            h("p", { class: "nsis-build-notice" }, "构建结束后会清理 Git 工作区的所有未提交改动，并保存到 Git stash。构建期间请勿修改任何代码文件。"),
          ]);
          try {
            await ElMessageBox.confirm(detail, "准备 NSIS 运行文件", { type: "warning", confirmButtonText: "准备并构建", cancelButtonText: "取消" });
            allowTemporaryInjection = true;
          } catch {
            return cancelledBuildResult();
          }
          ensureBuildActive(project.id);
        }
      }
      if (options.targetPlatform.value !== "win") {
        ElMessage.warning("当前主界面为 Windows NSIS；macOS 和 Linux 请在对应系统使用项目已有构建命令");
        return null;
      }
      if (action === "installer") {
        const command = windowsConfig.windowsRuntime === "win7" ? project.commands.packageWin7 : project.commands.packageWin;
        if (standalonePackage && (!project.standalonePackage || !command)) throw new Error("当前项目未声明此 Windows 通道的内置打包脚本");
        const confirmed = await options.collectInstallerConfirm?.({
          version: options.formData.value.version || "",
          updateFeedUrl: options.formData.value.updateFeedUrl || "",
          buildCommand: options.formData.value.buildCommand || "",
          standalonePackage,
        });
        ensureBuildActive(project.id);
        if (!confirmed) return cancelledBuildResult();
        options.formData.value = {
          ...options.formData.value,
          version: confirmed.version,
          // 独立打包使用项目脚本，保留原有模式的更新地址和页面构建命令。
          ...(standalonePackage ? {} : { updateFeedUrl: confirmed.updateFeedUrl, buildCommand: confirmed.buildCommand }),
        };
      }
      if (!standalonePackage && (!options.formData.value.productName || !options.formData.value.version || !options.formData.value.outputName)) {
        ElMessage.warning("请先填写产品名称、版本和安装包文件名");
        return null;
      }
      const changes = await previewBuildDiff();
      ensureBuildActive(project.id);
      if (changes.length > 0) {
        const detail = changes.map((item) => `${item.field}：${item.previous || "空"} → ${item.next || "空"}`).join("\n");
        try {
          await ElMessageBox.confirm(`相对上次成功构建有 ${changes.length} 项变化：\n${detail}`, "构建差异预览", { type: "info", confirmButtonText: "继续构建", cancelButtonText: "取消" });
        } catch {
          return cancelledBuildResult();
        }
        ensureBuildActive(project.id);
      }
      progressStage.value = "构建前诊断";
      const profile = { ...options.workbenchProfile.value, buildAction: action, standalonePackage, nsisConfig: mergeWindowsRuntimeConfig({ ...options.formData.value }, overrides) };
      buildLogs.value = [project.electronNative || standalonePackage ? "正在检查桌面打包入口、构建命令和平台工具链..." : "正在检查项目目录、业务构建命令、NSIS 运行文件和平台工具链..."];
      if (!allowTemporaryInjection && !flags?.skipReadyConfirm && !await confirmBuildReady(profile)) return cancelledBuildResult();
      ensureBuildActive(project.id);

      failedStepId.value = "";
      buildLogs.value = ["正在检查项目的 Git 改动是否已全部提交..."];
      buildSteps.value = createBuildTimeline();
      progressPercent.value = 0;
      progressStage.value = "检查 Git 工作区";
      options.formData.value.projectRoot = project.root;
      options.formData.value.projectBuildMode = project.frameworks.includes("vite") ? "vite" : "webpack";
      const result = unwrapResult(await window.workbenchApi.startBuild(toPlainIpcData({ project, profile, allowTemporaryInjection })));
      activeBuildId.value = result.id;
      buildFailed.value = result.status === "failed";
      failedStepId.value = result.failedStepId;
      buildSteps.value = createBuildTimeline(result.steps);
      const validation = result.steps.find((step) => step.id === "artifact-validation")?.output;
      if (result.status === "cancelled") {
        if (!flags?.inPlaybook) ElMessage.info("构建已取消");
      } else if (result.status === "success" && validation?.status === "warning") ElMessage.warning(validation.issues?.join("；") || "安装包已生成，但产物验证存在警告");
      else if (result.status === "success") ElMessage.success(action === "installer" ? "安装包已生成到 Electron 工作台目录并完成验证" : "资源文件已生成到 Electron 工作台目录");
      else showWorkbenchError(result.error?.message || "构建失败");
      if (result.status === "success") await options.onSuccess?.(action, result);
      return result;
    } catch (error) {
      buildFailed.value = !cancelRequested;
      const message = cancelRequested ? "构建已取消" : error instanceof Error ? error.message : "构建失败";
      progressStage.value = cancelRequested ? "已取消" : "构建失败";
      buildLogs.value.push(message);
      if (cancelRequested) {
        if (!flags?.inPlaybook) ElMessage.info(message);
        return cancelledBuildResult();
      }
      // 流水线直接接收准备或恢复阶段的原始错误，避免被“安装包构建未完成”覆盖。
      if (flags?.inPlaybook) throw new Error(message);
      showWorkbenchError(message);
      return null;
    } finally {
      const buildStarted = building.value;
      building.value = false;
      end("build");
      // 进入构建准备后才刷新，Git 预检拦截时没有任务或注入记录需要更新。
      if (buildStarted) {
        await options.onProjectsReload?.();
        await options.onHistoryReload?.();
      }
    }
  }

  // 重试失败步骤，并将 IPC 异常同步到日志和失败状态。
  async function retryBuild(record?: buildRecord) {
    const buildId = record?.id || activeBuildId.value;
    const stepId = record?.failedStepId || failedStepId.value;
    const projectId = record?.projectId || options.currentProject.value?.id || "";
    if (!window.workbenchApi || !buildId || !stepId) return;
    if (!schedule("重试构建", () => retryBuild(record))) return;
    building.value = true;
    cancelRequested = false;
    begin("build");
    buildFailed.value = false;
    activeBuildId.value = buildId;
    failedStepId.value = stepId;
    progressPercent.value = 0;
    buildLogs.value = [];
    buildSteps.value = createBuildTimeline(record?.steps);
    try {
      const result = unwrapResult(await window.workbenchApi.retryBuild(toPlainIpcData({
        buildId,
        stepId,
        projectId,
      })));
      buildFailed.value = result.status === "failed";
      failedStepId.value = result.failedStepId;
      buildSteps.value = createBuildTimeline(result.steps);
      if (result.status === "success") {
        ElMessage.success("失败步骤已重试完成");
        const packaged = result.steps.some((step) => step.id === "package-build" && step.status === "success");
        if (packaged) await options.onSuccess?.("installer", result);
      }
      return result;
    } catch (error) {
      buildFailed.value = true;
      const message = error instanceof Error ? error.message : "重试构建失败";
      buildLogs.value.push(message);
      showWorkbenchError(message);
      return null;
    } finally {
      building.value = false;
      end("build");
      await options.onHistoryReload?.();
    }
  }

  // 取消准备中的提交，并通知主进程停止已启动的构建。
  async function cancelBuild() {
    if (!window.workbenchApi || !building.value) return;
    cancelRequested = true;
    progressStage.value = "正在取消构建";
    if (activeBuildId.value) unwrapResult(await window.workbenchApi.cancelBuild(toPlainIpcData({ buildId: activeBuildId.value })));
    else unwrapResult(await window.workbenchApi.cancelActivity());
  }

  // 注册进度与日志事件，只更新当前构建的界面状态。
  function registerBuildEvents() {
    removeProgressListener = window.nsisApi?.onBuildProgress((progress) => {
      progressStage.value = progress.stage;
      progressPercent.value = Math.max(progressPercent.value, progress.percent);
      if (progress.stage === "失败") buildFailed.value = true;
    }) || null;
    removeBuildEventListener = window.workbenchApi?.onBuildEvent((event) => {
      if (event.taskId && activeBuildId.value && event.taskId !== activeBuildId.value && event.buildId !== activeBuildId.value) return;
      activeBuildId.value = event.buildId || event.taskId || activeBuildId.value;
      if (event.status === "progress") {
        // 优先使用主进程统一上报的真实打包阶段和百分比。
        progressStage.value = event.stage || progressStage.value;
        if (Number.isFinite(event.progress)) progressPercent.value = Math.max(progressPercent.value, event.progress || 0);
      }
      progressStage.value = resolveBuildStage(progressStage.value, event);
      progressPercent.value = resolveBuildStepProgress(progressPercent.value, event.stepId, event.status);
      buildSteps.value = applyBuildTimelineEvent(buildSteps.value, event);
      if ((event.status === "log" || event.type === "log") && event.message) {
        buildLogs.value.push(event.message);
        // Git 检查和恢复阶段的日志不参与构建百分比计算。
        if (event.stepId !== "preparation") progressPercent.value = resolveBuildLogProgress(progressPercent.value, event.message);
      }
      if (event.status === "failed") {
        buildFailed.value = true;
        failedStepId.value = event.stepId;
        // 失败事件也携带原始错误，必须写入日志才能解释未产生命令输出的故障。
        if (event.message && buildLogs.value[buildLogs.value.length - 1] !== event.message) buildLogs.value.push(event.message);
      }
      if (event.status === "cancelled") {
        buildFailed.value = false;
        failedStepId.value = "";
      }
      if (buildLogs.value.length > 300) buildLogs.value.shift();
    }) || null;
  }

  onUnmounted(() => {
    removeProgressListener?.();
    removeBuildEventListener?.();
  });

  // 切换模式后清空上一次构建的重试入口，历史记录继续可用。
  function resetBuildStatus() {
    activeBuildId.value = "";
    failedStepId.value = "";
    buildFailed.value = false;
    progressStage.value = "等待操作";
    progressPercent.value = 0;
    buildSteps.value = createBuildTimeline();
  }

  return {
    activeBuildId,
    buildFailed,
    buildLogs,
    buildSteps,
    buildUnavailableReason,
    building,
    cancelBuild,
    checkBuildWorkspace,
    diagnosing,
    diagnostics,
    electronAvailable,
    failedStepId,
    progressPercent,
    progressStage,
    registerBuildEvents,
    resetBuildStatus,
    retryBuild,
    runBuild,
    runDiagnostics,
  };
}
