import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { open, stat } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

// 标准 CRC32 查表，分块计算大文件，避免逐字节内层循环拖慢备份。
const crcTable = new Uint32Array(256);
for (let index = 0; index < 256; index++) {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  crcTable[index] = value >>> 0;
}

function crc32Update(crc: number, bytes: Buffer | Uint8Array) {
  let current = crc >>> 0;
  for (let index = 0; index < bytes.length; index++) current = (current >>> 8) ^ crcTable[(current ^ bytes[index]) & 0xff];
  return current >>> 0;
}

function crc32(bytes: Buffer | Uint8Array) {
  return (crc32Update(0xffffffff, bytes) ^ 0xffffffff) >>> 0;
}

const zip64Limit = 0xffffffff;
const zip64CountLimit = 0xffff;
const utf8Flag = 0x0800;
const manifestFileName = "backup-manifest.json";

export type FrameArchiveEntry = { name: string; path?: string; bytes?: Buffer };
export type FrameArchiveWriteOptions = {
  // 生成 backup-manifest.json，记录每个条目的 SHA-256，用于导入时做二次完整性校验。
  manifest?: boolean;
  // 测试与特殊场景强制写入 ZIP64 结构，验证读取端兼容。
  forceZip64?: boolean;
  signal?: AbortSignal;
};

export type FrameArchiveManifest = {
  version: 1;
  createdAt: string;
  algorithm: "sha256";
  entries: Array<{ name: string; size: number; sha256: string }>;
};

type EntryMeta = { name: string; path?: string; bytes?: Buffer; size: number; crc: number; sha256: string };

function abortSignal(signal?: AbortSignal) { signal?.throwIfAborted(); }

// 读取文件一遍同时计算 CRC 和 SHA-256，为流式写入准备头部字段。
async function inspectPath(path: string, signal?: AbortSignal) {
  const hash = createHash("sha256");
  let crc = 0xffffffff;
  let size = 0;
  for await (const chunk of createReadStream(path)) {
    abortSignal(signal);
    const bytes = chunk as Buffer;
    crc = crc32Update(crc, bytes);
    hash.update(bytes);
    size += bytes.length;
  }
  return { size, crc: (crc ^ 0xffffffff) >>> 0, sha256: hash.digest("hex") };
}

function inspectBytes(bytes: Buffer) {
  return { size: bytes.length, crc: crc32(bytes), sha256: createHash("sha256").update(bytes).digest("hex") };
}

async function prepareEntry(entry: FrameArchiveEntry, signal?: AbortSignal): Promise<EntryMeta> {
  if (entry.bytes) return { name: entry.name, bytes: entry.bytes, ...inspectBytes(entry.bytes) };
  if (!entry.path) throw new Error(`ZIP 条目 ${entry.name} 缺少文件路径`);
  const info = await stat(entry.path).catch(() => { throw new Error(`ZIP 条目文件不存在：${entry.name}`); });
  if (!info.isFile()) throw new Error(`ZIP 条目不是普通文件：${entry.name}`);
  return { name: entry.name, path: entry.path, ...(await inspectPath(entry.path, signal)) };
}

function buildLocalHeader(meta: EntryMeta, offset: number, zip64: boolean) {
  const name = Buffer.from(meta.name, "utf8");
  const extra = zip64 ? Buffer.alloc(20) : Buffer.alloc(0);
  if (zip64) {
    // ZIP64 扩展字段：头编号 0x0001，长度 16，依次为原始大小和压缩大小（均为 8 字节）。
    extra.writeUInt16LE(0x0001, 0); extra.writeUInt16LE(16, 2);
    extra.writeBigUInt64LE(BigInt(meta.size), 4); extra.writeBigUInt64LE(BigInt(meta.size), 12);
  }
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(zip64 ? 45 : 20, 4);
  header.writeUInt16LE(utf8Flag, 6);
  header.writeUInt16LE(0, 8);
  header.writeUInt16LE(0, 10); header.writeUInt16LE(0, 12);
  header.writeUInt32LE(meta.crc, 14);
  header.writeUInt32LE(zip64 ? zip64Limit : meta.size, 18);
  header.writeUInt32LE(zip64 ? zip64Limit : meta.size, 22);
  header.writeUInt16LE(name.length, 26);
  header.writeUInt16LE(extra.length, 28);
  return { header, name, extra, offset: offset + header.length + name.length + extra.length };
}

function buildCentralRecord(meta: EntryMeta, localOffset: number, zip64: boolean) {
  const name = Buffer.from(meta.name, "utf8");
  const extra = zip64 ? Buffer.alloc(28) : Buffer.alloc(0);
  if (zip64) {
    // 中央目录使用 0xffffffff 占位时，ZIP64 扩展按原始大小、压缩大小、本地偏移顺序读取。
    extra.writeUInt16LE(0x0001, 0); extra.writeUInt16LE(24, 2);
    extra.writeBigUInt64LE(BigInt(meta.size), 4);
    extra.writeBigUInt64LE(BigInt(meta.size), 12);
    extra.writeBigUInt64LE(BigInt(localOffset), 20);
  }
  const record = Buffer.alloc(46);
  record.writeUInt32LE(0x02014b50, 0);
  record.writeUInt16LE(45, 4);
  record.writeUInt16LE(zip64 ? 45 : 20, 6);
  record.writeUInt16LE(utf8Flag, 8);
  record.writeUInt16LE(0, 10);
  record.writeUInt16LE(0, 12); record.writeUInt16LE(0, 14);
  record.writeUInt32LE(meta.crc, 16);
  record.writeUInt32LE(zip64 ? zip64Limit : meta.size, 20);
  record.writeUInt32LE(zip64 ? zip64Limit : meta.size, 24);
  record.writeUInt16LE(name.length, 28);
  record.writeUInt16LE(extra.length, 30);
  record.writeUInt16LE(0, 32); record.writeUInt16LE(0, 34); record.writeUInt16LE(0, 36);
  record.writeUInt32LE(0, 38);
  record.writeUInt32LE(zip64 ? zip64Limit : localOffset, 42);
  return Buffer.concat([record, name, extra]);
}

async function writeAt(handle: Awaited<ReturnType<typeof open>>, buffer: Buffer, position: number) {
  if (!buffer.length) return position;
  const result = await handle.write(buffer, 0, buffer.length, position);
  if (result.bytesWritten !== buffer.length) throw new Error("ZIP 写入不完整，请检查磁盘空间");
  return position + buffer.length;
}

// 顺序写入无压缩 ZIP，支持 ZIP64 与 SHA-256 清单；每个文件只按块读取，不把大文件整包载入内存。
export async function writeFrameArchive(output: string, inputEntries: FrameArchiveEntry[], options: FrameArchiveWriteOptions = {}) {
  const entries = [...inputEntries];
  // 先预计算每个文件的 CRC 和 SHA-256，写入时即可直接生成正确的本地文件头。
  const metas: EntryMeta[] = [];
  let totalSize = 0;
  for (const entry of entries) {
    abortSignal(options.signal);
    const meta = await prepareEntry(entry, options.signal);
    totalSize += meta.size;
    metas.push(meta);
  }
  if (options.manifest) {
    const manifest: FrameArchiveManifest = {
      version: 1, createdAt: new Date().toISOString(), algorithm: "sha256",
      entries: metas.map(({ name, size, sha256 }) => ({ name, size, sha256 })),
    };
    const bytes = Buffer.from(JSON.stringify(manifest, null, 2), "utf8");
    entries.push({ name: manifestFileName, bytes });
    metas.push(await prepareEntry({ name: manifestFileName, bytes }, options.signal));
  }
  const archive = await open(output, "w");
  const central: Buffer[] = [];
  let offset = 0;
  try {
    for (const meta of metas) {
      abortSignal(options.signal);
      const zip64Entry = options.forceZip64 || meta.size >= zip64Limit || offset >= zip64Limit;
      const local = buildLocalHeader(meta, offset, zip64Entry);
      const localOffset = offset;
      offset = await writeAt(archive, local.header, offset);
      offset = await writeAt(archive, local.name, offset);
      offset = await writeAt(archive, local.extra, offset);
      if (meta.bytes) offset = await writeAt(archive, meta.bytes, offset);
      else {
        let written = 0;
        for await (const chunk of createReadStream(meta.path!)) {
          abortSignal(options.signal);
          const bytes = chunk as Buffer;
          offset = await writeAt(archive, bytes, offset);
          written += bytes.length;
        }
        if (written !== meta.size) throw new Error(`ZIP 条目在写入期间发生变化：${meta.name}`);
      }
      central.push(buildCentralRecord(meta, localOffset, zip64Entry || localOffset >= zip64Limit || meta.size >= zip64Limit));
    }
    const centralOffset = offset;
    const centralBuffer = Buffer.concat(central);
    offset = await writeAt(archive, centralBuffer, offset);
    const zip64 = options.forceZip64 || metas.length >= zip64CountLimit || centralBuffer.length >= zip64Limit || centralOffset >= zip64Limit;
    if (zip64) {
      const zip64Offset = offset;
      const record = Buffer.alloc(56);
      record.writeUInt32LE(0x06064b50, 0);
      record.writeBigUInt64LE(44n, 4);
      record.writeUInt16LE(45, 12); record.writeUInt16LE(45, 14);
      record.writeUInt32LE(0, 16); record.writeUInt32LE(0, 20);
      record.writeBigUInt64LE(BigInt(metas.length), 24);
      record.writeBigUInt64LE(BigInt(metas.length), 32);
      record.writeBigUInt64LE(BigInt(centralBuffer.length), 40);
      record.writeBigUInt64LE(BigInt(centralOffset), 48);
      offset = await writeAt(archive, record, offset);
      const locator = Buffer.alloc(20);
      locator.writeUInt32LE(0x07064b50, 0);
      locator.writeUInt32LE(0, 4);
      locator.writeBigUInt64LE(BigInt(zip64Offset), 8);
      locator.writeUInt32LE(1, 16);
      offset = await writeAt(archive, locator, offset);
    }
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4); end.writeUInt16LE(0, 6);
    end.writeUInt16LE(zip64 ? zip64CountLimit : metas.length, 8);
    end.writeUInt16LE(zip64 ? zip64CountLimit : metas.length, 10);
    end.writeUInt32LE(zip64 ? zip64Limit : centralBuffer.length, 12);
    end.writeUInt32LE(zip64 ? zip64Limit : centralOffset, 16);
    end.writeUInt16LE(0, 20);
    await writeAt(archive, end, offset);
  } finally { await archive.close(); }
  return { size: totalSize, entries: metas.length };
}

function readUInt64LE(bytes: Buffer, position: number) {
  if (position + 8 > bytes.length) throw new Error("备份文件 ZIP64 字段不完整");
  const value = bytes.readBigUInt64LE(position);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("备份文件大小超出可安全处理范围");
  return Number(value);
}

function findEndOfCentralDirectory(bytes: Buffer) {
  if (bytes.length < 22) throw new Error("备份文件不是有效的 ZIP 压缩包");
  let end = -1;
  const minimum = Math.max(0, bytes.length - 65557);
  for (let position = bytes.length - 22; position >= minimum; position--) {
    if (bytes.readUInt32LE(position) === 0x06054b50) { end = position; break; }
  }
  if (end < 0) throw new Error("备份文件不是有效的 ZIP 压缩包");
  let count = bytes.readUInt16LE(end + 10);
  let directorySize = bytes.readUInt32LE(end + 12);
  let directoryOffset = bytes.readUInt32LE(end + 16);
  // ZIP64 定位器位于标准 EOCD 之前；存在时以 ZIP64 记录中的 64 位计数与偏移为准。
  if (end >= 20 && bytes.readUInt32LE(end - 20) === 0x07064b50) {
    const zip64Offset = readUInt64LE(bytes, end - 12);
    if (zip64Offset + 56 > bytes.length || bytes.readUInt32LE(zip64Offset) !== 0x06064b50) throw new Error("备份文件 ZIP64 目录已损坏");
    count = readUInt64LE(bytes, zip64Offset + 32);
    directorySize = readUInt64LE(bytes, zip64Offset + 40);
    directoryOffset = readUInt64LE(bytes, zip64Offset + 48);
  } else if (count === zip64CountLimit || directorySize === zip64Limit || directoryOffset === zip64Limit) {
    throw new Error("备份文件缺少 ZIP64 目录记录");
  }
  if (!Number.isSafeInteger(directoryOffset + directorySize) || directoryOffset + directorySize > bytes.length) throw new Error("备份文件目录不完整");
  return { count, directorySize, directoryOffset };
}

type CentralEntry = { name: string; method: number; crc: number; compressedSize: number; uncompressedSize: number; localOffset: number };

function parseZip64Extra(extra: Buffer, entry: { uncompressedSize: number; compressedSize: number; localOffset: number }) {
  let position = 0;
  while (position + 4 <= extra.length) {
    const id = extra.readUInt16LE(position);
    const length = extra.readUInt16LE(position + 2);
    const start = position + 4;
    if (start + length > extra.length) throw new Error("备份文件扩展字段已损坏");
    if (id === 0x0001) {
      let cursor = start;
      if (entry.uncompressedSize === zip64Limit) { entry.uncompressedSize = readUInt64LE(extra, cursor); cursor += 8; }
      if (entry.compressedSize === zip64Limit) { entry.compressedSize = readUInt64LE(extra, cursor); cursor += 8; }
      if (entry.localOffset === zip64Limit) { entry.localOffset = readUInt64LE(extra, cursor); cursor += 8; }
      return;
    }
    position = start + length;
  }
  if (entry.uncompressedSize === zip64Limit || entry.compressedSize === zip64Limit || entry.localOffset === zip64Limit) throw new Error("备份文件缺少 ZIP64 扩展字段");
}

function parseCentralDirectory(bytes: Buffer, count: number, directoryOffset: number) {
  const entries: CentralEntry[] = [];
  let position = directoryOffset;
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
    const nameStart = position + 46;
    const extraStart = nameStart + nameLength;
    if (extraStart + extraLength + commentLength > bytes.length) throw new Error("备份文件目录已损坏");
    const name = bytes.subarray(nameStart, extraStart).toString("utf8");
    const entry: CentralEntry = { name, method, crc, compressedSize, uncompressedSize, localOffset };
    if (compressedSize === zip64Limit || uncompressedSize === zip64Limit || localOffset === zip64Limit) {
      parseZip64Extra(bytes.subarray(extraStart, extraStart + extraLength), entry);
    }
    entries.push(entry);
    position = extraStart + extraLength + commentLength;
  }
  return entries;
}

// 读取标准 ZIP 或 ZIP64 中央目录，支持存储和 Deflate 两种压缩，校验 CRC 并限制解压总量，供备份导入使用。
export function readFrameArchive(bytes: Buffer, options: { maxTotal?: number; maxEntries?: number; accept?: (name: string) => boolean } = {}) {
  const maxTotal = options.maxTotal ?? 1024 * 1024 * 1024;
  const maxEntries = options.maxEntries ?? 20000;
  const { count, directoryOffset } = findEndOfCentralDirectory(bytes);
  if (count > maxEntries) throw new Error(`备份文件条目超过 ${maxEntries} 个`);
  const central = parseCentralDirectory(bytes, count, directoryOffset);
  const entries = new Map<string, Buffer>();
  let total = 0;
  for (const entry of central) {
    if (entry.name.endsWith("/")) continue;
    if (options.accept && !options.accept(entry.name)) continue;
    if (entry.localOffset + 30 > bytes.length || bytes.readUInt32LE(entry.localOffset) !== 0x04034b50) throw new Error("备份文件内容已损坏");
    total += entry.uncompressedSize;
    if (total > maxTotal) throw new Error("备份文件解压后体积超过限制");
    const dataStart = entry.localOffset + 30 + bytes.readUInt16LE(entry.localOffset + 26) + bytes.readUInt16LE(entry.localOffset + 28);
    if (dataStart + entry.compressedSize > bytes.length) throw new Error("备份文件内容不完整");
    const compressed = bytes.subarray(dataStart, dataStart + entry.compressedSize);
    let content: Buffer;
    if (entry.method === 0) content = Buffer.from(compressed);
    else if (entry.method === 8) { try { content = inflateRawSync(compressed); } catch { throw new Error("备份文件压缩数据已损坏"); } }
    else throw new Error(`备份文件使用了不支持的压缩方式（${entry.method}）`);
    if (content.length !== entry.uncompressedSize || crc32(content) !== entry.crc) throw new Error("备份文件校验失败，内容可能已损坏");
    entries.set(entry.name, content);
  }
  return entries;
}

// 校验备份清单中的 SHA-256 和大小；旧版备份没有清单时返回 legacy，不阻止导入。
export function verifyFrameArchiveManifest(entries: Map<string, Buffer>): { status: "verified" | "legacy"; count: number } {
  const raw = entries.get(manifestFileName);
  if (!raw) return { status: "legacy", count: 0 };
  let manifest: Partial<FrameArchiveManifest>;
  try { manifest = JSON.parse(raw.toString("utf8")) as Partial<FrameArchiveManifest>; }
  catch { throw new Error("备份清单不是有效的 JSON"); }
  if (!manifest || manifest.version !== 1 || manifest.algorithm !== "sha256" || !Array.isArray(manifest.entries)) throw new Error("备份清单格式无效");
  const listed = new Set<string>();
  for (const item of manifest.entries) {
    if (!item || typeof item.name !== "string" || !item.name || item.name === manifestFileName || listed.has(item.name)
      || !Number.isInteger(item.size) || item.size < 0 || typeof item.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(item.sha256)) {
      throw new Error("备份清单条目无效");
    }
    const content = entries.get(item.name);
    if (!content) throw new Error(`备份内容缺少清单文件：${item.name}`);
    if (content.length !== item.size || createHash("sha256").update(content).digest("hex") !== item.sha256) {
      throw new Error(`备份文件「${item.name}」校验失败，内容可能已损坏`);
    }
    listed.add(item.name);
  }
  for (const name of entries.keys()) {
    if (name !== manifestFileName && !listed.has(name)) throw new Error(`备份中包含未登记文件：${name}`);
  }
  return { status: "verified", count: listed.size };
}

export { manifestFileName as backupManifestFileName };
