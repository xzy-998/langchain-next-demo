const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { dialog } = require('electron')
const { writeFileAtomic } = require('./atomic-write')

const imageKeys = ['welcomeBackground', 'directoryBackground', 'finishBackground', 'uninstallBackground']
const iconKeys = ['appIcon', 'installIcon', 'uninstallIcon']
const textKeys = [
  'template', 'productName', 'notificationTitle', 'productPathname', 'installAppendPath', 'defaultSetupPath',
  'licenseAgreementText', 'licenseContent', 'licenseFormat', 'version', 'publisher', 'legal', 'outputName', 'signaturePolicy',
  'signCertificatePath', 'signTimestampUrl', 'windowsRuntime', 'windowsArch', 'updateFeedUrl'
]

// 提取文件的小写扩展名，路径未包含扩展名时使用指定值。
function extensionOf (filePath, fallback) {
  const ext = path.extname(String(filePath || '')).replace('.', '').toLowerCase()
  return ext || fallback
}

// 读取本地图标或背景文件，编码为可随品牌包保存的 Data URL。
async function readBinaryAsDataUrl (filePath, fallbackExt) {
  if (!filePath || !fs.existsSync(filePath)) return ''
  const data = await fsp.readFile(filePath)
  const ext = extensionOf(filePath, fallbackExt)
  const mime = ext === 'ico' ? 'image/x-icon' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'bmp' ? 'image/bmp' : 'image/png'
  return `data:${mime};base64,${data.toString('base64')}`
}

// 解析品牌包中的 Base64 Data URL，返回媒体类型与二进制内容。
function parseDataUrl (value) {
  const match = String(value || '').match(/^data:([^;]+);base64,(.+)$/)
  if (!match) return null
  return { mime: match[1], buffer: Buffer.from(match[2], 'base64') }
}

// 根据图片媒体类型确定落盘扩展名，未识别时使用指定扩展名。
function extensionFromMime (mime, fallback) {
  if (mime === 'image/x-icon') return 'ico'
  if (mime === 'image/jpeg') return 'jpg'
  if (mime === 'image/bmp') return 'bmp'
  if (mime === 'image/png') return 'png'
  return fallback
}

// 汇总产品配置、富文本协议及图片资源，通过保存对话框导出品牌包。
async function exportBrandPack (window, config = {}) {
  const pack = {
    version: 1,
    exportedAt: new Date().toISOString(),
    config: {},
    images: {},
    icons: {}
  }
  for (const key of textKeys) pack.config[key] = config[key] || ''
  for (const key of imageKeys) pack.images[key] = await readBinaryAsDataUrl(config[key], 'png')
  for (const key of iconKeys) pack.icons[key] = await readBinaryAsDataUrl(config[key], 'ico')
  const options = {
    title: '导出品牌包',
    defaultPath: `${pack.config.productName || 'brand'}.brand.json`,
    filters: [{ name: '品牌包', extensions: ['brand.json', 'json'] }]
  }
  const result = window && !window.isDestroyed()
    ? await dialog.showSaveDialog(window, options)
    : await dialog.showSaveDialog(options)
  if (result.canceled || !result.filePath) return null
  await writeFileAtomic(result.filePath, `${JSON.stringify(pack, null, 2)}\n`)
  return result.filePath
}

// 将品牌包中的图片解码写入资源目录，并返回按媒体类型修正后的路径。
async function writeDataUrlFile (filePath, dataUrl, fallbackExt) {
  const parsed = parseDataUrl(dataUrl)
  if (!parsed) return ''
  const target = filePath.replace(/\.[^.]+$/, '') + `.${extensionFromMime(parsed.mime, fallbackExt)}`
  await fsp.mkdir(path.dirname(target), { recursive: true })
  await fsp.writeFile(target, parsed.buffer)
  return target
}

// 选择并读取品牌包，将图片写入当前项目资源目录后返回可应用的配置。
async function importBrandPack (window, project, electronDataRoot) {
  const options = {
    title: '导入品牌包',
    properties: ['openFile'],
    filters: [{ name: '品牌包', extensions: ['json', 'brand.json'] }]
  }
  const result = window && !window.isDestroyed()
    ? await dialog.showOpenDialog(window, options)
    : await dialog.showOpenDialog(options)
  if (result.canceled || !result.filePaths?.[0]) return null
  const pack = JSON.parse(await fsp.readFile(result.filePaths[0], 'utf8'))
  if (!pack || typeof pack !== 'object') throw new Error('品牌包格式无效')
  const dir = path.join(electronDataRoot, 'brand-packs', project?.id || 'default')
  const config = { ...(pack.config || {}) }
  for (const key of imageKeys) {
    if (pack.images?.[key]) config[key] = await writeDataUrlFile(path.join(dir, key), pack.images[key], 'png')
  }
  for (const key of iconKeys) {
    if (pack.icons?.[key]) config[key] = await writeDataUrlFile(path.join(dir, key), pack.icons[key], 'ico')
  }
  return config
}

module.exports = {
  exportBrandPack,
  importBrandPack,
  imageKeys,
  iconKeys
}
