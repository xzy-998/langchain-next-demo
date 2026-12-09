import { deepEqual, equal, match } from "node:assert/strict";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { LoopInput } from "../harness/types";
import { runDispatch, isTrivialMessage, type DispatchEvent } from "./dispatch-runner";

function deferred<T = void>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolve0) => { resolve = resolve0; });
  return { promise, resolve };
}

type SubtaskGate = Record<string, { promise: Promise<void>; resolve: () => void }>;

// 可编程假循环：按 roleInstruction 识别规划/整合/子任务，子任务由测试用闸门控制完成时机。
function fakeLoop(handlers: {
  plan: string[];
  subtask?: (input: LoopInput) => Promise<string> | string;
  final?: string;
}): AgentLoop {
  let planIndex = 0;
  return {
    async *run(input: LoopInput) {
      const instruction = input.roleInstruction || "";
      if (instruction.includes("分派协议")) {
        const text = handlers.plan[Math.min(planIndex, handlers.plan.length - 1)];
        planIndex += 1;
        yield { type: "message", data: { delta: text } };
        yield { type: "done", data: { answer: text } };
        return;
      }
      if (instruction.includes("整合协议")) {
        const text = handlers.final || "整合结论";
        yield { type: "message", data: { delta: text } };
        yield { type: "done", data: { answer: text, usage: { input: 3, cached: 0, output: 2, reasoning: 0 } } };
        return;
      }
      const output = await handlers.subtask?.(input as LoopInput);
      yield { type: "message", data: { delta: output || "" } };
      yield { type: "done", data: { answer: output || "" } };
    },
  } as unknown as AgentLoop;
}

const body = {
  message: "调研并实现",
  apiKey: "k",
  baseUrl: "http://localhost",
  model: "mock",
  permission: "request" as const,
  threadId: "t1",
  turnId: "u1",
};

async function drain(generator: AsyncGenerator<DispatchEvent>, onEvent?: (event: DispatchEvent) => void) {
  const events: DispatchEvent[] = [];
  for await (const event of generator) {
    events.push(event);
    onEvent?.(event);
  }
  return events;
}

const dispatchEvents = (events: DispatchEvent[]) => events.filter((event) => event.type === "dispatch") as Extract<DispatchEvent, { type: "dispatch" }>[];
const subtaskEvent = (events: DispatchEvent[], id: string) =>
  (events.filter((event) => event.type === "subtask") as Extract<DispatchEvent, { type: "subtask" }>[]).filter((event) => event.data.id === id).at(-1)!;

async function main() {
  await (async () => {
    const gates: SubtaskGate = {
      r1: deferred(),
      r2: deferred(),
    };
    const started: string[] = [];
    const plan = JSON.stringify({
      mode: "dispatch",
      subtasks: [
        { id: "r1", title: "调研一", role: "调研员", objective: "调研方案一", kind: "research", dependsOn: [] },
        { id: "r2", title: "调研二", role: "调研员", objective: "调研方案二", kind: "research", dependsOn: [] },
        { id: "w1", title: "实现", role: "实现者", objective: "实现方案", kind: "work", dependsOn: ["r1"] },
      ],
    });
    const loop = fakeLoop({
      plan: [plan],
      subtask: async (input) => {
        const title = /# 你负责的子任务\n(.+)\n/.exec(input.message)?.[1] || "";
        started.push(title);
        if (title === "调研一") await gates.r1.promise;
        if (title === "调研二") await gates.r2.promise;
        return `${title} 的产出`;
      },
      final: "整合结论",
    });
    const events: DispatchEvent[] = [];
    let released = false;
    const generator = runDispatch(loop, body, { workspaceCwd: "" }, undefined);
    for await (const event of generator) {
      events.push(event);
      const snapshot = dispatchEvents(events).at(-1)?.data.subtasks || [];
      const bothRunning = snapshot.filter((sub) => sub.status === "running").length >= 2;
      if (bothRunning && !released) {
        released = true;
        gates.r1.resolve();
        gates.r2.resolve();
      }
    }
    equal(released, true, "两个只读子任务应当同时处于运行状态");
    equal(started.filter((title) => title === "调研一").length, 1, "调研一只执行一次");
    const firstSnapshot = dispatchEvents(events)[0].data.subtasks;
    equal(firstSnapshot[0].id, "plan", "回合开始先出现分派规划行");
    equal(firstSnapshot[0].status, "running", "规划行以进行中开始");
    const planDone = subtaskEvent(events, "plan");
    equal(planDone.data.status, "completed", "规划完成后标记");
    match(planDone.data.output || "", /拆分为 3 个子任务/, "规划行记录拆分决定");
    const w1 = subtaskEvent(events, "w1");
    equal(w1.data.status, "completed", "依赖 r1 的实现任务应当完成");
    match(w1.data.output || "", /实现 的产出/);
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "整合结论", "整合者输出作为最终答案");
    match(JSON.stringify((events.find((event) => event.type === "done") as unknown as { data: { answer: string } }).data), /整合结论/);
    const finalSnapshot = dispatchEvents(events).at(-1)!.data.subtasks;
    equal(finalSnapshot.find((sub) => sub.id === "r2")!.status, "completed", "调研二并行完成");
    equal(finalSnapshot.find((sub) => sub.id === "integrate")!.status, "completed", "整合者行随整合完成打勾");
    equal(finalSnapshot.find((sub) => sub.id === "plan")!.status, "completed", "规划行保留在最终卡片中供回看");
  })();

  await (async () => {
    const started: string[] = [];
    const plan = JSON.stringify({
      mode: "dispatch",
      subtasks: [
        { id: "w1", title: "任务甲", role: "实现者", objective: "先做", kind: "work", dependsOn: [] },
        { id: "w2", title: "任务乙", role: "实现者", objective: "后做", kind: "work", dependsOn: [] },
      ],
    });
    const loop = fakeLoop({
      plan: [plan],
      subtask: async (input) => {
        const title = /# 你负责的子任务\n(.+)\n/.exec(input.message)?.[1] || "";
        started.push(title);
        return `${title} 的产出`;
      },
      final: "整合结论",
    });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    deepEqual(started, ["任务甲", "任务乙"], "无依赖的 work 子任务也必须串行执行");
    equal(subtaskEvent(events, "w2").data.status, "completed");
    equal((events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>).data.answer, "整合结论");
  })();

  await (async () => {
    const plan = JSON.stringify({
      mode: "dispatch",
      subtasks: [
        { id: "r1", title: "会失败", role: "调研员", objective: "必然失败", kind: "research", dependsOn: [] },
        { id: "r2", title: "被牵连", role: "调研员", objective: "依赖失败者", kind: "research", dependsOn: ["r1"] },
        { id: "r3", title: "独立", role: "调研员", objective: "不受影响", kind: "research", dependsOn: [] },
      ],
    });
    const loop = fakeLoop({
      plan: [plan],
      subtask: async (input) => {
        if (/# 你负责的子任务\n会失败\n/.test(input.message)) throw new Error("上游出错");
        return "正常产出";
      },
      final: "部分整合结论",
    });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    equal(subtaskEvent(events, "r1").data.status, "failed");
    equal(subtaskEvent(events, "r2").data.status, "skipped");
    equal(subtaskEvent(events, "r3").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "部分整合结论", "有失败子任务时整合者仍汇总已完成部分");
  })();

  await (async () => {
    const loop = fakeLoop({ plan: [JSON.stringify({ mode: "direct", reason: "问题简单，单步即可完成" })], subtask: () => "直接回复内容", final: "不应执行" });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    const firstSnapshot = dispatchEvents(events)[0].data.subtasks;
    equal(firstSnapshot[0].id, "plan", "direct 模式同样先出现分派规划行");
    const planDone = subtaskEvent(events, "plan");
    equal(planDone.data.status, "completed", "规划完成后标记");
    equal(planDone.data.output, "问题简单，单步即可完成", "direct 判定理由必须保留展示");
    const lastSnapshot = dispatchEvents(events).at(-1)!.data.subtasks;
    const direct = lastSnapshot.find((sub) => sub.id === "direct")!;
    equal(direct.status, "completed", "direct 行随直连回合完成打勾");
    equal(direct.role, "主智能体");
    match(direct.title, /直接执行/);
    match(direct.title, /问题简单/);
    equal(subtaskEvent(events, "direct").data.status, "completed");
    equal((events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>).data.answer, "直接回复内容", "direct 回合输出作为最终答案");
  })();

  await (async () => {
    // 规划两次都输出无效：规划行标记失败并携带原因，回合以错误结束。
    const loop = fakeLoop({ plan: [JSON.stringify({ mode: "nonsense" }), JSON.stringify({ mode: "nonsense" })], subtask: () => "不应执行", final: "不应执行" });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    equal(subtaskEvent(events, "plan").data.status, "failed", "规划失败时规划行标记失败");
    match(subtaskEvent(events, "plan").data.error || "", /分派规划/, "错误信息说明规划失败原因");
    equal(events.some((event) => event.type === "error"), true, "回合以错误事件结束");
  })();

  await (async () => {
    const goodPlan = JSON.stringify({
      mode: "dispatch",
      subtasks: [
        { id: "r1", title: "调研", role: "调研员", objective: "调研", kind: "research", dependsOn: [] },
        { id: "r2", title: "复核", role: "审查者", objective: "复核", kind: "research", dependsOn: ["r1"] },
      ],
    });
    const loop = fakeLoop({ plan: [JSON.stringify({ mode: "nonsense" }), goodPlan], subtask: () => "产出", final: "结论" });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    equal(subtaskEvent(events, "r1").data.status, "completed", "规划输出无效时应重试并成功");
    equal((events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>).data.answer, "结论");
  })();

  await (async () => {
    // 依赖者排在被依赖者之前且上游失败：级联 skip 必须传导到不动点，而不是误判死锁。
    const plan = JSON.stringify({
      mode: "dispatch",
      subtasks: [
        { id: "c", title: "下游", role: "调研员", objective: "依赖 b", kind: "research", dependsOn: ["b"] },
        { id: "b", title: "中游", role: "调研员", objective: "依赖 a", kind: "research", dependsOn: ["a"] },
        { id: "a", title: "会失败", role: "调研员", objective: "必然失败", kind: "research", dependsOn: [] },
        { id: "d", title: "独立", role: "调研员", objective: "不受影响", kind: "research", dependsOn: [] },
      ],
    });
    const loop = fakeLoop({
      plan: [plan],
      subtask: async (input) => {
        if (/# 你负责的子任务\n会失败\n/.test(input.message)) throw new Error("上游出错");
        return "正常产出";
      },
      final: "剩余整合结论",
    });
    const events = await drain(runDispatch(loop, body, { workspaceCwd: "" }, undefined));
    equal(subtaskEvent(events, "a").data.status, "failed");
    equal(subtaskEvent(events, "b").data.status, "skipped", "中游被失败上游连带跳过");
    equal(subtaskEvent(events, "c").data.status, "skipped", "级联必须传导到依赖者排在数组前面的子任务");
    equal(subtaskEvent(events, "d").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "剩余整合结论", "不应误抛「存在无法派发的子任务依赖」");
  })();

  await (async () => {
    // 琐碎消息快速通道：1+1 这类消息跳过规划 LLM 调用，直接单智能体执行，省一次慢模型调用。
    equal(isTrivialMessage("1+1"), true);
    equal(isTrivialMessage("(2+3)×4=?"), true);
    equal(isTrivialMessage("你好"), true);
    equal(isTrivialMessage("hi！"), true);
    equal(isTrivialMessage(""), true);
    equal(isTrivialMessage("帮我修改 src/app.ts 的登录逻辑"), false, "工作请求不算琐碎");
    equal(isTrivialMessage("1+1，另外帮我改下代码"), false, "混合请求不算琐碎");
    equal(isTrivialMessage("总结成 10000 字文档"), false);

    let subCalls = 0;
    const loop = fakeLoop({
      plan: [],
      subtask: (input) => {
        subCalls += 1;
        equal(input.roleInstruction, undefined, "直连执行不应带分派协议");
        return "2";
      },
    });
    // 若规划被误触发，假循环 plan 分支返回 undefined 令解析失败，测试必红。
    const events = await drain(runDispatch(loop, { ...body, message: "1+1" }, { workspaceCwd: "" }, undefined));
    equal(subCalls, 1, "琐碎消息只跑一次直连，不做规划与整合");
    equal(events.some((event) => event.type === "subtask" && (event.data as { id?: string }).id === "plan"), false, "跳过规划时不留规划行");
    const firstSnapshot = dispatchEvents(events)[0].data.subtasks;
    deepEqual(firstSnapshot.map((sub) => sub.id), ["direct"], "首快照只有直连行");
    const direct = subtaskEvent(events, "direct");
    equal(direct.data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "2");
  })();

  console.log("ok 自动分派：并行、串行、级联、乱序级联、直连留痕、规划失败、规划重试、琐碎直通");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
