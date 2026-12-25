/**
 * 桌面端开发启动：按需构建播放运行时，用 Vite 启动 33090 开发服务器，
 * 再启动 Electron 窗口加载开发页；窗口关闭后自动关闭开发服务器。
 * Electron 依赖优先取本应用安装版本，缺失时复用同级 apps/electron 已安装版本。
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** 查找可用的 Electron 可执行文件路径 */
function resolveElectronBinary() {
  const candidates = [path.join(appDir, 'package.json'), path.join(appDir, '..', 'electron', 'package.json')];
  for (const from of candidates) {
    try {
      const binary = createRequire(from)('electron');
      if (typeof binary === 'string' && existsSync(binary)) return binary;
    } catch {
      // 当前依赖位置未安装 Electron，继续尝试下一个位置
    }
  }
  return null;
}

/** 运行子进程并等待退出，继承终端输出 */
function runNodeScript(scriptPath, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath, ...args], { cwd: appDir, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(scriptPath)} 执行失败（退出码 ${code ?? 'unknown'}）`));
    });
  });
}

const electronBinary = resolveElectronBinary();
if (!electronBinary) {
  console.error('[pixi-lowcode] 未找到 Electron 可执行文件，请先安装 electron 依赖（本应用或 apps/electron 任一目录）。');
  process.exit(1);
}

try {
  await runNodeScript(path.join(appDir, 'scripts', 'build-runtime.mjs'), ['--if-changed']);
  await runNodeScript(path.join(appDir, 'scripts', 'generate-icon.mjs'));
} catch (error) {
  console.error(`[pixi-lowcode] ${error instanceof Error ? error.message : '启动前准备失败'}`);
  process.exit(1);
}

const server = await createServer({ root: appDir, configFile: path.join(appDir, 'vite.config.ts') });
await server.listen();
const devUrl = server.resolvedUrls?.local?.[0] || 'http://127.0.0.1:33090/';
console.log(`[pixi-lowcode] 开发服务器已启动：${devUrl}`);
console.log('[pixi-lowcode] 正在启动桌面窗口…');

const electron = spawn(electronBinary, [appDir], {
  cwd: appDir,
  stdio: 'inherit',
  env: { ...process.env, PIXI_ELECTRON_DEV_URL: devUrl },
});

let shuttingDown = false;
async function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  try {
    await server.close();
  } catch {
    // 忽略开发服务器关闭异常
  }
  process.exit(code);
}

electron.on('error', (error) => {
  console.error(`[pixi-lowcode] 启动 Electron 失败：${error.message}`);
  void shutdown(1);
});
electron.on('exit', (code) => {
  void shutdown(code ?? 0);
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!electron.killed) electron.kill();
    void shutdown(0);
  });
}
