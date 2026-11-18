<script setup lang="ts">
import ModelCredentialsPanel from "../../components/chat/model-credentials-panel.vue";
import ModelLibrary from "./components/model-library.vue";

</script>

<template>
  <section class="desk-page model-page">
    <!-- 原有模型库和聊天连接表单。 -->
    <div class="page-heading">
      <p class="page-intro">管理聊天与协作使用的模型。连接和密钥保存在本地，重启自动恢复。</p>
    </div>
    <ModelLibrary />
    <!-- 直接连接与模型列表按需展开，日常使用以模型库为主。 -->
    <details class="direct-model-settings"><summary>当前聊天连接与模型列表</summary><ModelCredentialsPanel /></details>
  </section>
</template>
