<script setup lang="ts">
import { computed } from "vue";
import { WarningFilled } from "@element-plus/icons-vue";
import { formatProjectNodeHint } from "../utils/node-requirement";
import type { localArtifactVersion } from "../utils/version-plan";
import nsisProductConfig from "./nsis-product-config.vue";
import nsisInstallerPreview from "./nsis-installer-preview.vue";
import nsisBuildSidebar from "./nsis-build-sidebar.vue";

const props = defineProps<{
  config: nsisConfig;
  project: projectProfile | null;
  targetPlatform: platformType;
  standaloneMode: boolean;
  previewImages: string[];
  previewVersion: number;
  previewLoading?: boolean;
  stage: string;
  percent: number;
  building: boolean;
  configSaving?: boolean;
  failed: boolean;
  available: boolean;
  unavailableReason: string;
  networkReport: electronNetworkReport | null;
  networkChecking: boolean;
  defaultIcons?: { appIcon: string; installIcon: string; uninstallIcon: string };
  steps?: Array<{ id: string; title: string; status: string; durationMs: number }>;
  localVersions?: localArtifactVersion[];
  localVersionsLoading?: boolean;
}>();

const emit = defineEmits<{
  "update:config": [value: nsisConfig];
  "template-change": [template: templateType];
  "choose-background": [key: "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground"];
  "reset-background": [key: "welcomeBackground" | "directoryBackground" | "finishBackground" | "uninstallBackground"];
  "choose-icon": [key: "appIcon" | "installIcon" | "uninstallIcon"];
  "reset-icon": [key: "appIcon" | "installIcon" | "uninstallIcon"];
  "choose-certificate": [];
  "reset-certificate": [];
  "save-config": [];
  build: [action: buildAction];
  retry: [];
  cancel: [];
  "check-network": [];
}>();

// 返回当前项目业务构建命令的 Node 要求提示。
const projectNodeHint = computed(() => formatProjectNodeHint(props.project));
</script>

<template>
  <section class="electron-build-workspace">
    <div class="electron-build-content">
      <template v-if="targetPlatform === 'win'">
        <!-- 内置模式保留版本、Windows 通道和签名，普通模式显示完整安装配置。 -->
        <nsis-product-config
          :key="standaloneMode ? 'standalone' : 'regular'"
          :model-value="config"
          :standalone-mode="standaloneMode"
          :disabled="building || (standaloneMode && !available)"
          :config-saving="configSaving"
          :can-save-config="Boolean(project)"
          :default-icons="defaultIcons"
          :local-versions="localVersions"
          :local-versions-loading="localVersionsLoading"
          :project-node-hint="projectNodeHint"
          @update:model-value="emit('update:config', $event)"
          @template-change="emit('template-change', $event)"
          @choose-background="emit('choose-background', $event)"
          @reset-background="emit('reset-background', $event)"
          @choose-icon="emit('choose-icon', $event)"
          @reset-icon="emit('reset-icon', $event)"
          @choose-certificate="emit('choose-certificate')"
          @reset-certificate="emit('reset-certificate')"
          @save-config="emit('save-config')"
        />
        <div v-if="!standaloneMode" class="auto-resource-note">
          <strong>项目资源自动准备</strong>
          <p>当前项目：{{ project?.displayName || project?.name || "未选择" }}。生成时自动准备 Electron 运行目录、皮肤、协议和图标。</p>
        </div>
        <nsis-installer-preview v-if="!standaloneMode" :config="config" :images="previewImages" :version="previewVersion" :loading="previewLoading" />
      </template>

      <section v-else class="platform-panel">
        <el-icon><WarningFilled /></el-icon>
        <h1>{{ targetPlatform === "mac" ? "macOS 构建配置" : "Linux 构建配置" }}</h1>
        <p>NSIS 皮肤只用于 Windows。产品信息和背景图会继续保留。</p>
        <div class="platform-fields">
          <div class="platform-command-field">
            <span>页面构建命令</span>
            <el-input
              :model-value="config.buildCommand"
              placeholder="留空默认 npm run build"
              clearable
              :disabled="building"
              @update:model-value="emit('update:config', { ...config, buildCommand: $event })"
            />
            <p class="field-help">留空则执行 npm run build。</p>
            <p v-if="projectNodeHint" class="command-node-hint">{{ projectNodeHint }}</p>
          </div>
          <div><span>安装包构建命令</span><code>{{ config.packageCommand || "当前项目未配置" }}</code></div>
          <div><span>桌面打包器</span><strong>{{ config.packager || "未识别" }}</strong></div>
          <div><span>目标格式</span><strong>{{ targetPlatform === "mac" ? "DMG / ZIP" : "AppImage / deb" }}</strong></div>
        </div>
        <el-alert title="实际构建必须在对应系统或 CI 节点执行" type="warning" :closable="false" show-icon />
      </section>
    </div>

    <nsis-build-sidebar
      :stage="stage"
      :percent="percent"
      :building="building"
      :failed="failed"
      :available="available"
      :standalone-mode="standaloneMode"
      :unavailable-reason="unavailableReason"
      :project-name="project?.displayName || project?.name || ''"
      :target-platform="targetPlatform"
      output-directory="apps/electron/.nsis-output"
      :network-report="networkReport"
      :network-checking="networkChecking"
      :steps="steps"
      :windows-runtime="config.windowsRuntime"
      :windows-arch="config.windowsArch"
      @build="emit('build', $event)"
      @retry="emit('retry')"
      @cancel="emit('cancel')"
      @check-network="emit('check-network')"
    />
  </section>
</template>
