// 会话标题摘要：为新建会话生成长度受控的简短标题，并规范化模型返回的标题文本。
export const THREAD_TITLE_MAX_LENGTH = 16;

// 按字符数（码点）截断标题，超长时保留省略号并确保总长度不超过上限。
export function clipThreadTitle(input: string, maxLength = THREAD_TITLE_MAX_LENGTH): string {
  const text = input.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const limit = Math.max(1, Math.floor(maxLength));
  const chars = Array.from(text);
  if (chars.length <= limit) return text;
  return `${chars.slice(0, Math.max(1, limit - 1)).join("").trimEnd()}…`;
}

// 清洗模型返回的标题：取首个有效行，去掉常见前缀、引号与尾部标点后再限制长度。
export function normalizeGeneratedTitle(raw: string, maxLength = THREAD_TITLE_MAX_LENGTH): string {
  const plain = raw.replace(/```[a-zA-Z0-9_-]*\s*/g, " ").replace(/```/g, " ");
  const lines = plain
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  let title = lines[0] || "";
  title = title.replace(/^[#>*\-\s]+/, "");
  title = title.replace(/^[「『【[("“'`]*\s*(?:会话)?标题\s*[」』】\])"”'`]*\s*[:：]\s*/i, "");
  title = title.replace(/^title\s*[:：]\s*/i, "");
  // 循环去掉成对包裹的引号、书名号与括号，直到没有外层包裹。
  const wrappers = /^["'“”‘’`《》「」『』【】[\]()（）]+|["'“”‘’`《》「」『』【】[\]()（）]+$/g;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const next = title.replace(wrappers, "").trim();
    if (next === title) break;
    title = next;
  }
  title = title.replace(/[。！？!?；;，,、.:：\s]+$/g, "").trim();
  return clipThreadTitle(title, maxLength);
}

// 本地兜底摘要：剥离客套前缀、Markdown 与代码块，取任务首个短句并限制长度。
export function deriveThreadTitle(content: string, fallbackName = "", maxLength = THREAD_TITLE_MAX_LENGTH): string {
  const cleaned = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return clipThreadTitle(fallbackName, maxLength);
  const firstLine = cleaned.split(/[\r\n]+/).map((line) => line.trim()).find(Boolean) || cleaned;
  let candidate = firstLine.replace(/^(?:(?:请|麻烦|帮我|帮忙|能否|可以|我想|我要|需要|我想请你|请你)\s*)+/u, "");
  candidate = candidate.replace(/^(?:告诉我|给我|看下|看一下|看看|分析下|分析一下|总结下|总结一下|说一下|讲一下|介绍下|介绍一下)\s*/u, "");
  // 部分任务开头带 @文件、/命令、$技能前缀，标题只保留任务正文。
  candidate = candidate.replace(/^(?:[@/$][^\s]+\s+)+/u, "").trim();
  candidate = candidate.replace(/^(?:(?:请|麻烦|帮我|帮忙)\s*)+/u, "");
  const firstClause = candidate.split(/[，,。；;！!？?]/u).map((part) => part.trim()).find(Boolean) || candidate;
  const chosen = Array.from(firstClause).length >= 4 ? firstClause : candidate;
  const trimmed = chosen.replace(/[。！？!?；;，,、\s]+$/u, "");
  return clipThreadTitle(trimmed || fallbackName, maxLength);
}

// 构造标题摘要提示词：只提供用户任务文本，限制输出长度与格式。
export function buildThreadTitlePrompt(content: string, maxLength = THREAD_TITLE_MAX_LENGTH): string {
  return [
    `请用不超过 ${maxLength} 个字概括下面这条用户任务的会话标题。`,
    "要求：准确概括任务对象与目标，使用紧凑的中文短语；不要使用引号、书名号、句末标点或“标题：”前缀；不要解释；只输出标题本身。",
    "用户任务：",
    content.replace(/\r\n/g, "\n").trim().slice(0, 1200),
  ].join("\n");
}
