import type { Plugin } from "../kernel";

export const sandboxPlugin: Plugin = {
  name: "sandbox",
  description: "沙箱策略。当前为只读占位，后续由工作区宿主接入",
  kind: "stub",
  apply(ctx) {
    ctx.provide("sandbox", { type: "unavailable", networkAccess: false, hint: "沙箱未接入，后续由工作区宿主提供。" });
  },
};

export const mcpPlugin: Plugin = {
  name: "mcp",
  description: "MCP 服务器注册表。当前为空列表，保留后续接入",
  kind: "stub",
  apply(ctx) {
    ctx.provide("mcp", { servers: [] as Array<{ name: string; status: string }>, hint: "尚未连接 MCP 服务器。" });
  },
};
