const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { inspectArtifactSignature, readPeCertificatePresence } = require('./artifact-validator')

function writePe32 (filePath, certificateSize) {
  const peOffset = 0x80
  const buffer = Buffer.alloc(peOffset + 264, 0)
  buffer.write('MZ', 0, 'ascii')
  buffer.writeUInt32LE(peOffset, 0x3C)
  buffer.write('PE\0\0', peOffset, 'ascii')
  buffer.writeUInt16LE(0x10b, peOffset + 24)
  buffer.writeUInt32LE(16, peOffset + 24 + 92)
  buffer.writeUInt32LE(certificateSize > 0 ? 0x200 : 0, peOffset + 24 + 96 + 32)
  buffer.writeUInt32LE(certificateSize, peOffset + 24 + 96 + 36)
  fs.writeFileSync(filePath, buffer)
}

// 验证签名状态必须来自实际校验，不能由证书表或旁路文件推断通过。
const main = async () => {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'artifact-validator-'))
  const unsignedPath = path.join(directory, 'unsigned.exe')
  const signedPath = path.join(directory, 'signed.exe')
  const linuxPath = path.join(directory, 'app.AppImage')
  writePe32(unsignedPath, 0)
  writePe32(signedPath, 512)
  await fsp.writeFile(linuxPath, 'not-an-appimage')
  await fsp.writeFile(`${linuxPath}.sig`, 'not-a-signature')

  assert.equal(readPeCertificatePresence(unsignedPath), false)
  assert.equal(readPeCertificatePresence(signedPath), true)
  assert.equal(readPeCertificatePresence(path.join(directory, 'missing.exe')), null)

  const calls = []
  const runner = async (command, args) => {
    calls.push({ command, args })
    return { code: 1, stdout: '', stderr: 'unexpected' }
  }

  const unsigned = await inspectArtifactSignature(unsignedPath, 'win', runner, { signTool: '' })
  assert.equal(unsigned.status, 'unsigned')
  assert.equal(calls.length, 0)

  const embedded = await inspectArtifactSignature(signedPath, 'win', runner, { signTool: '' })
  assert.equal(embedded.status, 'unavailable')
  assert.match(embedded.message, /未校验信任链/)
  assert.equal(calls.length, 0)

  const detached = await inspectArtifactSignature(linuxPath, 'linux')
  assert.equal(detached.status, 'unavailable')
  assert.match(detached.message, /公钥|验证/)

  const verified = await inspectArtifactSignature(signedPath, 'win', async (command, args) => {
    calls.push({ command, args })
    return { code: 0, stdout: '', stderr: '' }
  }, { signTool: path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe') })
  assert.equal(verified.status, 'signed')
  assert.equal(verified.message, 'Authenticode 签名有效')
  assert.equal(calls.at(-1).command, path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe'))
  assert.deepEqual(calls.at(-1).args.slice(0, 3), ['verify', '/pa', '/q'])

  const invalid = await inspectArtifactSignature(signedPath, 'win', async () => ({
    code: 1,
    stdout: '',
    stderr: 'SignTool Error: WinVerifyTrust returned error'
  }), { signTool: path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe') })
  assert.equal(invalid.status, 'invalid')

  const source = fs.readFileSync(path.join(__dirname, 'artifact-validator.js'), 'utf8')
  assert.doesNotMatch(source, /powershell\.exe/)
  assert.doesNotMatch(source, /WindowStyle/)

  // Windows 对临时 PE 文件的短暂占用不能误判为签名校验失败，持续占用仍抛出清理错误。
  await fsp.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  console.log('artifact-validator.test.js ok')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
