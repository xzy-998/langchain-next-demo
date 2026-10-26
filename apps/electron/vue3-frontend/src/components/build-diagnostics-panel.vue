<script setup lang="ts">
import { describeError } from "../utils/log-search";
import { CircleCheck, Refresh, WarningFilled } from "@element-plus/icons-vue";

defineProps<{ report: diagnosticReport | null; loading: boolean }>();
const emit = defineEmits<{ run: [] }>();

// 返回诊断状态对应的 Element Plus 标签类型。
function getTagType(status: workbenchStatus) {
  if (status === "passed") return "success";
  if (status === "blocked") return "danger";
  return "warning";
}
</script>

<template>
  <section class="content-section" v-loading="loading" element-loading-text="正在读取诊断结果…">
    <div class="section-title-row">
      <div><span class="section-kicker">PRE-FLIGHT</span><h2>构建诊断</h2><p>阻断项必须先修复，警告项会根据方案策略决定是否继续。</p></div>
      <el-button type="primary" :icon="Refresh" :loading="loading" @click="emit('run')">重新诊断</el-button>
    </div>
    <div v-if="loading && !report" class="page-empty" />
    <div v-else-if="!report" class="page-empty">
      <el-empty description="尚未执行构建诊断">
        <el-button type="primary" :icon="Refresh" :loading="loading" @click="emit('run')">开始诊断</el-button>
      </el-empty>
    </div>
    <div v-else class="diagnostic-list" aria-live="polite">
      <div v-for="item in report.items" :key="item.id" class="diagnostic-item">
        <el-icon :class="`status-${item.status}`"><CircleCheck v-if="item.status === 'passed'" /><WarningFilled v-else /></el-icon>
        <div><strong>{{ item.title }}</strong><code>{{ item.actual }}</code><p v-if="item.status !== 'passed' || item.suggestion">解决办法：{{ item.suggestion || describeError(item.actual).solution }}</p></div>
        <el-tag :type="getTagType(item.status)" effect="plain">{{ item.status }}</el-tag>
      </div>
    </div>
  </section>
</template>
