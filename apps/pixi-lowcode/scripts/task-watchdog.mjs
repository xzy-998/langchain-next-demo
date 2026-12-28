#!/usr/bin/env node
// 任务看门狗：为「调研 + 改造」双阶段长任务提供阶段计时、活动追踪、心跳状态、每小时进度简报与异常告警。
// 状态文件默认写入 ~/.claude/task-watchdog/pixi-lowcode，可通过 PIXI_WATCHDOG_DIR 覆盖。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const STATE_DIR = process.env.PIXI_WATCHDOG_DIR || path.join(os.homedir(), '.claude', 'task-watchdog', 'pixi-lowcode');
const STATE_FILE = path.join(STATE_DIR, 'state.json');
const STATUS_FILE = path.join(STATE_DIR, 'status.json');
const LOG_FILE = path.join(STATE_DIR, 'watchdog.log');
const PLAN_FILE = path.join(APP_ROOT, 'docs', 'research', '00-plan.md');
const DEFAULT_WORKFLOW_DIR = process.env.PIXI_WATCHDOG_WORKFLOWS
  || path.join(os.homedir(), '.claude', 'projects', 'D-------langchain-next-demo', '2df36f66-4a9f-4f00-8ac2-85d62be853c5', 'subagents', 'workflows');
const SCAN_SKIP = new Set(['node_modules', 'dist', 'build', 'release', '.git', '.task-watchdog', '.pixi-data', 'test-results']);

// 以本地时间输出可读时间戳（YYYY-MM-DD HH:mm:ss）。
function formatLocal(ms) {
  if (!ms) return '-';
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// 把毫秒时长格式化为「Xh Ym Zs」。
function formatDuration(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}h${String(m).padStart(2, '0')}m${String(s).padStart(2, '0')}s`;
}

// 把毫秒时长格式化为「X 分钟」或「X 小时 Y 分钟」以便日志阅读。
function formatAge(ms) {
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} 分钟`;
  return `${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分钟`;
}

function ensureDir() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
}

function appendLog(line) {
  ensureDir();
  const stamp = formatLocal(Date.now());
  fs.appendFileSync(LOG_FILE, `[${stamp}] ${line}\n`, 'utf8');
}

// 原子写入 JSON，避免看门狗与命令行指令同时写入时产生半截文件。
function writeJson(file, data) {
  ensureDir();
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function parseArgs(argv) {
  const args = [];
  const flags = {};
  for (const item of argv) {
    if (item.startsWith('--')) {
      const [key, ...rest] = item.slice(2).split('=');
      flags[key] = rest.length > 0 ? rest.join('=') : true;
    } else {
      args.push(item);
    }
  }
  return { args, flags };
}

// 默认状态：调研阶段默认 12 小时、改造阶段默认 12 小时；支持通过参数覆盖起始时间与时长。
function createDefaultState(flags) {
  const now = Date.now();
  const researchStart = flags['research-start'] ? Date.parse(flags['research-start']) : now;
  const researchHours = Number(flags['research-hours'] ?? 12);
  const implHours = Number(flags['impl-hours'] ?? 12);
  const researchDeadline = flags['research-deadline']
    ? Date.parse(flags['research-deadline'])
    : researchStart + researchHours * 3600 * 1000;
  return {
    project: 'pixi-lowcode',
    createdAt: new Date(now).toISOString(),
    phase: 'research',
    phases: {
      research: {
        label: '游戏化调研阶段',
        startedAt: new Date(researchStart).toISOString(),
        minHours: researchHours,
        deadline: new Date(researchDeadline).toISOString(),
        completedAt: null,
      },
      implementation: {
        label: '游戏化改造阶段',
        startedAt: null,
        minHours: implHours,
        deadline: null,
        completedAt: null,
      },
    },
    watch: {
      researchDir: 'docs/research',
      implDirs: ['src', 'tests', 'docs', 'scripts', 'e2e'],
      workflowDir: typeof flags['workflow-dir'] === 'string' ? flags['workflow-dir'] : DEFAULT_WORKFLOW_DIR,
      staleMinutes: Number(flags['stale-minutes'] ?? 100),
      tickSeconds: Number(flags['tick-seconds'] ?? 20),
    },
    activity: {
      research: new Date(researchStart).toISOString(),
      implementation: null,
    },
    stallAlertedAt: {},
    deadlineNotified: {},
    events: [],
    lastAlert: null,
  };
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) {
    throw new Error(`看门狗状态文件不存在：${STATE_FILE}，请先执行 init`);
  }
  return readJson(STATE_FILE);
}

function saveState(state) {
  writeJson(STATE_FILE, state);
}

function pushEvent(state, kind, message) {
  state.events.push({ at: new Date().toISOString(), kind, message });
  if (state.events.length > 400) state.events.splice(0, state.events.length - 400);
  appendLog(`[${kind}] ${message}`);
}

// 递归查找目录下最新的文件修改时间，用于自动感知调研文档或源码的活动。
function latestMtime(dir, depth = 4) {
  let latest = 0;
  if (!dir || !fs.existsSync(dir)) return latest;
  const stack = [{ dir, level: 0 }];
  while (stack.length > 0) {
    const { dir: current, level } = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (SCAN_SKIP.has(entry.name)) continue;
      const full = path.join(current, entry.name);
      try {
        const stat = fs.statSync(full);
        if (stat.mtimeMs > latest) latest = stat.mtimeMs;
        if (entry.isDirectory() && level < depth) stack.push({ dir: full, level: level + 1 });
      } catch {
        // 单个文件读取失败不影响整体统计
      }
    }
  }
  return latest;
}

// 汇总工作流目录下每个运行的 journal 事件计数，便于在状态里确认调研任务是否还活着。
function summarizeWorkflows(workflowDir) {
  const list = [];
  if (!workflowDir || !fs.existsSync(workflowDir)) return list;
  let entries = [];
  try {
    entries = fs.readdirSync(workflowDir, { withFileTypes: true });
  } catch {
    return list;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const journal = path.join(workflowDir, entry.name, 'journal.jsonl');
    if (!fs.existsSync(journal)) continue;
    const counts = {};
    let lastLine = '';
    try {
      const lines = fs.readFileSync(journal, 'utf8').split(/\r?\n/).filter(Boolean);
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line);
          const type = String(parsed.type ?? 'unknown');
          counts[type] = (counts[type] ?? 0) + 1;
        } catch {
          // 忽略单行解析失败
        }
      }
      lastLine = lines.length > 0 ? lines[lines.length - 1] : '';
    } catch {
      // 忽略读取失败
    }
    let mtime = 0;
    try {
      mtime = fs.statSync(journal).mtimeMs;
    } catch {
      // 忽略
    }
    let lastLabel = '';
    try {
      const parsedLast = JSON.parse(lastLine);
      lastLabel = String(parsedLast.label ?? parsedLast.type ?? '');
    } catch {
      lastLabel = '';
    }
    list.push({ id: entry.name, counts, mtime, lastLabel });
  }
  list.sort((a, b) => b.mtime - a.mtime);
  return list;
}

// 收集当前阶段可观测的活动时间：显式 touch 与目录文件变化取较新者。
function detectActivity(state) {
  const now = Date.now();
  const watch = state.watch;
  const researchDir = path.resolve(APP_ROOT, watch.researchDir);
  const researchStamp = Math.max(latestMtime(researchDir), latestMtime(watch.workflowDir, 3));
  const currentResearch = Date.parse(state.activity.research ?? 0) || 0;
  if (researchStamp > currentResearch) {
    state.activity.research = new Date(researchStamp).toISOString();
  }
  const implStamp = Math.max(...(watch.implDirs ?? []).map((dir) => latestMtime(path.resolve(APP_ROOT, dir), 4)));
  if (implStamp > 0) {
    const currentImpl = Date.parse(state.activity.implementation ?? 0) || 0;
    if (implStamp > currentImpl) state.activity.implementation = new Date(implStamp).toISOString();
  }
  return now;
}

// 生成阶段快照：当前阶段、已用时间、剩余时间、最近活动与是否停滞。
function buildSnapshot(state) {
  const now = Date.now();
  const phaseId = state.phase;
  const phase = state.phases[phaseId] ?? null;
  const workflows = summarizeWorkflows(state.watch.workflowDir);
  const latestWorkflow = workflows[0] ?? null;
  let elapsedMs = 0;
  let remainingMs = 0;
  let deadlinePassed = false;
  let lastActivityAgeMs = null;
  let stale = false;
  if (phase) {
    const startedAt = phase.startedAt ? Date.parse(phase.startedAt) : now;
    elapsedMs = Math.max(0, now - startedAt);
    if (phase.completedAt) {
      remainingMs = 0;
      deadlinePassed = true;
    } else if (phase.deadline) {
      const deadline = Date.parse(phase.deadline);
      remainingMs = Math.max(0, deadline - now);
      deadlinePassed = now >= deadline;
    }
    const last = Date.parse(state.activity[phaseId] ?? phase.startedAt ?? now) || now;
    lastActivityAgeMs = Math.max(0, now - last);
    stale = !phase.completedAt && !deadlinePassed && lastActivityAgeMs > state.watch.staleMinutes * 60000;
  }
  const status = {
    checkedAt: new Date(now).toISOString(),
    daemon: state.daemon ?? null,
    phase: phaseId,
    phaseLabel: phase?.label ?? '-',
    startedAt: phase?.startedAt ?? null,
    deadline: phase?.deadline ?? null,
    elapsedMs,
    remainingMs,
    deadlinePassed,
    completedAt: phase?.completedAt ?? null,
    stale,
    lastActivityAt: phase ? state.activity[phaseId] ?? null : null,
    lastActivityAgeMs,
    staleMinutes: state.watch.staleMinutes,
    research: {
      startedAt: state.phases.research.startedAt,
      deadline: state.phases.research.deadline,
      completedAt: state.phases.research.completedAt,
    },
    implementation: {
      startedAt: state.phases.implementation.startedAt,
      deadline: state.phases.implementation.deadline,
      completedAt: state.phases.implementation.completedAt,
    },
    workflows: workflows.slice(0, 6),
    latestWorkflow,
    lastAlert: state.lastAlert,
    recentEvents: state.events.slice(-6),
  };
  writeJson(STATUS_FILE, status);
  return status;
}

function printStatus(state, status) {
  const deadlineText = status.deadline ? formatLocal(Date.parse(status.deadline)) : '未设置';
  console.log(`[watchdog] 阶段：${status.phaseLabel} (${status.phase})`);
  console.log(`[watchdog] 开始：${formatLocal(Date.parse(status.startedAt || state.createdAt))}  截止：${deadlineText}`);
  if (status.completedAt) {
    console.log(`[watchdog] 已于 ${formatLocal(Date.parse(status.completedAt))} 完成`);
  } else if (status.deadlinePassed) {
    const phase = state.phases[status.phase];
    const minMs = phase ? phase.minHours * 3600 * 1000 : 0;
    console.log(`[watchdog] 已用 ${formatDuration(status.elapsedMs)}，已到达阶段最短时限（超出 ${formatDuration(status.elapsedMs - minMs)}）`);
  } else {
    console.log(`[watchdog] 已用 ${formatDuration(status.elapsedMs)}，剩余 ${formatDuration(status.remainingMs)}`);
  }
  console.log(`[watchdog] 最近活动：${status.lastActivityAt ? `${formatLocal(Date.parse(status.lastActivityAt))}（${formatAge(status.lastActivityAgeMs)}前）` : '-'}  停滞阈值：${status.staleMinutes} 分钟${status.stale ? '  [停滞]' : ''}`);
  if (status.latestWorkflow) {
    const countsText = Object.entries(status.latestWorkflow.counts).map(([k, v]) => `${k}=${v}`).join(' ');
    console.log(`[watchdog] 最近工作流：${status.latestWorkflow.id}（${formatAge(Date.now() - status.latestWorkflow.mtime)}前更新） ${countsText}`);
  } else {
    console.log('[watchdog] 最近工作流：无');
  }
  if (status.lastAlert) {
    console.log(`[watchdog] 最近告警：${formatLocal(Date.parse(status.lastAlert.at))} ${status.lastAlert.message}`);
  }
  if (status.daemon?.heartbeatAt) {
    console.log(`[watchdog] 看门狗进程：pid=${status.daemon.pid}，心跳 ${formatLocal(Date.parse(status.daemon.heartbeatAt))}（${formatAge(Date.now() - Date.parse(status.daemon.heartbeatAt))}前）`);
  } else {
    console.log('[watchdog] 看门狗进程：未运行');
  }
  console.log(`[watchdog] 状态文件：${STATUS_FILE}`);
  console.log(`[watchdog] 日志文件：${LOG_FILE}`);
}

// 统计计划文档中的清单完成情况，用于每小时进度简报里的轮次 / 步骤计数。
function readPlanChecklist() {
  try {
    const text = fs.readFileSync(PLAN_FILE, 'utf8');
    const lines = text.split(/\r?\n/);
    const done = lines.filter((line) => /^- \[x\]/i.test(line)).length;
    const todo = lines.filter((line) => /^- \[ \]/.test(line)).length;
    return { done, todo, total: done + todo };
  } catch {
    return { done: 0, todo: 0, total: 0 };
  }
}

function cmdInit(flags) {
  ensureDir();
  const state = createDefaultState(flags);
  saveState(state);
  pushEvent(state, 'init', `看门狗初始化：调研阶段 ${formatLocal(Date.parse(state.phases.research.startedAt))} → ${formatLocal(Date.parse(state.phases.research.deadline))}；改造阶段不少于 ${state.phases.implementation.minHours} 小时`);
  saveState(state);
  const status = buildSnapshot(state);
  printStatus(state, status);
}

function cmdStatus() {
  const state = loadState();
  detectActivity(state);
  const status = buildSnapshot(state);
  printStatus(state, status);
}

// 输出一行可直接回传给用户的每小时进度简报，并写入看门狗日志。
function cmdReport() {
  const state = loadState();
  detectActivity(state);
  const status = buildSnapshot(state);
  const checklist = readPlanChecklist();
  const deadlineText = status.deadline ? formatLocal(Date.parse(status.deadline)) : '未设置';
  const timeText = status.completedAt
    ? `已于 ${formatLocal(Date.parse(status.completedAt))} 完成`
    : status.deadlinePassed
      ? `已用 ${formatDuration(status.elapsedMs)}，已到最短时限`
      : `已用 ${formatDuration(status.elapsedMs)}，剩余 ${formatDuration(status.remainingMs)}`;
  const lines = [
    `【进度 ${formatLocal(Date.now())}】阶段：${status.phaseLabel}（${status.phase}），${timeText}，截止 ${deadlineText}`,
    checklist.total > 0 ? `计划清单：完成 ${checklist.done}/${checklist.total}` : '计划清单：未找到',
    `最近活动：${status.lastActivityAt ? `${formatLocal(Date.parse(status.lastActivityAt))}（${formatAge(status.lastActivityAgeMs)}前）` : '-'}${status.stale ? ' [停滞]' : ''}`,
    `最近告警：${status.lastAlert ? status.lastAlert.message : '无'}`,
    `看门狗进程：${status.daemon?.heartbeatAt ? `pid=${status.daemon.pid}，心跳 ${formatAge(Date.now() - Date.parse(status.daemon.heartbeatAt))}前` : '未运行'}，状态文件 ${STATUS_FILE}`,
  ];
  const text = lines.join('\n');
  console.log(text);
  appendLog(`[report] ${timeText}；清单 ${checklist.done}/${checklist.total}；最近活动 ${status.lastActivityAgeMs !== null ? formatAge(status.lastActivityAgeMs) + '前' : '-'}${status.stale ? '；停滞' : ''}`);
}

function cmdTouch(phase, message) {
  const state = loadState();
  if (!state.phases[phase]) throw new Error(`未知阶段：${phase}`);
  const now = new Date().toISOString();
  state.activity[phase] = now;
  pushEvent(state, 'touch', `${phase} 活动心跳${message ? `：${message}` : ''}`);
  saveState(state);
  buildSnapshot(state);
  console.log(`[watchdog] 已刷新 ${phase} 活动时间 ${formatLocal(Date.parse(now))}`);
}

function cmdEvent(message, kind = 'event') {
  const state = loadState();
  pushEvent(state, kind, message);
  saveState(state);
  console.log(`[watchdog] 已记录事件：${message}`);
}

// 调研阶段切换到改造阶段：强制校验调研最短时长已满足。
function cmdStartPhase(phaseId, flags) {
  const state = loadState();
  const now = Date.now();
  if (phaseId === 'implementation') {
    const research = state.phases.research;
    if (!research.completedAt) {
      const deadline = Date.parse(research.deadline);
      if (now < deadline && !flags.force) {
        const remain = deadline - now;
        console.log(`[watchdog] 拒绝切换：调研阶段最短 ${research.minHours} 小时尚未满足，还剩 ${formatDuration(remain)}（截止 ${formatLocal(deadline)}）。`);
        process.exitCode = 1;
        return;
      }
      research.completedAt = new Date(now).toISOString();
      pushEvent(state, 'phase', `调研阶段完成：实测 ${formatDuration(now - Date.parse(research.startedAt))}`);
    }
    const impl = state.phases.implementation;
    if (impl.startedAt && !flags.force) {
      console.log(`[watchdog] 改造阶段已经于 ${formatLocal(Date.parse(impl.startedAt))} 开始，无需重复切换（截止 ${formatLocal(Date.parse(impl.deadline))}）。`);
      process.exitCode = 1;
      return;
    }
    const hours = Number(flags.hours ?? impl.minHours ?? 12);
    impl.minHours = hours;
    impl.startedAt = new Date(now).toISOString();
    impl.deadline = new Date(now + hours * 3600 * 1000).toISOString();
    impl.completedAt = null;
    state.phase = 'implementation';
    state.activity.implementation = new Date(now).toISOString();
    state.stallAlertedAt = {};
    pushEvent(state, 'phase', `进入改造阶段：最短 ${hours} 小时，截止 ${formatLocal(Date.parse(impl.deadline))}`);
    saveState(state);
    printStatus(state, buildSnapshot(state));
    return;
  }
  if (phaseId === 'done') {
    const impl = state.phases.implementation;
    if (!impl.startedAt || !impl.deadline) {
      console.log('[watchdog] 拒绝收尾：改造阶段尚未开始，请先满足调研最短 12 小时并执行 start-phase implementation。');
      process.exitCode = 1;
      return;
    }
    if (!impl.completedAt && now < Date.parse(impl.deadline) && !flags.force) {
      console.log(`[watchdog] 拒绝收尾：改造阶段最短 ${impl.minHours} 小时尚未满足，还剩 ${formatDuration(Date.parse(impl.deadline) - now)}（截止 ${formatLocal(Date.parse(impl.deadline))}）。`);
      process.exitCode = 1;
      return;
    }
    if (!impl.completedAt) impl.completedAt = new Date(now).toISOString();
    state.phase = 'done';
    pushEvent(state, 'phase', `改造阶段完成：实测 ${formatDuration(now - Date.parse(impl.startedAt))}`);
    saveState(state);
    printStatus(state, buildSnapshot(state));
    return;
  }
  console.log(`[watchdog] 未知阶段：${phaseId}`);
  process.exitCode = 1;
}

// 延长阶段截止时间：用户授权时间不足时可追加小时数，顺延截止并重新计算最短时长，清除该阶段的截止提醒状态。
function cmdExtend(hoursInput, reason, flags) {
  const state = loadState();
  const hours = Number(hoursInput);
  if (!Number.isFinite(hours) || hours <= 0) {
    console.log(`[watchdog] 拒绝延长：小时数无效（${hoursInput}），用法 extend <小时数> [原因] [--phase research|implementation]`);
    process.exitCode = 1;
    return;
  }
  const phaseId = typeof flags.phase === 'string' ? flags.phase : state.phase;
  const phase = state.phases[phaseId];
  if (!phase) {
    console.log(`[watchdog] 拒绝延长：未知阶段 ${phaseId}`);
    process.exitCode = 1;
    return;
  }
  if (!phase.deadline || !phase.startedAt) {
    console.log(`[watchdog] 拒绝延长：阶段 ${phaseId} 尚未开始或未设置截止时间`);
    process.exitCode = 1;
    return;
  }
  const oldDeadline = Date.parse(phase.deadline);
  const newDeadline = oldDeadline + hours * 3600 * 1000;
  phase.deadline = new Date(newDeadline).toISOString();
  phase.extendedHours = Number(((phase.extendedHours ?? 0) + hours).toFixed(2));
  phase.minHours = Number(((newDeadline - Date.parse(phase.startedAt)) / 3600000).toFixed(2));
  state.deadlineNotified[phaseId] = null;
  state.stallAlertedAt[phaseId] = null;
  const note = reason ? `：${reason}` : '';
  pushEvent(state, 'extend', `${phase.label}截止时间延长 ${hours} 小时（${formatLocal(oldDeadline)} → ${formatLocal(newDeadline)}）${note}`);
  saveState(state);
  printStatus(state, buildSnapshot(state));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 常驻监控循环：刷新心跳状态；到达阶段截止时间或发现长时间停滞时输出事件并退出，从而唤醒会话处理。
async function cmdStart() {
  // 防止重复启动：若状态文件记录的常驻进程仍存活则直接退出
  try {
    const existing = loadState();
    const existingPid = existing.daemon?.pid;
    if (existingPid && existingPid !== process.pid) {
      let alive = false;
      try {
        process.kill(existingPid, 0);
        alive = true;
      } catch {
        alive = false;
      }
      if (alive) {
        console.log(`[watchdog] 看门狗已在运行 pid=${existingPid}，无需重复启动`);
        return;
      }
    }
  } catch {
    // 状态文件尚未初始化时交由下方循环报错提示
  }
  let stopping = false;
  process.on('SIGINT', () => {
    stopping = true;
    appendLog('[stop] 收到 SIGINT，看门狗退出');
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    stopping = true;
    appendLog('[stop] 收到 SIGTERM，看门狗退出');
    process.exit(0);
  });
  appendLog(`[start] 看门狗进程启动 pid=${process.pid}`);
  let lastStatusWrite = 0;
  while (!stopping) {
    let state;
    try {
      state = loadState();
    } catch (error) {
      const message = `状态文件不可用：${error.message}`;
      appendLog(`[ALERT] ${message}`);
      console.log(`[watchdog] ALERT ${message}`);
      process.exit(2);
    }
    detectActivity(state);
    const now = Date.now();
    // 记录常驻进程心跳，供每小时巡检与命令判断看门狗是否存活
    state.daemon = {
      pid: process.pid,
      startedAt: state.daemon?.startedAt ?? new Date(now).toISOString(),
      heartbeatAt: new Date(now).toISOString(),
    };
    if (now - lastStatusWrite >= 5000) {
      lastStatusWrite = now;
      buildSnapshot(state);
    }
    if (state.phase === 'done') {
      saveState(state);
      appendLog('[done] 全部阶段已完成，看门狗正常退出');
      console.log('[watchdog] 全部阶段已完成，看门狗正常退出');
      process.exit(0);
      return;
    }
    const phase = state.phases[state.phase];
    if (phase && !phase.completedAt) {
      const startedAt = Date.parse(phase.startedAt);
      const deadline = phase.deadline ? Date.parse(phase.deadline) : Infinity;
      const last = Date.parse(state.activity[state.phase] ?? phase.startedAt) || startedAt;
      if (now >= deadline && !state.deadlineNotified[state.phase]) {
        state.deadlineNotified[state.phase] = new Date(now).toISOString();
        const message = `${phase.label}已满最短时限 ${formatDuration(now - startedAt)}（截止 ${formatLocal(deadline)}），请推进到下一阶段`;
        state.lastAlert = { at: new Date(now).toISOString(), kind: 'deadline', message };
        pushEvent(state, 'DEADLINE', message);
        saveState(state);
        buildSnapshot(state);
        console.log(`[watchdog] DEADLINE ${message}`);
        process.exit(0);
        return;
      }
      const staleMs = state.watch.staleMinutes * 60000;
      const stalled = now < deadline && now - last > staleMs;
      const alertedAt = Date.parse(state.stallAlertedAt[state.phase] ?? 0) || 0;
      if (stalled && last > alertedAt) {
        state.stallAlertedAt[state.phase] = new Date(now).toISOString();
        const message = `${phase.label}已 ${formatAge(now - last)}无活动（阈值 ${state.watch.staleMinutes} 分钟），请检查任务并继续推进`;
        state.lastAlert = { at: new Date(now).toISOString(), kind: 'stall', message };
        pushEvent(state, 'ALERT', message);
        saveState(state);
        buildSnapshot(state);
        console.log(`[watchdog] ALERT ${message}`);
        process.exit(2);
        return;
      }
    }
    saveState(state);
    await sleep(Math.max(2000, Number(state.watch.tickSeconds ?? 20) * 1000));
  }
}

function main() {
  const { args, flags } = parseArgs(process.argv.slice(2));
  const command = args[0] ?? 'status';
  try {
    switch (command) {
      case 'init':
        cmdInit(flags);
        break;
      case 'status':
        cmdStatus();
        break;
      case 'report':
        cmdReport();
        break;
      case 'start':
        cmdStart();
        break;
      case 'touch':
        cmdTouch(args[1] ?? 'research', args.slice(2).join(' '));
        break;
      case 'event':
        cmdEvent(args.slice(1).join(' '));
        break;
      case 'start-phase':
        cmdStartPhase(args[1] ?? 'implementation', flags);
        break;
      case 'extend':
        cmdExtend(args[1], args.slice(2).join(' '), flags);
        break;
      default:
        console.log('用法：node scripts/task-watchdog.mjs <init|start|status|report|touch research|touch implementation|event <消息>|start-phase implementation|start-phase done|extend <小时数> [原因]> [--flags]');
        process.exitCode = 1;
    }
  } catch (error) {
    console.error(`[watchdog] 执行失败：${error.message}`);
    process.exitCode = 1;
  }
}

main();
