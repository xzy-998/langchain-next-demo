const http = require('node:http')
const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { URL } = require('node:url')
const yaml = require('js-yaml')
const crypto = require('node:crypto')
const { pipeline } = require('node:stream/promises')
const { getProjectOutputRoot } = require("./project/project-output")
const { assertPathInside } = require('./ipc-guard')
const { calculateArtifactDigests } = require('./artifact-validator')

function contentTypeOf (filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.yml' || ext === '.yaml') return 'text/yaml; charset=utf-8'
  if (ext === '.json') return 'application/json'
  return 'application/octet-stream'
}

async function findMetadataFile (files, platform) {
  const expected = platform === 'mac' ? 'latest-mac.yml' : platform === 'linux' ? 'latest-linux.yml' : 'latest.yml'
  const matches = files.filter((filePath) => path.basename(filePath) === expected)
  const candidates = matches.length ? matches : files.filter((filePath) => /^latest.*\.yml$/i.test(path.basename(filePath)))
  if (!candidates.length) return ''
  const ranked = await Promise.all(candidates.map(async (filePath) => {
    const stat = await fsp.stat(filePath).catch(() => null)
    return { filePath, mtimeMs: stat?.mtimeMs || 0 }
  }))
  ranked.sort((left, right) => right.mtimeMs - left.mtimeMs || right.filePath.localeCompare(left.filePath))
  return ranked[0].filePath
}

async function listFiles (directory) {
  const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await listFiles(fullPath))
    else if (entry.isFile()) files.push(fullPath)
  }
  return files
}

function startStaticServer (root) {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname).replace(/^\/+/, '')
      const target = assertPathInside(root, path.join(root, pathname || 'latest.yml'), '演练文件')
      const stat = await fsp.stat(target)
      if (!stat.isFile()) throw new Error('演练附件不是文件')
      response.writeHead(200, { 'Content-Type': contentTypeOf(target), 'Content-Length': stat.size, 'Cache-Control': 'no-store' })
      await pipeline(fs.createReadStream(target), response)
    } catch {
      if (!response.headersSent) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        response.end('not found')
      } else response.destroy()
    }
  })
  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => resolve(server))
    server.on('error', reject)
  })
}

// 逐块计算下载体积和摘要，避免大安装包在两端重复占用整包内存。
async function fetchDigest (url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`下载失败 HTTP ${response.status}：${url}`)
  const hash = crypto.createHash('sha256')
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    hash.update(chunk)
  }
  return { sha256: hash.digest('hex'), size, status: response.status, url }
}

async function rehearseUpdate (project, platform = 'win') {
  const outputRoot = project.outputRoot ? path.resolve(project.outputRoot) : getProjectOutputRoot(project.root)
  if (!fs.existsSync(outputRoot)) throw new Error('当前项目还没有产物目录，请先生成安装包')
  const files = await listFiles(outputRoot)
  const metadataPath = await findMetadataFile(files, platform)
  if (!metadataPath) throw new Error('找不到 latest.yml，请先生成安装包')
  const metadataDir = path.dirname(metadataPath)
  const metadata = yaml.load(await fsp.readFile(metadataPath, 'utf8'))
  if (!metadata || typeof metadata !== 'object') throw new Error('latest.yml 无法解析')
  const names = []
    .concat(Array.isArray(metadata.files) ? metadata.files.map((item) => item?.url || item?.path) : [])
    .concat(metadata.path ? [metadata.path] : [])
    .concat(Array.isArray(metadata.parts) ? metadata.parts.map((item) => item?.fileName || item?.url) : [])
    .map((name) => path.basename(String(name || '')))
    .filter(Boolean)
  const uniqueNames = [...new Set([path.basename(metadataPath), ...names])]

  const server = await startStaticServer(metadataDir)
  const port = server.address().port
  const baseUrl = `http://127.0.0.1:${port}`
  const checks = []
  try {
    for (const name of uniqueNames) {
      const localPath = assertPathInside(metadataDir, path.join(metadataDir, name), '演练附件')
      const downloaded = await fetchDigest(`${baseUrl}/${encodeURIComponent(name)}`)
      const digest = await calculateArtifactDigests(localPath)
      const matched = downloaded.size === digest.size && downloaded.sha256 === digest.sha256
      checks.push({
        name,
        url: downloaded.url,
        status: downloaded.status,
        size: downloaded.size,
        expectedSize: digest.size,
        sha256: downloaded.sha256,
        ok: matched
      })
    }
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
  const failed = checks.filter((item) => !item.ok)
  if (failed.length) throw new Error(`本地更新演练失败：${failed.map((item) => item.name).join('、')} 大小或内容摘要不一致`)
  if (Array.isArray(metadata.parts) && metadata.parts.length > 1) {
    const expected = Number(metadata.size || metadata.files?.[0]?.size || 0)
    const total = metadata.parts.reduce((sum, part) => {
      const name = path.basename(String(part?.fileName || part?.url || ''))
      const check = checks.find((item) => item.name === name)
      return sum + Number(check?.size || 0)
    }, 0)
    if (expected && total !== expected) throw new Error(`分卷合并后大小不一致：${total} / ${expected}`)
    checks.push({ name: 'merged-installer', url: baseUrl, status: 200, size: total, expectedSize: expected, ok: true })
  }
  return {
    baseUrl,
    metadataPath,
    version: String(metadata.version || ''),
    path: String(metadata.path || ''),
    partCount: Array.isArray(metadata.parts) ? metadata.parts.length : 0,
    checks,
    ok: true
  }
}

module.exports = {
  rehearseUpdate
}
