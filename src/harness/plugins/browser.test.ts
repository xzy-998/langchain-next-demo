import { equal, match } from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createHarness } from "../kernel";
import { toolsPlugin, type ToolRegistry } from "./tools";
import { browserPlugin } from "./browser";

function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve().then(fn).then(() => console.log("ok", name));
}

// Electron utilityProcess 的 parentPort 形状：postMessage 发送，message 事件携带 { data }。
type FakePort = {
  sent: Array<Record<string, unknown>>;
  handlers: Array<(event: { data: unknown }) => void>;
  postMessage: (message: unknown) => void;
  on: (event: "message", handler: (event: { data: unknown }) => void) => void;
  emit: (data: unknown) => void;
};

function createFakePort(): FakePort {
  const port: FakePort = {
    sent: [],
    handlers: [],
    postMessage(message) { port.sent.push(message as Record<string, unknown>); },
    on(event, handler) { if (event === "message") port.handlers.push(handler); },
    emit(data) { port.handlers.forEach((handler) => handler({ data })); },
  };
  return port;
}

const portOwner = process as { parentPort?: unknown };

async function main() {
  await test("无 parentPort（开发链路未配置桥接）时不注册浏览器工具", async () => {
    delete portOwner.parentPort;
    delete process.env.CHAT_DEV_BROWSER_BRIDGE_PORT;
    delete process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN;
    try {
      const ctx = createHarness([toolsPlugin, browserPlugin]);
      const names = ctx.get<ToolRegistry>("tools").list().map((tool) => tool.name);
      equal(names.some((name) => name.startsWith("browser_")), false, "独立后端不得出现浏览器工具");
    } finally {
      delete portOwner.parentPort;
    }
  });

  await test("electron:chat 开发态桥接环境变量存在时注册工具并携带令牌请求", async () => {
    delete portOwner.parentPort;
    delete process.env.CHAT_DEV_BROWSER_BRIDGE_PORT;
    delete process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN;
    const requests: Array<{ token: string; body: { action?: string; payload?: Record<string, unknown> } }> = [];
    const server = createServer((request, response) => {
      const chunks: Buffer[] = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as { action?: string; payload?: Record<string, unknown> };
        requests.push({ token: String(request.headers["x-chat-dev-bridge-token"] || ""), body });
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        if (body.action === "click") {
          response.end(JSON.stringify({ ok: false, error: "元素不存在" }));
          return;
        }
        response.end(JSON.stringify({
          ok: true,
          result: { title: "开发页", url: "http://example.com/", text: "开发态文本", elements: [{ i: 0, tag: "button", text: "按钮" }] },
        }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address() as AddressInfo;
    process.env.CHAT_DEV_BROWSER_BRIDGE_PORT = String(address.port);
    process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN = "dev-bridge-token";
    try {
      const ctx = createHarness([toolsPlugin, browserPlugin]);
      const tools = ctx.get<ToolRegistry>("tools");
      equal(tools.list().some((tool) => tool.name === "browser_navigate"), true);
      const snapshotText = await tools.execute("browser_snapshot", {});
      match(snapshotText, /开发页/);
      match(snapshotText, /开发态文本/);
      equal(requests[0]?.token, "dev-bridge-token");
      equal(requests[0]?.body.action, "snapshot");
      match(await tools.execute("browser_click", { index: 0 }), /元素不存在/);
      equal(requests[1]?.body.action, "click");
      equal(requests[1]?.body.payload?.index, 0);
    } finally {
      delete process.env.CHAT_DEV_BROWSER_BRIDGE_PORT;
      delete process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN;
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  await test("parentPort 存在时注册工具并桥接主进程", async () => {
    const port = createFakePort();
    portOwner.parentPort = port;
    try {
      const ctx = createHarness([toolsPlugin, browserPlugin]);
      const tools = ctx.get<ToolRegistry>("tools");
      const names = tools.list().map((tool) => tool.name);
      for (const name of ["browser_navigate", "browser_snapshot", "browser_click", "browser_type", "browser_evaluate", "browser_close"]) {
        equal(names.includes(name), true, `缺少工具 ${name}`);
      }

      const pending = tools.execute("browser_navigate", { url: "http://example.com/" });
      await Promise.resolve();
      const sent = port.sent.at(-1) as { type: string; id: string; action: string; payload: Record<string, unknown> } | undefined;
      equal(sent?.type, "browser");
      equal(sent?.action, "navigate");
      equal(sent?.payload.url, "http://example.com/");
      port.emit({ type: "browser-response", id: sent!.id, ok: true, result: { title: "示例页", url: "http://example.com/", text: "", elements: [] } });
      match(await pending, /示例页/);

      const snapshotRun = tools.execute("browser_snapshot", {});
      await Promise.resolve();
      const snapshotSent = port.sent.at(-1) as { action: string; id: string };
      equal(snapshotSent.action, "snapshot");
      port.emit({
        type: "browser-response", id: snapshotSent.id, ok: true,
        result: { title: "T", url: "http://x/", text: "可见文本", elements: [{ i: 0, tag: "button", text: "提交" }, { i: 1, tag: "input", text: "搜索" }] },
      });
      const snapshotText = await snapshotRun;
      match(snapshotText, /\[0\] button 提交/);
      match(snapshotText, /\[1\] input 搜索/);
      match(snapshotText, /可见文本/);

      const typeRun = tools.execute("browser_type", { index: 1, text: "关键词", submit: true });
      await Promise.resolve();
      const typeSent = port.sent.at(-1) as { action: string; id: string; payload: Record<string, unknown> };
      equal(typeSent.action, "type");
      equal(typeSent.payload.index, 1);
      equal(typeSent.payload.text, "关键词");
      equal(typeSent.payload.submit, true);
      port.emit({ type: "browser-response", id: typeSent.id, ok: true, result: { ok: true } });
      match(await typeRun, /已输入|ok/);

      const failRun = tools.execute("browser_click", { index: 0 });
      await Promise.resolve();
      const clickSent = port.sent.at(-1) as { id: string };
      port.emit({ type: "browser-response", id: clickSent.id, ok: false, error: "元素不存在" });
      match(await failRun, /元素不存在/);
    } finally {
      delete portOwner.parentPort;
    }
  });

  console.log("ok 浏览器工具：注册条件与主进程桥接");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
