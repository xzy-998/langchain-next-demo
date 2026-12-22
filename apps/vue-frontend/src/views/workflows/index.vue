<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { WorkflowRole, WorkflowTemplate, WorkflowAttempt, WorkflowMode, WorkflowReviewContext } from "../../../../../src/workflows/workflow-types";
import type { BranchWorkspaceTarget } from "../../../../../src/workspaces/workspace-types";
import { useChatStore } from "../../stores/chat";
import { useAutomationsStore } from "../../stores/automations";
import { createWorkflowId, roleKindLabels, roleToolOptions, toolLabels, useWorkflowStore, workflowStatusLabels } from "../../stores/workflow";
import { downloadBlob, safeFileName } from "../../lib/workbench-helpers";
import { renderMarkdown, renderPlainText } from "../../lib/markdown";
import type { ChatItem, Thread } from "../../lib/chat-types";
import { getChatCache } from "../../lib/chat-cache";
import WorkspacePicker from "./components/workspace-picker.vue";
import WorkspaceTools from "./components/workspace-tools.vue";

// 反馈页只在用户查看或选中评论位置后加载，活动页不预先创建意见表单。
const ReviewFeedback = defineAsyncComponent(() => import("./components/review-feedback.vue"));

const workflow = useWorkflowStore();
const chat = useChatStore();
const router = useRouter();
const route = useRoute();
if (typeof route.query.run === "string" && workflow.runs.some((run) => run.id === route.query.run)) workflow.selectedRunId = route.query.run;
const tab = ref("run");
const goal = ref("");
const templateId = ref(workflow.templates[0]?.id || "");
const collaborationMode = ref<WorkflowMode>("coordinated");
const creatingTask = ref(!workflow.runs.length);
const detailTab = ref<"activity" | "changes" | "compare" | "feedback" | "git">("activity");
const taskSearch = ref("");
const taskFilter = ref("all");
const workspaceTarget = ref<BranchWorkspaceTarget | undefined>(getChatCache().readValue<BranchWorkspaceTarget | null>("chat-workspace-target-v1", null) || undefined);
const modeLabels: Record<WorkflowMode, string> = { coordinated: "协调调度", dynamic: "自由交接", sequence: "顺序模板" };
const childStatusLabels = { pending: "待派发", running: "进行中", waiting: "待补充", completed: "已完成", failed: "未通过", interrupted: "已中断" };
const phaseLabels = { plan: "规划分派", work: "执行子任务", summary: "汇总交付" };
// 自动化结果使用独立的执行状态含义，不把检查成功当作协作任务已完成。
const automationStatusLabels = { running: "运行中", succeeded: "成功", failed: "失败", interrupted: "已中断" };
const participantIds = ref(workflow.roles.map(role => role.id));
const ownerId = ref(workflow.roles[0]?.id || "");
// 角色增减后同步参与智能体与负责人，新角色默认加入，负责人失效时回退到首个已选角色。
watch(() => workflow.roles.map(role => role.id), (ids, previousIds) => {
  const added = ids.filter(id => !previousIds.includes(id));
  const retained = participantIds.value.filter(id => ids.includes(id));
  participantIds.value = [...retained, ...added.filter(id => !retained.includes(id))];
  if (!ownerId.value || !ids.includes(ownerId.value)) ownerId.value = participantIds.value[0] || "";
});
const maxTurns = ref(12);
const repairLimit = ref(2);
const initialPageDraft = workflow.pageDrafts.get(workflow.selectedRunId);
const followup = ref(initialPageDraft?.followup || "");
const followupOwnerId = ref(initialPageDraft?.ownerId || "");
const reviewContext = ref<WorkflowReviewContext | null>(initialPageDraft?.review || null);
const reviewText = ref(initialPageDraft?.reviewText || "");
const pageDrafts = ref(workflow.pageDrafts);
const pageRunId = ref(workflow.selectedRunId);
const automationMessage = ref("");
const automationTargetId = ref("");
const permission = ref<"request" | "automatic">(chat.permission === "request" ? "request" : "automatic");
const roleForm = ref<WorkflowRole>({ id: createWorkflowId(), name: "", kind: "general", modelId: "", instructions: "", tools: [] });
const roleEditing = ref(false);
const flowForm = ref<WorkflowTemplate>({ id: createWorkflowId(), name: "", steps: [], maxRepairRounds: 2 });
const flowEditing = ref(false);
const nextRoleId = ref("");

// 工作区选择和配置一样本地恢复，不把项目路径绑定到全局聊天执行目录。
watch(workspaceTarget, value => { getChatCache().writeValue("chat-workspace-target-v1", value || null); }, { deep: true });

// 任务切换同步保存并恢复各自草稿，避免审阅反馈或追加要求出现在另一个任务中。
watch(() => workflow.selectedRunId, (id, previous) => {
  if (previous) savePageDraft(previous);
  const draft = pageDrafts.value.get(id);
  followup.value = draft?.followup || ""; followupOwnerId.value = draft?.ownerId || "";
  reviewContext.value = draft?.review || null; reviewText.value = draft?.reviewText || "";
  pageRunId.value = id;
}, { flush: "sync" });

// 草稿只保存在本次应用内存，不把未保存意见伪装成已经持久化的数据。
function savePageDraft(id: string) { if (id) pageDrafts.value.set(id, { followup: followup.value, ownerId: followupOwnerId.value, review: reviewContext.value, reviewText: reviewText.value }); }

// 离开协作页面前保留原任务草稿，自动化通知返回时可完整恢复。
onBeforeUnmount(() => savePageDraft(pageRunId.value));

// 用户从收件箱明确打开的通知只进入所关联任务草稿，页面切换后不接收旧异步结果。
watch(() => route.query.automationNotice, async (noticeId, _previous, onCleanup) => {
  if (typeof noticeId !== "string" || typeof route.query.run !== "string") return;
  const targetId = route.query.run;
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  const automations = useAutomationsStore();
  await automations.refresh();
  if (cancelled || workflow.selectedRunId !== targetId) return;
  const notice = automations.notices.find(item => item.id === noticeId && item.threadId === targetId);
  if (!notice) { ElMessage.warning(automations.error || "该自动化通知已不在保留记录中"); return; }
  const run = automations.runs.find(item => item.id === notice.runId);
  const message = [`自动化通知：${notice.jobName}`, notice.summary, `通知时间：${new Date(notice.createdAt).toLocaleString()}`, ...(run ? [`执行状态：${automationStatusLabels[run.status]}${run.exitCode === undefined ? "" : `；实际退出码 ${run.exitCode}`}`, run.output] : ["对应执行记录已不在当前保留历史中。"])].filter(Boolean).join("\n\n");
  automationMessage.value = message; automationTargetId.value = targetId;
  const mode = workflow.selectedRun?.workflow?.mode;
  if (mode === "dynamic" || mode === "coordinated") {
    if (!followup.value.includes(message)) followup.value = [followup.value, message].filter(Boolean).join("\n\n");
    detailTab.value = "activity";
    ElMessage.success("自动化结果已填入追加任务，选择负责人后可继续");
  }
}, { immediate: true });

// 任务筛选只读取标题和明确状态，保留原会话顺序及历史配置快照。
const visibleRuns = computed(() => workflow.runs.filter(run => (taskFilter.value === "all" || (taskFilter.value === "attention" ? ["failed", "interrupted"].includes(run.workflow!.status) : run.workflow!.status === taskFilter.value)) && run.title.toLowerCase().includes(taskSearch.value.trim().toLowerCase())));
// 子任务进度来自实际完成状态，不根据模型文字猜测百分比。
const taskProgress = computed(() => { const tasks = workflow.selectedRun?.workflow?.tasks || []; return `${tasks.filter(task => task.status === "completed").length}/${tasks.length}`; });
// 页签数量只统计尚待用户复核的意见，不根据模型文字或任务结果推断解决状态。
const openReviewCount = computed(() => workflow.selectedRun?.workflow?.reviewNotes?.filter(note => note.status === "open").length || 0);

// 从最近轮次查找实际执行者，使用当前编译目标支持的方法；其他状态显示首次负责人。
function ownerLabel(run: Thread) {
  const state = run.workflow;
  if (!state) return "";
  if (state.status === "running") { const active = [...state.attempts].reverse().find(attempt => attempt.status === "running"); if (active) return active.roleName; }
  return state.roles.find(role => role.id === state.steps[0])?.name || "";
}

// 选择记录后直接查看活动，保持本次新建表单输入以便用户返回继续填写。
function selectRun(id: string) { workflow.selectedRunId = id; creatingTask.value = false; detailTab.value = "activity"; }

// 流程预览使用保存后的明确角色引用，不为缺失绑定猜测模型。
const selectedTemplate = computed(() => workflow.templates.find((template) => template.id === templateId.value));
// 按阶段整理消息引用；关闭思考过程插件时隐藏推理条目，流式更新时不复制文档与命令输出。
const itemsByAttempt = computed(() => {
  const result = new Map<string, ChatItem[]>();
  for (const item of workflow.selectedRun?.items || []) {
    if (!item.workflowAttemptId) continue;
    if (item.kind === "reasoning" && !chat.pluginEnabled("reasoning")) continue;
    const items = result.get(item.workflowAttemptId) || [];
    items.push(item);
    result.set(item.workflowAttemptId, items);
  }
  return result;
});

// 同一任务按实际消息顺序展示用户补充与智能体轮次，避免把追加任务拆成新会话。
const taskTimeline = computed(() => {
  const run = workflow.selectedRun;
  const entries: Array<{ id: string; comment?: string; attempt?: WorkflowAttempt }> = [];
  const seen = new Set<string>();
  let initialGoal = true;
  for (const item of run?.items || []) {
    if (item.role === "user" && item.kind === "message") {
      if (initialGoal) initialGoal = false;
      else entries.push({ id: item.id, comment: item.text });
    }
    if (!item.workflowAttemptId || seen.has(item.workflowAttemptId)) continue;
    const attempt = run?.workflow?.attempts.find(value => value.attemptId === item.workflowAttemptId);
    if (attempt) { entries.push({ id: attempt.attemptId, attempt }); seen.add(attempt.attemptId); }
  }
  for (const attempt of run?.workflow?.attempts || []) if (!seen.has(attempt.attemptId)) entries.push({ id: attempt.attemptId, attempt });
  return entries;
});

// 显示配置校验结果，不清空未保存的表单。
function showResult(message: string, success: string) {
  if (message) ElMessage.error(message);
  else ElMessage.success(success);
  return !message;
}

// 新智能体从通用职责和空工具权限开始，由用户明确配置。
function resetRole() {
  roleForm.value = { id: createWorkflowId(), name: "", kind: "general", modelId: "", instructions: "", tools: [] };
  roleEditing.value = false;
}

// 编辑时复制数组，取消编辑不会改变已保存的角色。
function editRole(role: WorkflowRole) { roleForm.value = { ...role, tools: [...role.tools] }; roleEditing.value = true; }

// 角色类型变化时重设工具范围，防止测试或文档角色继承写入工具。
function changeKind() { roleForm.value.tools = [...roleToolOptions[roleForm.value.kind]]; }

// 保存经过绑定及工具权限校验的角色。
function saveRole() { if (showResult(workflow.saveRole(roleForm.value), "角色已保存")) resetRole(); }

// 模板引用仍阻止删除；成功后清除任务中的失效选择，避免隐藏角色阻塞启动。
function removeRole(id: string) {
  if (!showResult(workflow.deleteRole(id), "角色已删除")) return;
  participantIds.value = participantIds.value.filter(roleId => roleId !== id);
  if (ownerId.value === id) ownerId.value = "";
}

// 新建流程只初始化必要的名称、顺序和有限修复次数。
function resetFlow() { flowForm.value = { id: createWorkflowId(), name: "", steps: [], maxRepairRounds: 2 }; flowEditing.value = false; }

// 编辑流程使用独立步骤数组，保存前不影响已有模板。
function editFlow(template: WorkflowTemplate) { flowForm.value = { ...template, steps: [...template.steps] }; flowEditing.value = true; }

// 添加用户明确选中的角色，允许同一角色出现在多个步骤。
function addStep() { if (workflow.roles.some((role) => role.id === nextRoleId.value)) flowForm.value.steps.push(nextRoleId.value); }

// 调整相邻步骤顺序，不依赖拖拽或额外组件。
function moveStep(index: number, direction: number) {
  const target = index + direction;
  if (target < 0 || target >= flowForm.value.steps.length) return;
  [flowForm.value.steps[index], flowForm.value.steps[target]] = [flowForm.value.steps[target], flowForm.value.steps[index]];
}

// 移除指定位置的步骤，其他同角色步骤保持原顺序。
function removeStep(index: number) { flowForm.value.steps.splice(index, 1); }

// 保存模板后将其选为下次启动的流程。
function saveFlow() {
  if (showResult(workflow.saveTemplate(flowForm.value), "流程已保存")) { templateId.value = flowForm.value.id; resetFlow(); }
}

// 删除模板时只调整当前选择，不影响历史运行。
function removeFlow(id: string) {
  workflow.deleteTemplate(id);
  if (templateId.value === id) templateId.value = workflow.templates[0]?.id || "";
  if (flowForm.value.id === id) resetFlow();
}

// 自由协作只确定首次负责人和参与者，后续由智能体明确交接；顺序模板继续沿用原入口。
function start() {
  if (workspaceTarget.value && (!workspaceTarget.value.repositoryPath.trim() || !workspaceTarget.value.branch.trim())) { ElMessage.error("请填写仓库目录并明确选择目标分支"); return; }
  if (collaborationMode.value === "sequence") { void workflow.start(templateId.value, goal.value, permission.value, workspaceTarget.value); }
  else {
  if (!participantIds.value.includes(ownerId.value)) { ElMessage.error("请选择参与智能体中的一位作为首次负责人"); return; }
  void workflow.start({ id: createWorkflowId(), name: modeLabels[collaborationMode.value], mode: collaborationMode.value, steps: [ownerId.value, ...participantIds.value.filter(id => id !== ownerId.value)], maxTurns: maxTurns.value, maxRepairRounds: repairLimit.value }, goal.value, permission.value, workspaceTarget.value);
  }
  if (workflow.runningId) { creatingTask.value = false; detailTab.value = "activity"; }
}

// 追加委托先保留输入，成功进入当前任务后再清空，配置错误时不丢失用户内容。
function continueTask() {
  const run = workflow.selectedRun;
  if (!run) return;
  void workflow.continueRun(run.id, followup.value, followupOwnerId.value, permission.value);
  if (workflow.runningId === run.id) followup.value = "";
}

// 先设置明确评论目标再打开异步反馈页，已有不同位置的未保存意见必须先保存或取消。
function beginReview(runId: string, context: WorkflowReviewContext) {
  if (workflow.selectedRunId !== runId || !workflow.selectedRun?.workflow?.workspace) return;
  const same = JSON.stringify(reviewContext.value) === JSON.stringify(context);
  if (reviewContext.value && reviewText.value.trim() && !same) { detailTab.value = "feedback"; ElMessage.warning("请先保存或取消当前未完成的审阅意见"); return; }
  reviewContext.value = context;
  if (!same) reviewText.value = "";
  detailTab.value = "feedback";
}

// 保存完成或用户明确取消后才清空此任务的评论草稿。
function clearReviewDraft() { reviewContext.value = null; reviewText.value = ""; }

// 将未解决意见加入原任务草稿，保留已有文字并避免重复填入同一份反馈。
function prepareReviewFeedback(runId: string, message: string) {
  const run = workflow.selectedRun;
  if (!run || run.id !== runId || !message || workflow.runningId || (run.workflow?.mode !== "dynamic" && run.workflow?.mode !== "coordinated")) return;
  if (!followup.value.includes(message)) followup.value = [followup.value.trim(), message].filter(Boolean).join("\n\n");
  detailTab.value = "activity";
  ElMessage.success("审阅意见已填入追加任务，请选择负责人后继续");
}

// 在普通会话中查看相同产物，避免维护另一份消息历史。
function openChat() {
  if (!workflow.selectedRun) return;
  chat.selectThread(workflow.selectedRun.id);
  void router.push("/chat");
}

// 将文档阶段的完整输出导出为 Markdown，文件名仅使用业务名称。
function exportDocument(attempt: WorkflowAttempt) {
  const text = (itemsByAttempt.value.get(attempt.attemptId) || []).filter((item) => item.kind === "message").map((item) => item.text).join("\n\n");
  downloadBlob(`${safeFileName(attempt.roleName)}-文档.md`, text, "text/markdown;charset=utf-8");
}

// 渲染工作流正文：Markdown 插件关闭时按纯文本保留换行输出。
function renderWorkflowMarkdown(text: string) {
  return chat.pluginEnabled("markdown") ? renderMarkdown(text) : renderPlainText(text);
}

// 展示工具入参与结果，审批前能看到实际将执行的内容。
function toolDetail(item: ChatItem) { return JSON.stringify(item.detail || {}, null, 2); }

// 将工具状态显示为中文，并显式标出命令退出码，执行结束不等于测试通过。
function toolStatusLabel(item: ChatItem) {
  if ((item.title === "run_command" || item.title === "git_command") && typeof item.detail?.result === "string") {
    try {
      const result = JSON.parse(item.detail.result);
      if (typeof result.exitCode === "number") return `已执行，退出码 ${result.exitCode}`;
    } catch { /* 文本结果继续使用工具状态。 */ }
  }
  return ({ pending: "等待确认", running: "执行中", completed: "已完成", error: "执行失败", blocked: "已跳过", interrupted: "已中断" } as Record<string, string>)[item.text] || item.text;
}
</script>

<template>
  <section class="desk-page workflow-page">
    <!-- 协作入口与配置状态 -->
    <header class="page-heading">
      <h1 class="page-title">AI 协作</h1>
      <p class="page-intro">协调者负责拆分、分派和汇总。任务、产物和分支变更集中在同一处。</p>
      <div class="actions"><button type="button" class="rail-new" aria-label="新建协作任务" @click="creatingTask = !creatingTask; tab = 'run'">{{ creatingTask ? '收起新建' : '新建任务' }}</button><button v-if="workflow.runningId" type="button" class="chip" @click="workflow.stop(workflow.runningId)">停止当前运行</button></div>
    </header>
    <el-alert v-if="workflow.error" :title="workflow.error" type="error" :closable="false" show-icon class="workflow-alert" />
    <el-tabs v-model="tab">
      <el-tab-pane label="任务" name="run">
        <!-- 本次运行目标及权限 -->
        <form v-if="creatingTask" class="workflow-panel" @submit.prevent="start">
          <h2>新建任务</h2>
          <div class="form-row">
            <label>协作方式<el-select v-model="collaborationMode" aria-label="协作方式"><el-option value="coordinated" label="协调调度" /><el-option value="dynamic" label="自由交接" /><el-option value="sequence" label="按顺序模板" /></el-select></label>
            <label v-if="collaborationMode !== 'sequence'">{{ collaborationMode === 'coordinated' ? '协调负责人' : '首次负责人' }}<el-select v-model="ownerId" aria-label="首次负责人" placeholder="明确选择一位"><el-option v-for="role in workflow.roles.filter(value => participantIds.includes(value.id))" :key="role.id" :value="role.id" :label="role.name" /></el-select></label>
            <label v-else>顺序模板<el-select v-model="templateId" aria-label="启动流程"><el-option v-for="template in workflow.templates" :key="template.id" :value="template.id" :label="template.name" /></el-select></label>
          </div>
          <fieldset v-if="collaborationMode !== 'sequence'" class="participants"><legend>参与智能体</legend><el-checkbox-group v-model="participantIds"><el-checkbox v-for="role in workflow.roles" :key="role.id" :value="role.id">{{ role.name }}</el-checkbox></el-checkbox-group><p class="hint">{{ collaborationMode === 'coordinated' ? '协调者按职责拆分子任务、安排依赖，完成后统一汇总。' : '按需要交给下一位，无需预先编排每一步。' }}</p></fieldset>
          <p v-else-if="selectedTemplate" class="step-preview">{{ selectedTemplate.steps.map(id => workflow.roles.find(role => role.id === id)?.name || '角色已删除').join(' → ') }} · 最多修复 {{ selectedTemplate.maxRepairRounds }} 轮</p>
          <label>任务目标<el-input v-model="goal" aria-label="协作目标" type="textarea" :rows="3" placeholder="描述目标、已有资料和你希望得到的结果" /></label>
          <WorkspacePicker v-model="workspaceTarget" />
          <details class="execution-settings"><summary>执行设置 · {{ permission === 'request' ? '写入与命令逐次确认' : '自动执行已授权工具' }}</summary><div class="form-row"><label>工具执行权限<el-select v-model="permission" aria-label="工作流工具权限"><el-option value="request" label="写入与命令逐次确认" /><el-option value="automatic" label="自动执行已授权工具" /></el-select></label><template v-if="collaborationMode !== 'sequence'"><label>最多协作轮数<el-input-number v-model="maxTurns" aria-label="最多协作轮数" :min="1" :max="30" :precision="0" /></label><label>最多修复轮次<el-input-number v-model="repairLimit" aria-label="自由协作修复轮次" :min="0" :max="5" :precision="0" /></label></template></div><p class="hint">工作目录：{{ workspaceTarget?.cwd || (workspaceTarget ? '运行前准备所选分支工作区' : chat.workspace.cwd) }}</p></details>
          <div class="actions"><button type="submit" class="rail-new" :disabled="Boolean(workflow.runningId)">{{ workflow.runningId ? '协作运行中' : '开始协作' }}</button><button v-if="workflow.runningId" type="button" class="chip" @click="workflow.stop(workflow.runningId)">停止当前运行</button></div>
        </form>

        <!-- 同一份本地会话中的工作流运行记录 -->
        <div class="run-layout">
          <aside class="workflow-panel run-history"><h2>任务</h2><el-input v-model="taskSearch" aria-label="查找协作任务" placeholder="搜索任务" clearable /><el-select v-model="taskFilter" aria-label="任务状态筛选" class="task-filter"><el-option value="all" label="全部状态" /><el-option value="running" label="运行中" /><el-option value="waiting" label="等待补充" /><el-option value="completed" label="已完成" /><el-option value="attention" label="需要处理" /></el-select><p v-if="!visibleRuns.length" class="hint">{{ workflow.runs.length ? '没有匹配的任务' : '任务、交接和产物自动保存在本地。' }}</p><button v-for="run in visibleRuns" :key="run.id" type="button" class="run-button" :class="{ selected: run.id === workflow.selectedRunId }" @click="selectRun(run.id)"><strong>{{ run.title }}</strong><span>{{ workflowStatusLabels[run.workflow!.status] }} · {{ modeLabels[run.workflow!.mode || 'sequence'] }}</span><small v-if="ownerLabel(run)">{{ ownerLabel(run) }}</small><small v-if="run.workflow!.workspace">{{ run.workflow!.workspace.branch }}</small></button></aside>
          <section v-if="workflow.selectedRun?.workflow" class="workflow-panel run-detail" aria-live="polite">
            <div class="panel-heading"><div><h2>{{ workflow.selectedRun.title }}</h2><p class="hint">{{ modeLabels[workflow.selectedRun.workflow.mode || 'sequence'] }} · {{ workflowStatusLabels[workflow.selectedRun.workflow.status] }} · 修复 {{ workflow.selectedRun.workflow.repairRound }}/{{ workflow.selectedRun.workflow.maxRepairRounds }}</p></div><button type="button" class="chip" @click="openChat">在会话中查看</button></div>
            <details class="task-goal"><summary>任务目标</summary><p class="run-goal">{{ workflow.selectedRun.goal }}</p></details>
            <!-- 子任务显示实际负责人、依赖和完成产物 -->
            <section v-if="workflow.selectedRun.workflow.tasks?.length" class="child-tasks"><h3>子任务 <small>{{ taskProgress }}</small></h3><details v-for="task in workflow.selectedRun.workflow.tasks" :key="task.id" class="child-task" :data-status="task.status"><summary><span>{{ childStatusLabels[task.status] }}</span><strong>{{ task.title }}</strong><small>{{ workflow.selectedRun.workflow.roles.find(role => role.id === task.assigneeId)?.name }}</small></summary><p>{{ task.description }}</p><p v-if="task.dependsOn.length" class="hint">依赖：{{ task.dependsOn.map(id => workflow.selectedRun!.workflow!.tasks!.find(item => item.id === id)?.title).filter(Boolean).join('、') }}</p><div v-if="task.result" class="markdown-body" v-html="renderWorkflowMarkdown(task.result)"></div></details></section>
            <el-alert v-if="workflow.selectedRun.workflow.error" :title="workflow.selectedRun.workflow.error" :type="['interrupted', 'waiting'].includes(workflow.selectedRun.workflow.status) ? 'warning' : 'error'" :closable="false" show-icon />
            <nav class="detail-tabs" aria-label="任务详情视图"><button type="button" :class="{ active: detailTab === 'activity' }" @click="detailTab = 'activity'">活动与产物</button><button v-if="workflow.selectedRun.workflow.workspace" type="button" :class="{ active: detailTab === 'changes' }" @click="detailTab = 'changes'">变更</button><button v-if="workflow.selectedRun.workflow.workspace" type="button" :class="{ active: detailTab === 'compare' }" @click="detailTab = 'compare'">分支对比</button><button v-if="workflow.selectedRun.workflow.workspace" type="button" :class="{ active: detailTab === 'feedback' }" @click="detailTab = 'feedback'">审阅反馈 <small>{{ openReviewCount }}</small></button><button v-if="workflow.selectedRun.workflow.workspace" type="button" :class="{ active: detailTab === 'git' }" @click="detailTab = 'git'">Git</button></nav>
            <WorkspaceTools v-if="workflow.selectedRun.workflow.workspace && detailTab !== 'activity' && detailTab !== 'feedback'" :run-id="workflow.selectedRun.id" :workspace="workflow.selectedRun.workflow.workspace" :view="detailTab === 'changes' ? 'changes' : detailTab === 'compare' ? 'compare' : 'git'" :running="workflow.runningId === workflow.selectedRun.id" :entries="workflow.selectedRun.workflow.gitCommands || []" @entry="workflow.recordGitEntry" @review="beginReview" />
            <!-- 审阅目标与正文在父页面按任务保留，异步子组件只处理当前任务意见 -->
            <ReviewFeedback v-if="detailTab === 'feedback'" :key="workflow.selectedRun.id" v-model:text="reviewText" :run="workflow.selectedRun" :context="reviewContext" @clear="clearReviewDraft" @prepare="prepareReviewFeedback" />
            <!-- 用户主动打开的监控结果保留可见，顺序模板也可查看通知原文 -->
            <details v-if="automationMessage && automationTargetId === workflow.selectedRun.id" class="automation-result" open><summary>自动化检查结果</summary><pre>{{ automationMessage }}</pre></details>
            <!-- 任务时间线：讨论、产物和交接共用当前会话。 -->
            <section v-show="detailTab === 'activity'" class="task-activity">
            <template v-for="entry in taskTimeline" :key="entry.id">
            <div v-if="entry.comment" class="task-comment"><strong>你补充了任务</strong><p>{{ entry.comment }}</p></div>
            <article v-for="attempt in entry.attempt ? [entry.attempt] : []" :key="attempt.attemptId" class="attempt" :data-status="attempt.status">
              <header class="panel-heading"><div><p v-if="attempt.phase" class="attempt-phase">{{ phaseLabels[attempt.phase] }}<template v-if="attempt.taskId"> · {{ workflow.selectedRun.workflow.tasks?.find(task => task.id === attempt.taskId)?.title }}</template></p><h3>{{ workflow.selectedRun.workflow.mode && workflow.selectedRun.workflow.mode !== 'sequence' ? attempt.roleName : `${attempt.stepIndex + 1}. ${attempt.roleName}` }}</h3><p class="hint">{{ attempt.model }} · {{ workflowStatusLabels[attempt.status] }}<template v-if="attempt.repairRound"> · 第 {{ attempt.repairRound }} 轮修复</template></p></div><button v-if="attempt.kind === 'document' && attempt.status === 'completed'" type="button" class="chip" @click="exportDocument(attempt)">导出文档</button></header>
              <p v-if="!itemsByAttempt.get(attempt.attemptId)?.length && attempt.status === 'running'" class="hint">等待角色响应…</p>
              <template v-for="item in itemsByAttempt.get(attempt.attemptId) || []" :key="item.id">
                <div v-if="item.kind === 'message' && !(attempt.kind === 'test' && attempt.report)" class="markdown-body" v-html="renderWorkflowMarkdown(item.text)"></div>
                <details v-else-if="item.kind === 'reasoning'" class="tool-detail"><summary>思考过程</summary><pre>{{ item.text }}</pre></details>
                <div v-else-if="item.kind === 'tool'" class="tool-block"><details class="tool-detail" :open="item.text === 'pending'"><summary>{{ item.title }} · {{ toolStatusLabel(item) }}</summary><pre>{{ toolDetail(item) }}</pre></details><div v-if="item.text === 'pending' && workflow.selectedRun.workflow.status === 'running'" class="actions approval-actions"><button type="button" class="chip on" :disabled="workflow.approvingIds.includes(item.id)" @click="workflow.approve(item.id, true)">批准执行</button><button type="button" class="chip" :disabled="workflow.approvingIds.includes(item.id)" @click="workflow.approve(item.id, false)">跳过操作</button></div></div>
              </template>
              <div v-if="attempt.report" class="test-report" :class="{ passed: attempt.report.passed }"><strong>{{ attempt.report.passed ? '测试通过' : '测试未通过' }}：{{ attempt.report.summary }}</strong><ul v-if="attempt.report.issues.length"><li v-for="(issue, index) in attempt.report.issues" :key="index">{{ issue }}</li></ul><p v-if="attempt.report.testCommands.length">命令：{{ attempt.report.testCommands.join('；') }}</p></div>
              <p v-if="attempt.error" class="failure-text">{{ attempt.error }}</p>
              <div v-if="attempt.handoff" class="handoff-note"><strong>交给 {{ workflow.selectedRun.workflow.roles.find(role => role.id === attempt.handoff!.targetRoleId)?.name }}</strong><p>{{ attempt.handoff.task }}</p></div>
            </article>
            </template>
            </section>
            <!-- 本轮结束后由用户明确指定接手人，保留同一任务的全部上下文。 -->
            <form v-if="workflow.selectedRun.workflow.mode && workflow.selectedRun.workflow.mode !== 'sequence' && workflow.selectedRun.workflow.status !== 'running'" class="followup-form" @submit.prevent="continueTask"><h3>继续这件事</h3><label>补充任务<el-input v-model="followup" aria-label="追加协作任务" type="textarea" :rows="3" placeholder="补充要求、反馈变更或继续未完成子任务" /></label><label>{{ workflow.selectedRun.workflow.mode === 'coordinated' ? '本轮协调负责人' : '接手的智能体' }}<el-select v-model="followupOwnerId" aria-label="追加任务负责人" placeholder="明确选择一位"><el-option v-for="role in workflow.selectedRun.workflow.roles" :key="role.id" :value="role.id" :label="role.name" /></el-select></label><button type="submit" class="rail-new" :disabled="Boolean(workflow.runningId) || !followup.trim() || !followupOwnerId">交给它继续</button></form>
          </section>
        </div>
      </el-tab-pane>

      <el-tab-pane label="智能体" name="roles">
        <!-- 角色职责、绑定模型与工具范围 -->
        <section class="workflow-panel"><h2>角色库</h2><p class="hint">每个角色绑定一个模型；同一模型可以服务多个角色。先在模型库添加连接，再编辑下面的角色。</p><article v-for="role in workflow.roles" :key="role.id" class="config-row"><div><h3>{{ role.name }} <small>{{ roleKindLabels[role.kind] }}</small></h3><p>{{ workflow.models.find(model => model.id === role.modelId)?.name || '尚未绑定模型' }}</p><p class="hint">{{ role.instructions }}</p><p class="hint">{{ role.tools.map(tool => toolLabels[tool]).join('、') || '仅文本输出' }}</p></div><div class="actions"><button type="button" class="chip" @click="editRole(role)">编辑角色</button><button type="button" class="chip" @click="removeRole(role.id)">删除</button></div></article></section>
        <form class="workflow-panel" @submit.prevent="saveRole"><h2>{{ roleEditing ? '编辑角色' : '添加角色' }}</h2><div class="form-row"><label>角色名称<el-input v-model="roleForm.name" aria-label="角色名称" /></label><label>阶段类型<el-select v-model="roleForm.kind" aria-label="角色类型" @change="changeKind"><el-option v-for="(label, kind) in roleKindLabels" :key="kind" :value="kind" :label="label" /></el-select></label><label>绑定模型<el-select v-model="roleForm.modelId" aria-label="角色绑定模型" placeholder="明确选择一个模型"><el-option v-for="model in workflow.models" :key="model.id" :value="model.id" :label="`${model.name} · ${model.model}`" /></el-select></label></div><label>角色职责<el-input v-model="roleForm.instructions" aria-label="角色职责" type="textarea" :rows="4" /></label><fieldset class="tools"><legend>允许使用的工具</legend><el-checkbox-group v-model="roleForm.tools"><el-checkbox v-for="tool in roleToolOptions[roleForm.kind]" :key="tool" :value="tool">{{ toolLabels[tool] }}</el-checkbox></el-checkbox-group></fieldset><div class="actions"><button type="submit" class="rail-new">保存角色</button><button v-if="roleEditing" type="button" class="chip" @click="resetRole">取消编辑</button></div></form>
      </el-tab-pane>

      <el-tab-pane label="顺序模板" name="flows">
        <!-- 保存角色顺序及失败后的有限修复策略 -->
        <section class="workflow-panel"><h2>流程模板</h2><article v-for="template in workflow.templates" :key="template.id" class="config-row"><div><h3>{{ template.name }}</h3><p>{{ template.steps.map(id => workflow.roles.find(role => role.id === id)?.name || '角色已删除').join(' → ') }}</p><p class="hint">测试失败最多修复 {{ template.maxRepairRounds }} 轮</p></div><div class="actions"><button type="button" class="chip" @click="editFlow(template)">编辑流程</button><button type="button" class="chip" @click="removeFlow(template.id)">删除</button></div></article></section>
        <form class="workflow-panel" @submit.prevent="saveFlow"><h2>{{ flowEditing ? '编辑流程' : '添加流程' }}</h2><div class="form-row"><label>流程名称<el-input v-model="flowForm.name" aria-label="流程名称" /></label><label>最多修复轮次<el-input-number v-model="flowForm.maxRepairRounds" aria-label="最多修复轮次" :min="0" :max="5" :precision="0" /></label></div><div class="step-adder"><el-select v-model="nextRoleId" aria-label="待添加角色" placeholder="选择要添加的角色"><el-option v-for="role in workflow.roles" :key="role.id" :value="role.id" :label="role.name" /></el-select><button type="button" class="chip" :disabled="!nextRoleId" @click="addStep">添加步骤</button></div><ol class="step-list"><li v-for="(id, index) in flowForm.steps" :key="index"><span>{{ workflow.roles.find(role => role.id === id)?.name || '角色已删除' }}</span><div class="actions"><button type="button" class="chip" :disabled="index === 0" @click="moveStep(index, -1)">上移</button><button type="button" class="chip" :disabled="index === flowForm.steps.length - 1" @click="moveStep(index, 1)">下移</button><button type="button" class="chip" @click="removeStep(index)">移除</button></div></li></ol><p class="hint">测试失败回到它前面最近的执行角色。0 轮表示首次测试失败即停止；达到上限后保留问题和所有产物。</p><div class="actions"><button type="submit" class="rail-new">保存流程</button><button v-if="flowEditing" type="button" class="chip" @click="resetFlow">取消编辑</button></div></form>
      </el-tab-pane>
    </el-tabs>
  </section>
</template>

<style scoped>
/* 页头层级：标题与动作同一行，说明退到下方；全页分隔线统一用极淡 hairline。 */
.workflow-page { --hairline: color-mix(in srgb, var(--ink) 9%, transparent); }
.workflow-page .page-heading { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 16px; row-gap: 8px; margin-bottom: 24px; }
.workflow-page .page-heading .page-title { grid-area: 1 / 1; }
.workflow-page .page-heading .actions { grid-area: 1 / 2; }
.workflow-page .page-heading .page-intro { grid-area: 2 / 1 / 3 / 3; margin: 0; }

.workflow-panel { padding: 24px; margin-bottom: 24px; border: 1px solid var(--line); border-radius: 14px; min-width: 0; }
h2 { margin: 0 0 16px; font-size: 18px; font-weight: 600; } h3 { margin: 0; font-size: 15px; font-weight: 600; } p { line-height: 1.65; }
.hint, .step-preview, small { color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.actions, .panel-heading, .form-row, .config-row, .step-adder { display: flex; align-items: center; }
.workflow-alert { margin-bottom: 16px; }
.form-row { align-items: flex-start; flex-wrap: wrap; margin-right: -16px; }
label { display: block; margin-bottom: 16px; font-size: 13px; } .form-row > label { flex: 1; min-width: 200px; margin-right: 16px; }
label :deep(.el-input), label :deep(.el-select), label :deep(.el-textarea), label :deep(.el-input-number) { width: 100%; margin-top: 8px; }
.actions { flex-wrap: wrap; gap: 8px; }
form > .actions { justify-content: flex-end; }

/* 任务列表拍平成无框行：选中态用灰底加字重，不再描边。 */
.run-layout { display: grid; grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); align-items: start; }
.run-history.workflow-panel { margin-right: 24px; max-height: 720px; overflow: auto; padding: 0; border: 0; background: transparent; }
.run-history h2 { margin-bottom: 12px; font-size: 13px; font-weight: 600; color: var(--muted); }
.run-button { display: block; width: 100%; text-align: left; padding: 10px 12px; margin-bottom: 4px; border: 0; border-radius: 10px; background: transparent; color: inherit; cursor: pointer; }
.run-button:hover, .run-button.selected { background: var(--surface-2); }
.workflow-page .run-button.selected strong { font-weight: 700; }
.run-button strong { display: block; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; } .run-button span { display: block; margin-top: 4px; font-size: 12px; color: var(--muted); }
.run-button small { display: inline-block; margin: 4px 12px 0 0; font-size: 12px; overflow-wrap: anywhere; }
.task-filter { width: 100%; margin: 8px 0 16px; } .task-goal { margin-bottom: 16px; }

/* 详情区：嵌套框改为浅底圆角块，时间线靠极淡分隔线与留白分层。 */
.detail-tabs { display: flex; border-bottom: 1px solid var(--hairline); margin-top: 16px; } .detail-tabs button { border: 0; background: transparent; color: var(--muted); padding: 10px 4px; margin-right: 16px; cursor: pointer; border-bottom: 2px solid transparent; }
.detail-tabs button.active { color: var(--ink); font-weight: 600; border-bottom-color: var(--accent); } .attempt-phase { color: var(--muted); font-size: 12px; margin: 0 0 8px; }
.child-tasks { padding: 16px 0; border-top: 1px solid var(--hairline); } .child-tasks h3 { margin-bottom: 12px; } .child-tasks h3 small { margin-left: 8px; }
.child-task { border-top: 1px solid var(--hairline); padding: 12px 0; } .child-task summary { display: flex; flex-wrap: wrap; align-items: center; } .child-task summary > * { margin-right: 12px; }
.child-task summary > span { font-size: 12px; color: var(--muted); min-width: 42px; } .child-task summary > strong { flex: 1; font-weight: 500; } .child-task[data-status="running"] summary > span { color: var(--accent); }
.panel-heading, .config-row { justify-content: space-between; align-items: flex-start; } .panel-heading > .chip { margin-left: 12px; flex-shrink: 0; }
.run-goal { white-space: pre-wrap; } .attempt { border-top: 1px solid var(--hairline); margin-top: 24px; padding-top: 24px; }
.attempt[data-status="running"] { border-top-color: color-mix(in srgb, var(--accent) 55%, transparent); } .attempt .markdown-body { overflow-wrap: anywhere; }
.tool-block { margin: 12px 0; } .tool-detail { border: 0; border-radius: 10px; padding: 10px 12px; margin: 12px 0; background: var(--surface-2); }
summary { cursor: pointer; font-size: 13px; } pre { white-space: pre-wrap; word-break: break-word; max-height: 360px; overflow: auto; font-size: 12px; line-height: 1.6; }
.test-report { margin-top: 16px; padding: 12px 16px; border-radius: 10px; background: color-mix(in srgb, var(--warn) 12%, transparent); font-size: 13px; } .test-report.passed { background: color-mix(in srgb, var(--ok) 12%, transparent); } .test-report p { overflow-wrap: anywhere; }
.failure-text { color: var(--danger); }
.handoff-note { margin-top: 16px; padding: 12px 16px; border-radius: 10px; background: var(--surface-2); font-size: 13px; } .handoff-note p { margin: 6px 0 0; }
.task-comment { margin-top: 24px; padding: 12px 16px; border-radius: 10px; background: var(--surface-2); font-size: 13px; } .task-comment p { white-space: pre-wrap; margin-bottom: 0; }
.followup-form { border-top: 1px solid var(--hairline); padding-top: 24px; margin-top: 24px; } .followup-form h3 { margin-bottom: 16px; }

/* 角色库与流程模板：行式列表 + 极淡分隔线，工具字段集去框，动作按钮右对齐。 */
.config-row { padding: 16px 0; border-bottom: 1px solid var(--hairline); } .config-row:last-of-type { border-bottom: 0; }
.config-row > div:first-child { margin-right: 20px; flex: 1; min-width: 0; }
.config-row p { margin: 8px 0 0; }
.participants { border: 0; padding: 0; margin: 0 0 16px; font-size: 13px; } .participants legend, .tools legend { margin-bottom: 8px; } .participants .hint { margin: 8px 0 0; }
.tools { border: 0; padding: 0; margin: 0 0 16px; font-size: 13px; }
.participants :deep(.el-checkbox), .tools :deep(.el-checkbox) { display: inline-flex; margin: 0 16px 8px 0; }
.execution-settings { margin: 0 0 16px; } .execution-settings[open] > summary { margin-bottom: 16px; } .execution-settings summary { color: var(--muted); }
.step-adder { margin-bottom: 12px; } .step-adder :deep(.el-select) { width: 280px; margin-right: 12px; }
.step-list { margin: 0 0 12px; padding-left: 24px; }
.step-list li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--hairline); } .step-list li:last-child { border-bottom: 0; }
.step-list li > span { min-width: 0; overflow-wrap: anywhere; } .step-list .actions { flex-shrink: 0; }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; } button:disabled { opacity: .5; cursor: not-allowed; }
@media (max-width: 1100px) { .run-layout { grid-template-columns: 1fr; } .run-history.workflow-panel { margin-right: 0; max-height: 280px; } }
@media (max-width: 700px) { .workflow-panel { padding: 16px; } .config-row { flex-direction: column; } .config-row .actions { margin-top: 12px; } .form-row > label { min-width: 160px; } .step-adder :deep(.el-select) { width: 200px; } }
</style>
