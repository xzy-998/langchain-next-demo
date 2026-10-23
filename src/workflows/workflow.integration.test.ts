import { equal, deepEqual, match } from "node:assert/strict";
import { mkdtemp, readFile, rm, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHarness } from "../harness/kernel";
import { sessionPlugin } from "../harness/plugins/session";
import { toolsPlugin } from "../harness/plugins/tools";
import { systemPromptPlugin } from "../harness/plugins/system-prompt";
import { llmPlugin } from "../harness/plugins/llm";
import { createWorkspacePlugin } from "../harness/plugins/workspace";
import { agentLoopPlugin, type AgentLoop } from "../harness/plugins/agent-loop";
import { approvalPlugin, type ApprovalGate } from "../harness/plugins/approvals";
import { runWorkflow } from "./workflow-runner";
import type { WorkflowRequest, WorkflowEvent } from "./workflow-types";

// 通过本机 Postman simulation 调用真实 SDK、工具和工作区；临时目录不影响用户代码。
async function main() {
  const baseUrl = process.env.WORKFLOW_SIM_URL || "http://127.0.0.1:4901";
  const initialHistory = await fetch(`${baseUrl}/history`).then((response) => response.json()) as unknown[];
  const root = await mkdtemp(join(tmpdir(), "workflow-integration-"));
  const ctx = createHarness([sessionPlugin, toolsPlugin, systemPromptPlugin, llmPlugin, createWorkspacePlugin(root), approvalPlugin, agentLoopPlugin]);
  const loop = ctx.get<AgentLoop>("agentLoop");
  const body: WorkflowRequest = {
    runId: "integration", goal: "按文档实现计算器并执行验收测试", maxRepairRounds: 2, permission: "automatic",
    models: ["writer", "builder", "tester"].map((name) => ({ id: name, name, model: `workflow-${name}`, baseUrl, apiKey: "local-simulation-key" })),
    roles: [
      { id: "a", name: "A 文档", kind: "document", modelId: "writer", instructions: "生成实施文档", tools: [] },
      { id: "b", name: "B 执行", kind: "execute", modelId: "builder", instructions: "实现并修复", tools: ["write_file"] },
      { id: "c", name: "C 测试", kind: "test", modelId: "tester", instructions: "运行验收测试", tools: ["run_command"] },
    ], steps: ["a", "b", "c"],
  };
  try {
    const events: WorkflowEvent[] = [];
    for await (const event of runWorkflow(loop, body)) events.push(event);
    equal(events.filter((event) => event.type === "workflow").at(-1)?.data.status, "completed", JSON.stringify(events.filter((event) => event.type === "workflow")));
    deepEqual(events.filter((event) => event.type === "step-start").map((event) => event.data.roleId), ["a", "b", "c", "b", "c"]);
    equal(events.filter((event) => event.type === "step-end" && event.data.report?.passed === false).length, 1);
    match(await readFile(join(root, "calc.cjs"), "utf8"), /a \+ b/);
    equal(JSON.stringify(events).includes("local-simulation-key"), false);
    const history = (await fetch(`${baseUrl}/history`).then((response) => response.json()) as Array<{ model: string; messages: Array<{ content: string }>; tools?: unknown[]; response_format?: { type: string } }>).slice(initialHistory.length);
    deepEqual([...new Set(history.map((item) => item.model))], ["workflow-writer", "workflow-builder", "workflow-tester"]);
    equal(history.filter((item) => item.model === "workflow-writer").length, 1);
    equal(history.some((item) => item.model === "workflow-builder" && JSON.stringify(item.messages).includes("# 计算器需求")), true);
    equal(history.some((item) => item.model === "workflow-builder" && JSON.stringify(item.messages).includes("# 测试反馈")), true);
    equal(history.filter((item) => item.model === "workflow-tester").every((item) => item.response_format?.type === "json_object"), true);
    equal(history.filter((item) => item.model !== "workflow-tester").every((item) => item.response_format === undefined), true);
    console.log("ok 真实 HTTP/SDK：A 产文档 → B 写入错误实现 → C 命令失败 → B 修复 → C 命令通过");

    const escaped: WorkflowRequest = { ...body, models: [{ id: "escape", name: "escape", model: "workflow-escape", baseUrl, apiKey: "local-simulation-key" }], roles: [{ ...body.roles[0], modelId: "escape", tools: [] }], steps: ["a"] };
    const forbiddenEvents: WorkflowEvent[] = [];
    for await (const event of runWorkflow(loop, escaped)) forbiddenEvents.push(event);
    equal(forbiddenEvents.some((event) => event.type === "agent" && event.data.event.type === "tool" && event.data.event.data.status === "blocked"), true);
    equal(await access(join(root, "forbidden.txt")).then(() => true, () => false), false);
    console.log("ok 模型返回越权 write_file 时真实执行层拒绝，磁盘文件未创建");

    const approvals = ctx.get<ApprovalGate>("approvals");
    let approved = 0;
    for await (const event of runWorkflow(loop, { ...body, runId: "approval", permission: "request" })) {
      if (event.type === "agent" && event.data.event.type === "tool" && event.data.event.data.status === "pending") {
        equal(approvals.resolve(event.data.event.data.id, true), true); approved += 1;
      }
    }
    equal(approved, 4);
    console.log("ok 请求确认模式中的四次写入/命令均经实际审批后执行");

    const controller = new AbortController();
    const stopped: WorkflowEvent[] = [];
    for await (const event of runWorkflow(loop, { ...body, runId: "cancel", permission: "request" }, controller.signal)) {
      stopped.push(event);
      if (event.type === "agent" && event.data.event.type === "tool" && event.data.event.data.status === "pending") controller.abort();
    }
    equal(stopped.filter((event) => event.type === "workflow").at(-1)?.data.status, "interrupted");
    equal(stopped.filter((event) => event.type === "step-start").length, 2);
    console.log("ok 审批等待中停止请求，不进入测试阶段");

    const dynamicBody: WorkflowRequest = { ...body, runId: "dynamic-integration", mode: "dynamic", maxTurns: 8, steps: ["a", "c", "b"], models: body.models.map(model => ({ ...model, model: model.model.replace("workflow-", "dynamic-") })) };
    const dynamicEvents: WorkflowEvent[] = [];
    for await (const event of runWorkflow(loop, dynamicBody)) dynamicEvents.push(event);
    equal(dynamicEvents.filter(event => event.type === "workflow").at(-1)?.data.status, "completed");
    deepEqual(dynamicEvents.filter(event => event.type === "step-start").map(event => event.data.roleId), ["a", "b", "c", "b", "c"]);
    equal(dynamicEvents.filter(event => event.type === "step-end" && event.data.handoff).length, 4);
    equal(dynamicEvents.filter(event => event.type === "step-end" && event.data.report?.passed === false).length, 1);
    match(await readFile(join(root, "calc.cjs"), "utf8"), /a \+ b/);
    console.log("ok 动态 HTTP/SDK：参与者名单不决定顺序，智能体明确交接并完成真实失败修复");
  } finally {
    ctx.dispose();
    await rm(root, { recursive: true, force: true });
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
