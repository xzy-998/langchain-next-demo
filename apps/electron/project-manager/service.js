const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const crypto = require('node:crypto')
const { inspectProject, scanProjects, defaultScanRoots, insideProject } = require('./projects')
const { readGit, readDiff, runGit } = require('./git')
const { createTaskManager } = require('./tasks')
const { validateWorkflow, recoverWorkflowHistory, createWorkflowRunner } = require('./workflows')
const { createStaticDeployment, validateAddress } = require('./deployment')
const { checkLocalService } = require('./health')
const { dockerEnvironment, dockerOperation, previewDockerfile } = require('./docker')
const { generateNginx, checkNginx, applyNginx } = require('./nginx')
const { runProcess } = require('./process')

// 主进程维护项目状态，并通过调用方提供的模型通道处理 AI 增强。
async function createManagerService({ dataDirectory, secureStore, enhanceWithModel, onEvent = () => {}, confirm = async () => true, chooseDirectory = async () => '', exportFile = async () => '' }) {
  await fs.mkdir(dataDirectory, { recursive: true })
  const storeFile = path.join(dataDirectory, 'projects.json')
  let state
  try { state = JSON.parse(await fs.readFile(storeFile, 'utf8')) } catch (error) {
    if (error.code !== 'ENOENT') throw new Error(`项目清单无法读取：${error.message}`)
    state = { projects: [], hiddenRoots: [], scanRoots: [], model: { baseUrl: '', model: '', encryptedKey: '' } }
  }
  let writing = Promise.resolve()
  let scanning = null
  let scanPromise = null
  let disposed = false
  const deployments = new Map()
  const busy = new Set()
  const tasks = createTaskManager({ onEvent })
  const workflows = createWorkflowRunner({ tasks, history: root => projectWorkspace(root).workflowHistory ||= [], save, onEvent })
  state.workspaces ||= []
  let recovered = false
  // 应用意外退出留下的流程不算成功，也不在重启后自动执行项目命令。
  for (const workspace of state.workspaces) {
    if (recoverWorkflowHistory(workspace.workflowHistory || [])) recovered = true
    for (const record of workspace.history) {
      if (['building', 'deploying'].includes(record.state)) { Object.assign(record, { state: 'failed', error: '上次应用退出，部署流程未完成', finishedAt: new Date().toISOString() }); recovered = true }
    }
  }

  // 项目组织信息与扫描元数据分开存储，重新识别不会覆盖收藏和分组。
  function projectInfo(project) {
    if (!project) return null
    const workspace = state.workspaces.find(item => item.root === project.root)
    return { ...project, favorite: workspace?.favorite || false, group: workspace?.group || '' }
  }

  // 仅实际保存设置或部署时建立记录，不为扫描到的每个目录额外写配置。
  function projectWorkspace(root) {
    let workspace = state.workspaces.find(item => item.root === root)
    if (!workspace) { workspace = { root, favorite: false, group: '', profile: null, history: [] }; state.workspaces.push(workspace) }
    return workspace
  }

  // 统一提取当前真实监听信息，不将历史部署成功误报为仍在运行。
  function deploymentInfo(root) {
    const deployment = deployments.get(root)
    return deployment ? { directory: deployment.directory, port: deployment.port, host: deployment.host, url: deployment.url } : null
  }

  // 保存和发布共用明确方案字段，路径必须在项目内，脚本必须真实存在。
  async function deploymentProfile(root, profile) {
    if (!profile || typeof profile.directory !== 'string' || !profile.directory.trim() || path.isAbsolute(profile.directory)) throw new Error('产物目录必须填写项目目录中的相对路径')
    const directory = profile.directory.trim()
    await insideProject(root, directory, false)
    const address = validateAddress(profile.port, profile.host)
    if (!address.port) throw new Error('部署端口必须为 1-65535')
    if (typeof profile.buildScript !== 'string') throw new Error('请明确选择构建脚本或不构建')
    if (profile.buildScript) {
      const project = await inspectProject(root)
      if (!project?.hasNode || !Object.hasOwn(project.scripts, profile.buildScript)) throw new Error('构建脚本不存在')
    }
    return { directory, ...address, buildScript: profile.buildScript }
  }

  // 部署前校验完整产物，构建失败或目录无效时保留旧监听。
  async function replaceDeployment(root, request) {
    const directory = await insideProject(root, request.directory)
    if (!(await fs.stat(path.join(directory, 'index.html')).catch(() => null))?.isFile()) throw new Error('静态目录缺少 index.html，请先执行构建')
    validateAddress(request.port, request.host)
    const previous = deployments.get(root)
    if (previous && previous.port === Number(request.port) && previous.host === request.host) { await previous.close(); deployments.delete(root) }
    try {
      const deployment = await createStaticDeployment(root, request)
      if (previous && deployments.has(root)) await previous.close()
      deployments.set(root, deployment)
      return deploymentInfo(root)
    } finally { onEvent({ type: 'runtime', root }) }
  }

  // 一键发布严格等待构建退出成功，历史只记录状态和任务引用，不复制日志。
  async function deployProject(root, request) {
    const profile = await deploymentProfile(root, request.profile)
    const workspace = projectWorkspace(root)
    const shouldBuild = Boolean(profile.buildScript) && request.skipBuild !== true
    const record = { id: crypto.randomUUID(), profile, buildSkipped: !shouldBuild, state: shouldBuild ? 'building' : 'deploying', startedAt: new Date().toISOString(), finishedAt: '', taskId: '', url: '', error: '' }
    workspace.history.unshift(record)
    workspace.history = workspace.history.slice(0, 30)
    workspace.profile = profile
    try {
      await save()
      if (shouldBuild) {
        const task = await tasks.startScript(root, { script: profile.buildScript })
        record.taskId = task.id
        await save()
        const result = await tasks.wait(task.id)
        if (disposed) throw new Error('应用正在关闭，已取消部署')
        if (result.state !== 'succeeded') throw new Error(`构建失败：${profile.buildScript}，退出码 ${result.exitCode ?? '未知'}，请查看任务日志`)
      }
      record.state = 'deploying'
      await save()
      const deployment = await replaceDeployment(root, profile)
      Object.assign(record, { state: 'succeeded', url: deployment.url })
      return deployment
    } catch (error) { Object.assign(record, { state: 'failed', error: error.message }); throw error }
    finally { record.finishedAt = new Date().toISOString(); await save(); onEvent({ type: 'runtime', root }) }
  }

  // 用原子替换持久化清单，并串行处理写入，避免扫描与设置互相覆盖。
  function save() {
    const json = JSON.stringify(state, null, 2)
    writing = writing.catch(() => {}).then(async () => {
      const temporary = `${storeFile}.tmp`
      await fs.writeFile(temporary, json)
      await fs.rename(temporary, storeFile)
    })
    return writing
  }

  // 渲染层仅获得连接元数据，密钥始终留在主进程加密存储。
  function publicSettings() {
    return { scanRoots: state.scanRoots, theme: getTheme(), model: { baseUrl: state.model.baseUrl, model: state.model.model, hasKey: Boolean(state.model.encryptedKey) } }
  }

  // 旧清单未保存主题时使用白天模式，窗口创建前即可读取已存选择。
  function getTheme() { return state.theme === 'dark' ? 'dark' : 'light' }

  // 对注册项目进行真实路径匹配，拒绝渲染层传入任意目录。
  async function authorizedRoot(root) {
    if (typeof root !== 'string' || !root) throw new Error('请先选择项目')
    const real = await fs.realpath(root)
    const known = state.projects.some(project => process.platform === 'win32' ? project.root.toLowerCase() === real.toLowerCase() : project.root === real) || deployments.has(real) || workflows.isRunning(real) || tasks.list(real).some(task => ['running', 'stopping'].includes(task.state))
    if (!known) throw new Error('项目未经过扫描或手动添加')
    return real
  }

  // 同一项目的部署或 Git 写入串行，防止重复点击形成并发覆盖。
  async function exclusive(key, callback) {
    if (busy.has(key)) throw new Error('该项目的操作正在执行')
    busy.add(key)
    try { return await callback() } finally { busy.delete(key) }
  }

  // 开始后台扫描，首次发现立即更新界面，取消后保留已发现和旧有项目。
  function startScan() {
    if (scanning) throw new Error('扫描正在进行')
    if (!state.scanRoots.length) throw new Error('请先配置扫描目录')
    const controller = new AbortController()
    scanning = controller
    onEvent({ type: 'scan', running: true, found: 0, directories: 0 })
    scanPromise = scanProjects(state.scanRoots, {
      signal: controller.signal,
      onProgress: progress => onEvent({ type: 'scan', running: !progress.done, ...progress }),
      onProject: project => {
        if (state.hiddenRoots.includes(project.root)) return
        const index = state.projects.findIndex(item => item.root === project.root)
        if (index >= 0) state.projects[index] = project
        else state.projects.push(project)
        onEvent({ type: 'project', project: projectInfo(project) })
      }
    }).then(async result => {
      await save()
      onEvent({ type: 'scan', running: false, ...result, projects: undefined })
    }).catch(error => onEvent({ type: 'error', message: error.message })).finally(() => { scanning = null })
    return { started: true }
  }

  // 显示真实工具版本，不把 Docker CLI 存在当作 daemon 就绪。
  async function environment() {
    const [gitResult, nodeResult, docker] = await Promise.all([
      runProcess('git', ['--version']).catch(error => ({ output: error.message, exitCode: 1 })),
      runProcess(process.env.PROJECT_MANAGER_NODE || 'node', ['--version']).catch(error => ({ output: error.message, exitCode: 1 })),
      dockerEnvironment()
    ])
    return { git: { available: gitResult.exitCode === 0, output: gitResult.output.trim() }, node: { available: nodeResult.exitCode === 0, output: nodeResult.output.trim() }, docker, secureStorage: Boolean(secureStore?.available()), dataDirectory }
  }

  // 在固定动作集合中路由请求；项目相关操作都先校验授权目录。
  async function invoke(action, request = {}) {
    if (disposed) throw new Error('项目管理服务已关闭')
    if (action === 'initialize') {
      if (!state.scanRoots.length) {
        state.scanRoots = process.env.PROJECT_MANAGER_SCAN_ROOTS ? JSON.parse(process.env.PROJECT_MANAGER_SCAN_ROOTS) : await defaultScanRoots()
        await save()
      }
      return { projects: state.projects.map(projectInfo), settings: publicSettings(), scanning: Boolean(scanning) }
    }
    if (action === 'scan') return startScan()
    if (action === 'cancelScan') { scanning?.abort(); return true }
    if (action === 'environment') return environment()
    if (action === 'workspaceSnapshot') return {
      deployments: [...deployments.keys()].map(root => ({ root, ...deploymentInfo(root) })),
      tasks: tasks.list().map(({ output, ...task }) => task),
      system: { platform: process.platform, totalMemory: os.totalmem(), freeMemory: os.freemem(), uptime: os.uptime() }
    }
    if (action === 'chooseDirectory') return chooseDirectory()
    if (action === 'saveTheme') return exclusive('theme', async () => {
      if (!['light', 'dark'].includes(request.theme)) throw new Error('界面模式必须为白天或黑夜')
      const previous = state.theme
      state.theme = request.theme
      try { await save() } catch (error) { state.theme = previous; throw error }
      return getTheme()
    })
    if (action === 'saveSettings') {
      if (!Array.isArray(request.scanRoots) || !request.scanRoots.length || request.scanRoots.some(value => typeof value !== 'string' || !path.isAbsolute(value))) throw new Error('扫描根目录必须是绝对路径列表')
      const scanRoots = [...new Set(request.scanRoots.map(value => path.resolve(value)))]
      const model = { ...state.model, baseUrl: String(request.baseUrl || '').trim(), model: String(request.model || '').trim() }
      if (request.clearKey) model.encryptedKey = ''
      if (request.apiKey) {
        if (!secureStore?.available()) throw new Error('系统加密存储不可用，无法保存模型 Key')
        model.encryptedKey = secureStore.encrypt(String(request.apiKey))
      }
      const previous = { scanRoots: state.scanRoots, model: state.model }
      state.scanRoots = scanRoots
      state.model = model
      try { await save() } catch (error) { Object.assign(state, previous); throw error }
      return publicSettings()
    }
    if (action === 'addProject') {
      const selected = await chooseDirectory()
      if (!selected) return null
      const project = await inspectProject(selected)
      if (!project) throw new Error('该目录没有 Git、Node 或 Docker 项目标记')
      state.hiddenRoots = state.hiddenRoots.filter(root => root !== project.root)
      if (!state.projects.some(item => item.root === project.root)) state.projects.push(project)
      await save()
      return projectInfo(project)
    }
    if (action === 'hideProject') {
      // 缓存中的目录可能已被用户删除，隐藏只校验清单身份，不要求磁盘仍存在。
      const known = state.projects.find(project => path.resolve(project.root) === path.resolve(String(request.root || '')))
      if (!known) throw new Error('项目未经过扫描或手动添加')
      const root = known.root
      state.projects = state.projects.filter(project => project.root !== root)
      state.hiddenRoots.push(root)
      await save()
      return true
    }
    const root = await authorizedRoot(request.root)
    if (action === 'workflowWorkspace') {
      const workspace = state.workspaces.find(item => item.root === root)
      return structuredClone({ workflows: workspace?.workflows || [], history: workspace?.workflowHistory || [] })
    }
    if (action === 'saveWorkflow') return exclusive(`workflow:${root}`, async () => {
      if (request.workflow?.id && workflows.isRunning(root, request.workflow.id)) throw new Error('该流程正在运行，结束后才能编辑')
      const workflow = await validateWorkflow(root, request.workflow)
      const workspace = projectWorkspace(root)
      const previous = workspace.workflows || []
      const index = previous.findIndex(item => item.id === workflow.id)
      if (request.workflow.id && index < 0) throw new Error('流程不存在')
      if (index < 0 && previous.length >= 20) throw new Error('每个项目最多保存 20 个流程')
      workspace.workflows = index < 0 ? [...previous, workflow] : previous.map(item => item.id === workflow.id ? workflow : item)
      try { await save() } catch (error) { workspace.workflows = previous; throw error }
      return structuredClone(workflow)
    })
    if (action === 'deleteWorkflow') return exclusive(`workflow:${root}`, async () => {
      if (workflows.isRunning(root, request.id)) throw new Error('该流程正在运行，结束后才能删除')
      const workspace = projectWorkspace(root)
      const previous = workspace.workflows || []
      if (!previous.some(item => item.id === request.id)) throw new Error('流程不存在')
      workspace.workflows = previous.filter(item => item.id !== request.id)
      try { await save() } catch (error) { workspace.workflows = previous; throw error }
      return true
    })
    if (action === 'runWorkflow') return exclusive(`workflow:${root}`, async () => {
      const workflow = projectWorkspace(root).workflows?.find(item => item.id === request.id)
      if (!workflow) throw new Error('流程不存在')
      return workflows.start(root, await validateWorkflow(root, workflow))
    })
    if (action === 'stopWorkflow') {
      if (!projectWorkspace(root).workflowHistory?.some(item => item.id === request.id)) throw new Error('该流程记录不属于当前项目')
      return workflows.stop(root, request.id)
    }
    if (action === 'refreshProject') return exclusive(`workspace:${root}`, async () => {
      const project = await inspectProject(root)
      if (!project) throw new Error('项目标记已不存在，请检查目录或从清单隐藏')
      const index = state.projects.findIndex(item => item.root === root)
      if (index >= 0) {
        // 重新识别更新缓存并保留扫描得到的父项目关系，不丢失收藏和分组。
        const previous = state.projects[index]
        project.parentRoot = previous.parentRoot
        state.projects[index] = project
        try { await save() } catch (error) { state.projects[index] = previous; throw error }
      }
      return projectInfo(project)
    })
    if (action === 'saveProjectPreferences') return exclusive(`workspace:${root}`, async () => {
      if (typeof request.favorite !== 'boolean' || typeof request.group !== 'string' || request.group.trim().length > 40 || /[\r\n\0]/.test(request.group)) throw new Error('收藏必须为开关，分组限 40 字且不能换行')
      const workspace = projectWorkspace(root)
      const previous = { favorite: workspace.favorite, group: workspace.group }
      Object.assign(workspace, { favorite: request.favorite, group: request.group.trim() })
      try { await save() } catch (error) { Object.assign(workspace, previous); throw error }
      return projectInfo(await inspectProject(root))
    })
    if (action === 'saveDeploymentProfile') return exclusive(`deploy:${root}`, async () => {
      const profile = await deploymentProfile(root, request.profile)
      const workspace = projectWorkspace(root)
      const previous = workspace.profile
      workspace.profile = profile
      try { await save() } catch (error) { workspace.profile = previous; throw error }
      return profile
    })
    if (action === 'deploymentWorkspace') {
      const workspace = state.workspaces.find(item => item.root === root)
      return { profile: workspace?.profile || null, history: workspace?.history || [], deployment: deploymentInfo(root) }
    }
    if (action === 'deployProject') return exclusive(`deploy:${root}`, () => deployProject(root, request))
    if (action === 'checkService') {
      let port
      if (request.kind === 'static') port = deployments.get(root)?.port
      else if (request.kind === 'task') {
        const task = tasks.list(root).find(item => item.id === request.id && item.state === 'running' && item.url)
        if (task) port = Number(new URL(task.url).port)
      }
      if (!port) throw new Error('该服务未在本工具运行，无法检查')
      return checkLocalService(port, request.path)
    }
    if (action === 'git') return readGit(root, request)
    if (action === 'diff') return readDiff(root, request)
    if (action === 'gitAction') return exclusive(`git:${root}`, async () => {
      if (['commit', 'pull', 'push'].includes(request.action) && !await confirm(`确定执行 Git ${request.action}？\n\n项目：${root}\n${request.message || ''}`)) return { cancelled: true }
      return runGit(root, request)
    })
    if (action === 'tasks') return tasks.list(root)
    if (action === 'startScript') return tasks.startScript(root, request)
    if (action === 'stopTask') {
      if (!tasks.list(root).some(task => task.id === request.id)) throw new Error('该任务不属于当前项目')
      return tasks.stop(request.id)
    }
    if (action === 'deploymentStatus') return deploymentInfo(root)
    if (action === 'deployStatic') return exclusive(`deploy:${root}`, () => replaceDeployment(root, request))
    if (action === 'stopDeployment') return exclusive(`deploy:${root}`, async () => {
      await deployments.get(root)?.close(); deployments.delete(root); onEvent({ type: 'runtime', root }); return true
    })
    if (action === 'docker') return dockerOperation(root, request, tasks)
    if (action === 'previewDockerfile') return previewDockerfile(root, request)
    if (action === 'saveDockerfile') return exclusive(`docker:${root}`, async () => {
      const config = await previewDockerfile(root, request)
      const file = await insideProject(root, '.local-manager/Dockerfile', false)
      await fs.mkdir(path.dirname(file), { recursive: true })
      await fs.writeFile(file, config, { flag: 'wx' })
      return { file: '.local-manager/Dockerfile', config }
    })
    if (action === 'generateNginx') return generateNginx(request)
    // 仅为主动增强解密模型 Key，并把连接字段传给独立服务。
    if (action === 'enhanceNginx') {
      if (!enhanceWithModel) throw new Error('模型服务未就绪')
      const { baseUrl, model, encryptedKey } = state.model
      const apiKey = encryptedKey && secureStore?.available() ? secureStore.decrypt(encryptedKey) : ''
      return enhanceWithModel(request, { baseUrl, model, apiKey })
    }
    if (action === 'checkNginx') return checkNginx(request)
    if (action === 'applyNginx') {
      if (!await confirm(`确定写入${request.reload ? '并重载' : ''} Nginx 配置？\n\n${request.target}\n已有配置会先备份，写入前重新校验。`)) return { cancelled: true }
      return exclusive('nginx', () => applyNginx(request))
    }
    if (action === 'exportNginx') return exportFile(request.config)
    throw new Error('不支持的项目管理操作')
  }

  // 先停止扫描和任务，再关闭本次部署；完成清单写入后允许应用退出。
  async function dispose() {
    disposed = true
    scanning?.abort()
    const closingWorkflows = workflows.dispose()
    tasks.dispose()
    // 即使流程状态保存失败，也继续关闭扫描和静态监听，避免退出时残留资源。
    try { await closingWorkflows }
    finally {
      await scanPromise
      await Promise.all([...deployments.values()].map(deployment => deployment.close()))
      await writing.catch(() => {})
    }
  }
  if (recovered) await save()
  return { invoke, authorizedRoot, getTheme, dispose }
}

module.exports = { createManagerService }
