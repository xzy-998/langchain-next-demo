import { strict as assert } from "node:assert";
import { mock, test } from "node:test";
import * as fileSystem from "node:fs/promises";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { AnimeEditService } from "./anime-edit.service";
import { AnimeMediaService } from "./anime-media.service";
import { validateStoryboard } from "./anime.types";
import * as ts from "typescript";
import { PassThrough } from "node:stream";
import { createAnimeUploadStorage } from "./anime-upload.storage";

// 测试辅助命令与服务端共用同一回退链：环境变量、项目内 ffmpeg-static，最后系统 PATH。
function ffmpegBinary() { return process.env.ANIME_FFMPEG_PATH || (require("ffmpeg-static") as string | null) || "ffmpeg"; }

// 构造少量分镜，验证模型返回的序号和完整性。
const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `小猫向右行走，第 ${index + 1} 个连续姿态` }));

// 用真实 WebGL 截图验证 Three.js 原画，并检查可重试、重绘及导出的生成方式。
test("Three.js 原画可渲染、补帧、重绘及导出", { skip: !process.env.ANIME_BROWSER_PATH }, async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-three-"));
  const service = new AnimeService(root);
  const planner = { apiKey: "test-key", baseUrl: "https://model.example/v1", model: "three-test" };
  let color = "0xff0000";
  let failSecondFrame = true;
  const prompts: string[] = [];
  context.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, options?: RequestInit) => {
    const body = JSON.parse(String(options?.body));
    prompts.push(JSON.stringify(body.messages));
    const invalidScene = failSecondFrame && body.messages[1].content.includes("当前帧：2/2");
    const html = `<!doctype html><html><head></head><body><script id="anime-three-scene">
      function createScene(THREE) {
        let isolated = false;
        try { void parent.document; } catch { isolated = true; }
        if (!isolated) throw new Error("缺少沙箱");
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 20);
        camera.position.z = 4;
        scene.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ color: ${color} })));
        return { scene, camera };
      }
    </script><script>throw new Error("与场景无关的脚本")</script></body></html>`;
    return Response.json({ choices: [{ message: { content: JSON.stringify({ html: invalidScene ? "<html><head></head><body></body></html>" : html }) } }] });
  });
  try {
    const created = await service.create({ prompt: "一个方块旋转", style: "", frameCount: 2, fps: 8, size: "1024x1024", planner, directHtml: true, frameRenderer: "three" });
    await service.waitForIdle(created.id);
    assert.match((await service.get(created.id)).error, /Three\.js/);
    assert.equal((await service.get(created.id)).completedFrames, 1);
    failSecondFrame = false;
    await service.generate(created.id, planner);
    await service.waitForIdle(created.id);
    assert.equal((await service.get(created.id)).error, "");
    assert.equal((await service.get(created.id)).videoReady, true);
    assert.match(prompts[0], /Three\.js/);
    assert.match(prompts[2], /第 1 帧.*anime-three-source/);
    const file = await service.frameFile(created.id, 1);
    const binary = process.env.ANIME_FFMPEG_PATH || require("ffmpeg-static");
    // 裁取画面中心像素，确认截图来自实体几何体。
    const pixel = async () => (await promisify(execFile)(binary, ["-v", "error", "-i", file, "-vf", "format=rgb24,crop=1:1:512:512", "-f", "rawvideo", "-threads", "1", "pipe:1"], { encoding: "buffer", windowsHide: true })).stdout;
    assert.deepEqual(await pixel(), Buffer.from([255, 0, 0]));
    const manifest = await service.manifest(created.id);
    assert.equal(manifest.frameRenderer, "three");
    assert.equal((await service.duplicate(created.id)).frameRenderer, "three");
    const imported = await service.importStoryboard(manifest);
    assert.equal(imported.frameRenderer, "three");
    const draft = await service.importStoryboard({ ...manifest, directHtml: undefined, frameRenderer: undefined, consistency: "固定机位", frames: makeFrames(2) });
    await service.updateStoryboard(draft.id, { ...draft, frameRenderer: "three" });
    assert.equal((await service.duplicate(draft.id)).frameRenderer, "three");
    color = "0x00ff00";
    await service.regenerate(created.id, 1, { ...planner, prompt: "改成绿色" });
    await service.waitForIdle(created.id);
    assert.equal((await service.get(created.id)).error, "");
    assert.deepEqual(await pixel(), Buffer.from([0, 255, 0]));
    const archive = await readFile(await service.archive(created.id));
    assert.ok(archive.includes(Buffer.from("frames/three-runtime.js")));
    assert.ok(archive.includes(Buffer.from("frames/frame-0001.html")));
    assert.doesNotMatch(await readFile(file.replace(/\.png$/, ".html"), "utf8"), /与场景无关的脚本/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 智谱原画从流式终态取得 HTML，停滞时只中断当前帧，已渲染图片可补帧和重绘。
test("文字模型逐帧生成独立 HTML 原画并支持补帧和重绘", { skip: !process.env.ANIME_BROWSER_PATH }, async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-html-sequence-"));
  const previousDelay = process.env.ANIME_RETRY_DELAY_MS;
  process.env.ANIME_RETRY_DELAY_MS = "5";
  let service = new AnimeService(root);
  const credential = { baseUrl: "https://open.bigmodel.cn/api/v1", apiKey: "html-test-key", model: "glm-5.3" };
  const generation = { ...credential, frameRenderer: "html" as const };
  const calls: { frame: number; input: string }[] = [];
  let failSecondFrame = true;
  let externalRequests = 0;
  const assetServer = createServer((_request, response) => { externalRequests++; response.end(); });
  await new Promise<void>(resolve => assetServer.listen(0, "127.0.0.1", resolve));
  const assetPort = (assetServer.address() as { port: number }).port;
  // 只缩短模型等待时间，浏览器和编码器仍用真实时钟。
  const setRealTimeout = globalThis.setTimeout;
  context.mock.method(globalThis, "setTimeout", (callback: (...args: unknown[]) => void, delay?: number, ...args: unknown[]) =>
    setRealTimeout(callback, delay === 300000 ? 400 : delay, ...args));
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, options?: RequestInit) => {
    assert.equal(String(address), "https://open.bigmodel.cn/api/v1/responses");
    const body = JSON.parse(String(options?.body));
    assert.equal(body.model, credential.model);
    assert.equal(body.tools, undefined);
    const input = String(body.input);
    if (input === '返回 {"ok":true}。') {
      assert.equal(body.stream, undefined);
      return Response.json({ output: [{ type: "message", content: [{ type: "output_text", text: '{"ok":true}' }] }] });
    }
    assert.equal(body.stream, true);
    assert.deepEqual(body.reasoning, { effort: "low" });
    const frame = Number(/当前帧：(\d+)/.exec(input)?.[1]);
    assert.ok(frame);
    calls.push({ frame, input });
    const changing = /^(本帧要求|本次调整)：.*改为绿色/m.test(input);
    const value = { html: `<!doctype html><html><head><style>body { margin: 0; background: ${changing ? "#00ff00" : frame === 1 ? "#ff0000" : "#0000ff"}; }</style></head><body><img hidden src="http://127.0.0.1:${assetPort}/asset"><script>document.body.style.background="#000000"</script></body></html>` };
    const encode = new TextEncoder();
    const signal = options?.signal;
    const timers: ReturnType<typeof setTimeout>[] = [];
    // 请求结束时取消测试服务尚未发送的分片。
    const cancelChunks = () => timers.forEach(timer => clearTimeout(timer));
    return new Response(new ReadableStream<Uint8Array>({
      // 首帧持续输出并跨过总超时，第二帧首次请求只有心跳。
      start(controller) {
        signal?.addEventListener("abort", () => { cancelChunks(); controller.error(signal.reason); }, { once: true });
        controller.enqueue(encode.encode(": keep-alive\r\n\r\n"));
        if (frame === 2 && failSecondFrame) return;
        const response = { status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(value) }] }] };
        const finished = encode.encode(`event: response.completed\r\ndata: ${JSON.stringify({ type: "response.completed", response })}\r\n\r\n`);
        // 完成事件被拆成两段，且连接不会主动关闭。
        const finish = () => {
          controller.enqueue(finished.subarray(0, finished.length - 3));
          controller.enqueue(finished.subarray(finished.length - 3));
        };
        if (frame === 1) {
          timers.push(setRealTimeout(() => controller.enqueue(encode.encode('data: {"type":"response.output_text.delta","delta":"{"}\n\n')), 250));
          timers.push(setRealTimeout(finish, 500));
        } else finish();
      },
      cancel: cancelChunks,
    }), { headers: { "Content-Type": "text/event-stream" } });
  });
  try {
    assert.deepEqual(await service.checkTextModel(credential, new AbortController().signal), { supported: true });
    const draft = await service.importStoryboard({ prompt: "小猫连续移动", title: "独立原画", consistency: "固定机位", style: "矢量", frameCount: 2, fps: 8, size: "1024x1024", frames: makeFrames(2) });
    await service.generate(draft.id, generation);
    await service.waitForIdle(draft.id);
    const failed = await service.get(draft.id);
    assert.equal(failed.status, "failed");
    assert.equal(failed.completedFrames, 1, failed.error);
    assert.match(failed.error, /第 2 帧.*超时/);
    // 第 2 帧超时属于瞬时错误，自动重试两次后仍失败。
    assert.deepEqual(calls.map(call => call.frame), [1, 2, 2, 2]);
    const firstFile = await service.frameFile(draft.id, 1);
    const first = await readFile(firstFile);
    assert.doesNotMatch(await readFile(firstFile.replace(/\.png$/, ".html"), "utf8"), /<script>/i);
    failSecondFrame = false;
    service = new AnimeService(root);
    await service.generate(draft.id, credential);
    await service.waitForIdle(draft.id);
    const complete = await service.get(draft.id);
    assert.equal(complete.status, "complete", complete.error);
    assert.deepEqual(await readFile(firstFile), first);
    const secondFile = await service.frameFile(draft.id, 2);
    const second = await readFile(secondFile);
    await service.regenerate(draft.id, 2, { ...credential, prompt: "把背景改为绿色" });
    await service.waitForIdle(draft.id);
    const repainted = await service.get(draft.id);
    assert.equal(repainted.status, "complete", repainted.error);
    assert.notDeepEqual(await readFile(secondFile), second);
    assert.deepEqual(calls.map(call => call.frame), [1, 2, 2, 2, 2, 2]);
    assert.match(calls[4].input, /#ff0000/);
    assert.match(calls[5].input, /#0000ff/);
    const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-i", firstFile, "-frames:v", "1", "-vf", "scale=1:1", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"], { encoding: "buffer", windowsHide: true });
    assert.ok(stdout[0] > 245 && stdout[1] < 10 && stdout[2] < 10, "页面脚本不能修改渲染结果");
    assert.equal(externalRequests, 0);
    await service.exportVideo(draft.id, 8);
    await service.waitForIdle(draft.id);
    const exported = await service.get(draft.id);
    assert.equal(exported.videoReady, true, exported.error);
    assert.deepEqual(exported.video, { frameCount: 2, fps: 8, duration: 0.25, format: "mp4", crf: 18 });
    assert.equal((await service.manifest(draft.id)).frames[1].htmlFile, "frames/frame-0002.html");
    assert.ok((await readFile(await service.archive(draft.id))).includes(Buffer.from("frames/frame-0002.html")));
    const next = await service.importStoryboard({ prompt: "小猫继续前进", title: "续接", consistency: "固定机位", style: "矢量", frameCount: 1, fps: 8, size: "1024x1024", frames: makeFrames(1) });
    const linked = await service.updateContext(next.id, { projectId: draft.id, instruction: "延续上一帧" });
    assert.equal(linked.context?.htmlReference, true);
    assert.match(await readFile(join(root, next.id, `context-${draft.id}.html`), "utf8"), /#00ff00/);
    const copy = await service.duplicate(next.id);
    assert.match(await readFile(join(root, copy.id, `context-${draft.id}.html`), "utf8"), /#00ff00/);
    await service.generate(next.id, generation); await service.waitForIdle(next.id);
    const nextComplete = await service.get(next.id);
    assert.equal(nextComplete.status, "complete", nextComplete.error);
    assert.match(calls.at(-1)!.input, /上文剧情：小猫连续移动/);
    assert.match(calls.at(-1)!.input, /上文收尾画面：把背景改为绿色/);

    // 同一次批量重绘更新 HTML 与 PNG，已保存的上下文末帧保留原快照。
    await service.regenerateBatch(draft.id, { ...credential, indices: [2, 1], prompt: "把背景改为绿色" });
    await service.waitForIdle(draft.id);
    const batch = await service.get(draft.id);
    assert.equal(batch.status, "complete", batch.error);
    assert.deepEqual(batch.frames.map(frame => frame.revision), [1, 2]);
    assert.deepEqual(calls.slice(-2).map(call => call.frame), [1, 2]);
    for (const { input } of calls.slice(-2)) {
      assert.match(input, /下文 1：续接/);
      assert.match(input, /下文剧情：小猫继续前进/);
      assert.match(input, /"label":"下文 1 首帧","html":"[^\n]*#ff0000/);
      assert.match(input, /下文 2：续接 · 副本/);
    }
    assert.match(await readFile(firstFile.replace(/\.png$/, ".html"), "utf8"), /#00ff00/);
    assert.notDeepEqual(await readFile(firstFile), first);
    assert.equal(batch.videoReady, false);
  } finally {
    if (previousDelay === undefined) delete process.env.ANIME_RETRY_DELAY_MS; else process.env.ANIME_RETRY_DELAY_MS = previousDelay;
    assetServer.closeAllConnections();
    await new Promise<void>(resolve => assetServer.close(() => resolve()));
    await rm(root, { recursive: true, force: true });
  }
});

// 新片段直接请求各帧 HTML，含重复画面的原画补齐后按时间顺序自动合成影片。
test("新建片段直接生成 HTML 并在补齐含重复画面的原画后自动合成 MP4", { skip: !process.env.ANIME_BROWSER_PATH }, async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-direct-html-"));
  let service = new AnimeService(root);
  const planner = { baseUrl: "https://model.example/v1", apiKey: "test-key", model: "html-test" };
  const input = { prompt: "画面从红色变成蓝色再回到红色", style: "纯色", frameCount: 3, fps: 8, size: "1024x1024", directHtml: true as const, planner };
  const requests: string[] = [];
  let failSecond = true;
  context.mock.method(globalThis, "fetch", async (_address: RequestInfo | URL, options: RequestInit) => {
    const { messages } = JSON.parse(String(options.body));
    const prompt: string = messages[1].content;
    requests.push(prompt);
    const second = prompt.includes("当前帧：2/3");
    const color = second ? "#0000ff" : "#ff0000";
    const value = second && failSecond ? {} : { html: `<!doctype html><html><head></head><body style="background:${color}"></body></html>` };
    return Response.json({ choices: [{ message: { content: JSON.stringify(value) } }] });
  });
  try {
    const created = await service.create(input);
    await service.waitForIdle(created.id);
    assert.equal(created.status, "generating");
    const failed = await service.get(created.id);
    assert.equal(failed.status, "failed");
    assert.equal(failed.completedFrames, 1, failed.error);
    assert.equal(failed.videoReady, false);

    failSecond = false;
    service = new AnimeService(root);
    const ffmpegPath = process.env.ANIME_FFMPEG_PATH;
    try {
      process.env.ANIME_FFMPEG_PATH = join(root, "missing-ffmpeg.exe");
      await service.generate(created.id, planner);
      await service.waitForIdle(created.id);
      const encodingFailed = await service.get(created.id);
      assert.equal(encodingFailed.status, "failed");
      assert.equal(encodingFailed.completedFrames, 3, encodingFailed.error);
      assert.equal(encodingFailed.videoReady, false);
      assert.match(encodingFailed.error, /找不到 FFmpeg/);
    } finally {
      if (ffmpegPath === undefined) delete process.env.ANIME_FFMPEG_PATH;
      else process.env.ANIME_FFMPEG_PATH = ffmpegPath;
    }

    const browserPath = process.env.ANIME_BROWSER_PATH!;
    try {
      process.env.ANIME_BROWSER_PATH = join(root, "missing-browser.exe");
      await service.generate(created.id, planner);
      await service.waitForIdle(created.id);
    } finally { process.env.ANIME_BROWSER_PATH = browserPath; }
    const complete = await service.get(created.id);
    assert.equal(complete.status, "complete", complete.error);
    assert.equal(complete.videoReady, true);
    assert.deepEqual(complete.video, { frameCount: 3, fps: 8, duration: 0.375, format: "mp4", crf: 18 });
    assert.deepEqual(requests.map(prompt => /当前帧：(\d+)\/3/.exec(prompt)?.[1]), ["1", "2", "2", "3"]);
    assert.match(requests[0], /画面从红色变成蓝色/);
    assert.match(requests[2], /#ff0000/);
    assert.deepEqual(await readFile(await service.frameFile(created.id, 1)), await readFile(await service.frameFile(created.id, 3)));

    const film = await service.videoFile(created.id);
    const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-i", film, "-vf", "scale=1:1", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"], { encoding: "buffer", windowsHide: true });
    assert.equal(stdout.length, 9);
    assert.ok(stdout[0] > 245 && stdout[2] < 10 && stdout[3] < 10 && stdout[5] > 245, "先编码红色，再编码蓝色");
    assert.deepEqual(stdout.subarray(6, 9), stdout.subarray(0, 3));

    const manifest = await service.manifest(created.id);
    assert.equal(manifest.directHtml, true);
    for (const draft of [await service.importStoryboard(manifest), await service.duplicate(created.id)]) {
      assert.equal(draft.directHtml, true);
      assert.equal(draft.status, "ready");
      assert.equal(draft.completedFrames, 0);
      assert.deepEqual(draft.frames, complete.frames);
    }
    assert.equal(requests.length, 4, "导入和复制只建立待生成任务");
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 上传中途取消必须关闭真实文件写流并清除已写入的半文件。
test("取消 multipart 上传会释放文件流和半文件", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-upload-"));
  try {
    const storage = createAnimeUploadStorage(root); const request = Object.assign(new PassThrough(), { aborted: false }); const stream = new PassThrough();
    const resumed = new Promise<void>((resolve) => stream.once("resume", resolve));
    const done = new Promise<Error | null>((resolve) => { void storage._handleFile(request as unknown as Parameters<typeof storage._handleFile>[0], { stream }, (error) => resolve(error)); });
    stream.write(Buffer.alloc(4096, 1)); await resumed; request.aborted = true; request.emit("aborted");
    assert.ok(await done); assert.equal(stream.destroyed, true); assert.deepEqual(await fileSystem.readdir(root), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// SRT 严格按时间戳读取，中文、百分号和花括号均保留为纯文字。
test("SRT 字幕导入导出保留时间和纯文本并拒绝无效格式", async () => {
  // 用已有 TypeScript 编译器加载前端纯工具，跨越前端 ESM 包边界，不增加测试框架。
  const source = await readFile(join(process.cwd(), "apps/vue-frontend/src/views/anime/video-edit-types.ts"), "utf8");
  const exports: Record<string, any> = {};
  new Function("exports", ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } }).outputText)(exports);
  const { parseSrt, subtitlesToSrt } = exports as { parseSrt: (text: string) => Array<{ id: string; startTime: number; endTime: number; text: string }>; subtitlesToSrt: (cues: unknown) => string };
  const text = "\uFEFF1\r\n00:00:00,500 --> 00:00:01,750\r\n你好 100% {文本}\r\n第二行\r\n\r\n2\r\n00:00:02,000 --> 00:00:03,000\r\n下一句\r\n";
  const cues = parseSrt(text);
  assert.equal(cues.length, 2); assert.equal(cues[0].startTime, 0.5); assert.equal(cues[0].endTime, 1.75); assert.equal(cues[0].text, "你好 100% {文本}\n第二行");
  assert.deepEqual(parseSrt(subtitlesToSrt(cues)).map(({ id, ...cue }) => cue), cues.map(({ id, ...cue }) => cue));
  for (const invalid of ["", "plain text", "1\n00:00:03,000 --> 00:00:02,000\n倒序", "1\n00:61:00,000 --> 01:02:00,000\n错误时间"]) assert.throws(() => parseSrt(invalid));
});

// 智谱 Responses 地址必须使用 Responses 协议，并从 output 文本中生成分镜。
test("智谱 Responses 接口按官方协议请求并生成分镜", async (context) => {
  let requestedUrl = "";
  let requestBody: Record<string, any> = {};
  context.mock.method(globalThis, "fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    requestedUrl = String(input);
    requestBody = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({
      id: "response-1", object: "response", status: "completed", error: null,
      output: [{ id: "message-1", type: "message", status: "completed", role: "assistant", content: [{ type: "output_text", text: JSON.stringify({ title: "小猫奔跑", consistency: "橙猫，固定机位", frames: makeFrames(2) }) }] }],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  });
  const root = await mkdtemp(join(tmpdir(), "anime-zhipu-responses-"));
  const service = new AnimeService(root);
  try {
    const created = await service.create({
      prompt: "小猫奔跑", style: "水彩", frameCount: 2, fps: 24, size: "1024x1024",
      planner: { baseUrl: "https://open.bigmodel.cn/api/v1", apiKey: "mock-api-secret", model: "glm-5.3-flash" },
    });
    await service.waitForIdle(created.id);
    const project = await service.get(created.id);
    assert.equal(requestedUrl, "https://open.bigmodel.cn/api/v1/responses");
    assert.equal(requestBody.model, "glm-5.3-flash");
    assert.match(requestBody.instructions, /只返回 JSON/);
    assert.match(requestBody.input, /小猫奔跑/);
    assert.equal(requestBody.text.format.type, "json_object");
    assert.equal(project.status, "ready", project.error);
    assert.equal(project.title, "小猫奔跑");
    assert.deepEqual(project.frames, makeFrames(2));
  } finally {
    for (const item of await service.list()) await service.pause(item.id);
    await rm(root, { recursive: true, force: true });
  }
});

// 长分镜逐批校验全局帧号，失败后在原任务上使用当前连接重试。
test("长分镜按批次生成并可在原任务重试", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-batched-storyboard-"));
  const service = new AnimeService(root);
  const planner = { baseUrl: "https://provider.example/v1", apiKey: "first-key", model: "writer" };
  const calls: { first: number; last: number; key: string | null }[] = [];
  const frameCount = 239;
  const frames = makeFrames(frameCount);
  let fail = true;
  context.mock.method(globalThis, "fetch", async (_url: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    const prompt = body.messages[1].content as string;
    const range = /本批只生成第 (\d+) 至 (\d+) 帧/.exec(prompt);
    assert.ok(range, "每次请求必须明确本批的全局帧范围");
    const first = Number(range[1]);
    const last = Number(range[2]);
    calls.push({ first, last, key: new Headers(init?.headers).get("Authorization") });
    if (first > 1) {
      assert.ok(prompt.includes("橙猫，固定机位"));
      assert.ok(prompt.includes(frames[first - 2].prompt));
    }
    if (fail && first === 25) {
      return Response.json({ error: { message: "请求被拒绝" } }, { status: 403 });
    }
    const content = JSON.stringify({ title: first === 1 ? "小猫奔跑" : "本批标题", consistency: "橙猫，固定机位", frames: frames.slice(first - 1, last) });
    return Response.json({ choices: [{ message: { content } }] });
  });
  try {
    const created = await service.create({ prompt: "小猫奔跑", style: "水彩", frameCount, fps: 60, size: "1024x1024", planner });
    await service.waitForIdle(created.id);
    const failed = await service.get(created.id);
    assert.equal(failed.status, "failed");
    assert.match(failed.error, /25.*48.*HTTP 403.*请求被拒绝/);
    assert.deepEqual(failed.frames, []);

    fail = false;
    const retried = await service.plan(created.id, { ...planner, apiKey: "current-key" });
    assert.equal(retried.id, created.id);
    assert.equal(retried.status, "planning");
    assert.equal(retried.error, "");
    await service.waitForIdle(created.id);
    const done = await service.get(created.id);
    assert.equal(done.status, "ready", done.error);
    assert.equal(done.title, "小猫奔跑");
    assert.equal(done.completedFrames, 0);
    assert.deepEqual(done.frames, frames);
    assert.deepEqual(calls, [
      { first: 1, last: 24, key: "Bearer first-key" }, { first: 25, last: 48, key: "Bearer first-key" },
      ...Array.from({ length: 10 }, (_, index) => ({ first: index * 24 + 1, last: Math.min((index + 1) * 24, frameCount), key: "Bearer current-key" })),
    ]);
    await assert.rejects(() => service.plan(created.id, planner), /仅可重新生成/);
  } finally {
    for (const item of await service.list()) await service.pause(item.id);
    await rm(root, { recursive: true, force: true });
  }
});

// HTTP 失败需保留厂商错误说明，且错误回显不能泄漏 API Key。
test("模型请求失败时显示已脱敏的厂商错误", async (context) => {
  context.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ error: { message: "权限不足 mock-api-secret", code: "access_denied" } }), {
    status: 403, headers: { "Content-Type": "application/json" },
  }));
  const root = await mkdtemp(join(tmpdir(), "anime-provider-error-"));
  const service = new AnimeService(root);
  try {
    const created = await service.create({
      prompt: "小猫奔跑", style: "水彩", frameCount: 1, fps: 24, size: "1024x1024",
      planner: { baseUrl: "https://provider.example/v1", apiKey: "mock-api-secret", model: "model-test" },
    });
    await service.waitForIdle(created.id);
    const project = await service.get(created.id);
    assert.equal(project.status, "failed");
    assert.match(project.error, /HTTP 403.*权限不足/);
    assert.equal(project.error.includes("mock-api-secret"), false);
  } finally {
    for (const item of await service.list()) await service.pause(item.id);
    await rm(root, { recursive: true, force: true });
  }
});

// 图片检测必须用当前模型真实请求一张指定画幅的 PNG，并保留可读的失败原因。
test("模型连接检测验证 PNG 原图并拒绝不支持的返回", async (context) => {
  const service = new AnimeService();
  const binary = ffmpegBinary();
  const { stdout } = await promisify(execFile)(binary, ["-v", "error", "-f", "lavfi", "-i", "color=c=red:s=1024x1024", "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", windowsHide: true });
  const input = { baseUrl: "https://provider.example/v1", apiKey: "check-image-secret", model: "current-model", size: "1024x1024" };
  let response = { status: 200, body: { data: [{ b64_json: stdout.toString("base64") }] } as unknown };
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(address), "https://provider.example/v1/images/generations");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, "current-model");
    assert.equal(body.size, "1024x1024");
    assert.equal(body.n, 1);
    return new Response(JSON.stringify(response.body), { status: response.status });
  });
  const { signal } = new AbortController();
  assert.deepEqual(await service.checkImageModel(input, signal), { supported: true });
  response = { status: 200, body: { data: [{ url: "https://provider.example/sample.png" }] } };
  await assert.rejects(() => service.checkImageModel(input, signal), /data\[0\]\.b64_json/);
  response = { status: 400, body: { error: { message: "模型不支持图片生成 check-image-secret" } } };
  await assert.rejects(() => service.checkImageModel(input, signal), /模型不支持图片生成 \[已隐藏\]/);
  response = { status: 403, body: { error: { message: "No permission to access model" } } };
  await assert.rejects(() => service.checkImageModel(input, signal), { status: 422, message: /HTTP 403/ });
  response = { status: 429, body: { error: { message: "Too many requests" } } };
  await assert.rejects(() => service.checkImageModel(input, signal), { status: 400, message: /HTTP 429/ });
});

// 通用模型通过服务商的生图工具返回原图，纯文本响应不能通过检测。
test("Responses 生图工具检测只接受完成的 PNG 原图", async (context) => {
  const service = new AnimeService();
  const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=1536x864", "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", windowsHide: true });
  const input = { baseUrl: "https://provider.example/v1", apiKey: "tool-image-secret", model: "gpt-6.1-sol", imageApi: "responses" as const, size: "1536x864" };
  const message = { type: "message", content: [{ type: "output_text", text: "已完成" }] };
  let output: unknown[] = [message, { type: "image_generation_call", status: "completed", result: stdout.toString("base64") }];
  const fetchMock = context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(address), "https://provider.example/v1/responses");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, input.model);
    assert.equal(body.tools[0].size, input.size);
    assert.equal(body.tools[0].action, "generate");
    assert.deepEqual(body.tool_choice, { type: "image_generation" });
    assert.equal(body.max_tool_calls, 1);
    return new Response(JSON.stringify({ output }));
  });
  const { signal } = new AbortController();
  assert.deepEqual(await service.checkImageModel(input, signal), { supported: true });
  output = [message];
  await assert.rejects(() => service.checkImageModel(input, signal), /image_generation/);
  assert.equal(fetchMock.mock.callCount(), 2);
});

// 尚未通过检测的 Sol 连接以 Responses 试生成，成功后把实际使用的协议交给前端保存。
test("GPT-6.2 Sol 试生成会纠正旧的 OpenRouter 协议", async (context) => {
  const service = new AnimeService();
  const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=1536x864", "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", windowsHide: true });
  const input = { baseUrl: "https://gateway.example", apiKey: "model-key", model: "gpt-6.2-sol", imageApi: "openrouter" as const, size: "1536x864" };
  let upstreamHtml = false;
  let expectedEndpoint = "responses";
  const fetchMock = context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(address), `${input.baseUrl}/${expectedEndpoint}`);
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, input.model);
    if (expectedEndpoint === "images") return Response.json({ data: [{ b64_json: stdout.toString("base64") }] });
    assert.equal(body.tools[0].type, "image_generation");
    assert.equal(body.stream, false);
    if (upstreamHtml) return new Response("<html>网关页面</html>", { headers: { "content-type": "text/html" } });
    return Response.json({ output: [{ type: "image_generation_call", status: "completed", result: stdout.toString("base64") }] });
  });
  const { signal } = new AbortController();
  assert.deepEqual(await service.checkImageModel(input, signal), { supported: true, imageApi: "responses" });
  upstreamHtml = true;
  await assert.rejects(() => service.checkImageModel(input, signal), /模型接口 \/responses 返回了 HTML 页面/);
  expectedEndpoint = "images";
  assert.deepEqual(await service.checkImageModel({ ...input, imageVerified: true }, signal), { supported: true });
  assert.equal(fetchMock.mock.callCount(), 3);
});

// 分镜、首帧、后续帧和重绘可共用 Responses 连接，多张参考图保持既有含义。
test("Responses 模型生成分镜、原画并携参考图重绘", async (context) => {
  const fixtures = await Promise.all(["red", "green", "blue"].map(async (color) => {
    const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", windowsHide: true });
    return stdout;
  }));
  const calls: Array<{ action: string; references: string[] }> = [];
  const credentials = { baseUrl: "https://provider.example/v1", apiKey: "tool-frame-secret", model: "gpt-6.1-sol", imageApi: "responses" as const };
  const fetchMock = context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
    assert.equal(String(address), "https://provider.example/v1/responses");
    const body = JSON.parse(String(init?.body));
    assert.equal(body.model, credentials.model);
    if (body.text?.format?.type === "json_object") {
      const storyboard = { title: "小猫散步", consistency: "橙猫，固定机位", frames: makeFrames(2) };
      return new Response(JSON.stringify({ output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(storyboard) }] }] }));
    }
    const result = fixtures[calls.length].toString("base64");
    const references = Array.isArray(body.input) ? body.input[0].content.filter((item: { type: string }) => item.type === "input_image").map((item: { image_url: string }) => item.image_url) : [];
    calls.push({ action: body.tools[0].action, references });
    return new Response(JSON.stringify({ output: [{ type: "image_generation_call", status: "completed", result }] }));
  });
  const root = await mkdtemp(join(tmpdir(), "anime-image-tool-"));
  const service = new AnimeService(root);
  try {
    const created = await service.create({ prompt: "橙猫散步", style: "动画", frameCount: 2, fps: 24, size: "1024x1024", planner: credentials });
    await service.waitForIdle(created.id);
    const planned = await service.get(created.id);
    assert.equal(planned.status, "ready", planned.error);
    await service.generate(created.id, credentials);
    await service.waitForIdle(created.id);
    const generated = await service.get(created.id);
    assert.equal(generated.status, "complete", generated.error);
    const restored = new AnimeService(root);
    const { imageApi, ...imagesCredentials } = { ...credentials, prompt: "改成蓝色背景" };
    await assert.rejects(() => restored.regenerate(created.id, 2, imagesCredentials), /生图方式/);
    const regenerateInput = { ...imagesCredentials, imageApi };
    await restored.regenerate(created.id, 2, regenerateInput);
    await restored.waitForIdle(created.id);
    const regenerated = await restored.get(created.id);
    assert.equal(regenerated.status, "complete", regenerated.error);
    assert.equal(regenerated.frames[1].prompt, "改成蓝色背景");
    assert.deepEqual(await readFile(await restored.frameFile(created.id, 2)), fixtures[2]);
    const first = `data:image/png;base64,${fixtures[0].toString("base64")}`;
    const second = `data:image/png;base64,${fixtures[1].toString("base64")}`;
    assert.deepEqual(calls, [{ action: "generate", references: [] }, { action: "edit", references: [first] }, { action: "edit", references: [first, second] }]);
    assert.equal(fetchMock.mock.callCount(), 4);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// OpenRouter 的统一图片接口同时处理生成与编辑，参考原图须通过 input_references 传入。
test("OpenRouter 图片接口生成和重绘使用同一连接", async (context) => {
  const fixtures = await Promise.all(["red", "blue"].map(async (color) => {
    const { stdout } = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", windowsHide: true });
    return stdout;
  }));
  const calls: Array<unknown> = [];
  const planner = { baseUrl: "https://planner.example/v1", apiKey: "writer-key", model: "writer", plannerApi: "responses" as const };
  const tool = { baseUrl: "https://openrouter.ai/api/v1", apiKey: "tool-key", model: "test/painter", imageApi: "openrouter" as const };
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    if (body.model === planner.model) {
      assert.equal(String(address), `${planner.baseUrl}/responses`);
      assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer writer-key");
      const storyboard = { title: "小猫散步", consistency: "固定机位", frames: makeFrames(1) };
      return new Response(JSON.stringify({ output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(storyboard) }] }] }));
    }
    assert.equal(String(address), `${tool.baseUrl}/images`);
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer tool-key");
    assert.equal(body.model, tool.model);
    assert.equal(body.n, 1);
    assert.equal(body.output_format, "png");
    assert.equal(body.size, "1024x1024");
    const b64_json = fixtures[calls.length].toString("base64");
    calls.push(body.input_references);
    return new Response(JSON.stringify({ data: [{ b64_json }] }));
  });
  const root = await mkdtemp(join(tmpdir(), "anime-openrouter-"));
  const service = new AnimeService(root);
  try {
    const created = await service.create({ prompt: "橙猫散步", style: "动画", frameCount: 1, fps: 24, size: "1024x1024", planner });
    await service.waitForIdle(created.id);
    const planned = await service.get(created.id);
    assert.equal(planned.status, "ready", planned.error);
    await service.generate(created.id, tool);
    await service.waitForIdle(created.id);
    const generated = await service.get(created.id);
    assert.equal(generated.status, "complete", generated.error);
    const repaint = { ...tool, prompt: "背景改成蓝色" };
    await service.regenerate(created.id, 1, repaint);
    await service.waitForIdle(created.id);
    const regenerated = await service.get(created.id);
    assert.equal(regenerated.status, "complete", regenerated.error);
    assert.deepEqual(await readFile(await service.frameFile(created.id, 1)), fixtures[1]);
    assert.deepEqual(calls, [undefined, [{ type: "image_url", image_url: { url: `data:image/png;base64,${fixtures[0].toString("base64")}` } }]]);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 使用本地生成的有声视频和音乐，验证媒体导入、混音及字幕真正进入成品。
test("本地媒体导入、配乐字幕校验与有声成品解码", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-media-"));
  const ffmpeg = promisify(execFile);
  const binary = ffmpegBinary();
  try {
    const videoInput = join(root, "upload-video.mp4"); const audioInput = join(root, "upload-music.wav");
    await ffmpeg(binary, ["-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=12:d=2", "-f", "lavfi", "-i", "sine=frequency=440:duration=2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", videoInput], { windowsHide: true });
    await ffmpeg(binary, ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=220:duration=0.5", audioInput], { windowsHide: true });
    const media = new AnimeMediaService(root);
    const video = await media.importFile("video", { path: videoInput }, "本地视频.mp4");
    const music = await media.importFile("audio", { path: audioInput }, "配乐.wav");
    assert.equal(video.fps, 30); assert.equal(video.frameCount, 60); assert.equal(video.hasAudio, true);
    assert.equal(video.width, 320); assert.equal(video.height, 240);
    const shortSoundInput = join(root, "short-sound.mp4");
    await ffmpeg(binary, ["-v", "error", "-i", await media.file(video.id), "-f", "lavfi", "-i", "sine=frequency=330:duration=0.5", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", shortSoundInput], { windowsHide: true });
    const shortSound = await media.importFile("video", { path: shortSoundInput }, "短音轨完整视频.mp4");
    assert.equal(shortSound.frameCount, 60, "原声音轨较短时不得截断源视频画面");
    assert.equal((await new AnimeMediaService(root).get(video.id)).name, "本地视频.mp4");
    assert.equal((await media.list()).length, 3);
    await fileSystem.writeFile(join(root, "bad.bin"), "not media");
    await assert.rejects(() => media.importFile("video", { path: join(root, "bad.bin") }, "bad.mp4"));
    await fileSystem.writeFile(join(root, "playlist.bin"), `ffconcat version 1.0\nfile '${await media.file(video.id)}'\n`);
    await assert.rejects(() => media.importFile("video", { path: join(root, "playlist.bin") }, "playlist.mp4"), /无法导入/);
    assert.equal((await media.list()).length, 3);
    const edits = new AnimeEditService(new AnimeService(root), media, root);
    const draft = { title: "配乐与中文字幕", fps: 12, size: "1024x1024", clips: [{ id: "local-clip", mediaId: video.id, sourceFps: 30, startFrame: 1, endFrame: 60, speed: 1, volume: 0.5 }],
      audio: [{ id: "music-clip", mediaId: music.id, startTime: 0, sourceStart: 0, sourceEnd: 0.4, duration: 2, volume: 0.3, loop: true, fadeIn: 0.1, fadeOut: 0.2 }],
      subtitles: [{ id: "caption-one", startTime: 0.5, endTime: 1.5, text: "你好，动漫工坊\n100% {安全文本}", fontSize: 5, color: "#ffffff", position: "bottom", background: true }] };
    for (const invalid of [{ ...draft, clips: [{ ...draft.clips[0], projectId: "bad" }] }, { ...draft, audio: [{ ...draft.audio[0], sourceEnd: 3 }] },
      { ...draft, audio: [{ ...draft.audio[0], loop: false }] }, { ...draft, audio: [{ ...draft.audio[0], fadeIn: 3 }] },
      { ...draft, subtitles: [{ ...draft.subtitles[0], endTime: 3 }] }, { ...draft, subtitles: [{ ...draft.subtitles[0], color: "red:movie=bad" }] }]) await assert.rejects(() => edits.create(invalid));
    const created = await edits.create(draft);
    await edits.exportVideo(created.id, created.revision); await edits.waitForIdle(created.id);
    const done = await edits.get(created.id); assert.equal(done.status, "complete", done.error); assert.equal(done.video?.frameCount, 24);
    const path = await edits.videoFile(created.id);
    const decodedAudio = await ffmpeg(binary, ["-v", "error", "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 * 1024 });
    assert.ok(decodedAudio.stdout.length >= 2 * 8000 * 2);
    assert.ok(decodedAudio.stdout.some((value) => value > 10), "成品必须有真实音频样本");
    const captionPixels = await ffmpeg(binary, ["-v", "error", "-i", path, "-vf", "crop=iw:ih/3:0:ih*2/3,scale=1:1", "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 });
    assert.ok(captionPixels.stdout[10 * 3] > captionPixels.stdout[0] + 2, "字幕出现区间应在黑色视频上产生可见像素");
    const restored = await new AnimeEditService(new AnimeService(root), new AnimeMediaService(root), root).get(created.id);
    assert.equal(restored.audio?.length, 1); assert.equal(restored.subtitles?.[0].text, draft.subtitles[0].text);
    const previous = await readFile(path);
    // 单个高速源帧仍需保留原声，atempo 的内部缓存不能把极短音频吞成静音。
    const tinySound = await edits.create({ ...draft, fps: 24, clips: [{ ...draft.clips[0], startFrame: 4, endFrame: 4, speed: 4, volume: 1 }], audio: [], subtitles: [] });
    await edits.exportVideo(tinySound.id, tinySound.revision); await edits.waitForIdle(tinySound.id);
    assert.equal((await edits.get(tinySound.id)).status, "complete", (await edits.get(tinySound.id)).error);
    const tinySamples = await ffmpeg(binary, ["-v", "error", "-i", await edits.videoFile(tinySound.id), "-map", "0:a:0", "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1"], { encoding: "buffer", windowsHide: true, maxBuffer: 1024 * 1024 });
    assert.ok(tinySamples.stdout.some((value) => value > 10), "极短变速片段的原声不能被丢弃");
    await fileSystem.rm(await media.file(video.id));
    await edits.exportVideo(created.id, done.revision); await edits.waitForIdle(created.id);
    assert.equal((await edits.get(created.id)).status, "failed"); assert.deepEqual(await readFile(path), previous);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 剪辑草稿独立保存；裁剪和变速后的 MP4 必须用真实解码验证顺序、帧数与失败保全。
test("剪辑草稿校验、重启恢复、版本冲突及多片段导出保全", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-edit-"));
  const ffmpeg = promisify(execFile);
  try {
    const seed = new AnimeService(root);
    const sources = [];
    for (const [sourceIndex, size] of ["1024x1024", "864x1536"].entries()) {
      const source = await seed.importStoryboard({ ...makeManifest(), fps: sourceIndex ? 4 : 2, size });
      for (const [index, color] of ["red", "green", "blue"].entries()) {
        const image = await ffmpeg(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=${size}`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
        await fileSystem.writeFile(join(root, source.id, "frames", `frame-${String(index + 1).padStart(4, "0")}.png`), image.stdout);
      }
      await fileSystem.writeFile(join(root, source.id, "project.json"), JSON.stringify({ ...source, completedFrames: 3, status: "complete" }));
      sources.push(source);
    }
    const anime = new AnimeService(root);
    const edits = new AnimeEditService(anime, new AnimeMediaService(root), root);
    const draft = { title: "剪辑作品", fps: 6, size: "1024x1024", clips: [
      { id: "clip-a", projectId: sources[0].id, sourceFps: 2, startFrame: 2, endFrame: 3, speed: 0.5 },
      { id: "clip-b", projectId: sources[1].id, sourceFps: 4, startFrame: 1, endFrame: 2, speed: 2 },
    ] };
    const created = await edits.create(draft);
    assert.equal(created.revision, 1);
    assert.equal((await new AnimeEditService(anime, new AnimeMediaService(root), root).get(created.id)).clips.length, 2);
    for (const clip of [{ ...draft.clips[0], startFrame: 0 }, { ...draft.clips[0], endFrame: 4 }, { ...draft.clips[0], speed: 0 }, { ...draft.clips[0], projectId: "../../private" }]) {
      await assert.rejects(() => edits.update(created.id, { ...draft, revision: created.revision, clips: [clip] }));
    }
    await assert.rejects(() => edits.update(created.id, { ...draft, revision: 0 }), /版本|刷新/);
    await edits.exportVideo(created.id, created.revision); await edits.waitForIdle(created.id);
    const done = await edits.get(created.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.video?.frameCount, 14);
    assert.equal(done.video?.fps, 6);
    const video = await edits.videoFile(created.id);
    const previous = await readFile(video);
    const pixels = await ffmpeg(ffmpegBinary(), ["-v", "error", "-i", video, "-vf", "crop=2:2:(iw-2)/2:(ih-2)/2,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 1024, windowsHide: true });
    assert.equal(pixels.stdout.length, 14 * 3);
    assert.ok(pixels.stdout[1] > 80 && pixels.stdout[0] < 30, "首段应从绿色的第二帧开始");
    assert.ok(pixels.stdout[12 * 3] > 200, "第二段应从红色开始，画幅补边不应改变中心颜色");
    // 极短高速片段仍须保留一帧，不能在帧率转换时变成空视频。
    const tiny = await edits.create({ ...draft, fps: 1, clips: [{ ...draft.clips[0], startFrame: 1, endFrame: 1, speed: 4 }] });
    await edits.exportVideo(tiny.id, tiny.revision); await edits.waitForIdle(tiny.id);
    assert.equal((await edits.get(tiny.id)).status, "complete", (await edits.get(tiny.id)).error);
    assert.equal((await edits.get(tiny.id)).video?.frameCount, 1);
    // 非整倍速逐帧取样须与前端 floor(输出帧 * 源帧率 * 速度 / 输出帧率) 一致。
    const fractional = await edits.create({ ...draft, fps: 2, clips: [{ ...draft.clips[0], startFrame: 1, endFrame: 3, speed: 1.5 }] });
    await edits.exportVideo(fractional.id, fractional.revision); await edits.waitForIdle(fractional.id);
    assert.equal((await edits.get(fractional.id)).status, "complete");
    const sample = await ffmpeg(ffmpegBinary(), ["-v", "error", "-i", await edits.videoFile(fractional.id), "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 1024, windowsHide: true });
    assert.equal(sample.stdout.length, 6);
    assert.ok(sample.stdout[4] > 80 && sample.stdout[5] < 30, "第二个输出帧应为源第二帧绿色，与预览保持一致");
    // 片段淡入淡出按输出时长烧录；非法数值在保存前被拒绝。
    await assert.rejects(() => edits.update(created.id, { ...draft, revision: done.revision, clips: [{ ...draft.clips[0], fadeIn: -0.5 }] }), /淡入淡出/);
    await assert.rejects(() => edits.update(created.id, { ...draft, revision: done.revision, clips: [{ ...draft.clips[0], fadeOut: 99 }] }), /淡入淡出/);
    const faded = await edits.create({ ...draft, fps: 6, clips: [{ ...draft.clips[0], fadeIn: 0.5, fadeOut: 0.5 }] });
    await edits.exportVideo(faded.id, faded.revision); await edits.waitForIdle(faded.id);
    const fadedDone = await edits.get(faded.id);
    assert.equal(fadedDone.status, "complete", fadedDone.error);
    const fadedPixels = await ffmpeg(ffmpegBinary(), ["-v", "error", "-i", await edits.videoFile(faded.id), "-vf", "crop=2:2:(iw-2)/2:(ih-2)/2,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"], { encoding: "buffer", maxBuffer: 1024, windowsHide: true });
    assert.equal(fadedPixels.stdout.length, 12 * 3);
    assert.ok(fadedPixels.stdout[0] < 20 && fadedPixels.stdout[1] < 20, "淡入首帧应接近黑色");
    assert.ok(fadedPixels.stdout[5 * 3 + 1] > 80, "淡变中段保留原画面");
    const saved = await edits.update(created.id, { ...draft, title: "已编辑", revision: done.revision });
    assert.equal(saved.revision, done.revision + 1);
    assert.equal(saved.exportedRevision, done.revision);
    // 精确阻塞素材快照，验证导出期间互斥和取消，不用固定延时猜测状态。
    let reached!: () => void; let release!: () => void;
    const entered = new Promise<void>((resolve) => { reached = resolve; });
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const originalSnapshot = anime.snapshotForEditing.bind(anime);
    const snapshotMock = mock.method(anime, "snapshotForEditing", async (...args: Parameters<typeof anime.snapshotForEditing>) => { reached(); await gate; return originalSnapshot(...args); });
    try {
      await edits.exportVideo(created.id, saved.revision); await entered;
      await assert.rejects(() => edits.update(created.id, { ...draft, revision: saved.revision }), /导出|处理/);
      const canceled = edits.cancel(created.id); release(); await canceled;
      assert.equal((await edits.get(created.id)).status, "draft");
      assert.deepEqual(await readFile(await edits.videoFile(created.id)), previous);
    } finally { release(); await edits.waitForIdle(created.id); snapshotMock.mock.restore(); }
    await fileSystem.rm(join(root, sources[0].id, "frames", "frame-0002.png"));
    await edits.exportVideo(created.id, saved.revision); await edits.waitForIdle(created.id);
    assert.equal((await edits.get(created.id)).status, "failed");
    assert.deepEqual(await readFile(await edits.videoFile(created.id)), previous);
    assert.equal((await anime.get(sources[0].id)).status, "complete");
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("拒绝缺帧、重复序号和空提示词的分镜", () => {
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫，固定机位", frames: makeFrames(1) }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: "走" }, { index: 1, prompt: "走" }] }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: " " }] }, 1));
});

// 构造与下载清单一致的本地分镜，不需要连接模型。
function makeManifest() {
  return { title: "小猫散步", prompt: "橙猫向右行走", style: "水彩动画", frameCount: 3, fps: 24, size: "1024x1024", consistency: "橙猫，固定机位", frames: makeFrames(3) };
}

// 已被引用的片段保留，删除只清理目标目录，重启后不会重新出现在列表。
test("删除制作记录时保全剪辑和上下文引用", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-remove-project-"));
  try {
    const initial = new AnimeService(root);
    const source = await initial.importStoryboard(makeManifest());
    const next = await initial.importStoryboard(makeManifest());
    const unrelated = await initial.importStoryboard(makeManifest());
    await fileSystem.writeFile(join(root, source.id, "project.json"), JSON.stringify({ ...source, status: "complete", completedFrames: 3 }));
    await fileSystem.writeFile(join(root, source.id, "frames", "frame-0001.png"), "fixture");
    await fileSystem.writeFile(join(root, next.id, "project.json"), JSON.stringify({ ...next, context: { projectId: source.id } }));
    const service = new AnimeService(root);
    const edits = new AnimeEditService(service, new AnimeMediaService(root), root);
    const edit = await edits.create({ title: "保留剪辑", fps: 24, size: "1024x1024", clips: [{ id: "clip", projectId: source.id, sourceFps: 24, startFrame: 1, endFrame: 1, speed: 1 }] });

    await assert.rejects(() => edits.removeSourceProject(source.id), /后续片段/);
    assert.deepEqual(await edits.removeSourceProject(next.id), { deleted: true });
    await assert.rejects(() => edits.removeSourceProject(source.id), /保留剪辑/);
    assert.equal(await readFile(join(root, source.id, "frames", "frame-0001.png"), "utf8"), "fixture");
    await edits.update(edit.id, { ...edit, clips: [] });
    assert.deepEqual(await edits.removeSourceProject(source.id), { deleted: true });
    await assert.rejects(() => edits.removeSourceProject(source.id), /任务不存在/);
    await assert.rejects(() => fileSystem.stat(join(root, source.id)), { code: "ENOENT" });
    assert.deepEqual((await new AnimeService(root).list()).map(project => project.id), [unrelated.id]);
    assert.equal((await edits.get(edit.id)).title, "保留剪辑");
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 导入与复制均只保存明确的分镜字段，不继承外来状态或请求模型。
test("导入清单可编辑、可重新导出，复制分镜不会继承密钥和原图状态", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-import-"));
  try {
    const service = new AnimeService(root);
    const imported = await service.importStoryboard({ ...makeManifest(), apiKey: "never-save-key", status: "complete", completedFrames: 3, videoReady: true,
      frames: makeFrames(3).map((frame) => ({ ...frame, file: "../../private.png", revision: 99 })) });
    assert.equal(imported.status, "ready");
    assert.equal(imported.completedFrames, 0);
    assert.equal(imported.videoReady, false);
    assert.deepEqual(imported.frames, makeFrames(3));
    assert.equal((await service.manifest(imported.id)).style, "水彩动画");
    const duplicate = await service.duplicate(imported.id);
    assert.notEqual(duplicate.id, imported.id);
    assert.equal(duplicate.title, "小猫散步 · 副本");
    assert.equal(duplicate.consistency, imported.consistency);
    assert.deepEqual(duplicate.frames, imported.frames);
    await service.updateStoryboard(duplicate.id, { ...duplicate, title: "新的故事" });
    assert.equal((await service.get(imported.id)).title, "小猫散步");
    const saved = await readFile(join(root, imported.id, "project.json"), "utf8");
    assert.equal(saved.includes("never-save-key"), false);
    assert.equal(saved.includes("private.png"), false);
    assert.equal((await new AnimeService(root).get(duplicate.id)).title, "新的故事");
    const legacy = { ...makeManifest(), style: undefined };
    assert.equal((await service.importStoryboard(legacy)).style, "");
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 非法清单必须在创建任务目录之前被拒绝，不猜测字段或补齐分镜。
test("导入拒绝不完整分镜、错误尺寸和非法帧率", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-invalid-import-"));
  try {
    const service = new AnimeService(root);
    for (const input of [null, { ...makeManifest(), frameCount: 4 }, { ...makeManifest(), size: "auto" }, { ...makeManifest(), fps: 0 },
      { ...makeManifest(), fps: 241 }, { ...makeManifest(), prompt: " " }, { ...makeManifest(), style: 123 }]) {
      await assert.rejects(() => service.importStoryboard(input));
    }
    assert.equal((await service.list()).length, 0);
  } finally { await rm(root, { recursive: true, force: true }); }
});

// 用真实 PNG 和本地 HTTP 服务验证单帧重绘，过程中不请求外部模型。
test("单帧重绘原子替换、刷新版本并使旧影片失效，失败和暂停保留原图", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-redraw-"));
  const fixtures: Buffer[] = [];
  for (const color of ["red", "green", "blue", "yellow"]) {
    const result = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  const calls: Array<{ url: string; body: string }> = [];
  let nextImage = 0;
  let failAt = 0;
  let mode: "ok" | "fail" | "duplicate" | "block" = "ok";
  let imageRequested!: () => void;
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    calls.push({ url: req.url || "", body: Buffer.concat(chunks).toString() });
    if (mode === "block") { imageRequested(); return; }
    res.setHeader("Content-Type", "application/json");
    if (mode === "fail") { res.writeHead(429); res.end("{}"); return; }
    // 单次失败用不可重试的 400 模拟，避免被自动重试吞掉。
    if (calls.length === failAt) { res.writeHead(400); res.end("{}"); return; }
    res.end(JSON.stringify({ data: [{ b64_json: fixtures[mode === "duplicate" ? 0 : nextImage++].toString("base64") }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "redraw-secret", model: "image-test" };
  const service = new AnimeService(root);
  let id = "";
  try {
    const created = await service.importStoryboard(makeManifest());
    id = created.id;
    await service.generate(id, credentials); await service.waitForIdle(id);
    assert.equal((await service.get(id)).status, "complete");
    await service.exportVideo(id, 24); await service.waitForIdle(id);
    assert.equal((await service.get(id)).videoReady, true);
    const first = await readFile(await service.frameFile(id, 1));
    const oldSecond = await readFile(await service.frameFile(id, 2));
    const third = await readFile(await service.frameFile(id, 3));
    const before = calls.length;
    let allowCleanup!: () => void;
    let cleanupStarted!: () => void;
    const cleaning = new Promise<void>((resolve) => { cleanupStarted = resolve; });
    const releaseCleanup = new Promise<void>((resolve) => { allowCleanup = resolve; });
    const originalRm = fileSystem.rm;
    // 阻塞成功后的临时文件清理，验证终态快照不会残留“正在重绘”标记。
    const cleanupMock = mock.method(fileSystem, "rm", async (...args: Parameters<typeof fileSystem.rm>) => {
      if (String(args[0]).endsWith("frame-0002.png.tmp")) { cleanupStarted(); await releaseCleanup; }
      return originalRm(...args);
    });
    try {
      await service.regenerate(id, 2, { ...credentials, prompt: "橙猫抬起前爪" });
      await cleaning;
      assert.equal((await service.get(id)).regeneratingFrame, undefined);
    } finally { allowCleanup(); await service.waitForIdle(id); cleanupMock.mock.restore(); }
    const changed = await service.get(id);
    assert.equal(changed.completedFrames, 3);
    assert.equal(changed.status, "complete");
    assert.equal(changed.frames[1].prompt, "橙猫抬起前爪");
    assert.equal(changed.frames[1].revision, 1);
    assert.equal(changed.videoReady, false);
    assert.equal(changed.video, undefined);
    assert.equal(calls.length, before + 1);
    assert.equal(calls.at(-1)?.url, "/v1/images/edits");
    assert.match(calls.at(-1)!.body, /frame-0001.png/);
    assert.match(calls.at(-1)!.body, /frame-0002.png/);
    assert.deepEqual(await readFile(await service.frameFile(id, 1)), first);
    assert.deepEqual(await readFile(await service.frameFile(id, 3)), third);
    const replacement = await readFile(await service.frameFile(id, 2));
    assert.notDeepEqual(replacement, oldSecond);
    await assert.rejects(() => service.videoFile(id));
    mode = "fail";
    await service.regenerate(id, 2, { ...credentials, prompt: "失败不应生效" }); await service.waitForIdle(id);
    assert.equal((await service.get(id)).frames[1].prompt, "橙猫抬起前爪");
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    mode = "block";
    const started = new Promise<void>((resolve) => { imageRequested = resolve; });
    await service.regenerate(id, 2, { ...credentials, prompt: "暂停不应生效" });
    await started;
    await assert.rejects(() => service.regenerate(id, 1, { ...credentials, prompt: "不能并行修改" }));
    await assert.rejects(() => service.archive(id), /重绘/);
    await service.pause(id);
    assert.equal((await service.get(id)).status, "paused");
    assert.equal((await service.get(id)).regeneratingFrame, undefined);
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    // 精确暂停在原子替换的异步边界，取消返回前必须恢复原图和对应提示词。
    mode = "ok"; nextImage = 1;
    let allowRename!: () => void;
    let renameStarted!: () => void;
    const replacing = new Promise<void>((resolve) => { renameStarted = resolve; });
    const releaseRename = new Promise<void>((resolve) => { allowRename = resolve; });
    const originalRename = fileSystem.rename;
    let intercept = true;
    // 仅阻塞本测试任务当前帧的第一次提交，不影响 project.json 和回滚落盘。
    const renameMock = mock.method(fileSystem, "rename", async (source: Parameters<typeof fileSystem.rename>[0], target: Parameters<typeof fileSystem.rename>[1]) => {
      if (intercept && String(source).endsWith("frame-0002.png.tmp")) { intercept = false; renameStarted(); await releaseRename; }
      return originalRename(source, target);
    });
    try {
      await service.regenerate(id, 2, { ...credentials, prompt: "替换时暂停也不应生效" });
      await replacing;
      const signal = (service as unknown as { runs: Map<string, { controller: AbortController }> }).runs.get(id)!.controller.signal;
      // 监听真实取消事件，使替换边界测试不依赖固定延时或微任务次数。
      const aborted = new Promise<void>((resolve) => signal.addEventListener("abort", () => resolve(), { once: true }));
      const pausing = service.pause(id);
      await aborted;
      allowRename();
      await pausing;
      const cancelled = await service.get(id);
      assert.equal(cancelled.status, "paused");
      assert.equal(cancelled.frames[1].prompt, "橙猫抬起前爪");
      assert.equal(cancelled.frames[1].revision, 1);
      assert.deepEqual(await readFile(await service.frameFile(id, 2)), replacement);
    } finally { allowRename(); renameMock.mock.restore(); }
    // 反向验证归档先开始的情况，阻塞清单落盘后不允许重绘混入新图片。
    let allowArchive!: () => void;
    let archiveStarted!: () => void;
    const archivingStarted = new Promise<void>((resolve) => { archiveStarted = resolve; });
    const releaseArchive = new Promise<void>((resolve) => { allowArchive = resolve; });
    const originalWrite = fileSystem.writeFile;
    // 只控制本次原图清单写入，实际 ZIP 仍由生产归档函数完成。
    const writeMock = mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (String(args[0]).endsWith("storyboard.json")) { archiveStarted(); await releaseArchive; }
      return originalWrite(...args);
    });
    const archiving = service.archive(id);
    try {
      await archivingStarted;
      await assert.rejects(() => service.regenerate(id, 2, { ...credentials, prompt: "归档时不可重绘" }), /归档/);
    } finally { allowArchive(); await archiving; writeMock.mock.restore(); }
    await assert.rejects(() => service.regenerate(id, 0, { ...credentials, prompt: "无效帧" }));
    await assert.rejects(() => service.regenerate(id, 2, { ...credentials, model: "another-model", prompt: "更换模型" }));
    await assert.rejects(() => service.regenerate(id, 2, { ...credentials, prompt: " " }));

    // GIF 编码期间占用互斥锁：重绘、MP4 导出和并发 GIF 都被拒绝，交付后锁自动释放。
    {
      let releaseGif!: () => void;
      let gifRenameStarted!: () => void;
      const gate = new Promise<void>((resolve) => { releaseGif = resolve; });
      const started = new Promise<void>((resolve) => { gifRenameStarted = resolve; });
      const renameBeforeGif = fileSystem.rename;
      const gifRenameMock = mock.method(fileSystem, "rename", async (source: Parameters<typeof fileSystem.rename>[0], target: Parameters<typeof fileSystem.rename>[1]) => {
        if (String(source).endsWith("film.part.gif")) { gifRenameStarted(); await gate; }
        return renameBeforeGif(source, target);
      });
      const exporting = service.exportGif(id, 8, 50, new AbortController().signal).finally(() => gifRenameMock.mock.restore());
      try {
        await gifRenameStarted;
        await assert.rejects(() => service.regenerate(id, 2, { ...credentials, prompt: "GIF 编码期间不可重绘" }), /处理中/);
        await assert.rejects(() => service.exportVideo(id, 24), /处理中/);
        await assert.rejects(() => service.exportGif(id, 8, 50, new AbortController().signal), /处理中/);
      } finally { releaseGif(); }
      const relocked = await exporting;
      assert.equal(relocked.gifReady, true, relocked.error);
    }

    const copy = await service.duplicate(id);
    assert.equal(copy.completedFrames, 0);
    assert.equal(copy.frames[1].revision, undefined);
    assert.equal(copy.imageModel, undefined);
    assert.equal((await readFile(join(root, id, "project.json"), "utf8")).includes(credentials.apiKey), false);

    mode = "duplicate";
    await service.regenerate(id, 2, { ...credentials, prompt: "保持第一帧的姿势" }); await service.waitForIdle(id);
    const held = await service.get(id);
    assert.equal(held.status, "complete", held.error);
    assert.equal(held.frames[1].prompt, "保持第一帧的姿势");
    assert.equal(held.frames[1].revision, 2);
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), first);
    assert.equal(held.gifReady, false);
    assert.equal(held.gif, undefined);
    await service.exportVideo(id, 24); await service.waitForIdle(id);
    const reexported = await service.get(id);
    assert.equal(reexported.videoReady, true, reexported.error);
    assert.equal(reexported.video?.frameCount, 3);

    // GIF 同步导出：解码帧数与时长校验通过后才提供下载，参数校验先于编码。
    const gifSignal = new AbortController().signal;
    const gifProject = await service.exportGif(id, 8, 50, gifSignal);
    assert.equal(gifProject.gifReady, true, gifProject.error);
    assert.equal(gifProject.gif?.frameCount, 3);
    await service.gifFile(id);
    await assert.rejects(() => service.exportGif(id, 0, 50, gifSignal), /GIF 帧率/);
    await assert.rejects(() => service.exportGif(id, 51, 50, gifSignal), /GIF 帧率/);
    await assert.rejects(() => service.exportGif(id, 8, 5, gifSignal), /GIF 缩放/);
    await assert.rejects(() => service.exportGif(id, 8, 101, gifSignal), /GIF 缩放/);

    // 所有帧号先校验，按时间顺序重绘。中途失败后只重试尚未完成的帧。
    const batchInput = { ...credentials, prompt: "把背景改为夜晚" };
    const beforeBatch = calls.length;
    await assert.rejects(() => service.regenerateBatch(id, { ...batchInput, indices: [1, 4] }));
    await assert.rejects(() => service.regenerateBatch(id, { ...batchInput, indices: [1, 1] }));
    assert.equal(calls.length, beforeBatch);
    mode = "ok"; nextImage = 1; failAt = beforeBatch + 2;
    await service.regenerateBatch(id, { ...batchInput, indices: [3, 1] });
    await service.waitForIdle(id);
    const partial = await new AnimeService(root).get(id);
    assert.equal(partial.status, "failed");
    assert.match(partial.error, /第 3 帧/);
    assert.deepEqual(partial.frames.map(frame => frame.revision), [1, 2, undefined]);
    assert.equal(partial.videoReady, false);
    assert.match(calls[beforeBatch].body, /第 1 个连续姿态[\s\S]*把背景改为夜晚/);
    assert.match(calls[beforeBatch + 1].body, /第 3 个连续姿态[\s\S]*把背景改为夜晚/);
    assert.notDeepEqual(await readFile(await service.frameFile(id, 1)), first);
    assert.deepEqual(await readFile(await service.frameFile(id, 2)), first);
    assert.deepEqual(await readFile(await service.frameFile(id, 3)), third);

    nextImage = 3;
    await service.regenerateBatch(id, { ...batchInput, indices: [3] });
    await service.waitForIdle(id);
    const finished = await service.get(id);
    assert.equal(finished.status, "complete", finished.error);
    assert.equal(finished.regeneratingFrame, undefined);
    assert.deepEqual(finished.frames.map(frame => frame.revision), [1, 2, 1]);
    assert.notDeepEqual(await readFile(await service.frameFile(id, 3)), third);
  } finally {
    if (id) await service.pause(id);
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await rm(root, { recursive: true, force: true });
  }
});

// 上下文连线使用真实 HTTP 和末帧快照，每个后续片段的改动要求互不覆盖。
test("上下文连线独立保存每段要求，并用于分镜、首帧编辑和重绘", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-context-"));
  const fixtures: Buffer[] = [];
  for (const color of ["red", "green", "blue", "yellow", "purple", "orange"]) {
    const result = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1024x1024`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  const calls: Array<{ url: string; body: Buffer }> = [];
  let imageIndex = 0;
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    calls.push({ url: req.url || "", body: Buffer.concat(chunks) });
    res.setHeader("Content-Type", "application/json");
    if (req.url?.endsWith("chat/completions")) res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "后续片段", consistency: "沿用橙猫与服装", frames: makeFrames(1) }) } }] }));
    else res.end(JSON.stringify({ data: [{ b64_json: fixtures[imageIndex++].toString("base64") }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "context-secret", model: "context-images" };
  const service = new AnimeService(root);
  try {
    const source = await service.importStoryboard({ ...makeManifest(), frameCount: 1, frames: makeFrames(1) });
    await service.generate(source.id, credentials); await service.waitForIdle(source.id);
    const createInput = { prompt: "继续小猫的故事", style: "水彩动画", frameCount: 1, fps: 24, size: "1024x1024", planner: credentials };
    const first = await service.create({ ...createInput, context: { projectId: source.id, instruction: "保持角色，改成跑步" } });
    await service.waitForIdle(first.id);
    const second = await service.create({ ...createInput, context: { projectId: source.id, instruction: "镜头拉近，角色回头" } });
    await service.waitForIdle(second.id);
    const firstContext = (await service.get(first.id)).context;
    assert.equal(firstContext?.projectId, source.id);
    assert.equal(firstContext?.instruction, "保持角色，改成跑步");
    assert.equal((await service.get(second.id)).context?.instruction, "镜头拉近，角色回头");
    const plannerCalls = calls.filter((call) => call.url.endsWith("chat/completions"));
    assert.match(plannerCalls[0].body.toString(), /保持角色，改成跑步/);
    assert.match(plannerCalls[0].body.toString(), /小猫散步|橙猫向右行走/);
    assert.match(plannerCalls[0].body.toString(), /橙猫，固定机位/);
    const snapshot = await readFile(await service.contextFile(first.id));
    assert.deepEqual(snapshot, fixtures[0]);
    const beforeSave = calls.length;
    await service.updateContext(first.id, { projectId: source.id, instruction: "保持橙猫，改成跳跃" });
    assert.equal(calls.length, beforeSave);
    await service.generate(first.id, credentials); await service.waitForIdle(first.id);
    assert.equal(calls.at(-1)?.url, "/v1/images/edits");
    assert.match(calls.at(-1)!.body.toString(), /保持橙猫，改成跳跃/);
    assert.match(calls.at(-1)!.body.toString(), /context.png/);
    assert.ok(calls.at(-1)!.body.includes(snapshot));
    await service.generate(second.id, credentials); await service.waitForIdle(second.id);
    await service.updateContext(first.id, { projectId: source.id, instruction: "把背景改为黄昏，保留服装" });
    assert.equal((await service.get(second.id)).context?.instruction, "镜头拉近，角色回头");
    const copy = await service.duplicate(first.id);
    assert.equal(copy.context?.instruction, "把背景改为黄昏，保留服装");
    assert.deepEqual(await readFile(await service.contextFile(copy.id)), snapshot);
    const next = await service.create({ ...createInput, prompt: "草地尽头准备起跳", context: { projectId: first.id, instruction: "下一段走向河岸" } });
    await service.waitForIdle(next.id);
    assert.match(calls.at(-1)!.body.toString(), /上文剧情：继续小猫的故事/);
    assert.doesNotMatch(calls.at(-1)!.body.toString(), /小猫散步|橙猫向右行走|镜头拉近/);
    await service.updateStoryboard(next.id, { title: "河岸入口", consistency: "保留橙色服装", frames: [{ index: 1, prompt: "开场时左脚先落地" }] });
    await service.generate(next.id, credentials); await service.waitForIdle(next.id);
    assert.match(calls.at(-1)!.body.toString(), /上文剧情：继续小猫的故事/);
    assert.doesNotMatch(calls.at(-1)!.body.toString(), /小猫散步|橙猫向右行走|镜头拉近/);
    const branch = await service.importStoryboard({ ...makeManifest(), prompt: "备用分支沿岸奔跑", title: "沿岸奔跑", frameCount: 1, frames: makeFrames(1) });
    await service.updateContext(branch.id, { projectId: first.id, instruction: "站到路灯下" });
    const farther = await service.importStoryboard({ ...makeManifest(), prompt: "隔段的森林情节", frameCount: 1, frames: makeFrames(1) });
    await service.updateContext(farther.id, { projectId: next.id, instruction: "走入森林" });
    // 上文后来重绘不会改变已复制给下文的末帧快照。
    await service.regenerate(source.id, 1, { ...credentials, prompt: "上文换一个姿态" }); await service.waitForIdle(source.id);
    assert.deepEqual(await readFile(await service.contextFile(first.id)), snapshot);
    assert.match(calls.at(-1)!.body.toString(), /下文剧情：继续小猫的故事/);
    assert.doesNotMatch(calls.at(-1)!.body.toString(), /草地尽头准备起跳/);
    await service.regenerate(first.id, 1, { ...credentials, prompt: "小猫在黄昏跳跃" }); await service.waitForIdle(first.id);
    const redraw = calls.at(-1)!.body;
    assert.match(redraw.toString(), /上文剧情：橙猫向右行走/);
    assert.match(redraw.toString(), /把背景改为黄昏，保留服装/);
    assert.match(redraw.toString(), /下文剧情：草地尽头准备起跳/);
    assert.match(redraw.toString(), /下文开场画面：开场时左脚先落地/);
    assert.match(redraw.toString(), /下文剧情：备用分支沿岸奔跑/);
    assert.doesNotMatch(redraw.toString(), /隔段的森林情节|镜头拉近，角色回头/);
    assert.ok(redraw.includes(snapshot));
    assert.ok(redraw.includes(fixtures[3]));
    const backup = await readFile(await service.archive(first.id));
    assert.ok(backup.includes(Buffer.from("context.png")));
    assert.ok(backup.includes(snapshot));
    await assert.rejects(() => service.updateContext(first.id, { projectId: second.id, instruction: "不可更换已生成片段的上文" }));
    await assert.rejects(() => service.clearContext(first.id));
    await assert.rejects(() => service.updateContext(source.id, { projectId: source.id, instruction: "不能自连" }));
    const draft = await service.importStoryboard({ ...makeManifest(), frameCount: 1, frames: makeFrames(1) });
    await service.updateContext(draft.id, { projectId: source.id, instruction: "先关联，再解除" });
    assert.equal((await service.get(draft.id)).context?.projectId, source.id);
    let allowStoryboardSave!: () => void;
    let storyboardWriting!: () => void;
    const writingStoryboard = new Promise<void>((resolve) => { storyboardWriting = resolve; });
    const releaseStoryboard = new Promise<void>((resolve) => { allowStoryboardSave = resolve; });
    const originalWrite = fileSystem.writeFile;
    let intercept = true;
    // 分镜落盘期间，其他编辑和付费请求必须被同一任务锁拒绝。
    const writeMock = mock.method(fileSystem, "writeFile", async (...args: Parameters<typeof fileSystem.writeFile>) => {
      if (intercept && String(args[0]) === join(root, draft.id, "project.json.tmp")) { intercept = false; storyboardWriting(); await releaseStoryboard; }
      return originalWrite(...args);
    });
    const savingStoryboard = service.updateStoryboard(draft.id, { title: "编辑后的分镜", consistency: "保留橙猫", frames: makeFrames(1) });
    try {
      await writingStoryboard;
      await assert.rejects(() => service.updateContext(draft.id, { projectId: source.id, instruction: "分镜保存中不可写入" }), /处理|保存/);
      await assert.rejects(() => service.generate(draft.id, credentials), /处理/);
    } finally { allowStoryboardSave(); await savingStoryboard; writeMock.mock.restore(); }
    await service.clearContext(draft.id);
    assert.equal((await service.get(draft.id)).context, undefined);
    await assert.rejects(() => service.contextFile(draft.id));
    await assert.rejects(() => service.updateContext(draft.id, { projectId: copy.id, instruction: "上文原画尚未完成" }));
    await assert.rejects(() => service.updateContext(draft.id, { projectId: source.id, instruction: "x".repeat(16001) }));
    assert.equal((await new AnimeService(root).get(first.id)).context?.instruction, "把背景改为黄昏，保留服装");
    assert.equal((await readFile(join(root, first.id, "project.json"), "utf8")).includes(credentials.apiKey), false);
  } finally {
    for (const item of await service.list()) await service.pause(item.id);
    server.closeAllConnections(); await new Promise<void>((resolve) => server.close(() => resolve()));
    await rm(root, { recursive: true, force: true });
  }
});

// 图片请求阻塞时用真实连接验证中止，重启后不自动再次调用模型。
test("暂停会取消当前生图，服务重启不自动恢复付费请求", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-pause-"));
  let requests = 0;
  let imageRequested!: () => void;
  const imageStarted = new Promise<void>((resolve) => { imageRequested = resolve; });
  const server = createServer(async (req, res) => {
    for await (const chunk of req) { /* 完整接收请求，确保中止发生在服务端已收到请求后。 */ }
    requests++;
    if (req.url?.endsWith("chat/completions")) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "暂停验证", consistency: "橙猫，固定机位", frames: makeFrames(2) }) } }] }));
    } else imageRequested();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const credentials = { baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}/v1`, apiKey: "pause-secret", model: "test" };
  try {
    const service = new AnimeService(root);
    const created = await service.create({ prompt: "橙猫散步", frameCount: 2, fps: 240, size: "1536x864", style: "动画", planner: credentials });
    await service.waitForIdle(created.id);
    await service.generate(created.id, credentials);
    await imageStarted;
    const restored = new AnimeService(root);
    assert.equal((await restored.get(created.id)).status, "paused");
    const paused = await service.pause(created.id);
    assert.equal(paused.status, "paused");
    assert.equal(paused.completedFrames, 0);
    assert.equal(requests, 2);
    await assert.rejects(() => service.exportVideo(created.id, 240));
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    // 此目录由本测试以 mkdtemp 创建，只清理本次隔离目录。
    await rm(root, { recursive: true, force: true });
  }
});

// 通过真实本地 HTTP 服务验证请求协议、失败补帧与密钥不落盘。
test("模型失败保留原图，补帧携带首帧与上一帧，重启保留任务", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-test-"));
  const calls: Array<{ url: string; body: string }> = [];
  let failEdit = true;
  const fixtures: Buffer[] = [];
  // 已有 FFmpeg 生成真实 PNG 测试输入，便于随后验证视频实际解码结果。
  for (const color of ["red", "green", "blue"]) {
    const result = await promisify(execFile)(ffmpegBinary(), ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1536x864`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
    fixtures.push(result.stdout);
  }
  let imageIndex = 0;
  // 模拟文字与图片接口，后续图片附加不同元数据，避免复用同一张图。
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = Buffer.concat(chunks).toString();
    calls.push({ url: req.url || "", body });
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/v1/chat/completions") {
      res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ title: "小猫散步", consistency: "橙猫、固定机位、彩色", frames: makeFrames(3) }) } }] }));
    } else if (req.url === "/v1/images/edits" && failEdit) {
      res.statusCode = 429;
      res.end(JSON.stringify({ error: { message: "too many requests" } }));
    } else {
      res.end(JSON.stringify({ data: [{ b64_json: fixtures[imageIndex++].toString("base64") }] }));
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as { port: number };
  const credentials = { baseUrl: `http://127.0.0.1:${address.port}/v1`, apiKey: "secret-anime-test", model: "image-test" };
  try {
    const service = new AnimeService(root);
    const created = await service.create({ prompt: "橙猫向右行走", frameCount: 3, fps: 120, size: "1536x864", style: "日系动画", planner: credentials });
    await service.waitForIdle(created.id);
    assert.equal((await service.get(created.id)).status, "ready");
    await service.generate(created.id, credentials);
    await service.waitForIdle(created.id);
    const failed = await service.get(created.id);
    assert.equal(failed.status, "failed");
    assert.equal(failed.completedFrames, 1);
    failEdit = false;
    await service.generate(created.id, credentials);
    await service.waitForIdle(created.id);
    const finished = await service.get(created.id);
    assert.equal(finished.status, "complete");
    assert.equal(finished.completedFrames, 3);
    assert.equal(calls.filter((call) => call.url.endsWith("generations")).length, 1);
    const edits = calls.filter((call) => call.url.endsWith("edits"));
    assert.match(edits[edits.length - 1].body, /frame-0001.png/);
    assert.match(edits[edits.length - 1].body, /frame-0002.png/);
    assert.equal((await readFile(join(root, created.id, "project.json"), "utf8")).includes(credentials.apiKey), false);
    const restored = new AnimeService(root);
    assert.equal((await restored.get(created.id)).completedFrames, 3);
    await assert.rejects(() => service.get("../secret"));
    // 逐一实测高帧率，核对实际解码结果，而非仅比较传给编码器的参数。
    for (const fps of [60, 120, 240]) {
      await service.exportVideo(created.id, fps);
      await service.waitForIdle(created.id);
      const exported = await service.get(created.id);
      assert.equal(exported.status, "complete", exported.error);
      assert.equal(exported.video?.frameCount, 3);
      assert.equal(exported.video?.fps, fps);
      assert.ok(Math.abs(exported.video!.duration - 3 / fps) < 0.002);
      assert.ok((await readFile(await service.videoFile(created.id))).length > 0);
    }
    const archive = await service.archive(created.id);
    assert.equal((await readFile(archive)).readUInt32LE(0), 0x04034b50);
    await assert.rejects(() => service.exportVideo(created.id, 241));
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    // 仅清理本测试创建且位于系统临时目录的独立目录。
    await rm(root, { recursive: true, force: true });
  }
});
