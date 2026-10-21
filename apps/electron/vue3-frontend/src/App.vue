<script setup lang="ts">
import buildWorkbench from "./views/build-workbench.vue";
</script>

<template>
  <!-- 全局只保留一个消息提示，避免连续操作时出现消息堆叠。 -->
  <el-config-provider :message="{ max: 1 }">
    <build-workbench />
  </el-config-provider>
</template>
