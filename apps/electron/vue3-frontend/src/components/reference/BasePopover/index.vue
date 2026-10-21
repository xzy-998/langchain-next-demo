<template>
  <el-popover ref="basePopover" placement="top" :width="230" trigger="click">
    <div class="base-popover">
      <slot name="default">
        <div class="base-popover__message">
          <el-icon class="base-popover__warning" :size="16">
            <WarningFilled />
          </el-icon>
          <p>{{ message }}</p>
        </div>
      </slot>

      <div class="base-popover__actions">
        <base-button size="small" type="default" :disabled="loading" @click="hide">取消</base-button>
        <base-button
          size="small"
          type="primary"
          :loading="loading"
          @click.stop="handleConfirm"
        >
          确定
        </base-button>
      </div>
    </div>

    <template #reference>
      <slot name="reference">
        <base-button link type="primary" :loading="loading">删除</base-button>
      </slot>
    </template>
  </el-popover>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'
import BaseButton from '../BaseButton/index.vue'

const basePopover = ref<{ hide: () => void }>()
const loading = ref(false)
const props = withDefaults(defineProps<{
  onConfirm?: (event: MouseEvent) => unknown
  message?: string
}>(), {
  onConfirm: () => undefined,
  message: '是否确认删除该条配置？',
})

/** 隐藏当前确认气泡。 */
function hide() {
  basePopover.value?.hide()
}

/** 执行确认回调，异步操作完成后再关闭气泡。 */
async function handleConfirm(event: MouseEvent) {
  if (loading.value) return

  const result = props.onConfirm(event)
  if (!(result instanceof Promise)) {
    hide()
    return result
  }

  loading.value = true
  try {
    await result
    hide()
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.base-popover {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.base-popover__message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 15px;
  color: #515559;
  line-height: 1.5;
}

.base-popover__warning {
  flex: none;
  margin-top: 3px;
  margin-right: 5px;
  color: #d98700;
}

.base-popover__message p {
  min-width: 0;
  overflow-wrap: anywhere;
}

.base-popover__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.base-popover__actions :deep(.el-button + .el-button) {
  margin-left: 8px;
}
</style>
