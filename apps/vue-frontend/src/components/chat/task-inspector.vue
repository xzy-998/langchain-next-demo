<script setup lang="ts">
import { Box, Cpu, Document, Flag, FolderOpened, Odometer, Tools } from "@element-plus/icons-vue";
import { computed } from "vue";
import { useChatStore } from "../../stores/chat";
import { attachmentSummary, TOOL_STATUS_LABELS, SUBTASK_STATUS_LABELS } from "../../lib/chat-types";
import type { DispatchSubtaskView } from "../../lib/chat-types";
import { toolActionSummary } from "../../lib/tool-display";
import { formatPercent, formatUsageDuration, localDateKey, previousLocalDateKey, summarizeUsageDay } from "../../lib/usage-stats";

const chat = useChatStore();

// 嵌入右侧栏时不重复显示自身的标题与收起按钮，由外层工具栏统一控制。
const props = defineProps<{ embedded?: boolean }>();

function formatCount(value: number) {
  return value.toLocaleString("zh-CN");
}

// 工作区权限一句话说明：按档位描述哪些动作需要确认。
const permissionHint = computed(() => ({
  request: "写入和命令需要确认",
  autoEdits: "写入自动放行，命令需要确认",
  automatic: "自动放行已授权的操作",
  full: "全部操作不再询问",
}[chat.permission] || `权限 ${chat.permission}`));

// 任务侧栏展示与聊天区一致的实时进度文案与进度条。
const progressView = computed(() => chat.turnProgressView);

// 提示词缓存命中率：已缓存输入占总输入百分比，没有输入用量时不显示。
const cacheRate = computed(() => {
  const usage = chat.usage;
  if (!usage?.input) return null;
  return Math.min(100, Math.round(((usage.cached || 0) / usage.input) * 100));
});

// 今日用量速览：读取按本地日期持久化的统计，回合结束写入后自动刷新。
const dailyUsage = computed(() => {
  const now = Date.now();
  return {
    today: summarizeUsageDay(chat.usageStats[localDateKey(now)]),
    yesterday: summarizeUsageDay(chat.usageStats[previousLocalDateKey(now)]),
  };
});

// 分派进度：已到终态（完成/失败/跳过）的子任务数。
const dispatchProgress = computed(() => {
  const subtasks = chat.activeDispatch?.subtasks || [];
  const done = subtasks.filter((item) => ["completed", "failed", "skipped"].includes(item.status)).length;
  return `${done}/${subtasks.length}`;
});

// 待用户确认的工具调用数量：任务栏和顶栏侧栏按钮上给出红点提醒。
const pendingCount = computed(() => chat.thread.items.filter((item) => item.kind === "tool" && item.text === "pending").length);

// 队列插件开关：关闭后隐藏残留排队草稿和排队快捷键提示。
const queueEnabled = computed(() => chat.pluginEnabled("queue"));
const queuedItems = computed(() => (queueEnabled.value ? chat.thread.queued : []));

function basename(path: string) {
  const normalized = path.replace(/\\/g, "/");
  return normalized.split("/").pop() || path;
}

function dirname(path: string) {
  const normalized = path.replace(/\\/g, "/");
  const parts = normalized.split("/");
  parts.pop();
  return parts.join("/");
}

function outputTail(text?: string) {
  if (!text) return "";
  const lines = text.trim().split("\n");
  return lines.length > 2 ? `…${lines.slice(-2).join(" / ")}` : text.trim();
}
</script>

<template>
  <aside class="task-inspector" :class="{ embedded: props.embedded }" aria-label="任务侧栏">
    <header v-if="!props.embedded">
      <strong>任务</strong>
      <span v-if="pendingCount" class="ti-pending">{{ pendingCount }} 项待确认</span>
      <button type="button" class="ghost" @click="chat.toggleInspector()">收起</button>
    </header>

    <section v-if="chat.loading" data-tone="amber">
      <h2><el-icon><Odometer /></el-icon> 当前进度</h2>
      <p class="ti-progress-title">{{ progressView.title }}</p>
      <p class="ti-progress-detail">{{ progressView.detail }}</p>
      <p v-if="progressView.counters.length" class="ti-progress-counters">{{ progressView.counters.join(" · ") }}</p>
      <div
        v-if="progressView.percent !== null"
        class="ti-progress"
        role="progressbar"
        :aria-valuenow="progressView.percent"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`当前进度 ${progressView.percent}%`"
      >
        <span :style="{ width: `${progressView.percent}%` }"></span>
      </div>
    </section>

    <section data-tone="cyan">
      <h2><el-icon><Flag /></el-icon> 计划</h2>
      <ol v-if="chat.latestPlan?.plan?.length">
        <li v-for="(step, index) in chat.latestPlan.plan" :key="index" :class="step.status">
          <span class="plan-mark">{{ step.status === "completed" ? "✓" : step.status === "inProgress" ? "…" : "○" }}</span>
          {{ step.step }}
        </li>
      </ol>
      <p v-else class="muted">还没有计划。切到 plan 模式或让模型调用 update_plan。</p>
    </section>

    <section v-if="chat.loading || chat.canResume || queuedItems.length" data-tone="rose">
      <h2><el-icon><Tools /></el-icon> 回合控制</h2>
      <p v-if="chat.loading" class="muted">{{ queueEnabled ? "正在生成。Esc 中断，Enter 排队，Ctrl+Enter 立即发送。" : "正在生成。Esc 中断。" }}</p>
      <p v-else-if="chat.canResume" class="muted">回复已中断，可以继续执行这一轮。</p>
      <ul v-if="queuedItems.length" class="tool-list">
        <li v-for="item in queuedItems" :key="item.id">
          <strong>{{ attachmentSummary(item.content, item.images) }}</strong>
          <span>排队中</span>
        </li>
      </ul>
      <p v-else-if="queueEnabled && !chat.loading" class="muted">队列是空的。</p>
      <button v-if="chat.loading" type="button" class="chip" @click="chat.stopGeneration()">中断</button>
      <button v-else-if="chat.canResume" type="button" class="chip on" @click="chat.resumeGeneration()">继续执行</button>
    </section>

    <section data-tone="amber">
      <h2><el-icon><Tools /></el-icon> 工具与轨迹</h2>
      <ul v-if="chat.latestTools.length" class="tool-list">
        <li v-for="item in chat.latestTools" :key="item.id">
          <strong>{{ toolActionSummary(item) }}</strong>
          <span>{{ TOOL_STATUS_LABELS[item.text] || item.text }}</span>
        </li>
      </ul>
      <p v-else class="muted">本回合还没有工具调用。</p>
    </section>

    <section v-if="chat.activeDispatch" data-tone="violet">
      <h2><el-icon><Cpu /></el-icon> 子智能体<span class="head-meta">{{ dispatchProgress }}</span></h2>
      <ul class="sub-list">
        <li v-for="sub in chat.activeDispatch.subtasks" :key="sub.id" :class="sub.status">
          <span class="sub-dot" aria-hidden="true"></span>
          <div class="sub-body">
            <p class="sub-title"><strong>{{ sub.role }}</strong>{{ sub.title }}</p>
            <p v-if="sub.output" class="sub-output">{{ outputTail(sub.output) }}</p>
            <p v-else-if="sub.error" class="sub-output error">{{ sub.error }}</p>
          </div>
          <span class="sub-status">{{ SUBTASK_STATUS_LABELS[sub.status] }}</span>
        </li>
      </ul>
    </section>

    <section v-if="chat.changedFiles.length" data-tone="sky">
      <h2><el-icon><Document /></el-icon> 改动文件<span class="head-meta">{{ chat.changedFiles.length }}</span></h2>
      <ul class="file-list">
        <li v-for="entry in chat.changedFiles" :key="entry.path" :class="entry.status">
          <span class="file-dot" aria-hidden="true"></span>
          <div class="file-body">
            <p class="file-name" :title="entry.path">{{ basename(entry.path) }}</p>
            <p class="file-dir">{{ dirname(entry.path) || entry.path }}</p>
          </div>
          <span class="file-status">{{ TOOL_STATUS_LABELS[entry.status] || entry.status }}</span>
        </li>
      </ul>
    </section>

    <section v-if="chat.isElectron" data-tone="sky">
      <h2><el-icon><Box /></el-icon> 产物</h2>
      <p class="muted">Diff、PDF 和文件预览已作为侧栏能力预留，工作区接入后在这里打开。</p>
    </section>

    <section data-tone="violet">
      <h2><el-icon><Odometer /></el-icon> 用量</h2>
      <div v-if="chat.usage" class="usage-stats">
        <div>
          <span>输入</span>
          <strong>{{ formatCount(chat.usage.input) }}</strong>
        </div>
        <div>
          <span>缓存</span>
          <strong>{{ formatCount(chat.usage.cached) }}</strong>
        </div>
        <div>
          <span>输出</span>
          <strong>{{ formatCount(chat.usage.output) }}</strong>
        </div>
      </div>
      <p v-if="cacheRate !== null" class="usage-cache-rate" :title="`已缓存 ${formatCount(chat.usage?.cached || 0)} / 输入 ${formatCount(chat.usage?.input || 0)}`">
        缓存命中率 <strong>{{ cacheRate }}%</strong>
      </p>
      <p v-else class="muted">发送一轮后显示 token。</p>
      <p v-if="dailyUsage.today" class="usage-daily-line" :title="dailyUsage.yesterday ? `昨日 ${dailyUsage.yesterday.turns} 回合` : '暂无昨日数据'">
        今日 {{ dailyUsage.today.turns }} 回合 · 缓存 {{ formatPercent(dailyUsage.today.cacheHitRate) }} · 平均 {{ formatUsageDuration(dailyUsage.today.avgTurnMs) }}
      </p>
      <div class="context-meter">
        <div class="context-meter-head">
          <span>上下文</span>
          <strong>{{ chat.contextPercent }}%</strong>
        </div>
        <div class="context-meter-bar" :style="{ '--pct': `${Math.min(100, chat.contextPercent)}%` }"><i /></div>
      </div>
    </section>

    <section v-if="chat.isElectron" data-tone="mint">
      <h2><el-icon><FolderOpened /></el-icon> 工作区</h2>
      <p class="workspace-path">{{ chat.workspace.available ? chat.workspace.cwd || "已接入" : "未接入" }}</p>
      <p class="muted">{{ chat.workspace.available ? permissionHint : (chat.workspace.hint || "等待后端或宿主接入") }}</p>
    </section>
  </aside>
</template>

<style scoped>
/* 任务侧栏：细滚动条 + 吸顶标题栏，区块统一为轻量卡片，层级由边框、留白与状态色区分。 */
.task-inspector {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ink) 18%, transparent) transparent;
  overscroll-behavior: contain;
}
/* 嵌入右侧工具栏后占满窗格：去掉自身固定宽度、左边框与背景，由外层工具栏提供外壳样式。 */
.task-inspector.embedded {
  display: flex;
  width: 100%;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 12px 12px 20px;
  border-left: 0;
  background: transparent;
}
.task-inspector::-webkit-scrollbar { width: 8px; }
.task-inspector::-webkit-scrollbar-track { background: transparent; }
.task-inspector::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 18%, transparent);
  background-clip: content-box;
}
.task-inspector::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--ink) 32%, transparent); background-clip: content-box; }

/* 标题栏保持正常文档流并与下方卡片左右对齐，避免滚动时遮挡或透出下方卡片。 */
.task-inspector header {
  position: static;
  flex: 0 0 auto;
  margin: 0;
  padding: 0 4px 2px;
  border: 0;
  background: transparent;
}
.task-inspector header strong { color: var(--ink); font-size: 15px; font-weight: 650; letter-spacing: 0.01em; }
.task-inspector .ghost {
  padding: 3px 10px;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.5;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}
.task-inspector .ghost:hover { border-color: color-mix(in srgb, var(--ink) 22%, var(--line)); background: var(--bg-2); color: var(--ink); }

/* 区块卡片：细边框与柔和阴影分层，内容保持自然高度由侧栏统一滚动。 */
.task-inspector section {
  padding: 13px 14px 14px;
  border: 1px solid color-mix(in srgb, var(--line) 82%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, var(--surface) 94%, var(--bg-2));
  box-shadow: 0 1px 2px color-mix(in srgb, var(--ink) 4%, transparent), 0 8px 18px color-mix(in srgb, var(--ink) 4%, transparent);
}
.task-inspector section::before { content: none; }
.task-inspector section[data-tone="violet"] { --tile: var(--accent); }
.task-inspector section[data-tone="cyan"] { --tile: var(--accent-2); }
.task-inspector section[data-tone="rose"] { --tile: var(--danger); }
.task-inspector section[data-tone="amber"] { --tile: var(--warn); }
.task-inspector section[data-tone="mint"] { --tile: var(--ok); }
.task-inspector section[data-tone="sky"] { --tile: #0284c7; }
html[data-theme="dark"] .task-inspector section[data-tone="sky"] { --tile: #7dd3fc; }

.task-inspector h2 {
  margin: 0 0 10px;
  color: var(--muted);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.task-inspector h2 .el-icon {
  width: 22px;
  height: 22px;
  flex: 0 0 22px;
  border-radius: 7px;
  background: color-mix(in srgb, var(--tile, var(--accent-2)) 13%, transparent);
  color: var(--tile, var(--accent-2));
  font-size: 12px;
}
.head-meta {
  margin-left: auto;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--bg-2);
  color: var(--muted);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0;
  font-variant-numeric: tabular-nums;
}

.task-inspector p, .task-inspector ol, .task-inspector ul { margin: 0; }
.task-inspector .ti-progress-title { color: var(--ink); font-size: 13px; font-weight: 600; line-height: 1.45; }
.task-inspector .ti-progress-detail { margin-top: 4px; color: var(--muted); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.task-inspector .ti-progress-counters { margin-top: 7px; color: var(--muted); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.task-inspector .ti-progress {
  height: 5px;
  margin-top: 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 8%, transparent);
  overflow: hidden;
}
.task-inspector .ti-progress > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--tile, var(--accent-2));
  transition: width 0.25s ease;
}

.task-inspector ol { padding: 0; list-style: none; }
.task-inspector ol li { display: flex; align-items: flex-start; padding: 4px 0; color: var(--ink); line-height: 1.55; }
.task-inspector ol li + li { margin-top: 1px; }
.task-inspector .plan-mark { width: 1.3em; flex: 0 0 1.3em; color: var(--muted); font-weight: 700; }
.task-inspector ol li.inProgress { color: var(--ink); font-weight: 600; }
.task-inspector ol li.inProgress .plan-mark { color: var(--tile, var(--accent-2)); }
.task-inspector ol li.completed { color: var(--muted); }
.task-inspector ol li.completed .plan-mark { color: var(--ok); }
.task-inspector .muted { color: var(--muted); font-size: 12px; line-height: 1.55; }
.task-inspector section > .chip {
  display: flex;
  width: fit-content;
  margin: 10px 0 0 auto;
  padding: 4px 12px;
  border: 1px solid color-mix(in srgb, var(--line) 90%, transparent);
  border-radius: 999px;
  background: var(--bg-2);
  color: var(--ink);
  font-size: 12px;
  cursor: pointer;
}
.task-inspector section > .chip:hover { border-color: color-mix(in srgb, var(--ink) 24%, var(--line)); }
.task-inspector .chip.on { border-color: transparent; background: var(--ink); color: var(--bg); }

/* 列表行：统一圆角浅底，工具与子智能体状态使用轻量色彩提示。 */
.tool-list { margin: 0; padding: 0; list-style: none; }
.tool-list li {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0;
  padding: 6px 8px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--bg-2) 75%, transparent);
  font-size: 12px;
}
.tool-list li + li { margin-top: 6px; }
.tool-list li strong { min-width: 0; color: var(--ink); font-weight: 500; overflow-wrap: anywhere; }
.tool-list li span { flex: 0 0 auto; margin-left: 8px; color: var(--muted); }

.sub-list, .file-list { display: block; }
.sub-list li, .file-list li {
  display: flex;
  align-items: flex-start;
  padding: 8px 9px;
  border: 1px solid color-mix(in srgb, var(--line) 66%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg-2) 68%, var(--surface));
}
.sub-list li + li, .file-list li + li { margin-top: 6px; }
.sub-list li.running { border-color: color-mix(in srgb, var(--warn) 36%, var(--line)); background: color-mix(in srgb, var(--warn) 5%, var(--surface)); }
.sub-list li.failed { border-color: color-mix(in srgb, var(--danger) 36%, var(--line)); }
.sub-dot, .file-dot {
  flex: 0 0 7px;
  width: 7px;
  height: 7px;
  margin-top: 6px;
  margin-right: 8px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--ink) 25%, transparent);
}
.sub-dot.running, .file-dot.running { background: color-mix(in srgb, var(--warn, #d97706) 80%, var(--ink)); animation: pulse 1.2s ease infinite; }
.sub-dot.completed, .file-dot.completed { background: var(--ok); }
.sub-dot.failed, .file-dot.error { background: var(--danger); }
.sub-dot.skipped, .file-dot.blocked { background: color-mix(in srgb, var(--ink) 18%, transparent); }
@keyframes pulse { 50% { opacity: 0.35; } }
.sub-body, .file-body { min-width: 0; flex: 1; }
.sub-title { margin: 0; font-size: 12px; color: var(--muted); line-height: 1.5; overflow-wrap: anywhere; }
.sub-title strong { margin-right: 5px; color: var(--ink); font-size: 12px; font-weight: 600; }
.sub-output { margin: 3px 0 0; font-size: 11.5px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sub-output.error { color: var(--danger); }
.sub-status, .file-status {
  flex: 0 0 auto;
  margin-left: 8px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bg-2);
  color: var(--muted);
  font-size: 10.5px;
  line-height: 1.55;
  white-space: nowrap;
}
li.running .sub-status, li.running .file-status { background: color-mix(in srgb, var(--warn) 14%, var(--surface)); color: var(--warn); }
li.completed .sub-status, li.completed .file-status { background: color-mix(in srgb, var(--ok) 12%, var(--surface)); color: var(--ok); }
li.failed .sub-status, li.error .file-status { background: color-mix(in srgb, var(--danger) 12%, var(--surface)); color: var(--danger); }
.file-name { margin: 0; font-size: 12px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file-dir { margin: 2px 0 0; font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* 用量：三格统计卡片 + 上下文进度条。 */
.usage-stats { display: flex; margin-bottom: 10px; }
.usage-stats div {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  padding: 7px 9px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg-2) 78%, transparent);
}
.usage-stats div + div { margin-left: 6px; }
.usage-stats span { color: var(--muted); font-size: 10.5px; }
.usage-stats strong {
  margin-top: 1px;
  color: var(--ink);
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.task-inspector .usage-cache-rate {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 0 0 8px;
  color: var(--muted);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}
.task-inspector .usage-cache-rate strong { color: var(--ink); font-weight: 600; }
.task-inspector .usage-daily-line {
  margin: 0 0 10px;
  padding: 6px 8px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--bg-2) 62%, transparent);
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
.task-inspector .usage-cache-rate + .usage-daily-line { margin-top: 0; }
.context-meter { display: block; }
.context-meter-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 6px; font-size: 11.5px; }
.context-meter-head span { color: var(--muted); }
.context-meter-head strong { color: var(--ink); font-variant-numeric: tabular-nums; }
.context-meter-bar { height: 6px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--ink) 8%, transparent); }
.context-meter-bar i { display: block; width: var(--pct); height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent-2), var(--accent)); }

.workspace-path {
  margin: 0 0 7px;
  padding: 7px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--bg-2) 78%, transparent);
  color: var(--ink);
  font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
</style>
