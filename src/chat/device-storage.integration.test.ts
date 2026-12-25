import * as assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as os from "node:os";
import { bootstrap } from "../main";

// 真实 Nest HTTP 验证设备存储统计、工作树副本接口与来源限制，不接触已有用户数据。
async function main() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "device-storage-http-"));
  const dataDirectory = path.join(root, "chat-data");
  const worktreeRoot = path.join(dataDirectory, "worktrees");
  const worktreeDirectory = path.join(worktreeRoot, "fake-worktree");
  const repository = path.join(root, "repo");
  const gitDirectory = path.join(repository, ".git", "worktrees", "fake-worktree");
  const previousDirectory = process.env.CHAT_DATA_DIRECTORY;
  const previousDevStorage = process.env.CHAT_DEV_STORAGE;
  process.env.CHAT_DATA_DIRECTORY = dataDirectory;
  delete process.env.CHAT_DEV_STORAGE;
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  try {
    await fs.mkdir(worktreeDirectory, { recursive: true });
    await fs.mkdir(gitDirectory, { recursive: true });
    const realRepository = await fs.realpath(repository);
    const realGitDirectory = path.join(realRepository, ".git", "worktrees", "fake-worktree");
    await fs.writeFile(path.join(worktreeDirectory, ".git"), `gitdir: ${realGitDirectory}\n`, "utf8");
    await fs.writeFile(path.join(gitDirectory, "HEAD"), "ref: refs/heads/feature/验收\n", "utf8");
    await fs.writeFile(path.join(worktreeDirectory, "note.txt"), "工作树副本内容\n", "utf8");
    await fs.mkdir(dataDirectory, { recursive: true });
    const approvalFile = path.join(dataDirectory, "approval-allowlist.json");
    const logFile = path.join(dataDirectory, "service.log");
    await fs.writeFile(approvalFile, JSON.stringify({ [path.join(root, "workspace")]: ["fingerprint-a", "fingerprint-b"] }), "utf8");
    await fs.writeFile(logFile, "storage http log\n", "utf8");
    const expectedOtherBytes = (await fs.stat(approvalFile)).size + (await fs.stat(logFile)).size;

    app = await bootstrap({ port: 0, host: "127.0.0.1" });
    const baseUrl = await app.getUrl();
    const request = async (route: string, method = "GET", body?: unknown, origin?: string) => {
      const response = await fetch(`${baseUrl}/api/data/${route}`, {
        method,
        headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      return { status: response.status, body: await response.json() as any };
    };

    const storage = await request("storage");
    assert.equal(storage.status, 200);
    assert.equal(storage.body.approvalAllowlist.count, 2);
    assert.equal(storage.body.approvalAllowlist.workspaces, 1);
    assert.equal(storage.body.approvalAllowlist.sizeBytes, (await fs.stat(approvalFile)).size);
    assert.equal(storage.body.serviceLog.sizeBytes, (await fs.stat(logFile)).size);
    assert.ok(storage.body.otherBytes >= expectedOtherBytes);
    assert.equal(storage.body.dataDirectory, path.resolve(dataDirectory));

    assert.equal((await request("worktrees", "GET", undefined, "https://outside.example")).status, 403);
    const listed = await request("worktrees");
    assert.equal(listed.status, 200);
    assert.equal(listed.body.count, 1);
    assert.equal(listed.body.activeCount, 0);
    assert.ok(listed.body.totalBytes > 0);
    const entry = listed.body.entries[0];
    assert.equal(entry.branch, "feature/验收");
    assert.equal(entry.repositoryPath, realRepository);
    assert.equal(entry.active, false);
    assert.ok(entry.sizeBytes >= Buffer.byteLength("工作树副本内容\n"));

    assert.equal((await request("worktrees/remove", "POST", { ids: ["fake-worktree"] }, "https://outside.example")).status, 403);
    assert.equal((await request("worktrees/remove", "POST", {})).status, 400);
    assert.equal((await request("worktrees/remove", "POST", { ids: [] })).status, 400);
    assert.equal((await request("worktrees/remove", "POST", { ids: [123] })).status, 400);
    const rejected = await request("worktrees/remove", "POST", { ids: ["../escape"] });
    assert.equal(rejected.status, 200);
    assert.equal(rejected.body.results[0].ok, false);
    assert.ok(await fs.stat(worktreeDirectory).then(() => true, () => false), "非法标识不能删除托管目录之外的内容");

    const removed = await request("worktrees/remove", "POST", { ids: ["fake-worktree"] });
    assert.equal(removed.status, 200);
    assert.equal(removed.body.results[0].ok, true);
    assert.ok(removed.body.results[0].removedBytes > 0);
    assert.equal(removed.body.storage.count, 0);
    assert.equal(removed.body.storage.totalBytes, 0);
    assert.equal(await fs.stat(worktreeDirectory).then(() => true, () => false), false);

    await Promise.all([app.close(), app.close()]);
    app = undefined;
    console.log("ok 设备存储接口：其他运行数据统计、工作树副本列表与安全清理、跨域拒绝");
  } finally {
    await app?.close();
    if (previousDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY;
    else process.env.CHAT_DATA_DIRECTORY = previousDirectory;
    if (previousDevStorage === undefined) delete process.env.CHAT_DEV_STORAGE;
    else process.env.CHAT_DEV_STORAGE = previousDevStorage;
    if (path.dirname(root) === path.resolve(os.tmpdir()) && path.basename(root).startsWith("device-storage-http-")) {
      await fs.rm(root, { recursive: true, force: true });
    }
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
