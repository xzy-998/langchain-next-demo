const assert = require('assert')
const os = require('node:os')
const path = require('node:path')
const fsp = require('node:fs').promises
const { createWindowsSignArgs, redactSignArgs, resolveCertificate, signArtifact } = require('./code-signer')

// 使用普通文本验证签名流程和参数处理，并在结束后恢复环境与清理临时文件。
async function main () {
  const previous = { ...process.env }
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'sign-'))
  try {
    delete process.env.WINDOWS_CERTIFICATE_FILE
    delete process.env.WINDOWS_CERTIFICATE_PASSWORD
    delete process.env.CSC_LINK
    delete process.env.CSC_KEY_PASSWORD
    delete process.env.WINDOWS_CERTIFICATE_SHA1

    // 此处只校验文件存在，无须创建 PE 文件或可执行文件样本。
    const filePath = path.join(directory, 'artifact.txt')
    await fsp.writeFile(filePath, '签名流程测试普通文本')

    // 未配置证书时必须直接跳过，不允许执行任何外部签名命令。
    const skipped = await signArtifact(filePath, { platform: 'win' }, async () => {
      throw new Error('未配置证书时不应执行签名命令')
    })
    assert.strictEqual(skipped.skipped, true)
    assert.ok(['no-certificate', 'host-unsupported'].includes(skipped.reason))

    const args = createWindowsSignArgs(filePath, {
      certificateFile: 'cert.pfx',
      password: 'super-secret',
      timestampUrl: 'http://timestamp.digicert.com'
    })
    assert.ok(args.includes('/p'))
    assert.ok(args.includes('super-secret'))
    const redacted = redactSignArgs(args)
    assert.ok(!redacted.includes('super-secret'))
    assert.ok(redacted.includes('[redacted]'))

    const resolved = resolveCertificate({ certificateFile: 'a.pfx', password: 'x' })
    assert.strictEqual(resolved.certificateFile, 'a.pfx')
  } finally {
    Object.assign(process.env, previous)
    await fsp.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }

  console.log('code-signer.test.js passed')
}

// 输出测试异常并设置失败退出状态，临时资源由 main 的 finally 负责清理。
main().catch((error) => {
  console.error(error)
  process.exit(1)
})
