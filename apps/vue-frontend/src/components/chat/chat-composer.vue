<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, type Ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowDown, Close, Delete, Document, EditPen, Guide, Picture, Plus, Setting, Top, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { pickPrimaryNextStep } from "../../lib/next-steps";
import { useWorkflowStore } from "../../stores/workflow";
import type { ChatMode, ImageAttachment, Personality, QueuedDraft, ReasoningEffort } from "../../lib/chat-types";
import { attachmentSummary, formatAttachmentSize, isImageAttachment, isTextAttachment } from "../../lib/chat-types";
import { PERMISSION_LEVELS, confirmFullAccess, permissionLevelIndex, permissionLevelOf, type PermissionLevelValue } from "../../lib/permission-levels";
import { BUILTIN_SKILLS } from "../../lib/workbench-helpers";
import BranchPicker from "./branch-picker.vue";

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
// 模式悬浮提示：说明三种模式各自的工具权限与适用场景。
const modeHints: Record<ChatMode, string> = {
  agent: "智能体：可调用工具读写文件、执行命令、操作 Git / 浏览器，并把相互独立的部分分派给子智能体并行处理",
  chat: "聊天：纯对话，不调用工具、不改动工作区",
  plan: "计划：只读调研并生成步骤计划，批准后再切到智能体执行",
};
const effortLabels: Record<ReasoningEffort, string> = { minimal: "极简", low: "低", medium: "中", high: "高", xhigh: "极高" };
// 思考强度进度条：当前档位序号与填充百分比，供滑块轨道绘制进度。
const effortIndex = computed(() => Math.max(0, efforts.indexOf(chat.effort)));
const effortPercent = computed(() => (effortIndex.value / (efforts.length - 1)) * 100);
// 拖动进度条时按档位取整并切换思考强度。
function onEffortSlide(event: Event) {
  const next = efforts[Number((event.target as HTMLInputElement).value)];
  if (next && next !== chat.effort) chat.setEffort(next);
}
// 执行权限：三级滑块当前定位、拖动预览档位与填充百分比，交互与思考强度一致。
const permissionSliderIndex = ref(permissionLevelIndex(chat.permission));
const currentPermission = computed(() => permissionLevelOf(chat.permission));
const previewPermission = computed(() => PERMISSION_LEVELS[permissionSliderIndex.value] || currentPermission.value);
const permissionPercent = computed(() => (permissionSliderIndex.value / (PERMISSION_LEVELS.length - 1)) * 100);
const permissionTitle = computed(() => `执行权限：${currentPermission.value.label}（${currentPermission.value.hint}）`);
watch(() => chat.permission, (mode) => {
  permissionSliderIndex.value = permissionLevelIndex(mode);
});
// 拖动权限滑块时先预览目标档位，松手后再确认并生效。
function onPermissionSlide(event: Event) {
  permissionSliderIndex.value = Number((event.target as HTMLInputElement).value);
}
// 切换执行权限：进入完全访问前先二次确认，取消则保持原档位并还原滑块。
async function choosePermission(value: PermissionLevelValue) {
  const index = PERMISSION_LEVELS.findIndex((item) => item.value === value);
  if (index < 0) return false;
  permissionSliderIndex.value = index;
  if (value === currentPermission.value.value) return true;
  if (value === "full" && !(await confirmFullAccess())) {
    permissionSliderIndex.value = permissionLevelIndex(chat.permission);
    return false;
  }
  chat.setPermission(value);
  return true;
}
// 滑块松手时应用所选档位；被二次确认取消时把滑块退回原档位。
async function onPermissionCommit(event: Event) {
  const input = event.target as HTMLInputElement;
  const level = PERMISSION_LEVELS[Number(input.value)];
  if (!level) {
    permissionSliderIndex.value = permissionLevelIndex(chat.permission);
    input.value = String(permissionLevelIndex(chat.permission));
    return;
  }
  const applied = await choosePermission(level.value);
  if (!applied) input.value = String(permissionLevelIndex(chat.permission));
}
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
// 把 token 数格式化为易读文本：百万级显示 1M，其余显示千分位整数与配置选项一致。
function formatContextTokens(value: number) {
  const rounded = Math.max(0, Math.round(value));
  if (rounded >= 1000000) return `${(rounded / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  return rounded.toLocaleString("en-US");
}
// 当前剩余上下文统计：按所选模型上下文窗口减去本会话最近一次用量。
const contextRemainingText = computed(() => `${formatContextTokens(chat.contextRemaining)} / ${formatContextTokens(chat.contextWindow)}`);
const contextRemainingTitle = computed(() => `剩余上下文 ${chat.contextRemaining} tokens · 已用 ${chat.contextUsed} / 窗口 ${chat.contextWindow}`);
// 当前工作区所在的 Git 分支；非 Git 仓库时为空不显示。
const gitBranch = computed(() => chat.workspace.branch || "");
// 图片附件与消息队列插件开关：关闭后隐藏入口并停止对应交互。
const imagesEnabled = computed(() => chat.pluginEnabled("images"));
const queueEnabled = computed(() => chat.pluginEnabled("queue"));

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
  if (!imagesEnabled.value) return;
  fileInput.value?.click();
}

function handleImageChange(event: Event) {
  if (!imagesEnabled.value) return;
  const target = event.target as HTMLInputElement;
  void chat.addFiles(Array.from(target.files || []));
  target.value = "";
}

function handlePaste(event: ClipboardEvent) {
  const files = Array.from(event.clipboardData?.files || []);
  if (files.length) {
    if (!imagesEnabled.value) return;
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

// 排队消息行内编辑：保存当前编辑项与输入内容，同一时间只编辑一条。
const editingQueuedId = ref("");
const editingQueuedContent = ref("");

// 进入排队消息编辑并聚焦编辑框，光标停在末尾便于继续修改；模板 ref 位于 v-for 内只能通过查询获取真实元素。
async function startEditQueued(queued: QueuedDraft) {
  editingQueuedId.value = queued.id;
  editingQueuedContent.value = queued.content;
  await nextTick();
  const editor = document.querySelector(".queue-edit-input") as HTMLTextAreaElement | null;
  if (editor) {
    editor.focus();
    editor.setSelectionRange(editor.value.length, editor.value.length);
  }
}

// 退出排队消息编辑并清空临时内容。
function cancelEditQueued() {
  editingQueuedId.value = "";
  editingQueuedContent.value = "";
}

// 保存排队消息正文；仅空白且无附件时拒绝保存，其余保留原附件并刷新引用信息。
function commitEditQueued(id: string) {
  if (!chat.thread.queued.some((item) => item.id === id)) {
    cancelEditQueued();
    return;
  }
  if (!chat.updateQueuedMessage(id, editingQueuedContent.value)) {
    chat.notify("排队消息内容不能为空");
    return;
  }
  cancelEditQueued();
}

// 排队编辑框快捷键：Enter 保存、Shift+Enter 换行、Esc 取消。
function onQueueEditKeydown(event: KeyboardEvent, id: string) {
  if (event.isComposing) return;
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    event.stopPropagation();
    commitEditQueued(id);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    cancelEditQueued();
  }
}

// 排队项被发送、删除、清空、插件关闭或切换会话时退出编辑，避免残留失效状态。
watch(() => chat.thread.id, cancelEditQueued);
watch(() => chat.thread.queued.some((item) => item.id === editingQueuedId.value), (exists) => {
  if (editingQueuedId.value && !exists) cancelEditQueued();
});
watch(queueEnabled, (enabled) => {
  if (!enabled) cancelEditQueued();
});

function hasDraggedFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types || []).includes("Files");
}

function handleDragEnter(event: DragEvent) {
  if (!imagesEnabled.value || !hasDraggedFiles(event)) return;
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
  if (!imagesEnabled.value) return;
  void chat.addFiles(Array.from(event.dataTransfer?.files || []));
}

// 补全插入后把焦点与光标交还输入框，保证鼠标点选后仍能继续输入。
function focusInputAtEnd() {
  void nextTick(() => {
    const input = inputRef.value;
    if (!input) return;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
}

function applySlash(name: string) {
  const command = chat.commands.find(name);
  historyCursor.value = -1;
  if (command?.args) {
    chat.input = `/${name} `;
    focusInputAtEnd();
    return;
  }
  chat.input = "";
  void command?.run("");
}

function applyMention(path: string) {
  chat.input = chat.input.replace(/(^|\s)@[^\s@]*$/, `$1@${path} `);
  focusInputAtEnd();
}

function applySkill(name: string) {
  chat.input = chat.input.replace(/\$[a-z0-9-]*$/i, `$${name} `);
  focusInputAtEnd();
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

// 当前默认下一步建议文案：任务完成后显示为输入框提示，按 Tab 默认带入。
const nextStepPlaceholder = computed(() => pickPrimaryNextStep(chat.nextStepSuggestions)?.prompt || "");
// 根据生成、队列插件和中断状态提示接下来可以执行的输入操作；空闲时优先显示下一步建议文案。
const placeholder = computed(() => {
  if (chat.vimMode && !chat.vimInsert) return "-- NORMAL --  按 i 插入";
  if (chat.loading) {
    if (!queueEnabled.value) return "回复中，请等待当前回复结束";
    return chat.sendWithEnter ? "回复中，可输入下一条消息排队" : "回复中，可用 Ctrl+Enter 立即发送";
  }
  if (chat.canResume) return "回复已中断，可以继续或发送新消息";
  if (nextStepPlaceholder.value) return nextStepPlaceholder.value;
  return "随意输入";
});
// 输入框悬停提示：说明下一步建议可用 Tab 带入与切换。
const placeholderTitle = computed(() => nextStepPlaceholder.value ? `下一步建议：按 Tab 带入，Shift+Tab 切换` : undefined);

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
  // 下一步建议快捷填充：输入框为空或内容正是建议文案时，Tab 填入并轮换，Shift+Tab 反向轮换。
  if (event.key === "Tab" && !event.ctrlKey && !event.metaKey && !event.altKey) {
    if (chat.applyNextStepSuggestion(event.shiftKey ? -1 : 1)) {
      event.preventDefault();
      return;
    }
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
    if (queueEnabled.value && chat.loading && !chat.input.trim() && !chat.attachments.length && chat.thread.queued.length) {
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
    <div v-if="queueEnabled && chat.thread.queued.length" class="message-queue" aria-label="等待发送的消息">
      <div class="queue-head">
        <strong>排队 {{ chat.thread.queued.length }}</strong>
        <span>{{ chat.loading ? "当前回复结束后依次发送" : "已暂停，不会自动发出" }}</span>
        <button v-if="!chat.loading" class="queue-guide" type="button" @click="chat.sendNow()">开始发送</button>
        <button class="queue-clear" type="button" @click="chat.clearQueuedMessages()">清空</button>
      </div>
      <div v-for="queued in chat.thread.queued" :key="queued.id" class="queue-item" :class="{ editing: editingQueuedId === queued.id }">
        <img v-if="firstImage(queued.images)" class="queue-image" :src="firstImage(queued.images)?.dataUrl" :alt="firstImage(queued.images)?.name" />
        <template v-if="editingQueuedId === queued.id">
          <textarea
            v-model="editingQueuedContent"
            class="queue-edit-input"
            rows="2"
            aria-label="编辑排队消息"
            @keydown="onQueueEditKeydown($event, queued.id)"
          />
          <button class="queue-save" type="button" @click="commitEditQueued(queued.id)">保存</button>
          <button class="queue-cancel" type="button" @click="cancelEditQueued">取消</button>
        </template>
        <template v-else>
          <span class="queue-content" :title="queuePreview(queued)">{{ queuePreview(queued) }}</span>
          <button class="queue-edit" type="button" title="编辑等待消息" aria-label="编辑等待消息" @click="startEditQueued(queued)">
            <el-icon><EditPen /></el-icon>
          </button>
          <button class="queue-guide" type="button" title="中断当前回复并立即发送" @click="chat.sendNow(queued.id)">
            <el-icon><Guide /></el-icon>
            <span>立即发送</span>
          </button>
          <button class="queue-delete" type="button" title="删除等待消息" aria-label="删除等待消息" @click="chat.removeQueuedMessage(queued.id)">
            <el-icon><Delete /></el-icon>
          </button>
        </template>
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
          :title="chat.usage ? `上下文 ${chat.contextPercent}% · 当前占用 ${chat.contextUsed} tokens · 本回合输入 ${chat.usage.input} · 缓存 ${chat.usage.cached} · 输出 ${chat.usage.output}` : `上下文 ${chat.contextPercent}% · 当前占用 ${chat.contextUsed} tokens`"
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
        <div v-if="imagesEnabled && draggingImage" class="drop-overlay">
          <el-icon><Picture /></el-icon>
          <span>释放图片或文本文件即可添加</span>
        </div>
        <div v-if="imagesEnabled && chat.attachments.length" class="attachment-list">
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
          :title="placeholderTitle"
          aria-label="输入消息"
          @keydown="handleKeydown"
          @paste="handlePaste"
        />
        <div class="composer-toolbar">
          <input v-if="imagesEnabled" ref="fileInput" class="file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif,.txt,.json,.md,text/plain,application/json" multiple @change="handleImageChange" />
          <button v-if="imagesEnabled" class="composer-icon" type="button" title="添加图片或文本文件" aria-label="添加附件" @click="openImagePicker"><el-icon><Plus /></el-icon></button>

          <!-- 模式是每次对话都会改的，留在手边；语气 / fast / 分派等配置项收进「设置」。 -->
          <div class="composer-modes" role="group" aria-label="对话模式">
            <button
              v-for="mode in modes"
              :key="mode"
              type="button"
              class="mode-chip"
              :class="{ on: chat.thread.mode === mode }"
              :title="modeHints[mode]"
              :aria-pressed="chat.thread.mode === mode"
              @click="chat.setMode(mode)"
            >{{ modeLabels[mode] }}</button>
          </div>

          <!-- 执行权限紧挨对话模式；三级滑块弹出选择，完全访问需二次确认。 -->
          <el-popover placement="top-start" :width="288" trigger="click" popper-class="permission-popover">
            <template #reference>
              <button
                class="cbar-chip permission-chip"
                :data-tone="currentPermission.tone"
                type="button"
                :title="permissionTitle"
                aria-label="选择执行权限"
              >
                <span class="perm-dot" :data-tone="currentPermission.tone" aria-hidden="true"></span>
                <span class="cbar-chip-label">{{ currentPermission.label }}</span>
                <el-icon class="chip-caret" aria-hidden="true"><ArrowDown /></el-icon>
              </button>
            </template>
            <!-- 权限弹层：头部显示当前档位与风险等级，下方滑块沿用思考强度的三段刻度。 -->
            <div class="permission-pop" :data-tone="previewPermission.tone" :style="{ '--pct': `${permissionPercent}%` }">
              <div class="permission-pop-head">
                <span class="permission-pop-title">
                  <span class="perm-dot" :data-tone="previewPermission.tone" aria-hidden="true"></span>
                  <strong>{{ previewPermission.label }}</strong>
                </span>
                <span class="permission-pop-badge">{{ previewPermission.badge }}</span>
              </div>
              <p class="permission-pop-hint">{{ previewPermission.hint }}</p>
              <div class="permission-bar">
                <input
                  class="permission-range"
                  type="range"
                  min="0"
                  :max="PERMISSION_LEVELS.length - 1"
                  step="1"
                  :value="permissionSliderIndex"
                  aria-label="执行权限"
                  :aria-valuetext="previewPermission.label"
                  @input="onPermissionSlide"
                  @change="onPermissionCommit"
                />
                <div class="permission-ticks" role="group" aria-label="执行权限档位">
                  <button
                    v-for="(level, index) in PERMISSION_LEVELS"
                    :key="level.value"
                    type="button"
                    :class="['permission-tick', { current: index === permissionSliderIndex }]"
                    :aria-pressed="index === permissionSliderIndex"
                    :title="level.hint"
                    @click="choosePermission(level.value)"
                  >{{ level.label }}</button>
                </div>
              </div>
            </div>
          </el-popover>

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
              <!-- 思考强度进度条：拖动滑块或点击下方档位切换。 -->
              <div class="effort-pop">
                <div class="effort-pop-head">
                  <strong>{{ effortLabels[chat.effort] }}</strong>
                  <span class="effort-pop-model" :title="chat.model">{{ chat.model || "未选择模型" }}</span>
                </div>
                <div class="effort-bar" :style="{ '--pct': `${effortPercent}%` }">
                  <input
                    class="effort-range"
                    type="range"
                    min="0"
                    :max="efforts.length - 1"
                    step="1"
                    :value="effortIndex"
                    aria-label="对话强度"
                    :aria-valuetext="effortLabels[chat.effort]"
                    @input="onEffortSlide"
                  />
                  <div class="effort-ticks" role="group" aria-label="对话强度档位">
                    <button
                      v-for="item in efforts"
                      :key="item"
                      type="button"
                      :class="['effort-tick', { current: item === chat.effort }]"
                      :aria-pressed="item === chat.effort"
                      :title="effortLabels[item]"
                      @click="chat.setEffort(item)"
                    >{{ effortLabels[item] }}</button>
                  </div>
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
      <!-- 输入框下方：剩余上下文统计、当前 Git 分支与内容提示。 -->
      <p class="composer-foot">
        <span class="composer-meta-item" :title="contextRemainingTitle">剩余上下文 {{ contextRemainingText }}</span>
        <BranchPicker v-if="gitBranch" />
        <span class="composer-meta-item">内容由 AI 生成，请注意核查</span>
      </p>
    </div>
  </div>
</template>
