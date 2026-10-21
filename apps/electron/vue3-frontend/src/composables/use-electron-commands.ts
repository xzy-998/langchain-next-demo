import { showWorkbenchError } from "../utils/error-feedback";
import { computed, onUnmounted, ref, type Ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { applyCommandEvent, createCommandViewState } from "../utils/electron-command-state";
import { ELECTRON_NODE_REQUIREMENT, formatElectronNodeHint } from "../utils/node-requirement";
import { resolveCommandProgress } from "../utils/task-progress";
import { getProjectDisplayName } from "../utils/project-selection";
import { toPlainIpcData } from "../utils/ipc-data";
import { detectHostTargetPlatform, toRuntimePlatform } from "../utils/target-platform";
import { useWorkbenchActivity } from "./use-workbench-activity";

function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

// 为浏览器预览列出同样的工作台命令，实际执行仍由 Electron 接口负责。
function createPreviewCommands(): electronCommandDefinition[] {
  const currentPlatform = window.versions?.platform || toRuntimePlatform(detectHostTargetPlatform());
  const definitions: Array<Omit<electronCommandDefinition, "disabledReason">> = [
    { id: "start", label: "启动业务应用", group: "development", scope: "project", cwdLabel: "当前项目", script: "start", projectArgument: true, persistent: true },
    { id: "start:latest", label: "构建并启动最新页面", group: "development", scope: "project", cwdLabel: "当前项目", script: "start:latest", projectArgument: true, persistent: true },
    { id: "dev", label: "启动开发服务", group: "development", scope: "project", cwdLabel: "当前项目", script: "dev", projectArgument: true, persistent: true },
    { id: "project:build", label: "构建业务页面", group: "development", scope: "project", cwdLabel: "当前项目", script: "build", projectBuild: true },
    { id: "electron", label: "连接前端地址启动 Electron", group: "development", scope: "workbench", cwdLabel: "apps/electron", script: "electron", rendererUrlRequired: true },
    { id: "project:nsis", label: "生成业务安装包", group: "package", scope: "project", cwdLabel: "当前项目", script: "nsis", workbenchAction: "nsis-installer", confirmRequired: true, platforms: ["win32"] },
    { id: "ui", label: "启动可视化工作台", group: "development", scope: "workbench", cwdLabel: "apps/electron", script: "ui" },
    { id: "web", label: "浏览器预览工作台", group: "development", scope: "workbench", cwdLabel: "apps/electron", script: "web", persistent: true },
    { id: "ui:setup", label: "安装依赖并启动工作台", group: "prepare", scope: "workbench", cwdLabel: "apps/electron", script: "ui:setup", confirmRequired: true, networkTarget: "npm" },
    { id: "setup", label: "安装工作区依赖", group: "prepare", scope: "workbench", cwdLabel: "apps/electron", script: "setup", confirmRequired: true, networkTarget: "npm" },
    { id: "ensure:win-icon", label: "生成 Windows 图标", group: "prepare", scope: "workbench", cwdLabel: "apps/electron", script: "ensure:win-icon", platforms: ["win32"] },
    { id: "build:prepare", label: "准备完整构建", group: "prepare", scope: "workbench", cwdLabel: "apps/electron", script: "build:prepare", confirmRequired: true, networkTarget: "npm" },
    { id: "build", label: "打包可视化工作台", group: "package", scope: "workbench", cwdLabel: "apps/electron", script: "build", confirmRequired: true },
    { id: "build:win", label: "打包可视化工作台（Windows）", group: "package", scope: "workbench", cwdLabel: "apps/electron", script: "build:win", confirmRequired: true, platforms: ["win32"] },
    { id: "build:mac", label: "打包可视化工作台（macOS）", group: "package", scope: "workbench", cwdLabel: "apps/electron", script: "build:mac", confirmRequired: true, platforms: ["darwin"] },
    { id: "build:linux", label: "打包可视化工作台（Linux）", group: "package", scope: "workbench", cwdLabel: "apps/electron", script: "build:linux", confirmRequired: true, platforms: ["linux"] },
  ];
  return definitions.map((command) => ({
    ...command,
    disabledReason: command.platforms && !command.platforms.includes(currentPlatform)
      ? "当前操作系统不支持此命令"
      : command.id === "build:win" && currentPlatform === "win32"
        ? "Windows 请使用「打包可视化工作台」，输出目录已统一"
        : "",
    nodeRequirement: ELECTRON_NODE_REQUIREMENT,
    nodeHint: formatElectronNodeHint(),
  }));
}

// 管理工作台命令执行、手动前端地址输入和已有开发进程状态。
export function useElectronCommands(options: {
  currentProject: Ref<projectProfile | null>;
  onWorkbenchAction?: (command: electronCommandDefinition) => Promise<void> | void;
  onSuccess?: (command: electronCommandDefinition) => void;
}) {
  const { begin, end, schedule } = useWorkbenchActivity();
  const electronCommands = ref<electronCommandDefinition[]>([]);
  const commandsLoading = ref(false);
  const commandViewState = ref(createCommandViewState());
  const commandPercent = ref(0);
  const processCommandId = ref("");
  const processStatus = ref<electronCommandProcessState["status"]>("idle");
  const processReadyUrl = ref("");
  const lastRendererUrl = ref("");
  let removeCommandListener: (() => void) | null = null;

  const commandId = computed(() => commandViewState.value.commandId);
  const lastCommandId = computed(() => commandViewState.value.lastCommandId);
  const commandStatus = computed(() => commandViewState.value.status);
  const commandLogs = computed(() => commandViewState.value.logs);

  function applyProcessSnapshot(event: { commandId?: string; status?: electronCommandProcessState["status"]; readyUrl?: string; process?: electronCommandProcessState; type?: string }) {
    const process = event.process;
    const definition = electronCommands.value.find((item) => item.id === (process?.commandId || event.commandId));
    const isProcess = Boolean(process) || Boolean(definition?.persistent);
    if (process) {
      processCommandId.value = process.commandId || processCommandId.value;
      processStatus.value = process.status || processStatus.value;
      if (process.readyUrl) processReadyUrl.value = process.readyUrl;
    }
    if (event.readyUrl) processReadyUrl.value = event.readyUrl;
    if (isProcess && event.status && !process) {
      processCommandId.value = event.commandId || processCommandId.value;
      processStatus.value = event.status;
    }
  }

  async function loadElectronCommands() {
    if (!options.currentProject.value) {
      electronCommands.value = [];
      return;
    }
    if (!window.workbenchApi) {
      electronCommands.value = createPreviewCommands();
      return;
    }
    commandsLoading.value = true;
    try {
      electronCommands.value = unwrapResult(await window.workbenchApi.listElectronCommands(toPlainIpcData(options.currentProject.value)));
    } catch (error) {
      electronCommands.value = [];
      showWorkbenchError(error, "读取 Electron 命令失败");
    } finally {
      commandsLoading.value = false;
    }
  }

  // 按命令需要收集完整前端地址，再调用白名单接口；取消输入时不启动任务。
  async function runElectronCommand(command: electronCommandDefinition) {
    if (!options.currentProject.value) {
      ElMessage.warning("请先选择项目");
      return;
    }
    if (!window.workbenchApi) return ElMessage.warning("浏览器仅用于预览布局，请在 Electron 窗口执行命令");
    if (command.disabledReason) return ElMessage.warning(command.disabledReason);
    if (command.workbenchAction) {
      await options.onWorkbenchAction?.(command);
      return;
    }
    if (!command.persistent && !schedule(command.label, () => runElectronCommand(command))) return;
    if (command.persistent && processStatus.value === "running") return ElMessage.warning("已有开发进程在运行，请先停止");

    let rendererUrl = "";
    if (command.rendererUrlRequired) {
      try {
        const result = await ElMessageBox.prompt("请输入已启动前端的完整地址，包含协议和实际端口。", "连接前端地址启动 Electron", {
          inputValue: lastRendererUrl.value,
          inputPlaceholder: "http://localhost:5174/",
          inputType: "url",
          confirmButtonText: "启动 Electron",
          cancelButtonText: "取消",
          // 在输入框旁提示缺失或不支持的地址，保留用户输入供修改。
          inputValidator: (value: string) => {
            try {
              const url = new URL(value.trim());
              return url.protocol === "http:" || url.protocol === "https:" || "请输入完整的 HTTP(S) 前端地址";
            } catch {
              return "请输入完整的 HTTP(S) 前端地址，例如 http://localhost:5174/";
            }
          },
        });
        rendererUrl = new URL(result.value.trim()).href;
        lastRendererUrl.value = rendererUrl;
      } catch {
        return;
      }
    }

    let confirmed = false;
    if (command.confirmRequired) {
      const cwd = command.cwdLabel || (command.scope === "project" ? getProjectDisplayName(options.currentProject.value) : "apps/electron");
      const detail = [
        `项目：${getProjectDisplayName(options.currentProject.value)}`,
        `命令：${command.projectBuild ? (options.currentProject.value.commands.build || "build") : `npm run ${command.script}`}`,
        `目录：${command.scope === "project" ? options.currentProject.value.root : cwd}`,
        command.nodeHint ? `环境：${command.nodeHint}` : "",
      ].filter(Boolean).join("\n");
      try {
        await ElMessageBox.confirm(detail, `确认执行：${command.label}`, {
          type: "info",
          confirmButtonText: "确认执行",
          cancelButtonText: "取消",
        });
        confirmed = true;
      } catch {
        return;
      }
    }

    commandPercent.value = 8;
    if (!command.persistent) {
      begin("command");
      commandViewState.value = applyCommandEvent(commandViewState.value, { type: "status", commandId: command.id, status: "running", logs: [] });
    } else {
      processCommandId.value = command.id;
      processStatus.value = "running";
      processReadyUrl.value = "";
      commandViewState.value = { ...commandViewState.value, logs: [] };
    }
    try {
      const result = unwrapResult(await window.workbenchApi.startElectronCommand(toPlainIpcData({
        commandId: command.id,
        project: options.currentProject.value,
        confirmed,
        ...(command.rendererUrlRequired ? { rendererUrl } : {}),
      })));
      applyProcessSnapshot(result);
      commandViewState.value = applyCommandEvent(commandViewState.value, { type: "status", ...result });
      if (result.status === "success") {
        commandPercent.value = 100;
        ElMessage.success(`${command.label}执行完成`);
        options.onSuccess?.(command);
      }
      if (result.status === "cancelled") ElMessage.info(`${command.label}已取消`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Electron 命令执行失败";
      commandViewState.value = applyCommandEvent(commandViewState.value, {
        type: "status",
        commandId: command.id,
        status: "failed",
        logs: [...commandViewState.value.logs, message],
      });
      if (command.persistent) processStatus.value = "failed";
      showWorkbenchError(message);
    } finally {
      if (!command.persistent) end("command");
    }
  }

  async function runElectronCommandById(id: string) {
    const command = electronCommands.value.find((item) => item.id === id);
    if (!command) return ElMessage.warning("当前项目没有此 Electron 命令");
    await runElectronCommand(command);
  }

  async function cancelElectronCommand() {
    if (!window.workbenchApi) return;
    try {
      const cancelled = unwrapResult(await window.workbenchApi.cancelActivity());
      if (!cancelled) ElMessage.warning("当前没有可取消的任务");
    } catch (error) {
      showWorkbenchError(error, "取消命令失败");
    }
  }

  async function stopProcess() {
    if (!window.workbenchApi) return;
    try {
      const stopped = unwrapResult(await window.workbenchApi.stopProcess());
      if (!stopped) ElMessage.warning("当前没有运行中的开发进程");
    } catch (error) {
      showWorkbenchError(error, "停止开发进程失败");
    }
  }

  async function openProcessUrl() {
    if (!processReadyUrl.value) return;
    if (!window.workbenchApi) {
      window.open(processReadyUrl.value, "_blank");
      return;
    }
    try {
      unwrapResult(await window.workbenchApi.openExternal({ url: processReadyUrl.value }));
    } catch (error) {
      showWorkbenchError(error, "打开开发地址失败");
    }
  }

  async function retryElectronCommand() {
    if (!lastCommandId.value) return;
    await runElectronCommandById(lastCommandId.value);
  }

  function registerCommandEvents() {
    removeCommandListener = window.workbenchApi?.onCommandEvent((event) => {
      applyProcessSnapshot(event);
      const definition = electronCommands.value.find((item) => item.id === event.commandId);
      const isProcess = Boolean(definition?.persistent) || event.process?.commandId === event.commandId;
      if (isProcess && event.type === "status" && commandViewState.value.status === "running" && commandViewState.value.commandId !== event.commandId) {
        commandViewState.value = applyCommandEvent(commandViewState.value, { ...event, commandId: commandViewState.value.commandId, status: commandViewState.value.status });
      } else {
        commandViewState.value = applyCommandEvent(commandViewState.value, event);
      }
      if (event.type === "log" && event.message) commandPercent.value = resolveCommandProgress(commandPercent.value, event.message);
      if (event.type === "status" && event.status === "success" && !isProcess) commandPercent.value = 100;
      if (event.type === "status" && event.status === "running" && commandPercent.value < 8) commandPercent.value = 8;
    }) || null;
  }

  onUnmounted(() => removeCommandListener?.());

  return {
    cancelElectronCommand,
    commandId,
    commandLogs,
    commandPercent,
    commandStatus,
    commandsLoading,
    electronCommands,
    lastCommandId,
    loadElectronCommands,
    clearCommandLogs: () => { commandViewState.value = { ...commandViewState.value, logs: [] }; },
    openProcessUrl,
    processCommandId,
    processReadyUrl,
    processStatus,
    registerCommandEvents,
    retryElectronCommand,
    runElectronCommand,
    runElectronCommandById,
    stopProcess,
  };
}
