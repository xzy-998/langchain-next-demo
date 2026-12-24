import type { ChatItem } from "./chat-types";

// 工具注册名对应的中文动作短语；未收录的工具保留原名，MCP 工具统一按调用 MCP 展示。
const toolVerbs: Record<string, string> = {
  read_file: "读取",
  write_file: "编辑",
  list_files: "搜索文件",
  run_command: "执行命令",
  git_command: "运行 Git",
  git_diff: "查看变更",
  update_plan: "更新计划",
  open_in_editor: "打开",
  run_process_background: "后台启动",
  process_output: "读取进程",
  process_stop: "停止进程",
  browser_navigate: "打开网页",
  browser_snapshot: "读取页面",
  browser_click: "点击页面",
  browser_type: "输入内容",
  browser_evaluate: "执行页面脚本",
  browser_close: "关闭页面",
  read_memory: "读取记忆",
  dispatch_subtasks: "分派子任务",
};

// 把工具注册名转成中文动作短语，工具卡汇总与运行时提示共用。
export function toolVerb(item: Pick<ChatItem, "toolName" | "title">) {
  const name = item.toolName || item.title || "";
  if (name.startsWith("mcp__")) return "调用 MCP";
  return toolVerbs[name] || name || "工具";
}

// 取路径中的文件名部分，避免工具摘要里出现完整长路径。
function basename(path: string) {
  const normalized = path.replace(/\\/g, "/");
  return normalized.split("/").filter(Boolean).pop() || path;
}

// 压成单行并截断过长文本，保持汇总行不换行。
function compact(value: unknown, max = 36) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

// 从工具参数提取一句对象摘要：文件名、命令、搜索词、网址或 MCP 工具名。
export function toolTarget(item: Pick<ChatItem, "toolName" | "title" | "detail">) {
  const detail: Record<string, unknown> = item.detail && typeof item.detail === "object" ? item.detail : {};
  const args: Record<string, unknown> = detail.args && typeof detail.args === "object" ? detail.args as Record<string, unknown> : detail;
  const name = item.toolName || item.title || "";
  const textOf = (value: unknown) => typeof value === "string" ? value.trim() : "";
  if (name === "read_file" || name === "write_file" || name === "open_in_editor") {
    const path = textOf(args.path);
    return path ? basename(path) : "";
  }
  if (name === "run_command" || name === "run_process_background") return compact(args.command ?? args.cmd, 44);
  if (name === "git_command") return compact(args.command, 32);
  if (name === "list_files") {
    const query = textOf(args.query);
    return query ? `“${compact(query, 24)}”` : "";
  }
  if (name === "browser_navigate") return compact(textOf(args.url).replace(/^https?:\/\//, ""), 40);
  if (name === "browser_type") return compact(args.text ?? args.index, 28);
  if (name.startsWith("mcp__")) {
    const parts = name.split("__");
    return compact(parts[parts.length - 1] || name, 28);
  }
  const candidate = [args.path, args.file, args.file_path, args.query, args.url, args.command, args.id, args.pid, args.index]
    .find((value) => typeof value === "string" || typeof value === "number");
  return candidate === undefined ? "" : compact(candidate, 32);
}

// 单个工具卡的一行摘要：动作 + 对象，供汇总行、任务侧栏与导出共用。
export function toolActionSummary(item: Pick<ChatItem, "toolName" | "title" | "detail">) {
  const verb = toolVerb(item);
  const target = toolTarget(item);
  return target ? `${verb} ${target}` : verb;
}

// 连续工具调用汇总标题：一次只显示动作与对象，多次按动作归类计数。
export function toolGroupSummary(items: ChatItem[]) {
  if (items.length === 1) return toolActionSummary(items[0]);
  const counts = new Map<string, number>();
  for (const item of items) {
    const verb = toolVerb(item);
    counts.set(verb, (counts.get(verb) || 0) + 1);
  }
  return [...counts.entries()].map(([verb, count]) => `${verb} ${count} 次`).join(" · ");
}

// 工具耗时格式化：秒级显示“12秒”，超过一分钟显示“1分钟20秒”。
export function formatToolDuration(ms: number) {
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds}秒`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes}分钟${rest}秒` : `${minutes}分钟`;
}

// 会话累计用时格式化：向下取整到秒，依次展示秒、分秒与小时分钟，适合顶栏持续计时。
export function formatSessionDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  if (totalSeconds < 60) return `${totalSeconds}秒`;
  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) {
    const seconds = totalSeconds % 60;
    return seconds ? `${totalMinutes}分${seconds}秒` : `${totalMinutes}分钟`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours}小时${String(minutes).padStart(2, "0")}分` : `${hours}小时`;
}
