<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowDown, Close, Delete, Document, Guide, Picture, Plus, Setting, Top, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { useWorkflowStore } from "../../stores/workflow";
import type { ChatMode, ImageAttachment, PermissionMode, Personality, QueuedDraft, ReasoningEffort } from "../../lib/chat-types";
import { attachmentSummary, formatAttachmentSize, isImageAttachment, isTextAttachment } from "../../lib/chat-types";
import { BUILTIN_SKILLS } from "../../lib/workbench-helpers";

const chat = useChatStore();
const workflow = useWorkflowStore();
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
const modes: ChatMode[] = ["agent", "chat", "plan"];
const efforts: ReasoningEffort[] = ["minimal", "low", "medium", "high", "xhigh"];
// ChatGPT 同款底部操作区：模式 / 推理 / 权限均以中文标签展示。
const modeLabels: Record<ChatMode, string> = { agent: "智能体", chat: "聊天", plan: "计划" };
const effortLabels: Record<ReasoningEffort, string> = { minimal: "极简", low: "低", medium: "中", high: "高", xhigh: "极高" };
const slashItems = computed(() => chat.commands.filter(chat.slashQuery));
const mentionItems = computed(() => chat.workspaceFiles
  .filter((item) => !chat.mentionQuery || item.path.toLowerCase().includes(chat.mentionQuery.toLowerCase()) || item.name.toLowerCase().includes(chat.mentionQuery.toLowerCase()))
  .slice(0, 20));
const skills = computed(() => [
  ...BUILTIN_SKILLS,
  ...chat.customSkills,
].filter((item) => !chat.skillQuery || item.name.includes(chat.skillQuery.toLowerCase())));
// 过滤结果随输入变短后选中索引可能越界：列表变化时归零，取值前再收敛一次防 undefined。
watch(() => slashItems.value.length, (size) => { if (slashIndex.value >= size) slashIndex.value = 0; });
watch(() => mentionItems.value.length, (size) => { if (mentionIndex.value >= size) mentionIndex.value = 0; });
watch(() => skills.value.length, (size) => { if (skillIndex.value >= size) skillIndex.value = 0; });
function clampCompletionIndex(index: Ref<number>, size: number) {
  if (!size) return 0;
  const value = index.value;
  return value >= size ? size - 1 : value < 0 ? 0 : value;
}
// 当前聊天对应的模型库行名；没对上时退回模型名或占位。
const activeModelRow = computed(() => workflow.models.find((item) => item.baseUrl.trim() === chat.baseUrl.trim() && item.model.trim() === chat.model.trim() && Boolean(item.model.trim())));
const activeModelLabel = computed(() => activeModelRow.value?.name || chat.model || "选择模型");
// 上下文的占用百分比只做一个小环，放量信息收进悬停提示。
const contextRingStyle = computed(() => ({ "--pct": `${Math.max(0, Math.min(100, chat.contextPercent))}%` }));

// 可切换的模型行：模型 ID 已填的才有意义，手动加的空行不进下拉。
const usableModels = computed(() => workflow.models.filter((item) => item.model.trim()));
const ctxProject = computed(() => {
  const projectId = chat.thread.projectId || chat.projectContextId;
  return chat.projects.find((item) => item.id === projectId) || null;
});
const showContextChips = computed(() => Boolean((chat.isElectron && chat.workspace.available) || ctxProject.value));
// 目录徽标显示当前工作区名；点击调宿主原生对话框更换工作区根目录。
const workspaceChipLabel = computed(() => String(chat.workspace.cwd || "").split(/[\\/]/).filter(Boolean).pop() || "此计算机");

// 根据草稿内容调整输入框高度，控制多行输入的占用空间。
function resizeComposer() {
  const el = inputRef.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${Math.min(220, Math.max(48, el.scrollHeight))}px`;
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

// # 快捷保存记忆：去掉 # 后写入长期记忆并清空输入框。
function saveMemoryFromInput() {
  const content = chat.input.replace(/^#\s*/, "").trim();
  chat.input = "";
  if (content) chat.addMemory(content);
}

function cycleHistory(direction: 1 | -1) {
  if (!chat.promptHistory.length) return;
  if (historyCursor.value === -1) historyStash.value = chat.input;
  const next = historyCursor.value + direction;
  if (next < -1 || next >= chat.promptHistory.length) return;
  historyCursor.value = next;
  chat.input = next === -1 ? historyStash.value : chat.promptHistory[next];
}

// 在输入框里切换模型：直接选模型库的一行，地址、密钥、模型整行切换。
function changeModel(value: string | number | object) {
  const command = String(value);
  if (command === "__manage") {
    void router.push("/model");
    return;
  }
  const message = workflow.useModelInChat(command);
  if (message) chat.notify(message);
}

// 根据生成和中断状态提示接下来可以执行的输入操作。
const placeholder = computed(() => {
  if (chat.vimMode && !chat.vimInsert) return "-- NORMAL --  按 i 插入";
  if (chat.loading) return chat.sendWithEnter ? "回复中，可输入下一条消息排队" : "回复中，可用 Ctrl+Enter 立即发送";
  if (chat.canResume) return "回复已中断，可以继续或发送新消息";
  return "随意输入";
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
      applySlash(slashItems.value[clampCompletionIndex(slashIndex, slashItems.value.length)].name);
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
      applyMention(mentionItems.value[clampCompletionIndex(mentionIndex, mentionItems.value.length)].path);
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
      applySkill(skills.value[clampCompletionIndex(skillIndex, skills.value.length)].name);
      return;
    }
  }
  if (chat.memorySaveOpen) {
    if (event.key === "Enter") {
      event.preventDefault();
      saveMemoryFromInput();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      chat.input = "";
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
    <!-- 待发送队列与输入辅助。 -->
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

    <!-- # 快捷保存记忆。 -->
    <div v-if="chat.memorySaveOpen" class="palette memory-save">
      <div class="memory-save-head">
        <strong>保存为长期记忆</strong>
        <span>Enter 保存 · Esc 取消</span>
      </div>
      <p class="memory-save-preview">{{ chat.input.replace(/^#\s*/, "") || "输入要记住的内容…" }}</p>
    </div>

    <!-- 上下文提示与输入框。 -->
    <div class="composer-shell">
      <div v-if="showContextChips" class="composer-chips">
        <button
          v-if="chat.isElectron && chat.workspace.available"
          class="ctx-chip ctx-chip-action"
          type="button"
          :disabled="chat.loading"
          :title="`工作区目录：${chat.workspace.cwd || '已接入'}（点击更换）`"
          @click="chat.pickWorkspaceDirectory()"
        >
          <el-icon aria-hidden="true"><Document /></el-icon>
          <span>{{ workspaceChipLabel }}</span>
        </button>
        <span v-if="ctxProject" class="ctx-chip" title="当前项目">
          <el-icon aria-hidden="true"><Picture /></el-icon>
          <span>{{ ctxProject.name }}</span>
          <button v-if="!chat.thread.projectId" type="button" aria-label="移出当前项目上下文" @click="chat.setProjectContext('')">
            <el-icon aria-hidden="true"><Close /></el-icon>
          </button>
        </span>
        <!-- 用量与快捷键已收进设置；这里只保留一个低噪音的上下文占用环。 -->
        <span
          class="ctx-meter"
          :class="{ hot: chat.contextPercent >= 80 }"
          :title="chat.usage ? `上下文 ${chat.contextPercent}% · 输入 ${chat.usage.input} · 缓存 ${chat.usage.cached} · 输出 ${chat.usage.output}` : `上下文 ${chat.contextPercent}%`"
          aria-label="上下文占用"
        >
          <i :style="contextRingStyle" aria-hidden="true"></i>
          <em>{{ chat.contextPercent }}%</em>
        </span>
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
          rows="2"
          :placeholder="placeholder"
          aria-label="输入消息"
          @keydown="handleKeydown"
          @paste="handlePaste"
        />
        <div class="composer-toolbar">
          <input ref="fileInput" class="file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.txt,.json,.md,text/plain,application/json" multiple @change="handleImageChange" />
          <button class="composer-icon" type="button" title="添加图片或文本文件" aria-label="添加附件" @click="openImagePicker"><el-icon><Plus /></el-icon></button>

          <!-- 模式是每次对话都会改的，留在手边；语气 / fast / 分派等配置项收进「设置」。 -->
          <div class="composer-modes" role="group" aria-label="对话模式">
            <button
              v-for="mode in modes"
              :key="mode"
              type="button"
              class="mode-chip"
              :class="{ on: chat.thread.mode === mode }"
              :aria-pressed="chat.thread.mode === mode"
              @click="chat.setMode(mode)"
            >{{ modeLabels[mode] }}</button>
          </div>

          <div class="composer-trailing">
            <el-dropdown trigger="click" @command="changeModel">
              <button class="cbar-chip model-chip" type="button" :title="activeModelLabel" aria-label="选择模型">
                <span class="cbar-chip-label">{{ activeModelLabel }}</span>
                <el-icon class="chip-caret" aria-hidden="true"><ArrowDown /></el-icon>
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <template v-if="usableModels.length">
                    <el-dropdown-item v-for="profile in usableModels" :key="profile.id" :command="profile.id">
                      <span class="model-opt">
                        <strong>{{ profile.name || profile.model }}</strong>
                        <em>{{ profile.model }}</em>
                      </span>
                    </el-dropdown-item>
                  </template>
                  <el-dropdown-item v-else disabled>先在模型配置里连接厂商并获取模型</el-dropdown-item>
                  <el-dropdown-item divided command="__manage">管理模型配置…</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-popover placement="top-end" :width="280" trigger="click" popper-class="effort-popover">
              <template #reference>
                <button class="cbar-chip" type="button" :title="`对话强度：${effortLabels[chat.effort]}`" aria-label="选择对话强度">
                  <span class="cbar-chip-label">{{ effortLabels[chat.effort] }}</span>
                </button>
              </template>
              <!-- ChatGPT 式思考强度滑杆：圆点档位，点击即切换。 -->
              <div class="effort-pop">
                <div class="effort-pop-head">
                  <strong>{{ effortLabels[chat.effort] }}</strong>
                  <span class="effort-pop-model" :title="chat.model">{{ chat.model || "未选择模型" }}</span>
                </div>
                <div class="effort-slider" role="slider" aria-label="对话强度" :aria-valuetext="effortLabels[chat.effort]">
                  <button
                    v-for="(item, index) in efforts"
                    :key="item"
                    type="button"
                    :class="['effort-dot', { current: item === chat.effort }]"
                    :title="effortLabels[item]"
                    :aria-label="effortLabels[item]"
                    @click="chat.setEffort(item)"
                  ></button>
                </div>
                <div class="effort-scale">
                  <span>极简</span>
                  <span>极高</span>
                </div>
              </div>
            </el-popover>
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
              v-else
              class="composer-action send-action"
              type="submit"
              title="发送消息"
              :disabled="chat.submitDisabled"
            >
              <el-icon><Top /></el-icon>
            </button>
          </div>
        </div>
      </form>
      <p class="composer-foot">内容由 AI 生成，请注意核查</p>
    </div>
  </div>
</template>
