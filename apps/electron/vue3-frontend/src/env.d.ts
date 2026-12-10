/// <reference types="vite/client" />

type platformType = "win" | "mac" | "linux";
type workbenchStatus = "passed" | "warning" | "blocked" | "unavailable";
type templateType = "demo1" | "demo2";
type buildAction = "resources" | "installer";

interface nsisConfig {
  template: templateType;
  buildMode: string;
  productName: string;
  notificationTitle?: string;
  productPathname: string;
  installAppendPath: string;
  defaultSetupPath: string;
  licenseAgreementText: string;
  licenseContent: string;
  /** 协议内容格式：html 为富文本，未设置时为原有纯文本。 */
  licenseFormat?: "html";
  exeName: string;
  version: string;
  publisher: string;
  legal: string;
  outputName: string;
  sourceDir: string;
  skinDir: string;
  licenseFile: string;
  installIcon: string;
  uninstallIcon: string;
  appIcon?: string;
  welcomeBackground: string;
  directoryBackground: string;
  finishBackground: string;
  uninstallBackground: string;
  projectRoot?: string;
  projectBuildMode?: string;
  packageManager?: string;
  buildCommand?: string;
  packageCommand?: string;
  packager?: string;
  artifactOutputDirectory?: string;
  targetPlatform?: platformType;
  signaturePolicy?: "warning" | "blocked";
  signCertificatePath?: string;
  signTimestampUrl?: string;
  windowsRuntime?: "current" | "win7";
  windowsArch?: "x64" | "ia32";
  standalonePackage?: boolean;
  updateFeedUrl?: string;
  /** 应用标题栏背景颜色；留空使用默认粉色。 */
  headerColor?: string;
}

interface nsisBuildProgress { stage: string; message: string; percent: number; }
interface nsisBuildResult { success: boolean; outputPath: string; updateMetadataPath?: string; }

type artifactRole = "installer" | "update-feed";

interface workbenchArtifact {
  path: string;
  displayPath?: string;
  name: string;
  platform: string;
  /** 卡片系统标识：Windows、Win7、macOS 或 Linux；无法识别时不展示。 */
  systemLabel?: string;
  version: string;
  size: number;
  sha256: string;
  sha512?: string;
  signature?: { status?: string };
  metadata?: { status?: string } | null;
  ymlTarget?: string;
  ymlPath?: string;
  partCount?: number;
  productName?: string;
  sizeDelta?: number;
  sizeDeltaPercent?: number;
  previousSize?: number;
  createdAt?: string;
  startedAt?: string;
  latest?: boolean;
  role?: artifactRole;
  roleLabel?: string;
  description?: string;
  locationLabel?: string;
  mirroredFrom?: string;
}

interface projectProfile {
  id: string;
  name: string;
  displayName: string;
  version: string;
  root: string;
  frameworks: string[];
  projectKind: "desktop" | "web";
  // 原生 Electron 项目保留自身入口，构建时无需注入网页运行文件。
  electronNative?: boolean;
  // 按项目声明的脚本打包桌面应用，保留其前后端和主进程入口。
  standalonePackage?: boolean;
  packageManager: string;
  commands: Record<string, string>;
  outputDirectories: { business: string[]; package: string[] };
  packager: string;
  targets: Record<platformType, string[]>;
  evidence: string[];
  confidence: "high" | "medium" | "low";
  warnings: string[];
  missingFields: string[];
  fingerprint: string;
  nodeEngine?: string;
  opensslLegacyProvider?: boolean;
}

interface sizeAnalysisFile {
  path: string;
  relativePath: string;
  name: string;
  extension: string;
  category: string;
  size: number;
  sizeText: string;
  modifiedAt: string;
}

interface sizeAnalysisReport {
  id?: string;
  projectId?: string;
  scannedRoot: string;
  scannedAt: string;
  savedAt?: string;
  fileCount: number;
  totalBytes: number;
  totalText: string;
  metrics?: { installedBytes: number; resourceBytes: number; nativeBytes: number; singleFileBytes: number; deltaBytes: number };
  categories: Record<string, { fileCount: number; totalBytes: number; totalText: string }>;
  largestFiles: sizeAnalysisFile[];
  duplicates: Array<{ hash: string; size: number; sizeText: string; files: string[]; reclaimableBytes: number; reclaimableText: string }>;
  budget: { totalBytes: number; warningBytes: number; status: string; remainingBytes: number; remainingText: string };
  recommendations: Array<{ code: string; level: string; title: string; message: string; reclaimableBytes: number }>;
}

interface runtimeResource {
  id: string;
  name: string;
  path: string;
  status: string;
  kind: string;
  sizeBytes: number;
  sha256: string;
  error: string;
  expectedSha256?: string;
  valid?: boolean;
}

interface buildSnapshotRecord {
  id: string;
  projectId: string;
  projectName: string;
  createdAt: string;
  git: { commit: string; branch: string; dirty: boolean };
  environment: { node: string; electron: string; platform: string; arch: string };
  config: Record<string, unknown>;
  configSha256: string;
  lockFiles: Array<{ path: string; kind: string; sizeBytes: number; sha256: string }>;
  artifacts: Array<{ path: string; kind: string; sizeBytes: number; sha256: string }>;
}

interface buildQueueItem {
  id: string;
  status: string;
  retryOf: string;
  createdAt: string;
  startedAt: string;
  finishedAt: string;
  error: string;
  task: { projectId: string; project: projectProfile; profile: buildProfile };
}

interface buildQueueState {
  items: buildQueueItem[];
  summary: { total: number; queued: number; running: number; success: number; failed: number; cancelled: number };
}

interface releaseComparison {
  current: { buildId: string; version: string; platform: string; status: string; artifactPath: string; size: number; durationMs: number };
  previous: { buildId: string; version: string; platform: string; status: string; artifactPath: string; size: number; durationMs: number };
  sizeDelta: number;
  sizeDeltaPercent: number;
  durationDeltaMs: number;
}

interface releaseRollback {
  status: string;
  projectId: string;
  buildId: string;
  version: string;
  platform: string;
  artifactPath: string;
  metadataPath: string;
  createdAt: string;
}

interface performanceSnapshot {
  startup: { startedAt: number; elapsedMs: number; phases: Array<{ name: string; detail: string; durationMs: number; elapsedMs: number; markedAt: number }> };
  memory: { main: { rss: number; heapTotal: number; heapUsed: number; external: number; arrayBuffers: number }; renderer: unknown; processes: Array<{ pid: number; type: string; memory: Record<string, number> }> };
  slowIpc: Array<{ channel: string; durationMs: number; failed: boolean; error: string; recordedAt: string }>;
  slowIpcThresholdMs: number;
}

interface buildProfile {
  projectId?: string;
  projectRoot?: string;
  projectFingerprint?: string;
  packageManager: string;
  buildCommand: string;
  packageCommand: string;
  packager: string;
  targetPlatform: platformType;
  packageDesktop: boolean;
  // 本次是否使用项目声明的独立应用打包脚本。
  standalonePackage?: boolean;
  buildAction?: buildAction;
  version: string;
  artifactOutputDirectory: string;
  artifactOutputDirectories?: string[];
  metadataPath: string;
  artifactPaths: string[];
  signaturePolicy: "warning" | "blocked";
  secretEnvironmentNames: string[];
  nsisConfig?: nsisConfig;
}

interface diagnosticItem {
  id: string;
  status: workbenchStatus;
  title: string;
  actual: string;
  suggestion: string;
  file: string;
}

interface diagnosticReport {
  status: workbenchStatus;
  items: diagnosticItem[];
  checkedAt: string;
}

interface buildStep {
  id: string;
  title: string;
  status: string;
  attempts: number;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  logs?: string[];
  output?: {
    status?: workbenchStatus;
    issues?: string[];
    artifacts?: Array<{ path?: string; signature?: { status?: string }; metadata?: { status?: string } | null }>;
  } | null;
  error?: { message: string } | null;
}

interface buildRecord {
  id: string;
  projectId: string;
  status: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  failedStepId: string;
  steps: buildStep[];
  error?: { message: string } | null;
  platform?: platformType;
  logPath?: string;
  request?: { project?: projectProfile; profile?: buildProfile };
}

interface workbenchTaskSnapshot {
  id: string;
  kind: string;
  status: string;
  projectId: string;
  platform: string;
  label: string;
  stage: string;
  progress: number;
  pid: number;
  startedAt: string;
  endedAt: string;
  error: string;
  logPath?: string;
  acknowledged?: boolean;
}

interface ciFilePreview {
  relativePath: string;
  content: string;
}

interface ipcResult<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string; stepId: string; details: unknown };
}

interface buildEvent {
  buildId: string;
  stepId: string;
  taskId?: string;
  type?: string;
  status: string;
  message: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  stage?: string;
  progress?: number;
}

interface electronCommandDefinition {
  id: string;
  label: string;
  group: "development" | "prepare" | "package";
  scope?: "project" | "workbench";
  cwdLabel?: string;
  script: string;
  projectArgument?: boolean;
  projectBuild?: boolean;
  rendererUrlRequired?: boolean;
  persistent?: boolean;
  readyPattern?: string;
  workbenchSelf?: boolean;
  workbenchAction?: string;
  confirmRequired?: boolean;
  networkTarget?: "npm";
  platforms?: string[];
  disabledReason: string;
  nodeEngine?: boolean;
  nodeRequirement?: string;
  nodeHint?: string;
  nodeRequirementUnsatisfied?: boolean;
}

interface electronCommandProcessState {
  commandId: string;
  status: "idle" | "running" | "success" | "failed" | "cancelled";
  readyUrl: string;
  error: string;
}

interface electronCommandEvent {
  type: "status" | "log";
  commandId: string;
  taskId?: string;
  status: "idle" | "running" | "success" | "failed" | "cancelled";
  message?: string;
  logs?: string[];
  error?: string;
  readyUrl?: string;
  process?: electronCommandProcessState;
  startedAt?: string;
  endedAt?: string;
}

interface electronCommandState {
  commandId: string;
  status: "idle" | "running" | "success" | "failed" | "cancelled";
  logs: string[];
  error: string;
  startedAt: string;
  endedAt: string;
}

interface electronTerminalSession {
  sessionId: string;
  shellName: string;
  cwd: string;
}

interface electronTerminalEvent {
  type: "data" | "exit" | "error";
  sessionId: string;
  data?: string;
  exitCode?: number;
  signal?: number;
  message?: string;
}

interface electronNetworkReport {
  status: "direct" | "proxy" | "partial" | "offline" | "checking";
  online: boolean;
  envProxy: string;
  winHttpProxy: string;
  resolvedProxy: string;
  targets: { npm: boolean };
  directTargets: { npm: boolean };
  proxyTargets: { npm: boolean };
  checkedAt: number;
  fingerprint: string;
}

interface Window {
  versions?: {
    electronVersion: string;
    platform?: string;
    arch?: string;
    osRelease?: string;
    osVersion?: string;
    targetPlatform?: platformType;
    notifyRendererReady?: () => void;
    minimize: (value: boolean) => void;
    windowStatus: () => void;
    closeWin: () => void;
  };
  nsisApi?: {
    getDefaults: (template: templateType) => Promise<nsisConfig>;
    getPreviewImages: (template: templateType) => Promise<string[]>;
    selectDirectory: (defaultPath?: string) => Promise<string>;
    selectFile: (defaultPath?: string, extensions?: string[]) => Promise<string>;
    readImageData: (file: string) => Promise<string>;
    copyText: (text: string) => Promise<void>;
    onBuildProgress: (callback: (progress: nsisBuildProgress) => void) => () => void;
  };
  workbenchApi?: {
    scanProjects: (rootDirectory?: string) => Promise<ipcResult<{ projects: projectProfile[]; selectedRoot: string; repositoryModeAvailable?: boolean } | projectProfile[]>>;
    selectStandaloneProject: () => Promise<ipcResult<projectProfile>>;
    setWorkspaceSelection: (payload: { root: string }) => Promise<ipcResult<{ roots: string[]; selectedRoot: string }>>;
    onProjectAdded: (callback: (project: projectProfile) => void) => () => void;
    inspectProjectInjection: (project: projectProfile) => Promise<ipcResult<{ files: Array<{ relativePath: string; exists: boolean }>; missing: string[] }>>;
    getNetworkStatus: () => Promise<ipcResult<electronNetworkReport>>;
    checkNetwork: () => Promise<ipcResult<electronNetworkReport>>;
    listElectronCommands: (project: projectProfile) => Promise<ipcResult<electronCommandDefinition[]>>;
    startElectronCommand: (payload: { commandId: string; project: projectProfile; confirmed?: boolean; rendererUrl?: string; env?: { ELECTRON_BUSINESS_DEBUG_PORT?: string } }) => Promise<ipcResult<electronCommandState & { taskId?: string; process?: electronCommandProcessState; readyUrl?: string }>>;
    cancelElectronCommand: () => Promise<ipcResult<boolean>>;
    stopProcess: () => Promise<ipcResult<boolean>>;
    cancelActivity: () => Promise<ipcResult<boolean>>;
    openProjectOutput: (project: projectProfile) => Promise<ipcResult<string>>;
    selectProjectDirectory: () => Promise<ipcResult<projectProfile | null>>;
    addProjectPath: (payload: { path: string } | string) => Promise<ipcResult<projectProfile | null>>;
    removeWorkspaceProject: (payload: { root: string } | { path: string } | { project: { root: string } }) => Promise<ipcResult<{ projects: projectProfile[]; selectedRoot: string }>>;
    resolveDroppedPath?: (file: File) => string;
    runDiagnostics: (payload: { project: projectProfile; profile: buildProfile }) => Promise<ipcResult<diagnosticReport>>;
    checkBuildWorkspace: (project: Pick<projectProfile, "root">) => Promise<ipcResult<boolean>>;
    startBuild: (request: { project: projectProfile; profile: buildProfile; allowTemporaryInjection?: boolean }) => Promise<ipcResult<buildRecord>>;
    retryBuild: (payload: { buildId: string; stepId: string; projectId?: string }) => Promise<ipcResult<buildRecord>>;
    listInterruptedBuilds: () => Promise<ipcResult<buildRecord[]>>;
    resumeBuild: (payload: { buildId: string; stepId?: string; project: projectProfile; profile: buildProfile }) => Promise<ipcResult<buildRecord>>;
    clearInterruptedBuild: (payload: { buildId: string } | string) => Promise<ipcResult<boolean>>;
    cancelBuild: (payload: { buildId: string }) => Promise<ipcResult<boolean>>;
    writeClipboard: (text: string) => Promise<ipcResult<boolean>>;
    readClipboard: () => Promise<ipcResult<string>>;
    createTerminal: (payload: { project: projectProfile; dimensions: { cols: number; rows: number } }) => Promise<ipcResult<electronTerminalSession>>;
    writeTerminal: (sessionId: string, data: string) => void;
    resizeTerminal: (sessionId: string, cols: number, rows: number) => void;
    killTerminal: (sessionId: string) => Promise<ipcResult<boolean>>;
    onTerminalEvent: (callback: (event: electronTerminalEvent) => void) => () => void;
    listTasks: () => Promise<ipcResult<{ active: workbenchTaskSnapshot[]; recovered: workbenchTaskSnapshot[] }>>;
    acknowledgeInterruptedTasks: () => Promise<ipcResult<number>>;
    getTask: (payload: { taskId: string }) => Promise<ipcResult<workbenchTaskSnapshot | null>>;
    runEnvironmentHealth: (payload: { project?: projectProfile }) => Promise<ipcResult<{ status: string; items: Array<{ id: string; status: string; title: string; actual: string; suggestion: string; repair?: string }>; checkedAt?: string }>>;
    repairEnvironment: (payload: { repair: string }) => Promise<ipcResult<{ type?: string; commandId?: string; label?: string; url?: string; opened?: boolean }>>;
    openExternal: (payload: { url: string }) => Promise<ipcResult<boolean>>;
    listArtifacts: (project: projectProfile) => Promise<ipcResult<workbenchArtifact[]>>;
    verifyArtifact: (payload: { project: projectProfile; path: string }) => Promise<ipcResult<unknown>>;
    revealArtifact: (payload: { project: projectProfile; path: string }) => Promise<ipcResult<string>>;
    deleteArtifact: (payload: { project: projectProfile; path: string }) => Promise<ipcResult<{ deleted: string[]; kind: string }>>;
    deleteArtifacts?: (payload: { project: projectProfile; role?: artifactRole | "" }) => Promise<ipcResult<{ deleted: string[]; items: number; role: string }>>;
    exportBrandPack: (payload: { project: projectProfile; config: nsisConfig }) => Promise<ipcResult<string | null>>;
    importBrandPack: (payload: { project: projectProfile }) => Promise<ipcResult<Partial<nsisConfig> | null>>;
    rehearseUpdate: (payload: { project: projectProfile; platform?: platformType }) => Promise<ipcResult<{ baseUrl: string; version: string; path: string; partCount: number; checks: Array<{ name: string; url: string; ok: boolean; size: number }>; ok: boolean }>>;
    listPresets: (project: projectProfile) => Promise<ipcResult<Array<{ id: string; label: string; fields: Record<string, string> }>>>;
    getNotificationSettings: () => Promise<ipcResult<{ title: string }>>;
    saveNotificationSettings: (payload: { title?: string } | string) => Promise<ipcResult<{ title: string }>>;
    savePreset: (payload: { project: projectProfile; presetId: string; config: nsisConfig }) => Promise<ipcResult<Record<string, string>>>;
    readProjectBuildConfig: (payload: { project: projectProfile }) => Promise<ipcResult<Partial<nsisConfig> | null>>;
    previewHeaderColor: (payload: { color: string }) => Promise<ipcResult<boolean>>;
    saveProjectBuildConfig: (payload: { project: projectProfile; config: nsisConfig }) => Promise<ipcResult<{ path: string; config: Partial<nsisConfig> }>>;
    previewBuildDiff: (payload: { project: projectProfile; config: nsisConfig }) => Promise<ipcResult<{ lastBuildId: string; lastStartedAt: string; changes: Array<{ field: string; previous: string; next: string }> }>>;
    exportDiagnostics: (payload: Record<string, unknown>) => Promise<ipcResult<string | null>>;
    scanSizeAnalysis: (payload: { project: projectProfile; scanPath?: string; largestLimit?: number; saveSnapshot?: boolean }) => Promise<ipcResult<sizeAnalysisReport>>;
    getSizeBudget: (payload: { project: projectProfile }) => Promise<ipcResult<{ totalBytes: number; warningBytes: number; updatedAt: string }>>;
    saveSizeBudget: (payload: { project: projectProfile; budget: { totalBytes?: number; warningBytes?: number } }) => Promise<ipcResult<{ totalBytes: number; warningBytes: number; updatedAt: string }>>;
    saveSizeSnapshot: (payload: { project: projectProfile; report: sizeAnalysisReport }) => Promise<ipcResult<sizeAnalysisReport>>;
    listSizeSnapshots: (payload: { project: projectProfile }) => Promise<ipcResult<sizeAnalysisReport[]>>;
    inspectRuntimeResources: () => Promise<ipcResult<runtimeResource[]>>;
    verifyRuntimeResources: (payload: { expectedSha256: Record<string, string> }) => Promise<ipcResult<{ valid: boolean; resources: runtimeResource[]; failures: string[] }>>;
    installRuntimeResourcePack: () => Promise<ipcResult<unknown>>;
    removeRuntimeResourcePack: (payload: { id: string; version: string }) => Promise<ipcResult<boolean>>;
    createBuildSnapshot: (payload: { project: projectProfile; config: buildProfile; artifacts?: string[] }) => Promise<ipcResult<buildSnapshotRecord>>;
    listBuildSnapshots: (payload: { project: projectProfile }) => Promise<ipcResult<buildSnapshotRecord[]>>;
    enqueueProjectBuild: (payload: { project: projectProfile; profile: buildProfile }) => Promise<ipcResult<{ id: string }>>;
    listProjectBuildQueue: () => Promise<ipcResult<buildQueueState>>;
    cancelProjectBuild: (payload: { id: string } | string) => Promise<ipcResult<boolean>>;
    retryProjectBuild: (payload: { id: string } | string) => Promise<ipcResult<{ id: string }>>;
    onBuildQueueEvent: (callback: (event: buildQueueItem) => void) => () => void;
    runReleaseRehearsal: (payload: { project: projectProfile; platform: string; artifactPath: string; metadataPath: string; version?: string }) => Promise<ipcResult<{ ok: boolean; platform: string; validation: unknown; smoke: unknown; update: unknown }>>;
    compareReleaseVersions: (payload: { project: projectProfile; currentBuildId?: string; previousBuildId?: string }) => Promise<ipcResult<releaseComparison>>;
    stageReleaseRollback: (payload: { project: projectProfile; buildId: string }) => Promise<ipcResult<releaseRollback>>;
    listReleaseRollbacks: (payload: { project: projectProfile }) => Promise<ipcResult<releaseRollback[]>>;
    createPortablePackage: (payload: { project: projectProfile; sourceDirectory: string; version?: string; platform?: platformType }) => Promise<ipcResult<{ path: string; size: number; sha256: string } | null>>;
    getPerformanceSnapshot: () => Promise<ipcResult<performanceSnapshot>>;
    clearSlowIpc: () => Promise<ipcResult<boolean>>;
    cleanupLogs: () => Promise<ipcResult<{ tasks: number; history: number }>>;
    deleteTaskLog: (payload: { taskId: string } | string) => Promise<ipcResult<boolean>>;
    openPath: (payload: { project: projectProfile; path: string }) => Promise<ipcResult<string>>;
    listHistory: (filters: Record<string, string>) => Promise<ipcResult<buildRecord[]>>;
    getHistory: (buildId: string, projectId: string) => Promise<ipcResult<buildRecord | null>>;
    deleteHistory?: (payload: { buildId: string; projectId?: string } | string) => Promise<ipcResult<boolean>>;
    clearHistory?: (payload?: { projectId?: string }) => Promise<ipcResult<number>>;
    previewCi: (payload: { project: projectProfile; profile: buildProfile }) => Promise<ipcResult<ciFilePreview[]>>;
    writeCi: (payload: { project: projectProfile; profile: buildProfile; outputDirectory: string; files: ciFilePreview[]; overwritePaths: string[] }) => Promise<ipcResult<string[]>>;
    getCiBuildStatus: (payload: { project: projectProfile; profile: buildProfile }) => Promise<ipcResult<unknown>>;
    onTaskEvent: (callback: (event: { taskId: string; type: string; message: string }) => void) => () => void;
    onBuildEvent: (callback: (event: buildEvent) => void) => () => void;
    onNetworkChanged: (callback: (report: electronNetworkReport) => void) => () => void;
    onCommandEvent: (callback: (event: electronCommandEvent) => void) => () => void;
  };
}
