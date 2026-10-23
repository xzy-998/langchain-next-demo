import * as assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { bootstrap } from "./main";

// 真实启动桌面后端，验证静态页面与 API 同源，且关闭后释放端口。
async function testDesktopServer() {
  const root = await mkdtemp(path.join(tmpdir(), "chat-desktop-http-"));
  await writeFile(path.join(root, "index.html"), "<!doctype html><title>desktop fixture</title>");
  await writeFile(path.join(root, "asset.js"), "window.fixture = true;");
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  try {
    app = await bootstrap({ port: 0, host: "127.0.0.1", frontendRoot: root });
    const url = await app.getUrl();
    assert.equal(new URL(url).hostname, "127.0.0.1");
    assert.notEqual(new URL(url).port, "32000");
    assert.match(await fetch(url).then(response => response.text()), /desktop fixture/);
    assert.equal(await fetch(`${url}/asset.js`).then(response => response.text()), "window.fixture = true;");
    assert.equal((await fetch(`${url}/api/plugins`)).status, 200);
    assert.equal((await fetch(`${url}/missing.js`)).status, 404);
    await app.close();
    app = undefined;
    await assert.rejects(fetch(url));
    console.log("桌面后端同源静态资源、API 与退出释放测试通过");
  } finally {
    await app?.close();
    await rm(root, { recursive: true, force: true });
  }
}

// 测试失败时返回非零退出码，供打包前检查使用。
void testDesktopServer().catch(error => { console.error(error); process.exitCode = 1; });
