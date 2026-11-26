const crypto = require('node:crypto')
const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { getBuildRollbackPaths } = require('./project-workspace')

const configFileNames = [
  'vite.config.js',
  'vite.config.ts',
  'vite.config.mjs',
  'vite.config.cjs',
  'vue.config.js',
  'vue.config.ts',
  'vue.config.mjs',
  'vue.config.cjs'
]

const webpackTemplateConfigFiles = [
  'config/index.js',
  'config/index.ts'
]

const nuxtConfigFiles = [
  'nuxt.config.js',
  'nuxt.config.ts',
  'nuxt.config.mjs'
]

const htmlFileNames = [
  'public/index.html',
  'index.html'
]

const envFileNames = [
  '.env',
  '.env.local',
  '.env.development',
  '.env.development.local',
  '.env.test',
  '.env.production',
  '.env.production.local',
  '.env.production.app',
  '.env.production.tender'
]

const configScanFileNames = [
  ...configFileNames,
  ...webpackTemplateConfigFiles,
  ...nuxtConfigFiles,
  'vite.config.js',
  'vite.config.ts',
  'vite.config.mjs'
]

const frontendEnvKey = /^(VUE_APP_|VITE_)/
const originEnvKey = /^(VUE_APP_|VITE_).*(URL|HOST|ORIGIN|BASE_API|BASE_SSO|API_BASE)/i
const defaultApiPrefixes = ['/api', '/sso', '/portal']
const apiOriginKeys = [
  'VUE_APP_BASE_SSO_URL',
  'VUE_APP_BASE_API_URL',
  'VUE_APP_BASE_REDIRECT_URL_HOST',
  'VUE_APP_API_URL',
  'VITE_API_URL',
  'VITE_APP_API',
  'VITE_APP_BASE_API',
  'VITE_BASE_API',
  'VITE_API_BASE'
]

const relativeValue = "'./'"

// 计算文件内容摘要，恢复时确认文件仍是本次临时改写的版本。
function getContentHash (content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

// 判断配置文件是否为 Vite 配置。
function isViteConfig (fileName) {
  return fileName.startsWith('vite.config.')
}

// 判断配置是否已经使用 Electron 可用的相对资源路径。
function hasRelativeAssetPath (content, fileName) {
  const field = isViteConfig(fileName) ? 'base' : 'publicPath'
  return new RegExp(`^\\s*${field}\\s*:\\s*['"]\\./['"]`, 'm').test(content)
}

// 检查非整行注释中的配置声明，供补丁条件判断。
function hasUncommentedMatch (content, pattern) {
  return String(content || '').split(/\r?\n/).some((line) => {
    const trimmed = line.trim()
    return trimmed && !trimmed.startsWith('//') && pattern.test(line)
  })
}

// 跳过整行注释中的旧配置，按实际匹配偏移替换以保留原注释和换行。
function replaceUncommentedMatch (content, pattern, replacement) {
  const source = String(content || '')
  const matcher = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g')
  for (const match of source.matchAll(matcher)) {
    const lineStart = source.lastIndexOf(String.fromCharCode(10), match.index - 1) + 1
    if (source.slice(lineStart, match.index).trimStart().startsWith('//')) continue
    return source.slice(0, match.index) + match[0].replace(pattern, replacement) + source.slice(match.index + match[0].length)
  }
  return source
}

// 为缺少相对路径的 Vite / Vue CLI 配置写入临时值，保留注释中的旧配置。
function applyAssetPathRewrite (content, fileName) {
  if (hasRelativeAssetPath(content, fileName)) return content
  const field = isViteConfig(fileName) ? 'base' : 'publicPath'
  if (hasUncommentedMatch(content, new RegExp(`^\\s*${field}\\s*:`))) {
    return replaceUncommentedMatch(content, new RegExp(`^(\\s*)${field}\\s*:\\s*[^,\\n]+`, 'm'), `$1${field}: ${relativeValue}`)
  }
  if (hasUncommentedMatch(content, /defineConfig\(\s*\{/)) {
    return replaceUncommentedMatch(content, /(defineConfig\(\s*\{)/, `$1\n  ${field}: ${relativeValue},`)
  }
  if (isViteConfig(fileName) && hasUncommentedMatch(content, /return\s*\{/)) {
    return replaceUncommentedMatch(content, /(return\s*\{)/, `$1\n    ${field}: ${relativeValue},`)
  }
  if (isViteConfig(fileName) && /export\s+default\s+defineConfig\(\s*(?:\([^)]*\)\s*=>\s*)?\{/.test(content)) {
    return replaceUncommentedMatch(content, /(export\s+default\s+defineConfig\(\s*(?:\([^)]*\)\s*=>\s*)?\{)/, `$1\n    ${field}: ${relativeValue},`)
  }
  if (hasUncommentedMatch(content, /module\.exports\s*=\s*\{/)) {
    return replaceUncommentedMatch(content, /(module\.exports\s*=\s*\{)/, `$1\n  ${field}: ${relativeValue},`)
  }
  const fallback = isViteConfig(fileName)
    ? `\nexport default { ${field}: ${relativeValue} }\n`
    : `\nmodule.exports = { ${field}: ${relativeValue} }\n`
  return `${String(content || '').trimEnd()}${fallback}`
}

// 去掉把 Vue 放到 CDN 全局变量的 webpack externals，避免 Electron 离线或拦截外网后白屏。
function stripWebpackCdnExternals (content) {
  return String(content || '')
    .replace(/['"]vue['"]\s*:\s*['"]Vue['"]\s*,?/g, '')
    .replace(/['"]vue-router['"]\s*:\s*['"]VueRouter['"]\s*,?/g, '')
    .replace(/['"]vuex['"]\s*:\s*['"]Vuex['"]\s*,?/g, '')
    .replace(/['"]element-ui['"]\s*:\s*['"]ElementUI['"]\s*,?/g, '')
    .replace(/['"]eleemnt-ui['"]\s*:\s*['"]ElementUI['"]\s*,?/g, '')
}

// 去掉页面里的 Vue / Element CDN 脚本，避免与打包进包内的运行时重复注册。
function stripCdnRuntimeScripts (content) {
  return String(content || '')
    .replace(/<script[^>]+src=["']https?:\/\/[^"']*(?:vue|element-ui)[^"']*["'][^>]*>\s*<\/script>\s*/gi, '')
}

function applyWebpackTemplatePathRewrite (content) {
  if (!/\bassetsPublicPath\s*:/.test(String(content || ''))) return content
  return String(content).replace(/\bassetsPublicPath\s*:\s*(['"])[^'"]*\1/g, 'assetsPublicPath: \'./\'')
}

// 只在实际 Vue CLI 配置中关闭并行构建，避免修改注释示例而漏掉有效配置。
function disableWebpackParallel (content, fileName) {
  if (!String(fileName).startsWith('vue.config.')) return content
  let text = String(content || '').replace(/\bparallel\s*:\s*true\b/g, 'parallel: false')
  if (hasUncommentedMatch(text, /^\s*parallel\s*:/)) {
    return replaceUncommentedMatch(text, /^(\s*)parallel\s*:\s*[^,\n]+/m, '$1parallel: false')
  }
  if (hasUncommentedMatch(text, /defineConfig\(\s*\{/)) {
    return replaceUncommentedMatch(text, /(defineConfig\(\s*\{)/, '$1\n  parallel: false,')
  }
  if (hasUncommentedMatch(text, /module\.exports\s*=\s*\{/)) {
    return replaceUncommentedMatch(text, /(module\.exports\s*=\s*\{)/, '$1\n  parallel: false,')
  }
  return text
}

function applyElectronPageRewrite (content, fileName) {
  if (/\.html$/i.test(fileName)) return stripCdnRuntimeScripts(content)
  if (webpackTemplateConfigFiles.includes(fileName)) return applyWebpackTemplatePathRewrite(content)
  let next = applyAssetPathRewrite(content, fileName)
  if (String(fileName).startsWith('vue.config.')) {
    next = stripWebpackCdnExternals(next)
    next = disableWebpackParallel(next, fileName)
  }
  return next
}

function parseEnvFile (content) {
  const result = {}
  for (const rawLine of String(content || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const text = line.startsWith('export ') ? line.slice(7).trim() : line
    const eq = text.indexOf('=')
    if (eq <= 0) continue
    const key = text.slice(0, eq).trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
    let value = text.slice(eq + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    result[key] = value
  }
  return result
}

function readEnvFileSync (filePath) {
  try {
    return parseEnvFile(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return {}
  }
}

function readMergedEnv (projectRoot, fileNames) {
  const merged = {}
  for (const fileName of fileNames) {
    Object.assign(merged, readEnvFileSync(path.join(projectRoot, fileName)))
  }
  return merged
}

function normalizeOrigin (value) {
  const text = String(value || '').trim()
  if (!/^https?:\/\//i.test(text)) return ''
  return text.replace(/\/+$/, '')
}

function collectProxyPrefixes (content) {
  const prefixes = []
  const pattern = /(['"`])(\/[^'"`]*?)\1\s*:\s*\{/g
  let match
  while ((match = pattern.exec(String(content || '')))) {
    const prefix = match[2].split('?')[0]
    if (prefix && prefix !== '/' && !prefixes.includes(prefix)) prefixes.push(prefix)
  }
  return prefixes
}

function collectHttpTargets (content) {
  const targets = []
  for (const line of String(content || '').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*')) continue
    const match = trimmed.match(/\btarget\s*:\s*(['"`])(https?:\/\/[^'"`]+)\1/i)
    if (!match) continue
    const origin = normalizeOrigin(match[2])
    if (origin && !targets.includes(origin)) targets.push(origin)
  }
  return targets
}

function firstOriginFromEnv (env) {
  for (const key of apiOriginKeys) {
    const origin = normalizeOrigin(env[key])
    if (origin) return origin
  }
  return ''
}

function detectDesktopApiConfig (projectRoot) {
  if (!projectRoot) return { origin: '', prefixes: [...defaultApiPrefixes] }
  const prefixes = [...defaultApiPrefixes]
  let origin = ''
  for (const fileName of [...new Set(configScanFileNames)]) {
    let content = ''
    try {
      content = fs.readFileSync(path.join(projectRoot, fileName), 'utf8')
    } catch {
      continue
    }
    for (const prefix of collectProxyPrefixes(content)) {
      if (!prefixes.includes(prefix)) prefixes.push(prefix)
    }
    if (!origin) {
      const targets = collectHttpTargets(content)
      if (targets.length) origin = targets[0]
    }
  }
  if (!origin) origin = firstOriginFromEnv(readMergedEnv(projectRoot, ['.env.development', '.env.development.local', '.env']))
  if (!origin) origin = firstOriginFromEnv(readMergedEnv(projectRoot, envFileNames))
  return { origin, prefixes }
}

function shouldBlankOriginEnv (key, value, origin) {
  if (!origin || !originEnvKey.test(key)) return false
  const current = normalizeOrigin(value)
  if (!current) return /^https?:\/\//i.test(String(value || '').trim()) && String(value || '').includes(origin)
  return current === origin || current.startsWith(`${origin}/`)
}

function formatEnvValue (value) {
  const text = String(value ?? '')
  if (!text) return ''
  if (/[\s#"']/.test(text)) return `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
  return text
}

function buildProductionEnvFallback (projectRoot) {
  const api = detectDesktopApiConfig(projectRoot)
  const development = readMergedEnv(projectRoot, ['.env', '.env.development', '.env.development.local'])
  const production = readMergedEnv(projectRoot, ['.env', '.env.production', '.env.production.local'])
  const lines = []
  const seen = new Set()
  const add = (key, value) => {
    if (seen.has(key)) return
    seen.add(key)
    lines.push(`${key}=${formatEnvValue(value)}`)
  }
  for (const [key, value] of Object.entries(development)) {
    if (!frontendEnvKey.test(key)) continue
    if (Object.prototype.hasOwnProperty.call(production, key) && production[key] !== '') continue
    add(key, shouldBlankOriginEnv(key, value, api.origin) ? '' : value)
  }
  for (const [key, value] of Object.entries({ ...development, ...production })) {
    if (shouldBlankOriginEnv(key, value, api.origin)) add(key, '')
  }
  if (api.origin && !seen.has('VUE_APP_BASE_SSO_URL') && !Object.prototype.hasOwnProperty.call(production, 'VUE_APP_BASE_SSO_URL')) {
    add('VUE_APP_BASE_SSO_URL', '')
  }
  if (!lines.length) return null
  return {
    block: `# electron-desktop-temp\n${lines.join('\n')}\n`
  }
}

function applyRouterHashRewrite (content) {
  let next = String(content || '')
  next = next.replace(/\bcreateWebHistory\s*\(\s*[\s\S]*?\)/g, 'createWebHashHistory()')
  next = next.replace(/\bcreateWebHistory\b/g, 'createWebHashHistory')
  next = next.replace(/createWebHashHistory(\s*,\s*createWebHashHistory)+/g, 'createWebHashHistory')
  next = next.replace(/\bmode\s*:\s*(['"])history\1/g, 'mode: $1hash$1')
  return next
}

function needsRouterHashRewrite (content) {
  const text = String(content || '')
  return /\bcreateWebHistory\b/.test(text) || /\bmode\s*:\s*(['"])history\1/.test(text)
}

// 收集实际路由入口，包含 Nuxt2 自定义路由模块默认使用的根目录文件。
async function listRouterPatchFiles (projectRoot) {
  const files = []
  const candidates = [
    'src/router.js',
    'src/router.ts',
    'src/router.mjs',
    'src/router.jsx',
    'src/router.tsx',
    'src/main.js',
    'src/main.ts',
    'src/renderer/router/index.js',
    'src/renderer/router/index.ts',
    'nuxt.config.js',
    'nuxt.config.ts',
    'nuxt.config.mjs'
  ]
  const nuxtPackage = await fsp.readFile(path.join(projectRoot, 'node_modules', 'nuxt', 'package.json'), 'utf8').then(JSON.parse).catch(() => ({}))
  if (String(nuxtPackage.version || '').startsWith('2.')) candidates.push('router.js')
  for (const relativePath of candidates) {
    if (await fsp.stat(path.join(projectRoot, relativePath)).catch(() => null)) files.push(relativePath)
  }
  for (const directory of ['src/router', 'src/renderer/router']) {
    const entries = await fsp.readdir(path.join(projectRoot, directory), { withFileTypes: true }).catch(() => [])
    for (const entry of entries) {
      if (!entry.isFile() || !/\.(js|ts|mjs|cjs|jsx|tsx)$/i.test(entry.name)) continue
      files.push(`${directory}/${entry.name}`)
    }
  }
  return [...new Set(files)]
}

function listEnvFallbackFiles (projectRoot) {
  const files = ['.env.production.local']
  for (const fileName of envFileNames) {
    if (!fileName.startsWith('.env.') || fileName.endsWith('.local')) continue
    if (!fs.existsSync(path.join(projectRoot, fileName))) continue
    const localName = `${fileName}.local`
    if (!files.includes(localName)) files.push(localName)
  }
  return files
}

async function applyRouterAndEnvPatches (projectRoot, patches) {
  for (const relativePath of await listRouterPatchFiles(projectRoot)) {
    const filePath = path.join(projectRoot, relativePath)
    const original = await fsp.readFile(filePath, 'utf8').catch(() => null)
    if (original === null || !needsRouterHashRewrite(original)) continue
    const patched = applyRouterHashRewrite(original)
    if (patched === original) continue
    await fsp.writeFile(filePath, patched, 'utf8')
    patches.push({ relativePath, original, hash: getContentHash(patched) })
  }
  const envPatch = buildProductionEnvFallback(projectRoot)
  if (!envPatch) return
  for (const relativePath of listEnvFallbackFiles(projectRoot)) {
    const filePath = path.join(projectRoot, relativePath)
    const original = await fsp.readFile(filePath, 'utf8').catch(() => null)
    const nextContent = original
      ? `${String(original).replace(/\s+$/, '')}\n${envPatch.block}`
      : envPatch.block
    await fsp.writeFile(filePath, nextContent, 'utf8')
    patches.push({ relativePath, original, hash: getContentHash(nextContent) })
  }
}

// 扫描项目配置并临时改成 Electron 可加载的相对路径和本地 Vue 运行时。
async function applyProjectAssetPathPatches (projectRoot) {
  const patches = []
  try {
    for (const fileName of [...configFileNames, ...webpackTemplateConfigFiles, ...htmlFileNames]) {
      const filePath = path.join(projectRoot, fileName)
      const original = await fsp.readFile(filePath, 'utf8').catch(() => null)
      if (original === null) continue
      const patched = applyElectronPageRewrite(original, fileName)
      if (patched === original) continue
      await fsp.writeFile(filePath, patched, 'utf8')
      patches.push({
        relativePath: fileName,
        original,
        hash: getContentHash(patched)
      })
    }
    const hasConfigFile = patches.some((item) => (
      configFileNames.includes(item.relativePath) || webpackTemplateConfigFiles.includes(item.relativePath)
    ))
    if (!hasConfigFile) {
      const existing = await Promise.all([
        ...configFileNames,
        ...webpackTemplateConfigFiles,
        ...nuxtConfigFiles
      ].map(async (name) => fsp.stat(path.join(projectRoot, name)).catch(() => null)))
      if (!existing.some(Boolean)) {
        const packageConfig = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8').catch(() => '{}'))
        const deps = { ...(packageConfig.dependencies || {}), ...(packageConfig.devDependencies || {}) }
        const isVite = Boolean(deps.vite)
        const relativePath = isVite ? 'vite.config.js' : 'vue.config.js'
        const nextContent = isVite
          ? `export default { base: './' }\n`
          : `module.exports = { publicPath: './' }\n`
        await fsp.writeFile(path.join(projectRoot, relativePath), nextContent, 'utf8')
        patches.push({ relativePath, original: null, hash: getContentHash(nextContent) })
      }
    }
    await applyRouterAndEnvPatches(projectRoot, patches)
  } catch (error) {
    await restoreProjectAssetPathPatches(projectRoot, patches)
    throw error
  }
  return patches
}

// 只恢复仍与本次补丁一致的文件，保留用户修改或删除后的状态。
async function restoreProjectAssetPathPatches (projectRoot, patches = []) {
  const skipped = []
  const restored = []
  for (const patch of patches) {
    const filePath = path.join(projectRoot, patch.relativePath)
    const current = await fsp.readFile(filePath, 'utf8').catch(() => null)
    if (current === patch.original) {
      restored.push(patch.relativePath)
      continue
    }
    if (current === null || !patch.hash || getContentHash(current) !== patch.hash) {
      skipped.push(patch.relativePath)
      continue
    }
    if (patch.original === null) {
      if (current !== null) await fsp.rm(filePath, { force: true })
      restored.push(patch.relativePath)
      continue
    }
    if (current !== patch.original) {
      await fsp.mkdir(path.dirname(filePath), { recursive: true })
      await fsp.writeFile(filePath, patch.original, 'utf8')
    }
    restored.push(patch.relativePath)
  }
  return { restored, skipped }
}

// 在回调期间临时改写资源路径，交由 Git 清理的配置保留至任务结束。
async function withProjectAssetPathPatch (projectRoot, callback) {
  const patches = await applyProjectAssetPathPatches(projectRoot)
  try {
    return await callback(patches)
  } finally {
    const rollbackPaths = await getBuildRollbackPaths(projectRoot, patches.map((patch) => patch.relativePath))
    await restoreProjectAssetPathPatches(projectRoot, patches.filter((patch) => rollbackPaths.has(patch.relativePath)))
  }
}

module.exports = {
  applyAssetPathRewrite,
  applyElectronPageRewrite,
  applyProjectAssetPathPatches,
  applyRouterHashRewrite,
  applyWebpackTemplatePathRewrite,
  buildProductionEnvFallback,
  configFileNames,
  detectDesktopApiConfig,
  hasRelativeAssetPath,
  htmlFileNames,
  restoreProjectAssetPathPatches,
  stripCdnRuntimeScripts,
  stripWebpackCdnExternals,
  webpackTemplateConfigFiles,
  withProjectAssetPathPatch
}
