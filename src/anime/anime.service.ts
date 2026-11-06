import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { createHash, randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";
import { animeSizes, validateAnimeManifest, validateStoryboard, type AnimeContext, type AnimeContextInput, type AnimeFrame, type AnimeProject, type CreateAnimeInput, type ModelCredentials, type Storyboard } from "./anime.types";
import { writeFrameArchive } from "./anime.archive";
import type { AnimeClip } from "./anime-edit.types";

const busyStatuses = ["planning", "generating", "exporting"];

// 解析 PNG 原始尺寸，拒绝其他格式冒充 PNG 或缺失结束块的文件。
function pngSize(bytes: Buffer) {
  if (bytes.length < 45 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" || bytes.subarray(12, 16).toString() !== "IHDR" || bytes.indexOf(Buffer.from("IEND")) < 0) {
    throw new Error("图片服务未返回有效的 PNG 原图");
  }
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
}

// 用参数数组启动 FFmpeg，捕获有限诊断输出并支持中止，避免 shell 拼接。
export async function runFfmpeg(args: string[], signal?: AbortSignal, cwd?: string) {
  return new Promise<{ stdout: string; stderr: string }>((resolveRun, reject) => {
    const child = spawn(process.env.ANIME_FFMPEG_PATH || "ffmpeg", args, { windowsHide: true, signal, cwd });
    let stdout = "";
    let stderr = "";
    // 仅保留近期诊断，避免长序列积累全部日志。
    child.stdout.on("data", (chunk) => { stdout = (stdout + chunk).slice(-256000); });
    child.stderr.on("data", (chunk) => { stderr = (stderr + chunk).slice(-16000); });
    child.once("error", (error: NodeJS.ErrnoException) => reject(error.code === "ENOENT" ? new Error("找不到 FFmpeg，请安装 FFmpeg 或设置 ANIME_FFMPEG_PATH") : error));
    child.once("close", (code) => code === 0 ? resolveRun({ stdout, stderr }) : reject(new Error(`FFmpeg 处理失败：${stderr.slice(-2000)}`)));
  });
}

@Injectable()
export class AnimeService {
  private readonly root: string;
  private readonly projects = new Map<string, AnimeProject>();
  private readonly runs = new Map<string, { controller: AbortController; promise: Promise<void> }>();
  private readonly archives = new Map<string, Promise<string>>();
  private readonly contextLocks = new Set<string>();
  private loading?: Promise<void>;

  // 输出根目录可由环境变量配置，测试可显式提供隔离目录。
  constructor(@Optional() root?: string) { this.root = resolve(root || process.env.ANIME_OUTPUT_DIR || join(process.cwd(), "output", "anime")); }

  // 首次访问才读取历史任务，服务启动不等待磁盘扫描。
  private async load() {
    if (!this.loading) this.loading = (async () => {
      await mkdir(this.root, { recursive: true });
      for (const entry of await readdir(this.root, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^[0-9a-f-]{36}$/.test(entry.name)) continue;
        try {
          const project = JSON.parse(await readFile(join(this.root, entry.name, "project.json"), "utf8")) as AnimeProject;
          if (project.id !== entry.name) continue;
          // 进程重启不自动恢复付费调用，交由使用者明确继续。
          if (busyStatuses.includes(project.status)) { project.status = "paused"; project.error = "服务已重启，已保留完成的内容，可继续任务"; }
          delete project.regeneratingFrame;
          this.projects.set(project.id, project);
        } catch { /* 单个损坏文件不阻塞其他任务。 */ }
      }
    })();
    await this.loading;
  }

  // 校验任务编号，所有文件访问始终限定在任务目录内。
  private directory(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new NotFoundException("任务不存在");
    return join(this.root, id);
  }

  // 原子保存业务状态，不保存 API Key 或模型请求体。
  private async save(project: AnimeProject) {
    project.updatedAt = new Date().toISOString();
    const file = join(this.directory(project.id), "project.json");
    await writeFile(`${file}.tmp`, JSON.stringify(project, null, 2));
    await rename(`${file}.tmp`, file);
  }

  // 返回快照，防止响应序列化过程中被后台任务修改。
  async get(id: string) {
    await this.load(); this.directory(id);
    const project = this.projects.get(id);
    if (!project) throw new NotFoundException("任务不存在");
    return structuredClone(project);
  }

  // 历史列表只返回摘要，避免重复传输数千帧提示词。
  async list() {
    await this.load();
    return [...this.projects.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(({ frames, consistency, ...project }) => project);
  }

  // 检查明确的模型地址和密钥，不猜测接口路径或备用服务。
  private credentials(input: ModelCredentials) {
    if (!input || !input.apiKey?.trim() || !input.model?.trim()) throw new BadRequestException("请填写模型名称和 API Key");
    let url: URL;
    try { url = new URL(input.baseUrl); } catch { throw new BadRequestException("请填写包含协议的模型 API 地址"); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new BadRequestException("模型 API 地址格式无效");
    return { apiKey: input.apiKey.trim(), model: input.model.trim(), baseUrl: input.baseUrl.trim().replace(/\/+$/, "") };
  }

  // 启动单个后台操作，统一收敛取消、错误与最终落盘；同任务禁止并发修改。
  private start(project: AnimeProject, operation: (signal: AbortSignal) => Promise<void>) {
    if (this.runs.has(project.id) || this.contextLocks.has(project.id)) throw new ConflictException("任务仍在处理中");
    const controller = new AbortController();
    const promise = Promise.resolve().then(() => operation(controller.signal)).catch((error: unknown) => {
      delete project.regeneratingFrame;
      project.status = controller.signal.aborted ? "paused" : "failed";
      project.error = controller.signal.aborted ? "已暂停，完成的图片已保留" : error instanceof Error ? error.message : "任务执行失败";
    }).finally(async () => {
      delete project.regeneratingFrame;
      try { await this.save(project); } finally { this.runs.delete(project.id); }
    });
    // 避免磁盘故障产生未处理的后台 Promise，调用端仍可读取最后的内存状态。
    void promise.catch(() => { project.status = "failed"; project.error = "任务状态写入失败，请检查输出目录权限和磁盘空间"; });
    this.runs.set(project.id, { controller, promise });
  }

  // 发出真实模型请求；超时和任务暂停均取消请求，失败不自动重试计费。
  private async request(config: ModelCredentials, endpoint: string, body: string | FormData, signal: AbortSignal) {
    const response = await fetch(`${config.baseUrl}/${endpoint}`, {
      method: "POST", headers: { Authorization: `Bearer ${config.apiKey}`, ...(typeof body === "string" ? { "Content-Type": "application/json" } : {}) },
      body, signal: AbortSignal.any([signal, AbortSignal.timeout(300000)]),
    });
    if (!response.ok) throw new Error(`模型接口 ${endpoint} 返回 HTTP ${response.status}，请检查模型配置、额度或服务状态`);
    return response.json();
  }

  // 严格校验连线字段，不读取外部传来的剧情、文件地址或任务状态。
  private validateContext(input: AnimeContextInput) {
    if (!input || typeof input.projectId !== "string" || typeof input.instruction !== "string" || input.instruction.length > 16000) throw new BadRequestException("请指定上文片段，改动要求不能超过 16000 字");
    this.directory(input.projectId);
  }

  // 锁定上文并读取末帧及文字快照；不允许自连、循环或引用未完成的片段。
  private async captureContext(id: string, input: AnimeContextInput) {
    this.validateContext(input);
    const source = this.projects.get(input.projectId);
    if (!source) throw new NotFoundException("上文片段不存在");
    const visited = new Set([id]);
    let ancestor: AnimeProject | undefined = source;
    while (ancestor) {
      if (visited.has(ancestor.id)) throw new BadRequestException("上下文不能连接自身或形成循环");
      visited.add(ancestor.id);
      ancestor = ancestor.context ? this.projects.get(ancestor.context.projectId) : undefined;
    }
    if (this.runs.has(source.id) || this.contextLocks.has(source.id)) throw new ConflictException("上文正在处理中，请完成或暂停后再关联");
    if (!source.completedFrames || source.completedFrames !== source.frameCount) throw new BadRequestException("请先完成上文片段的全部原画，再关联末帧上下文");
    const context: AnimeContext = { projectId: source.id, title: source.title, prompt: source.prompt, consistency: source.consistency, frameIndex: source.completedFrames, instruction: input.instruction.trim() };
    this.contextLocks.add(source.id);
    try {
      const image = await readFile(this.framePath(source.id, context.frameIndex));
      if (pngSize(image) !== source.size) throw new BadRequestException("上文末帧尺寸无效，请先检查原画");
      return { context, image };
    } finally { this.contextLocks.delete(source.id); }
  }

  // 将继承的角色设定和本段独立改动明确写进模型提示词，改动要求优先于未变的设定。
  private contextPrompt(project: AnimeProject) {
    const context = project.context;
    return context ? `\n上文片段：${context.title}\n上文剧情：${context.prompt}\n继承设定：${context.consistency}\n本段改动要求：${context.instruction}\n承接上文末帧。明确要求修改的内容优先，其余角色、服装和场景细节保持一致。` : "";
  }

  // 创建分镜任务：显式限定业务参数，分镜模型必须返回完整连续帧。
  async create(input: CreateAnimeInput) {
    await this.load();
    if (!input.prompt?.trim() || input.prompt.length > 16000 || !Number.isInteger(input.frameCount) || input.frameCount < 1 || input.frameCount > 3600
      || !Number.isInteger(input.fps) || input.fps < 1 || input.fps > 240 || !animeSizes.includes(input.size)) throw new BadRequestException("请填写画面描述，帧数须为 1–3600，帧率须为 1–240，画幅须为支持的尺寸");
    const config = this.credentials(input.planner);
    const now = new Date().toISOString();
    const project: AnimeProject = { id: randomUUID(), title: "新的动漫片段", prompt: input.prompt.trim(), style: input.style.trim(), frameCount: input.frameCount, fps: input.fps, size: input.size,
      status: "planning", completedFrames: 0, createdAt: now, updatedAt: now, frames: [], consistency: "", error: "", videoReady: false };
    const snapshot = input.context ? await this.captureContext(project.id, input.context) : undefined;
    if (snapshot) project.context = snapshot.context;
    await mkdir(join(this.directory(project.id), "frames"), { recursive: true });
    if (snapshot) await writeFile(join(this.directory(project.id), "context.png"), snapshot.image);
    await this.save(project);
    this.projects.set(project.id, project);
    this.start(project, async (signal) => {
      const result = await this.request(config, "chat/completions", JSON.stringify({ model: config.model, response_format: { type: "json_object" }, messages: [
        { role: "system", content: "你是逐帧动漫分镜师。只返回 JSON，结构严格为 {title:string,consistency:string,frames:[{index:number,prompt:string}]}。consistency 详细固定角色外观、服装、背景、机位、光线和画风。每个 prompt 重复必要不变量，只推进该时间点动作；默认彩色和固定机位，除用户或改动要求明确指定外，不增加剧情、人物、音轨、循环或镜头。不用一张大图代替多帧。index 从 1 连续编号，必须恰好返回要求的帧数。" },
        { role: "user", content: `画面：${project.prompt}\n画风：${project.style}${this.contextPrompt(project)}\n完整列出 ${project.frameCount} 张连续图片，帧率 ${project.fps} fps，时长 ${project.frameCount / project.fps} 秒，尺寸 ${project.size}。` },
      ] }), signal);
      signal.throwIfAborted();
      Object.assign(project, validateStoryboard(JSON.parse(result.choices?.[0]?.message?.content || "null"), project.frameCount));
      project.status = "ready";
    });
    return this.get(project.id);
  }

  // 从完整公开清单创建待生成任务，导入过程不调用模型，也不继承任何原图与密钥。
  async importStoryboard(input: unknown) {
    await this.load();
    let manifest;
    try { manifest = validateAnimeManifest(input); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "分镜清单无效"); }
    const now = new Date().toISOString();
    const project: AnimeProject = { ...manifest, id: randomUUID(), status: "ready", completedFrames: 0, createdAt: now, updatedAt: now, error: "", videoReady: false };
    await mkdir(join(this.directory(project.id), "frames"), { recursive: true });
    await this.save(project);
    this.projects.set(project.id, project);
    return this.get(project.id);
  }

  // 复制分镜与冻结的上下文快照作为新版本，不复制原画、密钥和旧的任务状态。
  async duplicate(id: string) {
    const project = await this.get(id);
    if (this.runs.has(id) || this.contextLocks.has(id)) throw new ConflictException("任务仍在处理中");
    this.contextLocks.add(id);
    try {
      const now = new Date().toISOString();
      const copy: AnimeProject = { ...validateAnimeManifest(project), id: randomUUID(), title: `${project.title} · 副本`, status: "ready", completedFrames: 0, createdAt: now, updatedAt: now, error: "", videoReady: false };
      await mkdir(join(this.directory(copy.id), "frames"), { recursive: true });
      if (project.context) { copy.context = structuredClone(project.context); await writeFile(join(this.directory(copy.id), "context.png"), await readFile(join(this.directory(id), "context.png"))); }
      await this.save(copy); this.projects.set(copy.id, copy);
      return this.get(copy.id);
    } finally { this.contextLocks.delete(id); }
  }

  // 关联上文或仅更新当前片段的改动要求；保存不会自动生成或重做任何图片。
  async updateContext(id: string, input: AnimeContextInput) {
    await this.get(id); this.validateContext(input);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id) || this.archives.has(id)) throw new ConflictException("任务正在处理或归档，请稍后保存上下文");
    const reconnect = project.context?.projectId !== input.projectId;
    if (reconnect && project.completedFrames) throw new ConflictException("已有原画后不能更换上文，请复制新版本再关联");
    this.contextLocks.add(id);
    const file = join(this.directory(id), "context.png");
    let original: Buffer | undefined;
    let replaced = false;
    try {
      const snapshot = reconnect ? await this.captureContext(id, input) : undefined;
      const context = snapshot ? snapshot.context : { ...project.context!, instruction: input.instruction.trim() };
      if (snapshot) {
        if (project.context) original = await readFile(file);
        await writeFile(`${file}.tmp`, snapshot.image); await rename(`${file}.tmp`, file); replaced = true;
      }
      const updated = { ...project, context };
      await this.save(updated); project.context = context; project.updatedAt = updated.updatedAt;
      return this.get(id);
    } catch (error) {
      // 状态保存失败时恢复原参考图，防止之后生图拿到与旧连线不一致的图片。
      if (replaced) {
        if (original) { await writeFile(`${file}.tmp`, original); await rename(`${file}.tmp`, file); }
        else await rm(file, { force: true });
      }
      throw error;
    } finally { try { await rm(`${file}.tmp`, { force: true }); } finally { this.contextLocks.delete(id); } }
  }

  // 无原画的草稿可断开上文；先保存业务状态，再清理不再使用的参考快照。
  async clearContext(id: string) {
    await this.get(id);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id) || project.completedFrames) throw new ConflictException("请在生成原画前解除上下文，已有片段可复制新版本修改");
    this.contextLocks.add(id);
    try {
      const updated = { ...project }; delete updated.context;
      await this.save(updated); delete project.context; project.updatedAt = updated.updatedAt;
      await rm(join(this.directory(id), "context.png"), { force: true });
      return this.get(id);
    } finally { this.contextLocks.delete(id); }
  }

  // 仅返回当前任务实际保存的上下文末帧，不接受外部文件路径。
  async contextFile(id: string) {
    if (!(await this.get(id)).context) throw new NotFoundException("当前片段没有上下文参考图");
    return join(this.directory(id), "context.png");
  }

  // 生成前允许修改完整分镜，已有图片后锁定分镜以保持参考帧一致。
  async updateStoryboard(id: string, input: Storyboard) {
    await this.get(id);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id) || project.completedFrames) throw new ConflictException("请在开始生成图片前编辑分镜");
    const storyboard = validateStoryboard(input, project.frameCount);
    // 分镜与上下文写入共用任务锁，避免同时覆盖同一 project.json.tmp。
    this.contextLocks.add(id);
    try {
      const updated: AnimeProject = { ...project, ...storyboard, status: "ready", error: "" };
      await this.save(updated);
      Object.assign(project, storyboard, { status: "ready", error: "", updatedAt: updated.updatedAt });
      return this.get(id);
    } finally { this.contextLocks.delete(id); }
  }

  // 按明确参考图列表请求一张 PNG，首次生成和单帧重绘共用同一协议与尺寸校验。
  private async renderFrame(project: AnimeProject, frame: AnimeFrame, config: ModelCredentials, signal: AbortSignal, references: number[]) {
    const prompt = `只生成一张完整动漫画面，禁止分格、文字和拼贴。${project.consistency}\n画风：${project.style}。${frame.prompt}${this.contextPrompt(project)}\n这是 ${project.frameCount} 帧中的第 ${frame.index} 帧，时间 ${(frame.index - 1) / project.fps} 秒。保持彩色、尺寸 ${project.size}。context.png 是上文末帧，其余参考图是本段首帧、相邻帧或当前原图，遵循本段改动要求并保持未修改的设定一致。`;
    let body: string | FormData;
    const hasReferences = references.length > 0 || Boolean(project.context);
    if (!hasReferences) {
      body = JSON.stringify({ model: config.model, prompt, size: project.size, quality: "medium", output_format: "png", n: 1 });
    } else {
      const form = new FormData();
      form.set("model", config.model); form.set("prompt", prompt); form.set("size", project.size); form.set("quality", "medium"); form.set("output_format", "png"); form.set("n", "1");
      if (project.context) form.append("image[]", new Blob([new Uint8Array(await readFile(join(this.directory(project.id), "context.png")))], { type: "image/png" }), "context.png");
      for (const index of references) {
        const bytes = await readFile(this.framePath(project.id, index));
        form.append("image[]", new Blob([new Uint8Array(bytes)], { type: "image/png" }), `frame-${String(index).padStart(4, "0")}.png`);
      }
      body = form;
    }
    const result = await this.request(config, hasReferences ? "images/edits" : "images/generations", body, signal);
    signal.throwIfAborted();
    if (typeof result.data?.[0]?.b64_json !== "string") throw new Error("图片接口必须返回 data[0].b64_json，当前服务未提供 PNG Base64 原图");
    const bytes = Buffer.from(result.data[0].b64_json, "base64");
    if (pngSize(bytes) !== project.size) throw new Error(`第 ${frame.index} 帧尺寸与 ${project.size} 不符，请检查图片模型的尺寸支持`);
    return bytes;
  }

  // 每个目标帧独立请求，首帧决定视觉基准，后续帧以首帧和上一帧为参考。
  async generate(id: string, input: ModelCredentials) {
    await this.get(id);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id)) throw new ConflictException("任务仍在处理中");
    validateStoryboard(project, project.frameCount);
    const config = this.credentials(input);
    if (project.completedFrames && (project.imageModel !== config.model || project.imageBaseUrl !== config.baseUrl)) throw new BadRequestException("继续补帧时请使用原图片模型及接口地址");
    project.imageModel = config.model; project.imageBaseUrl = config.baseUrl;
    project.status = "generating"; project.error = "";
    this.start(project, async (signal) => {
      await this.save(project);
      const hashes = new Set<string>();
      for (let index = 1; index <= project.completedFrames; index++) hashes.add(createHash("sha256").update(await readFile(this.framePath(id, index))).digest("hex"));
      for (const frame of project.frames.slice(project.completedFrames)) {
        signal.throwIfAborted();
        const bytes = await this.renderFrame(project, frame, config, signal, frame.index === 1 ? [] : frame.index === 2 ? [1] : [1, frame.index - 1]);
        const hash = createHash("sha256").update(bytes).digest("hex");
        if (hashes.has(hash)) throw new Error(`第 ${frame.index} 帧与已有图片完全相同，已停止以避免用重复图片补帧`);
        await writeFile(this.framePath(id, frame.index), bytes);
        hashes.add(hash); project.completedFrames = frame.index;
        await this.save(project);
      }
      signal.throwIfAborted(); project.status = "complete";
    });
    return this.get(id);
  }

  // 只重绘指定的已完成帧；新图校验成功后原子替换，失败或取消保留旧图和提示词。
  async regenerate(id: string, index: number, input: ModelCredentials & { prompt: string }) {
    await this.get(id);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id)) throw new ConflictException("任务仍在处理中");
    // 原图包的清单和图片必须来自同一版本，归档过程中不允许替换源图。
    if (this.archives.has(id)) throw new ConflictException("原图正在归档，请下载完成后再重绘");
    if (!Number.isInteger(index) || index < 1 || index > project.completedFrames) throw new BadRequestException("请选择已经生成的原画重绘");
    if (typeof input.prompt !== "string" || !input.prompt.trim() || input.prompt.length > 16000) throw new BadRequestException("请填写不超过 16000 字的当前帧提示词");
    const config = this.credentials(input);
    if (project.imageModel !== config.model || project.imageBaseUrl !== config.baseUrl) throw new BadRequestException("重绘时请使用原图片模型及接口地址");
    const frame = project.frames[index - 1];
    const prompt = input.prompt.trim();
    project.status = "generating"; project.error = ""; project.regeneratingFrame = index;
    this.start(project, async (signal) => {
      const file = this.framePath(id, index);
      const temporary = `${file}.tmp`;
      try {
        await this.save(project);
        const references = [...new Set([1, Math.max(1, index - 1), index])];
        const bytes = await this.renderFrame(project, { ...frame, prompt }, config, signal, references);
        const hash = createHash("sha256").update(bytes).digest("hex");
        let original: Buffer | undefined;
        for (let current = 1; current <= project.completedFrames; current++) {
          signal.throwIfAborted();
          const existing = await readFile(this.framePath(id, current));
          if (current === index) original = existing;
          if (createHash("sha256").update(existing).digest("hex") === hash) throw new Error("重绘结果与已有原画完全相同，请修改提示词后重新尝试");
        }
        await writeFile(temporary, bytes);
        signal.throwIfAborted();
        await rename(temporary, file);
        // 文件替换本身不可中止，若暂停恰好发生在替换期间，先原子恢复旧图再结束任务。
        if (signal.aborted) { await writeFile(temporary, original!); await rename(temporary, file); signal.throwIfAborted(); }
        frame.prompt = prompt; frame.revision = (frame.revision || 0) + 1;
        project.videoReady = false; delete project.video;
        // 与终态一起清除重绘标记，轮询在磁盘清理期间也不会停留在“正在重绘”。
        delete project.regeneratingFrame;
        project.status = project.completedFrames === project.frameCount ? "complete" : "paused";
      } finally { await rm(temporary, { force: true }); }
    });
    return this.get(id);
  }

  // 暂停当前请求并等待状态保存，返回后不会再发下一帧请求。
  async pause(id: string) {
    await this.get(id);
    const run = this.runs.get(id);
    if (run) { run.controller.abort(); await run.promise; }
    return this.get(id);
  }

  // 供集成测试等待后台操作；不依靠固定延时推断任务完成。
  async waitForIdle(id: string) { await this.runs.get(id)?.promise; }

  // 将连续编号映射到唯一原图路径，避免直接接受用户提供的文件路径。
  private framePath(id: string, index: number) { return join(this.directory(id), "frames", `frame-${String(index).padStart(4, "0")}.png`); }

  // 只返回已成功生成的原图。
  async frameFile(id: string, index: number) {
    const project = await this.get(id);
    if (!Number.isInteger(index) || index < 1 || index > project.completedFrames) throw new NotFoundException("该帧尚未生成");
    return this.framePath(id, index);
  }

  // 导出公开分镜清单，帧路径始终相对于清单所在目录。
  async manifest(id: string) {
    const project = await this.get(id);
    return { prompt: project.prompt, style: project.style, title: project.title, frameCount: project.frameCount, fps: project.fps, colorMode: "color", size: project.size, consistency: project.consistency, context: project.context,
      frames: project.frames.map((frame) => ({ ...frame, file: `frames/frame-${String(frame.index).padStart(4, "0")}.png` })) };
  }

  // 合成前逐张检查完整性，按实际设定帧率编码，不自动补帧或降到 30 fps。
  async exportVideo(id: string, fps: number) {
    await this.get(id);
    const project = this.projects.get(id)!;
    if (this.runs.has(id) || this.contextLocks.has(id)) throw new ConflictException("任务仍在处理中");
    if (project.completedFrames !== project.frameCount) throw new BadRequestException("全部独立图片生成完成后才能导出 MP4");
    if (!Number.isInteger(fps) || fps < 1 || fps > 240) throw new BadRequestException("帧率须为 1–240 的整数");
    project.status = "exporting"; project.error = "";
    this.start(project, async (signal) => {
      const temporary = join(this.directory(id), "film.part.mp4");
      try {
        const hashes = new Set<string>();
        for (let index = 1; index <= project.frameCount; index++) {
          const bytes = await readFile(this.framePath(id, index));
          if (pngSize(bytes) !== project.size) throw new Error(`第 ${index} 帧尺寸不一致`);
          const hash = createHash("sha256").update(bytes).digest("hex");
          if (hashes.has(hash)) throw new Error("检测到重复图片，无法导出");
          hashes.add(hash);
        }
        await runFfmpeg(["-y", "-v", "error", "-framerate", String(fps), "-start_number", "1", "-i", join(this.directory(id), "frames", "frame-%04d.png"), "-frames:v", String(project.frameCount), "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-fps_mode", "passthrough", "-movflags", "+faststart", temporary], signal);
        const decoded = await runFfmpeg(["-v", "info", "-i", temporary, "-map", "0:v:0", "-f", "null", "-", "-progress", "pipe:1", "-nostats"], signal);
        const frames = Number([...decoded.stdout.matchAll(/^frame=(\d+)/gm)].pop()?.[1]);
        const duration = Number([...decoded.stdout.matchAll(/^out_time_us=(\d+)/gm)].pop()?.[1]) / 1000000;
        const actualFps = Number(decoded.stderr.match(/Video:.*?,\s*([\d.]+) fps/)?.[1]);
        if (frames !== project.frameCount || actualFps !== fps || !Number.isFinite(duration) || Math.abs(duration - project.frameCount / fps) > Math.max(0.002, 1 / fps)) throw new Error("视频实际解码帧数、帧率或时长校验失败");
        signal.throwIfAborted();
        await rename(temporary, join(this.directory(id), "film.mp4"));
        project.fps = fps; project.video = { frameCount: frames, fps: actualFps, duration }; project.videoReady = true; project.status = "complete";
      } finally { await rm(temporary, { force: true }); }
    });
    return this.get(id);
  }

  // 只交付已通过真实解码校验的视频。
  async videoFile(id: string) {
    const project = await this.get(id);
    if (!project.videoReady) throw new NotFoundException("视频尚未导出");
    return join(this.directory(id), "film.mp4");
  }

  // 锁定所有源片段后复制本次剪辑实际使用的原画，快照完成即释放，不长期阻塞重绘。
  async snapshotForEditing(clips: AnimeClip[], destination: string, signal: AbortSignal) {
    const ids = [...new Set(clips.flatMap((clip) => clip.projectId ? [clip.projectId] : []))];
    const locked: string[] = [];
    try {
      for (const id of ids) {
        await this.get(id); signal.throwIfAborted();
        const project = this.projects.get(id)!;
        if (this.runs.has(id) || this.contextLocks.has(id) || project.completedFrames !== project.frameCount) throw new ConflictException("素材正在处理或原画尚未完成，请稍后导出");
        this.contextLocks.add(id); locked.push(id);
      }
      for (const id of ids) {
        await mkdir(join(destination, id));
        const indexes = new Set<number>();
        for (const clip of clips.filter((item) => item.projectId === id)) for (let index = clip.startFrame; index <= clip.endFrame; index++) indexes.add(index);
        for (const index of indexes) { signal.throwIfAborted(); await copyFile(this.framePath(id, index), join(destination, id, `frame-${String(index).padStart(4, "0")}.png`)); }
      }
    } finally { for (const id of locked) this.contextLocks.delete(id); }
  }

  // 归档当前完成的全部 PNG 与清单，同一任务的原图包顺序生成。
  async archive(id: string) {
    const project = await this.get(id);
    if (!project.completedFrames) throw new BadRequestException("暂无原图可下载");
    if (this.contextLocks.has(id)) throw new ConflictException("上下文正在保存，请稍后下载原图包");
    // 检查实时状态，避免等待 get 时取得的旧快照漏掉刚开始的重绘。
    if (this.projects.get(id)?.regeneratingFrame) throw new ConflictException("原画正在重绘，请完成或暂停后再下载原图包");
    if (this.archives.has(id)) return this.archives.get(id)!;
    const task = (async () => {
      const manifest = join(this.directory(id), "storyboard.json");
      await writeFile(manifest, JSON.stringify(await this.manifest(id), null, 2));
      const output = join(this.directory(id), "originals.zip");
      await writeFrameArchive(`${output}.tmp`, [{ name: "storyboard.json", path: manifest }, ...(project.context ? [{ name: "context.png", path: join(this.directory(id), "context.png") }] : []), ...Array.from({ length: project.completedFrames }, (_, index) => ({ name: `frames/frame-${String(index + 1).padStart(4, "0")}.png`, path: this.framePath(id, index + 1) }))]);
      await rename(`${output}.tmp`, output);
      return output;
    })();
    this.archives.set(id, task);
    try { return await task; } finally { this.archives.delete(id); }
  }

  // 显式探测编码能力，让配置缺失在导出前可见。
  async capabilities() {
    try { await runFfmpeg(["-version"]); return { ffmpeg: true, maxFps: 240 }; }
    catch (error) { return { ffmpeg: false, maxFps: 240, error: error instanceof Error ? error.message : "FFmpeg 不可用" }; }
  }
}
