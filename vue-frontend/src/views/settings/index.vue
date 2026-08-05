<script setup lang="ts">
import { useChatStore } from "../../stores/chat";

const chatStore = useChatStore();

// 读取当前前端构建使用的后端地址
const apiBaseUrl = import.meta.env.DEV ? "Vite 代理 -> http://localhost:32000" : (import.meta.env.VITE_API_BASE_URL || "http://localhost:32000");
</script>

<template>
  <section class="settings-page">
    <div class="page-heading">
      <p class="eyebrow">Connection settings</p>
      <h1 class="page-title">连接设置</h1>
      <p class="page-intro">配置保存在当前页面状态中，适合在 Electron 中由用户临时填写。</p>
    </div>

    <el-descriptions class="settings-list" :column="1" border>
      <el-descriptions-item label="前端技术">Vue 3 + Vite + Element Plus + Pinia</el-descriptions-item>
      <el-descriptions-item label="后端地址">{{ apiBaseUrl }}</el-descriptions-item>
      <el-descriptions-item label="模型服务">{{ chatStore.provider === "deepseek" ? "DeepSeek" : "OpenAI 兼容中转站" }}</el-descriptions-item>
      <el-descriptions-item label="Key 保存位置">当前页面内存，不写入浏览器存储</el-descriptions-item>
      <el-descriptions-item label="Electron 加载">构建 `dist` 后使用 `loadFile` 加载</el-descriptions-item>
    </el-descriptions>
  </section>
</template>
