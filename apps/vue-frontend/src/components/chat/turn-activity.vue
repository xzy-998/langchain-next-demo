<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useChatStore } from "../../stores/chat";
import { formatToolDuration } from "../../lib/tool-display";

const chat = useChatStore();

// 进度视图与时间线等待气泡、任务侧栏共用，展示当前轮次、阶段、工具/子任务计数与确定性进度。
const progressView = computed(() => chat.turnProgressView);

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

// 提示词缓存命中率：已缓存输入 / 总输入，直观反馈缓存优化效果。
const usageText = computed(() => {
  const usage = chat.usage;
  const parts: string[] = [];
  if (tokenText.value) parts.push(tokenText.value);
  if (usage?.input) parts.push(`缓存 ${Math.min(100, Math.round(((usage.cached || 0) / usage.input) * 100))}%`);
  return parts.join(" · ");
});
</script>

<template>
  <!-- 聊天框上方的实时进度：当前阶段与活动、累计用时/token、确定进度条，点击打开任务侧栏。 -->
  <div v-if="chat.loading" class="turn-activity" role="status" aria-live="polite">
    <span class="ta-spin" aria-hidden="true"></span>
    <div class="ta-body">
      <div class="ta-line">
        <span class="ta-text">{{ progressView.title }}</span>
        <span class="ta-meta">任务累计用时 {{ elapsedText }}<template v-if="usageText"> · {{ usageText }}</template></span>
      </div>
      <div class="ta-sub">
        <span class="ta-detail">{{ progressView.detail }}</span>
        <span v-if="progressView.counters.length" class="ta-counters">{{ progressView.counters.join(" · ") }}</span>
      </div>
      <div
        v-if="progressView.percent !== null"
        class="ta-progress"
        role="progressbar"
        :aria-valuenow="progressView.percent"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-label="`当前进度 ${progressView.percent}%`"
      >
        <span :style="{ width: `${progressView.percent}%` }"></span>
      </div>
    </div>
    <button type="button" class="ta-open" @click="chat.toggleInspector()">任务</button>
  </div>
</template>

<style scoped>
.turn-activity {
  display: flex;
  width: min(840px, calc(100% - 60px));
  flex: 0 0 auto;
  align-items: flex-start;
  margin: 0 auto 10px;
  padding: 10px 16px;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--surface) 96%, transparent);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--ink) 6%, transparent);
  font-size: 12.5px;
  color: var(--muted);
}
.ta-spin {
  width: 12px;
  height: 12px;
  flex: 0 0 12px;
  margin-top: 4px;
  border: 2px solid color-mix(in srgb, var(--ink) 15%, transparent);
  border-top-color: var(--ink);
  border-radius: 50%;
  animation: ta-rotate 0.9s linear infinite;
}
@keyframes ta-rotate { to { transform: rotate(360deg); } }
.ta-body {
  flex: 1;
  min-width: 0;
  margin-left: 10px;
}
.ta-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.ta-text {
  min-width: 0;
  overflow: hidden;
  color: var(--ink);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ta-meta {
  flex: 0 0 auto;
  margin-left: auto;
  padding-left: 10px;
  font-variant-numeric: tabular-nums;
}
.ta-sub {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-top: 2px;
}
.ta-detail {
  min-width: 0;
  color: var(--muted);
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.ta-counters {
  margin-left: 8px;
  color: var(--muted);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.ta-progress {
  height: 4px;
  margin-top: 6px;
  border-radius: 999px;
  background: var(--bg-2);
  overflow: hidden;
}
.ta-progress > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent-2);
  transition: width 0.25s ease;
}
.ta-open {
  flex: 0 0 auto;
  margin-left: 10px;
  margin-top: 1px;
  border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  border-radius: 999px;
  padding: 2px 10px;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
}
.ta-open:hover { color: var(--ink); border-color: color-mix(in srgb, var(--ink) 30%, transparent); }
@media (max-width: 860px) {
  .turn-activity { width: calc(100% - 44px); padding: 8px 12px; }
}
</style>
