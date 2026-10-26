<script setup lang="ts">
import { Clock, Delete, RefreshRight } from "@element-plus/icons-vue";

defineProps<{
  records: buildRecord[];
  loading: boolean;
  deletingId?: string;
  clearing?: boolean;
  emptyDescription?: string;
}>();
const emit = defineEmits<{ refresh: []; retry: [record: buildRecord]; delete: [record: buildRecord]; clear: [] }>();

function formatDuration(value: number) {
  return `${Math.max(0, value / 1000).toFixed(1)} s`;
}

function formatTime(value: string) {
  return value ? new Date(value).toLocaleString("zh-CN", { hour12: false }) : "-";
}

function getValidation(record: buildRecord) {
  return record.steps.find((step) => step.id === "artifact-validation")?.output;
}

function getValidationText(record: buildRecord) {
  const validation = getValidation(record);
  if (!validation) return record.failedStepId ? `失败步骤：${record.failedStepId}` : "未生成验证结果";
  const signatures = validation.artifacts?.map((item) => item.signature?.status).filter(Boolean) || [];
  const metadata = validation.artifacts?.map((item) => item.metadata?.status).filter(Boolean) || [];
  const details = [...signatures.map((item) => `签名 ${item}`), ...metadata.map((item) => `元数据 ${item}`)];
  return details.join(" · ") || validation.issues?.join("；") || `验证 ${validation.status || "完成"}`;
}
</script>

<template>
  <section class="content-section" v-loading="loading" element-loading-text="正在读取构建记录…">
    <div class="section-title-row">
      <div><span class="section-kicker">BUILD HISTORY</span><h2>历史构建</h2><p>记录步骤、失败位置和日志路径，重启后仍可从失败步骤重试。不需要的记录可以随时删除，也可以一键删除全部。</p></div>
      <el-button type="danger" plain :icon="Delete" :disabled="!records.length" :loading="clearing" @click="emit('clear')">一键删除</el-button>
      <el-button :icon="RefreshRight" :loading="loading" @click="emit('refresh')">刷新</el-button>
    </div>
    <div v-if="loading && records.length === 0" class="page-empty" />
    <el-empty v-else-if="records.length === 0" :description="emptyDescription || '暂无构建记录'" />
    <div v-else class="history-list">
      <div v-for="record in records" :key="record.id" class="history-item">
        <el-icon><Clock /></el-icon>
        <div><strong>{{ formatTime(record.startedAt) }}</strong><span>{{ getValidationText(record) }}</span></div>
        <span>{{ formatDuration(record.durationMs) }}</span>
        <el-tag :type="record.status === 'success' ? 'success' : record.status === 'cancelled' ? 'info' : 'danger'" effect="plain">{{ record.status }}</el-tag>
        <div class="history-item-actions">
          <el-button v-if="record.status === 'failed' && record.failedStepId" text @click="emit('retry', record)">重试</el-button>
          <el-button text type="danger" :icon="Delete" :loading="deletingId === record.id" @click="emit('delete', record)">删除</el-button>
        </div>
      </div>
    </div>
  </section>
</template>
