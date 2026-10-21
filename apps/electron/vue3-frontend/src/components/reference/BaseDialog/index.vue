<template>
  <el-dialog
    v-model="dialog"
    v-bind="$attrs"
    class="base-dialog"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleClose"
  >
    <template #header>
      <div class="base-dialog__header">
        <div class="base-dialog__title">{{ $attrs.title }}</div>
        <button
          type="button"
          class="base-dialog__close"
          aria-label="关闭弹窗"
          title="关闭"
          @click.stop="close"
        >
          <el-icon :size="20"><Close /></el-icon>
        </button>
      </div>
    </template>

    <div class="base-dialog__content">
      <slot></slot>
    </div>

    <div class="base-dialog__footer">
      <slot name="footer">
        <template v-if="!preview">
          <base-button type="default" @click="close">取消</base-button>
          <base-button type="primary" @click="confirm">确认</base-button>
        </template>
        <base-button v-else type="default" @click="close">关闭</base-button>
      </slot>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'
import BaseButton from '../BaseButton/index.vue'

const dialog = defineModel<boolean>('modelValue', { default: false })
const emit = defineEmits<{
  close: []
}>()
const props = withDefaults(defineProps<{
  onConfirm?: (event: MouseEvent) => unknown
  preview?: boolean
}>(), {
  onConfirm: () => undefined,
  preview: false,
})

/** 更新弹窗显示状态并触发 Element Plus 的标准关闭流程。 */
function close() {
  dialog.value = false
}

/** 在弹窗关闭时向外部组件转发一次关闭事件。 */
function handleClose() {
  emit('close')
}

/** 执行外部确认回调，并将返回值交给基础按钮处理加载状态。 */
function confirm(event: MouseEvent) {
  return props.onConfirm(event)
}
</script>

<style lang="scss" scoped>
.base-dialog {
  overflow: hidden;
}

.base-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 56px;
  padding: 0 12px;
  border-bottom: 1px solid #e5e7eb;
  box-sizing: border-box;
}

.base-dialog__title {
  min-width: 0;
  color: #333;
  font-size: 18px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.base-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 36px;
  height: 36px;
  margin-left: 12px;
  padding: 0;
  color: #666;
  background: transparent;
  border: 0;
  border-left: 1px solid #e5e7eb;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.base-dialog__close:hover {
  color: var(--el-color-primary);
  background-color: var(--el-fill-color-light);
}

.base-dialog__close:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.base-dialog__content {
  width: 100%;
  min-height: 100px;
  max-height: 60vh;
  padding: 12px;
  overflow: auto;
  box-sizing: border-box;
}

.base-dialog__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 8%);
  box-sizing: border-box;
}

.base-dialog__footer :deep(.el-button + .el-button) {
  margin-left: 12px;
}
</style>
