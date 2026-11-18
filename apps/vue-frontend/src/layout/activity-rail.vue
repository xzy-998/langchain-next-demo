<script setup lang="ts">
import { Close, Plus, Setting } from "@element-plus/icons-vue";
import { RouterLink, useRouter } from "vue-router";
import { useChatStore } from "../stores/chat";

defineProps<{ narrow: boolean }>();
const emit = defineEmits<{ navigate: []; dismiss: [] }>();
const chat = useChatStore();
const router = useRouter();

// 创建独立会话并返回对话区，窄屏选中后关闭抽屉。
function startChat() {
  chat.newThread();
  emit("navigate");
  void router.push("/chat");
}
</script>

<template>
  <aside id="chat-sidebar" class="chat-sidebar" aria-label="会话侧栏">
    <!-- 侧栏主操作。 -->
    <div class="chat-sidebar-head">
      <button type="button" class="sidebar-new-chat" @click="startChat">
        <el-icon aria-hidden="true"><Plus /></el-icon>
        新建对话
      </button>
      <button
        v-if="narrow"
        id="close-chat-sidebar"
        type="button"
        class="workspace-icon"
        aria-label="收起会话侧栏"
        @click="emit('dismiss')"
      ><el-icon aria-hidden="true"><Close /></el-icon></button>
    </div>

    <!-- 会话历史与模型入口。 -->
    <slot />
    <RouterLink class="sidebar-model" to="/model" @click="emit('navigate')">
      <el-icon aria-hidden="true"><Setting /></el-icon>
      模型配置
    </RouterLink>
  </aside>
</template>
