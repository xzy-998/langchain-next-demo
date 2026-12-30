import { BadRequestException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { animeLibraryKinds, type AnimeLibraryAsset, type AnimeLibraryKind } from "./anime.types";
import { publishRename, resolveAnimeOutputRoot } from "./anime-storage";

const maxLibraryBytes = 10 * 1024 * 1024;

// 校验素材库图片必须是带完整 IEND 的 PNG，并返回真实宽高。
function pngDimensions(bytes: Buffer) {
  if (bytes.length < 45 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" || bytes.subarray(12, 16).toString() !== "IHDR" || bytes.indexOf(Buffer.from("IEND")) < 0) {
    throw new Error("素材图片必须是有效的 PNG 文件");
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function normalizeText(value: unknown, label: string, max: number, required = true) {
  if (typeof value !== "string") {
    if (!required && value === undefined) return undefined;
    throw new BadRequestException(`${label}须为文本`);
  }
  const text = value.trim();
  if ((required && !text) || text.length > max || /[\u0000-\u001f\u007f]/.test(text)) throw new BadRequestException(`${label}须为 1–${max} 个字符且不能包含控制字符`);
  return text || undefined;
}

function normalizeTags(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,，、\s]+/) : null;
  if (!raw) throw new BadRequestException("素材标签须为文本列表");
  const tags: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const tag = item.trim().replace(/^#+/, "").trim();
    if (!tag) continue;
    if (tag.length > 20 || /[\u0000-\u001f\u007f]/.test(tag)) throw new BadRequestException("每个标签须为 1–20 个字符且不能包含控制字符");
    if (!tags.includes(tag)) tags.push(tag);
  }
  if (tags.length > 12) throw new BadRequestException("素材标签最多 12 个");
  return tags.length ? tags : undefined;
}

// 全局角色、服装、场景与画风素材库，跨片段复用；加入片段时复制为任务参考图，删除素材不影响已引用片段。
@Injectable()
export class AnimeLibraryService {
  private readonly root: string;
  private readonly assets = new Map<string, AnimeLibraryAsset>();
  private loading?: Promise<void>;

  constructor(@Optional() outputRoot?: string) { this.root = join(resolveAnimeOutputRoot(outputRoot), "library"); }

  private async load() {
    if (!this.loading) this.loading = (async () => {
      await mkdir(this.root, { recursive: true });
      for (const entry of await readdir(this.root, { withFileTypes: true })) {
        if (!entry.isDirectory() || !/^[0-9a-f-]{36}$/.test(entry.name)) continue;
        try {
          const asset = JSON.parse(await readFile(join(this.root, entry.name, "asset.json"), "utf8")) as AnimeLibraryAsset;
          if (asset.id === entry.name && animeLibraryKinds.includes(asset.kind)) this.assets.set(asset.id, asset);
        } catch { /* 单个损坏素材不影响其他素材。 */ }
      }
    })().catch((cause: unknown) => { this.loading = undefined; throw cause; });
    await this.loading;
  }

  private directory(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new NotFoundException("素材不存在");
    return join(this.root, id);
  }

  async list() {
    await this.load();
    return [...this.assets.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(asset => ({ ...asset }));
  }

  async get(id: string) {
    await this.load();
    const asset = this.assets.get(id);
    if (!asset) throw new NotFoundException("素材不存在");
    return { ...asset };
  }

  // 上传 PNG 到全局素材库；文件名不进入磁盘路径，所有校验失败都会清理临时目录。
  async add(kind: AnimeLibraryKind, name: unknown, description: unknown, tags: unknown, file: { path: string }) {
    await this.load();
    if (!animeLibraryKinds.includes(kind)) throw new BadRequestException("素材类型须为角色、服装、场景或画风");
    const assetName = normalizeText(name, "素材名称", 60)!;
    const assetDescription = normalizeText(description, "素材说明", 300, false);
    const assetTags = normalizeTags(tags);
    if (!file?.path) throw new BadRequestException("请选择 PNG 素材图片");
    const id = randomUUID();
    const temporary = join(this.root, `.import-${id}`);
    try {
      const bytes = await readFile(file.path).catch(() => { throw new BadRequestException("素材图片上传失败，请重试"); });
      if (!bytes.length || bytes.length > maxLibraryBytes) throw new BadRequestException("素材图片须大于 0 且不超过 10 MB");
      let dimensions: { width: number; height: number };
      try { dimensions = pngDimensions(bytes); }
      catch { throw new BadRequestException("素材图片必须是有效的 PNG 文件"); }
      const asset: AnimeLibraryAsset = {
        id, name: assetName, kind, ...(assetDescription ? { description: assetDescription } : {}),
        ...(assetTags ? { tags: assetTags } : {}), createdAt: new Date().toISOString(), width: dimensions.width, height: dimensions.height,
      };
      await mkdir(temporary, { recursive: true });
      await writeFile(join(temporary, "image.png"), bytes);
      await writeFile(join(temporary, "asset.json"), JSON.stringify(asset, null, 2));
      await publishRename(temporary, this.directory(id));
      this.assets.set(id, asset);
      return { ...asset };
    } finally {
      try { await rm(temporary, { recursive: true, force: true }); } catch { /* 清理失败不影响上传结果或错误。 */ }
      if (file?.path) await rm(file.path, { force: true }).catch(() => undefined);
    }
  }

  async imageFile(id: string) {
    await this.get(id);
    return join(this.directory(id), "image.png");
  }

  async imageBytes(id: string) {
    await this.get(id);
    return readFile(join(this.directory(id), "image.png"));
  }

  async remove(id: string) {
    await this.load();
    const asset = this.assets.get(id);
    if (!asset) throw new NotFoundException("素材不存在");
    await rm(this.directory(id), { recursive: true, force: true });
    this.assets.delete(id);
    return { deleted: true };
  }
}
