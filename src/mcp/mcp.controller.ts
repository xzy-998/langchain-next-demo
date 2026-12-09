import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { McpCallDto, McpServerInputDto, McpServerUpdateDto } from "./mcp.dto";
import { McpService } from "./mcp.service";

@ApiTags("MCP")
@Controller("api/mcp")
export class McpController {
  constructor(private readonly service: McpService) {}

  @Get("servers")
  @ApiOperation({ summary: "列出全部 MCP 服务器配置" })
  listServers() {
    return this.service.listServers();
  }

  @Post("servers") @HttpCode(200)
  @ApiOperation({ summary: "新增 MCP 服务器配置，启用时自动连接" })
  create(@Body() body: McpServerInputDto) {
    return this.service.create(body);
  }

  @Put("servers/:id")
  @ApiOperation({ summary: "更新 MCP 服务器配置，连接相关字段变化时自动重连" })
  update(@Param("id") id: string, @Body() body: McpServerUpdateDto) {
    return this.service.update(id, body);
  }

  @Delete("servers/:id")
  @ApiOperation({ summary: "删除 MCP 服务器配置并断开连接" })
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }

  @Post("servers/:id/connect") @HttpCode(200)
  @ApiOperation({ summary: "手动连接或重连指定服务器，返回最新状态" })
  connect(@Param("id") id: string) {
    return this.service.connect(id);
  }

  @Post("servers/:id/disconnect") @HttpCode(200)
  @ApiOperation({ summary: "手动断开指定服务器" })
  disconnect(@Param("id") id: string) {
    return this.service.disconnect(id);
  }

  @Get("status")
  @ApiOperation({ summary: "读取每个服务器的连接状态与工具数量" })
  status() {
    return this.service.status();
  }

  @Get("tools")
  @ApiOperation({ summary: "聚合已启用服务器的工具清单" })
  tools() {
    return this.service.tools();
  }

  @Post("call") @HttpCode(200)
  @ApiOperation({ summary: "调用指定服务器的工具，用于配置测试" })
  call(@Body() body: McpCallDto) {
    return this.service.call(body.serverId, body.tool, body.arguments);
  }
}
