import { deepEqual, equal, match } from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { McpManager, normalizeServerInput, sanitizeServerKey, toolFullName } from "./mcp-manager";

// 内存版 MCP 服务器：提供一个 echo 工具和一个报错工具，验证连接、工具发现与调用全链路。
function createMemoryServer() {
  const server = new Server({ name: "demo-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [{
      name: "echo",
      description: "回显输入",
      inputSchema: { type: "object", properties: { message: { type: "string", description: "要回显的内容" } }, required: ["message"] },
    }],
  }));
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const args = (request.params.arguments || {}) as Record<string, unknown>;
    if (request.params.name === "echo") return { content: [{ type: "text", text: `echo:${String(args.message || "")}` }] };
    return { content: [{ type: "text", text: "模拟失败" }], isError: true };
  });
  return server;
}

function createFactory(hooks: { connections: number }) {
  return () => {
    hooks.connections += 1;
    // 每次连接分配一条新的内存传输对：客户端侧交给管理器，服务器侧挂上 echo 工具。
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    void createMemoryServer().connect(serverTransport).catch(() => undefined);
    return clientTransport;
  };
}

function waitStatus(manager: McpManager, id: string, state: "connected" | "error" | "disconnected", timeoutMs = 8000) {
  return new Promise<void>((resolve, reject) => {
    const started = Date.now();
    const timer = setInterval(() => {
      const status = manager.statusList().find((item) => item.id === id);
      if (status?.state === state) {
        clearInterval(timer);
        resolve();
        return;
      }
      if (Date.now() - started > timeoutMs) {
        clearInterval(timer);
        reject(new Error(`等待状态 ${state} 超时：${JSON.stringify(status)}`));
      }
    }, 50);
  });
}

async function main() {
  // 工具名收敛：非安全字符替换为下划线并截断到 64。
  equal(sanitizeServerKey("文件 助手"), "server");
  equal(sanitizeServerKey("Files Helper!"), "files-helper");
  equal(toolFullName("fs", "read_file"), "mcp__fs__read_file");
  equal(toolFullName("文 件", "read#file"), "mcp_______read_file");
  match(toolFullName("x", "a".repeat(80)), /^mcp__x__a{56}$/);

  // 配置校验：stdio 缺 command、http 缺 url、非法 url 都要明确拒绝。
  match(String(throws(() => normalizeServerInput(undefined, { name: "a", transport: "stdio" }, []))), /command/);
  match(String(throws(() => normalizeServerInput(undefined, { name: "a", transport: "http", url: "ftp://x" }, []))), /http\/https|有效的/);
  match(String(throws(() => normalizeServerInput(undefined, { name: "a", transport: "http" }, []))), /url/);

  // 工具名标识冲突时自动追加序号；同名两次创建以第二次生成 files-2。
  const first = normalizeServerInput(undefined, { name: "files", transport: "stdio", command: "node", enabled: false }, []);
  const second = normalizeServerInput(undefined, { name: "files", transport: "stdio", command: "node", enabled: false }, [first.key]);
  equal(first.key, "files");
  equal(second.key, "files-2");

  // 全链路：创建 → 连接 → 工具发现 → 调用 → 停用 → 持久化重启自动重连。
  const directory = mkdtempSync(path.join(tmpdir(), "mcp-manager-test-"));
  try {
    const manager = new McpManager(directory, createFactory({ connections: 0 }));
    const created = await manager.createServer({ name: "测试服务器", transport: "http", url: "http://127.0.0.1:9/mcp", enabled: false });
    // 中文名没有安全 ASCII 段时回退 server；展示名不受影响。
    equal(created.key, "server");
    // http 配置走不了内存传输工厂时由工厂兜底返回内存对，这里仅验证配置持久化。
    deepEqual(manager.listServers().map((item) => item.name), ["测试服务器"]);
    const raw = JSON.parse(readFileSync(path.join(directory, "mcp-servers.json"), "utf8")) as { servers: Array<{ name: string }> };
    equal(raw.servers[0].name, "测试服务器");

    // 换用可连接的 stdio 配置验证工具桥接。
    const stdio = await manager.createServer({ name: "Demo Files", transport: "stdio", command: "echo", args: ["demo"], enabled: true });
    await waitStatus(manager, stdio.id, "connected");
    const tools = manager.listTools();
    equal(tools.length, 1);
    equal(tools[0].name, "mcp__demo-files__echo");
    equal(tools[0].toolName, "echo");
    deepEqual(tools[0].inputSchema.required, ["message"]);
    const call = await manager.callTool(stdio.id, "echo", { message: "你好" });
    equal(call.isError, false);
    equal(call.content, "echo:你好");
    // 工具定义与执行：agent 工具循环看到的名称与执行结果。
    const definitions = manager.toolDefinitions();
    equal(definitions.length, 1);
    equal(definitions[0].parameters.message.required, true);
    equal(await definitions[0].execute({ message: "桥接" }, {}), "echo:桥接");
    const status = manager.statusList().find((item) => item.id === stdio.id);
    equal(status?.toolCount, 1);

    // 停用后断开且工具不再暴露。
    await manager.updateServer(stdio.id, { enabled: false });
    await waitStatus(manager, stdio.id, "disconnected");
    equal(manager.listTools().length, 0);

    // 持久化：新实例从磁盘读配置并自动重连启用中的服务器。
    await manager.updateServer(stdio.id, { enabled: true });
    const restarted = new McpManager(directory, createFactory({ connections: 0 }));
    await restarted.start();
    await waitStatus(restarted, stdio.id, "connected");
    equal(restarted.listTools()[0].name, "mcp__demo-files__echo");
    await restarted.dispose();

    // 连接失败进入 error 状态而不是卡在 connecting。
    const failing = new McpManager(path.join(directory, "fail"), () => {
      throw new Error("无法启动进程");
    });
    const bad = await failing.createServer({ name: "bad", transport: "stdio", command: "nope", enabled: true });
    await waitStatus(failing, bad.id, "error");
    match(String(failing.statusList().find((item) => item.id === bad.id)?.error || ""), /无法启动进程/);
    await failing.dispose();

    await manager.dispose();
    console.log("mcp-manager 测试全部通过");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function throws(action: () => unknown) {
  try {
    action();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return "";
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
