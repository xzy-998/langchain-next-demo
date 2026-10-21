<template>
  <div
    ref="previewRootRef"
    class="base-file-preview"
    :class="['preview-' + previewType, { 'mobile-preview': isMobilePreview }]"
  >
    <div class="preview-toolbar no-print">
      <div class="toolbar-left">
        <el-tooltip v-if="showBack" content="返回" placement="bottom">
          <el-button class="toolbar-button" text aria-label="返回上一页" @click="backPage">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <div class="preview-title" :title="displayFileName">{{ displayFileName }}</div>
      </div>

      <div class="toolbar-center">
        <el-tooltip v-if="!isMobilePreview" content="缩小" placement="bottom">
          <el-button class="toolbar-button" text aria-label="缩小文件" :disabled="loading" @click="zoomOut">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
        </el-tooltip>
        <span v-if="!isMobilePreview" class="scale-text">{{ scaleText }}</span>
        <el-tooltip v-if="!isMobilePreview" content="放大" placement="bottom">
          <el-button class="toolbar-button" text aria-label="放大文件" :disabled="loading" @click="zoomIn">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
        </el-tooltip>
        <span v-if="!isMobilePreview" class="toolbar-divider"></span>
        <el-tooltip v-if="!isMobilePreview" content="旋转" placement="bottom">
          <el-button class="toolbar-button" text aria-label="旋转文件" :disabled="loading" @click="rotateFile">
            <el-icon><RefreshRight /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="!isMobilePreview" content="重置视图" placement="bottom">
          <el-button class="toolbar-button" text aria-label="重置文件视图" :disabled="loading" @click="resetView">
            <el-icon><FullScreen /></el-icon>
          </el-button>
        </el-tooltip>
      </div>

      <div class="toolbar-right">
        <el-tooltip v-if="isMobilePreview" content="旋转" placement="bottom">
          <el-button class="toolbar-button" text aria-label="旋转文件" :disabled="loading" @click="rotateFile">
            <el-icon><RefreshRight /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="isMobilePreview" content="重置视图" placement="bottom">
          <el-button class="toolbar-button" text aria-label="重置文件视图" :disabled="loading" @click="resetView">
            <el-icon><FullScreen /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="下载" placement="bottom">
          <el-button class="toolbar-button" text aria-label="下载文件" :disabled="!previewUrl && !fileBlob" @click="downloadFile">
            <el-icon><Download /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="!isMobilePreview" content="打印" placement="bottom">
          <el-button class="toolbar-button" text aria-label="打印文件" :disabled="loading || previewType === 'video'" @click="printFile">
            <el-icon><Printer /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <div
      ref="previewBodyRef"
      class="preview-body"
      @scroll="handlePreviewScroll"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
    >
      <div v-if="loading" class="preview-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>文件加载中...</span>
      </div>
      <el-result v-if="errorMessage" class="preview-error" icon="error" title="文件预览失败" :sub-title="errorMessage">
        <template #extra>
          <BaseButton type="primary" @click="loadPreview">重新加载</BaseButton>
        </template>
      </el-result>
      <el-empty v-else-if="!src" description="暂无可预览文件" />
      <div v-else class="preview-canvas" :style="previewStyle">
        <div class="preview-content">
          <VueOfficePdf
            v-if="previewType === 'pdf' && previewUrl"
            :src="previewUrl"
            class="pdf-viewer"
            @rendered="handleFileRendered"
            @error="handleFileRenderError"
          />
          <div v-show="previewType === 'word'" ref="wordContainerRef" class="word-preview"></div>
          <div v-if="previewType === 'excel'" :id="excelContainerId" ref="excelContainerRef" class="excel-preview"></div>
          <img
            v-if="previewType === 'image' && previewUrl"
            class="image-preview"
            :src="previewUrl"
            :alt="displayFileName"
            @load="handleFileRendered"
            @error="handleFileRenderError"
          />
          <video
            v-if="previewType === 'video' && previewUrl"
            class="video-preview"
            :src="previewUrl"
            controls
            @loadeddata="handleFileRendered"
            @error="handleFileRenderError"
          ></video>
          <pre v-if="previewType === 'text'" class="text-preview">{{ textContent }}</pre>
          <el-empty v-if="previewType === 'unknown'" description="当前文件格式暂不支持在线预览" />
        </div>
      </div>
    </div>

    <div v-if="!isMobilePreview" class="right-scrollbar" @mousedown="handleScrollbarTrackDown">
      <div ref="scrollbarTrackRef" class="right-scrollbar-track">
        <div
          class="right-scrollbar-thumb"
          :style="{ height: scrollThumbHeight + 'px', transform: 'translateY(' + scrollThumbTop + 'px)' }"
          @mousedown.stop="handleScrollbarThumbDown"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowLeft, Download, FullScreen, Loading, Printer, RefreshRight, ZoomIn, ZoomOut } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { renderAsync } from 'docx-preview'
import JSZip from 'jszip'
import download from 'downloadjs'
import VueOfficePdf from '@vue-office/pdf'
import BaseButton from '@/components/BaseButton/index.vue'
import { usePrint, type watermarkOptions } from '@/utils/usePrint'
import { normalizeDocxPreview } from '@/utils/docxPreview.js'
import { clampPreviewScale, getFilePreviewType, getPreviewScale, getTouchDistance } from './filePreview.js'
import { destroyLuckysheet, loadLuckysheetResources } from './luckysheetLoader'
import LuckyExcel from 'luckyexcel'

const props = withDefaults(defineProps<{
  src: string | Blob
  fileName?: string
  mimeType?: string
  watermark?: string | watermarkOptions
  showBack?: boolean
}>(), {
  fileName: '',
  mimeType: '',
  watermark: '',
  showBack: false,
})

const emit = defineEmits<{
  (event: 'back'): void
}>()

const previewRootRef = ref<HTMLElement>()
const previewBodyRef = ref<HTMLElement>()
const wordContainerRef = ref<HTMLElement>()
const excelContainerRef = ref<HTMLElement>()
const scrollbarTrackRef = ref<HTMLElement>()
const scrollTargetRef = ref<HTMLElement>()
const previewUrl = ref('')
const fileBlob = ref<Blob>()
const textContent = ref('')
const loading = ref(false)
const errorMessage = ref('')
const scale = ref(0.95)
const rotate = ref(0)
const isMobilePreview = ref(false)
const pinchStartDistance = ref(0)
const pinchStartScale = ref(0.95)
const isPinchingPreview = ref(false)
const mobileCanvasPadding = ref(8)
const scrollThumbHeight = ref(72)
const scrollThumbTop = ref(0)
const draggingScrollbar = ref(false)
const scrollbarDragStartY = ref(0)
const scrollbarDragStartTop = ref(0)
const excelContainerId = 'base-luckysheet-' + Math.random().toString(36).slice(2)
let objectUrl = ''
let resizeObserver: ResizeObserver | undefined
let mobileScaleLayoutFrame = 0
let loadSequence = 0

/** 获取当前文件对应的预览类型。 */
const previewType = computed(() => getFilePreviewType(props.fileName, props.mimeType || (props.src instanceof Blob ? props.src.type : '')))

/** 获取安全展示的文件名称。 */
const displayFileName = computed(() => props.fileName || '文件预览')

/** 获取当前缩放比例文本。 */
const scaleText = computed(() => Math.round(scale.value * 100) + '%')

/** 获取当前预览内容的变换样式。 */
const previewStyle = computed(() => {
  const mobileScale = isMobilePreview.value && previewType.value !== 'excel'
  return mobileScale
    ? {
        transform: 'none',
        transformOrigin: 'left top',
        zoom: scale.value,
        paddingLeft: mobileCanvasPadding.value + 'px',
        paddingRight: mobileCanvasPadding.value + 'px',
      }
    : {
        transform: 'scale(' + scale.value + ')',
        transformOrigin: 'center top',
        zoom: 1,
      }
})

/** 判断当前浏览器用户代理是否为移动设备。 */
const isMobileUserAgent = computed(() => {
  if (typeof navigator === 'undefined') return false
  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
})

/** 更新当前是否为手机端预览状态。 */
function updateMobilePreviewStatus(): void {
  isMobilePreview.value = isMobileUserAgent.value || window.innerWidth <= 768
}

/** 限制文件缩放比例。 */
function setScale(value: number): void {
  scale.value = clampPreviewScale(value)
}

/** 放大预览文件。 */
function zoomIn(): void {
  setScale(scale.value + 0.1)
}

/** 缩小预览文件。 */
function zoomOut(): void {
  setScale(scale.value - 0.1)
}

/** 顺时针旋转文件九十度。 */
function rotateFile(): void {
  rotate.value = (rotate.value + 90) % 360
  applyPreviewContentRotate()
}

/** 恢复文件的初始预览比例与角度。 */
function resetView(): void {
  scale.value = 0.95
  rotate.value = 0
  applyPreviewContentRotate()
  fitMobilePreview()
}

/** 释放当前 Blob 对应的本地对象地址。 */
function revokeObjectUrl(): void {
  if (objectUrl) URL.revokeObjectURL(objectUrl)
  objectUrl = ''
}

/** 获取当前文件的 Blob 数据。 */
async function getFileBlob(): Promise<Blob> {
  if (props.src instanceof Blob) return props.src
  const response = await fetch(props.src)
  if (!response.ok) throw new Error('文件请求失败：' + response.status)
  return response.blob()
}

/** 创建当前文件的预览地址，字符串地址保持原样供浏览器直接加载。 */
function createPreviewUrl(source: string | Blob): string {
  revokeObjectUrl()
  if (typeof source === 'string') return source
  objectUrl = URL.createObjectURL(source)
  return objectUrl
}

/** 清理旧的 Word、Excel 渲染内容。 */
function clearRenderedContent(): void {
  destroyLuckysheet()
  if (wordContainerRef.value) wordContainerRef.value.innerHTML = ''
  if (excelContainerRef.value) excelContainerRef.value.innerHTML = ''
  textContent.value = ''
}

/** 渲染 Word 文档并按 tender 配置启用分页。 */
async function renderWord(blob: Blob, sequence: number): Promise<boolean> {
  await nextTick()
  if (!wordContainerRef.value || sequence !== loadSequence) return false
  const wordOptions = {
    className: 'custom-docx',
    inWrapper: true,
    ignoreWidth: false,
    ignoreHeight: false,
    ignoreFonts: false,
    breakPages: true,
    // 页脚内可能包含盖章图片，必须完整渲染后再单独隐藏纯页码。
    renderFooters: true,
    // 历史分页位置会受浏览器字体排版影响产生大块留白，按实际纸张高度重新分页。
    ignoreLastRenderedPageBreak: true,
    experimental: true,
    trimXmlDeclaration: false,
    debug: false,
    useBase64URL: true,
    useWebWorkers: true,
  }
  const renderContainer = document.createElement('div')
  await renderAsync(blob, renderContainer, undefined, wordOptions)
  if (sequence !== loadSequence || !wordContainerRef.value) return false
  wordContainerRef.value.replaceChildren(...Array.from(renderContainer.childNodes))
  await normalizeDocxPreview(blob, wordContainerRef.value, JSZip)
  hideDocxFooterPageNumbers()
  return true
}

/** 将 Excel 二进制转换为 Luckysheet 工作簿数据。 */
function transformExcel(blob: Blob): Promise<{ sheets: unknown[]; info?: { name?: string } }> {
  return new Promise((resolve, reject) => {
    try {
      LuckyExcel.transformExcelToLucky(blob, (exportJson) => resolve(exportJson))
    } catch (error) {
      reject(error)
    }
  })
}

/** 加载并渲染 Excel 工作簿。 */
async function renderExcel(blob: Blob, sequence: number): Promise<boolean> {
  await loadLuckysheetResources()
  if (!excelContainerRef.value || sequence !== loadSequence) return false
  const exportJson = await transformExcel(blob)
  if (sequence !== loadSequence) return false
  if (!window.luckysheet) throw new Error('Luckysheet 初始化失败')
  window.luckysheet.create({
    container: excelContainerId,
    lang: 'zh',
    plugins: ['chart'],
    showinfobar: false,
    enableAddRow: false,
    enableAddCol: false,
    data: exportJson.sheets,
    title: exportJson.info?.name || displayFileName.value,
  })
  return true
}

/** 读取文本文件内容。 */
async function renderText(blob: Blob, sequence: number): Promise<boolean> {
  const content = await blob.text()
  if (sequence !== loadSequence) return false
  textContent.value = content
  return true
}

/** 处理 Word 页面超出单页高度的内容。 */
/** 隐藏 Word 页脚中的纯页码段落，同时保留盖章图片及其他页脚内容。 */
function hideDocxFooterPageNumbers(): void {
  const container = wordContainerRef.value
  if (!container) return
  const pageNumberPattern = /^(?:第\s*)?\d+(?:\s*\/\s*\d+)?(?:\s*页)?$/
  container.querySelectorAll<HTMLElement>('footer p').forEach((paragraphEl) => {
    // WPS 页码可能包在 SVG 文本框内，图片、画布和表格才视为需要保留的可视内容。
    const hasVisualContent = paragraphEl.querySelector('img, canvas, picture, object, table')
    const footerText = paragraphEl.textContent?.trim() || ''
    if (!hasVisualContent && pageNumberPattern.test(footerText)) paragraphEl.style.display = 'none'
  })
}

/** 获取实际需要旋转的文件页节点。 */
function getRotateTargetElements(): HTMLElement[] {
  const root = previewBodyRef.value
  if (!root) return []
  if (previewType.value === 'pdf') {
    const pages = Array.from(root.querySelectorAll<HTMLElement>('.pdf-viewer .page, .vue-office-pdf .page'))
    if (pages.length) return pages
    return Array.from(root.querySelectorAll<HTMLElement>('.pdf-viewer canvas, .vue-office-pdf canvas'))
  }
  const selectors = previewType.value === 'word'
    ? '.custom-docx-wrapper > section, .docx-wrapper > section, section'
    : '#' + excelContainerId + ', .image-preview, .video-preview, .text-preview'
  return Array.from(root.querySelectorAll<HTMLElement>(selectors))
}

/** 只旋转文件内容，保留外层滚动区域和灰色留白。 */
async function applyPreviewContentRotate(): Promise<void> {
  await nextTick()
  getRotateTargetElements().forEach((item) => {
    const baseTransform = item.dataset.previewBaseTransform ?? (item.style.transform || '').replace(/\s*rotate\([^)]*\)\s*$/i, '').trim()
    item.dataset.previewBaseTransform = baseTransform
    item.style.transform = [baseTransform, rotate.value ? 'rotate(' + rotate.value + 'deg)' : ''].filter(Boolean).join(' ')
    item.style.transformOrigin = 'center center'
    item.style.transition = 'transform 120ms ease'
  })
}

/** 获取当前实际负责滚动的容器。 */
function getScrollTarget(): HTMLElement | null {
  const root = previewBodyRef.value
  if (!root) return null
  const candidates = [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]
  return candidates.reduce<HTMLElement | null>((target, item) => {
    const distance = item.scrollHeight - item.clientHeight
    if (distance <= 1) return target
    const targetDistance = target ? target.scrollHeight - target.clientHeight : 0
    return distance > targetDistance ? item : target
  }, root)
}

/** 绑定 PDF、Word 或 Excel 当前实际的滚动容器。 */
function bindScrollTarget(): void {
  const nextTarget = getScrollTarget()
  if (!nextTarget || scrollTargetRef.value === nextTarget) return
  scrollTargetRef.value?.removeEventListener('scroll', handlePreviewScroll)
  scrollTargetRef.value = nextTarget
  nextTarget.addEventListener('scroll', handlePreviewScroll)
}

/** 更新右侧自定义滚动条的高度和位置。 */
function updateScrollContentHeight(): void {
  nextTick(() => {
    bindScrollTarget()
    const scrollTarget = scrollTargetRef.value || previewBodyRef.value
    const track = scrollbarTrackRef.value
    if (!scrollTarget || !track) return
    const ratio = scrollTarget.clientHeight / Math.max(scrollTarget.scrollHeight, scrollTarget.clientHeight)
    scrollThumbHeight.value = Math.min(track.clientHeight, Math.max(72, Math.round(track.clientHeight * ratio)))
    updateScrollbarThumb()
  })
}

/** 根据预览容器滚动位置更新右侧滑块。 */
function updateScrollbarThumb(): void {
  const scrollTarget = scrollTargetRef.value || previewBodyRef.value
  const track = scrollbarTrackRef.value
  if (!scrollTarget || !track) return
  const maxScrollTop = scrollTarget.scrollHeight - scrollTarget.clientHeight
  const maxThumbTop = track.clientHeight - scrollThumbHeight.value
  scrollThumbTop.value = maxScrollTop > 0 && maxThumbTop > 0
    ? Math.round((scrollTarget.scrollTop / maxScrollTop) * maxThumbTop)
    : 0
}

/** 处理预览区域滚动。 */
function handlePreviewScroll(): void {
  if (draggingScrollbar.value) return
  updateScrollbarThumb()
}

/** 获取手机端可展示文件的宽度。 */
function getPreviewAvailableWidth(): number {
  return Math.max(0, previewBodyRef.value?.clientWidth || window.innerWidth)
}

/** 获取不同文件渲染后的实际内容宽度。 */
function getPreviewContentWidth(): number {
  const root = previewBodyRef.value
  if (!root) return 0
  const selectors = previewType.value === 'pdf'
    ? '.pdf-viewer canvas, .vue-office-pdf canvas, .pdf-viewer .page'
    : previewType.value === 'word'
      ? '.custom-docx-wrapper > section, .docx-wrapper > section, section'
      : '#' + excelContainerId + ', .image-preview, .video-preview, .text-preview'
  return Array.from(root.querySelectorAll<HTMLElement>(selectors)).reduce(
    (width, item) => Math.max(width, item.scrollWidth || item.offsetWidth || item.getBoundingClientRect().width),
    0,
  )
}

/** 手机端按文件实际宽度自动适配比例。 */
async function fitMobilePreview(): Promise<void> {
  if (!isMobilePreview.value || isPinchingPreview.value) return
  if (previewType.value === 'excel') {
    scale.value = 1
    mobileCanvasPadding.value = 0
    return
  }
  await nextTick()
  const contentWidth = getPreviewContentWidth()
  const availableWidth = getPreviewAvailableWidth()
  if (!contentWidth || !availableWidth) return
  setScale(getPreviewScale(contentWidth, availableWidth))
  mobileCanvasPadding.value = Math.max(8, Math.floor((availableWidth - contentWidth * scale.value) / 2))
  resetMobileHorizontalScroll()
}

/** 将手机端缩放布局刷新安排到下一帧。 */
function scheduleMobileScaleLayout(): void {
  if (!isMobilePreview.value) return
  if (mobileScaleLayoutFrame) cancelAnimationFrame(mobileScaleLayoutFrame)
  mobileScaleLayoutFrame = requestAnimationFrame(() => {
    mobileScaleLayoutFrame = 0
    fitMobilePreview()
    updateScrollContentHeight()
  })
}

/** 手机端适配后回到内容最左侧。 */
function resetMobileHorizontalScroll(): void {
  if (!isMobilePreview.value) return
  const root = previewBodyRef.value
  if (!root) return
  ;[root, scrollTargetRef.value, wordContainerRef.value, excelContainerRef.value]
    .filter(Boolean)
    .forEach((item) => { item!.scrollLeft = 0 })
}

/** 获取双指缩放开始时的距离与比例。 */
function handleTouchStart(event: TouchEvent): void {
  if (event.touches.length !== 2) return
  event.preventDefault()
  isPinchingPreview.value = true
  pinchStartDistance.value = getTouchDistance(event.touches)
  pinchStartScale.value = scale.value
}

/** 根据双指距离变化调整文件缩放比例。 */
function handleTouchMove(event: TouchEvent): void {
  if (event.touches.length !== 2 || !pinchStartDistance.value) return
  event.preventDefault()
  setScale(pinchStartScale.value * (getTouchDistance(event.touches) / pinchStartDistance.value))
  scheduleMobileScaleLayout()
}

/** 结束双指缩放状态并刷新布局。 */
function handleTouchEnd(): void {
  if (isPinchingPreview.value) scheduleMobileScaleLayout()
  isPinchingPreview.value = false
  pinchStartDistance.value = 0
}

/** 根据右侧滑块位置设置预览滚动位置。 */
function setPreviewScrollByThumbTop(thumbTop: number): void {
  const scrollTarget = scrollTargetRef.value || previewBodyRef.value
  const track = scrollbarTrackRef.value
  if (!scrollTarget || !track) return
  const maxThumbTop = track.clientHeight - scrollThumbHeight.value
  const maxScrollTop = scrollTarget.scrollHeight - scrollTarget.clientHeight
  const safeTop = Math.min(maxThumbTop, Math.max(0, thumbTop))
  scrollThumbTop.value = safeTop
  scrollTarget.scrollTop = maxThumbTop > 0 ? (safeTop / maxThumbTop) * maxScrollTop : 0
}

/** 开始拖动右侧自定义滚动条滑块。 */
function handleScrollbarThumbDown(event: MouseEvent): void {
  draggingScrollbar.value = true
  scrollbarDragStartY.value = event.clientY
  scrollbarDragStartTop.value = scrollThumbTop.value
  document.addEventListener('mousemove', handleScrollbarDrag)
  document.addEventListener('mouseup', handleScrollbarDragEnd)
}

/** 点击右侧滚动条轨道跳转到对应内容位置。 */
function handleScrollbarTrackDown(event: MouseEvent): void {
  const track = scrollbarTrackRef.value
  if (!track) return
  setPreviewScrollByThumbTop(event.clientY - track.getBoundingClientRect().top - (scrollThumbHeight.value / 2))
}

/** 拖动右侧滚动条时同步预览内容。 */
function handleScrollbarDrag(event: MouseEvent): void {
  if (!draggingScrollbar.value) return
  setPreviewScrollByThumbTop(scrollbarDragStartTop.value + event.clientY - scrollbarDragStartY.value)
}

/** 结束右侧滚动条拖动。 */
function handleScrollbarDragEnd(): void {
  draggingScrollbar.value = false
  document.removeEventListener('mousemove', handleScrollbarDrag)
  document.removeEventListener('mouseup', handleScrollbarDragEnd)
}

/** 处理文件渲染完成事件。 */
function handleFileRendered(): void {
  loading.value = false
  applyPreviewContentRotate()
  fitMobilePreview()
  updateScrollContentHeight()
}

/** 处理文件渲染失败事件。 */
function handleFileRenderError(): void {
  loading.value = false
  errorMessage.value = '文件内容加载失败，请检查文件是否损坏'
}

/** 加载并渲染当前文件。 */
async function loadPreview(): Promise<void> {
  const currentSequence = ++loadSequence
  loading.value = Boolean(props.src)
  errorMessage.value = ''
  fileBlob.value = undefined
  previewUrl.value = ''
  revokeObjectUrl()
  clearRenderedContent()
  resetView()
  if (!props.src) return
  try {
    previewUrl.value = createPreviewUrl(props.src)
    if (props.src instanceof Blob) fileBlob.value = props.src
    if (!['word', 'excel', 'text'].includes(previewType.value)) {
      if (previewType.value === 'unknown') loading.value = false
      return
    }
    const blob = fileBlob.value || await getFileBlob()
    if (currentSequence !== loadSequence) return
    fileBlob.value = blob
    if (previewType.value === 'word') {
      if (await renderWord(blob, currentSequence)) handleFileRendered()
      return
    }
    if (previewType.value === 'excel') {
      if (await renderExcel(blob, currentSequence)) handleFileRendered()
      return
    }
    if (previewType.value === 'text') {
      if (await renderText(blob, currentSequence)) handleFileRendered()
      return
    }
  } catch (error) {
    if (currentSequence !== loadSequence) return
    loading.value = false
    errorMessage.value = error instanceof Error ? error.message : '文件解析失败'
    ElMessage.warning(errorMessage.value)
  }
}

/** 下载当前预览文件。 */
async function downloadFile(): Promise<void> {
  try {
    const blob = fileBlob.value || await getFileBlob()
    download(blob, displayFileName.value)
  } catch (error) {
    ElMessage.warning(error instanceof Error ? error.message : '文件下载失败')
  }
}

/** 打印当前文件预览内容并叠加项目水印。 */
function printFile(): void {
  if (!previewBodyRef.value || previewType.value === 'video') return
  usePrint(previewBodyRef.value, {
    fileName: displayFileName.value,
    watermark: props.watermark,
  })
}

/** 打开浏览器全屏预览。 */
function openFullscreen(): void {
  previewRootRef.value?.requestFullscreen?.()
}

/** 返回上一页并兼容嵌入式组件场景。 */
function backPage(): void {
  if (!props.showBack) return
  if (window.history.length > 1) {
    window.history.back()
    return
  }
  emit('back')
}

/** 响应窗口和文件内容尺寸变化。 */
function handlePreviewResize(): void {
  updateMobilePreviewStatus()
  fitMobilePreview()
  updateScrollContentHeight()
}

/** 监听文件参数变化并重新加载预览。 */
watch(() => [props.src, props.fileName, props.mimeType], loadPreview, { immediate: true })

onMounted(() => {
  updateMobilePreviewStatus()
  window.addEventListener('resize', handlePreviewResize)
  if (typeof ResizeObserver !== 'undefined' && previewBodyRef.value) {
    resizeObserver = new ResizeObserver(handlePreviewResize)
    resizeObserver.observe(previewBodyRef.value)
  }
})

onBeforeUnmount(() => {
  loadSequence += 1
  revokeObjectUrl()
  destroyLuckysheet()
  resizeObserver?.disconnect()
  window.removeEventListener('resize', handlePreviewResize)
  handleScrollbarDragEnd()
  scrollTargetRef.value?.removeEventListener('scroll', handlePreviewScroll)
  if (mobileScaleLayoutFrame) cancelAnimationFrame(mobileScaleLayoutFrame)
})

defineExpose({ loadPreview, printFile, resetView, fitMobilePreview, openFullscreen })
</script>

<style scoped lang="scss">
.base-file-preview {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
  overflow: hidden;
  background: #3a3a3a;
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 18px;
  color: #fff;
  background: #3b3b3b;
  box-sizing: border-box;
  box-shadow: 0 1px 0 rgb(255 255 255 / 8%);
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
}

.toolbar-left {
  min-width: 260px;
}

.toolbar-center {
  flex: 1;
  justify-content: center;
  min-width: 0;
}

.toolbar-right {
  min-width: 120px;
  justify-content: flex-end;
}

.preview-title {
  max-width: 220px;
  margin-left: 12px;
  overflow: hidden;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toolbar-button {
  width: 44px;
  height: 44px;
  padding: 0;
  color: #f4f4f4;
}

.toolbar-button + .toolbar-button {
  margin-left: 4px;
}

.toolbar-button:hover {
  color: #fff;
  background: rgb(255 255 255 / 12%);
}

.scale-text {
  min-width: 54px;
  height: 24px;
  margin: 0 6px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 24px;
  text-align: center;
  background: #111;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 10px;
  background: rgb(255 255 255 / 22%);
}

.preview-body {
  position: relative;
  height: calc(100% - 56px);
  overflow-x: auto;
  overflow-y: auto;
  background: #efefef;
  touch-action: pan-x pan-y pinch-zoom;
  scrollbar-color: #8f8f8f #d8d8d8;
  scrollbar-width: thin;
}

.preview-body::-webkit-scrollbar {
  width: 12px;
  height: 12px;
}

.preview-body::-webkit-scrollbar-track {
  background: #d8d8d8;
}

.preview-body::-webkit-scrollbar-thumb {
  background: #8f8f8f;
  border: 2px solid #d8d8d8;
  border-radius: 8px;
}

.preview-canvas {
  min-height: 100%;
  padding-top: 10px;
  box-sizing: border-box;
  transition: transform 120ms ease;
}

.preview-content {
  min-height: 100%;
  transform-origin: center center;
}

.pdf-viewer {
  height: calc(100vh - 56px);
}

.word-preview,
.excel-preview {
  min-height: calc(100vh - 56px);
  padding: 4px 0;
  box-sizing: border-box;
}

.word-preview :deep(.custom-docx-wrapper),
.word-preview :deep(.docx-wrapper) {
  background: #efefef;
}

.word-preview :deep(section) {
  margin: 0 auto 12px;
}

.excel-preview {
  overflow: hidden;
}

.image-preview,
.video-preview {
  display: block;
  max-width: calc(100vw - 48px);
  max-height: calc(100vh - 80px);
  margin: 0 auto;
  background: #fff;
}

.text-preview {
  width: min(900px, calc(100vw - 48px));
  min-height: 300px;
  margin: 0 auto;
  padding: 24px;
  overflow: auto;
  color: #303133;
  font-family: Consolas, monospace;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: #fff;
  box-sizing: border-box;
}

.preview-loading {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #409eff;
  font-size: 14px;
  background: rgb(239 239 239 / 86%);
}

.preview-loading .el-icon {
  margin-bottom: 8px;
  font-size: 28px;
}

.preview-error {
  min-height: 300px;
}

.right-scrollbar {
  position: absolute;
  top: 56px;
  right: 0;
  bottom: 0;
  z-index: 9;
  width: 42px;
  padding: 8px 10px;
  cursor: pointer;
  background: #1f1f1f;
  box-sizing: border-box;
}

.right-scrollbar-track {
  position: relative;
  width: 18px;
  height: 100%;
  margin: 0 auto;
  background: #4b4b4b;
  border-radius: 10px;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 12%);
}

.right-scrollbar-thumb {
  position: absolute;
  top: 0;
  left: 3px;
  width: 12px;
  min-height: 72px;
  cursor: grab;
  background: #f2f2f2;
  border-radius: 10px;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 55%), 0 2px 8px rgb(0 0 0 / 45%);
}

.right-scrollbar-thumb:active {
  cursor: grabbing;
}

@media (max-width: 768px) {
  .preview-toolbar {
    min-height: 96px;
    padding: 6px 12px;
    flex-wrap: wrap;
  }

  .toolbar-left {
    width: 100%;
    min-width: 0;
  }

  .toolbar-center {
    justify-content: flex-start;
  }

  .toolbar-right {
    min-width: 80px;
  }

  .preview-title {
    max-width: calc(100vw - 72px);
  }

  .preview-body {
    height: calc(100% - 96px);
    padding-bottom: 80px;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .preview-body::-webkit-scrollbar,
  .preview-body :deep(.vue-office-pdf)::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }

  .preview-canvas {
    width: 100%;
    min-height: auto;
    padding-top: 6px;
    padding-bottom: 12px;
  }

  .preview-content {
    width: 100%;
  }

  .pdf-viewer {
    width: 100%;
    height: calc(100vh - 96px);
  }

  .word-preview,
  .word-preview :deep(.custom-docx-wrapper),
  .word-preview :deep(.docx-wrapper) {
    width: max-content;
    min-width: 100%;
    min-height: auto;
    padding: 0;
    overflow: visible;
  }

  .excel-preview {
    width: 100%;
    height: calc(100vh - 96px);
    min-height: calc(100vh - 96px);
    padding: 0;
  }

  .image-preview,
  .video-preview {
    max-width: calc(100vw - 16px);
    max-height: calc(100vh - 112px);
  }

  .text-preview {
    width: calc(100vw - 16px);
    min-height: 300px;
    padding: 16px;
  }

  .right-scrollbar {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .preview-canvas,
  .toolbar-button {
    transition: none;
  }
}
</style>

<style>
.base-file-preview .vue-office-pdf,
.base-file-preview .preview-body {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.base-file-preview .vue-office-pdf::-webkit-scrollbar,
.base-file-preview .preview-body::-webkit-scrollbar {
  width: 0;
  height: 0;
}

@media print {
  .base-file-preview .preview-toolbar,
  .base-file-preview .right-scrollbar {
    display: none !important;
  }

  .base-file-preview,
  .base-file-preview .preview-body,
  .base-file-preview .preview-canvas {
    height: auto !important;
    overflow: visible !important;
    background: #fff !important;
    transform: none !important;
  }
}
</style>
