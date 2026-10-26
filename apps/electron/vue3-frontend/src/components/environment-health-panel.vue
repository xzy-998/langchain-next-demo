<script setup lang="ts">
import { describeError } from "../utils/log-search";
import { CircleCheck, Cpu, WarningFilled } from "@element-plus/icons-vue";

const props = defineProps<{
  report: { status: string; items: Array<{ id: string; status: string; title: string; actual: string; suggestion: string; repair?: string }>; checkedAt?: string } | null;
  loading: boolean;
  repairing?: string;
  emptyDescription?: string;
}>();

const emit = defineEmits<{ run: []; export: []; repair: [id: string] }>();

function statusLabel(status: string) {
  if (status === "passed") return "正常";
  if (status === "blocked") return "阻断";
  return "警告";
}

function statusType(status: string) {
  if (status === "passed") return "success";
  if (status === "blocked") return "danger";
  return "warning";
}

function passedCount() {
  return props.report?.items.filter((item) => item.status === "passed").length || 0;
}
</script>

<template>
  <section class="content-section" v-loading="loading" element-loading-text="正在读取环境信息…">
    <header class="content-header">
      <div>
        <p class="kicker">ENVIRONMENT</p>
        <h1>环境体检</h1>
        <p>检查 Electron、Node、Git、NSIS、磁盘、网络和 node-pty 是否可用</p>
      </div>
      <div class="content-header-actions">
        <el-button :loading="loading" @click="emit('run')">重新体检</el-button>
        <el-button @click="emit('export')">导出故障报告</el-button>
      </div>
    </header>

    <div v-if="loading && !report" class="page-empty" />
    <div v-else-if="!report" class="page-empty">
      <el-empty :description="emptyDescription || '尚未执行环境体检'">
        <el-button type="primary" :icon="Cpu" :loading="loading" @click="emit('run')">开始体检</el-button>
      </el-empty>
    </div>
    <template v-else>
      <div class="status-summary">
        <el-tag :type="statusType(report.status)" effect="dark">{{ statusLabel(report.status) }}</el-tag>
        <span>{{ passedCount() }} / {{ report.items.length }} 项通过</span>
        <span v-if="report.checkedAt">检查于 {{ new Date(report.checkedAt).toLocaleString("zh-CN", { hour12: false }) }}</span>
      </div>
      <div class="check-list">
        <article v-for="item in report.items" :key="item.id" :class="['check-card', `status-${item.status}`]">
          <el-icon :class="`status-${item.status}`">
            <CircleCheck v-if="item.status === 'passed'" />
            <WarningFilled v-else />
          </el-icon>
          <div>
            <strong>{{ item.title }}</strong>
            <code>{{ item.actual }}</code>
            <p v-if="item.status !== 'passed' || item.suggestion">解决办法：{{ item.suggestion || describeError(item.actual).solution }}</p>
            <el-button v-if="item.repair && item.status !== 'passed'" text :loading="repairing === item.repair" @click="emit('repair', item.repair)">一键修复</el-button>
          </div>
          <el-tag :type="statusType(item.status)" effect="plain" size="small">{{ statusLabel(item.status) }}</el-tag>
        </article>
      </div>
    </template>
  </section>
</template>
