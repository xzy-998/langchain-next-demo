<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import { CircleCheck, House, MagicStick, Setting } from "@element-plus/icons-vue";
import { RouterLink } from "vue-router";
import { useChatStore } from "../stores/chat";

// 最左侧图标导航栏：只放最常用的会话、任务、技能；其余功能页入口在设置里开关行旁。
const chat = useChatStore();
// 训练场入口组件只在开发环境构建中异步加载，生产构建常量折叠为 null 且不保留入口文案。
const DevTrainingRailLink = import.meta.env.DEV
  ? defineAsyncComponent(() => import("./dev-training-rail-link.vue"))
  : null;
</script>

<template>
  <nav class="app-rail" aria-label="应用导航">
    <RouterLink class="app-rail-btn" to="/chat" title="会话">
      <el-icon aria-hidden="true"><House /></el-icon>
    </RouterLink>
    <RouterLink class="app-rail-btn" to="/automations" title="自动化任务">
      <el-icon aria-hidden="true"><CircleCheck /></el-icon>
    </RouterLink>
    <RouterLink v-if="chat.featureToggles.skills" class="app-rail-btn" to="/skills" title="技能">
      <el-icon aria-hidden="true"><MagicStick /></el-icon>
    </RouterLink>
    <component :is="DevTrainingRailLink" v-if="DevTrainingRailLink" />
    <span class="app-rail-spacer" aria-hidden="true"></span>
    <RouterLink class="app-rail-btn" to="/settings" title="设置">
      <el-icon aria-hidden="true"><Setting /></el-icon>
    </RouterLink>
  </nav>
</template>
