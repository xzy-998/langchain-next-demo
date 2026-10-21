<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { Delete, DocumentCopy, FolderOpened, Plus, Search } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";

const chat = useChatStore();
const searchRef = ref<HTMLInputElement>();

watch(() => chat.focusThreadSearch, async () => {
  await nextTick();
  searchRef.value?.focus();
});
</script>

<template>
  <aside class="thread-rail" aria-label="会话列表">
    <div class="rail-top">
      <button class="rail-new" type="button" @click="chat.newThread()">新会话</button>
      <label class="rail-search">
        <el-icon><Search /></el-icon>
        <input ref="searchRef" v-model="chat.threadQuery" type="search" placeholder="搜索会话" aria-label="搜索会话" />
      </label>
    </div>
    <div class="rail-list">
      <button
        v-for="item in chat.visibleThreads"
        :key="item.id"
        type="button"
        :class="['rail-item', { active: item.id === chat.activeId }]"
        @click="chat.selectThread(item.id)"
      >
        <span class="rail-title">{{ item.title }}</span>
        <span class="rail-meta">{{ item.mode }} · {{ new Date(item.updatedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) }}</span>
        <span class="rail-actions">
          <button type="button" title="分叉" @click.stop="chat.selectThread(item.id); chat.forkThread()">
            <el-icon><DocumentCopy /></el-icon>
          </button>
          <button type="button" title="归档" @click.stop="chat.selectThread(item.id); chat.archiveThread()">
            <el-icon><FolderOpened /></el-icon>
          </button>
          <button type="button" title="删除" @click.stop="chat.selectThread(item.id); chat.deleteThread()">
            <el-icon><Delete /></el-icon>
          </button>
        </span>
      </button>
      <p v-if="!chat.visibleThreads.length" class="rail-empty">没有匹配的会话</p>
    </div>
    <details v-if="chat.archivedThreads.length" class="rail-archive">
      <summary>已归档 {{ chat.archivedThreads.length }}</summary>
      <button v-for="item in chat.archivedThreads" :key="item.id" type="button" class="rail-item" @click="chat.restoreThread(item.id)">
        <span class="rail-title">{{ item.title }}</span>
      </button>
    </details>
    <button class="rail-new secondary" type="button" @click="chat.newThread()">
      <el-icon><Plus /></el-icon>
      新会话
    </button>
  </aside>
</template>
