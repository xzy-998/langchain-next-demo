import type { Plugin } from "./kernel";
import { agentLoopPlugin } from "./plugins/agent-loop";
import { compactPlugin } from "./plugins/compact";
import { llmPlugin } from "./plugins/llm";
import { approvalPlugin } from "./plugins/approvals";
import { sandboxPlugin } from "./plugins/stubs";
import { workspacePlugin } from "./plugins/workspace";
import { browserPlugin } from "./plugins/browser";
import { sessionPlugin } from "./plugins/session";
import { skillsPlugin } from "./plugins/skills";
import { systemPromptPlugin } from "./plugins/system-prompt";
import { planToolPlugin, toolsPlugin } from "./plugins/tools";
import { mcpPlugin } from "../mcp/mcp-plugin";

export const backendProfile: Plugin[] = [
  sessionPlugin,
  toolsPlugin,
  systemPromptPlugin,
  llmPlugin,
  skillsPlugin,
  compactPlugin,
  planToolPlugin,
  workspacePlugin,
  browserPlugin,
  approvalPlugin,
  sandboxPlugin,
  mcpPlugin,
  agentLoopPlugin,
];
