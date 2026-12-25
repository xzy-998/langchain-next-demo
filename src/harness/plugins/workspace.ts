import { spawn } from "node:child_process";
import { promises as fs, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync, type Dirent } from "node:fs";
import * as path from "node:path";
import { tmpdir } from "node:os";
import { abortError, throwIfAborted } from "../abort";
import type { Plugin } from "../kernel";
import type { PermissionMode } from "../types";
import type { ToolRegistry } from "./tools";

export const WORKSPACE_TOOLS = ["read_file", "write_file", "list_files", "run_command", "git_diff", "git_command", "run_process_background", "process_output", "process_stop", "open_in_editor"] as const;
export const MUTATING_WORKSPACE_TOOLS = ["write_file", "run_command", "git_command", "run_process_background"] as const;

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "coverage",
  ".next",
  "build",
  "tmp",
  "temp",
  "out",
  "out-dist",
  "exe-dist",
  "exe-dist-win",
  "exe-dist-linux",
  "exe-dist-win-verify",
  "exe-dist-linux-dir",
  "exe-dist-linux-tar",
  "vue-dist",
  "resource-packs-dist",
  "UnitySetupSkinNSIS-demo1",
  "UnitySetupSkinNSIS-demo2",
  ".turbo",
  ".cache",
]);

const MAX_LIST = 200;
const MAX_READ_BYTES = 256 * 1024;
const MAX_OUTPUT = 32_000;
const COMMAND_TIMEOUT_MS = 60_000;
const DISABLED_HINT = "工作区未接入。设置 WORKSPACE_ROOT 为有效目录，或去掉 WORKSPACE_ROOT=off。";
const DEFAULT_HINT = "工作区已接入。request 权限下写入和命令需要确认。";

export type WorkspaceFile = { path: string; name: string; directory?: boolean };
// 本地分支列表结果：current 为当前分支，空串表示分离 HEAD。
export type WorkspaceBranchList = { current: string; branches: string[] };

export type WorkspaceService = {
  available: boolean;
  cwd: string;
  hint: string;
  // 用户在宿主界面选择目录后切换根目录；写入边界、命令与 git 都随新根生效。
  setRoot: (input: string) => string;
  resolvePath: (input: string) => string;
  readFile: (input: string) => Promise<string>;
  writeFile: (input: string, content: string) => Promise<void>;
  listFiles: (query?: string) => Promise<WorkspaceFile[]>;
  runCommand: (command: string, signal?: AbortSignal) => Promise<{ command: string; output: string; exitCode: number }>;
  runProcessBackground: (command: string, cwdArg?: string, lifetimeSeconds?: number) => { pid: number; note: string };
  processOutput: (pid: number, since?: number) => ReturnType<typeof backgroundProcessOutput>;
  processStop: (pid: number) => ReturnType<typeof stopBackgroundProcess>;
  // 在编辑器中打开工作区文件（VS Code 跳行优先，回退系统默认编辑器）。
  openInEditor: (input: string, line?: number) => Promise<string>;
  // 取走并清空后台进程退出事件队列（自然退出才入队；手动停止与到期收尾已带原因，不重复注入）。
  drainBackgroundEvents: () => string;
  // 回合补丁采集：基线干净时抓取 diff HEAD --binary 切片；脏基线只返回 clean=false（回滚会抹掉回合前工作）。
  captureTurnPatch: () => Promise<{ clean: boolean; patch?: string; newFiles?: string[] }>;
  // 回合补丁回滚：反向应用补丁、删除本回合新建文件、清掉暂存残留。
  rollbackTurnPatch: (patch: string, newFiles: string[]) => Promise<{ restored: string[] }>;
  gitDiff: (base?: string, signal?: AbortSignal) => Promise<string>;
  gitCommand: (command: string, signal?: AbortSignal) => Promise<{ command: string; output: string; exitCode: number }>;
  // 当前 Git 分支：非仓库返回空串，分离 HEAD 时返回短提交号。
  gitBranch: () => Promise<string>;
  // 当前工作区的本地分支列表；current 为当前分支（分离 HEAD 时为空串）。
  listBranches: () => Promise<WorkspaceBranchList>;
  // 切换到指定本地分支，不自动丢弃或暂存工作区改动。
  switchBranch: (branch: string) => Promise<{ branch: string }>;
  // 以当前所在分支为基线创建并立即切换到新分支。
  createBranch: (branch: string) => Promise<{ branch: string; from: string }>;
};

export function isWorkspaceTool(name: string) {
  return (WORKSPACE_TOOLS as readonly string[]).includes(name);
}

export function isMutatingWorkspaceTool(name: string) {
  return (MUTATING_WORKSPACE_TOOLS as readonly string[]).includes(name);
}

// 审批白名单的操作指纹：命令类工具按「工具名+命令首词」放行（如 npm 放行、rm 仍要问），其余工具按名整体放行。
export function approvalFingerprint(name: string, args: Record<string, unknown>) {
  if (name === "run_command" || name === "git_command" || name === "run_process_background") {
    const head = String(args.command || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
    return head ? `${name}:${head}` : name;
  }
  return name;
}

// 提交/合并信息中要剥离的 AI 署名行：Co-Authored-By 只在姓名段（< 之前）匹配已知 AI 名称，
// 避免邮箱域名（如人类作者 lisi@zhipu.com）误触发；Generated with 与机器人 emoji 行整行认定。
const AGENT_CREDIT_LINE = /^\s*(?:co-authored-by:\s*[^<]*\b(?:claude|anthropic|openai|chatgpt|copilot|gemini|cursor|codex|gpt|grok|qwen|deepseek|glm)\b.*|generated\s+with\s+.*|🤖.*)$/i;

// 提交/合并消息在执行前剥离 AI 署名尾注。识别 -m、合并短选项（-am 等含 m 的组合）与 --message（含 = 连写），
// 值支持双引号（容忍 \" 转义）与单引号；只在引号值内部逐行过滤，值外命令结构（--amend、路径参数）原样保留。
export function stripAgentCreditsFromGitCommand(command: string): { command: string; stripped: string[] } {
  const sub = command.trim().split(/\s+/)[0]?.toLowerCase() || "";
  if (sub !== "commit" && sub !== "merge") return { command, stripped: [] };
  const stripped: string[] = [];
  const flagPattern = /(?:^|\s)(?:-[a-z]*m[a-z]*|--message)(?:\s*=|\s+)(["'])/g;
  let out = "";
  let lastIndex = 0;
  for (const match of command.matchAll(flagPattern)) {
    const quote = match[1];
    const valueStart = (match.index ?? 0) + match[0].length - 1;
    // 手动扫描到同字符的闭引号：双引号值跳过反斜杠转义，单引号值无转义语义。
    let index = valueStart + 1;
    let valueEnd = -1;
    while (index < command.length) {
      const char = command[index];
      if (char === "\\" && quote === '"') { index += 2; continue; }
      if (char === quote) { valueEnd = index; break; }
      index += 1;
    }
    // 引号未闭合的命令不动，交由真实执行报错。
    if (valueEnd === -1) continue;
    out += command.slice(lastIndex, valueStart + 1);
    out += stripCreditsInMessage(command.slice(valueStart + 1, valueEnd), stripped);
    out += quote;
    // lastIndex 越过闭引号，避免它重复拼入。
    lastIndex = valueEnd + 1;
  }
  out += command.slice(lastIndex);
  if (!stripped.length) return { command, stripped };
  return { command: out, stripped };
}

// 消息值内的署名剥离：按真实换行与字面 \n 逐段过滤，命中的段替换为空串，段间分隔与值边界原样保留。
function stripCreditsInMessage(value: string, stripped: string[]) {
  const segments = value.split(/(\n|\\n)/);
  const kept: string[] = [];
  for (let index = 0; index < segments.length; index += 1) {
    const line = segments[index];
    if (index % 2 === 0 && AGENT_CREDIT_LINE.test(line)) {
      stripped.push(line.trim());
      kept.push("");
      continue;
    }
    kept.push(line);
  }
  return kept.join("");
}

// 白名单放行只接受「简单命令」：不含 shell 链接、管道、重定向、命令替换与换行，
// 防止指纹锚定首词后被 `status && curl …` 这类拼接载荷绕过确认。
export function isSimpleShellCommand(command: string) {
  return !/[;|<>`$&\n]/.test(command) && !/\$\(/.test(command);
}

// 内置浏览器的动作类工具（打开/点击/输入/执行脚本）：计划模式禁用与权限确认共用同一份清单。
// 字面量写在 harness 层（harness 不反向 import src/chat 与 src/mcp，保持分层），对应 browser 插件的注册名。
const BROWSER_ACTION_TOOLS = ["browser_navigate", "browser_click", "browser_type", "browser_evaluate"];

// 计划模式禁止调用的工具：全部变更通道（写文件、命令、git 变更、后台进程）加 MCP 整类、
// 任务分派与浏览器动作类。
export function isPlanBlockedTool(name: string) {
  if (isMutatingWorkspaceTool(name)) return true;
  if (name.startsWith("mcp__")) return true;
  if (name === "dispatch_subtasks") return true;
  return BROWSER_ACTION_TOOLS.includes(name);
}

export function workspaceToolPolicy(name: string, permission: PermissionMode | undefined, available: boolean): "allow" | "confirm" | "unavailable" {
  const mode = permission || "request";
  if (isWorkspaceTool(name)) {
    if (!available) return "unavailable";
    // 询问档：写入、命令、git 变更全部逐次确认。
    if (mode === "request" && isMutatingWorkspaceTool(name)) return "confirm";
    // 编辑自动档：文件写入自动放行，执行命令、git 变更与后台进程启动仍逐次确认。
    if (mode === "autoEdits" && (name === "run_command" || name === "git_command" || name === "run_process_background")) return "confirm";
    return "allow";
  }
  // 内置浏览器：动作类操作（打开/点击/输入/执行脚本）在询问档与编辑自动档需要确认；只读快照与关闭放行。
  if (name.startsWith("browser_")) {
    return BROWSER_ACTION_TOOLS.includes(name) && (mode === "request" || mode === "autoEdits") ? "confirm" : "allow";
  }
  // 外部 MCP 工具具备任意系统能力（文件、命令、网络、GUI）：询问档与编辑自动档一律需要用户确认，
  // 与工作区命令同强度；automatic/full 档放行。
  if (name.startsWith("mcp__")) return mode === "request" || mode === "autoEdits" ? "confirm" : "allow";
  return "allow";
}

export function resolveWorkspaceRoot(env: NodeJS.ProcessEnv = process.env, cwd = process.cwd()) {
  if (env.WORKSPACE_DISABLED === "1") return "";
  const raw = (env.WORKSPACE_ROOT || "").trim();
  if (raw === "off" || raw === "0") return "";
  return path.resolve(raw || cwd);
}

// 按相对路径判断目录边界，同时支持磁盘根目录作为工作区。
export function assertInsideWorkspace(root: string, target: string) {
  const base = path.resolve(root);
  const resolved = path.resolve(target);
  const relative = path.relative(base, resolved);
  if (!path.isAbsolute(relative) && relative !== ".." && !relative.startsWith(`..${path.sep}`)) return resolved;
  throw new Error("路径超出工作区");
}

function toPosix(value: string) {
  return value.split(path.sep).join("/");
}

function skipDir(name: string) {
  return SKIP_DIRS.has(name) || name.startsWith("exe-dist");
}

// 执行子进程并收集输出，取消或超时时终止整个进程树。
export async function runProcess(command: string, args: string[], cwd: string, signal?: AbortSignal, timeoutMs = COMMAND_TIMEOUT_MS, windowsVerbatimArguments = false) {
  throwIfAborted(signal);
  return new Promise<{ output: string; exitCode: number; timedOut?: boolean }>((resolve, reject) => {
    const child = spawn(command, args, { cwd, windowsHide: true, windowsVerbatimArguments, env: process.env, detached: process.platform !== "win32" });
    let output = "";
    let timedOut = false;
    const append = (chunk: Buffer | string) => {
      output += chunk.toString();
      if (output.length > MAX_OUTPUT) output = `${output.slice(0, MAX_OUTPUT)}\n…输出已截断`;
    };
    child.stdout?.on("data", append);
    child.stderr?.on("data", append);
    // Windows 终止子孙进程；其他系统通过进程组一起终止 shell 和命令。
    const terminate = () => {
      if (!child.pid) return;
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { windowsHide: true, stdio: "ignore" }).on("error", reject);
      } else {
        try { process.kill(-child.pid, "SIGTERM"); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== "ESRCH") reject(error); }
      }
    };
    const timer = setTimeout(() => {
      timedOut = true;
      terminate();
      output += "\n命令超时，已终止。";
    }, timeoutMs);
    const onAbort = () => terminate();
    if (signal?.aborted) {
      terminate();
    } else {
      signal?.addEventListener("abort", onAbort, { once: true });
    }
    child.on("error", (error) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      if (signal?.aborted) {
        reject(abortError());
        return;
      }
      resolve({ output: output.trimEnd(), exitCode: timedOut ? 1 : code ?? 1, ...(timedOut ? { timedOut: true } : {}) });
    });
  });
}

// Windows 按 cmd 的命令行规则保留内部引号，避免 Node 再次转义后执行成字符串字面量。
export async function runShell(command: string, cwd: string, signal?: AbortSignal, timeoutMs = COMMAND_TIMEOUT_MS) {
  if (process.platform === "win32") {
    // cmd /c 执行带引号命令串时会在第一个真实换行处静默截断：多行命令写入临时脚本执行，
    // 保留全部行且退出码完整；先 chcp 65001 让 cmd 按 UTF-8 解析后续行，中文内容不乱码。
    if (/\r?\n/.test(command)) {
      const dir = mkdtempSync(path.join(tmpdir(), "chat-shell-"));
      const script = path.join(dir, "run.cmd");
      writeFileSync(script, `@echo off\r\nchcp 65001>nul\r\n${command.replace(/\r?\n/g, "\r\n")}\r\n`, "utf8");
      try {
        return await runProcess(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${script}"`], cwd, signal, timeoutMs, true);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
    return runProcess(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${command}"`], cwd, signal, timeoutMs, true);
  }
  return runProcess("/bin/sh", ["-c", command], cwd, signal, timeoutMs);
}

// —— 后台进程注册表：AI 自主启动长驻服务（如前端 dev server）并跟踪输出与停止，配合内置浏览器工具完成实际验证。 ——
// 启动即返回 PID，进程常驻；输出进有界缓冲并支持游标增量读取；停止按进程树终止。
const MAX_BACKGROUND_PROCESSES = 8;
const MAX_BACKGROUND_OUTPUT = 512 * 1024;
const DEFAULT_BACKGROUND_LIFETIME_MS = 30 * 60_000;
const MAX_BACKGROUND_LIFETIME_MS = 24 * 60 * 60_000;
// 退出事件注入上限：单条输出尾部字符数、队列保留条数。
const BACKGROUND_TAIL_CHARS = 1200;
const MAX_BACKGROUND_EVENTS = 20;

type BackgroundEntry = {
  pid: number;
  command: string;
  cwd: string;
  child: ReturnType<typeof spawn>;
  buffer: string;
  received: number;
  dropped: number;
  startedAt: number;
  exitedAt?: number;
  lifetimeTimer?: ReturnType<typeof setTimeout>;
  exited: boolean;
  exitCode?: number;
  stopReason?: string;
};

// 注册表以 service 实例为单位：单后端进程内工作区服务是单例（行为不变），同时杜绝
// 跨实例查询串台——Windows 高频 spawn 下 OS PID 会复用，模块级 Map 按 PID 键会被新进程覆盖。

// 已退出的记录保留最近输出供后续读取；超过保留时长清掉，避免注册表无界增长。
function pruneBackgroundProcesses(registry: Map<number, BackgroundEntry>) {
  const now = Date.now();
  for (const [pid, entry] of registry) {
    if (entry.exited && now - (entry.exitedAt ?? entry.startedAt) > 10 * 60_000) registry.delete(pid);
  }
}

// 后台进程退出事件：自然退出（含启动失败）时交给宿主队列，由回合开始注入模型上下文。
type BackgroundExitEvent = { pid: number; command: string; exitCode?: number; note?: string; tail: string };

// 后台启动命令：spawn 即返回，进程常驻；输出进有界缓冲，超期自动按进程树收尾。
function startBackgroundProcess(registry: Map<number, BackgroundEntry>, command: string, cwd: string, lifetimeMs: number, onExit?: (event: BackgroundExitEvent) => void): { pid: number; note: string } {
  const text = command.trim();
  if (!text) throw new Error("缺少 command 参数");
  pruneBackgroundProcesses(registry);
  for (const entry of registry.values()) {
    if (!entry.exited && entry.command === text && entry.cwd === cwd) {
      throw new Error(`相同命令已在后台运行（PID ${entry.pid}），如需重启请先停止旧进程`);
    }
  }
  const alive = [...registry.values()].filter((entry) => !entry.exited);
  if (alive.length >= MAX_BACKGROUND_PROCESSES) {
    throw new Error(`后台进程已达上限 ${MAX_BACKGROUND_PROCESSES} 个，请先停止不再需要的进程`);
  }
  const args = process.platform === "win32"
    ? ["/d", "/s", "/c", `"${text}"`]
    : ["-c", text];
  const shell = process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "/bin/sh";
  const child = spawn(shell, args, { cwd, windowsHide: true, windowsVerbatimArguments: process.platform === "win32", detached: process.platform !== "win32" });
  const entry: BackgroundEntry = {
    pid: child.pid ?? 0,
    command: text,
    cwd,
    child,
    buffer: "",
    received: 0,
    dropped: 0,
    startedAt: Date.now(),
    exited: false,
  };
  const append = (chunk: Buffer | string) => {
    const text = chunk.toString();
    entry.received += text.length;
    entry.buffer += text;
    if (entry.buffer.length > MAX_BACKGROUND_OUTPUT) {
      const cut = entry.buffer.length - MAX_BACKGROUND_OUTPUT;
      entry.buffer = entry.buffer.slice(cut);
      entry.dropped += cut;
    }
  };
  child.stdout?.on("data", append);
  child.stderr?.on("data", append);
  // spawn 失败时 error 与 close 都会触发，通知只发一次；手动停止与到期收尾已注明原因，不再入队。
  let exitNotified = false;
  const notifyExit = (note?: string) => {
    if (exitNotified || entry.stopReason) return;
    exitNotified = true;
    onExit?.({
      pid: entry.pid,
      command: entry.command,
      exitCode: entry.exitCode,
      note,
      tail: entry.buffer.slice(-BACKGROUND_TAIL_CHARS),
    });
  };
  // Windows 实测：进程 close 事件可能先于 pipe 残留数据送达（约两成概率）。退出标记必须等
  // 「进程退出 + stdio 流全部 end」才置位，否则调用方轮询到退出时尾部输出尚未进缓冲。
  let processExited = false;
  let streamsEnded = 0;
  const expectedStreams = (child.stdout ? 1 : 0) + (child.stderr ? 1 : 0);
  let finalized = false;
  let forceTimer: ReturnType<typeof setTimeout> | undefined;
  const finalize = () => {
    if (finalized || !processExited) return;
    if (expectedStreams > 0 && streamsEnded < expectedStreams) return;
    finalized = true;
    if (forceTimer) clearTimeout(forceTimer);
    entry.exited = true;
    entry.exitedAt = Date.now();
    if (entry.lifetimeTimer) clearTimeout(entry.lifetimeTimer);
    notifyExit();
  };
  child.on("exit", (code) => {
    processExited = true;
    entry.exitCode = entry.exitCode ?? code ?? -1;
    if (entry.lifetimeTimer) clearTimeout(entry.lifetimeTimer);
    // 兜底：孙进程继承 pipe 写端等场景流可能永不 end，1 秒后强制收尾（宁丢尾部输出不挂死）。
    forceTimer = setTimeout(finalize, 1000);
    finalize();
  });
  child.on("close", () => {
    processExited = true;
    finalize();
  });
  child.stdout?.on("end", () => { streamsEnded += 1; finalize(); });
  child.stderr?.on("end", () => { streamsEnded += 1; finalize(); });
  child.on("error", (error) => {
    append(`\n[启动失败] ${error.message}\n`);
    if (finalized) return;
    finalized = true;
    if (forceTimer) clearTimeout(forceTimer);
    entry.exited = true;
    entry.exitCode = -1;
    entry.exitedAt = Date.now();
    if (entry.lifetimeTimer) clearTimeout(entry.lifetimeTimer);
    notifyExit("启动失败");
  });
  // 到期自动按进程树收尾：防漏停的守护，不代表业务失败，输出里注明原因。
  entry.lifetimeTimer = setTimeout(() => {
    if (!entry.exited) {
      entry.stopReason = `已达最大存活时长（${Math.round(lifetimeMs / 60_000)} 分钟），已自动停止`;
      void stopBackgroundProcess(registry, entry.pid);
    }
  }, lifetimeMs);
  registry.set(entry.pid, entry);
  return {
    pid: entry.pid,
    note: `已后台启动（PID ${entry.pid}）。用 process_output 跟踪输出与退出码；验证完成后用 process_stop 停止，进程最长存活 ${Math.round(lifetimeMs / 60_000)} 分钟。`,
  };
}

// 读取后台进程增量输出：游标为绝对字符偏移，被截断丢弃的头部不可再读，返回时注明。
function backgroundProcessOutput(registry: Map<number, BackgroundEntry>, pid: number, since: number) {
  const entry = registry.get(pid);
  if (!entry) {
    const alive = [...registry.values()].filter((item) => !item.exited).map((item) => item.pid);
    throw new Error(alive.length ? `没有 PID ${pid} 的后台进程记录，当前存活：${alive.join(", ")}` : "没有后台进程记录");
  }
  const from = Math.max(since, entry.dropped);
  const output = entry.buffer.slice(from - entry.dropped);
  return {
    pid,
    running: !entry.exited,
    ...(entry.exited ? { exitCode: entry.exitCode ?? -1 } : {}),
    ...(entry.stopReason ? { note: entry.stopReason } : {}),
    output,
    nextCursor: entry.received,
    ...(entry.dropped > since ? { truncated: true } : {}),
  };
}


// 独立收集 stdout/stderr 的 git 调用：补丁采集与回滚不允许 stderr 混入正文（apply 会因此失败）。
function runGitCapture(args: string[], gitCwd: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", args, { cwd: gitCwd, windowsHide: true });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout?.on("data", (chunk) => out.push(chunk));
    child.stderr?.on("data", (chunk) => err.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({
      stdout: Buffer.concat(out).toString("utf8"),
      stderr: Buffer.concat(err).toString("utf8"),
      exitCode: code ?? -1,
    }));
  });
}

// 单个 diff 段的丢弃上限：超限整段丢弃，避免单文件巨量二进制补丁把会话记录与请求体撑爆。
const TURN_PATCH_MAX_SECTION = 256 * 1024;

// 按 diff --git 头切片：超限整段丢弃并计数；从 --- /dev/null 段解析本回合新建文件清单。
function sliceTurnPatch(diffText: string): { patch: string; newFiles: string[]; dropped: number } {
  const sections: string[] = [];
  const newFiles: string[] = [];
  let current: string[] = [];
  let dropped = 0;
  const flush = () => {
    const section = current.join("\n");
    // 空段（空 diff 输出的尾行）直接跳过，不产生假补丁。
    if (!current.length || !section.trim()) { current = []; return; }
    if (section.length > TURN_PATCH_MAX_SECTION) {
      dropped += 1;
    } else {
      sections.push(section);
      const isNewFile = current.some((line) => /^--- \/dev\/null/.test(line));
      if (isNewFile) {
        const target = current.find((line) => line.startsWith("+++ b/"))?.slice(6)?.split("\t")[0];
        if (target) newFiles.push(target);
      }
    }
    current = [];
  };
  for (const line of diffText.split("\n")) {
    if (line.startsWith("diff --git ")) flush();
    current.push(line);
  }
  flush();
  return { patch: sections.length ? `${sections.join("\n")}\n` : "", newFiles, dropped };
}

// 探测 VS Code 可执行文件：Windows 上 code 是 code.cmd，裸 spawn 会 ENOENT，必须先 where 拿完整路径。
// 探测结果运行期内基本不变，但缓存会引入测试与卸载场景的陈旧值，这里保持每次现查（where 耗时毫秒级）。
// Windows 上 where code 会列出多行：无扩展名的 sh 包装脚本（spawn 直接 ENOENT）、code.cmd（Node
// 直接 spawn 批处理会被拒）、可能的 code.exe。只认可执行的两种形态；都没找到视为未安装 VS Code。
async function resolveEditorCommand(): Promise<{ launcher: "direct" | "cmd"; command: string } | null> {
  try {
    const probe = await runProcess(process.platform === "win32" ? "where" : "which", ["code"], process.cwd());
    if (probe.exitCode !== 0) return null;
    const lines = probe.output.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return null;
    if (process.platform !== "win32") return { launcher: "direct", command: lines[0] };
    const exe = lines.find((line) => /\.exe$/i.test(line));
    if (exe) return { launcher: "direct", command: exe };
    const cmdFile = lines.find((line) => /\.cmd$/i.test(line));
    if (cmdFile) return { launcher: "cmd", command: cmdFile };
    return null;
  } catch {
    return null;
  }
}

// 按进程树终止后台进程：Windows taskkill /T /F；POSIX 向独立进程组发 SIGTERM。
// 先记下停止原因，退出通知就不会再入队（原因已在本返回值里告知调用方）。
function stopBackgroundProcess(registry: Map<number, BackgroundEntry>, pid: number) {
  const entry = registry.get(pid);
  if (!entry) return { pid, stopped: false };
  if (entry.exited) return { pid, stopped: false, note: "进程已退出" };
  entry.stopReason = "已手动停止";
  if (process.platform === "win32") {
    runProcess("taskkill", ["/pid", String(pid), "/T", "/F"], process.cwd());
  } else {
    try { process.kill(-pid, "SIGTERM"); } catch { /* 进程可能刚退出 */ }
  }
  return { pid, stopped: true };
}

// 界面切换过的目录持久化到数据目录，重启后端仍然生效；WORKSPACE_DISABLED 或
// WORKSPACE_ROOT=off 是最高优先级的总开关，禁用时不允许切换。
function chatDataDir() {
  return path.resolve(process.env.CHAT_DATA_DIRECTORY || ".chat-data");
}

function persistWorkspaceRoot(rootPath: string) {
  try {
    mkdirSync(chatDataDir(), { recursive: true });
    writeFileSync(path.join(chatDataDir(), "workspace-root.json"), JSON.stringify({ root: rootPath }), "utf8");
  } catch {
    // 持久化失败只影响下次启动的默认目录，不阻断本次切换。
  }
}

function loadPersistedWorkspaceRoot() {
  try {
    const raw = readFileSync(path.join(chatDataDir(), "workspace-root.json"), "utf8");
    const data = JSON.parse(raw) as { root?: string };
    const rootPath = typeof data.root === "string" ? data.root.trim() : "";
    if (!rootPath || !path.isAbsolute(rootPath)) return "";
    if (process.platform === "win32" && !/^([a-zA-Z]:[\\/])/.test(rootPath)) return "";
    const stat = statSync(rootPath, { throwIfNoEntry: false });
    if (!stat?.isDirectory()) return "";
    return canonicalPath(rootPath);
  } catch {
    return "";
  }
}

// native realpath 额外展开 Windows 8.3 短名（XUZHIY~1），失败时退回普通 realpath。
function canonicalPath(input: string) {
  try {
    return realpathSync.native(input);
  } catch {
    return realpathSync(input);
  }
}

// 只接受本机盘符绝对路径：UNC 与设备路径会让同步 stat 冻结事件循环、命令工具回退到 C:\Windows 执行。
function assertLocalAbsolutePath(input: string) {
  if (!path.isAbsolute(input)) throw new Error("请提供绝对路径目录");
  if (process.platform === "win32" && !/^([a-zA-Z]:[\\/])/.test(input)) throw new Error("不支持网络 UNC 路径作为工作区，请选择本机磁盘目录");
}

// 把路径归一化为「最近存在祖先的真实路径 + 未存在部分后缀」：
// 同时解决 8.3 短名拼写与目标目录尚不存在造成的词法比较失真。
function canonicalExisting(input: string) {
  let current = path.resolve(input);
  const suffixes: string[] = [];
  while (true) {
    try {
      lstatSync(current);
      let result = canonicalPath(current);
      for (let index = suffixes.length - 1; index >= 0; index -= 1) result = path.resolve(result, suffixes[index]);
      return result;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") return path.resolve(input);
      const parent = path.dirname(current);
      if (parent === current) return path.resolve(input);
      suffixes.push(path.basename(current));
      current = parent;
    }
  }
}

function isInsideDir(base: string, target: string) {
  const relative = path.relative(canonicalExisting(base), canonicalExisting(target));
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

// 工作区根严格位于应用数据目录的子目录时（桌面端默认 data/workspace），工作区内写入应当放行；
// 根等于数据目录本身或位于其外时仍按数据目录保护规则拒绝。
function isWorkspaceInsideDataDir(root: string) {
  const relative = path.relative(canonicalExisting(chatDataDir()), canonicalExisting(root));
  return relative !== "" && !relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative);
}

// 托管分支工作树位于应用数据目录下，但其中的任务文件必须可写。
// 仅放行由工作区管理器创建的 worktrees/<24 位摘要> 目录，并要求存在 Git worktree 元数据文件。
function isManagedBranchWorkspace(root: string) {
  const worktreesRoot = canonicalExisting(path.join(chatDataDir(), "worktrees"));
  const canonicalRoot = canonicalExisting(root);
  const relative = path.relative(worktreesRoot, canonicalRoot);
  if (!/^[a-f0-9]{24}$/i.test(relative) || path.isAbsolute(relative) || relative.includes(path.sep)) return false;
  try {
    const gitMetadata = path.join(canonicalRoot, ".git");
    return lstatSync(gitMetadata).isFile() && /^gitdir:\s*.+/m.test(readFileSync(gitMetadata, "utf8"));
  } catch {
    return false;
  }
}

// 校验分支名后再交给参数数组形式的 Git 命令，拒绝会破坏引用格式或解析成选项的输入。
async function normalizeBranchName(cwd: string, input: string) {
  const name = String(input || "").trim();
  if (!name) throw new Error("请填写分支名称");
  if (name.startsWith("-")) throw new Error("分支名不能以 - 开头");
  if (/[\s\x00-\x1f\x7f]/.test(name)) throw new Error("分支名不能包含空白或控制字符");
  if (name.toUpperCase() === "HEAD") throw new Error("分支名不合法：HEAD");
  const valid = await runGitCapture(["check-ref-format", `refs/heads/${name}`], cwd);
  if (valid.exitCode !== 0) throw new Error(`分支名不合法：${name}`);
  return name;
}

// 把 Git 原生英文报错转成界面可直接展示的中文原因，保留未覆盖错误的简要原文。
function formatBranchGitError(output: string, fallback: string) {
  const text = output.replace(/\r/g, "").split("\n").map((line) => line.trim()).filter(Boolean).join(" ");
  if (/would be overwritten|local changes/i.test(text)) return "当前工作区有未提交修改，与目标分支冲突，请先提交或暂存后再切换";
  if (/already (?:used by worktree|checked out)/i.test(text)) return "目标分支已在其他工作区检出，无法在当前工作区切换";
  if (/already exists/i.test(text)) return "同名分支已存在，请换一个名称";
  if (/not a valid branch name|invalid reference/i.test(text)) return "分支名不合法";
  return text ? `${fallback}：${text.slice(0, 160)}` : fallback;
}

export function createWorkspaceService(root: string): WorkspaceService {
  // 初始根同样做真实路径归一化，与 setRoot 保持一致的拼写（展开 8.3 短名、解析链接）。
  let cwd = root ? canonicalPath(root) : "";
  // 后台进程退出事件按 service 实例隔离：并发会话（分派/分叉）各自 drain 自己启动的进程，不互相串数据。
  const backgroundEvents: BackgroundExitEvent[] = [];
  const backgroundProcesses = new Map<number, BackgroundEntry>();
  // 分支操作前确认当前目录仍在同一个 Git 工作树内。
  async function assertGitWorktree() {
    if (!cwd) throw new Error(DISABLED_HINT);
    const inside = await runGitCapture(["rev-parse", "--is-inside-work-tree"], cwd);
    if (inside.exitCode !== 0 || inside.stdout.trim() !== "true") throw new Error("当前工作区不是 Git 仓库");
  }
  return {
    get available() { return Boolean(cwd); },
    get cwd() { return cwd; },
    get hint() { return cwd ? DEFAULT_HINT : DISABLED_HINT; },
    // 用户在宿主界面选择新目录后切换根目录；环境变量总开关仍然生效。
    setRoot(input: string) {
      const raw = String(input || "").trim();
      if (!raw) throw new Error("缺少目录路径");
      if (resolveWorkspaceRoot() === "") throw new Error("工作区已被环境变量禁用，不能切换目录");
      assertLocalAbsolutePath(raw);
      const stat = statSync(raw, { throwIfNoEntry: false });
      if (!stat?.isDirectory()) throw new Error("目录不存在或不是目录");
      cwd = canonicalPath(raw);
      persistWorkspaceRoot(cwd);
      return cwd;
    },
    // 先校验输入路径，再检查最近已有父目录的真实位置，阻止链接越界读写。
    resolvePath(input: string) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const relative = String(input || "").trim() || ".";
      // 用户可能传入 8.3 短名或含未创建目录的路径，归一化后再做边界比较，避免拼写差异误判越界。
      const target = assertInsideWorkspace(cwd, canonicalExisting(path.resolve(cwd, relative)));
      let existing = target;
      while (true) {
        try {
          lstatSync(existing);
          break;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
          const parent = path.dirname(existing);
          if (parent === existing) throw error;
          existing = parent;
        }
      }
      assertInsideWorkspace(cwd, canonicalPath(existing));
      return target;
    },
    async readFile(input: string) {
      const filePath = this.resolvePath(input);
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) throw new Error("这是目录，不能按文件读取");
      const handle = await fs.open(filePath, "r");
      try {
        const size = Math.min(stat.size, MAX_READ_BYTES);
        const buffer = Buffer.alloc(size);
        const { bytesRead } = await handle.read(buffer, 0, size, 0);
        const text = buffer.slice(0, bytesRead).toString("utf8");
        if (stat.size > MAX_READ_BYTES) return `${text}\n…文件过大，已截断`;
        return text;
      } finally {
        await handle.close();
      }
    },
    async writeFile(input: string, content: string) {
      const filePath = this.resolvePath(input);
      // 数据目录保存会话记录与工作区持久化状态，禁止模型写入；托管任务 worktree 与数据目录下的默认工作区是例外。
      if (isInsideDir(chatDataDir(), filePath) && !isManagedBranchWorkspace(cwd) && !isWorkspaceInsideDataDir(cwd)) throw new Error("该路径在应用数据目录内，不允许写入");
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, "utf8");
    },
    async listFiles(query = "") {
      if (!cwd) throw new Error(DISABLED_HINT);
      // 遍历期间根目录可能被切换：全程使用入口时的快照，保证相对路径与返回列表一致。
      const rootAtStart = cwd;
      const needle = query.trim().toLowerCase();
      const results: WorkspaceFile[] = [];
      const walk = async (dir: string) => {
        if (results.length >= MAX_LIST) return;
        let entries: Dirent[];
        try {
          entries = await fs.readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }
        for (const entry of entries) {
          if (results.length >= MAX_LIST) return;
          if (skipDir(entry.name)) continue;
          const full = path.join(dir, entry.name);
          const rel = toPosix(path.relative(rootAtStart, full));
          const matched = !needle || rel.toLowerCase().includes(needle) || entry.name.toLowerCase().includes(needle);
          if (entry.isDirectory()) {
            if (matched) results.push({ path: rel, name: entry.name, directory: true });
            await walk(full);
          } else if (matched) {
            results.push({ path: rel, name: entry.name, directory: false });
          }
        }
      };
      await walk(rootAtStart);
      return results;
    },
    async runCommand(command: string, signal?: AbortSignal) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const text = command.trim();
      if (!text) throw new Error("缺少 command 参数");
      const result = await runShell(text, cwd, signal);
      return { command: text, output: result.output, exitCode: result.exitCode, ...(result.timedOut ? { timedOut: true } : {}) };
    },
    runProcessBackground(command: string, cwdArg?: string, lifetimeSeconds?: number) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const requested = (cwdArg || "").trim();
      // 相对目录先按工作区根解析并展开真实路径，防止用子目录拼写或符号链接逃出工作区。
      const effective = requested ? assertInsideWorkspace(cwd, canonicalExisting(path.resolve(cwd, requested))) : cwd;
      if (requested) {
        const stat = statSync(effective, { throwIfNoEntry: false });
        if (!stat?.isDirectory()) throw new Error(`后台进程工作目录不存在或不是目录：${requested}`);
      }
      const seconds = lifetimeSeconds ?? DEFAULT_BACKGROUND_LIFETIME_MS / 1000;
      if (!Number.isFinite(seconds) || seconds < 60 || seconds > MAX_BACKGROUND_LIFETIME_MS / 1000) {
        throw new Error(`存活时长须为 60～${Math.round(MAX_BACKGROUND_LIFETIME_MS / 1000)} 秒`);
      }
      return startBackgroundProcess(backgroundProcesses, command, effective, seconds * 1000, (event) => {
        // 自然退出入队；上限截断最旧的，避免长期运行会话队列无界增长。
        if (backgroundEvents.length >= MAX_BACKGROUND_EVENTS) backgroundEvents.shift();
        backgroundEvents.push(event);
      });
    },
    processOutput(pid: number, since?: number) {
      return backgroundProcessOutput(backgroundProcesses, pid, Math.max(0, Math.floor(since || 0)));
    },
    processStop(pid: number) {
      return stopBackgroundProcess(backgroundProcesses, pid);
    },
    // 在编辑器中打开工作区文件：优先 VS Code（--goto 跳行），未安装回退系统默认编辑器。
    async openInEditor(input: string, line?: number) {
      const filePath = this.resolvePath(input);
      const rel = toPosix(path.relative(cwd, filePath)) || filePath;
      // 测试环境开关：只验证路径校验与返回文本，不真弹编辑器窗口。
      if (process.env.CHAT_EDITOR_OPEN_DISABLED === "1") return `已在编辑器打开（测试桩）：${rel}${line ? `（第 ${line} 行）` : ""}`;
      const editor = await resolveEditorCommand();
      if (editor) {
        const target = line ? `${filePath}:${Math.max(1, Math.floor(line))}` : filePath;
        if (editor.launcher === "cmd") {
          // 批处理包装（code.cmd）必须经 cmd 启动：/s 配合手工引号让含空格路径原样传达。
          const shellChild = spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${editor.command}" --goto "${target}"`], { cwd, stdio: "ignore", windowsHide: true, windowsVerbatimArguments: true });
          shellChild.on("error", () => {});
        } else {
          const child = spawn(editor.command, ["--goto", target], { cwd, stdio: "ignore", windowsHide: true });
          child.on("error", () => {});
          child.unref();
        }
        return `已在 VS Code 打开：${rel}${line ? `（第 ${line} 行）` : ""}`;
      }
      if (process.platform === "win32") {
        const fallback = spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", "start", "", filePath], { cwd, stdio: "ignore", windowsHide: true });
        fallback.on("error", () => {});
      } else {
        const opener = spawn("xdg-open", [filePath], { cwd, stdio: "ignore", detached: true, windowsHide: true });
        opener.on("error", () => {});
        opener.unref();
      }
      return `已用系统默认编辑器打开：${rel}`;
    },
    async captureTurnPatch() {
      if (!cwd) throw new Error(DISABLED_HINT);
      const status = await runGitCapture(["-c", "core.quotepath=false", "status", "--porcelain"], cwd);
      // 非 git 仓库或命令失败：无从回滚，按脏基线处理（回合结束不出撤销按钮）。
      if (status.exitCode !== 0) return { clean: false };
      // clean 表示工作区完全干净（回合开始的启用判定用）；有改动时同时返回补丁（回合结束采集用，
      // 调用方在回合开始 clean=true 的前提下才使用补丁，补丁即本回合全部改动）。
      const dirty = Boolean(status.stdout.trim());
      // git diff HEAD 不含未跟踪文件：先给它们加 intent-to-add 标记让新文件进补丁，
      // diff 完立即 reset 清掉标记（不动工作树内容），采集本身不留状态。
      const hasUntracked = status.stdout.split("\n").some((line) => line.startsWith("?? "));
      if (dirty && hasUntracked) await runGitCapture(["add", "-N", "."], cwd);
      const diff = await runGitCapture(["-c", "core.quotepath=false", "diff", "HEAD", "--binary"], cwd);
      if (dirty && hasUntracked) await runGitCapture(["reset", "-q", "HEAD", "--"], cwd);
      if (diff.exitCode !== 0) return { clean: false };
      const sliced = sliceTurnPatch(diff.stdout);
      return { clean: !dirty, ...(sliced.patch ? { patch: sliced.patch, newFiles: sliced.newFiles } : {}) };
    },
    async rollbackTurnPatch(patch: string, newFiles: string[]) {
      if (!cwd) throw new Error(DISABLED_HINT);
      if (!patch.trim() && !newFiles.length) throw new Error("没有可回滚的回合改动");
      const dir = mkdtempSync(path.join(tmpdir(), "chat-rollback-"));
      try {
        const restored: string[] = [];
        if (patch.trim()) {
          const file = path.join(dir, "patch.diff");
          writeFileSync(file, patch, "utf8");
          const applied = await runGitCapture(["apply", "-R", "--whitespace=nowarn", file], cwd);
          if (applied.exitCode !== 0) throw new Error(`补丁回滚失败：${applied.stderr.trim() || applied.stdout.trim() || "git apply 非零退出"}`);
          restored.push("已反向应用本回合补丁");
        }
        for (const rel of newFiles) {
          const target = this.resolvePath(rel);
          await fs.rm(target, { force: true });
          restored.push(`已删除新建文件 ${rel}`);
        }
        // 回合内模型可能执行过 git add：清掉暂存残留，让工作树回到回合前状态。
        await runGitCapture(["reset", "-q", "HEAD", "--"], cwd);
        return { restored };
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    drainBackgroundEvents() {
      if (!backgroundEvents.length) return "";
      const events = backgroundEvents.splice(0);
      const lines = [
        "后台进程退出通知（已自动跟踪，无需再用 process_output 轮询确认退出）：",
        ...events.map((event) => {
          const head = `- PID ${event.pid}「${event.command}」已退出，退出码 ${event.exitCode ?? "未知"}${event.note ? `（${event.note}）` : ""}`;
          return event.tail.trim() ? `${head}。输出末尾：\n  ${event.tail.trim().split("\n").join("\n  ")}` : head;
        }),
      ];
      return lines.join("\n");
    },
    async gitDiff(base?: string, signal?: AbortSignal) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const extra = (base || "").trim();
      if (extra && (extra.startsWith("-") || extra.includes("..") || !/^[\w./@~-]+$/.test(extra))) throw new Error("git diff 基线不合法");
      // 无基线时对比 HEAD：把回合内已暂存的改动也计入；quotepath 关闭让中文文件名直接输出。
      const args = extra ? ["-c", "core.quotepath=false", "diff", extra] : ["-c", "core.quotepath=false", "diff", "HEAD"];
      try {
        const result = await runProcess("git", args, cwd, signal);
        let output = result.output || "";
        // 未跟踪文件不在 diff HEAD 里：为每个新文件补一段合成头，让快照与展示能看到新建文件。
        try {
          const untracked = await runProcess("git", ["ls-files", "--others", "--exclude-standard"], cwd, signal);
          for (const file of untracked.output.split("\n").map((line) => line.trim()).filter(Boolean)) {
            output += `\ndiff --git a/${file} b/${file}\nnew file（未跟踪）\n`;
          }
        } catch {
          // ls-files 失败只影响新文件提示，主体 diff 不受影响。
        }
        return output.trim() || "(没有改动)";
      } catch (error) {
        return error instanceof Error ? error.message : "git diff 失败";
      }
    },
    // 交给本机 Git 处理全部子命令和参数，不以白名单限制能力；审批沿用命令工具策略。
    async gitCommand(command: string, signal?: AbortSignal) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const argumentsText = command.trim();
      if (!argumentsText) throw new Error("请填写 Git 命令参数");
      return this.runCommand(`git ${argumentsText}`, signal);
    },
    // 当前 Git 分支：非仓库返回空串，分离 HEAD 时回退到短提交号。
    async gitBranch() {
      if (!cwd) return "";
      try {
        const branch = await runGitCapture(["branch", "--show-current"], cwd);
        if (branch.exitCode !== 0) return "";
        const name = branch.stdout.trim();
        if (name) return name;
        const head = await runGitCapture(["rev-parse", "--short", "HEAD"], cwd);
        return head.exitCode === 0 && head.stdout.trim() ? `HEAD ${head.stdout.trim()}` : "";
      } catch {
        return "";
      }
    },
    // 读取当前工作区的本地分支列表：当前分支与 refs/heads 并行获取，空仓库仍列出未出生分支。
    async listBranches() {
      await assertGitWorktree();
      const [currentResult, refsResult] = await Promise.all([
        runGitCapture(["branch", "--show-current"], cwd),
        runGitCapture(["for-each-ref", "--format=%(refname:short)", "refs/heads/"], cwd),
      ]);
      if (currentResult.exitCode !== 0) throw new Error(formatBranchGitError(currentResult.stderr || currentResult.stdout, "读取当前分支失败"));
      if (refsResult.exitCode !== 0) throw new Error(formatBranchGitError(refsResult.stderr || refsResult.stdout, "读取本地分支失败"));
      const current = currentResult.stdout.trim();
      const branches = refsResult.stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      // 空仓库尚无提交时 refs/heads 为空，仍把当前未出生分支列入列表便于界面显示。
      if (current && !branches.includes(current)) branches.unshift(current);
      return { current, branches };
    },
    // 切换本地分支：同分支直接返回，失败时将 Git 报错转为中文原因且不改动工作区文件。
    async switchBranch(input: string) {
      await assertGitWorktree();
      const name = await normalizeBranchName(cwd, input);
      const currentResult = await runGitCapture(["branch", "--show-current"], cwd);
      const current = currentResult.exitCode === 0 ? currentResult.stdout.trim() : "";
      const target = await runGitCapture(["show-ref", "--verify", "--quiet", `refs/heads/${name}`], cwd);
      if (target.exitCode !== 0) throw new Error(`本地分支不存在：${name}`);
      if (current === name) return { branch: name };
      const switched = await runGitCapture(["switch", "--", name], cwd);
      if (switched.exitCode !== 0) throw new Error(formatBranchGitError(`${switched.stderr}\n${switched.stdout}`, "切换分支失败"));
      const after = await runGitCapture(["branch", "--show-current"], cwd);
      return { branch: after.exitCode === 0 && after.stdout.trim() ? after.stdout.trim() : name };
    },
    // 以当前分支为基线创建并切换到新分支；分离 HEAD、同名分支与非法名称直接拒绝。
    async createBranch(input: string) {
      await assertGitWorktree();
      const name = await normalizeBranchName(cwd, input);
      const currentResult = await runGitCapture(["branch", "--show-current"], cwd);
      if (currentResult.exitCode !== 0) throw new Error(formatBranchGitError(currentResult.stderr || currentResult.stdout, "读取当前分支失败"));
      const from = currentResult.stdout.trim();
      if (!from) throw new Error("当前处于分离 HEAD 状态，无法基于当前分支创建新分支，请先切换到已有分支");
      const exists = await runGitCapture(["show-ref", "--verify", "--quiet", `refs/heads/${name}`], cwd);
      if (exists.exitCode === 0) throw new Error(`同名分支已存在：${name}`);
      // 显式以当前分支为基线创建，保留工作区未提交改动；空仓库尚无 HEAD 时退化为直接建新分支。
      const head = await runGitCapture(["rev-parse", "--verify", "--quiet", "HEAD"], cwd);
      const created = head.exitCode === 0
        ? await runGitCapture(["switch", "-c", name, "--", from], cwd)
        : await runGitCapture(["switch", "-c", name], cwd);
      if (created.exitCode !== 0) throw new Error(formatBranchGitError(`${created.stderr}\n${created.stdout}`, "创建分支失败"));
      return { branch: name, from };
    },
  };
}

function registerWorkspaceTools(tools: ToolRegistry, service: WorkspaceService, excludeTools?: ReadonlySet<string>) {
  // 隔离训练等调用方可排除会打开外部应用或残留后台进程的工具，其余调用保持原有完整工具集。
  const registerTool = (definition: Parameters<ToolRegistry["register"]>[0]) => excludeTools?.has(definition.name) ? () => {} : tools.register(definition);
  const guard = async (work: () => Promise<unknown>) => {
    if (!service.available) return { blocked: true, message: service.hint };
    try {
      return await work();
    } catch (error) {
      return { error: error instanceof Error ? error.message : "工作区操作失败" };
    }
  };

  return [
    registerTool({
      name: "read_file",
      description: "读取工作区文件。path 相对于工作区根目录。",
      parameters: { path: { type: "string", description: "文件路径", required: true } },
      execute: (args) => guard(() => service.readFile(String(args.path || ""))),
    }),
    registerTool({
      name: "write_file",
      description: "写入工作区文件。path 相对于工作区根目录。",
      parameters: {
        path: { type: "string", description: "文件路径", required: true },
        content: { type: "string", description: "文件内容", required: true },
      },
      execute: (args) => guard(() => service.writeFile(String(args.path || ""), String(args.content ?? "")).then(() => ({ ok: true, path: String(args.path || "") }))),
    }),
    registerTool({
      name: "list_files",
      description: "按关键词列出工作区文件。",
      parameters: { query: { type: "string", description: "搜索词" } },
      execute: (args) => guard(() => service.listFiles(String(args.query || ""))),
    }),
    registerTool({
      name: "run_command",
      // 声明宿主实际 Shell，避免模型在 Windows 上生成 Bash 专用命令。
      description: process.platform === "win32" ? "在工作区根目录使用 Windows cmd.exe 运行命令。" : "在工作区根目录使用 /bin/sh 运行命令。",
      parameters: { command: { type: "string", description: "要运行的命令", required: true } },
      execute: (args, exec) => guard(() => service.runCommand(String(args.command || args.cmd || ""), exec.signal)),
    }),
    registerTool({
      name: "git_diff",
      description: "查看工作区 git diff。",
      parameters: { base: { type: "string", description: "对比基线，可选" } },
      execute: (args, exec) => guard(() => service.gitDiff(String(args.base || ""), exec.signal)),
    }),
    registerTool({
      name: "git_command",
      description: "在当前任务工作区执行本机 Git 的任意子命令、参数或别名。command 只填 git 后的内容，例如 status --short、add .、commit -m \"修复问题\"。返回真实退出码，失败不代表成功。提交信息不要添加 AI 署名尾注（Co-Authored-By、Generated with 等），这类行会在执行前被自动剥离。",
      parameters: { command: { type: "string", description: "git 后的完整命令参数", required: true } },
      execute: (args, exec) => guard(() => service.gitCommand(String(args.command || ""), exec.signal)),
    }),
    registerTool({
      name: "run_process_background",
      description: "在后台启动长驻命令（如 dev server、watcher、本地服务），立即返回 PID 不等待结束。适合先起服务再用 browser_navigate 等内置浏览器工具实际访问验证。与 run_command 的区别：那个等待命令结束（最长 60 秒），这个进程保持运行。完成后记得用 process_stop 收尾。",
      parameters: {
        command: { type: "string", description: "要后台运行的命令", required: true },
        cwd: { type: "string", description: "子目录，默认工作区根目录" },
        maxLifetimeSeconds: { type: "number", description: "最长存活秒数，默认 1800（30 分钟），到时自动停止" },
      },
      execute: (args) => guard(() => Promise.resolve(service.runProcessBackground(String(args.command || args.cmd || ""), String(args.cwd || ""), Number(args.maxLifetimeSeconds || 0)))),
    }),
    registerTool({
      name: "process_output",
      description: "读取后台进程的增量输出与状态（是否运行中、退出码）。配合 run_process_background 使用。",
      parameters: {
        pid: { type: "number", description: "启动时返回的 PID", required: true },
        since: { type: "number", description: "上次读到的字符偏移，首次省略" },
      },
      execute: (args) => guard(() => Promise.resolve(service.processOutput(Number(args.pid || 0), Number(args.since || 0)))),
    }),
    registerTool({
      name: "process_stop",
      description: "停止后台进程（终止整个进程树）。配合 run_process_background 使用。",
      parameters: { pid: { type: "number", description: "要停止的 PID", required: true } },
      execute: (args) => guard(() => Promise.resolve(service.processStop(Number(args.pid || 0)))),
    }),
    registerTool({
      name: "open_in_editor",
      description: "在工作区打开文件供用户查看：优先用 VS Code 并跳到指定行，未安装时用系统默认编辑器。适用于把重要结果、日志或代码位置展示给用户核对。",
      parameters: {
        path: { type: "string", description: "工作区内的相对路径", required: true },
        line: { type: "number", description: "可选，要跳转到的行号" },
      },
      execute: (args) => guard(() => service.openInEditor(String(args.path || ""), Number(args.line) || undefined)),
    }),
  ];
}

export function createWorkspacePlugin(root?: string, options?: { excludeTools?: string[]; quiet?: boolean }): Plugin {
  return {
    name: "workspace",
    description: "工作区文件、命令和 git",
    kind: "tool",
    inject: ["tools"],
    apply(ctx) {
      // 显式传入根目录的调用方（如分支任务的托管目录）按原值钉定：不读持久化文件、不受环境开关影响，
      // 保持任务隔离。只有默认主聊天插件应用「界面选择 > 环境默认」的优先级。
      let effectiveRoot: string;
      let source: string;
      if (root !== undefined) {
        effectiveRoot = root;
        source = "调用方指定";
      } else if (resolveWorkspaceRoot() === "") {
        effectiveRoot = "";
        source = "环境开关禁用";
      } else {
        const persisted = loadPersistedWorkspaceRoot();
        effectiveRoot = persisted || resolveWorkspaceRoot();
        source = persisted ? "界面选择（持久化文件）" : "环境默认";
      }
      if (effectiveRoot && !options?.quiet) console.log(`[workspace] 工作区根目录：${effectiveRoot}（来源：${source}）`);
      const service = createWorkspaceService(effectiveRoot);
      ctx.provide("workspace", service);
      const tools = ctx.get<ToolRegistry>("tools");
      const disposers = registerWorkspaceTools(tools, service, options?.excludeTools ? new Set(options.excludeTools) : undefined);
      return () => disposers.forEach((dispose) => dispose());
    },
  };
}

export const workspacePlugin = createWorkspacePlugin();
