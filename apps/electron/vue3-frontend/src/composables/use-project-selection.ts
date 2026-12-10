import { showWorkbenchError } from "../utils/error-feedback";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { createProjectDefaults, mergeProjectDetection, type projectDifference } from "../utils/project-config-merge";
import { excludeHiddenWorkspaceProjects, getProjectDisplayName, hideWorkspaceRoot, normalizeWorkspaceScanResult, readHiddenWorkspaceRoots, selectPreferredProjectId, unhideWorkspaceRoot, writeHiddenWorkspaceRoots } from "../utils/project-selection";
import { toPlainIpcData } from "../utils/ipc-data";
import { detectHostTargetPlatform } from "../utils/target-platform";

// 生成未连接 Electron 时可展示的模板配置和目标平台默认值。
export function createPreviewDefaults(template: templateType, platform: platformType = detectHostTargetPlatform()): nsisConfig {
  return {
    template,
    buildMode: "7z",
    productName: "exe-demo",
    notificationTitle: "通知",
    productPathname: template === "demo1" ? "exe-demo_PC" : "NIM_PC",
    installAppendPath: template === "demo1" ? "exe-demo" : "NIM",
    defaultSetupPath: "",
    licenseAgreementText: "《软件许可与服务条款》",
    licenseContent: "",
    exeName: "",
    version: "1.0.0",
    headerColor: "",
    publisher: "demo",
    legal: "demo Copyright (c) 2026",
    outputName: "exe-demo.exe",
    sourceDir: "",
    skinDir: "",
    licenseFile: "",
    installIcon: "",
    uninstallIcon: "",
    appIcon: "",
    welcomeBackground: "",
    directoryBackground: "",
    finishBackground: "",
    uninstallBackground: "",
    packageManager: "npm",
    buildCommand: "",
    packageCommand: "",
    packager: "nsis",
    artifactOutputDirectory: "release",
    targetPlatform: platform,
    signaturePolicy: "warning",
    signCertificatePath: "",
    signTimestampUrl: "",
    windowsRuntime: "current",
    windowsArch: "x64",
    updateFeedUrl: "",
  };
}

// 提取 IPC 成功响应的数据，失败响应转换为可展示的异常。
function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

// 保留用户自定义图标；空值或仍是上一套默认路径时改用当前模板默认图标。
function pickIconPath(previous: string, previousDefault: string, nextDefault: string) {
  if (previous && previous !== previousDefault) return previous;
  return nextDefault || "";
}

// 管理工作区项目选择、安装配置、模板预览及资源文件选择。
export function useProjectSelection(options: { onProjectLoaded?: (project: projectProfile) => Promise<void> | void } = {}) {
  const projects = ref<projectProfile[]>([]);
  const currentProjectId = ref("");
  const standaloneProject = ref<projectProfile | null>(null);
  const repositoryModeAvailable = ref(false);
  const switchingStandaloneMode = ref(false);
  const previousProject = ref<projectProfile | null>(null);
  const hostTargetPlatform = detectHostTargetPlatform();
  const regularTargetPlatform = ref<platformType>(hostTargetPlatform);
  // 内置打包使用 Windows，切回普通模式时继续使用业务项目的目标平台。
  const targetPlatform = computed<platformType>({
    get: () => standaloneProject.value ? "win" : regularTargetPlatform.value,
    set: (value) => { regularTargetPlatform.value = value; },
  });
  const formData = ref<nsisConfig>(createPreviewDefaults("demo1", hostTargetPlatform));
  const previewImages = ref<string[]>([]);
  const defaultPreviewImages = ref<string[]>([]);
  const previewVersion = ref(0);
  const defaultIconPaths = ref({ appIcon: "", installIcon: "", uninstallIcon: "" });
  const differences = ref<projectDifference[]>([]);
  const scanning = ref(false);
  const previewLoading = ref(false);
  const configLoading = ref(false);
  const configSaving = ref(false);
  let projectLoadVersion = 0;

  // 内置模式临时使用当前仓库，普通模式的选中标识继续保留。
  const currentProject = computed(() => standaloneProject.value || projects.value.find((item) => item.id === currentProjectId.value) || null);
  // 计算当前项目在界面中的展示名称。
  const currentProjectName = computed(() => currentProject.value ? getProjectDisplayName(currentProject.value) : "");
  // 判断当前项目是否使用 NSIS 打包。
  const nsisCompatible = computed(() => currentProject.value?.packager === "nsis");

  // 按明确的四个背景字段恢复图片，读取失败时保留模板预览并提示具体错误。
  async function loadBackgroundPreviews(config: Partial<nsisConfig> | null, images: string[]) {
    const keys = ["welcomeBackground", "directoryBackground", "finishBackground", "uninstallBackground"] as const;
    return Promise.all(keys.map(async (key, index) => {
      if (!config?.[key] || !window.nsisApi) return images[index] || "";
      try { return await window.nsisApi.readImageData(config[key]); }
      catch (error) { showWorkbenchError(error, "读取背景失败"); return images[index] || ""; }
    }));
  }

  // 切换模板仅替换模板资源路径，保留用户填写的产品、协议、安装和构建参数。
  async function loadTemplate(template: templateType, preserveProject = true) {
    if (!window.nsisApi) {
      formData.value = createPreviewDefaults(template);
      defaultIconPaths.value = { appIcon: "", installIcon: "", uninstallIcon: "" };
      return;
    }
    const loadVersion = projectLoadVersion;
    previewLoading.value = true;
    try {
      const [defaults, images] = await Promise.all([
        window.nsisApi.getDefaults(template),
        window.nsisApi.getPreviewImages(template),
      ]);
      const projectFields = preserveProject && currentProject.value
        ? { ...formData.value, template, sourceDir: defaults.sourceDir, skinDir: defaults.skinDir, licenseFile: defaults.licenseFile }
        : defaults;
      const restoredImages = await loadBackgroundPreviews(projectFields, images);
      if (loadVersion !== projectLoadVersion) return;
      const previousIcons = {
        appIcon: formData.value.appIcon || "",
        installIcon: formData.value.installIcon || "",
        uninstallIcon: formData.value.uninstallIcon || "",
      };
      const previousDefaults = { ...defaultIconPaths.value };
      defaultIconPaths.value = {
        appIcon: "",
        installIcon: defaults.installIcon || "",
        uninstallIcon: defaults.uninstallIcon || "",
      };
      formData.value = {
        ...projectFields,
        targetPlatform: targetPlatform.value,
        windowsRuntime: formData.value.windowsRuntime || projectFields.windowsRuntime || "current",
        windowsArch: formData.value.windowsArch || projectFields.windowsArch || "x64",
        buildCommand: formData.value.buildCommand,
        appIcon: previousIcons.appIcon,
        installIcon: pickIconPath(previousIcons.installIcon, previousDefaults.installIcon, defaults.installIcon || ""),
        uninstallIcon: pickIconPath(previousIcons.uninstallIcon, previousDefaults.uninstallIcon, defaults.uninstallIcon || ""),
      };
      defaultPreviewImages.value = [...images];
      previewImages.value = restoredImages;
      previewVersion.value += 1;
    } finally {
      previewLoading.value = false;
    }
  }

  // 应用扫描结果并排除已隐藏项目，刷新当前项目配置与识别差异。
  function applyWorkspaceProjects(scanned: { projects: projectProfile[]; selectedRoot: string }, preferredId = currentProjectId.value) {
    const visible = excludeHiddenWorkspaceProjects(scanned.projects, readHiddenWorkspaceRoots(), scanned.selectedRoot);
    projects.value = visible.projects;
    currentProjectId.value = selectPreferredProjectId(visible.projects, preferredId, visible.selectedRoot);
    if (standaloneProject.value) {
      const latest = visible.projects.find((item) => item.id === standaloneProject.value?.id);
      if (latest) standaloneProject.value = latest;
    }
    if (currentProject.value && previousProject.value?.id === currentProject.value.id) {
      const latest = visible.projects.find((item) => item.id === currentProject.value?.id);
      if (latest) {
        const merged = mergeProjectDetection(formData.value, previousProject.value, latest);
        formData.value = merged.config;
        differences.value = merged.differences;
        previousProject.value = latest;
      }
    }
  }

  // 将本地待移除目录同步到工作台，仅保留尚未处理成功的记录。
  async function flushHiddenWorkspaceRoots() {
    const api = window.workbenchApi;
    if (!api?.removeWorkspaceProject) return;
    const pending = readHiddenWorkspaceRoots();
    if (!pending.length) return;
    const kept: string[] = [];
    for (const root of pending) {
      try {
        unwrapResult(await api.removeWorkspaceProject({ root }));
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (!/工作区中没有该项目/.test(message)) kept.push(root);
      }
    }
    writeHiddenWorkspaceRoots(kept);
  }

  // 扫描已登记工作区项目，更新列表并管理扫描状态。
  async function scanProjects() {
    scanning.value = true;
    try {
      if (!window.workbenchApi) {
        currentProjectId.value = currentProjectId.value || "preview-project";
        return;
      }
      await flushHiddenWorkspaceRoots();
      const scanned = unwrapResult(await window.workbenchApi.scanProjects());
      repositoryModeAvailable.value = !Array.isArray(scanned) && scanned.repositoryModeAvailable === true;
      applyWorkspaceProjects(normalizeWorkspaceScanResult(scanned));
    } catch (error) {
      showWorkbenchError(error, "扫描项目失败");
    } finally {
      scanning.value = false;
    }
  }

  // 保存当前选中项目目录，供下次打开工作台时恢复选择。
  async function persistWorkspaceSelection(selected: projectProfile) {
    if (!window.workbenchApi?.setWorkspaceSelection) return;
    try {
      unwrapResult(await window.workbenchApi.setWorkspaceSelection({ root: selected.root }));
    } catch {
      // 工作区记忆失败不阻断当前选择。
    }
  }

  // 加入或更新识别后的项目，内置模式登记项目时保留普通模式的选择。
  function rememberProject(selected: projectProfile, select = true) {
    unhideWorkspaceRoot(selected.root);
    const index = projects.value.findIndex((item) => item.id === selected.id);
    if (index >= 0) projects.value.splice(index, 1, selected);
    else projects.value.push(selected);
    if (!select) return;
    currentProjectId.value = selected.id;
    void persistWorkspaceSelection(selected);
  }

  // 源码工作台自动选择仓库，安装版使用用户已选中且支持内置打包的项目。
  async function changeStandaloneMode(enabled: boolean) {
    if (switchingStandaloneMode.value || enabled === Boolean(standaloneProject.value)) return;
    if (!enabled) {
      standaloneProject.value = null;
      return;
    }
    const api = window.workbenchApi;
    if (!api) return;
    switchingStandaloneMode.value = true;
    try {
      const selected = repositoryModeAvailable.value ? unwrapResult(await api.selectStandaloneProject()) : currentProject.value;
      if (!selected?.standalonePackage) throw new Error("当前项目未声明内置 NestJS 打包");
      rememberProject(selected, false);
      standaloneProject.value = selected;
    } catch (error) {
      showWorkbenchError(error, "切换内置打包失败");
    } finally {
      switchingStandaloneMode.value = false;
    }
  }

  // 通过系统目录选择器添加业务项目。
  async function addProject() {
    if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口中选择项目");
    try {
      const selected = unwrapResult(await window.workbenchApi.selectProjectDirectory());
      if (!selected) return;
      rememberProject(selected);
    } catch (error) {
      showWorkbenchError(error, "添加项目失败");
    }
  }

  // 识别指定路径并将有效项目加入工作区列表。
  async function addProjectByPath(filePath: string) {
    if (!window.workbenchApi) return ElMessage.warning("请在 Electron 窗口中添加项目");
    try {
      const selected = unwrapResult(await window.workbenchApi.addProjectPath({ path: filePath }));
      if (!selected) return;
      rememberProject(selected);
      ElMessage.success(`已添加项目 ${getProjectDisplayName(selected)}`);
    } catch (error) {
      showWorkbenchError(error, "添加项目失败");
    }
  }

  // 确认后从工作区列表移除项目，保留磁盘中的项目文件。
  async function removeProject(target: projectProfile | string) {
    const selected = typeof target === "string"
      ? projects.value.find((item) => item.id === target)
      : target;
    if (!selected?.root) return;
    try {
      await ElMessageBox.confirm(
        `将「${getProjectDisplayName(selected)}」从工作区移除。不会删除磁盘上的项目文件，之后可再次添加。`,
        "从工作区移除项目",
        { type: "warning", confirmButtonText: "移除", cancelButtonText: "取消" },
      );
    } catch {
      return;
    }
    scanning.value = true;
    try {
      const keepId = currentProjectId.value === selected.id ? "" : currentProjectId.value;
      const api = window.workbenchApi;
      if (api?.removeWorkspaceProject) {
        const scanned = normalizeWorkspaceScanResult(unwrapResult(await api.removeWorkspaceProject({ root: selected.root })));
        unhideWorkspaceRoot(selected.root);
        applyWorkspaceProjects(scanned, keepId);
      } else {
        hideWorkspaceRoot(selected.root);
        applyWorkspaceProjects({
          projects: projects.value,
          selectedRoot: keepId ? (currentProject.value?.root || "") : "",
        }, keepId);
      }
      ElMessage.success(`已从工作区移除 ${getProjectDisplayName(selected)}`);
    } catch (error) {
      showWorkbenchError(error, "移除项目失败");
    } finally {
      scanning.value = false;
    }
  }

  // 先恢复项目本机配置，再初始化共用表单；切换项目后丢弃旧的异步读取结果。
  async function loadProject(project: projectProfile) {
    const loadVersion = ++projectLoadVersion;
    configLoading.value = true;
    try {
      const saved = window.workbenchApi ? unwrapResult(await window.workbenchApi.readProjectBuildConfig(toPlainIpcData({ project }))) : null;
      const template = saved?.template || "demo1";
      const [defaults, images] = window.nsisApi
        ? await Promise.all([window.nsisApi.getDefaults(template), window.nsisApi.getPreviewImages(template)])
        : [createPreviewDefaults(template), [] as string[]];
      const restoredImages = await loadBackgroundPreviews(saved, images);
      if (loadVersion !== projectLoadVersion || currentProject.value?.id !== project.id) return;
      formData.value = { ...createProjectDefaults(project, defaults), ...saved, projectRoot: project.root };
      defaultIconPaths.value = {
        appIcon: "",
        installIcon: defaults.installIcon || "",
        uninstallIcon: defaults.uninstallIcon || "",
      };
      if (!standaloneProject.value) regularTargetPlatform.value = saved?.targetPlatform || hostTargetPlatform;
      formData.value.targetPlatform = targetPlatform.value;
      defaultPreviewImages.value = [...images];
      previewImages.value = restoredImages;
      previewVersion.value += 1;
      previousProject.value = project;
      differences.value = [];
      await options.onProjectLoaded?.(project);
    } catch (error) {
      if (loadVersion === projectLoadVersion) showWorkbenchError(error, "载入项目失败");
    } finally {
      if (loadVersion === projectLoadVersion) configLoading.value = false;
    }
  }

  // 手动保存当前共用表单，后续重新打开项目及两条流水线直接复用。
  async function saveProjectConfig() {
    const selected = currentProject.value;
    if (!selected || !window.workbenchApi || configSaving.value || configLoading.value) return;
    configSaving.value = true;
    try {
      const saved = unwrapResult(await window.workbenchApi.saveProjectBuildConfig(toPlainIpcData({ project: selected, config: formData.value })));
      // 使用项目内副本继续打包，保存后原图片移动或删除也不会影响本次配置。
      if (currentProject.value?.id === selected.id) formData.value = { ...formData.value, ...saved.config };
      ElMessage.success("配置已保存到当前项目，下次打开自动复用，不纳入 Git");
    } catch (error) {
      showWorkbenchError(error, "保存项目配置失败");
    } finally {
      configSaving.value = false;
    }
  }

  // 选择安装页背景文件并更新对应位置的预览图片。
  async function chooseBackground(key: "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground") {
    if (!window.nsisApi) return;
    const selected = await window.nsisApi.selectFile(formData.value[key] || undefined, ["png", "jpg", "jpeg", "bmp"]);
    if (!selected) return;
    previewLoading.value = true;
    try {
      const keys = ["welcomeBackground", "directoryBackground", "finishBackground", "uninstallBackground"] as const;
      const index = keys.indexOf(key);
      const images = [...previewImages.value];
      images[index] = await window.nsisApi.readImageData(selected);
      formData.value[key] = selected;
      previewImages.value = images;
      previewVersion.value += 1;
    } catch (error) {
      showWorkbenchError(error, "读取背景图片失败");
    } finally {
      previewLoading.value = false;
    }
  }

  // 选择应用、安装或卸载图标并写入对应配置字段。
  async function chooseIcon(key: "appIcon" | "installIcon" | "uninstallIcon") {
    if (!window.nsisApi) return;
    const selected = await window.nsisApi.selectFile(formData.value[key] || undefined, ["ico", "png", "jpg", "jpeg", "bmp"]);
    if (!selected) return;
    formData.value = { ...formData.value, [key]: selected };
  }

  // 选择签名证书文件并保存证书路径。
  async function chooseCertificate() {
    if (!window.nsisApi) return;
    const selected = await window.nsisApi.selectFile(formData.value.signCertificatePath || undefined, ["pfx", "p12", "cer", "crt"]);
    if (selected) formData.value = { ...formData.value, signCertificatePath: selected };
  }

  // 清空当前配置中的签名证书路径。
  function resetCertificate() {
    formData.value = { ...formData.value, signCertificatePath: "" };
  }

  // 将指定图标恢复为当前模板默认值。
  function resetIcon(key: "appIcon" | "installIcon" | "uninstallIcon") {
    formData.value = { ...formData.value, [key]: defaultIconPaths.value[key] || "" };
  }

  // 清除自定义背景并恢复对应的模板预览图片。
  function resetBackground(key: "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground") {
    const keys = ["welcomeBackground", "directoryBackground", "finishBackground", "uninstallBackground"] as const;
    const index = keys.indexOf(key);
    const images = [...previewImages.value];
    images[index] = defaultPreviewImages.value[index] || "";
    formData.value[key] = "";
    previewImages.value = images;
    previewVersion.value += 1;
  }

  // 活动项目变化时恢复其配置，只有普通模式会记住业务项目选择。
  watch(() => currentProject.value?.id, async () => {
    const selected = currentProject.value;
    if (!selected) return;
    await loadProject(selected);
    if (!standaloneProject.value && currentProjectId.value === selected.id) await persistWorkspaceSelection(selected);
  });
  // 将目标系统选择同步到保存及构建使用的同一份配置。
  watch(targetPlatform, (platform) => { formData.value.targetPlatform = platform; });

  let stopProjectAdded: (() => void) | null = null;
  onMounted(() => {
    stopProjectAdded = window.workbenchApi?.onProjectAdded?.((selected) => {
      if (selected?.id) rememberProject(selected, !standaloneProject.value);
    }) || null;
  });
  onUnmounted(() => {
    stopProjectAdded?.();
  });

  return {
    addProject,
    addProjectByPath,
    changeStandaloneMode,
    removeProject,
    chooseBackground,
    chooseCertificate,
    chooseIcon,
    currentProject,
    currentProjectId,
    currentProjectName,
    differences,
    defaultIconPaths,
    formData,
    configLoading,
    configSaving,
    saveProjectConfig,
    loadTemplate,
    nsisCompatible,
    previewImages,
    previewLoading,
    previewVersion,
    projects,
    resetBackground,
    resetCertificate,
    resetIcon,
    scanProjects,
    scanning,
    repositoryModeAvailable,
    standaloneProject,
    switchingStandaloneMode,
    targetPlatform,
    toPlainIpcData,
    unwrapResult,
  };
}
