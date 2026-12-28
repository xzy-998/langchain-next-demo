import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

// 训练看门狗：后台持续检查训练进程与目录锁，异常退出时自动以 --resume 重启训练，直到完成、到达截止时间或用户主动停止。
const PROJECT_ROOT = path.resolve(__dirname, "..");
const DEFAULT_INTERVAL_MS = 15_000;
const DEFAULT_STALE_MS = 30 * 60_000;
const DEFAULT_MAX_FAILURE_RECOVERIES = 5;
const HEARTBEAT_INTERVAL_MS = 5 * 60_000;

type WatchdogOptions = {
  directory: string;
  intervalMs: number;
  staleMs: number;
  hours: number;
  maxSamples: number;
  maxFailureRecoveries: number;
};

type TrainingStateLike = {
  status?: string;
  runId?: string;
  startedAt?: number;
  updatedAt?: number;
  deadlineAt?: number;
  finishedAt?: number;
  finishedReason?: string;
  durationHours?: number;
  maxSamples?: number;
  modelLabel?: string;
  providerName?: string;
  cycle?: number;
  totals?: { samples?: number; passed?: number };
  currentVariantName?: string;
  currentTaskTitle?: string;
  lastError?: string;
};

type TrainingLock = { pid: number; runId: string; startedAt?: number };
type WatchdogLock = { pid: number; startedAt: number };

let logFile = "";

// 读取命令行参数，供后台常驻或临时诊断时覆盖默认监视间隔与数据目录。
function parseArgs(argv: string[]): WatchdogOptions {
  const values = new Map<string, string>();
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;
    const key = item.slice(2);
    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      values.set(key, next);
      index += 1;
    } else {
      values.set(key, "true");
    }
  }
  const numberValue = (key: string, fallback: number, min: number) => {
    const parsed = Number(values.get(key));
    return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
  };
  return {
    directory: path.resolve(values.get("data-dir") || process.env.TRAINING_DATA_DIRECTORY || path.join(PROJECT_ROOT, ".training-data")),
    intervalMs: numberValue("interval-ms", DEFAULT_INTERVAL_MS, 500),
    staleMs: numberValue("stale-ms", DEFAULT_STALE_MS, 10_000),
    hours: numberValue("hours", 72, 0.01),
    maxSamples: numberValue("max-samples", 100000, 1),
    maxFailureRecoveries: numberValue("max-failure-recoveries", DEFAULT_MAX_FAILURE_RECOVERIES, 0),
  };
}

// 安全读取 JSON 文件，文件正在写入或格式不完整时返回 null，由下一轮监视重试。
function readJson<T>(file: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

// 判断进程是否仍存活；Windows 下无权限查询也视为进程存在，避免误判后重复拉起。
function isPidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

// 同时输出到控制台与看门狗日志文件，便于后台运行时事后排查。
function log(message: string): void {
  const line = `[${new Date().toISOString()}] ${message}`;
  console.log(line);
  if (!logFile) return;
  try {
    fs.appendFileSync(logFile, `${line}\n`, "utf8");
  } catch {
    // 日志写入失败不终止看门狗主流程。
  }
}

// 仅接受本次看门狗启动之后产生的停止请求，避免把历史遗留标记误判为用户停止。
function hasFreshStopRequest(directory: string, watchdogStartedAt: number): boolean {
  try {
    const stat = fs.statSync(path.join(directory, "stop.request"));
    return stat.mtimeMs >= watchdogStartedAt - 2000;
  } catch {
    return false;
  }
}

// 格式化训练进度摘要，日志不输出模型名称或凭据。
function describeState(state: TrainingStateLike, runnerAlive: boolean): string {
  const samples = Number(state.totals?.samples) || 0;
  const startedAt = Number(state.startedAt) || 0;
  const deadlineAt = Number(state.deadlineAt) || 0;
  const percent = startedAt && deadlineAt && deadlineAt > startedAt
    ? Math.min(100, Math.max(0, Math.round(((Date.now() - startedAt) / (deadlineAt - startedAt)) * 100)))
    : 0;
  const remainingHours = deadlineAt ? Math.max(0, (deadlineAt - Date.now()) / 3_600_000).toFixed(1) : "0.0";
  return `状态=${state.status || "未知"} 轮次=${state.cycle ?? 0} 样本=${samples} 时间进度=${percent}% 剩余=${remainingHours}小时 训练进程=${runnerAlive ? "运行中" : "未运行"}`;
}

// 获取看门狗独占锁；已有活跃看门狗时返回 false，进程已退出的遗留锁会被清理后接管。
function acquireWatchdogLock(lockPath: string, startedAt: number): boolean {
  const payload = JSON.stringify({ pid: process.pid, startedAt });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      fs.mkdirSync(path.dirname(lockPath), { recursive: true });
      fs.writeFileSync(lockPath, payload, { flag: "wx" });
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      const existing = readJson<WatchdogLock>(lockPath);
      if (existing && Number.isInteger(existing.pid) && existing.pid !== process.pid && isPidAlive(existing.pid)) {
        return false;
      }
      try {
        fs.rmSync(lockPath, { force: true });
      } catch {
        // 下一轮重试清理。
      }
    }
  }
  return false;
}

// 仅释放自己持有的看门狗锁，避免误删后续新实例的锁文件。
function releaseWatchdogLock(lockPath: string): void {
  const existing = readJson<WatchdogLock>(lockPath);
  if (existing && existing.pid === process.pid) {
    try {
      fs.rmSync(lockPath, { force: true });
    } catch {
      // 退出阶段忽略清理异常。
    }
  }
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (process.argv.includes("--help")) {
    console.log("用法：node --require ts-node/register/transpile-only scripts/training-watchdog.ts [--data-dir 目录] [--interval-ms 15000] [--stale-ms 1800000] [--hours 72] [--max-samples 100000] [--max-failure-recoveries 5]");
    return;
  }
  fs.mkdirSync(options.directory, { recursive: true });
  logFile = path.join(options.directory, "watchdog.log");
  const statePath = path.join(options.directory, "training-state.json");
  const trainingLockPath = path.join(options.directory, "training.lock");
  const watchdogLockPath = path.join(options.directory, "watchdog.lock");
  const runnerLogPath = path.join(options.directory, "runner.log");
  const watchdogStartedAt = Date.now();
  if (!acquireWatchdogLock(watchdogLockPath, watchdogStartedAt)) {
    console.log("训练看门狗已在运行，跳过重复启动");
    return;
  }
  process.on("exit", () => releaseWatchdogLock(watchdogLockPath));
  process.once("SIGINT", () => {
    log("收到 SIGINT，看门狗退出（不终止正在运行的训练进程）");
    process.exit(0);
  });
  process.once("SIGTERM", () => {
    log("收到 SIGTERM，看门狗退出（不终止正在运行的训练进程）");
    process.exit(0);
  });
  log(`看门狗启动：pid=${process.pid}，数据目录=${options.directory}，检查间隔=${options.intervalMs}ms，卡死判定=${Math.round(options.staleMs / 60000)} 分钟`);

  let timer: ReturnType<typeof setInterval> | undefined;
  let lastRunId = "";
  let lastStatus = "";
  let lastAdoptedPid = 0;
  let lastSpawnAt = 0;
  let lastLiveAt = 0;
  let lastHeartbeatAt = 0;
  let missingTicks = 0;
  let spawnCount = 0;
  let failureRecoveries = 0;
  let fastFailures = 0;
  let staleKilledPid = 0;

  // 看门狗退出统一出口：记录原因、清理锁并结束进程。
  const finish = (reason: string) => {
    log(`看门狗退出：${reason}`);
    if (timer) clearInterval(timer);
    process.exit(0);
  };

  // 训练进程失败后把状态恢复为 running，使 runner 的 --resume 能沿用原进度与截止时间继续执行。
  const recoverFailedState = (state: TrainingStateLike) => {
    const recovered: TrainingStateLike = {
      ...state,
      status: "running",
      finishedAt: 0,
      finishedReason: undefined,
      lastError: undefined,
    };
    fs.writeFileSync(statePath, JSON.stringify(recovered), "utf8");
    return recovered;
  };

  // 以 --resume 拉起训练 runner，追加写入原 runner 日志，并沿用当前运行使用的供应商与模型配置。
  const spawnRunner = (state: TrainingStateLike, now: number) => {
    const hours = Number(state.durationHours) > 0 ? Number(state.durationHours) : options.hours;
    const maxSamples = Number(state.maxSamples) > 0 ? Number(state.maxSamples) : options.maxSamples;
    const args = [
      "--require", "ts-node/register/transpile-only",
      "scripts/training-runner.ts",
      "--resume",
      "--hours", String(hours),
      "--max-samples", String(maxSamples),
    ];
    if (state.providerName) args.push("--provider", String(state.providerName));
    if (state.modelLabel) args.push("--model", String(state.modelLabel));
    let fd: number | undefined;
    try {
      fd = fs.openSync(runnerLogPath, "a");
      const child = spawn(process.execPath, args, {
        cwd: PROJECT_ROOT,
        stdio: ["ignore", fd, fd],
        windowsHide: true,
        detached: true,
      });
      child.once("error", (error) => log(`恢复进程启动失败：${error.message}`));
      child.once("exit", (code, signal) => log(`恢复进程退出：pid=${child.pid ?? "未知"} code=${code ?? "-"} signal=${signal ?? "-"}`));
      child.unref();
      spawnCount += 1;
      lastSpawnAt = now;
      fastFailures = Math.min(fastFailures + 1, 6);
      log(`训练进程未运行，已启动恢复进程 pid=${child.pid ?? "未知"}（累计恢复 ${spawnCount} 次）`);
    } catch (error) {
      lastSpawnAt = now;
      fastFailures = Math.min(fastFailures + 1, 6);
      log(`恢复进程启动失败：${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (fd !== undefined) {
        try {
          fs.closeSync(fd);
        } catch {
          // 子进程已继承日志句柄，父进程关闭失败可忽略。
        }
      }
    }
  };

  // 单次巡检：识别完成/停止、检测训练进程存活与卡死、必要时自动恢复训练。
  const tick = () => {
    const now = Date.now();
    if (hasFreshStopRequest(options.directory, watchdogStartedAt)) {
      finish("检测到新的停止请求");
      return;
    }
    const state = readJson<TrainingStateLike>(statePath);
    if (!state) {
      missingTicks += 1;
      if (missingTicks >= 4) finish("训练状态文件不存在");
      return;
    }
    missingTicks = 0;
    if (state.runId && state.runId !== lastRunId) {
      lastRunId = state.runId;
      failureRecoveries = 0;
      fastFailures = 0;
      staleKilledPid = 0;
      log(`开始监视训练：run=${state.runId}，截止=${state.deadlineAt ? new Date(state.deadlineAt).toISOString() : "未知"}`);
    }
    if ((state.status || "") !== lastStatus) {
      lastStatus = state.status || "";
      log(`训练状态变更：${lastStatus}`);
    }
    if (state.status === "completed") {
      finish("训练已完成");
      return;
    }
    if (state.status === "stopped" || state.status === "idle") {
      finish(`训练状态为 ${state.status}`);
      return;
    }
    const lock = readJson<TrainingLock>(trainingLockPath);
    const runnerAlive = Boolean(lock && Number.isInteger(lock.pid) && isPidAlive(lock.pid));
    if (runnerAlive && lock) {
      lastLiveAt = now;
      fastFailures = 0;
      if (lastAdoptedPid !== lock.pid) {
        lastAdoptedPid = lock.pid;
        log(`发现运行中的训练进程 pid=${lock.pid}，已纳入监视`);
      }
      const updatedAt = Number(state.updatedAt) || 0;
      if (updatedAt && now - updatedAt > options.staleMs && staleKilledPid !== lock.pid) {
        staleKilledPid = lock.pid;
        log(`训练状态超过 ${Math.round(options.staleMs / 60000)} 分钟未更新，终止疑似卡住进程 pid=${lock.pid}`);
        try {
          process.kill(lock.pid, "SIGKILL");
        } catch (error) {
          log(`终止卡住进程失败：${error instanceof Error ? error.message : String(error)}`);
        }
      }
      if (now - lastHeartbeatAt >= HEARTBEAT_INTERVAL_MS) {
        lastHeartbeatAt = now;
        log(`运行中：${describeState(state, true)}`);
      }
      return;
    }
    lastAdoptedPid = 0;
    if (state.status === "failed") {
      if (failureRecoveries >= options.maxFailureRecoveries) {
        finish(`训练失败且恢复次数已达上限（${options.maxFailureRecoveries} 次）`);
        return;
      }
      failureRecoveries += 1;
      log(`检测到训练失败，准备第 ${failureRecoveries} 次恢复：${String(state.lastError || "未知错误").slice(0, 160)}`);
      const recovered = recoverFailedState(state);
      state.status = recovered.status;
    }
    if (state.status !== "running") {
      finish(`训练状态为 ${state.status || "未知"}`);
      return;
    }
    const backoffMs = Math.min(60_000, 5_000 * 2 ** Math.min(fastFailures, 3));
    if (lastSpawnAt && now - lastSpawnAt < backoffMs) return;
    const lastUpdate = Number(state.updatedAt) || 0;
    if (lastUpdate && now - lastUpdate < 2_000 && now - lastLiveAt < 5_000) return;
    spawnRunner(state, now);
  };

  timer = setInterval(tick, options.intervalMs);
  tick();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
