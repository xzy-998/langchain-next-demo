<script setup lang="ts">
import { computed, markRaw, nextTick, ref, type Component } from "vue";
import { useRouter } from "vue-router";
import { ElMessageBox } from "element-plus";
import type { AutomationJob, AutomationNotice, AutomationRun } from "../../../../../src/automations/automation-types";
import { useAutomationsStore } from "../../stores/automations";
import { useChatStore } from "../../stores/chat";

type EditorHandle = { setJob: (job?: AutomationJob) => boolean; open: () => void };
const automations = useAutomationsStore();
const chat = useChatStore();
const router = useRouter();
const tab = ref<"jobs" | "runs" | "notices">("jobs");
const noticeFilter = ref<"unread" | "all">("unread");
const editorComponent = ref<Component | null>(null);
const editor = ref<EditorHandle | null>(null);
const editorLoading = ref(false);
const localError = ref("");
const openingNoticeId = ref("");
const statusLabels: Record<AutomationRun["status"], string> = { running: "运行中", succeeded: "成功", failed: "失败", interrupted: "已中断" };
const actionLabels = { reminder: "提醒", command: "本地命令", http: "HTTP 状态监控", log: "日志关键字监控" };
const levelLabels = { info: "提醒", error: "异常", recovery: "恢复" };

// 历史按实际开始时间倒序排列，不依赖后端数组保存顺序。
const runs = computed(() => [...automations.runs].sort((left, right) => right.startedAt - left.startedAt));
// 每个配置只取最新真实执行结果，尚未运行时保持空状态。
const latestRuns = computed(() => {
  const values = new Map<string, AutomationRun>();
  for (const run of runs.value) if (!values.has(run.jobId)) values.set(run.jobId, run);
  return values;
});
// 收件箱默认展示未读，历史通知通过明确筛选查看。
const notices = computed(() => automations.notices.filter(notice => noticeFilter.value === "all" || !notice.read).slice().sort((left, right) => right.createdAt - left.createdAt));
// 代码对比只接收现有命令配置明确保存的工作目录，不从输出推断路径。
const commandDirectories = computed(() => {
  const values = new Map<string, string>();
  for (const job of automations.jobs) if (job.action.kind === "command") values.set(job.id, job.action.cwd);
  return values;
});
// 启用数只统计当前配置，不把已删除历史或正在执行状态当作启用。
const enabledCount = computed(() => automations.jobs.filter(job => job.enabled).length);

// 缺少时间时显示空状态，具体日期统一使用用户本地时区。
function formatTime(value?: number | null) { return value ? new Date(value).toLocaleString() : "—"; }

// 首次点击时才加载编辑器，明确等模块和实例挂载完成后先赋值再打开。
async function openEditor(job?: AutomationJob) {
  if (editorLoading.value) return;
  editorLoading.value = true;
  localError.value = "";
  try {
    if (!editorComponent.value) {
      const module = await import("./components/automation-editor.vue");
      editorComponent.value = markRaw(module.default);
      await nextTick();
    }
    if (!editor.value) throw new Error("编辑器尚未挂载，请重试");
    if (!editor.value.setJob(job)) { localError.value = "配置正在保存，请等待完成后再切换编辑对象"; return; }
    editor.value.open();
  } catch (failure) { localError.value = failure instanceof Error ? failure.message : "编辑器加载失败，请重试"; }
  finally { editorLoading.value = false; }
}

// 暂停、恢复只变更明确配置；新启用命令仍由用户主动点击授权。
async function toggleJob(job: AutomationJob) {
  if (!job.enabled && job.action.kind === "command") {
    try { await ElMessageBox.confirm(`启用后，后台会按计划自动执行「${job.name}」中的本地命令，无需再次审批。`, "启用本地命令", { confirmButtonText: "启用", cancelButtonText: "取消", type: "warning" }); }
    catch { return; }
  }
  await automations.setEnabled(job.id, !job.enabled);
}

// 删除前说明历史保留规则，取消确认不发送后端请求。
async function deleteJob(job: AutomationJob) {
  try { await ElMessageBox.confirm(`删除「${job.name}」的配置？执行历史和通知仍保留；正在执行时须先停止任务。`, "删除配置", { confirmButtonText: "删除", cancelButtonText: "取消", type: "warning" }); }
  catch { return; }
  await automations.remove(job.id);
}

// 用户主动查看命令工作目录的当前改动，代码对比页自行读取真实 Git 差异。
function viewChanges(cwd: string) { void router.push({ path: "/code-review", query: { cwd } }); }

// 历史入口只关联仍存在的命令配置，配置删除后不猜测原工作目录。
function viewRunChanges(run: AutomationRun) {
  const cwd = commandDirectories.value.get(run.jobId);
  if (cwd) viewChanges(cwd);
}

// 通知和对应的实际执行结果组成草稿，缺失历史时明确说明保留上限。
function noticeDraft(notice: AutomationNotice) {
  const run = automations.runs.find(value => value.id === notice.runId);
  const lines = [`自动化通知：${notice.jobName}`, `时间：${formatTime(notice.createdAt)}`, `类型：${levelLabels[notice.level]}`, notice.summary];
  if (run) {
    lines.push(`执行结果：${statusLabels[run.status]}${run.exitCode === undefined ? "" : `；实际退出码 ${run.exitCode}`}`, run.summary);
    if (run.output) lines.push(`执行输出：\n${run.output}`);
  } else lines.push("对应执行记录已不在当前保留的历史中。");
  return lines.join("\n\n");
}

// 仅用户点击后打开明确关联会话并追加草稿，保留已有文字且不自动请求模型。
async function openNotice(notice: AutomationNotice) {
  if (openingNoticeId.value) return;
  localError.value = "";
  openingNoticeId.value = notice.id;
  try {
    const thread = notice.threadId ? chat.threads.find(value => value.id === notice.threadId) : undefined;
    if (notice.threadId && !thread) { localError.value = "关联会话已不存在，请在执行记录中查看结果；未自动改关联其他会话。"; return; }
    // 协作页面负责恢复对应追加草稿，路由只传明确通知及运行标识，不触发协作执行。
    if (thread?.workflow) await router.push({ path: "/workflows", query: { run: thread.id, automationNotice: notice.id } });
    else {
      if (thread) chat.selectThread(thread.id);
      else chat.newThread();
      const content = noticeDraft(notice);
      chat.input = chat.input ? `${chat.input}\n\n${content}` : content;
      await router.push("/chat");
      chat.focusComposer();
    }
    await automations.markRead(notice.id);
  } catch (failure) { localError.value = failure instanceof Error ? failure.message : "通知打开失败，请重试"; }
  finally { openingNoticeId.value = ""; }
}
</script>

<template>
  <section class="desk-page wide automation-page">
    <!-- 总览与新建入口：调度由后端独立运行，页面复用宿主唯一轮询。 -->
    <header class="page-heading">
      <div><h1 class="page-title">自动化</h1><p class="page-intro">定时提醒、本地命令和后台监控，执行结果保留在这里。</p></div>
      <button type="button" class="rail-new" :disabled="editorLoading || !!automations.storageError || automations.jobs.length >= 100" @click="openEditor()">{{ editorLoading ? '加载编辑器…' : '新建自动化' }}</button>
    </header>
    <div class="overview"><span><strong>{{ automations.jobs.length }}</strong> 个配置</span><span><strong>{{ enabledCount }}</strong> 个已启用</span><span><strong>{{ automations.unreadCount }}</strong> 条未读</span><span v-if="automations.activeJobId" class="running">后台正在执行</span></div>
    <p class="hint">应用和后端运行期间执行；关闭期间不执行。通知由你主动处理，不自动唤醒模型。</p>
    <div v-if="automations.error || automations.storageError || automations.operationError || localError" class="error-panel" role="alert">
      <p v-if="automations.storageError">调度已停止：{{ automations.storageError }}。请修复数据文件或目录问题后重启后端；重新读取只刷新当前状态。</p><p v-if="automations.error">读取失败：{{ automations.error }}</p><p v-if="automations.operationError">{{ automations.operationError }}，请重试操作。</p><p v-if="localError">{{ localError }}</p>
      <button type="button" class="chip" :disabled="automations.loading" @click="automations.refresh()">{{ automations.loading ? '读取中…' : '重新读取' }}</button>
    </div>
    <p v-if="!automations.snapshot && automations.loading" class="empty-copy" role="status">正在读取自动化配置…</p>
    <component :is="editorComponent" v-if="editorComponent" ref="editor" @saved="tab = 'jobs'" />
    <!-- 配置、执行历史和异常收件箱分区，切换不新增轮询。 -->
    <nav class="tabs" aria-label="自动化内容"><button type="button" :class="{ active: tab === 'jobs' }" @click="tab = 'jobs'">配置 {{ automations.jobs.length }}</button><button type="button" :class="{ active: tab === 'runs' }" @click="tab = 'runs'">执行记录 {{ runs.length }}</button><button type="button" :class="{ active: tab === 'notices' }" @click="tab = 'notices'">收件箱 <span v-if="automations.unreadCount">{{ automations.unreadCount }}</span></button></nav>
    <section v-if="tab === 'jobs'" aria-label="自动化配置">
      <div v-if="!automations.jobs.length && !automations.loading" class="empty-copy">还没有自动化。新建提醒、明确的本地命令，或按间隔检查 HTTP 和日志。</div>
      <article v-for="job in automations.jobs" :key="job.id" class="job-card">
        <header class="card-heading"><div><h2>{{ job.name }}</h2><span class="type-label">{{ actionLabels[job.action.kind] }}</span></div><span class="state" :class="{ enabled: job.enabled }">{{ job.enabled ? '已启用' : '已暂停' }}</span></header>
        <p class="job-detail">{{ job.schedule.kind === 'once' ? `一次执行 · ${formatTime(job.schedule.at)}` : `每 ${job.schedule.minutes} 分钟` }}<span v-if="job.enabled"> · 下次 {{ formatTime(job.nextRunAt) }}</span></p>
        <p v-if="job.action.kind === 'reminder'" class="action-copy">{{ job.action.message }}</p>
        <template v-else-if="job.action.kind === 'command'"><pre class="command-copy">{{ job.action.command }}</pre><p class="hint">工作目录：{{ job.action.cwd }} · 超时 {{ job.action.timeoutSeconds }} 秒</p></template>
        <p v-else-if="job.action.kind === 'http'" class="action-copy">GET {{ job.action.url }} · 预期 {{ job.action.expectedStatus }} · 超时 {{ job.action.timeoutSeconds }} 秒</p>
        <p v-else-if="job.action.kind === 'log'" class="action-copy">{{ job.action.path }}<br />字面关键字：{{ job.action.keyword }}</p>
        <p v-if="job.threadId" class="hint">关联会话：{{ chat.threads.find(thread => thread.id === job.threadId)?.title || '关联会话已不存在' }}</p>
        <p v-if="latestRuns.get(job.id)" class="last-result" :class="{ 'failure-text': latestRuns.get(job.id)?.status === 'failed' }">最近执行：{{ statusLabels[latestRuns.get(job.id)!.status] }} · {{ latestRuns.get(job.id)?.summary }}<span v-if="latestRuns.get(job.id)?.exitCode !== undefined"> · 实际退出码 {{ latestRuns.get(job.id)?.exitCode }}</span></p>
        <p v-else class="hint">尚无执行记录</p>
        <footer class="actions"><button type="button" class="chip" :disabled="automations.pendingIds.includes(job.id) || !!automations.storageError" @click="toggleJob(job)">{{ job.enabled ? '暂停' : '启用' }}</button><button type="button" class="chip" :disabled="automations.pendingIds.includes(job.id) || !!automations.activeJobId || !!automations.storageError" :title="job.action.kind === 'command' ? '立即在后台执行此本地命令' : '立即执行一次'" @click="automations.run(job.id)">立即运行</button><button v-if="automations.activeJobId === job.id" type="button" class="chip" :disabled="automations.pendingIds.includes(job.id)" @click="automations.stopJob(job.id)">停止执行</button><button type="button" class="chip" :disabled="editorLoading || automations.pendingIds.includes(job.id) || automations.activeJobId === job.id || !!automations.storageError" @click="openEditor(job)">编辑</button><button v-if="job.action.kind === 'command'" type="button" class="chip" @click="viewChanges(job.action.cwd)">查看代码改动</button><button type="button" class="chip delete-button" :disabled="automations.pendingIds.includes(job.id) || automations.activeJobId === job.id || !!automations.storageError" @click="deleteJob(job)">删除</button></footer>
      </article>
    </section>
    <!-- 真实运行结果及完整有界输出，删除配置后仍可查看。 -->
    <section v-else-if="tab === 'runs'" aria-label="执行记录">
      <p class="section-hint">保留最近 200 条执行。命令输出超出上限时，截断说明会保留在实际输出中。</p>
      <p v-if="!runs.length" class="empty-copy">尚无执行记录。</p>
      <article v-for="run in runs" :key="run.id" class="run-card">
        <header class="card-heading"><h2>{{ run.jobName }}</h2><span class="state" :class="{ 'failure-text': run.status === 'failed', enabled: run.status === 'succeeded' }">{{ statusLabels[run.status] }}</span></header>
        <p class="hint">{{ run.source === 'manual' ? '手动运行' : '计划执行' }} · 开始 {{ formatTime(run.startedAt) }}<span v-if="run.finishedAt"> · 结束 {{ formatTime(run.finishedAt) }}</span><span v-if="run.exitCode !== undefined"> · 实际退出码 {{ run.exitCode }}</span></p>
        <p class="action-copy">{{ run.summary }}</p><details v-if="run.output"><summary>查看执行输出</summary><pre class="run-output">{{ run.output }}</pre></details><p v-else-if="run.status !== 'running'" class="hint">本次执行没有输出。</p>
        <button v-if="commandDirectories.has(run.jobId)" type="button" class="chip changes-button" title="查看该配置当前工作目录的改动" @click="viewRunChanges(run)">查看代码改动</button>
      </article>
    </section>
    <!-- 异常变化和恢复保留通知，只有主动处理才进入会话。 -->
    <section v-else aria-label="自动化收件箱">
      <div class="inbox-toolbar"><div><button type="button" :class="['chip', { on: noticeFilter === 'unread' }]" @click="noticeFilter = 'unread'">未读</button><button type="button" :class="['chip', { on: noticeFilter === 'all' }]" @click="noticeFilter = 'all'">全部</button></div><button type="button" class="chip" :disabled="!automations.unreadCount || automations.pendingIds.includes('notice:all')" @click="automations.markRead('all')">全部标为已读</button></div>
      <p class="section-hint">相同监控异常不重复通知。点击“在会话中处理”会保留已有草稿并追加结果，由你决定是否发送。</p>
      <p v-if="!notices.length" class="empty-copy">{{ noticeFilter === 'unread' ? '暂无未读通知。' : '暂无通知。' }}</p>
      <article v-for="notice in notices" :key="notice.id" class="notice-card" :class="{ unread: !notice.read }"><header class="card-heading"><h2>{{ notice.jobName }}</h2><span class="state" :class="{ 'failure-text': notice.level === 'error', enabled: notice.level === 'recovery' }">{{ levelLabels[notice.level] }}{{ notice.read ? ' · 已读' : ' · 未读' }}</span></header><p class="hint">{{ formatTime(notice.createdAt) }}</p><p class="action-copy">{{ notice.summary }}</p><footer class="actions"><button type="button" class="chip" :disabled="!!openingNoticeId" @click="openNotice(notice)">{{ openingNoticeId === notice.id ? '打开中…' : '在会话中处理' }}</button><button v-if="!notice.read" type="button" class="chip" :disabled="automations.pendingIds.includes(`notice:${notice.id}`)" @click="automations.markRead(notice.id)">标为已读</button></footer></article>
    </section>
    <p v-if="automations.directory" class="storage-location">保存位置：{{ automations.directory }}</p>
  </section>
</template>

<style scoped>
.automation-page { padding-bottom: 20px; } .page-heading, .card-heading, .inbox-toolbar { display: flex; align-items: center; justify-content: space-between; } .page-heading > div { min-width: 0; padding-right: 20px; } .page-heading > button { flex-shrink: 0; } h1 { margin: 0; } .page-intro { color: var(--muted); line-height: 1.7; }
.overview { display: flex; flex-wrap: wrap; margin: 24px 0 10px; } .overview > span { margin: 0 24px 8px 0; font-size: 13px; color: var(--muted); } .overview strong { font-size: 18px; font-weight: 550; color: var(--ink); margin-right: 3px; } .overview .running { color: var(--accent); }
.hint, .section-hint, .job-detail, .storage-location { font-size: 12px; color: var(--muted); line-height: 1.7; overflow-wrap: anywhere; } .section-hint { margin: 18px 0; } .tabs { display: flex; margin-top: 24px; border-bottom: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); } .tabs button { margin-right: 24px; padding: 12px 0; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--muted); font-size: 13px; } .tabs button.active { border-bottom-color: var(--ink); color: var(--ink); } .tabs button > span { margin-left: 5px; color: var(--accent); }
.job-card, .run-card, .notice-card { margin-top: 16px; padding: 18px 20px; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 14px; background: var(--surface); min-width: 0; } .card-heading { align-items: flex-start; } .card-heading h2 { display: inline; margin: 0; font-size: 15px; font-weight: 550; overflow-wrap: anywhere; } .card-heading > div { min-width: 0; } .type-label { display: inline-block; margin-left: 12px; font-size: 11px; color: var(--muted); } .state { margin-left: 14px; flex-shrink: 0; font-size: 12px; color: var(--muted); } .state.enabled { color: var(--accent); } .failure-text, .state.failure-text { color: var(--danger); } .action-copy { font-size: 13px; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; } .last-result { font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.actions { display: flex; flex-wrap: wrap; justify-content: flex-end; margin: 16px -4px -4px; } .actions > button { margin: 4px; } .delete-button { color: var(--danger); } .command-copy, .run-output { padding: 12px; margin: 12px 0; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 10px; background: var(--surface-2); font-size: 12px; line-height: 1.7; white-space: pre-wrap; overflow-wrap: anywhere; } .run-output { max-height: 480px; overflow: auto; } details { margin-top: 14px; } summary { font-size: 12px; color: var(--muted); cursor: pointer; } .changes-button { margin-top: 14px; }
.inbox-toolbar { margin-top: 18px; flex-wrap: wrap; } .inbox-toolbar button { margin-bottom: 6px; } .inbox-toolbar > div > button + button { margin-left: 8px; } .notice-card.unread { border-left: 3px solid color-mix(in srgb, var(--ink) 40%, transparent); } .empty-copy { padding: 24px 8px; font-size: 13px; color: var(--muted); line-height: 1.8; text-align: center; } .error-panel { margin: 18px 0; padding: 16px; border: 1px solid color-mix(in srgb, var(--danger) 35%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--danger) 6%, transparent); } .error-panel p { margin: 0 0 12px; color: var(--danger); font-size: 13px; overflow-wrap: anywhere; } .storage-location { margin-top: 24px; } button:disabled { opacity: .5; cursor: not-allowed; }
@media (max-width: 620px) { .page-heading { display: block; } .page-heading > div { padding-right: 0; } .page-heading > button { margin-top: 16px; } .overview > span { margin-right: 16px; } .tabs button { margin-right: 18px; font-size: 12px; } .job-card, .run-card, .notice-card { padding: 16px; } .type-label { display: block; margin: 6px 0 0; } .card-heading { flex-wrap: wrap; } .card-heading .state { margin: 6px 0 0 12px; } .inbox-toolbar { align-items: flex-start; } }
</style>
