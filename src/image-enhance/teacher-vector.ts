import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { assertPng, pngDimensions, resolveFfmpegPath, runTool } from "./process";
import { defaultStyleReferenceBase64 } from "./style-guide";
import { defaultTeacherPrompt, type TeacherEnhancer } from "./types";

// 供教师模型生成高质量对照图时使用的默认说明：保持构图，对齐画风参考的厚涂笔触、柔和光影与成片精度。
export const vectorTeacherPrompt =
  "以最后一张输入画面为准，重绘为高精度日系动画电影插画成片：保持原画的主体位置、动作、姿态、镜头、角色外观、服装与全部场景元素及画幅不变，不得缺失或替换主体。画风与精度对齐前面的画风参考图：柔和厚涂与细腻赛璐璐结合，细腻的发丝分层、服装材质与丰富云层，柔和明暗过渡与体积光影，逆光轮廓光与柔光泛光，夕阳暖橙粉与冷蓝对比通透饱满，水洼与地面细腻反射，带细微胶片颗粒，画面干净精致，不要扁平简笔画、粗黑描边或低幼卡通画风。只返回一段完整独立的 HTML 文档（不要 Markdown、不要解释）：可在 HTML 中使用 `<img src=\"__INPUT_IMAGE__\">` 载入待处理原画（渲染前会替换为原画数据），在内联 canvas 脚本中同步完成厚涂笔触、体积光影、柔光与调色后铺满画幅，不使用外部资源与定时器；也可使用内联 SVG 高密度分层重绘，不要文字、水印、分格或拼贴。";

// 优先环境变量指定浏览器，其次本机 Chrome、Edge，最后系统 PATH。
export function findEnhanceBrowser(explicit?: string): string | undefined {
  const configured = explicit || process.env.IMAGE_ENHANCE_BROWSER_PATH || process.env.ANIME_BROWSER_PATH;
  if (configured?.trim()) return configured.trim();
  if (process.platform === "win32") {
    const roots = [process.env.ProgramW6432, process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA];
    for (const root of roots) {
      if (!root) continue;
      for (const executable of ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"]) {
        const file = join(root, executable);
        if (existsSync(file)) return file;
      }
    }
  }
  if (process.platform === "darwin") {
    const file = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"].find(existsSync);
    if (file) return file;
  }
  for (const directory of (process.env.PATH || "").split(delimiter)) {
    if (!directory) continue;
    for (const executable of process.platform === "win32" ? ["chrome.exe", "msedge.exe"] : ["chromium", "chromium-browser", "google-chrome", "microsoft-edge"]) {
      const file = resolve(directory.replace(/^"|"$/g, ""), executable);
      if (existsSync(file)) return file;
    }
  }
  return undefined;
}

// 用无头浏览器把 HTML/SVG 渲染为指定画幅 PNG，作为教师模型的图像输出。
export async function renderHtmlToPng(html: string, width: number, height: number, options: { browserPath?: string; signal?: AbortSignal; timeoutMs?: number } = {}) {
  const browser = findEnhanceBrowser(options.browserPath);
  if (!browser) throw new Error("未找到可用于渲染教师画面的浏览器，请设置 IMAGE_ENHANCE_BROWSER_PATH 或安装 Chrome / Edge");
  const directory = await mkdtemp(join(tmpdir(), "image-enhance-render-"));
  try {
    const source = join(directory, "view.html");
    const output = join(directory, "view.png");
    const document = /<html(?:\s|>)/i.test(html)
      ? html
      : `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden}</style></head><body>${html}</body></html>`;
    await writeFile(source, document, "utf8");
    const url = "file:///" + source.replace(/\\/g, "/");
    await runTool(browser, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
      "--force-device-scale-factor=1", "--allow-file-access-from-files",
      `--window-size=${width},${height}`, `--screenshot=${output}`, url,
    ], { signal: options.signal, timeoutMs: options.timeoutMs ?? 120000 });
    const bytes = await readFile(output).catch(() => { throw new Error("浏览器未生成教师画面截图"); });
    const dimensions = assertPng(bytes, "无头浏览器");
    if (dimensions.width !== width || dimensions.height !== height) {
      throw new Error(`教师画面尺寸 ${dimensions.width}x${dimensions.height} 与目标 ${width}x${height} 不符`);
    }
    return bytes;
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(() => undefined);
  }
}

export type HtmlTeacherConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  width: number;
  height: number;
  prompt?: string;
  maxTokens?: number;
  // 限制模型输出 HTML 字符数，避免超过响应长度被截断。
  maxHtmlChars?: number;
  // 透传模型扩展参数（如关闭思考模式），核心字段优先级更高。
  extraBody?: Record<string, unknown>;
  timeoutMs?: number;
  browserPath?: string;
  ffmpegPath?: string;
  // 画风参考图会排在待重绘原画之前送入模型，仅用于约束画风与精度，不参与画面内容替换。
  referenceImages?: Array<{ bytes: Buffer; mime?: string }>;
  fetchImpl?: typeof fetch;
  onRequest?: (info: { imageBytes: number; prompt: string }) => void;
};

// 看图重绘教师：视觉模型输出精细 HTML/SVG，由无头浏览器渲染为高画质目标 PNG。
// 适用于只有视觉理解与文字输出权限、未开启图片生成权限的模型服务。
// 从模型回复中提取完整 HTML/SVG 文档，兼容说明文字、Markdown 代码围栏与收尾说明。
function extractHtmlDocument(content: string) {
  const text = content.trim();
  const fenced = text.match(/```(?:html|svg)?\s*([\s\S]*?)```/i);
  let html = (fenced ? fenced[1] : text).trim();
  const htmlStart = html.search(/<!doctype\s+html|<html[\s>]/i);
  if (htmlStart > 0) html = html.slice(htmlStart);
  else if (htmlStart < 0) {
    const svgStart = html.search(/<svg[\s>]/i);
    if (svgStart > 0) html = html.slice(svgStart);
  }
  const htmlEnd = /<\/html\s*>/i.exec(html);
  if (htmlEnd) html = html.slice(0, htmlEnd.index + htmlEnd[0].length);
  else {
    const svgEnds = [...html.matchAll(/<\/svg\s*>/gi)];
    if (svgEnds.length) {
      const last = svgEnds[svgEnds.length - 1];
      html = html.slice(0, (last.index ?? 0) + last[0].length);
    }
  }
  return html.trim();
}

export function createHtmlTeacher(config: HtmlTeacherConfig): TeacherEnhancer {
  const baseUrl = config.baseUrl.trim().replace(/\/+$/, "");
  const apiKey = config.apiKey.trim();
  const model = config.model.trim();
  const fetchImpl = config.fetchImpl ?? fetch;
  if (!baseUrl || !model || !apiKey) throw new Error("请填写教师模型的 API 地址、API Key 和模型名");
  return async (input, request) => {
    request.signal?.throwIfAborted();
    let width = config.width, height = config.height;
    const match = request.size?.match(/^(\d+)x(\d+)$/);
    if (match) { width = Number(match[1]); height = Number(match[2]); }
    const directory = await mkdtemp(join(tmpdir(), "image-enhance-teacher-"));
    const controller = new AbortController();
    const onAbort = () => controller.abort(request.signal?.reason);
    request.signal?.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => controller.abort(Object.assign(new Error("教师模型请求超时"), { name: "TimeoutError" })), config.timeoutMs ?? 1200000);
    try {
      const inputFile = join(directory, "input.png");
      const previewFile = join(directory, "preview.jpg");
      await writeFile(inputFile, input);
      await runTool(resolveFfmpegPath(config.ffmpegPath), [
        "-y", "-v", "error", "-i", inputFile, "-vf", "scale='min(768,iw)':-2", "-q:v", "3", previewFile,
      ], { signal: controller.signal });
      const preview = await readFile(previewFile);
      const referenceImages = config.referenceImages === undefined
        ? [{ bytes: Buffer.from(defaultStyleReferenceBase64, "base64"), mime: "image/jpeg" }]
        : config.referenceImages;
      const stylePrefix = referenceImages.length
        ? "前面的参考图是画风、精度与渲染质感参考（仅参考画风、细节密度、上色与光影，不照抄其中人物与场景）；最后一张图是待重绘原画：\n"
        : "";
      const basePrompt = `${stylePrefix}${request.prompt?.trim() || config.prompt?.trim() || vectorTeacherPrompt}`;
      const formatHint = /html|svg|canvas/i.test(basePrompt) ? "" : "只返回一段完整独立的 HTML 文档（不要 Markdown、不要解释），可用内联 canvas 载入原画重绘或内联 SVG 绘制，画幅与输入一致。";
      const placeholderHint = /__INPUT_IMAGE__|<img/i.test(basePrompt) ? "" : "\n如需在原画上直接处理，请在 HTML 中使用 `<img src=\"__INPUT_IMAGE__\">` 引用待重绘原画（渲染前替换为原画数据），脚本同步完成绘制。";
      const prompt = `${basePrompt}${formatHint ? `\n${formatHint}` : ""}${placeholderHint}\n画幅：${width}x${height}。HTML 字符数不超过 ${config.maxHtmlChars ?? Math.max(8000, config.maxTokens ? config.maxTokens * 3 : 30000)}。`;
      config.onRequest?.({ imageBytes: preview.length, prompt });
      const response = await fetchImpl(`${baseUrl}/chat/completions`, {
        method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, signal: controller.signal,
        body: JSON.stringify({
          ...config.extraBody,
          model,
          messages: [{ role: "user", content: [
            { type: "text", text: prompt },
            ...referenceImages.map(image => ({
              type: "image_url" as const,
              image_url: { url: `data:${image.mime || "image/jpeg"};base64,${image.bytes.toString("base64")}` },
            })),
            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${preview.toString("base64")}` } },
          ] }],
          max_tokens: config.maxTokens ?? 12000,
          stream: true,
        }),
      });
      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(safeMessage(`教师模型接口返回 HTTP ${response.status}：${errorText.slice(0, 300)}`, apiKey));
      }
      const contentType = response.headers.get("content-type")?.toLowerCase() || "";
      let content: unknown;
      let finishReason = "";
      if (contentType.includes("text/event-stream")) {
        const streamText = await response.text();
        let combined = "";
        for (const line of streamText.split(/\r?\n/)) {
          const data = line.trim().replace(/^data:\s*/, "");
          if (!data || data === "[DONE]") continue;
          try {
            const event = JSON.parse(data) as { choices?: Array<{ delta?: { content?: unknown }; message?: { content?: unknown }; finish_reason?: unknown }> };
            const piece = event.choices?.[0]?.delta?.content ?? event.choices?.[0]?.message?.content;
            if (typeof piece === "string") combined += piece;
            if (typeof event.choices?.[0]?.finish_reason === "string") finishReason = event.choices[0].finish_reason;
          } catch { /* 忽略流中非 JSON 的心跳或注释行。 */ }
        }
        content = combined;
      } else {
        const text = await response.text();
        try {
          const parsed = JSON.parse(text) as { choices?: Array<{ message?: { content?: unknown }; finish_reason?: unknown }> };
          content = parsed.choices?.[0]?.message?.content;
          if (typeof parsed.choices?.[0]?.finish_reason === "string") finishReason = parsed.choices[0].finish_reason;
        } catch { throw new Error("教师模型返回的响应不是有效 JSON"); }
      }
      if (finishReason === "length") throw new Error("教师模型输出达到长度上限被截断");
      if (typeof content !== "string" || !content.trim()) throw new Error("教师模型未返回 HTML 内容");
      let html = extractHtmlDocument(content);
      const expectsHtmlClose = /<html(?:\s|>)/i.test(html);
      const expectsSvgClose = !expectsHtmlClose && /<svg(?:\s|>)/i.test(html);
      if (expectsHtmlClose && !/<\/html\s*>/i.test(html)) throw new Error("教师模型返回的 HTML 不完整，缺少 </html>");
      if (expectsSvgClose && !/<\/svg\s*>/i.test(html)) throw new Error("教师模型返回的 SVG 不完整，缺少 </svg>");
      if (/^<svg[\s>]/i.test(html) || (!/<html(?:\s|>)/i.test(html) && /<svg[\s>]/i.test(html))) {
        html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden}svg{display:block;width:${width}px;height:${height}px}</style></head><body>${html}</body></html>`;
      } else if (!/<html(?:\s|>)/i.test(html)) {
        html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden}</style></head><body>${html}</body></html>`;
      }
      if (html.length > 180000) throw new Error("教师模型返回的 HTML 超出长度限制");
      // 替换画布脚本中的原画占位符，让教师页面直接在本机渲染待处理画面。
      if (html.includes("__INPUT_IMAGE__")) {
        html = html.split("__INPUT_IMAGE__").join(`data:image/png;base64,${input.toString("base64")}`);
      }
      const bytes = await renderHtmlToPng(html, width, height, { browserPath: config.browserPath, signal: controller.signal });
      const dimensions = pngDimensions(bytes);
      if (dimensions.width !== width || dimensions.height !== height) throw new Error("教师画面尺寸与目标画幅不符");
      return bytes;
    } finally {
      clearTimeout(timer);
      request.signal?.removeEventListener("abort", onAbort);
      await rm(directory, { recursive: true, force: true }).catch(() => undefined);
    }
  };
}

function safeMessage(message: string, secret: string) {
  return secret ? message.split(secret).join("[已隐藏]").replace(/\s+/g, " ").trim() : message;
}

export { defaultTeacherPrompt };
