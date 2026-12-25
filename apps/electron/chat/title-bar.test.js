const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const projectRoot = path.resolve(__dirname, '../../..')
const preload = fs.readFileSync(path.join(__dirname, 'preload.js'), 'utf8')
const mainSource = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8')
const home = fs.readFileSync(path.join(projectRoot, 'apps/vue-frontend/src/layout/home.vue'), 'utf8')
const titleBar = fs.readFileSync(path.join(projectRoot, 'apps/vue-frontend/src/layout/injected-title-bar.vue'), 'utf8')

assert.match(preload, /minimize:\s*\(?(tray|toTray|hide)?\)?\s*=>\s*ipcRenderer\.send\('chat-window:minimize'/, 'preload minimize 必须把托盘标记发送给主进程')
assert.match(preload, /reveiveMessage:\s*\(\)\s*=>\s*ipcRenderer\.send\('chat-window:notify'\)/, 'preload 必须暴露通知测试接口')

assert.match(mainSource, /chat-window:notify/, '主进程必须处理通知 IPC')
assert.match(mainSource, /new Tray\(/, '主进程必须创建系统托盘')
assert.match(mainSource, /chat-window:minimize'[\s\S]*?toTray/, '最小化必须支持托盘参数')

assert.match(home, /injected-title-bar\.vue/, '聊天布局必须挂载注入式粉色标题栏')
assert.doesNotMatch(home, /desktop-title-bar/, '聊天布局不得再引用旧标题栏')
assert.match(titleBar, /background:\s*pink/, '标题栏必须保留原粉色背景')
assert.match(titleBar, /未配置更新服务/, '无更新源时必须给出明确提示')

// 内置浏览器与终端的桌面桥：preload 暴露、主进程接线、驱动可见窗口。
const driver = fs.readFileSync(path.join(__dirname, 'browser-driver.js'), 'utf8')
const sidebar = fs.readFileSync(path.join(projectRoot, 'apps/vue-frontend/src/components/chat/inbox-sidebar.vue'), 'utf8')

assert.match(preload, /exposeInMainWorld\('chatDesktop'/, 'preload 必须暴露 chatDesktop 桌面能力')
assert.match(preload, /pickDirectory:\s*title\s*=>\s*ipcRenderer\.invoke\('chat-window:pick-directory'/, 'preload 必须暴露系统目录选择')
assert.match(preload, /openBrowser:\s*url\s*=>\s*ipcRenderer\.invoke\('chat-browser:open'/, 'preload 必须暴露内置浏览器入口')
assert.match(mainSource, /chat-window:pick-directory/, '主进程必须处理目录选择 IPC')
assert.match(mainSource, /showBrowser\(url\)/, '主进程必须接通内置浏览器打开调用')
// 工具卡路径点击：reveal-file 通道要求主进程现读工作区根目录并校验路径边界。
assert.match(preload, /revealFile:\s*filePath\s*=>\s*ipcRenderer\.invoke\('chat-window:reveal-file'/, 'preload 必须暴露文件显示通道')
assert.match(mainSource, /chat-window:reveal-file/, '主进程必须处理文件显示 IPC')
assert.match(mainSource, /workspace-root\.json/, '文件显示必须现读工作区根目录校验路径')

// 多窗口并行会话：IPC 信任按发送方窗口解析，窗口工厂可重复创建，缓存握手按窗口跟踪并广播变更。
const ipcGuard = fs.readFileSync(path.join(projectRoot, 'apps/electron/workbench/ipc-guard.js'), 'utf8')
const chatCacheModule = fs.readFileSync(path.join(projectRoot, 'apps/electron/injected-runtime/vue-userList/electron/chat-cache.js'), 'utf8')
assert.match(ipcGuard, /createChatWindowIpcHandler/, 'ipc-guard 必须提供多窗口信任入口')
assert.match(ipcGuard, /BrowserWindow\.fromWebContents\(event\?\.sender\)/, '多窗口信任必须按发送方所属窗口解析')
assert.match(mainSource, /function createChatWindow \(\{ primary = false \}/, '主进程必须提供聊天窗口工厂')
assert.match(mainSource, /chatWindows\.size >= 6/, '新建窗口必须有数量上限')
assert.match(chatCacheModule, /attachedWindows/, '缓存握手必须按窗口跟踪保存状态')
assert.match(chatCacheModule, /attachedWindowList/, '缓存等待与广播必须基于已挂载窗口集合')
assert.match(chatCacheModule, /windowOfSender/, '缓存握手必须兼容 BaseWindow 内容视图发送方')
assert.match(chatCacheModule, /chat-cache:changed/, '缓存写入后必须向其他窗口广播变更')
assert.match(preload, /onCacheChanged/, 'preload 必须暴露跨窗口变更订阅')
assert.match(sidebar, /新建窗口/, '侧栏菜单必须提供新建窗口入口')
assert.match(mainSource, /terminalOwners/, '终端事件必须路由到创建会话的窗口')
assert.match(driver, /async function showBrowser/, '浏览器驱动必须支持用户打开可见窗口')
assert.match(driver, /window\.show\(\)/, '打开浏览器必须把窗口转为可见')
assert.match(sidebar, /内置浏览器/, '侧栏菜单必须提供内置浏览器入口')

assert.match(preload, /exposeInMainWorld\('chatTerminal'/, 'preload 必须暴露 chatTerminal 终端桥')
assert.match(preload, /onEvent:/, '终端桥必须回传事件流')
assert.match(mainSource, /createElectronTerminalSession/, '主进程必须创建真实 PTY 终端会话')
assert.match(mainSource, /chat-terminal:create/, '主进程必须处理终端会话创建')
assert.match(mainSource, /终端启动目录不存在/, '终端创建必须校验工作目录存在')
assert.match(sidebar, /内置终端/, '侧栏菜单必须提供内置终端入口')
assert.match(fs.readFileSync(path.join(projectRoot, 'apps/vue-frontend/src/views/chat/index.vue'), 'utf8'), /TerminalPanel/, '会话页必须挂载内置终端面板')

// 新建项目经系统文件管理器选文件夹，项目名取文件夹名。
assert.match(sidebar, /pickDirectory\("选择项目文件夹"\)/, '新建项目必须走系统目录选择框')
assert.match(sidebar, /chat\.createProject\(name, folder\)/, '项目创建必须携带关联文件夹')
assert.match(fs.readFileSync(path.join(projectRoot, 'apps/vue-frontend/src/lib/chat-types.ts'), 'utf8'), /folderPath\?/, '项目类型必须支持关联文件夹')

// 独立启动命令只为聊天开发窗口启用工作台项目目录选择桥。
const rootPackage = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'))
const launcher = fs.readFileSync(path.join(projectRoot, 'scripts/start-langchain.mjs'), 'utf8')
const electronLauncher = fs.readFileSync(path.join(projectRoot, 'apps/electron/dev-launcher.js'), 'utf8')
const workbenchPreload = fs.readFileSync(path.join(projectRoot, 'apps/electron/preload.js'), 'utf8')
const workbenchMain = fs.readFileSync(path.join(projectRoot, 'apps/electron/main.js'), 'utf8')
assert.equal(rootPackage.scripts.electron, 'node scripts/start-langchain.mjs', '原 electron 命令必须保持原行为')
assert.equal(rootPackage.scripts['electron:chat'], 'node scripts/start-langchain.mjs --chat-project-picker', '必须提供启用目录选择的独立启动命令')
assert.match(launcher, /--electron-only[\s\S]*--chat-project-picker/, '独立启动命令必须把目录选择开关传给 Electron 启动器')
assert.match(electronLauncher, /ELECTRON_CHAT_PROJECT_PICKER/, 'Electron 启动器必须传递目录选择开关')
assert.match(workbenchMain, /ELECTRON_CHAT_PROJECT_PICKER/, '工作台主进程必须识别目录选择开关')
assert.match(workbenchMain, /chat-window:pick-directory/, '工作台主进程必须处理项目目录选择 IPC')
assert.match(workbenchPreload, /chatProjectPickerEnabled/, '工作台 preload 必须按开关暴露目录选择桥')
assert.match(workbenchPreload, /process\.argv\.includes\('--chat-project-picker'\)/, '开关必须由 Electron 启动参数传入 preload')
assert.match(workbenchMain, /ensureChatCache/, '开发态聊天窗口必须接入主进程文件缓存')
assert.match(workbenchMain, /--chat-cache/, '开发态聊天窗口必须向 preload 传入缓存开关')
assert.match(workbenchPreload, /process\.argv\.includes\('--chat-cache'\)/, '缓存桥必须由 Electron 启动参数传入 preload')
assert.match(workbenchPreload, /exposeInMainWorld\('chatCache'/, '工作台 preload 必须暴露聊天文件缓存桥')

// 主进程限制交互视图沙箱的子框架导航：仅允许 about:blank 与 about:srcdoc，其余导航调用 preventDefault 拦截。
assert.match(mainSource, /will-frame-navigate/, '主进程必须监听子框架导航事件')
assert.match(mainSource, /about:srcdoc/, '子框架导航限制必须放行 about:srcdoc')
assert.match(mainSource, /will-frame-navigate[\s\S]*?preventDefault/, '交互视图子框架导航越界必须被拦截')

console.log('chat title bar integration passed')
