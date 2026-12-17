const path = require('node:path')
const fsp = require('node:fs').promises
const { createPackageCommand, runCommandStep } = require('./build-runner')
const { selectNetworkRoute } = require('./electron-network-monitor')
const { attachCommandNodeRequirement } = require('./node-requirement')
const { withProjectInjection } = require('./project-injector')
const { getSourceProjectRoot, withProjectWorkspace } = require('./project-workspace')
const { resolveProjectOutputDirectory } = require('./project/project-config')
const { prepareVersionedProjectOutputDirectory } = require('./project/project-output')
const { repairProjectDependencies } = require('./project-dependency-repair')
const { withProjectMutationGuard } = require('./project-mutation-guard')
const { sanitizeLogLine } = require('./diagnostic-report')
const { normalizeRendererUrl } = require('./runtime/renderer-target')

// 过滤 webpack 进度刷屏，避免任务日志被构建过程淹没。
function isNoisyCommandLog (text) {
  return /\[webpack\.Progress\]/.test(String(text || ''))
}

const commandDefinitions = [
  { id: 'start', label: '启动业务应用', group: 'development', scope: 'project', script: 'start', projectArgument: true, projectInjection: true, persistent: true, readyPattern: 'Electron 运行程序窗口已打开' },
  { id: 'start:latest', label: '构建并启动最新页面', group: 'development', scope: 'project', script: 'start:latest', projectArgument: true, projectInjection: true, persistent: true, readyPattern: 'Electron 运行程序窗口已打开' },
  { id: 'dev', label: '启动开发服务', group: 'development', scope: 'project', script: 'dev', projectArgument: true, persistent: true, readyPattern: 'App running at' },
  { id: 'project:build', label: '构建业务页面', group: 'development', scope: 'project', projectBuild: true },
  { id: 'electron', label: '连接前端地址启动 Electron', group: 'development', scope: 'workbench', script: 'electron', rendererUrlRequired: true, readyPattern: 'Electron 运行程序窗口已打开' },
  { id: 'project:nsis', label: '生成业务安装包', group: 'package', scope: 'project', workbenchAction: 'nsis-installer', confirmRequired: true, platforms: ['win32'] },
  { id: 'ui', label: '启动可视化工作台', group: 'development', scope: 'workbench', script: 'ui', workbenchSelf: true },
  { id: 'ui:setup', label: '安装依赖并启动工作台', group: 'prepare', scope: 'workbench', script: 'ui:setup', confirmRequired: true, networkTarget: 'npm', workbenchSelf: true, nodeEngine: true },
  { id: 'web', label: '浏览器预览工作台', group: 'development', scope: 'workbench', script: 'web', persistent: true, readyPattern: '可视化打包页面准备完成' },
  { id: 'setup', label: '安装工作区依赖', group: 'prepare', scope: 'workbench', script: 'setup', confirmRequired: true, networkTarget: 'npm', nodeEngine: true },
  { id: 'ensure:win-icon', label: '生成 Windows 图标', group: 'prepare', scope: 'workbench', script: 'ensure:win-icon', platforms: ['win32'] },
  { id: 'build:prepare', label: '准备完整构建', group: 'prepare', scope: 'workbench', script: 'build:prepare', confirmRequired: true, networkTarget: 'npm', nodeEngine: true },
  { id: 'build', label: '打包可视化工作台', group: 'package', scope: 'workbench', script: 'build', confirmRequired: true, nodeEngine: true },
  { id: 'build:win', label: '打包可视化工作台（Windows）', group: 'package', scope: 'workbench', script: 'build:win', confirmRequired: true, platforms: ['win32'], nodeEngine: true },
  { id: 'build:mac', label: '打包可视化工作台（macOS）', group: 'package', scope: 'workbench', script: 'build:mac', confirmRequired: true, platforms: ['darwin'], nodeEngine: true },
  { id: 'build:linux', label: '打包可视化工作台（Linux）', group: 'package', scope: 'workbench', script: 'build:linux', confirmRequired: true, platforms: ['linux'], nodeEngine: true }
]

// 移除终端颜色转义序列，供日志内容识别使用。
function stripAnsi (text) {
  return String(text || '').replace(/\u001B\[[0-9;]*m/g, '')
}

// 从开发服务日志中提取本机预览地址并清除末尾标点。
function detectReadyUrl (text) {
  const match = stripAnsi(text).match(/https?:\/\/(?:localhost|127\.0\.0\.1):\d+[^\]\s)]*/i)
  return match ? match[0].replace(/[.,;]+$/, '') : ''
}

// 判断命令是否会启动独立 Electron，以隔离父工作台的环境变量。
function commandSpawnsElectron (definition = {}) {
  return definition.id === 'start' || definition.id === 'start:latest' || definition.id === 'electron' || definition.script === 'start' || definition.script === 'start:latest' || definition.script === 'electron'
}

// 独立 Electron 不能继承父工作台的渲染地址，手动输入的目标地址由执行器单独注入。
function sanitizeSpawnEnvironment (source = {}, options = {}) {
  const env = { ...source }
  if (options.spawnsElectron) {
    delete env.ELECTRON_RENDERER_URL
    delete env.ELECTRON_INJECT_HEADER
    delete env.ELECTRON_CHAT_PROJECT_PICKER
    delete env.ELECTRON_FRONTEND_URL
    delete env.ELECTRON_FRONTEND_MODE
    const nodeOptions = String(env.NODE_OPTIONS || '').replace(/--openssl-legacy-provider/g, '').replace(/\s+/g, ' ').trim()
    if (nodeOptions) env.NODE_OPTIONS = nodeOptions
    else delete env.NODE_OPTIONS
  }
  return env
}

// 从项目构建命令中提取 npm 脚本名，未匹配时使用调用方默认值。
function getProjectScriptName (command, fallback) {
  return String(command || '').match(/(?:npm|pnpm|yarn|cnpm)\s+run\s+([^\s]+)/)?.[1] || fallback
}

// 返回当前平台和项目可见的 Electron 白名单命令。
function createCommandCatalog (project, options = {}) {
  const platform = options.platform || process.platform
  const electronRoot = path.resolve(options.electronRoot || path.join(__dirname, '..'))
  const projectRoot = path.resolve(project?.root || electronRoot)
  const projectInsideElectron = projectRoot === electronRoot || projectRoot.startsWith(`${electronRoot}${path.sep}`)
  const runningWorkbench = options.runningWorkbench !== undefined ? options.runningWorkbench : !process.argv.includes('--business')
  return commandDefinitions.map((definition) => {
    let disabledReason = ''
    if (definition.platforms && !definition.platforms.includes(platform)) disabledReason = '当前操作系统不支持此命令'
    else if (definition.workbenchSelf && runningWorkbench) disabledReason = '当前已经在可视化工作台中'
    else if (definition.projectArgument && !projectInsideElectron && definition.scope !== 'project') disabledReason = '此命令仅支持 apps/electron 目录中的项目'
    else if (definition.id === 'build:win' && platform === 'win32') disabledReason = 'Windows 请使用「打包可视化工作台」，输出目录已统一'
    const cwdLabel = definition.scope === 'project' ? path.basename(projectRoot) : 'apps/electron'
    return attachCommandNodeRequirement({ ...definition, disabledReason, cwdLabel }, electronRoot)
  })
}

// 根据已验证网络路径生成单次进程环境，不修改系统环境变量。
function createNetworkEnvironment (source, route) {
  const env = { ...source }
  if (!route) return env
  for (const key of ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']) delete env[key]
  if (route.mode === 'proxy' && route.proxy) {
    env.HTTP_PROXY = route.proxy
    env.HTTPS_PROXY = route.proxy
  }
  return env
}

// 按白名单定义执行命令，用户输入的前端地址须单独校验后传递。
const createDefaultExecutor = (options = {}) => {
  const electronRoot = path.resolve(options.electronRoot || path.join(__dirname, '..'))
  const executeCommand = options.runCommandStep || runCommandStep
  const injectProject = options.withProjectInjection || withProjectInjection
  // 业务命令使用调用方传入的副本目录，开发服务保持实时读取用户源码。
  const execute = async (definition, context) => {
    if (definition.workbenchAction) {
      throw new Error(`请在工作台中执行：${definition.label}`)
    }
    const spawnsElectron = commandSpawnsElectron(definition)
    const env = sanitizeSpawnEnvironment({
      ...createNetworkEnvironment(process.env, context.networkRoute),
      ...(context.extraEnv || {})
    }, { spawnsElectron })
    // 仅给手动地址启动项注入已校验的目标 URL，不能继承父工作台地址。
    if (definition.rendererUrlRequired) env.ELECTRON_FRONTEND_URL = normalizeRendererUrl(context.rendererUrl)
    if (context.project && !context.project.frameworks?.includes('vite') && !spawnsElectron) {
      const nodeOptions = String(env.NODE_OPTIONS || '')
      if (!nodeOptions.includes('--openssl-legacy-provider')) {
        env.NODE_OPTIONS = `${nodeOptions} --openssl-legacy-provider`.trim()
      }
      env.JOBS = env.JOBS || '1'
      env.UV_THREADPOOL_SIZE = env.UV_THREADPOOL_SIZE || '2'
    }
    if (definition.projectArgument && context.project?.root) {
      // 将工作台确认过的外部项目根目录传给业务启动器，避免只传项目名导致路径回到 apps/electron。
      env.ELECTRON_PROJECT_ROOT = path.resolve(context.project.root)
    }
    // 构建适配和依赖修复只作用于当前独立副本。
    const runProjectCommand = async () => {
      if (definition.id !== 'dev' && context.project?.root && (definition.projectBuild || definition.projectInjection || definition.projectArgument)) {
        await withProjectMutationGuard(context.project.root, () => repairProjectDependencies(context.project, {
          onLog: (message) => context.onLog(typeof message === 'string' ? message : message.text),
          signal: context.signal,
          onChild: context.onChild
        }))
      }
      if (definition.projectBuild) {
        const script = getProjectScriptName(context.project.commands?.build, 'build')
        const command = createPackageCommand(context.project.packageManager || 'npm', script)
        const result = await withProjectMutationGuard(context.project.root, () => executeCommand(command.command, command.args, {
          cwd: context.project.root,
          env,
          signal: context.signal,
          onChild: context.onChild,
          onLog: (entry) => context.onLog(typeof entry === 'string' ? entry : entry.text)
        }))
        // 单独构建的页面在副本删除前导出，业务目录不留下构建产物。
        const sourceDirectory = resolveProjectOutputDirectory(context.project.root)
        if (!(await fsp.stat(sourceDirectory).catch(() => null))?.isDirectory()) return result
        const outputDirectory = await prepareVersionedProjectOutputDirectory(getSourceProjectRoot(context.project.root), 'web')
        await fsp.cp(sourceDirectory, outputDirectory, { recursive: true })
        context.onLog(`业务页面已导出：${outputDirectory}`)
        return { ...result, outputDirectory }
      }
      const command = createPackageCommand('npm', definition.script)
      const args = [...command.args]
      if (definition.rendererUrlRequired) args.push('--', '--from-workbench')
      if (definition.projectArgument) args.push('--', '--project', path.basename(context.project.root))
      // 使用已验证的目录、环境和参数执行命令，并转发清理后的日志。
      const run = () => executeCommand(command.command, args, {
        cwd: electronRoot,
        env,
        signal: context.signal,
        onChild: context.onChild,
        // 持续运行的项目命令必须等进程退出，确保临时注入不会在服务就绪后提前恢复。
        resolveWhen: definition.persistent ? undefined : definition.readyPattern ? new RegExp(definition.readyPattern) : undefined,
        onLog: (entry) => {
          const text = typeof entry === 'string' ? entry : entry.text
          if (isNoisyCommandLog(text)) return
          context.onLog(sanitizeLogLine(text))
        }
      })
      if (!definition.projectInjection) return run()
      return injectProject(context.project, run)
    }
    if (definition.id !== 'dev' && context.project?.root && (definition.projectBuild || definition.projectInjection || definition.projectArgument)) {
      return withProjectMutationGuard(context.project.root, runProjectCommand, {
        restoreNodeModules: true,
        lazyNodeModules: true,
        signal: context.signal,
        // 命令入口复用同一保护机制，并显示中断恢复及依赖修复进度。
        onProgress: (progress) => context.onLog(progress.message || progress.stage)
      })
    }
    return runProjectCommand()
  }
  // 打包和构建后启动只操作独立副本；工作台自身命令不再隐式改写内置项目配置。
  return (definition, context) => {
    if (definition.id === 'dev' || !context.project?.root || !(definition.projectBuild || definition.projectInjection || definition.projectArgument)) return execute(definition, context)
    return withProjectWorkspace(context.project.root, (root) => execute(definition, {
      ...context,
      project: { ...context.project, root }
    }), { signal: context.signal, onProgress: (progress) => context.onLog(progress.message) })
  }
}

// 创建单任务 Electron 命令运行器，负责状态、日志、网络检查和取消。
function createElectronCommandRunner (options = {}) {
  const listeners = new Set()
  const execute = options.execute || createDefaultExecutor(options)
  const networkMonitor = options.networkMonitor
  let oneshotController = null
  let processController = null
  let state = { commandId: '', status: 'idle', logs: [], error: '', startedAt: '', endedAt: '', readyUrl: '' }
  let processState = { commandId: '', status: 'idle', logs: [], error: '', startedAt: '', endedAt: '', readyUrl: '' }

  // 向所有命令监听器发送结构化事件。
  function emit (event) {
    listeners.forEach((listener) => listener(event))
  }

  // 返回当前命令状态的可序列化副本。
  function getState () {
    const active = state.status === 'running' ? state : processState.status === 'running' ? processState : state
    return {
      ...active,
      logs: [...active.logs],
      process: {
        commandId: processState.commandId,
        status: processState.status,
        readyUrl: processState.readyUrl,
        error: processState.error
      }
    }
  }

  // 返回当前项目可展示的白名单命令。
  function list (project) {
    return createCommandCatalog(project, options)
  }

  // 启动一条已验证的白名单命令。
  async function start (commandId, project, startOptions = {}) {
    const definition = list(project).find((item) => item.id === commandId)
    if (!definition) throw new Error(`不允许执行未登记命令：${commandId}`)
    if (definition.disabledReason) throw new Error(definition.disabledReason)
    if (definition.confirmRequired && !startOptions.confirmed) throw new Error('此命令需要二次确认后才能执行')
    const rendererUrl = definition.rendererUrlRequired ? normalizeRendererUrl(startOptions.rendererUrl) : ''
    if (definition.persistent) {
      if (processState.status === 'running') throw new Error('已有开发进程在运行，请先停止')
    } else if (state.status === 'running') {
      throw new Error('已有命令正在运行，请先等待完成或取消')
    }
    let networkRoute = null
    if (definition.networkTarget) {
      if (!networkMonitor) throw new Error('网络检查服务未初始化')
      const report = await networkMonitor.check({ force: true, target: definition.networkTarget })
      if (!report.online || !report.targets?.[definition.networkTarget]) throw new Error(`网络不可用，无法访问 ${definition.networkTarget}`)
      networkRoute = selectNetworkRoute({
        ...report,
        directReachable: Boolean(report.directTargets?.[definition.networkTarget]),
        proxyReachable: Boolean(report.proxyTargets?.[definition.networkTarget])
      })
      if (networkRoute.mode === 'blocked') throw new Error(networkRoute.reason)
    }

    const slot = definition.persistent ? 'process' : 'oneshot'
    const controller = new AbortController()
    if (slot === 'process') processController = controller
    else oneshotController = controller
    const nextState = { commandId, status: 'running', logs: [], error: '', startedAt: new Date().toISOString(), endedAt: '', readyUrl: '' }
    if (slot === 'process') processState = nextState
    else state = nextState
    emit({ type: 'status', ...getState() })
    try {
      const result = await execute(definition, {
        project,
        networkRoute,
        extraEnv: startOptions.env || {},
        rendererUrl,
        signal: controller.signal,
        onLog: (message) => {
          const text = String(message || '')
          const target = slot === 'process' ? processState : state
          target.logs.push(text)
          if (target.logs.length > 400) target.logs.splice(0, target.logs.length - 400)
          const url = detectReadyUrl(text)
          if (url) target.readyUrl = url
          // 将每一行命令输出转交任务注册表，保证任务日志实时落盘。
          startOptions.onLog?.(text)
          emit({ type: 'log', commandId, status: target.status, message: text, readyUrl: target.readyUrl, taskId: startOptions.taskId || commandId })
        },
        onChild: startOptions.onChild
      })
      const target = slot === 'process' ? processState : state
      target.status = 'success'
      target.endedAt = new Date().toISOString()
      // 一次性窗口启动完成时保留其自身结果，同时附带仍在运行的开发服务状态。
      const snapshot = { ...getState(), ...target, logs: [...target.logs] }
      emit({ type: 'status', ...snapshot })
      return { ...snapshot, result }
    } catch (error) {
      const cancelled = controller.signal.aborted || error?.code === 'build-cancelled'
      const target = slot === 'process' ? processState : state
      target.status = cancelled ? 'cancelled' : 'failed'
      target.error = cancelled ? '' : error instanceof Error ? error.message : String(error)
      target.endedAt = new Date().toISOString()
      emit({ type: 'status', ...getState() })
      if (cancelled) return getState()
      throw error
    } finally {
      if (slot === 'process') processController = null
      else oneshotController = null
    }
  }

  // 取消一次性命令，或在没有一次性命令时停止开发进程。
  function cancel (kind = '') {
    if (kind === 'process' || (!oneshotController && processController)) {
      if (!processController || processState.status !== 'running') return false
      processController.abort()
      return true
    }
    if (!oneshotController || state.status !== 'running') return false
    oneshotController.abort()
    return true
  }

  // 注册命令状态和日志监听并返回取消监听方法。
  function onEvent (listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return { cancel, getState, list, onEvent, start, stopProcess: () => cancel('process') }
}

module.exports = {
  commandDefinitions,
  commandSpawnsElectron,
  createCommandCatalog,
  createDefaultExecutor,
  createNetworkEnvironment,
  createElectronCommandRunner,
  detectReadyUrl,
  sanitizeSpawnEnvironment,
  stripAnsi
}
