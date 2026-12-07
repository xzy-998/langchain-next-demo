<script setup lang="ts">
import ModelLibrary from "./components/model-library.vue";
</script>

<template>
  <section class="desk-page model-page">
    <!-- 唯一的模型配置入口：cc-switch 式连接区 + 行内可改的模型表。 -->
    <div class="page-heading">
      <p class="page-intro">管理聊天与协作使用的模型。预设厂商选好地址后填 Key 即可；连接和密钥保存在本地，重启自动恢复。</p>
    </div>
    <ModelLibrary />
  </section>
</template>
