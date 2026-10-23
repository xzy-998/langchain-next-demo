import { spawn } from "node:child_process";
import { promises as fs, lstatSync, realpathSync, type Dirent } from "node:fs";
import * as path from "node:path";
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

export function workspaceToolPolicy(name: string, permission: PermissionMode | undefined, available: boolean): "allow" | "confirm" | "unavailable" {
  if (!isWorkspaceTool(name)) return "allow";
  if (!available) return "unavailable";
  if ((permission || "request") === "request" && isMutatingWorkspaceTool(name)) return "confirm";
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
function runShell(command: string, cwd: string, signal?: AbortSignal) {
  if (process.platform === "win32") {
    return runProcess(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${command}"`], cwd, signal, COMMAND_TIMEOUT_MS, true);
  }
  return runProcess("/bin/sh", ["-c", command], cwd, signal);
}

export function createWorkspaceService(root: string): WorkspaceService {
  const cwd = root ? path.resolve(root) : "";
  const available = Boolean(cwd);
  return {
    available,
    cwd,
    hint: available ? DEFAULT_HINT : DISABLED_HINT,
    // 先校验输入路径，再检查最近已有父目录的真实位置，阻止链接越界读写。
    resolvePath(input: string) {
      if (!available) throw new Error(DISABLED_HINT);
      const relative = String(input || "").trim() || ".";
      const target = assertInsideWorkspace(cwd, path.resolve(cwd, relative));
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
      assertInsideWorkspace(realpathSync(cwd), realpathSync(existing));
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
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content, "utf8");
    },
    async listFiles(query = "") {
      if (!available) throw new Error(DISABLED_HINT);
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
          const rel = toPosix(path.relative(cwd, full));
          const matched = !needle || rel.toLowerCase().includes(needle) || entry.name.toLowerCase().includes(needle);
          if (entry.isDirectory()) {
            if (matched) results.push({ path: rel, name: entry.name, directory: true });
            await walk(full);
          } else if (matched) {
            results.push({ path: rel, name: entry.name, directory: false });
          }
        }
      };
      await walk(cwd);
      return results;
    },
    async runCommand(command: string, signal?: AbortSignal) {
      if (!available) throw new Error(DISABLED_HINT);
      const text = command.trim();
      if (!text) throw new Error("缺少 command 参数");
      const result = await runShell(text, cwd, signal);
      return { command: text, output: result.output, exitCode: result.exitCode };
    },
    async gitDiff(base?: string, signal?: AbortSignal) {
      if (!available) throw new Error(DISABLED_HINT);
      const extra = (base || "").trim();
      if (extra && !/^[\w./@~-]+$/.test(extra)) throw new Error("git diff 基线不合法");
      const args = extra ? ["diff", extra] : ["diff"];
      try {
        const result = await runProcess("git", args, cwd, signal);
        return result.output || "(没有改动)";
      } catch (error) {
        return error instanceof Error ? error.message : "git diff 失败";
      }
    },
    // 交给本机 Git 处理全部子命令和参数，不以白名单限制能力；审批沿用命令工具策略。
    async gitCommand(command: string, signal?: AbortSignal) {
      if (!available) throw new Error(DISABLED_HINT);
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
      description: "在当前任务工作区执行本机 Git 的任意子命令、参数或别名。command 只填 git 后的内容，例如 status --short、add .、commit -m \"修复问题\"。返回真实退出码，失败不代表成功。",
      parameters: { command: { type: "string", description: "git 后的完整命令参数", required: true } },
      execute: (args, exec) => guard(() => service.gitCommand(String(args.command || ""), exec.signal)),
    }),
  ];
}

export function createWorkspacePlugin(root = resolveWorkspaceRoot()): Plugin {
  return {
    name: "workspace",
    description: "工作区文件、命令和 git",
    kind: "tool",
    inject: ["tools"],
    apply(ctx) {
      const service = createWorkspaceService(root);
      ctx.provide("workspace", service);
      const tools = ctx.get<ToolRegistry>("tools");
      const disposers = registerWorkspaceTools(tools, service);
      return () => disposers.forEach((dispose) => dispose());
    },
  };
}

export const workspacePlugin = createWorkspacePlugin();
