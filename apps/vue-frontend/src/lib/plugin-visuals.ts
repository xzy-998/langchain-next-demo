import type { Component } from "vue";
import {
  Box,
  ChatDotRound,
  ChatLineRound,
  CollectionTag,
  Connection,
  Cpu,
  Document,
  Flag,
  Fold,
  FolderOpened,
  List,
  MagicStick,
  Monitor,
  Notebook,
  Operation,
  Opportunity,
  Picture,
  Refresh,
  Search,
  SetUp,
  Switch,
  Timer,
  Tools,
} from "@element-plus/icons-vue";

export type PluginRecord = {
  name: string;
  description: string;
  kind: string;
};

export type PluginVisual = {
  icon: Component;
  tone: string;
  label: string;
  blurb?: string;
};

const TONES = ["violet", "cyan", "mint", "amber", "rose", "sky"] as const;

export const KIND_LABELS: Record<string, string> = {
  core: "内核",
  ui: "界面",
  stub: "占位",
  tool: "工具",
};

const CATALOG: Record<string, PluginVisual> = {
  session: { icon: Notebook, tone: "cyan", label: "会话轨迹" },
  tools: { icon: Tools, tone: "amber", label: "工具管道" },
  "system-prompt": { icon: ChatLineRound, tone: "violet", label: "系统提示" },
  llm: { icon: Cpu, tone: "sky", label: "模型适配" },
  skills: { icon: MagicStick, tone: "rose", label: "技能注册表" },
  compact: { icon: Fold, tone: "mint", label: "上下文压缩" },
  "tool-update-plan": { icon: Flag, tone: "amber", label: "计划工具" },
  workspace: { icon: FolderOpened, tone: "mint", label: "工作区", blurb: "文件、diff、审查和本地/云端执行入口。" },
  sandbox: { icon: Box, tone: "amber", label: "沙箱策略" },
  mcp: { icon: Connection, tone: "sky", label: "MCP 注册表" },
  "agent-loop": { icon: Refresh, tone: "violet", label: "Agent 循环" },
  threads: { icon: ChatDotRound, tone: "cyan", label: "会话命令", blurb: "新建、分叉、归档、重命名和撤销当前线程。" },
  "session-tools": { icon: Operation, tone: "violet", label: "会话工具", blurb: "压缩、复制、状态、反馈和快捷键面板。" },
  "agent-controls": { icon: Switch, tone: "rose", label: "Agent 控制", blurb: "模型、语气、计划模式、权限和主题。" },
  markdown: { icon: Document, tone: "sky", label: "Markdown", blurb: "助手消息渲染，以及代码块一键复制。" },
  find: { icon: Search, tone: "mint", label: "查找", blurb: "在当前线程里搜索消息内容。" },
  queue: { icon: List, tone: "amber", label: "消息队列", blurb: "生成中把后续消息排队；立即发送会中断当前回复。" },
  images: { icon: Picture, tone: "rose", label: "图片", blurb: "附件、拖拽上传和多模态发送。" },
  reasoning: { icon: Opportunity, tone: "violet", label: "思考过程", blurb: "流式展示模型推理内容。" },
  plan: { icon: Flag, tone: "cyan", label: "计划卡片", blurb: "渲染计划步骤和 update_plan 工具结果。" },
  "mcp-ui": { icon: Connection, tone: "sky", label: "MCP 界面", blurb: "MCP 状态占位，后续接入真实服务器。" },
};

export function toneOf(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

export function pluginVisual(name: string): PluginVisual {
  return CATALOG[name] || { icon: Cpu, tone: toneOf(name), label: name };
}

export function slashTokens(text: string) {
  return text.match(/\/[a-z0-9-]+/gi) || [];
}

export function kindLabel(kind: string) {
  return KIND_LABELS[kind] || kind;
}

export function presentPlugin(plugin: PluginRecord) {
  const visual = pluginVisual(plugin.name);
  const commands = slashTokens(plugin.description);
  const slashOnly = commands.length > 0 && commands.join(" ") === plugin.description.trim();
  return {
    name: plugin.name,
    kind: plugin.kind,
    kindLabel: kindLabel(plugin.kind),
    icon: visual.icon,
    tone: visual.tone,
    label: visual.label,
    commands,
    description: slashOnly ? (visual.blurb || `提供 ${commands.length} 条斜杠命令`) : plugin.description,
  };
}

export const SKILL_ICON = MagicStick;
export const AUTOMATION_ICONS = { timer: Timer, monitor: Monitor };
export const LANE_ICONS = { host: SetUp, ui: CollectionTag };
