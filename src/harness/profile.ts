import type { Plugin } from "./kernel";
import { agentLoopPlugin } from "./plugins/agent-loop";
import { compactPlugin } from "./plugins/compact";
import { llmPlugin } from "./plugins/llm";
import { approvalPlugin } from "./plugins/approvals";
import { mcpPlugin, sandboxPlugin } from "./plugins/stubs";
import { workspacePlugin } from "./plugins/workspace";
import { sessionPlugin } from "./plugins/session";
import { skillsPlugin } from "./plugins/skills";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { planToolPlugin, toolsPlugin } from "./plugins/tools";

export const backendProfile: Plugin[] = [
  sessionPlugin,
  toolsPlugin,
  systemPromptPlugin,
  llmPlugin,
  skillsPlugin,
  compactPlugin,
  planToolPlugin,
  workspacePlugin,
  approvalPlugin,
  sandboxPlugin,
  mcpPlugin,
  agentLoopPlugin,
];
