import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requireFromHere = createRequire(import.meta.url);
const { isForbiddenPort } = requireFromHere("./port-policy.js");
const { terminateProcessTree } = requireFromHere("../apps/electron/workbench/build-runner.js");
// 开发启动默认将配置、会话与服务日志保存在项目目录内，不提交 Git。
process.env.CHAT_DEV_STORAGE = "1";
const frontendRoot = path.join(projectRoot, "apps", "vue-frontend");
const backendUrl = "http://127.0.0.1:32000";
const frontendUrl = "http://127.0.0.1:33000";
const chatProjectPicker = process.argv.includes("--chat-project-picker");
// 限制 V8 新生代 semi-space 提交峰值，降低系统提交内存紧张时开发服务启动崩溃的概率。
const serviceNodeOptions = "--max-semi-space-size=2";
const serviceRestartBaseDelayMs = 500;
const serviceRestartMaxDelayMs = 10000;
const serviceStableRunMs = 30000;
const shutdownTimeoutMs = 5000;

// 根据实际 HTTP 响应等待服务就绪，给首次编译预留一分钟，超时后停止本次联合启动。
async function waitForService(url, label) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      const ready = response.ok;
      await response.body?.cancel();
      if (ready) return;
    } catch {}
    await delay(200);
  }
  throw new Error(`${label}启动超时：${url}`);
}

// 等待前后端均可访问，再复用现有 Electron 启动器打开聊天页面。
async function startElectron() {
  console.log("正在等待 NestJS 和 Vue 服务就绪...");
  await Promise.all([
    waitForService(backendUrl, "NestJS 后端"),
    waitForService(frontendUrl, "Vue 前端"),
  ]);
  console.log(`后端接口文档：${backendUrl}/api-docs`);
  console.log(`聊天页面：${frontendUrl}/#/chat`);

  await new Promise((resolve, reject) => {
    const launchArgs = [
      path.join(projectRoot, "apps", "electron", "dev-launcher.js"),
      "--electron-only",
      `${frontendUrl}/#/chat`,
    ];
    if (chatProjectPicker) launchArgs.push("--chat-project-picker");
    const child = spawn(process.execPath, launchArgs, { cwd: projectRoot, stdio: "inherit", windowsHide: true });
    child.once("error", reject);
    // 启动器退出时结束 Electron 命令，交由外层开发进程管理器清理前后端。
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Electron 已退出：${code ?? signal}`));
    });
  });
}

// 申请本次启动专用的本机端口，避开仓库禁用的 517 开头端口。
function getDevBridgePort(attempt = 0) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close((error) => {
        if (error) return reject(error);
        if (!isForbiddenPort(port) || attempt >= 20) return resolve(port);
        resolve(getDevBridgePort(attempt + 1));
      });
    });
  });
}

// 仅为 electron:chat 启用开发态内置浏览器桥接：生成一次性端口与令牌，由 Electron 主进程监听、独立 Nest 后端调用。
async function enableDevBrowserBridge() {
  const port = await getDevBridgePort();
  process.env.CHAT_DEV_BROWSER_BRIDGE_PORT = String(port);
  process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN = randomBytes(24).toString("hex");
}

// 将子进程输出按行加名称前缀转发到终端，保持多个开发进程的日志可区分。
function forwardOutput(stream, name, target) {
  if (!stream) return;
  let pending = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    pending += chunk;
    const lines = pending.split("\n");
    pending = lines.pop() || "";
    for (const rawLine of lines) {
      target.write(`[${name}] ${rawLine.replace(/\r$/, "")}\n`);
    }
  });
  stream.on("end", () => {
    if (!pending) return;
    target.write(`[${name}] ${pending.replace(/\r$/, "")}\n`);
    pending = "";
  });
}

// 生成按端口清理同项目残留服务的 PowerShell 命令，只结束命令行包含指定服务入口的进程。
function buildWindowsPortCleanupCommand(servicePort, serviceMarker) {
  const escapedMarker = serviceMarker.replaceAll("'", "''");
  return `
    $serviceMarker = '${escapedMarker}'
    $pattern = "^\\s*TCP\\s+\\S+:${servicePort}\\s+\\S+\\s+LISTENING\\s+(\\d+)\\s*$"
    $ownerIds = @()
    foreach ($line in (& netstat.exe -ano -p tcp)) {
      if ($line -match $pattern) { $ownerIds += [int]$Matches[1] }
    }
    foreach ($ownerId in ($ownerIds | Select-Object -Unique)) {
      $target = Get-CimInstance Win32_Process -Filter ("ProcessId=" + $ownerId) -ErrorAction SilentlyContinue
      if ($target -and $target.CommandLine -and $target.CommandLine.IndexOf($serviceMarker, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
        & taskkill.exe /PID $ownerId /T /F 2>$null | Out-Null
      }
    }
    exit 0
  `;
}

// 服务进程退出后结束同项目仍占用其端口的残留进程，避免重启端口冲突或退出后遗留。
function cleanupOrphanedService(service, child) {
  if (process.platform !== "win32") {
    if (child?.pid) {
      try {
        process.kill(-child.pid, "SIGTERM");
      } catch {}
    }
    return Promise.resolve();
  }
  if (!service.port) return Promise.resolve();
  return new Promise((resolve) => {
    // 清理失败也继续后续重启，不阻塞开发进程管理器。
    const finish = () => resolve();
    try {
      const cleaner = spawn(
        "powershell.exe",
        ["-NoProfile", "-Command", buildWindowsPortCleanupCommand(service.port, service.portMarker)],
        { windowsHide: true, stdio: "ignore", shell: false },
      );
      cleaner.once("error", finish);
      cleaner.once("exit", finish);
    } catch {
      finish();
    }
  });
}

// 留出短暂时间刷新退出日志后结束启动器，避免遗留管道句柄拖住进程。
function exitAfterFlush(exitCode) {
  process.exitCode = exitCode;
  setTimeout(() => process.exit(exitCode), 50);
}

// 结束服务及其全部后代进程；POSIX 按独立进程组发送 SIGTERM，Windows 复用进程树终止。
function stopServiceProcess(child) {
  if (!child?.pid) return;
  if (process.platform !== "win32") {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      try {
        child.kill("SIGTERM");
      } catch {}
    }
    return;
  }
  terminateProcessTree(child);
}

// 管理三个开发进程：NestJS 与 Vue 异常退出后自动重启，Electron 关闭或收到退出信号时统一停止。
async function startServices() {
  if (chatProjectPicker) await enableDevBrowserBridge();

  const services = [
    {
      name: "NestJS",
      args: [path.join(projectRoot, "node_modules", "@nestjs", "cli", "bin", "nest.js"), "start", "--watch"],
      cwd: projectRoot,
      restartable: true,
      port: 32000,
      portMarker: path.join(projectRoot, "dist", "src", "main"),
    },
    {
      name: "Vue",
      args: [path.join(frontendRoot, "node_modules", "vite", "bin", "vite.js")],
      cwd: frontendRoot,
      restartable: true,
    },
    {
      name: "Electron",
      args: [
        fileURLToPath(import.meta.url),
        "--electron",
        ...(chatProjectPicker ? ["--chat-project-picker"] : []),
      ],
      cwd: projectRoot,
      restartable: false,
    },
  ];
  const handles = new Map(
    services.map((service) => [
      service.name,
      { service, child: null, startedAt: 0, restartCount: 0, restartTimer: null },
    ]),
  );
  let shuttingDown = false;

  // 中止全部子进程树并在清理完成后保留指定退出状态。
  const shutdown = (exitCode, reason) => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (reason) console.log(`[启动器] ${reason}，正在关闭 NestJS、Vue 和 Electron...`);
    const running = [];
    for (const handle of handles.values()) {
      if (handle.restartTimer) {
        clearTimeout(handle.restartTimer);
        handle.restartTimer = null;
      }
      const child = handle.child;
      handle.child = null;
      if (!child) continue;
      if (child.exitCode !== null || child.signalCode !== null) continue;
      running.push(child);
    }
    if (running.length === 0) {
      exitAfterFlush(exitCode);
      return;
    }
    let remaining = running.length;
    let forceTimer = null;
    // 全部子进程关闭后结束等待并写入退出状态。
    const finish = () => {
      if (!forceTimer) return;
      clearTimeout(forceTimer);
      forceTimer = null;
      exitAfterFlush(exitCode);
    };
    for (const child of running) {
      child.once("close", () => {
        remaining -= 1;
        if (remaining <= 0) finish();
      });
      stopServiceProcess(child);
    }
    forceTimer = setTimeout(() => {
      console.error("[启动器] 等待子进程退出超时，强制结束");
      process.exit(exitCode);
    }, shutdownTimeoutMs);
  };

  // 启动单个服务并绑定日志转发、退出处理与自动重启。
  const launch = (handle) => {
    if (shuttingDown) return;
    const { service } = handle;
    const env = { ...process.env };
    if (service.restartable) {
      env.NODE_OPTIONS = [env.NODE_OPTIONS, serviceNodeOptions].filter(Boolean).join(" ");
    }
    const child = spawn(process.execPath, service.args, {
      cwd: service.cwd,
      env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      detached: process.platform !== "win32",
    });
    handle.child = child;
    handle.startedAt = Date.now();
    forwardOutput(child.stdout, service.name, process.stdout);
    forwardOutput(child.stderr, service.name, process.stderr);
    let handled = false;
    // 统一处理启动失败与进程退出，避免 error 与 exit 重复触发。
    const onTerminated = (code, signal, error) => {
      if (handled || handle.child !== child) return;
      handled = true;
      handle.child = null;
      if (shuttingDown) return;
      const reason = error ? `启动失败：${error.message}` : `退出码 ${code ?? signal ?? 1}`;
      if (!service.restartable) {
        const normalExit = code === 0 && !error;
        shutdown(normalExit ? 0 : 1, normalExit ? "Electron 已关闭" : `Electron 异常退出（${reason}）`);
        return;
      }
      // 稳定运行超过阈值后重新计算退避次数，连续崩溃时最长等待十秒再试。
      if (!error && Date.now() - handle.startedAt >= serviceStableRunMs) handle.restartCount = 0;
      const restartDelay = Math.min(serviceRestartBaseDelayMs * 2 ** handle.restartCount, serviceRestartMaxDelayMs);
      handle.restartCount += 1;
      console.log(`[启动器] ${service.name} ${reason}，${restartDelay}ms 后自动重启`);
      void cleanupOrphanedService(service, child).finally(() => {
        if (shuttingDown) return;
        handle.restartTimer = setTimeout(() => {
          handle.restartTimer = null;
          launch(handle);
        }, restartDelay);
      });
    };
    child.once("error", (error) => onTerminated(null, null, error));
    child.once("exit", (code, signal) => onTerminated(code, signal, null));
  };

  // Ctrl+C 等终端中断信号统一关闭全部开发进程。
  process.once("SIGINT", () => shutdown(0, "收到中断信号"));
  process.once("SIGTERM", () => shutdown(0, "收到终止信号"));
  process.once("SIGHUP", () => shutdown(0, "会话已断开"));
  if (process.platform === "win32") process.once("SIGBREAK", () => shutdown(0, "收到中断信号"));

  for (const handle of handles.values()) launch(handle);
}

// 启动当前命令：--electron 只负责等待服务并拉起桌面窗口，其余情况作为开发进程管理器运行。
async function startAll() {
  if (process.argv.includes("--electron")) {
    await startElectron();
    return;
  }
  await startServices();
}

// 启动准备或 Electron 加载失败时输出原因，并返回非零退出状态。
startAll().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
