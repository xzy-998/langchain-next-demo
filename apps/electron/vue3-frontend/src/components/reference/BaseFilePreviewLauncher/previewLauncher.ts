import type { RouteLocationRaw } from 'vue-router'
import { getPreviewFileRoute } from '../BaseFilePreview/filePreview.js'

/** 文件预览方式：page 为独立页面，image 为图片弹窗，iframe 为内嵌页面弹窗。 */
export type filePreviewMode = 'page' | 'image' | 'iframe'

/** 统一文件预览所需的文件配置。 */
export interface filePreviewItem {
  /** 文件访问地址。 */
  src: string
  /** 文件展示名称。 */
  fileName?: string
  /** 文件 MIME 类型。 */
  mimeType?: string
  /** 弹窗展示标题。 */
  title?: string
}

/** 独立页面预览动作。 */
interface pageFilePreviewAction {
  type: 'page'
  route: RouteLocationRaw
  title: string
}

/** 图片弹窗预览动作。 */
interface imageFilePreviewAction {
  type: 'image'
  src: string
  title: string
}

/** iframe 弹窗预览动作。 */
interface iframeFilePreviewAction {
  type: 'iframe'
  route: RouteLocationRaw
  title: string
}

/** 统一文件预览动作判别联合。 */
export type filePreviewAction = pageFilePreviewAction | imageFilePreviewAction | iframeFilePreviewAction

/** 根据用户代理和当前视口宽度判断是否使用手机端预览。 */
export function isMobileFilePreview(userAgent: string, viewportWidth: number): boolean {
  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
    || viewportWidth <= 768
}

/** 根据配置的预览方式生成统一预览动作。 */
export function getPreviewLauncherAction(
  mode: filePreviewMode = 'page',
  file?: filePreviewItem,
): filePreviewAction {
  if (!file?.src?.trim()) throw new Error('文件预览地址不能为空')
  const title = file.title || file.fileName || (mode === 'image' ? '查看图片' : '查看文件')
  if (mode === 'image') return { type: 'image', src: file.src, title }
  const route = getPreviewFileRoute(file) as RouteLocationRaw
  return mode === 'iframe'
    ? { type: 'iframe', route, title }
    : { type: 'page', route, title }
}
