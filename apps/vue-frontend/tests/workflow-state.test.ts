import assert from "node:assert/strict";
import { applyWorkflowEvent, createWorkflowState, interruptWorkflow, workflowConfigSnapshot, workflowDiscussion, sanitizeStoredApiKey, isValidModelApiKey, MAX_MODEL_API_KEY_LENGTH } from "../src/lib/workflow-state.ts";
import type { Thread } from "../src/lib/chat-types.ts";
import type { WorkflowTask } from "../../../src/workflows/workflow-types.ts";

const models = [{ id: "model", name: "模型", baseUrl: "https://example.test/v1", model: "configured-model", apiKey: "should-not-be-saved" }];
const roles = [{ id: "writer", name: "A 文档", kind: "document" as const, modelId: "model", instructions: "生成文档", tools: [] }];
const template = { id: "flow", name: "开发流程", steps: ["writer"], maxRepairRounds: 2 };
const thread = { id: "thread", title: "流程", items: [], queued: [], workflow: createWorkflowState(template, roles, models) } as unknown as Thread;
assert.equal(JSON.stringify(thread).includes("should-not-be-saved"), false);
assert.equal(JSON.stringify(workflowConfigSnapshot(models, roles, [template])).includes("apiKey"), false);
// 本地连接保存每个模型的独立密钥，运行记录仍使用上方不含凭据的快照。
const apiKeys = { model: "saved-model-key", second: "another-model-key" };
const savedConfig = workflowConfigSnapshot(models, roles, [template], apiKeys);
assert.deepEqual(savedConfig.apiKeys, { model: "saved-model-key", second: "another-model-key" });
apiKeys.model = "updated-model-key";
assert.equal(savedConfig.apiKeys?.model, "saved-model-key");
const restoredConfig = JSON.parse(JSON.stringify(savedConfig));
assert.equal(restoredConfig.apiKeys.model, "saved-model-key");
assert.equal(JSON.stringify(thread).includes("saved-model-key"), false);
roles[0].name = "以后修改的名字";
assert.equal(thread.workflow?.roles[0].name, "A 文档");

applyWorkflowEvent(thread, { type: "step-start", data: { attemptId: "attempt", stepIndex: 0, roleId: "writer", roleName: "A 文档", kind: "document", model: "configured-model", repairRound: 0 } });
applyWorkflowEvent(thread, { type: "agent", data: { attemptId: "attempt", event: { type: "message", data: { delta: "# 需求文档" } } } });
applyWorkflowEvent(thread, { type: "agent", data: { attemptId: "attempt", event: { type: "message", data: { delta: "\n内容" } } } });
assert.equal(thread.items.length, 1);
assert.equal(thread.items[0].text, "# 需求文档\n内容");
assert.equal(thread.items[0].agentName, "A 文档");
assert.equal(thread.items[0].workflowAttemptId, "attempt");

applyWorkflowEvent(thread, { type: "agent", data: { attemptId: "attempt", event: { type: "tool", data: { id: "approval", name: "run_command", status: "pending", detail: { args: { command: "node test.js" } } } } } });
applyWorkflowEvent(thread, { type: "agent", data: { attemptId: "attempt", event: { type: "tool", data: { id: "approval", name: "run_command", status: "completed", detail: { args: { command: "node test.js" }, result: '{"exitCode":0}' } } } } });
assert.equal(thread.items.filter((item) => item.kind === "tool").length, 1);
assert.equal(thread.items[1].text, "completed");
applyWorkflowEvent(thread, { type: "workflow", data: { status: "running", repairRound: 1 } });
assert.equal(thread.workflow?.repairRound, 1);
interruptWorkflow(thread, "页面已关闭");
assert.equal(thread.workflow?.status, "interrupted");
assert.equal(thread.workflow?.attempts[0].status, "interrupted");
assert.equal(thread.items[0].streamId, undefined);
assert.equal(thread.items[0].interrupted, true);
applyWorkflowEvent(thread, { type: "workflow", data: { status: "completed", repairRound: 1 } });
interruptWorkflow(thread, "不应改变完成状态");
assert.equal(thread.workflow?.status, "completed");
// 动态协作需要恢复模式、轮数和明确交接，追加任务只包含讨论与产物，不带模型凭据。
const dynamicTemplate = { ...template, mode: "dynamic" as const, maxTurns: 8 };
assert.equal(workflowConfigSnapshot(models, roles, [dynamicTemplate]).templates[0].mode, "dynamic");
assert.equal(createWorkflowState(dynamicTemplate, roles, models).maxTurns, 8);
applyWorkflowEvent(thread, { type: "step-end", data: { attemptId: "attempt", status: "completed", handoff: { targetRoleId: "writer", task: "补充说明" } } });
assert.deepEqual(thread.workflow?.attempts[0].handoff, { targetRoleId: "writer", task: "补充说明" });
const discussion = workflowDiscussion(thread);
assert.equal(discussion.some(item => item.text.includes("需求文档")), true);
assert.equal(discussion.some(item => item.text.includes("补充说明")), true);
assert.equal(JSON.stringify(discussion).includes("saved-model-key"), false);
applyWorkflowEvent(thread, { type: "workflow", data: { status: "waiting", repairRound: 0 } });
interruptWorkflow(thread, "已关闭");
assert.equal(thread.workflow?.status, "waiting");
// 分支目录与子任务属于本任务快照，事件对象后续变化不能改写已保存记录。
const branchWorkspace = { repositoryPath: "D:/sample", branch: "feature/a", cwd: "C:/local-cache/worktrees/a" };
applyWorkflowEvent(thread, { type: "workspace", data: branchWorkspace });
const childTasks: WorkflowTask[] = [{ id: "implement", title: "实现", description: "完成实现", assigneeId: "writer", dependsOn: [], status: "running" }];
applyWorkflowEvent(thread, { type: "tasks", data: { tasks: childTasks } });
assert.equal(thread.workflow?.tasks?.[0].status, "running");
childTasks[0].status = "completed";
assert.equal(thread.workflow?.tasks?.[0].status, "running");
applyWorkflowEvent(thread, { type: "workflow", data: { status: "running", repairRound: 0 } });
interruptWorkflow(thread, "退出时中断");
assert.equal(thread.workflow?.tasks?.[0].status, "interrupted");
const resumed = JSON.parse(JSON.stringify(thread));
assert.deepEqual(resumed.workflow.workspace, branchWorkspace);
assert.equal(resumed.workflow.tasks[0].status, "interrupted");
// 手动 Git 在已完成任务中也可能运行，关闭应用后必须恢复为未知结果，不能一直显示执行中。
thread.workflow!.status = "completed";
thread.workflow!.gitCommands = [{ id: "git-operation", command: "status --short", status: "running", output: "", createdAt: Date.now() }];
assert.equal(interruptWorkflow(thread, "连接中断"), true);
assert.equal(thread.workflow!.gitCommands[0].status, "interrupted");
assert.equal(thread.workflow!.gitCommands[0].exitCode, undefined);
// 模型密钥清理与长度校验：合法值原样保留，超长或残留密文前缀的损坏值清空，保存前拦截超长输入。
assert.equal(sanitizeStoredApiKey("saved-model-key"), "saved-model-key");
assert.equal(sanitizeStoredApiKey(` ${"k".repeat(MAX_MODEL_API_KEY_LENGTH)} `), ` ${"k".repeat(MAX_MODEL_API_KEY_LENGTH)} `);
assert.equal(sanitizeStoredApiKey("k".repeat(MAX_MODEL_API_KEY_LENGTH + 1)), "");
assert.equal(sanitizeStoredApiKey("enc:v1:iv:tag:data"), "");
assert.equal(sanitizeStoredApiKey(123), "");
assert.equal(isValidModelApiKey("saved-model-key"), true);
assert.equal(isValidModelApiKey("k".repeat(MAX_MODEL_API_KEY_LENGTH)), true);
assert.equal(isValidModelApiKey("k".repeat(MAX_MODEL_API_KEY_LENGTH + 1)), false);
assert.equal(isValidModelApiKey(undefined), false);
console.log("ok 本地模型密钥恢复、运行快照排除密钥、流式产物、审批更新与重启中断");
