import { strict as assert } from "node:assert";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localRawDimensions } from "./anime.service";
import { LocalDiffusionService } from "./local-diffusion.service";
import { animeSizes } from "./anime.types";

test("本地扩散原始尺寸满足 64 倍数、构图比例与内存上限", () => {
  for (const size of animeSizes) {
    const [targetWidth, targetHeight] = size.split("x").map(Number);
    const raw = localRawDimensions(size);
    assert.equal(raw.width % 64, 0, `${size} 宽须为 64 的倍数`);
    assert.equal(raw.height % 64, 0, `${size} 高须为 64 的倍数`);
    assert.ok(raw.width <= 448 && raw.height <= 448, `${size} 原始尺寸过大: ${raw.width}x${raw.height}`);
    assert.ok(raw.width * raw.height <= 210000, `${size} 原始像素面积过大: ${raw.width * raw.height}`);
    assert.ok(Math.abs(raw.width / raw.height - targetWidth / targetHeight) < 0.05, `${size} 构图比例偏差过大`);
  }
  assert.deepEqual(localRawDimensions("1536x864"), { width: 448, height: 256 });
  assert.deepEqual(localRawDimensions("864x1536"), { width: 256, height: 448 });
  assert.deepEqual(localRawDimensions("1024x1024"), { width: 448, height: 448 });
  assert.deepEqual(localRawDimensions("1536x1024"), { width: 384, height: 256 });
});

test("本地扩散生成在调用模型前拒绝非 64 倍数尺寸", async () => {
  const root = await mkdtemp(join(tmpdir(), "anime-local-layout-"));
  try {
    const local = new LocalDiffusionService(root);
    await assert.rejects(local.generate({ prompt: "test", width: 448, height: 288, outFile: join(root, "frame.png") }), /64/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
