import { equal, deepEqual, match } from "node:assert/strict";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { LoopInput, StreamEvent } from "../harness/types";
import { runWorkflow } from "./workflow-runner";
import type { WorkflowRequest, WorkflowEvent } from "./workflow-types";

// 请求先用运行时模式进入旧入口，缺少协调能力时必须产生业务断言失败而不是编译错误。
function request(extra: Record<string, unknown> = {}): WorkflowRequest {
  return {
    runId: "coordinated-test", goal: "完成实现并由独立角色测试", permission: "automatic", mode: "coordinated", maxTurns: 12, maxRepairRounds: 2,
    models: [{ id: "model", name: "模型", model: "test-model", baseUrl: "http://localhost:4901", apiKey: "local-test-key" }],
    roles: [
      { id: "a", name: "协调与文档", kind: "document", modelId: "model", instructions: "拆分与汇总", tools: [] },
      { id: "b", name: "执行", kind: "execute", modelId: "model", instructions: "修改与修复", tools: ["write_file"] },
      { id: "c", name: "测试", kind: "test", modelId: "model", instructions: "独立验收", tools: ["run_command"] },
    ], steps: ["a", "c", "b"], ...extra,
  } as unknown as WorkflowRequest;
}

const plan = [
  { id: "check", title: "独立测试", description: "实际运行验收命令，失败交回执行者修复", assigneeId: "c", dependsOn: ["build"] },
  { id: "build", title: "实现代码", description: "按文档实现", assigneeId: "b", dependsOn: ["doc"] },
  { id: "doc", title: "形成文档", description: "形成验收文档", assigneeId: "a", dependsOn: [] },
];

// 测试替身只提供明确的角色输出，命令证据通过与真实宿主相同的工具事件提交。
function fakeLoop(reply: (input: LoopInput, inputs: LoopInput[]) => unknown, commandPasses?: (input: LoopInput) => boolean): { loop: AgentLoop; inputs: LoopInput[] } {
  const inputs: LoopInput[] = [];
  return { inputs, loop: { async *run(input) {
    inputs.push(input);
    if (commandPasses && input.roleInstruction?.includes("ID：c")) {
      const passed = commandPasses(input);
      yield { type: "tool", data: { id: `cmd-${inputs.length}`, name: "run_command", status: "completed", detail: { args: { command: "node verify.cjs" }, result: JSON.stringify({ exitCode: passed ? 0 : 1, output: passed ? "passed" : "assertion failed" }) } } };
    }
    const answer = JSON.stringify(reply(input, inputs));
    yield { type: "message", data: { delta: answer } };
    yield { type: "done", data: { answer } };
  } } };
}

// 每次运行收集独立事件，避免后续状态变化修改已发出的任务快照。
async function collect(body: WorkflowRequest, fake: ReturnType<typeof fakeLoop>, signal?: AbortSignal) {
  const events: WorkflowEvent[] = [];
  for await (const event of runWorkflow(fake.loop, body, signal)) events.push(event);
  return { events, status: events.filter(event => event.type === "workflow").at(-1)?.data.status, tasks: (events as Array<{ type: string; data: any }>).filter(event => event.type === "tasks").at(-1)?.data.tasks || [] };
}

// 验证协调规划、真实失败反馈修复及统一汇总，不按参与者或规划数组的顺序机械执行。
async function main() {
  let tests = 0;
  const fake = fakeLoop(input => {
    if (input.roleInstruction?.includes("协调规划协议")) return { message: "按依赖分成三项", action: "plan", tasks: plan };
    if (input.roleInstruction?.includes("协调汇总协议")) return { message: "所有子任务和独立验收已完成", action: "complete" };
    if (input.roleInstruction?.includes("ID：c")) {
      const passed = tests > 1;
      return { message: passed ? "复测通过" : "需要修复", action: passed ? "complete" : "handoff", ...(passed ? {} : { targetRoleId: "b", task: "修复断言失败后交回测试" }), report: { passed, summary: passed ? "通过" : "失败", issues: passed ? [] : ["错误实现"], testCommands: ["node verify.cjs"] } };
    }
    return { message: input.roleInstruction?.includes("ID：b") ? "实现已写入" : "验收文档", action: input.message.includes("# 测试反馈") ? "handoff" : "complete", ...(input.message.includes("# 测试反馈") ? { targetRoleId: "c", task: "重新测试" } : {}) };
  }, () => ++tests > 1);
  let result = await collect(request(), fake);
  equal(result.status, "completed", "协调模式必须完成规划、依赖派发、失败修复和最终汇总");
  deepEqual(result.events.filter(event => event.type === "step-start").map(event => event.data.roleId), ["a", "a", "b", "c", "b", "c", "a"]);
  equal(result.tasks.every((task: any) => task.status === "completed"), true);
  equal(result.events.filter(event => event.type === "workflow").at(-1)?.data.repairRound, 1);
  equal(fake.inputs.every(input => input.responseFormat === "json_object"), true);
  match(fake.inputs.at(-1)!.message, /验收文档/);
  equal(JSON.stringify(result.events).includes("local-test-key"), false);
  console.log("ok 协调规划按依赖派发，真实失败反馈修复后才汇总，预算共享且快照不含密钥");

  for (const tasks of [
    [{ ...plan[2], assigneeId: "missing" }],
    [{ ...plan[2], dependsOn: ["missing"] }],
    [{ ...plan[2], dependsOn: ["doc"] }],
    [{ ...plan[2] }, { ...plan[2] }],
    [{ ...plan[1], dependsOn: ["check"] }, { ...plan[0] }],
  ]) {
    const invalid = fakeLoop(() => ({ message: "无效规划", action: "plan", tasks }));
    result = await collect(request(), invalid);
    equal(result.status, "failed"); equal(invalid.inputs.length, 1);
  }
  console.log("ok 非参与者、缺失依赖、自依赖、重复标识和依赖循环在执行前停止");

  const waiting = fakeLoop(input => input.roleInstruction?.includes("协调规划协议") ? { message: "先确认资料", action: "plan", tasks: [{ ...plan[2] }, { ...plan[1] }] } : input.roleInstruction?.includes("ID：b") ? { message: "需要用户给出格式", action: "wait" } : { message: "文档已完成", action: "complete" });
  const paused = await collect(request(), waiting);
  equal(paused.status, "waiting"); equal(paused.tasks.find((task: any) => task.id === "doc").status, "completed");
  const resumed = fakeLoop(input => input.roleInstruction?.includes("协调汇总协议") ? { message: "汇总", action: "complete" } : { message: "按用户补充完成", action: "complete" });
  result = await collect(request({ tasks: paused.tasks, history: [{ roleName: "用户", text: "使用 Markdown" }] }), resumed);
  equal(result.status, "completed"); equal(resumed.inputs.length, 2); match(resumed.inputs[0].message, /Markdown/);
  equal(resumed.inputs.some(input => input.roleInstruction?.includes("协调规划协议")), false);
  console.log("ok 等待后从原子任务恢复，不重放已完成文档和规划");

  const completedTasks = result.tasks;
  const summarizeOnly = fakeLoop(input => { equal(input.roleInstruction?.includes("协调汇总协议"), true); return { message: "仅补充汇总", action: "complete" }; });
  result = await collect(request({ tasks: completedTasks, taskContinuation: "resume" }), summarizeOnly);
  equal(result.status, "completed"); equal(summarizeOnly.inputs.length, 1);
  const extend = fakeLoop(input => input.roleInstruction?.includes("协调规划协议") ? { message: "追加独立复核", action: "plan", tasks: [{ ...plan[1], id: "extra", dependsOn: ["build"] }] } : { message: "追加工作完成", action: "complete" });
  result = await collect(request({ tasks: completedTasks, taskContinuation: "extend" }), extend);
  equal(result.status, "completed"); equal(result.tasks.length, 3); equal(extend.inputs.length, 3);
  console.log("ok 仅剩汇总时不重复规划；完成后追加新任务可依赖历史已完成项");

  const bypass = fakeLoop(input => input.roleInstruction?.includes("协调规划协议") ? { message: "测试", action: "plan", tasks: [{ ...plan[0], dependsOn: [] }] } : { message: "口头宣称通过", action: "complete", report: { passed: true, summary: "通过", issues: [], testCommands: ["node verify.cjs"] } });
  result = await collect(request(), bypass); equal(result.status, "failed"); equal(bypass.inputs.length, 2);
  console.log("ok 子任务和协调汇总不能绕过真实测试证据");

  const capped = fakeLoop(input => input.roleInstruction?.includes("协调规划协议") ? { message: "规划", action: "plan", tasks: [{ ...plan[2] }] } : { message: "继续", action: "handoff", targetRoleId: "a", task: "再次处理" });
  result = await collect(request({ maxTurns: 2 }), capped); equal(result.status, "failed"); equal(capped.inputs.length, 2);
  const aborted = new AbortController(); aborted.abort();
  const stopped = fakeLoop(() => ({ message: "不会执行", action: "complete" }));
  result = await collect(request(), stopped, aborted.signal); equal(result.status, "interrupted"); equal(stopped.inputs.length, 0);
  console.log("ok 规划和执行共用总轮数预算，开始前停止不调用模型");
}

void main().catch(error => { console.error(error); process.exitCode = 1; });
