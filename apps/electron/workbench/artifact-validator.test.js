const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { mock } = require('node:test')
const { inspectArtifactSignature, readPeCertificatePresence } = require('./artifact-validator')

// 在内存中构造 PE 证书表样本，避免不完整的 EXE 落盘触发杀软告警。
function createPe32Buffer (certificateSize) {
  const peOffset = 0x80
  const buffer = Buffer.alloc(peOffset + 264, 0)
  buffer.write('MZ', 0, 'ascii')
  buffer.writeUInt32LE(peOffset, 0x3C)
  buffer.write('PE\0\0', peOffset, 'ascii')
  buffer.writeUInt16LE(0x10b, peOffset + 24)
  buffer.writeUInt32LE(16, peOffset + 24 + 92)
  buffer.writeUInt32LE(certificateSize > 0 ? 0x200 : 0, peOffset + 24 + 96 + 32)
  buffer.writeUInt32LE(certificateSize, peOffset + 24 + 96 + 36)
  return buffer
}

// 验证签名状态必须来自实际校验，不能由证书表或旁路文件推断通过。
const main = async () => {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'artifact-validator-'))
  const unsignedPath = path.join(directory, 'unsigned.exe')
  const signedPath = path.join(directory, 'signed.exe')
  const linuxPath = path.join(directory, 'app.AppImage')
  const peBuffers = new Map([
    [unsignedPath, createPe32Buffer(0)],
    [signedPath, createPe32Buffer(512)]
  ])
  const originalOpenSync = fs.openSync
  const originalReadSync = fs.readSync
  const originalCloseSync = fs.closeSync
  try {
    // 只让两个 PE 样本返回内存缓冲区，其他路径保留真实文件打开行为。
    mock.method(fs, 'openSync', (filePath, ...args) => {
      return peBuffers.has(filePath) ? peBuffers.get(filePath) : originalOpenSync(filePath, ...args)
    })
    // 缓冲区只充当样本的读取句柄，真实文件描述符仍交给原生读取方法。
    mock.method(fs, 'readSync', (fd, ...args) => {
      if (!Buffer.isBuffer(fd)) return originalReadSync(fd, ...args)
      const [buffer, offset, length, position] = args
      return fd.copy(buffer, offset, position, position + length)
    })
    // 内存样本无须关闭，真实文件句柄仍按原逻辑释放。
    mock.method(fs, 'closeSync', (fd) => {
      if (!Buffer.isBuffer(fd)) return originalCloseSync(fd)
    })
    await fsp.writeFile(linuxPath, 'not-an-appimage')
    await fsp.writeFile(`${linuxPath}.sig`, 'not-a-signature')

    assert.equal(fs.existsSync(unsignedPath), false, '未签名 PE 测试样本不能落盘')
    assert.equal(fs.existsSync(signedPath), false, '带证书表的 PE 测试样本不能落盘')
    assert.equal(readPeCertificatePresence(unsignedPath), false)
    assert.equal(readPeCertificatePresence(signedPath), true)
    assert.equal(readPeCertificatePresence(path.join(directory, 'missing.exe')), null)
    assert.equal(readPeCertificatePresence(linuxPath), null)

    const calls = []
    // 记录签名检查命令，验证无签名工具时不会启动外部进程。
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

    // 模拟签名工具验证成功，确认状态与命令参数沿用实际校验结果。
    const verified = await inspectArtifactSignature(signedPath, 'win', async (command, args) => {
      calls.push({ command, args })
      return { code: 0, stdout: '', stderr: '' }
    }, { signTool: path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe') })
    assert.equal(verified.status, 'signed')
    assert.equal(verified.message, 'Authenticode 签名有效')
    assert.equal(calls.at(-1).command, path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe'))
    assert.deepEqual(calls.at(-1).args.slice(0, 3), ['verify', '/pa', '/q'])

    // 模拟签名工具验证失败，避免仅凭证书表就认定签名有效。
    const invalid = await inspectArtifactSignature(signedPath, 'win', async () => ({
      code: 1,
      stdout: '',
      stderr: 'SignTool Error: WinVerifyTrust returned error'
    }), { signTool: path.join(os.tmpdir(), 'qa-sign-tool', 'signtool.exe') })
    assert.equal(invalid.status, 'invalid')

  } finally {
    // 无论断言或文件创建是否失败，都先恢复真实读取方法，再清理本测试目录。
    mock.restoreAll()
    await fsp.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }

  const source = fs.readFileSync(path.join(__dirname, 'artifact-validator.js'), 'utf8')
  assert.doesNotMatch(source, /powershell\.exe/)
  assert.doesNotMatch(source, /WindowStyle/)
  console.log('artifact-validator.test.js ok')
}

// 输出测试错误并以失败状态退出，临时资源由 main 的 finally 负责释放。
main().catch((error) => {
  console.error(error)
  process.exit(1)
})
