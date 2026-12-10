const { app, clipboard, dialog, ipcMain } = require('electron')
const crypto = require('crypto')
const fs = require('fs')
const fsp = require('fs').promises
const os = require('os')
const path = require('path')
const { readImageData } = require('./nsis-skin')
const { createProjectSlug, getProjectDisplayName, getProjectName, getProjectRoot } = require("./workbench/project/project-config")
const { ensureProjectOutputIgnored, getProjectOutputRoot, prepareProjectOutputDirectory } = require("./workbench/project/project-output")
const { assertWorkbenchSender } = require('./workbench/ipc-guard')
const {
  assertSafeFileName,
  createAppArchiveArgs,
  ensureDirectory,
  ensureFile,
  getAllTemplateRoots,
  getDefaults,
  getTemplateRoot,
  getToolRoot,
  resolveInstallerExtractor,
  resolveSevenZip,
  templateConfig,
  validateNsisConfig
} = require('./nsis/config')
const { createImageAccess } = require('./nsis/image-access')
const { runCommand } = require('./nsis/run-command')
const { copyBuildAssets } = require('./nsis/workspace')
const { generateSetupScript } = require('./nsis/script-generate')
const { buildBusinessFrontend, finalizeFrontendOutput } = require('./nsis/frontend-build')
const { detectUseVue3Header, getInjectedHeaderPath } = require('./workbench/project-header-patch')
const { getProjectExecutionRoot, withCommittedBuildProject } = require('./workbench/project-workspace')
const { isPackagedApp } = require("./workbench/runtime/runtime-mode")
const {
  applyExecutableBranding,
  applyPackagedAppIdentity,
  copyProjectHeader,
  getPackedRuntimeOverlayFiles,
  injectBusinessRuntime,
  materializeAppIcon,
  preparePackagedApplication,
  repairUnpackedRuntime
} = require('./nsis/runtime-inject')
const { WIN7_ELECTRON_VERSION, getWindowsOutputType, isWin7Runtime } = require('./nsis/windows-runtime')
const { exportToProject, showBuildResult, writeWindowsUpdateMetadata } = require('./nsis/artifacts')
const { getWorkspaceId, normalizeUpdateFeedUrl, publishLocalUpdate, publishPlatformLiveFeed } = require("./workbench/update/update-feed")
const { signArtifact } = require('./workbench/code-signer')
const { resolveActivePackDirectory } = require('./workbench/runtime-resource-manager')

const appRoot = path.join(__dirname)
let buildRunning = false
let handlersRegistered = false
const imageAccess = createImageAccess(() => getAllTemplateRoots())

function sendProgress (getWindow, stage, message, percent, context) {
  context?.onLog?.(message)
  // 将 NSIS 的真实阶段和百分比同步给统一构建任务，供流水线与任务中心共同展示。
  context?.onProgress?.({ stage, message, percent })
  const window = getWindow()
  if (window && !window.isDestroyed()) {
    window.webContents.send('nsis-build-progress', { stage, message, percent, timestamp: new Date().toISOString() })
  }
}

// 读取已提供模板的预览，安装版尚未安装按需资源包时不展示图片。
async function getPreviewImages (template) {
  const current = templateConfig[template]
  if (!current) throw new Error('未知的 NSIS 模板')
  const root = getTemplateRoot(template)
  if (isPackagedApp(app)) {
    try {
      await fsp.access(root)
    } catch (error) {
      // 仅允许整个模板尚未安装；权限问题或已安装模板缺图仍交给调用方提示。
      if (error.code === 'ENOENT') return []
      throw error
    }
  }
  const base = path.join(root, 'SetupScripts', current.skin, 'skin')
  const files = template === 'demo1'
    ? ['form/icon.jpg', 'form/icon.jpg', 'form/icon.jpg', 'form/icon.jpg']
    : ['bg1.png', 'bg2.png', 'bg2.png', 'uninstall_bg1.png']
  return Promise.all(files.map((file) => readImageData(path.join(base, file))))
}

// 优先使用本次明确选择的项目根目录，只有未选择项目时才解析启动参数。
async function prepareApplication (getWindow, tempRoot, config, context = {}) {
  if (context.skipApplicationArchive && context.cachedAppArchive) {
    const sevenZip = resolveSevenZip()
    const sourceDir = path.join(tempRoot, 'cached-unpacked')
    await fsp.mkdir(sourceDir, { recursive: true })
    sendProgress(getWindow, '准备应用', '源码与品牌未变化，正在复用上次应用压缩包', 20, context)
    await runCommand(sevenZip, ['x', context.cachedAppArchive, `-o${sourceDir}`, '-y', '-aoa'], tempRoot, (line) => sendProgress(getWindow, '准备应用', line, 28, context), {}, context.signal, context.onChild)
    const exeName = (await fsp.readdir(sourceDir)).find((name) => name.toLowerCase().endsWith('.exe'))
    if (!exeName) throw new Error('缓存的应用压缩包中未找到主程序')
    const packaged = isPackagedApp(app)
    const businessPackRoot = packaged ? resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'business-sample') || process.resourcesPath : ''
    const bundledRuntimeRoot = packaged
      ? path.join(businessPackRoot, 'vue-userlist-runtime')
      : path.join(appRoot, 'injected-runtime', 'vue-userList', 'electron')
    sendProgress(getWindow, '准备应用', `正在把安装版本 ${config.version} 写入复用的应用目录`, 29, context)
    await applyPackagedAppIdentity(sourceDir, config, {
      runtimeFiles: getPackedRuntimeOverlayFiles(appRoot, bundledRuntimeRoot)
    })
    try {
      await materializeAppIcon(config, tempRoot, appRoot)
      await applyExecutableBranding(path.join(sourceDir, exeName), config)
    } catch (error) {
      sendProgress(getWindow, '准备应用', `应用版本已写入，exe 资源更新跳过：${error instanceof Error ? error.message : error}`, 29, context)
    }
    return { sourceDir, exeName, vueDistPath: '' }
  }
  const configuredProjectRoot = config.projectRoot ? getProjectExecutionRoot(config.projectRoot) : ''
  const targetProjectRoot = configuredProjectRoot || getProjectRoot(getProjectName())
  const projectLabel = getProjectDisplayName(targetProjectRoot)
  const projectSlug = createProjectSlug(projectLabel)
  const packaged = isPackagedApp(app)
  const useEmbeddedProject = packaged && !configuredProjectRoot
  await ensureFile(path.join(targetProjectRoot, 'package.json'), '业务项目 package.json')
  const businessPackRoot = packaged ? resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'business-sample') || process.resourcesPath : ''
  const bundledRuntimeRoot = packaged
    ? path.join(businessPackRoot, 'vue-userlist-runtime')
    : path.join(appRoot, 'injected-runtime', 'vue-userList', 'electron')
  const targetRuntimeRoot = useEmbeddedProject
    ? bundledRuntimeRoot
    : path.join(targetProjectRoot, 'electron')
  const packagedVueDist = path.join(businessPackRoot, 'vue-userlist-dist')
  const targetAppRoot = path.join(tempRoot, `${projectSlug}-app`)
  const targetVueDist = path.join(targetAppRoot, 'vue-dist')
  const bundledHeader = getInjectedHeaderPath(detectUseVue3Header(targetProjectRoot))
  const windowsIcon = await materializeAppIcon(config, tempRoot, appRoot)
  const log = (line) => sendProgress(getWindow, '准备应用', line, 20, context)
  await injectBusinessRuntime({
    config,
    targetAppRoot,
    targetRuntimeRoot,
    bundledRuntimeRoot,
    windowsIcon,
    appRoot,
    isPackaged: packaged,
    resourcesPath: process.resourcesPath,
    onLog: log,
    signal: context.signal,
    onChild: context.onChild
  })

  if (useEmbeddedProject) {
    await copyProjectHeader(targetAppRoot, targetProjectRoot, bundledHeader, true, config.headerColor)
    sendProgress(getWindow, '准备应用', `正在复制内置 ${projectLabel} 页面`, 12, context)
    await ensureDirectory(packagedVueDist, `内置 ${projectLabel} 页面`)
    await fsp.cp(packagedVueDist, targetVueDist, { recursive: true })
    await finalizeFrontendOutput(targetProjectRoot, targetVueDist)
  } else if (context.skipFrontend && context.cachedVueDist) {
    sendProgress(getWindow, '准备应用', '源码指纹未变化，正在复用上次页面构建', 12, context)
    await fsp.cp(context.cachedVueDist, targetVueDist, { recursive: true })
    await finalizeFrontendOutput(targetProjectRoot, targetVueDist)
    await copyProjectHeader(targetAppRoot, targetProjectRoot, bundledHeader, false, config.headerColor)
  } else {
    sendProgress(getWindow, '准备应用', `正在构建 ${projectLabel} 页面`, 12, context)
    await buildBusinessFrontend({
      projectRoot: targetProjectRoot,
      targetVueDist,
      config,
      bundledHeader,
      onLog: log,
      signal: context.signal,
      onChild: context.onChild
    })
    await copyProjectHeader(targetAppRoot, targetProjectRoot, bundledHeader, false, config.headerColor)
  }

  const preparedRuntime = await preparePackagedApplication(
    tempRoot,
    config,
    targetAppRoot,
    projectLabel,
    (line) => sendProgress(getWindow, '准备应用', line, 32, context),
    context.signal,
    context.onChild
  )
  return { ...preparedRuntime, vueDistPath: targetVueDist }
}

// 按工作区构建安装包，并将相同标识写入安装登记和更新元数据。
async function buildNsisInWorkspace (action, rawConfig, getWindow, context = {}) {
  if (process.platform !== 'win32') {
    throw new Error('NSIS 可视化打包目前仅支持 Windows，请在 Windows 环境执行。')
  }
  if (buildRunning) throw new Error('当前已有构建任务，请等待完成')
  buildRunning = true
  let config = validateNsisConfig(rawConfig)
  config.projectRoot = path.resolve(config.projectRoot || getProjectRoot(getProjectName()))
  const current = templateConfig[config.template]
  const root = getTemplateRoot(config.template)
  const tempRoot = path.join(os.tmpdir(), `electron-nsis-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`)
  try {
    await fsp.mkdir(tempRoot, { recursive: true })
    // 安装包内嵌解压器按目标位数选择新版 7-Zip，压缩分块策略也随该选择决定。
    const installerExtractor = resolveInstallerExtractor(config)
    if (installerExtractor.modern) {
      sendProgress(getWindow, '生成资源', `安装包将内置 ${installerExtractor.bitness} 位新版解压器，安装时多线程并行解压`, 36, context)
    }
    const prepared = await prepareApplication(getWindow, tempRoot, config, context)
    config = { ...config, ...prepared, buildMode: current.buildMode }
    assertSafeFileName(config.exeName, '主程序文件名')
    await ensureDirectory(config.sourceDir, '自动生成的安装文件目录')
    await ensureDirectory(config.skinDir, '皮肤目录')
    if (config.installIcon) await ensureFile(config.installIcon, '安装图标')
    if (config.uninstallIcon) await ensureFile(config.uninstallIcon, '卸载图标')
    if (config.appIcon) await ensureFile(config.appIcon, '应用图标')
    await ensureFile(path.join(config.sourceDir, config.exeName), '主程序文件')
    if (isWin7Runtime(config)) {
      sendProgress(getWindow, '校验配置', `Windows 7 通道：Electron ${WIN7_ELECTRON_VERSION} / ${config.windowsArch}，产物目录 ${getWindowsOutputType(config)}`, 35, context)
    } else {
      sendProgress(getWindow, '校验配置', '配置校验通过', 35, context)
    }

    const tempSkinDir = await copyBuildAssets(config, current, root, tempRoot, path.join(appRoot, 'icon'), installerExtractor)
    const tempSkin = path.join(tempRoot, 'SetupScripts', current.skin)
    const sevenZip = resolveSevenZip()
    const appArchive = path.join(tempRoot, 'SetupScripts', 'app.7z')
    const skinArchive = path.join(tempSkin, 'skin.zip')

    sendProgress(getWindow, '生成资源', '正在压缩业务应用文件', 40, context)
    if (!isWin7Runtime(config)) {
      await repairUnpackedRuntime(
        config.sourceDir,
        path.join(appRoot, 'node_modules', 'electron', 'dist'),
        config.exeName,
        (line) => sendProgress(getWindow, '生成资源', line, 38, context)
      )
    }
    const packAppArchive = () => runCommand(
      sevenZip,
      createAppArchiveArgs(appArchive, config.sourceDir, { parallelExtract: installerExtractor.modern }),
      root,
      (line) => sendProgress(getWindow, '生成资源', line, 50, context),
      {},
      context.signal,
      context.onChild
    )
    try {
      await packAppArchive()
    } catch (error) {
      sendProgress(getWindow, '生成资源', '压缩应用文件失败，正在补齐运行时后重试', 42, context)
      await fsp.rm(appArchive, { force: true }).catch(() => {})
      if (!isWin7Runtime(config)) {
        await repairUnpackedRuntime(
          config.sourceDir,
          path.join(appRoot, 'node_modules', 'electron', 'dist'),
          config.exeName,
          (line) => sendProgress(getWindow, '生成资源', line, 43, context)
        )
      }
      await packAppArchive()
    }
    await runCommand(sevenZip, ['a', '-tzip', skinArchive, path.join(tempSkinDir, '*'), '-r'], root, (line) => sendProgress(getWindow, '生成资源', line, 60, context), {}, context.signal, context.onChild)
    if (config.projectRoot) {
      await ensureProjectOutputIgnored(config.projectRoot)
      const resourceDir = path.join(getProjectOutputRoot(config.projectRoot), 'resources')
      await fsp.mkdir(resourceDir, { recursive: true })
      await fsp.copyFile(appArchive, path.join(resourceDir, 'app.7z'))
    }
    await context.onPersistCache?.({ appArchive, vueDist: prepared.vueDistPath })

    if (action === 'resources') {
      const resourceDir = await prepareProjectOutputDirectory(config.projectRoot, 'resources')
      for (const file of [skinArchive, appArchive]) {
        if (await fsp.stat(file).catch(() => null)) await fsp.copyFile(file, path.join(resourceDir, path.basename(file)))
      }
      sendProgress(getWindow, '完成', `资源已导出：${resourceDir}`, 100, context)
      if (context.showResultDialog !== false) await showBuildResult(getWindow, resourceDir, action)
      return { success: true, outputPath: resourceDir }
    }

    const outputPath = path.join(tempRoot, config.outputName)
    await generateSetupScript(config, current, tempRoot, outputPath)
    const makensis = path.join(getToolRoot(), 'NSIS', 'makensis.exe')
    const setupFile = path.join(tempRoot, 'SetupScripts', current.skin, 'visual_setup.nsi')
    sendProgress(getWindow, '编译安装包', '正在调用 NSIS 编译器', 70, context)
    await runCommand(makensis, [setupFile], root, (line) => sendProgress(getWindow, '编译安装包', line, 90, context), {}, context.signal, context.onChild)
    const projectOutputPath = await exportToProject(outputPath, config.projectRoot, getWindowsOutputType(config), config.outputName)
    const signed = await signArtifact(projectOutputPath, {
      platform: 'win',
      certificateFile: config.signCertificatePath,
      timestampUrl: config.signTimestampUrl,
      signal: context.signal,
      onLog: (line) => sendProgress(getWindow, '代码签名', line, 92, context)
    })
    if (signed.skipped) sendProgress(getWindow, '代码签名', signed.message || '未配置证书，跳过签名', 93, context)
    const updateMetadataPath = await writeWindowsUpdateMetadata(projectOutputPath, config.version, config.projectRoot)
    const feed = normalizeUpdateFeedUrl(config.updateFeedUrl)
    if (feed.kind === 'local') {
      const artifactDir = path.dirname(projectOutputPath)
      const liveDir = await publishPlatformLiveFeed(artifactDir)
      const published = await publishLocalUpdate(artifactDir, {
        productKey: getWorkspaceId(config.projectRoot)
      })
      const extra = liveDir ? `，并同步到 ${liveDir}` : ''
      sendProgress(getWindow, '完成', `本地更新已指向 ${published.directory}${extra}`, 98, context)
    } else {
      sendProgress(getWindow, '完成', `自动更新将从 ${feed.url} 读取 latest.yml`, 98, context)
    }
    sendProgress(getWindow, '完成', `安装包与 latest.yml 已生成：${projectOutputPath}`, 100, context)
    if (context.showResultDialog !== false) await showBuildResult(getWindow, projectOutputPath, action, updateMetadataPath)
    return {
      success: true,
      outputPath: projectOutputPath,
      updateMetadataPath,
      appArchivePath: config.projectRoot ? path.join(getProjectOutputRoot(config.projectRoot), 'resources', 'app.7z') : '',
      signature: signed
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (context.signal?.aborted || error?.code === 'build-cancelled') {
      sendProgress(getWindow, '已取消', '构建已取消', 0, context)
      const cancelledError = new Error('构建已取消')
      cancelledError.code = 'build-cancelled'
      throw cancelledError
    }
    sendProgress(getWindow, '失败', message, 0, context)
    throw error instanceof Error ? error : new Error(message)
  } finally {
    buildRunning = false
    await removeNsisTempRoot(tempRoot)
  }
}

// 直接 NSIS 和 CI 入口执行完整 Git 校验与清理，流水线内部由外层统一收尾。
async function buildNsis (action, rawConfig, getWindow, context = {}) {
  if (process.platform !== 'win32') throw new Error('NSIS 可视化打包目前仅支持 Windows，请在 Windows 环境执行。')
  const projectRoot = rawConfig.projectRoot || getProjectRoot(getProjectName())
  return withCommittedBuildProject(projectRoot, () => buildNsisInWorkspace(action, rawConfig, getWindow, context), {
    signal: context.signal,
    cleanupOnFinish: true,
    onProgress: (progress) => context.onLog?.(progress.message)
  })
}

function diskFs () {
  try {
    return require('original-fs')
  } catch {
    return fs
  }
}

function removeDirectorySync (target) {
  try {
    diskFs().rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  } catch {}
}

// 只清理本次创建的 NSIS 目录，不能扫描删除其他进程仍在使用的临时构建。
async function removeNsisTempRoot (tempRoot) {
  if (!tempRoot) return
  await diskFs().promises.rm(tempRoot, { recursive: true, force: true }).catch(() => {})
  removeDirectorySync(tempRoot)
}

function registerNsisHandlers (getWindow) {
  if (handlersRegistered) return () => {}
  handlersRegistered = true
  const channels = []
  const handle = (channel, callback) => {
    const listener = async (event, payload) => {
      try {
        assertWorkbenchSender(event, getWindow)
        return await callback(event, payload)
      } catch (error) {
        throw error
      }
    }
    ipcMain.handle(channel, listener)
    channels.push(channel)
  }

  handle('nsis:get-defaults', (event, template) => getDefaults(template))
  handle('nsis:get-preview-images', (event, template) => getPreviewImages(template))
  handle('nsis:read-image-data', async (event, file) => {
    const allowed = await imageAccess.assertReadableImage(file)
    return readImageData(allowed)
  })
  handle('nsis:copy-text', (event, text) => {
    if (typeof text !== 'string') throw new Error('复制内容必须是字符串')
    if (Buffer.byteLength(text, 'utf8') > 1024 * 1024) throw new Error('复制内容过长：单次最多允许 1MB')
    clipboard.writeText(text)
  })
  handle('nsis:select-directory', async (event, defaultPath) => {
    const window = getWindow()
    const options = { properties: ['openDirectory'], defaultPath: defaultPath || undefined }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    return result.canceled ? '' : result.filePaths[0]
  })
  handle('nsis:select-file', async (event, defaultPath, extensions) => {
    const window = getWindow()
    const options = { properties: ['openFile'], defaultPath: defaultPath || undefined, filters: [{ name: '资源文件', extensions: extensions || [] }] }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    return result.canceled ? '' : imageAccess.remember(result.filePaths[0])
  })

  return () => {
    for (const channel of channels) ipcMain.removeHandler(channel)
    handlersRegistered = false
  }
}

module.exports = {
  buildNsis,
  getDefaults,
  getPreviewImages,
  registerNsisHandlers
}
