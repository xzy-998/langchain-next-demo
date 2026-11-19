const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const { createFingerprint, preparePackagedNest, sameFingerprint } = require("./scripts/prepare-build")

// 从命令参数或当前系统确定目标平台。
function resolveTarget (argv = process.argv.slice(2)) {
  if (argv.includes('--win')) return 'win'
  if (argv.includes('--mac')) return 'mac'
  if (argv.includes('--linux')) return 'linux'
  if (process.platform === 'win32') return 'win'
  if (process.platform === 'darwin') return 'mac'
  return 'linux'
}

// 构建输出保留在 Electron 项目内，不依赖外层仓库目录结构。
function createBuilderArgs (target) {
  const directory = target === 'win' ? 'exe-dist' : `exe-dist-${target}`
  return [`--${target}`, ...(target === 'linux' ? ['tar.gz'] : []), `--config.directories.output=${directory}`]
}

// 检查当前平台的安装产物，避免跨平台文件误命中缓存。
function installerExists (target) {
  const outputs = {
    win: path.join(__dirname, 'exe-dist'),
    mac: path.join(__dirname, 'exe-dist-mac'),
    linux: path.join(__dirname, 'exe-dist-linux')
  }
  const directory = outputs[target]
  if (!fs.existsSync(directory)) return false
  const extension = { win: /\.exe$/i, mac: /\.dmg$/i, linux: /\.tar\.gz$/i }[target]
  return fs.readdirSync(directory).some((name) => extension.test(name))
}

// 仅在源码指纹和目标产物均有效时复用安装包，否则先准备目标平台的动漫后端。
async function packApp () {
  const target = resolveTarget()
  const fingerprint = await createFingerprint()
  const cachePath = path.join(__dirname, '.electron-data', 'pack-cache.json')
  let previous = {}
  try {
    previous = JSON.parse(fs.readFileSync(cachePath, 'utf8'))
  } catch {
    previous = {}
  }
  if (sameFingerprint(previous.fingerprint, fingerprint) && previous.target === target && installerExists(target)) {
    console.log(`[构建缓存] 跳过 electron-builder（${target} 安装包仍有效）`)
    return
  }
  await preparePackagedNest(target, fingerprint.nestBackend)
  const builder = path.join(__dirname, 'node_modules', 'electron-builder', 'cli.js')
  const result = spawnSync(process.execPath, [builder, ...createBuilderArgs(target), '--publish', 'never'], {
    cwd: __dirname,
    stdio: 'inherit',
    windowsHide: true
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`electron-builder 执行失败：${result.signal || result.status}`)
  fs.mkdirSync(path.dirname(cachePath), { recursive: true })
  fs.writeFileSync(cachePath, `${JSON.stringify({ target, fingerprint, packedAt: new Date().toISOString() }, null, 2)}\n`)
}

if (require.main === module) {
  packApp().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}

module.exports = { packApp, resolveTarget }
