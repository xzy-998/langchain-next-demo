import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const size = 256;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'build');
mkdirSync(outDir, { recursive: true });

// 计算 PNG 与 ICO 所需的 CRC32 校验值。
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

const raw = Buffer.alloc((size * 4 + 1) * size);
for (let y = 0; y < size; y += 1) {
  raw[y * (size * 4 + 1)] = 0;
  for (let x = 0; x < size; x += 1) {
    const nx = (x + 0.5) / size - 0.5;
    const ny = (y + 0.5) / size - 0.5;
    const dist = Math.hypot(nx, ny);
    const diamond = Math.abs(nx) + Math.abs(ny);
    const glow = Math.max(0, 1 - dist * 1.7);
    let r = 8 + glow * 26;
    let g = 13 + glow * 30;
    let b = 26 + glow * 52;
    if (diamond < 0.62) {
      const edge = Math.min(1, (0.62 - diamond) * 24);
      r = 26 + edge * 26;
      g = 18 + edge * 12;
      b = 16 + edge * 8;
    }
    if (diamond > 0.54 && diamond < 0.62) {
      const fade = Math.min(1, (0.62 - diamond) * 30, (diamond - 0.54) * 30);
      r = 244; g = 205; b = 112;
      r = r * fade + 30 * (1 - fade);
      g = g * fade + 20 * (1 - fade);
      b = b * fade + 18 * (1 - fade);
    }
    const inner = Math.abs(nx) + Math.abs(ny * 1.12);
    if (inner < 0.38) {
      const core = Math.max(0, 1 - inner / 0.38);
      r = 255;
      g = 120 + core * 110;
      b = 52 + core * 40;
    }
    if (inner < 0.2) {
      const core = Math.max(0, 1 - inner / 0.2);
      r = 255;
      g = 214 + core * 30;
      b = 130 + core * 85;
    }
    if (dist < 0.06) {
      r = 255; g = 248; b = 224;
    }
    const offset = y * (size * 4 + 1) + 1 + x * 4;
    raw[offset] = Math.max(0, Math.min(255, Math.round(r)));
    raw[offset + 1] = Math.max(0, Math.min(255, Math.round(g)));
    raw[offset + 2] = Math.max(0, Math.min(255, Math.round(b)));
    raw[offset + 3] = 255;
  }
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(size, 0);
ihdr.writeUInt32BE(size, 4);
ihdr[8] = 8;
ihdr[9] = 6;
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const ico = Buffer.alloc(22 + png.length);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 0;
ico[7] = 0;
ico[8] = 0;
ico[9] = 0;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png.length, 14);
ico.writeUInt32LE(22, 18);
png.copy(ico, 22);

writeFileSync(resolve(outDir, 'icon.png'), png);
writeFileSync(resolve(outDir, 'icon.ico'), ico);
console.log(`icon.png ${png.length} bytes, icon.ico ${ico.length} bytes`);
