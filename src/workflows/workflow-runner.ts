import { randomUUID } from "node:crypto";
import type { WorkflowEvent, WorkflowRequest, WorkflowRole, WorkflowTool, TestReport, WorkflowHandoff } from "./workflow-types";
import type { AgentLoop } from "../harness/plugins/agent-loop";
import { runCoordinatedWorkflow } from "./coordinated-workflow";

export const roleTools: Record<WorkflowRole["kind"], WorkflowTool[]> = {
  general: ["read_file", "list_files", "git_diff", "git_command", "write_file", "run_command"],
  document: ["read_file", "list_files", "git_diff"],
  execute: ["read_file", "list_files", "git_diff", "git_command", "write_file", "run_command"],
  test: ["read_file", "list_files", "git_diff", "run_command"],
};

// 执行前检查明确绑定和阶段关系，避免缺失配置时调用其他模型或越权工具。
export function validateWorkflow(body: WorkflowRequest): string | undefined {
  if (!body.runId?.trim() || !body.goal?.trim()) return "请填写工作流目标";
  if (!Number.isInteger(body.maxRepairRounds) || body.maxRepairRounds < 0 || body.maxRepairRounds > 5) return "修复轮次必须是 0～5 的整数";
  if (!["request", "autoEdits", "automatic", "full"].includes(body.permission)) return "请选择工具执行权限";
  if (body.mode !== undefined && !["sequence", "dynamic", "coordinated"].includes(body.mode)) return "协作方式无效";
  if ((body.mode === "dynamic" || body.mode === "coordinated") && (!Number.isInteger(body.maxTurns) || body.maxTurns! < 1 || body.maxTurns! > 30)) return "协作总轮数必须是 1～30 的整数";
  if (body.history !== undefined && (!Array.isArray(body.history) || body.history.length > 60 || body.history.some(item => typeof item.roleName !== "string" || typeof item.text !== "string"))) return "协作讨论格式无效";
  if (!body.steps?.length || !body.roles?.length || !body.models?.length) return "请配置模型、角色和流程步骤";
  if (new Set(body.roles.map((role) => role.id)).size !== body.roles.length || new Set(body.models.map((model) => model.id)).size !== body.models.length) return "角色与模型标识不能重复";
  let hasExecutor = false;
  for (const id of body.steps) {
    const role = body.roles.find((item) => item.id === id);
    if (!role) return "流程引用的角色不存在";
    if (!role.name.trim() || !role.instructions.trim() || !roleTools[role.kind]) return "请完整填写角色名称、类型与职责";
    if (role.tools.some((tool) => !roleTools[role.kind].includes(tool))) return `角色「${role.name}」包含不允许的工具`;
    const model = body.models.find((item) => item.id === role.modelId);
    if (!model?.model.trim() || !model.baseUrl.trim() || !model.apiKey.trim()) return `请为角色「${role.name}」配置模型和密钥`;
    try { if (!["http:", "https:"].includes(new URL(model.baseUrl).protocol)) return "模型地址必须使用 HTTP 或 HTTPS"; } catch { return "模型地址格式不正确"; }
    if (role.kind === "execute") hasExecutor = true;
    if (role.kind === "test" && ((!hasExecutor && body.mode !== "dynamic" && body.mode !== "coordinated") || !role.tools.includes("run_command"))) return "测试角色前需要执行角色，且测试角色需要命令权限";
  }
  return undefined;
}

// 严格解析测试角色的最终报告，不把自由文本或缺少命令的自述当作测试通过。
function readTestReport(text: string, commands: Map<string, boolean>): TestReport {
  const raw = text.trim().replace(/^```json\s*\n([\s\S]*?)\n```$/, "$1");
  let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new Error("测试报告不是有效 JSON，请检查测试角色的模型输出"); }
  const report = value as TestReport | null;
  if (!report || typeof report.passed !== "boolean" || typeof report.summary !== "string" || !Array.isArray(report.issues) || !report.issues.every((item) => typeof item === "string") || !Array.isArray(report.testCommands) || !report.testCommands.every((item) => typeof item === "string" && item.trim())) {
    throw new Error("测试报告缺少 passed、summary、issues 或 testCommands 字段");
  }
  if (report.passed && report.issues.length) return { ...report, passed: false, summary: "测试报告仍有未解决的问题" };
  if (report.passed && (!report.testCommands.length || !report.testCommands.every((command) => commands.get(command) === true) || [...commands.values()].some((passed) => !passed))) {
    return { ...report, passed: false, summary: "测试证据不足", issues: [...report.issues, "必须在本轮实际运行报告中的测试命令，所有命令退出码为 0 后才能通过"] };
  }
  return report;
}

// 按所选方式执行协作；顺序模板测试失败退回最近执行阶段，自由协作使用明确交接。
export async function* runWorkflow(loop: AgentLoop, body: WorkflowRequest, signal?: AbortSignal): AsyncGenerator<WorkflowEvent> {
  if (body.mode === "coordinated") {
    const invalid = validateWorkflow(body);
    if (invalid) { yield { type: "workflow", data: { status: "failed", repairRound: 0, error: invalid } }; return; }
    yield* runCoordinatedWorkflow(loop, body, runDynamicWorkflow, signal);
    return;
  }
  if (body.mode === "dynamic") { yield* runDynamicWorkflow(loop, body, signal); return; }
  let repairRound = 0;
  const invalid = validateWorkflow(body);
  if (invalid) { yield { type: "workflow", data: { status: "failed", repairRound, error: invalid } }; return; }
  yield { type: "workflow", data: { status: "running", repairRound } };
  const outputs = new Map<number, string>();
  let feedback = "";
  let activeAttempt = "";
  try {
    for (let index = 0; index < body.steps.length; index += 1) {
      if (signal?.aborted) throw new Error("已停止工作流");
      const role = body.roles.find((item) => item.id === body.steps[index])!;
      const model = body.models.find((item) => item.id === role.modelId)!;
      const attemptId = randomUUID();
      activeAttempt = attemptId;
      yield { type: "step-start", data: { attemptId, stepIndex: index, roleId: role.id, roleName: role.name, kind: role.kind, model: model.model, repairRound } };
      const previous = [...outputs.entries()].filter(([stepIndex]) => stepIndex <= index).map(([stepIndex, text]) => `## 阶段 ${stepIndex + 1}：${body.roles.find((item) => item.id === body.steps[stepIndex])!.name}\n${text}`).join("\n\n");
      const testInstruction = role.kind === "test" ? '\n你必须使用 run_command 实际执行测试，不得修改业务文件。最后一次回复只能是 JSON：{"passed":true或false,"summary":"结论","issues":["具体问题"],"testCommands":["本轮实际运行的完整命令"]}。未执行、被拒绝或退出码非零均不能通过。' : "";
      let finalText = "";
      let finished = false;
      const commands = new Map<string, boolean>();
      for await (const event of loop.run({
        apiKey: model.apiKey, baseUrl: model.baseUrl, model: model.model,
        message: `# 工作流目标\n${body.goal}\n\n${previous ? `# 已有产物\n${previous}\n\n` : ""}${feedback ? `# 测试反馈（第 ${repairRound} 轮修复）\n${feedback}\n\n` : ""}完成你当前阶段的职责，并把完整结果交给下一角色。`,
        roleInstruction: `当前角色：${role.name}。职责：${role.instructions}。只使用已授权的工具。${testInstruction}`,
        allowedTools: role.tools, mode: "agent", permission: body.permission, threadId: body.runId, turnId: attemptId,
        // 测试报告使用接口级 JSON 约束，避免模型说明文字使有效命令结果无法交接。
        ...(role.kind === "test" ? { responseFormat: "json_object" as const } : {}),
      }, signal)) {
        yield { type: "agent", data: { attemptId, event } };
        if (event.type === "message") finalText += event.data.delta;
        if (event.type === "tool") {
          // 工具前的说明不是最终产物；命令证据仅取本次阶段的实际执行结果。
          if (event.data.status === "pending" || event.data.status === "running" || event.data.status === "blocked") finalText = "";
          if (event.data.name === "run_command" && ["completed", "error", "blocked"].includes(event.data.status)) {
            const detail = event.data.detail as { args?: { command?: string }; result?: string } | undefined;
            const command = detail?.args?.command;
            if (command) {
              let passed = false;
              try { const result = JSON.parse(detail?.result || "null"); passed = event.data.status === "completed" && result?.exitCode === 0 && !result.error && !result.blocked && !result.timedOut; } catch { /* 缺失退出码视为未通过。 */ }
              commands.set(command, passed);
            }
          }
        }
        if (event.type === "error") throw new Error(event.data.error);
        if (event.type === "interrupted" || signal?.aborted) throw new Error("已停止工作流");
        if (event.type === "done") finished = true;
      }
      if (!finished || !finalText.trim()) throw new Error("角色未完成输出，工作流已停止");
      outputs.set(index, finalText);
      const report = role.kind === "test" ? readTestReport(finalText, commands) : undefined;
      yield { type: "step-end", data: { attemptId, status: report && !report.passed ? "failed" : "completed", report } };
      activeAttempt = "";
      if (report && !report.passed) {
        if (repairRound >= body.maxRepairRounds) throw new Error(`测试未通过，已达到 ${body.maxRepairRounds} 轮修复上限：${report.summary}`);
        repairRound += 1;
        feedback = JSON.stringify(report);
        let executor = index - 1;
        while (body.roles.find((item) => item.id === body.steps[executor])!.kind !== "execute") executor -= 1;
        // 清除后续过期产物，保留上次执行输出供修复参考。
        for (const stepIndex of outputs.keys()) if (stepIndex > executor) outputs.delete(stepIndex);
        index = executor - 1;
        yield { type: "workflow", data: { status: "running", repairRound } };
      }
    }
    yield { type: "workflow", data: { status: "completed", repairRound } };
  } catch (error) {
    const status = signal?.aborted ? "interrupted" : "failed";
    const message = status === "interrupted" ? "工作流已停止，可重新运行" : error instanceof Error ? error.message : "工作流执行失败";
    if (activeAttempt) yield { type: "step-end", data: { attemptId: activeAttempt, status, error: message } };
    yield { type: "workflow", data: { status, repairRound, error: message } };
  }
}

// 围绕任务交接：当前智能体明确决定下一位，所有工具仍受该角色的原有权限限制。
async function* runDynamicWorkflow(loop: AgentLoop, body: WorkflowRequest, signal?: AbortSignal): AsyncGenerator<WorkflowEvent> {
  let repairRound = 0;
  let activeAttempt = "";
  const invalid = validateWorkflow(body);
  if (invalid) { yield { type: "workflow", data: { status: "failed", repairRound, error: invalid } }; return; }
  const participants = body.steps.map(id => body.roles.find(role => role.id === id)!);
  const roster = participants.map(role => `${role.id}：${role.name}；职责：${role.instructions}`).join("\n");
  const history = [...(body.history || [])];
  let ownerId = body.steps[0];
  let task = body.goal;
  let lastReport: TestReport | undefined = body.testFeedback;
  yield { type: "workflow", data: { status: "running", repairRound } };
  try {
    for (let turn = 0; turn < body.maxTurns!; turn += 1) {
      if (signal?.aborted) throw new Error("协作已停止");
      const role = participants.find(item => item.id === ownerId)!;
      const model = body.models.find(item => item.id === role.modelId)!;
      const attemptId = randomUUID();
      activeAttempt = attemptId;
      yield { type: "step-start", data: { attemptId, stepIndex: turn, roleId: role.id, roleName: role.name, kind: role.kind, model: model.model, repairRound } };
      const commands = new Map<string, boolean>();
      let answer = "";
      let finished = false;
      const testInstruction = role.kind === "test" ? '你是测试角色，必须实际运行命令。report 必须是与 message、action 同级的 JSON 对象，不得写在 message 字符串中或只用文字说明。通过时的完整结构：{"message":"复测通过","action":"complete","report":{"passed":true,"summary":"实际测试结论","issues":[],"testCommands":["本轮实际运行的完整命令"]}}。失败时的完整结构：{"message":"测试未通过，需要修复","action":"handoff","targetRoleId":"参与者清单中的实际 ID","task":"具体修复要求","report":{"passed":false,"summary":"实际失败结论","issues":["具体问题"],"testCommands":["本轮实际运行的完整命令"]}}。非零或没有证据不能通过；修复后必须重新测试。' : "";
      for await (const event of loop.run({
        apiKey: model.apiKey, baseUrl: model.baseUrl, model: model.model, responseFormat: "json_object",
        message: `# 任务目标\n${body.goal}\n\n# 当前委托\n${task}\n\n# 参与智能体（只可交给这些 ID）\n${roster}\n\n# 讨论与已有产物\n${history.map(item => `## ${item.roleName}\n${item.text}`).join("\n\n")}\n\n${lastReport && !lastReport.passed ? `# 测试反馈（第 ${repairRound} 轮修复）\n${JSON.stringify(lastReport)}` : ""}`,
        roleInstruction: `当前智能体：${role.name}，ID：${role.id}。职责：${role.instructions}。只处理当前委托，使用已授权工具；按任务需要选择下一位，不要机械地遍历成员。最终只输出一个 JSON 对象，message 放本轮完整产物或说明（可用 Markdown），action 只能是 handoff、complete、wait 三个值之一。交接结构：{"message":"本轮产物","action":"handoff","targetRoleId":"参与者清单中的实际 ID","task":"下一位应完成的具体任务"}。完成结构：{"message":"已完成的产物与结论","action":"complete"}。等待结构：{"message":"需要用户补充的具体问题","action":"wait"}。handoff 必须填写实际参与者 ID 和明确委托，不能仅在文字中声称交接；complete 只在整体目标完成时使用，缺少用户信息时用 wait。${testInstruction}`,
        allowedTools: role.tools, mode: "agent", permission: body.permission, threadId: body.runId, turnId: attemptId,
      }, signal)) {
        // 路由协议不直接显示在页面，工具和进展仍实时发送。
        if (event.type === "message") answer += event.data.delta;
        else if (event.type !== "done") yield { type: "agent", data: { attemptId, event } };
        if (event.type === "tool") {
          if (["pending", "running", "blocked"].includes(event.data.status)) answer = "";
          if (event.data.name === "run_command" && ["completed", "error", "blocked"].includes(event.data.status)) {
            const detail = event.data.detail as { args?: { command?: string }; result?: string } | undefined;
            if (detail?.args?.command) {
              let passed = false;
              try { const result = JSON.parse(detail.result || "null"); passed = event.data.status === "completed" && result?.exitCode === 0 && !result.error && !result.blocked && !result.timedOut; } catch { /* 没有实际退出码时保留未通过。 */ }
              commands.set(detail.args.command, passed);
            }
          }
        }
        if (event.type === "error") throw new Error(event.data.error);
        if (event.type === "interrupted" || signal?.aborted) throw new Error("协作已停止");
        if (event.type === "done") finished = true;
      }
      if (!finished || !answer.trim()) throw new Error("智能体未完成输出，协作已停止");
      let decision: { message: string; action: string; targetRoleId?: string; task?: string; report?: TestReport };
      try { decision = JSON.parse(answer); } catch { throw new Error("智能体交接结果不是有效 JSON"); }
      if (!decision || typeof decision.message !== "string" || !decision.message.trim() || !["handoff", "complete", "wait"].includes(decision.action)) throw new Error("智能体交接缺少有效的 message 或 action");
      let handoff: WorkflowHandoff | undefined;
      if (decision.action === "handoff") {
        if (!participants.some(item => item.id === decision.targetRoleId)) throw new Error("交接目标不在当前参与智能体中");
        if (typeof decision.task !== "string" || !decision.task.trim()) throw new Error("请明确交接给下一位的任务");
        handoff = { targetRoleId: decision.targetRoleId!, task: decision.task.trim() };
      }
      if (role.kind === "test" && !decision.report) throw new Error("测试智能体缺少 report 测试报告");
      const report = role.kind === "test" ? readTestReport(JSON.stringify(decision.report), commands) : undefined;
      if (report) lastReport = report;
      yield { type: "agent", data: { attemptId, event: { type: "message", data: { delta: decision.message } } } };
      yield { type: "step-end", data: { attemptId, status: report && !report.passed ? "failed" : "completed", report, handoff } };
      activeAttempt = "";
      history.push({ roleName: role.name, text: `${decision.message}${report ? `\n测试结果：${JSON.stringify(report)}` : ""}${handoff ? `\n交接给 ${participants.find(item => item.id === handoff.targetRoleId)!.name}：${handoff.task}` : ""}` });
      if (decision.action === "wait") { yield { type: "workflow", data: { status: "waiting", repairRound, error: decision.message } }; return; }
      if (decision.action === "complete") {
        if (lastReport && !lastReport.passed) throw new Error("测试尚未通过，不能完成任务；请交接修复后重新测试");
        yield { type: "workflow", data: { status: "completed", repairRound } }; return;
      }
      if (report && !report.passed) {
        if (repairRound >= body.maxRepairRounds) throw new Error(`测试未通过，已达到 ${body.maxRepairRounds} 轮修复上限`);
        repairRound += 1;
      }
      ownerId = handoff!.targetRoleId;
      task = handoff!.task;
      yield { type: "workflow", data: { status: "running", repairRound } };
    }
    throw new Error(`已达到 ${body.maxTurns} 轮协作上限，已保留产物，可补充任务后继续`);
  } catch (error) {
    const status = signal?.aborted ? "interrupted" : "failed";
    const message = signal?.aborted ? "协作已停止，可补充任务后继续" : error instanceof Error ? error.message : "协作执行失败";
    if (activeAttempt) yield { type: "step-end", data: { attemptId: activeAttempt, status, error: message } };
    yield { type: "workflow", data: { status, repairRound, error: message } };
  }
}
