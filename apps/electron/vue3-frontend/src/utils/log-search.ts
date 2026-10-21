import errorGuideData from "../../../workbench/error-guides.json";

const errorPattern = /\berror\b|\bfailed\b|\bELIFECYCLE\b|\bblocked\b|拒绝|失败|阻断|报错原因/i;

// 按明确的错误特征解释常见故障，具体规则优先于文件或网络等通用错误。
const errorGuides = errorGuideData.rules.map((item) => ({ ...item, pattern: new RegExp(item.pattern, "i") }));

// 保留异常原文；无法匹配规则时明确说明原因尚未确定，并给出可执行的排查步骤。
export function describeError(error: unknown) {
  const original = error && typeof error === "object" && "message" in error
    ? String(error.message)
    : String(error ?? "未提供错误信息");
  const reason = original.match(/报错原因：([^\r\n]+)/)?.[1];
  const solution = original.match(/解决办法：([^\r\n]+)/)?.[1];
  if (reason && solution) return { original, reason, solution };
  const guide = errorGuides.find((item) => item.pattern.test(original));
  return {
    original,
    reason: guide?.reason || "当前操作未完成，现有错误信息不足以确定具体原因。",
    solution: guide?.solution || "查看原始错误和任务日志，记录触发步骤；先运行环境体检与构建诊断，仍无法解决时导出故障报告供维护者排查。",
  };
}

// 生成弹窗、表单和终端共用的原因、建议及原始错误文本。
export function formatErrorMessage(error: unknown) {
  const detail = describeError(error);
  if (detail.original.includes("报错原因：") && detail.original.includes("解决办法：")) return detail.original;
  return `报错原因：${detail.reason}\n解决办法：${detail.solution}\n原始错误：${detail.original}`;
}

// 将真实诊断报告中的阻断项展开为原因和建议，保留每项的具体检查结果。
export function formatBlockedDiagnostics(items: Array<{ status: string; title: string; actual: string; suggestion: string }>) {
  return items.filter((item) => item.status === "blocked").map((item) => {
    const lines = [`报错原因：${item.title}检查未通过。${item.actual}`];
    lines.push(`解决办法：${item.suggestion || describeError(item.actual).solution}`);
    return lines.join("\n");
  });
}

// 从失败日志末尾寻找明确原因；未知错误和空日志也提供排查步骤，不推测根因。
export function diagnoseTaskLogs(logs: string[]) {
  for (let index = logs.length - 1; index >= 0; index -= 1) {
    if (logs[index].includes("报错原因：") && logs[index].includes("解决办法：")) return { index, ...describeError(logs[index]) };
    for (const line of logs[index].split(/\r?\n/).reverse()) {
      const guide = errorGuides.find((item) => item.pattern.test(line));
      if (guide) return { index, original: line, reason: guide.reason, solution: guide.solution };
    }
  }
  let selected = -1;
  for (let index = logs.length - 1; index >= 0; index -= 1) {
    if (selected < 0 && logs[index].trim()) selected = index;
    if (errorPattern.test(logs[index])) { selected = index; break; }
  }
  return { index: selected, ...describeError(selected >= 0 ? logs[selected] : "任务失败，但未收到错误日志") };
}

// 查找包含搜索词的日志，并保留原始行号用于定位。
export function findLogMatches(logs: string[], query: string) {
  const needle = String(query || "").trim().toLowerCase();
  if (!needle) return [];
  return logs
    .map((line, index) => ({ index, line }))
    .filter((item) => item.line.toLowerCase().includes(needle));
}

// 优先定位可解释的具体错误，避免跳到命令执行失败等汇总行。
export function findLastErrorIndex(logs: string[]) {
  for (let index = logs.length - 1; index >= 0; index -= 1) {
    if (errorGuides.some((item) => item.pattern.test(logs[index]))) return index;
  }
  for (let index = logs.length - 1; index >= 0; index -= 1) {
    if (errorPattern.test(logs[index] || "")) return index;
  }
  return -1;
}
