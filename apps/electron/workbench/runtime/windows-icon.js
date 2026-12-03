// Windows 图标工具，负责校验并生成 electron-builder 可直接使用的多尺寸 ICO。
const fs = require('fs')
const fsp = fs.promises
const path = require('path')
const zlib = require('zlib')

const iconSizes = [16, 32, 48, 64, 128, 256]
const sourceImageNames = ['icon.png', 'icon.jpg', 'icon.jpeg', 'xxx.png']
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

function crc32 (buffer) {
  let crc = 0xffffffff
  for (let index = 0; index < buffer.length; index += 1) {
    crc ^= buffer[index]
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk (type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type)
  const payload = Buffer.concat([typeBuffer, data])
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(payload), 0)
  return Buffer.concat([length, payload, checksum])
}

// 将 RGBA 像素编码为 Windows ICO 可嵌入的 8 位真彩色 PNG。
function encodeRgbaPng (width, height, rgba) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error('PNG 宽高无效')
  }
  if (!Buffer.isBuffer(rgba) || rgba.length < width * height * 4) {
    throw new Error('PNG 像素数据不足')
  }
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    const destination = y * (stride + 1)
    raw[destination] = 0
    rgba.copy(raw, destination + 1, y * stride, y * stride + stride)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    pngSignature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ])
}

function isRgbaPng (buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 26) return false
  if (!buffer.subarray(0, 8).equals(pngSignature)) return false
  return buffer[24] === 8 && buffer[25] === 6
}

// 校验 ICO 文件头、目录项、图片数据范围和 256 像素图层是否完整。
function isValidIco (buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 22) return false
  if (buffer.readUInt16LE(0) !== 0 || buffer.readUInt16LE(2) !== 1) return false
  const count = buffer.readUInt16LE(4)
  const dataStart = 6 + (count * 16)
  if (count === 0 || dataStart > buffer.length) return false

  let has256Layer = false
  for (let index = 0; index < count; index += 1) {
    const entryOffset = 6 + (index * 16)
    const width = buffer[entryOffset] || 256
    const height = buffer[entryOffset + 1] || 256
    const dataLength = buffer.readUInt32LE(entryOffset + 8)
    const dataOffset = buffer.readUInt32LE(entryOffset + 12)
    if (dataLength === 0 || dataOffset < dataStart || dataOffset + dataLength > buffer.length) return false
    const image = buffer.subarray(dataOffset, dataOffset + dataLength)
    if (image.subarray(0, 8).equals(pngSignature) && !isRgbaPng(image)) return false
    if (width >= 256 && height >= 256) has256Layer = true
  }
  return has256Layer
}

// 将多个 PNG 尺寸图层封装为 Windows ICO 二进制数据。
function createIcoBuffer (frames) {
  if (!Array.isArray(frames) || frames.length === 0) throw new Error('没有可用于生成 ICO 的图片图层')
  const headerLength = 6 + (frames.length * 16)
  const header = Buffer.alloc(headerLength)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(frames.length, 4)

  let dataOffset = headerLength
  frames.forEach((frame, index) => {
    const entryOffset = 6 + (index * 16)
    header[entryOffset] = frame.size === 256 ? 0 : frame.size
    header[entryOffset + 1] = frame.size === 256 ? 0 : frame.size
    header[entryOffset + 2] = 0
    header[entryOffset + 3] = 0
    header.writeUInt16LE(1, entryOffset + 4)
    header.writeUInt16LE(32, entryOffset + 6)
    header.writeUInt32LE(frame.data.length, entryOffset + 8)
    header.writeUInt32LE(dataOffset, entryOffset + 12)
    dataOffset += frame.data.length
  })

  return Buffer.concat([header, ...frames.map((frame) => frame.data)])
}

// 创建无项目图片时使用的基础默认图标。
function createDefaultImage (nativeImageApi) {
  const size = 256
  const bitmap = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const offset = ((y * size) + x) * 4
      const isCenter = x >= 64 && x < 192 && y >= 64 && y < 192
      bitmap[offset] = isCenter ? 240 : 176
      bitmap[offset + 1] = isCenter ? 246 : 105
      bitmap[offset + 2] = isCenter ? 250 : 45
      bitmap[offset + 3] = 255
    }
  }
  return nativeImageApi.createFromBitmap(bitmap, { width: size, height: size })
}

function getDefaultIconDirectory () {
  return path.join(path.resolve(__dirname, "../.."), 'icon')
}

function getDefaultAppIconPath (iconDirectory = getDefaultIconDirectory()) {
  for (const name of sourceImageNames) {
    const sourcePath = path.join(iconDirectory, name)
    if (fs.existsSync(sourcePath)) return sourcePath
  }
  return path.join(iconDirectory, 'icon.jpg')
}

function getWindowIconPath (iconDirectory = getDefaultIconDirectory()) {
  const icoPath = path.join(iconDirectory, 'icon.ico')
  const existing = fs.existsSync(icoPath) ? fs.readFileSync(icoPath) : null
  if (isValidIco(existing)) return icoPath
  return getDefaultAppIconPath(iconDirectory)
}

function getBrandedElectronExecutablePath (electronExecutablePath) {
  return path.join(path.dirname(electronExecutablePath), 'electron-visual-workbench.exe')
}

function buildRuntimeIconStamp (electronExecutablePath, iconPath) {
  const executable = fs.statSync(electronExecutablePath)
  const icon = fs.statSync(iconPath)
  return `${executable.mtimeMs}:${executable.size}:${icon.mtimeMs}:${icon.size}`
}

// 把 ICO 写入 Windows EXE 资源，任务栏和运行程序图标读的是 exe 资源而不是窗口 icon 选项。
async function replaceExecutableIcon (executablePath, iconPath) {
  const icon = await fsp.readFile(iconPath)
  if (!isIcoFile(icon)) throw new Error('运行程序图标必须是 ICO 文件')
  const { load } = require('resedit/cjs')
  const resedit = await load()
  const executableData = await fsp.readFile(executablePath)
  const executable = resedit.NtExecutable.from(executableData, { ignoreCert: true })
  const resources = resedit.NtExecutableResource.from(executable)
  const iconFile = resedit.Data.IconFile.from(icon)
  const iconGroups = resedit.Resource.IconGroupEntry.fromEntries(resources.entries)
  const targetGroups = iconGroups.length ? iconGroups : [{ id: 1, lang: 1033 }]
  for (const group of targetGroups) {
    resedit.Resource.IconGroupEntry.replaceIconsForResource(
      resources.entries,
      group.id,
      group.lang,
      iconFile.icons.map((item) => item.data)
    )
  }
  resources.outputResource(executable)
  await fsp.writeFile(executablePath, Buffer.from(executable.generate()))
}

// 复制一份带工作台图标的 electron.exe，供 npm run electron:ui 直接启动。
async function ensureWindowsRuntimeIcon (electronExecutablePath, options = {}) {
  const source = String(electronExecutablePath || '').trim()
  if (process.platform !== 'win32' || !source || !fs.existsSync(source)) return source
  const iconPath = options.iconPath || getWindowIconPath(options.iconDirectory)
  if (!iconPath || !fs.existsSync(iconPath) || !isIcoFile(fs.readFileSync(iconPath))) return source
  const brandedPath = options.brandedPath || getBrandedElectronExecutablePath(source)
  const stampPath = `${brandedPath}.stamp`
  const stamp = buildRuntimeIconStamp(source, iconPath)
  if (fs.existsSync(brandedPath) && fs.existsSync(stampPath) && fs.readFileSync(stampPath, 'utf8') === stamp) {
    return brandedPath
  }
  try {
    await fsp.copyFile(source, brandedPath)
    await replaceExecutableIcon(brandedPath, iconPath)
    await fsp.writeFile(stampPath, stamp)
    return brandedPath
  } catch (error) {
    if (fs.existsSync(brandedPath)) return brandedPath
    throw error
  }
}

// 判断缓冲区是否为任意合法 ICO，不强制要求 256 图层。
function isIcoFile (buffer) {
  return Boolean(buffer && buffer.length >= 6 && buffer.readUInt16LE(0) === 0 && buffer.readUInt16LE(2) === 1 && buffer.readUInt16LE(4) > 0)
}

function imageToRgbaPng (image, size) {
  const resized = image.resize({ width: size, height: size, quality: 'best' })
  if (typeof resized.toBitmap === 'function') {
    const bitmap = resized.toBitmap()
    const { width, height } = resized.getSize()
    const rgba = Buffer.alloc(width * height * 4)
    for (let index = 0; index < width * height; index += 1) {
      const offset = index * 4
      rgba[offset] = bitmap[offset + 2]
      rgba[offset + 1] = bitmap[offset + 1]
      rgba[offset + 2] = bitmap[offset]
      rgba[offset + 3] = bitmap[offset + 3] || 255
    }
    return encodeRgbaPng(width, height, rgba)
  }
  const png = resized.toPNG()
  if (isRgbaPng(png)) return png
  throw new Error('当前环境无法生成 RGBA PNG 图标图层')
}

// 读取指定图片或项目目录中的候选图片，全部不可用时返回基础默认图标。
function getSourceImage (iconDirectory, nativeImageApi, sourceImagePath = '') {
  if (sourceImagePath && fs.existsSync(sourceImagePath)) {
    const image = nativeImageApi.createFromPath(sourceImagePath)
    if (image && !image.isEmpty()) return image
  }
  for (const name of sourceImageNames) {
    const sourcePath = path.join(iconDirectory, name)
    if (!fs.existsSync(sourcePath)) continue
    const image = nativeImageApi.createFromPath(sourcePath)
    if (image && !image.isEmpty()) return image
  }
  return createDefaultImage(nativeImageApi)
}

// 获取 Electron 提供的图片处理接口，仅在确实需要生成图标时加载。
function getNativeImageApi () {
  const { nativeImage } = require('electron')
  if (!nativeImage) throw new Error('当前进程无法使用 Electron nativeImage 生成 Windows 图标')
  return nativeImage
}

// 复用有效 ICO；文件缺失或损坏时自动生成并返回可用图标路径。
async function ensureWindowsIcon (options = {}) {
  const iconDirectory = options.iconDirectory || getDefaultIconDirectory()
  const existingIconPath = options.existingIconPath || path.join(iconDirectory, 'icon.ico')
  const targetPath = options.targetPath || existingIconPath
  const existingIcon = await fsp.readFile(existingIconPath).catch(() => null)
  if (isValidIco(existingIcon)) {
    if (path.resolve(existingIconPath) === path.resolve(targetPath)) return existingIconPath
    await fsp.mkdir(path.dirname(targetPath), { recursive: true })
    await fsp.copyFile(existingIconPath, targetPath)
    return targetPath
  }

  const nativeImageApi = options.nativeImageApi || getNativeImageApi()
  const sourceImage = getSourceImage(iconDirectory, nativeImageApi, options.sourceImagePath)
  if (!sourceImage || sourceImage.isEmpty()) throw new Error('无法创建 Windows 图标图片')
  const frames = iconSizes.map((size) => ({
    size,
    data: imageToRgbaPng(sourceImage, size)
  }))
  const icon = createIcoBuffer(frames)
  await fsp.mkdir(path.dirname(targetPath), { recursive: true })
  await fsp.writeFile(targetPath, icon)
  return targetPath
}

// 将用户上传的图片或 ICO 落到构建可用的图标文件；未上传时使用默认图标。
async function materializeWindowsIcon (sourcePath, targetPath, options = {}) {
  const source = String(sourcePath || '').trim()
  if (source) {
    const existing = await fsp.readFile(source).catch(() => null)
    if (isIcoFile(existing)) {
      if (path.resolve(source) !== path.resolve(targetPath)) {
        await fsp.mkdir(path.dirname(targetPath), { recursive: true })
        await fsp.copyFile(source, targetPath)
      }
      return targetPath
    }
    return ensureWindowsIcon({
      ...options,
      sourceImagePath: source,
      existingIconPath: path.join(path.dirname(targetPath), `source-${path.basename(targetPath)}`),
      targetPath
    })
  }
  return ensureWindowsIcon({
    ...options,
    sourceImagePath: getDefaultAppIconPath(options.iconDirectory),
    targetPath
  })
}

module.exports = {
  buildRuntimeIconStamp,
  createIcoBuffer,
  encodeRgbaPng,
  ensureWindowsIcon,
  ensureWindowsRuntimeIcon,
  getBrandedElectronExecutablePath,
  getDefaultAppIconPath,
  getDefaultIconDirectory,
  getSourceImage,
  getWindowIconPath,
  imageToRgbaPng,
  isIcoFile,
  isRgbaPng,
  isValidIco,
  materializeWindowsIcon,
  replaceExecutableIcon,
}
