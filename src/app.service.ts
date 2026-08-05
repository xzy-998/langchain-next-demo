import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  // 返回服务名称和运行状态
  getInfo() {
    return {
      name: "LangChain Nest API",
      status: "running",
    };
  }
}
