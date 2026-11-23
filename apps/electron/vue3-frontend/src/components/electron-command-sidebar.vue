<script setup lang="ts">
import { Box, ChromeFilled, Clock, Cpu, DataAnalysis, Delete, FolderAdd, FirstAidKit, FolderOpened, Guide, Monitor, Operation, Present, Refresh, Setting } from "@element-plus/icons-vue";
import { getProjectDisplayName } from "../utils/project-selection";
import baseButton from "./reference/BaseButton/index.vue";

defineProps<{
  projects: projectProfile[];
  projectId: string;
  activeSection: string;
  scanning: boolean;
  platform: platformType;
  standaloneMode: boolean;
  standaloneModeAvailable: boolean;
  switchingStandaloneMode: boolean;
  modeSwitchDisabled: boolean;
  hostSummary?: string;
  hostSupported?: boolean;
  recentLabels?: Record<string, string>;
}>();

const emit = defineEmits<{
  "update:projectId": [value: string];
  "update:platform": [value: platformType];
  "update:standaloneMode": [enabled: boolean];
  "select-section": [value: string];
  scan: [];
  add: [];
  remove: [value: projectProfile];
}>();

const navigationGroups = [
  { label: "工作", items: [
    { id: "commands", label: "命令中心", icon: Operation },
    { id: "development", label: "开发与调试", icon: Monitor },
  ] },
  { label: "构建", items: [
    { id: "playbook", label: "一键流水线", icon: Guide },
    { id: "playbook-win7", label: "Win7 一键流水线", icon: ChromeFilled },
    { id: "build", label: "构建与打包", icon: Box },
  ] },
  { label: "检查", items: [
    { id: "history", label: "构建历史", icon: Clock },
    { id: "diagnostics", label: "诊断工具", icon: FirstAidKit },
    { id: "environment", label: "环境体检", icon: Cpu },
    { id: "artifacts", label: "产物中心", icon: FolderOpened },
    { id: "quality", label: "质量中心", icon: DataAnalysis },
  ] },
  { label: "项目", items: [
    { id: "settings", label: "项目设置", icon: Setting },
  ] },
  { label: "支持", items: [
    { id: "donation", label: "打赏作者", icon: Present },
  ] },
];
</script>

<template>
  <aside class="electron-sidebar">
    <!-- 项目、打包模式和目标平台共用工作区入口。 -->
    <section class="sidebar-project">
      <span>项目工作区</span>
      <el-select :model-value="projectId" filterable :loading="scanning" :disabled="standaloneMode || switchingStandaloneMode" placeholder="选择项目" popper-class="sidebar-project-select" @update:model-value="emit('update:projectId', $event)">
        <el-option v-for="project in projects" :key="project.id" :value="project.id" :label="getProjectDisplayName(project)">
          <div class="sidebar-project-option">
            <span class="sidebar-project-option-name">{{ getProjectDisplayName(project) }}</span>
            <small v-if="recentLabels?.[project.id]">{{ recentLabels[project.id] }}</small>
            <button
              type="button"
              class="sidebar-project-option-remove"
              :aria-label="`从工作区移除 ${getProjectDisplayName(project)}`"
              title="从工作区移除"
              :disabled="scanning"
              @click.stop.prevent="emit('remove', project)"
              @mousedown.stop.prevent
            >
              <el-icon><Delete /></el-icon>
            </button>
          </div>
        </el-option>
      </el-select>
      <div class="sidebar-project-actions">
        <el-tooltip content="重新扫描项目"><base-button :icon="Refresh" aria-label="重新扫描项目" :loading="scanning" :disabled="switchingStandaloneMode" @click="emit('scan')" /></el-tooltip>
        <base-button :icon="FolderAdd" :disabled="standaloneMode || switchingStandaloneMode" @click="emit('add')">添加项目</base-button>
      </div>
      <div v-if="standaloneModeAvailable" class="sidebar-platform">
        <span>打包模式</span>
        <el-segmented
          aria-label="打包模式"
          :model-value="standaloneMode ? 'standalone' : 'regular'"
          :options="[{ label: '普通', value: 'regular' }, { label: '内置 NestJS', value: 'standalone' }]"
          :disabled="modeSwitchDisabled"
          @update:model-value="emit('update:standaloneMode', $event === 'standalone')"
        />
        <p v-if="switchingStandaloneMode" class="sidebar-platform-hint" role="status">正在识别内置打包项目</p>
      </div>
      <div class="sidebar-platform">
        <span>目标平台</span>
        <el-segmented
          :model-value="platform"
          :disabled="standaloneMode || switchingStandaloneMode"
          :options="[{ label: 'Win', value: 'win' }, { label: 'macOS', value: 'mac' }, { label: 'Linux', value: 'linux' }]"
          @update:model-value="emit('update:platform', $event as platformType)"
        />
        <p v-if="hostSummary" :class="['sidebar-platform-hint', { warning: hostSupported === false }]">
          {{ hostSupported === false ? `本机 ${hostSummary} 无法实际构建当前平台` : `本机 ${hostSummary}` }}
        </p>
      </div>
    </section>

    <nav class="electron-navigation" aria-label="Electron 工作台导航">
      <section v-for="group in navigationGroups" :key="group.label" class="navigation-group">
        <span class="navigation-label">{{ group.label }}</span>
        <button v-for="item in group.items" :key="item.id" type="button" :class="['navigation-item', { active: activeSection === item.id }]" @click="emit('select-section', item.id)">
          <el-icon><component :is="item.icon" /></el-icon><span>{{ item.label }}</span>
        </button>
      </section>
    </nav>
  </aside>
</template>
