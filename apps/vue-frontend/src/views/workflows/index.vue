<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { WorkflowRole, WorkflowTemplate, WorkflowAttempt } from "../../../../../src/workflows/workflow-types";
import { useChatStore } from "../../stores/chat";
import { createWorkflowId, roleKindLabels, roleToolOptions, toolLabels, useWorkflowStore, workflowStatusLabels } from "../../stores/workflow";
import { downloadBlob, safeFileName } from "../../lib/workbench-helpers";
import { renderMarkdown } from "../../lib/markdown";
import type { ChatItem } from "../../lib/chat-types";

const workflow = useWorkflowStore();
const chat = useChatStore();
const router = useRouter();
const route = useRoute();
if (typeof route.query.run === "string" && workflow.runs.some((run) => run.id === route.query.run)) workflow.selectedRunId = route.query.run;
const tab = ref("run");
const goal = ref("");
const templateId = ref(workflow.templates[0]?.id || "");
const collaborationMode = ref<"dynamic" | "sequence">("dynamic");
const participantIds = ref(workflow.roles.map(role => role.id));
const ownerId = ref(workflow.roles[0]?.id || "");
const maxTurns = ref(12);
const repairLimit = ref(2);
const followup = ref("");
const followupOwnerId = ref("");
const permission = ref<"request" | "automatic">(chat.permission === "request" ? "request" : "automatic");
const roleForm = ref<WorkflowRole>({ id: createWorkflowId(), name: "", kind: "general", modelId: "", instructions: "", tools: [] });
const roleEditing = ref(false);
const flowForm = ref<WorkflowTemplate>({ id: createWorkflowId(), name: "", steps: [], maxRepairRounds: 2 });
const flowEditing = ref(false);
const nextRoleId = ref("");

// 流程预览使用保存后的明确角色引用，不为缺失绑定猜测模型。
const selectedTemplate = computed(() => workflow.templates.find((template) => template.id === templateId.value));
// 按阶段整理消息引用，流式更新时不复制文档与命令输出。
const itemsByAttempt = computed(() => {
  const result = new Map<string, ChatItem[]>();
  for (const item of workflow.selectedRun?.items || []) {
    if (!item.workflowAttemptId) continue;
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
  if (collaborationMode.value === "sequence") { void workflow.start(templateId.value, goal.value, permission.value); return; }
  if (!participantIds.value.includes(ownerId.value)) { ElMessage.error("请选择参与智能体中的一位作为首次负责人"); return; }
  void workflow.start({ id: createWorkflowId(), name: "自由协作", mode: "dynamic", steps: [ownerId.value, ...participantIds.value.filter(id => id !== ownerId.value)], maxTurns: maxTurns.value, maxRepairRounds: repairLimit.value }, goal.value, permission.value);
}

// 追加委托先保留输入，成功进入当前任务后再清空，配置错误时不丢失用户内容。
function continueTask() {
  const run = workflow.selectedRun;
  if (!run) return;
  void workflow.continueRun(run.id, followup.value, followupOwnerId.value, permission.value);
  if (workflow.runningId === run.id) followup.value = "";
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

// 展示工具入参与结果，审批前能看到实际将执行的内容。
function toolDetail(item: ChatItem) { return JSON.stringify(item.detail || {}, null, 2); }

// 将工具状态显示为中文，并显式标出命令退出码，执行结束不等于测试通过。
function toolStatusLabel(item: ChatItem) {
  if (item.title === "run_command" && typeof item.detail?.result === "string") {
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
      <p class="page-intro">把任务交给合适的智能体，由它交接、协作和反馈。你可以随时停止，补充要求后继续。</p>
    </header>
    <el-alert v-if="workflow.error" :title="workflow.error" type="error" :closable="false" show-icon class="workflow-alert" />
    <el-tabs v-model="tab">
      <el-tab-pane label="任务" name="run">
        <!-- 本次运行目标及权限 -->
        <form class="workflow-panel" @submit.prevent="start">
          <h2>新建任务</h2>
          <div class="form-row">
            <label>协作方式<el-select v-model="collaborationMode" aria-label="协作方式"><el-option value="dynamic" label="自由协作" /><el-option value="sequence" label="按顺序模板" /></el-select></label>
            <label v-if="collaborationMode === 'dynamic'">首次负责人<el-select v-model="ownerId" aria-label="首次负责人" placeholder="选择先接手的智能体"><el-option v-for="role in workflow.roles.filter(value => participantIds.includes(value.id))" :key="role.id" :value="role.id" :label="role.name" /></el-select></label>
            <label v-else>顺序模板<el-select v-model="templateId" aria-label="启动流程"><el-option v-for="template in workflow.templates" :key="template.id" :value="template.id" :label="template.name" /></el-select></label>
          </div>
          <fieldset v-if="collaborationMode === 'dynamic'" class="participants"><legend>参与智能体</legend><el-checkbox-group v-model="participantIds"><el-checkbox v-for="role in workflow.roles" :key="role.id" :value="role.id">{{ role.name }}</el-checkbox></el-checkbox-group><p class="hint">按需要交给下一位，无需预先编排每一步。</p></fieldset>
          <p v-else-if="selectedTemplate" class="step-preview">{{ selectedTemplate.steps.map(id => workflow.roles.find(role => role.id === id)?.name || '角色已删除').join(' → ') }} · 最多修复 {{ selectedTemplate.maxRepairRounds }} 轮</p>
          <label>任务目标<el-input v-model="goal" aria-label="协作目标" type="textarea" :rows="3" placeholder="描述目标、已有资料和你希望得到的结果" /></label>
          <details class="execution-settings"><summary>执行设置 · {{ permission === 'request' ? '写入与命令逐次确认' : '自动执行已授权工具' }}</summary><div class="form-row"><label>工具执行权限<el-select v-model="permission" aria-label="工作流工具权限"><el-option value="request" label="写入与命令逐次确认" /><el-option value="automatic" label="自动执行已授权工具" /></el-select></label><template v-if="collaborationMode === 'dynamic'"><label>最多协作轮数<el-input-number v-model="maxTurns" aria-label="最多协作轮数" :min="1" :max="30" :precision="0" /></label><label>最多修复轮次<el-input-number v-model="repairLimit" aria-label="自由协作修复轮次" :min="0" :max="5" :precision="0" /></label></template></div><p class="hint">工作目录：{{ chat.workspace.cwd || '等待工作区接入' }}</p></details>
          <div class="actions"><button type="submit" class="rail-new" :disabled="Boolean(workflow.runningId)">{{ workflow.runningId ? '协作运行中' : '开始协作' }}</button><button v-if="workflow.runningId" type="button" class="chip" @click="workflow.stop(workflow.runningId)">停止当前运行</button></div>
        </form>

        <!-- 同一份本地会话中的工作流运行记录 -->
        <div class="run-layout">
          <aside class="workflow-panel run-history"><h2>任务记录</h2><p v-if="!workflow.runs.length" class="hint">任务、交接和产物自动保存在本地。</p><button v-for="run in workflow.runs" :key="run.id" type="button" class="run-button" :class="{ selected: run.id === workflow.selectedRunId }" @click="workflow.selectedRunId = run.id"><strong>{{ run.title }}</strong><span>{{ workflowStatusLabels[run.workflow!.status] }} · {{ run.workflow!.mode === 'dynamic' ? '自由协作' : '顺序模板' }}</span></button></aside>
          <section v-if="workflow.selectedRun?.workflow" class="workflow-panel run-detail" aria-live="polite">
            <div class="panel-heading"><div><h2>{{ workflow.selectedRun.workflow.templateName }}</h2><p class="hint">{{ workflowStatusLabels[workflow.selectedRun.workflow.status] }} · 修复 {{ workflow.selectedRun.workflow.repairRound }}/{{ workflow.selectedRun.workflow.maxRepairRounds }}</p></div><button type="button" class="chip" @click="openChat">在会话中查看</button></div>
            <p class="run-goal">{{ workflow.selectedRun.goal }}</p>
            <el-alert v-if="workflow.selectedRun.workflow.error" :title="workflow.selectedRun.workflow.error" :type="['interrupted', 'waiting'].includes(workflow.selectedRun.workflow.status) ? 'warning' : 'error'" :closable="false" show-icon />
            <!-- 任务时间线：讨论、产物和交接共用当前会话。 -->
            <template v-for="entry in taskTimeline" :key="entry.id">
            <div v-if="entry.comment" class="task-comment"><strong>你补充了任务</strong><p>{{ entry.comment }}</p></div>
            <article v-for="attempt in entry.attempt ? [entry.attempt] : []" :key="attempt.attemptId" class="attempt" :data-status="attempt.status">
              <header class="panel-heading"><div><h3>{{ workflow.selectedRun.workflow.mode === 'dynamic' ? attempt.roleName : `${attempt.stepIndex + 1}. ${attempt.roleName}` }}</h3><p class="hint">{{ attempt.model }} · {{ workflowStatusLabels[attempt.status] }}<template v-if="attempt.repairRound"> · 第 {{ attempt.repairRound }} 轮修复</template></p></div><button v-if="attempt.kind === 'document' && attempt.status === 'completed'" type="button" class="chip" @click="exportDocument(attempt)">导出文档</button></header>
              <p v-if="!itemsByAttempt.get(attempt.attemptId)?.length && attempt.status === 'running'" class="hint">等待角色响应…</p>
              <template v-for="item in itemsByAttempt.get(attempt.attemptId) || []" :key="item.id">
                <div v-if="item.kind === 'message' && !(attempt.kind === 'test' && attempt.report)" class="markdown-body" v-html="renderMarkdown(item.text)"></div>
                <details v-else-if="item.kind === 'reasoning'" class="tool-detail"><summary>思考过程</summary><pre>{{ item.text }}</pre></details>
                <div v-else-if="item.kind === 'tool'" class="tool-block"><details class="tool-detail" :open="item.text === 'pending'"><summary>{{ item.title }} · {{ toolStatusLabel(item) }}</summary><pre>{{ toolDetail(item) }}</pre></details><div v-if="item.text === 'pending' && workflow.selectedRun.workflow.status === 'running'" class="actions approval-actions"><button type="button" class="chip on" :disabled="workflow.approvingIds.includes(item.id)" @click="workflow.approve(item.id, true)">批准执行</button><button type="button" class="chip" :disabled="workflow.approvingIds.includes(item.id)" @click="workflow.approve(item.id, false)">跳过操作</button></div></div>
              </template>
              <div v-if="attempt.report" class="test-report" :class="{ passed: attempt.report.passed }"><strong>{{ attempt.report.passed ? '测试通过' : '测试未通过' }}：{{ attempt.report.summary }}</strong><ul v-if="attempt.report.issues.length"><li v-for="(issue, index) in attempt.report.issues" :key="index">{{ issue }}</li></ul><p v-if="attempt.report.testCommands.length">命令：{{ attempt.report.testCommands.join('；') }}</p></div>
              <p v-if="attempt.error" class="failure-text">{{ attempt.error }}</p>
              <div v-if="attempt.handoff" class="handoff-note"><strong>交给 {{ workflow.selectedRun.workflow.roles.find(role => role.id === attempt.handoff!.targetRoleId)?.name }}</strong><p>{{ attempt.handoff.task }}</p></div>
            </article>
            </template>
            <!-- 本轮结束后由用户明确指定接手人，保留同一任务的全部上下文。 -->
            <form v-if="workflow.selectedRun.workflow.mode === 'dynamic' && workflow.selectedRun.workflow.status !== 'running'" class="followup-form" @submit.prevent="continueTask"><h3>继续这件事</h3><label>补充任务<el-input v-model="followup" aria-label="追加协作任务" type="textarea" :rows="3" placeholder="补充要求、反馈结果或交给下一位继续" /></label><label>接手的智能体<el-select v-model="followupOwnerId" aria-label="追加任务负责人" placeholder="明确选择一位"><el-option v-for="role in workflow.selectedRun.workflow.roles" :key="role.id" :value="role.id" :label="role.name" /></el-select></label><button type="submit" class="rail-new" :disabled="Boolean(workflow.runningId) || !followup.trim() || !followupOwnerId">交给它继续</button></form>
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
.workflow-page { max-width: 1480px; }
.workflow-panel { padding: 22px; margin-bottom: 22px; border: 1px solid var(--line); border-radius: 16px; min-width: 0; }
h2 { margin: 0 0 16px; font-size: 18px; } h3 { margin: 0; font-size: 15px; } p { line-height: 1.65; }
.hint, .step-preview, small { color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.overview, .actions, .panel-heading, .form-row, .config-row, .step-adder { display: flex; align-items: center; }
.overview { flex-wrap: wrap; margin-top: 18px; } .overview > * { margin-right: 18px; margin-bottom: 8px; }
.workflow-alert { margin-bottom: 16px; }
.form-row { align-items: flex-start; flex-wrap: wrap; margin-right: -18px; }
label { display: block; margin-bottom: 18px; font-size: 13px; } .form-row > label { flex: 1; min-width: 200px; margin-right: 18px; }
label :deep(.el-input), label :deep(.el-select), label :deep(.el-textarea), label :deep(.el-input-number) { width: 100%; margin-top: 8px; }
.actions { flex-wrap: wrap; } .actions > * { margin: 0 8px 6px 0; }
.run-layout { display: grid; grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); align-items: start; }
.run-history { margin-right: 20px; max-height: 720px; overflow: auto; }
.run-button { display: block; width: 100%; text-align: left; padding: 12px; margin-bottom: 10px; border: 1px solid var(--line); border-radius: 10px; background: transparent; color: inherit; cursor: pointer; }
.run-button.selected { border-color: var(--accent); background: var(--surface-2); }
.run-button strong { display: block; font-size: 13px; overflow-wrap: anywhere; } .run-button span { display: block; font-size: 12px; color: var(--muted); margin-top: 8px; }
.panel-heading, .config-row { justify-content: space-between; align-items: flex-start; } .panel-heading > .chip { margin-left: 12px; flex-shrink: 0; }
.run-goal { white-space: pre-wrap; } .attempt { border-top: 1px solid var(--line); margin-top: 20px; padding-top: 20px; }
.attempt[data-status="running"] { border-top-color: var(--accent); } .attempt .markdown-body { overflow-wrap: anywhere; }
.tool-block { margin: 12px 0; } .tool-detail { border: 1px solid var(--line); border-radius: 8px; padding: 10px; margin: 12px 0; }
summary { cursor: pointer; font-size: 13px; } pre { white-space: pre-wrap; word-break: break-word; max-height: 360px; overflow: auto; font-size: 12px; line-height: 1.6; }
.test-report { border-left: 3px solid #cc8540; padding: 12px 16px; margin-top: 16px; font-size: 13px; } .test-report.passed { border-left-color: #3c9a77; } .test-report p { overflow-wrap: anywhere; }
.failure-text { color: #cb5656; } .config-row { padding: 18px 0; border-bottom: 1px solid var(--line); } .config-row > div:first-child { margin-right: 20px; flex: 1; min-width: 0; }
.participants { border: 0; padding: 0; margin: 0 0 18px; font-size: 13px; } .participants legend { margin-bottom: 6px; } .participants .hint { margin: 6px 0 0; }
.participants :deep(.el-checkbox), .tools :deep(.el-checkbox) { display: inline-flex; margin: 0 20px 8px 0; }
.execution-settings { margin: 0 0 18px; } .execution-settings[open] > summary { margin-bottom: 18px; } .execution-settings summary { color: var(--muted); }
.handoff-note { border-left: 2px solid var(--accent); margin-top: 18px; padding: 8px 14px; font-size: 13px; } .handoff-note p { margin: 6px 0 0; }
.task-comment { padding: 14px 16px; margin-top: 22px; border-radius: 8px; background: var(--surface-2); font-size: 13px; } .task-comment p { white-space: pre-wrap; margin-bottom: 0; }
.followup-form { border-top: 1px solid var(--line); padding-top: 22px; margin-top: 26px; } .followup-form h3 { margin-bottom: 16px; }
.config-row p { margin: 8px 0 0; } .tools { border: 1px solid var(--line); border-radius: 8px; margin: 0 0 18px; padding: 12px; font-size: 13px; }
.step-adder { margin-bottom: 14px; } .step-adder :deep(.el-select) { width: 280px; margin-right: 12px; }
.step-list { padding-left: 24px; } .step-list li { padding: 8px 0; } .step-list li > span { display: inline-block; min-width: 150px; margin-bottom: 8px; } .step-list .actions { display: inline-flex; }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; } button:disabled { opacity: .5; cursor: not-allowed; }
@media (max-width: 1100px) { .run-layout { grid-template-columns: 1fr; } .run-history { margin-right: 0; max-height: 280px; } }
@media (max-width: 700px) { .workflow-panel { padding: 16px; } .config-row { flex-direction: column; } .config-row .actions { margin-top: 14px; } .form-row > label { min-width: 160px; } .step-adder :deep(.el-select) { width: 200px; } }
</style>
