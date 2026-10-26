<template>
  <div ref="printContentRef" class="base-print base-print-content">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePrint, type printOptions, type watermarkOptions } from '@/utils/usePrint'
import '@/styles/usePrint.scss'

const props = withDefaults(defineProps<{
  fileName?: string
  watermark?: string | watermarkOptions
  options?: printOptions
}>(), {
  fileName: '打印文件',
  watermark: '',
  options: () => ({}),
})

const printContentRef = ref<HTMLElement>()

/** 打印插槽内容，并将组件级配置与调用参数合并。 */
function print(options: printOptions = {}): void {
  if (!printContentRef.value) return
  usePrint(printContentRef.value, {
    fileName: props.fileName,
    watermark: props.watermark,
    ...props.options,
    ...options,
  })
}

defineExpose({ print, printContentRef })
</script>

<style lang="scss" scoped>
.base-print {
  width: 100%;
}
</style>
