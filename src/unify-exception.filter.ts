import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { Response } from "express";

@Catch()
export class UnifyExceptionFilter implements ExceptionFilter {
  // 将 Nest 异常统一转换为前端可直接展示的错误信息
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const detail = exception instanceof HttpException ? exception.getResponse() : undefined;
    let message = "服务请求失败";

    if (typeof detail === "string") message = detail;
    if (typeof detail === "object" && detail && "message" in detail) {
      const value = (detail as { message?: string | string[] }).message;
      message = Array.isArray(value) ? value[0] : value || message;
    }

    response.status(status).json({ error: message });
  }
}
