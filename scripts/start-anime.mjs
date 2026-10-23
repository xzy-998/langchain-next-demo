import path from "node:path";
import { fileURLToPath } from "node:url";
import concurrently from "concurrently";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// 使用独立端口启动动漫前后端，不打包、不影响现有 32000/33000 服务。
const { result } = concurrently([
  { name: "动漫后端", command: "node -r ts-node/register src/main.ts", cwd: projectRoot, env: { PORT: "32200" } },
  { name: "动漫前端", command: "node node_modules/vite/bin/vite.js --port 33200", cwd: path.join(projectRoot, "apps", "vue-frontend"), env: { ANIME_API_URL: "http://127.0.0.1:32200" } },
], { killOthersOn: ["success", "failure"], successCondition: "first", prefix: "name" });

// 任一服务退出时终止本次启动的另一服务，并向终端保留失败状态。
await result.catch(() => { process.exitCode = 1; });
