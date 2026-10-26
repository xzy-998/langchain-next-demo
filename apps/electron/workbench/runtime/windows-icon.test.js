const assert = require('assert')
const path = require('path')
const {
  buildRuntimeIconStamp,
  createIcoBuffer,
  encodeRgbaPng,
  getBrandedElectronExecutablePath,
  getDefaultAppIconPath,
  isRgbaPng,
  isValidIco
} = require('./windows-icon')

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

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

assert.strictEqual(isValidIco(Buffer.alloc(0)), false)
assert.strictEqual(isRgbaPng(createRgbPng(256, 256)), false)

const rgbIco = createIcoBuffer([{ size: 256, data: createRgbPng(256, 256) }])
assert.strictEqual(isValidIco(rgbIco), false)

const rgba = Buffer.alloc(256 * 256 * 4, 255)
const png = encodeRgbaPng(256, 256, rgba)
assert.ok(isRgbaPng(png))
const ico = createIcoBuffer([{ size: 256, data: png }])
assert.ok(isValidIco(ico))

const defaultIcon = getDefaultAppIconPath()
assert.ok(defaultIcon.endsWith(`${path.sep}icon.jpg`) || defaultIcon.endsWith(`${path.sep}icon.png`))
assert.ok(require('fs').existsSync(defaultIcon))

assert.strictEqual(
  getBrandedElectronExecutablePath(path.join('C:', 'electron', 'dist', 'electron.exe')),
  path.join('C:', 'electron', 'dist', 'electron-visual-workbench.exe')
)
const stamp = buildRuntimeIconStamp(defaultIcon, defaultIcon)
assert.ok(stamp.includes(':'))
assert.strictEqual(stamp, buildRuntimeIconStamp(defaultIcon, defaultIcon))

console.log('windows-icon.test.js passed')
