<script setup lang="ts">
import { computed, nextTick, ref, watch, type Component } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowDown,
  ArrowUp,
  Bottom,
  Close,
  CopyDocument,
  Cpu,
  Document,
  EditPen,
  Flag,
  MagicStick,
  Opportunity,
  RefreshRight,
  Search,
  Tools,
  User,
  VideoPlay,
} from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { renderMarkdown } from "../../lib/markdown";
import type { ChatItem, ChatMode } from "../../lib/chat-types";
import { formatAttachmentSize, isTextAttachment } from "../../lib/chat-types";
import { formatClock, greeting } from "../../lib/workbench-helpers";

const chat = useChatStore();
const router = useRouter();
const listRef = ref<HTMLElement>();
const findInput = ref<HTMLInputElement>();
const follow = ref(true);
const showJump = ref(false);
const lightbox = ref<{ src: string; name: string } | null>(null);
const finding = computed(() => chat.dialog === "find");
const findNeedle = computed(() => chat.findQuery.trim());
const hello = computed(() => greeting());
const recentPrompts = computed(() => chat.promptHistory.filter(Boolean).slice(0, 4));

type Starter = {
  title: string;
  blurb: string;
  prompt: string;
  tone: string;
  icon: Component;
  mode?: ChatMode;
};

const starters: Starter[] = [
  { title: "阅读代码", blurb: "总结结构并标风险", prompt: "请阅读我接下来粘贴的代码，先总结结构，再指出风险。\n\n", tone: "violet", icon: Document },
  { title: "实现功能", blurb: "按需求拆步实现", prompt: "请帮我实现：", tone: "cyan", icon: MagicStick },
  { title: "修复问题", blurb: "定位原因并给补丁", prompt: "请帮我定位并修复：", tone: "rose", icon: Tools },
  { title: "补充测试", blurb: "覆盖主路径和边界", prompt: "请为当前改动补充测试，覆盖主路径和边界情况。", tone: "mint", icon: Flag },
  { title: "代码审查", blurb: "风险与可简化点", prompt: "请像代码审查一样指出风险、遗漏测试和可简化之处。", tone: "amber", icon: Opportunity },
  { title: "先做计划", blurb: "切到 plan 再动手", prompt: "请先给出分步计划，确认后再执行。", tone: "sky", icon: Cpu, mode: "plan" },
];

const items = computed(() => chat.thread.items);
const lastUserId = computed(() => [...items.value].reverse().find((item) => item.role === "user" && item.kind === "message")?.id);
const messageCount = computed(() => items.value.filter((item) => item.kind === "message").length);
const showStarters = computed(() => !chat.loading && !chat.canResume && messageCount.value <= 2);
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

function applyStarter(card: Starter) {
  if (card.mode) chat.setMode(card.mode);
  const complete = !/[：:]\s*$/.test(card.prompt.trim()) && !card.prompt.endsWith("\n\n");
  if (complete && chat.credentialsReady) {
    void chat.sendPrompt(card.prompt);
    return;
  }
  chat.input = card.prompt;
  chat.focusComposer();
}

function useRecent(text: string) {
  chat.input = text;
  chat.focusComposer();
}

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

watch(() => [items.value.length, items.value.at(-1)?.text, chat.loading], () => {
  if (follow.value) void scrollBottom();
});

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
      <div v-if="!items.length && !chat.loading" class="empty-state">
        <span class="desk-mark" aria-hidden="true"></span>
        <p class="eyebrow">会话</p>
        <h1>{{ hello }}</h1>
        <p>输入 <kbd>/</kbd> 打开命令，<kbd>Ctrl+K</kbd> 打开命令面板。点下面一张卡片，先把问题填进输入框。</p>
        <ol v-if="!chat.credentialsReady" class="setup-steps">
          <li><button type="button" @click="router.push('/model')">填写 API Key</button></li>
          <li>拉取模型列表</li>
          <li>回到这里开始提问</li>
        </ol>
        <div v-if="recentPrompts.length" class="recent-row">
          <span>最近</span>
          <button v-for="item in recentPrompts" :key="item" type="button" class="recent-chip" @click="useRecent(item)">
            {{ item.slice(0, 28) }}
          </button>
        </div>
        <div class="starter-grid">
          <button
            v-for="card in starters"
            :key="card.title"
            type="button"
            class="starter-card"
            :data-tone="card.tone"
            @click="applyStarter(card)"
          >
            <span class="capability-tile" :data-tone="card.tone" aria-hidden="true">
              <el-icon :size="18"><component :is="card.icon" /></el-icon>
            </span>
            <strong>{{ card.title }}</strong>
            <span>{{ card.blurb }}</span>
          </button>
        </div>
      </div>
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
          <details :open="Boolean(item.streamId)">
            <summary>
              <span class="capability-tile" data-tone="violet" aria-hidden="true">
                <el-icon :size="16"><Opportunity /></el-icon>
              </span>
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
          <div class="tool-head">
            <span class="capability-tile" data-tone="amber" aria-hidden="true">
              <el-icon :size="16"><Tools /></el-icon>
            </span>
            <strong>{{ item.title || "工具" }}</strong>
            <span class="kind" :data-kind="item.text || '工具'">{{ toolStatusLabel[item.text] || item.text || "工具" }}</span>
          </div>
          <p v-if="toolMessage(item)" class="tool-message">{{ toolMessage(item) }}</p>
          <pre v-if="toolPreview(item)">{{ toolPreview(item) }}</pre>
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
          <span class="item-avatar" :data-role="item.role" aria-hidden="true">
            <el-icon :size="16"><User v-if="item.role === 'user'" /><Cpu v-else /></el-icon>
          </span>
          <div class="item-bubble">
            <span class="item-role">
              {{ item.role === "user" ? "你" : "助手" }}
              <em v-if="item.skill?.name" class="kind" data-kind="skill">${{ item.skill.name }}</em>
              <em v-if="item.interrupted" class="kind" data-kind="interrupted">已中断</em>
              <time v-if="item.createdAt" class="item-time">{{ formatClock(item.createdAt) }}</time>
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
            <div v-if="!item.streamId && (item.role === 'assistant' || item.id === lastUserId)" class="item-actions">
              <button v-if="item.role === 'user' && item.id === lastUserId" type="button" title="编辑并重发" @click="chat.undoLastTurn()">
                <el-icon><EditPen /></el-icon>
              </button>
              <template v-if="item.role === 'assistant'">
                <button v-if="item.interrupted" type="button" class="resume-inline" title="继续执行" @click="chat.resumeGeneration()">
                  <el-icon><VideoPlay /></el-icon>
                  继续执行
                </button>
                <button type="button" title="复制" @click="copyItem(item)"><el-icon><CopyDocument /></el-icon></button>
                <button type="button" title="重试上一轮" @click="chat.retryLast()"><el-icon><RefreshRight /></el-icon></button>
              </template>
            </div>
          </div>
        </div>
      </template>
      <div v-if="chat.loading && !items.some((item) => item.streamId)" class="item assistant working">
        <span class="item-avatar" data-role="assistant" aria-hidden="true">
          <el-icon :size="16"><Cpu /></el-icon>
        </span>
        <div class="item-bubble">
          <span class="item-role">助手</span>
          <p class="thinking-line"><i /><i /><i />正在思考</p>
        </div>
      </div>
      <el-alert v-if="chat.error" class="error-alert" :title="chat.error" type="error" :closable="false" show-icon />
      <p v-if="chat.notice" class="notice-line">{{ chat.notice }}</p>
      <div v-if="items.length && showStarters" class="timeline-end">
        <p class="starter-kicker">接下来可以试试</p>
        <div class="starter-grid compact">
          <button
            v-for="card in starters.slice(0, 3)"
            :key="card.title"
            type="button"
            class="starter-card"
            :data-tone="card.tone"
            @click="applyStarter(card)"
          >
            <span class="capability-tile" :data-tone="card.tone" aria-hidden="true">
              <el-icon :size="16"><component :is="card.icon" /></el-icon>
            </span>
            <strong>{{ card.title }}</strong>
            <span>{{ card.blurb }}</span>
          </button>
        </div>
      </div>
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
