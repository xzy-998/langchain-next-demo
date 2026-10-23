const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const { detectProject } = require('../workbench/project-detector')
const { runProcess } = require('./process')

const ignored = new Set(['.git', '.svn', 'node_modules', 'dist', 'build', 'coverage', '.cache', '.next', '.nuxt', '.output', '.turbo', '.vite', '.codex', '.agents', '.npm', '.pnpm-store', '.yarn', 'appdata', 'windows', 'program files', 'program files (x86)', 'programdata', '$recycle.bin', 'system volume information', 'recovery', 'perflogs', 'documents and settings', 'windows.old', '.electron-data', '.local-manager', 'target', '__pycache__', '.venv', 'venv', 'vendor', 'vue-dist', 'out-dist', 'resource-packs-dist', 'injected-runtime', 'setupscripts'])
const composeNames = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml']

// 判断路径是否真实存在，缺失文件不作为项目标记。
async function exists(target) { return Boolean(await fs.stat(target).catch(() => null)) }

// 按真实项目文件检测 Node、Git 和 Docker，非 Node 仓库也可纳入管理。
async function inspectProject(directory) {
  const root = await fs.realpath(directory)
  const entries = await fs.readdir(root, { withFileTypes: true })
  const names = new Set(entries.map(entry => entry.name))
  const hasNode = names.has('package.json')
  const hasGit = names.has('.git')
  const dockerfile = names.has('Dockerfile') ? 'Dockerfile' : ''
  const composeFile = composeNames.find(name => names.has(name)) || ''
  if (!hasNode && !hasGit && !dockerfile && !composeFile) return null
  let pkg = null
  let detected = null
  let error = ''
  if (hasNode) {
    try {
      pkg = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'))
      detected = await detectProject(root)
    } catch (cause) { error = `package.json 无法解析：${cause.message}` }
  }
  return {
    root, name: pkg?.name || path.basename(root), hasNode, hasGit, dockerfile, composeFile,
    packageManager: detected?.packageManager || '',
    scripts: pkg?.scripts || {}, frameworks: detected?.frameworks || [],
    nodeRequirement: detected?.nodeEngine || '', parentRoot: '', error
  }
}

// 异步扫描目录并跳过依赖、系统和链接；目录无权限时继续处理其余目录。
async function scanProjects(roots, options = {}) {
  const projects = []
  const visited = new Set()
  let directories = 0
  let skipped = 0
  let lastProgress = 0
  const walk = async (directory, parentRoot = '') => {
    if (options.signal?.aborted) return
    let entries
    try {
      const stat = await fs.lstat(directory)
      if (!stat.isDirectory() || stat.isSymbolicLink()) return
      const real = await fs.realpath(directory)
      const key = process.platform === 'win32' ? real.toLowerCase() : real
      if (visited.has(key)) return
      visited.add(key)
      entries = await fs.readdir(real, { withFileTypes: true })
      directories++
      if (entries.some(entry => ['.git', 'package.json', 'Dockerfile', ...composeNames].includes(entry.name))) {
        const project = await inspectProject(real)
        if (project) {
          project.parentRoot = parentRoot
          parentRoot = project.root
          projects.push(project)
          options.onProject?.(project)
        }
      }
      if (Date.now() - lastProgress > 150) {
        options.onProgress?.({ directories, skipped, found: projects.length, current: real })
        lastProgress = Date.now()
      }
      for (const entry of entries) {
        if (options.signal?.aborted) break
        if (!entry.isDirectory() || entry.isSymbolicLink() || ignored.has(entry.name.toLowerCase()) || /^(exe-dist|out-dist)/.test(entry.name)) continue
        await walk(path.join(real, entry.name), parentRoot)
      }
      if (directories % 40 === 0) await new Promise(resolve => setImmediate(resolve))
    } catch { skipped++ }
  }
  for (const root of roots) await walk(path.resolve(root))
  options.onProgress?.({ directories, skipped, found: projects.length, current: '', done: true })
  return { projects, directories, skipped, cancelled: Boolean(options.signal?.aborted) }
}

// Windows 读取本地固定磁盘，其他平台使用用户目录；不扫描网络映射盘。
async function defaultScanRoots() {
  if (process.platform !== 'win32') return [os.homedir()]
  const result = await runProcess('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Select-Object -ExpandProperty DeviceID'])
  return result.output.split(/\r?\n/).map(value => value.trim()).filter(value => /^[A-Z]:$/i.test(value)).map(value => `${value}\\`)
}

// 项目内的读写目录必须通过真实路径校验，防止目录穿越和链接越界。
async function insideProject(root, relative, mustExist = true) {
  if (typeof relative !== 'string' || !relative.trim()) throw new Error('请明确填写项目目录中的路径')
  const base = await fs.realpath(root)
  const target = path.resolve(base, relative)
  let current = target
  while (!await exists(current)) {
    if (mustExist) throw new Error('路径不存在')
    const parent = path.dirname(current)
    if (parent === current) throw new Error('路径不存在')
    current = parent
  }
  const actual = await fs.realpath(current)
  const rel = path.relative(base, actual)
  if (path.isAbsolute(rel) || rel === '..' || rel.startsWith(`..${path.sep}`)) throw new Error('路径超出项目目录')
  return target
}

module.exports = { inspectProject, scanProjects, defaultScanRoots, insideProject, exists, composeNames }
