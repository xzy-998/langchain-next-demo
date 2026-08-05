import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

// 在 Nest 服务就绪后再次打印 Vite 实际地址，避免地址被后端启动日志覆盖
function createPrintFrontendUrlPlugin(): Plugin {
  return {
    name: "print-frontend-url-after-backend-ready",
    // 监听开发服务，并在后端可访问时重新输出前端地址
    configureServer(server) {
      let checkCount = 0;
      const timer = setInterval(async () => {
        checkCount += 1;
        if (checkCount >= 120) clearInterval(timer);
        try {
          const response = await fetch("http://localhost:32000");
          if (!response.ok) return;
          clearInterval(timer);
          server.config.logger.info("\n前端启动地址：");
          server.printUrls();
          server.config.logger.info("接口文档地址：http://localhost:32000/api-docs\n");
        } catch {}
      }, 500);

      server.httpServer?.once("close", () => clearInterval(timer));
    },
  };
}

export default defineConfig({
  base: "./",
  clearScreen: false,
  plugins: [vue(), createPrintFrontendUrlPlugin()],
  server: {
    host: "0.0.0.0",
    proxy: {
      "/api": "http://localhost:32000",
    },
  },
});
