// 安装包自动更新地址：留空走本机本地目录，填写 http(s) 则从该目录读取 latest.yml。
const fs = require('fs')
const fsp = fs.promises
const http = require('http')
const os = require('os')
const path = require('path')
const { URL } = require('url')
const { pipeline } = require('node:stream/promises')
const { createHash, randomUUID } = require('node:crypto')

const LOCAL_FEED_TOKEN = 'local'
const BUILD_STAMP_PATTERN = /^\d{8}-\d{6}(?:-\d+)?$/
const LOCAL_FEED_FILE_PATTERN = /\.(ya?ml|exe|zip|blockmap|dmg|appimage)$/i

// 按工作区绝对路径生成固定应用标识，产品名称与安装信息变化不影响归属。
function getWorkspaceId (projectRoot) {
  if (!projectRoot || !path.isAbsolute(projectRoot)) throw new Error('生成应用标识需要项目工作区绝对路径')
  const id = createHash('sha256').update(path.resolve(projectRoot).toLowerCase()).digest('hex').slice(0, 16)
  return `workspace-${id}`
}

// 将产品名称转换成独立目录名，拒绝会指向更新根目录或父目录的标识。
function sanitizeProductKey (value) {
  const cleaned = String(value || 'app')
    .replace(/[^\w.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64)
  if (cleaned === '.' || cleaned === '..') throw new Error('本地更新产品标识不能为 . 或 ..')
  return cleaned || 'app'
}

function normalizeUpdateFeedUrl (input) {
  const text = String(input || '').trim()
  if (!text || /^local$/i.test(text)) {
    return { kind: 'local', url: LOCAL_FEED_TOKEN }
  }
  if (!/^https?:\/\//i.test(text)) {
    throw new Error('自动更新地址必须是 http 或 https 开头，留空则使用本地更新')
  }
  return { kind: 'remote', url: text.replace(/\/+$/, '') + '/' }
}

function getLocalUpdateDirectory (productKey) {
  return path.join(os.homedir(), '.electron-local-updates', sanitizeProductKey(productKey))
}

function hasLatestMetadata (directory) {
  return Boolean(directory) && fs.existsSync(path.join(directory, 'latest.yml'))
}

function readLatestYamlVersion (directory) {
  try {
    const text = fs.readFileSync(path.join(directory, 'latest.yml'), 'utf8')
    const match = String(text || '').match(/^\s*version:\s*["']?([0-9]+(?:\.[0-9]+)*)/m)
    return match ? match[1] : ''
  } catch {
    return ''
  }
}

function parseFeedVersionParts (value) {
  const text = String(value || '').trim().replace(/^v/i, '')
  if (!text) return null
  const parts = text.split('.')
  if (parts.some((part) => !/^\d+$/.test(part))) return null
  return parts.map((part) => Number(part))
}

function compareFeedVersions (left, right) {
  const a = parseFeedVersionParts(left)
  const b = parseFeedVersionParts(right)
  if (!a && !b) return 0
  if (!a) return -1
  if (!b) return 1
  const length = Math.max(a.length, b.length)
  for (let index = 0; index < length; index += 1) {
    const av = a[index] || 0
    const bv = b[index] || 0
    if (av !== bv) return av > bv ? 1 : -1
  }
  return 0
}

function readDirectoryFeed (directory) {
  const resolved = path.resolve(directory)
  const version = readLatestYamlVersion(resolved)
  if (!version) return null
  let mtimeMs = 0
  try {
    mtimeMs = fs.statSync(path.join(resolved, 'latest.yml')).mtimeMs
  } catch {}
  return { directory: resolved, version, mtimeMs }
}

function listLocalFeedCandidates (options = {}) {
  const candidates = []
  const seen = new Set()
  const add = (directory) => {
    if (!directory) return
    const resolved = path.resolve(directory)
    if (seen.has(resolved)) return
    seen.add(resolved)
    candidates.push(resolved)
  }
  const baked = String(options.localUpdateDir || '').trim()
  if (baked) {
    add(baked)
    try {
      for (const entry of fs.readdirSync(baked, { withFileTypes: true })) {
        if (entry.isDirectory()) add(path.join(baked, entry.name))
      }
    } catch {}
  }
  add(getLocalUpdateDirectory(options.productKey))
  return candidates
}

function resolveLocalUpdateDirectory (options = {}) {
  const ranked = listLocalFeedCandidates(options).map(readDirectoryFeed).filter(Boolean)
  if (!ranked.length) {
    const baked = String(options.localUpdateDir || '').trim()
    return baked ? path.resolve(baked) : getLocalUpdateDirectory(options.productKey)
  }
  ranked.sort((left, right) => {
    const versionDelta = compareFeedVersions(right.version, left.version)
    if (versionDelta !== 0) return versionDelta
    return right.mtimeMs - left.mtimeMs
  })
  return ranked[0].directory
}

function isBuildStampDirectory (directory) {
  return BUILD_STAMP_PATTERN.test(path.basename(directory || ''))
}

// 原子替换更新文件，安装包复制完毕后再发布元数据，避免读取到半成品。
async function copyUpdateFeedFiles (sourceDir, targetDir) {
  const resolvedSource = path.resolve(sourceDir)
  const resolvedTarget = path.resolve(targetDir)
  await fsp.mkdir(resolvedTarget, { recursive: true })
  const entries = await fsp.readdir(resolvedSource, { withFileTypes: true })
  const names = entries.filter((entry) => entry.isFile() && LOCAL_FEED_FILE_PATTERN.test(entry.name)).map((entry) => entry.name)
  names.sort((left, right) => Number(/\.ya?ml$/i.test(left)) - Number(/\.ya?ml$/i.test(right)))
  const copied = []
  for (const name of names) {
    const from = path.join(resolvedSource, name)
    const to = path.join(resolvedTarget, name)
    if (!path.relative(from, to)) continue
    const temporary = `${to}.${randomUUID()}.tmp`
    try {
      await fsp.copyFile(from, temporary)
      await fsp.rename(temporary, to)
    } finally {
      await fsp.rm(temporary, { force: true })
    }
    copied.push(name)
  }
  return copied
}

function assertPathInside (root, target) {
  const resolvedRoot = path.resolve(root)
  const resolvedTarget = path.resolve(target)
  const prefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : `${resolvedRoot}${path.sep}`
  if (resolvedTarget !== resolvedRoot && !resolvedTarget.startsWith(prefix)) {
    throw new Error('非法路径')
  }
  return resolvedTarget
}

function contentTypeOf (filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.yml' || ext === '.yaml') return 'text/yaml; charset=utf-8'
  if (ext === '.json') return 'application/json'
  return 'application/octet-stream'
}

function resolveLocalFeedFile (directory, pathname) {
  const requested = pathname || 'latest.yml'
  const direct = assertPathInside(directory, path.join(directory, requested))
  if (fs.existsSync(direct)) return direct
  const name = path.basename(requested)
  if (/^(stable|beta|dev|alpha)\.ya?ml$/i.test(name)) {
    return assertPathInside(directory, path.join(directory, 'latest.yml'))
  }
  return direct
}

// 通过流传输本地更新文件，避免大安装包被整份读入内存。
function startLocalUpdateServer (root) {
  const directory = path.resolve(root)
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (request, response) => {
      try {
        const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname).replace(/^\/+/, '')
        const target = resolveLocalFeedFile(directory, pathname)
        const stat = await fsp.stat(target)
        if (!stat.isFile()) throw new Error('请求的更新文件不存在')
        response.writeHead(200, {
          'Content-Type': contentTypeOf(target),
          'Content-Length': stat.size,
          'Cache-Control': 'no-store'
        })
        await pipeline(fs.createReadStream(target), response)
      } catch {
        if (response.headersSent || response.destroyed) {
          response.destroy()
          return
        }
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        response.end('not found')
      }
    })
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      resolve({ server, url: `http://127.0.0.1:${address.port}/`, directory })
    })
    server.on('error', reject)
  })
}

async function publishPlatformLiveFeed (sourceDir) {
  const resolvedSource = path.resolve(sourceDir)
  if (!isBuildStampDirectory(resolvedSource) || !hasLatestMetadata(resolvedSource)) return null
  const target = path.dirname(resolvedSource)
  await copyUpdateFeedFiles(resolvedSource, target)
  return hasLatestMetadata(target) ? target : null
}

// 发布到产品自己的本地更新目录，并防止清理操作删除源目录。
async function publishLocalUpdate (sourceDir, options = {}) {
  const resolvedSource = path.resolve(sourceDir)
  if (!fs.existsSync(resolvedSource)) throw new Error(`本地更新目录不存在：${resolvedSource}`)
  if (!hasLatestMetadata(resolvedSource)) throw new Error(`本地更新目录缺少 latest.yml：${resolvedSource}`)
  const target = getLocalUpdateDirectory(options.productKey)
  await fsp.mkdir(path.dirname(target), { recursive: true })
  const realTarget = fs.existsSync(target)
    ? await fsp.realpath(target)
    : path.join(await fsp.realpath(path.dirname(target)), path.basename(target))
  const sourceInsideTarget = path.relative(realTarget, await fsp.realpath(resolvedSource))
  if (!sourceInsideTarget) return { directory: target, linked: false }
  if (!path.isAbsolute(sourceInsideTarget) && sourceInsideTarget !== '..' && !sourceInsideTarget.startsWith(`..${path.sep}`)) {
    throw new Error('更新源目录不能位于将要清理的本地更新目录内')
  }
  await fsp.rm(target, { recursive: true, force: true })
  await fsp.mkdir(target, { recursive: true })
  await copyUpdateFeedFiles(resolvedSource, target)
  if (!hasLatestMetadata(target)) throw new Error(`无法写入本地更新目录：${target}`)
  return { directory: target, linked: false }
}

module.exports = {
  getWorkspaceId,
  LOCAL_FEED_TOKEN,
  compareFeedVersions,
  copyUpdateFeedFiles,
  getLocalUpdateDirectory,
  hasLatestMetadata,
  normalizeUpdateFeedUrl,
  publishLocalUpdate,
  publishPlatformLiveFeed,
  readLatestYamlVersion,
  resolveLocalUpdateDirectory,
  sanitizeProductKey,
  startLocalUpdateServer
}
