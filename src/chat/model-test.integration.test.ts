import { equal, match } from "node:assert/strict";
import * as http from "node:http";
import { bootstrap } from "../main";

// 连接测试接口：用本地假 OpenAI 服务验证成功、鉴权失败、路径提示与超时四类结果。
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
    // 1. 成功：假服务按 OpenAI chat.completions 结构返回。
    const okPort = await startFake((req, res) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: "ok" } }] }));
    });
    const ok = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${okPort}`, apiKey: "sk-fake", model: "demo-model" });
    equal(ok.ok, true, JSON.stringify(ok));
    match(String(ok.reply), /ok/);
    equal(typeof ok.latencyMs, "number");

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

    // 3. 路径提示：根路径 502 但 /v1 正常时，提示用户补 /v1 且返回成功标记。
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
    const hinted = await test("/api/models/test", { baseUrl: `http://127.0.0.1:${hintPort}`, apiKey: "sk-fake", model: "demo-model" });
    equal(v1Hits, 1, "失败后应自动用 /v1 复测一次");
    equal(hinted.ok, true, JSON.stringify(hinted));
    match(String(hinted.hint || ""), /\/v1/);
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

    console.log("ok 连接测试：成功回显、鉴权失败透传、/v1 路径提示与超时分类");
  } finally {
    fakeServers.forEach((server) => server.close());
    await app.close();
  }
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
