import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

const { createViteForbiddenPortPlugin } = createRequire(import.meta.url)("../../scripts/port-policy.js") as {
  createViteForbiddenPortPlugin: () => Plugin;
};

// 在动漫后端可访问后输出独立前端地址，避免地址被后端启动日志覆盖。
function createPrintFrontendUrlPlugin(): Plugin {
  return {
    name: "print-frontend-url-after-backend-ready",
    // 监听开发服务，并在后端可访问时输出本分支唯一页面地址。
    configureServer(server) {
      let checkCount = 0;
      let isChecking = false;
      const timer = setInterval(async () => {
        if (isChecking) return;
        isChecking = true;
        checkCount += 1;
        if (checkCount >= 120) clearInterval(timer);
        try {
          const backendResponse = await fetch(process.env.ANIME_API_URL || "http://127.0.0.1:32200");
          if (!backendResponse.ok) return;
          clearInterval(timer);
          console.log(`\n前端启动地址：http://127.0.0.1:${server.config.server.port}/\n`);
        } catch {
          // 后端尚未完成监听时继续检查，超时后停止提示。
        } finally {
          isChecking = false;
        }
      }, 500);

      server.httpServer?.once("close", () => clearInterval(timer));
    },
  };
}

export default defineConfig({
  // 使用相对资源路径，保证前端文件可被 Electron file 协议加载。
  base: "./",
  // 开发时保留终端输出，便于同时查看前后端状态。
  clearScreen: false,
  // 隐藏 Vite 默认地址，只保留独立动漫前端地址。
  logLevel: "warn",
  // 每次构建前清空 dist，防止旧会话页面产物进入独立应用包。
  build: { emptyOutDir: true },
  // 注册 Vue 编译插件、后端就绪提示插件和端口保护插件。
  plugins: [vue(), createPrintFrontendUrlPlugin(), createViteForbiddenPortPlugin()],
  server: {
    // 固定本机地址和独立端口，避免与会话服务混淆。仓库禁止 517 开头端口。
    host: "127.0.0.1",
    port: 33200,
    strictPort: true,
    // 将动漫 API 请求代理到 NestJS 后端。
    proxy: {
      "/api": process.env.ANIME_API_URL || "http://127.0.0.1:32200",
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 33201,
    strictPort: true,
  },
});
