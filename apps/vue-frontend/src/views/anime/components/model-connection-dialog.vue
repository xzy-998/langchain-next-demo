<script setup lang="ts">
import { ref } from "vue";

const visible = ref(false);

// 打开模型连接弹窗，供页面入口与配置校验复用。
function open() {
  visible.value = true;
}

// 关闭弹窗并保留尚未完成的连接设置。
function close() {
  visible.value = false;
}

defineExpose({ open, close });
</script>

<template>
  <el-dialog
    v-model="visible"
    class="model-connection-dialog"
    modal-class="model-connection-overlay"
    title="模型连接"
    width="760px"
    align-center
    :append-to-body="true"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :trap-focus="true"
  >
    <slot />
    <template #footer>
      <slot name="footer" />
    </template>
  </el-dialog>
</template>

<style scoped>
:global(.model-connection-overlay) { background-color: rgba(20, 28, 40, .52); }
/* 自定义 class 与 .el-dialog 落在同一元素（ElDialog 把透传 class 合并进内容根节点），须用同元素选择器。 */
:global(.model-connection-dialog.el-dialog) { display: flex; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); flex-direction: column; overflow: hidden; padding: 22px 24px 20px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); box-shadow: var(--shadow); }
:global(.model-connection-dialog .el-dialog__header) { flex: 0 0 auto; margin-right: 0; padding: 0 48px 14px 0; border-bottom: 1px solid var(--line); }
:global(.model-connection-dialog .el-dialog__title) { color: var(--ink); font-size: 18px; font-weight: 650; line-height: 1.4; }
:global(.model-connection-dialog .el-dialog__body) { min-height: 0; flex: 1 1 auto; overflow-y: auto; padding: 16px 0 0; overscroll-behavior: contain; }
:global(.model-connection-dialog .el-dialog__footer) { flex: 0 0 auto; margin-top: 14px; padding: 14px 0 0; border-top: 1px solid var(--line); }
:global(.model-connection-dialog .el-dialog__headerbtn) { top: 8px; right: 4px; width: 44px; height: 44px; border-radius: 6px; }
:global(.model-connection-dialog .el-dialog__headerbtn:hover) { background: color-mix(in srgb, var(--accent) 9%, var(--surface)); }
:global(.model-connection-dialog .el-dialog__headerbtn .el-dialog__close) { color: var(--muted); }
:global(.model-connection-dialog .el-dialog__headerbtn:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }

@media (max-width: 760px) {
  :global(.model-connection-dialog.el-dialog) { width: calc(100vw - 24px) !important; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); padding: 16px 18px 14px; }
  :global(.model-connection-dialog .el-dialog__header) { padding-right: 42px; }
  :global(.model-connection-dialog .el-dialog__body) { padding-top: 14px; }
  :global(.model-connection-dialog .el-dialog__footer) { margin-top: 12px; padding-top: 12px; }
  :global(.model-connection-dialog .el-dialog__headerbtn) { top: 4px; right: 2px; }
}

@media (max-height: 560px) {
  :global(.model-connection-dialog.el-dialog) { max-height: calc(100vh - 16px); }
}
</style>
