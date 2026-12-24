import { randomUUID } from "node:crypto";
import { promises as fs, mkdirSync, readFileSync } from "node:fs";
import * as path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport, getDefaultEnvironment } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { ToolDefinition } from "../harness/types";
import { decryptSecretTree, encryptSecretTree } from "../secret-box";
import type { McpCallResult, McpConnectionState, McpPersistedFile, McpServerConfig, McpServerInput, McpServerStatus, McpToolInfo } from "./mcp-types";

// 单次工具调用或列取工具的超时；连接初始化单独放宽。
const REQUEST_TIMEOUT_MS = 60_000;
const CONNECT_TIMEOUT_MS = 20_000;
// 连接意外断开后的重连间隔；仅对启用的服务器生效。
const RETRY_DELAY_MS = 15_000;
const MAX_TOOL_OUTPUT = 32_000;
const MAX_STDERR_BUFFER = 2_000;

// 与 workspace 插件一致的数据目录解析：安装版由 CHAT_DATA_DIRECTORY 指向可写目录。
export function resolveMcpDataDir(env: NodeJS.ProcessEnv = process.env, cwd = process.cwd()) {
  return path.resolve(env.CHAT_DATA_DIRECTORY || path.join(cwd, ".chat-data"));
}

// 把展示名收敛为工具名安全段：字母数字、下划线与短横线，非空时回退 server。
export function sanitizeServerKey(input: string) {
  const slug = input.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^[-_]+|[-_]+$/g, "").slice(0, 40);
  return slug || "server";
}

// 模型可见工具名必须匹配 OpenAI 兼容接口的 ^[a-zA-Z0-9_-]{1,64}$。
export function toolFullName(serverKey: string, toolName: string) {
  return `mcp__${serverKey}__${toolName}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64);
}

// 校验并补全用户输入；patch 提供时做增量合并，全部校验失败都抛出中文错误。
export function normalizeServerInput(base: McpServerConfig | undefined, patch: McpServerInput, existingKeys: string[]): McpServerConfig {
  const now = Date.now();
  const name = (patch.name ?? base?.name ?? "").trim();
  if (!name) throw new Error("请填写服务器名称");
  if (name.length > 60) throw new Error("服务器名称不能超过 60 字");
  const transport = patch.transport ?? base?.transport;
  if (transport !== "stdio" && transport !== "http") throw new Error("transport 必须是 stdio 或 http");
  if (patch.key !== undefined && !/^[\w-]{1,40}$/.test(patch.key.trim())) throw new Error("工具名标识只能是字母数字下划线短横线，1～40 字");

  const recordString = (value: Record<string, string> | undefined, label: string) => {
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} 必须是字符串键值对象`);
    const result: Record<string, string> = {};
    for (const [key, item] of Object.entries(value)) {
      if (!key.trim()) throw new Error(`${label} 的键不能为空`);
      if (typeof item !== "string") throw new Error(`${label}.${key} 必须是字符串`);
      result[key.trim()] = item;
    }
    return Object.keys(result).length ? result : undefined;
  };
  const env = recordString(patch.env ?? base?.env, "env");
  const headers = recordString(patch.headers ?? base?.headers, "headers");

  const config: McpServerConfig = {
    id: base?.id || randomUUID(),
    key: sanitizeServerKey(patch.key?.trim() || base?.key || name),
    name,
    transport,
    enabled: patch.enabled ?? base?.enabled ?? true,
    createdAt: base?.createdAt || now,
    updatedAt: now,
  };

  if (transport === "stdio") {
    const command = (patch.command ?? base?.command ?? "").trim();
    if (!command) throw new Error("stdio 传输必须填写启动命令 command");
    const args = patch.args ?? base?.args;
    if (args !== undefined) {
      if (!Array.isArray(args) || args.some((item) => typeof item !== "string")) throw new Error("args 必须是字符串数组");
      if (args.length > 64) throw new Error("args 最多 64 项");
    }
    const cwd = (patch.cwd ?? base?.cwd ?? "").trim();
    config.command = command;
    config.args = args?.length ? [...args] : undefined;
    config.env = env;
    config.cwd = cwd ? path.resolve(cwd) : undefined;
  } else {
    const url = (patch.url ?? base?.url ?? "").trim();
    if (!url) throw new Error("http 传输必须填写服务地址 url");
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("协议不支持");
    } catch {
      throw new Error("url 必须是有效的 http/https 地址");
    }
    config.url = url;
    config.headers = headers;
  }

  // 工具名标识冲突会让两个服务器的工具互相覆盖：冲突时追加序号保证唯一。
  const taken = new Set(existingKeys.filter((key) => key !== base?.key));
  if (taken.has(config.key)) {
    let index = 2;
    while (taken.has(`${config.key}-${index}`)) index += 1;
    config.key = `${config.key}-${index}`;
  }
  return config;
}

type InternalServer = {
  config: McpServerConfig;
  state: McpConnectionState;
  error?: string;
  tools: McpToolInfo[];
  client?: Client;
  stderrTail?: string;
  retryTimer?: NodeJS.Timeout;
  connecting?: Promise<void>;
  stopping?: boolean;
};

// SDK Transport 的结构化子集：stdio/HTTP/inMemory 传输都满足，便于测试注入假传输。
// 方法使用简写签名获得双向参数兼容，避免与 SDK 的 JSONRPCMessage 精确类型互相锁死。
export type McpTransport = {
  start(): Promise<void>;
  send(message: unknown, options?: unknown): Promise<void>;
  close(): Promise<void>;
  stderr?: { on(event: string, listener: (chunk: Buffer) => void): void } | null;
};

export type McpTransportFactory = (config: McpServerConfig) => McpTransport;

// MCP 连接管理器：配置持久化、stdio/HTTP 连接、工具清单与调用。
// Nest 服务与 harness 插件共享同一单例（mcpManager），插件把工具注入智能体工具注册表。
export class McpManager {
  private readonly entries = new Map<string, InternalServer>();
  private readonly listeners = new Set<() => void>();
  private startPromise?: Promise<void>;
  private disposed = false;
  private readonly filePath: string;
  private readonly transportFactory: McpTransportFactory;

  constructor(dataDir?: string, transportFactory: McpTransportFactory = buildTransport) {
    this.filePath = path.join(dataDir || resolveMcpDataDir(), "mcp-servers.json");
    this.transportFactory = transportFactory;
  }

  get configFile() {
    return this.filePath;
  }

  // 幂等启动：加载配置并对启用中的服务器自动连接；失败只记录状态，不阻塞启动。
  // dispose 后再次 start 时复位关闭标记并重新读取配置，保证同进程重启 Nest 容器仍可连接。
  start(): Promise<void> {
    if (this.disposed) {
      this.disposed = false;
      this.startPromise = undefined;
      this.entries.clear();
    }
    if (!this.startPromise) this.startPromise = this.doStart();
    return this.startPromise;
  }

  private async doStart() {
    if (this.disposed) return;
    for (const config of this.readConfigs()) {
      this.entries.set(config.id, { config, state: "disconnected", tools: [] });
    }
    this.notify();
    await Promise.all([...this.entries.values()].filter((entry) => entry.config.enabled).map((entry) => this.connect(entry.config.id).catch(() => undefined)));
  }

  // 配置读取失败或文件损坏时返回空列表，不阻断应用启动；写回时重建文件。
  // 敏感字段（env、headers 里的密钥令牌）与 Electron 端同格式落盘加密，旧明文文件读取后原样通过、写回时加密。
  private readConfigs(): McpServerConfig[] {
    try {
      const data = decryptSecretTree(JSON.parse(readFileSync(this.filePath, "utf8")) as McpPersistedFile, path.dirname(this.filePath));
      const servers = Array.isArray(data?.servers) ? data.servers : [];
      return servers.filter((item) => item && typeof item.id === "string" && typeof item.name === "string");
    } catch {
      return [];
    }
  }

  private async persist() {
    const file: McpPersistedFile = { version: 1, servers: [...this.entries.values()].map((entry) => ({ ...entry.config })) };
    mkdirSync(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(encryptSecretTree(file, path.dirname(this.filePath)), null, 2), "utf8");
  }

  listServers(): McpServerConfig[] {
    return [...this.entries.values()].map((entry) => ({ ...entry.config }));
  }

  statusList(): McpServerStatus[] {
    return [...this.entries.values()].map((entry) => ({
      id: entry.config.id,
      key: entry.config.key,
      name: entry.config.name,
      transport: entry.config.transport,
      enabled: entry.config.enabled,
      state: entry.state,
      ...(entry.error ? { error: entry.error } : {}),
      toolCount: entry.tools.length,
    }));
  }

  // 聚合启用中服务器已发现的工具清单。
  listTools(): McpToolInfo[] {
    return [...this.entries.values()].filter((entry) => entry.config.enabled).flatMap((entry) => entry.tools);
  }

  // 转成智能体工具注册表需要的定义；执行结果为文本，isError 时包装为 { error }。
  toolDefinitions(): ToolDefinition[] {
    return this.listTools().map((info) => ({
      name: info.name,
      description: info.description ? `MCP 工具（服务器 ${info.serverName}）：${info.description}` : `MCP 服务器 ${info.serverName} 的工具 ${info.toolName}`,
      parameters: parametersFromSchema(info.inputSchema),
      execute: async (args: Record<string, unknown>, exec: { signal?: AbortSignal }) => {
        const result = await this.callTool(info.serverId, info.toolName, args, exec?.signal);
        return result.isError ? { error: result.content } : result.content;
      },
    }));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    for (const listener of [...this.listeners]) {
      try {
        listener();
      } catch {
        // 单个监听器异常不影响其余订阅者。
      }
    }
  }

  async createServer(input: McpServerInput): Promise<McpServerConfig> {
    const config = normalizeServerInput(undefined, input, [...this.entries.values()].map((entry) => entry.config.key));
    this.entries.set(config.id, { config, state: "disconnected", tools: [] });
    try {
      await this.persist();
    } catch (error) {
      this.entries.delete(config.id);
      throw new Error(`保存 MCP 配置失败：${errorMessage(error)}`);
    }
    this.notify();
    if (config.enabled) void this.connect(config.id).catch(() => undefined);
    return { ...config };
  }

  async updateServer(id: string, patch: McpServerInput): Promise<McpServerConfig> {
    const entry = this.requireEntry(id);
    const config = normalizeServerInput(entry.config, patch, [...this.entries.values()].map((item) => item.config.key));
    const connectionChanged = config.transport !== entry.config.transport
      || config.key !== entry.config.key
      || config.command !== entry.config.command
      || JSON.stringify(config.args) !== JSON.stringify(entry.config.args)
      || JSON.stringify(config.env) !== JSON.stringify(entry.config.env)
      || config.cwd !== entry.config.cwd
      || config.url !== entry.config.url
      || JSON.stringify(config.headers) !== JSON.stringify(entry.config.headers);
    const wasEnabled = entry.config.enabled;
    const previous = entry.config;
    entry.config = config;
    try {
      await this.persist();
    } catch (error) {
      entry.config = previous;
      throw new Error(`保存 MCP 配置失败：${errorMessage(error)}`);
    }
    this.notify();
    // 连接相关字段（含 key：工具名前缀 mcp__<key>__<tool> 随之变化）或启停切换才重建连接。
    if (connectionChanged || wasEnabled !== config.enabled) {
      await this.teardown(entry);
      if (config.enabled) void this.connect(config.id).catch(() => undefined);
    }
    return { ...config };
  }

  async deleteServer(id: string): Promise<void> {
    const entry = this.requireEntry(id);
    await this.teardown(entry);
    this.entries.delete(id);
    try {
      await this.persist();
    } catch (error) {
      // 写盘失败时恢复内存条目并按原启用状态重连，避免界面已删而磁盘残留导致重启后复现。
      this.entries.set(id, entry);
      if (entry.config.enabled) void this.connect(id).catch(() => undefined);
      this.notify();
      throw new Error(`删除 MCP 配置失败：${errorMessage(error)}`);
    }
    this.notify();
  }

  // 手动连接：已连接时先断开重建，失败向上抛出便于界面直接展示原因。
  async connect(id: string): Promise<void> {
    const entry = this.requireEntry(id);
    if (entry.connecting) return entry.connecting;
    if (entry.client) await this.teardown(entry);
    const attempt = this.doConnect(entry).finally(() => {
      if (entry.connecting === attempt) entry.connecting = undefined;
    });
    entry.connecting = attempt;
    return attempt;
  }

  async disconnect(id: string): Promise<void> {
    const entry = this.requireEntry(id);
    await this.teardown(entry);
    entry.state = "disconnected";
    entry.error = undefined;
    this.notify();
  }

  async callTool(serverRef: string, toolName: string, args: Record<string, unknown> | undefined, signal?: AbortSignal): Promise<McpCallResult> {
    const entry = this.entries.get(serverRef) || [...this.entries.values()].find((item) => item.config.key === serverRef);
    if (!entry) throw new Error(`MCP 服务器不存在：${serverRef}`);
    if (entry.state !== "connected" || !entry.client) throw new Error(`MCP 服务器「${entry.config.name}」未连接：${entry.error || "请先连接"}`);
    if (!entry.tools.some((tool) => tool.toolName === toolName)) throw new Error(`服务器「${entry.config.name}」没有工具 ${toolName}`);
    const result = await entry.client.callTool({ name: toolName, arguments: args && typeof args === "object" ? args : {} }, undefined, { timeout: REQUEST_TIMEOUT_MS, signal });
    return formatCallResult(result);
  }

  // 关闭全部连接与重连定时器；Nest 关闭钩子调用，避免遗留子进程。
  async dispose(): Promise<void> {
    this.disposed = true;
    for (const entry of [...this.entries.values()]) await this.teardown(entry);
    this.listeners.clear();
    this.startPromise = undefined;
  }

  private requireEntry(id: string): InternalServer {
    const entry = this.entries.get(id);
    if (!entry) throw new Error(`MCP 服务器不存在：${id}`);
    return entry;
  }

  private async doConnect(entry: InternalServer) {
    if (this.disposed) return;
    this.clearRetry(entry);
    entry.stopping = false;
    entry.state = "connecting";
    entry.error = undefined;
    entry.tools = [];
    this.notify();
    const client = new Client({ name: "998_code", version: "1.0.0" }, { capabilities: {} });
    try {
      const transport = this.transportFactory(entry.config);
      // stdio 服务器的 stderr 收进尾部缓冲作为错误诊断，不让日志刷满后端控制台，也避免管道堵塞。
      if (entry.config.transport === "stdio" && transport.stderr) {
        transport.stderr.on("data", (chunk: Buffer) => {
          const text = `${entry.stderrTail || ""}${chunk.toString()}`;
          entry.stderrTail = text.slice(-MAX_STDERR_BUFFER);
        });
      }
      // 意外断开（服务器退出、网络中断）时保留错误信息并按配置重连。
      client.onclose = () => {
        if (entry.client !== client || this.disposed) return;
        entry.client = undefined;
        entry.tools = [];
        if (entry.stopping) {
          entry.state = "disconnected";
          this.notify();
          return;
        }
        entry.state = "error";
        entry.error = entry.error || "连接已断开";
        this.notify();
        this.scheduleRetry(entry);
      };
      client.onerror = (error) => {
        if (entry.client !== client) return;
        entry.error = errorMessage(error);
        this.notify();
      };
      await client.connect(transport, { timeout: CONNECT_TIMEOUT_MS });
      // 连接期间被 teardown（删除、改配置、手动断开）时立即关闭新连接，不保留孤儿会话。
      if (entry.stopping) {
        entry.client = client;
        await client.close();
        return;
      }
      const listed = await client.listTools({}, { timeout: REQUEST_TIMEOUT_MS });
      entry.tools = (listed.tools || []).map((tool) => ({
        serverId: entry.config.id,
        serverKey: entry.config.key,
        serverName: entry.config.name,
        name: toolFullName(entry.config.key, tool.name),
        toolName: tool.name,
        description: typeof tool.description === "string" ? tool.description : "",
        inputSchema: { properties: tool.inputSchema?.properties || {}, required: Array.isArray(tool.inputSchema?.required) ? tool.inputSchema.required : [] },
      }));
      entry.client = client;
      entry.state = "connected";
      entry.error = undefined;
      this.notify();
    } catch (error) {
      entry.state = "error";
      entry.error = `${errorMessage(error)}${entry.stderrTail ? `\n服务器 stderr：${entry.stderrTail.trim()}` : ""}`;
      entry.tools = [];
      entry.client = undefined;
      this.notify();
      try {
        await client.close();
      } catch {
        // 连接失败的 close 允许失败，错误已记录到状态里。
      }
      if (entry.config.enabled && !this.disposed) this.scheduleRetry(entry);
    }
  }

  // 断开并清理单个服务器的连接与重连定时器；stopping 标记避免 onclose 触发重连。
  private async teardown(entry: InternalServer) {
    this.clearRetry(entry);
    entry.stopping = true;
    const client = entry.client;
    entry.client = undefined;
    entry.tools = [];
    entry.stderrTail = undefined;
    entry.state = "disconnected";
    this.notify();
    if (client) {
      try {
        await client.close();
      } catch {
        // 关闭失败不阻断后续操作。
      }
    }
    if (entry.connecting) {
      // 等待进行中的连接结束，避免旧连接在 teardown 之后又把状态改回 connected。
      try {
        await entry.connecting;
      } catch {
        // 连接失败已记录到状态。
      }
    }
  }

  private scheduleRetry(entry: InternalServer) {
    if (this.disposed || entry.retryTimer || !entry.config.enabled || entry.stopping) return;
    entry.retryTimer = setTimeout(() => {
      entry.retryTimer = undefined;
      if (!this.disposed && entry.config.enabled && !entry.client) void this.connect(entry.config.id).catch(() => undefined);
    }, RETRY_DELAY_MS);
    entry.retryTimer.unref?.();
  }

  private clearRetry(entry: InternalServer) {
    if (entry.retryTimer) {
      clearTimeout(entry.retryTimer);
      entry.retryTimer = undefined;
    }
  }
}

// 全局单例：harness 插件与 Nest MCP 服务共享同一份连接与配置。
export const mcpManager = new McpManager();

function buildTransport(config: McpServerConfig): StdioClientTransport | StreamableHTTPClientTransport {
  if (config.transport === "stdio") {
    if (!config.command) throw new Error("stdio 传输缺少 command");
    return new StdioClientTransport({
      command: config.command,
      args: config.args ? [...config.args] : [],
      // 继承 PATH 等基础环境变量，用户配置按条覆盖。
      env: { ...getDefaultEnvironment(), ...(config.env || {}) },
      ...(config.cwd ? { cwd: config.cwd } : {}),
      // stderr 收进缓冲作为错误诊断，不让服务器日志刷满后端控制台，也避免管道堵塞。
      stderr: "pipe",
    });
  }
  if (!config.url) throw new Error("http 传输缺少 url");
  return new StreamableHTTPClientTransport(new URL(config.url), {
    requestInit: { headers: { ...(config.headers || {}) } },
  });
}

function parametersFromSchema(schema: McpToolInfo["inputSchema"]): ToolDefinition["parameters"] {
  const properties = schema.properties || {};
  const required = new Set(schema.required || []);
  const parameters: ToolDefinition["parameters"] = {};
  for (const [key, raw] of Object.entries(properties)) {
    const spec = raw && typeof raw === "object" ? raw as { type?: unknown; description?: unknown } : {};
    const type = typeof spec.type === "string" ? spec.type : Array.isArray(spec.type) && typeof spec.type[0] === "string" ? String(spec.type[0]) : "string";
    parameters[key] = {
      type,
      ...(typeof spec.description === "string" && spec.description ? { description: spec.description } : {}),
      required: required.has(key),
    };
  }
  return parameters;
}

// 把 MCP 结果块收敛为纯文本：文本直接拼接，图片/音频/资源给摘要，附上结构化输出。
function formatCallResult(result: unknown): McpCallResult {
  const record = result && typeof result === "object" ? result as Record<string, unknown> : {};
  if ("toolResult" in record) {
    return { content: truncate(JSON.stringify(record.toolResult) || "{}"), isError: false };
  }
  const blocks = Array.isArray(record.content) ? record.content as Array<Record<string, unknown>> : [];
  const parts = blocks.map((block) => {
    if (block.type === "text" && typeof block.text === "string") return block.text;
    if (block.type === "image") return `[图片 ${String(block.mimeType || "")}，base64 ${String(block.data || "").length} 字符]`;
    if (block.type === "audio") return `[音频 ${String(block.mimeType || "")}，base64 ${String(block.data || "").length} 字符]`;
    if (block.type === "resource") return `[资源] ${truncate(JSON.stringify(block.resource) || "{}", 2_000)}`;
    if (block.type === "resource_link") return `[资源链接] ${String(block.uri || "")}`;
    return `[未知内容类型 ${String(block.type || "")}]`;
  });
  let content = parts.filter(Boolean).join("\n\n");
  if (record.structuredContent && typeof record.structuredContent === "object") {
    content = `${content}\n\nstructuredContent：${truncate(JSON.stringify(record.structuredContent), 4_000)}`.trim();
  }
  if (!content) content = "（工具执行完成，无返回内容）";
  return { content: truncate(content), isError: Boolean(record.isError) };
}

function truncate(text: string, limit = MAX_TOOL_OUTPUT) {
  return text.length > limit ? `${text.slice(0, limit)}\n…输出已截断` : text;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
