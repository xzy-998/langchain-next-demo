import { isAbortError, throwIfAborted } from "../abort";
import { parseJsonObject } from "../stream";
import type { Plugin } from "../kernel";
import type { PlanStep, ToolDefinition } from "../types";

export type ToolRegistry = {
  register: (tool: ToolDefinition) => () => void;
  list: () => ToolDefinition[];
  schemas: () => Array<{ type: "function"; function: { name: string; description: string; parameters: Record<string, unknown> } }>;
  execute: (name: string, rawArgs: Record<string, unknown> | string, exec?: { signal?: AbortSignal }) => Promise<string>;
};

export function toSchema(tool: ToolDefinition) {
  const properties: Record<string, { type: string; description?: string }> = {};
  const required: string[] = [];
  for (const [key, spec] of Object.entries(tool.parameters)) {
    properties[key] = { type: spec.type, description: spec.description };
    if (spec.required) required.push(key);
  }
  return {
    type: "function" as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: { type: "object", properties, required },
    },
  };
}

export const toolsPlugin: Plugin = {
  name: "tools",
  description: "工具注册表与带防护的执行管道",
  kind: "core",
  required: true,
  apply(ctx) {
    const tools = new Map<string, ToolDefinition>();
    // 工具定义对象在运行期不变，schema 只转换一次；同一 ToolDefinition 复用同一份结构。
    const schemaCache = new WeakMap<ToolDefinition, ReturnType<typeof toSchema>>();
    const service: ToolRegistry = {
      register(tool) {
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
      },
      list: () => [...tools.values()],
      // 按工具名稳定排序：插件加载顺序变化不再改变请求体中的工具前缀，供应商前缀缓存可持续命中。
      schemas: () => [...tools.values()]
        .filter((tool) => !tool.available || tool.available())
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
        .map((tool) => {
          let schema = schemaCache.get(tool);
          if (!schema) {
            schema = toSchema(tool);
            schemaCache.set(tool, schema);
          }
          return schema;
        }),
      async execute(name, rawArgs, exec) {
        const tool = tools.get(name);
        if (!tool) return JSON.stringify({ error: `未注册工具：${name}` });
        const args = typeof rawArgs === "string" ? parseJsonObject(rawArgs) : rawArgs;
        try {
          throwIfAborted(exec?.signal);
          const result = await tool.execute(args, exec || {});
          throwIfAborted(exec?.signal);
          return typeof result === "string" ? result : JSON.stringify(result);
        } catch (error) {
          if (isAbortError(error) || exec?.signal?.aborted) throw error;
          return JSON.stringify({ error: error instanceof Error ? error.message : "工具执行失败" });
        }
      },
    };
    ctx.provide("tools", service);
  },
};

export const planToolPlugin: Plugin = {
  name: "tool-update-plan",
  description: "让模型更新当前任务计划",
  kind: "tool",
  inject: ["tools"],
  apply(ctx) {
    const tools = ctx.get<ToolRegistry>("tools");
    return tools.register({
      name: "update_plan",
      description: "更新当前任务的步骤计划。在规划或多个步骤时使用。",
      parameters: {
        explanation: { type: "string", description: "计划说明" },
        steps: { type: "string", description: "JSON 数组，每项含 step 与 status（pending|inProgress|completed）", required: true },
      },
      execute(args) {
        const steps = normalizeSteps(args.steps);
        return { ok: true, steps };
      },
    });
  },
};

function normalizeSteps(value: unknown): PlanStep[] {
  const parsed = typeof value === "string" ? JSON.parse(value) : value;
  if (!Array.isArray(parsed)) return [];
  return parsed.map((item) => {
    if (typeof item === "string") return { step: item, status: "pending" as const };
    const record = item as Record<string, unknown>;
    const status: PlanStep["status"] = record.status === "completed" || record.status === "inProgress" ? record.status : "pending";
    return { step: String(record.step || record.text || ""), status };
  }).filter((item) => item.step);
}
