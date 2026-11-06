import * as assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as os from "node:os";
import { request as httpRequest } from "node:http";
import { bootstrap } from "../main";
import { AutomationsService } from "./automations.service";

// 真实 Nest HTTP 和文件持久化验收，不接触用户目录、模型密钥或已有任务。
async function main() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "automation-http-"));
  const previousDirectory = process.env.CHAT_DATA_DIRECTORY;
  process.env.CHAT_DATA_DIRECTORY = directory;
  let app: Awaited<ReturnType<typeof bootstrap>> | undefined;
  try {
    app = await bootstrap({ port: 0, host: "127.0.0.1" }); const url = `${await app.getUrl()}/api/automations`;
    // 请求和响应均使用真实 HTTP，断言配置失败不会形成后台任务。
    const request = async (route: string, method = "GET", body?: unknown, origin?: string) => {
      const response = await fetch(`${url}${route}`, { method, headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
      return { status: response.status, body: await response.json() as any };
    };
    assert.equal((await request("/jobs", "POST", {})).status, 400);
    assert.equal((await request("", "GET", undefined, "https://outside.example")).status, 403);
    assert.equal((await fetch(url, { headers: { Origin: "http://outside.example", Host: "outside.example" } })).status, 403);
    // 原生 HTTP 确保 Host 真正写入请求，不依赖 fetch 对受控头的处理规则。
    const externalHostStatus = await new Promise<number>((resolve, reject) => {
      const request = httpRequest(url, { headers: { Host: "outside.example" } }, response => { response.resume(); response.on("end", () => resolve(response.statusCode!)); });
      request.on("error", reject); request.end();
    });
    assert.equal(externalHostStatus, 403);
    const created = await request("/jobs", "POST", { name: "HTTP 提醒验收", enabled: false, schedule: { kind: "interval", minutes: 1 }, action: { kind: "reminder", message: "查看测试" } });
    assert.equal(created.status, 200); const id = created.body.id;
    assert.equal((await request(`/jobs/${id}/run`, "POST")).status, 200);
    await app.get(AutomationsService).engine.idle();
    let snapshot = (await request("")).body;
    const unchanged = await fetch(url); const tag = unchanged.headers.get("etag")!; await unchanged.arrayBuffer();
    const cached = await fetch(url, { headers: { "If-None-Match": tag } });
    assert.equal(cached.status, 304); assert.equal((await cached.text()).length, 0);
    assert.equal(snapshot.runs[0].status, "succeeded"); assert.equal(snapshot.notices[0].read, false);
    assert.equal(snapshot.jobs[0].enabled, false);
    assert.equal((await request(`/notices/${snapshot.notices[0].id}/read`, "POST")).status, 200);
    const changed = await fetch(url, { headers: { "If-None-Match": tag } }); assert.equal(changed.status, 200); await changed.arrayBuffer();
    assert.equal((await request(`/jobs/${id}/enabled`, "POST", { enabled: true })).status, 200);
    assert.equal((await request(`/jobs/${id}/enabled`, "POST", { enabled: false })).status, 200);
    snapshot = (await request("")).body; assert.equal(snapshot.notices[0].read, true); assert.equal(snapshot.jobs[0].nextRunAt, null);
    // 桌面退出与系统信号可能同时触发，真实 Nest 生命周期也必须能重复关闭。
    await Promise.all([app.close(), app.close()]); app = undefined;
    const disk = JSON.parse(await fs.readFile(path.join(directory, "automations.json"), "utf8"));
    assert.equal(disk.jobs[0].id, id); assert.equal(disk.notices[0].read, true);
    assert.equal(await fs.stat(path.join(directory, "automations.lock")).then(() => true, () => false), false);
    console.log("ok 自动化 HTTP 配置、执行、暂停、已读、跨域拒绝与实际磁盘保存");
  } finally {
    await app?.close();
    if (previousDirectory === undefined) delete process.env.CHAT_DATA_DIRECTORY; else process.env.CHAT_DATA_DIRECTORY = previousDirectory;
    if (path.dirname(directory) === path.resolve(os.tmpdir()) && path.basename(directory).startsWith("automation-http-")) await fs.rm(directory, { recursive: true, force: true });
  }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
