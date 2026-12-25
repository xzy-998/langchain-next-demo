/**
 * 桌面端打包：先执行 npm run build 生成 dist，再调用 electron-builder 按 electron/electron-builder.json 打包。
 * electron-builder 优先取本应用安装版本，缺失时复用同级 apps/electron 已安装版本；
 * 若找到已解包的 Electron 发行目录则通过 electronDist 直接复用，避免重新下载；额外参数原样透传。
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extraArgs = process.argv.slice(2);

/** 运行构建命令并等待退出，继承终端输出 */
function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: appDir, stdio: 'inherit', ...options });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(String(command))} 执行失败（退出码 ${code ?? 'unknown'}）`));
    });
  });
}

/** 查找 electron-builder 命令行入口脚本 */
function resolveBuilderCli() {
  const candidates = [
    path.join(appDir, 'node_modules', 'electron-builder', 'out', 'cli', 'cli.js'),
    path.join(appDir, '..', 'electron', 'node_modules', 'electron-builder', 'out', 'cli', 'cli.js'),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/** 查找已解包的 Electron 发行目录（包含各平台可执行文件） */
function resolveElectronDist() {
  const candidates = [
    path.join(appDir, 'node_modules', 'electron', 'dist'),
    path.join(appDir, '..', 'electron', 'node_modules', 'electron', 'dist'),
  ];
  for (const directory of candidates) {
    const hasBinary =
      existsSync(path.join(directory, 'electron.exe')) ||
      existsSync(path.join(directory, 'Electron.app')) ||
      existsSync(path.join(directory, 'electron'));
    if (hasBinary) return directory;
  }
  return null;
}

const builderCli = resolveBuilderCli();
if (!builderCli) {
  console.error('[pixi-lowcode] 未找到 electron-builder，请先安装打包依赖（本应用或 apps/electron 任一目录）。');
  process.exit(1);
}

/** 为构建子进程补充内存上限，避免类型检查在内存紧张时因默认堆上限崩溃 */
function buildNodeOptions() {
  const current = process.env.NODE_OPTIONS || '';
  return /--max-old-space-size=/.test(current) ? current : `${current} --max-old-space-size=4096`.trim();
}

/** 依次执行构建步骤：构建播放运行时、生成应用图标、类型检查、打包生产文件（等价于 npm run build） */
async function runProductionBuild() {
  const env = { ...process.env, NODE_OPTIONS: buildNodeOptions() };
  await run(process.execPath, [path.join(appDir, 'scripts', 'build-runtime.mjs')], { env });
  await run(process.execPath, [path.join(appDir, 'scripts', 'generate-icon.mjs')], { env });
  await run(process.execPath, [path.join(appDir, 'node_modules', 'vue-tsc', 'bin', 'vue-tsc.js'), '--noEmit'], { env });
  await run(process.execPath, [path.join(appDir, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], { env });
}

try {
  await runProductionBuild();
  const builderArgs = [builderCli, '--config', 'electron/electron-builder.json'];
  const electronDist = resolveElectronDist();
  if (electronDist) builderArgs.push(`--config.electronDist=${electronDist}`);
  builderArgs.push(...extraArgs);
  await run(process.execPath, builderArgs);
} catch (error) {
  console.error(`[pixi-lowcode] ${error instanceof Error ? error.message : '桌面端打包失败'}`);
  process.exit(1);
}
