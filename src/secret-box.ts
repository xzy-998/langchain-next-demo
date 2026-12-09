import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

// 与 Electron 端 apps/electron/injected-runtime/vue-userList/electron/secret-box.js 保持同一格式：
// 数据目录放 32 字节密钥文件 secret.key，AES-256-GCM 加密，密文格式 enc:v1:<iv>:<tag>:<密文>。
// 后端进程（NestJS / utilityProcess）与主进程共用同一数据目录下的同一把密钥。
const PREFIX = "enc:v1:";
const KEY_FILE = "secret.key";
// 字段名含 apikey/secret/token/password/credential/auth 即视为敏感（api-key 连字符变体也算）；
// env/headers 这类专用于携带凭据的容器整体视为敏感；敏感容器内所有字符串叶子都被转换。
const SECRET_KEY_PATTERN = /api[-_]?key|secret|token|password|credential|auth|^headers$|^env$/i;

const keysByDirectory = new Map<string, Buffer>();

function loadKey(directory: string): Buffer {
  const resolved = path.resolve(directory);
  const cached = keysByDirectory.get(resolved);
  if (cached) return cached;
  const file = path.join(resolved, KEY_FILE);
  let key: Buffer | null = null;
  try {
    key = readFileSync(file);
  } catch {
    key = null;
  }
  if (!key || key.length !== 32) {
    key = randomBytes(32);
    mkdirSync(resolved, { recursive: true });
    // Windows 忽略 POSIX 位，尽力而为；目录本身在用户数据区内受系统权限保护。
    try {
      writeFileSync(file, key, { mode: 0o600 });
    } catch {
      writeFileSync(file, key);
    }
  }
  keysByDirectory.set(resolved, key);
  return key;
}

// 数据目录搬迁时清理旧目录的密钥缓存，避免继续用旧密钥加密新目录数据。
export function forgetSecretKey(directory: string) {
  keysByDirectory.delete(path.resolve(directory));
}

function encryptValue(directory: string, plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", loadKey(directory), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `${PREFIX}${iv.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${encrypted.toString("base64")}`;
}

function decryptValue(directory: string, stored: string): string {
  if (!stored.startsWith(PREFIX)) return stored;
  try {
    const [ivPart, tagPart, dataPart] = stored.slice(PREFIX.length).split(":");
    if (!ivPart || !tagPart || !dataPart) return "";
    const decipher = createDecipheriv("aes-256-gcm", loadKey(directory), Buffer.from(ivPart, "base64"));
    decipher.setAuthTag(Buffer.from(tagPart, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(dataPart, "base64")), decipher.final()]).toString("utf8");
  } catch {
    // 密钥不匹配（如手动恢复旧目录）时不抛错，清空让用户重新填写。
    return "";
  }
}

// 深遍历：命中敏感键名的字符串值被转换；敏感容器内所有字符串叶子都被转换，其余原样保留（兼容旧明文数据）。
function transformSecrets(value: unknown, directory: string, mode: "encrypt" | "decrypt", force = false): unknown {
  if (Array.isArray(value)) return value.map((item) => transformSecrets(item, directory, mode, force));
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      const sensitive = force || SECRET_KEY_PATTERN.test(key);
      if (sensitive && typeof child === "string") {
        next[key] = child ? (mode === "encrypt" ? encryptValue(directory, child) : decryptValue(directory, child)) : child;
      } else if (child && typeof child === "object") {
        next[key] = transformSecrets(child, directory, mode, sensitive);
      } else {
        next[key] = child;
      }
    }
    return next;
  }
  return value;
}

export function encryptSecretTree<T>(value: T, directory: string): T {
  return transformSecrets(value, directory, "encrypt") as T;
}

export function decryptSecretTree<T>(value: T, directory: string): T {
  return transformSecrets(value, directory, "decrypt") as T;
}

export { SECRET_KEY_PATTERN };
