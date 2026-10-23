import { randomUUID } from "node:crypto";
import { throwIfAborted } from "../harness/abort";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import type { WorkflowRequest, WorkflowEvent, WorkflowTask, WorkflowStatus, TestReport } from "./workflow-types";

type DynamicRunner = (loop: AgentLoop, body: WorkflowRequest, signal?: AbortSignal) => AsyncGenerator<WorkflowEvent>;
type CoordinatorReply = { message: string; action: "plan" | "complete" | "wait"; tasks?: unknown };

// 读取明确任务字段并验证依赖图，不猜测角色、默认负责人或缺失的任务关系。
function readTasks(value: unknown, body: WorkflowRequest, restoring = false, previous: WorkflowTask[] = []): WorkflowTask[] {
  if (!Array.isArray(value) || !value.length || value.length > (restoring ? 64 : 16)) throw new Error("协调任务必须是非空数组，每轮最多新增 16 项、历史最多 64 项");
  const tasks = value.map(item => {
    if (!item || typeof item !== "object") throw new Error("子任务格式无效");
    const task = item as Record<string, unknown>;
    if (typeof task.id !== "string" || !/^[\w-]{1,64}$/.test(task.id) || typeof task.title !== "string" || !task.title.trim() || typeof task.description !== "string" || !task.description.trim()) throw new Error("子任务需要独立英文标识、标题和明确要求");
    if (typeof task.assigneeId !== "string" || !body.steps.includes(task.assigneeId)) throw new Error("子任务负责人必须是参与智能体");
    if (!Array.isArray(task.dependsOn) || task.dependsOn.some(id => typeof id !== "string")) throw new Error("子任务必须明确提供依赖数组");
    const status = restoring ? task.status : "pending";
    if (!["pending", "running", "waiting", "completed", "failed", "interrupted"].includes(String(status))) throw new Error("子任务状态无效");
    if (task.result !== undefined && typeof task.result !== "string") throw new Error("子任务产物格式无效");
    const report = task.lastReport as TestReport | undefined;
    if (report && (typeof report.passed !== "boolean" || typeof report.summary !== "string" || !Array.isArray(report.issues) || report.issues.some(issue => typeof issue !== "string") || !Array.isArray(report.testCommands) || report.testCommands.some(command => typeof command !== "string"))) throw new Error("历史测试反馈格式无效");
    if (status === "completed" && report && !report.passed) throw new Error("已完成子任务仍有失败测试，必须先复测");
    return { id: task.id, title: task.title.trim(), description: task.description.trim(), assigneeId: task.assigneeId, dependsOn: [...task.dependsOn] as string[], status, ...(restoring && typeof task.result === "string" ? { result: task.result } : {}), ...(restoring && report ? { lastReport: { ...report, issues: [...report.issues], testCommands: [...report.testCommands] } } : {}) } as WorkflowTask;
  });
  const all = [...previous, ...tasks];
  const ids = new Set(all.map(task => task.id));
  if (ids.size !== all.length) throw new Error("子任务标识不能重复");
  if (all.some(task => task.dependsOn.some(id => !ids.has(id) || id === task.id))) throw new Error("子任务依赖不存在或引用自身");
  const resolved = new Set<string>();
  while (resolved.size < all.length) {
    const ready = all.find(task => !resolved.has(task.id) && task.dependsOn.every(id => resolved.has(id)));
    if (!ready) throw new Error("子任务存在循环依赖，未执行任何子任务");
    resolved.add(ready.id);
  }
  return tasks;
}

// 发出的任务快照与内部可变状态分开，流式事件和历史验收结果不会被后续轮次改写。
function taskEvent(tasks: WorkflowTask[]): WorkflowEvent {
  return { type: "tasks", data: { tasks: tasks.map(task => ({ ...task, dependsOn: [...task.dependsOn], ...(task.lastReport ? { lastReport: { ...task.lastReport, issues: [...task.lastReport.issues], testCommands: [...task.lastReport.testCommands] } } : {}) })) } };
}

// 协调者只在规划时读取授权文件、汇总时不调用工具，避免未分派任务先发生文件改动。
async function* coordinatorTurn(loop: AgentLoop, body: WorkflowRequest, tasks: WorkflowTask[], phase: "plan" | "summary", index: number, repairRound: number, signal?: AbortSignal): AsyncGenerator<WorkflowEvent, CoordinatorReply> {
  throwIfAborted(signal);
  const role = body.roles.find(item => item.id === body.steps[0])!;
  const model = body.models.find(item => item.id === role.modelId)!;
  const attemptId = randomUUID();
  yield { type: "step-start", data: { attemptId, stepIndex: index, roleId: role.id, roleName: role.name, kind: role.kind, model: model.model, repairRound, phase } };
  let answer = "";
  let finished = false;
  const protocol = phase === "plan"
    ? '协调规划协议：根据目标拆分可验收子任务，并按职责明确选择参与者 ID。最终只输出一个 JSON 对象：{"message":"计划说明","action":"plan","tasks":[{"id":"implement","title":"实现","description":"具体实施要求和验收方式","assigneeId":"参与者实际 ID","dependsOn":[]}]}。每项必须包含以上全部字段，ID 使用英文、数字、短横线或下划线；dependsOn 是其他任务 ID，不按数组或成员顺序机械派发。可以让多个任务交给同一角色。存在独立测试角色时安排真实测试任务并依赖实现任务。不要重复历史已完成任务的 ID；允许依赖历史已完成项。缺少用户资料时输出 {"message":"需要补充的问题","action":"wait"}。'
    : '协调汇总协议：所有子任务均已完成，只依据实际产物与测试反馈总结，不重新执行任务、不把失败测试说成成功。最终只输出 {"message":"完整交付总结、实际验证及未验证项","action":"complete"}。需要补充时使用 action:"wait"。';
  try {
    for await (const event of loop.run({ apiKey: model.apiKey, baseUrl: model.baseUrl, model: model.model, responseFormat: "json_object", mode: "agent", permission: body.permission, threadId: body.runId, turnId: attemptId,
      allowedTools: phase === "plan" ? role.tools.filter(tool => ["read_file", "list_files", "git_diff"].includes(tool)) : [],
      roleInstruction: `${protocol}\n协调负责人：${role.name}。职责：${role.instructions}`,
      message: `# 总体目标\n${body.goal}\n\n# 参与者\n${body.steps.map(id => { const participant = body.roles.find(item => item.id === id)!; return `${id}：${participant.name}，职责：${participant.instructions}`; }).join("\n")}\n\n# 历史子任务与产物\n${JSON.stringify(tasks)}\n\n# 用户补充及讨论\n${(body.history || []).map(item => `${item.roleName}：${item.text}`).join("\n\n")}`,
    }, signal)) {
      if (event.type === "message") answer += event.data.delta;
      else if (event.type !== "done") yield { type: "agent", data: { attemptId, event } };
      if (event.type === "tool" && ["pending", "running", "blocked"].includes(event.data.status)) answer = "";
      if (event.type === "error") throw new Error(event.data.error);
      if (event.type === "interrupted") throw new Error("协调运行已停止");
      if (event.type === "done") finished = true;
    }
    throwIfAborted(signal);
    if (!finished) throw new Error("协调者尚未完成输出");
    let reply: CoordinatorReply;
    try { reply = JSON.parse(answer); } catch { throw new Error("协调者返回的 JSON 格式无效，已保留已有产物"); }
    if (!reply || typeof reply.message !== "string" || !reply.message.trim() || ![phase === "plan" ? "plan" : "complete", "wait"].includes(reply.action)) throw new Error("协调者缺少完整说明或明确规划/完成动作");
    yield { type: "agent", data: { attemptId, event: { type: "message", data: { delta: reply.message } } } };
    yield { type: "step-end", data: { attemptId, status: "completed" } };
    return reply;
  } catch (error) {
    yield { type: "step-end", data: { attemptId, status: signal?.aborted ? "interrupted" : "failed", error: error instanceof Error ? error.message : "协调者执行失败" } };
    throw error;
  }
}

// 协调规划按依赖派发任务，角色内部继续使用自由交接与严格测试证据，共用总轮数和修复预算。
export async function* runCoordinatedWorkflow(loop: AgentLoop, body: WorkflowRequest, execute: DynamicRunner, signal?: AbortSignal): AsyncGenerator<WorkflowEvent> {
  let turns = 0;
  let repairRound = 0;
  let tasks: WorkflowTask[] = [];
  try {
    throwIfAborted(signal);
    tasks = body.tasks?.length ? readTasks(body.tasks, body, true) : [];
    yield { type: "workflow", data: { status: "running", repairRound } };
    // 存在未完成任务时直接恢复，全部完成后追加要求才规划新一轮任务。
    if (!tasks.length || (tasks.every(task => task.status === "completed") && body.taskContinuation !== "resume")) {
      const reply = yield* coordinatorTurn(loop, body, tasks, "plan", turns++, repairRound, signal);
      if (reply.action === "wait") { yield { type: "workflow", data: { status: "waiting", repairRound } }; return; }
      const created = readTasks(reply.tasks, body, false, tasks);
      tasks = readTasks([...tasks, ...created], body, true);
    }
    yield taskEvent(tasks);
    while (tasks.some(task => task.status !== "completed")) {
      throwIfAborted(signal);
      if (turns >= body.maxTurns!) throw new Error(`已达到 ${body.maxTurns} 轮协作上限，保留子任务后可继续`);
      const task = tasks.find(item => item.status !== "completed" && item.dependsOn.every(id => tasks.find(value => value.id === id)?.status === "completed"));
      if (!task) throw new Error("存在无法派发的子任务依赖");
      task.status = "running";
      yield taskEvent(tasks);
      const history = [...(body.history || []), ...tasks.filter(item => item.status === "completed").map(item => ({ roleName: body.roles.find(role => role.id === item.assigneeId)!.name, text: `子任务「${item.title}」：${item.result || ""}` }))].slice(-60);
      const subrequest: WorkflowRequest = { ...body, mode: "dynamic", maxTurns: body.maxTurns! - turns, maxRepairRounds: body.maxRepairRounds - repairRound, steps: [task.assigneeId, ...body.steps.filter(id => id !== task.assigneeId)], history, testFeedback: task.lastReport && !task.lastReport.passed ? task.lastReport : undefined, goal: `# 当前子任务（只需完成此项）\n${task.title}\n${task.description}\n\n# 总体背景（由协调者最终汇总）\n${body.goal}\n\n完成当前子任务即可返回 complete；不要重做已完成的其他子任务，缺少资料用 wait。` };
      let status: WorkflowStatus = "running";
      let failure = "";
      const repairBase = repairRound;
      const messages = new Map<string, string>();
      for await (const event of execute(loop, subrequest, signal)) {
        if (event.type === "workflow") { status = event.data.status; failure = event.data.error || ""; repairRound = repairBase + event.data.repairRound; if (status === "running") yield { type: "workflow", data: { status, repairRound } }; continue; }
        if (event.type === "step-start") { turns += 1; yield { ...event, data: { ...event.data, stepIndex: turns - 1, repairRound: repairBase + event.data.repairRound, taskId: task.id, phase: "work" } }; continue; }
        if (event.type === "agent" && event.data.event.type === "message") messages.set(event.data.attemptId, (messages.get(event.data.attemptId) || "") + event.data.event.data.delta);
        if (event.type === "step-end") {
          if (messages.has(event.data.attemptId)) task.result = messages.get(event.data.attemptId);
          if (event.data.report) task.lastReport = event.data.report;
        }
        yield event;
      }
      task.status = status === "completed" ? "completed" : status === "waiting" ? "waiting" : signal?.aborted ? "interrupted" : "failed";
      yield taskEvent(tasks);
      if (status !== "completed") { yield { type: "workflow", data: { status: task.status === "waiting" ? "waiting" : task.status === "interrupted" ? "interrupted" : "failed", repairRound, ...(failure ? { error: failure } : {}) } }; return; }
    }
    if (turns >= body.maxTurns!) throw new Error(`子任务已完成，但达到 ${body.maxTurns} 轮协作上限，尚未执行最终汇总`);
    const reply = yield* coordinatorTurn(loop, body, tasks, "summary", turns, repairRound, signal);
    yield { type: "workflow", data: { status: reply.action === "wait" ? "waiting" : "completed", repairRound } };
  } catch (error) {
    for (const task of tasks) if (task.status === "running") task.status = signal?.aborted ? "interrupted" : "failed";
    if (tasks.length) yield taskEvent(tasks);
    yield { type: "workflow", data: { status: signal?.aborted ? "interrupted" : "failed", repairRound, error: error instanceof Error ? error.message : "协调运行失败" } };
  }
}
