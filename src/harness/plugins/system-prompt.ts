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
          parts.push("当前是计划模式：写文件、命令、git 变更、后台进程、MCP、任务分派与浏览器操作等修改通道均未提供，只做只读调研。请基于调研产出可执行计划，使用 `- [ ] 步骤` 列表，并调用 update_plan 工具登记计划步骤（不要声称已经改过文件或执行过命令）。");
        }
        if (input.mode === "agent") {
          // 规范三件套：人称消歧（防 you/user 混用）、诚实红线（防假装执行）、例外通道（防静默违反规则）。
          parts.push(
            [
              "当前是 Agent 模式。",
              "人称：你 = 本助手；用户 = 此刻对话的人；工作区 = 用户授权的目录边界，越界操作一律拒绝。",
              "工具纪律：只有需要读取、修改本地文件或运行工作区命令时才调用工具；常识性问题不要调用 run_command。",
              "诚实红线：工具失败或被拒绝时如实说明原因；没有执行过的动作绝不声称已执行；验证过的结果才说完成。",
              "例外通道：任何规则与本任务冲突时，先向用户说明冲突再按其明确指示行事，不静默违反。",
            ].join("\n"),
          );
          // 多步骤工作先立计划：用户靠时间线里的计划清单卡看整体进度。
          parts.push("接手需要多个步骤（预计三次以上工具调用或有先后依赖）的任务时，先用 update_plan 列出步骤计划，之后每完成一步就更新对应步骤状态，让用户始终看得到整体进度。简单问答不要建计划。");
          // 内置浏览器工具在桌面版可用：界面类问题应主动复现验证，不等用户安排。
          parts.push("如果有 browser_* 工具可用：用户报告页面、界面或功能问题时，主动用 browser_navigate 打开相关页面、browser_snapshot 读取结构，配合 browser_click/browser_type 复现并验证，再给出结论；修复代码后同样用浏览器验证效果。不要等用户要求才去测试。");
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
