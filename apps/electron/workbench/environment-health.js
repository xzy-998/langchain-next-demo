const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { getToolRoot } = require('../nsis/config')
const { resolveWindowsCommand } = require('./build-runner')
const { formatHostSummary, inspectHost } = require('./host-platform')

// 构造单项环境检查结果，统一状态、实际值和修复入口。
function createItem (id, status, title, actual, suggestion = '', repair = '') {
  return { id, status, title, actual, suggestion, repair }
}

// 执行环境探测命令并收集退出码、标准输出和错误输出。
function runProcess (command, args = []) {
  return new Promise((resolve) => {
    try {
      const target = resolveWindowsCommand(command, args)
      const child = spawn(target.command, target.args, { windowsHide: true, shell: false, stdio: ['ignore', 'pipe', 'pipe'] })
      let stdout = ''
      let stderr = ''
      child.stdout?.on('data', (chunk) => { stdout += chunk.toString() })
      child.stderr?.on('data', (chunk) => { stderr += chunk.toString() })
      child.on('error', (error) => resolve({ code: 1, stdout, stderr: error.message }))
      child.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }))
    } catch (error) {
      resolve({ code: 1, stdout: '', stderr: error instanceof Error ? error.message : String(error) })
    }
  })
}

// 从探测命令输出中提取版本，并标记命令是否可用。
async function commandVersion (command, args, pattern) {
  const result = await runProcess(command, args)
  const text = `${result.stdout} ${result.stderr}`.trim()
  const match = text.match(pattern)
  if (result.code === 0 && match) return { ok: true, version: match[0], text }
  return { ok: false, version: '', text }
}

// 检查运行环境、构建工具、磁盘权限及网络，汇总阻断项和警告项。
async function runEnvironmentHealth (options = {}) {
  const items = []
  const electronRoot = options.electronRoot || path.join(__dirname, '..')
  const host = inspectHost()
  items.push(createItem('os', 'passed', '当前系统', `${formatHostSummary(host)}${host.arch ? ` ${host.arch}` : ''}`.trim()))
  items.push(createItem('electron', 'passed', 'Electron', process.versions.electron || '未知'))
  items.push(createItem(
    'node',
    process.versions.node ? 'passed' : 'blocked',
    'Node.js',
    process.versions.node || '未知',
    process.versions.node ? '' : '请安装 Node.js 22.12 或更高版本'
  ))

  const npm = await commandVersion(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['-v'], /\d+\.\d+\.\d+/)
  items.push(createItem('npm', npm.ok ? 'passed' : 'blocked', 'npm', npm.version || npm.text || '不可用', npm.ok ? '' : '请安装 npm 或检查 PATH', npm.ok ? '' : 'reinstall-electron-deps'))

  const git = await commandVersion(process.platform === 'win32' ? 'git.exe' : 'git', ['--version'], /\d+\.\d+\.\d+/)
  items.push(createItem('git', git.ok ? 'passed' : 'warning', 'Git', git.version || git.text || '不可用', git.ok ? '' : '发布更新需要 Git', git.ok ? '' : 'install-git'))

  if (process.platform === 'win32') {
    const systemRoot = process.env.SystemRoot || process.env.WINDIR
    const powershellPath = (systemRoot ? [
      path.join(systemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
      path.join(systemRoot, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
    ] : []).find((item) => fs.existsSync(item)) || ''
    items.push(createItem(
      'shell',
      powershellPath ? 'passed' : 'warning',
      '交互终端 Shell',
      powershellPath || 'powershell.exe',
      powershellPath ? '' : '将无法创建交互终端'
    ))
  } else {
    const shellName = process.env.SHELL || '/bin/bash'
    const shell = await commandVersion(shellName, ['--version'], /\d+/)
    items.push(createItem('shell', shell.ok ? 'passed' : 'warning', '交互终端 Shell', shell.ok ? (shell.version || shellName) : shellName, shell.ok ? '' : '将无法创建交互终端'))
  }

  const nsis = path.join(getToolRoot(), 'NSIS', 'makensis.exe')
  const nsisExists = fs.existsSync(nsis)
  items.push(createItem(
    'nsis',
    process.platform === 'win32' ? (nsisExists ? 'passed' : 'blocked') : 'warning',
    'NSIS 共享运行时',
    nsisExists ? `${nsis}（Demo 1 / Demo 2 共用）` : '未找到 makensis.exe',
    process.platform === 'win32' && !nsisExists ? '请保留 UnitySetupSkinNSIS-demo1 中的 NSIS 运行文件，Demo 2 只使用皮肤脚本' : ''
  ))

  if (process.platform === 'win32') {
    const { resolveSignTool } = require('./code-signer')
    const signTool = await resolveSignTool()
    items.push(createItem(
      'signtool',
      signTool ? 'passed' : 'warning',
      'Windows 代码签名',
      signTool || '未找到 signtool.exe',
      signTool ? '' : '安装 Windows SDK 或设置 SIGNTOOL_PATH 后才能给安装包签名'
    ))
  }

  const outputRoot = options.projectRoot || electronRoot
  try {
    await fsp.access(outputRoot, fs.constants.W_OK)
    const disk = await fsp.statfs?.(outputRoot).catch(() => null)
    const freeGb = disk ? (disk.bavail * disk.bsize / (1024 * 1024 * 1024)).toFixed(1) : ''
    const low = disk && disk.bavail * disk.bsize < 2 * 1024 * 1024 * 1024
    items.push(createItem(
      'disk',
      low ? 'warning' : 'passed',
      '磁盘与写权限',
      freeGb ? `${outputRoot} 剩余 ${freeGb} GB` : `${outputRoot} 可写`,
      low ? '建议至少保留 2GB 空间后再打包' : ''
    ))
  } catch {
    items.push(createItem('disk', 'blocked', '磁盘与写权限', outputRoot, '当前目录不可写'))
  }

  if (process.platform === 'win32') {
    const longPath = await runProcess('reg', ['query', 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem', '/v', 'LongPathsEnabled'])
    const enabled = /LongPathsEnabled\s+REG_DWORD\s+0x1/i.test(longPath.stdout)
    items.push(createItem('long-path', enabled ? 'passed' : 'warning', 'Windows 长路径', enabled ? '已启用' : '未启用', enabled ? '' : '超长路径可能导致 NSIS 或 electron-builder 失败', enabled ? '' : 'enable-long-path'))
  }

  const ptyPath = path.join(electronRoot, 'node_modules', 'node-pty')
  const ptyExists = fs.existsSync(ptyPath)
  items.push(createItem(
    'node-pty',
    ptyExists ? 'passed' : 'blocked',
    'node-pty 原生模块',
    ptyExists ? `已安装，Electron ${process.versions.electron}` : '未安装',
    ptyExists ? '' : '请在 apps/electron 重新安装依赖',
    ptyExists ? '' : 'reinstall-electron-deps'
  ))

  if (options.networkReport) {
    const report = options.networkReport
    const status = report.online ? (report.status === 'offline' ? 'blocked' : report.status === 'partial' ? 'warning' : 'passed') : 'blocked'
    items.push(createItem('network', status, '包管理器网络', report.status, report.online ? '' : '请检查直连或系统代理'))
  }

  const status = items.some((item) => item.status === 'blocked')
    ? 'blocked'
    : items.some((item) => item.status === 'warning') ? 'warning' : 'passed'
  return { status, items, checkedAt: new Date().toISOString(), hostname: os.hostname(), platform: process.platform }
}

const repairActions = {
  'reinstall-electron-deps': { id: 'reinstall-electron-deps', type: 'command', label: '安装工作区依赖', commandId: 'setup' },
  'install-git': { id: 'install-git', type: 'url', label: '打开 Git 下载页', url: process.platform === 'win32' ? 'https://git-scm.com/download/win' : 'https://git-scm.com/downloads' },
  'enable-long-path': { id: 'enable-long-path', type: 'url', label: '打开 Windows 开发者设置', url: 'ms-settings:developers' }
}

// 按检查项标识返回已登记的修复入口，未知项不提供操作。
function getRepairAction (id) {
  return repairActions[id] || null
}

module.exports = {
  getRepairAction,
  runEnvironmentHealth
}
