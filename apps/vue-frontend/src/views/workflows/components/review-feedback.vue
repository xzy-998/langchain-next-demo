<script setup lang="ts">
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import type { WorkflowReviewContext, WorkflowReviewNote } from "../../../../../../src/workflows/workflow-types";
import type { Thread } from "../../../lib/chat-types";
import { reviewFeedbackMessage, reviewReferencePath } from "../../../lib/workflow-review";
import { downloadBlob, safeFileName } from "../../../lib/workbench-helpers";
import { useWorkflowStore } from "../../../stores/workflow";

const props = defineProps<{ run: Thread; context: WorkflowReviewContext | null; text: string }>();
const emit = defineEmits<{ "update:text": [value: string]; clear: []; prepare: [runId: string, message: string] }>();
const workflow = useWorkflowStore();
const query = ref("");
const status = ref<"all" | "open" | "resolved">("open");
const error = ref("");
// 意见状态仅表示用户是否复核解决，与协作运行状态独立。
const statusLabels = { open: "待解决", resolved: "已解决" };

// 意见始终读取当前任务的同一份会话状态，旧任务不需要迁移或伪造默认意见。
const notes = computed(() => props.run.workflow?.reviewNotes || []);
// 搜索只过滤明确路径和意见正文，不触发文件或模型请求。
const visibleNotes = computed(() => {
  const search = query.value.trim().toLowerCase();
  return notes.value.filter(note => (status.value === "all" || note.status === status.value) && (!search || note.path.toLowerCase().includes(search) || Boolean(note.originalPath?.toLowerCase().includes(search)) || note.text.toLowerCase().includes(search)));
});
// 未解决意见生成完整修复草稿，已解决内容不会被重新加入本次反馈。
const feedback = computed(() => reviewFeedbackMessage(notes.value));
// 只在既有流程支持继续且没有运行占用时提供填入入口，负责人仍由用户明确选择。
const canPrepare = computed(() => Boolean(feedback.value) && !workflow.runningId && (props.run.workflow?.mode === "dynamic" || props.run.workflow?.mode === "coordinated"));

// 保存成功后才清空父页面草稿；配置或数据校验失败时保留用户输入。
function saveNote() {
  if (!props.context) return;
  const message = workflow.addReviewNote(props.run.id, props.context, props.text);
  error.value = message;
  if (!message) { emit("clear"); ElMessage.success("审阅意见已保存"); }
}

// 用户明确切换单条意见状态，保留原始快照和意见内容。
function changeStatus(note: WorkflowReviewNote, next: WorkflowReviewNote["status"]) { error.value = workflow.setReviewNoteStatus(props.run.id, note.id, next); }

// 文件意见不补充虚构行号；行意见使用保存时的明确版本侧。
function positionLabel(context: WorkflowReviewContext) {
  if (context.line === undefined) return "文件级";
  return context.side === "old" ? `旧版本第 ${context.line} 行` : context.side === "new" ? `新版本第 ${context.line} 行` : "";
}

// 用户主动导出当前未解决意见，内容来自同一份修复草稿，不读取凭据或模型配置。
function exportFeedback() { if (feedback.value) downloadBlob(`${safeFileName(props.run.title)}-审阅反馈.md`, feedback.value, "text/markdown;charset=utf-8"); }

// 只把生成文本交回页面草稿，不在此处发起协作请求。
function prepareFeedback() { if (canPrepare.value) emit("prepare", props.run.id, feedback.value); }
</script>

<template>
  <section class="review-feedback" aria-label="任务审阅反馈">
    <!-- 已选择的文件或行反馈，草稿由父页面按任务保留 -->
    <form v-if="context" class="review-composer" @submit.prevent="saveNote"><h3>添加审阅意见</h3><strong class="review-path">{{ reviewReferencePath(context) }}</strong><p v-if="context.originalPath !== undefined" class="review-hint">当前路径：{{ context.path }} · 原路径：{{ context.originalPath }}</p><p class="review-hint">{{ positionLabel(context) }} · 任务提交 {{ context.headRevision.slice(0, 8) }}</p><pre v-if="context.excerpt !== undefined" class="review-excerpt"><code>{{ context.excerpt }}</code></pre><el-input :model-value="text" aria-label="审阅意见正文" type="textarea" :rows="4" :maxlength="4000" show-word-limit placeholder="说明问题、预期行为和建议的验证方式" @update:model-value="emit('update:text', $event)" /><div class="review-actions"><button type="submit" class="rail-new" :disabled="!text.trim()">保存意见</button><button type="button" class="chip" @click="emit('clear')">取消草稿</button></div></form>
    <!-- 意见清单与显式修复草稿入口 -->
    <header class="feedback-heading"><h3>审阅意见 <small>{{ notes.length }}</small></h3><div class="review-actions"><button type="button" class="chip" :disabled="!feedback" @click="exportFeedback">导出待解决意见</button><button type="button" class="rail-new" :disabled="!canPrepare" @click="prepareFeedback">填入继续任务</button></div></header>
    <p class="review-hint">已保存意见随当前任务保留。修复和测试完成后，由你复核并标记解决。</p>
    <p v-if="workflow.runningId" class="review-hint">协作运行中可记录意见，结束后再填入继续任务。</p><p v-else-if="!run.workflow?.mode || run.workflow?.mode === 'sequence'" class="review-hint">顺序模板可保存和导出意见，按原流程执行后续修改。</p>
    <p v-if="error" class="review-error" role="alert">{{ error }}</p>
    <div class="feedback-filters"><el-input v-model="query" aria-label="搜索审阅意见" placeholder="搜索文件路径或意见" clearable /><el-select v-model="status" aria-label="审阅意见状态"><el-option value="open" label="待解决" /><el-option value="resolved" label="已解决" /><el-option value="all" label="全部状态" /></el-select></div>
    <p v-if="!notes.length" class="review-hint">还没有审阅意见。到“分支对比”点击文件反馈或新旧行号添加。</p><p v-else-if="!visibleNotes.length" class="review-hint">当前筛选条件下没有意见。</p>
    <!-- 正文和代码片段均为普通文本，历史位置保留完整提交引用 -->
    <article v-for="note in visibleNotes" :key="note.id" class="review-note" :data-status="note.status"><header><div><strong class="review-path">{{ reviewReferencePath(note) }}</strong><small v-if="note.originalPath !== undefined">当前路径：{{ note.path }}</small><small>{{ positionLabel(note) }} · {{ statusLabels[note.status] }}</small></div><button v-if="note.status === 'open'" type="button" class="chip" @click="changeStatus(note, 'resolved')">标记已解决</button><button v-else-if="note.status === 'resolved'" type="button" class="chip" @click="changeStatus(note, 'open')">重新打开</button></header><p class="review-text">{{ note.text }}</p><pre v-if="note.excerpt !== undefined" class="review-excerpt"><code>{{ note.excerpt }}</code></pre><details><summary>查看保存时的提交快照</summary><dl><dt>基线分支</dt><dd>{{ note.baseBranch }}</dd><dt v-if="note.originalPath !== undefined">原路径</dt><dd v-if="note.originalPath !== undefined">{{ note.originalPath }}</dd><dt>基线提交</dt><dd>{{ note.baseRevision }}</dd><dt>旧版本（共同祖先）</dt><dd>{{ note.mergeBase }}</dd><dt>新版本（任务提交）</dt><dd>{{ note.headRevision }}</dd></dl></details></article>
  </section>
</template>

<style scoped>
.review-feedback { min-width: 0; padding-top: 16px; } h3 { margin: 0; font-size: 15px; } small, .review-hint { color: var(--muted); font-size: 12px; } .review-hint { line-height: 1.7; margin: 12px 0; } .review-error { color: #cb5656; font-size: 12px; line-height: 1.7; } .review-path { display: block; font-family: monospace; font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.review-composer { padding: 16px; margin-bottom: 22px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface-2); } .review-composer h3 { margin-bottom: 12px; } .review-composer .review-actions { margin-top: 14px; } .review-actions { display: flex; flex-wrap: wrap; } .review-actions button { margin: 0 8px 6px 0; } button:disabled { opacity: .5; cursor: default; }
.feedback-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; } .feedback-heading h3 { margin: 0 12px 8px 0; } .feedback-heading small { margin-left: 5px; } .feedback-filters { display: flex; margin: 16px 0; } .feedback-filters > :first-child { flex: 1; min-width: 0; margin-right: 10px; } .feedback-filters > :last-child { width: 130px; }
.review-note { padding: 16px; margin-top: 14px; border: 1px solid var(--line); border-radius: 8px; } .review-note[data-status='resolved'] { background: var(--surface-2); } .review-note header { display: flex; justify-content: space-between; align-items: flex-start; } .review-note header > div { min-width: 0; padding-right: 12px; } .review-note header > button { flex-shrink: 0; } .review-note header small { display: block; margin-top: 5px; } .review-text { font-size: 13px; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.8; } .review-excerpt { margin: 12px 0; padding: 10px; border: 1px solid var(--line); border-radius: 6px; white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.7em; font: 12px/1.7 monospace; } .review-excerpt code { font: inherit; } details { margin-top: 12px; font-size: 12px; color: var(--muted); } summary { cursor: pointer; } dl { margin-bottom: 0; } dt { margin-top: 10px; } dd { margin: 4px 0 0; font-family: monospace; overflow-wrap: anywhere; }
@media (max-width: 700px) { .feedback-heading { display: block; } .review-note header { flex-wrap: wrap; } .review-note header > button { margin-top: 10px; } .feedback-filters { flex-wrap: wrap; } .feedback-filters > :first-child { flex-basis: 100%; margin: 0 0 8px; } .feedback-filters > :last-child { width: 100%; } }
</style>
