<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();

// 工具名的中文短语；其余工具直接展示注册名。
const toolVerbs: Record<string, string> = {
  write_file: "写入文件",
  read_file: "读取文件",
  list_files: "搜索文件",
  run_command: "执行命令",
  git_command: "运行 Git",
  git_diff: "查看变更",
  update_plan: "更新计划",
};

function basename(path: string) {
  const normalized = path.replace(/\\/g, "/");
  return normalized.split("/").pop() || path;
}

const runningTool = computed(() => chat.runningTool);
const toolLabel = computed(() => {
  const tool = runningTool.value;
  if (!tool || !tool.title) return "";
  const verb = toolVerbs[tool.title] || tool.title;
  const args = tool.detail?.args && typeof tool.detail.args === "object" ? (tool.detail.args as Record<string, unknown>) : undefined;
  const target = args ? args.path || args.file || args.file_path || args.query || args.command : undefined;
  const detailText = typeof target === "string" && target.trim() ? basename(target.trim()).slice(0, 32) : "";
  return detailText ? `${verb} ${detailText}` : verb;
});

// 分派模式：显示正在干活的子智能体任务标题。
const runningSubtask = computed(() => {
  const dispatch = chat.activeDispatch;
  const sub = dispatch?.subtasks?.find((item) => item.status === "running");
  return sub ? `${sub.role} · ${sub.title}` : "";
});

const activityText = computed(() => runningSubtask.value || toolLabel.value || "正在思考");

// 回合计时：加载期间每秒刷新，结束即停。
const elapsed = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;
watch(() => chat.loading, (loading) => {
  if (loading) {
    elapsed.value = 0;
    timer = setInterval(() => { elapsed.value += 1; }, 1000);
  } else if (timer) {
    clearInterval(timer);
    timer = undefined;
  }
}, { immediate: true });
onUnmounted(() => { if (timer) clearInterval(timer); });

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
    <span class="ta-meta">{{ elapsed }}s<template v-if="tokenText"> · {{ tokenText }}</template></span>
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
