import type { ChatMode, HistoryMessage, MemoryPayload, PermissionMode, TokenUsage } from "../harness/types";

// 训练任务分类：短任务、长任务、超长任务、简单任务、复杂任务；专项能力放在 focus 中区分。
export type TrainingCategory = "short" | "long" | "ultra-long" | "simple" | "complex";
export type TrainingFocus = "general" | "memory" | "cache" | "compaction" | "dispatch" | "next-step" | "speed";
export type TrainingDifficulty = "简单" | "中等" | "困难";

export type TrainingCheck =
  | { kind: "contains"; patterns: string[]; mode: "all" | "any"; label?: string }
  | { kind: "containsRegex"; patterns: string[]; mode: "all" | "any"; label?: string }
  | { kind: "notContains"; patterns: string[]; label?: string }
  | { kind: "fileContains"; path: string; patterns: string[]; mode: "all" | "any"; label?: string }
  | { kind: "fileMatches"; path: string; patterns: string[]; mode: "all" | "any"; label?: string }
  | { kind: "fileNotContains"; path: string; patterns: string[]; label?: string };

export type TrainingTask = {
  id: string;
  title: string;
  category: TrainingCategory;
  focus: TrainingFocus;
  difficulty: TrainingDifficulty;
  description: string;
  prompt: string;
  // 多轮任务按顺序发送每轮提示词，其余任务只发送 prompt。
  prompts?: string[];
  mode: ChatMode;
  permission: PermissionMode;
  // 预置历史用于验证压缩与摘要保留能力。
  history?: HistoryMessage[];
  memories?: MemoryPayload[];
  // 保留预置历史，不按变体历史窗口裁剪。
  keepHistory?: boolean;
  // 通过自动分派路径执行，验证规划器与子智能体协作。
  useDispatch?: boolean;
  // 该任务使用的模拟上下文窗口；仅压缩专项任务设置较小窗口以稳定触发。
  contextWindowTokens?: number;
  // 需要生成的工作区文件与内容。
  fixtures?: Record<string, string>;
  checks: TrainingCheck[];
  timeoutMs?: number;
  maxTurns?: number;
};

// 可调参数集合：每轮由优化器基于样本过程生成新候选变体。
export type TrainingVariant = {
  id: string;
  name: string;
  memoryMode: "index" | "full" | "off";
  compactThreshold: number;
  historyWindow: number;
  plannerHint: string;
  answerGuidance: "none" | "concise" | "checklist";
  fast: boolean;
};

export type TrainingCheckResult = { label: string; passed: boolean; detail: string };

export type TrainingSample = {
  id: string;
  runId: string;
  cycle: number;
  taskId: string;
  taskTitle: string;
  category: TrainingCategory;
  focus: TrainingFocus;
  variantId: string;
  variantName: string;
  startedAt: number;
  durationMs: number;
  firstTokenMs?: number;
  status: "passed" | "failed" | "error";
  score: number;
  passedChecks: number;
  totalChecks: number;
  checks: TrainingCheckResult[];
  answerPreview: string;
  usage: TokenUsage;
  compactUsage?: TokenUsage;
  turns: number;
  toolCalls: number;
  toolErrors: number;
  memoryToolCalls: number;
  dispatchUsed: boolean;
  subtaskCount: number;
  subtaskCompleted: number;
  compacted: boolean;
  compactBeforeTokens: number;
  compactAfterTokens: number;
  compactSavingsRate: number;
  nextStepScore: number;
  error?: string;
};

export type VariantTotals = {
  samples: number;
  passed: number;
  failed: number;
  errors: number;
  scoreSum: number;
  firstTokenSum: number;
  firstTokenCount: number;
  durationSum: number;
  durationMax: number;
  durations: number[];
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  toolCalls: number;
  toolErrors: number;
  memorySamples: number;
  memoryPassed: number;
  memoryToolCalls: number;
  compactionSamples: number;
  compactionTriggered: number;
  compactionSavingsSum: number;
  compactionPassed: number;
  dispatchSamples: number;
  dispatchUsed: number;
  dispatchPassed: number;
  nextStepSum: number;
};

export type VariantStats = {
  variant: TrainingVariant;
  totals: VariantTotals;
  objective: number;
  passRate: number;
  cacheHitRate: number;
  avgDurationMs: number;
  memoryRecallRate: number;
  dispatchUseRate: number;
  dispatchSuccessRate: number;
  compactionSavingsRate: number;
  nextStepScore: number;
  firstSeenAt: number;
  lastSeenAt: number;
};

export type AggregateMetrics = {
  sampleCount: number;
  passCount: number;
  failCount: number;
  errorCount: number;
  passRate: number;
  avgScore: number;
  avgDurationMs: number;
  p95DurationMs: number;
  avgFirstTokenMs: number;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  cacheHitRate: number;
  avgToolCalls: number;
  toolErrorRate: number;
  memorySamples: number;
  memoryRecallRate: number;
  memoryToolCalls: number;
  compactionSamples: number;
  compactionTriggered: number;
  compactionSavingsRate: number;
  compactionPassRate: number;
  dispatchSamples: number;
  dispatchUseRate: number;
  dispatchSuccessRate: number;
  nextStepScore: number;
};

export type OptimizationEvent = {
  at: number;
  cycle: number;
  action: string;
  reason: string;
  bestVariantId?: string;
  bestVariantName?: string;
  objective?: number;
  addedVariantId?: string;
  addedVariantName?: string;
  changes?: string[];
};

export type CodeFixMetrics = {
  objective: number;
  samples: number;
  passRate: number;
  cacheHitRate: number;
  avgDurationMs: number;
  memoryRecallRate: number;
  compactionSavingsRate: number;
  compactionPassRate: number;
  dispatchUseRate: number;
  dispatchSuccessRate: number;
  nextStepScore: number;
};

// 训练循环写入应用代码的策略快照：每次根据会话结果修正代码时记录前后差异。
export type AppliedStrategyProfile = {
  memoryMode: "index" | "full" | "off";
  compactThreshold: number;
  historyWindow: number;
  answerGuidance: "none" | "concise" | "checklist";
  plannerHint: string;
  fast: boolean;
  cycle: number;
  runId: string;
  variantId: string;
  variantName: string;
  objective: number;
  updatedAt: number;
};

// 一次“评估结果 → 修正代码 → 记录验证”的闭环事件。
export type TrainingCodeChange = {
  id: string;
  at: number;
  cycle: number;
  session: string;
  analysis: string;
  changes: string[];
  files: string[];
  verified: boolean;
  metrics: CodeFixMetrics;
  before?: AppliedStrategyProfile;
  after: AppliedStrategyProfile;
};

export type CycleSummary = {
  cycle: number;
  startedAt: number;
  finishedAt: number;
  samples: number;
  passed: number;
  metrics: AggregateMetrics;
  bestVariantId: string;
  bestVariantName: string;
  objective: number;
};

export type TrainingReport = {
  generatedAt: number;
  runId: string;
  modelLabel: string;
  bestVariant: TrainingVariant;
  baselineVariant?: TrainingVariant;
  metrics: AggregateMetrics;
  deltas?: Array<{ label: string; baseline: number; best: number; unit: string; improved: boolean }>;
  recommendations: string[];
  markdown: string;
};

export type TrainingRunRecord = {
  runId: string;
  status: TrainingRunStatus;
  startedAt: number;
  finishedAt?: number;
  durationHours: number;
  modelLabel: string;
  providerName?: string;
  samples: number;
  passed: number;
  bestVariantName?: string;
  bestObjective?: number;
  cacheHitRate?: number;
  avgDurationMs?: number;
  reason?: string;
};

export type TrainingRunStatus = "idle" | "running" | "completed" | "stopped" | "failed";

export type TrainingState = {
  version: 1;
  status: TrainingRunStatus;
  runId: string;
  modelLabel: string;
  providerName?: string;
  durationHours: number;
  maxSamples: number;
  taskIds?: string[];
  startedAt: number;
  updatedAt: number;
  deadlineAt: number;
  finishedAt: number;
  finishedReason?: string;
  lastError?: string;
  cycle: number;
  currentCycleStartedAt: number;
  currentVariantId?: string;
  currentVariantName?: string;
  currentTaskId?: string;
  currentTaskTitle?: string;
  totals: VariantTotals;
  baselineTotals: VariantTotals;
  variantStats: VariantStats[];
  recentSamples: TrainingSample[];
  cycles: CycleSummary[];
  optimizationLog: OptimizationEvent[];
  testedSignatures?: string[];
  autoFixCode?: boolean;
  codeChanges?: TrainingCodeChange[];
  appliedProfile?: AppliedStrategyProfile;
  bestVariantId?: string;
  report?: TrainingReport;
  runHistory: TrainingRunRecord[];
};

export type TrainingSnapshot = {
  enabled: boolean;
  status: TrainingRunStatus;
  directory: string;
  runId: string;
  modelLabel: string;
  providerName?: string;
  durationHours: number;
  maxSamples: number;
  startedAt: number;
  updatedAt: number;
  deadlineAt: number;
  finishedAt: number;
  finishedReason?: string;
  lastError?: string;
  elapsedMs: number;
  remainingMs: number;
  runnerAlive: boolean;
  runnerPid?: number;
  stage: string;
  cycle: number;
  currentVariantId?: string;
  currentVariantName?: string;
  currentTaskId?: string;
  currentTaskTitle?: string;
  progress: {
    samples: number;
    passed: number;
    failed: number;
    errors: number;
    passRate: number;
    cycles: number;
    maxSamples: number;
  };
  metrics: AggregateMetrics;
  variants: VariantStats[];
  bestVariantId?: string;
  bestVariant?: TrainingVariant;
  optimizationLog: OptimizationEvent[];
  autoFixCode: boolean;
  codeChanges: TrainingCodeChange[];
  appliedProfile?: AppliedStrategyProfile;
  strategyFiles: string[];
  recentSamples: TrainingSample[];
  cycles: CycleSummary[];
  tasks: Array<{ id: string; title: string; category: TrainingCategory; focus: TrainingFocus; difficulty: TrainingDifficulty }>;
  report?: TrainingReport;
  runHistory: TrainingRunRecord[];
  storageError?: string;
};

export type TrainingStartInput = {
  apiKey: string;
  baseUrl: string;
  model: string;
  providerName?: string;
  durationHours?: number;
  maxSamples?: number;
  maxCycles?: number;
  taskIds?: string[];
  autoFixCode?: boolean;
};

export type TrainingRuntimeCredentials = {
  apiKey: string;
  baseUrl: string;
  model: string;
};
