<script setup lang="ts">
import { computed } from "vue";
import { Connection, Refresh } from "@element-plus/icons-vue";
import baseButton from "./reference/BaseButton/index.vue";

const props = defineProps<{ report: electronNetworkReport | null; checking: boolean; compact?: boolean }>();
const emit = defineEmits<{ refresh: [] }>();

// 返回网络状态对应的中文名称。
const statusLabel = computed(() => ({ direct: "在线直连", proxy: "在线代理", partial: "局部不可用", offline: "离线", checking: "检查中" }[props.report?.status || "checking"]));

// 返回网络状态对应的视觉类型。
const statusType = computed(() => props.report?.status === "direct" || props.report?.status === "proxy" ? "success" : props.report?.status === "offline" ? "danger" : "warning");

// 返回 Electron 当前实际采用的代理路由，直连时不展示残留代理配置。
const proxyLabel = computed(() => props.report?.status === "proxy" ? (props.report.resolvedProxy || "代理已启用") : "DIRECT");
</script>

<template>
  <div :class="['electron-network-status', { compact }]">
    <el-icon><Connection /></el-icon>
    <div><strong>{{ statusLabel }}</strong><span v-if="!compact">{{ proxyLabel }}</span></div>
    <el-tag :type="statusType" size="small" effect="plain">{{ checking || !report ? "npm 检查中" : report.targets.npm ? "npm 可用" : "npm 异常" }}</el-tag>
    <el-tooltip content="重新检查网络与代理"><base-button text :icon="Refresh" aria-label="重新检查网络与代理" :loading="checking" @click="emit('refresh')" /></el-tooltip>
  </div>
</template>
