// 转义正文和属性中的 HTML 特殊字符，防止链接内容注入事件属性。
function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// 提取代码围栏中的语言和原始代码，供代码面板展示。
export function parseCodeBlocks(text: string) {
  const blocks: Array<{ lang: string; code: string }> = [];
  const fence = /```(\w*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = fence.exec(text))) blocks.push({ lang: match[1] || "code", code: match[2].replace(/\n$/, "") });
  return blocks;
}

// 将 Markdown 任务清单转换为计划步骤和完成状态。
export function parsePlanSteps(text: string) {
  const checks = [...text.matchAll(/^\s*[-*]\s+\[([ xX])\]\s+(.+)$/gm)];
  if (checks.length < 2) return null;
  return checks.map((match) => ({
    step: match[2],
    status: match[1] === " " ? "pending" as const : "completed" as const,
  }));
}

// 渲染 Markdown；代码显示时转义，复制时保留原始文本。
export function renderMarkdown(source: string) {
  const fences: string[] = [];
  let text = source.replace(/```(\w*)\n([\s\S]*?)```/g, (_all, lang: string, code: string) => {
    const index = fences.length;
    const label = escapeHtml(lang || "code");
    fences.push(`<pre class="md-pre" data-lang="${label}"><div class="md-pre-bar"><span>${label}</span><button type="button" class="md-copy" data-copy="${encodeURIComponent(code.replace(/\n$/, ""))}">复制</button></div><code>${escapeHtml(code.replace(/\n$/, ""))}</code></pre>`);
    return `\u0000F${index}\u0000`;
  });
  text = escapeHtml(text);

  text = text.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  text = text.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  text = text.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  text = text.replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  text = text.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  text = text.replace(/^(?:- |\* )(.+)$/gm, "<li>$1</li>");
  text = text.replace(/(<li>.*<\/li>\n?)+/g, (block) => `<ul>${block}</ul>`);
  text = text.replace(/\n/g, "<br>");
  return text.replace(/\u0000F(\d+)\u0000/g, (_all, index: string) => fences[Number(index)] || "");
}
