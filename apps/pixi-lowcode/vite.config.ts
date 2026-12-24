import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// 本仓库约定不使用 517 开头的端口，这里固定 33090 / 33091 并禁止自动换端口。
export default defineConfig({
  // 使用相对资源路径，便于构建产物部署到任意子目录。
  base: './',
  clearScreen: false,
  logLevel: 'warn',
  plugins: [vue()],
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
});
