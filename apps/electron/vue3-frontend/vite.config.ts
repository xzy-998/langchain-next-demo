import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

const { createViteForbiddenPortPlugin } = createRequire(import.meta.url)("../../../scripts/port-policy.js") as {
  createViteForbiddenPortPlugin: () => Plugin;
};

// 仅开发服务更新类型声明，生产打包直接使用已维护的声明。
export default defineConfig(({ command }) => ({
  // 使用相对资源路径，保证生产页面可被 Electron 自定义协议加载。
  base: "./",
  // 注册 Vue 单文件组件编译插件，并禁止 517 开头端口。
  plugins: [
    vue(),
    {
      name: "electron-html-no-crossorigin",
      transformIndexHtml(html) {
        // 自定义协议同源加载不需要 CORS，去掉 Vite 默认的 crossorigin，避免安装包内模块脚本被拦截。
        return html.replace(/\s+crossorigin(?:="[^"]*")?/g, "");
      },
    },
    createViteForbiddenPortPlugin(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      dts: command === "serve" && "src/auto-imports.d.ts",
    }),
    Components({
      resolvers: [ElementPlusResolver({ importStyle: "css" })],
      dts: command === "serve" && "src/components.d.ts",
      dirs: ["src/components"],
      deep: false,
    }),
  ],
  server: {
    // 仓库禁止 517 开头端口，不使用 Vite 默认 5173。
    host: "0.0.0.0",
    port: 33100,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 33101,
    strictPort: true,
  },
  build: {
    // 将生产文件输出到 Electron 项目的 vue-dist 目录。
    outDir: "../vue-dist",
    // 构建前清理旧的前端产物，避免残留文件进入安装包。
    emptyOutDir: true,
    // 生产包不发布源码映射，减少安装包体积。
    sourcemap: false,
    // 构建时不额外统计压缩体积，缩短打包过程。
    reportCompressedSize: false,
  },
}));
