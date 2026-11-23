import "reflect-metadata";
import { strict as assert } from "node:assert";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// 启动真实 Nest 应用验证本分支运行边界：动漫接口可用，会话接口不注册。
test("动漫分支后端只注册动漫服务接口", async () => {
  const installRoot = await mkdtemp(join(tmpdir(), "anime-independent-app-"));
  const outputRoot = join(installRoot, "custom output");
  const environmentKeys = ["ANIME_PACKAGED", "ANIME_INSTALL_DIR", "ANIME_OUTPUT_DIR", "ANIME_SETTINGS_DIR"];
  const previousEnvironment = new Map(environmentKeys.map(key => [key, process.env[key]]));
  try {
    delete process.env.ANIME_OUTPUT_DIR;
    delete process.env.ANIME_SETTINGS_DIR;
    process.env.ANIME_PACKAGED = "1";
    process.env.ANIME_INSTALL_DIR = installRoot;
    await writeFile(join(installRoot, ".env.local"), 'ANIME_OUTPUT_DIR="custom output"\nANIME_SETTINGS_DIR="custom settings"\n');
    const { NestFactory } = await import("@nestjs/core");
    const { AppModule } = await import("../app.module");
    const app = await NestFactory.create(AppModule, { bodyParser: false, logger: false });
    await app.listen(0, "127.0.0.1");
    try {
      const address = app.getHttpServer().address();
      if (!address || typeof address === "string") throw new Error("测试服务未返回实际监听地址");
      const baseUrl = `http://127.0.0.1:${address.port}`;
      const animeResponse = await fetch(`${baseUrl}/api/anime/capabilities`);
      assert.equal(animeResponse.ok, true);
      assert.equal((await animeResponse.json()).maxFps, 240);
      const chatResponse = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      assert.equal(chatResponse.status, 404);

      // 安装目录中的本机配置同时控制任务、剪辑、素材、上传暂存和模型配置。
      const settingsResponse = await fetch(`${baseUrl}/api/anime/settings`);
      assert.equal(settingsResponse.status, 200);
      assert.equal((await settingsResponse.json()).storage.root, join(installRoot, "custom settings", "config"));
      for (const resource of ["projects", "edits", "media"]) {
        assert.equal((await fetch(`${baseUrl}/api/anime/${resource}`)).status, 200);
      }
      assert.deepEqual((await readdir(outputRoot)).sort(), ["edits", "media"]);

      // 使用不支持的素材类型，验证磁盘暂存位置和请求失败后的清理，无需转码。
      const form = new FormData();
      form.append("file", new Blob(["test"]), "test.wav");
      const uploadResponse = await fetch(`${baseUrl}/api/anime/media/unknown?name=test.wav`, { method: "POST", body: form });
      assert.equal(uploadResponse.status, 400);
      assert.deepEqual(await readdir(join(outputRoot, "media", "uploads")), []);
    } finally {
      await app.close();
    }
  } finally {
    for (const [key, value] of previousEnvironment) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(installRoot, { recursive: true, force: true });
  }
});

// 检查前端真实入口，防止本分支重新把动漫页面挂回会话工作台外壳。
test("动漫前端入口直接渲染动漫工坊且不依赖会话状态", async () => {
  const readSource = async (relativePath: string) => readFile(join(process.cwd(), relativePath), "utf8");
  const mainSource = await readSource("apps/vue-frontend/src/main.ts");
  const appSource = await readSource("apps/vue-frontend/src/App.vue");
  const animeSource = await readSource("apps/vue-frontend/src/views/anime/index.vue");
  const pageSource = await readSource("apps/vue-frontend/index.html");
  const electronSource = await readSource("apps/electron/main.js");
  const startScriptSource = await readSource("scripts/start-anime.mjs");
  const viteSource = await readSource("apps/vue-frontend/vite.config.ts");
  const frontendPackageSource = await readSource("apps/vue-frontend/package.json");

  assert.equal(mainSource.includes("createPinia"), false, "动漫入口不应初始化会话 Pinia store");
  assert.equal(mainSource.includes("router"), false, "动漫入口不应挂载多页面会话路由");
  assert.equal(mainSource.includes("chat.css"), false, "动漫入口不应加载会话样式");
  assert.equal(appSource.includes("layout/home.vue"), false, "动漫入口不应渲染会话工作台外壳");
  assert.equal(appSource.includes("views/anime/index.vue"), true, "应用入口应直接渲染动漫工坊");
  assert.equal(animeSource.includes("useChatStore"), false, "动漫页面不应读取会话状态");
  assert.equal(animeSource.includes("使用已有配置"), false, "动漫模型配置不应提供会话配置复用入口");
  assert.equal(pageSource.includes("<title>逐帧动漫工坊</title>"), true, "独立动漫页面应使用产品标题");
  assert.equal(electronSource.includes("ELECTRON_WINDOW_TITLE"), true, "Electron 应支持启动器传入产品标题");
  assert.equal(startScriptSource.includes('ELECTRON_WINDOW_TITLE: "逐帧动漫工坊"'), true, "动漫启动器应传入独立产品标题");
  assert.equal(startScriptSource.includes("createRequire"), true, "启动器应直接解析 Electron 可执行文件");
  assert.equal(startScriptSource.includes("npm_execpath"), false, "启动器不应通过嵌套 npm 进程打开 Electron");
  assert.equal(viteSource.includes("emptyOutDir: true"), true, "独立前端构建必须清空旧会话产物");
  assert.equal(frontendPackageSource.includes("node scripts/clean-dist.mjs"), true, "构建脚本必须先清理历史产物目录");
});
