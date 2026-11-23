<script setup lang="ts">
import { ref } from "vue";
import { assertInstallerVersion, displayInstallerVersion, type localArtifactVersion } from "../utils/version-plan";
import localArtifactVersions from "./local-artifact-versions.vue";
import { formatErrorMessage } from "../utils/log-search";

export interface installerConfirmResult {
  version: string;
  updateFeedUrl: string;
  // 用户填写的页面构建命令；原生项目留空时直接打包或执行已识别准备步骤。
  buildCommand: string;
}

export type installerConfirmInput = Partial<installerConfirmResult> & { localVersions?: localArtifactVersion[]; electronNative?: boolean; standalonePackage?: boolean };

const visible = ref(false);
const version = ref("");
const updateFeedUrl = ref("");
const buildCommand = ref("");
const electronNative = ref(false);
const standalonePackage = ref(false);
const errorMessage = ref("");
const localVersions = ref<localArtifactVersion[]>([]);
let resolver: ((value: installerConfirmResult | null) => void) | null = null;

// 回显版本、更新地址和打包命令，并返回用户最终确认的配置。
function open(initial: installerConfirmInput = {}) {
  version.value = displayInstallerVersion(String(initial.version || ""));
  updateFeedUrl.value = String(initial.updateFeedUrl || "").trim();
  buildCommand.value = initial.buildCommand || "";
  electronNative.value = Boolean(initial.electronNative);
  standalonePackage.value = initial.standalonePackage === true;
  localVersions.value = Array.isArray(initial.localVersions) ? initial.localVersions : [];
  errorMessage.value = "";
  visible.value = true;
  return new Promise<installerConfirmResult | null>((resolve) => {
    resolver = resolve;
  });
}

// 关闭确认框并结束等待，取消时返回空值。
function close(value: installerConfirmResult | null) {
  visible.value = false;
  resolver?.(value);
  resolver = null;
}

// 窗口关闭后清理尚未结束的确认等待。
function handleClosed() {
  if (resolver) close(null);
}

// 校验版本和更新地址并返回打包命令，失败时展示错误信息。
function confirm() {
  try {
    const nextVersion = assertInstallerVersion(version.value);
    const url = standalonePackage.value ? "" : updateFeedUrl.value.trim();
    if (url && !/^https?:\/\//i.test(url)) {
      errorMessage.value = formatErrorMessage("自动更新地址必须是 http 或 https 开头，也可以留空走本地更新");
      return;
    }
    close({ version: nextVersion, updateFeedUrl: url, buildCommand: buildCommand.value.trim() });
  } catch (error) {
    errorMessage.value = formatErrorMessage(error);
  }
}

defineExpose({ open });
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="standalonePackage ? '生成内置 NestJS 安装包' : '填写安装包配置'"
    width="560px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    @closed="handleClosed"
  >
    <el-form label-position="top" @submit.prevent="confirm">
      <!-- 内置模式仅确认安装包版本，普通模式继续提供原有构建参数。 -->
      <el-form-item label="版本号" required>
        <el-input v-model="version" autofocus placeholder="例如 1.0.12" @keyup.enter="confirm" />
        <p class="field-help">只允许三段，例如 1.0.12。写入安装包、latest.yml 和应用内版本比较。</p>
        <local-artifact-versions :versions="localVersions" :current="version" @select="version = $event" />
      </el-form-item>
      <el-form-item v-if="!standalonePackage" label="打包命令">
        <el-input v-model="buildCommand" :placeholder="electronNative ? '留空直接打包或执行已识别准备步骤' : '留空默认 npm run build'" clearable @keyup.enter="confirm" />
        <p v-if="electronNative" class="field-help">原生 Electron 项目可填写页面构建命令；留空时直接打包，存在已识别的准备步骤时先执行该步骤。</p>
        <p v-else class="field-help">用于构建项目页面，留空则执行 npm run build。例如 npm run build:prod、pnpm run build:h5、yarn build。</p>
      </el-form-item>
      <el-form-item v-if="!standalonePackage" label="自动更新地址">
        <el-input v-model="updateFeedUrl" placeholder="留空则使用本地更新" @keyup.enter="confirm" />
        <p class="field-help">填写 http 或 https 目录地址后，已安装应用从该地址下载更新。留空走本机本地更新。</p>
      </el-form-item>
      <p v-if="errorMessage" class="dialog-error workbench-error-text" role="alert">{{ errorMessage }}</p>
    </el-form>
    <template #footer>
      <el-button @click="close(null)">取消</el-button>
      <el-button type="primary" @click="confirm">开始生成</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.field-help {
  margin: 6px 0 0;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.5;
}
.dialog-error {
  margin: 0;
  color: var(--el-color-danger);
  font-size: 13px;
}
</style>
