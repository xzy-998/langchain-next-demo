const crypto = require('node:crypto')
const { StringDecoder } = require('node:string_decoder')
const { spawnProcess, stopProcess } = require('./process')
const { inspectProject } = require('./projects')
const { validateAddress } = require('./deployment')

// 为每个项目保存有限的任务日志、进程及结束状态，主进程退出时统一释放。
function createTaskManager({ onEvent = () => {} } = {}) {
  const tasks = new Map()
  const processes = new Map()
  const completions = new Map()

  // 对外只返回任务数据，不把进程句柄传入渲染层。
  function list(root) { return [...tasks.values()].filter(task => !root || task.root === root).map(task => ({ ...task })).reverse() }

  // 启动参数已由调用方验证的进程，并捕获 stdout、stderr 和最终退出码。
  function start(root, executable, args, options = {}) {
    if (tasks.size >= 200) {
      for (const [id, task] of tasks) {
        if (task.state !== 'running') { tasks.delete(id); completions.delete(id); break }
      }
      if (tasks.size >= 200) throw new Error('运行任务过多，请先停止部分任务')
    }
    if ([...tasks.values()].some(task => task.root === root && task.state === 'running' && task.label === options.label)) throw new Error('该项目的同一任务正在运行')
    const id = crypto.randomUUID()
    const task = { id, root, label: options.label || executable, state: 'running', output: '', startedAt: new Date().toISOString(), finishedAt: '', exitCode: null, url: options.url || '' }
    const child = spawnProcess(executable, args, { cwd: root, env: { ...process.env, ...options.env }, managed: true })
    tasks.set(id, task)
    processes.set(id, child)
    let finish
    const completion = new Promise(resolve => { finish = resolve })
    completions.set(id, completion)
    // 按字节流解码，多字节字符跨块时不再被拆成乱码；输出事件按 120ms 节流，密集日志不再淹没 IPC。
    const stdoutDecoder = new StringDecoder('utf8')
    const stderrDecoder = new StringDecoder('utf8')
    let emitTimer = null
    const scheduleEmit = () => {
      if (emitTimer) return
      emitTimer = setTimeout(() => {
        emitTimer = null
        if (processes.has(id)) onEvent({ type: 'task', task: { ...task } })
      }, 120)
    }
    const appendStdout = chunk => {
      task.output = (task.output + stdoutDecoder.write(chunk)).slice(-200000)
      scheduleEmit()
    }
    const appendStderr = chunk => {
      task.output = (task.output + stderrDecoder.write(chunk)).slice(-200000)
      scheduleEmit()
    }
    child.stdout.on('data', appendStdout)
    child.stderr.on('data', appendStderr)
    // 只有退出事件决定成功，启动成功不等于部署成功。
    const end = (code, error) => {
      if (!processes.has(id)) return
      if (emitTimer) { clearTimeout(emitTimer); emitTimer = null }
      const tail = stdoutDecoder.end() + stderrDecoder.end()
      if (error) task.output += `\n${error.message}`
      else if (tail) task.output = (task.output + tail).slice(-200000)
      task.exitCode = code
      task.finishedAt = new Date().toISOString()
      task.state = task.state === 'stopping' ? 'stopped' : code === 0 ? 'succeeded' : 'failed'
      processes.delete(id)
      onEvent({ type: 'task', task: { ...task } })
      finish({ ...task })
    }
    child.on('error', error => end(1, error))
    child.on('close', code => end(code ?? 1))
    onEvent({ type: 'task', task: { ...task } })
    return { ...task }
  }

  // 仅运行当前项目真实存在的脚本，安装命令遵循锁文件检测结果。
  async function startScript(root, request = {}, signal) {
    signal?.throwIfAborted()
    const project = await inspectProject(root)
    if (!project?.hasNode || !project.packageManager) throw new Error('项目没有有效的 package.json')
    const manager = project.packageManager
    const args = []
    const env = {}
    if (request.install) args.push('install')
    else {
      if (!Object.hasOwn(project.scripts, request.script)) throw new Error('项目脚本不存在')
      if (!/^[\w:./@-]+$/.test(request.script)) throw new Error('脚本名称包含不支持的特殊字符')
      args.push('run', request.script)
      if (request.service) {
        const address = validateAddress(request.port, request.host)
        if (!address.port) throw new Error('Node 服务需要明确端口')
        env.PORT = String(address.port)
        env.HOST = address.host
        // Vite 明确支持这三个参数，其他服务只接收约定的 PORT/HOST 环境变量。
        if (/^vite(?:\s|$)/.test(project.scripts[request.script])) {
          if (manager === 'npm' || manager === 'cnpm') args.push('--')
          args.push('--host', address.host, '--port', String(address.port), '--strictPort')
        }
      }
    }
    // 流程在异步读取项目期间可能被取消，创建进程前再次检查，避免取消后新建任务。
    signal?.throwIfAborted()
    return start(root, manager, args, { label: request.install ? `${manager} install` : `${manager} run ${request.script}`, env, url: request.service && !request.install ? `http://127.0.0.1:${env.PORT}` : '' })
  }

  // 按任务标识停止该项目进程，停止中和已退出的任务不会重复创建终止操作。
  function stop(id) {
    const child = processes.get(id)
    if (!child || tasks.get(id).state === 'stopping') return false
    tasks.get(id).state = 'stopping'
    onEvent({ type: 'task', task: { ...tasks.get(id) } })
    stopProcess(child)
    return true
  }

  // 等待一次任务真正结束，供部署编排和验收复用。
  function wait(id) { return completions.get(id) || Promise.reject(new Error('任务不存在')) }

  // 关闭本工具创建的所有进程，保留用户其他终端和服务。
  function dispose() { for (const id of processes.keys()) stop(id) }
  return { start, startScript, stop, wait, list, dispose }
}

module.exports = { createTaskManager }
