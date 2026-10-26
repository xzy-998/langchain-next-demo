<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ArrowDown, Close, Cpu, Delete, Document, Guide, Picture, Plus, Top, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { ChatMode, ImageAttachment, PermissionMode, Personality, QueuedDraft, ReasoningEffort } from "../../lib/chat-types";
import { attachmentSummary, formatAttachmentSize, isImageAttachment, isTextAttachment } from "../../lib/chat-types";
import { BUILTIN_SKILLS } from "../../lib/workbench-helpers";

const chat = useChatStore();
const router = useRouter();
const fileInput = ref<HTMLInputElement>();
const inputRef = ref<HTMLTextAreaElement>();
const dragDepth = ref(0);
const draggingImage = ref(false);
const slashIndex = ref(0);
const mentionIndex = ref(0);
const skillIndex = ref(0);
const historyCursor = ref(-1);
const historyStash = ref("");
const showOptions = ref(false);
const modes: ChatMode[] = ["agent", "chat", "plan"];
const personalities: Personality[] = ["none", "friendly", "pragmatic"];
const efforts: ReasoningEffort[] = ["minimal", "low", "medium", "high", "xhigh"];
const permissions: PermissionMode[] = ["request", "automatic", "full"];
const ring = computed(() => {
  const pct = Math.min(100, chat.contextPercent);
  const r = 9;
  const c = 2 * Math.PI * r;
  return { pct, dash: c, offset: c - (pct / 100) * c };
});
const contextTip = computed(() => {
  const usage = chat.usage;
  const used = usage ? usage.input + usage.output : 0;
  return {
    hasUsage: Boolean(usage),
    used,
    remaining: Math.max(0, chat.contextWindow - used),
  };
});

function formatCount(value: number) {
  return value.toLocaleString("zh-CN");
}
const slashItems = computed(() => chat.commands.filter(chat.slashQuery));
const mentionItems = computed(() => chat.workspaceFiles
  .filter((item) => !chat.mentionQuery || item.path.toLowerCase().includes(chat.mentionQuery.toLowerCase()) || item.name.toLowerCase().includes(chat.mentionQuery.toLowerCase()))
  .slice(0, 20));
const skills = computed(() => [
  ...BUILTIN_SKILLS,
  ...chat.customSkills,
].filter((item) => !chat.skillQuery || item.name.includes(chat.skillQuery.toLowerCase())));
const hint = computed(() => {
  if (chat.loading) return "Esc 中断 · Enter 排队 · Ctrl+Enter 立即发送";
  if (chat.sendWithEnter) {
    return chat.isElectron
      ? "Enter 发送 · Shift+Enter 换行 · / 命令 · @ 文件 · $ 技能"
      : "Enter 发送 · Shift+Enter 换行 · / 命令 · $ 技能";
  }
  return "Ctrl+Enter 发送 · Enter 换行 · / 命令 · Ctrl+K 面板";
});

function resizeComposer() {
  const el = inputRef.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(220, Math.max(72, el.scrollHeight))}px`;
}

watch(() => chat.input, () => {
  void nextTick(resizeComposer);
});

watch(() => chat.composerFocus, async () => {
  await nextTick();
  inputRef.value?.focus();
  resizeComposer();
});

onMounted(() => {
  inputRef.value?.focus();
  resizeComposer();
});

function openImagePicker() {
  fileInput.value?.click();
}

function handleImageChange(event: Event) {
  const target = event.target as HTMLInputElement;
  void chat.addFiles(Array.from(target.files || []));
  target.value = "";
}

function handlePaste(event: ClipboardEvent) {
  const files = Array.from(event.clipboardData?.files || []);
  if (files.length) {
    event.preventDefault();
    void chat.addFiles(files);
    return;
  }
  const text = event.clipboardData?.getData("text/plain") || "";
  if (chat.tryAttachLargePaste(text)) event.preventDefault();
}

function firstImage(files: ImageAttachment[]) {
  return files.find(isImageAttachment);
}

function queuePreview(queued: QueuedDraft) {
  return attachmentSummary(queued.content, queued.images);
}

function hasDraggedFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types || []).includes("Files");
}

function handleDragEnter(event: DragEvent) {
  if (!hasDraggedFiles(event)) return;
  dragDepth.value += 1;
  draggingImage.value = true;
}

function handleDragLeave(event: DragEvent) {
  if (!hasDraggedFiles(event)) return;
  dragDepth.value = Math.max(0, dragDepth.value - 1);
  if (dragDepth.value === 0) draggingImage.value = false;
}

function handleImageDrop(event: DragEvent) {
  dragDepth.value = 0;
  draggingImage.value = false;
  void chat.addFiles(Array.from(event.dataTransfer?.files || []));
}

function applySlash(name: string) {
  const command = chat.commands.find(name);
  historyCursor.value = -1;
  if (command?.args) {
    chat.input = `/${name} `;
    return;
  }
  chat.input = "";
  void command?.run("");
}

function applyMention(path: string) {
  chat.input = chat.input.replace(/(^|\s)@[^\s@]*$/, `$1@${path} `);
}

function applySkill(name: string) {
  chat.input = chat.input.replace(/\$[a-z0-9-]*$/i, `$${name} `);
}

function cycleHistory(direction: 1 | -1) {
  if (!chat.promptHistory.length) return;
  if (historyCursor.value === -1) historyStash.value = chat.input;
  const next = historyCursor.value + direction;
  if (next < -1 || next >= chat.promptHistory.length) return;
  historyCursor.value = next;
  chat.input = next === -1 ? historyStash.value : chat.promptHistory[next];
}

const placeholder = computed(() => {
  if (chat.vimMode && !chat.vimInsert) return "-- NORMAL --  按 i 插入";
  if (chat.loading) {
    return chat.thread.queued.length
      ? `生成中，Enter 加入队列（已有 ${chat.thread.queued.length} 条）。Esc 中断，Ctrl+Enter 立即发送`
      : "生成中：Enter 将下一条排队，Esc 中断，Ctrl+Enter 立即发送";
  }
  if (chat.canResume) return "回复已中断。点继续执行接着生成，或输入新消息";
  return chat.isElectron ? "输入消息，或使用 / 命令、@ 文件、$ 技能" : "输入消息，或使用 / 命令、$ 技能";
});

function handleKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (chat.slashOpen && slashItems.value.length) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      slashIndex.value = (slashIndex.value + (event.key === "ArrowDown" ? 1 : slashItems.value.length - 1)) % slashItems.value.length;
      return;
    }
    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      applySlash(slashItems.value[slashIndex.value].name);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      chat.input = "";
      return;
    }
  }
  if (chat.mentionOpen && mentionItems.value.length) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      mentionIndex.value = (mentionIndex.value + (event.key === "ArrowDown" ? 1 : mentionItems.value.length - 1)) % mentionItems.value.length;
      return;
    }
    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      applyMention(mentionItems.value[mentionIndex.value].path);
      return;
    }
  }
  if (chat.skillOpen && skills.value.length) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      skillIndex.value = (skillIndex.value + (event.key === "ArrowDown" ? 1 : skills.value.length - 1)) % skills.value.length;
      return;
    }
    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      applySkill(skills.value[skillIndex.value].name);
      return;
    }
  }
  if (chat.vimMode && !chat.vimInsert) {
    if (event.key === "Escape" && chat.loading) {
      event.preventDefault();
      chat.stopGeneration();
      return;
    }
    if (event.key === "i" || event.key === "a") {
      event.preventDefault();
      chat.vimInsert = true;
      return;
    }
    if (event.key === "d" && event.repeat === false && chat.input) {
      chat.input = "";
      event.preventDefault();
      return;
    }
    if (event.key !== "Escape") event.preventDefault();
    return;
  }
  if (event.key === "Escape") {
    if (chat.loading) {
      event.preventDefault();
      chat.stopGeneration();
      return;
    }
    if (chat.wasStoppedRecently()) return;
    if (chat.vimMode) chat.vimInsert = false;
    else if (chat.input === "") chat.undoLastTurn();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    historyCursor.value = -1;
    void chat.sendNow();
    return;
  }
  if (event.key === "Enter" && !event.shiftKey) {
    if (!chat.sendWithEnter) return;
    event.preventDefault();
    historyCursor.value = -1;
    if (chat.loading && !chat.input.trim() && !chat.attachments.length && chat.thread.queued.length) {
      void chat.sendNow();
      return;
    }
    if (!chat.loading && chat.canResume && !chat.input.trim() && !chat.attachments.length) {
      void chat.resumeGeneration();
      return;
    }
    void chat.sendMessage();
    return;
  }
  const atStart = (event.target as HTMLTextAreaElement).selectionStart === 0;
  if (event.key === "ArrowUp" && atStart && !chat.input.includes("\n")) {
    event.preventDefault();
    cycleHistory(1);
    return;
  }
  if (event.key === "ArrowDown" && historyCursor.value >= 0) {
    event.preventDefault();
    cycleHistory(-1);
  }
}
</script>

<template>
  <div class="composer-area">
    <div v-if="chat.thread.queued.length" class="message-queue" aria-label="等待发送的消息">
      <div class="queue-head">
        <strong>排队 {{ chat.thread.queued.length }}</strong>
        <span>{{ chat.loading ? "当前回复结束后依次发送" : "已暂停，不会自动发出" }}</span>
        <button v-if="!chat.loading" class="queue-guide" type="button" @click="chat.sendNow()">开始发送</button>
        <button class="queue-clear" type="button" @click="chat.clearQueuedMessages()">清空</button>
      </div>
      <div v-for="queued in chat.thread.queued" :key="queued.id" class="queue-item">
        <img v-if="firstImage(queued.images)" class="queue-image" :src="firstImage(queued.images)?.dataUrl" :alt="firstImage(queued.images)?.name" />
        <span class="queue-content">{{ queuePreview(queued) }}</span>
        <button class="queue-guide" type="button" title="中断当前回复并立即发送" @click="chat.sendNow(queued.id)">
          <el-icon><Guide /></el-icon>
          <span>立即发送</span>
        </button>
        <button class="queue-delete" type="button" title="删除等待消息" @click="chat.removeQueuedMessage(queued.id)">
          <el-icon><Delete /></el-icon>
        </button>
      </div>
    </div>

    <div v-if="chat.slashOpen" class="palette" role="listbox">
      <button
        v-for="(item, index) in slashItems"
        :key="item.name"
        type="button"
        :class="{ active: index === slashIndex }"
        @click="applySlash(item.name)"
      >
        <code>/{{ item.name }}</code>
        <span>{{ item.description }}</span>
        <em v-if="item.needsWorkspace">工作区</em>
      </button>
      <p v-if="!slashItems.length" class="palette-empty">没有匹配的命令</p>
    </div>

    <div v-if="chat.mentionOpen" class="palette">
      <p v-if="!chat.workspace.available" class="palette-empty">工作区未接入，@ 引用已作为插件保留入口。</p>
      <template v-else>
        <button
          v-for="(file, index) in mentionItems"
          :key="file.path"
          type="button"
          :class="{ active: index === mentionIndex }"
          @click="applyMention(file.path)"
        >
          <code>@{{ file.path }}</code>
          <span>{{ file.directory ? "目录" : "文件" }}</span>
        </button>
        <p v-if="!chat.workspaceFiles.length" class="palette-empty">工作区里还没有可引用的文件。</p>
      </template>
    </div>

    <div v-if="chat.skillOpen" class="palette">
      <button
        v-for="(skill, index) in skills"
        :key="skill.name"
        type="button"
        :class="{ active: index === skillIndex }"
        @click="applySkill(skill.name)"
      >
        <code>${{ skill.name }}</code>
        <span>{{ skill.description }}</span>
      </button>
    </div>

    <div v-if="chat.canResume && !chat.loading" class="resume-bar">
      <span>回复已中断</span>
      <button class="resume-run" type="button" @click="chat.resumeGeneration()">继续执行</button>
    </div>

    <form
      :class="['composer', { 'is-dragging': draggingImage }]"
      @submit.prevent="chat.sendMessage()"
      @dragenter.prevent="handleDragEnter"
      @dragover.prevent
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleImageDrop"
    >
      <div v-if="draggingImage" class="drop-overlay">
        <el-icon><Picture /></el-icon>
        <span>释放图片或文本文件即可添加</span>
      </div>
      <div v-if="chat.attachments.length" class="attachment-list">
        <div
          v-for="file in chat.attachments"
          :key="file.id"
          :class="['attachment-item', { 'is-file': isTextAttachment(file) }]"
        >
          <template v-if="isTextAttachment(file)">
            <el-icon class="attachment-file-icon"><Document /></el-icon>
            <div class="attachment-file-meta">
              <strong :title="file.name">{{ file.name }}</strong>
              <span>{{ formatAttachmentSize(file.size) }} · 文本</span>
            </div>
          </template>
          <img v-else class="attachment-image" :src="file.dataUrl" :alt="file.name" />
          <button class="attachment-remove" type="button" :title="`删除 ${file.name}`" @click="chat.removeImage(file.id)">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </div>
      <textarea
        ref="inputRef"
        v-model="chat.input"
        class="composer-input"
        rows="3"
        :placeholder="placeholder"
        aria-label="输入消息"
        @keydown="handleKeydown"
        @paste="handlePaste"
      />
      <div class="composer-toolbar">
        <input ref="fileInput" class="file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.txt,.json,.md,text/plain,application/json" multiple @change="handleImageChange" />
        <button class="composer-icon" type="button" title="添加图片或文本文件" @click="openImagePicker"><el-icon><Plus /></el-icon></button>
        <button class="chip" type="button" v-for="mode in modes" :key="mode" :class="{ on: chat.thread.mode === mode }" @click="chat.setMode(mode)">{{ mode }}</button>
        <button class="chip" type="button" :class="{ on: showOptions }" @click="showOptions = !showOptions">
          选项
          <el-icon><ArrowDown /></el-icon>
        </button>
        <div class="composer-trailing">
          <el-tooltip
            placement="top-end"
            effect="light"
            :show-after="120"
            :hide-after="0"
            :offset="10"
            :enterable="false"
            :teleported="true"
            :popper-options="{ strategy: 'fixed' }"
            popper-class="ctx-popper"
          >
            <button
              class="ctx-ring-btn"
              type="button"
              :class="{ warn: ring.pct >= 80 }"
              aria-label="查看上下文用量"
            >
              <svg class="ctx-ring" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="9" :stroke-dasharray="ring.dash" :stroke-dashoffset="ring.offset" />
              </svg>
            </button>
            <template #content>
              <div class="ctx-popper-card">
                <div class="ctx-popper-head">
                  <strong>{{ ring.pct }}%</strong>
                  <span>上下文已用</span>
                </div>
                <div class="ctx-popper-bar" :style="{ '--pct': `${ring.pct}%` }"><i /></div>
                <template v-if="contextTip.hasUsage && chat.usage">
                  <dl class="ctx-popper-stats">
                    <div><dt>输入</dt><dd>{{ formatCount(chat.usage.input) }}</dd></div>
                    <div><dt>缓存</dt><dd>{{ formatCount(chat.usage.cached) }}</dd></div>
                    <div><dt>输出</dt><dd>{{ formatCount(chat.usage.output) }}</dd></div>
                  </dl>
                  <p class="ctx-popper-foot">窗口 {{ formatCount(chat.contextWindow) }} · 剩余 {{ formatCount(contextTip.remaining) }}</p>
                </template>
                <p v-else class="ctx-popper-foot">发送一轮后显示 token 明细。当前按对话轮次估算。</p>
              </div>
            </template>
          </el-tooltip>
          <button
            class="model-status"
            type="button"
            :class="{ warn: !chat.credentialsReady }"
            :title="chat.credentialsReady ? '打开模型配置' : '先填写 Key 并拉取模型'"
            @click="router.push('/model')"
          >
            <el-icon><Cpu /></el-icon>
            {{ chat.modelStatusLabel }}
          </button>
          <button v-if="chat.loading" class="composer-action stop-action" type="button" title="停止生成" @click="chat.stopGeneration()">
            <el-icon><VideoPause /></el-icon>
          </button>
          <button
            v-else-if="chat.canResume && chat.submitDisabled"
            class="composer-action continue-action"
            type="button"
            title="继续执行"
            @click="chat.resumeGeneration()"
          >
            <el-icon><VideoPlay /></el-icon>
          </button>
          <button
            v-if="!chat.loading && (!chat.canResume || !chat.submitDisabled)"
            class="composer-action send-action"
            :class="{ queued: chat.loading }"
            type="submit"
            :title="chat.loading ? '加入队列，当前回复结束后发送' : '发送消息'"
            :disabled="chat.submitDisabled"
          >
            <el-icon><Top /></el-icon>
          </button>
        </div>
      </div>
      <div v-if="showOptions" class="composer-options">
        <template v-if="chat.isElectron">
          <p class="option-note">运行位置仅本地。Worktree / Cloud 尚未接入，不会出现可选项。</p>
          <p class="option-note">{{ chat.workspace.available ? `工作区 ${chat.workspace.cwd}` : "工作区未接入，权限模式不会改动文件。" }}</p>
          <el-dropdown trigger="click" @command="(value: PermissionMode) => chat.setPermission(value)">
            <button class="chip" type="button">权限 {{ chat.permission }}</button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="item in permissions" :key="item" :command="item">{{ item }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-dropdown trigger="click" @command="(value: ReasoningEffort) => chat.setEffort(value)">
          <button class="chip" type="button">推理 {{ chat.effort }}</button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in efforts" :key="item" :command="item">{{ item }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown trigger="click" @command="(value: Personality) => chat.setPersonality(value)">
          <button class="chip" type="button">语气 {{ chat.personality }}</button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="item in personalities" :key="item" :command="item">{{ item }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <button class="chip" type="button" :class="{ on: chat.fast }" @click="chat.setFast()">fast</button>
      </div>
    </form>
    <p class="composer-hint">{{ hint }}</p>
    <div v-if="chat.usage" class="usage-bar">
      <span>最近一次</span>
      <span>输入 {{ chat.usage.input }}</span>
      <span>缓存 {{ chat.usage.cached }}</span>
      <span>输出 {{ chat.usage.output }}</span>
    </div>
  </div>
</template>
