<script setup lang="ts">
import { formatErrorMessage } from "../utils/log-search";
import { showWorkbenchError } from "../utils/error-feedback";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { Box, CircleCheck, Clock, Cpu, DataAnalysis, Refresh, TrendCharts, WarningFilled } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { toPlainIpcData } from "../utils/ipc-data";

const props = defineProps<{
  project: projectProfile | null;
  projects: projectProfile[];
  profile: buildProfile;
  projectReady: boolean;
  artifacts: Array<{ path: string; metadataPath?: string; name: string; size: number; platform: string; version: string; buildId?: string }>;
  history: buildRecord[];
  deletingHistoryId?: string;
  clearingHistory?: boolean;
}>();
const emit = defineEmits<{ "delete-history": [record: buildRecord]; "clear-history": [] }>();

const activeView = ref("size");
const loading = ref(false);
const sizeReport = ref<sizeAnalysisReport | null>(null);
const sizeSnapshots = ref<sizeAnalysisReport[]>([]);
const budgetForm = ref({ totalMb: 0, warningMb: 0 });
const resources = ref<runtimeResource[]>([]);
const buildSnapshots = ref<buildSnapshotRecord[]>([]);
const selectedProjectIds = ref<string[]>([]);
const queueState = ref<buildQueueState>({ items: [], summary: { total: 0, queued: 0, running: 0, success: 0, failed: 0, cancelled: 0 } });
const releaseComparison = ref<releaseComparison | null>(null);
const rollbacks = ref<releaseRollback[]>([]);
const performance = ref<performanceSnapshot | null>(null);
let removeQueueListener: (() => void) | null = null;

/** 返回质量中心可用的 Electron 桥接接口。 */
const api = computed(() => window.workbenchApi);

// 内置模式只把当前仓库加入队列，普通模式继续按多选项目批量构建。
const queueProjects = computed(() => props.profile.standalonePackage && props.project
  ? [props.project]
  : props.projects.filter(project => selectedProjectIds.value.includes(project.id)));

/** 返回当前体积预算状态对应的中文说明。 */
const budgetLabel = computed(() => {
  if (sizeReport.value?.budget.status === "over") return "已超出预算";
  if (sizeReport.value?.budget.status === "warning") return "接近预算";
  return sizeReport.value?.budget.totalBytes ? "预算正常" : "未设置预算";
});

/** 返回扫描结果中按体积降序排列的分类。 */
const sizeCategories = computed(() => Object.entries(sizeReport.value?.categories || {})
  .map(([name, value]) => ({ name, ...value }))
  .sort((left, right) => right.totalBytes - left.totalBytes));

/** 解包工作台 IPC 统一结果。 */
function unwrapResult<T>(result: ipcResult<T>): T {
  if (!result.success) throw new Error(result.error?.message || "工作台操作失败");
  return result.data as T;
}

/** 将字节数格式化为便于阅读的容量。 */
function formatBytes(value: number) {
  const bytes = Number(value) || 0;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/** 将毫秒格式化为启动和构建耗时。 */
function formatDuration(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(2)} 秒` : `${Math.round(value || 0)} 毫秒`;
}

/** 返回分类在当前扫描总量中的百分比。 */
function categoryPercent(value: number) {
  if (!sizeReport.value?.totalBytes) return 0;
  return Math.max(2, Math.round((value / sizeReport.value.totalBytes) * 100));
}

/** 扫描当前项目产物目录并保存体积历史快照。 */
async function scanSize() {
  if (!api.value || !props.project) return ElMessage.warning("请先选择项目");
  loading.value = true;
  try {
    sizeReport.value = unwrapResult(await api.value.scanSizeAnalysis(toPlainIpcData({ project: props.project, largestLimit: 20 })));
    await loadSizeSnapshots();
    ElMessage.success("体积分析完成");
  } catch (error) {
    showWorkbenchError(error, "体积分析失败");
  } finally {
    loading.value = false;
  }
}

/** 读取当前项目的体积预算和历史快照。 */
async function loadSizeSnapshots() {
  if (!api.value || !props.project) return;
  const [budgetResult, snapshotsResult] = await Promise.all([
    api.value.getSizeBudget(toPlainIpcData({ project: props.project })),
    api.value.listSizeSnapshots(toPlainIpcData({ project: props.project })),
  ]);
  const budget = unwrapResult(budgetResult);
  budgetForm.value = { totalMb: Math.round(budget.totalBytes / 1024 / 1024), warningMb: Math.round(budget.warningBytes / 1024 / 1024) };
  sizeSnapshots.value = unwrapResult(snapshotsResult);
  if (!sizeReport.value && sizeSnapshots.value.length) sizeReport.value = sizeSnapshots.value[0];
}

/** 保存安装包总量和预警体积预算。 */
async function saveBudget() {
  if (!api.value || !props.project) return ElMessage.warning("请先选择项目");
  unwrapResult(await api.value.saveSizeBudget(toPlainIpcData({
    project: props.project,
    budget: { totalBytes: budgetForm.value.totalMb * 1024 * 1024, warningBytes: budgetForm.value.warningMb * 1024 * 1024 },
  })));
  ElMessage.success("体积预算已保存");
  await scanSize();
}

/** 读取 NSIS、7-Zip 和 node-pty 运行资源状态。 */
async function loadResources() {
  if (!api.value) return;
  loading.value = true;
  try {
    resources.value = unwrapResult(await api.value.inspectRuntimeResources());
  } finally {
    loading.value = false;
  }
}

/** 按当前摘要重新校验运行资源完整性。 */
async function verifyResources() {
  if (!api.value) return;
  const expectedSha256 = Object.fromEntries(resources.value.filter((item) => item.sha256).map((item) => [item.id, item.sha256]));
  const result = unwrapResult(await api.value.verifyRuntimeResources({ expectedSha256 }));
  resources.value = result.resources;
  if (result.valid) ElMessage.success("运行资源完整性校验通过");
  else ElMessage.warning("存在缺失或损坏的运行资源");
}

/** 创建当前项目的可复现构建快照。 */
async function createSnapshot() {
  if (!api.value || !props.project) return ElMessage.warning("请先选择项目");
  unwrapResult(await api.value.createBuildSnapshot(toPlainIpcData({
    project: props.project,
    config: props.profile,
    artifacts: props.artifacts.map((item) => item.path),
  })));
  ElMessage.success("构建快照已保存");
  await loadBuildSnapshots();
}

/** 读取当前项目最近的构建快照。 */
async function loadBuildSnapshots() {
  if (!api.value || !props.project) return;
  buildSnapshots.value = unwrapResult(await api.value.listBuildSnapshots(toPlainIpcData({ project: props.project })));
}

/** 按当前打包模式和目标平台将项目加入串行构建队列。 */
async function enqueueBuilds() {
  if (!api.value || queueProjects.value.length === 0) return ElMessage.warning("请选择要加入队列的项目");
  if (props.profile.standalonePackage && !props.projectReady) return ElMessage.warning("请等待项目配置加载完成");
  for (const project of queueProjects.value) {
    const platformKey = props.profile.targetPlatform === "win" ? "packageWin" : props.profile.targetPlatform === "mac" ? "packageMac" : "packageLinux";
    const profile = {
      ...props.profile,
      projectId: project.id,
      projectRoot: project.root,
      projectFingerprint: project.fingerprint,
      packageManager: project.packageManager,
      buildCommand: project.commands.build || "",
      packageCommand: project.commands[platformKey] || project.commands.package || "",
      packager: project.packager,
    };
    unwrapResult(await api.value.enqueueProjectBuild(toPlainIpcData({ project, profile })));
  }
  ElMessage.success(`已加入 ${selectedProjectIds.value.length} 个构建任务`);
  await loadQueue();
}

/** 刷新多项目构建队列。 */
async function loadQueue() {
  if (!api.value) return;
  queueState.value = unwrapResult(await api.value.listProjectBuildQueue());
}

/** 取消指定构建队列任务。 */
async function cancelQueueItem(id: string) {
  if (!api.value) return;
  unwrapResult(await api.value.cancelProjectBuild({ id }));
  await loadQueue();
}

/** 重试失败或取消的构建队列任务。 */
async function retryQueueItem(id: string) {
  if (!api.value) return;
  unwrapResult(await api.value.retryProjectBuild({ id }));
  await loadQueue();
}

/** 对比最近两次成功构建的版本、体积和耗时。 */
async function compareReleases() {
  if (!api.value || !props.project) return ElMessage.warning("请先选择项目");
  try {
    releaseComparison.value = unwrapResult(await api.value.compareReleaseVersions(toPlainIpcData({ project: props.project })));
  } catch (error) {
    showWorkbenchError(error, "版本对比失败");
  }
}

/** 在隔离目录执行当前最新产物的安装和升级演练。 */
async function rehearseRelease() {
  if (!api.value || !props.project) return ElMessage.warning("请先选择项目");
  const artifact = props.artifacts.find((item) => item.metadataPath);
  if (!artifact?.metadataPath) return ElMessage.warning("当前没有同时包含安装包和更新元数据的产物");
  loading.value = true;
  try {
    const result = unwrapResult(await api.value.runReleaseRehearsal(toPlainIpcData({
      project: props.project, platform: artifact.platform, artifactPath: artifact.path, metadataPath: artifact.metadataPath, version: artifact.version,
    })));
    ElMessage[result.ok ? "success" : "warning"](result.ok ? "隔离安装升级演练通过" : "演练存在未通过项");
  } catch (error) {
    showWorkbenchError(error, "发布演练失败");
  } finally {
    loading.value = false;
  }
}

/** 校验历史构建并准备独立的回退产物副本。 */
async function stageRollback(buildId: string) {
  if (!api.value || !props.project) return;
  try {
    unwrapResult(await api.value.stageReleaseRollback(toPlainIpcData({ project: props.project, buildId })));
    ElMessage.success("历史产物已校验并准备为回退副本");
    await loadRollbacks();
  } catch (error) {
    showWorkbenchError(error, "准备回退副本失败");
  }
}

/** 读取已准备好的历史回退产物。 */
async function loadRollbacks() {
  if (!api.value || !props.project) return;
  rollbacks.value = unwrapResult(await api.value.listReleaseRollbacks(toPlainIpcData({ project: props.project })));
}

/** 刷新主进程、渲染进程和慢 IPC 性能数据。 */
async function loadPerformance() {
  if (!api.value) return;
  performance.value = unwrapResult(await api.value.getPerformanceSnapshot());
}

/** 清空本次运行的慢 IPC 记录。 */
async function clearSlowIpc() {
  if (!api.value) return;
  unwrapResult(await api.value.clearSlowIpc());
  await loadPerformance();
}

/** 根据当前质量中心页签加载对应数据。 */
async function loadActiveView() {
  if (activeView.value === "size") await loadSizeSnapshots();
  if (activeView.value === "resources") await loadResources();
  if (activeView.value === "build") await Promise.all([loadBuildSnapshots(), loadQueue()]);
  if (activeView.value === "release") await Promise.all([loadRollbacks(), compareReleases()]);
  if (activeView.value === "performance") await loadPerformance();
}

watch(activeView, loadActiveView);
watch(() => props.project?.id, async (projectId) => {
  selectedProjectIds.value = projectId ? [projectId] : [];
  sizeReport.value = null;
  await loadActiveView();
});

onMounted(async () => {
  selectedProjectIds.value = props.project?.id ? [props.project.id] : [];
  removeQueueListener = api.value?.onBuildQueueEvent(() => { void loadQueue(); }) || null;
  await loadActiveView();
});

onUnmounted(() => removeQueueListener?.());
</script>

<template>
  <section class="content-section quality-center" v-loading="loading" element-loading-text="正在执行质量检查…">
    <header class="content-header">
      <div>
        <p class="kicker">QUALITY CENTER</p>
        <h1>应用质量中心</h1>
        <p>统一查看应用体积、运行资源、构建复现、发布演练和运行性能</p>
      </div>
      <el-button :icon="Refresh" @click="loadActiveView">刷新当前页</el-button>
    </header>

    <el-segmented v-model="activeView" class="quality-tabs" :options="[
      { label: '体积分析', value: 'size' },
      { label: '运行资源', value: 'resources' },
      { label: '构建与队列', value: 'build' },
      { label: '发布保障', value: 'release' },
      { label: '运行性能', value: 'performance' },
    ]" />

    <template v-if="activeView === 'size'">
      <div class="quality-toolbar">
        <el-button type="primary" :icon="DataAnalysis" @click="scanSize">扫描产物体积</el-button>
        <el-input-number v-model="budgetForm.warningMb" :min="0" controls-position="right" /><span>预警 MB</span>
        <el-input-number v-model="budgetForm.totalMb" :min="0" controls-position="right" /><span>上限 MB</span>
        <el-button @click="saveBudget">保存预算</el-button>
      </div>
      <div v-if="sizeReport" class="quality-metrics">
        <article><span>扫描总量</span><strong>{{ sizeReport.totalText }}</strong><small>{{ sizeReport.fileCount }} 个文件</small></article>
        <article><span>预算状态</span><strong>{{ budgetLabel }}</strong><small>{{ sizeReport.budget.remainingText }} 可用</small></article>
        <article><span>重复文件</span><strong>{{ sizeReport.duplicates.length }} 组</strong><small>仅提示，不自动删除</small></article>
        <article><span>历史快照</span><strong>{{ sizeSnapshots.length }} 次</strong><small>最多保留 20 次</small></article>
      </div>
      <div v-if="sizeReport" class="quality-columns">
        <section class="quality-block">
          <h3>分类占比</h3>
          <div v-for="item in sizeCategories" :key="item.name" class="size-category">
            <div><span>{{ item.name }}</span><strong>{{ item.totalText }}</strong></div>
            <i><b :style="{ width: `${categoryPercent(item.totalBytes)}%` }" /></i>
          </div>
        </section>
        <section class="quality-block">
          <h3>智能瘦身建议</h3>
          <article v-for="item in sizeReport.recommendations" :key="item.code" class="quality-list-item">
            <el-icon><WarningFilled /></el-icon>
            <div><strong>{{ item.title }}</strong><p>{{ item.message }}</p></div>
          </article>
        </section>
      </div>
      <section v-if="sizeReport" class="quality-block">
        <h3>最大文件</h3>
        <el-table :data="sizeReport.largestFiles.slice(0, 12)" size="small">
          <el-table-column prop="relativePath" label="文件" min-width="300" show-overflow-tooltip />
          <el-table-column prop="category" label="分类" width="110" />
          <el-table-column prop="sizeText" label="体积" width="120" />
        </el-table>
      </section>
    </template>

    <template v-else-if="activeView === 'resources'">
      <div class="quality-toolbar"><el-button type="primary" @click="loadResources">检查运行资源</el-button><el-button @click="verifyResources">校验完整性</el-button></div>
      <div class="quality-card-list">
        <article v-for="item in resources" :key="item.id" class="quality-resource-card">
          <el-icon :class="item.status === 'ready' ? 'status-passed' : 'status-warning'">
            <CircleCheck v-if="item.status === 'ready'" />
            <WarningFilled v-else />
          </el-icon>
          <div><strong>{{ item.name }}</strong><p>{{ item.path }}</p><code v-if="item.error" class="workbench-error-text">{{ formatErrorMessage(item.error) }}</code><code v-else>{{ item.sha256 }}</code></div>
          <span>{{ formatBytes(item.sizeBytes) }}</span>
        </article>
      </div>
    </template>

    <template v-else-if="activeView === 'build'">
      <div class="quality-columns">
        <section class="quality-block">
          <h3>可复现构建快照</h3>
          <el-button type="primary" :icon="Clock" @click="createSnapshot">保存当前快照</el-button>
          <article v-for="item in buildSnapshots.slice(0, 8)" :key="item.id" class="quality-list-item">
            <el-icon><Clock /></el-icon>
            <div><strong>{{ new Date(item.createdAt).toLocaleString('zh-CN', { hour12: false }) }}</strong><p>{{ item.git.branch || '无分支' }} · {{ item.git.commit.slice(0, 8) || '无提交' }} · {{ item.git.dirty ? '有未提交修改' : '工作区干净' }}</p></div>
          </article>
        </section>
        <section class="quality-block">
          <h3>多项目构建队列</h3>
          <!-- 内置模式只构建当前仓库，普通模式支持多选项目。 -->
          <span v-if="profile.standalonePackage">{{ project?.displayName || project?.name }} · 内置 NestJS</span>
          <el-select v-else v-model="selectedProjectIds" multiple collapse-tags placeholder="选择项目">
            <el-option v-for="item in projects" :key="item.id" :label="item.displayName || item.name" :value="item.id" />
          </el-select>
          <el-button type="primary" :icon="Box" :disabled="profile.standalonePackage && !projectReady" @click="enqueueBuilds">加入串行队列</el-button>
          <p class="queue-summary">排队 {{ queueState.summary.queued }} · 运行 {{ queueState.summary.running }} · 成功 {{ queueState.summary.success }} · 失败 {{ queueState.summary.failed }}</p>
        </section>
      </div>
      <section class="quality-block">
        <h3>队列任务</h3>
        <el-table :data="queueState.items" size="small">
          <el-table-column prop="task.project.displayName" label="项目" min-width="180" />
          <el-table-column prop="task.profile.targetPlatform" label="平台" width="90" />
          <el-table-column prop="status" label="状态" width="100" />
          <el-table-column label="失败说明" min-width="260"><template #default="scope"><p v-if="scope.row.status === 'failed'" class="workbench-error-text">{{ formatErrorMessage(scope.row.error || '队列构建失败，未返回错误详情') }}</p></template></el-table-column>
          <el-table-column label="操作" width="150"><template #default="scope"><el-button v-if="['queued', 'running'].includes(scope.row.status)" text @click="cancelQueueItem(scope.row.id)">取消</el-button><el-button v-if="['failed', 'cancelled'].includes(scope.row.status)" text @click="retryQueueItem(scope.row.id)">重试</el-button></template></el-table-column>
        </el-table>
      </section>
    </template>

    <template v-else-if="activeView === 'release'">
      <div class="quality-toolbar"><el-button type="primary" @click="rehearseRelease">隔离安装升级演练</el-button><el-button @click="compareReleases">对比最近版本</el-button></div>
      <div v-if="releaseComparison" class="quality-metrics">
        <article><span>当前版本</span><strong>{{ releaseComparison.current.version || '-' }}</strong><small>{{ releaseComparison.current.buildId.slice(0, 8) }}</small></article>
        <article><span>上次版本</span><strong>{{ releaseComparison.previous.version || '-' }}</strong><small>{{ releaseComparison.previous.buildId.slice(0, 8) }}</small></article>
        <article><span>体积变化</span><strong>{{ formatBytes(releaseComparison.sizeDelta) }}</strong><small>{{ releaseComparison.sizeDeltaPercent }}%</small></article>
        <article><span>耗时变化</span><strong>{{ formatDuration(releaseComparison.durationDeltaMs) }}</strong><small>构建时间差</small></article>
      </div>
      <div class="quality-columns">
        <section class="quality-block">
          <div class="quality-block-heading">
            <h3>成功构建历史</h3>
            <el-button text type="danger" :disabled="!history.length" :loading="clearingHistory" @click="emit('clear-history')">一键删除</el-button>
          </div>
          <article v-for="item in history.filter((record) => record.status === 'success').slice(0, 8)" :key="item.id" class="quality-list-item">
            <el-icon><TrendCharts /></el-icon>
            <div><strong>{{ item.request?.profile?.version || item.id.slice(0, 8) }}</strong><p>{{ item.platform }} · {{ formatDuration(item.durationMs) }}</p></div>
            <el-button text @click="stageRollback(item.id)">准备回退</el-button>
            <el-button text type="danger" :loading="deletingHistoryId === item.id" @click="emit('delete-history', item)">删除</el-button>
          </article>
        </section>
        <section class="quality-block">
          <h3>已验证回退副本</h3>
          <article v-for="item in rollbacks" :key="item.buildId" class="quality-list-item">
            <el-icon><CircleCheck /></el-icon>
            <div><strong>{{ item.version }}</strong><p>{{ item.platform }} · {{ item.artifactPath }}</p></div>
          </article>
          <el-empty v-if="rollbacks.length === 0" description="暂无回退副本" />
        </section>
      </div>
    </template>

    <template v-else>
      <div class="quality-toolbar"><el-button type="primary" :icon="Cpu" @click="loadPerformance">刷新性能</el-button><el-button @click="clearSlowIpc">清空慢 IPC</el-button></div>
      <div v-if="performance" class="quality-metrics">
        <article><span>本次运行</span><strong>{{ formatDuration(performance.startup.elapsedMs) }}</strong><small>{{ performance.startup.phases.length }} 个启动阶段</small></article>
        <article><span>主进程内存</span><strong>{{ formatBytes(performance.memory.main.rss) }}</strong><small>堆使用 {{ formatBytes(performance.memory.main.heapUsed) }}</small></article>
        <article><span>Electron 子进程</span><strong>{{ performance.memory.processes.length }}</strong><small>当前进程数</small></article>
        <article><span>慢 IPC</span><strong>{{ performance.slowIpc.length }}</strong><small>阈值 {{ performance.slowIpcThresholdMs }} 毫秒</small></article>
      </div>
      <div class="quality-columns">
        <section class="quality-block">
          <h3>启动阶段</h3>
          <article v-for="item in performance?.startup.phases || []" :key="`${item.name}-${item.markedAt}`" class="quality-list-item">
            <el-icon><Clock /></el-icon>
            <div><strong>{{ item.name }}</strong><p>{{ formatDuration(item.durationMs) }} · 累计 {{ formatDuration(item.elapsedMs) }}</p></div>
          </article>
        </section>
        <section class="quality-block">
          <h3>慢 IPC</h3>
          <article v-for="item in performance?.slowIpc || []" :key="`${item.channel}-${item.recordedAt}`" class="quality-list-item">
            <el-icon><WarningFilled /></el-icon>
            <div><strong>{{ item.channel }}</strong><p>{{ formatDuration(item.durationMs) }}</p><p v-if="item.failed" class="workbench-error-text">{{ formatErrorMessage(item.error || '接口调用失败') }}</p></div>
          </article>
          <el-empty v-if="!performance?.slowIpc.length" description="本次运行没有慢 IPC" />
        </section>
      </div>
    </template>
  </section>
</template>
