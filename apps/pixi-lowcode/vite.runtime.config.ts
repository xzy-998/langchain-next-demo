import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * 播放运行时固定使用 WebGL 渲染：将自动探测中无法走到的 WebGPU 与 Canvas 渲染器
 * 替换为精简桩，避免 inlineDynamicImports 把两套渲染器一并打入产物。
 */
function webglOnlyRuntimePlugin(): Plugin {
  const virtualPrefix = '\0pixi-webgl-only:';
  const stubs: Record<string, string> = {
    WebGPURenderer:
      'export class WebGPURenderer { async init() { throw new Error("WebGPU renderer is not included in the WebGL runtime"); } }',
    CanvasRenderer:
      'export class CanvasRenderer { async init() { throw new Error("Canvas renderer is not included in the WebGL runtime"); } }',
  };

  return {
    name: 'pixi-webgl-only-runtime',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || !source.endsWith('.mjs')) return null;
      for (const key of Object.keys(stubs)) {
        if (source.endsWith(`/${key}.mjs`)) {
          return `${virtualPrefix}${key}`;
        }
      }
      return null;
    },
    load(id) {
      if (!id.startsWith(virtualPrefix)) return null;
      const key = id.slice(virtualPrefix.length);
      return stubs[key] ?? null;
    },
  };
}

export default defineConfig({
  plugins: [webglOnlyRuntimePlugin()],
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
