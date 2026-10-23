import { deepEqual, equal, match } from "node:assert/strict";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { LoopInput, StreamEvent } from "../harness/types";
import type { WorkflowEvent, WorkflowRequest } from "./workflow-types";
import { runWorkflow } from "./workflow-runner";

// 保持参与者顺序固定，用输出选择不同的下一位，验证交接来自真实路由决定。
function request(extra: Record<string, unknown> = {}): WorkflowRequest {
  return {
    runId: "dynamic", goal: "按任务需要协作", mode: "dynamic", maxTurns: 8, maxRepairRounds: 2, permission: "automatic",
    models: [{ id: "model", name: "模型", baseUrl: "http://local.test", model: "model", apiKey: "private-key" }],
    roles: [
      { id: "a", name: "分析", kind: "document", modelId: "model", instructions: "分析任务并选择下一位", tools: [] },
      { id: "b", name: "实现", kind: "execute", modelId: "model", instructions: "实现任务", tools: ["write_file"] },
      { id: "c", name: "检查", kind: "test", modelId: "model", instructions: "实际检查并反馈", tools: ["run_command"] },
    ], steps: ["a", "b", "c"], ...extra,
  } as WorkflowRequest;
}

// 使用不同的退出码与路由结果，防止把测试角色的口头结论当作通过。
async function collect(body: WorkflowRequest, replies: Array<{ action: string; message: string; targetRoleId?: string; task?: string; report?: unknown; exitCode?: number }>) {
  const inputs: LoopInput[] = [];
  const events: WorkflowEvent[] = [];
  const loop: AgentLoop = {
    // 每次响应依次来自配置模型；工具事件保留真实命令结果的形状。
    async *run(input) {
      inputs.push(input);
      const reply = replies[Math.min(inputs.length - 1, replies.length - 1)];
      if (reply.exitCode !== undefined) yield { type: "tool", data: { id: `cmd-${inputs.length}`, name: "run_command", status: "completed", detail: { args: { command: "node verify.cjs" }, result: JSON.stringify({ exitCode: reply.exitCode }) } } } as StreamEvent;
      const answer = JSON.stringify(reply);
      yield { type: "message", data: { delta: answer } };
      yield { type: "done", data: { answer } };
    },
  };
  for await (const event of runWorkflow(loop, body)) events.push(event);
  return { inputs, events, status: events.filter(event => event.type === "workflow").at(-1)?.data };
}

// 覆盖动态跳转、有限修复、明确暂停及带上下文继续的业务边界。
async function main() {
  const failed = { passed: false, summary: "存在错误", issues: ["需要实现"], testCommands: ["node verify.cjs"] };
  const passed = { passed: true, summary: "通过", issues: [], testCommands: ["node verify.cjs"] };
  let result = await collect(request(), [
    { action: "handoff", message: "先检查现状", targetRoleId: "c", task: "执行验收" },
    { action: "handoff", message: "检查未通过", targetRoleId: "b", task: "按失败结果修复", report: failed, exitCode: 1 },
    { action: "handoff", message: "已修复", targetRoleId: "c", task: "重新验收" },
    { action: "complete", message: "任务通过验收", report: passed, exitCode: 0 },
  ]);
  deepEqual(result.events.filter(e => e.type === "step-start").map(e => e.data.roleId), ["a", "c", "b", "c"]);
  equal(result.status?.status, "completed");
  equal(result.status?.repairRound, 1);
  match(result.inputs[2].message, /需要实现/);
  equal(result.inputs.every(input => input.responseFormat === "json_object"), true);
  equal(JSON.stringify(result.events).includes("private-key"), false);
  console.log("ok 根据任务动态交接，测试失败把真实反馈交给指定角色修复");

  result = await collect(request(), [{ action: "handoff", message: "交接", targetRoleId: "unknown", task: "处理" }]);
  equal(result.inputs.length, 1);
  equal(result.status?.status, "failed");
  match(result.status?.error || "", /参与/);
  result = await collect(request({ maxTurns: 2 }), [{ action: "handoff", message: "继续", targetRoleId: "a", task: "重新分析" }]);
  equal(result.inputs.length, 2);
  equal(result.status?.status, "failed");
  match(result.status?.error || "", /上限/);
  console.log("ok 非参与者不能接单，交接循环到达总轮数上限停止");

  result = await collect(request({ steps: ["c", "b"], maxRepairRounds: 0 }), [{ action: "complete", message: "口头通过", report: passed, exitCode: 1 }]);
  equal(result.status?.status, "failed");
  result = await collect(request({ steps: ["c", "b"], maxRepairRounds: 1 }), [{ action: "handoff", message: "修复", targetRoleId: "b", task: "处理", report: failed, exitCode: 1 }, { action: "complete", message: "无需复测" }]);
  equal(result.status?.status, "failed");
  console.log("ok 非零命令和未经复测的失败不能通过其他角色绕过");

  result = await collect(request({ steps: ["c"] }), [{ action: "complete", message: `测试通过。测试结果：${JSON.stringify(passed)}`, exitCode: 0 }]);
  equal(result.status?.status, "failed");
  match(result.status?.error || "", /缺少 report/);
  match(result.inputs[0].roleInstruction || "", /"action":"complete","report":\{"passed":true/);
  console.log("ok 测试协议提供完整顶层报告示例，说明文字中的报告仍不能替代结构化证据");

  result = await collect(request(), [{ action: "wait", message: "请补充验收要求" }]);
  equal(result.status?.status, "waiting");
  result = await collect(request({ steps: ["b"], history: [{ roleName: "用户", text: "补充：只生成文档" }, { roleName: "分析", text: "已有结论" }] }), [{ action: "complete", message: "已生成文档" }]);
  equal(result.inputs.length, 1);
  match(result.inputs[0].message, /补充：只生成文档/);
  match(result.inputs[0].message, /已有结论/);
  equal(result.status?.status, "completed");
  console.log("ok 等待用户补充后由指定负责人带上下文继续，不重放之前步骤");
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
