const fs = require('fs')
const { spawnSync } = require('child_process')
const path = require('path')
const { getProjectName, getProjectRoot } = require("../workbench/project/project-config")

function getNpmCommand () {
  // Node.js 24 无法在 Windows 中直接启动 npm.cmd，改由 cmd.exe 负责解释并执行。
  if (process.platform === 'win32') {
    return { command: process.env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', 'npm.cmd', 'install'] }
  }
  return { command: 'npm', args: ['install'] }
}

// 归档后仍从 Electron 根目录定位工作台依赖，并沿用已选择的业务项目目录。
function getSetupTargets () {
  const projectRoot = getProjectRoot(getProjectName())
  return [
    { cwd: path.resolve(__dirname, ".."), marker: path.join('node_modules', 'electron'), required: true },
    { cwd: path.join(path.resolve(__dirname, ".."), 'vue3-frontend'), marker: path.join('node_modules', 'vite'), required: true },
    { cwd: projectRoot, marker: 'node_modules', required: false }
  ]
}

function isTargetInstalled (target) {
  if (!fs.existsSync(path.join(target.cwd, 'package.json'))) return true
  return fs.existsSync(path.join(target.cwd, target.marker))
}

function installTarget (cwd) {
  const npm = getNpmCommand()
  console.log(`[依赖] 正在使用 npm 安装：${cwd}`)
  const result = spawnSync(npm.command, npm.args, { cwd, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}

// 安装 Electron、配置页面和指定业务项目的依赖。
function setupProject () {
  for (const target of getSetupTargets()) {
    if (!fs.existsSync(path.join(target.cwd, 'package.json'))) continue
    installTarget(target.cwd)
  }
}

// 只给尚未安装 npm 包的目录执行 install，已安装的直接跳过。
function ensureWorkbenchDependencies () {
  const missing = getSetupTargets().filter((target) => target.required && !isTargetInstalled(target))
  const optionalMissing = getSetupTargets().filter((target) => !target.required && !isTargetInstalled(target))
  const targets = [...missing, ...optionalMissing]
  if (targets.length === 0) return false
  console.log('[依赖] 检测到尚未安装 npm 包，开始自动安装')
  for (const target of targets) installTarget(target.cwd)
  return true
}

if (require.main === module) setupProject()

module.exports = { ensureWorkbenchDependencies, setupProject }
