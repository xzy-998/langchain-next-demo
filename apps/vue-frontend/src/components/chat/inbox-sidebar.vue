<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ChatDotRound, Search, StarFilled } from "@element-plus/icons-vue";
import { useChatStore } from "../../stores/chat";

const emit = defineEmits<{ navigate: [] }>();
const chat = useChatStore();
const router = useRouter();
const searchRef = ref<HTMLInputElement>();

// 由搜索命令打开侧栏后，将焦点移到会话搜索框。
watch(() => chat.focusThreadSearch, async () => {
  await nextTick();
  searchRef.value?.focus();
});

// 搜索结果统一展示，日常按置顶和最近会话区分。
const grouped = computed(() => {
  if (chat.threadQuery.trim()) return [{ label: "搜索结果", items: chat.visibleThreads }];
  const pinned = chat.visibleThreads.filter((item) => item.pinned);
  const recent = chat.visibleThreads.filter((item) => !item.pinned);
  return [
    { label: "置顶", items: pinned },
    { label: "最近会话", items: recent },
  ].filter((group) => group.items.length);
});

// 切换或恢复会话，再回到对话区。
function openThread(id: string, archived = false) {
  if (archived) chat.restoreThread(id);
  else chat.selectThread(id);
  emit("navigate");
  void router.push("/chat");
}
</script>

<template>
  <nav class="inbox-sidebar" aria-label="会话历史">
    <!-- 会话搜索。 -->
    <label class="rail-search">
      <el-icon aria-hidden="true"><Search /></el-icon>
      <input ref="searchRef" v-model="chat.threadQuery" type="search" placeholder="搜索会话" aria-label="搜索会话" />
    </label>

    <!-- 当前会话列表和可恢复的归档会话。 -->
    <div class="rail-list">
      <section v-for="group in grouped" :key="group.label" class="inbox-group">
        <h2>{{ group.label }}</h2>
        <button
          v-for="item in group.items"
          :key="item.id"
          type="button"
          class="sidebar-thread"
          :class="{ active: item.id === chat.activeId }"
          :aria-current="item.id === chat.activeId ? 'true' : undefined"
          :title="item.title"
          @click="openThread(item.id)"
        >
          <el-icon aria-hidden="true"><StarFilled v-if="item.pinned" /><ChatDotRound v-else /></el-icon>
          <span>{{ item.title }}</span>
          <span v-if="chat.threadActivity(item) === 'working'" class="sidebar-running" role="img" aria-label="运行中"></span>
        </button>
      </section>
      <p v-if="!chat.visibleThreads.length" class="rail-empty">{{ chat.threadQuery.trim() ? "没有匹配的会话" : "暂无会话" }}</p>
      <details v-if="chat.archivedThreads.length" class="rail-archive">
        <summary>已归档</summary>
        <button v-for="item in chat.archivedThreads" :key="item.id" type="button" class="sidebar-thread" @click="openThread(item.id, true)">
          <span>{{ item.title }}</span>
        </button>
      </details>
    </div>
  </nav>
</template>
