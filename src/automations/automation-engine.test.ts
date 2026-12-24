import * as assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { createServer } from "node:http";
import { AutomationEngine } from "./automation-engine";

// 使用真实文件保存与读取，传入业务时间避免等待真实分钟。
async function main() {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "automation-engine-"));
  let engine: AutomationEngine | undefined;
  try {
    let now = 1_800_000_000_000;
    engine = new AutomationEngine(directory, () => now);
    await engine.open();
    const reminder = await engine.create({ name: "一次提醒", enabled: true, schedule: { kind: "once", at: now + 1000 }, action: { kind: "reminder", message: "检查测试" }, threadId: "thread-a" });
    await engine.tick(); assert.equal(engine.snapshot().runs.length, 0);
    now += 1000; await engine.tick(); await engine.idle();
    assert.equal(engine.snapshot().runs[0].status, "succeeded");
    assert.equal(engine.snapshot().notices[0].threadId, "thread-a");
    assert.equal(engine.snapshot().jobs[0].enabled, false);
    await engine.tick(); assert.equal(engine.snapshot().runs.length, 1);
    const recurring = await engine.create({ name: "循环提醒", enabled: true, schedule: { kind: "interval", minutes: 1 }, action: { kind: "reminder", message: "循环检查" } });
    now += 600_000; await engine.tick(); await engine.idle();
    assert.equal(engine.snapshot().runs.filter(item => item.jobId === recurring.id).length, 1);
    assert.ok(engine.snapshot().jobs.find(item => item.id === recurring.id)!.nextRunAt! > now);
    await engine.setEnabled(recurring.id, false); now += 60_000; await engine.tick(); await engine.idle();
    assert.equal(engine.snapshot().runs.length, 2);
    await assert.rejects(engine.create({ name: "无效", enabled: true, schedule: { kind: "interval", minutes: 0 }, action: { kind: "reminder", message: "无效" } }), /间隔/);
    await assert.rejects(engine.create({ name: "相对目录", enabled: false, schedule: { kind: "interval", minutes: 1 }, action: { kind: "command", command: "node -v", cwd: "relative", timeoutSeconds: 1 } }), /绝对/);
    await assert.rejects(engine.create({ name: "非字符串网址", enabled: false, schedule: { kind: "interval", minutes: 1 }, action: { kind: "http", url: ["http://127.0.0.1"], expectedStatus: 200, timeoutSeconds: 1 } }), /字符串/);
    const duplicate = new AutomationEngine(directory, () => now);
    await assert.rejects(duplicate.open(), /占用/);
    await engine.markRead(engine.snapshot().notices[0].id);
    await engine.close(); engine = new AutomationEngine(directory, () => now); await engine.open();
    assert.equal(engine.snapshot().notices[0].read, true);
    assert.equal(engine.snapshot().runs.length, 2);
    await engine.runNow(reminder.id); await engine.idle(); assert.equal(engine.snapshot().runs.length, 3);
    await engine.remove(reminder.id); assert.equal(engine.snapshot().runs.length, 3);
    // 用真实落盘后的屏障重现关闭与领取并发，关闭返回后不能留下仍运行的动作。
    const originalSave = engine["save"].bind(engine);
    let savedRun!: () => void; let releaseSave!: () => void;
    const savedRunPromise = new Promise<void>(resolve => { savedRun = resolve; });
    const saveBarrier = new Promise<void>(resolve => { releaseSave = resolve; });
    engine["save"] = async next => { await originalSave(next); if (next.runs.at(-1)?.status === "running") { savedRun(); await saveBarrier; } };
    const pendingRun = engine.runNow(recurring.id); await savedRunPromise;
    const closing = engine.close(); releaseSave(); await pendingRun; await closing;
    assert.equal(engine.snapshot().activeJobId, "");
    assert.notEqual(engine.snapshot().runs.at(-1)!.status, "running");
    engine = new AutomationEngine(directory, () => now); await engine.open();
    // 使用真实挂起 HTTP 请求验证互斥、停止与编辑保护，不依赖固定延时。
    let requestStarted!: () => void;
    const started = new Promise<void>(resolve => { requestStarted = resolve; });
    const server = createServer((_request, _response) => { requestStarted(); });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    try {
      const address = server.address(); assert.ok(address && typeof address === "object");
      const slow = await engine.create({ name: "可停止检查", enabled: false, schedule: { kind: "interval", minutes: 1 }, action: { kind: "http", url: `http://127.0.0.1:${address.port}`, expectedStatus: 200, timeoutSeconds: 30 } });
      await engine.runNow(slow.id); await started;
      await assert.rejects(engine.runNow(recurring.id), /运行中/);
      await assert.rejects(engine.update(slow.id, slow), /停止/);
      await assert.rejects(engine.remove(slow.id), /停止/);
      await assert.rejects(engine.clearJobs(), /正在运行/);
      await assert.rejects(engine.clearRuns(), /正在运行/);
      await engine.setEnabled(slow.id, false);
      assert.equal(engine.snapshot().runs.at(-1)!.status, "interrupted");
      assert.equal(engine.snapshot().activeJobId, "");
    } finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
    await engine.close(); engine = undefined;
    // 模拟实际磁盘写入失败，配置不能进入内存，后续调度也不能继续执行。
    engine = new AutomationEngine(directory, () => now); await engine.open();
    const dataPath = path.join(directory, "automations.json"); const backupPath = path.join(directory, "saved.json");
    await fs.rename(dataPath, backupPath); await fs.mkdir(dataPath);
    const previousCount = engine.snapshot().jobs.length;
    await assert.rejects(engine.create({ name: "不能保存", enabled: true, schedule: { kind: "once", at: now }, action: { kind: "reminder", message: "不应执行" } }), /保存失败/);
    assert.equal(engine.snapshot().jobs.length, previousCount); assert.ok(engine.snapshot().storageError);
    await engine.tick(); assert.equal(engine.snapshot().activeJobId, "");
    await engine.close(); engine = undefined;
    await fs.rmdir(dataPath); await fs.rename(backupPath, dataPath);
    // 主锁和回收锁的进程均已不存在时，确认嵌套恢复后仍只能有一个实例。
    const deadToken = "11111111-1111-4111-8111-111111111111";
    const deadRecovery = "22222222-2222-4222-8222-222222222222";
    const lockPath = path.join(directory, "automations.lock");
    await fs.writeFile(lockPath, JSON.stringify({ pid: 2147483647, token: deadToken }));
    await fs.writeFile(`${lockPath}.${deadToken}.recovery`, JSON.stringify({ pid: 2147483647, token: deadRecovery }));
    engine = new AutomationEngine(directory, () => now); await engine.open();
    const contender = new AutomationEngine(directory, () => now); await assert.rejects(contender.open(), /占用/); await contender.close();
    assert.equal(JSON.parse(await fs.readFile(lockPath, "utf8")).pid, process.pid);
    // 系统信号和桌面退出可能同时关闭同一服务，重复关闭必须共享资源释放过程。
    await Promise.all([engine.close(), engine.close()]); engine = undefined;
    const disk = JSON.parse(await fs.readFile(path.join(directory, "automations.json"), "utf8"));
    disk.runs[0].status = "running";
    await fs.writeFile(path.join(directory, "automations.json"), JSON.stringify(disk));
    engine = new AutomationEngine(directory, () => now); await engine.open();
    assert.equal(engine.snapshot().runs[0].status, "interrupted");
    assert.ok(engine.snapshot().notices.some(item => item.summary.includes("中断")));
    // 分项清理：通知、执行记录、任务配置各自独立，关闭重开后空结果也必须真实落盘。
    const beforeClear = engine.snapshot();
    assert.equal((await engine.clearNotices()).removed, beforeClear.notices.length);
    assert.equal(engine.snapshot().runs.length, beforeClear.runs.length);
    assert.equal(engine.snapshot().jobs.length, beforeClear.jobs.length);
    assert.equal((await engine.clearRuns()).removed, beforeClear.runs.length);
    assert.equal(engine.snapshot().jobs.length, beforeClear.jobs.length);
    assert.equal((await engine.clearJobs()).removed, beforeClear.jobs.length);
    assert.equal(engine.snapshot().jobs.length + engine.snapshot().runs.length + engine.snapshot().notices.length, 0);
    await engine.close(); engine = undefined;
    const clearedDisk = JSON.parse(await fs.readFile(path.join(directory, "automations.json"), "utf8"));
    assert.equal(clearedDisk.jobs.length + clearedDisk.runs.length + clearedDisk.notices.length, 0);
    await fs.writeFile(path.join(directory, "automations.json"), "{损坏");
    const broken = new AutomationEngine(directory, () => now);
    await assert.rejects(broken.open(), /读取/); await broken.close();
    assert.equal(await fs.readFile(path.join(directory, "automations.json"), "utf8"), "{损坏");
    console.log("ok 自动化时间触发、补跑合并、暂停、手动运行、持久恢复、实例锁和损坏保全");
  } finally {
    await engine?.close();
    if (path.dirname(directory) === path.resolve(os.tmpdir()) && path.basename(directory).startsWith("automation-engine-")) await fs.rm(directory, { recursive: true, force: true });
  }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
