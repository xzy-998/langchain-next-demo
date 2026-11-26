<script setup lang="ts">
import { showWorkbenchError } from "../utils/error-feedback";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import buildDiagnosticsPanel from "../components/build-diagnostics-panel.vue";
import buildHistoryPanel from "../components/build-history-panel.vue";
import electronCommandSidebar from "../components/electron-command-sidebar.vue";
import electronCommandCenter from "../components/electron-command-center.vue";
import electronCommandPanel from "../components/electron-command-panel.vue";
import electronTerminalPanel from "../components/electron-terminal-panel.vue";
import electronWorkbenchHeader from "../components/electron-workbench-header.vue";
import electronBuildWorkspace from "../components/electron-build-workspace.vue";
import electronSettingsPanel from "../components/electron-settings-panel.vue";
import environmentHealthPanel from "../components/environment-health-panel.vue";
import artifactCenterPanel from "../components/artifact-center-panel.vue";
import authorDonationPanel from "../components/author-donation-panel.vue";
import electronQualityCenter from "../components/electron-quality-center.vue";
import playbookPanel from "../components/playbook-panel.vue";
import commandPalette, { type paletteItem } from "../components/command-palette.vue";
import firstRunGuide from "../components/first-run-guide.vue";
import installerConfirmDialog, { type installerConfirmInput, type installerConfirmResult } from "../components/installer-confirm-dialog.vue";
import { listLocalArtifactVersions } from "../utils/version-plan";
import { normalizeWorkbenchArtifact } from "../utils/artifact-role";
import { toPlainIpcData } from "../utils/ipc-data";
import { resolveTerminalKind, resolveWorkbenchTerminalView, type workbenchTerminalKind } from "../utils/workbench-terminal-view";
import { useProjectSelection } from "../composables/use-project-selection";
import { useBuildTask } from "../composables/use-build-task";
import { useElectronCommands } from "../composables/use-electron-commands";
import { usePlaybook } from "../composables/use-playbook";
import { useTheme } from "../composables/use-theme";
import { useRecentActions } from "../composables/use-recent-actions";
import { useWorkbenchActivity } from "../composables/use-workbench-activity";
import { isPlaybookSection, resolveActivePlaybookChannel, type windowsArchType } from "../utils/playbook-channel";
import { createUnsupportedPlatformMessage, formatHostSummary, readHostRuntime, shouldConfirmPlatformSwitch } from "../utils/target-platform";

type sectionType = "commands" | "playbook" | "playbook-win7" | "development" | "build" | "history" | "diagnostics" | "settings" | "environment" | "artifacts" | "quality" | "donation";

const paletteRef = ref<{ open: () => void } | null>(null);
const guideRef = ref<{ maybeOpen: () => void } | null>(null);
const installerConfirmRef = ref<{ open: (initial: installerConfirmInput) => Promise<installerConfirmResult | null> } | null>(null);
const { loadTheme, theme, toggleTheme } = useTheme();
const { formatAction, recordAction } = useRecentActions();
const activity = useWorkbenchActivity();
const environmentRepairing = ref("");
const historyRecords = ref<buildRecord[]>([]);
const historyLoading = ref(false);
const ciEnabled = ref(false);
const ciFiles = ref<ciFilePreview[]>([]);
const ciLoading = ref(false);
const activeSection = ref<sectionType>("commands");
const win7Arch = ref<windowsArchType>("x64");
const playbookRuntimeOverride = ref<{ windowsRuntime: "current" | "win7"; windowsArch: windowsArchType } | null>(null);
const networkReport = ref<electronNetworkReport | null>(null);
const networkChecking = ref(false);
const environmentReport = ref<{ status: string; items: Array<{ id: string; status: string; title: string; actual: string; suggestion: string; repair?: string }>; checkedAt?: string } | null>(null);
const environmentLoading = ref(false);
const artifacts = ref<workbenchArtifact[]>([]);
const artifactsLoading = ref(false);
const localArtifactVersions = computed(() => listLocalArtifactVersions(artifacts.value));
const deletingArtifactPath = ref("");
const clearingArtifacts = ref(false);
const clearingArtifactRole = ref<artifactRole | "">("");
const presets = ref<Array<{ id: string; label: string; fields: Record<string, string> }>>([]);
const recoveredTasks = ref<workbenchTaskSnapshot[]>([]);
const activeTasks = ref<workbenchTaskSnapshot[]>([]);
const acknowledgingTasks = ref(false);
const cleaningLogs = ref(false);
const deletingHistoryId = ref("");
const clearingHistory = ref(false);
const deletingTaskId = ref("");
const clearingRecoveredTasks = ref(false);
let removeNetworkListener: (() => void) | null = null;
let removeTaskListener: (() => void) | null = null;

function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

function isMissingIpcHandler(error: unknown) {
  return error instanceof Error && /No handler registered/i.test(error.message);
}

const project = useProjectSelection({
  onProjectLoaded: async () => {
    // 项目配置加载完成后恢复 Win7 架构，流水线沿用同一份已保存安装参数。
    win7Arch.value = project.formData.value.windowsArch === "ia32" ? "ia32" : "x64";
    await Promise.all([loadHistory(), commands.loadElectronCommands(), loadPresets(), loadArtifacts()]);
  },
});

// 内置模式跟随临时选中的源码项目，项目配置到位后才允许构建。
const standaloneMode = computed(() => Boolean(project.standaloneProject.value));
const projectConfigReady = computed(() => !project.switchingStandaloneMode.value && !project.configLoading.value
  && (!standaloneMode.value || project.formData.value.projectRoot === project.currentProject.value?.root));
// 任务运行期间保持项目和模式不变，避免诊断与打包使用不同项目。
const modeSwitchDisabled = computed(() => activity.busy.value || project.scanning.value || project.configLoading.value
  || project.switchingStandaloneMode.value || activeTasks.value.some((task) => task.status === "running"));

// 通过项目选择入口切换模式，保留普通模式的选中项目。
async function changeStandaloneMode(enabled: boolean) {
  if (modeSwitchDisabled.value) return;
  await project.changeStandaloneMode(enabled);
}

const platformPackageCommand = computed(() => {
  if (!project.currentProject.value) return "";
  const key = project.targetPlatform.value === "win" ? "packageWin" : project.targetPlatform.value === "mac" ? "packageMac" : "packageLinux";
  return project.currentProject.value.commands[key] || project.formData.value.packageCommand || project.currentProject.value.commands.package || "";
});

const workbenchProfile = computed<buildProfile>(() => ({
  projectId: project.currentProject.value?.id,
  projectRoot: project.currentProject.value?.root,
  projectFingerprint: project.currentProject.value?.fingerprint,
  packageManager: project.formData.value.packageManager || project.currentProject.value?.packageManager || "npm",
  buildCommand: project.formData.value.buildCommand || "",
  packageCommand: platformPackageCommand.value,
  packager: project.formData.value.packager || project.currentProject.value?.packager || "nsis",
  targetPlatform: project.targetPlatform.value,
  packageDesktop: true,
  standalonePackage: standaloneMode.value,
  buildAction: "installer",
  version: project.formData.value.version,
  artifactOutputDirectory: project.formData.value.artifactOutputDirectory || "release",
  artifactOutputDirectories: project.currentProject.value?.outputDirectories?.package || [],
  metadataPath: "",
  artifactPaths: [],
  signaturePolicy: project.formData.value.signaturePolicy || "warning",
  secretEnvironmentNames: ["WINDOWS_CERTIFICATE_FILE", "WINDOWS_CERTIFICATE_PASSWORD", "CSC_LINK", "CSC_KEY_PASSWORD"],
  nsisConfig: { ...project.formData.value, ...playbookRuntimeOverride.value },
}));

const build = useBuildTask({
  currentProject: project.currentProject,
  nsisCompatible: project.nsisCompatible,
  formData: project.formData,
  targetPlatform: project.targetPlatform,
  workbenchProfile,
  projectReady: projectConfigReady,
  collectInstallerConfirm: async (initial) => {
    await loadArtifacts();
    return installerConfirmRef.value?.open({
      ...initial,
      electronNative: Boolean(project.currentProject.value?.electronNative),
      localVersions: listLocalArtifactVersions(artifacts.value),
    }) || Promise.resolve(null);
  },
  onHistoryReload: loadHistory,
  onProjectsReload: project.scanProjects,
  onSuccess: async (action) => {
    if (project.currentProject.value) recordAction(project.currentProject.value.id, action === "installer" ? "生成安装包" : "生成资源");
    if (action !== "installer") return;
    await loadArtifacts();
    // 一键流水线还要继续校验，构建成功后留在当前页，避免任务日志被切走。
    if (playbook.running.value || playbookWin7.running.value || isPlaybookSection(activeSection.value)) return;
    activeSection.value = "artifacts";
  },
});

const commands = useElectronCommands({
  currentProject: project.currentProject,
  onWorkbenchAction: async (command) => {
    if (command.workbenchAction !== "nsis-installer") return;
    activeSection.value = "build";
    await build.runBuild("installer");
  },
  onSuccess: (command) => {
    if (project.currentProject.value) recordAction(project.currentProject.value.id, command.label);
  },
});

const playbook = usePlaybook({
  currentProject: project.currentProject,
  projectReady: projectConfigReady,
  checkBuildWorkspace: build.checkBuildWorkspace,
  runHealth: runEnvironmentHealth,
  runDiagnostics: () => build.runDiagnostics(),
  runBuild: (overrides) => build.runBuild("installer", overrides, { skipReadyConfirm: true, inPlaybook: true }),
  loadArtifacts,
  targetPlatform: project.targetPlatform,
  detailLogs: build.buildLogs,
  // 诊断与构建使用同一通道配置，避免继承表单中此前选择的 Win7 运行时。
  onRunStart: () => {
    playbookRuntimeOverride.value = { windowsRuntime: "current", windowsArch: "x64" };
  },
  // 流水线结束后恢复表单配置。
  onRunEnd: () => {
    playbookRuntimeOverride.value = null;
  },
});
const playbookWin7 = usePlaybook({
  currentProject: project.currentProject,
  projectReady: projectConfigReady,
  channel: "win7",
  windowsArch: win7Arch,
  checkBuildWorkspace: build.checkBuildWorkspace,
  runHealth: runEnvironmentHealth,
  runDiagnostics: () => build.runDiagnostics(),
  runBuild: (overrides) => build.runBuild("installer", overrides, { skipReadyConfirm: true, inPlaybook: true }),
  loadArtifacts,
  targetPlatform: project.targetPlatform,
  detailLogs: build.buildLogs,
  // 固定本轮 Win7 诊断与构建使用的架构。
  onRunStart: () => {
    playbookRuntimeOverride.value = { windowsRuntime: "win7", windowsArch: win7Arch.value };
  },
  // 流水线结束后恢复表单配置。
  onRunEnd: () => {
    playbookRuntimeOverride.value = null;
  },
});
const lastTaskKind = ref<workbenchTerminalKind | "playbook-win7" | "">("");
const pagePlaybook = computed(() => (activeSection.value === "playbook-win7" ? playbookWin7 : playbook));
const terminalPlaybookChannel = computed(() => resolveActivePlaybookChannel({
  win7Running: playbookWin7.running.value,
  currentRunning: playbook.running.value,
  lastTaskKind: lastTaskKind.value,
  activeSection: activeSection.value,
}));
const terminalPlaybook = computed(() => (terminalPlaybookChannel.value === "win7" ? playbookWin7 : playbook));

const electronVersion = computed(() => window.versions?.electronVersion || "");
const hostRuntime = readHostRuntime();
const hostSummary = formatHostSummary(hostRuntime);
// 源码版提供仓库自动选择，安装版仅为用户选中的受支持项目显示该模式。
const standaloneModeAvailable = computed(() => hostRuntime.targetPlatform === "win" && Boolean(
  project.repositoryModeAvailable.value || project.currentProject.value?.standalonePackage || standaloneMode.value,
));

// 仅普通模式接受目标平台切换。
async function changeTargetPlatform(next: platformType) {
  if (standaloneMode.value || project.switchingStandaloneMode.value || next === project.targetPlatform.value) return;
  if (shouldConfirmPlatformSwitch(next, hostRuntime.targetPlatform)) {
    try {
      await ElMessageBox.confirm(
        createUnsupportedPlatformMessage(next, hostRuntime),
        "当前系统不支持该目标平台",
        { type: "warning", confirmButtonText: "仍要切换", cancelButtonText: "取消" },
      );
    } catch {
      return;
    }
  }
  if (standaloneMode.value || project.switchingStandaloneMode.value) return;
  project.targetPlatform.value = next;
}

const recentLabels = computed(() => Object.fromEntries(project.projects.value.map((item) => [item.id, formatAction(item.id)]).filter((item) => item[1])));
const paletteItems = computed<paletteItem[]>(() => {
  const sections: paletteItem[] = [
    { id: "section:playbook", label: "一键流水线", group: "页面" },
    { id: "section:playbook-win7", label: "Win7 一键流水线", group: "页面" },
    { id: "section:commands", label: "命令中心", group: "页面" },
    { id: "section:build", label: "构建与打包", group: "页面" },
    { id: "section:artifacts", label: "产物中心", group: "页面" },
    { id: "section:quality", label: "应用质量中心", group: "页面" },
    { id: "section:environment", label: "环境体检", group: "页面" },
    { id: "section:donation", label: "打赏作者", group: "页面" },
    { id: "action:theme", label: theme.value === "dark" ? "切换浅色主题" : "切换深色主题", group: "操作" },
    { id: "action:scan", label: "重新扫描项目", group: "操作" },
  ];
  const commandItems = commands.electronCommands.value.map((item) => ({ id: `command:${item.id}`, label: item.label, group: "命令", hint: item.cwdLabel }));
  const projectItems = standaloneMode.value ? [] : project.projects.value.map((item) => ({ id: `project:${item.id}`, label: item.displayName || item.name, group: "项目", hint: item.root }));
  return [...sections, ...commandItems, ...projectItems];
});
const showCommandPanel = computed(() => ["commands", "development"].includes(activeSection.value));
const headerTask = computed(() => {
  const running = activeTasks.value.find((item) => item.status === "running")
    || (commands.commandStatus.value === "running" ? { label: commands.commandId.value, status: "running" } : null)
    || (build.building.value ? { label: build.progressStage.value, status: "running" } : null)
    || (commands.processStatus.value === "running" ? { label: commands.processCommandId.value || "开发进程", status: "running" } : null);
  if (running) return { label: running.label, status: "running" };
  const interrupted = recoveredTasks.value.find((item) => item.status === "interrupted");
  if (interrupted) return { label: interrupted.label || interrupted.kind, status: "interrupted" };
  if (build.buildFailed.value || commands.commandStatus.value === "failed") return { label: commands.commandId.value || build.progressStage.value, status: "failed" };
  return { label: "", status: "idle" };
});
const terminalInput = computed(() => ({
  activeSection: activeSection.value,
  commandId: commands.commandId.value,
  commandStatus: commands.commandStatus.value,
  commandLogs: commands.commandLogs.value,
  buildLogs: build.buildLogs.value,
  playbookLogs: terminalPlaybook.value.logs.value,
  buildStage: build.progressStage.value,
  buildPercent: build.progressPercent.value,
  building: build.building.value,
  buildFailed: build.buildFailed.value,
  playbookRunning: playbook.running.value || playbookWin7.running.value,
  playbookFailed: terminalPlaybook.value.failed.value,
  playbookCancelled: terminalPlaybook.value.cancelled.value,
  lastTaskKind: lastTaskKind.value,
  playbookChannel: terminalPlaybookChannel.value,
}));
const terminalView = computed(() => resolveWorkbenchTerminalView(terminalInput.value));

async function loadHistory() {
  if (!project.currentProject.value || !window.workbenchApi) {
    historyRecords.value = [];
    historyLoading.value = false;
    return;
  }
  historyLoading.value = true;
  try {
    historyRecords.value = unwrapResult(await window.workbenchApi.listHistory({ projectId: project.currentProject.value.id }));
  } catch (error) {
    historyRecords.value = [];
    showWorkbenchError(error, "读取构建历史失败");
  } finally {
    historyLoading.value = false;
  }
}

async function loadPresets() {
  if (!project.currentProject.value || !window.workbenchApi) return;
  try { presets.value = unwrapResult(await window.workbenchApi.listPresets(toPlainIpcData(project.currentProject.value))); }
  catch { presets.value = []; }
}



async function savePreset(presetId: string) {
  if (!project.currentProject.value || !window.workbenchApi) return;
  unwrapResult(await window.workbenchApi.savePreset(toPlainIpcData({ project: project.currentProject.value, presetId, config: project.formData.value })));
  ElMessage.success("构建方案已保存");
  await loadPresets();
}

async function applyPreset(presetId: string) {
  const preset = presets.value.find((item) => item.id === presetId);
  if (!preset) return ElMessage.warning("没有找到该构建方案");
  if (!Object.keys(preset.fields).length) return ElMessage.warning("该方案还没有保存过字段");
  project.formData.value = { ...project.formData.value, ...preset.fields };
  ElMessage.success(`已应用${preset.label}`);
}

function unreadRecoveredTasks(items: workbenchTaskSnapshot[]) {
  return items.filter((item) => !item.acknowledged && (item.status === "interrupted" || item.status === "running"));
}

async function loadTasks() {
  if (!window.workbenchApi) return;
  try {
    const result = unwrapResult(await window.workbenchApi.listTasks());
    activeTasks.value = result.active || [];
    recoveredTasks.value = unreadRecoveredTasks(result.recovered || []);
  } catch {
    activeTasks.value = [];
    recoveredTasks.value = [];
  }
}

async function acknowledgeInterruptedTasks() {
  if (acknowledgingTasks.value) return;
  acknowledgingTasks.value = true;
  try {
    if (window.workbenchApi?.acknowledgeInterruptedTasks) {
      try {
        const count = unwrapResult(await window.workbenchApi.acknowledgeInterruptedTasks());
        await loadTasks();
        ElMessage.success(count ? `已将 ${count} 个中断任务标为已读` : "没有未读的中断任务");
        return;
      } catch (error) {
        if (!isMissingIpcHandler(error)) throw error;
      }
    }
    recoveredTasks.value = recoveredTasks.value.filter((item) => item.status === "running");
    ElMessage.success("已将中断任务标为已读");
  } catch (error) {
    showWorkbenchError(error, "标记已读失败");
  } finally {
    acknowledgingTasks.value = false;
  }
}

async function cleanupLogs() {
  if (!window.workbenchApi) return;
  try {
    await ElMessageBox.confirm("将删除全部任务日志和构建历史，运行中的任务除外。删除后无法恢复。", "一键删除日志", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }
  cleaningLogs.value = true;
  try {
    const removed = unwrapResult(await window.workbenchApi.cleanupLogs());
    await Promise.all([loadTasks(), loadHistory()]);
    const total = (removed?.tasks || 0) + (removed?.history || 0);
    if (total) ElMessage.success(`已清理 ${removed.tasks} 条任务日志、${removed.history} 条构建历史`);
    else ElMessage.success("没有可清理的日志");
  } catch (error) {
    showWorkbenchError(error, "清理日志失败");
  } finally {
    cleaningLogs.value = false;
  }
}

async function removeTaskLog(taskId: string) {
  unwrapResult(await window.workbenchApi!.deleteTaskLog(toPlainIpcData({ taskId })));
}

async function deleteTaskLog(task: workbenchTaskSnapshot) {
  if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口删除任务日志");
  try {
    await ElMessageBox.confirm("删除这条任务日志后无法恢复。", "删除任务日志", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }
  deletingTaskId.value = task.id;
  try {
    await removeTaskLog(task.id);
    ElMessage.success("任务日志已删除");
    await loadTasks();
  } catch (error) {
    showWorkbenchError(error, "删除任务日志失败");
  } finally {
    deletingTaskId.value = "";
  }
}

async function deleteRecoveredTaskLogs() {
  if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口删除任务日志");
  const targets = recoveredTasks.value.filter((task) => task.status !== "running");
  if (!targets.length) return ElMessage.warning("没有可删除的任务日志");
  try {
    await ElMessageBox.confirm("将删除全部已中断或已结束的任务日志，运行中的任务除外。删除后无法恢复。", "一键删除任务日志", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }
  clearingRecoveredTasks.value = true;
  try {
    let removed = 0;
    for (const task of targets) {
      await removeTaskLog(task.id);
      removed += 1;
    }
    ElMessage.success(removed ? `已删除 ${removed} 条任务日志` : "没有可删除的任务日志");
    await loadTasks();
  } catch (error) {
    showWorkbenchError(error, "删除任务日志失败");
  } finally {
    clearingRecoveredTasks.value = false;
  }
}

function getWorkbenchMethod<K extends keyof NonNullable<Window["workbenchApi"]>>(name: K) {
  const method = window.workbenchApi?.[name];
  return typeof method === "function" ? method : undefined;
}

async function removeProjectHistory(projectId: string, records: buildRecord[]) {
  const clearHistory = getWorkbenchMethod("clearHistory");
  if (clearHistory) return unwrapResult(await clearHistory(toPlainIpcData({ projectId })));
  const deleteHistory = getWorkbenchMethod("deleteHistory");
  if (!deleteHistory) throw new Error("当前窗口还没有清空构建历史接口，请完全退出 Electron 后重新打开");
  let removed = 0;
  for (const record of records) {
    if (unwrapResult(await deleteHistory(toPlainIpcData({ buildId: record.id, projectId: record.projectId || projectId })))) removed += 1;
  }
  return removed;
}

async function deleteHistoryRecord(record: buildRecord) {
  const deleteHistory = getWorkbenchMethod("deleteHistory");
  if (!deleteHistory) return ElMessage.warning("当前窗口还没有删除构建历史接口，请完全退出 Electron 后重新打开");
  try {
    await ElMessageBox.confirm("删除这条构建历史及对应日志后无法恢复。", "删除构建历史", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }
  deletingHistoryId.value = record.id;
  try {
    unwrapResult(await deleteHistory(toPlainIpcData({ buildId: record.id, projectId: record.projectId })));
    ElMessage.success("构建历史已删除");
    await loadHistory();
  } catch (error) {
    showWorkbenchError(error, "删除构建历史失败");
  } finally {
    deletingHistoryId.value = "";
  }
}

async function clearHistoryRecords() {
  if (!window.workbenchApi || !project.currentProject.value) return ElMessage.warning("请在 Electron 窗口清空构建历史");
  if (!getWorkbenchMethod("clearHistory") && !getWorkbenchMethod("deleteHistory")) {
    return ElMessage.warning("当前窗口还没有清空构建历史接口，请完全退出 Electron 后重新打开");
  }
  try {
    await ElMessageBox.confirm("将删除当前项目的全部构建历史和日志，删除后无法恢复。", "一键删除构建历史", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    });
  } catch {
    return;
  }
  clearingHistory.value = true;
  try {
    const removed = await removeProjectHistory(project.currentProject.value.id, historyRecords.value);
    ElMessage.success(removed ? `已删除 ${removed} 条构建历史` : "当前项目没有构建历史");
    await loadHistory();
  } catch (error) {
    showWorkbenchError(error, "清空构建历史失败");
  } finally {
    clearingHistory.value = false;
  }
}

async function checkNetwork() {
  if (networkChecking.value) return;
  networkChecking.value = true;
  try {
    if (!window.workbenchApi) return;
    networkReport.value = unwrapResult(await window.workbenchApi.checkNetwork());
  } catch (error) {
    showWorkbenchError(error, "网络与代理检查失败");
  } finally {
    networkChecking.value = false;
  }
}

// 返回本次体检结果，失败时清除旧报告，供流水线判断是否继续。
async function runEnvironmentHealth(options: { silent?: boolean } = {}) {
  if (!window.workbenchApi || !project.currentProject.value) {
    environmentLoading.value = false;
    if (!options.silent) ElMessage.warning(window.workbenchApi ? "请先选择项目" : "请在 Electron 窗口中体检");
    return null;
  }
  environmentLoading.value = true;
  environmentReport.value = null;
  try {
    environmentReport.value = unwrapResult(await window.workbenchApi.runEnvironmentHealth(toPlainIpcData({ project: project.currentProject.value })));
    return environmentReport.value;
  } catch (error) {
    showWorkbenchError(error, "环境体检失败");
    return null;
  } finally {
    environmentLoading.value = false;
  }
}

async function loadArtifacts() {
  if (!window.workbenchApi || !project.currentProject.value) {
    artifacts.value = [];
    artifactsLoading.value = false;
    return;
  }
  artifactsLoading.value = true;
  try {
    artifacts.value = unwrapResult(await window.workbenchApi.listArtifacts(toPlainIpcData(project.currentProject.value))).map(normalizeWorkbenchArtifact);
  } catch (error) {
    showWorkbenchError(error, "读取产物失败");
  } finally {
    artifactsLoading.value = false;
  }
}

async function verifyArtifact(filePath: string) {
  if (!window.workbenchApi || !project.currentProject.value) return;
  try {
    unwrapResult(await window.workbenchApi.verifyArtifact(toPlainIpcData({ project: project.currentProject.value, path: filePath })));
    ElMessage.success("产物已重新验证");
    await loadArtifacts();
  } catch (error) {
    showWorkbenchError(error, "产物验证失败");
  }
}

async function revealArtifact(filePath: string) {
  if (!window.workbenchApi || !project.currentProject.value) return ElMessage.warning("请在 Electron 窗口打开产物目录");
  try {
    unwrapResult(await window.workbenchApi.revealArtifact(toPlainIpcData({ project: project.currentProject.value, path: filePath })));
  } catch (error) {
    showWorkbenchError(error, "打开产物目录失败");
  }
}

async function removeArtifact(filePath: string, currentProject: projectProfile) {
  unwrapResult(await window.workbenchApi!.deleteArtifact(toPlainIpcData({ project: currentProject, path: filePath })));
}

async function deleteArtifact(filePath: string) {
  const currentProject = project.currentProject.value;
  if (!window.workbenchApi || !currentProject) return ElMessage.warning("请在 Electron 窗口删除产物");
  try {
    const item = artifacts.value.find((artifact) => artifact.path === filePath);
    const isFeed = item?.role === "update-feed";
    await ElMessageBox.confirm(
      isFeed
        ? "将删除平台目录中的更新镜像和 latest.yml。安装包本身不会被删除，下次打包会重新同步镜像。"
        : "删除后无法恢复。若这是一次独立打包目录，会连同该次的 latest.yml 等附属文件一起删除。",
      isFeed ? "删除更新镜像" : "删除产物",
      {
        type: "warning",
        confirmButtonText: "删除",
        cancelButtonText: "取消",
      },
    );
  } catch {
    return;
  }
  deletingArtifactPath.value = filePath;
  try {
    await removeArtifact(filePath, currentProject);
    ElMessage.success("产物已删除");
    await loadArtifacts();
  } catch (error) {
    showWorkbenchError(error, "删除产物失败");
  } finally {
    deletingArtifactPath.value = "";
  }
}

async function deleteArtifacts(role?: artifactRole) {
  const currentProject = project.currentProject.value;
  if (!window.workbenchApi || !currentProject) return ElMessage.warning("请在 Electron 窗口删除产物");
  const items = role ? artifacts.value.filter((item) => item.role === role) : artifacts.value;
  if (!items.length) return ElMessage.warning("没有可删除的产物");
  const isFeed = role === "update-feed";
  const isInstaller = role === "installer";
  try {
    await ElMessageBox.confirm(
      isFeed
        ? "将删除平台目录中的全部更新镜像和 latest.yml。安装包本身不会被删除，下次打包会重新同步镜像。"
        : isInstaller
          ? "将删除当前项目的全部安装包。独立打包目录会整目录移除。本地更新镜像不会删除。"
          : "将删除当前项目的全部安装包和更新镜像，删除后无法恢复。",
      isFeed ? "一键删除更新镜像" : isInstaller ? "一键删除安装包" : "一键删除产物",
      {
        type: "warning",
        confirmButtonText: "删除",
        cancelButtonText: "取消",
      },
    );
  } catch {
    return;
  }
  clearingArtifacts.value = true;
  clearingArtifactRole.value = role || "";
  try {
    const deleteArtifactsApi = getWorkbenchMethod("deleteArtifacts");
    let removed = 0;
    if (deleteArtifactsApi) {
      removed = unwrapResult(await deleteArtifactsApi(toPlainIpcData({ project: currentProject, role }))).items || 0;
    } else {
      for (const item of items) {
        try {
          await removeArtifact(item.path, currentProject);
          removed += 1;
        } catch (error) {
          if (error instanceof Error && /不存在/.test(error.message)) continue;
          throw error;
        }
      }
    }
    ElMessage.success(removed ? `已删除 ${removed} 个产物` : "没有可删除的产物");
    await loadArtifacts();
  } catch (error) {
    showWorkbenchError(error, "删除产物失败");
  } finally {
    clearingArtifacts.value = false;
    clearingArtifactRole.value = "";
  }
}

async function exportDiagnostics() {
  if (!window.workbenchApi) return;
  try {
    unwrapResult(await window.workbenchApi.exportDiagnostics(toPlainIpcData({
      project: project.currentProject.value,
      diagnostics: build.diagnostics.value,
      environment: environmentReport.value,
      configSummary: project.formData.value,
    })));
    ElMessage.success("故障报告已导出");
  } catch (error) {
    showWorkbenchError(error);
  }
}

async function previewCi() {
  if (!project.currentProject.value || !window.workbenchApi) return;
  ciLoading.value = true;
  try { ciFiles.value = unwrapResult(await window.workbenchApi.previewCi(toPlainIpcData({ project: project.currentProject.value, profile: workbenchProfile.value }))); }
  finally { ciLoading.value = false; }
}

async function writeCi() {
  if (!project.currentProject.value || !window.workbenchApi || ciFiles.value.length === 0) return;
  await ElMessageBox.confirm(`将向项目写入 ${ciFiles.value.length} 个 CI 文件，已有文件不会覆盖。`, "写入 CI 配置", { type: "warning" });
  try {
    unwrapResult(await window.workbenchApi.writeCi(toPlainIpcData({
      project: project.currentProject.value,
      profile: workbenchProfile.value,
      outputDirectory: project.currentProject.value.root,
      files: ciFiles.value,
      overwritePaths: [],
    })));
    ElMessage.success("CI 配置已写入项目");
  } catch (error) { showWorkbenchError(error, "写入 CI 配置失败"); }
}

async function selectSection(section: string) {
  if (section === "history") historyLoading.value = true;
  if (section === "environment") environmentLoading.value = true;
  if (section === "artifacts" || section === "build") artifactsLoading.value = true;
  activeSection.value = section as sectionType;
  try {
    if (section === "diagnostics" && !build.diagnostics.value) await build.runDiagnostics();
    if (section === "history") await loadHistory();
    if (section === "environment") await runEnvironmentHealth({ silent: true });
    if (section === "build" || section === "artifacts") await loadArtifacts();
    if (section === "quality") await Promise.all([loadArtifacts(), loadHistory()]);
  } catch {
    if (section === "history") historyLoading.value = false;
    if (section === "environment") environmentLoading.value = false;
    if (section === "artifacts" || section === "build") artifactsLoading.value = false;
  }
}

async function openProjectOutput() {
  if (!project.currentProject.value) return ElMessage.warning("请先选择项目");
  if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口打开产物目录");
  try { unwrapResult(await window.workbenchApi.openProjectOutput(toPlainIpcData(project.currentProject.value))); }
  catch (error) { showWorkbenchError(error, "打开产物目录失败"); }
}

async function copyTerminalLogs() {
  const logs = terminalView.value.logs;
  if (logs.length === 0) return;
  if (window.nsisApi) await window.nsisApi.copyText(logs.join("\n"));
  else await navigator.clipboard.writeText(logs.join("\n"));
  ElMessage.success("日志已复制");
}

function clearTerminalLogs() {
  const kind = resolveTerminalKind(terminalInput.value);
  if (kind === "playbook") {
    terminalPlaybook.value.logs.value = [];
    build.buildLogs.value = [];
  } else if (kind === "build") build.buildLogs.value = [];
  else commands.clearCommandLogs();
  lastTaskKind.value = "";
}

async function cancelTerminalTask() {
  const kind = resolveTerminalKind(terminalInput.value);
  if (kind === "playbook") terminalPlaybook.value.requestCancel();
  if (kind === "playbook" || kind === "build") await build.cancelBuild();
  if (window.workbenchApi) unwrapResult(await window.workbenchApi.cancelActivity());
}

async function retryTerminalTask() {
  const kind = resolveTerminalKind(terminalInput.value);
  if (kind === "playbook") {
    // 流水线失败时从头重试，避免误调用命令中心的重试状态。
    await terminalPlaybook.value.runFrom(0);
  } else if (kind === "build") await build.retryBuild();
  else await commands.retryElectronCommand();
}

async function retryHistoryRecord(record: buildRecord) {
  activeSection.value = "build";
  await build.retryBuild(record);
}

async function repairEnvironment(repair: string) {
  if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口中修复");
  environmentRepairing.value = repair;
  try {
    const action = unwrapResult(await window.workbenchApi.repairEnvironment({ repair }));
    if (action.commandId) {
      await commands.runElectronCommandById(action.commandId);
      await runEnvironmentHealth();
      return;
    }
    ElMessage.success(action.label || "已打开修复入口");
    await runEnvironmentHealth();
  } catch (error) {
    showWorkbenchError(error, "环境修复失败");
  } finally {
    environmentRepairing.value = "";
  }
}

function minimizeWindow() { window.versions?.minimize(true); }
function toggleWindowSize() { window.versions?.windowStatus(); }
function closeWindow() { window.versions?.closeWin(); }
// 处理命令面板操作，内置模式期间保持自动选中的项目。
async function handlePalette(item: paletteItem) {
  if (item.id.startsWith("section:")) {
    await selectSection(item.id.slice(8));
    return;
  }
  if (item.id === "action:theme") {
    toggleTheme();
    return;
  }
  if (item.id === "action:scan") {
    await project.scanProjects();
    return;
  }
  if (item.id.startsWith("command:")) {
    await commands.runElectronCommandById(item.id.slice(8));
    return;
  }
  if (item.id.startsWith("project:") && !standaloneMode.value && !project.switchingStandaloneMode.value) project.currentProjectId.value = item.id.slice(8);
}

function onPaletteHotkey(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    paletteRef.value?.open();
  }
}

// 普通模式继续支持拖入项目，内置模式固定使用当前仓库。
async function onDrop(event: DragEvent) {
  event.preventDefault();
  if (standaloneMode.value || project.switchingStandaloneMode.value) return;
  const file = event.dataTransfer?.files?.[0];
  if (!file) return;
  const dropped = window.workbenchApi?.resolveDroppedPath?.(file) || "";
  if (!dropped) return ElMessage.warning("无法读取拖入的路径，请使用添加项目");
  await project.addProjectByPath(dropped);
}

async function exportBrand() {
  if (!window.workbenchApi || !project.currentProject.value) return;
  try {
    const saved = unwrapResult(await window.workbenchApi.exportBrandPack(toPlainIpcData({
      project: project.currentProject.value,
      config: project.formData.value,
    })));
    if (saved) ElMessage.success("品牌包已导出");
  } catch (error) {
    showWorkbenchError(error, "导出品牌包失败");
  }
}

async function importBrand() {
  if (!window.workbenchApi || !project.currentProject.value) return;
  try {
    const config = unwrapResult(await window.workbenchApi.importBrandPack(toPlainIpcData({ project: project.currentProject.value })));
    if (!config) return;
    project.formData.value = { ...project.formData.value, ...config };
    ElMessage.success("品牌包已导入");
  } catch (error) {
    showWorkbenchError(error, "导入品牌包失败");
  }
}

async function rehearseUpdate(platform: platformType) {
  if (!window.workbenchApi || !project.currentProject.value) return ElMessage.warning("请先选择项目");
  try {
    const result = unwrapResult(await window.workbenchApi.rehearseUpdate(toPlainIpcData({
      project: project.currentProject.value,
      platform,
    })));
    ElMessage.success(`本地更新演练通过：${result.version || "已下载"} ${result.checks.length} 个文件`);
    build.buildLogs.value = [
      `演练地址 ${result.baseUrl}`,
      ...result.checks.map((item) => `${item.ok ? "通过" : "失败"} ${item.name} ${item.size} 字节`),
    ];
  } catch (error) {
    showWorkbenchError(error, "更新演练失败");
  }
}

async function copyDigest(value: string) {
  if (window.nsisApi) await window.nsisApi.copyText(value);
  else await navigator.clipboard.writeText(value);
  ElMessage.success("摘要已复制");
}

watch(ciEnabled, (enabled) => { if (!enabled) ciFiles.value = []; });
// 切换后只能从头运行新的打包流程，历史任务仍可在构建历史查看。
watch(standaloneMode, () => {
  playbook.reset();
  playbookWin7.reset();
  build.resetBuildStatus();
});
watch(
  [
    () => playbook.running.value,
    () => playbookWin7.running.value,
    () => build.building.value,
    () => commands.commandStatus.value,
  ],
  () => {
    if (playbookWin7.running.value) lastTaskKind.value = "playbook-win7";
    else if (playbook.running.value) lastTaskKind.value = "playbook";
    else if (build.building.value) lastTaskKind.value = "build";
    else if (commands.commandStatus.value === "running") lastTaskKind.value = "command";
  },
);
watch(() => project.currentProject.value?.id, async () => {
  await commands.loadElectronCommands();
});

onMounted(async () => {
  loadTheme();
  build.registerBuildEvents();
  commands.registerCommandEvents();
  window.addEventListener("keydown", onPaletteHotkey);
  window.addEventListener("dragover", (event) => event.preventDefault());
  window.addEventListener("drop", onDrop);
  removeNetworkListener = window.workbenchApi?.onNetworkChanged((report) => {
    // 网络监控会定时复检，此处仅刷新状态，避免直连结果反复弹出顶部提示。
    networkReport.value = report;
  }) || null;
  removeTaskListener = window.workbenchApi?.onTaskEvent(() => { void loadTasks(); }) || null;
  window.addEventListener("online", checkNetwork);
  window.addEventListener("offline", checkNetwork);
  await project.loadTemplate("demo1", false);
  await Promise.all([project.scanProjects(), checkNetwork(), loadTasks()]);
  guideRef.value?.maybeOpen();
});
onUnmounted(() => {
  removeNetworkListener?.();
  removeTaskListener?.();
  window.removeEventListener("online", checkNetwork);
  window.removeEventListener("offline", checkNetwork);
  window.removeEventListener("keydown", onPaletteHotkey);
  window.removeEventListener("drop", onDrop);
});
</script>

<template>
  <div class="app-shell">

    <command-palette ref="paletteRef" :items="paletteItems" @select="handlePalette" />
    <first-run-guide ref="guideRef" />
    <installer-confirm-dialog ref="installerConfirmRef" />
    <electron-workbench-header
      :project-name="project.currentProjectName.value"
      :electron-available="build.electronAvailable.value"
      :task-label="headerTask.label"
      :task-status="headerTask.status"
      :theme="theme"
      :queue-count="activity.queue.value.length"
      @minimize="minimizeWindow"
      @maximize="toggleWindowSize"
      @close="closeWindow"
      @palette="paletteRef?.open()"
      @toggle-theme="toggleTheme"
    />

    <main class="electron-workbench-layout">
      <electron-command-sidebar
        :projects="project.projects.value"
        :project-id="project.currentProject.value?.id || project.currentProjectId.value"
        :active-section="activeSection"
        :scanning="project.scanning.value"
        :standalone-mode="standaloneMode"
        :standalone-mode-available="standaloneModeAvailable"
        :switching-standalone-mode="project.switchingStandaloneMode.value"
        :mode-switch-disabled="modeSwitchDisabled"
        :platform="project.targetPlatform.value"
        :host-summary="hostSummary"
        :host-supported="project.targetPlatform.value === hostRuntime.targetPlatform"
        :recent-labels="recentLabels"
        @update:project-id="project.currentProjectId.value = $event"
        @update:standalone-mode="changeStandaloneMode"
        @update:platform="changeTargetPlatform"
        @select-section="selectSection"
        @scan="project.scanProjects"
        @add="project.addProject"
        @remove="project.removeProject"
      />

      <section class="electron-workbench-main">
        <div class="workbench-alerts">
          <el-alert v-if="!build.electronAvailable.value" title="当前为浏览器布局预览，真实命令、项目选择和构建操作仅在 Electron 窗口可用" type="warning" :closable="false" show-icon />
          <el-alert v-if="project.differences.value.length" class="difference-alert" type="info" :closable="true" @close="project.differences.value = []">
            <template #title>重新识别发现 {{ project.differences.value.length }} 项变化，已保留当前 NSIS 产品信息和背景图</template>
          </el-alert>
          <el-alert
            v-if="recoveredTasks.length"
            class="difference-alert recovered-task-alert"
            type="warning"
            :closable="false"
            show-icon
          >
            <template #title>发现 {{ recoveredTasks.length }} 个上次未完成的任务，已标记为中断。可以一键删除对应日志，或一键已读。</template>
            <el-button v-if="recoveredTasks.some((task) => task.status === 'interrupted')" size="small" type="primary" :loading="acknowledgingTasks" @click="acknowledgeInterruptedTasks">一键已读</el-button>
            <el-button v-if="recoveredTasks.some((task) => task.status !== 'running')" size="small" type="danger" plain :loading="clearingRecoveredTasks" @click="deleteRecoveredTaskLogs">一键删除</el-button>
            <el-button size="small" @click="selectSection('settings')">去查看</el-button>
          </el-alert>
        </div>

        <div class="electron-workbench-body">
          <div class="electron-primary-area" v-loading="project.scanning.value || project.configLoading.value" element-loading-text="正在加载项目配置…">
            <playbook-panel
              v-if="isPlaybookSection(activeSection)"
              :channel="activeSection === 'playbook-win7' ? 'win7' : 'current'"
              :steps="pagePlaybook.steps.value"
              :running="pagePlaybook.running.value || pagePlaybook.checkingWorkspace.value"
              :project-ready="projectConfigReady"
              :standalone-mode="standaloneMode"
              :project-name="project.currentProjectName.value"
              :progress-stage="build.progressStage.value"
              :progress-percent="build.progressPercent.value"
              :windows-arch="win7Arch"
              :target-platform="project.targetPlatform.value"
              @pack="pagePlaybook.runFrom(0)"
              @retry="pagePlaybook.runFrom($event)"
              @update:windows-arch="win7Arch = $event"
            />
            <electron-command-center
              v-else-if="['commands', 'development'].includes(activeSection)"
              :project="project.currentProject.value"
              :commands="commands.electronCommands.value"
              :active-section="activeSection"
              :running-command-id="commands.commandId.value"
              :command-status="commands.commandStatus.value"
              :process-command-id="commands.processCommandId.value"
              :process-status="commands.processStatus.value"
              :network-report="networkReport"
              :network-checking="networkChecking"
              :electron-version="electronVersion"
              :target-platform="project.targetPlatform.value"
              :host-summary="hostSummary"
              :loading="commands.commandsLoading.value || project.scanning.value"
              @run="commands.runElectronCommand"
              @check-network="checkNetwork"
              @scan="project.scanProjects"
            />
            <electron-build-workspace
              v-else-if="activeSection === 'build'"
              :config="project.formData.value"
              :project="project.currentProject.value"
              :standalone-mode="standaloneMode"
              :target-platform="project.targetPlatform.value"
              :preview-images="project.previewImages.value"
              :preview-version="project.previewVersion.value"
              :preview-loading="project.previewLoading.value"
              :config-saving="project.configSaving.value"
              :stage="build.progressStage.value"
              :percent="build.progressPercent.value"
              :building="build.building.value"
              :failed="build.buildFailed.value"
              :available="build.electronAvailable.value && projectConfigReady && Boolean(project.currentProject.value)"
              :unavailable-reason="build.buildUnavailableReason.value"
              :network-report="networkReport"
              :network-checking="networkChecking"
              :default-icons="project.defaultIconPaths.value"
              :steps="build.buildSteps.value"
              :local-versions="localArtifactVersions"
              :local-versions-loading="artifactsLoading"
              @update:config="project.formData.value = $event"
              @template-change="project.loadTemplate"
              @choose-background="project.chooseBackground"
              @reset-background="project.resetBackground"
              @choose-icon="project.chooseIcon"
              @reset-icon="project.resetIcon"
              @choose-certificate="project.chooseCertificate"
              @reset-certificate="project.resetCertificate"
              @save-config="project.saveProjectConfig"
              @build="build.runBuild"
              @retry="build.retryBuild"
              @cancel="build.cancelBuild"
              @check-network="checkNetwork"
            />
            <build-history-panel v-else-if="activeSection === 'history'" :records="historyRecords" :loading="historyLoading" :deleting-id="deletingHistoryId" :clearing="clearingHistory" :empty-description="project.currentProject.value ? '暂无构建记录' : '请先选择项目'" @refresh="loadHistory" @retry="retryHistoryRecord" @delete="deleteHistoryRecord" @clear="clearHistoryRecords" />
            <build-diagnostics-panel v-else-if="activeSection === 'diagnostics'" :report="build.diagnostics.value" :loading="build.diagnosing.value" @run="build.runDiagnostics" />
            <environment-health-panel v-else-if="activeSection === 'environment'" :report="environmentReport" :loading="environmentLoading" :repairing="environmentRepairing" :empty-description="project.currentProject.value ? '尚未执行环境体检' : '请先选择项目'" @run="runEnvironmentHealth()" @export="exportDiagnostics" @repair="repairEnvironment" />
            <artifact-center-panel
              v-else-if="activeSection === 'artifacts'"
              :artifacts="artifacts"
              :loading="artifactsLoading"
              :deleting-path="deletingArtifactPath"
              :clearing="clearingArtifacts"
              :clearing-role="clearingArtifactRole"
              :empty-description="project.currentProject.value ? '当前项目还没有安装包产物' : '请先选择项目'"
              @refresh="loadArtifacts"
              @open="revealArtifact"
              @copy="copyDigest"
              @verify="verifyArtifact"
              @delete="deleteArtifact"
              @clear="deleteArtifacts"
              @rehearse="rehearseUpdate"
            />
            <electron-quality-center
              v-else-if="activeSection === 'quality'"
              :project="project.currentProject.value"
              :projects="project.projects.value"
              :profile="workbenchProfile"
              :project-ready="projectConfigReady"
              :artifacts="artifacts"
              :history="historyRecords"
              :deleting-history-id="deletingHistoryId"
              :clearing-history="clearingHistory"
              @delete-history="deleteHistoryRecord"
              @clear-history="clearHistoryRecords"
            />
            <author-donation-panel v-else-if="activeSection === 'donation'" />
            <electron-settings-panel
              v-else
              :project="project.currentProject.value"
              :ci-enabled="ciEnabled"
              :ci-files="ciFiles"
              :ci-loading="ciLoading"
              :presets="presets"
              :recovered-tasks="recoveredTasks"
              :acknowledging-tasks="acknowledgingTasks"
              :cleaning-logs="cleaningLogs"
              :deleting-task-id="deletingTaskId"
              :clearing-recovered-tasks="clearingRecoveredTasks"
              @update:ci-enabled="ciEnabled = $event"
              @preview="previewCi"
              @write="writeCi"
              @save-preset="savePreset"
              @apply-preset="applyPreset"
              @cleanup-logs="cleanupLogs"
              @delete-task="deleteTaskLog"
              @delete-recovered-tasks="deleteRecoveredTaskLogs"
              @acknowledge-tasks="acknowledgeInterruptedTasks"
              @export-brand="exportBrand"
              @import-brand="importBrand"
            />
          </div>

          <electron-command-panel
            v-if="showCommandPanel"
            :project="project.currentProject.value"
            :network-report="networkReport"
            :network-checking="networkChecking"
            :command-id="commands.commandId.value"
            :command-status="commands.commandStatus.value"
            :command-percent="commands.commandPercent.value"
            :process-command-id="commands.processCommandId.value"
            :process-status="commands.processStatus.value"
            :process-ready-url="commands.processReadyUrl.value"
            @run="commands.runElectronCommandById"
            @check-network="checkNetwork"
            @open-output="openProjectOutput"
            @open-url="commands.openProcessUrl"
            @stop-process="commands.stopProcess"
          />
        </div>

        <electron-terminal-panel
          :title="terminalView.title"
          :logs="terminalView.logs"
          :status="terminalView.status"
          :task-id="terminalView.taskId"
          :failed="terminalView.failed"
          :cancellable="terminalView.cancellable"
          :empty-text="terminalView.emptyText"
          :project="project.currentProject.value"
          @copy="copyTerminalLogs"
          @clear="clearTerminalLogs"
          @cancel="cancelTerminalTask"
          @retry="retryTerminalTask"
        />
      </section>
    </main>
  </div>
</template>
