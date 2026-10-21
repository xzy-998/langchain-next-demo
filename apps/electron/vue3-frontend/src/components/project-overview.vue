<script setup lang="ts">
import { computed } from "vue";
import { Check, DataAnalysis, FolderOpened, Warning } from "@element-plus/icons-vue";

const props = defineProps<{ project: projectProfile | null }>();

// 返回项目识别置信度的中文标签。
const confidenceLabel = computed(() => ({ high: "高可信", medium: "中可信", low: "需确认" }[props.project?.confidence || "low"]));

// 返回当前项目可识别的目标平台数量。
const targetCount = computed(() => props.project ? Object.values(props.project.targets).filter((targets) => targets.length > 0).length : 0);
</script>

<template>
  <section v-if="project" class="content-section">
    <div class="section-title-row">
      <div>
        <span class="section-kicker">PROJECT PROFILE</span>
        <h2>项目概览</h2>
        <p>识别结果完全来自项目现有配置，保存方案前可在构建配置中修正。</p>
      </div>
      <el-tag :type="project.confidence === 'high' ? 'success' : 'warning'" effect="plain">{{ confidenceLabel }}</el-tag>
    </div>

    <div class="metric-grid">
      <div class="metric-item"><el-icon><FolderOpened /></el-icon><span>项目类型</span><strong>{{ project.projectKind === "desktop" ? "桌面应用" : "Web 项目" }}</strong></div>
      <div class="metric-item"><el-icon><DataAnalysis /></el-icon><span>包管理器</span><strong>{{ project.packageManager }}</strong></div>
      <div class="metric-item"><el-icon><Check /></el-icon><span>桌面打包器</span><strong>{{ project.packager || "未识别" }}</strong></div>
      <div class="metric-item"><el-icon><Warning /></el-icon><span>已声明平台</span><strong>{{ targetCount }} 个</strong></div>
    </div>

    <div class="detail-block">
      <h3>技术与识别依据</h3>
      <div class="tag-list">
        <el-tag v-for="framework in project.frameworks" :key="framework" effect="plain">{{ framework }}</el-tag>
        <span v-if="project.frameworks.length === 0" class="muted-text">未识别到前端框架</span>
      </div>
      <div class="evidence-list">
        <code v-for="evidence in project.evidence" :key="evidence">{{ evidence }}</code>
      </div>
    </div>

    <el-alert v-for="warning in project.warnings" :key="warning" :title="warning" type="warning" :closable="false" show-icon />
  </section>

  <el-empty v-else description="选择项目后查看识别详情" />
</template>
