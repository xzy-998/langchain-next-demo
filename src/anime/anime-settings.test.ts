import { strict as assert } from "node:assert";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { AnimeSettingsService } from "./anime-settings.service";

// 加密设置重新读取后须保留用户选中的生图方式，旧配置仍按原协议读取。
test("模型连接的生图方式随加密配置保存并恢复", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-image-settings-"));
  const original = process.env.ANIME_SETTINGS_DIR;
  process.env.ANIME_SETTINGS_DIR = root;
  try {
    const image = { baseUrl: "https://provider.example/v1", apiKey: "image-key", model: "image-model" };
    const planner = { ...image, model: "gpt-6.1-sol", imageApi: "responses" as const };
    await new AnimeSettingsService().save({ planner, image });
    const restored = await new AnimeSettingsService().load();
    assert.deepEqual(restored.planner, planner);
    assert.deepEqual(restored.image, image);
  } finally {
    if (original === undefined) delete process.env.ANIME_SETTINGS_DIR;
    else process.env.ANIME_SETTINGS_DIR = original;
    await rm(root, { recursive: true, force: true });
  }
});

// 旧配置仍保留已保存的凭据，仅迁移主模型实际通过的生图检测。
test("主模型检测状态可恢复，旧外接通过状态不会迁移", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-model-verification-settings-"));
  const original = process.env.ANIME_SETTINGS_DIR;
  process.env.ANIME_SETTINGS_DIR = root;
  try {
    const planner = { baseUrl: "https://planner.example/v1", apiKey: "planner-key", model: "writer", plannerApi: "responses" as const };
    const image = { baseUrl: "https://image.example/v1", apiKey: "tool-key", model: "painter", imageApi: "openrouter" as const };
    const settings = new AnimeSettingsService();
    const previousTool = { ...planner, useExternalImageTool: true };
    await settings.save({ planner: previousTool, image });
    const restored = await settings.load();
    assert.deepEqual(restored.planner, planner);
    assert.deepEqual(restored.image, image);
    const previousMain = { ...planner, useExternalImageTool: false };
    await settings.save({ planner: previousMain, image });
    assert.deepEqual((await settings.load()).planner, { ...planner, imageVerified: true });
    const verified = { ...planner, imageVerified: true };
    await settings.save({ planner: verified, image });
    assert.deepEqual((await settings.load()).planner, verified);
  } finally {
    if (original === undefined) delete process.env.ANIME_SETTINGS_DIR;
    else process.env.ANIME_SETTINGS_DIR = original;
    await rm(root, { recursive: true, force: true });
  }
});

// OpenRouter 普通模型目录和图片模型目录使用各自公开的请求路径。
test("OpenRouter 可分别获取分镜与图片模型目录", async (context) => {
  const paths: string[] = [];
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL) => {
    const url = new URL(String(address));
    paths.push(url.pathname);
    return new Response(JSON.stringify({ data: [{ id: url.pathname === "/api/v1/images/models" ? "test/painter" : "test/writer" }] }));
  });
  const service = new AnimeSettingsService();
  const connection = { baseUrl: "https://openrouter.ai/api/v1/", apiKey: "tool-test" };
  const imageConnection = { ...connection, imageApi: "openrouter" as const };
  assert.deepEqual(await service.listModels(connection), { models: ["test/writer"] });
  assert.deepEqual(await service.listModels(imageConnection), { models: ["test/painter"] });
  assert.deepEqual(paths, ["/api/v1/models", "/api/v1/images/models"]);
});

// 使用真实本地 HTTP 服务复现上游响应，验证模型获取无需依赖外网或代理。
async function withModelResponse(value: unknown, run: (baseUrl: string) => Promise<void>, status = 200) {
  const server = createServer((request, response) => {
    assert.equal(request.method, "GET");
    assert.equal(request.url, "/api/v1/models");
    assert.equal(request.headers.authorization, "Bearer test-model-key");
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(value));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try { await run(`http://127.0.0.1:${address.port}/api/v1`); }
  finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

// 原有 OpenAI 响应继续读取 data[].id，去重且保留上游顺序。
test("模型列表保留 OpenAI 格式及模型去重", async () => {
  await withModelResponse({ data: [{ id: "gpt-4.1" }, { id: "gpt-4.1-mini" }, { id: "gpt-4.1" }] }, async (baseUrl) => {
    const result = await new AnimeSettingsService().listModels({ baseUrl: `${baseUrl}/`, apiKey: "test-model-key" });
    assert.deepEqual(result.models, ["gpt-4.1", "gpt-4.1-mini"]);
  });
});

// 智谱 Coding Plan 的 Responses 模型目录使用 models[].slug，而不是 OpenAI 的 data[].id。
test("智谱 Responses 模型目录读取 slug 并去重", async (context) => {
  context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(input), "https://open.bigmodel.cn/api/v1/models");
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer test-model-key");
    return new Response(JSON.stringify({ models: [{ slug: "glm-5.3" }, { slug: "glm-5.3-flash" }, { slug: "glm-5.3" }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
  const result = await new AnimeSettingsService().listModels({ baseUrl: "https://open.bigmodel.cn/api/v1", apiKey: "test-model-key" });
  assert.deepEqual(result.models, ["glm-5.3", "glm-5.3-flash"]);
});

// HTTP 200 的业务失败不能被当作成功获取了空列表。
test("模型接口业务失败时显示上游原因", async () => {
  await withModelResponse({ success: false, code: 1001, msg: "模型列表访问受限" }, async (baseUrl) => {
    await assert.rejects(() => new AnimeSettingsService().listModels({ baseUrl, apiKey: "test-model-key" }), /模型列表访问受限/);
  });
});

// 不猜测 models[].slug 等未确认的供应商字段，未知结构不能显示成获取成功。
test("模型接口结构不匹配时明确报错", async () => {
  await withModelResponse({ models: [{ slug: "unconfirmed-format" }] }, async (baseUrl) => {
    await assert.rejects(() => new AnimeSettingsService().listModels({ baseUrl, apiKey: "test-model-key" }), /响应格式/);
  });
});

// 空列表是有效结果，应交给页面展示没有可选模型的提示。
test("模型接口空列表仍作为有效结果返回", async () => {
  await withModelResponse({ data: [] }, async (baseUrl) => {
    assert.deepEqual(await new AnimeSettingsService().listModels({ baseUrl, apiKey: "test-model-key" }), { models: [] });
  });
});

// 网络异常保留可定位的原因，避免把 DNS 失败误报为配置或密钥错误。
test("模型请求 DNS 失败时保留原因", async (context) => {
  context.mock.method(globalThis, "fetch", async () => {
    throw Object.assign(new TypeError("fetch failed"), { cause: { code: "EAI_AGAIN" } });
  });
  await assert.rejects(() => new AnimeSettingsService().listModels({ baseUrl: "https://models.example/api/v1" }), /域名解析失败.*EAI_AGAIN/);
});

// 上游错误保留 HTTP 状态与业务说明，但不得将回显的 Key 带回页面。
test("模型接口拒绝时显示脱敏的上游原因", async () => {
  await withModelResponse({ error: { message: "权限不足 test-model-key", code: "access_denied" } }, async (baseUrl) => {
    await assert.rejects(() => new AnimeSettingsService().listModels({ baseUrl, apiKey: "test-model-key" }), (error: Error) => {
      assert.match(error.message, /HTTP 403.*权限不足/);
      assert.equal(error.message.includes("test-model-key"), false);
      return true;
    });
  }, 403);
});

// 上游拒绝模型列表请求时，错误需保留 HTTP 状态便于检查地址和 Key。
test("模型列表失败时返回上游 HTTP 状态", async () => {
  let requestedPath = "";
  const server = createServer((request, response) => {
    requestedPath = request.url || "";
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Not Found" }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");

  try {
    const service = new AnimeSettingsService();
    await assert.rejects(
      () => service.listModels({ baseUrl: `http://127.0.0.1:${address.port}/api/v1` }),
      /模型接口返回 HTTP 404/,
    );
    assert.equal(requestedPath, "/api/v1/models");
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
