import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { BadGatewayException, BadRequestException, GatewayTimeoutException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { animeImageApis, animePlannerApis, type ModelCredentials, type PlannerCredentials } from "./anime.types";
import { isAnimePackaged, resolveAnimeRuntimeRoot } from "./anime-storage";

// 后端保存的模型连接完整值；空值表示尚未配置。
type PlannerSettings = PlannerCredentials & { imageVerified?: boolean; textVerified?: boolean };
// 每套已保存配置保留名称和文字模型连接，便于在多个服务商之间切换。
export type AnimeConnectionProfile = { id: string; name: string; planner: PlannerSettings };
export type AnimeSettings = { planner: PlannerSettings; image: ModelCredentials; profiles: AnimeConnectionProfile[]; activeProfileId?: string };
// 返回不含密钥内容的保存位置，便于页面确认配置确实落在本机。
export type AnimeSettingsStorage = { scope: "project" | "installed" | "custom"; root: string; settingsFile: string; keyFile: string; keyProtection: "dpapi" | "file" };
export type AnimeSettingsPayload = AnimeSettings & { storage: AnimeSettingsStorage };
// 加密文件结构固定，读写端都校验版本与认证标签。
type EncryptedSettingsFile = { version: 1; algorithm: "aes-256-gcm"; iv: string; authTag: string; ciphertext: string };

// Windows 上使用当前用户 DPAPI 保护 AES 密钥文件；非 Windows 或显式禁用时退回仅本机文件保存。
function useDpapi() { return process.platform === "win32" && process.env.ANIME_DISABLE_DPAPI !== "1"; }

function runPowerShell(script: string, input: string): Promise<string> {
  return new Promise((resolveRun, reject) => {
    execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
      env: { ...process.env, ANIME_KEY_INPUT: input }, windowsHide: true, timeout: 15000, maxBuffer: 1024 * 1024,
    }, (error, stdout, stderr) => {
      if (error) {
        const message = String(stderr || error.message || "DPAPI 调用失败").replace(/\s+/g, " ").trim().slice(0, 200);
        reject(new Error(message));
        return;
      }
      resolveRun(String(stdout).trim());
    });
  });
}

async function protectKey(key: Buffer) {
  const script = "Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String($env:ANIME_KEY_INPUT); $p=[System.Security.Cryptography.ProtectedData]::Protect($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Convert]::ToBase64String($p)";
  const result = await runPowerShell(script, key.toString("base64"));
  if (!result) throw new Error("DPAPI 未返回密文");
  return `dpapi:${result}`;
}

async function unprotectKey(stored: string) {
  const payload = stored.slice("dpapi:".length);
  const script = "Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String($env:ANIME_KEY_INPUT); $p=[System.Security.Cryptography.ProtectedData]::Unprotect($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Convert]::ToBase64String($p)";
  const result = await runPowerShell(script, payload);
  const key = Buffer.from(result, "base64");
  if (key.length !== 32) throw new Error("DPAPI 解密后的密钥长度无效");
  return key;
}

// 本地启动写入项目 config；安装运行写入安装位置 config；环境变量可显式覆盖。
function resolveSettingsStorage(): AnimeSettingsStorage {
  const override = process.env.ANIME_SETTINGS_DIR?.trim();
  const root = join(resolve(resolveAnimeRuntimeRoot(), override || "."), "config");
  const scope = override ? "custom" : isAnimePackaged() ? "installed" : "project";
  return { scope, root, settingsFile: join(root, "anime-model-settings.json.enc"), keyFile: join(root, "anime-model-settings.key"), keyProtection: useDpapi() ? "dpapi" : "file" };
}

// 仅保存约定的连接字段，旧配置未选择生图方式时保留原有结构。
function normalizeCredentials(value: Partial<ModelCredentials> | undefined): ModelCredentials {
  const imageApi = value?.imageApi;
  return {
    baseUrl: typeof value?.baseUrl === "string" ? value.baseUrl.trim() : "",
    apiKey: typeof value?.apiKey === "string" ? value.apiKey.trim() : "",
    model: typeof value?.model === "string" ? value.model.trim() : "",
    ...(imageApi !== undefined && animeImageApis.includes(imageApi) ? { imageApi } : {}),
  };
}

// 文字验连和旧图片检测分别保存，避免将其中一种能力当作另一种。
function normalizePlanner(value: (Partial<PlannerSettings> & { useExternalImageTool?: boolean }) | undefined): PlannerSettings {
  const plannerApi = value?.plannerApi;
  const imageVerified = value?.imageVerified ?? (value?.useExternalImageTool === false);
  return {
    ...normalizeCredentials(value),
    ...(plannerApi !== undefined && animePlannerApis.includes(plannerApi) ? { plannerApi } : {}),
    ...(imageVerified === true ? { imageVerified } : {}),
    ...(value?.textVerified === true ? { textVerified: true } : {}),
  };
}

// 配置列表只接受有限数量、合法编号与名称，重复编号或无效项被丢弃。
function normalizeProfiles(value: unknown): AnimeConnectionProfile[] {
  if (!Array.isArray(value)) return [];
  const profiles: AnimeConnectionProfile[] = [];
  const seen = new Set<string>();
  for (const item of value.slice(0, 20)) {
    if (!item || typeof item !== "object") continue;
    const profile = item as { id?: unknown; name?: unknown; planner?: Partial<PlannerSettings> };
    if (typeof profile.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(profile.id) || seen.has(profile.id)) continue;
    const name = typeof profile.name === "string" ? profile.name.trim() : "";
    if (!name || name.length > 60 || /[\u0000-\u001f\u007f]/.test(name)) continue;
    seen.add(profile.id);
    profiles.push({ id: profile.id, name, planner: normalizePlanner(profile.planner) });
  }
  return profiles;
}

// 当前选中的配置编号必须指向已保存配置，否则不保存该标记。
function normalizeActiveProfile(value: unknown, profiles: AnimeConnectionProfile[]) {
  return typeof value === "string" && profiles.some((profile) => profile.id === value) ? value : undefined;
}

@Injectable()
export class AnimeSettingsService {
  private readonly storage = resolveSettingsStorage();
  private readonly root = this.storage.root;
  private readonly settingsFile = this.storage.settingsFile;
  private readonly keyFile = this.storage.keyFile;
  private keyProtection: "dpapi" | "file" = useDpapi() ? "dpapi" : "file";
  private cachedKey?: Buffer;
  private cachedKeyRaw = "";

  // 对外只暴露保护方式，不返回任何密钥内容。
  private storageInfo(): AnimeSettingsStorage { return { ...this.storage, keyProtection: this.keyProtection }; }

  // 首次使用返回空配置；文件损坏时明确要求重新保存，不静默用半份数据。
  async load(): Promise<AnimeSettingsPayload> {
    const empty = { planner: normalizeCredentials(undefined), image: normalizeCredentials(undefined), profiles: [] as AnimeConnectionProfile[] };
    let raw: string;
    try { raw = await readFile(this.settingsFile, "utf8"); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { ...empty, storage: this.storageInfo() };
      throw new InternalServerErrorException("读取模型连接配置失败，请检查配置目录权限");
    }
    try { return { ...(await this.decrypt(raw)), storage: this.storageInfo() }; }
    catch { throw new BadRequestException("模型连接配置已损坏或密钥不匹配，请重新填写并保存"); }
  }

  // 删除本机保存的模型连接与密钥文件，页面仍保留当前输入直到用户主动刷新。
  async clear(): Promise<AnimeSettingsPayload> {
    await rm(this.settingsFile, { force: true }).catch(() => undefined);
    await rm(this.keyFile, { force: true }).catch(() => undefined);
    this.cachedKey = undefined;
    this.cachedKeyRaw = "";
    this.keyProtection = useDpapi() ? "dpapi" : "file";
    return { planner: normalizeCredentials(undefined), image: normalizeCredentials(undefined), profiles: [], storage: this.storageInfo() };
  }

  // 代理模型目录请求，按明确协议读取服务商公布的路径和字段。
  async listModels(input: Pick<ModelCredentials, "baseUrl" | "imageApi"> & { apiKey?: string }): Promise<{ models: string[] }> {
    let url: URL;
    try { url = new URL(input.baseUrl); } catch { throw new BadRequestException("请填写包含协议的模型 API 地址"); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new BadRequestException("模型 API 地址格式无效");
    const imageCatalog = input.imageApi === "openrouter";
    const isZhipuCodingPlan = !imageCatalog && url.hostname === "open.bigmodel.cn" && url.pathname.replace(/\/+$/, "") === "/api/v1";
    const endpoint = `${input.baseUrl.trim().replace(/\/+$/, "")}/${imageCatalog ? "images/models" : "models"}`;
    const apiKey = input.apiKey?.trim() || "";
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
        signal: AbortSignal.timeout(15000),
      });
      const bodyText = await response.text();
      let value: unknown;
      try { value = JSON.parse(bodyText); }
      catch {
        if (response.ok) throw new BadGatewayException("模型接口返回的 JSON 格式无效");
      }

      const body = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
      const sanitize = (message: string) => message.split(apiKey || "\0").join("[已隐藏]").replace(/\s+/g, " ").trim().slice(0, 240);
      if (!response.ok) {
        const apiError = body.error;
        const errorMessage = typeof apiError === "string" ? apiError
          : apiError && typeof apiError === "object" && "message" in apiError && typeof apiError.message === "string" ? apiError.message
            : typeof body.message === "string" ? body.message
              : typeof body.msg === "string" ? body.msg : bodyText;
        const detail = sanitize(errorMessage);
        throw new BadGatewayException(`模型接口返回 HTTP ${response.status}${detail ? `：${detail}` : ""}`);
      }

      if (!value || typeof value !== "object" || Array.isArray(value)) throw new BadGatewayException("模型接口响应格式无效：预期包含 data[].id");
      if (body.success === false) {
        const code = typeof body.code === "string" || typeof body.code === "number" ? ` ${sanitize(String(body.code))}` : "";
        const message = typeof body.msg === "string" ? sanitize(body.msg) : typeof body.message === "string" ? sanitize(body.message) : "";
        throw new BadGatewayException(`模型接口返回业务错误${code}${message ? `：${message}` : ""}`);
      }
      const modelField = isZhipuCodingPlan ? "slug" : "id";
      const modelList = isZhipuCodingPlan ? body.models : body.data;
      const expectedFormat = isZhipuCodingPlan ? "models[].slug" : "data[].id";
      if (!Array.isArray(modelList)) throw new BadGatewayException(`模型接口响应格式无效：预期包含 ${expectedFormat}`);
      const models = [...new Set(modelList.map(item => item && typeof item === "object" && modelField in item ? (item as Record<string, unknown>)[modelField] : undefined)
        .filter((id): id is string => typeof id === "string" && id.trim() !== "").map(id => id.trim()))];
      return { models };
    } catch (error) {
      if (error instanceof BadGatewayException) throw error;
      if (error instanceof Error && error.name === "TimeoutError") throw new GatewayTimeoutException("获取模型列表超时，请检查网络连接");
      const cause = error as Error & { cause?: { code?: unknown } };
      const code = typeof cause.cause?.code === "string" ? cause.cause.code : "";
      const message = cause.message ? cause.message.split(apiKey || "\0").join("[已隐藏]").replace(/\s+/g, " ").trim().slice(0, 180) : "";
      if (["EAI_AGAIN", "ENOTFOUND", "EAI_FAIL", "ESERVFAIL"].includes(code)) {
        throw new BadGatewayException(`模型接口域名解析失败${code ? `（${code}）` : ""}，请检查本机 DNS 或网络连接`);
      }
      if (code === "ECONNREFUSED") throw new BadGatewayException(`模型接口连接被拒绝${code ? `（${code}）` : ""}`);
      if (code === "ECONNRESET") throw new BadGatewayException(`模型接口连接中断${code ? `（${code}）` : ""}`);
      throw new BadGatewayException(`无法连接模型接口${code || message ? `（${[code, message].filter(Boolean).join("：")}）` : "，请检查本机网络连接"}`);
    }
  }

  // 明文只在本次加密前短暂存在，保存后的磁盘文件不包含模型 API Key 原文。
  async save(input: { planner?: Partial<PlannerSettings>; image?: Partial<ModelCredentials>; profiles?: unknown; activeProfileId?: string }): Promise<AnimeSettingsPayload> {
    const profiles = normalizeProfiles(input.profiles);
    const activeProfileId = normalizeActiveProfile(input.activeProfileId, profiles);
    const settings: AnimeSettings = { planner: normalizePlanner(input.planner), image: normalizeCredentials(input.image), profiles, ...(activeProfileId ? { activeProfileId } : {}) };
    await mkdir(this.root, { recursive: true });
    const key = await this.loadOrCreateKey();
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([cipher.update(Buffer.from(JSON.stringify(settings), "utf8")), cipher.final()]);
    const file: EncryptedSettingsFile = { version: 1, algorithm: "aes-256-gcm", iv: iv.toString("hex"), authTag: cipher.getAuthTag().toString("hex"), ciphertext: ciphertext.toString("hex") };
    const temporary = `${this.settingsFile}.tmp`;
    await writeFile(temporary, JSON.stringify(file), { encoding: "utf8" });
    await rename(temporary, this.settingsFile);
    return { ...settings, storage: this.storageInfo() };
  }

  // 读取密钥文件：兼容旧版纯十六进制密钥，Windows 上迁移为 DPAPI 密文再删除明文密钥。
  private async loadOrCreateKey(): Promise<Buffer> {
    let saved = "";
    try { saved = (await readFile(this.keyFile, "utf8")).trim(); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw new InternalServerErrorException("读取模型连接密钥失败，请检查配置目录权限");
    }
    // 内存缓存同时核对密钥文件内容，外部替换或恢复密钥文件后立即按磁盘状态重新解析。
    if (this.cachedKey && saved === this.cachedKeyRaw) return this.cachedKey;
    if (saved.startsWith("dpapi:")) {
      if (!useDpapi()) throw new InternalServerErrorException("模型连接密钥由 Windows DPAPI 保护，当前系统无法解密");
      try { this.cachedKey = await unprotectKey(saved); this.cachedKeyRaw = saved; this.keyProtection = "dpapi"; return this.cachedKey; }
      catch { throw new InternalServerErrorException("Windows DPAPI 密钥解密失败，请清除保存的密钥后重新保存连接"); }
    }
    if (/^[0-9a-f]{64}$/i.test(saved)) {
      const legacy = Buffer.from(saved, "hex");
      let stored = saved;
      if (useDpapi()) {
        try {
          stored = await protectKey(legacy);
          await this.writeKeyFile(stored);
          this.keyProtection = "dpapi";
        } catch { this.keyProtection = "file"; stored = saved; }
      } else this.keyProtection = "file";
      this.cachedKey = legacy;
      this.cachedKeyRaw = stored;
      return legacy;
    }
    if (saved) throw new InternalServerErrorException("模型连接密钥文件已损坏，请删除密钥文件后重新保存连接");
    const key = randomBytes(32);
    let stored = key.toString("hex");
    if (useDpapi()) {
      try { stored = await protectKey(key); this.keyProtection = "dpapi"; }
      catch { this.keyProtection = "file"; }
    } else this.keyProtection = "file";
    await this.writeKeyFile(stored);
    this.cachedKey = key;
    this.cachedKeyRaw = stored;
    return key;
  }

  private async writeKeyFile(stored: string) {
    const temporary = `${this.keyFile}.tmp`;
    await writeFile(temporary, stored, { encoding: "utf8" });
    await rename(temporary, this.keyFile);
  }

  // AES-256-GCM 同时提供机密性与完整性，认证标签不匹配时拒绝返回明文。
  private async decrypt(raw: string): Promise<AnimeSettings> {
    const file = JSON.parse(raw) as Partial<EncryptedSettingsFile>;
    if (file.version !== 1 || file.algorithm !== "aes-256-gcm" || typeof file.iv !== "string" || typeof file.authTag !== "string" || typeof file.ciphertext !== "string") {
      throw new BadRequestException("配置文件格式无效，请重新填写并保存连接");
    }
    const decipher = createDecipheriv("aes-256-gcm", await this.loadOrCreateKey(), Buffer.from(file.iv, "hex"));
    decipher.setAuthTag(Buffer.from(file.authTag, "hex"));
    const plaintext = Buffer.concat([decipher.update(Buffer.from(file.ciphertext, "hex")), decipher.final()]).toString("utf8");
    const value = JSON.parse(plaintext) as Partial<AnimeSettings>;
    const profiles = normalizeProfiles(value.profiles);
    const activeProfileId = normalizeActiveProfile(value.activeProfileId, profiles);
    return { planner: normalizePlanner(value.planner), image: normalizeCredentials(value.image), profiles, ...(activeProfileId ? { activeProfileId } : {}) };
  }
}
