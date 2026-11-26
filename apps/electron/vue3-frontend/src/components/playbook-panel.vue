<script setup lang="ts">
import { computed } from "vue";
import { VideoPlay } from "@element-plus/icons-vue";
import type { playbookStep } from "../composables/use-playbook";
import type { playbookChannel, windowsArchType } from "../utils/playbook-channel";
import baseButton from "./reference/BaseButton/index.vue";

const props = withDefaults(defineProps<{
  steps: playbookStep[];
  running: boolean;
  projectReady: boolean;
  standaloneMode: boolean;
  projectName: string;
  progressStage: string;
  progressPercent: number;
  channel?: playbookChannel;
  windowsArch?: windowsArchType;
  targetPlatform?: platformType;
}>(), {
  channel: "current",
  windowsArch: "x64",
  targetPlatform: "win",
});

const emit = defineEmits<{
  pack: [];
  retry: [index: number];
  "update:windowsArch": [value: windowsArchType];
}>();

// 项目切换和加载配置期间暂停启动当前流水线。
const runDisabled = computed(() => !props.projectName || !props.projectReady || (props.channel === "win7" && props.targetPlatform !== "win"));

function changeWindowsArch(value: string | number | boolean | undefined) {
  if (value === "x64" || value === "ia32") emit("update:windowsArch", value);
}
</script>

<template>
  <section class="content-section playbook-panel">
    <!-- 流水线标题、通道说明与执行入口。 -->
    <header class="content-header">
      <div>
        <p class="kicker">{{ channel === "win7" ? "WIN7 PLAYBOOK" : "PLAYBOOK" }}</p>
        <h1>{{ channel === "win7" ? "Win7 一键流水线" : "一键打包流水线" }}</h1>
        <p v-if="channel === 'win7'">固定走 Electron 22。体检、诊断、打包、签名和校验都写到 win7 / win7-ia32，不会覆盖 Windows 10+ 安装包。32 位也在本页选择。取消后会从头开始。</p>
        <p v-else>把体检、诊断、打包、签名和校验收成一条轨道。本页只打 64 位 Windows 10+ 包；要打 32 位请到左侧「Win7 一键流水线」。失败会停在当前步骤，可从该步继续。取消后会从头开始。</p>
        <p>构建前须提交全部 Git 改动。构建结束后，工作区的未提交改动会自动移入 Git stash。</p>
      </div>
      <div class="content-header-actions">
        <base-button type="primary" :icon="VideoPlay" :loading="running" :disabled="runDisabled" @click="emit('pack')">{{ standaloneMode ? "运行内置 NestJS 流水线" : "运行流水线" }}</base-button>
      </div>
    </header>
    <div v-if="channel !== 'win7'" class="playbook-channel">
      <el-alert type="info" :closable="false" show-icon title="本页不提供 32 位。当前 Electron 没有 32 位 Windows 运行时，打 32 位请用左侧「Win7 一键流水线」。" />
    </div>
    <div v-if="channel === 'win7'" class="playbook-channel">
      <el-alert type="info" :closable="false" show-icon title="本页不读取「构建与打包」里的 Windows 兼容选项，始终打 Windows 7 包。" />
      <el-alert v-if="targetPlatform !== 'win'" type="warning" :closable="false" show-icon title="Win7 流水线只支持 Windows。请把左侧目标平台切到 Win。" />
      <div class="playbook-arch">
        <span>架构</span>
        <el-radio-group :model-value="windowsArch" :disabled="running" @update:model-value="changeWindowsArch">
          <el-radio-button value="x64">64 位</el-radio-button>
          <el-radio-button value="ia32">32 位</el-radio-button>
        </el-radio-group>
        <p>老电脑如果是 32 位系统选 32 位。产物目录会与 64 位分开。</p>
      </div>
    </div>
    <div v-if="!projectName" class="page-empty">
      <el-empty description="请先选择项目后再运行流水线" />
    </div>
    <ol class="playbook-steps">
      <li v-for="(step, index) in steps" :key="step.id" :class="['playbook-step', `status-${step.status}`]">
        <span class="playbook-index">{{ index + 1 }}</span>
        <div>
          <strong>{{ step.title }}</strong>
          <p>{{ step.description }}</p>
          <p v-if="step.detail" class="playbook-detail">{{ step.detail }}</p>
          <div v-if="step.id === 'build' && step.status === 'running'" class="playbook-progress">
            <el-progress :percentage="progressPercent" :stroke-width="8" />
            <p>{{ progressStage }} · {{ progressPercent }}%</p>
          </div>
        </div>
        <el-button v-if="step.status === 'failed'" text :disabled="runDisabled" @click="emit('retry', index)">从这里继续</el-button>
        <el-tag v-else size="small" effect="plain">{{ step.status === "running" ? "进行中" : step.status === "success" ? "完成" : step.status === "skipped" ? "跳过" : "等待" }}</el-tag>
      </li>
    </ol>
  </section>
</template>
