<template>
  <BaseImagePreview ref="imagePreviewRef" />
  <BaseIframePreview ref="iframePreviewRef" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import BaseImagePreview from '@/components/BaseImagePreview/index.vue'
import BaseIframePreview from '@/components/BaseIframePreview/index.vue'
import {
  getPreviewLauncherAction,
  isMobileFilePreview,
  type filePreviewItem,
  type filePreviewMode,
} from './previewLauncher'

const props = withDefaults(defineProps<{
  /** 指定文件预览方式。 */
  mode?: filePreviewMode
  /** 未向 open 方法传参时使用的默认文件。 */
  file?: filePreviewItem
}>(), {
  mode: 'page',
})

const router = useRouter()
const imagePreviewRef = ref<InstanceType<typeof BaseImagePreview>>()
const iframePreviewRef = ref<InstanceType<typeof BaseIframePreview>>()

/** 实时判断当前是否使用手机端独立页面预览方式。 */
function getMobilePreviewStatus(): boolean {
  if (typeof navigator === 'undefined') return false
  return isMobileFilePreview(navigator.userAgent, window.innerWidth)
}

/** 在桌面端新标签页打开文件预览并统一处理浏览器拦截。 */
function openDesktopPreview(href: string): void {
  try {
    if (!window.open(href, '_blank')) throw new Error('文件预览页面打开失败')
  } catch {
    throw new Error('文件预览页面打开失败')
  }
}

/** 按组件配置打开指定文件。 */
function open(file?: filePreviewItem): void {
  try {
    const action = getPreviewLauncherAction(props.mode, file ?? props.file)
    if (action.type === 'image') {
      imagePreviewRef.value?.open(action.src, action.title)
      return
    }
    const route = router.resolve(action.route)
    if (action.type === 'iframe') {
      iframePreviewRef.value?.open(route.href, action.title)
      return
    }
    if (getMobilePreviewStatus()) {
      void router.push(action.route)
      return
    }
    openDesktopPreview(route.href)
  } catch (error) {
    ElMessage.warning(error instanceof Error ? error.message : '文件预览失败')
  }
}

/** 关闭组件管理的图片和 iframe 预览弹窗。 */
function close(): void {
  imagePreviewRef.value?.close()
  iframePreviewRef.value?.close()
}

defineExpose({ open, close })
</script>
