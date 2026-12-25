<script setup lang="ts">
/**
 * 全局轻提示容器：在窗口顶部居中展示操作反馈。
 */
import { useToastStore } from '@/stores/toast';

const toast = useToastStore();
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <transition-group name="toast">
      <div v-for="item in toast.items" :key="item.id" class="toast-item" :class="`toast-${item.kind}`" @click="toast.dismiss(item.id)">
        <span class="toast-mark"></span>
        <span class="toast-text">{{ item.message }}</span>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  top: 64px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9000;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
  width: max-content;
  max-width: calc(100vw - 32px);
}
.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: center;
  margin-top: 8px;
  padding: 10px 16px 10px 14px;
  border-radius: 12px;
  background: #102422;
  color: #f2f7f5;
  font-size: 13px;
  line-height: 1.4;
  box-shadow: 0 10px 30px rgba(8, 20, 19, 0.28);
  cursor: pointer;
  max-width: min(520px, calc(100vw - 32px));
}
.toast-mark {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 10px;
  background: #5fd3c4;
  flex: none;
}
.toast-success .toast-mark { background: #56d39c; }
.toast-warn .toast-mark { background: #f4b740; }
.toast-error .toast-mark { background: #ff7a59; }
.toast-text { word-break: break-word; }
.toast-enter-active,
.toast-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translateY(-8px); }
@media (max-width: 640px) {
  .toast-host {
    top: 58px;
    width: calc(100vw - 24px);
    max-width: none;
  }
  .toast-item {
    max-width: 100%;
  }
}
</style>
