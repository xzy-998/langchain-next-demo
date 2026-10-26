<script setup lang="ts">
import { formatErrorMessage } from "../utils/log-search";
import { showWorkbenchError } from "../utils/error-feedback";
import { computed, onMounted, ref } from "vue";
import projectOverview from "./project-overview.vue";
import ciGeneratorPanel from "./ci-generator-panel.vue";

const props = defineProps<{
  project: projectProfile | null;
  ciEnabled: boolean;
  ciFiles: ciFilePreview[];
  ciLoading: boolean;
  presets: Array<{ id: string; label: string; fields: Record<string, string> }>;
  recoveredTasks: workbenchTaskSnapshot[];
  acknowledgingTasks?: boolean;
  cleaningLogs?: boolean;
  deletingTaskId?: string;
  clearingRecoveredTasks?: boolean;
}>();

const hasInterruptedTasks = computed(() => props.recoveredTasks.some((task) => task.status === "interrupted"));
const hasDeletableTasks = computed(() => props.recoveredTasks.some((task) => task.status !== "running"));

const emit = defineEmits<{
  "update:ci-enabled": [value: boolean];
  preview: [];
  write: [];
  "save-preset": [presetId: string];
  "apply-preset": [presetId: string];
  "cleanup-logs": [];
  "delete-task": [task: workbenchTaskSnapshot];
  "delete-recovered-tasks": [];
  "acknowledge-tasks": [];
  "export-brand": [];
  "import-brand": [];
}>();

function fieldCount(fields: Record<string, string>) {
  return Object.keys(fields || {}).length;
}

const notificationTitle = ref("通知");
const notificationSaving = ref(false);

function unwrapNotificationResult(result: ipcResult<{ title: string }>) {
  if (!result.success || !result.data) throw new Error(result.error?.message || "系统通知配置失败");
  return result.data;
}

async function loadNotificationSettings() {
  if (!window.workbenchApi?.getNotificationSettings) return;
  try {
    notificationTitle.value = unwrapNotificationResult(await window.workbenchApi.getNotificationSettings()).title;
  } catch (error) {
    showWorkbenchError(error, "读取系统通知名称失败");
  }
}

async function saveNotificationSettings() {
  if (!window.workbenchApi?.saveNotificationSettings || notificationSaving.value) return;
  notificationSaving.value = true;
  try {
    notificationTitle.value = unwrapNotificationResult(await window.workbenchApi.saveNotificationSettings({ title: notificationTitle.value })).title;
  } catch (error) {
    showWorkbenchError(error, "保存系统通知名称失败");
  } finally {
    notificationSaving.value = false;
  }
}

onMounted(loadNotificationSettings);
</script>

<template>
  <div class="electron-settings-panel">
    <project-overview :project="project" />

    <section class="content-section">
      <h2>系统通知</h2>
      <p>左上角默认显示「通知」，可改成任意名称。通知内容只保留任务消息，不再重复该名称。</p>
      <el-input v-model="notificationTitle" maxlength="32" placeholder="通知" :disabled="notificationSaving" @change="saveNotificationSettings" />
    </section>



    <section class="content-section">
      <h2>品牌包</h2>
      <p>导出当前产品名、协议、图标和四张皮肤，导入到其他项目后可直接使用。</p>
      <el-button :disabled="!project" @click="emit('export-brand')">导出品牌包</el-button>
      <el-button :disabled="!project" @click="emit('import-brand')">导入品牌包</el-button>
    </section>

    <section class="content-section">
      <h2>构建方案预设</h2>
      <p>只保存当前已填写的产品信息，用于开发测试、内部发布和正式发布之间切换。</p>
      <article v-for="preset in presets" :key="preset.id" class="metric-item" style="margin-top: 12px;">
        <strong>{{ preset.label }}</strong>
        <p>{{ fieldCount(preset.fields) ? `已保存 ${fieldCount(preset.fields)} 个字段` : "尚未保存" }}</p>
        <el-button text :disabled="!project" @click="emit('apply-preset', preset.id)">应用</el-button>
        <el-button text :disabled="!project" @click="emit('save-preset', preset.id)">保存当前配置</el-button>
      </article>
    </section>

    <section class="content-section">
      <h2>任务与日志</h2>
      <p>任务日志和构建历史都可以删除，不必等到过期。运行中的任务日志会保留。</p>
      <p v-if="recoveredTasks.length === 0">没有上次留下的中断任务。</p>
      <article v-for="task in recoveredTasks" :key="task.id" class="metric-item" style="margin-top: 12px;">
        <strong>{{ task.label || task.kind }}</strong>
        <p>{{ task.status === "interrupted" ? "已中断" : task.status === "running" ? "仍在运行" : task.status }} · {{ task.stage }}</p>
        <p v-if="task.error" class="workbench-error-text">{{ formatErrorMessage(task.error) }}</p>
        <el-button text type="danger" :disabled="task.status === 'running'" :loading="deletingTaskId === task.id" @click="emit('delete-task', task)">删除日志</el-button>
      </article>
      <el-button type="primary" style="margin-top: 12px;" :disabled="!hasInterruptedTasks" :loading="acknowledgingTasks" @click="emit('acknowledge-tasks')">一键已读</el-button>
      <el-button type="danger" plain style="margin-top: 12px; margin-left: 8px;" :disabled="!hasDeletableTasks" :loading="clearingRecoveredTasks" @click="emit('delete-recovered-tasks')">一键删除</el-button>
      <el-button type="danger" plain style="margin-top: 12px; margin-left: 8px;" :loading="cleaningLogs" @click="emit('cleanup-logs')">一键删除全部日志</el-button>
    </section>

    <ci-generator-panel
      :enabled="ciEnabled"
      :files="ciFiles"
      :loading="ciLoading"
      @update:enabled="emit('update:ci-enabled', $event)"
      @preview="emit('preview')"
      @write="emit('write')"
    />
  </div>
</template>
