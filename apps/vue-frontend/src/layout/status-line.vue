<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useChatStore } from "../stores/chat";

const chat = useChatStore();
const router = useRouter();
const cwd = computed(() => chat.workspace.available ? (chat.workspace.cwd || "工作区") : "工作区未接入");
</script>

<template>
  <footer class="status-line" aria-label="状态栏">
    <span v-if="chat.isElectron">{{ cwd }}</span>
    <button type="button" class="status-link" :class="{ warn: !chat.credentialsReady }" @click="router.push('/model')">
      {{ chat.modelStatusLabel }}
    </button>
    <span>{{ chat.thread.mode }}</span>
    <span v-if="chat.isElectron">本地</span>
    <span :class="{ warn: chat.contextPercent >= 80 }">{{ chat.contextPercent }}% ctx</span>
    <button v-if="chat.contextPercent >= 80" type="button" class="status-link" @click="chat.compactThread()">压缩</button>
    <span>插件 {{ chat.uiPlugins().length }}</span>
    <span v-if="chat.loading">回合进行中</span>
    <span v-else-if="chat.canResume">已中断，可继续</span>
    <span v-if="chat.thread.queued.length">队列 {{ chat.thread.queued.length }}</span>
    <span v-else-if="chat.notice">{{ chat.notice }}</span>
  </footer>
</template>
