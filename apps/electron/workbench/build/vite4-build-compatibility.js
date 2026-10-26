const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')

const compatibilityFlag = 'ELECTRON_VITE4_BUILD_COMPATIBILITY'
const cpuLimitName = 'ELECTRON_VITE_CPU_LIMIT'
const defaultCpuLimit = 2

// 读取目标项目实际安装的 Vite 主版本，无法读取时返回空值。
function getViteMajorVersion (projectRoot) {
  try {
    const packageFile = require.resolve('vite/package.json', { paths: [projectRoot] })
    const packageConfig = JSON.parse(fs.readFileSync(packageFile, 'utf8'))
    const majorVersion = Number.parseInt(String(packageConfig.version).split('.')[0], 10)
    return Number.isInteger(majorVersion) ? majorVersion : null
  } catch {
    return null
  }
}

// 将兼容脚本追加到 NODE_OPTIONS，确保 npm 启动的 Vite 子进程也会加载它。
function appendCompatibilityPreload (nodeOptions = '') {
  const compatibilityFile = __filename.replace(/\\/g, '/')
  if (nodeOptions.includes(compatibilityFile)) return nodeOptions
  return `${nodeOptions.trim()} --require="${compatibilityFile}"`.trim()
}

// 为已识别的 Vite 项目创建限制构建工作线程数量的环境。
function createBuildEnvironment (projectRoot, baseEnvironment = process.env) {
  if (getViteMajorVersion(projectRoot) === null) return baseEnvironment

  return {
    ...baseEnvironment,
    [compatibilityFlag]: '1',
    [cpuLimitName]: baseEnvironment[cpuLimitName] || String(defaultCpuLimit),
    NODE_OPTIONS: appendCompatibilityPreload(baseEnvironment.NODE_OPTIONS)
  }
}

// 从项目构建脚本或 Vite 默认文件名中查找真实配置文件。
async function resolveProjectViteConfig (projectRoot, buildScript) {
  let configuredPath = ''
  try {
    const packageConfig = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8'))
    const script = String(packageConfig.scripts?.[buildScript] || '')
    const match = script.match(/--config(?:=|\s+)(?:"([^"]+)"|'([^']+)'|([^\s]+))/)
    configuredPath = match?.[1] || match?.[2] || match?.[3] || ''
  } catch {}

  const candidates = configuredPath
    ? [path.resolve(projectRoot, configuredPath)]
    : ['vite.config.js', 'vite.config.mjs', 'vite.config.ts', 'vite.config.mts', 'vite.config.cjs', 'vite.config.cts'].map((name) => path.join(projectRoot, name))
  for (const candidate of candidates) {
    const stat = await fsp.stat(candidate).catch(() => null)
    if (stat?.isFile()) return candidate
  }
  return ''
}

// 以文件路径引入原配置，保留 TypeScript 导入，并按已安装版本选择内置压缩器以关闭 Terser 工作线程。
async function createViteWorkerSafeConfig (projectRoot, temporaryRoot, buildScript, options = {}) {
  const originalConfigPath = await resolveProjectViteConfig(projectRoot, buildScript)
  const safeConfigPath = path.join(temporaryRoot, 'vite.electron-safe.mjs')
  const originalImport = originalConfigPath
    ? `import originalConfig from ${JSON.stringify(originalConfigPath.replace(/\\/g, '/'))}\n`
    : 'const originalConfig = {}\n'
  const chromeTarget = options.chromeTarget ? JSON.stringify(options.chromeTarget) : ''
  const minifier = getViteMajorVersion(projectRoot) >= 8 ? 'oxc' : 'esbuild'
  const source = `${originalImport}
// 解析项目原始配置，并保留函数配置接收的 command 与 mode。
async function resolveOriginalConfig (environment) {
  const config = typeof originalConfig === 'function' ? await originalConfig(environment) : await originalConfig
  return config && typeof config === 'object' ? config : {}
}

// 使用当前 Vite 内置压缩器，避免 Terser Worker 和缺少可选 esbuild 导致构建失败。
export default async function createSafeConfig (environment) {
  const config = await resolveOriginalConfig(environment)
  return {
    ...config,
    base: './',
    build: {
      ...(config.build || {}),
      ${chromeTarget ? `target: ${chromeTarget},` : ''}
      minify: '${minifier}'
    }
  }
}
`
  await fsp.writeFile(safeConfigPath, source, 'utf8')
  return safeConfigPath
}

// 同时限制新旧 Node 的处理器数量接口，使不同版本 Vite 都减少 Terser Worker 并发。
function limitVisibleCpus (environment = process.env) {
  if (environment[compatibilityFlag] !== '1') return

  const configuredLimit = Number.parseInt(environment[cpuLimitName], 10)
  const cpuLimit = Number.isInteger(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : defaultCpuLimit
  const availableCpus = os.cpus()
  if (availableCpus.length > cpuLimit) os.cpus = () => availableCpus.slice(0, cpuLimit)
  if (typeof os.availableParallelism === 'function') {
    const availableParallelism = os.availableParallelism()
    if (availableParallelism > cpuLimit) os.availableParallelism = () => cpuLimit
  }
}

limitVisibleCpus()

module.exports = {
  createBuildEnvironment,
  createViteWorkerSafeConfig,
  getViteMajorVersion,
  limitVisibleCpus
}
