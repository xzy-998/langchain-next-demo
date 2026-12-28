<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { DataAnalysis, Delete, Download, Refresh, VideoPause, VideoPlay } from "@element-plus/icons-vue";
import { useTrainingStore } from "../../stores/training";
import { useWorkflowStore } from "../../stores/workflow";
import { useChatStore } from "../../stores/chat";
import { renderMarkdown } from "../../lib/markdown";
import type { TrainingCategory, TrainingFocus, TrainingSample, TrainingSnapshot } from "../../../../../src/training/training-types";

const training = useTrainingStore();
const workflow = useWorkflowStore();
const chat = useChatStore();
const router = useRouter();
const selectedModelKey = ref("");
const durationHours = ref(12);
const maxSamples = ref(100000);
const autoFixCode = ref(true);
const localError = ref("");
const now = ref(Date.now());
let pollTimer: ReturnType<typeof setTimeout> | undefined;
let tickTimer: ReturnType<typeof setInterval> | undefined;

const fastDurations = [
  { label: "15 分钟", hours: 0.25 },
  { label: "1 小时", hours: 1 },
  { label: "12 小时", hours: 12 },
  { label: "72 小时", hours: 72 },
];

const categoryLabels: Record<TrainingCategory, string> = {
  simple: "简单",
  short: "短任务",
  long: "长任务",
  "ultra-long": "超长任务",
  complex: "复杂",
};

const focusLabels: Record<TrainingFocus, string> = {
  general: "综合",
  memory: "记忆",
  cache: "缓存",
  dispatch: "分派",
  "next-step": "下一步",
  compaction: "自动压缩",
  speed: "速度",
};

const statusLabels: Record<string, string> = {
  idle: "尚未开始",
  running: "训练中",
  completed: "已完成",
  stopped: "已停止",
  failed: "失败",
};

const modelOptions = computed(() => workflow.providers.flatMap((provider) => provider.models
  .filter((model) => model.model?.trim() && provider.apiKey?.trim() && (model.baseUrl || provider.baseUrl)?.trim())
  .map((model) => ({
    key: model.id,
    label: `${provider.name || "未命名供应商"} · ${model.model}`,
    providerName: provider.name || "",
    apiKey: provider.apiKey.trim(),
    baseUrl: (model.baseUrl || provider.baseUrl).trim(),
    model: model.model.trim(),
  }))));

const selectedModel = computed(() => modelOptions.value.find((item) => item.key === selectedModelKey.value) || modelOptions.value[0] || null);
const snapshot = computed(() => training.snapshot);
const reportHtml = computed(() => training.report?.markdown ? renderMarkdown(training.report.markdown) : "");
// 运行进程已退出但状态仍为 running 时视为死运行：允许直接重置或重新开始，不再显示无效的停止按钮。
const isDeadRunner = computed(() => snapshot.value?.status === "running" && snapshot.value?.runnerAlive === false);
const isRunning = computed(() => training.running && !isDeadRunner.value);
const displaySamples = computed(() => training.samples.slice(0, 12));
const liveElapsedMs = computed(() => {
  const value = snapshot.value;
  if (!value?.startedAt) return 0;
  if (value.status !== "running") return value.elapsedMs || Math.max(0, (value.finishedAt || value.updatedAt) - value.startedAt);
  return Math.max(value.elapsedMs, now.value - value.startedAt);
});
const progressPercent = computed(() => {
  const value = snapshot.value;
  if (!value?.startedAt || !value.deadlineAt) return 0;
  const total = value.deadlineAt - value.startedAt;
  return total > 0 ? Math.min(100, Math.round(liveElapsedMs.value / total * 100)) : 0;
});
const remainingMs = computed(() => {
  const value = snapshot.value;
  if (!value || value.status !== "running" || !value.deadlineAt) return 0;
  return Math.max(0, value.deadlineAt - now.value);
});
const metricCards = computed(() => {
  const metrics = training.metrics;
  if (!metrics) return [];
  return [
    { label: "任务通过率", value: formatPercent(metrics.passRate), hint: `${metrics.passCount} / ${metrics.sampleCount} 通过` },
    { label: "平均质量分", value: formatPercent(metrics.avgScore), hint: "检查项通过比例" },
    { label: "缓存命中率", value: formatPercent(metrics.cacheHitRate), hint: `${formatCount(metrics.cachedTokens)} / ${formatCount(metrics.inputTokens)} 输入` },
    { label: "平均耗时", value: formatDuration(metrics.avgDurationMs), hint: `P95 ${formatDuration(metrics.p95DurationMs)}` },
    { label: "记忆召回率", value: formatPercent(metrics.memoryRecallRate), hint: `${metrics.memorySamples} 个专项样本` },
    { label: "自动压缩节省", value: formatPercent(metrics.compactionSavingsRate), hint: `触发 ${metrics.compactionTriggered} 次` },
    { label: "压缩事实保留", value: formatPercent(metrics.compactionPassRate), hint: `${metrics.compactionSamples} 个专项样本` },
    { label: "分派使用率", value: formatPercent(metrics.dispatchUseRate), hint: `使用后成功率 ${formatPercent(metrics.dispatchSuccessRate)}` },
    { label: "下一步可执行性", value: formatPercent(metrics.nextStepScore), hint: "结构与动作代理分" },
    { label: "工具调用", value: metrics.avgToolCalls.toFixed(2), hint: `错误率 ${formatPercent(metrics.toolErrorRate)}` },
    { label: "输出 Tokens", value: formatCount(metrics.outputTokens), hint: `输入 ${formatCount(metrics.inputTokens)}` },
    { label: "首 Token 平均", value: metrics.avgFirstTokenMs ? formatDuration(metrics.avgFirstTokenMs) : "—", hint: "流式首个文本片段" },
  ];
});
const canReset = computed(() => !isRunning.value && snapshot.value?.status !== "idle" && Boolean(snapshot.value));
const canDownload = computed(() => Boolean(training.report?.markdown));
const codeChanges = computed(() => snapshot.value?.codeChanges || []);
const optimizationLog = computed(() => snapshot.value?.optimizationLog || []);
const appliedProfileText = computed(() => {
  const profile = snapshot.value?.appliedProfile;
  if (!profile) return "";
  return `记忆 ${profile.memoryMode === "index" ? "索引" : profile.memoryMode === "full" ? "全量" : "关闭"} · 压缩 ${profile.compactThreshold}% · 历史 ${profile.historyWindow} 条 · ${profile.answerGuidance === "none" ? "默认引导" : profile.answerGuidance === "concise" ? "精简引导" : "清单引导"} · ${profile.plannerHint ? "强化分派" : "默认分派"} · ${profile.fast ? "快速档" : "标准档"}`;
});

// 优先选中当前聊天模型，按模型名、地址与凭据完整匹配，避免同名模型选错供应商；配置异步加载完成后自动同步。
watch(modelOptions, (options) => {
  if (!options.length) return;
  if (options.some((item) => item.key === selectedModelKey.value)) return;
  const modelName = chat.model.trim();
  const base = chat.baseUrl.trim().replace(/\/+$/, "");
  const key = chat.apiKey.trim();
  const exact = options.find((item) => item.model === modelName && item.baseUrl.replace(/\/+$/, "") === base && item.apiKey.trim() === key);
  const sameEndpoint = options.find((item) => item.model === modelName && item.baseUrl.replace(/\/+$/, "") === base);
  const current = exact || sameEndpoint || options.find((item) => item.model === modelName);
  selectedModelKey.value = (current || options[0]).key;
}, { immediate: true });

// 统一格式化百分比、时长、数量和本地时间，模板只做展示。
function formatPercent(value: number) {
  return `${(Number.isFinite(value) ? value * 100 : 0).toFixed(1)}%`;
}
function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.round((ms || 0) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours} 小时 ${String(minutes).padStart(2, "0")} 分`;
  if (minutes > 0) return `${minutes} 分 ${String(seconds).padStart(2, "0")} 秒`;
  return `${seconds} 秒`;
}
function formatCount(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.round(value));
}
function formatTime(value?: number) {
  return value ? new Date(value).toLocaleString() : "—";
}
function sampleCacheRate(sample: TrainingSample) {
  const input = sample.usage?.input || 0;
  return input > 0 ? (sample.usage?.cached || 0) / input : 0;
}
function sampleStatusLabel(sample: TrainingSample) {
  return sample.status === "passed" ? "通过" : sample.status === "failed" ? "未通过" : "错误";
}
function variantSummary(variant: { memoryMode: string; compactThreshold: number; historyWindow: number; fast: boolean; answerGuidance: string; plannerHint: string }) {
  const parts = [
    `记忆 ${variant.memoryMode === "index" ? "索引" : variant.memoryMode === "full" ? "全量" : "关闭"}`,
    `压缩 ${variant.compactThreshold}%`,
    `历史 ${variant.historyWindow} 条`,
    variant.fast ? "快速档" : "标准档",
    variant.answerGuidance === "none" ? "默认引导" : variant.answerGuidance === "concise" ? "精简引导" : "清单引导",
    variant.plannerHint ? "强化分派" : "默认分派",
  ];
  return parts.join(" · ");
}
function pickDuration(hours: number) {
  durationHours.value = hours;
}

// 开始训练前确认长时长的真实模型消耗，确认后只传模型配置到本机后端。
async function startTraining() {
  localError.value = "";
  const model = selectedModel.value;
  if (!model) {
    localError.value = "没有可用的模型配置。请先在模型配置页保存供应商、模型与可用密钥。";
    return;
  }
  const hours = Number(durationHours.value);
  const samples = Number(maxSamples.value);
  if (!Number.isFinite(hours) || hours < 0.01 || hours > 72) {
    localError.value = "训练时长必须在 0.01～72 小时之间。";
    return;
  }
  if (!Number.isInteger(samples) || samples < 1 || samples > 100000) {
    localError.value = "样本上限必须是 1～100000 的整数。";
    return;
  }
  try {
    await ElMessageBox.confirm(
      `将使用「${model.label}」执行 ${hours} 小时真实模型训练（最多 ${samples} 个样本），期间会持续消耗模型调用额度。确认开始？`,
      "开始开发环境训练",
      { confirmButtonText: "开始训练", cancelButtonText: "取消", type: "warning" },
    );
  } catch {
    return;
  }
  const ok = await training.start({
    apiKey: model.apiKey,
    baseUrl: model.baseUrl,
    model: model.model,
    providerName: model.providerName,
    durationHours: hours,
    maxSamples: samples,
    autoFixCode: autoFixCode.value,
  });
  if (ok) ElMessage.success(autoFixCode.value ? "训练已启动，每轮结束后将按结果自动修正运行代码" : "训练已启动，后台将持续采样并自动优化");
}

// 停止只发送停止请求，不强制删除状态；等待当前样本收尾后状态会转为已停止。
async function stopTraining() {
  localError.value = "";
  const ok = await training.stop();
  if (ok) ElMessage.success("已发送停止请求，正在等待当前样本收尾");
}

// 重置前确认会清空状态与报告，仅允许在非运行状态执行。
async function resetTraining() {
  localError.value = "";
  try {
    await ElMessageBox.confirm("确认重置训练状态、历史样本与报告？该操作不会影响真实会话数据。", "重置训练场", { confirmButtonText: "重置", cancelButtonText: "取消", type: "warning" });
  } catch {
    return;
  }
  const ok = await training.reset();
  if (ok) ElMessage.success("训练状态已重置");
}

// 下载报告或最优参数；优先使用页面已有快照，缺失时从后端读取生成文件。
async function downloadReport(kind: "markdown" | "profile") {
  localError.value = "";
  const files = await training.readReport();
  if (!files) return;
  const content = kind === "markdown" ? files.markdown : files.profile;
  if (!content.trim()) {
    localError.value = kind === "markdown" ? "尚未生成训练报告" : "尚未生成最优参数文件";
    return;
  }
  const blob = new Blob([content], { type: kind === "markdown" ? "text/markdown;charset=utf-8" : "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = kind === "markdown" ? `training-report-${snapshot.value?.runId || "latest"}.md` : `best-profile-${snapshot.value?.runId || "latest"}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function openModelSettings() {
  void router.push("/model");
}

// 手动刷新时先清理上一次操作错误，再拉取最新快照；运行中由定时器继续轮询。
function refreshTraining() {
  training.clearOperationError();
  localError.value = "";
  void training.refresh();
}

// 轻量轮询：运行中每 2.5 秒刷新，空闲或已结束时降频到 15 秒，减少无谓请求。
function schedulePoll() {
  if (pollTimer) clearTimeout(pollTimer);
  const delay = snapshot.value?.status === "running" || training.pending ? 2500 : 15000;
  pollTimer = setTimeout(() => {
    if (!document.hidden) void training.refresh();
    schedulePoll();
  }, delay);
}

onMounted(() => {
  localError.value = "";
  training.clearOperationError();
  void training.refresh();
  schedulePoll();
  tickTimer = setInterval(() => { now.value = Date.now(); }, 1000);
});

onUnmounted(() => {
  if (pollTimer) clearTimeout(pollTimer);
  if (tickTimer) clearInterval(tickTimer);
  training.cancelRequests();
});
</script>

<template>
  <section class="desk-page wide training-page">
    <header class="page-heading training-heading">
      <div>
        <h1 class="page-title">训练场</h1>
        <p class="page-intro">用真实模型运行自建短、长、超长、简单与复杂任务，按过程指标循环执行「评估结果 → 修正运行代码 → 下一轮验证」，持续优化记忆、缓存、压缩、分派、下一步提示与速度策略。入口仅在开发环境启用。</p>
      </div>
      <div class="training-head-actions">
        <button type="button" class="chip" :disabled="training.loading" @click="refreshTraining">
          <el-icon aria-hidden="true"><Refresh /></el-icon> 刷新
        </button>
      </div>
    </header>

    <p class="training-dev-note">开发环境专用：数据独立写入 <code>.training-data/</code>，不触碰真实会话数据；模型密钥只在本次请求内存中使用，不写入训练状态或报告。</p>

    <div v-if="localError || training.error || training.operationError" class="error-panel" role="alert">
      <p v-if="localError">{{ localError }}</p>
      <p v-if="training.error">读取失败：{{ training.error }}</p>
      <p v-if="training.operationError">{{ training.operationError }}</p>
    </div>

    <section class="training-config-card" aria-label="训练配置">
      <div class="training-card-head">
        <div>
          <h2>启动训练</h2>
          <p>长任务由后端训练引擎执行，页面关闭后仍会继续；使用独立 runner 进程时同样可在本页查看进度并停止。</p>
        </div>
        <span class="training-status-pill" :class="`is-${snapshot?.status || 'idle'}`">
          <el-icon aria-hidden="true"><DataAnalysis /></el-icon>
          {{ statusLabels[snapshot?.status || "idle"] || snapshot?.status }}
        </span>
      </div>

      <div class="training-form-row">
        <label class="training-field training-field-grow">
          <span>训练模型</span>
          <el-select v-model="selectedModelKey" placeholder="选择已保存凭据的模型" :disabled="isRunning || !modelOptions.length" no-data-text="请先在模型配置页保存可用模型">
            <el-option v-for="item in modelOptions" :key="item.key" :label="item.label" :value="item.key" />
          </el-select>
        </label>
        <label class="training-field">
          <span>训练时长（小时）</span>
          <el-input-number v-model="durationHours" :min="0.01" :max="72" :step="0.25" :precision="2" :disabled="isRunning" controls-position="right" />
        </label>
        <label class="training-field">
          <span>最大样本数</span>
          <el-input-number v-model="maxSamples" :min="1" :max="100000" :step="100" :disabled="isRunning" controls-position="right" />
        </label>
      </div>

      <div class="training-auto-fix-row">
        <el-checkbox v-model="autoFixCode" :disabled="isRunning">每轮会话结束后自动修正运行代码（评估 → 修正代码 → 下一轮验证）</el-checkbox>
      </div>
      <div class="training-form-row training-form-actions">
        <div class="training-duration-picks">
          <button v-for="item in fastDurations" :key="item.hours" type="button" class="chip" :class="{ on: durationHours === item.hours }" :disabled="isRunning" @click="pickDuration(item.hours)">{{ item.label }}</button>
        </div>
        <div class="training-primary-actions">
          <button v-if="!isRunning" type="button" class="rail-new" :disabled="training.pending || !selectedModel" @click="startTraining">
            <el-icon aria-hidden="true"><VideoPlay /></el-icon> {{ training.pending ? "提交中…" : "开始训练" }}
          </button>
          <button v-else type="button" class="chip training-stop-btn" :disabled="training.pending" @click="stopTraining">
            <el-icon aria-hidden="true"><VideoPause /></el-icon> {{ training.pending ? "停止中…" : "停止训练" }}
          </button>
          <button type="button" class="chip" :disabled="training.pending || !canReset" @click="resetTraining">
            <el-icon aria-hidden="true"><Delete /></el-icon> 重置
          </button>
        </div>
      </div>
      <p v-if="!modelOptions.length" class="training-form-hint">
        尚未读取到带密钥的模型配置。<button type="button" class="link-button" @click="openModelSettings">前往模型配置</button>
      </p>
      <p v-else class="training-form-hint">
        当前选择：<strong>{{ selectedModel?.label }}</strong>。按「基线策略」「全量记忆」「高效档」等变体反复执行任务集，每轮结束后生成新的自适应变体；开启自动修正代码后，会把最佳策略写入运行策略生成文件并记录修正轨迹。
      </p>
    </section>

    <template v-if="snapshot && snapshot.status !== 'idle'">
      <section class="training-live-card" aria-label="训练进度">
        <div class="training-live-head">
          <div class="training-live-title">
            <h2>{{ snapshot.stage || statusLabels[snapshot.status] }}</h2>
            <p class="training-meta-line">
              模型：<code>{{ snapshot.modelLabel || "—" }}</code>
              <span v-if="snapshot.providerName"> · {{ snapshot.providerName }}</span>
              <span> · 运行标识：{{ snapshot.runId }}</span>
              <span v-if="snapshot.finishedReason"> · {{ snapshot.finishedReason }}</span>
              <span v-if="snapshot.status === 'running' && !snapshot.runnerAlive" class="training-warn-text"> · 未检测到运行进程（可重置或重新开始）</span>
            </p>
          </div>
          <div class="training-live-actions">
            <button type="button" class="chip" :disabled="!canDownload || training.reportLoading" @click="downloadReport('markdown')">
              <el-icon aria-hidden="true"><Download /></el-icon> 下载报告
            </button>
            <button type="button" class="chip" :disabled="!canDownload || training.reportLoading" @click="downloadReport('profile')">
              <el-icon aria-hidden="true"><Download /></el-icon> 最优参数
            </button>
          </div>
        </div>

        <el-progress :percentage="progressPercent" :stroke-width="8" :show-text="false" />
        <div class="training-progress-row">
          <span>已运行 {{ formatDuration(liveElapsedMs) }} / 计划 {{ snapshot.durationHours }} 小时</span>
          <span v-if="snapshot.status === 'running'">剩余 {{ formatDuration(remainingMs) }}</span>
          <span>样本 {{ snapshot.progress.samples }} / {{ snapshot.progress.maxSamples }}（通过 {{ snapshot.progress.passed }} · 未通过 {{ snapshot.progress.failed }} · 错误 {{ snapshot.progress.errors }}）</span>
          <span>已完成 {{ snapshot.progress.cycles }} 轮</span>
        </div>
        <p class="training-storage-line">状态与报告位置：{{ snapshot.directory }}</p>
        <p v-if="snapshot.lastError" class="training-error-text">最后错误：{{ snapshot.lastError }}</p>

        <div class="metric-grid">
          <article v-for="card in metricCards" :key="card.label" class="metric-card">
            <span class="metric-label">{{ card.label }}</span>
            <strong class="metric-value">{{ card.value }}</strong>
            <span class="metric-hint">{{ card.hint }}</span>
          </article>
        </div>

        <div class="training-section-block">
          <h3>变体评分</h3>
          <div class="training-table-wrap">
            <table class="training-table">
              <thead>
                <tr>
                  <th>变体</th>
                  <th>目标分</th>
                  <th>样本</th>
                  <th>通过率</th>
                  <th>缓存命中</th>
                  <th>平均耗时</th>
                  <th>记忆召回</th>
                  <th>参数</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in training.variants" :key="item.variant.id" :class="{ 'is-best': item.variant.id === snapshot.bestVariantId }">
                  <td>
                    <strong>{{ item.variant.name }}</strong>
                    <span v-if="item.variant.id === snapshot.bestVariantId" class="training-best-tag">当前最优</span>
                  </td>
                  <td>{{ (item.objective * 100).toFixed(1) }}</td>
                  <td>{{ item.totals.samples }}</td>
                  <td>{{ formatPercent(item.passRate) }}</td>
                  <td>{{ formatPercent(item.cacheHitRate) }}</td>
                  <td>{{ formatDuration(item.avgDurationMs) }}</td>
                  <td>{{ item.totals.memorySamples ? formatPercent(item.memoryRecallRate) : "—" }}</td>
                  <td class="training-param-cell">{{ variantSummary(item.variant) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="optimizationLog.length" class="training-section-block">
          <h3>自动优化轨迹</h3>
          <ul class="training-log-list">
            <li v-for="event in [...optimizationLog].reverse().slice(0, 10)" :key="`${event.cycle}-${event.at}`">
              <span class="training-log-cycle">第 {{ event.cycle }} 轮</span>
              <strong>{{ event.action }}</strong>
              <span>{{ event.reason }}</span>
              <span v-if="event.bestVariantName" class="training-log-meta">最优：{{ event.bestVariantName }}（{{ ((event.objective || 0) * 100).toFixed(1) }}）</span>
            </li>
          </ul>
        </div>

        <div class="training-section-block training-loop-block">
          <h3>代码修正循环</h3>
          <p class="training-loop-desc">
            每轮会话执行任务集并汇总输出与过程指标，随后按最佳变体修正应用运行策略代码，下一轮继续验证效果；当前自动修正：
            <strong>{{ snapshot.autoFixCode === false ? "关闭" : "开启" }}</strong>。
          </p>
          <p v-if="snapshot.appliedProfile" class="training-loop-current">
            当前已写入代码的策略：<strong>{{ snapshot.appliedProfile.variantName }}</strong>（第 {{ snapshot.appliedProfile.cycle }} 轮，目标分 {{ ((snapshot.appliedProfile.objective || 0) * 100).toFixed(1) }}）· {{ appliedProfileText }}
            <span v-if="snapshot.strategyFiles?.length"> · 文件 <code>{{ snapshot.strategyFiles.join("、") }}</code>（重启服务后生效）</span>
          </p>
          <ul v-if="codeChanges.length" class="training-log-list">
            <li v-for="event in [...codeChanges].reverse().slice(0, 10)" :key="event.id">
              <span class="training-log-cycle">第 {{ event.cycle }} 轮</span>
              <strong>{{ event.changes.join("；") }}</strong>
              <span>{{ event.analysis }}</span>
              <span class="training-log-meta">{{ event.verified ? "已验证" : "待验证" }} · {{ event.files.join("、") }}</span>
            </li>
          </ul>
          <p v-else class="training-empty">首轮会话完成后，将根据结果自动修正运行策略代码并记录在这里。</p>
        </div>

        <div v-if="training.report" class="training-section-block training-report-block">
          <h3>阶段报告</h3>
          <ul class="training-recommendations">
            <li v-for="(item, index) in (training.report.recommendations || [])" :key="index">{{ item }}</li>
          </ul>
          <div v-if="training.report.deltas?.length" class="training-table-wrap">
            <table class="training-table training-delta-table">
              <thead>
                <tr><th>指标</th><th>基线</th><th>最优变体</th><th>变化</th></tr>
              </thead>
              <tbody>
                <tr v-for="delta in training.report.deltas" :key="delta.label">
                  <td>{{ delta.label }}</td>
                  <td>{{ delta.baseline.toFixed(2) }}{{ delta.unit }}</td>
                  <td>{{ delta.best.toFixed(2) }}{{ delta.unit }}</td>
                  <td :class="delta.improved ? 'training-good-text' : 'training-warn-text'">{{ (delta.best - delta.baseline >= 0 ? "+" : "") + (delta.best - delta.baseline).toFixed(2) }}{{ delta.unit }} · {{ delta.improved ? "改善" : "未改善" }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <details class="training-report-details">
            <summary>查看完整报告</summary>
            <div class="training-report-markdown" v-html="reportHtml"></div>
          </details>
        </div>

        <div class="training-section-block">
          <h3>最近样本</h3>
          <p v-if="!displaySamples.length" class="training-empty">本轮还没有完成的样本，首个模型响应返回后会显示在这里。</p>
          <div v-for="sample in displaySamples" :key="sample.id" class="sample-row">
            <div class="sample-row-head">
              <div class="sample-row-title">
                <span class="sample-status" :class="`is-${sample.status}`">{{ sampleStatusLabel(sample) }}</span>
                <strong>{{ sample.taskTitle }}</strong>
                <span class="training-tag">{{ categoryLabels[sample.category] }}</span>
                <span class="training-tag">{{ focusLabels[sample.focus] }}</span>
              </div>
              <span class="sample-row-meta">{{ sample.variantName }} · {{ formatDuration(sample.durationMs) }} · 缓存 {{ formatPercent(sampleCacheRate(sample)) }}</span>
            </div>
            <p class="sample-row-summary">
              检查 {{ sample.passedChecks }}/{{ sample.totalChecks }} · 得分 {{ (sample.score * 100).toFixed(0) }} · 工具 {{ sample.toolCalls }} 次{{ sample.toolErrors ? `（错误 ${sample.toolErrors}）` : "" }}{{ sample.memoryToolCalls ? ` · 读取记忆 ${sample.memoryToolCalls} 次` : "" }}{{ sample.dispatchUsed ? ` · 分派 ${sample.subtaskCompleted}/${sample.subtaskCount} 完成` : "" }}{{ sample.compacted ? ` · 压缩节省 ${formatPercent(sample.compactSavingsRate)}` : "" }} · 下一步 {{ (sample.nextStepScore * 100).toFixed(0) }}
            </p>
            <p v-if="sample.error" class="training-error-text">{{ sample.error }}</p>
            <details class="sample-details">
              <summary>{{ sample.answerPreview ? "查看回答摘录与检查项" : "查看检查项" }}</summary>
              <p v-if="sample.answerPreview" class="sample-answer">{{ sample.answerPreview }}</p>
              <ul v-if="sample.checks?.length" class="sample-checks">
                <li v-for="(check, index) in (sample.checks || [])" :key="index" :class="check.passed ? 'training-good-text' : 'training-error-text'">{{ check.passed ? "通过" : "未通过" }} · {{ check.label }}：{{ check.detail }}</li>
              </ul>
            </details>
          </div>
        </div>
      </section>
    </template>

    <section class="training-tasks-card" aria-label="训练任务集">
      <div class="training-card-head">
        <div>
          <h2>内置任务集（{{ snapshot?.tasks.length || 11 }} 个）</h2>
          <p>覆盖短、长、超长、简单与复杂任务，并单独统计记忆、缓存、压缩、分派和下一步提示专项指标。</p>
        </div>
        <span v-if="snapshot?.bestVariant" class="training-best-summary">当前最优：{{ snapshot.bestVariant.name }}</span>
      </div>
      <div class="training-task-list">
        <article v-for="task in snapshot?.tasks || []" :key="task.id" class="training-task-card">
          <div class="training-task-tags">
            <span class="training-tag">{{ categoryLabels[task.category] }}</span>
            <span class="training-tag">{{ focusLabels[task.focus] }}</span>
            <span class="training-tag">{{ task.difficulty }}</span>
          </div>
          <h3>{{ task.title }}</h3>
          <p>{{ task.id }}</p>
        </article>
      </div>
    </section>

    <section v-if="snapshot?.runHistory?.length" class="training-tasks-card" aria-label="训练历史">
      <div class="training-card-head">
        <div>
          <h2>运行记录</h2>
          <p>保留最近 12 次训练摘要；详细样本与报告位于 `.training-data/`。</p>
        </div>
      </div>
      <div class="training-table-wrap">
        <table class="training-table">
          <thead>
            <tr><th>开始时间</th><th>状态</th><th>模型</th><th>样本</th><th>通过</th><th>最优变体</th><th>原因</th></tr>
          </thead>
          <tbody>
            <tr v-for="item in snapshot.runHistory" :key="item.runId">
              <td>{{ formatTime(item.startedAt) }}</td>
              <td>{{ statusLabels[item.status] || item.status }}</td>
              <td>{{ item.modelLabel }}</td>
              <td>{{ item.samples }}</td>
              <td>{{ (item.samples ? (item.passed / item.samples * 100) : 0).toFixed(1) }}%</td>
              <td>{{ item.bestVariantName || "—" }}</td>
              <td>{{ item.reason || "—" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>

<style scoped>
.training-page { padding-bottom: 28px; }
.training-heading { align-items: flex-start; }
.training-head-actions { flex-shrink: 0; margin-top: 4px; }
.training-dev-note { margin: 0 0 18px; padding: 10px 14px; border: 1px solid color-mix(in srgb, var(--accent-2) 32%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--accent-2) 8%, transparent); color: var(--muted); font-size: 12px; line-height: 1.7; }
.training-dev-note code, .training-meta-line code { padding: 1px 5px; border-radius: 4px; background: var(--surface-2); color: var(--ink); font-size: 11px; }
.training-config-card, .training-live-card, .training-tasks-card { margin-top: 16px; padding: 20px; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 14px; background: var(--surface); min-width: 0; }
.training-card-head, .training-live-head { display: flex; align-items: flex-start; justify-content: space-between; }
.training-card-head > div, .training-live-title { min-width: 0; }
.training-card-head h2, .training-live-title h2 { margin: 0; font-size: 16px; font-weight: 600; }
.training-card-head p, .training-live-title p { margin: 6px 0 0; color: var(--muted); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.training-status-pill { display: inline-flex; align-items: center; flex-shrink: 0; margin-left: 16px; padding: 5px 10px; border-radius: 999px; background: var(--surface-2); color: var(--muted); font-size: 12px; font-weight: 650; }
.training-status-pill .el-icon { margin-right: 5px; }
.training-status-pill.is-running { background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent); }
.training-status-pill.is-completed { background: color-mix(in srgb, var(--ok) 16%, transparent); color: var(--ok); }
.training-status-pill.is-failed { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }
.training-status-pill.is-stopped { background: var(--warn-chip); color: var(--warn-chip-ink); }
.training-auto-fix-row { margin: 2px 0 8px; }
.training-auto-fix-row .el-checkbox { height: auto; color: var(--muted); font-size: 12px; white-space: normal; }
.training-loop-block { padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--accent) 24%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--accent) 5%, transparent); }
.training-loop-desc, .training-loop-current { margin: 0 0 8px; color: var(--muted); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.training-loop-current strong { color: var(--ink); }
.training-loop-current code { padding: 1px 5px; border-radius: 4px; background: var(--surface-2); color: var(--ink); font-size: 11px; }
.training-form-row { display: flex; flex-wrap: wrap; align-items: flex-end; margin: 16px -8px 0; }
.training-field { display: flex; flex: 0 0 190px; flex-direction: column; margin: 0 8px 12px; min-width: 0; }
.training-field-grow { flex: 1 1 320px; }
.training-field > span { margin-bottom: 6px; color: var(--muted); font-size: 12px; }
.training-field .el-select, .training-field .el-input-number { width: 100%; }
.training-form-actions { align-items: center; justify-content: space-between; margin-top: 0; }
.training-duration-picks { display: flex; flex-wrap: wrap; align-items: center; margin: 0 -4px; }
.training-duration-picks .chip { margin: 4px; }
.training-primary-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; margin: 0 -4px; }
.training-primary-actions > button { margin: 4px; }
.training-primary-actions .rail-new .el-icon { margin-right: 4px; }
.training-stop-btn { color: var(--danger); }
.training-form-hint { margin: 8px 0 0; color: var(--muted); font-size: 12px; line-height: 1.7; }
.link-button { padding: 0; border: 0; background: transparent; color: var(--accent); font-size: 12px; text-decoration: underline; cursor: pointer; }
.training-live-head { align-items: flex-start; }
.training-live-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; flex-shrink: 0; margin: 0 -4px; }
.training-live-actions .chip { margin: 4px; }
.training-meta-line { margin-top: 8px !important; }
.training-progress-row { display: flex; flex-wrap: wrap; margin: 10px -10px 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
.training-progress-row > span { margin: 2px 10px; }
.training-storage-line { margin: 8px 0 0; color: var(--muted); font-size: 11px; overflow-wrap: anywhere; }
.training-warn-text { color: var(--warn); }
.training-error-text { color: var(--danger); }
.training-good-text { color: var(--ok); }
.training-error-text, .training-warn-text, .training-good-text { font-size: 12px; line-height: 1.7; }
.training-live-card .el-progress { margin-top: 16px; }
.metric-grid { display: flex; flex-wrap: wrap; margin: 14px -6px 0; }
.metric-card { display: flex; flex: 1 1 158px; flex-direction: column; margin: 6px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); border-radius: 10px; background: var(--bg); min-width: 140px; }
.metric-label { color: var(--muted); font-size: 11px; }
.metric-value { margin: 6px 0 4px; color: var(--ink); font-size: 20px; font-weight: 600; letter-spacing: -0.02em; }
.metric-hint { color: var(--muted); font-size: 11px; line-height: 1.5; overflow-wrap: anywhere; }
.training-section-block { margin-top: 22px; }
.training-section-block h3 { margin: 0 0 10px; font-size: 14px; font-weight: 600; }
.training-table-wrap { overflow-x: auto; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 10px; }
.training-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.training-table th, .training-table td { padding: 9px 10px; border-bottom: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); text-align: left; vertical-align: top; }
.training-table th { color: var(--muted); font-weight: 550; white-space: nowrap; background: var(--surface-2); }
.training-table tr:last-child td { border-bottom: 0; }
.training-table tr.is-best td { background: color-mix(in srgb, var(--accent) 7%, transparent); }
.training-best-tag { display: inline-block; margin-left: 6px; padding: 1px 6px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent); font-size: 10px; white-space: nowrap; }
.training-param-cell { min-width: 240px; color: var(--muted); line-height: 1.6; }
.training-log-list, .training-recommendations, .sample-checks { margin: 0; padding: 0 0 0 18px; }
.training-log-list li { margin-bottom: 6px; color: var(--muted); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.training-log-list strong { margin: 0 5px; color: var(--ink); }
.training-log-cycle { display: inline-block; margin-right: 4px; color: var(--accent); }
.training-log-meta { margin-left: 6px; }
.training-recommendations li { margin-bottom: 5px; font-size: 12px; line-height: 1.7; }
.training-report-block .training-table-wrap { margin-top: 12px; }
.training-report-details, .sample-details { margin-top: 10px; }
.training-report-details summary, .sample-details summary { color: var(--muted); font-size: 12px; cursor: pointer; }
.training-report-markdown { margin-top: 10px; padding: 14px; border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent); border-radius: 10px; background: var(--bg); font-size: 12px; line-height: 1.8; overflow-wrap: anywhere; }
.training-report-markdown :deep(table) { width: 100%; border-collapse: collapse; margin: 10px 0; }
.training-report-markdown :deep(th), .training-report-markdown :deep(td) { padding: 6px 8px; border: 1px solid color-mix(in srgb, var(--ink) 10%, transparent); text-align: left; }
.training-report-markdown :deep(h1), .training-report-markdown :deep(h2), .training-report-markdown :deep(h3) { margin: 14px 0 8px; font-size: 14px; }
.training-report-markdown :deep(ul), .training-report-markdown :deep(ol) { padding-left: 20px; }
.training-empty { margin: 0; color: var(--muted); font-size: 12px; }
.sample-row { margin-top: 10px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); border-radius: 10px; background: var(--bg); }
.sample-row-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; }
.sample-row-title { display: flex; flex-wrap: wrap; align-items: center; min-width: 0; }
.sample-row-title strong { margin: 2px 6px 2px 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
.sample-row-meta { color: var(--muted); font-size: 11px; line-height: 1.7; }
.sample-status { display: inline-block; margin-right: 6px; padding: 1px 6px; border-radius: 4px; font-size: 11px; }
.sample-status.is-passed { background: color-mix(in srgb, var(--ok) 16%, transparent); color: var(--ok); }
.sample-status.is-failed { background: color-mix(in srgb, var(--danger) 14%, transparent); color: var(--danger); }
.sample-status.is-error { background: var(--warn-chip); color: var(--warn-chip-ink); }
.training-tag { display: inline-block; margin: 2px 4px 2px 0; padding: 1px 6px; border-radius: 4px; background: var(--surface-2); color: var(--muted); font-size: 10px; white-space: nowrap; }
.sample-row-summary { margin: 8px 0 0; color: var(--muted); font-size: 11px; line-height: 1.7; overflow-wrap: anywhere; }
.sample-answer { margin: 8px 0; padding: 10px; border-radius: 8px; background: var(--surface-2); color: var(--ink); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
.sample-checks li { margin-bottom: 4px; font-size: 12px; }
.training-tasks-card .training-best-summary { flex-shrink: 0; margin-left: 16px; padding: 4px 9px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 12%, transparent); color: var(--accent); font-size: 11px; }
.training-task-list { display: flex; flex-wrap: wrap; margin: 12px -6px 0; }
.training-task-card { flex: 1 1 250px; margin: 6px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--ink) 7%, transparent); border-radius: 10px; background: var(--bg); min-width: 220px; }
.training-task-card h3 { margin: 4px 0 4px; font-size: 13px; font-weight: 600; line-height: 1.5; }
.training-task-card p { margin: 0; color: var(--muted); font-size: 11px; }
.error-panel { margin: 16px 0; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--danger) 35%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--danger) 6%, transparent); }
.error-panel p { margin: 0 0 8px; color: var(--danger); font-size: 13px; overflow-wrap: anywhere; }
.error-panel p:last-child { margin-bottom: 0; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
@media (max-width: 760px) {
  .training-live-head, .training-card-head, .training-heading { display: block; }
  .training-status-pill { margin: 12px 0 0; }
  .training-live-actions { justify-content: flex-start; margin-top: 10px; }
  .training-form-actions { align-items: flex-start; }
  .training-primary-actions { justify-content: flex-start; margin-top: 8px; }
  .training-field { flex: 1 1 160px; }
}
</style>
