const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')

const appRoot = path.resolve(__dirname, "..")

// 递归复制资源目录，并记录每个文件的大小和摘要。
async function copyResourceFiles (sourceDirectory, targetDirectory, relativeRoot = '') {
  const sourceStat = await fsp.stat(sourceDirectory)
  if (sourceStat.isFile()) {
    const relativePath = path.posix.join(relativeRoot, path.basename(sourceDirectory))
    const targetPath = path.join(targetDirectory, ...relativePath.split('/'))
    await fsp.mkdir(path.dirname(targetPath), { recursive: true })
    await fsp.copyFile(sourceDirectory, targetPath)
    const content = await fsp.readFile(sourceDirectory)
    return [{ path: relativePath, size: content.length, sha256: crypto.createHash('sha256').update(content).digest('hex') }]
  }
  const entries = await fsp.readdir(sourceDirectory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const sourcePath = path.join(sourceDirectory, entry.name)
    const relativePath = path.posix.join(relativeRoot, entry.name)
    const targetPath = path.join(targetDirectory, ...relativePath.split('/'))
    if (entry.isDirectory()) files.push(...await copyResourceFiles(sourcePath, targetDirectory, relativePath))
    else if (entry.isFile()) {
      await fsp.mkdir(path.dirname(targetPath), { recursive: true })
      await fsp.copyFile(sourcePath, targetPath)
      const content = await fsp.readFile(sourcePath)
      files.push({ path: relativePath, size: content.length, sha256: crypto.createHash('sha256').update(content).digest('hex') })
    }
  }
  return files
}

// 创建一个可由 Electron 工作台离线校验和安装的资源包目录。
async function createResourcePack (outputRoot, id, version, sources) {
  const targetRoot = path.join(outputRoot, id, version)
  await fsp.rm(targetRoot, { recursive: true, force: true })
  await fsp.mkdir(targetRoot, { recursive: true })
  const files = []
  for (const source of sources) files.push(...await copyResourceFiles(source.path, targetRoot, source.target || ''))
  const manifest = { format: 1, id, version, files: files.sort((left, right) => left.path.localeCompare(right.path)) }
  await fsp.writeFile(path.join(targetRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  return targetRoot
}

// 生成工具链、皮肤模板和业务示例三个独立资源包，避免它们进入主安装包。
async function main () {
  const version = String(process.argv[2] || '1.0.0')
  if (!/^[a-zA-Z0-9._-]+$/.test(version)) throw new Error('资源包版本无效')
  const outputRoot = path.join(appRoot, 'resource-packs-dist')
  const demo1 = path.join(appRoot, 'UnitySetupSkinNSIS-demo1')
  const demo2 = path.join(appRoot, 'UnitySetupSkinNSIS-demo2')
  const outputs = []
  outputs.push(await createResourcePack(outputRoot, 'nsis-toolchain', version, [
    { path: path.join(demo1, 'NSIS'), target: 'NSIS' },
    { path: path.join(demo1, '7z.exe') },
    { path: path.join(demo1, '7z.dll') },
    { path: path.join(demo1, '7z-modern'), target: '7z-modern' }
  ]))
  outputs.push(await createResourcePack(outputRoot, 'nsis-templates', version, [
    { path: path.join(demo1, 'SetupScripts', 'commonfunc.nsh'), target: 'UnitySetupSkinNSIS-demo1/SetupScripts' },
    { path: path.join(demo1, 'SetupScripts', 'unitychan'), target: 'UnitySetupSkinNSIS-demo1/SetupScripts/unitychan' },
    { path: path.join(demo2, 'SetupScripts', 'commonfunc.nsh'), target: 'UnitySetupSkinNSIS-demo2/SetupScripts' },
    { path: path.join(demo2, 'SetupScripts', 'nim'), target: 'UnitySetupSkinNSIS-demo2/SetupScripts/nim' }
  ]))
  outputs.push(await createResourcePack(outputRoot, 'business-sample', version, [
    { path: path.join(appRoot, 'injected-runtime', 'vue-userList', 'electron'), target: 'vue-userlist-runtime' },
    // 使用副本构建后导出的准备产物，原业务目录不再承载工具的编译输出。
    { path: path.join(appRoot, '.electron-data', 'prepared-business-dist'), target: 'vue-userlist-dist' }
  ]))
  console.log(`资源包已生成：\n${outputs.join('\n')}`)
}

if (require.main === module) main().catch((error) => { console.error(error.message); process.exitCode = 1 })

module.exports = { copyResourceFiles, createResourcePack }
