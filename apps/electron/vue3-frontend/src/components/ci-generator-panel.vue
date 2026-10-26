<script setup lang="ts">
import { Document, Files, SwitchButton } from "@element-plus/icons-vue";

defineProps<{ enabled: boolean; files: ciFilePreview[]; loading: boolean }>();
const emit = defineEmits<{ "update:enabled": [value: boolean]; preview: []; write: [] }>();
</script>

<template>
  <section class="content-section">
    <div class="section-title-row">
      <div><span class="section-kicker">GITEE CI</span><h2>CI 配置生成</h2><p>默认关闭。开启后生成归档工作台 `apps/electron/.nsis-output/` 的脚本、Jenkinsfile 和可选发布阶段。</p></div>
      <el-switch :model-value="enabled" :active-action-icon="SwitchButton" active-text="已开启" inactive-text="已关闭" @update:model-value="emit('update:enabled', Boolean($event))" />
    </div>
    <el-result v-if="!enabled" icon="info" title="CI 功能未开启" sub-title="不会影响本地项目识别、诊断和构建" />
    <template v-else>
      <div class="ci-actions"><el-button :icon="Files" :loading="loading" @click="emit('preview')">生成预览</el-button><el-button type="primary" :icon="Document" :disabled="files.length === 0" @click="emit('write')">写入项目</el-button></div>
      <div v-loading="loading" element-loading-text="正在读取 CI 预览…">
        <div v-if="loading && files.length === 0" class="page-empty" />
        <div v-else class="ci-file-list"><div v-for="file in files" :key="file.relativePath" class="ci-file-item"><strong>{{ file.relativePath }}</strong><pre>{{ file.content }}</pre></div></div>
      </div>
    </template>
  </section>
</template>
