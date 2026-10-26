<template>
  <section class="base-flow-editor">
    <div class="flow-editor-toolbar">
      <div class="flow-editor-palette" aria-label="节点类型">
        <button
          v-for="item in nodeTypes"
          :key="item.type"
          type="button"
          class="flow-editor-palette__item"
          draggable="true"
          @dragstart="handleDragStart($event, item.type)"
          @click="addNode(item.type)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </button>
        <el-upload
          class="flow-editor-image-upload"
          accept="image/png,image/jpeg,image/webp,image/gif"
          :show-file-list="false"
          :before-upload="addImageNode"
        >
          <span class="flow-editor-palette__item" aria-label="上传图片并创建节点">
            <el-icon><Picture /></el-icon>
            <span>图片节点</span>
          </span>
        </el-upload>
      </div>
      <div class="flow-editor-actions">
        <el-button text :disabled="!graphRef" aria-label="放大画布" @click="zoomIn"><el-icon><ZoomIn /></el-icon></el-button>
        <el-button text :disabled="!graphRef" aria-label="缩小画布" @click="zoomOut"><el-icon><ZoomOut /></el-icon></el-button>
        <el-button text :disabled="!selectedCellId" aria-label="删除选中内容" @click="deleteSelected"><el-icon><Delete /></el-icon></el-button>
        <el-button text aria-label="清空画布" @click="clearCanvas"><el-icon><DeleteFilled /></el-icon></el-button>
        <el-button text aria-label="导出流程 JSON" @click="exportJson"><el-icon><Download /></el-icon></el-button>
      </div>
    </div>
    <div v-if="selectedCellId" class="flow-editor-properties">
      <template v-if="selectedCellType === 'node'">
        <span class="flow-editor-properties__title">节点</span>
        <el-input v-model="selectedNodeLabel" class="flow-editor-properties__input" aria-label="节点文案" @input="updateNodeLabel" />
        <el-select v-model="selectedNodeShape" class="flow-editor-properties__select" aria-label="节点形状" @change="updateNodeShape">
          <el-option
            v-for="item in nodeShapeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.value === 'image' && !selectedNodeImageUrl"
          />
        </el-select>
        <el-upload
          class="flow-editor-property-upload"
          accept="image/png,image/jpeg,image/webp,image/gif"
          :show-file-list="false"
          :before-upload="replaceSelectedNodeImage"
        >
          <span class="flow-editor-property-upload__button">
            <el-icon><Upload /></el-icon>
            <span>{{ selectedNodeImageUrl ? '替换图片' : '上传图片' }}</span>
          </span>
        </el-upload>
      </template>
      <template v-else>
        <span class="flow-editor-properties__title">连线</span>
        <el-input v-model="selectedEdgeLabel" class="flow-editor-properties__input" aria-label="连线文案" placeholder="输入连线文案" @input="updateEdgeLabel" />
        <el-select v-model="selectedEdgeType" class="flow-editor-properties__select" aria-label="连线类型" @change="updateEdgeStyle">
          <el-option v-for="item in edgeTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <label class="flow-editor-color">
          <span>颜色</span>
          <input v-model="selectedEdgeColor" type="color" aria-label="连线颜色" @input="updateEdgeStyle" />
        </label>
      </template>
    </div>
    <div
      ref="viewportRef"
      class="flow-editor-viewport"
      :style="{ height: height + 'px' }"
      @dragover.prevent
      @drop="handleDrop"
    >
      <div ref="containerRef" class="flow-editor-container"></div>
      <div v-if="!nodes.length" class="flow-editor-empty"><el-empty description="拖入节点开始绘图" /></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Graph } from '@antv/x6'
import { ElMessage } from 'element-plus'
import type { UploadRawFile } from 'element-plus'
import { Delete, DeleteFilled, Download, Picture, Plus, Upload, ZoomIn, ZoomOut } from '@element-plus/icons-vue'
import { canApplyNodeImage, getFlowEditorModel, getNodeAttrs, nodeShapeOptions } from './flowEditorNode.js'

/** 注册统一的 SVG 节点结构，使节点可以原位切换轮廓或显示上传图片。 */
Graph.registerNode('base-flow-editor-node', {
  inherit: 'rect',
  markup: [
    { tagName: 'path', selector: 'body' },
    { tagName: 'image', selector: 'nodeImage' },
    { tagName: 'text', selector: 'label' },
  ],
}, true)

interface editorNode {
  id: string
  label: string
  x?: number
  y?: number
  width?: number
  height?: number
  type?: string
  shape?: nodeShape
  imageUrl?: string
  data?: Record<string, unknown>
}

interface editorEdge {
  id?: string
  source: string | { cell: string; port?: string }
  target: string | { cell: string; port?: string }
  label?: string
  type?: edgeType
  color?: string
}

type edgeType = 'solid' | 'dashed' | 'dotted' | 'bold'
/** 节点形状类型，图片形状需要同时提供 imageUrl。 */
type nodeShape = 'rect' | 'rounded' | 'ellipse' | 'diamond' | 'image'

const props = withDefaults(defineProps<{
  nodes?: editorNode[]
  edges?: editorEdge[]
  height?: number
}>(), {
  nodes: () => [],
  edges: () => [],
  height: 520,
})

const emit = defineEmits<{
  (event: 'update:nodes', value: editorNode[]): void
  (event: 'update:edges', value: editorEdge[]): void
  (event: 'edge-connected', value: editorEdge): void
}>()

const nodeTypes = [
  { type: 'start', label: '开始', icon: Plus },
  { type: 'process', label: '处理', icon: Plus },
  { type: 'end', label: '结束', icon: Plus },
]
/** 连线类型枚举，分别对应实线、虚线、点线和粗线。 */
const edgeTypeOptions = [
  { value: 'solid' as edgeType, label: '实线' },
  { value: 'dashed' as edgeType, label: '虚线' },
  { value: 'dotted' as edgeType, label: '点线' },
  { value: 'bold' as edgeType, label: '粗线' },
]
const containerRef = ref<HTMLElement>()
const graphRef = ref<Graph | null>(null)
const selectedCellId = ref('')
const selectedCellType = ref<'node' | 'edge'>('node')
const selectedNodeLabel = ref('')
const selectedNodeShape = ref<nodeShape>('rounded')
const selectedNodeImageUrl = ref('')
const selectedEdgeLabel = ref('')
const selectedEdgeType = ref<edgeType>('solid')
const selectedEdgeColor = ref('#7b8b9a')
let resizeObserver: ResizeObserver | null = null
let lastModel = ''
let nodeSequence = 1

/** 获取节点类型对应的显示颜色。 */
function getNodeStyle(type = 'process') {
  if (type === 'start') return { fill: '#edf8f2', stroke: '#36a269', text: '#1f7148' }
  if (type === 'end') return { fill: '#fef0f0', stroke: '#d94a4a', text: '#a52727' }
  if (type === 'image') return { fill: '#ffffff', stroke: '#667085', text: '#344054' }
  return { fill: '#ecf5ff', stroke: '#168bff', text: '#0958a8' }
}

/** 生成节点端口配置，支持鼠标和触控从端口拖拽连线。 */
function getPorts() {
  const groups = ['top', 'right', 'bottom', 'left'].reduce<Record<string, unknown>>((result, position) => {
    result[position] = {
      position,
      attrs: { circle: { r: 5, magnet: true, stroke: '#23764d', strokeWidth: 2, fill: '#ffffff' } },
    }
    return result
  }, {})
  return { groups, items: Object.keys(groups).map((group) => ({ id: group, group })) }
}

/** 将业务节点转换成 X6 节点配置。 */
function createNodeCell(node: editorNode, index: number) {
  const style = getNodeStyle(node.type)
  const shape = (node.shape || node.data?.nodeShape || 'rounded') as nodeShape
  const imageUrl = String(node.imageUrl || node.data?.imageUrl || '')
  const data = { ...node.data }
  delete data.imageUrl
  const width = node.width ?? 160
  const height = node.height ?? (shape === 'image' ? 120 : 60)
  return {
    id: node.id,
    shape: 'base-flow-editor-node',
    x: node.x ?? 80 + (index % 3) * 220,
    y: node.y ?? 80 + Math.floor(index / 3) * 140,
    width,
    height,
    data: { ...data, type: node.type || 'process', nodeShape: shape },
    ports: getPorts(),
    attrs: getNodeAttrs({ shape, imageUrl, label: node.label, width, height, style }),
  }
}

/** 根据连线类型和颜色生成 X6 线条样式。 */
function getEdgeLineStyle(edge: Pick<editorEdge, 'type' | 'color'>) {
  const type = edge.type || 'solid'
  return {
    stroke: edge.color || '#7b8b9a',
    strokeWidth: type === 'bold' ? 4 : 1.5,
    strokeDasharray: type === 'dashed' ? '8 5' : type === 'dotted' ? '2 5' : undefined,
    targetMarker: { name: 'block', width: 8, height: 6 },
  }
}

/** 将业务连线转换成 X6 连线配置。 */
function createEdgeCell(edge: editorEdge, index: number) {
  const data = (edge as editorEdge & { data?: Record<string, any> }).data || {}
  const type = edge.type || data.type || 'solid'
  const color = edge.color || data.color || '#7b8b9a'
  const label = edge.label || data.label || ''
  return {
    id: edge.id || 'editor-edge-' + index,
    shape: 'edge',
    source: edge.source,
    target: edge.target,
    data: { label, type, color },
    router: { name: 'manhattan' },
    connector: { name: 'rounded', args: { radius: 8 } },
    attrs: { line: getEdgeLineStyle({ type, color }) },
    labels: label ? [{ attrs: { label: { text: label, fill: color, fontSize: 12 } } }] : [],
  }
}

/** 从画布当前状态同步节点和边到 v-model。 */
function syncModel() {
  if (!graphRef.value) return
  const { nodes, edges } = getFlowEditorModel(graphRef.value) as { nodes: editorNode[]; edges: editorEdge[] }
  lastModel = JSON.stringify({ nodes, edges })
  emit('update:nodes', nodes)
  emit('update:edges', edges)
}

/** 创建 X6 画布并启用节点移动、选中、连线和触控平移。 */
function createGraph() {
  if (!containerRef.value) return null
  const graph = new Graph({
    container: containerRef.value,
    width: Math.max(containerRef.value.clientWidth, 360),
    height: props.height,
    grid: { visible: true, size: 10, type: 'dot', args: { color: '#e8ebef', thickness: 1 } },
    background: { color: '#ffffff' },
    panning: { enabled: true },
    interacting: { nodeMovable: true, edgeMovable: true },
    selecting: { enabled: true, multiple: false, rubberband: false },
    keyboard: { enabled: true },
    mousewheel: { enabled: true, modifiers: ['ctrl', 'meta'] },
    connecting: {
      allowBlank: false,
      allowLoop: false,
      allowMulti: true,
      allowNode: true,
      allowPort: true,
      highlight: true,
      snap: true,
      anchor: 'center',
      connectionPoint: 'boundary',
      router: { name: 'manhattan' },
      connector: { name: 'rounded', args: { radius: 8 } },
      validateConnection: ({ sourceCell, targetCell }: { sourceCell: any; targetCell: any }) =>
        Boolean(sourceCell && targetCell && sourceCell.id !== targetCell.id),
    },
  } as any)
  graph.on('cell:selected', ({ cell }: { cell: any }) => setSelectedCell(cell))
  graph.on('node:click', ({ node }: { node: any }) => setSelectedCell(node))
  graph.on('edge:click', ({ edge }: { edge: any }) => setSelectedCell(edge))
  graph.on('blank:click', clearSelectedCell)
  graph.on('node:moved', syncModel)
  graph.on('edge:connected', ({ edge }: { edge: any }) => {
    edge.setAttrs({ line: getEdgeLineStyle({ type: 'solid', color: selectedEdgeColor.value }) })
    edge.setData({ label: '', type: 'solid', color: selectedEdgeColor.value })
    emit('edge-connected', edge.toJSON() as editorEdge)
    syncModel()
  })
  graph.on('edge:removed', syncModel)
  graph.bindKey(['delete', 'backspace'], deleteSelected)
  return graph
}

/** 更新当前选中项的属性面板，区分节点和连线编辑字段。 */
function setSelectedCell(cell: any) {
  selectedCellId.value = cell.id
  selectedCellType.value = cell.isEdge?.() ? 'edge' : 'node'
  if (selectedCellType.value === 'node') {
    const data = cell.getData?.() || {}
    selectedNodeLabel.value = String(cell.getAttrByPath?.('label/text') || '')
    selectedNodeShape.value = (data.nodeShape || 'rounded') as nodeShape
    selectedNodeImageUrl.value = String(cell.getAttrByPath?.('nodeImage/xlinkHref') || '')
    return
  }
  const data = cell.getData?.() || {}
  const line = cell.getAttrByPath?.('line') || {}
  selectedEdgeLabel.value = String(data.label || cell.getLabels?.()?.[0]?.attrs?.label?.text || '')
  selectedEdgeType.value = (data.type || getEdgeTypeFromLine(line)) as edgeType
  selectedEdgeColor.value = String(data.color || line.stroke || '#7b8b9a')
}

/** 从 X6 线条属性反推当前连线类型。 */
function getEdgeTypeFromLine(line: Record<string, any>): edgeType {
  if (line.strokeWidth >= 4) return 'bold'
  if (line.strokeDasharray === '8 5') return 'dashed'
  if (line.strokeDasharray === '2 5') return 'dotted'
  return 'solid'
}

/** 清除属性面板当前选中项。 */
function clearSelectedCell() {
  selectedCellId.value = ''
  selectedNodeLabel.value = ''
  selectedNodeShape.value = 'rounded'
  selectedNodeImageUrl.value = ''
  selectedEdgeLabel.value = ''
}

/** 修改选中节点的显示文案并同步 v-model。 */
function updateNodeLabel(value: string | number) {
  if (!graphRef.value || selectedCellType.value !== 'node') return
  graphRef.value.getCellById(selectedCellId.value)?.setAttrByPath('label/text', String(value))
  syncModel()
}

/** 修改选中节点的轮廓形状并保留已有连线。 */
function updateNodeShape(value: nodeShape) {
  if (!graphRef.value || selectedCellType.value !== 'node') return
  const node = graphRef.value.getCellById(selectedCellId.value)
  if (!node || !node.isNode()) return
  const data = node.getData() || {}
  const size = node.getSize()
  const type = String(data.type || 'process')
  selectedNodeShape.value = value
  node.setData({ ...data, nodeShape: value })
  node.setAttrs(getNodeAttrs({
    shape: value,
    imageUrl: selectedNodeImageUrl.value,
    label: selectedNodeLabel.value,
    width: size.width,
    height: size.height,
    style: getNodeStyle(type),
  }))
  syncModel()
}

/** 校验图片节点文件类型和大小。 */
function validateImageFile(file: UploadRawFile) {
  const imageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
  if (!imageTypes.includes(file.type)) {
    ElMessage.error('仅支持 PNG、JPEG、WebP、GIF 图片')
    return false
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  return true
}

/** 将本地图片读取为可随 JSON 保存的数据地址。 */
function readImageFile(file: UploadRawFile) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(file)
  })
}

/** 从图片文件名生成节点默认文案。 */
function getImageNodeLabel(file: UploadRawFile) {
  return file.name.replace(/\.[^.]+$/, '') || '图片节点'
}

/** 上传图片并在画布中创建新的图片节点。 */
async function addImageNode(file: UploadRawFile) {
  if (!validateImageFile(file)) return false
  try {
    const imageUrl = await readImageFile(file)
    addNode('image', undefined, {
      label: getImageNodeLabel(file),
      shape: 'image',
      imageUrl,
      width: 160,
      height: 120,
    })
  } catch {
    ElMessage.error('图片读取失败，请重新选择')
  }
  return false
}

/** 上传图片并替换当前选中节点的内容。 */
async function replaceSelectedNodeImage(file: UploadRawFile) {
  if (!validateImageFile(file) || !graphRef.value || selectedCellType.value !== 'node') return false
  const uploadGraph = graphRef.value
  const node = uploadGraph.getCellById(selectedCellId.value)
  if (!node || !node.isNode()) return false
  try {
    const imageUrl = await readImageFile(file)
    if (!canApplyNodeImage(graphRef.value, uploadGraph, selectedCellId.value, selectedCellType.value, node)) return false
    const data = node.getData() || {}
    const size = node.getSize()
    const width = Math.max(size.width, 160)
    const height = Math.max(size.height, 120)
    const label = String(node.getAttrByPath('label/text') || getImageNodeLabel(file))
    selectedNodeShape.value = 'image'
    selectedNodeImageUrl.value = imageUrl
    selectedNodeLabel.value = label
    node.resize(width, height)
    delete data.imageUrl
    node.setData({ ...data, nodeShape: 'image' })
    node.setAttrs(getNodeAttrs({
      shape: 'image',
      imageUrl,
      label,
      width,
      height,
      style: getNodeStyle(String(data.type || 'image')),
    }))
    syncModel()
  } catch {
    ElMessage.error('图片读取失败，请重新选择')
  }
  return false
}

/** 修改选中连线的显示文案并同步 v-model。 */
function updateEdgeLabel(value: string | number) {
  if (!graphRef.value || selectedCellType.value !== 'edge') return
  const edge = graphRef.value.getCellById(selectedCellId.value)
  if (!edge || !edge.isEdge()) return
  const label = String(value)
  edge.setData({ ...(edge.getData() || {}), label })
  edge.setLabels(label ? [{ attrs: { label: { text: label, fill: selectedEdgeColor.value, fontSize: 12 } } }] : [])
  syncModel()
}

/** 修改选中连线的类型和颜色，并同步 v-model。 */
function updateEdgeStyle() {
  if (!graphRef.value || selectedCellType.value !== 'edge') return
  const edge = graphRef.value.getCellById(selectedCellId.value)
  if (!edge || !edge.isEdge()) return
  edge.setData({ ...(edge.getData() || {}), type: selectedEdgeType.value, color: selectedEdgeColor.value })
  edge.setAttrs({ line: getEdgeLineStyle({ type: selectedEdgeType.value, color: selectedEdgeColor.value }) })
  if (selectedEdgeLabel.value) {
    edge.setLabels([{ attrs: { label: { text: selectedEdgeLabel.value, fill: selectedEdgeColor.value, fontSize: 12 } } }])
  }
  syncModel()
}

/** 销毁旧画布，避免重复初始化和内存泄漏。 */
function destroyGraph() {
  graphRef.value?.dispose()
  graphRef.value = null
  selectedCellId.value = ''
  if (containerRef.value) containerRef.value.innerHTML = ''
}

/** 判断外部模型是否真正发生变化，避免 v-model 回写触发重复重绘。 */
function shouldRender() {
  return JSON.stringify({ nodes: props.nodes, edges: props.edges }) !== lastModel
}

/** 根据 v-model 数据初始化画布。 */
async function renderGraph() {
  await nextTick()
  if (!shouldRender() && graphRef.value) return
  destroyGraph()
  const graph = createGraph()
  if (!graph) return
  graph.fromJSON({ cells: [...props.nodes.map(createNodeCell), ...props.edges.map(createEdgeCell)] })
  graphRef.value = markRaw(graph)
  lastModel = JSON.stringify({ nodes: props.nodes, edges: props.edges })
}

/** 从工具栏、手机点击或图片上传添加节点。 */
function addNode(type = 'process', point?: { x: number; y: number }, config: Partial<editorNode> = {}) {
  if (!graphRef.value) return
  const id = 'editor-node-' + Date.now() + '-' + nodeSequence++
  const node = graphRef.value.addNode(createNodeCell({
    id,
    label: config.label || (type === 'start' ? '开始' : type === 'end' ? '结束' : '处理节点'),
    type: config.type || type,
    shape: config.shape || 'rounded',
    imageUrl: config.imageUrl,
    width: config.width,
    height: config.height,
    x: point?.x ?? 80 + (nodeSequence % 3) * 180,
    y: point?.y ?? 80 + (nodeSequence % 4) * 100,
  }, 0))
  graphRef.value.cleanSelection()
  graphRef.value.select(node)
  selectedCellId.value = node.id
  syncModel()
}

/** 记录拖入画布的节点类型。 */
function handleDragStart(event: DragEvent, type: string) {
  event.dataTransfer?.setData('text/plain', type)
}

/** 将拖入节点转换为画布坐标并创建节点。 */
function handleDrop(event: DragEvent) {
  if (!graphRef.value) return
  const type = event.dataTransfer?.getData('text/plain') || 'process'
  const point = graphRef.value.clientToLocal(event.clientX, event.clientY)
  addNode(type, point)
}

/** 删除当前选中的节点或连线。 */
function deleteSelected() {
  if (!graphRef.value || !selectedCellId.value) return
  graphRef.value.removeCell(selectedCellId.value)
  selectedCellId.value = ''
  syncModel()
}

/** 清空整个画布并同步空数据。 */
function clearCanvas() {
  graphRef.value?.clearCells()
  selectedCellId.value = ''
  syncModel()
}

/** 放大画布。 */
function zoomIn() { graphRef.value?.zoom(0.1) }

/** 缩小画布。 */
function zoomOut() { graphRef.value?.zoom(-0.1) }

/** 将当前节点和连线导出为 JSON 文件。 */
function exportJson() {
  if (!graphRef.value) return
  const model = getFlowEditorModel(graphRef.value)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(model, null, 2)], { type: 'application/json' }))
  link.download = 'flow-editor.json'
  link.click()
  URL.revokeObjectURL(link.href)
}

/** 监听画布尺寸变化，保持 X6 视口与容器同步。 */
function resizeGraph() {
  if (!graphRef.value || !containerRef.value) return
  graphRef.value.resize(Math.max(containerRef.value.clientWidth, 360), props.height)
}

watch(() => [props.nodes, props.edges, props.height], renderGraph, { deep: true })

onMounted(() => {
  renderGraph()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(resizeGraph)
    resizeObserver.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  destroyGraph()
})

defineExpose({ graphRef, addNode, deleteSelected, clearCanvas, exportJson })
</script>

<style lang="scss" scoped>
.base-flow-editor {
  width: 100%;
  overflow: hidden;
  border: 1px solid #dfe3e8;
  background: #ffffff;
}

.flow-editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 6px 10px;
  border-bottom: 1px solid #e5e7eb;
}

.flow-editor-palette,
.flow-editor-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.flow-editor-palette__item {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  margin-right: 6px;
  padding: 0 9px;
  border: 1px solid #d8e1e8;
  border-radius: 5px;
  color: #344054;
  background: #ffffff;
  cursor: grab;
}

.flow-editor-palette__item:hover,
.flow-editor-palette__item:focus-visible {
  color: #23764d;
  border-color: #23764d;
  outline: none;
}

.flow-editor-palette__item .el-icon {
  margin-right: 4px;
}

.flow-editor-image-upload {
  display: inline-flex;
}

.flow-editor-image-upload :deep(.el-upload) {
  display: block;
}

.flow-editor-image-upload .flow-editor-palette__item {
  margin-right: 0;
}

.flow-editor-actions .el-button {
  min-width: 40px;
  min-height: 36px;
  margin-left: 4px;
}

.flow-editor-properties {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 6px 10px;
  border-bottom: 1px solid #e5e7eb;
  background: #f7f9fc;
}

.flow-editor-properties__title {
  flex: none;
  margin-right: 10px;
  color: #344054;
  font-size: 13px;
  font-weight: 600;
}

.flow-editor-properties__input {
  width: 240px;
  margin-right: 8px;
}

.flow-editor-properties__select {
  width: 120px;
  margin-right: 8px;
}

.flow-editor-property-upload {
  flex: none;
}

.flow-editor-property-upload__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 0 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  color: #606266;
  background: #ffffff;
}

.flow-editor-property-upload__button:hover {
  color: #23764d;
  border-color: #23764d;
}

.flow-editor-property-upload .el-icon {
  margin-right: 4px;
}

.flow-editor-color {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  color: #52606d;
  font-size: 13px;
}

.flow-editor-color span {
  margin-right: 6px;
}

.flow-editor-color input {
  width: 44px;
  height: 32px;
  padding: 2px;
  border: 1px solid #d8e1e8;
  border-radius: 4px;
  background: #ffffff;
  cursor: pointer;
}

.flow-editor-viewport {
  position: relative;
  width: 100%;
  overflow: auto;
  touch-action: none;
}

.flow-editor-container {
  width: 100%;
  min-width: 360px;
  min-height: 100%;
}

.flow-editor-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

@media (max-width: 767px) {
  .flow-editor-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .flow-editor-palette {
    margin-bottom: 4px;
  }

  .flow-editor-palette__item {
    flex: 1 1 0;
    justify-content: center;
    min-height: 40px;
    margin-right: 4px;
  }

  .flow-editor-palette__item:last-child {
    margin-right: 0;
  }

  .flow-editor-image-upload {
    flex: 1 1 0;
  }

  .flow-editor-image-upload :deep(.el-upload),
  .flow-editor-image-upload .flow-editor-palette__item {
    width: 100%;
  }

  .flow-editor-actions {
    justify-content: flex-end;
    flex-wrap: nowrap;
  }

  .flow-editor-actions .el-button {
    flex: none;
    width: calc((100% - 16px) / 5) !important;
    min-width: calc((100% - 16px) / 5) !important;
    max-width: calc((100% - 16px) / 5);
    margin-left: 0;
    padding: 0;
  }

  .flow-editor-actions .el-button + .el-button {
    margin-left: 4px;
  }

  .flow-editor-properties {
    align-items: stretch;
    flex-direction: column;
  }

  .flow-editor-properties__title {
    margin: 0 0 6px;
  }

  .flow-editor-properties__input,
  .flow-editor-properties__select {
    width: 100%;
    margin: 0 0 6px;
  }

  .flow-editor-property-upload,
  .flow-editor-property-upload :deep(.el-upload),
  .flow-editor-property-upload__button {
    width: 100%;
  }

  .flow-editor-color {
    justify-content: space-between;
  }
}
</style>
