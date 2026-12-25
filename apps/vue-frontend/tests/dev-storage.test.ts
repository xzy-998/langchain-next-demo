import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createEncryptedJsonFile, createDevStorageMiddleware, resolveDevStoragePaths } = require("../../../scripts/lib/dev-storage.cjs") as {
  createEncryptedJsonFile: (options: { file: string; keyFile: string }) => {
    read: () => Promise<unknown>;
    write: (value: unknown) => Promise<void>;
  };
  createDevStorageMiddleware: (options: { projectRoot: string }) => (request: any, response: any, next: () => void) => void;
  resolveDevStoragePaths: (projectRoot: string) => { chatDataDirectory: string; serviceLogFile: string; modelConfigFile: string; modelKeyFile: string };
};

const root = await mkdtemp(path.join(tmpdir(), "chat-dev-storage-"));
const paths = resolveDevStoragePaths(root);
assert.equal(paths.chatDataDirectory, path.resolve(root, ".chat-data"));
assert.equal(paths.serviceLogFile, path.join(path.resolve(root, ".chat-data"), "service.log"));
assert.equal(paths.modelConfigFile, path.join(path.resolve(root), "config", "ai-chat-model-config.json.enc"));
assert.equal(paths.modelKeyFile, path.join(path.resolve(root), "config", "ai-chat-model-config.key"));

const middleware = createDevStorageMiddleware({ projectRoot: root });
const server = createServer((request, response) => middleware(request, response, () => {
  response.statusCode = 404;
  response.end("not found");
}));
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
const origin = `http://127.0.0.1:${address && typeof address === "object" ? address.port : 0}`;

async function requestJson(route: string, init?: RequestInit) {
  const response = await fetch(`${origin}${route}`, init);
  return { status: response.status, body: await response.json() as any };
}

const provider = {
  id: "provider-test",
  name: "测试供应商",
  remark: "本地加密验证",
  website: "",
  apiKey: "test-key",
  baseUrl: "https://example.test/v1",
  presetId: "",
  models: [{ id: "model-test", name: "测试模型", model: "test-model", baseUrl: "https://example.test/v1", contextWindow: 128000 }],
  subModelId: "",
  subEffort: "",
};
const role = { id: "role-test", name: "测试角色", kind: "general", modelId: "model-test", instructions: "仅用于本地存储测试", tools: ["read_file"] };
const template = { id: "flow-test", name: "测试流程", steps: ["role-test"], maxRepairRounds: 0 };
const config = { providers: [provider], roles: [role], templates: [template] };

try {
  const initial = await requestJson("/__dev/model-config");
  assert.equal(initial.status, 200);
  assert.equal(initial.body.config, null);
  await assert.rejects(stat(paths.modelConfigFile), /ENOENT/);
  await assert.rejects(stat(paths.modelKeyFile), /ENOENT/);

  const saved = await requestJson("/__dev/model-config", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config }),
  });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body, { ok: true });

  const encrypted = await readFile(paths.modelConfigFile, "utf8");
  assert.equal(encrypted.includes("test-key"), false);
  assert.equal(encrypted.includes("example.test"), false);
  assert.equal(encrypted.includes("测试供应商"), false);
  const envelope = JSON.parse(encrypted);
  assert.equal(envelope.version, 1);
  assert.equal(envelope.algorithm, "aes-256-gcm");
  assert.equal(typeof envelope.iv, "string");
  assert.equal(typeof envelope.tag, "string");
  assert.equal(typeof envelope.data, "string");
  assert.equal((await stat(paths.modelKeyFile)).size, 32);

  const loaded = await requestJson("/__dev/model-config");
  assert.equal(loaded.status, 200);
  assert.deepEqual(loaded.body.config, config);

  const invalid = await requestJson("/__dev/model-config", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config: "invalid" }),
  });
  assert.equal(invalid.status, 400);
  const rejectedType = await requestJson("/__dev/model-config", {
    method: "PUT",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ config }),
  });
  assert.equal(rejectedType.status, 415);
  const rejectedOrigin = await requestJson("/__dev/model-config", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Origin: "https://outside.example" },
    body: JSON.stringify({ config }),
  });
  assert.equal(rejectedOrigin.status, 403);

  // 密文被篡改时必须拒绝读取，不能返回部分配置或静默覆盖密钥。
  const tamperedFile = path.join(root, "tampered.enc");
  await import("node:fs/promises").then(({ writeFile }) => writeFile(tamperedFile, encrypted.replace(/"data":"[^"]+"/, '"data":"AAAA"'), "utf8"));
  const tamperedStore = createEncryptedJsonFile({ file: tamperedFile, keyFile: paths.modelKeyFile });
  await assert.rejects(tamperedStore.read(), /无法解密/);

  // 会话与偏好落入项目 .chat-data，敏感字段保持密文，重新读取能完整还原。
  const thread = { id: "thread-one", title: "本地文件会话", items: [{ id: "item-one", role: "user", kind: "message", text: "你好", createdAt: 1 }], queued: [] };
  const changes = { threads: [thread], deletedThreadIds: [], values: { "chat-prefs-v2": { theme: "dark", apiKey: "test-key" } } };
  const written = await requestJson("/__dev/chat-cache/write", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  assert.equal(written.status, 200);
  const stateText = await readFile(path.join(paths.chatDataDirectory, "state.json"), "utf8");
  assert.equal(stateText.includes("test-key"), false);
  assert.equal(stateText.includes("enc:v1:"), true);
  const cacheRead = await requestJson("/__dev/chat-cache/read");
  assert.equal(cacheRead.status, 200);
  assert.deepEqual(cacheRead.body.snapshot.threads, [thread]);
  assert.equal(cacheRead.body.snapshot.values["chat-prefs-v2"].apiKey, "test-key");

  console.log("dev-storage.test.ts passed（独立加密配置、篡改校验与本地会话文件）");
} finally {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(root, { recursive: true, force: true });
}
