const fs = require('fs')
const path = require('path')

const defaultProjectName = 'vue-userList'

// 从启动参数中读取可选业务项目名，并阻止路径穿越参数。
function getProjectName (args = process.argv.slice(2)) {
  const projectIndex = args.findIndex((arg) => arg === '--project' || arg === '--project-name')
  const value = projectIndex >= 0
    ? args[projectIndex + 1]
    : args.find((arg) => !arg.startsWith('-') && arg !== '.' && arg !== '..')
  const projectName = String(value || process.env.ELECTRON_PROJECT_NAME || defaultProjectName).trim()
  if (!projectName || projectName === '.' || projectName === '..' || projectName.includes('/') || projectName.includes('\\')) {
    throw new Error('项目名只能是 apps/electron 下的目录名')
  }
  return projectName
}

// 返回指定业务项目的绝对目录。
function getProjectRoot (projectName = getProjectName()) {
  // 工作台执行外部项目命令时通过环境变量传入已由用户选择的项目根目录。
  const externalRoot = String(process.env.ELECTRON_PROJECT_ROOT || '').trim()
  if (externalRoot && path.isAbsolute(externalRoot)) return path.resolve(externalRoot)
  return path.join(path.resolve(__dirname, "../.."), projectName)
}

// 返回项目目录名，供构建日志和安装包默认值使用。
function getProjectDisplayName (projectRoot) {
  const root = String(projectRoot || '').trim()
  return root ? path.basename(path.resolve(root)) : defaultProjectName
}

// 将项目名转换为可安全用于临时目录和 updater 缓存的短标识。
function createProjectSlug (value, fallback = 'electron-app') {
  const slug = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
  return slug || fallback
}

// 根据当前项目目录名生成首次填入的 NSIS 产品标识。
function createInstallerIdentity (projectName) {
  const raw = String(projectName || '').trim()
  const safe = raw.replace(/[\\/:*?"<>|]/g, '-').replace(/[. ]+$/g, '') || 'electron-app'
  return {
    productName: safe,
    productPathname: `${safe}_PC`,
    installAppendPath: safe,
    defaultSetupPath: '',
    outputName: `${safe}_Setup.exe`
  }
}

// 合并项目声明的全部依赖，供构建工具识别使用。
function getProjectDependencies (packageConfig) {
  return {
    ...(packageConfig.dependencies || {}),
    ...(packageConfig.devDependencies || {}),
    ...(packageConfig.optionalDependencies || {})
  }
}

// 判断项目根目录是否包含指定配置文件。
function hasProjectFile (projectRoot, fileNames) {
  return fileNames.some((fileName) => fs.existsSync(path.join(projectRoot, fileName)))
}

const defaultOutputDirectoryCandidates = [
  'dist',
  'demo-web',
  'build',
  '.output/public',
  'dist/build/h5',
  'dist/dev/h5',
  'docs/.vuepress/dist'
]

// 读取旧版 webpack 模板 config/index.js 中的 assetsRoot。
function getWebpackTemplateOutputDirectory (projectRoot) {
  const configPath = path.join(projectRoot, 'config', 'index.js')
  let content = ''
  try {
    content = fs.readFileSync(configPath, 'utf8')
  } catch {
    return ''
  }
  const match = content.match(/assetsRoot\s*:\s*path\.resolve\(__dirname,\s*['"]([^'"]+)['"]\)/)
  if (!match?.[1]) return ''
  return path.relative(projectRoot, path.resolve(path.dirname(configPath), match[1].trim())) || 'dist'
}

// 从 Vue CLI、Vite 或 webpack 模板配置中读取前端构建输出目录。
function getConfiguredOutputDirectory (projectRoot) {
  const configFiles = [
    'vue.config.js', 'vue.config.ts', 'vue.config.mjs', 'vue.config.cjs',
    'vite.config.js', 'vite.config.ts', 'vite.config.mjs', 'vite.config.cjs'
  ]
  for (const fileName of configFiles) {
    let content = ''
    try {
      content = fs.readFileSync(path.join(projectRoot, fileName), 'utf8')
    } catch {
      continue
    }
    const match = content.match(/\b(?:outputDir|outDir)\s*:\s*["'`]([^"'`]+)["'`]/)
    if (match?.[1]) return match[1].trim()
  }
  return getWebpackTemplateOutputDirectory(projectRoot)
}

// 选择 Electron 可加载的静态页面构建脚本，兼容无 build、Nuxt generate、H5 与生产脚本。
function detectFrontendBuildScript (packageConfig) {
  const scripts = packageConfig?.scripts || {}
  const dependencies = getProjectDependencies(packageConfig || {})
  if (dependencies.nuxt && scripts.generate) return 'generate'
  const preferred = ['build2', 'build', 'build:prod', 'build:h5', 'generate', 'build:stage']
  return preferred.find((name) => scripts[name]) || ''
}

// 把页面里的根路径资源改成相对路径，避免 workbench:// 协议把 /static 解析成错误主机名后白屏。
function rewriteAbsolutePageAssets (html) {
  return String(html || '').replace(/(src|href)=(["'])\/(?!\/)/gi, '$1=$2./')
}

// 返回实际存在页面的业务构建目录，兼容外部项目自定义输出目录。
function resolveProjectOutputDirectory (projectRoot, extraCandidates = []) {
  const configured = getConfiguredOutputDirectory(projectRoot)
  const candidates = configured ? [configured] : []
  // Vue2 SSR 的动态输出只补充有标准清单的客户端目录，不执行配置或扫描任意子目录。
  try {
    const dependencies = getProjectDependencies(JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')))
    const client = path.resolve(projectRoot, configured || 'dist', 'client')
    if (dependencies['vue-server-renderer'] && fs.existsSync(path.join(client, 'vue-ssr-client-manifest.json'))) candidates.push(client)
  } catch {}
  candidates.push(...defaultOutputDirectoryCandidates, ...extraCandidates)
  const seen = new Set()
  for (const candidate of candidates) {
    const key = String(candidate || '').replace(/\\/g, '/').toLowerCase()
    if (!candidate || seen.has(key)) continue
    seen.add(key)
    const outputDirectory = path.isAbsolute(candidate) ? candidate : path.join(projectRoot, candidate)
    if (fs.existsSync(path.join(outputDirectory, 'index.html'))) return path.resolve(outputDirectory)
  }
  const fallback = configured || 'dist'
  return path.resolve(path.isAbsolute(fallback) ? fallback : path.join(projectRoot, fallback))
}

// 把构建产物收集到 Electron 使用的 vue-dist，并改写绝对资源路径。
// 收集已生成的静态页面，仅在明确的 Nuxt2 generate 流程中使用其 SPA 入口。
async function collectFrontendOutput (projectRoot, targetVueDist, { nuxt2Generate = false } = {}) {
  const fsp = fs.promises
  await fsp.mkdir(targetVueDist, { recursive: true })
  let indexPath = path.join(targetVueDist, 'index.html')
  if (!fs.existsSync(indexPath)) {
    const source = resolveProjectOutputDirectory(projectRoot)
    const sourceIndex = path.join(source, 'index.html')
    const useNuxt2Fallback = nuxt2Generate && !fs.existsSync(sourceIndex) && fs.existsSync(path.join(source, '200.html'))
    if (!fs.existsSync(sourceIndex) && !useNuxt2Fallback) {
      throw new Error(`页面构建完成后未找到 index.html：${indexPath}`)
    }
    if (useNuxt2Fallback && path.resolve(source) === path.resolve(targetVueDist)) {
      throw new Error('Nuxt2 SPA 入口需要独立输出目录，不能覆盖业务生成目录')
    }
    if (path.resolve(source) !== path.resolve(targetVueDist)) {
      await fsp.cp(source, targetVueDist, { recursive: true })
    }
    indexPath = path.join(targetVueDist, 'index.html')
    // 只向独立的安装包页面目录补写入口，保留业务生成目录中的原始 200.html。
    if (useNuxt2Fallback) await fsp.copyFile(path.join(targetVueDist, '200.html'), indexPath)
  }
  const original = await fsp.readFile(indexPath, 'utf8')
  const rewritten = rewriteAbsolutePageAssets(original)
  if (rewritten !== original) await fsp.writeFile(indexPath, rewritten, 'utf8')
  return indexPath
}

// 根据构建脚本、直接依赖和配置文件识别业务项目的构建工具。
function detectProjectBuildMode (projectRoot = getProjectRoot()) {
  const packagePath = path.join(projectRoot, 'package.json')
  if (!fs.existsSync(packagePath)) throw new Error(`目标项目缺少 package.json：${projectRoot}`)

  const packageConfig = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
  const dependencies = getProjectDependencies(packageConfig)
  const buildScript = String(packageConfig.scripts?.build || '')
  if (/\bvite(?:\.cmd)?\b/i.test(buildScript)) return 'vite'
  if (/\bnuxt(?:\.cmd)?\b/i.test(buildScript) && (Boolean(dependencies.nuxt) || hasProjectFile(projectRoot, ['nuxt.config.ts', 'nuxt.config.js', 'nuxt.config.mjs']))) {
    return Number.parseInt(String(dependencies.nuxt || dependencies.vue || '3').match(/(\d+)/)?.[1] || '3', 10) >= 3 ? 'vite' : 'webpack'
  }
  if (/\b(?:webpack|vue-cli-service)(?:\.cmd)?\b/i.test(buildScript)) return 'webpack'

  const hasVite = Boolean(dependencies.vite) || hasProjectFile(projectRoot, [
    'vite.config.js', 'vite.config.mjs', 'vite.config.cjs',
    'vite.config.ts', 'vite.config.mts', 'vite.config.cts'
  ])
  const hasWebpack = Boolean(dependencies.webpack || dependencies['@vue/cli-service']) || hasProjectFile(projectRoot, [
    'vue.config.js', 'webpack.config.js', 'webpack.config.cjs', 'webpack.config.mjs',
    'config/index.js'
  ])
  if (hasVite && !hasWebpack) return 'vite'
  if (hasWebpack && !hasVite) return 'webpack'
  throw new Error(`无法识别项目构建工具，请检查 build 脚本、依赖或配置文件：${projectRoot}`)
}

module.exports = {
  collectFrontendOutput,
  createInstallerIdentity,
  createProjectSlug,
  defaultOutputDirectoryCandidates,
  defaultProjectName,
  detectFrontendBuildScript,
  detectProjectBuildMode,
  getProjectDisplayName,
  getConfiguredOutputDirectory,
  getProjectName,
  getProjectRoot,
  resolveProjectOutputDirectory,
  rewriteAbsolutePageAssets,
}
