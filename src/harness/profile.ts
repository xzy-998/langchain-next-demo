import type { Plugin } from "./kernel";
import { agentLoopPlugin } from "./plugins/agent-loop";
import { compactPlugin } from "./plugins/compact";
import { llmPlugin } from "./plugins/llm";
import { approvalPlugin } from "./plugins/approvals";
import { workspacePlugin } from "./plugins/workspace";
import { browserPlugin } from "./plugins/browser";
import { skillsPlugin } from "./plugins/skills";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { planToolPlugin, toolsPlugin } from "./plugins/tools";
import { createHooksPlugin } from "./plugins/hooks";
import { mcpPlugin } from "../mcp/mcp-plugin";

export const backendProfile: Plugin[] = [
  toolsPlugin,
  systemPromptPlugin,
  llmPlugin,
  skillsPlugin,
  compactPlugin,
  planToolPlugin,
  workspacePlugin,
  browserPlugin,
  approvalPlugin,
  createHooksPlugin(),
  mcpPlugin,
  agentLoopPlugin,
];
