<script setup lang="ts">
import { Minus, FullScreen, Close } from "@element-plus/icons-vue";
import { useChatStore } from "../stores/chat";

const chat = useChatStore();
// 使用宿主窄接口控制真实窗口，浏览器环境不会显示此标题栏。
function controlWindow(action: "minimize" | "windowStatus" | "closeWin") { window.versions?.[action]?.(); }
</script>

<template>
  <header class="title-bar" aria-label="窗口标题栏">
    <div class="product-title">
      <span class="product-mark" aria-hidden="true"></span>
      <strong>对话工作台</strong>
      <el-tag v-if="chat.workingCount" class="header-chip" size="small" effect="dark" type="primary">运行中 {{ chat.workingCount }}</el-tag>
      <el-tag v-if="chat.queueCount" class="header-chip" size="small" effect="dark" type="warning">队列 {{ chat.queueCount }}</el-tag>
    </div>
    <!-- 窗口控制区域不参与拖动。 -->
    <div class="window-controls"><button type="button" aria-label="最小化" @click="controlWindow('minimize')"><el-icon><Minus /></el-icon></button><button type="button" aria-label="最大化或还原" @click="controlWindow('windowStatus')"><el-icon><FullScreen /></el-icon></button><button type="button" class="window-close" aria-label="关闭应用" @click="controlWindow('closeWin')"><el-icon><Close /></el-icon></button></div>
  </header>
</template>
