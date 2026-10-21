<template>
  <div>
    <ExampleBlock title="BasePrint" tag="水印打印" :code="printCode">
      <div class="tool-actions">
        <el-input v-model="watermarkText" class="watermark-input" aria-label="打印水印文字" placeholder="请输入水印文字" />
        <BaseButton type="primary" :icon="Printer" @click="printContract">打印示例</BaseButton>
      </div>
      <BasePrint ref="printRef" file-name="合同打印示例" :watermark="watermarkText">
        <div class="contract-print-demo">
          <h2 class="print-main-title">年度设备采购合同</h2>
          <div class="print-form">
            <div class="print-form-row">
              <div class="print-form-item-50"><strong class="print-form-item-header">合同编号</strong><span class="print-form-item-cell">HT-2026-001</span></div>
              <div class="print-form-item-50"><strong class="print-form-item-header">甲方</strong><span class="print-form-item-cell">上海燃气有限公司</span></div>
            </div>
            <div class="print-form-row">
              <div class="print-form-item-100"><strong class="print-form-item-header">合同金额</strong><span class="print-form-item-cell">人民币 120,000.00 元</span></div>
            </div>
          </div>
        </div>
      </BasePrint>
    </ExampleBlock>

    <ExampleBlock title="BaseFilePreviewLauncher" tag="配置化文件预览" :code="previewCode">
      <div class="preview-actions">
        <el-radio-group v-model="previewMode" aria-label="选择文件预览方式">
          <el-radio-button label="page">独立页面</el-radio-button>
          <el-radio-button label="image">图片弹窗</el-radio-button>
          <el-radio-button label="iframe">iframe 弹窗</el-radio-button>
        </el-radio-group>
        <BaseButton type="primary" :icon="View" @click="openFilePreview">预览文件</BaseButton>
      </div>
      <div class="file-preview-demo">
        <BaseFilePreview
          :src="previewFile"
          file-name="合同说明.txt"
          mime-type="text/plain"
          :watermark="watermarkText"
        />
      </div>
      <BaseFilePreviewLauncher ref="previewLauncherRef" :mode="previewMode" />
    </ExampleBlock>

    <ExampleBlock title="BaseFlowchart" tag="流程图" :code="flowchartCode">
      <BaseFlowchart :nodes="flowNodes" :edges="flowEdges" :height="560" />
    </ExampleBlock>

    <ExampleBlock title="BaseFlowEditor" tag="拖拽连线编辑" :code="flowEditorCode">
      <div class="flow-editor-example-actions">
        <BaseButton type="primary" @click="addEditorNode">新增节点</BaseButton>
        <BaseButton type="default" @click="clearEditor">清空画布</BaseButton>
        <BaseButton type="default" @click="exportEditor">导出 JSON</BaseButton>
      </div>
      <BaseFlowEditor ref="editorRef" v-model:nodes="editorNodes" v-model:edges="editorEdges" :height="520" />
      <pre class="flow-editor-json">{{ editorJson }}</pre>
    </ExampleBlock>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Printer, View } from '@element-plus/icons-vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseFilePreview from '@/components/BaseFilePreview/index.vue'
import BaseFilePreviewLauncher from '@/components/BaseFilePreviewLauncher/index.vue'
import BaseFlowchart from '@/components/BaseFlowchart/index.vue'
import BaseFlowEditor from '@/components/BaseFlowEditor/index.vue'
import BasePrint from '@/components/BasePrint/index.vue'
import logoUrl from '@/assets/logo.png'
import ExampleBlock from '../ExampleBlock.vue'

const printRef = ref<InstanceType<typeof BasePrint>>()
const previewLauncherRef = ref<InstanceType<typeof BaseFilePreviewLauncher>>()
const watermarkText = ref('上海燃气 内部资料')
/** 文件预览方式：page 为独立页面，image 为图片弹窗，iframe 为内嵌页面弹窗。 */
type filePreviewMode = 'page' | 'image' | 'iframe'
const previewMode = ref<filePreviewMode>('page')
type flowStatus = 'pending' | 'active' | 'completed' | 'rejected'
const previewFile = new Blob([
  '合同文件预览示例\n\n本组件支持 PDF、Word、Excel、图片、视频和文本文件预览。\n打印时可以叠加自定义重复水印。',
], { type: 'text/plain' })

/** 按当前配置打开文件预览。 */
function openFilePreview(): void {
  previewLauncherRef.value?.open({
    src: logoUrl,
    fileName: '组件标识.png',
    mimeType: 'image/png',
    title: '组件标识',
  })
}
const flowNodes = ref<Array<{ id: string; label: string; status: flowStatus }>>([
  { id: 'draft', label: '经办人发起', status: 'completed' },
  { id: 'department', label: '部门负责人审批', status: 'completed' },
  { id: 'legal', label: '法务审核', status: 'active' },
  { id: 'manager', label: '分管领导审批', status: 'pending' },
  { id: 'archive', label: '合同归档', status: 'pending' },
])
const flowEdges = ref<Array<{ source: string; target: string; status: flowStatus; label?: string }>>([
  { source: 'draft', target: 'department', status: 'completed' },
  { source: 'department', target: 'legal', status: 'completed' },
  { source: 'legal', target: 'manager', status: 'active', label: '审批中' },
  { source: 'manager', target: 'archive', status: 'pending' },
])
/** 编辑器节点形状，图片形状需要同时提供图片地址。 */
type editorNodeShape = 'rect' | 'rounded' | 'ellipse' | 'diamond' | 'image'
/** 编辑器示例节点数据。 */
interface editorNodeItem {
  id: string
  label: string
  type: string
  shape: editorNodeShape
  x: number
  y: number
  width?: number
  height?: number
  imageUrl?: string
}
const editorRef = ref<InstanceType<typeof BaseFlowEditor>>()
const editorNodes = ref<editorNodeItem[]>([
  { id: 'start', label: '开始', type: 'start', shape: 'ellipse', x: 80, y: 160 },
  { id: 'review', label: '审核', type: 'process', shape: 'rounded', x: 300, y: 160 },
  { id: 'end', label: '结束', type: 'end', shape: 'diamond', x: 520, y: 160 },
  {
    id: 'image',
    label: '公司标识',
    type: 'image',
    shape: 'image',
    imageUrl: logoUrl,
    x: 740,
    y: 130,
    width: 160,
    height: 120,
  },
])
const editorEdges = ref<Array<{
  id: string
  source: { cell: string; port: string }
  target: { cell: string; port: string }
  label: string
  type: 'solid' | 'dashed' | 'dotted' | 'bold'
  color: string
}>>([
  {
    id: 'start-review',
    source: { cell: 'start', port: 'right' },
    target: { cell: 'review', port: 'left' },
    label: '提交',
    type: 'solid',
    color: '#23764d',
  },
  {
    id: 'review-end',
    source: { cell: 'review', port: 'right' },
    target: { cell: 'end', port: 'left' },
    label: '通过',
    type: 'dashed',
    color: '#168bff',
  },
  {
    id: 'end-image',
    source: { cell: 'end', port: 'right' },
    target: { cell: 'image', port: 'left' },
    label: '归档',
    type: 'dotted',
    color: '#667085',
  },
])

/** 新增一个处理节点，手机端点击按钮也可以完成创建。 */
function addEditorNode() {
  editorRef.value?.addNode('process')
}

/** 清空编辑器画布及其双向绑定数据。 */
function clearEditor() {
  editorRef.value?.clearCanvas()
}

/** 调用编辑器导出当前节点和连线 JSON。 */
function exportEditor() {
  editorRef.value?.exportJson()
}

/** 将当前编辑器数据格式化展示，便于示例中查看同步结果。 */
const editorJson = computed(() => JSON.stringify({ nodes: editorNodes.value, edges: editorEdges.value }, null, 2))

const printCode = `<template>
  <BasePrint ref="printRef" :watermark="watermarkText">
    <div>待打印内容</div>
  </BasePrint>
  <BaseButton @click="printContract">打印</BaseButton>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BasePrint from '@/components/BasePrint/index.vue'

const printRef = ref<InstanceType<typeof BasePrint>>()
const watermarkText = ref('内部资料')

/** 调用打印组件输出当前内容。 */
function printContract(): void {
  printRef.value?.print({ isAllStyle: true })
}
<\/script>`
const previewCode = `<template>
  <el-radio-group v-model="previewMode">
    <el-radio-button label="page">独立页面</el-radio-button>
    <el-radio-button label="image">图片弹窗</el-radio-button>
    <el-radio-button label="iframe">iframe 弹窗</el-radio-button>
  </el-radio-group>
  <BaseButton @click="openFilePreview">预览文件</BaseButton>
  <BaseFilePreviewLauncher ref="previewLauncherRef" :mode="previewMode" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseFilePreviewLauncher from '@/components/BaseFilePreviewLauncher/index.vue'
import logoUrl from '@/assets/logo.png'

/** 文件预览方式：page 为独立页面，image 为图片弹窗，iframe 为内嵌页面弹窗。 */
type filePreviewMode = 'page' | 'image' | 'iframe'
const previewMode = ref<filePreviewMode>('page')
const previewLauncherRef = ref<InstanceType<typeof BaseFilePreviewLauncher>>()

/** 按当前配置打开文件预览。 */
function openFilePreview(): void {
  previewLauncherRef.value?.open({
    src: logoUrl,
    fileName: '组件标识.png',
    mimeType: 'image/png',
    title: '组件标识',
  })
}
<\/script>`
const flowchartCode = `<template>
  <BaseFlowchart :nodes="flowNodes" :edges="flowEdges" :height="560" />
</template>

<script setup>
import { ref } from 'vue'
import BaseFlowchart from '@/components/BaseFlowchart/index.vue'

const flowNodes = ref([
  { id: 'draft', label: '经办人发起', status: 'completed' },
  { id: 'legal', label: '法务审核', status: 'active' },
  { id: 'archive', label: '合同归档', status: 'pending' },
])
const flowEdges = ref([
  { source: 'draft', target: 'legal', status: 'completed' },
  { source: 'legal', target: 'archive', status: 'active', label: '审批中' },
])
<\/script>`

const flowEditorCode = `<template>
  <BaseFlowEditor v-model:nodes="nodes" v-model:edges="edges" :height="520" />
</template>

<script setup>
import { ref } from 'vue'
import BaseFlowEditor from '@/components/BaseFlowEditor/index.vue'
import imageUrl from '@/assets/logo.png'

const nodes = ref([
  { id: 'start', label: '开始', type: 'start', shape: 'ellipse', x: 80, y: 160 },
  { id: 'review', label: '审核', type: 'process', shape: 'rounded', x: 300, y: 160 },
  { id: 'end', label: '结束', type: 'end', shape: 'diamond', x: 520, y: 160 },
  {
    id: 'image',
    label: '公司标识',
    type: 'image',
    shape: 'image',
    imageUrl,
    x: 740,
    y: 130,
    width: 160,
    height: 120,
  },
])
const edges = ref([
  {
    id: 'start-review',
    source: { cell: 'start', port: 'right' },
    target: { cell: 'review', port: 'left' },
    label: '提交',
    type: 'solid',
    color: '#23764d',
  },
  {
    id: 'review-end',
    source: { cell: 'review', port: 'right' },
    target: { cell: 'end', port: 'left' },
    label: '通过',
    type: 'dashed',
    color: '#168bff',
  },
  {
    id: 'end-image',
    source: { cell: 'end', port: 'right' },
    target: { cell: 'image', port: 'left' },
    label: '归档',
    type: 'dotted',
    color: '#667085',
  },
])
<\/script>`

/** 调用打印组件输出合同示例。 */
function printContract(): void {
  printRef.value?.print({ isAllStyle: true })
}
</script>

<style lang="scss" scoped>
.tool-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.watermark-input {
  width: 280px;
  margin-right: 12px;
  margin-bottom: 8px;
}

.tool-actions :deep(.el-button) {
  margin-bottom: 8px;
}

.contract-print-demo {
  padding: 24px;
  color: #303133;
  background-color: #fff;
  border: 1px solid #dcdfe6;
}

.contract-print-demo h2 {
  margin: 0 0 20px;
  font-size: 20px;
  text-align: center;
}

.preview-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.preview-actions :deep(.el-button) {
  margin-right: 8px;
  margin-bottom: 8px;
}

.preview-actions :deep(.el-radio-group) {
  margin-right: 8px;
  margin-bottom: 8px;
}

.contract-row {
  display: flex;
  min-height: 44px;
  border-top: 1px solid #dcdfe6;
  border-right: 1px solid #dcdfe6;
}

.contract-row:last-child {
  border-bottom: 1px solid #dcdfe6;
}

.contract-row strong,
.contract-row span {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-left: 1px solid #dcdfe6;
  box-sizing: border-box;
}

.contract-row strong {
  width: 140px;
  background-color: #f5f7fa;
}

.contract-row span {
  flex: 1;
}

.file-preview-demo {
  height: 620px;
}

.flow-editor-example-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.flow-editor-example-actions :deep(.el-button) {
  margin-right: 8px;
  margin-bottom: 8px;
}

.flow-editor-json {
  max-height: 180px;
  margin: 12px 0 0;
  padding: 12px;
  overflow: auto;
  color: #52606d;
  background: #f7f9fc;
  border: 1px solid #e4e7ec;
  font-family: Consolas, 'Courier New', monospace;
  font-size: 12px;
  line-height: 18px;
  white-space: pre;
}

@media (max-width: 768px) {
  .watermark-input {
    width: 100%;
    margin-right: 0;
  }

  .flow-editor-example-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .flow-editor-example-actions :deep(.el-button) {
    width: 100%;
    margin-right: 0;
  }

  .preview-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .preview-actions :deep(.el-button) {
    width: 100%;
    margin-right: 0;
  }

  .preview-actions :deep(.el-radio-group) {
    width: 100%;
    margin-right: 0;
  }

  .preview-actions :deep(.el-radio-button) {
    flex: 1;
  }

  .preview-actions :deep(.el-radio-button__inner) {
    width: 100%;
  }
}
</style>
