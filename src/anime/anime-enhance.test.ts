import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFile as read } from "node:fs/promises";
import { AnimeService } from "./anime.service";

// 通过动态加载读取增强模块，模块目录被移除时本测试文件仍可编译。
const { isPng, pngDimensions, resolveFfmpegPath, runTool } = require("../image-enhance/index") as {
  isPng(bytes: Buffer | Uint8Array): boolean;
  pngDimensions(bytes: Buffer | Uint8Array): { width: number; height: number };
  resolveFfmpegPath(explicit?: string): string;
  runTool(command: string, args: string[]): Promise<{ stdout: Buffer; stderr: string }>;
};

// 用本机 FFmpeg 生成真实 PNG，模拟图片模型返回的原画与教师模型返回的高质量目标。
async function fixturePng(file: string, size: string, filter?: string) {
  const [width, height] = size.split("x").map(Number);
  await runTool(resolveFfmpegPath(), ["-y", "-v", "error", "-f", "lavfi", "-i", `testsrc2=size=${width}x${height}:rate=1`, ...(filter ? ["-vf", filter] : []), "-frames:v", "1", file]);
  return read(file);
}

test("图像增强模块状态、预设与训练配置接口", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-enhance-info-"));
  try {
    const service = new AnimeService(root);
    const info = await service.imageEnhanceInfo();
    assert.equal(info.available, true);
    assert.deepEqual(info.presets.map(item => item.id), ["anime", "realistic", "comic", "custom"]);
    assert.deepEqual(info.profiles.filter(item => !item.builtin), []);
    assert.equal(info.dev, true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("生成原画时自动执行本地增强，手动增强保留历史版本", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-enhance-local-"));
  const size = "1024x1024";
  const source = await fixturePng(join(root, "source.png"), size);
  const frames = [
    { index: 1, prompt: "第一帧画面" },
    { index: 2, prompt: "第二帧画面" },
  ];
  const endpoints: string[] = [];
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL) => {
    const url = new URL(String(address));
    endpoints.push(url.pathname);
    if (url.pathname.endsWith("/chat/completions")) {
      return Response.json({ choices: [{ message: { content: JSON.stringify({ title: "增强测试", consistency: "固定角色与机位", frames }) } }] });
    }
    if (url.pathname.endsWith("/images/generations")) {
      return Response.json({ data: [{ b64_json: source.toString("base64") }] });
    }
    if (url.pathname.endsWith("/images/edits")) {
      return Response.json({ data: [{ b64_json: source.toString("base64") }] });
    }
    return new Response("unexpected", { status: 404 });
  });
  const planner = { baseUrl: "https://model.example/v1", apiKey: "test-key", model: "image-test" };
  const service = new AnimeService(root);
  try {
    const created = await service.create({ prompt: "测试增强", style: "动漫", frameCount: 2, fps: 8, size, planner, enhance: { enabled: true, preset: "anime", strength: 80 } });
    await service.waitForIdle(created.id);
    const planned = await service.get(created.id);
    assert.equal(planned.enhance?.enabled, true);
    assert.equal(planned.enhance?.preset, "anime");
    await service.generate(created.id, planner);
    await service.waitForIdle(created.id);
    const done = await service.get(created.id);
    assert.equal(done.status, "complete", done.error);
    assert.equal(done.completedFrames, 2);
    const first = await readFile(join(root, created.id, "frames", "frame-0001.png"));
    assert.ok(isPng(first));
    assert.equal(`${pngDimensions(first).width}x${pngDimensions(first).height}`, size);
    assert.notDeepEqual(first, source, "启用增强后写入的原画应与模型原始输出不同");

    // 关闭增强配置后不会再次改写画面，随后手动增强应产生新版本并保留历史。
    const disabled = await service.updateEnhance(created.id, { enabled: false, preset: "anime", strength: 80 });
    assert.equal(disabled.enhance?.enabled, false);
    await assert.rejects(() => service.enhanceFrames(created.id, { indices: [0] }), /请选择已经生成的原画帧/);
    assert.equal((await service.capabilities()).ffmpeg, true);
    const enhancing = await service.enhanceFrames(created.id, { indices: [2], enhance: { enabled: true, preset: "comic", strength: 70 } });
    assert.equal(enhancing.status, "generating");
    await service.waitForIdle(created.id);
    const enhanced = await service.get(created.id);
    assert.equal(enhanced.status, "complete", enhanced.error);
    assert.equal(enhanced.frames[1].revision, 1);
    assert.equal(enhanced.frames[0].revision, undefined);
    assert.equal(enhanced.enhance?.preset, "comic");
    assert.equal(enhanced.videoReady, false);
    const second = await readFile(join(root, created.id, "frames", "frame-0002.png"));
    assert.ok(isPng(second));
    const historyDir = join(root, created.id, "frames", "history");
    await read(join(historyDir, "frame-0002-v0.png"));
    const quality = await service.frameQuality(created.id, 2);
    assert.equal(quality.current.revision, 1);
    assert.ok(quality.current.metrics.score > 0);
    assert.equal(quality.previous?.revision, 0);
    const overridden = await service.updateFrameEnhance(created.id, 1, { strength: 35, preset: "anime" });
    assert.equal(overridden.frameEnhance?.["1"]?.strength, 35);
    assert.equal(overridden.frameEnhance?.["1"]?.preset, "anime");
    const clearedOverride = await service.updateFrameEnhance(created.id, 1, {});
    assert.equal(clearedOverride.frameEnhance, undefined);
    await assert.rejects(() => service.updateFrameEnhance(created.id, 9, { strength: 35 }), /帧号无效/);
    await assert.rejects(() => service.updateEnhance(created.id, { enabled: true, preset: "bad" }), /图像增强预设/);
    await assert.rejects(() => service.updateEnhance(created.id, { enabled: true, teacherRounds: 99 }), /教师重绘轮数/);
    assert.ok(endpoints.some(item => item.endsWith("/images/generations")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("启用教师模型重绘时按目标分数迭代，并训练可复用的增强配置", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "anime-enhance-teacher-"));
  const size = "1024x1024";
  const source = await fixturePng(join(root, "source.png"), size);
  const teacher = await fixturePng(join(root, "teacher.png"), size, "eq=contrast=1.35:saturation=1.6:brightness=0.04,unsharp=5:5:1.2:5:5:0");
  let editCalls = 0;
  context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL) => {
    const url = new URL(String(address));
    if (url.pathname.endsWith("/chat/completions")) {
      return Response.json({ choices: [{ message: { content: JSON.stringify({ title: "教师增强", consistency: "固定角色", frames: [{ index: 1, prompt: "唯一一帧" }] }) } }] });
    }
    if (url.pathname.endsWith("/images/generations")) return Response.json({ data: [{ b64_json: source.toString("base64") }] });
    if (url.pathname.endsWith("/images/edits")) {
      editCalls++;
      return Response.json({ data: [{ b64_json: teacher.toString("base64") }] });
    }
    return new Response("unexpected", { status: 404 });
  });
  const planner = { baseUrl: "https://model.example/v1", apiKey: "test-key", model: "painter" };
  const service = new AnimeService(root);
  try {
    const created = await service.create({ prompt: "教师增强", style: "二次元插画", frameCount: 1, fps: 8, size, planner });
    await service.waitForIdle(created.id);
    await service.generate(created.id, planner);
    await service.waitForIdle(created.id);
    assert.equal((await service.get(created.id)).status, "complete");

    // 配置两轮迭代且目标分数为 100，确保未达标时会继续重绘。
    await service.updateEnhance(created.id, { enabled: true, preset: "custom", strength: 0, teacher: true, teacherRounds: 2, targetScore: 100 });
    const result = await service.trainEnhance(created.id, { ...planner, indices: [1], prompt: "重绘为高质量二次元成片画面" }, new AbortController().signal);
    assert.equal(editCalls, 2, "目标分数未达到时应执行第二轮教师重绘");
    assert.ok(result.profile.id.startsWith("profile-"));
    assert.equal(result.profile.items, 1);
    assert.ok(result.profile.samples > 0);
    const dataset = join(result.dataset);
    await read(join(dataset, "manifest.json"));
    await read(join(dataset, "low", "pair-0001.png"));
    await read(join(dataset, "high", "pair-0001.png"));

    const info = await service.imageEnhanceInfo();
    assert.equal(info.profiles.filter(item => !item.builtin).length, 1);
    assert.ok(info.profiles.some(item => item.id === result.profile.id && !item.builtin));
    const profileDirectory = join(root, "image-enhance", "profiles", result.profile.id);
    await read(join(profileDirectory, "profile.cube"));
    const profile = JSON.parse(await readFile(join(profileDirectory, "profile.json"), "utf8"));
    assert.equal(profile.version, 1);
    assert.equal(profile.matrix.length, 3);
    assert.equal(profile.bias.length, 3);
    const exported = await service.exportEnhanceProfile(result.profile.id);
    assert.equal(exported.version, 1);
    assert.ok(exported.cube.includes(`LUT_3D_SIZE ${profile.lutSize}`));
    const imported = await service.importEnhanceProfile(exported);
    assert.ok(imported.profile.id.startsWith("imported-"));
    assert.ok(imported.profile.id !== result.profile.id);
    assert.ok(imported.info.profiles.some(item => item.id === imported.profile.id && !item.builtin));
    const renamed = await service.updateEnhanceProfile(imported.profile.id, { label: "导入增强配置", description: "跨设备复用" });
    assert.ok(renamed.profiles.some(item => item.id === imported.profile.id && item.label === "导入增强配置" && item.description === "跨设备复用"));
    const reExported = await service.exportEnhanceProfile(imported.profile.id);
    const reExportedProfile = reExported.profile as { label?: string; id?: string };
    assert.equal(reExportedProfile.label, "导入增强配置");
    assert.equal(reExportedProfile.id, imported.profile.id);
    await assert.rejects(() => service.importEnhanceProfile({ version: 1 }), /缺少 profile 或 cube/);
    await assert.rejects(() => service.updateEnhanceProfile("missing-profile", { label: "不存在" }), /配置不存在/);
    await service.removeEnhanceProfile(imported.profile.id);
    assert.equal((await service.imageEnhanceInfo()).profiles.some(item => item.id === imported.profile.id), false);

    // 使用训练配置增强已有原画，验证 LUT 进入滤镜流程并保持画幅尺寸。
    await service.enhanceFrames(created.id, { indices: [1], enhance: { enabled: true, preset: "anime", strength: 60, profile: result.profile.id } });
    // 后台增强期间再次提交会被任务锁拒绝，避免并发改写同一帧。
    await assert.rejects(() => service.enhanceFrames(created.id, { indices: [1], enhance: { enabled: true, teacher: true } }), /任务仍在处理中|当前模型连接/);
    await service.waitForIdle(created.id);
    const enhanced = await service.get(created.id);
    assert.equal(enhanced.status, "complete", enhanced.error);
    assert.equal(enhanced.frames[0].revision, 1);
    const after = await readFile(join(root, created.id, "frames", "frame-0001.png"));
    assert.equal(`${pngDimensions(after).width}x${pngDimensions(after).height}`, size);

    const afterRemove = await service.removeEnhanceProfile(result.profile.id);
    assert.deepEqual(afterRemove.profiles.filter(item => !item.builtin), []);
    assert.equal(afterRemove.profiles.some(item => item.id === result.profile.id), false);
    await service.enhanceFrames(created.id, { indices: [1], enhance: { enabled: true, profile: result.profile.id } });
    await service.waitForIdle(created.id);
    const missingProfile = await service.get(created.id);
    assert.equal(missingProfile.status, "failed");
    assert.match(missingProfile.error, /配置不存在/);
    await assert.rejects(() => service.removeEnhanceProfile("../escape"), /配置编号无效/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("自动训练入口仅在开发环境开放", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-enhance-dev-guard-"));
  const previousNodeEnv = process.env.NODE_ENV;
  const previousPackaged = process.env.ANIME_PACKAGED;
  try {
    delete process.env.NODE_ENV;
    if (previousPackaged === undefined) delete process.env.ANIME_PACKAGED; else process.env.ANIME_PACKAGED = previousPackaged;
    const service = new AnimeService(root);
    assert.equal(service.devEnhanceTrainingEnabled(), true);
    assert.equal((await service.imageEnhanceInfo()).dev, true);
    process.env.NODE_ENV = "production";
    assert.equal(service.devEnhanceTrainingEnabled(), false);
    assert.equal((await service.imageEnhanceInfo()).dev, false);
    await assert.rejects(
      () => service.devTrainEnhance({ baseUrl: "https://model.example/v1", apiKey: "test-key", model: "gpt-6.3-astra" }, new AbortController().signal),
      /仅开发环境支持自动训练/,
    );
    delete process.env.NODE_ENV;
    process.env.ANIME_PACKAGED = "1";
    assert.equal(service.devEnhanceTrainingEnabled(), false);
    await assert.rejects(
      () => service.devTrainEnhance({ baseUrl: "https://model.example/v1", apiKey: "test-key", model: "gpt-6.3-astra" }, new AbortController().signal),
      /仅开发环境支持自动训练/,
    );
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousNodeEnv;
    if (previousPackaged === undefined) delete process.env.ANIME_PACKAGED; else process.env.ANIME_PACKAGED = previousPackaged;
    await rm(root, { recursive: true, force: true });
  }
});
