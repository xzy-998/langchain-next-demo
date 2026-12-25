/**
 * 应用图标生成脚本：纯 Node 实现，不依赖任何第三方库或设计素材。
 * 通过逐像素距离场绘制深青底色、金色屏幕环、播放三角与时间线进度条的像素图标，
 * 输出：
 *   - build/icon.png   512×512 主图标（Linux / macOS 打包与文档展示）
 *   - build/icon.ico   多尺寸 Windows 图标（16~128 为 BMP 条目，256 为 PNG 条目）
 *   - public/favicon.png 64×64 网页图标
 * 运行：npm run icon
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = resolve(root, 'build');
const publicDir = resolve(root, 'public');
mkdirSync(buildDir, { recursive: true });
mkdirSync(publicDir, { recursive: true });

// ---------------- 数学与颜色工具 ----------------

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** 圆角矩形的有符号距离：矩形内为负，外部为正 */
function sdRoundBox(px, py, hw, hh, r) {
  const qx = Math.abs(px) - (hw - r);
  const qy = Math.abs(py) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

/** 播放三角（左上、左下、右侧三个顶点）的有符号距离：三条半平面取最大值再内缩圆角 */
function sdPlayTriangle(px, py) {
  const left = -0.075 - px;
  const top = (px + 0.075) * 0.103 - (py + 0.158) * 0.213;
  const bottom = (px + 0.075) * 0.103 + (py - 0.048) * 0.213;
  const edgeLength = Math.hypot(0.103, 0.213);
  return Math.max(left, top / edgeLength, bottom / edgeLength) - 0.026;
}

// ---------------- 图标画面 ----------------

const BG_INNER = [20, 62, 58];
const BG_OUTER = [5, 14, 14];
const BG_TOP_LIGHT = [28, 80, 72];
const GOLD_LIGHT = [255, 228, 152];
const GOLD_MAIN = [244, 183, 64];
const GOLD_DEEP = [212, 138, 26];
const TEAL_LIGHT = [99, 214, 199];
const TEAL_DEEP = [38, 148, 135];
const CREAM = [255, 248, 226];

/** 采样设计坐标（nx、ny ∈ [-0.5, 0.5]）处的颜色，返回 [r, g, b, a]（0~255） */
function sampleColor(nx, ny) {
  // 圆角方形底板之外透明
  const bg = sdRoundBox(nx, ny, 0.5, 0.5, 0.115);
  if (bg > 0) return [0, 0, 0, 0];

  // 底色：深青径向渐变 + 顶部微亮
  const radial = clamp(Math.hypot(nx * 0.95, (ny + 0.03) * 1.08) / 0.72, 0, 1);
  let c = mixRgb(BG_INNER, BG_OUTER, Math.pow(radial, 0.85));
  c = mixRgb(c, BG_TOP_LIGHT, clamp(0.42 - (ny + 0.5) * 0.9, 0, 0.42));

  // 舞台屏幕：圆角矩形金色描边环
  const screenY = ny + 0.055;
  const screenD = sdRoundBox(nx, screenY, 0.3, 0.205, 0.075);
  const ringHalf = 0.034;

  // 屏幕环的环境光晕
  const ringGlow = Math.exp(-Math.max(0, Math.abs(screenD) - ringHalf) * 7.5);
  c = mixRgb(c, GOLD_MAIN, ringGlow * 0.26);

  // 底部时间线进度条：轨道、已填充进度与金色滑块
  const barY = 0.315;
  const trackD = sdRoundBox(nx, ny - barY, 0.22, 0.03, 0.03);
  const knobX = 0.07;
  const knobD = Math.hypot(nx - knobX, ny - barY) - 0.052;
  const barGlow = Math.exp(-Math.max(0, Math.min(trackD, knobD)) * 12);
  c = mixRgb(c, TEAL_LIGHT, barGlow * 0.16);
  if (trackD < 0) {
    const fillT = clamp((nx + 0.22) / (knobX + 0.22), 0, 1);
    c = nx <= knobX ? mixRgb(TEAL_LIGHT, TEAL_DEEP, fillT) : [46, 36, 16];
  }
  if (knobD < 0) {
    const kt = clamp((nx - knobX + 0.052) / 0.104, 0, 1);
    c = mixRgb(CREAM, GOLD_MAIN, 0.25 + kt * 0.7);
  }
  const knobHalo = Math.exp(-Math.max(0, knobD) * 9) * 0.3;
  c = mixRgb(c, GOLD_MAIN, knobHalo);

  // 中央播放三角：暖色渐变与内发光
  const triD = sdPlayTriangle(nx, ny);
  const triGlow = Math.exp(-Math.max(0, triD) * 9);
  c = mixRgb(c, [255, 188, 84], triGlow * 0.34);
  if (triD < 0) {
    const gx = clamp((nx + 0.075) / 0.213, 0, 1);
    const gy = clamp((ny + 0.158) / 0.206, 0, 1);
    let fill = mixRgb([255, 250, 228], [255, 168, 52], clamp(gx * 0.85 + gy * 0.25, 0, 1));
    fill = mixRgb(fill, [255, 255, 246], clamp(0.62 - Math.hypot(nx + 0.02, ny + 0.09) * 3.4, 0, 0.62) * 0.7);
    c = fill;
  }

  // 屏幕描边环：自上而下的金色渐变与左上高光
  if (Math.abs(screenD) < ringHalf) {
    const ty = clamp((screenY + 0.205) / 0.41, 0, 1);
    let ring = mixRgb(GOLD_LIGHT, GOLD_DEEP, ty);
    const hl = clamp(1 - Math.hypot(nx + 0.17, screenY + 0.16) / 0.34, 0, 1);
    ring = mixRgb(ring, [255, 250, 232], hl * 0.42);
    c = ring;
  }

  // 底板圆角边缘的细微高光
  if (bg > -0.014) {
    c = mixRgb(c, [255, 255, 255], 0.08 * (1 - Math.abs(bg) / 0.014));
  }

  return [c[0], c[1], c[2], 255];
}

/** 渲染指定边长 RGBA 像素（上限 1024，3×3 超采样抗锯齿） */
function renderPixels(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const ss = 3;
  const inv = 1 / (ss * ss);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const px = (x + (sx + 0.5) / ss) / size - 0.5;
          const py = (y + (sy + 0.5) / ss) / size - 0.5;
          const col = sampleColor(px, py);
          const w = col[3] / 255;
          r += col[0] * w;
          g += col[1] * w;
          b += col[2] * w;
          a += w;
        }
      }
      const off = (y * size + x) * 4;
      if (a > 0) {
        pixels[off] = clamp(Math.round(r / a), 0, 255);
        pixels[off + 1] = clamp(Math.round(g / a), 0, 255);
        pixels[off + 2] = clamp(Math.round(b / a), 0, 255);
        pixels[off + 3] = clamp(Math.round((a * inv) * 255), 0, 255);
      }
    }
  }
  return pixels;
}

// ---------------- PNG 与 ICO 编码 ----------------

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let value = n;
  for (let k = 0; k < 8; k += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  CRC_TABLE[n] = value >>> 0;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

/** 将 RGBA 像素编码为 PNG */
function encodePng(size, pixels) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * stride] = 0;
    pixels.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/** 将 RGBA 像素编码为 ICO 内的 32 位 BMP 条目（自下而上的 BGRA 与全零 AND 掩码） */
function encodeBmpEntry(size, pixels) {
  const header = Buffer.alloc(40);
  header.writeUInt32LE(40, 0);
  header.writeInt32LE(size, 4);
  header.writeInt32LE(size * 2, 8);
  header.writeUInt16LE(1, 12);
  header.writeUInt16LE(32, 14);
  header.writeUInt32LE(0, 16);
  header.writeUInt32LE(size * size * 4, 20);
  const xor = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const src = (y * size + x) * 4;
      const dst = ((size - 1 - y) * size + x) * 4;
      xor[dst] = pixels[src + 2];
      xor[dst + 1] = pixels[src + 1];
      xor[dst + 2] = pixels[src];
      xor[dst + 3] = pixels[src + 3];
    }
  }
  const maskRow = Math.ceil(size / 32) * 4;
  const andMask = Buffer.alloc(maskRow * size, 0);
  return Buffer.concat([header, xor, andMask]);
}

/** 将多个尺寸条目组装为 ICO 文件 */
function encodeIco(entries) {
  const count = entries.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const directory = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  entries.forEach((entry, index) => {
    const base = index * 16;
    directory[base] = entry.size >= 256 ? 0 : entry.size;
    directory[base + 1] = entry.size >= 256 ? 0 : entry.size;
    directory.writeUInt16LE(1, base + 4);
    directory.writeUInt16LE(32, base + 6);
    directory.writeUInt32LE(entry.data.length, base + 8);
    directory.writeUInt32LE(offset, base + 12);
    offset += entry.data.length;
  });
  return Buffer.concat([header, directory, ...entries.map((entry) => entry.data)]);
}

// ---------------- 输出图标文件 ----------------

const png512 = encodePng(512, renderPixels(512));
writeFileSync(resolve(buildDir, 'icon.png'), png512);

const icoEntries = [16, 24, 32, 48, 64, 128].map((size) => ({
  size,
  data: encodeBmpEntry(size, renderPixels(size)),
}));
icoEntries.push({ size: 256, data: encodePng(256, renderPixels(256)) });
const ico = encodeIco(icoEntries);
writeFileSync(resolve(buildDir, 'icon.ico'), ico);

const favicon = encodePng(64, renderPixels(64));
writeFileSync(resolve(publicDir, 'favicon.png'), favicon);

console.log(
  `[pixi-lowcode] 已生成应用图标：build/icon.png ${png512.length} 字节，build/icon.ico ${ico.length} 字节，public/favicon.png ${favicon.length} 字节`,
);
