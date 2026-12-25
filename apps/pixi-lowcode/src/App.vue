<script setup lang="ts">
/**
 * 根组件：渲染路由页面与全局轻提示层；
 * 桌面端在这里注册关闭/刷新前的落盘握手回调，并订阅存储错误提示。
 */
import { onBeforeUnmount, onMounted } from 'vue';
import ToastHost from './components/ToastHost.vue';
import { runFlushTasks } from '@/lib/flushRegistry';
import { flushStorageWrites, markDesktopStorageReady, onStorageError, registerDesktopFlush } from '@/lib/storage';
import { useToastStore } from '@/stores/toast';

const toast = useToastStore();

/** 桌面端落盘握手的注销函数，仅在桌面端注册成功时有值 */
let disposeFlush: (() => void) | null = null;
/** 存储错误提示订阅的注销函数 */
let disposeError: (() => void) | null = null;

onMounted(() => {
  // 初始化阶段积压的存储错误（如迁移失败、文件损坏）在挂载后补发提示
  disposeError = onStorageError((message) => toast.error(message));
  // 桌面端：主进程在关闭、刷新或退出前触发该回调，等待编辑内容与模板队列全部落盘
  disposeFlush = registerDesktopFlush(async () => {
    await runFlushTasks();
    await flushStorageWrites();
  });
  if (disposeFlush) void markDesktopStorageReady();
});

onBeforeUnmount(() => {
  disposeFlush?.();
  disposeFlush = null;
  disposeError?.();
  disposeError = null;
});
</script>

<template>
  <!-- 根容器：路由页面 + 全局轻提示层 -->
  <div class="app-root">
    <router-view />
    <ToastHost />
  </div>
</template>
