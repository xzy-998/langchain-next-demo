// MCP 服务器配置与状态的类型定义。
// 配置持久化为数据目录下的 mcp-servers.json，支持 stdio 命令与 streamable HTTP 两种传输。

export type McpTransportKind = "stdio" | "http";

export type McpServerConfig = {
  // 稳定标识：列表键与 REST 路径参数。
  id: string;
  // 工具名段：模型可见工具名为 mcp__<key>__<tool>，只允许字母数字下划线短横线。
  key: string;
  // 展示名，可随时修改且不影响工具名。
  name: string;
  transport: McpTransportKind;
  enabled: boolean;
  // stdio 传输：命令、参数、环境变量与工作目录。
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  cwd?: string;
  // streamable HTTP 传输：地址与可选请求头。
  url?: string;
  headers?: Record<string, string>;
  createdAt: number;
  updatedAt: number;
};

// connected：可用；connecting：连接或重连中；error：上次失败或意外断开；disconnected：手动或配置停用。
export type McpConnectionState = "connected" | "connecting" | "disconnected" | "error";

export type McpServerStatus = {
  id: string;
  key: string;
  name: string;
  transport: McpTransportKind;
  enabled: boolean;
  state: McpConnectionState;
  error?: string;
  toolCount: number;
};

export type McpToolInfo = {
  serverId: string;
  serverKey: string;
  serverName: string;
  // 模型可见的完整工具名：mcp__<key>__<tool>。
  name: string;
  // 服务器侧原始工具名，调用时使用。
  toolName: string;
  description: string;
  inputSchema: { properties?: Record<string, unknown>; required?: string[] };
};

export type McpCallResult = {
  content: string;
  isError: boolean;
};

// 创建与更新共用的输入：字段有效性由服务端 normalizeInput 校验并给出中文错误。
export type McpServerInput = {
  name?: string;
  key?: string;
  transport?: string;
  enabled?: boolean;
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  cwd?: string;
  url?: string;
  headers?: Record<string, string>;
};

export type McpPersistedFile = {
  version: 1;
  servers: McpServerConfig[];
};
