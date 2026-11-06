import { BadRequestException, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { AutomationEngine } from "./automation-engine";
import { resolveWorkspaceDataDirectory } from "../workspaces/git-workspaces";

@Injectable()
export class AutomationsService implements OnModuleInit, OnModuleDestroy {
  readonly engine = new AutomationEngine(resolveWorkspaceDataDirectory());
  private timer?: ReturnType<typeof setInterval>;
  private startupError = "";

  // 服务启动后恢复调度，读取错误保留到界面展示，不阻止原聊天入口启动。
  async onModuleInit() {
    try {
      await this.engine.open();
      this.timer = setInterval(() => { void this.engine.tick().catch(error => { this.startupError = error instanceof Error ? error.message : "调度失败"; }); }, 1000);
      this.timer.unref();
    } catch (error) { this.startupError = error instanceof Error ? error.message : "自动化启动失败"; }
  }

  // 后端关闭时停止检查与进程并落盘，页面离开不影响后端定时器。
  async onModuleDestroy() { if (this.timer) clearInterval(this.timer); await this.engine.close(); }

  // 状态读取只来自调度器，存储损坏和实例占用均返回明确错误。
  snapshot() { const snapshot = this.engine.snapshot(); return { ...snapshot, storageError: snapshot.storageError || this.startupError }; }

  // 统一把配置和运行错误转换为可读 HTTP 响应，不掩盖磁盘失败原因。
  async perform<T>(operation: () => Promise<T>) {
    try { return await operation(); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "自动化操作失败"); }
  }
}
