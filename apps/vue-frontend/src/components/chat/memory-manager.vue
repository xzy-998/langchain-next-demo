<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { Delete, EditPen, Plus } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { MemoryItem } from "../../lib/chat-types";

// Claude 式长期记忆管理：手动增删改查、自动记忆开关，记忆随对话注入系统提示。
const chat = useChatStore();
const editing = ref<null | { id: string; value: string }>(null);
const editInput = ref<HTMLInputElement>();

watch(() => chat.memoryManagerOpen, (open) => {
  if (open) {
    chat.memoryDraft = "";
    editing.value = null;
  }
});

watch(editing, async (value) => {
  if (!value) return;
  await nextTick();
  editInput.value?.focus();
});

function add() {
  if (chat.addMemory(chat.memoryDraft)) chat.memoryDraft = "";
}

function startEdit(item: MemoryItem) {
  editing.value = { id: item.id, value: item.content };
}

function commitEdit() {
  const target = editing.value;
  if (!target) return;
  chat.updateMemory(target.id, target.value);
  editing.value = null;
}

function cancelEdit() {
  editing.value = null;
}

function formatTime(ts: number) {
  const date = new Date(ts);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
</script>

<template>
  <el-dialog
    v-model="chat.memoryManagerOpen"
    title="长期记忆"
    width="min(560px, calc(100vw - 48px))"
    append-to-body
    class="memory-dialog"
  >
    <p class="memory-lead">记忆会注入每一次对话，让助手跨会话记住你的偏好、项目约定和重要背景。输入 # 开头的消息可随手保存，/remember 命令也可以。</p>

    <div class="memory-auto">
      <div>
        <strong>自动记忆</strong>
        <span>回合结束后由模型自动提取值得记住的信息（需要已配置模型）</span>
      </div>
      <el-switch :model-value="chat.autoMemory" @change="(value: boolean) => chat.setAutoMemory(value)" />
    </div>

    <div class="memory-add">
      <input
        v-model="chat.memoryDraft"
        placeholder="添加一条记忆，例如：项目约定用 pnpm，提交前必须跑测试"
        aria-label="添加记忆"
        @keydown.enter.prevent="add"
      />
      <button type="button" class="memory-add-btn" :disabled="!chat.memoryDraft.trim()" @click="add">
        <el-icon aria-hidden="true"><Plus /></el-icon>
        保存
      </button>
    </div>

    <div class="memory-list">
      <div v-for="item in chat.memories" :key="item.id" class="memory-item">
        <template v-if="editing?.id === item.id">
          <span class="memory-edit">
            <input
              ref="editInput"
              v-model="editing.value"
              aria-label="编辑记忆"
              @keydown.enter.prevent="commitEdit"
              @keydown.esc.prevent="cancelEdit"
              @blur="commitEdit"
            />
          </span>
        </template>
        <template v-else>
          <p class="memory-content">{{ item.content }}</p>
          <div class="memory-meta">
            <span class="memory-tag" :data-source="item.source">{{ item.source === "auto" ? "自动提取" : "手动" }}</span>
            <span class="memory-time">{{ formatTime(item.createdAt) }}</span>
            <span class="memory-actions">
              <button type="button" title="编辑" @click="startEdit(item)"><el-icon aria-hidden="true"><EditPen /></el-icon></button>
              <button type="button" title="删除" @click="chat.removeMemory(item.id)"><el-icon aria-hidden="true"><Delete /></el-icon></button>
            </span>
          </div>
        </template>
      </div>
      <p v-if="!chat.memories.length" class="memory-empty">还没有记忆。用 # 开头输入一句话，或在对话里开启自动记忆。</p>
    </div>
  </el-dialog>
</template>

<style scoped>
.memory-lead {
  margin: 0 0 12px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}
.memory-auto {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid color-mix(in srgb, var(--ink) 8%, transparent);
}
.memory-auto strong { display: block; font-size: 13px; }
.memory-auto span {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}
.memory-add {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.memory-add input {
  flex: 1;
  min-width: 0;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-size: 13px;
}
.memory-add input:focus { border-color: color-mix(in srgb, var(--ink) 30%, var(--line)); }
.memory-add-btn {
  display: inline-flex;
  height: 36px;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: var(--bg);
  font-size: 13px;
  font-weight: 600;
}
.memory-add-btn:hover:enabled { background: color-mix(in srgb, var(--ink) 88%, var(--bg)); }
.memory-add-btn:disabled { opacity: 0.4; }
.memory-list {
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
.memory-item {
  padding: 12px 0;
}
.memory-item + .memory-item {
  border-top: 1px solid color-mix(in srgb, var(--ink) 7%, transparent);
}
.memory-content {
  margin: 0;
  color: var(--ink);
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.memory-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
.memory-tag {
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: 11px;
}
.memory-tag[data-source="auto"] { color: var(--ok); }
.memory-time { color: var(--muted); font-size: 11px; }
.memory-actions { margin-left: auto; display: inline-flex; gap: 2px; }
.memory-actions button {
  display: grid;
  width: 26px;
  height: 26px;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
}
.memory-actions button:hover { background: var(--surface-2); color: var(--ink); }
.memory-actions button:hover:nth-of-type(2) { color: var(--danger); }
.memory-edit { display: block; }
.memory-edit input {
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid color-mix(in srgb, var(--ink) 35%, var(--line));
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-size: 13px;
}
.memory-empty {
  margin: 0;
  padding: 28px 0 20px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}
</style>
