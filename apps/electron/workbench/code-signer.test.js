const assert = require('assert')
const os = require('node:os')
const path = require('node:path')
const fsp = require('node:fs').promises
const { createWindowsSignArgs, redactSignArgs, resolveCertificate, signArtifact } = require('./code-signer')

async function main () {
  const previous = { ...process.env }
  delete process.env.WINDOWS_CERTIFICATE_FILE
  delete process.env.WINDOWS_CERTIFICATE_PASSWORD
  delete process.env.CSC_LINK
  delete process.env.CSC_KEY_PASSWORD
  delete process.env.WINDOWS_CERTIFICATE_SHA1

  const filePath = path.join(await fsp.mkdtemp(path.join(os.tmpdir(), 'sign-')), 'app.exe')
  await fsp.writeFile(filePath, 'MZ')

  const skipped = await signArtifact(filePath, { platform: 'win' }, async () => ({ code: 0, stdout: '', stderr: '' }))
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

  Object.assign(process.env, previous)
  console.log('code-signer.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
