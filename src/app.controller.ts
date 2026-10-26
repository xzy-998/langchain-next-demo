import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { AppService } from "./app.service";

@ApiTags("服务状态")
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // 返回当前服务运行状态
  @Get()
  @ApiOperation({ summary: "获取服务状态" })
  getInfo() {
    return this.appService.getInfo();
  }
}
