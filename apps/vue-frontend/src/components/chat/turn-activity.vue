<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useChatStore } from "../../stores/chat";
import { toolActionSummary, formatToolDuration } from "../../lib/tool-display";

const chat = useChatStore();

const runningTool = computed(() => chat.runningTool);
const toolLabel = computed(() => {
  const tool = runningTool.value;
  if (!tool || !tool.title) return "";
  return toolActionSummary(tool) || tool.title;
});

// 分派模式：显示正在干活的子智能体任务标题。
const runningSubtask = computed(() => {
  const dispatch = chat.activeDispatch;
  const sub = dispatch?.subtasks?.find((item) => item.status === "running");
  return sub ? `${sub.role} · ${sub.title}` : "";
});

const activityText = computed(() => runningSubtask.value || toolLabel.value || "正在思考");

// 任务运行期间每秒刷新当前时间，累计用时持续增长；结束后停止计时。
const nowTick = ref(Date.now());
let timer: ReturnType<typeof setInterval> | undefined;
watch(() => chat.loading, (loading) => {
  if (loading) {
    nowTick.value = Date.now();
    if (!timer) timer = setInterval(() => { nowTick.value = Date.now(); }, 1000);
  } else if (timer) {
    clearInterval(timer);
    timer = undefined;
  }
}, { immediate: true });
onUnmounted(() => { if (timer) clearInterval(timer); });

// 任务累计用时按分钟秒格式展示，起点取当前回合实际开始时间，长任务更易读。
const elapsedText = computed(() => formatToolDuration(chat.activeTurnStartedAt ? Math.max(0, nowTick.value - chat.activeTurnStartedAt) : 0));

const tokenText = computed(() => {
  const output = chat.usage?.output || 0;
  if (!output) return "";
  return output >= 1000 ? `${(output / 1000).toFixed(1)}k tokens` : `${output} tokens`;
});
</script>

<template>
  <!-- 聊天框上方的实时改动进度：当前工具/子智能体、耗时与 token，点击打开任务侧栏。 -->
  <div v-if="chat.loading" class="turn-activity">
    <span class="ta-spin" aria-hidden="true"></span>
    <span class="ta-text">{{ activityText }}</span>
    <span class="ta-meta">任务累计用时 {{ elapsedText }}<template v-if="tokenText"> · {{ tokenText }}</template></span>
    <button type="button" class="ta-open" @click="chat.toggleInspector()">任务</button>
  </div>
</template>

<style scoped>
.turn-activity {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 720px;
  margin: 0 auto 8px;
  padding: 0 6px;
  font-size: 12.5px;
  color: var(--muted);
}
.ta-spin {
  width: 12px;
  height: 12px;
  flex: 0 0 12px;
  border: 2px solid color-mix(in srgb, var(--ink) 15%, transparent);
  border-top-color: var(--ink);
  border-radius: 50%;
  animation: ta-rotate 0.9s linear infinite;
}
@keyframes ta-rotate { to { transform: rotate(360deg); } }
.ta-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
  background: linear-gradient(90deg, var(--muted) 0%, var(--ink) 50%, var(--muted) 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: ta-shimmer 2.4s ease infinite;
}
@keyframes ta-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
.ta-meta { flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.ta-open {
  flex: 0 0 auto;
  margin-left: auto;
  border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  border-radius: 999px;
  padding: 2px 10px;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
}
.ta-open:hover { color: var(--ink); border-color: color-mix(in srgb, var(--ink) 30%, transparent); }
</style>
