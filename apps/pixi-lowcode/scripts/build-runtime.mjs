import { existsSync } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputFile = path.join(appDir, 'public', 'runtime', 'pixi-lowcode-runtime.js');
const ifChanged = process.argv.includes('--if-changed');

async function newestMtime(target) {
  let stats;
  try {
    stats = await stat(target);
  } catch {
    return 0;
  }
  if (stats.isFile()) return stats.mtimeMs;
  let newest = 0;
  const entries = await readdir(target, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(target, entry.name);
    newest = Math.max(newest, await newestMtime(full));
  }
  return newest;
}

async function shouldBuild() {
  if (!ifChanged || !existsSync(outputFile)) return true;
  const outStat = await stat(outputFile);
  const sourceMtime = Math.max(
    await newestMtime(path.join(appDir, 'src', 'runtime')),
    await newestMtime(path.join(appDir, 'src', 'shared')),
    await newestMtime(path.join(appDir, 'vite.runtime.config.ts')),
  );
  return sourceMtime > outStat.mtimeMs;
}

if (await shouldBuild()) {
  console.log('[pixi-lowcode] 正在构建独立播放运行时…');
  await build({
    configFile: path.join(appDir, 'vite.runtime.config.ts'),
    mode: 'production',
    logLevel: 'warn',
  });
  console.log('[pixi-lowcode] 播放运行时已生成：public/runtime/pixi-lowcode-runtime.js');
} else {
  console.log('[pixi-lowcode] 播放运行时已是最新，跳过构建');
}
