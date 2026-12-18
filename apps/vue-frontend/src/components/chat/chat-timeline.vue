<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import {
  ArrowDown,
  ArrowUp,
  Bottom,
  Check,
  Close,
  CopyDocument,
  Document,
  EditPen,
  Flag,
  Opportunity,
  Reading,
  RefreshRight,
  Search,
  Share,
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
// 最新一条回复的操作行常驻显示，其余回复悬停或聚焦时才出现，降低视觉噪音。
const lastAssistantId = computed(() => [...items.value].reverse().find((item) => item.role === "assistant" && item.kind === "message" && !item.streamId)?.id);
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
// ChatGPT 式空状态问候：项目会话提示当前项目，其余给通用问候。
const greeting = computed(() => {
  if (!chat.credentialsReady) return "连接模型后开始聊天";
  if (chat.thread.temporary) return "这只是一次临时聊天";
  const projectId = chat.thread.projectId || chat.projectContextId;
  const project = chat.projects.find((item) => item.id === projectId);
  return project ? `我们应该在${project.name}中做些什么？` : "有什么可以帮忙的吗？";
});
// 空会话起步建议：点一下就把提示词填进输入框，新手不必先记命令写法。
const starters = [
  { label: "解释一段代码", prompt: "帮我解释下面这段代码的作用，并指出可能的问题：\n", icon: "Explain" },
  { label: "整理成文档", prompt: "把所有内容整理成一份结构清晰、可以直接分享的 Markdown 文档。\n", icon: "Doc" },
  { label: "排查报错", prompt: "我遇到了一个报错，帮我定位原因并给出修复方案：\n", icon: "Bug" },
  { label: "制定计划", prompt: "帮我把这个目标拆成可执行的步骤计划：\n", icon: "Plan" },
] as const;
function useStarter(prompt: string) {
  chat.input = prompt;
  chat.focusComposer();
  void nextTick(() => {
    const el = document.querySelector<HTMLTextAreaElement>(".composer-input");
    el?.setSelectionRange(prompt.length, prompt.length);
  });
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

// 新消息与流式更新只在读者停留在底部时自动滚动。
watch(() => [items.value.length, items.value[items.value.length - 1]?.text, chat.loading], () => {
  if (follow.value) void scrollBottom();
});

// 切换会话时回到对应会话的最新消息。
watch(() => chat.activeId, () => { void scrollBottom(); }, { immediate: true });

// 查找时把当前命中的消息滚到视窗中间，长会话不必手动翻。
watch(() => [chat.findQuery, chat.findIndex], () => {
  if (!finding.value || !findNeedle.value) return;
  const id = matchIds.value[chat.findIndex];
  if (!id) return;
  document.getElementById(`chat-item-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
});

function onCopyClick(event: MouseEvent) {
  const button = (event.target as HTMLElement).closest("button.md-copy") as HTMLButtonElement | null;
  if (!button) return;
  const text = decodeURIComponent(button.dataset.copy || "");
  void navigator.clipboard.writeText(text);
  button.textContent = "已复制";
  setTimeout(() => { button.textContent = "复制"; }, 1200);
}

function copyItem(item: ChatItem, button?: HTMLElement) {
  void navigator.clipboard.writeText(item.text);
  if (!button) return;
  button.classList.add("copied");
  const original = button.title;
  button.title = "已复制";
  window.setTimeout(() => {
    button.classList.remove("copied");
    button.title = original;
  }, 1200);
}

// 待确认的工具调用：允许则跑，跳过则标记；同一时刻只允许点一次，避免重复请求。
const approvingIds = ref<string[]>([]);
async function decideTool(item: ChatItem, allow: boolean, always = false) {
  if (approvingIds.value.includes(item.id)) return;
  approvingIds.value = [...approvingIds.value, item.id];
  try {
    await chat.approveTool(item.id, allow, always);
  } finally {
    approvingIds.value = approvingIds.value.filter((id) => id !== item.id);
  }
}

// 可加入「本项目总是允许」白名单的工具：写文件、命令、git 与全部 MCP 工具。
function canAlwaysAllow(item: ChatItem) {
  const name = item.toolName || "";
  return ["write_file", "run_command", "git_command"].includes(name) || name.startsWith("mcp__");
}

// 限额类错误判定：命中供应商限流/额度特征时提供定时重试选项。
function isLimitError(message: string) {
  return /429|quota|额度|限流|速率|rate.?limit|insufficient|too many requests/i.test(message);
}

// 计划模式批准：切到智能体模式并发出执行指令。智能体总开关关闭时工具不可用，
// 先提示开启而不是让执行指令以聊天模式空跑。
function approvePlan() {
  if (!chat.agentMode) {
    ElMessage.warning("智能体总开关当前已关闭，请先在输入区开启后再执行计划");
    return;
  }
  chat.setMode("agent");
  chat.sendPrompt("请按以上计划开始执行");
}

// 分派卡片的子任务状态文案与标记，与后端 DispatchSubtaskStatus 对齐。
const dispatchStatusLabels: Record<string, string> = { pending: "待执行", running: "进行中", completed: "已完成", failed: "失败", skipped: "未执行" };
const dispatchMark = (status: string) => (status === "completed" ? "✓" : status === "running" ? "…" : status === "failed" ? "✕" : status === "skipped" ? "–" : "○");
// 阶段展示行（规划/直连/整合）不是真实子任务：计数排除，单独标注角色。
const dispatchMetaIds = ["plan", "direct", "integrate"];
const dispatchCountLabel = (item: ChatItem) => {
  const subs = item.subtasks || [];
  const real = subs.filter((sub) => !dispatchMetaIds.includes(sub.id)).length;
  if (real) return `${real} 个子任务`;
  if (subs.some((sub) => sub.id === "plan")) return "正在分析分派";
  if (subs.some((sub) => sub.id === "direct")) return "单智能体直接执行";
  return "暂无子任务";
};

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

// 工具参数里的文件路径：读写文件与编辑器打开类工具卡显示可点击路径，便于跳到文件管理器核对。
function toolPath(item: ChatItem) {
  const detail = item.detail;
  const args = detail?.args && typeof detail.args === "object" ? (detail.args as Record<string, unknown>) : {};
  const value = args.path ?? (detail as Record<string, unknown> | undefined)?.path;
  return typeof value === "string" && value.trim() ? value.trim() : "";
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
      <!-- 空会话显示 ChatGPT 式问候。 -->
      <div v-if="!items.length && !chat.loading" class="empty-state">
        <svg class="empty-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.2 0-2.4-.25-3.45-.7L3 21l1.7-6.05A8.5 8.5 0 1 1 21 11.5Z" />
          <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.2" />
        </svg>
        <h2>{{ greeting }}</h2>
        <button v-if="!chat.credentialsReady" type="button" class="empty-model-link" @click="router.push('/model')">配置模型</button>
        <template v-else>
          <p class="empty-hint">
            <kbd>/</kbd> 命令 · <kbd>@</kbd> 引用文件 · <kbd>$</kbd> 技能 · <kbd>#</kbd> 记住一句话
          </p>
          <ul class="empty-starters" aria-label="起步建议">
            <li v-for="item in starters" :key="item.label">
              <button type="button" class="empty-starter" @click="useStarter(item.prompt)">
                <el-icon aria-hidden="true">
                  <Reading v-if="item.icon === 'Explain'" />
                  <Document v-else-if="item.icon === 'Doc'" />
                  <Tools v-else-if="item.icon === 'Bug'" />
                  <Flag v-else />
                </el-icon>
                <span>{{ item.label }}</span>
              </button>
            </li>
          </ul>
        </template>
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
        >
          <div class="item-kicker">
            <span class="capability-tile" aria-hidden="true">
              <el-icon :size="14"><Flag /></el-icon>
            </span>
            <h3>{{ item.text || "计划" }}</h3>
          </div>
          <ol class="plan-steps">
            <li v-for="(step, index) in item.plan" :key="index" :class="step.status">
              <span class="plan-dot" aria-hidden="true"></span>
              <span class="plan-text">{{ step.step }}</span>
            </li>
          </ol>
          <!-- 计划模式批准入口：仅当前会话处于计划档、非流式且是最新一张计划卡时显示。 -->
          <div
            v-if="chat.thread.mode === 'plan' && !chat.loading && chat.latestPlan?.id === item.id"
            class="plan-actions"
          >
            <button type="button" class="error-action" @click="approvePlan()">批准并开始执行</button>
          </div>
        </div>
        <div
          v-else-if="item.kind === 'diff'"
          :id="`chat-item-${item.id}`"
          class="item diff"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
        >
          <details>
            <summary>
              <el-icon aria-hidden="true"><Document /></el-icon>
              <span>{{ item.title || "本回合改动" }}</span>
            </summary>
            <div class="diff-files">
              <code v-for="file in item.diffFiles" :key="file" class="diff-file">{{ file }}</code>
            </div>
            <p v-if="item.turnPreDirty" class="diff-warning">回合开始时工作区已有未提交改动，本回合不提供一键撤销。</p>
            <pre class="diff-body">{{ item.text }}</pre>
            <div v-if="item.turnPatch || item.turnNewFiles?.length" class="diff-actions">
              <button v-if="!item.turnRolledBack" type="button" class="error-action" @click="chat.rollbackTurnDiff(chat.thread, item)">撤销本回合改动</button>
              <span v-else class="diff-rolled-back">已撤销本回合改动</span>
            </div>
          </details>
        </div>
        <div
          v-else-if="item.kind === 'dispatch'"
          :id="`chat-item-${item.id}`"
          class="item dispatch"
          :class="{ 'is-find': matchIds[chat.findIndex] === item.id }"
        >
          <div class="item-kicker">
            <span class="capability-tile" aria-hidden="true">
              <el-icon :size="14"><Share /></el-icon>
            </span>
            <h3>{{ item.text || "任务分派" }}</h3>
            <span class="dispatch-count">{{ dispatchCountLabel(item) }}</span>
          </div>
          <div class="dispatch-list">
            <div v-for="sub in item.subtasks" :key="sub.id" class="dispatch-sub" :class="`is-${sub.status}`">
              <div class="dispatch-sub-head">
                <span class="dispatch-mark" :data-status="sub.status">{{ dispatchMark(sub.status) }}</span>
                <strong>{{ sub.title }}</strong>
                <span class="dispatch-role">{{ dispatchMetaIds.includes(sub.id) ? sub.role : `${sub.role} · ${sub.kind === 'research' ? '并行调研' : '串行执行'}` }}</span>
                <span v-if="sub.dependsOn.length" class="dispatch-deps">依赖 {{ sub.dependsOn.join('、') }}</span>
                <span class="kind" :data-kind="sub.status">{{ dispatchStatusLabels[sub.status] || sub.status }}</span>
              </div>
              <pre v-if="sub.output" class="dispatch-output">{{ sub.output }}</pre>
              <p v-if="sub.error" class="dispatch-error">{{ sub.error }}</p>
            </div>
          </div>
        </div>
        <div
          v-else-if="item.kind === 'tool'"
          :id="`chat-item-${item.id}`"
          class="item tool"
          :class="[item.text, { 'is-find': matchIds[chat.findIndex] === item.id }]"
        >
          <!-- 待确认时默认展开且允许 / 跳过放在详情下方，按钮最醒目。 -->
          <details :open="item.text === 'pending'">
            <summary class="tool-head">
              <el-icon aria-hidden="true"><Tools /></el-icon>
              <strong>{{ item.title || "工具" }}</strong>
              <span class="kind" :data-kind="item.text || '工具'">{{ toolStatusLabel[item.text] || item.text || "工具" }}</span>
            </summary>
            <div class="tool-body">
              <p v-if="toolMessage(item)" class="tool-message">{{ toolMessage(item) }}</p>
              <p v-if="toolPath(item)" class="tool-path">
                <button type="button" class="tool-path-btn" title="在文件管理器中显示该文件" @click="chat.revealWorkspaceFile(String(toolPath(item)))">
                  <el-icon aria-hidden="true"><Document /></el-icon>{{ toolPath(item) }}
                </button>
              </p>
              <pre v-if="toolPreview(item)">{{ toolPreview(item) }}</pre>
              <div v-if="item.text === 'pending'" class="tool-actions">
                <button type="button" class="tool-btn approve" :disabled="approvingIds.includes(item.id)" @click="decideTool(item, true)">
                  <el-icon aria-hidden="true"><Check /></el-icon>允许执行
                </button>
                <button
                  v-if="canAlwaysAllow(item)"
                  type="button"
                  class="tool-btn approve"
                  :disabled="approvingIds.includes(item.id)"
                  title="批准并把此类操作加入本项目白名单，之后不再询问"
                  @click="decideTool(item, true, true)"
                >
                  <el-icon aria-hidden="true"><Check /></el-icon>本项目总是允许
                </button>
                <button type="button" class="tool-btn skip" :disabled="approvingIds.includes(item.id)" @click="decideTool(item, false)">跳过</button>
              </div>
            </div>
          </details>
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
            <div v-if="item.role === 'assistant' && !item.streamId" class="item-actions" :class="{ 'is-latest': item.id === lastAssistantId }">
              <button v-if="item.interrupted && !item.workflowAttemptId" type="button" class="resume-inline" title="继续执行" @click="chat.resumeGeneration()">
                <el-icon><VideoPlay /></el-icon>
                继续执行
              </button>
              <button type="button" title="复制" aria-label="复制回复" @click="copyItem(item, $event.currentTarget as HTMLElement)"><el-icon><CopyDocument /></el-icon></button>
              <button v-if="!item.workflowAttemptId" type="button" title="重试上一轮" @click="chat.retryLast()"><el-icon><RefreshRight /></el-icon></button>
              <button
                type="button"
                title="有帮助"
                data-tone="up"
                :class="{ on: item.feedback === 'up' }"
                @click="chat.setItemFeedback(item.id, 'up')"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 10v11" /><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                </svg>
              </button>
              <button
                type="button"
                title="需改进"
                data-tone="down"
                :class="{ on: item.feedback === 'down' }"
                @click="chat.setItemFeedback(item.id, 'down')"
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M17 14V2" /><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
                </svg>
              </button>
            </div>
          </div>
          <div v-if="item.id === lastUserId && !item.streamId" class="item-actions user-actions">
            <button type="button" title="编辑并重发" @click="chat.undoLastTurn()">
              <el-icon><EditPen /></el-icon>
            </button>
            <button type="button" title="复制" aria-label="复制消息" @click="copyItem(item, $event.currentTarget as HTMLElement)"><el-icon><CopyDocument /></el-icon></button>
          </div>
        </div>
      </template>
      <div v-if="chat.loading && !items.some((item) => item.streamId)" class="item assistant working">
        <div class="item-bubble" role="status">
          <p class="thinking-line"><i /><i /><i />正在思考</p>
        </div>
      </div>
      <el-alert v-if="chat.error" class="error-alert" :title="chat.error" type="error" :closable="false" show-icon />
      <div v-if="chat.error" class="error-actions">
        <template v-if="isLimitError(chat.error)">
          <button type="button" class="error-action" @click="chat.retryLast()">现在重试</button>
          <button type="button" class="error-action" @click="chat.scheduleRetry(5)">5 分钟后重试</button>
          <button type="button" class="error-action" @click="chat.scheduleRetry(30)">30 分钟后重试</button>
        </template>
        <button v-else type="button" class="error-action" @click="chat.retryLast()">重试</button>
        <span v-if="chat.scheduledRetry && chat.scheduledRetry.threadId === chat.thread.id" class="retry-scheduled">
          将于 {{ new Date(chat.scheduledRetry.at).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) }} 自动重试
          <button type="button" class="error-action" @click="chat.cancelScheduledRetry()">取消自动重试</button>
        </span>
        <button v-if="chat.thread.queued.length && !chat.loading" type="button" class="error-action" @click="chat.resumeQueue()">
          继续发送队列（{{ chat.thread.queued.length }}）
        </button>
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
