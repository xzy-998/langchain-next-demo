import { spawn } from "node:child_process";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// 开发启动默认将配置、会话与服务日志保存在项目目录内，不提交 Git。
process.env.CHAT_DEV_STORAGE = "1";
const frontendRoot = path.join(projectRoot, "apps", "vue-frontend");
const backendUrl = "http://127.0.0.1:32000";
const frontendUrl = "http://127.0.0.1:33000";
const chatProjectPicker = process.argv.includes("--chat-project-picker");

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
    // 启动器退出时结束 Electron 命令，交由 concurrently 清理本次启动的前后端。
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Electron 已退出：${code ?? signal}`));
    });
  });
}

// 并行启动聊天应用的三个进程，任一进程退出时终止其余进程，避免遗留开发服务。
async function startAll() {
  if (process.argv.includes("--electron")) {
    await startElectron();
    return;
  }

  const { default: concurrently } = await import("concurrently");
  const electronCommand = chatProjectPicker
    ? "node scripts/start-langchain.mjs --electron --chat-project-picker"
    : "node scripts/start-langchain.mjs --electron";
  const { result } = concurrently([
    { name: "NestJS", command: "node node_modules/@nestjs/cli/bin/nest.js start --watch" },
    { name: "Vue", command: "npm run dev", cwd: frontendRoot },
    { name: "Electron", command: electronCommand },
  ], {
    cwd: projectRoot,
    prefix: "name",
    killOthersOn: ["success", "failure"],
    successCondition: "first",
  });
  // 子进程已输出具体失败原因，联合启动命令保留失败状态供终端识别。
  await result.catch(() => { process.exitCode = 1; });
}

// 启动准备或 Electron 加载失败时输出原因，并返回非零退出状态。
startAll().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
