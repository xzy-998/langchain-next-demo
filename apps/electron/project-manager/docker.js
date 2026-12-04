const crypto = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const { runProcess } = require('./process')
const { insideProject, inspectProject } = require('./projects')
const { validateAddress } = require('./deployment')

// 资源名由项目真实路径派生，不与用户原有容器名称混用。
function dockerIdentity(root) { return `local-manager-${crypto.createHash('sha256').update(root).digest('hex').slice(0, 12)}` }

// 分别检查 CLI 和 daemon，错误内容供界面解释真实阻塞。
async function dockerEnvironment() {
  try {
    const result = await runProcess('docker', ['version', '--format', '{{json .}}'], { timeout: 10000 })
    return { available: true, output: result.output }
  } catch (error) { return { available: false, output: error.message } }
}

// 为已经构建的静态站点预览 Dockerfile，产物目录必须真实存在且不越界。
async function previewDockerfile(root, request) {
  const directory = await insideProject(root, request.directory)
  const relative = path.relative(root, directory).split(path.sep).join('/')
  if (!relative || relative.includes('\n') || relative.includes('"')) throw new Error('请选择明确的静态构建子目录')
  await fs.access(path.join(directory, 'index.html'))
  return `FROM nginx:stable-alpine\nCOPY ${JSON.stringify([`${relative}/`, '/usr/share/nginx/html/'])}\nEXPOSE 80\n`
}

// 构建与启动使用独立名称；配置不足时中止，不猜测 Dockerfile 或服务端口。
async function dockerOperation(root, request, tasks) {
  const identity = dockerIdentity(root)
  const project = await inspectProject(root)
  const mode = request.mode === 'compose' ? 'compose' : 'dockerfile'
  let prefix = []
  if (mode === 'compose') {
    const file = request.composeFile || project.composeFile
    if (!file) throw new Error('请选择项目中的 Compose 文件')
    await insideProject(root, file)
    prefix = ['compose', '-p', identity, '-f', file]
  }
  let args
  if (request.action === 'build') {
    if (mode === 'compose') args = [...prefix, 'build']
    else {
      const file = request.dockerfile || project.dockerfile
      if (!file) throw new Error('项目没有 Dockerfile，请先预览并保存配置')
      await insideProject(root, file)
      args = ['build', '--label', `local.project-manager=${identity}`, '-t', identity, '-f', file, '.']
    }
  } else if (request.action === 'start') {
    if (mode === 'compose') args = [...prefix, 'up', '-d']
    else {
      const { port, host } = validateAddress(request.port, request.host)
      const containerPort = Number(request.containerPort)
      if (!port || !Number.isInteger(containerPort) || containerPort < 1 || containerPort > 65535) throw new Error('请填写有效的主机和容器端口')
      // 本地镜像不存在时先提示构建，避免 docker 误拉同名远端镜像产生误导性错误。
      const image = await runProcess('docker', ['image', 'inspect', identity], { cwd: root, allowFailure: true })
      if (image.exitCode !== 0) throw new Error('本地还没有本项目的镜像，请先执行构建镜像，再启动部署')
      args = ['run', '-d', '--name', identity, '--label', `local.project-manager=${identity}`, '-p', `${host}:${port}:${containerPort}`, identity]
    }
  } else if (request.action === 'stop') {
    if (mode === 'compose') args = [...prefix, 'down']
    else {
      // 先检查标识，拒绝停止不属于该项目的同名容器。
      const result = await runProcess('docker', ['inspect', '--format', '{{ index .Config.Labels "local.project-manager" }}', identity], { cwd: root })
      if (result.output.trim() !== identity) throw new Error('容器管理标识不匹配')
      args = ['rm', '-f', identity]
    }
  } else if (request.action === 'logs') args = mode === 'compose' ? [...prefix, 'logs', '--tail', '200'] : ['logs', '--tail', '200', identity]
  else if (request.action === 'status') args = mode === 'compose' ? [...prefix, 'ps', '--format', 'json'] : ['ps', '-a', '--filter', `label=local.project-manager=${identity}`, '--format', '{{json .}}']
  else throw new Error('不支持此 Docker 操作')
  return tasks.start(root, 'docker', args, { label: `Docker ${mode} ${request.action}` })
}

module.exports = { dockerEnvironment, dockerIdentity, dockerOperation, previewDockerfile }
