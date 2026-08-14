/// <reference types="vite/client" />

type platformType = "win" | "mac" | "linux";
type workbenchStatus = "passed" | "warning" | "blocked" | "unavailable";
type templateType = "demo1" | "demo2";
type buildAction = "resources" | "installer";

interface nsisConfig {
  template: templateType;
  buildMode: string;
  productName: string;
  productPathname: string;
  installAppendPath: string;
  defaultSetupPath: string;
  licenseAgreementText: string;
  licenseContent: string;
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
}

interface nsisBuildProgress { stage: string; message: string; percent: number; }
interface nsisBuildResult { success: boolean; outputPath: string; updateMetadataPath?: string; }

interface projectProfile {
  id: string;
  name: string;
  displayName: string;
  version: string;
  root: string;
  frameworks: string[];
  projectKind: "desktop" | "web";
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
  buildAction?: buildAction;
  version: string;
  artifactOutputDirectory: string;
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
  output?: {
    status?: workbenchStatus;
    issues?: string[];
    artifacts?: Array<{ signature?: { status?: string }; metadata?: { status?: string } | null }>;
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
  status: string;
  message: string;
  startedAt: string;
  endedAt: string;
  durationMs: number;
}

interface electronCommandDefinition {
  id: string;
  label: string;
  group: "development" | "prepare" | "package" | "publish";
  script: string;
  confirmRequired?: boolean;
  networkTarget?: "npm" | "giteeGit" | "update";
  platforms?: string[];
  disabledReason: string;
}

interface electronCommandEvent {
  type: "status" | "log";
  commandId: string;
  status: "idle" | "running" | "success" | "failed" | "cancelled";
  message?: string;
  logs?: string[];
  error?: string;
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
  targets: { npm: boolean; giteeGit: boolean; update: boolean };
  directTargets: { npm: boolean; giteeGit: boolean; update: boolean };
  proxyTargets: { npm: boolean; giteeGit: boolean; update: boolean };
  checkedAt: number;
  fingerprint: string;
}

interface Window {
  versions?: {
    electronVersion: string;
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
    scanProjects: (rootDirectory?: string) => Promise<ipcResult<projectProfile[]>>;
    inspectProjectInjection: (project: projectProfile) => Promise<ipcResult<{ files: Array<{ relativePath: string; exists: boolean }>; missing: string[] }>>;
    getNetworkStatus: () => Promise<ipcResult<electronNetworkReport>>;
    checkNetwork: () => Promise<ipcResult<electronNetworkReport>>;
    listElectronCommands: (project: projectProfile) => Promise<ipcResult<electronCommandDefinition[]>>;
    startElectronCommand: (commandId: string, project: projectProfile, confirmed?: boolean) => Promise<ipcResult<electronCommandState>>;
    cancelElectronCommand: () => Promise<ipcResult<boolean>>;
    openProjectOutput: (project: projectProfile) => Promise<ipcResult<string>>;
    selectProjectDirectory: () => Promise<ipcResult<projectProfile | null>>;
    runDiagnostics: (project: projectProfile, profile: buildProfile) => Promise<ipcResult<diagnosticReport>>;
    startBuild: (request: { project: projectProfile; profile: buildProfile }) => Promise<ipcResult<buildRecord>>;
    retryBuild: (buildId: string, stepId: string) => Promise<ipcResult<buildRecord>>;
    cancelBuild: (buildId: string) => Promise<ipcResult<boolean>>;
    createTerminal: (project: projectProfile, dimensions: { cols: number; rows: number }) => Promise<ipcResult<electronTerminalSession>>;
    writeTerminal: (sessionId: string, data: string) => void;
    resizeTerminal: (sessionId: string, cols: number, rows: number) => void;
    killTerminal: (sessionId: string) => Promise<ipcResult<boolean>>;
    onTerminalEvent: (callback: (event: electronTerminalEvent) => void) => () => void;
    publishUpdate: (project: projectProfile, platform: platformType, version?: string) => Promise<ipcResult<{ code: number; signal: string | null; script: string; logs: string[] }>>;
    onPublishEvent: (callback: (event: { platform: platformType; message: string }) => void) => () => void;
    listHistory: (filters: Record<string, string>) => Promise<ipcResult<buildRecord[]>>;
    getHistory: (buildId: string, projectId: string) => Promise<ipcResult<buildRecord | null>>;
    previewCi: (project: projectProfile, profile: buildProfile) => Promise<ipcResult<ciFilePreview[]>>;
    writeCi: (project: projectProfile, profile: buildProfile, outputDirectory: string, files: ciFilePreview[], overwritePaths: string[]) => Promise<ipcResult<string[]>>;
    onBuildEvent: (callback: (event: buildEvent) => void) => () => void;
    onNetworkChanged: (callback: (report: electronNetworkReport) => void) => () => void;
    onCommandEvent: (callback: (event: electronCommandEvent) => void) => () => void;
  };
}
