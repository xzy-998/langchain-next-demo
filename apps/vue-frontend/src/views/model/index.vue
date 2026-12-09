<script setup lang="ts">
import ModelLibrary from "./components/model-library.vue";
import McpPanel from "./components/mcp-panel.vue";
</script>

<template>
  <section class="desk-page model-page">
    <!-- 唯一的模型配置入口：cc-switch 式供应商配置 + MCP 服务器管理。 -->
    <div class="page-heading">
      <p class="page-intro">管理多套供应商配置：每套含独立的 Key、地址与模型列表，一键切换用于聊天；密钥在本地加密保存。</p>
    </div>
    <ModelLibrary />
    <McpPanel />
  </section>
</template>
