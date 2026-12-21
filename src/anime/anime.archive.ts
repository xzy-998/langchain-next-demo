import { open, stat } from "node:fs/promises";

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
