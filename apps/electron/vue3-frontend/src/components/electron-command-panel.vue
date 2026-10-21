<script setup lang="ts">
import { computed } from "vue";
import { Box, FolderOpened, Link, Promotion, SwitchButton } from "@element-plus/icons-vue";
import { formatElectronNodeHint, formatProjectNodeHint } from "../utils/node-requirement";
import electronNetworkStatus from "./electron-network-status.vue";
import baseButton from "./reference/BaseButton/index.vue";

const props = defineProps<{
  project: projectProfile | null;
  networkReport: electronNetworkReport | null;
  networkChecking: boolean;
  commandId: string;
  commandStatus: string;
  commandPercent: number;
  processCommandId?: string;
  processStatus?: string;
  processReadyUrl?: string;
}>();

const processStatusLabels: Record<string, string> = {
  idle: "未启动",
  running: "运行中",
  success: "已结束",
  failed: "已失败",
  cancelled: "已停止",
};
const commandStatusLabels: Record<string, string> = {
  idle: "空闲",
  running: "执行中",
  success: "已完成",
  failed: "失败",
  cancelled: "已取消",
};

const projectNodeHint = computed(() => formatProjectNodeHint(props.project));
const processRunning = computed(() => props.processStatus === "running");
const processIdle = computed(() => !processRunning.value && !props.processReadyUrl && !props.processCommandId);
const processStatusLabel = computed(() => processStatusLabels[props.processStatus || "idle"] || props.processStatus || "未启动");
const commandStatusLabel = computed(() => commandStatusLabels[props.commandStatus || "idle"] || props.commandStatus || "空闲");

const emit = defineEmits<{
  run: [commandId: string];
  "check-network": [];
  "open-output": [];
  "open-url": [];
  "stop-process": [];
}>();
</script>

<template>
  <aside class="electron-command-panel">
    <div class="panel-heading"><strong>快速操作</strong><span>{{ project?.packageManager || "未选择项目" }}</span></div>
    <base-button type="primary" :icon="Promotion" :disabled="!project || commandStatus === 'running'" @click="emit('run', 'project:nsis')">生成业务安装包</base-button>
    <p class="command-node-hint">在当前项目生成 NSIS 安装包</p>
    <base-button :icon="Box" :disabled="!project || commandStatus === 'running'" @click="emit('run', 'build:prepare')">准备完整构建</base-button>
    <p class="command-node-hint">{{ formatElectronNodeHint() }}</p>
    <base-button :icon="FolderOpened" :disabled="!project" @click="emit('open-output')">打开产物目录</base-button>

    <section class="panel-section">
      <div class="panel-heading">
        <strong>开发进程</strong>
        <span :class="['process-status-label', { 'is-running': processRunning, 'is-failed': processStatus === 'failed' }]">{{ processStatusLabel }}</span>
      </div>
      <p v-if="processIdle" class="process-idle-hint">尚未启动开发服务。从命令中心启动应用或开发服务后，可在此打开地址或停止进程。</p>
      <template v-else>
        <div class="current-command"><span>命令</span><strong>{{ processCommandId || "—" }}</strong></div>
        <div class="current-command"><span>地址</span><strong>{{ processReadyUrl || "等待就绪" }}</strong></div>
        <base-button v-if="processReadyUrl" :icon="Link" @click="emit('open-url')">打开开发地址</base-button>
        <base-button v-if="processRunning" type="danger" plain :icon="SwitchButton" @click="emit('stop-process')">停止开发进程</base-button>
      </template>
    </section>

    <section class="panel-section">
      <div class="panel-heading"><strong>网络与代理</strong></div>
      <electron-network-status compact :report="networkReport" :checking="networkChecking" @refresh="emit('check-network')" />
    </section>

    <section class="panel-section">
      <div class="panel-heading"><strong>当前任务</strong><span>{{ commandStatusLabel }}</span></div>
      <div class="current-command"><span>命令</span><strong>{{ commandId || "暂无任务" }}</strong></div>
      <div class="current-command"><span>项目</span><strong>{{ project?.displayName || project?.name || "未选择" }}</strong></div>
      <el-progress :percentage="commandPercent" :stroke-width="7" :striped="commandStatus === 'running'" :striped-flow="commandStatus === 'running'" :status="commandStatus === 'failed' ? 'exception' : commandStatus === 'success' ? 'success' : undefined" />
    </section>

    <section class="panel-section">
      <div class="panel-heading"><strong>项目环境</strong></div>
      <div class="environment-item"><span>项目类型</span><strong>{{ project?.projectKind === "desktop" ? "桌面应用" : "Web 项目" }}</strong></div>
      <div class="environment-item"><span>包管理器</span><strong>{{ project?.packageManager || "-" }}</strong></div>
      <div class="environment-command">
        <div class="environment-item"><span>构建命令</span><code>{{ project?.commands?.build || "未识别" }}</code></div>
        <p v-if="projectNodeHint" class="command-node-hint">{{ projectNodeHint }}</p>
      </div>
      <div class="environment-item"><span>NSIS</span><strong>{{ project?.packager === "nsis" ? "已就绪" : "构建时临时注入" }}</strong></div>
    </section>
  </aside>
</template>
