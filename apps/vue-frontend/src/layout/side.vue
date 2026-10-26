<script setup lang="ts">
import { ChatDotRound, Cpu, Setting } from "@element-plus/icons-vue";
</script>

<template>
  <aside class="side-nav">
    <div class="side-caption">工作台</div>
    <el-menu class="nav-menu" router :default-active="$route.path">
      <el-menu-item index="/chat">
        <el-icon><ChatDotRound /></el-icon>
        <span>模型对话</span>
      </el-menu-item>
      <el-menu-item index="/plugins">
        <el-icon><Cpu /></el-icon>
        <span>插件</span>
      </el-menu-item>
      <el-menu-item index="/settings">
        <el-icon><Setting /></el-icon>
        <span>连接设置</span>
      </el-menu-item>
    </el-menu>
    <p class="side-footer">LangGraph Vue Frontend</p>
  </aside>
</template>
