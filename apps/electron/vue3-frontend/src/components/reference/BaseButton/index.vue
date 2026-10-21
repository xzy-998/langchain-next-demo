<template>
  <el-button
    v-bind="{ ...$attrs, ...buttonAttrs }"
    :loading="buttonLoading"
    :loading-icon="buttonLoadingIcon"
    @click="handleClick"
  >
    <slot></slot>
  </el-button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Loading } from '@element-plus/icons-vue'

interface buttonProps {
  onClick?: (event: MouseEvent) => unknown
  loading?: boolean
  loadingIcon?: object
  icon?: object
  type?: '' | 'default' | 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'text'
  size?: '' | 'default' | 'small' | 'large'
  nativeType?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  link?: boolean
  plain?: boolean
  text?: boolean
  bg?: boolean
  round?: boolean
  circle?: boolean
  dashed?: boolean
  color?: string
  dark?: boolean
  autofocus?: boolean
  autoInsertSpace?: boolean
  tag?: string | object
  stopPropagation?: boolean
}

const {
  onClick,
  loading: externalLoading,
  loadingIcon: externalLoadingIcon,
  stopPropagation,
  ...buttonAttrs
} = defineProps<buttonProps>()

const autoLoading = ref(false)

/** 合并调用方传入的加载状态和点击回调产生的自动加载状态。 */
const buttonLoading = computed(() => Boolean(externalLoading) || autoLoading.value)

/** 优先使用调用方传入的加载图标，未传入时使用 Element Plus 默认图标。 */
const buttonLoadingIcon = computed(() => {
  return (externalLoadingIcon as typeof Loading | undefined) || Loading
})

/** 处理按钮点击事件，并根据异步回调状态自动展示加载效果。 */
function handleClick(event: MouseEvent) {
  if (stopPropagation !== false) event.stopPropagation()
  const result = onClick?.(event)
  if (!(result instanceof Promise)) return result

  autoLoading.value = true
  result.then(
    () => {
      autoLoading.value = false
    },
    () => {
      autoLoading.value = false
    },
  )
  return result
}
</script>
