import { spawn } from "node:child_process";
import { promises as fs, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync, type Dirent } from "node:fs";
import * as path from "node:path";
import { tmpdir } from "node:os";
import { abortError, throwIfAborted } from "../abort";
import type { Plugin } from "../kernel";
import type { PermissionMode } from "../types";
import type { ToolRegistry } from "./tools";

export const WORKSPACE_TOOLS = ["read_file", "write_file", "list_files", "run_command", "git_diff", "git_command"] as const;
export const MUTATING_WORKSPACE_TOOLS = ["write_file", "run_command", "git_command"] as const;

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
  gitDiff: (base?: string, signal?: AbortSignal) => Promise<string>;
  gitCommand: (command: string, signal?: AbortSignal) => Promise<{ command: string; output: string; exitCode: number }>;
};

export function isWorkspaceTool(name: string) {
  return (WORKSPACE_TOOLS as readonly string[]).includes(name);
}

export function isMutatingWorkspaceTool(name: string) {
  return (MUTATING_WORKSPACE_TOOLS as readonly string[]).includes(name);
}

// 审批白名单的操作指纹：命令类工具按「工具名+命令首词」放行（如 npm 放行、rm 仍要问），其余工具按名整体放行。
export function approvalFingerprint(name: string, args: Record<string, unknown>) {
  if (name === "run_command" || name === "git_command") {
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

export function workspaceToolPolicy(name: string, permission: PermissionMode | undefined, available: boolean): "allow" | "confirm" | "unavailable" {
  const mode = permission || "request";
  if (isWorkspaceTool(name)) {
    if (!available) return "unavailable";
    // 询问档：写入、命令、git 变更全部逐次确认。
    if (mode === "request" && isMutatingWorkspaceTool(name)) return "confirm";
    // 编辑自动档：文件写入自动放行，执行命令与 git 变更仍逐次确认。
    if (mode === "autoEdits" && (name === "run_command" || name === "git_command")) return "confirm";
    return "allow";
  }
  // 内置浏览器：动作类操作（打开/点击/输入/执行脚本）在询问档与编辑自动档需要确认；只读快照与关闭放行。
  if (name.startsWith("browser_")) {
    const confirmTools = ["browser_navigate", "browser_click", "browser_type", "browser_evaluate"];
    return confirmTools.includes(name) && (mode === "request" || mode === "autoEdits") ? "confirm" : "allow";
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
  return new Promise<{ output: string; exitCode: number }>((resolve, reject) => {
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
      resolve({ output: output.trimEnd(), exitCode: timedOut ? 1 : code ?? 1 });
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

export function createWorkspaceService(root: string): WorkspaceService {
  // 初始根同样做真实路径归一化，与 setRoot 保持一致的拼写（展开 8.3 短名、解析链接）。
  let cwd = root ? canonicalPath(root) : "";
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
      // 数据目录保存会话记录与工作区持久化状态，禁止模型写入；工作区管理器创建的任务 worktree 是唯一例外。
      if (isInsideDir(chatDataDir(), filePath) && !isManagedBranchWorkspace(cwd)) throw new Error("该路径在应用数据目录内，不允许写入");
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
      return { command: text, output: result.output, exitCode: result.exitCode };
    },
    async gitDiff(base?: string, signal?: AbortSignal) {
      if (!cwd) throw new Error(DISABLED_HINT);
      const extra = (base || "").trim();
      if (extra && !/^[\w./@~-]+$/.test(extra)) throw new Error("git diff 基线不合法");
      // 无基线时对比 HEAD：把回合内已暂存的改动也计入；quotepath 关闭让中文文件名直接输出。
      const args = extra ? ["-c", "core.quotepath=false", "diff", extra] : ["-c", "quotepath=false", "diff", "HEAD"];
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
  };
}

function registerWorkspaceTools(tools: ToolRegistry, service: WorkspaceService) {
  const guard = async (work: () => Promise<unknown>) => {
    if (!service.available) return { blocked: true, message: service.hint };
    try {
      return await work();
    } catch (error) {
      return { error: error instanceof Error ? error.message : "工作区操作失败" };
    }
  };

  return [
    tools.register({
      name: "read_file",
      description: "读取工作区文件。path 相对于工作区根目录。",
      parameters: { path: { type: "string", description: "文件路径", required: true } },
      execute: (args) => guard(() => service.readFile(String(args.path || ""))),
    }),
    tools.register({
      name: "write_file",
      description: "写入工作区文件。path 相对于工作区根目录。",
      parameters: {
        path: { type: "string", description: "文件路径", required: true },
        content: { type: "string", description: "文件内容", required: true },
      },
      execute: (args) => guard(() => service.writeFile(String(args.path || ""), String(args.content ?? "")).then(() => ({ ok: true, path: String(args.path || "") }))),
    }),
    tools.register({
      name: "list_files",
      description: "按关键词列出工作区文件。",
      parameters: { query: { type: "string", description: "搜索词" } },
      execute: (args) => guard(() => service.listFiles(String(args.query || ""))),
    }),
    tools.register({
      name: "run_command",
      // 声明宿主实际 Shell，避免模型在 Windows 上生成 Bash 专用命令。
      description: process.platform === "win32" ? "在工作区根目录使用 Windows cmd.exe 运行命令。" : "在工作区根目录使用 /bin/sh 运行命令。",
      parameters: { command: { type: "string", description: "要运行的命令", required: true } },
      execute: (args, exec) => guard(() => service.runCommand(String(args.command || args.cmd || ""), exec.signal)),
    }),
    tools.register({
      name: "git_diff",
      description: "查看工作区 git diff。",
      parameters: { base: { type: "string", description: "对比基线，可选" } },
      execute: (args, exec) => guard(() => service.gitDiff(String(args.base || ""), exec.signal)),
    }),
    tools.register({
      name: "git_command",
      description: "在当前任务工作区执行本机 Git 的任意子命令、参数或别名。command 只填 git 后的内容，例如 status --short、add .、commit -m \"修复问题\"。返回真实退出码，失败不代表成功。提交信息不要添加 AI 署名尾注（Co-Authored-By、Generated with 等），这类行会在执行前被自动剥离。",
      parameters: { command: { type: "string", description: "git 后的完整命令参数", required: true } },
      execute: (args, exec) => guard(() => service.gitCommand(String(args.command || ""), exec.signal)),
    }),
  ];
}

export function createWorkspacePlugin(root?: string): Plugin {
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
      if (effectiveRoot) console.log(`[workspace] 工作区根目录：${effectiveRoot}（来源：${source}）`);
      const service = createWorkspaceService(effectiveRoot);
      ctx.provide("workspace", service);
      const tools = ctx.get<ToolRegistry>("tools");
      const disposers = registerWorkspaceTools(tools, service);
      return () => disposers.forEach((dispose) => dispose());
    },
  };
}

export const workspacePlugin = createWorkspacePlugin();
