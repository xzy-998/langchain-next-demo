import * as fs from "node:fs/promises";
import * as path from "node:path";
import { randomUUID } from "node:crypto";
import { executeAutomationAction } from "./automation-runner";
import type { AutomationInput, AutomationJob, AutomationNotice, AutomationRun, AutomationSnapshot, AutomationState } from "./automation-types";

// 仅复制明确配置字段；接口与磁盘恢复共用校验，不推断路径、动作或时间。
export function validateAutomationInput(value: unknown): AutomationInput {
  if (!value || typeof value !== "object") throw new Error("任务配置无效");
  const input = value as AutomationInput;
  if (typeof input.name !== "string" || !input.name.trim() || input.name.length > 100 || typeof input.enabled !== "boolean") throw new Error("请填写 1～100 字符的名称和明确启用状态");
  if (input.threadId !== undefined && (typeof input.threadId !== "string" || !input.threadId || input.threadId.length > 200)) throw new Error("关联会话标识无效");
  const schedule = input.schedule;
  if (!schedule || (schedule.kind !== "once" && schedule.kind !== "interval")) throw new Error("请选择一次性或间隔计划");
  if (schedule.kind === "once" && (!Number.isSafeInteger(schedule.at) || schedule.at <= 0 || schedule.at > 8_640_000_000_000_000)) throw new Error("计划时间无效");
  if (schedule.kind === "interval" && (!Number.isInteger(schedule.minutes) || schedule.minutes < 1 || schedule.minutes > 10080)) throw new Error("间隔必须为 1～10080 分钟的整数");
  const action = input.action;
  if (!action || !["reminder", "command", "http", "log"].includes(action.kind)) throw new Error("请选择明确的任务类型");
  // 所有可执行命令与外部检查均要求界面给出超时；日志路径必须绝对。
  if ((action.kind === "command" || action.kind === "http") && (!Number.isInteger(action.timeoutSeconds) || action.timeoutSeconds < 1 || action.timeoutSeconds > 300)) throw new Error("超时必须为 1～300 秒的整数");
  if (action.kind === "reminder" && (typeof action.message !== "string" || !action.message.trim() || action.message.length > 4000)) throw new Error("提醒内容必须为 1～4000 字符");
  if (action.kind === "command" && (typeof action.command !== "string" || !action.command.trim() || action.command.length > 4000 || typeof action.cwd !== "string" || !path.isAbsolute(action.cwd) || action.cwd.includes("\0"))) throw new Error("请填写命令和有效的绝对工作目录");
  if (action.kind === "log" && (typeof action.path !== "string" || !path.isAbsolute(action.path) || action.path.includes("\0") || typeof action.keyword !== "string" || !action.keyword || Buffer.byteLength(action.keyword) > 1024)) throw new Error("请填写绝对日志路径及不超过 1024 字节的字面关键字");
  if (action.kind === "http") {
    if (typeof action.url !== "string") throw new Error("HTTP 地址必须为字符串");
    let url: URL;
    try { url = new URL(action.url); } catch { throw new Error("HTTP 地址无效"); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.hash || url.href.length > 4096) throw new Error("请使用不含账号密码或片段的 HTTP/HTTPS 地址");
    if (!Number.isInteger(action.expectedStatus) || action.expectedStatus < 100 || action.expectedStatus > 599) throw new Error("预期 HTTP 状态码必须为 100～599");
  }
  if ((action.kind === "http" || action.kind === "log") && schedule.kind !== "interval") throw new Error("后台监控必须使用间隔计划");
  const selectedAction = action.kind === "reminder" ? { kind: action.kind, message: action.message.trim() } : action.kind === "command" ? { kind: action.kind, command: action.command.trim(), cwd: action.cwd, timeoutSeconds: action.timeoutSeconds } : action.kind === "http" ? { kind: action.kind, url: action.url, expectedStatus: action.expectedStatus, timeoutSeconds: action.timeoutSeconds } : { kind: action.kind, path: action.path, keyword: action.keyword };
  return { name: input.name.trim(), enabled: input.enabled, ...(input.threadId !== undefined ? { threadId: input.threadId } : {}), schedule: schedule.kind === "once" ? { kind: "once", at: schedule.at } : { kind: "interval", minutes: schedule.minutes }, action: selectedAction };
}

// 一个数据目录只运行一个调度器；所有状态更新先原子保存，再允许执行或显示成功。
export class AutomationEngine {
  private state: AutomationState = { version: 1, jobs: [], runs: [], notices: [] };
  private queue: Promise<unknown> = Promise.resolve();
  private active?: { jobId: string; controller: AbortController; promise: Promise<void> };
  private lockToken = "";
  private opened = false;
  private closing = false;
  private storageError = "";
  private revision = 0;
  private readonly instanceId = randomUUID();
  private closePromise?: Promise<void>;
  constructor(private readonly directory: string, private readonly now = Date.now) {}

  // 返回独立快照，调用者不能绕过磁盘提交直接修改任务。
  snapshot(): AutomationSnapshot { return structuredClone({ ...this.state, directory: this.directory, storageError: this.storageError, activeJobId: this.active?.jobId || "" }); }

  // 状态未变化时轮询只返回版本确认，避免反复传输历史命令输出。
  revisionToken() { return `${this.instanceId}-${this.revision}-${this.active?.jobId || "idle"}-${this.storageError ? "failed" : "ok"}`; }

  // 串行执行状态更新，前一次失败不破坏后续错误展示与关闭操作。
  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.queue.then(operation);
    this.queue = result.catch(() => undefined);
    return result;
  }

  // 检查磁盘数据完整性，拒绝损坏状态，避免把未知记录当成空数据覆盖。
  private validateState(value: unknown): AutomationState {
    const state = value as AutomationState;
    if (!state || state.version !== 1 || !Array.isArray(state.jobs) || !Array.isArray(state.runs) || !Array.isArray(state.notices) || state.jobs.length > 100 || state.runs.length > 200 || state.notices.length > 200) throw new Error("自动化数据结构无效");
    const ids = new Set<string>();
    for (const job of state.jobs) {
      validateAutomationInput(job);
      if (!job.id || ids.has(job.id) || !Number.isFinite(job.createdAt) || !Number.isFinite(job.updatedAt) || (job.nextRunAt !== null && !Number.isSafeInteger(job.nextRunAt))) throw new Error("任务记录无效");
      ids.add(job.id);
      const cursor = job.monitor?.log;
      if (cursor && (typeof cursor.identity !== "string" || !Number.isSafeInteger(cursor.offset) || cursor.offset < 0 || typeof cursor.tail !== "string" || cursor.tail.length > 1400)) throw new Error("日志游标无效");
      if (job.monitor?.signature !== undefined && typeof job.monitor.signature !== "string") throw new Error("监控状态无效");
    }
    for (const run of state.runs) if (!run.id || !run.jobId || typeof run.jobName !== "string" || !["running", "succeeded", "failed", "interrupted"].includes(run.status) || !["schedule", "manual"].includes(run.source) || !Number.isFinite(run.startedAt) || typeof run.summary !== "string" || typeof run.output !== "string") throw new Error("执行记录无效");
    for (const notice of state.notices) if (!notice.id || !notice.runId || !notice.jobId || typeof notice.jobName !== "string" || !["info", "error", "recovery"].includes(notice.level) || typeof notice.read !== "boolean" || !Number.isFinite(notice.createdAt) || typeof notice.summary !== "string") throw new Error("收件箱记录无效");
    return state;
  }

  // 写入本轮独占临时文件后原子替换，失败保留原文件并停止继续调度。
  private async save(next: AutomationState) {
    const temporary = path.join(this.directory, `automations-${this.lockToken}.tmp`);
    try {
      await fs.writeFile(temporary, JSON.stringify(next), { flag: "wx" });
      await fs.rename(temporary, path.join(this.directory, "automations.json"));
      this.state = next;
      this.revision++;
    } catch (failure) {
      this.storageError = `自动化保存失败，已停止调度：${failure instanceof Error ? failure.message : "未知错误"}`;
      throw new Error(this.storageError);
    } finally { await fs.rm(temporary, { force: true }).catch(() => undefined); }
  }

  // 数据目录使用独占锁；只在确认原进程不存在时回收异常退出留下的锁。
  async open() {
    if (this.opened) return;
    await fs.mkdir(this.directory, { recursive: true });
    const token = randomUUID();
    await this.acquireLockFile(path.join(this.directory, "automations.lock"), token);
    this.lockToken = token;
    try {
      let content: string | undefined;
      try { content = await fs.readFile(path.join(this.directory, "automations.json"), "utf8"); }
      catch (failure) { if ((failure as NodeJS.ErrnoException).code !== "ENOENT") throw failure; }
      if (content !== undefined) this.state = this.validateState(JSON.parse(content));
      const next = structuredClone(this.state);
      for (const run of next.runs.filter(item => item.status === "running")) {
        run.status = "interrupted"; run.finishedAt = this.now(); run.summary = "上次服务退出，执行已中断，请核对实际结果";
        this.addNotice(next, run, "error", run.summary);
      }
      await this.save(next); this.opened = true;
    } catch (failure) {
      this.storageError = `自动化读取或恢复失败：${failure instanceof Error ? failure.message : "未知错误"}`;
      await this.releaseLock(); throw new Error(this.storageError);
    }
  }

  // 回收锁同样保存进程归属；按旧令牌建立独占回收锁，崩溃遗留时逐层安全恢复。
  private async acquireLockFile(filePath: string, token: string, depth = 0): Promise<void> {
    if (depth > 8) throw new Error("自动化恢复锁层数异常，请检查数据目录");
    try { await fs.writeFile(filePath, JSON.stringify({ pid: process.pid, token }), { flag: "wx" }); return; }
    catch (failure) { if ((failure as NodeJS.ErrnoException).code !== "EEXIST") throw failure; }
    let existing: { pid: number; token: string };
    try { existing = JSON.parse(await fs.readFile(filePath, "utf8")); } catch { throw new Error("自动化目录锁无法读取，请检查原服务占用"); }
    if (!Number.isInteger(existing.pid) || existing.pid <= 0 || typeof existing.token !== "string" || !/^[a-f0-9-]{36}$/.test(existing.token)) throw new Error("自动化目录锁无效，请检查原服务占用");
    let alive = true;
    try { process.kill(existing.pid, 0); } catch (error) { if ((error as NodeJS.ErrnoException).code === "ESRCH") alive = false; }
    if (alive) throw new Error("自动化数据目录已被其他服务占用");
    const recoveryPath = `${filePath}.${existing.token}.recovery`;
    await this.acquireLockFile(recoveryPath, token, depth + 1);
    try {
      const current = await fs.readFile(filePath, "utf8").then(text => JSON.parse(text), (error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return undefined; throw error; });
      if (current && (current.token !== existing.token || current.pid !== existing.pid)) throw new Error("自动化数据目录占用已变化");
      if (current) await fs.unlink(filePath);
      await fs.writeFile(filePath, JSON.stringify({ pid: process.pid, token }), { flag: "wx" });
    } finally { await this.releaseLockFile(recoveryPath, token); }
  }

  // 仅删除明确属于本实例令牌的文件，不清理其他恢复者或运行实例的锁。
  private async releaseLockFile(filePath: string, token: string) {
    const existing = await fs.readFile(filePath, "utf8").then(text => JSON.parse(text), (error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return undefined; throw error; });
    if (existing?.token === token) await fs.unlink(filePath);
  }

  // 锁只由持有同一令牌的实例解除，关闭失败的第二实例不能释放运行中服务的锁。
  private async releaseLock() {
    if (!this.lockToken) return;
    await this.releaseLockFile(path.join(this.directory, "automations.lock"), this.lockToken);
    this.lockToken = "";
  }

  // 停止后不再启动新工作，等待取消结果落盘后才释放实例锁。
  close(): Promise<void> {
    this.closing = true;
    if (!this.closePromise) this.closePromise = (async () => {
      // 领取动作可能正在保存运行标记，先等其离开队列再读取最终活动引用。
      await this.queue;
      this.active?.controller.abort();
      await this.idle(); await this.releaseLock(); this.opened = false;
    })();
    return this.closePromise;
  }

  // 存储故障和服务关闭时均拒绝修改，不静默丢弃新配置。
  private assertReady() { if (!this.opened || this.closing || this.storageError) throw new Error(this.storageError || "自动化服务未就绪"); }

  // 创建仅使用明确配置；间隔首次执行在下一个间隔，一次任务按指定时间执行。
  async create(value: unknown): Promise<AutomationJob> {
    const input = validateAutomationInput(value);
    return this.serialize(async () => {
      this.assertReady(); if (this.state.jobs.length >= 100) throw new Error("最多保存 100 个自动化任务");
      const next = structuredClone(this.state); const timestamp = this.now();
      const job: AutomationJob = { ...input, id: randomUUID(), createdAt: timestamp, updatedAt: timestamp, nextRunAt: input.enabled ? input.schedule.kind === "once" ? input.schedule.at : timestamp + input.schedule.minutes * 60_000 : null };
      next.jobs.push(job); await this.save(next); return structuredClone(job);
    });
  }

  // 编辑运行中任务必须先停止；修改检查条件后重建监控基线，不沿用旧条件游标。
  async update(id: string, value: unknown) {
    const input = validateAutomationInput(value);
    return this.serialize(async () => {
      this.assertReady(); if (this.active?.jobId === id) throw new Error("请先停止任务再编辑");
      const next = structuredClone(this.state); const index = next.jobs.findIndex(item => item.id === id);
      if (index < 0) throw new Error("任务不存在");
      const previous = next.jobs[index];
      const job: AutomationJob = { ...input, id, createdAt: previous.createdAt, updatedAt: this.now(), nextRunAt: input.enabled ? input.schedule.kind === "once" ? input.schedule.at : this.now() + input.schedule.minutes * 60_000 : null, ...(JSON.stringify(previous.action) === JSON.stringify(input.action) ? { monitor: previous.monitor } : {}) };
      next.jobs[index] = job; await this.save(next); return structuredClone(job);
    });
  }

  // 暂停先持久化，再取消已运行工作；恢复从新的下次时间开始，不补跑暂停期间。
  async setEnabled(id: string, enabled: boolean) {
    if (typeof enabled !== "boolean") throw new Error("启用状态无效");
    const result = await this.serialize(async () => {
      this.assertReady(); const next = structuredClone(this.state); const job = next.jobs.find(item => item.id === id);
      if (!job) throw new Error("任务不存在");
      job.enabled = enabled; job.updatedAt = this.now(); job.nextRunAt = enabled ? job.schedule.kind === "once" ? job.schedule.at : this.now() + job.schedule.minutes * 60_000 : null;
      await this.save(next); return structuredClone(job);
    });
    if (!enabled) await this.stop(id);
    return result;
  }

  // 删除仅移除配置，历史与收件箱仍保留；运行中工作必须先停止。
  async remove(id: string) {
    await this.serialize(async () => {
      this.assertReady(); if (this.active?.jobId === id) throw new Error("请先停止任务再删除");
      const next = structuredClone(this.state); if (!next.jobs.some(item => item.id === id)) throw new Error("任务不存在");
      next.jobs = next.jobs.filter(item => item.id !== id); await this.save(next);
    });
  }

  // 清空全部任务配置，保留执行记录与通知；运行中拒绝避免配置与活动执行状态不一致。
  async clearJobs() {
    return this.serialize(async () => {
      this.assertReady(); if (this.active) throw new Error("有自动化任务正在运行，请先停止后再清空任务配置");
      const next = structuredClone(this.state); const removed = next.jobs.length;
      next.jobs = [];
      if (removed) await this.save(next);
      return { removed };
    });
  }

  // 清空执行记录，保留任务配置与通知；运行中记录会在结束时写回，必须先停止。
  async clearRuns() {
    return this.serialize(async () => {
      this.assertReady(); if (this.active) throw new Error("有自动化任务正在运行，请先停止后再清空执行记录");
      const next = structuredClone(this.state); const removed = next.runs.length;
      next.runs = [];
      if (removed) await this.save(next);
      return { removed };
    });
  }

  // 清空通知，保留任务配置与执行记录；可在任务运行期间单独清理已产生的通知。
  async clearNotices() {
    return this.serialize(async () => {
      this.assertReady();
      const next = structuredClone(this.state); const removed = next.notices.length;
      next.notices = [];
      if (removed) await this.save(next);
      return { removed };
    });
  }

  // 到期选择最早计划，调度器单次只领取一个任务，长任务不会重入。
  async tick() {
    if (!this.opened || this.closing || this.storageError || this.active) return;
    await this.startJob(undefined, "schedule");
  }

  // 手动运行保留暂停状态和计划时间；不把单次试运行误当成启用循环。
  async runNow(id: string) { return this.startJob(id, "manual"); }

  // 执行标记及下次计划先落盘；错过的多个间隔只推进到当前时间后的第一个时段。
  private async startJob(id: string | undefined, source: AutomationRun["source"]) {
    return this.serialize(async () => {
      this.assertReady(); if (this.active) { if (source === "manual") throw new Error("已有自动化任务运行中，请等待或停止"); return; }
      const next = structuredClone(this.state); const timestamp = this.now();
      const job = id ? next.jobs.find(item => item.id === id) : next.jobs.filter(item => item.enabled && item.nextRunAt !== null && item.nextRunAt <= timestamp).sort((a, b) => a.nextRunAt! - b.nextRunAt!)[0];
      if (!job) { if (id) throw new Error("任务不存在"); return; }
      if (source === "schedule") {
        if (job.schedule.kind === "once") { job.enabled = false; job.nextRunAt = null; }
        else { const interval = job.schedule.minutes * 60_000; job.nextRunAt = job.nextRunAt! + (Math.floor((timestamp - job.nextRunAt!) / interval) + 1) * interval; }
      }
      const run: AutomationRun = { id: randomUUID(), jobId: job.id, jobName: job.name, ...(job.threadId ? { threadId: job.threadId } : {}), startedAt: timestamp, status: "running", source, summary: "执行中", output: "" };
      next.runs = [...next.runs, run].slice(-200); await this.save(next);
      // 关闭可发生在磁盘写入等待期间，此次领取记为中断且不再启动任何动作。
      if (this.closing) {
        const interrupted = structuredClone(this.state); const saved = interrupted.runs.find(item => item.id === run.id)!;
        saved.status = "interrupted"; saved.finishedAt = this.now(); saved.summary = "服务正在关闭，本次执行已中断";
        this.addNotice(interrupted, saved, "error", saved.summary); await this.save(interrupted);
        return structuredClone(job);
      }
      const active = { jobId: job.id, controller: new AbortController(), promise: Promise.resolve() };
      this.active = active; active.promise = this.execute(structuredClone(job), run, active.controller);
      return structuredClone(job);
    });
  }

  // 结果写回同一运行记录，取消与失败均保留真实状态；保存失败后禁止下一次调度。
  private async execute(job: AutomationJob, run: AutomationRun, controller: AbortController) {
    try {
      const result = await executeAutomationAction(job.action, job.monitor, controller.signal);
      await this.serialize(async () => {
        const next = structuredClone(this.state); const saved = next.runs.find(item => item.id === run.id)!;
        Object.assign(saved, { status: controller.signal.aborted ? "interrupted" : result.status, summary: controller.signal.aborted ? "已停止，请核对实际结果" : result.summary, output: result.output, finishedAt: this.now(), ...(result.exitCode !== undefined ? { exitCode: result.exitCode } : {}) });
        const currentJob = next.jobs.find(item => item.id === job.id);
        if (currentJob && result.monitor && !controller.signal.aborted) currentJob.monitor = result.monitor;
        if (controller.signal.aborted) this.addNotice(next, saved, "error", saved.summary);
        else if (result.notice) this.addNotice(next, saved, result.notice.level, result.notice.summary);
        await this.save(next);
      });
    } catch (failure) {
      if (!this.storageError) await this.serialize(async () => {
        const next = structuredClone(this.state); const saved = next.runs.find(item => item.id === run.id)!;
        saved.status = controller.signal.aborted ? "interrupted" : "failed";
        saved.summary = controller.signal.aborted ? "已停止，请核对实际结果" : failure instanceof Error ? failure.message : "执行失败"; saved.finishedAt = this.now();
        this.addNotice(next, saved, "error", saved.summary); await this.save(next);
      }).catch(() => undefined);
    } finally { if (this.active?.controller === controller) this.active = undefined; }
  }

  // 通知保存运行引用，最多保留最近 200 条，稳定监控结果不创建通知。
  private addNotice(state: AutomationState, run: AutomationRun, level: AutomationNotice["level"], summary: string) {
    state.notices = [...state.notices, { id: randomUUID(), runId: run.id, jobId: run.jobId, jobName: run.jobName, ...(run.threadId ? { threadId: run.threadId } : {}), createdAt: this.now(), read: false, level, summary }].slice(-200);
  }

  // 只改变指定通知的已读标记，保留历史执行与配置。
  async markRead(id: string) {
    await this.serialize(async () => {
      this.assertReady(); const next = structuredClone(this.state);
      if (id !== "all" && !next.notices.some(item => item.id === id)) throw new Error("通知不存在");
      for (const notice of next.notices) if (id === "all" || notice.id === id) notice.read = true;
      await this.save(next);
    });
  }

  // 取消不持有更新队列锁，等待执行结果正常落盘后才返回。
  async stop(id: string) { const active = this.active; if (active?.jobId === id) { active.controller.abort(); await active.promise; } }

  // 测试与生命周期等待实际工作结束，不依赖固定延时猜测完成。
  async idle() { await this.queue; await this.active?.promise; await this.queue; }
}
