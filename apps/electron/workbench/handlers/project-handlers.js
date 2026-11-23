const { dialog } = require('electron')
const path = require('node:path')
const { detectProject } = require('../project-detector')
const { inspectProjectInjection } = require('../project-injector')
const { runDiagnostics } = require('../build-diagnostics')
const { getProjectOutputRoot } = require("../project/project-output")
const { shell } = require('electron')
const fs = require('node:fs')
const { assertAuthorizedProject, assertPathInside, comparablePath } = require('../ipc-guard')
const { readIpcObject } = require('../ipc-contract')
const { sanitizeBuildProfile } = require('./shared')
const { openExternalUrl } = require('../external-links')
const { isHiddenRoot, mergeManualProjects, resolveSelectedRoot } = require('../workspace-projects')
const { readProjectBuildConfig, saveProjectBuildConfig } = require('../project-build-config')

const defaultWorkbenchProjectName = 'vue-userList'

function authorizeProject (context, project) {
  const root = path.resolve(project.root)
  context.manuallySelectedRoots.add(root)
  context.selectedProjectRoots.set(root, project)
  return project
}

function dropWorkspaceRoot (context, root) {
  const target = comparablePath(root)
  for (const item of [...context.manuallySelectedRoots]) {
    if (comparablePath(item) === target) context.manuallySelectedRoots.delete(item)
  }
  for (const [key, project] of [...context.selectedProjectRoots.entries()]) {
    if (comparablePath(key) === target || comparablePath(project.root) === target) {
      context.selectedProjectRoots.delete(key)
    }
  }
}

function syncAuthorizedRoots (context, allowedRoots) {
  const allowed = new Set((allowedRoots || []).map((root) => comparablePath(root)))
  for (const item of [...context.manuallySelectedRoots]) {
    if (!allowed.has(comparablePath(item))) context.manuallySelectedRoots.delete(item)
  }
  for (const root of allowedRoots || []) context.manuallySelectedRoots.add(path.resolve(root))
  for (const [key, project] of [...context.selectedProjectRoots.entries()]) {
    if (!allowed.has(comparablePath(key)) && !allowed.has(comparablePath(project.root))) {
      context.selectedProjectRoots.delete(key)
    }
  }
}

function readWorkspaceRoot (payload, label = '工作区项目') {
  if (typeof payload === 'string') {
    const text = payload.trim()
    if (!text) throw new Error('项目路径无效')
    return path.resolve(text)
  }
  const request = readIpcObject(payload, label)
  const text = String(request.root || request.path || request.project?.root || '').trim()
  if (!text) throw new Error('项目路径无效')
  return path.resolve(text)
}

function isKnownWorkspaceRoot (context, root, saved, defaultProject) {
  const target = comparablePath(root)
  if (defaultProject && comparablePath(defaultProject.root) === target) return true
  if ([...context.selectedProjectRoots.values()].some((item) => comparablePath(item.root) === target)) return true
  if ([...context.manuallySelectedRoots].some((item) => comparablePath(item) === target)) return true
  return (saved?.roots || []).some((item) => comparablePath(item) === target)
}

async function rememberWorkspaceProject (context, project, options = {}) {
  authorizeProject(context, project)
  if (context.workspaceSelection) {
    await context.workspaceSelection.remember(project.root, { selected: options.selected !== false })
  }
  if (options.notify !== false) context.sendEvent?.('workbench:project-added', project)
  return project
}

async function detectDefaultWorkbenchProject (electronRoot) {
  const root = path.join(path.resolve(electronRoot || path.join(__dirname, '..')), defaultWorkbenchProjectName)
  if (!fs.existsSync(root)) return null
  return detectProject(root)
}

async function listWorkbenchProjects (context) {
  const saved = context.workspaceSelection?.prune
    ? await context.workspaceSelection.prune()
    : (context.workspaceSelection?.readSync?.() || { roots: [], selectedRoot: '', hiddenRoots: [] })
  const defaultProject = await detectDefaultWorkbenchProject(context.electronRoot)
  const includeDefault = Boolean(defaultProject && !isHiddenRoot(saved.hiddenRoots, defaultProject.root))
  const allowedRoots = [
    ...(saved.roots || []).filter((root) => !isHiddenRoot(saved.hiddenRoots, root)),
    ...(includeDefault ? [defaultProject.root] : [])
  ]
  syncAuthorizedRoots(context, allowedRoots)
  const scanned = includeDefault ? [defaultProject] : []
  const projects = await mergeManualProjects(scanned, context.manuallySelectedRoots, detectProject)
  projects.forEach((project) => context.selectedProjectRoots.set(path.resolve(project.root), project))
  const selectedRoot = resolveSelectedRoot(projects, saved.selectedRoot) || scanned[0]?.root || ''
  return { projects, selectedRoot, repositoryModeAvailable: Boolean(context.repositoryRoot) }
}

function registerProjectHandlers (handle, context) {
  // 配置只读写当前已授权项目，普通构建与流水线共用同一份表单数据。
  handle('workbench:read-project-build-config', async (event, payload) => {
    const request = readIpcObject(payload, '项目构建配置')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return readProjectBuildConfig(project.root)
  })
  // 本机安装参数保存在项目内的忽略目录，不进入 Git 暂存区。
  handle('workbench:save-project-build-config', async (event, payload) => {
    const request = readIpcObject(payload, '项目构建配置')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return saveProjectBuildConfig(project.root, request.config)
  })
  handle('workbench:scan-projects', async () => listWorkbenchProjects(context))

  // 内置模式只读取主进程定位的源码仓库，并保留普通模式上次选中的目录。
  handle('workbench:select-standalone-project', async () => {
    const project = context.repositoryRoot ? await detectProject(context.repositoryRoot) : null
    if (!project?.standalonePackage) throw new Error('当前源码仓库未声明内置 NestJS 打包')
    return rememberWorkspaceProject(context, project, { selected: false, notify: false })
  })

  handle('workbench:add-project-path', async (event, payload) => {
    const target = typeof payload === 'string' ? payload : readIpcObject(payload, '项目路径').path
    const root = path.resolve(String(target || ''))
    if (!root || !fs.existsSync(root)) throw new Error('拖入的路径不存在')
    const projectRoot = fs.statSync(root).isDirectory() ? root : path.dirname(root)
    const project = await detectProject(projectRoot)
    if (!project) throw new Error('该目录不是可识别的项目')
    return rememberWorkspaceProject(context, project)
  })

  handle('workbench:select-project-directory', async () => {
    const window = context.getWindow()
    const options = { title: '选择项目目录', properties: ['openDirectory'] }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    if (result.canceled) return null
    const root = path.resolve(result.filePaths[0])
    const project = await detectProject(root)
    if (!project) return null
    return rememberWorkspaceProject(context, project)
  })

  handle('workbench:set-workspace-selection', async (event, payload) => {
    const request = readIpcObject(payload, '工作区选择')
    const root = path.resolve(String(request.root || request.path || ''))
    if (!root || !fs.existsSync(root)) throw new Error('项目路径不存在')
    const existing = [...context.selectedProjectRoots.values()].find((item) => comparablePath(item.root) === comparablePath(root))
    const project = existing || await detectProject(root)
    if (!project) throw new Error('该目录不是可识别的项目')
    await rememberWorkspaceProject(context, project, { notify: false })
    return context.workspaceSelection?.readSync?.() || { roots: [project.root], selectedRoot: project.root }
  })

  handle('workbench:remove-workspace-project', async (event, payload) => {
    const root = readWorkspaceRoot(payload)
    const saved = context.workspaceSelection?.readSync?.() || { roots: [], selectedRoot: '', hiddenRoots: [] }
    const defaultProject = await detectDefaultWorkbenchProject(context.electronRoot)
    if (!isKnownWorkspaceRoot(context, root, saved, defaultProject)) throw new Error('工作区中没有该项目')
    if (context.workspaceSelection?.forget) await context.workspaceSelection.forget(root)
    dropWorkspaceRoot(context, root)
    return listWorkbenchProjects(context)
  })

  handle('workbench:inspect-project-injection', async (event, payload) => {
    const project = payload?.root ? payload : readIpcObject(payload, '项目').project || payload
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    return inspectProjectInjection(authorizedProject.root)
  })

  handle('workbench:get-network-status', async () => context.networkMonitor.getLatest() || context.networkMonitor.check({ force: true }))
  handle('workbench:check-network', async () => context.networkMonitor.check({ force: true }))

  // 打开工作台产物目录，查看操作不能迁移或删除原项目文件。
  handle('workbench:open-project-output', async (event, payload) => {
    const project = payload?.root ? payload : readIpcObject(payload).project || payload
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(authorizedProject.root)
    if (!fs.existsSync(outputRoot)) await fs.promises.mkdir(outputRoot, { recursive: true })
    const target = outputRoot
    const error = await shell.openPath(target)
    if (error) throw new Error(error)
    return target
  })

  handle('workbench:run-diagnostics', async (event, payload, profile) => {
    const request = payload?.project ? payload : { project: payload, profile }
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return runDiagnostics(authorizedProject, sanitizeBuildProfile(authorizedProject, request.profile || {}))
  })

  handle('workbench:open-external', async (event, payload) => {
    const url = typeof payload === 'string' ? payload : readIpcObject(payload, '外部链接').url
    return openExternalUrl(context.getWindow(), String(url || ''))
  })

  handle('workbench:open-path', async (event, payload) => {
    const request = readIpcObject(payload, '打开路径')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const target = assertPathInside(authorizedProject.root, request.path, '打开路径')
    const error = await shell.openPath(target)
    if (error) throw new Error(error)
    return target
  })
}

module.exports = {
  defaultWorkbenchProjectName,
  listWorkbenchProjects,
  registerProjectHandlers
}
