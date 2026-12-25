import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

const { createViteForbiddenPortPlugin } = createRequire(import.meta.url)("../../scripts/port-policy.js") as {
  createViteForbiddenPortPlugin: () => Plugin;
};
const { createDevStorageMiddleware } = createRequire(import.meta.url)("../../scripts/lib/dev-storage.cjs") as {
  createDevStorageMiddleware: (options: { projectRoot: string }) => (request: unknown, response: unknown, next: () => void) => void;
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
          const backendResponse = await fetch("http://127.0.0.1:32000");
          if (!backendResponse.ok) return;
          clearInterval(timer);
          console.log("\n前端启动地址：http://127.0.0.1:33000/#/chat\n");
        } catch {
        } finally {
          isChecking = false;
        }
      }, 500);

      server.httpServer?.once("close", () => clearInterval(timer));
    },
  };
}

// 开发环境将网页端的会话与模型配置写入项目内本地文件，模型配置单独全文件加密，生产构建不启用。
function createDevLocalStoragePlugin(): Plugin {
  const projectRoot = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
  const middleware = createDevStorageMiddleware({ projectRoot });
  return {
    name: "dev-local-file-storage",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        void middleware(request, response, () => next());
      });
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
  plugins: [vue(), createPrintFrontendUrlPlugin(), createDevLocalStoragePlugin(), createViteForbiddenPortPlugin()],
  server: {
    // 固定本机地址和端口，避免输出多个容易混淆的访问地址。仓库禁止 517 开头端口。
    host: "127.0.0.1",
    port: 33000,
    strictPort: true,
    // 将前端 API 请求代理到 NestJS 后端；上游热重启或异常断开时立即收尾客户端响应。
    proxy: {
      "/api": {
        target: "http://localhost:32000",
        configure(proxy) {
          proxy.on("proxyRes", (proxyRes, _req, res) => {
            // 上游响应尚未完整结束就断开（如 Nest 开发服务热重启），http-proxy 不会结束已发送响应头的
            // 浏览器连接，前端会一直挂到 90 秒空闲超时。这里主动结束响应，让前端立刻进入可继续的中断态。
            const closeIfDropped = () => {
              if (proxyRes.complete || res.writableEnded || res.destroyed) return;
              res.end();
            };
            proxyRes.once("aborted", closeIfDropped);
            proxyRes.once("error", closeIfDropped);
            proxyRes.once("close", closeIfDropped);
          });
          // 流式响应开始后代理请求出错时，Vite 默认只写日志不关闭客户端连接，这里补上收尾。
          proxy.on("error", (_error, _req, res) => {
            if (!res || !("headersSent" in res)) return;
            if (res.headersSent && !res.writableEnded && !res.destroyed) res.end();
          });
        },
      },
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 33001,
    strictPort: true,
  },
});
