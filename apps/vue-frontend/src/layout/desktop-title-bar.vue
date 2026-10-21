<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { useChatStore } from "../stores/chat";

const chat = useChatStore();
const route = useRoute();
const router = useRouter();
</script>

<template>
  <header class="title-bar" aria-label="窗口标题栏">
    <div class="product-title">
      <span class="product-mark" aria-hidden="true"></span>
      <strong>对话工作台</strong>
      <span class="product-context">{{ route.meta.title || chat.thread.title }}</span>
      <el-tag v-if="chat.workingCount" class="header-chip" size="small" effect="dark" type="primary">运行中 {{ chat.workingCount }}</el-tag>
      <el-tag v-if="chat.queueCount" class="header-chip" size="small" effect="dark" type="warning">队列 {{ chat.queueCount }}</el-tag>
      <el-tag v-if="!chat.credentialsReady" class="header-chip" size="small" effect="dark" type="warning" @click="router.push('/model')">{{ chat.modelStatusLabel }}</el-tag>
    </div>
  </header>
</template>
