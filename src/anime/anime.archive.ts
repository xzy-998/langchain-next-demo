import { open, stat } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

// 为原图 ZIP 计算标准 CRC32，无需引入压缩依赖，PNG 本身已压缩。
function crc32(bytes: Buffer) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// 顺序写入无压缩 ZIP，每次只读取一个文件，原图较多时不把整包载入内存。
export async function writeFrameArchive(output: string, entries: Array<{ name: string; path: string }>) {
  const sizes = await Promise.all(entries.map(async (entry) => (await stat(entry.path)).size));
  if (sizes.reduce((sum, size) => sum + size, 0) > 0xffffffff - 1024 * 1024) throw new Error("原图包超过 ZIP32 大小限制，请直接从任务目录读取原图");
  const archive = await open(output, "w");
  const directory: Buffer[] = [];
  let offset = 0;
  try {
    for (const entry of entries) {
      const input = await open(entry.path, "r");
      let bytes: Buffer;
      try { bytes = await input.readFile(); } finally { await input.close(); }
      const name = Buffer.from(entry.name);
      const crc = crc32(bytes);
      const header = Buffer.alloc(30);
      header.writeUInt32LE(0x04034b50, 0); header.writeUInt16LE(20, 4);
      header.writeUInt32LE(crc, 14); header.writeUInt32LE(bytes.length, 18); header.writeUInt32LE(bytes.length, 22); header.writeUInt16LE(name.length, 26);
      const central = Buffer.alloc(46);
      central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6);
      central.writeUInt32LE(crc, 16); central.writeUInt32LE(bytes.length, 20); central.writeUInt32LE(bytes.length, 24); central.writeUInt16LE(name.length, 28); central.writeUInt32LE(offset, 42);
      directory.push(central, name);
      await archive.writeFile(header); await archive.writeFile(name); await archive.writeFile(bytes);
      offset += header.length + name.length + bytes.length;
    }
    const central = Buffer.concat(directory);
    await archive.writeFile(central);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
    end.writeUInt32LE(central.length, 12); end.writeUInt32LE(offset, 16);
    await archive.writeFile(end);
  } finally { await archive.close(); }
}

// 读取标准 ZIP 中央目录，支持存储和 Deflate 两种压缩，校验 CRC 并限制解压总量，供备份导入使用。
export function readFrameArchive(bytes: Buffer, options: { maxTotal?: number; maxEntries?: number; accept?: (name: string) => boolean } = {}) {
  const maxTotal = options.maxTotal ?? 1024 * 1024 * 1024;
  const maxEntries = options.maxEntries ?? 20000;
  if (bytes.length < 22) throw new Error("备份文件不是有效的 ZIP 压缩包");
  let end = -1;
  for (let position = bytes.length - 22; position >= Math.max(0, bytes.length - 65557); position--) {
    if (bytes.readUInt32LE(position) === 0x06054b50) { end = position; break; }
  }
  if (end < 0) throw new Error("备份文件不是有效的 ZIP 压缩包");
  const count = bytes.readUInt16LE(end + 10);
  const directorySize = bytes.readUInt32LE(end + 12);
  const directoryOffset = bytes.readUInt32LE(end + 16);
  if (count > maxEntries) throw new Error(`备份文件条目超过 ${maxEntries} 个`);
  if (directoryOffset === 0xffffffff || count === 0xffff || directorySize === 0xffff) throw new Error("备份文件过大，暂不支持 ZIP64 格式");
  if (directoryOffset + directorySize > bytes.length) throw new Error("备份文件目录不完整");
  const entries = new Map<string, Buffer>();
  let position = directoryOffset;
  let total = 0;
  for (let index = 0; index < count; index++) {
    if (position + 46 > bytes.length || bytes.readUInt32LE(position) !== 0x02014b50) throw new Error("备份文件目录已损坏");
    const method = bytes.readUInt16LE(position + 10);
    const crc = bytes.readUInt32LE(position + 16);
    const compressedSize = bytes.readUInt32LE(position + 20);
    const uncompressedSize = bytes.readUInt32LE(position + 24);
    const nameLength = bytes.readUInt16LE(position + 28);
    const extraLength = bytes.readUInt16LE(position + 30);
    const commentLength = bytes.readUInt16LE(position + 32);
    const localOffset = bytes.readUInt32LE(position + 42);
    const name = bytes.subarray(position + 46, position + 46 + nameLength).toString("utf8");
    position += 46 + nameLength + extraLength + commentLength;
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff || localOffset === 0xffffffff) throw new Error("备份文件过大，暂不支持 ZIP64 格式");
    if (name.endsWith("/")) continue;
    if (options.accept && !options.accept(name)) continue;
    if (localOffset + 30 > bytes.length || bytes.readUInt32LE(localOffset) !== 0x04034b50) throw new Error("备份文件内容已损坏");
    total += uncompressedSize;
    if (total > maxTotal) throw new Error("备份文件解压后体积超过限制");
    const dataStart = localOffset + 30 + bytes.readUInt16LE(localOffset + 26) + bytes.readUInt16LE(localOffset + 28);
    if (dataStart + compressedSize > bytes.length) throw new Error("备份文件内容不完整");
    const compressed = bytes.subarray(dataStart, dataStart + compressedSize);
    let content: Buffer;
    if (method === 0) content = Buffer.from(compressed);
    else if (method === 8) { try { content = inflateRawSync(compressed); } catch { throw new Error("备份文件压缩数据已损坏"); } }
    else throw new Error(`备份文件使用了不支持的压缩方式（${method}）`);
    if (content.length !== uncompressedSize || crc32(content) !== crc) throw new Error("备份文件校验失败，内容可能已损坏");
    entries.set(name, content);
  }
  return entries;
}
