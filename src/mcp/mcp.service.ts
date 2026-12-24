import { BadRequestException, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { mcpManager } from "./mcp-manager";
import type { McpCallResult, McpServerConfig, McpServerInput, McpServerStatus, McpToolInfo } from "./mcp-types";

// 与 harness 的 mcp 插件共享同一个 McpManager 单例：REST 管理的配置变化即时反映到智能体工具列表。
@Injectable()
export class McpService implements OnModuleInit, OnModuleDestroy {
  readonly manager = mcpManager;

  // 启动即加载配置并连接启用中的服务器；连接失败只体现在状态里，不阻塞后端启动。
  onModuleInit() {
    void this.manager.start();
  }

  onModuleDestroy() {
    void this.manager.dispose();
  }

  listServers() {
    return { servers: this.manager.listServers() };
  }

  status() {
    return { servers: this.manager.statusList() };
  }

  tools(): { tools: McpToolInfo[] } {
    return { tools: this.manager.listTools() };
  }

  async create(input: McpServerInput): Promise<{ server: McpServerConfig }> {
    try {
      return { server: await this.manager.createServer(input) };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "创建 MCP 服务器失败");
    }
  }

  async update(id: string, patch: McpServerInput): Promise<{ server: McpServerConfig }> {
    try {
      return { server: await this.manager.updateServer(id, patch) };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "更新 MCP 服务器失败");
    }
  }

  async remove(id: string) {
    try {
      await this.manager.deleteServer(id);
      return { ok: true };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "删除 MCP 服务器失败");
    }
  }

  // 手动连接或重连：服务器不存在时返回 400；连接失败的原因记录在状态里返回，便于配置界面直接展示。
  async connect(id: string) {
    try {
      await this.manager.connect(id);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "连接 MCP 服务器失败");
    }
    return { status: this.manager.statusList().find((item) => item.id === id) };
  }

  async disconnect(id: string) {
    try {
      await this.manager.disconnect(id);
      return { ok: true };
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "断开 MCP 服务器失败");
    }
  }

  // 手动调用一次工具，用于配置界面的连通性测试。
  async call(serverRef: string, tool: string, args?: Record<string, unknown>): Promise<McpCallResult> {
    try {
      return await this.manager.callTool(serverRef, tool, args);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "MCP 工具调用失败");
    }
  }
}
