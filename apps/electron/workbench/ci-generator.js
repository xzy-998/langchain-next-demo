const fsp = require('node:fs').promises
const path = require('node:path')
const crypto = require('node:crypto')
const { signingEnvironmentNames } = require('./code-signer')
const { getProjectOutputRoot } = require("./project/project-output")

const artifactGlob = '.nsis-output/**/*'

// 生成可被界面和 CI 共同识别的稳定构建描述符。
function createCiBuildDescriptor (project, profile = {}) {
  const targets = [
    { platform: 'win', runner: 'windows', command: 'powershell -File scripts/ci/build-windows.ps1' },
    { platform: 'mac', runner: 'macos', command: 'sh scripts/ci/build-unix.sh' },
    { platform: 'linux', runner: 'linux', command: 'sh scripts/ci/build-unix.sh' }
  ]
  const source = JSON.stringify({ projectId: project.id, root: project.root, targets, packageManager: profile.packageManager || 'npm', buildCommand: profile.buildCommand || '' })
  return {
    format: 1,
    id: crypto.createHash('sha256').update(source).digest('hex').slice(0, 16),
    projectId: project.id,
    artifactGlob,
    targets
  }
}

// 从项目固定状态目录读取 CI 回传结果，不访问任意外部路径。
async function readCiBuildStatus (projectRoot, descriptorId) {
  if (!/^[a-f0-9]{16}$/.test(String(descriptorId || ''))) throw new Error('CI 构建描述符无效')
  const statusPath = path.join(getProjectOutputRoot(path.resolve(projectRoot)), 'ci-status', `${descriptorId}.json`)
  const status = await fsp.readFile(statusPath, 'utf8').then((content) => JSON.parse(content)).catch(() => null)
  if (!status) return { id: descriptorId, status: 'pending', targets: [] }
  if (status.id !== descriptorId || !['pending', 'running', 'success', 'failed', 'cancelled'].includes(status.status)) throw new Error('CI 状态文件内容无效')
  return status
}

function defaultSecretNames (profile = {}) {
  const names = [...(profile.secretEnvironmentNames || []), ...signingEnvironmentNames]
  return [...new Set(names.filter(Boolean))]
}

// 每条原生命令后检查退出码，兼容不会因外部程序失败而自动终止的 Windows PowerShell。
function createWindowsScript (project, profile) {
  const manager = profile.packageManager || 'npm'
  const nsis = profile.packager === 'nsis' || project.packager === 'nsis'
  const commandExitCheck = 'if ($LASTEXITCODE -ne 0) { throw "命令执行失败，退出码：$LASTEXITCODE" }'
  const lines = [
    "$ErrorActionPreference = 'Stop'",
    "Write-Host '开始 Windows 构建'",
    'node --version',
    commandExitCheck,
    `${manager} --version`,
    commandExitCheck,
    `${manager} install`,
    commandExitCheck,
    profile.buildCommand || `${manager} run build`,
    commandExitCheck
  ]
  if (nsis) {
    lines.push(
      '$workbench = $env:ELECTRON_WORKBENCH_ROOT',
      'if ($workbench) {',
      "  $env:ELECTRON_TARGET_PROJECT = (Resolve-Path '.').Path",
      "  Write-Host \"使用工作台构建 NSIS：$workbench\"",
      '  npm --prefix $workbench run ci:build:win',
      `  ${commandExitCheck}`,
      '} elseif (Test-Path -LiteralPath .nsis-output) {',
      "  Write-Host '未设置 ELECTRON_WORKBENCH_ROOT，使用已有 .nsis-output'",
      '} else {',
      "  throw '找不到 apps/electron/.nsis-output。请设置 ELECTRON_WORKBENCH_ROOT 指向可视化工作台，或先在工作台生成安装包。'",
      '}'
    )
  } else {
    lines.push(project.commands?.packageWin || "throw '未识别 Windows 安装包构建命令'", commandExitCheck)
  }
  lines.push("Write-Host 'Windows 产物目录：apps/electron/.nsis-output'", '')
  return lines.join('\n')
}

function createUnixScript (project, profile) {
  const manager = profile.packageManager || 'npm'
  return [
    '#!/usr/bin/env sh',
    'set -eu',
    "echo '开始 Unix 构建'",
    'node --version',
    `${manager} --version`,
    `${manager} install`,
    profile.buildCommand || `${manager} run build`,
    'case "$(uname -s)" in',
    `  Darwin) ${project.commands?.packageMac || `${manager} run build:mac`} ;;`,
    `  Linux) ${project.commands?.packageLinux || `${manager} run build:linux`} ;;`,
    "  *) echo '不支持的系统'; exit 1 ;;",
    'esac',
    "echo 'Unix 产物目录：apps/electron/.nsis-output'",
    ''
  ].join('\n')
}

function createJenkinsfile (profile = {}) {
  const stages = [
    "    stage('windows') {",
    "      agent { label 'windows' }",
    "      steps { powershell '& .\\\\scripts\\\\ci\\\\build-windows.ps1' }",
    `      post { always { archiveArtifacts artifacts: '${artifactGlob}', allowEmptyArchive: true } }`,
    '    }',
    "    stage('macos') {",
    "      agent { label 'macos' }",
    "      steps { sh 'sh scripts/ci/build-unix.sh' }",
    `      post { always { archiveArtifacts artifacts: '${artifactGlob}', allowEmptyArchive: true } }`,
    '    }',
    "    stage('linux') {",
    "      agent { label 'linux' }",
    "      steps { sh 'sh scripts/ci/build-unix.sh' }",
    `      post { always { archiveArtifacts artifacts: '${artifactGlob}', allowEmptyArchive: true } }`,
    '    }'
  ]
  return [
    'pipeline {',
    '  agent none',
    '  stages {',
    ...stages,
    '  }',
    '}',
    ''
  ].join('\n')
}

function createCiGuide (project, profile) {
  const environmentNames = defaultSecretNames(profile).map((name) => `- \`${name}\``).join('\n')
  return [
    '# Jenkins 接入说明',
    '',
    `项目：${project.name}`,
    '',
    '1. 在 Jenkins 创建流水线任务，并让它读取仓库根目录的 `Jenkinsfile`。',
    '2. 准备标签为 `windows`、`macos`、`linux` 的构建节点。',
    '3. Windows 节点设置 `ELECTRON_WORKBENCH_ROOT` 为可视化工作台的 `apps/electron` 目录，产物写入工作台 `apps/electron/.nsis-output/`，不写入被打包项目。',
    '4. 签名证书只放在 Jenkins 凭据或节点环境变量中。',
    '5. 安装包生成后，把 latest.yml 和安装包放到生成安装包时填写的自动更新地址；未填写则使用本机本地更新。',
    '',
    '## 归档路径',
    '',
    `- \`${artifactGlob}\``,
    '',
    '## 签名环境变量',
    '',
    environmentNames,
    '',
    '生成器不会提交 Git，也不会上传发行版附件。',
    ''
  ].join('\n')
}

function previewCiFiles (project, profile) {
  const descriptor = createCiBuildDescriptor(project, profile)
  return [
    { relativePath: 'scripts/ci/build-windows.ps1', content: createWindowsScript(project, profile) },
    { relativePath: 'scripts/ci/build-unix.sh', content: createUnixScript(project, profile) },
    { relativePath: 'Jenkinsfile', content: createJenkinsfile(profile) },
    { relativePath: 'docs/jenkins-ci.md', content: createCiGuide(project, profile) },
    { relativePath: 'scripts/ci/build-descriptor.json', content: `${JSON.stringify(descriptor, null, 2)}\n` }
  ]
}

async function writeCiFiles (outputDirectory, files, overwritePaths = []) {
  const root = path.resolve(outputDirectory)
  const overwriteSet = new Set(overwritePaths.map((item) => item.replace(/\\/g, '/')))
  const targets = []
  const written = []
  for (const file of files) {
    const relativePath = String(file.relativePath || '').replace(/\\/g, '/')
    const targetPath = path.resolve(root, relativePath)
    if (targetPath !== root && !targetPath.startsWith(`${root}${path.sep}`)) throw new Error(`CI 文件路径越界：${relativePath}`)
    const exists = Boolean(await fsp.stat(targetPath).catch(() => null))
    if (exists && !overwriteSet.has(relativePath)) throw new Error(`文件已存在：${relativePath}`)
    targets.push({ file, targetPath })
  }
  for (const { file, targetPath } of targets) {
    await fsp.mkdir(path.dirname(targetPath), { recursive: true })
    await fsp.writeFile(targetPath, file.content, 'utf8')
    written.push(targetPath)
  }
  return written
}

module.exports = {
  artifactGlob,
  createCiBuildDescriptor,
  previewCiFiles,
  readCiBuildStatus,
  writeCiFiles
}
