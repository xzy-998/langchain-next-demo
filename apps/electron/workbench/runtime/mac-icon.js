// macOS 图标工具，负责校验并生成 electron-builder 可直接使用的多尺寸 ICNS。
const fs = require('fs')
const fsp = fs.promises
const path = require('path')
const { createDefaultImage, getDefaultIconDirectory, getSourceImage, imageToRgbaPng, isRgbaPng } = require('./windows-icon')

// macOS 官方图标图层表：键为 ICNS 类型，值为图层渲染的像素边长。
const icnsTypes = {
  icp4: 16,
  icp5: 32,
  ic11: 32,
  ic12: 64,
  ic07: 128,
  ic13: 256,
  ic08: 256,
  ic09: 512,
  ic14: 512,
  ic10: 1024
}

// electron-builder 要求 macOS 应用图标至少包含 512 像素图层。
const minimumLargeLayerSize = 512
const icnsSignature = Buffer.from('icns', 'ascii')

// 将多个 RGBA PNG 图层封装为 macOS ICNS 二进制数据。
function createIcnsBuffer (frames) {
  if (!Array.isArray(frames) || frames.length === 0) throw new Error('没有可用于生成 ICNS 的图片图层')
  let totalLength = 8
  for (const frame of frames) totalLength += 8 + frame.data.length
  const lengthHeader = Buffer.alloc(4)
  lengthHeader.writeUInt32BE(totalLength, 0)
  const parts = [icnsSignature, lengthHeader]
  for (const frame of frames) {
    if (!icnsTypes[frame.type]) throw new Error(`未知的 ICNS 图层类型：${frame.type}`)
    const entryHeader = Buffer.alloc(8)
    entryHeader.write(frame.type, 0, 'ascii')
    entryHeader.writeUInt32BE(8 + frame.data.length, 4)
    parts.push(entryHeader, frame.data)
  }
  return Buffer.concat(parts)
}

// 校验 ICNS 文件头、图层类型、数据边界和至少 512 像素的大图层是否完整。
function isValidIcns (buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) return false
  if (!buffer.subarray(0, 4).equals(icnsSignature)) return false
  const totalLength = buffer.readUInt32BE(4)
  if (totalLength !== buffer.length) return false
  let hasLargeLayer = false
  let offset = 8
  while (offset < totalLength) {
    if (offset + 8 > totalLength) return false
    const type = buffer.subarray(offset, offset + 4).toString('ascii')
    const dataLength = buffer.readUInt32BE(offset + 4)
    if (!icnsTypes[type] || dataLength < 8 || offset + dataLength > totalLength) return false
    if (!isRgbaPng(buffer.subarray(offset + 8, offset + dataLength))) return false
    if (icnsTypes[type] >= minimumLargeLayerSize) hasLargeLayer = true
    offset += dataLength
  }
  return offset === totalLength && hasLargeLayer
}

// 获取 Electron 提供的图片处理接口，仅在确实需要生成图标时加载。
function getNativeImageApi () {
  const { nativeImage } = require('electron')
  if (!nativeImage) throw new Error('当前进程无法使用 Electron nativeImage 生成 macOS 图标')
  return nativeImage
}

// 复用有效 ICNS；文件缺失或损坏时自动生成并返回可用图标路径。
async function ensureMacIcon (options = {}) {
  const iconDirectory = options.iconDirectory || getDefaultIconDirectory()
  const existingIconPath = options.existingIconPath || path.join(iconDirectory, 'icon.icns')
  const targetPath = options.targetPath || existingIconPath
  const existingIcon = await fsp.readFile(existingIconPath).catch(() => null)
  if (isValidIcns(existingIcon)) {
    if (path.resolve(existingIconPath) === path.resolve(targetPath)) return existingIconPath
    await fsp.mkdir(path.dirname(targetPath), { recursive: true })
    await fsp.copyFile(existingIconPath, targetPath)
    return targetPath
  }

  const nativeImageApi = options.nativeImageApi || getNativeImageApi()
  const sourceImage = getSourceImage(iconDirectory, nativeImageApi, options.sourceImagePath)
  if (!sourceImage || sourceImage.isEmpty()) throw new Error('无法创建 macOS 图标图片')
  const frames = Object.entries(icnsTypes).map(([type, size]) => ({
    type,
    size,
    data: imageToRgbaPng(sourceImage, size)
  }))
  const icon = createIcnsBuffer(frames)
  await fsp.mkdir(path.dirname(targetPath), { recursive: true })
  await fsp.writeFile(targetPath, icon)
  return targetPath
}

module.exports = {
  createIcnsBuffer,
  ensureMacIcon,
  icnsTypes,
  isValidIcns
}
