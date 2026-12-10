import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { assertAllowedPort } = createRequire(import.meta.url)("./port-policy.js");
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredPorts = [32000, 33000];
requiredPorts.forEach((port) => assertAllowedPort(port, "统一开发服务"));

// 转义 PowerShell 单引号字符串，保证包含特殊字符的项目路径可以安全传入。
function escapePowerShellLiteral(value) {
  return value.replaceAll("'", "''");
}

// 关闭当前项目在 Windows 中遗留的 Vite、Nest 和 concurrently 开发进程。
function stopWindowsDevProcesses() {
  const escapedRoot = escapePowerShellLiteral(projectRoot);
  const command = `
    $projectRoot = '${escapedRoot}'
    $projectPattern = [regex]::Escape($projectRoot)
    $processPattern = 'concurrently|@nestjs[\\\\/]cli|[\\\\/]vite(?:\\.js)?'
    $targets = Get-CimInstance Win32_Process | Where-Object {
      $_.ProcessId -ne $PID -and
      $_.CommandLine -and
      $_.CommandLine -match $projectPattern -and
      $_.CommandLine -match $processPattern
    }
    foreach ($target in $targets) {
      & taskkill.exe /PID $target.ProcessId /T /F 2>$null | Out-Null
    }
    # 父进程退出后子进程可能已同步结束，忽略后续重复终止产生的非零退出码。
    exit 0
  `;
  execFileSync("powershell.exe", ["-NoProfile", "-Command", command], { stdio: "ignore" });
}

// 关闭当前项目在 macOS 或 Linux 中遗留的开发进程。
function stopUnixDevProcesses() {
  const output = execFileSync("ps", ["-eo", "pid=,args="], { encoding: "utf8" });
  const processPattern = /concurrently|@nestjs[\\/]cli|[\\/]vite(?:\.js)?/;
  for (const line of output.split(/\r?\n/)) {
    const match = line.trim().match(/^(\d+)\s+(.+)$/);
    if (!match) continue;
    const processId = Number(match[1]);
    const command = match[2];
    if (processId === process.pid || !command.includes(projectRoot) || !processPattern.test(command)) continue;
    try {
      process.kill(processId, "SIGTERM");
    } catch {}
  }
}

// 检查指定端口是否可以由新的本地开发服务使用。
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.once("error", () => resolve(false));
    server.listen(port, "127.0.0.1", () => server.close(() => resolve(true)));
  });
}

// 等待残留进程退出，并确认后端和前端固定端口均未被其他程序占用。
async function ensurePortsAvailable() {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const occupiedPorts = [];
  for (const port of requiredPorts) {
    if (!(await isPortAvailable(port))) occupiedPorts.push(port);
  }
  if (occupiedPorts.length) {
    throw new Error(`端口 ${occupiedPorts.join("、")} 正被其他程序占用，请关闭对应程序后重试`);
  }
}

// 准备统一开发环境，避免重复执行 start:all 时产生端口冲突。
async function prepareStartAll() {
  if (process.platform === "win32") stopWindowsDevProcesses();
  else stopUnixDevProcesses();
  await ensurePortsAvailable();
}

prepareStartAll().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
