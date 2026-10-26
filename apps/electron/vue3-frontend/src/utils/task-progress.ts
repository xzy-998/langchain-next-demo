export interface taskProgressHint {
  pattern: RegExp;
  percent: number;
}

const buildLogHints: taskProgressHint[] = [
  { pattern: /构建前诊断|正在检查项目/, percent: 10 },
  { pattern: /依赖检查|npm install|added \d+ package/i, percent: 18 },
  { pattern: /正在准备|正在构建|准备应用/, percent: 28 },
  { pattern: /正在生成精简|electron-builder|win-unpacked/, percent: 48 },
  { pattern: /正在压缩|生成资源/, percent: 58 },
  { pattern: /编译安装包|makensis|Processing pages/i, percent: 72 },
  { pattern: /安装包与 latest\.yml|安装包已生成|产物与元数据验证/, percent: 92 },
];

const commandLogHints: taskProgressHint[] = [
  { pattern: /网络检查|npm install|added \d+ package/i, percent: 18 },
  { pattern: /vite build|vue-cli-service build|webpack|正在构建/, percent: 40 },
  { pattern: /electron-builder|packaging|win-unpacked/, percent: 70 },
  { pattern: /App running at|窗口已打开|可视化打包页面准备完成/, percent: 90 },
];

const buildStepPercents: Record<string, number> = {
  diagnostics: 10,
  dependencies: 18,
  "business-build": 28,
  "package-build": 36,
  "artifact-validation": 92,
};

// 按提示词提升进度；无匹配时只要有新日志就轻微前进，避免进度条一直停住。
export function advanceTaskProgress(currentPercent: number, message: string, hints: taskProgressHint[]) {
  const text = String(message || "").trim();
  if (!text) return currentPercent;
  let nextPercent = currentPercent;
  for (const hint of hints) {
    if (hint.pattern.test(text)) nextPercent = Math.max(nextPercent, hint.percent);
  }
  if (nextPercent === currentPercent && currentPercent < 90) nextPercent = Math.min(90, currentPercent + 1);
  return Math.min(100, nextPercent);
}

// 根据构建日志更新进度，不覆盖 NSIS 已经给出的更高百分比。
export function resolveBuildLogProgress(currentPercent: number, message: string) {
  return advanceTaskProgress(currentPercent, message, buildLogHints);
}

// 根据编排步骤给出稳定进度下限。
export function resolveBuildStepProgress(currentPercent: number, stepId: string, status: string) {
  if (status === "success" && stepId === "artifact-validation") return Math.max(currentPercent, 100);
  if (status !== "running") return currentPercent;
  return Math.max(currentPercent, buildStepPercents[stepId] || 8);
}

// 根据命令日志更新命令中心进度条。
export function resolveCommandProgress(currentPercent: number, message: string) {
  return advanceTaskProgress(currentPercent, message, commandLogHints);
}
