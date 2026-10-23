const fs = require('node:fs/promises')
const path = require('node:path')
const { inspectProject, scanProjects, defaultScanRoots, insideProject } = require('./projects')
const { readGit, readDiff, runGit } = require('./git')
const { createTaskManager } = require('./tasks')
const { createStaticDeployment } = require('./deployment')
const { dockerEnvironment, dockerOperation, previewDockerfile } = require('./docker')
const { generateNginx, enhanceNginx, checkNginx, applyNginx } = require('./nginx')
const { runProcess } = require('./process')

// 所有本机能力在主进程统一处理，项目清单、任务和部署各只有一处持有状态。
async function createManagerService({ dataDirectory, secureStore, onEvent = () => {}, confirm = async () => true, chooseDirectory = async () => '', exportFile = async () => '' }) {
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
    const known = state.projects.some(project => process.platform === 'win32' ? project.root.toLowerCase() === real.toLowerCase() : project.root === real)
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
        onEvent({ type: 'project', project })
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
      return { projects: state.projects, settings: publicSettings(), scanning: Boolean(scanning) }
    }
    if (action === 'scan') return startScan()
    if (action === 'cancelScan') { scanning?.abort(); return true }
    if (action === 'environment') return environment()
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
      return project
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
    if (action === 'refreshProject') return inspectProject(root)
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
    if (action === 'deploymentStatus') {
      const deployment = deployments.get(root)
      return deployment ? { directory: deployment.directory, port: deployment.port, host: deployment.host, url: deployment.url } : null
    }
    if (action === 'deployStatic') return exclusive(`deploy:${root}`, async () => {
      const previous = deployments.get(root)
      // 相同端口需先释放旧监听；不同端口先启动新服务，减少替换期间的停顿。
      if (previous && previous.port === Number(request.port) && previous.host === request.host) { await previous.close(); deployments.delete(root) }
      const deployment = await createStaticDeployment(root, request)
      if (previous && deployments.has(root)) await previous.close()
      deployments.set(root, deployment)
      return { directory: deployment.directory, port: deployment.port, host: deployment.host, url: deployment.url }
    })
    if (action === 'stopDeployment') return exclusive(`deploy:${root}`, async () => { await deployments.get(root)?.close(); deployments.delete(root); return true })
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
    if (action === 'enhanceNginx') {
      const encrypted = state.model.encryptedKey
      const apiKey = encrypted && secureStore?.available() ? secureStore.decrypt(encrypted) : ''
      return enhanceNginx(request, { ...state.model, apiKey })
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
    tasks.dispose()
    await scanPromise
    await Promise.all([...deployments.values()].map(deployment => deployment.close()))
    await writing.catch(() => {})
  }
  return { invoke, authorizedRoot, getTheme, dispose }
}

module.exports = { createManagerService }
