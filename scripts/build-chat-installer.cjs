const path = require('node:path')
const fs = require('node:fs')
const { spawnSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')

// 严格使用仓库已安装工具和锁定依赖，任一步失败即停止，不复用旧安装包。
function run (script, args, options = {}, cwd = root) {
  const result = spawnSync(process.execPath, [path.resolve(root, script), ...args], { cwd, env: { ...process.env, ...options }, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}

// 构建随包前后端；相对 API 地址使安装版跟随内置服务的随机端口。
run('apps/vue-frontend/node_modules/vue-tsc/bin/vue-tsc.js', ['--noEmit', '-p', 'apps/vue-frontend/tsconfig.json'])
run('apps/vue-frontend/node_modules/vite/bin/vite.js', ['build', 'apps/vue-frontend'], { VITE_API_BASE_URL: '.' })
run('node_modules/@nestjs/cli/bin/nest.js', ['build'])

// 独立准备生产依赖，避免开发工作区的目录联接使打包器漏收传递依赖。
const stage = path.join(root, 'output', 'chat-app')
if (!process.env.npm_execpath) throw new Error('请使用 npm run build:chat:win 构建')
fs.mkdirSync(stage, { recursive: true })
for (const file of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(root, file), path.join(stage, file))
for (const directory of ['dist', 'apps/vue-frontend/dist', 'apps/electron/chat']) {
  // 只清理本命令生成的暂存子目录，避免再次构建混入旧页面资源。
  const destination = path.resolve(stage, directory)
  if (!destination.startsWith(`${stage}${path.sep}`)) throw new Error('构建暂存目录越界')
  fs.rmSync(destination, { recursive: true, force: true })
  fs.cpSync(path.join(root, directory), destination, { recursive: true })
}
for (const file of ['apps/electron/injected-runtime/vue-userList/electron/chat-cache.js', 'apps/electron/injected-runtime/vue-userList/electron/desktop-security.js', 'apps/electron/workbench/ipc-guard.js', 'apps/electron/icon/icon.ico']) {
  fs.mkdirSync(path.dirname(path.join(stage, file)), { recursive: true })
  fs.copyFileSync(path.join(root, file), path.join(stage, file))
}
run(process.env.npm_execpath, ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'], {}, stage)
run('apps/electron/node_modules/electron-builder/cli.js', ['--projectDir', stage, '--config', path.join(root, 'apps/electron/chat/electron-builder.cjs'), '--win', 'nsis', '--x64', '--publish', 'never'])
