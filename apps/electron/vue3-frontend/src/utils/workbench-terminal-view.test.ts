import assert from "node:assert/strict";
import { nextIngestedLogs, resolveTerminalKind, resolveWorkbenchTerminalView } from "./workbench-terminal-view.ts";

function input(overrides: Record<string, unknown> = {}) {
  return {
    activeSection: "playbook",
    commandId: "",
    commandStatus: "idle",
    commandLogs: [] as string[],
    buildLogs: [] as string[],
    playbookLogs: [] as string[],
    buildStage: "",
    buildPercent: 0,
    building: false,
    buildFailed: false,
    playbookRunning: false,
    playbookFailed: false,
    publishingPlatform: "" as const,
    lastTaskKind: "" as const,
    ...overrides,
  };
}

const completed = resolveWorkbenchTerminalView(input({
  playbookLogs: ["[环境体检] 通过", "[推送更新] 已发布"],
  buildLogs: ["NSIS 输出"],
  lastTaskKind: "playbook",
  activeSection: "artifacts",
}));
assert.equal(completed.title, "流水线任务");
assert.equal(completed.status, "success");
assert.deepEqual(completed.logs, ["[环境体检] 通过", "[推送更新] 已发布"]);

const nextCommand = resolveWorkbenchTerminalView(input({
  playbookLogs: ["旧流水线日志"],
  commandStatus: "running",
  commandId: "dev",
  commandLogs: ["启动中"],
  lastTaskKind: "playbook",
  activeSection: "playbook",
}));
assert.equal(nextCommand.title, "命令终端");
assert.deepEqual(nextCommand.logs, ["启动中"]);

assert.equal(resolveTerminalKind(input({ playbookRunning: true })), "playbook");
assert.equal(resolveTerminalKind(input({ lastTaskKind: "playbook", activeSection: "artifacts" })), "playbook");
assert.equal(resolveTerminalKind(input({ lastTaskKind: "playbook-win7", activeSection: "artifacts" })), "playbook");
assert.equal(resolveTerminalKind(input({ activeSection: "playbook-win7" })), "playbook");
assert.equal(resolveTerminalKind(input({ commandStatus: "running", lastTaskKind: "playbook" })), "command");

const cancelledView = resolveWorkbenchTerminalView(input({
  playbookLogs: ["[生成安装包] 已取消，将从头开始并撤回本次注入的文件"],
  playbookCancelled: true,
  lastTaskKind: "playbook",
}));
assert.equal(cancelledView.status, "cancelled");
assert.equal(cancelledView.failed, false);

const cancelledBuild = resolveWorkbenchTerminalView(input({
  activeSection: "build",
  lastTaskKind: "build",
  buildStage: "已取消",
  buildLogs: ["构建已取消"],
}));
assert.equal(cancelledBuild.status, "cancelled");
assert.equal(cancelledBuild.failed, false);

const win7View = resolveWorkbenchTerminalView(input({
  activeSection: "playbook-win7",
  playbookChannel: "win7",
  playbookLogs: ["[生成 Win7 安装包] 开始"],
}));
assert.equal(win7View.title, "Win7 流水线");
assert.equal(win7View.emptyText, "等待执行 Win7 一键流水线...");
assert.deepEqual(win7View.logs, ["[生成 Win7 安装包] 开始"]);

let ingested = nextIngestedLogs(["步骤开始"], ["构建 1", "构建 2"], { lastLine: "", count: 0 });
assert.deepEqual(ingested.logs, ["步骤开始", "构建 1", "构建 2"]);
ingested = nextIngestedLogs(ingested.logs, ["构建 1", "构建 2", "构建 3"], ingested.cursor);
assert.deepEqual(ingested.logs, ["步骤开始", "构建 1", "构建 2", "构建 3"]);
ingested = nextIngestedLogs(ingested.logs, ["构建 2", "构建 3", "构建 4"], ingested.cursor);
assert.deepEqual(ingested.logs, ["步骤开始", "构建 1", "构建 2", "构建 3", "构建 4"]);
ingested = nextIngestedLogs(ingested.logs, ["发布开始"], ingested.cursor);
assert.deepEqual(ingested.logs, ["步骤开始", "构建 1", "构建 2", "构建 3", "构建 4", "发布开始"]);
ingested = nextIngestedLogs(ingested.logs, [], ingested.cursor);
assert.deepEqual(ingested.logs, ["步骤开始", "构建 1", "构建 2", "构建 3", "构建 4", "发布开始"]);

console.log("workbench-terminal-view.test.ts passed");
