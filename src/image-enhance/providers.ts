import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertPng, runTool } from "./process";
import type { ExternalCommandOptions, TeacherEnhancer } from "./types";

function fillArgs(args: string[], values: Record<string, string>) {
  return args.map(arg => arg.replace(/\{(input|output|width|height|scale|preset)\}/g, (_, key: string) => values[key] ?? ""));
}

// 外部命令行增强器：输入输出通过临时目录传递，失败时保留清晰错误并清理临时文件。
export async function runExternalEnhancer(
  input: Buffer, options: ExternalCommandOptions,
  context: { width: number; height: number; scale: number; preset: string; signal?: AbortSignal },
): Promise<Buffer> {
  if (!options.command || !options.command.trim()) throw new Error("请配置外部增强命令");
  const directory = await mkdtemp(join(tmpdir(), "image-enhance-command-"));
  const inputFile = join(directory, "input.png");
  const outputFile = join(directory, "output.png");
  try {
    await writeFile(inputFile, input);
    const args = fillArgs(options.args?.length ? options.args : ["{input}", "{output}"], {
      input: inputFile, output: outputFile,
      width: String(context.width), height: String(context.height), scale: String(context.scale), preset: context.preset,
    });
    await runTool(options.command, args, { cwd: directory, env: options.env, timeoutMs: options.timeoutMs ?? 300000, signal: context.signal });
    const output = await readFile(outputFile).catch(() => { throw new Error("外部增强命令未生成输出文件"); });
    assertPng(output, "外部增强命令");
    return output;
  } finally {
    await rm(directory, { recursive: true, force: true }).catch(() => undefined);
  }
}

export type OpenAiImageEditorConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  imageApi?: "images" | "openrouter" | "responses";
  size?: string;
  quality?: "low" | "medium" | "high";
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

// 通用 OpenAI 兼容图片编辑适配器，可直接作为教师模型接入其他项目。
export function createOpenAiImageEditor(config: OpenAiImageEditorConfig): TeacherEnhancer {
  const baseUrl = config.baseUrl.trim().replace(/\/+$/, "");
  const apiKey = config.apiKey.trim();
  const model = config.model.trim();
  const imageApi = config.imageApi ?? "images";
  const quality = config.quality ?? "high";
  const fetchImpl = config.fetchImpl ?? fetch;
  if (!baseUrl || !model) throw new Error("请填写教师模型的 API 地址和模型名");
  const headers = { Authorization: `Bearer ${apiKey}` };
  return async (input, request) => {
    request.signal?.throwIfAborted();
    const size = request.size ?? config.size ?? "1024x1024";
    const started = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(Object.assign(new Error("教师模型请求超时"), { name: "TimeoutError" })), config.timeoutMs ?? 300000);
    const onAbort = () => controller.abort(request.signal?.reason);
    request.signal?.addEventListener("abort", onAbort, { once: true });
    let encoded: unknown;
    try {
      if (imageApi === "responses") {
        const response = await fetchImpl(`${baseUrl}/responses`, {
          method: "POST", headers: { ...headers, "Content-Type": "application/json" }, signal: controller.signal,
          body: JSON.stringify({
            model, stream: false, store: false, max_tool_calls: 1,
            input: [{ role: "user", content: [
              { type: "input_text", text: request.prompt },
              { type: "input_image", image_url: `data:image/png;base64,${input.toString("base64")}`, detail: "high" },
            ] }],
            tools: [{ type: "image_generation", action: "edit", size, quality, output_format: "png" }],
            tool_choice: { type: "image_generation" },
          }),
        });
        const text = await response.text();
        if (!response.ok) throw new Error(sanitize(`教师模型接口返回 HTTP ${response.status}：${text.slice(0, 300)}`, apiKey));
        const result = JSON.parse(text) as { output?: Array<{ type?: string; status?: string; result?: unknown }> };
        encoded = Array.isArray(result.output) ? result.output.find(item => item?.type === "image_generation_call" && item.status === "completed")?.result : undefined;
      } else if (imageApi === "openrouter") {
        const response = await fetchImpl(`${baseUrl}/images`, {
          method: "POST", headers: { ...headers, "Content-Type": "application/json" }, signal: controller.signal,
          body: JSON.stringify({
            model, prompt: request.prompt, size, quality, output_format: "png", n: 1,
            input_references: [{ type: "image_url", image_url: { url: `data:image/png;base64,${input.toString("base64")}` } }],
          }),
        });
        const text = await response.text();
        if (!response.ok) throw new Error(sanitize(`教师模型接口返回 HTTP ${response.status}：${text.slice(0, 300)}`, apiKey));
        const result = JSON.parse(text) as { data?: Array<{ b64_json?: unknown }> };
        encoded = Array.isArray(result.data) ? result.data[0]?.b64_json : undefined;
      } else {
        const form = new FormData();
        form.set("model", model); form.set("prompt", request.prompt); form.set("size", size); form.set("quality", quality); form.set("output_format", "png"); form.set("n", "1");
        form.append("image[]", new Blob([new Uint8Array(input)], { type: "image/png" }), request.name || "frame.png");
        const response = await fetchImpl(`${baseUrl}/images/edits`, { method: "POST", headers, body: form, signal: controller.signal });
        const text = await response.text();
        if (!response.ok) throw new Error(sanitize(`教师模型接口返回 HTTP ${response.status}：${text.slice(0, 300)}`, apiKey));
        const result = JSON.parse(text) as { data?: Array<{ b64_json?: unknown }> };
        encoded = Array.isArray(result.data) ? result.data[0]?.b64_json : undefined;
      }
    } finally {
      clearTimeout(timeout);
      request.signal?.removeEventListener("abort", onAbort);
    }
    void started;
    if (typeof encoded !== "string" || !encoded) throw new Error("教师模型未返回 PNG 图片（需要 data[0].b64_json 或 image_generation_call.result）");
    const bytes = Buffer.from(encoded, "base64");
    assertPng(bytes, "教师模型");
    return bytes;
  };
}

function sanitize(message: string, secret: string) {
  return secret ? message.split(secret).join("[已隐藏]").replace(/\s+/g, " ").trim() : message;
}
