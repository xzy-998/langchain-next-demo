import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import type { ModelProfile, ModelProvider, WorkflowRole, WorkflowTemplate, WorkflowRequest, WorkflowEvent, WorkflowTool, RoleKind, WorkflowGitEntry, WorkflowReviewContext, WorkflowReviewNote } from "../../../../src/workflows/workflow-types";
import { useChatStore } from "./chat";
import { getChatCache } from "../lib/chat-cache";
import { isDevFileStorageEnabled, readDevModelConfig, writeDevModelConfig, type DevWorkflowConfig } from "../lib/dev-storage";
import { normalizeProviderBaseUrl } from "../lib/llm-catalog";
import { isTransientConnectionError, readSse } from "../lib/sse";
import { applyWorkflowEvent, createWorkflowState, interruptWorkflow, workflowConfigSnapshot, workflowDiscussion, sanitizeStoredApiKey, isValidModelApiKey, MAX_MODEL_API_KEY_LENGTH } from "../lib/workflow-state";
import { addWorkflowReviewNote, setWorkflowReviewNoteStatus } from "../lib/workflow-review";
import type { Thread } from "../lib/chat-types";
import type { BranchWorkspaceTarget } from "../../../../src/workspaces/workspace-types";

export const roleToolOptions: Record<RoleKind, WorkflowTool[]> = {
  general: ["read_file", "list_files", "git_diff", "git_command", "write_file", "run_command"],
  document: ["read_file", "list_files", "git_diff"],
  execute: ["read_file", "list_files", "git_diff", "git_command", "write_file", "run_command"],
  test: ["read_file", "list_files", "git_diff", "run_command"],
};
export const roleKindLabels: Record<RoleKind, string> = { general: "通用协作", document: "文档", execute: "执行", test: "测试" };
export const toolLabels: Record<WorkflowTool, string> = { read_file: "读取文件", list_files: "列出文件", git_diff: "查看变更", git_command: "Git 命令", write_file: "写入文件", run_command: "运行命令" };
export const workflowStatusLabels = { running: "运行中", waiting: "等待补充", completed: "已完成", failed: "未通过", interrupted: "已中断" };
export type WorkflowPageDraft = { followup: string; ownerId: string; review: WorkflowReviewContext | null; reviewText: string };

// 为配置与产物生成独立标识，避免名称相同时互相覆盖。
export function createWorkflowId(): string { return crypto.randomUUID(); }

// 初始角色只提供职责模板，模型必须由用户明确绑定。
function initialRoles(): WorkflowRole[] {
  return [
    { id: "role-document", name: "A 文档", kind: "document", modelId: "", instructions: "分析目标并生成可交接的 Markdown 实施文档，包括需求、文件范围、步骤和验收命令。", tools: [...roleToolOptions.document] },
    { id: "role-execute", name: "B 执行", kind: "execute", modelId: "", instructions: "根据前序文档实际修改工作区文件；收到测试反馈时定位问题并修复，说明实际改动。", tools: [...roleToolOptions.execute] },
    { id: "role-test", name: "C 测试", kind: "test", modelId: "", instructions: "读取实现并运行真实测试命令，检查验收要求，失败时给出可操作的具体修复反馈。", tools: [...roleToolOptions.test] },
  ];
}

// 旧版扁平 models + apiKeys 一次性迁移为按「地址+密钥」分组的供应商；模型 id 原样保留，角色绑定不失效。
function migrateLegacyProviders(saved: { providers?: ModelProvider[]; models?: ModelProfile[]; apiKeys?: Record<string, string> }): ModelProvider[] {
  if (Array.isArray(saved.providers)) return saved.providers.map((provider) => ({ ...provider, apiKey: sanitizeStoredApiKey(provider.apiKey) }));
  const legacy: ModelProfile[] = Array.isArray(saved.models) ? saved.models : [];
  if (!legacy.length) return [];
  const keys: Record<string, string> = saved.apiKeys || {};
  const groups = new Map<string, ModelProvider>();
  for (const model of legacy) {
    const key = sanitizeStoredApiKey(keys[model.id] || "");
    const groupKey = `${model.baseUrl}::${key}`;
    let provider = groups.get(groupKey);
    if (!provider) {
      let host = "";
      try { host = new URL(model.baseUrl).hostname; } catch { /* 非法地址按原样分组 */ }
      provider = { id: createWorkflowId(), name: host || "现有配置", remark: "由旧版模型列表迁移", website: "", apiKey: key, baseUrl: model.baseUrl, presetId: "", models: [], subModelId: "", subEffort: "" };
      groups.set(groupKey, provider);
    }
    provider.models.push(model);
  }
  return [...groups.values()];
}

export const useWorkflowStore = defineStore("workflow", () => {
  const chat = useChatStore();
  const apiBaseUrl = import.meta.env.DEV ? "" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
  const saved = getChatCache().readValue<ReturnType<typeof workflowConfigSnapshot> & { providers?: ModelProvider[]; apiKeys?: Record<string, string> }>("chat-workflows-v1", { models: [], roles: initialRoles(), templates: [{ id: "flow-development", name: "文档 → 执行 → 测试", steps: ["role-document", "role-execute", "role-test"], maxRepairRounds: 2 }] });
  const roles = ref<WorkflowRole[]>(saved.roles);
  const templates = ref<WorkflowTemplate[]>(saved.templates);
  // 供应商制多配置：每个供应商一套 Key/地址/模型列表；扁平 models/apiKeys 变为跨供应商的只读视图。
  const providers = ref<ModelProvider[]>(migrateLegacyProviders(saved));
  const models = computed<ModelProfile[]>(() => providers.value.flatMap((provider) => provider.models));
  const apiKeys = computed<Record<string, string>>(() => Object.fromEntries(providers.value.flatMap((provider) => provider.models.map((model) => [model.id, provider.apiKey]))));

  // 按当前聊天的地址、密钥与模型名找到正在使用的模型配置行，优先匹配完整凭据。
  function currentChatModel(): ModelProfile | undefined {
    const modelName = chat.model.trim();
    if (!modelName) return undefined;
    const base = normalizeProviderBaseUrl(chat.baseUrl);
    const key = chat.apiKey.trim();
    const exact = providers.value.find((item) => normalizeProviderBaseUrl(item.baseUrl) === base && item.apiKey.trim() === key);
    const provider = exact || providers.value.find((item) => normalizeProviderBaseUrl(item.baseUrl) === base && item.models.some((model) => model.model.trim() === modelName));
    return provider?.models.find((model) => model.model.trim() === modelName);
  }

  // 把当前激活模型保存的上下文窗口同步给聊天页，启动和供应商编辑保存后都立即生效。
  function syncActiveContextWindow() {
    const active = currentChatModel();
    if (active?.contextWindow) chat.setContextWindow(active.contextWindow);
  }
  const runningId = ref("");
  const selectedRunId = ref(chat.thread.workflow ? chat.thread.id : chat.threads.find((thread) => thread.workflow)?.id || "");
  const error = ref("");
  const controllers = new Map<string, AbortController>();
  const approvingIds = ref<string[]>([]);
  // 页面离开后仍按任务保留未发送草稿，收件箱返回时先恢复再追加检查结果。
  const pageDrafts = ref(new Map<string, WorkflowPageDraft>());

  // 运行记录来自同一会话数据源，删除会话后同步消失。
  const runs = computed(() => chat.threads.filter((thread) => thread.workflow));
  // 选中运行只保存引用，不复制流式消息与大体积产物。
  const selectedRun = computed(() => runs.value.find((thread) => thread.id === selectedRunId.value));

  // 汇总可持久化的完整配置，模型密钥仅在内存与本地加密文件中流转。
  function currentWorkflowConfig() {
    return {
      providers: providers.value.map((provider) => ({ ...provider, models: provider.models.map((model) => ({ ...model })) })),
      roles: roles.value.map(({ id, name, kind, modelId, instructions, tools }) => ({ id, name, kind, modelId, instructions, tools: [...tools] })),
      templates: templates.value.map((template) => ({ ...template, steps: [...template.steps] })),
    };
  }

  // 开发环境模型配置写入项目内独立加密文件；保存失败时退回原会话缓存，避免配置丢失。
  let devConfigLoading = isDevFileStorageEnabled();
  let devConfigReady = false;
  let devWriteChain: Promise<void> = Promise.resolve();

  function persistWorkflowConfig(payload = currentWorkflowConfig()) {
    if (!devConfigReady) {
      getChatCache().writeValue("chat-workflows-v1", payload);
      return;
    }
    devWriteChain = devWriteChain.then(async () => {
      try {
        await writeDevModelConfig(payload);
      } catch (error) {
        console.warn("本地加密模型配置保存失败，已回退会话缓存：", error instanceof Error ? error.message : error);
        getChatCache().writeValue("chat-workflows-v1", payload);
      }
    }).catch(() => {});
  }

  // 应用加密文件中的配置，兼容旧版扁平的 models/apiKeys 结构。
  function applyStoredWorkflowConfig(config: DevWorkflowConfig) {
    if (Array.isArray(config.providers)) providers.value = migrateLegacyProviders({ providers: config.providers });
    else if (Array.isArray(config.models)) providers.value = migrateLegacyProviders({ models: config.models, apiKeys: config.apiKeys });
    if (Array.isArray(config.roles)) roles.value = config.roles;
    if (Array.isArray(config.templates)) templates.value = config.templates;
  }

  // 启动时读取项目内加密配置；首次使用时把现有会话缓存中的模型配置迁移进加密文件。
  async function hydrateDevWorkflowConfig() {
    if (!isDevFileStorageEnabled()) {
      devConfigLoading = false;
      return;
    }
    const result = await readDevModelConfig();
    if (result.enabled && result.config) {
      applyStoredWorkflowConfig(result.config);
      devConfigReady = true;
      syncActiveContextWindow();
    } else if (result.enabled) {
      try {
        await writeDevModelConfig(currentWorkflowConfig());
        devConfigReady = true;
      } catch (error) {
        console.warn("本地加密模型配置初始化失败，已回退会话缓存：", error instanceof Error ? error.message : error);
      }
    }
    devConfigLoading = false;
  }

  // 供应商配置与角色、流程变化后保存最新值；开发环境走独立加密文件，其他环境写入会话缓存。
  watch([providers, roles, templates], () => {
    if (devConfigLoading) return;
    persistWorkflowConfig();
  }, { deep: true });

  void hydrateDevWorkflowConfig();

  // 删除或导入会话使活动运行消失时，立即取消对应请求及后端命令。
  watch(() => chat.threads.map((thread) => thread.id), (ids) => {
    for (const [id, controller] of controllers) if (!ids.includes(id)) controller.abort();
  }, { flush: "sync" });

  // 页面卸载时主动关闭请求，并保留部分产物；重开页面不会重放工作区命令。
  window.addEventListener("pagehide", () => {
    for (const [id, controller] of controllers) {
      controller.abort();
      const thread = chat.threads.find((item) => item.id === id);
      if (thread) { interruptWorkflow(thread, "页面已关闭，运行已中断"); persistRun(thread); }
    }
  });

  // 保存当前会话的增量变更，不在每个流式片段重写全部历史。
  function persistRun(thread: Thread) {
    thread.updatedAt = Date.now();
    getChatCache().saveThreads(chat.threads, thread.id);
  }

  // 手动 Git 记录固定到发起时的任务，同步状态与真实退出码，切换会话不会串写。
  function recordGitEntry(threadId: string, entry: WorkflowGitEntry) {
    const thread = chat.threads.find(item => item.id === threadId);
    if (!thread?.workflow) return;
    const entries = thread.workflow.gitCommands || [];
    thread.workflow.gitCommands = [...entries.filter(item => item.id !== entry.id), { ...entry }];
    persistRun(thread);
  }

  // 保存意见时锁定明确任务标识，复用已有会话缓存增量落盘。
  function addReviewNote(threadId: string, context: WorkflowReviewContext, text: string) {
    const thread = chat.threads.find(item => item.id === threadId);
    if (!thread?.workflow) return "当前任务不存在";
    const message = addWorkflowReviewNote(thread.workflow, context, text, createWorkflowId(), Date.now());
    if (!message) persistRun(thread);
    return message;
  }

  // 只修改用户指定意见的解决状态，不联动任务完成或模型运行状态。
  function setReviewNoteStatus(threadId: string, noteId: string, status: WorkflowReviewNote["status"]) {
    const thread = chat.threads.find(item => item.id === threadId);
    if (!thread?.workflow) return "当前任务不存在";
    const message = setWorkflowReviewNoteStatus(thread.workflow, noteId, status);
    if (!message) persistRun(thread);
    return message;
  }

  // 供应商整组保存：名称与地址必填，根地址自动补 /v1，Key、模型列表、子代理设置随供应商一起保存。
  function upsertProvider(provider: ModelProvider): string {
    if (!provider.name.trim()) return "请填写供应商名称";
    if (!provider.baseUrl.trim()) return "请填写 API 请求地址";
    const baseUrl = normalizeProviderBaseUrl(provider.baseUrl);
    try { if (!["http:", "https:"].includes(new URL(baseUrl).protocol)) return "接口地址必须使用 HTTP 或 HTTPS"; } catch { return "接口地址格式不正确"; }
    if (!isValidModelApiKey(provider.apiKey)) return `API Key 长度不能超过 ${MAX_MODEL_API_KEY_LENGTH} 个字符`;
    const previous = providers.value.find((item) => item.id === provider.id);
    const value: ModelProvider = { ...provider, name: provider.name.trim(), baseUrl, apiKey: provider.apiKey.trim(), website: provider.website.trim(), remark: provider.remark.trim(), models: provider.models.map((model) => ({ ...model, baseUrl: normalizeProviderBaseUrl(model.baseUrl || baseUrl) })) };
    providers.value = providers.value.some((item) => item.id === value.id)
      ? providers.value.map((item) => (item.id === value.id ? value : item))
      : [...providers.value, value];
    // 编辑中的供应商正在聊天里使用时，同步聊天地址与当前模型的上下文窗口，避免补全或修改后当前连接对不上。
    if (previous && normalizeProviderBaseUrl(previous.baseUrl) === normalizeProviderBaseUrl(chat.baseUrl) && previous.apiKey.trim() === chat.apiKey.trim()) {
      chat.baseUrl = value.baseUrl;
    }
    syncActiveContextWindow();
    return "";
  }

  // 删除供应商前先检查角色绑定，避免角色静默失去模型；删除正在使用的供应商时同步清空聊天连接。
  function deleteProvider(id: string): string {
    const provider = providers.value.find((item) => item.id === id);
    if (!provider) return "";
    const ids = new Set(provider.models.map((model) => model.id));
    const bound = roles.value.find((role) => role.modelId && ids.has(role.modelId));
    if (bound) return `请先解除角色「${bound.name}」对该供应商模型的绑定`;
    const active = normalizeProviderBaseUrl(provider.baseUrl) === normalizeProviderBaseUrl(chat.baseUrl) && provider.apiKey.trim() === chat.apiKey.trim();
    providers.value = providers.value.filter((item) => item.id !== id);
    if (active) {
      chat.provider = "custom";
      chat.baseUrl = "";
      chat.apiKey = "";
      chat.model = "";
      chat.setContextWindow(128000);
    }
    return "";
  }

  // 将供应商整组用于聊天：地址、密钥一起切换，模型取该供应商下所选或首个有效模型。
  function useProvider(id: string, modelId?: string): string {
    const provider = providers.value.find((item) => item.id === id);
    if (!provider) return "供应商不存在";
    if (!provider.apiKey.trim() || !provider.baseUrl.trim()) return "请先补全该供应商的 Key 和请求地址";
    if (!isValidModelApiKey(provider.apiKey)) return "该供应商的 API Key 长度异常，请重新填写";
    const model = provider.models.find((item) => item.id === modelId) || provider.models.find((item) => item.model.trim());
    if (!model) return "请先在该供应商下添加模型";
    chat.provider = "custom";
    chat.baseUrl = provider.baseUrl;
    chat.apiKey = provider.apiKey;
    chat.model = model.model;
    chat.setContextWindow(model.contextWindow || 128000);
    const efforts = ["minimal", "low", "medium", "high", "xhigh"] as const;
    const rowEffort = efforts.find((item) => item === model.effort);
    if (rowEffort) chat.setEffort(rowEffort);
    return "";
  }

  // 输入框选模型：整组应用所属供应商的地址与密钥，再切到该模型。
  function useModelInChat(id: string) {
    const provider = providers.value.find((item) => item.models.some((model) => model.id === id));
    if (!provider) return "模型不存在";
    return useProvider(provider.id, id);
  }

  // 当前正在使用的供应商：地址按补全规则比较、密钥与聊天设置一致。
  const activeProviderId = computed(() => {
    const provider = providers.value.find((item) => normalizeProviderBaseUrl(item.baseUrl) === normalizeProviderBaseUrl(chat.baseUrl) && item.apiKey.trim() && item.apiKey === chat.apiKey);
    return provider?.id || "";
  });

  // 保存角色的职责、模型绑定和显式工具权限。
  function saveRole(role: WorkflowRole) {
    if (!role.name.trim() || !role.instructions.trim()) return "请填写角色名称和职责";
    if (!models.value.some((model) => model.id === role.modelId)) return "请给角色选择模型";
    if (role.tools.some((tool) => !roleToolOptions[role.kind].includes(tool))) return "该类型不允许所选工具";
    if (role.kind === "test" && !role.tools.includes("run_command")) return "测试角色需要运行命令权限";
    roles.value = [...roles.value.filter((item) => item.id !== role.id), { ...role, name: role.name.trim(), instructions: role.instructions.trim(), tools: [...role.tools] }];
    return "";
  }

  // 保留已保存流程的完整引用关系，解绑步骤后才能删除角色。
  function deleteRole(id: string) {
    if (templates.value.some((template) => template.steps.includes(id))) return "请先从流程步骤中移除该角色";
    roles.value = roles.value.filter((role) => role.id !== id);
    return "";
  }

  // 校验阶段顺序，使自动修复始终有明确的执行角色可回退。
  function saveTemplate(template: WorkflowTemplate) {
    if (!template.name.trim() || !template.steps.length) return "请填写流程名称并添加步骤";
    if (!Number.isInteger(template.maxRepairRounds) || template.maxRepairRounds < 0 || template.maxRepairRounds > 5) return "修复轮次必须是 0～5 的整数";
    let hasExecutor = false;
    for (const id of template.steps) {
      const role = roles.value.find((item) => item.id === id);
      if (!role) return "流程引用的角色不存在";
      if (role.kind === "execute") hasExecutor = true;
      if (role.kind === "test" && !hasExecutor) return "测试角色前必须有执行角色";
    }
    templates.value = [...templates.value.filter((item) => item.id !== template.id), { ...template, name: template.name.trim(), steps: [...template.steps] }];
    return "";
  }

  // 删除模板只影响后续新运行，历史记录仍保留自己的配置快照。
  function deleteTemplate(id: string) { templates.value = templates.value.filter((template) => template.id !== id); }

  // 用所选模型的独立凭据启动工作流，所有事件只应用到创建的会话。
  async function start(templateOrId: string | WorkflowTemplate, goal: string, permission: WorkflowRequest["permission"], workspace?: BranchWorkspaceTarget) {
    error.value = "";
    if (runningId.value) { error.value = "请先停止当前运行，避免同时修改同一工作区"; return; }
    const template = typeof templateOrId === "string" ? templates.value.find((item) => item.id === templateOrId) : templateOrId;
    if (!template || !goal.trim()) { error.value = "请选择流程并填写目标"; return; }
    const selectedRoles = roles.value.filter((role) => template.steps.includes(role.id));
    if (template.steps.some((id) => !selectedRoles.some((role) => role.id === id))) { error.value = "流程存在已删除的角色"; return; }
    const selectedModels = models.value.filter((model) => selectedRoles.some((role) => role.modelId === model.id));
    for (const role of selectedRoles) {
      const key = apiKeys.value[role.modelId]?.trim() || "";
      if (!selectedModels.some((model) => model.id === role.modelId) || !key) { error.value = `请为「${role.name}」绑定模型并填写密钥`; return; }
      if (!isValidModelApiKey(key)) { error.value = `角色「${role.name}」的模型 API Key 长度异常，请重新填写`; return; }
    }
    const config = workflowConfigSnapshot(selectedModels, selectedRoles, [template]);
    chat.newThread();
    const thread = chat.thread;
    thread.title = template.mode === "dynamic" || template.mode === "coordinated" ? goal.trim().slice(0, 40) : `${template.name} · ${goal.trim().slice(0, 32)}`;
    thread.goal = goal.trim();
    thread.workflow = createWorkflowState(template, config.roles, config.models);
    if (workspace) thread.workflow.workspace = { ...workspace };
    thread.items.push({ id: createWorkflowId(), role: "user", kind: "message", text: goal.trim(), createdAt: Date.now() });
    const request: WorkflowRequest = { runId: thread.id, goal: goal.trim(), steps: [...template.steps], maxRepairRounds: template.maxRepairRounds, mode: template.mode, maxTurns: template.maxTurns, roles: config.roles, models: config.models.map((model) => ({ ...model, apiKey: apiKeys.value[model.id] })), permission, ...(workspace ? { workspace } : {}) };
    await executeRun(thread, request);
  }

  // 用户明确指定接手人后继续同一任务，不重放旧步骤或把凭据放入讨论记录。
  async function continueRun(id: string, message: string, ownerId: string, permission: WorkflowRequest["permission"]) {
    error.value = "";
    if (runningId.value) { error.value = "请先停止当前运行，再追加任务"; return; }
    const thread = chat.threads.find(item => item.id === id);
    const run = thread?.workflow;
    if (!thread || !run || (run.mode !== "dynamic" && run.mode !== "coordinated") || !message.trim() || !run.steps.includes(ownerId)) { error.value = "请填写追加任务并选择接手的智能体"; return; }
    const connectedModels: WorkflowRequest["models"] = [];
    for (const model of run.models) {
      const current = models.value.find(item => item.id === model.id);
      if (!current || current.baseUrl !== model.baseUrl || current.model !== model.model) { error.value = `模型「${model.name}」的连接已变更，请新建任务`; return; }
      const key = apiKeys.value[model.id]?.trim() || "";
      if (!key) { error.value = `请补充模型「${model.name}」的密钥`; return; }
      if (!isValidModelApiKey(key)) { error.value = `模型「${model.name}」的 API Key 长度异常，请重新填写`; return; }
      connectedModels.push({ ...model, apiKey: apiKeys.value[model.id] });
    }
    const request: WorkflowRequest = { runId: id, goal: `${thread.goal}\n\n# 用户追加任务\n${message.trim()}`, mode: run.mode, maxTurns: run.maxTurns, maxRepairRounds: run.maxRepairRounds, steps: [ownerId, ...run.steps.filter(roleId => roleId !== ownerId)], roles: run.roles, models: connectedModels, history: workflowDiscussion(thread), permission, ...(run.workspace ? { workspace: run.workspace } : {}), ...(run.mode === "coordinated" ? { tasks: run.tasks, taskContinuation: run.status === "completed" ? "extend" : "resume" } : {}) };
    thread.items.push({ id: createWorkflowId(), role: "user", kind: "message", text: message.trim(), createdAt: Date.now() });
    run.status = "running";
    run.repairRound = 0;
    run.error = undefined;
    await executeRun(thread, request);
  }

  // 新任务和追加任务共用请求、审批、取消及增量落盘生命周期。
  async function executeRun(thread: Thread, request: WorkflowRequest) {
    const controller = new AbortController();
    controllers.set(thread.id, controller);
    runningId.value = thread.id;
    selectedRunId.value = thread.id;
    persistRun(thread);
    try {
      const response = await fetch(`${apiBaseUrl}/api/workflows/run`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal: controller.signal });
      if (!response.ok) throw new Error(`工作流请求失败（${response.status}）`);
      await readSse(response, (type, data) => {
        if (!["workspace", "tasks", "workflow", "step-start", "step-end", "agent"].includes(type)) return;
        applyWorkflowEvent(thread, { type, data } as WorkflowEvent);
        if (chat.threads.some((item) => item.id === thread.id)) persistRun(thread);
      });
      if (thread.workflow?.status === "running") interruptWorkflow(thread, "连接结束，角色尚未完成；可补充任务后继续");
    } catch (failure) {
      const message = failure instanceof TypeError || isTransientConnectionError(failure) ? "连接已断开，已保留阶段产物；请检查服务后重新运行" : failure instanceof Error ? failure.message : "工作流连接失败";
      interruptWorkflow(thread, controller.signal.aborted ? "已停止工作流" : message);
    } finally {
      controllers.delete(thread.id);
      runningId.value = "";
      if (chat.threads.some((item) => item.id === thread.id)) persistRun(thread);
    }
  }

  // 停止当前角色及等待审批，不自动开始下一角色或下一轮修复。
  function stop(id: string) { controllers.get(id)?.abort(); }

  // 审批复用聊天 store 的统一接口（同一 POST 通道、白名单与提示逻辑一致），按钮锁定期间避免重复发送。
  async function approve(id: string, allow: boolean) {
    if (approvingIds.value.includes(id)) return;
    approvingIds.value.push(id);
    try {
      await chat.approveTool(id, allow);
    } catch (failure) { error.value = failure instanceof Error ? failure.message : "审批失败"; }
    finally { approvingIds.value = approvingIds.value.filter((item) => item !== id); }
  }

  // 启动时按当前激活模型修正历史偏好里的上下文窗口，避免沿用旧值。
  syncActiveContextWindow();

  return { models, providers, roles, templates, apiKeys, runs, selectedRun, selectedRunId, runningId, error, approvingIds, pageDrafts, activeProviderId, upsertProvider, deleteProvider, useProvider, useModelInChat, saveRole, deleteRole, saveTemplate, deleteTemplate, start, continueRun, stop, approve, recordGitEntry, addReviewNote, setReviewNoteStatus };
});
