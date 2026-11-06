<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { ChatDotRound, Connection, Key, Moon, Plus, Setting, Sunny, Fold, Expand, Clock, DocumentCopy } from "@element-plus/icons-vue";
import { useChatStore } from "../stores/chat";
import { useAutomationsStore } from "../stores/automations";

const chat = useChatStore();
const automations = useAutomationsStore();
const route = useRoute();
const router = useRouter();

const items = [
  { id: "new", label: "新会话", icon: Plus, path: "" },
  { id: "chat", label: "会话", icon: ChatDotRound, path: "/chat" },
  { id: "model", label: "模型配置", icon: Key, path: "/model" },
  { id: "workflows", label: "AI 协作", icon: Connection, path: "/workflows" },
  { id: "automations", label: "自动化", icon: Clock, path: "/automations" },
  { id: "code-review", label: "代码对比", icon: DocumentCopy, path: "/code-review" },
];

// 根据活动栏选择打开页面，新建操作继续使用普通会话入口。
function activate(item: (typeof items)[number]) {
  if (item.id === "new") {
    chat.newThread();
    void router.push("/chat");
    return;
  }
  void router.push(item.path);
}
</script>

<template>
  <nav class="activity-rail" :class="{ 'is-collapsed': chat.sidebarCollapsed }" aria-label="活动栏">
    <!-- 主要入口常驻，其他能力仍可从命令面板访问。 -->
    <div class="rail-nav">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        :class="['rail-btn', { active: item.id !== 'new' && item.path === route.path }]"
        :title="item.id === 'automations' && automations.unreadCount ? `${item.label}（${automations.unreadCount} 条未读）` : item.label"
        :aria-label="item.id === 'automations' && automations.unreadCount ? `${item.label}（${automations.unreadCount} 条未读）` : item.label"
        @click="activate(item)"
      >
        <el-icon><component :is="item.icon" /></el-icon>
        <span class="rail-label">{{ item.label }}</span>
        <span v-if="item.id === 'chat' && chat.workingCount" class="rail-badge">{{ chat.workingCount }}</span>
        <span v-else-if="item.id === 'model' && !chat.credentialsReady" class="rail-badge warn">!</span>
        <span v-else-if="item.id === 'automations' && automations.unreadCount" class="rail-badge">{{ automations.unreadCount }}</span>
      </button>
    </div>
    <slot />
    <!-- 设置、主题与侧栏折叠收在底部。 -->
    <div class="rail-tools">
      <button type="button" class="rail-btn" title="设置" aria-label="设置" @click="router.push('/settings')"><el-icon><Setting /></el-icon></button>
      <button
        type="button"
        class="rail-btn"
        :title="chat.theme === 'dark' ? '浅色主题' : '深色主题'"
        aria-label="切换主题"
        @click="chat.setTheme()"
      >
        <el-icon><Sunny v-if="chat.theme === 'dark'" /><Moon v-else /></el-icon>
      </button>
      <button type="button" class="rail-btn" :title="chat.sidebarCollapsed ? '展开侧栏' : '折叠侧栏'" :aria-label="chat.sidebarCollapsed ? '展开侧栏' : '折叠侧栏'" @click="chat.toggleSidebar()"><el-icon><Expand v-if="chat.sidebarCollapsed" /><Fold v-else /></el-icon></button>
    </div>
  </nav>
</template>
