import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { defineConfig, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';

const require = createRequire(resolve(__dirname, 'package.json'));

// 端到端测试用 `npm run dev -- --mode e2e` 启动：不挂载本地文件存储中间件，
// 保证每个用例都从干净的浏览器存储开始；其余开发模式读写项目内 .pixi-data 目录。
export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [vue()];
  if (mode !== 'e2e') {
    const { createPixiStore } = require('./electron/file-store.cjs') as typeof import('./electron/file-store.cjs');
    const { createDevStorageMiddleware } = require('./electron/dev-middleware.cjs') as typeof import('./electron/dev-middleware.cjs');
    const store = createPixiStore(resolve(__dirname, '.pixi-data'));
    plugins.push({
      name: 'pixi-dev-storage',
      configureServer(server) {
        // 浏览器开发页通过 /__dev/pixi-storage/* 读写 .pixi-data，与桌面端共用文件存储核心
        server.middlewares.use('/__dev/pixi-storage', createDevStorageMiddleware(store));
      },
    });
  }
  return {
    // 使用相对资源路径，便于构建产物部署到任意子目录。
    base: './',
    clearScreen: false,
    logLevel: 'warn',
    plugins,
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    server: {
      host: '127.0.0.1',
      port: 33090,
      strictPort: true,
    },
    preview: {
      host: '127.0.0.1',
      port: 33091,
      strictPort: true,
    },
  };
});
