import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // 构建独立播放运行时给导出 HTML 内联使用，打包进 PixiJS 全部依赖。
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'public/runtime',
    emptyOutDir: true,
    minify: 'esbuild',
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    lib: {
      entry: resolve(__dirname, 'src/runtime/export-entry.ts'),
      name: 'PixiLowcode',
      formats: ['iife'],
      fileName: () => 'pixi-lowcode-runtime.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        extend: false,
      },
    },
  },
});
