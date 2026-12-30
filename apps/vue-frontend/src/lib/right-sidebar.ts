// 右侧工具栏可选功能页标识：任务、内置浏览器、内置终端与工作区文件。
export type RightSidebarTool = "tasks" | "browser" | "terminal" | "files";

export const RIGHT_SIDEBAR_TOOLS: readonly RightSidebarTool[] = ["tasks", "browser", "terminal", "files"];

// 校验持久化或外部传入的工具标识，避免未知值破坏侧栏渲染。
export function isRightSidebarTool(value: unknown): value is RightSidebarTool {
  return typeof value === "string" && (RIGHT_SIDEBAR_TOOLS as readonly string[]).includes(value);
}
