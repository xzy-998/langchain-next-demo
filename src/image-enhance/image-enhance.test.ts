import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  analyzeRgbQuality, autoTrainEnhanceProfile, buildCubeLut, buildFilterGraph, createHtmlTeacher, createOpenAiImageEditor, embedBuiltinEnhanceProfile, enhanceImage, findBuiltinEnhanceProfile, isPng, listBuiltinEnhanceProfiles, pngDimensions, scoreImageBytes,
  resolveEnhanceValues, resolveFfmpegPath, runExternalEnhancer, runTool,
  trainEnhanceProfile, writeEnhanceDataset,
} from "./index";

async function makePng(file: string, source: string, width = 64, height = 64, filter?: string) {
  const args = ["-y", "-v", "error", "-f", "lavfi", "-i", source, ...(filter ? ["-vf", filter] : []), "-frames:v", "1", file];
  await runTool(resolveFfmpegPath(), args);
  return readFile(file);
}

test("预设参数按强度缩放并生成对应 FFmpeg 滤镜链", () => {
  const values = resolveEnhanceValues({ preset: "anime", strength: 100 });
  assert.equal(values.preset, "anime");
  assert.equal(values.sharpen, 1);
  assert.ok(values.contrast > 1 && values.saturation > 1);
  const half = resolveEnhanceValues({ preset: "anime", strength: 50 });
  assert.ok(half.sharpen < values.sharpen && half.sharpen > 0);
  assert.equal(resolveEnhanceValues({ preset: "anime", strength: 500 }).strength, 100);
  assert.equal(resolveEnhanceValues({ preset: "unknown" as never }).preset, "anime");

  const graph = buildFilterGraph({ preset: "anime", strength: 100, width: 128, height: 72 });
  assert.match(graph, /hqdn3d=/);
  assert.match(graph, /eq=contrast=/);
  assert.match(graph, /vibrance=/);
  assert.match(graph, /scale=128:72:flags=lanczos/);
  assert.match(graph, /pad=128:72/);
  assert.match(graph, /unsharp=/);
  assert.match(graph, /cas=/);
  assert.doesNotMatch(graph, /noise=/);
  assert.match(buildFilterGraph({ preset: "comic", strength: 100 }), /noise=/);
  assert.equal(buildFilterGraph({ preset: "custom" }, undefined), "");
  assert.match(buildFilterGraph({ preset: "anime", upscale: 2, strength: 30 }), /scale=iw\*2:ih\*2/);
  assert.match(buildFilterGraph({ preset: "anime" }, "trained.cube"), /lut3d=file=trained\.cube/);
});

test("本地 FFmpeg 增强保持尺寸并输出有效 PNG，可指定目标尺寸与放大", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-run-"));
  try {
    const source = await makePng(join(root, "source.png"), "testsrc2=size=64x64:rate=1");
    const result = await enhanceImage(source, { preset: "anime", strength: 90 });
    assert.deepEqual(result.stages, ["ffmpeg"]);
    assert.ok(isPng(result.bytes));
    assert.equal(result.size, "64x64");
    assert.ok(result.filterGraph.includes("hqdn3d="));
    assert.notDeepEqual(result.bytes, source);
    assert.ok(result.bytes.length > 100);

    const resized = await enhanceImage(source, { preset: "realistic", strength: 60, width: 48, height: 32 });
    assert.equal(resized.size, "48x32");
    const scaled = await enhanceImage(source, { preset: "anime", strength: 40, upscale: 2 });
    assert.equal(scaled.size, "128x128");
    const original = await enhanceImage(source, { preset: "custom" });
    assert.equal(original.stages.length, 1);
    assert.deepEqual(original.bytes, source);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("外部增强命令通过占位符读写临时文件并校验 PNG", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-command-"));
  try {
    const source = await makePng(join(root, "source.png"), "testsrc2=size=32x32:rate=1");
    const script = "const fs=require('fs');const src=process.argv[1];const out=process.argv[2];const b=fs.readFileSync(src);fs.writeFileSync(out,b);";
    const output = await runExternalEnhancer(source, { command: process.execPath, args: ["-e", script, "{input}", "{output}"] }, {
      width: 32, height: 32, scale: 1, preset: "anime",
    });
    assert.ok(isPng(output));
    assert.deepEqual(output, source);
    await assert.rejects(() => runExternalEnhancer(source, { command: process.execPath, args: ["-e", "process.exit(2)", "{input}", "{output}"] }, {
      width: 32, height: 32, scale: 1, preset: "anime",
    }), /退出码 2/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("教师模型训练保存配对数据，训练出 LUT 配置并可用于增强", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-train-"));
  try {
    const low = await makePng(join(root, "low.png"), "testsrc2=size=48x48:rate=1");
    const highA = await makePng(join(root, "high-a.png"), "testsrc2=size=48x48:rate=1", 48, 48, "eq=contrast=1.25:saturation=1.4:brightness=0.05,unsharp=5:5:1.0:5:5:0");
    const highB = await makePng(join(root, "high-b.png"), "testsrc2=size=48x48:rate=1", 48, 48, "eq=contrast=1.25:saturation=1.4:brightness=0.05,unsharp=5:5:1.0:5:5:0");
    const targets = [highA, highB];
    let calls = 0;
    const datasetDir = join(root, "dataset");
    const manifest = await writeEnhanceDataset({
      images: [{ bytes: low }, { bytes: low }], outputDir: datasetDir, prompt: "提升画质",
      teacher: async (input, request) => {
        calls++;
        assert.ok(isPng(input));
        assert.equal(request.prompt, "提升画质");
        assert.equal(request.size, "48x48");
        return targets[calls - 1];
      },
    });
    assert.equal(calls, 2);
    assert.equal(manifest.version, 1);
    assert.equal(manifest.items.length, 2);
    assert.ok(isPng(await readFile(join(datasetDir, manifest.items[0].low))));
    assert.ok(isPng(await readFile(join(datasetDir, manifest.items[0].high))));

    const profilesRoot = join(root, "profiles");
    const summary = await trainEnhanceProfile(datasetDir, join(profilesRoot, "profile-001"), { id: "profile-001", sampleSize: 32 });
    assert.equal(summary.id, "profile-001");
    assert.equal(summary.items, 2);
    assert.ok(summary.samples >= 2 * 32 * 32);
    const profile = JSON.parse(await readFile(summary.profileFile, "utf8"));
    assert.equal(profile.version, 1);
    assert.equal(profile.lutSize, 17);
    assert.equal(profile.matrix.length, 3);
    assert.equal(profile.bias.length, 3);
    // 教师目标提高了对比和亮度，拟合出的映射应对输入有明显响应且保持合理范围。
    assert.ok(profile.matrix.flat().some((value: number) => Math.abs(value) > 0.1));
    assert.ok(profile.sharpen >= 0 && profile.sharpen <= 1.2);
    const cube = await readFile(summary.lutFile, "utf8");
    assert.match(cube, /LUT_3D_SIZE 17/);
    assert.equal(cube.trim().split("\n").length, 2 + 17 * 17 * 17);
    assert.equal(buildCubeLut(profile.matrix, profile.bias, 3).trim().split("\n").length, 2 + 27);

    const trained = await enhanceImage(low, { preset: "anime", strength: 70, profile: summary.directory });
    assert.ok(isPng(trained.bytes));
    assert.match(trained.filterGraph, /lut3d=file=trained\.cube/);
    assert.equal(trained.size, "48x48");
    const directCube = await enhanceImage(low, { preset: "custom", profile: summary.lutFile });
    assert.equal(pngDimensions(directCube.bytes).width, 48);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("OpenAI 兼容教师适配器可解析图片接口返回的 PNG", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-teacher-"));
  try {
    const source = await makePng(join(root, "source.png"), "color=c=0x336699:size=32x32:rate=1", 32, 32);
    let capturedBody: FormData | undefined;
    context.mock.method(globalThis, "fetch", async (address: RequestInfo | URL, options?: RequestInit) => {
      assert.equal(String(address), "https://image.example/v1/images/edits");
      assert.equal((options?.headers as Record<string, string>).Authorization, "Bearer secret-key");
      capturedBody = options?.body as FormData;
      return new Response(JSON.stringify({ data: [{ b64_json: source.toString("base64") }] }), { status: 200 });
    });
    const editor = createOpenAiImageEditor({ baseUrl: "https://image.example/v1/", apiKey: "secret-key", model: "painter", imageApi: "images" });
    const result = await editor(source, { input: source, name: "frame-0001.png", prompt: "提升画质", size: "32x32" });
    assert.ok(isPng(result));
    assert.equal(capturedBody?.get("model"), "painter");
    assert.equal(capturedBody?.get("prompt"), "提升画质");
    assert.equal(capturedBody?.get("size"), "32x32");
    await assert.rejects(() => editor(source, { input: source, prompt: "x", size: "32x32", signal: AbortSignal.abort(new Error("已取消")) }), /已取消/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("增强失败时清理临时目录并保留原始错误", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-error-"));
  try {
    await assert.rejects(() => enhanceImage(Buffer.from("not png"), { preset: "anime" }), /不是有效的 PNG/);
    const source = await makePng(join(root, "source.png"), "testsrc2=size=16x16:rate=1", 16, 16);
    await assert.rejects(() => enhanceImage(source, { preset: "anime", ffmpegPath: join(root, "missing-ffmpeg.exe") }), /找不到可执行文件/);
    await writeFile(join(root, "keep.png"), source);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("画质评分能区分单调画面与细节画面，并按目标分数迭代重绘", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-quality-"));
  try {
    const flat = await makePng(join(root, "flat.png"), "color=c=0x808080:size=64x64:rate=1", 64, 64);
    const detailed = await makePng(join(root, "detailed.png"), "testsrc2=size=64x64:rate=1");
    const flatScore = await scoreImageBytes(flat);
    const detailedScore = await scoreImageBytes(detailed);
    assert.ok(flatScore.score < detailedScore.score, JSON.stringify({ flat: flatScore, detailed: detailedScore }));
    assert.ok(flatScore.score >= 0 && detailedScore.score <= 100);
    const rgb = Buffer.from([200, 40, 60, 30, 180, 90, 60, 90, 230, 240, 230, 180]);
    const analyzed = analyzeRgbQuality(rgb, 2, 2);
    assert.ok(analyzed.score > 0);
    assert.equal(analyzed.width, 2);

    const source = await makePng(join(root, "source.png"), "testsrc2=size=32x32:rate=1", 32, 32);
    let calls = 0;
    const scores: string[] = [];
    const exhausted = await enhanceImage(source, {
      preset: "custom", iterations: 4, targetScore: 100,
      teacher: async (input) => { calls++; return input; },
      onIteration: (round, score) => scores.push(round + ":" + score),
    });
    assert.equal(calls, 4);
    assert.equal(exhausted.stages[0], "teacher");
    assert.ok(scores.length === 4 && scores[0].startsWith("1:"));
    calls = 0;
    await enhanceImage(source, {
      preset: "custom", iterations: 5, targetScore: 0,
      teacher: async (input) => { calls++; return input; },
    });
    assert.equal(calls, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("自动训练入口保存配对数据、训练配置并写入内置注册表", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-auto-train-"));
  try {
    const low = await makePng(join(root, "low.png"), "testsrc2=size=48x48:rate=1");
    const high = await makePng(join(root, "high.png"), "testsrc2=size=48x48:rate=1", 48, 48, "eq=contrast=1.3:saturation=1.5:brightness=0.04,unsharp=5:5:1.0:5:5:0");
    let calls = 0;
    const result = await autoTrainEnhanceProfile({
      images: [{ bytes: low }, { bytes: low }], model: "fake-teacher", outputDir: join(root, "out"),
      datasetDir: join(root, "dataset"), profileId: "builtin-test", samples: 2, concurrency: 2,
      teacher: async () => { calls++; return high; },
    });
    assert.equal(calls, 2);
    assert.equal(result.profile.id, "builtin-test");
    assert.equal(result.manifest.items.length, 2);
    assert.match(result.cube, /LUT_3D_SIZE 17/);
    const profile = JSON.parse(await readFile(result.profile.profileFile, "utf8"));
    const builtin = {
      id: "builtin-test", label: "测试配置", description: result.profile.description,
      createdAt: result.profile.createdAt, items: result.profile.items, samples: result.profile.samples,
      lutSize: profile.lutSize, matrix: profile.matrix, bias: profile.bias, sharpen: profile.sharpen, denoise: profile.denoise, cube: result.cube,
    };
    const embedded = await embedBuiltinEnhanceProfile(join(root, "models"), builtin);
    assert.match(await readFile(embedded.registryFile, "utf8"), /builtin-test/);
    assert.match(await readFile(embedded.codeFile, "utf8"), /BuiltinEnhanceProfile/);
    assert.ok(findBuiltinEnhanceProfile("builtin-test"));
    assert.ok(listBuiltinEnhanceProfiles().some(item => item.id === "builtin-test" && item.builtin === true));
    const enhanced = await enhanceImage(low, { preset: "custom", profile: "builtin-test" });
    assert.match(enhanced.filterGraph, /lut3d=file=trained.cube/);
    assert.equal(enhanced.size, "48x48");
    const prefixed = await enhanceImage(low, { preset: "custom", profile: "builtin:builtin-test" });
    assert.match(prefixed.filterGraph, /lut3d=file=trained.cube/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("教师模型输出被长度截断或 HTML 未闭合时拒绝写入", async () => {
  const root = await mkdtemp(join(tmpdir(), "image-enhance-teacher-check-"));
  try {
    const source = await makePng(join(root, "source.png"), "testsrc2=size=64x64:rate=1", 64, 64);
    const teacherWith = (body: string) => createHtmlTeacher({
      baseUrl: "http://example.invalid/v1", apiKey: "test-key", model: "gpt-test",
      width: 64, height: 64, referenceImages: [],
      fetchImpl: async () => new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } }),
    });
    const truncated = 'data: {"choices":[{"delta":{"content":"<html><body>"},"finish_reason":"length"}]}\n\ndata: [DONE]\n\n';
    await assert.rejects(() => teacherWith(truncated)(source, { input: source, prompt: "x", size: "64x64" }), /长度上限被截断/);
    const unclosed = 'data: {"choices":[{"delta":{"content":"<html><body><div></div>"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n';
    await assert.rejects(() => teacherWith(unclosed)(source, { input: source, prompt: "x", size: "64x64" }), /缺少 <\/html>/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
