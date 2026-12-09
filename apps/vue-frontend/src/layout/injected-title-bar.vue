<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  Bell,
  CircleCheckFilled,
  CircleClose,
  CircleCloseFilled,
  Close,
  CopyDocument,
  Download,
  FullScreen,
  InfoFilled,
  Loading,
  Minus,
  Refresh,
  WarningFilled
} from "@element-plus/icons-vue";

// 原注入式粉色标题栏（injected-runtime/vue-userList header.vue3）的聊天版：
// 右侧固定 检查更新/通知/托盘最小化/最小化/最大化/关闭，仅在宿主 Electron 内生效。
const UPDATE_OVERLAY_STYLE_ID = "electron-app-update-style";
const UPDATE_OVERLAY_CSS = `#electron-app-update-overlay{position:fixed!important;inset:0!important;z-index:2147483000!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(15,23,42,.62)!important;font-family:"Segoe UI","Microsoft YaHei",sans-serif!important;color:#0f172a!important;color-scheme:light!important;-webkit-app-region:no-drag!important;--el-bg-color:#fff!important;--el-text-color-primary:#0f172a!important;--el-text-color-regular:#334155!important}#electron-app-update-overlay .electron-app-update-card{width:420px!important;max-width:calc(100vw - 48px)!important;background:#fff!important;color:#0f172a!important;border-radius:18px!important;padding:32px 28px 24px!important;box-shadow:0 24px 60px rgba(15,23,42,.28)!important;text-align:center!important}#electron-app-update-overlay .electron-app-update-title{margin:0 0 8px!important;font-size:20px!important;line-height:1.3!important;font-weight:700!important;color:#0f172a!important}#electron-app-update-overlay .electron-app-update-desc,#electron-app-update-overlay .electron-app-update-meta{margin:0 0 16px!important;font-size:13px!important;line-height:1.7!important;color:#334155!important}#electron-app-update-overlay .electron-app-update-icon{width:68px!important;height:68px!important;border-radius:22px!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0 auto 16px!important;font-size:30px!important}#electron-app-update-overlay .electron-app-update-icon.is-checking{background:#f1f5f9!important;color:#64748b!important}#electron-app-update-overlay .electron-app-update-icon.is-success{background:#ecfdf3!important;color:#16a34a!important}#electron-app-update-overlay .electron-app-update-icon.is-info{background:#eff6ff!important;color:#2563eb!important}#electron-app-update-overlay .electron-app-update-icon.is-warning{background:#fff7ed!important;color:#ea580c!important}#electron-app-update-overlay .electron-app-update-icon.is-danger{background:#fef2f2!important;color:#dc2626!important}#electron-app-update-overlay .electron-app-update-versions{display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;margin-bottom:16px!important;flex-wrap:wrap!important}#electron-app-update-overlay .electron-app-update-chip{background:#f1f5f9!important;color:#334155!important;border-radius:999px!important;padding:4px 12px!important;font-size:12px!important;font-weight:600!important}#electron-app-update-overlay .electron-app-update-chip.is-new{background:#dcfce7!important;color:#166534!important}#electron-app-update-overlay .electron-app-update-arrow{color:#94a3b8!important;font-weight:700!important}#electron-app-update-overlay .electron-app-update-notes,#electron-app-update-overlay .electron-app-update-detail{width:100%!important;max-height:120px!important;overflow:auto!important;text-align:left!important;background:#f8fafc!important;border-radius:12px!important;padding:10px 12px!important;font-size:12px!important;line-height:1.6!important;color:#475569!important;white-space:pre-wrap!important;margin:0 0 8px!important}#electron-app-update-overlay .electron-app-update-progress{width:100%!important;margin:4px 0 8px!important}#electron-app-update-overlay .electron-app-update-progress-value{font-size:28px!important;font-weight:700!important;color:#0f172a!important;margin-bottom:10px!important}#electron-app-update-overlay .electron-app-update-bar{width:100%!important;height:12px!important;border-radius:999px!important;background:#e2e8f0!important;overflow:hidden!important}#electron-app-update-overlay .electron-app-update-bar-fill{height:100%!important;background:#2563eb!important;border-radius:999px!important}#electron-app-update-overlay .electron-app-update-progress-meta{display:flex!important;justify-content:space-between!important;gap:12px!important;margin-top:8px!important;font-size:12px!important;color:#64748b!important}#electron-app-update-overlay .electron-app-update-actions{display:flex!important;justify-content:center!important;gap:10px!important;width:100%!important;margin-top:8px!important}#electron-app-update-overlay .electron-app-update-btn{min-width:108px!important;height:36px!important;border:0!important;border-radius:10px!important;background:#e2e8f0!important;color:#0f172a!important;font-size:14px!important;font-weight:600!important;cursor:pointer!important}#electron-app-update-overlay .electron-app-update-btn.is-primary{background:#2563eb!important;color:#fff!important}`;

type UpdateStatus = {
  phase?: string;
  currentVersion?: string;
  updateVersion?: string;
  releaseNotes?: string;
  updateSize?: number;
  progress?: { percent?: number; transferred?: number; total?: number; bytesPerSecond?: number };
  error?: { title?: string; message?: string };
  manual?: boolean;
};

const versions = (window.versions ?? {}) as {
  minimize?: (toTray?: boolean) => void;
  windowStatus?: () => void;
  closeWin?: () => void;
  reveiveMessage?: () => void;
};
const electronApi = (window as unknown as Record<string, unknown>).electronApi as
  | {
      requestUpdateCheck?: () => Promise<UpdateStatus> | UpdateStatus;
      requestUpdateDownload?: () => Promise<void>;
      requestUpdateInstall?: () => Promise<void>;
      getUpdateStatus?: () => Promise<UpdateStatus>;
      onUpdateStatus?: (callback: (status: UpdateStatus) => void) => () => void;
      onDownloadProgress?: (callback: (value: UpdateStatus["progress"]) => void) => () => void;
    }
  | undefined;

const windowStatus = ref(false);
const dialogVisible = ref(false);
const phase = ref("idle");
const currentVersion = ref("");
const updateVersion = ref("");
const releaseNotes = ref("");
const updateSize = ref(0);
const errorTitle = ref("");
const errorMessage = ref("");
const dismissedDownload = ref(false);
const progress = ref({ percent: 0, transferred: 0, total: 0, bytesPerSecond: 0 });
let unsubscribers: Array<() => void> = [];
let checkWaiter = 0;

function ensureUpdateOverlayStyle() {
  let style = document.getElementById(UPDATE_OVERLAY_STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = UPDATE_OVERLAY_STYLE_ID;
    style.textContent = UPDATE_OVERLAY_CSS;
  }
  document.head.appendChild(style);
}

const progressPercent = computed(() => {
  const value = Number(progress.value.percent);
  if (!Number.isFinite(value)) return 0;
  return Math.min(phase.value === "downloading" ? 99 : 100, Math.max(0, Math.round(value)));
});

function formatBytes(bytes: number) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  const digits = size >= 10 || index === 0 ? 0 : 1;
  return `${size.toFixed(digits)} ${units[index]}`;
}

function formatEta(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  if (seconds < 60) return `约 ${Math.ceil(seconds)} 秒`;
  if (seconds < 3600) return `约 ${Math.ceil(seconds / 60)} 分钟`;
  return `约 ${Math.ceil(seconds / 3600)} 小时`;
}

const updateSizeLabel = computed(() => formatBytes(updateSize.value || progress.value.total));
const progressSizeLabel = computed(() => {
  if (progress.value.total > 0) return `${formatBytes(progress.value.transferred)} / ${formatBytes(progress.value.total)}`;
  if (progress.value.transferred > 0) return `已下载 ${formatBytes(progress.value.transferred)}`;
  return "正在准备下载…";
});
const progressSpeedLabel = computed(() => {
  const speed = progress.value.bytesPerSecond > 0 ? `${formatBytes(progress.value.bytesPerSecond)}/s` : "";
  const remaining =
    progress.value.total > progress.value.transferred && progress.value.bytesPerSecond > 0
      ? formatEta((progress.value.total - progress.value.transferred) / progress.value.bytesPerSecond)
      : "";
  return [speed, remaining].filter(Boolean).join(" · ");
});

const updateTooltip = computed(() => {
  if (phase.value === "checking") return "正在检查更新";
  if (phase.value === "downloading") return `正在下载更新 ${progressPercent.value}%`;
  if (phase.value === "verifying") return "正在准备安装更新";
  if (phase.value === "downloaded") return "更新已下载，点击安装";
  if (phase.value === "available") return `发现新版本 ${updateVersion.value || ""}`.trim();
  return "检查更新";
});

const view = computed(() => {
  if (phase.value === "checking") return { tone: "checking", icon: Loading, title: "正在检查更新", desc: "正在连接更新服务器，请稍候。" };
  if (phase.value === "latest") return { tone: "success", icon: CircleCheckFilled, title: "已是最新版本", desc: `当前版本 ${currentVersion.value || "未知"}，无需更新。` };
  if (phase.value === "available") return { tone: "info", icon: Download, title: "发现新版本", desc: "下载完成后需要重启应用才能完成安装。" };
  if (phase.value === "downloading") return { tone: "info", icon: Download, title: "正在下载更新", desc: "请保持网络连接，也可以先放到后台继续下载。" };
  if (phase.value === "verifying") return { tone: "checking", icon: Loading, title: "正在准备安装更新", desc: "下载已完成，正在校验并保存安装包，完成后即可安装。" };
  if (phase.value === "downloaded") return { tone: "success", icon: CircleCheckFilled, title: "更新已就绪", desc: "重启更新后，应用会暂时关闭并在后台安装，可能需要几分钟。安装完成后会自动打开，请耐心等待，期间请勿重复启动应用。" };
  if (phase.value === "error") return { tone: "danger", icon: CircleCloseFilled, title: errorTitle.value || "更新失败", desc: errorMessage.value || "无法获取或下载新版本。" };
  if (phase.value === "unsupported") return { tone: "warning", icon: WarningFilled, title: errorTitle.value || "暂不能检查更新", desc: errorMessage.value || "当前环境不支持检查更新。" };
  return { tone: "info", icon: InfoFilled, title: "检查更新", desc: currentVersion.value ? `当前版本 ${currentVersion.value}` : "正在检查是否有新版本。" };
});

function applyProgress(value: UpdateStatus["progress"] | number | null) {
  if (value == null) return;
  if (typeof value === "number") {
    progress.value.percent = value;
    return;
  }
  progress.value.percent = Number(value?.percent) || 0;
  progress.value.transferred = Number(value?.transferred) || 0;
  progress.value.total = Number(value?.total) || progress.value.total || 0;
  progress.value.bytesPerSecond = Number(value?.bytesPerSecond) || 0;
}

function shouldOpenDialog(next: UpdateStatus) {
  const nextPhase = String(next?.phase || "");
  if (!nextPhase || nextPhase === "idle") return false;
  if (!["checking", "latest", "available", "downloading", "verifying", "downloaded", "error", "unsupported"].includes(nextPhase)) return false;
  if (["downloading", "verifying"].includes(nextPhase) && dismissedDownload.value) return false;
  if (nextPhase === "checking" && !next.manual && !dialogVisible.value) return false;
  if (nextPhase === "latest" && !next.manual && !dialogVisible.value) return false;
  return true;
}

function applyStatus(next: UpdateStatus) {
  if (!next || typeof next !== "object") return;
  const previous = phase.value;
  if (next.phase === "idle" && dialogVisible.value) {
    phase.value = previous === "checking" || previous === "idle" ? "latest" : previous;
    if (next.currentVersion) currentVersion.value = next.currentVersion;
    return;
  }
  if (next.phase) phase.value = next.phase;
  if (next.currentVersion) currentVersion.value = next.currentVersion;
  if (next.updateVersion) updateVersion.value = next.updateVersion;
  if (typeof next.releaseNotes === "string") releaseNotes.value = next.releaseNotes;
  if (Number.isFinite(Number(next.updateSize))) updateSize.value = Number(next.updateSize) || 0;
  if (next.progress) applyProgress(next.progress);
  if (next.error) {
    errorTitle.value = next.error.title || "";
    errorMessage.value = next.error.message || "";
  }
  if (next.phase === "downloading" && previous === "available") dismissedDownload.value = false;
  if (next.phase === "downloaded") dismissedDownload.value = false;
  if (shouldOpenDialog(next)) {
    ensureUpdateOverlayStyle();
    dialogVisible.value = true;
  }
}

function closeDialog() {
  dialogVisible.value = false;
}

function onOverlayClick() {
  if (!["downloading", "verifying"].includes(phase.value)) closeDialog();
}

function hideDownload() {
  dismissedDownload.value = true;
  dialogVisible.value = false;
}

function confirmDownload() {
  dismissedDownload.value = false;
  phase.value = "downloading";
  progress.value.percent = 0;
  dialogVisible.value = true;
  Promise.resolve(electronApi?.requestUpdateDownload?.()).catch((error: unknown) => {
    phase.value = "error";
    errorTitle.value = "下载更新失败";
    errorMessage.value = error instanceof Error ? error.message : "无法开始下载更新";
  });
}

function confirmInstall() {
  Promise.resolve(electronApi?.requestUpdateInstall?.()).catch((error: unknown) => {
    phase.value = "error";
    errorTitle.value = "安装更新失败";
    errorMessage.value = error instanceof Error ? error.message : "无法开始安装更新";
  });
}

function addMinimize(toTray: boolean) {
  versions.minimize?.(toTray);
}

function addWindowStatus() {
  windowStatus.value = !windowStatus.value;
  versions.windowStatus?.();
}

function addCloseWin() {
  versions.closeWin?.();
}

function receiveMessage() {
  versions.reveiveMessage?.();
}

// 聊天安装包未配置更新源时给出明确提示，接口接入后此按钮直接生效。
async function appUpdate() {
  if (!electronApi?.requestUpdateCheck) {
    ElMessage.warning("当前未配置更新服务");
    return;
  }
  if (["available", "downloading", "verifying", "downloaded"].includes(phase.value)) {
    dismissedDownload.value = false;
    ensureUpdateOverlayStyle();
    dialogVisible.value = true;
    return;
  }
  const token = ++checkWaiter;
  phase.value = "checking";
  ensureUpdateOverlayStyle();
  dialogVisible.value = true;
  try {
    const result = electronApi.requestUpdateCheck();
    const status = result ? await result : null;
    if (token !== checkWaiter) return;
    if (status && typeof status === "object") applyStatus(status);
    else {
      const current = await electronApi.getUpdateStatus?.();
      if (token !== checkWaiter) return;
      if (current) applyStatus(current);
    }
    if (token === checkWaiter && phase.value === "checking") phase.value = "latest";
  } catch (error) {
    if (token !== checkWaiter) return;
    phase.value = "error";
    errorTitle.value = "检查更新失败";
    errorMessage.value = error instanceof Error ? error.message : "无法开始检查更新";
    dialogVisible.value = true;
  }
}

watch(dialogVisible, open => {
  if (open) ensureUpdateOverlayStyle();
});

onMounted(async () => {
  ensureUpdateOverlayStyle();
  if (electronApi?.onUpdateStatus) unsubscribers.push(electronApi.onUpdateStatus(applyStatus));
  if (electronApi?.onDownloadProgress) unsubscribers.push(electronApi.onDownloadProgress(value => applyProgress(value)));
  try {
    const current = await electronApi?.getUpdateStatus?.();
    if (current) applyStatus(current);
  } catch (error) {
    console.error("读取更新状态失败:", error);
  }
});

onBeforeUnmount(() => {
  checkWaiter += 1;
  unsubscribers.forEach(stop => stop());
  unsubscribers = [];
});
</script>

<template>
  <header class="title-bar" aria-label="窗口标题栏">
    <div class="product-title">
      <span class="product-mark" aria-hidden="true"></span>
      <strong>998_code</strong>
    </div>
    <div class="title-actions">
      <el-tooltip effect="dark" :content="updateTooltip" placement="bottom">
        <span class="no-drag header-update" role="button" tabindex="0" aria-label="检查更新" @click="appUpdate" @keydown.enter="appUpdate">
          <el-icon :class="{ spinning: phase === 'checking' || phase === 'verifying' }"><Refresh /></el-icon>
          <span v-if="phase === 'downloading'" class="header-update-badge">{{ progressPercent }}%</span>
          <span v-else-if="phase === 'verifying'" class="header-update-badge">处理中</span>
          <span v-else-if="phase === 'downloaded'" class="header-update-badge is-ready">!</span>
          <span v-else-if="phase === 'available'" class="header-update-dot" aria-hidden="true"></span>
        </span>
      </el-tooltip>
      <el-tooltip effect="dark" content="通知" placement="bottom">
        <el-icon class="no-drag" role="button" tabindex="0" aria-label="通知" @click="receiveMessage" @keydown.enter="receiveMessage"><Bell /></el-icon>
      </el-tooltip>
      <el-tooltip effect="dark" content="最小化到系统托盘" placement="bottom">
        <el-icon class="no-drag" role="button" tabindex="0" aria-label="最小化到系统托盘" @click="addMinimize(true)" @keydown.enter="addMinimize(true)"><CircleClose /></el-icon>
      </el-tooltip>
      <el-tooltip effect="dark" content="最小化" placement="bottom">
        <el-icon class="no-drag" role="button" tabindex="0" aria-label="最小化" @click="addMinimize(false)" @keydown.enter="addMinimize(false)"><Minus /></el-icon>
      </el-tooltip>
      <el-tooltip effect="dark" :content="windowStatus ? '窗口化' : '全屏'" placement="bottom">
        <el-icon class="no-drag" role="button" tabindex="0" :aria-label="windowStatus ? '窗口化' : '全屏'" @click="addWindowStatus" @keydown.enter="addWindowStatus"><CopyDocument v-if="windowStatus" /><FullScreen v-else /></el-icon>
      </el-tooltip>
      <el-tooltip effect="dark" content="关闭程序" placement="bottom">
        <el-icon class="no-drag" role="button" tabindex="0" aria-label="关闭程序" @click="addCloseWin" @keydown.enter="addCloseWin"><Close /></el-icon>
      </el-tooltip>
    </div>

    <Teleport to="body">
      <div v-if="dialogVisible" id="electron-app-update-overlay" data-theme="light" @click.self="onOverlayClick">
        <div class="electron-app-update-card" role="dialog" aria-modal="true" aria-labelledby="electron-app-update-title">
          <div class="electron-app-update-icon" :class="'is-' + view.tone">
            <el-icon class="electron-app-update-icon-inner" :class="{ spinning: phase === 'checking' || phase === 'verifying' }" :size="30">
              <component :is="view.icon" />
            </el-icon>
          </div>
          <h3 id="electron-app-update-title" class="electron-app-update-title">{{ view.title }}</h3>
          <p class="electron-app-update-desc">{{ view.desc }}</p>

          <div v-if="phase === 'available' || phase === 'downloaded'" class="electron-app-update-versions">
            <span class="electron-app-update-chip">当前 {{ currentVersion || "—" }}</span>
            <span class="electron-app-update-arrow">→</span>
            <span class="electron-app-update-chip is-new">最新 {{ updateVersion || "—" }}</span>
          </div>
          <div v-else-if="currentVersion && (phase === 'latest' || phase === 'checking')" class="electron-app-update-versions">
            <span class="electron-app-update-chip">当前版本 {{ currentVersion }}</span>
          </div>

          <p v-if="phase === 'available' && updateSizeLabel" class="electron-app-update-meta">更新包约 {{ updateSizeLabel }}</p>
          <div v-if="releaseNotes && (phase === 'available' || phase === 'downloaded')" class="electron-app-update-notes">{{ releaseNotes }}</div>

          <div v-if="phase === 'downloading'" class="electron-app-update-progress">
            <div class="electron-app-update-progress-value">{{ progressPercent }}%</div>
            <div class="electron-app-update-bar" aria-hidden="true">
              <div class="electron-app-update-bar-fill" :style="{ width: progressPercent + '%' }"></div>
            </div>
            <div class="electron-app-update-progress-meta">
              <span>{{ progressSizeLabel }}</span>
              <span>{{ progressSpeedLabel }}</span>
            </div>
          </div>

          <div class="electron-app-update-actions">
            <template v-if="phase === 'available'">
              <button type="button" class="electron-app-update-btn" @click="closeDialog">稍后</button>
              <button type="button" class="electron-app-update-btn is-primary" @click="confirmDownload">立即更新</button>
            </template>
            <template v-else-if="phase === 'downloading' || phase === 'verifying'">
              <button type="button" class="electron-app-update-btn" @click="hideDownload">{{ phase === "verifying" ? "后台处理" : "后台下载" }}</button>
            </template>
            <template v-else-if="phase === 'downloaded'">
              <button type="button" class="electron-app-update-btn" @click="closeDialog">稍后</button>
              <button type="button" class="electron-app-update-btn is-primary" @click="confirmInstall">立即安装并重启</button>
            </template>
            <template v-else-if="phase === 'checking'">
              <button type="button" class="electron-app-update-btn" @click="closeDialog">隐藏</button>
            </template>
            <button v-else type="button" class="electron-app-update-btn is-primary" @click="closeDialog">知道了</button>
          </div>
        </div>
      </div>
    </Teleport>
  </header>
</template>

<style>
/* 原注入式粉色标题栏样式：粉色横条、红色操作图标、整体可拖拽。 */
.title-bar {
  flex: 0 0 40px;
  height: 40px;
  justify-content: space-between;
  padding: 0 0 0 16px;
  background: pink;
  color: rgba(0, 0, 0, 0.72);
  border-bottom: 0;
}
.title-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  -webkit-app-region: no-drag;
}
.title-bar .no-drag {
  padding: 5px 0;
  margin-right: 20px;
  color: red;
  font-size: 20px;
  cursor: pointer;
  outline: none;
}
.title-bar .no-drag:focus-visible { color: #a00; }
.header-update {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.header-update .el-icon {
  margin-right: 0;
  padding: 0;
}
.header-update .spinning,
.electron-app-update-icon-inner.spinning {
  animation: app-update-spin 0.9s linear infinite;
}
.header-update .header-update-dot {
  position: absolute;
  top: 0;
  right: -4px;
  width: 6px;
  height: 6px;
  margin: 0;
  padding: 0;
  border-radius: 50%;
  background: #dc2626;
  box-shadow: 0 0 0 2px #fff;
  pointer-events: none;
}
.header-update-badge {
  position: absolute;
  top: -4px;
  right: -12px;
  min-width: 28px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #16a34a;
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
}
.header-update-badge.is-ready {
  min-width: 16px;
  right: -8px;
}
@media (prefers-reduced-motion: reduce) {
  .header-update .spinning,
  .electron-app-update-icon-inner.spinning { animation: none; }
}
@keyframes app-update-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
