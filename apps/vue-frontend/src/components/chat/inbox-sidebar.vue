<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Delete, DocumentCopy, DArrowLeft, FolderOpened, Plus, Search, Star, StarFilled } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";
import type { Thread } from "../../lib/chat-types";
import { formatRelative, groupThreads } from "../../lib/workbench-helpers";

const chat = useChatStore();
const router = useRouter();
const searchRef = ref<HTMLInputElement>();

watch(() => chat.focusThreadSearch, async () => {
  await nextTick();
  searchRef.value?.focus();
});

const grouped = computed(() => {
  if (chat.threadQuery.trim()) {
    return [{ id: "search", label: "搜索结果", items: chat.visibleThreads as Thread[] }];
  }
  return groupThreads(chat.visibleThreads);
});

function openThread(id: string) {
  chat.selectThread(id);
  void router.push("/chat");
}

function snippet(item: Thread) {
  if (chat.isThreadLoading(item.id)) return "正在回复…";
  if (chat.isThreadPaused(item.id)) return "已中断，可继续";
  if (item.queued.length) return `排队 ${item.queued.length} 条`;
  const last = [...item.items].reverse().find((entry) => entry.kind === "message" && entry.text.trim());
  if (last) return last.text.replace(/\s+/g, " ").slice(0, 36);
  if (item.goal) return item.goal;
  return `${item.mode} · ${formatRelative(item.updatedAt)}`;
}

function createAndOpen() {
  chat.newThread();
  void router.push("/chat");
}
</script>

<template>
  <aside class="inbox-sidebar" aria-label="会话 Inbox">
    <div class="inbox-top">
      <div class="inbox-heading">
        <strong>会话</strong>
        <span>{{ chat.visibleThreads.length }}</span>
        <button type="button" class="inbox-add" title="新会话" aria-label="新会话" @click="createAndOpen">
          <el-icon><Plus /></el-icon>
        </button>
        <button type="button" class="inbox-add" title="折叠会话列表 Ctrl+[" aria-label="折叠会话列表" @click="chat.toggleSidebar()">
          <el-icon><DArrowLeft /></el-icon>
        </button>
      </div>
      <label class="rail-search">
        <el-icon><Search /></el-icon>
        <input ref="searchRef" v-model="chat.threadQuery" type="search" placeholder="搜索标题或内容" aria-label="搜索会话" />
      </label>
    </div>
    <div class="rail-list">
      <section v-for="group in grouped" :key="group.id" class="inbox-group">
        <h2>{{ group.label }}</h2>
        <div
          v-for="item in group.items"
          :key="item.id"
          :class="['rail-item', { active: item.id === chat.activeId, pinned: item.pinned }]"
          role="button"
          tabindex="0"
          @click="openThread(item.id)"
          @keydown.enter="openThread(item.id)"
        >
          <span class="activity-dot" :data-state="chat.threadActivity(item)"></span>
          <span class="rail-copy">
            <span class="rail-title">
              <el-icon v-if="item.pinned" class="pin-mark"><StarFilled /></el-icon>
              {{ item.title }}
            </span>
            <span class="rail-meta">{{ snippet(item) }}</span>
          </span>
          <span class="rail-actions">
            <button type="button" :title="item.pinned ? '取消置顶' : '置顶'" @click.stop="chat.togglePin(item.id)">
              <el-icon><StarFilled v-if="item.pinned" /><Star v-else /></el-icon>
            </button>
            <button type="button" title="分叉" @click.stop="openThread(item.id); chat.forkThread()"><el-icon><DocumentCopy /></el-icon></button>
            <button type="button" title="归档" @click.stop="openThread(item.id); chat.archiveThread()"><el-icon><FolderOpened /></el-icon></button>
            <button type="button" title="删除" @click.stop="openThread(item.id); chat.deleteThread()"><el-icon><Delete /></el-icon></button>
          </span>
        </div>
      </section>
      <p v-if="!chat.visibleThreads.length" class="rail-empty">没有匹配的会话</p>
    </div>
    <details v-if="chat.archivedThreads.length" class="rail-archive">
      <summary>已归档 {{ chat.archivedThreads.length }}</summary>
      <button v-for="item in chat.archivedThreads" :key="item.id" type="button" class="rail-item" @click="chat.restoreThread(item.id); router.push('/chat')">
        <span class="rail-title">{{ item.title }}</span>
      </button>
    </details>
  </aside>
</template>
