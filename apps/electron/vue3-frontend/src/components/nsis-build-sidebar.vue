<script setup lang="ts">
import { computed } from "vue";
import { Box, CloseBold, Promotion, RefreshRight } from "@element-plus/icons-vue";
import baseButton from "./reference/BaseButton/index.vue";
import electronNetworkStatus from "./electron-network-status.vue";

const props = defineProps<{
  stage: string;
  percent: number;
  building: boolean;
  failed: boolean;
  available: boolean;
  standaloneMode: boolean;
  unavailableReason: string;
  projectName: string;
  targetPlatform: platformType;
  outputDirectory: string;
  networkReport: electronNetworkReport | null;
  networkChecking: boolean;
  steps?: Array<{ id: string; title: string; status: string; durationMs: number }>;
  windowsRuntime?: "current" | "win7";
  windowsArch?: "x64" | "ia32";
}>();

const emit = defineEmits<{
  build: [action: buildAction];
  cancel: [];
  retry: [];
  "check-network": [];
}>();

// 返回当前目标平台的界面名称。
const platformLabel = computed(() => ({ win: "Windows", mac: "macOS", linux: "Linux" }[props.targetPlatform]));
// 显示当前 Windows 运行时及目标架构。
const windowsChannelLabel = computed(() => {
  if (props.targetPlatform !== "win") return "";
  return props.windowsRuntime === "win7"
    ? `Windows 7 · Electron 22 · ${props.windowsArch === "ia32" ? "32 位" : "64 位"}`
    : "Windows 10+";
});

// 返回目标项目 electron 目录中的构建产物说明。
const outputFolder = computed(() => {
  if (props.targetPlatform !== "win") return props.targetPlatform;
  if (props.windowsRuntime === "win7") return props.windowsArch === "ia32" ? "win7-ia32" : "win7";
  return "win";
});
// 拼接当前项目和平台对应的完整产物目录。
const outputPath = computed(() => `${props.outputDirectory || "apps/electron/.nsis-output"}/${props.projectName || "项目"}/${outputFolder.value}`);
</script>

<template>
  <aside class="build-sidebar">
    <header class="build-panel-heading">
      <div><span>打包工作台</span><strong>构建操作</strong></div>
      <el-tag size="small" effect="plain">{{ windowsChannelLabel || platformLabel }}</el-tag>
    </header>

    <section class="build-status">
      <span>当前阶段</span>
      <strong>{{ stage }}</strong>
      <el-progress :percentage="percent" :stroke-width="7" :striped="building" :striped-flow="building" :status="failed ? 'exception' : percent >= 100 && !building ? 'success' : undefined" />
      <ol v-if="steps?.length" class="build-step-timeline">
        <li v-for="step in steps" :key="step.id" :class="['build-step-item', `status-${step.status}`]">
          <span>{{ step.title }}</span>
          <strong>{{ step.status === "running" ? "进行中" : step.status === "success" ? "完成" : step.status === "failed" ? "失败" : step.status === "skipped" ? "跳过" : "等待" }}</strong>
        </li>
      </ol>
    </section>

    <!-- 普通模式可生成资源，内置模式直接运行独立安装包构建。 -->
    <section class="build-actions">
      <p v-if="unavailableReason" class="build-unavailable">{{ unavailableReason }}</p>
      <base-button v-if="!standaloneMode" :icon="Box" :loading="building" :disabled="!available" @click="emit('build', 'resources')">生成资源</base-button>
      <p v-if="targetPlatform === 'win'" class="build-hint">{{ windowsRuntime === 'win7' ? '生成 Windows 7 独立安装包，按 32 / 64 位分别保存。' : '生成 Windows 10+ 64 位安装包。需要 Win7 或 32 位时，可在「安装与更新」中切换。' }}</p>
      <base-button type="primary" :icon="Promotion" :loading="building" :disabled="!available" @click="emit('build', 'installer')">{{ standaloneMode ? '生成内置 NestJS 安装包' : windowsRuntime === 'win7' ? '生成 Windows 7 安装包' : '生成安装包' }}</base-button>
      <base-button v-if="failed" :icon="RefreshRight" :disabled="building" @click="emit('retry')">重试失败步骤</base-button>
      <base-button v-if="building" type="danger" plain :icon="CloseBold" @click="emit('cancel')">取消构建</base-button>
    </section>

    <section v-if="!standaloneMode" class="build-panel-section">
      <strong>自动更新</strong>
      <p class="build-hint">点「生成安装包」后会弹出对话框，请填写本次版本号。自动更新地址可留空走本地更新，或填写 http(s) 目录。</p>
    </section>

    <section class="build-panel-section">
      <strong>网络与代理</strong>
      <electron-network-status compact :report="networkReport" :checking="networkChecking" @refresh="emit('check-network')" />
    </section>

    <section class="build-panel-section build-output-summary">
      <strong>产物位置</strong>
      <div><span>项目</span><b>{{ projectName || "未选择" }}</b></div>
      <div><span>目录</span><code>{{ outputPath }}</code></div>
    </section>
  </aside>
</template>
