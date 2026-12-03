import { SystemMessage } from "@langchain/core/messages";
import type { Plugin } from "../kernel";
import type { ChatMode, Personality } from "../types";

export type PromptSection = { id: string; text: string };

export type SystemPrompt = {
  add: (id: string, text: string) => () => void;
  build: (input: { mode?: ChatMode; personality?: Personality; goal?: string; compactedSummary?: string; extra?: string[] }) => SystemMessage[];
};

export const systemPromptPlugin: Plugin = {
  name: "system-prompt",
  description: "按插件拼装系统提示词",
  kind: "core",
  required: true,
  apply(ctx) {
    const sections: PromptSection[] = [];
    const service: SystemPrompt = {
      add(id, text) {
        sections.push({ id, text });
        return () => {
          const index = sections.findIndex((item) => item.id === id);
          if (index >= 0) sections.splice(index, 1);
        };
      },
      build(input) {
        const parts = [
          "你是这个项目的编码助手。用中文回答，除非用户使用其他语言。",
          "回复排版：结论先行（如“已按要求完成：”），要点用无序列表逐条说明；命令、路径、参数和字段名用行内代码标记；关键结果与数字加粗；需要对比时用表格；不要堆砌标题层级，保持段落简短。",
          ...sections.map((item) => item.text),
        ];
        if (input.mode === "plan") {
          parts.push("当前是计划模式。先给出可执行计划，使用 `- [ ] 步骤` 列表，不要声称已经改过文件或执行过命令。");
        }
        if (input.mode === "agent") {
          parts.push("当前是 Agent 模式。只有需要读取、修改本地文件或运行工作区命令时才调用工具。不要为常识性问题调用 run_command。工具失败或被拒绝时说明原因，不要假装已经执行。");
        }
        if (input.mode === "chat") {
          parts.push("当前是对话模式。只回答问题，不要调用会改动工作区的工具。");
        }
        if (input.personality === "friendly") parts.push("语气友好、耐心，适当解释原因。");
        if (input.personality === "pragmatic") parts.push("语气直接、简短，优先给结论和可执行步骤。");
        if (input.goal?.trim()) parts.push(`持续目标：${input.goal.trim()}`);
        if (input.compactedSummary?.trim()) parts.push(`先前对话摘要：\n${input.compactedSummary.trim()}`);
        for (const extra of input.extra || []) if (extra.trim()) parts.push(extra.trim());
        return [new SystemMessage(parts.join("\n\n"))];
      },
    };
    ctx.provide("systemPrompt", service);
  },
};
