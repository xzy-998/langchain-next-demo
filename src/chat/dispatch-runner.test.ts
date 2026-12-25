import { deepEqual, equal, match, ok, throws } from "node:assert/strict";
import { createHarness, type Plugin } from "../harness/kernel";
import { agentLoopPlugin } from "../harness/plugins/agent-loop";
import { systemPromptPlugin } from "../harness/plugins/system-prompt";
import { toolsPlugin, type ToolRegistry } from "../harness/plugins/tools";
import type { LoopInput } from "../harness/types";
import { DISPATCH_TOOL_NAME, READ_SUBTASK_TOOL_NAME, dispatchToolDefinition, readSubtaskOutputExecute, readSubtaskToolDefinition, runDispatch, validateSubtaskList, type DispatchEvent, type DispatchSubtask } from "./dispatch-runner";
import { DISPATCH_PLANNER_PROTOCOL, createDispatchPlanner, parseDispatchPlan } from "./dispatch-planner";

function deferred<T = void>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolve0) => { resolve = resolve0; });
  return { promise, resolve };
}

// 可编程假模型：主回合按 roleInstruction 含「分派协议」识别，子回合含「当前角色」识别。
// 回合内每次 stream 调用按次数取脚本元素：tool=发起工具调用，text=输出文本，fail=抛错。
type FakeRound = { tool?: { name: string; args: unknown }; text?: string; fail?: string; usage?: { input: number; output: number } };
type FakeSubScript = Array<FakeRound | (() => Promise<FakeRound>)>;

function subTaskTitle(input: LoopInput): string {
  return /# 你负责的子任务\n(.+)\n/.exec(input.message || "")?.[1] || "";
}

function scriptedLlm(script: { main: FakeRound[]; subs?: Record<string, FakeSubScript>; subDefault?: FakeSubScript; toolResults?: string[]; inputs?: LoopInput[] }): Plugin {
  return {
    name: "llm",
    description: "可编程假模型：按脚本轮流吐工具调用与文本",
    kind: "core",
    required: true,
    apply(ctx) {
      ctx.provide("llm", {
        create(config: unknown) {
          const input = config as LoopInput;
          script.inputs?.push(input);
          const isSub = Boolean(input.roleInstruction?.includes("当前角色"));
          let round = 0;
          return {
            async *stream(messages: Array<unknown>, _options: unknown) {
              round += 1;
              // 捕获工具结果消息，供断言分派工具返回给模型的完整内容。
              for (const message of messages || []) {
                if ((message as { _getType?: () => string })._getType?.() === "tool" && script.toolResults) {
                  script.toolResults.push(String((message as { content?: unknown }).content));
                }
              }
              const rounds: FakeSubScript = isSub
                ? script.subs?.[subTaskTitle(input)] || script.subDefault || [{ text: `${subTaskTitle(input) || "子任务"} 的产出` }]
                : script.main;
              const current = rounds[round - 1] || rounds.at(-1)!;
              const step = typeof current === "function" ? await current() : current;
              if (step.fail) throw new Error(step.fail);
              const usageMeta = step.usage ? { usage_metadata: { input_tokens: step.usage.input, output_tokens: step.usage.output } } : {};
              if (step.tool) yield { content: "", tool_calls: [{ id: `call-${round}`, name: step.tool.name, args: step.tool.args }], ...usageMeta };
              if (step.text) yield { content: step.text, ...usageMeta };
            },
          };
        },
      });
    },
  };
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

function setup(script: Parameters<typeof scriptedLlm>[0]) {
  const ctx = createHarness([toolsPlugin, systemPromptPlugin, scriptedLlm(script), agentLoopPlugin]);
  ctx.get<ToolRegistry>("tools").register(dispatchToolDefinition);
  ctx.get<ToolRegistry>("tools").register(readSubtaskToolDefinition);
  return ctx.get<Parameters<typeof runDispatch>[0]>("agentLoop");
}

async function drain(generator: AsyncGenerator<DispatchEvent>) {
  const events: DispatchEvent[] = [];
  for await (const event of generator) {
    events.push(event);
    if (event.type === "error") throw new Error(`意外错误事件：${event.data.error}`);
    if (event.type === "interrupted") throw new Error("意外的中断事件");
  }
  return events;
}

const dispatchEvents = (events: DispatchEvent[]) => events.filter((event) => event.type === "dispatch") as Extract<DispatchEvent, { type: "dispatch" }>[];
const subtaskEvent = (events: DispatchEvent[], id: string) =>
  (events.filter((event) => event.type === "subtask") as Extract<DispatchEvent, { type: "subtask" }>[]).filter((event) => event.data.id === id).at(-1)!;

const subtasksArg = (list: Array<Partial<DispatchSubtask> & { id: string; title: string }>): unknown =>
  list.map((item) => ({ kind: "research", dependsOn: [], objective: `${item.title} 的要求`, role: "调研员", ...item }));

async function main() {
  // 1. 简单任务：主回合不调用分派工具，一次模型调用直接回答，无任何分派卡片与子任务事件。
  await (async () => {
    const inputs: LoopInput[] = [];
    const loop = setup({ main: [{ text: "2" }], inputs });
    const events = await drain(runDispatch(loop, { ...body, message: "1+1" }, undefined));
    equal(events.some((event) => event.type === "dispatch"), false, "简单任务不出现分派卡片");
    equal(events.some((event) => event.type === "subtask"), false, "简单任务无子任务事件");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "2", "主回合输出直接作为最终答案");
    const prompt = inputs.find((input) => input.roleInstruction?.includes("分派协议"))?.roleInstruction || "";
    ok(prompt.includes("优先调用 dispatch_subtasks"), "主回合提示优先分派可独立推进的部分");
    ok(prompt.includes("不要全部由你独自串行完成"), "主回合提示开始前判断是否拆分");
    ok(prompt.includes("按范围拆成多个子任务"), "主回合提示命令类多范围任务也可拆分");
    ok(prompt.includes("不需要分派"), "主回合提示简单与强串行任务直接完成");
    ok(prompt.includes("同一次 dispatch_subtasks 调用"), "主回合提示一次提交全部独立子任务");
    ok(prompt.includes("dependsOn"), "主回合提示依赖关系规则");
    ok(prompt.includes("不得修改、删除文件"), "主回合提示只检查的 work 子任务不得清理");
    ok(prompt.includes("read_subtask_output"), "主回合提示长产出按需读取");
    ok(dispatchToolDefinition.description.includes("优先调用"), "分派工具说明鼓励独立任务主动调用");
    ok(dispatchToolDefinition.description.includes("简单任务"), "分派工具说明保留直接完成边界");
  })();

  // 1b. 协议注入边界：聊天模式与 DeepSeek OCR 不注入分派协议，避免诱导调用不可用工具。
  for (const [label, override] of [["聊天模式", { mode: "chat" }], ["DeepSeek OCR", { model: "deepseek-ocr" }]] as const) {
    const inputs: LoopInput[] = [];
    const loop = setup({ main: [{ text: "直接回答" }], inputs });
    const events = await drain(runDispatch(loop, { ...body, ...override }, undefined));
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "直接回答", `${label} 保持直接回复`);
    equal(inputs[0]?.roleInstruction, undefined, `${label} 不注入分派协议`);
    equal(events.some((event) => event.type === "dispatch"), false, `${label} 无分派事件`);
  }

  // 2. 拆分执行：两个只读子任务并行（闸门验证同时运行），work 依赖 r1 串行，主模型整合产出。
  await (async () => {
    const gates = { r1: deferred(), r2: deferred() };
    const started: string[] = [];
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "调研一" },
          { id: "r2", title: "调研二" },
          { id: "w1", title: "实现", role: "实现者", kind: "work", dependsOn: ["r1"] },
        ]) } } },
        { text: "最终结论：全部完成" },
      ],
      subs: {
        "调研一": [async () => { started.push("调研一"); await gates.r1.promise; return { text: "调研一 的产出" }; }],
        "调研二": [async () => { started.push("调研二"); await gates.r2.promise; return { text: "调研二 的产出" }; }],
        "实现": [{ text: "实现 的产出" }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const loop = setup(script);
    const events: DispatchEvent[] = [];
    let released = false;
    for await (const event of runDispatch(loop, body)) {
      events.push(event);
      const snapshot = dispatchEvents(events).at(-1)?.data.subtasks || [];
      const bothRunning = snapshot.filter((sub) => sub.id !== "w1" && sub.status === "running").length >= 2;
      if (bothRunning && !released) {
        released = true;
        gates.r1.resolve();
        gates.r2.resolve();
      }
    }
    equal(released, true, "两个只读子任务应当同时处于运行状态");
    equal(started.filter((title) => title === "调研一").length, 1, "调研一只执行一次");
    const w1 = subtaskEvent(events, "w1");
    equal(w1.data.status, "completed", "依赖 r1 的实现任务应当完成");
    match(w1.data.output || "", /实现 的产出/);
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "最终结论：全部完成", "主模型基于子任务产出给出最终答案");
    const finalSnapshot = dispatchEvents(events).at(-1)!.data.subtasks;
    deepEqual(finalSnapshot.map((sub) => sub.id), ["r1", "r2", "w1"], "快照只含真实子任务，无规划/直连/整合行");
    equal(finalSnapshot.every((sub) => sub.status === "completed"), true);
  })();

  // 3. 失败隔离：上游失败 → 下游级联 skip、独立子任务照常完成，主模型仍正常收尾。
  await (async () => {
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "会失败" },
          { id: "r2", title: "被牵连", dependsOn: ["r1"] },
          { id: "r3", title: "独立" },
        ]) } } },
        { text: "部分完成：独立子任务已交付" },
      ],
      subs: {
        "会失败": [{ fail: "上游出错" }],
        "独立": [{ text: "正常产出" }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    equal(subtaskEvent(events, "r1").data.status, "failed");
    equal(subtaskEvent(events, "r2").data.status, "skipped");
    equal(subtaskEvent(events, "r3").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "部分完成：独立子任务已交付", "有失败子任务时主模型仍基于工具结果收尾");
  })();

  // 4. 无依赖的 work 子任务串行执行。
  await (async () => {
    const started: string[] = [];
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "w1", title: "任务甲", role: "实现者", kind: "work" },
          { id: "w2", title: "任务乙", role: "实现者", kind: "work" },
        ]) } } },
        { text: "两个实现任务已按顺序完成" },
      ],
      subs: {
        "任务甲": [() => { started.push("任务甲"); return Promise.resolve({ text: "任务甲 的产出" } satisfies FakeRound); }],
        "任务乙": [() => { started.push("任务乙"); return Promise.resolve({ text: "任务乙 的产出" } satisfies FakeRound); }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const loop = setup(script);
    const events = await drain(runDispatch(loop, body, undefined));
    deepEqual(started, ["任务甲", "任务乙"], "无依赖的 work 子任务也必须串行执行");
    equal(subtaskEvent(events, "w2").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "两个实现任务已按顺序完成");
  })();

  // 5. 非法参数：模型给了 1 个子任务 → 校验拒绝并以工具结果返回错误，主模型继续直接完成。
  await (async () => {
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: [{ id: "only", title: "唯一", role: "调研员", objective: "唯一要求", kind: "research", dependsOn: [] }] } } },
        { text: "任务简单，我直接完成了" },
      ],
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    equal(events.some((event) => event.type === "dispatch"), false, "校验失败不出现分派卡片");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "任务简单，我直接完成了", "校验错误交回模型后由它直接完成");
  })();

  // 6. 乱序依赖：依赖者排在被依赖者之前且上游失败，级联 skip 必须传导到不动点。
  await (async () => {
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "c", title: "下游", dependsOn: ["b"] },
          { id: "b", title: "中游", dependsOn: ["a"] },
          { id: "a", title: "会失败" },
          { id: "d", title: "独立" },
        ]) } } },
        { text: "仅独立子任务完成" },
      ],
      subs: {
        "会失败": [{ fail: "上游出错" }],
        "独立": [{ text: "正常产出" }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    equal(subtaskEvent(events, "a").data.status, "failed");
    equal(subtaskEvent(events, "b").data.status, "skipped", "中游被失败上游连带跳过");
    equal(subtaskEvent(events, "c").data.status, "skipped", "级联必须传导到依赖者排在数组前面的子任务");
    equal(subtaskEvent(events, "d").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "仅独立子任务完成", "不应误抛「存在无法派发的子任务依赖」");
  })();

  // 7. 嵌套分派被拒：子回合内模型再调分派工具只收到拒绝提示，快照不出现新子任务。
  await (async () => {
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "调研" },
          { id: "w1", title: "实现", role: "实现者", kind: "work", dependsOn: ["r1"] },
        ]) } } },
        { text: "嵌套拒绝后正常收尾" },
      ],
      subs: {
        "实现": [
          { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
            { id: "nested", title: "嵌套" },
            { id: "nested2", title: "嵌套二" },
          ]) } } },
          { text: "实现完成（嵌套被拒后继续）" },
        ],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    const finalSnapshot = dispatchEvents(events).at(-1)!.data.subtasks;
    deepEqual(finalSnapshot.map((sub) => sub.id), ["r1", "w1"], "子回合内的分派调用未产生新子任务");
    equal(subtaskEvent(events, "w1").data.status, "completed", "子回合收到拒绝提示后继续完成任务");
  })();

  // 8. 校验函数单元断言：循环依赖、重复 id、数量越界、依赖缺失。
  await (async () => {
    const one = [{ id: "a", title: "单", role: "调研员", objective: "要求", kind: "research", dependsOn: [] }];
    throws(() => validateSubtaskList(one), /2～6/, "少于 2 个子任务拒绝");
    throws(() => validateSubtaskList([
      { id: "a", title: "甲", role: "调研员", objective: "要求", kind: "research", dependsOn: ["b"] },
      { id: "b", title: "乙", role: "调研员", objective: "要求", kind: "research", dependsOn: ["a"] },
    ]), /循环依赖/, "循环依赖拒绝");
    throws(() => validateSubtaskList([
      { id: "a", title: "甲", role: "调研员", objective: "要求", kind: "research", dependsOn: [] },
      { id: "a", title: "乙", role: "调研员", objective: "要求", kind: "research", dependsOn: [] },
    ]), /重复/, "重复 id 拒绝");
    throws(() => validateSubtaskList([
      { id: "a", title: "甲", role: "调研员", objective: "要求", kind: "research", dependsOn: ["missing"] },
      { id: "b", title: "乙", role: "调研员", objective: "要求", kind: "research", dependsOn: [] },
    ]), /依赖不存在/, "依赖缺失拒绝");
  })();

  // 9. 预算边界回归：前 7 轮普通工具调用后第 8 轮才分派 → 分派轮不占预算，整合轮仍在，最终答案不丢。
  await (async () => {
    const wasted: FakeRound = { tool: { name: "read_file", args: { path: "x" } } };
    const script = {
      main: [
        wasted, wasted, wasted, wasted, wasted, wasted, wasted,
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "预算内调研" },
          { id: "r2", title: "预算内调研二" },
        ]) } } },
        { text: "分派后仍能整合：预算修复生效" },
      ],
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "分派后仍能整合：预算修复生效", "分派轮不占预算，最终答案不被工具上限吞掉");
    equal(subtaskEvent(events, "r1").data.status, "completed", "子任务照常执行完成");
  })();

  // 10. 同回合二次分派被拒：首次成功后再调只收到拒绝提示，快照保持第一批，模型照常整合。
  await (async () => {
    const toolResults: string[] = [];
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "首批调研" },
          { id: "r2", title: "首批调研二" },
        ]) } } },
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "n1", title: "二批调研" },
          { id: "n2", title: "二批调研二" },
        ]) } } },
        { text: "二次分派被拒后整合完成" },
      ],
      toolResults,
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    const finalSnapshot = dispatchEvents(events).at(-1)!.data.subtasks;
    deepEqual(finalSnapshot.map((sub) => sub.id), ["r1", "r2"], "二次分派不产生新子任务、第一批不丢");
    match(toolResults.at(-1) || "", /已经分派过/, "二次调用收到拒绝提示");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "二次分派被拒后整合完成");
  })();

  // 11. 全部子任务失败：工具结果附显式提示，模型直接向用户说明而非重新分派。
  await (async () => {
    const toolResults: string[] = [];
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "f1", title: "失败甲" },
          { id: "f2", title: "失败乙" },
        ]) } } },
        { text: "两个子任务都失败了，直接说明原因" },
      ],
      subs: { "失败甲": [{ fail: "上游出错" }], "失败乙": [{ fail: "上游出错" }] },
      toolResults,
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    equal(subtaskEvent(events, "f1").data.status, "failed");
    match(toolResults.at(-1) || "", /所有子任务都未成功完成/, "全失败时工具结果带显式提示");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "两个子任务都失败了，直接说明原因");
  })();

  // 12. 长产出摘录与按需读取：超阈值产出对整合者只留开头摘录，read_subtask_output 读回完整全文；短产出原样。
  await (async () => {
    const longOutput = `${"很长的调研结论。".repeat(400)}【全文末尾标记】`;
    const toolResults: string[] = [];
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "长调研" },
          { id: "r2", title: "短调研" },
        ]) } } },
        { tool: { name: READ_SUBTASK_TOOL_NAME, args: { id: "r1" } } },
        { text: "整合完成：已读取完整产出" },
      ],
      subs: { "长调研": [{ text: longOutput }], "短调研": [{ text: "短产出" }] },
      toolResults,
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body, undefined));
    equal(subtaskEvent(events, "r1").data.status, "completed");
    equal(subtaskEvent(events, "r1").data.output, longOutput, "前端卡片与子任务记录保持全文");
    const dispatchResult = toolResults.find((text) => text.includes("subtaskResults")) || "";
    ok(dispatchResult.includes("摘录截止"), "长产出的工具结果带摘录提示");
    ok(!dispatchResult.includes("【全文末尾标记】"), "工具结果不含长产出全文");
    ok(dispatchResult.includes("短产出"), "短产出原样透出");
    const readResult = toolResults.filter((text) => text.includes("很长的调研结论")).at(-1) || "";
    ok(readResult.includes("【全文末尾标记】"), "按需读取拿到完整全文");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "整合完成：已读取完整产出");
  })();

  // 13. read_subtask_output 边界：无分派上下文、未知 id 都返回结构化错误。
  await (async () => {
    match(readSubtaskOutputExecute({ id: "x" }), /没有可读取的子任务产出/, "无分派上下文时拒绝");
  })();

  // 14. 中断续接：已完成子任务保留产出不重跑，未完成子任务只补跑剩余部分，主模型携带续接上下文整合。
  await (async () => {
    const inputs: LoopInput[] = [];
    const script = {
      main: [{ text: "续接整合完成：调研结果沿用，剩余实现已补齐" }],
      subs: { "实现": [{ text: "实现续跑产出" }] },
      inputs,
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), {
      ...body,
      message: "调研并实现",
      resumeContext: "中断前已输出部分回答：准备开始实现\n计划进度：\n1. [进行中] 实现功能",
      resumeSubtasks: [
        { id: "r1", title: "调研一", role: "调研员", objective: "调研一 的要求", kind: "research", dependsOn: [], status: "completed", output: "旧调研产出" },
        { id: "w1", title: "实现", role: "实现者", objective: "实现 的要求", kind: "work", dependsOn: ["r1"], status: "failed", error: "已中断" },
      ],
    }, undefined));
    const snapshots = dispatchEvents(events);
    const first = snapshots[0].data.subtasks;
    equal(first.find((sub) => sub.id === "r1")?.status, "completed", "已完成子任务恢复时保持完成状态");
    equal(first.find((sub) => sub.id === "r1")?.output, "旧调研产出", "已完成子任务产出保留");
    equal(first.find((sub) => sub.id === "w1")?.status, "pending", "中断未完成子任务重置为待执行");
    const w1 = subtaskEvent(events, "w1");
    equal(w1.data.status, "completed", "未完成子任务续跑完成");
    equal(w1.data.output, "实现续跑产出", "未完成子任务重新产出");
    const finalSnapshot = snapshots.at(-1)!.data.subtasks;
    equal(finalSnapshot.find((sub) => sub.id === "r1")?.output, "旧调研产出", "已完成子任务未重跑覆盖产出");
    equal(inputs.filter((input) => input.roleInstruction?.includes("当前角色")).length, 1, "只执行未完成的实现子任务");
    const mainInput = inputs.find((input) => input.roleInstruction?.includes("分派协议"));
    ok(mainInput?.resumeContext?.includes("中断前已输出部分回答"), "主模型收到前端续接上下文");
    ok(mainInput?.resumeContext?.includes("实现续跑产出"), "主模型收到续跑后的子任务新产出");
    ok(mainInput?.resumeContext?.includes("旧调研产出"), "主模型收到已完成子任务产出");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "续接整合完成：调研结果沿用，剩余实现已补齐");
  })();

  // 15. 前置规划解析与规划器调用：合法拆分被校验接受，拒绝拆分/非法 JSON/校验失败返回空数组；规划调用使用 JSON 约束。
  await (async () => {
    const valid = {
      useSubagents: true,
      subtasks: [
        { id: "c", title: "检查 C 盘", role: "调研员", objective: "统计 C 盘占用", kind: "research", dependsOn: [] },
        { id: "d", title: "检查 D 盘", role: "调研员", objective: "统计 D 盘占用", kind: "research", dependsOn: [] },
      ],
    };
    const parsed = parseDispatchPlan(JSON.stringify(valid));
    deepEqual(parsed.map((sub) => sub.id), ["c", "d"], "合法 JSON 拆分配置被接受");
    equal(parseDispatchPlan(`\`\`\`json\n${JSON.stringify(valid)}\n\`\`\``).length, 2, "带 Markdown 代码块的 JSON 也能解析");
    equal(parseDispatchPlan(`说明文字 ${JSON.stringify(valid)} 结尾说明`).length, 2, "前后带说明文字时截取 JSON 对象");
    equal(parseDispatchPlan('{"useSubagents":false,"reason":"简单任务"}').length, 0, "明确拒绝拆分返回空数组");
    const circular = { useSubagents: true, subtasks: [
      { id: "a", title: "甲", role: "调研员", objective: "要求", kind: "research", dependsOn: ["b"] },
      { id: "b", title: "乙", role: "调研员", objective: "要求", kind: "research", dependsOn: ["a"] },
    ] };
    equal(parseDispatchPlan(JSON.stringify(circular)).length, 0, "校验失败的拆分配置退回主回合");
    equal(parseDispatchPlan("not json").length, 0, "非 JSON 输出退回主回合");
    ok(DISPATCH_PLANNER_PROTOCOL.includes("拆分规划器"), "规划提示明确规划器角色");
    ok(DISPATCH_PLANNER_PROTOCOL.includes('"useSubagents"'), "规划提示要求结构化决策");

    const seen: { config?: Record<string, unknown>; messages?: unknown[] } = {};
    const factory = {
      create(config: Record<string, unknown>) {
        seen.config = config;
        return {
          async invoke() { throw new Error("规划器不应调用 invoke"); },
          async stream(messages: unknown[]) {
            seen.messages = messages;
            return (async function* () {
              yield { content: '{"useSubagents":true,"subtasks":[{"id":"a","title":"甲","role":"调研员","objective":"要求一","kind":"research","dependsOn":[]},' };
              yield { content: '{"id":"b","title":"乙","role":"调研员","objective":"要求二","kind":"research","dependsOn":[]}]}' };
            })();
          },
        };
      },
    };
    const planner = createDispatchPlanner(factory as unknown as Parameters<typeof createDispatchPlanner>[0]);
    const result = await planner({ ...body, message: "同时检查 C 盘和 D 盘", compactedSummary: "之前讨论过磁盘清理", history: [{ role: "user", content: "上次检查结果保留" }] } as never);
    equal(result.subtasks.length, 2, "规划器流式分片拼成完整 JSON 并解析出子任务");
    equal(seen.config?.responseFormat, "json_object", "规划调用启用 JSON 输出约束");
    equal(seen.config?.maxRetries, 1, "规划调用限制重试次数以便快速回退");
    equal(seen.config?.model, "mock", "规划调用沿用主模型配置");
    const systemText = String((seen.messages?.[0] as { content?: unknown })?.content || "");
    ok(systemText.includes("拆分规划器"), "规划调用使用独立系统提示");
    const humanText = String((seen.messages?.[1] as { content?: unknown })?.content || "");
    ok(humanText.includes("之前讨论过磁盘清理"), "规划上下文包含对话摘要");
    ok(humanText.includes("上次检查结果保留"), "规划上下文包含最近对话");
  })();

  // 16. 前置分派：规划识别多部分任务后先执行子任务，主回合不再持有分派工具，只带子智能体结果完成整合。
  await (async () => {
    const inputs: LoopInput[] = [];
    const script = {
      main: [{ text: "整合结论：C 盘与 D 盘占用已统计" }],
      subs: {
        "检查 C 盘": [{ text: "C 盘已用 50GB" }],
        "检查 D 盘": [{ text: "D 盘已用 20GB" }],
      },
      inputs,
    } satisfies Parameters<typeof scriptedLlm>[0];
    let plannerCalls = 0;
    const planner = async () => {
      plannerCalls += 1;
      return {
        subtasks: validateSubtaskList(subtasksArg([
          { id: "c", title: "检查 C 盘" },
          { id: "d", title: "检查 D 盘" },
        ])),
        usage: { input: 10, cached: 0, output: 5, reasoning: 0 },
      };
    };
    const events = await drain(runDispatch(setup(script), { ...body, message: "同时检查 C 盘和 D 盘占用" }, { planner }));
    equal(plannerCalls, 1, "新回合只调用一次前置规划");
    const firstSnapshot = dispatchEvents(events)[0]?.data.subtasks || [];
    deepEqual(firstSnapshot.map((sub) => sub.id), ["c", "d"], "规划出的子任务立即生成分派卡片");
    equal(subtaskEvent(events, "c").data.status, "completed", "C 盘子任务完成");
    equal(subtaskEvent(events, "d").data.status, "completed", "D 盘子任务完成");
    equal(inputs.filter((input) => input.roleInstruction?.includes("当前角色")).length, 2, "两个子智能体各执行一次");
    const mainInput = inputs.find((input) => input.roleInstruction?.includes("分派结果整合协议"));
    ok(mainInput, "主回合切换到整合协议");
    ok(!mainInput?.roleInstruction?.includes("开始任务前先判断"), "前置分派后主回合不再要求再次判断是否分派");
    ok(mainInput?.subtaskContext?.includes("C 盘已用 50GB"), "主回合收到 C 盘产出");
    ok(mainInput?.subtaskContext?.includes("D 盘已用 20GB"), "主回合收到 D 盘产出");
    equal(mainInput?.resumeContext, undefined, "前置分派不伪装成中断续接");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "整合结论：C 盘与 D 盘占用已统计", "主回合输出最终答案");
    deepEqual(done.data.usage, { input: 10, cached: 0, output: 5, reasoning: 0 }, "规划用量计入整回合总量");
  })();

  // 17. 前置分派失败回退：规划器抛错时退回普通主回合，不产生分派卡片且仍能正常回答。
  await (async () => {
    const inputs: LoopInput[] = [];
    const script = { main: [{ text: "规划失败后主回合直接回答" }], inputs } satisfies Parameters<typeof scriptedLlm>[0];
    const planner = async () => { throw new Error("planner down"); };
    const warn = console.warn;
    console.warn = () => {};
    let events: DispatchEvent[];
    try {
      events = await drain(runDispatch(setup(script), { ...body, message: "简单问题" }, { planner }));
    } finally {
      console.warn = warn;
    }
    equal(events.some((event) => event.type === "dispatch"), false, "规划失败不产生分派卡片");
    const mainInput = inputs.find((input) => input.roleInstruction?.includes("分派协议："));
    ok(mainInput, "规划失败时主回合仍注入分派协议");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "规划失败后主回合直接回答", "规划失败不影响直接回答问题");
  })();

  // 18. 规划判断无需拆分：主回合保留分派工具，仍可按需内联拆分。
  await (async () => {
    const script = {
      main: [
        { tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
          { id: "r1", title: "主回合补充分派一" },
          { id: "r2", title: "主回合补充分派二" },
        ]) } } },
        { text: "主回合内联分派后整合完成" },
      ],
      subs: {
        "主回合补充分派一": [{ text: "补充一产出" }],
        "主回合补充分派二": [{ text: "补充二产出" }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const planner = async () => ({ subtasks: [], usage: null });
    const events = await drain(runDispatch(setup(script), { ...body, message: "主回合自行决定的任务" }, { planner }));
    equal(subtaskEvent(events, "r1").data.status, "completed");
    equal(subtaskEvent(events, "r2").data.status, "completed");
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    equal(done.data.answer, "主回合内联分派后整合完成");
  })();

  // 19. 上下文占用：整回合用量累计主回合与子任务，但上下文占用只取主回合最后一次模型调用。
  await (async () => {
    const script = {
      main: [
        {
          tool: { name: DISPATCH_TOOL_NAME, args: { subtasks: subtasksArg([
            { id: "r1", title: "上下文子任务一" },
            { id: "r2", title: "上下文子任务二" },
          ]) } },
          usage: { input: 100, output: 10 },
        },
        { text: "主回合整合答案", usage: { input: 220, output: 30 } },
      ],
      subs: {
        "上下文子任务一": [{ text: "子任务一产出", usage: { input: 50, output: 5 } }],
        "上下文子任务二": [{ text: "子任务二产出", usage: { input: 20, output: 4 } }],
      },
    } satisfies Parameters<typeof scriptedLlm>[0];
    const events = await drain(runDispatch(setup(script), body));
    const done = events.find((event) => event.type === "done") as Extract<DispatchEvent, { type: "done" }>;
    deepEqual(done.data.usage, { input: 390, cached: 0, output: 49, reasoning: 0 }, "主回合与子任务用量累计为整回合总量");
    equal(done.data.contextTokens, 250, "上下文占用只保留主回合最后一次调用的输入与输出");
  })();

  console.log("ok 自动分派：直答、内联拆分并行、失败隔离、work 串行、非法参数、乱序级联、嵌套拒绝、参数校验、预算边界、二次分派拒绝、全失败提示、长产出摘录与按需读取、中断续接、前置规划与结果整合、规划失败回退、上下文占用");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
