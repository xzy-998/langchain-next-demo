import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { defineConfig, type Plugin } from 'vite';

const STANDALONE_ENGINE_ID = 'virtual:standalone-engine';
const RESOLVED_STANDALONE_ENGINE_ID = `\0${STANDALONE_ENGINE_ID}`;

// 按需把独立运行版游戏引擎打包为单段内联脚本，供低代码工坊导出 HTML。
function standaloneEnginePlugin(): Plugin {
  return {
    name: 'pixi-arpg-standalone-engine',
    resolveId(id) {
      return id === STANDALONE_ENGINE_ID ? RESOLVED_STANDALONE_ENGINE_ID : null;
    },
    async load(id) {
      if (id !== RESOLVED_STANDALONE_ENGINE_ID) return null;
      const entry = fileURLToPath(new URL('./src/game/standalone.ts', import.meta.url));
      const result = await build({
        entryPoints: [entry],
        bundle: true,
        write: false,
        minify: true,
        format: 'iife',
        platform: 'browser',
        target: ['es2022'],
        legalComments: 'none',
        logLevel: 'silent',
        define: { 'import.meta.env.DEV': 'false' },
      });
      const code = result.outputFiles[0]?.text ?? '';
      if (!code) throw new Error('独立运行版引擎打包失败');
      return `export default ${JSON.stringify(code)};`;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [standaloneEnginePlugin()],
  build: {
    chunkSizeWarningLimit: 900,
  },
  server: {
    host: '127.0.0.1',
    port: 33080,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 33080,
    strictPort: true,
  },
});
