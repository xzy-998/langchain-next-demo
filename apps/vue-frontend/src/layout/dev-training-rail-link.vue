<script setup lang="ts">
import { DataAnalysis } from "@element-plus/icons-vue";
import { RouterLink } from "vue-router";
</script>

<template>
  <!-- 由 ActivityRail 在开发环境按需加载，生产构建不包含该入口。 -->
  <RouterLink class="app-rail-btn training-rail-btn" to="/training" title="训练场（仅开发环境）" aria-label="训练场（仅开发环境）">
    <el-icon aria-hidden="true"><DataAnalysis /></el-icon>
  </RouterLink>
</template>
