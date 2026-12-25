import { GENERATED_STRATEGY } from "./strategy-profile.generated";

export type StrategyMemoryMode = "index" | "full" | "off";
export type StrategyAnswerGuidance = "none" | "concise" | "checklist";

// 训练循环写入的运行策略：每轮会话评估结束后按最佳变体更新，应用启动后按新配置生效。
export type RuntimeStrategyProfile = {
  memoryMode: StrategyMemoryMode;
  compactThreshold: number;
  historyWindow: number;
  answerGuidance: StrategyAnswerGuidance;
  plannerHint: string;
  fast: boolean;
  cycle: number;
  runId: string;
  variantId: string;
  variantName: string;
  objective: number;
  updatedAt: number;
};

export const OPTIMIZED_STRATEGY: RuntimeStrategyProfile = { ...GENERATED_STRATEGY };

// 回答引导指令：与训练场变体保持一致，供普通聊天与分派回合统一追加到 roleInstruction。
export function guidanceInstructionFor(mode: StrategyAnswerGuidance): string {
  if (mode === "concise") return "输出保持精炼：先给结论，总长度控制在 400 字内，只保留必要步骤与验证结果。";
  if (mode === "checklist") return "回答结尾列出可执行的下一步清单（最多 3 条），每条包含明确动作或验证命令。";
  return "";
}

// 把回答引导追加到已有的角色指令尾部，保持原有协议完整。
export function withGuidance(roleInstruction: string | undefined, mode: StrategyAnswerGuidance): string | undefined {
  const guidance = guidanceInstructionFor(mode);
  const merged = [roleInstruction?.trim(), guidance].filter(Boolean).join("\n");
  return merged || undefined;
}
