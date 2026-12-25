const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");

const REPOSITORY_ROOT = path.resolve(__dirname, "../..");
const SHARED_CHAT_CACHE = path.join(REPOSITORY_ROOT, "apps/electron/injected-runtime/vue-userList/electron/chat-cache.js");
const MODEL_CONFIG_DIRECTORY = "config";
const MODEL_CONFIG_FILE = "ai-chat-model-config.json.enc";
const MODEL_CONFIG_KEY_FILE = "ai-chat-model-config.key";
const MODEL_CONFIG_AAD = Buffer.from("langchain-next-demo:dev-model-config:v1", "utf8");
const CIPHER_ALGORITHM = "aes-256-gcm";
const FORMAT_VERSION = 1;
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MAX_CHAT_BODY_BYTES = 512 * 1024 * 1024;
const MAX_MODEL_BODY_BYTES = 16 * 1024 * 1024;
const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

// 解析开发环境本地文件位置：会话、日志与模型配置都保存在当前项目目录内，且已被根 .gitignore 排除。
function resolveDevStoragePaths(projectRoot = REPOSITORY_ROOT, env = process.env) {
  const root = path.resolve(projectRoot || REPOSITORY_ROOT);
  const dataDirectory = path.resolve(root, env.CHAT_DATA_DIRECTORY || ".chat-data");
  return {
    projectRoot: root,
    chatDataDirectory: dataDirectory,
    serviceLogFile: path.join(dataDirectory, "service.log"),
    modelConfigFile: path.join(root, MODEL_CONFIG_DIRECTORY, MODEL_CONFIG_FILE),
    modelKeyFile: path.join(root, MODEL_CONFIG_DIRECTORY, MODEL_CONFIG_KEY_FILE),
  };
}

// 校验密钥长度，密钥文件损坏时明确报错，避免重新生成密钥导致已有加密配置无法恢复。
function assertKeyBytes(key, keyFile) {
  if (!Buffer.isBuffer(key) || key.length !== KEY_BYTES) {
    throw new Error(`本地加密配置密钥格式无效：${keyFile}`);
  }
  return key;
}

// 读取本机 32 字节密钥；首次保存时才创建，已有配置文件缺少密钥时直接报错。
async function readEncryptionKey(keyFile, createIfMissing) {
  let key;
  try {
    key = await fs.readFile(keyFile);
  } catch (error) {
    if (error && error.code === "ENOENT") key = null;
    else throw error;
  }
  if (key) return assertKeyBytes(key, keyFile);
  if (!createIfMissing) throw new Error(`本地加密配置密钥不存在：${keyFile}`);
  key = crypto.randomBytes(KEY_BYTES);
  await fs.mkdir(path.dirname(keyFile), { recursive: true });
  try {
    const handle = await fs.open(keyFile, "wx", 0o600);
    try {
      await handle.writeFile(key);
      await handle.sync();
    } finally {
      await handle.close();
    }
    return key;
  } catch (error) {
    // 多进程同时首次保存时由成功创建的一方提供密钥，其他进程读取同一份密钥。
    if (error && error.code === "EEXIST") return assertKeyBytes(await fs.readFile(keyFile), keyFile);
    throw error;
  }
}

// 同目录临时文件写完后原子替换，失败时保留旧配置并清理临时文件。
async function writeFileAtomic(file, contents, mode = 0o600) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${crypto.randomUUID()}.tmp`;
  let handle;
  try {
    handle = await fs.open(temporary, "wx", mode);
    await handle.writeFile(contents);
    await handle.sync();
    await handle.close();
    handle = undefined;
    await fs.rename(temporary, file);
  } catch (error) {
    if (handle) await handle.close().catch(() => {});
    await fs.rm(temporary, { force: true }).catch(() => {});
    throw error;
  }
}

// 用 AES-256-GCM 加密完整 JSON 文本，文件只保留版本、算法和密文参数，不暴露任何配置字段。
function encryptConfigText(plainText, key) {
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv(CIPHER_ALGORITHM, key, iv);
  cipher.setAAD(MODEL_CONFIG_AAD);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const envelope = {
    version: FORMAT_VERSION,
    algorithm: CIPHER_ALGORITHM,
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: encrypted.toString("base64"),
  };
  return `${JSON.stringify(envelope)}\n`;
}

// 解密并校验完整性；密钥不匹配、密文被修改或格式损坏时抛出统一错误。
function decryptConfigText(storedText, key) {
  let envelope;
  try {
    envelope = JSON.parse(storedText);
  } catch {
    throw new Error("本地加密模型配置文件格式无效");
  }
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope) || envelope.version !== FORMAT_VERSION || envelope.algorithm !== CIPHER_ALGORITHM) {
    throw new Error("本地加密模型配置文件格式无效");
  }
  const { iv, tag, data } = envelope;
  if (typeof iv !== "string" || typeof tag !== "string" || typeof data !== "string") {
    throw new Error("本地加密模型配置文件缺少密文字段");
  }
  const ivBuffer = Buffer.from(iv, "base64");
  const tagBuffer = Buffer.from(tag, "base64");
  const dataBuffer = Buffer.from(data, "base64");
  if (ivBuffer.length !== IV_BYTES || tagBuffer.length !== TAG_BYTES) throw new Error("本地加密模型配置文件参数无效");
  try {
    const decipher = crypto.createDecipheriv(CIPHER_ALGORITHM, key, ivBuffer);
    decipher.setAAD(MODEL_CONFIG_AAD);
    decipher.setAuthTag(tagBuffer);
    return Buffer.concat([decipher.update(dataBuffer), decipher.final()]).toString("utf8");
  } catch {
    throw new Error("本地加密模型配置文件无法解密，请检查密钥文件或重新保存配置");
  }
}

// 提供串行读写的加密 JSON 文件：写入排队提交，读取等待前一次写入，避免并发覆盖。
function createEncryptedJsonFile({ file, keyFile }) {
  let queue = Promise.resolve();

  async function readStored() {
    let storedText;
    try {
      storedText = await fs.readFile(file, "utf8");
    } catch (error) {
      if (error && error.code === "ENOENT") return null;
      throw error;
    }
    const key = await readEncryptionKey(keyFile, false);
    const plainText = decryptConfigText(storedText, key);
    try {
      return JSON.parse(plainText);
    } catch {
      throw new Error("本地加密模型配置文件内容无效");
    }
  }

  async function writeStored(value) {
    if (value === undefined) throw new Error("本地模型配置内容无效");
    const key = await readEncryptionKey(keyFile, true);
    const plainText = JSON.stringify(value);
    await writeFileAtomic(file, encryptConfigText(plainText, key));
  }

  function read() {
    return queue.then(readStored);
  }

  function write(value) {
    const operation = queue.then(() => writeStored(value));
    queue = operation.then(() => undefined, () => undefined);
    return operation;
  }

  return { file, keyFile, read, write };
}

// 限制本机开发请求体积并解析 JSON，超限或格式错误返回明确状态码。
function readJsonBody(request, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;
    request.on("data", (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > maxBytes) {
        done = true;
        const error = new Error("请求内容过大");
        error.statusCode = 413;
        reject(error);
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      if (done) return;
      done = true;
      const text = Buffer.concat(chunks).toString("utf8");
      if (!text) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch {
        const error = new Error("请求内容不是有效 JSON");
        error.statusCode = 400;
        reject(error);
      }
    });
    request.on("error", (error) => {
      if (done) return;
      done = true;
      reject(error);
    });
  });
}

// 发送本地接口 JSON 响应，禁止浏览器缓存配置读取结果。
function sendJson(response, statusCode, payload) {
  if (response.headersSent || response.destroyed) return;
  const body = JSON.stringify(payload);
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(body);
}

// 判断主机名是否为本机回环地址，兼容 IPv6 方括号写法。
function isLoopbackHostname(hostname) {
  const normalized = String(hostname || "").toLowerCase();
  return LOOPBACK_HOSTNAMES.has(normalized);
}

// 校验请求来自本机回环地址，并拒绝外部页面通过 Host 或 Origin 跨站访问开发存储接口。
function isTrustedDevRequest(request) {
  const address = request.socket && request.socket.remoteAddress;
  if (address && !LOOPBACK_ADDRESSES.has(address)) return false;
  const host = String(request.headers.host || "");
  if (host) {
    try {
      if (!isLoopbackHostname(new URL(`http://${host}`).hostname)) return false;
    } catch {
      return false;
    }
  }
  const origin = String(request.headers.origin || "");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (!["http:", "https:"].includes(parsed.protocol) || !isLoopbackHostname(parsed.hostname)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

// 拒绝非 JSON 内容类型的写请求，避免其他站点用简单跨站表单写入开发数据。
function hasJsonContentType(request) {
  return String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json");
}

// 创建 Vite 开发服务的本地存储中间件：会话走项目内 .chat-data，模型配置走独立加密文件。
function createDevStorageMiddleware(options = {}) {
  const projectRoot = path.resolve(typeof options === "string" ? options : options.projectRoot || REPOSITORY_ROOT);
  const env = (typeof options === "object" && options.env) || process.env;
  const paths = resolveDevStoragePaths(projectRoot, env);
  const modelConfigFile = (typeof options === "object" && options.modelConfigFile) || paths.modelConfigFile;
  const modelKeyFile = (typeof options === "object" && options.modelKeyFile) || paths.modelKeyFile;
  const modelStore = (typeof options === "object" && options.modelStore) || createEncryptedJsonFile({ file: modelConfigFile, keyFile: modelKeyFile });
  let chatStore = typeof options === "object" && options.chatCacheStore;
  if (!chatStore) {
    const { createChatCacheStore } = require(SHARED_CHAT_CACHE);
    chatStore = createChatCacheStore(paths.chatDataDirectory);
  }

  // 按 URL 路径和请求方法分派本地存储接口；未匹配请求交还 Vite 后续中间件。
  return async function devStorageMiddleware(request, response, next) {
    const pathname = new URL(request.url || "/", "http://127.0.0.1").pathname;
    const handled = ["/__dev/chat-cache/read", "/__dev/chat-cache/write", "/__dev/model-config"].includes(pathname);
    if (!handled) {
      next();
      return;
    }
    if (!isTrustedDevRequest(request)) {
      sendJson(response, 403, { error: "仅允许本机开发环境访问本地存储接口" });
      return;
    }
    try {
      if (pathname === "/__dev/chat-cache/read") {
        if (request.method !== "GET") {
          sendJson(response, 405, { error: "仅支持 GET" });
          return;
        }
        const snapshot = await chatStore.read();
        sendJson(response, 200, { snapshot });
        return;
      }
      if (pathname === "/__dev/chat-cache/write") {
        if (request.method !== "POST") {
          sendJson(response, 405, { error: "仅支持 POST" });
          return;
        }
        if (!hasJsonContentType(request)) {
          sendJson(response, 415, { error: "请求内容必须使用 JSON" });
          return;
        }
        const changes = await readJsonBody(request, MAX_CHAT_BODY_BYTES);
        await chatStore.write(changes);
        sendJson(response, 200, { ok: true });
        return;
      }
      if (request.method === "GET") {
        const stored = await modelStore.read();
        sendJson(response, 200, { config: stored && typeof stored === "object" && !Array.isArray(stored) ? stored.config || null : null });
        return;
      }
      if (request.method === "PUT") {
        if (!hasJsonContentType(request)) {
          sendJson(response, 415, { error: "请求内容必须使用 JSON" });
          return;
        }
        const payload = await readJsonBody(request, MAX_MODEL_BODY_BYTES);
        const config = payload && typeof payload === "object" && !Array.isArray(payload) ? payload.config : null;
        if (!config || typeof config !== "object" || Array.isArray(config)) {
          sendJson(response, 400, { error: "模型配置内容无效" });
          return;
        }
        await modelStore.write({ version: FORMAT_VERSION, config });
        sendJson(response, 200, { ok: true });
        return;
      }
      sendJson(response, 405, { error: "请求方法不受支持" });
    } catch (error) {
      if (response.destroyed) return;
      const statusCode = error && Number.isInteger(error.statusCode) ? error.statusCode : 500;
      sendJson(response, statusCode, { error: error instanceof Error ? error.message : "本地存储操作失败" });
    }
  };
}

module.exports = {
  MODEL_CONFIG_FILE,
  MODEL_CONFIG_KEY_FILE,
  createDevStorageMiddleware,
  createEncryptedJsonFile,
  encryptConfigText,
  decryptConfigText,
  resolveDevStoragePaths,
  writeFileAtomic,
};
