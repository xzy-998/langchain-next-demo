<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowDown,
  ArrowUp,
  Bottom,
  Close,
  CopyDocument,
  Document,
  EditPen,
  Flag,
  Opportunity,
  RefreshRight,
  Search,
  Tools,
  VideoPlay,
} from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { renderMarkdown } from "../../lib/markdown";
import type { ChatItem } from "../../lib/chat-types";
import { formatAttachmentSize, isTextAttachment } from "../../lib/chat-types";

const chat = useChatStore();
const router = useRouter();
const listRef = ref<HTMLElement>();
const findInput = ref<HTMLInputElement>();
const follow = ref(true);
const showJump = ref(false);
const lightbox = ref<{ src: string; name: string } | null>(null);
const finding = computed(() => chat.dialog === "find");
const findNeedle = computed(() => chat.findQuery.trim());
const items = computed(() => chat.thread.items);
const lastUserId = computed(() => [...items.value].reverse().find((item) => item.role === "user" && item.kind === "message")?.id);
const matchIds = computed(() => {
  if (!finding.value || !findNeedle.value) return [] as string[];
  const query = findNeedle.value.toLowerCase();
  return items.value
    .filter((item) => item.text.toLowerCase().includes(query) || item.title?.toLowerCase().includes(query))
    .map((item) => item.id);
});
const matchCount = computed(() => matchIds.value.length);
const matchTone = computed(() => {
  if (!findNeedle.value) return "idle";
  return matchCount.value ? "hit" : "miss";
});
const matchLabel = computed(() => {
  if (!findNeedle.value) return "";
  if (!matchCount.value) return "无匹配";
  return `${Math.min(chat.findIndex, matchCount.value - 1) + 1}/${matchCount.value}`;
});

function jumpFind(delta: number) {
  if (!matchIds.value.length) return;
  const total = matchIds.value.length;
  chat.findIndex = (chat.findIndex + delta + total) % total;
  const id = matchIds.value[chat.findIndex];
  document.getElementById(`chat-item-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
}

function highlightInHtml(html: string) {
  const query = findNeedle.value;
  if (!query || !finding.value) return html;
  const needle = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(/(<[^>]+>)|([^<]+)/g, (chunk, _tag, text) => {
    if (!text) return chunk;
    return text.replace(new RegExp(needle, "ig"), (match: string) => `<mark class="find-hit">${match}</mark>`);
  });
}

function html(item: ChatItem) {
  if (item.role === "user" || item.kind === "system" || item.kind === "error") return "";
  return highlightInHtml(renderMarkdown(item.text));
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightHtml(text: string) {
  const query = findNeedle.value;
  const escaped = escapeHtml(text);
  if (!query || !finding.value) return escaped;
  const needle = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escaped.replace(new RegExp(needle, "ig"), (match) => `<mark class="find-hit">${match}</mark>`);
}

function closeFind() {
  chat.openDialog(null);
}

function onFindKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") {
    event.preventDefault();
    closeFind();
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    jumpFind(event.shiftKey ? -1 : 1);
  }
}

watch(findNeedle, () => {
  chat.findIndex = 0;
});

watch(finding, async (open) => {
  if (!open) return;
  await nextTick();
  findInput.value?.focus();
  findInput.value?.select();
}, { immediate: true });

async function scrollBottom(smooth = false) {
  await nextTick();
  const list = listRef.value;
  if (!list) return;
  list.scrollTo({ top: list.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  showJump.value = false;
  follow.value = true;
}

function onScroll() {
  const list = listRef.value;
  if (!list) return;
  const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight <= 48;
  follow.value = atBottom;
  showJump.value = !atBottom;
}

// 新消息与流式更新只在读者停留在底部时自动滚动。
watch(() => [items.value.length, items.value[items.value.length - 1]?.text, chat.loading], () => {
  if (follow.value) void scrollBottom();
});

// 切换会话时回到对应会话的最新消息。
watch(() => chat.activeId, () => { void scrollBottom(); }, { immediate: true });

function onCopyClick(event: MouseEvent) {
  const button = (event.target as HTMLElement).closest("button.md-copy") as HTMLButtonElement | null;
  if (!button) return;
  const text = decodeURIComponent(button.dataset.copy || "");
  void navigator.clipboard.writeText(text);
  button.textContent = "已复制";
  setTimeout(() => { button.textContent = "复制"; }, 1200);
}

function copyItem(item: ChatItem) {
  void navigator.clipboard.writeText(item.text);
}

const toolStatusLabel: Record<string, string> = {
  running: "进行中",
  pending: "待确认",
  blocked: "已跳过",
  completed: "完成",
  error: "失败",
};

function toolMessage(item: ChatItem) {
  const message = item.detail?.message;
  return typeof message === "string" ? message : "";
}

function toolPreview(item: ChatItem) {
  const detail = item.detail;
  if (!detail) return "";
  const args = (detail.args && typeof detail.args === "object" ? detail.args : detail) as Record<string, unknown>;
  const lines: string[] = [];
  if (typeof args.command === "string" && args.command.trim()) lines.push(`$ ${args.command}`);
  else if (typeof args.path === "string" && args.path.trim()) lines.push(String(args.path));
  else if (detail.args && typeof detail.args === "object") {
    const keys = Object.keys(detail.args as object).filter((key) => {
      const value = (detail.args as Record<string, unknown>)[key];
      return value !== undefined && value !== "" && !(typeof value === "object" && value && !Object.keys(value as object).length);
    });
    if (keys.length) lines.push(JSON.stringify(detail.args, null, 2));
  }
  if (typeof detail.result === "string" && detail.result.trim()) lines.push(detail.result);
  return lines.join("\n\n");
}
</script>

<template>
  <div class="timeline-wrap" :class="{ finding, 'has-messages': items.length > 0 }">
    <div v-if="finding" class="find-bar" role="search">
      <span class="find-icon" aria-hidden="true">
        <el-icon :size="16"><Search /></el-icon>
      </span>
      <input
        ref="findInput"
        v-model="chat.findQuery"
        class="find-input"
        type="text"
        placeholder="在当前线程查找"
        aria-label="在当前线程查找"
        @keydown="onFindKeydown"
      />
      <span v-if="matchLabel" class="find-count" :data-tone="matchTone" aria-live="polite">{{ matchLabel }}</span>
      <button type="button" class="find-nav" title="上一项 (Shift+Enter)" :disabled="!matchCount" @click="jumpFind(-1)">
        <el-icon :size="14"><ArrowUp /></el-icon>
      </button>
      <button type="button" class="find-nav" title="下一项 (Enter)" :disabled="!matchCount" @click="jumpFind(1)">
        <el-icon :size="14"><ArrowDown /></el-icon>
      </button>
      <button type="button" class="find-close" title="关闭 (Esc)" aria-label="关闭查找" @click="closeFind">
        <el-icon :size="16"><Close /></el-icon>
      </button>
    </div>
    <div ref="listRef" class="timeline" @scroll="onScroll" @click="onCopyClick">
      <!-- 空会话只提示下一步操作。 -->
      <div v-if="!items.length && !chat.loading" class="empty-state">
        <h2>{{ chat.credentialsReady ? "今天想聊什么？" : "连接模型后开始聊天" }}</h2>
        <button v-if="!chat.credentialsReady" type="button" class="empty-model-link" @click="router.push('/model')">配置模型</button>
      </div>

      <!-- 消息与按需展开的运行过程。 -->
      <template v-for="item in items" :key="item.id">
        <div
          v-if="item.kind === 'system' || item.kind === 'compact'"
          :id="`chat-item-${item.id}`"
          class="item system"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
        >{{ item.text }}</div>
        <div
          v-else-if="item.kind === 'reasoning'"
          :id="`chat-item-${item.id}`"
          class="item reasoning"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
          data-tone="violet"
        >
          <details>
            <summary>
              <el-icon aria-hidden="true"><Opportunity /></el-icon>
              <span>思考过程</span>
              <em v-if="item.streamId">进行中</em>
            </summary>
            <pre>{{ item.text }}</pre>
          </details>
        </div>
        <div
          v-else-if="item.kind === 'plan'"
          :id="`chat-item-${item.id}`"
          class="item plan"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
          data-tone="cyan"
        >
          <div class="item-kicker">
            <span class="capability-tile" data-tone="cyan" aria-hidden="true">
              <el-icon :size="16"><Flag /></el-icon>
            </span>
            <h3>{{ item.text || "计划" }}</h3>
          </div>
          <ol>
            <li v-for="(step, index) in item.plan" :key="index" :class="step.status">
              <span class="plan-mark">{{ step.status === "completed" ? "✓" : step.status === "inProgress" ? "…" : "○" }}</span>
              {{ step.step }}
            </li>
          </ol>
        </div>
        <div
          v-else-if="item.kind === 'tool'"
          :id="`chat-item-${item.id}`"
          class="item tool"
          :class="[item.text, { 'is-find': matchIds[chat.findIndex] === item.id }]"
          data-tone="amber"
        >
          <details :open="item.text === 'pending'">
            <summary class="tool-head">
              <el-icon aria-hidden="true"><Tools /></el-icon>
              <strong>{{ item.title || "工具" }}</strong>
              <span class="kind" :data-kind="item.text || '工具'">{{ toolStatusLabel[item.text] || item.text || "工具" }}</span>
            </summary>
            <p v-if="toolMessage(item)" class="tool-message">{{ toolMessage(item) }}</p>
            <pre v-if="toolPreview(item)">{{ toolPreview(item) }}</pre>
          </details>
          <div v-if="item.text === 'pending'" class="tool-actions">
            <button type="button" class="chip on" @click="chat.approveTool(item.id, true)">批准</button>
            <button type="button" class="chip" @click="chat.approveTool(item.id, false)">跳过</button>
          </div>
        </div>
        <div
          v-else-if="item.kind === 'error'"
          :id="`chat-item-${item.id}`"
          class="item error"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
        >{{ item.text }}</div>
        <div
          v-else
          :id="`chat-item-${item.id}`"
          class="item"
          :class="[item.role, { streaming: item.streamId, interrupted: item.interrupted, 'is-find': matchIds[chat.findIndex] === item.id }]"
        >
          <div class="item-bubble">
            <span v-if="item.agentName || item.skill?.name || item.interrupted" class="item-role">
              <span v-if="item.agentName">{{ item.agentName }}</span>
              <em v-if="item.skill?.name" class="kind" data-kind="skill">${{ item.skill.name }}</em>
              <em v-if="item.interrupted" class="kind" data-kind="interrupted">已中断</em>
            </span>
            <div v-if="item.images?.length" class="message-images">
              <template v-for="file in item.images" :key="file.id">
                <a
                  v-if="isTextAttachment(file)"
                  class="message-file"
                  :href="file.dataUrl"
                  :download="file.name"
                  :title="file.name"
                >
                  <el-icon><Document /></el-icon>
                  <span>
                    <strong>{{ file.name }}</strong>
                    <em>{{ formatAttachmentSize(file.size) }}</em>
                  </span>
                </a>
                <button
                  v-else
                  type="button"
                  class="message-image-btn"
                  :title="file.name"
                  @click="lightbox = { src: file.dataUrl, name: file.name }"
                >
                  <img class="message-image" :src="file.dataUrl" :alt="file.name" />
                </button>
              </template>
            </div>
            <p v-if="item.role === 'user'" class="message-copy" v-html="highlightHtml(item.text)"></p>
            <p v-else-if="item.interrupted && !item.text.trim()" class="message-copy">已中断。</p>
            <div v-else class="md-body" v-html="html(item)"></div>
            <div v-if="item.role === 'assistant' && !item.streamId" class="item-actions">
              <button v-if="item.interrupted && !item.workflowAttemptId" type="button" class="resume-inline" title="继续执行" @click="chat.resumeGeneration()">
                <el-icon><VideoPlay /></el-icon>
                继续执行
              </button>
              <button type="button" title="复制" @click="copyItem(item)"><el-icon><CopyDocument /></el-icon></button>
              <button v-if="!item.workflowAttemptId" type="button" title="重试上一轮" @click="chat.retryLast()"><el-icon><RefreshRight /></el-icon></button>
            </div>
          </div>
          <div v-if="item.id === lastUserId && !item.streamId" class="item-actions user-actions">
            <button type="button" title="编辑并重发" @click="chat.undoLastTurn()">
              <el-icon><EditPen /></el-icon>
            </button>
          </div>
        </div>
      </template>
      <div v-if="chat.loading && !items.some((item) => item.streamId)" class="item assistant working">
        <div class="item-bubble" role="status">
          <p class="thinking-line"><i /><i /><i />正在思考</p>
        </div>
      </div>
      <el-alert v-if="chat.error" class="error-alert" :title="chat.error" type="error" :closable="false" show-icon />
    </div>
    <button v-if="showJump" class="jump-bottom" type="button" title="跳到最新" @click="scrollBottom(true)">
      <el-icon><Bottom /></el-icon>
    </button>
    <div v-if="lightbox" class="lightbox" role="dialog" aria-label="查看图片" @click.self="lightbox = null">
      <button type="button" class="lightbox-close" aria-label="关闭" @click="lightbox = null"><el-icon><Close /></el-icon></button>
      <img :src="lightbox.src" :alt="lightbox.name" />
      <p>{{ lightbox.name }}</p>
    </div>
  </div>
</template>
