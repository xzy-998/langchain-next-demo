<script setup lang="ts">
import { computed } from "vue";
import { CaretRight, Refresh } from "@element-plus/icons-vue";
import { formatElectronNodeHint } from "../utils/node-requirement";
import electronNetworkStatus from "./electron-network-status.vue";
import baseButton from "./reference/BaseButton/index.vue";

const props = defineProps<{
  project: projectProfile | null;
  commands: electronCommandDefinition[];
  activeSection: string;
  runningCommandId: string;
  commandStatus: string;
  processCommandId?: string;
  processStatus?: string;
  networkReport: electronNetworkReport | null;
  networkChecking: boolean;
  electronVersion: string;
  targetPlatform?: platformType;
  hostSummary?: string;
  loading?: boolean;
}>();

const emit = defineEmits<{
  run: [command: electronCommandDefinition];
  "check-network": [];
  scan: [];
}>();

const groupDetails: Record<string, { title: string; description: string }> = {
  development: { title: "开发与运行", description: "启动应用、开发服务和工作台预览" },
  prepare: { title: "准备与诊断", description: "安装依赖、生成图标和准备构建" },
  package: { title: "桌面打包", description: "生成当前系统或目标平台安装包" }
};

const scopeDetails: Record<string, { title: string; description: string }> = {
  project: { title: "当前项目", description: "在所选业务项目目录执行" },
  workbench: { title: "可视化工作台", description: "在 apps/electron 目录执行，作用于工作台自身" }
};

function runtimePlatform() {
  return props.hostSummary || props.targetPlatform || window.navigator.platform;
}

const visibleGroups = computed(() => {
  const groupIds = props.activeSection === "development" ? ["development", "prepare"] : ["development", "prepare", "package"];
  return groupIds.map((id) => ({ id, ...groupDetails[id], commands: props.commands.filter((command) => command.group === id) }));
});

const visibleScopes = computed(() => ["project", "workbench"].map((scope) => ({
  id: scope,
  ...scopeDetails[scope],
  groups: visibleGroups.value.map((group) => ({
    ...group,
    commands: group.commands.filter((command) => (command.scope || "workbench") === scope),
  })).filter((group) => group.commands.length),
})).filter((scope) => scope.groups.length));

const pageTitle = computed(() => props.activeSection === "development" ? "开发与调试" : "命令中心");
const pageDescription = computed(() => props.activeSection === "development" ? "按执行目录分组：当前项目命令和工作台自身命令不会混在一起" : "当前项目命令在所选目录执行，工作台命令在 apps/electron 执行");

function getProjectFolderName() {
  const root = String(props.project?.root || "").replace(/\\/g, "/");
  const folder = root.split("/").filter(Boolean).pop();
  return folder || props.project?.displayName || props.project?.name || "当前项目";
}

// 按命令作用范围展示执行方式，手动地址启动项明确提示需要用户填写 URL。
function formatCommandScript(command: electronCommandDefinition) {
  const cwd = command.cwdLabel || (command.scope === "project" ? getProjectFolderName() : "apps/electron");
  if (command.rendererUrlRequired) return `${cwd} · npm run electron -- <前端地址>`;
  if (command.projectBuild) return `${cwd} · ${props.project?.commands?.build || "构建业务页面"}`;
  if (command.workbenchAction === "nsis-installer") return `${cwd} · 工作台 NSIS 打包`;
  if (command.projectArgument) return `${cwd} · npm run ${command.script} -- --project ${getProjectFolderName()}`;
  return `${cwd} · npm run ${command.script}`;
}

function getCommandNodeHint(command: electronCommandDefinition) {
  return command.nodeHint || formatElectronNodeHint(command.nodeRequirement);
}

function isCommandDisabled(command: electronCommandDefinition) {
  if (command.disabledReason) return true;
  if (command.persistent) return props.processStatus === "running" && props.processCommandId !== command.id;
  return props.commandStatus === "running" && props.runningCommandId !== command.id;
}
</script>

<template>
  <section class="electron-command-content" v-loading="Boolean(loading)" element-loading-text="正在读取命令…">
    <header class="command-page-header">
      <div><h1>{{ pageTitle }}</h1><p>{{ pageDescription }}</p></div>
      <base-button :icon="Refresh" @click="emit('scan')">重新检测项目</base-button>
    </header>

    <div class="runtime-summary">
      <div><span>Electron Runtime</span><strong>{{ electronVersion || "未连接" }}</strong></div>
      <div><span>Renderer</span><strong>{{ project?.frameworks?.join(" · ") || "未识别" }}</strong></div>
      <div><span>Packager</span><strong>{{ project?.packager || "待临时注入" }}</strong></div>
      <div><span>System</span><strong>{{ runtimePlatform() }}</strong></div>
    </div>

    <electron-network-status :report="networkReport" :checking="networkChecking" @refresh="emit('check-network')" />

    <section v-for="scope in visibleScopes" :key="scope.id" class="command-scope">
      <header class="command-scope-heading">
        <div><h2>{{ scope.title }}</h2><p>{{ scope.description }}</p></div>
        <span>{{ scope.groups.reduce((count, group) => count + group.commands.length, 0) }} 条命令</span>
      </header>
      <div class="command-groups">
        <section v-for="group in scope.groups" :key="`${scope.id}-${group.id}`" class="command-group-section">
          <div class="command-group-heading"><div><h2>{{ group.title }}</h2><p>{{ group.description }}</p></div><span>{{ group.commands.length }} 条命令</span></div>
          <div class="command-list">
            <article v-for="command in group.commands" :key="command.id" class="electron-command-row">
              <el-tooltip :content="command.disabledReason || `运行 ${command.script || command.label}`">
                <base-button circle :icon="CaretRight" :aria-label="`运行 ${command.label}`" :loading="(runningCommandId === command.id && commandStatus === 'running') || (processCommandId === command.id && processStatus === 'running')" :disabled="isCommandDisabled(command)" @click="emit('run', command)" />
              </el-tooltip>
              <div class="command-description">
                <strong>{{ command.label }}</strong>
                <code>{{ formatCommandScript(command) }}</code>
                <p :class="['command-node-hint', { unsatisfied: command.nodeRequirementUnsatisfied }]">{{ getCommandNodeHint(command) }}</p>
              </div>
              <el-tag v-if="command.networkTarget" type="warning" size="small" effect="plain">需要网络</el-tag>
              <el-tag v-else-if="command.persistent" size="small" effect="plain">启动后继续运行</el-tag>
              <el-tag v-else-if="command.confirmRequired" size="small" effect="plain">需要确认</el-tag>
              <span v-if="command.disabledReason" class="command-disabled-reason">{{ command.disabledReason }}</span>
            </article>
          </div>
        </section>
      </div>
    </section>
  </section>
</template>
