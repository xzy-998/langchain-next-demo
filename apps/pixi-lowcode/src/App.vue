<script setup lang="ts">
/**
 * 根组件：渲染路由页面与全局轻提示层。
 */
import ToastHost from './components/ToastHost.vue';
</script>

<template>
  <div class="app-root">
    <router-view />
    <ToastHost />
  </div>
</template>
