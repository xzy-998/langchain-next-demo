const path = require('node:path')
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')

// 严格使用仓库已安装工具和锁定依赖，任一步失败即停止，不复用旧安装包。
function run (script, args, options = {}, cwd = root) {
  const result = spawnSync(process.execPath, [path.resolve(root, script), ...args], { cwd, env: { ...process.env, ...options }, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw Object.assign(new Error(`${script} 执行失败：${result.signal || result.status}`), { exitCode: result.status || 1 })
}

// 构建随包前后端；相对 API 地址使安装版跟随内置服务的随机端口。
function prepareChat () {
  run('apps/vue-frontend/node_modules/vue-tsc/bin/vue-tsc.js', ['--noEmit', '-p', 'apps/vue-frontend/tsconfig.json'])
  run('apps/vue-frontend/node_modules/vite/bin/vite.js', ['build', 'apps/vue-frontend'], { VITE_API_BASE_URL: '.' })
  run('node_modules/@nestjs/cli/bin/nest.js', ['build'])
}

// 在本次专用目录装入生产依赖和构建产物，保留工作台传入的安装包输出路径。
async function packageChat (outputArgs) {
  if (!process.env.npm_execpath) throw new Error('请使用 npm run build:chat:win 构建')
  for (const entry of ['dist/main.js', 'apps/vue-frontend/dist/index.html']) {
    if (!fs.existsSync(path.join(root, entry))) throw new Error(`缺少构建产物 ${entry}，请先执行 npm run build`)
  }

  const outputRoot = path.join(root, 'output')
  fs.mkdirSync(outputRoot, { recursive: true })
  const stage = fs.mkdtempSync(path.join(fs.realpathSync(outputRoot), 'chat-app-'))
  try {
    for (const file of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(root, file), path.join(stage, file))
    for (const directory of ['dist', 'apps/vue-frontend/dist', 'apps/electron/chat']) {
      await fs.promises.cp(path.join(root, directory), path.join(stage, directory), { recursive: true })
    }
    // 终端运行链：PTY 会话模块及其依赖文件必须进 staging，否则 files 白名单匹配不到。
    for (const file of ['apps/electron/injected-runtime/vue-userList/electron/chat-cache.js', 'apps/electron/injected-runtime/vue-userList/electron/secret-box.js', 'apps/electron/injected-runtime/vue-userList/electron/desktop-security.js', 'apps/electron/workbench/ipc-guard.js', 'apps/electron/workbench/electron-terminal-session.js', 'apps/electron/workbench/build-runner.js', 'apps/electron/workbench/stream-logger.js', 'apps/electron/workbench/diagnostic-report.js', 'apps/electron/workbench/atomic-write.js', 'apps/electron/icon/icon.ico']) {
      fs.mkdirSync(path.dirname(path.join(stage, file)), { recursive: true })
      fs.copyFileSync(path.join(root, file), path.join(stage, file))
    }
    run(process.env.npm_execpath, ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'], {}, stage)
    // npm ci 会清空 staging 的 node_modules，随后补拷 node-pty 原生模块（含预编译产物）。
    await fs.promises.cp(path.join(root, 'apps/electron/node_modules/node-pty'), path.join(stage, 'node_modules/node-pty'), { recursive: true })
    run('apps/electron/node_modules/electron-builder/cli.js', ['--projectDir', stage, '--config', path.join(root, 'apps/electron/chat/electron-builder.cjs'), '--win', 'nsis', '--x64', '--publish', 'never', ...outputArgs])
  } finally {
    fs.rmSync(stage, { recursive: true, force: true, maxRetries: 3 })
  }
}

// 命令行入口一次完成构建，工作台分两步执行，避免重复编译。
async function buildChat (args) {
  const outputPrefix = '--config.directories.output='
  const prepareOnly = args[0] === '--prepare'
  const packageOnly = args[0] === '--package-only'
  const outputArgs = prepareOnly || packageOnly ? args.slice(1) : args
  if (outputArgs.length > 1 || outputArgs.some(arg => !arg.startsWith(outputPrefix) || arg.length === outputPrefix.length) || (prepareOnly && outputArgs.length)) {
    throw new Error('安装包脚本只支持指定打包输出目录')
  }
  if (!packageOnly) prepareChat()
  if (!prepareOnly) {
    const builderArgs = outputArgs.map(arg => outputPrefix + path.resolve(root, arg.slice(outputPrefix.length)))
    await packageChat(builderArgs)
  }
}

buildChat(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = error.exitCode || 1
})
