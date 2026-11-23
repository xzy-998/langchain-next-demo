import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProxyEnvironment } from "./system-proxy.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serviceEnvironment = createProxyEnvironment();

// 使用独立端口启动动漫前后端，不占用现有聊天服务 32000/33000，Electron 模式打开独立前端根地址。
const frontendUrl = "http://127.0.0.1:33200/";
const electronMode = process.argv.includes("--electron");
const services = [
  {
    name: "动漫后端",
    executable: process.execPath,
    args: ["-r", "ts-node/register", "src/main.ts"],
    cwd: projectRoot,
    env: { PORT: "32200" },
  },
  {
    name: "动漫前端",
    executable: process.execPath,
    args: [path.join("node_modules", "vite", "bin", "vite.js"), "--host", "127.0.0.1", "--port", "33200", "--strictPort"],
    cwd: path.join(projectRoot, "apps", "vue-frontend"),
    env: { ANIME_API_URL: "http://127.0.0.1:32200" },
  },
];

// 等待指定 HTTP 地址可访问，避免 Electron 在前后端未就绪时加载空页面。
async function waitForService(name, url, timeout = 30000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      await response.arrayBuffer().catch(() => undefined);
      if (response.ok) return;
    } catch {
      // 服务未完成监听时继续按短间隔检查，超时后再报错。
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`${name}启动超时：${url}`);
}

// 启动子进程并转发原始输出，异常退出时通知调用方联动清理。
function startManagedProcess(name, executable, args, cwd, env, onExit) {
  const child = spawn(executable, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  // 逐段转发子进程输出，保留服务和 Electron 的真实启动诊断。
  const forward = (stream, target) => child[stream].on("data", (data) => target.write(`[${name}] ${data}`));
  forward("stdout", process.stdout);
  forward("stderr", process.stderr);
  child.once("error", (error) => {
    console.error(`[${name}] 启动失败：`, error);
    onExit(1);
  });
  child.once("exit", (code) => {
    if (!child.killedByShutdown) onExit(code ?? 0);
  });
  return child;
}

// Windows 按进程树结束依赖服务，其他系统直接向子进程发送终止信号。
function stopService(child) {
  if (!child || child.exitCode !== null) return;
  child.killedByShutdown = true;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    return;
  }
  child.kill("SIGTERM");
}

// 直接解析 Electron 可执行文件，避免嵌套 npm 进程导致退出清理遗漏。
async function getElectronLauncher() {
  const electronRoot = path.join(projectRoot, "apps", "electron");
  const requireFromElectron = createRequire(path.join(electronRoot, "package.json"));
  let executable = requireFromElectron("electron");
  if (process.platform === "win32") {
    try {
      const { ensureWindowsRuntimeIcon } = requireFromElectron("./workbench/runtime/windows-icon");
      executable = await ensureWindowsRuntimeIcon(executable);
    } catch (error) {
      console.error("写入动漫运行程序图标失败，仍使用 Electron 默认图标:", error instanceof Error ? error.message : error);
    }
  }
  return {
    executable,
    args: ["."],
    cwd: electronRoot,
    env: {
      ELECTRON_RENDERER_URL: frontendUrl,
      ELECTRON_INJECT_HEADER: "1",
      ELECTRON_WINDOW_TITLE: "逐帧动漫工坊",
      NSIS_NODE_EXECUTABLE: process.execPath,
    },
  };
}

// 统一管理本次创建的服务和 Electron 进程，任一进程退出时清理全部进程。
async function runManagedMode(openElectron) {
  let closing = false;
  let exitCode = 0;
  const children = [];

  // 结束本次创建的进程，并保留失败状态给 npm 返回。
  const shutdown = (code) => {
    if (closing) return;
    closing = true;
    if (code !== 0) exitCode = code;
    for (const child of children.reverse()) stopService(child);
    process.exitCode = exitCode;
  };

  for (const service of services) {
    children.push(startManagedProcess(service.name, service.executable, service.args, service.cwd, { ...serviceEnvironment, ...service.env }, (code) => {
      if (code !== 0) console.error(`[${service.name}] 异常退出，状态码：${code}`);
      shutdown(code);
    }));
  }

  try {
    if (openElectron) {
      await waitForService("动漫后端", "http://127.0.0.1:32200/api-docs");
      await waitForService("动漫前端", "http://127.0.0.1:33200/");
      const launcher = await getElectronLauncher();
      children.push(startManagedProcess("Electron", launcher.executable, launcher.args, launcher.cwd, launcher.env, (code) => shutdown(code)));
      console.log(`Electron 已连接逐帧动漫工坊：${frontendUrl}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    shutdown(1);
  }

  process.once("SIGINT", () => shutdown(130));
  process.once("SIGTERM", () => shutdown(143));
}

if (electronMode) await runManagedMode(true);
else await runManagedMode(false);
