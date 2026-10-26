const fs = require('node:fs')
const path = require('node:path')

const DEFAULT_FRONTEND_BUILD_COMMAND = 'npm run build'
const PACKAGE_MANAGERS = new Set(['npm', 'pnpm', 'yarn', 'cnpm'])
const UNSAFE_COMMAND = /[\n\r;|&`$<>'"\\]/

// 未填写时使用 npm run build。
function resolveFrontendBuildCommand (value) {
  const command = String(value || '').trim()
  return command || DEFAULT_FRONTEND_BUILD_COMMAND
}

// 判断是否为可执行的 package.json 脚本名。
function isScriptName (value) {
  return /^[A-Za-z0-9:_-]+$/.test(String(value || ''))
}

// 判断构建参数是否只包含安全字符，避免拼接进 Shell。
function isSafeArg (value) {
  return /^[A-Za-z0-9_./:=@+-]+$/.test(String(value || ''))
}

// 解析用户填写的页面构建命令，空值回落到 npm run build，规范后的命令与实际参数形式一致。
function parseFrontendBuildCommand (value) {
  const command = resolveFrontendBuildCommand(value)
  if (UNSAFE_COMMAND.test(command)) throw new Error('页面构建命令包含非法字符')

  const tokens = command.split(/\s+/).filter(Boolean)
  if (!tokens.length) throw new Error('页面构建命令不能为空')

  let packageManager = 'npm'
  let rest = tokens
  const manager = String(tokens[0] || '').toLowerCase()
  if (PACKAGE_MANAGERS.has(manager)) {
    packageManager = manager
    rest = tokens.slice(1)
    if (rest[0] === 'run') rest = rest.slice(1)
  } else if (tokens.length !== 1 || !isScriptName(tokens[0])) {
    throw new Error('页面构建命令只支持 npm / pnpm / yarn / cnpm，例如 npm run build:prod')
  }

  if (!rest.length) throw new Error('请填写要执行的脚本名，例如 npm run build')
  const script = rest[0]
  if (!isScriptName(script)) throw new Error(`无效的脚本名：${script}`)

  const remaining = rest.slice(1)
  const separator = remaining.indexOf('--')
  const extraArgs = separator === -1
    ? remaining
    : remaining.slice(0, separator).concat(remaining.slice(separator + 1))
  if (extraArgs.some((arg) => !isSafeArg(arg))) throw new Error('页面构建命令参数包含非法字符')

  return {
    command: [packageManager, ...createFrontendBuildArguments({ packageManager, script }, extraArgs)].join(' '),
    packageManager,
    script,
    extraArgs
  }
}

// pnpm 直接透传脚本参数；npm 系列保留 --，避免 Vite 把标志误当作位置参数。
function createFrontendBuildArguments (parsed, extraArgs = parsed.extraArgs) {
  if (!extraArgs.length) return ['run', parsed.script]
  const separatorArgs = parsed.packageManager === 'pnpm' ? [] : ['--']
  return ['run', parsed.script, ...separatorArgs, ...extraArgs]
}

// 优先复用项目或当前仓库已安装的包管理器，避免全局版本与工作区声明不一致。
function resolvePackageManagerCommand (packageManager, projectRoot = '') {
  const manager = PACKAGE_MANAGERS.has(packageManager) ? packageManager : 'npm'
  const commandName = process.platform === 'win32' ? `${manager}.cmd` : manager
  if (projectRoot) {
    let directory = path.resolve(projectRoot)
    while (true) {
      const executable = path.join(directory, 'node_modules', '.bin', commandName)
      if (fs.existsSync(executable) && fs.statSync(executable).isFile()) {
        // 相对于构建工作目录执行，避免 cmd 对中文、空格所在绝对路径的引号解析。
        return path.relative(projectRoot, executable)
      }
      const parent = path.dirname(directory)
      if (parent === directory || fs.existsSync(path.join(directory, '.git'))) break
      directory = parent
    }
  }
  return commandName
}

module.exports = {
  DEFAULT_FRONTEND_BUILD_COMMAND,
  parseFrontendBuildCommand,
  createFrontendBuildArguments,
  resolveFrontendBuildCommand,
  resolvePackageManagerCommand
}
