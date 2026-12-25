import type { ModelProfile, ModelProvider, WorkflowRole, WorkflowTemplate } from "../../../../src/workflows/workflow-types";

export type DevWorkflowConfig = {
  providers?: ModelProvider[];
  roles?: WorkflowRole[];
  templates?: WorkflowTemplate[];
  models?: ModelProfile[];
  apiKeys?: Record<string, string>;
};

export type DevModelConfigReadResult = {
  enabled: boolean;
  config: DevWorkflowConfig | null;
};

// 仅 Vite 开发服务启用本地文件接口；生产构建固定关闭，Node 单测缺少 import.meta.env 时同样关闭。
export function isDevFileStorageEnabled(): boolean {
  return Boolean(import.meta.env?.DEV);
}

// 解析本地存储接口响应，优先透出后端给出的具体错误。
async function readDevJson<T>(response: Response, fallback: string): Promise<T> {
  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    if (response.ok) throw new Error("本地存储响应格式无效");
  }
  if (!response.ok) {
    const detail = payload && typeof payload === "object" && "error" in payload && typeof (payload as { error?: unknown }).error === "string"
      ? (payload as { error: string }).error
      : "";
    throw new Error(detail || `${fallback}（${response.status}）`);
  }
  return payload as T;
}

// 读取项目内单独加密保存的模型配置；接口缺失或读取失败时返回未启用，由调用方回退会话缓存。
export async function readDevModelConfig(): Promise<DevModelConfigReadResult> {
  if (!isDevFileStorageEnabled()) return { enabled: false, config: null };
  try {
    const response = await fetch("/__dev/model-config", { cache: "no-store" });
    if (response.status === 404) return { enabled: false, config: null };
    const payload = await readDevJson<{ config?: unknown }>(response, "本地加密模型配置读取失败");
    const config = payload?.config && typeof payload.config === "object" && !Array.isArray(payload.config)
      ? payload.config as DevWorkflowConfig
      : null;
    return { enabled: true, config };
  } catch (error) {
    console.warn("本地加密模型配置读取失败，已回退会话缓存：", error instanceof Error ? error.message : error);
    return { enabled: false, config: null };
  }
}

// 将最新模型供应商、角色与流程配置写入项目内加密文件，保存失败交给调用方回退处理。
export async function writeDevModelConfig(config: DevWorkflowConfig): Promise<void> {
  if (!isDevFileStorageEnabled()) return;
  const response = await fetch("/__dev/model-config", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config }),
  });
  if (response.status === 404) throw new Error("开发环境本地存储接口不可用");
  await readDevJson<{ ok?: boolean }>(response, "本地加密模型配置保存失败");
}
