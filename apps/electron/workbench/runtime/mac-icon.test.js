const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { encodeRgbaPng } = require('./windows-icon')
const { createIcnsBuffer, ensureMacIcon, icnsTypes, isValidIcns } = require('./mac-icon')

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

// 生成指定宽高的 RGB PNG（非 RGBA），用于校验图层数据严格性。
function createRgbPng (width, height) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  const length = Buffer.alloc(4)
  length.writeUInt32BE(13, 0)
  return Buffer.concat([pngSignature, length, Buffer.from('IHDR'), ihdr, Buffer.alloc(4)])
}

// 生成指定边长的纯白 RGBA PNG 图层。
function createRgbaPngLayer (size) {
  return encodeRgbaPng(size, size, Buffer.alloc(size * size * 4, 255))
}

assert.equal(isValidIcns(Buffer.alloc(0)), false)
assert.equal(isValidIcns(Buffer.from('not-icns-payload......')), false)

// 只有小图层的 ICNS 不能作为应用图标使用。
const smallOnly = createIcnsBuffer([
  { type: 'icp4', data: createRgbaPngLayer(16) },
  { type: 'ic07', data: createRgbaPngLayer(128) }
])
assert.equal(isValidIcns(smallOnly), false)

const frames = Object.entries(icnsTypes).map(([type, size]) => ({ type, size, data: createRgbaPngLayer(size) }))
const fullIcns = createIcnsBuffer(frames)
assert.ok(isValidIcns(fullIcns))
assert.equal(fullIcns.readUInt32BE(4), fullIcns.length)

// RGB 图层、未知类型和截断数据都视为损坏。
assert.equal(isValidIcns(createIcnsBuffer([{ type: 'ic09', data: createRgbPng(512, 512) }])), false)
const unknownTypeIcns = Buffer.from(fullIcns)
unknownTypeIcns.write('icpp', 8, 'ascii')
assert.equal(isValidIcns(unknownTypeIcns), false)
assert.equal(isValidIcns(fullIcns.subarray(0, fullIcns.length - 4)), false)

// 模拟 Electron nativeImage：按请求尺寸返回 RGBA PNG 图层。
function createFakeNativeImageApi () {
  return {
    createFromPath: () => ({
      isEmpty: () => false,
      resize: ({ width, height }) => ({ toPNG: () => createRgbaPngLayer(width) })
    })
  }
}

async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'mac-icon-'))
  const iconDirectory = path.join(directory, 'icon')
  await fsp.mkdir(iconDirectory)
  const sourcePath = path.join(iconDirectory, 'icon.jpg')
  await fsp.writeFile(sourcePath, 'fake-image')
  const targetPath = path.join(iconDirectory, 'icon.icns')
  const nativeImageApi = createFakeNativeImageApi()

  const generated = await ensureMacIcon({ iconDirectory, sourceImagePath: sourcePath, nativeImageApi, targetPath })
  assert.equal(generated, targetPath)
  const icon = await fsp.readFile(targetPath)
  assert.ok(isValidIcns(icon))
  assert.equal(icon.readUInt32BE(4), icon.length)

  // 已有合法 ICNS 时直接复用，不再重新生成。
  const reused = await ensureMacIcon({ iconDirectory, existingIconPath: targetPath, nativeImageApi })
  assert.equal(reused, targetPath)
  assert.equal(isValidIcns(await fsp.readFile(targetPath)), true)

  try {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  }
  console.log('mac-icon.test.js passed')
}

main()
