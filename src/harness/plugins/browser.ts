import type { Plugin } from "../kernel";
import type { ToolRegistry } from "./tools";

// 内置浏览器测试工具：桌面安装版由主进程驱动隐藏页面，通过 parentPort 与后端桥接。
// 开发链路的独立 Nest 后端没有 parentPort，本插件不注册任何工具。

type ElectronParentPort = {
  postMessage: (message: unknown) => void;
  on: (event: "message", handler: (event: { data: unknown }) => void) => void;
  off?: (event: "message", handler: (event: { data: unknown }) => void) => void;
  removeEventListener?: (event: "message", handler: (event: { data: unknown }) => void) => void;
};

type SnapshotResult = {
  title?: string;
  url?: string;
  text?: string;
  elements?: Array<{ i: number; tag: string; text: string }>;
};

function parentPort(): ElectronParentPort | undefined {
  return (process as { parentPort?: ElectronParentPort }).parentPort;
}

function formatSnapshot(result: SnapshotResult) {
  const lines: string[] = [];
  lines.push(`页面：${result.title || "无标题"}（${result.url || "未知地址"}）`);
  const elements = result.elements || [];
  if (elements.length) {
    lines.push("可交互元素（index: 类型 文本）：");
    for (const element of elements) lines.push(`[${element.i}] ${element.tag} ${element.text || "(无文本)"}`);
  } else {
    lines.push("页面上没有检测到可交互元素。");
  }
  if (result.text) lines.push(`— 可见文本 —\n${result.text}`);
  return lines.join("\n");
}

export const browserPlugin: Plugin = {
  name: "browser-tools",
  description: "内置浏览器：打开页面、读取结构、点击输入与执行断言",
  kind: "tool",
  inject: ["tools"],
  // 仅在桌面安装版（utilityProcess 内）注册；开发链路没有 parentPort，模型不看到这些工具。
  apply(ctx) {
    if (!parentPort()) return;
    const tools = ctx.get<ToolRegistry>("tools");
    const run = (action: string, payload: Record<string, unknown>, signal?: AbortSignal) =>
      bridgeRequest(action, payload, signal);
    const disposables = [
      tools.register({
        name: "browser_navigate",
        description: "打开内置浏览器并加载网页，返回页面标题和地址。测试或复现用户描述的界面问题时使用。",
        parameters: { url: { type: "string", description: "要打开的完整网址（http/https 或本机地址）", required: true } },
        execute: async (args, exec) => {
          const result = await run("navigate", { url: String(args.url || "") }, exec.signal);
          const record = result as { title?: string; url?: string };
          return `已打开：${record.title || "无标题"}（${record.url || ""}）。调用 browser_snapshot 读取页面结构与可交互元素。`;
        },
      }),
      tools.register({
        name: "browser_snapshot",
        description: "读取当前页面的可见文本与可交互元素清单（每项带 index）。点击或输入前先调用本工具获取 index。",
        parameters: {},
        execute: async (_args, exec) => formatSnapshot(await run("snapshot", {}, exec.signal) as SnapshotResult),
      }),
      tools.register({
        name: "browser_click",
        description: "点击页面上 index 对应的元素。index 来自最近的 browser_snapshot。",
        parameters: { index: { type: "number", description: "browser_snapshot 返回的元素 index", required: true } },
        execute: async (args, exec) => {
          const result = await run("click", { index: Number(args.index) }, exec.signal);
          const record = result as { clicked?: string };
          return `已点击 ${record.clicked || "元素"}。如需确认结果请再次 browser_snapshot。`;
        },
      }),
      tools.register({
        name: "browser_type",
        description: "向 index 对应的输入框填写文本，可选提交（回车或表单提交）。",
        parameters: {
          index: { type: "number", description: "browser_snapshot 返回的元素 index", required: true },
          text: { type: "string", description: "要输入的文本", required: true },
          submit: { type: "boolean", description: "输入后是否回车/提交表单" },
        },
        execute: async (args, exec) => {
          const result = await run("type", { index: Number(args.index), text: String(args.text ?? ""), submit: args.submit === true }, exec.signal);
          return result.ok ? "已输入。" : JSON.stringify(result);
        },
      }),
      tools.register({
        name: "browser_evaluate",
        description: "在页面中执行一段 JavaScript 表达式并返回 JSON 结果。用于读取页面状态、断言验证。",
        parameters: { expression: { type: "string", description: "JavaScript 表达式，返回可 JSON 序列化的值", required: true } },
        execute: async (args, exec) => {
          const result = await run("evaluate", { expression: String(args.expression || "") }, exec.signal);
          return JSON.stringify(result);
        },
      }),
      tools.register({
        name: "browser_close",
        description: "关闭内置浏览器页面，释放资源。",
        parameters: {},
        execute: async (_args, exec) => {
          await run("close", {}, exec.signal);
          return "已关闭。";
        },
      }),
    ];
    return () => disposables.forEach((dispose) => dispose());
  },
};

// 独立出来便于携带 signal：桥接实现在此文件底部统一接线。
function bridgeRequest(action: string, payload: Record<string, unknown>, signal?: AbortSignal): Promise<Record<string, unknown>> {
  const port = parentPort();
  if (!port) return Promise.reject(new Error("内置浏览器仅在桌面安装版可用"));
  // 闭包内 TS 不保留窄化，取非空别名。
  const active: ElectronParentPort = port;
  const id = `bx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return new Promise<Record<string, unknown>>((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("浏览器操作超时"));
    }, 25000);
    const onAbort = () => {
      cleanup();
      const error = new Error("Aborted");
      error.name = "AbortError";
      reject(error);
    };
    function cleanup() {
      clearTimeout(timer);
      active.removeEventListener?.("message", onMessage);
      active.off?.("message", onMessage);
      signal?.removeEventListener("abort", onAbort);
    }
    function onMessage(event: { data: unknown }) {
      const message = event?.data as { type?: string; id?: string; ok?: boolean; result?: Record<string, unknown>; error?: string } | undefined;
      if (!message || message.type !== "browser-response" || message.id !== id) return;
      cleanup();
      if (message.ok) resolve(message.result || {});
      else reject(new Error(message.error || "浏览器操作失败"));
    }
    active.on("message", onMessage);
    signal?.addEventListener("abort", onAbort, { once: true });
    active.postMessage({ type: "browser", id, action, payload });
  });
}
