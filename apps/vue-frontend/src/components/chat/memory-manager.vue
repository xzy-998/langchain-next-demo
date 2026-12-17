<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { Delete, EditPen, Plus } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import { MEMORY_TYPES, type MemoryItem, type MemoryType } from "../../lib/chat-types";

// 长期记忆管理：每条记忆带分类（用户偏好/反馈/项目/参考）、一句话摘要与完整内容。
// 注入分两层：摘要索引常驻对话，完整内容由模型按需读取（read_memory 工具）。
const chat = useChatStore();
const addType = ref<MemoryType>("user");
const editing = ref<null | { id: string; description: string; type: MemoryType; content: string }>(null);
const editInput = ref<HTMLInputElement | HTMLInputElement[] | null>(null);

// 分类显示名。
const typeLabels: Record<MemoryType, string> = {
  user: "用户偏好",
  feedback: "反馈",
  project: "项目",
  reference: "参考",
};

watch(() => chat.memoryManagerOpen, (open) => {
  if (open) {
    chat.memoryDraft = "";
    editing.value = null;
    addType.value = "user";
  } else if (editing.value) {
    // 弹窗关闭时自动保存未提交的编辑，避免静默丢失。
    commitEdit();
  }
});

watch(editing, async (value) => {
  if (!value) return;
  await nextTick();
  // v-for 内的字符串 ref 会被 Vue 收集为数组，取首个元素聚焦。
  const el = Array.isArray(editInput.value) ? editInput.value[0] : editInput.value;
  el?.focus();
});

function add() {
  if (chat.addMemory(chat.memoryDraft, "manual", { type: addType.value })) chat.memoryDraft = "";
}

function startEdit(item: MemoryItem) {
  // 切换编辑目标前先保存当前未提交的修改，避免静默丢失。
  if (editing.value && editing.value.id !== item.id) commitEdit();
  editing.value = { id: item.id, description: item.description, type: item.type, content: item.content };
}

function commitEdit() {
  const target = editing.value;
  if (!target) return;
  chat.updateMemory(target.id, { description: target.description, type: target.type, content: target.content });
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
    width="min(600px, calc(100vw - 48px))"
    append-to-body
    class="memory-dialog"
  >
    <p class="memory-lead">记忆分两类信息：一句话摘要随对话常驻（索引），完整内容由助手按需读取。分类帮助助手判断相关性：用户偏好、反馈、项目、参考。输入 # 开头的消息可随手保存，自动记忆会在回合结束后对照已有索引提取。</p>

    <div class="memory-auto">
      <div>
        <strong>自动记忆</strong>
        <span>回合结束后由模型对照已有记忆索引提取，重复信息合并更新而不是新增（需要已配置模型）</span>
      </div>
      <el-switch :model-value="chat.autoMemory" @change="(value: boolean) => chat.setAutoMemory(value)" />
    </div>

    <div class="memory-add">
      <select v-model="addType" class="memory-type-select" aria-label="选择记忆分类">
        <option v-for="type in MEMORY_TYPES" :key="type" :value="type">{{ typeLabels[type] }}</option>
      </select>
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
          <div class="memory-edit">
            <div class="memory-edit-row">
              <select v-model="editing.type" class="memory-type-select" aria-label="编辑记忆分类">
                <option v-for="type in MEMORY_TYPES" :key="type" :value="type">{{ typeLabels[type] }}</option>
              </select>
              <input
                ref="editInput"
                v-model="editing.description"
                placeholder="一句话摘要"
                aria-label="编辑记忆摘要"
                @keydown.enter.prevent="commitEdit"
                @keydown.esc.prevent="cancelEdit"
              />
            </div>
            <textarea
              v-model="editing.content"
              rows="2"
              placeholder="完整内容（Enter 换行）"
              aria-label="编辑记忆内容"
              @keydown.esc.prevent="cancelEdit"
            ></textarea>
            <div class="memory-edit-acts">
              <button type="button" class="memory-edit-save" @click="commitEdit">保存</button>
              <button type="button" class="memory-edit-cancel" @click="cancelEdit">取消</button>
            </div>
          </div>
        </template>
        <template v-else>
          <p class="memory-desc">{{ item.description || item.content }}</p>
          <p v-if="item.content !== item.description" class="memory-content">{{ item.content }}</p>
          <div class="memory-meta">
            <span class="memory-tag" :data-type="item.type">{{ typeLabels[item.type] }}</span>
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
.memory-type-select {
  height: 36px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-size: 13px;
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
.memory-desc {
  margin: 0;
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.memory-content {
  margin: 2px 0 0;
  color: var(--muted);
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
.memory-tag[data-type="user"] { color: var(--ink); }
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
.memory-edit-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.memory-edit-row .memory-type-select { flex: 0 0 auto; }
.memory-edit-row input {
  flex: 1;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border: 1px solid color-mix(in srgb, var(--ink) 35%, var(--line));
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-size: 13px;
}
.memory-edit textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--ink) 35%, var(--line));
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  outline: none;
  font-size: 13px;
  line-height: 1.5;
  resize: vertical;
}
.memory-edit-acts {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}
.memory-edit-acts button {
  height: 28px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.memory-edit-save { background: var(--ink); color: var(--bg); }
.memory-edit-cancel { background: var(--surface-2); color: var(--muted); }
.memory-empty {
  margin: 0;
  padding: 28px 0 20px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}
</style>
