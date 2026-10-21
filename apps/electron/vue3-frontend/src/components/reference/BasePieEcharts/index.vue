<template>
  <div class="base-pie-echarts">
    <BaseEcharts
      ref="leftChartRef"
      class="pie-chart"
      :render-type="renderLeftType"
      :style="{ width: pieWidth }"
      :options="leftOptions"
      v-bind="$attrs"
      @init="handleLeftInit"
    />
    <BaseEcharts
      ref="rightChartRef"
      class="legend-chart"
      :render-type="renderRightType"
      :options="rightOptions"
      v-bind="$attrs"
      @init="handleRightInit"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { ECharts, EChartsOption } from 'echarts'
import BaseEcharts from '@/components/BaseEcharts/index.vue'

defineOptions({ inheritAttrs: false })

interface IProps {
  options: EChartsOption
  pieWidth?: string
  renderLeftType?: 'canvas' | 'svg'
  renderRightType?: 'canvas' | 'svg'
}

const props = withDefaults(defineProps<IProps>(), {
  pieWidth: '30%',
  renderLeftType: 'canvas',
  renderRightType: 'svg',
})

const leftChartRef = ref<InstanceType<typeof BaseEcharts>>()
const rightChartRef = ref<InstanceType<typeof BaseEcharts>>()
const leftReady = ref(false)
const rightReady = ref(false)

/** 隐藏左侧饼图图例，仅保留图形。 */
const leftOptions = computed<EChartsOption>(() => ({
  ...props.options,
  legend: {
    show: false,
  },
}))

/** 生成只显示图例、不显示饼图扇区的右侧配置。 */
const rightOptions = computed<EChartsOption>(() => ({
  ...props.options,
  title: {},
  graphic: undefined,
  legend: {
    right: 0,
    left: 0,
    bottom: 0,
    top: 'center',
    orient: 'vertical',
    ...props.options.legend,
  },
  series: normalizeLegendSeries(props.options.series),
}))

/** 把原图表系列转换为隐藏图形的图例系列。 */
function normalizeLegendSeries(series: EChartsOption['series']): EChartsOption['series'] {
  if (!series) return []
  const seriesList = Array.isArray(series) ? series : [series]
  return seriesList.map((item) => ({
    ...item,
    radius: 0,
    emphasis: {
      ...item.emphasis,
      scale: false,
    },
    label: { show: false },
  })) as EChartsOption['series']
}

/** 标记左侧图表初始化完成。 */
function handleLeftInit(): void {
  leftReady.value = true
}

/** 标记右侧图表初始化完成。 */
function handleRightInit(): void {
  rightReady.value = true
}

/** 绑定右侧图例与左侧饼图的选择联动。 */
function bindLegendEvent(): void {
  const rightChart = rightChartRef.value?.getEchartsInstance() as ECharts | null
  if (!rightChart) return
  rightChart.off('legendselectchanged', handleLegendChange)
  rightChart.on('legendselectchanged', handleLegendChange)
}

/** 把图例选择变化同步到左侧饼图。 */
function handleLegendChange(params: unknown): void {
  if (!params || typeof params !== 'object' || !('name' in params)) return
  leftChartRef.value?.getEchartsInstance()?.dispatchAction({
    type: 'legendToggleSelect',
    name: String(params.name),
  })
}

/** 清理右侧图表的图例监听。 */
function clearLegendEvent(): void {
  rightChartRef.value?.getEchartsInstance()?.off('legendselectchanged', handleLegendChange)
}

watch([leftReady, rightReady], ([isLeftReady, isRightReady]) => {
  if (isLeftReady && isRightReady) bindLegendEvent()
})

onBeforeUnmount(clearLegendEvent)
</script>

<style lang="scss" scoped>
.base-pie-echarts {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
}

.pie-chart,
.legend-chart {
  height: 100%;
}

.legend-chart {
  min-width: 0;
  flex: 1;
}
</style>
