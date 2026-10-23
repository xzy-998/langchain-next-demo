import type { ChatItem, FileMention, SkillRecord, SkillRef, Thread } from "./chat-types";

export const BUILTIN_SKILLS: SkillRecord[] = [
  {
    name: "review",
    description: "按代码审查方式查看当前问题",
    prompt: "请像代码审查一样指出风险、遗漏测试和可简化之处。",
    enabled: true,
  },
  {
    name: "explain",
    description: "用更清楚的方式解释",
    prompt: "请用简洁的步骤解释，并补充一个最小例子。",
    enabled: true,
  },
];

export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 5) return "夜深了，要继续推进哪件事？";
  if (hour < 12) return "早上好，今天先做哪一件？";
  if (hour < 18) return "下午好，有什么可以帮你的？";
  return "晚上好，要接着哪件事？";
}

export function formatClock(ts: number) {
  return new Date(ts).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

export function formatRelative(ts: number, now = Date.now()) {
  const delta = Math.max(0, now - ts);
  if (delta < 45_000) return "刚刚";
  if (delta < 3600_000) return `${Math.max(1, Math.floor(delta / 60_000))} 分钟前`;
  if (delta < 22 * 3600_000) return `${Math.max(1, Math.floor(delta / 3600_000))} 小时前`;
  return new Date(ts).toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

export type ThreadGroupId = "pinned" | "today" | "yesterday" | "week" | "older";

export const THREAD_GROUP_LABELS: Record<ThreadGroupId, string> = {
  pinned: "置顶",
  today: "今天",
  yesterday: "昨天",
  week: "近 7 天",
  older: "更早",
};

export function threadGroupId(thread: Thread, now = new Date()): Exclude<ThreadGroupId, "pinned"> {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const updated = thread.updatedAt || thread.createdAt || 0;
  if (updated >= start) return "today";
  if (updated >= start - 86_400_000) return "yesterday";
  if (updated >= start - 6 * 86_400_000) return "week";
  return "older";
}

export function groupThreads(threads: Thread[]) {
  const groups: Array<{ id: ThreadGroupId; label: string; items: Thread[] }> = [
    { id: "pinned", label: THREAD_GROUP_LABELS.pinned, items: [] },
    { id: "today", label: THREAD_GROUP_LABELS.today, items: [] },
    { id: "yesterday", label: THREAD_GROUP_LABELS.yesterday, items: [] },
    { id: "week", label: THREAD_GROUP_LABELS.week, items: [] },
    { id: "older", label: THREAD_GROUP_LABELS.older, items: [] },
  ];
  for (const item of threads) {
    if (item.pinned) groups[0].items.push(item);
    else {
      const id = threadGroupId(item);
      groups.find((group) => group.id === id)?.items.push(item);
    }
  }
  return groups.filter((group) => group.items.length);
}

export function findSkill(name: string, custom: SkillRecord[] = []) {
  const needle = name.replace(/^\$/, "").trim().toLowerCase();
  return [...BUILTIN_SKILLS, ...custom].find((item) => item.enabled !== false && item.name.toLowerCase() === needle);
}

export type ComposerMeta = {
  displayText: string;
  modelMessage: string;
  skill?: SkillRef;
  skillPrompt?: string;
  mentions: FileMention[];
};

export function parseComposerMeta(content: string, custom: SkillRecord[] = []): ComposerMeta {
  const mentions: FileMention[] = [];
  const mentionRe = /(^|\s)@([^\s@]+)/g;
  let match: RegExpExecArray | null;
  while ((match = mentionRe.exec(content))) {
    const path = match[2];
    mentions.push({
      id: path,
      path,
      name: path.split(/[\\/]/).pop() || path,
    });
  }

  let modelMessage = content.trim();
  let skill: SkillRef | undefined;
  let skillPrompt: string | undefined;
  const skillMatch = /^\$([a-z0-9-]+)\b/i.exec(content.trim());
  if (skillMatch) {
    const record = findSkill(skillMatch[1], custom);
    if (record) {
      skill = { name: record.name, displayName: record.description };
      skillPrompt = record.prompt;
      const rest = content.trim().slice(skillMatch[0].length).trim();
      modelMessage = rest ? `${record.prompt}\n\n${rest}` : record.prompt;
    }
  }

  return {
    displayText: content,
    modelMessage,
    skill,
    skillPrompt,
    mentions,
  };
}

export function expandStoredUser(item: Pick<ChatItem, "text" | "skill">, custom: SkillRecord[] = []) {
  if (!item.skill?.name) return item.text;
  const record = findSkill(item.skill.name, custom);
  if (!record?.prompt) return item.text;
  const trimmed = item.text.trim();
  const prefix = `$${record.name}`;
  const rest = trimmed.toLowerCase().startsWith(prefix) ? trimmed.slice(prefix.length).trim() : trimmed;
  return rest ? `${record.prompt}\n\n${rest}` : record.prompt;
}

// 导出同一份会话内容，工作流产物使用实际角色名称标注。
export function threadToMarkdown(thread: Thread) {
  const lines = [
    `# ${thread.title || "会话"}`,
    "",
    `- 模式：${thread.mode}`,
    `- 目标：${thread.goal || "无"}`,
    `- 更新：${new Date(thread.updatedAt).toLocaleString("zh-CN")}`,
    "",
  ];
  for (const item of thread.items) {
    if (item.kind === "message") {
      lines.push(`## ${item.role === "user" ? "你" : (item.agentName || "助手")}`);
      if (item.skill?.name) lines.push(`技能：$${item.skill.name}`);
      lines.push("");
      lines.push(item.text || (item.interrupted ? "（已中断）" : ""));
      lines.push("");
    } else if (item.kind === "plan" && item.plan?.length) {
      lines.push("## 计划");
      lines.push("");
      for (const step of item.plan) {
        lines.push(`- [${step.status === "completed" ? "x" : " "}] ${step.step}`);
      }
      lines.push("");
    } else if (item.kind === "tool") {
      lines.push(`- 工具 ${item.title || ""}：${item.text}`);
    } else if (item.kind === "system" || item.kind === "compact" || item.kind === "error") {
      lines.push(`> ${item.text}`);
      lines.push("");
    }
  }
  return `${lines.join("\n").trim()}\n`;
}

export function downloadBlob(filename: string, body: string, type: string) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function safeFileName(value: string) {
  return (value || "session").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 48);
}
