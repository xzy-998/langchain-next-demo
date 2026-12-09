import type { Plugin } from "../harness/kernel";
import type { ToolDefinition } from "../harness/types";
import type { ToolRegistry } from "../harness/plugins/tools";
import { mcpManager, type McpManager } from "./mcp-manager";

// MCP 工具桥接：把启用中服务器的工具以 mcp__<key>__<tool> 注册进智能体工具表。
// 分支任务子宿主复用根上下文的同一个 McpManager，只在本宿主工具表里注册一份。
export const mcpPlugin: Plugin = {
  name: "mcp",
  description: "MCP 服务器连接与工具桥接，使智能体模式能调用 MCP 工具",
  kind: "core",
  inject: ["tools"],
  apply(ctx) {
    const tools = ctx.get<ToolRegistry>("tools");
    const root = ctx.root();
    let manager = root.tryGet<McpManager>("mcp");
    if (!manager) {
      manager = mcpManager;
      ctx.provide("mcp", manager);
      // 自动加载配置并连接启用中的服务器；失败记录在服务器状态里，不阻塞启动。
      void manager.start();
    }

    // 按当前工具清单增量同步注册：连接、断开、改配置后由订阅回调刷新。
    const registered = new Map<string, () => void>();
    const sync = () => {
      const wanted = new Map<string, ToolDefinition>();
      for (const definition of manager!.toolDefinitions()) wanted.set(definition.name, definition);
      for (const [name, dispose] of [...registered]) {
        if (!wanted.has(name)) {
          dispose();
          registered.delete(name);
        }
      }
      for (const [name, definition] of wanted) {
        if (!registered.has(name)) registered.set(name, tools.register(definition));
      }
    };
    const unsubscribe = manager!.subscribe(sync);
    sync();

    return () => {
      unsubscribe();
      for (const dispose of registered.values()) dispose();
      registered.clear();
    };
  },
};
