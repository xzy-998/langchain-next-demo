<script setup lang="ts">
import { Clock, Connection, FirstAidKit, FolderAdd, Refresh, Select } from "@element-plus/icons-vue";
import { getProjectDisplayName } from "../utils/project-selection";

defineProps<{
  projects: projectProfile[];
  projectId: string;
  platform: platformType;
  scanning: boolean;
}>();

const emit = defineEmits<{
  "update:projectId": [value: string];
  "update:platform": [value: platformType];
  scan: [];
  add: [];
  diagnostics: [];
  history: [];
  ci: [];
}>();
</script>

<template>
  <section class="project-context-bar">
    <div class="context-project">
      <span class="context-label">当前项目</span>
      <el-select :model-value="projectId" filterable placeholder="选择识别到的项目" :loading="scanning" @update:model-value="emit('update:projectId', $event)">
        <el-option v-for="project in projects" :key="project.id" :value="project.id" :label="getProjectDisplayName(project)">
          <span>{{ getProjectDisplayName(project) }}</span><small>{{ project.name !== getProjectDisplayName(project) ? `${project.name} · ` : "" }}{{ project.projectKind === "desktop" ? "桌面" : "Web" }} · {{ project.packageManager }}</small>
        </el-option>
      </el-select>
      <el-tooltip content="重新扫描"><el-button :icon="Refresh" aria-label="重新扫描" :loading="scanning" @click="emit('scan')" /></el-tooltip>
      <el-button :icon="FolderAdd" @click="emit('add')">添加项目</el-button>
    </div>

    <el-segmented :model-value="platform" :options="[{ label: 'Windows', value: 'win' }, { label: 'macOS', value: 'mac' }, { label: 'Linux', value: 'linux' }]" @update:model-value="emit('update:platform', $event as platformType)" />

    <div class="context-tools">
      <el-tooltip content="构建诊断"><el-button :icon="FirstAidKit" aria-label="构建诊断" @click="emit('diagnostics')" /></el-tooltip>
      <el-tooltip content="历史记录"><el-button :icon="Clock" aria-label="历史记录" @click="emit('history')" /></el-tooltip>
      <el-tooltip content="CI 配置"><el-button :icon="Connection" aria-label="CI 配置" @click="emit('ci')" /></el-tooltip>
      <el-tooltip content="识别依据"><el-button :icon="Select" aria-label="识别依据" disabled /></el-tooltip>
    </div>
  </section>
</template>
