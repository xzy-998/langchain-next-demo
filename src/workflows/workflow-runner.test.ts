import { deepEqual, equal, match } from "node:assert/strict";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { LoopInput, StreamEvent } from "../harness/types";
import { runWorkflow } from "./workflow-runner";
import type { WorkflowRequest, WorkflowEvent } from "./workflow-types";

// 构造明确的模型绑定，防止编排器偷偷使用当前聊天配置。
function request(): WorkflowRequest {
  return {
    runId: "run-1", goal: "实现计算器", permission: "automatic", maxRepairRounds: 2,
    models: ["a", "b", "c"].map((id) => ({ id, name: id, model: `model-${id}`, baseUrl: `http://${id}.test/v1`, apiKey: `secret-${id}` })),
    roles: [
      { id: "a", name: "文档", kind: "document", modelId: "a", instructions: "生成需求文档", tools: ["read_file"] },
      { id: "b", name: "开发", kind: "execute", modelId: "b", instructions: "按文档实现", tools: ["write_file", "run_command"] },
      { id: "c", name: "测试", kind: "test", modelId: "c", instructions: "验证计算结果", tools: ["run_command"] },
    ], steps: ["a", "b", "c"],
  };
}

// 返回真实工具事件的最小形状，命令退出码与报告共同决定是否通过。
function command(exitCode: number): StreamEvent {
  return { type: "tool", data: { id: "cmd", name: "run_command", status: "completed", detail: { args: { command: "node test.js" }, result: JSON.stringify({ exitCode, stdout: "test output" }) } } };
}

// 收集编排事件，保留已传入模型的上下文供行为断言。
async function collect(body = request(), reports = [true], options: { evidence?: boolean; malformed?: boolean; cancelAt?: string; exitCode?: number; reportCommands?: string[]; issues?: string[] } = {}) {
  const inputs: LoopInput[] = [];
  let testRound = 0;
  const controller = new AbortController();
  const loop: AgentLoop = {
    // 模拟每个角色的输出，实际 SDK/工作区执行由集成测试覆盖。
    async *run(input) {
      inputs.push(input);
      if (options.cancelAt === input.model) { controller.abort(); yield { type: "interrupted", data: { answer: "" } }; return; }
      const isTest = input.model === "model-c";
      const passed = reports[Math.min(testRound, reports.length - 1)];
      if (isTest && options.evidence !== false) yield command(options.exitCode ?? (passed ? 0 : 1));
      const answer = isTest
        ? options.malformed ? "测试通过" : JSON.stringify({ passed, summary: passed ? "通过" : "计算错误", issues: options.issues || (passed ? [] : ["1+1 不等于 2"]), testCommands: options.reportCommands || ["node test.js"] })
        : input.model === "model-a" ? "# 计算器需求\n1+1=2" : "已实现计算器";
      if (isTest) testRound += 1;
      yield { type: "message", data: { delta: answer } };
      yield { type: "done", data: { answer } };
    },
  };
  const events: WorkflowEvent[] = [];
  for await (const event of runWorkflow(loop, body, controller.signal)) events.push(event);
  return { events, inputs };
}

// 覆盖用户关心的自动交接、有限修复、真实测试证据及中断边界。
async function main() {
  let result = await collect();
  deepEqual(result.inputs.map((input) => input.model), ["model-a", "model-b", "model-c"]);
  equal(result.inputs[1].apiKey, "secret-b");
  equal(result.inputs[1].baseUrl, "http://b.test/v1");
  match(result.inputs[1].message, /计算器需求/);
  match(result.inputs[2].message, /已实现计算器/);
  deepEqual(result.inputs[0].allowedTools, ["read_file"]);
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "completed");
  equal(JSON.stringify(result.events).includes("secret-"), false);
  console.log("ok 依次交接文档与结果，准确绑定独立模型且事件不含密钥");

  result = await collect(request(), [false, true]);
  deepEqual(result.inputs.map((input) => input.model), ["model-a", "model-b", "model-c", "model-b", "model-c"]);
  match(result.inputs[3].message, /1\+1 不等于 2/);
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "completed");
  console.log("ok 测试失败自动退回执行角色，反馈进入修复上下文");

  result = await collect(request(), [false]);
  equal(result.inputs.length, 7);
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "failed");
  result = await collect({ ...request(), maxRepairRounds: 0 }, [false]);
  equal(result.inputs.length, 3);
  console.log("ok 修复轮次达到上限停止，零轮也不多跑一次");

  result = await collect(request(), [true], { evidence: false });
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "failed");
  result = await collect(request(), [true], { malformed: true });
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "failed");
  equal(result.inputs.length, 3);
  console.log("ok 缺少实际命令证据或报告不合规不能通过");

  for (const options of [{ exitCode: 1 }, { reportCommands: ["node invented.js"] }, { issues: ["仍有断言失败"] }]) {
    result = await collect({ ...request(), maxRepairRounds: 0 }, [true], options);
    equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "failed");
  }
  console.log("ok 非零退出码、伪造命令和存在问题的矛盾报告不能通过");

  result = await collect(request(), [true], { cancelAt: "model-b" });
  equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "interrupted");
  equal(result.inputs.length, 2);
  console.log("ok 中断后不继续下一角色");

  for (const body of [
    { ...request(), steps: ["a", "missing"] },
    { ...request(), models: request().models.map((model) => ({ ...model, apiKey: "" })) },
    { ...request(), maxRepairRounds: 6 },
    { ...request(), roles: request().roles.map((role) => role.kind === "document" ? { ...role, tools: ["write_file" as const] } : role) },
  ]) {
    result = await collect(body);
    equal(result.inputs.length, 0);
    equal(result.events.filter((event) => event.type === "workflow").at(-1)?.data.status, "failed");
  }
  console.log("ok 缺失绑定、凭据、非法轮次和越权工具在执行前被拒绝");
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
