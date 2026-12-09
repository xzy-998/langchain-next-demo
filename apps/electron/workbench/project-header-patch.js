const crypto = require('node:crypto')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { getBuildRollbackPaths } = require('./project-workspace')

const injectedHeaderDir = path.join(__dirname, '..', 'injected-runtime', 'vue-userList', 'src')
const appVueCandidates = ['src/App.vue', 'src/app.vue', 'App.vue', 'app.vue']
const shellRootTags = /^(div|main|section|el-config-provider|ElConfigProvider|config-provider|a-config-provider|n-config-provider)$/i
// 两个内置标题栏源文件中写死的默认底色，作为未选颜色时的回退值。
const defaultHeaderColorDeclaration = 'background-color: pink;'
const hexColorPattern = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const rgbColorPattern = /^rgba?\(\s*(?:\d{1,3}%?\s*)(?:,\s*\d{1,3}%?\s*){2}(?:,\s*(?:0|0?\.\d+|1)\s*)?\)$/i

// 只放行 hex 与 rgb(a) 字面量颜色，配置文件里的任意文本不得进入注入样式。
function normalizeHeaderColor (value) {
  const text = String(value || '').trim()
  if (hexColorPattern.test(text) || rgbColorPattern.test(text)) return text
  return ''
}

// 把标题栏源码的默认底色替换为打包配置选择的颜色；未选或非法颜色时保持原样。
function applyHeaderColor (content, headerColor) {
  const color = normalizeHeaderColor(headerColor)
  if (!color) return String(content || '')
  const index = String(content || '').indexOf(defaultHeaderColorDeclaration)
  if (index < 0) return String(content || '')
  return `${content.slice(0, index)}background-color: ${color};${content.slice(index + defaultHeaderColorDeclaration.length)}`
}

// 读取项目本机打包配置里的标题栏颜色；没有配置文件或颜色非法时返回空值。
function resolveProjectHeaderColor (projectRoot) {
  try {
    const raw = fs.readFileSync(path.join(projectRoot, '.electron-workbench', 'config.json'), 'utf8')
    const saved = JSON.parse(raw)
    return normalizeHeaderColor(saved?.config?.headerColor)
  } catch {
    return ''
  }
}

// 读取数据目录当前选中项目保存的标题栏颜色，供开发窗口启动时着色；异常一律回退空值。
function resolveSelectedProjectHeaderColorSync (dataRoot) {
  try {
    const raw = fs.readFileSync(path.join(dataRoot, 'workspace-selection.json'), 'utf8')
    const selectedRoot = String(JSON.parse(raw).selectedRoot || '').trim()
    if (!selectedRoot) return ''
    return resolveProjectHeaderColor(selectedRoot)
  } catch {
    return ''
  }
}

// 计算临时标题栏补丁内容摘要，恢复时避免覆盖用户在构建期间的修改。
function getContentHash (content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

// 读取目标项目 package.json，解析失败时返回空对象。
function readProjectPackageConfig (projectRoot) {
  try {
    return JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'))
  } catch {
    return {}
  }
}

function getDeclaredDependencies (packageConfig) {
  return {
    ...(packageConfig.dependencies || {}),
    ...(packageConfig.devDependencies || {}),
    ...(packageConfig.optionalDependencies || {})
  }
}

// 从依赖声明读取 Vue 主版本，无法识别时返回 0。
function detectVueMajor (projectRoot) {
  const vue = getDeclaredDependencies(readProjectPackageConfig(projectRoot)).vue
  const match = String(vue || '').match(/(\d+)/)
  return match ? Number(match[1]) : 0
}

// Vue 3 标题栏依赖 element-plus；没有该依赖时回退 Vue 2 标题栏，避免构建直接失败。
function detectUseVue3Header (projectRoot) {
  const deps = getDeclaredDependencies(readProjectPackageConfig(projectRoot))
  return detectVueMajor(projectRoot) >= 3 && Boolean(deps['element-plus'])
}

// 按目标项目框架选择已准备好的 Vue 2 或 Vue 3 标题栏源文件。
function getInjectedHeaderPath (useVue3) {
  return path.join(injectedHeaderDir, useVue3 ? 'header.vue3.vue' : 'header.vue')
}

function hasHeaderMount (content) {
  return /<headers\b/i.test(String(content || '')) || /from\s+['"][^'"]*header\.vue['"]/.test(String(content || ''))
}

function isInjectedHeaderSource (content) {
  const text = String(content || '')
  return /header-update/.test(text) && /appUpdate\s*\(/.test(text) && /reveiveMessage\s*\(/.test(text)
}

function resolveAppVueRelativePath (projectRoot) {
  return appVueCandidates.find((relativePath) => fs.existsSync(path.join(projectRoot, relativePath))) || ''
}

function resolveHeaderImportPath (appRelativePath, headerRelativePath = 'src/header.vue') {
  const normalized = String(appRelativePath || 'src/App.vue').replace(/\\/g, '/')
  const header = String(headerRelativePath || 'src/header.vue').replace(/\\/g, '/')
  const appDir = path.posix.dirname(normalized)
  const fromDir = appDir === '.' ? '.' : appDir
  let relative = path.posix.relative(fromDir, header)
  if (!relative || relative === path.posix.basename(header)) relative = `./${path.posix.basename(header)}`
  else if (!relative.startsWith('.')) relative = `./${relative}`
  return relative.replace(/\\/g, '/')
}

function headerJournalPath (projectRoot) {
  const id = crypto.createHash('sha256').update(path.resolve(projectRoot).toLowerCase()).digest('hex').slice(0, 16)
  return path.join(os.tmpdir(), 'electron-header-restore', `${id}.json`)
}

function isShellRoot (tag, attrs) {
  if (shellRootTags.test(tag)) return true
  return /\bid\s*=\s*(['"])app\1/.test(attrs || '')
}

// 使用现有纵向壳样式挂载标题栏，避免业务根节点的默认横向 flex 挤窄控制栏。
function insertHeaderIntoTemplate (content, vueMajor) {
  const match = String(content || '').match(/<template([^>]*)>([\s\S]*?)<\/template>/)
  if (!match) {
    return `<template>\n  <headers />\n</template>\n${content}`
  }
  const inner = match[2]
  const first = inner.match(/^\s*(?:<!--[\s\S]*?-->\s*)*<([A-Za-z][\w.-]*)([^>]*)>/)
  if (first) {
    const tag = first[1]
    const attrs = first[2] || ''
    const selfClosing = /\/\s*$/.test(attrs)
    const isRouterView = /^router-view$/i.test(tag)
    if (!selfClosing && !isRouterView && isShellRoot(tag, attrs)) {
      let rootOpening = first[0]
      if (/^(div|main|section)$/i.test(tag) && !/\bid\s*=\s*(['"])app\1/.test(attrs)) {
        const staticClass = /(^|\s)class\s*=\s*(['"])(.*?)\2/
        rootOpening = staticClass.test(rootOpening)
          ? rootOpening.replace(staticClass, (attribute, space, quote, classes) => `${space}class=${quote}${classes} electron-app-shell${quote}`)
          : rootOpening.replace(/>$/, ' class="electron-app-shell">')
      }
      const patchedInner = inner.replace(first[0], `${rootOpening}\n    <headers />`)
      return content.replace(match[0], `<template${match[1]}>${patchedInner}</template>`)
    }
  }
  if (vueMajor >= 3) {
    return content.replace(match[0], `<template${match[1]}>\n  <headers />${inner}</template>`)
  }
  return content.replace(match[0], `<template${match[1]}>\n  <div class="electron-app-shell">\n    <headers />${inner}\n  </div>\n</template>`)
}

// 插入独立 import 行，兼容脚本标签后紧接原有代码的 Vue 单文件组件。
function addHeaderScript (content, importPath) {
  const importLine = `import headers from '${importPath}';\n`
  const setupMatch = content.match(/<script(?=[^>]*\bsetup\b)([^>]*)>/)
  if (setupMatch) return content.replace(setupMatch[0], `${setupMatch[0]}\n${importLine}`)

  const scriptMatch = content.match(/<script(?![^>]*\bsetup\b)([^>]*)>/)
  if (scriptMatch) {
    let next = content.replace(scriptMatch[0], `${scriptMatch[0]}\n${importLine}`)
    if (/components\s*:\s*\{\s*\}/.test(next)) {
      return next.replace(/components\s*:\s*\{\s*\}/, 'components: { headers }')
    }
    if (/components\s*:\s*\{/.test(next)) {
      return next.replace(/components\s*:\s*\{/, 'components: {\n    headers,')
    }
    if (/export default\s*\{/.test(next)) {
      return next.replace(/export default\s*\{/, 'export default {\n  components: { headers },')
    }
    return next
  }

  const block = `<script>\n${importLine}\nexport default {\n  name: 'App',\n  components: { headers }\n}\n</script>\n`
  if (/<style\b/.test(content)) return content.replace(/<style\b/, `${block}<style`)
  return `${content.trim()}\n${block}`
}

// 将 App.vue 临时挂上 Electron 标题栏，保证打开窗口后能看到 header.vue。
function convertAppToUseHeader (content, vueMajor = 3, importPath = './header.vue') {
  if (hasHeaderMount(content)) return content
  return addHeaderScript(insertHeaderIntoTemplate(content, vueMajor), importPath)
}

// 将布局中的标题栏临时提升到模板根节点，并按 Vue 版本完成组件注册。
function convertLayoutToUseHeader (content, useVue3 = true, importPath = '@/header.vue') {
  if (hasHeaderMount(content)) return content
  const withoutPlaceholder = content.replace(/\s*<div class="menu-header">Header<\/div>/, '')
  const withHeader = useVue3
    ? withoutPlaceholder.replace(/<template([^>]*)>/, '<template$1>\n  <headers />')
    : withoutPlaceholder.replace(/(<template[^>]*>\s*<[A-Za-z][^>]*>)/, '$1\n  <headers />')
  const setupScript = withHeader.match(/<script setup([^>]*)>/)
  if (setupScript) return withHeader.replace(setupScript[0], `${setupScript[0]}\nimport headers from '${importPath}'`)

  const imported = withHeader.replace(/<script([^>]*)>/, `<script$1>\nimport headers from '${importPath}'`)
  if (/components\s*:\s*\{\s*\}/.test(imported)) {
    return imported.replace(/components\s*:\s*\{\s*\}/, 'components: { headers }')
  }
  if (/components\s*:\s*\{/.test(imported)) {
    return imported.replace(/components\s*:\s*\{/, 'components: {\n    headers,')
  }
  return imported.replace(/export default\s*\{/, 'export default {\n  components: { headers },')
}

// 记录并写入本次构建需要的标题栏源码和根组件补丁。
// 按项目壳组件的实际位置临时挂载标题栏，构建后通过恢复记录还原。
async function applyProjectHeaderPatches (projectRoot, sourceHeaderPath, useVue3, headerColor = '') {
  const patches = []
  const remember = async (relativePath, nextContent, createIfMissing = false) => {
    const filePath = path.join(projectRoot, relativePath)
    const original = await fsp.readFile(filePath, 'utf8').catch(() => null)
    if (original === null && !createIfMissing) return
    if (original === nextContent) return
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, nextContent, 'utf8')
    patches.push({ relativePath, original, hash: getContentHash(nextContent) })
  }

  try {
    const headerPath = path.join(projectRoot, 'src', 'header.vue')
    const existingHeader = await fsp.readFile(headerPath, 'utf8').catch(() => null)
    let headerSource = await fsp.readFile(sourceHeaderPath, 'utf8')
    headerSource = applyHeaderColor(headerSource, headerColor)
    const leftoverInjectedHeader = isInjectedHeaderSource(existingHeader)
    const vueMajor = detectVueMajor(projectRoot) || (useVue3 ? 3 : 2)
    const appRel = resolveAppVueRelativePath(projectRoot)
    const appSource = appRel ? await fsp.readFile(path.join(projectRoot, appRel), 'utf8').catch(() => null) : null
    const layoutRel = ['src/layout/index.vue', 'layout/index.vue'].find((relativePath) => fs.existsSync(path.join(projectRoot, relativePath))) || ''
    const layoutSource = layoutRel ? await fsp.readFile(path.join(projectRoot, layoutRel), 'utf8').catch(() => null) : null
    const alreadyMounted = hasHeaderMount(appSource) || hasHeaderMount(layoutSource)
    let headerRel = 'src/header.vue'
    if (existingHeader === null || leftoverInjectedHeader) {
      const before = patches.length
      await remember('src/header.vue', headerSource, true)
      if (leftoverInjectedHeader && patches.length > before) {
        const last = patches[patches.length - 1]
        if (last) last.original = null
      }
    } else if (!alreadyMounted) {
      headerRel = 'src/electron-header.vue'
      await remember(headerRel, headerSource, true)
    }

    // 为 TypeScript 壳组件补齐工具注入的 JavaScript 标题栏声明；沿用恢复记录且保留用户已有声明。
    const ownsHeader = existingHeader === null || leftoverInjectedHeader || !alreadyMounted
    const typedShell = /<script\b[^>]*\blang\s*=\s*['"]tsx?['"]/i.test(appSource ?? layoutSource ?? '')
    const declarationRel = `${headerRel}.d.ts`
    if (vueMajor >= 3 && ownsHeader && typedShell && !await fsp.stat(path.join(projectRoot, declarationRel)).catch(() => null)) {
      await remember(declarationRel, "import type { DefineComponent } from 'vue'\ndeclare const header: DefineComponent\nexport default header\n", true)
    }

    if (appRel && appSource !== null) {
      await remember(appRel, convertAppToUseHeader(appSource, vueMajor, resolveHeaderImportPath(appRel, headerRel)))
    } else if (layoutSource !== null) {
      const layoutImport = layoutRel === 'src/layout/index.vue'
        ? (headerRel === 'src/header.vue' ? '@/header.vue' : '@/electron-header.vue')
        : resolveHeaderImportPath(layoutRel, headerRel)
      await remember(layoutRel, convertLayoutToUseHeader(layoutSource, vueMajor >= 3, layoutImport))
    }
    await writeHeaderJournal(projectRoot, patches)
    return patches
  } catch (error) {
    await restoreProjectHeaderPatches(projectRoot, patches)
    throw error
  }
}

async function writeHeaderJournal (projectRoot, patches) {
  if (!patches.length) return
  const filePath = headerJournalPath(projectRoot)
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  await fsp.writeFile(filePath, `${JSON.stringify({ projectRoot: path.resolve(projectRoot), patches }, null, 2)}\n`)
}

async function restoreLeftoverHeaderPatches (projectRoot) {
  const filePath = headerJournalPath(projectRoot)
  const raw = await fsp.readFile(filePath, 'utf8').catch(() => '')
  if (!raw) return
  try {
    const journal = JSON.parse(raw)
    if (Array.isArray(journal.patches)) await restoreProjectHeaderPatches(projectRoot, journal.patches)
  } catch {
    /* 损坏的恢复记录直接丢掉，避免挡住本次构建 */
  }
  await fsp.rm(filePath, { force: true }).catch(() => {})
}

// 只恢复仍与注入结果一致的文件，不能覆盖用户后来修改或删除的源码。
async function restoreProjectHeaderPatches (projectRoot, patches = []) {
  const skipped = []
  for (const patch of patches) {
    const filePath = path.join(projectRoot, patch.relativePath)
    const current = await fsp.readFile(filePath, 'utf8').catch(() => null)
    if (current === patch.original) continue
    if (current === null || !patch.hash || getContentHash(current) !== patch.hash) {
      skipped.push(patch.relativePath)
      continue
    }
    if (patch.original === null) {
      if (current !== null) await fsp.rm(filePath, { force: true })
      continue
    }
    if (current !== patch.original) {
      await fsp.mkdir(path.dirname(filePath), { recursive: true })
      await fsp.writeFile(filePath, patch.original, 'utf8')
    }
  }
  await fsp.rm(headerJournalPath(projectRoot), { force: true }).catch(() => {})
  return { skipped }
}

// 在回调期间临时应用标题栏补丁，普通 Git 构建改动留给任务统一收尾。
async function withProjectHeaderPatch (projectRoot, sourceHeaderPath, useVue3, callback, headerColor = '') {
  await restoreLeftoverHeaderPatches(projectRoot)
  const patches = await applyProjectHeaderPatches(projectRoot, sourceHeaderPath, useVue3, headerColor)
  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await fsp.rm(path.join(projectRoot, 'node_modules', '.cache'), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {})
      await fsp.rm(path.join(projectRoot, 'node_modules', '.vite'), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {})
      const cacheGone = !await fsp.stat(path.join(projectRoot, 'node_modules', '.cache')).catch(() => null)
      if (cacheGone) break
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
    return await callback()
  } finally {
    const rollbackPaths = await getBuildRollbackPaths(projectRoot, patches.map((patch) => patch.relativePath))
    await restoreProjectHeaderPatches(projectRoot, patches.filter((patch) => rollbackPaths.has(patch.relativePath)))
  }
}

module.exports = {
  applyHeaderColor,
  applyProjectHeaderPatches,
  convertAppToUseHeader,
  convertLayoutToUseHeader,
  detectUseVue3Header,
  detectVueMajor,
  getInjectedHeaderPath,
  hasHeaderMount,
  isInjectedHeaderSource,
  normalizeHeaderColor,
  resolveAppVueRelativePath,
  resolveHeaderImportPath,
  resolveProjectHeaderColor,
  resolveSelectedProjectHeaderColorSync,
  restoreLeftoverHeaderPatches,
  restoreProjectHeaderPatches,
  withProjectHeaderPatch
}
