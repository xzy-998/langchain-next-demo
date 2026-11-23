const assert = require('assert')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { createWorkspaceSelectionStore } = require('../workspace-selection-store')
const { registerProjectHandlers } = require('./project-handlers')

async function writePackage (directory, name) {
  await fsp.mkdir(directory, { recursive: true })
  await fsp.writeFile(path.join(directory, 'package.json'), JSON.stringify({ name, version: '1.0.0' }))
}

async function run () {
  const electronRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'workbench-default-project-'))
  const vueUserList = path.join(electronRoot, 'vue-userList')
  const extra = path.join(electronRoot, 'other-app')
  const stray = path.join(electronRoot, 'stray-app')
  const missing = path.join(electronRoot, 'missing-app')
  const repositoryRoot = path.join(electronRoot, 'current-source')
  await writePackage(vueUserList, 'vue-userList')
  await writePackage(extra, 'other-app')
  await writePackage(stray, 'stray-app')

  const workspaceSelection = createWorkspaceSelectionStore(electronRoot)
  await fsp.writeFile(workspaceSelection.file, `${JSON.stringify({
    roots: [extra, missing],
    selectedRoot: extra
  }, null, 2)}\n`)

  const handlers = new Map()
  const selectedProjectRoots = new Map()
  const manuallySelectedRoots = new Set()

  registerProjectHandlers((channel, handler) => {
    handlers.set(channel, handler)
  }, {
    electronRoot,
    repositoryRoot,
    selectedProjectRoots,
    manuallySelectedRoots,
    workspaceSelection,
    getWindow: () => null
  })

  const opened = await handlers.get('workbench:scan-projects')()
  const names = opened.projects.map((item) => item.displayName).sort()
  assert.deepStrictEqual(names, ['other-app', 'vue-userList'], '打开时只带出默认示例和本机记住且仍存在的项目')
  assert.equal(path.normalize(opened.selectedRoot), path.normalize(extra))
  const saved = JSON.parse(await fsp.readFile(workspaceSelection.file, 'utf8'))
  assert.equal(saved.roots.some((root) => path.normalize(root) === path.normalize(missing)), false, '已经不存在的记录必须从本地文件去掉')
  assert.equal(saved.roots.some((root) => path.normalize(root) === path.normalize(extra)), true)

  const afterRemove = await handlers.get('workbench:remove-workspace-project')({}, { root: extra })
  assert.deepStrictEqual(afterRemove.projects.map((item) => item.displayName), ['vue-userList'])
  assert.equal(path.normalize(afterRemove.selectedRoot), path.normalize(vueUserList))
  assert.equal(fs.existsSync(extra), true, '从工作区移除不能删除磁盘上的项目')

  const afterDefault = await handlers.get('workbench:remove-workspace-project')({}, { root: vueUserList })
  assert.deepStrictEqual(afterDefault.projects, [])
  const rescan = await handlers.get('workbench:scan-projects')()
  assert.deepStrictEqual(rescan.projects, [], '移除后的默认示例不能在下次扫描时自动回来')

  await handlers.get('workbench:add-project-path')({}, extra)
  const restoredExtra = await handlers.get('workbench:scan-projects')()
  assert.deepStrictEqual(restoredExtra.projects.map((item) => item.displayName), ['other-app'])

  await handlers.get('workbench:add-project-path')({}, vueUserList)
  const restored = await handlers.get('workbench:scan-projects')()
  assert.deepStrictEqual(restored.projects.map((item) => item.displayName).sort(), ['other-app', 'vue-userList'])

  await assert.rejects(
    () => handlers.get('workbench:remove-workspace-project')({}, { root: missing }),
    /工作区中没有该项目/
  )

  const readConfig = handlers.get('workbench:read-project-build-config')
  const saveConfig = handlers.get('workbench:save-project-build-config')
  assert.equal(typeof saveConfig, 'function', '项目安装配置应支持保存到本地文件')
  const selected = restored.projects.find((item) => item.root === extra)
  assert.equal(await readConfig({}, { project: selected }), null)
  const config = {
    template: 'demo2', productName: '本地配置', version: '2.3.4',
    buildCommand: 'npm run build:prod', installAppendPath: 'my-app',
    licenseContent: '<p>许可协议</p>', licenseFormat: 'html',
    windowsRuntime: 'win7', windowsArch: 'ia32', updateFeedUrl: '',
    password: '不应保存', projectRoot: '旧目录'
  }
  const background = path.join(extra, 'local-background.png')
  await fsp.writeFile(background, 'image fixture')
  config.welcomeBackground = background
  config.installIcon = path.resolve(__dirname, '../../UnitySetupSkinNSIS-demo1/SetupScripts/unitychan/icon.ico')
  const savedConfig = await saveConfig({}, { project: selected, config })
  assert.equal(savedConfig.config.buildCommand, config.buildCommand)
  assert.equal(savedConfig.config.licenseContent, config.licenseContent)
  assert.equal(savedConfig.config.password, undefined)
  assert.equal(savedConfig.config.projectRoot, undefined)
  const diskConfig = JSON.parse(await fsp.readFile(savedConfig.path, 'utf8')).config
  assert.equal(path.isAbsolute(diskConfig.welcomeBackground), false, '自选图片使用项目内相对引用，移动目录仍可复用')
  assert.match(diskConfig.installIcon, /^workbench:/, '内置资源相对工作台自身位置定位')
  assert.deepStrictEqual(await readConfig({}, { project: selected }), savedConfig.config)
  const cp = require('node:child_process')
  cp.execFileSync('git', ['init', '--quiet'], { cwd: extra })
  assert.match(cp.execFileSync('git', ['check-ignore', savedConfig.path], { cwd: extra, encoding: 'utf8' }), /config\.json/)
  assert.equal(cp.execFileSync('git', ['status', '--porcelain', '--', '.electron-workbench'], { cwd: extra, encoding: 'utf8' }), '')
  await assert.rejects(() => saveConfig({}, { project: { ...selected, root: missing }, config }), /未经过用户选择/)
  await fsp.writeFile(savedConfig.path, '{"config":')
  await assert.rejects(() => readConfig({}, { project: selected }), /项目构建配置/)
  await saveConfig({}, { project: selected, config })
  await fsp.rm(background)
  const movedRoot = path.join(electronRoot, 'moved-project')
  await fsp.rename(extra, movedRoot)
  const restoredConfig = await require('../project-build-config').readProjectBuildConfig(movedRoot)
  assert.equal(restoredConfig.welcomeBackground.startsWith(movedRoot), true)
  assert.equal(await fsp.readFile(restoredConfig.welcomeBackground, 'utf8'), 'image fixture')
  assert.equal(restoredConfig.installIcon, config.installIcon)

  // 内置模式只选择工作台的源码仓库，普通模式仍记住原先选择的项目。
  await fsp.mkdir(repositoryRoot)
  await fsp.writeFile(path.join(repositoryRoot, 'package.json'), JSON.stringify({
    name: 'current-source',
    version: '2.0.0',
    workbench: { standalonePackage: true },
    scripts: { 'build:win': 'node installer.cjs' }
  }))
  assert.equal((await handlers.get('workbench:scan-projects')()).repositoryModeAvailable, true)
  const regularRoot = workspaceSelection.readSync().selectedRoot
  const standalone = await handlers.get('workbench:select-standalone-project')({}, { path: stray })
  assert.equal(standalone.root, repositoryRoot)
  assert.equal(standalone.standalonePackage, true)
  assert.equal(workspaceSelection.readSync().selectedRoot, regularRoot)
  assert.equal(await readConfig({}, { project: standalone }), null, '切换后应可直接读取内置项目配置')
  await writePackage(repositoryRoot, 'current-source')
  await assert.rejects(() => handlers.get('workbench:select-standalone-project')(), /未声明内置 NestJS 打包/)

  await fsp.rm(electronRoot, { recursive: true, force: true })
}

run().then(() => {
  console.log('project-handlers.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
