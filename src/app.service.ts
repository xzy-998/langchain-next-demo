import { Injectable } from "@nestjs/common";

// 提供独立动漫应用的服务状态标识。
@Injectable()
export class AppService {
  // 返回当前动漫后端运行状态。
  getInfo() {
    return {
      name: "Anime Frame Studio API",
      status: "running",
    };
  }
}
