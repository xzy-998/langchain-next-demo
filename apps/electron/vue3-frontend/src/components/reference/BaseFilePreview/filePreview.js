const previewExtensions = {
  pdf: ['pdf'],
  word: ['doc', 'docx'],
  excel: ['xls', 'xlsx', 'csv'],
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'],
  video: ['mp4', 'webm', 'ogg', 'mov'],
  text: ['txt', 'md', 'json', 'xml', 'log'],
}

/** 根据文件名和 MIME 类型识别预览器类型。 */
export function getFilePreviewType(fileName = '', mimeType = '') {
  const extension = String(fileName).split('.').pop()?.toLowerCase() || ''
  const matchedType = Object.entries(previewExtensions)
    .find(([, extensions]) => extensions.includes(extension))?.[0]
  if (matchedType) return matchedType

  const mime = String(mimeType).toLowerCase()
  if (mime.includes('pdf')) return 'pdf'
  if (mime.includes('word') || mime.includes('officedocument.wordprocessingml')) return 'word'
  if (mime.includes('excel') || mime.includes('spreadsheet') || mime.includes('csv')) return 'excel'
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('video/')) return 'video'
  if (mime.startsWith('text/') || mime.includes('json') || mime.includes('xml')) return 'text'
  return 'unknown'
}

/** 生成统一文件预览页的路由信息。 */
export function getPreviewFileRoute(file = {}) {
  return {
    path: '/previewFilePage',
    query: {
      src: file.src,
      fileName: file.fileName,
      mimeType: file.mimeType,
    },
  }
}

/** 限制预览缩放比例，避免内容过小或过大。 */
export function clampPreviewScale(value) {
  return Math.min(3, Math.max(0.2, Number(value.toFixed(2))))
}

/** 根据内容宽度计算手机端初始适配比例。 */
export function getPreviewScale(contentWidth, availableWidth, defaultScale = 0.95) {
  if (!contentWidth || !availableWidth) return defaultScale
  return clampPreviewScale(Math.min(defaultScale, (availableWidth - 16) / contentWidth))
}

/** 获取双指触点之间的直线距离。 */
export function getTouchDistance(touches) {
  const diffX = touches[0].clientX - touches[1].clientX
  const diffY = touches[0].clientY - touches[1].clientY
  return Math.sqrt((diffX * diffX) + (diffY * diffY))
}
