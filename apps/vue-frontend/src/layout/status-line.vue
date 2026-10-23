<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useChatStore } from "../stores/chat";
import { cacheStatus } from "../lib/chat-cache";

const chat = useChatStore();
const router = useRouter();
// 底部只显示工作目录末级名称，完整路径保留在悬停提示中。
const cwd = computed(() => chat.workspace.available ? (chat.workspace.cwd?.split(/[\\/]/).pop() || "工作区") : "工作区未接入");
// 根据真实写入状态展示会话缓存进度，保存失败时保持可见提示。
const cacheLabel = computed(() => ({ loading: "读取缓存中", saved: "会话已保存", pending: "等待保存", saving: "正在保存", error: "保存失败" }[cacheStatus.value]));
</script>

<template>
  <footer class="status-line" aria-label="状态栏">
    <span v-if="chat.isElectron" class="status-workspace" :title="chat.workspace.cwd">{{ cwd }}</span>
    <button type="button" class="status-link" :class="{ warn: !chat.credentialsReady }" @click="router.push('/model')">
      {{ chat.modelStatusLabel }}
    </button>
    <span :class="{ warn: cacheStatus === 'error' }" role="status" aria-live="polite">{{ cacheLabel }}</span>
    <span v-if="chat.contextPercent >= 80" class="warn">上下文 {{ chat.contextPercent }}%</span>
    <button v-if="chat.contextPercent >= 80" type="button" class="status-link" @click="chat.compactThread()">压缩</button>
    <span v-if="chat.loading">回合进行中</span>
    <span v-else-if="chat.canResume">已中断，可继续</span>
    <span v-if="chat.thread.queued.length">队列 {{ chat.thread.queued.length }}</span>
    <span v-else-if="chat.notice">{{ chat.notice }}</span>
  </footer>
</template>
