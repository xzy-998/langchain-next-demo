import { BadRequestException, Injectable, NotFoundException, OnModuleDestroy } from "@nestjs/common";
import { TrainingEngine, isTrainingDevEnabled, resolveTrainingDirectory } from "./training-engine";
import type { TrainingStartInput } from "./training-types";

@Injectable()
export class TrainingService implements OnModuleDestroy {
  private readonly engine = new TrainingEngine({ directory: resolveTrainingDirectory() });
  private readonly enabled = isTrainingDevEnabled();

  // 非开发环境直接拒绝并返回 404，避免训练数据目录与接口暴露到生产环境。
  assertEnabled() {
    if (!this.enabled) throw new NotFoundException("训练场仅在开发环境启用");
  }

  // 读取当前训练快照；状态文件损坏时返回明确错误，不覆盖用户已有数据。
  async snapshot() {
    this.assertEnabled();
    try {
      return await this.engine.snapshot();
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "读取训练状态失败");
    }
  }

  // 启动后台训练：模型密钥只在内存中参与请求，不写入状态、报告或日志。
  async start(body: unknown) {
    this.assertEnabled();
    const input = body && typeof body === "object" ? body as TrainingStartInput : {} as TrainingStartInput;
    try {
      return await this.engine.start(input);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "启动训练失败");
    }
  }

  // 停止当前训练：页面与外部长跑进程都通过停止标记或取消信号结束。
  async stop() {
    this.assertEnabled();
    await this.engine.requestStop();
    return this.snapshot();
  }

  // 重置历史状态与报告，仅在没有活跃训练进程时允许。
  async reset() {
    this.assertEnabled();
    try {
      return await this.engine.reset();
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "重置训练数据失败");
    }
  }

  // 读取报告 Markdown 与最优参数，供页面下载和后续人工调参。
  async report() {
    this.assertEnabled();
    const files = await this.engine.readReportFiles();
    if (!files.markdown) throw new BadRequestException("尚未生成训练报告");
    return files;
  }

  // 后端退出时只取消本进程内训练，不写停止标记，避免打断独立长跑进程。
  onModuleDestroy() {
    this.engine.abortOwn();
  }
}
