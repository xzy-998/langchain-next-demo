import { createRequire } from "node:module";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

const { createViteForbiddenPortPlugin } = createRequire(import.meta.url)("../../scripts/port-policy.js") as {
  createViteForbiddenPortPlugin: () => Plugin;
};

// 在 Nest 服务就绪后再次打印 Vite 实际地址，避免地址被后端启动日志覆盖
function createPrintFrontendUrlPlugin(): Plugin {
  return {
    name: "print-frontend-url-after-backend-ready",
    // 监听开发服务，并在后端可访问时重新输出前端地址
    configureServer(server) {
      let checkCount = 0;
      let isChecking = false;
      const timer = setInterval(async () => {
        if (isChecking) return;
        isChecking = true;
        checkCount += 1;
        if (checkCount >= 120) clearInterval(timer);
        try {
          const backendResponse = await fetch(process.env.ANIME_API_URL || "http://127.0.0.1:32000");
          if (!backendResponse.ok) return;
          clearInterval(timer);
          const route = process.env.ANIME_API_URL ? "/anime" : "/chat";
          console.log(`\n前端启动地址：http://127.0.0.1:${server.config.server.port}/#${route}\n`);
        } catch {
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
  // 开发时保留终端输出，便于同时查看前后端地址。
  clearScreen: false,
  // 隐藏 Vite 默认的本机和局域网地址，只保留统一的网页版访问地址。
  logLevel: "warn",
  // 注册 Vue 编译插件和后端就绪后的地址提示插件。
  plugins: [vue(), createPrintFrontendUrlPlugin(), createViteForbiddenPortPlugin()],
  server: {
    // 固定本机地址和端口，避免输出多个容易混淆的访问地址。仓库禁止 517 开头端口。
    host: "127.0.0.1",
    port: 33000,
    strictPort: true,
    // 将前端 API 请求代理到 NestJS 后端。
    proxy: {
      "/api": process.env.ANIME_API_URL || "http://localhost:32000",
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 33001,
    strictPort: true,
  },
});
