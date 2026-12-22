// 转义正文和属性中的 HTML 特殊字符，防止链接内容注入事件属性。
function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// 按纯文本渲染正文，转义 HTML 并保留换行；关闭 Markdown 插件时使用。
export function renderPlainText(source: string) {
  return escapeHtml(source).replace(/\n/g, "<br>");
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

// 渲染缓存：列表重渲染时完成的消息直接命中，流式中间文本也有界缓存；
// Map 保持插入序，命中时重插实现近似 LRU，超限淘汰最旧条目。
const renderCache = new Map<string, string>();
const RENDER_CACHE_LIMIT = 400;

export function renderMarkdown(source: string) {
  const cached = renderCache.get(source);
  if (cached !== undefined) {
    renderCache.delete(source);
    renderCache.set(source, cached);
    return cached;
  }
  const html = renderMarkdownHtml(source);
  if (renderCache.size >= RENDER_CACHE_LIMIT) {
    const oldest = renderCache.keys().next().value;
    if (oldest !== undefined) renderCache.delete(oldest);
  }
  renderCache.set(source, html);
  return html;
}

// 渲染 Markdown；代码显示时转义，复制时保留原始文本。
function renderMarkdownHtml(source: string) {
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
  // ChatGPT 式列表与表格：相邻同类型行分别包成 ul / ol / table。
  text = renderMarkdownLists(text);
  text = renderMarkdownTables(text);
  text = text.replace(/\n/g, "<br>");
  return text.replace(/\u0000F(\d+)\u0000/g, (_all, index: string) => fences[Number(index)] || "");
}

// 逐行分组列表：连续的 - / * 行包成 ul，连续的 1. 行包成 ol，中途换型则重新开列表。
function renderMarkdownLists(text: string) {
  const rows = text.split("\n");
  const output: string[] = [];
  const ulLine = (line: string) => line.match(/^(?:- |\* )(.+)$/);
  const olLine = (line: string) => line.match(/^\d+\. (.+)$/);
  let index = 0;
  while (index < rows.length) {
    const isOl = Boolean(olLine(rows[index]));
    const first = isOl ? olLine(rows[index]) : ulLine(rows[index]);
    if (!first) {
      output.push(rows[index]);
      index += 1;
      continue;
    }
    const items: string[] = [`<li>${first[1]}</li>`];
    index += 1;
    while (index < rows.length) {
      const match = isOl ? olLine(rows[index]) : ulLine(rows[index]);
      if (!match) break;
      items.push(`<li>${match[1]}</li>`);
      index += 1;
    }
    output.push(isOl ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
  }
  return output.join("\n");
}

// 将 | 分隔的表格行渲染成 table；第二行是 --- 对齐分隔行时才视为表格。
function renderMarkdownTables(text: string) {
  const rows = text.split("\n");
  const output: string[] = [];
  let index = 0;
  const isSeparator = (line: string) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line);
  const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
  while (index < rows.length) {
    const line = rows[index];
    if (line.trim().startsWith("|") && index + 1 < rows.length && isSeparator(rows[index + 1])) {
      const head = cells(line);
      index += 2;
      const body: string[][] = [];
      while (index < rows.length && rows[index].trim().startsWith("|")) {
        body.push(cells(rows[index]));
        index += 1;
      }
      const html = [`<table><thead><tr>`, ...head.map((cell) => `<th>${cell}</th>`), "</tr></thead><tbody>"];
      for (const row of body) html.push("<tr>", ...row.map((cell) => `<td>${cell}</td>`), "</tr>");
      html.push("</tbody></table>");
      output.push(html.join(""));
      continue;
    }
    output.push(line);
    index += 1;
  }
  return output.join("\n");
}
