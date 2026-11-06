import * as assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as http from "node:http";
import * as os from "node:os";
import * as path from "node:path";
import { executeAutomationAction } from "./automation-runner";
import type { AutomationAction, AutomationMonitor, AutomationResult } from "./automation-types";

// 用真实执行结果逐项验证 runner，失败时保留具体的业务断言。
async function test(name: string, action: () => Promise<void>) {
  await action();
  console.log("ok", name);
}

// 给事件等待设置测试上限，事件到达后立即释放定时器。
async function within<T>(promise: Promise<T>, milliseconds = 4000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([promise, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("测试等待事件超时")), milliseconds);
    })]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// 临时文件、本地服务和命令只用于当前测试，结束后全部释放。
async function main() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "automation-runner-"));
  let status = 200;
  let networkFails = true;
  let redirectRequests = 0;
  let commandReady: (() => void) | undefined;
  let requestReady: (() => void) | undefined;
  let bodyClosed: (() => void) | undefined;
  // 本地服务模拟状态变化、网络断开、未结束响应及命令就绪事件。
  const server = http.createServer((request, response) => {
    if (request.url === "/network" && networkFails) {
      request.socket.destroy();
    } else if (request.url === "/command-ready") {
      response.end("ready");
      commandReady?.();
    } else if (request.url === "/slow") {
      requestReady?.();
    } else if (request.url === "/body") {
      response.on("close", () => bodyClosed?.());
      response.writeHead(200, { "Content-Type": "text/plain" });
      response.write("不结束的响应体");
    } else if (request.url === "/redirect-target") {
      redirectRequests += 1;
      response.end("target");
    } else {
      response.writeHead(status, status === 302 ? { Location: "/redirect-target" } : {});
      response.end("检查响应");
    }
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const signal = new AbortController().signal;
  // 保留明确 action 字段，仅把上一轮游标交给下一轮。
  const execute = (action: AutomationAction, previous?: AutomationMonitor, runSignal = signal): Promise<AutomationResult> => executeAutomationAction(action, previous, runSignal);
  try {
    await test("提醒成功并生成收件箱通知", async () => {
      const result = await execute({ kind: "reminder", message: "检查构建结果" });
      assert.equal(result.status, "succeeded");
      assert.match(result.summary, /检查构建结果/);
      assert.deepEqual(result.notice, { level: "info", summary: result.summary });
    });

    await test("命令保留引号、工作目录和真实退出码", async () => {
      const cwd = path.join(directory, "含空格目录");
      await fs.mkdir(cwd);
      await fs.writeFile(path.join(cwd, "含空格脚本.cjs"), "process.stdout.write(process.cwd() + '\\nquoted ok'); process.exit(7)");
      const result = await execute({ kind: "command", command: `"${process.execPath}" "含空格脚本.cjs"`, cwd, timeoutSeconds: 2 });
      assert.equal(result.status, "failed");
      assert.equal(result.exitCode, 7);
      assert.match(result.output, /quoted ok/);
      assert.ok(result.output.includes(cwd));
      assert.equal(result.notice?.level, "error");
      const success = await execute({ kind: "command", command: `"${process.execPath}" -e "process.stdout.write('success')"`, cwd, timeoutSeconds: 2 });
      assert.equal(success.status, "succeeded");
      assert.equal(success.exitCode, 0);
      assert.equal(success.output, "success");
    });

    await test("命令按 1 秒上限终止且拒绝越界超时", async () => {
      await fs.writeFile(path.join(directory, "hang.cjs"), "setInterval(() => {}, 1000)");
      const result = await within(execute({ kind: "command", command: `"${process.execPath}" hang.cjs`, cwd: directory, timeoutSeconds: 1 }));
      assert.equal(result.status, "failed");
      assert.notEqual(result.exitCode, 0);
      assert.match(result.output, /超时/);
      for (const timeoutSeconds of [0, 301, 1.5]) {
        await assert.rejects(execute({ kind: "command", command: "echo invalid", cwd: directory, timeoutSeconds }), /超时/);
      }
    });

    await test("命令输出沿用现有上限且保留截断提示", async () => {
      const result = await execute({ kind: "command", command: `"${process.execPath}" -e "process.stdout.write('x'.repeat(40000))"`, cwd: directory, timeoutSeconds: 2 });
      assert.equal(result.exitCode, 0);
      assert.match(result.output, /输出已截断/);
      assert.ok(result.output.length < 33_000);
    });

    await test("取消已运行命令抛出 AbortError 并终止进程", async () => {
      const controller = new AbortController();
      const pidFile = path.join(directory, "cancel.pid");
      await fs.writeFile(path.join(directory, "cancel.cjs"), `require('node:fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); fetch(${JSON.stringify(`${baseUrl}/command-ready`)}); setInterval(() => {}, 1000)`);
      commandReady = () => controller.abort();
      await assert.rejects(within(execute({ kind: "command", command: `"${process.execPath}" cancel.cjs`, cwd: directory, timeoutSeconds: 3 }, undefined, controller.signal)), { name: "AbortError" });
      const pid = Number(await fs.readFile(pidFile, "utf8"));
      assert.throws(() => process.kill(pid, 0), /ESRCH/);
      commandReady = undefined;
    });

    await test("HTTP 明确比较状态、不跟随跳转并去重异常与恢复", async () => {
      const action = { kind: "http", url: baseUrl, expectedStatus: 200, timeoutSeconds: 1 } as const;
      const healthy = await execute(action);
      assert.equal(healthy.status, "succeeded");
      assert.equal(healthy.notice, undefined);
      status = 302;
      const failed = await execute(action, healthy.monitor);
      assert.equal(failed.status, "failed");
      assert.equal(failed.notice?.level, "error");
      assert.ok(failed.monitor?.signature);
      assert.equal(redirectRequests, 0);
      assert.equal((await execute(action, failed.monitor)).notice, undefined);
      const expectedRedirect = await execute({ ...action, expectedStatus: 302 });
      assert.equal(expectedRedirect.status, "succeeded");
      status = 503;
      const changed = await execute(action, failed.monitor);
      assert.equal(changed.notice?.level, "error");
      assert.notEqual(changed.monitor?.signature, failed.monitor?.signature);
      status = 200;
      const recovered = await execute(action, changed.monitor);
      assert.equal(recovered.notice?.level, "recovery");
      assert.equal((await execute(action, recovered.monitor)).notice, undefined);
    });

    await test("HTTP 超时与取消清理请求，响应头后及时取消响应体", async () => {
      const action = { kind: "http", url: `${baseUrl}/slow`, expectedStatus: 200, timeoutSeconds: 1 } as const;
      const timedOut = await within(execute(action));
      assert.equal(timedOut.status, "failed");
      assert.ok(timedOut.monitor?.signature);
      assert.match(timedOut.output, /超时/);
      assert.equal((await within(execute(action, timedOut.monitor))).notice, undefined);
      const controller = new AbortController();
      requestReady = () => controller.abort();
      await assert.rejects(within(execute(action, undefined, controller.signal)), { name: "AbortError" });
      requestReady = undefined;
      const closed = new Promise<void>(resolve => { bodyClosed = resolve; });
      const headersOnly = await within(execute({ ...action, url: `${baseUrl}/body` }));
      assert.equal(headersOnly.status, "succeeded");
      await within(closed);
      bodyClosed = undefined;
    });

    await test("HTTP 网络故障保留签名并在恢复后通知一次", async () => {
      const action = { kind: "http", url: `${baseUrl}/network`, expectedStatus: 200, timeoutSeconds: 1 } as const;
      const failed = await execute(action);
      assert.equal(failed.status, "failed");
      assert.ok(failed.monitor?.signature);
      assert.equal(failed.notice?.level, "error");
      assert.equal((await execute(action, failed.monitor)).notice, undefined);
      networkFails = false;
      const recovered = await execute(action, failed.monitor);
      assert.equal(recovered.status, "succeeded");
      assert.equal(recovered.notice?.level, "recovery");
      assert.equal((await execute(action, recovered.monitor)).notice, undefined);
    });

    await test("日志首轮从 EOF 建立游标且按字面 UTF-8 字节跨轮匹配", async () => {
      const logPath = path.join(directory, "utf8.log");
      const keyword = "错误.*[a]";
      await fs.writeFile(logPath, `历史${keyword}\n`);
      const action = { kind: "log", path: logPath, keyword } as const;
      const baseline = await execute(action);
      assert.equal(baseline.status, "succeeded");
      assert.equal(baseline.notice, undefined);
      assert.equal(baseline.monitor?.log?.offset, Buffer.byteLength(`历史${keyword}\n`));
      const bytes = Buffer.from(keyword);
      await fs.appendFile(logPath, bytes.subarray(0, 4));
      const prefix = await execute(action, baseline.monitor);
      assert.equal(prefix.notice, undefined);
      assert.ok(Buffer.from(prefix.monitor!.log!.tail, "base64").length <= bytes.length - 1);
      await fs.appendFile(logPath, bytes.subarray(4));
      const matched = await execute(action, prefix.monitor);
      assert.equal(matched.notice?.level, "info");
      assert.equal((await execute(action, matched.monitor)).notice, undefined);
      await fs.appendFile(logPath, "x");
      const noRepeat = await execute(action, matched.monitor);
      assert.equal(noRepeat.notice, undefined);
      await fs.appendFile(logPath, keyword);
      assert.equal((await execute(action, noRepeat.monitor)).notice?.level, "info");
    });

    await test("日志每轮最多读取 256 KiB，后续轮次继续且保留跨块关键词", async () => {
      const logPath = path.join(directory, "large.log");
      await fs.writeFile(logPath, "");
      const action = { kind: "log", path: logPath, keyword: "监控关键字" } as const;
      const baseline = await execute(action);
      const keyword = Buffer.from(action.keyword);
      await fs.appendFile(logPath, Buffer.concat([Buffer.alloc(256 * 1024 - 3, "x"), keyword]));
      const first = await execute(action, baseline.monitor);
      assert.equal(first.monitor?.log?.offset, 256 * 1024);
      assert.equal(first.notice, undefined);
      const second = await execute(action, first.monitor);
      assert.equal(second.notice?.level, "info");
      assert.equal(second.monitor?.log?.offset, 256 * 1024 - 3 + keyword.length);
      assert.ok(Buffer.from(second.monitor!.log!.tail, "base64").length <= keyword.length - 1);
    });

    await test("日志截断和文件替换重置游标，不遗漏新文件内容", async () => {
      const logPath = path.join(directory, "rotation.log");
      const action = { kind: "log", path: logPath, keyword: "ALERT" } as const;
      await fs.writeFile(logPath, "old contents long enough");
      const baseline = await execute(action);
      await fs.writeFile(logPath, "ALERT");
      const truncated = await execute(action, baseline.monitor);
      assert.equal(truncated.notice?.level, "info");
      assert.equal(truncated.monitor?.log?.offset, 5);
      await fs.rename(logPath, `${logPath}.old`);
      await fs.writeFile(logPath, "long replacement ALERT");
      const replaced = await execute(action, truncated.monitor);
      assert.notEqual(replaced.monitor?.log?.identity, truncated.monitor?.log?.identity);
      assert.equal(replaced.notice?.level, "info");
      assert.equal(replaced.monitor?.log?.offset, Buffer.byteLength("long replacement ALERT"));
    });

    await test("日志单字节关键词不留尾巴，截断时不拼接旧尾部", async () => {
      const logPath = path.join(directory, "tail.log");
      await fs.writeFile(logPath, "");
      const single = { kind: "log", path: logPath, keyword: "x" } as const;
      const baseline = await execute(single);
      await fs.appendFile(logPath, "x");
      const matched = await execute(single, baseline.monitor);
      assert.equal(matched.notice?.level, "info");
      assert.equal(matched.monitor?.log?.tail, "");
      await fs.appendFile(logPath, "y");
      assert.equal((await execute(single, matched.monitor)).notice, undefined);
      const multiple = { ...single, keyword: "ALERT" };
      const changed = await execute(multiple);
      await fs.appendFile(logPath, "ALE");
      const prefix = await execute(multiple, changed.monitor);
      await fs.writeFile(logPath, "RT");
      const truncated = await execute(multiple, prefix.monitor);
      assert.equal(truncated.notice, undefined);
      assert.equal(truncated.monitor?.log?.offset, 2);
    });

    await test("日志文件故障去重，恢复保留游标且不扫历史", async () => {
      const logPath = path.join(directory, "recovery.log");
      const action = { kind: "log", path: logPath, keyword: "ALERT" } as const;
      await fs.writeFile(logPath, "history ALERT");
      const baseline = await execute(action);
      await fs.rename(logPath, `${logPath}.old`);
      const failed = await execute(action, baseline.monitor);
      assert.equal(failed.status, "failed");
      assert.equal(failed.notice?.level, "error");
      assert.deepEqual(failed.monitor?.log, baseline.monitor?.log);
      assert.equal((await execute(action, failed.monitor)).notice, undefined);
      await fs.rename(`${logPath}.old`, logPath);
      const recovered = await execute(action, failed.monitor);
      assert.equal(recovered.notice?.level, "recovery");
      assert.equal(recovered.monitor?.log?.offset, baseline.monitor?.log?.offset);
      assert.equal((await execute(action, recovered.monitor)).notice, undefined);
      const missing = { ...action, path: path.join(directory, "created-later.log") };
      const absent = await execute(missing);
      await fs.writeFile(missing.path, "historical ALERT");
      const created = await execute(missing, absent.monitor);
      assert.equal(created.notice?.level, "recovery");
      assert.equal(created.monitor?.log?.offset, Buffer.byteLength("historical ALERT"));
      assert.equal((await execute(missing, created.monitor)).notice, undefined);
    });

    await test("已取消的任务不执行提醒或文件检查", async () => {
      const controller = new AbortController();
      controller.abort();
      await assert.rejects(execute({ kind: "reminder", message: "不可执行" }, undefined, controller.signal), { name: "AbortError" });
      await assert.rejects(execute({ kind: "log", path: path.join(directory, "missing"), keyword: "x" }, undefined, controller.signal), { name: "AbortError" });
    });
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    const resolved = path.resolve(directory);
    if (path.dirname(resolved) === path.resolve(os.tmpdir()) && path.basename(resolved).startsWith("automation-runner-")) await fs.rm(resolved, { recursive: true, force: true });
  }
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
