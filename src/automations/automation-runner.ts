import * as fs from "node:fs/promises";
import { throwIfAborted, abortError } from "../harness/abort";
import { runShell } from "../harness/plugins/workspace";
import type { AutomationAction, AutomationMonitor, AutomationResult } from "./automation-types";

const maxLogReadBytes = 256 * 1024;

// 只接受已明确设置的整数秒数，避免无界命令或网络请求。
function timeoutMilliseconds(timeoutSeconds: number) {
  if (!Number.isInteger(timeoutSeconds) || timeoutSeconds < 1 || timeoutSeconds > 300) throw new Error("超时必须为 1～300 的整数秒");
  return timeoutSeconds * 1000;
}

// 保留真实错误原因及网络错误码，使不同故障可以分别通知。
function errorDescription(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const cause = error instanceof Error && "cause" in error ? error.cause : undefined;
  const code = cause && typeof cause === "object" && "code" in cause ? String(cause.code) : "";
  return code ? `${message} (${code})` : message;
}

// 故障仍返回监控状态；相同签名保持安静，日志游标不因失败丢失。
function monitorFailure(kind: "http" | "log", message: string, previous: AutomationMonitor | undefined): AutomationResult {
  const signature = `${kind}:error:${message}`;
  const summary = `${kind === "http" ? "HTTP 检查" : "日志读取"}失败：${message}`;
  return {
    status: "failed", summary, output: summary,
    monitor: { ...previous, signature },
    ...(previous?.signature !== signature ? { notice: { level: "error", summary } as const } : {}),
  };
}

// 命令沿用工作区的进程树管理和 Windows cmd 引号规则，报告真实退出码。
async function executeCommand(action: Extract<AutomationAction, { kind: "command" }>, signal: AbortSignal): Promise<AutomationResult> {
  const timeoutMs = timeoutMilliseconds(action.timeoutSeconds);
  try {
    const result = await runShell(action.command, action.cwd, signal, timeoutMs);
    const status = result.exitCode === 0 ? "succeeded" : "failed";
    const summary = result.exitCode === 0 ? "命令执行成功" : `命令执行失败，退出码 ${result.exitCode}`;
    return { ...result, status, summary, notice: { level: status === "succeeded" ? "info" : "error", summary } };
  } catch (error) {
    throwIfAborted(signal);
    const summary = `命令执行失败：${errorDescription(error)}`;
    return { status: "failed", summary, output: summary, notice: { level: "error", summary } };
  }
}

// 仅检查 GET 响应头，不跟随跳转；超时或停止时中止请求并释放响应体。
async function executeHttp(action: Extract<AutomationAction, { kind: "http" }>, previous: AutomationMonitor | undefined, signal: AbortSignal): Promise<AutomationResult> {
  const timeoutMs = timeoutMilliseconds(action.timeoutSeconds);
  const controller = new AbortController();
  let timedOut = false;
  let response: Response | undefined;
  // 外部停止与内部超时共用请求信号，但保留原因以区分中断和业务失败。
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  try {
    response = await fetch(action.url, { method: "GET", redirect: "manual", signal: controller.signal });
    throwIfAborted(signal);
    if (response.status !== action.expectedStatus) return monitorFailure("http", `状态码 ${response.status}，预期 ${action.expectedStatus}`, previous);
    const summary = `HTTP 状态正常：${response.status}`;
    return {
      status: "succeeded", summary, output: summary, monitor: { signature: "http:ok" },
      ...(previous?.signature && previous.signature !== "http:ok" ? { notice: { level: "recovery", summary: `HTTP 检查已恢复：${response.status}` } as const } : {}),
    };
  } catch (error) {
    throwIfAborted(signal);
    return monitorFailure("http", timedOut ? `请求超时（${action.timeoutSeconds} 秒）` : errorDescription(error), previous);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
    // 不读取响应内容；主动取消未消费的 body，避免连接与后台流继续占用资源。
    await response?.body?.cancel().catch(() => undefined);
    throwIfAborted(signal);
  }
}

// 日志监控文件 I/O 不接受中止信号（open/read 在慢盘或网络盘上可能长期挂起）：
// 整体加固定超时兜底，保证 stop() 与调度器不会被一次慢读取卡死。
const LOG_READ_TIMEOUT_MS = 30_000;

// 给不可中止的异步操作加超时与外部中止两路竞速，完成或失败都释放定时器。
async function withTimeout<T>(operation: () => Promise<T>, label: string, signal: AbortSignal, timeoutMs = LOG_READ_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label}超时`)), timeoutMs);
  });
  const aborted = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(abortError()), { once: true });
  });
  try {
    return await Promise.race([operation(), timeout, aborted]);
  } finally {
    clearTimeout(timer);
  }
}

// 日志首次只建立 EOF 游标，后续按有界字节块检测新增字面关键字。
async function executeLog(action: Extract<AutomationAction, { kind: "log" }>, previous: AutomationMonitor | undefined, signal: AbortSignal): Promise<AutomationResult> {
  const keyword = Buffer.from(action.keyword, "utf8");
  if (!keyword.length) throw new Error("日志关键字不能为空");
  try {
    return await withTimeout(() => readLogMonitor(action, previous, keyword), "日志读取", signal);
  } catch (error) {
    throwIfAborted(signal);
    return monitorFailure("log", errorDescription(error), previous);
  }
}

// 日志读取本体：不再自行捕获异常，超时与中止由外层竞速裁决。
async function readLogMonitor(action: Extract<AutomationAction, { kind: "log" }>, previous: AutomationMonitor | undefined, keyword: Buffer): Promise<AutomationResult> {
  const handle = await fs.open(action.path, "r");
  try {
    const stat = await handle.stat();
      if (!stat.isFile()) throw new Error("监控路径不是普通文件");
      const identity = `${stat.dev}:${stat.ino}:${stat.birthtimeMs}`;
      const cursor = previous?.log;
      let offset = stat.size;
      let tail = Buffer.alloc(0);
      let matched = false;
      let bytesRead = 0;
      if (cursor) {
        // 文件身份变化或缩短后从零读取新文件，旧文件尾部不能参与新内容匹配。
        const continued = cursor.identity === identity && stat.size >= cursor.offset;
        offset = continued ? cursor.offset : 0;
        const tailLength = keyword.length - 1;
        const previousTail = continued && tailLength > 0 ? Buffer.from(cursor.tail, "base64").subarray(-tailLength) : Buffer.alloc(0);
        const buffer = Buffer.alloc(Math.min(maxLogReadBytes, stat.size - offset));
        if (buffer.length) {
          const read = await handle.read(buffer, 0, buffer.length, offset);
          bytesRead = read.bytesRead;
        }
        const combined = Buffer.concat([previousTail, buffer.subarray(0, bytesRead)]);
        // 尾部最多保留关键字字节数减一，完整旧匹配不会被下一轮再次计入。
        matched = bytesRead > 0 && combined.indexOf(keyword) >= 0;
        tail = tailLength > 0 ? combined.subarray(Math.max(0, combined.length - tailLength)) : Buffer.alloc(0);
        offset += bytesRead;
      }
      const summary = !cursor ? "日志监控已从文件末尾开始" : matched ? `日志新增内容匹配关键字：${action.keyword}` : "日志新增内容未匹配关键字";
      const recovered = Boolean(previous?.signature && previous.signature !== "log:ok");
      return {
        status: "succeeded", summary, output: `${summary}；本轮读取 ${bytesRead} 字节`,
        monitor: { signature: "log:ok", log: { identity, offset, tail: tail.toString("base64") } },
        ...(recovered ? { notice: { level: "recovery", summary: `日志读取已恢复；${summary}` } as const } : matched ? { notice: { level: "info", summary } as const } : {}),
      };
  } finally {
    await handle.close();
  }
}

// 执行明确的自动化动作并返回可持久化的结果。
export async function executeAutomationAction(action: AutomationAction, previous: AutomationMonitor | undefined, signal: AbortSignal): Promise<AutomationResult> {
  throwIfAborted(signal);
  switch (action.kind) {
    case "reminder":
      return { status: "succeeded", summary: action.message, output: action.message, notice: { level: "info", summary: action.message } };
    case "command":
      return executeCommand(action, signal);
    case "http":
      return executeHttp(action, previous, signal);
    case "log":
      return executeLog(action, previous, signal);
  }
}
