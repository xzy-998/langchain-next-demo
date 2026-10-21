<template>
  <div ref="chartContainerRef" class="base-echarts" />
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ECharts, EChartsCoreOption } from 'echarts'
import echarts from '@/utils/echarts'

interface IProps {
  options: EChartsCoreOption
  renderType?: 'canvas' | 'svg'
}

const props = withDefaults(defineProps<IProps>(), {
  renderType: 'canvas',
})

const emits = defineEmits<{
  (event: 'init', chartInstance: ECharts): void
}>()

const chartContainerRef = ref<HTMLDivElement>()
let chartInstance: ECharts | null = null
let resizeObserver: ResizeObserver | null = null

/** 初始化图表实例并应用当前配置。 */
function initializeChart(): void {
  if (!chartContainerRef.value) return
  if (!chartInstance) {
    chartInstance = echarts.init(chartContainerRef.value, undefined, { renderer: props.renderType })
    emits('init', chartInstance)
  }
  setOptions()
}

/** 使用最新配置完整刷新图表。 */
function setOptions(): void {
  chartInstance?.setOption(props.options, true)
}

/** 根据容器尺寸重新计算图表大小。 */
function resize(): void {
  chartInstance?.resize({ animation: { duration: 200 } })
}

/** 配置变化后等待 DOM 更新并刷新图表。 */
function handleOptionsChange(): void {
  void nextTick(initializeChart)
}

/** 创建容器尺寸监听并初始化图表。 */
function mountChart(): void {
  initializeChart()
  if (!chartContainerRef.value) return
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(chartContainerRef.value)
}

/** 销毁尺寸监听和图表实例。 */
function destroyChart(): void {
  resizeObserver?.disconnect()
  resizeObserver = null
  chartInstance?.dispose()
  chartInstance = null
}

/** 获取 ECharts 实例供父组件调用。 */
function getEchartsInstance(): ECharts | null {
  return chartInstance
}

watch(() => props.options, handleOptionsChange, { deep: true })
onMounted(mountChart)
onBeforeUnmount(destroyChart)

defineExpose({
  resize,
  getEchartsInstance,
})
</script>

<style lang="scss" scoped>
.base-echarts {
  width: 100%;
  height: 300px;
}
</style>
