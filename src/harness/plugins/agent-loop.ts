import { AIMessage, BaseMessage, ToolMessage } from "@langchain/core/messages";
import { randomUUID } from "node:crypto";
import { isAbortError, throwIfAborted } from "../abort";
import type { Plugin } from "../kernel";
import { accumulateToolCallChunks, createHistoryMessages, extractStreamDelta, extractUsage, parseJsonObject } from "../stream";
import type { LoopInput, MemoryPayload, PlanStep, StreamEvent, TokenUsage } from "../types";
import { createImageBatches, createUserMessage, getImageRequestError, isDeepseekOcrModel } from "../vision";
import type { LlmFactory } from "./llm";
import type { SessionLog } from "./session";
import type { SkillRegistry } from "./skills";
import type { SystemPrompt } from "./system-prompt";
import type { ApprovalGate } from "./approvals";
import type { ToolRegistry } from "./tools";
import { workspaceToolPolicy, type WorkspaceService } from "./workspace";

const maxToolRounds = 8;
// free 回合（编排类工具，如 dispatch_subtasks）单独限额：防止校验持续失败时模型无限免费重试。
const maxFreeRounds = 2;

// 长期记忆按需读取工具：消息尾部只注入记忆索引（id、分类、摘要），完整内容由模型按 id 调用本工具读取。
export const MEMORY_TOOL_NAME = "read_memory";

type LocalTool = {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description?: string; required?: boolean }>;
  execute: (args: Record<string, unknown>) => unknown;
};

// read_memory 本回合是否可达：有工具可用，且角色工具白名单未排除它。
function memoryReachableFor(input: LoopInput, allowTools: boolean) {
  return allowTools && (!input.allowedTools || input.allowedTools.includes(MEMORY_TOOL_NAME));
}

// 过滤出内容有效的记忆条目；无 id 的条目按序补确定性 id，索引注入与 read_memory 两侧共用一致标识。
function validMemories(input: LoopInput): MemoryPayload[] {
  return (input.memories || [])
    .filter((item) => Boolean(item && typeof item.content === "string" && item.content.trim()))
    .map((item, index) => (item.id ? item : { ...item, id: `m${index + 1}` }));
}

// 记忆注入文本：索引层只带摘要（正文按需读取），无工具回合全量注入（与旧行为一致）。
function buildMemoryExtra(items: MemoryPayload[], indexOnly: boolean) {
  if (!items.length) return "";
  if (indexOnly) {
    return [
      "以下是跨会话保留的长期记忆索引（id、分类与一句话摘要）。与当前任务相关且索引信息不足时，按 id 调用 read_memory 工具读取完整内容；不要凭摘要臆测细节，也不要复述本段：",
      ...items.map((item) => `- [${item.id || ""}] ${item.type || "project"}: ${item.description || item.content}`),
    ].join("\n");
  }
  return [
    "以下是跨会话保留的长期记忆（用户明确要求或确认过的偏好、约定与背景）。回答时主动运用，不要复述本段内容：",
    ...items.map((item) => `- ${item.type ? `${item.type}: ` : ""}${item.content}`),
  ].join("\n");
}

// 按请求的记忆集合构造 read_memory 局部工具实例（注册表是全局的，记忆按请求传入，不能进全局表）。
function createMemoryTool(items: MemoryPayload[]): LocalTool {
  return {
    name: MEMORY_TOOL_NAME,
    description: "读取长期记忆的完整内容。消息尾部只附带记忆索引（id、分类、一句话摘要）；当某条记忆与本任务相关且索引信息不足以完成任务时，按 id 调用本工具读取完整内容。",
    parameters: {
      ids: { type: "array", required: true, description: "要读取的记忆条目 id 数组（来自记忆索引）" },
    },
    execute(args) {
      const ids = Array.isArray(args.ids) ? args.ids.filter((value): value is string => typeof value === "string" && Boolean(value.trim())) : [];
      if (!ids.length) return { error: "ids 必须是非空字符串数组。" };
      const entries: Array<Record<string, unknown>> = [];
      const missing: string[] = [];
      for (const id of ids) {
        const item = items.find((entry) => entry.id === id);
        if (item) entries.push({ id: item.id, type: item.type || "project", description: item.description || "", content: item.content });
        else missing.push(id);
      }
      return { entries, ...(missing.length ? { missing } : {}) };
    },
  };
}

// 局部工具的 schema，与注册表 schema 同形。
function localToolSchema(tool: LocalTool) {
  const properties: Record<string, { type: string; description?: string }> = {};
  const required: string[] = [];
  for (const [key, spec] of Object.entries(tool.parameters)) {
    properties[key] = { type: spec.type, description: spec.description };
    if (spec.required) required.push(key);
  }
  return {
    type: "function" as const,
    function: { name: tool.name, description: tool.description, parameters: { type: "object", properties, required } },
  };
}

// 局部工具执行：与注册表 execute 相同的防护（中止重抛、异常转错误 JSON）。
async function executeLocalTool(tool: LocalTool, args: Record<string, unknown>, signal?: AbortSignal) {
  try {
    throwIfAborted(signal);
    const result = tool.execute(args);
    throwIfAborted(signal);
    return typeof result === "string" ? result : JSON.stringify(result);
  } catch (error) {
    if (isAbortError(error) || signal?.aborted) throw error;
    return JSON.stringify({ error: error instanceof Error ? error.message : "工具执行失败" });
  }
}

type TurnProgress = { answer: string; usage?: TokenUsage };

export type AgentLoop = {
  run: (input: LoopInput, signal?: AbortSignal) => AsyncGenerator<StreamEvent>;
};

export const agentLoopPlugin: Plugin = {
  name: "agent-loop",
  description: "默认 Agent 循环：流式输出、工具调用、计划更新",
  kind: "core",
  required: true,
  inject: ["llm", "tools", "systemPrompt", "sessions"],
  apply(ctx) {
    const llm = ctx.get<LlmFactory>("llm");
    const tools = ctx.get<ToolRegistry>("tools");
    const systemPrompt = ctx.get<SystemPrompt>("systemPrompt");
    const sessions = ctx.get<SessionLog>("sessions");
    const skills = ctx.tryGet<SkillRegistry>("skills");
    const workspace = ctx.tryGet<WorkspaceService>("workspace");
    const approvals = ctx.tryGet<ApprovalGate>("approvals");

    const service: AgentLoop = {
      // 执行当前回合，并保留中断前已发送的文本与用量。
      async *run(input, signal) {
        const threadId = input.threadId || "thread";
        const turnId = input.turnId || `${Date.now()}`;
        const imageError = getImageRequestError(input);
        if (imageError) {
          yield { type: "error", data: { error: imageError } };
          return;
        }
        if (!input.message.trim() && !input.images?.length) {
          yield { type: "error", data: { error: "请输入问题或添加图片" } };
          return;
        }

        yield { type: "session", data: { threadId, turnId } };
        sessions.append(turnId, { type: "turn/start", data: { threadId, model: input.model, mode: input.mode || "chat" } });

        // 技能与记忆只影响当前回合，追加到最后一条用户消息而不是 system：system 逐字节稳定，
        // 供应商前缀缓存不会因为某回合用了技能或记忆增删而整段失效。
        const skillExtra = skills?.promptFor(input.message.match(/\$[a-z0-9-]+/gi) || []) || "";
        // 记忆注入分两层：有 read_memory 工具的回合只注入索引（id+分类+摘要），完整内容按需读取；
        // 无工具或白名单不含 read_memory 的回合（聊天模式、DeepSeek OCR、research 子任务）全量注入。
        const allowTools = (input.mode || "chat") !== "chat" && !isDeepseekOcrModel(input.model);
        const memoryExtra = buildMemoryExtra(validMemories(input), memoryReachableFor(input, allowTools));
        // 工作目录也放消息尾部：模型始终知道相对路径的基准目录，system 保持稳定。
        const workspaceLine = workspace?.available ? `当前工作目录：${workspace.cwd}。read_file、write_file、list_files 的路径相对该目录解析，run_command 与 git 命令在该目录执行。` : "";
        const tailExtra = [skillExtra, workspaceLine, memoryExtra].filter(Boolean).join("\n\n");
        const system = systemPrompt.build({
          mode: input.mode,
          personality: input.personality,
          goal: input.goal,
          compactedSummary: input.compactedSummary,
          extra: input.roleInstruction ? [input.roleInstruction] : [],
        });
        const history = createHistoryMessages(input.history);
        const batches = createImageBatches(input);
        const progress: TurnProgress = { answer: "" };

        try {
          for (const [index, batch] of batches.entries()) {
            throwIfAborted(signal);
            const prefix = batches.length > 1 ? `图片 ${index + 1}：\n` : "";
            if (prefix) {
              const delta = index === 0 ? prefix : `\n\n${prefix}`;
              progress.answer += delta;
              yield { type: "message", data: { delta } };
            }
            const exhausted = yield* runTurn(llm, tools, {
              input,
              messages: [...system, ...history, createUserMessage(batch, tailExtra)],
              signal,
              turnId,
              sessions,
              allowTools,
              workspace,
              approvals,
              progress,
            });
            if (exhausted) {
              const error = "已达到本回合工具调用上限，请检查当前结果后继续。";
              sessions.append(turnId, { type: "error", data: { error } });
              yield { type: "error", data: { error } };
              return;
            }
          }
          const { usage } = progress;
          const answer = progress.answer || "模型没有返回内容";
          sessions.append(turnId, { type: "turn/completed", data: { answer, usage } });
          if (usage) yield { type: "usage", data: usage };
          yield { type: "done", data: { answer, usage } };
        } catch (error) {
          // 只把用户主动中止（signal 已置位）上报为 interrupted；上游伪中止（AbortError 名但
          // signal 健康，多为连接中断）落 error 分支，把真实错误交给用户而不是误导为已中断。
          if (signal?.aborted) {
            const { answer, usage } = progress;
            sessions.append(turnId, { type: "turn/interrupted", data: { answer, usage } });
            yield { type: "interrupted", data: { answer, usage } };
            return;
          }
          const message = "模型请求失败，请检查 Base URL、模型名、Key 和网络配置";
          // 原始错误落到服务端日志：用户只看到固定文案，排障需要上游真实状态码与报文。
          console.error("[agent-loop] 模型回合失败：", error);
          sessions.append(turnId, { type: "error", data: { error: message } });
          yield { type: "error", data: { error: message } };
        }
      },
    };
    ctx.provide("agentLoop", service);
  },
};

// 流式执行工具轮次，在共享进度中累计文本与各次请求的真实用量。
async function* runTurn(
  llm: LlmFactory,
  tools: ToolRegistry,
  options: {
    input: LoopInput;
    messages: BaseMessage[];
    signal?: AbortSignal;
    turnId: string;
    sessions: SessionLog;
    allowTools: boolean;
    workspace?: WorkspaceService;
    approvals?: ApprovalGate;
    progress: TurnProgress;
  },
): AsyncGenerator<StreamEvent, boolean> {
  // read_memory 为局部工具：记忆集合按请求传入，全局注册表放不了（并发请求会互相串数据），
  // 因此每回合按需构造，schema 与注册表同形地并入本轮绑定，执行入口在本文件。
  const localTools = memoryReachableFor(options.input, options.allowTools) && validMemories(options.input).length
    ? new Map([[MEMORY_TOOL_NAME, createMemoryTool(validMemories(options.input))]])
    : new Map<string, LocalTool>();
  const registrySchemas = options.allowTools ? tools.schemas() : [];
  const schemas = [...registrySchemas, ...[...localTools.values()].map(localToolSchema)]
    .filter((schema) => !options.input.allowedTools || options.input.allowedTools.includes(schema.function.name));
  let model = llm.create(options.input);
  if (schemas.length && model.bindTools) model = model.bindTools(schemas);
  const messages = [...options.messages];
  let freeRounds = 0;

  for (let round = 0; round < maxToolRounds; ) {
    throwIfAborted(options.signal);
    let usage: TokenUsage | undefined;
    let reasoning = "";
    let text = "";
    const pendingCalls: Array<{ id: string; name: string; args: string }> = [];
    const stream = await model.stream(messages, { signal: options.signal });
    for await (const raw of stream) {
      throwIfAborted(options.signal);
      const chunk = raw as {
        content?: unknown;
        additional_kwargs?: Record<string, unknown>;
        usage_metadata?: Record<string, unknown>;
        tool_call_chunks?: Array<{ index?: number; id?: string; name?: string; args?: string }>;
        tool_calls?: Array<{ id?: string; name?: string; args?: unknown }>;
      };
      const delta = extractStreamDelta(chunk);
      if (delta.reasoning) {
        reasoning += delta.reasoning;
        options.sessions.append(options.turnId, { type: "reasoning/delta", data: { delta: delta.reasoning } });
        yield { type: "reasoning", data: { delta: delta.reasoning } };
      }
      if (delta.text) {
        text += delta.text;
        options.progress.answer += delta.text;
        options.sessions.append(options.turnId, { type: "assistant/delta", data: { delta: delta.text } });
        yield { type: "message", data: { delta: delta.text } };
      }
      accumulateToolCallChunks(pendingCalls, chunk);
      const nextUsage = extractUsage(chunk);
      if (nextUsage) {
        const total = options.progress.usage || { input: 0, cached: 0, output: 0, reasoning: 0 };
        for (const key of ["input", "cached", "output", "reasoning"] as const) {
          total[key] += nextUsage[key] - (usage?.[key] || 0);
        }
        options.progress.usage = total;
        usage = nextUsage;
      }
    }

    const calls = pendingCalls.filter((item) => item.name);
    if (!calls.length) {
      return false;
    }

    messages.push(new AIMessage({
      content: text,
      additional_kwargs: reasoning ? { reasoning_content: reasoning } : {},
      tool_calls: calls.map((call) => ({
        id: call.id || `call-${call.name}`,
        name: call.name,
        args: parseJsonObject(call.args),
        type: "tool_call",
      })),
    }));

    for (const call of calls) {
      throwIfAborted(options.signal);
      const callId = call.id || `call-${call.name}`;
      // 审批与界面使用独立标识，避免并行回合复用模型调用标识时互相覆盖。
      const id = randomUUID();
      const args = parseJsonObject(call.args);
      // 角色工具权限必须在执行入口校验，防止模型返回未声明的工具调用。
      if (options.input.allowedTools && !options.input.allowedTools.includes(call.name)) {
        const message = "当前角色没有此工具权限，已跳过执行。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      const policy = workspaceToolPolicy(call.name, options.input.permission, Boolean(options.workspace?.available));
      if (policy === "unavailable") {
        const message = options.workspace?.hint || "工作区未接入，已跳过执行。";
        yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
        messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
        continue;
      }
      if (policy === "confirm") {
        if (!options.approvals) {
          const message = "当前为请求确认权限，已跳过执行。请将权限改为 automatic 或 full。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          continue;
        }
        // 先注册等待项，再通知前端，避免立即批准时找不到操作。
        const approval = options.approvals.wait(id, options.signal);
        void approval.catch(() => {});
        yield { type: "tool", data: { id, name: call.name, status: "pending", detail: { message: "等待确认后执行。", args } } };
        let allowed = false;
        try {
          allowed = await approval;
        } catch (error) {
          const message = "已中断。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          throw error;
        }
        if (!allowed) {
          const message = "用户已跳过该操作，或等待确认超时。";
          yield { type: "tool", data: { id, name: call.name, status: "blocked", detail: { message, args } } };
          messages.push(new ToolMessage({ content: message, tool_call_id: callId }));
          continue;
        }
      }
      yield { type: "tool", data: { id, name: call.name, status: "running", detail: args } };
      const localTool = localTools.get(call.name);
      const result = localTool
        ? await executeLocalTool(localTool, args, options.signal)
        : await tools.execute(call.name, args, { signal: options.signal });
      const status = toolStatusFromResult(result);
      options.sessions.append(options.turnId, { type: "tool/result", data: { name: call.name, result } });
      yield { type: "tool", data: { id, name: call.name, status, detail: { args, result } } };
      if (call.name === "update_plan") {
        const parsed = parseJsonObject(result);
        const steps = Array.isArray(parsed.steps) ? parsed.steps as PlanStep[] : [];
        if (steps.length) yield { type: "plan", data: { steps, explanation: String(parsed.explanation || args.explanation || "") } };
      }
      messages.push(new ToolMessage({ content: result, tool_call_id: callId }));
    }
    // 编排类工具（free）与记忆读取（read_memory）的回合不占预算：分派产出还要再给模型一轮整合，
    // 否则预算恰好在分派轮耗尽时，子任务产出随工具结果一起被丢弃，最终答案永不生成。
    // 本轮只要含这类工具就免（模型可能同轮混调 read_memory + dispatch_subtasks），独立限额防滥用。
    const freeRound = calls.some((call) => call.name === MEMORY_TOOL_NAME || tools.list().some((def) => def.name === call.name && def.free));
    if (freeRound && freeRounds < maxFreeRounds) {
      freeRounds += 1;
    } else {
      round += 1;
    }
  }

  return true;
}

// 解析工具执行结果，转换为前端需要的完成、阻断或错误状态。
function toolStatusFromResult(result: string): "completed" | "blocked" | "error" {
  if (result.includes("工作区未接入") || result.includes("已跳过") || result.includes("用户已跳过")) return "blocked";
  try {
    const parsed = JSON.parse(result) as { blocked?: boolean; error?: unknown };
    if (parsed && typeof parsed === "object") {
      if (parsed.blocked) return "blocked";
      if (parsed.error) return "error";
    }
  } catch {
    /* text result */
  }
  return "completed";
}
