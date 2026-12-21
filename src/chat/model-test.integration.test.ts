import { deepEqual, equal, match } from "node:assert/strict";
import * as http from "node:http";
import { bootstrap } from "../main";

// 连接测试与模型列表接口：用本地假 OpenAI 服务验证地址自动补 /v1、成功回显、鉴权失败、路径回退与超时等结果。
async function main() {
  const app = await bootstrap({ port: 0, host: "127.0.0.1" });
  const url = await app.getUrl();
  const fakeServers: Array<http.Server> = [];

  const startFake = (handler: (req: http.IncomingMessage, res: http.ServerResponse) => void) =>
    new Promise<number>((resolve) => {
      const server = http.createServer(handler);
      fakeServers.push(server);
      server.listen(0, "127.0.0.1", () => resolve((server.address() as { port: number }).port));
    });

  const test = async (route: string, body: unknown) => {
    const response = await fetch(`${url}${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as Record<string, unknown>;
    equal(response.status, 200, `接口本身必须 200：${JSON.stringify(data)}`);
    return data;
  };

  try {
    // 1. 成功：只填域名的地址自动补 /v1 后请求 chat.completions 并回显回复。
    const okPaths: string[] = [];
    const okPort = await startFake((req, res) => {
      okPaths.push(req.url || "");
      if ((req.url || "").endsWith("/v1/chat/completions")) {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: "ok" } }] }));
      } else {
        res.statusCode = 404;
        res.end("not found");
      }
    });
    const ok = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${okPort}`, apiKey: "sk-fake", model: "demo-model" });
    equal(ok.ok, true, JSON.stringify(ok));
    match(String(ok.reply), /ok/);
    equal(typeof ok.latencyMs, "number");
    deepEqual(okPaths, ["/v1/chat/completions"], "根地址应自动补 /v1 后请求");

    // 2. 鉴权失败：返回 401 时把真实错误透传给界面，不套通用文案。
    const deniedPort = await startFake((req, res) => {
      res.statusCode = 401;
      res.end(JSON.stringify({ code: "INVALID_API_KEY", message: "Invalid API key" }));
    });
    const denied = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${deniedPort}`, apiKey: "sk-bad", model: "demo-model" });
    equal(denied.ok, false);
    equal(denied.status, 401);
    match(String(denied.error), /INVALID_API_KEY/);
    equal(denied.hint, undefined, "鉴权失败与路径无关，不应给出 /v1 提示");

    // 3. 路径回退：自定义路径 /gateway 失败但 /gateway/v1 正常时，返回成功并回传生效地址。
    let v1Hits = 0;
    const hintPort = await startFake((req, res) => {
      res.setHeader("Content-Type", "application/json");
      if ((req.url || "").endsWith("/v1/chat/completions")) {
        v1Hits += 1;
        res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: "pong" } }] }));
      } else {
        res.statusCode = 502;
        res.end(JSON.stringify({ error: { message: "Upstream access forbidden" } }));
      }
    });
    const hinted = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${hintPort}/gateway`, apiKey: "sk-fake", model: "demo-model" });
    equal(v1Hits, 1, "失败后应自动用 /v1 复测一次");
    equal(hinted.ok, true, JSON.stringify(hinted));
    match(String(hinted.hint || ""), /\/v1/);
    equal(hinted.baseUrl, `http://127.0.0.1:${hintPort}/gateway/v1`);
    match(String(hinted.reply), /pong/);

    // 4. 超时：服务慢于客户端时限时，报告超时而不是笼统失败。
    const slowPort = await startFake((req, res) => {
      setTimeout(() => {
        res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: "late" } }] }));
      }, 3000);
    });
    const timedOut = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${slowPort}`, apiKey: "sk-fake", model: "demo-model", timeoutMs: 400 });
    equal(timedOut.ok, false);
    match(String(timedOut.error), /超时/);

    // 5. 参数校验：缺模型名直接 400。
    const invalid = await fetch(`${url}/api/models/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ baseUrl: "http://127.0.0.1:1", apiKey: "sk" }),
    });
    equal(invalid.status, 400);

    // 6. 模型列表：自定义路径 /gateway/models 可用时直接返回，不附加 baseUrl。
    const listPort = await startFake((req, res) => {
      if (req.url === "/gateway/models") {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ data: [{ id: "model-a" }, { id: "model-b" }] }));
      } else {
        res.statusCode = 404;
        res.end("not found");
      }
    });
    const list = await test("/api/models", { baseUrl: `http://127.0.0.1:${listPort}/gateway`, apiKey: "sk-fake" });
    deepEqual(list.models, ["model-a", "model-b"]);
    equal(list.baseUrl, undefined);

    // 7. 模型列表：只填域名时自动补 /v1 请求 /v1/models，并回传生效地址供界面回填。
    const listV1Paths: string[] = [];
    const listV1Port = await startFake((req, res) => {
      listV1Paths.push(req.url || "");
      if (req.url === "/v1/models") {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ data: [{ id: "tokenhub-model" }] }));
      } else {
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/plain");
        res.end("404 page not found");
      }
    });
    const listAuto = await test("/api/models", { baseUrl: `http://127.0.0.1:${listV1Port}`, apiKey: "sk-fake" });
    deepEqual(listV1Paths, ["/v1/models"], "根地址应直接请求 /v1/models");
    deepEqual(listAuto.models, ["tokenhub-model"]);
    equal(listAuto.baseUrl, `http://127.0.0.1:${listV1Port}/v1`);

    // 8. 模型列表：自定义路径 /gateway/models 404 时自动尝试 /gateway/v1/models 并返回生效地址。
    let listFallbackHits = 0;
    const listFallbackPort = await startFake((req, res) => {
      if (req.url === "/gateway/v1/models") {
        listFallbackHits += 1;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ data: [{ id: "fallback-model" }] }));
      } else {
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/plain");
        res.end("404 page not found");
      }
    });
    const listFallback = await test("/api/models", { baseUrl: `http://127.0.0.1:${listFallbackPort}/gateway`, apiKey: "sk-fake" });
    equal(listFallbackHits, 1, "自定义路径失败后应自动用 /v1/models 重试一次");
    deepEqual(listFallback.models, ["fallback-model"]);
    equal(listFallback.baseUrl, `http://127.0.0.1:${listFallbackPort}/gateway/v1`);

    // 9. 模型列表：上游接口不可用时返回 502 与提示文案。
    const listBadPort = await startFake((_req, res) => {
      res.statusCode = 401;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: { message: "bad key" } }));
    });
    const listBad = await fetch(`${url}/api/models`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ baseUrl: `http://127.0.0.1:${listBadPort}`, apiKey: "sk-bad" }),
    });
    equal(listBad.status, 502);
    const listBadData = (await listBad.json()) as Record<string, unknown>;
    match(String(listBadData.error), /模型列表请求失败/);

    console.log("ok 连接测试与模型列表：根地址自动补 /v1、成功回显、鉴权失败透传、路径回退与超时分类");
  } finally {
    fakeServers.forEach((server) => server.close());
    await app.close();
  }
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
