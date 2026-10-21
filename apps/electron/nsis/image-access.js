const fsp = require('node:fs').promises
const path = require('node:path')
const { assertPathInside } = require('../workbench/ipc-guard')

const allowedExtensions = new Set(['.png', '.jpg', '.jpeg', '.bmp', '.ico'])
const maximumImageBytes = 8 * 1024 * 1024

// 记录用户通过系统对话框选择的图片，供后续预览读取。
function createImageAccess (getTemplateRoots) {
  const selectedFiles = new Set()

  function remember (filePath) {
    if (!filePath) return ''
    const resolved = path.resolve(filePath)
    selectedFiles.add(resolved)
    if (process.platform === 'win32') selectedFiles.add(resolved.toLowerCase())
    return resolved
  }

  function isSelected (filePath) {
    const resolved = path.resolve(filePath)
    if (selectedFiles.has(resolved)) return true
    return process.platform === 'win32' && selectedFiles.has(resolved.toLowerCase())
  }

  async function assertReadableImage (filePath) {
    const resolved = path.resolve(filePath)
    const extension = path.extname(resolved).toLowerCase()
    if (!allowedExtensions.has(extension)) throw new Error('只允许读取 PNG、JPG、JPEG、BMP 或 ICO 图片')
    const roots = typeof getTemplateRoots === 'function' ? getTemplateRoots() : []
    const inTemplate = roots.some((root) => {
      try {
        assertPathInside(root, resolved, '图片路径')
        return true
      } catch {
        return false
      }
    })
    if (!inTemplate && !isSelected(resolved)) throw new Error('图片路径未经过选择或模板授权')
    const stat = await fsp.stat(resolved).catch(() => null)
    if (!stat?.isFile()) throw new Error(`图片不存在：${resolved}`)
    if (stat.size > maximumImageBytes) throw new Error('图片过大：单张最多允许 8MB')
    return resolved
  }

  return { assertReadableImage, remember }
}

module.exports = {
  allowedExtensions,
  createImageAccess,
  maximumImageBytes
}
