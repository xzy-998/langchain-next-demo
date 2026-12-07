<script setup lang="ts">
import { computed, ref } from "vue";
import type { AutomationAction, AutomationInput, AutomationJob } from "../../../../../../src/automations/automation-types";
import { useAutomationsStore } from "../../../stores/automations";
import { useChatStore } from "../../../stores/chat";

const automations = useAutomationsStore();
const chat = useChatStore();
const emit = defineEmits<{ saved: [] }>();
const visible = ref(false);
const editingId = ref("");
const form = ref<AutomationInput>({ name: "", enabled: false, schedule: { kind: "interval", minutes: 5 }, action: { kind: "reminder", message: "" } });
const at = ref("");
const threadId = ref("");
const validationError = ref("");
const saving = ref(false);

// 监控只支持间隔检查，一次执行仅供提醒和本地命令使用。
const isMonitor = computed(() => form.value.action.kind === "http" || form.value.action.kind === "log");
// 会话列表来自已保存缓存，不自动选中当前会话或猜测关联关系。
const threads = computed(() => chat.threads);

// datetime-local 使用本地时间，避免 UTC 格式导致编辑时偏移时区。
function localDateTime(timestamp: number) {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 父页面先赋值再打开，复制配置以免取消编辑时改动已保存数据。
function setJob(job?: AutomationJob) {
  if (saving.value) return false;
  editingId.value = job?.id || "";
  form.value = job ? { name: job.name, enabled: job.enabled, schedule: { ...job.schedule }, action: { ...job.action } } : { name: "", enabled: false, schedule: { kind: "interval", minutes: 5 }, action: { kind: "reminder", message: "" } };
  at.value = job?.schedule.kind === "once" ? localDateTime(job.schedule.at) : "";
  threadId.value = job?.threadId || "";
  validationError.value = "";
  return true;
}

// 配置已经赋值且实例挂载后再显示，避免异步组件就绪前操作表单。
function open() { visible.value = true; }

// 用户切换动作时仅初始化该动作必需字段，不保留其他类型的无关配置。
function setAction(event: Event) {
  const kind = (event.target as HTMLSelectElement).value as AutomationAction["kind"];
  if (kind === "command") form.value.action = { kind, command: "", cwd: "", timeoutSeconds: 60 };
  else if (kind === "http") form.value.action = { kind, url: "", expectedStatus: 200, timeoutSeconds: 30 };
  else if (kind === "log") form.value.action = { kind, path: "", keyword: "" };
  else form.value.action = { kind: "reminder", message: "" };
  if (isMonitor.value && form.value.schedule.kind === "once") form.value.schedule = { kind: "interval", minutes: 5 };
}

// 切换计划只保留对应字段，一次执行时间由 datetime-local 显式输入。
function setSchedule(event: Event) {
  form.value.schedule = (event.target as HTMLSelectElement).value === "once" ? { kind: "once", at: 0 } : { kind: "interval", minutes: 5 };
}

// 同时接受 Windows 盘符、UNC 和 POSIX 绝对路径，不把相对路径交给后台命令。
function isAbsolutePath(value: string) { return /^(?:[a-zA-Z]:[\\/]|\\\\[^\\]+\\[^\\]+|\/)/.test(value); }

// 校验本地输入并提交，失败时保持表单和全部原输入供用户重试。
async function save(enabled: boolean) {
  if (saving.value) return;
  validationError.value = "";
  if (!form.value.name.trim()) { validationError.value = "请填写配置名称"; return; }
  const schedule = form.value.schedule.kind === "once" ? { kind: "once" as const, at: new Date(at.value).getTime() } : { ...form.value.schedule };
  if (schedule.kind === "once" && (!Number.isFinite(schedule.at) || schedule.at <= 0)) { validationError.value = "请选择有效的执行时间"; return; }
  if (schedule.kind === "interval" && (!Number.isInteger(schedule.minutes) || schedule.minutes < 1 || schedule.minutes > 10080)) { validationError.value = "检查间隔必须是 1～10080 分钟的整数"; return; }
  const action = { ...form.value.action };
  // 提醒及命令必需用户输入内容；本地命令必须明确工作目录和执行超时。
  if (action.kind === "reminder" && !action.message.trim()) { validationError.value = "请填写提醒内容"; return; }
  if (action.kind === "command" && (!action.command.trim() || !isAbsolutePath(action.cwd.trim()))) { validationError.value = "请填写命令和绝对工作目录"; return; }
  if ((action.kind === "command" || action.kind === "http") && (!Number.isInteger(action.timeoutSeconds) || action.timeoutSeconds < 1 || action.timeoutSeconds > 300)) { validationError.value = "超时必须是 1～300 秒的整数"; return; }
  // HTTP 仅检查无凭据的 HTTP(S) URL 和明确预期状态，监控始终按间隔执行。
  if (action.kind === "http") {
    try {
      const url = new URL(action.url);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error();
    } catch { validationError.value = "请填写不含用户名和密码的 HTTP 或 HTTPS URL"; return; }
    if (!Number.isInteger(action.expectedStatus) || action.expectedStatus < 100 || action.expectedStatus > 599) { validationError.value = "预期状态码必须是 100～599 的整数"; return; }
  }
  // 日志关键字按字面内容匹配，保留用户输入空格，不把它解释为正则表达式。
  if (action.kind === "log" && (!isAbsolutePath(action.path.trim()) || !action.keyword)) { validationError.value = "请填写日志绝对路径和字面关键字"; return; }
  if (isMonitor.value && schedule.kind !== "interval") { validationError.value = "后台监控只能按间隔检查"; return; }
  if (threadId.value && !threads.value.some(thread => thread.id === threadId.value)) { validationError.value = "关联会话已不存在，请重新选择或取消关联"; return; }
  if (action.kind === "command") action.cwd = action.cwd.trim();
  if (action.kind === "log") action.path = action.path.trim();
  saving.value = true;
  try {
    const saved = await automations.save({ name: form.value.name.trim(), enabled, schedule, action, ...(threadId.value ? { threadId: threadId.value } : {}) }, editingId.value || undefined);
    if (saved) { visible.value = false; emit("saved"); }
  } finally { saving.value = false; }
}

defineExpose({ setJob, open });
</script>

<template>
  <!-- 页面专用编辑表单：默认保存为暂停，启用必须明确点击独立按钮。 -->
  <section v-if="visible" class="automation-editor" aria-labelledby="automation-editor-title">
    <header><h2 id="automation-editor-title">{{ editingId ? '编辑配置' : '新建自动化' }}</h2><button type="button" class="chip" :disabled="saving" @click="visible = false">取消</button></header>
    <form @submit.prevent="save(false)">
      <fieldset :disabled="saving">
        <label>名称<el-input v-model="form.name" placeholder="例如：检查本地服务" maxlength="100" /></label>
        <div class="form-row">
          <label>执行内容<select :value="form.action.kind" @change="setAction"><option value="reminder">提醒</option><option value="command">本地命令</option><option value="http">HTTP 状态监控</option><option value="log">日志关键字监控</option></select></label>
          <label>执行计划<select :value="form.schedule.kind" @change="setSchedule"><option value="interval">按间隔重复</option><option v-if="!isMonitor" value="once">指定时间一次执行</option></select></label>
        </div>
        <label v-if="form.schedule.kind === 'interval'">间隔（分钟，1～10080）<input v-model.number="form.schedule.minutes" type="number" min="1" max="10080" step="1" required /></label>
        <label v-else>执行时间（本地时间）<input v-model="at" type="datetime-local" required /></label>
        <!-- 动作字段严格按当前动作类型绑定。 -->
        <label v-if="form.action.kind === 'reminder'">提醒内容<el-input v-model="form.action.message" type="textarea" :rows="3" placeholder="到时写入收件箱的内容" /></label>
        <template v-else-if="form.action.kind === 'command'">
          <label>本地命令<el-input v-model="form.action.command" type="textarea" :rows="3" placeholder="填写要按计划执行的完整命令" /></label>
          <label>绝对工作目录<el-input v-model="form.action.cwd" placeholder="例如：D:\projects\my-app" /></label>
          <label>超时（秒，1～300）<input v-model.number="form.action.timeoutSeconds" type="number" min="1" max="300" step="1" required /></label>
        </template>
        <template v-else-if="form.action.kind === 'http'">
          <label>HTTP / HTTPS URL<el-input v-model="form.action.url" placeholder="不含用户名和密码的完整 URL" /></label>
          <div class="form-row"><label>预期状态码<input v-model.number="form.action.expectedStatus" type="number" min="100" max="599" step="1" required /></label><label>超时（秒）<input v-model.number="form.action.timeoutSeconds" type="number" min="1" max="300" step="1" required /></label></div>
          <p class="hint">仅发送 GET，不跟随重定向；首次异常、异常变化和恢复进入收件箱。</p>
        </template>
        <template v-else-if="form.action.kind === 'log'">
          <label>日志绝对路径<el-input v-model="form.action.path" placeholder="例如：D:\logs\app.log" /></label>
          <label>字面关键字<el-input v-model="form.action.keyword" placeholder="按原文匹配，不使用正则表达式" /></label>
          <p class="hint">首次检查从文件末尾开始，只检查后续新增内容；读取异常和恢复会通知。</p>
        </template>
        <label>关联已有会话（可选）<select v-model="threadId"><option value="">不关联；处理通知时新建普通会话</option><option v-for="thread in threads" :key="thread.id" :value="thread.id">{{ thread.workflow ? 'AI 协作 · ' : '' }}{{ thread.title }}{{ thread.archived ? '（已归档）' : '' }}</option></select></label>
      </fieldset>
      <p v-if="validationError || automations.operationError" class="failure-text" role="alert">{{ validationError || automations.operationError }}，请检查后重试。</p>
      <p v-if="form.action.kind === 'command'" class="command-warning">点击“保存并启用”后，后台会按计划自动执行上方本地命令；无需再次审批，也不会调用模型。</p>
      <p class="hint">退出应用或停止后端期间不执行；重启后每个过期计划至多补一次。配置正在执行时，请先停止再编辑。</p>
      <footer><button type="submit" class="chip" :disabled="saving">{{ saving ? '保存中…' : '保存为暂停' }}</button><button type="button" class="rail-new" :disabled="saving" @click="save(true)">保存并启用</button></footer>
    </form>
  </section>
</template>

<style scoped>
.automation-editor { padding: 20px 24px; margin: 22px 0; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 14px; background: var(--surface); }
header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; } h2 { margin: 0; font-size: 16px; font-weight: 600; }
fieldset { min-width: 0; padding: 0; margin: 0; border: 0; } label { display: block; margin-bottom: 16px; font-size: 13px; } label > :deep(.el-input), label > :deep(.el-textarea), label > input, label > select { display: block; width: 100%; margin-top: 8px; }
input, select { min-width: 0; height: 36px; padding: 6px 10px; color: var(--ink); background: var(--surface); border: 1px solid color-mix(in srgb, var(--ink) 12%, transparent); border-radius: 10px; font: inherit; color-scheme: light dark; }
.form-row { display: flex; } .form-row > label { flex: 1; min-width: 0; } .form-row > label + label { margin-left: 16px; }
.hint { color: var(--muted); font-size: 12px; line-height: 1.7; } .failure-text { color: var(--danger); font-size: 13px; } .command-warning { padding: 12px; border: 0; border-radius: 10px; background: color-mix(in srgb, var(--warn) 8%, transparent); font-size: 13px; line-height: 1.7; }
footer { display: flex; align-items: center; justify-content: flex-end; margin-top: 20px; } footer > button + button { margin-left: 8px; } button:disabled { opacity: .5; cursor: not-allowed; }
@media (max-width: 620px) { .automation-editor { padding: 16px; } .form-row { display: block; } .form-row > label + label { margin-left: 0; } footer { flex-wrap: wrap; } footer > button { margin-bottom: 8px; } }
</style>
