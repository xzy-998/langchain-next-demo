import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { AnimeService } from "./anime.service";
import { validateStoryboard } from "./anime.types";

// 构造少量分镜，验证模型返回的序号和完整性。
const makeFrames = (count: number) => Array.from({ length: count }, (_, index) => ({ index: index + 1, prompt: `小猫向右行走，第 ${index + 1} 个连续姿态` }));

test("拒绝缺帧、重复序号和空提示词的分镜", () => {
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫，固定机位", frames: makeFrames(1) }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: "走" }, { index: 1, prompt: "走" }] }, 2));
  assert.throws(() => validateStoryboard({ title: "行走", consistency: "橙猫", frames: [{ index: 1, prompt: " " }] }, 1));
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
    const result = await promisify(execFile)(process.env.ANIME_FFMPEG_PATH || "ffmpeg", ["-v", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1536x864`, "-frames:v", "1", "-threads", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1"], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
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
