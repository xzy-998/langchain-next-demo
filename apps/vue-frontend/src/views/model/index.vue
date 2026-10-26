<script setup lang="ts">
import { useRouter } from "vue-router";
import ModelCredentialsPanel from "../../components/chat/model-credentials-panel.vue";

const router = useRouter();
</script>

<template>
  <section class="desk-page model-page">
    <div class="page-heading">
      <p class="eyebrow">Model</p>
      <h1 class="page-title">模型配置</h1>
      <p class="page-intro">从服务商下拉框选择厂商，或选「自定义」自行填地址。模型列表列出常见公开名称，不会自动选中；拉取成功后以接口返回为准。</p>
    </div>
    <ModelCredentialsPanel />
    <div class="model-page-actions">
      <button type="button" class="rail-new" @click="router.push('/chat')">返回对话</button>
    </div>
  </section>
</template>
