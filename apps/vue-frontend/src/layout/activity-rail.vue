<script setup lang="ts">
import { CircleCheck, House, MagicStick, MoreFilled, Setting } from "@element-plus/icons-vue";
import { RouterLink, useRouter } from "vue-router";
import { useChatStore } from "../stores/chat";

// 最左侧图标导航栏：会话、任务、技能，其余页面收进“更多”，底部放设置。
const emit = defineEmits<{ navigate: [] }>();
const chat = useChatStore();
const router = useRouter();

async function open(path: string) {
  chat.togglePalette(false);
  await router.push(path);
  emit("navigate");
}
</script>

<template>
  <nav class="app-rail" aria-label="应用导航">
    <RouterLink class="app-rail-btn" to="/chat" title="会话" @click="emit('navigate')">
      <el-icon aria-hidden="true"><House /></el-icon>
    </RouterLink>
    <RouterLink class="app-rail-btn" to="/automations" title="自动化任务" @click="emit('navigate')">
      <el-icon aria-hidden="true"><CircleCheck /></el-icon>
    </RouterLink>
    <RouterLink v-if="chat.featureToggles.skills" class="app-rail-btn" to="/skills" title="技能" @click="emit('navigate')">
      <el-icon aria-hidden="true"><MagicStick /></el-icon>
    </RouterLink>
    <el-dropdown trigger="click" @command="(path: string) => open(path)">
      <button type="button" class="app-rail-btn" title="更多页面" aria-label="更多页面">
        <el-icon aria-hidden="true"><MoreFilled /></el-icon>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-if="chat.featureToggles.dashboard" command="/dashboard">仪表盘</el-dropdown-item>
          <el-dropdown-item v-if="chat.featureToggles.plugins" command="/plugins">插件</el-dropdown-item>
          <el-dropdown-item v-if="chat.featureToggles.skills" command="/skills">技能</el-dropdown-item>
          <el-dropdown-item v-if="chat.featureToggles.codeReview" command="/code-review">代码对比</el-dropdown-item>
          <el-dropdown-item v-if="chat.featureToggles.workflows" command="/workflows">AI 协作工作流</el-dropdown-item>
          <el-dropdown-item v-if="chat.featureToggles.model" command="/model">模型配置</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <span class="app-rail-spacer" aria-hidden="true"></span>
    <RouterLink class="app-rail-btn" to="/settings" title="设置" @click="emit('navigate')">
      <el-icon aria-hidden="true"><Setting /></el-icon>
    </RouterLink>
  </nav>
</template>
