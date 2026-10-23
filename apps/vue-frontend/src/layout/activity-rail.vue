<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { ChatDotRound, Cpu, Film, Key, MagicStick, Moon, Odometer, Plus, Search, Setting, Sunny, Timer } from "@element-plus/icons-vue";
import { useChatStore } from "../stores/chat";

const chat = useChatStore();
const route = useRoute();
const router = useRouter();

const items = [
  { id: "new", label: "新会话", icon: Plus, path: "" },
  { id: "chat", label: "会话", icon: ChatDotRound, path: "/chat" },
  { id: "anime", label: "动漫工坊", icon: Film, path: "/anime" },
  { id: "model", label: "模型配置", icon: Key, path: "/model" },
  { id: "dashboard", label: "仪表盘", icon: Odometer, path: "/dashboard" },
  { id: "plugins", label: "插件", icon: Cpu, path: "/plugins" },
  { id: "skills", label: "技能", icon: MagicStick, path: "/skills" },
  { id: "automations", label: "自动化", icon: Timer, path: "/automations", desktopOnly: true },
  { id: "settings", label: "设置", icon: Setting, path: "/settings" },
].filter((item) => chat.isElectron || !item.desktopOnly);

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
  <nav class="activity-rail" aria-label="活动栏">
    <div class="rail-nav">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        :class="['rail-btn', { active: item.id !== 'new' && item.path === route.path }]"
        :title="item.label"
        :aria-label="item.label"
        @click="activate(item)"
      >
        <el-icon><component :is="item.icon" /></el-icon>
        <span class="rail-label">{{ item.label }}</span>
        <span v-if="item.id === 'chat' && chat.workingCount" class="rail-badge">{{ chat.workingCount }}</span>
        <span v-else-if="item.id === 'model' && !chat.credentialsReady" class="rail-badge warn">!</span>
      </button>
    </div>
    <div class="rail-tools">
      <button type="button" class="rail-btn" title="命令面板 Ctrl+K" aria-label="查询" @click="chat.togglePalette(true)">
        <el-icon><Search /></el-icon>
        <span class="rail-label">查询</span>
      </button>
      <button
        type="button"
        class="rail-btn"
        :title="chat.theme === 'dark' ? '浅色主题' : '深色主题'"
        aria-label="切换主题"
        @click="chat.setTheme()"
      >
        <el-icon><Sunny v-if="chat.theme === 'dark'" /><Moon v-else /></el-icon>
        <span class="rail-label">主题</span>
      </button>
    </div>
  </nav>
</template>
