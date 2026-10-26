<script setup lang="ts">
import { Close, FullScreen, Minus, Moon, Search, Sunny } from "@element-plus/icons-vue";
import baseButton from "./reference/BaseButton/index.vue";

defineProps<{
  projectName: string;
  electronAvailable: boolean;
  taskLabel?: string;
  taskStatus?: string;
  theme?: string;
  queueCount?: number;
}>();

const emit = defineEmits<{
  minimize: [];
  maximize: [];
  close: [];
  palette: [];
  "toggle-theme": [];
}>();
</script>

<template>
  <header class="electron-workbench-header">
    <div class="workbench-brand">
      <span class="workbench-brand-mark">E</span>
      <div>
        <strong>Electron 可视化界面</strong>
        <span>{{ projectName || "未选择项目" }}</span>
      </div>
      <el-tag class="header-chip" :type="electronAvailable ? 'success' : 'warning'" size="small" effect="dark">
        {{ electronAvailable ? "桌面模式" : "浏览器预览" }}
      </el-tag>
      <el-tag v-if="queueCount" class="header-chip" size="small" effect="dark" type="warning">队列 {{ queueCount }}</el-tag>
      <el-tag
        v-if="taskStatus && taskStatus !== 'idle'"
        class="header-chip"
        size="small"
        effect="dark"
        :type="taskStatus === 'running' ? 'primary' : taskStatus === 'failed' || taskStatus === 'interrupted' ? 'danger' : taskStatus === 'success' ? 'success' : 'warning'"
      >
        {{ taskLabel || "任务" }} · {{ taskStatus === "running" ? "运行中" : taskStatus === "interrupted" ? "已中断" : taskStatus === "failed" ? "失败" : taskStatus === "success" ? "成功" : taskStatus }}
      </el-tag>
    </div>

    <div class="window-controls">
      <el-tooltip content="命令面板 Ctrl+K">
        <base-button text :icon="Search" aria-label="命令面板" @click="emit('palette')" />
      </el-tooltip>
      <el-tooltip :content="theme === 'dark' ? '浅色主题' : '深色主题'">
        <base-button text :icon="theme === 'dark' ? Sunny : Moon" aria-label="切换主题" @click="emit('toggle-theme')" />
      </el-tooltip>
      <el-tooltip content="最小化">
        <base-button text :icon="Minus" aria-label="最小化" @click="emit('minimize')" />
      </el-tooltip>
      <el-tooltip content="最大化或还原">
        <base-button text :icon="FullScreen" aria-label="最大化或还原" @click="emit('maximize')" />
      </el-tooltip>
      <el-tooltip content="关闭">
        <base-button class="close-button" text :icon="Close" aria-label="关闭" @click="emit('close')" />
      </el-tooltip>
    </div>
  </header>
</template>
