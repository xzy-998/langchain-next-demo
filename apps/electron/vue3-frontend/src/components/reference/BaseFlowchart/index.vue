<template>
  <div class="base-flowchart">
    <div class="flowchart-toolbar">
      <el-tooltip content="缩小" placement="bottom">
        <el-button class="toolbar-button" text aria-label="缩小流程图" :disabled="!graphRef" @click="zoomOut">
          <el-icon><ZoomOut /></el-icon>
        </el-button>
      </el-tooltip>
      <span class="scale-text">{{ scaleText }}</span>
      <el-tooltip content="放大" placement="bottom">
        <el-button class="toolbar-button" text aria-label="放大流程图" :disabled="!graphRef" @click="zoomIn">
          <el-icon><ZoomIn /></el-icon>
        </el-button>
      </el-tooltip>
      <span class="toolbar-divider"></span>
      <el-tooltip content="旋转" placement="bottom">
        <el-button class="toolbar-button" text aria-label="旋转流程图" :disabled="!graphRef" @click="rotateFlowchart">
          <el-icon><RefreshRight /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="重置视图" placement="bottom">
        <el-button class="toolbar-button" text aria-label="重置流程图视图" :disabled="!graphRef" @click="resetView">
          <el-icon><FullScreen /></el-icon>
        </el-button>
      </el-tooltip>
    </div>

    <div class="flowchart-viewport" :style="{ height: `${height}px` }" @wheel="handleFlowchartWheel">
      <div v-if="!nodes.length" class="flowchart-empty">
        <el-empty description="暂无流程数据" />
      </div>
      <div ref="flowContainerRef" class="flowchart-container"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Graph } from '@antv/x6'
import type { Dom } from '@antv/x6'
import { FullScreen, RefreshRight, ZoomIn, ZoomOut } from '@element-plus/icons-vue'
import {
  clampFlowchartScale,
  getFlowchartMatrixValue,
  getNextFlowchartRotation,
  getNextFlowchartWheelScale,
} from './flowchartView.js'

interface flowNode {
  id: string
  label: string
  x?: number
  y?: number
  width?: number
  height?: number
  status?: 'pending' | 'active' | 'completed' | 'rejected'
  data?: Record<string, unknown>
}

interface flowEdge {
  id?: string
  source: string
  target: string
  label?: string
  status?: 'pending' | 'active' | 'completed' | 'rejected'
}

const props = withDefaults(defineProps<{
  nodes?: flowNode[]
  edges?: flowEdge[]
  height?: number
  direction?: 'vertical' | 'horizontal'
  nodeWidth?: number
  nodeHeight?: number
}>(), {
  nodes: () => [],
  edges: () => [],
  height: 620,
  direction: 'vertical',
  nodeWidth: 180,
  nodeHeight: 64,
})

const flowContainerRef = ref<HTMLElement>()
const graphRef = ref<Graph | null>(null)
const initialMatrix = ref<Dom.MatrixLike | null>(null)
const initialScale = ref(1)
const minimumScale = ref(0.2)
const scale = ref(1)
const rotate = ref(0)
let resizeObserver: ResizeObserver | null = null

/** 获取流程图缩放比例展示文本。 */
const scaleText = computed(() => `${Math.round(scale.value * 100)}%`)

/** 获取流程节点状态对应的颜色。 */
function getNodeColors(status: flowNode['status']): { fill: string; stroke: string; text: string } {
  const colorMap = {
    pending: { fill: '#f5f7fa', stroke: '#a8abb2', text: '#606266' },
    active: { fill: '#ecf5ff', stroke: '#168bff', text: '#0958a8' },
    completed: { fill: '#edf8f2', stroke: '#36a269', text: '#1f7148' },
    rejected: { fill: '#fef0f0', stroke: '#d94a4a', text: '#a52727' },
  }
  return colorMap[status || 'pending']
}

/** 获取流程连线状态对应的颜色。 */
function getEdgeColor(status: flowEdge['status']): string {
  if (status === 'rejected') return '#d94a4a'
  if (status === 'completed') return '#36a269'
  if (status === 'active') return '#168bff'
  return '#a8abb2'
}

/** 计算未显式定位节点的默认坐标。 */
function getNodePosition(node: flowNode, index: number): { x: number; y: number } {
  if (node.x !== undefined && node.y !== undefined) return { x: node.x, y: node.y }
  if (props.direction === 'horizontal') {
    return { x: 60 + index * (props.nodeWidth + 100), y: 100 }
  }
  return { x: 100, y: 50 + index * (props.nodeHeight + 76) }
}

/** 把组件节点转换为 X6 节点配置。 */
function createNodeCell(node: flowNode, index: number) {
  const position = getNodePosition(node, index)
  const colors = getNodeColors(node.status)
  return {
    id: node.id,
    shape: 'rect',
    x: position.x,
    y: position.y,
    width: node.width || props.nodeWidth,
    height: node.height || props.nodeHeight,
    data: node.data,
    attrs: {
      body: {
        fill: colors.fill,
        stroke: colors.stroke,
        strokeWidth: node.status === 'active' ? 2 : 1,
        rx: 4,
        ry: 4,
      },
      label: {
        text: node.label,
        fill: colors.text,
        fontSize: 14,
        fontWeight: node.status === 'active' ? 600 : 400,
        textWrap: { width: -20, height: -16, ellipsis: true },
      },
    },
  }
}

/** 把组件连线转换为 X6 连线配置。 */
function createEdgeCell(edge: flowEdge, index: number) {
  const color = getEdgeColor(edge.status)
  return {
    id: edge.id || `flow-edge-${index}`,
    shape: 'edge',
    source: edge.source,
    target: edge.target,
    router: { name: 'orth' },
    connector: { name: 'rounded', args: { radius: 8 } },
    attrs: {
      line: {
        stroke: color,
        strokeWidth: edge.status === 'active' ? 2 : 1.5,
        targetMarker: { name: 'block', width: 8, height: 6 },
      },
    },
    labels: edge.label ? [{ attrs: { label: { text: edge.label, fill: '#606266', fontSize: 12 } } }] : [],
  }
}

/** 销毁已有流程图实例。 */
function destroyGraph(): void {
  graphRef.value?.dispose()
  graphRef.value = null
  initialMatrix.value = null
  scale.value = 1
  rotate.value = 0
  if (flowContainerRef.value) flowContainerRef.value.innerHTML = ''
}

/** 创建不可拖动的流程图实例。 */
function createGraph(): Graph | null {
  if (!flowContainerRef.value) return null
  return new Graph({
    container: flowContainerRef.value,
    width: Math.max(flowContainerRef.value.clientWidth, 360),
    height: props.height,
    background: { color: '#ffffff' },
    grid: { visible: true, size: 10, type: 'dot', args: { color: '#e8ebef', thickness: 1 } },
    interacting: false,
    panning: true,
    mousewheel: false,
  })
}

/** 根据输入节点和连线重新渲染流程图。 */
async function renderGraph(): Promise<void> {
  await nextTick()
  destroyGraph()
  if (!props.nodes.length) return
  const graph = createGraph()
  if (!graph) return
  graph.fromJSON({
    cells: [
      ...props.nodes.map(createNodeCell),
      ...props.edges.map(createEdgeCell),
    ],
  })
  graph.zoomToFit({ padding: 40, maxScale: 1 })
  graph.centerContent()
  graphRef.value = markRaw(graph)
  initialMatrix.value = getFlowchartMatrixValue(graph.matrix())
  scale.value = Number(graph.zoom().toFixed(2))
  initialScale.value = scale.value
  minimumScale.value = Math.min(0.2, initialScale.value)
}

/** 从初始矩阵重新组合当前缩放和旋转。 */
function applyView(): void {
  if (!graphRef.value || !initialMatrix.value) return
  graphRef.value.matrix(initialMatrix.value)
  graphRef.value.zoomTo(scale.value, { minScale: minimumScale.value, maxScale: 3 })
  if (rotate.value) graphRef.value.rotate(rotate.value)
}

/** 设置流程图缩放比例。 */
function setScale(value: number): void {
  scale.value = clampFlowchartScale(value, minimumScale.value)
  applyView()
}

/** 放大流程图。 */
function zoomIn(): void {
  setScale(scale.value + 0.1)
}

/** 缩小流程图。 */
function zoomOut(): void {
  setScale(scale.value - 0.1)
}

/** 根据滚轮方向缩放流程图。 */
function handleFlowchartWheel(event: WheelEvent): void {
  if (!graphRef.value || !event.deltaY) return
  const nextScale = getNextFlowchartWheelScale(scale.value, event.deltaY, minimumScale.value)
  if (nextScale === scale.value) return
  event.preventDefault()
  setScale(nextScale)
}

/** 顺时针旋转流程图九十度。 */
function rotateFlowchart(): void {
  rotate.value = getNextFlowchartRotation(rotate.value)
  applyView()
}

/** 恢复流程图首次渲染完成时的视图。 */
function resetView(): void {
  if (!graphRef.value || !initialMatrix.value) return
  graphRef.value.matrix(initialMatrix.value)
  scale.value = initialScale.value
  rotate.value = 0
}

/** 响应容器宽度变化并重新适配内容。 */
function resizeGraph(): void {
  if (!graphRef.value || !flowContainerRef.value) return
  graphRef.value.resize(Math.max(flowContainerRef.value.clientWidth, 360), props.height)
  graphRef.value.zoomToFit({ padding: 40, maxScale: 1 })
  graphRef.value.centerContent()
  initialMatrix.value = getFlowchartMatrixValue(graphRef.value.matrix())
  scale.value = Number(graphRef.value.zoom().toFixed(2))
  initialScale.value = scale.value
}

watch(() => [props.nodes, props.edges, props.direction, props.height], renderGraph, { deep: true })

onMounted(() => {
  renderGraph()
  if (!flowContainerRef.value) return
  resizeObserver = new ResizeObserver(resizeGraph)
  resizeObserver.observe(flowContainerRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  destroyGraph()
})

defineExpose({ graphRef, renderGraph, resetView, zoomIn, zoomOut })
</script>

<style lang="scss" scoped>
.base-flowchart {
  width: 100%;
  overflow: hidden;
  background-color: #fff;
  border: 1px solid #dfe3e8;
  box-sizing: border-box;
}

.flowchart-toolbar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 12px;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  box-sizing: border-box;
}

.toolbar-button {
  width: 36px;
  height: 36px;
  padding: 0;
  color: #606266;
}

.toolbar-button + .toolbar-button {
  margin-left: 4px;
}

.scale-text {
  min-width: 54px;
  margin: 0 6px;
  color: #303133;
  font-size: 12px;
  font-weight: 600;
  text-align: center;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 10px;
  background-color: #dcdfe6;
}

.flowchart-viewport {
  position: relative;
  width: 100%;
  overflow: auto;
}

.flowchart-container {
  width: 100%;
  min-width: 360px;
  min-height: 100%;
}

.flowchart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}
</style>
